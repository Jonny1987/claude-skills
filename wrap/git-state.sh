#!/bin/bash
# For each git repo in or directly under the current directory, print what is not yet where it should be:
# uncommitted files, commits not pushed, and local branches with commits that are not in the target branch.
# Target branch of a repo, first that applies: $WRAP_TARGET if set (it then applies to every repo found);
# the branch $WRAP_TARGETS gives for that repo; the remote's default branch.
# WRAP_TARGETS holds pairs separated by spaces, each owner/name=branch or name=branch,
# for example WRAP_TARGETS="acme/my-app=development other-repo=staging".
# Usage: git-state.sh [directory]
cd "${1:-.}" || exit 1
target_for() {   # $1 owner/name, $2 short name, both in lower case; prints the branch WRAP_TARGETS gives, if any
  local raw key
  for raw in ${WRAP_TARGETS:-}; do
    key=$(echo "${raw%%=*}" | tr 'A-Z' 'a-z')
    if [ "$key" = "$1" ] || [ "$key" = "$2" ]; then echo "${raw#*=}"; return; fi
  done
}
repos=()
git rev-parse --show-toplevel >/dev/null 2>&1 && repos+=("$(git rev-parse --show-toplevel)")
for d in */; do [ -e "$d.git" ] && repos+=("$PWD/${d%/}"); done
[ ${#repos[@]} -gt 0 ] || { echo "repos=none (no git repository here: nothing to merge or push)"; exit 0; }
for r in "${repos[@]}"; do
  cd "$r" || continue
  url=$(git remote get-url origin 2>/dev/null)
  slug=$(echo "$url" | sed -E 's#\.git$##; s#^.*[:/]([^/]+/[^/]+)$#\1#')
  name=$(basename "${slug:-$r}" | tr 'A-Z' 'a-z')
  echo "== repo=${slug:-$r}"
  [ -n "$url" ] || { echo "   remote=none"; continue; }
  git fetch -q origin 2>/dev/null || echo "   fetch=failed (the numbers below use the last fetched state)"
  default=$(git symbolic-ref -q --short refs/remotes/origin/HEAD 2>/dev/null | sed 's#^origin/##')
  [ -n "$default" ] || default=$(git remote show origin 2>/dev/null | sed -n 's/.*HEAD branch: //p')
  target=${WRAP_TARGET:-}
  [ -n "$target" ] || target=$(target_for "$(echo "$slug" | tr 'A-Z' 'a-z')" "$name")
  [ -n "$target" ] || target=$default
  if ! git rev-parse -q --verify "refs/remotes/origin/$target" >/dev/null; then
    git fetch -q origin "$target:refs/remotes/origin/$target" 2>/dev/null
  fi
  if ! git rev-parse -q --verify "refs/remotes/origin/$target" >/dev/null; then
    echo "   target=$target (not found on the remote: ask the user which branch work is merged into)"; continue
  fi
  cur=$(git branch --show-current)
  echo "   current_branch=${cur:-detached} target=$target uncommitted_files=$(git status --porcelain | wc -l | tr -d ' ')"
  [ "$(git rev-parse --is-shallow-repository 2>/dev/null)" = true ] && shallow=yes || shallow=no
  while read -r b; do
    [ "$b" = "$target" ] && [ "$b" != "$cur" ] && continue
    ahead=$(git rev-list --count "origin/$target..$b" 2>/dev/null || echo "?")
    behind=$(git rev-list --count "$b..origin/$target" 2>/dev/null || echo "?")
    # A clone that fetches only some branches (git clone --depth 1, say) has no local ref for a branch that
    # was pushed. So when the ref is missing, ask the remote before saying the branch is not there.
    if ! git rev-parse -q --verify "refs/remotes/origin/$b" >/dev/null; then
      git ls-remote --exit-code --heads origin "refs/heads/$b" >/dev/null 2>&1; on_remote=$?
      [ "$on_remote" = 0 ] && git fetch -q origin "+refs/heads/$b:refs/remotes/origin/$b" 2>/dev/null
    else
      on_remote=0
    fi
    if git rev-parse -q --verify "refs/remotes/origin/$b" >/dev/null; then
      unpushed=$(git rev-list --count "origin/$b..$b" 2>/dev/null || echo "?")
    elif [ "$on_remote" = 2 ]; then   # ls-remote exits 2 when the remote answered and has no such branch
      unpushed="branch-not-on-remote"
    elif [ "$on_remote" = 0 ]; then
      unpushed="unknown(on-the-remote-but-could-not-fetch-it)"
    else
      unpushed="unknown(remote-unreachable)"
    fi
    [ "$b" = "$cur" ] || [ "$ahead" != 0 ] || { [ "$unpushed" != 0 ] && [ "$unpushed" != branch-not-on-remote ]; } || continue
    line="   branch=$b not_in_${target}=$ahead behind_${target}=$behind unpushed=$unpushed"
    # A shallow clone can overcount. For a branch that is fully pushed, ask GitHub for the exact numbers.
    if [ "$shallow" = yes ] && [ "$unpushed" = 0 ] && [ "$b" != "$target" ] && command -v gh >/dev/null; then
      exact=$(gh api "repos/$slug/compare/$target...$b" --jq '"not_in_target=\(.ahead_by) behind=\(.behind_by)"' 2>/dev/null) || exact=""
      [ -n "$exact" ] && line="$line github_says:$exact" || line="$line (shallow clone: counts may be too high)"
    fi
    echo "$line"
  done < <(git for-each-ref --format='%(refname:short)' refs/heads)
done
