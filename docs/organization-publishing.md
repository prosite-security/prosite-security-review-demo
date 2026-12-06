# Publishing through the existing account to the organization

The signed-in user and destination owner are separate. Use the existing authenticated GitHub account (currently treesbeats). The only permitted destination is the organization prosite-security and its repository prosite-security-review-demo.

```sh
bash scripts/github-project.sh verify prosite-security treesbeats
bash scripts/github-project.sh configure prosite-security treesbeats
bash scripts/github-project.sh create prosite-security treesbeats
bash scripts/github-project.sh push prosite-security treesbeats
```

`verify` reads the signed-in username, confirms the owner's exact login and Organization type, and requires GitHub's `viewerCanCreateRepositories` capability to be true. `create` and `push` repeat these checks immediately before remote writes. Existing repositories must also have the exact full name, organization owner, public visibility and write permission. Any mismatch or unavailable permission check stops the operation. A different destination is always rejected, including a personal repository owned by the signed-in user.

No login, account switch, credential storage change or global Git configuration is performed. `configure` changes only this checkout's Git author name and GitHub no-reply email, using the signed-in person's ID. Push supplies a credential helper for that command only and uses the verified credential-free HTTPS URL directly, preserving every existing remote.

If GitHub reports viewerCanCreateRepositories=false, stop and ask an organization owner to grant public-repository creation permission and authorize the connected GitHub app for the organization. Do not attempt creation or substitute another owner. Credentials must never be placed in remote URLs, logs, commits or chat.

Client-review read credentials remain separate from demo-publishing permission. Owner exports need no GitHub login. DeepSeek credentials stay in the workstation environment or secret store; the paid hosted API remains untested until explicitly verified.

If creation still returns Resource not accessible by integration after organization authorization is verified, the integration does not support that creation operation. An organization member with permission can create the empty public repository in GitHub, leaving initialization off. Rerunning `create` then verifies the existing owner/type/visibility/push permission without duplicating it; `push` uploads the prepared release.
