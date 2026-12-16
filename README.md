<div align="center">

<img src="assets/icon-512.png" alt="Milk & Minutes" width="96" height="96" />

# Milk & Minutes MCP Servers

**Deterministic infant feeding, breast milk storage, freezer stash, pumping & wake-window calculators — plus a privacy-minimized OAuth 2.1 personal feeding log connector for ChatGPT, Claude, Cursor, VS Code, Windsurf, and Gemini CLI.**

[![Official MCP Registry](https://img.shields.io/badge/MCP%20Registry-com.milkandminutes-2563EB?style=flat-square)](https://registry.modelcontextprotocol.io/v0.1/servers?search=com.milkandminutes)
[![Glama MCP Score](https://glama.ai/mcp/connectors/com.milkandminutes/calculators/badges/score.svg)](https://glama.ai/mcp/connectors/com.milkandminutes/calculators)
[![MCP Streamable HTTP](https://img.shields.io/badge/MCP-Streamable%20HTTP%202025--11--25-0F766E?style=flat-square)](https://modelcontextprotocol.io/specification/2025-11-25)
[![MIT License](https://img.shields.io/badge/License-MIT-16A34A?style=flat-square)](./LICENSE)
[![iOS App Store](https://img.shields.io/badge/iOS-App%20Store-000000?style=flat-square&logo=apple&logoColor=white)](https://apps.apple.com/us/app/milk-minutes-pump-stash/id6758284956)
[![Google Play](https://img.shields.io/badge/Android-Google%20Play-01875F?style=flat-square&logo=googleplay&logoColor=white)](https://play.google.com/store/apps/details?id=com.cardin.milkminutes)

[AI Assistant Guide](https://milkandminutes.com/ai-assistant) · [Free Web Calculators](https://milkandminutes.com/tools) · [Glama Live Inspector](https://glama.ai/mcp/connectors/com.milkandminutes/calculators) · [llms.txt](./llms.txt) · [Agent Install Guide](./llms-install.md)

</div>

---

## Two Official MCP Servers

Milk & Minutes (by Cardin LLC) operates two production remote Model Context Protocol (MCP) servers over **Streamable HTTP (`2025-11-25`)**:

| Server | Official Registry ID | Endpoint | Auth | Capabilities | Supported Clients & Pricing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Public Calculators MCP** | `com.milkandminutes/calculators` (`v1.1.0`) | `https://milkandminutes.com/api/mcp` | **None (Zero-Auth)** | **5 tools** · **5 JSON resources** · **5 prompts** | Any MCP client (ChatGPT, Claude, Cursor, VS Code, Windsurf, Gemini CLI, stdio bridge) · **100% Free** |
| **Personal Family Log MCP** | `com.milkandminutes/family` (`v1.0.0`) | `https://parentingsuite-cardin.web.app/mcp` | **OAuth 2.1 + PKCE + DCR** | **7 tools** · **3 MCP Apps inline HTML cards** | ChatGPT & Claude Connectors · Core tracking & 7-day analysis free; **Freezer inventory with Pro**, extended log analysis & PDF/CSV exports with Pro |

> **Guideline attribution at a glance:** `milk_storage_lookup` references published **CDC** storage windows (timing alone cannot establish safety); `baby_feeding_amounts` references **AAP** infant feeding guidance and published expressed breast milk intake research; `breast_milk_stash_runway` pairs volume math with **CDC** freezer storage windows; `pumping_schedule_builder` generates **illustrative example timetables** (not prescribed schedules); and `wake_windows_lookup` provides **editorial planning estimates** drawn from AAP infant sleep guidance and commonly cited ranges (not validated pediatric cutoffs).

---

## One-Click Install

Connect directly from GitHub using official HTTPS install links:

| Client | Server | One-Click Install |
| :--- | :--- | :--- |
| **Claude (Web & Desktop)** | Public Calculators (Zero-Auth) | [![Add Calculators to Claude](https://img.shields.io/badge/Add%20to-Claude%20(Calculators)-D97757?style=for-the-badge&logo=claude&logoColor=white)](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Milk%20%26%20Minutes%20Calculators&connectorUrl=https%3A%2F%2Fmilkandminutes.com%2Fapi%2Fmcp) |
| **Claude (Web & Desktop)** | Personal Family Log (OAuth 2.1) | [![Add Family Log to Claude](https://img.shields.io/badge/Add%20to-Claude%20(Family%20Log)-D97757?style=for-the-badge&logo=claude&logoColor=white)](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Milk%20%26%20Minutes&connectorUrl=https%3A%2F%2Fparentingsuite-cardin.web.app%2Fmcp) |
| **Cursor** | Public Calculators (Zero-Auth) | [![Install in Cursor](https://img.shields.io/badge/Install%20in-Cursor-111827?style=for-the-badge)](https://cursor.com/en/install-mcp?name=milk-and-minutes-calculators&config=eyJ1cmwiOiJodHRwczovL21pbGthbmRtaW51dGVzLmNvbS9hcGkvbWNwIn0%3D) |
| **VS Code** | Public Calculators (Zero-Auth) | [![Install in VS Code](https://img.shields.io/badge/Install%20in-VS%20Code-007ACC?style=for-the-badge)](https://vscode.dev/redirect/mcp/install?name=milk-and-minutes-calculators&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmilkandminutes.com%2Fapi%2Fmcp%22%7D) |
| **VS Code Insiders** | Public Calculators (Zero-Auth) | [![Install in VS Code Insiders](https://img.shields.io/badge/Install%20in-VS%20Code%20Insiders-24BFA5?style=for-the-badge)](https://insiders.vscode.dev/redirect/mcp/install?name=milk-and-minutes-calculators&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmilkandminutes.com%2Fapi%2Fmcp%22%7D&quality=insiders) |

---

## Copy-Paste Client Configurations

### Claude Code (CLI)

```bash
claude mcp add --transport http milk-and-minutes-calculators https://milkandminutes.com/api/mcp
```

### Claude Desktop

Add either server in **Claude Settings → Connectors → Add custom connector** using the URLs above, or configure `claude_desktop_config.json` with the MIT stdio bridge included in this repository:

```json
{
  "mcpServers": {
    "milk-and-minutes-calculators": {
      "command": "node",
      "args": ["/path/to/milk-and-minutes-mcp/packages/calculators-stdio/bin/cli.mjs"]
    }
  }
}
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

### ChatGPT (Apps & Connectors)

1. Open **ChatGPT → Settings → Apps & Connectors** and add a custom MCP connector.
2. Paste `https://parentingsuite-cardin.web.app/mcp` to sign in via **OAuth 2.1 + PKCE** with your Family Foundation account (for personal feeding logs, stash status, and inline cards), or paste `https://milkandminutes.com/api/mcp` for zero-auth calculators.
3. Try asking *"How did today go for my baby?"* or *"How long can freshly pumped breast milk stay in the fridge according to CDC guidelines?"*

### Google Gemini CLI Extension

This repository includes a root [`gemini-extension.json`](./gemini-extension.json) configured with Streamable HTTP (`httpUrl`):

```bash
gemini extensions install https://github.com/RyanCardin15/milk-and-minutes-mcp
```

---

## Try Online on Glama

Inspect schemas, test live tool calls, and review automated health checks directly in your browser on Glama before connecting a client:

- **Glama Connector Listing & Live Inspector:** [glama.ai/mcp/connectors/com.milkandminutes/calculators](https://glama.ai/mcp/connectors/com.milkandminutes/calculators)

[![Milk & Minutes Public Calculators MCP connector](https://glama.ai/mcp/connectors/com.milkandminutes/calculators/badges/score.svg)](https://glama.ai/mcp/connectors/com.milkandminutes/calculators)

---

## Public Calculators MCP Reference (`com.milkandminutes/calculators`)

**Endpoint:** `https://milkandminutes.com/api/mcp` · **Auth:** None · **Transport:** Streamable HTTP (`2025-11-25`, `2025-06-18`, `2025-03-26`, `2024-11-05`) · **REST mirror:** [`https://milkandminutes.com/api/tools`](https://milkandminutes.com/api/tools) · **Server Card:** [`https://milkandminutes.com/.well-known/mcp/server-card.json`](https://milkandminutes.com/.well-known/mcp/server-card.json)

### 5 Deterministic Tools

Every tool is read-only (`readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, `openWorldHint: false`), declares a strict JSON `outputSchema`, and accepts an optional `includeReferenceChart` boolean (default `false` for compact token payloads; full charts are also exposed as MCP resources below).

| Tool | Key Inputs | Basis & Scope | Example Parent Prompt | Web Tool |
| :--- | :--- | :--- | :--- | :--- |
| `milk_storage_lookup` | `milkType` (`fresh` \| `thawed` \| `leftover` \| `formula`), `location` (`room` \| `cooler` \| `fridge` \| `freezer`), plus one of `hours`, `days`, or `months` | **CDC** breast milk and infant formula storage windows (timing alone cannot establish safety) | *"Freshly pumped breast milk has been in the fridge for 3 days. How does that compare to CDC windows?"* | [Milk Storage Calculator](https://milkandminutes.com/tools/milk-storage-calculator) |
| `baby_feeding_amounts` | `ageMonths` (`0–12`) or `ageWeeks` (`0–52`), `type` (`formula` \| `breast_milk`), optional `weightLb` (`4–39`) or `weightKg` (`1.5–18`) | **AAP** infant feeding guidance and published expressed breast milk intake research (~2.5 oz/lb rule capped at 32 oz/day for formula under 6 months) | *"How many ounces of expressed breast milk or formula are typical per feed for a 3-month-old weighing 13 lb?"* | [Baby Feeding Calculator](https://milkandminutes.com/tools/baby-feeding-calculator) |
| `breast_milk_stash_runway` | `stashOz` (`1–5000`) or `stashMl` (`30–150000`), optional `dailyOz` (`0.5–70`, default `25`) or `dailyMl`, `bagSizeOz` (`1–12`, default `4`), `dailySurplusOz` (`0–70`) | Standard volume arithmetic paired with **CDC** freezer storage windows and published expressed breast milk intake ranges | *"How many weeks will 300 oz of frozen breast milk last at 25 oz per day in 4 oz bags?"* | [Breast Milk Stash Calculator](https://milkandminutes.com/tools/breast-milk-stash-calculator) |
| `pumping_schedule_builder` | `scenario` (`exclusively_pumping` \| `back_at_work` \| `build_a_stash` \| `power_pumping`), `ageMonths` (`0–36`), optional `wakeTime` (`"HH:MM"`), `separationHours` (`2–14`) | **Illustrative example timetables** (not prescribed schedules), informed by CDC and general lactation guidance | *"Build an example workday pumping timetable for a 4-month-old with 9 hours away from baby starting at 07:00."* | [Pumping Schedule Generator](https://milkandminutes.com/tools/pumping-schedule-generator) |
| `wake_windows_lookup` | `ageMonths` (`0–36`) or `ageWeeks` (`0–156`), optional `wokeAt` (`"HH:MM"`) | **Editorial planning estimates** drawn from AAP infant sleep guidance and commonly cited ranges (not validated pediatric cutoffs) | *"Our 5-month-old woke up at 13:30. What is the typical wake window and projected next nap window?"* | [Wake Windows Calculator](https://milkandminutes.com/tools/wake-windows-calculator) |

### 5 Canonical Reference Resources (`application/json`)

Clients can read full reference datasets via `resources/list` and `resources/read` without inflating every tool response:

| Resource URI | MIME Type | Contents |
| :--- | :--- | :--- |
| `milkandminutes://reference/cdc-milk-storage-chart` | `application/json` | Complete CDC room-temp, cooler, refrigerator, and freezer window table for fresh, thawed, leftover breast milk, and unused prepared formula |
| `milkandminutes://reference/aap-feeding-amounts-chart` | `application/json` | Age-banded 0–12 month formula and expressed breast milk per-feed and daily intake ranges |
| `milkandminutes://reference/freezer-stash-runway-chart` | `application/json` | Quick-reference freezer stash volume milestones, bag estimates, and CDC rotation windows |
| `milkandminutes://reference/pumping-schedule-examples` | `application/json` | Illustrative session counts and example intervals across pumping scenarios |
| `milkandminutes://reference/wake-windows-chart` | `application/json` | Editorial age-based wake window, nap count, and 24-hour total sleep planning ranges (0–36 months) |

### 5 Parenting Workflow Prompts

Exposed via `prompts/list` and `prompts/get` for one-step guided interactions:

| Prompt Name | Guided Workflow |
| :--- | :--- |
| `check-milk-storage` | Guides the assistant to call `milk_storage_lookup` with milk kind, storage location, and elapsed time |
| `estimate-baby-feeding` | Guides the assistant to call `baby_feeding_amounts` by baby age, feeding type, and optional weight |
| `calculate-freezer-stash` | Guides the assistant to call `breast_milk_stash_runway` for runway days/weeks, bag counts, and 30-day growth |
| `plan-pumping-schedule` | Guides the assistant to call `pumping_schedule_builder` for an illustrative daily pumping timetable |
| `find-next-nap-window` | Guides the assistant to call `wake_windows_lookup` for age-based wake windows and projected next sleep times |

---

## Personal Family Log MCP Reference (`com.milkandminutes/family`)

**Endpoint:** `https://parentingsuite-cardin.web.app/mcp` · **Auth:** OAuth 2.1 + PKCE (`S256`) + Dynamic Client Registration · **OAuth Metadata:** [`/.well-known/oauth-protected-resource`](https://parentingsuite-cardin.web.app/.well-known/oauth-protected-resource) & [`/.well-known/oauth-authorization-server`](https://parentingsuite-cardin.web.app/.well-known/oauth-authorization-server)

Connected assistants cannot edit or delete Milk & Minutes source logs. Six tools are strictly read-only (`readOnlyHint: true`). `generate_report` is marked as a non-destructive write action (`readOnlyHint: false`, `destructiveHint: false`) solely because it writes a transient private PDF or CSV file to family-scoped Cloud Storage with a 1-hour signed download URL and asynchronous 24-hour lifecycle deletion.

### 7 Tools & 3 MCP Apps Inline Cards

| Tool | Access & Plan Tier | Inline Card (`text/html;profile=mcp-app`) | Example Parent Prompt | What It Returns |
| :--- | :--- | :--- | :--- | :--- |
| `list_children` | Read-only · Free & Pro | — | *"Which of my babies can you tell me about?"* | Opaque `childRef`, first-name label, and human-readable age text (omits raw database IDs and exact DOB) |
| `get_last_feed` | Read-only · Free & Pro | — | *"When did the baby last eat?"* | Most recent completed nursing, bottle, or combo feed with relative time, feed type, approximate duration, and side |
| `get_next_feed_prediction` | Read-only · Free & Pro | — | *"When might baby be hungry next?"* | Current Smart Insights next-feed prediction with relative timing and plain-language confidence label |
| `get_stash_status` | Read-only · **Freezer inventory with Pro** (running estimate on Free) | **StashStatusCard** | *"How much pumped milk do I have stored, and are any bags coming up soon?"* | Stored-milk totals, location breakdown, bag counts, and use-soon items (individual bag inventory unlocked with Milk & Minutes Pro) |
| `get_daily_summary` | Read-only · Free & Pro | **DailySummaryCard** | *"How did today go for my baby?"* | Live day-at-a-glance feeding breakdown, relative first/last feed timing, average gap phrasing, and available care-log domains |
| `analyze_logs` | Read-only · 7-day Free · Extended ranges with Pro | — | *"What patterns do you see in feeding and diaper logs over the last seven days?"* | Compact digest across user-selected log categories over a chosen period (still excludes internal UIDs, IDs, and exact DOB) |
| `generate_report` | Transient private export · Pro | **ExportCard** | *"Make a private PDF summary for my pediatrician covering the last 30 days."* | Creates a private PDF or CSV report delivered via a 1-hour signed download URL in widget `_meta` |

### 3 Inline MCP Apps Cards

Each card renders as a compact, self-contained HTML template (`mimeType: text/html;profile=mcp-app`) with zero external assets, light/dark themes, reduced-motion support, and explicit loading, empty, Pro-gated, and error states:

- **DailySummaryCard** — Glanceable daily feeding and care-domain card attached to `get_daily_summary`.
- **StashStatusCard** — Stored-milk inventory totals, freezer/fridge breakdown, and use-soon bag callouts attached to `get_stash_status`.
- **ExportCard** — Private PDF/CSV download card noting the 1-hour signed URL window, attached to `generate_report`.

---

## Privacy-Minimization Architecture

Every Personal Family Log MCP request passes through a single identity seam (`resolveRequestContext.ts`), server-side caregiver role and plan enforcement, and a strict allowlist serializer (`serialize/split.ts`) that separates model-visible summaries from widget-only precision fields:

```mermaid
flowchart LR
    Client["ChatGPT or Claude Host"] -->|"OAuth 2.1 + PKCE + DCR"| Seam["resolveRequestContext.ts (Identity Seam)"]
    Seam -->|"Role + Child + Plan Authz"| Handlers["7 MCP Tool Handlers (Read-Only Source Logs)"]
    Handlers -->|"Lazy Family & Log Reads"| Firestore["Cloud Firestore (Source Records Untouched)"]
    Handlers -->|"Allowlist Boundary"| Split["serialize/split.ts"]
    Split -->|"structuredContent + content"| Model["AI Model Context (Counts, Relative Time, Opaque childRef)"]
    Split -->|"Widget-Only _meta"| Widgets["MCP Apps Cards (DailySummaryCard, StashStatusCard, ExportCard)"]
    Handlers -->|"generate_report (Pro)"| Storage["Private Cloud Storage (1h Signed URL, 24h Lifecycle Cleanup)"]
    Storage -->|"Signed URL in _meta"| Widgets
```

**Core privacy guarantees:**
- **Zero log mutations:** Source feeding, pumping, diaper, growth, and stash records remain read-only across every tool.
- **Allowlist data minimization (`serialize/split.ts`):** Model-visible `structuredContent` carries counts, relative phrasing, confidence words, first-name label, and opaque `childRef`. Internal UIDs, `childId`/`familyId`, exact dates of birth, raw ISO timestamps, and per-feed milliliter intake stay confined to widget-only `_meta`.
- **Role & plan parity:** Server-side checks mirror family caregiver permissions, assigned child access, and Free vs. Pro limits (zero ads and zero data sales).
- **Transient exports:** Private PDF/CSV exports generated by `generate_report` expire via 1-hour signed URLs and are cleaned up asynchronously by 24-hour Cloud Storage lifecycle rules.

---

## Lightweight MIT Stdio Bridge (`packages/calculators-stdio/`)

For MCP clients that support local `stdio` servers rather than remote Streamable HTTP directly, this repository includes a zero-dependency Node.js 22+ ES module bridge in [`packages/calculators-stdio/`](./packages/calculators-stdio/):

```bash
# Run locally from a clone of this repository
node packages/calculators-stdio/bin/cli.mjs

# Run automated unit tests against a local mock MCP endpoint
node --test packages/calculators-stdio/test/bridge.test.mjs
```

Environment variables:
- `MILK_AND_MINUTES_MCP_URL` — optional endpoint override for local testing (defaults to `https://milkandminutes.com/api/mcp`).
- `MILK_AND_MINUTES_MCP_PROTOCOL_VERSION` — optional `MCP-Protocol-Version` header value (defaults to `2025-11-25`).

---

## Frequently Asked Questions

### How do I connect a baby feeding tracker to ChatGPT or Claude?
Open **Settings → Connectors** in Claude or **Settings → Apps & Connectors** in ChatGPT, add a custom MCP connector, and paste `https://parentingsuite-cardin.web.app/mcp` to link your Milk & Minutes account with OAuth 2.1 + PKCE. If you want feeding and storage calculators without creating an account, paste `https://milkandminutes.com/api/mcp` instead.

### What is the difference between the Public Calculators MCP and the Personal Family Log MCP?
The **Public Calculators MCP** (`https://milkandminutes.com/api/mcp`) is zero-auth, free for any MCP client, and exposes five deterministic parenting calculators, five canonical JSON reference charts, and five guided prompts. The **Personal Family Log MCP** (`https://parentingsuite-cardin.web.app/mcp`) uses OAuth 2.1 + PKCE to connect your private Milk & Minutes app account to ChatGPT or Claude with seven tools and three inline MCP Apps cards.

### How does Milk & Minutes check breast milk storage guidelines?
`milk_storage_lookup` compares elapsed storage duration for freshly expressed breast milk, thawed breast milk, leftover milk from a feeding, or unused prepared formula across room temperature, cooler, refrigerator, and freezer conditions against published CDC storage windows. Timing alone cannot establish safety; parents can review full CDC reference details via `milkandminutes://reference/cdc-milk-storage-chart` or [milkandminutes.com/tools/milk-storage-calculator](https://milkandminutes.com/tools/milk-storage-calculator).

### Can ChatGPT or Claude edit or delete my baby's feeding log?
No. Source records in Milk & Minutes cannot be modified or deleted through MCP. Six of the seven personal tools are strictly read-only, and `generate_report` (Pro) creates only a private transient PDF or CSV download link that expires in one hour.

### Do I need Milk & Minutes Pro to use these MCP servers?
No. The Public Calculators MCP is completely free with no account required. On the Personal Family Log MCP, Free accounts have access to child lookup, last feed, next-feed predictions, daily summaries, running stash estimate, and 7-day pattern analysis. Milk & Minutes Pro ($4.99/month or $44.99/year) unlocks individual bag tracking (**Freezer inventory with Pro**), extended history in `analyze_logs`, and private PDF/CSV pediatrician reports via `generate_report`.

### Can I use the Public Calculators MCP in stdio-only clients?
Yes. Run the zero-dependency MIT stdio bridge in [`packages/calculators-stdio/`](./packages/calculators-stdio/) with Node.js 22+ to forward newline-delimited JSON-RPC over stdin/stdout to `https://milkandminutes.com/api/mcp`.

### Does Milk & Minutes provide medical advice?
No. Both MCP servers provide general educational calculations and informational summaries of your own tracking logs. They do not replace clinical evaluation or individualized care from a pediatrician, lactation consultant, or qualified healthcare clinician.

---

## Medical Disclaimer

General educational guidance and informational summaries of personal tracking records only — not medical advice. Consult your pediatrician, International Board Certified Lactation Consultant (IBCLC), or qualified healthcare clinician for individualized feeding, storage, sleep, or care guidance — especially for premature babies, low-weight babies, or babies with medical conditions.

---

## Links & Support

- **AI Assistant & MCP Setup Guide:** [milkandminutes.com/ai-assistant](https://milkandminutes.com/ai-assistant)
- **Free Web Calculators:** [milkandminutes.com/tools](https://milkandminutes.com/tools)
- **Milk & Minutes on iOS:** [App Store](https://apps.apple.com/us/app/milk-minutes-pump-stash/id6758284956)
- **Milk & Minutes on Android:** [Google Play](https://play.google.com/store/apps/details?id=com.cardin.milkminutes)
- **Privacy Policy:** [milkandminutes.com/privacy-policy](https://milkandminutes.com/privacy-policy)
- **Terms of Service:** [milkandminutes.com/terms-of-service](https://milkandminutes.com/terms-of-service)
- **Support:** [milkandminutes.com/support](https://milkandminutes.com/support) · `support@milkandminutes.com`
- **License:** [MIT](./LICENSE) © 2026 Cardin LLC
