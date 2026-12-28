// One allowlist for the MCP client and the offline Wallet MCP prompt generator.
// Prices are integer micro-USDC. No server URL or arbitrary JSON comes from argv.
export const network = "eip155:8453";
export const asset = "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913";

function requireInput(ok) {
  if (!ok) throw new Error("Invalid public target");
}

export function domain(value) {
  requireInput(/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(value));
  requireInput(!/\.(?:localhost|localdomain|local|internal|intranet|corp|lan|home|private|arpa|onion|test|invalid|example|alt)$/i.test(value));
  requireInput(!/(?:^|\.)(?:nip\.io|sslip\.io|localtest\.me|lvh\.me|localhost\.direct)$/i.test(value));
  return new URL("https://" + value).hostname;
}

function page(value) {
  // Check the literal path before URL normalization can hide traversal or credentials.
  requireInput(value.length <= 1024 && value.startsWith("https://"));
  const [host, ...parts] = value.slice(8).split("/");
  domain(host);
  if (parts.at(-1) === "") parts.pop();
  requireInput(parts.every(part => /^[a-z0-9_~-][a-z0-9._~-]*$/i.test(part)));
  return value;
}

function portfolio(values) {
  const pages = values.map(value => new URL(page(value)));
  requireInput(pages.every(p => p.origin === pages[0].origin && p.href.length <= 300));
  requireInput(new Set(pages.map(p => p.href)).size === pages.length);
  return { urls: values.join("|") };
}

function renewals(values) {
  const domains = values.map(domain);
  requireInput(new Set(domains).size === domains.length);
  return { domains: domains.join(",") };
}

function company(value) {
  requireInput(/^[a-z0-9][a-z0-9 ]{1,39}$/i.test(value));
  const label = value.replace(/\s+(?:co\s*ltd|incorporated|corporation|limited|ltd|llc|corp|inc|gmbh)$/i, "").replaceAll(" ", "");
  requireInput(label.length >= 2 && /[a-z]/i.test(label));
  return { company: value };
}

function ticker(value) {
  requireInput(/^[a-z]{1,5}$/i.test(value));
  return value;
}

function packageRef(value) {
  const match = /^(npm|pypi):([a-z0-9][a-z0-9._-]{0,63})@([0-9]+(?:\.[0-9]+){1,3})$/i.exec(value);
  requireInput(match && match[3].length <= 64);
  if (match[1].toLowerCase() === "pypi") requireInput(/[a-z0-9]$/i.test(match[2]));
  return { ecosystem: match[1].toLowerCase(), name: match[2], version: match[3] };
}

function single(makeArgs) {
  return values => makeArgs(values[0]);
}

const packageExample = "npm:lodash@4.17.20";
const domainArgs = single(v => ({ domain: domain(v) }));
const pageArgs = single(v => ({ url: page(v) }));
export const tools = new Map([
  ["get_domain_profile", ["domain-intel", 10000, ["example.com"], domainArgs]],
  ["audit_domain_security", ["domain-intel", 20000, ["example.com"], domainArgs]],
  ["check_domain_renewals", ["domain-intel", 50000, ["example.com", "example.net"], renewals, 2, 10]],
  ["check_company_domains", ["domain-intel", 50000, ["North Pine"], single(company)]],
  ["get_company_filings", ["company-intel", 20000, ["AAPL"], single(v => ({ q: ticker(v), market: "us" }))]],
  ["get_us_financial_summary", ["company-intel", 30000, ["AAPL"], single(v => ({ q: ticker(v) }))]],
  ["audit_package_health", ["oss-audit", 10000, [packageExample], single(packageRef)]],
  ["audit_dependencies_batch", ["oss-audit", 20000, [packageExample, "pypi:requests@2.19.0"], values => ({ packages: values.map(packageRef) }), 1, 50]],
  ["audit_site_ai_readiness", ["site-audit", 20000, ["https://example.com"], pageArgs]],
  ["audit_links_and_schema", ["site-audit", 10000, ["https://example.com"], pageArgs]],
  ["audit_portfolio", ["site-audit", 500000, ["https://example.com/", "https://example.com/pricing"], portfolio, 2, 5]]
]);

export function plan(name, targets) {
  requireInput(tools.has(name));
  const [service, units, examples, makeArgs, min = 1, max = 1] = tools.get(name);
  const values = targets ?? examples;
  requireInput(values.length >= min && values.length <= max);
  requireInput(values.every(v => v && v.trim() === v && !/[\x00-\x1f\x7f]/.test(v)));
  return {
    endpoint: "https://mcp-" + service + ".qdtns53.workers.dev/mcp",
    params: { name, arguments: makeArgs(values) },
    sample: targets === undefined, units
  };
}
