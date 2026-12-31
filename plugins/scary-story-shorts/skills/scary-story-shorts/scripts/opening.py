"""opening.py : draws the start of the video at phone size, check/opening.jpg, and warns about a dark or flat first frame.
Run it after tools/build.sh. The checker cannot tell a face from a back: LOOK at the picture and answer the questions it prints."""
import json,subprocess,os,glob,shutil
from PIL import Image,ImageDraw,ImageStat
S=json.load(open('shots.json'))['shots'];D='check/open';shutil.rmtree(D,ignore_errors=True);os.makedirs(D)
at=[0,.25,.5,1,1.5,2,3];jobs=[]
for n,t in enumerate(at):
    i=max((k for k,s in enumerate(S) if s['t']<=t+1e-6),default=0);s=S[i]
    if t<s['end']:jobs.append((t,n,i+1,(t-s['t'])/(s['end']-s['t'])))
P=[(t,n,subprocess.Popen(['node','tools/render.mjs','still',f'{D}/{n}',str(i),f'{f:.6f}','360','640'])) for t,n,i,f in jobs[:4]]
if any(p.wait() for _,_,p in P):raise SystemExit('could not draw the opening')
Q=[(t,n,subprocess.Popen(['node','tools/render.mjs','still',f'{D}/{n}',str(i),f'{f:.6f}','360','640'])) for t,n,i,f in jobs[4:]]
if any(p.wait() for _,_,p in Q):raise SystemExit('could not draw the opening')
im=[(t,Image.open(glob.glob(f'{D}/{n}/*.jpg')[0]).convert('RGB')) for t,n,_,_ in jobs]
sheet=Image.new('RGB',(270*len(im),480))
for n,(t,m) in enumerate(im):
    m=m.resize((270,480));ImageDraw.Draw(m).text((6,5),f'{t:g} s',fill='#0f0');sheet.paste(m,(270*n,0))
sheet.save('check/opening.jpg',quality=90)
g=im[0][1].convert('L').crop((36,64,324,450));st=ImageStat.Stat(g);print(f'first frame: brightness {st.mean[0]:.0f}, contrast {st.stddev[0]:.0f}')
if st.mean[0]<35:print('FIX first frame is very dark for a phone')
if st.stddev[0]<25:print('FIX first frame is flat: nothing stands out')
print('Look at check/opening.jpg. At 0 s, with no sound: 1. Is the monster, danger or strange thing already there? 2. Is a face (not a back) towards us, and big? 3. Has something moved by 0.5 s? Any "no": change shot 1.')
