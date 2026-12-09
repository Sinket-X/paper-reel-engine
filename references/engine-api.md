# Paper-Reel Engine — Complete Engine API Reference (V14 Hybrid Master → V9)

All primitives are exported on `window.CrayonEngine` (`crayon/crayon-engine.js`,
synced to `buffett/crayon-engine.js`).

---

## 1. V14 Combined Hybrid Master Character Engine *(MANDATORY DEFAULT — 9.9/10)*

Fuses ONLY our 9+ rated R&D winners: **2.5D Live2D Head-Turn Parallax (9.1/10)**,
**Pressure-Tapered Ghibli Brush Ink + 8fps Boil (9.1/10)**, **Klaus Volumetric 2D
Rim/Key Lighting + Gouache Dabs (9.0/10)**, **Seamless 2-Bone Analytic IK Limbs**,
and **Pixar-2D Soulful Tearful/Joyful Eyes**.

- **`CE.hybridQuadruped(ctx, opts, t)`** *(9.9/10 Flagship Animal Rig)*
  Universal organic quadruped rig (`species: 'goat' | 'kid' | 'dog' | 'cat' | 'cow' | 'deer' | 'horse' | 'fox' | 'lion' | 'wolf'`).
  - **Poses:** `'stand' | 'walk' | 'run' | 'gallop' | 'chew' | 'sleepCurl' | 'push' | 'nuzzle'`
  - **Emotions:** `'sad' | 'worried' | 'tender' | 'fierce' | 'angry' | 'joy' | 'happy' | 'gasp' | 'sleep'`
  - **Lighting:** `'night' | 'sunset' | 'day' | 'campfire'` (drives Klaus moonlight/sunset rim light + warm key bounce!)
  - **Key Options:** `x`, `y` (ground anchor), `scale`, `dir` (`-1` left / `+1` right), `coat`, `spotColor`, `headPatch`, `horns`, `beard`, `fluff`, `collar`, `bell`, `bellRing`, `lookX`, `lookY`, `tears`, `boil`, `seed`.

- **`CE.hybridHuman(ctx, opts, t)`** *(9.9/10 Flagship Human Rig)*
  Universal illustrated human rig (village boy/hero, stern antagonist/butcher, elder, parent) with seamless 2-bone IK limbs, rounded hands with thumbs, tousled 2.5D hair tufts, flowing secondary-lagging scarf/gamcha, and genuine joyful D-grin!
  - **Poses:** `'stand' | 'angryStance' | 'sleepCrossLegged' | 'walk' | 'run' | 'celebrate'`
  - **Emotions:** `'warm' | 'joy' | 'happy' | 'sad' | 'stern' | 'angry' | 'fierce' | 'gasp' | 'sleep'`
  - **Lighting:** `'night' | 'sunset' | 'day' | 'campfire'`
  - **Key Options:** `x`, `y` (ground anchor), `scale`, `skin`, `tunicColor`, `sashColor`, `lungiColor`, `lungiPattern`, `hairColor`, `mustache`, `earrings`, `headband`, `lookX`, `lookY`, `tears`, `seed`.

- **`CE.klausPaintForm(ctx, pathFn, opts)`** *(9.0/10 Volumetric Painter)*
  Paints ANY bespoke bezier character/prop shape with directional 3-stop sculpted gradient, cached gouache brush grain, wet-on-wet watercolor edge pooling, optional woven village textile (`pattern: 'gamcha' | 'lungi' | 'plaid'`), Klaus volumetric key glow, and crisp directional moonlight/sunset rim highlight (`lighting: 'night' | 'sunset' | 'day' | 'campfire'`).

- **`CE.drawTaperedContour(ctx, segments, color, minW, maxW, boilSeed)`** *(9.1/10 Ghibli Ink)*
  Renders pressure-tapered variable-width calligraphy brush outlines along cubic bezier `[p0, p1, p2, p3]` segments with optional 8fps hand-drawn line boil (`Math.floor(t * 8) + 1`).

- **`CE.drawSeamlessIKLimb(ctx, root, target, len1, len2, bendDir, opts)`**
  Analytic 2-bone IK limb (`solve2BoneIK`) rendered as ONE continuous tapered muscle contour (zero internal knee/elbow seams!) with rounded storybook hands + thumbs (`isHand: true`) or hooves/shoes.

- **`CE.hybridStudioEye(ctx, x, y, opts, t)`**
  Pixar-2D soulful eye with upper-lid sclera shadow, amber subsurface iris glow, twin white catchlights, curved lashes (`lashes: true`), shimmering tear pool + falling teardrops (`emotion: 'sad' | 'worried'` or `tears: true`), and dynamic curved brow acting.

- **Low-Level V14 Math & Lighting Helpers:**
  - `CE.solve2BoneIK(root, target, len1, len2, bendDir)` → `{ mid, end }`
  - `CE.project25DParallax(baseX, baseY, zDepth, yaw, pitch, strengthX, strengthY)` → `{ x, y }`
  - `CE.evalCubicBezier(p0, p1, p2, p3, u)` & `CE.buildTaperedBrushRibbon(points, minW, maxW, boilSeed)`
  - `CE.getHybridLightPalette(lighting)`

---

## 2. World Backdrops, Macro Props & Story Banners (V12)

- **`CE.storyVillageBackdrop(ctx, opts, t)`** — Indian village courtyard (`timeOfDay: 'day' | 'night'`, `panX`, `hut`, `hutWindowGlow`, `gate`, `gateOpen`, `drum`, `bench`, `lantern`, `lanternX`).
- **`CE.storyForestBackdrop(ctx, opts, t)`** — Moonlit indigo forest with cratered moon, silhouetted canopies, swaying pale-outlined reeds, drifting golden fireflies, and smooth horizontal `panX`.
- **`CE.storyMacroProp(ctx, type, opts, t)`** — `'goldenBell'`, `'braidedRope'`, `'hangingLantern'`, `'sleepZzz'`, `'fireflies'`, `'dustPuffs'`, `'impactBurst'`.
- **`CE.drawStoryBanner(ctx, text, opts, t)`** — Tilted yellow torn-paper hook/cliffhanger banner with optional top-left 12-point serrated crimson `PART` seal (`{ part: '1', y: 186, tilt: -0.022 }`).
- Legacy V12 helpers (`storyPaintFill`, `storySoulEye`, `storyQuadruped`, `storyHuman`) remain exported for backward compatibility, but **all new reels MUST use V14 `hybrid*` primitives**.

---

## 3. V11 Hand-Cut Paper-Craft & V10/V9 Specialty Kits

- **V11**: `craftPaperPiece`, `craftJointedLimb`, `craftHand`, `craftFace`, `craftParticles`, `craftVillageDiorama`, `craftDockDiorama`
- **V10**: `livingRig`, `softCutout`, `emotionTrack`, `workshopDiorama`, `cozyLivingRoomDiorama`, `midnightBedroomDiorama`, `retroKitchenDiorama`, `ironCage`, `medicineProps`
- **V9**: `drawStoryChar`, `drawDOFLayer`, `schoolyardDiorama`, `japaneseStreetDiorama`, `storyBus`, `walnutPosterRoom`

---

## 4. Word-by-Word Active RED Karaoke Captions, Transitions & Watermark

- **Karaoke Captions (Default Everywhere):**
  `CE.drawTornCaption(ctx, phraseOrCueObj, progress, cardIndex, yCenter)`
  Sweeps vivid crimson RED (`#DF1E18`) word-by-word automatically, or pass Whisper/SRT JSON from `node scripts/sync-captions.js <input.srt|whisper.json>`.
- **All 7 Cinematic Transitions:**
  `transitionTornWipe`, `transitionTornWipeY`, `transitionTornSplit`, `transitionDissolve`, `transitionIris`, `transitionZoomCut`, `transitionPush`
- **Paper Finish:** `CE.applyStorybookFinish(ctx, { mood: 'day' | 'night' | 'golden' | 'sunset' | 'warmInterior' | 'nostalgic', frameIdx })`
- **Watermark (Default `@Sinket-X`):** `CE.drawWatermark(ctx)` / `CE.setWatermark('@Handle')` / CLI `--watermark="@Handle"` / `--watermark=none`
- **Audio Muxing:** Video-only (`-an`) by default; pass `--audio=voiceover.mp3` to `render.js`.
