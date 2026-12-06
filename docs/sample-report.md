# ProSite Cybersecurity — GitHub Security Review

Repository: fictional/harbor-agency (historical fixture) · Commit: 0356c84668662bc50e12d96105027d8a9fdf9f47

2026-12-05T21:37:18.005Z · Working tree: synthetic historical fixture; vulnerable package never installed

Reporting: **template** — DeepSeek disabled, unavailable, or returned unverified content

$249 scope: one JavaScript/TypeScript repository, prioritized report, one applicable routine dependency fix for developer approval, and a recheck after merge.

## Checks
- dependencies: **completed with findings**. Historical fixture checked against archived published advisory. Current executable dependency is fixed.
- secrets: **completed with no findings**. No secrets detected within scanner coverage.

## What matters first
- **high: lodash 4.17.20** — [GHSA-35jh-r3h4-6jhm](https://github.com/advisories/GHSA-35jh-r3h4-6jhm). Lockfile version matches affected range < 4.17.21; not installed; lockfile only. Update to 4.17.21 or a newer compatible release, run project tests, and have the maintainer approve. Runtime reachability has not been established.


## Next action
Resolve every “not checked” before closing the review.  Review the prepared diff if available; maintainer merges. Rerun the same review on the merged commit and compare JSON findings.

Limitations: npm lockfile v2/v3 only; owner exports can omit alerts. No penetration test or runtime exploitability assessment. Secret values, snippets, paths and scanner logs are excluded.

Demo remediation: [lodash 4.17.20 → 4.18.1 and verification](fix.md). [Passing test evidence](validation.md). This is fictional fixture evidence; the commit above identifies the tool snapshot that produced this sample.
