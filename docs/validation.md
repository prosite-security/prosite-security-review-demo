# Release validation

Executed locally on 2026-12-05 with Node.js, Git and Gitleaks 8.30.1. The checks below describe local release verification. The organization workflow is verified separately below.

`npm test`: 15 passed, 0 failed (including the organization publishing tests below):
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

Fresh local Git clone: `npm ci --ignore-scripts`, all 15 unit tests, and `npm run demo` passed (demo exit 1 as expected). The real scanner completed with no detections in the release checkout.

Synthetic client export with live advisory retrieval: confirmed the historical version; `--prepare-fix lodash@4.18.1 --test-command 'npm test'` created a unique separate branch/worktree, produced fix.diff, and passed the project test. Rechecking that worktree returned exit 0 and no finding for this advisory. It remained explicitly marked modified/uncommitted; no client merge or production repository was changed.

Official DeepSeek paid API was not called. Live GitHub Dependabot collection was not tested against a real authorized client repository; empty/malformed exports and read-failure handling were tested. The website's sample is anonymous and publicly readable; sandbox preview itself requires sign-in.

## Website verification

Live at https://prositecreations.com/cybersecurity. Base44 build and lint passed. Anonymous browser tests passed direct navigation, 390px mobile layout (no horizontal overflow), desktop layout, both CTAs, Services link, mobile menu, original web-design form labels/button, simulated transport failure with “not saved” error, and a real synthetic inquiry with success confirmation. Test lead: `ProSite release QA — synthetic inquiry`, email `prosite-release-test@example.invalid`; no credentials or real client details were submitted. The lead remains in the owner's inbox as a clearly labeled test.

The homepage content remains web-design focused. Shared navigation adds Cybersecurity. The existing StartForm and submitLead flow are reused; security mode changes question/button/confirmation and source to cybersecurity.

Admin record verification confirmed exactly one synthetic test lead, source `cybersecurity`, status `new`. The public form did not request repository access or secrets. No live customer inquiry was modified.


## Organization publication preparation

The current helper distinguishes the signed-in user treesbeats from the destination organization prosite-security. All 15 unit tests pass, including successful mocked organization creation and rejection of another destination, a user-type owner, missing creation permission, and a different authenticated user. Local-author configuration preserves the existing remote and global Git configuration.

The public payload consists only of tool source, tests, synthetic fixtures, sample evidence, documentation and the test workflow. Private review output and credentials are excluded. Paid DeepSeek integration remains untested; the local compatible endpoint and fallback were tested.

Publication preflight verified prosite-security as an Organization, treesbeats as the authenticated user, viewerCanCreateRepositories=true, and public repository push permission. The user created the empty repository. The first organization [GitHub Actions run](https://github.com/prosite-security/prosite-security-review-demo/actions/runs/47602898950) **passed** on commit `55f609c06fdb3986a9086682d323394eda7d3997`: clean dependency install and all 15 unit tests. No hosted release failure required a fix.

An anonymous fresh clone from the public organization repository passed installation and all 15 tests. The demo returned expected exit 1: historical dependency finding confirmed, real Gitleaks scan completed with no findings, template report generated without a paid API key.

Anonymous requests (no login cookies or Authorization header) returned HTTP 200 for the repository, sample report, fix evidence, readable diff, and first passing Actions run. The README links directly to that passing hosted run. Official paid DeepSeek remains untested.
