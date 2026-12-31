// STARTER: five short shots that show the tools. Replace with your own story, people and monster.
import {T,V,start,shot,SHOTS,clamp,lerp,ease,snap,rng,group,box,cyl,ball,mesh,glow} from './core.js';
import * as Q from './set.js';import {speaking} from './lan.js';
const {K,C,night,inside,dim,stand,walk,run,sit,kneel,lie,lampOn}=Q,PI=Math.PI;
// one shot: build(S,len,T0) returns update(t,u). T0() = its start time in the film, for lip movement
const sc=(ph,build,sfx=[],o={})=>{let rec;shot(ph,(S,len)=>build(S,len,()=>rec.t),{sfx,...o});rec=SHOTS.at(-1)};
const cam=(st,from,to,look,lookTo,o={})=>st.path({from,to,look,lookTo:lookTo??look,fov:50,...o});
const lips=(p,who,T0,t,mood)=>p.face(mood,speaking(who,T0()+t));
// first frame: the monster's face towards us, big and lit
sc('Never answer the',S=>{const st=night(S);Q.village(st,{n:4});const h=Q.cottage({w:12,h:8});h.position.set(0,0,-9);st.add(h);const M=Q.monster();st.add(M);M.g.scale.setScalar(.8);const L=Q.mlight(st,M,26);
 cam(st,[1.5,6.3,4.4],[1.0,6.5,3.0],[.1,6.4,-2.4],[.1,6.6,-2.4],{fov:52});return t=>{M.g.position.set(-.3,0,-2.4);M.g.rotation.y=.2;M.pose(t,{lean:.16,aR:[.55+.12*Math.sin(t*3),.2],eR:-.25});L()}},[['wind',0]]);
sc('Last night',S=>{const st=inside(S);Q.big(st);const m=Q.milo();st.add(m,Q.candle(st,-2.2,1.6,1.4,30));cam(st,[.6,3.5,6.6],[.3,3.4,5.4],[0,3.1,0]);return t=>{stand(m,t,0,0,.1,{look:[-.2,-.05]});m.face('worried')}});
sc('twice. +.1',S=>{const st=dim(S);const d=Q.big(st,{fire:0}),ts=[.3,.85];ts.forEach(k=>st.kick(k,.25));cam(st,[1.2,1.8,3.6],[.8,2,1.4],[0,3.9,-12]);st.light(0xffa850,40,0,2,-9,16);return t=>{d.jolt(t,ts,.42)}},[['knock',.3],['knock',.85]]);
sc('Then my mother',S=>{const st=dim(S);Q.room(st,{bx:4.8});const m=Q.mother();st.add(m);st.light(0xffc890,22,2,4,4,12);cam(st,[.5,4.7,5.2],[.2,4.7,3.6],[0,4.55,0]);return t=>{stand(m,t,0,0,.05);m.face(t>.7?'grin':'neutral')}},[['riser',.9]]);
sc('smiled. +.05',S=>{const st=night(S,{fog:[0x050a0e,7,30],exp:.95});Q.trunks(st);const M=Q.monster();st.add(M);const L=Q.mlight(st,M,40);cam(st,[.4,8.1,6.6],[.1,8.5,4.4],[0,8.6,.8],[0,8.7,.8],{ease:'in'});return t=>{M.pose(t,{lean:lerp(.05,.3,ease(0,.9,t))}).open(ease(.1,.7,t));L()}},[['roar',.05],['boom',.05]],{whip:'out'});
start();
