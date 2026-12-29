# ElevenLabs agent (voice or text)

AskMarcel is not affiliated with ElevenLabs. Both paths use standard HTTP or MCP.

## Option 1: remote MCP server

Add an MCP server to your agent:

- URL: `https://mcp.askmarcel.app`
- Transport: Streamable HTTP
- Header: `Authorization: Bearer YOUR_API_KEY` (store the key as a secret)

Allow `resolve_equipment`, `lookup_fault` and `get_source`. Leave the session tools off for a phone agent.

## Option 2: webhook tool on REST v2

Create a webhook (server) tool with these values:

| Field | Value |
|-------|-------|
| Name | `askmarcel_lookup_fault` |
| Method | `POST` |
| URL | `https://api.askmarcel.app/v2/lookups` |
| Header | `Authorization: Bearer YOUR_API_KEY` |
| Description | Look up an HVAC fault code in the manufacturer manual for one exact model. Returns a cited answer or abstains. |

Body parameters, all strings:

| Name | Description for the agent |
|------|---------------------------|
| `brand` | Manufacturer, for example Daikin |
| `model` | Exact reference read from the rating plate, not the product range |
| `error_code` | Code as displayed on the unit |

## System prompt rules

```text
Before calling the tool, ask for the brand, the exact reference on the rating plate and the displayed code.
If status is "found", give the cause and the first safe checks, then name the manual and the page.
If status is "no_exact_source" or "model_ambiguous", say you have no exact source and offer a technician. Never guess.
If status is "equipment_required", ask for the missing brand or model.
If status is "emergency", relay the safety message and stop troubleshooting.
Refrigerant and live electrical work is for a qualified technician only.
```

Full guide: https://askmarcel.app/en/api/docs/integrations/elevenlabs
