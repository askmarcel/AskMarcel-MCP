# Tool reference

AskMarcel exposes **15 tools** over Streamable HTTP at `https://mcp.askmarcel.app` — **10 GA** plus **5 Beta Harness session** tools live in production.

The 10 GA tools are **read-only** — they retrieve manufacturer documentation and never modify state. The 5 Harness session tools create and update durable diagnostic sessions (quota on session creation only).

Each tool declares MCP **annotations** (`readOnlyHint: true`, `openWorldHint: false`) so clients can auto-approve calls, plus an **`outputSchema`** and **`structuredContent`** in tool responses (protocol `2025-06-18+`). Parameter descriptions are included in `tools/list` for agent discovery.

Live metadata (names, descriptions, tool count) is served at the root endpoint:

```bash
curl https://mcp.askmarcel.app
```

Full API reference: https://app.askmarcel.app/developers/reference

---

## `search_technical_docs`

Semantic search over the technical documentation corpus. Returns up to 10 excerpts, each with its source and a `chunk_id` you can pass to `get_procedure`.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `query` | string | ✅ | Natural-language query or keywords. |
| `brand` | string | | Filter by manufacturer (e.g. `Daikin`). |
| `model` | string | | Filter by model. |
| `error_code` | string | | Filter by error code. |

**Example**

```json
{ "query": "compressor won't start after power cut", "brand": "Mitsubishi Electric" }
```

---

## `get_procedure`

Retrieve the full text of a procedure by its `chunk_id` (obtained from `search_technical_docs` or `diagnose`).

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `chunk_id` | string | ✅ | Identifier of the procedure chunk. |

---

## `get_error_code`

Deterministic lookup of an error code for a given brand — not a semantic guess. Returns the documented meaning, cause and remediation.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `brand` | string | ✅ | Manufacturer (e.g. `Daikin`). |
| `error_code` | string | ✅ | Error code as displayed (e.g. `U4`). |
| `model` | string | | Narrow to a specific model when codes differ across ranges. |

**Example**

```json
{ "brand": "Daikin", "error_code": "U4" }
```

---

## `get_product_sheet`

Product sheet for a specific unit: specifications, composition, and the error codes most frequently associated with it.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `brand` | string | ✅ | Manufacturer. |
| `model` | string | ✅ | Model reference. |

---

## `get_pdf_page_snapshot`

Returns a **signed, 5-minute URL** pointing at a specific page of a source PDF — useful to show the technician the exact manual page a diagnosis is based on.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `document_id` | string | ✅ | Document identifier (from search / procedure results). |
| `page` | number | ✅ | Page number within the document. |

> The returned URL expires after 5 minutes — fetch it just before displaying.

---

## `diagnose`

One-shot **sourced lookup** from a symptom or error code: attributed manual excerpt, procedure steps, and source citation. `confidence.score` is vector similarity — not diagnostic certainty. For a **strict SKU match** (no family substitution), use `diagnose_v2`. For multi-turn troubleshooting on air-to-water heat pumps, use `diagnose_guided`.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `query` | string | | Symptom or problem description (e.g. `"water flow fault"`). |
| `symptom` | string | | Alias of `query`. |
| `error_code` | string | | Start from an error code instead of a symptom. |
| `brand` | string | | Manufacturer, to focus the diagnosis. |
| `model` | string | | Model, to focus the diagnosis. |

Provide at least one of `query` / `symptom` / `error_code`.

**Example**

```json
{ "query": "water flow fault", "brand": "Atlantic", "model": "Alfea Excellia" }
```

---

## `diagnose_v2`

Same lookup as `diagnose`, with **strict provenance**. The server answers only if an approved exact-model manual covers that SKU. Otherwise it abstains: `status` is `no_exact_source` or `model_ambiguous`, and `diagnostic` is `null`. Abstention is not billed.

`status` ∈ `found` | `no_exact_source` | `model_ambiguous`.

REST equivalent: `POST /v2/diagnostic`.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `brand` | string | | Manufacturer. |
| `model` | string | | Exact SKU or alias (e.g. `PUZ-SWM80VAA`). Do not pass a product range name. |
| `error_code` | string | | Error code to look up. |
| `symptom` | string | | Symptom text. Provide at least one of `symptom` / `error_code`. |

**Example — abstention (no exact manual)**

```json
{ "brand": "Mitsubishi Electric", "model": "PUZ-SWM80VAA", "error_code": "U1" }
```

Expected: `{ "status": "no_exact_source", "diagnostic": null, "steps": [] }`.

---

## `resolve_model`

Resolves `brand` + `model` to a canonical equipment SKU. Match is **exact or alias only** — never a series LIKE. A product-range name such as `Versati IV` returns `ambiguous` or `unknown`, not a guessed SKU.

`status` ∈ `resolved_exact` | `resolved_alias` | `ambiguous` | `unknown`.

REST equivalent: `POST /v2/models/resolve`.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `brand` | string | ✅ | Manufacturer (e.g. `Gree`). |
| `model` | string | ✅ | SKU or commercial reference (e.g. `GRS-CQ8.0Pd/NhG3-E`). |

**Example**

```json
{ "brand": "Gree", "model": "GRS-CQ8.0Pd/NhG3-E" }
```

---

## `get_model_coverage`

Documentary coverage for a resolved SKU (`model_id` from `resolve_model`). Flags are independent — read them, do not infer.

| Flag | Means |
|------|--------|
| `exact_manual` | Approved `exact_model` link, with `evidence_page`, on a **published** manual (`sav` / `installation` / `maintenance` / `manual` / `troubleshooting` / `service_manual`). |
| `error_code_covered` | A qualifying exact manual has a chunk whose `error_code` matches after alphanumeric normalization (`H-64` = `H64`). Never a substring search on page text. |
| `market_verified` | The market is listed on the SKU row — not a documentary proof. |
| `technical_values_supported` | `exact_manual` AND `market_verified` AND (no `error_code` query OR `error_code_covered`). Technical values come from the exact manual, for that market, with a source page. |
| `has_exact_manual` | Deprecated alias of `exact_manual`. |

REST equivalent: `GET /v2/models/{model_id}/coverage?error_code=&market=`.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `model_id` | uuid | ✅ | SKU id returned by `resolve_model`. |
| `error_code` | string | | Optional code to test `error_code_covered`. |
| `market` | string | | Optional market (e.g. `BE`, `EU`). |

---

## `diagnose_guided`

Multi-turn **guided troubleshooting** for **air-to-water heat pumps** only. The server runs the diagnostic harness internally: causes are confirmed or eliminated mechanically from measurements — never guessed. Relay `question` **verbatim** to the technician; return their reply with the unmodified `continuation` string.

`request_id` is **required** on every call (idempotency key). Use a **new** `request_id` for each turn. Replaying the same `request_id` with the same payload returns the previous result (no LLM, no quota).

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `message` | string | ✅ | Opening symptom or technician reply. |
| `request_id` | string | ✅ | Idempotency key for this turn. New value per turn. |
| `continuation` | string | | Opaque string from prior response (omit on first call). |
| `context` | object | | `brand`, `model`, `error_code`, `emitter`. |
| `lang` | string | | `fr` or `en`. |

**Typical loop**

1. Call with `message` and a fresh `request_id`.
2. If `kind === "question"`, ask the technician `question` verbatim, then call again with their answer, a **new** `request_id`, and the unmodified `continuation`.
3. Stop when `kind` is `verdict`, `emergency`, or `out_of_scope` (use `diagnose` instead).

**Example**

```json
{ "message": "PAC ne chauffe plus, code E7", "request_id": "turn-1" }
```

---

## Typical agent flow

### One-shot lookup

1. `resolve_model` when you have a brand + SKU. If `ambiguous` / `unknown`, ask the technician for the plate reference — do not pick a candidate.
2. `get_model_coverage` to see whether an exact manual exists before promising a diagnosis.
3. `diagnose_v2` for a strict SKU lookup. If `status` is not `found`, say so — do not fall back to a family manual.
4. `diagnose` only when you need a one-shot lookup without the SKU gate (series name, incomplete plate).
5. `get_error_code` / `get_procedure` / `get_pdf_page_snapshot` to deepen a **found** source.

### Harness session (Beta, LIVE)

1. `start_diagnostic` with `brand`, `model`, `error_code` or `symptom`, and `family` (`pac_air_eau` or `pac_air_air`).
2. Present manufacturer fault meaning from `fault_code` when present; relay `next_action` to the technician.
3. `respond_to_diagnostic` with typed observation or measurement until `engine_state` stabilizes or abstention.
4. `close_diagnostic` or `get_diagnostic_summary` for export.

Use `diagnose_guided` only for the legacy PAC Air/Eau guided loop (quota per turn). Prefer Harness sessions for full field diagnostic with journal and hypotheses.

---

## Beta — diagnostic sessions (Harness v2)

> **Stability: `beta`** — Qualified HVAC professional required. Contract may evolve. No calibrated probability or SLO. **Live in production** (`DIAGNOSTIC_SESSIONS_PUBLIC=true`).

Stateful sessions for **`pac_air_eau`** and **`pac_air_air`** with active packs at **`0.0.1`** (mutable during Beta — resumed sessions use current pack content).

At `start_diagnostic`, the server looks up error codes in the manufacturer DB (`technical_error_codes`) and journals the result in `fault_code_reported`. Pack `error-code-map.json` is a fallback only when the DB lookup returns nothing.

**Quota:** commercial Harness quota is consumed **once** at session creation. Reads, responses, resume, close, summary, errors, abstention, and idempotent replays do **not** consume a new session slot. `diagnose_guided` still counts **per turn**.

**Public response fields:** `release_channel: beta`, `hypotheses[]` (max 3, `support_level`: high | medium | low), discriminating `next_action`, `engine_state`, `technician_assessment`, `fault_code` with manufacturer definitions and citations when applicable.

| REST | MCP |
|------|-----|
| `POST /v2/diagnostic-sessions` | `start_diagnostic` |
| `GET /v2/diagnostic-sessions/{id}` | `get_diagnostic` |
| `POST /v2/diagnostic-sessions/{id}/responses` | `respond_to_diagnostic` |
| `POST /v2/diagnostic-sessions/{id}/close` | `close_diagnostic` |
| `GET /v2/diagnostic-sessions/{id}/summary` | `get_diagnostic_summary` |

Skill: [`hvac-harnais-session`](../skills/hvac-harnais-session). Product doctrine: `Harnais-README.md` in the AskMarcel WebApp repo.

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

### `get_diagnostic`

Read the current public projection of an open or closed session.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `session_id` | string | ✅ | Session id from `start_diagnostic`. |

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

Close the session. Verification is not required before close.

`request_id` is **required** (idempotency key).

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `session_id` | string | ✅ | Session id. |
| `request_id` | string | ✅ | Idempotency key for this close. |
| `session_version` | integer | ✅ | Current session version. |
| `reason` | string | | Optional close reason. |

---

### `get_diagnostic_summary`

Deterministic technical summary derived from the session journal — suitable for export or ticket closure.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `session_id` | string | ✅ | Session id. |

---

### Public state enums (Harness Beta)

| Field | Values |
|-------|--------|
| `engine_state` | `in_progress`, `probable`, `engine_confirmed`, `inconclusive`, `escalated`, `emergency` |
| `technician_assessment.state` | `unset`, `probable`, `technician_confirmed`, `disagrees`, `inconclusive` |
| `session_lifecycle` | `active`, `paused`, `closed` |
| `fault_code.relation` | `confirme`, `oriente`, `etat`, `non_mappe` |
