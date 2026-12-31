// DEMO STORY: "Nobody Looks Up". Replace everything below with your own story.
import {T,V,lerp,ease,snap,back,shot,say,start,group,mat,flat,box,cyl,ring,mesh,glow,clamp,wob,metal} from './core.js';
import {Person,crowd,extra} from './people.js';
import * as W from './world.js';

// ---- cast: one function per character, so every shot gets the identical person
const finn=()=>new Person({top:0xf08a3c,fit:'varsity',sleeve:0xf4ead6,c2:0x17171c,legs:0x17171c,hair:'messy',hairColor:0xf0d24a,hood:null});
const finnHood=()=>new Person({top:0xf08a3c,fit:'varsity',sleeve:0xf4ead6,c2:0x17171c,legs:0x17171c,hair:'bald',hood:0x5a4a9a});
const wren=()=>new Person({top:0x37b7c9,fit:'puffer',legs:0x26355c,denim:1,hair:'long',hairColor:0xb5482a,lashes:1,scale:.86});
const hoods=[0x5a4a9a,0x8a3f3f,0x3f6a4a,0x35507e,0x8a6a35];
const folk=(st,n,o)=>{const a=crowd(st,n,{...o,look:{hair:'bald',hood:0x5a4a9a}});return a};
// ---- story-only prop: the sky is the lid of a jar
const lid=()=>{const g=group(),m=mat(0xc98f35,{r:.35,m:.5});const top=cyl(60,60,3,mat(0xffffff,{map:metal(0xb98038,[5,5]),r:.45,m:.3}),0,0,0,48);g.add(top);for(let i=0;i<5;i++){const r=ring(12+i*11,.7,m,0,-1.6,0);r.rotation.x=Math.PI/2;g.add(r)}for(let i=0;i<48;i++){const a=i/48*6.283,b=box(2.2,8,2,m,Math.cos(a)*60,-3,Math.sin(a)*60,.3);b.rotation.y=-a;g.add(b)}return g};
const night=(st,o={})=>{st.add(W.town({lit:1,...o}));for(const[x,z]of[[-8,-4],[8,-14],[-8,-26]]){const l=W.lamp();l.g.position.set(x,0,z);st.add(l);st.light(0xffa040,60,x*.8,7,z+1.5,26)}};

shot("In our village",(S)=>{const st=S('dusk');night(st);const a=folk(st,15,{z:1,cols:5,seed:3});const f=finnHood().at(0,6);st.add(f);f.face('worried');a.forEach(p=>p.face('worried'));
 st.path({from:[2.2,3.2,15.5],to:[.6,4.2,12.2],look:[0,4,4],fov:56,roll:.06,run:.4});return t=>{f.walk(t);a.forEach(p=>p.walk(t))}},{sfx:[['whoosh',0]]});
shot("if you look up",(S)=>{const st=S('dusk');night(st);const p=extra(41,{hood:0x8a3f3f,hair:'bald',crowd:0}).at(0,0);st.add(p);const r=say('disappear'),b=W.beam(0xffe6a0,1.9,40,0),q=W.sparks(60,{power:1.1,glow:0xfff3c0});b.position.y=0;q.g.position.set(0,3,0);st.add(b,q);
 st.path({from:[-3,2.2,10],to:[-1.6,1.4,8],look:[0,4,0],lookTo:[0,5,0],fov:52});st.kick(r,.3);return t=>{p.idle(t).look(0,-.75*snap(.1,.45,t)).face(t>.25?'shock':'worried');b.material.opacity=.2*ease(.2,r,t)*(t<r?1:Math.max(0,1-(t-r)*4));p.g.visible=t<r;q.burst(t-r);st.flash=Math.max(0,.7-Math.abs(t-r)*9)}},{sfx:[['riser',0],['zap','disappear']]});
shot("So we all",(S)=>{const st=S('dusk');night(st);const a=folk(st,12,{z:0,cols:4,seed:7});a.forEach((p,i)=>p.face(i%3?'neutral':'sad'));
 st.path({from:[-6,6.5,11],to:[-2,5,10],look:[0,3.6,-2],fov:52});return t=>a.forEach(p=>{p.walk(t);p.head.rotation.x=.3})});
shot("My job is",(S)=>{const st=S('dusk');night(st);const f=finnHood().at(0,0,-.5);st.add(f);f.face('determined');const post=group(box(.6,9,.6,0x5b3a22,0,4.5,0),box(4,.5,.5,0x5b3a22,1.6,8.8,0)),b=W.bell();b.position.set(3,6.2,0);post.add(b);post.position.set(-4.4,0,2);st.add(post);const h=say('bell');st.kick(h,.12);
 st.path({from:[3.4,3.4,9.5],to:[1.6,3.2,8.4],look:[-.8,4.3,0],fov:52});return t=>{f.idle(t).swing(snap(h-.16,h,t));b.rotation.z=t>h?Math.sin((t-h)*14)*.5*Math.exp(-(t-h)*1.6):0}},{sfx:[['bell','bell']]});
shot("Last night",(S)=>{const st=S('dark');night(st,{seed:8});const w=wren().at(0,0),f=finnHood().at(4.4,-4,-.5);st.add(w,f);const r=say('looked up');f.face('scream');
 st.path({from:[-.6,1.6,9.5],to:[.4,1.6,8.0],look:[0,3.5,0],lookTo:[0,3.9,0],fov:54});return t=>{w.idle(t).look(0,-.8*snap(r-.1,r+.25,t)).face(t>r?'smile':'neutral');f.idle(t).raise(.35)}},{sfx:[['boom','looked up']]});
shot("She didn't",(S)=>{const st=S('dark');night(st,{seed:8});const w=wren().at(0,0,.2);st.add(w);
 st.path({from:[1.6,4.4,7.4],to:[.8,4.6,6.2],look:[0,4.1,0],fov:48,ease:'smooth'});return t=>{w.idle(t).look(0,-.6).face('neutral')}});
shot("She waved",(S)=>{const st=S('dark');night(st,{seed:8});const w=wren().at(0,0,-.25);st.add(w);
 st.path({from:[-2,3,9.5],to:[-1,3.2,8.4],look:[.5,3.6,0],fov:50});return t=>{w.idle(t).look(0,-.7).face('happy');w.arm[1].rotation.set(-2.9,0,.35+Math.sin(t*15)*.4)}});
shot("So I looked",(S)=>{const st=S('dark');night(st,{seed:8});const f=finn().at(0,0,.15);st.add(f);const r=say('looked');
 st.path({from:[.8,2.4,9],to:[.2,2.0,6.4],look:[0,3.5,0],lookTo:[0,4.2,0],fov:54,ease:'smooth'});return t=>{f.idle(t).look(0,lerp(.25,-.75,snap(r,r+.4,t))).face(t>r+.25?'shock':'worried')}},{whip:'out',sfx:[['riser',0]]});
shot("There was no sky",(S)=>{const st=S('reveal',{fog:[0x07142e,140,520]});st.add(W.town({lit:1,n:7}));const l=lid();l.position.y=70;st.add(l);const c=W.beam(0xfff0b0,8,1,0);st.light(0xffc070,900,0,48,-30,140);
 st.path({from:[0,3,14],to:[0,2,10],look:[0,16,-20],lookTo:[0,52,-34],fov:62,ease:'smooth',roll:.05});return t=>{}},{whip:'in',sfx:[['boom',0]]});
shot("There was a lid",(S)=>{const st=S('reveal',{fog:[0x07142e,200,700],bg:0x02040c});const jar=group();const gl=mesh(new T.CylinderGeometry(46,46,96,40,1,true),new T.MeshPhysicalMaterial({color:0x9fd0ff,transparent:true,opacity:.16,roughness:.05,side:T.DoubleSide,depthWrite:false}),0,48,0,false);const l=lid();l.scale.setScalar(.8);l.position.y=99;const tw=W.town({lit:1,n:5,width:9});tw.g.scale.setScalar(.8);tw.g.position.z=16;const base=cyl(47,47,3,mat(0x35507e),0,-1.8,0,40);const disc=cyl(45,45,.6,mat(0x9d948c),0,-.2,0,40);jar.add(gl,l,base,disc);st.add(jar);const hs=group();st.add(tw);st.light(0xffb050,700,0,30,30,120);const tb=box(500,6,300,mat(0xffffff,{map:metal(0x6b4426,[4,3])}),0,-7,0,1);st.add(tb);
 st.path({from:[30,52,170],to:[44,66,262],look:[0,46,0],fov:46,ease:'snap'});return t=>{}},{sfx:[['whoosh',0],['hit','lid']]});
shot("And something was",(S)=>{const st=S('reveal',{fog:[0x07142e,200,700],bg:0x02040c,shadow:90});const l=lid();l.scale.setScalar(.8);const gl=mesh(new T.CylinderGeometry(46,46,96,40,1,true),mat(0x9fd0ff,{a:.16,two:1}),0,-50,0,false);const c=W.creature({eyes:3,iris:0x35e0a0,body:0x4a2a55,horns:4,round:1,s:11});c.g.position.set(0,-46,-62);st.add(l,gl,c);c.lid(.25);
 st.path({from:[-60,70,270],to:[-16,50,225],look:[0,14,-20],fov:48});return t=>{l.rotation.y=-t*1.4;l.position.y=t*4;for(const q of[-1,1]){c.hand[q].position.set(q*4.7,4.75+Math.sin(t*4)*.15,6.2);c.hand[q].rotation.x=.5}c.gaze(0,.25)}},{sfx:[['creak',0]]});
shot("Don't look up",(S)=>{const st=S('reveal');const c=W.creature({eyes:3,iris:0x35e0a0,body:0x4a2a55,horns:4,round:1,s:2});c.g.position.set(0,-6,0);st.add(c);
 st.path({from:[0,3.5,24],to:[0,4,12],look:[0,3.4,4],fov:52,ease:'in'});return(t,u)=>{c.lid(lerp(.1,.35,u));c.gaze(0,-.12)}},{whip:'out',sfx:[['boom',0]]});
start();
