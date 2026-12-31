#!/bin/bash
# make_video.sh [preview]  : draw every frame, add captions and sound. preview = half size, much faster.
# Safe to re-run after an interruption: finished pieces are kept until the story changes.
set -e; [ -f bundle.js ] && [ -f shots.json ] || { echo "run tools/build.sh first"; exit 1; }
python3 tools/captions.py; python3 tools/soundtrack.py; H=$(cat bundle.js project.json | md5sum | cut -c1-8)
cp project.json /tmp/pj.$$; trap 'cp /tmp/pj.$$ project.json; rm -f /tmp/pj.$$' EXIT
OUT=out; [ "$1" = preview ] && { OUT=preview; python3 - <<'P'
import json;p=json.load(open('project.json'));p['width']//=2;p['height']//=2;json.dump(p,open('project.json','w'),indent=1)
P
}
D=render/$OUT-$H; mkdir -p $D
python3 - > $D/jobs <<'P'
import json,math
I=json.load(open('shots.json'));p=json.load(open('project.json'));F=p['fps'];N=math.ceil(I['end']*F-1e-6)
n=max(1,min(24,N//90));c=[0]
for i in range(1,n):                       # cut pieces on shot starts so no shot is set up twice
    k=math.ceil(min((s['t'] for s in I['shots']),key=lambda t:abs(t*F-N*i/n))*F-1e-6)
    if abs(k-N*i/n)>60:k=round(N*i/n)      # long take: cut inside it so every processor stays busy
    if k>c[-1]:c.append(k)
c.append(N)
for i,(a,b) in enumerate(zip(c,c[1:])):print(a,b,f'{i:02d}')
P
J=$(( $(nproc) < 4 ? $(nproc) : 4 )); time xargs -P$J -L1 sh -c '[ -f '$D'/$2.ok ] || { node tools/render.mjs video $0 $1 '$D'/$2.mp4 && touch '$D'/$2.ok; }' < $D/jobs
awk '{print "file '"'"'"$3".mp4'"'"'"}' $D/jobs > $D/list.txt
[ "$OUT" = preview ] && python3 tools/captions.py
A="loudnorm=I=-14:TP=-1.5:LRA=7,aresample=44100"
ffmpeg -v error -y -f concat -safe 0 -i $D/list.txt -i mix.wav -vf ass=captions.ass -af "$A" -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest $OUT.mp4
if [ "$OUT" = out ]; then ffmpeg -v error -y -i out.mp4 -vf scale=720:-2 -c:v libx264 -preset fast -crf 25 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart out_small.mp4; fi
cp /tmp/pj.$$ project.json; python3 tools/captions.py >/dev/null; python3 tools/check.py $OUT.mp4
