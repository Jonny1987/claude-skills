#!/usr/bin/env node
// Checks that changes come with a change record, and that the record will show properly on the
// What's changed page (the format is in docs/changes/README.md). What is particular to this
// project (where records live, which branch to compare with) comes from ../config.mjs.
//
//   node .claude/skills/change-record/scripts/check-record.mjs
//       This branch: has anything changed without a record, and is its record right?
//   node .claude/skills/change-record/scripts/check-record.mjs docs/changes/2026-11-24-my-branch
//       One record.
//   node .claude/skills/change-record/scripts/check-record.mjs --all
//       Every record (the unit tests run this).
//
//   node .claude/skills/change-record/scripts/check-record.mjs --mark-start
//       Remember the commit you are on now as where this branch's work starts.
//
//   --base <ref>   what this branch is compared with. By default: where the branch's work was
//                  marked as starting, otherwise the first of config.mjs's baseBranches that exists.
//
// It exits with 1 when something has to be fixed. Warnings are worth reading but don't fail it.

const USAGE = `Checks that changes come with a change record that will show properly on What's changed.

  node .claude/skills/change-record/scripts/check-record.mjs
      This branch: has anything changed without a record, and is its record right?
  node .claude/skills/change-record/scripts/check-record.mjs docs/changes/2026-11-24-my-work
      One record (or several), whatever branch it is on.
  node .claude/skills/change-record/scripts/check-record.mjs --all
      Every record. The unit tests run this.

  node .claude/skills/change-record/scripts/check-record.mjs --mark-start [REF]
      Remember where this branch's work starts: the commit you are on now, or REF. Run it right
      after making the branch, before the first change. The check then compares with that
      commit, whichever branch this one was made from.

  --base REF   what this branch is compared with. By default: where the branch's work was marked
               as starting, otherwise the first of config.mjs's baseBranches that exists.

Lines marked ✗ have to be fixed and make it exit with 1. Lines marked ! are worth reading.`;

import { execFileSync } from "node:child_process";
import { existsSync, lstatSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import config from "../config.mjs";

// Records dated from this day on must give every fix a before-and-after pair. Older records were
// written before that rule and are only held to what the What's changed page needs to show them.
const PAIRS_FROM = config.pairsFrom || "2000-01-01";
const RECORDS = (config.recordsDir || "docs/changes").replace(/\/+$/, "");
const BASE_BRANCHES = config.baseBranches?.length
  ? config.baseBranches
  : ["origin/main", "main", "origin/master", "master"];
const PHONE_MAX_WIDTH = 800;
const PHONE_MAX_HEIGHT = 844;
const COMPUTER = { width: 1366, height: 850 };
const ABOUT_COMPUTERS = /computer|laptop|desktop|keyboard/i;
const ROUGH_SIZE_LIMIT = 2.2 * 1024 * 1024;
// Changes under these are ones people can see, so their record should have pictures.
const SEEN_BY_PEOPLE = config.seenByPeople || /^(src|app|pages|components|public|static|styles)\//;
// Changes to these are the review process and its tools (skills, agents' instructions, the record
// format, the What's changed page itself), not the site, so they are never recorded or counted.
const NOT_RECORDED = config.notRecorded || [
  /^\.claude\//,
  /^(AGENTS|CLAUDE)\.md$/,
  new RegExp(`^${RECORDS.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/README\\.md$`),
];
const recorded = (file) => !NOT_RECORDED.some((pattern) => pattern.test(file));

// What assets/summary-template.md starts with. A record that still says any of it isn't finished.
const TEMPLATE_HEADER = {
  title: "A short name for the set of changes",
  branch: "the-branch-it-was-made-on",
  commits: "first..last",
  summary: "One or two sentences for the list of all change records.",
};
const TEMPLATE_WORDING =
  /DAY MONTH YEAR|NAME, WHO THEY ARE|the-branch-it-was-made-on|A few words (saying what changed|for this part of the work)|^### The next fix$|^### A fix that can be measured|What was measured, on which page|Say how it was measured, in a sentence|What the tester found, in a few plain words/;

// The heading of the list of what a tester or reviewer found and that was not changed. It closes
// a part. It is not a fix: it has a line and a reason for each finding, and no evidence.
const NOT_CHANGED = /^found but not changed$/i;
const letters = (text) => text.replace(/[^\p{L}\p{N}]/gu, "").length;

// Output cut short by the reader (piped into `head`, say) must not stop the work half-way.
process.stdout.on("error", () => {});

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

/** Reads summary.md into its header, its "## N." parts and each part's "###" fixes. */
function readSummary(source) {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const header = {};
  let start = 0;
  if (lines[0] === "---") {
    const end = lines.indexOf("---", 1);
    if (end > 0) {
      for (const line of lines.slice(1, end)) {
        const m = line.match(/^([A-Za-z_]+):\s*(.*)$/);
        if (m)
          header[m[1]] = m[2]
            .replace(/\s+#\s.*$/, "")
            .replace(/^(["'])(.*)\1$/, "$2")
            .trim();
      }
      start = end + 1;
    }
  }
  const parts = [];
  const strayImages = [];
  const templateLines = [];
  let part = null;
  let fix = null;
  let block = 0;
  let lastWasImage = false;
  let fenced = false;
  let table = null;
  for (let i = start; i < lines.length; i++) {
    const line = lines[i];
    const at = i + 1;
    if (/^```/.test(line)) fenced = !fenced;
    if (fenced) continue;
    if (TEMPLATE_WORDING.test(line)) templateLines.push(at);
    const row = line.match(/^\s*\|(.*)\|\s*$/);
    if (row) {
      // A table: consecutive lines that start and end with "|".
      if (!table) {
        table = { line: at, rows: [] };
        if (fix) fix.tables.push(table);
      }
      table.rows.push(row[1].split(/(?<!\\)\|/).map((cell) => cell.replace(/\\\|/g, "|").trim()));
      lastWasImage = false;
      continue;
    }
    table = null;
    const image = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/);
    if (image) {
      if (!lastWasImage) block++;
      lastWasImage = true;
      const entry = { alt: image[1].trim(), src: image[2], line: at, block };
      if (fix) fix.images.push(entry);
      else strayImages.push(entry);
      continue;
    }
    lastWasImage = false;
    const h2 = line.match(/^## +(.*)$/);
    const h3 = line.match(/^### +(.*)$/);
    if (h2) {
      const numbered = h2[1].match(/^(\d+)\.\s+(.*)$/);
      part = {
        title: h2[1].trim(),
        number: numbered ? Number(numbered[1]) : null,
        line: at,
        fixes: [],
      };
      parts.push(part);
      fix = null;
    } else if (h3) {
      fix = {
        title: h3[1].trim(),
        line: at,
        text: "",
        images: [],
        tables: [],
        part,
        notChanged: NOT_CHANGED.test(h3[1].trim()),
        items: [],
      };
      if (part) part.fixes.push(fix);
      else parts.push((part = { title: "", number: null, line: at, fixes: [fix] }));
    } else if (line.trim() && fix?.notChanged) {
      // One finding to a list line; a line that isn't the start of one carries the last one on.
      const item = line.match(/^\s*[-*+]\s+(.*)$/);
      if (item) fix.items.push({ line: at, text: item[1].trim() });
      else if (fix.items.length > 0) fix.items[fix.items.length - 1].text += ` ${line.trim()}`;
    } else if (line.trim() && fix && fix.images.length === 0) {
      fix.text += ` ${line.trim()}`;
    } else if (line.trim() && fix) {
      fix.textAfterImages = true;
    }
  }
  return { header, parts, strayImages, templateLines };
}

const bare = (cell) => cell.replace(/[*_`]/g, "").trim();

/**
 * A before-and-after table: one whose heading row has a "Before" and an "After" column. It is the
 * evidence for a fix that can be measured but not seen. Returns null for any other table,
 * otherwise what is wrong with it (nothing, when it will do).
 */
function checkEvidenceTable(table) {
  const heading = table.rows[0].map((cell) => bare(cell).toLowerCase());
  const before = heading.indexOf("before");
  const after = heading.indexOf("after");
  if (before < 0 && after < 0) return null;
  const wrong = [];
  const where = `Line ${table.line}`;
  if (before < 0 || after < 0)
    wrong.push(`${where}: a before-and-after table needs both a "Before" and an "After" column.`);
  else if (before === 0 || after < before)
    wrong.push(`${where}: put what was measured in the first column, then "Before", then "After".`);
  const ruled = table.rows[1]?.every((cell) => /^:?-+:?$/.test(cell));
  if (!ruled)
    wrong.push(
      `${where}: the table's second line should be the rule under its headings: | --- | --- | --- |`,
    );
  const rows = table.rows.slice(ruled ? 2 : 1);
  if (rows.length === 0)
    wrong.push(`${where}: the table has no rows. Give at least one measurement.`);
  if (wrong.length === 0) {
    let differs = false;
    for (const [i, cells] of rows.entries()) {
      const at = table.line + 2 + i;
      const [what, was, is] = [cells[0], cells[before], cells[after]].map((c) => bare(c ?? ""));
      if (!what || !was || !is)
        wrong.push(`Line ${at}: this row needs what was measured, its "Before" and its "After".`);
      else if (was !== is) differs = true;
    }
    if (wrong.length === 0 && !differs)
      wrong.push(
        `${where}: "Before" and "After" are the same in every row, so the table shows nothing. ` +
          `Keep the rows the fix changed.`,
      );
  }
  return wrong;
}

/** Whether a path is only a link to another file or folder (a symbolic link). */
function isLink(file) {
  try {
    return lstatSync(file).isSymbolicLink();
  } catch {
    return false;
  }
}

/** Everything wrong with one record. `problems` must be fixed; `warnings` should be read. */
function checkRecord(folder) {
  const problems = [];
  const warnings = [];
  const slug = path.basename(folder);
  const summaryPath = path.join(folder, "summary.md");
  // A record holds its own files and nothing else. A link can point anywhere on the machine,
  // and a site that shows the record would publish whatever it points at.
  const links = [
    [folder, "This folder"],
    [summaryPath, "summary.md"],
    [path.join(folder, "screenshots"), "screenshots"],
  ].filter(([file]) => isLink(file));
  if (links.length > 0) {
    for (const [, name] of links)
      problems.push(
        `${name} is a link to somewhere else, not a file or folder of the record's own. ` +
          `Replace it with the real thing.`,
      );
    return { slug, problems, warnings, fixes: 0, pairs: 0, tables: 0, notChanged: 0 };
  }
  if (!existsSync(summaryPath)) {
    problems.push("There is no summary.md in this folder.");
    return { slug, problems, warnings, fixes: 0, pairs: 0, tables: 0, notChanged: 0 };
  }
  const { header, parts, strayImages, templateLines } = readSummary(
    readFileSync(summaryPath, "utf8"),
  );
  const date = header.date || slug.slice(0, 10);
  // Older records get the stricter rules as warnings, and only when asked about by name.
  const strict = date >= PAIRS_FROM;
  const strictly = (message) => (strict ? problems : warnings).push(message);

  if (!header.title) problems.push("summary.md's header has no title.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) problems.push(`The date "${date}" isn't YYYY-MM-DD.`);
  for (const field of ["branch", "commits", "summary"])
    if (!header[field]) strictly(`summary.md's header has no "${field}:" line (or it is empty).`);
  for (const [field, placeholder] of Object.entries(TEMPLATE_HEADER))
    if (header[field] === placeholder)
      strictly(`summary.md's header still has the template's "${field}:". Fill it in.`);
  for (const line of templateLines)
    strictly(`Line ${line}: this is still the template's wording. Write it, or take it out.`);
  if (!/^\d{4}-\d{2}-\d{2}-[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
    strictly(
      `The folder name "${slug}" should be the date the work began, then a short lower-case name ` +
        `with hyphens: YYYY-MM-DD-short-name.`,
    );
  else if (header.date && !slug.startsWith(header.date))
    strictly(
      `The folder name starts ${slug.slice(0, 10)} but the header's date is ${header.date}.`,
    );

  for (const image of strayImages)
    problems.push(
      `Line ${image.line}: ${image.src} isn't under a "###" heading. Every screenshot sits under ` +
        `the heading of the fix it shows.`,
    );
  if (parts.length === 0) strictly('summary.md has no "## 1. …" part yet.');

  const used = new Set();
  let fixes = 0;
  let pairs = 0;
  let tables = 0;
  let notChanged = 0;
  for (const part of parts) {
    if (part.fixes.length > 0 && part.number === null)
      strictly(
        `Line ${part.line}: the part "${part.title || "(no heading)"}" has fixes, so it needs a ` +
          `number ("## 3. …"); the screenshot names start with it.`,
      );
    for (const fix of part.fixes) {
      const where = `Line ${fix.line}, "${fix.title}"`;
      if (fix.notChanged) {
        // The list of what was found and not changed: a line and a reason each, no evidence.
        notChanged += fix.items.length;
        for (const image of fix.images) used.add(image.src);
        if (fix.images.length > 0 || fix.tables.length > 0)
          strictly(
            `${where}: this list is for what was not changed, so it has no screenshots and no ` +
              `table. A fix's evidence goes under the fix's own "###" heading.`,
          );
        if (fix !== part.fixes[part.fixes.length - 1])
          strictly(
            `${where}: put this list last in its part, after the part's fixes, and keep it to ` +
              `one list a part.`,
          );
        if (fix.items.length === 0)
          strictly(
            `${where}: list each finding on a line of its own: "- **What was found.** Why it ` +
              `wasn't changed." If everything found was fixed, take the heading out.`,
          );
        for (const item of fix.items) {
          const said = item.text.match(/^\*\*(.+?)\*\*(.*)$/);
          if (!said || letters(said[1]) < 8 || letters(said[2]) < 8)
            strictly(
              `Line ${item.line}: say what was found, in bold, then why it wasn't changed: ` +
                `"- **What was found.** Why it wasn't changed."`,
            );
        }
        continue;
      }
      fixes++;
      if (fix.text.replace(/[^\p{L}\p{N}]/gu, "").length < 20)
        strictly(`${where}: say in one to three sentences what was wrong and what happens now.`);
      const befores = fix.images.filter((i) => /^before:/i.test(i.alt));
      const afters = fix.images.filter((i) => /^after:/i.test(i.alt));
      // A table with "Before" and "After" columns stands in for a pair when the fix can be
      // measured but not seen.
      let measured = 0;
      let faulty = 0;
      for (const table of fix.tables) {
        const wrong = checkEvidenceTable(table);
        if (wrong === null) continue;
        if (wrong.length === 0) measured++;
        else faulty++;
        for (const message of wrong) strictly(message);
      }
      tables += measured;
      // A table that is there but wrong has already been reported; don't also call it missing.
      if (
        fix.images.length === 0
          ? measured === 0 && faulty === 0
          : befores.length === 0 || afters.length === 0
      ) {
        const has =
          fix.images.length === 0
            ? "no screenshots and no before-and-after table"
            : befores.length === 0
              ? 'no "Before:" screenshot'
              : 'no "After:" screenshot';
        strictly(
          `${where}: ${has}. Every fix gets a before-and-after pair of screenshots or, when it can ` +
            `be measured but not seen, a table with "Before" and "After" columns. If there is ` +
            `truly nothing to see or measure, it isn't a "###" fix: list it under a "Behind the ` +
            `scenes" part.`,
        );
      }

      let before = null;
      let blockOfBefore = 0;
      let answered = true;
      for (const image of fix.images) {
        used.add(image.src);
        const side = /^before:/i.test(image.alt)
          ? "before"
          : /^after:/i.test(image.alt)
            ? "after"
            : null;
        const file = path.join(folder, image.src);
        if (path.isAbsolute(image.src) || path.relative(folder, file).startsWith("..")) {
          problems.push(
            `Line ${image.line}: ${image.src} is outside the record's folder. A record shows ` +
              `only pictures kept in its own screenshots folder.`,
          );
          continue;
        }
        if (!side)
          strictly(
            `Line ${image.line}: the description of ${image.src} must start with "Before:" or ` +
              `"After:"; it is shown as the caption.`,
          );
        else if (
          image.alt.replace(/^(before|after):/i, "").replace(/[^\p{L}\p{N}]/gu, "").length < 8
        )
          strictly(`Line ${image.line}: write a caption for ${image.src} saying what it shows.`);

        const name = path.basename(image.src);
        const named = name.match(/^(\d{2,})-(before|after)-[a-z0-9]+(-[a-z0-9]+)*\.webp$/);
        if (!image.src.startsWith("screenshots/") || !named)
          strictly(
            `Line ${image.line}: ${image.src} should be named screenshots/NN-before-what.webp or ` +
              `screenshots/NN-after-what.webp (lower-case, hyphens).`,
          );
        else {
          if (part.number !== null && Number(named[1]) !== part.number)
            strictly(
              `Line ${image.line}: ${name} is in part ${part.number}, so its name should start ` +
                `${String(part.number).padStart(2, "0")}-.`,
            );
          if (side && named[2] !== side)
            strictly(`Line ${image.line}: ${name} is captioned "${side}" but named "${named[2]}".`);
        }

        let size = null;
        let data = null;
        if (!existsSync(file)) problems.push(`Line ${image.line}: ${image.src} doesn't exist.`);
        else {
          data = readFileSync(file);
          size = webpSize(data);
          if (!size) strictly(`Line ${image.line}: ${image.src} isn't a WebP picture.`);
        }
        if (size) {
          if (size.width > PHONE_MAX_WIDTH) {
            if (!ABOUT_COMPUTERS.test(`${fix.title} ${fix.text}`))
              problems.push(
                `Line ${image.line}: ${name} is a computer screenshot (${size.width} wide), but ` +
                  `the fix doesn't say it is about computers. Take it on a phone, or say in the ` +
                  `description why it needs a computer.`,
              );
            else if (size.width !== COMPUTER.width || size.height !== COMPUTER.height)
              (strict ? warnings : []).push(
                `Line ${image.line}: ${name} is ${size.width} x ${size.height}; computer ` +
                  `screenshots are ${COMPUTER.width} x ${COMPUTER.height}.`,
              );
          } else {
            if (size.height > PHONE_MAX_HEIGHT)
              strictly(
                `Line ${image.line}: ${name} is ${size.height} tall. Phone screenshots are cut to ` +
                  `one screen, ${PHONE_MAX_HEIGHT} at most.`,
              );
            if (
              size.width !== 390 &&
              !/small|narrow|tablet|wide|zoom|320|768/i.test(`${fix.title} ${fix.text}`)
            )
              (strict ? warnings : []).push(
                `Line ${image.line}: ${name} is ${size.width} wide; phone screenshots are 390 ` +
                  `wide unless the fix is about another screen size (then say so).`,
              );
          }
        }

        if (side === "before") {
          if (!answered && before)
            strictly(`Line ${before.line}: ${path.basename(before.src)} has no "After" beside it.`);
          before = { ...image, size, data };
          blockOfBefore = image.block;
          answered = false;
        } else if (side === "after") {
          if (!before)
            strictly(`Line ${image.line}: ${name} comes before its "Before". Put Before first.`);
          else {
            if (image.block !== blockOfBefore)
              strictly(
                `Line ${image.line}: there is a gap between ${path.basename(before.src)} and ` +
                  `${name}. Put them on consecutive lines, so they show side by side.`,
              );
            if (size && before.size) {
              // A second "After" beside the same "Before" is only held to this in newer records.
              if (size.width !== before.size.width)
                (answered ? { push: strictly } : problems).push(
                  `Line ${image.line}: ${path.basename(before.src)} is ${before.size.width} wide ` +
                    `and ${name} is ${size.width}. Both screenshots of a pair are the same size.`,
                );
              else if (size.height !== before.size.height)
                strictly(
                  `Line ${image.line}: ${path.basename(before.src)} is ${before.size.height} tall ` +
                    `and ${name} is ${size.height}. Both screenshots of a pair are the same size.`,
                );
            }
            if (data && before.data && data.equals(before.data))
              strictly(
                `Line ${image.line}: ${path.basename(before.src)} and ${name} are the same ` +
                  `picture, so the pair shows nothing.`,
              );
            if (!answered) pairs++;
            answered = true;
          }
        }
      }
      if (before && !answered)
        strictly(`Line ${before.line}: ${path.basename(before.src)} has no "After" beside it.`);
    }
  }

  const shots = path.join(folder, "screenshots");
  let total = statSync(summaryPath).size;
  if (existsSync(shots)) {
    for (const name of readdirSync(shots).sort()) {
      if (isLink(path.join(shots, name))) {
        problems.push(
          `screenshots/${name} is a link to another file, not a picture of the record's own. ` +
            `Replace it with the picture itself, or delete it.`,
        );
        continue;
      }
      total += statSync(path.join(shots, name)).size;
      if (!used.has(`screenshots/${name}`))
        strictly(`screenshots/${name} isn't used in summary.md. Use it or delete it.`);
    }
  }
  if (strict && total > ROUGH_SIZE_LIMIT)
    warnings.push(
      `The record is ${(total / 1024 / 1024).toFixed(1)} MB; keep a whole record under about 2 MB.`,
    );
  return { slug, problems, warnings, fixes, pairs, tables, notChanged, strict };
}

function git(...args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
}
function tryGit(...args) {
  try {
    return git(...args);
  } catch {
    return null;
  }
}
function gitOk(...args) {
  return tryGit(...args) !== null;
}
const list = (output) => (output ? output.split("\n").filter(Boolean) : []);

function report(result, { showWarnings }) {
  const { slug, problems, warnings, fixes, pairs, tables, notChanged } = result;
  const shown = showWarnings ? warnings : [];
  if (problems.length === 0 && shown.length === 0) {
    console.log(
      `✓ ${slug}: ${fixes} ${fixes === 1 ? "fix" : "fixes"}, ${pairs} before-and-after ` +
        `${pairs === 1 ? "pair" : "pairs"}` +
        (tables > 0 ? `, ${tables} before-and-after ${tables === 1 ? "table" : "tables"}` : "") +
        (notChanged > 0 ? `, ${notChanged} found but not changed` : ""),
    );
    return;
  }
  console.log(`${problems.length > 0 ? "✗" : "✓"} ${slug}`);
  for (const problem of problems) console.log(`  ✗ ${problem}`);
  for (const warning of shown) console.log(`  ! ${warning}`);
}

function main() {
  const argv = process.argv.slice(2);
  const root = tryGit("rev-parse", "--show-toplevel");
  if (root) process.chdir(root);
  else process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../.."));

  let base = null;
  let markStart = null;
  const named = [];
  let all = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--help" || argv[i] === "-h") {
      console.log(USAGE);
      return;
    } else if (argv[i] === "--all") all = true;
    else if (argv[i] === "--base") base = argv[++i];
    else if (argv[i] === "--mark-start")
      markStart = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "HEAD";
    else if (argv[i].startsWith("--")) {
      console.error(`check-record: unknown option ${argv[i]}. Run with --help for the options.`);
      process.exit(2);
    } else named.push(argv[i]);
  }

  // Where this branch's work starts is kept with the branch, in this checkout's git settings.
  const branch = root ? tryGit("symbolic-ref", "--quiet", "--short", "HEAD") : null;
  const startKey = branch ? `branch.${branch}.change-record-start` : null;
  if (markStart !== null) {
    const commit = startKey && tryGit("rev-parse", "--verify", "--quiet", `${markStart}^{commit}`);
    if (!commit) {
      console.error(
        startKey
          ? `check-record: ${markStart} isn't a commit.`
          : "check-record: --mark-start needs a git checkout that is on a branch.",
      );
      process.exit(2);
    }
    git("config", startKey, commit);
    console.log(
      `Marked ${commit.slice(0, 7)} as where the work on ${branch} starts. The check compares ` +
        `this branch with it from now on.`,
    );
    return;
  }

  let failed = false;
  const run = (folders, showWarnings) => {
    for (const folder of folders) {
      const result = checkRecord(folder);
      // Warnings on older records are only worth showing when someone asked about that record.
      report(result, { showWarnings: showWarnings || result.strict });
      if (result.problems.length > 0) failed = true;
    }
  };

  if (all) {
    if (!existsSync(RECORDS)) {
      console.log(`There is no ${RECORDS}/ folder yet, so there are no records to check.`);
      return;
    }
    const folders = readdirSync(RECORDS)
      .map((name) => path.join(RECORDS, name))
      .filter((p) => statSync(p).isDirectory())
      .sort();
    run(folders, false);
  } else if (named.length > 0) {
    for (const folder of named)
      if (!existsSync(folder)) {
        console.error(`check-record: there is no folder ${folder}`);
        process.exit(2);
      }
    run(
      named.map((f) => f.replace(/\/+$/, "")),
      true,
    );
  } else {
    if (!root) {
      console.error("check-record: not in a git checkout. Name a record folder, or pass --all.");
      process.exit(2);
    }
    // Compare with: what was asked for; else where this branch's work was marked as starting
    // (as long as that commit is still in the branch's history); else the usual base branch.
    const marked = !base && startKey ? tryGit("config", "--get", startKey) : null;
    const markedHolds = marked && gitOk("merge-base", "--is-ancestor", marked, "HEAD");
    const candidates = base ? [base] : BASE_BRANCHES;
    const ref = markedHolds
      ? `${marked.slice(0, 7)} (where the work on ${branch} started)`
      : candidates.find((c) => tryGit("rev-parse", "--verify", "--quiet", `${c}^{commit}`));
    if (!ref) {
      console.error(
        `check-record: can't find ${candidates.join(" or ")} to compare this branch with. ` +
          `Fetch it (git fetch origin <branch>), pass --base <ref>, mark where the work started ` +
          `(--mark-start <commit>), or set baseBranches in .claude/skills/change-record/config.mjs.`,
      );
      process.exit(2);
    }
    const start = markedHolds ? marked : (tryGit("merge-base", "HEAD", ref) ?? ref);
    const changed = [
      ...new Set([
        ...list(tryGit("diff", "--name-only", start)),
        ...list(tryGit("ls-files", "--others", "--exclude-standard")),
      ]),
    ].sort();
    const inRecord = (file) =>
      file.startsWith(`${RECORDS}/`)
        ? file.slice(RECORDS.length + 1).match(/^([^/]+)\/.+/)?.[1]
        : undefined;
    const work = changed.filter((file) => !inRecord(file) && recorded(file));
    const touched = [...new Set(changed.map(inRecord).filter(Boolean))]
      .map((slug) => path.join(RECORDS, slug))
      .filter((folder) => existsSync(folder));

    if (work.length === 0 && touched.length === 0) {
      console.log(
        `Nothing has changed on this branch since ${ref}, so there is nothing to record.`,
      );
      return;
    }
    if (touched.length === 0) {
      failed = true;
      console.log(
        `✗ This branch changes ${work.length} ${work.length === 1 ? "file" : "files"} but has no change record:`,
      );
      for (const file of work.slice(0, 12)) console.log(`    ${file}`);
      if (work.length > 12) console.log(`    … and ${work.length - 12} more`);
      console.log(
        `  Every set of changes gets a folder in ${RECORDS}/ with a summary.md and a before-and-after\n` +
          `  pair (or table) for each fix, so it can be read on What's changed. See the change-record skill\n` +
          `  (.claude/skills/change-record/SKILL.md) and ${RECORDS}/README.md.`,
      );
    } else {
      run(touched, true);
      // Work done after a record was last touched is the easiest thing to leave out of it. Look at
      // the record committed most recently (a branch can hold more than one), and only when none
      // of them is being edited right now.
      const committed = (folder) => Number(tryGit("log", "-1", "--format=%ct", "--", folder)) || 0;
      const newest = touched.reduce((a, b) => (committed(b) >= committed(a) ? b : a));
      const beingEdited = touched.some((folder) => tryGit("status", "--porcelain", "--", folder));
      if (!beingEdited) {
        const last = tryGit("log", "-1", "--format=%H", "--", newest);
        const since = last
          ? [
              ...new Set([
                ...list(tryGit("diff", "--name-only", last)),
                ...list(tryGit("ls-files", "--others", "--exclude-standard")),
              ]),
            ].filter((file) => !inRecord(file) && recorded(file))
          : [];
        if (since.length > 0) {
          console.log(`  ! Changed since ${path.basename(newest)} was last updated:`);
          for (const file of since.slice(0, 12)) console.log(`      ${file}`);
          if (since.length > 12) console.log(`      … and ${since.length - 12} more`);
          console.log("    If any of it changes what people see or can do, add it to the record.");
        }
      }
      const seen = work.filter((file) => SEEN_BY_PEOPLE.test(file));
      const anyPairs = touched.some((folder) => {
        const checked = checkRecord(folder);
        return checked.pairs + checked.tables > 0;
      });
      if (seen.length > 0 && !anyPairs) {
        console.log(
          "  ! This branch changes what people see, but its record has no pictures or tables:",
        );
        for (const file of seen.slice(0, 6)) console.log(`      ${file}`);
        console.log(
          '    Give each fix its own "###" heading with a before-and-after pair, or a\n' +
            "    before-and-after table when it can be measured but not seen.",
        );
      }
    }
  }

  if (failed) {
    console.log("\nFix the lines marked ✗, then run this again.");
    process.exit(1);
  }
}

main();
