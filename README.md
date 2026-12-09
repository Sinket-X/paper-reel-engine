# 📄 Paper-Reel Engine (V14 Combined Hybrid Master — 9.9/10 Character & Skill Engine)

Turn **any topic** into a ~45–52s vertical (9:16) animated storytelling reel — built **100% by code** with zero npm dependencies (HTML5 Canvas + headless Chromium + FFmpeg, **video-only / zero audio**).

This repo is both:
- 🧠 **An AI Agent Skill** → read [`SKILL.md`](SKILL.md) for the complete V9 Watercolor Storybook Constitution & step-by-step playbook
- 🔧 **A Production Rendering Pipeline** → V9 Cold-Press Watercolor Storybook Engine (`crayon/crayon-engine.js`) + Marionette Cutout Engine (`paper-engine.js`)

---

## 🚀 What's New in V14 (Combined Hybrid Master Character Engine — 9.9/10 R&D Winners Fused)

Upgrades the entire character engine, AI skill, automated auditor, and `story-demo/` showcase by fusing **ONLY our 9+ rated R&D character techniques** into one production-grade master rig:

- **2.5D Live2D Head-Turn Parallax (`project25DParallax` — 9.1/10):** Ears (`-0.5`), hair tufts/patches (`+0.38`), eyes (`+0.72`), snout/nose (`+1.2`), and mouth (`+1.05`) shift at real 3D z-depths as characters turn their heads.
- **Pressure-Tapered Ghibli Brush Ink + 8fps Hand-Drawn Boil (`drawTaperedContour` — 9.1/10):** Variable-width calligraphy ink contours along cubic bezier silhouettes with genuine 8fps hand-drawn boil—zero mechanical uniform outlines.
- **Klaus Volumetric 2D Rim/Key Lighting + Gouache Dabs (`klausPaintForm` — 9.0/10):** Every character sits *inside* real scene light (`lighting: 'night' | 'sunset' | 'day' | 'campfire'`) with directional key bounce, crisp moonlight/sunset rim highlight, wet-on-wet pigment edge pooling, and cached gouache brush grain.
- **Seamless 2-Bone Analytic IK Limbs + Secondary Follow-Through Lag (`solve2BoneIK`, `drawSeamlessIKLimb`):** Continuous tapered muscle contours with **zero internal knee/elbow seams**, rounded storybook hands with thumbs, and delayed follow-through lag on ears, tail, swinging golden bell, and flowing scarf/gamcha.
- **Pixar-2D Soulful Eyes, Shimmering Tears & Joyful D-Grin (`hybridStudioEye`, `hybridQuadruped`, `hybridHuman`):** Upper-lid sclera shadow, amber lower-iris glow, twin white catchlights, animated falling teardrops on `sad`/`worried`, and warm joyful D-grin with teeth & tongue on `joy`.
- **Upgraded V14 `story-demo/` + Enforced Auditor (`scripts/audit-reel.js`):** `story-demo/` now renders 100% through V14 Hybrid rigs with `TOTAL_FRAMES` fixed for full 30fps MP4 export, and `scripts/audit-reel.js` blocks legacy non-hybrid drafts as well as any frame scoring below **10/10**!

## 🎯 What's New in V13 (Anti-Laziness Skill & Mandatory 10/10 Frame-by-Frame Rating Gate)
- **Clean Modular AI Skill Architecture**: Restructured into `SKILL.md` + `references/perfection-rubric.md` + `references/engine-api.md` + executable `scripts/audit-reel.js`.
- **Zero-Laziness Mandate**: Explicitly pushes AI agents to write deep, bespoke **600–2,000+ line** reels instead of thin lazy drafts, banning boxy rectangles, flat plastic fills, dead dot eyes, and static red captions.
- **Mandatory 10/10 Frame-by-Frame Self-Rating Loop (`scripts/audit-reel.js`)**:
  - `node scripts/audit-reel.js <dir>` — automated anti-laziness code craft check
  - `node scripts/audit-reel.js <dir> --init-scorecard <preview-dir>` — builds a 10-criterion per-frame `scorecard.json` across every rendered frame
  - `node scripts/audit-reel.js <dir> --verify-lock` — **hard gate** that blocks final MP4 export if ANY single frame is unchecked, has unresolved micro-defects, or scores below **10/10**!

## 🌟 What's New in V12 (Organic Storybook Illustration & Anti-Slop Character Engine)
Eliminates boxy, robotic, or lifeless AI character drawings forever with illustrator-grade organic anatomy:
- **Universal Organic Quadruped Rig (`storyQuadruped`)**: True S-curve painted silhouettes, articulated 4-leg walk/gallop/sleep-curl/chew/push/nuzzle poses, dark hooves/paws, ribbed horns, curly baby fluff, floppy pink-lined ears, fur spots, collar & ringing bell — works for goats, kids, dogs, cats, cows, deer, horses, foxes, and lions!
- **Universal Illustrated Human Rig (`storyHuman`)**: Organic curved arms (ZERO boxy rectangles!), dappled warm gouache skin shading, procedural woven plaid `gamcha` sashes & checkered `lungi` textiles, curled handlebar mustaches, gold earrings, and standing / furious stance / cross-legged sleeping poses.
- **Soulful Storybook Eyes (`storySoulEye`) & Gouache Texture (`storyPaintFill`)**: Large glossy espresso irises with warm amber lower-iris glow, twin crisp white catchlights, curved delicate eyelashes, and deep emotion acting (`tender`, `worried`, `happy`, `fierce`, `angry`, `gasp`, `sleep`).
- **Macro Storytelling Props & Indian Village/Forest Backdrops**: `storyMacroProp` (`goldenBell` with sound waves & sparkles, fraying/snapping `braidedRope`, glowing `hangingLantern`, `sleepZzz`, `fireflies`, `dustPuffs`, `impactBurst`), `storyVillageBackdrop` (day with rotating sunbeams & starry moonlit night), `storyForestBackdrop`, and `drawStoryBanner` (tilted yellow banner + top-left `PART` seal).
- **New V12 Showcase (`story-demo/`)**: Complete 9-scene *"US RAAT MAA NE DHAKKA DIYA (PART 1)"* Mother Goat, Baby Kid & Kasai emotional reel (`cd story-demo && node render.js --preview`).

## 🏆 What's New in V11 (Paper-Craft Masterpiece & Active-Word RED Karaoke)
- **Word-by-Word Active RED Karaoke Captions (Default Everywhere)**: `drawTornCaption` (and `PaperEngine.drawTornSubtitle`) now highlight **ONLY the currently spoken word** in vivid crimson RED (`#DF1E18`) with a subtle kinetic pop as narration sweeps across the torn-white strip—never stuck on one static word! Works automatically with spoken-cadence weighting OR exact Whisper / SRT word timestamps via `{ words: [{ w, s, e }], time }`.
- **Caption Sync Utility (`scripts/sync-captions.js`)**: Convert `.srt`, Whisper word-timestamp `.json`, or plain script text directly into exact word-by-word karaoke caption cues.
- **Hand-Cut Watercolor Paper-Craft Puppet Primitives**:
  - `craftPaperPiece`: Multi-pass hand-cut paper piece (drop shadow + 2.5px off-white paper edge rim + directional gouache wash + inner pigment edge pooling + fine sepia ink outline + optional stitched leather dashes)
  - `craftJointedLimb` & `craftHand`: Articulated 2-segment jointed arms/legs and sculpted 5-finger hands (`open`, `wave`, `fist`, `grip`, `clasp`)
  - `craftFace`: 3D shaded nose with specular highlight, colored iris + blinking + expressive drooping eyelids (`normal`, `happy`, `sad`, `tired`, `fierce`), sculpted brows, and 8 expressive mouths including `toothGrin` & `tenderSmile`
  - `craftParticles`: `gems`, `shockwaveRing`, `smokePlumes`, `sweatDrops`, `fireEmbers`, `dustMotes`, `cobweb`, `timerTag`, `resourceBubble`
  - `craftVillageDiorama` & `craftDockDiorama` + `transitionDissolve`, `transitionIris`, and `mood: "nostalgic"` sepia wash
- **V11 Master Craftsmanship Showcase (`craft-demo/`)**: Full 8-scene Clash of Clans Builder emotional story (`cd craft-demo && node render.js --preview`) with jointed paper-craft characters, deep emotion acting, and word-by-word active RED karaoke captions.

## 🔥 What's New in V10 (Living Emotion & Bespoke Character Engine)

- **Bespoke Living Character Toolkit (`livingRig`, `softCutout`, `drawExpressiveEyes`, `drawExpressiveMouth`, `drawComicFX`)**: Build ANY character—animals, cartoon icons, real-life biopic heroes, insects, or storybook humans—with their true silhouette, automatic breathing, natural blinking, squash-stretch, and 10fps stop-motion paper boil (NEVER generic lifeless templates!).
- **Dynamic In-Shot Emotion Acting (`emotionTrack`)**: Smoothly morph expressions, arms, blush hatches (`///`), and squash-stretch *inside* a single shot (e.g., smug → furious shout, midnight guilt → shy secret care).
- **Soft-Blurred Multi-Plane Interior Kits**: `workshopDiorama` (with morning sunbeams & retro console), `cozyLivingRoomDiorama`, `midnightBedroomDiorama` (with puffy quilted blanket), `retroKitchenDiorama` (perspective checkered floor), `foregroundBokehProp`, `ironCage`, `medicineProps`.
- **Horizontal Torn-Paper Wipes (`tornWipeY`)** + **Optional Audio Sync (`--audio=voice.mp3`)** alongside video-only default (`-an`).
- **New Showcase**: `living-demo/` (`cd living-demo && node render.js --preview`) proves bespoke living cartoon characters & emotion morphing end-to-end!

## ✨ V9 Foundation Highlights

- **300gsm Cold-Press Watercolor Paper Shader**: Directional normal-lit bumpy cold-press watercolor paper tooth (`watercolorPaperCanvas`) + 4-sided storybook page frame border + clean luminous daylight / golden-hour / sunset / warm walnut interior / cool night lighting moods.
- **4-Plane Cinema Depth-of-Field (DOF)**: Cached Gaussian-blurred far & mid background planes (`drawDOFLayer`) paired with razor-sharp action puppets and crisp foreground play-strip/flowered-hedge framing.
- **Expressive V9 Storybook Puppets (`drawStoryChar`)**: Clean charcoal-ink outlines (no clunky white limb sticker halos), tall adult & chibi kid proportions, coiled perm / swoop / buzz / pigtail hair, coral-tinted glasses, anime/dot/squint/laugh expressions, comic FX (`sweat`, `anger`), and full choreography poses (`walk`, `run`, `fall`, `sit`, `drive`, `carryChild`, `cheer`, `wave`).
- **Modular 4-Plane Diorama Kits**: `schoolyardDiorama`, `japaneseStreetDiorama`, `storyBus` (both exterior & cutaway interior!), and `walnutPosterRoom`.
- **Reference-Exact Typography & Transitions**:
  - 3-piece Opening Hook Stack (`drawHookStack`): dark charcoal torn eyebrow + canary-yellow torn hook banner + 12-point serrated crimson `PART` seal badge
  - Mid-scene floating ripped-paper callout tags (`drawCalloutTag`)
  - Snug 4-edge jagged torn-white subtitle strip with scarlet `*keyword*` highlighting (`drawTornCaption`)
  - **Torn-Paper Transitions**: vertical jagged deckle wipes (`tornWipeL` / `tornWipeR`), **dramatic center paper rip-open (`tornSplit`)**, and smooth cutaway `zoomCut`
- **User-Configurable Watermark (Default: `@Sinket-X`)**: Centered cleanly above the subtitle strip; override from CLI, env var, URL, or JS API.

---

## 🚀 Quickstart

```bash
# 1) System requirements (no npm install needed)
sudo apt-get install -y nodejs ffmpeg chromium

# 2) Run the V9 Watercolor Storybook Style Calibration Demo (16 preview frames)
cd storybook-demo
node render.js --preview

# 3) Render with your own custom watermark (default is @Sinket-X)
node render.js --preview --watermark="@YourHandle"
node render.js --watermark="@YourHandle"           # full 30fps H.264 MP4

# 4) Hide watermark if needed
node render.js --watermark=none
```

---

## 🏷️ Watermark Configuration (All Engines)

Default watermark across every engine is **`@Sinket-X`**. Users can override it in 4 ways:

| Method | Example |
|---|---|
| **CLI flag** | `node render.js --watermark="@YourBrand"` (or `--wm="@YourBrand"`) |
| **Env var** | `WATERMARK="@YourBrand" node render.js` |
| **URL query** | `index.html?mode=preview&wm=@YourBrand` |
| **Engine API** | `CrayonEngine.setWatermark('@YourBrand')` / `PaperEngine.setWatermark('@YourBrand')` |
| **Disable** | `--watermark=none` or `--watermark=""` |

---

## 📁 Repository Structure

```
SKILL.md                     ← Master AI agent skill & V9 Watercolor Storybook Constitution
crayon/crayon-engine.js      ← V9 Watercolor Storybook Engine (4-plane DOF, drawStoryChar, torn transitions, watermark)
living-demo/                 ← V10 Bespoke Living Character & Emotion Showcase ("SORRY?")
storybook-demo/              ← V9 Human Storybook Style Calibration Suite (schoolyard, street, cutaway bus, poster room, sunset finale)
templates/
  crayon-index.html          ← V9 HTML stage with explicit font preloading
  crayon-scenes-template.js  ← Commented V9 4-plane diorama starter scenes
  crayon-timeline-template.js← Commented V9 timeline with hook stack, tornSplit & watermark
  scenes-template.js         ← Engine 1 (Marionette Cutout) starter scenes
  timeline-template.js       ← Engine 1 starter timeline
paper-engine.js              ← Engine 1: Paper-cutout marionette diorama engine (with V9 watermark & tornSplit)
crayon/                      ← Sample reel: Elon Musk crayon story (upgraded to V9 shader)
buffett/                     ← Sample reel: Warren Buffett story (synced V9 engine)
fonts/                       ← Local Anton, Patrick Hand, Courier Prime TTF fonts (zero CDN dependency)
render.js                    ← Portable Chromium -> FFmpeg renderer (auto-detects Chromium + --watermark)
```

---

## License
MIT — use it, remix it, tell better stories with it.
