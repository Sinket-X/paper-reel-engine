// ============================================================================
// V11 HAND-CUT WATERCOLOR PAPER-CRAFT MASTERPIECE DEMO
// "CLASH KA SACH — ASLI HERO?" (Builder's Story)
// Proves @iamnamang-level visual craft using V11 craftPaperPiece +
// craftJointedLimb + craftHand + craftFace + craftParticles + rich 4-plane
// living worlds + dynamic emotional acting arcs!
// ============================================================================
(function () {
  const CE = window.CrayonEngine;
  const {
    W, H, rr, ell,
    emotionTrack, livingRig,
    craftPaperPiece, craftJointedLimb, craftHand, craftFace, craftParticles,
    craftVillageDiorama, craftDockDiorama,
  } = CE;

  // ==========================================================================
  // HERO CHARACTER 1: THE BUILDER (14 layered watercolor paper-craft pieces!)
  // ==========================================================================
  function drawBuilder(ctx, opts = {}, act = {}, t = 0) {
    const mood = act.mood || 'grin'; // grin | wave | sadWave | tired | kneel | waiting | tender
    const hammerSwing = act.hammerSwing ?? 0;
    const kneel = !!act.kneel;
    const clasp = !!act.clasp;
    const sweat = !!act.sweat;
    const headDroop = act.headDroop ?? 0;
    const skin = '#F6CBA0';

    livingRig(ctx, {
      x: opts.x ?? W * 0.5,
      y: opts.y ?? 920,
      scale: opts.scale ?? 1.0,
      seed: opts.seed ?? 17,
      squash: act.squash ?? 0,
      tilt: act.tilt ?? 0,
      shadow: true,
      shadowW: kneel ? 160 : 140,
    }, t, (c, rig) => {
      const torsoDrop = kneel ? 54 : (clasp ? 36 : 0);

      // 1) STURDY LEATHER WORK BOOTS + THICK OVERALL LEGS
      for (const s of [-1, 1]) {
        const lx = s * (kneel ? 88 : 66);
        const legTop = -126 + torsoDrop;
        // Brown leather pant leg
        craftPaperPiece(c, (p) => rr(p, lx - 32, legTop, 64, 108 - torsoDrop * 0.65, 14), {
          fill: '#9C5E26', rimWidth: 2.6, outlineW: 2.0,
        });
        // Wide ochre-tan work boot with darker sole & top lace stitch!
        craftPaperPiece(c, (p) => {
          p.moveTo(lx - 42, -6);
          p.quadraticCurveTo(lx - 44, -46, lx - 8, -48);
          p.lineTo(lx + 24, -46);
          p.quadraticCurveTo(lx + 48, -36, lx + 46, -6);
          p.closePath();
        }, { fill: '#D48C2E', lightFill: '#EAB052', darkFill: '#965A18', rimWidth: 2.6, outlineW: 2.0 });
        c.fillStyle = '#6E3F14';
        c.fillRect(lx - 40, -14, 84, 9);
        // Boot stitch highlight
        c.strokeStyle = 'rgba(255, 240, 200, 0.72)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(lx - 14, -40); c.lineTo(lx + 10, -28); c.stroke();
      }

      // 2) WIDE MUSCULAR TORSO: BRICK-ORANGE SHIRT + HEAVY BROWN LEATHER OVERALLS
      const bodyY = -282 + torsoDrop;
      // Brick-orange undershirt shoulders
      craftPaperPiece(c, (p) => rr(p, -126, bodyY - 8, 252, 118, 36), {
        fill: '#DC623A', lightFill: '#F2865C', darkFill: '#A83F22', rimWidth: 2.8, outlineW: 2.0,
      });
      // Heavy brown leather work pants/apron lower half
      craftPaperPiece(c, (p) => {
        p.moveTo(-124, bodyY + 86);
        p.lineTo(124, bodyY + 86);
        p.quadraticCurveTo(132, bodyY + 188, 96, bodyY + 206);
        p.lineTo(-96, bodyY + 206);
        p.quadraticCurveTo(-132, bodyY + 188, -124, bodyY + 86);
        p.closePath();
      }, { fill: '#A8662B', lightFill: '#C4803E', darkFill: '#784418', rimWidth: 2.8, outlineW: 2.0, stitch: true });

      // 3) THICK TAN TOOLBELT WITH PUNCHED BELT HOLES + CHUNKY BEVELED GOLD BUCKLE!
      const beltY = bodyY + 56;
      craftPaperPiece(c, (p) => rr(p, -134, beltY, 268, 44, 14), {
        fill: '#EAB476', lightFill: '#FAD09C', darkFill: '#BC844A', rimWidth: 2.4, outlineW: 2.0,
      });
      // Punched belt holes
      c.fillStyle = '#6E4220';
      for (const bx of [-102, -80, -58, 58, 82, 104]) {
        c.beginPath(); c.arc(bx, beltY + 22, 4.2, 0, Math.PI * 2); c.fill();
      }
      // Chunky beveled gold belt buckle
      craftPaperPiece(c, (p) => rr(p, -38, beltY - 12, 76, 68, 12), {
        fill: '#F6D63A', lightFill: '#FFF28C', darkFill: '#C69614', rimWidth: 2.2, outlineW: 2.0,
      });
      craftPaperPiece(c, (p) => rr(p, -19, beltY + 5, 38, 34, 6), {
        fill: '#DC9A5C', rimWidth: 1.0, outlineW: 1.8, shadow: false,
      });
      c.fillStyle = '#FFF094'; c.fillRect(-10, beltY + 18, 22, 8);

      // 4) RIVETED LEATHER TOOL POCKET + YELLOW PENCIL & SCREWDRIVER INSIDE!
      const px = 64, py = beltY + 34;
      // Yellow pencil + silver tool peeking above pocket
      craftPaperPiece(c, (p) => {
        p.moveTo(px + 22, py - 24); p.lineTo(px + 30, py - 38); p.lineTo(px + 38, py - 24);
        p.lineTo(px + 38, py + 12); p.lineTo(px + 22, py + 12); p.closePath();
      }, { fill: '#F4CE38', rimWidth: 1.2, outlineW: 1.4, shadow: false });
      craftPaperPiece(c, (p) => rr(p, px + 6, py - 26, 10, 36, 3), {
        fill: '#E2E4E8', rimWidth: 1.2, outlineW: 1.4, shadow: false,
      });
      // Stitched leather pocket flap + brass button
      craftPaperPiece(c, (p) => {
        p.moveTo(px - 6, py); p.lineTo(px + 56, py);
        p.quadraticCurveTo(px + 58, py + 58, px + 25, py + 66);
        p.quadraticCurveTo(px - 8, py + 58, px - 6, py); p.closePath();
      }, { fill: '#9A5A26', rimWidth: 2.0, outlineW: 1.8, stitch: true });
      c.fillStyle = '#F2C83B'; c.beginPath(); c.arc(px + 25, py + 24, 5.5, 0, Math.PI * 2); c.fill();

      // 5) HEAD + STITCHED AVIATOR LEATHER CAP WITH BRASS-RIVETED EAR FLAPS!
      const headY = bodyY - 56 + headDroop * 14;
      c.save();
      c.translate(0, headY);

      // Rounded blocky warm peach head (paper cutout!)
      craftPaperPiece(c, (p) => rr(p, -82, -74, 164, 154, 46), {
        fill: skin, lightFill: '#FFE2C2', darkFill: '#DBA276', rimWidth: 2.8, outlineW: 2.0,
      });

      // Aviator cap dome across top of forehead
      craftPaperPiece(c, (p) => {
        p.moveTo(-90, -48);
        p.quadraticCurveTo(-92, -114, 0, -116);
        p.quadraticCurveTo(92, -114, 90, -48);
        p.quadraticCurveTo(0, -64, -90, -48);
        p.closePath();
      }, { fill: '#E8A846', lightFill: '#FAD07A', darkFill: '#B67622', rimWidth: 2.6, outlineW: 2.0, stitch: true });
      // Cap forehead rim band
      craftPaperPiece(c, (p) => rr(p, -86, -68, 172, 20, 9), {
        fill: '#F2BC58', rimWidth: 1.5, outlineW: 1.8, shadow: false,
      });

      // Left & Right hanging padded leather ear-flaps with brass rivets!
      for (const s of [-1, 1]) {
        craftPaperPiece(c, (p) => {
          p.moveTo(s * 74, -58);
          p.quadraticCurveTo(s * 102, -46, s * 98, 52);
          p.quadraticCurveTo(s * 84, 78, s * 68, 54);
          p.quadraticCurveTo(s * 66, -12, s * 74, -58);
          p.closePath();
        }, { fill: '#E49E3C', lightFill: '#F8C66E', darkFill: '#AE6E1C', rimWidth: 2.4, outlineW: 2.0, stitch: true });
        // Shiny brass rivet button on bottom of ear flap
        c.fillStyle = '#FAE064'; c.strokeStyle = '#7A4E16'; c.lineWidth = 1.6;
        c.beginPath(); c.arc(s * 82, 46, 7.5, 0, Math.PI * 2); c.fill(); c.stroke();
      }

      // 6) LIVING EXPRESSIVE FACE (craftFace!)
      const eyeStyle = mood === 'grin' ? 'happyClosed'
        : mood === 'wave' ? 'bright'
        : mood === 'kneel' ? 'closed'
        : mood === 'tired' ? 'tired'
        : mood === 'waiting' || mood === 'tender' || mood === 'sadWave' ? 'sad'
        : 'bright';
      const mouthStyle = mood === 'grin' || mood === 'wave' ? 'toothGrin'
        : mood === 'tender' ? 'tenderSmile'
        : mood === 'kneel' || mood === 'sadWave' ? 'sadFrown'
        : mood === 'waiting' ? 'tiredFlat'
        : 'smirk';

      craftFace(c, {
        x: 0, y: 12,
        eyeSep: 32, eyeRx: 15, eyeRy: 16,
        eyeStyle, mouthStyle,
        browColor: '#DC8634', irisColor: '#4E94DC', skin,
        blink: rig.blink && mood !== 'grin' && mood !== 'kneel',
        noseW: 21, noseH: 18, mouthW: 60, mouthOffsetY: 36,
        lookY: mood === 'waiting' ? 0.35 : 0,
      }, t);

      c.restore();

      // 7) ARTICULATED 2-SEGMENT ARMS + SCULPTED 5-FINGER HANDS + WOODEN HAMMER!
      if (clasp) {
        // Emotional seated waiting pose: shoulders hunched, elbows out, fingers interlaced in lap (r3_08_waiting.png!)
        craftJointedLimb(c, -120, bodyY + 18, -148, bodyY + 114, -28, bodyY + 148, { skin, rShoulder: 26, rElbow: 23, rWrist: 20 });
        craftJointedLimb(c, 120, bodyY + 18, 148, bodyY + 114, 28, bodyY + 148, { skin, rShoulder: 26, rElbow: 23, rWrist: 20 });
        craftHand(c, 0, bodyY + 154, { skin, pose: 'clasp', scale: 1.28 });
      } else if (kneel) {
        // Exhausted kneeling pose: arms hanging heavily down to knees/ground!
        craftJointedLimb(c, -120, bodyY + 24, -142, bodyY + 118, -108, -22, { skin, rShoulder: 25, rElbow: 22, rWrist: 19 });
        craftJointedLimb(c, 120, bodyY + 24, 142, bodyY + 118, 108, -22, { skin, rShoulder: 25, rElbow: 22, rWrist: 19 });
        craftHand(c, -108, -18, { skin, pose: 'fist', side: -1, scale: 1.15 });
        craftHand(c, 108, -18, { skin, pose: 'fist', side: 1, scale: 1.15 });
      } else if (mood === 'wave') {
        // Left arm relaxed + Right arm raised high waving goodbye!
        const wav = Math.sin(t * 9.5) * 20;
        craftJointedLimb(c, -120, bodyY + 20, -148, bodyY + 102, -122, bodyY + 178, { skin, rShoulder: 25, rElbow: 22, rWrist: 19 });
        craftHand(c, -120, bodyY + 186, { skin, pose: 'fist', side: -1, scale: 1.1 });
        craftJointedLimb(c, 118, bodyY + 18, 174, bodyY - 24, 210 + wav, bodyY - 122, { skin, rShoulder: 25, rElbow: 22, rWrist: 19 });
        craftHand(c, 214 + wav, bodyY - 138, { skin, pose: 'wave', side: 1, scale: 1.18, angle: 0.25 + wav * 0.01 });
      } else {
        // Iconic Builder hammering / proud work pose!
        const sw = Math.sin(t * 8.5) * hammerSwing;
        // Left sturdy arm down
        craftJointedLimb(c, -122, bodyY + 18, -158, bodyY + 100, -134, bodyY + 188, { skin, rShoulder: 26, rElbow: 23, rWrist: 20 });
        craftHand(c, -130, bodyY + 196, { skin, pose: 'fist', side: -1, scale: 1.15 });

        // Right arm hoisting wooden builder's hammer!
        const ex = 166, ey = bodyY - 6 - sw * 28;
        const hx = 198 + sw * 22, hy = bodyY - 96 - sw * 52;
        craftJointedLimb(c, 120, bodyY + 18, ex, ey, hx, hy, { skin, rShoulder: 26, rElbow: 23, rWrist: 20 });
        // Wooden Mallet / Hammer
        c.save();
        c.translate(hx, hy);
        c.rotate(-0.42 - sw * 0.55);
        craftPaperPiece(c, (p) => rr(p, -8, -88, 16, 102, 5), { fill: '#B6783C', rimWidth: 1.6, outlineW: 1.6 });
        craftPaperPiece(c, (p) => rr(p, -34, -104, 68, 36, 8), { fill: '#D4B896', lightFill: '#EDE0CE', darkFill: '#A48462', rimWidth: 2.0, outlineW: 1.8 });
        c.restore();
        craftHand(c, hx, hy, { skin, pose: 'grip', side: 1, scale: 1.15 });
      }

      // 8) FLYING SWEAT DROPS when working hard or exhausted!
      if (sweat) {
        craftParticles(c, 'sweatDrops', t, {
          drops: [[102, headY - 64, 0], [126, headY - 14, 0.45]],
        });
      }
    });
  }

  // ==========================================================================
  // HERO CHARACTER 2: BARBARIAN (Golden hair, handlebar mustache, studded kilt, trophy!)
  // ==========================================================================
  function drawBarbarian(ctx, opts = {}, act = {}, t = 0) {
    const cheer = !!act.cheer;
    const sleep = !!act.sleep;
    const trophy = !!act.trophy;
    const skin = '#F6C696';

    ctx.save();
    if (sleep) {
      ctx.translate(opts.x ?? 200, opts.y ?? 700);
      ctx.rotate(Math.PI * 0.5);
      ctx.scale(opts.scale ?? 0.72, opts.scale ?? 0.72);
    }
    livingRig(ctx, {
      x: sleep ? 0 : (opts.x ?? 360),
      y: sleep ? 140 : (opts.y ?? 860),
      scale: sleep ? 1.0 : (opts.scale ?? 0.85),
      seed: 41,
      hop: cheer,
      shadow: !sleep,
      shadowW: 96,
    }, t, (c) => {
      // Bare legs + leather sandals
      for (const s of [-1, 1]) {
        craftPaperPiece(c, (p) => rr(p, s * 34 - 16, -90, 32, 80, 9), { fill: skin, rimWidth: 2.0, outlineW: 1.8 });
        craftPaperPiece(c, (p) => rr(p, s * 34 - 22, -20, 44, 18, 6), { fill: '#B67236', rimWidth: 1.6, outlineW: 1.6 });
      }
      // Muscular bare torso + chest scar
      craftPaperPiece(c, (p) => rr(p, -64, -214, 128, 114, 24), { fill: skin, rimWidth: 2.4, outlineW: 1.9 });
      c.strokeStyle = 'rgba(150, 74, 48, 0.55)'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(-36, -184); c.lineTo(-14, -158); c.moveTo(-32, -162); c.lineTo(-18, -180); c.stroke();
      // Jagged brown leather kilt + silver studded belt
      craftPaperPiece(c, (p) => {
        p.moveTo(-66, -124); p.lineTo(66, -124); p.lineTo(74, -64);
        p.lineTo(36, -72); p.lineTo(0, -60); p.lineTo(-36, -72); p.lineTo(-74, -64); p.closePath();
      }, { fill: '#945224', rimWidth: 2.2, outlineW: 1.8 });
      craftPaperPiece(c, (p) => rr(p, -68, -132, 136, 20, 5), { fill: '#6C3D1C', rimWidth: 1.4, outlineW: 1.6, shadow: false });
      craftPaperPiece(c, (p) => rr(p, -16, -136, 32, 28, 5), { fill: '#D8DCE2', rimWidth: 1.2, outlineW: 1.5, shadow: false });

      // Arms with studded leather wrist bracers!
      const lift = cheer ? -115 : -10;
      craftJointedLimb(c, -62, -196, -108, -172 + lift * 0.45, -94, -134 + lift, { skin, rShoulder: 18, rElbow: 16, rWrist: 14, bracer: true, bracerStuds: true });
      craftHand(c, -94, -142 + lift, { skin, pose: cheer ? 'wave' : 'open', side: -1, scale: 0.85 });
      craftJointedLimb(c, 62, -196, 108, -172 + lift * 0.45, 98, -134 + lift, { skin, rShoulder: 18, rElbow: 16, rWrist: 14, bracer: true, bracerStuds: true });
      craftHand(c, 98, -142 + lift, { skin, pose: cheer ? 'wave' : 'open', side: 1, scale: 0.85 });

      // Head + spiky golden hair + sweeping handlebar mustache!
      craftPaperPiece(c, (p) => rr(p, -52, -294, 104, 92, 32), { fill: skin, rimWidth: 2.4, outlineW: 1.9 });
      craftPaperPiece(c, (p) => {
        p.moveTo(-56, -264); p.quadraticCurveTo(-58, -326, 0, -324); p.quadraticCurveTo(58, -326, 56, -264);
        p.quadraticCurveTo(0, -280, -56, -264); p.closePath();
      }, { fill: '#F4D42E', lightFill: '#FFF27A', darkFill: '#C89B12', rimWidth: 2.0, outlineW: 1.8 });

      craftFace(c, {
        x: 0, y: -242, eyeSep: 20, eyeRx: 11, eyeRy: 12,
        eyeStyle: sleep ? 'closed' : 'fierce',
        mouthStyle: sleep ? 'tiredFlat' : 'openCheer',
        browColor: '#E2B822', irisColor: '#488CE0', skin,
        noseW: 13, noseH: 11, mouthW: 40, mouthOffsetY: 22,
      }, t);

      // Sweeping blonde handlebar mustache!
      craftPaperPiece(c, (p) => {
        p.moveTo(0, -228);
        p.quadraticCurveTo(-48, -234, -46, -192);
        p.quadraticCurveTo(-30, -200, -26, -214);
        p.quadraticCurveTo(0, -220, 26, -214);
        p.quadraticCurveTo(30, -200, 46, -192);
        p.quadraticCurveTo(48, -234, 0, -228);
        p.closePath();
      }, { fill: '#F6DC44', rimWidth: 1.5, outlineW: 1.6 });

      // Gleaming Golden Trophy hoisted above head!
      if (trophy) {
        const ty = -356 + Math.sin(t * 7) * 5;
        craftPaperPiece(c, (p) => {
          p.moveTo(-36, ty - 28); p.lineTo(36, ty - 28); p.quadraticCurveTo(32, ty + 18, 0, ty + 24);
          p.quadraticCurveTo(-32, ty + 18, -36, ty - 28); p.closePath();
        }, { fill: '#FAE036', lightFill: '#FFFF96', darkFill: '#C89610', rimWidth: 2.0, outlineW: 1.8 });
        craftPaperPiece(c, (p) => rr(p, -20, ty + 22, 40, 14, 4), { fill: '#B67824', rimWidth: 1.2, outlineW: 1.5 });
      }
    });
    ctx.restore();
  }

  // ==========================================================================
  // HERO CHARACTER 3: GIANT (Burly fur tunic, red-gold belt, orange beard!)
  // ==========================================================================
  function drawGiant(ctx, opts = {}, act = {}, t = 0) {
    const cheer = !!act.cheer;
    const sleep = !!act.sleep;
    const skin = '#F2BC92';

    ctx.save();
    if (sleep) {
      ctx.translate(opts.x ?? 520, opts.y ?? 700);
      ctx.rotate(-Math.PI * 0.5);
      ctx.scale(opts.scale ?? 0.72, opts.scale ?? 0.72);
    }
    livingRig(ctx, {
      x: sleep ? 0 : (opts.x ?? 180),
      y: sleep ? 140 : (opts.y ?? 875),
      scale: sleep ? 1.0 : (opts.scale ?? 0.90),
      seed: 67,
      hop: cheer,
      shadow: !sleep,
      shadowW: 120,
    }, t, (c) => {
      for (const s of [-1, 1]) {
        craftPaperPiece(c, (p) => rr(p, s * 42 - 18, -104, 36, 94, 10), { fill: skin, rimWidth: 2.0, outlineW: 1.8 });
      }
      // Big burly brown fur tunic + crimson studded belt
      craftPaperPiece(c, (p) => rr(p, -86, -242, 172, 152, 28), { fill: '#8E582A', rimWidth: 2.6, outlineW: 2.0 });
      craftPaperPiece(c, (p) => rr(p, -92, -138, 184, 24, 6), { fill: '#D43A2C', rimWidth: 1.8, outlineW: 1.6 });
      craftPaperPiece(c, (p) => rr(p, -18, -144, 36, 36, 6), { fill: '#F6D034', rimWidth: 1.5, outlineW: 1.6 });

      // Big burly jointed arms
      const lift = cheer ? -128 : 0;
      craftJointedLimb(c, -84, -214, -132, -182 + lift * 0.5, -142, -140 + lift, { skin, rShoulder: 22, rElbow: 19, rWrist: 16 });
      craftHand(c, -144, -148 + lift, { skin, pose: cheer ? 'wave' : 'fist', side: -1, scale: 0.95 });
      craftJointedLimb(c, 84, -214, 132, -182 + lift * 0.5, 142, -140 + lift, { skin, rShoulder: 22, rElbow: 19, rWrist: 16 });
      craftHand(c, 144, -148 + lift, { skin, pose: cheer ? 'wave' : 'fist', side: 1, scale: 0.95 });

      // Bald rounded head + bright orange chin beard!
      craftPaperPiece(c, (p) => ell(c, 0, -274, 48, 52), { fill: skin, rimWidth: 2.4, outlineW: 1.9 });
      craftPaperPiece(c, (p) => {
        p.moveTo(-48, -268); p.quadraticCurveTo(-50, -210, 0, -206); p.quadraticCurveTo(50, -210, 48, -268);
        p.quadraticCurveTo(28, -228, 0, -226); p.quadraticCurveTo(-28, -228, -48, -268); p.closePath();
      }, { fill: '#E47824', rimWidth: 1.8, outlineW: 1.7 });

      craftFace(c, {
        x: 0, y: -272, eyeSep: 18, eyeRx: 10, eyeRy: 11,
        eyeStyle: sleep ? 'closed' : 'bright',
        mouthStyle: sleep ? 'tiredFlat' : 'openCheer',
        browColor: '#D66A1E', irisColor: '#3C7EC8', skin,
        noseW: 14, noseH: 12, mouthW: 34, mouthOffsetY: 24,
      }, t);
    });
    ctx.restore();
  }

  // ==========================================================================
  // HERO CHARACTER 4: ARCHER (Magenta bob hair, bright emerald tunic, boots!)
  // ==========================================================================
  function drawArcher(ctx, opts = {}, act = {}, t = 0) {
    const cheer = !!act.cheer;
    const skin = '#FAD8BA';
    livingRig(ctx, {
      x: opts.x ?? 560, y: opts.y ?? 860, scale: opts.scale ?? 0.80, seed: 89, hop: cheer, shadowW: 72,
    }, t, (c) => {
      for (const s of [-1, 1]) {
        craftPaperPiece(c, (p) => rr(p, s * 20 - 10, -88, 20, 78, 7), { fill: skin, rimWidth: 1.6, outlineW: 1.6 });
        craftPaperPiece(c, (p) => rr(p, s * 20 - 14, -42, 28, 38, 7), { fill: '#885224', rimWidth: 1.6, outlineW: 1.6 });
      }
      // Bright green archer dress/tunic + gold belt
      craftPaperPiece(c, (p) => {
        p.moveTo(-36, -186); p.lineTo(36, -186); p.lineTo(54, -84); p.lineTo(-54, -84); p.closePath();
      }, { fill: '#7AC42C', lightFill: '#9CE048', darkFill: '#528E18', rimWidth: 2.2, outlineW: 1.8 });
      craftPaperPiece(c, (p) => rr(p, -40, -130, 80, 14, 4), { fill: '#D49E32', rimWidth: 1.2, outlineW: 1.4, shadow: false });

      const lift = cheer ? -100 : -10;
      craftJointedLimb(c, -36, -172, -74, -158 + lift * 0.45, -88, -124 + lift, { skin, rShoulder: 13, rElbow: 11, rWrist: 9 });
      craftHand(c, -90, -130 + lift, { skin, pose: 'wave', side: -1, scale: 0.65 });
      craftJointedLimb(c, 36, -172, 74, -158 + lift * 0.45, 88, -124 + lift, { skin, rShoulder: 13, rElbow: 11, rWrist: 9 });
      craftHand(c, 90, -130 + lift, { skin, pose: 'wave', side: 1, scale: 0.65 });

      // Head + vibrant magenta-pink bob hair!
      craftPaperPiece(c, (p) => ell(c, 0, -228, 42, 46), { fill: skin, rimWidth: 2.2, outlineW: 1.8 });
      craftPaperPiece(c, (p) => {
        p.moveTo(-48, -214); p.quadraticCurveTo(-52, -286, 0, -284); p.quadraticCurveTo(52, -286, 48, -214);
        p.quadraticCurveTo(38, -242, 0, -248); p.quadraticCurveTo(-38, -242, -48, -214); p.closePath();
      }, { fill: '#E44AA2', lightFill: '#FF84CC', darkFill: '#A82270', rimWidth: 2.0, outlineW: 1.8 });

      craftFace(c, {
        x: 0, y: -222, eyeSep: 16, eyeRx: 10, eyeRy: 12,
        eyeStyle: 'bright', mouthStyle: 'openCheer',
        browColor: '#B8347E', irisColor: '#488AE0', skin,
        noseW: 8, noseH: 7, mouthW: 26, mouthOffsetY: 22,
      }, t);
    });
  }

  window.StoryScenes = {
    // 1. HOOK: Proud Close-Up Builder hammering in vibrant sunlit Clash village + sweat drops!
    s01_hookBuilder(ctx, lt, t) {
      craftVillageDiorama(ctx, { scaffold: true }, t);
      const act = emotionTrack(lt, [
        { t: 0.0, mood: 'grin', hammerSwing: 1.0, sweat: true, squash: 0 },
        { t: 1.8, mood: 'grin', hammerSwing: 1.15, sweat: true, squash: 0.04 },
        { t: 3.4, mood: 'grin', hammerSwing: 0.9, sweat: true, squash: 0 },
      ]);
      drawBuilder(ctx, { x: W * 0.5, y: 1095, scale: 1.48, seed: 1 }, act, t);
    },

    // 2. COASTAL FAREWELL: Heroes sail away on attack boat; Builder waves joyfully -> arm droops sadly!
    s02_coastalBoat(ctx, lt, t) {
      craftDockDiorama(ctx, {}, t);
      // Wooden Attack Boat sailing slowly right with Barbarian, Archer & Giant aboard!
      const boatX = 500 + lt * 26;
      const bob = Math.sin(t * 3.4) * 6;
      ctx.save();
      ctx.translate(boatX, 558 + bob);
      // Heroes riding in the boat
      drawBarbarian(ctx, { x: -52, y: 12, scale: 0.44 }, { cheer: true }, t);
      drawArcher(ctx, { x: 8, y: 12, scale: 0.44 }, { cheer: true }, t);
      drawGiant(ctx, { x: 68, y: 18, scale: 0.44 }, { cheer: true }, t);
      // Wooden boat hull
      craftPaperPiece(ctx, (p) => {
        p.moveTo(-116, -24); p.lineTo(116, -24); p.lineTo(90, 44); p.lineTo(-90, 44); p.closePath();
      }, { fill: '#9C6634', lightFill: '#BC844A', darkFill: '#6E421C', rimWidth: 2.2, outlineW: 1.9 });
      ctx.restore();

      const act = emotionTrack(lt, [
        { t: 0.0, mood: 'wave', squash: 0 },
        { t: 1.75, mood: 'wave', squash: 0 },
        { t: 2.1, mood: 'sadWave', headDroop: 0.7, squash: -0.04 },
        { t: 3.4, mood: 'sadWave', headDroop: 1.0, squash: -0.05 },
      ]);
      drawBuilder(ctx, { x: 215, y: 815, scale: 0.86, seed: 2 }, act, t);
    },

    // 3. VILLAGE UPGRADE: Scaffolding + floating "3d 00h" timer + Builder working hard!
    s03_villageUpgrade(ctx, lt, t) {
      craftVillageDiorama(ctx, { scaffold: true }, t);
      craftParticles(ctx, 'timerTag', t, { x: 562, y: 556, label: '3d 00h' });
      drawBuilder(ctx, { x: 245, y: 845, scale: 0.96, seed: 3 }, {
        mood: 'grin', hammerSwing: 1.1, sweat: true,
      }, t);
    },

    // 4. NIGHT CAMPFIRE & MIDNIGHT WORK: Heroes snoozing beside campfire while Builder works alone!
    s04_nightCampfire(ctx, lt, t) {
      craftVillageDiorama(ctx, { night: true, scaffold: true, lantern: true }, t);
      if (lt < 1.8) {
        // Flickering campfire in middle of dirt path + Barbarian & Giant snoozing!
        const fl = Math.sin(t * 14) * 5;
        const fg = ctx.createRadialGradient(360, 710, 10, 360, 710, 150);
        fg.addColorStop(0, 'rgba(255, 198, 68, 0.72)');
        fg.addColorStop(1, 'rgba(255, 140, 30, 0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(360, 710, 150, 0, Math.PI * 2); ctx.fill();
        craftPaperPiece(ctx, (p) => {
          p.moveTo(360, 646 - fl); p.quadraticCurveTo(394, 694, 376, 728);
          p.lineTo(344, 728); p.quadraticCurveTo(326, 694, 360, 646 - fl); p.closePath();
        }, { fill: '#FFAE24', lightFill: '#FFF478', darkFill: '#E64E12', rimWidth: 1.5, outlineW: 1.4 });
        craftParticles(ctx, 'fireEmbers', t, { x: 360, y: 690 });
        drawBarbarian(ctx, { x: 175, y: 716, scale: 0.72 }, { sleep: true }, t);
        drawGiant(ctx, { x: 548, y: 716, scale: 0.72 }, { sleep: true }, t);
      } else {
        // Cut to Builder working alone under glowing lantern!
        drawBuilder(ctx, { x: 345, y: 925, scale: 1.18, seed: 4 }, {
          mood: 'tired', hammerSwing: 0.65, sweat: true,
        }, t);
      }
    },

    // 5. BATTLEFIELD VICTORY: Giant, Barbarian hoisting golden trophy & Archer cheering in smoke!
    s05_battleTrophy(ctx, lt, t) {
      // Smoky battle sky + grassy hill + rising charcoal smoke plumes + torches
      const sk = ctx.createLinearGradient(0, 0, 0, 560);
      sk.addColorStop(0, '#9E9A8C'); sk.addColorStop(1, '#E6D8BC');
      ctx.fillStyle = sk; ctx.fillRect(0, 0, W, 560);
      craftParticles(ctx, 'smokePlumes', t, {});
      // Rolling battlefield hill
      const hg = ctx.createLinearGradient(0, 440, 0, H);
      hg.addColorStop(0, '#7EB42C'); hg.addColorStop(1, '#4C7E18');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.moveTo(0, 478); ctx.quadraticCurveTo(220, 408, 380, 456);
      ctx.quadraticCurveTo(560, 388, W, 446); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      // Glowing battle flames behind heroes
      for (const fx of [200, 510]) {
        craftPaperPiece(ctx, (p) => {
          p.moveTo(fx, 488); p.lineTo(fx + 26, 548); p.lineTo(fx - 26, 548); p.closePath();
        }, { fill: '#FFAE22', lightFill: '#FFF074', darkFill: '#E64612', rimWidth: 1.2, outlineW: 1.2 });
      }
      drawGiant(ctx, { x: 164, y: 858, scale: 0.86 }, { cheer: true }, t);
      drawBarbarian(ctx, { x: 368, y: 856, scale: 0.88 }, { cheer: true, trophy: true }, t);
      drawArcher(ctx, { x: 564, y: 856, scale: 0.82 }, { cheer: true }, t);
    },

    // 6. GEMS & EXHAUSTED KNEEL: Emerald gems rain down + shockwave + tired Builder collapses!
    s06_gemsExhausted(ctx, lt, t) {
      craftVillageDiorama(ctx, { scaffold: true }, t);
      craftParticles(ctx, 'shockwaveRing', t, { x: 556, y: 540 });
      craftParticles(ctx, 'gems', t, { x: 510, spread: 240, count: 7 });
      craftParticles(ctx, 'timerTag', t, { x: 586, y: 660, label: '2d 23h' });
      const act = emotionTrack(lt, [
        { t: 0.0, mood: 'tired', kneel: false, sweat: true, headDroop: 0.4 },
        { t: 1.5, mood: 'kneel', kneel: true, sweat: true, headDroop: 0.85, squash: -0.06 },
        { t: 3.4, mood: 'kneel', kneel: true, sweat: true, headDroop: 1.0, squash: -0.08 },
      ]);
      drawBuilder(ctx, { x: 315, y: 888, scale: 1.08, seed: 6 }, act, t);
    },

    // 7. ABANDONED NOSTALGIC VILLAGE: Years pass, sepia desaturation, cobwebs & floating dust motes!
    s07_abandonedVillage(ctx, lt, t) {
      craftVillageDiorama(ctx, { abandoned: true }, t);
      craftParticles(ctx, 'dustMotes', t, { seed: 91 });
    },

    // 8. EMOTIONAL FINALE: Builder sitting faithfully by cobwebbed hut, fingers interlaced -> tender smile!
    s08_waitingFinale(ctx, lt, t) {
      craftVillageDiorama(ctx, { abandoned: true, lantern: true }, t);
      craftParticles(ctx, 'dustMotes', t, { seed: 118 });
      const act = emotionTrack(lt, [
        { t: 0.0, mood: 'waiting', clasp: true, headDroop: 0.45 },
        { t: 1.6, mood: 'tender', clasp: true, headDroop: 0.25 },
        { t: 3.8, mood: 'tender', clasp: true, headDroop: 0.2 },
      ]);
      drawBuilder(ctx, { x: W * 0.5, y: 905, scale: 1.24, seed: 8 }, act, t);
    },
  };
})();
