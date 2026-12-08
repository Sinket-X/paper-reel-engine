// ============================================================================
// TIMELINE — "COLA KA BADSHAH?" Warren Buffett crayon storybook reel
(function () {
  const CE = window.CrayonEngine;
  const S = window.CrayonScenes;
  const { W, H } = CE;

  const wmParam = new URLSearchParams(window.location.search).get('wm');
  if (wmParam !== null) CE.setWatermark(wmParam);

  const SHOTS = [
    { id: 's01_coinRoom', dur: 3.0, trans: { type: 'cut', dur: 0.05 , night: true },
      captions: ['EK *LADKA* THA', '*PAISE* SE PYAAR'] },
    { id: 's02_counting', dur: 2.9, trans: { type: 'cut', dur: 0.05 },
      captions: ['GIINE THA *SIKKE*', 'YAAD THA *SAB*'] },
    { id: 's03_books', dur: 2.9, trans: { type: 'cut', dur: 0.05 },
      captions: ['*KITABON* KA DEEWANA', 'INVESTING KA *JADOO*'] },
    { id: 's04_firststock', dur: 2.9, trans: { type: 'cut', dur: 0.05 },
      captions: ['11 SAAL MEIN *PEHLA SHARE*', 'SAB BOLTE *PAGAL*'] },
    { id: 's05_paper', dur: 2.9, trans: { type: 'cut', dur: 0.05 },
      captions: ['SABERE *AKHBARE* BATTA', 'JUNOON *THA*'] },
    { id: 's06_office', dur: 2.9, trans: { type: 'cut', dur: 0.05 },
      captions: ['PEHLA *OFFICE* KHOLA', 'PAISA *PAISA* KARTA'] },
    { id: 's07_omaha', dur: 2.85, trans: { type: 'cut', dur: 0.05 },
      captions: ['OMAHA *GHAR* LAUTA', 'SIMPLE *JEETA*'] },
    { id: 's08_cola', dur: 2.9, trans: { type: 'cut', dur: 0.05 },
      captions: ['MILI *COLA* WALI COMPANY', 'DIL BOLA *LE LO*'] },
    { id: 's09_1988', dur: 2.95, trans: { type: 'cut', dur: 0.05 },
      captions: ['1988 MEIN *SAB* LAGAYA', '40 CRORE *SHARES*'] },
    { id: 's10_doubt', dur: 2.9, trans: { type: 'cut', dur: 0.05 },
      captions: ['LOG BOLTE *PAGAL* HAI', 'YE *KABHI* NAHI BECHA'] },
    { id: 's11_patience', dur: 2.9, trans: { type: 'cut', dur: 0.05 },
      captions: ['*SABR* KIYA SAALON', 'COLA *PIITA* RAHA'] },
    { id: 's12_growth', dur: 2.8, trans: { type: 'cut', dur: 0.05 },
      captions: ['DAULAT *CHHA* GAYA', 'HISAAB *GAYAB*'] },
    { id: 's13_simple', dur: 2.85, trans: { type: 'cut', dur: 0.05 },
      captions: ['PHIR BHI *SIMPLE* RAHA', 'BURGER AUR *COLA*'] },
    { id: 's14_giving', dur: 2.85, trans: { type: 'cut', dur: 0.05 },
      captions: ['DAULAT *BANT* DIYA', 'DUNIYA KO *WAAPIS*'] },
    { id: 's15_crowd', dur: 4.4, trans: null,
      captions: ['AAJ WOHI *LADKA*', 'COLA KA *BADSHAH* HAI', '*SABR* HI ASLI SONA', 'AAP BHI *RAKHNA*'] },
  ];

  const HOOK = 'COLA KA BADSHAH?';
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

    if (t < HOOK_DUR + 0.4) {
      CE.drawHookTag(ctx, HOOK, t / HOOK_DUR, { y: 100, tilt: -2.5 });
      CE.drawPartBadge(ctx, 1, Math.max(0, (t - 0.25) / HOOK_DUR));
    }
  }

  window.CrayonTimeline = {
    NAME: 'COLA KA BADSHAH? — Warren Buffett crayon story',
    DURATION,
    FPS,
    TOTAL_FRAMES: Math.round(DURATION * FPS),
    SHOTS,
    renderFrameAtTime,
  };
})();
