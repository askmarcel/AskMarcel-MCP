# Contributing

Thank you for helping improve the AskMarcel MCP public documentation.

## What belongs in this repo

This repository contains **documentation, examples, and Agent Skills** for the hosted MCP server at `https://mcp.askmarcel.app`. It does **not** contain the server implementation — that lives in the private AskMarcel WebApp monorepo.

You can contribute:

- Fixes to `README.md`, `docs/`, or `examples/`
- New or improved Agent Skills in `skills/`
- Corrections to `server.json` metadata (version bumps, description updates)

## What does not belong here

- API keys or credentials (never commit `.env` files)
- Server-side code changes (open an issue or contact the team)
- Chat API / AI SDK streaming documentation (separate surface — see README « MCP vs Chat API »)

## Pull request checklist

1. Keep tool names in sync across `README.md`, `docs/tools.md`, and any skills that reference them (7 tools: 3 GA lookup + 4 Beta session).
2. Bump `version` in `server.json` for registry-visible changes.
3. Add an entry to `CHANGELOG.md`.
4. Ensure `examples/*.json` use `"type": "streamable-http"` where applicable.
5. CI (`validate.yml`) must pass.

## Publishing to the MCP Registry

Maintainers: after merging manifest changes, run `mcp-publisher publish` from this repo. See [`.github/PUBLISH.md`](./.github/PUBLISH.md).
