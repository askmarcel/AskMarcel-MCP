# Changelog

All notable changes to this documentation repository and `server.json` manifest.

## [1.1.1] — 2026-08-17

- `diagnose_guided`: document required `request_id` (new key per turn) in `docs/tools.md` and the guided skill
- Developer tier quota: 250 API calls / month (was incorrectly listed as 500)
- README: AskMarcel app icon; `server.json` `icons` for the official registry

## [1.1.0] — 2026-08-02

- Add **`diagnose_guided`** — multi-turn guided troubleshooting for air-to-water heat pumps (7 tools total)
- Clarify `diagnose` as one-shot sourced lookup (not multi-turn)
- New Agent Skill: [`hvac-guided-diagnosis`](./skills/hvac-guided-diagnosis)
- CI validates all 7 tool names across README and `docs/tools.md`
- French README section aligned with English (7 tools)

## [1.0.1] — 2026-07-24

- Fix `server.json` repository URL → `github.com/askmarcel/AskMarcel-MCP`
- Harmonize README stats (EN/FR error-code counts)
- Add MCP vs Chat API section (JSON-RPC vs AI SDK v5 SSE)
- Add `type: streamable-http` to Cursor example config
- Add CI workflow (`validate.yml`) for schema and doc consistency

## [1.0.0] — 2026-07-13

- Initial public release
- 6 MCP tools documented (`search_technical_docs`, `get_procedure`, `get_error_code`, `get_product_sheet`, `get_pdf_page_snapshot`, `diagnose`)
- Registry entry `io.github.askmarcel/mcphvac`
- Agent Skills: `hvac-error-lookup`, `hvac-diagnostic`
