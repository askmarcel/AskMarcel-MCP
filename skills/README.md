# AskMarcel Agent Skills

Ready-to-use [Agent Skills](https://docs.claude.com) that wrap the AskMarcel MCP tools into HVAC workflows. Each skill is a folder with a `SKILL.md` that Claude (or any skills-aware agent) can load.

| Skill | Use it when |
|-------|-------------|
| [`hvac-error-lookup`](./hvac-error-lookup) | The user gives a brand + error code and wants the meaning and fix. |
| [`hvac-diagnostic`](./hvac-diagnostic) | The user describes a symptom and wants a **one-shot** sourced lookup (`diagnose`). |
| [`hvac-guided-diagnosis`](./hvac-guided-diagnosis) | Multi-turn guided troubleshooting on an **air-to-water heat pump** (`diagnose_guided`, legacy — quota per turn). |
| [`hvac-harnais-session`](./hvac-harnais-session) | Beta **Harness session** loop on PAC Air/Eau or Air/Air (`start_diagnostic` … `close_diagnostic`, LIVE). |

## Requirement

All skills call the **AskMarcel** MCP server at `https://mcp.askmarcel.app`. Connect it first (see the repo [`examples/`](../examples)) and get a free API key at https://app.askmarcel.app/developers.

B2B integration and pilot: https://askmarcel.app/fr/connecteurs

## `diagnose` vs `diagnose_v2` vs `diagnose_guided` vs Harness session

| Tool / flow | When |
|-------------|------|
| `diagnose` | One-shot lookup without the SKU gate (series name, incomplete plate) |
| `diagnose_v2` | Exact SKU known — answers only from an approved exact-model manual, otherwise `diagnostic: null` |
| `diagnose_guided` | Legacy multi-turn PAC Air/Eau — server-sealed `continuation`, quota **per turn** |
| Harness session (`start_diagnostic` …) | Stateful Beta diagnostic with hypotheses, manufacturer DB lookup at start, quota **at creation only** |

If `diagnose_guided` returns `out_of_scope`, fall back to `diagnose_v2` when you have a SKU, else `diagnose`. For full field diagnostic on PAC, prefer [`hvac-harnais-session`](./hvac-harnais-session).

## Installing a skill

Copy the skill folder into your agent's skills directory (for Claude Code / Cowork: `.claude/skills/`), or reference it directly. The `SKILL.md` frontmatter (`name`, `description`) controls when the agent activates it.
