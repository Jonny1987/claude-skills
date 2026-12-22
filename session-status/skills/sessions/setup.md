# /sessions setup: create the dashboard, or update it

The user runs this once, in a new session they started for it. It creates their "Session status" page, gives the page
its database and its Refresh button, and makes **this session** the one the button wakes. Run again later, in the same
session, it updates the page, the stored refresh files and the task's message, and keeps the rows and the settings.

Anything after `setup` is the page's title: `/sessions setup Session status (trial)`. That is only for trying a second
copy next to the real one: /wrap and /sessions look for the title `Session status` and nothing else. Without it,
TITLE below is `Session status`.

Tools may be deferred: load them with ToolSearch before saying one is missing (`list_artifacts`, `publish_files`,
`read_declaration`, `declare_capabilities`, `db_get`, `db_list`, `db_write`, `db_write_files` of claude-artifacts;
`get_session`, `list_triggers`, `get_trigger`, `create_trigger`, `update_trigger` of claude-code-remote).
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
`page_sha256`, `task_name`, `task_message_file`, `light_task_name`, `light_task_message_file` and the entries for the
stored refresh files.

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

## 4. The stored refresh files
The Refresh task does not use the installed plugin. It loads three files from the page's data, collection `skill`, so
that a refresh still works in a session where the plugin has not loaded.
- New page: send the entries step 2 printed with `db_write_files`.
- Existing page: `db_list` the collection `skill` with `as_file` true, run the step 2 command again with
  `--skill-list <the path db_list gave>` added, and send the entries it prints with `db_write_files`. It leaves out
  files that are already stored unchanged; when it prints `(none)`, there is nothing to send.

## 5. The scheduled tasks
There are two, both tied to this session: the Refresh button's (`task_name`, message in `task_message_file`) and the
light check's, which the page starts by itself when it is opened (`light_task_name`, message in
`light_task_message_file`). Do the steps below for each.

Read the message file whole. That text, unchanged and complete, is the task's message. It has to be passed as
the tool's `prompt` argument, so copy it with care: it holds a small script whose lines and quotes must stay as they
are. A line break after its last line does not matter.
`list_triggers`, and look for a task whose `persistent_session_id` is this session's id and whose name starts with the task's name.
- Found: `update_trigger` with its id, `prompt` = the message, `enabled` true, and nothing else.
- Not found: `create_trigger` with `name` = the task's name, `prompt` = the message and `initiation` `human_request`, and
  nothing else: no `cron_expression`, no `run_once_at`, no `persistent_session_id`, no `create_new_session_on_fire`.
  Created like this, the task is tied to this session and runs only when something starts it.

Then `get_trigger` with the task's id and check two things: its `persistent_session_id` is this session, and its stored
prompt begins and ends like the message. Note both ids (`trig_...`).

## 6. The settings
`db_get` `meta/config`. The time is `date -u +%FT%TZ`.
- It does not exist: `db_write` it with op `set`:
  `{"refreshTaskId": "<trig_...>", "lightTaskId": "<trig_...>", "buttonSessionId": "<session_...>", "mergeTargets": {}, "pageSha256": "<page_sha256>", "setupAt": "<time>"}`
- It exists: `db_write` it with op `merge`, with `ifVersion` set to the version `db_get` returned, and with the
  five fields `refreshTaskId`, `lightTaskId`, `buttonSessionId`, `pageSha256` and `setupAt`. Leave `mergeTargets` out, so the map
  the user built stays. If the `refreshTaskId` or `buttonSessionId` it held differs from the new one, keep the old
  values for the report in step 8.

Setup writes no rows and does not touch `meta/refresh`.

## 7. Check, then clean up
- `db_list` the collection `skill`: three documents, with the ids `skill-md`, `plan-py` and `branch-check-sh`, whose
  `name` fields are `SKILL.md`, `plan.py` and `branch-check.sh`.
- `db_get` `meta/config`: both task ids and this session's id are there.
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
  sessions, removes deleted ones and adds new ones, without branch checks, on Haiku, in this session too.
- Every repo's work is taken to be merged into its default branch. `/sessions target owner/repo branch` records
  another branch for a repo.
- On a second run: what changed (the page republished or already current, which stored files were replaced, each
  task's message replaced or a new task created).
- If step 6 found an older task or session in the settings: that task (its id) and that session are no longer used
  by the button. Setup has not removed them; the user can delete the task and archive the session.
