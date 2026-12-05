# The What's changed page: what it does, and one way it was built

These files come from a working What's changed page on a React site (TanStack Start, Vite,
Tailwind, shadcn/ui). They are an example to build from, not files to install. Build the same page
in whatever this project uses. `change-records.ts` and `simple-markdown.ts` have no dependencies
and can be used as they are in any TypeScript project.

## What the page has to do

- **Read every folder in `docs/changes/`** at build time: its `summary.md` and its screenshots.
  No list to keep up to date by hand; adding a folder adds a record.
- **Show one record at a time, newest first**, with a chooser ("22 Nov 2026 — title") when there
  is more than one, and each record reachable by its own address (`/changes?record=<folder>`).
- **Show the record's header**: date, the branch it was made on, title, and the one-line summary.
  When a record has more than one `## N.` part, list the parts as links at the top.
- **Show each `###` fix as its own panel** holding its heading, its sentences, and its pictures,
  so it is plain which pictures belong to which fix.
- **Show a pair side by side** on a computer and one under the other on a phone. Image lines that
  follow one another with no blank line between are one group. Each picture carries a **Before**
  or **After** label and its caption, both taken from the image's description
  (`![Before: caption](…)`).
- **Open a picture full size** when it is clicked, with a way to open it on its own.
- **Draw tables.** A fix that can be measured but not seen (a faster page, say) has a table with
  "Before" and "After" columns instead of pictures. Show it inside the fix's panel, with those two
  columns labelled the way the pictures are, and let a wide table scroll sideways inside its
  frame on a phone rather than stretching the page.
- **Show lists inside a panel.** A part can end with a `### Found but not changed` block: a
  bulleted list of what a tester found that wasn't changed, each with its reason, and no
  pictures. It is drawn as a panel like any fix; the example needs nothing extra for it.
- **Never insert a record's Markdown as HTML.** Read it into data and draw elements from that
  (`simple-markdown.ts` does this), so nothing written in a record can run as code on the page.
  Links work only within the page (`#heading`) or to other websites (`https://…`).
- **Say so when there are no records yet**, instead of showing an empty page.
- **Be linked from the main page of the development site**, somewhere the team will see it on
  every visit: the example uses a thin strip across the top of every page.
- **Stay out of the live site.** The page, the link, the records and every screenshot are built in
  only when a build is explicitly told to, by `SITE_REVIEW_PAGES=on` (exactly that value).
  Missing, empty or any other value means they are left out and the address answers "not found".
  It fails closed so that a live build whose setting is missing or misspelt hides the pages rather
  than publishing them. The same holds locally: a plain local start is the hidden copy, and only a
  copy started for reading a record sets the variable. The development or staging site's build
  sets it, wherever that site's build settings live. The example does this with a build-time flag
  and a dynamic import. Where the live site is the same build as the development one, or pages are
  drawn by a server with no build step, the server reads the switch when it starts instead, under
  the same rule. Where files are published just as they are in the repo, a step added to
  publishing reads it, and adds the page to what is published only when the switch is on.
  Something the repo controls must read the switch, or setting it does nothing; and whatever reads
  it says in one line of its output when the pages are on, and when the variable is set to
  something other than `on`. `SITE_REVIEW_PAGES` is this skill's name for the switch; a project
  that already has one of its own may keep its name, but it must fail closed the same way. The
  setting alone decides, on any site made from the repo, so a development site made later shows
  the page with no change to the code. If the project has only one site today, the page shows on
  local copies only until there is another, never at an unlisted address on the live site, and the
  owner is told that plainly. Where the host states which site is being built, the live site
  refuses the setting by name.
- **Leave nothing behind.** A copy made with the pages on never sits where a later publish without
  the setting would pick it up: not in the folder the site is published from on somebody's
  computer, and not in a build's output folder that is uploaded later by a separate command.
- **Take only a record's own files**: each folder's `summary.md` and the pictures in its
  `screenshots/` folder. Never a file that is only a link to another, and never a path that leaves
  the record's folder, or the page would publish whatever they point at.
- **Work under the site's own security headers**, which a development site sends with this
  page as with every other: no inline scripts or styles if the site doesn't allow them.
- Tell search engines not to index it (`noindex`).

## The files

| File                     | What it is                                                                          |
| ------------------------ | ----------------------------------------------------------------------------------- |
| `change-records.ts`      | Reads a `summary.md` (header and body) into a record; sorts records; formats dates. |
| `simple-markdown.ts`     | Reads the small part of Markdown that records use into plain data.                  |
| `doc-markdown.tsx`       | Draws that data: panels for fixes, side-by-side pairs with labels, full-size view.  |
| `dev-site-content.ts`    | Finds every record and screenshot at build time (Vite's `import.meta.glob`).        |
| `changes.route.tsx`      | The page itself: the chooser, the header, the list of parts, the record.            |
| `dev-site-banner.tsx`    | The strip across the top of the development site that links to the page.            |
| `vite-config-snippet.ts` | The build-time flag that leaves all of this out unless it is switched on.           |

In another framework the same pieces exist under other names: Next.js reads the folder with `fs`
in a server component and serves the screenshots from a route or copies them into `public/` at
build time; Astro and SvelteKit have their own `import.meta.glob`; a static site can generate one
HTML page from the folder with a small script.
