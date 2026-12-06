# Release links and publication

- [Public repository](https://github.com/treesbeats/prosite-security-review-demo)
- [Sample report](https://github.com/treesbeats/prosite-security-review-demo/blob/main/docs/sample-report.md)
- [Verified fix](https://github.com/treesbeats/prosite-security-review-demo/blob/main/docs/fix.md)
- [GitHub test runs](https://github.com/treesbeats/prosite-security-review-demo/actions/workflows/test.yml)
- [Live cybersecurity page](https://prositecreations.com/cybersecurity)

For future releases, run `npm ci --ignore-scripts`, `npm test`, and the demo with Gitleaks installed. The demo exits 1 for its intentional historical finding. Review the diff, push the approved release, and wait for GitHub Actions to pass. Open the README links signed out before sharing. Keep client results and credentials outside this public repository.

The downloadable Git bundle preserves the release history and sample commit reference. Clone it with `git clone prosite-security-review-demo.bundle prosite-security-review-demo`, then run `npm ci --ignore-scripts`.

Current hosted CI limitation: GitHub reports an account billing lock and does not start the test job. Local fresh-GitHub-clone validation passes; see [validation evidence](validation.md). Resolve the account billing issue and rerun the latest Actions workflow before claiming a hosted green build.
