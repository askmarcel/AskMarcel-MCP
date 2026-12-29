# Tool reference

AskMarcel exposes **7 tools** over Streamable HTTP at `https://mcp.askmarcel.app` — **3 GA** (documentary lookup) and **4 Beta** (tracked diagnostic session). One list, no feature flag.

Annotations are derived from real behavior. `resolve_equipment`, `lookup_fault`, `get_source` and `get_diagnostic` are read-only (`readOnlyHint: true`). `start_diagnostic` and `respond_to_diagnostic` write (idempotent). `close_diagnostic` is terminal (`destructiveHint: true`). Every tool sets `openWorldHint: false` (closed corpus). Input schemas are strict: unknown fields are rejected. Tool failures are returned as `isError: true`.

Live metadata (names, descriptions, tool count) is served at the root endpoint:

```bash
curl https://mcp.askmarcel.app
```

Full API reference: https://web.askmarcel.app/developers/reference · REST equivalents live under `https://api.askmarcel.app/v2`.

## Scopes and access units

| Tool | Scope | REST equivalent | Access unit |
|------|-------|-----------------|-------------|
| `resolve_equipment` | `docs.read` | `POST /v2/equipment/resolve` | 0 |
| `lookup_fault` | `docs.read` | `POST /v2/lookups` | 1 only when a source is actually served, else 0 |
| `get_source` | `docs.read` | `GET /v2/sources/{source_token}` (+ `/page`) | 0 |
| `start_diagnostic` | `diagnostics.write` | `POST /v2/diagnostic-sessions` | session quota, once |
| `respond_to_diagnostic` | `diagnostics.write` | `POST /v2/diagnostic-sessions/{id}/responses` | 0 |
| `get_diagnostic` | `diagnostics.read` | `GET /v2/diagnostic-sessions/{id}` (+ `/summary`) | 0 |
| `close_diagnostic` | `diagnostics.write` | `POST /v2/diagnostic-sessions/{id}/close` | 0 |

Abstentions, emergencies, `equipment_required`, errors and idempotent replays cost 0. Rate limiting by cadence still applies to every call.

---

## `resolve_equipment`

Identify the equipment and return its SKU id, resolution status and, when `error_code` and/or `market` are given, the documentary coverage for that SKU. Call it first: `lookup_fault` needs a resolved model. Match is **exact or alias only** — never a series LIKE. A range name such as `Versati IV` returns `ambiguous` or `unknown`, not a guessed SKU. If `ambiguous`, ask the technician ONE discriminating question (nameplate). A photo never confirms a SKU on its own.

`status` ∈ `resolved_exact` | `resolved_alias` | `ambiguous` | `unknown`.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `brand` | string | ✅ | Manufacturer (e.g. `Gree`). |
| `model` | string | ✅ | SKU or commercial reference (e.g. `GRS-CQ8.0Pd/NhG3-E`). |
| `error_code` | string | | Also report whether this code is covered for the SKU. |
| `market` | string | | Optional market (e.g. `FR`) for coverage. |

**Coverage flags** (independent — read them, do not infer):

| Flag | Means |
|------|--------|
| `exact_manual` | Approved `exact_model` link, with `evidence_page`, on a **published** manual. |
| `error_code_covered` | A qualifying exact manual has a chunk whose `error_code` matches after alphanumeric normalization (`H-64` = `H64`). |
| `market_verified` | The market is listed on the SKU row — not a documentary proof. |
| `technical_values_supported` | `exact_manual` AND `market_verified` AND (no `error_code` query OR `error_code_covered`). |

**Example**

```json
{ "brand": "Gree", "model": "GRS-CQ8.0Pd/NhG3-E", "error_code": "E6" }
```

---

## `lookup_fault`

Documentary lookup: what the manufacturer manual says for this equipment and this symptom or error code. Read-only, sourced or abstains.

`status` ∈ `found` | `no_exact_source` | `model_ambiguous` | `equipment_required` | `emergency`.

- `found`: manufacturer values are served only when the source is exact and applicable (`strict_pass: true`). Each hit carries a `provenance_token` (10 minutes) for `get_source`. `interpretation_allowed` and `manufacturer_values_allowed` are `true` only here.
- `no_exact_source`, `model_ambiguous`: abstention. Relay the message. Do not interpret the code, do not propose parts.
- `equipment_required`: no brand and model given — nothing is searched. Call `resolve_equipment`.
- `emergency`: a danger was reported (CO, gas, smoke, electrical, refrigerant, high voltage). Nothing is searched, no handling instruction is given. Stop and relay the message.

Each answer carries a next step towards a tracked session (`start_diagnostic`).

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `error_code` | string | one of | Error code to look up. |
| `symptom` | string | one of | Symptom text. |
| `query` | string | one of | Free text (alias of `symptom`). |
| `brand` | string | | Manufacturer. |
| `model` | string | | Exact SKU or alias. Do not pass a range name. |
| `model_id` | uuid | | SKU id returned by `resolve_equipment` (alternative to brand + model). |
| `source_policy` | object | | Optional stricter source policy. |

Provide at least one of `error_code` / `symptom` / `query`.

**Example — abstention (no exact manual)**

```json
{ "brand": "Mitsubishi Electric", "model": "PUZ-SWM80VAA", "error_code": "U1" }
```

Expected: `{ "status": "no_exact_source", "diagnostic": null, "steps": [] }`.

---

## `get_source`

Retrieve a source returned by `lookup_fault`. The `provenance_token` is the capability: a bare `chunk_id` or `document_id` is not accepted.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `provenance_token` | string | ✅ | Signed token from a `lookup_fault` hit (valid 10 minutes). |
| `view` | string | | `procedure` (default) — full procedure text; `page` — signed 5-minute URL of the cited PDF page. |

> The page URL expires after 5 minutes — fetch it just before displaying.

---

## Typical agent flow

### Lookup

1. `resolve_equipment` with brand + model. If `ambiguous` / `unknown`, ask for the plate reference — do not pick a candidate.
2. `lookup_fault` with the code or symptom. If `status` is not `found`, say so — never fall back to a family manual. On `emergency`, stop.
3. `get_source` to show the full procedure or the cited page of a **found** source.

### Tracked session (Beta)

1. `start_diagnostic` with `brand`, `model`, `error_code` or `symptom`, and `family` (`pac_air_eau` or `pac_air_air`).
2. Present the manufacturer fault meaning from `fault_code` when present; relay `next_action` to the technician.
3. `respond_to_diagnostic` with a typed observation or measurement until `engine_state` stabilizes or abstains.
4. `get_diagnostic` (with `include: "summary"` for export) and `close_diagnostic`.

---

## Beta — diagnostic sessions

> **Stability: `beta`** — Qualified HVAC professional required. Contract may evolve. No calibrated probability or SLO.

Stateful sessions for **`pac_air_eau`** and **`pac_air_air`**. The pack version is frozen on the session (`pack_version`, `protocol_id`, `protocol_version`, `content_hash`) and verified on reload (fail-closed). `family` is validated against the resolved SKU: a conflict returns `invalid_params`, never a silent pack change.

At `start_diagnostic`, the server looks up error codes in the manufacturer DB and journals the result in `fault_code_reported`.

**Quota:** the session quota is consumed **once** at creation. Reads, responses, resume, close, summary, errors, abstention and idempotent replays do **not** consume a new session slot. A session expires after its resume window: `session_expired` (410).

**Public response fields:** `release_channel: beta`, `hypotheses[]` (max 3, `support_level`: high | medium | low), discriminating `next_action`, `engine_state`, `technician_assessment`, `fault_code` with manufacturer definitions and citations when applicable.

Skill: [`hvac-harnais-session`](../skills/hvac-harnais-session).

---

### `start_diagnostic`

Open a Harness diagnostic session. Performs equipment resolution, manufacturer error-code lookup, hypothesis projection, and first `next_action` when a safe pack action exists.

`request_id` is **required** (idempotency key). Replaying the same `request_id` with the same payload returns the previous session without a new quota charge.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `request_id` | string | ✅ | Idempotency key for this creation. |
| `brand` | string | | Manufacturer (e.g. `Daikin`). |
| `model` | string | | Model or SKU reference. |
| `model_id` | uuid | | Resolved SKU id (alternative to brand + model). |
| `error_code` | string | | Fault code as displayed (e.g. `H64`, `U4`). |
| `symptom` | string | | Symptom text when no code is known. |
| `family` | string | | `pac_air_eau` or `pac_air_air`. |
| `market` | string | | Optional market (e.g. `BE`, `EU`). |
| `topology` | string | | `monosplit` or `multisplit`. |
| `supply_phase_count` | number | | `1` or `3`. |
| `indoor_unit_type` | string | | `mural` or `gainable`. |
| `indoor_unit_count` | integer | | Number of indoor units. |
| `concerned_asset` | string | | Asset concerned by the fault. |
| `refrigerant` | string | | Refrigerant reference. |
| `machine_regime` | string | | `stopped`, `transient` or `steady`. |
| `operating_mode` | string | | Operating mode at the time of the fault. |
| `external_reference` | string | | Your ticket or job reference. |

Provide enough context to resolve equipment (`brand` + `model`, or `model_id`) and at least one of `error_code` / `symptom` when starting from a fault.

**Example**

```json
{
  "brand": "Panasonic",
  "model": "WH-WDG09LE5",
  "error_code": "H64",
  "family": "pac_air_eau",
  "request_id": "start-uuid-1"
}
```

---

---

### `get_diagnostic`

Read the current public projection of an open or closed session. Use it to resume after an interruption. Pass `include: "summary"` to get the deterministic technical summary (journal-derived, suitable for export or ticket closure) instead.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `session_id` | string | ✅ | Session id from `start_diagnostic`. |
| `include` | string | | `summary` — return the session summary. |

---

### `respond_to_diagnostic`

Append a technician response and advance the session. Always pass the current `session_version` from the latest projection.

`request_id` is **required** (idempotency key per write).

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `session_id` | string | ✅ | Session id. |
| `request_id` | string | ✅ | Idempotency key for this write. |
| `session_version` | integer | ✅ | Version from latest `get_diagnostic` or prior response. |
| `reopen` | boolean | | Reopen a paused session when supported. |
| `response` | object | ✅ | Typed response (see below). |

**`response` kinds**

| `kind` | Use for |
|--------|---------|
| `observation` | Measurement or enum answer (`observation.type`: `number`, `enum`, `text`, …) |
| `action_result` | Result of a pack action (`action_id`, `result`) |
| `technician_assessment` | `probable`, `technician_confirmed`, `disagrees`, `inconclusive` |
| `verification_result` | Post-repair verification |
| `cannot_perform` | Technician cannot execute proposed action |
| `repair_result` | Repair recorded |
| `free_text` | Free-text note |

**Example — numeric observation**

```json
{
  "session_id": "sess_abc",
  "request_id": "resp-uuid-2",
  "session_version": 1,
  "response": {
    "kind": "observation",
    "observation": {
      "type": "number",
      "quantity_id": "MES-TENSION-HPS",
      "value": 2.1,
      "unit": "bar"
    }
  }
}
```

---

### `close_diagnostic`

Close the session. Terminal: `destructiveHint: true`. Verification is not required before close.

`request_id` is **required** (idempotency key).

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `session_id` | string | ✅ | Session id. |
| `request_id` | string | ✅ | Idempotency key for this close. |
| `session_version` | integer | ✅ | Current session version. |
| `reason` | string | | Optional close reason. |

---

---

### Public state enums (Harness Beta)

| Field | Values |
|-------|--------|
| `engine_state` | `in_progress`, `probable`, `engine_confirmed`, `inconclusive`, `escalated`, `emergency` |
| `technician_assessment.state` | `unset`, `probable`, `technician_confirmed`, `disagrees`, `inconclusive` |
| `session_lifecycle` | `active`, `paused`, `closed` |
| `fault_code.relation` | `confirme`, `oriente`, `etat`, `non_mappe` |

---

## Migrating from the 15-tool server

The old names are removed, with no alias: a call returns `-32601 Unknown tool`.

| Old tool | Use now |
|----------|---------|
| `resolve_model`, `get_model_coverage` | `resolve_equipment` (pass `error_code` / `market` for coverage) |
| `diagnose`, `diagnose_v2` | `lookup_fault` |
| `get_error_code`, `search_technical_docs` | `lookup_fault` (with `error_code` or `symptom`) |
| `get_procedure`, `get_pdf_page_snapshot` | `get_source` (`provenance_token`; `view: "page"` for the PDF page) |
| `get_product_sheet` | removed |
| `diagnose_guided` | `start_diagnostic` + `respond_to_diagnostic` |
| `get_diagnostic_summary` | `get_diagnostic` with `include: "summary"` |

REST: `POST /v2/diagnostic` → `POST /v2/lookups`; `POST /v2/models/resolve` → `POST /v2/equipment/resolve`; `GET /v2/models/{id}/coverage` → `POST /v2/equipment/resolve` with `error_code`; all `/v1/*` lookup routes are gone. OAuth scopes `catalog.read`, `pdf.read`, `diagnostic.run` are replaced by `docs.read`, `diagnostics.read`, `diagnostics.write`.
