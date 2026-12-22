#!/usr/bin/env python3
"""The Session status plugin's Stop hook: after every response, check this session's basic signals and,
only when they differ from the last check, wake Claude to update the session's row on the Session status page.

The four signals, each yes or no:
- the last reply asked the user something (the same test wrap/session-scan.py uses);
- /later is still needed (session-scan.py says later_needed=yes; only counted when a `later` skill is installed);
- the working branch of each repo is merged into its target;
- the working branch is pushed, and the repo has no uncommitted files (both from wrap/git-state.sh).

It runs in the background (a command hook with asyncRewake), so replies are not delayed. When nothing changed
it exits 0 and says nothing. When something changed it saves the new values first, so the same values never
wake Claude twice, then prints a message for Claude to stderr and exits 2, which wakes the session.

It does nothing when: SESSION_STATUS_HOOK is "off"; this is not a cloud session; Claude is already continuing
because of a Stop hook (stop_hook_active); or Claude found no page earlier in this session (the no-page marker).
Any error ends quietly with exit 0; the last one is kept in the state folder as last-error.txt.

Usage (from hooks.json): python3 -I check-row.py --wrap-dir DIR [--state-dir DIR] [--print]
  --wrap-dir   the folder holding the wrap skill's scripts (session-scan.py, git-state.sh)
  --state-dir  where the saved values live (default ~/.claude/session-status-hook)
  --print      print the message to stdout and exit 0 instead of waking the session (for trying it out)
Environment: SESSION_STATUS_TITLE, the title of the page to write to (default "Session status"; for a trial copy)."""
import argparse, glob, hashlib, json, os, re, subprocess, sys, time, traceback

DEFAULT_STATE = os.path.expanduser("~/.claude/session-status-hook")
QUESTION_PREFIX = "Asked in Claude's last reply: "   # marks the one question item this hook owns


def run(cmd, cwd=None, env=None, timeout=60):
    try:
        return subprocess.run(cmd, cwd=cwd, env=env, capture_output=True, text=True, timeout=timeout).stdout
    except Exception:            # a missing script or a timeout is a signal we could not read, not a crash
        return ""


def asked(reply):
    """The same test wrap/session-scan.py uses: a paragraph or list line of the reply that holds a question mark."""
    parts = [p for p in re.split(r"\n\s*\n|\n(?=[-*\d])", reply or "") if "?" in p]
    return [" ".join(p.split())[:320] for p in parts[-2:]]


def git_signals(text):
    """repo slug -> the current branch, its target, and whether it is merged, pushed and clean."""
    repos, cur = {}, None
    for line in text.splitlines():
        m = re.match(r"== repo=(\S+)", line)
        if m:
            cur = repos.setdefault(m.group(1), {"branch": "", "target": "", "clean": True, "merged": True,
                                                "pushed": True, "line": "", "known": False})
            continue
        if cur is None:
            continue
        m = re.search(r"current_branch=(\S+) target=(\S+) uncommitted_files=(\d+)", line)
        if m:
            cur.update(branch=m.group(1), target=m.group(2), clean=m.group(3) == "0", known=True)
            continue
        m = re.search(r"branch=(\S+) not_in_\S+?=(\S+) behind_\S+?=(\S+) unpushed=(\S+)(.*)", line)
        if m and m.group(1) == cur["branch"] and m.group(1) != cur["target"]:
            exact = re.search(r"github_says:not_in_target=(\d+)", m.group(5))
            ahead = exact.group(1) if exact else m.group(2)
            cur["merged"] = ahead == "0"
            cur["pushed"] = m.group(4) == "0"
            cur["line"] = line.strip()
    # A repo whose branch or target could not be read (no remote, target not found) gives no signal.
    return {k: v for k, v in repos.items() if v["known"]}


def title_of(local_id):
    """The session's title from ~/.claude/sessions/*.json, unless Claude Code made it up itself."""
    for f in glob.glob(os.path.expanduser("~/.claude/sessions/*.json")):
        try:
            d = json.load(open(f))
        except (OSError, ValueError):
            continue
        if isinstance(d, dict) and d.get("sessionId") == local_id and d.get("name") and d.get("nameSource") != "derived":
            return d["name"]
    return ""


def later_installed():
    pats = ("~/.claude/plugins/**/later/SKILL.md", "~/.claude/skills/later/SKILL.md")
    return any(glob.glob(os.path.expanduser(p), recursive=True) for p in pats)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--wrap-dir", required=True)
    ap.add_argument("--state-dir", default=DEFAULT_STATE)
    ap.add_argument("--mode", choices=("block", "rewake"), default="rewake")
    ap.add_argument("--print", action="store_true")
    a = ap.parse_args()
    a.wrap_dir = os.path.abspath(a.wrap_dir)
    state_dir = a.state_dir
    inp = json.loads(sys.stdin.read() or "{}")

    if os.environ.get("SESSION_STATUS_HOOK", "").lower() in ("off", "0", "false", "no"):
        return 0
    if inp.get("stop_hook_active"):
        return 0
    remote = os.environ.get("CLAUDE_CODE_REMOTE_SESSION_ID", "")
    if not remote:
        return 0
    sid = "session_" + remote.split("_", 1)[-1]
    local = re.sub(r"[^\w-]", "_", str(inp.get("session_id") or "unknown"))
    page_title = os.environ.get("SESSION_STATUS_TITLE") or "Session status"
    os.makedirs(state_dir, exist_ok=True)
    nopage = os.path.join(state_dir, local + ".nopage")
    if os.path.exists(nopage):
        return 0
    targets_file = os.path.join(state_dir, local + ".targets")

    # The signals
    scan = run([sys.executable, "-I", os.path.join(a.wrap_dir, "session-scan.py"), inp.get("transcript_path", "")])
    later = "later_needed=yes" in scan and later_installed()
    env = dict(os.environ)
    try:
        targets = open(targets_file).read().strip()
    except OSError:
        targets = None
    if targets:
        env["WRAP_TARGETS"] = targets
    git = run(["bash", os.path.join(a.wrap_dir, "git-state.sh")], cwd=inp.get("cwd") or None, env=env)
    repos = git_signals(git)
    questions = asked(inp.get("last_assistant_message", ""))

    signals = {"asked": bool(questions), "later_needed": later,
               "repos": {k: {x: v[x] for x in ("branch", "target", "clean", "merged", "pushed")} for k, v in sorted(repos.items())}}
    digest = hashlib.sha256(json.dumps(signals, sort_keys=True).encode()).hexdigest()
    state_file = os.path.join(state_dir, local + ".json")
    try:
        before = json.load(open(state_file)).get("digest")
    except (OSError, ValueError):
        before = None
    if before == digest:
        return 0
    now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    with open(state_file, "w") as f:          # saved before waking Claude: the same values never wake it twice
        json.dump({"digest": digest, "signals": signals, "at": now}, f)

    # The message for Claude
    items = []
    if questions:
        items.append('{"kind": "question", "text": "%s<the question your last reply left open, in one or two plain sentences, with the answer you recommend>"}' % QUESTION_PREFIX)
    for slug, r in sorted(repos.items()):
        if not r["merged"]:
            items.append('{"kind": "merge", "text": "%s is not merged into %s. (%s)"}' % (r["branch"], r["target"], r["line"]))
        if not r["pushed"] or not r["clean"]:
            items.append('{"kind": "push", "text": "%s in %s has work that is not committed or not pushed."}' % (r["branch"], slug))
    if later:
        items.append('{"kind": "later", "text": "Files or git state changed since /later last ran; issues noticed here may not be filed yet."}')
    slugs = sorted(repos)
    project = "account" if not slugs else "many repos" if len(slugs) > 3 else slugs[0].split("/")[-1].lower()
    title = title_of(local)
    lines = [
        "[session-status hook] This session's basic status changed after your reply, so its row on the user's \"%s\" page is out of date. "
        "Update it now, quietly, with the claude-artifacts tools (load them with ToolSearch if they are deferred). Say nothing about it to the user." % page_title,
        "1. Find the page: list_artifacts with query \"%s\"; take the entry whose title is exactly \"%s\", whose rel is mine and that is not soft_deleted (of several, the one updated last). "
        "If there is none, run `touch %s` (so this check stays quiet for the rest of the session), write nothing, and end without a reply." % (page_title, page_title, nopage),
        "2. db_get meta/config on that page. If its buttonSessionId is %s, write nothing and end without a reply." % sid,
    ]
    if targets is None:
        lines.append(
            "   Merge targets: the merge check below used %s. If meta/config's mergeTargets, or the user's own instructions (their global rules, a CLAUDE.md), "
            "name another branch that a repo's work is merged into, run `echo 'owner/name=branch ...' > %s` with every such repo (an empty file when there are none), "
            "then run `WRAP_TARGETS=\"$(cat %s)\" bash %s` in %s and build the merge items from its output instead."
            % (", ".join("%s -> %s" % (k, v["target"]) for k, v in sorted(repos.items())) or "no repo",
               targets_file, targets_file, os.path.join(a.wrap_dir, "git-state.sh"), inp.get("cwd") or "the working directory"))
    lines += [
        "3. db_get sessions/%s to learn whether the row exists and its version." % sid,
        "4. db_write it with op set (with ifVersion when it existed). The hook's items are: [%s]" % ", ".join(items),
        "   If the row existed: keep every item except those of kind merge, push and later, and a question item whose text starts with \"%s\"; "
        "put the hook's items in their place. Set state to open when any item remains; otherwise keep wrapped if it was wrapped, else unwrapped. "
        "Set lastActivity and checkedAt to %s and by to \"hook\"%s. Keep its other fields; when its note is empty, write one sentence on what this session did."
        % (QUESTION_PREFIX, now, (', and repo and branch as below' if slugs else '')),
        "   If it did not exist, write exactly these fields:",
        '   title: %s' % (json.dumps(title) if title else "<the session's title, from get_session with no arguments>"),
        '   url: "https://claude.ai/code/%s"' % sid,
        '   project: "%s"' % project,
    ]
    if slugs:
        lines.append('   repo: "%s", branch: "%s"' % (slugs[0], repos[slugs[0]]["branch"]))
    lines += [
        '   state: "%s", items: <the hook\'s items>' % ("open" if items else "unwrapped"),
        "   note: <one sentence on what this session did>",
        '   lastActivity: "%s", checkedAt: "%s", by: "hook"' % (now, now),
        "Nothing secret goes in a row. Write to no other artifact. Then end with exactly this one character and nothing else: ✓ "
        "(A turn may not end without visible text, and this is the shortest.) Do not write that the row was updated, and do not repeat, "
        "answer again or summarise your previous reply or its question.",
    ]
    message = "\n".join(lines)
    if a.print:
        print(message)
        return 0
    if a.mode == "block":     # Claude takes one more step in the same turn, after the reply the user already has
        print(json.dumps({"decision": "block", "reason": message}))
        return 0
    sys.stderr.write(message + "\n")
    return 2


if __name__ == "__main__":
    try:
        code = main()
    except Exception:            # the hook must never get in a session's way
        try:
            os.makedirs(DEFAULT_STATE, exist_ok=True)
            with open(os.path.join(DEFAULT_STATE, "last-error.txt"), "w") as f:
                f.write(time.strftime("%Y-%m-%dT%H:%M:%SZ ", time.gmtime()) + traceback.format_exc())
        except OSError:
            pass
        code = 0
    sys.exit(code)
