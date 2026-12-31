// jump_check.mjs [shot ...] : plays fight shots at the real frame rate and finds single-frame jumps of the camera or a body. Run after tools/build.sh
import {createRequire} from 'module';import fs from 'fs';
const rq=createRequire(import.meta.url);let pw;for(const f of[()=>rq('playwright'),()=>createRequire('/opt/node22/lib/node_modules/')('playwright')])try{pw??=f()}catch{}
const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-gl=angle']}),p=await b.newPage();p.on('pageerror',e=>console.error('PAGE ERROR',e.message));
const C=JSON.parse(fs.readFileSync('project.json'));await p.setContent('<body></body>');await p.evaluate(([t,f])=>{window.TAIL=t;window.FPS=f},[C.tail??.35,C.fps]);await p.addScriptTag({path:'bundle.js'});const I=await p.evaluate(()=>window.init(45,80));await p.evaluate(()=>{window.DRY=true});
let bad=0,n=0;const only=process.argv.slice(2).map(x=>x-1),D=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
for(let i=0;i<I.shots.length;i++){if(only.length&&!only.includes(i))continue;const s=I.shots[i];
 const R=await p.evaluate(([a,b,f])=>{const R=[];for(let k=Math.ceil(a*f);k/f<b-1e-4;k++){window.frame(k/f);const F=window.FIGHT;if(!F?.report)return null;const r=F.report();R.push({t:k/f-a,cam:r.cam,cp:r.cp,cd:r.cd,hp:r.hp})}return R},[s.t+.001,s.end,C.fps]);if(!R)continue;n++;
 const tr={camera:(a,b)=>D(a.cp,b.cp)+6*D(a.cd,b.cd),'fighter a':(a,b)=>D(a.hp[0],b.hp[0]),'fighter b':(a,b)=>D(a.hp[1],b.hp[1])};
 for(const[name,f]of Object.entries(tr)){const d=R.slice(1).map((r,k)=>f(R[k],r));for(let k=1;k<d.length-1;k++){if(name=='camera'&&R[k+1].cam!=R[k].cam)continue;if(process.env.SHOW&&d[k]>.3&&d[k]>1.8*Math.max(d[k-1],d[k+1]))console.log('  ',i+1,name,R[k+1].t.toFixed(2),d[k-1].toFixed(2),d[k].toFixed(2),d[k+1].toFixed(2));if(d[k]>.35&&d[k]>5*Math.max(d[k-1],d[k+1],.01)){bad++;console.log(`FIX  shot ${i+1} ("${s.phrase}") ${name} jumps ${d[k].toFixed(1)} in one frame at ${R[k+1].t.toFixed(2)}s`)}}}}
console.log(bad?`${bad} jump(s)`:`ok  ${n} fight shot(s) without jumps`);await b.close();
