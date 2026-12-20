#!/bin/sh
# M1 tooling, CHECK-1. Preserve failure status and keep diagnostics local.
set -eu
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
export TMPDIR="$tmp" PATH="$tmp:$PATH"
cat > "$tmp/npm" <<'STUB'
#!/bin/sh
echo "private diagnostic for $*"
[ "$*" != "run typecheck" ]
STUB
cp "$tmp/npm" "$tmp/go"
chmod +x "$tmp/npm" "$tmp/go"
if output=$(./scripts/check 2>&1); then exit 1; fi
echo "$output"
echo "$output" | grep -q '^FAIL typecheck'
echo "$output" | grep -q '^PASS jest'
if echo "$output" | grep -q 'private diagnostic'; then exit 1; fi
grep -q 'private diagnostic for run typecheck' "$tmp"/mini-trading.*/typecheck.log
./scripts/check server | grep -q '^PASS race'
if ./scripts/check unknown >/dev/null 2>&1; then exit 1; fi
