import { createMcpHandler } from "mcp-handler";
import { registerTools } from "../src/server.js";

const handler = createMcpHandler(
  (server) => {
    registerTools(server);
  },
  { serverInfo: { name: "reading-life-mcp", version: "1.0.0" } },
);

export { handler as GET, handler as POST, handler as DELETE };
