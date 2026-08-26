---
name: hvac-harnais-session
description: Beta Harness diagnostic session loop for PAC Air/Eau and PAC Air/Air via start_diagnostic and respond_to_diagnostic.
---

# Harness diagnostic session (Beta, LIVE)

Use the **5 session tools** — not `diagnose` or `diagnose_guided` — for multi-turn field diagnostics on **air-to-water** or **air-to-air** heat pumps with manufacturer error-code lookup, hypotheses, and a discriminating `next_action`.

Families: `pac_air_eau`, `pac_air_air` · packs `0.0.1` · `release_channel: beta`.

## When to use

| Prefer Harness session | Prefer instead |
|------------------------|----------------|
| Full field loop with journal, hypotheses, technician assessment | `diagnose_v2` for one-shot strict SKU lookup |
| Error code + next control step from pack | `get_error_code` for code meaning only |
| PAC Air/Air or PAC Air/Eau with exportable summary | `diagnose_guided` for legacy PAC Air/Eau guided loop (quota per turn) |

## Loop

`request_id` is **required** on `start_diagnostic`, `respond_to_diagnostic`, and `close_diagnostic` (idempotency). Use a **new** `request_id` for each distinct write.

1. `start_diagnostic({ brand, model, error_code or symptom, family, request_id })`
2. If `fault_code` is present, explain manufacturer meaning and cite sources when returned.
3. If `next_action` is present, relay title, method, and warnings to the technician — do not invent measurements.
4. `respond_to_diagnostic({ session_id, session_version, request_id, response })` with typed observation or assessment.
5. Repeat step 3–4 until `engine_state` is terminal, session is closed, or no compatible action exists (explain code and abstain from unsafe steps).
6. `close_diagnostic({ session_id, session_version, request_id })` or `get_diagnostic_summary({ session_id })` for export.

Always pass the latest `session_version` from the previous response.

## Abstention

If the manufacturer code is recognized but no safe pack action exists, **do not** treat the code as unknown. Explain the fault meaning and ask a precise clarification or abstain from proposing a manipulation.

## Do not

- Skip `resolve_model` logic — if equipment is ambiguous, clarify plate reference before asserting model-specific values.
- Invent causes, pressures, or resistances — use `next_action.expected_input` and pack ranges only.
- Use Harness session tools for boilers, chillers, or unrelated equipment families.
- Replay the same `request_id` with a **different** payload expecting a new session.
