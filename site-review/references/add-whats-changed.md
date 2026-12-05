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
- how each site gets published: the command or pipeline that builds it, if it is built, and the
  one that uploads it; where each is written down (in the repo, as a config file, a CI workflow
  or a script, or outside it, in a hosting dashboard); and which folder it is run from. A site
  with no build step still has this, because something uploads its files. Step 5 puts the switch
  into the last of these steps that the repo controls, so you need to know what it is, and what
  the machine that runs it certainly has (a shell, Node, Python), because a step added there has
  to run on it;
- where that development or staging site's settings live: in the repo (a CI workflow, a config
  file) or outside it (a hosting dashboard). The page is switched on there by a setting
  (step 5), so you need to know whether you can make it yourself or the owner has to;
- which of the host's settings the step in step 5 can read. Many hosts keep more than one list:
  settings read while a site is built and published, and settings given to the running site;
  or plain variables and secrets. A step that runs while building or publishing sees only the
  first kind; a server that reads the switch when it starts sees only the second. Find the
  host's own name for the right list (its documentation says; failing that, the project's own
  notes), because the owner will be told to make the setting there, and a setting made in
  another list may do nothing;
- what the host says about itself to a build, a publish or a starting server, in variables it sets
  and documents: the name of the site the work is for, and that it is the host doing the work and
  not somebody's computer. Find out as well whether each of the host's builds starts from a fresh
  copy of the repo that is thrown away afterwards, or reuses a folder from the build before. Step
  5 uses the name to keep the switch off the live site, and the other two to decide where the
  pages may be written. Take these from the host's documentation, not from a guess; what it
  doesn't say is not known;
- with only one site: how a second one would be made from the same repo (usually a second site on
  the host, pointed at this repo, under a name of its own), whether the host would then state a
  different name for it, and what it would share with the live one unless given its own: the
  database, stored files, keys, where emails and payments go, and any outside service the pages
  themselves send to (a form service, say). You don't make one. Step 5 tells the owner;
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

Fill these in for this project:

- `seenByPeople`: every file whose changes people using the site can see. Include pages kept at
  the top of the repo, and a server file that draws pages.
- `locale` and `timezone`: where the site's users are. If you can't ask, go by what the repo
  shows (a currency, a phone number, an address, the spelling) and say in your report what you
  chose and from what. If it shows nothing, leave the defaults and say so.
- `notRecorded`: add the files of the What's changed page, and of the Site guide if the project
  has one: its route, the markdown reader, the development-site strip, the script or module
  that reads the switch. Come back to this after step 5, when those files have names.
- `baseBranches`: the branch finished work is merged into first. It is only used for a branch
  nobody marked the start of; this review's branch has its start marked, so it is compared with
  the commit it was made from, whichever branch that was on.
- `hydration`: `"react"` if the server sends pages that React then attaches to.
- `signIn`: written against this site's own sign-in screen. Leave it if there are no accounts.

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
- a made-up test person, and `signIn` signing them in from a steps file (leave this out if the
  site has no accounts);
- leave what it says about hiding and showing the team pages (a TODO) until step 5 has built
  them. The note at the top goes when no TODO is left, which is then;
- anything the site's own code sends to a real outside service even from a local copy (a form
  that posts to the shop's inbox, emails, payments): write in section 7 how a test avoids really
  sending it, and try that;
- a TODO that doesn't apply to this project is replaced with a line saying so and why, not left
  standing and not deleted without a word. Where a TODO lists cases ("whichever applies"), keep
  the one that does and delete the rest.

If something can't be run where you are (no Docker, say), write what is needed and tell the user,
rather than leaving commands you haven't tried.

## 5. Build the What's changed page

**What this step is for: one setting decides, and nothing else can.** Any copy of the site that is
built, published or started from this repo with `SITE_REVIEW_PAGES=on` shows the What's changed
page and its link, and a copy without it shows nothing of them. That holds for a site that doesn't
exist yet: a development site the owner makes next year needs that setting and no change to the
repo. The live site is the one exception: it is never given the setting, and where the host states
which site is being built, the step refuses the setting for the live site by name. Where the host
doesn't state it, nothing in the code can tell the live site from any other, and the only thing
keeping the pages off it is that nobody makes the setting there. The owner is told which of the
two they have. Everything below serves those two halves: the setting alone switches the pages on,
and nothing but the setting does, not a file left behind by an earlier run, not a branch, not a
guess about which site this is.

**Before you edit a file the site already had, start a short record for it.** Putting the
switch in means changing some of the site's own files: its build config, its publish or start
commands, a layout or template that needs a place for the link, `.gitignore`, its guide to
running the site. Those changes are recorded, like any other change to the site, in one short
record of their own: a folder named for what it is (`YYYY-MM-DD-team-pages-switch`), with a
single "Behind the scenes" part, a line each, in terms of running the site ("building the site
now runs a short step first, which keeps pages meant only for the team out of the live site").
The files you add for the page (its route, scripts and styles, the script or module that reads
the switch) are the review's tools: they go under `notRecorded` and get no record. The link
gets no pair in that record; its pair is taken in step 7, for the owner, and kept outside the
repo. The record check may warn that the record has no pictures. That is expected.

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
(or, in the cases below, put in only when the publishing step is given it, or served only when the
server is started with it). Missing, empty or any other value (`ON`, `true`, `yes`, a typo) means
off. The reason is what happens when a setting goes wrong: a switch that is on unless told otherwise
publishes the records and screenshots the first time the live site's setting is missing or misspelt,
while one that is off unless told otherwise only hides a page from the team, who notice and put it
right. This holds locally too: a plain local start, with nothing set, is the hidden copy that
testers use, and only a copy started for reading a record sets the variable. The development or
staging site sets it, in the place and the list of settings you found in step 1. `SITE_REVIEW_PAGES`
is this skill's name for the switch; if the project already has a switch of its own, keep its name,
but it must fail closed the same way.

**Something the repo controls has to read the switch**, or the setting does nothing wherever it is
made. A host does not read `SITE_REVIEW_PAGES` by itself. Put the switch into the last step the
repo controls before a copy of the site is served: its build; with no build, the step that
publishes its files; for pages a server draws, the server's start. The same step runs for a local
start, so that `SITE_REVIEW_PAGES=on` means the same thing on a computer and on the development
site, and it runs however the site is published (by the host's own pipeline, by CI, from someone's
computer). In one case below a local copy with the pages is started by a small launcher and not
by the step itself. Even there the usual start command, given the switch, shows the pages wherever
the repo owns that command; only the publishing tool's own command, typed as it is, has to stop
and name the command that does show them. Say so wherever you write down how to start a copy. A
step added to publishing runs for the live site too, and if it can't run there, the live site can't
be published. So write it in something the publishing machine is known to have. If that can't be
known for certain (the host's documentation doesn't say what its machines have), say in your report
what the step relies on, what in the first publish's log shows that it ran, and the one line to take
out if a publish stops because of it. How the switch is read depends on how the site is made:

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
  page, its link, the records and the screenshots only when it is exactly `on`. In this case and
  the one before, check that a setting made on the host is still there after the next publish:
  some publishing tools replace the host's settings with those in their own config file each
  time, and the setting then belongs in that file's part for the development site.
- **A site with no build step**, whose files are published just as they are in the repo, has
  nothing that reads a variable when it is published, so you add the step that does. Write a
  small script, kept with the project's other scripts and outside the published folder, in
  something the machine that publishes the site certainly has (step 1), and have it run by
  itself before the files are uploaded and before the site is started locally. Hook it in where
  it can't be skipped: inside the innermost command the repo controls (the script that uploads,
  the one that serves locally), or the publishing tool's own config if that has a place for a
  command to run first, and not only in a wrapper that someone can go round. It must find its
  files whichever folder it is run from. It can work in one of two ways. Use the first whenever
  you can.
  - **It publishes a copy.** When the step itself decides which folder is uploaded or served
    (the upload and the local start are commands in the repo), then with the switch on it makes
    a fresh copy of the published folder outside what git keeps (a temporary folder), adds the
    page, the records, their screenshots and the link to that copy, and uploads or serves the
    copy. With anything else it uploads or serves the folder itself, exactly as before. Nothing
    in the repo is ever changed, so there is nothing to tidy up or to commit by mistake, and a
    copy for reading a record can be started from the working tree like any other. (It shows
    the site as it was when it started: start it again to see later changes.)
  - **It writes into the published folder.** Only when the folder to publish is fixed where the
    step can't change it (a publishing tool's config names it, and is read before the step runs).
    Files written into a working folder stay there. They are still there after another branch or
    an older commit is checked out, and a checkout from before this set-up has no step to take
    them out, so a publish from it would send them to the live site. So the pages are written into
    the published folder in one place only, a folder that is thrown away:
    - **In the host's own build**, when the host says it is the one building and builds from a
      fresh copy of the repo each time (both found in step 1): with the switch on, the step writes
      the page, the records and their screenshots into a folder of their own inside the published
      folder, and puts the link on the main page. That folder goes in `.gitignore`, and what is
      added to the main page sits between a pair of marks (two comments, say), so that the check
      below can find it. Whoever sets the host's own variable by hand makes the step write: that
      is done only in the proof below, on a copy that is then thrown away, never in the repo's
      folder, and the project's guide says so.
    - **Anywhere else** (a person's computer, a machine that keeps its folder from one build to
      the next, a host that doesn't say it is building), the step never writes into the published
      folder. Given the switch there, it stops, with a line saying that a development site's pages
      are added only in the host's build, and naming the command that starts a local copy with
      them. So a publish from somebody's computer with the switch on is refused, and so is a trial
      publish that uploads nothing.
    - **A local copy with the pages is a temporary copy**, as in the first way: given the
      switch, the local start copies the published folder to a temporary folder, adds the pages
      there and serves that, with the site's own local server if it can be pointed at another
      folder and otherwise with a few lines of script. The step can't do this, since it stops, so
      a small launcher does, kept with the step.
    - **The usual start command stays the way in.** Where the command people start the site with
      is one the repo owns (a script in the project's package file, a Makefile target, a script
      of the repo's own) that runs the publishing tool, point that command at the launcher. Given
      the switch, the launcher makes the temporary copy and serves it. With nothing set, or with
      a wrong value, it starts the site exactly as that command did before (and prints the same
      line about a wrong value). Either way it passes on the options it was given; with the
      switch on, those that would let other machines reach the copy come under the rule
      further down (such a copy answers on this computer only). So the usual start with
      `SITE_REVIEW_PAGES=on` shows the pages, as it does on every other kind of site, and
      nobody has a second command to remember. Only where there is nothing of the repo's to
      repoint (people type the publishing tool's own command to start the site) does the
      launcher get a command of its own. In both cases the tool's own command, typed as it is,
      still runs the step and so stops when given the switch, and the step's line names the
      command that does show the pages. If the launcher serves the copy with the site's own
      server, that server runs the step again: start it without the variable, or the step
      stops it.
    - **Every run looks before it does anything else**, with the switch or without (only the live
      site's refusal, below, comes before it): if the published folder already holds the team's
      pages, or the main page already has what goes between the marks, the step stops and says
      what to delete. Something left them there or committed them by mistake, and a step that
      quietly tidied up would hide that. So no publish goes out from a folder that holds the
      pages, and a plain local start, which testers use, never shows them.
    - **If the host doesn't say it is building, or keeps its folder between builds,** there is no
      safe place to write, and this way can't put the page on a development site. Then look again
      for a way to publish a copy: a publish command in the repo, or one in the host's settings
      that the owner could change, which can be told the folder as it is run. Failing that, the
      page shows on local copies only. Say so plainly in your report, with what would change it:
      such a command, or publishing from a folder the step makes afresh each time, which changes
      how the live site is published too and so is the owner's to decide.
- **A site that nothing in the repo builds, publishes or starts** (the host takes a folder
  straight from the repo, with no command the repo or the host's settings can give it): the
  switch has nowhere to be read. If the host's settings can be given a command to run before
  publishing, write the script above and tell the owner the command to put there. Otherwise
  the page can be shown on local copies only: serve it locally with a small script that reads
  `docs/changes/` each time it is asked, and say plainly in your report that setting
  `SITE_REVIEW_PAGES` on the host will do nothing, and what would have to change for it to
  (publishing through a command or pipeline the repo controls).
- **Plain JavaScript, or another language altogether:** rewrite the example's two
  dependency-free readers (`change-records.ts`, `simple-markdown.ts`) in the language the step or
  the server runs in, and draw the page with ordinary HTML and the site's own stylesheet. Still
  never insert a record's text as HTML. Where pages are plain files, the chooser can be a list of
  links and each record a page of its own. A rewritten reader is checked by the trial record of
  proof 8, which uses everything the format has.

Link it from the main page of the development site at least, somewhere seen on every visit. Where
the site has one layout for all its pages, put the link there, as the example's strip is. Where
each page repeats its own header and the step adds the link, it may add it to every page the same
way, and then whatever it does for the main page (the marks, the look for leftovers) it does for
each. Add the link from the page's own files, or from the step that reads the switch, wherever the
stack allows, and not by changing, in the repo, a file that visitors' pages load: with the switch
off, what visitors get must be the same as before your work. Where a layout or template has to be
given a place for the link, that place is empty when the switch is off.

**Nothing left behind may be published.** A copy made with the switch on must never sit where a
later publish without it would pick it up. The two ways above see to that for a site with no build
step, and a server that reads the switch as it starts keeps nothing. A built site has the same
risk when building and uploading are separate commands: a build made with the switch on stays in
the output folder, and an upload run later by itself would send it. So on a person's computer, a
copy of a built site with the pages showing is the development server, which writes nothing, and a
build with the switch on is made only by the command that then publishes it, or on a copy of the
repo's files outside it (as the proof below does). Where the repo controls the upload, have it
build afresh itself, or stop when what it is about to send was built with the switch on and this
run wasn't given it (the build can leave a small marker file beside the pages for it to look for).

**Only a record's own files go in.** Whatever reads `docs/changes/` for the page (the build, the
step, the server) takes each record folder's `summary.md` and the picture files in its
`screenshots/` folder (`.webp`, and `.png` or `.jpg` in older records), and nothing else. Ordinary
files only: never a file or folder that is only a link to another (a symbolic link), because a
link can point anywhere on the machine and what it points at would be published with the page; and
never a path that leaves the record's folder. Whatever else it finds inside a record's folder it
leaves out, with a line for each saying so, after the one line that says what the step did. The
record check fails a record that holds a link, so one can't be committed unnoticed.

**The step says what it did.** When the switch is on, it prints one line, where the build or
publish log will show it (a server prints it as it starts), saying that the team's pages are in
this copy and that the live site is never published this way, so the owner can tell from the log
that the setting was read. If the host states the site's name, the line gives the name it was
told. When the variable is set to anything other than exactly `on` (`ON`,
`true`), it prints one line saying that it is set but not to `on`, so the pages are left out. It
still leaves them out: the line is there so that a wrong value can be found in the log and not
guessed at. Missing or empty, it prints nothing.

**The page lives under the site's own rules.** On a development site it is served with the same
security headers as every other page, and those may refuse inline scripts and styles or files
from elsewhere. Build the page from files of its own and the site's stylesheet, style the link
on the main page from a stylesheet file too, and when you prove the switch below, open both in
a browser and check the console shows no errors. If only the host sends those headers (it reads
them from a file, say), a local start doesn't, and that check proves nothing: for the check,
serve the site with the same headers yourself, with a few lines of script kept in the notes
folder. A build tool may also turn a small picture into data inside the page, which such
headers can refuse, so the trial record of proof 8 includes one small picture.

**The live site refuses the switch, where the host says which site it is.** If the host states the
name of the site being built, published or started (the variable found in step 1), write the live
site's name, as the host states it, into the step, and have the step refuse the switch when the
two are the same, compared without regard to capital letters or spaces around them. Only then. Any
other name is let through, and so is no name at all, so that a second site the owner makes later
works by the setting alone. Having no development site today is not a reason to refuse: a step
that let through only the sites it knew of would turn a new one away, and one that refused
whenever it was unsure would stop every publish. For the same reason, check that a second site
made from this repo would be given a different name. If the name comes from a file in the repo
that both sites would read, it wouldn't, and there can be no guard.

When it refuses, a build or a publish stops, with a line giving the name it was told and saying
that this is the live site and the setting must be taken off it. A server starts with the pages
off and says the same in its log, because stopping it would take the live site down. This refusal
comes before any other the step makes, so that the live site's log names the real reason. Don't
guess from a branch name, and don't invent a marker the owner would have to keep up. If you can't
be certain of the live site's name as the host states it (from the repo, the project's own notes
or the host's documentation), ask the owner; if you can't ask, add no guard. Where there is no
guard, say so in your report, and that on this host only not making the setting on the live site
keeps the pages off it.

**Make the setting yourself where it lives in the repo.** If the development site's settings
are in a file in the repo (a CI workflow, the host's config file), and the owner chose the
development site or you couldn't ask, add `SITE_REVIEW_PAGES=on` to the development site's part
of that file and nowhere else, with a comment in the live site's part saying never to add it
there. The owner then has nothing to set: the page shows once the branch reaches the
development site. Where the settings live outside the repo, the owner makes the setting, and
step 8 tells them how.

**Only one site?** With no development or staging site there is nowhere online to make the setting
today: on the live site it would show the page, every record and every screenshot to all its
visitors. Wire the switch in all the same, and prove it as below, so that a local copy started
with it shows the page and a development site made later shows it by the setting alone, with no
further change to the repo. Don't make that site yourself. Say plainly in your report that there
is no development site, that the page shows on local copies only until there is one, and that the
setting must never be made on the live site. Then say what it would take to have one (what you
found in step 1), and what the owner should check before using it: unless it is given its own, a
second site may read and write the live site's database and stored files and use its keys, so that
trying things out on it would change real people's data, or send real emails and take real
payments. And its address is public: anyone who has it can read the records, unless the host can
keep the site to the team.

**An existing page that is on unless told otherwise** (it is left out only when a build says it
is the live one) is flipped to the rule above only if the development site's setting can be made
in the repo in the same change, such as a line in the CI workflow that builds that site.
Otherwise leave it as it is: flipped, the page would silently disappear from the development
site until someone set the variable there. Tell the owner exactly what to set
(`SITE_REVIEW_PAGES=on`), where (the development site's settings you found in step 1), and
what to change in the code afterwards to flip it. Either way, say in your report which you did.

A plain local start, with nothing set, is the copy with the page and its link hidden, exactly as
the live site looks; a start with `SITE_REVIEW_PAGES=on` is the one with them showing. Agents who
test the site for a review use the hidden copy, so that they see what visitors see and learn
nothing of what was changed. Now go back to `references/test-copy.md` and fill in how to start
each (step 4 left that TODO for now), with the showing one on a third port of its own.

A copy started with the switch on shows the records to whoever can reach it. So by default it
answers on this computer only (`127.0.0.1`), even where the plain local start answers on the
network; reading it from another device is something the owner asks for (an option they pass), not
what happens by itself. Its output names the address it really listens on, and when that is not
this computer alone, says that anyone on the same network can read the records. It is never shared
through a public address (a tunnel). When the command that started it is stopped in an ordinary
way (Ctrl-C, a plain kill, its window closed), it stops what it started and removes any temporary
copy it made.

**Prove the switch works**, by looking at what would be published rather than trusting the code:

1. Start or build the site with nothing set. The page's address answers "not found", no link to
   it shows on the main page, and no record and none of its screenshots is in what would be
   published (for a site with a build step, look through the build's output). On the running
   copy, ask as well for a record's `summary.md` and for a screenshot by the paths they have in
   the repo: neither is served. Some development servers hand out any file in the repo, and
   the hidden copy that testers use would then hand out the records: stop it doing so. Some
   answer every unknown address with the main page: there, "not found" means the main page
   comes back, with no page and no link in it.
2. Do it again with a wrong value, for example `SITE_REVIEW_PAGES=true`. The same three things
   hold.
3. Then with `SITE_REVIEW_PAGES=on`: the page shows, with its link and the records. Open it in
   a browser: every picture loads and the console shows no errors. Start it with the command the
   project's guide tells people to start the site with, the variable in front and nothing else
   changed. Where a launcher now stands behind that command, two things more. Run 1 and 2 through
   it, with the options people usually give it: the site comes up as it did before your work, at
   the same address. And give the publishing tool's own command the switch: it stops, and its
   line names the command you have just used.
4. A local start proves the code, not the publishing. Do all three again the way the development
   site is published: run the build or publish command its host or pipeline runs, from the folder
   it runs it from, as a trial that uploads nothing if the tool has one (or build, and look
   through what would be uploaded). Run it on a copy of the working tree's files under the notes
   folder, so that a clean install or a build doesn't disturb the copies that are running, and
   where a run writes into the folder it publishes, on a fresh copy for each run. Only ever the
   trial: never run the real publish command to see what it does, because on a machine that is
   signed in to the host it publishes. With nothing set and with a wrong value, none of the page's
   files, records or screenshots is among the files, and the main page has no link; with `on` they
   are, and the step's line is in the output. If the trial stops before the upload itself, check
   what the uploader would be handed as well (a stand-in for it that prints what it is given will
   do).

   Run it as the host would: with the variables the host sets (that it is the host building, the
   site's name) set by hand to what the host's documentation says they would be. Try the runs with
   nothing set and with a wrong value under the live site's name and under another. If there is no
   development site, imitate one, as a second site made from this repo would be built:
   `SITE_REVIEW_PAGES=on`, and a name other than the live site's. The pages must be in what would
   be uploaded; serve that folder (with any plain file server, or the site's own pointed at it)
   and open it in a browser, as in 3. A refusal here is a failure, not a pass: it means a
   development site made later would not show the page. Then once more with the live site's name,
   where there is a guard: the step refuses, and nothing would be uploaded.

   A site that a server draws has no such command. What matters there is how the host hands the
   server its settings: start the server with exactly the settings the host would give each
   site (those in its config file, if that is where they are), and see that the live site's
   show nothing and the development site's show the page. "What would be published" means what
   is served: the records are on the server's disk on both sites, so check that no address
   serves them while the switch is off, the paths they have in the repo included.

5. Nothing is left behind. This one is about a person's computer, so the host's own variables are
   not set. Use a second checkout under the notes folder (a git worktree, detached), with your
   work so far copied in and committed there, which leaves the review's branch alone. In it, start
   a local copy with `SITE_REVIEW_PAGES=on` and leave it running. In the same folder, run the
   publish as a plain trial: none of the pages is in what would be uploaded. Run it with the
   switch on: either it is refused, or what it would upload is a copy made for that run. Stop the
   local copy and move the checkout to the commit before your work, as someone changing branch
   would (`git checkout`, which leaves behind every file git doesn't keep). Run the publish trial
   as it was then: again none of the pages is in what would be uploaded. Look in the published
   folder, and in a build's output folder, yourself as well as at `git status`, which doesn't list
   what `.gitignore` covers. If any of these finds the pages, something writes them where a
   publish can pick them up: change that, don't explain it.
6. A copy started with the switch on answers on this computer only: its own output names the
   address it listens on, and that is `127.0.0.1` or `localhost`.
7. Afterwards `git status` shows no file changed that you didn't mean to change.
8. If `docs/changes/` holds no record with pictures yet, none of this has shown that pictures are
   kept out or that they load. Come back to this after step 7 has taken its pair: put a trial
   record into a copy of the repo's files under the notes folder, prove the switch there too, and
   throw the copy away. Give the trial record everything the format has: that pair, one small
   picture (a pair cut small, and differing, or the record check refuses it), a table, a "Found
   but not changed" list, a link, and a line of text that looks like code, which must show as
   text. Put in its `screenshots/` folder, too, a file that is only a link to a file elsewhere on
   the machine (a symbolic link): what it points at must not be among what would be published, and
   the record check must fail the trial record for it (and pass it once the link is taken out).

If you can't run the publish command where you are, say so in your report as not tried, with
what the owner should look for in the first build's log.

For an existing page you left on unless told otherwise, steps 1 and 2 will show it; report that
as it is, with what the owner has to do, not as a pass.

**Write the setting down where the owner will look.** Add a few lines to the project's own
guide to running or publishing the site (its README, or wherever deploying is described; if
there is none, put them in your report only):

- what to set: `SITE_REVIEW_PAGES`, with the value `on` in lower case, exactly;
- on which site: the development or staging site only, never the live one, and why; and
  whether the step would refuse it on the live site or whether nothing would, so that only
  their care keeps it off. If it refuses by name, give the name and where it is written, and
  say that it must be changed there if the live site is ever renamed;
- who can then see the page: a development site's address is public unless the host can keep
  it to the team, so anyone who has the address can read the records and screenshots, and
  asking search engines not to list the page doesn't stop them. If the host can restrict who
  opens a site (a password, the team's accounts), say where that is set;
- where: the place found in step 1, by the name the host gives it, and, if the host has more
  than one list of settings, which list it is and that the others won't do;
- when it takes effect: at the next build or publish (or the server's next start), not at once;
- how to tell it worked: the step's line in the log, then the link on the main page;
- for a local copy, the command that starts one with the pages showing; and, where the
  publishing tool's own command stops when given the switch, that it does and why.

Where you made the setting yourself in the repo, write that instead: where it is, that there is
nothing for the owner to set, and that the live site's part must never be given it.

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
  guide. The record check leaves them out (`notRecorded` in the skill's `config.mjs`). A change
  to how the site is built, published or started is a change to the site, whatever it was made
  for, and goes under "Behind the scenes".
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

## 7. Prove it works

This set-up is the review process's own tooling, not a change to the site, so the skill, the
rules and the page get no record in `docs/changes/` and no mention in the site guide: What's
changed is for what changed on the site. (The one exception is the short record step 5 began
with, for files the site already had.) Prove the tools work outside the repo instead:

1. Rely on the same-code check in your brief (identical pictures refused, identical measurements
   reported as no difference). If your brief has none, do it yourself: with the "before"
   checkout on the commit the work started at and both sides started plain, `shoot-pair.mjs`
   on the main page must refuse to save because the pictures are identical. (The set-up in the
   working tree doesn't show on a plain start.)
2. If you added the page and its link, take one real pair with `shoot-pair.mjs` to show the
   user: the main page before (no link) and after (the link), the "before" from a checkout at
   the commit before your work, saved under the notes folder (`--record <notes folder>/setup`),
   not in the repo. Start the "after" side with the team pages switched on
   (`SITE_REVIEW_PAGES=on`, or however this project switches them on), or it will show no link
   either; the "before" side has no switch to read and is started as it is. Open both pictures
   and check them, as the skill says.
3. Run `check-record.mjs`. It should pass, counting only the short record from step 5
   (perhaps warning that it has no pictures); or, where no file the site already had was
   changed, say there is nothing to record. If it lists other files: the page's own (its route, its
   scripts, the strip, the new script or module that reads the switch) belong under
   `notRecorded`; a file the site already had belongs in the short record, never under
   `notRecorded`, because a step added to how the site is built, published or started does
   change how the site is run. The record's `commits:` can't be known until the work is
   committed: write a few words there for now and fill it in with a small closing commit, as
   the skill says (the same commit twice, `abc1234..abc1234`, when the work is one commit).
   Then run the project's own checks (types, tests, build).
4. Open the page in a browser and check it shows the records already there, if any.

## 8. Commit, and report

Commit the set-up on the branch you were given (don't push or open a pull request unless told to).
Report briefly, in the owner's terms: where the page is, where it is visible and how to reach it;
what you found in step 1; everything an earlier step told you to say in your report (a choice made
because you couldn't ask, a default left as it was, a change to `.gitignore`); and anything that
couldn't be tried, with what it needs. Then say what the owner has to do for the page to show on
their development site, in words they can follow without reading the code: the lines you wrote for
the project's guide in step 5 (what to set, on which site, in which of the host's settings by
name, when it takes effect, how to tell it worked). Until they make the setting, the page shows
nowhere but a local copy. Where you made the setting yourself in the repo, say that instead: there
is nothing to set, and the page shows once this branch is merged into the development site's
branch. If there is no development site, or nothing that could read the switch when the site is
published, say that instead, as plainly: the setting made on their host would do nothing (or, on a
live site that does read it, would show the page to every visitor), and what it would take to see
the page online. Say too whether an existing page that was on unless told otherwise was flipped or
left as it was, and the proof's result. Say what the host states about a build (the site's name,
that it is the host building, a fresh copy each time) and where you read it, whether the live site
would refuse the setting, and where the step writes the pages. Whoever briefed you has the switch
looked over by a second agent before it is relied on (the "reviewer of the switch" brief in this
skill's `references/briefs.md`); if you are working alone and can't start one, say that nobody but
you has checked it. The rounds of testing that follow get a record folder of their own.
