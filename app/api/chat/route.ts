import { ipAddress } from "@vercel/functions";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
} from "ai";
import { CHAT_ERRORS, type ChatErrorMessage } from "@/lib/chat-errors";
import { MAX_BODY_BYTES, MAX_OUTPUT_TOKENS } from "@/lib/chat/limits";
import { CHAT_MODEL } from "@/lib/chat/model";
import { checkRateLimit } from "@/lib/chat/rate-limit";
import { readBodyWithLimit } from "@/lib/chat/read-body";
import { SYSTEM_PROMPT } from "@/lib/chat/system-prompt";
import { recentMessages, validateChatBody } from "@/lib/chat/validate";

function errorResponse(
  status: number,
  error: ChatErrorMessage,
  headers?: HeadersInit,
): Response {
  return Response.json({ error }, { status, headers });
}

/**
 * Error type and status only. Most errors are logged this way, because their
 * message can hold what the visitor sent (a JSON parse error quotes the body).
 */
function describeError(error: unknown) {
  if (error instanceof Error) {
    const status = (error as { statusCode?: unknown }).statusCode;
    return {
      name: error.name,
      status: typeof status === "number" ? status : undefined,
    };
  }
  return { name: typeof error };
}

const MAX_LOGGED_MESSAGE_CHARS = 200;

/** Anything that looks like a key or token, so it never reaches the logs. */
const SECRET_LIKE = /\b(?:sk|key|token)[-_][\w-]+|[\w-]{32,}/gi;

/**
 * A failed model call, with the gateway's reason (e.g. a model outside the
 * free credit). The message is shortened, and key-like strings are hidden.
 */
function describeModelError(error: unknown) {
  if (!(error instanceof Error)) return describeError(error);
  return {
    ...describeError(error),
    message: error.message
      .slice(0, MAX_LOGGED_MESSAGE_CHARS)
      .replace(SECRET_LIKE, "[hidden]"),
  };
}

/**
 * The visitor's IP as set by Vercel (`x-real-ip`), which a client cannot fake.
 * Outside Vercel (local dev) there is none, so all requests share one key.
 */
function visitorKey(request: Request): string {
  return ipAddress(request) ?? "local";
}

export async function POST(request: Request): Promise<Response> {
  try {
    let limit;
    try {
      limit = checkRateLimit(visitorKey(request));
    } catch (error) {
      // Fail closed: a broken limiter must not mean no limit.
      console.error("[chat] rate limiter failed", describeError(error));
      return errorResponse(503, CHAT_ERRORS.resting);
    }
    if (!limit.ok) {
      return errorResponse(429, CHAT_ERRORS.rateLimited, {
        "Retry-After": String(limit.retryAfterSeconds),
      });
    }

    let body: unknown;
    try {
      const text = await readBodyWithLimit(request, MAX_BODY_BYTES);
      if (text === null) {
        return errorResponse(400, CHAT_ERRORS.invalid);
      }
      body = JSON.parse(text);
    } catch (error) {
      console.error("[chat] could not read request body", describeError(error));
      return errorResponse(400, CHAT_ERRORS.invalid);
    }

    const result = validateChatBody(body);
    if (!result.ok) {
      return errorResponse(400, CHAT_ERRORS[result.reason]);
    }

    const recent = recentMessages(result.messages);

    const stream = streamText({
      model: CHAT_MODEL,
      instructions: SYSTEM_PROMPT,
      messages: await convertToModelMessages(recent),
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      // Thinking would count against maxOutputTokens and cut answers short.
      reasoning: "none",
      onError: ({ error }) => {
        console.error("[chat] model call failed", describeModelError(error));
      },
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({
        stream: stream.stream,
        onError: () => CHAT_ERRORS.resting,
        // The chat shows text only; these parts would also fail validation
        // when useChat sends the history back.
        sendReasoning: false,
        sendSources: false,
      }),
    });
  } catch (error) {
    console.error("[chat] unexpected error", describeError(error));
    return errorResponse(500, CHAT_ERRORS.generic);
  }
}
