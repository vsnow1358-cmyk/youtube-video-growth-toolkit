# The cinematic look: light, places, floor, weather, camera

Use this for every new story unless the user wants the simpler toy look. Learned by comparing finished videos with a reference duel the user liked (rainy night, mountain temple). What it still does better than us: cloth, soft faces, natural body movement. Spend effort there.

## 1. Every place has four layers
A character on a plain floor looks like a test. Build all four, every time:
1. **Sky:** clouds with a moon or aurora, then mountains or ridges.
2. **Landmark:** one big thing the viewer remembers (temple, ship, lighthouse, tower), plus lit buildings.
3. **Floor:** textured and slightly wet, so lamps and people reflect in it.
4. **Air:** rain, snow, leaves, embers, mist, breath in the cold.

Keep about 9 units round the action empty. Detail belongs behind and at the edges.

## 2. Light
- One mood per place: `const st=S(...C.film('rain'))`. Kinds: `rain moon fire dawn`. Override like `C.film('moon',{exp:.95,fog:[0x050a0e,7,30]})`.
- `C.fill(st,'rain')` adds a soft light that travels with the camera. Without it faces go black at night.
- Cold world, a few warm lamps: put a real light at each lamp, `st.light(0xffa050,34,x,6,z,18)`, and people between the warm and cold side.
- Put a light behind a person (`z` smaller than theirs) for a bright edge that lifts them off the dark.
- Overexposed faces are the most common mistake. If skin is white in a still, halve the nearest light. Pale skin near a lamp needs about 20 to 30, not 60.
- Thin lines of light and small sparks look expensive. Big glowing fans and full-screen flashes look cheap.

## 3. Building blocks
`import * as C from './cine.js'` (detailed) and `import * as E from './env.js'` (lighter, quicker).

| Call | Makes |
|---|---|
| `C.clouds(kind,{moon:[x,height,size]})` | sky with stars, moon-lit clouds. `moon:false` for none |
| `C.mountains(kind,{h,peaks:[[x,height,width]],gap})` | rock with snow; `gap` keeps the middle low so faces stay clear |
| `C.hall({w,h,d,seed})`, `C.lamp()` | tiled-roof building with warm windows, street lamp |
| `C.water(st,{wet:0..1,rain:true,col})` | mirror floor that glitters |
| `C.downpour({st})` | heavy rain with splashes |
| `C.lines({n,at,t0})` | a storm of hair-thin cuts |
| `C.SCENE.harbor(st,{lamps})` | a finished storm harbour |
| `E.PLACE.harbor / rooftops / peaks / ruins (st,{air})` | finished places; air: `moon storm sunset day cave` (stage: `S(...E.air('moon'))`) |
| `E.village E.house E.lantern E.lighthouse E.boat E.drift E.smash` | parts; `smash` breaks things apart |

The mirror floor and the soft light cost the most time. One mirror per shot.

## 4. Detailed people
```js
import {Hero} from './hero.js';
const nia=o=>{const h=new Hero({coat:0xd8921c,trim:0x1c6a70,shirt:0xe8e0d0,belt:0x4a2a1a,legs:0x263238,boots:0x2a1a14,
  hair:'tail',hairColor:0x1c1210,brow:0x140c0a,eye:0x3fb8a0,lashes:1,skin:0xa36a46,long:.8,scale:1,seed:4,...o});h.phase=.6;return h};
```
- `hair`: `tousled brother tail bob mane bald windy`. **The user's favourite for a main boy is `tousled`** (full, soft, fringe over the forehead, no gaps from any side; they chose it on 2026-12-30). `brother` is the matching cut with a shorter fringe swept the other way: use it for a brother, father or second boy. The user disliked `windy` (thin ropes blown to one side), so do not use it for new characters. More: `beard gloves scarf fur heavy scar pads badge long` (coat length) `scale` (child .54 to .72).
- Same skeleton as `Person`: `at idle walk run look face` and every fight pose work. After turning legs by hand call `h.bendFree()`.
- `h.phase` must be fixed for each character; if it changes between render pieces, the breathing jumps.
- Faces: `neutral determined angry yell shock scream worried sad smirk smile happy grin`. `grin` is the wrong, too-wide smile for something pretending.
- Talking: `h.face('worried', speaking('NIA', T0+t))` with `speaking` from `lan.js` moves the mouth on that speaker's own words.
- Change coat, hair and colours for each story. `kit.js`, `dark.js` and `lan.js` hold finished characters and worlds from the user's earlier stories. Learn from their code; put none of those characters in an unrelated story.

## 5. Camera
- Story shots: change size or side at every cut, slow push in most of the time, slightly low.
- Fights: long, calm, low, wide, whole bodies visible. See the fight guide.
- Once or twice per story: tiny people against the huge landmark (`vista`, or `st.path` from 30 units away).
- Moon or lamp right behind somebody's head for an entrance. Low hero shot for a decision. Slow push on a face for a loss.
- The most common still-picture faults: a prop or shoulder in front of the face, the subject under the captions (68 to 73% down), a camera inside a wall. Checkers cannot see these, so look at every shot.

## 6. Smooth movement
- 60 fps. Move with `ease`, `lerp` and `snap`; a value that switches at a time (`t>1?a:b`) makes a jump unless it is a planned shock.
- Walking speed must fit the legs: about 2 units a second for a walk, 9 for a run.
- Nobody stands still like a statue: `idle`, a glance, breath, cloth.
- `python3 tools/frame_check.py preview.mp4` lists jumps, black shots and frozen shots.
