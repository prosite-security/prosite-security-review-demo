#!/usr/bin/env bash
# Project-scoped GitHub authentication; never uses inherited account tokens.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
project_root=$(pwd -P)
project_git_dir=$(git rev-parse --absolute-git-dir)
export GH_CONFIG_DIR="$project_git_dir/prosite-gh"
export GH_HOST=github.com
unset GH_TOKEN GITHUB_TOKEN GH_ENTERPRISE_TOKEN GITHUB_ENTERPRISE_TOKEN
mkdir -p "$GH_CONFIG_DIR"
chmod 700 "$GH_CONFIG_DIR"
action=${1:-verify}
expected=${2:-}
if [[ ! "$expected" =~ ^[A-Za-z0-9][A-Za-z0-9-]{0,38}$ ]] || [[ "$(printf %s "$expected" | tr '[:upper:]' '[:lower:]')" == treesbeats ]]; then
  echo 'Supply the actual newly registered GitHub username; the previous account is not permitted.' >&2
  exit 3
fi
if [[ "$action" == login ]]; then
  # User completes device/browser authentication directly with GitHub.
  gh auth login --hostname github.com --git-protocol https --web
fi
actual=$(gh api user --jq .login)
if [[ "$(printf %s "$actual" | tr '[:upper:]' '[:lower:]')" != "$(printf %s "$expected" | tr '[:upper:]' '[:lower:]')" ]]; then
  echo 'Authenticated username does not match intended new owner. No repository was created or pushed.' >&2
  exit 3
fi
printf 'Verified GitHub account: %s\n' "$actual"
repo="$actual/prosite-security-review-demo"
remote_url="https://github.com/$repo.git"
case "$action" in
  login|verify) ;;
  configure)
    account_id=$(gh api user --jq .id)
    git config --local user.name 'ProSite Cybersecurity'
    git config --local user.email "$account_id+$actual@users.noreply.github.com"
    ;;
  create)
    # Recheck identity immediately before the write. No fallback to another account.
    [[ "$(gh api user --jq .login)" == "$actual" ]]
    if ! gh repo view "$repo" --json nameWithOwner >/dev/null 2>&1; then
      gh repo create "$repo" --public --description 'ProSite Cybersecurity agency security review demo'
    fi
    owner=$(gh api "repos/$repo" --jq .owner.login)
    visibility=$(gh api "repos/$repo" --jq .visibility)
    [[ "$owner" == "$actual" && "$visibility" == public ]] || { echo 'Owner or visibility mismatch.' >&2; exit 3; }
    ;;
  push)
    [[ "$(gh api user --jq .login)" == "$actual" ]]
    [[ "$(gh api "repos/$repo" --jq .owner.login)" == "$actual" ]]
    [[ "$(gh api "repos/$repo" --jq .visibility)" == public ]]
    [[ "$(git config --local user.email)" == "$(gh api user --jq .id)+$actual@users.noreply.github.com" ]] || { echo 'Run configure for this verified account first.' >&2; exit 3; }
    if git remote get-url prosite-new-account >/dev/null 2>&1; then
      [[ "$(git remote get-url prosite-new-account)" == "$remote_url" ]] || { echo 'Existing project remote mismatch; left unchanged.' >&2; exit 3; }
    else
      git remote add prosite-new-account "$remote_url"
    fi
    # Override credential helpers for this command only. Never run gh auth setup-git.
    git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push prosite-new-account main
    ;;
  *) echo 'Usage: bash scripts/github-project.sh login|verify|configure|create|push NEW_USERNAME' >&2; exit 3 ;;
esac
