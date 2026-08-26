# Publishing checklist

This public repo is the canonical GitHub source referenced by MCP directories and `server.json`.

The hosted MCP server is **remote** (`https://mcp.askmarcel.app`). Publishing here is **not** `npm publish`. There is no npm token involved.

- **Official MCP Registry** → GitHub auth: `mcp-publisher login github` then `mcp-publisher publish`
- **npm `@askmarcel/sdk`** → separate package in `AskMarcel-WebApp-NextJS/packages/sdk` (not this repo)

## When updating the server version

1. Bump `version` in [`server.json`](../server.json).
2. Keep `repository.url` = `https://github.com/askmarcel/AskMarcel-MCP`.
3. Keep `icons[].src` pointing at `docs/assets/askmarcel-icon.png` on `main`.
4. Update README, `docs/tools.md`, CHANGELOG, and CI tool list if tools changed.
5. Re-publish to the official registry:
   ```bash
   mcp-publisher login github
   mcp-publisher publish
   curl "https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.askmarcel/mcphvac"
   ```
   A 401 `expired Registry JWT` means the GitHub session expired — login again. It is **not** an npm 401.
6. Verify live manifest (runtime version may lag until WebApp deploy):
   ```bash
   curl -s https://mcp.askmarcel.app | jq '.version, .tool_count'
   ```

## Post-go-live (Harness Beta LIVE)

After merging manifest `1.3.1-beta.1`:

1. Push `main` to `github.com/askmarcel/AskMarcel-MCP`.
2. Run `mcp-publisher publish` (or workflow_dispatch `publish-registry.yml`).
3. Confirm Registry lists `1.3.1-beta.1`.
4. Optionally sync runtime manifest version in AskMarcel WebApp (`MCP_SERVER_VERSION`) and redeploy MCP worker so `curl mcp.askmarcel.app` matches.

B2B sales page for API/MCP integrations: https://askmarcel.app/fr/connecteurs

## Directory backlinks

- **Smithery badge** (add to README once approved):
  ```markdown
  [![smithery badge](https://smithery.ai/badge/askmarcelapp/mcphvac)](https://smithery.ai/servers/askmarcelapp/mcphvac)
  ```
- **Glama** score badge — add after claiming the listing.
