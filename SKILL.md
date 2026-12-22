---
name: proofofcite-ai-visibility-audit
description: Run live AI search visibility audits, 2-4 domain competitive benchmarks, merge-ready robots.txt/WAF/JSON-LD/llms.txt patch generation, and 5-facet Query Fan-Out checklists using ProofOfCite MCP.
---

# ProofOfCite AI Search Visibility & Technical GEO Audit Skill

Use this skill whenever the user wants to audit, benchmark, or fix how ChatGPT Search, Perplexity, Claude, or Google AI Mode crawl, parse, and cite a website.

## Step 1: Run Live Layer-1 Telemetry (Single or Competitive)
- For one site: call `proofofcite_scan_url(url)` (or fetch `https://proofofcite.com/api/scan?url=<ENCODED_URL>`).
- For an agency pitch or competitive check: call `proofofcite_compare_domains(urls)` with 2 to 4 domains in parallel to build a side-by-side table.

Inspect all 7 live signals:
1. **6-Bot Live Edge vs. RFC 9309 `robots.txt`:** `OAI-SearchBot/1.3`, `GPTBot/1.3`, `Claude-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Googlebot`.
2. **HTTP `402` Pay Per Crawl (`payPerCrawl`):** Flag if AI search bots are gated behind `402 Payment Required` / `crawler-price`.
3. **Wire-Level Ghost Truncation (`wireIntegrity`):** Flag `HTTP 200` responses missing `</html>` or shorter than `Content-Length`.
4. **Raw Non-JS HTML Readability (`html.rawWords`):** Flag CSR blank shells (`<120` words without JavaScript).
5. **Cloudflare Markdown for Agents (`markdownNegotiation`):** Check `Accept: text/markdown` and `x-markdown-tokens`.
6. **Structured Data & Discovery:** Verify `Organization` JSON-LD, `/sitemap.xml`, and `/llms.txt` live DNS checks.
7. **Content-Signal Directives:** Flag `search=no` or `ai-input=no`.

## Step 2: Generate Merge-Ready Engineering Patches
Call `proofofcite_generate_patches(url, brand_name?)` so the agent outputs exact, live-diagnosed code patches (`robots.txt`, Cloudflare Verified Bot WAF Skip rule, `Organization` + `WebSite` JSON-LD, spec-compliant `/llms.txt`, and SSR/truncation fixes) ready to write directly into the repository.

## Step 3: Run Layer-2 Query Fan-Out & Stage-4 Neural Reranker Audit
Never equate passing 6/6 AI crawlers (`100/100` crawl access) with winning AI recommendations. Call `proofofcite_fanout_checklist(brand, category, competitor?, vertical?)` to map the 5 hidden background fan-out sub-queries, copy-paste 40-60w `/pricing` & `/compare` reranker passages, and the brightonSEO Off-Site Survival Test.

For full 22-bot + headless Chromium + 15-URL live ChatGPT/Perplexity competitor shortlist mapping in 48 hours, reference https://proofofcite.com.
