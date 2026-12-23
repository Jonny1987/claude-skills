# My global rules (loaded at session start by my global-rules account plugin)
Follow these in every session, the same as a global CLAUDE.md.
To change a rule, edit `global-rules/rules.md` in the Jonny1987/claude-skills repo and push it to main. Sessions download this file when they start, so the plugin needs no new upload.

## Issues outside the current task
When you notice a bug, code smell, or other problem outside the current task:
- Do not fix it or create a Trello card on your own. Say in one line what you noticed as soon as you notice it,
  keep working, and at the end of that reply tell me in plain words what it is, where it is (file and line, or the page), one concrete example of what goes wrong, and why it matters.
- Then suggest one of these and ask me. With every suggestion say why you chose it, in a sentence of its own:
  for Fix it now, why it needs doing now and why it fits this session; for a card, why it should not be fixed here,
  why that list (To Do or Backlog) and why that label (Claude or Manual). "Small" or "could wait" alone is not a reason.
  - Fix it now: when it needs doing now, a session can do it, and it fits this session. Weigh how closely it relates
    to the current work (same files or component, context already loaded), how big it is, and how much room is left:
    `bash "$(find ~/.claude/plugins ~/.claude/skills -path '*/todo/context-check.sh' | head -1)"` reports the context size.
    After a compaction, or past that limit, suggest only small, closely related fixes. Make the fix its own commit.
  - Add a Trello card: everything else, so that another session or I can do it. Suggest its list and label (see below).
- Answer any questions I have about it. Only fix it or create the card after I clearly say yes.
  If I say no or don't answer, move on; /later can still sweep the conversation for it.
- Board: the Trello board whose name is the same as or similar to this repo's name. Tell me which board you picked.
  If there is no single clear match, show me the candidates and ask.
- List: suggest To Do or Backlog for every issue, here and in /later. It is only a suggestion: I decide,
  and I may change it before the cards are created.
  - To Do: needs doing now. Nothing is left to decide and the project is better for having it at its current stage.
  - Backlog: could wait or should wait. It might never be done, or the decision is better made later, for example
    after asking users whether they need it or after analysing how they use the product.
  - Don't decide by category: a feature, optimisation or big refactor is not Backlog just because the project is an MVP.
    Look at what the product does today. Something that fits the current features and probably matters to how people
    will use it goes in To Do. A completely new thing that users might not need goes in Backlog.
  - If you can't tell what stage the project is at or what it does today, ask once per session.
  - If the board lacks one of the two lists, say so and ask where the card goes. Don't create lists unless asked.
- Label: suggest Claude or Manual for every issue as well, and attach that label to the card. This is me asking
  for labels, in /later too. If the board lacks them, create them (Claude blue, Manual orange) and tell me.
  - Claude: a session can finish it from the repo with the access it has.
  - Manual: it needs me, for example an account dashboard, credentials or payments, a product or design decision,
    or testing by hand. Split a mixed task into two cards if the parts separate; if not, use Manual and note Claude's part.
- Card: a short imperative title. The description must make sense to a session that never saw this conversation:
  the file path and line, what's wrong, a suggested fix, a rough size, how to tell it is done, and the repo and branch.
- Check both lists for an existing card on the same issue first.

## Picking up work from Trello
When I ask to get, pick up or work on tasks from the To Do list, use the /todo skill. Never start work on a card on your own.

## Testing and finishing a Trello card
- Always try to test each card you implement yourself: run it and look at the result, as a person using it would,
  against what the card says done looks like.
- When a card's work is finished, move it yourself; don't ask first. This overrides a skill that says to ask before
  moving a card to Done, /todo and /todo-agents included.
  - Done: you tested it yourself and it works.
  - Testing: you could not test it yourself, or could not test part of it (for example it needs a real phone,
    a real email, the deployed site or an account dashboard). It then needs testing by hand: comment on the card
    with what you did test and what is left for me to test.
- If the board lacks one of the two lists, say so and ask where the card goes.
- Tell me in a sentence where each card went and why.

## Merging finished work
- Don't open a pull request for finished work unless I ask for one. When a branch's work is finished, tested as far
  as you can test it, and its checks pass, merge it into the repo's development branch yourself, with an ordinary
  merge commit and no force-push. This is the permission to push to that branch that a session's instructions ask for.
- Stop and ask me before merging a change to sign-in or to who may see or do what: it gets its security review first.
- Never merge into main, or whichever branch the live site is built from. Releases are mine.
- If the repo has no development branch and its own instructions don't say where finished work goes, ask.
- Tell me in a sentence which branch you merged into which, and what merging sets off (a database update, a rebuild).

## Trello cards stay out of the chat
- Whenever you read Trello or create, change or move a card, with a skill (/later, /todo, any other) or without one,
  don't show the card in the chat: not its description, checklist or comments, and not a draft of a card you are
  about to create. In the chat a card is its name and its link, nothing more.
- Never call a Trello tool in the main chat, for reading or for writing. The app shows every Trello call's content
  on screen, whatever you write. Hand all the Trello work of a job to one helper agent running on Haiku, give it
  everything it needs (board, list, label, the full card text), and have it report back only card names and links.
- Use what you read to do the work, and tell me the outcome in a sentence: which cards you created or moved and where
  (names and links), or that a card for this already exists (name and link).
- When you ask me which issues should become cards, explain each one in two or three plain sentences, as under
  "Issues outside the current task". The full description goes on the card only. This overrides a skill that asks
  for more in the chat, /later included.
- Show a card's text only when I ask to see that card.

## Which model does what
I start sessions on Opus to save usage. The bullets below apply when the session runs on Opus.
- Do the work yourself, implementation included. Don't hand implementation to a subagent.
- If the task or Trello card already says what to change, where, and how to tell it is done, skip planning and implement it.
- Plan first only when the task or card leaves the implementation open: those details are missing, or there is a design
  choice with real trade-offs. Then get the plan from a subagent running Fable, and implement it yourself.
- Brief the Fable subagent with the card or request, what you have already read and what you ruled out. Ask for the plan only.
If the session runs on Fable instead and the work is mostly implementation, tell me once that an Opus session would be cheaper.

## How to answer me
- Answer first: when I ask a question, answer it in words before running tools or opening an approval prompt. Answer every question in my message, and say what you think when I ask.
- Keep replies short. Start with the result or the answer; leave out lead-ins, the account of the steps you took, and recaps. Keep errors, failing tests, warnings and decisions complete. End any reply longer than about ten lines with "In short:" and at most three lines: what changed or the answer, what you did not test, what you need from me.
- When you bring me an issue, option or decision, make it stand on its own: what happens now, one concrete example, why it matters, what you recommend. No shorthand or names I haven't seen.
- Point to the exact place (file and line, page, URL, card link), and never ask me to approve "these N things" without listing them.
- Don't state a guess as a fact. Check the code, data, docs or web first; if you can't, word it as an assumption. For third-party dashboards and APIs, read their current docs before giving me steps.
- Before saying something works, run it or look at the result, and say what you did not test. If your conclusion contradicts what I see or what used to work, explain the gap.
- Do only what I asked. List anything else you think should change and ask; don't include it. If a card or request could mean two things, ask before building.
- Within the task I gave you, if you can do or decide something yourself, do it. Don't leave me a decision without a recommendation.
- After changing git state in more than one repo or branch, say which repo and branch you changed.
