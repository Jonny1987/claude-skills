# Set up

The second part of a review, done once, after the questions in `references/look-then-ask.md` are
answered and before the first round. `SKILL` is the skill's folder and `NOTES` the notes folder,
as in `SKILL.md`.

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
     no persona; "Keeping to the scope" in `SKILL.md` says what each examines.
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

With the plan written, go back to `SKILL.md` and carry on from "Keeping to the scope".
