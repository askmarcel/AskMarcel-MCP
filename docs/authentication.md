# Authentication

AskMarcel is a remote MCP server. Every request must be authenticated. Two methods are supported.

## 1. API key (Bearer)

The simplest method. Create a key on the developer portal:

**https://app.askmarcel.app/developers**

Send it as a Bearer token on every request:

```
Authorization: Bearer YOUR_API_KEY
```

In an MCP client config:

```json
{
  "mcpServers": {
    "askmarcel": {
      "type": "streamable-http",
      "url": "https://mcp.askmarcel.app",
      "headers": { "Authorization": "Bearer YOUR_API_KEY" }
    }
  }
}
```

The free **Developer tier** includes 50 API calls / month (live values: https://api.askmarcel.app/v2/pricing.json).

B2B integrations and pilot (Marcel Inside): https://askmarcel.app/fr/connecteurs · API keys: https://app.askmarcel.app/developers

## 2. OAuth 2.0

For clients that support OAuth discovery (PKCE + Dynamic Client Registration), no key needs to be pasted — the client discovers the flow from the server's well-known metadata:

| Metadata | URL |
|----------|-----|
| Protected resource | `https://mcp.askmarcel.app/.well-known/oauth-protected-resource` |
| Authorization server | `https://web.askmarcel.app/.well-known/oauth-authorization-server` |

## Scopes

| Scope | Gives access to |
|-------|-----------------|
| `docs.read` | `resolve_equipment`, `lookup_fault`, `get_source` |
| `diagnostics.read` | `get_diagnostic` |
| `diagnostics.write` | `start_diagnostic`, `respond_to_diagnostic`, `close_diagnostic` (implies read) |

Publishable keys (`pk_*`) carry `docs.read` only. OAuth tokens issued before November 2026 keep `docs.read`; session tools need a new consent. The old scopes `catalog.read`, `pdf.read` and `diagnostic.run` no longer exist.

## Security notes

- **Never commit API keys.** This repo's `.gitignore` excludes `.env` and `*.key`.
- Keys are scoped to your account and rate-limited by tier.
- Rotate a key immediately if it is exposed, from the developer portal.

## Verify connectivity

Unauthenticated metadata (no key required) confirms the server is reachable and lists the tools:

```bash
curl https://mcp.askmarcel.app
```
