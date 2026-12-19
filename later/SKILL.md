---
name: "later"
description: "Review the session for issues noticed but not fixed, explain each one, and ask which to add as Trello cards. Use when the user runs /later or asks to file deferred issues."
---

# /later: triage deferred issues into Trello

The user runs this, usually at the end of a coding session, to decide which of the problems noticed along the way become Trello cards. Nothing is created in Trello until the user has picked.

If the user gave arguments with the command, treat them as a filter or as one specific issue to handle, and skip the full sweep.

## 1. Collect the candidates

Go back through the whole conversation and list every problem that was noticed but not fixed in this session: bugs, code smells, missing or flaky tests, TODOs, risky workarounds, outdated dependencies, anything described as worth doing later. Include issues raised earlier that the user never gave a yes or no on.

Leave out anything that was fixed during the session, anything already filed as a card in this session, and anything the user clearly said they don't want.

If an issue is cheap to re-check against the current code, re-check it and drop it if it no longer holds. If there are no candidates, say so and stop.

## 2. Explain them and ask

Show a numbered list. For each issue give:

- a short title
- where it is (file path and line, or the component)
- what is wrong and what it could cause
- the change you suggest, and why it should be made
- any decision the user has to make before it can be built (whether to do it at all, which of several options, a number, a wording): for each one, the answer you recommend and the reason
- a rough size (small, medium, large)

Then ask which ones to add to Trello, for example "1 and 3", "all" or "none". The user may want to dig into an issue first: answer their questions, look at the code again if needed, and update the list if the discussion changes what the issue is. Wait for an explicit choice. Silence or a question is not a yes.

## 3. Find the board

The board depends on the repository. Take the repo name from the git remote URL, or from the top-level folder name if there is no remote. Search the user's Trello boards by that name (use partial matching, and try the name with hyphens and underscores turned into spaces) and compare against the list of their open boards.

- One board with the same or a clearly similar name: use it, and tell the user which board you picked before creating anything.
- Several plausible boards, or none: show the candidates and ask. Never guess between boards and never create a new board unless asked.

If the board was already settled earlier in the session, reuse it.

## 4. Pick the list

Cards are created on a list. If the user or the project instructions name a list, use that. Otherwise read the board's lists and use the obvious intake list (names like Backlog, To Do, Inbox, Triage, Ideas). If no list is an obvious fit, ask once and reuse the answer for the rest of the session.

## 5. Create the cards

Before each card, search the board for an existing open card about the same issue. If there is one, tell the user and skip it rather than creating a duplicate.

Create one card per chosen issue:

- Name: a short imperative summary, such as "Handle empty response in fetchOrders"
- Description: where it is (file path and line), what is wrong, why it matters, the suggested change, and the repo and branch it was found on. Write it so it makes sense to someone who never saw this conversation.
- A card that details one change needs no separate recommendation: the change is the recommendation. It must still explain why the change should happen, as the consequence for the people using the product and not only the fact.
- A card that leaves a choice to the user (a "To decide" or "Options" section, or a "whether to" point) gives every such point a line "Recommended: ..." followed by the reason. Never list options without saying which one you recommend and why. If you can't recommend one, say what you would need to know first.

Do not set due dates, labels or members unless the user asks.

## 6. Report

Finish with a short summary: the cards created with their links and the board and list they went to, plus anything skipped as a duplicate. Do not repeat the issue explanations.