---
name: "backlog-review"
description: "Runs the two-person Trello backlog review: builds the Tally answers form, compares both sets of answers, builds the decisions form, then updates and moves the cards. Use for /backlog-review."
disable-model-invocation: true
---

# Backlog review

A review of a Trello board's backlog by two people who answer separately, then settle only what they disagree on. It runs in three stages across several days, so each run of this skill does one stage and stops.

It needs the Trello connector and the Tally connector. If either is missing, say which and stop.

## Rules that hold throughout

- Write for two founders, not for developers: plain words, short sentences.
- **Every question makes sense read on its own.** A follow-up can appear far from its card's summary, so its title says in full what it is about. Never point back with a bare letter or a private label ("A is built", "B's numbers", "the short line"): write "Option A" and say what it does, or name the thing again.
- **Say what a thing is, not a shorthand for it.** Write "one short sentence that always begins with the same words, for example “A coworking session for …”", not "one short line with a fixed start". If you need a term for something, explain it with an example the first time and use the same term every time after.
- **Put words that appear on screen in quotes, and say what kind of thing they name:** the “Host a session” popup, the “What's the plan?” box, the “Replace the link” button, the “Find a session” page. This covers the names of buttons, boxes, pages, popups, settings and tabs, and any wording proposed for the screen. Use quotes for these, never bold: bold is for the form's own headings and labels such as "In short" and "Why:". Take the kind of thing from the card. If the card does not say, quote the name alone, and list those names in the Stage 1 report so the user can say what each one is.
- Say what a number or a time is measured from ("three hours after the start") and who does what ("the host types directions").
- Before building either form, read every question title alone, without its summary. Rewrite any that someone who skipped the summary could not answer.
- Never invent a decision. An outcome comes from the card, from a submission, or from the user in chat.
- Do not publish a form, rewrite a card, move a card or archive a card without the user saying so in that run.
- Do not delete old forms or submissions unless asked.
- A form holds only what someone needs in order to answer: the cards, the proposals and the questions. Do not add instructions on how to fill it in, explanations of the review process, or notes about what happens afterwards, on any page of either form.
- Do not copy the details of an open security weakness anywhere outside Trello.

## The two people

Two people do the review. Each gets their own link to the answers form, which carries their name, so nobody types a name. The names are not fixed, and they belong to one Trello board: a different board is a different project, which may be run by different people. So find the board first (see "The board"), then find the names in this order, taking the first that applies:

1. Names the user gives in this run (`/backlog-review with Sam and Priya`). They replace any saved names for this board.
2. In Stage 2 or 3: the names saved on this review's own answers form.
3. In Stage 1: the names saved on the newest earlier answers form that belongs to this board. Say in one line which names you are using and for which board ("The links will be for Sam and Priya, as at the last Acme app review") and carry on without waiting for a reply.
4. Otherwise ask: "Who are the two people answering for <board name>? Give me the name of each as it should appear in their link." First names are enough. Wait for the answer.

Never take names from a form that belongs to another board, however recent it is, and do not suggest them either. A board with no earlier answers form of its own always gets the question in step 4.

**Which forms belong to a board.** Page 1 of an answers form links to its Trello board. A form belongs to this board when that link is this board's: compare the part of the URL after `/b/` (`https://trello.com/b/<this part>/...`), which stays the same when the board is renamed. A form made before the link was added has no board link: it belongs to the board named in its title, and only when that name matches this board's name exactly, ignoring capitals.

Stage 1 needs the names before it builds the form. If you have to ask for the names and for the project's stage, ask both in one message.

**Where the names are saved.** A skill has no storage of its own, and a file written during one session may be gone in the next (cloud sessions start from a clean machine). So the names are kept in Tally, on the answers form itself: the "Your name" question on page 1 has the two names as its options. To read the saved names for a board, load the newest answers form that belongs to it and read the options of "Your name". Nothing else needs saving: building a new answers form with the names as options is what saves them for the next review.

A form made before names were saved this way has a typed "Your name" box with no options. For such a form, take the names from the `who` values of its submissions (and from any "Your name" answers). If that gives fewer than two names, ask the user for the missing ones.

Use the two names in the links (`?who=Sam`, `?who=Priya`) and wherever a form or report names a person. Write each name exactly as saved, with the same spelling and capitals, because Stage 2 matches submissions on it. In a link, write a space in a name as `%20`.

## The project's stage

The timing recommendations in Stage 1 depend on the stage the project is in, so know it before you start. If the user has not said it in this run, ask in one line: "Is <board name> still building its MVP, or has it launched?"

If the board has an earlier answers form (the one you load for the names), its timing recommendations show the stage at that review: "Now (part of the MVP)" or "Later (after the MVP)" means the project had not launched then. Put that in the question: "At the last review (<date>), <board name> was still building its MVP. Is that still so?" Still ask, because the stage changes between reviews.

## The board

The skill works on any Trello board. Find the board this way:

1. If the user names a board in the command or message (`/backlog-review Acme app`), use it.
2. In Stage 2 or 3, use the board the review form links to on page 1 (for a form made before the link was added, the board named in its title).
3. If the session is in a repository, look for the board that goes with it: the one whose name is the same as the repository's name, ignoring capitals, spaces and hyphens. If exactly one board matches, use it and say which ("Using the Acme app board, which matches this repository"). A board that is only similar in name is not a match: ask.
4. Otherwise list the user's boards and their lists. If exactly one board has a backlog list, use it and say which. If several do, ask the user to pick. Never guess between boards.

Say which board you are using before anything else in the run, so a wrong board is caught before its names or cards are used.

A board needs three lists. Match them by name, ignoring capitals and spaces:

| Role | Typical names | Meaning |
| --- | --- | --- |
| Backlog | Backlog | Not decided yet. Every card here is in the review. |
| To do later | Todo later, To do later, Later | Decided, not being built yet. |
| To do | To do, Todo | Decided, being built now. |

If the board has no backlog or to-do list, ask the user which list plays that role. If it has no to-do-later list, include creating one named "Todo later", placed between the backlog and to-do lists, in the Stage 3 plan.

A card's number is the number in its Trello URL (`/c/<id>/<number>-...`). Cards differ from board to board. Some have headed sections such as **To decide** and **Suggested fix**; others are a title and a line or two. Work from whatever the card says, and treat a card with no stated open points as having only the timing question.

## Which stage to run

- `/backlog-review` with nothing else, or "start a review": Stage 1.
- "We've both filled it in", or `compare`: Stage 2.
- "We've filled in the decisions", or `apply`: Stage 3.

If unsure, list the Tally forms. Review forms are titled `<Board name> backlog decisions (<date>)` and `<Board name> backlog decisions (<date>): what we decided`. If forms for several boards are in progress, ask which board unless the user named it. The newest one and its submission count show where the review stands. Say which stage you are running in one line before starting.

Each stage's steps are in a file of their own beside this one, in the folder `${CLAUDE_SKILL_DIR}`. A run does one stage, so read the file for that stage, all of it, before you start, and leave the other two unread:

- Stage 1, build the answers form: `stage-1.md`
- Stage 2, compare, then build the decisions form: `stage-2.md`
- Stage 3, update and move the cards: `stage-3.md`

Everything in this file applies to all three stages. If this conversation is summarised partway through a stage, read that stage's file again before you go on: a summary does not keep it.

## Model check

This skill works best on Fable 5.2 at high effort. Effort may be shown to you as a number instead of a word: the app's High setting appears as 30. Treat an effort of 30 or above, or a label of high or above, as meeting the requirement. Check what you are running on before any other work:

- **Fable 5.2 at an effort of 30 or above:** say nothing about the model and start.
- **A different model, or an effort below 30:** say so in one line, for example "This skill works best on Fable 5.2 at high effort; you're currently on Sonnet 5.5." Then ask whether to continue or wait while the user switches.
- **Fable 5.2, but you can't see the effort setting:** say in one short line that high effort is recommended and you can't see the current setting, then start without waiting.
- **You can't tell your model at all:** say so in one line and ask whether to continue.
