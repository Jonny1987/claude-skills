# Stage 2: compare, then build the decisions form

Read `SKILL.md` beside this file first: the two people, the board, the project's stage and the rules that hold throughout all apply here.

1. Fetch the submissions of the answers form. Expect two completed ones, one for each of the two saved names, told apart by the hidden field `who` (or by "Your name", for an answer sent from a link without a name). With fewer, say who is missing and stop. With more, ask which two to use.
2. Sort every point:
   - **Settled:** both chose Agree, or both gave the same timing or the same option (never when that shared answer is Not sure).
   - **To discuss:** anything else, including both choosing Disagree, and any point where either person chose Not sure. On the decisions form show that answer as "Not sure", with no reason.
   - **Open questions:** always shown side by side; settled only if the answers plainly match.
   - **Follow-ups:** a follow-up that one or both people were not shown, because they disagreed with the proposal it depends on, is neither settled nor to discuss yet. Hold it until that proposal is decided. A follow-up both people were shown is sorted like any other point.
3. Tell the user the counts and list the points to discuss, grouped by card.
4. Build a second draft form titled `<answers form title>: what we decided`, containing only what is not settled:
   - The intro lists the settled proposals as text, with no questions.
   - Per point to discuss: a TEXT block with the proposal, then each person's answer and reason. Then `<number> What did you decide?` with buttons that state the real outcomes. The first is the proposal as written. The second is its opposite in plain words ("New cards do NOT need a size..."). Never use "Accept" or "Reject". Where there is no clean opposite, list the realistic outcomes as separate buttons. Always end with "Something else", which shows a required box `<number> Describe what you decided`.
   - Per open question: both answers, then `<number> Final answer` with a TEXTAREA.
   - Per timing difference: both answers, then the same Now and Later buttons.
   - Per held follow-up: place it straight after the point it depends on, with whatever answers exist, and SHOW it only when that point's "What did you decide?" is answered with the proposal as written.
5. **Stop and report.** Give the edit link and ask whether to publish. Publish only when the user says so, then give the form's public link.
