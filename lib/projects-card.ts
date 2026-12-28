/** Where MCP clients find the project cards. */
export const PROJECTS_CARD_URI = "ui://ofir-avivi-portfolio/projects.html";

/** The type that marks a page as an MCP App, shown inside the conversation. */
export const MCP_APP_MIME_TYPE = "text/html;profile=mcp-app";

/**
 * The page an AI app shows in the conversation for list_projects. It holds no
 * projects itself: the app sends it the tool's result, and it draws the cards.
 *
 * It runs in a sandbox with no network access, so everything is inline and the
 * site's fonts are replaced by similar ones. The colors are copied from
 * app/globals.css, and a test checks that they still match.
 *
 * Messages follow the MCP Apps specification, version 2026-01-26:
 * https://github.com/modelcontextprotocol/ext-apps
 */
export const projectsCardHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ofir Avivi's projects</title>
<style>
:root {
  --page: #fbf8f6;
  --ink: #2b2626;
  --body: #4a4343;
  --muted: #6e6464;
  --accent: #9c5662;
  --card: #fff;
  --card-line: #eee2e1;
  --pill: #f7eeee;
  --pill-line: #ebd5d8;
  --pill-text: #5e4a4d;
  --badge: #f4e3e5;
  --badge-text: #87424f;
  color-scheme: light;
}
[data-theme="dark"] {
  --page: #1c1819;
  --ink: #f3ecea;
  --body: #cfc5c4;
  --muted: #a89d9c;
  --accent: #e0aeb6;
  --card: #252021;
  --card-line: #3a3033;
  --pill: #2c2426;
  --pill-line: #4a3b3e;
  --pill-text: #e3d6d6;
  --badge: #3a2a2e;
  --badge-text: #f0c6cc;
  color-scheme: dark;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  padding: 16px;
  background: var(--page);
  color: var(--ink);
  font: 15px/1.6 Jost, system-ui, sans-serif;
}
#cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}
#cards > li { display: grid; }
.card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  padding: 20px;
  border: 1px solid var(--card-line);
  border-radius: 16px;
  background: var(--card);
}
.badge {
  padding: 2px 10px;
  border-radius: 99px;
  background: var(--badge);
  color: var(--badge-text);
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
h2 {
  margin: 0;
  font: 600 23px/1.2 "Cormorant Garamond", Georgia, serif;
}
p { margin: 0; }
.card p { color: var(--body); }
.tech {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.tech li {
  padding: 1px 10px;
  border: 1px solid var(--pill-line);
  border-radius: 99px;
  background: var(--pill);
  color: var(--pill-text);
  font-size: 12px;
}
.links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: auto;
  padding-top: 6px;
}
.links a {
  padding: 7px 16px;
  border: 1px solid var(--ink);
  border-radius: 99px;
  color: var(--ink);
  font-size: 13px;
  text-decoration: none;
}
.links a:hover { border-color: var(--accent); color: var(--accent); }
.links a:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
#status { color: var(--muted); overflow-wrap: anywhere; }
#cards:not(:empty) + #status:not(:empty) { margin-top: 12px; }
</style>
</head>
<body>
<ul id="cards" aria-label="Projects"></ul>
<p id="status" role="status">Loading projects…</p>
<script>
(function () {
  var cards = document.getElementById("cards");
  var status = document.getElementById("status");
  var waiting = {};
  var nextId = 1;
  var canOpenLinks = false;

  function send(message) {
    message.jsonrpc = "2.0";
    window.parent.postMessage(message, "*");
  }

  // Calls done(result), or done(null) if the app answered with an error.
  function request(method, params, done) {
    var id = nextId++;
    waiting[id] = done;
    send({ id: id, method: method, params: params });
  }

  function add(parent, tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    // Always as text, never as HTML.
    if (text) element.textContent = text;
    parent.appendChild(element);
    return element;
  }

  function addLink(parent, text, label, url) {
    if (typeof url !== "string" || url.indexOf("https://") !== 0) return;
    var link = add(parent, "a", "", text);
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", label);
    // The sandbox may block normal links, so ask the app to open them.
    link.addEventListener("click", function (event) {
      if (!canOpenLinks) return;
      event.preventDefault();
      status.textContent = "";
      request("ui/open-link", { url: url }, function (result) {
        if (!result || result.isError) {
          status.textContent = "The link did not open. Its address: " + url;
        }
      });
    });
  }

  function showProjects(result) {
    var data = result && result.structuredContent;
    cards.textContent = "";
    if (!data || result.isError || !Array.isArray(data.projects)) {
      status.textContent = "Could not load the projects. Try asking again.";
      return;
    }
    status.textContent = "";
    data.projects.forEach(function (project) {
      var card = add(add(cards, "li"), "article", "card");
      if (project.inProgress) add(card, "span", "badge", "In development");
      add(card, "h2", "", project.title);
      add(card, "p", "", project.description);
      var tech = add(card, "ul", "tech");
      tech.setAttribute("aria-label", "Technologies");
      project.tech.forEach(function (name) { add(tech, "li", "", name); });
      var links = add(card, "div", "links");
      addLink(links, "View on GitHub", project.title + " on GitHub", project.repo);
      addLink(links, "Demo", project.title + " demo", project.link);
    });
  }

  function useTheme(context) {
    if (context && context.theme) {
      document.documentElement.setAttribute("data-theme", context.theme);
    }
  }

  function sendSize() {
    var height = Math.ceil(document.body.getBoundingClientRect().height);
    send({ method: "ui/notifications/size-changed", params: { height: height } });
  }

  window.addEventListener("message", function (event) {
    var message = event.data;
    if (event.source !== window.parent || !message || message.jsonrpc !== "2.0") return;

    if (!message.method) {
      var done = waiting[message.id];
      delete waiting[message.id];
      if (done) done(message.error ? null : message.result);
    } else if (message.id !== undefined) {
      if (message.method === "ping" || message.method === "ui/resource-teardown") {
        send({ id: message.id, result: {} });
      } else {
        send({ id: message.id, error: { code: -32601, message: "Method not found" } });
      }
    } else if (message.method === "ui/notifications/tool-result") {
      showProjects(message.params);
    } else if (message.method === "ui/notifications/tool-cancelled") {
      status.textContent = "The request was stopped.";
    } else if (message.method === "ui/notifications/host-context-changed") {
      useTheme(message.params);
    }
  });

  useTheme({
    theme: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
  });

  request(
    "ui/initialize",
    {
      protocolVersion: "2026-01-26",
      appInfo: { name: "ofir-avivi-projects", version: "1.0.0" },
      appCapabilities: {},
    },
    function (result) {
      if (!result) {
        status.textContent = "Could not load the projects. Try asking again.";
        return;
      }
      canOpenLinks = Boolean(result.hostCapabilities && result.hostCapabilities.openLinks);
      useTheme(result.hostContext);
      send({ method: "ui/notifications/initialized" });
      new ResizeObserver(sendSize).observe(document.body);
    },
  );
})();
</script>
</body>
</html>
`;
