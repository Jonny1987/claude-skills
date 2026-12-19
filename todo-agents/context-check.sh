#!/bin/bash
# Measures how full a context is, from the session's transcripts.
# Usage: context-check.sh [auto-compact threshold in tokens] [agent-id]
#   No agent-id: checks this session. Prints compacted=yes|no and mode=all (fresh: any To Do card)
#                or mode=related-only (compacted, or past the limit).
#   With agent-id: checks that worker subagent. Prints compacted=yes|no and reuse=yes (give it another card)
#                or reuse=no (compacted, or past the limit: start a new agent for the next card).
# Limit: TODO_CONTEXT_LIMIT or half the threshold, if lower.
threshold=${1:-400000}
agent=${2:-}
case "$threshold" in ''|*[!0-9]*) echo "status=unknown (threshold must be a number of tokens)"; exit 0;; esac
sid=${CLAUDE_CODE_SESSION_ID:-none}

if [ -n "$agent" ]; then
  case "$agent" in *[!A-Za-z0-9_-]*) echo "status=unknown (agent id has unexpected characters)"; exit 0;; esac
  f=$(ls -t ~/.claude/projects/*/"$sid"/subagents/agent-"$agent".jsonl 2>/dev/null | head -1)
  [ -n "$f" ] || f=$(find ~/.claude/projects -name "agent-$agent.jsonl" 2>/dev/null | head -1)
  [ -n "$f" ] || { echo "status=unknown (no transcript found for agent $agent)"; exit 0; }
  kind=agent
else
  f=$(ls -t ~/.claude/projects/*/"$sid".jsonl 2>/dev/null | head -1)
  [ -n "$f" ] || { echo "status=unknown (no transcript found for this session)"; exit 0; }
  kind=session
fi

jq -rRn --argjson threshold "$threshold" --argjson max "${TODO_CONTEXT_LIMIT:-200000}" --arg kind "$kind" --arg agent "$agent" '
  [inputs | fromjson? | select(type == "object") | select($kind == "agent" or .isSidechain != true)] as $e
  | ([$max, ($threshold / 2 | floor)] | min) as $limit
  | ([$e[] | select(.subtype == "compact_boundary" or .isCompactSummary == true)] | length) as $compacted
  | ([$e[] | [(.type // ""), (.subtype // "")] + keys | .[] | select(test("compact"; "i"))] | unique | join(",")) as $seen
  | ([$e[] | select(.type == "assistant") | .message.usage | select(. != null)
      | .input_tokens + .cache_read_input_tokens + .cache_creation_input_tokens] | last // 0) as $ctx
  | ($compacted > 0 or $ctx > $limit) as $full
  | "\(if $kind == "agent" then "agent=\($agent) " else "" end)compacted=\(if $compacted > 0 then "yes" else "no" end) markers=\($compacted) names_like_compact=\($seen | if . == "" then "none" else . end)",
    "context_tokens=\($ctx) limit=\($limit) auto_compact_threshold=\($threshold)",
    (if $kind == "agent" then "reuse=\(if $full then "no" else "yes" end)"
     else "mode=\(if $full then "related-only" else "all" end)" end)
' "$f" || echo "status=unknown (could not read the transcript)"
