// Core: maths, textures, materials, camera, lighting moods, shot list, frame output.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import WORDS from '../words.json';
export {T,mergeGeometries,WORDS};
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t;
export const ease=(a,b,x)=>{x=clamp((x-a)/(b-a||1));return x*x*(3-2*x)};            // smooth 0..1 between a and b
export const snap=(a,b,x)=>{x=clamp((x-a)/(b-a||1));return 1-Math.pow(1-x,4)};        // fast start, soft landing
export const back=(a,b,x)=>{x=clamp((x-a)/(b-a||1));const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)}; // overshoot
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const wob=(t,s=0)=>Math.sin(t*1.3+s)*.5+Math.sin(t*2.1+s*2.3)*.3+Math.sin(t*3.7+s*1.7)*.2;
const memo={};export const once=(k,f)=>memo[k]??(memo[k]=f());

// ---- textures (all procedural, so nothing has to be downloaded)
export function tex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t}
export const css=(c,k=1)=>{const q=new T.Color(c).convertLinearToSRGB();return`rgb(${[q.r,q.g,q.b].map(v=>Math.round(clamp(v*k)*255)).join(',')})`};
function blotch(g,w,h,r,n,a){for(let i=0;i<n;i++){const x=r()*w,y=r()*h,s=w*(.05+r()*.2),q=g.createRadialGradient(x,y,0,x,y,s);const c=r()<.5?'0,0,0':'255,255,255';q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x-s,y-s,2*s,2*s)}}
export const brick=(col=0xb98a55,rep=[4,4],mortar=.45)=>once('b'+col+rep+mortar,()=>tex(512,512,(g,w,h)=>{const r=rng(3);g.fillStyle=css(col,mortar);g.fillRect(0,0,w,h);for(let y=0;y<16;y++)for(let x=-1;x<8;x++){g.fillStyle=css(col,.82+r()*.3);g.fillRect(x*64+(y%2)*32+2,y*32+2,60,28);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x*64+(y%2)*32+2,y*32+2,60,3)}blotch(g,w,h,r,30,.12)},rep));
export const slabs=(col=0xa39a92,rep=[2,4])=>once('s'+col+rep,()=>tex(1024,1024,(g,w,h)=>{const r=rng(8);g.fillStyle=css(col);g.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=-1;x<3;x++){g.fillStyle=css(col,.9+r()*.18);g.fillRect(x*400+(y%2)*190,y*256,400,256)}blotch(g,w,h,r,110,.1);g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=2;for(let i=0;i<60;i++){let x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++)g.lineTo(x+=(r()-.3)*50,y+=(r()-.5)*26);g.stroke()}g.fillStyle='rgba(15,12,18,.85)';for(let y=0;y<4;y++){g.fillRect(0,y*256-2,w,5);for(let x=-1;x<3;x++)g.fillRect(x*400+(y%2)*190-2,y*256,5,256)}},rep));
export const metal=(col=0x5d6672,rep=[1,1])=>once('m'+col+rep,()=>tex(512,512,(g,w,h)=>{const r=rng(5);g.fillStyle=css(col);g.fillRect(0,0,w,h);blotch(g,w,h,r,120,.13);g.lineWidth=1.5;for(let i=0;i<90;i++){g.strokeStyle=`rgba(${r()<.6?'255,255,255':'0,0,0'},.14)`;const x=r()*w,y=r()*h,a=r()*6;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r()*70,y+Math.sin(a)*r()*70);g.stroke()}},rep));
export const planks=(col=0x9a6236,rep=[1,1],n=5)=>once('p'+col+rep+n,()=>tex(512,512,(g,w,h)=>{const r=rng(n*7);for(let i=0;i<n;i++){const y=i*h/n;g.fillStyle=css(col,.82+r()*.3);g.fillRect(0,y,w,h/n);for(let k=0;k<16;k++){g.strokeStyle=`rgba(30,10,0,${.05+r()*.14})`;g.lineWidth=1+r()*3;const q=y+r()*h/n;g.beginPath();g.moveTo(0,q);g.bezierCurveTo(w*.3,q+r()*8-4,w*.6,q+r()*8-4,w,q);g.stroke()}g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,y,w,4)}},rep));
export const ground=(col=0x4f8a3d,rep=[8,8])=>once('g'+col+rep,()=>tex(512,512,(g,w,h)=>{const r=rng(2);g.fillStyle=css(col);g.fillRect(0,0,w,h);for(let i=0;i<6000;i++){g.fillStyle=css(col,.75+r()*.6);g.fillRect(r()*w,r()*h,2,3)}blotch(g,w,h,r,30,.08)},rep));
export const glowTex=()=>once('glow',()=>tex(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.3,'rgba(255,255,255,.4)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}));

// ---- materials and simple shapes. r = roughness, m = metalness, e = glow colour, ei = glow strength
export const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:o.r??.7,metalness:o.m??0,map:o.map??null,emissive:o.e??0,emissiveIntensity:o.ei??1,side:o.two?T.DoubleSide:T.FrontSide,transparent:!!o.a,opacity:o.a??1});
export const flat=(c,o={})=>new T.MeshBasicMaterial({color:c,map:o.map??null,side:T.DoubleSide,transparent:!!o.a,opacity:o.a??1,fog:o.fog??true,toneMapped:o.tone??false});
export const mesh=(g,m,x=0,y=0,z=0,shadow=true)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=shadow;o.position.set(x,y,z);return o};
const asMat=m=>m?.isMaterial||Array.isArray(m)?m:mat(m);
export const box=(w,h,d,m,x,y,z,r=.05)=>mesh(r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.1,h/2.1,d/2.1)):new T.BoxGeometry(w,h,d),asMat(m),x,y,z);
export const cyl=(a,b,h,m,x,y,z,s=20)=>mesh(new T.CylinderGeometry(a,b,h,s),asMat(m),x,y,z);
export const ball=(r,m,x,y,z)=>mesh(new T.SphereGeometry(r,20,14),asMat(m),x,y,z);
export const ring=(R,r,m,x,y,z,arc=Math.PI*2)=>mesh(new T.TorusGeometry(R,r,10,36,arc),asMat(m),x,y,z);
export const group=(...k)=>{const g=new T.Group();k.length&&g.add(...k);return g};
export const glow=(c,s,x=0,y=0,z=0,a=.7)=>{const p=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:c,transparent:true,opacity:a,blending:T.AdditiveBlending,depthWrite:false,fog:false}));p.scale.setScalar(s);p.position.set(x,y,z);return p};
export function label(text,w=4,h=2,o={}){const m=mesh(new T.PlaneGeometry(w,h),flat(0xffffff,{a:1,map:tex(1024,Math.round(1024*h/w),(g,W,H)=>{if(o.bg){g.fillStyle=o.bg;g.fillRect(0,0,W,H)}g.fillStyle=o.color??'#fff';let s=o.size??H*.7;do{g.font=`900 ${s}px "Liberation Sans",Arial,sans-serif`;s*=.94}while(g.measureText(text).width>W*.92);g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H/2)})}));m.castShadow=false;return m}

// ---- moods. bg/fog colour, hemi [sky,ground,power], key [colour,power,pos], rim [colour,power,pos], grade {exp,sat,con,vig}
export const MOODS={
 fire:  {bg:0x120806,fog:[0x2a0f06,40,120],hemi:[0xffe9d2,0x5a4a40,1.0],key:[0xfff0dc,2.1,[5,10,14]],rim:[0xffa04a,1.5,[-4,8,-14]],exp:1.0,sat:.94},
 dark:  {bg:0x0a1228,sky:[0x03060f,0x16264c],fog:[0x101d3c,24,95],hemi:[0xb4c4e6,0x4a5068,1.35],key:[0xe0e6f8,2.3,[5,9,13]],rim:[0x5d88e8,2.2,[-7,8,-9]],exp:1.05,sat:.98},
 day:   {bg:0x6fb1ee,sky:[0x3f8fe0,0xc4e4fa],fog:[0xa8d2f4,70,220],hemi:[0xdcefff,0x86a068,1.5],key:[0xfff0d2,2.7,[9,16,12]],rim:[0xffffff,.6,[-8,8,-8]],exp:.98,sat:1.0},
 dusk:  {bg:0x4a3560,sky:[0x1c2350,0xd98a6a],fog:[0x8a6078,45,170],hemi:[0xe2d2e6,0x75606a,1.35],key:[0xffdcb8,2.1,[-7,9,13]],rim:[0x9a8cff,1.6,[8,8,-10]],exp:1.0,sat:1.0},
 warm:  {bg:0x1a0e07,fog:null,hemi:[0xffeeda,0x75604c,1.25],key:[0xffe6c4,2.1,[5,9,12]],rim:[0xffa860,.9,[-6,6,-6]],exp:1.0,sat:.95},
 sad:   {bg:0x59636f,sky:[0x4a5561,0x9aa5af],fog:[0x7b8691,24,90],hemi:[0xc3cfdb,0x5c6068,1.1],key:[0xd8e2ec,1.5,[5,12,9]],rim:[0xffffff,.4,[-6,6,-6]],exp:.95,sat:.62},
 reveal:{bg:0x01030a,sky:[0x01030a,0x0d2350],fog:[0x07142e,90,420],hemi:[0xa9c0f0,0x343c60,1.5],key:[0xcfdcff,2.8,[-8,14,18]],rim:[0xffe88a,.6,[10,4,-10]],exp:1.1,sat:1.0},
};
const defaults={con:1.02,vig:.38};

// ---- a Stage is one shot's own little world
export class Stage{
 constructor(mood='fire',over={}){const m=this.mood={...defaults,...MOODS[mood],...over};this.scene=new T.Scene();this.scene.background=m.sky&&!over.bg?tex(8,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,css(m.sky[0]));q.addColorStop(1,css(m.sky[1]));g.fillStyle=q;g.fillRect(0,0,w,h)}):new T.Color(m.bg);if(m.env){this.scene.environment=m.env();this.scene.environmentIntensity=m.envI??.6}if(m.fog)this.scene.fog=new T.Fog(...m.fog);
  this.cam=new T.PerspectiveCamera(50,9/16,.1,900);this.ticks=[];this.blur=null;this.flash=0;this.shakeAmt=0;
  this.hemi=new T.HemisphereLight(...m.hemi);const D=(a,sh)=>{const l=new T.DirectionalLight(a[0],a[1]);l.position.set(...a[2]);this.scene.add(l,l.target);if(sh){l.castShadow=true;l.shadow.mapSize.set(2048,2048);const c=l.shadow.camera,R=over.shadow??18;c.left=-R;c.right=R;c.top=R;c.bottom=-R;c.near=.5;c.far=R>30?330:90;l.shadow.bias=-.0006;l.shadow.normalBias=m.film?.09:.04;l.shadow.radius=3}return l};
  this.key=D(m.key,true);this.rim=D(m.rim,false);this.scene.add(this.hemi)}
 add(...o){for(const x of o){this.scene.add(x.g??x);if(x.tick)this.ticks.push(x.tick.bind(x))}return o[0]}
 light(c,p,x,y,z,d=30){const l=new T.PointLight(c,p,d,1.4);l.position.set(x,y,z);this.scene.add(l);return l}
 center(x,z){for(const l of[this.key,this.rim]){l.position.x+=x;l.position.z+=z;l.target.position.set(x,0,z)}}   // move the shadow area
 // camera path: from/to and look/lookTo are [x,y,z]; roll in radians. Always give a from AND a to: a still camera breaks the style.
 path(o){this.p=o;return this}
 kick(t0,a=.35){(this.kicks??=[]).push([t0,a])}           // camera jolt at t0 seconds (hits, slams, landings)
 _cam(t,u){const o=this.p;if(!o)return;const k=o.ease=='snap'?snap(0,1,u):o.ease=='in'?u*u:o.ease=='smooth'?ease(0,1,u):u;
  const a=V(...o.from).lerp(V(...(o.to??o.from)),k),l=V(...o.look).lerp(V(...(o.lookTo??o.look)),k);const h=(o.hand??.05);a.x+=wob(t*1.6,1)*h;a.y+=wob(t*1.9,4)*h;l.x+=wob(t*1.4,7)*h;
  let j=0;for(const[t0,p]of this.kicks??[])if(t>=t0)j+=p*Math.exp(-(t-t0)*9);if(o.run)a.y+=Math.abs(Math.sin(t*Math.PI*4))*.1*o.run;
  if(j>.002){a.x+=Math.sin(t*97)*j;a.y+=Math.cos(t*83)*j}
  this.cam.fov=lerp(o.fov??50,o.fovTo??o.fov??50,k);this.cam.position.copy(a);this.cam.lookAt(l);this.cam.rotateZ(lerp(o.roll??0,o.rollTo??o.roll??0,k)+wob(t,3)*.008);this.cam.updateProjectionMatrix()}
}

// ---- shots are pinned to spoken words, so picture and voice can never drift apart
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
let cursor=0;export const SHOTS=[];
let building=null;
// 'last words +1.5' means 1.5 seconds after those words end: for shots inside a PAUSE
export function when(phrase,from=cursor){if(typeof phrase=='number')return{i:from,t:phrase};const plus=phrase.match(/^(.*\S)\s*\+([\d.]+)$/);if(plus){const f=building?from:SHOTS.at(-1)?.wi??0,h=when(plus[1],f),n=plus[1].split(/\s+/).map(norm).filter(Boolean).length;return{i:h.i,t:WORDS[h.i+n-1].e+ +plus[2],plus:1}}const p=phrase.split(/\s+/).map(norm).filter(Boolean);for(let i=from;i<=WORDS.length-p.length;i++)if(p.every((w,k)=>norm(WORDS[i+k].w)==w))return{i,t:WORDS[i].s};throw new Error('Phrase not found after word '+from+' ('+WORDS[from]?.w+'): "'+phrase+'"')}
// shot('spoken phrase that starts it', stage=>update, {whip:'in'|'out'|'both', lead:.06, sfx:[['hit',.4]]})
export function shot(phrase,build,o={}){const h=when(phrase);if(typeof phrase!='number')cursor=Math.max(cursor,h.i+1);SHOTS.push({phrase,build,o,t:SHOTS.length?Math.max(0,h.t-(o.lead??(h.plus?0:.06))):0,wi:h.i})}
// seconds from the start of the shot now being built until a word is spoken inside it
export const say=phrase=>Math.max(0,when(phrase,building.wi).t-building.t);

let R,out,g2,W,H,cur=-1,live=null,END=0,bloom,acc;
// start({end:seconds}) sets the length yourself, for a silent clip whose shots start at plain numbers
export function start(opt={}){window.init=(w,h)=>{W=w;H=h;R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(w,h,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;out=document.createElement('canvas');out.width=w;out.height=h;g2=out.getContext('2d');bloom=document.createElement('canvas');bloom.width=w>>3;bloom.height=h>>3;
  const lt=SHOTS.at(-1);END=opt.end?opt.end:typeof lt.phrase=='number'?lt.t+1:WORDS.at(-1).e+(window.TAIL??.35);SHOTS.forEach((s,i)=>s.end=SHOTS[i+1]?.t??END);return{end:END,shots:SHOTS.map(s=>({t:s.t,end:s.end,phrase:s.phrase,sfx:s.o.sfx??[],whip:s.o.whip??''}))}};
 window.frame=t=>{draw(t);if(window.DRY)return'';return out.toDataURL('image/jpeg',.94)}}
function open(i){if(i==cur)return;if(live){live.st.scene.traverse(o=>{o.geometry?.dispose();if(o.isReflector)o.dispose();for(const m of[].concat(o.material??[]))m.dispose()});R.renderLists.dispose()}const s=building=SHOTS[i];let st;const make=(mood,over)=>st=new Stage(mood,over);const up=s.build(make,s.end-s.t);live={st,up};cur=i}
function draw(t){let i=SHOTS.findIndex(s=>t<s.end-1e-6);if(i<0)i=SHOTS.length-1;open(i);const s=SHOTS[i],{st,up}=live,lt=Math.max(0,t-s.t),u=clamp(lt/(s.end-s.t));
 st.blur=null;st.flash=0;st.mb=1;window.FIGHT=null;const pose=(x,sub=0)=>{st.sub=sub;const v=clamp(x/(s.end-s.t));up?.(x,v);if(!window.DRY)for(const f of st.ticks)f(x,v);st._cam(x,v)};pose(lt);if(window.DRY){st.scene.updateMatrixWorld(true);return}const m=st.mood;R.toneMappingExposure=m.exp;R.render(st.scene,st.cam);let SRC=R.domElement;
 // real motion blur: a fight (or any shot) sets st.mb = exposures and st.shutter = part of a frame they cover
 if(st.mb>1){const n=st.mb,sh=(st.shutter??.5)/(window.FPS??30);acc??=Object.assign(document.createElement('canvas'),{width:W,height:H});const ag=acc.getContext('2d');ag.globalAlpha=1;ag.drawImage(R.domElement,0,0);for(let k=1;k<n;k++){pose(Math.max(0,lt-sh*k/(n-1)),k);R.render(st.scene,st.cam);ag.globalAlpha=1/(k+1);ag.drawImage(R.domElement,0,0)}SRC=acc}
 g2.globalCompositeOperation='source-over';g2.globalAlpha=1;
 // whip pan: a short streak blur into and/or out of a shot
 const wh=s.o.whip??'';let b=0;if(/in|both/.test(wh))b=Math.max(b,1-lt/.14);if(/out|both/.test(wh))b=Math.max(b,1-(s.end-t)/.14);if(st.blur)b=Math.max(b,st.blur);
 const f=`saturate(${m.sat}) contrast(${m.con})`;
 if(b>.02){const n=14,L=b*W*.55;g2.filter=f;for(let k=0;k<n;k++){const q=k/(n-1)-.5;g2.globalAlpha=1/(k+1);g2.save();g2.translate(W/2+q*L,H/2+q*L*.45);g2.scale(1+b*.75,1+b*.75);g2.drawImage(SRC,-W/2,-H/2);g2.restore()}}
 else{g2.filter=f;g2.drawImage(SRC,0,0)}
 g2.filter='none';g2.globalAlpha=1;const bg=bloom.getContext('2d');bg.globalCompositeOperation='copy';bg.filter=`brightness(.62) contrast(2.2) blur(${W/180}px)`;bg.drawImage(out,0,0,bloom.width,bloom.height);
 if(m.film){bg.globalCompositeOperation='lighter';bg.globalAlpha=.8;bg.filter=`blur(${W/60}px)`;bg.drawImage(bloom,0,0);bg.globalAlpha=1;bg.filter='none'}
 g2.globalCompositeOperation='screen';g2.globalAlpha=m.film?.42:.32;g2.imageSmoothingQuality='high';g2.drawImage(bloom,0,0,W,H);
 g2.globalCompositeOperation='multiply';g2.globalAlpha=1;const q=g2.createRadialGradient(W/2,H*.47,W*.35,W/2,H*.5,H*.62);const v=Math.round(255*(1-m.vig));q.addColorStop(0,'#fff');q.addColorStop(1,`rgb(${v},${v},${v+4})`);g2.fillStyle=q;g2.fillRect(0,0,W,H);
 g2.globalCompositeOperation='source-over';if(st.flash>0){g2.globalAlpha=clamp(st.flash);g2.fillStyle='#fff';g2.fillRect(0,0,W,H);g2.globalAlpha=1}}
