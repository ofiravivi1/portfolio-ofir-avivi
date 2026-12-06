import { createUIMessageStreamResponse, type UIMessageChunk } from "ai";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import Chat from "../app/chat";
import ChatLauncher from "../app/chat-launcher";
import ChatMarkdown, { safeUrl } from "../app/chat-markdown";
import { ChatProvider } from "../app/chat-provider";

function answer(text: string) {
  const chunks: UIMessageChunk[] = [
    { type: "start" },
    { type: "text-start", id: "t" },
    { type: "text-delta", id: "t", delta: text },
    { type: "text-end", id: "t" },
    { type: "finish" },
  ];
  return createUIMessageStreamResponse({
    stream: new ReadableStream({
      start(controller) {
        for (const chunk of chunks) controller.enqueue(chunk);
        controller.close();
      },
    }),
  });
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

describe("ChatMarkdown", () => {
  test("renders bold, lists and safe links", () => {
    const { container } = render(
      <ChatMarkdown
        text={
          "Ofir knows **Python**.\n\n- C\n- SQL\n\n[LinkedIn](https://www.linkedin.com/in/x) or [email](mailto:a@b.c)"
        }
      />,
    );

    expect(container.querySelector("strong")?.textContent).toBe("Python");
    expect(container.querySelectorAll("li")).toHaveLength(2);
    const link = screen.getByRole("link", { name: "LinkedIn" });
    expect(link.getAttribute("href")).toBe("https://www.linkedin.com/in/x");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(
      screen.getByRole("link", { name: "email" }).getAttribute("href"),
    ).toBe("mailto:a@b.c");
  });

  test("never renders a javascript: link, raw HTML or images", () => {
    const { container } = render(
      <ChatMarkdown
        text={
          '[click](javascript:alert(1)) <b onclick="x">bold</b> <script>alert(1)</script> ![pic](https://evil.test/track.png)'
        }
      />,
    );

    expect(container.querySelector("a")).toBeNull();
    expect(container.querySelector("b")).toBeNull();
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
    expect(container.innerHTML).not.toContain("javascript:");
    expect(container.textContent).toContain("click");
  });

  test.each([
    ["https://x.test/a", "https://x.test/a"],
    ["http://x.test", "http://x.test"],
    ["mailto:a@b.c", "mailto:a@b.c"],
    ["javascript:alert(1)", ""],
    ["JAVASCRIPT:alert(1)", ""],
    ["data:text/html,hi", ""],
    ["/relative", ""],
  ])("safeUrl(%s)", (url, expected) => {
    expect(safeUrl(url)).toBe(expected);
  });
});

describe("ChatLauncher", () => {
  function renderPage() {
    return render(
      <ChatProvider>
        <section id="chat">
          <Chat />
        </section>
        <ChatLauncher sectionId="chat" />
      </ChatProvider>,
    );
  }

  test("opens a chat window that shares the conversation with the section", async () => {
    fetchMock.mockResolvedValue(answer("Ofir studies at HIT."));
    renderPage();

    const section = screen.getByRole("log", { name: "Chat messages" });
    fireEvent.change(screen.getByLabelText("Your question"), {
      target: { value: "Where does Ofir study?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    await within(section).findByText("Ofir studies at HIT.");

    fireEvent.click(screen.getByRole("button", { name: "Open chat" }));

    const dialog = screen.getByRole("dialog", { name: "Ask about Ofir" });
    expect(within(dialog).getByText("Where does Ofir study?")).toBeDefined();
    expect(within(dialog).getByText("Ofir studies at HIT.")).toBeDefined();
    expect(document.activeElement).toBe(
      within(dialog).getByLabelText("Your question"),
    );
  });

  test("Escape closes the window and returns focus to the button", () => {
    renderPage();

    fireEvent.click(screen.getByRole("button", { name: "Open chat" }));
    expect(screen.getByRole("dialog")).toBeDefined();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("dialog")).toBeNull();
    const button = screen.getByRole("button", { name: "Open chat" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
  });
});
