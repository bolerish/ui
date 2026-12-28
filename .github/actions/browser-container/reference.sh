#!/usr/bin/env bash
# Prints the reference of the small browser image, or of the Microsoft image with `microsoft`. The tag
# names the pinned Playwright version and the Dockerfile, so a change to either never matches an image
# that was built for something else.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
cd "$here/../../.."
version=$(node -p 'require("./docs/package.json").devDependencies["@playwright/test"]')
if [ "${1:-}" = microsoft ]; then
  echo "mcr.microsoft.com/playwright:v$version-noble"
else
  echo "ghcr.io/bolerish/ui-browsers:v$version-$(sha256sum "$here/Dockerfile" | cut -c1-12)"
fi
