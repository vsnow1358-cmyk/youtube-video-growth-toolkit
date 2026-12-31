# Fights

## The eight rules

1. **Open, empty place.** Two bodies, one ground colour, one sky. No props inside about 9 units. Give the fighters clothes that contrast with each other and with the sky and ground.
2. **Long takes.** One shot holds 2 to 5 moves (2 to 4.5 seconds). Move the camera inside the take instead of cutting. This overrides the usual fast story cutting, because cuts are what hide the moves.
3. **Burst, then hold.** 1 to 2.5 seconds of moves, then 0.6 to 1.3 seconds almost still on a strong pose. The hold is when the viewer understands what happened.
4. **Wind up, strike, stop, follow.** Every attack has a visible wind-up of at least 0.2 s, is fastest at contact, freezes for a few frames, then swings through.
5. **Contact is real.** List every contact in `hits`. The engine then makes blades cross at one point and fists reach the body, and adds the spark, freeze, shake and sound there.
6. **Side view, clear gap, same sides.** Whoever starts on the left stays on the left until they visibly pass the other. Keep the yaw between -0.6 and 0.6.
7. **The world answers.** Dirt on a push-off, a slam on a landing, a mark after a cut.
8. **Hits have consequences.** After a good hit, show the reaction and hold it: stagger, fall, or a close-up of the scratch.

Each fight also needs a story: what each fighter wants, one change of advantage, and a clever ending that uses something set up earlier. No gore: a thin scratch is the limit.


## What the reference fight measured
A 15-second blocky sword duel, timed frame by frame:

| Thing | Measured |
|---|---|
| Moves per uncut take | 5 to 6 in the longest side view |
| Bursts | 1 to 2.5 s |
| Holds | 0.6 to 1.3 s: under the blade, in a deep lunge, on a scratched cheek |
| Impact flash | 2 to 3 frames, often with the camera suddenly close |
| Main view | side on, chest height or lower, weapons against the sky |
| Blur | only the fast thing, never the whole picture in a hold |

Copy the craft, never the reference's characters, outfits or exact sequence.

## What the user asked for after seeing fights
They did not like a first duel filmed from one flat side view, and sent a second reference: a rainy night duel at a temple.
- **Exchanges:** long, calm, low, wide takes with whole bodies visible (`home`). 3 to 5 hits in one take of 4 to 7 seconds.
- **Between exchanges:** vary the angle: feet, over the shoulder, under the blade, sky follow, extreme close clash, a held face or hand.
- **At least once:** tiny fighters against a huge landmark (`vista`), and the moon or a lamp right behind a fighter.
- **The place matters as much as the fight.** Sky, landmark, detailed floor and weather every time: `cinematic.md`.
- One clean duel beats a crowded battle. Two or three extra enemies at most, and they fall one at a time.
- Hits are thin glints and small sparks, not big flashes. `motion_check.py` should show motion 7 to 14 and flicker under 2.

## Beat templates (seconds inside the take)

**Rush and three clashes (4.3):** hold low 0.4 > push off 0.7 > run > high cut blocked 1.5 > low cut blocked 2.2 > side cut blocked 2.7 > counter sweep, bend under 3.3 > hold 1.0

**Kick and flip over (3.6):** kick 0.6 > stagger > big wind-up 1.2 to 1.6 > she crouches, flips over the cut 1.7 to 2.5 > slam landing > hold 1.0

**The cut nobody saw (3):** dash > huge clash, camera close 0.8 > step apart > pass each other 1.6 > face close-up, scratch, hold 1.0

**Fist combo (4.6):** punch blocked 0.95 > body blow 1.6 > stagger > crouch 2.35 > uppercut 2.75 > flies, lands 3.5 > hold 1.0

**Small against big:** give the big one slow wind-ups of 0.5 s or more, and let the small one win by dodging and using the big one's own swing.

## Timing
- 0.2 to 0.3 s wind-up for quick moves, 0.35 to 0.5 s for heavy ones. Hold the wind-up a moment before a heavy one.
- 0.2 to 0.35 s from wind-up to contact. 0.45 to 0.7 s between hits.
- Reaction key 0.15 to 0.25 s after contact with `e:'out'`.
- The defender starts blocking 0.2 s before contact, not at contact.
- Vary the height of the attacks: high, low, side, kick, air. Two the same in a row looks looped.
- One big hit (`pow` 1.4 or more) per take at most. If everything is huge, nothing is.

## Distances between the two x values
Blades 4 to 5.5 at contact. Fists 2.4 to 3.2. Kicks 2.6 to 3.4. To pass each other, use a z of 1.5 for one of them, or jump with y 6 or more.
