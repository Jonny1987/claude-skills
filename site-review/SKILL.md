---
name: site-review
description: Reviews a website or web app and improves it in rounds - in each, a fresh agent tests the site in one particular way (as a real user, with a keyboard or screen reader, trying to break it, measuring its speed, reading it as a search engine, or reviewing its security) and reports what it found, and another agent fixes what was chosen, with before-and-after evidence of each fix. Use whenever the user asks Claude to review, audit, critique, test or improve their site or app AND make the changes itself - "review the site and fix what you find", "improve the UX", "make it accessible", "speed it up", "sort out the SEO", "check it for security problems", "polish the app", "make this better" - whether or not they say "iterations" or "rounds". Works in any project, on a branch of its own named site-review/DATE that starts from whichever branch the user had selected. It first looks over the site and asks the user a few questions, among them what kinds of improvement they want, how many people should try the site, and whether to record the results on a "What's changed" page that it adds to the repo.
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

If you have no way to start agents, tell the user the review will have to be shorter for it,
suggest three people, and play each role yourself in turn, starting with the survey, still
writing the notes files so that you can pick the thread up from them.

## Look, then ask

You can't offer a choice of what to review until something has looked at the site, so a quick
survey of its code comes before any question. Tell the user in a line that you are taking a few
minutes to look at the site first.

1. **Make the notes folder**, outside the repo: a folder of its own in your scratch space (or
   `mktemp -d`). Everything below called `NOTES/…` goes in it.

2. **Start the survey agent** with the survey brief. It only reads the repo: it doesn't run the
   site, needs no test copy, changes no file, and should take minutes. It writes
   `NOTES/flows.md`, the list of every **flow** on the site: one thing a person comes to do, with
   who does it, what they do, and what "done" looks like, which is what has happened when it
   worked ("the customer's booking is confirmed, and the guide sees them on the tour's list"),
   not the exact words on screen. It sends back what the site is for; the site's **areas**,
   about five to twelve, in plain words ("browsing tours", "booking", "your bookings",
   "account"), each with what it lets people do, how many flows it has, and whether it looks core
   or secondary and why; which areas it recommends as the core, usually two to four, without
   which the site would have no point; anything that looks hidden or unfinished; and the public
   pages. Read `NOTES/flows.md`: you need it to ask about the scope and to plan the rounds.

Then ask four things, in one go (with the question tool if you have one, otherwise in chat).
Skip a question the request already answers ("speed it up" answers the first, "the sign-up
flow" the second, "do five rounds" the third).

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

   The kinds fall into three groups by what drives the findings, and the groups decide how the
   rounds are counted (question 3):
   - **Using the site:** ease of use, and wording and content. Who the person is and what they
     want drives what they find. Every person who tries the site checks all of these that were
     chosen, in the same round: a real visitor doesn't meet a confusing step and an unclear label
     as separate things.
   - **A technique:** accessibility, things that break, and look and consistency. A deliberate
     method drives the findings (keyboard and screen reader, misuse on purpose, screenshots at
     several widths), one an ordinary visit wouldn't use, so each gets a round of its own. Its
     tester still plays a person.
   - **Measuring:** speed, search and sharing, and security and privacy. Pages or code are
     examined, with no person to play, and each gets a round of its own.

2. **Which parts of the site?** Offer:
   - **The core areas** (recommended), naming the ones the survey recommended ("browsing tours
     and booking").
   - **Everything**: say how many areas and flows that is, and that it takes proportionally
     longer.
   - **Let me choose**, followed by the areas to tick. If your question tool allows only four
     choices per question, split the areas the way the kinds are split above, into questions of
     up to four that each allow several answers, or give them as a numbered list in chat to
     answer with numbers. Put the core areas first and mark each "(recommended)", so the owner
     starts from the survey's choice and adds to it or takes from it. A question tool can't tick
     boxes in advance, so say that ticking nothing means the core areas.

   The core areas are the default. If they don't choose, say "you decide", or tick nothing in
   the list, the scope is the core areas the survey recommended; say so in your next message,
   naming them, so that it is never a surprise what was left out.

   In the message that asks, show the areas with their flows, one line each, so the owner can add or
   strike lines by replying. For a large site, show the flows of the core areas and only how many
   the others have. Show flows that look hidden or unfinished marked as such: they are left out,
   even with "Everything", unless the owner says to include them. Say plainly: "Features you leave
   out are not checked in any way, including for security, even if their code is live, apart from a
   search of the whole repo for exposed keys and out-of-date packages." (Leave out the part after
   "live" when security isn't among the kinds.) Give sizes in flows, rounds and final-pass testers
   (one for about every eight flows in the scope; see "After the last round"), never in time or
   cost, which you can't know: "Everything: 9 areas, 64 flows, about 8 testers at the end. The core
   areas: 3 areas, 21 flows, 3 testers at the end."

   **If the request named a part of the site** (the sign-up flow, the checkout), that is the scope:
   skip this question, and say in the same message which areas and flows it covers and that the
   rest won't be checked.

3. **How many people should try the site?** Offer 3 (a quick pass), 5, and 10 (thorough). Say
   in a few words what that means: each is a different person with an aim of their own, who uses
   the site and reports whatever got in their way, followed by the fixes for what they ran into.
   More people take proportionally longer. Then give the total: the people, plus one round for
   each technique or measuring kind chosen ("5 people, plus one round each for accessibility and
   speed: 7 rounds"). When the request already named the kinds, give it in the same message;
   otherwise say how it is counted there, and give the total in your next message, once the
   kinds are known. The owner may ask for more rounds of a technique
   kind; each further one applies it to different flows, with a different person and device. If
   the scope has many more flows than the people can pass through, say that they will reach only
   some of them and the final pass walks every one.
   - If no "using the site" kind was chosen, skip this question: each chosen kind gets one round,
     and a technique kind more if the owner asks. When the kinds aren't known yet, ask it all the
     same, and say it doesn't apply if neither ease of use nor wording and content is chosen.
   - A request that says "do five rounds" or "five rounds of ease of use" answers it: read it as
     five people when a "using the site" kind is among the kinds, and say what the total comes
     to. When none is, read it as that many rounds in all, the ones beyond one for each chosen
     kind going to the technique kinds.
   - If they don't choose, or say "you decide", use 5 people.

4. **Record the results on a What's changed page?**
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
request or the project's instructions already say the session's branch may be renamed. If they
say no, keep the session's branch as it is.

If there is nobody to ask, review the core areas the survey recommended with ten people using the
site (ease of use, and wording and content) plus one round of things that break, eleven rounds in
all, record on a What's changed page only when
the repo already has one, and leave a session's own branch under the name it has.

**Mark the scope in `NOTES/flows.md`**: every flow is marked "in scope" or "left out", and no line
is ever deleted, so that what was left out can still be named at the end. A line the owner struck is
marked "left out" even when its area is in; a line they added goes in its area, marked "in scope"; a
flow the survey marked hidden or unfinished is "left out" unless they included it. An area is in the
scope when any of its flows are. Note the scope in `NOTES/progress.md` too.

## Set up

1. **Put the review on a branch of its own, `site-review/YYYY-MM-DD`** (today's date; add `-2`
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

2. **Start the set-up agent** with the set-up brief. It finds out how the project runs, gets the
   before-and-after evidence working (adding the What's changed page to the repo if the user
   said yes and it isn't there), and writes `NOTES/site.md` and `NOTES/for-testers.md` for the
   agents that follow. Once the site runs, it checks the flows marked "in scope" against the
   real site: it corrects those that aren't as described, adds any the survey missed in the
   areas in the scope (never putting back a line marked "left out"), marks those that can't be
   walked on a local copy and why, and makes the test people and data needed to walk every flow
   in the scope, including a second account for flows that need two people. It saves that test
   data as a baseline, with one command that puts it back. It also opens each page of the areas
   left out once and notes which load, for a check at the end. The flow list stays out of
   `NOTES/for-testers.md`. It sends back the kinds of people who use the site and what each wants
   from it, the kinds of account, what it changed in the flow list, the flows in the scope that
   can't be walked on a local copy and what would make them walkable, the command that puts the
   test data back, and anything it couldn't get working.

   **Have the switch checked.** If the set-up agent added the What's changed page, or changed how
   it is switched on, start a reviewer with the "reviewer of the switch" brief before anything
   else. Records and screenshots are not for the public, and the agent that built the switch is
   the wrong one to judge it. The reviewer looks for any way the team's pages could reach a copy
   of the site that wasn't given the setting, or the live site, and checks that a development site
   made later would show them by the setting alone. Problems it finds go to a new agent with the
   brief that follows the reviewer's, and the reviewer is then started once more. Whatever is
   still open after that, tell the user now, with what it means for them (usually: make the
   setting on no hosted site until it is put right), and say it again in the closing summary. Pass
   on what the reviewer couldn't try as well.

   When that is done, note the commit the branch is now at as `AFTER_SETUP`
   (`git rev-parse HEAD`); the code reviewer looks at what changed after it.

   If something it couldn't get working makes a chosen kind impossible (no way to run the old and
   new site side by side; no production build for speed), tell the user now, with what is needed,
   and agree what to do before spending rounds on it. Tell them now, too, which flows in the
   scope can't be walked on a local copy and what would make them walkable (a key that works on a
   local copy, a tool that catches the site's emails), so that they can provide it before rounds
   are spent; otherwise those flows are reported at the end as not walked. Pass on anything it
   decided that the user should know, such as where the What's changed page is visible. If it
   says the user must make a setting on their development site for the page to show there
   (`SITE_REVIEW_PAGES=on`, where that site's settings live outside the repo), tell them now, in
   its words: what to set, on which site, in which of the host's settings, when it takes effect
   and how to tell it worked. The page is off unless told to show, so until they do, it shows
   nowhere but a local copy. If it made the setting itself in the repo, tell them there is
   nothing to set and when the page will show. If it says the page can only be seen on a local
   copy for now (there is no development site, or nothing reads the switch when the site is
   published), tell them that just as plainly, with what it would take to see it online, so that
   they don't make a setting on their host that does nothing or, on the live site, shows the page
   to every visitor. With no development site, say that one made later needs only the setting, and
   pass on its warning about what such a site may share with the live one (the database, stored
   files, keys). Say, too, whether the live site would refuse the setting or whether only their
   care keeps it off.

3. **Plan the rounds** and write the plan to `NOTES/progress.md`: for each round, its kind (or, for
   a person using the site, the "using the site" kinds chosen); who the tester is, on what device,
   trying to do what; and which flows in the scope that aim should pass through (or, for a round
   that measures or audits, which pages or features in the scope it examines).
   - **A different person every round.** Every round with a person in it (each person using the
     site, and the technique rounds: accessibility, things that break, look and consistency) gets
     a persona of its own, drawn from the kinds of people who really use this site: who they are in
     life, why they have come today, and what they want to get done, an aim drawn only from
     flows in the scope. "A retired teacher who wants to book a walking tour for her club of
     twelve", not "a new user". Give each a different role and a different aim, so that between
     them they want different things from the site and take different paths through it. No two
     rounds share a persona. If the set-up agent couldn't say who uses the site, ask the user
     rather than guess. Rounds that measure or audit (speed, search and sharing, security) have
     no persona; "Keeping to the scope" below says what each examines.
   - **One round for each person, and one for each other kind.** Each person's round covers every
     "using the site" kind chosen: the tester stays one person with one aim, reports whatever got
     in their way, and marks each finding with its kind. When wording and content is among them,
     the tester also deliberately reaches the screens people see when something goes wrong or
     there is nothing yet, as that kind's section says. Each chosen technique kind and each
     chosen measuring kind has one round of its own, and a technique kind more if the owner asked
     for them, each further one on different flows with a different person and device. Never
     split the "using the site" kinds between people: a different person is how the review finds
     what another missed, and that only works when each person looks for the same things.
   - **Order them so later work doesn't undo earlier evidence:** security first, so that every
     later tester uses the site with those fixes in place and anyone locked out by mistake is
     noticed; then things that break, whose fixes change how the site behaves under the people
     who follow; then the people using the site, whose fixes change the most of what people see
     and do; then look and consistency and accessibility, which check the screens those fixes
     left; speed and search and sharing last, measured on the site as it will ship.
   - **Between them, the rounds pass through as many flows in the scope as they can**, core flows
     first, and the personas cover each kind of person the site is for, people new to it and people
     coming back, each kind of account, a phone (most rounds) and a computer. A persona's aim is
     something that person would really want ("find a waterproof jacket in his size and have it
     delivered by Friday"), chosen so that it takes them through one or more flows; it is not a list
     of flows or a feature to inspect. The tester is never told which flows its aim passes through,
     or that there is a list: rounds are for finding what nobody thought to look for, and the final
     pass is where the list is walked.
   - Adjust the later rounds as you learn where the trouble is.

   Keep `NOTES/progress.md` up to date as you go: the branch and `START`, the answers to the
   four questions (the scope as the areas in it and what was left out), the plan, each flow in
   the scope with where it stands (not walked yet; worked; failed, with the finding; fixed in
   round N, part P of the record; can't be walked on a local copy, with why), and for each
   finished round the number of its part in the record, what was fixed, what was not changed
   and why, and the next tester's opening task. If this conversation is ever cut short or
   summarised, that file is how you carry on.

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
