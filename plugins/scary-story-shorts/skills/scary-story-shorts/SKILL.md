---
name: scary-story-shorts
description: Make vertical scary story Shorts (YouTube, TikTok, Reels) in the blocky 3D game-avatar style - a monster with one clear rule, somebody who slowly seems wrong, a shrinking number of survivors, dark violin music, knocks and scratches, and a last line that turns the rule round. Covers ideas, script, voices, 3D animation in code, monster, sound and the finished MP4. Use whenever the user asks for a scary, creepy, horror, monster, skinwalker or "Let Go" type story, a scary part or episode, or scary music for a story, even if they only say "make it scary" and don't name the skill.
---

# Scary story Shorts

Makes a finished 1080x1920 scary video: script, voices, animation, monster, music, sounds and captions. Everything is drawn by code (three.js), so people and monster stay identical in every shot. ElevenLabs is used for voices only.

The type was measured from a reference Short the user chose for **every** scary story. In order of importance:
1. **One rule about the monster, in the first sentence.** Simple enough to repeat to a friend.
2. **Somebody safe slowly seems wrong.** The viewer should suspect them just before the hero does.
3. **A number that shrinks**, shown on screen.
4. **The monster is hardly seen.** Full face in the very first frame, for a second or so, then only parts, then the full face at the very end.
5. **Speed.** 250 words a minute, a new shot about every 1.5 seconds, with a few planned silences.
6. **Thick, dark violins** under all of it.

## Read these when you reach the step
- `references/scary.md`: before ideas, script, monster, light or sound. The main guide
- `references/cinematic.md`: before building people and places
- `references/engine.md`: before writing `story.js`
- `references/fights.md` and `references/fight-api.md`: only if there is a real fight
- `assets/examples/four-knocks/`: a complete finished story (script, all 119 shots, settings, posting guide). Read its `script.txt` for the shape and its `story.js` for how each kind of shot is coded. Do not reuse its plot, people or knocking rule

## Steps

**1. Idea.** Offer 5: title, first line, rule, twist, last line. Name your favourite. Skip if they already have a story.

**2. Script.** Use `references/scary.md`. Show it with the cast and the planted clues, and get a yes before spending voice credits.

**3. Project.** `bash <this skill>/scripts/new_project.sh <new folder>`. It holds a five-shot scary starter. Replace `script.txt`, `project.json` and `src/story.js`; run everything below inside the folder. To look at the finished example instead, run `bash <this skill>/scripts/add_example.sh <a second new folder>`.

`script.txt` has one `SPEAKER: words` line per voice clip. `PAUSE: 1.9` on its own line leaves silence after the line above, for knocks and scares. In `project.json` give each speaker a voice and a caption colour, and list the story's names in `names` so captions keep their capitals.

**4. Voices** (ElevenLabs connector). One `creative_generate_speech` per line with `eleven_v4`, `generations_count: 1`. Check `account_get_usage` first and tell the user the estimate, roughly half a credit per character. Acting tags such as `[whispering]` work and are not spoken. Then:
```
python3 tools/collect.py <generation ids in script order>
python3 tools/words.py voice clips.json
```
If it warns about speech that no word covers, correct that word's times in `clips.json` and run it again. No connector? `python3 tools/words.py estimate` lets the pictures start; the video is silent until voices exist.

**5. Music.** `tools/music.sh` makes `scary.wav`, original violins as long as the story. A second number changes the version: `tools/music.sh 7`. Fill `heart` in `project.json` with `[from, to, strength]` for the parts with a heartbeat.

**6. Shots.** One shot per phrase. Then loop:
```
tools/build.sh                      # lists shots that are too long or too short
tools/stills.sh all .3,.8           # check/sheet1.jpg ...
```
Look at every sheet. Would a muted viewer understand the phrase? Is the face readable, not white and not black? Is the subject clear of the captions (68 to 73% down)? Does the monster show too much, too early?

Then `python3 tools/opening.py` and look at `check/opening.jpg`: the monster's face must be there at 0 seconds, big, lit and towards us. Not a back, not an empty door. Fix shot 1 until it is.

**7. Preview.** `tools/make_video.sh preview`, then `python3 tools/frame_check.py preview.mp4`. Jumps should only be planned ones: knocks, face swaps, a door breaking. Look at frames of the first second, each scare and the ending.

**8. Final.** `tools/make_video.sh` in the background with the longest time limit. At 60 fps on 4 processors allow 15 to 60 minutes per minute of video. Do not rebuild while it renders. If it stops, run it again and it continues. Fix every FIX line at the end.

**9. Deliver.** `out.mp4`, `out_small.mp4`, title, caption with hashtags, description, pinned comment, and the list of clues for the user. You cannot hear the audio: say so, and give the main times from the LISTEN TO list.

## Defaults the user has already chosen
- 9:16, 1080x1920, 60 fps, under 3 minutes. No AI pictures or AI video unless they ask.
- Captions show 2 to 3 words together (`captionWords` in `project.json`). The voice stays at 250 words a minute.
- A part stops on its cliffhanger. Do not say or show "Follow for part X"; put that in the pinned comment and the related video link.
- This type for every scary story, and this kind of violin music in every scary video.
- New people, place, monster and rule each time, in the same blocky look.
- **Music rights:** use the music this skill makes. Do not put music taken from somebody else's video into theirs; it could get the video blocked or claimed. If they name a song, check that they may use it.
- Scary, not gory: empty beds, scratches and shadows. No blood, no injured children on screen.
- Simple words when talking to the user. Never promise that a video will go viral.

| Role | Voice ID |
|---|---|
| Boy telling the story | TX3LPaxmHKxFdv7VOQHJ |
| Kind old man who is wrong | pqHfZKP75CvOlQylNhV4 |
| Mother in the snow | EXAVITQu4vr4xnSDxMaL |
| Father | nPczCjzI2devNBz1zQrb |
| Little sister | Nggzl2QAXh3OijoXD116 |
| Whisper or monster | N2lVS1w4EtoT3dr4eOWO |

If one is refused, pick a similar one with `creative_list_voices`.
