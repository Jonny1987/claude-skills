---
name: todo
description: Get the tasks on the repo's Trello To Do list that suit this session's context and work on the ones the user picks. Use for /todo or a request to pick up To Do tasks.
---
# /todo: pick up work from the Trello To Do list
Arguments, if given, are a filter or one specific card.
Trello calls: the user's global rules say who makes them and how much of a card may appear in the chat. Every read,
move and comment in the steps below is made that way. If the rules say nothing about it, make the calls yourself.
1. Board: find it by the board rule in the user's global rules, which are in your context from the start of the session.
   Read the open cards on its To Do list only.
   Backlog cards are still undecided: never offer them. Leave out cards labelled Manual and say how many there are.
   Judge for yourself whether a card with neither label is one you can finish.
2. Run the context check that ships in this skill's folder: `bash "${CLAUDE_SKILL_DIR}/context-check.sh" [threshold]`.
   If that path doesn't exist, find the script first:
   `find ~/.claude/plugins ~/.claude/skills -path '*/todo/context-check.sh' | head -1`.
   If the get_session tool is available, call it first and pass its autocompact_state.threshold;
   without it the script assumes compaction near 400,000 tokens.
   It prints mode=all or mode=related-only, with the numbers behind it. Use related-only whatever it prints if your context
   starts with a summary of an earlier part of this conversation, or if it prints status=unknown and the session has been long.
3. Choose the candidates.
   - all: the session is fresh, so every remaining To Do card is a candidate.
   - related-only: only cards that touch files, components or decisions already worked on in this session, or that rely on
     something learnt or built in it. Judge from what is still in your context. Don't read new code to make a card fit.
4. Say which mode applies and why. Show a numbered list of candidates: title, link, rough size and,
   in related-only mode, what in this session each one relates to.
   Then list the cards held back, one line each: they are better started in a fresh session.
5. Ask which to work on and wait for the pick. Do them one at a time. Run the check again before each new card,
   and once the mode is related-only hold back the unrelated ones.
6. When you start a card, move it to the board's Doing list (In Progress or similar) so no other session takes it.
   If the board has no such list, comment on the card that a Claude session has started it.
7. When you stop work on a card, comment on it with the branch or pull request. If it isn't finished, add what is done,
   what remains and anything learnt that the next session needs.
   A card may hold several tasks of which only some can be done now. When part of a card is finished, the card has to
   show it: where its description lists the tasks, mark the finished ones there and change nothing else in it;
   otherwise the comment carries it. Use whichever a person opening the card would see first.
8. When a card's work is done, test it yourself: run it and look at the result, as a person using it would, against what
   the card says done looks like. Then move the card without asking:
   - to the board's Done list when you tested it yourself and it works;
   - to its Testing list when you could not test it, or part of it, yourself (it needs a real phone, a real email,
     the deployed site or an account dashboard, say). Comment on the card with what you tested and what is left to test by hand.
   If the board lacks the list the card should go to, say so and ask where it goes.
   Tell the user in a sentence where each card went and why. Apart from the marking in step 7, don't edit cards, and
   don't archive or otherwise move them.
