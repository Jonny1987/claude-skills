#!/usr/bin/env node
// Copies the change-record skill out of this folder to where it will be used.
//
//   node <this folder>/install.mjs
//       Into the git repository you run it from: .claude/skills/change-record/, plus
//       docs/changes/README.md. For a project that wants a What's changed page.
//   node <this folder>/install.mjs --to DIR
//       Into DIR/change-record/ instead, and nothing else. For taking before-and-after pictures
//       from a scratch folder without adding anything to the repository.
//
// It never overwrites a copy that is already there.

import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, renameSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const source = path.join(here, "change-record");
const argv = process.argv.slice(2);
if (argv.includes("--help") || argv.includes("-h")) {
  console.log(
    "node install.mjs            copy the change-record skill into this git repository\n" +
      "node install.mjs --to DIR   copy it into DIR/change-record/ (a scratch folder) instead",
  );
  process.exit(0);
}

let target;
let root = null;
const to = argv.indexOf("--to");
if (to >= 0) {
  if (!argv[to + 1]) {
    console.error("install: --to needs a folder.");
    process.exit(2);
  }
  target = path.join(path.resolve(argv[to + 1]), "change-record");
} else {
  try {
    root = execFileSync("git", ["rev-parse", "--show-toplevel"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    console.error("install: run this from inside the project's git repository, or pass --to DIR.");
    process.exit(1);
  }
  target = path.join(root, ".claude", "skills", "change-record");
}

if (existsSync(path.join(target, "SKILL.md"))) {
  console.log(`Already there, left as it is: ${target}`);
} else {
  mkdirSync(path.dirname(target), { recursive: true });
  cpSync(source, target, { recursive: true });
  renameSync(path.join(target, "SKILL.template.md"), path.join(target, "SKILL.md"));
  console.log(`Copied the change-record skill to ${target}`);
}

if (root) {
  // A skill that git ignores is never committed, so the next session wouldn't have it.
  let ignored = false;
  try {
    execFileSync("git", ["check-ignore", "-q", path.join(target, "SKILL.md")], { cwd: root });
    ignored = true;
  } catch {}
  if (ignored)
    console.log(
      "\nWARNING: this repository's .gitignore ignores .claude/skills/change-record/, so the skill\n" +
        "would not be committed and later sessions would not have it. Change .gitignore so that this\n" +
        "one folder is tracked and the rest stays ignored. If it has a line `.claude/`, replace it with:\n" +
        "  .claude/*\n  !.claude/skills/\n  .claude/skills/*\n  !.claude/skills/change-record/\n" +
        "Then check: git check-ignore .claude/skills/change-record/SKILL.md   (prints nothing when tracked)\n",
    );
  const readme = path.join(root, "docs", "changes", "README.md");
  if (existsSync(readme)) console.log(`Already there, left as it is: ${readme}`);
  else {
    mkdirSync(path.dirname(readme), { recursive: true });
    copyFileSync(path.join(source, "assets", "changes-README.md"), readme);
    console.log(`Wrote ${readme}`);
  }
  console.log(
    "\nNext: fill in .claude/skills/change-record/config.mjs and references/test-copy.md for this\n" +
      "project, and build the What's changed page.",
  );
} else {
  console.log(
    `\nRun the scripts from ${path.join(target, "scripts")} and fill in ${path.join(target, "config.mjs")}.\n` +
      "Where its SKILL.md says .claude/skills/change-record/, read this folder instead.",
  );
}
