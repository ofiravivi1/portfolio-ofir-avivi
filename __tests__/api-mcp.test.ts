// @vitest-environment node
import { expect, test, vi } from "vitest";
import { POST } from "@/app/api/mcp/route";
import { projects } from "@/lib/projects";

vi.mock("server-only", () => ({}));

function send(message: object, headers: Record<string, string> = {}) {
  return POST(
    new Request("http://localhost/api/mcp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        ...headers,
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, ...message }),
    }),
  );
}

/** Sends one MCP message to the route, like a client would. */
async function callMcp(method: string, params: object = {}) {
  const response = await send({ method, params });
  expect(response.status).toBe(200);
  const text = await response.text();
  // The answer is either plain JSON or one server-sent event with JSON in it.
  const data = text.match(/^data: (\{.*)$/m)?.[1] ?? text;
  return JSON.parse(data);
}

test("the server offers one read-only tool, list_projects", async () => {
  const { result } = await callMcp("tools/list");
  expect(result.tools.map((tool: { name: string }) => tool.name)).toEqual([
    "list_projects",
  ]);
  expect(result.tools[0].annotations.readOnlyHint).toBe(true);
});

test("list_projects returns every project on the site", async () => {
  const { result } = await callMcp("tools/call", {
    name: "list_projects",
    arguments: {},
  });
  expect(result.isError).toBeFalsy();
  expect(JSON.parse(result.content[0].text)).toEqual(
    projects.map((project) => ({
      ...project,
      inProgress: project.inProgress ?? false,
    })),
  );
});

test("list_projects explains what to fix when it gets an argument", async () => {
  const reply = await callMcp("tools/call", {
    name: "list_projects",
    arguments: { color: "blue" },
  });
  expect(reply.result?.isError ?? Boolean(reply.error)).toBe(true);
  expect(JSON.stringify(reply)).toContain("takes no arguments");
});

test("an unknown tool is an error", async () => {
  const reply = await callMcp("tools/call", {
    name: "delete_projects",
    arguments: {},
  });
  expect(reply.result?.isError ?? Boolean(reply.error)).toBe(true);
});

test("the description says there may be other projects", async () => {
  const { result } = await callMcp("tools/list");
  expect(result.tools[0].description).toContain("may have others");
});

test("a request that is too large is refused", async () => {
  const response = await send({
    method: "tools/call",
    params: { name: "list_projects", arguments: { x: "a".repeat(20_000) } },
  });
  expect(response.status).toBe(413);
  expect((await response.json()).error.message).toContain("too large");
});

test("nobody can hold a connection open by subscribing", async () => {
  const response = await send(
    {
      method: "subscriptions/listen",
      params: {
        notifications: { toolsListChanged: true },
        _meta: {
          "io.modelcontextprotocol/protocolVersion": "2026-07-28",
          "io.modelcontextprotocol/clientInfo": { name: "test", version: "1" },
          "io.modelcontextprotocol/clientCapabilities": {},
        },
      },
    },
    {
      "MCP-Protocol-Version": "2026-07-28",
      "Mcp-Method": "subscriptions/listen",
    },
  );
  // Reading to the end only finishes if the server closes the connection.
  expect(await response.text()).toContain('"error"');
});

test("list_projects points to a page that shows its result as cards", async () => {
  const { result: list } = await callMcp("tools/list");
  const uri = list.tools[0]._meta.ui.resourceUri;
  expect(uri).toMatch(/^ui:\/\//);

  const { result: read } = await callMcp("resources/read", { uri });
  expect(read.contents[0].mimeType).toBe("text/html;profile=mcp-app");
  expect(read.contents[0].text).toContain("<!doctype html>");

  const { result } = await callMcp("tools/call", {
    name: "list_projects",
    arguments: {},
  });
  expect(result.structuredContent.projects).toEqual(
    JSON.parse(result.content[0].text),
  );
});
