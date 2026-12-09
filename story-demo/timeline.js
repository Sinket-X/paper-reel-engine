// ============================================================================
// V12 ORGANIC STORYBOOK TIMELINE — "US RAAT MAA NE DHAKKA DIYA (PART 1)"
// Word-by-Word Active RED Karaoke Captions + @Sinket-X Watermark + 9 Scenes!
// ============================================================================
(function () {
  const CE = window.CrayonEngine;
  const S = window.StoryScenes;
  const { W, H } = CE;

  const wmParam = new URLSearchParams(window.location.search).get('wm');
  if (wmParam !== null) CE.setWatermark(wmParam);

  const SHOTS = [
    {
      id: 's01_hookPush', dur: 3.4, mood: 'night', zoomFrom: 1.0, zoomTo: 1.05,
      trans: { type: 'dissolve', dur: 0.45 },
      captions: ['EK MAA NE', 'APNE BACHCHE KO', 'AUR KHUD WAHIN RUK GAYI'],
    },
    {
      id: 's02_morningKasai', dur: 3.4, mood: 'day', zoomFrom: 1.02, zoomTo: 1.06,
      trans: { type: 'tornWipeL', dur: 0.45 },
      captions: ['SUBAH KASAI NE', 'RASSI SE BAANDHA THA'],
    },
    {
      id: 's03_kidBell', dur: 3.6, mood: 'day', zoomFrom: 1.0, zoomTo: 1.07,
      trans: { type: 'dissolve', dur: 0.50 },
      captions: ['BACHCHE KE GALE MEIN', 'EK CHHOTI GHANTI THI', 'WO JAHAN KUDTA'],
    },
    {
      id: 's04_nightSleep', dur: 3.2, mood: 'night', zoomFrom: 1.0, zoomTo: 1.05,
      trans: { type: 'tornWipeR', dur: 0.45 },
      captions: ['RAAT KO KASAI', 'SO GAYA THA'],
    },
    {
      id: 's05_chewSnap', dur: 3.6, mood: 'night', zoomFrom: 1.02, zoomTo: 1.08,
      trans: { type: 'tornWipeDown', dur: 0.45 },
      captions: ['MAA NE RASSI KO', 'MUH THAK GAYA', 'RASSI TOOT GAYI'],
    },
    {
      id: 's06_bellWhisper', dur: 3.4, mood: 'night', zoomFrom: 1.0, zoomTo: 1.06,
      trans: { type: 'tornSplit', dur: 0.55 },
      captions: ['USNE GHANTI UTAARI', 'DHEERE SE KAHA BHAAG'],
    },
    {
      id: 's07_kidForestRun', dur: 3.2, mood: 'night', zoomFrom: 1.0, zoomTo: 1.04,
      trans: { type: 'tornWipeL', dur: 0.45 },
      captions: ['BACHCHA JUNGLE KI TARAF', 'BINA AWAAZ KE BHAAGA'],
    },
    {
      id: 's08_motherDecoyRun', dur: 3.4, mood: 'night', zoomFrom: 1.0, zoomTo: 1.05,
      trans: { type: 'tornWipeR', dur: 0.45 },
      captions: ['MAA NE WO GHANTI', 'WO ULTI TARAF BHAAGI'],
    },
    {
      id: 's09_kasaiAwake', dur: 3.6, mood: 'night', zoomFrom: 1.0, zoomTo: 1.07,
      trans: null,
      captions: ['KASAI JAAG GAYA', 'AWAAZ TEZ HO GAYI'],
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
    ctx.translate(W * 0.5, H * 0.52);
    ctx.scale(z, z);
    ctx.translate(-W * 0.5, -H * 0.52);
    S[shot.id](ctx, lt, prog);
    ctx.restore();

    CE.applyStorybookFinish(ctx, {
      mood: shot.mood,
      frameIdx: Math.floor(tGlobal * FPS),
    });
  }

  function renderFrameAtTime(ctx, t) {
    const tc = Math.max(0, Math.min(DURATION - 0.001, t));
    let idx = 0;
    for (let i = 0; i < SHOTS.length; i++) {
      if (tc >= SHOTS[i].start) idx = i;
    }
    const shot = SHOTS[idx];
    const next = SHOTS[idx + 1];
    const endT = shot.start + shot.dur;
    const tr = shot.trans;
    const inTrans = tr && next && tc >= endT - tr.dur;

    if (inTrans) {
      const tp = Math.min(1, Math.max(0, (tc - (endT - tr.dur)) / tr.dur));
      cA.clearRect(0, 0, W, H);
      cB.clearRect(0, 0, W, H);
      renderShot(cA, shot, tc, 0);
      renderShot(cB, next, tc, tr.dur);
      ctx.clearRect(0, 0, W, H);
      if (tr.type === 'tornSplit') CE.transitionTornSplit(ctx, bufA, bufB, tp);
      else if (tr.type === 'tornWipeDown') CE.transitionTornWipeY(ctx, bufA, bufB, tp, 'down');
      else if (tr.type === 'tornWipeR') CE.transitionTornWipe(ctx, bufA, bufB, tp, 'right');
      else if (tr.type === 'dissolve') CE.transitionDissolve(ctx, bufA, bufB, tp);
      else CE.transitionTornWipe(ctx, bufA, bufB, tp, 'left');
    } else {
      ctx.clearRect(0, 0, W, H);
      renderShot(ctx, shot, tc, 0);
    }

    // Watermark centered cleanly above torn caption strip (default: @Sinket-X)
    CE.drawWatermark(ctx);

    // V12 Word-by-Word Active RED Karaoke Caption!
    const lt = Math.max(0, tc - shot.start);
    const cIdx = Math.min(shot.captions.length - 1, Math.floor(lt / shot.capEach));
    const capT = lt - cIdx * shot.capEach;
    const capP = Math.min(1, Math.max(0, capT / shot.capEach));
    CE.drawTornCaption(ctx, shot.captions[cIdx], capP, idx * 10 + cIdx, 962);
  }

  window.StoryTimeline = {
    DURATION,
    FPS,
    TOTAL_FRAMES: Math.round(DURATION * FPS),
    SHOTS,
    renderFrameAtTime,
  };
})();
