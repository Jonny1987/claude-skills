---
title: A short name for the set of changes
date: YYYY-MM-DD
branch: the-branch-it-was-made-on
commits: first..last
summary: One or two sentences for the list of all change records.
---

# A short name for the set of changes

Made in one working session on DAY MONTH YEAR, on the branch `the-branch-it-was-made-on`.

**How the work was done.** Who asked for what, or who tested it and how, in two or three sentences.

**About the screenshots.** They come from a test copy of the site filled with made-up people
and data. Each before-and-after pair shows the site just before a change and the same
site with only that change added, with the same test data and the same steps.

**Database updates.** Leave this paragraph out unless there are any. Say what each one is for, and
how it gets applied.

## 1. A few words for this part of the work

Tested by NAME, WHO THEY ARE, on a phone. (Leave out if nobody tested it.)

### A few words saying what changed

What was wrong or missing, in a sentence or two. What happens now, naming the **buttons** and
headings as they appear on screen.

![Before: what this picture shows, and what to look at.](screenshots/01-before-what.webp)
![After: the same screen, and what is different.](screenshots/01-after-what.webp)

### The next fix

…

![Before: ….](screenshots/01-before-next-what.webp)
![After: ….](screenshots/01-after-next-what.webp)

### A fix that can be measured but not seen

What was slow, unreadable to a screen reader or missing for search engines, and what happens now.
Use a table like this one instead of screenshots only when both pictures would look the same.

| What was measured                | Before | After |
| -------------------------------- | ------ | ----- |
| What was measured, on which page | 0.0 s  | 0.0 s |

Say how it was measured, in a sentence.

### Found but not changed

- **What the tester found, in a few plain words.** Why it wasn't changed. (Leave this heading
  out if everything found in this part was fixed.)

## 2. Behind the scenes

These change nothing people see or could measure, but affect how the site is run:

- **What it is, in plain words.** What it means for running the site.

## Still to do

- Anything planned that this set of changes leaves for later and that no tester raised. What a
  tester raised and wasn't changed goes under "Found but not changed" in its own part. Leave
  this part out if there is nothing.
