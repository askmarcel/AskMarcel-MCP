---
name: hvac-harnais-session
description: Beta Harness diagnostic session loop for PAC Air/Eau and PAC Air/Air via start_diagnostic and respond_to_diagnostic.
---

# Harness diagnostic session (Beta, LIVE)

Use the **4 session tools** — not a one-shot `lookup_fault` — for multi-turn field diagnostics on **air-to-water** or **air-to-air** heat pumps with manufacturer error-code lookup, hypotheses, and a discriminating `next_action`.

Families: `pac_air_eau`, `pac_air_air` · `release_channel: beta`. Scopes: `diagnostics.read` / `diagnostics.write`.

## When to use

| Prefer a session | Prefer instead |
|------------------|----------------|
| Full field loop with journal, hypotheses, technician assessment | `lookup_fault` for a one-shot sourced lookup |
| Error code + next control step | `lookup_fault` for the code meaning only |
| PAC Air/Air or PAC Air/Eau with exportable summary | — |

## Loop

`request_id` is **required** on `start_diagnostic`, `respond_to_diagnostic`, and `close_diagnostic` (idempotency). Use a **new** `request_id` for each distinct write.

1. `start_diagnostic({ brand, model, error_code or symptom, family, request_id })`
2. If `fault_code` is present, explain manufacturer meaning and cite sources when returned.
3. If `next_action` is present, relay title, method, and warnings to the technician — do not invent measurements.
4. `respond_to_diagnostic({ session_id, session_version, request_id, response })` with typed observation or assessment.
5. If `engine_state` is `emergency` or `safety.halt_automatic` is true, stop and relay the safety message. Otherwise repeat step 3–4 until `engine_state` is terminal, session is closed, or no compatible action exists (explain code and abstain from unsafe steps).
6. `close_diagnostic({ session_id, session_version, request_id })` or `get_diagnostic({ session_id, include: "summary" })` for export.

Always pass the latest `session_version` from the previous response.

## Abstention

If the manufacturer code is recognized but no safe pack action exists, **do not** treat the code as unknown. Explain the fault meaning and ask a precise clarification or abstain from proposing a manipulation.

## Do not

- Skip equipment resolution (`resolve_equipment`) — if equipment is ambiguous, clarify plate reference before asserting model-specific values.
- Invent causes, pressures, or resistances — use `next_action.expected_input` and pack ranges only.
- Use Harness session tools for boilers, chillers, or unrelated equipment families.
- Replay the same `request_id` with a **different** payload expecting a new session.
