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
- `LABEL` names an agent's files: `round-01`, `round-02` … for a round's tester and fixer,
  `final-1`, `final-2` … for the testers of the final pass, `final` for their fixer, and
  `final-again` for the tester who walks again the flows that fixer mended.

Every brief ends by saying what to send back, and it is short on purpose. The detail goes in a
file under `NOTES`, where the next agent reads it. Don't ask for more to be sent back to you.

**One agent at a time.** They share one working folder, one test copy of the site and one set of
test data, so never have two running at once.

Contents: [survey](#survey) · [set-up](#set-up) · [tester](#tester) · [fixer](#fixer) ·
[reviewer of a sensitive change](#reviewer-of-a-sensitive-change) ·
[code reviewer](#code-reviewer) · [finisher](#finisher)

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
   visitor would use ("finding sessions", "hosting", "groups", "account"), not after folders or
   code. Decide whether each looks core or secondary. Core is what the site exists for, what a
   first-time visitor must do, and what the main navigation leads to.

3. Write NOTES/flows.md: every flow on the site, grouped by area. A flow is one thing a person
   comes to do, from where they start to what they see when it worked. Under a heading for each
   area, give a line saying whether it is core or secondary and why, a line listing the area's
   pages by their addresses, and then one bullet per flow, with:
   - an id, unique in the file (H2 for the second flow of "Hosting");
   - who does it, and what they do;
   - what "done" looks like: what they would see on screen when it worked;
   - one person, or two people and who the second is;
   - if it plainly can't be walked on a local copy (it needs an email to arrive, a sign-in with
     another company's account, a payment, a key), a note saying which.
   For example:
   - H2. A guest asks to join a session and the host accepts. Done: the guest sees "You're in"
     and the host sees them in the session's list. Two people: a host and a guest.

4. Note anything that looks hidden or unfinished: behind a flag, not linked from anywhere,
   placeholder content. Give its flows in their area like any other, marked "hidden" or
   "unfinished", and say how you can tell.

5. List the public pages, those a signed-out visitor can reach, at the end of NOTES/flows.md
   under "Public pages", each with its address and the area it belongs to.

Send back only, in at most 30 lines:
- what the site is for, in two or three sentences;
- the areas, one line each: its name, what it lets people do, how many flows it has, and core
  or secondary with a few words on why;
- anything that looks hidden or unfinished, and how you can tell;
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
The review: ROUNDS rounds, covering KINDS.
The scope: the areas IN-SCOPE AREAS. NOTES/flows.md lists every flow on the site by area; the
flows of these areas are the ones this review covers.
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
   SKILL/references/add-whats-changed.md.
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

5. Check NOTES/flows.md against the running site, for the areas in the scope only. Correct each
   flow that isn't as described, add any the survey missed, and mark each that can't be walked
   on the test copy, with why. Then make the test people and data needed to walk every flow in
   the scope, using the site as those people would: a second account for each flow that needs
   two people, and whatever must exist first (something to find, join or reply to). Next to each
   flow, note which test people walk it. Don't walk every flow to judge it; that is the testers'
   job.

6. [SPEED among the kinds] Work out, and try, the commands that make a production build of the
   site and serve it on a given port, for the working tree and for the "before" checkout.
   [ACCESSIBILITY among the kinds] Run in REPO: npm install --no-save axe-core

7. Settle three addresses and keep to them:
   - the test copy: the site as it is now, started so that nothing only the team sees is showing
     (no link to What's changed, no development banner). Testers use this one and no other.
     [RECORDING] The team pages are built in only when SITE_REVIEW_PAGES=on is set, so this is
     a plain start with nothing set (unless the project kept a switch of its own, when
     test-copy.md says how).
   - the "before" site: a second checkout outside the repo, on its own port, started the same way.
   - [RECORDING] a third port for looking at the What's changed page, started with
     SITE_REVIEW_PAGES=on. It is the only copy started that way, is only run while someone is
     reading a record, and is then stopped.

8. Write NOTES/site.md, for the agents who will fix things: those addresses; how to check each
   is answering and how to start it; how to move the "before" checkout to a commit; the
   test-data save and restore commands; the test people and passwords; the production-build
   commands if any; the commands for the project's type check, tests and build; where SCRIPTS
   is; and [RECORDING] the record folder to use for this review
   (docs/changes/YYYY-MM-DD-<short name from the branch>/, not created yet), with the title,
   date, branch and "commits: START.." its header should carry.

9. Write NOTES/for-testers.md, for the agents who will test: the address of the test copy and
   nothing else's; how to check it is answering, and the plain command that starts it if it
   isn't, with nothing set; the test people and passwords; how to open a browser on it from a
   script (SCRIPTS/site-browser.mjs); where SCRIPTS is; and the production-build commands if any.
   Nothing in it about the review's plan, its scope, the list of flows, the record, the What's
   changed page, or what has been or will be changed: a tester who has seen the list tests the
   list, not the site.

10. Check the two copies before anyone relies on them. With the "before" checkout on the same
   commit as the working tree, the scripts must find no difference: shoot-pair.mjs on the main
   page refuses to save ("the pictures are identical"), and [SPEED among the kinds]
   measure-pair.mjs --kind speed says nothing differs. If either finds a difference, the two
   copies aren't serving the same thing; put that right first.

11. Leave the test copy running with the team pages hidden, and open it to check that no link to
    What's changed shows on it. [RECORDING] Check too that it really is a plain start: with
    nothing set, the What's changed address answers "not found" on it. Run git status: getting
    the site running must have changed no file that git tracks (apart from what you committed
    on purpose).

Send back only, in at most 30 lines:
- the kinds of people who use it, up to eight, one line each: who they are in life and what they
  want from the site ("a retired teacher who wants to book a walking tour for her club"). Take
  them from what the site says about itself and what it lets people do, not from imagination;
- the kinds of account;
- what you changed in NOTES/flows.md: how many flows you corrected and added, and each flow in
  the scope that can't be walked on the test copy, with why, one line each;
- anything you couldn't get working, and what it needs;
- anything you decided that the owner should know (where the What's changed page is visible,
  an older change-record skill you updated), and any question only they can answer;
- [RECORDING] any setting the owner must make on their development site's build for What's
  changed to show there (SITE_REVIEW_PAGES=on, and where), and whether an existing page that
  was on unless told otherwise was switched round or left as it was.
```

## Tester

Use this for every round's tester, for a security round's reviewer, and for the testers of the
final pass.

```text
You are testing a website for its owner. You report what you find. You do not change any code.

The site: WHAT IT IS FOR AND WHO USES IT, two or three sentences.

This round: KIND.
You are: WHO YOU ARE IN LIFE, WHY YOU HAVE COME TO THE SITE TODAY, HOW WELL YOU KNOW IT, AND
WHAT DEVICE YOU ARE ON.
You want to: WHAT THIS PERSON IS TRYING TO GET DONE.
Stay this person throughout. Judge the site by whether it lets them do what they came for, in
words they would use, and say so when something would matter to them in particular.
   (or, for speed or search and sharing, in place of those lines: "Examine these pages and
   nothing else: THE PAGES OF THE FEATURES IN THE SCOPE." For search and sharing, add: "and the
   site-wide files they depend on, such as robots.txt and the sitemap.")
   (or, for security, in place of those lines: "Review these features and nothing else: THE
   FEATURES IN THE SCOPE. Cover their pages, server functions and data rules, and the sign-in
   and permission rules they rest on. If, while reading shared code, you notice a serious
   weakness in another part of the site, say so in one line and don't investigate it.")
[FROM ROUND 2] Start with this, as part of what you came to do: OPENING TASK. Then carry on.

Read first:
- NOTES/for-testers.md: where the test copy is, how to check it is running, the made-up
  accounts, how to drive a browser.
- The "KIND" section of SKILL/references/review-types.md, the part called "Testing it".

Don't read anything else under NOTES, or the folder docs/changes: you are here to see the site
as someone who hasn't been told anything about it.
[EVERY KIND BUT SECURITY] For the same reason, don't read the site's code or its git history.
Only ever use the test copy at the address in NOTES/for-testers.md, and the made-up accounts.
If part of the site can't be judged from a browser script (how a sound or a video comes across,
a payment, a text message), check what you can (that it loads and plays) and say plainly what
you couldn't judge. Don't guess.

Write your full report to NOTES/LABEL-report.md. [FROM ROUND 2] Begin with how the opening task
went: could you do it, and did anything about it confuse you? Then your findings, numbered, the
most serious first. For each: what you did, what happened, what you expected instead, how much
it matters (blocks people / slows them / irritates), and its evidence: a screenshot saved under
NOTES/LABEL/, the exact words on screen, or the measurement.

Send back only:
- [FROM ROUND 2] one line on how the opening task went;
- [A KIND IN WHICH YOU USE THE SITE] one line: what you set out to do, what you got done, and
  what you couldn't finish;
- the findings as a numbered list, one line each of at most 20 words, with how much each matters;
- [SECURITY] under each finding, three more lines: what you would change to close it; what that
  change could break for people using the site; and whether closing it needs anything only the
  owner knows or can do (or "nothing");
- [SECURITY] any serious weakness you noticed outside the features you reviewed, one line each,
  marked "outside";
- the path of your report.
No screenshots and no long quotations in what you send back; they are in the report.
```

**For the final pass**, each tester walks up to about eight flows from the scope after the last
fix. It still gets a persona of its own, one not used in any round, for whom those flows make
sense, and a device: alternate phone and computer, with the core flows on a phone. The kind is
"a last check that what people come to do works", and in place of "You want to":

```text
Today you want to do these things, one after another. Each says what you should see when it
has worked; if you don't see that, it didn't work.
FLOWS, EACH AS A TASK IN THIS PERSON'S WORDS, WITH WHAT "DONE" LOOKS LIKE
[A FLOW FOR TWO PEOPLE] For this one you play both people: SECOND PERSON, signed in as SECOND
ACCOUNT in a second browser window (a separate browser context), switching between the two.
[THE LAST FINAL-PASS TESTER] Then open each of these pages, signed out and then signed in as
TEST PERSON, only to check that each loads without an error (a blank or broken page, an error
message, an error in the browser console): THE PAGES OF THE AREAS OUTSIDE THE SCOPE. Don't
review them; report only a page that fails to load.
```

Leave out the line about review-types.md and the opening task. The line on what you set out to
do becomes one line per task: done, or not done and where it stopped. Never give these testers
the whole list, the scope, or what was changed. Labels are `final-1`, `final-2` …, and
`final-again` for the fresh tester who walks once more the flows that failed and were fixed.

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
- The "KIND" section of SKILL/references/review-types.md, the part called "Fixing it".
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
- **After the code review:** the report is `NOTES/code-review.md`, and the part heading says so
  ("## N. Found in a review of the code").
- **After the final pass:** there is one report per tester (`NOTES/final-1-report.md`,
  `NOTES/final-2-report.md` and so on). Name the findings by report ("1.2, 3.1, 1.5"), use the
  label `final`, and the part heading "## N. Found in the final check".
- **After a reviewer of a sensitive change found problems:** the report is that review's file.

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

## Code reviewer

Once, around the halfway point, in a review of five rounds or more.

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
2. Make the opening paragraphs true: how the work was done (ROUNDS rounds, each tested by a fresh
   agent in a different way: KINDS); what the review covered (THE AREAS IN THE SCOPE), and that
   the rest of the site (THE AREAS LEFT OUT) was not checked; and where the screenshots and
   measurements come from.
3. Check what was found and not changed. For each part, this is what was not changed and why:
   FOR EACH PART, THE FINDINGS NOT CHANGED AND THE REASON FOR EACH (for a security part, only
   how many). Every one of them must be in that part's "### Found but not changed" list, in
   plain words, with its reason; add any that are missing, and the list itself where a part has
   none. A security part's list has one line, saying only how many findings were reported to
   the site's owner directly: never what they are. Don't add a "Still to do" part for these.
4. Add a last numbered part, "## N. What was checked", after every other numbered part (a
   "Behind the scenes" part included) and before "Still to do" if there is one. One sentence
   on how it was checked (after the last fix, a fresh tester tried each of these and judged it
   by whether it ended as it should), then a bulleted list and nothing else: no "###" headings,
   screenshots or tables. One line for each of these, in
   plain words, naming what a person does, with no flow ids and no file names:
   COVERAGE: EACH FLOW IN THE SCOPE AS WORKED; FIXED (IN WHICH ROUND) AND NOW WORKS; STILL
   FAILS, WITH WHY; OR COULD NOT BE WALKED ON A LOCAL COPY, WITH WHY; AND THE AREAS OUTSIDE THE
   SCOPE.
   For example: "- **Asking to join a session.** Fixed in part 2, and now works." A flow that
   still fails is also in its part's "Found but not changed" list. End with a line naming the
   areas outside the scope as not checked. A security weakness that is still open is not
   described here either.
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
