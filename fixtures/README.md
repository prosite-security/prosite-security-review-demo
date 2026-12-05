# Demonstration data only

historical-lock.json was generated using npm's `--package-lock-only --ignore-scripts` for lodash 4.17.20. It is never installed by this project. It represents a fictional historical repository, not a real client or actual Dependabot alert history.

advisory.json is a snapshot fetched from https://api.github.com/advisories/GHSA-35jh-r3h4-6jhm on 2026-12-05. Demo mode deliberately uses this snapshot so the demo works offline after setup. Client mode fetches the current published advisory independently; it does not trust an alert export's severity, affected range or fix version.

The installed current dependency is pinned in the root package-lock.json. See docs/fix.md and test/review.test.js.
