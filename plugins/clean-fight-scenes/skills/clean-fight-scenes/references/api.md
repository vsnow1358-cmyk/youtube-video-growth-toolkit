# fight.js

```js
import {fightShot,arena,ARENA,blade,scabbard,club} from './fight.js';
fightShot('spoken words', (S,len,sec) => { const st=S('day',ARENA('meadow')); return {
  st, arena:arena('meadow'), a:hero(), b:rival(),       // Person objects, new ones in every shot
  wa:blade(), wb:club(), wb2:scabbard(),                // weapons; leave out for bare hands; 2 = other hand
  xa:-2, xb:3,                                          // where they stand along the fight line
  A:[[0,'guard'],[.5,'windHigh',{x:-1}],[.75,'cutDown',{x:0}],[1,'guard',{e:'out'}]],
  B:[[0,'guard'],[.55,'guard'],[.75,'blockHigh']],
  cams:[[0,'duel',{yaw:.3,orbit:-.3}]],
  update:(t,u,F)=>{}                                    // faces, extras: a.face('yell')
}}, { hits:[{t:.75,by:'a',type:'clash',pow:1.2}], fx:[[.3,'push','a']] });
```
The phrase works as in `shot()`: spoken words, or a number of seconds. `t` in `hits` and `fx` can be a word spoken in the shot. `sec('word')` gives its time for keys. For a silent clip use numbers and `start({end:11})`.

**Keys** `[seconds,'pose',{...}]`. x and z stay until changed; y does not. Options: `x`, `z`, `y` (height, feet stay on the floor at 0), `arc` (hop on the way), `turn` (extra spin), `pitch` (6.283 = front flip), `e` ease, or any pose value. Strikes ease themselves so they are fastest at contact; use `e:'out'` for recoveries and reactions, `'snap'` for sudden dodges, `'linear'` in the middle of a run. Repeat a pose with a later time to hold it.

**Poses**
- Ready: stand guard low run
- Weapon: windHigh>cutDown, windSide>cutSide or sweep (flat, over a limbo), windLow>cutUp, windStab>stab, follow
- Hands and feet: windPunch>punch, jab (other hand), low>uppercut, kick
- Defence: blockHigh blockSide cover limbo duck
- Hurt: hurtHead hurtBody knock (in the air) down kneel
- Air: jump tuck airCut land

New pose: `POSES.name={...}`. Vectors are [out, up, forward]; see the top of `fight.js`.

**hits** `{t, by:'a'|'b', type, part, pow, stop, mark, at, off, offB}`
type `clash` (weapons meet), `blade` (weapon reaches the body), `fist`, `foot`. part `head`, `body`, `guard` (blocked). `pow` 0.8 to 1.6. `mark:1` leaves a scratch on the cheek. `offB:1` blocks with the other hand's weapon. A fist or foot hit slides the attacker slightly so it lands. Sounds are added automatically.

**fx** `[t,'push'|'slam','a'|'b',{pow,n,cols}]` dirt behind a push-off, or all round a landing.

**cams** `[from,'kind',{...}]`

| kind | use | options |
|---|---|---|
| duel | main side view, fits both | yaw, orbit, room (wider), zoom (under 1 is closer), up, lift |
| low / high | jumps, big swings / crowds | same |
| clash | close on the nearest hit, start .1 s before it | yaw, dist |
| feet | behind the legs before a push-off | on, dist, side |
| over | over a shoulder | on, dist, side, h |
| face | reaction, held | on, a (angle), dist, hy, track |
| sky | follow somebody thrown up | on, dist |
| spot | exact place, for a hold | from, to, look, lookTo |

`blend:.3` glides into a camera instead of cutting. `flip:1` mirrors a side view.

**More poses:** spinCut lungeDeep brace crouchWide roundKick star dive lift windPunch punch. Poses run into each other on smooth curves; a body only stops where a pose is repeated.

**More cameras**

| kind | use | options |
|---|---|---|
| home | the default for an exchange: one calm distance, whole bodies, low, landmark behind | yaw, orbit, room, max, h, lift, side |
| vista | tiny people in a huge place | from, to, lx, ly |
| mid | chest-up two-shot | yaw, dist, h |
| under | a face with a blade passing over it | on, dist, up |
| gap | the space between two close bodies | yaw, dist |
| hand | a hand or grip | on, dist |
| launch | from the ground, up at somebody thrown | on, x, z |

**More options:** `za zb` starting depth, `faceA faceB` fixed facing (radians) when they are not looking at each other, `scarfA scarfB:{c,len,w}` cloth that trails, `arena('storm'|'dusk')`, `deck:true` for a roof with nothing below.

**Mouths and moods in a fight shot:** `scene(...)` from `lan.js` is `fightShot` plus `fa`, `fb` (a mood, or a function of time) and `talk:{a:'NIA'}`.

**arena** `meadow` `sand` `snow` `night`, options `n` (grass blades), `r`, `tall`, `grass:1`. Any other set works if the middle is clear: add it with `st.add` and leave `arena` out.

**Motion blur** is automatic: several exposures in fast moments, one in holds. `blur:1` in the spec turns it off, `shutter` sets its length.

**If it looks wrong**
- Blade covers the lens: change the weapon hand with `handA:1`, mirror with `flip`, or use `spot`.
- Bodies hide each other: more distance at that key, or a smaller yaw.
- Hit misses: see the distances in `choreography.md`.
- `jump_check` says a fighter jumps: they passed exactly over or through each other, so their facing flipped in one frame. Give one of them `z:1.6` at that key, or a fixed `faceA`.
