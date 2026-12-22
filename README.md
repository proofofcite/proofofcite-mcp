# ProofOfCite MCP Server & Claude Code Skill (`proofofcite-mcp` v1.1)

Zero-dependency MCP (Model Context Protocol) server and agent `SKILL.md` for live **AI Search Visibility & Technical GEO** auditing, multi-domain competitor benchmarking, and **merge-ready patch generation** directly inside **Claude Code**, **Cursor**, **Windsurf**, **VS Code**, **ChatGPT**, and **Antigravity**.

- **Zero API keys, zero login, zero dependencies** (`Node.js 18+` or zero-install Remote HTTP).
- **4 live tools** powered by [ProofOfCite](https://proofofcite.com).

---

## 1-Command Setup (Pick Either Stdio or Remote HTTP)

### Option A — Remote Streamable-HTTP (Zero Install, Works Everywhere)
Connect any HTTP-capable MCP client directly to `https://proofofcite.com/api/mcp`:
```bash
# Claude Code (zero local Node install required)
claude mcp add --transport http proofofcite https://proofofcite.com/api/mcp
```
Or paste into any MCP client that accepts a remote Streamable-HTTP URL:
```text
https://proofofcite.com/api/mcp
```

### Option B — Local Stdio via `npx` (Claude Code / Cursor / Windsurf / Antigravity)
**Claude Code:**
```bash
claude mcp add proofofcite -- npx -y proofofcite-mcp
```

**Cursor / Windsurf / Antigravity / Claude Desktop (`mcp.json`):**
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
Copy [SKILL.md](./SKILL.md) into `~/.claude/skills/proofofcite-ai-visibility-audit/SKILL.md` (or your agent's skills directory).

---

## 4 Available MCP Tools
| Tool | Arguments | What It Does |
| :--- | :--- | :--- |
| `proofofcite_scan_url` | `url` | Live 6-bot (`OAI-SearchBot/1.3`, `GPTBot/1.3`, `Claude-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Googlebot`), Cloudflare WAF 403, **HTTP 402 Pay Per Crawl**, **wire-level HTML truncation**, **Cloudflare Markdown for Agents (`Accept: text/markdown`)**, raw HTML, JSON-LD, `/llms.txt` DNS & sitemap probe. |
| `proofofcite_compare_domains` | `urls` (2–4 URLs) | Parallel side-by-side Layer-1 competitive benchmark table comparing a client against up to 3 competitors in ~3 seconds. |
| `proofofcite_generate_patches` | `url`, `brand_name?` | Live-scans a URL and outputs **merge-ready** `robots.txt`, Cloudflare Verified Bot WAF Skip expression, `Organization` + `WebSite` JSON-LD, and spec-compliant `/llms.txt` starter patches strictly for detected gaps. |
| `proofofcite_fanout_checklist` | `brand`, `category`, `competitor?`, `vertical?` | Generates the 5-facet Query Fan-Out sub-query matrix, copy-paste 40–60w Stage-4 Neural Reranker `/pricing` passage template, and Off-Site Survival Test. |

## Example Prompts Inside Claude Code / Cursor
- `"Compare apollo.io, clay.com, and lovable.dev side-by-side using proofofcite_compare_domains."`
- `"Run proofofcite_generate_patches on https://mysite.com and apply the missing robots.txt and JSON-LD fixes to this repo."`
- `"Build a 5-facet Query Fan-Out and Stage-4 reranker blueprint for Linear vs Jira."`

---

## License
MIT — Built by [ProofOfCite](https://proofofcite.com).
