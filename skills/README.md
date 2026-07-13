# AskMarcel Agent Skills

Ready-to-use [Agent Skills](https://docs.claude.com) that wrap the AskMarcel MCP tools into HVAC workflows. Each skill is a folder with a `SKILL.md` that Claude (or any skills-aware agent) can load.

| Skill | Use it when |
|-------|-------------|
| [`hvac-error-lookup`](./hvac-error-lookup) | The user gives a brand + error code and wants the meaning and fix. |
| [`hvac-diagnostic`](./hvac-diagnostic) | The user describes a symptom and wants a sourced, step-by-step diagnosis. |

## Requirement

All skills call the **AskMarcel** MCP server at `https://mcp.askmarcel.app`. Connect it first (see the repo [`examples/`](../examples)) and get a free API key at https://app.askmarcel.app/developers.

## Installing a skill

Copy the skill folder into your agent's skills directory (for Claude Code / Cowork: `.claude/skills/`), or reference it directly. The `SKILL.md` frontmatter (`name`, `description`) controls when the agent activates it.
