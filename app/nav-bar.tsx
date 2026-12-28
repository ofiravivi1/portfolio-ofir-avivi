"use client";

import { useEffect, useState } from "react";
import ThemeToggle from "./theme-toggle";

const links = [
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#projects", label: "Projects" },
  { href: "#ask-your-ai", label: "MCP" },
  { href: "#contact", label: "Contact" },
];

// Every section in page order; the name at the top of the menu bar links home.
const sectionIds = ["home", ...links.map((link) => link.href.slice(1))];

// A section counts as current once its top passes this line, just below the
// menu bar.
const ACTIVE_LINE = 96;

function findCurrentSection(): string | null {
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter((section) => section !== null);
  if (sections.length === 0) return null;

  // The last sections may be too short to reach the line: at the bottom of the
  // page, the last one is current.
  // Ignored before any scroll, when the page may still be loading and short.
  const atBottom =
    window.scrollY > 0 &&
    window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2;
  if (atBottom) return `#${sections[sections.length - 1].id}`;

  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= ACTIVE_LINE) current = section;
  }
  return `#${current.id}`;
}

export default function NavBar() {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const current = findCurrentSection();
        if (current) setActive(current);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <header className="sticky top-0 z-20 border-b border-line/60 bg-page">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-x-9 gap-y-2 px-5 py-3 sm:px-8 sm:py-5">
        <a
          href="#home"
          onClick={() => setActive("#home")}
          className="font-serif text-[26px] font-semibold tracking-wide"
        >
          Ofir <em className="text-accent">A.</em>
        </a>
        <nav
          aria-label="Main"
          className="order-3 w-full sm:order-2 sm:ms-auto sm:w-auto"
        >
          <ul className="flex justify-between text-xs tracking-[0.15em] uppercase min-[390px]:text-[13px] sm:justify-end sm:gap-9 sm:text-sm sm:tracking-[0.14em]">
            {links.map((link) => {
              const isActive = active === link.href;
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setActive(link.href)}
                    aria-current={isActive ? "location" : undefined}
                    className={`underline-grow inline-block py-2 hover:text-accent ${
                      isActive ? "text-accent" : ""
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="order-2 sm:order-3">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
