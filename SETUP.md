# Workstation quick start

Install Node.js 22+ (24+ for proxy support), Git, GitHub CLI and Gitleaks 8.30.1+.

Recommended history-preserving installation, with the downloaded bundle in your terminal's current folder:

```sh
git clone prosite-security-review-demo.bundle prosite-security-review-demo
cd prosite-security-review-demo
npm ci --ignore-scripts
npm test
npm run demo
```

The demo exits 1 because it intentionally confirms a historical fixture finding; that is expected. It prints the private report folder. Exit 2 means a scan could not complete; install Gitleaks and retry.

For an authorized client checkout:

```sh
gh auth login
npm run review -- --repo /absolute/path/to/client-checkout --github OWNER/REPO --authorized
```

No Codex or OpenClaw runtime is required. See README for export input, DeepSeek environment variables, local endpoints, explicit model-field approval, fix authorization, and recheck. See docs/publish.md to upload the public demo after creating the empty GitHub repository.
