// ============================================================================
// scenes-template.js — STARTER TEMPLATE for a NEW story (copy → rename → edit)
// ----------------------------------------------------------------------------
// HOW TO USE THIS FILE (AI agent: follow in order):
//   1. Copy this file over scenes.js in the repo root.
//   2. Rename every scene function + register it in window.StoryScenes below.
//   3. For each scene: cache ALL static drawing inside drawCachedLayer,
//      keep only animated bits (puppets, flames, glow, tags) outside the cache.
//   4. Characters: use PaperEngine.PUPPET_POSES presets + explicit mood/lookX/lookY.
//   5. Art direction: one accent color per scene, one light source,
//      blurred bg layer (blur 1.5–3px) + blurred fg corner (blur 6–7px) for depth.
//   6. NEVER let puppets/props sit below y≈950 (subtitle strip lives at y=975).
//   7. Run `node render.js --chars` and `node render.js --preview` to iterate.
// Engine API reference: see SKILL.md §4 / the primitives table.
// ============================================================================
(function () {
  const {
    W,                       // 720
    H,                       // 1280
    mulberry32,              // deterministic RNG: const rng = mulberry32(1234)
    adjustHex,               // lighten/darken hex: adjustHex('#8A9A95', -20)
    drawCutout,              // paper shape w/ bevel+shadow: (ctx, pathFn, color, opts)
    drawPuppet,              // marionette character:  (ctx, cfg, pose, t)
    drawPaperTag,            // tilted pop-in label:   (ctx, text, x, y, opts)
    drawLightCone,           // volumetric spotlight:  (ctx, x0,y0,r0, x1,y1,r1, cA, cB)
    drawRoomStage,           // wall+floor backdrop:   (ctx, wallA, wallB, floorA, floorB, floorY)
    drawStars,               // twinkling stars:       (ctx, x, y, w, h, seed, t)
  } = window.PaperEngine;

  const PE = window.PaperEngine;

  // ---- OFFSCREEN STATIC-LAYER CACHE (CRITICAL for render speed!) ------------
  // Everything that does not move goes in here — computed once, blitted forever.
  const layerCache = new Map();
  function drawCachedLayer(ctx, key, drawFn, cw = W, ch = H) {
    let c = layerCache.get(key);
    if (!c) {
      c = document.createElement('canvas');
      c.width = cw;
      c.height = ch;
      drawFn(c.getContext('2d'));
      layerCache.set(key, c);
    }
    ctx.drawImage(c, 0, 0);
  }

  // ============================================================================
  // SCENE 1 — HOOK (example: subject at their lowest / most intriguing moment)
  // ----------------------------------------------------------------------------
  // `lt` = seconds since this shot started, `gt` = seconds since video start.
  // Rule of thumb: props static → cache; anything with `lt`/`gt` math → live ctx.
  // ============================================================================
  function scene01_hook(ctx, lt, gt) {
    // STATIC BACKDROP (drawn once)
    drawCachedLayer(ctx, 's01_bg', (b) => {
      drawRoomStage(b, '#8A9A95', '#687974', '#5A6762', '#3E4845', 865); // sage corridor
      drawLightCone(b, 330, 60, 50, 320, 880, 520, 'rgba(255,248,215,0.24)', 'rgba(255,248,215,0)');
      // Example prop: a framed window with cracked glass
      drawCutout(b, (c) => c.rect(416, 281, 233, 283), '#6D543E', { bounds: [416, 281, 416, 564] });
      drawCutout(b, (c) => c.rect(430, 295, 205, 255), '#3E4B51', { shadow: false });
      b.strokeStyle = 'rgba(235,242,245,0.35)';
      b.lineWidth = 1.6;
      b.beginPath();
      b.moveTo(510, 320); b.lineTo(545, 395); b.lineTo(525, 455);
      b.stroke();
    });

    // ANIMATED: magical glow growing in the window during the last second
    if (lt > 1.25) {
      const glowP = Math.min(1, (lt - 1.25) / 0.85);
      const rg = ctx.createRadialGradient(532, 422, 10, 532, 422, 135);
      rg.addColorStop(0, `rgba(255,248,212,${0.92 * glowP})`);
      rg.addColorStop(1, 'rgba(255,224,150,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(430, 295, 205, 255);
    }

    // HERO PUPPET — mood + look direction are MANDATORY (audience reads faces!)
    drawPuppet(
      ctx,
      {
        x: 285, y: 878, scale: 1.16,
        child: true,                       // kid proportions (big head, slim shoulders)
        hairStyle: 'elon_kid', hairColor: '#2B221D',
        outfit: 'school', topColor: '#486894', pantsColor: '#5B4B3A',
        bruised: true, seed: 1,
      },
      { ...PE.PUPPET_POSES.defeated, lookX: -0.3 }, // sad brows, downturned mouth
      gt
    );

    // PAPER TAG (spring pop-in; keep ≤ 2 per scene, above y≈260)
    drawPaperTag(ctx, '12 SAAL KA LADKA', 190, 82, {
      variant: 'yellow', fontSize: 30, tilt: -2.5,
      progress: Math.min(1, lt * 4), seed: 101,
    });
  }

  // ============================================================================
  // SCENE 2 — TURN (example: screen/glow moment — great for a laptop/TV/phone)
  // ============================================================================
  function scene02_turn(ctx, lt, gt) {
    drawCachedLayer(ctx, 's02_bg', (b) => {
      drawRoomStage(b, '#282C4D', '#3B3F6B', '#684B32', '#442F1E', 865); // indigo bedroom
      // Blurred background bookshelf (blur MUST be inside the cache!)
      b.save();
      b.filter = 'blur(1.2px)';
      drawCutout(b, (c) => c.rect(365, 240, 165, 620), '#5B3D26');
      const bookCols = ['#B84339', '#3D7A5A', '#D99B26', '#466899', '#8C4A72'];
      const rng = mulberry32(410);
      for (let shelf = 0; shelf < 4; shelf++) {
        const sy = 265 + shelf * 135;
        b.fillStyle = '#3E2817';
        b.fillRect(375, sy, 145, 115);
        let bx = 380;
        while (bx < 505) {
          const bw = 14 + Math.floor(rng() * 10);
          const bh = 78 + Math.floor(rng() * 32);
          b.fillStyle = bookCols[Math.floor(rng() * bookCols.length)];
          b.fillRect(bx, sy + 115 - bh, bw, bh);
          bx += bw + 3;
        }
      }
      b.restore();
      // Desk + CRT (paper shapes + detail lines)
      drawLightCone(b, 1025, 540, 28, 910, 865, 380, 'rgba(255,214,115,0.42)', 'rgba(255,214,115,0)');
      drawCutout(b, (c) => c.rect(760, 680, 310, 18), '#8A5B36');
      drawCutout(b, (c) => c.rect(780, 698, 16, 168), '#6E4627');
      drawCutout(b, (c) => c.rect(1038, 698, 16, 168), '#6E4627');
      drawCutout(b, (c) => c.roundRect(815, 520, 168, 145, 12), '#DDD5C1');
      drawCutout(b, (c) => c.roundRect(831, 534, 136, 106, 6), '#11261F', { shadow: false });
    });

    // ANIMATED: glowing screen content (clip to the CRT glass)
    ctx.save();
    ctx.beginPath(); ctx.roundRect(831, 534, 136, 106, 6); ctx.clip();
    ctx.fillStyle = '#4AF58A';
    ctx.font = 'bold 13px "Courier Prime", monospace';
    ctx.fillText('HELLO WORLD', 842, 552);
    const shipX = 898 + Math.sin(gt * 4) * 26;          // little live animation
    ctx.fillStyle = '#62FF9E';
    ctx.beginPath();
    ctx.moveTo(shipX, 612); ctx.lineTo(shipX - 11, 630); ctx.lineTo(shipX + 11, 630);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    // HERO at the desk, mid-work (determined mood + typing right arm)
    const typingWave = Math.sin(gt * 14) * 10;
    drawPuppet(
      ctx,
      {
        x: 620, y: 874, scale: 1.1,
        hairStyle: 'elon_kid', hairColor: '#2B221D',
        outfit: 'blazer', topColor: '#4F709C', pantsColor: '#5B4B3A', seed: 4,
      },
      {
        mood: 'determined', lookX: 0.6, lookY: 0.3,
        lShoulder: 14, lElbow: 12,
        rShoulder: 58 + typingWave, rElbow: 24 - typingWave,
      },
      gt
    );

    drawPaperTag(ctx, 'PEHLA BREAK', 225, 195, {
      variant: 'yellow', fontSize: 38, tilt: -2.1,
      progress: Math.min(1, lt * 4.5), seed: 402,
    });
  }

  // ============================================================================
  // SCENE 3 — FINALE (example: dream payoff, glowing words rising into the sky)
  // ============================================================================
  function scene03_finale(ctx, lt, gt) {
    drawCachedLayer(ctx, 's03_bg', (b) => {
      drawRoomStage(b, '#2A2846', '#1E1C38', '#5C4630', '#3E2E20', 875);
      // Blurred night city skyline
      b.save();
      b.filter = 'blur(3px)';
      const rng = mulberry32(55);
      for (const [bx, by, bw, bh, col] of [
        [30, 430, 95, 445, '#2A2B52'], [140, 360, 110, 515, '#323463'],
        [270, 460, 90, 415, '#27294B'], [480, 380, 120, 495, '#2E305C'],
      ]) {
        b.fillStyle = col;
        b.fillRect(bx, by, bw, bh);
        for (let wy = by + 24; wy < 820; wy += 34) {
          for (let wx = bx + 14; wx < bx + bw - 18; wx += 24) {
            if (rng() > 0.38) {
              b.fillStyle = rng() > 0.5 ? 'rgba(255,222,130,0.55)' : 'rgba(135,215,255,0.45)';
              b.fillRect(wx, wy, 12, 16);
            }
          }
        }
      }
      b.restore();
      // Big glowing rocket
      drawCutout(b, (c) => {
        c.moveTo(360, 130);
        c.bezierCurveTo(318, 210, 318, 330, 342, 392);
        c.lineTo(378, 392);
        c.bezierCurveTo(402, 330, 402, 210, 360, 130);
        c.closePath();
      }, '#67F2CE', { shadowBlur: 26 });
    });

    drawStars(ctx, 40, 60, 640, 480, 202, 34, gt);

    // ANIMATED: dream words floating up (white glow text)
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '16px "Courier Prime", monospace';
    const words = ['DREAMS', 'ROCKETS', 'MARS', 'FUTURE'];
    for (let i = 0; i < words.length; i++) {
      const p = ((gt * 0.55 + i * 0.27) % 1);
      ctx.fillStyle = `rgba(190, 255, 240, ${(1 - p) * 0.85})`;
      ctx.fillText(words[i], 360 + Math.sin(gt * 1.4 + i) * 55, 330 - p * 190);
    }
    ctx.restore();

    // HERO backlit (silhouette) looking up at the sky — the callback shot
    drawPuppet(
      ctx,
      {
        x: 360, y: 880, scale: 1.24,
        outfit: 'silhouette', silRim: true, strings: false, seed: 14,
      },
      { ...PE.PUPPET_POSES.idle, lookY: -0.9, mood: 'neutral' },
      gt
    );
  }

  // ---- REGISTER YOUR SCENES (timeline.js references these names) ------------
  window.StoryScenes = {
    scene01_hook,
    scene02_turn,
    scene03_finale,
  };
})();
