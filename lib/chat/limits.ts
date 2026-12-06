// Limits for the chat. No secrets here, so the client may import it too.

/**
 * Largest request body the route accepts, in bytes. Big enough for
 * MAX_MESSAGES at their length limits (with room for JSON overhead
 * and some non-ASCII text),
 * so a valid conversation is never rejected for its size.
 */
export const MAX_BODY_BYTES = 200_000;

/** Most messages a request may contain. */
export const MAX_MESSAGES = 50;

/** Only the last N messages are sent to the model; older ones are dropped. */
export const MESSAGES_SENT_TO_MODEL = 10;

/** Longest message the visitor may write. */
export const MAX_USER_CHARS = 500;

/**
 * Longest assistant message we accept back from the browser. Well above what
 * MAX_OUTPUT_TOKENS can produce, so the bot's own answers always fit.
 */
export const MAX_ASSISTANT_CHARS = 4_000;

/** Longest answer the model may write. */
export const MAX_OUTPUT_TOKENS = 400;

/** Rate limit: at most RATE_LIMIT_MAX requests per visitor per window. */
export const RATE_LIMIT_MAX = 10;
export const RATE_LIMIT_WINDOW_MS = 60_000;
