# Research tools for AI agents

Check a website release, compare domain names, research companies or estimate inference costs. Start with a free browser example. Only use public inputs for hosted lookups.

I operate these MCP services and earn USDC on paid reports. [Check a price without a wallet](x402-quotes/) or [copy a quote-only prompt for Coinbase Wallet MCP](x402-quotes/wallet-mcp.md). Quotes are free. Each purchase needs separate approval.

[Compare nine paid Apify tools and download sample inputs](apify-inputs/) · Includes startup fees and three-result estimates.

| Task | Try in a browser | Reusable instructions |
|---|---|---|
| Locate broken links in the HTML and verify repairs | [See a printable fix list](https://mcp-site-audit.qdtns53.workers.dev/client-link-report/?via=github#first-check) or [compare before and after](https://mcp-site-audit.qdtns53.workers.dev/link-check-ci/?via=github#repair-example) | [Review one saved Site Audit JSON for free](x402-quotes/#verify-a-repair) · [Link audit skill](skills/link-audit/SKILL.md) · 0.01 USDC per new scan |
| See which domain expiry dates changed and which names went unchecked | [Compare saved reports locally for free](https://mcp-domain-intel.qdtns53.workers.dev/renewals?via=github#expiry-export) | [Export the latest dates to CSV or a calendar](x402-quotes/#bulk-domain-expiry) |
| Find pages that point to the same canonical URL on one site | [See a free client report](https://mcp-site-audit.qdtns53.workers.dev/agency/?via=github#sample) | [Preview a batch quote](x402-quotes/#compare-pages-before-handoff) · 0.50 USDC for 2–5 pages |
| Shortlist a startup domain | [Preview 12 names](https://mcp-domain-intel.qdtns53.workers.dev/company?via=github) or [check one .com for free](https://mcp-domain-intel.qdtns53.workers.dev/com?via=github) | [Quote a registry check](x402-quotes/wallet-mcp.md#twelve-domain-candidates) · 0.05 USDC for all 12 |
| Import Japanese grant deadlines into a calendar | [Free J-Grants JSON to ICS](https://x402-hub.qdtns53.workers.dev/en/jgrants-calendar/?via=github) | [Search across Japanese funding topics](japan-research/#track-japanese-grant-deadlines) |
| Preview x402 batch settlement for nine Apify Actors | [Unsigned requests and deposit terms](https://x402-hub.qdtns53.workers.dev/en/apify-x402/) | [Node.js quote reader](apify-inputs/#preview-an-apify-x402-quote-without-a-wallet) |
| Compare Japanese developer articles about React | [Explore 20 React articles](https://x402-hub.qdtns53.workers.dev/en/qiita-vs-zenn/?via=github) | [MCP setup and offline comparison](japan-developer-trends/) |
| Export npm license labels to CSV and find gaps in a lockfile | [Local browser checker](https://mcp-oss-audit.qdtns53.workers.dev/npm-license-checker/?via=github) | [Offline Node CLI and skill](skills/inventory-npm-licenses/SKILL.md) |
| Turn public hiring URLs into one Apify input for six ATS platforms | [Free URL converter and cost estimate](https://x402-hub.qdtns53.workers.dev/en/ai-hiring-tracker/?via=github#custom-boards) | [Example URLs and export workflow](career-boards/) |
| Compare 95 listings from Recruitee, Personio and Workable | [Free CSV](career-boards/2026-12-25.csv) | [Refresh three boards with Apify (paid)](career-boards/) |
| Find remote AI jobs and compare Tokyo, London, infrastructure, research and sales listings | [Seven filters, 16 employers](https://x402-hub.qdtns53.workers.dev/en/ai-hiring-tracker/?via=github) | [Segment CSV](skills/compare-ai-hiring/segments-2026-12-25.csv) |
| Measure net listing changes between two company exports | [Free local comparison and CSV export](https://x402-hub.qdtns53.workers.dev/en/ai-hiring-tracker/?via=github#changes) | [Baseline JSON, 16 employers (2026-12-25 UTC)](skills/compare-ai-hiring/baseline-2026-12-25.json) |
| Compare 4,146 job listings across 16 employers (2026-12-25) | [Free CSV and board selector](https://x402-hub.qdtns53.workers.dev/en/ai-hiring-tracker/?via=github) | [Offline hiring skill](skills/compare-ai-hiring/SKILL.md) |
| Compare GPTBot and ClaudeBot access for a public path | [AI crawler checker](https://mcp-site-audit.qdtns53.workers.dev/check-gptbot-claudebot/?via=github) | [Crawler skill](skills/check-ai-crawlers/SKILL.md) |
| Preview Apple XBRL financials from SEC Company Facts | [Download free AAPL CSV](https://mcp-company-intel.qdtns53.workers.dev/api/sample/us.csv) · [JSON](https://mcp-company-intel.qdtns53.workers.dev/api/sample/us) | [Get a quote for another ticker](skills/find-company-filings/SKILL.md) |
| Find a Japanese EDINET code or US SEC CIK | [Issuer lookup](https://mcp-company-intel.qdtns53.workers.dev/edinet-code-cik-lookup/?via=github) | [Company skill](skills/find-company-filings/SKILL.md) |
| Compare coding API spend with renting a GPU | [GPU vs API calculator](https://ai-coding-cost.qdtns53.workers.dev/en/gpu-vs-api/?via=github) | [Budget skill](skills/compare-gpu-api-cost/SKILL.md) |
| Calculate the monthly cost of LLM input and output tokens and the GPU hours that fit the same budget. | [Calculator](https://ai-api-cost.qdtns53.workers.dev/en/llm-api-vs-gpu/?via=github) | [Instructions](skills/price-llm-inference/SKILL.md) |
| Estimate agent profit per task, monthly break-even volume and affordable x402 tool calls. | [Calculator](https://x402-hub.qdtns53.workers.dev/en/agent-profit-calculator/?via=github) | [Instructions](skills/estimate-agent-profit/SKILL.md) |

## Try one hosted MCP tool for free

I operate these four remote servers. Each link opens a VS Code configuration for review. Check the URL and permissions first. Use public inputs only. The setup contains no local commands, credentials or wallet.

| Task | Setup | Ask for this free tool and input only |
|---|---|---|
| [Domain DNS](https://mcp-domain-intel.qdtns53.workers.dev/) | [Review in VS Code](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522domain-intel%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fmcp-domain-intel.qdtns53.workers.dev%252Fmcp%2522%257D) | `quick_dns_check` · `{"domain": "example.com"}` |
| [Company identifiers](https://mcp-company-intel.qdtns53.workers.dev/) | [Review in VS Code](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522company-intel%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fmcp-company-intel.qdtns53.workers.dev%252Fmcp%2522%257D) | `resolve_company` · `{"q": "AAPL"}` |
| [AI crawler rules](https://mcp-site-audit.qdtns53.workers.dev/) | [Review in VS Code](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522site-audit%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fmcp-site-audit.qdtns53.workers.dev%252Fmcp%2522%257D) | `quick_ai_bot_check` · `{"url": "https://example.com"}` |
| [Public package advisories](https://mcp-oss-audit.qdtns53.workers.dev/) | [Review in VS Code](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522oss-audit%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fmcp-oss-audit.qdtns53.workers.dev%252Fmcp%2522%257D) | `quick_vuln_check` · `{"ecosystem": "npm", "name": "lodash", "version": "4.17.21"}` |

For Codex CLI, open **How to connect → Codex CLI** on [Site Audit](https://x402-hub.qdtns53.workers.dev/en/servers/site-audit/?via=github) or [Domain Intel](https://x402-hub.qdtns53.workers.dev/en/servers/domain-intel/?via=github). Each guide includes setup commands and a prompt for one free call. The link preview counts links without testing destinations. The domain preview suggests names without checking availability.

For company identifiers, run `codex mcp add company-intel --url https://mcp-company-intel.qdtns53.workers.dev/mcp`. Ask Codex to resolve AAPL and stop there. Each linked site also shows Claude Code setup.

I earn USDC from paid calls. The [unsigned quote example](x402-quotes/) checks prices without authorizing a payment. Use a separate x402-capable client and approve the amount and recipient before paying.

## Use in Claude without a terminal

[Get the two Site Audit ZIPs and checksums](https://github.com/K56-y/agent-research-tools/releases/tag/audit-skills-v1.1.1) · [npm license inventory ZIP, demo and checksum](https://github.com/K56-y/agent-research-tools/releases/tag/inventory-skill-v1.2.0) · [Original seven skill ZIPs](https://github.com/K56-y/agent-research-tools/releases/tag/skills-v1.0.0) · [Free examples](https://x402-hub.qdtns53.workers.dev/en/research-tools/?via=github)

For a two-minute example, start with **link-audit.zip**. It includes fictional before and after reports. Ask the assistant to compare the bundled examples without opening a website, then explain which repairs are still unverified. No external scan, API key or wallet is needed for the example.

Choose **check-ai-crawlers.zip** to inspect a public page's crawler rules. Confirm the site first. This lookup sends the public URL to Site Audit. If the policy is uncertain, review the page URL and rerun the free check before considering an order.

Use [Upload a skill](https://support.claude.com/en/articles/12512180-use-skills-in-claude) if enabled in your workspace. Select one skill ZIP, still compressed. Skip the automatic source archives. Hosted lookups need network access.

## Preview an npm license inventory offline

Try the [npm license skill](skills/inventory-npm-licenses/) with Node.js 18+ and its fictional lockfile. The demo deliberately omits one license label. A missing label needs review before drawing any conclusion about the license.

```sh
cd skills/inventory-npm-licenses
node scripts/scan.mjs fixtures/demo-lock.json
node scripts/scan.mjs fixtures/demo-lock.json --plan --pick=react@18.3.1
node scripts/scan.mjs fixtures/demo-lock.json --plan --pick=react@18.3.1 --pick=lodash@4.17.21
```

The commands send nothing. The last two preview the input and estimated total for an optional OSS Audit report. One distinct public version uses the single package report (0.01 USDC). Two to 50 use one batch (0.02 USDC total). Partial batch reports cost the full price. Keep lockfiles private and check each selected name before approving any external lookup. Payment requires separate approval of a live quote.

[Open the free browser checker](https://mcp-oss-audit.qdtns53.workers.dev/npm-license-checker/?via=github) · [Browse the four public MCP examples and reference prices (JSON)](https://x402-hub.qdtns53.workers.dev/research-tools.json)

## Install in Claude Code

Add the [K56-y community marketplace](https://github.com/K56-y/agent-research-tools) once, then install only the plugin you want.

```text
/plugin marketplace add K56-y/agent-research-tools
/plugin install research-kit@k56-research
```

Start a new session and try `/research-kit:find-company-filings Resolve 7203 to an EDINET code, free lookup only`. No wallet or API key is bundled. No hooks or background jobs run on installation. Only use public names, URLs or tickers for hosted lookups. Paid reports require a separate wallet and explicit approval. Some linked pages contain disclosed affiliate links.

| Plugin | Available skills |
|---|---|
| [startup-domains](https://github.com/K56-y/domain-availability-skill) | `/startup-domains:domain-availability` |
| [gpu-quotes](https://github.com/K56-y/gpu-rental-estimator) | `/gpu-quotes:gpu-rental-cost` |
| [research-kit](https://github.com/K56-y/agent-research-tools) | `/research-kit:link-audit`, `/research-kit:check-ai-crawlers`, `/research-kit:compare-ai-hiring`, `/research-kit:compare-gpu-api-cost`, `/research-kit:estimate-agent-profit`, `/research-kit:find-company-filings`, `/research-kit:inventory-npm-licenses`, `/research-kit:price-llm-inference` |

### Check a repair before sending a client report

Use the [link-audit skill](skills/link-audit/SKILL.md) in research-kit 1.1.0 or later. The practice reports are included from 1.1.1 onwards. With two saved Site Audit results, try this in Claude Code.

```text
/research-kit:link-audit Compare before.json and after.json offline. List restored links, remaining failures, unverified destinations and JSON-LD changes. Draft a short client summary and keep it local.
```

The comparison is free. On explicit request, the free `preview_link_audit` MCP tool counts links on one approved public page without visiting the destinations. If a report is missing, a fresh destination check requires a quote and explicit approval for one 0.01 USDC charge on Base. A separately approved recheck brings the total for two scans to 0.02 USDC.

## Run the examples

With Node.js 22 or later, run these from a copy of this repository. No package install is needed.

```sh
node examples.mjs crawlers
node examples.mjs issuer 7203
node examples.mjs issuer AAPL
node examples.mjs gpu 30 0.50 60 5
```

The GPU inputs are monthly API spend, hourly node cost, billable hours and monthly extras, all money in USD. In the example, renting costs $35, which is $5 more than the API. At the quoted rate the same $30 budget buys 50 hours after extras.

A crawler result describes the site's published policy. It cannot prove a visit. For companies, confirm the legal name before using an identifier. The EDINET data is processed from [Japan's Financial Services Agency](https://disclosure2.edinet-fsa.go.jp/) and US data comes from [SEC EDGAR](https://www.sec.gov/edgar/search/).

## Japan research via Apify (paid)

[Search Japanese business announcements, public grants, laws, parliamentary records and papers](japan-research/) with five example queries. Apify handles authentication and billing. Each example limits results to three.

## Connect via MCP

[Preview a live x402 quote without connecting a wallet](x402-quotes/). Inspect prices for eleven tools before deciding whether to buy a report.

Use Streamable HTTP. The following endpoints support read-only tools. Start with the free calls.

| Server URL | Free tool | Example arguments |
|---|---|---|
| https://mcp-domain-intel.qdtns53.workers.dev/mcp | `check_com_availability` | `{"domain":"example.com"}` |
| https://mcp-oss-audit.qdtns53.workers.dev/mcp | `quick_vuln_check` | `{"ecosystem":"npm","name":"react","version":"18.3.1"}` |
| https://mcp-site-audit.qdtns53.workers.dev/mcp | `quick_ai_bot_check` | `{"url":"https://example.com/"}` |
| https://mcp-company-intel.qdtns53.workers.dev/mcp | `resolve_company` | `{"q":"7203"}` |

Review the relevant SKILL.md before copying its directory to a compatible agent's skills folder. Each skill can also be read as a plain checklist.

## Costs and disclosure

I operate the linked MCP services. The x402 examples cost 0.01–0.05 USDC per paid report on Base, except for the 0.50 USDC page comparison. Inspect the quote and authorize each purchase separately. The example script cannot sign or pay. The hosted calculator includes a labeled GPU rental referral link that may earn me a commission.
