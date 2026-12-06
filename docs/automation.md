# Review command contract, v2

Invoke `node /path/to/release/src/cli.js review --repo /absolute/checkout --github OWNER/REPO --authorized`.
Optional inputs: `--alerts /private/export.json`, `--out /private/result-root`, `--approve-model-fields`, `--prepare-fix package@exact-version`, `--test-command 'npm test'`.
Environment: PATH must contain git and gitleaks, plus gh unless using export. DEEPSEEK_API_KEY, DEEPSEEK_BASE_URL, DEEPSEEK_MODEL are optional. Never include credentials in arguments or automation logs.

Exit 0: all implemented checks completed with no findings. Exit 1: confirmed finding(s). Exit 2: at least one check unavailable/incomplete, or fix tests failed (findings may also exist). Exit 3: invocation/setup/fix prerequisite failure; no clean result implied. Always inspect exit status AND JSON. Reports may already exist if fix preparation fails.

stdout: one absolute output directory (use node directly, not npm, for machine parsing). stderr: generic invocation error without raw logs. Output: result.json (schemaVersion 2), report.md; optional fix.diff and fix/ worktree. Each run is unique. JSON checks use exact status values: `completed with no findings`, `completed with findings`, `not checked`. Findings include package, version, advisory, url, range, patched, severity, status, installed. repository and commit identify private review scope; workingTree discloses modified checkouts. reporting.mode distinguishes template from validated DeepSeek actions. fix status is independent of check status. No output directory should be published.

Recheck: invoke on the merged checkout and compare result.json against the prior run. No scheduler, daemon, merge automation, or OpenClaw bridge is part of v1.

Version 2 uses completed with findings / completed with no findings / not checked. The tool creates no pull requests, so repeated runs cannot duplicate PRs. Unique private directories keep runs separate. Publishing authentication is isolated by scripts/github-project.sh and is separate from client read authorization.
