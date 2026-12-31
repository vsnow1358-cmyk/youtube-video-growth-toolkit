#!/usr/bin/env python3
"""frame_check.py [video.mp4] : finds single-frame jumps, very dark shots and frozen shots inside every shot (cuts are ignored).
Works for all stories; run on the preview. A spike on a knock, flash or face swap you planned is fine."""
import json,subprocess,sys,numpy as np
f=sys.argv[1] if len(sys.argv)>1 else 'preview.mp4';F=json.load(open('project.json'))['fps']
b=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=90:160,format=gray','-f','rawvideo','-'],capture_output=True,check=True).stdout
a=np.frombuffer(b,np.uint8).reshape(-1,160,90).astype(np.float32);d=np.abs(np.diff(a[:,:105],axis=0)).mean((1,2));n=0   # captions left out
for i,s in enumerate(json.load(open('shots.json'))['shots']):
    p=int(np.ceil(s['t']*F))+2;x=d[p:int(s['end']*F)-3]
    if len(x)<6:continue
    med=float(np.median(x));k=int(x.argmax());L=float(a[p:p+len(x)].mean());o=[]
    if x[k]>max(6,med*5):o.append(f"jump at +{(k+2)/F:.2f}s")
    if L<14:o.append(f'very dark ({L:.0f} of 255)')
    if med<.12:o.append('almost frozen')
    if o:n+=1;print(f"shot {i+1} \"{s['phrase']}\": "+', '.join(o))
print(f'{n} shot(s) to look at')
