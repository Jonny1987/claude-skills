# stop-hook-test: can a hook keep a Session status row current?

This folder is a test, not a tool. It was built on 20 December 2026 to find out whether the
[`session-status`](../session-status/) dashboard could update a session's row after every response,
using a Claude Code Stop hook, so that `/wrap` is not needed for the basic signals. Nothing in
`session-status/` or `wrap/` was changed for it. All writes went to a trial copy of the page titled
"Session status (hook test)".

## Short answer

- A Stop hook can write to the page's data directly, with no step by Claude. The hook is of the kind
  `mcp_tool`, the server is written `claude-artifacts`, and both `db_get` and `db_write` worked.
- That direct write cannot write a dashboard row. It does not know the cloud session id that rows are
  named after, it cannot update a document that already exists, and it cannot carry anything a script
  worked out. It can only add a new small document after each reply, holding the reply's text and the
  session's local id.
- The fallback works and writes a real row: a script checks the basic signals after each reply and
  tells Claude to write the row only when they differ from last time. It did not loop.
- A Stop hook that ships in a plugin saved to the account does run in a cloud session, from the
  first reply of a new session on, and its direct write reaches the page.

## What is in this folder

| File | What it does |
| --- | --- |
| `.claude-plugin/plugin.json` | Makes the folder a plugin named `stop-hook-test`. |
| `hooks/hooks.json` | What the plugin runs after every response: `log-stop.py`, and one direct write of a small test document to the trial copy. |
| `hooks/log-stop.py` | Appends the time, the hook's whole input and a few environment variables to `~/stop-hook-test/log.jsonl`. Prints nothing. |
| `hooks/check-row.py` | The fallback. Not wired into `hooks.json`: it was tested from a settings file inside one session, so that saving the plugin does not make every session on the account take extra steps. |

To build the plugin file: zip the contents of this folder with `.claude-plugin/plugin.json` at the top
and name the file `stop-hook-test.plugin`.

## The questions and what the tests showed

### Question 1. Does a Stop hook that ships in a plugin run in a cloud session?

Yes. The plugin was saved to the account and a new session was started from the phone app in
another repository (`session_01JYrCdatheWmacNygbqBWMK`). After its first reply, "Hello! What would
you like to work on...":

- `log-stop.py` had written its line, with `CLAUDE_PLUGIN_ROOT` pointing at the plugin's synced copy
  (`~/.claude/plugins/synced/<account>/stop-hook-test`).
- The plugin's direct write had created its test document on the trial copy 0.4 seconds after the
  reply, so the page-data server was connected in time for the first reply. The second reply got its
  own document as well.

The plugin's hooks also started running in the session that was already open when the plugin was
saved, the next time that session was resumed. So saving a plugin with a Stop hook reaches existing
sessions too, not only new ones.

Also seen: a Stop hook in the container's own `~/.claude/settings.json` runs in a cloud session and
is picked up without a restart.

### Question 2. Which session id does the hook get?

The hook's `session_id` is a local id (`d2a862b4-b881-5073-9302-39205185ff39` in the test session),
not the cloud id that rows are named after (`session_01JYrCdYNPwLreyVWeVyq3ZD`). The cloud id is in
the environment variable `CLAUDE_CODE_REMOTE_SESSION_ID`, as `cse_01JYrCdYNPwLreyVWeVyq3ZD`; the row's
name is `session_` plus the part after `cse_`, which is what `wrap/session-scan.py` already does.

A command hook can read that variable. An `mcp_tool` hook cannot: `${CLAUDE_CODE_REMOTE_SESSION_ID}`
in its input became an empty text. The plugin's hook in the new session showed the same pair: local id
`c4c3f11b-454c-57c9-912b-6d0b604bec82` in the input, `cse_01JYrCdatheWmacNygbqBWMK` in the variable.
The local id of the test session stayed the same after its container was stopped and resumed twice.

### Question 3. Can an `mcp_tool` hook call the page-data tools?

Yes. With `"server": "claude-artifacts"`, a read (`db_get` of `meta/config`, 0.33 seconds) and writes
(`db_write`, op `set`) to the trial copy succeeded. The tool's answer does not reach Claude, and a
failed call is recorded as an error that does not stop anything and that Claude does not see.

The page's slug has to be written out in the hook. A hook cannot look the page up by its title.

### Question 4. What can the direct write carry?

| In the hook's input | Result |
| --- | --- |
| `${last_assistant_message}` | The whole text of Claude's final reply. |
| `${session_id}`, `${prompt_id}`, `${cwd}`, `${permission_mode}` | Filled in, also inside a longer text and in the document's path. |
| `${effort.level}`, `${background_tasks.0.command}` | Filled in: a dot reaches inside a value. |
| `${stop_hook_active}` | The text `false`, not a yes/no value. |
| `${no_such_field}` | An empty text. |
| `${CLAUDE_CODE_REMOTE_SESSION_ID}` | An empty text: environment variables are not filled in. |
| A time | Not in the input. The server stamps every document with `updatedAt`, which serves as the time. |

Three limits decide what this is good for:

1. It cannot name the row. Rows are `sessions/session_...` and the hook only has the local id.
2. It cannot update a document. The database refuses any write to an existing document that does not
   carry that document's current version (`ifVersion`), and a hook has no way to read the version
   first. The second write to a fixed path was refused with `version_mismatch`. So every reply needs
   its own new document; `<session_id>_<prompt_id>` in the path gives one per turn.
3. It cannot carry a result worked out by a script. Only values from the hook's input are filled in,
   and `db_write_files`, which would read a file a script wrote, answered "this client cannot attach
   files".

So the direct write gives, per reply and at no cost in Claude steps: the reply's text, the time, the
local session id and the working folder. It does not give the branch state or whether `/later` is
needed, and it lands in a separate pile of documents, not in the row.

### Question 5. The fallback: a script checks, Claude writes the row only on a change

`check-row.py` runs `wrap/session-scan.py` (is `/later` still needed) and `wrap/git-state.sh` (is the
branch merged, pushed, clean), and looks for a question in the final reply the same way
`session-scan.py` does. It reduces these to yes/no values and compares them with the values it saved
last time. Same values: it says nothing. Different values: it saves the new ones, then blocks the
stop with a message that tells Claude which row to write, with which fields, on which page.

What happened in the test session:

| Round | Result | Time |
| --- | --- | --- |
| First reply | Blocked once. Claude read the row, wrote it to the trial copy and answered with one line. | Check 0.69 s; the extra step 8.5 s |
| The stop after that extra step | Skipped, because `stop_hook_active` was true. No second block. | 0 s |
| A reply with the same signals | Said nothing. | Check 0.97 s |
| Same check as a background hook (`asyncRewake`) | The reply ended at once; the session was woken 2.9 s later and wrote the row. The stop after it was skipped as well. | Check 0.94 s |

It cannot loop for three reasons, the first two seen working: it skips whenever Claude is already
continuing because of a Stop hook; it saves the new values before it blocks, so the same values never
block twice; and Claude Code itself ends a turn after eight blocked stops in a row.

## What it costs per response

| | Every response | Only when a signal changed |
| --- | --- | --- |
| Direct write | One hidden write, done within 0.4 seconds of the reply in the new session. Nothing for Claude to do, nothing added to the conversation. | Nothing more. |
| Fallback, blocking | A hidden check of 0.7 to 1.0 seconds before the session counts as finished. Nearly all of it is `git fetch`; the rest takes 0.03 seconds. | One extra step by Claude: 8.5 seconds, three requests to the model (four when the page-data tools have to be loaded first), each reading the whole conversation again from the cache, about 600 tokens written. In the conversation: two tool calls and one short line after the real reply. In the phone app, a button for the page ("Session status (hook test)") also appeared under the reply. |
| Fallback, background | No wait. | The same extra step, started about 3 seconds after the reply. |

The signal that changes most often is "the last reply asked something". In a back-and-forth session it
can flip on every other reply, and each flip is one extra step.

## What would have to change in `session-status/` to use this

Not done; listed so the size of the job is clear.

- `hooks/hooks.json` and the check script added to the plugin, and to the file list in `build.py`.
- The page's slug in the hooks file. A hook cannot find the page by title, so either `build.py` takes
  the slug and writes it in (one build per account, after `/sessions setup`), or the hook's message
  tells Claude to find the page the way `/wrap` step 6 does, which is one more tool call per write.
- The row format (written in `wrap/SKILL.md` step 6, `skills/sessions/SKILL.md` step 3 with `plan.py`,
  and `normalise()` in `index.html`): a new value `hook` for `by`, and a rule for what a hook may
  overwrite. The test replaced the whole row. A real version must keep the items `/wrap` found.
- (Found not to work on 21 December, see "Stage 2" below.) To cut the extra steps, both variants together: the direct write stores each reply's text, and the
  page works out "asked something" and the last activity from it; the fallback then only fires for
  the branch and `/later` signals, which change rarely. For that the row needs one new field holding
  the local session id (the script knows both ids), the page has to read the new documents and match
  them to rows by it, and `/sessions` has to delete old ones.
- The README: what the hook does, that it runs in every session on the account, and how to turn it off.

## Stage 2, tested on 21 December 2026: updating with no step in the main chat

Two ways were tried to keep "the last reply asked something" and the last activity current without
Claude taking a step in the conversation. Neither works as things stand.

**Reply documents read by the page.** The hook's direct write stores each reply, and the page was to
pick the newest one per session. It cannot: page code gets a document's id and fields but not the
time it was written (checked in the database's type definitions and by probing the page's database
object in the artifact viewer), and the hook has no time or running number to put in the document
or its name (the turn id is random). With two documents for one session the page cannot tell which
is newer.

**A helper agent run by the hook.** A Stop hook of the kind `agent` with `"model": "haiku"` starts a
small agent after each reply. In the test it had the session's tools, found the page-data tools and
read a document (`db_get` worked). Writing was refused, and so was running a command: "Permission
to use mcp__claude-artifacts__db_write has been denied because Claude Code is running in don't ask
mode", and the same for Bash. An agent hook only gets tools that a permission rule already allows.
It would need such rules in every environment the sessions run in, which was not tried because it
widens what sessions may do without asking. The hook took 11 seconds per reply, during which the
session does not count as finished, and it cannot run in the background.

So only stage 1 is workable today: the script checks after each reply, and Claude writes the row
in the conversation when something changed.

## What was not tested

- The fallback from a plugin. Only the logging hook and the direct write were shipped in the plugin;
  the check script ran from a settings file in one session.
- Most of what the Claude app shows the user. One thing is known, from the phone app: when Claude
  wrote the row, a button for the page appeared under the reply. Whether a notice for the hook's
  block or for a failed write is shown was not looked at.
- Permission modes other than auto. The direct write was never held for approval in auto mode.
- Whether the local session id stays the same when a session gets a completely new container. It
  did stay the same across two stops and resumes of the same container.
- A session with several repositories, or with none, in the fallback's message.
- Sessions on the user's own computer. The check script skips them; the direct write was not tried there.
- The page reading the reply documents, matching them to rows, or deleting old ones. No page was
  changed, and today's page reads only the `sessions` documents, so those documents would not show.
- The row on the real page with the real database. What was checked: the page from `main`, run in
  the artifact viewer with a stand-in database holding the row exactly as the hook had Claude write
  it. The row was drawn under its project as "Needs you" with its three items, and counted in the
  tiles at the top. `by: "hook"` is not a value the page knows, so the row is labelled "Checked",
  like a row from a refresh. When the row was changed in that database while the page was open,
  the page redrew it within a few seconds without Refresh being pressed.
- Any account other than the one the test ran on.

## Cleaning up after the test

- Remove the `stop-hook-test` plugin from the account. While it is saved, its hooks run after every
  response in every session, and since the trial copy is gone its direct write now fails quietly.
- The trial copy "Session status (hook test)" and its scheduled task were deleted on 21 December 2026.
