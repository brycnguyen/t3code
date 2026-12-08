#!/bin/zsh
set -eu
cd -- "$(dirname -- "$0")"
if whence -p vp >/dev/null 2>&1; then
  local_vp="$(whence -p vp)"
else
  local_vp="$PWD/../.tools/package/vp"
fi
if [[ ! -x "$local_vp" ]]; then
  print -u2 "Install Vite+ first; see LOCAL-PRIVACY.md."
  exit 1
fi
export T3CODE_HOME="$HOME/.t3-local"
export DO_NOT_TRACK=1
export T3CODE_TELEMETRY_ENABLED=false
export T3CODE_OTEL_SDK_DISABLED=true
export OTEL_SDK_DISABLED=true
unset ELECTRON_RUN_AS_NODE
exec "$local_vp" env exec --node 26.14.0 -- "$local_vp" run start:desktop
