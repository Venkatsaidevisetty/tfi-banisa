#!/usr/bin/env bash
# Builds the site and publishes dist/ to the gh-pages branch, which GitHub Pages serves.
set -euo pipefail
cd "$(dirname "$0")/.."
npm test
npm run build
touch dist/.nojekyll
remote=$(git remote get-url origin)
source_commit=$(git rev-parse --short HEAD)
work=$(mktemp -d)
git clone -q --depth 1 --branch gh-pages "$remote" "$work" 2>/dev/null || { git init -q -b gh-pages "$work"; git -C "$work" remote add origin "$remote"; }
find "$work" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -a dist/. "$work"/
git -C "$work" add -A
git -C "$work" diff --cached --quiet || git -C "$work" commit -qm "Deploy $source_commit"
git -C "$work" push -q origin gh-pages
rm -rf "$work"
