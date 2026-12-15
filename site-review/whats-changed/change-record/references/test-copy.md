# A test copy of the site, old and new side by side

> **Not filled in for this project yet.** Each `TODO(setup)` below marks commands that depend on
> how this project runs. When the skill is first set up for a project, work each one out,
> run it, and replace the TODO with the commands that worked. Then delete this note. Until then,
> treat the examples as examples, not as instructions.

Before-and-after pairs come from two copies of the site running at once on your machine: the site
as it is now ("after") and the site as it was ("before"), both reading the same local test data.
Nothing here touches a hosted database or the live site.

|          | Address                                                            | What it runs                                   |
| -------- | ------------------------------------------------------------------ | ---------------------------------------------- |
| "After"  | `http://localhost:8080` TODO(setup): this project's usual dev port | your working tree                              |
| "Before" | `http://localhost:8081` TODO(setup): the next free port            | a second checkout at the commit before the fix |

Pick a scratch folder outside the repo for everything this makes (the "before" checkout, steps
files, saved data), and call it `$SCRATCH` below. Shell variables don't carry over from one command
to the next when each is run separately, so set `SCRATCH` at the start of each command that uses
it.

## 1. The test data

Both sites must read the same made-up data, and it must be possible to put that data back exactly
as it was, because steps that create, join, cancel or approve something change it for whichever
side runs second.

TODO(setup): say where this project's data lives and give the commands to start a local copy of
it. Whichever applies:

- **Nothing on a server** (a static site, or everything kept in the browser): nothing to start.
  Each picture is taken in a fresh browser window with nothing stored, so both sides already start
  the same. Put any data the fix needs in place inside the steps file.
- **A local database or emulator** (Supabase, Postgres, SQLite, Firebase emulators …): the
  commands to start it, apply the project's schema, and point a local copy of the site at it
  (usually an env file that git ignores; never commit it). Then write `scripts/test-data.sh` with
  two commands, `save FILE` and `restore FILE`, that save everything the site reads and put it
  back exactly. `scripts/test-data.supabase-example.sh` is a working one for local Supabase; for a
  SQLite file it is a file copy; for Postgres, `pg_dump --data-only` and a truncate-then-load.
- **A database that lives inside each checkout** (a SQLite file, or a tool that keeps its local
  data in a folder of the project): the working tree and the "before" checkout would each get
  their own, with different data. Point both at one shared folder outside the repo if the tool
  allows it (many have an option naming where local data is kept), and check that something
  created on one site can be seen on the other. Otherwise `restore` must put the same saved data
  into both.
- **Only a hosted backend, with no local copy possible:** ask the user before using it. Use a
  development or staging project, never production, give every test person an obviously made-up
  name, and expect that data can't be put back between sides, so write steps that don't change it
  or that tidy up after themselves.

## 2. The "after" site

Your working tree. Run it in the background and wait until it answers.

```sh
# TODO(setup): install and start, for example
npm ci
npm run dev                # http://localhost:8080
```

The project may live in a subfolder of the repo, and its commands are then run from there; say
which. Install with the command that keeps to the project's lock file (`npm ci`, not
`npm install`, and the like for other tools), and afterwards check `git status` shows nothing:
getting the site running must not change any file git tracks.

The pages only the team sees (What's changed, its link, a development-site banner) show only on a
copy that was given `SITE_REVIEW_PAGES=on`, exactly that value; with nothing set, or any other
value, they are left out. So a plain start, with nothing set, gives the copy that looks like the
site people use, and that is how the "after" and "before" sites are started, for every picture and
every tester. Check the variable isn't already set in the shell you start them from. TODO(setup):
give the plain start command, and the command that starts a copy with the pages showing, on a
third port of its own, for reading your record on the What's changed page. That is usually the
plain start command with `SITE_REVIEW_PAGES=on`; say so if here it is another command (and if this
project kept a switch of its own under another name, or one that is on unless told otherwise, say
how each is started instead). Stop that copy when you have finished reading.

The copy with the pages showing answers on this computer only, and is never shared through a
public address: it shows the records to whoever can reach it. Starting it writes nothing into the
working folder. If you ever find the team's pages in the folder the site is published from, or in
a build's output folder, or `git status` shows a published file changed that you didn't change,
stop and say so: something put them where a publish could pick them up. Delete them, never commit
them, and don't publish from that folder until they are gone.

For measuring speed, a development server that sends unoptimised code won't do. TODO(setup): the
commands that build the site as it is built for the live site and serve what was built on a given
port (for example `npm run build && npm run preview -- --port 8080`), to be run in the working
tree and in the "before" checkout. If the site has no build step, and its files are served just
as they are in the repo, say so here: the ordinary local copy is then what to measure.

## 3. The "before" site

A second checkout of the same repo at the commit your work starts from, on the other port.

```sh
git worktree add --detach "$SCRATCH/before" HEAD      # before your first edit; otherwise name the commit
# TODO(setup): copy across any env file git ignores, install, and start on the "before" port, e.g.
cp .env.local "$SCRATCH/before/.env.local"
(cd "$SCRATCH/before" && npm install && npm run dev -- --port 8081 --strictPort)
```

After you commit a fix, move the "before" site up to it, so the next pair again shows one fix:

```sh
git -C "$SCRATCH/before" checkout --detach <the commit you just made>
```

A development server usually picks the new code up by itself within a couple of seconds. Restart
it if dependencies or build settings changed. Some servers only do this for files they were
already serving: a file added to the site's folder after the server started (a new recording, a
new picture) may answer "not found" until a restart, and a deleted one may answer with a server
error. When a fix adds or removes files, check that the new file loads on the "after" site before
taking pictures or testing it, restart that site if it doesn't, and once you know how this
project's server behaves, say so here.

## 4. Test people and data

Make up the people; never use real names or emails (`maya@example.com`).

TODO(setup): the command that creates a test person who can sign in straight away against the
local data (skip if the site has no accounts), and confirm that
`await signIn("maya@example.com", "a-test-password")` in a steps file signs them in. `signIn` is
written for this project in `config.mjs`.

Set up whatever the fix needs by using the "after" site as those people, so the data is what the
site itself would write. The same window and sign-in the steps get are there for your own scripts,
which is also the quickest way to click through a change:

```js
// "$SCRATCH/set-up.mjs", run with: node "$SCRATCH/set-up.mjs"
import { openSite } from "/full/path/to/the/repo/.claude/skills/change-record/scripts/site-browser.mjs";
const { page, url, signIn, close } = await openSite("http://localhost:8080");
await signIn("maya@example.com", "a-test-password");
await page.goto(url("/new"));
// … fill in the form and post, as Maya would …
await close();
```

Once the data is as the pair needs it, save it, and have `shoot-pair.mjs` restore it before each
side:

```sh
.claude/skills/change-record/scripts/test-data.sh save "$SCRATCH/people.sql"
# … --reset ".claude/skills/change-record/scripts/test-data.sh restore $SCRATCH/people.sql"
```

Save different files for different starting points (`with-requests.sql`, `empty-account.sql`).

## 5. When the change includes a database update

TODO(setup): the command that applies a new schema change to the local data without wiping it.
Then save the data again.

Both sites now run on the updated database. That is usually right: when updates only ever add to
the database and reach the live site ahead of the code, the old code on the new database is
exactly what people had just before the change.

## 6. A fix that is already committed with others

When one commit holds several changes to the same screen, a "before" from the commit before and an
"after" from the commit itself would show all of them. Build the "after" yourself instead: a third
checkout at the commit before, with only this fix's lines applied.

```sh
git worktree add --detach "$SCRATCH/only-this-fix" <commit>^
git -C "$SCRATCH/only-this-fix" checkout <commit> -- path/that/only/holds/this/fix   # or apply the fix's lines by hand
```

Run it on its own port like the "before" site and pass it as `--after`.

## 7. Parts of the page that need a key

TODO(setup): list anything on the site that needs a key or an outside service to show (a map,
payments, sign-in with another company's account), what the page shows without it, and where a
key that works on `localhost` can come from. A fix that isn't about that part can be pictured
without it. For one that is, if there is no such key, that pair can't be taken; say so.

TODO(setup): list as well anything the site's own code sends to a real outside service even from
a local copy (a form that reaches a real inbox, emails, payments), and how a test avoids really
sending it. If there is nothing of the kind, say so.

## 8. Clearing up

```sh
git worktree remove --force "$SCRATCH/before"
# TODO(setup): stop the local database, if there is one
```

Stop the two development servers as well. Nothing here should show up in `git status`.

## When things go wrong

- **The steps time out on the first run.** A development server may build each page the first time
  it is opened, which can take longer than a step waits. Run the same command again.
- **A click or typed text is lost just after a page loads.** `page.goto()` already waits until the
  page responds; after a click that loads a whole new page, call `await ready()` (it is passed to
  the steps function). If it keeps happening, the wait in `config.mjs` (`hydration` or `ready`)
  doesn't fit how this site loads.
- **The pictures are identical.** The "before" checkout is at the wrong commit (check with
  `git -C "$SCRATCH/before" log -1 --oneline`), or the steps stop somewhere the fix doesn't show.
- **The pictures differ all over.** Different data or scroll position: add `--reset`, and scroll
  the same element into view in the steps. If only the top differs by a strip's height, one site
  is showing a development-only banner and the other isn't: it was started with
  `SITE_REVIEW_PAGES=on`. Restart it with nothing set.
- **Dates or "Today" labels differ between sides, or the fix depends on the time.** Pass
  `--time 2026-11-24T11:00:00-05:00` to hold the browser's clock on both sides. This holds the
  browser's clock only: a server still draws pages, and checks what may be posted, with the real
  time. A different hour of today is safe. For a different day, look hard at both pictures.
- **The script warns that the two sides are scrolled to different places.** See the scrolling
  advice in SKILL.md: scroll to something above the fix that both sides have.
- **Signing in starts failing after a few goes** ("too many attempts"). The site limits sign-in
  attempts, and the scripts sign in afresh for every picture and every timed load. Spread the
  work across the test people, wait out the limit, or measure with fewer `--runs`.
- **Letters show as empty boxes in the pictures.** The machine has no font for that script.
  Install one (for example the Noto fonts for it) and retake.
- **Two copies of the same code measure differently.** Before trusting any measurement, run
  `measure-pair.mjs --kind speed` with both sites on the same commit: it should say nothing
  differs. If it doesn't, the two copies aren't being served the same way; find out why first.
- **Playwright isn't installed.** Claude's cloud sessions have it already. Anywhere else:
  `npm install --no-save playwright && npx playwright install chromium`.
