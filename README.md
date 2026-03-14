# reading-life-mcp

MCP server wrapping **Libby** (OverDrive) and **StoryGraph** APIs. Exposes your reading life — loans, holds, shelves, and search — as MCP tools for Claude and other AI assistants.

## Tools

### Libby (OverDrive)
| Tool | Description |
|------|-------------|
| `libby_get_loans` | Current library loans (checked-out ebooks/audiobooks) |
| `libby_get_holds` | Current holds (waitlisted books) |
| `libby_search` | Search your library's OverDrive catalog |
| `libby_get_availability` | Check availability of a specific title |

### StoryGraph
| Tool | Description |
|------|-------------|
| `storygraph_currently_reading` | Books you're currently reading |
| `storygraph_tbr` | Your to-be-read list |
| `storygraph_read` | Books you've finished |
| `storygraph_search_books` | Search StoryGraph's catalog |

## Environment Variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `LIBBY_TOKEN` | For Libby tools | Bearer token from Libby sync |
| `LIBBY_LIBRARY_KEY` | For search/availability | Library slug (e.g. `lapl`) |
| `STORYGRAPH_COOKIE` | For StoryGraph tools | `remember_user_token` cookie |
| `STORYGRAPH_USERNAME` | For StoryGraph tools | Your StoryGraph username |

Tools are gracefully omitted when their env vars are absent.

## Getting Auth Tokens

### Libby Token
1. Open the Libby app and go to **Settings → Copy To Another Device**
2. Use the sync code to obtain the bearer token via the OverDrive Sentry API
3. The token is used for `Authorization: Bearer {token}` on `sentry-read.svc.overdrive.com`

### StoryGraph Cookie
1. Log in to [app.thestorygraph.com](https://app.thestorygraph.com)
2. Open browser DevTools → Application → Cookies
3. Copy the value of `remember_user_token`

## Usage

### Local (stdio) — Claude Desktop

```json
{
  "mcpServers": {
    "reading-life": {
      "command": "npx",
      "args": ["tsx", "src/index.ts"],
      "cwd": "/path/to/reading-life-mcp",
      "env": {
        "LIBBY_TOKEN": "your-token",
        "LIBBY_LIBRARY_KEY": "your-library",
        "STORYGRAPH_COOKIE": "your-cookie",
        "STORYGRAPH_USERNAME": "your-username"
      }
    }
  }
}
```

### Vercel (HTTP)

Deploy to Vercel, set env vars in the dashboard, then configure:

```json
{
  "mcpServers": {
    "reading-life": {
      "type": "url",
      "url": "https://your-app.vercel.app/api"
    }
  }
}
```

## Development

```bash
npm install
npm run dev          # Run stdio server locally
npx vercel dev       # Run Vercel dev server
npm run build        # Compile TypeScript
```
