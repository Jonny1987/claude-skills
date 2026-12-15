#!/usr/bin/env node
// Measures the same thing on the site as it was and the site as it is now, and prints a
// before-and-after table for a change record. For fixes that can be measured but not seen:
// how fast a page loads, what an accessibility checker finds, what search engines and link
// previews are told. One script measures both sides the same way, so the numbers can be compared.
// With only one site named it just reports what it finds there. Run it with --help for how.

import { execSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { COMPUTER, PHONE, launch, openWindow, settle, toWebp } from "./site-browser.mjs";

const USAGE = `Measures the old and new site the same way and prints a before-and-after table.

  node .claude/skills/change-record/scripts/measure-pair.mjs --kind speed \\
    --before http://localhost:8081 --after http://localhost:8080 --path /

Kinds:
  speed          How long a page takes to load and how much it downloads: the middle of several
                 loads, each from a fresh window with nothing saved, slowed to a mid-range phone
                 on mobile data. Measure a production build of each side; a development server
                 sends unoptimised code and its numbers say little about the live site.
  accessibility  What an automated accessibility checker (axe) finds on one screen. It needs
                 axe-core:  npm install --no-save axe-core
  sharing        What search engines and link previews are told about a page (title,
                 description, picture, whether it may be listed), read the way they read it,
                 without running the page's scripts. With --record it also saves a picture of
                 roughly how the link looks when shared.

Sites (name both for a table, or one to see what is there now):
  --before URL        the site as it was
  --after URL         the site as it is now

Optional:
  --path PATH         the page to measure, e.g. /pricing (default /)
  --steps FILE        the same kind of steps file shoot-pair.mjs takes. accessibility: how to
                      reach the screen to check. speed: what to do first (sign in, say); the
                      page at --path is then loaded and timed.
  --reset "COMMAND"   run this before each side, to put the test data back
  --runs N            speed: how many loads per side (default 5)
  --no-throttle       speed: measure at this machine's full speed instead
  --computer          1366 x 850 instead of a 390 x 844 phone
  --width N --height N  another screen size
  --record FOLDER --part N --what WORDS
                      sharing: save the link pictures as FOLDER/screenshots/NN-before-WORDS.webp
                      and NN-after-WORDS.webp, like shoot-pair.mjs does

It ends with a table to paste under the fix's "###" heading in summary.md. Keep the rows that
show the fix, and say underneath in a sentence how it was measured.`;

// Output cut short by the reader (piped into `head`, say) must not stop the work half-way.
process.stdout.on("error", () => {});

function fail(message) {
  console.error(`measure-pair: ${message}`);
  process.exit(1);
}

function readArgs(argv) {
  const flags = new Set(["computer", "no-throttle"]);
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--help" || argv[i] === "-h") {
      console.log(USAGE);
      process.exit(0);
    }
    if (!argv[i].startsWith("--")) fail(`Unexpected "${argv[i]}". Options start with --.`);
    const name = argv[i].slice(2);
    if (flags.has(name)) args[name] = true;
    else if (i + 1 >= argv.length)
      fail(`--${name} needs a value. Run with --help for the options.`);
    else args[name] = argv[++i];
  }
  return args;
}

const args = readArgs(process.argv.slice(2));
const KINDS = ["speed", "accessibility", "sharing"];
if (!KINDS.includes(args.kind)) fail(`--kind is one of: ${KINDS.join(", ")}.`);
const sides = ["before", "after"].filter((side) => args[side]);
if (sides.length === 0) fail("Name a site with --before and --after (or one of them).");
const pagePath = args.path || "/";
if (!pagePath.startsWith("/"))
  fail(`--path starts with a slash, e.g. /pricing (got "${pagePath}").`);
const viewport = {
  width: Number(args.width) || (args.computer ? COMPUTER.width : PHONE.width),
  height: Number(args.height) || (args.computer ? COMPUTER.height : PHONE.height),
};
const runs = Math.max(1, Number(args.runs) || 5);
const saving = Boolean(args.record || args.part || args.what);
if (saving) {
  if (args.kind !== "sharing") fail("--record, --part and --what only go with --kind sharing.");
  if (!args.record || !args.part || !args.what)
    fail("Saving pictures needs --record, --part and --what.");
  if (!/^\d+$/.test(args.part)) fail(`--part is the number of the summary's "## N." part.`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(args.what))
    fail(
      `--what is a few lower-case words joined by hyphens, e.g. home-link (got "${args.what}").`,
    );
}

let steps = null;
if (args.steps) {
  const stepsPath = path.resolve(args.steps);
  const module = await import(pathToFileURL(stepsPath).href).catch((error) =>
    fail(`Couldn't load the steps file ${stepsPath}:\n${error.stack ?? error}`),
  );
  if (typeof module.default !== "function")
    fail(`${stepsPath} needs a default export: async ({ page, url, side, signIn }) => { … }`);
  steps = module.default;
}

const browser = await launch().catch((error) => fail(error.message));
async function stop(message) {
  await browser.close().catch(() => {});
  fail(message);
}
async function reset(side) {
  if (!args.reset) return;
  try {
    execSync(args.reset, { stdio: ["ignore", "ignore", "inherit"] });
  } catch {
    await stop(`The --reset command failed before the "${side}" side.`);
  }
}
async function runSteps(side, opened) {
  try {
    await steps({ ...opened, side });
  } catch (error) {
    await stop(`The steps failed on the "${side}" site (${args[side]}):\n${error.stack ?? error}`);
  }
}

const middle = (numbers) => {
  const sorted = [...numbers].sort((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
};
const seconds = (ms) => `${(ms / 1000).toFixed(ms < 9950 ? 1 : 0)} s`;
const weight = (bytes) =>
  bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.round(bytes / 1024)} KB`;

/** rows: [{ label, before, after }] with the values already as text. */
function printTable(rows, measuredHow, heading = "What was measured", leftOut = 0) {
  if (sides.length < 2) return;
  const changed = rows.filter((row) => row.before !== row.after);
  if (changed.length === 0) {
    console.log(
      leftOut > 0
        ? "\nNothing else differs between the two sides, so there is no table."
        : "\nNothing measured here differs between the two sides, so there is no table. Either the\n" +
            'fix doesn\'t show in this measurement, or the "before" site is running the new code.',
    );
    return;
  }
  const cell = (text) => String(text).replace(/\|/g, "\\|");
  console.log(
    '\nFor summary.md, under the fix\'s "###" heading (keep the rows that show the fix):\n',
  );
  console.log(`| ${heading} | Before | After |`);
  console.log("| --- | --- | --- |");
  for (const row of changed)
    console.log(`| ${cell(row.label)} | ${cell(row.before)} | ${cell(row.after)} |`);
  console.log(`\n${measuredHow}`);
}

// ---------------------------------------------------------------------------------------------
// Speed

const WATCH = `
  window.__measured = { shown: 0, jumps: 0, frozen: 0 };
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__measured.shown = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    // Every shift counts. Nobody touches the page while it is timed, and a scripted browser
    // marks some shifts as "just after input" at random, which would drop them on one side only.
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__measured.jumps += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        window.__measured.frozen += Math.max(0, entry.duration - 50);
    }).observe({ type: "longtask", buffered: true });
  } catch {}
`;

async function loadOnce(side) {
  await reset(side);
  const opened = await openWindow(browser, args[side], { viewport });
  const { context, page, url } = opened;
  if (steps) await runSteps(side, opened);
  await context.addInitScript(WATCH);
  const session = await context.newCDPSession(page);
  await session.send("Network.enable");
  await session.send("Network.clearBrowserCache");
  if (!args["no-throttle"]) {
    // A mid-range phone on mobile data, as speed tools usually assume.
    await session.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
    });
    await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }
  let bytes = 0;
  let files = 0;
  session.on("Network.requestWillBeSent", (event) => {
    if (!event.request.url.startsWith("data:")) files++;
  });
  session.on("Network.loadingFinished", (event) => {
    bytes += event.encodedDataLength;
  });
  try {
    await page.goto(url(pagePath), { waitUntil: "load", timeout: 120000 });
  } catch (error) {
    await stop(`Couldn't load ${url(pagePath)} on the "${side}" site:\n${error.message}`);
  }
  await page.waitForLoadState("networkidle", { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(500);
  const seen = await page.evaluate(() => {
    const navigation = performance.getEntriesByType("navigation")[0];
    const painted = performance.getEntriesByName("first-contentful-paint")[0];
    return {
      ...(window.__measured ?? { shown: 0, jumps: 0, frozen: 0 }),
      painted: painted ? painted.startTime : 0,
      loaded: navigation ? navigation.loadEventEnd : 0,
    };
  });
  await context.close();
  return {
    shown: seen.shown || seen.painted,
    loaded: seen.loaded,
    bytes,
    files,
    jumps: seen.jumps,
    frozen: seen.frozen,
  };
}

async function speed() {
  const loads = Object.fromEntries(sides.map((side) => [side, []]));
  // The sides take turns, so anything else slowing this machine down falls on both.
  for (let run = 0; run < runs; run++)
    for (const side of sides) loads[side].push(await loadOnce(side));
  const of = (side, key) => loads[side].map((load) => load[key]);
  const mid = (side, key) => middle(of(side, key));
  const range = (side, key) =>
    `${seconds(Math.min(...of(side, key)))} to ${seconds(Math.max(...of(side, key)))}`;

  for (const side of sides) {
    console.log(
      `\n${side === "before" ? "Before" : "After"} (${args[side]}${pagePath}), the middle of ${runs} loads:`,
    );
    console.log(
      `  Main content appears    ${seconds(mid(side, "shown"))}   (${range(side, "shown")})`,
    );
    console.log(
      `  Page finished loading   ${seconds(mid(side, "loaded"))}   (${range(side, "loaded")})`,
    );
    console.log(
      `  Downloaded              ${weight(mid(side, "bytes"))} in ${Math.round(mid(side, "files"))} files`,
    );
    console.log(`  Frozen while loading    ${Math.round(mid(side, "frozen"))} ms`);
    console.log(
      `  Layout jumps            ${mid(side, "jumps").toFixed(2)}   (0 is none; over 0.1 is noticeable)`,
    );
  }
  if (sides.length < 2) return;

  const rows = [
    { label: "Main content appears", key: "shown", show: seconds },
    { label: "Page finished loading", key: "loaded", show: seconds },
    { label: "Downloaded to show the page", key: "bytes", show: weight },
    { label: "Files requested", key: "files", show: (n) => String(Math.round(n)) },
    {
      label: "Time the page is frozen while loading",
      key: "frozen",
      show: (ms) => `${Math.round(ms / 10) * 10} ms`,
    },
    { label: "Layout jumps while loading (0 is none)", key: "jumps", show: (n) => n.toFixed(2) },
  ].map(({ label, key, show }) => ({
    label,
    key,
    before: show(mid("before", key)),
    after: show(mid("after", key)),
  }));
  // A difference only counts when the two sides' loads don't overlap; otherwise it may be chance.
  // Such rows are left out of the table.
  const overlaps = (key) =>
    Math.min(...of("before", key)) <= Math.max(...of("after", key)) &&
    Math.min(...of("after", key)) <= Math.max(...of("before", key));
  const chance = rows.filter((row) => row.before !== row.after && overlaps(row.key));
  if (chance.length > 0)
    console.log(
      `\nLeft out of the table, because the loads on one side varied as much as the two sides ` +
        `differ, so the difference may be chance:\n` +
        chance.map((row) => `  ${row.label}: ${row.before} and ${row.after}`).join("\n") +
        "\nMeasure again with more --runs if the fix should have changed one of these.",
    );
  printTable(
    rows.filter((row) => !chance.includes(row)),
    `Measured by loading the page ${runs} times on each side in a ` +
      `${viewport.width <= 800 ? "phone-sized" : "computer-sized"} window with nothing saved` +
      (args["no-throttle"]
        ? ", at this machine's full speed"
        : ", slowed to a mid-range phone on mobile data") +
      "; these are the middle values.",
    "What was measured",
    chance.length,
  );
}

// ---------------------------------------------------------------------------------------------
// Accessibility

async function findAxe() {
  for (const from of [
    import.meta.url,
    pathToFileURL(path.join(process.cwd(), "package.json")).href,
  ]) {
    try {
      return await readFile(createRequire(from).resolve("axe-core/axe.min.js"), "utf8");
    } catch {}
  }
  return stop(
    "The accessibility checker (axe-core) isn't installed. In the project folder run\n" +
      "  npm install --no-save axe-core\n" +
      "and run this again.",
  );
}

async function accessibility() {
  const axe = await findAxe();
  const found = {};
  for (const side of sides) {
    await reset(side);
    const opened = await openWindow(browser, args[side], { viewport });
    if (steps) await runSteps(side, opened);
    else await opened.page.goto(opened.url(pagePath));
    await settle(opened.page);
    await opened.page.evaluate(axe);
    found[side] = await opened.page.evaluate(async () => {
      const result = await window.axe.run(document, { resultTypes: ["violations"] });
      return result.violations.map((rule) => ({
        id: rule.id,
        impact: rule.impact ?? "minor",
        help: rule.help,
        where: rule.nodes.map((node) => node.target.join(" ")),
      }));
    });
    await opened.context.close();
  }
  const serious = (rules) => rules.filter((r) => r.impact === "critical" || r.impact === "serious");
  const lesser = (rules) => rules.filter((r) => r.impact !== "critical" && r.impact !== "serious");
  const places = (rules) => rules.reduce((sum, rule) => sum + rule.where.length, 0);
  for (const side of sides) {
    const rules = found[side];
    console.log(
      `\n${side === "before" ? "Before" : "After"} (${args[side]}): ${places(serious(rules))} serious and ` +
        `${places(lesser(rules))} lesser problems found by the automated check.`,
    );
    for (const rule of rules) {
      const shown = rule.where.slice(0, 4).join("; ");
      console.log(
        `  [${rule.impact}] ${rule.help} (${rule.id}), ${rule.where.length} place${rule.where.length === 1 ? "" : "s"}: ${shown}${rule.where.length > 4 ? "; …" : ""}`,
      );
    }
  }
  console.log(
    "\nAn automated check finds only some kinds of problem (missing labels, weak contrast, broken\n" +
      "structure). Whether the screen can be used with a keyboard or a screen reader has to be tried.",
  );
  if (sides.length < 2) return;
  const ids = (rules) => new Set(rules.map((r) => r.id));
  const gone = found.before.filter((r) => !ids(found.after).has(r.id));
  const arrived = found.after.filter((r) => !ids(found.before).has(r.id));
  if (gone.length) console.log(`\nNo longer found: ${gone.map((r) => r.help).join("; ")}`);
  if (arrived.length)
    console.log(
      `Newly found (check the fix didn't cause these): ${arrived.map((r) => r.help).join("; ")}`,
    );
  printTable(
    [
      {
        label: "Serious problems an automated accessibility check finds on this screen",
        before: String(places(serious(found.before))),
        after: String(places(serious(found.after))),
      },
      {
        label: "Lesser problems it finds",
        before: String(places(lesser(found.before))),
        after: String(places(lesser(found.after))),
      },
    ],
    "Counted by an automated accessibility checker (axe) on the same screen on both sides. It finds " +
      "only some kinds of problem.",
  );
}

// ---------------------------------------------------------------------------------------------
// Search and sharing

const CARD = { width: 390, height: 330 };

async function readPage(side) {
  const site = args[side].replace(/\/+$/, "");
  const address = site + pagePath;
  // Link previews, and many search engines, read what the server sends without running scripts.
  const plain = await browser.newContext({ javaScriptEnabled: false, viewport });
  const page = await plain.newPage();
  let response;
  try {
    response = await page.goto(address, { waitUntil: "domcontentloaded", timeout: 60000 });
  } catch (error) {
    await stop(`Couldn't load ${address} on the "${side}" site:\n${error.message}`);
  }
  const told = await page.evaluate(() => {
    const meta = (selector) =>
      document.querySelector(selector)?.getAttribute("content")?.trim() || "";
    return {
      title: document.title.trim(),
      description: meta('meta[name="description"]'),
      shareTitle: meta('meta[property="og:title"]'),
      shareDescription: meta('meta[property="og:description"]'),
      sharePicture: meta('meta[property="og:image"]'),
      robots: meta('meta[name="robots"]'),
      canonical:
        document.querySelector('link[rel="canonical"]')?.getAttribute("href")?.trim() || "",
      language: document.documentElement.getAttribute("lang")?.trim() || "",
      headings: document.querySelectorAll("h1").length,
    };
  });
  const header = response?.headers()["x-robots-tag"] ?? "";

  // The picture: try it where the page says it is, then at the same path on this copy of the site.
  let picture = null;
  if (told.sharePicture) {
    const named = new URL(told.sharePicture, address);
    for (const from of new Set([named.href, site + named.pathname + named.search])) {
      const got = await plain.request.get(from, { timeout: 20000 }).catch(() => null);
      const type = got?.headers()["content-type"] ?? "";
      if (got?.ok() && type.startsWith("image/")) {
        const data = `data:${type.split(";")[0]};base64,${(await got.body()).toString("base64")}`;
        // Decoded in a blank page of its own: the site's page may forbid data: pictures in its
        // Content-Security-Policy, which binds that page and not the apps that show the link.
        const probe = await browser.newPage();
        const size = await probe
          .evaluate(async (src) => {
            const image = new Image();
            image.src = src;
            await image.decode();
            return { width: image.naturalWidth, height: image.naturalHeight };
          }, data)
          .catch(() => null);
        await probe.close();
        if (size) picture = { data, ...size };
        break;
      }
    }
  }
  const file = async (name) => {
    const got = await plain.request.get(`${site}/${name}`, { timeout: 20000 }).catch(() => null);
    const type = got?.headers()["content-type"] ?? "";
    return got?.ok() && !type.includes("html") ? await got.text() : null;
  };
  const robotsFile = await file("robots.txt");
  const sitemap = await file("sitemap.xml");
  await plain.close();

  // The title once scripts have run, in case the page only names itself then.
  const opened = await openWindow(browser, site, { viewport });
  await opened.page.goto(opened.url(pagePath));
  await settle(opened.page);
  const titleWithScripts = (await opened.page.title()).trim();
  await opened.context.close();

  const keptOut = /noindex/i.test(`${told.robots} ${header}`);
  const everyoneKeptOut =
    robotsFile !== null && /user-agent:\s*\*[^]*?\n\s*disallow:\s*\/\s*(\n|$)/i.test(robotsFile);
  return {
    told,
    picture,
    titleWithScripts,
    rows: {
      "Title in search results and browser tabs": told.title || "None",
      "Description under it in search results": told.description || "None",
      "Title when the link is shared": told.shareTitle || "None given",
      "Description when the link is shared": told.shareDescription || "None given",
      "Picture when the link is shared": !told.sharePicture
        ? "None"
        : picture
          ? `Yes, ${picture.width} × ${picture.height}`
          : "Named, but it doesn't load",
      "Search engines may list this page": keptOut ? "No" : "Yes",
      "Language the page says it is in": told.language || "Not said",
      "Main headings on the page as the server sends it": String(told.headings),
      "Says which address is the page's own": told.canonical ? "Yes" : "No",
      "Title before the page's scripts run":
        told.title === titleWithScripts ? "Same as after" : told.title || "None",
      "Has a robots.txt":
        robotsFile === null
          ? "No"
          : everyoneKeptOut
            ? "Yes, and it tells every search engine to stay out"
            : "Yes",
      "Has a sitemap": sitemap === null ? "No" : "Yes",
    },
  };
}

/** Roughly how a chat or social app shows the link: picture, title, description. */
async function drawCard(read) {
  const page = await browser.newPage({ viewport: { width: CARD.width, height: CARD.height } });
  await page.setContent(
    `<body style="margin:0;background:#fff"><div id="card" style="box-sizing:border-box;width:${CARD.width}px;height:${CARD.height}px;border:1px solid #d0d7de;border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;background:#fff">
      <div id="picture" style="height:204px;background:#e9edf1;display:flex;align-items:center;justify-content:center;color:#6b7280;font-size:14px"></div>
      <div style="padding:12px 14px">
        <div id="title" style="font-weight:700;font-size:16px;line-height:1.3;max-height:2.6em;overflow:hidden"></div>
        <div id="description" style="margin-top:4px;font-size:14px;line-height:1.35;color:#4b5563;max-height:2.7em;overflow:hidden"></div>
      </div></div></body>`,
  );
  await page.evaluate(
    async ({ title, description, picture }) => {
      const box = document.getElementById("picture");
      if (picture) {
        const image = new Image();
        image.src = picture;
        image.style.cssText = "width:100%;height:100%;object-fit:cover";
        await image.decode();
        box.append(image);
      } else box.textContent = "No picture";
      const heading = document.getElementById("title");
      heading.textContent = title || "No title: only the bare link shows";
      if (!title) heading.style.cssText += ";font-weight:400;font-style:italic;color:#6b7280";
      document.getElementById("description").textContent = description;
    },
    {
      title: read.told.shareTitle || read.told.title,
      description: read.told.shareDescription || read.told.description,
      picture: read.picture?.data ?? null,
    },
  );
  const png = await page.locator("#card").screenshot({ type: "png", animations: "disabled" });
  await page.close();
  return png;
}

async function sharing() {
  const read = {};
  for (const side of sides) {
    await reset(side);
    read[side] = await readPage(side);
    console.log(`\n${side === "before" ? "Before" : "After"} (${args[side]}${pagePath}):`);
    for (const [label, value] of Object.entries(read[side].rows))
      console.log(`  ${label}: ${value}`);
  }
  if (saving) {
    const pngs = [];
    for (const side of sides) pngs.push(await drawCard(read[side]));
    if (pngs.length === 2 && pngs[0].equals(pngs[1]))
      console.log(
        "\nThe link would look the same shared from either side, so no pictures were saved.",
      );
    else {
      const folder = path.join(path.resolve(args.record), "screenshots");
      await mkdir(folder, { recursive: true });
      const webps = await toWebp(browser, pngs);
      const part = args.part.padStart(2, "0");
      console.log(
        `\nSaved, ${CARD.width} x ${CARD.height}, roughly how the link looks when shared in a chat app:`,
      );
      for (const [i, side] of sides.entries()) {
        const file = path.join(folder, `${part}-${side}-${args.what}.webp`);
        await writeFile(file, webps[i]);
        console.log(`  ${path.relative(process.cwd(), file)}`);
      }
      console.log(
        'In the captions, say it is roughly how the link looks when shared: "Before: roughly how\n' +
          'the link looks when shared in a chat app: no picture, and …".',
      );
    }
  }
  if (sides.length < 2) return;
  printTable(
    Object.keys(read.before.rows).map((label) => ({
      label,
      before: read.before.rows[label],
      after: read.after.rows[label],
    })),
    "Read from the page as the server sends it, which is what link previews and many search " +
      "engines see.",
    "What search engines and other apps are told",
  );
}

await { speed, accessibility, sharing }[args.kind]();
await browser.close();
