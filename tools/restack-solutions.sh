#!/usr/bin/env bash
# Puts the solution commits back on top of `main` and moves the start tags. Run it after every change to `main`.
# Afterwards `solutions` is `main` plus one commit per exercise (`solution: <id> <title>`), in exercise order,
# and `start/NN` is the state before the NN exercises (the trainer's catch-up points).
#
#   tools/restack-solutions.sh
#   git push --force-with-lease origin solutions && git push --force origin $(git tag -l 'start/[0-9][0-9]')
#
# A conflict stops the rebase: fix it, `git rebase --continue`, then run this script again.
set -euo pipefail

git rebase main solutions

prev_commit=main prev_id=00 count=0
for commit in $(git rev-list --reverse main..solutions); do
  subject=$(git log -1 --format=%s "$commit")
  id=$(sed -n 's/^solution: \([0-9][0-9][a-z]\{0,1\}\) .*/\1/p' <<<"$subject")
  [ -n "$id" ] || { echo "Not a solution commit: $subject" >&2; exit 1; }
  [[ "$id" > "$prev_id" || $count -eq 0 ]] || { echo "Out of order: $id comes after $prev_id" >&2; exit 1; }
  group=${id:0:2}
  # The first commit of a group: the commit before it is that group's start. 00 and 01 start on main.
  if [ "$group" != "${prev_id:0:2}" ] && [ "$group" \> "01" ]; then
    git tag -f "start/$group" "$prev_commit" >/dev/null
  fi
  prev_commit=$commit prev_id=$id count=$((count + 1))
done

echo "solutions: main + $count solution commits. Start tags: $(git tag -l 'start/[0-9][0-9]' | tr '\n' ' ')"
git switch -q main
