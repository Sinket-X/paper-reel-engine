// ============================================================================
// timeline-template.js — STARTER TEMPLATE for a NEW story (copy → rename → edit)
// ----------------------------------------------------------------------------
// Two arrays only: SHOTS + SUBTITLES.
//   SHOTS:     { id, start, end, fn, zoomFrom, zoomTo, seam, trans:{type,dur} }
//   SUBTITLES: [start, end, 'HINGLISH CARD']  (2–4 words, ~1.2–1.5s each)
// RULES:
//   • Shots must not overlap; first starts at 0; last sets total duration.
//   • A transition plays over [shot.end - dur, shot.end] — the NEXT shot
//     pre-renders with leadIn = dur automatically.
//   • Alternate transition types; never the same type twice in a row.
//     Types: portal (+rect hole) | wall3d | split | torn_right | torn_up | smoke
//   • First subtitle ~0.08s after start; last ends ≥ 0.02s before video end.
//   • DURATION * 30 = TOTAL_FRAMES (keep the reel 45–55s).
// ============================================================================
(function () {
  const {
    W, H,
    applyPaperFinish,
    drawTornSubtitle,
    transitionPortalZoom,
    transition3DWallTurn,
    transitionSplitDoors,
    transitionTornWipe,
    transitionSmokeBurst,
  } = window.PaperEngine;
  const S = window.StoryScenes; // registered by scenes.js (rename if needed)

  const bufA = document.createElement('canvas');
  bufA.width = W; bufA.height = H;
  const ctxA = bufA.getContext('2d');

  const bufB = document.createElement('canvas');
  bufB.width = W; bufB.height = H;
  const ctxB = bufB.getContext('2d');

  // ---- 3-SHOT EXAMPLE ARC (hook → turn → finale). Extend to 12–15 shots. ----
  const SHOTS = [
    {
      id: 'hook',
      start: 0.0,
      end: 3.60,
      fn: S.scene01_hook,
      zoomFrom: 1.0, zoomTo: 1.03,   // slow Ken-Burns push-in
      seam: false,                    // vertical paper center seam (flat wall scenes)
      trans: { type: 'portal', dur: 0.55, rect: { x: 430, y: 295, w: 205, h: 255 } },
    },
    {
      id: 'turn',
      start: 3.60,
      end: 8.10,
      fn: S.scene02_turn,
      zoomFrom: 1.0, zoomTo: 1.035,
      seam: false,
      trans: { type: 'torn_up', dur: 0.48 },
    },
    {
      id: 'finale',
      start: 8.10,
      end: 12.40,
      fn: S.scene03_finale,
      zoomFrom: 1.0, zoomTo: 1.04,
      seam: false,
      trans: null,                    // last shot: no transition
    },
  ];

  // ---- SUBTITLE CARDS (Hinglish, 2–4 words, active word turns crimson) ------
  const SUBTITLES = [
    [0.08, 1.30, 'YEH KAUN HAI'],
    [1.30, 2.40, 'SAPNO WALA'],
    [2.40, 3.50, 'AAJ BANA STAR'],
    [3.70, 5.00, 'EK SCREEN SE'],
    [5.00, 6.30, 'SHURUAAT HUI'],
    [6.30, 7.90, 'RAAT BHAR MEHNAT'],
    [8.20, 9.60, 'AUR AAJ'],
    [9.60, 10.80, 'WOH SAPNA'],
    [10.80, 12.30, 'AASMAAN PE HAI'],
  ];

  function renderSingleShot(targetCtx, shot, t, leadIn = 0) {
    const effectiveStart = shot.start - leadIn;
    const dur = Math.max(0.01, shot.end - effectiveStart);
    const lt = Math.max(0, t - effectiveStart);
    const prog = Math.min(1, lt / dur);
    const zoom = shot.zoomFrom + (shot.zoomTo - shot.zoomFrom) * prog;

    targetCtx.save();
    targetCtx.clearRect(0, 0, W, H);
    targetCtx.translate(W * 0.5, H * 0.5);
    targetCtx.scale(zoom, zoom);
    targetCtx.translate(-W * 0.5, -H * 0.5);
    shot.fn(targetCtx, lt, t);
    targetCtx.restore();

    // Signature paper finish (emboss + vignette + dust) — applied by the timeline,
    // NEVER inside individual scenes.
    applyPaperFinish(targetCtx, t, {
      centerSeam: shot.seam,
      dust: shot.id !== 'yearWall',
    });
  }

  function renderFrameAtTime(mainCtx, t) {
    let activeIdx = SHOTS.length - 1;
    for (let i = 0; i < SHOTS.length; i++) {
      if (t < SHOTS[i].end || i === SHOTS.length - 1) {
        activeIdx = i;
        break;
      }
    }

    const shot = SHOTS[activeIdx];
    const prevLeadIn = activeIdx > 0 && SHOTS[activeIdx - 1].trans ? SHOTS[activeIdx - 1].trans.dur : 0;
    const nextShot = SHOTS[activeIdx + 1];

    if (nextShot && shot.trans && t >= shot.end - shot.trans.dur) {
      const rawP = (t - (shot.end - shot.trans.dur)) / shot.trans.dur;
      renderSingleShot(ctxA, shot, t, prevLeadIn);
      renderSingleShot(ctxB, nextShot, t, shot.trans.dur);

      const tp = shot.trans.type;
      if (tp === 'portal') {
        transitionPortalZoom(mainCtx, bufA, bufB, shot.trans.rect, rawP);
      } else if (tp === 'wall3d') {
        transition3DWallTurn(mainCtx, bufA, bufB, rawP);
      } else if (tp === 'split') {
        transitionSplitDoors(mainCtx, bufA, bufB, rawP);
      } else if (tp === 'torn_right') {
        transitionTornWipe(mainCtx, bufA, bufB, rawP, 'right');
      } else if (tp === 'torn_up') {
        transitionTornWipe(mainCtx, bufA, bufB, rawP, 'up');
      } else if (tp === 'smoke') {
        transitionSmokeBurst(mainCtx, bufA, bufB, rawP);
      }
    } else {
      renderSingleShot(mainCtx, shot, t, prevLeadIn);
    }

    // Active torn-paper subtitle card
    for (let i = 0; i < SUBTITLES.length; i++) {
      const [s0, s1, phrase] = SUBTITLES[i];
      if (t >= s0 && t < s1) {
        const prog = (t - s0) / (s1 - s0);
        drawTornSubtitle(mainCtx, phrase, prog, i, 975);
        break;
      }
    }
  }

  // ---- EXPORTS (keep names; render.js/index.html depend on them) ------------
  window.ElonTimeline = {
    DURATION: 12.4,           // = last shot.end  (a real reel: ~50.0)
    FPS: 30,
    TOTAL_FRAMES: 372,        // = DURATION * 30  (a real reel: 1500)
    renderFrameAtTime,
  };
})();
