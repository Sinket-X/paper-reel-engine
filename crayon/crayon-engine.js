// ============================================================================
// CRAYON STORYBOOK ENGINE v2 — bold-outline crayon storybook reels:
// REAL-HUMAN jointed characters (neck/shoulders/elbows/knees, colored iris,
// lips, ears, side-part hair, stubble), painterly crayon backgrounds,
// bokeh night skies, film grain + vignette + dreamy glow, torn-white caption
// strips with crimson keyword, yellow hook tag + red PART badge, configurable
// watermark, and torn-line / blur-dissolve / whip / push transitions.
(function () {
  const W = 720;
  const H = 1280;

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function adjustHex(hex, amt) {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    const num = parseInt(c, 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + amt));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
    const b = Math.min(255, Math.max(0, (num & 0x00ff) + amt));
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  const OUTLINE = '#3E322C';
  const rad = (d) => (d * Math.PI) / 180;

  // ---- static texture caches -------------------------------------------------
  const staticCache = new Map();
  function getStatic(key, w, h, drawFn) {
    let c = staticCache.get(key);
    if (!c) {
      c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      drawFn(c.getContext('2d'), w, h);
      staticCache.set(key, c);
    }
    return c;
  }

  // Dense crosshatched paper weave — the watercolor-canvas texture that
  // covers every frame in the reference reels (two diagonal strokes families
  // + fiber dots, drawn with overlay blending at finish).
  function paperWeaveCanvas() {
    return getStatic('weave', W, H, (b, w, h) => {
      const rng = mulberry32(40404);
      b.lineCap = 'round';
      // family 1: +45 deg light strokes
      for (let i = 0; i < 2600; i++) {
        const x = rng() * w;
        const y = rng() * h;
        const len = 6 + rng() * 16;
        const a = Math.PI / 4 + (rng() - 0.5) * 0.14;
        b.strokeStyle = `rgba(255, 252, 242, ${(0.05 + rng() * 0.07).toFixed(3)})`;
        b.lineWidth = 1 + rng() * 1.6;
        b.beginPath();
        b.moveTo(x, y);
        b.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
        b.stroke();
      }
      // family 2: -45 deg dark strokes
      for (let i = 0; i < 2600; i++) {
        const x = rng() * w;
        const y = rng() * h;
        const len = 6 + rng() * 16;
        const a = -Math.PI / 4 + (rng() - 0.5) * 0.14;
        b.strokeStyle = `rgba(58, 42, 30, ${(0.04 + rng() * 0.06).toFixed(3)})`;
        b.lineWidth = 1 + rng() * 1.6;
        b.beginPath();
        b.moveTo(x, y);
        b.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
        b.stroke();
      }
      // fiber dots
      for (let i = 0; i < 5200; i++) {
        const x = rng() * w;
        const y = rng() * h;
        const dark = rng() > 0.55;
        b.fillStyle = dark
          ? `rgba(52, 38, 28, ${(0.03 + rng() * 0.05).toFixed(3)})`
          : `rgba(255, 253, 244, ${(0.03 + rng() * 0.05).toFixed(3)})`;
        b.beginPath();
        b.arc(x, y, 0.6 + rng() * 1.3, 0, Math.PI * 2);
        b.fill();
      }
    });
  }

  // Wet blotches (organic stains like the burrow floor)
  function blotchCanvas(key, seed, col, n = 9) {
    return getStatic(key, W, H, (b) => {
      const rng = mulberry32(seed);
      for (let i = 0; i < n; i++) {
        const x = rng() * W;
        const y = H * 0.55 + rng() * H * 0.45;
        const r = 30 + rng() * 90;
        const g = b.createRadialGradient(x, y, 2, x, y, r);
        g.addColorStop(0, col.replace('A', (0.10 + rng() * 0.10).toFixed(3)));
        g.addColorStop(1, col.replace('A', '0'));
        b.fillStyle = g;
        b.beginPath();
        b.ellipse(x, y, r, r * (0.55 + rng() * 0.4), rng() * 3, 0, Math.PI * 2);
        b.fill();
      }
    });
  }

  function grainCanvas() {
    return getStatic('grain', W, H, (b, w, h) => {
      const rng = mulberry32(31337);
      const img = b.createImageData(w, h);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = 118 + rng() * 74;
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 22;
      }
      b.putImageData(img, 0, 0);
    });
  }

  function crayonTexCanvas(key, seed, strokeA, darkA) {
    return getStatic(key, W, H, (b) => {
      const rng = mulberry32(seed);
      b.lineCap = 'round';
      for (let i = 0; i < 150; i++) {
        const x = rng() * W;
        const y = rng() * H;
        const len = 30 + rng() * 130;
        const ang = (-0.35 + (rng() - 0.5) * 0.5) * Math.PI;
        const dark = rng() > 0.5;
        b.strokeStyle = dark
          ? `rgba(44, 36, 58, ${(rng() * darkA).toFixed(3)})`
          : `rgba(255, 252, 240, ${(rng() * strokeA).toFixed(3)})`;
        b.lineWidth = 5 + rng() * 14;
        b.beginPath();
        b.moveTo(x, y);
        b.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
        b.stroke();
      }
    });
  }

  function applyStorybookFinish(ctx, t) {
    // soft warm glow bloom
    const g = ctx.createRadialGradient(W * 0.5, H * 0.42, W * 0.1, W * 0.5, H * 0.45, W * 0.85);
    g.addColorStop(0, 'rgba(255, 246, 224, 0.06)');
    g.addColorStop(1, 'rgba(255, 246, 224, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // THE paper-weave canvas texture over everything (overlay-style)
    ctx.save();
    ctx.globalAlpha = 0.62;
    ctx.globalCompositeOperation = 'overlay';
    ctx.drawImage(paperWeaveCanvas(), 0, 0);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.30;
    ctx.drawImage(paperWeaveCanvas(), 0, 0);
    ctx.restore();
    // warm muted color grade (mustard film print)
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgba(236, 214, 178, 0.20)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = 'rgba(255, 226, 176, 0.14)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    // film grain with subtle shimmer
    ctx.save();
    ctx.globalAlpha = 0.55;
    const ox = Math.floor((t * 7) % 5) - 2;
    const oy = Math.floor((t * 11) % 5) - 2;
    ctx.drawImage(grainCanvas(), ox, oy);
    ctx.restore();
    // heavy vignette (edges + corners pull in warm brown)
    const rg = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.30, W * 0.5, H * 0.5, W * 0.92);
    rg.addColorStop(0, 'rgba(30, 18, 12, 0)');
    rg.addColorStop(0.72, 'rgba(30, 18, 12, 0.14)');
    rg.addColorStop(1, 'rgba(26, 14, 10, 0.52)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);
    const lg = ctx.createLinearGradient(0, 0, 0, H);
    lg.addColorStop(0, 'rgba(28, 18, 14, 0.20)');
    lg.addColorStop(0.22, 'rgba(28, 18, 14, 0)');
    lg.addColorStop(0.85, 'rgba(28, 18, 14, 0)');
    lg.addColorStop(1, 'rgba(28, 18, 14, 0.30)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H);
  }

  // ---- scene backdrop helpers ------------------------------------------------
  function toonStage(ctx, top, bottom, seed, floorY = 0, floorColor = null) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(crayonTexCanvas(`tex_${seed}`, seed, 0.10, 0.05), 0, 0);
    if (floorY > 0 && floorColor) {
      ctx.fillStyle = floorColor;
      ctx.fillRect(0, floorY, W, H - floorY);
      const fg = ctx.createLinearGradient(0, floorY, 0, H);
      fg.addColorStop(0, 'rgba(0,0,0,0.16)');
      fg.addColorStop(0.4, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(0, floorY, W, H - floorY);
      ctx.drawImage(crayonTexCanvas(`texf_${seed}`, seed + 1, 0.12, 0.07), 0, floorY, W, H - floorY, 0, floorY, W, H - floorY);
    }
  }

  function checkeredFloor(ctx, floorY, a = '#EFE9F2', b = '#2A2436', tile = 74) {
    ctx.save();
    for (let row = 0; row < 8; row++) {
      const ry = floorY + row * tile * 0.55;
      const shrink = 1 + row * 0.06;
      for (let col = -1; col < 10; col++) {
        const rx = (col * tile - tile * 0.4) * shrink + (W - W * shrink) / 2;
        ctx.fillStyle = (row + col) % 2 === 0 ? a : b;
        ctx.fillRect(rx, ry, tile * shrink + 1, tile * 0.55 + 1);
      }
    }
    const fade = ctx.createLinearGradient(0, floorY, 0, H);
    fade.addColorStop(0, 'rgba(255,255,255,0.06)');
    fade.addColorStop(1, 'rgba(20,14,24,0.30)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();
  }

  function bokehNight(ctx, seed, moonX = 590, moonY = 150, tint = 'rgba(96, 78, 190,') {
    const rng = mulberry32(seed);
    for (let i = 0; i < 34; i++) {
      const bx = rng() * W;
      const by = rng() * H * 0.85;
      const r = 4 + rng() * 15;
      const a = 0.10 + rng() * 0.30;
      ctx.fillStyle = `${tint} ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const hg = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 130);
    hg.addColorStop(0, 'rgba(255, 244, 210, 0.35)');
    hg.addColorStop(1, 'rgba(255, 244, 210, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 130, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF2C8';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 40, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 14; i++) {
      const tx = rng() * W;
      const ty = rng() * H * 0.5;
      ctx.fillStyle = `rgba(255, 250, 224, ${0.3 + rng() * 0.5})`;
      ctx.beginPath();
      ctx.arc(tx, ty, 1.4 + rng() * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ---- bold-outline toon primitives ------------------------------------------
  function toonFill(ctx, pathFn, fill, opts = {}) {
    ctx.save();
    ctx.beginPath();
    pathFn(ctx);
    ctx.fillStyle = fill;
    ctx.fill();
    if (opts.outline !== false) {
      ctx.strokeStyle = opts.outlineColor || OUTLINE;
      ctx.lineWidth = opts.outlineW || 3.2;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  const rr = (c, x, y, w, h, r) => {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
  };
  const ell = (c, x, y, rx, ry, rot = 0) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  };
  const caps = (c, x0, y0, x1, y1, w0, w1) => {
    const ang = Math.atan2(y1 - y0, x1 - x0);
    const nx = Math.cos(ang + Math.PI / 2);
    const ny = Math.sin(ang + Math.PI / 2);
    c.beginPath();
    c.moveTo(x0 + nx * w0, y0 + ny * w0);
    c.lineTo(x1 + nx * w1, y1 + ny * w1);
    c.arc(x1, y1, w1, ang + Math.PI / 2, ang - Math.PI / 2, true);
    c.lineTo(x0 - nx * w0, y0 - ny * w0);
    c.arc(x0, y0, w0, ang - Math.PI / 2, ang + Math.PI / 2, true);
    c.closePath();
  };

  // ============================================================================
  // REAL-HUMAN CARTOON CHARACTER v2
  // Jointed body (neck, shoulders, elbows, wrists, hips, knees), natural
  // proportions (~7 heads), colored iris, brows, nose, lips, ears, side-part
  // hair / bun / kid styles, stubble, glasses — all in bold crayon outline.
  // cfg: { x, y, scale, skin, hair, hairstyle, top, topColor, pantsColor,
  //        shoeColor, iris, stubble, glasses, child, seed }
  // pose: { mood, walk, run, lookX, lookY, headTilt, browLift, armL, armR,
  //         elbowL, elbowR, eyesClosed, cry, kneel, sit, tilt,
  //         rightProp, leftProp, prop2 }
  // ============================================================================
  function drawHumanChar(ctx, cfg = {}, pose = {}, t = 0) {
    const x = cfg.x ?? 360;
    const yBase = cfg.y ?? 1060;
    const s = cfg.scale ?? 1;
    const child = cfg.child || false;
    const skin = cfg.skin || '#F6CBA6';
    const hair = cfg.hair || '#5B3A24';
    const topColor = cfg.topColor || '#4C74C8';
    const pantsColor = cfg.pantsColor || '#3A3348';
    const shoeColor = cfg.shoeColor || '#26222E';
    const iris = cfg.iris || '#5E7E96';
    const hairstyle = cfg.hairstyle || 'elon';
    const top = cfg.top || 'tee';
    const seed = cfg.seed ?? 1;

    const mood = pose.mood || 'neutral';
    const lookX = (pose.lookX ?? 0) * 2.2;
    const lookY = (pose.lookY ?? 0) * 1.8;
    const walking = pose.walk || pose.run;

    // ---- skeleton (unscaled units, feet at yBase) ----
    const SK = child
      ? { head: 226, neck: 202, sho: 186, hip: 118, knee: 60, ankle: 10, shoW: 36, headR: 40, legW: 13, armW: 10, hairT: 264 }
      : { head: 296, neck: 258, sho: 240, hip: 148, knee: 76, ankle: 12, shoW: 54, headR: 46, legW: 17, armW: 13, hairT: 340 };

    const blinkPhase = (t * 0.31 + seed * 0.7) % 1;
    const blink = pose.eyesClosed || (blinkPhase > 0.93 && blinkPhase < 0.985);
    const runAmp = pose.run ? 1.7 : 1;
    const cadence = pose.run ? 7.4 : 5.0;
    const bounce = walking ? Math.abs(Math.sin(t * cadence + seed)) * (pose.run ? 9 : 5.5) : Math.sin(t * 2.1 + seed) * 2;
    const bob = -bounce;

    ctx.save();
    ctx.translate(x, yBase + bob * s);
    if (pose.tilt) ctx.rotate(rad(pose.tilt));
    ctx.scale(s, s);

    // ground shadow
    ctx.fillStyle = 'rgba(22, 14, 26, 0.20)';
    ell(ctx, 0, 3, SK.shoW * 1.5, 9);
    ctx.fill();

    // painted halo glow behind dark-scene characters (reference bunk glow)
    if (cfg.halo) {
      const hg = ctx.createRadialGradient(0, -SK.head * 0.62, 10, 0, -SK.head * 0.62, SK.head * 1.35);
      hg.addColorStop(0, 'rgba(255, 248, 230, 0.16)');
      hg.addColorStop(1, 'rgba(255, 248, 230, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(0, -SK.head * 0.62, SK.head * 1.35, 0, Math.PI * 2);
      ctx.fill();
    }

    const sw = pose.walk ? Math.sin(t * cadence + seed) * 15 * runAmp : 0;
    const sw2 = pose.walk ? Math.sin(t * cadence + seed + Math.PI) * 15 * runAmp : 0;
    const kneel = pose.kneel ? 1 : 0;
    const sitY = pose.sit ? 62 : 0; // hips lower when sitting (legs forward handled via pose)

    // ---- legs: hip → knee → ankle (jointed, taper) ----
    const leg = (side, swing, back) => {
      const hx = side * 14;
      const hy = -SK.hip + sitY;
      const kx = hx + swing * 0.5 + side * 3;
      const ky = hy + (SK.hip - SK.knee) * (kneel ? 0.55 : 1);
      const ax = hx + swing;
      const ay = -SK.ankle - (kneel ? 26 : 0);
      toonFill(ctx, (c) => caps(c, hx, hy, kx, ky, SK.legW, SK.legW * 0.82), pantsColor);
      toonFill(ctx, (c) => caps(c, kx, ky, ax, ay, SK.legW * 0.82, SK.legW * 0.6), pantsColor);
      // shoe
      toonFill(ctx, (c) => {
        c.moveTo(ax - 15, ay + 8);
        c.quadraticCurveTo(ax - 16, ay - 6, ax - 4, ay - 6);
        c.quadraticCurveTo(ax + 18, ay - 5, ax + 19, ay + 2);
        c.quadraticCurveTo(ax + 20, ay + 9, ax + 12, ay + 9);
        c.closePath();
      }, shoeColor, { outlineW: 3 });
    };
    leg(-1, sw2, true);
    leg(1, sw, false);

    // ---- torso: hips → shoulders (trapezoid, jacket/tee variants) ----
    const torso = (c) => {
      c.moveTo(-SK.shoW, -SK.sho);
      c.quadraticCurveTo(-SK.shoW - 6, -SK.sho + 26, -24, -SK.hip - 6);
      c.lineTo(-20, -SK.hip + sitY);
      c.lineTo(20, -SK.hip + sitY);
      c.lineTo(24, -SK.hip - 6);
      c.quadraticCurveTo(SK.shoW + 6, -SK.sho + 26, SK.shoW, -SK.sho);
      c.quadraticCurveTo(0, -SK.sho - 14, -SK.shoW, -SK.sho);
      c.closePath();
    };
    toonFill(ctx, torso, topColor);
    // crayon side shade
    ctx.save();
    ctx.globalAlpha = 0.15;
    toonFill(ctx, (c) => {
      c.moveTo(SK.shoW * 0.25, -SK.sho - 8);
      c.quadraticCurveTo(SK.shoW + 5, -SK.sho + 30, 24, -SK.hip);
      c.lineTo(10, -SK.hip);
      c.quadraticCurveTo(SK.shoW * 0.3, -SK.sho + 24, SK.shoW * 0.35, -SK.sho - 6);
      c.closePath();
    }, '#1E1826', { outline: false });
    ctx.restore();
    // jacket open line + inner tee
    if (top === 'jacket') {
      toonFill(ctx, (c) => {
        c.moveTo(-9, -SK.sho - 2);
        c.lineTo(9, -SK.sho - 2);
        c.lineTo(7, -SK.hip + 2);
        c.lineTo(-7, -SK.hip + 2);
        c.closePath();
      }, adjustHex(topColor, -46), { outlineW: 2.4 });
      ctx.strokeStyle = 'rgba(255,252,240,0.4)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-10, -SK.sho); ctx.lineTo(-6, -SK.hip);
      ctx.moveTo(10, -SK.sho); ctx.lineTo(6, -SK.hip);
      ctx.stroke();
    } else if (top === 'hoodie') {
      toonFill(ctx, (c) => ell(c, 0, -SK.sho - 2, SK.shoW * 0.72, 16), adjustHex(topColor, -26));
      ctx.strokeStyle = 'rgba(255,252,240,0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-8, -SK.sho + 16); ctx.lineTo(-8, -SK.sho + 44);
      ctx.moveTo(8, -SK.sho + 16); ctx.lineTo(8, -SK.sho + 44);
      ctx.stroke();
    } else if (top === 'shirt') {
      ctx.strokeStyle = 'rgba(255,252,240,0.45)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -SK.sho + 4); ctx.lineTo(0, -SK.hip - 4);
      ctx.stroke();
    }

    // ---- arms: shoulder → elbow → wrist → hand ----
    const arm = (side, deg, elbowDeg, propFn) => {
      const sx = side * (SK.shoW - 2);
      const sy = -SK.sho + 6;
      const a1 = rad(90 + side * deg);
      const ex = sx + Math.cos(a1) * (SK.sho - SK.hip) * 0.62;
      const ey = sy + Math.sin(a1) * (SK.sho - SK.hip) * 0.62;
      const a2 = a1 + rad(side * (elbowDeg ?? -16));
      const wx = ex + Math.cos(a2) * (SK.sho - SK.hip) * 0.58;
      const wy = ey + Math.sin(a2) * (SK.sho - SK.hip) * 0.58;
      const sleeve = top === 'jacket' ? topColor : topColor;
      toonFill(ctx, (c) => caps(c, sx, sy, ex, ey, SK.armW + 1.5, SK.armW - 0.5), sleeve);
      toonFill(ctx, (c) => caps(c, ex, ey, wx, wy, SK.armW - 0.5, SK.armW - 2), skin);
      // mitten hand with thumb bump
      toonFill(ctx, (c) => {
        const ha = a2 + Math.PI / 2;
        c.ellipse(wx + Math.cos(ha) * 5, wy + Math.sin(ha) * 5, SK.armW * 0.55 + 7, SK.armW * 0.55 + 8.5, ha, 0, Math.PI * 2);
      }, skin);
      if (propFn) {
        ctx.save();
        propFn(ctx, wx, wy, a2);
        ctx.restore();
      }
      return { wx, wy, ex, ey };
    };
    const armLSwing = pose.walk ? -sw * 0.55 : 0;
    const armRSwing = pose.walk ? sw * 0.55 : 0;
    arm(-1, (pose.armL ?? 8) + armLSwing, pose.elbowL ?? 12, pose.leftProp);
    arm(1, (pose.armR ?? 8) + armRSwing, pose.elbowR ?? 12, pose.rightProp);

    // ---- neck ----
    toonFill(ctx, (c) => caps(c, -9, -SK.neck - 8, 9, -SK.neck + 6, 10, 9), adjustHex(skin, -14));

    // ---- head ----
    ctx.save();
    const hy = -SK.head;
    if (pose.headTilt) {
      ctx.translate(0, hy + SK.headR);
      ctx.rotate(rad(pose.headTilt));
      ctx.translate(0, -(hy + SK.headR));
    }

    // ears
    for (const side of [-1, 1]) {
      toonFill(ctx, (c) => ell(c, side * (SK.headR + 1), hy + 4, 6.5, 9.5), adjustHex(skin, -12), { outlineW: 2.6 });
    }

    // face shape: rounded skull + softer jaw/chin
    toonFill(ctx, (c) => {
      c.moveTo(-SK.headR, hy - 4);
      c.quadraticCurveTo(-SK.headR - 2, hy - SK.headR - 6, 0, hy - SK.headR - 4);
      c.quadraticCurveTo(SK.headR + 2, hy - SK.headR - 6, SK.headR, hy - 4);
      c.quadraticCurveTo(SK.headR - 2, hy + SK.headR - 8, SK.headR * 0.5, hy + SK.headR - 2);
      c.quadraticCurveTo(0, hy + SK.headR + 4, -SK.headR * 0.5, hy + SK.headR - 2);
      c.quadraticCurveTo(-SK.headR + 2, hy + SK.headR - 8, -SK.headR, hy - 4);
      c.closePath();
    }, skin);

    // hair — Elon side-part / kid / bun / curly / short
    if (hairstyle === 'elon') {
      toonFill(ctx, (c) => {
        c.moveTo(-SK.headR - 2, hy - 2);
        c.quadraticCurveTo(-SK.headR - 4, hy - SK.headR - 8, -4, hy - SK.headR - 6);
        c.quadraticCurveTo(SK.headR + 2, hy - SK.headR - 8, SK.headR + 2, hy - 4);
        c.quadraticCurveTo(SK.headR - 6, hy - 8, SK.headR * 0.4, hy - SK.headR + 8);
        c.quadraticCurveTo(-SK.headR * 0.3, hy - SK.headR + 14, -SK.headR - 2, hy - 2);
        c.closePath();
      }, hair);
      // side-part strand detail
      ctx.strokeStyle = adjustHex(hair, -30);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-SK.headR * 0.4, hy - SK.headR + 4);
      ctx.quadraticCurveTo(SK.headR * 0.2, hy - SK.headR + 2, SK.headR * 0.72, hy - 6);
      ctx.stroke();
    } else if (hairstyle === 'kid') {
      toonFill(ctx, (c) => {
        c.moveTo(-SK.headR - 2, hy);
        c.quadraticCurveTo(-SK.headR - 6, hy - SK.headR - 12, 0, hy - SK.headR - 8);
        c.quadraticCurveTo(SK.headR + 6, hy - SK.headR - 12, SK.headR + 2, hy);
        c.quadraticCurveTo(SK.headR * 0.5, hy - SK.headR + 6, SK.headR * 0.15, hy - SK.headR + 2);
        c.quadraticCurveTo(-SK.headR * 0.45, hy - SK.headR + 8, -SK.headR - 2, hy);
        c.closePath();
      }, hair);
      // little cowlick
      ctx.strokeStyle = hair;
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, hy - SK.headR - 6);
      ctx.quadraticCurveTo(-8, hy - SK.headR - 16, -14, hy - SK.headR - 14);
      ctx.stroke();
    } else if (hairstyle === 'bun') {
      toonFill(ctx, (c) => ell(c, 0, hy - SK.headR - 12, 14, 13), hair);
      toonFill(ctx, (c) => {
        c.moveTo(-SK.headR - 2, hy);
        c.quadraticCurveTo(-SK.headR - 4, hy - SK.headR - 10, 0, hy - SK.headR - 6);
        c.quadraticCurveTo(SK.headR + 4, hy - SK.headR - 10, SK.headR + 2, hy);
        c.quadraticCurveTo(SK.headR * 0.4, hy - SK.headR + 10, 0, hy - SK.headR + 6);
        c.quadraticCurveTo(-SK.headR * 0.4, hy - SK.headR + 10, -SK.headR - 2, hy);
        c.closePath();
      }, hair);
    } else if (hairstyle === 'curly') {
      const rngH = mulberry32(seed * 7 + 1);
      for (let i = 0; i < 9; i++) {
        const ang = Math.PI + (i / 8) * Math.PI;
        const hx2 = Math.cos(ang) * SK.headR * 0.9;
        const hy2 = hy - 4 + Math.sin(ang) * SK.headR * 0.95;
        toonFill(ctx, (c) => ell(c, hx2, hy2, 12, 12), hair, { outlineW: 2.6 });
      }
    } else if (hairstyle === 'elder') {
      // balding elder: side puffs, wispy strands, broad hairline
      toonFill(ctx, (c) => {
        c.moveTo(-SK.headR - 2, hy + 2);
        c.quadraticCurveTo(-SK.headR - 7, hy - SK.headR * 0.5, -SK.headR * 0.74, hy - SK.headR * 0.7);
        c.quadraticCurveTo(-SK.headR * 0.3, hy - SK.headR * 0.8, 0, hy - SK.headR * 0.76);
        c.quadraticCurveTo(SK.headR * 0.3, hy - SK.headR * 0.8, SK.headR * 0.74, hy - SK.headR * 0.7);
        c.quadraticCurveTo(SK.headR + 7, hy - SK.headR * 0.5, SK.headR + 2, hy + 2);
        c.quadraticCurveTo(SK.headR * 0.62, hy - SK.headR * 0.4, SK.headR * 0.3, hy - SK.headR * 0.48);
        c.quadraticCurveTo(-SK.headR * 0.42, hy - SK.headR * 0.56, -SK.headR - 2, hy + 2);
        c.closePath();
      }, hair);
      ctx.strokeStyle = adjustHex(hair, -14);
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-SK.headR * 0.2, hy - SK.headR * 0.74);
      ctx.quadraticCurveTo(-SK.headR * 0.1, hy - SK.headR * 0.9, -SK.headR * 0.26, hy - SK.headR * 0.92);
      ctx.moveTo(SK.headR * 0.3, hy - SK.headR * 0.7);
      ctx.quadraticCurveTo(SK.headR * 0.42, hy - SK.headR * 0.86, SK.headR * 0.56, hy - SK.headR * 0.82);
      ctx.stroke();
    } else if (hairstyle === 'short') {
      toonFill(ctx, (c) => {
        c.moveTo(-SK.headR - 1, hy - 6);
        c.quadraticCurveTo(-SK.headR - 3, hy - SK.headR - 8, 0, hy - SK.headR - 6);
        c.quadraticCurveTo(SK.headR + 3, hy - SK.headR - 8, SK.headR + 1, hy - 6);
        c.quadraticCurveTo(SK.headR * 0.5, hy - SK.headR + 4, -SK.headR * 0.1, hy - SK.headR + 2);
        c.quadraticCurveTo(-SK.headR * 0.55, hy - SK.headR + 6, -SK.headR - 1, hy - 6);
        c.closePath();
      }, hair);
    }

    // ---- eyes: white almond + colored iris + pupil + highlight ----
    const eyY = hy - 2;
    const ER = SK.headR; // proportional face scale
    for (const side of [-1, 1]) {
      const ex = side * ER * 0.30;
      if (blink) {
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - ER * 0.21, eyY + 1);
        ctx.quadraticCurveTo(ex, eyY + 5, ex + ER * 0.21, eyY + 1);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#FFFFFF';
        ell(ctx, ex, eyY, ER * 0.235, ER * 0.275);
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.8;
        ctx.stroke();
        const px = ex + lookX;
        const py = eyY + lookY;
        ctx.fillStyle = iris;
        ctx.beginPath();
        ctx.arc(px, py, ER * 0.125, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#241C2C';
        ctx.beginPath();
        ctx.arc(px, py, ER * 0.062, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(px - ER * 0.045, py - ER * 0.055, ER * 0.042, 0, Math.PI * 2);
        ctx.fill();
        // upper lid
        ctx.strokeStyle = 'rgba(46, 38, 52, 0.65)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(ex, eyY + 3, ER * 0.245, Math.PI * 1.18, Math.PI * 1.82);
        ctx.stroke();
      }
      // brows — tapered, hair colored, mood-angled
      const B = {
        neutral: [-13, -12, -13], happy: [-12, -16, -12], laugh: [-11, -17, -11],
        sad: [-9, -14, -17], cry: [-8, -14, -17], shock: [-16, -22, -16],
        angry: [-7, -11, -15], grit: [-7, -10, -15], determined: [-8, -11, -15],
        worried: [-16, -14, -9], sleep: [-11, -11, -11], smug: [-11, -15, -11],
      }[mood] || [-13, -12, -13];
      ctx.strokeStyle = hair === skin ? OUTLINE : adjustHex(hair, -18);
      ctx.lineWidth = 5.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - side * ER * 0.20, eyY + B[0]);
      ctx.quadraticCurveTo(ex, eyY + B[1] - (pose.browLift ?? 0), ex + side * ER * 0.20, eyY + B[2]);
      ctx.stroke();
    }

    // painted blush cheeks + forehead/nose highlight (soft pastel)
    ctx.fillStyle = 'rgba(224, 138, 110, 0.16)';
    for (const side of [-1, 1]) {
      ell(ctx, side * ER * 0.42, eyY + ER * 0.30, ER * 0.17, ER * 0.115);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255, 244, 220, 0.22)';
    ell(ctx, -ER * 0.12, hy - ER * 0.42, ER * 0.34, ER * 0.20, -0.2);
    ctx.fill();
    ell(ctx, ER * 0.14, eyY + ER * 0.34, ER * 0.16, ER * 0.10);
    ctx.fill();

    // nose — bridge + nostril curve
    ctx.strokeStyle = 'rgba(120, 74, 52, 0.7)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, hy + 6);
    ctx.quadraticCurveTo(3.5, hy + 13, 1, hy + 17);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(1, hy + 18, 2.1, 0.1, Math.PI - 0.2);
    ctx.stroke();

    // stubble (adults)
    if (cfg.stubble) {
      ctx.fillStyle = 'rgba(46, 38, 52, 0.26)';
      const sr = mulberry32(seed * 13 + 5);
      for (let i = 0; i < 46; i++) {
        const bx = (sr() - 0.5) * (SK.headR * 1.7);
        const by = hy + SK.headR * 0.42 + sr() * (SK.headR * 0.5);
        if (Math.abs(bx) < 10 && by < hy + SK.headR * 0.62) continue;
        ctx.beginPath();
        ctx.arc(bx, by, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // glasses
    if (cfg.glasses) {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      for (const side of [-1, 1]) {
        rr(ctx, side * 12.5 - 11, eyY - 10, 22, 20, 7);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(-2, eyY - 4); ctx.lineTo(2, eyY - 4);
      ctx.moveTo(-23, eyY - 3); ctx.lineTo(-SK.headR - 1, eyY - 1);
      ctx.moveTo(23, eyY - 3); ctx.lineTo(SK.headR + 1, eyY - 1);
      ctx.stroke();
    }

    // mouth — real lips: upper line, lower lip shade; moods
    const my = hy + SK.headR * 0.60;
    const MW = SK.headR * 0.30;
    ctx.lineCap = 'round';
    const LIP = cfg.lips || 'rgba(150, 74, 62, 0.9)';
    if (mood === 'laugh') {
      toonFill(ctx, (c) => {
        c.moveTo(-MW, my - 2);
        c.quadraticCurveTo(0, my - 5, MW, my - 2);
        c.quadraticCurveTo(MW * 0.85, my + 15, 0, my + 17);
        c.quadraticCurveTo(-MW * 0.85, my + 15, -MW, my - 2);
        c.closePath();
      }, '#7A2A2E');
      toonFill(ctx, (c) => {
        c.moveTo(-MW * 0.88, my - 1.5);
        c.quadraticCurveTo(0, my - 3.8, MW * 0.88, my - 1.5);
        c.lineTo(MW * 0.77, my + 3);
        c.quadraticCurveTo(0, my + 0.5, -MW * 0.77, my + 3);
        c.closePath();
      }, '#FFFFFF');
    } else if (mood === 'happy' || mood === 'smug') {
      toonFill(ctx, (c) => {
        c.moveTo(-MW * 0.77, my);
        c.quadraticCurveTo(0, my + 10, MW * 0.77, my);
        c.quadraticCurveTo(0, my + 4, -MW * 0.77, my);
        c.closePath();
      }, mood === 'smug' ? LIP : '#7A2A2E');
      ctx.strokeStyle = 'rgba(46,38,52,0.5)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-MW * 0.7, my + 1.5);
      ctx.quadraticCurveTo(0, my + 3, MW * 0.7, my + 1.5);
      ctx.stroke();
    } else if (mood === 'sad' || mood === 'cry' || mood === 'worried') {
      ctx.strokeStyle = LIP;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(-MW * 0.7, my + 4);
      ctx.quadraticCurveTo(0, my - 1, MW * 0.7, my + 4);
      ctx.stroke();
      // quiver
      ctx.strokeStyle = 'rgba(150, 74, 62, 0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-MW * 0.45, my + 7);
      ctx.quadraticCurveTo(0, my + 4, MW * 0.45, my + 7);
      ctx.stroke();
    } else if (mood === 'shock') {
      toonFill(ctx, (c) => ell(c, 0, my + 3, MW * 0.53, MW * 0.72), '#7A2A2E');
    } else if (mood === 'grit') {
      toonFill(ctx, (c) => rr(c, -MW * 0.83, my - 2, MW * 1.66, 8, 3.5), '#FFFFFF');
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-MW * 0.3, my - 2); ctx.lineTo(-MW * 0.3, my + 6);
      ctx.moveTo(MW * 0.3, my - 2); ctx.lineTo(MW * 0.3, my + 6);
      ctx.stroke();
    } else if (mood === 'angry') {
      ctx.strokeStyle = LIP;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(-MW * 0.77, my + 3);
      ctx.quadraticCurveTo(0, my + 7, MW * 0.77, my + 1);
      ctx.stroke();
    } else if (mood === 'sleep') {
      ctx.strokeStyle = LIP;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-MW * 0.3, my + 2);
      ctx.quadraticCurveTo(0, my + 6, MW * 0.3, my + 2);
      ctx.stroke();
    } else if (mood === 'determined') {
      ctx.strokeStyle = LIP;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(-MW * 0.7, my + 1);
      ctx.quadraticCurveTo(0, my + 4, MW * 0.7, my);
      ctx.stroke();
    } else {
      ctx.strokeStyle = LIP;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-MW * 0.6, my + 1);
      ctx.quadraticCurveTo(0, my + 4, MW * 0.6, my + 1);
      ctx.stroke();
    }

    // cry tears
    if (mood === 'cry') {
      ctx.fillStyle = 'rgba(120, 190, 255, 0.75)';
      for (const side of [-1, 1]) {
        const tearY = ((t * 55 + seed * 17 + (side + 1) * 9) % 24);
        ell(ctx, side * ER * 0.30, eyY + ER * 0.28 + tearY, 3.2, 5);
        ctx.fill();
      }
    }

    ctx.restore(); // head
    ctx.restore(); // char
  }

  // ============================================================================
  // TYPOGRAPHY — torn caption strip w/ crimson keyword (*word* syntax),
  // yellow hook tag, red PART badge, configurable watermark.
  // ============================================================================
  function drawTornCaption(ctx, phrase, prog, index, y = 1012) {
    // Reference-exact: snug white torn strip at ~78% height, chunky torn edges,
    // fixed crimson keyword (*word*), whole-strip spring pop, drop shadow.
    // NO per-word cycling — the keyword is red from the first frame.
    const parts = phrase.split(' ');
    const words = [];
    let redOn = false;
    for (const p of parts) {
      let w = p;
      let isRed = redOn;
      if (w[0] === '*') { redOn = true; isRed = true; w = w.slice(1); }
      if (w.length > 0 && w[w.length - 1] === '*') { redOn = false; isRed = true; w = w.slice(0, -1); }
      if (w.length > 0) words.push({ w, red: isRed });
    }
    ctx.save();
    ctx.font = '50px "Anton", sans-serif';
    const spaceW = ctx.measureText(' ').width;
    const totalW = words.reduce((a, o) => a + ctx.measureText(o.w).width, 0) + spaceW * (words.length - 1);
    const stripW = Math.min(W - 60, totalW + 56);
    const stripH = 84;
    const cx = W / 2;

    const rng = mulberry32(index * 977 + 5);
    ctx.save();
    ctx.translate(cx, y);
    // spring pop of the whole strip
    const pop = 1 - Math.pow(1 - Math.min(1, prog * 8), 3);
    const sc = 0.88 + 0.12 * pop;
    ctx.rotate(Math.sin(index * 2.3) * 0.016);
    ctx.scale(sc, sc);
    // torn path (chunky jagged top + bottom)
    ctx.beginPath();
    const hw = stripW / 2;
    ctx.moveTo(-hw, -stripH / 2 + 3);
    for (let i = 0; i <= 10; i++) ctx.lineTo(-hw + (stripW / 10) * i, -stripH / 2 + (rng() - 0.5) * 14);
    ctx.lineTo(hw, stripH / 2 - 3);
    for (let i = 10; i >= 0; i--) ctx.lineTo(-hw + (stripW / 10) * i, stripH / 2 + (rng() - 0.5) * 14);
    ctx.closePath();
    // drop shadow
    ctx.save();
    ctx.translate(5, 7);
    ctx.fillStyle = 'rgba(26, 16, 12, 0.30)';
    ctx.fill();
    ctx.restore();
    // torn fiber under-layer + top paper
    ctx.fillStyle = 'rgba(228, 219, 200, 0.9)';
    ctx.fill();
    ctx.save();
    ctx.translate(-2, -2);
    ctx.fillStyle = '#F7F3EA';
    ctx.fill();
    ctx.restore();
    // solid text: black + fixed crimson keyword
    ctx.font = '50px "Anton", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    let wx = -totalW / 2;
    for (const o of words) {
      const m = ctx.measureText(o.w).width;
      ctx.fillStyle = o.red ? '#C42020' : '#17121A';
      ctx.fillText(o.w, wx, 2);
      wx += m + spaceW;
    }
    ctx.restore();
    ctx.restore();
  }

  function drawHookTag(ctx, text, prog, opts = {}) {
    ctx.save();
    ctx.font = '36px "Anton", sans-serif';
    const tw = ctx.measureText(text).width;
    const w = tw + 46;
    const h = 60;
    const cx = opts.x ?? W / 2;
    const cy = opts.y ?? 100;
    const pop = 1 - Math.pow(1 - Math.min(1, prog * 4), 3);
    ctx.translate(cx, cy);
    ctx.rotate(rad(opts.tilt ?? -2.5));
    ctx.scale(pop, pop);
    ctx.fillStyle = 'rgba(28, 20, 34, 0.3)';
    rr(ctx, -w / 2 + 4, -h / 2 + 6, w, h, 10);
    ctx.fill();
    ctx.fillStyle = '#F2C51C';
    rr(ctx, -w / 2, -h / 2, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(46, 38, 52, 0.35)';
    ctx.lineWidth = 2;
    rr(ctx, -w / 2, -h / 2, w, h, 10);
    ctx.stroke();
    ctx.fillStyle = '#181218';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 3);
    ctx.restore();
  }

  function drawPartBadge(ctx, n, prog) {
    ctx.save();
    const pop = 1 - Math.pow(1 - Math.min(1, prog * 5), 3);
    ctx.translate(W / 2 + 132, 56);
    ctx.rotate(rad(8));
    ctx.scale(pop, pop);
    ctx.fillStyle = 'rgba(28, 20, 34, 0.3)';
    ctx.beginPath(); ctx.arc(3, 5, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#D8342C';
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#F7F3EA';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '17px "Anton", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PART', 0, -9);
    ctx.font = '23px "Anton", sans-serif';
    ctx.fillText(String(n), 0, 13);
    ctx.restore();
  }

  // ---- WATERMARK FEATURE (same style as the reels, own handle) --------------
  let WATERMARK_TEXT = '@SINKETX';
  function setWatermark(text) {
    if (text) WATERMARK_TEXT = String(text);
  }
  function drawWatermark(ctx, opts = {}) {
    ctx.save();
    ctx.globalAlpha = opts.alpha ?? 0.13;
    ctx.font = `${opts.size ?? 34}px "Anton", sans-serif`;
    ctx.fillStyle = opts.color || '#F7F3EA';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(WATERMARK_TEXT, opts.x ?? W / 2, opts.y ?? H * 0.688);
    ctx.restore();
  }

  // ============================================================================
  // TRANSITIONS — torn vertical line / blur dissolve / whip / push
  // ============================================================================
  function transitionTornV(ctx, canvasA, canvasB, p) {
    const q = Math.max(0, Math.min(1, p));
    ctx.drawImage(canvasB, 0, 0);
    const x = -30 + q * (W + 60);
    if (x < W) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, 0, W - x, H);
      ctx.clip();
      ctx.drawImage(canvasA, 0, 0);
      ctx.restore();
    }
    const rng = mulberry32(909);
    ctx.save();
    ctx.fillStyle = '#F7F3EA';
    ctx.beginPath();
    ctx.moveTo(x - 9, -10);
    for (let yy = -10; yy <= H + 10; yy += 26) ctx.lineTo(x - 9 + (rng() - 0.5) * 15, yy);
    for (let yy = H + 10; yy >= -10; yy -= 26) ctx.lineTo(x + 9 + (rng() - 0.5) * 15, yy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(46, 38, 52, 0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function transitionBlurMix(ctx, canvasA, canvasB, p) {
    const q = Math.max(0, Math.min(1, p));
    ctx.save();
    ctx.globalAlpha = 1 - q;
    ctx.filter = `blur(${(q * 10).toFixed(1)}px)`;
    ctx.drawImage(canvasA, 0, 0);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = q;
    ctx.filter = `blur(${((1 - q) * 10).toFixed(1)}px)`;
    ctx.drawImage(canvasB, 0, 0);
    ctx.restore();
    ctx.filter = 'none';
  }

  function transitionWhip(ctx, canvasA, canvasB, p) {
    const q = easeInOutCubic(Math.max(0, Math.min(1, p)));
    const bounce = p > 0.86 ? -Math.sin(((p - 0.86) / 0.14) * Math.PI) * 14 : 0;
    const xa = -q * 1.12 * W;
    const xb = (1 - q) * 1.12 * W + bounce;
    const blur = 2 + Math.sin(p * Math.PI) * 8;
    ctx.save();
    ctx.fillStyle = '#191220';
    ctx.fillRect(0, 0, W, H);
    ctx.filter = `blur(${(blur * 0.85).toFixed(1)}px)`;
    ctx.drawImage(canvasA, xa, 0);
    ctx.filter = `blur(${blur.toFixed(1)}px)`;
    ctx.drawImage(canvasB, xb, 0);
    ctx.filter = 'none';
    const sa = Math.sin(p * Math.PI);
    for (let i = 0; i < 8; i++) {
      const yy = (i / 8) * H + ((i * 97) % 60);
      ctx.fillStyle = `rgba(247, 243, 234, ${0.10 * sa})`;
      ctx.fillRect(0, yy, W, 2 + (i % 3));
    }
    ctx.restore();
  }

  function transitionPush(ctx, canvasA, canvasB, p) {
    const q = Math.max(0, Math.min(1, p));
    const sA = 1 + Math.pow(q, 1.5) * 0.75;
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(sA, sA);
    ctx.translate(-W / 2, -H / 2);
    ctx.globalAlpha = 1 - Math.pow(q, 2);
    ctx.drawImage(canvasA, 0, 0);
    ctx.restore();
    const sB = 1.12 - Math.pow(1 - q, 2) * 0.12;
    ctx.save();
    ctx.globalAlpha = Math.pow(q, 0.8);
    ctx.translate(W / 2, H / 2);
    ctx.scale(sB, sB);
    ctx.translate(-W / 2, -H / 2);
    ctx.drawImage(canvasB, 0, 0);
    ctx.restore();
    ctx.globalAlpha = 1;
    if (q > 0.82) {
      ctx.fillStyle = `rgba(255, 246, 224, ${(1 - (q - 0.82) / 0.18) * 0.25})`;
      ctx.fillRect(0, 0, W, H);
    }
  }


  // ============================================================================
  // ENVIRONMENT LIBRARY v4 — layered rooms + rich props (the soul of the reel)
  // Every interior: roomShell() + decorateRoom(). 3 depth layers: far wall art,
  // mid furniture, near foreground blur. Contact shadows + AO + dust everywhere.
  // ============================================================================
  function lightPool(ctx, x, y, r, col = 'rgba(255, 202, 120,', a = 0.34) {
    const g = ctx.createRadialGradient(x, y, 8, x, y, r);
    g.addColorStop(0, `${col} ${a})`);
    g.addColorStop(0.55, `${col} ${(a * 0.45).toFixed(2)})`);
    g.addColorStop(1, `${col} 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function floorPlanks(ctx, floorY, seed, base) {
    const rng = mulberry32(seed);
    ctx.fillStyle = base;
    ctx.fillRect(0, floorY, W, H - floorY);
    const plankH = 46;
    for (let y = floorY + plankH; y < H; y += plankH) {
      ctx.strokeStyle = 'rgba(50, 34, 24, 0.22)';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    for (let r = 0; r < 7; r++) {
      const ry = floorY + 10 + r * plankH;
      const n = 3 + Math.floor(rng() * 2);
      for (let i = 0; i < n; i++) {
        const px = rng() * W;
        ctx.strokeStyle = 'rgba(50, 34, 24, 0.16)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px, ry); ctx.lineTo(px, ry + plankH - 4); ctx.stroke();
      }
    }
    ctx.drawImage(crayonTexCanvas(`texf_${seed}`, seed + 1, 0.12, 0.07), 0, floorY, W, H - floorY, 0, floorY, W, H - floorY);
  }

  function rug(ctx, x, y, w, h, c1 = '#A5604E') {
    toonFill(ctx, (c) => ell(c, x, y, w / 2, h / 2), c1);
    ctx.strokeStyle = 'rgba(255,252,240,0.45)';
    ctx.lineWidth = 4;
    ell(ctx, x, y, w / 2 - 14, h / 2 - 10);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(70, 40, 30, 0.16)';
    ctx.lineWidth = 2.4;
    for (let i = 1; i < 4; i++) {
      ell(ctx, x, y, (w / 2) * (1 - i * 0.16), (h / 2) * (1 - i * 0.16));
      ctx.stroke();
    }
  }

  function roomShell(ctx, o = {}) {
    const floorY = o.floorY ?? 1010;
    const seed = o.seed ?? 1;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, o.wallTop ?? '#3A345C');
    g.addColorStop(1, o.wallBot ?? '#5A4C74');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(crayonTexCanvas(`tex_${seed}`, seed, 0.10, 0.05), 0, 0);
    // ceiling shadow
    const cg = ctx.createLinearGradient(0, 0, 0, floorY * 0.32);
    cg.addColorStop(0, 'rgba(20, 12, 24, 0.30)');
    cg.addColorStop(1, 'rgba(20, 12, 24, 0)');
    ctx.fillStyle = cg;
    ctx.fillRect(0, 0, W, floorY * 0.32);
    // floor
    if (o.style === 'planks') {
      floorPlanks(ctx, floorY, seed, o.floorCol ?? '#7A5E42');
    } else if (o.style === 'checker') {
      checkeredFloor(ctx, floorY, o.floorA ?? '#EFE9F2', o.floorB ?? '#2A2436', o.tile ?? 74);
    } else {
      ctx.fillStyle = o.floorCol ?? '#6E5844';
      ctx.fillRect(0, floorY, W, H - floorY);
      const fg = ctx.createLinearGradient(0, floorY, 0, H);
      fg.addColorStop(0, 'rgba(0,0,0,0.20)');
      fg.addColorStop(0.4, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(0, floorY, W, H - floorY);
      ctx.drawImage(crayonTexCanvas(`texf_${seed}`, seed + 1, 0.12, 0.07), 0, floorY, W, H - floorY, 0, floorY, W, H - floorY);
    }
    // baseboard trim + its shadow line
    ctx.fillStyle = o.trimCol ?? 'rgba(240, 232, 214, 0.55)';
    ctx.fillRect(0, floorY - 16, W, 12);
    ctx.fillStyle = 'rgba(30, 18, 14, 0.30)';
    ctx.fillRect(0, floorY - 4, W, 4);
    // wall-floor ambient occlusion
    const ao = ctx.createLinearGradient(0, floorY - 26, 0, floorY + 26);
    ao.addColorStop(0, 'rgba(24, 14, 12, 0)');
    ao.addColorStop(0.5, 'rgba(24, 14, 12, 0.24)');
    ao.addColorStop(1, 'rgba(24, 14, 12, 0)');
    ctx.fillStyle = ao;
    ctx.fillRect(0, floorY - 26, W, 52);
  }

  function pottedPlant(ctx, x, y, s = 1, seed = 3, leafCol = '#5E7A4A') {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(24, 14, 12, 0.22)';
    ell(ctx, 0, 2, 40, 9);
    ctx.fill();
    toonFill(ctx, (c) => { c.moveTo(-30, -46); c.lineTo(30, -46); c.lineTo(22, 0); c.lineTo(-22, 0); c.closePath(); }, '#A5604E');
    toonFill(ctx, (c) => rr(c, -34, -54, 68, 14, 5), '#B9715F');
    ctx.fillStyle = 'rgba(60, 30, 24, 0.5)';
    ctx.fillRect(-26, -44, 52, 6);
    const rng = mulberry32(seed);
    for (let i = 0; i < 7; i++) {
      const ang = -Math.PI / 2 + (i - 3) * 0.34 + (rng() - 0.5) * 0.16;
      const len = 46 + rng() * 30;
      const lx = Math.cos(ang) * len;
      const ly = -54 + Math.sin(ang) * len;
      toonFill(ctx, (c) => {
        c.moveTo(0, -54);
        c.quadraticCurveTo(lx * 0.55 - 14, -54 + ly * 0.5, lx, ly);
        c.quadraticCurveTo(lx * 0.55 + 14, -54 + ly * 0.5, 0, -54);
        c.closePath();
      }, leafCol, { outlineW: 2.8 });
      ctx.strokeStyle = 'rgba(30, 40, 24, 0.4)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -54);
      ctx.quadraticCurveTo(lx * 0.5, -54 + ly * 0.5, lx, ly);
      ctx.stroke();
    }
    ctx.restore();
  }

  function plushBookshelf(ctx, x, y, w, h, seed = 5) {
    ctx.save();
    toonFill(ctx, (c) => rr(c, x - 10, y - 10, w + 20, h + 12, 8), '#8A6842');
    ctx.strokeStyle = 'rgba(50, 34, 22, 0.7)';
    ctx.lineWidth = 4;
    rr(ctx, x - 10, y - 10, w + 20, h + 12, 8);
    ctx.stroke();
    const rows = Math.max(2, Math.round(h / 110));
    const rh = h / rows;
    const rng = mulberry32(seed);
    const cols = ['#A5483E', '#3E6FA8', '#5E8C61', '#C2913A', '#9E6257', '#6E6255', '#4A6EA0', '#7E5636'];
    for (let r = 0; r < rows; r++) {
      const sy = y + r * rh;
      toonFill(ctx, (c) => rr(c, x - 6, sy + rh - 12, w + 12, 12, 3), '#9B7B4E');
      ctx.strokeStyle = 'rgba(50,34,22,0.4)';
      ctx.lineWidth = 2;
      rr(ctx, x - 6, sy + rh - 12, w + 12, 12, 3);
      ctx.stroke();
      let bx = x + 4;
      while (bx < x + w - 26) {
        const bw = 10 + rng() * 12;
        const bh = rh - 26 - rng() * 14;
        const lean = rng() > 0.82 ? (rng() - 0.5) * 0.16 : 0;
        ctx.save();
        ctx.translate(bx + bw / 2, sy + rh - 12);
        ctx.rotate(lean);
        toonFill(ctx, (c) => rr(c, -bw / 2, -bh, bw, bh, 2.5), cols[Math.floor(rng() * cols.length)]);
        ctx.strokeStyle = 'rgba(255, 250, 234, 0.4)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-bw / 2 + 3, -bh + 8); ctx.lineTo(-bw / 2 + 3, -6);
        ctx.stroke();
        ctx.restore();
        bx += bw + 3;
      }
      if (r === rows - 1) {
        ctx.save();
        ctx.translate(x + w - 16, sy + rh - 10);
        ctx.scale(0.4, 0.4);
        pottedPlant(ctx, 0, 0, 1, seed + r, '#5E8C61');
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function posterTaped(ctx, x, y, w, h, seed = 7, kind = 'rocket') {
    ctx.save();
    ctx.fillStyle = 'rgba(24, 14, 12, 0.18)';
    rr(ctx, x + 4, y + 5, w, h, 6);
    ctx.fill();
    toonFill(ctx, (c) => rr(c, x, y, w, h, 6), '#F2EBD8');
    ctx.strokeStyle = 'rgba(70, 48, 32, 0.5)';
    ctx.lineWidth = 3;
    rr(ctx, x, y, w, h, 6);
    ctx.stroke();
    if (kind === 'rocket') {
      // mini crayon rocket
      ctx.save();
      ctx.translate(x + w / 2, y + h * 0.55);
      ctx.scale(Math.min(w, h) / 130, Math.min(w, h) / 130);
      toonFill(ctx, (c) => { c.moveTo(-10, 42); c.quadraticCurveTo(0, 92, 10, 42); c.quadraticCurveTo(0, 58, -10, 42); c.closePath(); }, '#DD9A45');
      toonFill(ctx, (c) => { c.moveTo(-16, 20); c.lineTo(-30, 46); c.lineTo(-14, 40); c.closePath(); }, '#A5483E');
      toonFill(ctx, (c) => { c.moveTo(16, 20); c.lineTo(30, 46); c.lineTo(14, 40); c.closePath(); }, '#A5483E');
      toonFill(ctx, (c) => { c.moveTo(0, -46); c.quadraticCurveTo(18, -18, 16, 34); c.lineTo(-16, 34); c.quadraticCurveTo(-18, -18, 0, -46); c.closePath(); }, '#EFE6D2');
      ctx.strokeStyle = 'rgba(60,44,34,0.85)';
      ctx.lineWidth = 3;
      ctx.stroke();
      toonFill(ctx, (c) => { c.arc(0, -6, 8.5, 0, Math.PI * 2); }, '#7FA0BC');
      ctx.restore();
    } else if (kind === 'chart') {
      ctx.strokeStyle = 'rgba(111, 150, 111, 0.9)';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 14, y + h - 18);
      ctx.quadraticCurveTo(x + w * 0.4, y + h * 0.62, x + w * 0.62, y + h * 0.5);
      ctx.quadraticCurveTo(x + w * 0.8, y + h * 0.34, x + w - 16, y + h * 0.24);
      ctx.stroke();
      ctx.fillStyle = '#6FBF7A';
      ctx.beginPath();
      ctx.moveTo(x + w - 14, y + h * 0.22);
      ctx.lineTo(x + w - 32, y + h * 0.26); ctx.lineTo(x + w - 22, y + h * 0.38);
      ctx.closePath(); ctx.fill();
    } else if (kind === 'quote') {
      ctx.fillStyle = 'rgba(60, 44, 34, 0.8)';
      ctx.textAlign = 'center';
      ctx.font = `${Math.max(13, h * 0.16)}px "Anton", sans-serif`;
      ctx.fillText('PATIENCE', x + w / 2, y + h * 0.46);
      ctx.font = `${Math.max(10, h * 0.11)}px "Anton", sans-serif`;
      ctx.fillText('IS THE KEY', x + w / 2, y + h * 0.64);
    } else if (kind === 'math') {
      ctx.fillStyle = 'rgba(60, 44, 34, 0.75)';
      ctx.textAlign = 'center';
      ctx.font = `${Math.max(12, h * 0.14)}px "Anton", sans-serif`;
      ctx.fillText('10 + 5 = 15', x + w / 2, y + h * 0.45);
      ctx.fillText('$ x SABR', x + w / 2, y + h * 0.64);
    }
    // tape corners
    for (const [tx, ty, ta] of [[x + 10, y + 8, -0.5], [x + w - 10, y + 8, 0.5]]) {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(ta);
      ctx.fillStyle = 'rgba(235, 226, 200, 0.75)';
      ctx.fillRect(-16, -6, 32, 12);
      ctx.strokeStyle = 'rgba(70, 48, 32, 0.25)';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-16, -6, 32, 12);
      ctx.restore();
    }
    ctx.restore();
  }

  function windowNightCity(ctx, x, y, w, h, t, opts = {}) {
    const night = opts.night !== false;
    toonFill(ctx, (c) => rr(c, x, y, w, h, 18), night ? '#1B2440' : '#9FC4E0');
    const rng = mulberry32(opts.seed ?? 61);
    for (let i = 0; i < 8; i++) {
      const bw = 14 + rng() * 26;
      const bh = h * (0.22 + rng() * 0.4);
      const bx = x + 10 + rng() * (w - 34);
      ctx.fillStyle = night ? 'rgba(14, 18, 36, 0.95)' : 'rgba(120, 140, 160, 0.8)';
      ctx.fillRect(bx, y + h - bh, bw, bh);
      for (let r2 = 0; r2 < 5; r2++) {
        if (rng() > 0.4) {
          ctx.fillStyle = night ? 'rgba(235, 200, 130, 0.9)' : 'rgba(255,255,255,0.6)';
          ctx.fillRect(bx + 3 + rng() * Math.max(6, bw - 10), y + h - bh + 6 + rng() * Math.max(4, bh - 14), 4, 5);
        }
      }
    }
    if (night) {
      ctx.fillStyle = 'rgba(255, 244, 210, 0.95)';
      ctx.beginPath(); ctx.arc(x + w * 0.68, y + h * 0.26, w * 0.09, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(60, 44, 34, 0.9)';
    ctx.lineWidth = 6;
    rr(ctx, x, y, w, h, 18);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
    toonFill(ctx, (c) => rr(c, x - 14, y + h, w + 28, 12, 4), '#9B7B4E');
    toonFill(ctx, (c) => rr(c, x - 26, y - 16, 26, h + 30, 10), opts.curtainCol ?? '#9E6257');
    toonFill(ctx, (c) => rr(c, x + w, y - 16, 26, h + 30, 10), opts.curtainCol ?? '#9E6257');
  }

  function lightShaft(ctx, x, y, w, h, ang = 0.15, t = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255, 226, 160, 0.20)');
    g.addColorStop(1, 'rgba(255, 226, 160, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-w / 2, 0);
    ctx.lineTo(w / 2, 0);
    ctx.lineTo(w / 2 + w * 0.6, h);
    ctx.lineTo(-w / 2 + w * 0.1, h);
    ctx.closePath();
    ctx.fill();
    const rng = mulberry32(777);
    for (let i = 0; i < 16; i++) {
      const px = (rng() - 0.5) * w + Math.sin((t || 0) * (0.6 + rng()) + i) * 10;
      const py = (((t || 0) * 14 + rng() * h) % h);
      ctx.fillStyle = `rgba(255, 240, 210, ${0.25 + rng() * 0.3})`;
      ctx.beginPath();
      ctx.arc(px, py, 1.4 + rng() * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function ceilingLamp(ctx, x, y, t, col = '#E3C165') {
    ctx.strokeStyle = 'rgba(60, 44, 34, 0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + Math.sin(t * 1.4) * 6, y / 2, x, y);
    ctx.stroke();
    lightPool(ctx, x, y + 10, 170, 'rgba(255, 210, 130,', 0.30);
    toonFill(ctx, (c) => { c.moveTo(x - 30, y + 6); c.quadraticCurveTo(x, y - 26, x + 30, y + 6); c.quadraticCurveTo(x, y + 20, x - 30, y + 6); c.closePath(); }, col);
    toonFill(ctx, (c) => ell(c, x, y + 10, 10, 7), '#FFF2C8');
  }

  function armchair(ctx, x, y, s = 1, col = '#8A5E50') {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(24, 14, 12, 0.22)';
    ell(ctx, 0, 2, 66, 12);
    ctx.fill();
    toonFill(ctx, (c) => rr(c, -58, -84, 116, 84, 16), col);
    toonFill(ctx, (c) => rr(c, -64, -64, 128, 40, 14), adjustHex(col, -18));
    toonFill(ctx, (c) => rr(c, -50, -104, 100, 34, 12), adjustHex(col, -8));
    ctx.strokeStyle = 'rgba(50, 30, 26, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-40, -30); ctx.quadraticCurveTo(0, -18, 40, -30);
    ctx.stroke();
    ctx.restore();
  }

  function papersStack(ctx, x, y, n = 3) {
    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.translate(x, y - i * 7);
      ctx.rotate((i % 2 ? 1 : -1) * 0.05 * (i + 1));
      toonFill(ctx, (c) => rr(c, -36, -13, 72, 26, 3), '#F2EBD8');
      ctx.strokeStyle = 'rgba(70, 48, 32, 0.35)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-26, -4); ctx.lineTo(22, -4);
      ctx.moveTo(-26, 3); ctx.lineTo(14, 3);
      ctx.stroke();
      ctx.restore();
    }
  }

  function wallFrame(ctx, x, y, w, h, seed, bg = '#C9A96E') {
    toonFill(ctx, (c) => rr(c, x, y, w, h, 8), bg);
    ctx.strokeStyle = 'rgba(70, 48, 32, 0.55)';
    ctx.lineWidth = 5;
    rr(ctx, x, y, w, h, 8);
    ctx.stroke();
    const rng = mulberry32(seed);
    const cols = ['#B23A34', '#3E6FA8', '#D9A13B', '#5E8C61'];
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = cols[i % 4];
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 16 + i * (w - 30) / 4, y + h * 0.3);
      ctx.lineTo(x + 16 + i * (w - 30) / 4, y + h * (0.3 + rng() * 0.45));
      ctx.stroke();
    }
  }

  function shelfBox(ctx, x, y, w, h, c) {
    toonFill(ctx, (c2) => rr(c2, x, y, w, h, 6), c);
    ctx.strokeStyle = 'rgba(60, 40, 26, 0.5)';
    ctx.lineWidth = 3;
    rr(ctx, x, y, w, h, 6);
    ctx.stroke();
  }

  function hangingTags(ctx, x0, x1, y, seed, texts) {
    ctx.strokeStyle = 'rgba(70, 48, 32, 0.5)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.quadraticCurveTo((x0 + x1) / 2, y + 26, x1, y);
    ctx.stroke();
    const rng = mulberry32(seed);
    const cols = ['#D9A13B', '#B23A34', '#5E8C61', '#3E6FA8'];
    texts.forEach((txt, i) => {
      const fx = x0 + (i + 0.5) / texts.length * (x1 - x0) + (rng() - 0.5) * 20;
      const fy = y + 10 + Math.sin((i + 0.5) / texts.length * Math.PI) * 22;
      ctx.strokeStyle = 'rgba(70, 48, 32, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy + 16); ctx.stroke();
      toonFill(ctx, (c) => rr(c, fx - 34, fy + 16, 68, 26, 5), cols[i % cols.length]);
      ctx.fillStyle = 'rgba(250, 246, 234, 0.9)';
      ctx.font = '14px "Anton", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(txt, fx, fy + 33);
    });
  }

  function wallClock(ctx, x, y, r, t) {
    toonFill(ctx, (c) => ell(c, x, y, r, r), '#E8DCC2');
    ctx.strokeStyle = 'rgba(70, 48, 32, 0.6)';
    ctx.lineWidth = 4;
    ctx.stroke();
    const a = ((t || 0) * 30 % 360) * Math.PI / 180 - Math.PI / 2;
    ctx.strokeStyle = '#3E322C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62);
    ctx.stroke();
    ctx.fillStyle = '#3E322C';
    ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
  }

  function moonWindow(ctx, x, y, w, h, t) {
    toonFill(ctx, (c) => rr(c, x, y, w, h, 22), '#243055');
    ctx.fillStyle = 'rgba(255,244,210,0.9)';
    ctx.beginPath();
    ctx.arc(x + w * 0.62, y + h * 0.3, 26, 0, Math.PI * 2);
    ctx.fill();
    const rng = mulberry32(44);
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = `rgba(255,250,224,${0.35 + rng() * 0.4})`;
      ctx.beginPath();
      ctx.arc(x + rng() * w, y + rng() * h, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(60, 44, 34, 0.85)';
    ctx.lineWidth = 5;
    rr(ctx, x, y, w, h, 22);
    ctx.stroke();
    toonFill(ctx, (c) => rr(c, x - 26, y - 18, 30, h + 36, 12), '#9E6257');
    toonFill(ctx, (c) => rr(c, x + w - 4, y - 18, 30, h + 36, 12), '#9E6257');
  }

  function floorStones(ctx, seed, y0, y1, n = 12) {
    const rng = mulberry32(seed);
    for (let i = 0; i < n; i++) {
      const x = rng() * W;
      const y = y0 + rng() * (y1 - y0);
      const r = 6 + rng() * 16;
      ctx.fillStyle = 'rgba(58, 42, 30, 0.18)';
      ell(ctx, x, y, r, r * 0.42);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 248, 230, 0.14)';
      ell(ctx, x - r * 0.2, y - r * 0.14, r * 0.72, r * 0.3);
      ctx.fill();
    }
  }

  function bushes(ctx, y, h, seed) {
    const rng = mulberry32(seed);
    for (let i = 0; i < 9; i++) {
      const bx = i * 92 - 30 + rng() * 20;
      const bh = h * (0.7 + rng() * 0.5);
      toonFill(ctx, (c) => {
        c.moveTo(bx, y + h);
        c.quadraticCurveTo(bx - 10, y + h - bh * 0.6, bx + 24, y + h - bh);
        c.quadraticCurveTo(bx + 46, y + h - bh * 1.12, bx + 70, y + h - bh * 0.55);
        c.quadraticCurveTo(bx + 92, y + h - bh * 0.2, bx + 92, y + h);
        c.closePath();
      }, '#5E7A4A', { outlineW: 3.4 });
      for (let f = 0; f < 3; f++) {
        ctx.fillStyle = ['#D98A8A', '#E8C765', '#B9D3E8'][f];
        ctx.beginPath();
        ctx.arc(bx + 18 + rng() * 56, y + h - rng() * bh * 0.6 - 8, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function fgDepthProps(ctx, seed = 9) {
    const rng = mulberry32(seed);
    ctx.save();
    ctx.fillStyle = 'rgba(28, 18, 22, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-30, H - 40, 130, 90, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(W + 30, H - 90, 120, 110, 0.4, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      const px = rng() * W;
      const py = H - 40 - rng() * 140;
      ctx.fillStyle = 'rgba(30, 20, 26, 0.4)';
      ctx.beginPath();
      ctx.arc(px, py, 12 + rng() * 22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function ambientDust(ctx, t, seed = 13, n = 22) {
    const rng = mulberry32(seed);
    for (let i = 0; i < n; i++) {
      const px = rng() * W;
      const baseY = rng() * H;
      const py = (baseY - (t || 0) * (6 + rng() * 10) + H * 2) % H;
      const a = 0.10 + rng() * 0.18;
      ctx.fillStyle = `rgba(255, 244, 214, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px + Math.sin((t || 0) + i) * 6, py, 1.2 + rng() * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Orchestrator: seeded set dressing — art, shelves, tags, clock, plant, lamp,
  // window+shaft, dust. Call AFTER roomShell, BEFORE characters.
  function decorateRoom(ctx, seed, floorY, opts = {}, t = 0) {
    const rng = mulberry32(seed * 131 + 17);
    if (opts.window) {
      const [wx, wy, ww, wh] = opts.window;
      windowNightCity(ctx, wx, wy, ww, wh, t, { seed: seed + 5, night: opts.night !== false });
      if (opts.night !== false && opts.shaft !== false) {
        lightShaft(ctx, wx + ww / 2, wy + wh * 0.9, ww * 1.1, floorY - wy - wh + 40, (rng() - 0.5) * 0.24 + 0.14, t);
      }
    } else if (opts.lamp !== false) {
      ceilingLamp(ctx, 140 + rng() * 440, 170 + rng() * 70, t);
    }
    const art = opts.art ?? 2;
    for (let i = 0; i < art; i++) {
      const kind = ['rocket', 'chart', 'quote', 'photo', 'math'][Math.floor(rng() * 5)];
      const aw = 118 + rng() * 60;
      const ah = 88 + rng() * 60;
      const ax = 60 + rng() * Math.max(60, W - 120 - aw);
      const ay = 250 + rng() * 150;
      if (kind === 'photo') {
        toonFill(ctx, (c) => rr(c, ax, ay, aw, ah, 8), '#B98A5A');
        ctx.strokeStyle = 'rgba(70, 48, 32, 0.55)';
        ctx.lineWidth = 5;
        rr(ctx, ax, ay, aw, ah, 8);
        ctx.stroke();
        toonFill(ctx, (c) => { c.moveTo(ax + 14, ay + ah - 16); c.lineTo(ax + aw * 0.4, ay + 26); c.lineTo(ax + aw * 0.62, ay + ah - 22); c.lineTo(ax + aw - 12, ay + ah - 16); c.closePath(); }, '#6E8E5B');
        toonFill(ctx, (c) => ell(c, ax + aw * 0.72, ay + ah * 0.3, 13, 13), '#E9C95C');
      } else {
        posterTaped(ctx, ax, ay, aw, ah, seed * 7 + i, kind);
      }
    }
    if (opts.shelf !== false && rng() > 0.4) {
      const sw = 150 + rng() * 60;
      const sh = 190 + rng() * 70;
      const sx = rng() > 0.5 ? W - sw - 46 : 46;
      plushBookshelf(ctx, sx, 320 + rng() * 60, sw, sh, seed + 3);
    } else if (opts.boxes !== false) {
      const bx2 = rng() > 0.5 ? 46 : W - 170;
      shelfBox(ctx, bx2, 430 + rng() * 40, 124, 24, '#63452B');
      shelfBox(ctx, bx2 + 8, 394 + rng() * 30, 108, 22, '#7E5636');
    }
    if (opts.tags && rng() > 0.35) {
      hangingTags(ctx, 80 + rng() * 90, 430 + rng() * 180, 262, seed + 9, opts.tags);
    }
    if (opts.clock !== false && rng() > 0.5) {
      wallClock(ctx, 90 + rng() * (W - 180), 300 + rng() * 120, 30 + rng() * 8, t);
    }
    if (opts.plant !== false && rng() > 0.3) {
      pottedPlant(ctx, 90 + rng() * (W - 180), floorY - 2, 0.85 + rng() * 0.35, seed + 21, rng() > 0.5 ? '#5E7A4A' : '#4E6E42');
    }
    if (opts.papers) {
      papersStack(ctx, 150 + rng() * 400, floorY - 30, 3);
    }
    ambientDust(ctx, t, seed + 11, 20);
  }

  window.CrayonEngine = {
    W, H,
    mulberry32, adjustHex, easeInOutCubic,
    applyStorybookFinish,
    toonStage, checkeredFloor, bokehNight,
    toonFill, rr, ell, caps,
    drawHumanChar,
    drawTornCaption, drawHookTag, drawPartBadge, drawWatermark, setWatermark,
    transitionTornV, transitionBlurMix, transitionWhip, transitionPush,
    grainCanvas, crayonTexCanvas, paperWeaveCanvas, blotchCanvas,
    lightPool, rug, roomShell, floorPlanks, pottedPlant, plushBookshelf,
    posterTaped, windowNightCity, lightShaft, ceilingLamp, armchair,
    papersStack, wallFrame, shelfBox, hangingTags, wallClock, moonWindow,
    floorStones, bushes, fgDepthProps, ambientDust, decorateRoom,
  };
})();
