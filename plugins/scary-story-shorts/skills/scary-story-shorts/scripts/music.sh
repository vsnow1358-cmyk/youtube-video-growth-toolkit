#!/bin/bash
# music.sh : make scary.wav (violins) as long as this story. Run inside the project, after words.py.
set -e; command -v fluidsynth >/dev/null && ls /usr/share/sounds/sf2/FluidR3_GM.sf2 >/dev/null 2>&1 || { apt-get update -q >/dev/null 2>&1 || true; apt-get install -y -q fluidsynth fluid-soundfont-gm >/dev/null; }
python3 -c "import scipy" 2>/dev/null || pip install -q scipy
L=$(python3 -c "import json;print(int(json.load(open('words.json'))[-1]['e']+json.load(open('project.json')).get('tail',2.4)+6))"); python3 tools/scary_strings.py $L scary.wav ${1:-4}; echo "scary.wav: $L seconds"
