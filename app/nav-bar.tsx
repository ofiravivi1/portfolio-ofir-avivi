const links = [
  { href: "#home", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#projects", label: "Projects" },
  { href: "#chat", label: "Chat" },
  { href: "#contact", label: "Contact" },
];

export default function NavBar() {
  return (
    <header className="fixed inset-x-0 top-0 z-10 bg-white/80 backdrop-blur dark:bg-black/80">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-2xl items-center gap-3 overflow-x-auto pl-3 text-sm [scrollbar-width:none] after:w-14 after:shrink-0 after:content-[''] sm:after:hidden sm:justify-center sm:gap-8 sm:px-6 sm:text-base"
      >
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="font-medium text-zinc-600 transition-colors hover:text-black dark:text-zinc-400 dark:hover:text-white"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
