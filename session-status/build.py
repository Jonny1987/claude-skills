#!/usr/bin/env python3
"""Build the dashboard plugin: one file, dist/session-status.plugin, to save to a Claude account.
Usage: python3 session-status/build.py [--out FILE]
The plugin is this folder (the page, the Refresh task's message, the `sessions` skill with its scripts and its
setup step, and the Stop hook that keeps a session's row current) plus the `wrap` skill, which is taken from ../wrap at build time. That folder is the only copy of
/wrap in the repository: the same files are the standalone skill. The built file is not committed (dist/ is ignored).
It is a zip archive with .claude-plugin/plugin.json at the top. Building the same sources twice gives the same file."""
import argparse, hashlib, json, os, sys, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
WRAP = os.path.join(os.path.dirname(HERE), "wrap")
OWN = [".claude-plugin/plugin.json", "README.md", "index.html", "refresh-task-prompt.md",
       "skills/sessions/SKILL.md", "skills/sessions/setup.md", "skills/sessions/plan.py",
       "skills/sessions/branch-check.sh", "skills/sessions/setup-files.py",
       "hooks/hooks.json", "hooks/check-row.py"]
WRAP_FILES = ["SKILL.md", "git-state.sh", "session-scan.py"]
RUNS = (".sh", ".py")
LEFTOVERS = ("YOUR-PAGE-SLUG", "YOUR-PAGE-LINK", "YOUR-REFRESH-TASK-ID", "first-repo")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=os.path.join(HERE, "dist", "session-status.plugin"))
    a = ap.parse_args()
    files = [(name, os.path.join(HERE, name)) for name in OWN]
    files += [("skills/wrap/" + name, os.path.join(WRAP, name)) for name in WRAP_FILES]
    missing = [src for _, src in files if not os.path.isfile(src)]
    if missing:
        sys.exit("Not built. Missing: " + ", ".join(missing))
    manifest = json.load(open(files[0][1], encoding="utf-8"))
    if manifest.get("name") != "session-status":
        sys.exit("Not built. .claude-plugin/plugin.json must name the plugin session-status.")
    for name, src in files:
        text = open(src, encoding="utf-8").read()
        found = [w for w in LEFTOVERS if w in text]
        if found:
            sys.exit("Not built. %s still holds a placeholder: %s" % (name, ", ".join(found)))
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    with zipfile.ZipFile(a.out, "w", zipfile.ZIP_DEFLATED) as z:
        for name, src in sorted(files):
            info = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = (0o755 if name.endswith(RUNS) else 0o644) << 16
            with open(src, "rb") as f:
                z.writestr(info, f.read())
    digest = hashlib.sha256(open(a.out, "rb").read()).hexdigest()
    print("built=%s" % os.path.abspath(a.out))
    print("plugin=%s version=%s files=%d bytes=%d sha256=%s" % (
        manifest["name"], manifest.get("version", ""), len(files), os.path.getsize(a.out), digest))
    for name, _ in sorted(files):
        print("  " + name)

if __name__ == "__main__":
    main()
