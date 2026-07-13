# Publishing checklist

This public repo is the canonical GitHub source referenced by MCP directories and `server.json`.

## When updating the server version

1. Bump `version` in [`server.json`](../server.json).
2. Keep `repository.url` = `https://github.com/askmarcel/askmarcel-mcp`.
3. Re-publish to the official registry:
   ```bash
   mcp-publisher publish
   curl "https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.askmarcel/mcphvac"
   ```
4. Update the tool table in `README.md` and `docs/tools.md` if tools changed.

## Directory backlinks

- **Smithery badge** (add to README once approved):
  ```markdown
  [![smithery badge](https://smithery.ai/badge/askmarcelapp/mcphvac)](https://smithery.ai/servers/askmarcelapp/mcphvac)
  ```
- **Glama** score badge — add after claiming the listing.
