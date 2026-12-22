# Look, then ask

The first part of a review, done once, before anything is set up. `SKILL.md` sends you here and
is where you go back to afterwards. `SKILL` is the skill's folder and `NOTES` the notes folder
made in step 1, as in that file.

You can't offer a choice of what to review until something has looked at the site, so a quick
survey of its code comes before any question. Tell the user in a line that you are taking a few
minutes to look at the site first.

1. **Make the notes folder**, outside the repo: a folder of its own in your scratch space (or
   `mktemp -d`). Everything below called `NOTES/…` goes in it.

2. **Start the survey agent** with the survey brief. It only reads the repo: it doesn't run the
   site, needs no test copy, changes no file, and should take minutes. It writes
   `NOTES/flows.md`, the list of every **flow** on the site: one thing a person comes to do, with
   who does it, what they do, and what "done" looks like, which is what has happened when it
   worked ("the customer's booking is confirmed, and the guide sees them on the tour's list"),
   not the exact words on screen. It sends back what the site is for; the site's **areas**,
   about five to twelve, in plain words ("browsing tours", "booking", "your bookings",
   "account"), each with what it lets people do, how many flows it has, and whether it looks core
   or secondary and why; which areas it recommends as the core, usually two to four, without
   which the site would have no point; anything that looks hidden or unfinished; and the public
   pages. Read `NOTES/flows.md`: you need it to ask about the scope and to plan the rounds.

Then ask four things, in one go (with the question tool if you have one, otherwise in chat).
Skip a question the request already answers ("speed it up" answers the first, "the sign-up
flow" the second, "do five rounds" the third).

1. **What kinds of improvement?** They can choose several. Offer all eight, each with its few
   words of explanation:

   | Kind                 | In a few words                                                                                                               |
   | -------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
   | Ease of use          | Getting things done: finding, signing up, confusing steps                                                                    |
   | Wording and content  | Unclear labels, error messages, empty screens, typos, tone                                                                   |
   | Look and consistency | Spacing, type, colours, layout on different screen sizes                                                                     |
   | Accessibility        | Keyboard-only use, screen readers, contrast, zoom                                                                            |
   | Things that break    | Odd input, double taps, the Back button, slow connections, other browsers                                                    |
   | Speed                | How fast pages load, heavy pictures and code                                                                                 |
   | Search and sharing   | What search engines read, how links look when shared                                                                         |
   | Security and privacy | Who can see or do what, sign-in, exposed keys. Each fix gets a second review; what is too risky to change is reported to you |

   If your question tool allows only a few choices per question, split them into two questions
   that each allow several answers: the first four ("what people see and do") and the last four
   ("behind the page"), and say the second may be left empty. If they don't choose, or say "you
   decide", use ease of use, wording and content, and things that break.

   The kinds fall into three groups by what drives the findings, and the groups decide how the
   rounds are counted (question 3):
   - **Using the site:** ease of use, and wording and content. Who the person is and what they
     want drives what they find. Every person who tries the site checks all of these that were
     chosen, in the same round: a real visitor doesn't meet a confusing step and an unclear label
     as separate things.
   - **A technique:** accessibility, things that break, and look and consistency. A deliberate
     method drives the findings (keyboard and screen reader, misuse on purpose, screenshots at
     several widths), one an ordinary visit wouldn't use, so each gets a round of its own. Its
     tester still plays a person.
   - **Measuring:** speed, search and sharing, and security and privacy. Pages or code are
     examined, with no person to play, and each gets a round of its own.

2. **Which parts of the site?** Offer:
   - **The core areas** (recommended), naming the ones the survey recommended ("browsing tours
     and booking").
   - **Everything**: say how many areas and flows that is, and that it takes proportionally
     longer.
   - **Let me choose**, followed by the areas to tick. If your question tool allows only four
     choices per question, split the areas the way the kinds are split above, into questions of
     up to four that each allow several answers, or give them as a numbered list in chat to
     answer with numbers. Put the core areas first and mark each "(recommended)", so the owner
     starts from the survey's choice and adds to it or takes from it. A question tool can't tick
     boxes in advance, so say that ticking nothing means the core areas.

   The core areas are the default. If they don't choose, say "you decide", or tick nothing in
   the list, the scope is the core areas the survey recommended; say so in your next message,
   naming them, so that it is never a surprise what was left out.

   In the message that asks, show the areas with their flows, one line each, so the owner can add or
   strike lines by replying. For a large site, show the flows of the core areas and only how many
   the others have. Show flows that look hidden or unfinished marked as such: they are left out,
   even with "Everything", unless the owner says to include them. Say plainly: "Features you leave
   out are not checked in any way, including for security, even if their code is live, apart from a
   search of the whole repo for exposed keys and out-of-date packages." (Leave out the part after
   "live" when security isn't among the kinds.) Give sizes in flows, rounds and final-pass testers
   (one for about every eight flows in the scope; see "After the last round" in `SKILL.md`), never in time or
   cost, which you can't know: "Everything: 9 areas, 64 flows, about 8 testers at the end. The core
   areas: 3 areas, 21 flows, 3 testers at the end."

   **If the request named a part of the site** (the sign-up flow, the checkout), that is the scope:
   skip this question, and say in the same message which areas and flows it covers and that the
   rest won't be checked.

3. **How many people should try the site?** Offer 3 (a quick pass), 5, and 10 (thorough). Say
   in a few words what that means: each is a different person with an aim of their own, who uses
   the site and reports whatever got in their way, followed by the fixes for what they ran into.
   More people take proportionally longer. Then give the total: the people, plus one round for
   each technique or measuring kind chosen ("5 people, plus one round each for accessibility and
   speed: 7 rounds"). When the request already named the kinds, give it in the same message;
   otherwise say how it is counted there, and give the total in your next message, once the
   kinds are known. The owner may ask for more rounds of a technique
   kind; each further one applies it to different flows, with a different person and device. If
   the scope has many more flows than the people can pass through, say that they will reach only
   some of them and the final pass walks every one.
   - If no "using the site" kind was chosen, skip this question: each chosen kind gets one round,
     and a technique kind more if the owner asks. When the kinds aren't known yet, ask it all the
     same, and say it doesn't apply if neither ease of use nor wording and content is chosen.
   - A request that says "do five rounds" or "five rounds of ease of use" answers it: read it as
     five people when a "using the site" kind is among the kinds, and say what the total comes
     to. When none is, read it as that many rounds in all, the ones beyond one for each chosen
     kind going to the technique kinds.
   - If they don't choose, or say "you decide", use 5 people.

4. **Record the results on a What's changed page?**
   - **Yes.** Every fix is written up in plain language with before-and-after evidence (a pair of
     screenshots, or a table of measurements for fixes that can't be seen) and shown on a What's
     changed page linked from the main page of the development site (never the live one). Say
     plainly what this adds to the repo: the page itself, a `docs/changes/` folder of records and
     screenshots, a `change-record` skill under `.claude/skills/`, and a rule in the project's
     instructions so that later changes get recorded too.
   - **No.** The before-and-after evidence is shown with each round's summary in the chat, and
     nothing is added to the repo except the fixes themselves.

   **Don't ask this one when the repo already has `.claude/skills/change-record/`** (look; don't
   read it). The page is already set up there and the project's own rules say every change is
   recorded: record.

**Say where the work will go, in the same message:** on a branch of its own called
`site-review/YYYY-MM-DD`, started from the branch they have selected.

**If this session came with a branch of its own** (a cloud session does: it makes one, from the
branch the user picked, with a name such as `claude/…`), the review's branch is that branch
renamed, and the session's own rules usually say to push only to the branch it made. Renaming
changes where the work is pushed, so that is the user's to agree to. Ask it as one more question:
"Put the review on `site-review/YYYY-MM-DD`? This session's branch `NAME` would be renamed to
it." Skip the question when the branch is already called `site-review/…`, or when the user's
request or the project's instructions already say the session's branch may be renamed. If they
say no, keep the session's branch as it is.

If there is nobody to ask, review the core areas the survey recommended with ten people using the
site (ease of use, and wording and content) plus one round of things that break, eleven rounds in
all, record on a What's changed page only when
the repo already has one, and leave a session's own branch under the name it has.

**Mark the scope in `NOTES/flows.md`**: every flow is marked "in scope" or "left out", and no line
is ever deleted, so that what was left out can still be named at the end. A line the owner struck is
marked "left out" even when its area is in; a line they added goes in its area, marked "in scope"; a
flow the survey marked hidden or unfinished is "left out" unless they included it. An area is in the
scope when any of its flows are. Note the scope in `NOTES/progress.md` too.

When the questions are answered and the scope is marked, go on to `references/set-up.md`.
