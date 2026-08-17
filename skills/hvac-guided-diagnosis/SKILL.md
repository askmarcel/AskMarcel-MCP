---
name: hvac-guided-diagnosis
description: Multi-turn guided HVAC troubleshooting for air-to-water heat pumps via diagnose_guided.
---

# Guided HVAC diagnosis (PAC Air/Eau)

Use MCP tool `diagnose_guided` — not `diagnose` — for interactive troubleshooting on air-to-water heat pumps.

## Loop

`request_id` is **required** on every call. Use a **new** `request_id` for each turn.

1. `diagnose_guided({ message: "<symptom>", request_id: "<unique-turn-1>" })`
2. If `kind === "question"`: relay `question` **verbatim** to the technician (do not rephrase measurement requests).
3. `diagnose_guided({ message: "<technician reply>", continuation: "<unchanged>", request_id: "<unique-turn-2>" })`
4. Repeat until `kind` is `verdict`, `emergency`, or `out_of_scope`.

## Out of scope

If `kind === "out_of_scope"`, fall back to `diagnose` (one-shot sourced lookup).

## Do not

- Invent causes or measurements — trust `ledger` from the server.
- Modify the `continuation` string.
- Use `diagnose_guided` for boilers, split AC, or unknown equipment families.
