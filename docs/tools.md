# Tool reference

AskMarcel exposes 7 tools over Streamable HTTP at `https://mcp.askmarcel.app`.
All tools are **read-only** — they retrieve or reason over manufacturer documentation and never modify state.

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

One-shot **sourced lookup** from a symptom or error code: attributed manual excerpt, procedure steps, and source citation. `confidence.score` is vector similarity — not diagnostic certainty. For multi-turn guided troubleshooting on air-to-water heat pumps, use `diagnose_guided`.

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

1. `diagnose` or `search_technical_docs` to identify the relevant documentation.
2. `get_error_code` for a precise, deterministic code meaning.
3. `get_procedure` to pull the full fix procedure.
4. `get_pdf_page_snapshot` to show the source page to the technician.
