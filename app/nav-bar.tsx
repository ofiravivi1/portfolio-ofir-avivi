"use client";

import { useEffect, useState } from "react";

const links = [
  { href: "#home", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#projects", label: "Projects" },
  { href: "#contact", label: "Contact" },
];

// A section counts as current once its top passes this line, just below the
// fixed menu bar.
const ACTIVE_LINE = 96;

function findCurrentSection(): string | null {
  const sections = links
    .map((link) => document.getElementById(link.href.slice(1)))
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
    <header className="fixed inset-x-0 top-0 z-10 bg-white/80 backdrop-blur dark:bg-black/80">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-2xl items-center gap-3 overflow-x-auto pl-3 text-sm [scrollbar-width:none] after:w-14 after:shrink-0 after:content-[''] sm:after:hidden sm:justify-center sm:gap-8 sm:px-6 sm:text-base"
      >
        {links.map((link) => {
          const isActive = active === link.href;
          return (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setActive(link.href)}
              aria-current={isActive ? "location" : undefined}
              className={`relative py-1 font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-center after:rounded-full after:bg-current after:transition-transform after:duration-300 hover:text-black dark:hover:text-white ${
                isActive
                  ? "text-black after:scale-x-100 dark:text-white"
                  : "text-zinc-600 after:scale-x-0 dark:text-zinc-400"
              }`}
            >
              {link.label}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
