import "server-only";

import { RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS } from "@/lib/chat/limits";

// Best effort: the counters live in this server instance's memory, so they reset
// when Vercel starts a new instance. The real spending cap is the AI Gateway credit.

type Window = { start: number; count: number };

const windows = new Map<string, Window>();
const MAX_TRACKED_VISITORS = 10_000;

export type RateLimitResult =
  { ok: true } | { ok: false; retryAfterSeconds: number };

export function checkRateLimit(
  key: string,
  now: number = Date.now(),
): RateLimitResult {
  if (windows.size > MAX_TRACKED_VISITORS) {
    for (const [k, w] of windows) {
      if (now - w.start >= RATE_LIMIT_WINDOW_MS) windows.delete(k);
    }
  }

  const current = windows.get(key);
  if (!current || now - current.start >= RATE_LIMIT_WINDOW_MS) {
    windows.set(key, { start: now, count: 1 });
    return { ok: true };
  }

  if (current.count >= RATE_LIMIT_MAX) {
    const msLeft = current.start + RATE_LIMIT_WINDOW_MS - now;
    return {
      ok: false,
      retryAfterSeconds: Math.max(1, Math.ceil(msLeft / 1000)),
    };
  }

  current.count += 1;
  return { ok: true };
}

/** Clears all counters. For tests. */
export function resetRateLimit(): void {
  windows.clear();
}
