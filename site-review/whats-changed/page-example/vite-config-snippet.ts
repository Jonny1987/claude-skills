// EXAMPLE. The part of vite.config.ts that decides whether the team pages (What's changed, its
// link, the records and their screenshots) are built in.
//
// They are built in only when the build is told to, with SITE_REVIEW_PAGES=on: the development
// or staging site's build sets it, and so does a local copy started for reading a record.
// Anything else leaves them out: the variable missing, empty, misspelt, or set to any other
// value ("true", "yes", "1"). That way round, a mistake in the live site's settings hides the
// pages instead of publishing them, and a plain local start looks exactly like the live site.
import { defineConfig } from "vite";

const teamPagesOn = process.env["SITE_REVIEW_PAGES"] === "on";

export default defineConfig({
  // __DEV_SITE__ keeps the name the other example files use; it means "the team pages are
  // switched on for this build".
  define: { __DEV_SITE__: JSON.stringify(teamPagesOn) },
  // … the project's own settings …
});

// And in a .d.ts file the project already has (vite-env.d.ts, say):
//   declare const __DEV_SITE__: boolean;
//
// In the root layout:
//   {__DEV_SITE__ && <DevSiteBanner />}
