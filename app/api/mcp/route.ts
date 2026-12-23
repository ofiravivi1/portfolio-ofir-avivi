import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { projects } from "@/lib/projects";

// Public and read-only: every tool here returns only what the site already shows.
const handler = createMcpHandler(
  (server) => {
    server.registerTool(
      "list_projects",
      {
        title: "List Ofir's projects",
        description:
          "Lists all of Ofir Avivi's software projects from the portfolio site, with a description, technologies, GitHub link and whether each is still in progress. Use it for any question about what Ofir has built or which technologies the projects use. Takes no arguments.",
        inputSchema: z.strictObject(
          {},
          {
            error:
              "list_projects takes no arguments. Call it again with an empty object: {}",
          },
        ),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async () => {
        const list = projects.map(({ inProgress = false, ...project }) => ({
          ...project,
          inProgress,
        }));
        return {
          content: [{ type: "text", text: JSON.stringify(list, null, 2) }],
        };
      },
    );
  },
  { serverInfo: { name: "ofir-avivi-portfolio", version: "1.0.0" } },
);

export { handler as GET, handler as POST };
