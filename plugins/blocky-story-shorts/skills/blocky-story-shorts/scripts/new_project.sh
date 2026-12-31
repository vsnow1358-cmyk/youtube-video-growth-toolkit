#!/bin/bash
# new_project.sh <folder>  : copy the template, install three.js + esbuild, copy the scripts next to it
set -e; here=$(cd "$(dirname "$0")/.." && pwd); [ -e "$1" ] && { echo "$1 already exists; pick a new folder"; exit 1; }
mkdir -p "$1"; cp -r "$here/assets/project/." "$1/"; cp -r "$here/scripts" "$1/tools"; chmod +x "$1"/tools/*.sh; cd "$1"; npm install --silent --no-audit --no-fund
command -v ffmpeg >/dev/null || echo "WARNING: ffmpeg is missing"; python3 -c "import numpy" 2>/dev/null || pip install -q numpy
python3 -c "import PIL" 2>/dev/null || pip install -q pillow; python3 tools/words.py estimate; echo "ready: $PWD"
