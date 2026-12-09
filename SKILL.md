---
name: paper-reel-engine
description: >-
  V12 Organic Storybook Illustration, Hand-Cut Paper-Craft & Active-Word RED
  Karaoke Reel Engine for 9:16 vertical storytelling reels (720x1280 @ 30fps).
  Eliminates ugly/blocky AI character drawings with true illustrator-grade
  organic anatomy (storyQuadruped, storyHuman, storySoulEye, storyPaintFill),
  woven textiles, macro storytelling props, word-by-word active RED karaoke
  captions, cinematic torn-paper & dissolve transitions, optional voiceover
  audio muxing, and a user-configurable watermark (default: @Sinket-X).
---

# Paper-Reel Engine V12 — Anti-Slop Illustrated Character & Storybook Constitution

> **NON-NEGOTIABLE STANDARD:** Every reel produced with this skill MUST look
> like a **warm, deeply expressive children's picture-book / studio animated
> illustration** painted onto 300gsm textured cold-press paper — **NEVER**
> ugly geometric rectangles, **NEVER** raw `arc()`/`rect()` stick-animals,
> **NEVER** flat lifeless solid-hex shapes, **NEVER** dead black-dot eyes, and
> **NEVER** captions stuck on one static red word.

---

## PHASE 0 — WHY AI CHARACTERS USUALLY LOOK TERRIBLE (AND HOW V12 FIXES IT)

If an AI improvises a goat, dog, mother, villager, child, or villain from raw
`ctx.ellipse()` and `ctx.fillRect()`, the result ALWAYS looks broken, stiff,
and amateurish. **V12 forbids raw primitive box-characters.** Instead, pick the
exact right engine kit for the story:

| Story Style | Primary V12 Engine Kit | Reference Demo |
|---|---|---|
| **Heartfelt Moral Stories, Animals, Fables, Indian Village / Emotional Tales** *(DEFAULT!)* | **V12 Organic Gouache Storybook**: `storyQuadruped`, `storyHuman`, `storySoulEye`, `storyPaintFill`, `storyMacroProp`, `storyVillageBackdrop`, `storyForestBackdrop`, `drawStoryBanner` | `story-demo/` |
| **Chunky Game / Toy / Cutout Paper-Craft** | **V11 Hand-Cut Paper-Craft**: `craftPaperPiece`, `craftJointedLimb`, `craftHand`, `craftFace`, `craftParticles`, `craftVillageDiorama` | `craft-demo/` |
| **Cartoon / Comic Interior Acting** | **V10 Living Emotion**: `livingRig`, `softCutout`, `emotionTrack`, `drawComicFX`, `workshopDiorama`, `midnightBedroomDiorama` | `living-demo/` |
| **Anime-Storybook School / Biopic** | **V9 Watercolor Storybook**: `drawStoryChar`, `schoolyardDiorama`, `storyBus`, `walnutPosterRoom` | `storybook-demo/` |

---

## PHASE 1 — MANDATORY CHARACTER SHEET & ANATOMY BLUEPRINT

Before writing scene timelines for ANY story or voiceover:

1. **Research the subject, culture, species & era.** Identify real visual
   identifiers that make characters soulful and unmistakable:
   - **Animals (`storyQuadruped`)**: Species (`goat`, `kid`, `dog`, `cat`, `cow`,
     `deer`, `horse`, `fox`, `lion`), coat color + warm rump/forehead patches,
     floppy pink-lined ears or pointed ears, ringed curved horns or curly baby
     head fluff, chin goatee, collar & swinging golden bell, dark hooves/paws.
   - **Humans (`storyHuman`)**: Authentic dappled warm skin shading via
     `storyPaintFill`, cultural outfits with **real woven plaid/textiles**
     (`pattern: 'gamcha' | 'lungi' | 'stripes'`), mustache/beard/hair/dupatta/
     headband/earrings, curved organic arms (NEVER rectangular blocks!).
   - **World & Time of Day**: Daylight courtyard with rotating chalk sunbeams &
     mud walls vs. deep starry indigo moonlit night with warm glowing lantern,
     blue water drum, wooden gate posts, or firefly-lit forest trail!
2. **Design a 7–9 Shot Emotional Arc**:
   `Hook (PART badge + tilted yellow banner) → Setup (Morning/Context) → Bond / Key Prop (Macro Hero Prop!) → Midnight Tension → Struggle / Action → Heartbreak / Turning Point → Chase / Escape Pan → Emotional Climax / Cliffhanger Banner`.

---

## PHASE 2 — STRICT ANTI-UGLINESS ART DIRECTION RULES

### NEVER DO (Instant Rejection!)
- ❌ NEVER draw a torso, head, or limb with raw `ctx.fillRect()` or boxy `rr()`.
- ❌ NEVER draw eyes as plain black circles (`ctx.arc` black dots) — eyes carry 80% of the emotion!
- ❌ NEVER paint skin, fur, walls, or clothing with one flat solid hex color — ALWAYS layer directional light/shade + chalk/gouache mottling (`storyPaintFill`).
- ❌ NEVER put heavy `#000000` black MS-Paint wireframes around soft storybook animals or foliage.
- ❌ NEVER leave characters frozen like PNG statues — every shot MUST have breathing, blinking, tail/ear sway, stride/gallop kinematics, dust puffs, or camera pan!
- ❌ NEVER leave the red highlight stuck on one static word in captions!

### ALWAYS DO (10/10 Studio Storybook Quality!)
- ✅ **Soulful Eyes (`storySoulEye`)**: Large glossy dark-espresso iris + warm amber lower-iris glow + **TWO white catchlights** + curved upper lash line + delicate outer eyelashes (`lashes: true` for mothers/babies/gentle animals) + clear expressive brows (`tender`, `worried`, `happy`, `fierce`, `angry`, `gasp`, `sleep`).
- ✅ **Organic Bezier Silhouettes (`storyPaintFill`)**: Smooth S-curve necks/backs, tapered legs with darker far-side legs for 3D depth, curved arms, patterned woven cloth (`pattern: 'gamcha' | 'lungi' | 'wood'`), soft ground contact shadow under every character.
- ✅ **Macro Hero Props (`storyMacroProp`)**: When a small object carries the plot (a ringing golden bell, a frayed snapping jute rope, a lantern, fireflies), animate it boldly with `goldenBell` (swing + sound-wave arcs + sparkles), `braidedRope` (fraying fibers + radial snap-burst), `hangingLantern` (warm volumetric glow), `sleepZzz`, `dustPuffs`, `fireflies`, `impactBurst`!
- ✅ **Word-by-Word Active RED Karaoke Captions (`drawTornCaption`)**:
  - Pass clean 2–4 word phrases (`'APNE BACHCHE KO'`). ONLY the currently spoken word turns vivid crimson RED (`#DF1E18`) with a gentle kinetic pop while the torn-white strip stays steady.
  - For exact voiceover alignment, run `node scripts/sync-captions.js <input.srt|whisper.json>` and pass `{ words: [{ w, s, e }], time: t }` to `drawTornCaption`.
- ✅ **Signature Header & Cliffhanger Banners (`drawStoryBanner`)**:
  - Opening hook: tilted yellow torn banner + top-left overlapping red 12-point serrated `PART 1` badge (`CE.drawStoryBanner(ctx, 'US RAAT MAA NE DHAKKA DIYA', { part: '1' }, lt)`).
  - Closing cliffhanger: tilted yellow torn banner (`CE.drawStoryBanner(ctx, 'KYA MAA BACH PAYGI? PART 2', {}, lt)`).
- ✅ **Paper Finish & Watermark**:
  - Always finish every frame with `CE.applyStorybookFinish(ctx, { mood, frameIdx })`, `CE.drawWatermark(ctx)` (default `@Sinket-X`, user-configurable via `--watermark=`), and `CE.drawTornCaption(...)`.

---

## PHASE 3 — COMPLETE V12 ENGINE API REFERENCE (`crayon/crayon-engine.js`)

### V12 Organic Storybook Primitives
- `CE.storyPaintFill(ctx, pathFn, { fill, lightFill, darkFill, chalk, pattern: 'plaid'|'gamcha'|'lungi'|'wood', outline, outlineW, shadow })`
- `CE.storySoulEye(ctx, x, y, { size, side, emotion, lashes, lookX, lookY, blink, browColor, lidColor })`
- `CE.storyQuadruped(ctx, { species: 'goat'|'kid'|'dog'|'cat'|'cow'|'deer'|'horse'|'fox'|'lion', x, y, scale, dir, pose: 'stand'|'walk'|'run'|'gallop'|'chew'|'sleepCurl'|'push'|'nuzzle', emotion, coat, spotColor, headPatch, horns, beard, fluff, collar, bell, bellRing, lookX, lookY }, t)`
- `CE.storyHuman(ctx, { x, y, scale, pose: 'stand'|'angryStance'|'sleepCrossLegged'|'walk', emotion: 'stern'|'angry'|'sleep'|'warm', skin, tunicColor, sashColor, lungiColor, mustache, earrings, headband, sashFlip }, t)`
- `CE.storyMacroProp(ctx, type, opts, t)` — types: `'goldenBell'`, `'braidedRope'`, `'hangingLantern'`, `'sleepZzz'`, `'fireflies'`, `'dustPuffs'`, `'impactBurst'`
- `CE.storyVillageBackdrop(ctx, { timeOfDay: 'day'|'night', panX, hut, hutWindowGlow, gate, gateOpen, drum, bench, lantern, lanternX }, t)`
- `CE.storyForestBackdrop(ctx, { panX }, t)`
- `CE.drawStoryBanner(ctx, text, { y, tilt, part, bg, fg, fontSize }, t)`

### V11 / V10 / V9 Primitives (All Retained & Compatible!)
- **V11 Paper-Craft**: `craftPaperPiece`, `craftJointedLimb`, `craftHand`, `craftFace`, `craftParticles`, `craftVillageDiorama`, `craftDockDiorama`
- **V10 Living Emotion**: `livingRig`, `softCutout`, `emotionTrack`, `drawComicFX`, `workshopDiorama`, `cozyLivingRoomDiorama`, `midnightBedroomDiorama`, `retroKitchenDiorama`
- **Transitions (All 7)**: `transitionTornWipe`, `transitionTornWipeY`, `transitionTornSplit`, `transitionZoomCut`, `transitionDissolve`, `transitionIris`, `transitionPush`
- **Captions & Watermark**: `drawTornCaption`, `drawHookStack`, `drawStoryBanner`, `drawCalloutTag`, `drawPartBadge`, `drawWatermark`, `setWatermark`

---

## PHASE 4 — MANDATORY PREVIEW AUDIT & RENDER COMMANDS

Before rendering a full 30fps MP4, **ALWAYS run preview mode and visually inspect every frame**:

```bash
# 1) Render 16 preview frames across all scenes & transitions
cd story-demo
node render.js --preview

# 2) Inspect frames against the Anti-Ugliness Checklist:
#    - Are eyes warm, glossy & expressive (NOT dead dots)?
#    - Are silhouettes smooth organic curves (NOT boxy rectangles)?
#    - Are fabrics/fur/ground textured with gouache chalk (NOT flat plastic)?
#    - Does ONLY the spoken word glow vivid RED on the torn caption strip?
#    - Is the watermark clean above the caption strip (default @Sinket-X)?

# 3) Render full 30fps H.264 MP4 (video-only by default, or mux voiceover with --audio=)
node render.js --watermark="@YourHandle"
node render.js --audio=voiceover.mp3 --watermark="@YourHandle"
node render.js --watermark=none   # hide watermark
```
