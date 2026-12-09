// ============================================================================
// Paper-Reel Engine V14 — Combined Hybrid Master Showcase ("Ek Maa Ke Gale Mein Ghanti")
// Uses ONLY the 9+ rated R&D winners fused into V14 Combined Hybrid Master (9.9/10):
//   - CE.hybridQuadruped & CE.hybridHuman (2.5D Live2D Head Parallax + Seamless 2-Bone IK
//     + Tapered 8fps Boil Ink + Secondary Lag + Klaus Volumetric Rim/Key Lighting + Pixar-2D Eyes)
//   - Per-scene lighting sync ('night' moonlight rim + lantern bounce, 'day' morning sun)
//   - Animated glistening tears on emotional beats & genuine joyful D-grin on happy beats!
// ============================================================================
(function () {
  const CE = window.CrayonEngine;
  const W = CE.W;
  const H = CE.H;

  // Subtle Klaus atmospheric directional light-wash unifying character rim with scene key light
  function drawKlausSceneKeyWash(ctx, lighting) {
    const pal = CE.getHybridLightPalette(lighting);
    const lx = pal.keyDirX < 0 ? 84 : W - 84;
    const ly = lighting === 'night' ? 360 : 210;
    const g = ctx.createRadialGradient(lx, ly, 24, lx, ly, 560);
    g.addColorStop(0, pal.keyColor);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save();
    ctx.globalAlpha = pal.keyAlpha * 0.42;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // Scene 1: Midnight Hook — Mother Goat pushes her baby kid away with tears in her eyes!
  function s01_hookPush(ctx, lt, prog) {
    CE.storyVillageBackdrop(ctx, {
      timeOfDay: 'night',
      hut: false,
      gate: true,
      gateOpen: true,
      drum: false,
      bench: false,
      lantern: true,
      lanternX: 112,
    }, lt);

    const pushEase = CE.easeInOutCubic(Math.min(1, prog * 1.4));
    const kidX = 468 + pushEase * 84;
    const kidPose = prog > 0.35 ? 'walk' : 'stand';

    // Mother Goat lunging forward in seamless 2-bone IK push stance + moonlight rim + shimmering tears!
    CE.hybridQuadruped(ctx, {
      species: 'goat',
      x: 232 + Math.sin(Math.min(1, prog * 2.5) * Math.PI) * 18,
      y: 808,
      scale: 1.06,
      dir: 1,
      pose: prog < 0.44 ? 'push' : 'stand',
      emotion: 'sad',
      lighting: 'night',
      tears: true,
      lookX: 0.48,
      lookY: 0.12,
      seed: 11,
    }, lt);

    // Startled Baby Kid pushed toward the open moonlit gate
    CE.hybridQuadruped(ctx, {
      species: 'kid',
      x: kidX,
      y: 818,
      scale: 0.72,
      dir: 1,
      pose: kidPose,
      emotion: 'gasp',
      lighting: 'night',
      lookX: -0.35,
      lookY: 0,
      seed: 22,
    }, lt);

    if (kidPose === 'walk') {
      CE.storyMacroProp(ctx, 'dustPuffs', { x: kidX - 40, y: 816, dir: 1 }, lt);
    }
    drawKlausSceneKeyWash(ctx, 'night');

    // Opening PART 1 serrated crimson seal + tilted yellow hook banner
    CE.drawStoryBanner(ctx, 'US RAAT MAA NE DHAKKA DIYA', { y: 186, part: '1', tilt: -0.022 }, lt);
  }

  // Scene 2: Morning Courtyard — Butcher Kasai ties Mother Goat with braided rope
  function s02_morningKasai(ctx, lt, prog) {
    CE.storyVillageBackdrop(ctx, {
      timeOfDay: 'day',
      hut: true,
      gate: true,
      drum: true,
      drumX: 306,
      bench: true,
      benchX: 74,
    }, lt);

    // Braided jute rope from Mother Goat neck to wooden stake on right
    CE.storyMacroProp(ctx, 'braidedRope', { x1: 422, y1: 726, x2: 644, y2: 816, sag: 16, fray: 0 }, lt);

    // Stern Kasai standing left in V14 Hybrid checkered gamcha, lungi, headband & mustache
    CE.hybridHuman(ctx, {
      x: 230,
      y: 810,
      scale: 1.04,
      pose: 'stand',
      emotion: 'stern',
      lighting: 'day',
      skin: '#8F5E38',
      tunicColor: '#C8C3BC',
      sashColor: '#CC3A2E',
      lungiColor: '#B4302C',
      lungiPattern: true,
      mustache: true,
      earrings: true,
      headband: true,
      lookX: 0.35,
      seed: 3,
    }, lt);

    // Tearful worried Mother Goat tethered on right
    CE.hybridQuadruped(ctx, {
      species: 'goat',
      x: 486,
      y: 812,
      scale: 1.04,
      dir: -1,
      pose: 'stand',
      emotion: 'sad',
      lighting: 'day',
      tears: true,
      lookX: -0.28,
      lookY: 0.14,
      seed: 12,
    }, lt);

    drawKlausSceneKeyWash(ctx, 'day');
  }

  // Scene 3: Heartwarming Morning — Baby Kid bounces beside Mother + Macro Golden Bell!
  function s03_kidBell(ctx, lt, prog) {
    CE.storyVillageBackdrop(ctx, {
      timeOfDay: 'day',
      hut: false,
      gate: true,
      drum: true,
      drumX: 164,
      bench: true,
      benchX: 28,
    }, lt);

    // Mother Goat nuzzling tenderly down at her joyful baby
    CE.hybridQuadruped(ctx, {
      species: 'goat',
      x: 544,
      y: 818,
      scale: 1.12,
      dir: -1,
      pose: 'nuzzle',
      emotion: 'tender',
      lighting: 'day',
      lookX: -0.46,
      lookY: 0.34,
      seed: 13,
    }, lt);

    // Joyful baby kid hopping with warm D-grin smile & ringing golden bell collar!
    const hop = Math.abs(Math.sin(lt * 4.8)) * -22;
    CE.hybridQuadruped(ctx, {
      species: 'kid',
      x: 222,
      y: 822 + hop,
      scale: 0.86,
      dir: 1,
      pose: hop < -6 ? 'walk' : 'stand',
      emotion: 'joy',
      lighting: 'day',
      collar: true,
      bell: true,
      bellRing: true,
      lookX: 0.12,
      lookY: -0.15,
      seed: 23,
    }, lt);

    // Macro Hero Floating Golden Bell with animated sound waves & sparkles!
    const bellPop = CE.easeInOutCubic(Math.min(1, lt * 2.2));
    CE.storyMacroProp(ctx, 'goldenBell', {
      x: 222,
      y: 392 + Math.sin(lt * 2.4) * 8,
      scale: 0.96 * bellPop,
      ring: true,
    }, lt);

    drawKlausSceneKeyWash(ctx, 'day');
  }

  // Scene 4: Midnight Courtyard — Kasai snoring cross-legged, Baby Kid curled asleep, Mother awake
  function s04_nightSleep(ctx, lt, prog) {
    CE.storyVillageBackdrop(ctx, {
      timeOfDay: 'night',
      hut: true,
      hutWindowGlow: true,
      gate: true,
      drum: true,
      drumX: 378,
      bench: false,
    }, lt);

    // Tether rope behind mother
    CE.storyMacroProp(ctx, 'braidedRope', { x1: 562, y1: 726, x2: 702, y2: 814, sag: 12 }, lt);

    // Sleeping Kasai sitting cross-legged on left under cool moonlight rim
    CE.hybridHuman(ctx, {
      x: 162,
      y: 812,
      scale: 1.04,
      pose: 'sleepCrossLegged',
      emotion: 'sleep',
      lighting: 'night',
      skin: '#8F5E38',
      tunicColor: '#C8C3BC',
      sashColor: '#CC3A2E',
      lungiColor: '#B4302C',
      lungiPattern: true,
      mustache: true,
      earrings: true,
      headband: true,
      seed: 4,
    }, lt);

    // Floating Z z Z above Kasai
    CE.storyMacroProp(ctx, 'sleepZzz', { x: 244, y: 494 }, lt);

    // Curled-up sleeping Baby Kid in center with Klaus moonlight rim
    CE.hybridQuadruped(ctx, {
      species: 'kid',
      x: 382,
      y: 812,
      scale: 0.78,
      dir: 1,
      pose: 'sleepCurl',
      emotion: 'sleep',
      lighting: 'night',
      seed: 24,
    }, lt);

    // Mother Goat standing wide-eyed, teary & determined on right
    CE.hybridQuadruped(ctx, {
      species: 'goat',
      x: 566,
      y: 810,
      scale: 1.02,
      dir: -1,
      pose: 'stand',
      emotion: 'worried',
      lighting: 'night',
      tears: true,
      lookX: -0.5,
      lookY: 0.08,
      seed: 14,
    }, lt);

    drawKlausSceneKeyWash(ctx, 'night');
  }

  // Scene 5: Chewing & Snapping the Braided Rope!
  function s05_chewSnap(ctx, lt, prog) {
    CE.storyVillageBackdrop(ctx, {
      timeOfDay: 'night',
      hut: false,
      gate: true,
      gateX: 318,
      drum: true,
      drumX: 148,
      bench: false,
    }, lt);

    const snapped = prog > 0.72;
    const fray = Math.min(1, prog * 1.45);

    // Mother Goat leaning down chewing fiercely -> snaps rope & gasps in relief!
    CE.hybridQuadruped(ctx, {
      species: 'goat',
      x: 394,
      y: 806,
      scale: 1.12,
      dir: -1,
      pose: snapped ? 'stand' : 'chew',
      emotion: snapped ? 'gasp' : 'fierce',
      lighting: 'night',
      lookX: 0,
      lookY: snapped ? -0.1 : 0.35,
      seed: 15,
    }, lt);

    // Thick macro braided jute rope being frayed & snapped!
    const tug = snapped ? 0 : Math.sin(lt * 16) * 5;
    CE.storyMacroProp(ctx, 'braidedRope', {
      x1: 186,
      y1: 718 + tug,
      x2: 568,
      y2: 794 - tug * 0.4,
      sag: snapped ? 28 : 10,
      fray,
      snapped,
    }, lt);

    if (snapped) {
      CE.storyMacroProp(ctx, 'impactBurst', { x: 314, y: 584, r: 78, rays: 6 }, lt);
    }
    drawKlausSceneKeyWash(ctx, 'night');
  }

  // Scene 6: Removing the Bell & Whispering "Bhaag!" to Baby Kid
  function s06_bellWhisper(ctx, lt, prog) {
    CE.storyVillageBackdrop(ctx, {
      timeOfDay: 'night',
      hut: false,
      gate: true,
      gateOpen: true,
      drum: false,
      bench: false,
    }, lt);

    const whisperBeat = prog > 0.55;

    // Mother Goat tenderly removing bell, then whispering urgently with tears in eyes
    CE.hybridQuadruped(ctx, {
      species: 'goat',
      x: 226,
      y: 814,
      scale: 1.12,
      dir: 1,
      pose: whisperBeat ? 'nuzzle' : 'stand',
      emotion: whisperBeat ? 'fierce' : 'sad',
      lighting: 'night',
      tears: true,
      lookX: 0.45,
      lookY: 0.25,
      seed: 16,
    }, lt);

    // Baby Kid listening wide-eyed
    CE.hybridQuadruped(ctx, {
      species: 'kid',
      x: 514,
      y: 822,
      scale: 0.78,
      dir: -1,
      pose: 'stand',
      emotion: whisperBeat ? 'gasp' : 'worried',
      lighting: 'night',
      lookX: -0.35,
      lookY: -0.15,
      seed: 26,
    }, lt);

    if (!whisperBeat) {
      const liftY = 560 - prog * 170;
      CE.storyMacroProp(ctx, 'goldenBell', { x: 376, y: liftY, scale: 0.78, ring: false }, lt);
    } else {
      CE.storyMacroProp(ctx, 'impactBurst', { x: 472, y: 696, r: 52, rays: 5 }, lt);
    }
    drawKlausSceneKeyWash(ctx, 'night');
  }

  // Scene 7: Baby Kid Galloping Silently into the Moonlit Firefly Forest! (Seamless 2-Bone IK Gallop!)
  function s07_kidForestRun(ctx, lt, prog) {
    const panX = prog * 340;
    CE.storyForestBackdrop(ctx, { panX }, lt);

    const kidX = 160 + prog * 420;
    CE.hybridQuadruped(ctx, {
      species: 'kid',
      x: kidX,
      y: 810,
      scale: 0.84,
      dir: 1,
      pose: 'gallop',
      emotion: 'gasp',
      lighting: 'night',
      lookX: 0.35,
      lookY: 0.05,
      seed: 27,
    }, lt);

    CE.storyMacroProp(ctx, 'dustPuffs', { x: kidX - 66, y: 806, dir: 1 }, lt);
    drawKlausSceneKeyWash(ctx, 'night');
  }

  // Scene 8: Mother Goat Wears the Bell & Gallops the Opposite Way Past the Streetlamp!
  function s08_motherDecoyRun(ctx, lt, prog) {
    const panX = 120 - prog * 260;
    CE.storyVillageBackdrop(ctx, {
      timeOfDay: 'night',
      panX,
      hut: false,
      gate: false,
      drum: false,
      bench: false,
      lantern: true,
      lanternX: 356,
    }, lt);

    const maaX = 560 - prog * 240;
    CE.hybridQuadruped(ctx, {
      species: 'goat',
      x: maaX,
      y: 806,
      scale: 1.08,
      dir: -1,
      pose: 'gallop',
      emotion: 'fierce',
      lighting: 'night',
      collar: true,
      bell: true,
      bellRing: true,
      lookX: -0.35,
      lookY: 0.05,
      seed: 18,
    }, lt);

    CE.storyMacroProp(ctx, 'dustPuffs', { x: maaX + 86, y: 804, dir: -1 }, lt);
    drawKlausSceneKeyWash(ctx, 'night');
  }

  // Scene 9: Climax Cliffhanger — Kasai Springs Up Furiously! ("KYA MAA BACH PAYGI? PART 2")
  function s09_kasaiAwake(ctx, lt, prog) {
    CE.storyVillageBackdrop(ctx, {
      timeOfDay: 'night',
      hut: false,
      gate: true,
      gateX: 368,
      drum: true,
      drumX: 222,
      bench: true,
      benchX: 20,
    }, lt);

    // Furious Kasai in wide seamless 2-bone IK power stance, shaking with rage under moonlight rim!
    const shake = prog > 0.2 ? Math.sin(lt * 26) * 3 : 0;
    CE.hybridHuman(ctx, {
      x: 504 + shake,
      y: 814,
      scale: 1.12,
      pose: 'angryStance',
      emotion: 'angry',
      lighting: 'night',
      skin: '#8F5E38',
      tunicColor: '#C8C3BC',
      sashColor: '#CC3A2E',
      lungiColor: '#B4302C',
      lungiPattern: true,
      mustache: true,
      earrings: true,
      headband: true,
      lookX: -0.35,
      seed: 9,
    }, lt);

    drawKlausSceneKeyWash(ctx, 'night');

    // Closing yellow cliffhanger hook banner!
    CE.drawStoryBanner(ctx, 'KYA MAA BACH PAYGI? PART 2', { y: 184, tilt: -0.015 }, lt);
  }

  window.StoryScenes = {
    s01_hookPush,
    s02_morningKasai,
    s03_kidBell,
    s04_nightSleep,
    s05_chewSnap,
    s06_bellWhisper,
    s07_kidForestRun,
    s08_motherDecoyRun,
    s09_kasaiAwake,
  };
})();
