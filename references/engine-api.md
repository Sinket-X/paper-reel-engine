# Paper-Reel Engine — Complete Engine API Reference (V9 → V12)

All primitives are exported on `window.CrayonEngine` (`crayon/crayon-engine.js`,
synced to `buffett/crayon-engine.js`).

---

## 1. V12 Organic Storybook Illustration Engine *(Default for Animals, Fables, Moral & Indian Village Stories)*

- **`CE.storyPaintFill(ctx, pathFn, opts)`**
  Organic gouache/oil-pastel fill with directional light/shade + mottled chalk speckles + optional woven textile patterns (`pattern: 'plaid' | 'gamcha' | 'lungi' | 'wood'`), soft inner warmth, and optional gentle tinted ink edge.
- **`CE.storySoulEye(ctx, x, y, opts)`**
  Expressive glossy storybook eye: dark iris + warm amber lower-iris glow + **twin crisp white catchlights** + thick upper lash line + optional 3 delicate curved outer eyelashes (`lashes: true`) + expressive brows (`emotion: 'tender' | 'worried' | 'happy' | 'fierce' | 'angry' | 'gasp' | 'sleep' | 'sad'`).
- **`CE.storyQuadruped(ctx, opts, t)`**
  Universal organic quadruped animal rig (`species: 'goat' | 'kid' | 'dog' | 'cat' | 'cow' | 'deer' | 'horse' | 'fox' | 'lion' | 'wolf'`).
  Poses: `'stand' | 'walk' | 'run' | 'gallop' | 'chew' | 'sleepCurl' | 'push' | 'nuzzle'`.
  Supports custom `coat`, `spotColor`, `headPatch`, `horns`, `beard`, `fluff`, `collar`, `bell`, `bellRing`, `dir`, `scale`, `emotion`, `lookX`, `lookY`.
- **`CE.storyHuman(ctx, opts, t)`**
  Universal illustrated human rig with organic curved arms (ZERO boxy rectangles!), dappled skin shading, woven plaid `gamcha` sash & checkered `lungi`, mustache, earrings, headband.
  Poses: `'stand' | 'angryStance' | 'sleepCrossLegged' | 'walk'`.
  Emotions: `'stern' | 'angry' | 'sleep' | 'warm'`.
- **`CE.storyMacroProp(ctx, type, opts, t)`**
  Animated macro storytelling props:
  - `'goldenBell'` (swinging bell + red cord loop + golden sound waves + 4-point sparkles)
  - `'braidedRope'` (twisted jute rope with animated chewing `fray: 0..1` and `snapped: true`)
  - `'hangingLantern'` (wooden post + warm flickering courtyard lantern + volumetric amber halo)
  - `'sleepZzz'`, `'fireflies'`, `'dustPuffs'`, `'impactBurst'`
- **`CE.storyVillageBackdrop(ctx, opts, t)`**
  Indian village courtyard (`timeOfDay: 'day' | 'night'`, `panX`, `hut`, `hutWindowGlow`, `gate`, `gateOpen`, `drum`, `bench`, `lantern`, `lanternX`).
- **`CE.storyForestBackdrop(ctx, opts, t)`**
  Moonlit indigo forest with cratered moon, silhouetted canopies, swaying pale-outlined reeds, drifting golden fireflies, and smooth horizontal `panX`.
- **`CE.drawStoryBanner(ctx, text, opts, t)`**
  Tilted yellow torn-paper hook/cliffhanger banner with optional top-left 12-point serrated crimson `PART` seal (`{ part: '1', y: 186, tilt: -0.022 }`).

---

## 2. V11 Hand-Cut Paper-Craft Engine *(Chunky Game / Toy Cutout Style)*
- `CE.craftPaperPiece(ctx, pathFn, opts)` — drop shadow + crisp 2.5px off-white paper rim + watercolor wash + sepia ink outline + optional stitched leather dashes
- `CE.craftJointedLimb(ctx, x1, y1, x2, y2, opts)` & `CE.craftHand(ctx, x, y, opts)` (`open`, `wave`, `fist`, `grip`, `clasp`)
- `CE.craftFace(ctx, opts, t)` — 3D shaded nose + colored iris + drooping eyelids + sculpted brows + 8 mouths (`toothGrin`, `tenderSmile`, etc.)
- `CE.craftParticles(ctx, type, t, opts)` — `gems`, `shockwaveRing`, `smokePlumes`, `sweatDrops`, `fireEmbers`, `dustMotes`, `cobweb`, `timerTag`, `resourceBubble`
- `CE.craftVillageDiorama(ctx, opts, t)` & `CE.craftDockDiorama(ctx, opts, t)`

---

## 3. V10 Living Emotion & V9 Watercolor Storybook Engines
- **V10**: `livingRig`, `softCutout`, `emotionTrack`, `drawExpressiveEyes`, `drawExpressiveMouth`, `drawComicFX`, `workshopDiorama`, `cozyLivingRoomDiorama`, `midnightBedroomDiorama`, `retroKitchenDiorama`, `foregroundBokehProp`, `ironCage`, `medicineProps`
- **V9**: `drawStoryChar`, `drawDOFLayer`, `schoolyardDiorama`, `japaneseStreetDiorama`, `storyBus`, `walnutPosterRoom`, `drawHookStack`, `drawCalloutTag`, `drawPartBadge`

---

## 4. Word-by-Word Active RED Karaoke Captions, Transitions & Watermark
- **Karaoke Captions (Default Everywhere)**:
  `CE.drawTornCaption(ctx, phraseOrCueObj, progress, cardIndex, yCenter)`
  - Pass clean string (`'APNE BACHCHE KO'`) → sweeps vivid crimson RED (`#DF1E18`) word-by-word automatically weighted by spoken syllable/word length.
  - Pass exact Whisper/SRT cue (`{ words: [{ w, s, e }], time: t }`) generated via `node scripts/sync-captions.js <input.srt|whisper.json>` for millisecond-locked sync.
- **All 7 Cinematic Transitions**:
  `transitionTornWipe` (`left`/`right`), `transitionTornWipeY` (`down`/`up`), `transitionTornSplit` (center rip-open), `transitionDissolve`, `transitionIris`, `transitionZoomCut`, `transitionPush`
- **Paper Finish**: `CE.applyStorybookFinish(ctx, { mood: 'day' | 'night' | 'golden' | 'sunset' | 'warmInterior' | 'nostalgic', frameIdx })`
- **Watermark (Default `@Sinket-X`)**: `CE.drawWatermark(ctx)` / `CE.setWatermark('@Handle')` / CLI `--watermark="@Handle"` / `--watermark=none`
- **Audio Muxing**: Video-only (`-an`) by default; pass `--audio=voiceover.mp3` to `render.js` to mux voiceover cleanly.
