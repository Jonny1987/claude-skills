// What the change-record scripts need to know about THIS project. Everything project-specific
// lives here, so the scripts themselves never need editing. Fill it in once when the skill is
// first set up for a project, and again if the project's layout or sign-in changes.

export default {
  // Where the records live. The What's changed page reads this folder.
  recordsDir: "docs/changes",

  // What a branch is compared with to see what changed, when nobody marked where its work started
  // (check-record.mjs --mark-start). The first one that exists is used. Put the branch finished
  // work gets merged into first.
  baseBranches: ["origin/main", "main", "origin/master", "master"],

  // Files whose changes people using the site can see. When a branch changes any of these and its
  // record has no pictures, the check says so. Adjust to where this project keeps its pages,
  // components, styles and public files.
  seenByPeople: /^(src|app|pages|components|public|static|styles)\//,

  // Files that are never recorded, because they are the review process and its tools rather than
  // the site: the skills under .claude/, the agents' instructions, the record format, and the
  // What's changed and Site guide pages' own code. A change to these alone needs no record, and
  // the check leaves them out of what it counts. Add the files of the What's changed page and the
  // Site guide (the route, the markdown reader, the development-site strip) to the last line.
  notRecorded: [/^\.claude\//, /^(AGENTS|CLAUDE)\.md$/, /^docs\/changes\/README\.md$/],

  // Records dated before this day are only held to what the page needs to show them. Leave it
  // alone unless you bring in older records that have no before-and-after pairs.
  pairsFrom: "2000-01-01",

  // The language and time zone the pictures are taken in. Use the ones your users are in, so dates
  // and times in the pictures read as they do for them.
  locale: "en-US",
  timezone: "America/New_York",

  // How the pages come to life in the browser:
  //   "react"  the server sends the page and React then attaches to it (Next.js, Remix, TanStack
  //            Start, Astro islands …). A click that lands before that is lost, so the scripts
  //            wait until the buttons and links the server sent respond.
  //   null     anything else: wait for the page to finish loading.
  // For another framework with the same problem, write `ready` below instead.
  hydration: null,

  // Optional: your own wait, run after every page load. It replaces the `hydration` wait.
  //   async ready(page) { await page.locator("body[data-app-ready]").waitFor(); },
  ready: null,

  // Signs a test person in through the site's own sign-in page, as a person would. The steps
  // files call it as signIn(email, password). Write it against this project's sign-in screen and
  // try it; delete the `throw` once it works. A site with no accounts can leave it as it is.
  async signIn({ page, url, ready }, email, password) {
    throw new Error(
      "signIn isn't set up for this project yet. Write it in .claude/skills/change-record/config.mjs.",
    );
    // An example:
    // await page.goto(url("/login"));
    // await page.getByLabel("Email").fill(email);
    // await page.getByLabel("Password").fill(password);
    // await page.getByRole("button", { name: "Sign in", exact: true }).click();
    // await page.waitForURL((address) => !address.pathname.startsWith("/login"));
    // await ready();
  },
};
