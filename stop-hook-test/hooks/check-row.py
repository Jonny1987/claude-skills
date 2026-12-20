#!/usr/bin/env python3
"""The fallback from question 5, for testing only: a Stop hook that works out the basic signals of a session
and, only when they differ from the last time it ran, tells Claude to write the session's row.

The signals: did the last reply ask something; is /later still needed; is the working branch merged, pushed
and free of uncommitted files. The first comes from the hook's input, the second from wrap/session-scan.py,
the third from wrap/git-state.sh. They are reduced to yes/no values, and those are compared with the values
kept in ~/stop-hook-test/state/<session>.json.

It cannot loop:
- when Claude is already continuing because of a Stop hook (stop_hook_active), it does nothing;
- it saves the new values before it blocks, so the same values never block twice, whether or not Claude wrote the row;
- Claude Code itself ends the turn after eight continuations in a row.

Usage (from a hooks file): python3 -I check-row.py --wrap-dir DIR --page SLUG [--mode block|rewake] [--no-fetch]
  --mode block   (default) print {"decision":"block","reason":...} and exit 0: Claude takes one more step in the same turn
  --mode rewake  for a hook with asyncRewake: print the reason to stderr and exit 2, which wakes the session
Every run appends a line with its timings to ~/stop-hook-test/check.jsonl."""
import argparse, glob, hashlib, json, os, re, subprocess, sys, time

HOME = os.environ.get("STOP_HOOK_TEST_DIR") or os.path.expanduser("~/stop-hook-test")

def run(cmd, cwd=None, env=None, timeout=40):
    started = time.time()
    try:
        p = subprocess.run(cmd, cwd=cwd, env=env, capture_output=True, text=True, timeout=timeout)
        out = p.stdout
    except Exception as e:           # a missing script or a timeout is a signal we could not read, not a crash
        out = "FAILED: %s" % e
    return out, round((time.time() - started) * 1000)

def asked(reply):
    """The same test wrap/session-scan.py uses: a paragraph or list line of the reply that holds a question mark."""
    parts = [p for p in re.split(r"\n\s*\n|\n(?=[-*\d])", reply or "") if "?" in p]
    return [" ".join(p.split())[:320] for p in parts[-2:]]

def git_signals(text):
    repos, cur = {}, None
    for line in text.splitlines():
        m = re.match(r"== repo=(\S+)", line)
        if m:
            cur = repos.setdefault(m.group(1), {"branch": "", "target": "", "clean": True, "merged": True, "pushed": True, "line": ""})
            continue
        if cur is None:
            continue
        m = re.search(r"current_branch=(\S+) target=(\S+) uncommitted_files=(\d+)", line)
        if m:
            cur["branch"], cur["target"], cur["clean"] = m.group(1), m.group(2), m.group(3) == "0"
            continue
        m = re.search(r"branch=(\S+) not_in_\S+?=(\S+) behind_\S+?=(\S+) unpushed=(\S+)(.*)", line)
        if m and m.group(1) == cur["branch"] and m.group(1) != cur["target"]:
            exact = re.search(r"github_says:not_in_target=(\d+)", m.group(5))
            ahead = exact.group(1) if exact else m.group(2)
            cur["merged"] = ahead == "0"
            cur["pushed"] = m.group(4) == "0"
            cur["line"] = line.strip()
    return repos

def title_of(local_id):
    for f in glob.glob(os.path.expanduser("~/.claude/sessions/*.json")):
        try:
            d = json.load(open(f))
        except (OSError, ValueError):
            continue
        if isinstance(d, dict) and d.get("sessionId") == local_id and d.get("name"):
            return d["name"]
    return ""

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--wrap-dir", required=True)
    ap.add_argument("--page", required=True, help="slug of the page the row is written to")
    ap.add_argument("--mode", choices=("block", "rewake"), default="block")
    ap.add_argument("--no-fetch", action="store_true", help="skip git-state.sh, which fetches from the remote")
    a = ap.parse_args()
    t0 = time.time()
    inp = json.loads(sys.stdin.read() or "{}")
    log = {"at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(t0)), "mode": a.mode, "prompt_id": inp.get("prompt_id"),
           "stop_hook_active": inp.get("stop_hook_active")}
    os.makedirs(os.path.join(HOME, "state"), exist_ok=True)

    def finish(outcome):
        log["outcome"], log["total_ms"] = outcome, round((time.time() - t0) * 1000)
        with open(os.path.join(HOME, "check.jsonl"), "a", encoding="utf-8") as f:
            f.write(json.dumps(log, ensure_ascii=False) + "\n")

    if inp.get("stop_hook_active"):
        finish("skipped: Claude is already continuing because of a Stop hook")
        return 0
    remote = os.environ.get("CLAUDE_CODE_REMOTE_SESSION_ID", "")
    if not remote:
        finish("skipped: not a cloud session")
        return 0
    sid = "session_" + remote.split("_", 1)[-1]
    local = str(inp.get("session_id", "unknown"))

    scan, log["scan_ms"] = run([sys.executable, "-I", os.path.join(a.wrap_dir, "session-scan.py"), inp.get("transcript_path", "")])
    later = "later_needed=yes" in scan
    if a.no_fetch:
        git, log["git_ms"] = "", 0
    else:
        git, log["git_ms"] = run(["bash", os.path.join(a.wrap_dir, "git-state.sh")], cwd=inp.get("cwd") or None)
    repos = git_signals(git)
    questions = asked(inp.get("last_assistant_message", ""))

    signals = {"asked": bool(questions), "later_needed": later,
               "repos": {k: {x: v[x] for x in ("branch", "clean", "merged", "pushed")} for k, v in sorted(repos.items())}}
    digest = hashlib.sha256(json.dumps(signals, sort_keys=True).encode()).hexdigest()
    log["signals"] = signals
    state_file = os.path.join(HOME, "state", re.sub(r"[^\w-]", "_", local) + ".json")
    try:
        before = json.load(open(state_file)).get("digest")
    except (OSError, ValueError):
        before = None
    if before == digest:
        finish("unchanged: said nothing")
        return 0
    with open(state_file, "w") as f:          # saved before blocking: the same values never block twice
        json.dump({"digest": digest, "signals": signals, "at": log["at"]}, f)

    items = []
    if questions:
        items.append('{"kind": "question", "text": <your open question in one or two plain sentences, with the answer you recommend>}')
    for slug, r in sorted(repos.items()):
        if not r["merged"]:
            items.append('{"kind": "merge", "text": "%s is not merged into %s. (%s)"}' % (r["branch"], r["target"], r["line"]))
        if not r["pushed"] or not r["clean"]:
            items.append('{"kind": "push", "text": "%s in %s has work that is not committed or not pushed."}' % (r["branch"], slug))
    if later:
        items.append('{"kind": "later", "text": "Files or git state changed since /later last ran; issues noticed here may not be filed yet."}')
    first = sorted(repos.items())[0] if repos else None
    now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    reason = "\n".join([
        "The stop-hook-test plugin checked this session after your reply. Its basic status differs from what the dashboard row holds, so the row is out of date.",
        "Record it now, quietly, with two tool calls on the artifact with slug %s (claude-artifacts; load the tools with ToolSearch if they are deferred):" % a.page,
        "1. db_get the document sessions/%s to learn its version, if it exists." % sid,
        "2. db_write it with op set (and ifVersion when it existed), with exactly these fields:",
        '   title: "%s"' % (title_of(local) or "<the session's title>"),
        '   url: "https://claude.ai/code/%s"' % sid,
        '   project: "%s"' % (first[0].split("/")[-1].lower() if first else "account"),
    ] + (['   repo: "%s", branch: "%s"' % (first[0], first[1]["branch"])] if first else []) + [
        '   state: "%s"' % ("open" if items else "wrapped"),
        "   items: [%s]" % ", ".join(items),
        "   note: <one sentence on what this session did>",
        '   lastActivity: "%s", checkedAt: "%s", by: "hook"' % (now, now),
        "Write to no other artifact. Afterwards reply with one short line only: that the dashboard row was updated."
        + (" Then repeat your open question as the last line." if questions else "")
        + " Do not repeat or summarise your previous reply.",
    ])
    if a.mode == "rewake":
        finish("changed: woke the session")
        sys.stderr.write(reason + "\n")
        return 2
    finish("changed: blocked the stop")
    print(json.dumps({"decision": "block", "reason": reason}))
    return 0

if __name__ == "__main__":
    try:
        code = main()
    except Exception as e:           # a test hook must never get in a session's way
        try:
            with open(os.path.join(HOME, "check.jsonl"), "a") as f:
                f.write(json.dumps({"at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "outcome": "error: %r" % e}) + "\n")
        except OSError:
            pass
        code = 0
    sys.exit(code)
