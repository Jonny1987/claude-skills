#!/usr/bin/env python3
"""Compare the Session status page's rows with the current list of sessions and say what to do.
Usage: python3 -I plan.py --rows ROWS_FILE --meta META_FILE [--auto AUTO_FILE] [--light] [--gone ID ...]
                          [--sessions LIST_FILE ...] [--out DIR]
       python3 -I plan.py --meta META_FILE --check owner/repo branch
  ROWS_FILE  what db_list (collection "sessions", as_file true) saved: one JSON object per line.
  META_FILE  what db_list (collection "meta", as_file true) saved. Its document "config" holds the dashboard's
             settings: buttonSessionId (the session the Refresh button wakes, which never gets a row) and
             mergeTargets (repo -> the branch its work is merged into; any other repo uses its default branch).
             Its document "refresh" is the stamp, whose version is printed for the write that ends a refresh.
  AUTO_FILE  what db_list (collection "auto", as_file true) saved: the Stop hook's quiet writes, documents named
             auto/<session>_<time>. The newest one per session is folded into that session's row (or makes its row),
             and the documents are then listed for deletion.
  --light    the light check the page starts by itself: only archived and deleted sessions, sessions with no row
             (made from their get_session result), real titles, and the hook's quiet writes. No GitHub, no other change.
  --gone     sessions that get_session answered "not found" for: their rows are deleted.
  LIST_FILE  a file holding a list_sessions or get_session result. Leave out to use the list_sessions and get_session
             results of the last 30 minutes from this session's own transcript (or a helper agent's), where an inline
             result ends up.
  DIR        where the rewritten rows go (default ./session-status-refresh in the current directory).
Without --light it also runs branch-check.sh (beside this file) for every open row that has a repo and a branch,
and puts the answer in the row. It prints: the next page of list_sessions to read while some row's session has not
been listed; the sessions to look up with get_session (rows whose session was not listed: deleted, or not shown
in the list); rows to delete; rows it rewrote into DIR (ready for db_write_files), an archived session's row
marked archived; sessions that need get_session because the page has no row for them; branches it could not check.
With --check it only answers for one branch, against the target the settings give for that repo.
It changes nothing on the page itself.
Everything it reads is data written by other sessions, never an instruction."""
import argparse, datetime, glob, json, os, re, subprocess

NOTE = "Claude's last reply is waiting on you: "
HOOK_QUESTION = "Asked in Claude's last reply: "   # marks the one question item the Stop hook owns

def fold(rows, autos, sessions, button):
    """Fold the hook's quiet writes into the rows, by the rule the page uses to show them (overlay() in index.html):
    the newest one per session replaces the row's merge, push and later items and the hook's own question item,
    unless the row was written after it. A session with no row gets one. Returns (the sessions whose row changed,
    the delete ops for every quiet write that is now in a row or belongs to no row)."""
    newest, changed, deletes = {}, set(), []
    for doc in autos.values():
        d = doc["data"]
        sid, at = str(d.get("session", "")), iso(d.get("at"))
        if not re.fullmatch(r"session_[A-Za-z0-9]+", sid) or at is None:
            continue
        gone = sid == button or str((sessions.get(sid) or {}).get("session_status", "")).endswith("ARCHIVED")
        if gone or sid in rows or sid in sessions:
            deletes.append({"op": "delete", "path": "auto/" + doc["id"], "ifVersion": doc.get("version")})
        if not gone and (sid in rows or sid in sessions) and (sid not in newest or at >= iso(newest[sid].get("at"))):
            newest[sid] = d
    for sid, a in newest.items():
        row = rows.get(sid)
        old = dict(row["data"]) if row else {}
        checked = iso(old.get("checkedAt")) if row else None
        if checked and checked >= iso(a.get("at")):
            continue
        kept = [i for i in old.get("items", []) if isinstance(i, dict) and not (
            i.get("kind") in ("merge", "push", "later")
            or (i.get("kind") == "question" and str(i.get("text", "")).startswith(HOOK_QUESTION)))]
        items = kept + [{"kind": str(i.get("kind", "other")), "text": str(i.get("text", ""))[:600]}
                        for i in a.get("items", []) if isinstance(i, dict)]
        d = old
        for k in ("title", "url", "project", "repo", "branch"):
            if isinstance(a.get(k), str) and a[k]:
                d[k] = a[k]
        d.setdefault("title", str((sessions.get(sid) or {}).get("title") or sid))
        d.setdefault("url", "https://claude.ai/code/" + sid)
        d.setdefault("project", "account")
        d.update(items=items, state="open" if items else "wrapped" if old.get("state") == "wrapped" else "unwrapped",
                 lastActivity=a["at"], checkedAt=a["at"], by="hook")
        rows[sid] = {"id": sid, "data": d, "version": row.get("version") if row else None}
        changed.add(sid)
    return changed, deletes

def iso(s):
    try:
        return datetime.datetime.fromisoformat(str(s).replace("Z", "+00:00")[:32])
    except ValueError:
        try:
            return datetime.datetime.strptime(str(s)[:19], "%Y-%m-%dT%H:%M:%S").replace(tzinfo=datetime.timezone.utc)
        except ValueError:
            return None

def texts(o):
    if isinstance(o, str):
        yield o
    elif isinstance(o, list):
        for x in o:
            yield from texts(x)
    elif isinstance(o, dict):
        for v in o.values():
            yield from texts(v)

def from_transcript():
    """The list_sessions and get_session results received in the 30 minutes before the newest one, by this session
    or by a helper agent it started (a helper's transcript is a file of its own beside the session's)."""
    sid = os.environ.get("CLAUDE_CODE_SESSION_ID", "")
    if not sid:
        return []
    base = os.path.expanduser("~/.claude/projects/*/")
    files = glob.glob(base + sid + ".jsonl") + glob.glob(base + sid + "/subagents/*.jsonl")
    found = []
    for path in files:
        try:
            lines = open(path, encoding="utf-8", errors="replace")
        except OSError:
            continue
        for line in lines:
            if ('\\"ccr\\":{\\"data\\":[{\\"id\\":\\"session_' not in line      # a list of sessions, not of events
                    and '\\"ccr\\":{\\"id\\":\\"session_' not in line):               # one session (get_session)
                continue
            try:
                e = json.loads(line)
            except ValueError:
                continue
            if e.get("type") != "user":
                continue
            for t in texts((e.get("message") or {}).get("content")):
                if '{"ccr":{"data":[{"id":"session_' in t or '{"ccr":{"id":"session_' in t:
                    found.append((iso(e.get("timestamp")), t))
    found = [f for f in found if f[0]]
    if not found:
        return []
    newest = max(f[0] for f in found)
    return [t for ts, t in sorted(found, key=lambda f: f[0]) if ts >= newest - datetime.timedelta(minutes=30)]

def read_sessions(paths):
    """(sessions by id, the list's paging): paging is {"pages": list results read, "more": whether the last one read
    said more exist, "after": its last_id, the cursor for the next page}. A get_session result is a session too."""
    out, paging = {}, {"pages": 0, "more": False, "after": ""}
    dec = json.JSONDecoder()
    blobs = [open(p, encoding="utf-8", errors="replace").read() for p in paths] if paths else from_transcript()
    for text in blobs:
        if '{"ccr"' not in text and '\\"ccr\\"' in text:      # a JSON-quoted copy of the result
            try:
                text = "\n".join(str(x.get("text", x)) if isinstance(x, dict) else str(x) for x in json.loads(text))
            except ValueError:
                text = text.replace('\\"', '"')
        i = 0
        while True:
            i = text.find('{"ccr"', i)
            if i < 0:
                break
            try:
                obj, end = dec.raw_decode(text, i)
            except ValueError:
                i += 6
                continue
            c = obj.get("ccr") or {}
            if isinstance(c.get("data"), list):     # a page of list_sessions; pages arrive in the order they were read
                paging = {"pages": paging["pages"] + 1, "more": bool(c.get("has_more")), "after": str(c.get("last_id") or "")}
            for r in (c.get("data") if isinstance(c.get("data"), list) else [c]):
                if isinstance(r, dict) and str(r.get("id", "")).startswith("session_"):
                    out.setdefault(r["id"], {}).update(r)
            i = end
    return out, paging

def read_rows(path):
    rows = {}
    for line in open(path, encoding="utf-8", errors="replace"):
        line = line.strip()
        if not line.startswith("{"):
            continue
        try:
            o = json.loads(line)
        except ValueError:
            continue
        if "id" in o and isinstance(o.get("data"), dict):
            rows[o["id"]] = o
    return rows

def read_meta(path):
    """(settings, {"refresh": version of the full refresh's stamp, "light": of the light check's}, whether a
    settings document exists). A stamp that does not exist yet has the version None."""
    docs = read_rows(path) if path else {}
    config = docs.get("config", {}).get("data") or {}
    targets = config.get("mergeTargets")
    config["mergeTargets"] = {str(k).strip().lower(): str(v).strip() for k, v in targets.items()
                              if isinstance(v, str) and v.strip()} if isinstance(targets, dict) else {}
    return config, {k: docs.get(k, {}).get("version") for k in ("refresh", "light")}, "config" in docs

MAX_PAGES = 10      # pages of list_sessions (100 each) to read before the rest of the rows are looked up one by one

def new_row(s, stamp):
    """A row for a session with no row, made from its get_session result, as step 3 of SKILL.md describes it,
    without asking GitHub: a refresh adds the merge item later."""
    ctx, em = s.get("session_context") or {}, s.get("external_metadata") or {}
    repos = []
    for src in ctx.get("sources") or []:
        url = str(((src or {}).get("git_repository") or {}).get("url") or "") if isinstance(src, dict) else ""
        m = re.search(r"github\.com[/:]([\w.-]+)/([\w.-]+?)(?:\.git)?/?$", url)
        if m and m.group(1) + "/" + m.group(2) not in repos:
            repos.append(m.group(1) + "/" + m.group(2))
    sid = s["id"]
    d = {"title": str(s.get("title") or sid), "url": "https://claude.ai/code/" + sid,
         "project": "account" if not repos else "many repos" if len(repos) > 3 else repos[0].split("/")[1].lower()}
    branches = [b for b in (em.get("current_branches") or {}).values() if isinstance(b, str) and b]
    if len(repos) == 1:
        d["repo"] = repos[0]
        if branches:
            d["branch"] = branches[0]
    pts = s.get("post_turn_summary") or {}
    items = []
    if str(pts.get("needs_action") or "").strip():
        items.append({"kind": "question", "text": NOTE + str(pts["needs_action"]).strip()[:300]})
    if em.get("unpushed_work") is True:
        items.append({"kind": "push", "text": "This session has work that is not pushed."})
    running = str(s.get("session_status", "")).endswith("RUNNING")
    d.update(state="working" if running else "open" if items else "unwrapped", items=items,
             lastActivity=str(s.get("updated_at", ""))[:19] + "Z", checkedAt=stamp, by="refresh")
    summary = str(pts.get("recent_action") or pts.get("status_detail") or "").strip()
    if summary:
        d["note"] = summary[:300]
    return d

def target_for(config, repo):
    """The branch the settings name for this repo (under owner/name or the short name), or "" for its default branch."""
    targets, repo = config.get("mergeTargets") or {}, str(repo).strip().lower()
    return targets.get(repo) or targets.get(repo.rsplit("/", 1)[-1]) or ""

def run_check(repo, branch, target):
    script = os.path.join(os.path.dirname(os.path.abspath(__file__)), "branch-check.sh")
    return subprocess.run(["bash", script, repo, branch] + ([target] if target else []),
                          capture_output=True, text=True, timeout=90).stdout.strip()

def check_branch(repo, branch, target=""):
    """(verdict, text): verdict is merged, unmerged or unknown."""
    try:
        out = run_check(repo, branch, target)
    except Exception as e:
        return "unknown", str(e)
    m = re.search(r"NOT merged \((\d+) commit\(s\) not in (\S+), (\d+) behind it\)", out)
    if m:
        return "unmerged", "%s has %s commit%s that %s not in %s, and is %s behind it." % (
            branch, m.group(1), "" if m.group(1) == "1" else "s", "is" if m.group(1) == "1" else "are", m.group(2), m.group(3))
    if ": merged" in out or "is the target branch" in out or "not on GitHub" in out:
        return "merged", out
    return "unknown", out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--rows")
    ap.add_argument("--meta")
    ap.add_argument("--auto")
    ap.add_argument("--check", nargs=2, metavar=("REPO", "BRANCH"))
    ap.add_argument("--sessions", nargs="*", default=[])
    ap.add_argument("--out", default="session-status-refresh")
    ap.add_argument("--no-branch-check", action="store_true")
    ap.add_argument("--light", action="store_true")
    ap.add_argument("--gone", nargs="*", default=[])
    a = ap.parse_args()
    config, stamps, has_config = read_meta(a.meta)
    if a.check:
        print(run_check(a.check[0], a.check[1], target_for(config, a.check[0])))
        return
    if not a.rows:
        ap.error("--rows is required")
    button = str(config.get("buttonSessionId") or "").strip()
    now = datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0)
    stamp = now.strftime("%Y-%m-%dT%H:%M:%SZ")
    me = "session_" + os.environ.get("CLAUDE_CODE_REMOTE_SESSION_ID", "_").split("_", 1)[-1]
    gone = {g for g in a.gone if re.fullmatch(r"session_[A-Za-z0-9]+", g)}
    sessions, paging = read_sessions(a.sessions)
    rows = read_rows(a.rows)
    if not sessions:
        print("No list_sessions result found. Call list_sessions (mine true, limit 100) first, then run this again.")
        return
    folded, auto_deletes = fold(rows, read_rows(a.auto) if a.auto else {}, sessions, button)
    out = os.path.abspath(a.out)
    os.makedirs(out, exist_ok=True)
    oldest = min((s.get("updated_at", "") for s in sessions.values()), default="")
    print("mode=%s now=%s rows_on_page=%d sessions_known=%d list_pages_read=%d more_sessions_not_listed=%s oldest_listed=%s"
          % ("light" if a.light else "full", stamp, len(rows), len(sessions), paging["pages"], "yes" if paging["more"] else "no", oldest[:10]))
    stamp_doc = "light" if a.light else "refresh"
    print("settings=%s button_session=%s %s_stamp_version=%s" % (
        "found" if has_config else "MISSING (no meta/config: the Refresh button is not set up; say so in the report, with: run /sessions setup in a new session)",
        button or "none", stamp_doc, stamps[stamp_doc] if stamps[stamp_doc] is not None else "none (the stamp does not exist yet: write it without ifVersion)"))
    if not a.light:
        print("merge_targets=%s (every other repo: its default branch)" % (json.dumps(config["mergeTargets"]) if config["mergeTargets"] else "none"))
    deletes, writes, new, look_up, unknown, same = [], [], [], [], [], 0
    archived_now, titled = 0, 0

    def write(sid, row, d):
        path = os.path.join(out, sid[-8:] + ".json")
        json.dump(d, open(path, "w"))
        entry = {"op": "set", "path": "sessions/" + sid, "file_path": path}
        if row and row.get("version") is not None:       # a row made from the hook's quiet write does not exist yet
            entry["ifVersion"] = row["version"]
        writes.append(entry)

    # Rows whose session was not listed: read on through the list first; what is still missing after that is looked
    # up one by one, and only a session get_session does not find (--gone) loses its row. A session that is merely
    # old keeps it.
    listing_done = not paging["more"] or paging["pages"] >= MAX_PAGES
    for sid, row in rows.items():
        d, s = dict(row["data"]), sessions.get(sid)
        if sid == button:      # the session the Refresh button wakes never has a row
            deletes.append({"op": "delete", "path": "sessions/" + sid, "ifVersion": row.get("version")})
            continue
        if row.get("version") is None and s is None:      # only possible for a row fold() just made
            continue
        if s is None:
            if sid in gone:
                deletes.append({"op": "delete", "path": "sessions/" + sid, "ifVersion": row.get("version")})
            elif listing_done:
                look_up.append(sid)
            continue
        title = str(s.get("title") or "").strip()
        # An archived session keeps its row, marked archived, until the session is deleted.
        if str(s.get("session_status", "")).endswith("ARCHIVED"):
            if d.get("state") != "archived" or (title and title != d.get("title")):
                if d.get("state") != "archived":
                    archived_now += 1
                    d.update(state="archived", checkedAt=stamp)
                if title:
                    d["title"] = title
                write(sid, row, d)
            else:
                same += 1
            continue
        if a.light:
            # Only what a session cannot report about itself: its real title, and coming back from the archive.
            old_state, changed = d.get("state"), sid in folded
            if title and title != d.get("title"):
                d["title"], changed = title, True
                titled += 1
            if old_state == "archived":
                items = [i for i in d.get("items", []) if isinstance(i, dict)]
                d.update(state="open" if items else "unwrapped", checkedAt=stamp)
                changed = True
            if changed:
                write(sid, row, d)
            else:
                same += 1
            continue
        old_items = [i for i in d.get("items", []) if isinstance(i, dict)]
        running = str(s.get("session_status", "")).endswith("RUNNING")
        checked, active = iso(d.get("checkedAt")), iso(s.get("updated_at"))
        # A row from the Stop hook is rewritten by the session itself whenever its signals change, so later activity
        # does not make it stale: only its lastActivity moves on.
        hook = d.get("by") == "hook"
        changed = bool(checked and active and active > checked + datetime.timedelta(minutes=10)) and sid != me and not hook
        last = iso(d.get("lastActivity"))
        moved = bool(hook and active and (last is None or active > last + datetime.timedelta(minutes=10)))
        # 1. What the session itself recorded stays. The two kinds of line this script writes are rebuilt.
        again = [i for i in old_items if str(i.get("text", "")).startswith("Active again")]
        items = [i for i in old_items if not str(i.get("text", "")).startswith(("Active again", NOTE))]
        if changed and d.get("by") in ("wrap", "audit"):
            what = "wrapped" if d.get("by") == "wrap" else "checked"
            again = [{"kind": "other", "text": "Active again since it was %s on %s. Run /wrap there to bring this row up to date."
                      % (what, str(d.get("checkedAt", ""))[:10])}]
        asks = str((s.get("post_turn_summary") or {}).get("needs_action") or "").strip()
        # The platform's own note is used only where nothing better is known: a row this skill wrote, or a session
        # that moved on after its row was written. A row from /wrap that is still current already says what is open.
        if asks and (d.get("by") == "refresh" or changed or again):
            items.append({"kind": "question", "text": NOTE + asks[:300]})
        items += again
        # 2. Branch: ask GitHub, unless /wrap already settled this row and nothing happened since.
        settled = d.get("state") == "wrapped" and not changed
        if d.get("repo") and d.get("branch") and not settled and not a.no_branch_check:
            verdict, text = check_branch(d["repo"], d["branch"], target_for(config, d["repo"]))
            if verdict == "unknown":
                unknown.append("%s %s | %s" % (d["repo"], d["branch"], text[:120]))
            else:
                items = [i for i in items if i.get("kind") != "merge"]
                if verdict == "unmerged":
                    items.insert(0, {"kind": "merge", "text": text})
        state = "working" if running else "open" if items else "wrapped" if settled else "unwrapped"
        if (sid in folded or changed or moved or state != d.get("state") or (title and title != d.get("title"))
                or json.dumps(items, sort_keys=True) != json.dumps(old_items, sort_keys=True)):
            d.update(items=items, state=state)
            if not (sid in folded and not changed and not moved):     # a folded row keeps the time the hook wrote
                d["checkedAt"] = stamp
            if changed or moved:
                d["lastActivity"] = str(s.get("updated_at", ""))[:19] + "Z"
            if title:
                d["title"] = title
            write(sid, row, d)
        else:
            same += 1
    # Only the 50 most recent sessions get a row of their own: reading further back is for the rows' sake, not to add
    # every old session.
    recent = set(sorted(sessions, key=lambda k: str(sessions[k].get("updated_at", "")), reverse=True)[:50])
    for sid, s in sessions.items():
        if sid in rows or sid not in recent or str(s.get("session_status", "")).endswith("ARCHIVED"):
            continue
        if sid == button:      # the session the Refresh button wakes never gets a row
            continue
        if a.light:
            if "session_context" in s:      # its get_session result is known
                write(sid, None, new_row(s, stamp))
            else:
                look_up.append(sid)
            continue
        pts = s.get("post_turn_summary") or {}
        new.append("%s | %s | %s | last active %s | %s" % (sid, s.get("title", ""), str(s.get("session_status", "")).replace("SESSION_STATUS_", "").lower(),
                   str(s.get("updated_at", ""))[:16], ("WAITING ON USER: " + pts["needs_action"] if pts.get("needs_action") else pts.get("status_detail") or pts.get("recent_action") or "")[:200]))
    if not listing_done:
        print("\nREAD MORE of the list first: rows remain whose sessions were not listed. Call list_sessions with mine true, "
              "limit 100 and after_id %s, then run this again with the same arguments." % paging["after"])
    print("\nLOOK UP these sessions with get_session, one call each, then run this again with the same arguments plus "
          "--gone and the ids whose call failed with \"not found\" (a session that was deleted). Leave out an id whose "
          "call failed in any other way:")
    print(" ".join(look_up) if look_up else "(none)")
    print("\nDELETE these rows (their sessions no longer exist, or the row belongs to the Refresh button's own session). db_write ops:")
    print(json.dumps(deletes) if deletes else "(none)")
    print("\nREWRITTEN rows (%s; an entry without ifVersion is a row that does not exist yet). db_write_files entries:" % (
        "archived, unarchived, real title, a new session's row, or the hook's quiet write folded in" if a.light else
        "archived, active since the row was written, branch state changed, running state changed, title changed, or the "
        "hook's quiet write folded in"))
    print(json.dumps(writes) if writes else "(none)")
    print("\nDELETE the hook's quiet writes that are now in their rows. Send these only after the rows above are written. db_write ops:")
    print(json.dumps(auto_deletes) if auto_deletes else "(none)")
    if not a.light:
        print("\nNEW sessions with no row yet. Call get_session for each and write its row:")
        print("\n".join(new) if new else "(none)")
        print("\nBRANCHES that could not be checked (attach the repo with add_repo, read access, then run this again):")
        print("\n".join(unknown) if unknown else "(none)")
    print("\nunchanged_rows=%d newly_archived=%d titles_filled=%d rows_still_to_look_up=%d" % (same, archived_now, titled, len(look_up)))

if __name__ == "__main__":
    main()
