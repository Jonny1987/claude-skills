// A browser window on a local copy of the site, for scripts that set up test data, click through
// a change, or take pictures. shoot-pair.mjs uses it; your own scripts can too:
//
//   import { openSite } from "<repo>/.claude/skills/change-record/scripts/site-browser.mjs";
//   const { page, url, signIn, close } = await openSite("http://localhost:8080");
//   await signIn("maya@example.com", "a-test-password");
//   await page.goto(url("/settings"));
//   …
//   await close();
//
// openSite(base, { computer: true }) opens a 1366 x 850 window instead of a 390 x 844 phone.
//
// What is particular to this project (how to sign in, the time zone, how to tell a page is ready)
// comes from ../config.mjs.

import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import config from "../config.mjs";

export const PHONE = { width: 390, height: 844 };
export const COMPUTER = { width: 1366, height: 850 };
const PHONE_AGENT =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

/** Starts Chromium through Playwright, wherever Playwright is installed. */
export async function launch() {
  // Looked for beside these scripts, then in the folder the command is run from (the project),
  // so it is found whether the scripts sit in the repo or in a scratch folder.
  const places = [import.meta.url, pathToFileURL(path.join(process.cwd(), "package.json")).href];
  for (const place of places) {
    const require = createRequire(place);
    for (const name of ["playwright", "playwright-core", "@playwright/test"]) {
      let found;
      try {
        found = require(name);
      } catch {
        continue;
      }
      return found.chromium.launch();
    }
  }
  throw new Error(
    "Playwright isn't installed. Claude's cloud sessions have it already; anywhere else, in the\n" +
      "project folder, run\n" +
      "  npm install --no-save playwright && npx playwright install chromium\n" +
      "and run this from the project folder.",
  );
}

// A site drawn by the server and then "woken up" in the browser by React loses a click or a typed
// word that lands before that, or submits the form the plain way and reloads the page. So after
// every page load, wait until the buttons, links and boxes the server sent are live.
async function awake(page) {
  if (typeof config.ready === "function") {
    await config.ready(page).catch(() => {});
    return;
  }
  if (config.hydration !== "react") {
    await page.waitForLoadState("load", { timeout: 20000 }).catch(() => {});
    return;
  }
  await page
    .waitForFunction(
      () => {
        const live = (el) => Object.keys(el).some((key) => key.startsWith("__reactProps$"));
        window.__sentByServer ??= [
          ...document.querySelectorAll("button, input, select, textarea, form, a[href]"),
        ];
        const sent = window.__sentByServer.filter((el) => el.isConnected);
        return document.readyState === "complete" && sent.every(live);
      },
      null,
      { timeout: 20000 },
    )
    .catch(() => {});
}

/** Waits until the page has finished loading, its fonts are in and its last change is painted. */
export async function settle(page) {
  await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
  await page.evaluate(() => document.fonts?.ready.then(() => undefined)).catch(() => {});
  await page
    .evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
    .catch(() => {});
}

/** Turns PNG pictures into WebP ones. Chromium does it, so nothing else needs installing. */
export async function toWebp(browser, pngs, quality = 0.8) {
  const bench = await browser.newPage();
  try {
    const out = await bench.evaluate(
      async ({ pngs, quality }) => {
        const webps = [];
        for (const b64 of pngs) {
          const image = new Image();
          image.src = `data:image/png;base64,${b64}`;
          await image.decode();
          const canvas = document.createElement("canvas");
          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;
          canvas.getContext("2d").drawImage(image, 0, 0);
          webps.push(canvas.toDataURL("image/webp", quality).split(",")[1]);
        }
        return webps;
      },
      { pngs: pngs.map((png) => png.toString("base64")), quality },
    );
    return out.map((b64) => Buffer.from(b64, "base64"));
  } finally {
    await bench.close();
  }
}

/**
 * A fresh window (nobody signed in) on the site at `base`.
 * Returns { context, page, url, signIn, ready }:
 *   url(path)                the address of `path` on this site
 *   signIn(email, password)  signs a test person in through the site's own sign-in page
 *                            (written for this project in ../config.mjs)
 *   ready()                  waits until a freshly loaded page responds to clicks; page.goto() and
 *                            page.reload() already do
 */
export async function openWindow(browser, base, { viewport = PHONE, time } = {}) {
  const site = base.replace(/\/+$/, "");
  const phone = viewport.width <= 800;
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    isMobile: phone,
    hasTouch: phone,
    locale: config.locale || "en-US",
    ...(config.timezone ? { timezoneId: config.timezone } : {}),
    ...(phone ? { userAgent: PHONE_AGENT } : {}),
  });
  context.setDefaultTimeout(15000);
  const page = await context.newPage();
  if (time) await page.clock.setFixedTime(new Date(time));
  for (const load of ["goto", "reload"]) {
    const plain = page[load].bind(page);
    page[load] = async (...rest) => {
      const response = await plain(...rest);
      await awake(page);
      return response;
    };
  }
  const url = (to = "/") => site + (to.startsWith("/") ? to : `/${to}`);
  const ready = () => awake(page);
  const signIn = async (email, password) => {
    if (typeof config.signIn !== "function")
      throw new Error("config.mjs has no signIn. Write one for this project's sign-in page.");
    await config.signIn({ page, context, url, ready }, email, password);
    await awake(page);
  };
  return { context, page, url, signIn, ready };
}

/** One window on one site, for your own scripts. Call close() when done. */
export async function openSite(base, { computer = false, time } = {}) {
  const browser = await launch();
  const opened = await openWindow(browser, base, {
    viewport: computer ? COMPUTER : PHONE,
    time,
  });
  return { ...opened, browser, close: () => browser.close() };
}
