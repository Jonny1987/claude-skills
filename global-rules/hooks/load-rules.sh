#!/bin/bash
# Prints my global rules for Claude at session start.
# It downloads the current rules.md from GitHub, so a rule change is a commit and needs no new plugin upload.
# If the download fails, it prints the copy bundled with the plugin and says that copy may be out of date.
url="${GLOBAL_RULES_URL:-https://raw.githubusercontent.com/Jonny1987/claude-skills/main/global-rules/rules.md}"
root="${CLAUDE_PLUGIN_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"

rules=$(curl -fsSL --max-time 8 "$url" 2>/dev/null)
# Accept the download only if it is the rules file, not an error page or an empty reply.
if [ "$(printf '%s\n' "$rules" | head -n 1 | cut -c1-17)" = "# My global rules" ]; then
  printf '%s\n' "$rules"
else
  cat "$root/rules.md"
  echo
  echo "Note for Claude: the current rules could not be downloaded from GitHub, so the rules above are the copy bundled with the global-rules plugin and may be out of date. Tell me this once, in one line."
fi
