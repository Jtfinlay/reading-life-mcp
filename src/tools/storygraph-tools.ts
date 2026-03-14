import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StorygraphClient } from "../clients/storygraph.js";

export function registerStorygraphTools(server: McpServer, client: StorygraphClient) {
  server.tool(
    "storygraph_currently_reading",
    "Get books you're currently reading on StoryGraph",
    {},
    async () => {
      const books = await client.getCurrentlyReading();
      return {
        content: [{ type: "text", text: JSON.stringify(books, null, 2) }],
      };
    },
  );

  server.tool(
    "storygraph_tbr",
    "Get your to-be-read (TBR) list from StoryGraph",
    {},
    async () => {
      const books = await client.getTBR();
      return {
        content: [{ type: "text", text: JSON.stringify(books, null, 2) }],
      };
    },
  );

  server.tool(
    "storygraph_read",
    "Get books you've finished reading on StoryGraph",
    {},
    async () => {
      const books = await client.getBooksRead();
      return {
        content: [{ type: "text", text: JSON.stringify(books, null, 2) }],
      };
    },
  );

  server.tool(
    "storygraph_search_books",
    "Search for books on StoryGraph",
    { query: z.string().describe("Search query (title, author, or keyword)") },
    async ({ query }) => {
      const books = await client.search(query);
      return {
        content: [{ type: "text", text: JSON.stringify(books, null, 2) }],
      };
    },
  );
}
