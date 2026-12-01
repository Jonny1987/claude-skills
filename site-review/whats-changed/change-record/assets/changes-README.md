# Change records

One folder per set of changes (usually one working session), so the people running the site can see
what changed, why, and what it looked like before and after. These records are shown on the
**What's changed** page, which lists every folder here on its own (newest first), so keep the
format below exactly.

## Layout

```
docs/changes/
  YYYY-MM-DD-<branch-or-short-name>/
    summary.md
    screenshots/
      01-before-<what>.webp
      01-after-<what>.webp
      ...
```

- The folder name starts with the date the work began, so folders sort in order.
- Screenshot names start with the number of the part of `summary.md` they belong to, then
  `before` or `after`, then a few words for what they show. Lower-case, hyphens, no spaces.
- Take screenshots on a phone, so they're big enough to read on the page without opening them.
  Use a computer screenshot only when the fix is about how the site looks or works on a computer
  (the header across the top, a laptop screen, using a keyboard), and say so in the fix's
  description; the check script enforces this. Both screenshots in a pair are the same size.
- Screenshots are WebP, about 80% quality. Phone screenshots are 390 pixels wide and cut to one
  screen (844 pixels tall at most); computer ones are 1366 × 850. Keep a whole record under about
  2 MB.

## summary.md

It starts with this header, then plain-language sections:

```yaml
---
title: A short name for the set of changes
date: 2026-11-21 # the day the work began
branch: claude-changes-1 # the branch it was made on
commits: ac407b2..91ef5b3 # first..last commit of the work
summary: One or two sentences for a list of all change records.
---
```

Then one `## N. Heading` section per part of the work (a round of testing, say), numbered to
match the screenshot names. It may open with a short paragraph about the whole part, such as who
tested it. Then each fix in it gets its own block, so it's clear which screenshots show which fix:

```markdown
## 2. A steady header and a tidier order list

Tested by Sam, an accountant, on a computer.

### The header keeps its width on every page

On a computer the header changed width from page to page, and on narrower pages its links wrapped
onto two lines. It now sits at the same width on every page.

![Before: on the profile page the header is squeezed and its links wrap.](screenshots/02-before-header.webp)
![After: the header spans the window at the same width as every other page.](screenshots/02-after-header.webp)

### Each order is listed once

…
```

- `### Heading`: a few words saying what changed, in plain language, without a full stop.
- Then one to three sentences: what was wrong or missing, and what happens now.
- Then that fix's before-and-after pair, Before first, each on its own line with no blank line
  between them; they are shown side by side. Every fix that can be seen has a pair: what changed
  is what someone using the site experiences, and that can nearly always be put on screen by
  doing the same thing on the old site and the new one.
- A fix that people would notice but that looks the same in a screenshot (a page that loads
  faster, a button a screen reader now announces, a title that search engines now read) gets a
  **before-and-after table** instead of, or as well as, a pair. See below.
- Changes to the review process and its tools are not recorded at all, and are not mentioned in
  the site guide: the skills under `.claude/`, the agents' instructions (`CLAUDE.md`,
  `AGENTS.md`), this file, the record check and screenshot scripts, and the code of the What's
  changed and Site guide pages themselves.
- A change that alters nothing on any screen and nothing that can be measured (the site's tests
  or build, a tidy-up of the code, a database update that only hardens what already worked) is not a `###`
  fix. List it, one plain sentence
  each, in a part called `## N. Behind the scenes`, after the parts with fixes. A set of changes
  that is all behind the scenes still gets a record with just that part.
- A record of a site review ends with a part called `## N. What was checked`, after every other
  numbered part: a bulleted list, in plain words, of each thing people come to do that the
  review tried and how it came out, and the parts of the site it didn't check. No `###`
  headings, screenshots or tables.
- The two screenshots of a pair show exactly the same thing: the same page, scroll position, test
  data, signed-in person and screen size, taken from the site just before and just after the
  change, so the only difference is the fix. Run the old and new versions against the same test
  data rather than reusing a screenshot from another day or another part of the work. If one
  commit made several changes on the same screen, take the "before" from the code just before
  that commit and the "after" from the same code with only this fix's changes added, so no
  other change shows in the pair.
- Every screenshot sits under the `###` heading of the fix it shows. The **What's changed** page
  shows each fix as its own panel, and the check script makes sure every record follows this.

The image description starts with "Before:" or "After:" and is shown as the caption. Links work
only within the page (`#heading`) or to other websites (`https://…`). Write for someone who runs
the site, not for a developer: name what people see on screen, not files or functions.

## What was found but not changed

When a part of the work comes from testing or a review, whatever was found and not changed is
listed at the end of that part, after its fixes, so that nothing raised goes missing:

```markdown
### Found but not changed

- **The green of the buttons felt too bright to the tester.** A matter of taste: it is the
  site's own colour and is used the same way everywhere.
- **No way to pay for an order on the site.** Adding payment would change what the site is for,
  which is for its owner to decide.
```

- The heading is exactly `### Found but not changed`, and it is the last block of its part.
- One line for each finding: what was found, in bold, in a few plain words; then why it wasn't
  changed, in a sentence the site's owner would accept.
- No screenshots and no table: nothing changed, so there is nothing to compare.
- Leave the heading out when everything found in that part was fixed.
- **A security weakness that is still open is never described here**, because an account of it
  would tell people how to misuse it. The list for that part has one line saying only how many
  there are: "**Two further findings were reported to the site's owner directly.** They aren't
  described here, because an account of a weakness that is still open would tell people how to
  misuse it."

## A before-and-after table

For a fix that can be measured but not seen:

```markdown
### The home page loads much faster on a phone

The photos on the home page were far larger than the space they are shown in, so the page took
eight seconds to appear on mobile data. They are now sized to fit.

| What was measured           | Before | After  |
| --------------------------- | ------ | ------ |
| Main content appears        | 8.1 s  | 1.2 s  |
| Downloaded to show the page | 1.5 MB | 177 KB |

Measured by loading the page 5 times on each side in a phone-sized window with nothing saved,
slowed to a mid-range phone on mobile data; these are the middle values.
```

- The first column says what was measured, in words a visitor would understand; then a `Before`
  column and an `After` column, in that order. The cells can be numbers or words ("None", "Yes").
- Both columns are measured the same way: the same tool, page, screen size and test data, on the
  site just before the fix and the same site with only that fix. For anything that varies from
  one try to the next, such as a loading time, measure several times and give the middle value.
- Keep only the rows the fix changed, and leave out a difference that is no bigger than the
  variation from one try to the next.
- Say under the table, in a sentence, how it was measured.
- Use a table only when a pair of screenshots would show nothing. If the fix can be seen, it gets
  a pair; it can have a table as well.

## Taking the screenshots and checking a record

The `change-record` skill in `.claude/skills/change-record/` has the steps and the scripts (each
explains itself with `--help`):

- `scripts/shoot-pair.mjs` runs the same steps against the site as it was and the site as it is
  now, and saves the pair here at the right size, as WebP, with the right names.
- `scripts/measure-pair.mjs` measures the old and new site the same way (loading speed, what an
  accessibility checker finds, what search engines and link previews are told) and prints the
  before-and-after table.
- `scripts/test-data.sh` (when the site keeps data on a server) saves the local test data and puts
  it back before each picture, so both start from the same data.
- `scripts/site-browser.mjs` opens a phone-sized window on a local copy of the site and signs a
  test person in, for setting up test data or clicking through a change.
- `scripts/check-record.mjs` fails when a branch changes files without a record, when a fix has
  neither a pair nor a before-and-after table, or when a record breaks the format above. Run it before every commit; with `--all` it checks every
  record.
