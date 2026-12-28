import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { x402MCPClient, x402Client } from "@x402/mcp";
import assert from "node:assert/strict";

const pkg = { ecosystem: "npm", name: "lodash", version: "4.17.20" };
const options = new Map([
  ["get_domain_profile", ["domain-intel", { domain: "example.com" }, 10000]],
  ["audit_domain_security", ["domain-intel", { domain: "example.com" }, 20000]],
  ["check_domain_renewals", ["domain-intel", { domains: "example.com,example.net" }, 50000]],
  ["check_company_domains", ["domain-intel", { company: "North Pine" }, 50000]],
  ["get_company_filings", ["company-intel", { q: "AAPL", market: "us" }, 20000]],
  ["get_us_financial_summary", ["company-intel", { q: "AAPL" }, 30000]],
  ["audit_package_health", ["oss-audit", pkg, 10000]],
  ["audit_dependencies_batch", ["oss-audit", { packages: [pkg] }, 20000]],
  ["audit_site_ai_readiness", ["site-audit", { url: "https://example.com" }, 20000]],
  ["audit_links_and_schema", ["site-audit", { url: "https://example.com" }, 10000]],
  // Synthetic paths for a quote only. A live report needs working pages.
  ["audit_portfolio", ["site-audit", { urls: "https://example.com/|https://example.com/pricing" }, 500000]]
]);

const name = process.argv[2];
if (!options.has(name)) {
  console.log("Choose one example with node quote.mjs TOOL_NAME");
  for (const [key, [, , units]] of options) console.log(key, units / 1e6, "USDC");
  process.exit(name ? 1 : 0);
}
const [service, args, units] = options.get(name);
const base = "https://mcp-" + service + ".qdtns53.workers.dev";
const client = new Client({ name: "research-tool-quotes", version: "1.0.0" });
const transport = new StreamableHTTPClientTransport(new URL(base + "/mcp"), {
  requestInit: { headers: { "X-Intel-Test": "1" } }
});
await client.connect(transport);
try {
  const sdk = new x402MCPClient(client, new x402Client(), {
    autoPayment: false, onPaymentRequested: async () => false
  });
  const card = await (await fetch(base + "/.well-known/mcp.json")).json();
  const { tools } = await client.listTools();
  const tool = tools.find(t => t.name === name);
  assert.equal(tool?._meta?.["agents-x402/paymentRequired"], true);
  assert.equal(Math.round(tool._meta["agents-x402/priceUSD"] * 1e6), units);
  // The probe calls the tool once. Use only the fixed public examples above.
  const quote = await sdk.getToolPaymentRequirements(name, args);
  assert.equal(quote?.x402Version, 2);
  const offer = quote.accepts[0];
  assert.equal(offer.scheme, "exact");
  assert.equal(offer.network, "eip155:8453");
  assert.equal(offer.asset.toLowerCase(), "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913");
  assert.equal(offer.amount, String(units));
  assert.match(offer.payTo, /^0x[0-9a-f]{40}$/i);
  assert.equal(offer.payTo.toLowerCase(), card.payment.payTo.toLowerCase());
  console.log({ name, base, args, USDC: units / 1e6, network: "Base", recipient: offer.payTo, paid: false });
} finally {
  await client.close();
}
