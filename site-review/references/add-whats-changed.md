# Adding What's changed to a repo

Follow this when the user asked for results on a What's changed page and the repo doesn't have
`.claude/skills/change-record/` yet. It is done once per project. Afterwards:

- every set of changes is written up in `docs/changes/` in plain language, with before-and-after
  evidence for each fix: a pair of screenshots, or a table of measurements when the fix can't be
  seen (the `change-record` skill, now in the repo);
- those records are shown on a **What's changed** page, linked from the main page of the
  development site.

**Some of this may be there already.** A project can have a What's changed page, a
`docs/changes/` folder with records in it, or rules about recording, and still not have the
skill (it was set up by hand, or the skill was removed). Look first, in step 1, and in each step
below keep what is there and add only what is missing. Never rebuild a page or rewrite a record
that already works.

"This skill's folder" below is the folder holding the `site-review` skill. The scripts it
copies in are tested and project-neutral; what is particular to the project goes in one config
file and one reference page, which you fill in here. Do the steps in order and don't skip step 7:
a set-up that hasn't taken a real pair hasn't been shown to work.

Follow the project's own rules (`CLAUDE.md`, `AGENTS.md`) throughout. If the project is managed by
a platform that owns some files or the database, work within that.

## 1. Look before you change anything

Find out, and tell the user in a few lines:

- what the site is built with, how it is started locally, and on which port;
- whether it has accounts, and where its data lives (nowhere, the browser, a local database, a
  hosted backend);
- whether there is a development or staging site separate from the live one, and how a build knows
  which it is;
- whether the live site is served from the same build as the development or staging one (a build
  made once and promoted from staging to live, say). If it is, a switch read while building
  would publish everything the moment that build went live, so step 5 needs another way;
- where that development or staging site's build settings live: in the repo (a CI workflow, a
  config file) or outside it (a hosting dashboard). The page is switched on there by a setting
  (step 5), so you need to know whether you can make it yourself or the owner has to;
- which branch work is merged into.

One thing is the owner's to decide: **where the What's changed page is visible.** If you can ask
them, ask: on a separate development or staging site only (recommended when there is one), or
locally only. Never offer the live site, not even at an unlisted address: an address nobody links
to is still public, and a record's screenshots can be found. If you can't ask
(you are an agent working from a brief), take the cautious choice and say in your report what
you chose and that it can be changed: the development or staging site only when there is one,
and otherwise only in a local copy started with the page switched on, never on the live site.

## 2. Copy the change-record skill into the repo

From inside the repo:

```sh
node "<this skill's folder>/whats-changed/install.mjs"
```

It copies the skill to `.claude/skills/change-record/` and writes `docs/changes/README.md`, and
leaves alone anything already there. Read `.claude/skills/change-record/SKILL.md` now.

If it prints a warning that the repository's `.gitignore` ignores the skill's folder, change
`.gitignore` as the warning says, so that this one folder is tracked and everything else under
`.claude/` stays ignored, and say in your report that you did. A skill that isn't committed is
gone the next time the repo is cloned, and the rule in step 6 would point at nothing.

If you were told the commit this work starts at, mark it straight away, so that the record check
compares the branch with that commit and not with some other branch:

```sh
node .claude/skills/change-record/scripts/check-record.mjs --mark-start <that commit>
```

## 3. Fill in `.claude/skills/change-record/config.mjs`

Set `seenByPeople`, `locale` and `timezone` for this project, add the files of the What's changed
page and the Site guide (its route, the markdown reader, the development-site strip) to
`notRecorded`, and `baseBranches` to the branch
finished work is merged into (it is only used for a branch nobody marked the start of; this
review's branch has its start marked, so it is compared with the commit it was made from,
whichever branch that was on). Set `hydration` to
`"react"` if the server sends pages that React then attaches to. Write `signIn` against this
site's own sign-in screen (or leave it if there are no accounts).

If `docs/changes/` already holds records, run `check-record.mjs --all` now. Records written
before these rules may fail only because their fixes have no before-and-after pairs. Don't
rewrite them: set `pairsFrom` in `config.mjs` to the day after the newest such record, so that
older ones are only held to what the page needs to show them, and run it again until every
existing record passes. If `docs/changes/README.md` was already there, the copy step left it
alone: compare it with the skill's `assets/changes-README.md` and bring across what it lacks
(the part on before-and-after tables, and where the scripts now live), keeping anything the
project added.

## 4. Get the test copy running, and write down how

Work through `.claude/skills/change-record/references/test-copy.md`. For every `TODO(setup)`, work
out the commands for this project, **run them**, and replace the TODO with what worked. Delete
the note at the top when none are left. In particular:

- the site as it is on one port and a second checkout of it (a git worktree outside the repo) on
  another, both started and answering;
- if speed is among the kinds of improvement chosen, the commands that build and serve a
  production build of each;
- local test data both read, when the site keeps data on a server, and a
  `scripts/test-data.sh save|restore FILE` that puts it back exactly
  (`test-data.supabase-example.sh` is a working example for local Supabase; delete it if it
  doesn't apply). Never point any of this at production;
- a made-up test person, and `signIn` signing them in from a steps file;
- leave the TODO about hiding and showing the team pages until step 5 has built them.

If something can't be run where you are (no Docker, say), write what is needed and tell the user,
rather than leaving commands you haven't tried.

## 5. Build the What's changed page

If the project already has a page that shows the records in `docs/changes/`, keep it. Check it
against the list in the page example's README and add only what it lacks, which is usually
drawing before-and-after tables; then go to the paragraph below about hiding and showing it.

`<this skill's folder>/whats-changed/page-example/README.md` lists what the page has to do and
explains the example files beside it. They are an example from another project, not files to
copy in as they are. The page has to draw before-and-after tables as well as pictures. Build the
page with what this project already uses, in its own style, reusing the site's header, colours
and components.

**The page is off unless a build is told to switch it on.** The page, its link, the records and the
screenshots are built in only when the build is given `SITE_REVIEW_PAGES=on`, exactly that value
(or, in the two cases below where it is read when the server starts, served only then). Missing,
empty or any other value (`true`, `yes`, a typo) means off. The reason is what happens when a
setting goes wrong: a switch that is on unless told otherwise publishes the records and screenshots
the first time the live site's setting is missing or misspelt, while one that is off unless told
otherwise only hides a page from the team, who notice and put it right. This holds locally too: a
plain local start, with nothing set, is the hidden copy that testers use, and only a copy started
for reading a record sets the variable. The development or staging site's build sets it, in the
place you found in step 1. `SITE_REVIEW_PAGES` is this skill's name for the switch; if the project
already has a switch of its own, keep its name, but it must fail closed the same way.

How that is done depends on how the site is made:

- **A site with a build step** reads `docs/changes/` while building only when the switch is on,
  and otherwise leaves all of it out of what it builds (the example does this with a build-time
  flag).
- **A site whose live copy is the same build as its development or staging copy** (one build,
  promoted from staging to live): a switch read while building can't tell the two apart, so the
  page would go live with the build. Either keep the page local only, or have the server read
  `SITE_REVIEW_PAGES` when it starts, not when the site is built, under the same rule (off
  unless it is exactly `on`), and set it only on the development or staging server.
- **A site drawn by a server, with no build step** (the server makes each page as it is asked
  for): the server reads `SITE_REVIEW_PAGES` when it starts, under the same rule, and serves the
  page, its link, the records and the screenshots only when it is exactly `on`.
- **A site with no build step**, whose files are served just as they are in the repo, can't read
  a folder at build time, and anything put in its published folder goes live. Don't generate the
  page into that folder. Write a small script, kept with the project's other scripts, that
  serves the page on a port of its own by reading `docs/changes/` each time it is asked. Nothing
  is generated and nothing is published. Show the link to it on the main page only when a
  person has switched it on for their own browser (for example by opening the site once at an
  address ending `?team=1`, which the browser then remembers), never by default: the test copy
  and every picture must look like the live site. This is already off unless switched on, one
  browser at a time, so it satisfies the rule above as it is, with no build setting to make.
- **Plain JavaScript, no TypeScript or React:** rewrite the example's two dependency-free
  readers (`change-records.ts`, `simple-markdown.ts`) as plain JavaScript and draw the page with
  ordinary HTML and the site's own stylesheet. Still never insert a record's text as HTML.

Link it from the main page of the development site, somewhere seen on every visit.

**An existing page that is on unless told otherwise** (it is left out only when a build says it
is the live one) is flipped to the rule above only if the development site's setting can be made
in the repo in the same change, such as a line in the CI workflow that builds that site.
Otherwise leave it as it is: flipped, the page would silently disappear from the development
site until someone set the variable there. Tell the owner exactly what to set
(`SITE_REVIEW_PAGES=on`), where (the development site's build settings you found in step 1), and
what to change in the code afterwards to flip it. Either way, say in your report which you did.

A plain local start, with nothing set, is the copy with the page and its link hidden, exactly as
the live site looks; a start with `SITE_REVIEW_PAGES=on` is the one with them showing. Agents who
test the site for a review use the hidden copy, so that they see what visitors see and learn
nothing of what was changed. Now go back to `references/test-copy.md` and fill in how to start
each (step 4 left that TODO for now), with the showing one on a third port of its own.

**Prove the switch works**, by looking at what would be published rather than trusting the code:

1. Start or build the site with nothing set. The page's address answers "not found", no link to
   it shows on the main page, and no record and none of its screenshots is in what would be
   published (for a site with a build step, look through the build's output).
2. Do it again with a wrong value, for example `SITE_REVIEW_PAGES=true`. The same three things
   hold.
3. Then with `SITE_REVIEW_PAGES=on`: the page shows, with its link and the records.

For an existing page you left on unless told otherwise, steps 1 and 2 will show it; report that
as it is, with what the owner has to do, not as a pass.

## 6. Write the rules into the project's instructions

If the instructions already have rules about recording changes or reviewing in rounds, don't
leave two sets side by side: bring the existing ones into line with the lines below. Every agent
is given these instructions, testers included, so they must not say what a tester's opening task
is for (for example "it checks the previous round's change first"). If you find such a line,
take it out, and say in your report that you did and what it said.

Add to `CLAUDE.md` (or `AGENTS.md`, whichever the project uses; create `CLAUDE.md` if neither
exists), adjusting the wording to the project:

```markdown
## Recording changes

- Every change to this repo, however small and however it was asked for, is recorded for the
  **What's changed** page: a record in `docs/changes/` with a before-and-after screenshot pair for
  each fix (or a before-and-after table of measurements when the fix can't be seen), and anything
  with nothing to see or measure listed under "Behind the scenes". Open
  the `change-record` skill (`.claude/skills/change-record/SKILL.md`) before the first edit,
  because the "before" pictures come from the site as it was. Run
  `node .claude/skills/change-record/scripts/check-record.mjs` before every commit; it fails when
  files changed without a record or a fix has no evidence.
- Changes to the review process and its tools are not changes to the site: the skills under
  `.claude/`, these instructions, `docs/changes/README.md`, and the code of the What's changed and
  Site guide pages. They get no record and are never mentioned on What's changed or in the site
  guide. The record check leaves them out (`notRecorded` in the skill's `config.mjs`).
- Records are written for the people who run the site, not for developers: name what is on
  screen, not files or functions.
- What a tester or reviewer found and that was not changed is listed in the record too, with the
  reason, under "Found but not changed" in the part it belongs to.
- A change to sign-in, or to who may see or do what, gets a separate security review before it is
  merged. A security weakness that is still open is reported to the owner directly and never
  described in the repo: not in a record, a commit message or a comment.
- Test against a local copy or the development site with made-up people, never production.
```

If the project has a test command, add a test that runs
`node .claude/skills/change-record/scripts/check-record.mjs --all` and expects it to pass, so a
broken record fails the tests.

Add to `.gitignore` anything the test copy creates inside the repo (local env files, a local
database's working folders).

## 7. Prove it works, without a record

This set-up is the review process's own tooling, not a change to the site, so it gets no record
in `docs/changes/` and no mention in the site guide: What's changed is for what changed on the
site. Prove the tools work outside the repo instead:

1. Rely on the same-code check in your brief (identical pictures refused, identical measurements
   reported as no difference).
2. If you added the page and its link, take one real pair with `shoot-pair.mjs` to show the
   user: the main page before (no link) and after (the link), the "before" from a checkout at
   the commit before your work, saved under the notes folder (`--record <notes folder>/setup`),
   not in the repo. Take both sides with the team pages switched on (`SITE_REVIEW_PAGES=on`, or
   however this project switches them on), or the "after" will show no link either. Open both
   pictures and check them, as the skill says.
3. Run `check-record.mjs`: with only set-up files changed it should say there is nothing to
   record. If it lists files, they are the page's own and belong under `notRecorded`. Then run
   the project's own checks (types, tests, build).
4. Open the page in a browser and check it shows the records already there, if any.

## 8. Commit, and report

Commit the set-up on the branch you were given (don't push or open a pull request unless told
to). Report in a few lines where the page is, where it is visible and how to reach it, and
anything that couldn't be tried and what it needs. When the development site's build settings
live outside the repo, say plainly what the owner must set there for the page to show
(`SITE_REVIEW_PAGES=on`, and in which settings); until they do, the page shows nowhere but a
local copy. Say too whether an existing page that was on unless told otherwise was flipped or
left as it was, and the proof's result. The rounds of testing that follow get the first record
folder.
