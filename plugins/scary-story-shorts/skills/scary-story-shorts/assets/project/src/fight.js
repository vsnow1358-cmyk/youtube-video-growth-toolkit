// Clean fight scenes: pose-to-pose choreography, feet that stay on the ground, weapons that really meet, hit-stop,
// blade trails, sparks, dirt, bending grass and cameras that keep both fighters readable in 9:16.
// Everything is a pure function of time, so frames can be drawn in any order.
import {T,V,clamp,lerp,ease,rng,wob,tex,mat,flat,mesh,box,cyl,group,glow,shot,when} from './core.js';
const PI=Math.PI,Q=()=>new T.Quaternion(),X=V(1,0,0);

// ======== POSES. Vectors are [out, up, forward] seen from that arm: out = away from the body.
// aM/bM = weapon arm and its blade, aO/bO = other arm, lM/lO = legs (minus = forward), tw = chest twist (plus = weapon arm pulled back),
// ln = lean (plus = forward), sd = side lean, hd = [head turn, head pitch], pitch/roll = whole body.
export const POSES={
 stand:{tw:0,ln:0,sd:0,pitch:0,roll:0,lM:.06,lO:-.06,sM:.03,sO:.03,aM:[.12,-1,.1],bM:[.15,-.75,.7],aO:[.12,-1,.05],hd:[0,0]},
 guard:{tw:.5,ln:.14,lM:.5,lO:-.5,aM:[.05,-.35,1],bM:[-.3,1,.5],aO:[-.3,-.45,1]},
 low:{tw:.6,ln:.45,lM:.9,lO:-.95,aM:[.5,-.35,.4],bM:[.3,.25,1],aO:[.2,-.5,1],hd:[0,-.3]},
 run:{tw:0,ln:.42,lM:0,lO:0,aM:[.5,-.6,-.75],bM:[.3,.2,-1],aO:[.1,-.45,1],hd:[0,-.25],run:1},
 // wind-ups (hold these for a beat) and strikes (arrive at full speed)
 windHigh:{tw:.95,ln:-.16,lM:.6,lO:-.45,aM:[.4,1,-.25],bM:[.2,.35,-1],aO:[-.2,.1,1]},
 cutDown:{tw:-.8,ln:.55,lM:1.0,lO:-1.0,aM:[-.3,-.15,1],bM:[-.2,.1,1],aO:[.8,-.5,-.6]},
 windSide:{tw:1.35,ln:.2,lM:.6,lO:-.6,aM:[1,.1,-.1],bM:[.7,.35,-1],aO:[-.2,-.1,1]},
 cutSide:{tw:-1.1,ln:.35,lM:.8,lO:-.85,aM:[-.25,.02,1],bM:[-.75,.1,.8],aO:[1,-.3,-.5]},
 windLow:{tw:1.3,ln:.5,lM:.8,lO:-.8,aM:[.7,-.7,-.4],bM:[.4,-.35,-1],aO:[-.1,-.4,1]},
 cutUp:{tw:-1.0,ln:-.15,lM:.6,lO:-.6,aM:[-.2,.7,.8],bM:[-.1,1,.45],aO:[.9,-.4,-.5]},
 windStab:{tw:1.3,ln:.12,lM:.6,lO:-.6,aM:[.6,-.35,-.6],bM:[-.1,.12,1],aO:[-.2,0,1]},
 stab:{tw:-1.1,ln:.55,lM:1.15,lO:-1.1,aM:[-.15,.02,1],bM:[-.05,.05,1],aO:[.9,-.3,-.7]},
 follow:{tw:-1.45,ln:.55,lM:.9,lO:-1,aM:[-.9,-.4,.5],bM:[-1,-.3,-.3],aO:[1,-.2,-.6]},
 sweep:{tw:-.35,ln:.05,lM:.6,lO:-.6,aM:[-.15,.12,1],bM:[0,.02,1],aO:[1,-.25,-.4]},
 blockHigh:{tw:.1,ln:-.12,lM:.6,lO:-.55,aM:[.25,.75,.75],bM:[-1,.25,.1],aO:[-.5,.7,.8]},
 blockSide:{tw:.15,ln:.05,lM:.6,lO:-.6,aM:[-.1,-.05,1],bM:[.1,1,.25],aO:[-.4,-.3,1]},
 // bare hands
 windPunch:{tw:1.3,ln:.05,lM:.6,lO:-.55,aM:[.45,-.15,-.9],aO:[-.2,.1,1]},
 punch:{tw:-1.05,ln:.42,lM:1.05,lO:-.9,aM:[-.2,.12,1],aO:[.4,-.25,-.9]},
 jab:{tw:.75,ln:.18,lM:.6,lO:-.7,aM:[.1,.05,-.3],aO:[-.2,.12,1]},
 uppercut:{tw:-.6,ln:-.2,lM:.4,lO:-.35,aM:[-.25,1,.6],aO:[.5,-.6,-.6]},
 kick:{tw:.2,ln:-.5,lM:-1.6,lO:.12,aM:[.9,-.2,-.3],aO:[.6,-.1,.7]},
 cover:{tw:0,ln:.2,lM:.6,lO:-.6,aM:[-.35,.45,1],aO:[-.35,.45,1],hd:[0,.25]},
 // defence and reactions
 limbo:{tw:.1,ln:-1.25,lM:.55,lO:-.75,aM:[.35,-.8,-.5],bM:[.15,-.5,-1],aO:[.5,-.8,-.4],hd:[0,-.1]},
 duck:{tw:.4,ln:.95,lM:1.15,lO:-1.2,aM:[.6,-.5,-.4],bM:[.4,.1,-1],aO:[.4,-.7,.6],hd:[0,-.6]},
 hurtHead:{tw:.35,ln:-.5,sd:.12,lM:.35,lO:-.65,aM:[.9,-.15,.4],bM:[1,.1,.2],aO:[.9,.1,.5],hd:[.35,-.5]},
 hurtBody:{tw:-.1,ln:.85,lM:.3,lO:-.35,aM:[.2,-.5,1],bM:[.6,-.2,.7],aO:[.2,-.5,1],hd:[0,.35]},
 knock:{tw:0,ln:-.25,pitch:-1.0,lM:-.7,lO:-.35,aM:[.6,.35,1],bM:[.8,.4,.3],aO:[.6,.5,1],hd:[0,-.2]},
 down:{tw:0,ln:0,pitch:-1.54,lM:-.12,lO:.02,aM:[1,-.5,-.1],bM:[1,0,0],aO:[1,-.3,-.1],hd:[0,-.1]},
 kneel:{tw:.1,ln:.3,lM:1.3,lO:-1.15,aM:[.25,-.9,.5],bM:[.1,-1,.3],aO:[0,-.6,.8],hd:[0,.3]},
 // big shapes
 spinCut:{tw:-.9,ln:.3,lM:.8,lO:-.8,sM:.2,sO:.2,aM:[.5,.05,1],bM:[-.3,.05,1],aO:[1,.1,-.6]},
 lungeDeep:{tw:-.7,ln:.6,lM:1.15,lO:-1.0,aM:[-.1,.05,1],bM:[0,.05,1],aO:[1,.2,-.8],hd:[0,-.4]},
 brace:{tw:.25,ln:-.3,lM:.75,lO:-1.0,sM:.25,sO:.25,aM:[-.2,.35,1],bM:[-1,.5,.1],aO:[-.6,.4,1],hd:[0,.1]},
 crouchWide:{tw:.7,ln:1.0,lM:1.0,lO:-1.25,sM:.45,sO:.45,aM:[1,.1,-.6],bM:[.4,.2,-1],aO:[.4,-1,.5],hd:[0,-.7]},
 roundKick:{tw:-.9,ln:-.55,sd:.25,lM:-1.55,lO:.15,sM:.35,aM:[1,-.1,-.6],bM:[.6,.2,-1],aO:[.4,.2,1]},
 star:{tw:.3,ln:-.2,lM:.5,lO:-.6,sM:.6,sO:.55,aM:[1,.6,.2],bM:[1,.5,-.3],aO:[1,.3,.5]},
 dive:{tw:-.3,ln:.1,pitch:2.1,lM:.7,lO:.25,aM:[-.2,.35,1],bM:[0,.2,1],aO:[.8,.5,.4],hd:[0,-.8]},
 lift:{tw:-.4,ln:-.35,lM:.4,lO:-.6,aM:[.05,1,.35],bM:[0,1,.2],aO:[.8,-.2,.3],hd:[0,-.4]},
 // air
 jump:{tw:.6,ln:.1,lM:.75,lO:-1.0,aM:[.5,.9,-.2],bM:[.3,.5,-1],aO:[.7,.2,.6]},
 tuck:{tw:.1,ln:.9,lM:-1.1,lO:-1.3,aM:[.5,-.5,.6],bM:[.8,.1,-.6],aO:[.5,-.6,.6],hd:[0,.3]},
 airCut:{tw:-.6,ln:.45,lM:.9,lO:-.6,aM:[-.25,-.05,1],bM:[-.15,-.2,1],aO:[1,.2,-.4]},
 land:{tw:.3,ln:.7,lM:.95,lO:-1.15,aM:[.9,-.1,-.3],bM:[.7,.2,-1],aO:[.1,-1,.7],hd:[0,-.45]},
};
const E={smooth:x=>x*x*(3-2*x),strike:x=>x**2.4,out:x=>1-(1-x)**3,in:x=>x*x,linear:x=>x,snap:x=>1-(1-x)**4,over:x=>{const c=1.4;return 1+(c+1)*(x-1)**3+c*(x-1)**2}};
const BASE={...POSES.stand,bO:[0,.6,1],run:0,x:0,z:0,y:0,turn:0};
const nrm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const mixDir=(a,b,k)=>{a=nrm(a);b=nrm(b);const d=clamp(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1);if(d<-.97)b=nrm([b[0]+.35,b[1]+.2,b[2]]);const w=Math.acos(clamp(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1));if(w<.01)return b;const s=Math.sin(w),p=Math.sin((1-k)*w)/s,q=Math.sin(k*w)/s;return a.map((v,i)=>v*p+b[i]*q)};

// ======== WEAPONS: grip at the origin, blade along +y. len = where the tip is.
export function blade(o={}){const L=o.len??3.4,w=o.w??.34,m=mat(o.col??0xdfe6f0,{r:.18,m:.5,e:0x39424f,ei:.5}),ed=mat(0xffffff,{r:.1,m:.3,e:0x9fb0c8,ei:.6}),gd=mat(o.guard??0xd9a02e,{r:.3,m:.5}),t=mesh(new T.ConeGeometry(w*.72,.6,4),m,0,.5+L+.28,0);t.scale.z=.34;
 const g=group(box(w,L,.12,m,0,.5+L/2,0,.04),box(.05,L,.13,ed,w/2,.5+L/2,0,0),t,cyl(.36,.36,.12,gd,0,.46,0,18),cyl(.13,.14,1.15,mat(o.grip??0x2a1c24,{r:.8}),0,-.02,0),cyl(.17,.17,.12,gd,0,-.62,0));return{g,len:.5+L+.5,base:.9,glow:o.glow??0xcfe4ff}}
export function scabbard(o={}){return{g:group(box(.36,3.8,.22,mat(o.col??0x6e1f1c,{r:.35}),0,1.5,0,.08),box(.4,.18,.26,mat(0xd9a02e,{r:.3,m:.5}),0,3.2,0,.03)),len:3.4,base:.6,glow:0xffd0b0}}
export function club(o={}){return{g:group(cyl(.34,.15,3.6,mat(o.col??0x8a5a30,{r:.8}),0,1.4,0,10),cyl(.37,.36,.3,mat(0x555b66,{r:.4,m:.5}),0,2.7,0,10)),len:3.2,base:1.6,glow:0xffe0b0}}

// ======== one fighter
export class Fighter{
 // p = Person; keys = [[seconds, 'pose', {x,z,y,turn,arc,e, ...pose overrides}], ...]; hand = weapon arm (1 or -1)
 constructor(p,keys,o={}){this.p=p;this.q=o.hand??-1;this.o=o;this.w=null;this.w2=null;this.fix=[];const add=(w,q)=>{if(!w)return null;const n=group(w.g);p.hand[q].add(n);return{...w,n}};this.w=add(o.weapon,this.q);this.w2=add(o.off,-this.q);
  let c={...BASE,x:o.x??0,z:o.z??0};this.keys=keys.map(([t,name,ov={}])=>{if(!POSES[name])throw new Error('Unknown fight pose "'+name+'". Known: '+Object.keys(POSES).join(' '));const base=name=='down'||name=='knock'?0:Math.round(c.pitch/(2*PI))*2*PI;c={...BASE,...POSES[name],x:c.x,z:c.z,y:0,arc:0,turn:c.turn,e:null,pitch:base+(POSES[name].pitch??0),...ov};return{t,name,c}})}
 // Motion runs through the poses on cubic curves: it only stops where a pose is repeated or a direction reverses.
 build(){const K=this.keys,C=['tw','ln','sd','pitch','roll','lM','lO','sM','sO','run','turn','x','z','y'],flat=c=>[...C.map(n=>c[n]??0),...c.hd,...nrm(c.aM),...nrm(c.aO),...nrm(c.bM??[0,.6,1]),...nrm(c.bO??[0,.6,1])],P=K.map(k=>flat(k.c)),S=[];
  for(let i=0;i<K.length-1;i++){const d=Math.max(1e-3,K[i+1].t-K[i].t);S.push(P[i].map((v,k)=>(P[i+1][k]-v)/d))}
  const T0=P.map((p,i)=>p.map((_,k)=>{const a=S[i-1]?.[k],b=S[i]?.[k];if(a==null||b==null||a*b<=0)return 0;const m=(a+b)/2,l=2.6*Math.min(Math.abs(a),Math.abs(b));return Math.sign(m)*Math.min(Math.abs(m),l)}));
  const AB={out:[2.6,0],snap:[3,0],in:[0,2.2],linear:[1,1],smooth:[0,0],strike:[.1,2.5],over:[2.6,-.5]};this.S=K.slice(0,-1).map((k,i)=>{const b=K[i+1],d=b.t-k.t,strike=/^(cut|stab|sweep|punch|jab|upper|kick|airCut|spinCut|roundKick)/.test(b.name),q=AB[b.c.e??(strike?'strike':'')],m0=q?S[i].map(v=>v*q[0]):T0[i].slice(),m1=q?S[i].map(v=>v*q[1]):T0[i+1].slice();
   const y=13,s=S[i][y];m0[y]=s>0?2*s:0;m1[y]=s<0?2*s:0;return{d,p0:P[i],p1:P[i+1],m0,m1}});this.P=P;this.C=C}
 raw(t){if(!this.S)this.build();const K=this.keys;let i=0;while(i<K.length-1&&K[i+1].t<=t)i++;const o={},s=this.S[i];let v;if(!s||t<=K[i].t)v=this.P[i];else{const u=clamp((t-K[i].t)/s.d),u2=u*u,u3=u2*u,a=2*u3-3*u2+1,b=(u3-2*u2+u)*s.d,c=3*u2-2*u3,e=(u3-u2)*s.d;v=s.p0.map((x,k)=>a*x+b*s.m0[k]+c*s.p1[k]+e*s.m1[k]);v[13]+=(K[i+1].c.arc??0)*4*u*(1-u)}
  this.C.forEach((n,k)=>o[n]=v[k]);if(!(this.low??=K.some(k=>k.c.y<0)))o.y=Math.max(0,o.y);const V3=k=>{const a=v.slice(k,k+3);return Math.hypot(...a)<.12?[.6,.1,.3]:a};o.hd=[v[14],v[15]];o.aM=V3(16);o.aO=V3(19);o.bM=V3(22);o.bO=V3(25);return o}
 headPos(t){return this.smooth(t,()=>this.at('head'))}
 handPos(t){return this.smooth(t,()=>this.hand())}
 smooth(t,f){const v=V();for(let i=-2;i<=2;i++){this.pose(t+i*.04,0);v.add(f())}this.pose(t,0);return v.multiplyScalar(.2)}
 pos(t){const r=this.raw(t);return V(r.x,r.y,r.z)}
 // face the other fighter; averaged over a short window so nobody snaps round when they swap sides
 yaw(t){if(this.o.face!=null)return this.o.face;if(!this.foe)return 0;let x=0,z=0;for(let i=-3;i<=3;i++){const a=this.raw(t+i*.05),b=this.foe.raw(t+i*.05),d=Math.hypot(b.x-a.x,b.z-a.z)||1;x+=(b.x-a.x)/d;z+=(b.z-a.z)/d}return Math.atan2(x,z+1e-4)}
 armQ(side,a,b){const s=side,d=V(a[0]*s,a[1],a[2]).normalize(),B=V(b[0]*s,b[1],b[2]).normalize(),y=d.clone().negate();let z=B.clone().addScaledVector(d,-B.dot(d));if(z.lengthSq()<.004)z=V(0,1,0).addScaledVector(d,-d.y);if(z.lengthSq()<.004)z=V(0,0,1).addScaledVector(d,-d.z);z.normalize();const x=y.clone().cross(z);return[Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z)),Math.atan2(B.dot(z),B.dot(y))]}
 pose(t,live=0){const p=this.p,q=this.q,r=this.raw(t),L=this.raw(t-.028),br=wob(live*1.4,q*3)*.025;                     // arms trail the body by one frame: that is what makes it look fluid
  let dx=0,dz=0;for(const f of this.fix){const k=ease(f.t-.22,f.t-.02,t)*(1-ease(f.t+.05,f.t+.45,t));dx+=f.x*k;dz+=f.z*k}
  const yaw=this.yaw(t);p.g.position.set(r.x+dx,0,r.z+dz);p.g.rotation.set(0,yaw+r.turn,0);p.hips.rotation.set(r.pitch,0,r.roll);
  p.body.rotation.set(r.ln+br,r.tw*-q,r.sd*q);const along=r.x*Math.sin(yaw)+r.z*Math.cos(yaw),ph=Math.sin(along*.98)*1.08*r.run;
  p.leg[q].position.y=p.leg[-q].position.y=0;p.leg[q].rotation.set(r.lM+ph,0,(r.sM??0)*q);p.leg[-q].rotation.set(r.lO-ph,0,-(r.sO??0)*q);
  p.head.rotation.set(clamp(r.hd[1]-r.ln*.6,-1,.7),clamp(r.hd[0]+r.tw*q*.85,-1.15,1.15),0);
  const sw=r.run*Math.cos(along*.98);const put=(side,a,b,w)=>{const[u,h]=this.armQ(side,a,b);p.arm[side].quaternion.copy(u);if(w)w.n.rotation.set(h,0,0);if(p.hq)p.fist[side].rotation.x=w?h:PI/2};
  put(q,this.w?L.aM:[L.aM[0],L.aM[1],lerp(L.aM[2],-ph,r.run)],L.bM,this.w);put(-q,[L.aO[0],L.aO[1],lerp(L.aO[2],ph,r.run*.8)],L.bO,this.w2);
  // put the lowest corner of the body exactly on the floor, then lift by y
  p.hips.position.set(0,0,0);p.hips.updateMatrix();let m=1e9;const c=V(),M=p.hips.matrix;if(p.hq){p.posed=1;p.bend();m=p.lowest(M,c)}else for(const s of[-1,1]){p.leg[s].updateMatrix();const N=M.clone().multiply(p.leg[s].matrix);for(const a of[-.49,.49])for(const b of[-.49,.49])m=Math.min(m,c.set(a,-2,b).applyMatrix4(N).y)}
  p.body.updateMatrix();const N=M.clone().multiply(p.body.matrix);for(const a of[-1,1])for(const b of[-.5,.5]){for(const y of[.02,2])m=Math.min(m,c.set(a,y,b).applyMatrix4(N).y);m=Math.min(m,c.set(a*.6,3.2,b*1.2).applyMatrix4(N).y)}
  p.hips.position.y=-m+r.y+Math.abs(sw)*.16*r.run;p.g.updateMatrixWorld(true);return r}
 hand(side=this.q){return V(0,-.2,0).applyMatrix4(this.p.hand[side].matrixWorld)}
 at(part){const p=this.p;return part=='head'?V(0,.6,0).applyMatrix4(p.head.matrixWorld):part=='foot'?V(0,-2,.1).applyMatrix4(p.leg[this.q].matrixWorld):V(0,1.2,0).applyMatrix4(p.body.matrixWorld)}
 tip(w=this.w,d=w.len){return V(0,d,0).applyMatrix4(w.n.matrixWorld)}
 // turn arm + wrist so the blade passes exactly through a world point. k = strength
 aim(P,k,side=this.q){const w=side==this.q?this.w:this.w2,p=this.p,arm=p.arm[side];if(k<=0)return;const S=V().applyMatrix4(arm.matrixWorld),inv=p.body.matrixWorld.clone().invert(),u=P.clone().applyMatrix4(inv).sub(arm.position),D=u.length();u.normalize();
  const l=1.42;let d,h;if(w){d=clamp(w.len*.6,Math.abs(D-l)+.15,D+l-.15);d=clamp(d,w.base,w.len-.2);const c=clamp((l*l+d*d-D*D)/(2*l*d),-1,1);h=Math.acos(c)}else{d=0;h=PI/2}
  const pl=w?V(0,-l+d*Math.cos(h),d*Math.sin(h)):V(0,-1,0),e1=pl.normalize(),n0=X.clone().applyQuaternion(arm.quaternion),n=n0.addScaledVector(u,-n0.dot(u)).normalize(),A=new T.Matrix4().makeBasis(e1,X,e1.clone().cross(X)),B=new T.Matrix4().makeBasis(u,n,u.clone().cross(n)),R=Q().setFromRotationMatrix(B.multiply(A.transpose()));
  arm.quaternion.slerp(R,k);if(w){w.n.rotation.x=lerp(w.n.rotation.x,h,k);if(p.hq)p.fist[side].rotation.x=w.n.rotation.x}arm.updateMatrixWorld(true)}
}

// ======== effects
// a sharp glint: long thin rays from a tiny white core
const starTex=()=>tex(512,512,g=>{const r=rng(5);g.translate(256,256);const G=g.createRadialGradient(0,0,0,0,0,250);G.addColorStop(0,'rgba(255,255,255,1)');G.addColorStop(.25,'rgba(255,250,235,.95)');G.addColorStop(1,'rgba(255,235,190,0)');g.fillStyle=G;const L=[250,120,175,95,235,110,160,100];L.forEach((l,i)=>{const a=i/8*6.283+.35+(r()-.5)*.12,w=i%2?5:9;g.beginPath();g.moveTo(Math.cos(a+1.57)*w,Math.sin(a+1.57)*w);g.lineTo(Math.cos(a)*l,Math.sin(a)*l);g.lineTo(Math.cos(a-1.57)*w,Math.sin(a-1.57)*w);g.fill()});const H=g.createRadialGradient(0,0,0,0,0,60);H.addColorStop(0,'rgba(255,255,255,1)');H.addColorStop(.35,'rgba(255,240,200,.75)');H.addColorStop(1,'rgba(255,200,110,0)');g.fillStyle=H;g.beginPath();g.arc(0,0,60,0,7);g.fill()});
const spr=(map,c,add=1)=>new T.Sprite(new T.SpriteMaterial({map,color:c,transparent:true,depthWrite:false,depthTest:false,fog:false,blending:add?T.AdditiveBlending:T.NormalBlending}));
function streaks(n,cols,seed,pow,floor=-99){const r=rng(seed),g=group(),A=[],G=17;for(let i=0;i<n;i++){const m=mesh(new T.BoxGeometry(.045,1,.045),flat(cols[i%cols.length],{fog:false}),0,0,0,false),a=r()*6.283,b=(r()-.3)*1.7,s=(3+r()*9)*pow;m.userData={v:V(Math.cos(a)*Math.cos(b)*s,Math.sin(b)*s+2.4,Math.sin(a)*Math.cos(b)*s*.6),l:.28+r()*.55};A.push(m);g.add(m)}g.visible=false;
 return{g,burst(t){g.visible=t>0&&t<.85;if(g.visible)for(const m of A){const{v,l}=m.userData,k=t/l;m.visible=k<1;if(k<1){let y=v.y*t-G*t*t/2,vy=v.y-G*t;if(y<floor){const h=(v.y+Math.sqrt(Math.max(0,v.y*v.y-2*G*floor)))/G,u=t-h,w=(G*h-v.y)*.42;y=floor+Math.max(0,w*u-G*u*u/2);vy=w-G*u}m.position.set(v.x*t,y,v.z*t);const d=V(v.x,vy,v.z),L=d.length();m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.scale.set(1-k*.6,Math.max(.06,Math.min(.55,L*.05)*(1-k*.7)),1-k*.6)}}}}}
// flying lumps of earth plus a puff: for push-offs, landings and slams
export function dirt(n=22,o={}){const r=rng(o.seed??3),g=group(),A=[],cs=(o.cols??[0x6b4a2c,0x8a6238,0x4c3520]).map(c=>mat(c,{r:1}));for(let i=0;i<n;i++){const m=mesh(new T.DodecahedronGeometry((.07+r()*.17)*(o.size??1),0),cs[i%cs.length]),a=(o.dir??0)+(r()-.5)*(o.wide??1.8);m.userData={v:V(Math.sin(a)*(3+r()*6),3+r()*7,Math.cos(a)*(3+r()*6)).multiplyScalar(o.pow??1),w:r()*14};A.push(m);g.add(m)}const P=[...Array(5)].map((_,i)=>{const s=spr(glowPuff(),o.puff??0xd8c8a0,0);s.material.depthTest=true;g.add(s);return s});g.visible=false;
 return{g,burst(t){g.visible=t>0&&t<1.3;if(!g.visible)return;for(const m of A){const v=m.userData.v,y=v.y*t-13*t*t;m.position.set(v.x*t,Math.max(.05,y+.1),v.z*t);if(y<-.2){m.visible=false}else{m.visible=true;m.rotation.set(m.userData.w*t,m.userData.w*t*.7,0)}}P.forEach((s,i)=>{const a=(o.dir??0)+(i-2)*.5,k=clamp(t/.7);s.position.set(Math.sin(a)*(.4+k*2),.35+k*.7,Math.cos(a)*(.4+k*2));s.scale.setScalar(.8+k*2.2);s.material.opacity=.34*(1-k)})}}}
const glowPuff=()=>tex(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});
const brush=()=>tex(8,128,(g,w,h)=>{const r=rng(21);g.clearRect(0,0,w,h);for(let y=0;y<h;y++){const u=1-(y+.5)/h,L=(c,s)=>Math.exp(-(((u-c)/s)**2));g.fillStyle=`rgba(255,255,255,${clamp(L(.022,.016)+L(.075,.007)*.55+L(.15,.008)*.38+L(.27,.006)*.26+L(.42,.006)*.16+.035*(1-u))})`;g.fillRect(0,y,w,1)}});let brushT;
function ribbon(c,n0=26){const n=(n0-1)*4+1,g=new T.BufferGeometry(),P3=new Float32Array(n*6),C4=new Float32Array(n*8),UV=new Float32Array(n*4);for(let i=0;i<n;i++){UV[i*4]=i/n;UV[i*4+1]=0;UV[i*4+2]=i/n;UV[i*4+3]=1}g.setAttribute('position',new T.BufferAttribute(P3,3));g.setAttribute('color',new T.BufferAttribute(C4,4));g.setAttribute('uv',new T.BufferAttribute(UV,2));const ix=[];for(let i=0;i<n-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(ix);const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,map:brushT??=brush(),transparent:true,side:T.DoubleSide,depthWrite:false,fog:false,toneMapped:false}));m.frustumCulled=false;const col=new T.Color(c);
 // P = [blade middle, tip] from now back in time, v = tip speed at each sample: only the fast part of a swing leaves a mark
 return{m,n:n0,set(P0,v0){const at=(A,x)=>{const i=Math.min(n0-2,x|0),f=x-i,k=j=>A[clamp(j,0,n0-1)];return[k(i-1),k(i),k(i+1),k(i+2),f]},cr=(a,b,c,d,f)=>.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3),P=[],v=[];for(let i=0;i<n;i++){const[a,b,c,d,f]=at(P0,i/4),q=j=>V(cr(a[j].x,b[j].x,c[j].x,d[j].x,f),cr(a[j].y,b[j].y,c[j].y,d[j].y,f),cr(a[j].z,b[j].z,c[j].z,d[j].z,f));P.push([q(0),q(1)]);const w=at(v0,i/4);v.push(lerp(w[1],w[2],w[4]))}const p=g.attributes.position,q=g.attributes.color;let any=0;P.forEach(([a,b],i)=>{p.setXYZ(i*2,a.x,a.y,a.z);p.setXYZ(i*2+1,b.x,b.y,b.z);const f=clamp((v[i]-16)/26)*(1-i/(n-1))**.9;any=Math.max(any,f);q.setXYZW(i*2,col.r,col.g,col.b,f*.8);q.setXYZW(i*2+1,lerp(col.r,1,.7),lerp(col.g,1,.7),lerp(col.b,1,.7),f)});m.visible=any>.02;p.needsUpdate=q.needsUpdate=true}}}
// scarf ends / sash: a cloth strip that follows where the neck was a moment ago, so every move leaves a flowing line
function scarf(o){const n=11,g=new T.BufferGeometry(),P3=new Float32Array(n*6);g.setAttribute('position',new T.BufferAttribute(P3,3));const ix=[];for(let i=0;i<n-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(ix);const m=new T.Mesh(g,new T.MeshStandardMaterial({color:o.col??0xe0a020,roughness:.8,side:T.DoubleSide}));m.castShadow=true;m.frustumCulled=false;
 return{m,n,o,set(P,back,t){const p=g.attributes.position,w=(o.w??.52);P.forEach((a,i)=>{const u=i/(n-1),L=(o.len??3.4)*u,x=a.x+back.x*L*.8,y=Math.max(.15,a.y-L*(.42+.2*Math.sin(t*3.1+(o.s??0)))+Math.sin(t*7-u*5+(o.s??0))*.22*u),z=a.z+back.z*L*.8+Math.sin(t*5.3-u*4+(o.s??0)*2)*.3*u,h=w*(.5+.1*u);p.setXYZ(i*2,x,y+h,z+.05);p.setXYZ(i*2+1,x,y-h*.4,z-.05)});p.needsUpdate=true;g.computeVertexNormals()}}}
export function cutMark(){const m=mesh(new T.PlaneGeometry(.5,.14),flat(0xc01818,{a:1,map:tex(128,32,g=>{g.fillStyle='#fff';g.beginPath();g.moveTo(2,26);g.quadraticCurveTo(64,6,126,4);g.quadraticCurveTo(64,16,2,26);g.fill()})}),.4,.62,.5,false);m.rotation.y=.66;m.visible=false;return m}

// ======== places: open, empty and colourful, so two bodies read at once. kinds: meadow sand snow night storm dusk
// options: grass:1 (force grass), deck:true (no ground: add your own floor, e.g. a tower top; the hills drop far below)
const LAND={meadow:{sky:[0x1f7fe0,0xbfe6fb],g:0x6fb52c,g2:0xa6d63a,hill:0x7fc23a,puff:0xd8d0a0},sand:{sky:[0x3f8fd8,0xfbe3b8],g:0xd9b06a,g2:0xecd08c,hill:0xc99a58,puff:0xf0dcb0},snow:{sky:[0x5b86c8,0xe8f2fb],g:0xdfe9f4,g2:0xffffff,hill:0xc2d4ea,puff:0xffffff},night:{sky:[0x0c1440,0x4a4a9a],g:0x2f5a58,g2:0x4f8a78,hill:0x26405a,puff:0x8a92c0},storm:{sky:[0x243048,0x7f93aa],g:0x44604a,g2:0x6a8a5a,hill:0x3a4c5c,puff:0xa8b4c0},dusk:{sky:[0x3b2f86,0xff9e62],g:0x8a6a5a,g2:0xb08a70,hill:0x4a3a6a,puff:0xe8d0c0}};
export const ARENA=(kind='meadow',o={})=>({sky:LAND[kind].sky,bg:undefined,fog:[LAND[kind].sky[1],70,210],hemi:[0xe6f2ff,0x9aa070,kind=='night'?1.15:kind=='storm'?1.25:1.45],key:[kind=='night'?0xc8d4ff:0xfff2d6,2.7,[7,15,10]],rim:[0xffffff,1.1,[-8,9,-9]],sat:1.06,vig:.22,shadow:14,...o});
export function arena(kind='meadow',o={}){const K=LAND[kind],r=rng(4),g=group(),U={uT:{value:0},uP:{value:[V(99,0,99),V(99,0,99)]}};
 const gm=mat(0xffffff,{r:1,map:tex(512,512,(c,w,h)=>{const q=rng(2),A=new T.Color(K.g),B=new T.Color(K.g2);c.fillStyle='#'+A.getHexString();c.fillRect(0,0,w,h);for(let i=0;i<260;i++){const x=q()*w,y=q()*h,s=20+q()*70,d=c.createRadialGradient(x,y,0,x,y,s),k=A.clone().lerp(B,q());d.addColorStop(0,`rgba(${k.r*255|0},${k.g*255|0},${k.b*255|0},.0)`);c.globalAlpha=.25;c.fillStyle='#'+A.clone().lerp(B,q()).getHexString();c.beginPath();c.ellipse(x,y,s,s*.3,0,0,7);c.fill()}c.globalAlpha=1},[10,10])});
 const fl=mesh(new T.PlaneGeometry(420,420),gm);fl.rotation.x=-PI/2;if(o.deck)fl.position.y=-60;g.add(fl);
 for(let i=0;i<9;i++){const s=mesh(new T.SphereGeometry(26+r()*20,24,12),mat(K.hill,{r:1}),(i-4)*40+r()*16,-16-r()*8-(o.deck?34:0),(i%2?-1:1)*(120+r()*20),false);s.scale.y=.75;g.add(s)}
 const C0=new T.Color(K.sky[0]),C1=new T.Color(K.sky[1]),dome=new T.Mesh(new T.SphereGeometry(230,48,24),new T.MeshBasicMaterial({side:T.BackSide,fog:false,depthWrite:false,map:tex(2048,1024,(c,w,h)=>{const q=rng(o.seed??8),G=c.createLinearGradient(0,0,0,h/2);G.addColorStop(0,'#'+C0.clone().multiplyScalar(.8).getHexString());G.addColorStop(.8,'#'+C0.getHexString());G.addColorStop(1,'#'+C1.getHexString());c.fillStyle=G;c.fillRect(0,0,w,h);c.fillStyle='#'+C1.getHexString();c.fillRect(0,h/2,w,h/2);c.lineCap='round';
  const col=kind=='night'?'170,176,240':kind=='storm'?'190,204,222':kind=='dusk'?'255,214,190':'255,255,255';const cv=document.createElement('canvas');cv.width=w;cv.height=h;const k2=c;c=cv.getContext('2d');for(let i=0;i<64;i++){const v=q()**.6,X0=q()*w,Y0=h*.1+v*h*.37,L=(130+q()*330)*(1.25-v*.6),tilt=(q()-.5)*.24,bow=(q()-.5)*46,n=70+q()*70,th=(14+q()*30)*(1.2-v*.65);for(let k=0;k<n;k++){const x=(q()+q()+q())/3-.5,l=L*(.06+q()*.3),y=(q()-.5)*th*2*(1-Math.abs(x)*1.5),px=X0+x*L*1.7,py=Y0+y+tilt*x*L+bow*x*x*4;c.strokeStyle=`rgba(${col},${.03+q()*.13})`;c.lineWidth=1+q()*q()*th*.42;for(const wrap of[-w,0,w]){c.beginPath();c.moveTo(px-l/2+wrap,py+tilt*20);c.quadraticCurveTo(px+wrap,py-(q()*7),px+l/2+wrap,py-tilt*20);c.stroke()}}}k2.filter='blur(3px)';k2.drawImage(cv,0,0);k2.filter='none'})}));dome.renderOrder=-5;dome.rotation.y=o.spin??0;dome.position.y=-4;g.add(dome);
 if(!o.deck&&(kind=='meadow'||kind=='night'||kind=='storm'||o.grass)){const n=o.n??9000,R=o.r??20,bg=new T.PlaneGeometry(.11,.62,1,3);bg.translate(0,.31,0);const p=bg.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*(1-p.getY(i)/.66));const m=new T.MeshStandardMaterial({color:0xffffff,roughness:1,side:T.DoubleSide});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='uniform float uT;uniform vec3 uP[2];\n'+s.vertexShader.replace('#include <project_vertex>',`vec4 wp=modelMatrix*instanceMatrix*vec4(transformed,1.);float hh=position.y*position.y*2.6;wp.x+=(sin(wp.x*.5+wp.z*.35-uT*3.2)*.16+.1)*hh;for(int i=0;i<2;i++){vec2 d=wp.xz-uP[i].xz;float l=length(d);float f=smoothstep(2.1,.3,l)*smoothstep(2.2,0.,uP[i].y);wp.xz+=normalize(d+.001)*f*hh*1.1;wp.y-=f*hh*.55;}vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;`)};
  const I=new T.InstancedMesh(bg,m,n),D=new T.Object3D(),A=new T.Color(K.g),B=new T.Color(K.g2),c=new T.Color();for(let i=0;i<n;i++){const a=r()*6.283,d=Math.sqrt(r())*R;D.position.set(Math.cos(a)*d,0,Math.sin(a)*d);D.rotation.y=r()*3;const s=(.55+r()*.75)*(o.tall??1);D.scale.set(1,s,1);D.updateMatrix();I.setMatrixAt(i,D.matrix);I.setColorAt(i,c.copy(A).lerp(B,r()).multiplyScalar(.8+r()*.35))}I.frustumCulled=false;I.receiveShadow=true;g.add(I)}
 return{g,U,puff:K.puff,tick(t){U.uT.value=t}}}

// ======== the fight
// spec: {a,b:Person, A,B:keys, wa,wb,wa2,wb2:weapons, handA,handB, xa,xb, hits:[...], fx:[...], cams:[...], arena}
// hit: {t, by:'a'|'b', type:'clash'|'blade'|'fist'|'foot', part:'head'|'body'|'guard', pow:1, stop:.08, at:[x,y,z], mark:1}
export function fight(st,s){
 const F={a:new Fighter(s.a,s.A,{weapon:s.wa,off:s.wa2,hand:s.handA,x:s.xa??-2.4,z:s.za,face:s.faceA}),b:new Fighter(s.b,s.B,{weapon:s.wb,off:s.wb2,hand:s.handB??1,x:s.xb??2.4,z:s.zb,face:s.faceB})};F.a.foe=F.b;F.b.foe=F.a;
 st.add(s.a,s.b);const ar=s.arena;if(ar)st.add(ar);
 const H=(s.hits??[]).map(h=>({type:'clash',part:'body',pow:1,stop:h.type=='clash'||!h.type?.045:.075,...h})).sort((x,y)=>x.t-y.t);
 // hit-stop: freeze on contact, then catch up, so the shot stays locked to the voice
 const warp=t=>{for(let i=0;i<H.length;i++){const h=H[i],e=h.t+.03,r=Math.min(.3,((H[i+1]?.t??1e9)-e-h.stop)*.8);if(t>e&&t<e+h.stop)return e+(t-e)*.05;if(t>=e+h.stop&&t<e+h.stop+r)return lerp(e+h.stop*.05,e+h.stop+r,(t-e-h.stop)/r)}return t};
 const both=t=>{F.a.pose(t,t);F.b.pose(t,t)};
 // meeting points, solved once
 for(const h of H){const A=F[h.by??'a'],B=A==F.a?F.b:F.a;h.A=A;h.B=B;both(h.t);
  if(h.type=='clash'){const m=A.at('body').lerp(B.at('body'),.5);const y=(A.hand().y+B.hand().y)/2+.9;h.P=h.at?V(...h.at):V(m.x,clamp(y,1.4,14),m.z);h.pair=1}
  else{const T0=h.part=='guard'?B.hand():B.at(h.part=='head'?'head':'body'),dir=T0.clone().sub(A.at('body'));dir.y=0;dir.normalize();const surf=h.part=='head'?.62:h.part=='guard'?.4:.75;h.P=T0.clone().addScaledVector(dir,-surf);
   if(h.type=='blade'&&A.w)h.reach=1;else{const from=h.type=='foot'?A.at('foot'):null;if(h.type=='foot'){const g=h.P.clone().sub(from);A.fix.push({t:h.t,x:dir.x*(g.x*dir.x+g.z*dir.z),z:dir.z*(g.x*dir.x+g.z*dir.z)});h.P.y=from.y}else{const S=V().applyMatrix4(A.p.arm[A.q].matrixWorld),dy=h.P.y-S.y,need=Math.sqrt(Math.max(.6,1.85*1.85-dy*dy)),D=V(h.P.x-S.x,0,h.P.z-S.z),d=D.length()-need;D.normalize();A.fix.push({t:h.t,x:D.x*d,z:D.z*d});h.reach=1}}}}
 const cl=(h,t)=>ease(h.t-(h.lead??.09),h.t,t)*(1-ease(h.t+.05,h.t+(h.hold??.16),t));
 const rig=(t,live)=>{F.a.pose(t,live);F.b.pose(t,live);for(const h of H){const k=cl(h,t);if(k<=0)continue;if(h.type=='clash'){h.A.aim(h.P,k,h.offA?-h.A.q:h.A.q);h.B.aim(h.P,k,h.offB?-h.B.q:h.B.q)}else if(h.reach)h.A.aim(h.P,k,h.off?-h.A.q:h.A.q)}};
 // effects
 const st0=starTex();H.forEach((h,i)=>{const gold=h.type=='clash';h.star=spr(st0,gold?0xffe2b0:0xffffff,1);h.core=spr(st0,0xffffff,1);h.sp=streaks(Math.round((gold?34:16)*h.pow),gold?[0xffd890,0xfff2cc,0xffffff,0xffb050]:[0xffffff,0xfff0c0],i+3,.8+h.pow*.3,.05-h.P.y);h.ring=mesh(new T.RingGeometry(.86,1,40),flat(0xffffff,{a:.8,fog:false}),0,0,0,false);h.ring.material.depthWrite=false;for(const o of[h.star,h.core,h.sp.g,h.ring]){o.visible=false;st.scene.add(o);o.position.copy(h.P)}h.li=i<3?st.light(0xffb040,0,h.P.x,h.P.y,h.P.z,14):null;if(h.mark){h.cut=cutMark();h.B.p.head.add(h.cut)}});
 const X_=(s.fx??[]).map(([t,kind,who,o={}],i)=>{const f=F[who],p=f.pos(t),y=f.yaw(t),d=dirt(o.n??24,{seed:i+2,dir:kind=='push'?y+PI:0,wide:kind=='push'?1.5:6.3,pow:o.pow??1,cols:o.cols,size:o.size,puff:ar?.puff});d.g.position.set(p.x-(kind=='push'?Math.sin(y)*1.2:0),0,p.z-(kind=='push'?Math.cos(y)*1.2:0));st.add(d.g);return{t,d,pow:o.pow??1}});
 const R=[];for(const f of[F.a,F.b])for(const w of[f.w,f.w2])if(w){const r=ribbon(w.glow);st.scene.add(r.m);R.push({f,w,r})}
 const SC=[];for(const[f,o]of[[F.a,s.scarfA],[F.b,s.scarfB]])if(o)for(const q of[0,1]){const c=scarf({...o,s:q*2,len:(o.len??3.4)*(q?.8:1),w:o.w});st.scene.add(c.m);SC.push({f,c,q})}
 // cameras: [seconds, kind, {blend, ...}]. All of them look at smoothed positions, so nothing jitters.
 const mid=t=>{const m=V();for(let i=-3;i<=3;i++)m.add(F.a.pos(t+i*.07)).add(F.b.pos(t+i*.07));return m.multiplyScalar(1/14)};
 const gap=t=>{let g=0;for(let i=-3;i<=3;i++){const a=F.a.pos(t+i*.07),b=F.b.pos(t+i*.07);g+=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)}return g/7};
 // close clash camera: glides from one meeting point to the next, never jumps
 const hitPos=t=>{const L=H.slice().sort((a,b)=>a.t-b.t);let i=0;while(i<L.length-1&&L[i+1].t<=t)i++;const a=L[i],b=L[i+1];if(!b||t<=a.t)return a.P.clone();const g=Math.min(.08,(b.t-a.t)*.2);return a.P.clone().lerp(b.P,ease(a.t+g,b.t-g*.5,t))};
 const C=s.cams??[[0,'duel']];const asp=9/16;
 const view=(c,t)=>{const[t0,kind,o={}]=c,n=C[C.indexOf(c)+1]?.[0]??s.len??t0+2,u=clamp((t-t0)/(n-t0)),fov=o.fov??46,m=mid(t),flip=o.flip?-1:1,yw=(o.yaw??.32)*flip+(o.orbit??0)*(u-.5);
  const who=F[o.on??'a'],pw=(()=>{const v=V();for(let i=-3;i<=3;i++)v.add(who.pos(t+i*.05));return v.multiplyScalar(1/7)})();
  if(kind=='duel'||kind=='low'||kind=='high'){const g=gap(t),w=Math.max(g*Math.cos(yw)+(o.room??3.3),4.6),tall=Math.max(6.6,m.y*2+6.6),d=Math.max(w/2/(Math.tan(fov*PI/360)*asp),tall/2/Math.tan(fov*PI/360))*(o.zoom??1)*lerp(1.05,1,u),h=kind=='low'?.7:kind=='high'?8:3.1;return{p:V(m.x+Math.sin(yw)*d,h+m.y*.4+(o.up??0),m.z+Math.cos(yw)*d),l:V(m.x,(kind=='low'?3.5:2.75)+m.y*.8+(o.lift??0),m.z),fov}}
  // HOME camera: one distance for the whole take, whole bodies, low, a landmark behind and floor in front. Follows softly.
  if(kind=='home'){let g=0;const e=Math.min(n,t0+8);for(let q=t0;q<=e;q+=.1)g=Math.max(g,Math.abs(F.a.pos(q).x-F.b.pos(q).x)*Math.cos(yw)+Math.abs(F.a.pos(q).z-F.b.pos(q).z)*Math.abs(Math.sin(yw)));const c=V();for(let i=-6;i<=6;i++)c.add(F.a.pos(t+i*.11)).add(F.b.pos(t+i*.11));c.multiplyScalar(1/26);const wd=clamp(g+(o.room??3.6),7.4,o.max??14),d=(o.dist??wd/2/(Math.tan(fov*PI/360)*asp))*lerp(1.03,.97,u),h=o.h??1.7;return{p:V(c.x+Math.sin(yw)*d,h+c.y*.25,c.z+Math.cos(yw)*d),l:V(c.x+(o.side??0),(o.lift??4.6)+c.y*.45,c.z),fov}}
  // tiny people in a huge place. from = where the camera is, relative to the fighters
  if(kind=='vista'){const p=V(...(o.from??[4,2.2,34])),q=V(...(o.to??[(o.from??[4])[0]*.7,(o.from??[4,2.2])[1],(o.from??[0,0,34])[2]*.93]));return{p:p.lerp(q,ease(0,1,u)).add(V(m.x,0,m.z)),l:V(m.x+(o.lx??0),o.ly??8,m.z),fov:o.fov??44}}
  if(kind=='clash'){const P=hitPos(t),d=(o.dist??7.5)*lerp(1,.9,u);return{p:V(P.x+Math.sin(yw)*d,P.y+.3,P.z+Math.cos(yw)*d),l:P.clone().add(V(0,o.lift??.1,0)),fov}}
  const y=who.yaw(t),f=V(Math.sin(y),0,Math.cos(y)),sd=V(Math.cos(y),0,-Math.sin(y));
  if(kind=='feet')return{p:pw.clone().addScaledVector(f,-(o.dist??6)-u*.4).addScaledVector(sd,(o.side??1.5)*flip).add(V(0,.6-pw.y,0)),l:pw.clone().addScaledVector(f,5).add(V(0,2.3-pw.y,0)),fov:o.fov??56};
  if(kind=='over')return{p:pw.clone().addScaledVector(f,-(o.dist??5.2)+u*.4).addScaledVector(sd,(o.side??2.3)*flip).add(V(0,o.h??5.4,0)),l:pw.clone().addScaledVector(f,3.2).add(V(0,3.3,0)),fov:o.fov??50};
  if(kind=='face'){const h=who.at('head'),b=pw.clone().add(V(0,(o.hy??4.55),0)),c0=o.track?h:b,d=(o.dist??5.2)-u*.35;return{p:c0.clone().addScaledVector(f,d*Math.cos(o.a??.45)).addScaledVector(sd,d*Math.sin(o.a??.45)*flip),l:c0,fov:o.fov??40}}
  if(kind=='spot'){const e=ease(0,1,u);return{p:V(...o.from).lerp(V(...(o.to??o.from)),e),l:V(...o.look).lerp(V(...(o.lookTo??o.look)),e),fov}}
  if(kind=='sky'){const d=o.dist??13;return{p:V(pw.x+Math.sin(yw)*d,.8,pw.z+Math.cos(yw)*d),l:V(pw.x,pw.y+2.6,pw.z),fov:o.fov??48}}
  const hd=()=>{const v=V();return v.copy(pw).add(V(0,o.hy??4.5,0))};
  // chest-up two-shot, close, one fighter nearer the lens
  if(kind=='mid'){const d=(o.dist??9.2)*lerp(1.04,.95,u)+Math.max(0,gap(t)-4.6)*.9,y0=m.y*.85+(o.h??3.55);return{p:V(m.x+Math.sin(yw)*d,y0-(o.drop??.9),m.z+Math.cos(yw)*d),l:V(m.x+(o.side??0),y0+(o.lift??.15),m.z),fov:o.fov??47}}
  // a face low in the picture with a blade passing over it
  if(kind=='under'){const c=who.headPos(t),d=o.dist??5.6;return{p:c.clone().addScaledVector(f,(o.fwd??.7)).add(V(0,(o.up??.75)-u*.15,(o.flip?-1:1)*d)),l:c.clone().addScaledVector(f,o.fwd??.7).add(V(0,o.lift??.5,0)),fov:o.fov??44}}
  // the space between two close bodies: hands and weapons fly through it
  if(kind=='gap'){const d=o.dist??6.2;return{p:V(m.x+Math.sin(yw)*d,m.y+(o.h??3.5)-.4,m.z+Math.cos(yw)*d),l:V(m.x,m.y+(o.h??3.5)+(o.lift??.2),m.z),fov:o.fov??44}}
  if(kind=='hand'){const h=who.handPos(t),d=(o.dist??4.2)-u*.2;return{p:h.clone().addScaledVector(f,(o.fwd??1.3)).add(V(0,o.up??-.15,(o.flip?-1:1)*d)),l:h.clone().addScaledVector(f,o.fwd??.5).add(V(0,o.lift??.1,0)),fov:o.fov??44}}
  // lying in the grass looking up at somebody thrown into the sky, who then falls towards the lens
  if(kind=='launch'){const b=V(o.x??pw.x,.5,(o.z??(pw.z+(o.dist??6.5))));return{p:b,l:V(pw.x,pw.y+2.6,pw.z),fov:o.fov??lerp(56,50,u)}}
  throw new Error('Unknown fight camera "'+kind+'". Known: home vista duel low high clash feet over face sky spot mid under gap hand launch')};
 const cams=(t,lock)=>{let i=0;while(i<C.length-1&&C[i+1][0]<=t)i++;if(lock!=null)i=lock;const c=C[i],v=view(c,t),b=c[2]?.blend;if(b&&i&&t<c[0]+b){const w=view(C[i-1],t),k=ease(c[0],c[0]+b,t);v.p.lerpVectors(w.p,v.p,k);v.l.lerpVectors(w.l,v.l,k);v.fov=lerp(w.fov,v.fov,k)}return{...v,i,r:(c[2]?.roll??0)}};
 F.update=t=>{const w=warp(t);
  // trails: sample the same choreography a few milliseconds ago
  if(R.length&&!window.DRY){const n=R[0].r.n,dt=.0085,PP=R.map(()=>[]);for(let i=0;i<n;i++){rig(w-i*dt,t);R.forEach((x,k)=>PP[k].push([x.f.tip(x.w,x.w.len*.42),x.f.tip(x.w)]))}R.forEach((x,k)=>{const P=PP[k],v=P.map((p,i)=>{const a=P[Math.max(0,i-1)][1],b=P[Math.min(n-1,i+1)][1];return a.distanceTo(b)/(dt*(i&&i<n-1?2:1))});x.v=v[0];x.r.set(P,v)})}
  if(SC.length&&!window.DRY){const PP=SC.map(()=>[]);for(let i=0;i<11;i++){F.a.pose(w-i*.028,t);F.b.pose(w-i*.028,t);SC.forEach((x,k)=>PP[k].push(V(x.q?.3:-.3,-.02,-.62).applyMatrix4(x.f.p.head.parent.matrixWorld.clone().multiply(new T.Matrix4().makeTranslation(0,2,0)))))}F.a.pose(w,t);F.b.pose(w,t);SC.forEach((x,k)=>{const y=x.f.yaw(w);x.c.set(PP[k],V(-Math.sin(y),0,-Math.cos(y)),t)})}
  const HQ=[F.a,F.b].filter(f=>f.p.hq);if(HQ.length&&!window.DRY){const hp=f=>V(0,.5,-.5).applyMatrix4(f.p.head.matrixWorld),L=HQ.map(()=>V());rig(w,t);const now=HQ.map(hp);for(const[d,k]of[[.05,.8],[.12,.6],[.2,.35]]){rig(w-d,t);HQ.forEach((f,i)=>L[i].addScaledVector(hp(f).sub(now[i]),k))}HQ.forEach((f,i)=>f.p.flow(t,L[i]))}
  rig(w,t);
  if(ar?.U){[F.a,F.b].forEach((f,i)=>ar.U.uP.value[i].copy(f.p.g.position).setY(f.raw(w).y))}
  let kick=0;for(const h of H){const q=t-h.t,on=q>=0&&q<.13;h.star.visible=h.core.visible=on;if(on){const k=q/.13,z=(h.type=='clash'?5:3.6)*h.pow;h.star.scale.setScalar(z*(.7+k*.5));h.core.scale.setScalar(z*.5*(1-k*.6));h.star.material.rotation=h.core.material.rotation=Math.round(h.t*50);h.star.material.opacity=1-k*k}h.sp.burst(q);h.ring.visible=h.type!='clash'&&q>0&&q<.28;if(h.ring.visible){const k=q/.28;h.ring.scale.setScalar(.5+E.out(k)*2.4*h.pow);h.ring.material.opacity=.75*(1-k);h.ring.quaternion.copy(st.cam.quaternion)}if(h.li)h.li.intensity=q>=0&&q<.2?42*h.pow*(1-q/.2):0;if(h.cut)h.cut.visible=q>.02;if(q>=0)kick+=h.pow*(h.type=='clash'?.05:.11)*Math.exp(-q*13)}
  for(const x of X_){x.d.burst(t-x.t);if(t>=x.t)kick+=.07*x.pow*Math.exp(-(t-x.t)*10)}
  const sub=st.sub>0,c=cams(w,sub?F.cam:null),cam=st.cam;F.kind=C[c.i][1];rig(w,t);let pun=0;for(const h of H){const q=t-h.t;if(q>=0)pun=Math.max(pun,h.pow*Math.exp(-q*8))}cam.fov=c.fov*(1-.022*pun);cam.position.copy(c.p);cam.position.x+=wob(t*1.3,1)*.05+Math.sin(t*71)*kick;cam.position.y+=wob(t*1.5,4)*.05+Math.cos(t*63)*kick;cam.position.y=Math.max(.35,cam.position.y);cam.lookAt(c.l);if(c.r)cam.rotateZ(c.r);cam.updateProjectionMatrix();cam.updateMatrixWorld();if(s.cheat!==0)for(const f of[F.a,F.b]){const h=f.p.head,l=cam.position.clone().applyMatrix4(f.p.body.matrixWorld.clone().invert()).sub(h.position),want=Math.atan2(l.x,l.z);if(Math.abs(want)<2.3){h.rotation.y=clamp(lerp(h.rotation.y,want,F.kind=='under'?.85:s.cheat??.42),-1.25,1.25);h.updateMatrixWorld(true)}}
  st.key.position.set(c.l.x+7,15,c.l.z+10);st.key.target.position.set(c.l.x,0,c.l.z);
  // only fast moments need several exposures
  const v=(x,y)=>{const a=F.a.pos(x),b=F.a.pos(y),d=F.b.pos(x),e=F.b.pos(y);return Math.max(a.distanceTo(b),d.distanceTo(e))/Math.max(1e-4,Math.abs(x-y))},lim=clamp(clamp((R.reduce((m,x)=>Math.max(m,x.v??0),0)-14)/30)*.8+v(w,w-.02)/14);F.busy=lim;st.mb=lim>.25?(s.blur??Math.round(lerp(5,10,lim))):1;st.shutter=s.shutter??.55;
  if(!sub){F.t=t;F.w=w;F.cam=c.i;F.kind=C[c.i][1]}window.FIGHT=F};
 F.report=()=>{const pr=v=>{const q=v.clone().project(st.cam);return[q.x,q.y,q.z]},seg=(f,P,off)=>{const w=off?f.w2:f.w;if(!w)return f.hand(off?-f.q:f.q).distanceTo(P)-.3;const a=f.tip(w,0),b=f.tip(w),d=b.clone().sub(a),k=clamp(P.clone().sub(a).dot(d)/d.lengthSq());return a.addScaledVector(d,k).distanceTo(P)};
  const ld=st.cam.getWorldDirection(V());return{t:F.t,kind:F.kind,cam:F.cam,cp:st.cam.position.toArray(),cd:ld.toArray(),hp:[F.a,F.b].map(f=>f.at('head').toArray()),busy:F.busy,gap:F.a.at('body').distanceTo(F.b.at('body')),pts:[F.a,F.b].map(f=>[pr(f.at('head')),pr(f.p.g.position.clone())]),hits:H.map(h=>({t:h.t,type:h.type,d:h.type=='clash'?Math.max(seg(h.A,h.P,h.offA),seg(h.B,h.P,h.offB)):h.type=='foot'?h.A.at('foot').distanceTo(h.P)-.9:seg(h.A,h.P,h.off)}))}};
 F.hits=H;F.warp=warp;F.len=s.len;return F}

// fightShot('spoken words', S => ({mood, spec...}), {hits, ...shot options}): a whole shot with its sound effects placed for you.
// Give hits/fx in the options so the soundtrack can see them; cue times may be a word spoken in the shot.
export function fightShot(phrase,build,o={}){const h=typeof phrase=='number'?{i:0,t:phrase}:when(phrase),t0=h.t-(typeof phrase=='number'||h.plus?0:o.lead??.06),sec=c=>typeof c=='string'?when(c,h.i).t-t0:c;const hits=(o.hits??[]).map(x=>({...x,t:sec(x.t)})),fx=(o.fx??[]).map(x=>[sec(x[0]),...x.slice(1)]);
 const N={clash:'clang',blade:'hit',fist:'hit',foot:'hit'},sfx=[...(o.sfx??[]),...hits.flatMap(x=>[['whoosh',Math.max(0,x.t-.16)],[N[x.type??'clash'],x.t],...((x.pow??1)>=1.4?[['boom',x.t]]:[])]),...fx.map(x=>[x[1]=='slam'?'crash':'step',x[0]])];
 shot(phrase,(S,len)=>{const s=build(S,len,sec),st=s.st;const F=fight(st,{...s,hits,fx,len});return(t,u)=>{F.update(t);s.update?.(t,u,F)}},{...o,sfx})}
