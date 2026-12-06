"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { FaCommentDots, FaTimes } from "react-icons/fa";
import Chat from "./chat";
import ChatErrorBoundary from "./chat-error-boundary";
import { usePopupOpen } from "./chat-provider";

/**
 * A floating button that opens the chat in a small window over the page.
 * It hides while the "Ask About Me" section (id `sectionId`) is on screen,
 * since the same chat is already in view there.
 */
export default function ChatLauncher({ sectionId }: { sectionId: string }) {
  const [open, setOpen] = usePopupOpen();
  // null until the first check, so the button doesn't flash when the page
  // loads already scrolled to the section.
  const [sectionVisible, setSectionVisible] = useState<boolean | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const panelId = useId();

  useEffect(() => {
    const section = document.getElementById(sectionId);
    if (!section || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) =>
      setSectionVisible(entry.isIntersecting),
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [sectionId]);

  function close() {
    setOpen(false);
    // While the section is on screen the button hides, so give focus to the
    // section's chat instead of losing it.
    const target = sectionVisible
      ? document.querySelector<HTMLInputElement>(`#${sectionId} input`)
      : buttonRef.current;
    target?.focus({ preventScroll: true });
  }

  // Escape closes the window from inside it and from the round button.
  function closeOnEscape(event: KeyboardEvent) {
    if (open && event.key === "Escape") close();
  }

  const showButton = open || sectionVisible === false;

  return (
    <>
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-labelledby={titleId}
          onKeyDown={closeOnEscape}
          className="fixed right-4 bottom-24 z-20 flex max-h-[calc(100dvh-7rem)] w-[min(24rem,calc(100vw-2rem))] flex-col rounded-2xl bg-white shadow-2xl ring-1 ring-zinc-200 dark:bg-zinc-950 dark:ring-zinc-800"
        >
          <div className="flex shrink-0 items-center justify-between px-4 pt-3 pb-2">
            <h2
              id={titleId}
              className="font-semibold text-black dark:text-zinc-50"
            >
              Ask about Ofir
            </h2>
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
              logClassName="h-[min(22rem,50dvh)] min-h-0"
              inPopup
              autoFocus
            />
          </ChatErrorBoundary>
        </div>
      )}

      {showButton && (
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
      )}
    </>
  );
}
