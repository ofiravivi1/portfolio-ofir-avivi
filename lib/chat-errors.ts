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
