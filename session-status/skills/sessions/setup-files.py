#!/usr/bin/env python3
"""Prepare the files that /sessions setup sends, in a folder inside the working directory.
Usage: python3 -I setup-files.py [--title TITLE] [--slug SLUG] [--skill-list FILE] [--out DIR]
  TITLE  the page's title. Leave out for "Session status". Another title is for trying a second copy.
  SLUG   the page's slug, which the light check's message names. Without it that message is not written.
  FILE   what db_list (collection "skill", as_file true) saved for a page that already exists, so that
         only the files that changed are sent, each with the version it replaces.
  DIR    where the files go (default ./session-status-setup in the current directory).
It writes into DIR:
  index.html             a copy of the page, to publish
  task-message.txt       the message for the Refresh task, taken from refresh-task-prompt.md
  light-task-message.txt the message for the light check's task, taken from light-check-task-prompt.md
  skill-md.json, plan-py.json, branch-check-sh.json, light-check-md.json
                         the refresh files and the light check's steps as documents {name, text, sha256} for the page's "skill" collection
and prints their paths, the page's checksum, the tasks' names and the db_write_files entries.
It changes nothing outside DIR."""
import argparse, hashlib, json, os, re, sys

DEFAULT_TITLE = "Session status"
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))          # the plugin's folder: <plugin>/skills/sessions/this file
SKILL_FILES = {"skill-md": "SKILL.md", "plan-py": "plan.py", "branch-check-sh": "branch-check.sh",
               "light-check-md": "light-check.md"}

def find(name):
    for d in (ROOT, HERE):
        p = os.path.join(d, name)
        if os.path.isfile(p):
            return p
    sys.exit("not found: %s (looked in %s and %s). The plugin is incomplete: build and save it again." % (name, ROOT, HERE))

def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()

def sha(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()

def stored(path):
    """id -> (sha256 recorded with the stored text, version), from a saved db_list of the "skill" collection."""
    out = {}
    if not path:
        return out
    for line in open(path, encoding="utf-8", errors="replace"):
        try:
            o = json.loads(line)
        except ValueError:
            continue
        d = o.get("data") if isinstance(o, dict) else None
        if isinstance(d, dict) and "id" in o:
            ok = isinstance(d.get("text"), str) and sha(d["text"]) == d.get("sha256")
            out[o["id"]] = (d.get("sha256") if ok else None, o.get("version"), d.get("name"))
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--title", default=DEFAULT_TITLE)
    ap.add_argument("--slug", default="")
    ap.add_argument("--skill-list")
    ap.add_argument("--out", default="session-status-setup")
    a = ap.parse_args()
    title = " ".join(a.title.split())
    if not title or re.search(r'["\\`$]', title) or len(title) > 80:
        sys.exit('The title must be 1 to 80 characters without " \\ ` or $.')
    if a.slug and not re.fullmatch(r"[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}", a.slug):
        sys.exit("--slug must be the page's slug (a UUID), not its link.")
    out = os.path.abspath(a.out)
    os.makedirs(out, exist_ok=True)

    page = read(find("index.html"))
    page_file = os.path.join(out, "index.html")
    with open(page_file, "w", encoding="utf-8") as f:
        f.write(page)

    files = {}
    for source, target in (("refresh-task-prompt.md", "task-message.txt"), ("light-check-task-prompt.md", "light-task-message.txt")):
        m = re.search(r"^````text\n(.*?)\n````\s*$", read(find(source)), re.S | re.M)
        if not m:
            sys.exit("%s holds no message between ````text and ````." % source)
        message = m.group(1)
        if title != DEFAULT_TITLE:
            message = message.replace(DEFAULT_TITLE, title)
        if "PAGE_SLUG" in message:
            if not a.slug:
                continue
            message = message.replace("PAGE_SLUG", a.slug)
        files[target] = (os.path.join(out, target), len(message))
        with open(files[target][0], "w", encoding="utf-8") as f:
            f.write(message)

    have, entries, same = stored(a.skill_list), [], []
    for doc_id, name in SKILL_FILES.items():
        text = read(os.path.join(HERE, name))
        digest = sha(text)
        old = have.get(doc_id)
        if old and old[0] == digest and old[2] == name:
            same.append(name)
            continue
        path = os.path.join(out, doc_id + ".json")
        with open(path, "w", encoding="utf-8") as f:
            json.dump({"name": name, "text": text, "sha256": digest}, f)
        entry = {"op": "set", "path": "skill/" + doc_id, "file_path": path}
        if old and old[1] is not None:
            entry["ifVersion"] = old[1]
        entries.append(entry)

    print("title=%s" % title)
    print("page_file=%s" % page_file)
    print("page_sha256=%s" % sha(page))
    print("task_name=%s: Refresh button" % title)
    print("task_message_file=%s (%d characters)" % files["task-message.txt"])
    print("light_task_name=%s: Light check" % title)
    if "light-task-message.txt" in files:
        print("light_task_message_file=%s (%d characters)" % files["light-task-message.txt"])
    else:
        print("light_task_message_file=(not written: run this again with --slug once the page exists)")
    print("\nSKILL FILES to store in the page's \"skill\" collection. db_write_files entries:")
    print(json.dumps(entries) if entries else "(none)")
    print("already_stored_and_unchanged=%s" % (", ".join(same) if same else "none"))
    extra = sorted(set(have) - set(SKILL_FILES))
    if extra:
        print("other_documents_in_the_collection=%s (left as they are; nothing reads them)" % ", ".join(extra))

if __name__ == "__main__":
    main()
