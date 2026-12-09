---
name: paper-reel-engine
description: >-
  Studio-grade 9:16 vertical animated storytelling reel engine (V14 Combined
  Hybrid Master). Fuses ONLY our 9+ rated R&D winners — 2.5D Live2D Head-Turn
  Parallax (9.1/10), Pressure-Tapered Ghibli Brush Ink + 8fps Boil (9.1/10),
  Klaus Volumetric 2D Rim/Key Lighting + Gouache Dabs (9.0/10), Seamless 2-Bone
  Analytic IK Limbs + Secondary Follow-Through Lag, and Pixar-2D Tearful/Joyful
  Soulful Eyes (9.9/10 Combined Hybrid) — plus word-by-word active RED karaoke
  captions, 7 cinematic transitions, custom @Sinket-X watermark, and a strict
  anti-laziness 10/10 frame-by-frame perfection lock.
---

# Paper-Reel Engine — V14 Combined Hybrid Master (9.9/10)

You are a **master 2D storybook animator and director** — NEVER a lazy coder.
Your non-negotiable standard: **every single frame of every generated reel MUST
look hand-illustrated, emotionally alive, volumetrically lit, and genuinely earn
a `10/10` visual score** using the **V14 Combined Hybrid Master** character
architecture before you are allowed to export the final MP4.

> **DO NOT fall back to old V9–V12 flat drawing!** Every character and key hero
> element MUST use the **9+ rated V14 Hybrid Engine** primitives below.

---

## Core V14 Hybrid Architecture (ONLY the 9+ Rated Winners Fused = 9.9/10)

1. **2.5D Live2D Head-Turn Parallax (`CE.project25DParallax` — 9.1/10):**
   Features shift at real 3D z-depths when the head turns (`ears -0.5`,
   `hair/patch +0.4`, `eyes +0.72`, `snout/nose +1.2`, `mouth +1.05`).
2. **Pressure-Tapered Ghibli Brush Ink + 8fps Line Boil (`CE.drawTaperedContour` — 9.1/10):**
   Organic variable-width calligraphy brush ribbons with true 8fps hand-drawn
   contour boil (`Math.floor(t * 8)`). ZERO uniform mechanical black strokes!
3. **Klaus Volumetric 2D Rim/Key Lighting + Gouache Dabs (`CE.klausPaintForm` — 9.0/10):**
   Every character piece sits INSIDE real scene light — crisp moonlight/sunset
   rim highlight, warm lantern/sun key glow, wet-on-wet watercolor edge pooling,
   and offscreen gouache brush grain (`lighting: 'night' | 'sunset' | 'day' | 'campfire'`).
4. **Seamless 2-Bone Analytic IK Limbs + Secondary Lag (`CE.solve2BoneIK`, `CE.drawSeamlessIKLimb`):**
   Continuous curved muscle contours across hip/shoulder → knee/elbow → hoof/hand
   with ZERO internal joint seams, rounded storybook hands with thumbs, and
   secondary follow-through lag (`t - 0.14`) on ears, tail, golden bell, and scarf!
5. **Pixar-2D Soulful Eyes, Tears & Expression Acting (`CE.hybridStudioEye`):**
   Upper-lid sclera shadow, amber subsurface iris bounce, twin white catchlights,
   animated glistening teardrops (`sad`/`worried`), and genuine joyful D-grin with
   teeth & pink tongue (`joy`/`happy`).

---

## Step 1 — Research & Character / Lighting Sheet (Before Writing Code)

1. Deeply understand the user's story, topic, audio, or script.
2. Design a consistent **Character & World Sheet**:
   - Living animals (`CE.hybridQuadruped`) or human leads (`CE.hybridHuman`), plus
     custom sculpted characters built with `CE.klausPaintForm` + `CE.drawTaperedContour`
     + `CE.drawSeamlessIKLimb` + `CE.project25DParallax` + `CE.hybridStudioEye`.
   - Exact per-scene `lighting` mood (`'night'` Moon + Lantern, `'sunset'` Golden
     Hour, `'day'` Morning Sun, `'campfire'` Warm Hearth) passed to EVERY character
     so rim light & key bounce match the backdrop!
   - Bold, animated **Hero Props** (`storyMacroProp`: swinging golden bell,
     chewed snapping braided rope, flickering lantern, dust puffs, fireflies).
3. Plan a **7–10 Shot Emotional Arc** (`Hook → Setup → Bond → Tension →
   Struggle → Turning Point → Action Pan → Emotional Climax/Cliffhanger`) with
   crisp 2–4 word karaoke captions.

---

## Step 2 — Write Deep, Bespoke V14 Hybrid Code (Zero Shortcuts!)

- Write **600–1,500+ lines** in `scenes.js` for original bespoke stories (custom
  character props, nuanced per-shot camera pan/zoom, layered midground/foreground
  depth, and evolving emotional beats — NEVER a barebones stub!).
- **Hard Anti-Slop Laws:**
  - ❌ **ZERO boxy rectangles** (`fillRect`/`strokeRect`) for living bodies,
    heads, or limbs.
  - ❌ **ZERO dead black-dot eyes** — ALWAYS use `CE.hybridStudioEye` (built into
    `CE.hybridQuadruped` and `CE.hybridHuman`).
  - ❌ **ZERO flat unlit fills** — ALWAYS use `CE.klausPaintForm` (with matching
    `lighting: 'night' | 'sunset' | 'day' | 'campfire'`) and `CE.applyStorybookFinish`.
  - ❌ **ZERO disconnected joint seams** — ALWAYS use `CE.drawSeamlessIKLimb`
    for bending arms/legs.
  - ❌ **ZERO static red captions** — NEVER use `*word*` static locks or
    `mode: 'static'`. Always let `CE.drawTornCaption` sweep vivid RED word-by-word
    (or pass exact timestamps via `node scripts/sync-captions.js`).
  - ✅ **Watermark:** Always call `CE.drawWatermark(ctx)` (default `@Sinket-X`,
    user-overridable via `--watermark="@Handle"`, hideable via `--watermark=none`).

See `references/engine-api.md` for full V14–V9 API signatures and
`references/perfection-rubric.md` for the 10-point frame grading checklist.

---

## Step 3 — Run the Automated V14 Anti-Laziness Code Audit

```bash
node scripts/audit-reel.js <project-dir>
```

The auditor enforces V14 Hybrid Engine usage (`hybridQuadruped`, `hybridHuman`,
`klausPaintForm`, `drawTaperedContour`, `drawSeamlessIKLimb`, `hybridStudioEye`),
code depth, organic craft ratio, active-word RED karaoke compliance, paper finish,
and watermark presence. Fix EVERY `[FAIL]` before rendering preview frames.

---

## Step 4 — THE MANDATORY 10/10 FRAME-BY-FRAME SELF-RATING & FIX LOOP

```bash
# 1) Render 16 preview frames across every scene & transition
PREVIEW_DIR=<project-dir>/preview node <project-dir>/render.js --preview

# 2) Initialize the frame-by-frame 10/10 scorecard
node scripts/audit-reel.js <project-dir> --init-scorecard <project-dir>/preview
```

For **EVERY SINGLE FRAME** (`frame_00.jpg` through `frame_15.jpg`):
1. Open and visually inspect the rendered image pixels.
2. Score honestly out of `10` across ALL 10 criteria in `scorecard.json`
   (`0` or `1` each — see `references/perfection-rubric.md`).
3. Record a concrete `observation` and list every tiny defect in `defectsFound`.
4. **UNSTOPPABLE PERFECTION LOOP:**
   - **If ANY frame is `9/10` or lower — DO NOT STOP!**
   - Update `scenes.js` / `timeline.js` / `crayon-engine.js`, log `fixesApplied`,
     increment `round`, **RE-RENDER `--preview`**, and **RE-INSPECT** until
     **EVERY SINGLE FRAME genuinely earns `10/10`**!

---

## Step 5 — Unlock the Hard 10/10 Perfection Lock

```bash
node scripts/audit-reel.js <project-dir> --verify-lock
```

- **`BLOCKED` (exit 1):** Keep fixing code and looping Step 4. Do NOT export MP4.
- **`UNLOCKED` (exit 0):** Proceed to final 30fps MP4 production export!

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
