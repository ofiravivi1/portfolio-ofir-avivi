// @vitest-environment node
import { expect, test } from "vitest";
import { POST } from "@/app/api/mcp/route";
import { projects } from "@/lib/projects";

/** Sends one MCP message to the route, like a client would. */
async function callMcp(method: string, params: object = {}) {
  const response = await POST(
    new Request("http://localhost/api/mcp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    }),
  );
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
