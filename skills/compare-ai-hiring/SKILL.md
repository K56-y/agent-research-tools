---
name: compare-ai-hiring
description: Compare open job listings and salary coverage across 16 AI and software employers using a dated offline CSV. Build a short list for market research without collecting personal information.
---

# Compare AI hiring

Read the included [CSV](2026-12-25.csv) using a CSV reader. No network request is required. Always label the snapshot date. Report listings, never headcount or actual hires. A zero in a salary or remote field may mean the ATS lacks structured information.

1. Select requested employers by name. If absent, report missing coverage.
2. Sum listings and divide the sum of with_salary by the sum of listings for a weighted coverage percentage. Do not average company percentages.
3. Cite the source board URLs and the UTC observation time. The data represent a selected sample, not an industry census.
4. Compare a later observation only on matching board IDs. If a user needs fresh data, first show the free [board selector](https://x402-hub.qdtns53.workers.dev/en/ai-hiring-tracker/?via=skill) or individual employer links.

## Optional paid refresh

We publish the [Apify Actor](https://apify.com/k56-y/ats-jobs-hiring-signals). It charges for results and startup. Do not launch any paid action without explicit approval. For a capped two-company example, paste this input into Apify after reviewing its pricing.

```json
{"companies":["ashby:openai","greenhouse:anthropic"],"outputMode":"companies","maxItems":2}
```

Use job mode only for individual listing rows. Do not mix listing counts with company counts.
