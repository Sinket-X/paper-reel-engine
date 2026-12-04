// Master 50.0s Timeline & Scene Transition Compositor (30 FPS -> 1,500 Frames)
(function () {
  const {
    W,
    H,
    applyPaperFinish,
    drawTornSubtitle,
    transitionPortalZoom,
    transition3DWallTurn,
    transitionSplitDoors,
    transitionTornWipe,
    transitionSmokeBurst,
  } = window.PaperEngine;
  const S = window.ElonScenes;

  const bufA = document.createElement('canvas');
  bufA.width = W;
  bufA.height = H;
  const ctxA = bufA.getContext('2d');

  const bufB = document.createElement('canvas');
  bufB.width = W;
  bufB.height = H;
  const ctxB = bufB.getContext('2d');

  // 14 Visual Shots across 0.0s -> 50.0s
  // Each shot transitions smoothly into the next shot over the final `trans.dur` seconds before `shot.end`
  const SHOTS = [
    {
      id: 'hook',
      start: 0.0,
      end: 2.65,
      fn: S.scene01_hook,
      zoomFrom: 1.0,
      zoomTo: 1.03,
      seam: false,
      trans: { type: 'portal', dur: 0.55, rect: { x: 430, y: 295, w: 205, h: 255 } },
    },
    {
      id: 'modern',
      start: 2.65,
      end: 6.25,
      fn: S.scene02_modern,
      zoomFrom: 1.0,
      zoomTo: 1.035,
      seam: false,
      trans: { type: 'split', dur: 0.50 },
    },
    {
      id: 'pretoria',
      start: 6.25,
      end: 10.25,
      fn: S.scene03_pretoria,
      zoomFrom: 1.0,
      zoomTo: 1.035,
      seam: true,
      trans: { type: 'wall3d', dur: 0.55 },
    },
    {
      id: 'blastar',
      start: 10.25,
      end: 16.05,
      fn: S.scene04_blastar,
      zoomFrom: 1.0,
      zoomTo: 1.02,
      seam: false,
      trans: { type: 'torn_right', dur: 0.50 },
    },
    {
      id: 'boiler',
      start: 16.05,
      end: 20.40,
      fn: S.scene05_boiler,
      zoomFrom: 1.0,
      zoomTo: 1.04,
      seam: false,
      trans: { type: 'wall3d', dur: 0.50 },
    },
    {
      id: 'zip2',
      start: 20.40,
      end: 24.85,
      fn: S.scene06_zip2,
      zoomFrom: 1.0,
      zoomTo: 1.035,
      seam: false,
      trans: { type: 'torn_up', dur: 0.48 },
    },
    {
      id: 'allin',
      start: 24.85,
      end: 28.95,
      fn: S.scene07_allin,
      zoomFrom: 1.02,
      zoomTo: 1.0,
      seam: false,
      trans: { type: 'smoke', dur: 0.72 },
    },
    {
      id: 'explosions',
      start: 28.95,
      end: 33.40,
      fn: S.scene08_explosions,
      zoomFrom: 1.0,
      zoomTo: 1.045,
      seam: false,
      trans: { type: 'wall3d', dur: 0.50 },
    },
    {
      id: 'crisis2008',
      start: 33.40,
      end: 37.65,
      fn: S.scene09_crisis2008,
      zoomFrom: 1.0,
      zoomTo: 1.04,
      seam: true,
      trans: { type: 'torn_up', dur: 0.46 },
    },
    {
      id: 'nasa',
      start: 37.65,
      end: 41.20,
      fn: S.scene10_nasa,
      zoomFrom: 1.02,
      zoomTo: 1.0,
      seam: false,
      trans: { type: 'split', dur: 0.46 },
    },
    {
      id: 'silhouette',
      start: 41.20,
      end: 43.90,
      fn: S.scene11_silhouette,
      zoomFrom: 1.0,
      zoomTo: 1.045,
      seam: false,
      trans: { type: 'wall3d', dur: 0.48 },
    },
    {
      id: 'yearWall',
      start: 43.90,
      end: 45.20,
      fn: S.scene12a_yearWall,
      zoomFrom: 1.0,
      zoomTo: 1.03,
      seam: true,
      trans: { type: 'wall3d', dur: 0.48 },
    },
    {
      id: 'childhoodWarm',
      start: 45.20,
      end: 46.70,
      fn: S.scene12b_childhoodWarm,
      zoomFrom: 1.0,
      zoomTo: 1.03,
      seam: true,
      trans: { type: 'torn_up', dur: 0.50 },
    },
    {
      id: 'finale',
      start: 46.70,
      end: 50.10,
      fn: S.scene13_finale,
      zoomFrom: 1.0,
      zoomTo: 1.035,
      seam: false,
      trans: null,
    },
  ];

  // 37 Punchy Hinglish Torn-Paper Subtitle Cards (Word-by-Word Crimson Highlight)
  const SUBTITLES = [
    [0.08, 1.25, 'SCHOOL MEIN ROZ'],
    [1.25, 2.38, 'PIT-TA THA'],
    [2.68, 3.85, 'AAJ ZAMEEN SE'],
    [3.85, 5.02, 'AASMAN TAK'],
    [5.02, 6.15, 'USI KA NAAM HAI'],
    [6.35, 7.60, 'LADKON NE SEEDHIYON SE'],
    [7.60, 8.85, 'NEECHE PHENK DIYA'],
    [8.85, 10.08, 'HASPATAAL POHANCH GAYA'],
    [10.35, 11.70, 'KOI DOST NAHI THA'],
    [11.70, 13.05, 'KITAABON MEIN CHHUPA'],
    [13.10, 14.50, '12 KI UMAR MEIN'],
    [14.50, 15.88, 'ROCKET GAME BECHA'],
    [16.15, 17.50, '17 MEIN GHAR CHHODA'],
    [17.50, 18.85, 'KHAALI JEB CANADA'],
    [18.85, 20.22, 'BOILER TAK SAAF KIYA'],
    [20.50, 21.85, 'REHNE KO GHAR NAHI'],
    [21.85, 23.25, 'FARSH PE SOYA'],
    [23.25, 24.68, 'RAAT BHAR CODE KIYA'],
    [24.92, 26.15, 'COMPANIYAN BECH KAR'],
    [26.15, 27.40, '$180 MILLION MILE'],
    [27.40, 28.68, 'SAB DAANV PE LAGAYA'],
    [29.02, 30.42, 'PEHLE TEEN ROCKET'],
    [30.42, 31.85, 'AASMAN MEIN FATE'],
    [31.85, 33.22, 'DUNIYA HANS RAHI THI'],
    [33.50, 34.80, 'TESLA AUR SPACEX'],
    [34.80, 36.15, 'DOOBNE WALI THI'],
    [36.15, 37.48, 'BAS AAKHRI ROCKET BACHA'],
    [37.72, 38.88, 'CHAUTHA ROCKET CHALA'],
    [38.88, 40.00, 'AUR NASA NE'],
    [40.00, 41.10, '$1.6 BILLION DIYE'],
    [41.25, 42.48, 'WAHI AKELA LADKA'],
    [42.48, 43.72, 'ITIHAS BADAL GAYA'],
    [44.00, 45.05, 'ELON MUSK'],
    [45.28, 46.48, 'JISNE BACHPAN MEIN'],
    [46.72, 47.82, 'NAKLI ROCKET BANAYA'],
    [47.82, 48.92, 'AAJ WAHI INSANIYAT KO'],
    [48.92, 49.98, 'MARS LE JAA RAHA'],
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
      } else if (tp === 'accordion') {
        // Series-2 paper-physics transitions
        window.PaperEngine.transitionAccordionFold(mainCtx, bufA, bufB, rawP);
      } else if (tp === 'pageturn') {
        window.PaperEngine.transitionPageTurn(mainCtx, bufA, bufB, rawP);
      } else if (tp === 'crumple') {
        window.PaperEngine.transitionCrumpleToss(mainCtx, bufA, bufB, rawP);
      } else if (tp === 'plane') {
        window.PaperEngine.transitionFoldToPlane(mainCtx, bufA, bufB, rawP);
      } else if (tp === 'shred') {
        window.PaperEngine.transitionShredFall(mainCtx, bufA, bufB, rawP);
      }
    } else {
      renderSingleShot(mainCtx, shot, t, prevLeadIn);
    }

    // Active Torn-Paper Subtitle Card
    for (let i = 0; i < SUBTITLES.length; i++) {
      const [s0, s1, phrase] = SUBTITLES[i];
      if (t >= s0 && t < s1) {
        const prog = (t - s0) / (s1 - s0);
        drawTornSubtitle(mainCtx, phrase, prog, i, 975);
        break;
      }
    }
  }

  window.ElonTimeline = {
    DURATION: 50.0,
    FPS: 30,
    TOTAL_FRAMES: 1500,
    renderFrameAtTime,
  };
})();
