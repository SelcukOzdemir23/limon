#!/usr/bin/env bash
# Builds the site and publishes it to the gh-pages branch (no GitHub Actions).
# Each publish is a new commit on gh-pages; history is never rewritten.
# SITE_BASE is the repository name as a path, for example /mihenk/.
set -euo pipefail
site=$(cd "$(dirname "$0")" && pwd)
repo=$(dirname "$site")
cd "$site"
: "${SITE_BASE:=/mihenk/}"
export SITE_BASE
npm ci --no-audit --no-fund
npx astro build
touch dist/.nojekyll
out=$(mktemp -d)
trap 'git -C "$repo" worktree remove --force "$out"' EXIT
if git -C "$repo" fetch -q origin gh-pages 2>/dev/null; then
  git -C "$repo" worktree add -q "$out" FETCH_HEAD
  git -C "$out" checkout -q -B gh-pages
else
  git -C "$repo" worktree add -q --detach "$out"
  git -C "$out" checkout -q --orphan gh-pages
fi
git -C "$out" rm -rfq . 2>/dev/null || true
cp -r "$site/dist/." "$out/"
git -C "$out" add -A
git -C "$out" commit -qm "site: $(git -C "$repo" rev-parse --short HEAD)" || { echo "No changes."; exit 0; }
git -C "$out" push origin gh-pages
