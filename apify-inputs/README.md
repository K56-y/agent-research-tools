# Apify starter inputs and cost comparison

Choose one example and open its JSON file. Copy the object into the corresponding Actor’s JSON input editor, then check the current pricing and set a spending limit before running. We publish these paid Actors. Reading these files does not start a run.

The estimates below use Apify Free plan event rates checked on 2026-12-25. Each estimate assumes one start event at $0.00005 and three result events at the listed rate. These are illustrations in USD, not guaranteed charges. A run with no matches can still incur a start charge. Memory, plan, platform usage and retries can change the bill. All examples set `maxItems` to 3. That limits results only.

| Source and task | Example input | Per result | One start + 3 results |
|---|---|---:|---:|
| [CiNii Research · large language model papers](https://apify.com/k56-y/cinii-japan-research-papers-api) | [JSON](cinii-japan-research-papers-api.json) | $0.0020 | $0.00605 |
| [National Diet · AI speeches](https://apify.com/k56-y/kokkai-japan-diet-proceedings-api) | [JSON](kokkai-japan-diet-proceedings-api.json) | $0.0020 | $0.00605 |
| [Qiita · Python articles](https://apify.com/k56-y/qiita-japan-engineering-articles-scraper) | [JSON](qiita-japan-engineering-articles-scraper.json) | $0.0025 | $0.00755 |
| [Zenn · React articles](https://apify.com/k56-y/zenn-japan-tech-articles-scraper) | [JSON](zenn-japan-tech-articles-scraper.json) | $0.0030 | $0.00905 |
| [PR TIMES · fundraising news](https://apify.com/k56-y/prtimes-japan-press-release-scraper) | [JSON](prtimes-japan-press-release-scraper.json) | $0.0030 | $0.00905 |
| [J-Grants · open energy efficiency subsidies](https://apify.com/k56-y/jgrants-japan-subsidies-scraper) | [JSON](jgrants-japan-subsidies-scraper.json) | $0.0030 | $0.00905 |
| [e-Gov · personal information law metadata](https://apify.com/k56-y/egov-japan-laws-api) | [JSON](egov-japan-laws-api.json) | $0.0025 | $0.00755 |
| [JMA · earthquake bulletins](https://apify.com/k56-y/jma-japan-weather-earthquake-alerts) | [JSON](jma-japan-weather-earthquake-alerts.json) | $0.0020 | $0.00605 |
| [Recruitee, Personio and Workable · three company summaries](https://apify.com/k56-y/ats-jobs-hiring-signals) | [JSON](ats-jobs-hiring-signals.json) | $0.0050 | $0.01505 |

## Need topic labels for a comparison?

The Qiita and Zenn examples above read listings with `includeDetails: false`. Zenn topic labels require detail requests and some Qiita feeds omit tags. [Prepare both detailed inputs for the same topic](https://x402-hub.qdtns53.workers.dev/en/qiita-vs-zenn/?via=github#prepare) or [review the React settings](../japan-developer-trends/examples.json). In Apify Console paste only the contents of each matching `arguments` object. Full article text is off in both examples.

## Preview an Apify x402 quote without a wallet

[Review all nine examples](https://x402-hub.qdtns53.workers.dev/en/apify-x402/) or run the following from this directory with Node.js 22+. The second command sends the selected JSON file to Apify. Use the unchanged public sample. Keep private data and credentials out of these files.

```sh
node quote.mjs
node quote.mjs jgrants-japan-subsidies-scraper
```

This issues one unsigned request and stops at HTTP 402. It never signs, pays, or retrieves a dataset. The fee estimates above describe ordinary Actor pricing. For the separate [Apify AGI](https://agi.apify.com/) route, the Base USDC batch-settlement challenge on 2026-12-25 specified a 1 USDC run ceiling and a 5 USDC advertised deposit. A funded channel can cover the ceiling. Check your client's actual funding and withdrawal terms before approving a run. A client that supports only exact payments cannot use this flow.

## Working with the results

- [Convert CiNii JSON to RIS](https://x402-hub.qdtns53.workers.dev/en/cinii-to-ris/) for Zotero. The free example works without a run.
- [Check a hiring snapshot](../career-boards/) before requesting a fresh company comparison. The table uses the company summary rate, not the per-job rate.
- [Connect five Japanese sources to an MCP client](../japan-research/). Keep credentials private and require approval for paid calls.

Search results vary by date and may be empty. For disaster information, always consult official JMA notices directly.
