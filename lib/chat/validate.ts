import "server-only";

import type { UIMessage } from "ai";
import {
  MAX_ASSISTANT_CHARS,
  MAX_MESSAGES,
  MAX_USER_CHARS,
} from "@/lib/chat/limits";

export type ValidationResult =
  | { ok: true; messages: UIMessage[] }
  | { ok: false; reason: "invalid" | "tooLong" };

const INVALID = { ok: false, reason: "invalid" } as const;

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
      } else if (part.type === "step-start" && role === "assistant") {
        // useChat adds this marker to streamed answers; it carries no content.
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

    messages.push({ id, role, parts: [{ type: "text", text }] });
  }

  if (messages[messages.length - 1].role !== "user") return INVALID;

  return { ok: true, messages };
}
