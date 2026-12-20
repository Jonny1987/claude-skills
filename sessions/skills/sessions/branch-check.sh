#!/bin/bash
# Is a branch merged into its target? Prints how many commits it has that the target lacks.
# Usage: branch-check.sh owner/repo branch [target]
# Target when not given: `development` for the repos named in $WRAP_DEV_REPOS (default "first-repo second-repo"),
# the repo's default branch for any other repo.
repo=$1; branch=$2; target=$3
[ -n "$repo" ] && [ -n "$branch" ] || { echo "usage: branch-check.sh owner/repo branch [target]"; exit 1; }
name=$(basename "$repo" | tr 'A-Z' 'a-z')
dev_repos=" $(echo "${WRAP_DEV_REPOS:-first-repo second-repo}" | tr 'A-Z' 'a-z') "
if [ -z "$target" ]; then
  case "$dev_repos" in *" $name "*) target=development ;; esac
fi
if [ -z "$target" ]; then
  target=$(gh api "repos/$repo" --jq .default_branch 2>/dev/null) || target=""
  [ -n "$target" ] || target=$(git ls-remote --symref "https://github.com/$repo" HEAD 2>/dev/null | sed -n 's#^ref: refs/heads/\(.*\)\tHEAD#\1#p')
fi
[ -n "$target" ] || { echo "$repo $branch: unknown (could not read the repo: attach it to this session with add_repo, read access, and run again)"; exit 0; }
if [ "$branch" = "$target" ]; then echo "$repo $branch: is the target branch, nothing to merge"; exit 0; fi
res=$(gh api "repos/$repo/compare/$target...$branch" --jq '"\(.ahead_by) \(.behind_by)"' 2>/dev/null) || res=""
if [ -z "$res" ]; then
  # Public repo that is not attached: count with a throwaway bare fetch.
  tmp=$(mktemp -d)
  if git -C "$tmp" init -q --bare && git -C "$tmp" fetch -q --filter=blob:none "https://github.com/$repo" "refs/heads/$target:refs/heads/t" "refs/heads/$branch:refs/heads/b" 2>/dev/null; then
    res="$(git -C "$tmp" rev-list --count t..b) $(git -C "$tmp" rev-list --count b..t)"
  fi
  rm -rf "$tmp"
fi
if [ -z "$res" ]; then
  if git ls-remote --exit-code --heads "https://github.com/$repo" "$target" >/dev/null 2>&1 && ! git ls-remote --exit-code --heads "https://github.com/$repo" "$branch" >/dev/null 2>&1; then
    echo "$repo $branch: branch is not on GitHub (deleted after a merge, or never pushed)"
  else
    echo "$repo $branch: unknown (could not compare with $target: attach the repo with add_repo, read access, and run again)"
  fi
  exit 0
fi
set -- $res
if [ "$1" = 0 ]; then echo "$repo $branch: merged (0 commits missing from $target)"
else echo "$repo $branch: NOT merged ($1 commit(s) not in $target, $2 behind it)"; fi
