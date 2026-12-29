# Changelog

All notable changes to this documentation repository and `server.json` manifest.

## Repository — 2026-12-29

- Examples added: ChatGPT connector, Zendesk middleware (Node, no dependency), ElevenLabs agent tool
- Developer portal links moved to `web.askmarcel.app`; `websiteUrl` in `server.json` set to https://askmarcel.app/en/api
- README: removed the Smithery badge (listing gone) and the SDK section (REST v2 contract linked instead)

## [1.4.0-beta.1] — 2026-11-15

- **Breaking:** the server exposes **7 tools** (was 15), one list, no flag. Removed without alias: `search_technical_docs`, `get_procedure`, `get_error_code`, `get_product_sheet`, `get_pdf_page_snapshot`, `diagnose`, `diagnose_v2`, `resolve_model`, `get_model_coverage`, `diagnose_guided`, `get_diagnostic_summary`. Migration table in `docs/tools.md`
- New GA tools: `resolve_equipment` (equipment + coverage), `lookup_fault` (sourced lookup: `found`, `no_exact_source`, `model_ambiguous`, `equipment_required`, `emergency`), `get_source` (procedure or cited PDF page by `provenance_token` only)
- Safety: a reported danger (CO, gas, high voltage…) returns `emergency` before any search
- Access units: only `lookup_fault` with a served source consumes 1 unit; abstention, emergency, equipment resolution and sources cost 0; idempotent retries are not re-billed (10 minutes)
- Honest annotations (`readOnlyHint` derived from behavior; `close_diagnostic` destructive); strict input schemas
- `get_diagnostic` gains `include: "summary"` (replaces `get_diagnostic_summary`)
- REST moved to `/v2` (`/v2/lookups`, `/v2/equipment/resolve`, `/v2/sources/{token}`, `/v2/diagnostic-sessions`); `/v1/*` lookup routes removed
- OAuth scopes: `docs.read`, `diagnostics.read`, `diagnostics.write` (replace `catalog.read`, `pdf.read`, `diagnostic.run`)
- Developer tier documented at 50 calls / month (live values in `/v2/pricing.json`)
- Skills: `hvac-error-lookup` and `hvac-diagnostic` rewritten; `hvac-guided-diagnosis` removed; `hvac-harnais-session` updated
- Registry manifest bumped to `1.4.0-beta.1` (publication is a separate manual step)

## [1.3.1-beta.1] — 2026-08-26

- **LIVE Harness Beta** documented: 15 tools in production (10 GA + 5 session tools)
- Manufacturer DB lookup at `start_diagnostic` (`technical_error_codes`), packs `pac_air_eau` / `pac_air_air` at **`0.0.1`**
- README: Marcel Inside section, https://askmarcel.app/fr/connecteurs, Harness vs `diagnose_guided` quota model
- `docs/tools.md`: full parameter tables for all 5 session tools and public state enums
- New Agent Skill: [`hvac-harnais-session`](./skills/hvac-harnais-session)
- `server.json`: `websiteUrl` → connecteurs, description (≤100 chars for Registry) mentions 15 tools
- CI validates all 15 tool names and Harness skill presence

## [1.3.0-beta.1] — 2026-08-21

- **Beta Harnais v2** (Lot 6) : 5 outils session (`start_diagnostic`, `respond_to_diagnostic`, `get_diagnostic`, `close_diagnostic`, `get_diagnostic_summary`) — stabilité `beta`, visibles dans `tools/list` uniquement si `DIAGNOSTIC_SESSIONS_PUBLIC=true`
- Contrat session : `release_channel: beta`, `hypotheses[]` (0–3), `next_action` avec rôles discriminants et citations fail-closed
- Familles : PAC Air/Eau `1.0.0`, PAC Air/Air `0.2.0` (figé sur le chemin session)
- Publication Registry **après** flip du flag public (manifeste live = 15 outils si flag on)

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
