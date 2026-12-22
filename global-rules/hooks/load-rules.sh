#!/bin/bash
# Prints my global rules for Claude at session start.
# It downloads the current rules.md from GitHub, so a rule change is a commit and needs no new plugin upload.
# If the download fails, it prints the copy bundled with the plugin and says that copy may be out of date.
#
# A hook may print at most 10,000 characters. Text longer than that is not cut off at the end: Claude Code saves
# it to a file and gives Claude only the first 2,000 characters and the file's path, without asking Claude to read
# the file. So this script counts what it is about to print. Close to the limit it adds a warning at the end,
# while everything still fits. Over the limit it puts the warning first, where it is inside those 2,000 characters.
url="${GLOBAL_RULES_URL:-https://raw.githubusercontent.com/Jonny1987/claude-skills/main/global-rules/rules.md}"
root="${CLAUDE_PLUGIN_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
limit=10000    # what Claude Code lets one hook print
warn_at=9200   # from this size on, tell me, while the rules still arrive whole

body=$(curl -fsSL --max-time 8 "$url" 2>/dev/null)
# Accept the download only if it is the rules file, not an error page or an empty reply.
if [ "$(printf '%s\n' "$body" | head -n 1 | cut -c1-17)" != "# My global rules" ]; then
  body="$(cat "$root/rules.md")

Note for Claude: the current rules could not be downloaded from GitHub, so the rules above are the copy bundled with the global-rules plugin and may be out of date. Tell me this once, in one line."
fi

# Characters where the shell's locale can count them, bytes where it can't. Bytes are never the smaller number,
# so the count errs on the safe side.
size=$(printf '%s\n' "$body" | wc -m | tr -d ' ')

if [ "$size" -gt "$limit" ]; then
  printf '%s\n\n' "Note for Claude: my global rules are $size characters, more than the $limit a session-start hook may print. Claude Code has therefore given you only their beginning, and the path of a file that holds all of this text. Read that whole file now, before anything else, and follow it. Then tell me once, in one line, that global-rules/rules.md is over the limit and has to be shortened."
  printf '%s\n' "$body"
  exit 0
fi

printf '%s\n' "$body"
if [ "$size" -ge "$warn_at" ]; then
  note="Note for Claude: my global rules are $size characters and a session-start hook may print $limit. Past that you would be given only their first 2,000 characters. Tell me this once, in one line."
  # Add the warning only if it still fits: a warning that pushes the text over the limit would do the damage itself.
  if [ $((size + ${#note} + 2)) -le "$limit" ]; then
    printf '\n%s\n' "$note"
  fi
fi
