# Separate GitHub identity for this project

1. Complete https://github.com/signup directly. Try prosite-security, or choose the actual handle GitHub accepts. Enter email, password, verification codes, terms acceptance and recovery details only into GitHub. Save recovery codes yourself.
2. In this release checkout, run the following with the actual new username (not the preferred name unless registration succeeded):

```sh
bash scripts/github-project.sh login ACTUAL_NEW_USERNAME
bash scripts/github-project.sh verify ACTUAL_NEW_USERNAME
bash scripts/github-project.sh configure ACTUAL_NEW_USERNAME
```

The login command opens GitHub's device flow. Sign in to the NEW account in a separate browser profile if needed; leave your usual profile and default CLI login alone. The script unsets inherited GitHub token variables only in its own subprocess, uses GH_CONFIG_DIR inside this checkout's .git directory, and never runs global Git configuration or gh auth setup-git. Git author identity is set with --local after verifying the authenticated account ID/login, using GitHub's no-reply address. GH CLI uses the OS credential store when available; inspect its authentication-storage warning during login. On systems without a credential store, protect the private project GH_CONFIG_DIR on encrypted storage and never share it. Never paste tokens into chat, command arguments, remote URLs, or committed files.

After verification and review of the release:

```sh
bash scripts/github-project.sh create ACTUAL_NEW_USERNAME
bash scripts/github-project.sh push ACTUAL_NEW_USERNAME
```

Each mutation checks the live authenticated username and intended owner. Push uses the separate prosite-new-account remote; it refuses to change an existing remote with a different URL. All GitHub URLs are credential-free. No fallback to the previous account is allowed. Existing remotes, default login, global Git identity, and global credential helpers remain unchanged.

Collection from client repositories is a separate read-only authorization: owner exports work without GitHub login. If collecting live alerts, use a client-approved read token from your workstation secret store in the command's environment or a separately scoped GitHub CLI profile. The model never receives that credential.
