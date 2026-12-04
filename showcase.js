// TRANSITION SHOWCASE Timeline — demonstrates ONE masterclass transition
// between 3 scenes. Driven by URL param ?tr=portal|wall3d|whip|vehicle|smoke
// Used by: node render.js --showcase=<name>  →  ~/trans_<name>.mp4
(function () {
  const PE = window.PaperEngine;
  const { W, H, applyPaperFinish, drawPaperTag } = PE;
  const S = window.ElonScenes;

  const params = new URLSearchParams(window.location.search);
  const TR = (params.get('tr') || 'portal').toLowerCase();

  const DEF = {
    portal: {
      fn: (m, a, b, p, o) => PE.transitionPortalZoom(m, a, b, o.rect, p),
      label: 'PORTAL ZOOM',
      opts: [
        { rect: { x: 430, y: 295, w: 205, h: 255 } },
        { rect: { x: 268, y: 402, w: 184, h: 228 } },
      ],
      scenes: ['scene01_hook', 'scene02_modern', 'scene04_blastar'],
    },
    wall3d: {
      fn: (m, a, b, p, o) => PE.transition3DWallTurn(m, a, b, p, o),
      label: 'YEAR-WALL DOUBLE DOORS',
      opts: [{ years: ['2026', '1983'] }, { years: ['2008', '2026'] }],
      scenes: ['scene02_modern', 'scene05_boiler', 'scene10_nasa'],
    },
    whip: {
      fn: (m, a, b, p) => PE.transitionWhipPan(m, a, b, p),
      label: 'WHIP PAN',
      opts: [null, null],
      scenes: ['scene03_pretoria', 'scene06_zip2', 'scene08_explosions'],
    },
    vehicle: {
      fn: (m, a, b, p, o) => PE.transitionVehicleWipe(m, a, b, p, o),
      label: 'VEHICLE WIPE',
      opts: [{ variant: 'bus' }, { variant: 'car' }],
      scenes: ['scene04_blastar', 'scene06_zip2', 'scene09_crisis2008'],
    },
    smoke: {
      fn: (m, a, b, p, o) => PE.transitionSmokeBurst(m, a, b, p, o),
      label: 'SMOKE BURST',
      opts: [
        { tint: ['#F4EFE4', '#D94A3A', '#E8842C'] },
        { tint: ['#F4EFE4', '#3E6FB8', '#E8842C'] },
      ],
      scenes: ['scene07_allin', 'scene08_explosions', 'scene11_silhouette'],
    },
  };
  const cfg = DEF[TR] || DEF.portal;

  const bufA = document.createElement('canvas');
  bufA.width = W; bufA.height = H;
  const ctxA = bufA.getContext('2d');

  const bufB = document.createElement('canvas');
  bufB.width = W; bufB.height = H;
  const ctxB = bufB.getContext('2d');

  // 3 visually-distinct scenes × 3.2s; the showcased transition plays twice.
  const SHOT_DUR = 3.2;
  const TRANS_DUR = TR === 'wall3d' ? 1.3 : 1.15;
  const SHOTS = cfg.scenes.map((name, i) => ({
    id: name,
    start: i * SHOT_DUR,
    end: (i + 1) * SHOT_DUR,
    fn: S[name],
    zoomFrom: i === 1 ? 1.04 : 1.0,
    zoomTo: i === 1 ? 1.0 : 1.04,
  }));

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
    applyPaperFinish(targetCtx, t, { centerSeam: false, dust: true });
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
    const prevLeadIn = activeIdx > 0 ? TRANS_DUR : 0;
    const nextShot = SHOTS[activeIdx + 1];

    if (nextShot && t >= shot.end - TRANS_DUR) {
      const rawP = (t - (shot.end - TRANS_DUR)) / TRANS_DUR;
      renderSingleShot(ctxA, shot, t, prevLeadIn);
      renderSingleShot(ctxB, nextShot, t, TRANS_DUR);
      const opts = cfg.opts[activeIdx] || null;
      cfg.fn(mainCtx, bufA, bufB, rawP, opts || {});

      if (rawP > 0.04 && rawP < 0.94) {
        const pop = Math.min(1, (rawP - 0.04) / 0.16);
        mainCtx.save();
        mainCtx.globalAlpha = rawP > 0.8 ? Math.max(0, (0.94 - rawP) / 0.14) : 1;
        drawPaperTag(mainCtx, cfg.label, 360, 118, {
          variant: 'cream',
          fontSize: 30,
          tilt: 1.6,
          progress: pop,
          seed: 610,
        });
        mainCtx.restore();
      }
    } else {
      renderSingleShot(mainCtx, shot, t, prevLeadIn);
    }
  }

  window.ShowcaseTimeline = {
    NAME: cfg.label,
    DURATION: SHOT_DUR * 3,
    FPS: 30,
    TOTAL_FRAMES: Math.round(SHOT_DUR * 3 * 30),
    renderFrameAtTime,
  };
})();
