---
name: hvac-error-lookup
description: Look up an HVAC error code and return its sourced meaning and fix, or abstain. Use when a user gives a brand, a model and an error/fault code (e.g. "Daikin Altherma U4") and wants to know what it means. Stops on a reported danger. Requires the AskMarcel MCP server (https://mcp.askmarcel.app).
---

# HVAC error-code lookup

Turn a brand + model + error code into a documented explanation, citing the source manual page — or say plainly that no exact source exists.

## When to use

The user mentions an equipment brand, a model and a fault/error code shown on a unit or thermostat and asks what it means or how to clear it.

## Prerequisites

The **AskMarcel** MCP server must be connected (`https://mcp.askmarcel.app`). If it is not, tell the user to add it — config at https://app.askmarcel.app/developers. Scope needed: `docs.read`.

## Steps

1. **Extract** `brand`, `model` and `error_code`. If brand or model is missing, ask — do not guess.
2. **Resolve** the equipment: `resolve_equipment { brand, model, error_code }`.
   - `ambiguous` / `unknown`: ask ONE discriminating question (nameplate reference). Never confirm a model from a photo alone.
3. **Look up**: `lookup_fault { brand, model, error_code }` (or `model_id` from step 2).
4. **Branch on `status`**:
   - `found` — answer with the cause and ordered steps, and the **source** (manual, page). Offer `get_source { provenance_token }` for the full procedure, or `{ provenance_token, view: "page" }` for the cited PDF page.
   - `no_exact_source` / `model_ambiguous` — relay the abstention message. Do not interpret the code, do not propose parts.
   - `equipment_required` — go back to step 2.
   - `emergency` — **stop**. Relay the message. No further tool call, no handling instruction.
5. **Never invent** a meaning. Use manufacturer values only when `interpretation_allowed` is `true`.
6. For an intervention that must be tracked (measures, repair, verification), offer a session: see [`hvac-harnais-session`](../hvac-harnais-session).

## Example

> User: "Mitsubishi Electric Ecodan PUHZ-W85 showing E6, what do I do?"

- `resolve_equipment { brand: "Mitsubishi Electric", model: "PUHZ-W85", error_code: "E6" }`
- `lookup_fault { brand: "Mitsubishi Electric", model: "PUHZ-W85", error_code: "E6" }`
- Return: cause, steps and the cited manual page — or the abstention.
