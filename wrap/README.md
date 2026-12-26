# wrap: a Claude Code skill

Type `/wrap` before you leave a session, when its work is done or its context is getting large.
Claude goes through the session for what is still open, puts all of it to you in one list, carries
out what you agree to, and ends by saying either that the session is safe to archive or what is
left in it.

## What it does

1. **Finds the questions you never answered.** A script reads the session's own transcript,
   including the part before any compaction, and lists every reply of Claude's that asked
   something, with what you wrote next. Claude keeps the ones that never got a clear answer. In a
   thread of a claude.ai project that transcript is not in the container, so Claude reads the
   thread's own messages instead.
2. **Checks where the work is.** A second script prints, for each repo, uncommitted files, commits
   not pushed, and branches with commits that are not in the branch they are merged into. Claude
   also lists files that exist only in the session's container, and tasks still running.
3. **Collects issues that were noticed but not filed.** Only when the [`later`](../later/) skill
   is installed. See "With the `later` skill" below.
4. **Lists manual steps** the session left for you, and Trello cards it moved to Doing. A card
   whose work is finished is moved to Done or Testing without asking, as the `todo` skill's last
   step says, when that skill is installed; without it, you are asked.
5. **Asks once.** One numbered list. For each item you choose: answer it or do it now, leave it
   for later, or drop it. Nothing is merged, pushed or filed without a clear yes.
6. **Records the result** on your Session status page, only when the dashboard's plugin is
   installed. See "With the dashboard".
7. **Says where the session stands:** `Wrapped: nothing left here. Safe to archive.` or
   `Not wrapped: N things left.` with the list. When nothing is left and the app has an Archive
   button to offer (the Claude Code cloud app does), it shows that button under the reply. It
   never archives the session itself: the button is yours to press.

Give one of `questions`, `git`, `later`, `manual` or `status` with the command to run that step alone.

## Which branch counts as "merged"

For each repo, the first of these that applies:

1. What your own instructions to Claude say: your global rules, `~/.claude/CLAUDE.md`, or the
   repo's `CLAUDE.md`. "The development branch" there means the branch named `development`,
   `develop` or `dev`.
2. With the dashboard's plugin: the entry for that repo in its settings (see
   [`session-status/README.md`](../session-status/README.md), "Settings").
3. The repo's default branch.

## With the dashboard

The [Session status dashboard](../session-status/) is a page that lists your cloud sessions and
what is open in each. When its plugin, `session-status`, is installed, `/wrap` looks for a page of
yours titled "Session status" and writes this session's row there, in the format the dashboard's
README documents.

Installed on its own, `/wrap` never reads or writes that page, even if you still have one. So to
stop sessions updating the dashboard and keep `/wrap`, remove the `session-status` plugin and
install this skill on its own. The skill is complete without the dashboard.

A row can only be written from a cloud session (claude.ai/code or the Claude app), because the row
is filed under the cloud session's id.

## With the `later` skill

Step 3, and the choice "make it a card" in step 5, use the `later` skill and through it the Trello
connector. When `later` is not installed, `/wrap` leaves both out: what you don't settle stays on
the final list as an open item.

## What it needs

`bash`, `git` and `python3`. `gh` (the GitHub command line) is used when it is there, to get exact
numbers in a shallow clone. Everything else is optional, as described above.

## Installing

Install **either** this skill on its own **or** the dashboard plugin, not both. The plugin already
contains this skill: its build takes the files from this folder, so there is one copy of `/wrap`
and both ways install the same thing.

- **On its own:** the `wrap` folder is the skill. Keep `SKILL.md`, `git-state.sh` and
  `session-scan.py` together. The repository's main [`README.md`](../README.md) says where to put it.
- **With the dashboard:** see [`session-status/README.md`](../session-status/README.md).

If both end up installed, Claude Code has two skills named `wrap` (`wrap` and `session-status:wrap`).
Which one runs for `/wrap` has not been tested. While both are the same version they hold the same
instructions; once one is older, you cannot tell which ran. Remove one of them.
