---
name: change-record
description: Records every set of changes to this site for its What's changed page - a folder in docs/changes/ with a plain-language summary.md and, for each fix, a before-and-after screenshot pair (or a before-and-after table of measurements when the fix can be measured but not seen). Use this whenever you change the site in this repository (a bug fix, a feature, wording, styling, a database update, a round of user-testing improvements, the site's own tests or build), and read it BEFORE you start editing, because the "before" pictures come from the site as it was. Also use it when asked to write, extend, retake or check a change record or its screenshots, and before committing, pushing or opening a pull request.
---

# Recording changes for What's changed

The people who run this site may not be developers. They find out what changed, why, and what it
looked like from the **What's changed** page, which builds itself from the folders in
`docs/changes/`. A change that has no record there is invisible to them, and a fix without pictures
asks them to take it on trust. So every set of changes gets a record, and every fix in it gets a
before-and-after pair that differs only in that fix, or, when the fix can be measured but not
seen, a before-and-after table of measurements.

**What never goes on What's changed or in the site guide.** Changes to the review process and its
tools are not changes to the site, so they get no record, no line under "Behind the scenes", and
no mention in the site guide: the skills under `.claude/` (this one included), the agents'
instructions (`CLAUDE.md`, `AGENTS.md`), the record format (`docs/changes/README.md`), the record
check and screenshot scripts, and the code of the What's changed and Site guide pages themselves
(setting them up, teaching them to show tables). `config.mjs` lists these files under
`notRecorded`, and the check leaves them out of what it counts. A set of changes made of nothing
else needs no record at all. When such a change is committed alongside changes to the site, the
record covers only the site's changes.

The format is set out in `docs/changes/README.md`. Read it; this skill is how to get there without
the usual mistakes: pairs that show different data, a different scroll position, or two fixes at
once.

What is particular to this project (how to sign a test person in, the time zone, which branch
work is compared with) is in `config.mjs` beside this file. The scripts read it; change it there,
not in the scripts.

## The order of work

Start this before the first edit, not after the last one. The "before" picture needs the site as
it was, and it is far easier to keep that running than to rebuild it later.

1. **Set up once.** If you are starting a new branch for this work, make it from the branch the
   user has checked out and mark where it starts, before the first change:
   `node .claude/skills/change-record/scripts/check-record.mjs --mark-start`. The check then
   compares the branch with that commit, whichever branch it was made from. Find or start the
   record's folder, and start the test copy of the site: the
   site as it is now on one port, the site as it was on another, both on the same made-up data.
   `references/test-copy.md` has this project's commands; they were tried when the skill was
   installed, so follow them rather than improvising.
2. **For each fix:** make the change, take its pair (or measure it), look at both pictures, write
   its block in `summary.md`, commit. One fix at a time is what keeps a pair down to one difference.
3. **Before every commit:** run the check (below). Commit the record together with the changes.
4. **At the end:** fill in the header's `commits`, look at the record on the What's changed page,
   and give the user the pairs along with your summary.

## Where the record goes

One folder per set of changes, usually one working session on one branch:

```
docs/changes/YYYY-MM-DD-<short-name>/
  summary.md
  screenshots/NN-before-<what>.webp, NN-after-<what>.webp
```

The date is the day the work began. The short name comes from the branch, lower-case with hyphens
(for `claude/order-notes-x7k2p`, `2026-11-24-order-notes`); when the branch name says nothing about
the work, name it after the work instead. Start it from the template:

```sh
mkdir -p docs/changes/2026-11-24-order-notes
cp .claude/skills/change-record/assets/summary-template.md docs/changes/2026-11-24-order-notes/summary.md
```

If this branch already added a record, keep adding to that one: a new `###` block in the part it
belongs to, or a new `## N.` part. A second folder for the same branch would split one piece of
work across two entries on the page. (A separate piece of work that happens to share the branch,
such as first adding the What's changed page itself, keeps its own folder.) Leave other sessions'
records alone unless asked to fix them.

**The record shows where the work ended up, not the steps it took.** A reader wants the
difference between the site before this work and the site after it. So when a later change on
the same branch corrects, replaces or undoes a fix this record already has (the first attempt
was wrong, the owner asked for different wording, a review sent it back), don't add a new block
or part for the correction and don't keep the first attempt as history. Rewrite the earlier
block so it describes the end result, and retake its pair: "before" is the site before the
first of those changes, "after" is the site as it is now. Delete the pictures that are no longer
used, and anything under "Found but not changed" that has since been changed. A fix that was
undone completely leaves the record altogether. The commits keep the history; the record doesn't.

## What counts as a fix

Each thing a person using the site would notice is its own fix, with its own `###` heading, one to
three sentences, and its own pair. If you changed three things on one screen, that is three fixes
and three pairs, each showing only its own change.

"There is nothing to see" is almost never true of a fix. What changed is what someone experiences,
and that can nearly always be put on screen by doing the same thing on both sides:

| The fix                                                                         | What the pair shows                                                                                          |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Something new (a button, a section, a page)                                     | Before: the same screen without it, where someone would have looked. After: with it.                         |
| What happens after a tap (Back, where you land, what is kept, where focus goes) | The same taps on both sides, pictured where you end up.                                                      |
| A crash or an error                                                             | Before: the error as people met it. After: the page working.                                                 |
| A rule the server enforces (can't book a past date, can't go over a limit)      | What the person sees when they try: before, it went through or said something unhelpful; after, the message. |
| Depends on the day or time                                                      | The same moment on both sides with `--time`.                                                                 |
| A small phone, a tablet, a computer, the keyboard                               | `--width`/`--height`, or `--computer`; press keys in the steps. Say in the description which it is.          |
| Reduced motion, dark mode and the like                                          | Set it in the steps (`page.emulateMedia(...)`).                                                              |

Some fixes people notice all the same look identical in a screenshot: a page that loads faster,
a button a screen reader now announces by name, a title and picture that now appear when the link
is shared. Those are still `###` fixes. Their evidence is a **before-and-after table** of
measurements; "Measuring a fix that can't be seen" below says how. Use a table only when a pair
would show nothing: if the fix can be seen, it gets a pair, and may have a table as well.

Only a change that alters nothing on any screen and nothing that can be measured has neither:
the site's tests or build, a tidy-up of the code, a database update that only hardens
what already worked. Those are not `###` fixes. List them, one plain sentence each, in a part
called `## N. Behind the scenes` after the parts with fixes, saying what it means for running the
site. A set of changes that is all behind the scenes still
gets a record with just that part. Don't use this part to skip a pair or a measurement that is
merely awkward to take; the check counts them against the files you changed and will say so.

## What was found but not changed

When the work comes from testing or a review, not everything that was found gets changed: some
of it is a matter of taste, some would change what the site is for, some couldn't be made to
happen again. None of it is dropped silently. End the part it belongs to with a block headed
exactly `### Found but not changed`, after that part's fixes:

```markdown
### Found but not changed

- **The green of the buttons felt too bright to the tester.** A matter of taste: it is the
  site's own colour and is used the same way everywhere.
```

One line for each finding: what was found, in bold, in a few plain words, then why it wasn't
changed, in a sentence the site's owner would accept. It has no screenshots and no table, and it
isn't counted as a fix. Leave the heading out when everything found in that part was fixed.

**A security weakness that is still open is never described in the record**, in a commit
message or anywhere else in the repo, because an account of it tells people how to misuse it.
It is reported to the site's owner directly. The list for that part then has a single line
saying only how many there are: "**Two further findings were reported to the site's owner
directly.** They aren't described here, because an account of a weakness that is still open
would tell people how to misuse it."

## Taking a pair

`scripts/shoot-pair.mjs` runs one set of steps against both sites in two fresh browser windows of
the same size, and saves both pictures as WebP with the right names and size. One script driving
both sides is the point: the same page, person, data and scroll position, so the only difference
is the fix.

```sh
node .claude/skills/change-record/scripts/shoot-pair.mjs \
  --record docs/changes/2026-11-24-order-notes --part 1 --what order-note \
  --before http://localhost:8081 --after http://localhost:8080 \
  --steps "$SCRATCH/order-note.steps.mjs" \
  --reset ".claude/skills/change-record/scripts/test-data.sh restore $SCRATCH/people.sql"
```

`--help` lists every option and everything the steps function is given. The ports and the
`--reset` command are this project's; `references/test-copy.md` has them. The steps file says how
to get to the screen, as a person would. Keep steps files and saved test data in your scratch
folder, not in the repo; to try something out, pass a scratch folder as `--record` too.

```js
// order-note.steps.mjs
export default async function ({ page, url, side, signIn }) {
  await signIn("maya@example.com", "a-test-password");
  await page.goto(url("/account"));
  await page.getByText("No orders yet.").waitFor(); // wait for what the picture is about
  // Put the same thing at the top of the screen on both sides, with the fix below it in view.
  const heading = page.getByRole("heading", { name: "My orders" });
  await heading.evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
  // Only for a step one side can't do, such as pressing a button that is new:
  // if (side === "after") await page.getByRole("button", { name: "Add a note" }).click();
}
```

- **"Before" is the code just before this fix; "after" is that code plus only this fix.** Keep the
  "before" checkout at your last commit and the working tree one fix ahead of it; after
  committing a fix, move the "before" checkout up to that commit. If a fix is already buried in a
  commit with others, `references/test-copy.md` says how to separate it. The one exception is a
  fix that a later change on the branch corrected: its "before" is the site before the first
  attempt, so the pair shows the whole change and not the correction (see "Where the record goes").
- **`--reset` puts the test data back before each side.** Without it, steps that join, cancel,
  post or approve leave the second side starting from different data, which is the commonest way
  a pair ends up showing more than its fix. (A site that keeps its data only in the browser
  doesn't need it: each side opens in a fresh window with nothing stored.)
- **Phone by default** (390 × 844), because phone pictures are readable on the page without
  opening them. Use `--computer` only when the fix is about using a computer, and say so in the
  fix's description; the check fails otherwise.
- **Scroll to something that is on both sides and sits above the fix.** Something new isn't on
  the "before" side to scroll to, and a page the fix made longer scrolls further than the old
  one can. Reaching a screen by its address (`page.goto`) is steadier than tapping through menus,
  which can move the scroll afterwards. The script prints where each side ended up and warns when
  they differ.
- Return `{ clip: page.locator("…") }` from the steps to cut both pictures down to one part of the
  screen when the fix is small. Each side is cut around that element at the larger of the two
  sizes, so the pair still matches; a cut-down pair may be narrower than a phone.
- The script refuses to save two identical pictures. That means the fix isn't visible in the state
  your steps reach, or the "before" site is running the new code.

**Then open both pictures and look at them** (the Read tool shows WebP). The script prints which
bands of the picture differ and saves a copy with the differences marked in pink; a difference
somewhere the fix didn't touch means the two sides were not in the same state. Check that the fix
is in view, nothing is half-pressed, loading or mid-animation, no banner that only the development
site shows is in the picture, and everything shown is made-up test data. Look at what the fix did
to its surroundings too: longer wording that now wraps onto a second line, or a button that pushed
something off the screen, is worth knowing before anyone else sees it. Retake until the pair is
right. A pair that is nearly right misleads the reader more than a missing one.

## Measuring a fix that can't be seen

`scripts/measure-pair.mjs` measures the old and new site the same way and prints a table to paste
under the fix's `###` heading. It takes the same `--before`, `--after`, `--steps` and `--reset` as
`shoot-pair.mjs`; `--help` has the rest. Named with one site only, it reports what it finds there,
which is how to look for problems in the first place.

```sh
# How fast a page loads: the middle of several loads, slowed to a phone on mobile data
node .claude/skills/change-record/scripts/measure-pair.mjs --kind speed \
  --before http://localhost:8081 --after http://localhost:8080 --path /

# What an automated accessibility checker finds on one screen (needs: npm install --no-save axe-core)
node .claude/skills/change-record/scripts/measure-pair.mjs --kind accessibility \
  --before http://localhost:8081 --after http://localhost:8080 --steps "$SCRATCH/sign-up.steps.mjs"

# What search engines and link previews are told about a page; with --record it also saves a
# picture of roughly how the link looks when shared, named like any other pair
node .claude/skills/change-record/scripts/measure-pair.mjs --kind sharing \
  --before http://localhost:8081 --after http://localhost:8080 --path / \
  --record docs/changes/2026-11-24-order-notes --part 4 --what home-link
```

The rules that make a pair honest hold for a table too:

- **Both columns are measured the same way**: the same tool and settings, page, screen size and
  test data, on the code just before this fix and that code plus only this fix.
- **Measure speed on a production build of each side** (build both, then serve what was built),
  not on development servers, which send unoptimised code. `references/test-copy.md` says how
  this project is built and served.
- **A timing varies from one load to the next.** The script loads several times, gives the middle
  value, and says when the two sides' timings overlap. Leave such a row out, or measure again with
  more `--runs`; don't report a difference that could be chance.
- **Keep the rows the fix changed** and delete the rest. Put the sentence the script prints about
  how it was measured under the table.
- **An automated accessibility check finds only some kinds of problem.** A fix to how a screen
  works with the keyboard can usually be pictured instead (the focus ring where it now lands). For
  a fix a screen reader would notice that the checker doesn't count, write the table by hand from
  what the page tells it on each side: "What a screen reader says for the button | 'button' |
  'Close menu, button'". Read that from the page's accessibility tree on each side
  (`await page.locator("body").ariaSnapshot()` in a script like a steps file), don't guess it.
- **The picture of a shared link is drawn by the script** from the title, description and picture
  the page gives, laid out the same way on both sides. It is roughly, not exactly, what any one
  app shows, so the captions say "roughly how the link looks when shared".
- The same goes for anything else that can be counted or read off both sides (the number of
  taps to finish a task, what a signed-out visitor gets when asking for someone else's page):
  write the table by hand, from what you saw on each side.

## Writing summary.md

`assets/summary-template.md` is a starting point. Write for someone who runs the site:

- Name what is on screen, with buttons and headings in bold as they are written there (**Place
  order**). No file, function or table names; "a database update", not "a migration".
- Each fix: a `###` heading of a few words without a full stop; then what was wrong or missing and
  what happens now; then its pair on two consecutive lines, Before first. A blank line between the
  two stops them showing side by side.
- Each caption starts `Before:` or `After:` and says what to look at in that picture. The two
  captions describe the same screen; say who is signed in if it matters.
- A before-and-after table goes where the pair would: under the fix's sentences. Its first column
  says what was measured in words a visitor would understand ("Main content appears", not "LCP"),
  then a `Before` and an `After` column. Under it, one sentence on how it was measured.
- What was found and not changed goes last in its part, under `### Found but not changed`, one
  line each with its reason (see above).
- A record of a site review ends with `## N. What was checked`, after every other numbered
  part: a bulleted list of each thing people come to do that the review tried and how it came
  out, and the parts of the site it didn't check. No `###` headings, screenshots or tables.
- Open the record with a short paragraph on how the work was done, one on the screenshots (they
  come from a test copy with made-up people), and one on database updates if there are any.
- Finish the header last, in a small closing commit of its own: `commits` is the short hash of the
  first commit of the work, two dots, and the last (`ab0eb93..014c282`; the closing commit itself
  isn't counted), and `summary` is the one or two sentences shown in the list of records. The
  check rejects a header or wording left over from the template.

## Checking

```sh
node .claude/skills/change-record/scripts/check-record.mjs
```

Run it before each commit and before you finish. With no arguments it looks at this branch: it
fails if files changed and no record did, and it checks the record line by line (every `###` fix
has a pair or a before-and-after table, the two pictures are the same size and not the same
picture, a table's two columns aren't the same, names and captions are right, nothing in
`screenshots/` is unused, a "Found but not changed" list comes last in its part and gives a
reason for each finding). It also warns when files changed after the record was
last touched, which is how later fixes go unrecorded. `--all` checks every record.

What "this branch" is compared with: the commit marked with `--mark-start` when the branch was
made, if there is one; otherwise the branch named in `config.mjs`. `--base <ref>` overrides both
(when the work was committed straight onto an existing branch, pass the commit it started from).

Then see it as its readers will: run the site with the What's changed page switched on
(`references/test-copy.md` says how), open the record there, and read it through once. Pictures
further down the page may load as you scroll to them, so an empty frame in a full-page screenshot
is not a broken record.

When you report back, show the pairs with the summary (attach them or put them on a page) rather
than naming files. If you have no way to attach anything, give each picture's full path and say in
a sentence what it shows.

## If you can't take the pictures

Say so plainly, with what stopped you, and leave the check failing: that is the true state of the
branch. Do not fill the gap with a picture from another day or another part of the work, a mock-up,
an "after" on its own, or a number you didn't measure on both sides. Write the fix's text, tell the user which pairs are missing and what is
needed to take them (usually a way to run the test copy, or a key that some part of the page
needs), and carry on with the rest.
