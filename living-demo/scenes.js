// ============================================================================
// V10 LIVING CHARACTER & EMOTION ACTING DEMO ("SORRY? — COCKROACH WALA GHAR")
// Demonstrates how ANY AI agent builds BESPOKE, ALIVE, EMOTIONAL characters
// using V10 livingRig + softCutout + emotionTrack + drawExpressiveEyes/Mouth +
// drawComicFX + blurred 4-plane interior dioramas!
// ============================================================================
(function () {
  const CE = window.CrayonEngine;
  const {
    W, H, rr, ell,
    emotionTrack, softCutout, livingRig, drawExpressiveEyes, drawExpressiveMouth, drawComicFX,
    workshopDiorama, cozyLivingRoomDiorama, midnightBedroomDiorama, retroKitchenDiorama,
    foregroundBokehProp, ironCage, medicineProps, storybookSky,
  } = CE;
  const rad = (d) => (d * Math.PI) / 180;

  // Helper: white cartoon mitten glove with subtle finger crease ticks
  function drawMitten(c, hx, hy, side, ang = 0, sc = 1) {
    c.save();
    c.translate(hx, hy);
    c.rotate(ang);
    c.scale(sc, sc);
    // Wrist cuff
    softCutout(c, (p) => rr(p, -10, -14, 20, 12, 5), '#F2EEE6', { outlineW: 1.2, outlineColor: '#8A847A', rim: false });
    // Rounded mitten palm + thumb bump
    softCutout(c, (p) => {
      p.ellipse(0, 4, 22, 17, side * 0.18, 0, Math.PI * 2);
    }, '#FAF8F2', { shadow: true, shadowBlur: 5, outlineW: 1.4, outlineColor: '#7A746C' });
    // Finger crease lines
    c.strokeStyle = 'rgba(92, 86, 78, 0.55)';
    c.lineWidth = 1.6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(side * 4, 6); c.lineTo(side * 12, 13);
    c.moveTo(side * -3, 10); c.lineTo(side * 4, 16);
    c.stroke();
    c.restore();
  }

  // ---- BESPOKE CHARACTER 1: JACK (Plump olive-green pear cat, curved hips arms, cream muzzle w/ stubble, red nose, white mittens) ----
  function drawJack(ctx, opts = {}, act = {}, t = 0) {
    const mood = act.mood || 'smug';
    const blush = act.blush ?? 0;
    const armL = act.armL ?? 18;
    const armR = act.armR ?? 18;
    const lookX = act.lookX ?? 0;
    const lookY = act.lookY ?? 0;
    const bedMode = !!opts.inBed;

    livingRig(ctx, {
      x: opts.x ?? W * 0.5,
      y: opts.y ?? 920,
      scale: opts.scale ?? 1.0,
      seed: opts.seed ?? 11,
      squash: act.squash ?? 0,
      tilt: act.tilt ?? 0,
      walk: !!act.walk,
      shadow: !bedMode,
      shadowW: 96,
    }, t, (c, rig) => {
      // Wagging olive tail with white tip (secondary delayed motion!)
      if (!bedMode) {
        const wag = Math.sin(t * 4.2 + rig.seed) * 12;
        c.save();
        c.strokeStyle = '#849E38';
        c.lineWidth = 22;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-48, -90);
        c.quadraticCurveTo(-136, -88 + wag, -142, -196 + wag);
        c.stroke();
        softCutout(c, (p) => {
          p.moveTo(-152, -182 + wag);
          p.quadraticCurveTo(-158, -238 + wag, -142, -254 + wag);
          p.quadraticCurveTo(-124, -236 + wag, -130, -182 + wag);
          p.closePath();
        }, '#FAF7F0', { rim: false });
        c.restore();

        // Two little stubby olive legs + flat white paws with toe ticks
        softCutout(c, (p) => rr(p, -46, -42, 26, 32, 8), '#8AA438', { rim: false });
        softCutout(c, (p) => rr(p, 20, -42, 26, 32, 8), '#8AA438', { rim: false });
        for (const px of [-36, 36]) {
          softCutout(c, (p) => ell(p, px, -9, 36, 12), '#EDEAE2', { outlineW: 1.4, outlineColor: '#8B857B' });
          c.strokeStyle = 'rgba(92, 86, 78, 0.58)';
          c.lineWidth = 1.6;
          c.beginPath();
          c.moveTo(px - 6, -4); c.lineTo(px - 8, -14);
          c.moveTo(px + 6, -4); c.lineTo(px + 8, -14);
          c.stroke();
        }
      }

      // Lush rounded pear-shaped olive-green torso + flared cat cheek tufts + tall pointed ears!
      const bodyPath = (p) => {
        p.moveTo(-48, -36);
        p.bezierCurveTo(-94, -84, -108, -172, -88, -244);
        p.lineTo(-144, -284); // left cheek tuft
        p.lineTo(-86, -304);
        p.lineTo(-68, -392); // left tall ear
        p.lineTo(-32, -338);
        p.quadraticCurveTo(0, -348, 32, -338);
        p.lineTo(68, -392); // right tall ear
        p.lineTo(86, -304);
        p.lineTo(144, -284); // right cheek tuft
        p.lineTo(88, -244);
        p.bezierCurveTo(108, -172, 94, -84, 48, -36);
        p.quadraticCurveTo(0, -24, -48, -36);
        p.closePath();
      };
      softCutout(c, bodyPath, '#96B23A', { shadow: true, shadowBlur: 12, shadeAlpha: 0.16 });

      // Soft pink oval belly patch
      if (!bedMode) {
        softCutout(c, (p) => ell(p, 0, -78, 36, 25), '#EC9CA6', { rim: false, shadeAlpha: 0.08 });
      }

      // Expressive outward-curving olive arms + white mittens (hands-on-hips OR gesturing!)
      const drawArm = (side, deg) => {
        const sx = side * 78, sy = -220;
        let mx, my, hx, hy, mAng;
        if (act.handsOnHips) {
          mx = side * 124; my = -178;
          hx = side * 66; hy = -152;
          mAng = side * -0.45;
        } else {
          const a = rad(90 - side * deg);
          mx = sx + Math.cos(a) * 56 + side * 18;
          my = sy + Math.sin(a) * 56;
          hx = mx + Math.cos(a + side * 0.25) * 44;
          hy = my + Math.sin(a + side * 0.25) * 44;
          mAng = side * 0.2;
        }
        c.strokeStyle = '#829C32';
        c.lineWidth = 16;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(sx, sy);
        c.quadraticCurveTo(mx, my, hx, hy);
        c.stroke();
        drawMitten(c, hx, hy, side, mAng, 1.0);
      };
      if (!bedMode) {
        drawArm(-1, armL);
        drawArm(1, armR);
      }

      // Optional held broom/tool in right hand (workshop morning cage scene!)
      if (act.holdBroom) {
        c.save();
        c.translate(106, -158);
        c.rotate(0.18);
        c.strokeStyle = '#E6B84C'; c.lineWidth = 8; c.lineCap = 'round';
        c.beginPath(); c.moveTo(0, -110); c.lineTo(0, 26); c.stroke();
        softCutout(c, (p) => { p.moveTo(-18, 12); p.lineTo(18, 12); p.lineTo(28, 48); p.lineTo(-28, 48); p.closePath(); }, '#F2CE46', { outlineW: 0 });
        c.restore();
      }

      // Cream muzzle oval + scattered chin stubble dots
      softCutout(c, (p) => ell(p, 0, -250, 74, 56), '#F2F0E8', { shadow: false, rim: false, shadeAlpha: 0.10 });
      c.fillStyle = '#706E68';
      const stubble = [[-42, -220], [-28, -210], [-14, -204], [14, -206], [30, -214], [44, -224], [-34, -228], [22, -220], [-6, -216]];
      for (const [dx, dy] of stubble) {
        c.beginPath(); c.arc(dx, dy, 2.3, 0, Math.PI * 2); c.fill();
      }

      // Diagonal pink pencil blush hatches (///) when embarrassed/caring!
      if (blush > 0.05) {
        drawComicFX(c, 'blushHatch', -54, -264, t, { alpha: blush * 0.72, scale: 0.92 });
        drawComicFX(c, 'blushHatch', 54, -264, t, { alpha: blush * 0.72, scale: 0.92 });
      }

      // Long thin cat whiskers (3 per side)
      c.strokeStyle = '#241E1A';
      c.lineWidth = 2.0;
      for (const s of [-1, 1]) {
        for (const [dy0, dy1] of [[-12, -20], [-2, -2], [8, 16]]) {
          c.beginPath();
          c.moveTo(s * 48, -258 + dy0);
          c.lineTo(s * 144, -256 + dy1);
          c.stroke();
        }
      }

      // Spiky dark hairs on top of forehead
      c.strokeStyle = '#2A221C';
      c.lineWidth = 2.6;
      c.lineCap = 'round';
      for (let i = -3; i <= 3; i++) {
        c.beginPath();
        c.moveTo(i * 11, -330);
        c.lineTo(i * 12 + Math.sin(i * 2) * 3, -366 - (i % 2 === 0 ? 7 : 0));
        c.stroke();
      }

      // Expressive eyes + thick split brown eyebrows!
      const eyeStyle = mood === 'shout' ? 'angry' : mood === 'guilty' ? 'guilty' : 'heavyLid';
      drawExpressiveEyes(c, {
        x: 0, y: -302, sep: 16, rx: 14, ry: 15,
        style: eyeStyle, blink: rig.blink,
        lookX, lookY, lidColor: '#667E26',
      }, t);

      // Thick expressive brown eyebrows (curved/angled by mood!)
      c.fillStyle = '#6A523E';
      const browTilt = mood === 'shout' ? 0.24 : mood === 'guilty' ? -0.18 : 0.06;
      for (const s of [-1, 1]) {
        c.save();
        c.translate(s * 20, -326);
        c.rotate(s * -browTilt);
        rr(c, -21, -7, 42, 13, 5);
        c.fill();
        c.restore();
      }

      // Glossy bright coral-red oval nose
      softCutout(c, (p) => ell(p, 0, -280, 25, 16, -0.06), '#EB4A34', { shadow: true, shadowBlur: 6, rim: false });
      c.fillStyle = 'rgba(255,255,255,0.58)';
      ell(c, -8, -285, 8, 3.6, -0.2); c.fill();

      // Dynamic expressive mouth (smug smirk -> shouting open -> fangFrown -> shySmile!)
      const mouthMood = mood === 'shout' ? 'shout'
        : mood === 'guilty' ? 'fangFrown'
        : mood === 'shySmile' ? 'shySmile'
        : 'smirk';
      drawExpressiveMouth(c, {
        x: 0, y: -232, w: 46, h: 24,
        mood: mouthMood, fangs: mood === 'guilty' || mood === 'shySmile',
      }, t);
    });
  }

  // ---- BESPOKE CHARACTER 2: OGGY (Plump sky-blue cat, rounded wide cheeks, dark hair swoop, big red nose, spiral belly, joyful laugh!) ----
  function drawOggy(ctx, opts = {}, act = {}, t = 0) {
    livingRig(ctx, {
      x: opts.x ?? 220,
      y: opts.y ?? 860,
      scale: opts.scale ?? 0.94,
      seed: opts.seed ?? 29,
      squash: act.squash ?? 0,
      hop: act.mood === 'laugh',
      shadowW: 84,
    }, t, (c, rig) => {
      // Curved sky-blue tail
      const wag = Math.sin(t * 5.2) * 12;
      c.strokeStyle = '#8AD4F2'; c.lineWidth = 20; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(act.mood === 'laugh' ? 48 : -48, -74);
      const txDir = act.mood === 'laugh' ? 1 : -1;
      c.quadraticCurveTo(txDir * 124, -84 + wag, txDir * 118, -162 + wag);
      c.stroke();

      // Stubby blue legs + flat white paws with toe ticks
      softCutout(c, (p) => rr(p, -38, -32, 20, 24, 6), '#8AD4F2', { rim: false });
      softCutout(c, (p) => rr(p, 18, -32, 20, 24, 6), '#8AD4F2', { rim: false });
      for (const px of [-28, 28]) {
        softCutout(c, (p) => ell(p, px, -8, 32, 11), '#FAF7F0', { outlineW: 1.4, outlineColor: '#7A8692' });
        c.strokeStyle = 'rgba(92, 98, 108, 0.55)'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(px - 5, -4); c.lineTo(px - 7, -12); c.moveTo(px + 5, -4); c.lineTo(px + 7, -12); c.stroke();
      }

      // Organic plump teardrop sky-blue body + smooth wide rounded cat cheeks & tall forehead!
      softCutout(c, (p) => {
        p.moveTo(-48, -26);
        p.bezierCurveTo(-78, -94, -74, -158, -56, -198);
        p.quadraticCurveTo(-110, -230, -102, -258);
        p.quadraticCurveTo(-86, -278, -36, -270);
        p.bezierCurveTo(-24, -314, 24, -314, 36, -270);
        p.quadraticCurveTo(86, -278, 102, -258);
        p.quadraticCurveTo(110, -230, 56, -198);
        p.bezierCurveTo(74, -158, 78, -94, 48, -26);
        p.quadraticCurveTo(0, -18, -48, -26);
        p.closePath();
      }, '#92DCF6', { shadow: true, shadowBlur: 10, shadeAlpha: 0.12 });

      // Dark brown hair crest behind ears + twin black antennae hairs
      softCutout(c, (p) => {
        p.moveTo(-22, -296);
        p.quadraticCurveTo(6, -324, 28, -280);
        p.quadraticCurveTo(12, -298, -22, -296);
        p.closePath();
      }, '#3E2E26', { rim: false });
      c.strokeStyle = '#241C18'; c.lineWidth = 3.0; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-4, -298); c.lineTo(-10, -338); c.moveTo(8, -296); c.lineTo(14, -334); c.stroke();

      // White belly oval + crisp spiral swirl
      softCutout(c, (p) => ell(p, -4, -84, 42, 34), '#FAF8F4', { rim: false });
      c.strokeStyle = '#7E8690'; c.lineWidth = 2.0;
      c.beginPath();
      for (let a = 0; a < Math.PI * 4.5; a += 0.25) {
        const rr0 = a * 1.15;
        const px = -12 + Math.cos(a) * rr0, py = -82 + Math.sin(a) * rr0;
        if (a === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();

      // Expressive arms + white mittens
      for (const s of [-1, 1]) {
        const lift = act.mood === 'laugh' ? 58 : (s > 0 && act.point ? 82 : -28);
        const a = rad(90 - s * lift);
        const sx = s * 54, sy = -168;
        const hx = sx + Math.cos(a) * 64, hy = sy + Math.sin(a) * 64;
        c.strokeStyle = '#7EC8E6'; c.lineWidth = 14; c.lineCap = 'round';
        c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx + s * 22, sy - 10, hx, hy); c.stroke();
        drawMitten(c, hx, hy, s, s * 0.25, 0.88);
      }

      // Expressive eyes
      drawExpressiveEyes(c, {
        x: 6, y: -268, sep: 16, rx: 14, ry: 18,
        style: act.mood === 'laugh' ? 'happy' : 'angry',
        blink: rig.blink, lidColor: '#72C2E4',
        scleraColors: act.mood === 'laugh' ? ['#FAF8F4', '#FAF8F4'] : ['#C4EE62', '#C4EE62'],
      }, t);

      // Giant joyful crescent mouth with tiny white fangs!
      drawExpressiveMouth(c, {
        x: 4, y: -222, w: 68, h: 38, mood: 'laugh', fangs: true,
      }, t);

      // Iconic big shiny coral-red pill nose!
      softCutout(c, (p) => ell(p, -2, -248, 36, 18, 0.16), '#EC422E', { shadow: true, shadowBlur: 6, rim: false });
      c.fillStyle = 'rgba(255,255,255,0.62)';
      ell(c, -12, -254, 13, 4.5, 0.16); c.fill();
    });
  }

  // ---- BESPOKE CHARACTER 3: MINI COCKROACHES (Joey & Dee Dee with belly stripes & gloved hands!) ----
  function drawRoach(ctx, kind, x, y, sc = 1.0, mood = 'happy', t = 0) {
    livingRig(ctx, { x, y, scale: sc, seed: kind.length * 19, hop: mood === 'happy', shadowW: 36 }, t, (c) => {
      // Long sweeping antennae
      const tw = Math.sin(t * 7 + x) * 6;
      c.strokeStyle = '#2A1E1A'; c.lineWidth = 2.6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-8, -110); c.quadraticCurveTo(-24, -172 + tw, -48, -184); c.stroke();
      c.beginPath(); c.moveTo(8, -110); c.quadraticCurveTo(22, -174 - tw, 44, -188); c.stroke();

      // Legs
      c.lineWidth = 3.2;
      c.beginPath(); c.moveTo(-12, -26); c.lineTo(-14, -4); c.moveTo(12, -26); c.lineTo(14, -4); c.stroke();

      if (kind === 'deedee') {
        // Chubby purple-striped body + white gloves + big orange head + bright green eyes
        softCutout(c, (p) => ell(p, 0, -48, 34, 30), '#827AE0', { outlineW: 1.8 });
        c.strokeStyle = 'rgba(54, 48, 118, 0.45)'; c.lineWidth = 2;
        for (const sy of [-58, -46, -34]) { c.beginPath(); c.moveTo(-28, sy); c.lineTo(28, sy); c.stroke(); }
        softCutout(c, (p) => ell(p, -34, -42, 9, 8), '#FAF8F4', { outlineW: 1.2 });
        softCutout(c, (p) => ell(p, 34, -42, 9, 8), '#FAF8F4', { outlineW: 1.2 });
        softCutout(c, (p) => rr(p, -42, -116, 84, 56, 22), '#F59824', { shadow: true });
        drawExpressiveEyes(c, { x: 0, y: -120, sep: 14, rx: 13, ry: 14, scleraColors: ['#5EE66A', '#5EE66A'], style: 'wide', pupilR: 4 }, t);
        drawExpressiveMouth(c, { x: 0, y: -86, w: 22, h: 14, mood: mood === 'happy' ? 'laugh' : 'sadFrown' }, t);
      } else {
        // Joey (Jhaplu): Pink striped body + purple snout + mismatched red/yellow eyes!
        softCutout(c, (p) => ell(p, 0, -44, 24, 28), '#E86CC4', { outlineW: 1.8 });
        c.strokeStyle = 'rgba(130, 42, 102, 0.45)'; c.lineWidth = 1.8;
        for (const sy of [-54, -44, -34]) { c.beginPath(); c.moveTo(-20, sy); c.lineTo(20, sy); c.stroke(); }
        softCutout(c, (p) => ell(p, -24, -42, 8, 7), '#FAF8F4', { outlineW: 1.2 });
        softCutout(c, (p) => ell(p, 24, -42, 8, 7), '#FAF8F4', { outlineW: 1.2 });
        softCutout(c, (p) => ell(p, 0, -88, 36, 19), '#9478D6', { shadow: true });
        drawExpressiveEyes(c, { x: 0, y: -108, sep: 13, rx: 12, ry: 13, scleraColors: ['#F05858', '#F2E042'], style: mood === 'happy' ? 'happy' : 'guilty', pupilR: 3.8 }, t);
        drawExpressiveMouth(c, { x: 0, y: -82, w: 18, h: 12, mood: mood === 'happy' ? 'laugh' : 'sadFrown' }, t);
      }
    });
  }

  window.StoryScenes = {
    // 1. Workshop Hook: Jack morphs live from SMUG tough guy -> FURIOUS SHOUTING!
    s01_jackWorkshop(ctx, lt, t) {
      workshopDiorama(ctx, { gadget: true, sunbeams: false }, t);
      const act = emotionTrack(lt, [
        { t: 0.0, mood: 'smug', armL: -18, armR: -18, squash: 0, handsOnHips: true },
        { t: 1.4, mood: 'smug', armL: -18, armR: -18, squash: 0.12, handsOnHips: true },
        { t: 1.65, mood: 'shout', armL: 64, armR: 64, squash: -0.14, handsOnHips: false },
        { t: 3.4, mood: 'shout', armL: 58, armR: 58, squash: 0, handsOnHips: false },
      ]);
      drawJack(ctx, { x: 300, y: 1095, scale: 1.12, seed: 1 }, act, t);
    },

    // 2. Patterned Living Room: Oggy furious with angerSpark + Jack unfazed + foreground bokeh plant!
    s02_livingRoom(ctx, lt, t) {
      cozyLivingRoomDiorama(ctx, { night: false }, t);
      drawOggy(ctx, { x: 220, y: 830, scale: 0.92 }, { mood: 'angry', point: true }, t);
      drawComicFX(ctx, 'angerSpark', 310, 505, t, { scale: 1.1 });
      drawJack(ctx, { x: 515, y: 845, scale: 0.90, seed: 2 }, { mood: 'smug', handsOnHips: true }, t);
      foregroundBokehProp(ctx, { kind: 'plant', side: 'right', ox: -lt * 10 });
    },

    // 3. Midnight Bedroom Guilt: Jack sitting awake under puffy quilted blanket, guilty eyes!
    s03_midnightGuilt(ctx, lt, t) {
      midnightBedroomDiorama(ctx, {
        onSleeper: (c) => {
          drawJack(c, { x: W * 0.5, y: 785, scale: 1.05, inBed: true, seed: 3 }, {
            mood: 'guilty', armL: 4, armR: 4, lookY: 0.5,
          }, t);
        },
      }, t);
    },

    // 4. Midnight Secret Care: Jack tiptoeing quietly in dark room, blushing (///) holding bandage & medicine!
    s04_secretMedicine(ctx, lt, t) {
      cozyLivingRoomDiorama(ctx, { night: true }, t);
      const act = emotionTrack(lt, [
        { t: 0.0, mood: 'guilty', blush: 0.0, handsOnHips: true },
        { t: 1.1, mood: 'shySmile', blush: 0.95, handsOnHips: true },
        { t: 3.4, mood: 'shySmile', blush: 1.0, handsOnHips: true },
      ]);
      drawJack(ctx, { x: W * 0.5, y: 882, scale: 1.0, seed: 4 }, act, t);
      medicineProps(ctx, W * 0.5, 675, 1.05);
    },

    // 5. Morning Workshop Sunbeams: Jack quietly adding yellow escape door to iron trap cage!
    s05_morningFix(ctx, lt, t) {
      workshopDiorama(ctx, { gadget: false, sunbeams: true }, t);
      drawJack(ctx, { x: 255, y: 878, scale: 0.96, seed: 5 }, {
        mood: 'shySmile', blush: 0.4, armL: -16, armR: 72, holdBroom: true,
      }, t);
      ironCage(ctx, { x: 525, y: 878, scale: 1.05, escapeDoor: true });
    },

    // 6. Retro Checkered Kitchen: Oggy laughing + comic explosion burst + cockroaches escaping happily!
    s06_kitchenBlast(ctx, lt, t) {
      retroKitchenDiorama(ctx, {}, t);
      ironCage(ctx, { x: 215, y: 876, scale: 0.96, escapeDoor: true });
      drawRoach(ctx, 'deedee', 245, 868, 0.92, 'happy', t);
      drawComicFX(ctx, 'explosion', 235, 692, t, { scale: 1.15, prog: (lt * 0.85) % 1 });
      drawOggy(ctx, { x: 505, y: 868, scale: 0.98 }, { mood: 'laugh' }, t);
    },

    // 7. Bright Green Lawn Finale (revealed via Horizontal Torn Wipe Down!): Blushing Jack + happy Joey!
    s07_lawnFinale(ctx, lt, t) {
      storybookSky(ctx, { mood: 'day' }, t);
      const g = ctx.createLinearGradient(0, 480, 0, H);
      g.addColorStop(0, '#78B432');
      g.addColorStop(1, '#3E7A1A');
      ctx.fillStyle = g;
      ctx.fillRect(0, 480, W, H - 480);
      drawJack(ctx, { x: 325, y: 890, scale: 1.02, seed: 7 }, { mood: 'shySmile', blush: 0.95, handsOnHips: true }, t);
      drawRoach(ctx, 'joey', 555, 865, 1.05, 'happy', t);
    },
  };
})();
