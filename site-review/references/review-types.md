# The kinds of review

One section per kind. Each has two parts for two different readers:

- **Testing it** is for the tester of a round of that kind: what to look for and how.
- **Fixing it** is for whoever fixes what the tester found: what counts as evidence for a fix,
  and what to be careful of.

Read the section for your round's kind (in a round of two kinds, the section for each), and the
part for your role.

Contents: [ease of use](#ease-of-use) · [wording and content](#wording-and-content) ·
[look and consistency](#look-and-consistency) · [accessibility](#accessibility) ·
[things that break](#things-that-break) · [speed](#speed) ·
[search and sharing](#search-and-sharing) · [security and privacy](#security-and-privacy)

The kinds fall into three groups, by what drives the findings, and the group decides who checks
each kind:

- **Using the site:** ease of use, and wording and content. Who the person is and what they want
  drives what they find, so every person who tries the site checks all of these that were
  chosen, in one visit, and marks each finding with its kind.
- **A technique:** look and consistency, accessibility, and things that break. A deliberate
  method drives the findings, one an ordinary visit wouldn't use, so each has a round of its own.
  Its tester still plays a person.
- **Measuring:** speed, search and sharing, and security and privacy. Pages or code are examined,
  with no person to play, each in a round of its own.

Whatever the kind, a tester reports and doesn't edit, works only on the local test copy with
made-up accounts, and gives each finding with a screenshot, the exact words on screen or the
measurement, what they expected instead, and how much it matters.

`SCRIPTS` below is the folder of scripts your brief names. With only one site named,
`measure-pair.mjs` reports what it finds there, which is how a tester looks for problems; with
`--before` and `--after` it prints the before-and-after table for a fix.

## Ease of use

**Looks for:** where a real person gets stuck, lost or surprised while trying to get something
done: can't find it, doesn't understand what a step wants, loses their place, doesn't know
whether it worked.

**Testing it.** You are the person your brief describes, with their aim, on their device. Use the
site in a browser as they would, without looking at the code. Say what you expected at each point
where it went differently, and whether you got the thing done in the end.

**Fixing it.** Evidence is a before-and-after pair, taken by doing the same thing on both sides.
Fix what stopped or misled the tester, not what they would have designed differently. A change to
what the site is for is the owner's to make: note it instead.

## Wording and content

**Looks for:** labels and buttons that don't say what they do, error messages that don't say what
to do next, empty screens that explain nothing, jargon, typos, the same thing called by two names,
a tone that doesn't fit the people the site is for, facts that are out of date or contradict each
other.

**Testing it.** You are the person your brief describes, and you know nothing of how the site
was built. Read everything as they would, with what they know and what they came for. Go through
what they would do, and deliberately reach the screens people see when things go wrong or
there is nothing yet: errors, empty lists, confirmations, emails if they can be seen locally.
Quote the exact words, say what you took them to mean, and what you needed to be told instead.

**Fixing it.** Evidence is a before-and-after pair of the screen with the words on it. Keep the
site's own voice; don't rewrite everything into yours. Check a new, longer wording still fits on
a phone. Don't change legal text, prices or promises: note those for the owner.

## Look and consistency

**Looks for:** things that should match and don't (spacing, type sizes, colours, button styles,
corner shapes between screens), things out of line, text cut off or overflowing, layouts that
fall apart at some width, a dark mode with unreadable parts, pictures stretched or blurry.

**Testing it.** You are the person your brief describes: follow the path they would take
through the site, so that the screens you examine are the ones they would see. Take screenshots
of those screens at a small phone (320 wide), a phone (390), a tablet (768) and a computer
(1366), and in dark mode if the site has one. Compare like with like, and report each inconsistency with the two screenshots that show it.

**Fixing it.** Evidence is a before-and-after pair at the size where it showed
(`--width`/`--height`, or `--computer`; say which in the fix's description). Bring odd ones out
into line with what the site already does most; don't redesign. Use the project's existing styles
and components rather than new one-off values.

## Accessibility

**Looks for:** anything that stops someone who can't use a mouse, can't see the screen, sees it
poorly, or is sensitive to motion: controls that can't be reached or worked with the keyboard, no
visible focus, focus that jumps or gets lost when something opens or closes, buttons and fields
with no name for a screen reader, pictures with no description, text too faint to read, pages
that break when zoomed to 200%, motion that ignores a reduced-motion setting, errors announced
only by colour.

**Testing it.** You are the person your brief describes, who can't use a mouse or can't see the
screen well, doing what they came to do. Do three things along the way:

1. Run the automated check on each main screen (it needs `npm install --no-save axe-core` in the
   project folder):

   ```sh
   node SCRIPTS/measure-pair.mjs --kind accessibility --after http://localhost:8080 --path /
   ```

   (`--steps FILE` instead of `--path` to reach a screen that needs signing in or tapping.)

2. Do what you came to do using only the keyboard (Tab, Shift+Tab, Enter, Space, Escape, arrows),
   and report where focus can't be seen, goes somewhere unexpected, or can't reach something.
3. Read each screen the way a screen reader presents it, from the page's accessibility tree
   (`await page.locator("body").ariaSnapshot()` in Playwright), and report controls with no name,
   names that don't say what the thing does, and headings out of order.

The automated check finds only some kinds of problem, and a clean result doesn't mean the screen
is usable; the keyboard and screen-reader passes matter more.

**Fixing it.** Evidence is a pair when the fix can be seen (the focus ring where it now lands,
readable contrast, the page at 200% zoom). When it can't, a before-and-after table: the checker's
counts from `measure-pair.mjs --kind accessibility`, or a hand-written table of what the page
tells a screen reader on each side ("What a screen reader says for the menu button | 'button' |
'Open menu, button'"), read from the accessibility tree, not guessed. Prefer the right HTML
element (a real button, a real label) over adding ARIA attributes to the wrong one.

## Things that break

**Looks for:** what happens when people do something unexpected or conditions are bad: empty,
very long or odd input (emoji, an apostrophe in a name, a pasted paragraph), a button pressed
twice, Back and Forward and Refresh in the middle of something, a link opened signed out or in a
second tab, a slow or dropped connection, a page with no data or far too much, dates across
midnight or time zones, broken links, errors in the browser console, and other browsers.

**Testing it.** You are the person your brief describes on a bad day: hurried, distracted, on a
poor connection, and not doing things in the order the site expects. Do what they came to do,
taking each step wrongly as well as rightly, and report what you did, what happened, and what should have. Useful
Playwright tools: `context.setOffline(true)` and slowed routes for bad connections,
`page.on("console")` and `page.on("pageerror")` for errors, and `firefox` and `webkit` as well as
`chromium` for other browsers (Safari is `webkit`).

**Fixing it.** Evidence is a pair: the failure as people met it, and the same steps now working
or explaining themselves. Fix the cause where it was found, not just the symptom the tester hit.
If the same mistake is in other places (the neighbouring forms, say), don't fix them: name them
in what you send back, and the organiser decides whether they are part of this review. If the
fix changes what the server accepts or stores,
say so in your report: it gets a separate security review.

## Speed

**Looks for:** pages that are slow to show their main content, pages that download far more than
they show (oversized pictures, unused code, fonts), content that jumps about as it loads, a page
that freezes while scripts run, and things loaded up front that could wait.

**Testing it.** Measure rather than play a person. Measure the pages your brief names, which are
those of the parts of the site this review covers, and no others. Say which are slowest and
heaviest, and look into why (the largest files, what holds up the first paint):

```sh
node SCRIPTS/measure-pair.mjs --kind speed --after http://localhost:8080 --path /
```

Measure a production build, not a development server, which sends unoptimised code and whose
numbers say little about the live site. Your brief gives its address, and
`NOTES/for-testers.md` says how to start it.

**Fixing it.** Evidence is the before-and-after table from `measure-pair.mjs --kind speed`, with
the rows the fix changed, measured on production builds of both sides. If the fix can also be
seen (a placeholder while a picture loads, content that no longer jumps), add a pair. Timings
vary from load to load: the script loads several times, gives the middle value, and says when
the two sides overlap. Leave such a row out, or measure again with more `--runs`. Don't trade
away what people see: check pictures are still sharp and nothing is missing after the fix.

## Search and sharing

**Looks for:** pages with no title or description of their own, or the same one on every page;
links that show no title or picture when shared in a chat or on social media; pages search engines
are told to stay out of by mistake (or aren't, when they should be: admin and account pages);
content that only exists after scripts run, which link previews never see; several main headings
or none; no stated language; missing `robots.txt` or sitemap on a public site.

**Testing it.** Audit rather than play a person. Check each kind of public page among those your
brief names (home, a listing, a detail page, an article), and the site-wide files they depend on
(`robots.txt`, the sitemap), and report what is missing or wrong:

```sh
node SCRIPTS/measure-pair.mjs --kind sharing --after http://localhost:8080 --path /
```

**Fixing it.** Evidence is the before-and-after table from `measure-pair.mjs --kind sharing` and,
with `--record FOLDER --part N --what WORDS`, a pair of pictures of roughly how the link looks
when shared. Caption those "roughly how the link looks when shared in a chat app". Write titles
and descriptions that are true of the page and read naturally; don't stuff them with keywords.
Don't open pages to search engines that the site deliberately keeps private; if in doubt which a
page is, note it for the owner. The picture and address a page gives for sharing usually need the
live site's address, so check how the project knows it rather than writing `localhost` into the
page.

## Security and privacy

**This kind gets extra care.** The organiser chooses which findings to fix, as in any round, and
every fix is then reviewed a second time by a separate agent. A finding whose fix could lock
people out or lose data, or that needs something only the owner knows or can do, is left as it
is and reported to the owner in the chat. While it is still open it is never described in the
record, a commit message or anywhere else in the repo.

**Looks for:** people seeing or changing what isn't theirs (another person's page, order or
profile by changing an address or an id; a signed-out visitor reaching signed-in pages or the
data behind them; an ordinary account doing what only an owner or admin should); rules enforced
only in the browser and not by the server or database; input that is trusted when it shouldn't be;
keys, passwords or tokens in the code, its history or what is sent to the browser; more personal
data sent to the browser than the page shows; sign-in and password reset that can be abused;
out-of-date packages with known holes.

**Testing it.** Read the code and probe the local test copy, for the features your brief names:

1. Read how sign-in, sessions and permissions work, which those features rest on, and every place
   the server or database decides who may read or write what in those features.
2. Try it as the wrong person on the local test copy, with two made-up accounts and signed out:
   ask for each other's things, call the server's functions directly, skip steps.
3. Search the whole repo, its git history and what the browser receives for secrets, and run the
   package manager's audit (`npm audit` or the project's equivalent). These two checks always
   cover the whole repo, not only the features your brief names: a leaked key or a package with
   a known hole puts the whole site at risk wherever it sits, so what they find counts as in
   the review. Search the history for secrets only; don't read its commit messages.

For each finding: what someone could do, how you tried it and what came back, how serious it is,
what change would close it, what that change could break, and whether closing it needs anything
only the owner knows or can do (a page that may be public on purpose, a key to replace, a
setting outside the repo). Only what you confirmed on the test
copy is a finding; say separately what you suspect but couldn't confirm. Only ever probe the
local test copy, never the live site or a hosted database. If you find a key or password, say
where it is and never copy its value anywhere.

Apart from those two checks, stay with the features your brief names. The owner chose what gets
reviewed, and was told the rest would not be checked. If, while reading code those features share
with others, you notice any other serious weakness in another part of the site, say so in one line,
marked as outside what you were asked to review, and don't investigate it further.

**Fixing it** (only the findings your brief names). Evidence is what the wrong person now gets
when they try: a pair if there is a screen to show, otherwise a hand-written before-and-after
table ("A signed-out visitor asks for someone else's orders | Got the list | Refused"). In the
record, describe what is protected, not how to get at it. Check afterwards that the people who
should get in still can: the usual way a security fix goes wrong is by locking them out. If you
can't close a finding without risking that, or without losing data, take your change back out,
leave the finding as it was, and say so in what you send back. Say in
your report that the fix needs the separate security review.

Findings that were not changed are not described in the record. Its "Found but not changed" list
for this round has one line, which says only how many there are and that they were reported to
the site's owner directly.
