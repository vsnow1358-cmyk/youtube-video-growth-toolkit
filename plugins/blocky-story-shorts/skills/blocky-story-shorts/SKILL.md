---
name: blocky-story-shorts
description: Make vertical YouTube Shorts / TikToks / Reels in the blocky 3D toy-avatar story style (game-avatar people with round barrel heads, printed faces and glossy chunky hair, fast first-person narration, 2 to 3 word captions, a high-concept world with a huge twist and a looping last line). Covers story idea, script, voices, 3D animation in code, captions, music, sound effects and the finished MP4. Use whenever the user asks for a story short, an animated story video, a new part or episode, a "Roblox-style" or blocky animation, a "video like Keep Running", or wants a script, character or scene in this style, even if they don't name the skill. For scary, horror or monster stories use scary-story-shorts too, if it is available.
---

# Blocky story Shorts

Makes a finished 1080x1920 MP4: script, voices, animation, captions and sound. Everything is drawn by code (three.js in headless Chromium), so characters stay identical in every shot and there is no per-clip video cost.

The style was measured from a reference Short. What makes it work, in order of importance:
1. **A world with one cruel rule**, stated in the first sentence, and a last line that changes what that rule meant.
2. **Speed.** About 250 words a minute, a new shot about every 1.5 seconds, each shot showing exactly the words being said.
3. **The camera and the people never stop moving.**
4. **The first frame already shows the danger**, with a face towards us. See "The first frame" in `references/story.md`.
5. **Blocky toy people in rich, moody, detailed sets.** The contrast is the look.

**A worked example:** `assets/examples/tower/` holds the scripts of a four-part story and all shots of its last part, made with everything here. To see it: make a new project, `bash <this skill>/scripts/add_example.sh <that folder>`, then `tools/stills.sh all`. Learn from it; use its characters only when continuing that story.

## Read these when you reach the step
- `references/story.md`: before writing ideas or a script
- `references/style.md`: before planning shots or designing characters
- `references/cinematic.md`: before designing people and places. Light, sky, landmark, wet floor, weather, detailed people and camera. The user asks for a rich environment every time
- `references/engine.md`: before writing `story.js`; lists every person, pose, face, set, prop, effect and sound
- `references/fights.md` and `references/fight-api.md`: whenever anybody attacks, blocks, dodges or falls in a fight. Make every such shot with `fightShot` from `fight.js`, not plain `shot`, because it gives real contact, holds, motion blur and a camera that shows both fighters. After building, run `node tools/fight_check.mjs` and look at `tools/strip.sh <shot>`. Also run `node tools/jump_check.mjs`. If the clean-fight-scenes skill is available, read it too

## Steps

**1. Idea.** If the user has no story yet, offer 5 (hook sentence, rule, twist, last line). They pick one. Make it a complete story; plan parts only if they ask for them. If they gave a story or say to just make it, skip ahead.

**2. Script.** Write it with `references/story.md`. Show the user the script with title, cast and planted clues, and get a yes before spending voice credits, unless they asked for the whole video in one go.

**3. Project.** `bash <this skill>/scripts/new_project.sh <new folder>`. It contains a small working demo; replace `script.txt`, the settings in `project.json` and all of `src/story.js`. Run every command below from inside the project folder.
`script.txt` has one `SPEAKER: words` line per voice clip. Start a new line whenever the speaker changes. `PAUSE: 1.9` on its own line leaves silence for a fight, a knock or a scare. Long narration can be split into 60 to 120 word lines.

**4. Voices** (ElevenLabs connector). One `creative_generate_speech` call per script line with `eleven_v4`, `generations_count: 1`. Pick voices with `creative_list_voices` or the table below. It costs roughly half a credit per character, so check `account_get_usage` first and tell the user the estimate for a full script. Poll `creative_get_flow_run_status`, then:
```
python3 tools/collect.py <generation ids in script order>
python3 tools/words.py voice clips.json
```
This cuts dead air, speeds speech up gently towards `wpm`, and writes `voice.wav` and `words.json`.
If it prints a WARNING about speech that no word covers, a spoken word is about to be cut out: correct the `start`/`end` of the words near that time in clips.json and run it again. Voice services sometimes return a zero-length or badly late time for a short word.

No connector, or the user wants to see pictures first? `python3 tools/words.py estimate` guesses the timing so animation can start. Shots are pinned to words, so they re-time themselves when the real voice arrives. Tell the user the video is silent until voices exist.

**5. Shots.** Write `src/story.js`. Plan one shot per phrase first (words, what we see, size, camera move, sound), then code it. Then loop until it is good:
```
tools/build.sh                        # also lists shots that are too long or too short
tools/stills.sh all                   # check/sheet1.jpg ...: three moments of every shot
tools/stills.sh 7 .05,.15,.25,.35,.45,.55,.65,.75,.9     # study the motion inside one shot
```
Open the sheets and look at them. For each shot ask: would a muted viewer understand this phrase from the picture? Is the subject big, centred, lit, and clear of the caption band (68 to 73% down)? Is any skin burnt white? Is anything cut through, floating or hidden behind a prop? Fix and repeat. `tools/build.sh lookbook` then `tools/stills.sh all .6` shows every hair, outfit, face, mood, set and prop; rebuild with `tools/build.sh` afterwards.

Then check the opening on its own: `python3 tools/opening.py` draws 0, 0.25, 0.5, 1, 1.5, 2 and 3 seconds into `check/opening.jpg`. Look at it. Change shot 1 until the monster, danger or strange thing is there at 0 seconds and a face, not a back, looks towards us.

**6. Preview.** `tools/make_video.sh preview` (half size, quick). Look at frames pulled from it, especially the first second, each action beat, and the ending. Run `python3 tools/frame_check.py preview.mp4` to find jumps, black shots and frozen shots, and `python3 tools/motion_check.py preview.mp4`. Fix, rebuild, and look at the changed shots again.

**7. Final.** `tools/make_video.sh`. Makes `out.mp4` (1080x1920) and `out_small.mp4` (720p for phones and chat). Rendering is slow: on 4 processors at 60 fps, allow 15 to 60 minutes for each minute of video, the most for wet floors, many lights and crowds. The preview takes about a quarter of that. Run it as one background job with the longest time limit. Never rebuild or edit the project while it renders. If it is interrupted, run it again: finished pieces are kept. It ends with a check of size, length, black or frozen parts and loudness. Fix every line that says FIX, and check that the small copy is as long as the full one.

**8. Deliver.** Send both files, a title, a caption with hashtags, a description and a pinned comment that starts a real discussion without giving away the twist. Keep a list of the planted clues for the user only. You cannot hear the audio: say so, and give the user the "LISTEN TO" list that was printed, plus any name that may be mispronounced.

## Defaults the user has already chosen
- 9:16, 1080x1920, 60 fps, under 3 minutes.
- Animation drawn with code. ElevenLabs for voices only: no AI pictures or AI video unless they ask.
- Improve the storytelling, not the visual identity: same blocky look, proportions and movement every time.
- Speak to them in simple words. Say plainly what was checked and what was not.
- Parts stop on their cliffhanger, within about a second of the last line. Do not say or show "Follow for part X": it makes people leave and breaks the replay. Put "Part 2 is next" in the pinned comment, and tell the user to set the next part as the related video in YouTube Studio. A finale may show "The end" for under a second, unless the last line is a loop line.
- Captions show 2 to 3 words together (`captionWords` in `project.json`; 1 brings back single words). The voice stays at 250 words a minute.
- Fights are the peak of a story, not a video of their own, unless the user asks for a fight.
- Big twists, cliffhangers and strong fights, with lots of clear movement. Simple words.
- Always original: new names, world, outfits and monster each time. Never reuse the reference video's plot, its striped hero, its hammer kids or its one-eyed creature, and never show game logos or real brands.
- Speed: `wpm` 250 and a new shot about every 1.5 seconds, for every new story. When continuing an older series, keep the `wpm` in its own `project.json`.

| Role | Voice ID |
|---|---|
| Young energetic narrator | TX3LPaxmHKxFdv7VOQHJ |
| Second narrator | b3tuFWghbXYRa9Cs9MJf |
| Best friend | bIHbv24MWmeRgasZH58o |
| Old man | pqHfZKP75CvOlQylNhV4 |
| King, deep authority | JBFqnCBsd6RMkjVDRZzb |
| Whisper or monster | N2lVS1w4EtoT3dr4eOWO |
| Stern older woman | pFZP5JQG7iQjIQuC4Bku |
| Soft woman | EXAVITQu4vr4xnSDxMaL |

If a voice ID is refused, choose a similar one with `creative_list_voices`.

Always check `account_get_usage` for the real number of credits left; never trust a number written in a handoff.
