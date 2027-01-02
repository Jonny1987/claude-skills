---
name: todo-agents
description: Trial version of /todo in which worker subagents implement and review Trello To Do cards while the main session only coordinates. Runs only when the user types /todo-agents; plain requests to pick up To Do tasks go to the todo skill.
disable-model-invocation: true
---
# /todo-agents: work To Do cards through worker agents
Arguments, if given, are a filter or one specific card.

This session is the coordinator. It reads the board, briefs agents, talks to the user and updates Trello.
It does not read code, edit files or review diffs itself: that work happens in worker agents, so this session's
context stays small. There are two workers, an implementer and a reviewer, and they are never the same agent.
Start workers as general-purpose subagents (Explore and Plan agents may not return an ID to resume them by),
one at a time, and wait for each result before going on.

Trello calls: the user's global rules say who makes them and how much of a card may appear in the chat. Every read,
move and comment in the steps below is made that way. If the rules say nothing about it, this session makes the calls.

Questions are asked once, in the step that prepares the cards. After that, do what you would recommend and note each such
decision in the card's closing comment. Stop and ask only when a wrong choice could do harm that reverting a commit does
not undo: deleting or rewriting stored data, a database change that can lose data, a message to a real person, spending
money, anything on a live service. Then park that card, go on with the others, and ask when they are done.
1. Board: find it by the board rule in the user's global rules, which are in your context from the start of the session.
   Read the open cards on its To Do list only.
   Backlog cards are still undecided: never offer them. Leave out cards labelled Manual and say how many there are.
   Judge for yourself whether a card with neither label is one an agent can finish.
2. Check this session with the script that ships in this skill's folder: `bash "${CLAUDE_SKILL_DIR}/context-check.sh" [threshold]`.
   If that path doesn't exist, find the script first:
   `find ~/.claude/plugins ~/.claude/skills -path '*/todo-agents/context-check.sh' | head -1`.
   If the get_session tool is available, call it first and pass its autocompact_state.threshold;
   without it the script assumes compaction near 400,000 tokens.
   It prints mode=all or mode=related-only, with the numbers behind it. Use related-only whatever it prints if your context
   starts with a summary of an earlier part of this conversation, or if it prints status=unknown and the session has been long.
3. Sort the cards. Judge from the card text; don't read code to do it.
   - Size: small, or large (many files, unclear extent, or a lot of reading before any change).
   - Clear or unclear: a clear card can be finished from its text and the repo alone. An unclear one needs answers from the user first.
   - mode=all: every card is a candidate. The open questions of an unclear one are asked in step 5.
   - mode=related-only: clear cards are still candidates, because a worker does them in its own context.
     Hold back unclear cards unless they relate to work already done in this session: settling them takes a
     discussion, and that is better had in a fresh session.
4. Say which mode applies and why. Show a numbered list of candidates: title, link, size, clear or unclear.
   Then list the cards held back, one line each, with the reason.
5. Ask which to work on and wait for the pick. Then prepare all the picked cards before starting the first.
   A description is adequate when a session that never saw this conversation could finish the card from it: what is wanted
   or wrong, where (file or page), a suggested approach, a rough size, how to tell it is done, and the repo and branch.
   Write what you add as the user's rules say a card is written: short, in plain words, the reason first, nothing twice,
   and file paths, size, repo and branch only in a "Technical details" section at the end, when the task needs code.
   Start one general-purpose subagent to read the code the cards touch. It changes nothing, and returns for each card the
   missing parts of its description and the questions only the user can answer, each with a recommended answer.
   Ask all of those questions in one message, each with the answer you recommend; if there are none, don't ask.
   With the answers, write the missing parts on each card. Fill an empty description. Where there is one, add the missing
   parts below it under the line "Added by Claude" and leave the user's own words as they are.
   Do the cards one at a time. Before each new card run the step 2 check again.
   If this session is now past the limit, say so and suggest a fresh session for the cards that remain.
   Never change session or worker in the middle of a card: a handoff loses half-made decisions.
6. When you start a card, move it to the board's Doing list (In Progress or similar) so no other session takes it.
   If the board has no such list, comment on the card that a Claude session has started it.
   The implementer and the reviewer never touch Trello.
7. Choose the implementer for the card.
   - Keep the current implementer if there is one, the card is small, and
     `bash "${CLAUDE_SKILL_DIR}/context-check.sh" [threshold] <agent-id>` prints reuse=yes. Continue it with SendMessage to its agent ID.
   - Otherwise start a new one. Always start a new one for a large card, so it has the whole window to itself.
   - If the check prints status=unknown, keep the agent for at most three cards.
   - If a resume fails, start a new agent and brief it from the card's notes file (step 8).
8. Brief the implementer. A new agent knows only what the brief says, so give it:
   - the card's title, link and full text, the user's answers to any open questions, and what done means;
   - the branch to work on (a new branch per card) and the conventions that matter, or where they are written;
   - anything learnt in this session that it needs. For a kept agent, only what is new;
   - a notes file path outside the repo's tracked files (for example under the system temp folder, named after the card);
   - these working rules: commit at natural breakpoints. At each one append decisions, rejected approaches and progress
     to the notes file, so nothing is lost if your context is compacted. If something is unclear, do what
     you would recommend and report it as a decision; stop and return the question only when the rule about questions at
     the top of this skill says to ask (put that rule in the brief). Run the tests that cover the change, then try the change yourself:
     run it and look at the result, as a person using it would, against what done means.
     Report back in at most 15 lines: what changed, branch and commits, how you verified it and the result,
     what you tried by running it and what you could not try that way, anything left undone.
     Detail belongs in the notes file, not the report.
   If it returns a question, park the card, and when the user has answered send the answer to the same agent.
9. Review. Skip it for a trivial card (a few lines with no change in logic, such as wording, config or a rename) and say you skipped it.
   Otherwise choose the reviewer by the rules of step 7, as a separate agent from the implementer, and brief it with:
   the card's text and what done means, the branch and its base, and these rules: read the change cold against the card.
   Does it do what the card asks? Look for bugs, missed cases and missing tests. Don't edit anything.
   Report numbered findings with file, line and severity in at most 15 lines, or "no findings".
   Send findings to the same implementer, then have the same reviewer check the fixes. Within one card always continue
   the same two agents, even past the limit. After two rounds with findings still open, stop and tell the user.
10. When work on a card stops, comment on it with the branch or pull request and the substance of the notes file.
    If it isn't finished, add what is done, what remains and anything learnt that the next session needs.
    A card may hold several tasks of which only some can be done now. When part of a card is finished, the card has to
    show it: where its description lists the tasks, mark the finished ones there and change nothing else in it;
    otherwise the comment carries it. Use whichever a person opening the card would see first.
11. A card's work is finished when the implementer's tests pass and the review has no open findings (for a trivial card,
    the tests alone). Then move the card without asking:
    - to the board's Done list when the implementer's report says it ran the change and looked at the result, as a person
      using it would, against what the card says done looks like, and it works. Passing tests alone are not that;
    - to its Testing list when the change, or part of it, could not be tried that way (it needs a real phone, a real email,
      the deployed site or an account dashboard, say). Comment on the card with what was tested and what is left to test by hand.
    If the board lacks the list the card should go to, say so and ask where it goes.
    Tell the user in a sentence where each card went and why. Apart from steps 5 and 10, don't edit cards, and don't
    archive or otherwise move them.
