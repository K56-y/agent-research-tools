# Compare Recruitee, Personio and Workable jobs in one CSV

On December 25, 2026, three public employer feeds returned **95 job listings**. Download the [free CSV](2026-12-25.csv) to compare the boards without an account. The file records one row per employer with a UTC timestamp.

| Employer | Platform | Open listings | Remote flags |
|---|---|---:|---:|
| [bunq](https://bunq.recruitee.com) | Recruitee | 20 | 1 |
| [Personio](https://personio.jobs.personio.de) | Personio | 68 | 0 |
| [Hugging Face](https://apply.workable.com/huggingface) | Workable | 7 | 7 |

We queried the public feeds using our local parser. Personio uses the English XML feed. No row had a salary range our parser could extract. Remote and salary fields vary by platform, so a zero can mean missing data. The counts measure postings, and one posting can cover multiple openings.

## Refresh a hiring watchlist

1. For a free manual check, open any employer link above. For a programmatic check, review [the three-board input](input.json).
2. Open [our paid Apify Jobs Scraper](https://apify.com/k56-y/ats-jobs-hiring-signals). Replace the entire JSON input with the example. To track another employer, replace a board ID with a supported public careers URL. Keep company mode for one summary per board.
3. Check the current charges and set a spending limit before running. On the Apify Free tier, three company results at the observed rate of $0.005 each cost $0.015 plus any start or platform charges. We earn from paid usage. The result limit does not cap total spend.
4. Export CSV. Compare each board's openJobs against listings in the snapshot. Match by platform and company slug. Treat a missing board as unknown. A drop in postings alone does not prove a hire.

For other platforms, see [the Greenhouse, Lever and Ashby sample](../skills/compare-ai-hiring/).
