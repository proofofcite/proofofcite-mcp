#!/usr/bin/env node
/**
 * ProofOfCite MCP Server v1.1.0 (Zero-Dependency Stdio JSON-RPC 2.0)
 *
 * Exposes live AI Search Visibility & Technical GEO diagnostics and patch
 * generation directly inside Claude Code, Cursor, Windsurf, VS Code, and
 * Antigravity — zero API key, zero login, zero dependencies.
 *
 * Tools:
 *   1. proofofcite_scan_url         - Live 6-bot, WAF 403, HTTP 402, wire truncation, Markdown for Agents, /llms.txt DNS
 *   2. proofofcite_compare_domains  - Parallel side-by-side Layer-1 competitive benchmark (2-4 domains)
 *   3. proofofcite_generate_patches - Live-diagnosed, merge-ready robots.txt, Cloudflare WAF, JSON-LD & /llms.txt patches
 *   4. proofofcite_fanout_checklist - 5-facet Query Fan-Out & Stage-4 Neural Reranker passage blueprint
 *
 * Remote HTTP endpoint (no Node install needed): https://proofofcite.com/api/mcp
 */

import readline from "node:readline";

const SERVER_INFO = {
  name: "proofofcite-mcp",
  version: "1.1.0",
};

const cliArg = process.argv[2];
if (cliArg === "--version" || cliArg === "-v") {
  process.stdout.write(`${SERVER_INFO.name} ${SERVER_INFO.version}\n`);
  process.exit(0);
}
if (cliArg === "--help" || cliArg === "-h") {
  process.stdout.write(
    [
      `${SERVER_INFO.name} v${SERVER_INFO.version} — Live AI Search Visibility & Technical GEO MCP Server`,
      "",
      "Runs over stdio JSON-RPC 2.0 (zero API key, zero login, zero dependencies).",
      "Tools: proofofcite_scan_url, proofofcite_compare_domains, proofofcite_generate_patches, proofofcite_fanout_checklist",
      "",
      "Claude Code:  claude mcp add proofofcite -- npx -y proofofcite-mcp",
      "Remote HTTP:  https://proofofcite.com/api/mcp",
      "Docs:         https://proofofcite.com",
    ].join("\n") + "\n"
  );
  process.exit(0);
}

const SUPPORTED_PROTOCOLS = new Set(["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"]);
const API_BASE = (process.env.PROOFOFCITE_API_BASE || "https://proofofcite.com").replace(/\/+$/, "");

const TOOLS = [
  {
    name: "proofofcite_scan_url",
    description:
      "Run a live AI Search Visibility & Technical GEO crawl probe on any public website URL. Checks 6 AI crawlers (OAI-SearchBot/1.3, GPTBot/1.3, Claude-SearchBot, ClaudeBot, PerplexityBot, Googlebot), RFC 9309 robots.txt, Cloudflare WAF 403 scope, HTTP 402 Pay Per Crawl, wire-level HTML truncation, Cloudflare Markdown for Agents (Accept: text/markdown & x-markdown-tokens), raw non-JS HTML word count, JSON-LD schemas, /llms.txt DNS links, and /sitemap.xml.",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "Public website URL to audit (e.g. https://example.com or example.com)",
        },
      },
      required: ["url"],
    },
  },
  {
    name: "proofofcite_compare_domains",
    description:
      "Probe 2 to 4 public websites in parallel and return a side-by-side AI Search & Crawler Readiness comparison table (crawl score, blocked bots, raw HTML words, JSON-LD, /llms.txt, sitemap, Markdown for Agents, and top blocker per domain).",
    inputSchema: {
      type: "object",
      properties: {
        urls: {
          type: "array",
          items: { type: "string" },
          minItems: 2,
          maxItems: 4,
          description: "List of 2 to 4 public domain URLs to compare side-by-side (e.g. ['https://apollo.io', 'https://clay.com', 'https://hubspot.com'])",
        },
      },
      required: ["urls"],
    },
  },
  {
    name: "proofofcite_generate_patches",
    description:
      "Live-scan a public URL and generate merge-ready engineering fix bundles strictly for the gaps actually detected (robots.txt, Cloudflare Verified Bot WAF expression, Organization + WebSite JSON-LD, spec-compliant /llms.txt starter draft, and CSR/wire-truncation checklist).",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "Public website URL to scan and generate patches for",
        },
        brand_name: {
          type: "string",
          description: "Optional display name of the brand/company (inferred from live title/hostname if omitted)",
        },
      },
      required: ["url"],
    },
  },
  {
    name: "proofofcite_fanout_checklist",
    description:
      "Generate a 5-facet Query Fan-Out sub-query matrix, Stage-4 Neural Reranker copy-paste 40-60w passage template, and Off-Site Survival Test for ChatGPT Search, Perplexity, and Google AI Mode.",
    inputSchema: {
      type: "object",
      properties: {
        brand: { type: "string", description: "Brand or product name (e.g. Apollo.io, Linear)" },
        category: { type: "string", description: "Product category (e.g. B2B sales intelligence platform)" },
        competitor: { type: "string", description: "Optional primary competitor name (e.g. ZoomInfo)" },
        vertical: {
          type: "string",
          enum: ["saas", "web3"],
          description: "Vertical preset (defaults to saas)",
        },
      },
      required: ["brand", "category"],
    },
  },
];

function writeJsonRpc(obj) {
  process.stdout.write(JSON.stringify(obj) + "\n");
}

function sendResult(id, result) {
  writeJsonRpc({ jsonrpc: "2.0", id, result });
}

function sendError(id, code, message) {
  writeJsonRpc({ jsonrpc: "2.0", id, error: { code, message } });
}

async function fetchLiveScan(rawUrl) {
  const endpoint = `${API_BASE}/api/scan?url=${encodeURIComponent(rawUrl)}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const resp = await fetch(endpoint, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "User-Agent": `ProofOfCiteMCP/${SERVER_INFO.version} (+https://proofofcite.com)`,
      },
      signal: ctrl.signal,
    });
    const bodyText = await resp.text();
    let data;
    try {
      data = JSON.parse(bodyText);
    } catch {
      throw new Error(`Non-JSON response (HTTP ${resp.status}) from ${endpoint}`);
    }
    if (!resp.ok || data.error) {
      throw new Error(data.error || `Scan failed (HTTP ${resp.status})`);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

function formatScanSummary(d) {
  const bots = (d.bots || [])
    .map((b) => `- ${b.token}: HTTP ${b.status ?? "ERR"} | robots=${b.robotsAllowed ? "ALLOW" : "DISALLOW"} | scope=${b.scope}`)
    .join("\n");
  const findings = (d.findings || []).length
    ? d.findings.map((f) => `- [${String(f.severity || "info").toUpperCase()}] ${f.title}: ${f.detail || ""}`).join("\n")
    : "- [CLEAN] All static crawler, schema, wire-integrity & /llms.txt checks passed.";
  const md = d.markdownNegotiation || {};
  const wire = d.wireIntegrity || {};
  const ppc = d.payPerCrawl || {};

  return [
    `# ProofOfCite Live AI Crawler & GEO Audit: ${d.host}`,
    `- URL: ${d.url}`,
    `- Checked At: ${d.scannedAt}`,
    `- Crawl Access Score: ${d.quickScore}/100 (Grade ${d.grade}, static Layer 1 probe)`,
    `- AI Bots Blocked: ${d.blockedTotal}/${d.botTotal}`,
    `- Raw Non-JS HTML Words: ${d.html ? d.html.rawWords : "Blocked/N/A"} | JSON-LD: ${d.html?.jsonldTypes?.join(", ") || "None"}`,
    `- /llms.txt: ${d.llms?.valid ? `VALID (${d.llms.bytes} bytes)` : `INVALID/MISSING (HTTP ${d.llms?.status ?? "err"})`}`,
    `- /sitemap.xml: ${d.sitemap?.urlCount ? `${d.sitemap.urlCount} URLs` : `Missing (HTTP ${d.sitemap?.status ?? "err"})`}`,
    `- Markdown for Agents (Accept: text/markdown): ${md.supported ? `SUPPORTED (x-markdown-tokens=${md.xMarkdownTokens || "n/a"})` : "Not enabled"}`,
    `- HTTP 402 Pay Per Crawl: ${ppc.detected ? `GATED (${(ppc.bots || []).map((b) => b.token).join(", ")})` : "None"}`,
    `- Wire-Level HTML Integrity: ${wire.truncated ? "TRUNCATED (ghost drop detected)" : "Clean"} (${wire.receivedBytes ?? 0} bytes)`,
    "",
    "## 6-Bot Edge & robots.txt Matrix",
    bots,
    "",
    "## Findings",
    findings,
    "",
    "---",
    "Note: Layer 1 confirms crawler ingress only. Passing 6/6 bots does not guarantee ChatGPT or Perplexity non-brand citations.",
    "Full 48h Layer 2 Query Fan-Out & 15-URL competitor shortlist packs: https://proofofcite.com",
  ].join("\n");
}

function formatCompareTable(results) {
  const rows = results.map((item) => {
    if (item.error) {
      return `| \`${item.input}\` | ERR | — | — | — | — | — | — | ${item.error.slice(0, 60)} |`;
    }
    const d = item.data;
    const topIssue = d.findings?.[0]?.title || "Clean static Layer 1";
    const md = d.markdownNegotiation?.supported ? "Yes" : "No";
    const llms = d.llms?.valid ? `Valid (${d.llms.bytes}B)` : `HTTP ${d.llms?.status ?? "err"}`;
    const sm = d.sitemap?.urlCount ? `${d.sitemap.urlCount} URLs` : "Missing";
    const rawW = d.html ? `${d.html.rawWords}w` : "Blocked";
    const jld = d.html?.jsonldTypes?.length ? d.html.jsonldTypes.slice(0, 2).join(", ") : "0";
    return `| **${d.host}** | **${d.quickScore}/100 (${d.grade})** | ${d.blockedTotal}/${d.botTotal} | ${rawW} | ${jld} | ${llms} | ${sm} | ${md} | ${topIssue.slice(0, 58)} |`;
  });

  const okList = results.filter((r) => !r.error).map((r) => r.data);
  const sorted = [...okList].sort((a, b) => b.quickScore - a.quickScore);
  const leader = sorted[0];
  const laggard = sorted[sorted.length - 1];
  const summaryLine =
    leader && laggard && leader.host !== laggard.host
      ? `- **Technical Layer-1 Leader:** \`${leader.host}\` (${leader.quickScore}/100, ${leader.blockedTotal}/${leader.botTotal} blocked) vs. **Lowest:** \`${laggard.host}\` (${laggard.quickScore}/100, ${laggard.blockedTotal}/${laggard.botTotal} blocked).`
      : "- All probed domains returned comparable Layer-1 technical baselines.";

  return [
    "# ProofOfCite Side-by-Side AI Crawler & GEO Comparison",
    "",
    "| Domain | Crawl Score | Blocked Bots | Raw HTML | JSON-LD | /llms.txt | /sitemap.xml | text/markdown | Top Finding |",
    "| :--- | :---: | :---: | :---: | :--- | :--- | :--- | :---: | :--- |",
    ...rows,
    "",
    "## Executive Summary",
    summaryLine,
    "- Next step: run `proofofcite_generate_patches` on the lowest-scoring domain to output merge-ready WAF, robots.txt, JSON-LD, and /llms.txt fixes.",
    "- Need Layer-2 live ChatGPT/Perplexity competitor shortlist citations across these domains? https://proofofcite.com",
  ].join("\n");
}

function inferBrandName(d, override) {
  if (override && String(override).trim()) return String(override).trim();
  const title = d.html?.title || "";
  if (title) {
    const first = title.split(/[|\-–—:]/)[0].trim();
    if (first && first.length <= 36) return first;
  }
  const host = (d.host || "example.com").replace(/^www\./, "").split(".")[0];
  return host.charAt(0).toUpperCase() + host.slice(1);
}

function formatGeneratedPatches(d, brandOverride) {
  const brand = inferBrandName(d, brandOverride);
  const u = new URL(d.url);
  const origin = `${u.protocol}//${u.host}`;
  const today = new Date().toISOString().slice(0, 10);
  const desc = d.html?.metaDescription || `${brand} official product documentation, pricing, and verified specifications.`;
  const ogImg = d.html?.ogImage || null;

  const sections = [
    `# Merge-Ready Technical GEO Patches for ${brand} (${d.host})`,
    `> Generated live from ${d.url} on ${today} | Baseline Crawl Score: **${d.quickScore}/100 (Grade ${d.grade})** · Blocked Bots: **${d.blockedTotal}/${d.botTotal}**`,
    "",
  ];

  let patchCount = 0;

  const robotsBlocked = (d.bots || []).filter((b) => !b.robotsAllowed);
  const csig = d.robots?.contentSignals || {};
  if (robotsBlocked.length || (d.robots?.status && d.robots.status >= 400) || csig.search === "no" || csig["ai-input"] === "no") {
    patchCount += 1;
    sections.push(
      `## Patch ${patchCount}: \`public/robots.txt\` (Unblock AI Search Crawlers)`,
      `Detected issue: ${robotsBlocked.length ? `Disallowed: ${robotsBlocked.map((b) => b.token).join(", ")}` : csig["ai-input"] === "no" ? "Content-Signal ai-input=no" : "Missing/broken robots.txt"}.`,
      "```txt",
      `# robots.txt — ProofOfCite AI Search Allowlist (${today})`,
      "User-agent: OAI-SearchBot",
      "Allow: /",
      "",
      "User-agent: ChatGPT-User",
      "Allow: /",
      "",
      "User-agent: Claude-SearchBot",
      "Allow: /",
      "",
      "User-agent: PerplexityBot",
      "Allow: /",
      "",
      "User-agent: Googlebot",
      "Allow: /",
      "",
      "User-agent: Bingbot",
      "Allow: /",
      "",
      "User-agent: *",
      "Allow: /",
      "Disallow: /admin/",
      "Disallow: /api/",
      "",
      `Sitemap: ${origin}/sitemap.xml`,
      "```",
      ""
    );
  }

  const wafBlocked = (d.bots || []).filter((b) => b.blocked);
  if (wafBlocked.length || d.home?.blanketWaf || d.payPerCrawl?.detected) {
    patchCount += 1;
    sections.push(
      `## Patch ${patchCount}: Cloudflare WAF Custom Rule (Verified AI Search Bots Skip)`,
      `Detected issue: ${d.payPerCrawl?.detected ? "HTTP 402 Pay Per Crawl gating" : d.home?.blanketWaf ? "Site-wide WAF challenge" : `Targeted edge block on ${wafBlocked.map((b) => b.token).join(", ")}`}.`,
      "Create a WAF Custom Rule -> Action: **Skip** (Super Bot Fight Mode / Managed Rules / JS Challenge):",
      "```txt",
      `(cf.client.bot and (http.user_agent contains "OAI-SearchBot" or http.user_agent contains "ChatGPT-User" or http.user_agent contains "PerplexityBot" or http.user_agent contains "Claude-SearchBot" or http.user_agent contains "Googlebot" or http.user_agent contains "Bingbot")) or (http.request.uri.path in {"/robots.txt" "/sitemap.xml" "/llms.txt" "/llms-full.txt" "/.well-known/ard.json"})`,
      "```",
      ""
    );
  }

  const jld = d.html?.jsonldTypes || [];
  if (!jld.length || !jld.some((t) => /organization/i.test(t))) {
    patchCount += 1;
    const orgObj = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          "@id": `${origin}/#org`,
          name: brand,
          url: `${origin}/`,
          description: desc,
          ...(ogImg ? { logo: ogImg } : {}),
          sameAs: [
            "https://www.linkedin.com/company/REPLACE-ME",
            "https://x.com/REPLACE-ME",
            "https://github.com/REPLACE-ME",
          ],
        },
        {
          "@type": "WebSite",
          "@id": `${origin}/#website`,
          name: brand,
          url: `${origin}/`,
          publisher: { "@id": `${origin}/#org` },
        },
      ],
    };
    sections.push(
      `## Patch ${patchCount}: \`<head>\` Structured Data (\`Organization\` + \`WebSite\` JSON-LD)`,
      `Detected issue: ${jld.length ? `Missing Organization entity (found only: ${jld.join(", ")})` : "Zero JSON-LD blocks in raw HTML"}.`,
      "```html",
      '<script type="application/ld+json">',
      JSON.stringify(orgObj, null, 2),
      "</script>",
      "```",
      ""
    );
  }

  if (!d.llms?.valid || !d.llms?.hasBlockquote) {
    patchCount += 1;
    sections.push(
      `## Patch ${patchCount}: \`public/llms.txt\` (Serve as \`text/plain; charset=utf-8\`)`,
      `Detected issue: ${d.llms?.softHtml ? "Soft-200 SPA HTML served at /llms.txt" : !d.llms?.valid ? `Missing /llms.txt (HTTP ${d.llms?.status ?? "err"})` : "Missing > blockquote summary beneath H1"}.`,
      "```markdown",
      `# ${brand}`,
      "",
      `> ${desc}`,
      "",
      "## Core Pages",
      `- [Home](${origin}/): Official overview and product positioning.`,
      `- [Pricing](${origin}/pricing): Current tiers, seat limits, and commercial terms.`,
      `- [Documentation](${origin}/docs): Technical integration guide and API reference.`,
      `- [Security](${origin}/security): Compliance, data privacy, and trust documentation.`,
      "```",
      ""
    );
  }

  if (d.wireIntegrity?.truncated || (d.html && d.html.rawWords < 120)) {
    patchCount += 1;
    sections.push(
      `## Patch ${patchCount}: SSR / Wire-Level HTML Integrity Remediation`,
      d.wireIntegrity?.truncated
        ? `- **Wire Truncation:** Received ${d.wireIntegrity.receivedBytes} bytes without closing \`</html>\` tag. Audit CDN keep-alive timeouts, origin proxy buffering, and gzip/brotli flush behavior.`
        : `- **Thin Non-JS HTML (${d.html.rawWords} words):** Enable Next.js/Astro/Nuxt SSR or static prerendering for \`/\`, \`/pricing\`, \`/compare\`, and \`/docs\` so non-JS AI crawlers parse full copy.`,
      ""
    );
  }

  if (patchCount === 0) {
    sections.push(
      "## All Core Layer-1 Checks Passed",
      `- \`${d.host}\` already passes 6/6 AI crawlers, renders ${d.html?.rawWords ?? 0} raw HTML words with Organization JSON-LD, and serves valid \`/llms.txt\` + \`/sitemap.xml\`.`,
      "- **Optional 2026 edge optimization:** Enable Cloudflare **Markdown for Agents** (`Accept: text/markdown`) to cut coding-agent token consumption by 80%+, and run `proofofcite_fanout_checklist` to map Layer-2 non-brand ChatGPT/Perplexity shortlist gaps.",
      ""
    );
  }

  sections.push(
    "---",
    "Need full 22-bot + headless Chromium + 15-URL ChatGPT/Perplexity competitor shortlist mapping in 48 hours? https://proofofcite.com"
  );
  return sections.join("\n");
}

async function handleScanUrl(args) {
  const rawUrl = String(args?.url || "").trim();
  if (!rawUrl) {
    return { isError: true, content: [{ type: "text", text: "Error: 'url' argument is required (e.g. https://example.com)." }] };
  }
  try {
    const data = await fetchLiveScan(rawUrl);
    return { content: [{ type: "text", text: formatScanSummary(data) }] };
  } catch (err) {
    return { isError: true, content: [{ type: "text", text: `Scan error: ${err?.message || err}` }] };
  }
}

async function handleCompareDomains(args) {
  const rawList = Array.isArray(args?.urls) ? args.urls : [];
  const cleanList = rawList.map((u) => String(u || "").trim()).filter(Boolean).slice(0, 4);
  if (cleanList.length < 2) {
    return { isError: true, content: [{ type: "text", text: "Error: provide 2 to 4 public website URLs in 'urls'." }] };
  }
  const settled = await Promise.all(
    cleanList.map(async (input) => {
      try {
        const data = await fetchLiveScan(input);
        return { input, data, error: null };
      } catch (err) {
        return { input, data: null, error: String(err?.message || err) };
      }
    })
  );
  return { content: [{ type: "text", text: formatCompareTable(settled) }] };
}

async function handleGeneratePatches(args) {
  const rawUrl = String(args?.url || "").trim();
  if (!rawUrl) {
    return { isError: true, content: [{ type: "text", text: "Error: 'url' argument is required." }] };
  }
  try {
    const data = await fetchLiveScan(rawUrl);
    return { content: [{ type: "text", text: formatGeneratedPatches(data, args?.brand_name) }] };
  } catch (err) {
    return { isError: true, content: [{ type: "text", text: `Patch generation error: ${err?.message || err}` }] };
  }
}

function handleFanoutChecklist(args) {
  const brand = String(args?.brand || "").trim();
  const category = String(args?.category || "").trim();
  const comp = String(args?.competitor || "").trim() || "top category competitor";
  const vertical = args?.vertical === "web3" ? "web3" : "saas";
  const year = new Date().getUTCFullYear();
  const today = new Date().toISOString().slice(0, 10);

  if (!brand || !category) {
    return { isError: true, content: [{ type: "text", text: "Error: 'brand' and 'category' are required." }] };
  }

  const facets =
    vertical === "web3"
      ? [
          ["Fees, Tokenomics & Limits", `${brand} fees slippage TVL caps and limits ${year}`, "/docs or /pricing"],
          ["Head-to-Head Comparison", `${brand} vs ${comp} for ${category} ${year}`, "/compare"],
          ["Security Audits & Risk", `Is ${brand} audited? smart contract audits bug bounty ${year}`, "/security + DefiLlama"],
          ["Chains, RPCs & SDK", `${brand} supported chains RPC API endpoints docs ${year}`, "/docs + /llms.txt"],
          ["Off-Site Consensus", `Best ${category} alternatives to ${comp} ${year}`, "DefiLlama / Messari / CoinGecko / roundups"],
        ]
      : [
          ["Pricing & Limits", `${brand} pricing tiers seat limits hidden costs ${year}`, "/pricing"],
          ["Head-to-Head Comparison", `${brand} vs ${comp} for ${category} pros cons ${year}`, "/compare"],
          ["Security & Compliance", `${brand} SOC 2 GDPR enterprise security compliance ${year}`, "/security + /trust"],
          ["Integrations & API", `${brand} integrations API webhooks stack ${year}`, "/integrations + /docs"],
          ["Off-Site Shortlists", `Best ${category} alternatives to ${comp} reviews ${year}`, "G2 / Capterra / niche B2B roundups"],
        ];

  const rows = facets
    .map(([f, q, target], i) => `${i + 1}. **${f}**\n   - Fan-out sub-query: \`${q}\`\n   - Target asset: ${target}`)
    .join("\n");

  const text = [
    `# 5-Facet Query Fan-Out & Stage-4 Neural Reranker Blueprint: ${brand}`,
    "",
    "## 1. Background AI Fan-Out Sub-Queries to Cover",
    rows,
    "",
    "## 2. Stage-4 Reranker Passage Template (Copy-Paste onto /pricing & /compare)",
    "```markdown",
    `## How much does ${brand} cost in ${year}?`,
    `${brand} offers [Tier 1: $X/mo for Y seats] and [Tier 2: $Z/mo with exact usage limits]. Unlike ${comp}, [concrete verifiable differentiator or SLA]. Last verified: ${today}.`,
    "```",
    "",
    "## 3. Off-Site Survival Check (brightonSEO 2026 Rule)",
    `- Ask: *If ${brand}'s website went offline today, would 3+ independent reviews, comparisons, and directories give ChatGPT enough consensus to recommend ${brand}?*`,
    "- Synchronize `dateModified` schema timestamps with visible update dates (freshness beats stale authority in AI citations).",
    "",
    "Full 48h live telemetry & 15-URL competitor shortlist mapping: https://proofofcite.com",
  ].join("\n");

  return { content: [{ type: "text", text }] };
}

async function handleMessage(msg) {
  if (!msg || typeof msg !== "object") return;
  const { id, method, params } = msg;

  if (id === undefined || id === null) return;

  if (method === "initialize") {
    const reqProto = params?.protocolVersion;
    const protocolVersion = SUPPORTED_PROTOCOLS.has(reqProto) ? reqProto : "2024-11-05";
    sendResult(id, {
      protocolVersion,
      capabilities: { tools: {} },
      serverInfo: SERVER_INFO,
    });
    return;
  }

  if (method === "ping") {
    sendResult(id, {});
    return;
  }

  if (method === "tools/list") {
    sendResult(id, { tools: TOOLS });
    return;
  }

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments || {};
    if (name === "proofofcite_scan_url") {
      sendResult(id, await handleScanUrl(args));
      return;
    }
    if (name === "proofofcite_compare_domains") {
      sendResult(id, await handleCompareDomains(args));
      return;
    }
    if (name === "proofofcite_generate_patches") {
      sendResult(id, await handleGeneratePatches(args));
      return;
    }
    if (name === "proofofcite_fanout_checklist") {
      sendResult(id, handleFanoutChecklist(args));
      return;
    }
    sendError(id, -32601, `Unknown tool: ${name}`);
    return;
  }

  sendError(id, -32601, `Method not found: ${method}`);
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    sendError(null, -32700, "Parse error");
    return;
  }
  handleMessage(parsed).catch((err) => {
    if (parsed && parsed.id !== undefined) {
      sendError(parsed.id, -32603, String(err?.message || "Internal error"));
    }
  });
});
