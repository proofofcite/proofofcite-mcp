# ProofOfCite MCP Server & Claude Code Skill (`proofofcite-mcp`)

Zero-dependency MCP (Model Context Protocol) server and agent `SKILL.md` for live **AI Search Visibility & Technical GEO** auditing directly inside **Claude Code**, **Cursor**, **Windsurf**, **VS Code**, and **Antigravity**.

- **Zero API keys, zero login, zero dependencies** (`Node.js 18+`).
- **Live HTTP telemetry** powered by [ProofOfCite](https://proofofcite.com).

## What It Checks Live
1. **6 AI Crawlers vs. RFC 9309 `robots.txt`:** `OAI-SearchBot/1.3`, `GPTBot/1.3`, `Claude-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Googlebot` (isolates blanket vs. targeted Cloudflare WAF 403 blocks).
2. **HTTP `402` Pay Per Crawl Detection:** Detects `402 Payment Required` and `crawler-price` gating on AI search bots.
3. **Wire-Level Ghost Truncation:** Catches `HTTP 200` responses missing `</html>` or truncated mid-stream (invisible in standard access logs).
4. **Markdown for Agents (`Accept: text/markdown`):** Checks Cloudflare/edge Markdown content negotiation, `Vary: Accept`, and `x-markdown-tokens`.
5. **Raw Non-JS HTML, JSON-LD, `/llms.txt` DNS & `/sitemap.xml`:** Detects CSR blank shells, soft-200 HTML `/llms.txt` traps, and dead endpoints.
6. **5-Facet Query Fan-Out & Stage-4 Neural Reranker Checklist:** Maps the hidden buyer sub-queries AI engines issue behind a single prompt.

---

## 1-Command Setup

### Claude Code
```bash
claude mcp add proofofcite -- npx -y proofofcite-mcp
```

### Cursor / Windsurf / Antigravity / Claude Desktop (`mcp.json`)
```json
{
  "mcpServers": {
    "proofofcite": {
      "command": "npx",
      "args": ["-y", "proofofcite-mcp"]
    }
  }
}
```

### Agent Skill (`SKILL.md`)
Copy [SKILL.md](./SKILL.md) into `~/.claude/skills/proofofcite-ai-visibility-audit/SKILL.md` (or your agent's skills directory) to teach your coding agent the full Layer-1 crawler + Layer-2 Query Fan-Out audit workflow.

---

## Available MCP Tools
| Tool | Arguments | Purpose |
| :--- | :--- | :--- |
| `proofofcite_scan_url` | `url` (required) | Live Layer-1 crawl access, WAF 403, HTTP 402, wire truncation, Markdown for Agents, raw HTML, JSON-LD, `/llms.txt` DNS & sitemap probe. |
| `proofofcite_fanout_checklist` | `brand`, `category`, `competitor?`, `vertical?` (`saas` \| `web3`) | Generates the 5-facet Query Fan-Out sub-query matrix & Stage-4 Neural Reranker passage audit checklist. |

## Example Prompts Inside Claude Code / Cursor
- `"Run a ProofOfCite AI visibility audit on https://example.com and flag any Cloudflare WAF 403, HTTP 402, or wire truncation issues."`
- `"Build a 5-facet Query Fan-Out and Stage-4 reranker checklist for Apollo.io vs ZoomInfo in B2B sales intelligence."`

---

## License
MIT — Built by [ProofOfCite](https://proofofcite.com).
