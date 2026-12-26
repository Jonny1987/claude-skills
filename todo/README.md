# todo: a Claude Code skill

Type `/todo`, or ask Claude to pick up tasks from the To Do list, and Claude reads the open cards
on the To Do list of the Trello board that belongs to the repo, offers the ones that suit the
session, and works on the ones you pick, one at a time.

## What it does

1. **Reads the To Do list only.** Cards on Backlog are still undecided and are never offered.
   Cards labelled Manual are left out, and Claude says how many there are.
2. **Checks how full the session is.** A long session is a poor place to start unrelated work, so
   the skill measures the session first (see "The context check" below).
3. **Chooses what to offer.** In a fresh session every remaining card is offered. In a session
   that has been compacted, or is past the limit, only cards that relate to what the session has
   already worked on are offered. The others are listed as held back, as better started in a
   fresh session.
4. **Waits for your pick.** You get a numbered list with each card's title, link and rough size.
   Nothing is started until you choose, and the check is run again before each new card.
5. **Keeps the board up to date.** A card moves to the board's Doing list when work on it starts.
   When work stops, Claude comments on the card with the branch or pull request, and, if the card
   isn't finished, what is done, what remains and what the next session needs to know. When a
   card is finished, Claude tries the work itself and then moves the card without asking: to Done
   when it tried it and it works, to Testing when it couldn't try it, or part of it, with a comment
   on what is left to test by hand. When only part of a card is finished, the card shows it:
   Claude marks the finished tasks in the description where the description lists them, and
   otherwise says it in the comment. Apart from that it doesn't edit cards, and it doesn't
   archive or otherwise move them.

## What it needs

- **The Trello connector**, so Claude can read and move cards. If your global rules say who makes
  the Trello calls and how much of a card may appear in the chat (mine send the calls to a helper
  agent), the skill follows them; without such a rule the session makes the calls itself.
- **A rule that says which board belongs to a repo.** The skill doesn't hold that rule itself. It
  expects to find it in your global instructions for Claude. Mine is in
  [`global-rules/rules.md`](../global-rules/rules.md): the board whose name is the same as or
  similar to the repo's name.
- **A board with a To Do list**, and ideally a Doing list (any name like "In Progress" works) and
  the labels Claude and Manual. Without a Doing list, Claude comments on the card that a session
  has started it.
- **`bash` and `jq`**, for the context check.

## The context check

`context-check.sh` reads the session's own transcript under `~/.claude/projects` and prints three
lines, for example:

    compacted=no markers=0 names_like_compact=none
    context_tokens=42429 limit=200000 auto_compact_threshold=400000
    mode=all

`mode=all` means the session is fresh and any card can be offered. `mode=related-only` means the
session has been compacted or holds more tokens than the limit. The limit is 200,000 tokens, or
half the session's auto-compact threshold if that is lower. Set `TODO_CONTEXT_LIMIT` to use
another number in place of the 200,000. If the script can't find or read the transcript it prints
`status=unknown` with the reason, and the skill then goes by how long the session has been.

## Installing

The whole `todo` folder is the skill: keep `SKILL.md` and `context-check.sh` together. The
repository's main [`README.md`](../README.md) says where to put it.
