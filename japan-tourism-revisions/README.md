# Check revisions to Japan’s accommodation statistics

Did guest nights in Japan fall in 2025? The preliminary release said they fell 0.8% year over year. The final release showed a **0.3% increase**. If your report says “fell,” check the wording as well as the number.

## Try two public citations for free

1. Download [citations.csv](./citations.csv) or [citations.json](./citations.json). Both files contain the same two earlier figures.
2. Open [Revision Check in English](https://mcp-stat-revisions.qdtns53.workers.dev/?lang=en). Select **JSON / CSV** → **Choose a file**. The browser reads the file locally.
3. Review the inputs, then select **Check for free** to send the citations for comparison. No wallet is needed.

These examples use national figures from the [Japan Tourism Agency’s Accommodation Survey](https://www.mlit.go.jp/kankocho/tokei_hakusyo/shukuhakutokei.html). The dates link to the original releases in Japanese.

| Measure | Cited release | Later release |
| --- | --- | --- |
| Guest nights, 2025 vs. 2024 | [27 Feb 2026](https://www.mlit.go.jp/kankocho/news02_00075.html) · −0.8% | [6 Jul 2026](https://www.mlit.go.jp/kankocho/news02_00090.html) · +0.3% (final) |
| Room occupancy, October 2026 | [30 Nov 2026](https://www.mlit.go.jp/kankocho/news02_00107.html) · 66.1% | [24 Dec 2026](https://www.mlit.go.jp/kankocho/news02_00109.html) · 66.6% (second estimate) |

For your own check, use up to 50 public citations from the [available releases](https://mcp-stat-revisions.qdtns53.workers.dev/v1/coverage). Enter the original publication date and percentage. Keep private notes and documents out of the file.

For CSV, save as UTF-8 (up to 64 KiB) and keep all eight columns in order. Keep dates and periods as text and enter `66.1` for 66.1%. Set `comparisonYear` to the previous year for `guest_nights_yoy` and leave it blank for `occupancy_rate`. Leave `intent` blank to check for updates or use `historical` to preserve a dated statement.

## Check with an agent or HTTP

**MCP** — Add `https://mcp-stat-revisions.qdtns53.workers.dev/mcp` as a Streamable HTTP server. Give the agent [citations.json](./citations.json) and this instruction.

> Call the free `check_citations` tool once with the JSON object as its arguments. Return the status and reason for each row. Stop on any fee or error. Do not connect a wallet, sign or pay.

**HTTP** — From the folder containing `citations.json`, run the free check.

```sh
curl -q --silent --show-error --fail-with-body \
  -H 'Content-Type: application/json' \
  --data-binary @citations.json \
  https://mcp-stat-revisions.qdtns53.workers.dev/v1/check
```

## Read the result

- `changed` — Review the later source and any wording that depends on the figure.
- `review` — Verify the period, publication date and value manually before reusing the citation.
- `unchanged` — The latest release on file has the same value.
- `historical` — Preserve the original statement when describing what was reported at the time.

The free API flags changes. We operate Revision Check and earn from optional reports with revised values and sources. A report costs **0.10 USDC per changed batch on Base**. Purchases are available only over HTTP and require separate approval. No confirmed changes means no charge.
