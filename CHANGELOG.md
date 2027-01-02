# Changes

Every change made to the skills in this repository, newest first, with the reason for it.

The first commit holds the `site-review` skill as it stood on 28 November 2026. The entries below
that date describe how it got there; the earlier versions themselves were not kept, so they are
described here and not available as commits. From the first commit on, each change is its own
commit and gets an entry here.

## What has and hasn't been tested

The two lists below are about `site-review`. For `backlog-review`, see the entry of
14 December 2026.

- **Tested:** every script, run from the packaged skill against small test sites with an old and
  a new copy side by side: matched screenshot pairs, the three kinds of measurement, the record
  checker, the installer, and marking where a branch starts. The scripts were also tried against
  a second real project built very differently from the first.
- **Not yet tested:** a complete review run from start to finish with live agents. The written
  instructions (the main skill file, the briefs, the set-up guide) have been read through cold by
  a fresh agent but not yet followed in a real run, apart from the survey brief, which a fresh
  agent has followed on a copy of a real project, and the guide to adding What's changed, which a
  fresh agent has followed five times from start to finish on small made-up sites: three with
  no build step, one with a build step and one drawn by a server. Uploading the skill to claude.ai,
  and the branch rename in a real cloud session, are also untried.

## 2 January 2027

### global-rules: a project's main chat hands real work to a thread

The main chat of a claude.ai project can run on a small model, such as Haiku, while its threads run
on Opus. The rules now say what it may answer itself (what a quick lookup settles) and that
everything else, questions that need thought included, goes to a thread: on the default model, or
on Fable when the result wanted is a plan, a design or a hard decision. The rest of
that section and the one on Trello cards in the chat say the same in fewer words, to stay under the
size at which the loader warns.

- **Tested:** a Haiku agent given the rules and ten made-up requests sent each one where I'd want it.
- **Not yet tested:** a real project's main chat under this rule.

### global-rules, todo, todo-agents, backlog-review: Trello cards anyone can follow

The rule for cards asked for a file path, line, size, repo and branch on every card, even one that
needs no code, so cards were long and hard to read. A card is now short and in plain words: why
first, then what to do, how, any background, and "Done when". Cards that need code end with a
"Technical details" section, so a session can still work from them. The rule is in
`global-rules/rules.md`, where `later` and `wrap` already take it from. `todo`, `todo-agents` and
`backlog-review` had wording of their own, which now says the same.

- **Not yet tested:** a card written by a new session under this rule.

## 26 December 2026

### wrap: finds unanswered questions in a project thread too

In a thread of a claude.ai project, `wrap/session-scan.py` printed "transcript=not found", and
`/wrap` went by what Claude still remembered. In a long thread it could miss an early question.
The script was not looking in the wrong place: in such a thread Claude runs outside the container,
and no log of the conversation is written there. Step 1 of `/wrap` now reads the thread's own
messages with the project's `read_thread` tool, which returns the whole thread. The script says
which of the two cases it is in. Anywhere else without a log, `/wrap` says that early questions
may be missing.

- **Tested:** in a project thread, the container held no log, the script printed the new line, and
  `read_thread` returned every message from the first on, a question and a decision card among
  them. Given a log file, the script still lists its questions as before.
- **Not yet tested:** a run of `/wrap` in a project thread, and a thread long enough to need more
  than one page or to have been compacted.

### wrap: leaves the dashboard alone unless its plugin is installed; session-status 0.9.6

I don't find the Session status dashboard useful, but want to keep `/wrap`. Until now `/wrap`
wrote a session's row whenever a page titled "Session status" existed, even installed on its own.
Now it looks for the page only when the `sessions` skill, which comes with the `session-status`
plugin, is among the session's skills. So which of the two is installed is the switch: the plugin
for `/wrap` with the dashboard, `wrap` alone for `/wrap` without it. The plugin's hook, which
updated the page after every reply, goes with the plugin.

Without the dashboard, `/wrap` no longer reads its list of merge branches. So that work is still
checked against the right branch, "the development branch" in my own rules now means the branch
named `development`, `develop` or `dev`.

- **Tested:** `wrap` builds as its own plugin with `build-plugin.py`, holding the skill and its two
  scripts and no hook, and both scripts run from the built file. The dashboard plugin still builds.
- **Not yet tested:** a run of `/wrap` from the saved plugin.

### todo-all: a new skill that also offers later and backlog cards

`/todo-all` works as `/todo` does, but reads the To Do, To Do Later and Backlog lists and shows
the cards grouped by list. It holds only the differences and reads `todo/SKILL.md` for the steps,
so it needs `todo` installed. A list the board doesn't have is skipped. Step 1 of `todo/SKILL.md`
now lets a skill that sends Claude there name more lists.

- **Tested:** it builds with `build-plugin.py`, and the command it uses to find `todo` finds the
  copy saved to my account in a cloud session.
- **Not yet tested:** a run of `/todo-all`.

### todo, todo-agents, site-review: questions first, then no more questions

- **todo and todo-agents prepare the picked cards.** Before the first card starts, Claude asks its
  open questions about all of them in one message, each with a recommended answer, and completes
  every description that is missing or too thin. My own words stay; additions go below them.
- **After that they don't ask.** Claude does what it would recommend and notes it on the card. It
  stops only when a wrong choice could do harm that reverting a commit doesn't undo, such as
  losing stored data. `site-review` has the same rule between its opening questions and its
  closing summary.
- **todo uses workers for several cards**, as the global rules now say. Cards are therefore no
  longer held back in a long session: an unrelated one goes to a worker.

`wrap/SKILL.md` refers to a step of `todo` by number, which changed from 7 to 9. The plugins have
to be saved again.

- **Tested:** all three build with `build-plugin.py`.
- **Not yet tested:** a run of any of them with the new steps.

### global-rules: a card for every task, and who does the work

- **A card for every task.** A task I give Claude that changes files or anything outside the chat
  now gets a Trello card in Doing before the work starts, even when I say to do it now. Questions,
  follow-ups to the task in hand and work that came from a card get none.
- **Several tasks in a row go to workers.** The rules said the main session does all the
  implementation. With several cards that session fills up and may have to stop in the middle of
  one. A single task is still done in the session itself, which is cheapest and keeps what was
  said in the chat. With several, the session only coordinates and each task goes whole to an
  Opus subagent of its own. Using workers for everything was considered and not chosen: every
  small task would pay for a briefing and for reading the code again.

The rules are 9,016 characters; the loader warns from 9,200.

- **Tested:** the loader, pointed at the new file, prints it whole with no warning note.
- **Not yet tested:** a session that follows either rule.

### session-status 0.9.5, wrap: asking whether to archive no longer counts as an open question

A finished session whose last reply ended "do you want to archive it?" was moved to "Needs you"
on the Session status page. Claude Code's own end-of-turn box asks that in any finished session.
The hook (`asked()` in `session-status/hooks/check-row.py`) and `wrap/session-scan.py` now leave
out a paragraph whose only question is whether to archive the session. Archiving something else
("the old orders table"), or a second question in the same paragraph, still counts. The
session-status plugin has to be built and saved again, and `wrap` too where it is installed alone.

- **Tested:** nine replies through both scripts, and the whole hook run three times: a plain
  reply, then the archive question (no update sent, so a wrapped row stays wrapped), then a real
  question (update sent).
- **Not yet tested:** the saved plugin in a real session.

### global-rules: the rules are shorter, to make room for new ones

`global-rules/rules.md` was 23 characters short of the size at which every session starts with a
warning. It went from 9,177 to 8,592 characters. No rule was meant to change. Shortened: the
reasons to give with a suggestion, the To Do and Backlog descriptions, the Label line, the
section "Trello cards stay out of the chat", and a few phrases elsewhere.

- **Tested:** the loader, pointed at the new file, prints it whole with no warning note.
- **Not yet tested:** whether sessions follow the shorter wording as well as the longer one.

### todo, todo-agents: a card that is partly finished shows it

Some of my cards hold several tasks, and sometimes only some of them can be done now. Both
skills said to comment on a card with what is done and what remains, and both ended with "Don't
edit, archive or otherwise move cards", so the description could never be brought up to date. A
card whose description lists five tasks kept listing all five as open, with the truth further
down in a comment.

Step 7 of `todo/SKILL.md` and step 10 of `todo-agents/SKILL.md` now say that a partly finished
card has to show it: where the description lists the tasks, Claude marks the finished ones there
and changes nothing else in it; otherwise the comment carries it. The closing line of each skill
now allows that one edit and still forbids every other edit, archiving and other moves.
`todo/README.md` says the same. Both plugins have to be saved again.

- **Tested:** both plugin files build with `build-plugin.py` and pass `claude plugin validate`.
- **Not yet tested:** a `/todo` or `/todo-agents` run that finishes part of a card. Where such a
  card should go when the session stops (it stays in Doing today) is not decided.

### global-rules: a partly finished card is recorded on the card

The sentence under "Picking up work from Trello" now also covers a card worked on outside
`/todo` of which only part gets done: Claude records on the card, in its description or a
comment, whichever fits, what is done and what remains.

To make room I shortened two things without changing what they say. The third line of the file
no longer says that the plugin needs no new upload (the plugin's README says it). The end of the
sentence reads "otherwise to Testing" where it read "to Testing if you could not test all of
it". The rules are 9,177 characters, 23 short of where the loader starts warning, so any further
rule needs something else shortened first.

- **Tested:** the loader, pointed at the new file, prints it whole with no warning note.
- **Not yet tested:** a session that finishes part of a card without `/todo`.

### global-rules: a card worked on outside /todo also goes to Doing

The sentence added in the entry below only covered the end of the work. Step 6 of the `todo`
skill also moves a card to the board's Doing list when work on it starts, so that no other
session takes it, and outside the skill nothing said so. The sentence under "Picking up work
from Trello" now covers both: to Doing when Claude starts on a card, and to Done or Testing
when it is finished. `todo/SKILL.md` and `todo-agents/SKILL.md` already had the step and are
unchanged.

The rules are now 9,157 characters, 43 short of where the loader starts warning.

- **Tested:** the loader, pointed at the new file, prints it whole with no warning note.
- **Not yet tested:** a session that works on a card without `/todo` and moves it.

### global-rules: a card finished outside /todo is moved too

On 22 December 2026 the section "Testing and finishing a Trello card" was taken out of
`global-rules/rules.md`, because the last step of the `todo` skill says the same. That left a
gap: the step only applies while `/todo` or `/todo-agents` is running. If I ask in plain words
for the fix a card describes, and the session does it without the skill, nothing told it to
move the card, and the card stayed on the To Do list. `/wrap` only catches cards the session
itself moved to Doing.

"Picking up work from Trello" in the rules now says it in one sentence: when a card's work is
finished outside `/todo`, test it and move the card without asking, to Done when Claude tested
it and it works, to Testing when it could not test all of it. The lists are named in the
sentence, so it also holds in a session that does not have the `todo` skill.

The rules are now 9,152 characters; the loader warns from 9,200, so the next addition needs
something shortened first. The plugin's version stays 0.4.0.

- **Tested:** the loader, pointed at the new file, prints it whole with no warning note.
- **Not yet tested:** a session that finishes a card's work without `/todo` and moves the card.

## 25 December 2026

### global-rules: archiving is offered only after a clean wrap

On 25 December 2026, in the session "Trello card prioritization", Claude asked "Shall I archive
this session?" straight after `/later` had reported its cards, with Archive as the only button.
I ran `/wrap` a minute later and it found four things that existed only in that chat. The prompt
did not come from `/later` or `/wrap`: the app gives Claude a tool for the box under a reply,
and that tool's own instructions tell it to ask about archiving once it judges a session
finished. Nothing in my rules limited that.

`global-rules/rules.md` has a new section, "Archiving a session". Claude does not offer to
archive on its own judgement. With a wrap skill in the session, it offers only after that skill
ran after the last change and ended with "Wrapped: nothing left here.", and suggests running it
when a session looks finished. Without the skill it checks for itself first (unanswered
questions, work not committed, pushed or merged, issues and manual steps not recorded) and names
what it finds. The second half is there because the rules load in every session, and `/wrap`
comes with a different plugin that a session may not have.

The rules are now 8,936 characters; the loader warns from 9,200. The plugin's version stays
0.4.0: sessions download `rules.md` when they start.

- **Tested:** the loader, pointed at the new file, prints it whole (8,936 characters) with no
  warning note.
- **Not yet tested:** whether Claude then holds back the app's archive prompt, with or without
  the wrap skill. That shows only in later sessions.

### session-status 0.9.4: chats are recognised by their folder

0.9.3 did not work: two chats still got "Status page updated." on 25 December 2026, at least one of them started after
0.9.3 was saved. It looked for the start type `sdk-ts`, which a chat's log shows, but that evidently does not reach the
hook, or not under that name. I had only tried it with made-up values.

The hook now goes by the folder. In all four chats whose log holds the hook's own message, it ran in `/home/claude`;
every Claude Code session looked at ran under `/home/user`. Its message to Claude now also names the plugin version,
so that a chat still running an old copy can be recognised.

Tested by running the hook with the folders from those logs. Not yet tested in a real chat.

## 24 December 2026

### wrap: when nothing is left, it offers the app's Archive button

`/wrap` ended a finished session with the line "Wrapped: nothing left here. Safe to archive.",
and I then had to find the archive control myself. The Claude Code cloud app can show a box under
a reply with a question and buttons, and one of the buttons it offers is its own archive action.
Step 7 of `wrap/SKILL.md` now says to use it: when the result is `Wrapped` and Claude has the
tool that fills that box, it asks "Archive this session?" there, with Archive as the only button.
It still never archives a session itself.

The question goes in the box only, and the reply still ends with the `Wrapped:` line. That is on
purpose. The session-status hook treats a question mark in a reply as a question left open, and
would put a session that has just been wrapped back under "Needs you". This happened to the
session that made this change, after a reply that ended by asking whether to archive it.

Without the tool, and when the result is `Not wrapped`, nothing is offered. `wrap/README.md` says
the same. The `session-status` plugin, which carries `wrap`, has to be saved again; its version
stays 0.9.3, as for the earlier change that touched only `wrap`.

- **Tested:** the hook's own test for a question, `asked()` in `session-status/hooks/check-row.py`,
  was run on two closing replies. One ending with the `Wrapped:` line gave no question. The same
  reply with "Archive this session?" added gave one.
- **Not yet tested:** a `/wrap` run that shows the button; whether Claude keeps the question out
  of the reply when the tool's own instructions ask for it there; apps other than the cloud app.

## 23 December 2026

### session-status 0.9.3: nothing is added to claude.ai chats any more

In a chat, a card for the page and "Status page updated." appeared after replies, while a Claude Code session shows them
once at most. The hook runs in both, but its quiet write never arrives in a chat: in two chats the hook gave up after
about 18 seconds and woke Claude, also when the page was already known. Why the write fails there is not known.

I chose to skip chats: the hook now stops at once in one. A new chat no longer gets a row by itself; `/wrap` still
writes one, and chats already on the page stay. It tells the two apart by `CLAUDE_CODE_ENTRYPOINT`: the Claude Code
sessions looked at report `remote`, `remote_mobile` or `remote_desktop`, the chats `sdk-ts`.

Tested by running the hook with each of those values and with none. Not tested in a real chat.

### session-status 0.9.2: a row left by a session deleted early goes away

My page kept showing a row called "hi" for a session that no longer existed. I had deleted the session before it got a
row of its own, so all that was left was a quiet write from the hook. The page shows such a write as a row, but the
light check and the refresh skipped it when its session was not in the list, so it stayed for good.

Both now look that session up like any other missing one. Not found: the write is deleted and counted as removed. Still
there: it gets its row. If the lookup fails in any other way, nothing is touched.

Tested by running `plan.py`, light and full, on made-up data with all three cases. Then on the real
page: the next light check removed the "hi" row.

Known gap: `/sessions setup` in a session that was already open changed nothing. The new plugin was in its container,
but beside the old copy (`session-status` and `session-status~g2`), and setup ran from the old one and said everything
was current. I had the page and its stored files updated from another session, with this version's `setup-files.py`.

### session-status 0.9.1: the page waits 5 minutes between light checks, not 30

The user's decision, after 0.9.0 brought a check with nothing to change down to about 193,000 tokens on the real
page. With 30 minutes, a session archived or deleted a moment ago could stay on the page for half an hour, which
looked as if the check did not work. Now opening the page starts a check when none ran in the last 5 minutes
(`LIGHT_AFTER_MS` in `session-status/index.html`, and the sentence on the page and in the README, the `/sessions`
instructions and the setup instructions). Nothing else changed. Checked: the plugin builds and passes the validator,
and the page's script still parses. Not tested: the page on claude.ai with the new wait. The page file changed, so
`/sessions setup` has to be run again after saving the plugin.

### session-status 0.9.0: the light check loads only what it needs, about a fifth of the tokens

Card: https://trello.com/c/DmsOzlZf. In 0.8.0 a check with nothing to change still took about a million tokens,
nearly all of them the same text read again at each step: every connected tool and all rules, for a job that needs
seven tools.

- **A small helper.** The check runs in its own `light-check` agent, on Haiku, with a short prompt and seven tools,
  in place of a general helper (about 62,000 tokens before it does anything).
- **A small session.** The check session starts from a branch, `session-status-check`, whose `.claude/settings.json`
  makes it an agent that can only start that helper. It starts at about 13,000 to 17,000 tokens in place of 93,000. The
  branch's files are in `session-status/check-session/`.
- **It stays small.** The same settings make Claude Code compact it at 67,000 tokens in place of 367,000, about
  every 20 checks, so it does not need replacing now and then.
- The task's message is one line, and the plugin's Stop hook is off in that session.
- The wait of 30 minutes is unchanged.

Measured on a new trial copy, "Session status (slim check test)", 47 to 48 rows, in the same way as 0.8.0:

| Run, final files | Time | Session (Sonnet): cache written / cache read / output | Helper (Haiku): the same | All tokens | List price |
| --- | --- | --- | --- | --- | --- |
| Nothing to change | 25 s | 2,055 / 64,845 / 235 | 29,930 / 91,699 / 2,219 | 0.19 million | $0.024 |
| With five changes, first turn of a new session | 39 s | 13,098 / 17,595 / 187 | 40,879 / 227,000 / 3,657 | 0.30 million | $0.065 |

An earlier version of the same files took 0.34 million tokens and $0.033 with five changes in a session already
running. As the session grows towards 67,000 tokens a check costs up to about 0.2 million tokens more (worked out).

Every run set the rows right: two archived sessions marked with their items kept, a deleted one removed, a missing one
added, a real title set, no row for the check session. After its conversation was compacted (forced with filler text, at a
56,000 limit), the session did the next check correctly.

Then on the real page (76 rows, 23 December), after I saved the plugin, ran `/sessions setup` and opened the page:

| Run | Time | Session (Sonnet): cache written / cache read / output | Helper (Haiku): the same | All tokens | List price |
| --- | --- | --- | --- | --- | --- |
| Started by the page itself, first in the new session, seven hours to catch up on (9 rows archived, 1 title, 4 updated from the hook) | 60 s | 15,773 / 14,916 / 186 | 85,009 / 320,467 / 9,144 | 0.45 million | $0.085 |
| Right after it, nothing to change | 22 s | 2,035 / 64,827 / 216 | 30,314 / 92,479 / 2,314 | 0.19 million | $0.024 |

The page started that first check on opening, with no button pressed, so claude.ai does allow it on a computer.

Not tested: opening the page on a phone. Known gap: a quiet write from a session that was deleted before it got a row is
never removed, and the page keeps showing it as a row (fixed in 0.9.2).

`/sessions setup` has to be run again after saving the plugin, and needs the branch `session-status-check` to exist.
0.8.0 was never installed, so skip it.

### session-status 0.8.0: the light check costs less than half, and all its writes arrive

Card: https://trello.com/c/DmsOzlZf. The light check woke the Refresh button's session, which took about
six steps of its own, each re-reading that session's whole conversation, and then a Haiku helper read a
long procedure. That was too much usage for what it does, and in the way of checking more often.

- **A session of its own.** `/sessions setup` now makes a second session, "Session status: light check",
  on Sonnet and with no repository, and ties the light check's task to it (setting `checkSessionId`).
  Its conversation holds nothing but light checks. It never gets a row.
- **Two steps instead of six.** The task's message holds the page's slug and a short brief for one Haiku
  helper. The session starts the helper and repeats its result; it finds no page and loads no files.
- **Fewer steps for the helper.** It loads the page's data and the session list in one step. `plan.py
  --light` then prints only the next calls, ready to send, the `meta/light` stamp included. When at most
  15 rows are missing from the 100 newest sessions they are looked up one by one; before, the helper read
  on through the whole list, about 20,000 tokens a page.
- **The steps are stored with the page** (`skills/sessions/light-check.md`, document
  `skill/light-check-md`), not in the message. A task's message can be changed only from the session the
  task is tied to, and setup runs in another one, so the message is meant never to change.
- The wait of 30 minutes (`LIGHT_AFTER_MS`) is unchanged.

Found and fixed on the way:
- The old helper sometimes changed folder before running `plan.py`, and `db_write_files` then refused the
  row files. In my measured run with changes the old check removed the deleted row and wrote its stamp, but
  wrote none of the other six rows. The new steps say not to change folder, and the commands `plan.py`
  prints hold full paths.
- `plan.py` read session lists from the transcript up to 30 minutes old. With checks closer together that
  would have hidden a session deleted since the last one. It now uses only lists received after the rows
  were read, or up to two minutes before.

Ruled out: **a check session on Haiku**, with no helper. It worked out the right changes in about 25
seconds, but every write to the page was held until a person approved it (three of three, in three
sessions). A Haiku helper started by a Sonnet session could write. A fresh session per run was already
ruled out in 0.7.0: it has no `list_sessions`.

Measured on a trial copy, "Session status (cheaper check test)", 45 to 48 rows, before and after in the same way:
I started each check's task directly, as the page does, and read the usage the session itself records for
that turn, helper included. Costs are list prices from the same record. All but one run were within an hour of
the session's last turn.

| Run | Time | Session (Sonnet): cache written / cache read / output | Helper (Haiku): the same | All tokens | List price |
| --- | --- | --- | --- | --- | --- |
| Before, nothing to change | 49 s | 5,622 / 593,486 / 1,742 | 78,770 / 945,178 / 3,754 | 1.63 million | $0.183 |
| After, nothing to change | 36 s | 2,932 / 371,097 / 655 | 48,897 / 580,612 / 3,166 | 1.01 million | $0.085 |
| After, one new session to add | 38 s | 3,107 / 382,967 / 594 | 29,816 / 781,201 / 3,629 | 1.20 million | $0.071 |
| Before, with changes (only partly written) | 89 s | 6,477 / 644,306 / 2,050 | 145,449 / 2,128,770 / 11,486 | 2.94 million | $0.277 |
| After, with changes | 41 s | 3,089 / 395,274 / 605 | 65,808 / 801,957 / 4,670 | 1.27 million | $0.118 |
| After, with changes, first turn of a new session | 51 s | 21,824 / 145,929 / 566 | 57,951 / 1,003,525 / 5,898 | 1.24 million | $0.169 |

These trial sessions were new, with about 95,000 tokens each. My real Refresh session held 223,000, so there
the old check costs more: its one light check so far, a large first one with 40 rows rewritten, cost $0.42.
After an hour without use a session's whole conversation has to be written to the cache again, apart from about
60,000 shared tokens; that is where a short conversation saves most. It still grows by about 3,000 tokens a check.

In both runs with changes the new check marked the two archived sessions' rows (one on the first list page,
one on the second) and kept their items, removed the row of a session that does not exist, kept the row of an
old session that still exists, added the missing one, set a real title, and folded and deleted a quiet write.
It wrote no row for the check session. The page was run in a browser with a stand-in database: it started the
light check's task on load, and showed no row for the two sessions of its own. `plan.py` without `--light` was
run on saved lists.

Two questions from the card:
- **Does claude.ai let the page start the check without a click?** Probably. On the real page the task ran at
  08:55:53 UTC, two seconds after setup saved its ID, and the setup session made no such call, so an open
  copy of the page must have. A check on a fresh opening is still to be seen.
- **Can an `mcp_tool` hook start a task?** Tried once, the way the quiet write does it: the hook's event
  fired, but the task did not start, and no error was visible. Nothing was built for it.

Not tested: `/sessions setup` with this version (its steps were done by hand for the trial copy), the real
page and the saved plugin, and what a check costs once its session has grown.

You have to save the plugin and run `/sessions setup` again in the Refresh button's session: it makes the
new session and task and points the page at them. The old light check task is then unused.

### session-status: a compiled Python file is no longer in the repository

`session-status/hooks/__pycache__/check-row.cpython-313.pyc` had been committed by accident. Python
writes such a file when it runs `check-row.py`, one per Python version, so more would have
followed. It is removed, and a new `.gitignore` at the top of the repository leaves out
`__pycache__/` folders and `*.pyc` files everywhere. The plugin file was never affected:
`build.py` packs a fixed list of files, and this one was not on it.

- **Tested:** with a freshly compiled `__pycache__` folder beside `check-row.py`, `git status`
  shows nothing new.

### global-rules: replies are kept short, and long ones end with a three-line summary; 0.3.0

I did not want to read through everything Claude did to find the result. Claude Code has a
built-in Concise output style for this, but people who use it report that Claude drifts back to
long replies after a few turns, and the documentation says a style is an instruction, not a
guarantee. So the same request is now made in two places.

- A new bullet in `global-rules/rules.md`, under "How to answer me": start with the result, leave
  out lead-ins, the account of the steps taken and recaps, keep errors, failing tests, warnings
  and decisions complete, and end any reply longer than about ten lines with "In short:" and at
  most three lines (what changed or the answer, what was not tested, what is needed from me).
  This reaches every session started after the push. The file is now 9,359 characters of the
  10,000 a hook may print.
- A new output style in the plugin, `global-rules/output-styles/short-with-summary.md`, named
  "Short with summary", with the same request in more detail. Claude Code sends a style's text
  with every request, so it should hold better in a long session than a rule printed once at the
  start. `force-for-plugin: true` makes it the style wherever the plugin is enabled, which is
  what makes it work in cloud sessions, where there is no personal settings file.
  `keep-coding-instructions: true` keeps Claude Code's own instructions for software work. This
  part reaches sessions only after the plugin is uploaded again.

A reminder hook on every prompt, and a Stop hook that sends an over-long reply back, were left
out. They are the next steps if replies still drift.

Tested, in a cloud container with Claude Code 2.1.357:
- `claude plugin validate ./global-rules` passes and lists the style as
  `global-rules:Short with summary`. Its one warning, no author in `plugin.json`, was there before.
- With the plugin loaded from the folder, `/output-style` lists the style, and the debug log says
  "Using forced plugin output style: global-rules:Short with summary".

Not tested: a real reply written under the style, because Claude Code is not signed in inside
the container; the style after the plugin is uploaded to claude.ai; and whether replies stay
short over a long session.

## 22 December 2026

### session-status 0.7.0: archived rows kept, deleted rows removed, and a light check the page starts by itself

Card: https://trello.com/c/JpjJrtzk. Before this, a deleted session kept its row for good (a
refresh read only the 50 most recent sessions and kept every row it did not see), an archived
session's row simply vanished at the next refresh, and both only changed when Refresh was pressed.

- **Archived.** A row whose session is archived is kept with the new state `archived` (its items
  stay) and the page shows it under its own "Archived" heading, after "Safe to archive", left out of
  the counts. It goes when the session is deleted.
- **Deleted.** `plan.py` now reads the session list 100 at a time until every row's session has
  been seen (`READ MORE`, at most ten pages), then asks for `get_session` on each row still missing
  (`LOOK UP`). Only an id that `get_session` answers "not found" for is passed back with `--gone`,
  and only those rows are deleted. It also takes `get_session` results from the transcript, so an
  old session it looked up counts as listed. New rows are still made only for the 50 most recent
  sessions.
- **The light check.** `plan.py --light`, the section "Light check" at the end of
  `skills/sessions/SKILL.md`, and a second scheduled task tied to the button session
  (`light-check-task-prompt.md`, setting `lightTaskId`, created by `/sessions setup`). It marks
  archived rows, removes deleted ones, adds rows for new sessions straight from their `get_session`
  result, puts the real title in rows that show a stand-in (`titleHint`) or an old title, and folds
  and deletes the hook's `auto/...` documents. No GitHub, no branch checks; the helper runs on Haiku.
  It stamps `meta/light`.
- **Started by the page.** When the page is opened and neither a refresh nor a light check ran in
  30 minutes, it calls `fire_trigger` for `lightTaskId` with no click, and writes
  `meta/light.requestedAt` so another tab does not start a second one. A page set up before this
  version has no `lightTaskId` and starts nothing.

Where the check can run, tested on 22 December 2026:
- A task that starts a **fresh session per run** (`create_new_session_on_fire`): that session had
  `db_list`, `db_write` and the other artifact tools, but no `list_sessions`, `get_session`,
  `list_triggers` or `send_message`, so it cannot see archived or deleted sessions. Even that
  trivial run cost about $0.13. Ruled out.
- A session started by another session with `create_session` (the trial button session below) ran
  setup, created both tasks and did the checks: it read and wrote the page's data and listed
  sessions. Setup still asks for a session you started yourself; I did not change that.
- So the light check runs in the Refresh button's session, like Refresh, with the long session
  list kept in a Haiku helper.
- `get_session` for an id that does not exist answers "the requested resource was not found"; an
  id in the wrong form is refused with "invalid session ID" instead, so the procedure passes only
  "not found" ids to `--gone`.
- The session list is ordered by when a session was created, not by last activity, and one entry is
  about 0.5 KB; my account has more than 100 sessions.

Tested on a trial copy, "Session status (light check test)", set up from this branch in a session
started for it (Sonnet), with rows seeded for: an archived session on the list's first page, an
archived session only on its second page, a session id that does not exist, a row whose title was
the session id, and a quiet write with only a `titleHint`. I started the light check's task directly
(as the page does) twice, then the Refresh task once. Costs are list prices from the sessions' own
records:

| Run | Time | Requests | Cost | What it did |
| --- | --- | --- | --- | --- |
| Light check, first run on a nearly empty page | 104 s | 7 by the button session (Sonnet), the rest by one Haiku helper | $0.37 ($0.16 Sonnet, $0.21 Haiku) | 33 rows added, 2 marked archived (one found on the second page), 1 deleted session removed, 1 real title, the quiet write folded and deleted |
| Light check, nothing to change | 37 s | 7 by the button session, plus the Haiku helper | $0.19 ($0.14 Sonnet, $0.04 Haiku) | nothing changed |
| Full refresh (Refresh button), same 36 rows | 104 s | 7 by the button session, plus a Sonnet helper | $0.63 | 15 rows rewritten after branch checks; archived rows kept |

Most of a light check's cost is the button session's own few steps, because every request re-reads
that session's whole conversation (about 150,000 tokens here, cached); it grows with each check
until Claude Code compacts it. Opened every half hour all day, the page would start about 48 checks,
roughly $9 at these prices; opened a few times a day, well under $1.

`plan.py` was also run on made-up files for each case, in both modes. The page was looked at in the
artifact viewer's test copy with a seeded database: the "Archived (2)" group, the archived pill and
"Marked archived" date, and the counts without archived rows. There, the call made on load showed the
"Give this artifact access?" prompt for Claude Code without any click, and after Allow the task was
called and `requestedAt` written.

Not tested: whether claude.ai itself lets the page call `fire_trigger` when it loads, with no click
(the viewer's test copy is a stand-in), on a computer and on a phone; the real page after saving
0.7.0 and running `/sessions setup` again in the Refresh button's session.

### session-status: the hook writes a status change to the page without waking Claude; 0.6.0

The script changes a settings file to do this, so it was built on its own branch and shown to me
first; I said yes on 22 December 2026. The plugin was then built for my account with
`--slug` and the two `--target` branches from my page's `mergeTargets`. After saving it,
`/sessions setup` has to be run again in the Refresh button's session, so that the page and the
stored refresh files are the new ones: until then the quiet writes are stored but not shown.

Since 0.5.0 every status change ended with Claude writing "Status page updated." into the
conversation. Now the check script writes the change itself. How, and why each part is needed, is
in the README under "The quiet write"; in short: the script puts one hook for the event "a
settings file changed" into the container's `~/.claude/settings.json`, holding a finished
`db_write` call, restores the file about 2.5 seconds later, and that restore fires the hook once.
The call adds a document `auto/<session id>_<time>`; the page lays the newest one per session
over the session's row (`overlay()` in `index.html`), and a refresh folds it into the row and
deletes it (`fold()` in `plan.py`, a new `--auto` argument, two new lines in the `sessions`
skill). Claude is still woken when the script does not know the page's slug, which with an
ordinary build is once per session, and when the quiet write cannot be sent.
`build.py --slug <slug> [--target owner/repo=branch ...]` makes a build for one account that
never wakes Claude. With a known slug the script also notices when the question in the last
reply is a different one, not only whether there is one.

What was found on the way (Claude Code 2.1.355, in a cloud container):
- A `ConfigChange` hook of the kind `mcp_tool` in `~/.claude/settings.json` fires in the middle
  of a session and its `db_write` reached the page 0.3 seconds after the file changed. Nothing
  entered the conversation and no permission prompt appeared.
- The hooks that fire are those loaded before the change, so a hook written into the file fires
  on the next change, also when that change removes it. Two changes less than about two seconds
  apart count as one; a file created where there was none is loaded within two seconds.
- A `FileChanged` hook added during a session did not fire, and a change under
  `~/.claude/skills` did not fire `ConfigChange`. `db_get` and `db_list` with `as_file` save no
  file when a hook calls them, so a hook still cannot read the page, and the answer of a hook's
  tool call is not in the transcript.
- The agent hook was not taken further. By the documentation it runs in "don't ask" mode and
  needs allow rules; allow rules in a repo are not honoured in cloud sessions, the `if` field
  does not work on Stop, it cannot run in the background, and it is a model call after every
  reply. The route above needs no model and no permission rule.
- `fire_trigger` from such a hook, waking a dedicated session to write the row, was not built:
  it would cost a model turn per change in that session and take longer than the direct write.

Tested, all against a trial copy titled "Session status (silent test)", never the real page:
- The script run by hand in a cloud session: the document was on the trial copy 4 seconds after
  the check started, with the question, merge and push items.
- A real end of reply with the script as a Stop hook (from `~/.claude/settings.json`, which
  already held other hooks): the new document was written about 6 seconds after the reply, the
  previous one was deleted, the settings file was back to its content, and nothing was added to
  the conversation as Claude sees it.
- `plan.py --auto` with made-up rows and documents: a newer document folded into a `/wrap` row
  keeps the manual step and the wrap's own question and replaces the hook's items; an older one
  is only deleted; a wrapped row with an empty newer document stays wrapped; a session without
  a row gets one with the title from the session list; documents of the Refresh button's session
  and of archived sessions are deleted; a session that is not in the list keeps its document.
- The page in a browser with a stand-in database holding the same data: the same results, and
  the Refresh button's session is not shown.

After I saved the plugin and tried it (22 December, afternoon): in a new session the status was
on the real page's data 5 seconds after the reply, with nothing added to the chat. Two things
needed fixing. The page did not show it, because `/sessions setup`, run in the Refresh button's
session, still had the old plugin copy and left the page alone; the page, the two changed refresh
files and the checksum were then updated from the session that built this. And the row was titled
with the session's id; the script now sends the first thing typed in the session as a stand-in
title (`titleHint`), which the page shows until a refresh fills in the real one (checked with the
stand-in database only). Plugin 0.6.1.

Not tested: listed in the README under "Not tested" (the saved plugin, what the apps show, a
`--slug` build in a session, a refresh and the page on real data).

### wrap: a finished card is recognised by the skill that worked it

Step 4 of `wrap/SKILL.md`, as changed earlier today, moved a finished card without asking when
`todo` or `todo-agents` "is among this session's skills". Since the change below, `todo-agents`
starts only when its name is typed, and a skill like that is no longer in the list of skills
Claude sees. A card finished by `/todo-agents` would have been asked about after all. The step
now applies when the card was worked with `todo` or `todo-agents` in this session, or when `todo`
is among the session's skills.

- **Tested:** nothing was run. The step was read through after the change.
- **Not yet tested:** a `/wrap` run after `/todo-agents`.

### global-rules: the loader's two warnings were tried in real sessions

The loader change earlier today was tested by running the script. What a session makes of its
output was not. It was tried afterwards in Claude Code 2.1.354, in sessions on Haiku started from
the terminal with the plugin loaded, each with a made-up rules file whose last rule holds a
secret word. No file changed; this entry records the result.

- **Tested:**
  - The old loader, with rules of 11,780 characters: Claude could not give the secret word. It
    saw the rules up to about their 2,000th character and the path of a file. This is the
    failure the change guards against, and it is as the documentation describes it.
  - The new loader, same rules: Claude gave the secret word, said it had read the saved file to
    find it, and quoted the note that told it to.
  - The new loader, with rules of 9,316 characters: Claude gave the secret word without reading
    a file, and quoted the closing warning.
  - The new loader, with rules of 4,917 characters: the secret word, and no note.
- **Not yet tested:** the same in a cloud session, and on a model other than Haiku. Each case
  was run once. In the over-long case Claude was asked for the secret word, which may have made
  it more willing to read the file than it would be in an ordinary session.

### backlog-review, site-review, todo-agents: they start only when I type their name

Claude sees the description of every installed skill in every session and may start a skill by
itself when a request seems to match. For three skills that is the wrong way round.
`backlog-review` publishes forms and rewrites, moves and archives cards. `todo-agents` starts
worker agents, and its description already said "use only for /todo-agents". `site-review` runs
many agents over several rounds, and its description, 1,104 characters carried by every session,
listed "polish the app" and "make this better" among the sentences that should start it.

Each of the three now has `disable-model-invocation: true` at the top of its `SKILL.md`. Claude
can no longer start them and no longer sees their descriptions; they run when I type
`/backlog-review`, `/site-review` or `/todo-agents`. The description of `todo-agents` and the
three `README.md` files say so, and no longer offer a plain sentence as a way to start a review.

`later`, `todo` and `wrap` do not get the line, on purpose. `wrap` files issues only when it
finds a skill named `later` among the session's skills, and a skill with the line is not among
them, so `/wrap` would skip that step without a word. My rules tell Claude to use `todo` when I
ask for tasks in plain words. `wrap` starts when I say I am done with a session.

The line has a cost for cloud sessions. claude.ai allows six settings at the top of an uploaded
skill (name, description, license, compatibility, metadata, allowed-tools) and refuses the upload
when there is any other. A skill inside a plugin may use every setting. So there is a new script
at the top of the repository:

    python3 build-plugin.py todo-agents

It writes `dist/todo-agents.plugin`: the skill's folder under `skills/todo-agents/`, without its
`README.md`, and a `.claude-plugin/plugin.json` written from the name and description in
`SKILL.md`. It works for every skill folder and for `global-rules`, and refuses `session-status`,
which has its own build script. `dist/` is ignored. The main `README.md` has a new section,
"Skills that start only when you type their name", and each of the three skills' `README.md`
gives the build command in place of the upload.

- **Tested:** all seven plugin files were built (`backlog-review`, `site-review`, `todo-agents`,
  `later`, `todo`, `wrap`, `global-rules`), and `claude plugin validate` passed each one. Building
  twice gave the same file. The setting itself was tried in Claude Code 2.1.354 on a made-up
  plugin with two skills, one with the line and one without, in sessions on Haiku. Asked which
  skills it had, Claude listed the one without the line and not the one with it. Asked in plain
  words for what the skill with the line does, it had no skill for it; the one without the line
  ran. Typed as `/plugin:skill` and typed by its short name alone, the skill with the line ran
  both times.
- **Not yet tested:** saving any of these plugin files to my account; whether saving a plugin
  named like a skill I uploaded earlier replaces that upload or sits beside it; and typing the
  three commands in a cloud session or the phone app, where only the terminal was tried.

### site-review: the two parts that are needed once moved out of the main file

`site-review/SKILL.md` was 592 lines and 44,092 characters. Claude Code's documentation suggests
keeping a skill's main file under 500 lines, and says that when a long conversation is summarised
a skill in use is given back only up to its first 5,000 tokens, about 20,000 characters. In this
file that point fell on line 265, partway through "Set up". Everything after it is what a review
needs while it is running: "Keeping to the scope", "Each round", "Security rounds", "After the
last round" and "Rules that hold throughout". A review of several rounds is the kind of
conversation that gets summarised, and it would have got back the opening questions, which it no
longer needed, and not the steps of a round.

- "Look, then ask" (the survey and the four questions) moved, word for word, to
  `references/look-then-ask.md`, and "Set up" (the branch, the set-up agent, the plan of rounds)
  to `references/set-up.md`. Each is read once. `SKILL.md` keeps a short section for each that
  says what the part does and sends Claude to the file. The "Set up" section also names `START`,
  `AFTER_SETUP` and `NOTES/progress.md`, which the later sections use.
- Two pointers in the moved text now say "in `SKILL.md`" where they said "below", since the
  section they point at is in another file.
- "You organise; agents do the work" gained a paragraph: if the conversation is summarised
  partway through a review, read the whole of `SKILL.md` again, then `NOTES/progress.md`, before
  the next step. It sits near the top, inside the part that is given back.

`SKILL.md` is 338 lines and 23,629 characters now. That is still a little over 20,000, so the
end of the file (the last lines of the closing summary, "Rules that hold throughout" and "Without
a What's changed page") could still go missing; the new paragraph is what covers that.
`README.md` lists the two new files. The skill needs installing again.

- **Tested:** every line of the old file is in the three new ones, apart from the two pointers
  above. This was checked with a line-by-line comparison, not by reading. The new `SKILL.md` was
  read through from the top.
- **Not yet tested:** a review run from the new files, and what a summarised conversation
  really gets back. The 20,000 characters are my estimate, not a measurement.

### backlog-review: each stage is a file of its own, and the standing rules come first

`backlog-review/SKILL.md` was one file of 22,700 characters, read whole on every run, though a
run does only one of the three stages. Its last section, "Rules that hold throughout", holds the
rules that matter most: publish, rewrite, move or archive nothing without my say-so, and copy no
detail of a security weakness outside Trello. Claude Code's documentation says that when a long
conversation is summarised to make room, a skill in use is given back only up to its first 5,000
tokens. At about four characters a token that is 20,000 characters, which falls inside Stage 3,
so the part most likely to go missing was that last section. A Stage 1 run reads every Backlog
card, which is the kind of run that gets summarised.

- "Rules that hold throughout" moved to the top of `SKILL.md`, straight after the introduction.
- The three stages moved, word for word, into `stage-1.md`, `stage-2.md` and `stage-3.md` beside
  it. "Which stage to run" now ends by saying to read the file for the stage being run and no
  other, and to read it again if the conversation is summarised partway through.
- One sentence changed. Stage 2 ended with "Report and ask whether to publish, as in Stage 1",
  and a Stage 2 run no longer reads Stage 1. It now says: give the edit link, ask whether to
  publish, publish only when told to, then give the form's public link.

`SKILL.md` is 10,257 characters. A Stage 1 run reads 19,586 in all, a Stage 2 run 12,723 and a
Stage 3 run 11,975, where each read 22,700 before. `README.md` says to keep the four files
together. The skill needs installing again.

- **Tested:** every line of the old file is in the four new ones, apart from the three stage
  headings, which became the titles of their files, and the Stage 2 sentence above. This was
  checked with a line-by-line comparison, not by reading.
- **Not yet tested:** a review run from the new files, and whether a summarised conversation
  really gets the first 5,000 tokens of the skill back. The 20,000 characters are my estimate
  from that number, not a measurement.

### global-rules: the loader warns before the rules reach the 10,000 character limit

`global-rules/README.md` said that what a hook prints "is cut off at 10,000 characters". Claude
Code's documentation says something worse: text over the limit is saved to a file, and Claude is
given only the first 2,000 characters and the file's path, without being asked to read the file.
The rules were 9,014 characters yesterday. One more section would have left every session with
the rules up to line 20 and nothing to say the rest was missing.

`hooks/load-rules.sh` now counts what it is about to print:

- from 9,200 characters it adds a line at the end asking Claude to tell me once how close the
  rules are to the limit, as long as that line itself still fits;
- over 10,000 it prints a note first, inside the 2,000 characters Claude still gets, asking
  Claude to read the whole saved file before anything else and to tell me the rules have to be
  shortened.

The README has a new section, "The size limit", with the corrected description and both
warnings. The plugin's version was set to 0.3.0 here and became 0.4.0 when this was merged into
`main`, where 0.3.0 had meanwhile been used for the reply style.

The loader changed, so the plugin has to be saved to my account again. That also replaces the
copy of `rules.md` bundled in it, which is used when the download fails: the one in my account
is from 19 December and lacks the rules on merging and on keeping Trello calls out of the main
chat.

- **Tested:** the loader was run against made-up rules files of 8,038, 9,199, 9,200, 9,790,
  9,850, 10,000, 10,001 and 12,000 characters. Below 9,200 it printed the file and nothing else.
  At 9,200 and 9,790 it added the closing warning and stayed under 10,000. At 9,850 and 10,000,
  where the warning would no longer fit, it printed the file alone. At 10,001 and 12,000 the note
  came first. It was also run with a download that fails (the bundled copy and its note were
  printed) and with an error page in place of the rules (the bundled copy again), and against
  `main` (9,014 characters, no warning). The two documentation passages were read word for word.
- **Not yet tested when this was committed:** what a session really receives when a hook prints
  more than 10,000 characters, and whether Claude then reads the saved file as the note asks. Both
  were tried later the same day: see "global-rules: the loader's two warnings were tried in real
  sessions" above.

### global-rules: the section on testing and finishing a card is gone, because todo holds it

"Testing and finishing a Trello card" was 12 lines of `global-rules/rules.md` that every session
carried, whether or not it touched Trello. It was added on 21 December to overrule the step in
`todo` and `todo-agents` that asked before moving a card to Done. Both skills were changed the
same day to say what the rule says: try the work as a person using it would, then move the card
without asking, to Done or to Testing. Card work only ever starts through `/todo` (the rule
"Picking up work from Trello" says so), so the skill always covers it and the rule had become a
second copy. It is removed. The rules are 82 lines and 8,038 characters now, from 95 and 9,014
two commits ago.

One other place still asked: step 4 of `wrap/SKILL.md` said that for a finished card "the
question is whether to move it to Done". Until now the rule overruled that. Step 4 now says that
a finished card is moved as the last step of `todo` says, without asking, when `todo` or
`todo-agents` is among the session's skills, and that it is asked about only when neither is.
The rule at the top of the skill, "Change nothing without a clear yes", names this as its one
exception. `wrap/README.md` says the same.

Before this reaches `main`, `todo-agents` has to be installed again. The copy in my account is
from 18 December: it still asks before moving a card to Done, and it looks for the board rule in
`~/.claude/CLAUDE.md`, which a cloud session does not have. With the rule gone, nothing would
overrule it. The `session-status` plugin needs saving again too, for the changed `wrap`.

- **Tested:** `rules.md` still starts with the line the loader looks for and is 8,038 characters.
  The last step of `todo/SKILL.md` and of `todo-agents/SKILL.md` was compared with the removed
  section by reading: each of its five points is in both.
- **Not yet tested:** a `/todo` or `/wrap` run without the rule.

### later, todo, todo-agents: the global rules say how a card is filed, and the skills no longer disagree

How an issue becomes a Trello card was written down twice: in `global-rules/rules.md`, under
"Issues outside the current task", and in `later/SKILL.md`. The two disagreed in four places.
`later` put cards on "the obvious intake list" and set no labels; the rules ask for To Do or
Backlog and a Claude or Manual label on every card. `later` gave six points for each issue in the
chat; the rules ask for two or three sentences. And `later`, `todo` and `todo-agents` all made
their Trello calls in the main chat, which the rules forbid. The rules won only because they
carried sentences saying they overrule the skills, so Claude had to hold both texts and work out
which applied, and every change to how cards are filed had to be made in two places.

The rules stay where they are, because they also apply when an issue is flagged in the middle of
a session, with no skill running. The skills changed instead:

- `later/SKILL.md` no longer says how to explain an issue, find the board, pick the list, label
  the card or write its description. A new section near the top, "The user's global rules say
  how", lists what it takes from the rules, and says to ask once where the rules leave something
  out. Its steps went from six to four: collect, explain and ask, create, report. The two points
  about recommendations on a card stay in the skill, since the rules don't have them.
- `todo/SKILL.md` and `todo-agents/SKILL.md` each gained a line saying that Trello calls are made
  the way the global rules say. `todo-agents` no longer says "Only this session touches Trello",
  which contradicted the rule that sends Trello calls to a helper agent; it now says the two
  workers never touch Trello.
- `wrap/SKILL.md` pointed at "steps 3 to 5 of the later skill" for creating cards. That is step 3
  now.
- `global-rules/rules.md` lost the three sentences that only existed to overrule `later`: "here
  and in /later", "This is me asking for labels, in /later too", and "This overrides a skill that
  asks for more in the chat, /later included". Nothing else in the rules changed.

The cost is that `later` now leans on the rules, as `todo` already did for the board. Its
`README.md` lists what the rules have to cover. The `README.md` files of `todo` and `todo-agents`
say where the Trello calls come from.

`later`, `todo` and `todo-agents` need installing again before sessions get the new text, and so
does the `session-status` plugin, which carries `wrap`. The rules reach sessions once this is on
`main`. Install the skills first: a session with the new rules and the old `later` would again
read "no labels" in the skill, with nothing in the rules to overrule it.

- **Tested:** `rules.md` still starts with the line the loader looks for and is 8,875 characters.
  Each changed file was read through after the change. `session-status/build.py` still builds
  the plugin with the changed `wrap`.
- **Not yet tested:** a `/later`, `/todo`, `/todo-agents` or `/wrap` run with the new text.


## 21 December 2026

### session-status: a session's row is updated automatically after each response

A row was written only when `/wrap` ran in its session, so most rows were stale or "Not
wrapped". The plugin now ships a Stop hook (`hooks/hooks.json`, `hooks/check-row.py`, built from
the prototype on the branch `claude/session-status-hook-test`). After every response in a cloud
session it checks four signals in the background: a question in the last reply, `/later` still
needed (only when a `later` skill is installed), and for each repo whether the branch is merged
into its target, and pushed with nothing uncommitted. Only when they differ from the last check
does it wake Claude, which updates the row: in an existing row it replaces only the `merge`,
`push` and `later` items and its own question item (marked "Asked in Claude's last reply: "),
keeps everything else `/wrap` recorded, and sets `by: hook`. It never writes the Refresh button's
session, finds the page by its title, and goes quiet for the rest of a session with no page.

Other changes that go with it:
- The page shows `by: hook` rows as "Updated automatically", and its stamp line and "How this
  page stays current" mention the automatic update.
- `plan.py` does not count a `hook` row as out of date when its session was active after it was
  written (the session updates it itself): it only moves `lastActivity` on.
- The row format is updated in the README, `wrap/SKILL.md` step 6 and
  `skills/sessions/SKILL.md`. The README says what the hook does, that it runs after every
  response in every cloud session on the account, what it costs, and how to turn it off
  (`SESSION_STATUS_HOOK=off` in an environment).
- Two points the card left open: the first time the hook wakes Claude in a session, Claude saves
  the branch each repo's work is merged into (from `mergeTargets` or the user's own instructions),
  so the merge check is right from then on; and the session's title is taken from `get_session`
  when the local session name is one Claude Code made up (`nameSource: derived`).

The plugin needs building and saving again before sessions get the hook.

Changed after the first try in a real session (22 December): saved in the account, the hook
worked in a new session, but after updating the row Claude wrote "The dashboard row for this
session was updated" and repeated its question. The hook's message now tells Claude to end the
extra step without writing any text. The app still shows a card for the page under the reply:
it adds one whenever Claude writes to a page's data, and the hook cannot hide it. The plugin's
version is now 0.2.0, so a session's start-up record shows which copy it loaded.

Version 0.5.0, same day. Three versions in between were tried and undone (their commits are
reverted): 0.3.0 took the "last reply asked something" signal out, 0.3.1 kept a session's first
check quiet when nothing was open, and 0.4.0 ended the update with a tick, which explains
nothing to someone who sees it. Without the question signal a session that was only waiting on
an answer did not appear on the page until a refresh, so the signal is back. Ending the update
without text does not work: the session is told its response had no visible output and has to
write something, both when the hook wakes it in a new turn and when the hook holds the same turn
open (`--mode block`, added for that test and kept in the script; the plugin uses `rewake`). A
separate `claude -p` process started in the container runs but has no page-data tools, so the
script cannot do the write itself. Until a way without text is found (a Trello card asks for
one), the update ends with the one line "Status page updated."

- **Tested:** the script on its own: a change gives the message and exit 2, the same values again
  give nothing, and it skips with `stop_hook_active`, outside a cloud session, with
  `SESSION_STATUS_HOOK=off`, with the no-page marker, and on broken input (exit 0). A check took
  0.8 seconds. Live in a cloud session, with the hook in the container's `~/.claude/settings.json`
  and pointed at a trial copy of the page ("Session status (hook trial)") holding a row as `/wrap`
  writes it: a reply that asked a question woke the session about 3 seconds later and the row was
  rewritten with `/wrap`'s manual step, question and note kept and its merge and later items
  replaced; the turn after that extra step woke nothing; a commit and push woke it once more, the
  push item went away, and the merge-target step was not asked again. Feeding the same signals
  again woke nothing. `plan.py` on a `hook` row active after it was written kept its items, added
  no "Active again" line and moved only `lastActivity`. The page, run in the artifact viewer with
  that row in its database, shows "Updated automatically today" and counts the row in the tiles.
  `build.py` builds the plugin with the two new files and `claude plugin validate` passes (its two
  warnings, no icon and no marketplace line, were there before).
- **Not yet tested:** the hook shipped in the saved plugin, run from `${CLAUDE_PLUGIN_ROOT}` in
  a new session; the merge-target step in a repo whose work goes into a branch other than the
  default; a session with several repos or none; permission modes other than auto; any account
  but mine.

### wrap: git-state.sh asks the remote before saying a branch is not pushed

`git-state.sh` decided a branch was not on the remote when the clone had no local
`refs/remotes/origin/<branch>`. A clone that fetches only some branches, such as the
`--depth 1` clone a cloud session gets when a repo is attached part-way through, has no such ref
for a branch that was pushed, so `/wrap` listed pushed work as not pushed and the Session status
row got a wrong `push` item. Now, when the ref is missing, the script asks the remote
(`git ls-remote`). If the branch is there it fetches that one branch and counts unpushed commits
as usual. It prints `unpushed=branch-not-on-remote` only when the remote answered and lacks the
branch, and `unpushed=unknown(remote-unreachable)` when the remote could not be asked.

The dashboard plugin carries a copy of this script, so the plugin needs building and saving
again, and the standalone `wrap` skill needs installing again, before sessions get the fix.

- **Tested:** against a local copy of the repo used as the remote: in a `--depth 1` clone a
  pushed branch now shows `unpushed=0` (the old script said `branch-not-on-remote`), a branch
  never pushed still shows `branch-not-on-remote`, a full clone gives the same output as before
  line for line, and with the remote moved away both branches show `unknown(remote-unreachable)`.
  Against GitHub: in a `--depth 1` clone of `main`, a local branch named after one on GitHub
  was found and counted, where the old script said it was not on the remote. The plugin was
  rebuilt and holds the new script.
- **Not yet tested:** `/wrap` run as an installed command with the new script.

### global-rules: finished work is merged into development, without a pull request

Sessions opened a pull request for each finished branch and waited. I am the only reviewer, I
don't read code, and the repos run no checks on a pull request, so it only added a step, and a
second branch built on the first had to wait for it. A new section in `global-rules/rules.md`,
"Merging finished work", says to merge a finished, tested branch into the repo's development
branch with an ordinary merge commit, and that this is the permission to push there that a
session's own instructions ask for. It keeps three stops: a change to sign-in or to who may see
or do what waits for its security review and my yes; nothing is merged into main or the branch
the live site is built from; and a repo with no development branch gets a question first.

Sessions download the rules when they start, so the plugin does not need saving again.

- **Tested:** `rules.md` still starts with the line the loader looks for and is 9,014 characters,
  under the 10,000 a hook may print.
- **Not yet tested:** no session has started with the new rule yet, so whether a cloud session
  takes it as leave to push to development is untried.

### todo, todo-agents: a finished card is moved to Done or Testing without asking

Both skills ended by asking whether to move a finished card to Done, which the rule added to
`global-rules/rules.md` earlier today overrides. The last step of `todo/SKILL.md` and of
`todo-agents/SKILL.md` now says the same as the rule: try the work as a person using it would,
then move the card without asking, to Done when that was done and it works, to Testing when it,
or part of it, could not be tried that way, with a comment on what was tested and what is left
to test by hand; ask only when the board lacks the list. In `todo-agents` the coordinator reads
no code and runs nothing, so the implementer's brief (step 8) now asks it to try the change by
running it and to report what it could and could not try, and step 11 decides from that report;
passing tests alone don't send a card to Done.

Each skill's `README.md` says the same now. Both skills need installing again wherever they are
used before sessions get the new steps; until then the global rule already overrides the old
ones.

- **Tested:** nothing was run. The two files were read through after the change.
- **Not yet tested:** a `/todo` or `/todo-agents` run with the new steps.

### global-rules: test each card yourself, then move it to Done, or to Testing when you couldn't

A finished card used to wait in Doing while Claude asked whether to move it to Done, whether or
not anyone had been able to try the work. A new section in `global-rules/rules.md`, "Testing and
finishing a Trello card", says to always try to test each implemented card, and then to move it
without asking: to Done when Claude tested it and it works, to Testing when it could not be
tested, or not all of it (a real phone, a real email, the deployed site), with a comment on the
card saying what was tested and what is left to test by hand. The rule says it overrides the step
in `todo` and `todo-agents` that asks before moving a card to Done; those two skill files still
have that step.

Sessions download the rules when they start, so the plugin does not need saving again.

- **Tested:** `rules.md` still starts with the line the loader looks for and is 8,200 characters,
  under the 10,000 a hook may print.
- **Not yet tested:** no session has started with the new rule yet.

### global-rules: Trello calls go to a helper agent, so cards stay off the screen

The rule "Trello cards stay out of the chat" only governed what Claude writes. The app also shows
the content of every Trello tool call made in the main chat, so I still saw the whole card each
time one was created, and the board when it was read. A new bullet in that section of
`global-rules/rules.md` says to make no Trello call in the main chat and to hand all the Trello
work of a job to one helper agent on Haiku, which reports back only card names and links.

Sessions download the rules when they start, so the plugin does not need saving again.

- **Tested:** in one cloud session a helper agent on Haiku read a list of the claude-skills
  board. The phone app showed one line for the helper and no card. The helper took three
  requests and wrote about 65,000 tokens to its cache.
- **Not yet tested:** a helper creating or moving a card; `/later`, `/todo`, `/todo-agents` and
  `/backlog-review` under this rule, which have Trello steps of their own; how much of a plan's
  weekly limit a helper uses, which Anthropic does not publish per model.

## 20 December 2026

### Session status: the row format is written down, and /wrap and the page point to it

A row is what `/wrap` writes and the page reads, and until now its format existed only as a list
of fields inside the `/wrap` instructions and as the reading code in the page. Nothing said what
the refresh may change in a row that `/wrap` wrote, or what the page does with a value it does not
know. Someone changing one side had no way to see they were breaking the other.

`session-status/README.md` has a new section, "The data, and the row format". It lists the four
kinds of document in the page's data, every field of a row with its meaning, the four states and
six kinds of item, an example row, and who writes what: `/wrap` the whole row, a refresh only
named parts of it, the page nothing. Step 6 of `/wrap` and the reading code in `index.html` each
say that this section is the format and that they keep to it. The section ends by naming the
three places that have to change together.

No field was added, renamed or removed: rows written before this change are still valid.

- **Tested:** the three sides were compared by reading: every field `/wrap` is told to write is
  in the table, and the page reads every one of them except `repo`, which only a refresh uses.
  The page was run in a headless browser on rows in exactly the documented format, and drew the
  title, link, state, items, note, branch and dates of each. A row outside the format (an unknown
  state, an unknown kind, no title, no project, a link to another site, an item that is not a
  pair of kind and text) was shown as "Not wrapped", with the item as "Other", under its session
  id, in the group `account`, without a link, and without the broken item.
- **Not yet tested:** a row written by `/wrap` itself since this change.

### Session status: the dashboard is now a plugin another person can install, with a setup command

Yesterday's entry ended with a list of what had to change before anyone else could use the
dashboard. This change does that list. Until now the page's address was written into both skills,
the Refresh task's ID was written into the page, two of my repos were a default inside two
scripts, and setting it all up was six steps done by hand.

- **One plugin.** `session-status/` is the plugin: the page, the `sessions` skill with its
  scripts, the setup step, and `build.py`, which makes `session-status.plugin` from this folder
  plus `wrap/`. The separate `sessions/` folder is gone. The built file is not committed.
- **No fixed address.** `/sessions`, `/wrap` and the Refresh task find the page among my own pages
  by its title, "Session status". If there is none, `/sessions` says to run setup.
- **Settings live in the page's data**, in the document `meta/config`: the Refresh task's ID, the
  ID of the session the button wakes, and a map from a repo to the branch its work is merged
  into. The page reads the task's ID from there and shows the button only when it finds one.
- **The button's session is skipped by its ID.** Before, a refresh skipped whatever session was
  titled "Session dashboard refresh button". Now the session can be renamed. A second title that
  was skipped, "Session status refresher", was a leftover of mine; such a session now gets a row
  like any other.
- **The merge branch is a setting.** `/sessions` uses the map, and the repo's default branch for
  a repo that is not in it. `/sessions target owner/repo branch` changes the map.
- **`/sessions setup`**, run in a new session, creates the page, declares its database and its
  permission to start a task, stores the three refresh files in the page's data, creates the
  scheduled task tied to that session, writes the settings, and says that this session must never
  be archived. Run again, it updates what changed and keeps the rows and the map.
- **The Refresh task's message** holds no address either. The session finds the page by its
  title and hands the helper agent the page it found.
- Every placeholder is gone, and `build.py` refuses to build if one comes back.

`README.md` in the folder is rewritten for someone installing it: the steps in a cloud session
(ask Claude to build the plugin and send the file, press Save plugin, run `/sessions setup` in a
new session), what setup does, the settings, and how to move a dashboard made before this version.
The main `README.md` has rows for `session-status` and `wrap`.

Everything below was run on my account, in one cloud session, against a second page titled
"Session status (test copy)". My real page, its data and my existing scheduled tasks were not
touched.

- **Tested:**
  - The build, twice: the same twelve files and the same checksum both times.
  - Setup, first run, from an unpacked copy of the built file, by the session that wrote it: the
    page was created, both capabilities declared, the three files stored, the task created and
    tied to the session, and the settings written.
  - Setup, second run, by a fresh helper agent on Sonnet that was given only the written steps:
    it found the page by its title, replaced the page because its file had changed, sent no
    stored files because none had changed, replaced the message of the existing task and did not
    create a second one, and left the merge map as it was. The places it reported as unclear were
    then reworded in `setup.md`; the reworded steps have not been run again.
  - One entry added to the merge map and one removed, by the two writes `/sessions target` sends.
  - `plan.py` on made-up rows, settings and sessions: it left out the button's session by its ID
    although the title was different, deleted a row that session had, treated another session
    titled "Session dashboard refresh button" as an ordinary new one, checked a branch against the
    branch the map names (written in different letter case), and without settings used the
    default branch and said that setup had not been run.
  - The page in a headless browser, with stand-ins for the database and the connector: with
    settings, the button showed and a press started the task whose ID was in the settings;
    without settings, without connector access, or with something that is not a task ID, no
    button; rows in the documented format drew correctly in all four cases.
  - A refresh through the task, started once by tool, after this change was pushed. The task's
    message reached the session where setup had run. That session found the test page by its
    title, loaded the three files from the page's data with matching checksums, and started one
    helper agent on Sonnet, which followed the stored instructions without having seen them
    before. The page went from no rows to 26 and got its stamp. I then read the result myself:
    every row holds only the fields of the documented format, with valid states, kinds, times and
    links; the session the button wakes has no row; and my real button session, which the old
    version skipped by its title, has an ordinary row on the test copy. Two things did not go as
    written. The helper was started in the background although the message asks for the
    foreground; the session was told when it finished and replied then. And the helper did not
    list the rows again to confirm the count, as step 4 of its instructions says; I counted them.
  - The merge map in that refresh: no session had a branch where the map changes the answer, so
    the rows do not show it. Run against the test copy's settings afterwards, the stored
    `plan.py` compared a branch of this repository with the branch the map names, and without
    the map with `main`.
  - My real page, read after all of this: its 28 rows and its stamp are as they were, and its
    newest write is from before this work began. My three existing scheduled tasks show the same
    last runs as before.
  - Installing it and moving my own dashboard over, which I did myself once the test copy had
    passed. I turned the old `wrap` and `sessions` plugins off, pressed Save plugin on the built
    file, and ran `/sessions setup` in a new session used for nothing else. Checked from another
    session afterwards: the plugin was in my account with all twelve files, the same as in this
    repository, and its two skills were listed. On my real page, setup had replaced the page
    with the current `index.html` at the same address, kept its two capabilities, replaced the
    three stored files with the ones here, created a task tied to the new session, and written
    the settings with that task and that session. All 28 rows were still there. The settings
    held a merge branch for two repos. The new task was then started once and the page got a new
    stamp a minute and a half later: the new button session had no row, and my old button
    session, now an ordinary session, had one. No row held a field outside the documented format.
    The session that checked did not watch me press Refresh on the page or type the
    `/sessions target` commands: it found the task's start, the stamp and the settings they left.
- **Not yet tested:** `/wrap` loaded from the saved plugin; setup run in a different session from
  the first; `/sessions deep`; both the standalone `wrap` and the plugin installed; and anything
  at all on another person's account.

### wrap: one copy, a plain skill folder, and it works without the dashboard

`/wrap` was saved here yesterday as a plugin of its own, with my page's address swapped for a
placeholder. It did not run as it stood, it could only ever record to my page, and it took for
granted that the `later` skill and Trello were there. Nobody else could have used it, and I could
not have used it in an account without the dashboard.

`wrap/` is now a plain skill folder like `later/` and `todo/`: `SKILL.md`, its two scripts and a
`README.md`. The plugin wrapper is gone. The dashboard plugin will take these same files when it
is built, so the repository holds one copy of `/wrap`.

What `/wrap` does differently:

- **The dashboard is optional.** It looks through my own pages for one titled "Session status".
  If there is one, it writes the session's row there. If there is none, it skips that step and
  says nothing about it. No address is written in the skill.
- **The branch that counts as "merged" is no longer two of my repos written into a script.** It is
  what my own instructions to Claude say; if they say nothing, the dashboard's settings when there
  is a dashboard; otherwise the repo's default branch. `git-state.sh` takes the branch per repo
  as `WRAP_TARGETS="owner/name=branch"`.
- **Filing issues runs only when the `later` skill is installed.** Without it, the step is left
  out, "make it a card" is not offered, and what I don't settle stays on the final list.
- It no longer points to `~/.claude/CLAUDE.md` for how to present cards. It follows the user's own
  instructions where they have any.
- `session-scan.py` recognises a `/wrap` or `/later` run under any plugin name, such as
  `session-status:wrap`.

Install `wrap` on its own or as part of the dashboard plugin, not both. With both there are two
skills named `wrap`, and I have not tested which one runs.

- **Tested:** `git-state.sh` in this repository: with no target it used the default branch; with
  a `WRAP_TARGETS` pair written in different letter case it used that branch; with a branch that
  does not exist it said so and asked which branch is meant; and `WRAP_TARGET` overrode the pairs.
  `session-scan.py`, run in the session that made this change, printed the session's id and link
  and the rest of its lines. Its two patterns were checked against twelve sample lines.
- **Not yet tested:** `/wrap` run as an installed command, in any form. That means: on its own,
  with no dashboard (that it really stays silent about the page), without the `later` skill, and
  writing a row to a page it found by title. Those parts are instructions that were written and
  read through, not run. Also untested: both the standalone skill and the plugin installed, and
  anything on another person's account.

### Session status: my dashboard of Claude Code sessions is saved here, not yet for others to install

I end up with many cloud sessions across several projects and lose track of which ones still
have something open: a question I never answered, a branch that is not merged, issues I never
filed. On 19 December I had a page built that lists my sessions with what is left in each, and
two skills that keep it filled in. Until now the page and both skills existed only on one
session's machine and in my account, so one lost machine would have taken the source with it.

Three folders are new. `session-status/` holds the page and a `README.md` that says how the
parts fit together, how mine was set up and what has to change before anyone else can use it.
`wrap/` is the `/wrap` skill, run inside a session before leaving it. `sessions/` is the
`/sessions` skill, which keeps the list current from outside. Both skills are packaged as
plugins, like `global-rules`.

This is a record of my own setup. My page's address, the Refresh task's ID and my project names
are replaced by placeholders, so the copies here do not run as they are, and they are not in the
table in `README.md` yet. The copies in my account are unchanged.

- **Tested:** the Refresh task, fired by hand twice: the session it wakes loaded the
  instructions from the page's data, removed rows of archived sessions and rewrote changed ones.
  On the second run it also attached the repos it needed and checked every branch. The branch
  check gave the same result as a check done by hand on seven branches. The scripts in the
  copies here pass a syntax check after the placeholders went in.
- **Not yet tested:** pressing Refresh on the page itself since the task was moved to its own
  session; `/wrap` and `/sessions` run as installed commands; `/sessions deep`; anything at all
  on another person's account.

### todo and todo-agents: the board rule is looked for where it now lives

Step 1 of both skills said to find the Trello board "by the board rule in ~/.claude/CLAUDE.md".
Since 19 December that file no longer exists in my cloud sessions: my rules are loaded at session
start by the `global-rules` plugin and are in Claude's context from then on. A session that
followed the step to the letter would look for the file, find nothing, and might stop to ask
which board to use.

Step 1 now says to find the board by the board rule in my global rules, which are in the
session's context from its start. That is true however the rules got there, so it also holds on
a computer where they still come from a `CLAUDE.md` file. Nothing else in either skill changed.

- **Tested:** nothing was run. The change is one sentence of instruction in each skill.
- **Not yet tested:** `/todo` or `/todo-agents` finding the board with the new wording.

## 19 December 2026

### todo-agents: the trial version of todo that works through worker agents is now in this repository

`todo-agents` was uploaded to my claude.ai account on 18 December 2026 and was not in this
repository. It is a trial: the session I talk to only coordinates, one worker agent does each
card and a second one reviews it. A trial is the skill most likely to change, so it is the one
that most needs a history. It is now a folder here, with its own context check and a `README.md`
that says how it differs from `todo`.

The skill's two files are the account copies, unchanged.

- **Tested:** both files here are the same, byte for byte, as the copies my cloud sessions load
  from my account. `context-check.sh`, run from this folder in a cloud session, printed
  `mode=related-only` for the session itself (which had been compacted) and `reuse=yes` for one of
  its worker agents holding about 42,000 tokens. A threshold that is not a number, an agent ID
  with unexpected characters and an agent ID that doesn't exist each printed `status=unknown`
  with the reason.
- **Not yet tested:** a card worked from start to finish with the skill was not tried for this
  change, and neither was `reuse=no` for an agent that is full.

### todo: the skill that picks up Trello To Do cards is now in this repository

`todo` has been in my claude.ai account since 17 December 2026, when it moved there from the
setup script of a cloud environment, and it was not in this repository. Like `later`, the upload
had no history and could not be read or copied by anyone else. The skill is now a folder here,
with its context check beside it and a `README.md` that says what it does and what it needs.

The skill's two files are the account copies, unchanged.

- **Tested:** both files here are the same, byte for byte, as the copies my cloud sessions load
  from my account. `context-check.sh`, run from this folder in a long cloud session that had been
  compacted, printed `compacted=yes` and `mode=related-only`. The account copy printed `mode=all`
  in a fresh session on 17 December.
- **Not yet tested:** picking up a card with the skill was not tried for this change, and the
  context check has not been run on my own computer.

### later: the skill that files deferred issues as Trello cards is now in this repository

The copy of `later` that my sessions use is the one uploaded to my claude.ai account, last on
13 December 2026, and it was not in this repository. An upload has no history: a new one replaces
the old one, with no record of what changed or why, and nobody else can read or copy it. The
skill is now a folder here like the others, with a `README.md` that says what it does and what my
global rules change about it.

The skill's own file is the account copy, unchanged.

- **Tested:** `later/SKILL.md` here is the same, byte for byte, as the copy my cloud sessions
  load from my account.
- **Not yet tested:** nothing about how the skill behaves was tried for this change.

### global-rules: my standing rules for Claude now live here, loaded by a small plugin

Until now the rules I want Claude to follow in every session were written into
`~/.claude/CLAUDE.md` by the setup script of each of my four cloud environments. That meant four
copies, each changed through its own approval, and they had drifted apart: one environment was
missing a whole section. A setup script is also not run for every session. Its result is kept and
reused for about two days, so having the scripts download the rules would have left sessions on
old rules for up to that long.

The rules are now one file, `global-rules/rules.md`. A small plugin in the same folder downloads
that file each time a session starts and prints it for Claude, so a rule change is a commit and
reaches the next session. If the download fails, the plugin prints the copy it was uploaded with
and says that copy may be out of date. The four setup scripts no longer write the rules.

- **Tested:** the loader run by hand in the three cases: the download fails, the download works,
  and the download returns something that is not the rules. After the plugin was uploaded, a
  fresh cloud session received the rules from the loader, with every section and no
  out-of-date note, and the loader's output there matched the file on GitHub exactly.
- **Not yet tested:** the plugin in a session on my own computer, and whether a rule change
  pushed to `main` shows up in the next session.

## 16 December 2026

### backlog-review: every question reads on its own, and on-screen names are in quotes

On the first real answers form, the second person found the questions hard to read. One read "On
Host a session, the box What's the plan? becomes one short line with a fixed start": the names of
the popup and the box ran into the sentence, and "a fixed start" was the skill's own shorthand.
Follow-up questions were worse, because they appear away from their card's summary and referred
back to it ("A is built", "B's numbers stay as on the card", "the short line").

The skill's one line about wording ("plain words, short sentences, the on-screen names of
buttons") is replaced by rules that say how:

- **Every question makes sense read on its own.** Its title says in full what it is about, and
  never points back with a bare letter or a private label.
- **Say what a thing is, not a shorthand for it**, with an example the first time a term is used
  and the same term every time after.
- **Words that appear on screen go in quotes, with what kind of thing they name**: the “Host a
  session” popup, the “What's the plan?” box, the “Replace the link” button. Quotes, never bold,
  which is kept for the form's own headings. The kind of thing comes from the card. Where the
  card doesn't say, the name is quoted alone and listed in the Stage 1 report for the user to
  fill in.
- **A number or a time says what it is measured from**, and a sentence says who does what.
- **A last read before building either form**: every question title on its own, without its
  summary.

The README describes the wording under "How the questions are worded".

Tried once by hand: the live form of that review was reworded this way (71 pieces of text) before
the rules were written down. Not tested: a form built from scratch with these instructions.

## 15 December 2026

### The test-copy guide warns that newly added files may need a restart

The template for a project's guide to its local test copy said a development server picks up
new code by itself. On a real project that was true of edits to files the server already served,
but not of files added or removed: a new sound recording answered "not found" until the local
site was restarted, and a deleted file answered with a server error. Sessions lost time taking
pictures and testing audio against a copy that did not have the new files.

- **The template now says so** beside that sentence in `references/test-copy.md`: check that a
  new file loads on the "after" site before taking pictures or testing it, restart if it doesn't,
  and record in the project's own guide how its server behaves.

Seen with one project's development server (Cloudflare's `wrangler dev`); other servers may
behave differently, which is why the template says "may".

### The shared-link check reads the picture's size outside the site's page

When measuring what a page tells link previews, `measure-pair.mjs` worked out the preview
picture's width and height by decoding it inside the site's own page. A site whose
Content-Security-Policy forbids `data:` pictures refuses that, so the check said a picture that
loads fine "doesn't load". That policy binds the site's page and not the apps that show the link, so
the picture is now decoded in a blank page of its own, which is closed afterwards.

This was fixed on a real project on 5 December 2026 and only now copied back here. Not tested
again from this repository: the file is the project's copy, unchanged.

### A fix that was later corrected is recorded once, as its end result

On a real project, a first attempt at a fix was recorded as one part of the What's changed
record and its correction, made later on the same branch, as another. The reader saw two changes
where the site had made one, and the first part described wording that was no longer on the
site. The `change-record` skill said to add a new block for each later change on a branch, and
nothing about a change that corrects an earlier one.

- **The record shows where the work ended up, not the steps it took.** When a later change on
  the same branch corrects, replaces or undoes a fix the record already has, the earlier block is
  rewritten to describe the end result, with no new block for the correction.
- **Its pictures are retaken across the whole change.** "Before" is the site before the first
  attempt and "after" is the site as it is now. This is the one exception to "before is the code
  just before this fix".
- **What no longer holds is removed:** pictures that are no longer used, a "Found but not
  changed" line for something since changed, and a fix that was undone completely.

Not tested: a review run with these instructions. The record on the project where this came up
was rewritten this way by hand.

## 14 December 2026

### The two names belong to one Trello board, and are never carried to another

The names were looked up by the board's name in the form's title, and a board with no review of
its own was offered the names from the newest review of any other board. So the skill, run in
another project, could start from the wrong people.

- **Names from another board are never used or suggested.** A board with no earlier review of
  its own is always asked who the two people are.
- **A form is tied to its board by a link.** The board's name on page 1 of the answers form is
  now a link to the board in Trello, and a form counts for a board when that link is the
  board's. Renaming a board keeps its names, and two boards with similar names can't be mixed
  up. A form made before this has no link: it counts for the board named in its title, and only
  on an exact match.
- **In a repository, the board is the one named like the repository.** That is what gives each
  project its own board, and with it its own names. A board that is only similar in name is not
  used without asking. The skill says which board it is using before anything else.

Not tested: a review run with these instructions.

### The backlog-review skill is added, and asks who the two people are

`backlog-review` runs a backlog review for two people who share a Trello board: an answers form
each fills in alone, a comparison, a short decisions form for what they disagree on, then the
cards rewritten and moved. Until now it lived only as a skill uploaded to one claude.ai account,
with the two people's names and the project's name written into it. This is the same skill, with
those taken out so that anyone can use it.

- **It asks for the two names the first time.** Names given when starting a review
  ("/backlog-review with Sam and Priya") are used without asking.
- **The names are remembered, in Tally.** A skill has no storage of its own, and a file written
  in one cloud session is gone in the next. So the answers form itself holds the names: its "Your
  name" question on page 1, which used to be a box to type in, now has the two names as its
  options. The next review of that board reads them from there and says in one line whose names
  it is using. A board with no earlier review is offered the names from the newest review of
  another board, and asks before using them.
- **Forms made before this change still work.** Their "Your name" question has no options, so
  the names are taken from the answers already sent in, and asked for only if two can't be found.
- **The project's stage is no longer written into the skill.** It is still asked at each review.
  Where the board has an earlier review, the question says what the stage was then, read from
  that form's timing recommendations.
- **A README** explains the three stages, what is on each form, where the names are kept and
  what the skill never does without being told.

Not tested: a review run with these instructions. The name question as a choice of two, hidden
when the link carries a name, has not yet been built in Tally by this version of the skill.

## 5 December 2026

### The usual start command still shows the pages on a local copy

Where a site has no build step and its publishing tool fixes the folder, a local copy with the
pages is a temporary copy, and the step that reads the switch stops when a local start is given
it. The guide then gave the temporary copy a command of its own. On a project where people start
the site with a script the repo owns, which only runs the publishing tool, that was one command
more than needed: `SITE_REVIEW_PAGES=on` in front of the usual start stopped, where on every
other kind of site it shows the pages.

- **The usual start command stays the way in.** Where the repo owns that command (a script in
  the package file, a Makefile target, a script of its own), set-up points it at a small
  launcher. Given the switch, the launcher makes the temporary copy and serves it; with nothing
  set or a wrong value it starts the site exactly as before, passing on the options it was
  given. A command of its own is kept for projects with nothing to repoint, where people type
  the publishing tool's own command.
- **The tool's own command still stops when given the switch**, and its line names the command
  that does show the pages. Nothing about where the pages may be written has changed.
- **The proof starts the copy the way the project's guide says to**, with the variable in front
  and nothing else changed. Where a launcher stands behind that command, it also checks that a
  plain start through it comes up as before, and that the tool's own command stops.
- **The owner's guide says** which command starts a local copy with the pages and, where the
  tool's own command stops when given the switch, that it does and why.

Tested: a launcher behind the usual start command is in use on a real project with no build
step, whose start command is a package script that runs the publishing tool. There the usual
start with the switch serves a temporary copy with the pages, and without it starts the site as
before with its options passed on. Not tested: the reworded guide followed by a fresh agent, and
the tool's own command stopping (on that project it prints the line and serves the plain site).

### Nothing but the setting can put the What's changed page on a site

A second reading of the set-up guide found a way the team's pages could reach a live site with
the switch off. Where a site has no build step and its publishing tool fixes the folder, the
guide had the step write the pages into that folder and take them out again on the next run
without the switch. Files written into a working folder stay there when another branch or an
older commit is checked out, and a checkout from before set-up has no step to take them out, so
a publish from it would have uploaded the records and screenshots. The same reading found that
the guard for the live site was worded loosely enough to be built as one that refuses every
site it doesn't know, and that the guide never said outright what the switch is for.

- **The purpose is stated first.** One setting decides, on any copy of the site built,
  published or started from the repo, and nothing else can: not a file left behind, not a
  branch, not a guess about which site this is. A development site made later needs the setting
  and no change to the repo. The live site is the one exception, refused by name where the host
  states which site is being built; where it doesn't, the owner is told that only not making
  the setting there keeps the pages off it.
- **Pages are written into the published folder only in a folder that is thrown away.** That is
  the host's own build, when the host says it is the one building and builds from a fresh copy
  of the repo each time. Anywhere else the step never writes there: given the switch, it stops,
  so a publish from somebody's computer with the switch on is refused. A local copy with the
  pages is a temporary copy. Every run first checks that the folder holds none of the pages and
  stops if it does, where it used to tidy up quietly. Where the host doesn't say it is building,
  or keeps its folder between builds, this way can't be used, and the owner is told what would
  change that.
- **A built site has the same risk when building and uploading are separate commands**, and the
  guide now says so: on a person's computer the copy with the pages is the development server,
  which writes nothing, and an upload the repo controls builds afresh or stops when what it is
  about to send was built with the switch on.
- **The guard refuses the live site and nothing else.** It compares the name the host states
  with the live site's name written into the step, and refuses only when they are the same. Any
  other name, or none, is let through. Having no development site today is not a reason to
  refuse. If a second site made from the repo would be given the same name, there is no guard,
  and the report says so.
- **Set-up finds out what the host says about a build:** the site's name, that it is the host
  building and not somebody's computer, and whether each build starts from a fresh copy. With
  only one site, it also finds out how a second would be made and what it would share with the
  live one.
- **The owner is warned about a new development site.** Unless it is given its own, it may read
  and write the live site's database and stored files and use its keys. Set-up never makes one.
  The README, the organiser's instructions, the briefs and the page example used to say "no
  development site means a local copy only"; they now say that one made later works by the
  setting alone.
- **The proof imitates a second site and a person's computer.** With no development site, the
  host's publish is run as a second site would be built, with `on` and another name: the pages
  must be in what would be uploaded, and a refusal counts as a failure. Then, without the
  host's variables: a plain publish while a copy with the pages is running, and a publish from
  the commit before set-up, must both hold none of the pages.
- **A second agent checks the switch.** After set-up the organiser starts a reviewer with a
  brief of its own, which looks for any way the pages could reach a copy that wasn't given the
  setting, or the live site, and whether a development site made later would show them. What it
  finds is fixed by a new agent and checked once more; what is still open goes to the owner.
- **Only a record's own files are published.** Whatever reads the records takes each folder's
  `summary.md` and the pictures in its `screenshots/` folder, never a file that is only a link
  to another and never a path that leaves the folder. The record check now fails a record that
  holds a link or names a picture outside its folder.
- **A copy started with the pages on answers on that computer only**, unless the owner asks
  otherwise, and is never shared through a public address.

The trade-off: where a publishing tool fixes the folder, a development site can no longer be
published from somebody's computer with the pages on, only by the host's own build, and a host
that doesn't say it is building gets the page on local copies only, where the earlier step
would have put it online. The step also no longer clears up after itself: if it finds the pages
in the published folder, the publish stops until a person has deleted them. And set-up now ends
with a second agent's review, which costs time on every project that adds the page.

Then a fresh agent followed the revised guide on a fifth made-up site, the case the change is
about: plain files with no build step, published only by the host's own pipeline through a tool
whose config fixes the folder, one site and no development site. The host states the site's
name and that it is the pipeline, and builds from a fresh copy each time. The switch worked;
what the guide left unclear was put right:

- **The usual local start, given the switch, has to stop in this design**, and the guide now
  says so where it had promised that the setting means the same everywhere. The command that
  does show the pages serves the plain site without the switch, and starts the site's own
  server without the variable, since that server runs the step again.
- **A step added to publishing runs for the live site too.** If the publishing machine can't
  run it, the live site can't be published. Where what that machine has can't be known for
  certain, the report says what the step relies on, what in the first publish's log shows it
  ran, and the one line to take out if a publish stops.
- **The live site's refusal comes before any other**, so its log names the real reason.
- **Trial publishes only, each on a fresh copy.** The agent once chained a real publish after a
  trial to see what it would do; the session's own permissions stopped it. The guide now says
  never to, because a machine that is signed in to the host publishes.
- **Setting the host's own variable by hand makes the step write**, so that is done only in the
  proof, on a copy that is thrown away, and the project's guide says so.
- **A site whose own code sends to a real outside service from a local copy** (here, a form
  that reaches the shop's inbox) is now asked about in the test-copy guide, with how a test
  avoids really sending, and listed among what a second site would share with the live one.
- **Smaller things:** the record check may or may not warn about a record with no pictures;
  the readers are rewritten in the language the step runs in, not the site's; where each page
  repeats its header the link may go on every page; what is left out of a record's folder gets
  a line each; which picture files count is stated; the record check must fail the trial
  record for its link; a TODO that lists cases keeps the one that applies.

A second fresh agent was then given the new reviewer's brief on what the first had built. The
switch held in every trial it made of the publish and start commands. It found five lesser
things, and those that were gaps in the guide were closed:

- **Who can see a development site.** Its address is public unless the host can keep it to the
  team, so anyone who has it can read the records. The owner is now told that, in the project's
  guide and wherever a second site is suggested.
- **The live site's name is compared without regard to capitals**, and the owner is told where
  the name is written and that it must follow a rename.
- **A copy with the pages showing says where it really listens**, and warns when that is more
  than the one computer. When the command that started it ends, it stops what it started and
  removes its temporary copy.
- **Setting the host's own variable by hand** on a computer makes the step write into the
  published folder, as the first agent had also said. The guide keeps that to the proof, on a
  copy that is thrown away; nothing in the code can tell a person's word from the host's.

A third fresh agent was given the brief for fixing what the reviewer found, with the guide as
it then stood. It fixed four of the five in the site's own step and its guide, said plainly that
the fifth (the host's variable set by hand) can only be warned about, and proved the switch
again in full. Two places where the guide's wording had left it guessing were made plain: the
live site's refusal comes before the look for leftovers, and a copy with the pages clears up
when it is stopped in an ordinary way, not when it is killed outright.

Tested, by hand and by that agent:

- **The record check**, on a record with a link among its screenshots, a `summary.md` that is
  a link, a record folder that is a link and a picture path that climbs out of the folder. Each
  fails with a line saying what to replace, and a clean record still passes.
- **The made-up site**, on fresh clones of what the agent committed, run as the host's pipeline
  would run it. With nothing set, and with `ON`, a trial publish listed the 5 original files
  under either site name. With `on` and the live site's name it was refused and listed
  nothing. With `on` and another name it listed 10 files, the page's among them, and printed
  the step's line with that name. From a computer, with `on`, it was refused and wrote nothing.
  The agent's own proofs: a plain trial publish while a copy with the pages was running, and
  one from the commit before set-up, both listed 5 files; that copy answered on `127.0.0.1`
  only; a trial record's links were left out of the served copy and of the upload list; the
  page opened under the site's security headers with no console errors.
- **The same site after the fixing agent's work**, by hand, on fresh clones again: `on` with
  the live site's name in capitals was refused; `on` with another name listed 10 files; `on`
  from a computer was refused, under the live site's name too; `true` listed 5 files. A local
  copy with the pages answered on `127.0.0.1`, a plain trial publish while it ran listed 5
  files, and stopping it left nothing serving and nothing changed in the folder.

Not tested: the last small changes of wording, made after the third agent; a second review after
the fixes, which the organiser's instructions ask for; anything on a real host; a built site whose
upload is a separate command, which the new paragraph about leftovers is for; the organiser's step
that starts the reviewer, in a full review.

### Setting `SITE_REVIEW_PAGES=on` now works on a site with no build step

On a site whose files are published just as they are in the repo, set-up built a What's changed
page that could only be opened through a script on the owner's own computer. Nothing read
`SITE_REVIEW_PAGES` when the site was published. The owner was still told, at set-up and in the
closing summary, to set it on their development site's build, and did, on their host, with
nothing to show for it. The guide treated "no build step" as "nothing runs before the site is
served", when nearly every such site is uploaded by a command or pipeline that can run a step.

- **Something the repo controls must read the switch.** The set-up guide now says so first, and
  puts the switch into the last step the repo controls before a copy of the site is served: the
  build; with no build, the step that publishes the files; for pages a server draws, the
  server's start. The same step runs for a local start. This is said in terms of what the step
  does, not of any tool, so it holds for any stack.
- **A site with no build step gets a step added to its publishing.** A small script, run by
  itself before the files are uploaded and before a local start, hooked into the innermost
  command the repo controls so that it can't be gone round. Where the step itself decides which
  folder is uploaded or served, with the switch on it publishes a fresh copy of the folder with
  the page, the records, their screenshots and the link added, and otherwise the folder as it
  is, so nothing in the repo is ever changed. Only where the folder is fixed somewhere the step
  can't change does it write into the published folder: then it removes what it added on every
  run without the switch and stops the publish if it can't, the folder it writes is ignored by
  git, and a link added to a file git keeps is marked so that it can be taken out again. The
  local-only script is kept for the one case left: a host that takes a folder straight from the
  repo with no command anywhere.
- **Set-up finds out how the site is published, what the publishing machine can run, and which
  settings that step can read.** Many hosts keep two lists of settings, one read while a site is
  built and published and one given to the running site, and a setting made in the wrong one does
  nothing. The owner is told which list, by the name their host gives it.
- **The switch is proved the way the development site is published**, not only by a local
  start: the host's or pipeline's own build or publish command is run as a trial with nothing
  set, with a wrong value and with `on`, and the files that would be uploaded are looked
  through. The page is opened in a browser, because a development site serves it under the
  site's own security headers, which can refuse inline scripts and styles.
- **The step says what it did.** One line in its output when the pages are on, and one when the
  variable is set to something other than exactly `on` (`ON`, `true`), so a wrong value can be
  found in the build or publish log. It still means off. The example `vite-config-snippet.ts`
  prints both.
- **The owner is told exactly what to do, or that there is nothing to do.** What to set, on
  which site, in which settings, when it takes effect and how to tell it worked are written
  into the project's own guide to running the site and repeated at set-up and in the closing
  summary. With no development site, or nothing that reads the switch at publishing, the owner
  is told that as plainly: the setting would do nothing on their host or, on a live site that
  reads it, would show the page to every visitor.
- **With only one site the switch is wired in all the same**, so that a local copy started with
  it shows the page and a development site added later needs only the setting.
- **Reading a record where the step writes into the published folder.** Switching the pages on
  there changes the folder the site is served from, so the copy for reading is started from a
  checkout of its own, never the working tree that testers and pictures use. The test-copy
  guide and the set-up brief say so.
- **Set-up that touches the site's own publishing files gets a short record.** The page's own
  files stay unrecorded. A step added to how the site is published changes how the site is run,
  so those files get one "Behind the scenes" line instead of being hidden from the record check.

Then the same guide was followed on a site with a build step and on one a server draws, which
the first trials had not covered. The switch worked on both; what the guide left unclear was
put right:

- **The hidden copy must not hand out the records.** Some development servers serve any file in
  the repo, and the copy testers use would then serve the records and screenshots by their
  paths. The proof now asks for a record's file and a screenshot on the plain copy, and says
  what "not found" means on a server that answers every unknown address with the main page.
- **A site a server draws is proved by how it is started.** It has no build or publish command
  to try, so the server is started with exactly the settings the host would give each site.
  What "would be published" there is what is served, since the records are on the server's disk
  on both sites.
- **Security headers that only the host sends** are imitated for the browser check, which
  otherwise proves nothing. The trial record includes a small picture, because a build tool can
  turn one into data that such headers refuse.
- **The setting is made in the repo where it lives there.** If the development site's settings
  are in a file in the repo, set-up adds the switch to that site's part and the owner has
  nothing to set. The owner's lines, the report and the briefs allow for that.
- **The short record for the site's own files is started before they are edited**, in a folder
  of its own, and the guide says to expect the check's warning that it has no pictures. The new
  script that reads the switch is the page's own and is not recorded.
- **The second guard is only for a site that is told its name.** No guessing from a branch, no
  marker for the owner to keep up; a server refuses by starting with the pages off, not by
  failing to start.
- **The link is added without editing what visitors' pages load**, wherever the stack allows.
- **Smaller things:** the settings for the record tools are a list and no longer one long
  sentence; the language and time zone are taken from what the repo shows when nobody can be
  asked; a step that doesn't apply is replaced with a line saying so; the readers may be
  rewritten in any language, and the trial record, which uses everything the format has, is
  what checks them; a host's lists of settings may be plain variables and secrets, not only
  build-time and running.

The trade-off: where the step has to write into the published folder, a copy started with the
pages on changes files in its own folder until the next plain start, which is why the reading
copy there needs a checkout of its own. Keeping the page out of the published folder altogether
avoided that, but it is what left the owner's setting with nothing to read it. And every site
that needs one of its own files changed now starts its What's changed page with a short record
about how it is built or published, where it used to start empty.

Tested, by hand on one real project and by a fresh agent on four made-up sites, each given only
the set-up guide.

- **A real project with no build step**, published by a tool whose config fixes the folder, so
  the step writes into it. With nothing set, with `true` and with `ON`, a local start showed no
  link and the page answered 404, and a trial publish listed 585 files. With `on`, the link
  showed on the main page, the page opened with all 356 screenshots and no console errors under
  the site's security headers, and the trial publish listed 949 files. A plain trial publish
  straight afterwards removed what the earlier one had added and left `git status` clean.
- **A made-up site with no build step, twice** (plain files, a Python server, a publish script
  run by a host's pipeline, strict security headers). The first agent followed the guide as it
  stood before the copy was preferred and built the step that writes into the folder; the
  second followed the next version and built the step that publishes a copy.
- **A made-up site with a build step** (Vite, plain JavaScript, three pages, built by its host).
  The agent put the switch in the build. Built the way the host builds it, the output held 6
  files with nothing set, with `ON` and with `true`, and 9 with `on`; the plain local copy
  answered 404 for the page and for a record's file.
- **A made-up site drawn by a server** (Python, standard library, settings in a config file in
  the repo, one part for each site). The agent had the server read the switch as it starts and
  made the setting in the development site's part. Started with each site's settings, the live
  one showed nothing and the development one showed the page.

Each agent wrote the owner's lines into the README and proved the switch, and each result was
checked again by hand: no link and "not found" with nothing set, with `ON` and with `true`; the
link, the page and the record with `on`. The example `vite-config-snippet.ts` was also run in a
real build, three ways, and printed the lines it should. What each agent found unclear was put
right after its run; the points from the last two runs have not been through a run of their
own. Not tested: any of this on a real host, where the first thing to look for is the step's
line in the build or publish log; a site whose one build is promoted from staging to live; and a
complete review using the new closing summary.

Found by the trials and not changed here: the start of a branch is marked only in the checkout
it was marked in, so a fresh clone falls back to the branch it is compared with; set-up deletes
the example test-data script while two copied files still name it; and the picture that marks a
pair's differences is saved in the system's temporary folder, not under the notes folder.

## 4 December 2026

### Rounds are counted in people, and every person checks the "using the site" kinds

Each round changed two things at once, the person and the kind of improvement, and the rounds
were shared out between the kinds. With about as many rounds as kinds, each kind was seen
through one person's eyes only, so having different people, each finding what another missed,
worked only when the owner happened to pick many more rounds than kinds. The rounds question
could also come out wrong both ways: one kind with many rounds read oddly, and with more kinds
than rounds a chosen kind could get no round at all, with nothing said for when nobody answered.

- The eight kinds are now in three groups by what drives the findings. **Using the site** (ease
  of use; wording and content): who the person is and what they want. **A technique**
  (accessibility; things that break; look and consistency): a deliberate method, still with a
  person to play. **Measuring** (speed; search and sharing; security and privacy): pages or
  code, with no person. The skill's kinds question, `review-types.md` and the README say so.
- Every person who tries the site checks all the "using the site" kinds chosen, in one round,
  and marks each finding with its kind. With wording chosen, they still go looking for the
  screens people see when something goes wrong or there is nothing yet. Each chosen technique
  and measuring kind gets one round of its own, guaranteed; the owner may ask for more rounds of
  a technique kind, each on different flows with a different person and device.
- The third question is now "How many people should try the site?" (3, 5 or 10), and the total
  is the people plus one round for each other kind chosen ("5 people, plus one round each for
  accessibility and speed: 7 rounds"). It is skipped when no "using the site" kind was chosen.
  "You decide" means 5 people; "do five rounds" means five people when a "using the site" kind
  is chosen; with nobody to ask, it is ten people and one round of things that break, eleven in
  all. Nothing can now leave a chosen kind without a round, so the question about more kinds than
  rounds is gone.
- Rounds run in this order: security, things that break, the people using the site, look and
  consistency and accessibility, then speed and search and sharing.
- The tester brief names both kinds in a round of two and has the tester read both sections;
  the fixer reads the section for each kind among the findings it fixes. The halfway code review
  still comes in a review of five rounds or more in all, and a new rule says a round changes one
  thing, the person or the technique, not both.

The trade-off: a tester asked to watch for two kinds may look less deeply at each than one asked
for a single kind. Ease of use and wording were put together because in practice they overlap
heavily; the three technique kinds were kept apart because each needs a method an ordinary visit
wouldn't use. Tested: Prettier and `node --check` on every file. Not tested: no live review has
run with this counting.

### The core areas are the default scope

The question about which parts of the site to review recommended the core areas, and they were
used when there was nobody to ask. But nothing said what happens when the owner is asked and
doesn't choose, and the list under "Let me choose" started blank.

- If the owner doesn't choose, says "you decide", or ticks nothing in the list, the scope is the
  core areas the survey recommended, and the organiser says which they are in its next message.
- In the "Let me choose" list the core areas come first, each marked "(recommended)". A question
  tool can't tick boxes in advance, so the message says that ticking nothing means the core
  areas.

Tested: Prettier on the changed files. Not tested: the question as asked in a live review.

## 1 December 2026

### Gaps found by trying the survey and reading the skill cold

The survey brief was followed by a fresh agent on a throwaway copy of a real project. Reading
only, in about three minutes, it listed 11 areas and 71 flows, each with a unique id and what
"done" looks like, 14 of them needing two people, and left the repo untouched. It also listed
the team's own pages as an area of the site, and marked 7 of the 11 areas core, so "the core
areas" would hardly have narrowed anything. A second fresh agent then read the whole skill cold,
as each role in turn, and found gaps in the two changes above.

- **Scope by flow, not only by area.** Every flow in `NOTES/flows.md` is marked "in scope" or
  "left out" and no line is deleted, so the owner can strike or add single flows. The set-up
  agent never puts back a line the owner left out. Flows that look hidden or unfinished are left
  out unless the owner includes them.
- **The survey is narrower and plainer.** Pages only the team sees are not an area. Core means
  the two to four areas without which the site has no point; being in the navigation doesn't
  make an area core, and the survey says which it recommends. "Done" is what has happened, not
  the exact words on screen, which a wording round may change, and the final pass judges by
  that. The survey's examples, and others across the skill, came from one real site; they are
  now neutral and vary the kind of site.
- **Test data is put back.** The set-up agent saves a baseline and gives the organiser one
  command to restore it, run before each tester of the final pass; a fixer whose fix updates
  the database saves it again.
- **What the final pass checks, and what it claims.** The set-up agent opens the pages of the
  areas left out and notes which load. The last final-pass tester is handed those addresses with
  no reason given; a page that loaded at set-up and now fails was broken by the review and is
  fixed, the one exception to leaving out-of-scope findings alone. When the final fixer changes
  anything, one more tester walks again what was fixed and repeats that check; what it finds is
  not fixed but listed as found after the last fix. The summary and record say what happened:
  every flow walked after the last round, and those fixed afterwards walked once more.
- **Final-pass tasks name the account to sign in as**, testers' notes say what each test person
  already has, and a task that couldn't be done is a numbered finding a fixer can be sent after.
- **Security:** the search for exposed keys and the package audit always cover the whole repo,
  and the scope question says so. Security reviewers search git history for secrets only, not
  its commit messages, and read nothing else in the skill's folder but their section. A step
  everyone must pass to reach a flow in the scope, such as signing in, counts as part of it.
- **Testers learn less.** The skill's description, which every agent sees, no longer says that
  a later tester checks an earlier fix, or mentions a list or a scope.
- **The What's changed switch for other kinds of site.** Where the live site is the same build
  as the development one, or a server draws pages with no build step, the server reads
  `SITE_REVIEW_PAGES` when it starts. The live site at an unlisted address is no longer offered.
  For a project that kept an older page on by default, testers' copy is started with the
  command that hides it, and that command is what the set-up agent checks. Switching such a page
  round now updates its `test-copy.md` too.
- **Smaller gaps:** the organiser notes each round's part number, so coverage can name parts;
  the speed tester is given a production build's address; fixers after the code review, the
  final pass or a sensitive-change review are told which section to read, and a second fixer in a
  round, and each reviewer, get labels of their own; a fixer names other places with the same
  mistake instead of fixing them; and the organiser tells the owner straight after set-up which
  flows in the scope can't be walked locally and what would make them walkable.

Tested: the survey brief, by a fresh agent on a real project, as above; Prettier and
`node --check` on every file. The survey brief as changed here was then followed again by another
fresh agent on the same project: 10 areas and 66 flows in under three minutes, the team's pages
left out, and three areas recommended as the core. Not tested: a full live review, and the other
briefs as changed here.

### The owner chooses what gets reviewed, and is told what was checked

The questions came before anything had looked at the site, so the owner couldn't be offered a
choice of what to review, and a review of a large site covered whatever its testers happened to
wander into. What people come to do existed only as aims made up for each round: never written
down, never shown to the owner, never tracked, and a task that needs two people was never tried
as one. Nothing said at the end what had been checked and what hadn't.

- **A survey first.** A new survey agent reads the repo (pages, navigation, README, any guide,
  feature flags) without running the site or changing anything, and writes `NOTES/flows.md`: the
  site's areas, each with its pages, and every flow in them, with who does it, what "done"
  looks like, whether it needs two people, and whether it can't be tried on a local copy. The
  organiser now looks, then asks.
- **Four questions instead of three.** The new one is which parts of the site: the core areas
  (recommended), everything, or areas the owner chooses. The message shows the areas and their
  flows so lines can be added or struck, gives sizes in flows and testers rather than time or
  cost, and says that what is left out is not checked in any way, security included, apart from
  a search of the whole repo for exposed keys and out-of-date packages. A request
  that names a part of the site sets the scope without asking; with nobody to ask, it is the
  core areas.
- **The scope holds for every kind of round.** Personas' aims come only from flows in it; speed
  measures only its pages; search and sharing checks only its public pages and the site-wide
  files they rely on; security reads its features and the sign-in and permission rules they rest
  on, searches the whole repo for keys and out-of-date packages, and only notes, without
  investigating, any other serious weakness elsewhere. Findings outside it are listed as not
  changed, "outside the agreed scope", except open security weaknesses, which still go only to
  the owner in the chat, and damage the review itself did, which is fixed.
- **Rounds stay unscripted.** A round's tester is still a persona with an aim who never sees the
  list or the scope. The organiser picks aims that pass through in-scope flows, core first, and
  ticks flows off from one new line in the tester's return: what it set out to do, what it got
  done, and what it couldn't finish.
- **The set-up agent checks the list** against the running site for the scope, corrects and adds
  flows, marks those that can't be tried locally, and makes the test people and data to walk
  every one, including a second account for two-person flows. The list stays out of what
  testers read.
- **The final pass walks every flow in the scope** after the last round, against what "done" looks
  like: up to about eight flows per fresh tester, phone and computer in turn, one tester playing
  both people of a two-person flow. The last tester also opens each left-out area's pages, only to
  check they still load. A flow fixed after the final pass is walked once more.
- **Coverage is reported.** The closing summary lists each flow as worked, fixed and now working,
  still failing, or not possible locally, each with why, and names the areas left out as not
  checked. When recording, the record's opening says what the scope was and a last part,
  "What was checked", says the same in plain words. The record format describes that part.

Tested: the record checker, unchanged, on a sample record whose last part is "## 2. What was
checked" with only a bulleted list, after a part with one fix and a real phone-sized pair. It
passed ("✓ 2026-12-01-sample: 1 fix, 1 before-and-after pair"). Every script still passes
`node --check`, and every file passes Prettier. Not tested: a live review using the survey, the
scope question, flow tracking or the new final pass; that needs a real run with agents.

### The What's changed page is off unless a build switches it on

The example page was left out of a build only when that build said it was the live site
(`SITE_ENV=production`). A live build whose setting was missing or misspelt would have published
the page, its link, every record and every screenshot.

- The team pages are now built in only when a build is given `SITE_REVIEW_PAGES=on`, exactly
  that value. Missing, empty or anything else means off, so a mistake hides the page from the
  team instead of publishing it. The example `vite-config-snippet.ts` works this way, and the
  page example's README states the rule. A project with a switch of its own may keep its name
  for it, but it must fail closed too.
- The same holds locally: a plain start, with nothing set, is the hidden copy testers use. Only
  the copy started for reading a record sets the variable. The test-copy guide and the set-up
  brief say so, and the set-up agent now checks that the page answers "not found" on the
  testers' copy.
- Setting up What's changed now finds where the development site's build settings live (in the
  repo, or outside it in a hosting dashboard), and proves the switch: with nothing set and with
  a wrong value, the page answers "not found", no link shows and no record or screenshot is in
  what would be published; with `SITE_REVIEW_PAGES=on`, it shows.
- An existing page that is on unless told otherwise is switched round only when the development
  site's setting can be made in the repo in the same change. Otherwise it is left as it is, and
  the owner is told what to set, where, and what to change afterwards, so their development site
  never silently loses its page. This applies to a page set up by an earlier version of this
  skill too.
- Whenever the setting lives outside the repo, the owner is told to set `SITE_REVIEW_PAGES=on`
  on their development site's build, when set-up finishes and again in the closing summary.

Tested: on a throwaway copy of a real project with such a page, switched to
`SITE_REVIEW_PAGES === "on"`, built three ways and served. With nothing set, and with
`SITE_REVIEW_PAGES=true`, the build held no screenshots and the page answered 404; with
`SITE_REVIEW_PAGES=on` it held 250 screenshots and the page answered 200. Not tested: the new
set-up steps followed by an agent, or a development site's build setting made outside the repo.

## 29 November 2026

### Changes to the review process stay off What's changed and the site guide

A site's owner found records of the review's own set-up and of updates to these skills on their
What's changed page, mixed in with changes to the site, and a sentence about the review process
in their site guide. Those pages are for what changed on the site.

- Changes to the review process and its tools now get no record and no mention in the site
  guide: the skills under `.claude/`, the agents' instructions, `docs/changes/README.md`, the
  record check and screenshot scripts, and the What's changed and Site guide pages' own code.
- `config.mjs` has a new `notRecorded` list of those files, and `check-record.mjs` leaves them out
  of what it counts, so a change to them alone no longer fails for want of a record.
- Setting up What's changed no longer writes a first record of its own. The set-up proves the
  tools work with the same-code check and a trial pair kept in the notes folder.
- The set-up brief, the change-record skill, the record format and the rules added to a
  project's instructions all say so.

### Claude chooses what to fix, and what isn't changed is listed with its reason

The skill asked the owner which security findings to fix and waited for the answer. In every
other round it already chose for itself, but what it left out went into its private notes and
surfaced only in a "Still to do" part at the very end, without reasons.

- The organiser now chooses what to fix in every kind of round, security included, and never
  asks the owner to pick findings.
- Every finding that wasn't changed is listed with its reason in that round's part of the
  record, under `### Found but not changed`, after the round's fixes. That covers what the
  organiser left out and what a fixer couldn't fix. Without a What's changed page, the same list
  goes in each round's summary in the chat.
- The record checker understands the new block: it comes last in its part, has a line for each
  finding with what was found in bold and then the reason, has no screenshots or table, and
  isn't counted as a fix. The checker's one-line result counts them ("3 found but not changed").
- The finisher no longer gathers leftovers into "Still to do". It checks that each part lists
  what wasn't changed. "Still to do" stays in the template for plans no tester raised.
- If the organiser chooses nothing to fix in a round, a fixer still writes that round's part.

Security rounds, now that nobody is asked:

- The reviewer also reports whether closing a finding needs anything only the owner knows or
  can do. The organiser fixes what is serious and can be closed without changing what the right
  people can do, and leaves a finding when the fix could lock people out or lose data, when it
  depends on something only the owner knows, or when it needs something outside the repo.
- Every fix from a security round still gets a second review by a separate agent, and a fix that
  can't be made safe is taken back out.
- **One exception to listing everything:** a security weakness that is still open is not
  described on the What's changed page or anywhere in the repo, because an account of it tells
  people how to misuse it. The record says only how many such findings there were; the owner
  gets each one in full, with its reason, in the round's summary and the closing summary.
- The rule the set-up writes into a project's instructions changed to match: it no longer says
  nothing about sign-in is changed without the owner's say-so. It says such changes get a
  separate security review, and that an open weakness is never described in the repo.

Tested: the checker, against the three records of a real project (unchanged result), a record
with a correct list in two parts, and five wrong ones (no list, no reason, not last, with
pictures, and the untouched template), each refused with its own message. The list was also
looked at on a real What's changed page, where it draws as a panel with no change to the page.
Not tested: a live review round using the new instructions.

## 28 November 2026

### Set-up keeps what a project already has

A project can already have a What's changed page, records in `docs/changes/` or rules about
reviewing, and still not have the `change-record` skill. The set-up guide assumed it was starting
from nothing.

- The guide now says to look first, keep what is there, and add only what is missing (usually
  drawing before-and-after tables on the existing page).
- Existing records written before these rules are not rewritten. The cut-off setting `pairsFrom`
  is set so that they are only held to what the page needs to show them.
- If nothing a visitor sees changed during set-up, its record has only a "Behind the scenes"
  part, and the same-code check is the proof that the tools work.
- Existing project instructions about reviewing in rounds are brought into line, and any line
  that would tell a tester what its opening task is for is removed and reported.

### Updating an older copy of `change-record` keeps the project's details

The instruction for bringing an older copy up to date replaced its scripts wholesale. An early
copy keeps its project details inside those scripts (how to sign in, the time zone) and may have
a working test-data script, all of which would have been lost.

- The details are now carried into `config.mjs` before the scripts are replaced.
- The project's running notes and test-data script are kept.
- Project-specific rules in the old instructions move to the project's own instructions.
- Every existing record must still pass the checker afterwards.

### Full re-test of the packaged skill, and a clearer message

Everything was run again from the packaged zip. One message changed: after leaving rows out of a
table because the difference could be chance, the measuring tool ended with "Nothing measured
here differs", which contradicted the list it had just printed. It now says "Nothing else
differs".

## 27 November 2026

### Fixes from trying the tools on a second, very different project

The first project was a React site with a build step and a hosted database. The second was plain
JavaScript with no build step, its code in a subfolder, and a local database kept inside each
checkout. Running the tools against it, without running a review, found one bug and six
assumptions.

- **Bug: layout jumps were sometimes dropped.** Two copies of the same code scored 0.00 and 0.46.
  The tool skipped shifts the browser marked as "just after input", and a scripted browser sets
  that mark unpredictably. It now counts every shift.
- **Differences that could be chance are left out of the table**, for every measurement, with a
  note saying which and why. Before, the tool only warned, and only for timings.
- **The installer warns when `.gitignore` would ignore the skill's folder**, and prints the lines
  that make that one folder tracked.
- **Sites with no build step:** speed is measured on the ordinary local copy, and the What's
  changed page is served by a small local script so that nothing is published.
- **A database kept inside each checkout:** both copies are pointed at one shared folder.
- **Installing must not change tracked files:** the lock-file-respecting install is used, and
  set-up checks that nothing tracked changed.
- **A same-code check before any round:** with both copies on the same commit, the screenshot tool
  must refuse identical pictures and the measuring tool must report no difference.
- **Testers say what they could not judge** from a browser, such as how a sound comes across.
- New troubleshooting notes for sign-in limits and for letters showing as empty boxes.
- Example wording carried over from the first project was replaced with neutral examples.

### A persona for every round in which an agent uses the site

Only ease-of-use rounds gave the tester a person to play, and that person was thin (new or
returning, which device).

- Every round in which an agent uses the site now gets its own persona, drawn from the kinds of
  people who really use it: who they are in life, why they came today, and what they want to
  get done. No two rounds share one.
- The set-up agent reports who uses the site; if it can't tell, the user is asked.
- Rounds that measure or audit (speed, search and sharing, security) have no persona and choose
  their pages from the paths the personas take.

### The review always goes on a branch called `site-review/DATE`

A cloud session makes a branch of its own when it starts, so the rule "use the session's branch"
meant a `site-review` branch was never created there.

- On a computer, the skill makes `site-review/DATE` from the branch that is checked out.
- In a cloud session it renames the session's branch with git, after asking, because renaming
  changes where the work is pushed. A line in the project's instructions can pre-approve it.
- A branch already called `site-review/…` is used as it is.

## 26 November 2026

### The main agent organises; separate agents test and fix

A review of several rounds reads far more than one conversation can hold.

- The main agent now only asks, plans, chooses what to fix and reports. A set-up agent, a fresh
  tester and a fresh fixer for each round, reviewers and a finisher do the work from written
  briefs, write their detail to a notes folder outside the repo, and send back a few lines.
- The work goes on a new branch made from whichever branch is checked out, and the record
  checker compares with the commit that branch started at (`check-record.mjs --mark-start`).
- A fresh agent read the instructions cold, as each role in turn, and found fourteen gaps, all
  fixed. The two that mattered most let a tester learn what had been changed: the What's changed
  link showing on the test copy, and a line the set-up step wrote into the project's
  instructions.
- The scripts keep working when their output is cut short.

### Eight kinds of improvement, measured fixes, and the name `site-review`

The skill only looked at ease of use, and a fix with nothing to see had no evidence.

- A third opening question asks what kinds of improvement are wanted: ease of use, wording and
  content, look and consistency, accessibility, things that break, speed, search and sharing,
  security and privacy. Each has its own kind of tester.
- A fix that can be measured but not seen gets a Before/After table in place of screenshots. The
  record format, the checker and the example page all handle tables.
- A measuring tool, `measure-pair.mjs`, measures the old and new site the same way: loading
  speed, what an accessibility checker finds, and what search engines and link previews are told
  (with a picture of roughly how a shared link looks).
- Security findings are reported to the owner first, and nothing about sign-in or permissions
  is changed without their say-so.
- Renamed from `ux-iterations` to `site-review`.

### One self-contained skill that works in any project

The first version was a kit that had to be copied into each repo and set up with a prompt.

- It became one skill that lives with the person, not the project, and is triggered by asking
  for a review.
- It asks how many rounds to run, and whether to record the results on a What's changed page.
  With "yes" it adds the page and the recording tools to the repo; with "no" the before-and-after
  evidence goes in the chat and nothing but the fixes is added.
- An installer script copies the recording tools into a repo, or into a scratch folder.

### Starting point

The skill began as a project-specific way of recording changes with before-and-after screenshots,
and a set of rules for improving a site over several rounds of user testing by fresh agents.
Everything particular to that project was moved out of the scripts into one settings file,
`config.mjs`, and a notes file for a set-up step to fill in.
