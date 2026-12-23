# The check session's files

The light check runs in a session started on a branch that holds only the files in this folder:

    session-status-check

- `.claude/settings.json` starts the session as the `check-session` agent, makes it shorten its own
  conversation early, and turns the plugin's Stop hook off in it.
- `.claude/agents/check-session.md` can do one thing: start the helper.
- `.claude/agents/light-check.md` is the helper, on Haiku, with six page and session tools and Bash.
- `.gitignore` ignores everything, so the check's working files never count as uncommitted work.

A normal session loads every connected tool and all rules, about 93,000 tokens, and reads them again at each
step. This one starts at about 17,000. After a change here, the branch has to be updated to match, and a fresh
check session made (`/sessions setup`, asking for one).
