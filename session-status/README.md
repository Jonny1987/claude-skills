# Session status: a dashboard of your Claude Code sessions

A page that lists your Claude Code cloud sessions and what is still open in each: a question you
never answered, a branch that is not merged, issues not yet filed, manual steps left for you. It
is for people who end up with many sessions across several projects and lose track of which ones
still need them.

This folder is a Claude Code plugin. It gives you two commands, one page and one hook:

- `/sessions setup` creates the page in your Claude account, once.
- `/wrap`, run inside a session before you leave it, settles what is open there and writes that
  session's row on the page.
- `/sessions`, or the page's Refresh button, keeps the list current from outside: it marks
  archived sessions, removes deleted ones, adds new ones as "Not wrapped", re-checks each branch,
  and marks sessions that were active again after their row was written.
- Opening the page starts a lighter check by itself when nothing was checked for 5 minutes:
  archived sessions move to their own "Archived" group, deleted ones are removed, new ones are
  added and stand-in titles get the real title, without checking branches. See "The light check"
  below.
- A hook that runs after every response in a cloud session keeps that session's basic status on
  the page current without `/wrap`: whether the last reply asked you something, whether `/later`
  is still needed, and whether the branch is merged, pushed and clean. See "The automatic update"
  below.

Only `/wrap` knows what is open inside a session. `/sessions` sees a session from outside (its
title, branch, last activity), so a session where `/wrap` was never run shows as "Not wrapped",
never as done.

## What is in this folder

| File | What it is |
| --- | --- |
| [`index.html`](index.html) | The page. It is a Claude artifact with its own small database. Nothing about one person's account is written in it. |
| [`skills/sessions/`](skills/sessions/) | The `/sessions` skill: `SKILL.md`, its two scripts (`plan.py`, `branch-check.sh`), the light check's steps (`light-check.md`), and the setup step (`setup.md`, `setup-files.py`). |
| [`refresh-task-prompt.md`](refresh-task-prompt.md) | The message the Refresh button's scheduled task sends. |
| [`light-check-task-prompt.md`](light-check-task-prompt.md) | The message the light check's scheduled task sends: one line with the page's slug. |
| [`check-session/`](check-session/) | The files of the branch the light check's session starts from. They keep that session small. Not in the plugin. |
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

**Never archive the session from step 4, or the one setup makes, "Session status: light check".**
The Refresh button wakes the first and the page's own light check the second, and each stops
working when its session is archived. Rename the first so you recognise it, for example "Session
dashboard refresh button".

The built file is a zip archive with `.claude-plugin/plugin.json` at the top. It is not committed:
`dist/` is ignored, and building the same sources twice gives the same file.

## What `/sessions setup` does

Run in a session you started yourself, it:

1. creates the page from `index.html`, titled "Session status", private to you;
2. declares two capabilities on it: a database that only the owner reads and writes, and
   permission to call `fire_trigger` on the "Claude Code Remote" connector;
3. stores four files (`SKILL.md`, `plan.py`, `branch-check.sh`, `light-check.md`) in the page's data,
   collection `skill`, each with a checksum;
4. starts a second session, "Session status: light check", on Sonnet, from the branch `session-status-check` of
   this repository (see [`check-session/`](check-session/)), used only for the light check;
5. creates two scheduled tasks with no schedule: the Refresh button's, tied to the session you ran
   setup in and holding the message in [`refresh-task-prompt.md`](refresh-task-prompt.md), and the
   light check's, tied to the second session and holding the one in
   [`light-check-task-prompt.md`](light-check-task-prompt.md);
6. writes the settings (below) and tells you which two sessions must never be archived.

Running it again, in the same session, updates what changed: the page if `index.html` is newer,
the stored files, and the Refresh task's message (creating the light check's session and task if they
are missing). Rows and settings are kept. Run it again after you save a newer version of the plugin. Run in a different session, it creates a new task tied to that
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
| `lightTaskId` | The ID of the scheduled task the page starts by itself for the light check. It wakes the check session. Without it (a page set up before this version) the page starts no check by itself. |
| `checkSessionId` | The ID of the check session: the one setup started for the light check. It never gets a row either. Missing in a dashboard set up before 0.8.0, whose light check runs in the button's session until setup is run again. |
| `buttonSessionId` | The ID of the session the Refresh button's task wakes. A refresh never gives this session a row. It is recognised by this ID, never by its title, so you can rename it. |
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
| `sessions/<session id>` | `/wrap`, `/sessions`, the light check, the hook when it wakes Claude | One row: a session and what is left in it. |
| `auto/<session id>_<time>` | the hook | A quiet write: what the hook found when a session's basic status last changed. Fields: `session`, `at`, `by` (`hook`), `url`, `project`, `items`, and `title` (or `titleHint`), `repo`, `branch` when known. The page lays the newest one per session over the row; a refresh folds it into the row and deletes it. |
| `meta/refresh` | `/sessions` | The stamp of the last refresh: `at` (a time), `by` (`sessions`) and `note` (one sentence on what was read). |
| `meta/light` | the light check, the page | The stamp of the last light check: `at`, `by` (`light`) and `note`, and `requestedAt`, which the page writes when it starts one. |
| `meta/config` | `/sessions setup`, `/sessions target` | The settings, above. |
| `skill/skill-md`, `skill/plan-py`, `skill/branch-check-sh`, `skill/light-check-md` | `/sessions setup` | The files the refresh and the light check load: `name` (the file name), `text` (the whole file) and `sha256` (the checksum of `text`). |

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
| `state` | one of five words | `open`: something is left. `wrapped`: nothing is left, safe to archive. `working`: the session is running. `unwrapped`: nobody has looked inside. `archived`: the session is archived; the row keeps what it said before and is shown under "Archived" until the session is deleted. |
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
- **A refresh** writes rows for sessions that have none (of the 50 most recent), with `by: refresh`
  and the state `working`, `open` or `unwrapped`. In a row that `/wrap` wrote it keeps the items,
  and changes only these: the `merge` item, which it rebuilds from GitHub; one `other` item starting
  "Active again", added when the session was used after the wrap; the `state`; and the `title`,
  `lastActivity` and `checkedAt`. `by` stays `wrap`. When a row's session is archived it sets only
  `state: archived`, `checkedAt` and the `title`, and leaves the items. When get_session says a
  row's session does not exist, it deletes the row.
- **The light check** does the same for archived and deleted sessions and for sessions with no
  row (which it writes from get_session alone, without a `merge` item), sets the real `title` in
  any row whose title differs from the session's, folds in the hook's quiet writes, and changes
  nothing else.
- **The hook** (see "The automatic update") writes only when the session's basic signals
  changed, and normally not the row itself but a document `auto/<session id>_<time>`. The page
  and a refresh apply that document to the row by the rule in this paragraph, unless the row
  was written after it. In an existing row the hook replaces only the items of kind `merge`, `push` and `later`, and
  the one `question` item whose text starts with "Asked in Claude's last reply: ", which is the
  hook's own; every other item and the note stay. It sets `by: hook`, `lastActivity`,
  `checkedAt`, `repo` and `branch`, and the state: `open` when any item remains, otherwise
  `wrapped` if the row was wrapped, else `unwrapped`. A new row gets every field, with `by: hook`.
  It never writes a row for the sessions the Refresh button and the light check wake. A refresh does not count a
  `hook` row as out of date when the session was active after it was written, since the session
  updates it itself: it only moves `lastActivity` on, and rebuilds the `merge` item as for any row.
- **The page** only reads rows. (It writes one thing, `meta/light.requestedAt`, when it starts a light check.) It shows each row with the newest quiet write for its session laid
  over it, and a session that has a quiet write but no row as a row of its own. A state it does not know is shown as "Not wrapped" and a kind it does
  not know as "Other"; a missing title is shown as the session id and a missing project as
  `account`; a field it does not know is ignored. Rows on my own page that came from a one-off
  audit carry `by: audit`, which the page still shows; nothing writes that value now.

Nothing secret goes in a row: no keys, no personal data, and of a Trello card only its name.

The format lives in four places that have to change together: step 6 of
[`wrap/SKILL.md`](../wrap/SKILL.md), step 3 of [`skills/sessions/SKILL.md`](skills/sessions/SKILL.md)
with `plan.py`, the message in [`hooks/check-row.py`](hooks/check-row.py), and `normalise()` and
`rowNode()` in [`index.html`](index.html). The state `archived` is written only by `plan.py`. The rule for laying a quiet write over a row is written
twice and has to stay the same: `overlay()` in `index.html` and `fold()` in `plan.py`.

## The automatic update

Without it a session's row is written only when you run `/wrap` there, so most rows are stale or
"Not wrapped". The plugin ships a Stop hook, `hooks/hooks.json`, that runs
`hooks/check-row.py` after **every response in every cloud session on your account** once the
plugin is saved.

What it does after each response, in the background (your reply is not delayed):

1. It works out the signals: did the last reply ask you something, and what; is `/later` still
   needed (only when a `later` skill is installed); and, for each repo in the working folder, is
   the branch merged into its target, and is it pushed with nothing uncommitted. It uses the
   `/wrap` scripts for this, so it runs `git fetch`.
2. It compares them with the values it saved after the last response. Same values: it stops there
   and nothing else happens.
3. Different values: it saves the new ones and writes them to the page **itself, with no step by
   Claude and nothing added to the conversation** ("the quiet write", below). Only when it does
   not know the page yet, or the quiet write cannot be sent, does it wake Claude as before:
   Claude finds the page by its title, updates the row as described under "Who writes what" and
   ends with the one line "Status page updated." (a turn may not end without visible text).

### The quiet write

A hook of the kind `mcp_tool` calls a tool directly, without Claude and without a permission
prompt. Shipped as it is, such a hook is of no use here: it cannot take values from a script, it
does not know the cloud session's id, and it cannot change a document that exists. The script
gets round each of these:

- **Values from the script.** When something changed, the script adds one hook to the
  container's own settings file, `~/.claude/settings.json`, for the event "a settings file
  changed" (`ConfigChange`). The hook holds the finished call word for word: `db_write` on the
  server `claude-artifacts`, with the page's slug and the document. About 2.5 seconds later,
  when Claude Code has loaded it, the script puts the file back exactly as it was (or removes
  it, if there was none). That second change is the event, so the hook fires once and is gone.
  A file with other content is kept as it is; a file that is not valid JSON is left alone and
  Claude is woken instead.
- **A new document every time.** The write cannot change the row, so it adds a document
  `auto/<session id>_<time>` and, in a second call, deletes the one it wrote before. The page
  lays the newest one per session over that session's row, and a refresh folds it into the row
  and deletes it (see "Who writes what").
- **The page's slug.** The script cannot search your artifacts. It takes the slug from the
  environment variable `SESSION_STATUS_SLUG`, or from `hooks/page.json` in the plugin, which
  `build.py --slug <slug> [--target owner/repo=branch ...]` adds, or from a file Claude saved
  the first time it was woken in that session. So with an ordinary build the first change in
  each session still wakes Claude once ("Status page updated."), and every later one is quiet;
  with a build made with `--slug` nothing is ever added. Such a build is for your account only,
  and the merge check then uses the `--target` branches you gave it, not `mergeTargets`.

What the quiet write cannot do, compared with Claude writing the row: it does not check the
answer of the write (a tool's answer does not come back to a hook; the script only knows the
event fired), it cannot read the page (so it never learns `mergeTargets` or which session the
Refresh button wakes; the page and the refresh leave that session out), it writes the question
as the reply's own words, cut to 400 characters, not as a summary with a recommendation, and
it writes no `note`. The script cannot read a session's title either: for a session that has no row
yet it sends the first thing you typed there, cut to 60 characters (`titleHint`), which the page
shows until a refresh fills in the real title.

What this gives the script that it did not have: it can write to the page's data without Claude
and without a permission check, by putting a hook into the container's settings file for a few
seconds. Nothing else is written there, no permission rule is added, and the file is restored.
The same mechanism would let any plugin script call any connected tool, which is why it is
spelled out here.

It does nothing in claude.ai chats. They run in a cloud container too, but the quiet write does not
work there, so each change woke Claude and left a card for the page and "Status page updated." in the
chat. A chat therefore gets no row by itself; `/wrap` still writes one. The script tells a chat by
its folder: a chat works in `/home/claude`, a Claude Code session in `/home/user`.

It does nothing outside cloud sessions, nothing while Claude is already continuing because of a
Stop hook, and nothing more in a session once Claude found you have no page titled "Session
status". Any error in the script ends it quietly.

**What it costs.** Every response: a check of about one second in the background, nearly all of
it `git fetch`, with nothing for Claude to do. When a signal changed and the slug is known: no
request to the model and nothing in the conversation; the document reached the page about 4 to 6
seconds after the reply in the tests. When Claude has to be woken (once per session with an
ordinary build): one extra step by Claude a few seconds after the reply, with three or four
requests to the model, a collapsed line of tool calls and a card for the page under your reply.

**Turning it off.** In one environment: set the environment variable `SESSION_STATUS_HOOK=off`
in that environment's settings; sessions started there skip the check. Everywhere: Claude Code's
`disableAllHooks` setting turns off all hooks, or remove the plugin from your account (which also
removes `/sessions` and `/wrap`). To keep `/wrap`, install [`wrap`](../wrap/) on its own afterwards:
without this plugin it never touches the page.

To try it on a trial copy without touching your page, set `SESSION_STATUS_TITLE` to the trial
copy's title (from `/sessions setup <another title>`) and `SESSION_STATUS_SLUG` to its slug: the
hook then writes there instead.

## How the Refresh button works

The page cannot list sessions itself. Its Refresh button starts the scheduled task named in the
settings, and that task sends its stored message into the session where setup was run. That
session finds the page by its title, loads the three refresh files from the page's data, checks
each against its checksum, and starts one helper agent that follows them.

The files come from the page's data and not from the installed plugin, so a refresh does not
depend on the plugin having loaded in that session.

Three things this depends on, all found by testing on my account:

- The session must be one that has both the artifact tools and the Claude Code Remote tools. A
  fresh session started by a scheduled task (one per run) has the artifact tools but not
  `list_sessions` or `get_session` (retested on 22 December 2026), so it cannot do a refresh. A
  session started by another session with `create_session` had both on 22 December 2026 (earlier
  it could not write the page's data); setup still asks for a session you started yourself.
- That session must never be archived, or the button stops working.
- The task's stored message could only be changed from inside that session. That is why a second
  setup run belongs in the same session.

## The light check

When the page is opened and neither a refresh nor a light check ran in the last 5 minutes (and no
light check was started in that time), the page calls `fire_trigger` for the task in `lightTaskId`
by itself, with no click. It writes `meta/light.requestedAt` once the task has started, so a second
tab or device opened meanwhile does not start another. The task wakes the check session, which takes
two steps: it starts its `light-check` helper on Haiku and repeats that helper's result. The helper reads the
page's data and the session list in one step, follows [`light-check.md`](skills/sessions/light-check.md)
(which it finds in the page's data), runs `plan.py --light`, and sends the writes the script prints:

- It reads the 100 newest sessions, then calls `get_session` for each row whose session is not among
  them (when that is more than 15 rows, it first reads on through the list, at most ten pages). A row is deleted
  only when `get_session` answers "not found"; a session that is merely old keeps its row.
- An archived session's row is marked `archived`. The page shows those under "Archived", apart from
  the open rows and from "Safe to archive", and leaves them out of the counts.
- Each of the 50 most recent sessions with no row gets one, made from its `get_session` result.
- Rows whose title differs from the session's real title (a stand-in from the hook, or a renamed
  session) get the real one; the hook's quiet writes are folded into their rows and deleted.
- No branch is checked against GitHub. The Refresh button and `/sessions` still do that.

Why it is built like this:

- **A session of its own.** Text that is new to a session, or whose cache has expired after an hour
  without use, is most of what a check costs, so the check runs in a session with a short
  conversation and not in the Refresh button's, which also holds every refresh. A page can only start a scheduled
  task, and a fresh session started by a task has no `list_sessions`, so the session has to exist already.
- **Sonnet with a Haiku helper, not Haiku alone.** In a session whose own model is Haiku, the service
  held every write to the page until a person approved it (three of three on 23 December 2026), so
  nothing would happen while you are not looking. A Haiku helper started by a Sonnet session could write.
- **Only the tools it needs.** A normal session and a general helper load every connected tool and all rules
  (about 93,000 and 62,000 tokens) and read them again at each step. The check session starts from a branch whose
  `.claude/settings.json` makes it an agent with one job, and its helper has only seven tools, so they start at
  about 17,000 and a few thousand tokens.
- **It shortens its own conversation.** That grows by about 2,500 tokens a check. The same settings file makes Claude
  Code compact it at about 67,000 tokens, roughly every 20 checks, instead of at 367,000.
- **What a check costs** (trial copy with 48 rows, 23 December 2026): about 190,000 tokens and $0.02 at list prices with
  nothing to change, and 300,000 and $0.07 with five changes in the first check of a new session.
  See the CHANGELOG.

In the artifact viewer's test stand-in, the call made on load without a click showed the usual
"Give this artifact access?" prompt for Claude Code the first time, and went through after Allow.
On claude.ai my real page seems to have done it: on 23 December 2026 the task ran two seconds after
setup saved its ID, and no session had started it. Opening the page afresh is not yet tested (see "Not
tested"). If the call fails, the page says so under the title and nothing else changes; Refresh
still works.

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
   replaces the page with the new `index.html`, replaces the stored files, creates a task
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
- **The quiet write from the saved plugin, and what the apps show.** It was tested from a settings
  file inside one cloud session, on a trial copy of the page (see the CHANGELOG entry of
  22 December 2026). Not tried: the plugin saved to an account with this version; whether the
  desktop or phone app shows anything when the hook fires (nothing reached Claude's side of the
  conversation); a build made with `--slug` running in a session; a refresh folding real quiet
  writes on the real page; the page with the real database showing a quiet write (it was run
  with a stand-in database).
- **Setup after a plugin update.** `/sessions setup` takes the page and the refresh files from the
  plugin copy in the container it runs in. A session that was already open when the new plugin
  was saved may still hold the old copy, and setup then changes nothing: this happened on
  22 December 2026, and the page and files were updated by hand from another session.
- **The light check started from a phone.** On a computer the real page started it by itself on opening
  (23 December 2026). It has not been tried in the phone app.
- **Whether Claude Code keeps reading `~/.claude/settings.json` in cloud containers.** Its
  documentation says user settings are not read in cloud sessions; in the container the file was
  read and reloaded within about two seconds. If that stops, the quiet write is never sent and
  the hook goes back to waking Claude.

[`CHANGELOG.md`](../CHANGELOG.md) says what was tested for each change.
