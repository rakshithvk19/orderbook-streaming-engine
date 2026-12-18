#!/usr/bin/env bash
# PreToolUse on Bash: decides what happens to a git command that writes.
#
#   git add, git commit, git push   ask the user, one command at a time
#   any other git write             blocked
#   any git write by a subagent     blocked
#
# Reading commands, such as git status and git diff, pass.

set -uo pipefail

block() {
  echo "$1" >&2
  exit 2
}

event="$(cat)"
command="$(jq --raw-output '.tool_input.command // ""' <<< "$event")" ||
  block "git-writes.sh could not read the command, so the command is blocked."
agent="$(jq --raw-output '.agent_id // ""' <<< "$event")"

writes='add|commit|push|pull|fetch|switch|checkout|restore|reset|rebase|merge|cherry-pick|revert|stash|rm|mv|tag|branch|clean|apply|am'
options='([[:space:]]+(-[cC][[:space:]]+[^[:space:]]+|--[^[:space:]]+))*'
found="$(grep --only-matching --extended-regexp "(^|[^[:alnum:]_.-])git${options}[[:space:]]+(${writes})([^[:alnum:]_-]|$)" <<< "$command" |
  grep --only-matching --extended-regexp "(${writes})[^[:alnum:]_-]?$" |
  sed --regexp-extended 's/[^a-z]$//')"

test -n "$found" || exit 0
test -z "$agent" || block "Subagents never run a git command that writes. Report the command under Needs decision."

if grep --quiet --invert-match --line-regexp --extended-regexp 'add|commit|push' <<< "$found"; then
  block "Only git add, git commit and git push may run, each after the user approves. Hand this command to the user instead. For the current branch name, use git rev-parse --abbrev-ref HEAD"
fi
if [ "$(wc --lines <<< "$found")" -gt 1 ]; then
  block "Run git add, git commit and git push as separate commands, so the user approves each one."
fi

case "$found" in
  add) reason="Stage these files for the next commit?" ;;
  commit) reason="Create this commit on branch $(git rev-parse --abbrev-ref HEAD 2> /dev/null)?" ;;
  push) reason="Push to the remote repository? Other people can see the commits after this." ;;
esac
jq --null-input --arg reason "$reason" '{hookSpecificOutput: {
  hookEventName: "PreToolUse",
  permissionDecision: "ask",
  permissionDecisionReason: $reason
}}'
