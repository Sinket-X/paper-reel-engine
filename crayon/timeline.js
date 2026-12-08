// ============================================================================
// TIMELINE — "SABSE BADA FAIL?" Elon Musk crayon storybook reel
// Caption-driven like the fairy-tale shorts: hook tag + PART badge, torn
// caption strips with crimson keyword, transitions at shot boundaries,
// watermark on every frame.
(function () {
  const CE = window.CrayonEngine;
  const S = window.CrayonScenes;
  const { W, H } = CE;

  // watermark is configurable via ?wm=... (feature), default @Sinket-X
  const wmParam = new URLSearchParams(window.location.search).get('wm');
  if (wmParam !== null) CE.setWatermark(wmParam);

  const SHOTS = [
    { id: 's01_nightRoom', dur: 3.0, zoom: true, trans: { type: 'cut', dur: 0.05 }, night: true,
      captions: ['EK *LADKA* THA', '*KITAABON* MEIN REHTA'] },
    { id: 's02_dream', dur: 2.9, trans: { type: 'cut', dur: 0.05 },
      captions: ['SAPNE *ROCKET* WALE', 'BOLTE THE *AJEEB*'] },
    { id: 's03_school', dur: 2.85, trans: { type: 'cut', dur: 0.05 },
      captions: ['SAB HANSTE THE US PE', 'BOLTE THE *PAGAL*'] },
    { id: 's04_leave', dur: 2.9, trans: { type: 'cut', dur: 0.05 },
      captions: ['PHIR EK DIN GHAR CHHODA', '17 SAAL KA *THA*'] },
    { id: 's05_america', dur: 2.9, trans: { type: 'cut', dur: 0.05 },
      captions: ['*AKELA* AMERICA GAYA', 'JEB MEIN KHAALI'] },
    { id: 's06_code', dur: 2.85, trans: { type: 'cut', dur: 0.05 },
      captions: ['RAAT BHAR *CODE* LIKHA', 'DIN BHAR *KAAM*'] },
    { id: 's07_startup', dur: 2.9, trans: { type: 'cut', dur: 0.05 },
      captions: ['PEHLA *STARTUP* BANAYA', 'BECHA CRORE MEIN'] },
    { id: 's08_money', dur: 2.8, trans: { type: 'cut', dur: 0.05 },
      captions: ['PEHLI *KAMAAYI* AAAYI', 'MUSKURAYA BHAARI'] },
    { id: 's09_allin', dur: 2.9, trans: { type: 'cut', dur: 0.05 },
      captions: ['SAB KUCH LAGA DIYA', 'ROCKET BANANE MEIN'] },
    { id: 's10_fail', dur: 2.95, trans: { type: 'cut', dur: 0.05 }, night: true,
      captions: ['ROCKET *FATAA* DHAMM', 'DOOSRA BHI FATAA'] },
    { id: 's11_dark', dur: 2.9, trans: { type: 'cut', dur: 0.05 }, night: true,
      captions: ['SAB *KOHRA* HO GAYA', 'AKELA BETHA RAHA'] },
    { id: 's12_rebuild', dur: 2.8, trans: { type: 'cut', dur: 0.05 },
      captions: ['PAR PHIR *UTH* GAYA', 'PHIR SE BOLA'] },
    { id: 's13_launch', dur: 2.95, trans: { type: 'cut', dur: 0.05 },
      captions: ['*TEESRA* ROCKET CHALA', 'AASMAN FAD KE'] },
    { id: 's14_space', dur: 2.85, trans: { type: 'cut', dur: 0.05 }, night: true,
      captions: ['SAPNE AAJ SACH HAIN', 'DUNIYA *BADAL* GAYI'] },
    { id: 's15_crowd', dur: 4.3, trans: null,
      captions: ['AAJ WOHI LADKA', 'SABSE *AMEER* HAI', 'TOH *JUDGE* MAT KARO', 'SAPNE *BADC* RAKHO'] },
  ];

  const HOOK = 'SABSE BADA FAIL?';
  const HOOK_DUR = 1.35;
  const FPS = 30;

  let acc = 0;
  for (const sh of SHOTS) {
    sh.start = acc;
    acc += sh.dur;
    sh.capStarts = [];
    let ca = 0;
    const each = sh.dur / sh.captions.length;
    for (const c of sh.captions) {
      sh.capStarts.push(ca);
      ca += each;
    }
    sh.capEach = each;
  }
  const DURATION = acc;

  const bufA = document.createElement('canvas');
  bufA.width = W; bufA.height = H;
  const cA = bufA.getContext('2d');
  const bufB = document.createElement('canvas');
  bufB.width = W; bufB.height = H;
  const cB = bufB.getContext('2d');

  function renderShot(ctx, shot, tGlobal, leadIn) {
    const effStart = shot.start - (leadIn || 0);
    const lt = Math.max(0, tGlobal - effStart);
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    // V6 camera: push-in + lateral drift + hard-cut settle (1.05 -> 1.0)
    const prog = Math.min(1, Math.max(0, lt / shot.dur));
    const settle = lt < 0.18 ? 1 + 0.05 * Math.pow(1 - lt / 0.18, 2) : 1;
    const z = (1.0 + prog * 0.045) * settle;
    const drift = (Math.sin(lt * 0.33 + shot.start * 1.7) * 7 + Math.cos(lt * 0.21 + shot.start * 2.3) * 5) * prog;
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(z, z);
    ctx.translate(-W * 0.5, -H * 0.5);
    ctx.translate(drift, drift * 0.4);
    S[shot.id](ctx, lt, tGlobal);
    ctx.restore();
    // captions
    for (let i = 0; i < shot.captions.length; i++) {
      const cs = shot.capStarts[i] + (leadIn || 0);
      const p = (lt - cs) / shot.capEach;
      if (p > 0 && p <= 1.0) {
        CE.drawTornCaption(ctx, shot.captions[i], Math.min(1, p), shot.start * 10 + i);
      }
    }
    CE.applyStorybookFinish(ctx, tGlobal, !!shot.night);
    CE.drawWatermark(ctx);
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
      const fn = {
        cut: CE.transitionHardCut,
        tornV: CE.transitionTornV,
        blurMix: CE.transitionBlurMix,
        whip: CE.transitionWhip,
        push: CE.transitionPush,
      }[shot.trans.type] || CE.transitionTornV;
      fn(ctx, bufA, bufB, p);
      return;
    }

    renderShot(ctx, shot, t, prevLead);

    // hook tag + PART badge over the opening
    if (t < HOOK_DUR + 0.4) {
      CE.drawHookTag(ctx, HOOK, t / HOOK_DUR, { y: 100, tilt: -2.5 });
      CE.drawPartBadge(ctx, 1, Math.max(0, (t - 0.25) / HOOK_DUR));
    }
  }

  window.CrayonTimeline = {
    NAME: 'SABSE BADA FAIL? — Elon crayon story',
    DURATION,
    FPS,
    TOTAL_FRAMES: Math.round(DURATION * FPS),
    SHOTS,
    renderFrameAtTime,
  };
})();
