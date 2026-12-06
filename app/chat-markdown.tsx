import ReactMarkdown, { type Components } from "react-markdown";

// Only simple formatting from the bot. Anything else (images, headings,
// tables, raw HTML) is unwrapped to its text. Images are left out so an answer
// can never load a URL by itself.
const ALLOWED_ELEMENTS = [
  "p",
  "br",
  "strong",
  "em",
  "ul",
  "ol",
  "li",
  "a",
  "code",
];

const SAFE_PROTOCOLS = ["http:", "https:", "mailto:"];

/** Keeps a link only if it is http, https or mailto; anything else becomes no link. */
export function safeUrl(url: string): string {
  try {
    const { protocol } = new URL(url);
    return SAFE_PROTOCOLS.includes(protocol) ? url : "";
  } catch {
    return ""; // A relative or malformed URL is dropped.
  }
}

const components: Components = {
  a: ({ href, children }) => {
    if (!href) return <>{children}</>;
    // Web links open in a new tab; mailto stays here, or it leaves a blank tab.
    const external = !href.startsWith("mailto:");
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className="font-medium underline underline-offset-2"
      >
        {children}
      </a>
    );
  },
  p: ({ children }) => <p className="[&:not(:first-child)]:mt-2">{children}</p>,
  ul: ({ children }) => <ul className="mt-2 list-disc pl-5">{children}</ul>,
  ol: ({ children }) => <ol className="mt-2 list-decimal pl-5">{children}</ol>,
  code: ({ children }) => (
    <code className="rounded bg-zinc-200 px-1 text-sm dark:bg-zinc-800">
      {children}
    </code>
  ),
};

/** The bot's answer as markdown. Raw HTML is never rendered. */
export default function ChatMarkdown({ text }: { text: string }) {
  return (
    <ReactMarkdown
      skipHtml
      allowedElements={ALLOWED_ELEMENTS}
      unwrapDisallowed
      urlTransform={safeUrl}
      components={components}
    >
      {text}
    </ReactMarkdown>
  );
}
