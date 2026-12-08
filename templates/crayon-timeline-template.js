// ============================================================================
// V9 WATERCOLOR STORYBOOK TIMELINE TEMPLATE
// Features:
//   - Opening 3-piece Hook Stack (dark eyebrow + yellow torn banner + red PART seal)
//   - Torn-paper vertical wipes (tornWipeL / tornWipeR) & dramatic center rip-open (tornSplit)
//   - 300gsm Cold-Press Watercolor Paper finish + mood lighting (day/golden/sunset/warmInterior/night)
//   - Snug 4-edge jagged torn-white subtitles with *scarlet* keywords
//   - User-configurable watermark (default: @Sinket-X, override via --watermark="@You")
// ============================================================================
(function () {
  const CE = window.CrayonEngine;
  const S = window.StoryScenes;
  const { W, H } = CE;

  const wmParam = new URLSearchParams(window.location.search).get('wm');
  if (wmParam !== null) CE.setWatermark(wmParam);

  const HOOK = {
    eyebrow: 'TOPIC KA SACH',
    title: 'VILLAIN YA HERO?',
    part: 1,
    dur: 2.8,
  };

  const SHOTS = [
    {
      id: 's01_intro', dur: 4.0, mood: 'day', zoomFrom: 1.12, zoomTo: 1.0,
      trans: { type: 'tornWipeL', dur: 0.45 },
      captions: ['SABSE *KHATARNAK* CHEHRA', 'PAR SACH *ULTA* THA'],
    },
    {
      id: 's02_street', dur: 4.0, mood: 'golden', sunGlow: { x: 210, y: 245, r: 420, alpha: 0.32 },
      zoomFrom: 1.0, zoomTo: 1.05,
      trans: { type: 'tornSplit', dur: 0.55 },
      captions: ['JO CHEHRA *DARATA* THA', 'USKE PEECHE *NARAM* DIL THA'],
    },
    {
      id: 's03_finale', dur: 4.5, mood: 'golden', sunGlow: { x: W * 0.5, y: 185, r: 460, alpha: 0.36 },
      zoomFrom: 1.0, zoomTo: 1.06,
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

    // Cold-press 300gsm watercolor paper emboss + mood lighting + outer frame shadow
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

    // Opening 3-piece hook stack
    if (HOOK && t < HOOK.dur) {
      CE.drawHookStack(ctx, HOOK, t / HOOK.dur);
    }

    // Watermark directly above subtitle strip (default @Sinket-X)
    CE.drawWatermark(ctx);

    // Active torn-paper subtitle strip (zero overlap across transitions)
    const lt = Math.max(0, t - shot.start);
    const capIdx = Math.min(shot.captions.length - 1, Math.floor(lt / shot.capEach));
    const capProg = (lt - capIdx * shot.capEach) / shot.capEach;
    if (capProg >= 0 && capProg <= 1.0) {
      CE.drawTornCaption(ctx, shot.captions[capIdx], capProg, idx * 20 + capIdx);
    }
  }

  window.StoryTimeline = {
    DURATION,
    FPS,
    TOTAL_FRAMES: Math.round(DURATION * FPS),
    SHOTS,
    renderFrameAtTime,
  };
})();
