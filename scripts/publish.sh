#!/bin/sh
set -eu
cd "$(git rev-parse --show-toplevel)"
test "$(git branch --show-current)" = main
test -z "$(git status --porcelain)"
node --test
git fetch origin
test "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)"
tree=$(git ls-tree HEAD -- index.html ui.js detector.js icon.svg preview.png sitemap.xml LICENSE | git mktree)
set --
if git show-ref --verify --quiet refs/remotes/origin/gh-pages; then
  set -- -p refs/remotes/origin/gh-pages
fi
commit=$(git commit-tree "$tree" "$@" -m "Publish site from $(git rev-parse --short HEAD)")
git push origin "$commit:refs/heads/gh-pages"
