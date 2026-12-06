# Release validation

Executed locally on 2026-12-05 with Node.js, Git and Gitleaks 8.30.1. The checks below describe local release verification. New-account GitHub Actions verification is pending account signup and publication.

`npm test`: 7 passed, 0 failed:
- Fixed lodash preserves escaped agency headlines.
- Historical 4.17.20 is confirmed affected; 4.18.1 is outside the published advisory range.
- Mismatched advisory is rejected.
- Unavailable scanner is `not checked`.
- Unavailable model falls back to a labeled template.
- Markdown and hosted field projection omit synthetic secret/log extras.
- Empty owner export is checked; malformed export is unavailable.

`GITLEAKS_BIN=/path/to/gitleaks node scripts/integration.mjs`: passed real local detection of a generated synthetic token, verified no token appears in report.md or result.json, verified a local compatible model response, rejected an invented package, and asserted client identifiers never enter the model request.

`npm audit --omit=dev`: 0 vulnerabilities reported for installed dependencies at verification time. This is time-specific, not a permanent assurance.

The workflow in `.github/workflows/test.yml` runs unit tests on pushes and pull requests. [Test source](../test/review.test.js). The old dependency is never installed during tests.

Fresh local Git clone: `npm ci --ignore-scripts`, all 7 unit tests, and `npm run demo` passed (demo exit 1 as expected). The real scanner completed with no detections in the release checkout.

Synthetic client export with live advisory retrieval: confirmed the historical version; `--prepare-fix lodash@4.18.1 --test-command 'npm test'` created a unique separate branch/worktree, produced fix.diff, and passed the project test. Rechecking that worktree returned exit 0 and no finding for this advisory. It remained explicitly marked modified/uncommitted; no client merge or production repository was changed.

Official DeepSeek paid API was not called. Live GitHub Dependabot collection was not tested against a real authorized client repository; empty/malformed exports and read-failure handling were tested. The website's sample is anonymous and publicly readable; sandbox preview itself requires sign-in.

## Website verification

Live at https://prositecreations.com/cybersecurity. Base44 build and lint passed. Anonymous browser tests passed direct navigation, 390px mobile layout (no horizontal overflow), desktop layout, both CTAs, Services link, mobile menu, original web-design form labels/button, simulated transport failure with “not saved” error, and a real synthetic inquiry with success confirmation. Test lead: `ProSite release QA — synthetic inquiry`, email `prosite-release-test@example.invalid`; no credentials or real client details were submitted. The lead remains in the owner's inbox as a clearly labeled test.

The homepage content remains web-design focused. Shared navigation adds Cybersecurity. The existing StartForm and submitLead flow are reused; security mode changes question/button/confirmation and source to cybersecurity.

Admin record verification confirmed exactly one synthetic test lead, source `cybersecurity`, status `new`. The public form did not request repository access or secrets. No live customer inquiry was modified.


## Separate-account release refresh — 2026-12-06

The new-account publishing helper was tested with mocked GitHub identities: inherited tokens are ignored; a mismatched identity is refused before any write; verified configuration changes only the checkout's local no-reply author; existing remotes remain unchanged. Signup and real new-account authentication are still pending; preferred handle availability is not assumed.

Current report statuses are schemaVersion 2: completed with findings, completed with no findings, not checked. Tests also verify installed-version mismatch rejection and separate private directories for repeat client reviews. The tool never creates pull requests, so repeat reviews cannot duplicate PRs.

Refresh validation: all 11 unit tests passed on 2026-12-06. Real Gitleaks redaction and local compatible model integration tests passed. The refreshed demo returned the expected exit 1, with completed-with-findings dependency evidence and completed-with-no-findings secret scan.

Base44 refresh: build and lint passed; a checkpoint was created before editing. Anonymous mobile/desktop regression checks passed both CTAs, direct route, mobile menu, Services link, original web-design form, simulated submission failure, and a real synthetic inquiry (`prosite-new-account-test@example.invalid`). Source is cybersecurity. The division page and refreshed Markdown sample are live; new-owner GitHub links remain pending signup.
