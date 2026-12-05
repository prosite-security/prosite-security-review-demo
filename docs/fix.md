# Verified dependency update

Fictional Harbor Agency: historical data only. No vulnerable version is installed or executed by this release.

| Evidence | Before | After |
|---|---|---|
| Lockfile version | lodash 4.17.20 | lodash 4.18.1 |
| GHSA-35jh-r3h4-6jhm range `< 4.17.21` | Affected | Outside range |
| Executable code | None; fixture JSON only | Current default branch |

[Published advisory](https://github.com/advisories/GHSA-35jh-r3h4-6jhm) · [Before fixture](../fixtures/historical-lock.json) · [After lockfile](../package-lock.json) · [Readable diff](fix.diff) · [Passing test evidence](validation.md)

The advisory's first patched release is 4.17.21. We use the newer 4.18.1 release. The project headline test checks that `<Harbor>` renders as `&lt;Harbor&gt;`. The separate version regression test confirms the old version is affected and the fixed version is outside the advisory range. These are compatibility/version checks, not an exploitability demonstration. No claim is made that the fictional application exposed the vulnerable template option.

A real client fix is prepared in a separate branch/worktree only with explicit command-line authorization. The maintainer reviews the diff, tests and merge. Recheck the merged commit with the same review command.
