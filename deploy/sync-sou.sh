#!/bin/bash
# Runs as www on the web server. The game is never built or executed here.
set -euo pipefail
test "$(id -un)" = www
base=/www/sou-deploy
site=/www/wwwroot/sou.irun.top
export HOME="$base/cache" GIT_TERMINAL_PROMPT=0
export PATH="$base/git-core/usr/bin:/usr/bin:/bin"
export GIT_EXEC_PATH="$base/git-core/usr/libexec/git-core"
export GIT_TEMPLATE_DIR="$base/git-core/usr/share/git-core/templates"
cd "$HOME/releases.git"
exec 9>"$HOME/sync.lock"
flock -n 9 || exit 0

# Fetch both refs together. Ignore an older release while a newer build is pending.
timeout 48 git -c http.lowSpeedLimit=2 -c http.lowSpeedTime=18 fetch -q --no-tags --no-recurse-submodules origin \
  refs/heads/main:refs/remotes/origin/main \
  refs/heads/sou-live:refs/remotes/origin/sou-live
source_sha=$(git rev-parse --verify refs/remotes/origin/main)
release=$(git rev-parse --verify refs/remotes/origin/sou-live)
test "$(git cat-file -s "$release:index.sha256")" -eq 65
expected=$(git cat-file blob "$release:index.sha256")
[[ "$expected" =~ ^[0-9a-f]{64}$ ]]
if [[ -f "$site/index.html" ]] && [[ "$(sha256sum "$site/index.html" | cut -d ' ' -f 1)" == "$expected" ]]; then
  echo "Already serving release $release"
  exit 0
fi
test "$(git cat-file -s "$release:index.html")" -le 10485760
tmp=$(mktemp "$site/.sou-XXXXXXXX")
trap 'rm -f -- "$tmp"' EXIT
git cat-file blob "$release:index.html" > "$tmp"
printf '%s  %s\n' "$expected" "$tmp" | sha256sum -c -
grep -qi '<!doctype html>' "$tmp"
grep -qi '</html>' "$tmp"
if [[ "$(tail -n 1 "$tmp")" != "<!-- main $source_sha -->" ]]; then
  echo "Waiting for tested build of main $source_sha"
  exit 0
fi
chmod 0644 "$tmp"
mv -fT -- "$tmp" "$site/index.html"
echo "Published sou.irun.top main $source_sha ($release)"
