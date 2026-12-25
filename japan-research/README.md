# Japan Research MCP for market analysts

Use a single Apify MCP connection to search five Japanese sources. For example, a market analyst looking at energy efficiency can search for open grants using **省エネ**, then look for company announcements using the same term. A grant listing describes funding availability. It does not establish that a company received funding.

## Track Japanese grant deadlines

[Open the free deadline calendar](https://x402-hub.qdtns53.workers.dev/en/jgrants-calendar/?via=github). Choose energy efficiency, equipment investment or business formation. Copy the official API response into the converter and review the dates in Japan Standard Time. Download the ICS file for a one-time calendar import. Verify each program’s current cutoff on its official page.

For several topics, the [paid J-Grants Actor](https://apify.com/k56-y/jgrants-japan-subsidies-scraper) can combine keyword results and retrieve details. Review pricing before running. Export its dataset as a JSON array and choose it in the same converter. Duplicate ID and deadline pairs are skipped within each file.

## Import Japanese references into Zotero

[Try the free CiNii to RIS converter](https://x402-hub.qdtns53.workers.dev/en/cinii-to-ris/). The editable sample is fictional and works without an account. For a live literature search, review the paid CiNii Actor below, export its dataset as a JSON array and load the file in the converter. Articles, books and dissertations are supported. Review names and dates after import. Raw CiNii JSON-LD is a different format.

## Pick one source

We publish these five paid Actors. The links open their Apify Store pages. You can inspect inputs and current pricing there before running anything. The example amounts below assume three returned records at the Apify Free plan event rates observed on 2026-12-25. Start charges and other account costs may apply.

| Research question | Source | Example search | Three records (USD) |
|---|---|---|---:|
| Which companies announced fundraising? | [PR TIMES](https://apify.com/k56-y/prtimes-japan-press-release-scraper) | 資金調達 | $0.009 |
| Which energy efficiency subsidies are open? | [J-Grants](https://apify.com/k56-y/jgrants-japan-subsidies-scraper) | 省エネ | $0.009 |
| Where is the official text of the personal information law? | [e-Gov](https://apify.com/k56-y/egov-japan-laws-api) | 個人情報の保護に関する法律 | $0.0075 |
| How has parliament discussed AI? | [National Diet minutes](https://apify.com/k56-y/kokkai-japan-diet-proceedings-api) | 人工知能 | $0.006 |
| Which papers discuss machine learning? | [CiNii Research](https://apify.com/k56-y/cinii-japan-research-papers-api) | 機械学習 | $0.006 |

## Connect from an MCP client

1. Open [server.json](server.json) and copy the complete `remotes[0].url` into your client's Streamable HTTP connection settings. The endpoint belongs to Apify. The five selected tools belong to K56-y.
2. Use the client's protected credential field for the Apify Bearer token. Never place a token in a URL, repository or chat. See [Apify's setup guide](https://docs.apify.com/mcp).
3. Inspect the tools before running any. The endpoint also exposes Apify's run status, dataset retrieval, key-value record retrieval and run cancellation tools. Restrict your client's permissions and require approval before it uses them.
4. Choose **one** entry in [examples.json](examples.json). Its name identifies the tool and its arguments limit results to three. Review pricing and account spending limits before authorizing a paid run. Result limits do not cap all charges.

### Example research request

> Prepare a three-record search for open energy efficiency subsidies in Japan. Show the selected source, query, pricing and result limit first. Wait for my approval before running. Return a table with the original program title, application window and official source link where available. Leave missing values blank.

Japanese search terms usually work best. Verify current eligibility and dates with the agency. Cite original records and label any translated summaries. This independent integration has no affiliation with the agencies or publishers.

## 日本語で使う場合

各サービスのリンク先で料金と入力例を確認できます。MCPで接続する場合は、上記の設定ファイルから接続先URLをコピーし、認証情報はクライアントの保護された入力欄に設定してください。実行例は1件ずつ選び、最大3件の取得に設定しています。実行前にApifyの利用上限と起動費などを確認してください。
