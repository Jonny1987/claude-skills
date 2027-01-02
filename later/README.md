# later: a Claude Code skill

Type `/later`, usually at the end of a session, and Claude goes back through the conversation for
problems that were noticed but not fixed, explains each one, and asks which should become Trello
cards. Nothing is created in Trello until you have chosen.

## What it does

1. **Collects the candidates.** Bugs, code smells, missing or flaky tests, TODOs, risky
   workarounds, outdated dependencies and anything described as worth doing later, including
   issues Claude raised that you never said yes or no to. It leaves out what was fixed in the
   session, what already became a card, and what you said you don't want. Where it is cheap,
   it checks the issue against the current code again and drops it if it no longer holds.
2. **Explains them and asks.** You get a numbered list, each issue with the list and the label
   Claude suggests for it and why, and answer with, for example, "1 and 3", "all" or "none". You
   can ask about an issue first, or change a list or label. A question, or no answer, is not a
   yes.
3. **Creates the cards.** It finds the Trello board that belongs to the repo and tells you which
   before creating anything, checks the board for an open card about the same issue and skips
   the issue if there is one, then creates one card per chosen issue. It never creates a board
   or a list unless asked.
4. **Reports.** The cards created, with links and where they went, and anything skipped as a
   duplicate.

If you give arguments with the command, they are a filter or one specific issue, and the full
sweep is skipped.

## What it takes from your global rules

The skill finds the issues and runs the round of questions. It does not say how an issue is
explained or how it becomes a card: it takes that from your global instructions for Claude, which
are the same rules Claude follows when it flags an issue in the middle of a session. That way a
card comes out the same whether it was filed on the spot or by `/later`, and there is one place
to change how it is done.

Mine are in [`global-rules/rules.md`](../global-rules/rules.md), under "Issues outside the current
task" and "Trello cards stay out of the chat". They say:

- how an issue is explained in the chat (two or three plain sentences; the full description goes
  on the card only);
- which board belongs to a repo (the one named like it);
- which list (To Do or Backlog) and which label (Claude or Manual) to suggest, and why;
- what a card's title and description must hold, and in what order (short, plain words, the reason first);
- to check for an existing card first;
- that Trello calls go to a helper agent and a card appears in the chat as its name and link.

Where your rules leave one of these out, Claude asks you once and uses the answer for the rest of
the session.

## What it needs

The Trello connector, a Trello board for the repo, and global rules that cover the points above.

## Installing

The `later` folder is the skill. The repository's main [`README.md`](../README.md) says where to
put it.
