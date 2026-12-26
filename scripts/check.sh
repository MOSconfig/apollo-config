#!/usr/bin/env bash
# Repo gates. Usage: scripts/check.sh [all|<section>…]
# A section is added only in the task that creates its inputs.
set -euo pipefail
cd "$(dirname "$0")/.."

SECTIONS=(json test theme settings user keys ctx gitignore files docs wiki privacy logo)

fail() { echo "FAIL $SECTION: $*" >&2; exit 1; }

check_json() {
  local f
  while IFS= read -r -d '' f; do
    jq -e . "$f" >/dev/null 2>&1 || fail "$f is not valid JSON"
  done < <(git ls-files -z -- '*.json')
  while IFS= read -r -d '' f; do
    node --check "$f" 2>/dev/null || fail "node --check $f"
  done < <(git ls-files -z -c -o --exclude-standard -- 'test/*.js')
}

check_test() {
  npm test --silent >/dev/null 2>&1 || fail "npm test failed (run npm test for details)"
}

check_theme() {
  node --test test/theme.test.js >/dev/null 2>&1 || fail "themes/apollo.json differs from the A1 theme (run node --test test/theme.test.js)"
}

check_settings() {
  cmp -s user/settings.json data/owner-settings.json || fail "user/settings.json differs from data/owner-settings.json"
}

# Owner paths and real Herdr ids: the macOS home and temp roots, and sp/tb + 32 hex ids. This is the only
# line that may hold the pattern; check_privacy exempts it and nothing else.
PRIVACY_PATTERN='/Users/|/var/folders/|(^|[^0-9A-Za-z])(sp|tb)[0-9a-f]{32}([^0-9A-Za-z]|$)'

# user/ must hold no tokens and no owner paths.
USER_SECRETS="$PRIVACY_PATTERN"'|gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}|xox[baprs]-|AKIA[0-9A-Z]{16}|"(token|api_?key|secret|password)"[[:space:]]*:'
check_user() {
  [ -d user ] || fail "user/ is missing"
  local hits
  hits=$(grep -rnE "$USER_SECRETS" user/ || true)
  [ -z "$hits" ] || fail "user/ has a token or an owner path: $(printf '%s' "$hits" | cut -d: -f1,2 | tr '\n' ' ')"
}

check_keys() {
  node --test test/keys.test.js >/dev/null 2>&1 || fail "user/keys.json differs from the A1 keys table or from scripts/gen-keys.sh (run node --test test/keys.test.js)"
}

check_ctx() {
  [ -x agent/herdr-context.sh ] || fail "agent/herdr-context.sh is missing or not executable"
  node --test test/context.test.js >/dev/null 2>&1 || fail "agent/herdr-context.sh output is wrong (run node --test test/context.test.js)"
}

check_gitignore() {
  local p
  for p in .DS_Store docs/specs/x.md; do
    git check-ignore -q "$p" || fail ".gitignore does not cover $p"
  done
}

REQUIRED_FILES="themes/apollo.json user/settings.json user/keys.json user/keys.overrides.json user/keys.windows.json
agent/herdr-context.sh agent/herdr-context.ps1 data/herdr-default-keys.json
scripts/check.sh scripts/gen-keys.sh scripts/in-clone.sh scripts/gen-logo.sh scripts/set-app-icon.sh
assets/logo/apollo.svg assets/logo/apollo.icns .gitignore .github/workflows/ci.yml
README.md LICENSE CLAUDE.md wiki/Home.md wiki/Home-zh-CN.md wiki/_Sidebar.md"
check_files() {
  local f
  for f in $REQUIRED_FILES; do [ -f "$f" ] || fail "missing $f"; done
}

# README, LICENSE and CLAUDE.md match the repo; docs/ is not tracked.
check_docs() {
  node --test test/docs.test.js test/tree.test.js >/dev/null 2>&1 \
    || fail "the docs are out of date (run node --test test/docs.test.js test/tree.test.js)"
}

# wiki/: every page has its -zh-CN pair with the same headings and facts; _Sidebar.md links every page.
check_wiki() {
  node --test test/wiki.test.js >/dev/null 2>&1 || fail "the wiki is out of date (run node --test test/wiki.test.js)"
}

# No tracked file holds an owner path or a real space/tab id (scripts/check.sh's pattern line is exempt).
check_privacy() {
  local self hits
  self=$(grep -n '^PRIVACY_PATTERN=' scripts/check.sh | cut -d: -f1)
  [ -n "$self" ] || fail "scripts/check.sh has no PRIVACY_PATTERN line"
  hits=$(git grep -n -I -E "$PRIVACY_PATTERN" -- . | awk -F: -v n="$self" '!($1 == "scripts/check.sh" && $2 == n)' || true)
  [ -z "$hits" ] || fail "owner path or real id in: $(printf '%s' "$hits" | cut -d: -f1,2 | head -5 | tr '\n' ' ')"
}

# The icon: the SVG is pinned; apollo.icns matches a fresh rsvg-convert render of it.
check_logo() {
  node --test test/logo.test.js >/dev/null 2>&1 || fail "the logo assets drifted from assets/logo/apollo.svg (run scripts/gen-logo.sh)"
}

run_section() {
  SECTION=$1
  declare -F "check_$SECTION" >/dev/null || { echo "FAIL $SECTION: unknown section" >&2; exit 1; }
  "check_$SECTION"
  echo "ok $SECTION"
}

[ "$#" -gt 0 ] || set -- all
for arg in "$@"; do
  if [ "$arg" = all ]; then
    for s in "${SECTIONS[@]}"; do run_section "$s"; done
  else
    run_section "$arg"
  fi
done
