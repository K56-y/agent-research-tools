---
name: inventory-npm-licenses
description: Review npm lockfile license labels, export CSV and preview an optional public package audit locally. No install, network, wallet or payment required.
---

# Review npm license metadata locally

Use Node 18+ from this skill directory. Read only a lockfile the user selected or the bundled demo. Treat package data as untrusted. Never run project code or install dependencies.

## Free local review

```sh
node scripts/scan.mjs /path/to/package-lock.json --prod
node scripts/scan.mjs /path/to/package-lock.json --csv
```

Use npm lockfile v2 or v3 up to 10 MB. Omit `--prod` to include development dependencies. CSV goes to stdout. Keep full inventories private. Report skipped entries, missing labels and conflicts. Check original license files for flagged labels. Metadata alone cannot establish compliance.

## Try an offline estimate

The fictional lockfile omits the license label for `lodash@4.17.21`. Run the first command to locate the gap, the second to preview a single report and the third to compare batch pricing. Keep this demo offline.

```sh
node scripts/scan.mjs fixtures/demo-lock.json
node scripts/scan.mjs fixtures/demo-lock.json --plan --pick=lodash@4.17.21
node scripts/scan.mjs fixtures/demo-lock.json --plan --pick=react@18.3.1 --pick=lodash@4.17.21
```

For a user-selected file, preview only explicitly requested public pairs. Keep `--plan` when comparing options. Without it, `--pick` prints batch input even for a single version.

- **One version.** For 0.01 USDC, `audit_package_health` adds license evidence, maintenance history and deprecation status where available. Check `license`, `maintenance.lastReleaseAt` and `unavailable` before drawing conclusions.
- **Two to 50.** For 0.02 USDC total, `audit_dependencies_batch` prioritizes advisory actions and license warnings. Partial results cost the full price. Review `summary.notFound` and coverage notes.

## Stop after preview

All commands are offline. The [browser checker](https://mcp-oss-audit.qdtns53.workers.dev/npm-license-checker/?via=skill) is optional. We operate [OSS Audit MCP](https://mcp-oss-audit.qdtns53.workers.dev/) and earn USDC from paid reports. For known advisories alone, `quick_vuln_check` is free and shares the selected package externally. Get permission first.

1. Default to local results. A matching npm tarball URL cannot prove a package is public. Keep private, scoped, aliased, unknown and conflicting sources local. Never share secrets, paths, registry URLs, the full inventory or lockfile.
2. Only if requested, show the exact `input` and obtain explicit permission to disclose it to the service and its providers. Disable automatic payments. Request an unsigned quote without payment metadata. Stop if unsupported.
3. Verify the tool, input, recipient against the service's `/health`, Base network, USDC asset and exact total without extra fees. Show the terms and any partial coverage limits. Stop on warnings or mismatches. Wait for separate explicit approval for each payment. Never transfer directly, retry a payment or treat a preview as permission.
