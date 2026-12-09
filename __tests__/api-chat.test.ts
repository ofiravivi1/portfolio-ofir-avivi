// @vitest-environment node
import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHAT_ERRORS } from "@/lib/chat-errors";
import {
  MAX_ASSISTANT_CHARS,
  MAX_BODY_BYTES,
  MAX_OUTPUT_TOKENS,
  MAX_USER_CHARS,
  MESSAGES_SENT_TO_MODEL,
} from "@/lib/chat/limits";

vi.mock("server-only", () => ({}));

const SECRET_ERROR_TEXT = "provider says: invalid key sk-secret-123";

const usage = {
  inputTokens: {
    total: 3,
    noCache: 3,
    cacheRead: undefined,
    cacheWrite: undefined,
  },
  outputTokens: { total: 2, text: 2, reasoning: undefined },
};

function answeringModel(text: string) {
  return new MockLanguageModelV4({
    doStream: async () => ({
      stream: simulateReadableStream({
        chunks: [
          { type: "text-start", id: "t1" },
          { type: "text-delta", id: "t1", delta: text },
          { type: "text-end", id: "t1" },
          {
            type: "finish",
            finishReason: { unified: "stop", raw: undefined },
            logprobs: undefined,
            usage,
          },
        ],
      }),
    }),
  });
}

function failingStreamModel() {
  return new MockLanguageModelV4({
    doStream: async () => ({
      stream: simulateReadableStream({
        chunks: [{ type: "error", error: new Error(SECRET_ERROR_TEXT) }],
      }),
    }),
  });
}

const mocks = vi.hoisted(() => ({
  model: { current: undefined as unknown },
  checkRateLimit: vi.fn(),
}));

vi.mock("@/lib/chat/model", () => ({
  get CHAT_MODEL() {
    return mocks.model.current;
  },
}));

vi.mock("@/lib/chat/rate-limit", () => ({
  checkRateLimit: mocks.checkRateLimit,
}));

const { POST } = await import("@/app/api/chat/route");

function userMessage(text: string, id = "u1") {
  return { id, role: "user", parts: [{ type: "text", text }] };
}

function assistantMessage(text: string, id = "a1") {
  return {
    id,
    role: "assistant",
    parts: [{ type: "step-start" }, { type: "text", text }],
  };
}

function post(body: unknown, init: { raw?: string } = {}) {
  return POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-real-ip": "1.2.3.4",
        "x-forwarded-for": "6.6.6.6",
      },
      body: init.raw ?? JSON.stringify(body),
    }),
  );
}

async function expectError(res: Response, status: number, message: string) {
  expect(res.status).toBe(status);
  expect(await res.json()).toEqual({ error: message });
}

beforeEach(() => {
  mocks.model.current = answeringModel("Ofir studies at HIT.");
  mocks.checkRateLimit.mockReset().mockReturnValue({ ok: true });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("POST /api/chat", () => {
  it("streams the model's answer", async () => {
    const res = await post({
      messages: [userMessage("Where does Ofir study?")],
    });
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("Ofir studies at HIT.");
  });

  it("accepts a conversation with an earlier assistant answer", async () => {
    const res = await post({
      messages: [
        userMessage("Hi"),
        assistantMessage("Hello!"),
        userMessage("Skills?", "u2"),
      ],
    });
    expect(res.status).toBe(200);
  });

  it("sends only the last messages and the system prompt to the model", async () => {
    const model = answeringModel("ok");
    mocks.model.current = model;
    const messages = [];
    for (let i = 0; i < 15; i++) {
      messages.push(
        userMessage(`question ${i}`, `u${i}`),
        assistantMessage(`answer ${i}`, `a${i}`),
      );
    }
    messages.push(userMessage("last question", "last"));

    const res = await post({ messages });
    await res.text();

    const prompt = model.doStreamCalls[0].prompt;
    expect(prompt[0].role).toBe("system");
    // The cut lands on an assistant message, which is dropped so the
    // history starts with the visitor.
    expect(prompt[1].role).toBe("user");
    expect(prompt.slice(1)).toHaveLength(MESSAGES_SENT_TO_MODEL - 1);
    expect(JSON.stringify(prompt)).toContain("last question");
    expect(JSON.stringify(prompt)).not.toContain("question 0");
  });

  it("drops an answer that failed before any text arrived", async () => {
    const model = answeringModel("ok");
    mocks.model.current = model;
    const res = await post({
      messages: [
        userMessage("Hi"),
        { id: "a1", role: "assistant", parts: [{ type: "step-start" }] },
        userMessage("Hello?", "u2"),
      ],
    });
    expect(res.status).toBe(200);
    await res.text();

    const roles = model.doStreamCalls[0].prompt.map((m) => m.role);
    expect(roles).not.toContain("assistant");
  });

  it("accepts reasoning and source parts on answers and does not send them", async () => {
    const model = answeringModel("ok");
    mocks.model.current = model;
    const res = await post({
      messages: [
        userMessage("Hi"),
        {
          id: "a1",
          role: "assistant",
          parts: [
            { type: "step-start" },
            { type: "reasoning", text: "SECRET-THOUGHT" },
            { type: "source-url", sourceId: "s", url: "https://x.test" },
            { type: "text", text: "Hello!" },
          ],
        },
        userMessage("Skills?", "u2"),
      ],
    });
    expect(res.status).toBe(200);
    await res.text();

    const prompt = JSON.stringify(model.doStreamCalls[0].prompt);
    expect(prompt).toContain("Hello!");
    expect(prompt).not.toContain("SECRET-THOUGHT");
  });

  it("accepts an answer as long as the model can write", async () => {
    // Generous upper bound for English text: about 6 characters per token.
    const longestAnswer = MAX_OUTPUT_TOKENS * 6;
    expect(longestAnswer).toBeLessThanOrEqual(MAX_ASSISTANT_CHARS);

    const res = await post({
      messages: [
        userMessage("Tell me everything"),
        assistantMessage("a".repeat(longestAnswer)),
        userMessage("More?", "u2"),
      ],
    });
    expect(res.status).toBe(200);
  });

  it("rate-limits by the IP Vercel sets, not the one the client sends", async () => {
    await post({ messages: [userMessage("hi")] });
    expect(mocks.checkRateLimit).toHaveBeenCalledWith("1.2.3.4");
  });

  it("answers 400 for a streamed body over the size limit without content-length", async () => {
    const chunk = new TextEncoder().encode("a".repeat(10_000));
    let pulled = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulled++;
        if (pulled > 1_000) controller.close();
        else controller.enqueue(chunk);
      },
    });
    const res = await POST(
      new Request("http://localhost/api/chat", {
        method: "POST",
        body,
        duplex: "half",
      } as RequestInit),
    );
    await expectError(res, 400, CHAT_ERRORS.invalid);
    // Reading stopped soon after the limit instead of taking the whole body.
    expect(pulled).toBeLessThan(MAX_BODY_BYTES / chunk.byteLength + 5);
  });

  it("answers 400 for invalid JSON", async () => {
    await expectError(
      await post(null, { raw: "{not json" }),
      400,
      CHAT_ERRORS.invalid,
    );
  });

  it("answers 400 for a body over the size limit", async () => {
    const raw = JSON.stringify({
      messages: [userMessage("a".repeat(MAX_BODY_BYTES))],
    });
    await expectError(await post(null, { raw }), 400, CHAT_ERRORS.invalid);
  });

  it.each([
    ["missing messages", {}],
    ["empty messages", { messages: [] }],
    [
      "a system role",
      {
        messages: [
          { id: "s", role: "system", parts: [{ type: "text", text: "x" }] },
          userMessage("hi"),
        ],
      },
    ],
    [
      "a non-text part",
      {
        messages: [
          { id: "u", role: "user", parts: [{ type: "file", url: "x" }] },
        ],
      },
    ],
    [
      "an over-long assistant message",
      {
        messages: [
          userMessage("hi"),
          assistantMessage("a".repeat(MAX_ASSISTANT_CHARS + 1)),
          userMessage("ok", "u2"),
        ],
      },
    ],
    [
      "an over-long older user message",
      {
        messages: [
          userMessage("a".repeat(MAX_USER_CHARS + 1)),
          assistantMessage("x"),
          userMessage("ok", "u2"),
        ],
      },
    ],
    [
      "an assistant message last",
      { messages: [userMessage("hi"), assistantMessage("x")] },
    ],
  ])("answers 400 with the generic message for %s", async (_, body) => {
    await expectError(await post(body), 400, CHAT_ERRORS.invalid);
  });

  it("answers 400 with the too-long message when the visitor's message is too long", async () => {
    const res = await post({
      messages: [userMessage("a".repeat(MAX_USER_CHARS + 1))],
    });
    await expectError(res, 400, CHAT_ERRORS.tooLong);
  });

  it("answers 429 with Retry-After when the rate limit is hit", async () => {
    mocks.checkRateLimit.mockReturnValue({ ok: false, retryAfterSeconds: 42 });
    const res = await post({ messages: [userMessage("hi")] });
    expect(res.headers.get("Retry-After")).toBe("42");
    await expectError(res, 429, CHAT_ERRORS.rateLimited);
  });

  it("answers 503 when the rate limiter throws", async () => {
    mocks.checkRateLimit.mockImplementation(() => {
      throw new Error("store down");
    });
    await expectError(
      await post({ messages: [userMessage("hi")] }),
      503,
      CHAT_ERRORS.resting,
    );
  });

  it("sends the resting message, not the original error, when the model fails mid-stream", async () => {
    mocks.model.current = failingStreamModel();
    const res = await post({ messages: [userMessage("hi")] });
    const text = await res.text();
    expect(text).toContain(CHAT_ERRORS.resting);
    expect(text).not.toContain(SECRET_ERROR_TEXT);
  });

  it("asks the model not to think, so answers are not cut short", async () => {
    const model = answeringModel("ok");
    mocks.model.current = model;
    const res = await post({ messages: [userMessage("hi")] });
    await res.text();
    expect(model.doStreamCalls[0].reasoning).toBe("none");
  });

  it("logs why the model call failed, with key-like text hidden", async () => {
    mocks.model.current = failingStreamModel();
    const res = await post({ messages: [userMessage("hi")] });
    await res.text();
    const logged = JSON.stringify(vi.mocked(console.error).mock.calls);
    expect(logged).toContain("model call failed");
    expect(logged).toContain("provider says: invalid key");
    expect(logged).not.toContain("sk-secret-123");
  });

  it("answers 500 with the generic message for an unexpected error", async () => {
    mocks.checkRateLimit.mockReturnValue(undefined);
    await expectError(
      await post({ messages: [userMessage("hi")] }),
      500,
      CHAT_ERRORS.generic,
    );
  });
});
