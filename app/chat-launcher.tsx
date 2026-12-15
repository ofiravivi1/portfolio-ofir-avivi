"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { LuMessageCircle, LuX } from "react-icons/lu";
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
          className="fixed right-4 bottom-24 z-50 flex max-h-[calc(100dvh-7rem)] w-[min(24rem,calc(100vw-2rem))] flex-col rounded-2xl border border-line bg-card shadow-xl sm:right-6"
        >
          <div className="flex shrink-0 items-start justify-between gap-3 px-4 pt-4 pb-2">
            <div>
              <h2 id={titleId} className="font-serif text-2xl font-semibold">
                Ask about Ofir
              </h2>
              <p id={noticeId} className="mt-1 text-xs text-muted">
                An AI assistant that answers from Ofir&apos;s CV. It can make
                mistakes.
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close chat"
              className="rounded-md p-1 text-muted transition-colors hover:bg-band hover:text-ink"
            >
              <LuX aria-hidden="true" className="size-5" />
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
        className="fixed right-4 bottom-4 z-50 flex h-14 items-center justify-center gap-2 rounded-full border border-line bg-card px-5 text-ink shadow-[0_10px_30px_var(--card-shadow)] transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:right-6 sm:bottom-6"
      >
        {open ? (
          <LuX aria-hidden="true" className="size-5 text-accent" />
        ) : (
          <LuMessageCircle aria-hidden="true" className="size-5 text-accent" />
        )}
        <span aria-hidden="true" className="text-[15px]">
          {open ? "Close" : "Ask About Me"}
        </span>
      </button>
    </>
  );
}
