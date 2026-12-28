"use client";

import { useEffect, useRef, useState } from "react";

type Status = "idle" | "copied" | "selected";

const messages: Record<Status, string> = {
  idle: "",
  copied: "Address copied",
  selected: "Could not copy. The address is selected, so you can copy it.",
};

/** An address in a box, with a button that copies it. */
export default function CopyAddress({ address }: { address: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const addressRef = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(address);
      setStatus("copied");
      timer.current = setTimeout(() => setStatus("idle"), 2000);
    } catch {
      // The browser blocked copying: select the address for a manual copy.
      if (addressRef.current) {
        window.getSelection()?.selectAllChildren(addressRef.current);
      }
      setStatus("selected");
    }
  }

  return (
    <div>
      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-card-line bg-card px-6 py-5 sm:flex-row sm:px-8">
        <code
          ref={addressRef}
          className="min-w-0 text-[15px] leading-relaxed wrap-break-word text-ink"
        >
          {address}
        </code>
        <button
          type="button"
          onClick={copy}
          aria-label="Copy the MCP address"
          className="min-w-[112px] shrink-0 rounded-full bg-ink px-6 py-3 text-sm tracking-[0.1em] text-page uppercase transition-opacity outline-none hover:opacity-85 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          {status === "copied" ? "Copied" : "Copy"}
        </button>
      </div>
      <p
        role="status"
        className={status === "selected" ? "mt-3 text-sm text-body" : "sr-only"}
      >
        {messages[status]}
      </p>
    </div>
  );
}
