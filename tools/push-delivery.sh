#!/usr/bin/env bash
# Fills an EMPTY delivery repository with what participants need: main, solutions and the start tags.
# GitHub's "Use this template" copies files only (one fresh commit), so the catch-up tags would be missing.
#
#   gh repo create <org>/<name> --private        # or create the empty repository in the browser
#   tools/push-delivery.sh git@github.com:<org>/<name>.git
set -euo pipefail

url=${1:?usage: tools/push-delivery.sh <git url of the empty delivery repository>}

# Only the two-digit tags (start/02 … start/12): older local tags stay behind.
git push "$url" main solutions $(git tag -l 'start/[0-9][0-9]' | sed 's|^|refs/tags/|')
