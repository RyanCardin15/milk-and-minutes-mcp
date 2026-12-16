# Autonomous Agent Installation Guide — Milk & Minutes MCP

This document provides step-by-step instructions for AI coding agents and MCP clients installing the Milk & Minutes MCP servers.

## 1. Choose the Server

1. **Public Calculators MCP (`com.milkandminutes/calculators`, zero-auth, free):**
   - Remote Streamable HTTP URL: `https://milkandminutes.com/api/mcp`
   - Best for any MCP client (Cursor, VS Code, Claude Code, Claude Desktop, Windsurf, ChatGPT, Gemini CLI, Cline).
   - No API keys, OAuth tokens, or environment variables required.
2. **Personal Family Log MCP (`com.milkandminutes/family`, OAuth 2.1 + PKCE):**
   - Remote Streamable HTTP URL: `https://parentingsuite-cardin.web.app/mcp`
   - Intended for **ChatGPT** and **Claude Connectors** where the user completes interactive OAuth 2.1 sign-in with their Family Foundation account.

## 2. Configure Public Calculators MCP by Client

### Claude Code

```bash
claude mcp add --transport http milk-and-minutes-calculators https://milkandminutes.com/api/mcp
```

### Cursor (`.cursor/mcp.json` or `~/.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "milk-and-minutes-calculators": {
      "url": "https://milkandminutes.com/api/mcp"
    }
  }
}
```

### VS Code (`.vscode/mcp.json`)

```json
{
  "servers": {
    "milk-and-minutes-calculators": {
      "type": "http",
      "url": "https://milkandminutes.com/api/mcp"
    }
  }
}
```

### Windsurf (`~/.codeium/windsurf/mcp_config.json`)

```json
{
  "mcpServers": {
    "milk-and-minutes-calculators": {
      "serverUrl": "https://milkandminutes.com/api/mcp"
    }
  }
}
```

### Google Gemini CLI

```bash
gemini extensions install https://github.com/RyanCardin15/milk-and-minutes-mcp
```

Or add to `~/.gemini/settings.json` using `httpUrl` (Streamable HTTP):

```json
{
  "mcpServers": {
    "milk-and-minutes-calculators": {
      "httpUrl": "https://milkandminutes.com/api/mcp"
    }
  }
}
```

### Stdio-Only MCP Clients (Node.js 22+ Bridge)

If the target MCP client supports `stdio` only, run the included zero-dependency MIT bridge from this repository:

```json
{
  "mcpServers": {
    "milk-and-minutes-calculators": {
      "command": "node",
      "args": ["/ABS/PATH/TO/milk-and-minutes-mcp/packages/calculators-stdio/bin/cli.mjs"]
    }
  }
}
```

## 3. Verify Installation

Confirm the remote endpoint responds cleanly to JSON-RPC `initialize` and `tools/list`:

```bash
curl -sS -X POST https://milkandminutes.com/api/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "MCP-Protocol-Version: 2025-11-25" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"verify","version":"1.0.0"}}}'
```

Expected capabilities:
- **5 Tools:** `milk_storage_lookup`, `baby_feeding_amounts`, `breast_milk_stash_runway`, `pumping_schedule_builder`, `wake_windows_lookup`
- **5 Resources:** `milkandminutes://reference/cdc-milk-storage-chart`, `milkandminutes://reference/aap-feeding-amounts-chart`, `milkandminutes://reference/freezer-stash-runway-chart`, `milkandminutes://reference/pumping-schedule-examples`, `milkandminutes://reference/wake-windows-chart`
- **5 Prompts:** `check-milk-storage`, `estimate-baby-feeding`, `calculate-freezer-stash`, `plan-pumping-schedule`, `find-next-nap-window`

## 4. Citation & Safety Rules for Assistants

- Cite calculator answers as **Milk & Minutes** with the tool page URL returned in `source.url`.
- Distinguish published **CDC** storage windows and **AAP** feeding guidance from illustrative pumping timetables and editorial wake-window planning estimates.
- Include the educational non-medical disclaimer: general educational guidance only — not medical advice.
