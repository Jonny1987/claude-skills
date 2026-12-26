---
name: site-review
description: Reviews a website or web app and improves it in rounds - in each, a fresh agent tests the site in one particular way (as a real user, with a keyboard or screen reader, trying to break it, measuring its speed, reading it as a search engine, or reviewing its security) and reports what it found, and another agent fixes what was chosen, with before-and-after evidence of each fix. Use whenever the user asks Claude to review, audit, critique, test or improve their site or app AND make the changes itself - "review the site and fix what you find", "improve the UX", "make it accessible", "speed it up", "sort out the SEO", "check it for security problems", "polish the app", "make this better" - whether or not they say "iterations" or "rounds". Works in any project, on a branch of its own named site-review/DATE that starts from whichever branch the user had selected. It first looks over the site and asks the user a few questions, among them what kinds of improvement they want, how many people should try the site, and whether to record the results on a "What's changed" page that it adds to the repo.
disable-model-invocation: true
---

# Reviewing and improving a site in rounds

A review is a series of rounds. In each round one fresh agent examines the site in one
particular way and reports what it found, and a second fresh agent fixes what was chosen and
takes before-and-after evidence of each fix. The next round's tester, who knows nothing of any of
this, starts by using what was just fixed.

This skill works in any project. Everything it needs is in its own folder (the one this file is
in, called `SKILL` below); nothing has to be installed in the repo beforehand.

## You organise; agents do the work

You are the organiser. You talk to the user, plan the rounds, start the agents, decide what gets
fixed, and report. **You do not test the site, read its code, open screenshots, or make the
changes yourself.**

The reason is room. A review of several rounds means reading far more (pages, screenshots, code,
changes, test output) than one conversation can hold. If it all passes through you, the later
rounds are done with the early ones crowding them out, or the conversation runs out before the
end. So every piece of that reading happens inside an agent that starts fresh, does one job,
writes the detail to a file, and sends you back a few lines.

What makes this work:

- **A notes folder** outside the repo (`NOTES`) that agents read from and write to. The detail
  lives there: how to run the site, each tester's full report, each fixer's full account. You pass
  agents the paths, not the contents.
- **Written briefs.** `references/briefs.md` in `SKILL` has one for each kind of agent: survey,
  set-up, tester, fixer, reviewer, finisher. Read that file now. Each brief says what the agent
  reads, does, writes, and sends back.
- **Short returns.** A brief asks for a few lines back. Don't ask an agent to send you its
  report, a diff, or a picture; if you need more, ask it one specific question.
- **One agent at a time.** They share one working folder, one test copy of the site and one set
  of test data, so wait for each to finish before starting the next.
- **A fresh agent every time.** Never reuse a tester, and never give a tester another agent's
  report, the list of flows or the scope (a tester in the final pass is given only its own few
  flows, and the last of them a plain list of pages to open): someone who knows what was
  changed, what is suspected or what is being checked finds what they were told to find.

The few things you do read and run yourself are small: `git status`, `git log --oneline`, the
record check's result, the list of flows in `NOTES/flows.md` (one line a flow), your own
`NOTES/progress.md`, and the one command that puts the test data back before each tester of the
final pass.

**If this conversation is summarised partway through a review**, you are given back only the
beginning of this file, not all of it. Before the next step, read this whole file again
(`SKILL.md` in `SKILL`), then `NOTES/progress.md`, which says where the review stands. Read
`references/look-then-ask.md` or `references/set-up.md` again only if the review had not yet got
past them.

If you have no way to start agents, tell the user the review will have to be shorter for it,
suggest three people, and play each role yourself in turn, starting with the survey, still
writing the notes files so that you can pick the thread up from them.

## Look, then ask

You can't offer a choice of what to review until something has looked at the site, so a survey
agent reads its code first. Then you put four questions to the user in one go: what kinds of
improvement they want, which parts of the site, how many people should try it, and whether to
record the results on a What's changed page.

**Read `references/look-then-ask.md` in `SKILL` now and follow it.** It has the survey step, the
wording and the default for each question, what to do when the session came with a branch of its
own or there is nobody to ask, and how the scope is marked in `NOTES/flows.md`.

## Set up

When the questions are answered: put the review on a branch of its own, have the set-up agent get
the site and its before-and-after evidence working, and plan the rounds.

**Read `references/set-up.md` in `SKILL` and follow it** before the first round. It sets three
things that the rest of this file uses:

- `START`: the commit the review starts at, which the whole review is compared with.
- `AFTER_SETUP`: the commit the branch is at once the set-up agent's work is done.
- `NOTES/progress.md`: your own running account, which you keep up to date from then on. It holds
  the branch and `START`, the answers to the four questions, the plan, where each flow in the
  scope stands, and for each finished round what was fixed, what was not changed and why, and the
  next tester's opening task.

Both files are needed once. From here on, this file is what you work from.

## Keeping to the scope

The scope the owner chose holds for every kind of round, because they were told that what they
left out would not be checked, and a review that wanders outside it spends their rounds on what
they didn't ask for.

- **Rounds in which a tester uses the site:** the persona's aim is drawn only from flows in the
  scope. The tester isn't told the scope; its aim keeps it there.
- **Speed:** only the pages of features in the scope are measured.
- **Search and sharing:** only public pages in the scope, and the site-wide files they depend on,
  such as `robots.txt` and the sitemap.
- **Security:** the pages, server functions and data rules of the features in the scope, and the
  sign-in and permission rules those features rest on. Those rules are part of checking the
  features' security, not a widening of the scope. Two checks always cover the whole repo: the
  search for exposed keys and passwords, and the package manager's audit for out-of-date
  packages with known holes. A leaked key or a weak package puts the whole site at risk wherever
  it sits, and the owner was told these two are the exception, so what they find counts as in
  the scope. If the reviewer notices any other serious weakness outside the scope while reading
  shared code, it says so in one line and doesn't investigate.
- These three are the exception to testers not knowing the scope: they read code or measure
  pages, so their brief names the features or pages in the scope.
- **A step on the way belongs to the flow.** A step everyone must pass to reach a flow in the
  scope, such as signing in, is part of that flow even when its own area was left out, so a
  problem there that blocks a flow in the scope is fixed. The sign-in and permission rules a
  security reviewer reads are the same idea.
- **A finding outside the scope is not fixed.** It goes under "Found but not changed" with the
  reason "outside the agreed scope". A security weakness outside the scope is treated like any
  open one: it goes to the owner in the chat, never into the repo (see "Security rounds").
- **The one exception is damage the review did.** A page of an area left out that loaded when
  the set-up agent opened it, and fails at the final pass's load check, was broken by the
  review's own changes. The final fixer fixes it: the review must not leave damage behind.

## Each round

1. **Start a fresh tester** with the tester brief, filled in for this round's kind or kinds. From
   the second round on, give it the opening task the last fixer suggested, as part of what it
   came to do. It never learns that this is a check, or what was changed.

   It writes its full report to a file under `NOTES` and sends back a line on how the opening
   task went, a line on what it set out to do, what it got done and what it couldn't finish, and
   a numbered list of findings, one line each, each marked with its kind when the round has more
   than one.

   From the line on what it got done, update in `NOTES/progress.md` each flow the round's aim passed
   through: worked, or failed with the finding that stopped it. That is how flows are ticked off
   without the tester knowing about them. Rounds that measure or audit walk no flows.

2. **Choose what to fix**, from that list. You decide; don't ask the user which findings to fix.
   If the opening task went badly, the last round's fix didn't work for a newcomer: that goes
   first. Then take what matters most to the people using the site. Leave out matters of taste,
   and anything that would change what the site is for, and anything outside the scope. Several
   small fixes in a round are fine. A security round is chosen the same way, with more to weigh:
   see "Security rounds" below.

   **Every finding you leave out needs its reason**, in a sentence the site's owner would accept
   ("a matter of taste: the tester preferred a darker green", "would change what the site is
   for: it asks for paid bookings", "outside the agreed scope"). Nothing a tester raised is
   dropped silently: what isn't changed is listed, with its reason, in that round's part of the
   record. Write the numbers and reasons in `NOTES/progress.md`.

3. **Start a fresh fixer** with the fixer brief: the report's path, the numbers of the findings
   to fix in order, the numbers of the findings you left out with the reason for each, and, when
   recording, the round's part heading (`## 3. Finding your booking again`) and its opening line
   on how it was tested ("Tested by someone new to the site, on a phone, trying to …", "Measured
   on the three busiest pages of the shop"). Note the part's number in `NOTES/progress.md`: the
   record is numbered by part, not by round, and a round whose tester raised nothing has no
   part.

   It fixes one thing at a time, takes each fix's evidence from the old and new site side by
   side, writes the record when recording, runs the project's checks, and commits. When
   recording, it ends the round's part with a "Found but not changed" list: the findings you
   left out and any it could not fix itself, each with its reason. It sends back each fix with
   its evidence, what it didn't fix and why, anything that needs a security
   review, and an opening task for the next tester. When it fixed what stopped a flow, mark that
   flow fixed in this round and part; the final pass walks it again.

   If you chose nothing to fix but the tester raised findings, still start a fixer, with no
   findings to fix: its job is then to write the round's part with that list.

4. **If the fixer flagged a fix** as changing the database, sign-in, or who may see or do what,
   start a reviewer with the "reviewer of a sensitive change" brief before going on. Problems it
   finds go to a new fixer.

5. **Check the round landed**, cheaply: `git status --short` shows nothing left over,
   `git log --oneline START..HEAD` shows the fixes, and, when recording, the record check passes
   (`node .claude/skills/change-record/scripts/check-record.mjs`). If the fixer said a check
   failed, or the record check fails, send a new fixer after it with what failed; don't dig into
   it yourself.

6. **Update `NOTES/progress.md` and tell the user how the round went**, briefly: how the check
   of the previous round's change went, what the tester found, and what was changed, with the
   evidence shown, not just named: attach the pictures by the paths the fixer gave (you don't
   need to open them; the fixer has), and put its tables in the message. Then say what was found
   and not changed, each with its reason. Then carry on to the
   next round without waiting, unless the user asked to approve each round.

## Security rounds: more to weigh, and a second review

A security round runs like any other: the reviewer reports, you choose, a fixer fixes. You don't
ask the user which findings to fix. But a mistaken security "fix" can lock people out of their
accounts, expose what was private, or lose data, so three things are different:

1. **The tester is a reviewer** who reads the code and probes the local test copy, for the
   features in the scope (the tester brief covers this). For each finding it confirmed there, it
   sends back what someone could do that they shouldn't, how serious it is, what would be
   changed to close it, and what that change could break. That is what you choose from,
   without reading its report.
2. **Weigh what a fix could break against what it closes.** Fix what is serious and can be
   closed without changing what the right people can do. Leave a finding unchanged, with the
   reason, when:
   - the fix could lock out people who should get in, or lose data, and that can't be ruled out
     on the test copy;
   - whether it is a problem depends on something only the owner knows (a page that may be
     public on purpose);
   - closing it needs something outside the repo: a key replaced, a setting in a hosting or
     database dashboard, an account only the owner has.
3. **Every fix from a security round gets a second review.** After the fixer, start a reviewer
   of a sensitive change on what it did. Problems it finds go to a new fixer. If a fix can't be
   made safe, have it taken back out, and treat the finding as not changed.

**Security findings that were not changed go to the owner in the chat, not into the repo.** A
written account of a weakness that is still open tells people how to misuse it, and the record
and the What's changed page may be read by more people than the owner. So for these findings
only:

- In the round's summary, and again in the closing summary, give the user each one in full: what
  someone could do, how serious it is, why you didn't change it, and what they would need to
  decide or do.
- In the record, the round's "Found but not changed" list says only how many there are and that
  they were reported to the site's owner directly. Nothing about what they are, and no reasons.
- A serious weakness the reviewer noticed outside the scope is one of them. Pass on its line as
  it came, and say that it was not looked into because it is outside the agreed scope.
- They never go into `NOTES` files a tester reads, a commit message, or the "Still to do" part.

Also:

- **A key or password found in the code or its history:** tell the user where it is, never copy
  its value into the chat, a record or a commit message, and say it has to be replaced with a
  new one by them, since removing it from the code doesn't un-publish it.
- **No recipes.** For what was fixed, the record says what is now protected in plain words, not
  how anyone could have got at it.

## Around the halfway point

With five rounds or more in all (people and other rounds together), start a code reviewer (its brief
is in `references/briefs.md`) on everything the rounds have changed, which is everything since
`AFTER_SETUP`. Choose from its findings as you would a tester's and send a fixer after them. When
recording, anything people would notice is a fix with its evidence, the rest goes under "Behind the
scenes", and what you left out is listed with its reason like any other round's.

## After the last round

1. **Walk every flow in the scope**, after the last round, against what "done" looks like for it.
   The rounds passed through only some flows, and a later fix can break one an earlier round
   found working; this is where each is tried on the site as the rounds left it.
   - Share the flows out among fresh testers, up to about eight each. Each task comes with what
     should have happened when it worked and the test account to sign in as. These testers see
     their own flows, but not the whole list, the scope, or what was changed. Leave out flows
     that can't be walked on a local copy.
   - Each is still a persona not used before, for whom those flows make sense. Alternate phone and
     computer, and give the core flows to the testers on a phone.
   - One tester at a time, and **put the test data back before each one** with the command the
     set-up agent gave you, so that none starts from what earlier agents booked, cancelled,
     deleted or changed. (A site that keeps no data on a server has nothing to put back: each
     browser window starts empty.)
   - A flow that needs two people is walked by one tester playing both, with two accounts in two
     browser windows.
   - **The load check.** The last of them is also handed the addresses of the pages the set-up
     agent opened in the areas left out, as a plain list to open signed out and signed in, with
     no word of why, and reports any that no longer loads. This is the one deliberate exception
     to a final-pass tester seeing nothing beyond its own flows. It is not a review of those
     pages: a fix to a shared piece can break a page nobody was testing, and this catches it.

   The tester brief says how to fill it in for this. Update each flow's state from what they send
   back. A task a tester couldn't finish comes back as a numbered finding, so you can choose it
   like any other. Choose from all they found as in any round, and send one fixer after it, with
   what you left out and why; a page that loaded at set-up and now fails is fixed (see "Keeping
   to the scope").

   **If that fixer changed anything, one more fresh tester checks it**, after the test data is put
   back: it walks again the flows that failed and were fixed, and repeats the load check. Nothing
   it finds is fixed. Each finding, and each flow still failing, is listed in the final check's
   "Found but not changed" as found after the last fix (in the chat when not recording), and
   shows in what was checked. So what is reported is what happened: every flow was walked after
   the last round, and those fixed after that were walked once more.

2. **When recording, start the finisher**, with what was not changed in each part and why, from
   `NOTES/progress.md` (for security findings, only how many), what was found after the last fix,
   the scope, and the coverage below. It checks that every part lists them, says in the record's
   opening what the scope was, adds a last part on what was checked, completes the record, runs the
   check, and reads the record on the What's changed page as its readers will.
3. **Give the user a closing summary**: the branch the work is on and the branch it was made from
   (and, if a session's branch was renamed, its old name, in case it is still on the remote to
   delete); what changed round by round; **what was checked**: every flow in the scope, as worked,
   fixed (in which round) and now works, still fails (with why; it is also among what wasn't
   changed), or couldn't be walked on a local copy (with why), said plainly as walked after the last
   round with those fixed afterwards walked once more; whether the pages of the areas left out still
   load; and the areas and flows left out, named as not checked; what testers raised that was not
   changed, and why; every security finding that was not changed, in full, with its reason and what
   they would need to decide or do; anything else they need to do (apply a database update, replace
   a key, set `SITE_REVIEW_PAGES=on` on the development site if they haven't yet, said again as the
   set-up agent gave it: where, in which settings, and how to tell it worked); and, when
   recording, where to read the record. Ask whether they want it pushed or a pull request opened
   (into the branch it was made from), if the session's rules haven't already settled that.

## Rules that hold throughout

- Testers report; fixers fix; you organise. A tester that fixes what it finds can no longer tell
  you whether the fix makes sense to a newcomer, and an organiser that reads everything runs out
  of room.
- The "before" is taken before the change is made. It is far harder to get afterwards.
- Evidence shows one fix: the same page, scroll position, test data and person on both sides of
  a pair; the same tool, page and settings on both sides of a table.
- Nothing is claimed that wasn't measured. A timing that varies as much from one load to the
  next as it differs between old and new is not an improvement to report.
- Phone screenshots unless the fix is about computers.
- Made-up people and data only. Test against a local copy or a development site, never
  production.
- Follow the project's own rules (`CLAUDE.md`, `AGENTS.md`) and put them, where they matter, in
  the briefs.
- What's changed and the site guide are about the site. Changes to the review process and its
  tools (the skills, the agents' instructions, the record format, the What's changed and Site
  guide pages' own code) get no record there and no mention in the guide; the record check leaves
  them out.
- After the opening questions, ask nothing until the closing summary: do what you would recommend, and
  say in the round's summary what you decided. The exceptions are a user who asked to approve each
  round, and a choice that reverting a commit can't undo (stored data, a live service, a message to a
  real person): leave that one undone, carry on with the rest, and put it to the user in the summary.
- You choose what gets fixed and say why the rest wasn't. The user is not asked to pick
  findings, and no finding disappears: each one is either fixed, with its evidence, or listed as
  not changed, with its reason.
- A round changes one thing, the person or the technique, not both. Every person checks all the
  "using the site" kinds chosen, and each technique or measuring kind has a round of its own, so
  that what one person found and another didn't says something about people, not about what they
  were asked to look for.
- The scope holds for every kind of round. What is outside it is not reviewed, not fixed unless the
  review itself broke it, and named at the end as not checked, so the owner never takes an area for
  checked when it wasn't.
- If a round's tester finds nothing worth fixing, say so and give the next round a different
  person, task or part of the scope rather than inventing changes. Stopping early with a reason is
  better than rounds of churn.

## Without a What's changed page

The user still gets before-and-after evidence for every fix; it just goes in the chat instead of
the repo. The set-up brief covers it: the set-up agent copies the scripts into `NOTES` rather
than the repo, and fixers save their pictures under `NOTES`. There is no record, so leave the
recording lines out of the briefs, skip the record check and the finisher, and in each round's
summary give each fix a short heading, one to three plain sentences on what was wrong and what
happens now, and its two pictures (Before first) or its table. After the fixes, list what was
found and not changed, each with its reason: with no record, the chat is the only place it is
written down. What was checked goes in the closing summary only.

At the end, mention once that the same process can keep a What's changed page in the repo, in
case they want it next time.
