# Changes

Every change made to the skills in this repository, newest first, with the reason for it.

The first commit holds the `site-review` skill as it stood on 28 November 2026. The entries below
that date describe how it got there; the earlier versions themselves were not kept, so they are
described here and not available as commits. From the first commit on, each change is its own
commit and gets an entry here.

## What has and hasn't been tested

- **Tested:** every script, run from the packaged skill against small test sites with an old and
  a new copy side by side: matched screenshot pairs, the three kinds of measurement, the record
  checker, the installer, and marking where a branch starts. The scripts were also tried against
  a second real project built very differently from the first.
- **Not yet tested:** a complete review run from start to finish with live agents. The written
  instructions (the main skill file, the briefs, the set-up guide) have been read through cold
  by a fresh agent but not yet followed in a real run. Uploading the skill to claude.ai, and the
  branch rename in a real cloud session, are also untried.

## 28 November 2026

### Set-up keeps what a project already has

A project can already have a What's changed page, records in `docs/changes/` or rules about
reviewing, and still not have the `change-record` skill. The set-up guide assumed it was starting
from nothing.

- The guide now says to look first, keep what is there, and add only what is missing (usually
  drawing before-and-after tables on the existing page).
- Existing records written before these rules are not rewritten. The cut-off setting `pairsFrom`
  is set so that they are only held to what the page needs to show them.
- If nothing a visitor sees changed during set-up, its record has only a "Behind the scenes"
  part, and the same-code check is the proof that the tools work.
- Existing project instructions about reviewing in rounds are brought into line, and any line
  that would tell a tester what its opening task is for is removed and reported.

### Updating an older copy of `change-record` keeps the project's details

The instruction for bringing an older copy up to date replaced its scripts wholesale. An early
copy keeps its project details inside those scripts (how to sign in, the time zone) and may have
a working test-data script, all of which would have been lost.

- The details are now carried into `config.mjs` before the scripts are replaced.
- The project's running notes and test-data script are kept.
- Project-specific rules in the old instructions move to the project's own instructions.
- Every existing record must still pass the checker afterwards.

### Full re-test of the packaged skill, and a clearer message

Everything was run again from the packaged zip. One message changed: after leaving rows out of a
table because the difference could be chance, the measuring tool ended with "Nothing measured
here differs", which contradicted the list it had just printed. It now says "Nothing else
differs".

## 27 November 2026

### Fixes from trying the tools on a second, very different project

The first project was a React site with a build step and a hosted database. The second was plain
JavaScript with no build step, its code in a subfolder, and a local database kept inside each
checkout. Running the tools against it, without running a review, found one bug and six
assumptions.

- **Bug: layout jumps were sometimes dropped.** Two copies of the same code scored 0.00 and 0.46.
  The tool skipped shifts the browser marked as "just after input", and a scripted browser sets
  that mark unpredictably. It now counts every shift.
- **Differences that could be chance are left out of the table**, for every measurement, with a
  note saying which and why. Before, the tool only warned, and only for timings.
- **The installer warns when `.gitignore` would ignore the skill's folder**, and prints the lines
  that make that one folder tracked.
- **Sites with no build step:** speed is measured on the ordinary local copy, and the What's
  changed page is served by a small local script so that nothing is published.
- **A database kept inside each checkout:** both copies are pointed at one shared folder.
- **Installing must not change tracked files:** the lock-file-respecting install is used, and
  set-up checks that nothing tracked changed.
- **A same-code check before any round:** with both copies on the same commit, the screenshot tool
  must refuse identical pictures and the measuring tool must report no difference.
- **Testers say what they could not judge** from a browser, such as how a sound comes across.
- New troubleshooting notes for sign-in limits and for letters showing as empty boxes.
- Example wording carried over from the first project was replaced with neutral examples.

### A persona for every round in which an agent uses the site

Only ease-of-use rounds gave the tester a person to play, and that person was thin (new or
returning, which device).

- Every round in which an agent uses the site now gets its own persona, drawn from the kinds of
  people who really use it: who they are in life, why they came today, and what they want to
  get done. No two rounds share one.
- The set-up agent reports who uses the site; if it can't tell, the user is asked.
- Rounds that measure or audit (speed, search and sharing, security) have no persona and choose
  their pages from the paths the personas take.

### The review always goes on a branch called `site-review/DATE`

A cloud session makes a branch of its own when it starts, so the rule "use the session's branch"
meant a `site-review` branch was never created there.

- On a computer, the skill makes `site-review/DATE` from the branch that is checked out.
- In a cloud session it renames the session's branch with git, after asking, because renaming
  changes where the work is pushed. A line in the project's instructions can pre-approve it.
- A branch already called `site-review/…` is used as it is.

## 26 November 2026

### The main agent organises; separate agents test and fix

A review of several rounds reads far more than one conversation can hold.

- The main agent now only asks, plans, chooses what to fix and reports. A set-up agent, a fresh
  tester and a fresh fixer for each round, reviewers and a finisher do the work from written
  briefs, write their detail to a notes folder outside the repo, and send back a few lines.
- The work goes on a new branch made from whichever branch is checked out, and the record
  checker compares with the commit that branch started at (`check-record.mjs --mark-start`).
- A fresh agent read the instructions cold, as each role in turn, and found fourteen gaps, all
  fixed. The two that mattered most let a tester learn what had been changed: the What's changed
  link showing on the test copy, and a line the set-up step wrote into the project's
  instructions.
- The scripts keep working when their output is cut short.

### Eight kinds of improvement, measured fixes, and the name `site-review`

The skill only looked at ease of use, and a fix with nothing to see had no evidence.

- A third opening question asks what kinds of improvement are wanted: ease of use, wording and
  content, look and consistency, accessibility, things that break, speed, search and sharing,
  security and privacy. Each has its own kind of tester.
- A fix that can be measured but not seen gets a Before/After table in place of screenshots. The
  record format, the checker and the example page all handle tables.
- A measuring tool, `measure-pair.mjs`, measures the old and new site the same way: loading
  speed, what an accessibility checker finds, and what search engines and link previews are told
  (with a picture of roughly how a shared link looks).
- Security findings are reported to the owner first, and nothing about sign-in or permissions
  is changed without their say-so.
- Renamed from `ux-iterations` to `site-review`.

### One self-contained skill that works in any project

The first version was a kit that had to be copied into each repo and set up with a prompt.

- It became one skill that lives with the person, not the project, and is triggered by asking
  for a review.
- It asks how many rounds to run, and whether to record the results on a What's changed page.
  With "yes" it adds the page and the recording tools to the repo; with "no" the before-and-after
  evidence goes in the chat and nothing but the fixes is added.
- An installer script copies the recording tools into a repo, or into a scratch folder.

### Starting point

The skill began as a project-specific way of recording changes with before-and-after screenshots,
and a set of rules for improving a site over several rounds of user testing by fresh agents.
Everything particular to that project was moved out of the scripts into one settings file,
`config.mjs`, and a notes file for a set-up step to fill in.
