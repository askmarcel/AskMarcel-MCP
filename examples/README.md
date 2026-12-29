# Client configuration examples

AskMarcel is a remote Streamable HTTP MCP server — no install required. Pick the file for your client, copy it into the right place, and replace `YOUR_API_KEY` with a key from https://web.askmarcel.app/developers.

| Client | File | Config location |
|--------|------|-----------------|
| Claude Desktop | [`claude-desktop.json`](./claude-desktop.json) | `claude_desktop_config.json` (Settings → Developer → Edit Config) |
| Cursor | [`cursor.json`](./cursor.json) | `~/.cursor/mcp.json` or project `.cursor/mcp.json` |
| VS Code | [`vscode.json`](./vscode.json) | `.vscode/mcp.json` (prompts for the key, not stored in plain text) |
| Generic MCP client | [`mcp.json`](./mcp.json) | wherever your client reads its MCP config |
| ChatGPT | [`chatgpt.md`](./chatgpt.md) | Connector form (no file) |
| ElevenLabs agent | [`elevenlabs-agent-tool.md`](./elevenlabs-agent-tool.md) | Agent tools (MCP or webhook) |
| Zendesk | [`zendesk-middleware.mjs`](./zendesk-middleware.mjs) | Small Node server between Zendesk and REST v2 |

## Authentication

- **API key (Bearer):** `Authorization: Bearer YOUR_API_KEY` — shown above.
- **OAuth 2.0:** clients that support OAuth discovery can connect with just the URL; the server advertises its authorization metadata at
  `https://mcp.askmarcel.app/.well-known/oauth-protected-resource`.

Never commit a real API key. The repo `.gitignore` excludes `.env` and `*.key` — keep your key out of version control.
