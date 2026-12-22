#!/usr/bin/env python3
"""Build one skill of this repository as a plugin file, to save to a Claude account.
Usage: python3 build-plugin.py NAME [--out FILE]      e.g. python3 build-plugin.py todo-agents

Why a plugin and not a plain skill upload: claude.ai accepts only six settings at the top of an uploaded SKILL.md
(name, description, license, compatibility, metadata, allowed-tools) and refuses the file if it has any other.
A skill inside a plugin may use every setting, `disable-model-invocation` among them.

NAME is a folder of this repository:
- a skill folder (it has SKILL.md): the plugin is that folder under skills/NAME/, plus a .claude-plugin/plugin.json
  written from the name and description in SKILL.md. The folder's own README.md is left out: it is for people.
- a plugin folder (it has .claude-plugin/plugin.json, like global-rules): the plugin is the folder as it is.
session-status has its own build script, because it takes the wrap skill from another folder.

The result is dist/NAME.plugin, a zip archive with .claude-plugin/plugin.json at the top. It is not committed
(dist/ is ignored). Building the same sources twice gives the same file."""
import argparse, hashlib, json, os, re, sys, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
RUNS = (".sh", ".py", ".mjs")
SKIP_DIRS = {"dist", "node_modules", "__pycache__", ".git", ".in_use"}
SKIP_FILES = {".DS_Store", ".gitignore"}


def frontmatter(path):
    """The settings at the top of a SKILL.md, as a dict of plain strings."""
    text = open(path, encoding="utf-8").read()
    m = re.match(r"---\n(.*?)\n---\n", text, re.S)
    if not m:
        sys.exit("Not built. %s does not start with a settings block between --- lines." % path)
    out = {}
    for line in m.group(1).split("\n"):
        k, sep, v = line.partition(":")
        if sep and k.strip() and not line.startswith((" ", "\t", "#")):
            v = v.strip()
            if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
                v = v[1:-1]
            out[k.strip()] = v
    return out


def walk(folder):
    """Every file under folder as (path relative to folder, full path), in a fixed order."""
    found = []
    for root, dirs, names in os.walk(folder):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
        for name in sorted(names):
            if name in SKIP_FILES:
                continue
            full = os.path.join(root, name)
            found.append((os.path.relpath(full, folder).replace(os.sep, "/"), full))
    return found


def main():
    ap = argparse.ArgumentParser(description="Build one skill of this repository as a plugin file.")
    ap.add_argument("name", help="a folder of this repository, such as todo-agents")
    ap.add_argument("--out", help="where to write the file (default: dist/NAME.plugin)")
    a = ap.parse_args()
    name = a.name.strip("/")
    folder = os.path.join(HERE, name)
    out = a.out or os.path.join(HERE, "dist", name + ".plugin")
    skill_md = os.path.join(folder, "SKILL.md")
    manifest_path = os.path.join(folder, ".claude-plugin", "plugin.json")

    if os.path.isfile(os.path.join(folder, "build.py")):
        sys.exit("Not built. %s has a build script of its own: run python3 %s/build.py." % (name, name))

    files = []  # (name inside the archive, bytes)
    if os.path.isfile(manifest_path):
        manifest = json.load(open(manifest_path, encoding="utf-8"))
        if manifest.get("name") != name:
            sys.exit("Not built. %s names the plugin %r, not %r." % (manifest_path, manifest.get("name"), name))
        files = [(rel, open(full, "rb").read()) for rel, full in walk(folder)]
    elif os.path.isfile(skill_md):
        fm = frontmatter(skill_md)
        if fm.get("name") != name:
            sys.exit("Not built. %s names the skill %r, not %r." % (skill_md, fm.get("name"), name))
        if not fm.get("description"):
            sys.exit("Not built. %s has no description." % skill_md)
        manifest = {"name": name, "description": fm["description"]}
        files = [(".claude-plugin/plugin.json", (json.dumps(manifest, indent=2, ensure_ascii=False) + "\n").encode("utf-8"))]
        files += [("skills/%s/%s" % (name, rel), open(full, "rb").read())
                  for rel, full in walk(folder) if rel != "README.md"]
    else:
        sys.exit("Not built. %s has neither SKILL.md nor .claude-plugin/plugin.json." % folder)

    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for rel, data in sorted(files):
            info = zipfile.ZipInfo(rel, date_time=(1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = (0o755 if rel.endswith(RUNS) else 0o644) << 16
            z.writestr(info, data)
    digest = hashlib.sha256(open(out, "rb").read()).hexdigest()
    print("built=%s" % os.path.abspath(out))
    print("plugin=%s files=%d bytes=%d sha256=%s" % (name, len(files), os.path.getsize(out), digest))
    for rel, _ in sorted(files):
        print("  " + rel)


if __name__ == "__main__":
    main()
