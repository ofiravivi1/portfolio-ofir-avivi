import "server-only";

/**
 * The one place the chat's model is chosen. Reached through the Vercel AI
 * Gateway. It must be in the gateway's free-credit set: the account has no
 * paid credit, so any other model is refused with a 403.
 */
export const CHAT_MODEL = "google/gemini-2.5-flash-lite";
