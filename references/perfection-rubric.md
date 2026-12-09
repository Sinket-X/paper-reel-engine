# Paper-Reel Engine — 10/10 Frame-by-Frame Self-Rating Rubric & Perfection Loop

> **RULE OF HONOR:** Never inflate your own score. A fake `10/10` destroys trust.
> Give a frame `10/10` **ONLY** if a viewer scrolling Instagram Reels / YouTube
> Shorts would genuinely pause and think *"Wait, a real illustration studio made this!"*

---

## 1. The 10-Point Per-Frame Rating Matrix (1 Point Each = `/10`)

Score **EVERY SINGLE PREVIEW FRAME** (`frame_00.jpg` through `frame_15.jpg`,
plus any transition midpoint or custom close-up frame) individually on all 10
criteria (`0` = defect present, `1` = genuinely studio-grade):

| # | Key (`scorecard.json`) | What Earns `1/1` (Perfect) | Automatic `0/1` (Must Fix Code!) |
|---|---|---|---|
| 1 | `anatomyCraft` | Smooth curved bezier silhouettes, true species/human proportions, layered outfits/fur/hair/horns/5-finger hands/hooves. | Boxy rectangles (`fillRect`/`rr`), stick limbs, stiff geometric ovals, missing ears/tail/fingers. |
| 2 | `soulfulEyesEmotion` | Large glossy eyes (`storySoulEye` / `craftFace`), twin catchlights, curved lashes/brows & mouth unmistakably expressing the exact story beat (`sad`, `worried`, `tender`, `fierce`, `angry`, `gasp`, `sleep`, `happy`). | Plain black dots, frozen blank stares, flipped eyebrow angles (sad looking angry!), emotion mismatched to caption. |
| 3 | `livingMotion` | Clear dynamic pose, breathing/stride/gallop, swinging props, flying dust/sparks/fireflies, or active camera pan/zoom. | Rigid statue pose repeated across frames, zero environmental or body motion. |
| 4 | `worldDepth` | Layered multi-plane environment (sky, sunbeams/moon+stars, distant hills/trees, textured walls/ground, grounded contact shadows). | Empty flat solid-color background, floating characters with no shadow, repetitive identical cloned trees. |
| 5 | `heroProps` | Plot-driving props rendered with genuine craft at readable hero scale (glowing golden bell + sound waves, fraying braided rope, warm hanging lantern, tools, campfire). | Tiny unreadable stick props or missing visual cue for what the narration is describing. |
| 6 | `textureColor` | 300gsm cold-press watercolor paper tooth, dappled gouache/chalk shading, woven plaid fabrics, harmonious day/night/golden/sepia lighting. | Flat MS-Paint solid hex fills, muddy/clashing neon colors, missing paper texture finish. |
| 7 | `composition` | Balanced 9:16 vertical staging, clear focal hierarchy, hero cleanly framed above caption strip, nothing awkwardly cropped or colliding. | Character face hidden behind banner or caption strip, dead empty top 60% of frame, awkward edge clipping. |
| 8 | `bannerWatermark` | Opening/closing tilted yellow banner + `PART` starburst seal have **ZERO overlap** with text; watermark (`@Sinket-X` or user handle) sits cleanly above caption strip. | `PART` badge covering letters of the headline, overlapping tags, missing or clipped watermark. |
| 9 | `karaokeCaption` | Snug 4-edge torn-white strip with **ONLY the currently spoken word** glowing vivid crimson RED (`#DF1E18`), crisp contrast, 2–4 punchy words. | Static red word stuck across whole sentence, unreadable low-contrast text, caption overflowing frame width. |
| 10 | `zeroMicroDefects` | Ruthless zoom-in check passes with ZERO micro-bugs: clean limb joints, continuous mustache/hair curves, seamless clouds, crisp eyes, zero stray artifacts. | ANY tiny flaw: straight leg-to-torso seam line, pinched mustache dot, translucent cloud overlap band, 2px badge kiss, clipping glitch. |

---

## 2. Brutal Honesty Calibration (Do NOT Lie to Yourself!)

- **5–6 / 10 (Unacceptable Slop):** Generic shapes, flat fills, plain dot eyes, empty background, static red caption. **Action:** Throw away the lazy builder and write real bespoke organic code (600–1,500+ lines!).
- **7–8 / 10 (Mediocre Draft):** Recognizable characters, but stiff poses, flat skin/clothes, weak lighting, or bland background. **Action:** Add dappled gouache texture, woven patterns, soulful lashed eyes, macro props, and multi-plane depth.
- **9 / 10 (Almost There — STILL NOT ALLOWED TO STOP!):** Looks very good overall, **EXCEPT** 1 tiny defect (e.g., `PART 1` spike touches the `"U"` in `"US"`, goat horns look thin, leg seam is slightly visible, eyebrows tilt the wrong way, or cloud has a subtle alpha band). **Action:** **DO NOT SHIP A 9/10!** Fix that tiny defect in code, re-render `--preview`, re-inspect the frame, and verify it truly became `10/10`!
- **10 / 10 (Studio Perfection):** Every single one of the 10 criteria genuinely passes with zero excuses.

---

## 3. The Mandatory Unstoppable Iteration Loop

Never stop after Round 1! Repeat this exact loop until `audit-reel.js --verify-lock` prints **`UNLOCKED — ALL FRAMES 10/10`**:

```
ROUND N:
  1. Write / refine deep bespoke code in scenes.js & timeline.js
     (NEVER be lazy — write 600–1,500+ lines when a rich original story needs it!)
  2. Run automated anti-laziness code check:
       node scripts/audit-reel.js <project-dir>
  3. Render preview frames:
       PREVIEW_DIR=<project-dir>/preview node <project-dir>/render.js --preview
  4. Initialize (Round 1) or update scorecard:
       node scripts/audit-reel.js <project-dir> --init-scorecard <project-dir>/preview
  5. Open & visually inspect EVERY SINGLE FRAME (frame_00.jpg .. frame_15.jpg)
     using your image viewer — NEVER skip frames!
  6. Score every frame honestly (0 or 1 on each of the 10 criteria) in scorecard.json,
     writing a concrete visual observation + listing EVERY micro-defect found.
  7. If ANY frame scores < 10/10 (even 9/10!):
       -> Edit scenes.js / timeline.js / character builders to fix EVERY spotted defect
       -> Increment `round` and log `fixesApplied`
       -> Go back to Step 2 and RE-RENDER + RE-INSPECT!
  8. Run the Hard 10/10 Lock Gate:
       node scripts/audit-reel.js <project-dir> --verify-lock
     (Must exit 0 with ALL frames at 10/10!)
  9. ONLY AFTER --verify-lock EXITS 0:
       node <project-dir>/render.js --watermark="@Sinket-X" [--audio=voice.mp3]
```
