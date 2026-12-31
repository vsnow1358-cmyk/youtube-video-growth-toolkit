#!/usr/bin/env python3
"""motion_check.py video.mp4 [start end] : how restless is the picture, and does it flicker?
Compares frames 1/30 s apart at 90x160 grey, so videos with other frame rates compare fairly.
motion  = average change between frames. Good fights: about 7-14. Above 16 the camera is too close or too busy.
flicker = average change of the whole picture's brightness. Good: under 2. Higher means hits light up the entire scene."""
import subprocess,sys
import numpy as np
f=sys.argv[1];cut=['-ss',sys.argv[2],'-to',sys.argv[3]] if len(sys.argv)>3 else []
b=subprocess.run(['ffmpeg','-v','error',*cut,'-i',f,'-vf','fps=30,scale=90:160,format=gray','-f','rawvideo','-'],capture_output=True,check=True).stdout
a=np.frombuffer(b,np.uint8).reshape(-1,160,90).astype(float)
if len(a)<10:sys.exit('too short to measure')
d=np.abs(np.diff(a,axis=0)).mean((1,2));m=a.mean((1,2));k=d<max(40,d.mean()*4)   # leave cuts out
mo,fl=d[k].mean(),np.abs(np.diff(m))[k].mean()
print(f'{"ok " if mo<=16 else "FIX"} motion {mo:.1f} (7-14 is calm and clear)');print(f'{"ok " if fl<=2 else "FIX"} flicker {fl:.2f} (under 2)');print(f'    brightness {m.mean():.0f}, cuts left out {int((~k).sum())}')
sys.exit(int(mo>16 or fl>2))
