# todo-agents: a Claude Code skill (trial)

A trial version of [`todo`](../todo/). Type `/todo-agents` and Claude picks up cards from the
repo's Trello To Do list as `todo` does, but the session you talk to only coordinates. The work on
each card is done by two worker agents, an implementer and a reviewer, so the main session stays
small and can get through more cards.

It runs only when you type `/todo-agents`. Claude cannot start it by itself, because it starts
worker agents, which use more of your plan than `todo` does. A plain request to pick up To Do
tasks goes to `todo`.

## How it differs from `todo`

- **The main session doesn't read code, edit files or review changes.** It reads the board,
  writes the brief for each agent, talks to you and updates Trello. The two workers never touch
  Trello. Who makes the Trello calls is taken from your global rules (mine send them to a helper
  agent, so that cards stay off the screen); without such a rule the main session makes them.
- **An implementer does the card.** It works on a new branch for the card, commits as it goes,
  keeps a notes file outside the repo, runs the tests that cover the change, and reports back in
  a few lines. Questions are asked before the work starts, in one message, as in `todo`;
  during the work it decides by itself, unless a wrong choice could do harm that reverting a
  commit doesn't undo.
- **A separate reviewer reads the change cold against the card** and reports findings with file,
  line and severity. Findings go back to the same implementer, and the same reviewer checks the
  fixes. After two rounds with findings still open, Claude stops and tells you. A trivial card (a
  few lines with no change in logic) skips the review, and Claude says so.
- **More cards can be offered in a long session.** Because a worker does the card in its own
  context, a card that can be finished from its text and the repo alone is still offered when
  the main session is full. A card that needs answers from you first is held back there, unless
  it relates to work the session has already done.
- **An agent is kept for the next card only while it has room.** A large card always gets a new
  implementer. A small one reuses the current agent if the context check says it can.

A card's work is finished when the implementer's tests pass and the review has no open findings.
Claude then moves it without asking, as in `todo`: to Done when the implementer tried the change
by running it and it works, to Testing when it, or part of it, couldn't be tried that way.

## What it needs

The same as `todo`: the Trello connector, a rule in your global instructions that says which
board belongs to a repo (mine is in [`global-rules/rules.md`](../global-rules/rules.md)), a board
with a To Do list, and `bash` and `jq`. It also needs a Claude Code version that can start
subagents and continue one by its ID.

## The context check

`context-check.sh` here does what the one in `todo` does, and can also measure a worker agent:

    bash context-check.sh [threshold]              # this session: mode=all or mode=related-only
    bash context-check.sh [threshold] <agent-id>   # that agent: reuse=yes or reuse=no

`reuse=no` means the agent has been compacted or holds more tokens than the limit, so the next
card gets a new agent. The limit is the same as in `todo`: 200,000 tokens (or the number in
`TODO_CONTEXT_LIMIT`, if set), or half the auto-compact threshold if that is lower.

## Installing

The whole `todo-agents` folder is the skill: keep `SKILL.md` and `context-check.sh` together. The
repository's main [`README.md`](../README.md) says where to put it. For cloud sessions it has to
be saved to your account as a plugin (`python3 build-plugin.py todo-agents`), not uploaded as a
plain skill: the main `README.md` says why. It doesn't need `todo` installed.
