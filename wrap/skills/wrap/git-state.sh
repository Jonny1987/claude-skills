#!/bin/bash
# For each git repo in or directly under the current directory, print what is not yet where it should be:
# uncommitted files, commits not pushed, and local branches with commits that are not in the target branch.
# Target branch: $WRAP_TARGET if set; `development` for the repos named in $WRAP_DEV_REPOS
# (default "first-repo second-repo"); the remote's default branch for any other repo.
# Usage: git-state.sh [directory]
cd "${1:-.}" || exit 1
dev_repos=" $(echo "${WRAP_DEV_REPOS:-first-repo second-repo}" | tr 'A-Z' 'a-z') "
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
  if [ -z "$target" ]; then
    case "$dev_repos" in *" $name "*) target=development ;; *) target=$default ;; esac
  fi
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
    if git rev-parse -q --verify "refs/remotes/origin/$b" >/dev/null; then
      unpushed=$(git rev-list --count "origin/$b..$b" 2>/dev/null || echo "?")
    else
      unpushed="branch-not-on-remote"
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
