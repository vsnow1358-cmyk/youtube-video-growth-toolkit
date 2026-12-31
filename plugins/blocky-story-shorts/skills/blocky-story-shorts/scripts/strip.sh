#!/bin/bash
# strip.sh <shot number> [moments]  : one picture of a whole shot, left to right -> check/strip<shot>.jpg
N=${2:-36}; F=$(python3 -c "print(','.join(f'{(i+.5)/$N:.3f}' for i in range($N)))"); rm -rf check/strip$1; node tools/render.mjs still check/strip$1 $1 $F 270 480 && montage check/strip$1/*.jpg -tile 12x -geometry 160x284+1+1 check/strip$1.jpg && echo check/strip$1.jpg
