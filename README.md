# youtube-video-growth-toolkit

Claude skills for making blocky 3D story Shorts (vertical 9:16) and giving them the best chance on YouTube.

| Folder | What it does |
|---|---|
| `plugins/blocky-story-shorts` | Story, voices, 3D animation in code, captions, finished video |
| `plugins/scary-story-shorts` | The same for scary stories, with monster and violin music |
| `plugins/clean-fight-scenes` | Fight scenes and the checks for them |
| `plugins/viral-roblox-shorts` | Ideas, first frame, titles, posting and learning from the numbers |
| `research` | `search_niche.py` lists Shorts for a few YouTube searches; `median_views.py <saved list>` gives the middle view count |
| `docs` | A preview picture |

To upload a skill to claude.ai, zip the folder that holds its `SKILL.md`:

    cd plugins/blocky-story-shorts/skills && zip -r blocky-story-shorts.zip blocky-story-shorts

Private YouTube Studio numbers (`channel.md`) are not kept here, because this repository is public.
