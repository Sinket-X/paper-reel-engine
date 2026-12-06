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
- **8 transitions, all reverse-engineered frame-by-frame from the reference reels:**
  - `portal` — 3-phase zoom-through (window *previews* the next scene first!)
  - `wall3d` — double-door + cream year-wall with **odometer-rolling digits** (2026 → 1983)
  - `whip` — heavy motion-blur frame slide with speed lines + settle bounce
  - `vehicle` — blurred paper bus/car squeegee-wipe revealing the next scene behind it
  - `split` doors · `torn` wipes · `smoke` burst in the next scene's palette
- 14 ready pose presets (`PaperEngine.PUPPET_POSES`)

## Transition showcase

Preview any transition in a 9.6s demo reel (3 scenes, transition plays twice):

```bash
node render.js --showcase=portal     # 3-phase window zoom-through
node render.js --showcase=wall3d     # double doors + odometer year-wall 2026→1983
node render.js --showcase=whip       # motion-blur whip pan
node render.js --showcase=vehicle    # blurred bus squeegee wipe
node render.js --showcase=smoke      # palette-matched paper smoke blast
```

Rendered demos live in [`assets/transitions/`](assets/transitions/) — plus the combined
48s showreel `all_5_masterclass_transitions.mp4`.

In your story's `timeline.js`: `trans: { type: 'wall3d', dur: 1.15, years: ['2026','1983'] }`,
`trans: { type: 'vehicle', dur: 0.9, variant: 'bus' }`,
`trans: { type: 'smoke', dur: 1.0, tint: ['#F4EFE4', '#D94A3A', '#E8842C'] }` —
match the transition to the story beat (see SKILL.md cheat sheet).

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


## Engine 2 — Crayon Storybook (`crayon/`)

Bold-outline crayon storybook reels with **real-human jointed characters** (huge
expressive eyes, colored iris, brows/lips/ears/stubble, side-part hair), painterly
crayon scenes, torn-line / blur / whip / push transitions, hook tag + PART badge,
torn-white captions with crimson keywords, and a configurable watermark.

```bash
cd crayon
node render.js --preview   # 16 preview frames
node render.js --chars     # character design sheet
node render.js             # full story MP4 (sample: crayon/elon_crayon_story.mp4)
```


## Engine 3 — Buffett Reel (`buffett/`)

Warren Buffett "COLA KA BADSHAH?" — same crayon storybook engine with aged
characters (`hairstyle: 'elder'`), cola crates/bottles, stock ticker boards,
year calendars, coin piles, gift-giving finale. 15 scenes, 44.9s, no audio.
```bash
cd buffett && node render.js          # full render (93s on 4-core)
```
