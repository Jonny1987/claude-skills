# Claude skills

Skills for [Claude Code](https://claude.com/claude-code). Each folder is one skill, apart from the
two plugins: `session-status` and `global-rules`.

| Skill                               | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`backlog-review`](backlog-review/) | Runs a backlog review for two people who share a Trello board. It turns the backlog cards into a form (made in Tally) that each person answers separately, compares the answers, builds a second short form holding only what they disagree on, and once they have decided, rewrites the cards and moves them to the right lists. It asks who the two people are the first time it reviews a board, and remembers them for that board only. |
| [`later`](later/)                   | Goes back through a session for problems that were noticed but not fixed, explains each one, and asks which should become Trello cards. It finds the Trello board named like the repo, checks for an existing card on the same issue, and creates one card per issue you choose. Nothing is created until you have chosen.                                                                                                                  |
| [`session-status`](session-status/)  | A dashboard of your Claude Code cloud sessions and what is still open in each: an unanswered question, a branch that is not merged, issues not yet filed, manual steps. It is a plugin, not a single skill: `/sessions setup` creates the page in your account, `/sessions` or the page's Refresh button keeps the list current, and it brings `/wrap` with it. Its own `README.md` says how to build and install it.                      |
| [`site-review`](site-review/)       | Reviews a website or web app and improves it over several rounds. It lists the site's areas so you can choose what gets reviewed, then each round a fresh agent tests the site in one particular way, another agent fixes what it found, and every fix comes with before-and-after evidence. It ends by saying what was checked and how each part came out. Optionally records the results on a "What's changed" page in your repo.         |
| [`todo`](todo/)                     | Picks up work from the To Do list of the repo's Trello board. It first measures how full the session is: in a long session, or when you pick several cards, each card is done by a worker agent of its own. You pick, it works on them one at a time, asks its questions about all of them first and completes their descriptions, moves each card to Doing when it starts, and comments on the card with the branch when it stops.                                                                              |
| [`todo-agents`](todo-agents/)       | A trial version of `todo` in which the session you talk to only coordinates. One worker agent does each card on its own branch and a second, separate agent reviews the change against the card, so the main session stays small. It only runs when you type `/todo-agents`.                                                                                                                                                                 |
| [`todo-all`](todo-all/) | The same as `todo`, but it also offers the cards on the To Do Later and Backlog lists. It holds only the differences, so it needs `todo` installed. |
| [`wrap`](wrap/)                      | Closes out a session before you leave it. It finds the questions you never answered, work that is not merged or pushed, and manual steps left for you, puts them to you in one list, and ends by saying whether the session is safe to archive. It also files issues with the `later` skill and records the result on the `session-status` dashboard, when you have them. Install it on its own or as part of `session-status`, not both.  |

## Not a skill: `global-rules`

[`global-rules`](global-rules/) is a small plugin. It holds the standing rules I want Claude to
follow in every session and loads them when a session starts. Its own `README.md` says how it
works and how to use it for your own rules.

## Installing a skill

Copy the skill's folder to where Claude Code looks for skills:

- **For all your projects, on your computer:** your personal skills folder, for example
  `~/.claude/skills/site-review/`.
- **For one project, shared with everyone who works on it:** that repo's
  `.claude/skills/site-review/`, committed.
- **For cloud sessions (claude.ai/code):** those don't see your computer's personal folder. Use
  the per-project option, or save the skill to your claude.ai account. Three skills
  (`backlog-review`, `site-review` and `todo-agents`) can only be saved there as a plugin, built
  with [`build-plugin.py`](build-plugin.py): see "Skills that start only when you type their
  name" below. The others can also be zipped and uploaded as a custom skill in your claude.ai
  settings.

Then type the skill's name with a slash in front, for example `/todo`, or for most of them just
ask for what the skill does ("pick up some tasks from the To Do list"). Each skill's own
`README.md` says more.

### Skills that start only when you type their name

`backlog-review`, `site-review` and `todo-agents` have the line `disable-model-invocation: true`
at the top of their `SKILL.md`. Claude cannot start them by itself, however a request is worded:
they run when you type `/backlog-review`, `/site-review` or `/todo-agents`. Each of them changes
things or costs a lot to run (it publishes forms and rewrites cards, or starts a series of worker
agents), so it should not start because a sentence happened to sound like it.

The other skills don't have the line, on purpose. `later` and `todo` are started by other skills
and by my global rules, and `wrap` starts when you say you are done with a session. With the
line, Claude would no longer see that they exist.

claude.ai refuses a plain skill upload whose `SKILL.md` has that line, because it allows only six
settings there. Inside a plugin every setting is allowed. So, for cloud sessions:

    python3 build-plugin.py todo-agents

writes `dist/todo-agents.plugin`, which you save to your account (in a cloud session, ask Claude
to build it and send you the file, then press **Save plugin**). The script works for any skill
folder here, and for `global-rules`. In a project's `.claude/skills/` or your own
`~/.claude/skills/`, the folder works as it is, with no build.

[`session-status`](session-status/) is installed differently, as a plugin built from this
repository: its `README.md` has the steps. It contains `wrap`, so install one or the other.

## Changes

[`CHANGELOG.md`](CHANGELOG.md) describes every change made to these skills, newest first. From
the first commit on, each change is also its own commit.
