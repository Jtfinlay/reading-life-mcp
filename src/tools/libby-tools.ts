import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { LibbyClient } from "../clients/libby.js";

export function registerLibbyTools(server: McpServer, client: LibbyClient, hasLibraryKey: boolean) {
  server.tool(
    "libby_get_loans",
    "Get your current Libby/OverDrive library loans (checked-out ebooks and audiobooks)",
    {},
    async () => {
      const loans = await client.getLoans();
      return {
        content: [{ type: "text", text: JSON.stringify(loans, null, 2) }],
      };
    },
  );

  server.tool(
    "libby_get_holds",
    "Get your current Libby/OverDrive holds (books you're waiting for)",
    {},
    async () => {
      const holds = await client.getHolds();
      return {
        content: [{ type: "text", text: JSON.stringify(holds, null, 2) }],
      };
    },
  );

  if (hasLibraryKey) {
    server.tool(
      "libby_search",
      "Search your library's OverDrive catalog for ebooks and audiobooks",
      { query: z.string().describe("Search query (title, author, or keyword)") },
      async ({ query }) => {
        const results = await client.search(query);
        return {
          content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
        };
      },
    );

    server.tool(
      "libby_get_availability",
      "Check availability of a specific title in your library's OverDrive catalog",
      { titleId: z.string().describe("OverDrive title ID (from search results)") },
      async ({ titleId }) => {
        const availability = await client.getAvailability(titleId);
        return {
          content: [{ type: "text", text: JSON.stringify(availability, null, 2) }],
        };
      },
    );
  }
}
