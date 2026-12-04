#!/usr/bin/env bash
# Check that feature <slug> is ready for a pull request (see ../SKILL.md).
#
# Usage: check-pr-ready.sh <slug>
#
# Exit 0 = ready, 1 = not ready (reasons on stderr),
#      2 = an open PR already exists (URL on stdout),
#      3 = repo is ready but gh is missing or not authenticated.
set -u

slug="${1:-}"
if [ -z "$slug" ]; then
  echo "usage: check-pr-ready.sh <slug>" >&2
  exit 1
fi

branch="feat/${slug}"
spec="docs/features/${slug}.md"
errors=()

root="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "not a git repository" >&2; exit 1; }
cd "$root" || exit 1

current="$(git rev-parse --abbrev-ref HEAD)"
[ "$current" = "$branch" ] || errors+=("current branch is '$current', expected '$branch'")

[ -z "$(git status --porcelain)" ] || errors+=("working tree is not clean; commit or stash first")

if [ -f "$spec" ]; then
  status="$(sed -n '/^---$/,/^---$/{s/^status:[[:space:]]*\([a-z-]*\).*/\1/p}' "$spec" | head -n1)"
  [ "$status" = "done" ] || errors+=("$spec has status '${status:-<none>}', expected 'done' (run /finish first)")
else
  errors+=("$spec does not exist")
fi

if [ -d .work ]; then
  extra="$(find .work -mindepth 1 ! -path .work/README.md | head -n5)"
  [ -z "$extra" ] || errors+=(".work/ must hold only README.md; found: $(echo "$extra" | tr '\n' ' ')")
fi

git ls-remote --exit-code --heads origin main >/dev/null 2>&1 \
  || errors+=("cannot reach origin or origin has no 'main' branch")

if [ "${#errors[@]}" -gt 0 ]; then
  printf 'not ready: %s\n' "${errors[@]}" >&2
  exit 1
fi

if ! command -v gh >/dev/null 2>&1 || ! gh auth status >/dev/null 2>&1; then
  echo "ready, but gh is missing or not authenticated; hand the title and body to the human" >&2
  exit 3
fi

existing="$(gh pr list --head "$branch" --state open --json url --jq '.[0].url' 2>/dev/null)"
if [ -n "$existing" ]; then
  echo "$existing"
  exit 2
fi

echo "ready: $branch"
exit 0
