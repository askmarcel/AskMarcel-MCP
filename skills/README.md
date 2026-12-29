# AskMarcel Agent Skills

Ready-to-use [Agent Skills](https://docs.claude.com) that wrap the AskMarcel MCP tools into HVAC workflows. Each skill is a folder with a `SKILL.md` that Claude (or any skills-aware agent) can load.

| Skill | Use it when |
|-------|-------------|
| [`hvac-error-lookup`](./hvac-error-lookup) | The user gives a brand + model + error code and wants the sourced meaning (`resolve_equipment`, `lookup_fault`, `get_source`). |
| [`hvac-diagnostic`](./hvac-diagnostic) | The user describes a symptom and wants a **one-shot** sourced lookup, with abstention and emergency stop (`lookup_fault`). |
| [`hvac-harnais-session`](./hvac-harnais-session) | Beta **tracked session** loop on PAC Air/Eau or Air/Air (`start_diagnostic` … `close_diagnostic`). |

## Requirement

All skills call the **AskMarcel** MCP server at `https://mcp.askmarcel.app`. Connect it first (see the repo [`examples/`](../examples)) and get a free API key at https://web.askmarcel.app/developers.

B2B integration and pilot: https://askmarcel.app/fr/connecteurs

## Lookup vs session

| Flow | When |
|------|------|
| `lookup_fault` | One-shot documentary lookup for an identified equipment. Answers from an approved exact-model manual, otherwise abstains. 1 access unit only when a source is served. |
| Session (`start_diagnostic` …) | Stateful Beta intervention with hypotheses, manufacturer fault lookup at start, technician journal. Session quota at creation only. |

A reported danger always ends in `emergency`: stop and relay the message. For a full field diagnostic on a heat pump, prefer [`hvac-harnais-session`](./hvac-harnais-session).

## Installing a skill

Copy the skill folder into your agent's skills directory (for Claude Code / Cowork: `.claude/skills/`), or reference it directly. The `SKILL.md` frontmatter (`name`, `description`) controls when the agent activates it.
