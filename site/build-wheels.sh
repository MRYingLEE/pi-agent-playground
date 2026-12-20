#!/usr/bin/env bash
# Build Python wheels from one pinned commit of a Jupyter AI fork, with
# upstream's own build commands (SOLUTION_DESIGN.md §9, P3).
#
# Usage: site/build-wheels.sh <repo-url> <sha> <outdir> <pkg-subdir>...
#   repo-url    GitHub https URL of the repository to build from
#   sha         full commit SHA to build; the lock files hold this value
#   outdir      where the wheels are written (created if missing, never cleared)
#   pkg-subdir  package directories, relative to the repository root
#
# Source: if JUPYTER_SRC_DIR is set, that local checkout is used (for
# development). Its HEAD is compared with <sha> and a mismatch only warns.
# Otherwise <sha> is fetched shallowly into $BUILD_ROOT/<repo-name>-<sha> and
# checked out detached; any other HEAD is an error.
#
# BUILD_ROOT is a fixed absolute path, /tmp/jupyter-ai-build, and does not
# depend on the repository that runs this script. webpack bakes the absolute
# source path into module IDs, so the labextension remoteEntry.<hash>.js name
# depends on where the source is. One fixed path gives the same build in every
# consumer (pi-agent-playground and ai-agent-playground, locally and in CI).
# JUPYTER_SRC_DIR or JUPYTER_BUILD_ROOT give other paths, and so other hashes.
# Build: `jlpm install` at the repository root, then
# `python -m build <pkg> --outdir <outdir>` for each package.
set -euo pipefail

if [[ $# -lt 4 ]]; then
  echo "usage: $0 <repo-url> <sha> <outdir> <pkg-subdir>..." >&2
  exit 2
fi
REPO_URL="$1"
SHA="$2"
OUTDIR="$3"
shift 3

if [[ ! "$SHA" =~ ^[0-9a-f]{40}$ ]]; then
  echo "ERROR: sha must be a full 40-character commit SHA, got '$SHA'" >&2
  exit 1
fi

BUILD_ROOT="${JUPYTER_BUILD_ROOT:-/tmp/jupyter-ai-build}"
mkdir -p "$OUTDIR"
OUTDIR="$(cd "$OUTDIR" && pwd)"

if [[ -n "${JUPYTER_SRC_DIR:-}" ]]; then
  SRC="$(cd "$JUPYTER_SRC_DIR" && pwd)"
  HEAD_SHA="$(git -C "$SRC" rev-parse HEAD)"
  if [[ "$HEAD_SHA" != "$SHA" ]]; then
    echo "WARNING: $SRC is at $HEAD_SHA, the lock pins $SHA" >&2
  fi
else
  NAME="$(basename "$REPO_URL" .git)"
  SRC="$BUILD_ROOT/$NAME-$SHA"
  if [[ ! -d "$SRC/.git" ]]; then
    rm -rf "$SRC"
    mkdir -p "$SRC"
    git -C "$SRC" init -q
    git -C "$SRC" remote add origin "$REPO_URL"
  fi
  git -C "$SRC" fetch -q --depth 1 origin "$SHA"
  git -C "$SRC" checkout -q -f --detach FETCH_HEAD
  HEAD_SHA="$(git -C "$SRC" rev-parse HEAD)"
  if [[ "$HEAD_SHA" != "$SHA" ]]; then
    echo "ERROR: checked out $HEAD_SHA, expected $SHA" >&2
    exit 1
  fi
fi
echo "source: $SRC at $HEAD_SHA"

(cd "$SRC" && jlpm install)

for pkg in "$@"; do
  python -m build "$SRC/$pkg" --outdir "$OUTDIR"
done
ls -l "$OUTDIR"
