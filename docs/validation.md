# Release validation

Executed locally on 2026-12-05 with Node.js, Git and Gitleaks 8.30.1. No GitHub Actions run is claimed: repository creation was denied by the GitHub integration; this release is supplied as a download.

`npm test`: 7 passed, 0 failed:
- Fixed lodash preserves escaped agency headlines.
- Historical 4.17.20 is confirmed affected; 4.18.1 is outside the published advisory range.
- Mismatched advisory is rejected.
- Unavailable scanner is `could not check`.
- Unavailable model falls back to a labeled template.
- Markdown and hosted field projection omit synthetic secret/log extras.
- Empty owner export is checked; malformed export is unavailable.

`GITLEAKS_BIN=/path/to/gitleaks node scripts/integration.mjs`: passed real local detection of a generated synthetic token, verified no token appears in report.md or result.json, verified a local compatible model response, rejected an invented package, and asserted client identifiers never enter the model request.

`npm audit --omit=dev`: 0 vulnerabilities reported for installed dependencies at verification time. This is time-specific, not a permanent assurance.

The workflow in `.github/workflows/test.yml` will run unit tests on pushes/PRs after upload. [Test source](../test/review.test.js). The old dependency is never installed during tests.
