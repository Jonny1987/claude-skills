#!/usr/bin/env bash
# AN EXAMPLE, for a project whose database is a local Supabase started with `supabase start`.
# To use it, copy it to test-data.sh beside this file. For any other database, write a
# test-data.sh that takes the same two commands (save FILE, restore FILE); references/test-copy.md
# says what it has to do. A site that keeps nothing on a server doesn't need one.
#
# Saves the local test database's data, and puts it back exactly as it was.
#
# A before-and-after pair is only honest if both pictures start from the same data. Steps that
# join, cancel, post, approve or send anything change the data for whichever side runs second,
# so save the data once it is set up and restore it before each side:
#
#   .claude/skills/change-record/scripts/test-data.sh save    /path/outside/the/repo/people.sql
#   .claude/skills/change-record/scripts/test-data.sh restore /path/outside/the/repo/people.sql
#
# shoot-pair.mjs runs the restore for you before each side:  --reset ".../test-data.sh restore FILE"
#
# It covers accounts (the auth schema) and everything in the public schema. It only ever talks to
# the local Supabase started with `supabase start` (through its Docker container), never to the
# hosted development or production project.
set -euo pipefail

action="${1:-}"
file="${2:-}"
if [[ "$action" != "save" && "$action" != "restore" ]] || [[ -z "$file" ]]; then
  echo "usage: test-data.sh save|restore FILE" >&2
  exit 2
fi

container="$(docker ps --format '{{.Names}}' 2>/dev/null | grep -m1 '^supabase_db_' || true)"
if [[ -z "$container" ]]; then
  echo "test-data: the local Supabase database isn't running. Start it with: npx supabase start" >&2
  exit 1
fi
# supabase_admin may switch triggers off while the data goes back in; the postgres user may not.
run=(docker exec -i "$container" env PGPASSWORD=postgres)

if [[ "$action" == "save" ]]; then
  "${run[@]}" pg_dump -U supabase_admin -d postgres --data-only \
    --schema=public --schema=auth --exclude-table=auth.schema_migrations >"$file"
  echo "Saved the test data to $file"
else
  [[ -f "$file" ]] || { echo "test-data: there is no file $file" >&2; exit 1; }
  {
    cat <<'SQL'
\set ON_ERROR_STOP on
begin;
set local session_replication_role = replica;
do $$
declare names text;
begin
  select string_agg(format('%I.%I', schemaname, tablename), ', ') into names
  from pg_tables
  where schemaname in ('public', 'auth') and (schemaname, tablename) <> ('auth', 'schema_migrations');
  execute 'truncate ' || names || ' cascade';
end $$;
SQL
    # The saved file resets a few settings for its own session; that must not end our transaction.
    cat "$file"
    echo "commit;"
  } | "${run[@]}" psql -U supabase_admin -d postgres -q -v ON_ERROR_STOP=1 >/dev/null
fi
