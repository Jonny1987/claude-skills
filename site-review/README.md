# site-review: a Claude Code skill

Type `/site-review` to have Claude Code review your site and make the changes itself. It runs
the review in rounds. Each round a fresh AI agent tests the site in one particular way, usually as a particular
person with their own role and aim, and reports what it found, a second agent fixes it, and the
next round's tester checks that fix before looking further.

It works in any project. It first takes a few minutes to read through your site's code and list
its areas and what people do in each, then asks four things:

1. **What kinds of improvement?** Choose any of:

   | Group          | Kind                 | What it covers                                                 | How it's tested                              |
   | -------------- | -------------------- | -------------------------------------------------------------- | -------------------------------------------- |
   | Using the site | Ease of use          | Getting things done, confusing steps                           | By every person who tries the site           |
   | Using the site | Wording and content  | Unclear labels, error messages, empty screens, typos           | By every person who tries the site           |
   | A technique    | Look and consistency | Spacing, type, colours, layout at different screen sizes       | An agent comparing screens side by side      |
   | A technique    | Accessibility        | Keyboard-only use, screen readers, contrast, zoom              | Keyboard and screen-reader passes, a checker |
   | A technique    | Things that break    | Odd input, double taps, Back, slow connections, other browsers | An agent trying to break it                  |
   | Measuring      | Speed                | How fast pages load, heavy pictures and code                   | Measured, several loads each                 |
   | Measuring      | Search and sharing   | What search engines read, how links look when shared           | Read the way search engines read it          |
   | Measuring      | Security and privacy | Who can see or do what, sign-in, exposed keys                  | A code review and probing a local copy       |

   The two **using the site** kinds are checked together by every person who tries the site:
   each is someone with an aim of their own, who reports whatever got in their way, as a real
   visitor would meet it. Each **technique** kind (still tested by someone playing a person, but
   with a deliberate method) and each **measuring** kind gets a round of its own.

   **Security gets extra care:** every security fix is reviewed a second time by a separate
   agent. A finding whose fix could lock people out or lose data, or that needs something only
   you know or can do, is left as it is and reported to you in the chat with the reason. It is
   never written into your repo while it is still open.

2. **Which parts of the site?** The core areas (recommended), everything, or areas you choose.
   The core areas are the default: if you don't choose, those are reviewed, and Claude tells you
   which they are. You see the areas and what people do in each, and can add or strike lines.
   Parts you leave out are not checked in any way, security included, even if their code is
   live, apart from a search of the whole repo for exposed keys and out-of-date packages when
   security is chosen.

3. **How many people should try the site?** 3, 5 or 10. Each is a different person with an aim
   of their own, followed by the fixes for what they ran into. Each technique or measuring kind
   you chose adds one round of its own (more of a technique kind if you ask), so 5 people plus
   accessibility and speed is 7 rounds. If you chose no "using the site" kind, this question is
   skipped and each kind gets its round.

4. **Record the results on a "What's changed" page?** If yes, every fix is written up in plain
   language with before-and-after evidence, on a page linked from your development site's main
   page (never the live one). The first time, Claude adds that page to your repo, along with a
   `docs/changes/` folder and a rule that later changes get recorded too. The page and its link
   stay hidden everywhere until a copy of the site is built, published or started with
   `SITE_REVIEW_PAGES=on` (lower case, exactly). Claude wires that switch into however your site
   is published and tells you which setting to make on your development site, where, and how to
   tell it worked. A second agent then checks that nothing but that setting can put the page on a
   site. If you have no development site, it shows on a local copy only for now, and Claude says
   so: one you make later needs the setting and nothing else. If no, you get the evidence in the
   chat and nothing is added to your repo except the fixes.

## How it works

- **On a branch of its own.** The work goes on a branch called `site-review/` and the date,
  started from whichever branch you have selected, so nothing lands on your own branch until you
  merge it. On your computer it makes that branch. In a cloud session, which has already made a
  branch for itself from the one you picked, it asks to rename that branch instead, since
  renaming changes where the work is pushed. To never be asked, add a line to your project's
  `CLAUDE.md`: "A site review may rename the session's branch to site-review/DATE." It follows
  the session's usual rules about pushing, and otherwise doesn't push or open a pull request
  unless you ask.
- **Claude organises; other agents do the work.** The Claude you talk to asks the questions,
  plans the rounds, decides what gets fixed and reports to you. The testing and the fixing each
  happen in a separate agent that starts fresh, writes its detail to a notes folder outside your
  repo, and hands back a few lines. That keeps a long review from running out of room in the
  conversation, and keeps each tester from knowing what was changed before it.

## Choosing what gets reviewed

A large site has more in it than a few rounds can cover, and a review that wanders into whatever
its testers happen to find leaves you not knowing what was looked at. So before any question,
an agent reads the site's code (without running it or changing anything) and lists its areas,
such as "browsing tours", "booking" or "account", and every **flow** in them: one thing a person
comes to do, with who does it and what has happened when it worked. It recommends the few areas
the site couldn't do without as the core, and points out anything that looks hidden or
unfinished, which is left out unless you include it.

You choose the areas, and can strike or add single flows. Everything the review does keeps to
that choice: who the testers play, which pages are measured, and what the security review reads
(plus the sign-in and permission rules those areas rely on, and a search of the whole repo for
exposed keys and out-of-date packages). Something a tester notices outside it is listed as not
changed, with that reason. The one exception is damage the review itself did: if a page you left
out stops loading because of a fix, that is put right.

The testers in each round still aren't shown the list: each is a person with an aim of their
own, and Claude only chooses aims that pass through the flows you chose. After the last round,
fresh testers walk every flow in your scope and check it ends as it should, and the pages you
left out are opened to check they still load; whatever is fixed after that is tried once more.
The closing summary, and the last part of the What's changed record, list each flow as worked,
fixed and now working, still failing (with why), or not possible to try on a local copy (with
why), and name what you left out as not checked.

## Before-and-after evidence

Every fix comes with proof that differs only in that fix:

- **Something you can see** gets a pair of screenshots, taken by doing the same thing on the old
  site and the new one.
- **Something you can only measure** (a faster page, a button a screen reader now reads, a title
  search engines now see) gets a small table with a Before and an After column, measured the same
  way on both. Loading times are the middle of several loads, and a difference no bigger than
  the variation between loads isn't reported.

## What gets fixed, and what doesn't

Claude chooses which of a tester's findings to fix; you aren't asked to pick. It fixes what
matters most to the people using the site, and leaves out matters of taste and anything that
would change what the site is for.

Nothing a tester raised is dropped silently. Every finding that wasn't changed is listed with
the reason, in that round's part of the What's changed page under **Found but not changed** (or
in the chat, if you chose not to record). The one exception is a security weakness that is still
open: the page says only how many there were, and you get the details in the chat.

## Installing

The whole `site-review` folder is the skill. Put it where Claude Code looks for skills:

- **For all your projects, on your computer:** in your personal skills folder, so that this file
  is at `~/.claude/skills/site-review/README.md`.
- **For one project, shared with everyone who works on it:** in that repo, at
  `.claude/skills/site-review/`, and commit it.
- **For cloud sessions (claude.ai/code):** those don't see your computer's personal folder. Either
  use the per-project option above, or save the skill to your account as a plugin. A plain skill
  upload does not work for this skill: its `SKILL.md` carries the setting
  `disable-model-invocation`, and claude.ai refuses an uploaded skill that has it. In a session
  on this repository, ask Claude: "Build the site-review plugin and send me the file." Claude runs
  `python3 build-plugin.py site-review` and sends you `site-review.plugin`; press **Save plugin** on it.

## Using it

Type its name, in a Claude Code session on your project:

    /site-review

or add what you want, and it skips the questions you've already answered:

    /site-review Make the site easier to use and accessible with 5 people, and put the results on What's changed.

The skill starts only when you type `/site-review`. Claude cannot start it by itself: a review
runs many agents over several rounds on a branch of its own, so a passing "make this better"
should not set one off.

## What's inside

|                                   |                                                                                                                                                                                          |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SKILL.md`                        | The process Claude follows as organiser: the rounds, the final pass and the rules.                                                                                                       |
| `references/look-then-ask.md`     | The first part, read once: the survey of the site and the four questions Claude asks you.                                                                                                |
| `references/set-up.md`            | The second part, read once: the review's branch, getting the site running, and planning the rounds.                                                                                      |
| `references/briefs.md`            | The written instructions it gives each agent: survey, set-up, tester, fixer, reviewer, finisher.                                                                                         |
| `references/review-types.md`      | For each kind of improvement: who the tester is, how they test, and what counts as evidence.                                                                                             |
| `references/add-whats-changed.md` | How Claude adds the What's changed page to a repo, the first time you say yes.                                                                                                           |
| `whats-changed/change-record/`    | The record format and the scripts: matched before-and-after screenshots, measurements (speed, accessibility, search and sharing), and a checker. Copied into your repo when you say yes. |
| `whats-changed/page-example/`     | A working What's changed page from another project, for Claude to rebuild in your site's own style.                                                                                      |

You need your site in a git repository, and a site Claude can run a copy of: it works on two
copies running side by side, the old code and the new, on made-up test data. Nothing touches your
live site.
