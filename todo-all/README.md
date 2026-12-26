# todo-all: a Claude Code skill

Type `/todo-all` to pick up work as [`todo`](../todo/) does, but from three lists of the repo's
Trello board instead of one: To Do, To Do Later and Backlog. The cards are shown grouped by list.
A list the board doesn't have is skipped, and Claude says so.

Everything else is `todo`: this skill holds only the differences and reads `todo/SKILL.md` for the
steps, so a change to `todo` applies here too. **It needs the `todo` skill installed as well.**
Without it, Claude says so and stops.

The repository's main [`README.md`](../README.md) says where to put it.
