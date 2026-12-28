import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { projects } from "@/lib/projects";
import { projectsCardHtml } from "@/lib/projects-card";

type Message = { id?: number; method?: string; params?: object };

let sent: Message[];
let page: AbortController;

/** Delivers a message to the page, as the AI app would. */
function receive(message: object, source: Window | null = window) {
  window.dispatchEvent(
    new MessageEvent("message", {
      data: { jsonrpc: "2.0", ...message },
      source,
    }),
  );
}

function showResult(params: object, source?: Window | null) {
  receive({ method: "ui/notifications/tool-result", params }, source);
}

const status = () => document.getElementById("status")?.textContent;

beforeEach(() => {
  sent = [];
  page = new AbortController();
  vi.spyOn(window, "postMessage").mockImplementation((message: Message) => {
    sent.push(message);
  });
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
    },
  );
  // Lets each test remove the listeners that its copy of the page added.
  const listen = window.addEventListener.bind(window);
  vi.spyOn(window, "addEventListener").mockImplementation(
    (type: string, listener: EventListenerOrEventListenerObject) =>
      listen(type, listener, { signal: page.signal }),
  );

  document.documentElement.innerHTML = projectsCardHtml;
  new Function(document.querySelector("script")!.textContent!)();
  receive({
    id: sent[0].id,
    result: {
      hostCapabilities: { openLinks: {} },
      hostContext: { theme: "dark" },
    },
  });
});

afterEach(() => {
  page.abort();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test("the page introduces itself and takes the app's theme", () => {
  expect(sent.map((message) => message.method)).toEqual([
    "ui/initialize",
    "ui/notifications/initialized",
  ]);
  expect(document.documentElement.dataset.theme).toBe("dark");
});

test("it draws a card for every project", () => {
  showResult({ structuredContent: { projects } });
  const cards = [...document.querySelectorAll(".card")];
  expect(cards.map((card) => card.querySelector("h2")?.textContent)).toEqual(
    projects.map((project) => project.title),
  );
  cards.forEach((card, index) => {
    const { inProgress = false, link, repo, tech } = projects[index];
    expect(card.textContent?.includes("In development")).toBe(inProgress);
    expect(
      [...card.querySelectorAll(".tech li")].map((item) => item.textContent),
    ).toEqual(tech);
    expect(
      [...card.querySelectorAll("a")].map((a) => a.getAttribute("href")),
    ).toEqual(link ? [repo, link] : [repo]);
  });
  expect(status()).toBe("");
});

test("a link opens through the app, and says so if it did not open", () => {
  showResult({ structuredContent: { projects } });
  document.querySelector("a")!.click();
  const request = sent.at(-1)!;
  expect(request).toMatchObject({
    method: "ui/open-link",
    params: { url: projects[0].repo },
  });
  receive({ id: request.id, error: { code: -32000, message: "Denied" } });
  expect(status()).toContain(projects[0].repo);
});

test("text is never treated as HTML, and unsafe links are left out", () => {
  const project = {
    title: "<img src=x>",
    description: "",
    tech: [],
    repo: "javascript:alert(1)",
  };
  showResult({ structuredContent: { projects: [project] } });
  expect(document.querySelector("h2")?.textContent).toBe("<img src=x>");
  expect(document.querySelector("img, a")).toBeNull();
});

test("a failed result shows a message", () => {
  showResult({ isError: true, content: [] });
  expect(status()).toContain("Could not load the projects");
});

test("messages from anyone but the app are ignored", () => {
  showResult({ structuredContent: { projects } }, null);
  expect(document.querySelector(".card")).toBeNull();
});

test("the colors match the site's", () => {
  /** The light and dark values of every color in a style sheet. */
  const colors = (css: string) =>
    [/:root \{([^}]*)\}/, /^\[data-theme="dark"\] \{([^}]*)\}/m].map(
      (block) =>
        new Map(
          [...css.match(block)![1].matchAll(/(--[\w-]+): ([^;]+);/g)].map(
            ([, name, value]) => [name, value] as const,
          ),
        ),
    );
  const site = colors(readFileSync("app/globals.css", "utf8"));
  colors(projectsCardHtml).forEach((theme, index) => {
    expect(theme.size).toBeGreaterThan(0);
    for (const [name, value] of theme) {
      expect(site[index].get(name), name).toBe(value);
    }
  });
});
