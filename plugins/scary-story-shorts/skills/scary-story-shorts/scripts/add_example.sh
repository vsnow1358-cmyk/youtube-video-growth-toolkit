#!/bin/bash
# add_example.sh <project folder> : put the finished story "Four Knocks" into a NEW project, to look at (silent: no voices inside)
set -e; S=$(cd "$(dirname "$0")/.." && pwd); [ -f "$1/src/set.js" ] || { echo "make a project first with new_project.sh"; exit 1; }
E=$S/assets/examples/four-knocks; cp $E/story.js "$1/src/story.js"; cp $E/{words.json,project.json,script.txt} "$1/"; cd "$1"; tools/build.sh | tail -3
