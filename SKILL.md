---
name: paper-reel-engine
description: >-
  Studio-grade 9:16 vertical animated storytelling reel skill (720x1280 @ 30fps)
  with an Anti-Laziness Craft Mandate and a mandatory 10/10 Frame-by-Frame
  Self-Rating & Fix Loop. Produces organic illustrated animals & humans
  (V12), hand-cut watercolor paper-craft puppets (V11), living emotion acting
  (V10), word-by-word active RED karaoke captions, 7 cinematic torn-paper &
  dissolve transitions, optional audio muxing, and a configurable watermark
  (default: @Sinket-X).
---

# Paper-Reel Engine — Studio Craftsmanship & 10/10 Frame Perfection Skill

> **ANTI-LAZINESS OATH (READ FIRST — NON-NEGOTIABLE):**
> Do **NOT** be lazy. Do **NOT** take shortcuts. Do **NOT** write a thin
> 150-line sketch and call it done. If a story needs **800, 1,200, or 2,000+
> lines** of bespoke character builders, custom props, layered lighting,
> expression morphs, and rich multi-plane environments to look breathtaking,
> **WRITE EVERY SINGLE LINE.**
>
> You are **FORBIDDEN** from rendering the final MP4 or declaring the task
> complete until you have **inspected EVERY SINGLE preview frame one-by-one**,
> fixed even the smallest visual defect in code, re-rendered, and honestly
> verified that **EVERY SINGLE FRAME earns a genuine `10/10`** on the
> automated Perfection Lock (`node scripts/audit-reel.js <dir> --verify-lock`).

---

## Skill Contents

- **This file (`SKILL.md`)** — End-to-end mandatory workflow & anti-laziness rules
- **`references/perfection-rubric.md`** — Full 10-point per-frame rating rubric,
  honesty calibration (6/10 vs 8/10 vs 9/10 vs true 10/10), and micro-defect checklist
- **`references/engine-api.md`** — Complete V12 / V11 / V10 / V9 Canvas engine API
- **`scripts/audit-reel.js`** — Automated anti-laziness code auditor & hard
  `10/10` frame-by-frame scorecard gatekeeper
- **`scripts/sync-captions.js`** — Converts `.srt`, Whisper word-timestamp
  `.json`, or script text into exact word-by-word active RED karaoke cues

---

## Step 1 — Deep Research & Visual Story Bible (Before Writing Code)

1. **Study the topic, story, culture, species, era, and audio beat-by-beat.**
   Never invent generic placeholders. Define concrete visual details for EVERY
   character and location:
   - Exact species/human silhouette, clothing weave (plaid gamcha, lungi,
     saree, kurta, leather tool belt, aviator cap, glasses), fur/hair patches,
     horns/ears/hands, and 4–6 distinct emotional expressions.
   - Exact world lighting (`day` with rotating sunbeams, starry indigo `night`
     with cratered moon & warm streetlamp, `golden` hour, `nostalgic` sepia).
   - Plot-driving **Hero Props** staged at bold readable scale (ringing golden
     bell + sound waves, fraying snapping rope, lantern, campfire, fireflies).
2. **Choose the right visual kit** (see `references/engine-api.md`):
   - **V12 Organic Gouache Storybook** *(DEFAULT for animals, moral tales,
     fables, Indian village & heartfelt stories)* → `storyQuadruped`,
     `storyHuman`, `storySoulEye`, `storyPaintFill`, `storyMacroProp`,
     `storyVillageBackdrop`, `storyForestBackdrop`, `drawStoryBanner` (`story-demo/`)
   - **V11 Hand-Cut Paper-Craft** *(chunky game/toy cutout aesthetic)* →
     `craftPaperPiece`, `craftJointedLimb`, `craftHand`, `craftFace`,
     `craftParticles` (`craft-demo/`)
   - **V10 Living Emotion / V9 Watercolor Storybook** → `livingRig`,
     `emotionTrack`, `softCutout`, `drawStoryChar` (`living-demo/`, `storybook-demo/`)
3. **Plan a 7–10 Shot Emotional Arc** (`Hook → Setup → Bond/Prop → Tension →
   Struggle/Action → Turning Point → Chase/Pan → Emotional Climax/Cliffhanger`)
   with short 2–4 word karaoke caption phrases (`35–55s` total or matched to
   the user's audio duration).

---

## Step 2 — Write Deep, Bespoke, Zero-Shortcut Code

- **Target Depth:** Build rich, dedicated helper functions for custom
  characters, custom props, custom backdrops, and nuanced in-shot motion.
  For original stories, aim for **600–1,500+ lines** in `scenes.js` (NEVER a
  barebones stub!).
- **Hard Anti-Slop Rules:**
  - ❌ **ZERO boxy rectangles** (`fillRect`/`strokeRect`/boxy `rr`) for living
    bodies, heads, or limbs — ALWAYS use curved bezier silhouettes
    (`storyPaintFill`, `storyQuadruped`, `storyHuman`, `craftPaperPiece`).
  - ❌ **ZERO dead black-dot eyes** — ALWAYS use glossy soulful eyes
    (`storySoulEye` or `craftFace`) with catchlights, expressive brows, and
    matching emotion acting.
  - ❌ **ZERO flat solid-hex plastic fills** — ALWAYS layer directional shade,
    dappled chalk/gouache texture, woven patterns, and 300gsm paper tooth
    (`CE.applyStorybookFinish`).
  - ❌ **ZERO frozen statues** — every shot MUST have breathing, blinking,
    stride/action pose, animated props/particles, or smooth camera pan/zoom.
  - ❌ **ZERO static red captions** — NEVER use `*word*` static locks or
    `mode: 'static'`. Let `CE.drawTornCaption` sweep vivid RED word-by-word
    (or pass exact timestamps from `scripts/sync-captions.js`).
  - ✅ **Watermark:** Always call `CE.drawWatermark(ctx)` (default `@Sinket-X`,
    overridable via `--watermark=`, hideable via `--watermark=none`).

---

## Step 3 — Run the Automated Anti-Laziness Code Audit

Before even previewing, verify your code meets baseline craft standards:

```bash
node scripts/audit-reel.js <project-dir>
```

Fix EVERY `[FAIL]` and address `[WARN]` items before proceeding.

---

## Step 4 — THE MANDATORY 10/10 FRAME-BY-FRAME SELF-RATING & FIX LOOP

**THIS IS THE MOST IMPORTANT PHASE. DO NOT RUSH. DO NOT SKIP A SINGLE FRAME.**

Read `references/perfection-rubric.md` before scoring. Then execute this loop
relentlessly:

```bash
# 1) Render ALL 16 preview frames across every scene & transition
PREVIEW_DIR=<project-dir>/preview node <project-dir>/render.js --preview

# 2) Initialize (Round 1) the frame-by-frame scorecard
node scripts/audit-reel.js <project-dir> --init-scorecard <project-dir>/preview
```

Now, for **EVERY SINGLE FRAME** (`frame_00.jpg` through `frame_15.jpg`):
1. **Open and visually inspect the frame image** (never batch-skip, never guess
   without looking at the rendered pixels!).
2. **Rate the frame honestly out of `10`** across ALL 10 criteria in
   `scorecard.json` (`0` or `1` each):
   1. `anatomyCraft` — organic curved anatomy & rich character craft
   2. `soulfulEyesEmotion` — expressive eyes, catchlights, brows & mouth acting
   3. `livingMotion` — dynamic pose, motion cues, particles, or camera pan/zoom
   4. `worldDepth` — multi-plane sky, environment, lighting & grounded shadows
   5. `heroProps` — readable, crafted story props driving the beat
   6. `textureColor` — gouache/chalk mottling, woven fabrics & 300gsm paper tooth
   7. `composition` — balanced 9:16 vertical framing, nothing awkwardly clipped
   8. `bannerWatermark` — zero overlap on `PART`/yellow banners; clean watermark
   9. `karaokeCaption` — torn-white strip with ONLY the active word in vivid RED
   10. `zeroMicroDefects` — ruthless nitpick pass (zero seams, detached shapes,
       flipped brows, cloud alpha bands, or 1px overlaps)
3. **Record a concrete `observation`**, list every single tiny defect in
   `defectsFound`, and set `checked: true`.
4. **THE UNSTOPPABLE FIX RULE:**
   - **If ANY frame scores `9/10` or lower — DO NOT STOP!**
   - Even a tiny defect (a badge corner touching 1 letter, thin horns, a faint
     leg-to-body seam, a slightly tilted eyebrow, an awkward cloud band, a
     stiff hand) makes that frame `< 10/10`.
   - **Update the code** in `scenes.js` / `timeline.js` / `crayon-engine.js`,
     log what you fixed in `fixesApplied`, increment `round`, **RE-RENDER
     `--preview`**, and **RE-INSPECT & RE-RATE** the updated frames!
   - Repeat as many rounds as necessary (**Round 2, Round 3, Round 4...**)
     until **EVERY SINGLE FRAME genuinely earns `10/10`** with zero remaining
     defects!

---

## Step 5 — Unlock the Hard 10/10 Perfection Gate

Run the automated lock verifier:

```bash
node scripts/audit-reel.js <project-dir> --verify-lock
```

- If it prints **`BLOCKED`** (exit code `1`): keep fixing code and looping
  Step 4. **You are NOT allowed to export final MP4 while blocked.**
- ONLY when it prints **`UNLOCKED — Code craft & ALL frames verified 10/10!`**
  proceed to Step 6.

---

## Step 6 — Final 30fps Production Export

```bash
# Video-only default (-an) with default @Sinket-X watermark:
node <project-dir>/render.js

# Custom user watermark:
node <project-dir>/render.js --watermark="@UserHandle"

# With user voiceover audio muxed in:
node <project-dir>/render.js --audio=voiceover.mp3 --watermark="@UserHandle"

# Without watermark:
node <project-dir>/render.js --watermark=none
```

Clean up temporary preview scratch folders if requested, and report the final
verified `10/10` frame audit summary concisely.
