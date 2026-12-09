import { createUIMessageStreamResponse, type UIMessageChunk } from "ai";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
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
    const email = screen.getByRole("link", { name: "email" });
    expect(email.getAttribute("href")).toBe("mailto:a@b.c");
    // mailto opens the mail app in place, without leaving a blank tab.
    expect(email.getAttribute("target")).toBeNull();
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
        <ChatLauncher />
      </ChatProvider>,
    );
  }

  function openChat() {
    fireEvent.click(screen.getByRole("button", { name: "Open chat" }));
    return screen.getByRole("dialog", { name: "Ask about Ofir" });
  }

  test("the button opens the chat with the cursor in the input", () => {
    renderPage();
    expect(screen.queryByRole("dialog")).toBeNull();

    const dialog = openChat();

    expect(
      within(dialog).getByText("Ask me anything about Ofir"),
    ).toBeDefined();
    expect(dialog.getAttribute("aria-describedby")).toBeTruthy();
    expect(
      document.getElementById(dialog.getAttribute("aria-describedby")!)
        ?.textContent,
    ).toContain("An AI assistant");
    expect(document.activeElement).toBe(
      within(dialog).getByLabelText("Your question"),
    );
  });

  test("the conversation is kept when the window is closed and opened again", async () => {
    fetchMock.mockResolvedValue(answer("Ofir studies at HIT."));
    renderPage();

    let dialog = openChat();
    fireEvent.change(within(dialog).getByLabelText("Your question"), {
      target: { value: "Where does Ofir study?" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Send" }));
    await within(dialog).findByText("Ofir studies at HIT.");

    fireEvent.click(within(dialog).getByRole("button", { name: "Close chat" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    dialog = openChat();
    expect(within(dialog).getByText("Where does Ofir study?")).toBeDefined();
    expect(within(dialog).getByText("Ofir studies at HIT.")).toBeDefined();
  });

  test("Escape closes the window and returns focus to the button", () => {
    renderPage();
    const dialog = openChat();

    fireEvent.keyDown(within(dialog).getByLabelText("Your question"), {
      key: "Escape",
    });

    expect(screen.queryByRole("dialog")).toBeNull();
    const button = screen.getByRole("button", { name: "Open chat" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
  });

  test("Escape on the round button closes the window", () => {
    renderPage();
    const dialog = openChat();

    const roundButton = screen
      .getAllByRole("button", { name: "Close chat" })
      .find((button) => !dialog.contains(button));
    fireEvent.keyDown(roundButton!, { key: "Escape" });

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Open chat" }),
    );
  });
});
