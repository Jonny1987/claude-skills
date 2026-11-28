#!/usr/bin/env node
// Takes one before-and-after pair for a change record: the same steps, run against the site as
// it was and the site as it is now, in two fresh browser windows of the same size. Because one
// script drives both sides, the two pictures show the same page, person, test data and scroll
// position, and differ only in the change. Run it with --help for how.

import { execSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { COMPUTER, PHONE, launch, openWindow, settle } from "./site-browser.mjs";

const USAGE = `Takes one before-and-after pair for a change record.

  node .claude/skills/change-record/scripts/shoot-pair.mjs \\
    --record docs/changes/2026-11-24-my-work --part 2 --what phone-menu \\
    --before http://localhost:8081 --after http://localhost:8080 \\
    --steps path/to/phone-menu.steps.mjs

Needed:
  --record FOLDER     the record's folder; the pictures go in FOLDER/screenshots/.
                      To experiment, name a scratch folder instead.
  --part N            the number of the summary's "## N." part the fix is in
  --what WORDS        a few lower-case words joined by hyphens, e.g. phone-menu
  --before URL        the site as it was
  --after URL         the site as it is now
  --steps FILE        how to get to the screen (see below)

Optional:
  --reset "COMMAND"   run this before each side, to put the test data back. Needed when the
                      steps change data (join, cancel, post, approve …).
  --computer          1366 x 850 instead of a 390 x 844 phone; only for fixes about computers
  --width N --height N  another screen size, e.g. --width 320 --height 640 for a small phone
  --time ISO          hold the browser's clock at this moment on both sides, e.g.
                      2026-11-24T11:00:00-05:00. The server keeps the real time.
  --only before|after retake one side; the other file is left alone
  --allow-identical   save the pair even though the two pictures are the same

The steps file's default export is an async function that receives one object:
  page, context   Playwright's Page and BrowserContext for this side
  url(path)       the address of a path on this side's site: url("/my-events")
  side            "before" or "after", for the rare step only one side can do
  signIn(email, password)  signs a test person in through the site's own sign-in page
  ready()         waits until a freshly loaded page responds to clicks. page.goto() and
                  page.reload() already do; call it after a click that loads a whole new page.

It may return { clip } to cut both pictures down to one part of the screen: a Playwright Locator
(each side is cut around that element, both at the larger of the two sizes, so the pair matches)
or a fixed { x, y, width, height } box. A cut-down pair may be narrower than the screen.

Afterwards it prints where each side was scrolled to and where the two pictures differ, and saves
a picture with the differences marked in pink. Open both pictures and check they show the fix and
nothing else.`;

// Output cut short by the reader (piped into `head`, say) must not stop the work half-way.
process.stdout.on("error", () => {});

const WEBP_QUALITY = 0.8;

function fail(message) {
  console.error(`shoot-pair: ${message}`);
  process.exit(1);
}

function readArgs(argv) {
  const flags = new Set(["computer", "allow-identical"]);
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

/** A WebP file's width and height, read from its header (null if it isn't one). */
function webpSize(data) {
  if (data.length < 30 || data.toString("ascii", 8, 12) !== "WEBP") return null;
  const chunk = data.toString("ascii", 12, 16);
  if (chunk === "VP8X")
    return { width: 1 + data.readUIntLE(24, 3), height: 1 + data.readUIntLE(27, 3) };
  if (chunk === "VP8 ")
    return { width: data.readUInt16LE(26) & 0x3fff, height: data.readUInt16LE(28) & 0x3fff };
  if (chunk === "VP8L") {
    const bits = data.readUInt32LE(21);
    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
  }
  return null;
}

const args = readArgs(process.argv.slice(2));
for (const needed of ["record", "part", "what", "steps"])
  if (!args[needed]) fail(`Missing --${needed}. Run with --help for the options.`);
const only = args.only;
if (only && only !== "before" && only !== "after") fail("--only takes before or after.");
const sides = only ? [only] : ["before", "after"];
for (const side of sides) if (!args[side]) fail(`Missing --${side} (the address of that site).`);

if (!/^\d+$/.test(args.part)) fail(`--part is the number of the summary's "## N." part.`);
const part = args.part.padStart(2, "0");
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(args.what))
  fail(`--what is a few lower-case words joined by hyphens, e.g. phone-menu (got "${args.what}").`);
if (args.time && Number.isNaN(new Date(args.time).getTime()))
  fail(`--time isn't a date and time: ${args.time}`);

const viewport = {
  width: Number(args.width) || (args.computer ? COMPUTER.width : PHONE.width),
  height: Number(args.height) || (args.computer ? COMPUTER.height : PHONE.height),
};
const stepsPath = path.resolve(args.steps);
const stepsModule = await import(pathToFileURL(stepsPath).href).catch((error) =>
  fail(`Couldn't load the steps file ${stepsPath}:\n${error.stack ?? error}`),
);
if (typeof stepsModule.default !== "function")
  fail(`${stepsPath} needs a default export: async ({ page, url, side, signIn }) => { … }`);

const browser = await launch().catch((error) => fail(error.message));
const scratch = path.join(os.tmpdir(), "change-record-shots");
await mkdir(scratch, { recursive: true });

async function prepare(side) {
  if (args.reset) {
    try {
      execSync(args.reset, { stdio: ["ignore", "ignore", "inherit"] });
    } catch {
      await browser.close();
      fail(`The --reset command failed before the "${side}" side, so no pictures were taken.`);
    }
  }
  const { context, page, url, signIn, ready } = await openWindow(browser, args[side], {
    viewport,
    time: args.time,
  });
  let result;
  try {
    result = await stepsModule.default({ page, context, url, side, signIn, ready });
    await settle(page);
  } catch (error) {
    const seen = path.join(scratch, `failed-${side}-${part}-${args.what}.png`);
    await page.screenshot({ path: seen }).catch(() => {});
    console.error(
      `shoot-pair: the steps failed on the "${side}" site (${args[side]}).\n` +
        `What the page looked like at that moment: ${seen}\n` +
        `If only one side can do a step (pressing a button that is new, say), wrap it in\n` +
        `  if (side === "after") { … }\n`,
    );
    console.error(error.stack ?? error);
    await browser.close();
    process.exit(1);
  }
  let box = null;
  let aroundElement = false;
  const clip = result?.clip;
  if (clip && typeof clip.boundingBox === "function") {
    box = await clip.boundingBox();
    if (!box) fail(`The element to cut the picture to isn't on the "${side}" page.`);
    aroundElement = true;
  } else if (clip) box = clip;
  const scrolled = await page.evaluate(() => Math.round(window.scrollY)).catch(() => 0);
  return { side, page, box, aroundElement, scrolled };
}

const shots = [];
for (const side of sides) shots.push(await prepare(side));

// Cutting to an element: each side is cut around where the element sits on that side, and both
// cuts take the larger width and height, so the pair stays the same size even if the fix moved
// or resized it. Cutting to a fixed box: the same box on both sides.
const boxes = shots.map((s) => s.box).filter(Boolean);
if (boxes.length > 0 && boxes.length < shots.length)
  fail("The steps returned a clip on one side only. Return it on both, or on neither.");
if (boxes.length > 0) {
  const width = Math.min(viewport.width, Math.ceil(Math.max(...boxes.map((b) => b.width))));
  const height = Math.min(viewport.height, Math.ceil(Math.max(...boxes.map((b) => b.height))));
  for (const shot of shots) {
    shot.clip = {
      x: Math.max(0, Math.min(Math.floor(shot.box.x), viewport.width - width)),
      y: Math.max(0, Math.min(Math.floor(shot.box.y), viewport.height - height)),
      width,
      height,
    };
  }
}

for (const shot of shots) {
  shot.png = await shot.page.screenshot({
    type: "png",
    animations: "disabled",
    caret: "hide",
    ...(shot.clip ? { clip: shot.clip } : {}),
  });
}

// Chromium writes the WebP files and compares the two pictures, so nothing else needs installing.
const bench = await browser.newPage();
const result = await bench.evaluate(
  async ({ pngs, quality }) => {
    const canvases = [];
    for (const b64 of pngs) {
      const image = new Image();
      image.src = `data:image/png;base64,${b64}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.getContext("2d", { willReadFrequently: true }).drawImage(image, 0, 0);
      canvases.push(canvas);
    }
    const webps = canvases.map((c) => c.toDataURL("image/webp", quality).split(",")[1]);
    const sizes = canvases.map((c) => ({ width: c.width, height: c.height }));
    let difference = null;
    const [a, b] = canvases;
    if (a && b && a.width === b.width && a.height === b.height) {
      const { width, height } = a;
      const one = a.getContext("2d").getImageData(0, 0, width, height).data;
      const two = b.getContext("2d").getImageData(0, 0, width, height).data;
      // The "after" picture, faded, with every differing dot in pink.
      const marked = document.createElement("canvas");
      marked.width = width;
      marked.height = height;
      const pen = marked.getContext("2d");
      pen.drawImage(b, 0, 0);
      pen.fillStyle = "rgba(255, 255, 255, 0.7)";
      pen.fillRect(0, 0, width, height);
      const out = pen.getImageData(0, 0, width, height);
      let count = 0;
      const rows = [];
      for (let y = 0; y < height; y++) {
        let inRow = false;
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4;
          if (
            Math.abs(one[i] - two[i]) > 12 ||
            Math.abs(one[i + 1] - two[i + 1]) > 12 ||
            Math.abs(one[i + 2] - two[i + 2]) > 12
          ) {
            count++;
            inRow = true;
            out.data[i] = 230;
            out.data[i + 1] = 0;
            out.data[i + 2] = 140;
            out.data[i + 3] = 255;
          }
        }
        if (inRow) rows.push(y);
      }
      pen.putImageData(out, 0, 0);
      // Rows that differ, gathered into bands with no more than a few clean rows between them.
      const bands = [];
      for (const y of rows) {
        const last = bands[bands.length - 1];
        if (last && y - last[1] <= 12) last[1] = y;
        else bands.push([y, y]);
      }
      difference = {
        share: count / (width * height),
        bands,
        marked: marked.toDataURL("image/png").split(",")[1],
      };
    }
    return { webps, sizes, difference };
  },
  { pngs: shots.map((s) => s.png.toString("base64")), quality: WEBP_QUALITY },
);
await browser.close();

const folder = path.join(path.resolve(args.record), "screenshots");
const fileFor = (side) => path.join(folder, `${part}-${side}-${args.what}.webp`);
const size = result.sizes[0];
const difference = result.difference;

if (difference && difference.share === 0 && !args["allow-identical"]) {
  fail(
    "The before and after pictures are identical, so nothing was saved. Either the fix can't be\n" +
      'seen in the state the steps reach (change the steps until it shows), or the "before" site\n' +
      "is running the new code. Pass --allow-identical only if a matching pair is what you mean.",
  );
}

await mkdir(folder, { recursive: true });
for (const [i, shot] of shots.entries())
  await writeFile(fileFor(shot.side), Buffer.from(result.webps[i], "base64"));

const relative = (file) => path.relative(process.cwd(), file);
console.log(`Saved, ${size.width} x ${size.height}:`);
for (const shot of shots) console.log(`  ${relative(fileFor(shot.side))}`);

// When one side was retaken, make sure it still matches the size of the one already there.
if (only) {
  const other = fileFor(only === "before" ? "after" : "before");
  const existing = await readFile(other).catch(() => null);
  const otherSize = existing && webpSize(existing);
  if (!existing) console.log(`Note: ${relative(other)} doesn't exist yet, so this isn't a pair.`);
  else if (!otherSize || otherSize.width !== size.width || otherSize.height !== size.height)
    console.log(
      `Warning: ${relative(other)} is ${otherSize ? `${otherSize.width} x ${otherSize.height}` : "not a WebP picture"}, ` +
        "so the pair no longer matches in size. Retake both sides.",
    );
}

if (shots.length === 2) {
  const [before, after] = shots;
  // A picture cut around an element follows that element, wherever the page is scrolled to.
  if (before.aroundElement && after.aroundElement) {
    // nothing to compare
  } else if (before.scrolled !== after.scrolled)
    console.log(
      `\nWarning: the two sides are scrolled to different places (before ${before.scrolled}, after ` +
        `${after.scrolled} pixels down), so the pictures don't line up.\n` +
        "Scroll to something that is on both sides and sits above the fix. Something new isn't on\n" +
        'the "before" side, and a shorter page can\'t scroll as far as a longer one.',
    );
  else console.log(`Both sides are scrolled ${before.scrolled} pixels down.`);
}

if (difference && difference.share > 0) {
  const share = difference.share * 100;
  const bands = difference.bands.map(([from, to]) => (from === to ? `${from}` : `${from}–${to}`));
  const shown =
    bands.length > 6
      ? `${bands.slice(0, 6).join(", ")} and ${bands.length - 6} more`
      : bands.join(", ");
  const marked = path.join(scratch, `differences-${part}-${args.what}.png`);
  await writeFile(marked, Buffer.from(difference.marked, "base64"));
  console.log(
    `They differ in ${share < 0.1 ? share.toFixed(2) : share.toFixed(1)}% of the picture, at ` +
      `${shown} pixels from the top.`,
  );
  console.log(`The differences marked in pink: ${marked}`);
  console.log(
    "Open both pictures and check that this is the fix and nothing else. A difference somewhere\n" +
      "the fix didn't touch means the two sides weren't in the same state.",
  );
}
console.log("\nFor summary.md, under the fix's ### heading (write the captions):");
console.log(`![Before: …](screenshots/${part}-before-${args.what}.webp)`);
console.log(`![After: …](screenshots/${part}-after-${args.what}.webp)`);
