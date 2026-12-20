#!/usr/bin/env python3
"""Stop hook of the stop-hook-test plugin: append one line to ~/stop-hook-test/log.jsonl and decide nothing.
The line holds the time, where the hook was defined (the first argument), how long this script ran, a few
environment variables by name, and the hook's whole input as Claude Code sent it on stdin.
It prints nothing and always exits 0, so it can never block a session or add to what Claude reads.
Usage (from hooks.json): python3 -I log-stop.py <label>"""
import json, os, sys, time

WANTED = ("CLAUDE_CODE_REMOTE", "CLAUDE_CODE_REMOTE_SESSION_ID", "CLAUDE_CODE_SESSION_ID",
          "CLAUDE_PROJECT_DIR", "CLAUDE_PLUGIN_ROOT", "CLAUDE_PLUGIN_DATA", "CLAUDE_CODE_ENTRYPOINT", "PWD")

def main():
    started = time.time()
    raw = sys.stdin.read()
    try:
        hook_input = json.loads(raw)
    except ValueError:
        hook_input = {"unparsed": raw[:2000]}
    folder = os.environ.get("STOP_HOOK_TEST_DIR") or os.path.expanduser("~/stop-hook-test")
    os.makedirs(folder, exist_ok=True)
    line = {
        "at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(started)),
        "defined_in": sys.argv[1] if len(sys.argv) > 1 else "unknown",
        "env": {k: os.environ.get(k) for k in WANTED},
        "input": hook_input,
    }
    line["script_ms"] = round((time.time() - started) * 1000, 1)
    with open(os.path.join(folder, "log.jsonl"), "a", encoding="utf-8") as f:
        f.write(json.dumps(line, ensure_ascii=False) + "\n")

if __name__ == "__main__":
    try:
        main()
    except Exception:      # a test hook must never get in a session's way
        pass
    sys.exit(0)
