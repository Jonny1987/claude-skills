# /sessions setup: create the dashboard, or update it

The user runs this once, in a new session they started for it. It creates their "Session status" page, gives the page
its database and its Refresh button, and makes **this session** the one the button wakes. Run again later, in the same
session, it updates the page, the stored refresh files and the task's message, and keeps the rows and the settings.

Anything after `setup` is the page's title: `/sessions setup Session status (trial)`. That is only for trying a second
copy next to the real one: /wrap and /sessions look for the title `Session status` and nothing else. Without it,
TITLE below is `Session status`.

Tools may be deferred: load them with ToolSearch before saying one is missing (`list_artifacts`, `publish_files`,
`read_declaration`, `declare_capabilities`, `db_get`, `db_list`, `db_write`, `db_write_files` of claude-artifacts;
`get_session`, `create_session`, `list_triggers`, `get_trigger`, `create_trigger`, `update_trigger` of claude-code-remote).
Do the steps in order and stop at the first one that fails, saying which and why. Setup never deletes a page, a row
or a scheduled task.

## 1. Check that this session can serve the button
- Run `echo "$CLAUDE_CODE_REMOTE_SESSION_ID"`. If it prints nothing, this is not a cloud session. Stop and say that
  setup has to run in a Claude Code cloud session (claude.ai/code or the Claude app), because the Refresh button wakes
  the session it was set up in.
- `get_session` with no arguments. Note this session's id (`session_...`) and title. That id is the one used in
  every step below; the variable above shows the same session with the prefix `cse_`. If it shows that another session
  or a scheduled task started this session (a `parent_session_id`, or `lineage.depth` above 0), stop: only a session
  the user started themselves has all the tools a refresh needs. Ask them to start a new session and run setup there.
- If this conversation already holds other work, tell the user that every refresh will then run in this conversation,
  recommend a new session used for nothing else, and go on only if they say so.

## 2. Prepare the files
From the working directory, run `python3 -I "${CLAUDE_SKILL_DIR}/setup-files.py"`, adding `--title "TITLE"` when a
title was given (find the script with `find ~/.claude/plugins ~/.claude/skills -path '*/sessions/setup-files.py' | head -1`
if that path doesn't exist). It copies what setup sends into `./session-status-setup/` and prints `page_file`,
`page_sha256`, `task_name`, `task_message_file`, `light_task_name` and the entries for the stored refresh files.

## 3. The page
`list_artifacts` with query TITLE. The page is the entry whose `title` is exactly TITLE, whose `rel` is `mine` and that
is not `soft_deleted`; of several, the one updated last, and tell the user there are several.

The page declares exactly these capabilities, WANTED below: a database only the owner reads and writes, and permission
to start a scheduled task.

    {"db": {"rules": [{"path": "", "read": "owner", "write": "owner"}]},
     "mcp": {"servers": [{"server": "Claude Code Remote", "tools": ["fire_trigger"]}]}}

- **No page yet.** `publish_files` with `files` = `[{"as": "index.html", "path": <page_file>}]`, `title` TITLE and
  `icon` `list`. Note the slug, version and url it returns. Then `declare_capabilities` with that slug, that version as
  `base_version`, and WANTED.
- **The page exists.** `read_declaration`. If it does not declare the same two capabilities with the same settings
  as WANTED, `declare_capabilities` with WANTED.
  Then `db_get` `meta/config`. If its `pageSha256` equals the `page_sha256` from step 2, the page is current: leave
  it. In every other case, also when the document or the field is missing, publish the new page: `list_files` on
  the slug first, as `publish_files` asks, then `publish_files` with the same `files` plus `slug` and `base_version`
  (the live version: the one the last call returned). Pass `shared_live` when the page's `read` value is not `owner`.

If `publish_files` is refused because the client cannot attach files, read `page_file` and send its content with
`publish_version` in the same way.

## 4. The stored files
The two tasks do not use the installed plugin. The refresh loads three files from the page's data, collection `skill`, and
the light check two (`light-check.md` and `plan.py`), so that both work in a session where the plugin has not loaded.
- New page: send the entries step 2 printed with `db_write_files`.
- Existing page: `db_list` the collection `skill` with `as_file` true, run the step 2 command again with
  `--skill-list <the path db_list gave>` added, and send the entries it prints with `db_write_files`. It leaves out
  files that are already stored unchanged; when it prints `(none)`, there is nothing to send.

## 5. The check session and the scheduled tasks
The page starts its light check by itself, so that check gets a session of its own, the check session. Its conversation
stays short, which is what makes the check cheap. `db_get` `meta/config` on the page.
- It names a `checkSessionId`, and `get_session` with that id says the session is not archived and that it was started
  from the branch `session-status-check`: keep using it. (Version 0.8.0 made one without the branch: replace it.)
- Otherwise `create_session` with `title` `TITLE: light check`, `model` `sonnet`, `source_url`
  `https://github.com/Jonny1987/claude-skills`, `source_revision` `session-status-check`, and nothing else: no `prompt`.
  That branch holds only the settings that keep the session small (a session without them costs about five times as much a
  check, and does not know the task's message). If the branch or repo cannot be reached, stop and say so. Note its id (`session_...`). Not Haiku: a session on Haiku has to wait for the user's approval at every
  write. When the user asked for a fresh check session (its conversation has grown long), do this also when the old one
  still works, and name the old one in step 8.
  Then `get_session` with the new id. A new session takes over this session's permission mode. When it is not
  `auto`, say in step 8 that the check session would wait for an approval at each step while nobody is watching, and that
  the user should open it and switch it to Auto.

Run the step 2 command again with `--slug <the page's slug>` added: it now also writes `light_task_message_file`.

There are two tasks:

| Task | Name | Message | Session it is tied to |
| --- | --- | --- | --- |
| the Refresh button's | `task_name` | `task_message_file` | this session |
| the light check's | `light_task_name` | `light_task_message_file` | the check session |

For each: read the message file whole. That text, unchanged and complete, is the task's message. It has to be passed as
the tool's `prompt` argument, so copy it with care: it holds a small script whose lines and quotes must stay as they
are. A line break after its last line does not matter.
`list_triggers`, and look for a task whose `persistent_session_id` is the task's session and whose name starts with the
task's name.
- Found, for the Refresh button's: `update_trigger` with its id, `prompt` = the message, `enabled` true, and nothing else.
- Found, for the light check's: compare its stored prompt with the message. The same: leave it, only setting `enabled`
  true if it was off. Different (rare: its steps are stored in step 4, and the message only fetches them): only the
  session a task is tied to may change its message, and the check session must not be asked to. Create a fresh check
  session as above and a new task tied to it, and name the old session and task in step 8.
- Not found: `create_trigger` with `name` = the task's name, `prompt` = the message and `initiation` `human_request`,
  and for the light check also `persistent_session_id` = the check session's id. Nothing else: no `cron_expression`, no
  `run_once_at`, no `create_new_session_on_fire`. Without `persistent_session_id` a task is tied to this session. A task
  created like this runs only when something starts it.

Then `get_trigger` with the task's id and check two things: its `persistent_session_id` is the right session, and its
stored prompt begins and ends like the message. Note both ids (`trig_...`).

A dashboard set up with version 0.7.0 has a light check task tied to this session. It is no longer used: leave it, and
name it in step 8.

## 6. The settings
`db_get` `meta/config`. The time is `date -u +%FT%TZ`.
- It does not exist: `db_write` it with op `set`:
  `{"refreshTaskId": "<trig_...>", "lightTaskId": "<trig_...>", "buttonSessionId": "<session_...>", "checkSessionId": "<session_...>", "mergeTargets": {}, "pageSha256": "<page_sha256>", "setupAt": "<time>"}`
- It exists: `db_write` it with op `merge`, with `ifVersion` set to the version `db_get` returned, and with the
  six fields `refreshTaskId`, `lightTaskId`, `buttonSessionId`, `checkSessionId`, `pageSha256` and `setupAt`. Leave
  `mergeTargets` out, so the map the user built stays. If a task id or session id it held differs from the new one, keep
  the old values for the report in step 8.

Setup writes no rows and does not touch `meta/refresh`.

## 7. Check, then clean up
- `db_list` the collection `skill`: four documents, with the ids `skill-md`, `plan-py`, `branch-check-sh` and
  `light-check-md`, whose `name` fields are `SKILL.md`, `plan.py`, `branch-check.sh` and `light-check.md`.
- `db_get` `meta/config`: both task ids and both session ids are there.
- `read_declaration`: both capabilities are declared.
- `rm -r ./session-status-setup`, from the working directory where step 2 made it.
Do not start either task yourself.

## 8. Tell the user
In plain sentences:
- The page's link (the `url` from step 3).
- This session, by its title and `https://claude.ai/code/<session id>`, is now the one the Refresh button wakes.
  **It must never be archived: the button stops working if it is.** Suggest renaming it to something recognisable,
  such as "Session dashboard refresh button". Each refresh runs in this conversation, on this session's model.
- To fill the page: open it and press Refresh. The first press asks whether the page may use Claude Code; allow it.
  A refresh takes a few minutes. Running /sessions in any session does the same.
- Opening the page also starts a light check by itself when nothing was checked for 30 minutes: it marks archived
  sessions, removes deleted ones and adds new ones, without branch checks. It runs in a session made for it, "TITLE:
  light check" (give its link). **That session must not be archived either**: the page's own check stops if it is.
- Every repo's work is taken to be merged into its default branch. `/sessions target owner/repo branch` records
  another branch for a repo.
- On a second run: what changed (the page republished or already current, which stored files were replaced, each
  task's message replaced or a new task created).
- If step 5 or 6 found an older task or session: that task (its id) and that session are no longer used. Setup has not
  removed them; the user can delete the task and archive the session.
