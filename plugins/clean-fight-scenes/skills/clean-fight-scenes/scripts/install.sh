#!/bin/bash
# install.sh <blocky-story-shorts project> : add or update the fight engine. Story, characters and sets are left alone.
set -e; S=$(cd "$(dirname "$0")/.." && pwd); P=$1; [ -f "$P/src/core.js" ] || { echo "$P is not a blocky-story-shorts project"; exit 1; }
[ -f "$P/src/fight.js" ] && ! cmp -s "$P/src/fight.js" "$S/assets/project/src/fight.js" && cp "$P/src/fight.js" "$P/src/fight.old.js"
python3 "$S/scripts/add_motion_blur.py" "$P/src/core.js"; cp "$S/assets/project/src/fight.js" "$P/src/"; mkdir -p "$P/tools"
cp "$S"/scripts/{render.mjs,fight_check.mjs,jump_check.mjs,motion_check.py,frame_check.py,strip.sh} "$P/tools/"; for f in hero cine env lan; do [ -f "$P/src/$f.js" ] || cp "$S/assets/project/src/$f.js" "$P/src/"; done; chmod +x "$P"/tools/*.sh; echo "fight engine ready in $P"
