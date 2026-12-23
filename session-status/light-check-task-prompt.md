# The light check's stored message

The page starts a second scheduled task by itself when it is opened and nothing was checked for 30
minutes. The task sends the message below into the check session: a session `/sessions setup` made
for this alone, on Sonnet, from the branch described in [`check-session/`](check-session/). That
session's instructions say what to do with it: start the `light-check` helper with this message and
repeat its result. Setup reads the message from this file (everything inside the fence) and puts the
page's slug in place of `PAGE_SLUG`.

````text
Light check of page PAGE_SLUG
````

It is this short because the check session keeps every message, and because a task's message can only
be changed from the session the task is tied to, while setup runs in another one. The steps are in
[`skills/sessions/light-check.md`](skills/sessions/light-check.md), which setup stores with the page, so a
new version of them or of `plan.py` reaches the check through the page's data.
