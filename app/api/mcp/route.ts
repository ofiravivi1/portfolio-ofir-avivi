import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { readBodyWithLimit } from "@/lib/chat/read-body";
import { projects } from "@/lib/projects";
import {
  MCP_APP_MIME_TYPE,
  PROJECTS_CARD_URI,
  projectsCardHtml,
} from "@/lib/projects-card";

/** Largest request accepted, in bytes. Real MCP messages are far smaller. */
const MAX_BODY_BYTES = 20_000;

// Public and read-only: every tool here returns only what the site already shows.
const handler = createMcpHandler(
  (server) => {
    server.registerTool(
      "list_projects",
      {
        title: "List Ofir's projects",
        description:
          "Lists the projects shown on the home page of Ofir Avivi's portfolio site, with a description, technologies, GitHub link, demo link (a live page or a video) when there is one, and whether each is still in progress. Use it for questions about what Ofir has built or which technologies the projects use. These are selected projects and Ofir may have others, so do not say a project does not exist because it is missing here. Takes no arguments.",
        inputSchema: z.strictObject(
          {},
          {
            error:
              "list_projects takes no arguments. Call it again with an empty object: {}",
          },
        ),
        annotations: { readOnlyHint: true, openWorldHint: false },
        // Apps that support MCP Apps show the result as cards. The second key
        // is the old name of the first, for apps that still look for it.
        _meta: {
          ui: { resourceUri: PROJECTS_CARD_URI },
          "ui/resourceUri": PROJECTS_CARD_URI,
        },
      },
      async () => {
        const list = projects.map(({ inProgress = false, ...project }) => ({
          ...project,
          inProgress,
        }));
        return {
          // The text is for the model and for apps that show no cards.
          content: [{ type: "text", text: JSON.stringify(list, null, 2) }],
          structuredContent: { projects: list },
        };
      },
    );

    server.registerResource(
      "Project cards",
      PROJECTS_CARD_URI,
      {
        description: "Shows the result of list_projects as cards.",
        mimeType: MCP_APP_MIME_TYPE,
      },
      async () => ({
        contents: [
          {
            uri: PROJECTS_CARD_URI,
            mimeType: MCP_APP_MIME_TYPE,
            text: projectsCardHtml,
            _meta: { ui: { prefersBorder: true } },
          },
        ],
      }),
    );
  },
  {
    serverInfo: { name: "ofir-avivi-portfolio", version: "1.0.0" },
    // The tool list never changes while the server runs, so there is nothing
    // to subscribe to. Without this, anyone could hold connections open.
    maxSubscriptions: 0,
  },
);

/** An error in the JSON-RPC shape that MCP clients expect. */
function errorResponse(status: number, code: number, message: string) {
  return Response.json(
    { jsonrpc: "2.0", error: { code, message }, id: null },
    { status },
  );
}

export async function POST(request: Request): Promise<Response> {
  let body: string | null;
  try {
    body = await readBodyWithLimit(request, MAX_BODY_BYTES);
  } catch (error) {
    console.error("[mcp] could not read request body", {
      name: error instanceof Error ? error.name : typeof error,
    });
    return errorResponse(400, -32700, "Could not read the request. Try again.");
  }
  if (body === null) {
    return errorResponse(
      413,
      -32600,
      `Request too large. Keep it under ${MAX_BODY_BYTES} bytes.`,
    );
  }

  // The body can be read only once, so the handler gets a copy of the request.
  return handler(
    new Request(request.url, {
      method: "POST",
      headers: request.headers,
      body,
      signal: request.signal,
    }),
  );
}

export { handler as GET };
