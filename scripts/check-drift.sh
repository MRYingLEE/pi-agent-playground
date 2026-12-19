#!/usr/bin/env bash
# Warn when the pinned SHAs are behind their forks or upstream. Never fails the
# build. Prints GitHub ::warning:: lines, which CI shows as annotations.
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
# shellcheck source=../integration.lock
. ./integration.lock
# shellcheck source=../site/integration.lock
. ./site/integration.lock

warn() { echo "::warning::$*"; }

# check_fork <lock-name> <fork-repo> <pinned-sha> <upstream-repo>
check_fork() {
  local name="$1" fork="$2" pinned="$3" upstream="$4"
  local fork_head upstream_main status
  fork_head="$(git ls-remote "https://github.com/${fork}.git" refs/heads/xeus-x-integration 2>/dev/null | cut -f1)"
  if [[ -z "$fork_head" ]]; then
    warn "$name: could not read xeus-x-integration of ${fork}"
    return
  fi
  if [[ "$fork_head" != "$pinned" ]]; then
    warn "$name: ${pinned} is not the head of xeus-x-integration of ${fork} (${fork_head})"
  fi
  upstream_main="$(git ls-remote "https://github.com/${upstream}.git" refs/heads/main 2>/dev/null | cut -f1)"
  if [[ -z "$upstream_main" ]]; then
    warn "$name: could not read main of ${upstream}"
    return
  fi
  status="$(curl -fsSL "https://api.github.com/repos/${fork}/compare/${upstream_main}...${fork_head}" \
    | python3 -c 'import json,sys; print(json.load(sys.stdin).get("status",""))' 2>/dev/null)"
  case "$status" in
    ahead|identical) ;;
    *) warn "$name: xeus-x-integration is not based on the ${upstream} main head ${upstream_main} (compare status: ${status:-unknown})" ;;
  esac
}

check_fork JUPYTER_AI_LITE_REF "$JUPYTER_AI_LITE_REPO" "$JUPYTER_AI_LITE_REF" jupyterlab/jupyter-ai-lite
check_fork JUPYTER_AI_PI_LITE_REF "$JUPYTER_AI_PI_LITE_REPO" "$JUPYTER_AI_PI_LITE_REF" jupyter-ai-contrib/jupyter-ai-pi-lite

exit 0
