# add_motion_blur.py <core.js> : gives an older project's core.js motion blur and start({end}). Safe to run twice; stops if the file was changed by hand.
import sys
f=sys.argv[1];s=open(f).read()
if 'st.mb' not in s:
    a="up?.(lt,u);for(const f of st.ticks)f(lt,u);st._cam(lt,u);const m=st.mood;R.toneMappingExposure=m.exp;R.render(st.scene,st.cam);"
    assert s.count(a)==1
    s=s.replace(a,"st.mb=1;window.FIGHT=null;const pose=(x,sub=0)=>{st.sub=sub;const v=clamp(x/(s.end-s.t));up?.(x,v);for(const f of st.ticks)f(x,v);st._cam(x,v)};pose(lt);const m=st.mood;R.toneMappingExposure=m.exp;R.render(st.scene,st.cam);let SRC=R.domElement;\n // real motion blur: a fight (or any shot) sets st.mb = exposures and st.shutter = part of a frame they cover\n if(st.mb>1){const n=st.mb,sh=(st.shutter??.5)/(window.FPS??30);acc??=Object.assign(document.createElement('canvas'),{width:W,height:H});const ag=acc.getContext('2d');ag.globalAlpha=1;ag.drawImage(R.domElement,0,0);for(let k=1;k<n;k++){pose(Math.max(0,lt-sh*k/(n-1)),k);R.render(st.scene,st.cam);ag.globalAlpha=1/(k+1);ag.drawImage(R.domElement,0,0)}SRC=acc}")
    s=s.replace("cur=-1,live=null,END=0,bloom;","cur=-1,live=null,END=0,bloom,acc;")
    i=s.index("let SRC=");s=s[:i]+s[i:].replace("g2.drawImage(R.domElement,-W/2,-H/2)","g2.drawImage(SRC,-W/2,-H/2)").replace("g2.filter=f;g2.drawImage(R.domElement,0,0)","g2.filter=f;g2.drawImage(SRC,0,0)")
    if s.count('export function start(){')==1 and s.count('END=typeof lt.phrase')==1:s=s.replace('export function start(){','export function start(opt={}){').replace('END=typeof lt.phrase','END=opt.end?opt.end:typeof lt.phrase')
    open(f,'w').write(s);print('core.js: motion blur added')
