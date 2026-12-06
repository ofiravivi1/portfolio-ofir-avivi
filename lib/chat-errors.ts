// Every message a visitor can see when the chat fails.
// Visitor-facing text only, so the client may import it too.
import { MAX_USER_CHARS } from "@/lib/chat/limits";

export const CHAT_ERRORS = {
  invalid: "Your message could not be sent. Please try again.",
  tooLong: `That message is too long. Please keep it under ${MAX_USER_CHARS} characters.`,
  rateLimited: "Too many messages. Please wait a minute and try again.",
  resting: "The chat is resting right now. Please try again later.",
  generic: "Something went wrong. Please try again.",
} as const;

export type ChatErrorMessage = (typeof CHAT_ERRORS)[keyof typeof CHAT_ERRORS];

const KNOWN_MESSAGES = new Set<string>(Object.values(CHAT_ERRORS));

/** The error text inside `error.message`: the JSON body's `error`, or the text itself. */
function errorText(message: string): string {
  if (!message.startsWith("{")) return message;
  try {
    const parsed: unknown = JSON.parse(message);
    return typeof parsed === "object" &&
      parsed !== null &&
      "error" in parsed &&
      typeof parsed.error === "string"
      ? parsed.error
      : "";
  } catch {
    return ""; // An unreadable body falls back to the generic message.
  }
}

/**
 * The message to show a visitor for a chat error. useChat puts either the
 * JSON error body (`{"error": "..."}`) or the stream's error text into
 * `error.message`; only a message from CHAT_ERRORS is ever shown.
 */
export function visitorErrorMessage(
  error: Error | undefined,
): ChatErrorMessage {
  const text = errorText(error?.message ?? "");
  return KNOWN_MESSAGES.has(text)
    ? (text as ChatErrorMessage)
    : CHAT_ERRORS.generic;
}
