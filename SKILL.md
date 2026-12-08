---
name: paper-reel-engine
description: >-
  V11 Hand-Cut Watercolor Paper-Craft & Living Emotion Reel Engine for 9:16
  vertical storytelling reels (720x1280 @ 30fps). Produces authentic
  hand-painted paper-cutout puppets with articulated 2-segment limbs, sculpted
  5-finger hands, dynamic in-shot emotion acting, rich 4-plane living worlds,
  word-by-word active RED karaoke captions, all 7 cinematic torn-paper &
  dissolve transitions, optional voiceover audio muxing, and a user-configurable
  watermark (default: @Sinket-X).
---

# Paper-Reel Engine V11 — Master Craftsmanship Constitution

> **NON-NEGOTIABLE STANDARD:** Every reel produced with this skill MUST look
> hand-illustrated on 300gsm cold-press watercolor cardboard — NEVER flat AI
> clip-art, NEVER lifeless stick figures, NEVER empty colored backgrounds, and
> NEVER captions stuck on one static red word.

---

## PHASE 1 — DEEP SUBJECT RESEARCH & VISUAL ANATOMY BIBLE (MANDATORY!)

Before writing a single line of scene code for ANY topic, story, or audio:

1. **Research the real subject / characters / era / setting.** Identify iconic
   visual identifiers that make every character instantly recognizable even
   without labels:
   - Headwear / hairstyle (aviator cap with ear-flaps & brass rivets, coiled
     perm, blonde handlebar mustache, magenta bob hair, spiky cat ears + whiskers).
   - Multi-layered clothing (undershirt, leather overalls/apron, punched belt,
     beveled gold buckle, riveted tool pocket with pencil/tools peeking out,
     studded wrist bracers, plaid blazer, kimono, jersey, glasses).
   - Signature silhouette & proportions (wide muscular trapeze torso vs. tall
     lean vs. chibi child vs. pear-shaped cartoon cat).
   - Iconic world landmarks & living props (thatched huts, glowing Elixir
     collector, scaffolding, timer plaques `3d 00h`, coastal dock + boat,
     campfire, workshop gadgets, retro checkered kitchen, Japanese street).
2. **Design a 6–10 Shot Emotional Arc** (`Hook → Setup → Rising Effort/Conflict → Climax/Turning Point → Nostalgic Beat → Emotional Finale`).

---

## PHASE 2 — HAND-CUT PAPER-CRAFT CHARACTER MANDATE (ANTI-SLOP LAW!)

**HARD RULE:** NEVER draw a hero character using 20 lines of flat `ell()` /
`rr()` circles or stick lines! Every hero character MUST have a dedicated
bespoke builder (`draw<Hero>(ctx, opts, act, t)`, **80–160+ lines of genuine
craft**) wrapped in `livingRig(...)` and composed of **AT LEAST 8–14 layered
paper-craft pieces**:

### Which Character Shader to Use?
- **Detailed Human / Hero / Fantasy / Historical / Real-Person Puppets** (like
  Clash of Clans Builder, Barbarian, Giant, Archer, Shinchan, Biographies):
  Use the **V11 Hand-Cut Watercolor Paper-Craft Primitives**:
  - `craftPaperPiece(ctx, pathFn, opts)` — draws soft lifted drop shadow +
    **2.5–3px off-white hand-cut paper edge rim** + directional watercolor
    gouache wash (auto light/shade + edge pigment pooling) + fine warm sepia
    ink outline (`#5B3A22`) + optional leather stitching dashes (`stitch: true`).
  - `craftJointedLimb(ctx, x0, y0, mx, my, x1, y1, opts)` — draws **2 separate
    overlapping paper-cutout segments** (upper arm + elbow shadow + forearm +
    optional studded bracer/cuff). NEVER single straight stick lines!
  - `craftHand(ctx, x, y, opts)` — draws **sculpted 5-fingered hands** (`open`,
    `wave`, `fist`, `grip`, `clasp` interlaced lap fingers). NEVER floating blank
    dots!
  - `craftFace(ctx, opts, t)` — draws **3D shaded bulbous nose with specular
    highlight**, multi-layered eyes (iris + pupil + highlight + drooping/tired/
    sad/fierce eyelids + blink), sculpted thick eyebrows, and 8 expressive
    mouths including **toothy grin with vertical tooth lines (`toothGrin`)**,
    `tenderSmile`, `sadFrown`, `tiredFlat`, and `openCheer`.
- **Soft Felt / Stylized Cartoon / Animal Characters** (like Oggy, Jack,
  Cockroaches, mascots):
  Use `softCutout` + `livingRig` + `drawExpressiveEyes` + `drawExpressiveMouth`
  + `drawComicFX` (`blushHatch`, `angerSpark`, `explosion`, `sweatDrop`).

### Dynamic In-Shot Emotional Acting (`emotionTrack`)
Characters MUST NEVER stand frozen! Inside EVERY shot, animate an acting arc
using `emotionTrack(lt, keyframes)`:
- Proud toothy grin hammering → flying sweat drops → shoulder droop when left
  behind → exhausted kneeling with closed eyes → interlaced clasped hands with
  wistful blinking eyes softening into a tender smile!
- Always keep `livingRig` breathing, natural blinking, 10fps stop-motion micro-
  boil, secondary delayed motion (tails, capes, tools, sweat), and grounded
  contact shadows active.

---

## PHASE 3 — WORD-BY-WORD ACTIVE RED KARAOKE CAPTIONS (EXACT SYNC!)

**NEVER freeze one static red word for a whole phrase!**
In V11, `drawTornCaption(ctx, phraseOrCue, prog, index)` highlights **EACH
SPOKEN WORD IN VIVID CRIMSON RED (`#DF1E18`) ONE BY ONE** as the voiceover
speaks it (with a crisp `1.05x` kinetic pop on the active word while the other
words remain ink-black `#0E0A0C` on a steady 4-edge jagged white paper scrap):

1. **Auto Spoken-Cadence Karaoke (Zero Setup):**
   Pass any 2–4 word uppercase phrase string (`'CLASH OF CLANS'`, `'TROPHY HUMARI HOTI'`)
   — V11 automatically weights each word by spoken syllable length so the red
   highlight sweeps across words naturally!
2. **Millisecond-Exact Audio / Voiceover Sync (Recommended when user gives audio!):**
   Convert any `.srt` or Whisper word-timestamp JSON with:
   ```bash
   node scripts/sync-captions.js --whisper=voice.json --max-words=3 --out=captions.json
   # or from SRT:
   node scripts/sync-captions.js --srt=voice.srt --max-words=3 --out=captions.json
   ```
   Pass `{ words: cue.words, time: tGlobal }` to `drawTornCaption(ctx, cue, capProg, idx)`
   and render with `--audio=voice.mp3`!

---

## PHASE 4 — 4-PLANE LIVING WORLDS, VFX & CINEMATIC TRANSITIONS

Every scene MUST have **4 rich depth planes** — ZERO empty flat rectangles:
1. **Plane 1 (Softly Blurred Painted World):** `drawDOFLayer(ctx, key, 3.2..4.5, fn)`
   — lush meadows, blurred forest horizons, winding paths, patterned rooms,
   coastal oceans, smoky battlefields.
2. **Plane 2 (Living Midground Landmarks & Props):** Thatched huts, glowing
   magenta Elixir collectors, wooden scaffolding, lantern light halos, floating
   `timerTag` (`3d 00h`), `resourceBubble`, cobwebs, campfires, NPCs.
3. **Plane 3 (Hero Puppet Acting):** Articulated paper-craft characters with
   `emotionTrack` acting arcs + `craftParticles` (`sweatDrops`, `gems`,
   `shockwaveRing`, `smokePlumes`, `fireEmbers`, `dustMotes`).
4. **Plane 4 (Foreground Depth & Atmospheric Grade):** `foregroundBokehProp` +
   `applyStorybookFinish(ctx, t, { mood: 'day'|'golden'|'sunset'|'night'|'nostalgic'|'warmInterior', sunGlow })`
   which applies the **300gsm cold-press watercolor paper normal-lit emboss**.

### Full Transition Vocabulary (Mix thoughtfully across scenes!)
- `transitionTornWipe(ctx, A, B, p, 'left'|'right')` — vertical jagged paper tear
- `transitionTornWipeY(ctx, A, B, p, 'down'|'up')` — horizontal jagged tear
- `transitionTornSplit(ctx, A, B, p)` — dramatic center vertical paper rip-open!
- `transitionDissolve(ctx, A, B, p)` — dreamy double-exposure emotional blend
- `transitionIris(ctx, A, B, p, cx, cy)` — nostalgic radial iris fade

---

## PHASE 5 — CONFIGURABLE WATERMARK & RENDER CLI

- **Default Watermark:** `@Sinket-X` (always rendered at `y = 898` directly
  above the torn caption strip).
- **User Override:**
  ```bash
  node craft-demo/render.js                                        # default @Sinket-X (silent)
  node craft-demo/render.js --watermark="@YourBrand"               # custom handle
  node craft-demo/render.js --watermark=none                       # hide watermark
  node craft-demo/render.js --audio=voice.mp3 --watermark="@You"   # mux voiceover
  node craft-demo/render.js --preview                              # fast 16-frame visual audit
  ```

---

## PHASE 6 — MANDATORY 12-POINT VISUAL AUDIT GATE (BEFORE FINISHING!)

ALWAYS run `--preview`, stitch a 4×4 contact sheet with `ffmpeg`, and inspect
every frame. **REJECT AND REWRITE** if ANY of these fail:
1. Hero character has < 8 layered pieces or looks like flat geometric clip-art.
2. Missing white hand-cut paper edge rim / warm sepia outline / watercolor wash.
3. Stick arms or floating circular dots instead of 2-segment jointed limbs & 5-finger hands.
4. Frozen emotionless face (no blinking, no brow/mouth/pose shift across the shot).
5. Captions stuck on 1 static red word instead of word-by-word active RED karaoke.
6. Empty flat solid-color background instead of a 4-plane living painted world.
7. Missing storytelling particles/props (sweat, gems, smoke, lantern glow, timers, dust).
8. Hook stack missing or covering hero's face (`eyebrow` + yellow `title` + optional `PART` seal).
9. Watermark missing, misaligned, or overlapping caption strip (`y = 898` default `@Sinket-X`).
10. Overly harsh muddy paper grain or unblurred black lines cluttering background walls.
11. Fewer than 3 distinct transition styles across an 6–8 scene reel.
12. Fonts (`Anton`, `Patrick Hand`) fell back to system Arial/Times on frame 0.
