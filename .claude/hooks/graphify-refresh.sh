#!/usr/bin/env bash
# Keeps the graphify code graph on the code that is checked out now.
#
# Usage: graphify-refresh.sh <session|prompt|agent|manual>   (hook event JSON on stdin)
#
#   session  SessionStart: always update.
#   prompt   UserPromptSubmit: update before /fix or /feature. On any other
#            prompt, update only when HEAD or the branch changed since the last
#            build (a commit, a pull or a branch switch in the user's terminal).
#   agent    PreToolUse on the Agent tool: update only when HEAD or the branch
#            changed, so no subagent starts on a stale graph.
#   manual   Run by hand: always update, and build the graph when there is none.
#
# Never blocks the event: a failed update is reported as a message, exit 0.

set -uo pipefail

mode="${1:-}"
event="{}"
test "$mode" = manual || event="$(cat)"
project="${CLAUDE_PROJECT_DIR:-$PWD}"
graph_dir="$project/graphify-out"

# A clone without graphify or jq still works: the code-graph rule falls back to grep.
command -v graphify > /dev/null && command -v jq > /dev/null || exit 0
test "$mode" = manual || test -f "$graph_dir/graph.json" || exit 0
cd "$project" || exit 0
mkdir --parents "$graph_dir"

head_now="$(git rev-parse --abbrev-ref HEAD) $(git rev-parse HEAD)"
head_before="$(cat "$graph_dir/.claude-last-head" 2>/dev/null)"

reason=""
case "$mode" in
  session) reason="session start" ;;
  manual) reason="manual" ;;
  prompt)
    if jq --raw-output '.prompt // ""' <<< "$event" |
      grep --quiet --extended-regexp '^[[:space:]]*/(fix|feature)([[:space:]]|$)'; then
      reason="new piece of work"
    elif [ "$head_now" != "$head_before" ]; then
      reason="HEAD moved"
    fi
    ;;
  agent) test "$head_now" = "$head_before" || reason="HEAD moved before a subagent" ;;
  *) echo "usage: $0 <session|prompt|agent|manual>" >&2 ;;
esac
test -n "$reason" || exit 0

say() {
  jq --null-input --arg msg "$1" '{systemMessage: $msg}'
}

# One writer at a time: a second hook waits for the first.
exec 9> "$graph_dir/.claude-update.lock"
if ! flock --wait 60 9; then
  say "Code graph not updated ($reason): another update held the lock for 60 s"
  exit 0
fi

# After a commit, pull or branch switch the graph must match the new checkout,
# even when that has fewer nodes, so --force. Otherwise graphify's shrink guard
# stays on.
force=()
test "$head_now" = "$head_before" || force=(--force)

if output="$(graphify update . "${force[@]}" 2>&1)"; then
  printf '%s\n' "$head_now" > "$graph_dir/.claude-last-head"
  say "Code graph updated ($reason) on ${head_now%% *}"
else
  say "Code graph update failed ($reason): $(tail --lines=1 <<< "$output"). Graph answers may be stale. Run .claude/hooks/graphify-refresh.sh manual to retry."
fi
exit 0
