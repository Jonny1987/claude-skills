# Session status: a dashboard of your Claude Code sessions

A page that lists your Claude Code cloud sessions and what is still open in each: a question you
never answered, a branch that is not merged, issues not yet filed, manual steps left for you. It
is for people who end up with many sessions across several projects and lose track of which ones
still need them.

This folder is a Claude Code plugin. It gives you two commands, one page and one hook:

- `/sessions setup` creates the page in your Claude account, once.
- `/wrap`, run inside a session before you leave it, settles what is open there and writes that
  session's row on the page.
- `/sessions`, or the page's Refresh button, keeps the list current from outside: it removes
  archived sessions, adds new ones as "Not wrapped", re-checks each branch, and marks sessions
  that were active again after their row was written.
- A hook that runs after every response in a cloud session keeps that session's basic status on
  the page current without `/wrap`: whether `/later` is still needed, and whether the branch is
  merged, pushed and clean. See "The automatic update" below.

Only `/wrap` knows what is open inside a session. `/sessions` sees a session from outside (its
title, branch, last activity), so a session where `/wrap` was never run shows as "Not wrapped",
never as done.

## What is in this folder

| File | What it is |
| --- | --- |
| [`index.html`](index.html) | The page. It is a Claude artifact with its own small database. Nothing about one person's account is written in it. |
| [`skills/sessions/`](skills/sessions/) | The `/sessions` skill: `SKILL.md`, its two scripts (`plan.py`, `branch-check.sh`), and the setup step (`setup.md`, `setup-files.py`). |
| [`refresh-task-prompt.md`](refresh-task-prompt.md) | The message the Refresh button's scheduled task sends. |
| [`hooks/`](hooks/) | The automatic update: `hooks.json`, which runs `check-row.py` after every response. |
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

## The data, and the row format

Everything the dashboard knows is in the page's database, which only the page's owner can read and
write. It holds four kinds of document:

| Path | Written by | What it is |
| --- | --- | --- |
| `sessions/<session id>` | `/wrap`, `/sessions`, the hook | One row: a session and what is left in it. |
| `meta/refresh` | `/sessions` | The stamp of the last refresh: `at` (a time), `by` (`sessions`) and `note` (one sentence on what was read). |
| `meta/config` | `/sessions setup`, `/sessions target` | The settings, above. |
| `skill/skill-md`, `skill/plan-py`, `skill/branch-check-sh` | `/sessions setup` | The three refresh files: `name` (the file name), `text` (the whole file) and `sha256` (the checksum of `text`). |

### The row format

A row is the document `sessions/<session id>`, where the id is the cloud session's own
(`session_...`). `/wrap` writes every field below, and the page reads them by these names.

| Field | Value | Meaning |
| --- | --- | --- |
| `title` | text | The session's title. |
| `url` | text | `https://claude.ai/code/<session id>`. The page links the title to it, and only when it starts with `https://claude.ai/`. |
| `project` | text | The repo's short name in lower case, such as `my-app`. `account` for a session with no repo, `many repos` for one with more than three. The page groups rows by it. |
| `repo` | text, optional | `owner/name`. Not shown. A refresh uses it to check the branch. |
| `branch` | text, optional | The session's working branch. |
| `state` | one of four words | `open`: something is left. `wrapped`: nothing is left, safe to archive. `working`: the session is running. `unwrapped`: nobody has looked inside. |
| `items` | list of `{kind, text}` | One entry per thing left. Empty when `wrapped`. |
| `note` | text, optional | One sentence on what the session did. |
| `lastActivity` | time | When the session was last active. |
| `checkedAt` | time | When this row was written. |
| `by` | `wrap`, `refresh` or `hook` | Who wrote the row. The page shows `hook` rows as "Updated automatically". |

Times are UTC in the form `2026-12-19T14:05:00Z`.

An item's `kind` is one of `question` (waiting on your answer), `merge` (a branch not merged),
`push` (work not pushed), `later` (issues not yet filed), `manual` (a step for you to do by hand)
or `other`. Its `text` is one or two plain sentences that make sense without the chat.

A row as `/wrap` writes it:

```json
{
  "title": "Fix the login form",
  "url": "https://claude.ai/code/session_01AbCdEfGh",
  "project": "my-app",
  "repo": "acme/my-app",
  "branch": "claude/fix-login",
  "state": "open",
  "items": [
    {"kind": "merge", "text": "claude/fix-login has 2 commits that are not in development, and is 0 behind it."},
    {"kind": "question", "text": "Should the form keep the old error text? Claude recommends keeping it."}
  ],
  "note": "Fixed the login form and added a test for the empty password.",
  "lastActivity": "2026-12-19T14:05:00Z",
  "checkedAt": "2026-12-19T14:05:00Z",
  "by": "wrap"
}
```

Who writes what:

- **`/wrap`** writes the whole row with `by: wrap`, and only the states `open` and `wrapped`.
- **A refresh** writes rows for sessions that have none, with `by: refresh` and the state
  `working`, `open` or `unwrapped`. In a row that `/wrap` wrote it keeps the items, and changes
  only these: the `merge` item, which it rebuilds from GitHub; one `other` item starting
  "Active again", added when the session was used after the wrap; the `state`; and the `title`,
  `lastActivity` and `checkedAt`. `by` stays `wrap`.
- **The hook** (see "The automatic update") writes a row only when the session's basic signals
  changed. In an existing row it replaces only the items of kind `merge`, `push` and `later`, and
  removes a `question` item whose text starts with "Asked in Claude's last reply: ", which the
  first versions of the hook wrote; every other item and the note stay. It does not look for
  questions. It sets `by: hook`, `lastActivity`,
  `checkedAt`, `repo` and `branch`, and the state: `open` when any item remains, otherwise
  `wrapped` if the row was wrapped, else `unwrapped`. A new row gets every field, with `by: hook`.
  It never writes a row for the session the Refresh button wakes. A refresh does not count a
  `hook` row as out of date when the session was active after it was written, since the session
  updates it itself: it only moves `lastActivity` on, rebuilds the `merge` item as for any row, and
  adds the platform's note of what the session is waiting on as a `question` item, as for its own
  rows.
- **The page** only reads. A state it does not know is shown as "Not wrapped" and a kind it does
  not know as "Other"; a missing title is shown as the session id and a missing project as
  `account`; a field it does not know is ignored. Rows on my own page that came from a one-off
  audit carry `by: audit`, which the page still shows; nothing writes that value now.

Nothing secret goes in a row: no keys, no personal data, and of a Trello card only its name.

The format lives in four places that have to change together: step 6 of
[`wrap/SKILL.md`](../wrap/SKILL.md), step 3 of [`skills/sessions/SKILL.md`](skills/sessions/SKILL.md)
with `plan.py`, the message in [`hooks/check-row.py`](hooks/check-row.py), and `normalise()` and
`rowNode()` in [`index.html`](index.html).

## The automatic update

Without it a session's row is written only when you run `/wrap` there, so most rows are stale or
"Not wrapped". The plugin ships a Stop hook, `hooks/hooks.json`, that runs
`hooks/check-row.py` after **every response in every cloud session on your account** once the
plugin is saved.

What it does after each response, in the background (your reply is not delayed):

1. It works out a few yes/no signals: is `/later` still needed (only when a `later` skill is
   installed); and, for each repo in the working folder, is the branch merged into its target,
   and is it pushed with nothing uncommitted. It uses the `/wrap` scripts for this, so it runs
   `git fetch`. It does not check whether the last reply asked you something: nearly every
   conversational reply does, and each wake shows in the conversation. A question waiting on you
   reaches the page with the next refresh (the Refresh button or `/sessions`), from the app's own
   note of what the session is waiting on.
2. It compares them with the values it saved after the last response. Same values: it stops there
   and nothing else happens.
3. Different values: it saves the new ones, then wakes Claude in the same session with a message
   saying what to write. Claude finds the page by its title, checks that this is not the Refresh
   button's session, and updates the row as described under "Who writes what". It ends with one
   line, "Status page updated.", and does not repeat its previous reply.

It does nothing outside cloud sessions, nothing while Claude is already continuing because of a
Stop hook, and nothing more in a session once Claude found you have no page titled "Session
status". Any error in the script ends it quietly. The first time it wakes Claude in a session,
Claude also saves which branch each repo's work is merged into (from the page's `mergeTargets`
or your own instructions), so the merge check compares with the right branch from then on.

**What it costs.** Every response: a check of about one second in the background, nearly all of
it `git fetch`, with nothing for Claude to do. Only when a signal changed: one extra step by
Claude a few seconds after the reply, with three or four requests to the model and two or three
tool calls in the conversation. Under your reply the app then shows a collapsed line for those
tool calls and the line "Status page updated."; the phone app also shows a card for the page
("Untitled artifact"), which it adds whenever Claude writes to a page's data and the hook cannot
hide. That step takes about 8 seconds. The signals change when work is committed, pushed or
merged, or files change after `/later`, so a few times in a working session and not at all in a
plain conversation.

**Turning it off.** In one environment: set the environment variable `SESSION_STATUS_HOOK=off`
in that environment's settings; sessions started there skip the check. Everywhere: Claude Code's
`disableAllHooks` setting turns off all hooks, or remove the plugin from your account (which also
removes `/sessions` and `/wrap`).

To try it on a trial copy without touching your page, set `SESSION_STATUS_TITLE` to the trial
copy's title (from `/sessions setup <another title>`): the hook then writes there instead.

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

I moved my own dashboard this way on 20 December 2026. The page kept its address and all 28 of its
rows. [`CHANGELOG.md`](../CHANGELOG.md) says what was checked afterwards.

## Not tested

- **Anything on another person's account.** Everything was run on mine. Whether another account
  has the same tools, whether `publish_files`, the page's database and `fire_trigger` behave the
  same there, and whether an organization's policy blocks any of it, is unknown.
- **`/wrap` loaded from the saved plugin.** The plugin was saved to my account and `/sessions setup`
  was run from it, but `/wrap` has not been run since it changed: not with a dashboard, and not
  without one, where it should say nothing about the page.
- **Setup run a second time in a different session from the first**, where it should create a new
  task and report the old one as unused.
- **Both the standalone `wrap` and this plugin installed.** Claude Code then has two skills named
  `wrap` (`wrap` and `session-status:wrap`). Which one runs for `/wrap` is not known. While both
  are the same version they hold the same instructions, so the result is the same; once one is
  older, you cannot tell which ran. Remove one of them.
- `/sessions deep`.
- **The hook shipped in the saved plugin.** It was tested from a settings file inside one session,
  on a trial copy of the page; whether it runs the same once the plugin is saved to an account
  has to be tried in a new session.

[`CHANGELOG.md`](../CHANGELOG.md) says what was tested for each change.
