import { inspect, parseArgs } from "node:util";
import { pathToFileURL } from "node:url";
import { asset, network, plan, tools } from "./catalog.mjs";

const validAddress = value => typeof value === "string" && /^0x[0-9a-f]{40}$/i.test(value) && !/^0x0+$/i.test(value);
class QuoteError extends Error {}

function check(ok, label) {
  if (!ok) throw new QuoteError("Rejected " + label + ". No payment was made.");
}

// The MCP transport can follow same-origin redirects. Reject them here before
// the transport sees a Location header, including on the first handshake.
function pinnedFetch(endpoint) {
  return async (input, init = {}) => {
    check(String(input) === endpoint, "request destination");
    const headers = new Headers(init.headers);
    for (const key of ["authorization", "cookie", "payment-signature", "x-payment"]) {
      check(!headers.has(key), "unexpected credentials");
    }
    const deadline = AbortSignal.timeout(15000);
    const response = await fetch(input, {
      ...init, credentials: "omit", redirect: "error",
      signal: init.signal ? AbortSignal.any([init.signal, deadline]) : deadline
    });
    check(!response.redirected && (!response.url || response.url === endpoint) &&
      !(response.status >= 300 && response.status < 400), "redirect or unexpected response URL");
    return response;
  };
}

function listing(tools, name) {
  const matches = tools?.filter(tool => tool.name === name);
  check(matches?.length === 1, "tool listing");
  return matches[0];
}

async function checkCard({ endpoint, params, units }) {
  const url = new URL("/.well-known/mcp.json", endpoint).href;
  const response = await pinnedFetch(url)(url);
  check(response.ok, "service card response");
  const card = await response.json();
  const payment = card.payment;
  check(card.transport?.url === endpoint && card.transport.type === "streamable-http", "card endpoint");
  check(payment?.protocol === "x402" && payment.x402Version === 2 && payment.scheme === "exact" &&
    payment.currency === "USDC" && payment.network === network && payment.asset?.toLowerCase() === asset &&
    validAddress(payment.payTo), "card payment terms");
  const price = listing(card.tools, params.name).price;
  check(price?.free === false && price.currency === "USDC" && price.amount === units / 1e6 &&
    (price.network === undefined || price.network === network), "card price");
  return payment.payTo.toLowerCase();
}

function verifyQuote(quote, { endpoint, params, units }, recipient) {
  check(quote?.x402Version === 2 && (!quote.error || quote.error === "PAYMENT_REQUIRED") &&
    quote.accepts?.length === 1, "missing or ambiguous x402 offer");
  const resource = quote.resource?.url;
  const bazaar = quote.extensions?.bazaar;
  const input = bazaar?.info?.input;
  check(resource === endpoint || resource === "x402://" + params.name, "quote resource");
  if (resource === endpoint || bazaar !== undefined) {
    check(input?.type === "mcp" && input.transport === "streamable-http" &&
      input.toolName === params.name, "Bazaar tool identity");
  }
  const offer = quote.accepts[0];
  check(offer.scheme === "exact" && offer.network === network &&
    offer.asset?.toLowerCase() === asset && offer.amount === String(units), "asset, network or amount");
  check(validAddress(offer.payTo) && offer.payTo.toLowerCase() === recipient, "payment recipient");
  check(Number.isSafeInteger(offer.maxTimeoutSeconds) && offer.maxTimeoutSeconds > 0, "offer timeout");
  const extra = offer.extra ?? {};
  check([quote, offer, extra].every(v => v.currency === undefined || v.currency === "USDC") &&
    [undefined, "USD Coin", "USDC"].includes(extra.name) &&
    [undefined, "USDC"].includes(extra.symbol) &&
    [undefined, 6].includes(extra.decimals), "currency metadata");
  // No raw descriptions, extension examples, server instructions or payment payloads.
  return {
    x402Version: 2, resource, scheme: "exact", network, asset, amount: offer.amount,
    payTo: offer.payTo, maxTimeoutSeconds: offer.maxTimeoutSeconds
  };
}

async function probe(request) {
  const { endpoint, params, units } = request;
  const recipient = await checkCard(request);
  const { Client } = await import("@modelcontextprotocol/sdk/client/index.js");
  const { StreamableHTTPClientTransport } = await import("@modelcontextprotocol/sdk/client/streamableHttp.js");
  const { x402MCPClient, x402Client } = await import("@x402/mcp");
  const client = new Client({ name: "research-tool-quotes", version: "1.0.0" });
  const transport = new StreamableHTTPClientTransport(new URL(endpoint), {
    fetch: pinnedFetch(endpoint),
    requestInit: { headers: request.sample ? { "X-Intel-Test": "1" } : {} }
  });
  try {
    await client.connect(transport);
    const meta = listing((await client.listTools()).tools, params.name)._meta;
    check(meta?.["agents-x402/paymentRequired"] === true &&
      meta["agents-x402/priceUSD"] === units / 1e6, "MCP tool price");
    // Different clients read different representations. Reject conflicts before
    // the SDK chooses one representation and strips unknown currency fields.
    let observed;
    const unsigned = { async callTool(params) {
      const result = await client.callTool(params);
      const variants = [result.structuredContent, result._meta?.["x402/error"]];
      const text = result.content?.[0]?.text;
      if (typeof text === "string" && text.trimStart().startsWith("{")) variants.push(JSON.parse(text));
      for (const value of variants) {
        if (value === undefined) continue;
        const terms = JSON.stringify(verifyQuote(value, request, recipient));
        check(!observed || observed === terms, "conflicting challenge copies");
        observed = terms;
      }
      return result;
    } };
    const sdk = new x402MCPClient(unsigned, new x402Client(), {
      autoPayment: false, onPaymentRequested: async () => false
    });
    const quote = await sdk.getToolPaymentRequirements(params.name, params.arguments);
    return verifyQuote(quote, request, recipient);
  } finally {
    await client.close();
  }
}

function batchNotice(sample = false) {
  const price = name => (tools.get(name)[1] / 1e6).toFixed(2) + " USDC";
  const example = sample ? "Public example (" + tools.get("audit_dependencies_batch")[2].join(", ") + "). Never pay for this example.\n" : "";
  return example + "For one version, audit_package_health costs " + price("audit_package_health") +
    " and uses a different report format. An audit_dependencies_batch report costs " +
    price("audit_dependencies_batch") + " total, even for partial results. " +
    "Quotes are free. Each purchase requires explicit approval.";
}

export async function main(args) {
  if (!args.length) {
    console.log("Choose one example with node quote.mjs TOOL_NAME");
    for (const [name, [, units]] of tools) console.log(name, units / 1e6, "USDC");
    console.log(batchNotice());
    return;
  }
  let request, flags;
  try {
    const parsed = parseArgs({ args, allowPositionals: true, options: {
      target: { type: "string", multiple: true }, json: { type: "boolean" }, preview: { type: "boolean" }
    } });
    if (parsed.positionals.length !== 1) throw Error();
    flags = parsed.values;
    request = plan(parsed.positionals[0], flags.target);
  } catch {
    throw new QuoteError("Invalid tool or public target. See README.md for node quote.mjs TOOL_NAME [--target VALUE] [--preview] [--json]. Nothing sent.");
  }
  const { endpoint, params, sample, units } = request;
  const quote = flags.preview ? null : await probe(request);
  const result = { endpoint, params, sample, paid: false, USDC: (units / 1e6).toFixed(2), quote };
  if (flags.json) console.log(JSON.stringify(result));
  // Show every validated target. Node's default depth collapses a batch into [Object].
  else console.log(inspect({
    name: params.name, base: new URL(endpoint).origin, args: params.arguments,
    USDC: units / 1e6, network: "Base", recipient: quote?.payTo ?? "Offline preview only",
    sample, paid: false
  }, { depth: null, maxArrayLength: null, maxStringLength: null, colors: false }));
  if (!flags.json && params.name === "audit_dependencies_batch") console.log(batchNotice(sample));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch(error => {
    // Never echo argv, raw service errors or response bodies to the terminal.
    console.error(error instanceof QuoteError ? error.message :
      "No verified quote. Check the service card, exact tool, Base USDC terms and connection. No payment was made.");
    process.exitCode = 1;
  });
}
