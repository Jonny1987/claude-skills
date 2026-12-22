# backlog-review: a Claude Code skill

Two people who run a product together go through their Trello backlog separately, then talk only
about the points they disagree on. Claude does the paperwork: it turns the backlog cards into a
form, compares the two sets of answers, builds a second, short form holding only the differences,
and at the end rewrites the cards and moves them to the right lists.

A review takes three runs of the skill, usually spread over a few days. Each run does one stage
and stops:

| Stage | You type                                                    | Claude does                                                                   | Then you                                              |
| ----- | ----------------------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------- |
| 1     | `/backlog-review`                                           | Reads every Backlog card and builds the **answers form** in Tally             | Each answer it on your own, through your own link     |
| 2     | `/backlog-review compare`                                   | Compares the two sets of answers and builds the **decisions form**            | Sit down together and fill in the decisions form once |
| 3     | `/backlog-review apply`                                     | Shows a plan for every card, and after you approve it, updates and moves them | Start building what is now in To do                   |

## What you need

- **The Trello and Tally connectors**, both connected in Claude. The cards live in Trello and
  the forms are made in [Tally](https://tally.so), a form builder with a free plan. If either
  connector is missing, the skill says which and stops.
- **A Trello board with a backlog.** The skill looks for three lists by name, ignoring capitals
  and spaces:

  | List        | Names it recognises            | What it holds                                      |
  | ----------- | ------------------------------ | -------------------------------------------------- |
  | Backlog     | Backlog                        | Not decided yet. Every card here is in the review. |
  | To do later | Todo later, To do later, Later | Decided, not being built yet.                      |
  | To do       | To do, Todo                    | Decided, being built now.                          |

  If the board has no backlog or to-do list, Claude asks which list plays that part. If it has no
  to-do-later list, creating one called "Todo later" becomes part of the plan you approve in
  Stage 3.

- **Two people.** The whole method rests on two people answering separately and then comparing,
  so it is for exactly two.

The skill was written for Claude Fable 5.2 at high effort. On another model or a lower effort it
tells you in one line and asks whether to carry on.

## The two people, and how their names are remembered

Each person gets their own link to the answers form. The link carries their name
(`...?who=Sam`), so nobody types a name and Claude can tell the two sets of answers apart.

**The first time you review a board, Claude asks who the two people are.** First names are
enough. After that it doesn't ask again for that board: at the next review it says in one line
whose names it is using ("The links will be for Sam and Priya, as at the last Acme app review")
and carries on.

**The names belong to one Trello board, and are never carried over to another.** A different
board is a different project, which may be run by different people. So a board that hasn't been
reviewed before always gets the question, however recently you reviewed another one.

### Where the names are kept

A skill can't save anything itself. It is a set of instructions, with no storage of its own.
Claude can write a file while it works, but that only lasts on your own computer: a cloud session
(claude.ai/code) starts on a clean machine every time, so a file from the last run is gone.

So the names are kept somewhere that is there in every session: **in Tally, on the answers form
itself.** Page 1 of each answers form has a "Your name" question whose two options are the two
names. You never see that question when you open your own link, because the link already carries
your name; it only appears for someone who opens the form without one. At the next review Claude
opens the newest earlier form for the same board and reads the names off that question. Building
the new form with the same two options is what saves them again.

What ties a form to its board is a link: the board's name on page 1 of the form is a link to the
board in Trello. Claude matches on that link, not on the name, so renaming a board doesn't lose
its names and two boards with similar names can't be mixed up.

This means:

- **It works everywhere**: on your computer, in a cloud session, in whichever project you run it.
  The names follow your Tally account, not a machine.
- **Each board has its own names.** A review of a board uses the names from that board's last
  review and from nowhere else. Names from another board's review are never used or suggested.
- **A repository gets the names of its own board.** In a repository, Claude uses the Trello board
  with the same name as the repository (see "Which board"), so running the skill in another
  project picks up that project's board, and with it that project's names, or asks if it has none
  yet.
- **To use different people**, name them when you start: "/backlog-review with Sam and Alex".
  Those names go on the new form, so they are the saved ones for that board from then on.
- **To see or change what is saved** before a form goes out, open the form in Tally and look at
  "Your name" on page 1. Claude also states the two names in its Stage 1 report, before anything
  is published.
- **If you delete the old forms**, the names go with them and Claude asks again.
- **Forms made by an older copy of this skill** have a "Your name" box you type into, with no
  options, and no link to the board. Such a form counts for the board named in its title, if the
  name matches exactly. Claude takes the names from the answers already submitted to it, and asks
  only if it can't find two.

## Which board

- If you name a board ("/backlog-review Acme app"), that one.
- In Stages 2 and 3, the board the review form links to.
- In a repository, the board with the same name as the repository (capitals, spaces and hyphens
  don't matter). A board that is only similar in name doesn't count: Claude asks.
- Otherwise Claude looks at your boards. If exactly one has a backlog list, it uses it. If
  several do, it asks. It never guesses between boards.

Whichever way it found the board, Claude says which one it is using before it does anything
else, so you can stop it if it is the wrong one.

## The project's stage

For every card, Claude recommends whether to build it now or later, and the right answer depends
on where the project is. So in Stage 1 it asks, in one line, whether the product is still
building its first version (MVP) or has launched. If there was an earlier review, it tells you
what the stage was then and asks whether that still holds.

- **Before launch** it recommends "Now (part of the MVP)" when the launch would be worse without
  the card: every visitor meets it, it protects people, it tests something already built, or it
  is cheaper to change before people are used to the product. It recommends "Later (after the
  MVP)" when the card needs real users before anyone can judge it, only matters once the site is
  busy, or depends on something not built yet.
- **After launch** it judges from what has been built since the last review and from what you
  tell it people are doing or asking for.

These recommendations are written fresh at every review. They are Claude's own, not the card's,
and you can change any of them before the form is published.

## Stage 1: the answers form

Claude first checks the cards that were already decided (the To do and To do later lists). If one
has been edited since and now has an open decision in it, it tells you and asks whether to move
it back to Backlog. Then it reads every Backlog card in full and builds a draft form in Tally,
titled `<Board name> backlog decisions (<date>)`.

**How the form is laid out**

- Page 1 says which board this is, as a link to the board in Trello, and how many cards and
  topics the form covers.
- The cards are grouped into topics of two to five cards, one page per topic. A card whose answer
  changes the wording of others comes first.
- The last page is a thank-you page.
- The progress bar and "save and continue later" are switched on.

**What each card looks like**

- A heading with the card's number and title, and a link to the card in Trello.
- A summary in plain words, as bullets: **In short** (what happens today, or what is wanted),
  **Why it matters** (the consequence for people), and where they apply **To weigh** (a risk the
  card raises) and the card's options. No file names or code.
- **Decided so far**, for anything the card says is already settled. These get no question.
- **One numbered proposal for each open point** (45.1, 45.2 for card 45). A proposal is a
  statement of the outcome, such as "The chat stays open for one day after the end", so that
  Agree means it happens. The answers are **Agree**, **Disagree** and **Not sure**.
  - Disagree opens a box: "Why, and what would you do instead?"
  - Not sure means "I can't say yet, let's talk about it". It asks for no reason.
- **Where the proposals come from:** the card's own suggestion. Where a card suggests nothing,
  Claude picks one side so there is something to answer, and lists those for you in its report.
  Where a point is a choice and the card gives a recommendation and a reason, they are shown
  under the question. Claude doesn't invent a recommendation on the form: it lists the gaps and
  offers to draft the missing ones for you to approve.
- **Follow-up questions** stay hidden until they matter. A point that only makes sense if an
  earlier proposal goes ahead (the details of an option, say) appears only once you agree with
  that proposal.
- **Open questions**, with a box to type in, where no proposal makes sense ("Who runs the test,
  and when?").
- **A choice between options**, with one button per option and Not sure, where a card lists
  options and recommends none.
- Last on every card, the **timing question**: "When do we implement this card?" with Now, Later
  and Not sure, and Claude's recommendation and reason under it.

**How the questions are worded**

- **Every question makes sense read on its own.** A follow-up can appear far from its card's
  summary, so it says in full what it is about. It never points back with a bare letter or a
  private label ("A is built", "the short line"): it says "Option A" and what that does, or names
  the thing again.
- **It says what a thing is, not a shorthand for it:** "one short sentence that always begins
  with the same words, for example “A coworking session for …”", not "one short line with a
  fixed start".
- **Words that appear on screen are in quotes, with what kind of thing they name:** the “Host a
  session” popup, the “Replace the link” button, the “Find a session” page. Claude takes the kind
  of thing from the card. Where the card doesn't say, it quotes the name alone and lists it in
  its report, so you can say what it is.
- A number or a time says what it is measured from ("three hours after the start").

**Cards about an open security weakness** (ones that say they are kept out of the repository) get
only their number, title and the timing question. The weakness itself is never described outside
Trello.

**Then Claude stops and reports**: the link to edit the draft, the two names, the counts, the
proposals where it picked a side, the follow-ups and what each depends on, the choices with no
recommendation, the timing it recommended for each card, the security cards, and any on-screen
names it couldn't say the kind of. You can change anything. When you say publish, it publishes
and gives two links, one per person. Open one first and check that page 1 doesn't ask for a name.

The form itself carries no instructions, so tell the other person one thing: follow-up questions
only appear once you agree with the proposal they build on.

## Stage 2: comparing, and the decisions form

When both of you have sent your answers, Claude fetches them and sorts every point:

- **Settled:** you both agreed, or both chose the same timing or the same option. Two Not sures
  don't count as settled.
- **To discuss:** everything else, including both disagreeing, and any point where either of you
  chose Not sure.
- **Open questions** are always shown side by side, and count as settled only if the answers
  plainly match.
- **Follow-ups** that one of you never saw, because you disagreed with the proposal they depend
  on, wait until that proposal is decided.

If only one of you has answered, it says who is missing and stops. It tells you the counts and
the points to discuss, then builds a second draft form, titled
`<answers form title>: what we decided`, holding only what isn't settled:

- The settled proposals are listed at the top as text, with nothing to answer.
- Each point to discuss shows the proposal, then what each of you answered and why, then "What
  did you decide?" The buttons state the real outcomes: the proposal as written, its opposite in
  plain words, and "Something else" with a box to describe it.
- Each open question shows both answers and a box for the final answer.
- Each timing difference shows both answers and the Now and Later buttons.
- A waiting follow-up sits straight after the point it depends on, and appears only if you decide
  that point goes ahead as proposed.

Again Claude reports and publishes only when you say so. The two of you fill this form in once,
together.

## Stage 3: updating the cards

Claude fetches the decisions and combines them with the points that were already settled, so
every proposal has an outcome. **Before it changes anything in Trello it shows you the plan** for
each card: the decisions, what will change in the card's text, and where the card will go. It
waits for your approval.

Rewriting a card:

- It adds a **Decided (date)** section that states each outcome in a sentence, in place of the
  card's open decisions and any options list that is now settled.
- It adjusts any suggested fix or size estimate on the card to match what was decided.
- It keeps everything else, in the card's own voice and headings.
- If points are still open, a "To decide" section keeps only those.

Where a card goes:

| Outcome                                                      | Where it goes                                                                              |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Timing Now, nothing left open                                | To do                                                                                      |
| Timing Later, nothing left open                              | To do later                                                                                |
| Points still open                                            | Stays in Backlog                                                                           |
| Decided not to do it                                         | Archived, with a comment giving the reason                                                 |
| Says to split into build cards, or parts can ship separately | New cards in the right list, linked from the old one, which is archived if nothing remains |

## What it never does without you saying so

- Publish a form.
- Rewrite, move or archive a card.
- Delete old forms or answers.
- Invent a decision: every outcome comes from a card, from a submitted answer, or from you in the
  chat.
- Copy the details of an open security weakness anywhere outside Trello.

## Installing

The whole `backlog-review` folder is the skill: keep `SKILL.md` and the three stage files
(`stage-1.md`, `stage-2.md`, `stage-3.md`) together. `SKILL.md` holds what applies to every run,
and each run reads only the file for the stage it is doing. Put the folder where Claude Code looks
for skills:

- **For all your projects, on your computer:** in your personal skills folder, so that this file
  is at `~/.claude/skills/backlog-review/README.md`.
- **For one project, shared with everyone who works on it:** in that repo, at
  `.claude/skills/backlog-review/`, and commit it.
- **For cloud sessions (claude.ai/code):** those don't see your computer's personal folder. Either
  use the per-project option above, or save the skill to your account as a plugin. A plain skill
  upload does not work for this skill: its `SKILL.md` carries the setting
  `disable-model-invocation`, and claude.ai refuses an uploaded skill that has it. In a session
  on this repository, ask Claude: "Build the backlog-review plugin and send me the file." Claude runs
  `python3 build-plugin.py backlog-review` and sends you `backlog-review.plugin`; press **Save plugin** on it.

The skill starts only when you type `/backlog-review`. Claude cannot start it by itself, because
it publishes forms and rewrites, moves and archives cards.

If you already have an older copy saved, save this one in its place. A review that is already
under way carries on: see "Forms made by an older copy" above.

## Using it

    /backlog-review

starts a review of your board. To name the board or the people:

    /backlog-review Acme app, with Sam and Priya

Then, when both of you have answered:

    /backlog-review compare

and when you have filled in the decisions together:

    /backlog-review apply

If you aren't sure where a review stands, ask: Claude looks at the review forms in Tally and how
many answers each has, and tells you which stage is next.
