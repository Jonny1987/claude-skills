---
name: site-review
description: Reviews a website or web app and improves it over several rounds - each round a fresh agent tests the site (as a real user, with a keyboard or screen reader, trying to break it, measuring its speed, reading it as a search engine, or reviewing its security) and reports what it found, another agent fixes it, and the next round's tester checks that fix before looking further. Use whenever the user asks Claude to review, audit, critique, test or improve their site or app AND make the changes itself - "review the site and fix what you find", "improve the UX", "make it accessible", "speed it up", "sort out the SEO", "check it for security problems", "polish the app", "make this better" - whether or not they say "iterations" or "rounds". Works in any project, on a branch of its own named site-review/DATE that starts from whichever branch the user had selected. It first asks what kinds of improvement they want, how many rounds to run, and whether to record the results, with before-and-after evidence, on a "What's changed" page that it adds to the repo.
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
- **Written briefs.** `references/briefs.md` in `SKILL` has one for each kind of agent: set-up,
  tester, fixer, reviewer, finisher. Read that file now. Each brief says what the agent reads,
  does, writes, and sends back.
- **Short returns.** A brief asks for a few lines back. Don't ask an agent to send you its
  report, a diff, or a picture; if you need more, ask it one specific question.
- **One agent at a time.** They share one working folder, one test copy of the site and one set
  of test data, so wait for each to finish before starting the next.
- **A fresh agent every time.** Never reuse a tester, and never give a tester another agent's
  report: someone who knows what was changed, or what is suspected, finds what they were told to
  find.

The few things you do read and run yourself are small: `git status`, `git log --oneline`, the
record check's result, and your own `NOTES/progress.md`.

If you have no way to start agents, tell the user the review will have to be shorter for it,
suggest three rounds, and play each role yourself in turn, still writing the notes files so that
you can pick the thread up from them.

## Start by asking three things

Ask before doing anything else, in one go (with the question tool if you have one, otherwise in
chat). Skip a question the request already answers ("speed it up" answers the first, "do five
rounds" the second).

1. **What kinds of improvement?** They can choose several. Offer all eight, each with its few
   words of explanation:

   | Kind                 | In a few words                                                                                                               |
   | -------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
   | Ease of use          | Getting things done: finding, signing up, confusing steps                                                                    |
   | Wording and content  | Unclear labels, error messages, empty screens, typos, tone                                                                   |
   | Look and consistency | Spacing, type, colours, layout on different screen sizes                                                                     |
   | Accessibility        | Keyboard-only use, screen readers, contrast, zoom                                                                            |
   | Things that break    | Odd input, double taps, the Back button, slow connections, other browsers                                                    |
   | Speed                | How fast pages load, heavy pictures and code                                                                                 |
   | Search and sharing   | What search engines read, how links look when shared                                                                         |
   | Security and privacy | Who can see or do what, sign-in, exposed keys. Each fix gets a second review; what is too risky to change is reported to you |

   If your question tool allows only a few choices per question, split them into two questions
   that each allow several answers: the first four ("what people see and do") and the last four
   ("behind the page"), and say the second may be left empty. If they don't choose, or say "you
   decide", use ease of use, wording and content, and things that break.

2. **How many rounds?** Offer 3 (a quick pass), 5, and 10 (thorough). Say in a few words what a
   round is: one fresh tester looking at one kind of improvement, then the fixes for what they
   found. More rounds take proportionally longer. If they chose more kinds than rounds, say so
   and ask whether to add rounds or which kinds matter most.

3. **Record the results on a What's changed page?**
   - **Yes.** Every fix is written up in plain language with before-and-after evidence (a pair of
     screenshots, or a table of measurements for fixes that can't be seen) and shown on a What's
     changed page linked from the main page of the development site (never the live one). Say
     plainly what this adds to the repo: the page itself, a `docs/changes/` folder of records and
     screenshots, a `change-record` skill under `.claude/skills/`, and a rule in the project's
     instructions so that later changes get recorded too.
   - **No.** The before-and-after evidence is shown with each round's summary in the chat, and
     nothing is added to the repo except the fixes themselves.

   **Don't ask this one when the repo already has `.claude/skills/change-record/`** (look; don't
   read it). The page is already set up there and the project's own rules say every change is
   recorded: record.

**Say where the work will go, in the same message:** on a branch of its own called
`site-review/YYYY-MM-DD`, started from the branch they have selected.

**If this session came with a branch of its own** (a cloud session does: it makes one, from the
branch the user picked, with a name such as `claude/…`), the review's branch is that branch
renamed, and the session's own rules usually say to push only to the branch it made. Renaming
changes where the work is pushed, so that is the user's to agree to. Ask it as one more question:
"Put the review on `site-review/YYYY-MM-DD`? This session's branch `NAME` would be renamed to
it." Skip the question when the branch is already called `site-review/…`, or when the user's
request or the project's instructions already say the session's branch may be renamed. If they say no, keep the session's branch as it is.

If there is nobody to ask, run ten rounds of ease of use, wording and content, and things that
break, record on a What's changed page only when the repo already has one, and leave a session's
own branch under the name it has.

If the user named an area to focus on (the sign-up flow, the phone layout), keep every round
inside it.

## Set up

1. **Make the notes folder**, outside the repo: a folder of its own in your scratch space (or
   `mktemp -d`). Everything below called `NOTES/…` goes in it.

2. **Put the review on a branch of its own, `site-review/YYYY-MM-DD`** (today's date; add `-2`
   if that name is taken, here or on the remote). It starts from where the user is now, because
   that is what they chose to have reviewed. Don't switch to `main`, `development` or any other
   branch first.
   - Run `git status --short`. If there are uncommitted changes, stop and ask the user whether
     to commit them first, set them aside, or stop: the review's "before" comes from the last
     commit, so it wouldn't include them.
   - **If the branch that is checked out is already called `site-review/…`** (the user may have
     named it themselves before asking), use it as it is and skip the two cases below.
   - **A session that came with a branch of its own** (a cloud session): that branch was made
     from the branch the user picked, so it is already the right starting point and only its
     name is wrong. If the user agreed, rename it, and cut its tie to the old name on the remote
     so that nothing is pushed there by habit:

     ```sh
     git branch -m site-review/YYYY-MM-DD
     git branch --unset-upstream
     ```

     Do it with git, as above. Commands the user types, such as `/branch` and `/rename`, aren't
     something you can run, and are documented as acting on the conversation, not on the git
     branch. From now on the review's branch is the one this session works on
     and pushes to, in place of the old name, under the session's same rules about when to
     push. Push it by name (`git push -u origin site-review/YYYY-MM-DD`), and put that in the
     fixers' briefs. Note the old name: if it is already on the remote it stays there with
     nothing on it, and the user may want to delete it.

     To name the branch it was made from, look for another branch that sits on the same commit
     (`git for-each-ref --points-at HEAD --format='%(refname:short)' refs/remotes refs/heads`,
     run before renaming; `development` and `origin/development` are one branch). If there is
     exactly one besides the session's own, that is it; otherwise call it "the branch you
     selected".

     If work from earlier in this session is already committed on the session's branch, don't
     rename it: ask whether to carry on there or to start `site-review/YYYY-MM-DD` from it.

   - **Any other session:** note the name of the branch that is checked out
     (`git branch --show-current`): that is the branch the review is made from, and where a
     pull request would go. Then `git switch -c site-review/YYYY-MM-DD`.
   - Note the review's branch and the commit it starts at (`git rev-parse HEAD`). That commit,
     `START`, is what the whole review is compared with, whatever branch it came from.
   - Follow the session's own rules about when to push. Without any, don't push and don't open a
     pull request unless the user asks.

3. **Start the set-up agent** with the set-up brief. It finds out how the project runs, gets the
   before-and-after evidence working (adding the What's changed page to the repo if the user
   said yes and it isn't there), makes up test people, and writes `NOTES/site.md` and
   `NOTES/for-testers.md` for the agents that follow. It sends back what the site is for, the
   kinds of people who use it and what each wants from it, the kinds of account, the main things
   people come to do, and anything it couldn't get working.

   When it has finished, note the commit the branch is now at as `AFTER_SETUP`
   (`git rev-parse HEAD`); the code reviewer looks at what changed after it.

   If something it couldn't get working makes a chosen kind impossible (no way to run the old
   and new site side by side; no production build for speed), tell the user now, with what is
   needed, and agree what to do before spending rounds on it. Pass on anything it decided that
   the user should know, such as where the What's changed page is visible. If it says the user
   must make a setting on their development site's build for the page to show there
   (`SITE_REVIEW_PAGES=on`, where that site's settings live outside the repo), tell them now
   what to set and where: the page is off unless a build is told to show it, so until they do,
   it shows nowhere but a local copy.

4. **Plan the rounds** and write the plan to `NOTES/progress.md`: for each round, its kind, and
   who the tester is, on what device, trying to do what (or which pages to measure or audit).
   - **A different person every round.** Every round in which the tester uses the site (ease of
     use, wording and content, look and consistency, accessibility, things that break) gets a
     persona of its own, drawn from the kinds of people who really use this site: who they are in
     life, why they have come today, and what they want to get done. "A retired teacher who
     wants to book a walking tour for her club of twelve", not "a new user". Give each a
     different role and a different aim, so that between them they want different things from
     the site and take different paths through it. No two rounds share a persona. If the set-up
     agent couldn't say who uses the site, ask the user rather than guess. Rounds that measure
     or audit (speed, search and sharing, security) have no persona; choose their pages from the
     paths the personas take.
   - **One kind per round.** Share the rounds between the chosen kinds, more to the ones the user
     stressed. With one kind chosen, every round is that kind, with a different person, device,
     task or part of the site each time.
   - **Order them so later work doesn't undo earlier evidence:** security first, so that every
     later tester uses the site with those fixes in place and anyone locked out by mistake is
     noticed; then things that break and ease
     of use, whose fixes change the most; then wording, look and accessibility; speed and search
     and sharing last, measured on the site as it will ship.
   - Between them the personas should cover the site: each kind of person it is for, people new
     to it and people coming back, each kind of account, a phone (most rounds), a computer, and
     the main things people come to do. A persona's aim is something that person would really
     want ("find something for Thursday evening and sign up for it"), not a feature to inspect.
   - Adjust the later rounds as you learn where the trouble is.

   Keep `NOTES/progress.md` up to date as you go: the branch and `START`, the answers to the
   three questions, the plan, and for each finished round what was fixed, what was not changed
   and why, and the next tester's opening task. If this conversation is ever cut short or
   summarised, that file is how you carry on.

## Each round

1. **Start a fresh tester** with the tester brief, filled in for this round's kind. From the
   second round on, give it the opening task the last fixer suggested, as part of what it came
   to do. It never learns that this is a check, or what was changed.

   It writes its full report to a file under `NOTES` and sends back a line on how the
   opening task went and a numbered list of findings, one line each.

2. **Choose what to fix**, from that list. You decide; don't ask the user which findings to fix.
   If the opening task went badly, the last round's fix didn't work for a newcomer: that goes
   first. Then take what matters most to the people using the site. Leave out matters of taste,
   and anything that would change what the site is for. Several small fixes in a round are fine.
   A security round is chosen the same way, with more to weigh: see "Security rounds" below.

   **Every finding you leave out needs its reason**, in a sentence the site's owner would accept
   ("a matter of taste: the tester preferred a darker green", "would change what the site is
   for: it asks for paid bookings"). Nothing a tester raised is dropped silently: what isn't
   changed is listed, with its reason, in that round's part of the record. Write the numbers and
   reasons in `NOTES/progress.md`.

3. **Start a fresh fixer** with the fixer brief: the report's path, the numbers of the findings
   to fix in order, the numbers of the findings you left out with the reason for each, and, when
   recording, the round's part heading (`## 3. Finding your booking
again`) and its opening line on how it was tested ("Tested by someone new to the site, on a
   phone, trying to …", "Measured on the three busiest pages").

   It fixes one thing at a time, takes each fix's evidence from the old and new site side by
   side, writes the record when recording, runs the project's checks, and commits. When
   recording, it ends the round's part with a "Found but not changed" list: the findings you
   left out and any it could not fix itself, each with its reason. It sends back
   each fix with its evidence, what it didn't fix and why, anything that needs a security
   review, and an opening task for the next tester.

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

1. **The tester is a reviewer** who reads the code and probes the local test copy (the tester
   brief covers this). For each finding it confirmed there, it sends back what someone could do
   that they shouldn't, how serious it is, what would be changed to close it, and what that
   change could break. That is what you choose from, without reading its report.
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
- They never go into `NOTES` files a tester reads, a commit message, or the "Still to do" part.

Also:

- **A key or password found in the code or its history:** tell the user where it is, never copy
  its value into the chat, a record or a commit message, and say it has to be replaced with a
  new one by them, since removing it from the code doesn't un-publish it.
- **No recipes.** For what was fixed, the record says what is now protected in plain words, not
  how anyone could have got at it.

## Around the halfway point

With five rounds or more, start a code reviewer (its brief is in `references/briefs.md`) on
everything the rounds have changed, which is everything since `AFTER_SETUP`. Choose from its findings as you would a tester's and send a
fixer after them. When recording, anything people would notice is a fix with its evidence, the
rest goes under "Behind the scenes", and what you left out is listed with its reason like any
other round's.

## After the last round

1. **One broad pass over the whole site** by two fresh testers, each a persona not used before,
   one on a phone and then one on a computer (the tester brief says how to fill it in for this). It is there to catch anything
   the rounds broke. Choose from what the two of them find as in any round, and send one fixer
   after it, with what you left out and why.
2. **When recording, start the finisher**, with what was not changed in each part and why, from
   `NOTES/progress.md` (for security findings, only how many). It checks that every part lists
   them, completes the record, runs the check, and reads the record on the What's changed page
   as its readers will.
3. **Give the user a closing summary**: the branch the work is on and the branch it was made
   from (and, if a session's branch was renamed, its old name, in case it is still on the remote
   to delete); what changed round by round; what testers raised that was not changed, and why;
   every security finding that was not changed, in full, with its reason and what they would
   need to decide or do; anything else they need to do
   (apply a database update, replace a key, set `SITE_REVIEW_PAGES=on` on the development
   site's build if they haven't yet); and, when recording, where to read the record. Ask
   whether they want it pushed or a pull request opened (into the branch it was made from), if
   the session's rules haven't already settled that.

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
- You choose what gets fixed and say why the rest wasn't. The user is not asked to pick
  findings, and no finding disappears: each one is either fixed, with its evidence, or listed as
  not changed, with its reason.
- If a round's tester finds nothing worth fixing, say so and give the next round a different
  person, task or part of the site rather than inventing changes. Stopping early with a reason is
  better than rounds of churn.

## Without a What's changed page

The user still gets before-and-after evidence for every fix; it just goes in the chat instead of
the repo. The set-up brief covers it: the set-up agent copies the scripts into `NOTES` rather
than the repo, and fixers save their pictures under `NOTES`. There is no record, so leave the
recording lines out of the briefs, skip the record check and the finisher, and in each round's
summary give each fix a short heading, one to three plain sentences on what was wrong and what
happens now, and its two pictures (Before first) or its table. After the fixes, list what was
found and not changed, each with its reason: with no record, the chat is the only place it is
written down.

At the end, mention once that the same process can keep a What's changed page in the repo, in
case they want it next time.
