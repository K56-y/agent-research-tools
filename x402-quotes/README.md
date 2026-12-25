# Preview an x402 MCP price without a wallet

[Use six ready-to-copy Coinbase Wallet MCP prompts](wallet-mcp.md) or generate one offline with your own public query.

Run one live quote with the official [x402 MCP client](https://github.com/x402-foundation/x402/blob/main/specs/transports-v2/mcp.md). This example has no signer and disables automatic payments. I operate the four services and earn USDC from successful paid calls. Quotes are free.

From this directory with Node.js 22 or newer:

```sh
npm ci --ignore-scripts
node quote.mjs
node quote.mjs get_domain_profile
```

The first Node command lists ten tools offline. The second sends a public example domain and displays the current recipient and quoted price. It expects 0.01 USDC on Base. The script stops on a mismatch. It checks the recipient against the same service's public card, which cannot independently prove ownership.

| Task | Example tool | Price per call | MCP URL |
|---|---|---:|---|
| Review one domain's registration | get_domain_profile | 0.01 USDC | https://mcp-domain-intel.qdtns53.workers.dev/mcp |
| Find official filings | get_company_filings | 0.02 USDC | https://mcp-company-intel.qdtns53.workers.dev/mcp |
| Check one package | audit_package_health | 0.01 USDC | https://mcp-oss-audit.qdtns53.workers.dev/mcp |
| Review a site's AI readiness | audit_site_ai_readiness | 0.02 USDC | https://mcp-site-audit.qdtns53.workers.dev/mcp |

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

For a paid result, use your own x402-compatible MCP client with the matching URL. Review the tool arguments, fresh quote and recipient. Require explicit approval before signing. The tool accepts a v2 payment object or a Cloudflare Agents Base64 string. If a response is lost, check the transaction status before retrying. Keep wallet credentials out of this project.

## Bulk domain expiry

Run `node quote.mjs check_domain_renewals` here to check the price without paying. A live lookup costs 0.05 USDC on Base for 2–10 distinct registered domains. For 2–4 names, separate 0.01 USDC profiles cost less. Use only names you manage.

[Try a free calendar and CSV example](https://mcp-domain-intel.qdtns53.workers.dev/renewals?via=docs#expiry-export) before buying. If you already have a successful API response, save the report object containing `tool` and `items` as JSON and open it in the converter. It runs locally. The calendar requests a reminder 30 days ahead of registry expiry. Verify alerts after importing and confirm billing dates with your registrar.
