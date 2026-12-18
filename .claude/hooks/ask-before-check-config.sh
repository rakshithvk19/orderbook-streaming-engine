#!/usr/bin/env bash
# PreToolUse on Edit and Write: asks the user before a change to an existing file
# that decides what the checks enforce. Editing the lint or compiler settings is
# the quickest way to turn a red check green without fixing the code.
#
# A new file passes. A subagent can't ask, so the PermissionRequest hook denies
# the edit and the subagent reports the edit under Needs decision.

set -uo pipefail

command -v jq > /dev/null || exit 0
path="$(jq --raw-output '.tool_input.file_path // ""')"
test -e "$path" || exit 0

case "$(basename "$path")" in
  eslint.config.* | .eslintrc* | .eslintignore | tsconfig*.json | \
    clippy.toml | .clippy.toml | rustfmt.toml | .rustfmt.toml | deny.toml) ;;
  *) exit 0 ;;
esac

jq --null-input --arg file "$(basename "$path")" '{hookSpecificOutput: {
  hookEventName: "PreToolUse",
  permissionDecision: "ask",
  permissionDecisionReason: ("\($file) decides what the checks enforce. Fix the code instead, unless the task is to change the check.")
}}'
