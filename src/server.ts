import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { LibbyClient } from "./clients/libby.js";
import { StorygraphClient } from "./clients/storygraph.js";
import { registerLibbyTools } from "./tools/libby-tools.js";
import { registerStorygraphTools } from "./tools/storygraph-tools.js";

export function registerTools(server: McpServer): void {
  const libbyToken = process.env.LIBBY_TOKEN;
  const libraryKey = process.env.LIBBY_LIBRARY_KEY;
  const storygraphCookie = process.env.STORYGRAPH_COOKIE;
  const storygraphUsername = process.env.STORYGRAPH_USERNAME;

  if (libbyToken) {
    const libbyClient = new LibbyClient(libbyToken, libraryKey);
    registerLibbyTools(server, libbyClient, !!libraryKey);
  }

  if (storygraphCookie && storygraphUsername) {
    const sgClient = new StorygraphClient(storygraphCookie, storygraphUsername);
    registerStorygraphTools(server, sgClient);
  }
}

export function buildServer(): McpServer {
  const server = new McpServer({
    name: "reading-life-mcp",
    version: "1.0.0",
  });

  registerTools(server);

  return server;
}
