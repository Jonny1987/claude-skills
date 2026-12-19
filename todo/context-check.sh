#!/bin/bash
# Prints compacted=yes|no and mode=all (fresh session: any To Do card) or mode=related-only (compacted, or past the limit).
# Usage: context-check.sh [auto-compact threshold in tokens]. Limit: TODO_CONTEXT_LIMIT or half the threshold, if lower.
threshold=${1:-400000}
f=$(ls -t ~/.claude/projects/*/"${CLAUDE_CODE_SESSION_ID:-none}".jsonl 2>/dev/null | head -1)
[ -n "$f" ] || { echo "status=unknown (no transcript found for this session)"; exit 0; }
jq -rRn --argjson threshold "$threshold" --argjson max "${TODO_CONTEXT_LIMIT:-200000}" '
  [inputs | fromjson? | select(type == "object" and .isSidechain != true)] as $e
  | ([$max, ($threshold / 2 | floor)] | min) as $limit
  | ([$e[] | select(.subtype == "compact_boundary" or .isCompactSummary == true)] | length) as $compacted
  | ([$e[] | [(.type // ""), (.subtype // "")] + keys | .[] | select(test("compact"; "i"))] | unique | join(",")) as $seen
  | ([$e[] | select(.type == "assistant") | .message.usage | select(. != null)
      | .input_tokens + .cache_read_input_tokens + .cache_creation_input_tokens] | last // 0) as $ctx
  | "compacted=\(if $compacted > 0 then "yes" else "no" end) markers=\($compacted) names_like_compact=\($seen | if . == "" then "none" else . end)",
    "context_tokens=\($ctx) limit=\($limit) auto_compact_threshold=\($threshold)",
    "mode=\(if $compacted > 0 or $ctx > $limit then "related-only" else "all" end)"
' "$f" || echo "status=unknown (could not read the transcript)"
