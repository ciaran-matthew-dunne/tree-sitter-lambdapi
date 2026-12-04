#!/bin/sh
# Parse every .lp file under the given directories with this grammar and
# report the files that contain ERROR or MISSING nodes.
#
# Usage: scripts/parse-corpus.sh DIR...
# Example (Lambdapi sources and the installed standard library):
#   scripts/parse-corpus.sh ~/lambdapi/tests/OK "$(opam var lib)/lambdapi/lib_root/Stdlib"
#
# Uses $TREE_SITTER, or tree-sitter on the PATH, or the npm devDependency.
set -u
grammar_dir=$(cd "$(dirname "$0")/../grammars" && pwd) || exit 2
if [ -n "${TREE_SITTER:-}" ]; then TS=$TREE_SITTER
elif command -v tree-sitter >/dev/null 2>&1; then TS=tree-sitter
else TS="npx --no-install tree-sitter"; fi
[ $# -gt 0 ] || { echo "usage: $0 DIR..." >&2; exit 2; }
list=$(mktemp) || exit 2
trap 'rm -f "$list"' EXIT
for dir in "$@"; do
  [ -d "$dir" ] || { echo "not a directory: $dir" >&2; exit 2; }
done
for dir in "$@"; do find "$(cd "$dir" && pwd)" -name '*.lp'; done | sort > "$list"
cd "$grammar_dir" || exit 2
total=0; failed=0
while IFS= read -r f; do
  total=$((total + 1))
  if ! $TS parse -q "$f" >/dev/null 2>&1; then
    failed=$((failed + 1)); echo "FAIL $f"
  fi
done < "$list"
echo "$failed of $total files failed to parse"
[ "$failed" -eq 0 ]
