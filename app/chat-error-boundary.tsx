"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { failed: boolean };

/** Keeps a crash in the chat from breaking the rest of the page. */
export default class ChatErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (process.env.NODE_ENV === "development") {
      console.error("[chat] render failed", error, info.componentStack);
    }
  }

  render() {
    if (this.state.failed) {
      return (
        <p
          role="alert"
          className="rounded-2xl border border-zinc-200 p-4 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400"
        >
          The chat is unavailable right now.
        </p>
      );
    }
    return this.props.children;
  }
}
