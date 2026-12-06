"use client";

import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CHAT_ERRORS, visitorErrorMessage } from "@/lib/chat-errors";
import { MAX_USER_CHARS } from "@/lib/chat/limits";
import ChatMarkdown from "./chat-markdown";
import { useChatState, usePopupOpen } from "./chat-provider";

const SUGGESTIONS = [
  "What is Ofir studying?",
  "Which programming languages does Ofir know?",
  "Tell me about Ofir's projects",
];

function messageText(message: UIMessage): string {
  return message.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("");
}

type ChatProps = {
  /** Extra classes for the chat's outer box. */
  className?: string;
  /** This chat is the one in the floating window. */
  inPopup?: boolean;
  /** Height of the message list, e.g. smaller in the floating popup. */
  logClassName?: string;
  /** Focus the input when the chat appears (the popup opening). */
  autoFocus?: boolean;
};

export default function Chat({
  className = "",
  logClassName = "h-96",
  inPopup = false,
  autoFocus = false,
}: ChatProps) {
  const [popupOpen] = usePopupOpen();
  // While the window is open, only its chat announces new messages, so screen
  // readers don't read every answer twice.
  const announce = inPopup || !popupOpen;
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
    <div
      className={`flex flex-col rounded-2xl border border-zinc-200 dark:border-zinc-800 ${className}`}
    >
      <div
        ref={logRef}
        role="log"
        aria-label="Chat messages"
        aria-live={announce ? "polite" : "off"}
        aria-busy={busy}
        className={`flex flex-col gap-3 overflow-y-auto p-4 ${logClassName}`}
      >
        {messages.length === 0 && (
          <div className="m-auto flex flex-col items-center gap-3 text-center">
            <p className="text-zinc-600 dark:text-zinc-400">
              Ask anything about Ofir&apos;s studies, skills and projects.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => send(suggestion)}
                  className="rounded-full border border-zinc-300 px-3 py-1 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                >
                  {suggestion}
                </button>
              ))}
            </div>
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
                  ? "self-end bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "self-start bg-zinc-100 text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100"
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
            className="self-start rounded-2xl bg-zinc-100 px-4 py-2 text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400"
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

      <form
        onSubmit={onSubmit}
        className="flex gap-2 border-t border-zinc-200 p-3 dark:border-zinc-800"
      >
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
          className="min-w-0 flex-1 rounded-full border border-zinc-300 bg-transparent px-4 py-2 outline-none focus:border-zinc-500 dark:border-zinc-700"
        />
        {busy ? (
          <button
            type="button"
            onClick={() => void stop()}
            className="rounded-full border border-zinc-300 px-4 py-2 font-medium dark:border-zinc-700"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="rounded-full bg-zinc-900 px-4 py-2 font-medium text-white disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900"
          >
            Send
          </button>
        )}
      </form>
    </div>
  );
}
