import { createUIMessageStreamResponse, type UIMessageChunk } from "ai";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import Chat from "../app/chat";
import { chatRequestBody } from "../app/chat-provider";
import ChatErrorBoundary from "../app/chat-error-boundary";
import { CHAT_ERRORS, visitorErrorMessage } from "../lib/chat-errors";
import { MESSAGES_SENT_TO_MODEL } from "../lib/chat/limits";

function streamResponse(chunks: UIMessageChunk[]) {
  return createUIMessageStreamResponse({
    stream: new ReadableStream({
      start(controller) {
        for (const chunk of chunks) controller.enqueue(chunk);
        controller.close();
      },
    }),
  });
}

function answer(text: string) {
  return streamResponse([
    { type: "start" },
    { type: "text-start", id: "t" },
    { type: "text-delta", id: "t", delta: text },
    { type: "text-end", id: "t" },
    { type: "finish" },
  ]);
}

function jsonError(status: number, error: string) {
  return Response.json({ error }, { status });
}

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function ask(text: string) {
  fireEvent.change(screen.getByLabelText("Your question"), {
    target: { value: text },
  });
  fireEvent.click(screen.getByRole("button", { name: "Send" }));
}

describe("Chat", () => {
  test("sends the question and shows the answer", async () => {
    fetchMock.mockResolvedValue(answer("Ofir studies at HIT."));
    render(<Chat />);

    ask("Where does Ofir study?");

    expect(await screen.findByText("Ofir studies at HIT.")).toBeDefined();
    expect(screen.getByText("Where does Ofir study?")).toBeDefined();
    expect(
      (screen.getByLabelText("Your question") as HTMLInputElement).value,
    ).toBe("");

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/chat");
    const body = JSON.parse(init?.body as string);
    expect(Object.keys(body)).toEqual(["messages"]);
    expect(body.messages).toHaveLength(1);
  });

  test("a suggestion sends that question", async () => {
    fetchMock.mockResolvedValue(answer("Python, C and more."));
    render(<Chat />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Which programming languages does Ofir know?",
      }),
    );

    expect(await screen.findByText("Python, C and more.")).toBeDefined();
  });

  test("shows a known server error with a Try again button that resends", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonError(503, CHAT_ERRORS.resting))
      .mockResolvedValueOnce(answer("Back again."));
    render(<Chat />);

    ask("Hi");

    expect((await screen.findByRole("alert")).textContent).toContain(
      CHAT_ERRORS.resting,
    );
    expect(screen.getByText("Hi")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Back again.")).toBeDefined();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  test("a rate limit asks the visitor to wait, with no Try again", async () => {
    fetchMock.mockResolvedValue(jsonError(429, CHAT_ERRORS.rateLimited));
    render(<Chat />);

    ask("Hi");

    expect((await screen.findByRole("alert")).textContent).toContain(
      CHAT_ERRORS.rateLimited,
    );
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });

  test("shows the resting message when the stream fails", async () => {
    fetchMock.mockResolvedValue(
      streamResponse([
        { type: "start" },
        { type: "error", errorText: CHAT_ERRORS.resting },
      ]),
    );
    render(<Chat />);

    ask("Hi");

    expect((await screen.findByRole("alert")).textContent).toContain(
      CHAT_ERRORS.resting,
    );
  });

  test("never shows an unknown error text", async () => {
    fetchMock.mockResolvedValue(
      new Response("<html>502 Bad Gateway from upstream-7</html>", {
        status: 502,
      }),
    );
    render(<Chat />);

    ask("Hi");

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain(CHAT_ERRORS.generic);
    expect(alert.textContent).not.toContain("upstream");
  });

  test("a too-long message goes back into the input for editing", async () => {
    fetchMock
      .mockResolvedValueOnce(answer("Hello!"))
      .mockResolvedValueOnce(jsonError(400, CHAT_ERRORS.tooLong));
    render(<Chat />);

    ask("Hi");
    expect(await screen.findByText("Hello!")).toBeDefined();
    ask("A long question");

    expect((await screen.findByRole("alert")).textContent).toContain(
      CHAT_ERRORS.tooLong,
    );
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Edit message" }));

    expect(
      (screen.getByLabelText("Your question") as HTMLInputElement).value,
    ).toBe("A long question");
    expect(
      screen.queryByText("A long question", { selector: "div" }),
    ).toBeNull();
    // The error is cleared, so the earlier conversation cannot be edited away.
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText("Hi")).toBeDefined();
    expect(screen.getByText("Hello!")).toBeDefined();
  });

  test("does not take focus or scroll the page on load", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(<Chat />);

    expect(document.activeElement).not.toBe(
      screen.getByLabelText("Your question"),
    );
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  test("gives focus back to the input after an answer, without scrolling the page", async () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    fetchMock.mockResolvedValue(answer("Hello!"));
    render(<Chat />);

    ask("Hi");

    expect(await screen.findByText("Hello!")).toBeDefined();
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByLabelText("Your question"),
      ),
    );
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  test("shows a typing indicator and a Stop button while waiting", async () => {
    let respond: (response: Response) => void = () => {};
    fetchMock.mockReturnValue(
      new Promise((resolve) => {
        respond = resolve;
      }),
    );
    render(<Chat />);

    ask("Hi");

    expect(await screen.findByText("The bot is typing")).toBeDefined();
    expect(
      screen
        .getByRole("log", { name: "Chat messages" })
        .getAttribute("aria-busy"),
    ).toBe("true");
    expect(screen.getByRole("button", { name: "Stop" })).toBeDefined();
    expect(screen.queryByRole("button", { name: "Send" })).toBeNull();

    respond(answer("Hello!"));
    expect(await screen.findByText("Hello!")).toBeDefined();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Send" })).toBeDefined(),
    );
  });
});

describe("chatRequestBody", () => {
  test("sends only the last messages the server uses", () => {
    const messages = Array.from({ length: 30 }, (_, i) => ({
      id: String(i),
      role: i % 2 === 0 ? ("user" as const) : ("assistant" as const),
      parts: [{ type: "text" as const, text: `message ${i}` }],
    }));

    const body = chatRequestBody(messages);

    expect(body.messages).toHaveLength(MESSAGES_SENT_TO_MODEL);
    expect(body.messages.at(-1)?.id).toBe("29");
  });
});

describe("visitorErrorMessage", () => {
  test.each([
    [
      "a JSON error body",
      JSON.stringify({ error: CHAT_ERRORS.tooLong }),
      CHAT_ERRORS.tooLong,
    ],
    ["a stream error text", CHAT_ERRORS.resting, CHAT_ERRORS.resting],
    [
      "an unknown JSON error",
      JSON.stringify({ error: "db password wrong" }),
      CHAT_ERRORS.generic,
    ],
    ["unknown text", "TypeError: failed to fetch", CHAT_ERRORS.generic],
    ["broken JSON", "{not json", CHAT_ERRORS.generic],
  ])("maps %s", (_, message, expected) => {
    expect(visitorErrorMessage(new Error(message))).toBe(expected);
  });

  test("maps a missing error to the generic message", () => {
    expect(visitorErrorMessage(undefined)).toBe(CHAT_ERRORS.generic);
  });
});

describe("ChatErrorBoundary", () => {
  test("shows a fallback instead of breaking the page", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    function Broken(): never {
      throw new Error("render failed");
    }

    render(
      <ChatErrorBoundary>
        <Broken />
      </ChatErrorBoundary>,
    );

    expect(screen.getByRole("alert").textContent).toBe(
      "The chat is unavailable right now.",
    );
    vi.restoreAllMocks();
  });
});
