// ============================================================================
// V11 PAPER-CRAFT MASTERPIECE TIMELINE ("CLASH KA SACH — ASLI HERO?")
// Exercises V11 Word-by-Word Active RED Karaoke Captions + ALL 6 transitions
// (tornWipeL, tornWipeDown, tornSplit center rip, iris, dissolve) + @Sinket-X!
// ============================================================================
(function () {
  const CE = window.CrayonEngine;
  const S = window.StoryScenes;
  const { W, H } = CE;

  const wmParam = new URLSearchParams(window.location.search).get('wm');
  if (wmParam !== null) CE.setWatermark(wmParam);

  const HOOK = {
    eyebrow: 'CLASH KA SACH',
    title: 'ASLI HERO?',
    dur: 2.9,
    minW: 326,
    fontSize: 56,
    titleH: 98,
    eyebrowY: 162,
    titleY: 266,
  };

  const SHOTS = [
    {
      id: 's01_hookBuilder', dur: 3.4, mood: 'day', zoomFrom: 1.06, zoomTo: 1.0,
      trans: { type: 'tornWipeL', dur: 0.45 },
      captions: ['CLASH OF CLANS', 'KA ASLI HERO'],
    },
    {
      id: 's02_coastalBoat', dur: 3.4, mood: 'day', zoomFrom: 1.0, zoomTo: 1.05,
      trans: { type: 'tornWipeR', dur: 0.45 },
      captions: ['WOH CHHOTA SA BUILDER', 'JISE HUMNE KABHI NAHI BHEJA'],
    },
    {
      id: 's03_villageUpgrade', dur: 3.1, mood: 'day', zoomFrom: 1.0, zoomTo: 1.06,
      trans: { type: 'tornWipeDown', dur: 0.48 },
      captions: ['HUM BOLTE UPGRADE KARO', 'TEEN DIN KE LIYE GAYAB'],
    },
    {
      id: 's04_nightCampfire', dur: 3.5, mood: 'night', zoomFrom: 1.0, zoomTo: 1.05,
      trans: { type: 'tornWipeL', dur: 0.45 },
      captions: ['HUM SO JAATE', 'WOH TAB BHI KAAM KARTA'],
    },
    {
      id: 's05_battleTrophy', dur: 3.2, mood: 'day', zoomFrom: 1.0, zoomTo: 1.06,
      trans: { type: 'tornWipeDown', dur: 0.48 },
      captions: ['ATTACK JEETNE PE', 'TROPHY HUMARI HOTI'],
    },
    {
      id: 's06_gemsExhausted', dur: 3.5, mood: 'day', zoomFrom: 1.0, zoomTo: 1.05,
      trans: { type: 'tornSplit', dur: 0.58 },
      captions: ['HUM GEMS DAAL DETE', 'WOH THAKA TOH NAHI'],
    },
    {
      id: 's07_abandonedVillage', dur: 3.0, mood: 'nostalgic', zoomFrom: 1.02, zoomTo: 1.08,
      trans: { type: 'dissolve', dur: 0.65 },
      captions: ['GAME CHHOOT GAYA', 'VILLAGE WAISA HI KHADA THA'],
    },
    {
      id: 's08_waitingFinale', dur: 3.9, mood: 'golden', zoomFrom: 1.0, zoomTo: 1.07,
      sunGlow: { x: W * 0.52, y: 360, r: 460, alpha: 0.28 },
      trans: null,
      captions: ['BUILDER AAJ BHI WAHIN HAI', 'JINKE PAAS HUM LAUTE NAHI'],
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
        dissolve: CE.transitionDissolve,
        iris: CE.transitionIris,
        zoomCut: CE.transitionZoomCut,
      };
      (map[shot.trans.type] || CE.transitionTornV)(ctx, bufA, bufB, p);
    } else {
      renderShot(ctx, shot, t, prevLead);
    }

    if (HOOK && t < HOOK.dur) {
      CE.drawHookStack(ctx, HOOK, t / HOOK.dur);
    }

    CE.drawWatermark(ctx);

    // V11 Word-by-Word Active RED Karaoke Caption!
    const lt = Math.max(0, t - shot.start);
    const capIdx = Math.min(shot.captions.length - 1, Math.floor(lt / shot.capEach));
    const capProg = (lt - capIdx * shot.capEach) / shot.capEach;
    if (capProg >= 0 && capProg <= 1.0) {
      CE.drawTornCaption(ctx, shot.captions[capIdx], capProg, idx * 20 + capIdx);
    }
  }

  window.StoryTimeline = {
    NAME: 'V11 Paper-Craft Masterpiece — ASLI HERO?',
    DURATION,
    FPS,
    TOTAL_FRAMES: Math.round(DURATION * FPS),
    SHOTS,
    renderFrameAtTime,
  };
})();
