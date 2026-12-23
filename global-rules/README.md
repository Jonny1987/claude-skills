# global-rules: my standing rules for Claude, loaded in every session

This folder is a small Claude Code plugin, not a skill. It holds the rules I want Claude to follow
in every session, whatever project it is working on: how to report problems it notices, how to
work with my Trello boards, how to answer me. It takes the place of a personal `~/.claude/CLAUDE.md`,
which cloud sessions (claude.ai/code) don't have.

## How it works

- [`rules.md`](rules.md) is the rules. It is the only file that changes when a rule changes.
- [`hooks/load-rules.sh`](hooks/load-rules.sh) runs each time a session starts, resumes or is
  compacted. It downloads the current `rules.md` from this repository's `main` branch and prints
  it, and Claude Code puts what it prints in front of Claude.
- If the download fails, it prints the copy of `rules.md` that was bundled with the plugin when it
  was uploaded, followed by a note that this copy may be out of date.
- [`output-styles/short-with-summary.md`](output-styles/short-with-summary.md) is an output style
  that keeps replies short. See "The reply style" below.

## The reply style

The rules are printed once, when a session starts, and Claude follows them less closely as the
session gets long. An output style is different: Claude Code sends its text with every request.
So the rule about short replies is also in the plugin as an output style, "Short with summary":
start with the result, leave out the account of the steps taken, and end any reply longer than
about ten lines with `In short:` and at most three lines.

- `force-for-plugin: true` in the file makes it the style of every session the plugin is enabled
  in. It overrides the `outputStyle` setting. To stop using it, remove that line and upload the
  plugin again.
- `keep-coding-instructions: true` keeps Claude Code's own instructions for software work.
- It is an instruction, not a guarantee. Claude can still write a long reply.
- Unlike `rules.md`, the style is not downloaded at start. A change to it reaches sessions only
  after the plugin is uploaded again.

## Changing a rule

Edit `rules.md` and push it to `main`. Sessions started after that get the new rules; the plugin
does not need uploading again. Sessions that are already open keep the rules they started with
until they resume or are compacted.

Keep the first line of `rules.md` starting with `# My global rules`: the loader uses it to tell
the rules from an error page. What a hook prints is cut off at 10,000 characters, so keep the file
under that.

## Installing it

Zip the contents of this folder (so that `.claude-plugin/` is at the top of the zip) and upload it
on claude.ai under Plugins, "Add", "Upload plugin". It then loads in every Claude Code session on
that account, in the cloud and on your computer. This is only needed once, and again only if the
loader or the output style changes.

## Using it for your own rules

The rules here are mine. To use the plugin yourself, replace `rules.md` with your own, and change
the address near the top of `hooks/load-rules.sh` to where your copy lives. The address must be
readable without signing in.

## Things to know

- The rules are public, because this repository is.
- Whoever can push to the `main` branch decides what every session is told at start.
- The rules arrive as start-up context, not as a `CLAUDE.md` file.
- The loader needs `bash` and `curl`. Cloud sessions have both.
