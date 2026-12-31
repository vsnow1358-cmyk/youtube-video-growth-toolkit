// Bare hands: block, body blow, uppercut that ends it.
import {start} from './core.js';
import {Person} from './people.js';
import {fightShot,arena,ARENA} from './fight.js';
const mia=()=>new Person({top:0x18a08c,fit:'jacket',c2:0xffffff,legs:0x2a2a3c,hair:'swept',hairColor:0x7a2a1a});
const gor=()=>new Person({top:0xc23a3a,fit:'armor',c2:0xe8c060,legs:0x33241c,hair:'messy',hairColor:0x2a2a2a,skin:0xc98f68});
const set=(S,fa,fb)=>{const st=S('day',ARENA('sand')),a=mia(),b=gor();return{st,arena:arena('sand'),a,b,update:t=>{a.face(fa(t));b.face(fb(t))}}};
fightShot(0,S=>({...set(S,()=>'determined',t=>t>1.7?'shock':'angry'),xa:-2.4,xb:3,
 A:[[0,'guard'],[.8,'guard',{x:-2}],[.98,'cover'],[1.3,'windPunch',{e:'out'}],[1.62,'punch',{x:-.9}],[1.95,'guard',{x:-1.2,e:'out'}],[2.35,'low',{x:-.9}],[2.55,'low'],[2.75,'uppercut',{x:0}],[3.2,'guard',{e:'out'}],[4.4,'guard']],
 B:[[0,'guard'],[.5,'windPunch',{x:2.2}],[.72,'windPunch'],[.95,'punch',{x:1.2}],[1.4,'guard',{x:1.9,e:'out'}],[1.62,'guard'],[1.74,'hurtBody',{x:3.1,e:'out',ln:.3}],[2.4,'guard',{x:2.9}],[2.75,'guard',{x:2.6}],[3.2,'knock',{x:4.4,y:2.6,e:'out'}],[3.5,'down',{x:5.2,e:'in'}],[4.6,'down']],
 cams:[[0,'duel',{yaw:.25,orbit:.3}],[2.72,'duel',{yaw:.42,room:7.5,blend:.4}]]}),
 {hits:[{t:.95,by:'b',type:'fist',part:'guard'},{t:1.62,by:'a',type:'fist',part:'body'},{t:2.75,by:'a',type:'fist',part:'head',pow:1.6}],fx:[[3.5,'slam','b',{pow:1.2}]]});
start({end:4.6});
