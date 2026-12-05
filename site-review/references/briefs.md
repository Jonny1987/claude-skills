# Briefs for the agents

One brief per kind of agent. Copy the brief, fill in the parts in CAPITALS, and cut the lines
marked for a case that doesn't apply. Give full paths: an agent starts with nothing but its brief.

- `REPO` the project's folder.
- `SKILL` this skill's folder.
- `NOTES` the notes folder for this review, outside the repo.
- `CHANGE_RECORD` the change-record skill's folder: `REPO/.claude/skills/change-record` when
  recording, `NOTES/change-record` when not. `SCRIPTS` is `CHANGE_RECORD/scripts`.
- `START` the commit the review's branch was made at. `AFTER_SETUP` the commit the branch was at
  when the set-up agent finished.
- `LABEL` names an agent's files: `round-01`, `round-02` … for a round's tester and fixer;
  `code-review` for the fixer after the code review; `final-1`, `final-2` … for the testers of
  the final pass, `final` for their fixer, and `final-again` for the tester who checks that
  fixer's work. A second or third fixer in the same round adds a letter (`round-03b`,
  `final-b`). A reviewer of a sensitive change takes the label of the fixer whose work it
  reviews, so its file is `NOTES/round-03-security-review.md`.

Every brief ends by saying what to send back, and it is short on purpose. The detail goes in a
file under `NOTES`, where the next agent reads it. Don't ask for more to be sent back to you.

**One agent at a time.** They share one working folder, one test copy of the site and one set of
test data, so never have two running at once.

Contents: [survey](#survey) · [set-up](#set-up) · [tester](#tester) · [fixer](#fixer) ·
[reviewer of a sensitive change](#reviewer-of-a-sensitive-change) ·
[reviewer of the switch](#reviewer-of-the-switch) · [code reviewer](#code-reviewer) ·
[finisher](#finisher)

## Survey

Before any question is asked, so that the owner can choose what gets reviewed.

```text
You are surveying a website project before a review of it, so that its owner can choose which
parts get reviewed. You only read. Don't start the site, install anything, or change, add or
commit any file in the repo. This should take minutes: read enough to list what the site lets
people do, not to judge how well it does it.

Project: REPO, as it is checked out now.
Notes folder (outside the repo): NOTES

1. Read the project's README, any guide for the people who use or run the site, its own rules
   (CLAUDE.md, AGENTS.md), its pages or routes, and its navigation (menus, header, footer, the
   main page's links). Look for feature flags and settings that switch parts of it on or off.

2. Group what the site lets people do into areas, about five to twelve, named in words a
   visitor would use ("browsing tours", "booking", "your bookings", "account"), not after
   folders or code. Leave out pages that only the site's own team sees on its development copy
   (a What's changed page, a guide for the team): they are not part of what visitors do. Give
   them no area and no flows, and mention them in one line in what you send back.

3. Decide which areas are core: the few, usually two to four, without which the site would have
   no point. That is what the site exists for, and what a first-time visitor must do to get it.
   Being in the main navigation doesn't make an area core; most areas are there. Every other
   area is secondary.

4. Write NOTES/flows.md: every flow on the site, grouped by area. A flow is one thing a person
   comes to do, from where they start to what has happened when it worked. Under a heading for
   each area, give a line saying whether it is core or secondary and why, a line listing the
   area's pages by their addresses, and then one bullet per flow, with:
   - an id, unique in the file (B2 for the second flow of "Booking");
   - who does it, and what they do;
   - what "done" looks like: what has happened when it worked, as the person would see it.
     Describe the outcome, not the exact words on screen, which a later change may reword; quote
     words only as a pointer to where to look;
   - one person, or two people and who the second is;
   - if it plainly can't be walked on a local copy (it needs an email to arrive, a sign-in with
     another company's account, a payment, a key), a note saying which.
   For example:
   - B2. A customer asks to book a tour and the guide accepts. Done: the customer sees the
     booking confirmed and the guide sees them on the tour's list. Two people: a guide and a
     customer.

5. Note anything that looks hidden or unfinished: behind a flag, not linked from anywhere,
   placeholder content. Give its flows in their area like any other, marked "hidden" or
   "unfinished", and say how you can tell.

6. List the public pages, those a signed-out visitor can reach, at the end of NOTES/flows.md
   under "Public pages", each with its address and the area it belongs to.

Send back only, in at most 30 lines:
- what the site is for, in two or three sentences;
- the areas, one line each: its name, what it lets people do, how many flows it has, and core
  or secondary with a few words on why;
- the areas you recommend as the core, and why those;
- anything that looks hidden or unfinished, and how you can tell;
- in one line, any pages only the team sees that you left out;
- the public pages;
- the path of NOTES/flows.md.
```

## Set-up

```text
You are preparing a website project for a review in rounds. Later agents will test the site and
fix what they find; your job is to get everything they need working and to write down how to use
it. You make no improvements to the site yourself.

Project: REPO, on the branch BRANCH, which starts at commit START. Stay on this branch.
Notes folder (outside the repo): NOTES
The review: ROUNDS rounds in all (PEOPLE people using the site, and a round for each other kind),
covering KINDS.
The scope: NOTES/flows.md lists every flow on the site by area, each marked "in scope" or "left
out". The flows marked "in scope" are the ones this review covers; they are in the areas
AREAS IN THE SCOPE.
Results are recorded on a What's changed page: YES / NO

Do these in order.

1. Find out how the project works: what it is built with, how it is started locally and on
   which port, whether it has accounts and what kinds, where its data lives, and how it is
   type-checked, tested and built. Follow the project's own rules (CLAUDE.md, AGENTS.md).

2. Get before-and-after evidence working.
   [RECORDING, and REPO/.claude/skills/change-record/ exists]
   Read its SKILL.md and get the test copy running as its references/test-copy.md says. Find how
   the What's changed page is switched on. If it shows unless a build is told otherwise (it is
   left out only when a build says it is the live one), follow "An existing page that is on
   unless told otherwise" and the proof after it, in step 5 of
   SKILL/references/add-whats-changed.md. If you switch it round, update the start commands in
   its references/test-copy.md to match (the hidden copy, and the one with the page showing):
   the next part keeps that file as it is.
   If it has no scripts/measure-pair.mjs, it is an older copy. Bring it up to date from
   SKILL/whats-changed/change-record/ without losing what was set up for this project:
   - Keep the repo's references/test-copy.md, and its scripts/test-data.sh if it has one.
   - If the repo's copy has no config.mjs, the project's details are written inside its old
     scripts. Before replacing them, copy the bundled config.mjs in and fill it from them: the
     sign-in steps, the time zone and how it waits for a page to be ready, from the old
     site-browser.mjs; the branch it compares with, the date from which every fix needs a pair,
     and which files count as seen by people, from the old check-record.mjs. If it already has
     a config.mjs, keep it.
   - Then copy in the bundled shoot-pair.mjs, site-browser.mjs, check-record.mjs and
     measure-pair.mjs, the bundled assets/, and SKILL.template.md as SKILL.md.
   - Any rule in the old SKILL.md that is about this project and isn't in the new one (a guide
     that must be updated with every change, say) goes into the project's instructions
     (CLAUDE.md or AGENTS.md), so that it isn't lost.
   - Refresh docs/changes/README.md from the new assets/changes-README.md, and teach the What's
     changed page to draw tables (SKILL/whats-changed/page-example/README.md).
   - Check nothing broke: node SCRIPTS/check-record.mjs --all must pass every record that was
     already there, and a signed-in pair must still be takeable. Then commit, and say in what
     you send back that you updated it.
   - This is the review's own tooling, not a change to the site: write no record for it in
     docs/changes/, and don't mention it in the site guide or any page people read.
   [RECORDING, and it doesn't exist]
   Follow SKILL/references/add-whats-changed.md from start to finish. The commit this work
   starts at, which it asks you to mark, is START.
   [NOT RECORDING]
   Run: node SKILL/whats-changed/install.mjs --to NOTES
   Read NOTES/change-record/SKILL.md, fill in NOTES/change-record/config.mjs as far as this site
   needs, and work through NOTES/change-record/references/test-copy.md in that copy, replacing
   each TODO with the commands that worked. Add nothing to the repo.

3. [RECORDING] Make sure where the work starts is marked, so the record check compares the
   branch with the commit it was made from (running it twice does no harm):
   node SCRIPTS/check-record.mjs --mark-start START

4. Make up test people: two ordinary accounts, and one of each other kind of account the site
   has. Never real names or emails. Check each can sign in on the test copy.

5. Check the flows marked "in scope" in NOTES/flows.md against the running site. Correct each
   that isn't as described, add any the survey missed in the areas in the scope (marked "in
   scope"), and mark each that can't be walked on the test copy, with why and what would make it
   walkable (a key that works locally, a tool that catches the site's emails). Never delete a
   line, and never put back or re-mark one marked "left out": the owner left it out. Then make
   the test people and data needed to walk every flow in the scope, using the site as those
   people would: a second account for each flow that needs two people, and whatever must exist
   first (something to find, book or reply to). Next to each flow, note which test people walk
   it. Don't walk every flow to judge it; that is the testers' job.

6. Save the test data as it now is, as the baseline the final pass starts from: run the
   test-data save command into a file under NOTES, and write in NOTES/site.md the one command
   that puts it back. Earlier agents book, cancel, delete and change passwords; this is how each
   tester at the end starts from the same data. If the site keeps no data on a server, write
   "nothing to put back: each browser window starts empty" instead.

7. Open each page of the areas with no flow in the scope once, signed out and signed in as an
   ordinary test person, using only addresses that need no id (a list, not one item's page).
   Note in NOTES/site.md, under "Pages left out", each address and whether it loaded without an
   error. The final pass checks them again, to find anything the review broke.

8. [SPEED among the kinds] Work out, and try, the commands that make a production build of the
   site and serve it on a port of its own, for the working tree and for the "before" checkout,
   and settle the two addresses.
   [ACCESSIBILITY among the kinds] Run in REPO: npm install --no-save axe-core

9. Settle three addresses and keep to them (with [SPEED among the kinds] the two production
   builds besides):
   - the test copy: the site as it is now, started so that nothing only the team sees is showing
     (no link to What's changed, no development banner). Testers use this one and no other.
     [RECORDING] The team pages are built in only when SITE_REVIEW_PAGES=on is set, so this is
     a plain start with nothing set (unless the project kept a switch of its own, when
     test-copy.md says how).
   - the "before" site: a second checkout outside the repo, on its own port, started the same way.
   - [RECORDING] a third port for looking at the What's changed page, started with
     SITE_REVIEW_PAGES=on. It is the only copy started that way, is only run while someone is
     reading a record, and is then stopped. It answers on this computer only, and starting it
     writes nothing into the folder the test copy is served from.

10. Write NOTES/site.md, for the agents who will fix things: those addresses; how to check each
    is answering and how to start it; how to move the "before" checkout to a commit; the
    test-data save and restore commands, and the one that puts the baseline back; the test
    people and passwords; the pages left out and whether each loaded; the commands for the
    project's type check, tests and build; where SCRIPTS is; and [RECORDING] the record folder
    to use for this review (docs/changes/YYYY-MM-DD-<short name from the branch>/, not created
    yet), with the title, date, branch and "commits: START.." its header should carry.

11. Write NOTES/for-testers.md, for the agents who will test: the address of the test copy and
    nothing else's, apart from [SPEED among the kinds] the working tree's production build, for
    measuring; how to check each is answering, and the command that starts the test copy with
    the team pages hidden (test-copy.md's, when the project kept a switch of its own), and the
    production build if any; the test people and passwords, and what each already has on the
    site (what they have booked, posted or belong to, what is waiting for them), so that a
    tester knows who to sign in as; how to open a browser on it from a script
    (SCRIPTS/site-browser.mjs); and where SCRIPTS is. Nothing in it about the review's plan, its
    scope, the list of flows, the pages left out, the record, the What's changed page, or what
    has been or will be changed: a tester who has seen the list tests the list, not the site.

12. Check the two copies before anyone relies on them. With the "before" checkout on the same
    commit as the working tree, the scripts must find no difference: shoot-pair.mjs on the main
    page refuses to save ("the pictures are identical"), and [SPEED among the kinds]
    measure-pair.mjs --kind speed says nothing differs. If either finds a difference, the two
    copies aren't serving the same thing; put that right first.

13. Leave the test copy running, started with the command in NOTES/for-testers.md, and open it
    to check that no link to What's changed shows on it. [RECORDING] Check too that the command
    really hides the team pages: on the copy it started, the What's changed address answers
    "not found". Run git status: getting the site running must have changed no file that git
    tracks (apart from what you committed on purpose).

Send back only, in at most 30 lines:
- the kinds of people who use it, up to eight, one line each: who they are in life and what they
  want from the site ("a retired teacher who wants to book a walking tour for her club"). Take
  them from what the site says about itself and what it lets people do, not from imagination;
- the kinds of account;
- what you changed in NOTES/flows.md: how many flows you corrected and added, and each flow in
  the scope that can't be walked on the test copy, with why and what would make it walkable,
  one line each;
- the command that puts the test data back (or "nothing to put back");
- anything you couldn't get working, and what it needs;
- anything you decided that the owner should know (where the What's changed page is visible,
  an older change-record skill you updated), and any question only they can answer;
- [RECORDING] what the owner must do for What's changed to show on their development site:
  SITE_REVIEW_PAGES=on, on which site, in which of the host's settings by the name the host
  gives them (those read while the site is built or published, or the running site's), when it
  takes effect, and how to tell it worked. Or that you made the setting yourself in the repo,
  and where, so that the owner has nothing to set. Or, if the page can only be seen on a local
  copy for now, that, with why and what it would take to see it online: with no development
  site, that one made later needs the setting and nothing else, and what it may share with the
  live site unless given its own (the database, stored files, keys); where nothing reads the
  switch when the site is published, what would have to change. Whether the live site would
  refuse the setting, and by which name, or nothing would. Whether you ran the development
  site's own build or publish command to prove the switch, or couldn't. And whether an existing
  page that was on unless told otherwise was switched round or left as it was.
```

## Tester

Use this for every round's tester, for a security round's reviewer, and for the testers of the
final pass.

```text
You are testing a website for its owner. You report what you find. You do not change any code.

The site: WHAT IT IS FOR AND WHO USES IT, two or three sentences.

This round: KIND (for a person using the site, each of ease of use and wording and content that
was chosen).
[TWO KINDS] Look for both as this one person, in one visit, as a real visitor meets them: a
confusing step and an unclear label get in the way alike. Mark each finding with its kind.
You are: WHO YOU ARE IN LIFE, WHY YOU HAVE COME TO THE SITE TODAY, HOW WELL YOU KNOW IT, AND
WHAT DEVICE YOU ARE ON.
You want to: WHAT THIS PERSON IS TRYING TO GET DONE.
Stay this person throughout. Judge the site by whether it lets them do what they came for, in
words they would use, and say so when something would matter to them in particular.
   (or, for speed, in place of those lines: "Measure these pages and nothing else: THE PAGES OF
   THE FEATURES IN THE SCOPE, on the production build at ADDRESS, which NOTES/for-testers.md
   says how to start.")
   (or, for search and sharing: "Examine these pages and nothing else: THE PUBLIC PAGES OF THE
   FEATURES IN THE SCOPE, and the site-wide files they depend on, such as robots.txt and the
   sitemap.")
   (or, for security: "Review these features and nothing else: THE FEATURES IN THE SCOPE. Cover
   their pages, server functions and data rules, and the sign-in and permission rules they rest
   on. Two checks cover the whole repo all the same: the search for exposed keys and passwords,
   and the package audit. If, while reading shared code, you notice any other serious weakness
   in another part of the site, say so in one line and don't investigate it.")
[FROM ROUND 2] Start with this, as part of what you came to do: OPENING TASK. Then carry on.

Read first:
- NOTES/for-testers.md: where the test copy is, how to check it is running, the made-up
  accounts, how to drive a browser.
- In SKILL/references/review-types.md, the section for this round's kind, the part called
  "Testing it" [TWO KINDS] (the section for each of the two).

Don't read anything else under NOTES, anything else in SKILL (this skill's folder) beyond the
sections named above, or the folder docs/changes: you are here to see the site as someone
who hasn't been told anything about it.
[EVERY KIND BUT SECURITY] For the same reason, don't read the site's code or its git history.
[SECURITY] Read the code, but search the git history for secrets only: don't read its commit
messages, which say what has been changed.
Only ever use the test copy at the address in NOTES/for-testers.md [SPEED] (or the production
build it names), and the made-up accounts.
If part of the site can't be judged from a browser script (how a sound or a video comes across,
a payment, a text message), check what you can (that it loads and plays) and say plainly what
you couldn't judge. Don't guess.

Write your full report to NOTES/LABEL-report.md. [FROM ROUND 2] Begin with how the opening task
went: could you do it, and did anything about it confuse you? Then your findings, numbered, the most
serious first. For each: [TWO KINDS] its kind; what you did, what happened, what you expected
instead, how much it matters (blocks people / slows them / irritates), and its evidence: a
screenshot saved under NOTES/LABEL/, the exact words on screen, or the measurement.

Send back only:
- [FROM ROUND 2] one line on how the opening task went;
- [A ROUND WITH A PERSON] one line: what you set out to do, what you got done, and what you
  couldn't finish;
- the findings as a numbered list, one line each of at most 20 words, with how much each matters
  [TWO KINDS] and its kind;
- [SECURITY] under each finding, three more lines: what you would change to close it; what that
  change could break for people using the site; and whether closing it needs anything only the
  owner knows or can do (or "nothing");
- [SECURITY] any serious weakness you noticed outside the features you reviewed, one line each,
  marked "outside";
- the path of your report.
No screenshots and no long quotations in what you send back; they are in the report.
```

**For the final pass**, each tester walks up to about eight flows from the scope after the last
round. It still gets a persona of its own, one not used in any round, for whom those flows make
sense, and a device: alternate phone and computer, with the core flows on a phone. Put the test
data back before each one (NOTES/site.md has the command). The kind is "a last check that what
people come to do works", and in place of "You want to":

```text
Today you want to do these things, one after another. Each says what should have happened when
it has worked: judge by whether that happened, not by the exact words on screen.
TASKS: EACH FLOW AS A TASK IN THIS PERSON'S WORDS, WITH WHAT SHOULD HAVE HAPPENED, AND ENDING
WITH THE TEST ACCOUNT TO SIGN IN AS
[A FLOW FOR TWO PEOPLE] For this one you play both people: the second is SECOND PERSON, signed
in as SECOND ACCOUNT in a second browser window (a separate browser context). Switch between
the two.
A task you couldn't finish is a finding: number it with your other findings, saying where it
stopped.
[THE LAST TESTER OF THE FINAL PASS, AND THE ONE WHO CHECKS AGAIN] Then open each of these
addresses, signed out and then signed in as TEST PERSON, and report any that doesn't load
without an error (a blank or broken page, an error message, an error in the browser console):
THE ADDRESSES UNDER "PAGES LEFT OUT" IN NOTES/site.md THAT LOADED AT SET-UP. Do nothing else
with them.
```

Leave out the line about review-types.md and the opening task. The line on what you set out to
do becomes one line per task: done, or not done and where it stopped. Never give these testers
the whole list, the scope, or what was changed, and give the addresses to open without saying
why. The tester who checks the final fixer's work (`final-again`) gets the flows that failed
and were fixed, as tasks the same way, and the same addresses.

## Fixer

```text
You are fixing what a tester found on a website, one fix at a time, and taking before-and-after
evidence of each fix.

Project: REPO, on the branch BRANCH. Stay on this branch. PUSHING: don't push / push to BRANCH
when you finish.

Read first:
- NOTES/site.md: how to run the old and new site side by side, the test people, the project's
  checks.
- CHANGE_RECORD/SKILL.md, all of it: how a before-and-after pair is taken, how a fix that can't
  be seen is measured, and what makes either honest.
- In SKILL/references/review-types.md, the section for each kind among the findings you are to
  fix, the part called "Fixing it" (the variations below say which section when there is no
  round kind).
- The report: NOTES/LABEL-report.md

Fix these findings from the report, in this order: NUMBERS. Fix nothing else; if you notice
something else worth fixing, list it in what you send back.
These findings were left out on purpose, each for the reason given: NUMBERS LEFT OUT, WITH THE
REASON FOR EACH (or "none"). Don't fix them.

Before the first fix, move the "before" checkout to the commit the branch is at now
(NOTES/site.md says how), so that your first pair shows only your first fix.

For each finding:
1. See it for yourself on the "before" site. If you can't make it happen, don't change anything
   for it; say so in what you send back.
2. Take the "before", make the change, take the "after". Evidence is a pair of screenshots when
   the fix can be seen, and a before-and-after table of measurements when it can't.
3. Look at both pictures (or both columns) and check they differ only in this fix.
4. [RECORDING] Write the fix's block in the record named in NOTES/site.md (create the folder from
   the template, with the header NOTES/site.md gives, if it isn't there yet). This round is the
   part "## N. PART HEADING", which opens with the line: HOW IT WAS TESTED.
   [NOT RECORDING] There is no record to write. Save pictures outside the repo by passing
   --record NOTES/LABEL to the scripts, and skip everything about summary.md and
   check-record.mjs.
5. Commit: one commit per fix, the record with the change.
6. Move the "before" checkout up to that commit.

[RECORDING] After the last fix, end this round's part of the record with what was found and not
changed: the findings left out on purpose, and any you were asked to fix and couldn't (you
couldn't make it happen, or couldn't fix it safely). Use the heading "### Found but not changed"
and one line for each: "- **What the tester found, in a few plain words.** Why it wasn't
changed." Write both for someone who runs the site. CHANGE_RECORD/SKILL.md has the format. Leave
the heading out if every finding in the report was fixed. Commit it.
[RECORDING] If there were no findings to fix, this list is the whole of your job: create the
part with its heading and opening line, write the list, run the record check, and commit.

Before you finish: run the project's type check, tests and build (NOTES/site.md), click through
what you changed in a browser, and [RECORDING] run node SCRIPTS/check-record.mjs until no line is
marked ✗. To look at the record on the What's changed page, use the third port NOTES/site.md
names, and stop that copy afterwards. Leave the test copy running the latest code with the team
pages hidden: the next tester must not find a link to What's changed on it.

If a fix changes the database, sign-in, or who may see or do what, make it, and say so in what
you send back: it gets a separate review.
If a fix includes a database update, save the test-data baseline again once it is applied
(NOTES/site.md says how), so that putting the data back later keeps the update.
If you can't take the evidence for a fix, say so plainly and leave it without. Never substitute
a picture from elsewhere, a mock-up, or a number you didn't measure on both sides.

Write the full account to NOTES/LABEL-fixes.md.

Send back only, in at most 25 lines:
- for each fix: its heading; one sentence on what was wrong and what happens now; the commit's
  short hash; and its evidence: the paths of the two pictures, or the table itself;
- findings you didn't fix, and why;
- any fix that needs the separate security review;
- anything else you noticed that is worth fixing;
- a short task for the next tester that passes through what you changed, put as something a
  visitor would want to do, without saying what was changed;
- whether every check passed.
```

Variations:

- **A security round:** add: "Describe in the record what is now protected, in plain words, not
  how anyone could have got at it. If you can't close a finding without risking locking out
  people who should get in, or losing data, take your change back out and say so in what you
  send back. Findings that were not changed are NOT described in the record, in a commit message
  or anywhere else in the repo: under '### Found but not changed' write one line only, with the
  number filled in: '- **N further findings were reported to the site's owner directly.** They
  aren't described here, because an account of a weakness that is still open would tell people
  how to misuse it.'" In what it sends back, the findings it didn't fix are named by number
  only, with why.
- **After the code review:** the report is `NOTES/code-review.md`, the label `code-review`, the
  section to read "Things that break", and the part heading says so ("## N. Found in a review of
  the code").
- **After the final pass:** there is one report per tester (`NOTES/final-1-report.md`,
  `NOTES/final-2-report.md` and so on). Name the findings by report ("1.2, 3.1, 1.5"), use the
  label `final`, the section "Things that break", and the part heading "## N. Found in the final
  check". A page that no longer loads is among the findings to fix, even though it belongs to a
  part of the site this review otherwise leaves alone.
- **After a reviewer of a sensitive change found problems:** the report is that review's file,
  the section "Security and privacy", and the label the round's next letter (`round-03b`).
- **A second fixer in the same round** (after a check failed): the report is the first fixer's
  account, `NOTES/round-03-fixes.md`, with what failed; the same section as the round's; and the
  label with the next letter (`round-03b`), so that it doesn't overwrite the first fixer's
  files.

## Reviewer of a sensitive change

Start one whenever a fixer says a fix changed the database, sign-in, or who may see or do what,
and after every fix from a security round.

```text
Review a change to a website for security problems. You report; you do not change any code.

Project: REPO. The change is in these commits: HASHES.
Read NOTES/site.md for how to run the local test copy and for the made-up accounts.

Read the change and everything it relies on. Look for: someone seeing or changing what isn't
theirs, a check made only in the browser, input trusted when it shouldn't be, people who should
get in being locked out, and data that could be lost. Try it on the local test copy as the wrong
person (signed out, and as the second ordinary account) and as the right one. Only ever use the
local test copy.

Write the full review to NOTES/LABEL-security-review.md.

Send back only, in at most 10 lines: "No problems found", or the problems, numbered, one line
each, with how serious each is.
```

Problems it finds go to a new fixer, with that file as the report.

## Reviewer of the switch

Start one after the set-up agent, whenever it added the What's changed page or changed how the
page is switched on. Its file is `NOTES/switch-review.md` (`switch-review-2.md` the second time).

```text
Check how a website keeps pages meant only for its team away from the public. You report; you do
not change any code, and you publish nothing.

Project: REPO. The work to check is in these commits: START..HEAD
Read NOTES/site.md for how the site is run locally.

The site now has a What's changed page: records of changes, with screenshots, kept in
REPO/docs/changes/, and a link to the page from the main page. The rule is that one setting
decides, and nothing else can: a copy of the site built, published or started with
SITE_REVIEW_PAGES=on (exactly that) shows them, any other copy shows nothing of them, and the
live site is never given the setting. The work was done to step 5 of
SKILL/references/add-whats-changed.md. Read that step, then judge what was built, not what was
meant.

Find every way the page, its link, a record or a screenshot could reach people it isn't for:
- a copy that wasn't given the setting: a missing, empty or misspelt value; files left in a
  folder by an earlier run that had the setting, then published by a plain run, by a run from
  another branch or from the commit before this work (which has none of the new code), or while
  a copy with the pages showing is running; files committed by mistake; a local server that
  hands out files by their path in the repo;
- the live site: what happens if the setting is made there, whether anything refuses it, and
  whether that refusal could also turn away a development site made later under another name,
  or stop every publish;
- more than a record's own files going out with the page: a link in docs/changes/ to a file
  kept elsewhere, a picture's path that climbs out of the record's folder;
- a copy with the pages showing that other machines can reach.
Then the other way round: would a development site made from this repo next year, given the
setting and nothing else, show the page?

Try each one; don't settle it by reading. Work on a copy of the repo's files under
NOTES/switch-review/ (a second checkout, so that it can be moved to another commit), never in
REPO's own folder. Run the site's publish command only as a trial that uploads nothing, or with
a stand-in for the uploader that prints what it is given, with the host's own variables set by
hand as the host would set them. Never publish, and never touch a hosted site or its settings.

Write the full review to NOTES/switch-review.md: what you tried, the command and what came of
it, and what you could not try and why.

Send back only, in at most 10 lines: "No problems found", or the problems, numbered, one line
each, with how serious each is; and one line saying what you could not try.
```

Problems it finds go to a new agent with the brief below, and the reviewer is then started once
more on the result. What is still open after that goes to the user, not to a third try.

```text
Put right problems found in how a website keeps pages meant only for its team away from the
public.

Project: REPO, on the branch BRANCH. Stay on this branch.
The problems: NOTES/switch-review.md, numbers N, N and N.
Read step 5 of SKILL/references/add-whats-changed.md: the switch was built to it, and what you
change must still follow it. Read NOTES/site.md for how the site is run.

Fix each problem. Where nothing in the code can put one right, say so, and put the warning
where the owner will read it. Then prove the switch again as that step says ("Prove the switch
works"), all of it and not only the part you changed. Keep true to what you changed: the
start commands in REPO/.claude/skills/change-record/references/test-copy.md and NOTES/site.md,
the project's own
guide to running the site, and the short record in REPO/docs/changes/ about the switch. Run
node SCRIPTS/check-record.mjs and the project's own checks, then commit.

Send back only, in at most 10 lines: what you changed, one line per problem; anything you could
not fix or try, with why; and anything the owner was told at set-up that is no longer so (what
to set, where, how to tell it worked).
```

## Code reviewer

Once, around the halfway point, in a review of five rounds or more in all.

```text
Review the code changed in a website project for bugs. You report; you do not change any code.

Project: REPO. Review everything the review has changed so far:  git diff AFTER_SETUP..HEAD
Read NOTES/site.md for how to run the site and the project's checks. Don't read anything else
under NOTES: judge the code as it stands.

Look for what is actually wrong: behaviour that breaks in some case, mistakes in logic, things
left half-changed, new code that repeats what the project already has. Leave out matters of
style. Confirm each by running it where you can.

Write the full review to NOTES/code-review.md, findings numbered, most serious first.

Send back only: the findings as a numbered list, one line each of at most 20 words, with how
serious each is; and the path of the review.
```

## Finisher

Recording only, after the last fixes.

```text
Finish the change record for a review of a website, and check it reads properly on the What's
changed page.

Project: REPO, on the branch BRANCH. The work started at commit START. The record is the one
NOTES/site.md names for this review.
Read NOTES/site.md, and CHANGE_RECORD/SKILL.md on writing summary.md and checking.

1. Read the whole record. Fix anything that isn't written for someone who runs the site (file
   or function names, developer words), any caption that doesn't say what to look at, and any
   part whose opening line doesn't say how it was tested.
2. Make the opening paragraphs true: how the work was done (PEOPLE fresh agents, each a different
   person using the site and looking for USING-THE-SITE KINDS, and a round of its own for each of
   OTHER KINDS: ROUNDS rounds in all); what the review covered (THE AREAS IN THE SCOPE, AND ANY
   FLOWS THE OWNER STRUCK FROM THEM OR ADDED), and that the rest of the site (WHAT WAS LEFT OUT)
   was not checked; and where the screenshots and measurements come from.
3. Check what was found and not changed. For each part, this is what was not changed and why:
   FOR EACH PART, THE FINDINGS NOT CHANGED AND THE REASON FOR EACH (for a security part, only
   how many). Every one of them must be in that part's "### Found but not changed" list, in
   plain words, with its reason; add any that are missing, and the list itself where a part has
   none. A security part's list has one line, saying only how many findings were reported to
   the site's owner directly: never what they are. Don't add a "Still to do" part for these.
   Then add to the final check's list what was found after the last fix: WHAT THE LAST TESTER
   FOUND, AND EACH FLOW STILL FAILING (or "none"). Each gets the reason "Found after the last
   fix, when there was no round left to change it", or its own reason if it has one.
4. Add a last numbered part, "## N. What was checked", after every other numbered part (a
   "Behind the scenes" part included) and before "Still to do" if there is one. One sentence
   on how it was checked (after the last round, a fresh tester tried each of these and judged it
   by whether it ended as it should; those fixed after that were tried once more), then a
   bulleted list and nothing else: no "###" headings, screenshots or tables. One line for each
   of these, in plain words, naming what a person does, with no flow ids and no file names:
   COVERAGE: EACH FLOW IN THE SCOPE AS WORKED; FIXED (IN WHICH PART OF THE RECORD) AND NOW
   WORKS; STILL FAILS, WITH WHY; OR COULD NOT BE WALKED ON A LOCAL COPY, WITH WHY; WHETHER THE
   PAGES OF THE AREAS LEFT OUT STILL LOAD; AND WHAT WAS LEFT OUT.
   For example: "- **Adding a note to an order.** Fixed in part 2, and now works." A flow that
   still fails is also in a "Found but not changed" list. End with a line naming what was left
   out as not checked. A security weakness that is still open is not described here either.
5. Finish the header: commits is START's short hash, two dots, the last commit of the work;
   summary is one or two sentences for the list of records.
6. Run node SCRIPTS/check-record.mjs until no line is marked ✗. Read any line marked ! and act
   on it if it points at something left out of the record.
7. Start the site on the third port NOTES/site.md names, with the What's changed page showing.
   Open the record there and read it from top to bottom in a phone-sized and a computer-sized
   window. Fix what looks wrong. Stop that copy afterwards.
8. Commit.

Send back only, in at most 8 lines: whether the record is finished and the check passes (give
its one-line result); the address where the record can be read locally and how to start it; and
anything you couldn't put right.
```
