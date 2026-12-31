---
name: viral-roblox-shorts
description: Give a Roblox-style or blocky 3D story Short the best chance of a big audience, using research on why Roblox videos spread on YouTube. Covers choosing the idea, the first two seconds, tension, rewatchable endings, titles, captions, first frame, pinned comment, parts and series, a pre-post score, and learning from YouTube Studio numbers. Use whenever the user asks for story ideas, a script, a hook, a title, hashtags, a posting guide, how to go viral, get more views or subscribers, or why a video did badly, and alongside blocky-story-shorts, scary-story-shorts or clean-fight-scenes for every new video, even if the word "viral" is not used.
---

# Viral Roblox Shorts

This skill decides **what** to make and **how to package it**. The other story skills draw it. The user's look, story speed (about 250 words a minute) and round heads stay as they are.

Never promise a video will go viral. Nobody controls that. Good choices raise the chance, and the numbers after posting show what to do next. Read `references/channel.md` first, if it is there (it is private, so it is not in the public repository): it holds the user's own numbers, and they beat general advice. Read `references/research.md` before quoting any other figure: it says how sure each one is.

## Why these videos spread

1. **Known faces, strange world.** A blocky avatar is familiar to millions of players, so the strange rule is the only new thing to understand.
2. **The idea fits in one sentence.** "In this town, nobody steps on the ground." A viewer gets it at once and can repeat it to a friend.
3. **A question opens at once and closes late.** People stay for the answer, and Shorts are shown to more people when viewers choose to stay.
4. **Things keep getting worse.** Each beat costs the hero something.
5. **The end changes the start.** That gives a reason to watch again and to comment.

Many channels now copy "In this town...". Use the *shape* (one rule, one hero, one cost) with a new opening. A copied sentence competes with thousands of the same video, and near-identical videos can lose YouTube income.

## Before writing: choose the idea

Offer five ideas. Score each 0 to 2 per line, and build only ideas with 11 or more out of 16.

| Test | 2 points when |
|---|---|
| One sentence | A ten-year-old could repeat it after one hearing |
| Seen, not explained | A still picture shows the rule with the sound off |
| Personal | The rule hurts *this* hero, not just the world |
| Loved one | A mother, sister, grandparent, friend or pet is at the centre |
| Question | The first line makes people ask one clear thing |
| Twist | It changes an earlier clue, and the clue is on screen |
| Argument | Two viewers could honestly disagree about it |
| New | Its shape, not only its names, differs from the user's last three videos, and it is not a common copy |

Look in the repository's `stories/` folder for what has been made, if it is there.

## The first two seconds

- Start on the rule or the problem. No greeting, name, logo or slow walk.
- First sentence: 14 words or fewer. Two short ones are fine.
- The first frame, at 0 seconds, already shows the monster, danger or strange thing. A face is towards us, big and bright enough to read on a phone. Never a back, an empty door or a landscape. In a story project, `python3 tools/opening.py` draws it.
- Something moves in the first half second.
- Words appear on screen from the start, because many people watch without sound. In a captions-only fight, put the first line within the first second.

Good first lines have a rule and a crack in it: "The monster knocks three times. Real people knock four." / "Everyone gets one wish when they turn ten. Mine was already used."

Write five first lines, then keep the one that raises the clearest question.

## The first 30 seconds

Most viewers who leave do it here, so work on this part most.

- By 3 s: the rule and the danger. By 8 s: it touches somebody the hero loves. By 15 s: the first thing goes wrong. By 25 s: a turn nobody expected.
- No explaining of the world before the first thing goes wrong. One short detail at most; move the rest later or cut it.
- Read only the first 125 words aloud. If they are not a good story on their own, rewrite them before anything else.

## The middle

- New information, danger or a joke every 5 to 8 seconds. Cut any line that does none of these.
- Join beats with "but" or "so". If "and then" fits, the beat is weak.
- Plant the clue in the first third, as something funny or ordinary.
- Turn the story near the middle, and again near the end.
- Let one moment breathe before the biggest reveal. Constant noise has no peak.

## The end

- The last line should give the first line a new meaning.
- Stop within about a second of it. No "like and subscribe" after the story: people leave, and it breaks the replay.
- Leave one small question open, but answer the main one. A story that never pays off annoys people.

## Length

Use the length the story needs. Sources disagree on a best length, and Shorts can be up to three minutes. Shorter is easier to finish, so cut until something is missed. If the user has Studio numbers, trust those over any general advice.

## Check the script

`python3 scripts/check_script.py script.txt` reads the `NAME: words` and `PAUSE: seconds` format. It prints the length, first-line size, long stretches by one voice and whether the ending echoes the start. These are warnings to think about, not rules. A person still has to judge whether it is interesting.

## Packaging

- **Title:** the rule or the broken promise, under about 50 characters, true to the story. Do not give the twist away. Give one main title and three others that raise *different* questions.
- **First frame:** one face, one strange thing, strong contrast.
- **Thumbnail:** custom Shorts thumbnails began rolling out in July 2026. If the user has them in Studio, draw one with the story's own code. They show at about 3:2, so keep the face in the middle.
- **Related video:** after posting, set the next part or a compilation as the Short's related video in Studio.
- **Hashtags:** three to five that match. They help a little with topic, and are not required. Use `#roblox` only if the user wants it and the video fits it. This animation is Roblox-*style* and is not made in Roblox, so do not claim it is.
- **Pinned comment:** a question with two sides, or a hunt for a clue. Not "did you like it?".
- **Time of day:** YouTube's Shorts lead has said not to worry about it. Quality matters more than posting many weak videos.
- **Trends:** big Roblox games bring large, short waves of interest. Borrow the feeling (losing something rare, a timed event), not the game's characters or names.

## Parts and series

- Prefer complete stories. The user's later parts have not passed their first parts, and a newcomer who sees "(Part 3)" may feel they missed something. Do not plan parts in advance.
- Leave "(Part 3)" out of the title. Give the part its own title, and say which part it is in the description.
- Make part 2 when part 1 did better than the channel usually does, or viewers ask for it.
- Every part needs its own first line and payoff, because most people will see it alone.
- End a part on its cliffhanger, with no "follow for part 2" in the video. Say it in the pinned comment.
- With about eight finished stories, offer a 12 to 22 minute compilation. Several in this niche have 300,000 views or more. Ask the user first whether they want it vertical or widescreen.
- Keep the world and heroes, and change the situation *and* the outcome.

## What kind of video

- Stories first. In search results on 31 December 2026, rule stories and scary stories had far more views than fight-only clips. Use a fight as the peak of a story.
- Funny or warm twists on a scary idea can beat the serious version. Offer at least one in every five ideas.
- Mix lengths, about 40 seconds and about 2:20, and let the user's Studio numbers decide.

## Stay safe

- Do not use a template story with swapped nouns. YouTube can stop paying a whole channel for repetitive content.
- Violence needs a story around it. No gore, and no shock for its own sake.
- Original characters and music only. A Short over one minute with an active copyright claim is blocked worldwide.
- "Made for kids" is the user's legal choice. Animation alone does not decide it, but themes and target age matter. Comments are turned off on made-for-kids videos, so a pinned comment will not work. Tell the user to read YouTube's help page, and never advise a false answer.

## Score before posting

Look at the finished video, with the sound off, then answer yes or no:

1. Is the strange thing clear in the first second?
2. Is there one question I want answered?
3. Does each 8-second stretch change something?
4. Can I follow it from pictures and captions?
5. Are faces and hits easy to see on a small screen?
6. Was the twist's clue shown earlier?
7. Does the last line make the first one mean more?
8. Does it stop at once?
9. Is the title true, and does it hide the twist?
10. Is it clearly different from the last video?

Fix every "no" that can be fixed, and tell the user about the rest.

## After posting: learn

Ask for three things from YouTube Studio after a few days: **stayed to watch** (or "viewed vs swiped away"), **average percentage viewed**, and where the **retention line** drops.

| What it shows | What to change next |
|---|---|
| Many swipe away at once | First frame and first line |
| Stays, then drops at one moment | Cut or change that beat |
| Slow slide all the way | Raise the cost sooner; fewer explanations |
| Good watching, few views | Give it time, then try a wider idea |
| Line rises at the end or goes over 100% | People rewatch: use that kind of ending again |
| Many comments on one character | Bring them back |

Compare with the user's own usual numbers, not with targets from blogs. Change one thing at a time. Keep the table in `references/channel.md`: each video's first line, length, stayed to watch and percentage viewed. After about ten videos it is better evidence than anything in this skill.
