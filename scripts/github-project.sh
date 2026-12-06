#!/usr/bin/env bash
# Use the existing GitHub identity; allow publishing only to this organization.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
export GH_HOST=github.com
# Do not log in, switch accounts, alter GH_CONFIG_DIR or modify global Git settings.
action=${1:-verify}
destination=${2:-}
expected_user=${3:-}
fail() { printf '%s\n' "$1" >&2; exit 3; }
[[ "$destination" == prosite-security ]] || fail 'Destination must be exactly prosite-security; no other owner is permitted.'
[[ "$expected_user" =~ ^[A-Za-z0-9][A-Za-z0-9-]{0,38}$ ]] || fail 'Supply the expected signed-in username separately from the organization.'
case "$action" in verify|configure|create|push) ;; *) fail 'Usage: bash scripts/github-project.sh verify|configure|create|push prosite-security SIGNED_IN_USER';; esac
repo='prosite-security/prosite-security-review-demo'
remote_url="https://github.com/$repo.git"
verify_destination() {
  actual=$(gh api user --jq .login)
  [[ "$actual" == "$expected_user" ]] || fail 'Signed-in user mismatch. No remote write performed.'
  org=$(gh api orgs/prosite-security --jq '[.login,.type] | @tsv')
  [[ "$org" == $'prosite-security\tOrganization' ]] || fail 'Destination is not the exact verified organization.'
  capability=$(gh api graphql -f 'query={ viewer { login } organization(login:"prosite-security") { login viewerCanCreateRepositories } }' --jq '.data | [.viewer.login,.organization.login,(.organization.viewerCanCreateRepositories|tostring)] | @tsv')
  [[ "$capability" == "$actual"$'\tprosite-security\ttrue' ]] || fail 'Current connection cannot verify permission to create repositories in prosite-security. No remote write performed.'
  printf 'Verified signed-in user: %s; organization: prosite-security; repository creation: allowed\n' "$actual"
}
verify_repo() {
  details=$(gh api "repos/$repo" --jq '[.full_name,.owner.login,.owner.type,.visibility,(.permissions.push|tostring)] | @tsv')
  [[ "$details" == $'prosite-security/prosite-security-review-demo\tprosite-security\tOrganization\tpublic\ttrue' ]] || fail 'Repository owner, organization type, visibility or push permission mismatch.'
}
verify_destination
case "$action" in
  verify) ;;
  configure)
    account_id=$(gh api user --jq .id)
    git config --local user.name 'ProSite Cybersecurity'
    git config --local user.email "$account_id+$actual@users.noreply.github.com"
    ;;
  create)
    if gh repo view "$repo" --json nameWithOwner >/dev/null 2>&1; then
      verify_repo
    else
      verify_destination
      if ! gh repo create "$repo" --public --description 'ProSite Cybersecurity agency security review demo'; then
        fail 'GitHub refused repository creation through this connection. Create the empty public prosite-security/prosite-security-review-demo in GitHub, then rerun this helper. No other destination will be used.'
      fi
      verify_repo
    fi
    ;;
  push)
    verify_repo
    verify_destination
    # Credential helper applies only to this command; remote URLs contain no secrets.
    # A direct verified URL leaves every pre-existing repository remote unchanged.
    git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push "$remote_url" main:refs/heads/main
    ;;
esac
