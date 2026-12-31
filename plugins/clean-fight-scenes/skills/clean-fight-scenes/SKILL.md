---
name: clean-fight-scenes
description: Choreograph, animate and check clean, smooth, high-quality fight scenes for blocky 3D story Shorts (vertical 9:16). Use this for ANY scene with fighting or action in an animated video - sword duels, punches, kicks, boxing, boss battles, chases that end in a hit, dodges, clashes, final fights - even when the user only says "make the next part", "add a battle" or "make the action better" and never says "fight scene". Use it together with blocky-story-shorts whenever a story in that style contains a fight.
---

# Clean fight scenes

A viewer on a phone has to know who hit whom, with what, without rewinding. Fights get messy when the camera cuts every second, weapons never touch, and everything is blurred. This skill fixes that with a fight engine (`assets/project/src/fight.js`), rules measured from a very clean blocky duel, and a checker that finds the usual mistakes.

## Start

- **In a blocky-story-shorts project** (or an older one): `bash scripts/install.sh <project folder>` adds or updates `fight.js`, the motion blur, the checkers, and the detailed people and places if they are missing. Your story and characters are not touched.
- **No project yet:** `bash scripts/new_fight.sh <folder> [duel|brawl]` makes a complete one with a working example fight, then follow "Steps" from 3.

If blocky-story-shorts is available, it still owns the story, voices, captions and final render. This skill owns every shot in which somebody attacks, blocks, dodges or falls.

## The eight rules

1. **Open, empty place.** Two bodies, one ground colour, one sky. No props inside about 9 units, but behind them a rich world: sky, one landmark, a detailed floor, weather (`references/cinematic.md`). Give the fighters clothes that contrast with each other and with the sky and ground.
2. **Long takes.** One shot holds 2 to 5 moves (2 to 4.5 seconds). A calm exchange may run 4 to 7 seconds. Move the camera inside the take instead of cutting. This overrides the usual fast story cutting, because cuts are what hide the moves.
3. **Burst, then hold.** 1 to 2.5 seconds of moves, then 0.6 to 1.3 seconds almost still on a strong pose. The hold is when the viewer understands what happened.
4. **Wind up, strike, stop, follow.** Every attack has a visible wind-up of at least 0.2 s, is fastest at contact, freezes for a few frames, then swings through.
5. **Contact is real.** List every contact in `hits`. The engine then makes blades cross at one point and fists reach the body, and adds the spark, freeze, shake and sound there.
6. **Side view, clear gap, same sides.** The main exchange uses the calm `home` camera; other angles come between exchanges. Whoever starts on the left stays on the left until they visibly pass the other. Keep the yaw between -0.6 and 0.6.
7. **The world answers.** Dirt on a push-off, a slam on a landing, a mark after a cut.
8. **Hits have consequences.** After a good hit, show the reaction and hold it: stagger, fall, or a close-up of the scratch.

Each fight also needs a story: what each fighter wants, one change of advantage, and a clever ending that uses something set up earlier. No gore: a thin scratch is the limit.

## Steps

1. Write the fight as beats in plain words: who attacks, how, the answer, where the hold is. Use the templates in `references/choreography.md`, which also says what the user asked for after seeing earlier fights.
2. Group beats into takes and match each to spoken words. Leave the biggest hit in a gap between sentences.
3. Write each take with `fightShot`. Read `references/api.md` first, and copy the nearest example in `assets/examples/`.
4. `tools/build.sh`, then `node tools/fight_check.mjs`. Fix every line marked FIX. Then `node tools/jump_check.mjs`, which finds a body or camera that jumps in a single frame.
5. `tools/strip.sh <shot> 36` makes one picture of 36 moments. Look at it. For each hit check wind-up, contact and reaction. For each hold check that both bodies and the important face are visible, and that no weapon or arm covers the lens. The checker cannot see blocked views, so this step matters.
6. Set `"fps": 60` in `project.json` for smoother motion (allow roughly one minute per second of fight on 4 processors, so run it in the background and check a `preview` first). Render with `tools/make_video.sh`, then look at frames from the finished file and run `python3 tools/motion_check.py out_small.mp4 <from> <to>` on the fight: motion 7 to 14 and flicker under 2 are good.

You cannot hear the result, so give the user the times of the main hits to listen to.
