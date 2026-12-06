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
  function drawTornCaption(ctx, phrase, prog, index, y = 1140) {
    // phrase supports *word* → crimson
    const parts = phrase.split(' ');
    const words = [];
    for (const p of parts) {
      const m = p.match(/^\*(.*)\*$/);
      words.push({ w: m ? m[1] : p, red: !!m });
    }
    ctx.save();
    ctx.font = '54px "Anton", sans-serif';
    const spaceW = ctx.measureText(' ').width;
    const totalW = words.reduce((a, o) => a + ctx.measureText(o.w).width, 0) + spaceW * (words.length - 1);
    const stripW = Math.min(W - 40, totalW + 56);
    const stripH = 88;
    const cx = W / 2;

    const rng = mulberry32(index * 977 + 5);
    ctx.save();
    ctx.translate(cx, y);
    ctx.rotate(Math.sin(index * 1.7) * 0.006);
    ctx.beginPath();
    const hw = stripW / 2;
    ctx.moveTo(-hw, -stripH / 2 + 4);
    for (let i = 0; i <= 8; i++) ctx.lineTo(-hw + (stripW / 8) * i, -stripH / 2 + (rng() - 0.5) * 7);
    ctx.lineTo(hw, stripH / 2 - 3);
    for (let i = 8; i >= 0; i--) ctx.lineTo(-hw + (stripW / 8) * i, stripH / 2 + (rng() - 0.5) * 7);
    ctx.closePath();
    ctx.fillStyle = 'rgba(30, 22, 34, 0.30)';
    ctx.fill();
    ctx.translate(3, 4);
    ctx.fillStyle = '#F7F3EA';
    ctx.fill();
    ctx.translate(-3, -4);
    ctx.fillStyle = '#F7F3EA';
    ctx.fill();

    const pop = Math.min(1, prog * 6);
    const sc = 0.86 + 0.14 * (1 - Math.pow(1 - pop, 3));
    const activeIdx = Math.floor(prog * words.length) % words.length;

    ctx.font = '54px "Anton", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    let wx = -totalW / 2;
    for (let i = 0; i < words.length; i++) {
      const m = ctx.measureText(words[i].w).width;
      ctx.save();
      ctx.fillStyle = words[i].red || i === activeIdx ? '#D42020' : '#181218';
      if (words[i].red) ctx.fillStyle = '#D42020';
      ctx.translate(wx + m / 2, 0);
      ctx.scale(sc, sc);
      ctx.translate(-(wx + m / 2), 0);
      ctx.fillText(words[i].w, wx, 2);
      ctx.restore();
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
    ctx.fillText(WATERMARK_TEXT, opts.x ?? W / 2, opts.y ?? H * 0.815);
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
  };
})();
