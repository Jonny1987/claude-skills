# Stage 3: update and move the cards

Read `SKILL.md` beside this file first: the two people, the board, the project's stage and the rules that hold throughout all apply here.

1. Fetch the single submission of the decisions form. Combine it with the settled points from Stage 2 so every proposal has an outcome. A follow-up whose parent proposal was decided against has no outcome: leave it out of the card's Decided section.
2. **Plan the change to each card, and show the plan before changing anything in Trello.** For each card give: the decisions, what will change in its text, and where it will go. Wait for the user's approval.
3. Rewriting a card:
   - Add a **Decided (<date>)** section listing each outcome in a sentence. It replaces the card's open-decisions section and any options list that is now settled. If the card has no such section, put it at the top of the description.
   - Adjust any suggested fix or size estimate on the card so it matches what was decided.
   - Keep everything else, and keep the card's existing voice and headings. A description holds at most 16,384 characters.
   - If points are still open, keep a "To decide" section holding only those.
4. Where the card goes:
   - Timing Now, nothing left open: the to-do list.
   - Timing Later, nothing left open: the to-do-later list.
   - Points still open: stays in the backlog list.
   - Decided not to do it: add a comment with the reason, then archive.
   - A card that says to split into build cards once decided, or whose parts can ship separately: create the new cards in the right list, written as the user's global rules say a card is written (short, plain words, the reason first, "Done when", technical details last and only for code), link them from the old card, and archive the old one if nothing remains.
5. After approval, make the changes and report what moved where.
