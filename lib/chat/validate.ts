import "server-only";

import type { UIMessage } from "ai";
import {
  MAX_ASSISTANT_CHARS,
  MAX_MESSAGES,
  MAX_USER_CHARS,
  MESSAGES_SENT_TO_MODEL,
} from "@/lib/chat/limits";

export type ValidationResult =
  | { ok: true; messages: UIMessage[] }
  | { ok: false; reason: "invalid" | "tooLong" };

const INVALID = { ok: false, reason: "invalid" } as const;

// Parts useChat may keep on an answer that carry no text for the model.
// They are dropped, not rejected, so the next message still goes through.
const IGNORED_ASSISTANT_PARTS = new Set([
  "step-start",
  "reasoning",
  "source-url",
  "source-document",
]);

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Checks the body sent by the browser and rebuilds clean messages from it.
 * Everything in the body is untrusted, including "assistant" messages.
 */
export function validateChatBody(body: unknown): ValidationResult {
  if (!isObject(body) || !Array.isArray(body.messages)) return INVALID;
  const raw = body.messages;
  if (raw.length === 0 || raw.length > MAX_MESSAGES) return INVALID;

  const messages: UIMessage[] = [];

  for (const [index, message] of raw.entries()) {
    if (!isObject(message)) return INVALID;
    const { id, role, parts } = message;
    if (role !== "user" && role !== "assistant") return INVALID;
    if (typeof id !== "string" || !Array.isArray(parts)) return INVALID;

    let text = "";
    for (const part of parts) {
      if (!isObject(part)) return INVALID;
      if (part.type === "text" && typeof part.text === "string") {
        text += part.text;
      } else if (
        role === "assistant" &&
        typeof part.type === "string" &&
        IGNORED_ASSISTANT_PARTS.has(part.type)
      ) {
        // No text for the model: skip it.
      } else {
        return INVALID;
      }
    }

    const isLast = index === raw.length - 1;
    if (role === "user" && text.trim() === "") return INVALID;
    if (role === "user" && text.length > MAX_USER_CHARS) {
      // Only the visitor's newest message gets the "too long" message;
      // an older one that is too long means the history was tampered with.
      return isLast ? { ok: false, reason: "tooLong" } : INVALID;
    }
    if (role === "assistant" && text.length > MAX_ASSISTANT_CHARS) {
      return INVALID;
    }

    // An answer that failed or was stopped before any text arrived is left
    // empty by useChat. Providers reject empty messages, so drop it.
    if (role === "assistant" && text.trim() === "") continue;

    messages.push({ id, role, parts: [{ type: "text", text }] });
  }

  if (messages[messages.length - 1].role !== "user") return INVALID;

  return { ok: true, messages };
}

/**
 * The last messages to send to the model. The history must start with a
 * user message, so a leading assistant message left by the cut is dropped.
 */
export function recentMessages(messages: UIMessage[]): UIMessage[] {
  const recent = messages.slice(-MESSAGES_SENT_TO_MODEL);
  while (recent.length > 0 && recent[0].role !== "user") recent.shift();
  return recent;
}
