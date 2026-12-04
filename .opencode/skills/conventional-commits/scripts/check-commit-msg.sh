#!/usr/bin/env bash
# Validate a commit message against payloop's Conventional Commits rules
# (see ../SKILL.md).
#
# Usage:
#   check-commit-msg.sh <message-file>
#   echo "feat(x): add y" | check-commit-msg.sh -
#
# Exit 0 = valid, 1 = invalid (reasons on stderr).
set -u

src="${1:--}"
if [ "$src" = "-" ]; then
  msg="$(cat)"
else
  msg="$(cat "$src")"
fi

header="$(printf '%s\n' "$msg" | sed -n '1p')"
second="$(printf '%s\n' "$msg" | sed -n '2p')"
errors=()

types='feat|fix|perf|refactor|docs|test|build|ci|chore|style|revert'
re="^(${types})(\\(([a-z0-9]+(-[a-z0-9]+)*)\\))?(!)?: (.+)$"

bang=""
if [[ ! "$header" =~ $re ]]; then
  errors+=("header must be '<type>(<scope>)!: <description>'; type is one of: ${types//|/, }; scope is lower-case kebab-case")
else
  bang="${BASH_REMATCH[5]}"
  desc="${BASH_REMATCH[6]}"
  [[ "$desc" =~ ^[a-z0-9] ]] || errors+=("description must start with a lower-case letter or digit")
  [[ "$desc" =~ \.$ ]] && errors+=("description must not end with a period")
fi

if [ "${#header}" -gt 72 ]; then
  errors+=("header is ${#header} characters; the limit is 72")
fi

if [ -n "$second" ]; then
  errors+=("line 2 must be blank (blank line between header and body)")
fi

has_footer=0
if printf '%s\n' "$msg" | grep -qE '^BREAKING[ -]CHANGE: '; then
  has_footer=1
fi
if [ "$bang" = "!" ] && [ "$has_footer" -eq 0 ]; then
  errors+=("'!' marks a breaking change but there is no 'BREAKING CHANGE:' footer")
fi
if [ "$bang" != "!" ] && [ "$has_footer" -eq 1 ]; then
  errors+=("'BREAKING CHANGE:' footer present but the header has no '!'")
fi

if [ "${#errors[@]}" -gt 0 ]; then
  echo "Invalid commit message: $header" >&2
  for e in "${errors[@]}"; do
    echo "  - $e" >&2
  done
  exit 1
fi
echo "ok: $header"
