---
name: hvac-diagnostic
description: One-shot sourced lookup from a symptom for an identified HVAC equipment, with citations, abstention and an emergency stop. Use when the user describes a symptom (no error code) and wants what the manufacturer documents. Requires the AskMarcel MCP server (https://mcp.askmarcel.app).
---

# HVAC symptom lookup

A one-shot, sourced answer from a symptom. It does not diagnose: it reports what the manufacturer documents for this equipment.

## When to use

The user describes a symptom ("no heating", "water flow fault") on a known brand and model and wants documented causes or checks.

## Steps

1. **Triage first.** If the user reports a danger (CO alarm, gas smell, burning smell, exposed high voltage, refrigerant leak), do not search: call `lookup_fault` anyway — it returns `emergency` — then relay the message and stop.
2. `resolve_equipment { brand, model }`. If `ambiguous` / `unknown`, ask for the nameplate reference.
3. `lookup_fault { brand, model, symptom }` (or `model_id`).
4. **Branch on `status`**: `found` → answer with the cited source (offer `get_source`); `no_exact_source` / `model_ambiguous` → relay the abstention, do not guess; `equipment_required` → resolve first; `emergency` → stop.
5. Every answer carries a next step: for a tracked intervention, move to [`hvac-harnais-session`](../hvac-harnais-session).

## Do not

- Present a documented cause as a confirmed diagnosis.
- Substitute a family or series manual for an exact model.
- Propose parts or manipulations on `no_exact_source`, `model_ambiguous` or `emergency`.
