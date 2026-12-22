#!/usr/bin/env node
/**
 * ProofOfCite MCP Server (Zero-Dependency Stdio JSON-RPC 2.0)
 *
 * Exposes live AI Search Visibility & Technical GEO diagnostics directly inside
 * Claude Code, Cursor, Antigravity, and any MCP-compatible coding agent.
 *
 * Tools:
 *   1. proofofcite_scan_url         - Live probe via https://proofofcite.com/api/scan
 *                                     (6 AI crawlers, WAF 403, HTTP 402 Pay Per Crawl,
 *                                     Wire-Level HTML Truncation, Accept: text/markdown,
 *                                     raw HTML words, JSON-LD, /llms.txt DNS & sitemap)
 *   2. proofofcite_fanout_checklist - Generate 5-facet Query Fan-Out sub-queries &
 *                                     Stage-4 Neural Reranker passage audit checklist
 *
 * Usage:
 *   node mcp/proofofcite-mcp.mjs
 */

import readline from "node:readline";

const SERVER_INFO = {
  name: "proofofcite-mcp",
  version: "1.0.0",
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
      "Runs over stdio JSON-RPC 2.0 (no API key or login required).",
      "Tools: proofofcite_scan_url, proofofcite_fanout_checklist",
      "",
      "Claude Code:  claude mcp add proofofcite -- npx -y proofofcite-mcp",
      "Docs:         https://proofofcite.com",
    ].join("\n") + "\n"
  );
  process.exit(0);
}

const PROTOCOL_VERSION = "2024-11-05";
const API_BASE = (process.env.PROOFOFCITE_API_BASE || "https://proofofcite.com").replace(/\/+$/, "");

const TOOLS = [
  {
    name: "proofofcite_scan_url",
    description:
      "Run a live AI Search Visibility & Technical GEO crawl probe on any public website URL. Checks 6 AI crawlers (OAI-SearchBot, GPTBot, Claude-SearchBot, ClaudeBot, PerplexityBot, Googlebot), RFC 9309 robots.txt, Cloudflare WAF 403 scope, HTTP 402 Pay Per Crawl, wire-level HTML truncation, Cloudflare Markdown for Agents (Accept: text/markdown & x-markdown-tokens), raw non-JS HTML word count, JSON-LD schemas, /llms.txt DNS links, and /sitemap.xml.",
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
    name: "proofofcite_fanout_checklist",
    description:
      "Generate a 5-facet Query Fan-Out sub-query matrix and Stage-4 Neural Reranker passage checklist for ChatGPT Search, Perplexity, and Google AI Mode.",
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

async function handleScanUrl(args) {
  const rawUrl = String(args?.url || "").trim();
  if (!rawUrl) {
    return {
      isError: true,
      content: [{ type: "text", text: "Error: 'url' argument is required (e.g. https://example.com)." }],
    };
  }
  const endpoint = `${API_BASE}/api/scan?url=${encodeURIComponent(rawUrl)}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const resp = await fetch(endpoint, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "User-Agent": "ProofOfCiteMCP/1.0 (+https://proofofcite.com)",
      },
      signal: ctrl.signal,
    });
    const bodyText = await resp.text();
    let data;
    try {
      data = JSON.parse(bodyText);
    } catch {
      return {
        isError: true,
        content: [{ type: "text", text: `Error: Non-JSON response (HTTP ${resp.status}) from ${endpoint}` }],
      };
    }
    if (!resp.ok || data.error) {
      return {
        isError: true,
        content: [{ type: "text", text: `Scan failed (HTTP ${resp.status}): ${data.error || bodyText.slice(0, 200)}` }],
      };
    }
    return {
      content: [{ type: "text", text: formatScanSummary(data) }],
    };
  } catch (err) {
    return {
      isError: true,
      content: [{ type: "text", text: `Network error calling ProofOfCite API: ${err?.message || err}` }],
    };
  } finally {
    clearTimeout(timer);
  }
}

function handleFanoutChecklist(args) {
  const brand = String(args?.brand || "").trim();
  const category = String(args?.category || "").trim();
  const comp = String(args?.competitor || "").trim() || "top category competitor";
  const vertical = args?.vertical === "web3" ? "web3" : "saas";
  const year = new Date().getUTCFullYear();

  if (!brand || !category) {
    return {
      isError: true,
      content: [{ type: "text", text: "Error: 'brand' and 'category' are required." }],
    };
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
    `# 5-Facet Query Fan-Out & Stage-4 Neural Reranker Checklist: ${brand}`,
    "",
    "## Background AI Fan-Out Sub-Queries to Cover",
    rows,
    "",
    "## Stage-4 Reranker Passage Rules (Win Chunk-Level Scoring)",
    "- Place a self-contained 40-60 word direct factual answer immediately beneath every H2 question heading.",
    "- Include concrete numbers, pricing caps, SLAs, or verifiable comparison tables (zero generic marketing filler).",
    "- Keep `dateModified` synchronized with visible update dates (freshness outweighs stale domain authority in AI citations).",
    "- Run the Off-Site Survival Check: if your domain went offline today, would 3+ independent third-party publications still validate you?",
    "",
    "Full 48h live telemetry & 15-URL competitor shortlist mapping: https://proofofcite.com",
  ].join("\n");

  return { content: [{ type: "text", text }] };
}

async function handleMessage(msg) {
  if (!msg || typeof msg !== "object") return;
  const { id, method, params } = msg;

  // Notifications have no id
  if (id === undefined || id === null) {
    return;
  }

  if (method === "initialize") {
    sendResult(id, {
      protocolVersion: PROTOCOL_VERSION,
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
