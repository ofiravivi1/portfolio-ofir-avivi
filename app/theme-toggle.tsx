"use client";

import { BsMoonFill, BsSunFill } from "react-icons/bs";

export default function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // The browser does not allow saving, so the choice lasts until reload.
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Switch between light and dark mode"
      className="fixed top-2 right-4 z-20 rounded-full border border-zinc-200 bg-white p-3 text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-black dark:text-zinc-100 dark:hover:bg-zinc-900"
    >
      <BsSunFill size={20} aria-hidden="true" className="hidden dark:block" />
      <BsMoonFill size={18} aria-hidden="true" className="block dark:hidden" />
    </button>
  );
}
