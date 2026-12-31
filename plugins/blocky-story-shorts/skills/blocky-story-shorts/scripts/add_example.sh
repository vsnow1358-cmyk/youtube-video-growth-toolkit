#!/bin/bash
# add_example.sh <project folder> [tower] : put a finished story's shots and word times into a NEW project, to look at (silent: no voices inside)
set -e; S=$(cd "$(dirname "$0")/.." && pwd); [ -f "$1/src/core.js" ] || { echo "make a project first with new_project.sh"; exit 1; }
E=$S/assets/examples/tower; cp $E/story.js "$1/src/story.js"; cp $E/words.json $E/project.json "$1/"; cp $E/script-part4.txt "$1/script.txt"; cd "$1"; tools/build.sh | tail -3
