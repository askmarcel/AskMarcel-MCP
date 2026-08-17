# Publishing checklist

This public repo is the canonical GitHub source referenced by MCP directories and `server.json`.

The hosted MCP server is **remote** (`https://mcp.askmarcel.app`). Publishing here is **not** `npm publish`. There is no npm token involved.

- **Official MCP Registry** → GitHub auth: `mcp-publisher login github` then `mcp-publisher publish`
- **npm `@askmarcel/sdk`** → separate package in `AskMarcel-WebApp-NextJS/packages/sdk` (not this repo)

## When updating the server version

1. Bump `version` in [`server.json`](../server.json).
2. Keep `repository.url` = `https://github.com/askmarcel/AskMarcel-MCP`.
3. Keep `icons[].src` pointing at `docs/assets/askmarcel-icon.png` on `main`.
4. Re-publish to the official registry:
   ```bash
   mcp-publisher login github
   mcp-publisher publish
   curl "https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.askmarcel/mcphvac"
   ```
   A 401 `expired Registry JWT` means the GitHub session expired — login again. It is **not** an npm 401.
5. Update the tool table in `README.md` and `docs/tools.md` if tools changed.

## Directory backlinks

- **Smithery badge** (add to README once approved):
  ```markdown
  [![smithery badge](https://smithery.ai/badge/askmarcelapp/mcphvac)](https://smithery.ai/servers/askmarcelapp/mcphvac)
  ```
- **Glama** score badge — add after claiming the listing.
