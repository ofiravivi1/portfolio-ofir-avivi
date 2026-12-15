"use client";

import { LuMoon, LuSun } from "react-icons/lu";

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
      title="Switch between light and dark mode"
      className="flex size-11 items-center justify-center rounded-full border border-line text-ink transition duration-500 hover:-rotate-[25deg] hover:border-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none motion-reduce:hover:rotate-0"
    >
      <LuSun aria-hidden="true" className="hidden size-[18px] dark:block" />
      <LuMoon aria-hidden="true" className="block size-[18px] dark:hidden" />
    </button>
  );
}
