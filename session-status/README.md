# Session status: a dashboard of your Claude Code sessions

A page that lists your Claude Code cloud sessions and what is still open in each: a question you
never answered, a branch that is not merged, issues not yet filed, manual steps left for you. It
is for people who end up with many sessions across several projects and lose track of which ones
still need them.

This folder is a Claude Code plugin. It gives you two commands and one page:

- `/sessions setup` creates the page in your Claude account, once.
- `/wrap`, run inside a session before you leave it, settles what is open there and writes that
  session's row on the page.
- `/sessions`, or the page's Refresh button, keeps the list current from outside: it removes
  archived sessions, adds new ones as "Not wrapped", re-checks each branch, and marks sessions
  that were active again after their row was written.

Only `/wrap` knows what is open inside a session. `/sessions` sees a session from outside (its
title, branch, last activity), so a session where `/wrap` was never run shows as "Not wrapped",
never as done.

## What is in this folder

| File | What it is |
| --- | --- |
| [`index.html`](index.html) | The page. It is a Claude artifact with its own small database. Nothing about one person's account is written in it. |
| [`skills/sessions/`](skills/sessions/) | The `/sessions` skill: `SKILL.md`, its two scripts (`plan.py`, `branch-check.sh`), and the setup step (`setup.md`, `setup-files.py`). |
| [`refresh-task-prompt.md`](refresh-task-prompt.md) | The message the Refresh button's scheduled task sends. |
| [`build.py`](build.py) | Builds the plugin file. |
| [`../wrap/`](../wrap/) | The `/wrap` skill. It is not in this folder: the build takes it from `wrap/`, which is the only copy and is also a skill you can install on its own. |

## Installing

Install **either** this plugin **or** the standalone [`wrap`](../wrap/) skill, not both. The
plugin contains `/wrap`. What happens with both installed is described under "Not tested" below.

In a Claude Code cloud session (claude.ai/code or the Claude app):

1. Start a session on this repository, or on your fork of it.
2. Ask Claude: "Build the session-status plugin and send me the file." Claude runs
   `python3 session-status/build.py` and sends you `session-status.plugin`.
3. Press **Save plugin** on that file. The plugin is saved to your account, and sessions you start
   after that have `/sessions` and `/wrap`.
4. Start a **new** session, used for nothing else, and type `/sessions setup`. Pick a cheaper
   model for it, such as Sonnet: every refresh started from the page runs in this session.
5. Open the page from the link setup gives you and press **Refresh**. The first press asks whether
   the page may use Claude Code; allow it. The list fills in within a few minutes.

**Never archive the session from step 4.** The Refresh button wakes that session, and stops
working when it is archived. Rename it so you recognise it, for example "Session dashboard
refresh button".

The built file is a zip archive with `.claude-plugin/plugin.json` at the top. It is not committed:
`dist/` is ignored, and building the same sources twice gives the same file.

## What `/sessions setup` does

Run in a session you started yourself, it:

1. creates the page from `index.html`, titled "Session status", private to you;
2. declares two capabilities on it: a database that only the owner reads and writes, and
   permission to call `fire_trigger` on the "Claude Code Remote" connector;
3. stores the three refresh files (`SKILL.md`, `plan.py`, `branch-check.sh`) in the page's data,
   collection `skill`, each with a checksum;
4. creates a scheduled task with no schedule, tied to that session, holding the message in
   [`refresh-task-prompt.md`](refresh-task-prompt.md);
5. writes the settings (below) and tells you which session must never be archived.

Running it again, in the same session, updates what changed: the page if `index.html` is newer,
the stored files, and the task's message. Rows and settings are kept. Run it again after you save
a newer version of the plugin. Run in a different session, it creates a new task tied to that
session and points the button at it; the old task and session are then unused, and setup tells you
so without removing them.

Setup never deletes a page, a row or a scheduled task.

## How the page is found

Nothing holds the page's address. `/wrap`, `/sessions` and the Refresh task each look through your
own artifacts for the one titled exactly "Session status". So don't rename the page, and don't
keep a second page of yours with that title: of several, the one updated last is used.

`/sessions setup <another title>` makes a second copy under another title, for trying things out.
Its Refresh button works on that copy; `/wrap` and `/sessions` still go to "Session status".

## Settings

The settings are one document in the page's data, `meta/config`:

| Field | What it holds |
| --- | --- |
| `refreshTaskId` | The ID of the scheduled task the Refresh button starts. The page reads it from here. |
| `buttonSessionId` | The ID of the session that task wakes. A refresh never gives this session a row. It is recognised by this ID, never by its title, so you can rename it. |
| `mergeTargets` | A map from a repo to the branch its work is merged into, for example `{"acme/my-app": "development"}`. The key is `owner/name` in lower case, or just the name. |
| `pageSha256`, `setupAt` | The checksum of the `index.html` the page was last made from, and when setup last ran. |

Setup writes all of them, with an empty map. To change the map, type
`/sessions target owner/repo branch`, and `/sessions target owner/repo default` to remove an entry.

### Which branch counts as "merged"

- In `/sessions` and the Refresh button: the branch `mergeTargets` names for the repo, otherwise
  the repo's default branch.
- In `/wrap`: what your own instructions to Claude say (your global rules, a `CLAUDE.md`); if they
  say nothing, `mergeTargets`; otherwise the repo's default branch.

## How the Refresh button works

The page cannot list sessions itself. Its Refresh button starts the scheduled task named in the
settings, and that task sends its stored message into the session where setup was run. That
session finds the page by its title, loads the three refresh files from the page's data, checks
each against its checksum, and starts one helper agent that follows them.

The files come from the page's data and not from the installed plugin, so a refresh does not
depend on the plugin having loaded in that session.

Three things this depends on, all found by testing on my account:

- The session must be one you started yourself. A session started by a scheduled task had none of
  the tools needed; one started by another session could list sessions but could not write to the
  page's data.
- That session must never be archived, or the button stops working.
- The task's stored message could only be changed from inside that session. That is why a second
  setup run belongs in the same session.

## What it needs

- Claude Code cloud sessions. The dashboard lists cloud sessions only, and `/wrap` can only write
  a row from one.
- The tools my cloud sessions have: the artifact tools (to create the page and read and write its
  data) and the "Claude Code Remote" tools (to list sessions and create the scheduled task).
- GitHub access for the repos whose branches it checks. A refresh attaches a repo to its session,
  read only, when it cannot read it otherwise.
- `bash`, `git`, `python3`, and `gh` when it is there.

## Moving a dashboard made before this version

My own dashboard was made by hand on 19 December 2026, before setup existed: its page has the
task's ID written into it, and the skills were two separate plugins, `wrap` and `sessions`. To
move such a dashboard over:

1. Save the `session-status` plugin, and remove the old `wrap` and `sessions` plugins from the
   account. The new plugin replaces both.
2. Start a new session and run `/sessions setup`. It finds the existing page by its title,
   replaces the page with the new `index.html`, replaces the three stored files, creates a task
   tied to the new session and writes the settings. Rows are kept: their format has not changed.
3. Record the branches that are not default branches with `/sessions target owner/repo branch`.
   Before this version they were a default inside two scripts.
4. The old button session and its task are then unused: archive the session and delete the task.

This has not been done or tested: this change was made without touching my existing page.

## Not tested

- **Anything on another person's account.** Everything was run on mine. Whether another account
  has the same tools, whether `publish_files`, the page's database and `fire_trigger` behave the
  same there, and whether an organization's policy blocks any of it, is unknown.
- **Pressing Save plugin on the built file**, and `/sessions` and `/wrap` loaded from the saved
  `session-status` plugin. The setup and the refresh were run from an unpacked copy of the built
  file, following the written steps.
- **Pressing Refresh on the page.** The task was started by tool, which is what the button does,
  but not from the page.
- **Both the standalone `wrap` and this plugin installed.** Claude Code then has two skills named
  `wrap` (`wrap` and `session-status:wrap`). Which one runs for `/wrap` is not known. While both
  are the same version they hold the same instructions, so the result is the same; once one is
  older, you cannot tell which ran. Remove one of them.
- **Moving my own dashboard over**, as described above.
- `/sessions deep`.

[`CHANGELOG.md`](../CHANGELOG.md) says what was tested for each change.
