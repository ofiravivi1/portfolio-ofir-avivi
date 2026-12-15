"use client";

import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CHAT_ERRORS, visitorErrorMessage } from "@/lib/chat-errors";
import { MAX_USER_CHARS } from "@/lib/chat/limits";
import ChatMarkdown from "./chat-markdown";
import { useChatState } from "./chat-provider";

function messageText(message: UIMessage): string {
  return message.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("");
}

type ChatProps = {
  /** Extra classes for the chat's outer box. */
  className?: string;
  /** Height of the message list, e.g. smaller in the floating popup. */
  logClassName?: string;
  /** Focus the input when the chat appears (the popup opening). */
  autoFocus?: boolean;
};

export default function Chat({
  className = "",
  logClassName = "h-96",
  autoFocus = false,
}: ChatProps) {
  const [input, setInput] = useState("");
  const inputId = useId();
  const {
    messages,
    setMessages,
    sendMessage,
    regenerate,
    stop,
    status,
    error,
    clearError,
  } = useChat({ chat: useChatState() });
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  const busy = status === "submitted" || status === "streaming";
  const errorMessage = status === "error" ? visitorErrorMessage(error) : null;
  const tooLong = errorMessage === CHAT_ERRORS.tooLong;
  // Retrying at once would only hit the limit again: the visitor waits instead.
  const canRetry =
    errorMessage !== null && errorMessage !== CHAT_ERRORS.rateLimited;

  const last = messages[messages.length - 1];
  const waitingForText =
    status === "submitted" ||
    (status === "streaming" &&
      last?.role === "assistant" &&
      messageText(last) === "");

  // Keep the newest message in view by scrolling the message list only,
  // never the page, so the visitor can read other sections while it streams.
  useEffect(() => {
    const log = logRef.current;
    if (log && messages.length > 0) log.scrollTop = log.scrollHeight;
  }, [messages, status]);

  // Give focus back to the input when a request ends, so the visitor can
  // type the next question. Not on page load, where focus belongs at the top.
  // A failed request is shown by useChat through `status` and `error`.
  function focusInputWhenDone(request: Promise<void>) {
    const focusInput = () => inputRef.current?.focus({ preventScroll: true });
    void request.then(focusInput, focusInput);
  }

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    focusInputWhenDone(sendMessage({ text: trimmed }));
    setInput("");
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    send(input);
  }

  // "Try again" would resend a message the server rejected as too long, so
  // put it back in the input for editing instead.
  function editRejectedMessage() {
    const rejected = messages.findLast((m) => m.role === "user");
    if (!rejected) return;
    setMessages(messages.filter((m) => m.id !== rejected.id));
    clearError();
    setInput(messageText(rejected));
    inputRef.current?.focus();
  }

  return (
    <div className={`flex flex-col ${className}`}>
      <div
        ref={logRef}
        role="log"
        aria-label="Chat messages"
        aria-live="polite"
        aria-busy={busy}
        className={`flex flex-col gap-3 overflow-y-auto p-4 ${logClassName}`}
      >
        {messages.length === 0 && (
          <div className="m-auto flex flex-col items-center gap-2 px-4 text-center">
            <p className="font-serif text-xl font-semibold">
              Ask me anything about Ofir
            </p>
            <p className="text-sm text-muted">
              I can answer questions about Ofir&apos;s studies, skills, projects
              and experience.
            </p>
          </div>
        )}

        {messages.map((message) => {
          const text = messageText(message);
          if (!text) return null;
          const fromVisitor = message.role === "user";
          return (
            <div
              key={message.id}
              className={`max-w-[85%] rounded-2xl px-4 py-2 leading-7 ${
                fromVisitor
                  ? "self-end bg-ink text-page"
                  : "self-start bg-band text-ink"
              }`}
            >
              <span className="sr-only">{fromVisitor ? "You: " : "Bot: "}</span>
              {fromVisitor ? (
                <span className="whitespace-pre-wrap">{text}</span>
              ) : (
                <ChatMarkdown text={text} />
              )}
            </div>
          );
        })}

        {waitingForText && (
          <div
            role="status"
            className="self-start rounded-2xl bg-band px-4 py-2 text-muted"
          >
            <span aria-hidden="true" className="animate-pulse">
              ● ● ●
            </span>
            <span className="sr-only">The bot is typing</span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-3 self-start text-sm text-red-700 dark:text-red-400"
          >
            <span>{errorMessage}</span>
            {tooLong ? (
              <button
                type="button"
                onClick={editRejectedMessage}
                className="font-medium underline"
              >
                Edit message
              </button>
            ) : (
              canRetry && (
                <button
                  type="button"
                  onClick={() => focusInputWhenDone(regenerate())}
                  className="font-medium underline"
                >
                  Try again
                </button>
              )
            )}
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} className="flex gap-2 border-t border-line p-3">
        <label htmlFor={inputId} className="sr-only">
          Your question
        </label>
        <input
          id={inputId}
          autoFocus={autoFocus}
          ref={inputRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          maxLength={MAX_USER_CHARS}
          placeholder="Ask about Ofir..."
          autoComplete="off"
          className="min-w-0 flex-1 rounded-lg border border-line bg-transparent px-3 py-2 text-base text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent sm:text-sm"
        />
        {busy ? (
          <button
            type="button"
            onClick={() => void stop()}
            className="rounded-lg border border-line px-4 py-2 text-sm font-medium"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-page transition-opacity disabled:opacity-40"
          >
            Send
          </button>
        )}
      </form>
    </div>
  );
}
