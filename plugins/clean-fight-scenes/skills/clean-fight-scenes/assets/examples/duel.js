// Demo duel for the clean-fight style: three long takes, ten moves, no cuts inside an exchange.
import {start} from './core.js';
import {Person} from './people.js';
import {fightShot,arena,ARENA,blade,scabbard} from './fight.js';
const ada=()=>new Person({top:0xf0703a,fit:'jacket',c2:0xfff0d8,sleeve:0xf0703a,legs:0x3a2a4a,shoes:0x2a1c24,hair:'swept',hairColor:0xf4c23c});
const brom=()=>new Person({top:0x2b3f86,fit:'armor',c2:0xe0b040,legs:0x1c2036,shoes:0x14141c,hair:'messy',hairColor:0x15131a,skin:0xd9a57c});
const set=(S,fa,fb)=>{const st=S('day',ARENA('meadow')),a=ada(),b=brom();return{st,arena:arena('meadow'),a,b,wa:blade(),wb:blade({col:0xc8d0e8,guard:0x9a6cff,glow:0xc8b8ff}),wb2:scabbard(),update:t=>{a.face(fa(t));b.face(fb(t))}}};
// 1. push off, rush, three clashes in one take, then he sweeps and she bends under the blade. Hold.
fightShot(0,S=>({...set(S,t=>t>3.2?'shock':t>1.2?'yell':'determined',t=>t>3.2?'yell':'determined'),xa:-7,xb:3,
 A:[[0,'guard',{x:-7}],[.45,'low',{x:-7}],[.72,'low'],[.95,'run',{x:-5.8,e:'in'}],[1.3,'windHigh',{x:-2.4,e:'linear'}],[1.5,'cutDown',{x:-1.5}],[1.72,'follow',{e:'out'}],[1.98,'windLow',{x:-1.7}],[2.2,'cutUp',{x:-1.2}],[2.5,'windSide',{x:-1.5,e:'out'}],[2.72,'cutSide',{x:-1}],[3.0,'guard',{x:-1.2,e:'out'}],[3.3,'limbo',{x:-1.2,e:'snap'}],[4.35,'limbo']],
 B:[[0,'guard',{x:3}],[1.25,'guard'],[1.5,'blockHigh',{x:3.1}],[1.85,'guard',{x:3.4,e:'out'}],[2.2,'blockSide'],[2.45,'guard',{x:3.8,e:'out'}],[2.72,'blockSide'],[3.08,'windSide',{x:3.7}],[3.36,'sweep',{x:2.1}],[4.35,'sweep',{x:2}]],
 cams:[[0,'feet',{on:'a'}],[.98,'duel',{yaw:.3,orbit:-.3,room:4.3}],[3.3,'spot',{from:[-1,2.3,16.5],to:[-1.1,2.4,14.8],look:[-1,3.0,0],fov:46}]]}),
 {hits:[{t:1.5,pow:1.2},{t:2.2},{t:2.72,pow:1.2}],fx:[[.74,'push','a',{pow:1.2}]]});
// 2. she kicks him back, he winds up, she flips right over him
fightShot(4.35,S=>({...set(S,t=>t>2?'determined':'yell',t=>t>.6&&t<1.1?'shock':t>2.1?'shock':'angry'),xa:-1.2,xb:2,
 A:[[0,'limbo',{x:-1.2}],[.3,'guard',{x:-1}],[.62,'kick',{x:-.7}],[.95,'guard',{x:-1,e:'out'}],[1.5,'low',{x:-1}],[1.72,'low'],[2.1,'tuck',{x:2.6,z:1.6,y:6.2,pitch:3.1,e:'out'}],[2.55,'land',{x:7.6,z:.2,pitch:6.283,e:'in'}],[2.8,'land',{x:7.8,e:'out'}],[3.6,'land']],
 B:[[0,'sweep',{x:2}],[.4,'guard',{x:2.4}],[.62,'guard'],[.8,'hurtBody',{x:3.1,e:'out'}],[1.25,'windHigh',{x:3.7}],[1.62,'windHigh',{x:3.4}],[1.86,'cutDown',{x:2.6}],[2.15,'follow',{e:'out'}],[2.8,'guard'],[3.6,'guard']],
 cams:[[0,'duel',{yaw:.2,orbit:.2,room:4.4}],[1.3,'low',{yaw:.3,blend:.4,room:4}]]}),
 {hits:[{t:.62,type:'foot',pow:1.3}],fx:[[1.74,'push','a'],[2.55,'slam','a',{pow:1.1}]]});
// 3. one huge clash, then a dash past him. The cut shows only afterwards.
fightShot(7.95,S=>({...set(S,t=>t>1.8?'closed':'yell',t=>t>1.7?'shock':'determined'),xa:7.8,xb:2.6,
 A:[[0,'low',{x:7.8}],[.3,'run',{x:6.8,e:'in'}],[.55,'windSide',{x:5.8,e:'linear'}],[.78,'cutSide',{x:5.1}],[1.15,'windSide',{x:5.6,e:'out'}],[1.4,'windSide'],[1.62,'cutSide',{x:2.6,z:1.5}],[1.9,'follow',{x:-4.2,z:1.2,turn:3.14,e:'out'}],[3,'follow']],
 B:[[0,'guard',{x:2.6}],[.5,'guard',{x:1.4}],[.78,'blockSide',{x:.7}],[1.3,'windHigh',{x:.4}],[1.6,'windHigh'],[1.8,'hurtHead',{x:.2,e:'out'}],[2.3,'guard',{x:.1,hd:[.2,0]}],[3.2,'guard',{hd:[.2,0]}]],
 cams:[[0,'duel',{yaw:.3}],[.68,'clash',{yaw:.35,dist:9}],[1.1,'duel',{yaw:.35,blend:.2,room:4.5}],[2.0,'face',{on:'b',a:.5,dist:5.4}]]}),
 {hits:[{t:.78,pow:1.6},{t:1.62,type:'blade',part:'head',mark:1}],fx:[[.06,'push','a']]});
start({end:11});
