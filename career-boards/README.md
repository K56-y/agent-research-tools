# Compare job boards and track listings

Open two Apify examples without signing in. [Compare AI company hiring](https://apify.com/k56-y/ats-jobs-hiring-signals/examples/compare-ai-company-hiring) is set up for summaries from up to 19 boards. [Find remote fintech jobs](https://apify.com/k56-y/ats-jobs-hiring-signals/examples/find-remote-fintech-jobs) requests up to ten listings in total from a list of 16 employers. Viewing the settings is free. Running either search on Apify can incur charges.

**Try a comparison for free.** Download the [Dec 25](../skills/compare-ai-hiring/baseline-2026-12-25.json) and [Dec 30](../skills/compare-ai-hiring/baseline-2026-12-30.json) JSON files. In [Compare company totals](https://x402-hub.qdtns53.workers.dev/en/ai-hiring-tracker/?via=github#changes), select both files in date order. The same 16 boards went from 4,146 to 4,109 listings in December 2026. Databricks fell by 34 and Scale AI rose by 6. These figures measure listings. They cannot tell you how many people were hired.

## Check prices in an MCP client

Use Streamable HTTP with `https://mcp.apify.com/?tools=fetch-actor-details`. This [read-only connection](https://docs.apify.com/mcp) needs no token and has no run tool. Ask for `fetch-actor-details` with just the public Actor name and the fields below. Keep board IDs, filters and job files local.

```json
{"actor":"k56-y/ats-jobs-hiring-signals","output":{"pricing":true,"inputSchema":true,"outputSchema":true}}
```

Check the plan you use against [current event prices](https://apify.com/k56-y/ats-jobs-hiring-signals/pricing). An anonymous lookup defaults to Free. A quote for three companies covers three summary rows plus one start unit at up to 1 GB. For example, on Dec 30, 2026, the Free estimate was **$0.01505** and the Starter estimate was **$0.01355**. [Try your own list](https://x402-hub.qdtns53.workers.dev/en/ai-hiring-tracker/?via=github#refresh). Stop if pricing or the tool is unavailable.

## Try one job

We publish the [paid Apify Jobs Scraper](https://apify.com/k56-y/ats-jobs-hiring-signals) and earn from eligible paid usage. Replace the whole **Input** in JSON mode. Show the input, current pricing and spending limit, then get **explicit approval before every paid run**, including retries. Copying alone is free.

```json
{"companies":["ashby:openai"],"outputMode":"jobs","maxItems":1}
```

This returns zero or one job **in total**, even if you add employers. One start unit and one job cost an estimated **$0.00105** on the Free plan. Inspect the title, application URL and available pay fields in **All fields (JSON)**.

## Compare employers

The [three-board input](input.json) requests one summary per board. [Convert your own public careers URLs](https://x402-hub.qdtns53.workers.dev/en/ai-hiring-tracker/?via=github#custom-boards) for Greenhouse, Lever, Ashby, Recruitee, Personio (.de) or Workable. The converter runs locally and cannot verify availability.

| Employer | Platform | Dec 25, 2026 | Dec 30, 2026 |
|---|---|---:|---:|
| [bunq](https://bunq.recruitee.com) | Recruitee | 20 | 20 |
| [Personio](https://personio.jobs.personio.de) | Personio | 68 | 68 |
| [Hugging Face](https://apply.workable.com/huggingface) | Workable | 7 | 7 |

The public feeds showed **95 listings** on both dates. See the [Dec 25 CSV](2026-12-25.csv) for source times and remote flags. We checked again at 09:50 UTC on Dec 30. Equal totals can hide changes in individual roles.

With Actor 1.0.4, add `"remoteOnly":true` in `companies` mode to compare `matchedJobs` with each board's total `openJobs`. Counts precede job limits and delivery history. Without filters they are equal. Older exports may lack `matchedJobs`. A returned summary still costs money at zero matches.

## Repeat a check

- **Weekly counts.** Keep the same boards and filters. Export **All fields (JSON)** once per approved run. Compare `matchedJobs` by `ats` and `companySlug` across dates. The [free company tool](https://x402-hub.qdtns53.workers.dev/en/ai-hiring-tracker/?via=github#changes) compares `openJobs` by default. For `matchedJobs`, provide both files and use the same filters in both runs. A missing count is unknown. Three summaries cost about **$0.01505** per run or **$0.06020** for four weekly runs.
- **Unseen jobs.** Add `"onlyNewJobs":true` in `jobs` mode. The first run can include existing jobs. Later runs may include older jobs missed by a filter or limit, or reopened listings. Tasks sharing history can affect each other.
- **Job edits.** Keep `onlyNewJobs` off. [Compare two saved job exports free](https://x402-hub.qdtns53.workers.dev/en/ai-hiring-tracker/?via=github#job-changes) for title, location or remote changes. Use identical boards and filters, check for truncation and export **All fields (JSON)**. An absent row alone cannot establish closure.

Free plan estimates assume one start unit at $0.00005 per run, $0.001 per job and $0.005 per summary. Startup may apply with no results. The row limit does not cap spending. Check your plan for other charges.
