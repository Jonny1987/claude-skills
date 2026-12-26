---
name: todo-all
description: Like the todo skill, but offers cards from the To Do, To Do Later and Backlog lists of the repo's Trello board. Use for /todo-all, or when the user asks to pick up work from the backlog as well as To Do.
---
# /todo-all: pick up work from To Do, To Do Later and Backlog
This is the `todo` skill with more lists. Its steps are not repeated here.

1. Find the `todo` skill's `SKILL.md`: `${CLAUDE_SKILL_DIR}/../todo/SKILL.md`. If that path doesn't exist, run
   `find ~/.claude/plugins ~/.claude/skills .claude/skills -path '*/todo/SKILL.md' 2>/dev/null | head -1`.
   If there is none, say that this skill needs the `todo` skill installed, and stop. Don't work from memory.
2. Read all of it and follow it, with `${CLAUDE_SKILL_DIR}` in it meaning the folder you found it in, and with these
   differences:
   - Read the open cards on three lists: To Do, To Do Later and Backlog (or names that clearly mean the same, such as
     Todo and Todo later). If the board lacks one, say so in a line and use the others. Don't create a list.
   - Its rule never to offer Backlog cards does not apply. Show the candidates grouped by list, in the order above, with
     one numbering through all of them.
   - A Backlog card may still be undecided. The user's pick decides that it gets done; how it gets done is settled with
     the other open questions, when the cards are prepared.
Arguments, if given, are a filter, one of the lists, or one specific card.
