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
2. **Explains them and asks.** You get a numbered list and answer with, for example, "1 and 3",
   "all" or "none". You can ask about an issue first. A question, or no answer, is not a yes.
3. **Finds the board.** It looks for the Trello board named like the repo. If one board clearly
   matches, it tells you which before creating anything. If several could match, or none, it
   shows the candidates and asks. It never creates a board unless asked.
4. **Creates the cards.** One card per chosen issue, written so it makes sense to someone who
   never saw the conversation: where the problem is, what is wrong, why it matters, the suggested
   change, and the repo and branch. Before each card it searches the board for an open card about
   the same issue, and skips it if there is one.
5. **Reports.** The cards created, with links and where they went, and anything skipped as a
   duplicate.

If you give arguments with the command, they are a filter or one specific issue, and the full
sweep is skipped.

## With my global rules

The skill works on its own. My rules in [`global-rules/rules.md`](../global-rules/rules.md) change
three things when both are loaded, and where the two disagree the rules win:

- Claude suggests a list (To Do or Backlog) and a label (Claude or Manual) for every issue, and
  attaches the label to the card.
- In the chat each issue is explained in two or three plain sentences. The full description goes
  on the card only.
- In the chat a card is shown as its name and link, nothing more.

## What it needs

The Trello connector, and a Trello board whose name is the same as or similar to the repo's.

## Installing

The `later` folder is the skill. The repository's main [`README.md`](../README.md) says where to
put it.
