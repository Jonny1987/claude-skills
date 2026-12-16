---
name: "backlog-review"
description: "Runs the two-person Trello backlog review: builds the Tally answers form, compares both sets of answers, builds the decisions form, then updates and moves the cards. Use for /backlog-review."
---

# Backlog review

A review of a Trello board's backlog by two people who answer separately, then settle only what they disagree on. It runs in three stages across several days, so each run of this skill does one stage and stops.

It needs the Trello connector and the Tally connector. If either is missing, say which and stop.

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

## Model check

This skill works best on Fable 5.2 at high effort. Effort may be shown to you as a number instead of a word: the app's High setting appears as 30. Treat an effort of 30 or above, or a label of high or above, as meeting the requirement. Check what you are running on before any other work:

- **Fable 5.2 at an effort of 30 or above:** say nothing about the model and start.
- **A different model, or an effort below 30:** say so in one line, for example "This skill works best on Fable 5.2 at high effort; you're currently on Sonnet 5.5." Then ask whether to continue or wait while the user switches.
- **Fable 5.2, but you can't see the effort setting:** say in one short line that high effort is recommended and you can't see the current setting, then start without waiting.
- **You can't tell your model at all:** say so in one line and ask whether to continue.

## Stage 1: build the answers form

1. **Safety check.** Read the cards in the board's to-do and to-do-later lists. If one was edited after the date in its "Decided" section and now has an open decision in its text, tell the user and ask whether to move it back to Backlog.
2. **Read every Backlog card in full.** The list call returns a lot of text; save it and read it from the file rather than skimming a preview. If the Backlog is empty, say so and stop.
3. **Group the cards into topics** of two to five cards (by feature or area of the product). Put any card whose answer changes the wording of others first.
4. **Write each card's block:**
   - A summary as bullets, one point per bullet, in plain words. No file names, function names or code. Use headed sections: "In short" (what happens today, or what is wanted), then "Why it matters". Add "To weigh" for a risk the card raises, and a list of the card's options where it has them.
   - Every card gets "Why it matters": why the change should happen. It states the consequence for people, not only the fact: "Others often stay, so the session shows as ended while it is still going and nobody else joins", not "Others often stay". Keep it to one or two bullets.
   - "Decided so far (date):" for anything the card says is already decided. These are not up for debate and get no question. Use exactly this heading, not "Settled" or "Decided": it has to read as part of the card being decided, with the rest still open.
   - One numbered proposal per open point, numbered `<card number>.<n>` (45.1, 45.2). Write it as a statement of the outcome, so that Agree means it happens: "The chat stays open for one day after the end."
   - Use the card's own suggestion or recommendation as the proposal. Where the card suggests nothing, pick one side so there is something to answer, and keep a list of these to show the user.
   - A proposal taken from the card is itself the recommendation, so it gets no "Recommended" line. Where the card gives a reason for that particular point, add a line "Why: ..." under it.
   - A question that asks for a choice (several options, or whether to do something at all) gets two lines under it, taken from the card: "Recommended: ..." and "Why: ...". If the card recommends nothing for that point, or recommends without a reason, do not write one yourself on the form: list the point in the report, and offer to draft the missing recommendations for the cards (with the user's approval) before the form is published.
   - A typed open question, numbered the same way and starting "Open question:", only where no proposal makes sense ("Who runs the test, and when?").
   - Where a card lists options and recommends none, one question with the options as buttons, ending with a Not sure button.
   - Not sure means the person can't say yet and wants to talk it through. It asks for no reason, and it does not count as Agree: follow-ups stay hidden. The timing question has it too.
   - Do not write a proposal that only asks when to build the card. The timing question covers that.
   - One decision per question. A proposal must not state a detail that another question on the same card asks about: leave the detail out of the proposal, and out of "Decided so far" too. If a card lists something as agreed and also as still to confirm (a number, say), treat it as open.
   - Note which points are follow-ups. A point is a follow-up when it only matters if an earlier proposal goes ahead: a detail of an option, a "points to settle if this is chosen" list, the numbers for a part that may not be built. Record the proposal or proposals it depends on. Word it as if they went ahead, without "If X is built".
   - Split a proposal that mixes parts with different dependencies. One list of numbers for options A and B becomes one proposal for A's numbers and one for B's.
   - Before building, read each card's questions in order as someone who disagrees with the first proposal, then with the next. Any later question that no longer makes sense, or that they would already have answered in the Disagree box, is a follow-up you missed.
   - Last, the timing question: "#<card number> When do we implement this card?" with Now, Later and Not sure. Say "implement", not "work on". Every card gets it, including cards with nothing else to decide.
   - Under the timing question, two lines: "Recommended: ..." and "Why: ...". This recommendation is yours, written fresh at every review and not taken from the card, because the right time changes as the project moves on. Base it on the project's stage:
     - Before launch: write "Now (part of the MVP)" or "Later (after the MVP)". Recommend Now when the launch would be worse without it: every visitor or session meets it, it protects people, it tests something already built, or it is cheaper to change before people have got used to the product. Recommend Later when it needs real users before anyone can judge it, only matters once the site is busy, or depends on something not built yet.
     - After launch there are no fixed stages. Judge from what has been built since the last review and from what the user says people are doing or asking for, and write plain "Now" or "Later". If you can't tell, recommend Later and say what you would need to know.
     - Keep the reason to one or two sentences about this card. For a security weakness card, give a reason that does not describe the weakness.
5. **Cards about an open security weakness** (the card says it is kept out of the repository): put only the card number, its title and the timing question on the form. Do not describe the weakness. Tell the user which cards were handled this way.
6. **Build the form in Tally** as a draft titled `<Board name> backlog decisions (<today's date>)`. Read Tally's reference docs for blocks, ledger, logic and text first. Then, in one `create_blocks` call:
   - Page 1: one line that names the board and says how many cards and topics the form covers, with the board's name as a link to the board in Trello (`<a href>`). This link is what ties the form, and the names saved on it, to the board. Then a HIDDEN_FIELDS block with one field named `who`, and a "Your name" question with the two people's names as its two options (MULTIPLE_CHOICE_OPTION), which step 7 hides whenever the link carries a name. These options are also where the names are saved for the next review, so write them exactly as the links will carry them. Nothing else: no "how to answer" instructions and nothing about how the review works (answering separately, comparing answers, proposals being starting points). The questions explain themselves, and the user briefs the other person.
   - One page per topic, named for the topic.
   - Per card: a HEADING_2 `#<number> <card title>`, then a TEXT block with the summary and a link to the Trello card. Use only `<b>`, `<br>` and `<a href>`; no Markdown. Tally has no list style, so write each bullet as a line starting with "• " and separate lines with `<br>`.
   - Per proposal: a TITLE with the number and a short statement, a TEXT block under the title holding any detail as bullets and the "Recommended" and "Why" lines where they apply, options Agree, Disagree and Not sure, then a second question `<number> Why, and what would you do instead?` with a TEXTAREA.
   - A thank-you page.
7. **Add the logic.** For every proposal: when its answer is Disagree, SHOW its reason question. Leave the reason required. The ledger is large, so build the rules from the saved ledger with a script, matching each proposal to its reason question by number. Then, for every follow-up: SHOW it only when each proposal it depends on is answered Agree, and put the same conditions into its own reason rule (what it depends on is Agree AND the follow-up is Disagree), so a reason box can never appear for a question that is hidden. Add one more rule: when the hidden field `who` IS EMPTY, SHOW the "Your name" question, so the name question appears only for someone who opens the form without their own link. Check that the number of saved rules equals the number of proposals plus the number of follow-ups plus one, and that the only hidden questions are reason questions, follow-ups and "Your name".
8. **Settings:** turn on the progress bar and save-for-later.
9. **Stop and report.** Give the edit link, the two names the links will carry, the count of cards, proposals and open questions, the proposals where you picked a side, the follow-ups with what each depends on, the choices for which the card gives no recommendation or no reason, the timing you recommended for each card (so the user can change any before publishing), and the weakness cards. Remind the user to tell the other person that follow-up questions only appear once they agree with the proposal they build on, since the form does not say so. Ask whether to publish. Publish only when the user says so, then give two links, one per person: the public link with `?who=` and the person's name on the end (`https://tally.so/r/<form id>?who=Sam` and `https://tally.so/r/<form id>?who=Priya`). Ask the user to open one of the links first and check that page 1 shows no name question.

## Stage 2: compare, then build the decisions form

1. Fetch the submissions of the answers form. Expect two completed ones, one for each of the two saved names, told apart by the hidden field `who` (or by "Your name", for an answer sent from a link without a name). With fewer, say who is missing and stop. With more, ask which two to use.
2. Sort every point:
   - **Settled:** both chose Agree, or both gave the same timing or the same option (never when that shared answer is Not sure).
   - **To discuss:** anything else, including both choosing Disagree, and any point where either person chose Not sure. On the decisions form show that answer as "Not sure", with no reason.
   - **Open questions:** always shown side by side; settled only if the answers plainly match.
   - **Follow-ups:** a follow-up that one or both people were not shown, because they disagreed with the proposal it depends on, is neither settled nor to discuss yet. Hold it until that proposal is decided. A follow-up both people were shown is sorted like any other point.
3. Tell the user the counts and list the points to discuss, grouped by card.
4. Build a second draft form titled `<answers form title>: what we decided`, containing only what is not settled:
   - The intro lists the settled proposals as text, with no questions.
   - Per point to discuss: a TEXT block with the proposal, then each person's answer and reason. Then `<number> What did you decide?` with buttons that state the real outcomes. The first is the proposal as written. The second is its opposite in plain words ("New cards do NOT need a size..."). Never use "Accept" or "Reject". Where there is no clean opposite, list the realistic outcomes as separate buttons. Always end with "Something else", which shows a required box `<number> Describe what you decided`.
   - Per open question: both answers, then `<number> Final answer` with a TEXTAREA.
   - Per timing difference: both answers, then the same Now and Later buttons.
   - Per held follow-up: place it straight after the point it depends on, with whatever answers exist, and SHOW it only when that point's "What did you decide?" is answered with the proposal as written.
5. Report and ask whether to publish, as in Stage 1.

## Stage 3: update and move the cards

1. Fetch the single submission of the decisions form. Combine it with the settled points from Stage 2 so every proposal has an outcome. A follow-up whose parent proposal was decided against has no outcome: leave it out of the card's Decided section.
2. **Plan the change to each card, and show the plan before changing anything in Trello.** For each card give: the decisions, what will change in its text, and where it will go. Wait for the user's approval.
3. Rewriting a card:
   - Add a **Decided (<date>)** section listing each outcome in a sentence. It replaces the card's open-decisions section and any options list that is now settled. If the card has no such section, put it at the top of the description.
   - Adjust any suggested fix or size estimate on the card so it matches what was decided.
   - Keep everything else, and keep the card's existing voice and headings. A description holds at most 16,384 characters.
   - If points are still open, keep a "To decide" section holding only those.
4. Where the card goes:
   - Timing Now, nothing left open: the to-do list.
   - Timing Later, nothing left open: the to-do-later list.
   - Points still open: stays in the backlog list.
   - Decided not to do it: add a comment with the reason, then archive.
   - A card that says to split into build cards once decided, or whose parts can ship separately: create the new cards in the right list, link them from the old card, and archive the old one if nothing remains.
5. After approval, make the changes and report what moved where.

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