#!/bin/bash
# stills.sh [shots: all | 3 | 5-9] [fractions]   contact sheets in check/ . Use many fractions on one shot to study its motion.
set -e; S=${1:-all}; F=${2:-.12,.5,.88}; rm -rf check/f; mkdir -p check/f
N=$(python3 -c "import json;print(len(json.load(open('shots.json'))['shots']))"); [ "$S" = all ] && S=1-$N; A=${S%-*}; B=${S#*-}
J=$(( $(nproc) < 4 ? $(nproc) : 4 )); seq $A $B | xargs -P$J -I{} node tools/render.mjs still check/f {} $F
python3 -I - "$(echo $F | tr ',' '\n' | wc -l)" <<'P'
import glob,sys,json
from PIL import Image,ImageDraw
n=int(sys.argv[1]);cols=n*max(1,round(9/n));f=sorted(glob.glob('check/f/*.jpg'));per=cols*3
for p in range(-(-len(f)//per)):
    g=f[p*per:(p+1)*per];s=Image.new('RGB',(cols*216,-(-len(g)//cols)*384))
    for i,x in enumerate(g):
        m=Image.open(x).resize((216,384));ImageDraw.Draw(m).text((4,3),x[8:-4],fill='#0f0');s.paste(m,(i%cols*216,i//cols*384))
    s.save(f'check/sheet{p+1}.jpg',quality=88);print(f'check/sheet{p+1}.jpg')
P
