// EXAMPLE. The part of vite.config.ts that decides whether the team pages are built in.
// Here the production build is the one that sets SITE_ENV=production; anything else (local
// development, the development or staging site) gets the What's changed page and its link.
import { defineConfig } from "vite";

const devSite = process.env["SITE_ENV"] !== "production";

export default defineConfig({
  define: { __DEV_SITE__: JSON.stringify(devSite) },
  // … the project's own settings …
});

// And in a .d.ts file the project already has (vite-env.d.ts, say):
//   declare const __DEV_SITE__: boolean;
//
// In the root layout:
//   {__DEV_SITE__ && <DevSiteBanner />}
