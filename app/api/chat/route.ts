import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
} from "ai";
import { CHAT_ERRORS, type ChatErrorMessage } from "@/lib/chat-errors";
import {
  MAX_BODY_BYTES,
  MAX_OUTPUT_TOKENS,
  MESSAGES_SENT_TO_MODEL,
} from "@/lib/chat/limits";
import { CHAT_MODEL } from "@/lib/chat/model";
import { checkRateLimit } from "@/lib/chat/rate-limit";
import { SYSTEM_PROMPT } from "@/lib/chat/system-prompt";
import { validateChatBody } from "@/lib/chat/validate";

function errorResponse(
  status: number,
  error: ChatErrorMessage,
  headers?: HeadersInit,
): Response {
  return Response.json({ error }, { status, headers });
}

/** Error type and status only: never the message, which may hold provider details. */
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

function visitorKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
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

    const declaredLength = Number(request.headers.get("content-length"));
    if (declaredLength > MAX_BODY_BYTES) {
      return errorResponse(400, CHAT_ERRORS.invalid);
    }

    let body: unknown;
    try {
      const text = await request.text();
      if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) {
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

    const recent = result.messages.slice(-MESSAGES_SENT_TO_MODEL);

    const stream = streamText({
      model: CHAT_MODEL,
      instructions: SYSTEM_PROMPT,
      messages: await convertToModelMessages(recent),
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      onError: ({ error }) => {
        console.error("[chat] model call failed", describeError(error));
      },
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({
        stream: stream.stream,
        onError: () => CHAT_ERRORS.resting,
      }),
    });
  } catch (error) {
    console.error("[chat] unexpected error", describeError(error));
    return errorResponse(500, CHAT_ERRORS.generic);
  }
}
