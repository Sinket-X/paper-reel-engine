// ============================================================================
// V10 LIVING EMOTION TIMELINE ("SORRY? — COCKROACH WALA GHAR")
// Exercises ALL torn-paper transitions: tornWipeL, tornSplit (center rip!),
// tornWipeDown (horizontal top-down tear!), plus configurable @Sinket-X watermark.
// ============================================================================
(function () {
  const CE = window.CrayonEngine;
  const S = window.StoryScenes;
  const { W, H } = CE;

  const wmParam = new URLSearchParams(window.location.search).get('wm');
  if (wmParam !== null) CE.setWatermark(wmParam);

  const HOOK = {
    eyebrow: 'COCKROACH WALA GHAR',
    title: 'SORRY?',
    part: 3,
    dur: 2.8,
    minW: 258,
    fontSize: 58,
    titleH: 100,
    eyebrowY: 366,
    titleY: 268,
    partX: 432,
    partY: 168,
  };

  const SHOTS = [
    {
      id: 's01_jackWorkshop', dur: 3.4, mood: 'day', zoomFrom: 1.08, zoomTo: 1.0,
      trans: { type: 'tornWipeL', dur: 0.45 },
      captions: ['JACK NE *KABHI*', '*SORRY* NAHI BOLA'],
    },
    {
      id: 's02_livingRoom', dur: 3.2, mood: 'day', zoomFrom: 1.0, zoomTo: 1.05,
      trans: { type: 'tornSplit', dur: 0.58 },
      captions: ['EK *BAAR* BHI NAHI', 'SABNE SOCHA *KHUSH* HOGA'],
    },
    {
      id: 's03_midnightGuilt', dur: 3.3, mood: 'night', zoomFrom: 1.0, zoomTo: 1.06,
      trans: { type: 'tornWipeL', dur: 0.45 },
      captions: ['PAR US *RAAT*', 'JACK SO *NAHI* PAAYA'],
    },
    {
      id: 's04_secretMedicine', dur: 3.4, mood: 'night', zoomFrom: 1.0, zoomTo: 1.05,
      trans: { type: 'tornWipeR', dur: 0.45 },
      captions: ['CHHOTI SI *PATTI*', 'AUR *DAWAI* KI SHISHI'],
    },
    {
      id: 's05_morningFix', dur: 3.4, mood: 'day', zoomFrom: 1.0, zoomTo: 1.06,
      trans: { type: 'tornWipeL', dur: 0.45 },
      captions: ['AGLI *SUBAH* JACK NE', 'CHHOTA *DARWAZA* BANA DIYA'],
    },
    {
      id: 's06_kitchenBlast', dur: 3.4, mood: 'day', zoomFrom: 1.0, zoomTo: 1.05,
      trans: { type: 'tornWipeDown', dur: 0.50 },
      captions: ['*DHAMAAKE* AB BHI HOTE THE', 'PAR *CHOT* NAHI LAGI'],
    },
    {
      id: 's07_lawnFinale', dur: 3.8, mood: 'day', zoomFrom: 1.0, zoomTo: 1.06,
      trans: null,
      captions: ['HAR GHAR MEIN EK *JACK* HOTA HAI', 'CHUPCHAAP SAB *THEEK* KAR DETA HAI'],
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
        tornWipeDown: (c, a, b, q) => CE.transitionTornWipeY(c, a, b, q, 'down'),
        tornWipeUp: (c, a, b, q) => CE.transitionTornWipeY(c, a, b, q, 'up'),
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
    NAME: 'V10 Living Emotion Demo — SORRY?',
    DURATION,
    FPS,
    TOTAL_FRAMES: Math.round(DURATION * FPS),
    SHOTS,
    renderFrameAtTime,
  };
})();
