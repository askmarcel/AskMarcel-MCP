# Changelog

All notable changes to this documentation repository and `server.json` manifest.

## [1.2.0] — 2026-08-20

- Document **10 live tools** (was 7): add `diagnose_v2`, `resolve_model`, `get_model_coverage`
- `diagnose_v2`: strict SKU provenance — abstains (`diagnostic: null`) when no approved exact-model manual exists
- `resolve_model`: exact / alias only — product-range names stay `ambiguous` / `unknown`
- `get_model_coverage`: granular flags (`exact_manual`, `error_code_covered`, `market_verified`); `has_exact_manual` is a deprecated alias
- REST equivalents: `POST /v2/diagnostic`, `POST /v2/models/resolve`, `GET /v2/models/{model_id}/coverage`
- CI validates all 10 tool names across README and `docs/tools.md`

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
