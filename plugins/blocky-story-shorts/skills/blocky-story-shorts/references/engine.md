# Engine reference (`src/story.js`)

Units: a person is 5.2 tall. People stand at y=0 around x=0, z=0 and face +z. The camera usually sits at z = 6 to 16. Read the demo `story.js` first; it uses almost everything.

```js
import {V,lerp,ease,snap,back,shot,say,start,group,mat,box,cyl} from './core.js';
import {Person,crowd,extra} from './people.js';
import * as W from './world.js';
const mia=()=>new Person({top:0x2f9e6a,fit:'varsity',sleeve:0xf0f0f0,hair:'pigtails',hairColor:0x20130d,lashes:1});

shot("Every night the bell",(S,len)=>{           // starts when these words are spoken
  const st=S('dark');                            // mood
  st.add(W.town({lit:1}));
  const m=mia().at(0,0,.2); st.add(m);           // x, z, turn, y
  const hit=say('bell');                         // seconds from shot start to that word
  st.kick(hit,.25);                              // camera jolt
  st.path({from:[2,3,10],to:[1,3,8],look:[0,4,0],fov:52,roll:.04});
  return (t,u)=>{                                // t seconds in this shot, u 0..1
    m.idle(t).face(t>hit?'shock':'worried');
  };
},{sfx:[['bell','bell']],whip:'in'});
start();                                         // last line of the file
```
Rules: phrases must appear in `words.json` in story order (enough words to be unique from there on). The update function must depend only on `t`, never on the previous frame or Math.random, because frames are drawn in parallel; use `rng(seed)`. Build one function per character and reuse it.

## Helpers
`ease(a,b,t)` smooth 0..1, `snap(a,b,t)` fast then soft, `back(a,b,t)` overshoot, `lerp`, `clamp`, `wob(t,seed)` gentle wander, `rng(seed)`.
Shapes: `box(w,h,d,colourOrMat,x,y,z,round)`, `cyl(top,bottom,h,m,x,y,z)`, `ball(r,m,..)`, `ring(R,r,m,..)`, `group(...)`, `glow(colour,size,x,y,z,alpha)`, `label(text,w,h)`. `mat(colour,{r rough,m metal,e glow,ei strength,map,a alpha})`, `flat(colour)` unlit. Textures: `brick slabs metal planks ground` as `(colour,[repeatX,repeatY])`.

## Stage (`st`)
- Moods: `fire dark day dusk warm sad reveal`. Override: `S('dark',{sat:.7,fog:[0x101d3c,20,60],shadow:40})`. Very large scenes need larger `fog` and `shadow`.
- `st.add(...)`, `st.light(colour,power,x,y,z,range)`, `st.center(x,z)` when the action is far from 0,0, `st.kick(time,amount)`.
- `st.path({from,to,look,lookTo,fov,fovTo,roll,rollTo,ease:'linear|smooth|snap|in',hand:.05,run:0..1})`.
- Inside update: `st.flash=0..1` white flash, `st.blur=0..1` streak blur.

## Person
Options: `skin top fit c2 sleeve short legs denim shoes hair hairColor glasses beard lashes freckles skirt hood crown scale seed`.
- `fit`: plain stripes puffer jacket varsity knit hoodie armor apron
- `hair`: messy swept bowl short spiky long bob bun pigtails curly afro bald
- `.face(name)`: neutral smile happy laugh worried sad angry yell determined smirk shock scream closed talk cry evil
- Pose every frame: `.stand() .idle(t) .run(t,power,speed) .walk(t) .talk(t) .cheer(t)`, then layer `.look(yaw,pitch) .point(k,side,pitch) .raise(k) .cower(k) .kneel(k) .fall(k,dir) .swing(k) .punch(k,side)`. Negative pitch looks up. `side` 1 is the person's left, screen right when they face us.
- `.hold(prop,side)`; `.arm[1] .arm[-1] .leg[..] .head .body .hips` can be rotated directly.
- To move someone, change `p.g.position` in the update. In the tunnel, people run in place and the tunnel slides.
- `crowd(st,n,{x,z,cols,gap,depth,seed,look})` returns people; pose them yourself. Keep to about 25 per shot. `extra(seed)` is one stranger.
- Mouth flap while speaking: `.face('talk',Math.sin(t*22)>0?1:0)`.

## World (`W.`)
Sets: `tunnel({speed,wall,floor,r,glow})` (`glow` 0 to .5 brightens the brick; use about .08 in dark scenes), `fireWall({w,h,colors,light})`, `bigDoor()` with `.open(k)`, `meadow()`, `town({lit,snow,seed,width,n,walls})`, `room()`, `city()` (tops below y=0, for high views), `floorOnly()`, `wall(w,h,{col,map})`.
Props: `hammer(colour) sword(colour,glow) stick(tip) bread() lantern() key() bell() padlock({s})` (`.pop(k)`), `sign(text)` (`.set(text)`, a good counter), `lamp()`, `table() bed() crack(size)` (`.grow(k)`), `hole(radius)`.
Some return an object with `.g`: position with `x.g.position.set(..)`. `st.add(x)` accepts both kinds and runs their animation.
Monster: `creature({eyes:1-3,iris,body,lidCol,teeth,horns:0-4,hornCol,round,s,seed})` with `.gaze(x,y) .lid(0..1) .hand[1|-1]`. Design a new one per story, and add story-specific parts.
Effects: `sparks(n)`, `debris(n)` with `.burst(t-hitTime)`; `weather('ember|snow|rain|dust',n,{box,at})`; `beam(colour,radius,height,alpha)`.

## New sets and props
The twist nearly always needs one custom thing. Build it from boxes, cylinders and rings in `story.js`, as the demo does with the jar and its lid. Layer it: big shape, trim, rivets or ribs, one glowing accent. Give it a texture; bare single-colour shapes look unfinished next to the rest. Use `st.add` once per object and move it in the update.

## Sounds
`sfx:[['name', secondsIntoShot or 'spoken word']]`: boom hit clang whoosh riser zap bell creak step crash pop magic roar. `riser` ends at a spoken word when given one, or starts at 0 when given 0. Whips add their own whoosh. New sounds go in `tools/soundtrack.py`. `project.json` music: `dark`, `bright` or `none`.

## When something looks wrong
- "Phrase not found": the voice said something slightly different, or shots are out of order. Look in `words.json`.
- Black picture: camera inside an object, or subject beyond the fog.
- No shadow or cut-off shadow: use `st.center` or a larger `shadow`.
- Subject too low: lower `look` y. Chest height is 3, face is 4.6.
- Tool covers the face: `person.tilt(1)`. For hits, film from the side so the tool is seen landing.
- Very slow render: fewer crowd people, or fewer `st.light` calls (each costs every pixel).

## Newer features
- **Silence for a scare or a fight:** a line `PAUSE: 1.9` in `script.txt` leaves that many seconds after the line above.
- **Shots inside a silence:** `'last words +1.2'` starts 1.2 seconds after those words end. Several shots can use the same words with different numbers.
- **Actor tags:** `[whispering]` in a voice line is acted, not said, and `collect.py` drops it from the captions.
- **Names in captions:** the first word of a sentence is written in lower case, so list the story's names in `project.json`: `"names":["Milo","Dad","Milo's"]`.
- **More sounds:** knock tap thud clunk hammer chalk scratch wind heart gong saw scream.
- **Detailed people, films, places:** `cinematic.md`.
- `tools/frame_check.py`, `tools/jump_check.mjs` (fights), `tools/motion_check.py video [from to]`.
