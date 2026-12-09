# Paper-Reel Engine V14 — 10/10 Frame-by-Frame Perfection Rubric

Every rendered preview frame (`frame_00.jpg` through `frame_15.jpg`) MUST be
visually inspected by the AI and rated `0` or `1` on ALL 10 criteria below.
**If ANY single criterion fails (`9/10` or lower), you MUST edit the code,
re-render `--preview`, and re-verify until EVERY frame genuinely earns `10/10`.**

| # | Criterion Key | Pass (`1`) Standard | Automatic Fail (`0`) |
|---|---|---|---|
| 1 | `anatomyCraft` | Organic bezier silhouettes, seamless 2-bone IK limbs (`drawSeamlessIKLimb`), rounded hands with thumbs, tousled hair tufts, zero joint seams | Boxy rectangles, stick legs, visible elbow/knee seam lines, helmet hair, flat primitive shapes |
| 2 | `soulfulEyesEmotion` | `hybridStudioEye`: sclera shadow, amber iris glow, twin catchlights, curved brows, animated tears on `sad`/`worried`, warm joyful D-grin on `joy` | Dead black dot eyes, surprised O-mouth during joy, missing brows or frozen emotion |
| 3 | `livingMotion` | Visible 2.5D head-turn parallax, IK stride/action bend, secondary-lagging ears/tail/scarf/bell, 8fps tapered contour boil, or camera pan/zoom | Frozen statue clipart, rigid straight-stick pendulum legs |
| 4 | `worldDepth` | Multi-plane backdrop (sky, moon/sun, architecture/canopy, foreground reeds/ground) + grounded contact shadows + Klaus volumetric character rim/key lighting matching scene | Flat single-color backdrop, floating characters, or unlit characters pasted onto night/sunset scenes |
| 5 | `heroProps` | Bold, readable story props driving the beat (golden bell + sound waves, braided rope fray/snap, flickering lantern, dust puffs, fireflies) | Missing, tiny, or unreadable story props |
| 6 | `textureColor` | `klausPaintForm` gouache grain + wet pigment edge pooling + woven village textiles + 300gsm cold-press paper tooth (`applyStorybookFinish`) | Flat solid plastic hex fills or harsh uniform black borders |
| 7 | `composition` | Balanced 9:16 vertical framing, heroes safely above caption strip, nothing awkwardly clipped at screen edges | Characters cut in half awkwardly or hidden behind caption strip |
| 8 | `bannerWatermark` | Tilted yellow banner & serrated crimson `PART` seal have ZERO text overlap; `@Sinket-X` (or user) watermark sits cleanly above caption strip | Badge touching banner text or watermark overlapping characters/captions |
| 9 | `karaokeCaption` | Torn-white strip with ONLY the currently spoken active word glowing vivid RED (`#DF1E18`), 2–4 punchy words | Static stuck red word, low contrast, or multi-line cramped caption |
| 10 | `zeroMicroDefects` | Ruthless zoom-in check: zero detached mustaches/ears, zero joint gaps, zero flipped brows, zero stray alpha seams or overlapping props | Even ONE tiny 1px visual defect anywhere in the frame |
