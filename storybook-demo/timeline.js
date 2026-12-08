// ============================================================================
// V9 WATERCOLOR STORYBOOK — STYLE CALIBRATION DEMO TIMELINE
// Exercises every transition: tornWipeL, tornWipeR, zoomCut, tornSplit (center rip!)
// Watermark defaults to @Sinket-X; override via --watermark="@YourHandle"
// ============================================================================
(function () {
  const CE = window.CrayonEngine;
  const S = window.StoryScenes;
  const { W, H } = CE;

  const wmParam = new URLSearchParams(window.location.search).get('wm');
  if (wmParam !== null) CE.setWatermark(wmParam);

  const HOOK = {
    eyebrow: 'KASUKABE KA SACH',
    title: 'PRINCIPAL YA GANGSTER?',
    part: 2,
    dur: 3.1,
  };

  const SHOTS = [
    {
      id: 's01_hook', dur: 3.4, mood: 'day', zoomFrom: 1.14, zoomTo: 1.0,
      trans: { type: 'tornWipeL', dur: 0.45 },
      captions: ['*KASUKABE* KA SABSE', '*KHATARNAK* CHEHRA'],
    },
    {
      id: 's02_scaredKids', dur: 3.4, mood: 'day', zoomFrom: 1.0, zoomTo: 1.04,
      trans: { type: 'tornWipeR', dur: 0.45 },
      captions: ['BACHCHE *BHAAGTE* THE', 'PAR SACH *ULTA* THA'],
    },
    {
      id: 's03_neighborhood', dur: 3.2, mood: 'day', zoomFrom: 1.0, zoomTo: 1.04,
      trans: { type: 'tornWipeL', dur: 0.45 },
      captions: ['*MOHALLE* WALE RAASTA', 'BADAL *LETE* THE'],
    },
    {
      id: 's04_busExterior', dur: 3.2, mood: 'sunset', zoomFrom: 1.0, zoomTo: 1.05,
      trans: { type: 'zoomCut', dur: 0.45 },
      captions: ['PAR KABHI *SOCHA*', 'SCHOOL *BUS* KAUN CHALATA'],
    },
    {
      id: 's05_busCutaway', dur: 3.2, mood: 'day', zoomFrom: 1.0, zoomTo: 1.12,
      trans: { type: 'tornWipeL', dur: 0.45 },
      captions: ['WAHI *PRINCIPAL*', '*KHUD* ROZ SUBAH'],
    },
    {
      id: 's06_gentleHeart', dur: 3.4, mood: 'golden', sunGlow: { x: 185, y: 215, r: 440, alpha: 0.34 },
      zoomFrom: 1.0, zoomTo: 1.06,
      trans: { type: 'tornSplit', dur: 0.60 },
      captions: ['JO CHEHRA *DARATA* THA', 'USKE PEECHE *NARAM* DIL THA'],
    },
    {
      id: 's07_posterRoom', dur: 3.2, mood: 'warmInterior', zoomFrom: 1.0, zoomTo: 1.05,
      trans: { type: 'tornWipeL', dur: 0.45 },
      captions: ['AUR *MAZEDAAR* BAAT', 'NAAM *GANGSTER* HERO PE'],
    },
    {
      id: 's08_sunsetFinale', dur: 4.0, mood: 'golden', sunGlow: { x: W * 0.5, y: 192, r: 480, alpha: 0.38 },
      zoomFrom: 1.0, zoomTo: 1.07,
      trans: null,
      captions: ['CHEHRA DEKH KE *JUDGE* MAT KARNA', 'PEECHE HI *FARISHTA* HOTA HAI'],
    },
  ];

  const FPS = 30;
  let acc = 0;
  for (const sh of SHOTS) {
    sh.start = acc;
    acc += sh.dur;
    sh.capEach = sh.dur / sh.captions.length;
  }
  const DURATION = acc;

  const bufA = document.createElement('canvas'); bufA.width = W; bufA.height = H;
  const cA = bufA.getContext('2d');
  const bufB = document.createElement('canvas'); bufB.width = W; bufB.height = H;
  const cB = bufB.getContext('2d');

  function renderShot(ctx, shot, tGlobal, leadIn) {
    const effStart = shot.start - (leadIn || 0);
    const lt = Math.max(0, tGlobal - effStart);
    const prog = Math.min(1, Math.max(0, lt / shot.dur));
    const z0 = shot.zoomFrom ?? 1.0;
    const z1 = shot.zoomTo ?? 1.05;
    const z = z0 + (z1 - z0) * prog;

    ctx.save();
    ctx.clearRect(0, 0, W, H);
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(z, z);
    ctx.translate(-W * 0.5, -H * 0.5);
    S[shot.id](ctx, lt, tGlobal);
    ctx.restore();

    CE.applyStorybookFinish(ctx, tGlobal, { mood: shot.mood || 'day', sunGlow: shot.sunGlow });
  }

  function renderFrameAtTime(ctx, t) {
    let idx = SHOTS.length - 1;
    for (let i = 0; i < SHOTS.length; i++) {
      if (t < SHOTS[i].start + SHOTS[i].dur) { idx = i; break; }
    }
    const shot = SHOTS[idx];
    const prevLead = idx > 0 && SHOTS[idx - 1].trans ? SHOTS[idx - 1].trans.dur : 0;
    const next = SHOTS[idx + 1];

    if (next && shot.trans && t >= shot.start + shot.dur - shot.trans.dur) {
      const p = (t - (shot.start + shot.dur - shot.trans.dur)) / shot.trans.dur;
      renderShot(cA, shot, t, prevLead);
      renderShot(cB, next, t, shot.trans.dur);
      const map = {
        tornWipeL: (c, a, b, q) => CE.transitionTornWipe(c, a, b, q, 'left'),
        tornWipeR: (c, a, b, q) => CE.transitionTornWipe(c, a, b, q, 'right'),
        tornSplit: CE.transitionTornSplit,
        zoomCut: CE.transitionZoomCut,
        whip: CE.transitionWhip,
        cut: CE.transitionHardCut,
      };
      (map[shot.trans.type] || CE.transitionTornV)(ctx, bufA, bufB, p);
    } else {
      renderShot(ctx, shot, t, prevLead);
    }

    if (HOOK && t < HOOK.dur) {
      CE.drawHookStack(ctx, HOOK, t / HOOK.dur);
    }

    CE.drawWatermark(ctx);

    const lt = Math.max(0, t - shot.start);
    const capIdx = Math.min(shot.captions.length - 1, Math.floor(lt / shot.capEach));
    const capProg = (lt - capIdx * shot.capEach) / shot.capEach;
    if (capProg >= 0 && capProg <= 1.0) {
      CE.drawTornCaption(ctx, shot.captions[capIdx], capProg, idx * 20 + capIdx);
    }
  }

  window.StoryTimeline = {
    NAME: 'V9 Watercolor Storybook — Style Calibration Demo',
    DURATION,
    FPS,
    TOTAL_FRAMES: Math.round(DURATION * FPS),
    SHOTS,
    renderFrameAtTime,
  };
})();
