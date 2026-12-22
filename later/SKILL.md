---
name: "later"
description: "Review the session for issues noticed but not fixed, explain each one, and ask which to add as Trello cards. Use when the user runs /later or asks to file deferred issues."
---

# /later: triage deferred issues into Trello

The user runs this, usually at the end of a coding session, to decide which of the problems noticed along the way become Trello cards. Nothing is created in Trello until the user has picked.

If the user gave arguments with the command, treat them as a filter or as one specific issue to handle, and skip the full sweep.

## The user's global rules say how

This skill finds the issues and runs the round of questions. How an issue is explained and how it becomes a card is not written here. It is in the user's global rules, which are in your context from the start of the session: the part about issues noticed outside the current task, and the part about Trello cards. Those rules also apply when an issue is flagged in the middle of a session, so a card comes out the same either way. Take from them:

- how to explain an issue in the chat, and how much to say;
- which Trello board belongs to the repo;
- which list and which label to suggest for each issue, and the reason to give with each;
- what a card's title and description must hold;
- the check for an existing card on the same issue;
- who makes the Trello calls, and how much of a card may appear in the chat.

If the rules leave one of these out, ask the user once how they want it and use the answer for the rest of the session. Never guess between boards, and never create a board or a list unless asked.

## 1. Collect the candidates

Go back through the whole conversation and list every problem that was noticed but not fixed in this session: bugs, code smells, missing or flaky tests, TODOs, risky workarounds, outdated dependencies, anything described as worth doing later. Include issues raised earlier that the user never gave a yes or no on.

Leave out anything that was fixed during the session, anything already filed as a card in this session, and anything the user clearly said they don't want.

If an issue is cheap to re-check against the current code, re-check it and drop it if it no longer holds. If there are no candidates, say so and stop.

## 2. Explain them and ask

Show a numbered list. Explain each issue as the user's rules say, and give the list and the label you suggest for it, each with its reason. If something has to be decided before the issue can be built (whether to do it at all, which of several options, a number, a wording), say which answer you recommend and why.

Then ask which ones to add to Trello, for example "1 and 3", "all" or "none". The user may want to dig into an issue first: answer their questions, look at the code again if needed, and update the list if the discussion changes what the issue is. They may also change a list or a label you suggested. Wait for an explicit choice. Silence or a question is not a yes.

## 3. Create the cards

For the chosen issues only, and as the user's rules say:

1. Find the board, and tell the user which one you picked before anything is created. If the board was already settled earlier in the session, reuse it.
2. Check for an existing open card about the same issue. If there is one, tell the user and skip that issue rather than creating a duplicate.
3. Create one card per issue, on the list and with the label the user agreed to.

Two things hold for every card's description, whatever else the rules ask for:

- A card that details one change needs no separate recommendation: the change is the recommendation. It must still explain why the change should happen, as the consequence for the people using the product and not only the fact.
- A card that leaves a choice to the user (a "To decide" or "Options" section, or a "whether to" point) gives every such point a line "Recommended: ..." followed by the reason. Never list options without saying which one you recommend and why. If you can't recommend one, say what you would need to know first.

Set nothing else on a card (no due date, no members) unless the user asks.

## 4. Report

Finish with a short summary: the cards created with their links and the board and list they went to, plus anything skipped as a duplicate. Do not repeat the issue explanations.
