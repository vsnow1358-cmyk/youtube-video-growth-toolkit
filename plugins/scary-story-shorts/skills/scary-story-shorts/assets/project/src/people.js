// Blocky avatars: 2x2x1 torso, stiff one-piece limbs, barrel head, printed face, glossy chunky hair.
import {T,V,clamp,lerp,ease,rng,wob,tex,css,mat,mesh,box,cyl,ball,ring,group,mergeGeometries,once} from './core.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const HR=.62,HH=1.22;
// ---- clothes. Everything is painted on canvas, like a printed toy.
const folds=(g,w,h,s=1)=>{const r=rng(s*9+1);for(let i=0;i<9;i++){const x=r()*w,y=r()*h;const q=g.createLinearGradient(x-22,0,x+22,8);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.5,r()<.6?'rgba(0,0,0,.08)':'rgba(255,255,255,.08)');q.addColorStop(1,'rgba(0,0,0,0)');g.save();g.translate(x,y);g.rotate(r()-.5);g.translate(-x,-y);g.fillStyle=q;g.fillRect(x-22,y-60,44,120);g.restore()}const v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,'rgba(255,255,255,.07)');v.addColorStop(1,'rgba(0,0,0,.2)');g.fillStyle=v;g.fillRect(0,0,w,h)};
const TOP={
 plain(g,w,h,o){},
 stripes(g,w,h,o){g.fillStyle=css(o.c2??0x111111);const n=o.n??8;for(let i=0;i<n;i++)g.fillRect(0,(i+.5)*h/n,w,h/n*.5)},
 puffer(g,w,h,o,side){for(let i=0;i<6;i++){const y=i*h/6,q=g.createLinearGradient(0,y,0,y+h/6);q.addColorStop(0,'rgba(0,0,0,.3)');q.addColorStop(.25,'rgba(255,255,255,.2)');q.addColorStop(1,'rgba(0,0,0,.08)');g.fillStyle=q;g.fillRect(0,y,w,h/6)}if(side=='front'){g.fillStyle='rgba(0,0,0,.45)';g.fillRect(w/2-3,0,6,h)}},
 jacket(g,w,h,o,side){if(side!='front')return;g.fillStyle=css(o.c2??0x17151a);g.beginPath();g.moveTo(w*.3,0);g.lineTo(w*.7,0);g.lineTo(w*.58,h);g.lineTo(w*.42,h);g.fill();g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=5;g.stroke();g.strokeRect(w*.08,h*.62,w*.22,h*.05);g.strokeRect(w*.7,h*.62,w*.22,h*.05);g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.moveTo(w*.3,0);g.lineTo(w*.18,h*.12);g.lineTo(w*.36,h*.3);g.fill();g.beginPath();g.moveTo(w*.7,0);g.lineTo(w*.82,h*.12);g.lineTo(w*.64,h*.3);g.fill()},
 varsity(g,w,h,o,side){if(side=='front'){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(w/2-2,0,4,h);g.fillStyle='#fff';for(let i=0;i<5;i++){g.beginPath();g.arc(w/2,h*(.12+i*.18),6,0,7);g.fill()}for(const q of[.2,.72])g.fillRect(w*q,h*.6,w*.05,h*.16)}g.fillStyle='#fff';g.fillRect(0,h*.88,w,h*.03);g.fillRect(0,h*.94,w,h*.03)},
 knit(g,w,h,o){g.lineWidth=5;for(let x=0;x<w;x+=22)for(let y=-10;y<h;y+=16){g.strokeStyle='rgba(0,0,0,.2)';g.beginPath();g.moveTo(x,y);g.lineTo(x+11,y+10);g.lineTo(x+22,y);g.stroke()}},
 hoodie(g,w,h,o,side){if(side!='front')return;g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.moveTo(w*.28,h*.62);g.lineTo(w*.72,h*.62);g.lineTo(w*.84,h*.9);g.lineTo(w*.16,h*.9);g.fill();g.fillStyle='#fff';for(const q of[.42,.56])g.fillRect(w*q,0,6,h*.3)},
 armor(g,w,h,o,side){g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=6;for(let i=1;i<4;i++){g.beginPath();g.moveTo(0,h*i/4);g.quadraticCurveTo(w/2,h*i/4+22,w,h*i/4);g.stroke()}g.fillStyle=css(o.c2??0xd9a63a);for(let i=0;i<4;i++)for(const q of[.08,.92]){g.beginPath();g.arc(w*q,h*(i+.5)/4,8,0,7);g.fill()}},
 apron(g,w,h,o,side){if(side!='front')return;g.fillStyle=css(o.c2??0xf0e6d0);g.fillRect(w*.2,h*.18,w*.6,h);g.fillRect(w*.26,0,w*.07,h*.2);g.fillRect(w*.67,0,w*.07,h*.2);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(w*.32,h*.55,w*.36,h*.22)},
};
const paint=(o,side,arm)=>{const c=arm&&o.sleeve!=null?o.sleeve:o.top;return tex(256,256,(g,w,h)=>{g.fillStyle=css(c);g.fillRect(0,0,w,h);const k=o.fit??'plain';(TOP[k]??TOP.plain)(g,w,h,arm?{...o,n:(o.n??8)}:o,side);folds(g,w,h,side.length);if(arm){g.fillStyle=css(o.skin);g.fillRect(0,h*(o.short?.45:.86),w,h);if(k=='varsity'){g.fillStyle=css(o.top);g.fillRect(0,h*.78,w,h*.03);g.fillRect(0,h*.83,w,h*.03)}g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,h*(o.short?.45:.86)-2,w,4)}})};
const legTex=(o,side)=>tex(256,256,(g,w,h)=>{g.fillStyle=css(o.legs);g.fillRect(0,0,w,h);if(o.denim){const r=rng(4);for(let i=0;i<2600;i++){g.fillStyle=`rgba(255,255,255,${r()*.13})`;g.fillRect(r()*w,r()*h,2,5)}if(side!='front'){g.fillStyle='#c79a35';g.fillRect(w/2-2,0,4,h*.86)}}folds(g,w,h,3);g.fillStyle=css(o.shoes);g.fillRect(0,h*.88,w,h);if(side=='front'){g.beginPath();g.ellipse(w/2,h*.9,w*.42,h*.07,0,0,7);g.fill()}g.fillStyle='rgba(0,0,0,.4)';g.fillRect(0,h*.875,w,3)});
// ---- hair: each style is just numbers. front/side/back = strand length, spike = upward tufts, sweep = sideways flow
export const HAIR={
 messy:{front:.2,side:.46,back:.66,spike:7,sweep:.4,flare:.2,n:11,w:.34},
 swept:{front:.22,side:.42,back:.64,spike:2,sweep:.95,flare:.13,n:11,w:.36},
 bowl:{front:.24,side:.5,back:.66,spike:0,sweep:.1,flare:.1,n:13,w:.33},
 short:{front:.1,side:.26,back:.48,spike:4,sweep:.35,flare:.08,n:12,w:.32},
 spiky:{front:.18,side:.36,back:.5,spike:15,sweep:.2,flare:.26,n:11,w:.32},
 long:{front:.2,side:1.4,back:1.8,spike:0,sweep:.12,flare:.12,n:13,w:.36},
 bob:{front:.22,side:.9,back:.95,spike:0,sweep:.08,flare:.16,n:12,w:.36},
 bun:{front:.1,side:.3,back:.46,spike:0,sweep:.6,flare:.08,n:12,w:.33,bun:1},
 pigtails:{front:.22,side:.36,back:.52,spike:0,sweep:.15,flare:.09,n:12,w:.33,tails:1},
 curly:{curl:1},afro:{curl:1.45},bald:null};
function strand(P,w,f=.5){const g=new T.CylinderGeometry(1,1,1,6,6),p=g.attributes.position,c=new T.QuadraticBezierCurve3(...P),q=V();for(let i=0;i<p.count;i++){const s=clamp(.5-p.getY(i)),r=w*Math.pow(Math.sin(Math.PI*(.16+.84*s)),.75)*(1-s*.12)+.002;const a=c.getPoint(s),d=c.getTangent(s),n=V(a.x,0,a.z).normalize(),b=d.clone().cross(n).normalize(),m=b.clone().cross(d).normalize();q.copy(a).addScaledVector(b,p.getX(i)*r).addScaledVector(m,p.getZ(i)*r*f);p.setXYZ(i,q.x,q.y,q.z)}g.computeVertexNormals();return g}
function hairGeo(name,seed){const h=HAIR[name];if(!h)return null;const r=rng(seed+11),G=[];const cap=new T.SphereGeometry(.76,24,14,0,Math.PI*2,0,h.curl?1.75:1.5);cap.scale(1.0,.74,1.0);cap.translate(0,.86,-.04);G.push(cap);
 if(h.curl){for(let i=0;i<70;i++){const a=r()*6.283,b=.1+r()*1.55,s=.15+r()*.07,e=.66*h.curl**.5;if(Math.cos(a)>.5&&b>1.15)continue;const c=new T.IcosahedronGeometry(s*h.curl,2);c.translate(Math.sin(b)*Math.sin(a)*e,.86+Math.cos(b)*.46*h.curl,Math.sin(b)*Math.cos(a)*e-.03);c.deleteAttribute('uv');const ix=c.index;if(!ix)c.setIndex([...Array(c.attributes.position.count).keys()]);c.computeVertexNormals();G.push(c)}cap.deleteAttribute('uv');return mergeGeometries(G)}
 for(let L=0;L<2;L++)for(let i=0;i<h.n;i++){const a=(i+L*.5)/h.n*6.283+(r()-.5)*.12,fr=Math.cos(a),len=(fr>.45?h.front:fr>-.35?h.side:h.back)*(.86+r()*.3)*(L?.72:1),a2=a+h.sweep*(fr>0?1:.4)*(.7+r()*.5),R0=.2,R1=.86+L*.05,R2=.68+h.flare*(.6+r()*.8)+L*.03;G.push(strand([V(Math.sin(a)*R0,1.3+L*.09,Math.cos(a)*R0-.04),V(Math.sin(a+.2*h.sweep)*R1,1.46+L*.04,Math.cos(a+.2*h.sweep)*R1-.03),V(Math.sin(a2)*R2,1.04-len,Math.cos(a2)*R2-.03)],h.w*(.85+r()*.3),.4))}
 for(let i=0;i<h.spike;i++){const a=i*2.4+.4,d=.12+r()*.36,x=Math.sin(a)*d,z=Math.cos(a)*d-.05,l=.26+r()*.24;G.push(strand([V(x,1.25,z),V(x*1.5,1.46+l*.5,z*1.5),V(x*2.2+h.sweep*.4,1.4+l*(name=='spiky'?1.5:.75),z*2.2)],.22,.6))}
 if(h.bun){const b=new T.SphereGeometry(.36,16,12);b.translate(0,1.42,-.3);G.push(b)}
 if(h.tails)for(const q of[-1,1])for(let k=0;k<3;k++)G.push(strand([V(q*.55,1.1,-.1),V(q*(1.0+k*.06),.9,(k-1)*.14),V(q*(.72+(k%2)*.16),-.55-k*.12,.05+(k-1)*.12)],.2,.7));
 return mergeGeometries(G.map(g=>(g.deleteAttribute('uv'),g)))}
// ---- printed faces: thin black line art
export const FACES={
 neutral:{e:'dot',m:'flat'},smile:{e:'dot',m:'smile'},happy:{e:'arc',m:'smile'},laugh:{e:'arc',m:'big'},worried:{e:'dot',m:'open',b:-1},sad:{e:'dot',m:'frown',b:-1},angry:{e:'dot',m:'frown',b:1},yell:{e:'dot',m:'open',b:1},determined:{e:'dot',m:'flat',b:1},smirk:{e:'dot',m:'smirk',b:.6},shock:{e:'hollow',m:'scream',b:-.6},scream:{e:'hollow',m:'scream',b:-1},closed:{e:'arc',m:'flat'},talk:{e:'dot',m:'open'},cry:{e:'hollow',m:'frown',b:-1,tear:1},evil:{e:'slit',m:'big',b:1}};
function drawFace(g,S,f,o,blink,mouth){g.clearRect(0,0,S,S);g.save();g.scale(S/512,S/512);g.lineCap=g.lineJoin='round';const K=o.ink??'#120d10';g.strokeStyle=g.fillStyle=K;
 for(const q of[-1,1]){const x=256+q*88,y=236;let e=blink&&f.e!='arc'?'arcd':f.e;
  if(e=='dot'){g.beginPath();g.ellipse(x,y,25,39,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x-7,y-15,8,0,7);g.fill();g.fillStyle=K;if(o.lashes){g.lineWidth=7;g.beginPath();g.moveTo(x+q*14,y-22);g.lineTo(x+q*32,y-34);g.moveTo(x+q*18,y-10);g.lineTo(x+q*36,y-16);g.stroke()}}
  if(e=='hollow'){g.fillStyle='#fff';g.lineWidth=8;g.beginPath();g.ellipse(x,y,32,46,0,0,7);g.fill();g.stroke();g.fillStyle=K;g.beginPath();g.arc(x,y+4,8,0,7);g.fill()}
  if(e=='arc'){g.lineWidth=11;g.beginPath();g.arc(x,y+16,34,Math.PI*1.12,Math.PI*1.88);g.stroke()}if(e=='arcd'){g.lineWidth=10;g.beginPath();g.moveTo(x-22,y+4);g.lineTo(x+22,y+4);g.stroke()}
  if(e=='slit'){g.fillStyle='#e23';g.beginPath();g.ellipse(x,y,26,15,q*.3,0,7);g.fill();g.fillStyle=K}
  if(f.b){g.lineWidth=14;g.beginPath();g.moveTo(x-q*38,y-62+f.b*17);g.lineTo(x+q*36,y-62-f.b*17);g.stroke()}
  if(o.glasses){g.lineWidth=8;g.beginPath();g.arc(x,y+2,54,0,7);g.stroke()}if(f.tear){g.fillStyle='#7fd0ff';g.fillRect(x-7,y+40,14,90);g.fillStyle=K}}
 if(o.glasses){g.lineWidth=8;g.beginPath();g.moveTo(228,212);g.lineTo(284,212);g.stroke()}
 if(o.beard){g.fillStyle=css(o.beard);g.beginPath();g.moveTo(40,250);g.quadraticCurveTo(70,330,150,318);g.quadraticCurveTo(256,280,362,318);g.quadraticCurveTo(442,330,472,250);g.lineTo(480,520);g.lineTo(32,520);g.fill();g.fillStyle=K}
 if(o.freckles){g.fillStyle='rgba(150,80,40,.6)';for(const q of[-1,1])for(let i=0;i<3;i++){g.beginPath();g.arc(256+q*(110+i*16),276+(i%2)*12,5,0,7);g.fill()}g.fillStyle=K}
 let m=f.m;if(mouth!=null)m=mouth>.5?'open':(f.m=='open'||f.m=='scream'?'flat':f.m);const y=350;g.translate(256,y);g.scale(1.28,1.28);g.translate(-256,-y+16);g.lineWidth=10;g.beginPath();
 if(m=='flat'){g.moveTo(220,y);g.lineTo(292,y);g.stroke()}if(m=='smile'){g.arc(256,y-46,58,.5,Math.PI-.5);g.stroke()}if(m=='frown'){g.arc(256,y+48,50,Math.PI+.6,-.6);g.stroke()}if(m=='smirk'){g.moveTo(222,y+4);g.quadraticCurveTo(270,y+12,300,y-20);g.stroke()}
 if(m=='open'){g.moveTo(212,y+14);g.quadraticCurveTo(256,y-46,300,y+14);g.quadraticCurveTo(256,y+34,212,y+14);g.fillStyle='#8c2020';g.fill();g.stroke()}
 if(m=='scream'){g.moveTo(224,y+50);g.quadraticCurveTo(222,y-44,256,y-48);g.quadraticCurveTo(290,y-44,288,y+50);g.closePath();g.fillStyle='#fff';g.fill();g.stroke()}
 if(m=='big'){g.moveTo(186,y-26);g.quadraticCurveTo(256,y+96,326,y-26);g.closePath();g.fillStyle='#fff';g.fill();g.stroke()}g.restore()}

let count=0;
export class Person{
 // look: {skin,top,fit,c2,sleeve,short,legs,denim,shoes,hair,hairColor,glasses,beard,lashes,freckles,skirt,hood,scale,crowd}
 constructor(look={}){const o=this.o={skin:0xf3dcc6,top:0x3d7dc2,legs:0x15151a,shoes:0xf4f4f4,hair:'messy',hairColor:0x3a2216,fit:'plain',...look};this.id=count++;const g=this.g=new T.Group();g.scale.setScalar(o.scale??1);
  const M=(m,r=.75)=>mat(0xffffff,{map:m,r}),skin=mat(o.skin,{r:.6}),top=mat(o.top,{r:.8}),shoe=mat(o.shoes,{r:.6});
  const cloth=[M(paint(o,'side')),M(paint(o,'side')),top,top,M(paint(o,'front')),M(paint(o,'back'))];
  this.hips=new T.Group();this.hips.position.y=2;g.add(this.hips);this.body=new T.Group();this.hips.add(this.body);
  this.body.add(mesh(new RoundedBoxGeometry(2,2,1,2,.07),cloth,0,1,0));
  const at=M(paint(o,'sides',1)),am=[at,at,mat(o.sleeve??o.top,{r:.8}),skin,at,at];const ls=M(legTex(o,'side')),lf=M(legTex(o,'front')),lm=[ls,ls,ls,shoe,lf,ls];
  this.arm={};this.leg={};this.hand={};for(const q of[-1,1]){const S=new T.Group();S.position.set(q*1.5,1.55,0);S.add(mesh(new RoundedBoxGeometry(.98,2,.98,2,.07),am,0,-.55,0));const H=new T.Group();H.position.y=-1.42;S.add(H);this.body.add(S);this.arm[q]=S;this.hand[q]=H;
   const L=new T.Group();L.position.set(q*.5,0,0);L.add(mesh(new RoundedBoxGeometry(.98,2,.98,2,.07),lm,0,-1,0));this.hips.add(L);this.leg[q]=L}
  if(o.skirt!=null){const s=cyl(1.12,1.65,1.5,mat(o.skirt,{r:.85}),0,-.45,0,18);s.scale.z=.62;this.hips.add(s)}
  const h=this.head=new T.Group();h.position.y=2;this.body.add(h);const pr=[];for(let i=0;i<=6;i++){const a=i/6*Math.PI/2;pr.push(new T.Vector2(HR-.16+Math.sin(a)*.16,.16-Math.cos(a)*.16))}for(let i=0;i<=6;i++){const a=i/6*Math.PI/2;pr.push(new T.Vector2(HR-.16+Math.cos(a)*.16,HH-.16+Math.sin(a)*.16))}pr.unshift(new T.Vector2(.001,0));pr.push(new T.Vector2(.001,HH));
  h.add(mesh(once('head',()=>{const q=new T.LatheGeometry(pr,28);q.dispose=()=>{};return q}),skin));
  this.fs=o.fs??(o.crowd?192:512);this.ft=tex(this.fs,this.fs,()=>{});this.fg=this.ft.image.getContext('2d');const fm=mesh(new T.CylinderGeometry(HR+.006,HR+.006,1.02,24,1,true,-.92,1.84),mat(0xffffff,{map:this.ft,a:1,r:.6}),0,.6,0);fm.castShadow=false;fm.material.polygonOffset=true;fm.material.polygonOffsetFactor=-1;h.add(fm);
  const hg=hairGeo(o.hair,o.seed??0);if(hg)h.add(mesh(hg,mat(o.hairColor,{r:.3,two:1})));
  if(o.hood!=null){const hm=mat(o.hood,{r:.85,two:1}),s=mesh(new T.SphereGeometry(.92,22,16,Math.PI*.5+.75,Math.PI*2-1.5,0,2.3),hm,0,.62,-.08);s.scale.set(1,1.06,1);h.add(s);const rim=ring(.72,.075,hm,0,.66,.5);rim.scale.set(.98,1.12,1);h.add(rim)}
  if(o.crown!=null){const c=mat(o.crown,{r:.25,m:.8}),k=group(cyl(.6,.58,.24,c,0,1.42,0,20));for(let i=0;i<6;i++){const s=cyl(0,.14,.34,c,Math.sin(i*1.047)*.54,1.68,Math.cos(i*1.047)*.54,8);k.add(s)}h.add(k)}
  this.expr='neutral';this.mouth=null;this.key='';this.stand();this.face('neutral');this.phase=this.id*1.7}
 face(name,mouth=null){this.expr=name;this.mouth=mouth;return this}
 at(x,z,ry=0,y=0){this.g.position.set(x,y,z);this.g.rotation.y=ry;return this}
 stand(){this.tilt(.5);for(const q of[-1,1]){this.arm[q].rotation.set(0,0,q*.04);this.leg[q].rotation.set(0,0,0)}this.body.rotation.set(0,0,0);this.hips.position.y=2;this.hips.rotation.set(0,0,0);this.head.rotation.set(0,0,0);return this}
 // --- poses: call every frame from the shot's update function
 idle(t){this.stand();const p=this.phase;this.body.rotation.z=wob(t*.9,p)*.03;this.body.rotation.y=wob(t*.7,p+2)*.08;this.head.rotation.y=wob(t*.8,p+5)*.22;this.head.rotation.x=wob(t*1.1,p+3)*.06;for(const q of[-1,1])this.arm[q].rotation.x=wob(t*1.2,p+q)*.1;return this}
 run(t,k=1,speed=2){const a=(t*speed+this.phase*.31)*Math.PI*2,s=Math.sin(a);this.stand();for(const q of[-1,1]){this.leg[q].rotation.x=q*s*1.05*k;this.arm[q].rotation.x=-q*s*1.25*k;this.arm[q].rotation.z=q*.14;if(this.tools?.some(w=>w[1]==q)){this.arm[q].rotation.x=-.25-q*s*.35*k;this.arm[q].rotation.z=q*.3}}this.hips.position.y=2+Math.abs(Math.cos(a))*.28*k;this.body.rotation.x=.12*k;this.body.rotation.y=-s*.14*k;this.body.rotation.z=s*.04;this.head.rotation.y=s*.07;this.head.rotation.x=-.08*k;return this}
 walk(t,k=.6){return this.run(t,k,1.2)}
 talk(t,side=1){this.idle(t);this.arm[side].rotation.x=-.9-Math.max(0,wob(t*3,1))*.6;this.arm[side].rotation.z=side*.2;this.head.rotation.x=wob(t*4,this.phase)*.1;return this}
 point(k=1,side=1,pitch=0){this.arm[side].rotation.set(-1.57*k-pitch,0,side*.05);return this}
 raise(k=1){for(const q of[-1,1])this.arm[q].rotation.set(-2.9*k,0,q*.2);return this}
 cheer(t){this.raise(.95+wob(t*9,this.phase)*.08);this.hips.position.y=2+Math.abs(Math.sin(t*9+this.phase))*.6;return this}
 cower(k=1){for(const q of[-1,1])this.arm[q].rotation.set(-2.5*k,0,-q*.35*k);this.body.rotation.x=.35*k;this.head.rotation.x=.25*k;this.hips.position.y=2-.1*k;return this}
 kneel(k=1){this.hips.position.y=lerp(2,1.15,k);this.leg[1].rotation.x=-1.35*k;this.leg[1].position.y=.05;this.leg[-1].rotation.x=.95*k;this.body.rotation.x=.18*k;this.head.rotation.x=.25*k;return this}
 fall(k=1,dir=-1){this.hips.rotation.x=dir*1.5*k;this.hips.position.y=lerp(2,.55,k*k);for(const q of[-1,1]){this.arm[q].rotation.set(-1.2*k,0,q*.8*k);this.leg[q].rotation.x=-.3*k*q}return this}
 // two-handed swing: k 0 = wound up behind the head, 1 = struck. Hold the tool in hand[1]. The head lands about 2.6 in front, 6 high.
 swing(k){this.tilt(0,0);const a=lerp(-2.9,-1.05,k);this.arm[1].rotation.set(a,0,-.22);this.arm[-1].rotation.set(a+.1,0,.42);this.body.rotation.x=lerp(-.18,.24,k);this.body.rotation.y=lerp(-.22,.12,k);return this}
 punch(k,side=1){this.arm[side].rotation.set(lerp(.6,-1.57,k),0,0);this.arm[-side].rotation.set(-.9,0,0);this.body.rotation.y=side*lerp(-.5,.5,k)*-1;return this}
 hold(obj,side=1){const w=group(obj);(this.tools??=[]).push([w,side]);this.tilt(.5);this.hand[side].add(w);return this}
 tilt(k,up=.8){for(const[w,q]of this.tools??[]){w.rotation.y=q*k*1.5;w.rotation.x=-up}return this}      // lean a held tool away from the face
 look(yaw=0,pitch=0){this.head.rotation.y=yaw;this.head.rotation.x=pitch;return this}
 tick(t){const f=FACES[this.expr]??FACES.neutral,bl=((t+this.phase*1.3)%2.9)<.1&&f.e=='dot',k=this.expr+bl+this.mouth;if(k!=this.key){this.key=k;drawFace(this.fg,this.fs,f,this.o,bl,this.mouth);this.ft.needsUpdate=true}}
}
// a varied stranger; same seed = same person in every shot
export function extra(seed,over={}){const r=rng(seed*37+5),P=a=>a[Math.floor(r()*a.length)];return new Person({crowd:1,seed,scale:.88+r()*.22,skin:P([0xf3dcc6,0xe8bd94,0xc68d60,0x8a5a3c,0xf6e6d8]),top:P([0x9c2f2f,0x2f4fb0,0x3f7a4d,0x7a4aa0,0xc9a13a,0x4b4b55,0xe4e0d8,0xc8683a]),fit:P(['plain','jacket','knit','hoodie','varsity','puffer']),legs:P([0x17171c,0x26355c,0x4a3626,0x3c3f46]),denim:r()<.4,shoes:P([0xf4f4f4,0x2a1c14]),hair:P(['messy','swept','bowl','short','long','bob','bun','pigtails','curly','spiky']),hairColor:P([0x20130d,0x3f2416,0x7c3f1c,0xc2652a,0xd9b04a,0x8d8d95,0x15131a]),lashes:r()<.4,glasses:r()<.15,...over})}
export function crowd(stage,n,o={}){const r=rng(o.seed??1),a=[];for(let i=0;i<n;i++){const p=extra((o.seed??1)*100+i,o.look);const row=Math.floor(i/(o.cols??5)),c=i%(o.cols??5);p.at((o.x??0)+(c-((o.cols??5)-1)/2)*(o.gap??3.2)+(r()-.5)*1.1+(row%2)*.9,(o.z??0)-row*(o.depth??3)+(r()-.5)*1.1,o.ry??0);stage.add(p);a.push(p)}return a}
