// render.mjs info | still <dir> <shots e.g. 1-5 or all> <fractions .2,.8> [w h] | video <f0> <f1> <out.mp4>     (needs bundle.js)
import {createRequire} from 'module';import fs from 'fs';import {spawn} from 'child_process';
const rq=createRequire(import.meta.url);let pw;for(const f of[()=>rq('playwright'),()=>createRequire('/opt/node22/lib/node_modules/')('playwright')])try{pw??=f()}catch{}
if(!pw){console.error('Playwright not found. npm install playwright, then npx playwright install chromium');process.exit(1)}
const C=JSON.parse(fs.readFileSync('project.json'));const [,,mode,...a]=process.argv;
const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-gl=angle']});const p=await b.newPage();let bad=0;
p.on('pageerror',e=>{bad=1;console.error('PAGE ERROR',e.message)});p.on('console',m=>m.type()=='error'&&console.error('CONSOLE',m.text().slice(0,400)));
await p.setContent('<html><body></body></html>');await p.evaluate(([t,f])=>{window.TAIL=t;window.FPS=f},[C.tail??.35,C.fps]);await p.addScriptTag({path:'bundle.js'});
if(bad){await b.close();process.exit(1)}
const [w,h]=mode=='still'?[+(a[3]??360),+(a[4]??640)]:mode=='info'?[36,64]:[C.width,C.height];const I=await p.evaluate(([w,h])=>window.init(w,h),[w,h]);
const buf=async t=>Buffer.from((await p.evaluate(t=>window.frame(t),t)).slice(23),'base64');
if(mode=='info'){fs.writeFileSync('shots.json',JSON.stringify(I,null,1));const L=I.shots.map(s=>s.end-s.t);console.log(`${I.shots.length} shots, ${I.end.toFixed(1)}s, average shot ${(I.end/I.shots.length).toFixed(2)}s`);I.shots.forEach((s,i)=>{if(L[i]>3||L[i]<.35)console.log(`  shot ${i+1} "${s.phrase}" lasts ${L[i].toFixed(2)}s`)})}
else if(mode=='still'){fs.mkdirSync(a[0],{recursive:true});const[i0,i1]=a[1]=='all'?[1,I.shots.length]:a[1].includes('-')?a[1].split('-').map(Number):[+a[1],+a[1]];for(let i=i0;i<=Math.min(i1,I.shots.length);i++)for(const f of a[2].split(',').map(Number)){const s=I.shots[i-1];fs.writeFileSync(`${a[0]}/${String(i).padStart(3,'0')}_${f.toFixed(2)}.jpg`,await buf(s.t+(s.end-s.t)*f))}}
else{const[f0,f1,o]=[+a[0],+a[1],a[2]];const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',C.fps,'-i','-','-c:v','libx264','-crf','15','-preset','veryfast','-pix_fmt','yuv420p',o],{stdio:['pipe','inherit','inherit']});for(let f=f0;f<f1;f++)if(!ff.stdin.write(await buf(f/C.fps)))await new Promise(r=>ff.stdin.once('drain',r));ff.stdin.end();const code=await new Promise(r=>ff.on('close',r));if(code)bad=1}
await b.close();process.exit(bad);
