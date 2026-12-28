# Preview an x402 MCP price without a wallet

[Copy a Coinbase Wallet MCP prompt](wallet-mcp.md) or generate one offline with your own public query.

Run one live quote with the official [x402 MCP client](https://github.com/x402-foundation/x402/blob/main/specs/transports-v2/mcp.md). This example has no signer and disables automatic payments. I operate the four services and earn USDC from successful paid calls. Quotes are free.

## Choose a free example

| What do you want to check? | Preview in a browser | Unsigned price check from this directory |
|---|---|---|
| Did a release fix a broken link? | [Compare two sample reports](https://mcp-site-audit.qdtns53.workers.dev/link-check-ci/?via=github#repair-example) | `node quote.mjs audit_links_and_schema` |
| Do multiple pages declare the same canonical URL? | [View a client report](https://mcp-site-audit.qdtns53.workers.dev/agency/?via=github#sample) | `node quote.mjs audit_portfolio` |
| Which domain names should I check? | [Preview 12 suggestions](https://mcp-domain-intel.qdtns53.workers.dev/company?via=github) or [check one .com](https://mcp-domain-intel.qdtns53.workers.dev/com?via=github) | `node quote.mjs check_company_domains` |

## Get an unsigned quote

Use Node.js 22 or newer. Run the setup once in this directory, then choose one command from the table. For example, to check the price of a single page, run

```sh
npm ci --ignore-scripts
node quote.mjs
node quote.mjs audit_links_and_schema
```

The first Node command lists eleven tools offline. The second sends a fixed public example and displays the current recipient and quoted price. It expects 0.01 USDC on Base. The script stops on a mismatch. It checks the recipient against the same service's public card, which cannot independently prove ownership.

| Task | Example tool | Price per call | MCP URL |
|---|---|---:|---|
| Check links and JSON-LD on one page | audit_links_and_schema | 0.01 USDC | https://mcp-site-audit.qdtns53.workers.dev/mcp |
| Compare 2–5 pages | audit_portfolio | 0.50 USDC | https://mcp-site-audit.qdtns53.workers.dev/mcp |
| Check 12 domain candidates | check_company_domains | 0.05 USDC | https://mcp-domain-intel.qdtns53.workers.dev/mcp |
| Review one domain's registration | get_domain_profile | 0.01 USDC | https://mcp-domain-intel.qdtns53.workers.dev/mcp |
| Find official filings | get_company_filings | 0.02 USDC | https://mcp-company-intel.qdtns53.workers.dev/mcp |
| Check one package | audit_package_health | 0.01 USDC | https://mcp-oss-audit.qdtns53.workers.dev/mcp |
| Review a site's AI readiness | audit_site_ai_readiness | 0.02 USDC | https://mcp-site-audit.qdtns53.workers.dev/mcp |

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
