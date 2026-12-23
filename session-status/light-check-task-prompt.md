# The light check's stored message

The page starts a second scheduled task by itself when it is opened and nothing was checked for 30
minutes. The task sends the message below into the check session: a session `/sessions setup` made
for this alone, on Sonnet, with no repository. That session takes two steps: it starts one helper
agent on Haiku and repeats its result. The helper does the light check: archived and deleted
sessions, sessions with no row, real titles, and the hook's quiet writes. No branch checks. Setup
reads the message from this file (everything inside the fence) and stores it in the task, putting
the page's slug in place of `PAGE_SLUG`, and the page's title in place of `Session status` when it
was given another one.

````text
Light check of the user's "Session status" page, started by the page when the user opened it. The user's /sessions setup made this session only for this. Ask no questions. Start one Agent (general-purpose, model haiku, run_in_background false) with exactly the text between the lines as its prompt. Then reply with the RESULT line it reports, or one sentence on what failed, and nothing else.
---
Light check of the user's session dashboard, artifact PAGE_SLUG. Take as few steps as you can and ask no questions.
1. One ToolSearch call: select:mcp__claude-artifacts__db_get,mcp__claude-artifacts__db_list,mcp__claude-artifacts__db_write,mcp__claude-artifacts__db_write_files,mcp__claude-code-remote__list_sessions,mcp__claude-code-remote__get_session
2. These six calls, once each, all in one step: db_get {"slug": "PAGE_SLUG", "path": "skill/light-check-md"}; db_list {"slug": "PAGE_SLUG", "as_file": true, "collection": C} with C = "skill", then "sessions", "meta" and "auto"; list_sessions {"mine": true, "limit": 100}.
3. Follow the steps in that document's text. The user's setup stored them there.
---
````

Why it looks like this, all found on 23 December 2026 (see the CHANGELOG):

- **The steps are not in the message** but in [`skills/sessions/light-check.md`](skills/sessions/light-check.md),
  which setup stores with the page. A task's message can only be changed from the session the task is
  tied to, and setup runs in another one. So this message is meant never to change; a new version of the
  steps or of `plan.py` reaches the check through the page's data.
- **Short.** Text that is new to the check session is its main cost, so the long session list and the
  steps stay in the helper.
- **Sonnet, not Haiku.** The service held every page write of a session whose own model was Haiku until
  a person approved it. The same writes by a Haiku helper of a Sonnet session went through.
- **The calls are spelled out.** Told to read "the collections skill, sessions, ...", the helper asked
  for a collection named `collections/skill`.
