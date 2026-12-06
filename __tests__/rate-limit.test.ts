// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS } from "@/lib/chat/limits";

vi.mock("server-only", () => ({}));

const { checkRateLimit, resetRateLimit } =
  await import("@/lib/chat/rate-limit");

beforeEach(() => resetRateLimit());

describe("checkRateLimit", () => {
  it("allows up to the limit, then blocks with a retry time", () => {
    for (let i = 0; i < RATE_LIMIT_MAX; i++) {
      expect(checkRateLimit("visitor", 1_000)).toEqual({ ok: true });
    }
    expect(checkRateLimit("visitor", 1_000)).toEqual({
      ok: false,
      retryAfterSeconds: RATE_LIMIT_WINDOW_MS / 1000,
    });
  });

  it("counts each visitor separately", () => {
    for (let i = 0; i < RATE_LIMIT_MAX; i++) checkRateLimit("a", 0);
    expect(checkRateLimit("b", 0)).toEqual({ ok: true });
  });

  it("allows again after the window ends", () => {
    for (let i = 0; i <= RATE_LIMIT_MAX; i++) checkRateLimit("visitor", 0);
    expect(checkRateLimit("visitor", RATE_LIMIT_WINDOW_MS)).toEqual({
      ok: true,
    });
  });
});
