# 📄 Paper-Reel Engine — Code-Generated Paper-Cutout Story Reels

Turn **any topic** into a ~50s vertical (9:16) storytelling video in the signature
**handmade paper-cutout marionette diorama** style — built 100% by code, **video-only**
(no voiceover, no audio track).

This repo is both:
- 🧠 **An AI agent skill** → read [`SKILL.md`](SKILL.md) for the full step-by-step playbook
- 🔧 **A working pipeline** → zero npm dependencies, HTML5 Canvas + headless Chromium + FFmpeg

## Sample output

> **The Elon Musk Story** — rendered with this exact repo:
> [`assets/elon_musk_story.mp4`](assets/elon_musk_story.mp4) *(720×1280, 50s, H.264, no audio)*

| Character design sheet (`node render.js --chars`) |
|---|
| ![character sheet](assets/character-sheet.jpg) |

## Quickstart

```bash
# 1) install (Debian/Ubuntu) — no npm packages needed
sudo apt-get install -y node ffmpeg chromium

# 2) preview 16 keyframes of the included Elon Musk story
node render.js --preview          # → ~/.cache/elon_preview/frame_XX.jpg

# 3) look at the cast (faces, outfits, moods)
node render.js --chars            # → ~/.cache/elon_preview/frame_chars.jpg

# 4) full render — ~50s reel, video only
node render.js                    # → ~/elon_musk_story.mp4
```

## Make YOUR story (the 60-second version)

1. Copy the repo. You only touch **two files**:
   - `timeline.js` → `SHOTS` (14 shots, timings, transitions) + `SUBTITLES` (Hinglish cards)
   - `scenes.js` → one painter function per scene, built from engine primitives
2. Follow [`SKILL.md`](SKILL.md) step-by-step — topic arc → script → characters → scenes →
   preview loop → final render → verify.
3. Templates with heavy comments live in [`templates/`](templates/).

## Style DNA

- Handmade-cardstock embossing on every frame (normal-lit fBm bump, vignette, dust motes)
- Scissor-cut bevels + drop shadows on every shape (`drawCutout`)
- **Marionette puppets**: strings, brad-rivet joints, blinking eyes, colored irises,
  12+ mood-driven brows/mouths, mitten hands, stubble/beards, glasses, freckles, band-aids
- Child & adult body proportions (`child: true`, `shoulderW`, `headScale`)
- Torn-white-paper subtitles with crimson active-word highlighting
- Tilted spring pop-in paper tags (yellow/cream)
- **11 transitions in two series:**
  - Series 1 (classic): portal zoom · 3D wall turn · split doors · torn wipes · smoke burst
  - Series 2 (paper physics): **accordion fold** · **page turn** · **crumple & toss** · **fold-to-paper-plane** · **shred fall**
- 14 ready pose presets (`PaperEngine.PUPPET_POSES`)

## Transition showcase

Preview any paper-physics transition in a 9.6s demo reel (3 scenes, transition plays twice):

```bash
node render.js --showcase=accordion   # zigzag paper columns fold away one-by-one
node render.js --showcase=pageturn    # scene lifts like a book page & drifts off
node render.js --showcase=crumple     # scene crumples into a ball & gets tossed
node render.js --showcase=plane       # scene folds twice → paper plane swoops off
node render.js --showcase=shred       # scene rips into strips that flutter down
```

Rendered demos live in [`assets/transitions/`](assets/transitions/) — plus the combined
48s showreel `all_5_paper_transitions.mp4`.

In your story's `timeline.js`, set `trans: { type: 'crumple', dur: 1.1 }` etc. — match the
transition to the story beat (failure → crumple, launch → plane, collapse → shred…).
See `SKILL.md` for the full emotion-matching cheat sheet.

## Files

```
paper-engine.js    ← engine: paper shader, puppets, subtitles, tags, transitions (don't touch)
index.html         ← render stage + character-sheet mode
render.js          ← node → chromium → canvas frames → ffmpeg (portable, env-overridable)
timeline.js        ← shots + subtitles for the included sample story
scenes.js          ← 14 fully-worked sample scenes (Elon Musk story)
templates/         ← commented starter templates for a new story
fonts/             ← Anton, Patrick Hand, Courier Prime (local, no CDN)
assets/            ← sample MP4 + character sheet
```

## License

MIT — use it, remix it, tell better stories with it.
