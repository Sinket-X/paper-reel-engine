// TRANSITION SHOWCASE Timeline — demonstrates ONE transition between 3 scenes.
// Driven by URL param ?tr=accordion|pageturn|crumple|plane|shred
// Used by: node render.js --showcase=<name>  →  ~/trans_<name>.mp4
(function () {
  const { W, H, applyPaperFinish, drawPaperTag } = window.PaperEngine;
  const S = window.ElonScenes;

  const params = new URLSearchParams(window.location.search);
  const TR = (params.get('tr') || 'accordion').toLowerCase();

  const DEF = {
    accordion: { fn: window.PaperEngine.transitionAccordionFold, label: 'ACCORDION FOLD' },
    pageturn: { fn: window.PaperEngine.transitionPageTurn, label: 'PAGE TURN' },
    crumple: { fn: window.PaperEngine.transitionCrumpleToss, label: 'CRUMPLE & TOSS' },
    plane: { fn: window.PaperEngine.transitionFoldToPlane, label: 'FOLD TO PAPER PLANE' },
    shred: { fn: window.PaperEngine.transitionShredFall, label: 'SHRED FALL' },
  };
  const cfg = DEF[TR] || DEF.accordion;

  const bufA = document.createElement('canvas');
  bufA.width = W; bufA.height = H;
  const ctxA = bufA.getContext('2d');

  const bufB = document.createElement('canvas');
  bufB.width = W; bufB.height = H;
  const ctxB = bufB.getContext('2d');

  // 3 visually-distinct scenes × 3.2s; the showcased transition (1.15s) plays
  // twice: scene1→scene2 and scene2→scene3.
  const SHOT_DUR = 3.2;
  const TRANS_DUR = 1.15;
  const SHOTS = [
    { id: 'night', start: 0.0, end: SHOT_DUR, fn: S.scene02_modern, zoomFrom: 1.0, zoomTo: 1.04 },
    { id: 'boiler', start: SHOT_DUR, end: SHOT_DUR * 2, fn: S.scene05_boiler, zoomFrom: 1.04, zoomTo: 1.0 },
    { id: 'nasa', start: SHOT_DUR * 2, end: SHOT_DUR * 3, fn: S.scene10_nasa, zoomFrom: 1.0, zoomTo: 1.045 },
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
      cfg.fn(mainCtx, bufA, bufB, rawP);

      // Label tag pops in during the transition, drifts out at the end
      if (rawP > 0.04 && rawP < 0.94) {
        const pop = Math.min(1, (rawP - 0.04) / 0.16);
        mainCtx.save();
        mainCtx.globalAlpha = rawP > 0.8 ? Math.max(0, (0.94 - rawP) / 0.14) : 1;
        drawPaperTag(mainCtx, cfg.label, 360, 132, {
          variant: 'cream',
          fontSize: 34,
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
