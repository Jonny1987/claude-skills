---
name: todo
description: Get the tasks on the repo's Trello To Do list, settle their open questions and work on the ones the user picks. Use for /todo or a request to pick up To Do tasks.
---
# /todo: pick up work from the Trello To Do list
Arguments, if given, are a filter or one specific card.
Trello calls: the user's global rules say who makes them and how much of a card may appear in the chat. Every read,
move and comment in the steps below is made that way. If the rules say nothing about it, make the calls yourself.
Questions are asked once, in the step that prepares the cards. After that, do what you would recommend and note each such
decision in the card's closing comment. Stop and ask only when a wrong choice could do harm that reverting a commit does
not undo: deleting or rewriting stored data, a database change that can lose data, a message to a real person, spending
money, anything on a live service. Then park that card, go on with the others, and ask when they are done.
1. Board: find it by the board rule in the user's global rules, which are in your context from the start of the session.
   Read the open cards on its To Do list only, unless the skill that sent you here names more lists.
   Backlog cards are still undecided: never offer them. Leave out cards labelled Manual and say how many there are.
   Judge for yourself whether a card with neither label is one you can finish. A card that only lacks details or an
   answer is still a candidate: step 6 settles that.
2. Run the context check that ships in this skill's folder: `bash "${CLAUDE_SKILL_DIR}/context-check.sh" [threshold]`.
   If that path doesn't exist, find the script first:
   `find ~/.claude/plugins ~/.claude/skills -path '*/todo/context-check.sh' | head -1`.
   If the get_session tool is available, call it first and pass its autocompact_state.threshold;
   without it the script assumes compaction near 400,000 tokens.
   It prints mode=all or mode=related-only, with the numbers behind it. Use related-only whatever it prints if your context
   starts with a summary of an earlier part of this conversation, or if it prints status=unknown and the session has been long.
3. Every remaining card is a candidate. The mode decides who does the work:
   - One card picked, and the mode is all, or the card relates to this session (it touches files, components or decisions
     already worked on here, or relies on something learnt here): do it yourself, in this session.
   - Several cards picked, or one unrelated card in related-only mode: this session only coordinates, and each card goes
     whole to a worker of its own (step 7). Never split a card between agents.
4. Say which mode applies and why. Show a numbered list of candidates: title, link, rough size and,
   in related-only mode, which ones relate to this session.
5. Ask which to work on and wait for the pick.
6. Prepare all the picked cards before starting the first.
   A description is adequate when a session that never saw this conversation could finish the card from it: what is wanted
   or wrong, where (file or page), a suggested approach, a rough size, how to tell it is done, and the repo and branch.
   Write what you add as the user's rules say a card is written: short, in plain words, the reason first, nothing twice,
   and file paths, size, repo and branch only in a "Technical details" section at the end, when the task needs code.
   Read what you need to find the gaps. Where the user's rules want a plan from another model first, get it now.
   Then ask every open question about all the picked cards in one message, each with the answer you recommend. Ask only
   what you can't settle with a sensible default; if nothing is open, don't ask.
   With the answers, write the missing parts on each card. Fill an empty description. Where there is one, add the missing
   parts below it under the line "Added by Claude" and leave the user's own words as they are.
7. Do the cards one at a time. For a card that goes to a worker, start a fresh general-purpose subagent on Opus and wait
   for it. It knows only what you tell it, so give it the card's full text, the answers, the branch, what done means, the
   conventions that matter, and the rule about questions above. It commits as it goes, runs the tests, tries the change
   as step 10 says, never touches Trello, and reports in at most 15 lines: what changed, branch and commits, what it
   tested and the result, what it could not test, and what it decided by itself.
   If it stops early, continue the same worker; start another for the same card only if it can't be continued.
8. When you start a card, move it to the board's Doing list (In Progress or similar) so no other session takes it.
   If the board has no such list, comment on the card that a Claude session has started it.
9. When you stop work on a card, comment on it with the branch or pull request. If it isn't finished, add what is done,
   what remains and anything learnt that the next session needs.
   A card may hold several tasks of which only some can be done now. When part of a card is finished, the card has to
   show it: where its description lists the tasks, mark the finished ones there and change nothing else in it;
   otherwise the comment carries it. Use whichever a person opening the card would see first.
10. When a card's work is done, test it: run it and look at the result, as a person using it would, against what the card
   says done looks like. For a worker's card, go by its report of doing that. Then move the card without asking:
   - to the board's Done list when it was tested that way and it works;
   - to its Testing list when it, or part of it, could not be tested (it needs a real phone, a real email,
     the deployed site or an account dashboard, say). Comment on the card with what you tested and what is left to test by hand.
   If the board lacks the list the card should go to, say so and ask where it goes.
   Tell the user in a sentence where each card went and why. Apart from steps 6 and 9, don't edit cards, and don't
   archive or otherwise move them.
