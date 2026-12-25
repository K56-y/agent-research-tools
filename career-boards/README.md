# Compare Recruitee, Personio and Workable jobs in one CSV

[Convert your own hiring URLs to Apify JSON](https://x402-hub.qdtns53.workers.dev/en/ai-hiring-tracker/?via=github#custom-boards). Choose **Try three example URLs** to reproduce this shortlist or paste public career homepages from Recruitee, Personio (.de), Workable, Greenhouse, Lever or Ashby. The converter runs locally and shows a result fee estimate. It does not check whether the boards are active. We earn from paid runs. Review the current Apify pricing and set a spending limit before running.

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
4. Export the dataset as a JSON array. Open the [free comparison tool](https://x402-hub.qdtns53.workers.dev/en/ai-hiring-tracker/?via=github#changes), leave Previous JSON empty and select your export under Newer JSON. Download the change report as CSV. Files stay in your browser.
5. Save your JSON. Next time, select it as Previous JSON to measure changes since your own run. Only matching boards with newer timestamps count. Missing boards remain unknown. A drop in postings alone does not prove a hire.

The [downloadable baseline](https://x402-hub.qdtns53.workers.dev/hiring-baseline.json) includes the three boards above and 16 other employers. Comparing only these three should show 16 absent boards. No refresh or account is needed to try the fictional example.

For other platforms, see [the Greenhouse, Lever and Ashby sample](../skills/compare-ai-hiring/).
