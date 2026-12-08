# 📄 Paper-Reel Engine — V10 LIVING CHARACTER & STORYBOOK CONSTITUTION

> **READ THIS BEFORE WRITING A SINGLE LINE OF SCENE CODE.**
> This skill turns **ANY user topic, story, or audio** (real-life biopics like *Panchayat's Faisal Malik*,
> anime/cartoons like *Shinchan* or *Oggy & Jack*, history, or original stories) into a **hand-painted
> 300gsm watercolor storybook reel** where characters feel **truly ALIVE, recognizable, and deeply emotional** —
> NEVER generic robotic template dolls or dead static slides.

---

## 🧠 PHASE 1 — MANDATORY TOPIC RESEARCH & CHARACTER BIBLE (NEVER GUESS!)

When the user gives you a **topic, script, or audio file**:

1. **RESEARCH FIRST**: Search or retrieve exact visual facts about the real people / cartoon characters and their actual world:
   - Real person (e.g., *Faisal Malik / Prahlad Cha*): face shape, mustache/beard style, hair/balding pattern, signature clothes (kurta/vest/shirt), iconic settings (Indian railway platform bench at night, Phulera village courtyard, tea stall, film set).
   - Cartoon/Anime (e.g., *Oggy & Jack*, *Shinchan*): exact body silhouette (pear cat vs sleek cat vs chibi kid vs tall square-jaw adult), exact color hexes, muzzle/nose/ear/tail shapes, signature props (red pill nose, bandage & medicine bottle, yellow plaid blazer, Futaba bus).
2. **DECIDE THE RIG TYPE PER CHARACTER** (CRITICAL — NEVER force a non-human or iconic silhouette into a generic human box!):
   - **Bespoke Living Rig (`livingRig` + `softCutout` + `drawExpressiveEyes` + `drawExpressiveMouth`)**: MANDATORY for animals, cartoon icons, insects, mascots, or any character with a non-standard silhouette! Write a dedicated ~50-line bespoke painter function wrapped in `CE.livingRig(ctx, opts, t, drawFn)` so it automatically gets breathing, blinking, squash-stretch, stop-motion 10fps boil, and grounded shadows while keeping 100% iconic silhouette accuracy!
   - **Storybook Human Rig (`drawStoryChar` + `customFace`)**: Use for human characters (adults & chibi kids), customizing `headShape`, `hairstyle`, `glasses`, `stubble`, `mustache`, `plaid`, and writing a bespoke `customFace(ctx, F)` whenever a real person's face needs extra signature landmarks!
3. **WRITE A 5-BULLET CHARACTER BIBLE BEFORE CODING**:
   - Silhouette test: If you blacked out the character, would someone recognize them instantly?
   - Palette: 3–4 exact luminous watercolor hexes (NO muddy grey-brown!).
   - Emotional arc across the reel: List the 4–6 emotions this character acts out (e.g., *smug → furious shout → shocked → midnight guilt → shy blushing care → warm tearful smile*).

---

## 🎭 PHASE 2 — LIVING EMOTION ACTING (NO DEAD / STATIC CHARACTERS!)

A character standing frozen in one pose for 3 seconds = **AUTOMATIC REJECTION**. Every shot MUST feel alive:

1. **Emotion Morphing INSIDE Every Shot (`CE.emotionTrack`)**:
   Use `CE.emotionTrack(lt, keyframes)` so expressions, arms, posture, squash-stretch, and blush morph ON BEAT with the narration:
   ```js
   const act = CE.emotionTrack(lt, [
     { t: 0.0, mood: 'smug',     armL: -18, armR: -18, squash: 0.0,  blush: 0, handsOnHips: true },
     { t: 1.4, mood: 'smug',     armL: -18, armR: -18, squash: 0.14, handsOnHips: true },
     { t: 1.65, mood: 'shout',   armL: 64,  armR: 64,  squash: -0.14, blush: 0, handsOnHips: false },
   ]);
   ```
2. **Micro-Acting Details That Create Soul**:
   - **Natural Breathing & Blinking**: Automatic via `livingRig` & `drawStoryChar`.
   - **Eye Direction (`lookX / lookY`)**: Characters look AT the person they're yelling at, DOWN when guilty/ashamed, or AT the prop in their hand!
   - **Expressive Eyelids (`drawExpressiveEyes`)**: `'heavyLid'` (smug), `'angry'` (slanted down), `'guilty'` (slanted inward sad), `'happy'` (`^ ^`), `'wide'` (shocked), `'mismatched'` (cartoon quirk).
   - **Expressive Mouths (`drawExpressiveMouth`)**: `'smirk'`, `'shout'` (open teeth+tongue+speech-flap), `'bigGrin'` (toothy proud), `'fangFrown'` (heartbroken), `'shySmile'`, `'laugh'`.
   - **Comic Acting FX (`drawComicFX`)**: `'blushHatch'` (diagonal pink pencil strokes `///` for secret kindness/warmth!), `'angerSpark'`, `'sweatDrop'`, `'explosion'` (smoke puffs + yellow starburst rays!).
   - **Physical Story Props**: Characters INTERACT with props tied to the story (holding a bandage & medicine bottle, sleeping under a quilted puffy blanket, carrying a sleeping child, sitting on a railway bench with a worn suitcase, welding a tiny yellow escape door onto a cage!).

---

## 🎙️ PHASE 3 — AUDIO & STORY BEAT-SYNC WORKFLOW

- **If the user supplies an Audio file (`.mp3` / `.wav`)**:
  1. Probe exact duration with `ffprobe` and transcribe/align every spoken phrase to exact `[start, end]` timestamps.
  2. Sync `SHOTS` durations and `captions` directly to the spoken phrases so every punchline, emotion shift, and torn-paper transition lands on the exact spoken beat!
  3. Render with `--audio=path/to/voice.mp3` (default without `--audio` remains strictly video-only `-an`):
     ```bash
     node render.js --audio=voice.mp3 --watermark="@Sinket-X"
     ```
- **If the user supplies a Topic or Text Story (no audio)**:
  1. Write a punchy 10–15 shot Hinglish storytelling script (45–52s total, 2–3 short caption cards per shot, 2–4 words per card, `*crimson*` emphasis on the emotional keyword).
  2. Render strictly video-only (`-an`, 0 audio streams) with default `@Sinket-X` watermark (or user's custom `--watermark="@Handle"`).

---

## 🎨 PHASE 4 — 4-PLANE SOFT WATERCOLOR WORLD + FULL TORN TRANSITIONS

1. **Blurred Painterly Backgrounds (ZERO harsh black borders on walls/furniture/trees!)**:
   - Paint backgrounds via `CE.drawDOFLayer(ctx, key, blurPx, fn)` at `3.5–5.5px` blur so hero characters POP off the page!
   - Built-in V9+V10 diorama kits ready to use or remix:
     - Exteriors: `schoolyardDiorama`, `japaneseStreetDiorama`, `storyBus` (exterior + cutaway)
     - Interiors: `workshopDiorama` (pegboard + retro gadget + morning sunbeams), `cozyLivingRoomDiorama` (fish wallpaper + bookshelf + woven rug), `midnightBedroomDiorama` (starry window + quilted puffy blanket), `retroKitchenDiorama` (perspective black-and-white checkered floor + pink fridge + cobalt cabinets), `walnutPosterRoom`
     - 4th-Plane Foreground Bokeh: `foregroundBokehProp` (lens-blurred foreground plant/branch) or `playgroundForeground` (curb + toys + chalk + flowered hedge).
2. **All 5 Torn-Paper Transitions**:
   - `tornWipeL` / `tornWipeR` (`transitionTornWipe`) — vertical jagged white paper wipe
   - `tornWipeDown` / `tornWipeUp` (`transitionTornWipeY`) — horizontal jagged white paper wipe
   - `tornSplit` (`transitionTornSplit`) — **dramatic center paper rip-open** for the story's emotional turning point!
   - `zoomCut` (`transitionZoomCut`) — smooth zoom-in into a cutaway or close-up!
3. **300gsm Cold-Press Paper Shader + Watermark**:
   - Always call `CE.applyStorybookFinish(ctx, tGlobal, { mood, sunGlow })` + `CE.drawWatermark(ctx)` (default `@Sinket-X`, override via `--watermark="@YourHandle"` or `--watermark=none`).

---

## ✅ PHASE 5 — 10-POINT ANTI-SLOP REJECTION GATE (BEFORE DELIVERING!)

Run `node render.js --preview` (16 frames) and visually inspect EVERY frame before doing the full MP4 render. **REJECT AND FIX** if ANY item fails:
1. ❌ Generic human template used for a distinctive animal/cartoon/iconic character? → Rebuild with `livingRig` + `softCutout`.
2. ❌ Character frozen with the same expression across the whole reel? → Add `emotionTrack` morphs + varied eye/mouth/arm poses.
3. ❌ Background sharp/cluttered with thick black outlines competing with hero? → Blur background `3.5–5px` via `drawDOFLayer`, remove heavy outlines on BG objects.
4. ❌ Muddy grey/brown daylight or flat unshaded digital fills? → Use luminous watercolor palette + `softCutout` / `toonFill` shading + `applyStorybookFinish`.
5. ❌ Missing breathing, blinking, or contact shadows? → Wrap in `livingRig` / `drawStoryChar`.
6. ❌ Frame 0 showing fallback Arial font instead of bold condensed `Anton`? → Ensure `await document.fonts.load('54px "Anton"')` runs before frame 0.
7. ❌ Captions overlapping heads, clipped off-screen, or overlapping across cuts? → Keep 2–4 words, snug torn strip at `y=982`, characters standing cleanly above `y=920`.
8. ❌ Only 1 transition repeated everywhere? → Alternate `tornWipeL/R`, `tornWipeDown/Up`, and save `tornSplit` (center rip-open) for the main twist!
9. ❌ Watermark missing or unreadable? → Verify `@Sinket-X` (or user's `--watermark`) sits cleanly right above the caption strip (`y=898`).
10. ❌ Missing working showcase reference? → Compare your output directly against `storybook-demo/` (V9 human storybook) and `living-demo/` (V10 bespoke living emotion characters)!

---

# 📄 Paper-Reel Engine — V9 Watercolor Storybook Skill (Primary Foundation)

> **USE THIS V9 ENGINE FIRST** for vibrant, hand-painted **cold-press watercolor storybook reels**
> (4-plane Depth-of-Field dioramas, clean charcoal-ink storybook puppets, torn-paper wipes &
> center rip-open transitions, 3-piece hook stack + red scalloped PART seal, snug jagged white
> subtitles with crimson keywords, and a user-configurable watermark defaulting to `@Sinket-X`).

---

## 1. Quickstart (New Story in 2 Files)

Copy `templates/crayon-index.html`, `templates/crayon-scenes-template.js` → `scenes.js`,
`templates/crayon-timeline-template.js` → `timeline.js`, and `crayon/render.js` → `render.js`
into your story folder, then run:

```bash
# Preview 16 keyframes (default watermark: @Sinket-X)
node render.js --preview

# Preview or render with a custom user watermark
node render.js --preview --watermark="@YourHandle"
node render.js --watermark="@YourHandle"

# Hide watermark explicitly (if requested)
node render.js --watermark=none

# Environment variable override also supported
WATERMARK="@YourHandle" OUT_MP4=./my_story.mp4 node render.js
```

Working reference calibration suite: `storybook-demo/` (`cd storybook-demo && node render.js --preview`).

---

## 2. V9 Visual DNA Constitution (NON-NEGOTIABLE QUALITY BAR)

Every single frame of a V9 Watercolor Storybook reel MUST obey these 8 rules:

### Rule 1 — 300gsm Cold-Press Watercolor Paper Emboss (NEVER flat digital, NEVER muddy brown!)
- Always call `CE.applyStorybookFinish(ctx, tGlobal, { mood, sunGlow })` ONCE at the timeline level.
- Built-in moods:
  - `'day'` — bright, luminous, clean storybook daylight (ZERO muddy purple-grey wash!).
  - `'golden'` — warm backlit afternoon glow; pair with `sunGlow: { x, y, r: 440, alpha: 0.36 }`.
  - `'sunset'` — soft peach/coral morning or evening warmth.
  - `'warmInterior'` — cozy walnut spotlight room with deeper edge vignette.
  - `'night'` — cool slate-navy grade with warm lit windows.
- The engine automatically composites a directional normal-lit **300gsm cold-press watercolor paper tooth** (`watercolorPaperCanvas()`) + subtle 10fps grain + **4-sided storybook page frame border vignette**.

### Rule 2 — 4-Plane Cinema Depth-of-Field (DOF) Architecture
Never draw flat 1-plane scenes. Every exterior scene MUST compose 4 distinct depth planes using `CE.drawDOFLayer(ctx, cacheKey, blurPx, drawFn, ox, oy)`:
1. **Plane 1 — Far Background (`blur: 5.0px`)**: Watercolor sky (`storybookSky`), soft blurred clouds, distant buildings/roofs, roof flags, distant utility wires. Moves at `0.28×` camera pan.
2. **Plane 2 — Mid-Background (`blur: 1.8–2.4px`)**: Layered watercolor tree canopies (`blurTreeCanopy`, with optional `cornerBranch: true` blurred overhanging foreground branch) + `picketFence` or pastel neighborhood houses. Moves at `0.55–0.72×` pan.
3. **Plane 3 — Action Midground (RAZOR SHARP)**: `drawStoryChar` puppets, `storyBus` (exterior or cutaway), grass edge, ground path, grounded contact shadows. Moves at `1.0×`.
4. **Plane 4 — Foreground Framing Cradle (CRISP)**: `playgroundForeground` (horizontal brown wooden curb, red rubber ball, blue bucket + yellow shovel, oval stepping stones, colorful chalk sticks, scalloped olive-green bottom hedge dotted with pastel flowers) OR crayon-asphalt road with soft dashed center lane. Moves at `1.18×` pan.

Ready-made 4-plane diorama kits exported by `window.CrayonEngine`:
- `schoolyardDiorama(ctx, { mood, sun, pan, cornerBranch, onAction }, t)`
- `japaneseStreetDiorama(ctx, { mood, sun, roadY, pan, vendingMachine }, t)`
- `storyBus(ctx, { x, y, scale, cutaway, label, signText, moving, onInterior }, t)`
- `walnutPosterRoom(ctx, { floorY, posters }, t)` + `drawPinnedPoster(ctx, opts)`

### Rule 3 — Clean Hand-Inked Storybook Outlines (NO clunky white sticker halos!)
- `PAPER_EDGE` defaults to `false` in V9. Every character & prop uses crisp, warm charcoal-brown hand-inked contours (`#2C211B`, `2.2–2.7px`), subtle directional watercolor shading, vertical colored-pencil grain (`verticalGrain: true`), and orthogonal fabric plaid grids (`patternPlaid`).
- Brass joint screws are opt-in only (`cfg.joints: true`). Default limbs use clean curved elbow seams.

### Rule 4 — Expressive Storybook Puppets (`drawStoryChar`)
Use `CE.drawStoryChar(ctx, cfg, pose, t)` for both adults and chibi kids:
- **Body types**: `bodyType: 'adult'` (tall storybook proportions, boxy blazer/vest/apron/shirt) or `bodyType: 'kid'` (big expressive head ~44% height, short cute torso, t-shirt + collar + shorts + sneakers).
- **Head shapes**: `headShape: 'rect' | 'round' | 'oval' | 'square' | 'bean'`.
- **Textured hairstyles**: `'perm'` (coiled perm curls w/ highlight rims), `'crop'`, `'swoop'`, `'buzz'`, `'pigtails'`, `'baldElder'`, `'housewifeBun'`, `'short'`.
- **Eyes & Faces**: `eyeStyle: 'squint' | 'anime' | 'dot' | 'happy' | 'wide' | 'closed'`, `thickBrows: true`, `glasses: 'tintedRect' | 'rect' | 'round'`, `stubble: true`, `cheekLines: true`, `blush: true`, `mustache: true`, `hat: 'driverCap'`, `pocketTag: true`, `plaid: true`, comic `fx: 'sweat' | 'anger'`, PLUS full `likeness: 'custom', customFace: fn` hook!
- **Acting & Choreography Poses**: `mood: 'frown' | 'neutral' | 'smile' | 'warmSmile' | 'laugh' | 'worried' | 'shock'`, `walk`, `run`, `sit`, `drive`, `fall`, `wave`, `cheer`, `carryChild`, `handOnHip`, `reachOut`, `flipX`, `armL/armR/elbowL/elbowR`.
- Automatic subtle 10fps stop-motion paper boil (`paperJitter`) keeps every puppet alive.

### Rule 5 — 3-Piece Opening Hook Stack & Mid-Scene Floating Callouts
- **Opening Hook (`t < 2.8–3.2s`)**: Call `CE.drawHookStack(ctx, { eyebrow, title, part }, t / dur)`:
  1. Dark charcoal ripped-paper eyebrow strip (`"KASUKABE KA SACH"`, bold white Anton).
  2. Wide bright canary-yellow ripped-paper main hook banner (`"PRINCIPAL YA GANGSTER?"`, bold black Anton, `-1.6°` tilt).
  3. 12-point serrated crimson `PART` seal badge overlapping top-right (`drawPartBadge`).
- **Mid-Scene Callouts**: Call `CE.drawCalloutTag(ctx, text, prog, { style: 'cream' | 'yellow' | 'dark', x, y, tilt })` for character names (`"PRINCIPAL TAKAKURA"`) and punchy reaction tags (`"GANGSTER?"`, `"NAAM BHI FILMI!"`).

### Rule 6 — Snug 4-Edge Jagged Torn-White Captions + Configurable Watermark (`@Sinket-X`)
- **Watermark**: Drawn automatically via `CE.drawWatermark(ctx)` centered directly ABOVE the caption strip (`y = 898`, ~70.2% H), translucent warm cream Anton uppercase with readability shadow.
  - Default is **`@Sinket-X`**.
  - User can override via `--watermark="@Handle"` (or `--wm=`, `WATERMARK=`, `?wm=`, `CE.setWatermark('@Handle')`). Pass `none` or `""` to hide.
- **Torn Captions**: `CE.drawTornCaption(ctx, 'JO CHEHRA *DARATA* THA', prog, idx)`
  - High-detail 4-edge jagged torn white paper strip (`#FAF8F2`) with deep physical drop shadow.
  - Snug dynamic width (tight scrap for 1 word like `"*DO*"`, wider strip for 3–4 words).
  - Wrap emphasized keyword(s) in `*asterisks*` to render them vibrant scarlet (`#DF1C18`) from frame 1.
  - Strictly 2–4 words per card; zero overlap across shot boundaries.

### Rule 7 — Signature Torn-Paper Transitions (Mix & Match to Story Beats!)
- `tornWipeL` / `tornWipeR` (`transitionTornWipe`): High-detail jagged white torn-paper edge sweeping horizontally with cast shadow — standard scene switch (`dur: 0.45s`).
- `tornSplit` (`transitionTornSplit`): **Dramatic center paper rip-open!** Tears Scene A vertically down a jagged zigzag seam and pulls both torn halves apart left & right to reveal Scene B underneath — use for major story twists & emotional turns (`dur: 0.55–0.60s`).
- `zoomCut` (`transitionZoomCut`): Smooth punch-in cross-blend (e.g. exterior vehicle → cutaway interior, `dur: 0.45s`).
- `whip` / `cut`: Snappy whip pan or 2-frame settle hard cut for comedic/impact beats.

### Rule 8 — Explicit Font Preloading & Zero-Audio Delivery Spec
- **ALWAYS preload fonts explicitly before frame 0** in `index.html`:
  ```js
  await Promise.all([
    document.fonts.load('54px "Anton"'),
    document.fonts.load('28px "Anton"'),
    document.fonts.load('32px "Patrick Hand"'),
  ]);
  await document.fonts.ready;
  ```
- **Final MP4 verification**: `720×1280`, `30fps`, `h264`, `pix_fmt=yuv420p`, `color_range=tv`, **ZERO audio streams (`-an`)**.
- Always run `node render.js --preview`, stitch a 4×4 contact sheet, inspect visually side-by-side before full render!

---

## Legacy Engines & Playbooks (Engines 1–3, V6–V8.1 Reference)

# SKILL — Paper-Cutout Story Reel Generator (AI Agent Guide)

> **Skill name:** `paper-reel-engine`
> **Purpose:** Turn ANY topic into a 45–55s vertical (9:16) storytelling video in the signature **handmade paper-cutout marionette diorama** style — entirely generated by code. Video-only output (NO voiceover, NO audio track).

This file IS the skill. An AI agent that follows it step-by-step will produce a finished reel from a one-line topic prompt. Do not skip steps. Do not parallelize the render with other heavy work.

---

## 0. What you are building

A single MP4:

| Property | Value (hard requirement) |
|---|---|
| Resolution | **720 × 1280** (9:16 vertical) |
| Frame rate | **30 fps** |
| Duration | **~50 s** (1,500 frames) |
| Audio | **NONE — zero audio streams. Video only.** |
| Codec | H.264 `libx264`, `yuv420p` (TV range!), `-crf 18`, `+faststart` |
| Style | Paper-cutout diorama + marionette puppets + torn-paper subtitles + paper tags + 5 signature transitions |

---

## 1. Install (one-time, ~2 min)

The pipeline needs exactly three tools and **zero npm packages**:

```bash
# Debian/Ubuntu
sudo apt-get install -y node ffmpeg chromium
# (if chromium package is unavailable, use: google-chrome or chromium-browser)
```

Check: `node -v` (≥18), `ffmpeg -version`, `chromium --version`.

---

## 2. Repository map

```
paper-reel-engine/
├── SKILL.md                  ← you are here (the agent playbook)
├── README.md                 ← human overview
├── paper-engine.js           ← THE ENGINE. Paper shader, puppets, subtitles, tags, transitions.
│                                 DO NOT MODIFY unless adding a reusable primitive.
├── index.html                ← render stage (fonts, canvas, frame streaming). Contains the
│                                 `chars` mode = character design sheet test page.
├── render.js                 ← node server: chromium → canvas JPEG frames → ffmpeg → MP4.
│                                 `node render.js --preview` (16 keyframes)
│                                 `node render.js --chars`   (character sheet)
│                                 `node render.js --showcase=<tr>` (transition demo reel → ~/trans_<tr>.mp4)
│                                 `node render.js`           (full 1,500-frame MP4)
├── showcase.js               ← 3-scene demo timeline that showcases ONE transition
│                                 (tr param: accordion|pageturn|crumple|plane|shred)
├── timeline.js               ← SHOTS array + SUBTITLES array (you will edit this)
├── scenes.js                 ← 14 scene painters (you will rewrite this for your topic)
├── templates/
│   ├── scenes-template.js    ← heavily-commented 3-scene starter to copy from
│   └── timeline-template.js  ← heavily-commented 3-shot starter to copy from
├── examples/                 ← extra worked examples (see scenes.js at repo root = Elon Musk story)
├── fonts/                    ← Anton, Patrick Hand, Courier Prime (local @font-face — no CDN)
└── assets/
    ├── character-sheet.jpg   ← what `--chars` produces
    ├── elon_musk_story.mp4   ← finished sample reel made with this exact pipeline
    └── transitions/          ← 5 paper-physics transition demo reels (01…05 + combined showreel)
```

**The only two files you edit per story:** `scenes.js` and `timeline.js` (+ optionally the
puppet list inside `index.html`'s `chars` mode to preview YOUR characters).

---

## 3. THE PROCESS — work strictly in this order

### STEP 1 — Understand the topic (do this before writing any code)

1. Research the subject (web search if needed). Extract the **emotional arc**, not just facts:
   - HOOK: pain or intrigue in the subject's early life (bullying, poverty, obsession…)
   - RISE: first spark, obsession, grind, sacrifice
   - CRISIS: the lowest point — failure, ridicule, near-death of the dream
   - TURN: the one bet / breakthrough that changed everything
   - PAYOFF: success + callback to the childhood dream (ending mirrors the opening)
2. Compress it into **12–15 beats**. One beat = one scene = 2.5–5 s.
3. Write the beats as a table before coding. Example (Elon Musk reel):

   | t (s) | scene | beat | tag | subtitle (Hinglish) |
   |---|---|---|---|---|
   | 0.0–2.6 | school corridor | bullied kid | `12 SAAL KA LADKA` | SCHOOL MEIN ROZ / PIT-TA THA |
   | 2.6–6.2 | night balcony | modern fame hook | `?` | AAJ ZAMEEN SE / AASMAN TAK |

### STEP 2 — Write the script (Hinglish subtitle cards)

- Subtitles: **2–4 punchy words** per card, conversational Hinglish (Roman script), like speech a friend would use.
- Each card displays **1.2–1.5 s**. Cards must not overlap scene boundaries badly — start cards ~0.1 s after a shot starts.
- The **active word** (most important word of the card) renders crimson-red — engine does this automatically by tinting word index `(floor(progress * wordCount)) % wordCount`.
- Tags: small tilted paper labels (`PRETORIA · 1983`, `$18 · GHANTA`) — 1–3 words or a number/date.

### STEP 3 — Design the characters

All humans are **marionette puppets** drawn by `PaperEngine.drawPuppet(ctx, cfg, pose, t)`.
Character options (`cfg`):

| Key | Values | Use for |
|---|---|---|
| `x, y, scale` | stage position; ground = feet Y; scale 0.5–1.25 (hero 1.05–1.2) | staging |
| `child` | `true` → big head (1.14×), narrow shoulders (25), slim neck | kids/teens |
| `shoulderW` | 25–30 | build |
| `headScale` | 0.95–1.2 | proportions |
| `hairStyle` | `'elon_kid'` `'elon_adult'` `'bun'` `'spiky'` | silhouette |
| `hairColor` | any hex | |
| `faceShape` | `'round'` `'oval'` `'square'` | character variety |
| `irisColor` | hex (default `#3E6E5E`) | eye color |
| `outfit` | `'blazer'` `'school'` `'suit'` `'hoodie'` `'tshirt'` `'overalls'` `'silhouette'` | costume |
| `topColor` `pantsColor` `underShirt` `shoeColor` | hex | palette |
| `beard` | `'stubble'` (dotted) `'full'` (paper shape) | adults |
| `glasses` `freckles` `bruised` | `true` | character detail |
| `strings` | `false` hides marionette strings (use inside frames/photos) | |
| `seed` | number → unique blink/freckle pattern | |

**Poses come from the preset library** — `PaperEngine.PUPPET_POSES`:
`idle, happy, laugh, sad, defeated, determined, shock, angry, grit, explaining, pointingUp, cheer, cower, working`.
Spread them and override: `{ ...PE.PUPPET_POSES.working, lShoulder: 60 }`.

Mood vocabulary (drives brows + mouth + blush automatically): `sad, worried, determined, grit, angry, shock, cunning, sleep, smile, happy, laugh, neutral`.

Pose conventions: `lShoulder/lElbow > 0` swings LEFT arm outward-left; `rShoulder/rElbow > 0` swings RIGHT arm outward-right. Values 0–130°.

> **RULE (audience reads faces!):** every character in every scene must have an explicit
> `mood` + directional `lookX/lookY`. A neutral unstaged face kills the story.
> Emotion beats: sad→`defeated`, bullying→`angry`+`grit`, victory→`cheer`/`laugh`,
> failure→`shock`, resolve→`determined`.

**Test your characters FIRST:** put your cast into the `chars` mode table in `index.html`,
run `node render.js --chars`, open `~/.cache/elon_preview/frame_chars.jpg`, iterate until the
cast reads well. Use `assets/character-sheet.jpg` as the reference of a good sheet.

### STEP 4 — Design the scenes (this is where the craft is)

Each scene is a painter function `function sceneNN_name(ctx, lt, gt)` where
`lt` = local time in shot (s), `gt` = global time. Register it in `window.ElonScenes`.

Use these engine primitives (from `window.PaperEngine`):

| Primitive | What it draws |
|---|---|
| `drawRoomStage(ctx, wallA, wallB, floorA, floorB, floorY)` | two-tone wall + floor with soft paper gradient |
| `drawLightCone(ctx, x0,y0,r0, x1,y1,r1, colA, colB)` | volumetric spotlight cone |
| `drawCutout(ctx, pathFn, color, opts)` | THE core: scissors-cut paper shape with pale bevel + drop shadow. `opts.bounds=[x0,y0,x1,y1]` required for shadow direction; `opts.shadow=false`, `opts.rim`, `opts.shadowBlur` |
| `drawPaperTag(ctx, text, x, y, {variant:'yellow'|'cream', fontSize, tilt, progress, seed})` | spring pop-in tilted tag |
| `drawTornSubtitle` / `buildTornRectPath` | torn-paper caption strip (engine-managed) |
| `drawPuppet(...)` | characters (STEP 3) |
| `applyPaperFinish(ctx, t, {centerSeam, dust})` | final paper emboss+vignette (timeline calls it — scenes must NOT) |

**PERFORMANCE RULE — cache static backdrops!**
Anything that does NOT move (walls, windows, buildings, bookshelves, blur passes) must be
drawn ONCE into an offscreen canvas and blitted per frame:

```js
// inside scenes.js IIFE, next to the scene fns
const layerCache = new Map();
function drawCachedLayer(ctx, key, drawFn, cw = W, ch = H) {
  let c = layerCache.get(key);
  if (!c) { c = document.createElement('canvas'); c.width = cw; c.height = ch;
    drawFn(c.getContext('2d')); layerCache.set(key, c); }
  ctx.drawImage(c, 0, 0);
}
```

Then inside the scene: `drawCachedLayer(ctx, 'sNN_bg', (b) => { ...all static drawing... });`
Animated bits (flames, screens, puppets, tags, glow) stay on the live ctx.
Blur (`ctx.filter='blur(Npx)'`) is the most expensive op in the pipeline — **never** run it
uncached per frame. Depth-of-field layers (blurred foreground props) are also cached
(`'sNN_fg'`). Render time target: **≤ 0.5 s/frame**; if slower, you forgot to cache.

**Art direction commandments (this is what makes it look like the reference):**
- Palette: desaturated walls (sage, slate, indigo, brick), ONE warm accent per scene (lamp glow, furnace, screen). Avoid neon saturation.
- Layered depth: blurred background (1.5–3px) → mid props → hero puppet → blurred foreground corner (6–7px). Depth = expensive-looking.
- Light logic: every scene has ONE light source; add a `drawLightCone` for it; puppets get a contact shadow ellipse automatically.
- Props are simple paper shapes with `drawCutout` + a hand-drawn detail line (2–3 strokes), never clip-art complexity.
- Hero puppet `scale` 1.05–1.25, feet near `y≈875`, never overlapping the subtitle strip (below `y≈950`).
- Determinism: all randomness via `PaperEngine.mulberry32(seed)` — same seed = same look every frame.

### STEP 5 — Build the timeline (`timeline.js`)

Two arrays only:

1. `SHOTS` — each entry:
   ```js
   { id, start, end, fn: S.sceneNN_name, zoomFrom: 1.0, zoomTo: 1.035,
     seam: true|false,   // vertical center paper seam (mono-tone wall scenes)
     trans: { type, dur } }
   ```
   Transition vocabulary — **all reverse-engineered frame-by-frame from the reference reels**
   (jensen-story cut timings 1.3s/3.7s/5.6s/8.9s/21.9s/24.4s/28.3s/36.6s/40.5s).
   Pick deliberately, alternate types, avoid the same type twice in a row.
   **Match the transition to the story mood** (the agent chooses):

   | type | effect (exactly as the reference does it) | good dur | use when |
   |---|---|---|---|
   | `portal` | **3 phases**: window first *previews* the next scene inside it (inner zoom + warm pulse) → camera pushes through, window expands ~7× faster than the frame with a radial flash → brief landing settle | 0.9–1.0 | entering a memory/world |
   | `wall3d` | **double-door + year wall** (`opts.years: ['2026','1983']`): scene swings open like a door → cream cardstock year-wall behind → year digits **ROLL odometer-style** vertically → the year-wall itself splits into double doors revealing the next scene | 1.15–1.3 | era/date change (the reference's signature move) |
   | `whip` | whole frame slides out with heavy directional motion blur while the next slides in from the right; horizontal speed lines; tiny settle bounce; captions stay pinned | 0.52 | sudden change, panic, urgency |
   | `vehicle` | a BIG blurred paper bus/car (`opts.variant`) crosses L→R like a squeegee — the new scene is revealed **behind it** while the old lingers to its right until exit | 0.9 | journey, travel, "going somewhere" |
   | `split` | center-split sliding doors | 0.46–0.50 | revealing a surprise |
   | `torn_right` | jagged white torn-paper wipe L→R | 0.50 | time passing |
   | `torn_up` | torn-paper wipe upward | 0.46–0.50 | rising hope / lift-off |
   | `smoke` | 50+ LARGE soft paper circles blast from center **in the next scene's palette** (`opts.tint: ['#F4EFE4', '#D94A3A', '#E8842C']`), flood the screen, thin out in place | 1.0 | explosions, chaos, big impact |

   Transitions execute over `[shot.end - dur, shot.end]`; the next shot pre-renders with
   `leadIn = dur`. First and last shots: `trans: null` on the last one.

   **Emotion-matching cheat sheet:** era change → `wall3d` with years · journey → `vehicle` ·
   sudden shock → `whip` · explosion/celebration → `smoke` (tint = next scene's palette) ·
   memory/world entry → `portal` · reveal → `split`.

2. `SUBTITLES` — `[start, end, 'HINGLISH PHRASE']` rows (from STEP 2). The engine draws the
   torn-white strip at `y=975` with red-highlighted active word; nothing else to configure.

Total duration = last shot `end` → keep 49–52 s. `TOTAL_FRAMES = DURATION * 30`.

### STEP 6 — Preview loop (iterate BEFORE the full render)

```bash
node render.js --preview          # 16 keyframes → ~/.cache/elon_preview/frame_XX.jpg
```

Stitch 4-wide strips with PIL/ffmpeg and **actually look at them**. Check, in order:
1. Faces readable at a glance? (brows/mouth clear, no hair-over-brows, no stray marks)
2. Puppets above `y≈950`? Nothing overlapping the subtitle strip?
3. Tags readable, not overlapping heads? Two tags max per scene.
4. Hero scale right? (dominant but ≤ 1.25)
5. Light direction consistent? One accent color per scene?
6. Any uncached blur making frames slow?

Polish → re-preview → repeat (expect 2–3 rounds). Fix visual issues by editing scenes.js.

> **Tooling pitfall:** if you (the agent) write an image with `bash` and inspect it with a
> `read_file`-style tool, those calls must run in SEPARATE turns — parallel calls read the
> file before bash finishes writing it.

### STEP 7 — Full render & verify

```bash
# (optional) preview a single transition in a 9.6s demo reel before the full render:
node render.js --showcase=wall3d    # portal|wall3d|whip|vehicle|smoke

node render.js                    # 1,500 frames → ~/elon_<topic>_story.mp4 (~25 MB)
ffprobe -v error -print_format json -show_format -show_streams out.mp4
```

Verify: duration ≈ 50 s, `720x1280`, `h264`, **`streams` contains ZERO audio**,
`pix_fmt=yuv420p` + `color_range=tv`.
Then extract a 15-tile contact sheet and eyeball the whole story once:

```bash
ffmpeg -y -i out.mp4 -vf "select='eq(n\,45)+eq(n\,120)+eq(n\,255)+eq(n\,420)+eq(n\,560)+eq(n\,660)+eq(n\,780)+eq(n\,930)+eq(n\,1060)+eq(n\,1170)+eq(n\,1250)+eq(n\,1320)+eq(n\,1400)+eq(n\,1460)+eq(n\,1495)',scale=240:427,tile=5x3" -frames:v 1 sheet.jpg
```

Deliver the MP4 only. No audio track, ever.

---

## 4. Style constants (do not drift)

| Constant | Value |
|---|---|
| Paper emboss `paperStrength` | 0.43 (overlay) + 0.30 (soft-light) |
| Cutout bevel | pale cream ~1.4px + drop shadow ~4px |
| Marionette strings | `rgba(28,22,16,0.22)`, from head + both wrists to y=0 |
| Subtitle strip | torn white paper at `y=975`, Anton uppercase ~48px, active word `#D42020`, rest `#181818` |
| Tag colors | yellow `#F2C51C`, cream `#EDE6D4`, dark ink `#181818`, tilt ±4° |
| Skin/blush | `#F1C9AA` + `rgba(224,128,108,…)` |
| Silhouette rim (backlit scenes) | `cfg.silRim` + `outfit:'silhouette'` |

## 5. Common failure modes (learned the hard way)

1. **Slow renders (0.8–2 s/frame):** per-frame blur / gradients inside the scene — wrap in `drawCachedLayer`.
2. **Browser `EACCES`/path errors:** renderer writes to `$HOME` — use env `PREVIEW_DIR`/`OUT_MP4` to override.
3. **Puppet face mush:** brows must be drawn relative to eye Y; hair fringe must stay above `y=-56` (head-local).
4. **`yuvj420p` output:** MJPEG input is full-range; the ffmpeg chain in `render.js` already corrects via `scale=in_range=full:out_range=tv,format=yuv420p` — don't remove it.
5. **Chromium zombie after timeout:** `pkill -9 chromium ffmpeg node` before retrying (careful: quote the pattern so it doesn't match your own shell, e.g. `pkill -9 -f "[r]ender.js"`).
6. **Two CPUs / 4 vCPU sandbox:** ~0.5 s/frame is normal; a 50s reel ≈ 8–15 min. Heavy scenes (city skylines, many cutouts) can spike — cache harder.
7. **CI/runner VMs — chromium crashpad FATAL:** `chrome_crashpad_handler: --database is required` →
   `FATAL:...crashpad_linux.cc...` on GitHub-Actions-style runners means chrome can't start its
   crash handler as a restricted user. Fixes that worked: run the renderer as root
   (`sudo -E node render.js` with `CHROME_BIN` pointing to a working chromium), optionally first
   `sudo sysctl -w kernel.apparmor_restrict_unprivileged_userns=0`. Install a known-good browser via
   `npx playwright install chromium` and pass its binary:
   `CHROME_BIN=~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome node render.js`.
8. **ssh + nohup:** backgrounding a render over ssh keeps the channel open — the ssh call appears to
   "hang". It isn't: close stdin (`< /dev/null`) or check the log in a separate call. Also never
   `pkill -f "node render.js"` from a shell whose own command line contains that string — it kills
   your session.

## 6. Agent checklist before saying "done"

- [ ] Story arc: hook → rise → crisis → turn → payoff + callback ending
- [ ] `node render.js --chars` sheet looks great (faces, outfits, moods)
- [ ] Every scene: cached static layer, 1 light source, accent palette, expressive puppet moods
- [ ] Subtitle cards 2–4 Hinglish words, 1.2–1.5 s, no bad overlaps
- [ ] Transitions varied, durations 0.46–0.72 s
- [ ] Preview inspected ≥ 2 rounds, issues fixed
- [ ] Full render done; ffprobe: 720×1280, 30fps, yuv420p, **0 audio streams**
- [ ] Contact sheet eyeballed end-to-end
- [ ] MP4 delivered (+ mention repo path of scenes.js/timeline.js for future edits)


---

# ENGINE 2 — CRAYON STORYBOOK (crayon/)
Bold-outline crayon storybook style: **real-human jointed characters** (huge eyes,
colored iris, brows, nose, lips, ears, side-part hair, stubble, glasses), painterly
crayon backgrounds, bokeh night skies, film grain + vignette, torn-white caption
strips with crimson keyword, yellow hook tag + red PART badge, configurable watermark.

## Files
`crayon/crayon-engine.js` (engine) · `crayon/scenes.js` (scene fns) ·
`crayon/timeline.js` (shot list + captions + transitions) · `crayon/index.html` ·
`crayon/render.js` (same Node + Chromium + FFmpeg pipeline as the paper engine) ·
`crayon/fonts/` (Anton, Patrick Hand).

## Character system — CrayonEngine.drawHumanChar(ctx, cfg, pose, t)
cfg: { x, y(feet), scale, child, skin, hair, hairstyle:'elon'|'kid'|'bun'|'curly'|'short',
top:'tee'|'jacket'|'hoodie'|'shirt', topColor, pantsColor, shoeColor, iris, stubble,
glasses, lips, seed, likeness:'elon'|'buffett'|'custom', customFace:fn(ctx,F) }
pose: { mood:'neutral'|'happy'|'laugh'|'sad'|'cry'|'shock'|'angry'|'grit'|'determined'|
'worried'|'sleep'|'smug', walk, run, lookX(-1..1), lookY, headTilt, browLift, armL/armR(deg,
0=down), elbowL/elbowR, eyesClosed, kneel, sit, tilt, leftProp/rightProp(ctx,wx,wy), blink auto }
Blinks at ~31% duty-cycle per seed; idle sway/walk bounce automatic. Scale ~1.35-1.5 fills
the 720x1280 frame like the reference (feet y≈1180-1215); ~0.82-0.9 for design sheets.

## ENVIRONMENT-FIRST RULE (the soul of the reel)
AI characters design kar leta hai; environments hi reel ko zinda rakhte hain. Har scene mein:
1. `roomShell(ctx, {floorY, wallTop, wallBot, floorCol, seed, style:'planks'|'checker'|'flat'})`
   — gradient wall + crayon texture + ceiling shadow + plank/checker floor + baseboard
   trim + wall-floor ambient occlusion.
2. `decorateRoom(ctx, seed, floorY, opts, t)` — seeded set dressing: windowNightCity
   (city lights) + lightShaft with drifting dust, or swaying ceilingLamp; 1-2 art pieces
   (posterTaped w/ tape corners: rocket|chart|quote|math, or wallFrame photos);
   plushBookshelf w/ individual leaning books + tiny plant; hangingTags; wallClock;
   pottedPlant; papersStack; ambientDust.
3. Depth: far wall art → mid furniture/characters → `fgDepthProps()` dark foreground
   blobs for cinematic depth.
4. Contact shadows under every furniture piece; light pools over scenes.
Rule: story beat ke hisaab se elements SOCHO pehle (kahan hai? kis time? kis mood?)
then props pick karo — empty walls = dead reel.

## Scene helpers
toonStage (flat wall+floor, outdoor use) · checkeredFloor · bokehNight ·
toonFill/rr/ell/caps · moonWindow, lampGlow, thoughtBubble, skyline, crayonRocket/Bus,
smokePlume, bigFlame, confetti, bunting, crowdMinis · roomShell, decorateRoom,
plushBookshelf, posterTaped, windowNightCity, lightShaft, ceilingLamp, armchair,
pottedPlant, papersStack, wallFrame, shelfBox, hangingTags, wallClock, floorStones,
bushes, fgDepthProps, ambientDust, rug, lightPool, floorPlanks

## Captions & overlays
- `CrayonEngine.drawTornCaption(ctx, 'SAB *HANSTE THE* US PE', prog, index, y=1012)` —
  reference-exact: snug white torn strip at ~78% height (default y), chunky torn
  edges, drop shadow, whole-strip spring pop. `*keyword*` (single or MULTI-WORD,
  e.g. '*PEHLA SHARE*') renders fixed crimson from frame one — NO per-word cycling.
  ~34 strip per reel. Watermark sits above the strip (H*0.688).
- `drawHookTag(ctx, 'HOOK QUESTION?', prog, {y,tilt})` — yellow tilted tag at top.
- `drawPartBadge(ctx, partN, prog)` — red PART bubble beside the hook.
- `drawWatermark(ctx)` / `setWatermark('@HANDLE')` — subtle center watermark on every
  frame; URL `?wm=` overrides for previews.

## Transitions (ctx, bufA, bufB, p)
transitionTornV (jagged white torn line sweep — the signature) · transitionBlurMix
(A blurs out / B blurs in) · transitionWhip (motion-blur slide + speed lines) ·
transitionPush (A zooms into B). Rotate them; keep 0.5-0.55s.

## Story recipe (reference-matched)
35-45s, ~14 shots of 2.8-3.0s, 2 captions per shot (2-4 Hinglish words each, red keyword),
slow 4.5% push-in per shot, opening hook tag + PART badge visible ~1.4s, emotional final
shot holds ~4.3s with a moral caption. Zero audio.

## Render
```bash
node render.js --preview     # 16 sample frames to $PREVIEW_DIR
node render.js --chars       # character design sheet (6 moods/outfits)
node render.js               # full 1,343-frame MP4 (OUT_MP4 env override)
# CHROME_BIN env picks the Chromium binary; watermark: append ?wm=%40HANDLE in index.html
```
Sample outputs: `crayon/elon_crayon_story.mp4`, `crayon/character_sheet.jpg`.


---

# ENGINE 3 — BUFFETT REEL (buffett/)
Warren Buffett "COLA KA BADSHAH?" story using the crayon engine — proves the
engine generalizes to any subject. New pieces vs crayon/:
- `hairstyle: 'elder'` — balding side-puffs + wispy strands (aged characters)
- custom scene props: colaBottle / colaCrate (red-white branding), burger,
  tickerBoard (animated stock rows), calendarWall (crossed-off years),
  coinStack, houseFront, heartBig, gift boxes
- 15 scenes: coin counting kid → first stock at 11 → paper rounds → office →
  Omaha homecoming → cola discovery → 1988 all-in → doubt years → patience
  (calendar 1988→1998→2008 + rising chart) → wealth growth → simple life
  (burger+cola) → giving pledge (hearts/gifts/crowd) → finale podium
- story beats 2 captions/shot, HOOK 'COLA KA BADSHAH?' + PART badge,
  same tornV/blurMix/whip/push transitions, 44.9s, zero audio.
Sample: buffett/warren_buffett_story.mp4


---

# ENGINE 4 — V6 "OG-GRADE" LAYER (decoded from 2 new reference shorts)

Reverse-engineered frame-by-frame from `U3v7S31rmsU` (Mr.Bean) + `6q-Vzhx5xEU`
(John the Don). These specs are now the QUALITY BAR for every scene.

## Measured spec (from pixel sampling + cut detection)
| Element | Reference reality | Engine v6 |
|---|---|---|
| Transitions | HARD CUTS only (scene-cut detection: 18/16 zero-fade cuts; 2-3 frame scale-settle on entrance) | `trans:{type:'cut'}` + settle 1.05→1.0 in 0.18s |
| Camera | push-in + lateral drift, never static | drift = sin/cos ±12px * prog |
| Caption strip | white torn strip, center ≈75.7-83.3% H, snug, keyword crimson from frame 1, font chunkier than 50px | 56px Anton, y=1012 (79% H), stripH 92 |
| Paper cutouts | every element = paper piece: pale rim between fill and dark contour | `toonFill` paper-edge underlay (+4.2px, rgba(250,246,235,.85)) |
| Puppets | visible brass JOINT SCREWS at shoulders/elbows/knees | `jointScrew()` auto via cfg.joints |
| Animation | stop-motion on 2s (~12fps quantized jitter, never buttery) | `paperJitter()` + char micro-jitter |
| Lighting | night = COOL slate/navy grade (never warm); beams = layered translucent cones + elliptical pool | `applyStorybookFinish(ctx,t,night)` + `spotlightBeam()` |
| Tween | tweed/check fabric on jackets | `cfg.check = true` (patternCheck) |

## V6 environment kit (engine exports)
- `ukStreet(ctx,{x,y,scale,seed,night,roadY})` — UK terraced row: 3 brick houses,
  sash windows (lit warm at night), colored doors, lamp post w/ glow, red
  postbox, cobble road at night / dashed day, chimneys.
- `bazaarRow(ctx,{seed,floorY,warm})` — Indian bazaar: pastel 3x2 facades,
  arched shuttered windows, striped awnings, balcony+plant, shop shelves with
  colorful goods, power pole + sagging wires.
- `globeMinis(ctx,{x,y,r,seed},t)` — paper earth + 10 minis STANDING on the
  edge (rotated outward, feet on circle) + twinkling stars.
- `spotlightBeam(ctx,x,topY,groundY,w0,w1,t)` — landing beam: 2 nested cones +
  ground pool + flicker.
- `thoughtCloud(ctx,{x,y,w,h})` — cotton cloud w/ mini silhouettes + trail bubbles.
- `pigeons`, `toyCar` (roof-driver gag), `bedSide` (sleeper+teddy breathing),
  `parkBench`, `shatterShards` (statue-break burst), `jailBars`.
- `setPaperEdge(on)` global toggle; `paperJitter(ctx,seed,t,amp)` for any prop.

## Scene rules (v6)
1. Interiors stay ENVIRONMENT-FIRST (v4); exteriors use ukStreet/bazaarRow.
2. Night shots: `night:true` in timeline shot → cool grade + warm lit windows.
3. Characters/props ALWAYS paper-jitter; nothing is static.
4. Captions: fixed crimson keyword (`*phrase*`), 56px, whole-strip spring pop,
   kill old strip exactly at p=1.0 (overlap bug).
5. Emotional beats get spotlightBeam or globeMinis metaphor; hardware-store
   level of detail in every scene (v4 rule unchanged).

Verified outputs: crayon/elon_crayon_story.mp4 (44.9s, v6) +
buffett/warren_buffett_story.mp4 (44.9s, v6). Style-test harness with 6
reference-beat recreations validated every v6 spec before integration.


---

# AI CHARACTER DESIGN PLAYBOOK (v8.1) — AI KHUD DESIGN KAREGA

## GOLDEN RULE — engine mein koi inbuilt character NAHI hai
Engine sirf PAINTS + PARTS deta hai (toonFill hatch, wobbly outline, ell, palettes,
room kit). Character ka NAAM ho to AI KHUD uski tarah design karega — Elon, Buffett,
Shinchan, Doraemon, ya bilkul naya. Process har character ke liye SAME hai:
**samjho → reference lo → features list → customFace code → world design →
20-point self-check → render.** Engine file edit karne ki zaroorat NAHI —
`customFace` hook har naya character bina engine-touch ke inject karta hai.
(Engine ke `likeness:'elon'/'buffett'` recipes isi process se bane hain — wo
EXAMPLES hain, exception nahi.)

## Step 1 — Character SAMJHO (knowledge first)
Naam padhte hi AI ko pata hona chahiye: kaun hai, body/face type, hair, outfit,
personality, aur uski DUNIYA. Cartoon ho to source-show ka design, real person ho
to photo-accurate. Example: "Shinchan" → Japanese 5 saal ka ladka, round face,
chhoti dot eyes, moti brows, red top + yellow shorts, ghar = Japanese apartment.

## Step 2 — REFERENCE IMAGE LO (mandatory, ittu sa bhi andaza nahi)
- User ne upload kiya? Wahi PRIMARY hai.
- Nahi to khud image-search karo: `<name> closeup face portrait` +
  `<name> full body outfit` + `<name> <signature item>`. 2–3 refs minimum.
- Har ref dekh kar likho: hairline direction, brow shape+height, eye size,
  nose shape, mouth, jaw, skin tone, outfit colors. Ye likha hua spec
  Step 4 ka input hai.

## Step 3 — SIGNATURE FEATURES LIST (5–8 bullets + silhouette test)
Wo 5–8 cheezein jo door se pehchan dein. Har feature measure likho:
`hair: swept-back quiff, forehead open` · `brows: straight, LOW, thick` ·
`glasses: big round, thin silver rim` · `stubble: jaw dot field`.
SILHOUETTE TEST: aankhein-hair-muah CHHUPA do — sirf silhouette se pehchanna
chahiye (bald crown + round glasses = Buffett; green + red nose = Oggy).

## Step 4 — customFace LIKHO (engine edit NAHI)
Scene cfg mein: `{ likeness:'custom', customFace: myFaceFn, hair, skin, ... }`.
Hook head ke CENTER origin par, HAIR ke baad / EYES se pehle chalta hai —
perfect slot: forehead, brows, glasses, freckles, marks. `likeness:'custom'`
deta hi default brows/lids/glasses band kar deta hai.
F kit: `{ hy (head-center y), eyY (eye y), ER (eye radius ≈ headR), headR, hair,
skin, OUTLINE, ell(ctx? no: ell(x,y,rx,ry,rot)), toonFill(ctx, pathFn, fill, opts),
adjustHex(hex,±amt), cfg, pose, t }` — ell/toonFill/adjustHex engine ke hain,
direct call karo.

```js
// scenes.js — naya character (Shinchan-jaisa example)
function shinchanFace(ctx, F) {
  const { hy, eyY, ER, adjustHex } = F;
  // moti chhote brows: high tiny arcs
  ctx.strokeStyle = adjustHex(F.hair, -10);
  ctx.lineWidth = ER * 0.16; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(s * ER * 0.34, eyY - ER * 0.62, ER * 0.20, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }
  // signature cheek blush
  F.ell(-ER * 0.64, eyY + ER * 0.38, ER * 0.17, ER * 0.11, 0);
  F.ell( ER * 0.64, eyY + ER * 0.38, ER * 0.17, ER * 0.11, 0);
}
// scene cfg: { likeness:'custom', customFace: shinchanFace, hair:'#3B2B20', ... }
```
PAPER-CRAFT RULES har naye feature par: toonFill (hatch inside), wobbly double
outline, pastel fills, simple bold shapes. Flat digital color = REJECT.

## Step 5 — Character ka WORLD design (environment-first rule unchanged)
"Shinchan → Japanese ghar: window, sliding door, TV, kutte ka ghar."
Engine kit (roomShell, decorateRoom, windowNightCity, bazaarRow, parkBench,
globeMinis...) + naye seeded props scenes.js mein. Empty wall = dead reel.

## Step 6 — 20-POINT SELF-CHECK LOOP (AI khud chale, min 3 rounds)
```
CHROME_BIN=<chrome> PREVIEW_DIR=/tmp/qaN node render.js --preview
```
→ frame_XX.jpg READ karo → reference ke saath side-by-side compare → SCORECARD
har feature ka: `feature | ref mein | mere mein | PASS/FAIL`. Ek bhi FAIL →
fix → re-preview. Repeat jab tak 8+ features PASS + overall "naam bata do to
pehchan lo" feel. Exact photocopy nahi chahiye — SIGNATURE design accha chahiye.
(Ittu sa mismatch bhi reject — khud hi apna sabse sakht critic bano.)

## Step 7 — Full render + final QA
Contact sheet frame-by-frame, caption overlap mid-shot check, ffprobe 720x1280
30fps yuv420p **0 audio**, watermark @SINKETX, phir deliver.
