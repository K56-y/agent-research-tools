# Preview an x402 MCP price without a wallet

[Copy a Coinbase Wallet MCP prompt](wallet-mcp.md) or generate one offline with your own public query.

Run one live quote with the official [x402 MCP client](https://github.com/x402-foundation/x402/blob/main/specs/transports-v2/mcp.md). No wallet, key or signature is needed. This tool never signs or pays. I operate the four services and earn USDC from successful paid calls. Quotes are free.

## Quote your own public target

Use Node.js 22 or newer. From this directory, preview the exact destination and arguments offline. Replace the example with a public page you manage.

```sh
node quote.mjs audit_links_and_schema --target https://example.org/docs/ --preview --json
```

Check `endpoint`, `params.name` and `params.arguments` before sending. The preview uses the local price list and reports `quote: null`. To request a live quote, install the pinned dependencies once and omit `--preview`.

```sh
npm ci --ignore-scripts
node quote.mjs audit_links_and_schema --target https://example.org/docs/ --json
```

The service receives the target once in an unsigned MCP tool call. The script never fetches that page directly. Check public inputs yourself. A syntactically valid hostname may still resolve privately. Keep confidential company names, private package names, personal data, and secret paths out of commands, shell history and logs.

| Tool | Public input after the tool name | Base USDC |
|---|---|---:|
| `audit_links_and_schema` | `--target https://example.org/docs/` | 0.01 |
| `audit_site_ai_readiness` | `--target https://example.org/` | 0.02 |
| `audit_portfolio` | `--target https://example.org/ --target https://example.org/pricing` | 0.50 |
| `get_domain_profile` | `--target example.org` | 0.01 |
| `audit_domain_security` | `--target example.org` | 0.02 |
| `check_domain_renewals` | `--target example.org --target example.net` | 0.05 |
| `check_company_domains` | `--target "North Pine"` | 0.05 |
| `get_company_filings` | `--target MSFT` | 0.02 |
| `get_us_financial_summary` | `--target NVDA` | 0.03 |
| `audit_package_health` | `--target npm:lodash@4.17.20` | 0.01 |
| `audit_dependencies_batch` | `--target npm:lodash@4.17.20 --target pypi:requests@2.19.0` | 0.02 |

Use literal HTTPS page URLs with ordinary ASCII paths. Omit logins, ports, queries, fragments and encoded paths. For a portfolio, repeat `--target` for 2–5 distinct pages on one origin, up to 300 characters each. Renewals accept 2–10 distinct bare domains. Company names use 2–40 English letters, digits or spaces. US tickers use 1–5 letters. Package inputs use unscoped npm or PyPI names and exact numeric versions, up to 50 per batch. Invalid input stops locally. Omitting `--target` selects the original fixed sample.

## Use the JSON in an existing client

`--json` emits one JSON object on success and nothing on failure. Check the exit status first. `endpoint` is the Streamable HTTP server and `params` contains the exact MCP `tools/call` name and arguments. A client can display these fields for review without making another call. Always leave automatic payment disabled.

- `sample` identifies built-in examples. `paid` is always false. `USDC` is a decimal string.
- A live `quote` contains the resource, x402 version, scheme, network, asset contract, atomic amount, recipient and timeout. For example, `"10000"` atomic units equal 0.01 USDC.
- The client checks the public card and tool listing before sending the target. It requires a single exact Base mainnet USDC offer. HTTPS resources must match the full MCP endpoint and Bazaar tool identity. Legacy `x402://TOOL_NAME` resources must match the requested tool exactly. Redirects stop the request.
- The card and quote come from the same operator. Verify ownership independently. A quote covers a tool price and does not cryptographically bind the supplied arguments. Keep the reviewed arguments with the quote. Any purchase requires a fresh quote and separate approval.

Run `node --test quotes.test.mjs` after installation for the offline tests. They replace network requests with local responses.

## Choose a free example

| What do you want to check? | Preview in a browser | Unsigned price check from this directory |
|---|---|---|
| Did a release fix a broken link? | [Compare two sample reports](https://mcp-site-audit.qdtns53.workers.dev/link-check-ci/?via=github#repair-example) | `node quote.mjs audit_links_and_schema` |
| Do multiple pages declare the same canonical URL? | [View a client report](https://mcp-site-audit.qdtns53.workers.dev/agency/?via=github#sample) | `node quote.mjs audit_portfolio` |
| Which domain names should I check? | [Preview 12 suggestions](https://mcp-domain-intel.qdtns53.workers.dev/company?via=github) or [check one .com](https://mcp-domain-intel.qdtns53.workers.dev/com?via=github) | `node quote.mjs check_company_domains` |

## Get an unsigned quote

After setup, list all eleven tools offline and request one fixed example.

```sh
node quote.mjs
node quote.mjs audit_links_and_schema
```

The second command sends a fixed public example and displays the current recipient and quoted price. It expects 0.01 USDC on Base.

## Verify a repair

[See the client handoff](https://mcp-site-audit.qdtns53.workers.dev/client-link-report/?via=github#repair-example). A live check tests up to 40 links on one public page. For confirmed 404 or 410 responses, use estimated HTML line numbers to locate the link. Review unreachable targets separately. Save the original JSON before making a change. A second live check costs another 0.01 USDC, so two checks total 0.02 USDC. Comparing the two saved reports locally is free.

## Compare pages before handoff

Run `node quote.mjs audit_portfolio` for a price only. The demonstration uses `example.com` and a fictional `/pricing` page. **Never pay for these sample inputs.** For a real comparison, replace both with working public pages you manage. Choose 2–5 distinct pages on the same origin to check for repeated titles and canonical URLs. A shared canonical can be intentional. Verify the preferred URL before changing it.

The 0.50 USDC batch covers page metadata and crawler rules. For broken links, use the single-page check above. Review the complete URL list and obtain a fresh quote before requesting approval.

## Inspect the HTTP APIs with AgentCash

Use [AgentCash discovery](https://agentcash.dev/docs/tools/discover-api-endpoints) to see individual paths, prices and example queries. Choose one origin. The discovery commands below read the published specifications without signing or buying a report.

```sh
npx agentcash@0.17.1 discover https://mcp-domain-intel.qdtns53.workers.dev --include-guidance
npx agentcash@0.17.1 discover https://mcp-company-intel.qdtns53.workers.dev --include-guidance
npx agentcash@0.17.1 discover https://mcp-oss-audit.qdtns53.workers.dev --include-guidance
npx agentcash@0.17.1 discover https://mcp-site-audit.qdtns53.workers.dev --include-guidance
```

For example, compare the free domain ideas endpoint with the 0.05 USDC availability check. The free route suggests names. The paid route checks twelve candidates and returns any standard registration and renewal prices. It does not buy a domain. Always confirm the live price before calling a paid endpoint. AgentCash fetch can pay automatically.

## Request a report

For a paid result, use a separate x402-compatible MCP client with automatic payments disabled. Review the actual public inputs, fresh quote, Base USDC amount and recipient. Require explicit approval for each request before signing. The tool accepts a v2 payment object or a Cloudflare Agents Base64 string. If a response is lost, check the transaction status before retrying. Keep wallet credentials out of this project.

## Bulk domain expiry

Run `node quote.mjs check_domain_renewals` here to check the price without paying. A live lookup costs 0.05 USDC on Base for 2–10 distinct registered domains. For 2–4 names, separate 0.01 USDC profiles cost less. Use only names you manage.

[Try a free calendar and CSV example](https://mcp-domain-intel.qdtns53.workers.dev/renewals?via=docs#expiry-export) before buying. If you already have a successful API response, save the report object containing `tool` and `items` as JSON and open it in the converter. It runs locally. The calendar requests a reminder 30 days ahead of registry expiry. Verify alerts after importing and confirm billing dates with your registrar.
