// fight_check.mjs : plays every fight shot at 15 checks a second and lists what a viewer would call messy. Run after tools/build.sh
import {createRequire} from 'module';import fs from 'fs';
const rq=createRequire(import.meta.url);let pw;for(const f of[()=>rq('playwright'),()=>createRequire('/opt/node22/lib/node_modules/')('playwright')])try{pw??=f()}catch{}
const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-gl=angle']}),p=await b.newPage();p.on('pageerror',e=>console.error('PAGE ERROR',e.message));
const C=JSON.parse(fs.readFileSync('project.json'));await p.setContent('<body></body>');await p.evaluate(([t,f])=>{window.TAIL=t;window.FPS=f},[C.tail??.35,C.fps]);await p.addScriptTag({path:'bundle.js'});const I=await p.evaluate(()=>window.init(45,80));
let bad=0,n=0;const say=(i,m)=>{bad++;console.log(`FIX  shot ${i+1} ("${I.shots[i].phrase}") ${m}`)};
const only=process.argv[2]?+process.argv[2]-1:null;
for(let i=0;i<I.shots.length;i++){if(only!=null&&i!=only)continue;const s=I.shots[i],R=[];
 const get=t=>p.evaluate(t=>{window.frame(t);const f=window.FIGHT;return f?.report?f.report():null},t);
 const r0=await get(s.t+.001);if(!r0)continue;n++;for(let t=s.t+.001;t<s.end-.01;t+=1/15)R.push(await get(t));
 for(const[k,h]of r0.hits.entries()){if(h.t>s.end-s.t-.12){say(i,`hit at ${h.t.toFixed(2)}s lands as the shot ends (${(s.end-s.t).toFixed(2)}s). Move it 0.2s or more before the cut`);continue}const r=await get(s.t+h.t+.045);if(!r)continue;const d=r.hits[k].d;if(d>.45)say(i,`hit at ${h.t.toFixed(2)}s (${h.type}) misses by ${d.toFixed(1)}. Move the fighters: blades meet best 4 to 5.5 apart, fists 2.4 to 3.2, kicks 2.6 to 3.4 (now ${r.gap.toFixed(1)})`)}
 const near=R.filter(r=>r.gap<(r0.hits.some(h=>h.type=='fist'||h.type=='foot')?1.75:2.05));if(near.length>2)say(i,`bodies overlap around ${near[0].t.toFixed(2)}s (${near[0].gap.toFixed(1)} apart). Keep 2.3 or more, or pass each other on different z`);
 const wide=R.filter(r=>['duel','low','high'].includes(r.kind)),out=wide.filter(r=>r.pts.some(q=>q.some(([x,y])=>Math.abs(x)>.97||Math.abs(y)>.98)));if(out.length>2)say(i,`a fighter leaves the picture around ${out[0].t.toFixed(2)}s. Raise the camera's room or zoom`);
 const small=wide.filter(r=>r.pts.every(([h,f])=>Math.hypot(h[0]-f[0],(h[1]-f[1]))<.42));if(small.length>8)say(i,`fighters are small around ${small[0].t.toFixed(2)}s. Bring them closer or raise yaw`);
 let run=0,best=0;for(const r of R){run=r.busy<.25?run+1:0;best=Math.max(best,run)}const L=s.end-s.t,hs=r0.hits.length;if(L>3.6&&best/15<.35)say(i,`never rests. Hold one pose for 0.6s or more, or follow it with a held close-up`);
 if(L<.9&&hs)say(i,`is only ${L.toFixed(1)}s long. Join it with the next one: one shot should hold 2 or more moves`);
 const T=r0.hits.map(h=>h.t);T.slice(1).forEach((t,k)=>{if(t-T[k]<.22)say(i,`hits at ${T[k].toFixed(2)}s and ${t.toFixed(2)}s are too close. Leave 0.3s or more`)});
 let c=0;for(let k=1;k<R.length;k++)if(R[k].cam!=R[k-1].cam)c++;console.log(`shot ${i+1}: ${L.toFixed(1)}s, ${hs} hits, ${c} camera changes, longest hold ${(best/15).toFixed(1)}s`)}
console.log(n?bad?`${bad} thing(s) to fix`:`ok  ${n} fight shot(s) clean`:'no fight shots found');await b.close();
