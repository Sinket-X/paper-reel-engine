// ============================================================================
// V9 WATERCOLOR STORYBOOK — STYLE CALIBRATION DEMO SCENES
// Proves every element of the V9 engine:
//   1. 4-Plane DOF Schoolyard + Hook Stack + Curly-Perm Adult Hero
//   2. Running Kids Choreography + Floating Cream & Yellow Callouts
//   3. Japanese Neighborhood Street + Perched Wire Birds + Neighbors
//   4. Hand-Drawn Exterior School Bus (rolling + curtains + decals)
//   5. Cutaway Bus Interior (kids on plush seats + driver turning wheel)
//   6. Golden-Hour Street Rescue (carrying sleeping child + backlit sun)
//   7. Walnut Wood Poster Room (center rip-open + twin posters + sweat drop)
//   8. Golden Sunset Group Finale (joyful laughing kids + glowing backlight)
// ============================================================================
(function () {
  const CE = window.CrayonEngine;
  const {
    W, H,
    schoolyardDiorama, japaneseStreetDiorama, storyBus, walnutPosterRoom,
    drawStoryChar, drawCalloutTag,
  } = CE;

  // Cast definitions (100% procedural via drawStoryChar)
  const PRINCIPAL = {
    bodyType: 'adult',
    headShape: 'rect',
    hairstyle: 'perm',
    hair: '#4A382B',
    skin: '#F2BC8B',
    top: 'blazer',
    topColor: '#F8DF3C',
    innerColor: '#3E4868',
    plaid: true,
    plaidColor: 'rgba(196, 134, 18, 0.50)',
    pantsColor: '#765636',
    shoeColor: '#4E3929',
    glasses: 'tintedRect',
    eyeStyle: 'squint',
    thickBrows: true,
    stubble: true,
    cheekLines: true,
    pocketTag: true,
  };

  const SHIN = {
    bodyType: 'kid', headShape: 'bean', hairstyle: 'crop', hair: '#2A201B',
    skin: '#F9DFC4', topColor: '#E8423C', pantsColor: '#F5DC4E', shoeColor: '#F2D64A',
    eyeStyle: 'anime', blush: true,
  };
  const KAZAMA = {
    bodyType: 'kid', headShape: 'round', hairstyle: 'swoop', hair: '#4576B8',
    skin: '#FAE4CC', topColor: '#62B8E2', pantsColor: '#E8964A', shoeColor: '#FAF5EC',
    eyeStyle: 'anime', collar: true, blush: true,
  };
  const MASAO = {
    bodyType: 'kid', headShape: 'round', hairstyle: 'buzz', hair: '#9AA8AC',
    skin: '#F9E3CA', topColor: '#56A868', pantsColor: '#4A82B8', shoeColor: '#9AC0C8',
    eyeStyle: 'dot', blush: true,
  };
  const NENE = {
    bodyType: 'kid', headShape: 'round', hairstyle: 'pigtails', hair: '#C86842',
    skin: '#FAE4CE', topColor: '#F2B8C6', pantsColor: '#D67084', shoeColor: '#E28496',
    eyeStyle: 'anime', collar: true, blush: true,
  };
  const BO = {
    bodyType: 'kid', headShape: 'oval', hairstyle: 'crop', hair: '#7A5A3E',
    skin: '#FAE3C8', topColor: '#F5E05C', pantsColor: '#54A498', shoeColor: '#FAF5EC',
    eyeStyle: 'dot', blush: true,
  };
  const GRANDPA = {
    bodyType: 'adult', headShape: 'rect', hairstyle: 'baldElder', hair: '#7E7670',
    skin: '#F6D6B4', top: 'vest', topColor: '#7A9A62', innerColor: '#FAF4E8',
    sleeveColor: '#FAF4E8', pantsColor: '#5E5860', shoeColor: '#4A3E36',
    glasses: 'round', eyeStyle: 'anime', mustache: true,
  };
  const HOUSEWIFE = {
    bodyType: 'adult', headShape: 'round', hairstyle: 'housewifeBun', hair: '#563D2E',
    skin: '#FAE0C4', top: 'apron', topColor: '#EA9AB0', apronColor: '#F6E89A',
    pantsColor: '#6C7AA4', shoeColor: '#C86452', eyeStyle: 'anime', blush: true,
  };

  window.StoryScenes = {
    // 1. Opening Hook: Schoolyard 4-Plane DOF + Pull-out on Principal
    s01_hook(ctx, lt, t) {
      schoolyardDiorama(ctx, {
        mood: 'day',
        pan: -lt * 10,
        onAction: (c) => {
          drawStoryChar(c, { ...PRINCIPAL, x: W * 0.5, y: 926, scale: 1.06, seed: 1 }, { mood: 'frown' }, t);
        },
      }, t);
    },

    // 2. Kids scared & running away + floating cream & yellow callout tags
    s02_scaredKids(ctx, lt, t) {
      schoolyardDiorama(ctx, {
        mood: 'day',
        pan: -lt * 12,
        onAction: (c) => {
          const runX = lt * 38;
          drawStoryChar(c, { ...MASAO, x: 118 - runX, y: 904, scale: 0.90, seed: 2 }, { mood: 'worried', walk: true, flipX: true }, t);
          drawStoryChar(c, { ...BO, x: 204 - runX, y: 902, scale: 0.92, seed: 3 }, { mood: 'worried', walk: true, flipX: true }, t);
          drawStoryChar(c, { ...NENE, x: 282 - runX, y: 904, scale: 0.88, seed: 4 }, { mood: 'worried', walk: true, flipX: true }, t);
          drawStoryChar(c, { ...KAZAMA, x: 356 - runX, y: 906, scale: 0.92, seed: 5 }, { mood: 'shock', walk: true, flipX: true }, t);
          drawStoryChar(c, { ...PRINCIPAL, x: 562, y: 912, scale: 0.98, seed: 6 }, { mood: 'frown' }, t);
        },
      }, t);
      drawCalloutTag(ctx, 'PRINCIPAL TAKAKURA', Math.min(1, lt / 0.4), { style: 'cream', x: W * 0.5, y: 158, tilt: -1.5 });
      if (lt > 1.1) {
        drawCalloutTag(ctx, 'GANGSTER?', Math.min(1, (lt - 1.1) / 0.35), { style: 'yellow', x: 572, y: 405, tilt: 3.2, fontSize: 30, h: 52 });
      }
    },

    // 3. Japanese Neighborhood Street + Neighbors backing away
    s03_neighborhood(ctx, lt, t) {
      japaneseStreetDiorama(ctx, { mood: 'day', roadY: 760, pan: -lt * 10 }, t);
      const back = Math.min(26, lt * 12);
      drawStoryChar(ctx, { ...GRANDPA, x: 185 - back, y: 816, scale: 0.96, seed: 7 }, { mood: 'worried', walk: lt < 2.2 }, t);
      drawStoryChar(ctx, { ...HOUSEWIFE, x: 305 - back, y: 816, scale: 0.94, seed: 8 }, { mood: 'worried', armR: 112, elbowR: -18 }, t);
      drawStoryChar(ctx, { ...PRINCIPAL, x: 572, y: 818, scale: 0.96, seed: 9 }, { mood: 'frown' }, t);
    },

    // 4. Exterior Futaba Bus rolling along peach-morning schoolyard
    s04_busExterior(ctx, lt, t) {
      schoolyardDiorama(ctx, {
        mood: 'peach',
        sun: { x: 610, y: 315, r: 62 },
        pan: -lt * 34,
        onAction: (c) => {
          storyBus(c, { x: W * 0.5 + Math.sin(lt * 1.4) * 14, y: 862, scale: 1.04, label: 'FUTABA', signText: 'ふたば', moving: true }, t);
        },
      }, t);
    },

    // 5. Cutaway Bus Interior: Kids sitting on blue seats + Principal driving!
    s05_busCutaway(ctx, lt, t) {
      japaneseStreetDiorama(ctx, { mood: 'day', roadY: 758, pan: -lt * 70, vendingMachine: false }, t);
      storyBus(ctx, {
        x: W * 0.5,
        y: 806,
        scale: 1.12,
        cutaway: true,
        moving: true,
        onInterior: (c) => {
          drawStoryChar(c, { ...NENE, x: -192, y: -18, scale: 0.68, seed: 10 }, { mood: 'happy', sit: true, noShadow: true }, t);
          drawStoryChar(c, { ...MASAO, x: -84, y: -18, scale: 0.68, seed: 11 }, { mood: 'smile', sit: true, noShadow: true }, t);
          drawStoryChar(c, { ...PRINCIPAL, hat: 'driverCap', x: 146, y: 20, scale: 0.60, seed: 12 }, { mood: 'neutral', sit: true, drive: true, noShadow: true }, t);
        },
      }, t);
    },

    // 6. Golden-Hour Sunset Street: Principal gently carrying sleeping child!
    s06_gentleHeart(ctx, lt, t) {
      japaneseStreetDiorama(ctx, { mood: 'golden', sun: { x: 185, y: 215, r: 78 }, roadY: 764, pan: -lt * 6 }, t);
      storyBus(ctx, { x: 85, y: 822, scale: 0.88, label: 'FUTABA', moving: false }, t);
      drawStoryChar(ctx, { ...PRINCIPAL, x: 422, y: 892, scale: 1.02, seed: 13 }, { mood: 'warmSmile', carryChild: true }, t);
    },

    // 7. Walnut Wood Poster Room (revealed via Center Paper Rip-Open!)
    s07_posterRoom(ctx, lt, t) {
      walnutPosterRoom(ctx, { floorY: 760 }, t);
      drawStoryChar(ctx, { ...PRINCIPAL, x: W * 0.5, y: 808, scale: 0.96, seed: 14 }, {
        mood: lt > 1.2 ? 'warmSmile' : 'frown',
        handOnHip: true,
        fx: lt > 1.0 ? 'sweat' : null,
      }, t);
      drawCalloutTag(ctx, 'NAAM BHI FILMI!', Math.min(1, lt / 0.45), { style: 'yellow', x: W * 0.5, y: 92, tilt: -2.0, fontSize: 32, h: 54 });
    },

    // 8. Golden Sunset Group Finale: All kids laughing & cheering with smiling Principal!
    s08_sunsetFinale(ctx, lt, t) {
      schoolyardDiorama(ctx, {
        mood: 'golden',
        sun: { x: W * 0.5, y: 192, r: 92 },
        pan: -lt * 6,
        onAction: (c) => {
          storyBus(c, { x: 585, y: 836, scale: 0.62, label: 'FUTABA', moving: false }, t);
          drawStoryChar(c, { ...PRINCIPAL, x: W * 0.5, y: 896, scale: 1.04, seed: 15 }, { mood: lt > 1.0 ? 'laugh' : 'warmSmile' }, t);
          drawStoryChar(c, { ...KAZAMA, x: 188, y: 916, scale: 0.94, seed: 16 }, { mood: 'laugh', cheer: true }, t);
          drawStoryChar(c, { ...MASAO, x: 288, y: 918, scale: 0.92, seed: 17 }, { mood: 'laugh', cheer: true }, t);
          drawStoryChar(c, { ...NENE, x: 432, y: 916, scale: 0.92, seed: 18 }, { mood: 'laugh', cheer: true }, t);
          drawStoryChar(c, { ...BO, x: 528, y: 916, scale: 0.95, seed: 19 }, { mood: 'laugh', cheer: true }, t);
        },
      }, t);
    },
  };
})();
