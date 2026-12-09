"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { FaCommentDots, FaTimes } from "react-icons/fa";
import Chat from "./chat";
import ChatErrorBoundary from "./chat-error-boundary";

/**
 * A floating button that opens the chat in a small window over the page.
 * The conversation lives in ChatProvider, so it is kept when the window closes.
 */
export default function ChatLauncher() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const panelId = useId();
  const noticeId = useId();

  function close() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  // Escape closes the window from inside it and from the round button.
  function closeOnEscape(event: KeyboardEvent) {
    if (open && event.key === "Escape") close();
  }

  return (
    <>
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-labelledby={titleId}
          aria-describedby={noticeId}
          onKeyDown={closeOnEscape}
          className="fixed right-4 bottom-24 z-20 flex max-h-[calc(100dvh-7rem)] w-[min(24rem,calc(100vw-2rem))] flex-col rounded-2xl bg-white shadow-2xl ring-1 ring-zinc-200 dark:bg-zinc-950 dark:ring-zinc-800"
        >
          <div className="flex shrink-0 items-start justify-between gap-3 px-4 pt-3 pb-2">
            <div>
              <h2
                id={titleId}
                className="font-semibold text-black dark:text-zinc-50"
              >
                Ask about Ofir
              </h2>
              <p
                id={noticeId}
                className="text-xs text-zinc-600 dark:text-zinc-400"
              >
                An AI assistant that answers from Ofir&apos;s CV. It can make
                mistakes.
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close chat"
              className="rounded-full p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            >
              <FaTimes aria-hidden="true" />
            </button>
          </div>
          <ChatErrorBoundary>
            <Chat
              className="min-h-0"
              logClassName="h-[min(26rem,60dvh)] min-h-0"
              autoFocus
            />
          </ChatErrorBoundary>
        </div>
      )}

      <button
        ref={buttonRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        onKeyDown={closeOnEscape}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={open ? "Close chat" : "Open chat"}
        className="fixed right-4 bottom-4 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-zinc-900 text-white shadow-lg transition-transform hover:scale-105 dark:bg-zinc-100 dark:text-zinc-900"
      >
        {open ? (
          <FaTimes size={20} aria-hidden="true" />
        ) : (
          <FaCommentDots size={22} aria-hidden="true" />
        )}
      </button>
    </>
  );
}
