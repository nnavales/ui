#!/usr/bin/env bash
set -euo pipefail

usage() {
  echo "Usage: ./bump.sh <patch|minor|major|x.y.z>"
  echo "Bumps version, builds, pushes git+tags, and publishes to npm."
}

BUMP="${1:-}"

if [[ -z "$BUMP" ]]; then
  usage
  exit 1
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Working tree is not clean. Commit or stash changes first." >&2
  exit 1
fi

npm run build
npm version "$BUMP"
git push origin master --follow-tags
npm publish --access public
