// ============================================================================
// V9 WATERCOLOR STORYBOOK SCENES TEMPLATE
// Follow the 4-Plane DOF Diorama Recipe on EVERY scene:
//   Plane 1: Far Background (blurred 5px via drawDOFLayer / schoolyardDiorama)
//   Plane 2: Mid-Background (softly blurred 1.8–2.4px trees, picket fence, houses)
//   Plane 3: Action Plane (RAZOR SHARP drawStoryChar puppets + props + contact shadows)
//   Plane 4: Foreground Framing (wooden curb, toys, chalk, flowered hedge / road)
// ============================================================================
(function () {
  const CE = window.CrayonEngine;
  const {
    W, H,
    schoolyardDiorama, japaneseStreetDiorama, storyBus, walnutPosterRoom,
    drawStoryChar, drawCalloutTag,
  } = CE;

  // Define your cast once so proportions & palette stay 100% consistent across shots
  const HERO = {
    bodyType: 'adult',
    headShape: 'rect',
    hairstyle: 'perm',
    hair: '#48372A',
    skin: '#F3BE8E',
    top: 'blazer',
    topColor: '#F7DA3B',
    innerColor: '#3C4766',
    plaid: true,
    plaidColor: 'rgba(196, 134, 18, 0.48)',
    pantsColor: '#735334',
    shoeColor: '#4E3929',
    glasses: 'tintedRect',
    eyeStyle: 'squint',
    thickBrows: true,
    stubble: true,
    cheekLines: true,
    pocketTag: true,
  };

  const KID = {
    bodyType: 'kid',
    headShape: 'bean',
    hairstyle: 'crop',
    hair: '#2A211C',
    skin: '#F9DFC2',
    topColor: '#E5443C',
    pantsColor: '#F5DA4A',
    shoeColor: '#F0D54A',
    eyeStyle: 'anime',
    blush: true,
  };

  window.StoryScenes = {
    s01_intro(ctx, lt, t) {
      schoolyardDiorama(ctx, {
        mood: 'day',
        pan: -lt * 10,
        onAction: (c) => {
          drawStoryChar(c, { ...HERO, x: W * 0.5, y: 922, scale: 1.05, seed: 1 }, { mood: 'frown' }, t);
        },
      }, t);
    },

    s02_street(ctx, lt, t) {
      japaneseStreetDiorama(ctx, { mood: 'golden', sun: { x: 210, y: 245, r: 80 }, pan: -lt * 14 }, t);
      storyBus(ctx, { x: 165, y: 816, scale: 0.92, label: 'SCHOOL', moving: false }, t);
      drawStoryChar(ctx, { ...HERO, x: 425, y: 888, scale: 0.96, seed: 2 }, { mood: 'warmSmile', carryChild: true }, t);
      drawCalloutTag(ctx, 'REAL HERO?', Math.min(1, lt / 0.5), { style: 'yellow', x: 540, y: 240, tilt: 2.5 });
    },

    s03_finale(ctx, lt, t) {
      schoolyardDiorama(ctx, {
        mood: 'golden',
        sun: { x: W * 0.5, y: 185, r: 88 },
        onAction: (c) => {
          storyBus(c, { x: 560, y: 840, scale: 0.62, moving: false }, t);
          drawStoryChar(c, { ...HERO, x: W * 0.5, y: 905, scale: 1.0, seed: 3 }, { mood: 'laugh', cheer: false }, t);
          drawStoryChar(c, { ...KID, x: 240, y: 912, scale: 0.94, seed: 4 }, { mood: 'laugh', cheer: true }, t);
        },
      }, t);
    },
  };
})();
