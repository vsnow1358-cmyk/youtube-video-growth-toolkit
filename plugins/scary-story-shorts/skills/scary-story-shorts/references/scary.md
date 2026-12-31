# Scary story guide

Contents: story shape, twist, how it sounds, ideas check, monster, light and places, shots that work, sound, code for each

## Story shape (for about 2:30; scale it for shorter)
| Time | Beat | What it does |
|---|---|---|
| 0:00-0:08 | **The rule** | What the monster does, how to tell it from a person, what happens if you get it wrong. **The monster's face fills the first frame**, about 1 to 1.5 seconds, then it is gone |
| 0:08-0:25 | **The world** | Why we cannot leave, what it leaves behind. One clue is said openly here, as an ordinary fact |
| 0:25-0:45 | **Who is safe** | Family, the person everyone trusts, the number of people |
| 0:45-1:05 | **It comes** | The rule in action, in a real silence. Somebody nearly breaks it |
| 1:05-1:15 | **First loss** | No one saw it. The number drops. The rule did not help, but nobody asks why |
| 1:15-1:35 | **Faster losses** | The number falls every few seconds. One detail does not fit |
| 1:35-1:45 | **The false answer** | The trusted person explains the strange detail away |
| 1:45-2:05 | **Alone** | The closest person is lost. The hero looks at the evidence again |
| 2:05-2:20 | **The rule turns round** | Three or four very short sentences. Every clue explained at once |
| 2:20-2:30 | **Run, and the last line** | A chase of 6 to 10 seconds, the one forbidden thing, and a last line that explains the title. The monster's face |

Keep one number running and show it: marks on a wall, candles, shoes by a door. Example: 30, 9, 5, 4, 3, 2.

## The twist
The best one is that **the rule itself was the trap**, or the safe thing was the danger. Test it:
1. Is every clue visible the first time? Four scratches, a man who never takes off his gloves, a lantern still burning in the snow.
2. Does the viewer get a fair chance to guess about 20 seconds before the hero?
3. Does the first sentence mean something different at the end?
4. Can the reveal be shown as one picture?

Use at least two surprises: the trusted person is wrong, **and** the thing they were afraid of was right.

Do not reuse the same shape every time: check the user's last three stories, and change the skeleton, not only the names. Other engines: the hero is the extra one; the light shows it where they are; it can only repeat words; nobody has said a certain name; the photograph changes.

## How it sounds
- First person, a child or teenager, as if telling a friend. Present tense for the rule, past for the story.
- 250 words a minute; about 530 words for 2:25 with silences. 6 to 9 words a sentence, and shorter as it gets worse.
- State facts, never "I was scared". Show fear through objects: a warm bed, a glove on the floor.
- 6 to 10 short lines from other people. The person who is wrong is kind, calm and slightly too helpful.
- Silences are part of the script: 1.5 to 2.5 seconds, at most four in a video, each filled with a sound and a picture.

## Monster
New for every story, and tied to the rule: its hands, face or way of moving must be a clue. The type the user likes: tall, thin, black, long arms and claws, pale face, black eyes with a tiny light, a huge smile of long teeth, wearing the face of somebody loved.
- **When it is seen:** full face at 0:00, in the first frame, for 1 to 1.5 seconds. One more flash is fine in the rule. Then almost nothing. Then silhouette, hand, shadow, feet under a door. Full body only in the chase. Full face, closest of all, in the last second.
- Keep most of it dark: only the face gets light (`Q.mlight`). Never light it evenly.
- It moves slowly and smoothly until the chase, with the head tilted. A small tilt is scarier than waving arms.
- The person who is really the monster does small wrong things: smiles too long (`grin`), stands too still, looks at the wrong person.
- To design a new one, copy `monster()` in `src/set.js` under a new name and change at least the silhouette, face and hands. Do not ship the Four Knocks one again except in a sequel.

## Light and places
- Night, small warm lamps, big dark around them. The chase turns cold blue or green.
- Three moods in `set.js`: `night(S)` outside, `inside(S)` warm lamp-light, `dim(S)` cold and dark inside.
- As safety disappears, use less `inside` and more `dim`.
- Faces must still be readable on a phone. Too dark is as bad as too bright; check the stills small.
- Common faults seen in real stills: skin burnt white by a lamp (use 20 to 30, not 60), rooms gone all orange, a scream that looks like a laugh (use `scream`, mouth corners down), the hero hidden behind a door frame, the monster visible one shot too early.
- Snow, fog, mist or rain outside; dust and candlelight inside. Rich detail, as in `cinematic.md`.

## Shots that work
| Moment | Shot |
|---|---|
| The rule (first shot) | the monster's lit face towards us, doing what the rule says. See shot 1 of the example |
| A knock later on | slow push at a door that jolts with each knock |
| Loss | empty bed, blanket still moving, number changes, 0.6 seconds each |
| Suspicion | two people talking, the wrong one behind them, just out of focus, smiling |
| Something outside | over the hero's shoulder through a gap in the boards |
| It is at the door | the line of light under the door, two shadows sliding into it |
| Hands | one very close shot of the claws, so the viewer can count them |
| Reveal | quick returns to 3 or 4 earlier pictures, now understood |
| Chase | camera runs backwards ahead of the hero, monster behind; then from behind |
| Last shot | push in on hope, then the face rises behind |

## Sound
- `tools/music.sh` makes the violins: many notes close together, long echo, dark chords that shift slowly, soft deep notes moving about once a second. Recorded strings, original tune. It plays steadily under the voice (`musicLevel` .055; .04 is quieter, .08 is the most).
- Do not replace it with a computer hum, one clean violin or a loud beat. The user turned those down.
- Heartbeat: only when hiding, listening or running. `"heart":[[59.9,68.2,0.7]]`, strength .7 to 1.3; above 1 it beats faster.
- Effects in this mode: `knock tap thud clunk hammer chalk scratch wind creak step riser boom roar crash magic`. Use the same sound for the same thing all the way through, so the viewer learns it.
- A scare is silence, then sound and picture on the same frame. Two or three in a video, no more.
- Give the real times of knocks and scares to the user to listen to.

## Code
`import * as Q from './set.js'`. People and places from Four Knocks, ready to copy and change:

| Call | Makes |
|---|---|
| `Q.milo() june wren mother dad grandpa baker twin(i) folk(i)` | cast functions; write your own the same way: `const x=Q.mk({coat,hair,...},phase)` |
| `Q.stand(p,t,x,z,turn,{look,arms,aL,aR,lean})`, `walk run sit kneel lie` | poses, call every frame |
| `Q.lampOn(st,p,side,power,range)` | carried lamp with real light; call `.tick(t)` |
| `const M=Q.monster()` then `M.pose(t,{lean,tilt,walk,sp,aL,aR,nod}).open(0..1)` | the monster and its mouth. `M.g` to place it |
| `const L=Q.mlight(st,M,30)` then `L()` each frame | light on its face only |
| `Q.claws(size,{L,fan})` | one clawed hand |
| `Q.village cottage woods trunks steps snowLamp` | outside, in snow |
| `const d=Q.big(st,{fire,bar})` | hall with the front door; `d.jolt(t,[times],power)`, `d.open(0..1)`, `d.cut(0..1)` scratches |
| `Q.room Q.hall Q.beds Q.bed Q.hearth Q.candle Q.boardWin Q.table` | inside |
| `const s=Q.slate(st,'8',{old:'10'})` then `s.set(0 or 1)` | the counter board: old number, then the new one (see "Eight" in the example) |

Shot helper used in the example: `sc('words',(S,len,T0)=>{...; return t=>{...}},[['knock',.3]])`. For a shot inside a silence: `sc('last words +1.2', ...)`.

Everything depends only on `t`, never on the frame before.
