# Session status

A page that lists my Claude Code cloud sessions and what is still open in each: a question I
never answered, a branch that is not merged, issues not yet filed, manual steps left for me.

**This is my own setup, saved here as it stands. It is not yet something another person can
install.** The page's address, the Refresh task's ID and my project names are replaced by
placeholders (`YOUR-PAGE-SLUG`, `YOUR-PAGE-LINK`, `YOUR-REFRESH-TASK-ID`, `first-repo second-repo`),
and there is no setup command yet.

## The three parts

| Folder | What it is |
| --- | --- |
| [`session-status/`](.) | `index.html`, the page itself. It is a Claude artifact with its own small database: one row per session, plus a stamp for the last refresh. |
| [`wrap/`](../wrap/) | The `/wrap` skill, as a plugin. Run inside a session before leaving it. It reads that session's conversation, settles what is open with me in one round, and writes that session's row on the page. |
| [`sessions/`](../sessions/) | The `/sessions` skill, as a plugin. It keeps the list current from outside: removes archived sessions, adds new ones as "Not wrapped", re-checks each branch against its target, and marks sessions that were active again after their row was written. |

Only `/wrap` knows what is open inside a session. `/sessions` sees a session from outside (its
title, branch, last activity), so a session where `/wrap` was never run shows as "Not wrapped",
never as done.

## How the Refresh button works

The page cannot list sessions itself. Its Refresh button starts a scheduled task, and that task
sends a stored message into one small session that exists only for this job. That session loads
the `/sessions` instructions from the page's own data (collection `skill`, three documents holding
`SKILL.md`, `plan.py` and `branch-check.sh` with a checksum each), then starts one helper agent
that follows them.

Three things this depends on, all found by testing:

- The session must be one I started myself in the Claude app. A session started by a scheduled
  task has none of the tools needed; one started by another session can list sessions but cannot
  write to the page's data.
- That session must never be archived, or the button stops working.
- The task's stored message can only be changed from inside that session.

## How mine was set up

1. Create the page from `index.html` and declare two capabilities on it: a database readable and
   writable by the owner only, and permission to call `fire_trigger` on the "Claude Code Remote"
   connector.
2. Start a session in the Claude app on Sonnet, named "Session dashboard refresh button".
3. Create a scheduled task with no schedule, tied to that session, holding the message in
   [`refresh-task-prompt.md`](refresh-task-prompt.md).
4. Put the task's ID in `index.html` (`TRIGGER_ID`) and the page's slug in both skills.
5. Store the three `/sessions` files in the page's data, collection `skill`.
6. Save `wrap` and `sessions` as plugins in the Claude account.

## What would have to change before others can use it

- The skills find the page by a fixed slug. They should find it by name, or be told once.
- The task ID is written into the page. The page should read it from its own data.
- The merge target (`development` for two of my repos, the default branch otherwise) is a default
  in two scripts. It should be a setting.
- `/wrap` assumes my `/later` skill and Trello. That step should be optional.
- A setup command should do steps 1 to 5 above in the session that will serve the button.
