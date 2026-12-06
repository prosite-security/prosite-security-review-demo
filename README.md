# ProSite Cybersecurity

**[Read the sample report](docs/sample-report.md) · [See the fix](docs/fix.md) · [View the passing test](https://github.com/prosite-security/prosite-security-review-demo/actions/runs/47602898950)**

A division of ProSite Creations. A **$249 GitHub Security Review** helps agency owners maintaining client websites decide which alerts deserve attention. One JS/TS repository, one prioritized report, one applicable routine dependency fix for developer approval, and one recheck after merge. No automatic merge.

## Workstation setup

Requires Node.js 22+, npm, Git, GitHub CLI (`gh`) and Gitleaks 8.30.1 or later. macOS: `brew install node git gh gitleaks`. On Linux or Windows install the matching official Gitleaks release from https://github.com/gitleaks/gitleaks/releases and verify its published SHA256 checksum; put the binary on PATH. Windows users can run the tool in WSL. The optional fix workflow uses `sh`.

Clone the public release:

```sh
git clone https://github.com/prosite-security/prosite-security-review-demo.git
cd prosite-security-review-demo
npm ci --ignore-scripts
npm test
```

No Codex, hosted worker, or OpenClaw process is needed. [Organization publishing](docs/organization-publishing.md) preserves existing logins, global Git settings and remotes.

**Command 1 — agency demo (no paid key):**

```sh
npm run demo
```

Expected exit status: **1**, because the historical fixture intentionally confirms a finding. The printed directory contains report.md and result.json. Missing Gitleaks produces **2**, never a clean report. Vulnerable lodash is JSON fixture data only; `npm ci` installs fixed lodash 4.18.1.

**Command 2 — authorized client review:**

```sh
npm run review -- --repo /absolute/path/to/client-checkout --github OWNER/REPO --authorized
```

For client collection use an explicitly selected read-only credential or owner export. For organization publishing use the existing authenticated account and `bash scripts/github-project.sh verify prosite-security treesbeats`; the GitHub CLI uses the OS credential store where available. Grant read access to that repository and Dependabot alerts. Never paste tokens into reports or commit them. For an owner-provided export, add `--alerts /private/path/alerts.json`. The owner can run `node scripts/export-alerts.mjs OWNER/REPO /private/new-alerts.json` from this release checkout. It reads every page and writes a minimal JSON array only after successful collection; a permissions failure never creates an empty export. The destination directory must exist and the filename must be new. No source code is exported. Ask the owner to confirm repository, date, and completeness; exports do not independently prove completeness. Network access to public GitHub advisories is required for client verification. On a proxy-only network, use Node 24+ and set `NODE_USE_ENV_PROXY=1` with your normal HTTPS_PROXY configuration.

Read-only collection does not install dependencies, run project scripts, edit client files or write to GitHub. Checks support npm package-lock v2/v3 (including nested lockfiles referenced by alerts); unsupported formats and verification failures are marked **not checked**. Installed packages are compared if present; absent node_modules is explicitly reported as lockfile-only evidence. A clean alert list means no open alert findings, not a full dependency audit. Gitleaks scans both history and working files; counts can overlap.

## Authorized routine fix and recheck

For a confirmed **root direct dependency**, add an exact compatible version and an explicitly authorized project test command:

```sh
npm run review -- --repo /absolute/path/to/client-checkout --github OWNER/REPO --authorized --prepare-fix lodash@4.18.1 --test-command 'npm test'
```

Requires clean checkout, same major version, and a target outside the verified advisory range. A unique branch and worktree are created in the private output folder. npm installs with lifecycle scripts disabled. Your explicitly supplied test command executes project code: only use on an authorized, trusted checkout. Check result.json's fix status and fix.diff; failed tests never mean ready to merge. Changes remain uncommitted for developer inspection. Transitive, workspace, major-version and unsupported fixes require manual developer work. Maintainer commits/pushes/merges; this tool does none of those. After merge, update your checkout and rerun Command 2. Compare commit and advisory/package/version tuples in result.json. Keep reports separate; do not overwrite the previous review.

## DeepSeek reporting and privacy

Default: clearly labeled evidence template. To use official DeepSeek, set `DEEPSEEK_API_KEY` in your terminal environment (or load it from your OS secret store), optionally `DEEPSEEK_MODEL=deepseek-chat`, and add `--approve-model-fields`. `DEEPSEEK_BASE_URL` defaults to `https://api.deepseek.com`; for a compatible local server use e.g. `http://127.0.0.1:1234/v1` and your local model name. The base URL must precede `/chat/completions`. HTTP is limited to loopback; hosted endpoints require HTTPS. Requests do not follow redirects.

Approval sends **only public-advisory-verified package name, version, GHSA identifier, severity and first patched version** for confirmed findings. No repository/client identifiers, source, logs, secret results, filenames, or raw advisory descriptions enter prompts. The model has no tools or write access. It returns a constrained action choice with exact evidence echoes. Every package, version, advisory, severity and patched version must match before rendering; otherwise the template is used. The model cannot add narrative claims. Failure/unavailability does not erase findings or make scanning clean. Official paid API not required for demo.

Reports stay in `~/.prosite-security/results/review-<random>/` (directory mode 0700, files 0600 on POSIX). Use a private encrypted workstation account and disk; do not place output in shared/cloud-synced folders. `--out` selects another private root outside the client checkout. Each run gets a new directory. No telemetry or uploads except explicitly approved model fields and read-only GitHub/advisory requests. Raw scanner reports are temporary, redacted, and deleted; persistent secret evidence is status/count only. This intentionally requires local investigation to locate and rotate secrets.

## Two-minute sales walkthrough

**0:00–0:30** “GitHub alerts are useful, but an agency owner still has to decide what deserves a developer’s time. For $249, we review one JavaScript or TypeScript repository and give you a prioritized one-page report.” Open **Read the sample report**.

**0:30–1:00** “This is a fictional agency, with a genuine published lodash advisory. The historical lockfile shows 4.17.20. We verify that version against GitHub’s affected range, rather than relying on the alert headline. The old package is data only; we never run it.” Open the advisory link.

**1:00–1:30** Open **See the fix**. “The executable example uses 4.18.1. Here is the readable version diff and the test preserving escaped client headlines. We prepare one applicable routine dependency fix separately. Your developer approves and merges it.” Open **View the passing test**.

**1:30–2:00** “We scan locally for exposed secrets and clearly label anything we couldn’t check. After your developer merges, we recheck the new commit. To start, send your business name, email and what you want reviewed. We arrange access privately—no passwords or tokens in the inquiry form.”

## Future automation / OpenClaw contract

Command, inputs and exit codes are in [automation.md](docs/automation.md). No OpenClaw integration is installed. [Validation](docs/validation.md) distinguishes local tests from hosted services that were not tested.
