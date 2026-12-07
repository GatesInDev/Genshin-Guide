#!/usr/bin/env bash
set -euo pipefail

# Build a public-only app. The normal Next dev server still owns admin and API routes.
root=$(pwd)
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
tar --exclude=app/admin --exclude=app/api -cf - app components lib public package.json tsconfig.json next.config.ts | tar -xf - -C "$stage"
ln -s "$root/node_modules" "$stage/node_modules"
if [[ -f .env.local ]]; then cp .env.local "$stage/"; fi
export PAGES_EXPORT=1
(cd "$stage" && "$root/node_modules/.bin/next" build --webpack)
node --env-file-if-exists=.env.local scripts/check-pages.mjs "$stage/out"
mkdir -p out
rsync -a --delete "$stage/out/" out/
