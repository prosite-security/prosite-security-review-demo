# Publish the prepared demo to GitHub

GitHub's connected integration rejected repository creation (`Resource not accessible by integration (createRepository)`). The owner chose a downloadable release instead. No GitHub demo URL or Actions run has been verified.

To finish: create **treesbeats/prosite-security-review-demo** as an empty **public** repository, without a README. Unzip the release, follow README setup, then:

```sh
git remote add origin https://github.com/treesbeats/prosite-security-review-demo.git
git push -u origin main
```

Use your workstation `gh auth login` / Git credential manager with write access. For a downloadable Git bundle, `git clone prosite-security-review-demo.bundle prosite-security-review-demo` preserves the history and sample commit reference; then run npm ci.

The README's three top links are relative and resolve to included files. After upload, open these signed out and verify the Actions result before sharing:
- https://github.com/treesbeats/prosite-security-review-demo
- https://github.com/treesbeats/prosite-security-review-demo/blob/main/docs/sample-report.md
- https://github.com/treesbeats/prosite-security-review-demo/blob/main/docs/fix.md
- https://github.com/treesbeats/prosite-security-review-demo/actions

These are intended URLs, not currently published links. Keep all client output outside this public repository.
