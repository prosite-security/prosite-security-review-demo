# Workstation setup

Install Node.js 22+ (24+ on proxy-only networks), Git, GitHub CLI and Gitleaks 8.30.1+.

```sh
git clone https://github.com/prosite-security/prosite-security-review-demo.git
cd prosite-security-review-demo
npm ci --ignore-scripts
npm test
npm run demo
```

The demo prints a private output directory and exits 1 for its intentional historical finding. Exit 2 indicates at least one unavailable check.

```sh
npm run review -- --repo /absolute/client-checkout --github OWNER/REPO --authorized --alerts /private/owner-export.json
```

Omit --alerts to collect through GitHub CLI with a selected client-authorized read credential. Do not change your default login just to publish this demo: see docs/organization-publishing.md. DeepSeek is optional; README documents environment variables and explicit field approval. No Codex or OpenClaw runtime is required.
