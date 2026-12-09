// Crayon Engine v8.1 (customFace hook + AI character-design playbook)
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
  // ---- V9: 300gsm Cold-Press Watercolor Paper Normal-Lit Emboss Map ---------
  const V9_NOISE_N = 256;
  const v9NoiseGrid = new Float32Array(V9_NOISE_N * V9_NOISE_N);
  {
    const rng = mulberry32(20260419);
    for (let i = 0; i < v9NoiseGrid.length; i++) v9NoiseGrid[i] = rng();
  }
  function v9SampleNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const x0 = ((xi % V9_NOISE_N) + V9_NOISE_N) % V9_NOISE_N;
    const y0 = ((yi % V9_NOISE_N) + V9_NOISE_N) % V9_NOISE_N;
    const x1 = (x0 + 1) % V9_NOISE_N, y1 = (y0 + 1) % V9_NOISE_N;
    const a = v9NoiseGrid[y0 * V9_NOISE_N + x0];
    const b = v9NoiseGrid[y0 * V9_NOISE_N + x1];
    const c = v9NoiseGrid[y1 * V9_NOISE_N + x0];
    const d = v9NoiseGrid[y1 * V9_NOISE_N + x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function v9Fbm(x, y, octaves = 4) {
    let val = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < octaves; i++) {
      val += amp * v9SampleNoise(x * freq, y * freq);
      norm += amp;
      amp *= 0.52;
      freq *= 2.05;
    }
    return val / norm;
  }

  function watercolorPaperCanvas() {
    return getStatic('watercolor_paper_v9', W, H, (b, w, h) => {
      const img = b.createImageData(w, h);
      const data = img.data;
      const hmap = new Float32Array(w * h);
      const rng = mulberry32(884217);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          // Cold-press 300gsm watercolor tooth: soft undulation + strong pebbly tooth + fine cotton grain
          const coarse = v9Fbm(x * 0.020, y * 0.020, 3);
          const pebble = v9Fbm(x * 0.145 + 17.3, y * 0.145 + 41.9, 3);
          const fine = v9Fbm(x * 0.40 + 5.7, y * 0.40 + 29.1, 2);
          const micro = (rng() - 0.5) * 0.18;
          hmap[y * w + x] = coarse * 0.30 + pebble * 0.44 + fine * 0.20 + micro * 0.08;
        }
      }
      for (let y = 0; y < h; y++) {
        const ym = Math.max(0, y - 1), yp = Math.min(h - 1, y + 1);
        for (let x = 0; x < w; x++) {
          const xm = Math.max(0, x - 1), xp = Math.min(w - 1, x + 1);
          const dzdx = (hmap[y * w + xp] - hmap[y * w + xm]) * 3.1;
          const dzdy = (hmap[yp * w + x] - hmap[ym * w + x]) * 3.1;
          // Top-left directional studio raking light for velvety 300gsm cold-press watercolor relief
          const shade = (-dzdx * 0.68 - dzdy * 0.72) * 148;
          const tooth = (hmap[y * w + x] - 0.5) * 32;
          const base = Math.max(0, Math.min(255, Math.round(128 + shade + tooth)));
          const idx = (y * w + x) * 4;
          data[idx] = Math.min(255, Math.max(0, base + 3));
          data[idx + 1] = base;
          data[idx + 2] = Math.min(255, Math.max(0, base - 3));
          data[idx + 3] = 255;
        }
      }
      b.putImageData(img, 0, 0);
      // Organic cotton paper micro-fibers
      b.strokeStyle = 'rgba(255, 250, 238, 0.11)';
      b.lineWidth = 0.85;
      for (let i = 0; i < 360; i++) {
        const fx = rng() * w, fy = rng() * h;
        const ang = rng() * Math.PI * 2, len = 3 + rng() * 9;
        b.beginPath();
        b.moveTo(fx, fy);
        b.lineTo(fx + Math.cos(ang) * len, fy + Math.sin(ang) * len);
        b.stroke();
      }
    });
  }

  function paperWeaveCanvas() {
    return watercolorPaperCanvas();
  }

  function pageFrameVignetteCanvas() {
    return getStatic('page_frame_vig_v9', W, H, (b, w, h) => {
      // Soft charcoal-brown outer page frame shadow on all 4 sides (reference storybook border)
      const topG = b.createLinearGradient(0, 0, 0, 95);
      topG.addColorStop(0, 'rgba(24, 16, 10, 0.42)');
      topG.addColorStop(0.45, 'rgba(24, 16, 10, 0.10)');
      topG.addColorStop(1, 'rgba(24, 16, 10, 0)');
      b.fillStyle = topG;
      b.fillRect(0, 0, w, 95);

      const botG = b.createLinearGradient(0, h, 0, h - 135);
      botG.addColorStop(0, 'rgba(20, 14, 8, 0.48)');
      botG.addColorStop(0.5, 'rgba(20, 14, 8, 0.12)');
      botG.addColorStop(1, 'rgba(20, 14, 8, 0)');
      b.fillStyle = botG;
      b.fillRect(0, h - 135, w, 135);

      const leftG = b.createLinearGradient(0, 0, 52, 0);
      leftG.addColorStop(0, 'rgba(22, 14, 10, 0.36)');
      leftG.addColorStop(1, 'rgba(22, 14, 10, 0)');
      b.fillStyle = leftG;
      b.fillRect(0, 0, 52, h);

      const rightG = b.createLinearGradient(w, 0, w - 52, 0);
      rightG.addColorStop(0, 'rgba(22, 14, 10, 0.36)');
      rightG.addColorStop(1, 'rgba(22, 14, 10, 0)');
      b.fillStyle = rightG;
      b.fillRect(w - 52, 0, 52, h);

      // Gentle radial corner darkening
      const rg = b.createRadialGradient(w * 0.5, h * 0.48, w * 0.36, w * 0.5, h * 0.5, h * 0.68);
      rg.addColorStop(0, 'rgba(24, 14, 8, 0)');
      rg.addColorStop(0.76, 'rgba(24, 14, 8, 0.06)');
      rg.addColorStop(1, 'rgba(20, 12, 8, 0.34)');
      b.fillStyle = rg;
      b.fillRect(0, 0, w, h);
    });
  }

  function blotchCanvas(key, seed, col, n = 9) {
    return getStatic(`bl_${key}`, W, H, (b) => {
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
        const v = 120 + rng() * 70;
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 18;
      }
      b.putImageData(img, 0, 0);
    });
  }

  function crayonTexCanvas(key, seed, strokeA, darkA) {
    return getStatic(key, W, H, (b) => {
      const rng = mulberry32(seed);
      b.lineCap = 'round';
      for (let i = 0; i < 140; i++) {
        const x = rng() * W;
        const y = rng() * H;
        const len = 30 + rng() * 120;
        const ang = (-0.35 + (rng() - 0.5) * 0.5) * Math.PI;
        const dark = rng() > 0.5;
        b.strokeStyle = dark
          ? `rgba(44, 34, 28, ${(rng() * darkA).toFixed(3)})`
          : `rgba(255, 252, 240, ${(rng() * strokeA).toFixed(3)})`;
        b.lineWidth = 4 + rng() * 11;
        b.beginPath();
        b.moveTo(x, y);
        b.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
        b.stroke();
      }
    });
  }

  // V9 Master Finish: Cold-press watercolor paper emboss + clean mood lighting + storybook frame border.
  // Supports both legacy boolean `night` and V9 options object:
  //   { mood: 'day'|'golden'|'sunset'|'warmInterior'|'night', paperStrength, vignette, sunGlow }
  function applyStorybookFinish(ctx, t, optsOrNight = false) {
    const opts = typeof optsOrNight === 'boolean'
      ? { mood: optsOrNight ? 'night' : 'day' }
      : (optsOrNight || {});
    const mood = opts.mood || (opts.night ? 'night' : 'day');
    const paperStr = opts.paperStrength ?? 1.0;

    // 1) Optional atmospheric backlit sun bloom (for golden/sunset emotional beats)
    if (opts.sunGlow) {
      const sg = opts.sunGlow;
      const sx = sg.x ?? W * 0.5, sy = sg.y ?? H * 0.16, sr = sg.r ?? 440;
      const sa = sg.alpha ?? 0.36;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const rg = ctx.createRadialGradient(sx, sy, sr * 0.05, sx, sy, sr);
      rg.addColorStop(0, `rgba(255, 244, 198, ${(sa * 1.1).toFixed(3)})`);
      rg.addColorStop(0.38, `rgba(255, 206, 118, ${(sa * 0.65).toFixed(3)})`);
      rg.addColorStop(1, 'rgba(255, 180, 90, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // 2) Clean mood grading (NO muddy grey-brown wash in daylight!)
    if (mood === 'night') {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = 'rgba(154, 172, 204, 0.24)';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    } else if (mood === 'golden' || mood === 'sunset') {
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      ctx.fillStyle = mood === 'golden' ? 'rgba(255, 212, 112, 0.24)' : 'rgba(255, 178, 134, 0.20)';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    } else if (mood === 'warmInterior') {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = 'rgba(232, 204, 168, 0.14)';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    } else if (mood === 'nostalgic' || mood === 'sepia') {
      // Soft nostalgic desaturation + vintage parchment glow (00:25 abandoned village montage!)
      ctx.save();
      ctx.globalCompositeOperation = 'saturation';
      ctx.fillStyle = 'rgba(128, 128, 128, 0.62)';
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'soft-light';
      ctx.fillStyle = 'rgba(232, 202, 148, 0.34)';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    } else {
      // Crisp daylight storybook warmth
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      ctx.fillStyle = 'rgba(255, 248, 232, 0.08)';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // 3) THE signature 300gsm Cold-Press Watercolor Paper Normal-Lit Emboss!
    const paper = watercolorPaperCanvas();
    ctx.save();
    ctx.globalAlpha = Math.min(1, 0.46 * paperStr);
    ctx.globalCompositeOperation = 'overlay';
    ctx.drawImage(paper, 0, 0);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = Math.min(1, 0.34 * paperStr);
    ctx.globalCompositeOperation = 'soft-light';
    ctx.drawImage(paper, 0, 0);
    ctx.restore();

    // 4) Subtle 10fps stop-motion film grain shimmer
    ctx.save();
    ctx.globalAlpha = 0.34;
    const qt = Math.floor(t * 10);
    const ox = ((qt * 7) % 5) - 2;
    const oy = ((qt * 11) % 5) - 2;
    ctx.drawImage(grainCanvas(), ox, oy);
    ctx.restore();

    // 5) Crisp storybook outer page border vignette
    if (opts.vignette !== false) {
      ctx.save();
      ctx.globalAlpha = mood === 'warmInterior' ? 1.15 : 0.92;
      ctx.drawImage(pageFrameVignetteCanvas(), 0, 0);
      ctx.restore();
    }
  }

  // ---- V9 Depth-of-Field cached layer helper ---------------------------------
  function drawDOFLayer(ctx, cacheKey, blurPx, drawFn, ox = 0, oy = 0) {
    const pad = Math.ceil(blurPx * 3) + 10;
    const layer = getStatic(`dof_${cacheKey}_${blurPx}`, W + pad * 2, H + pad * 2, (b) => {
      b.save();
      b.translate(pad, pad);
      if (blurPx > 0.1) b.filter = `blur(${blurPx.toFixed(1)}px)`;
      drawFn(b);
      b.filter = 'none';
      b.restore();
    });
    ctx.drawImage(layer, -pad + ox, -pad + oy);
  }

  // ---- scene backdrop helpers ------------------------------------------------
  function toonStage(ctx, top, bottom, seed, floorY = 0, floorColor = null) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(crayonTexCanvas(`tex_${seed}`, seed, 0.08, 0.04), 0, 0);
    if (floorY > 0 && floorColor) {
      ctx.fillStyle = floorColor;
      ctx.fillRect(0, floorY, W, H - floorY);
      const fg = ctx.createLinearGradient(0, floorY, 0, H);
      fg.addColorStop(0, 'rgba(0,0,0,0.14)');
      fg.addColorStop(0.4, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(0, floorY, W, H - floorY);
      ctx.drawImage(crayonTexCanvas(`texf_${seed}`, seed + 1, 0.10, 0.05), 0, floorY, W, H - floorY, 0, floorY, W, H - floorY);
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

  // ---- V9 hand-inked watercolor-crayon painting primitives -------------------
  function lum6(hex) {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    const num = parseInt(c, 16);
    return ((num >> 16) & 255) * 0.299 + ((num >> 8) & 255) * 0.587 + (num & 255) * 0.114;
  }

  // V9 CRITICAL FIX: Reference storybook art has CLEAN charcoal-ink outlines
  // without clunky thick white sticker halos around every limb! Opt-in via setPaperEdge(true) or opts.paperEdge=true.
  let PAPER_EDGE = false;
  function setPaperEdge(on) { PAPER_EDGE = !!on; }

  function toonFill(ctx, pathFn, fill, opts = {}) {
    ctx.save();
    ctx.beginPath();
    pathFn(ctx);
    ctx.fillStyle = fill;
    ctx.fill();

    // Soft interior colored-pencil / watercolor tooth texture (subtle, organic, never flat digital)
    const hatchOn = opts.hatch !== false && (opts.outline !== false || opts.hatch === true);
    if (hatchOn) {
      let hsh = 0;
      if (typeof fill === 'string') for (let i = 0; i < fill.length; i++) hsh = (hsh * 31 + fill.charCodeAt(i)) >>> 0;
      ctx.save();
      ctx.beginPath();
      pathFn(ctx);
      ctx.clip();

      // Gentle directional watercolor shading along bottom/right edge if requested
      if (opts.shade !== false && typeof fill === 'string' && fill[0] === '#') {
        const shadeA = opts.shadeAlpha ?? 0.12;
        const sg = ctx.createLinearGradient(-80, -100, 90, 120);
        sg.addColorStop(0, 'rgba(255, 252, 240, 0.10)');
        sg.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
        sg.addColorStop(1, `rgba(42, 26, 16, ${shadeA})`);
        ctx.fillStyle = sg;
        ctx.fillRect(-500, -500, 1000, 1000);
      }

      // Fine vertical/angled colored-pencil tooth strokes (matches trousers/shirts/bus texture)
      const lb = typeof fill === 'string' && fill[0] === '#' ? lum6(fill) : 160;
      const hc = lb > 140 ? 'rgba(54, 38, 26, 0.075)' : 'rgba(255, 248, 232, 0.085)';
      const hr = mulberry32((hsh ^ 0x9e37) >>> 0);
      ctx.strokeStyle = hc;
      ctx.lineCap = 'round';
      const verticalGrain = opts.verticalGrain === true;
      const count = opts.hatchCount ?? (verticalGrain ? 10 : 4);
      for (let i = 0; i < count; i++) {
        const x0 = -240 + hr() * 480, y0 = -240 + hr() * 480;
        const len = 90 + hr() * 180;
        const ang = verticalGrain ? (Math.PI * 0.5 + (hr() - 0.5) * 0.08) : (0.58 + (hr() - 0.5) * 0.24) * Math.PI;
        ctx.lineWidth = verticalGrain ? (1.4 + hr() * 1.4) : (2.2 + hr() * 1.8);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(
          x0 + Math.cos(ang) * len * 0.5 + (hr() - 0.5) * 8,
          y0 + Math.sin(ang) * len * 0.5 + (hr() - 0.5) * 10,
          x0 + Math.cos(ang) * len,
          y0 + Math.sin(ang) * len
        );
        ctx.stroke();
      }
      ctx.restore();
    }

    if (opts.paperEdge === true || (PAPER_EDGE && opts.paperEdge !== false && opts.outline !== false)) {
      ctx.beginPath();
      pathFn(ctx);
      ctx.strokeStyle = opts.paperEdgeColor || 'rgba(250, 246, 235, 0.85)';
      ctx.lineWidth = (opts.outlineW || 2.8) + 3.6;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    if (opts.outline !== false) {
      const ow = opts.outlineW || 2.6;
      ctx.beginPath();
      pathFn(ctx);
      ctx.strokeStyle = opts.outlineColor || '#2C211B';
      ctx.lineWidth = ow;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
      // Subtle organic hand-inked double pass (gives pencil/ink warmth without mess)
      ctx.save();
      ctx.translate(0.65, -0.45);
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      pathFn(ctx);
      ctx.lineWidth = ow * 0.58;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Brass joint pin (opt-in only in v9 via cfg.joints === true; off by default for clean storybook art)
  function jointScrew(ctx, x, y, r = 3.2) {
    ctx.save();
    ctx.fillStyle = 'rgba(30, 24, 20, 0.28)';
    ctx.beginPath(); ctx.arc(x + 0.8, y + 1.0, r + 1.0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#A8825A';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(58, 44, 34, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 244, 220, 0.85)';
    ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.34, r * 0.32, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // V9: Clean orthogonal plaid / check fabric pattern (exact match to yellow plaid blazer!)
  function patternPlaid(ctx, pathFn, opts = {}) {
    ctx.save();
    ctx.beginPath();
    pathFn(ctx);
    ctx.clip();
    const stepX = opts.stepX ?? 18;
    const stepY = opts.stepY ?? 18;
    ctx.strokeStyle = opts.color || 'rgba(196, 134, 18, 0.45)';
    ctx.lineWidth = opts.lineWidth ?? 2.2;
    for (let x = -220; x <= 220; x += stepX) {
      ctx.beginPath(); ctx.moveTo(x, -360); ctx.lineTo(x, 220); ctx.stroke();
    }
    for (let y = -360; y <= 220; y += stepY) {
      ctx.beginPath(); ctx.moveTo(-220, y); ctx.lineTo(220, y); ctx.stroke();
    }
    ctx.restore();
  }

  function patternCheck(ctx, pathFn, small = false) {
    patternPlaid(ctx, pathFn, { stepX: small ? 12 : 17, stepY: small ? 12 : 17 });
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
    let hairstyle = cfg.hairstyle || 'elon';
    // V7 LIKENESS: signature hair of the real person (only for adult styles)
    if (cfg.likeness === 'elon' && (!cfg.hairstyle || cfg.hairstyle === 'elon' || cfg.hairstyle === 'short')) hairstyle = 'quiff';
    if (cfg.likeness === 'buffett' && (!cfg.hairstyle || cfg.hairstyle === 'short' || cfg.hairstyle === 'elon')) hairstyle = 'fringe';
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
    // V6 STOP-MOTION: every cutout micro-jitters, quantized to ~12fps
    // (the reference reels animate cutouts on 2s — never buttery 30fps).
    {
      const qt6 = Math.floor(t * 12);
      const jr6 = mulberry32(seed * 911 + qt6 * 7);
      ctx.translate((jr6() - 0.5) * 2.6, (jr6() - 0.5) * 2.2);
      ctx.rotate((jr6() - 0.5) * 0.010);
    }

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
      if (cfg.joints === true) jointScrew(ctx, kx, ky, child ? 2.6 : 3.3);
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
    if (cfg.check) patternCheck(ctx, torso, child);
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
      if (cfg.joints !== false) {
        jointScrew(ctx, sx, sy, child ? 2.3 : 2.9);
        jointScrew(ctx, ex, ey, child ? 2.6 : 3.3);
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
    let stubble7 = false;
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
    } else if (hairstyle === 'quiff') {
      // V7.8 ELON: skull-following crescent (two arcs — no beret corners):
      // outer arc along the skull top, inner arc = high smooth hairline,
      // temple points, swept strand lines.
      ctx.beginPath();
      ctx.arc(0, hy + SK.headR * 0.12, SK.headR * 1.05, Math.PI * 1.12, Math.PI * 1.88);
      ctx.arc(0, hy + SK.headR * 0.34, SK.headR * 0.60, Math.PI * 1.92, Math.PI * 1.08, true);
      ctx.closePath();
      ctx.fillStyle = hair;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.2;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.lineCap = 'round';
      ctx.strokeStyle = adjustHex(hair, 36);
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(-SK.headR * 0.44, hy - SK.headR * 0.60);
      ctx.quadraticCurveTo(SK.headR * 0.02, hy - SK.headR * 1.30, SK.headR * 0.62, hy - SK.headR * 0.58);
      ctx.quadraticCurveTo(SK.headR * 0.82, hy - SK.headR * 0.42, SK.headR * 0.86, hy - SK.headR * 0.10);
      ctx.stroke();
      ctx.strokeStyle = adjustHex(hair, -30);
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-SK.headR * 0.24, hy - SK.headR * 0.56);
      ctx.quadraticCurveTo(SK.headR * 0.26, hy - SK.headR * 0.68, SK.headR * 0.62, hy - SK.headR * 0.36);
      ctx.stroke();
    } else if (hairstyle === 'fringe') {
      // V7.1 BUFFETT: bald crown + SMALL silver fringes above ears + nape wisp
      for (const side of [-1, 1]) {
        toonFill(ctx, (c) => {
          c.moveTo(side * (SK.headR + 2), hy + SK.headR * 0.02);
          c.quadraticCurveTo(side * (SK.headR + 7), hy + SK.headR * 0.20, side * SK.headR * 0.84, hy + SK.headR * 0.44);
          c.quadraticCurveTo(side * SK.headR * 0.78, hy + SK.headR * 0.22, side * SK.headR * 0.80, hy - SK.headR * 0.02);
          c.closePath();
        }, hair, { outlineW: 2.2, paperEdge: false });
      }
      ctx.strokeStyle = adjustHex(hair, -12);
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 10, hy + SK.headR * 0.64);
        ctx.quadraticCurveTo(i * 12, hy + SK.headR * 0.80, i * 13, hy + SK.headR * 0.92);
        ctx.stroke();
      }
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

    // ---- V8.1 customFace HOOK (AI-designed characters) ----
    // Any AI can design ANY character without editing the engine:
    // scene cfg = { likeness:'custom', customFace: (ctx, F) => { ...drawing code... } }
    // F = { hy, eyY, ER, headR, hair, skin, OUTLINE, ell, toonFill, adjustHex, cfg, pose }
    // Draw order slot = between hair and eyes. Defaults stay off via likeness:'custom'.
    if (typeof cfg.customFace === 'function') {
      try {
        cfg.customFace(ctx, {
          hy, eyY, ER, headR: SK.headR,
          hair, skin: cfg.skin, OUTLINE,
          ell, toonFill, adjustHex,
          cfg, pose, t,
        });
      } catch (e) { /* fail soft — never break the reel */ }
    }
    // ---- V7 LIKENESS FACE (drawn AFTER hair, BEFORE eyes/brows) ----
    const eyY = hy - 2;
    const ER = SK.headR; // proportional face scale
    if (cfg.likeness === 'elon') {
      // straight LOW thick brows (his signature heavy brow)
      ctx.strokeStyle = adjustHex(hair, -14);
      ctx.lineWidth = 7.0;
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        const ex = side * ER * 0.32;
        ctx.beginPath();
        ctx.moveTo(ex - side * ER * 0.14, eyY - ER * 0.24);
        ctx.quadraticCurveTo(ex, eyY - ER * 0.28 - (pose.browLift ?? 0) * 2.2, ex + side * ER * 0.14, eyY - ER * 0.24);
        ctx.stroke();
      }
      // hooded narrow eyes: subtle lid crease only (no heavy fold)
      ctx.strokeStyle = 'rgba(46, 38, 52, 0.40)';
      ctx.lineWidth = 2.0;
      for (const side of [-1, 1]) {
        const ex = side * ER * 0.30;
        ctx.beginPath();
        ctx.arc(ex, eyY + ER * 0.10, ER * 0.24, Math.PI * 1.16, Math.PI * 1.78);
        ctx.stroke();
      }
      // jaw stubble is drawn later (cfg.stubble) — widen chin patch flag
      stubble7 = true;
    }
    if (cfg.likeness === 'buffett') {
      // silver short brows (over glasses)
      ctx.strokeStyle = adjustHex(hair, -16);
      ctx.lineWidth = 8.0;
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        const ex = side * ER * 0.32;
        ctx.beginPath();
        ctx.moveTo(ex - side * ER * 0.17, eyY - ER * 0.24);
        ctx.quadraticCurveTo(ex, eyY - ER * 0.30 - (pose.browLift ?? 0) * 2.2, ex + side * ER * 0.17, eyY - ER * 0.235);
        ctx.stroke();
      }
      // BIG round glasses with silver rims + lens tint
      ctx.save();
      for (const side of [-1, 1]) {
        const gx = side * ER * 0.335;
        rr(ctx, gx - ER * 0.25, eyY - ER * 0.225, ER * 0.50, ER * 0.44, ER * 0.17);
        ctx.fillStyle = 'rgba(226, 234, 240, 0.14)';
        ctx.fill();
        ctx.strokeStyle = '#98928A';
        ctx.lineWidth = 2.6;
        ctx.stroke();
      }
      ctx.strokeStyle = '#98928A';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-ER * 0.075, eyY - ER * 0.10); ctx.lineTo(ER * 0.075, eyY - ER * 0.10);
      ctx.moveTo(-ER * 0.57, eyY - ER * 0.08); ctx.lineTo(-SK.headR - 1, eyY - ER * 0.05);
      ctx.moveTo(ER * 0.57, eyY - ER * 0.08); ctx.lineTo(SK.headR + 1, eyY - ER * 0.05);
      ctx.stroke();
      ctx.restore();
      // bulb nose
      ctx.fillStyle = 'rgba(224, 148, 122, 0.34)';
      ell(ctx, 0, eyY + ER * 0.335, ER * 0.165, ER * 0.135);
      ctx.fill();
      // rosy cheeks
      ctx.fillStyle = 'rgba(222, 118, 96, 0.30)';
      for (const side of [-1, 1]) {
        ell(ctx, side * ER * 0.52, eyY + ER * 0.27, ER * 0.19, ER * 0.13);
        ctx.fill();
      }
      // smile creases at mouth corners
      ctx.strokeStyle = 'rgba(110, 72, 54, 0.34)';
      ctx.lineWidth = 2.0;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(side * ER * 0.44, eyY + ER * 0.50, ER * 0.10, side > 0 ? Math.PI * 1.3 : Math.PI * 1.7, side > 0 ? Math.PI * 1.7 : Math.PI * 2.3);
        ctx.stroke();
      }
    }
    // ---- eyes: white almond + colored iris + pupil + highlight ----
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
        const eS7 = cfg.likeness ? 0.90 : 1;
        ell(ctx, ex, eyY, ER * 0.235 * eS7, ER * 0.275 * eS7);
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
        // upper lid (skipped for likeness faces — they draw their own)
        if (cfg.likeness !== 'elon' && cfg.likeness !== 'buffett') {
          ctx.strokeStyle = 'rgba(46, 38, 52, 0.65)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(ex, eyY + 3, ER * 0.245, Math.PI * 1.18, Math.PI * 1.82);
          ctx.stroke();
        }
      }
      // brows — tapered, hair colored, mood-angled (v7: skipped when likeness
      // provides its own signature brows)
      if (cfg.likeness !== 'elon' && cfg.likeness !== 'buffett') {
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
    }

    // painted blush cheeks + forehead/nose highlight (soft pastel)
    ctx.fillStyle = 'rgba(224, 138, 110, 0.16)';
    for (const side of [-1, 1]) {
      ell(ctx, side * ER * 0.42, eyY + ER * 0.30, ER * 0.17, ER * 0.115);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255, 244, 220, 0.22)';
    ell(ctx, -ER * 0.12, hy - ER * 0.28, ER * 0.34, ER * 0.20, -0.2);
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

    // stubble (adults) — V7: jaw-arc pattern for Elon likeness
    if (cfg.stubble) {
      const sr = mulberry32(seed * 13 + 5);
      ctx.fillStyle = 'rgba(46, 38, 52, 0.26)';
      const jawArc = cfg.likeness === 'elon' || stubble7;
      const dots = jawArc ? 64 : 46;
      for (let i = 0; i < dots; i++) {
        let bx, by;
        if (jawArc) {
          // follow jaw curve: dense on chin + along jawline
          const a = (sr() - 0.5) * Math.PI * 0.9;
          const rr7 = SK.headR * (0.78 + sr() * 0.20);
          bx = Math.sin(a) * rr7;
          by = hy + SK.headR * 0.30 + Math.cos(a) * rr7 * 0.72;
          if (Math.abs(bx) < SK.headR * 0.16 && by < hy + SK.headR * 0.58) continue;
        } else {
          bx = (sr() - 0.5) * (SK.headR * 1.7);
          by = hy + SK.headR * 0.42 + sr() * (SK.headR * 0.5);
          if (Math.abs(bx) < 10 && by < hy + SK.headR * 0.62) continue;
        }
        ctx.beginPath();
        ctx.arc(bx, by, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // glasses (v7: default frames skipped when likeness draws its own)
    if (cfg.glasses && cfg.likeness !== 'buffett') {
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
    // ---- V7 LIKENESS MOUTHS (before the mood chain; gate the chain) ----
    let mouth7 = false;
    if (cfg.likeness === 'elon' && (mood === 'neutral' || mood === 'determined' || mood === 'happy')) {
      mouth7 = true;
      const mw7 = SK.headR * 0.30;
      ctx.strokeStyle = 'rgba(158, 96, 88, 0.85)';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-mw7, my + 0.5);
      ctx.quadraticCurveTo(-mw7 * 0.5, my - 2.4, -2, my - 1.2);
      ctx.quadraticCurveTo(0, my - 0.4, 2, my - 1.2);
      ctx.quadraticCurveTo(mw7 * 0.5, my - 2.4, mw7, my + 0.5);
      ctx.quadraticCurveTo(mw7 * 0.42, my + 5.6, 0, my + 6.2);
      ctx.quadraticCurveTo(-mw7 * 0.42, my + 5.6, -mw7, my + 0.5);
      ctx.stroke();
      ctx.fillStyle = 'rgba(168, 100, 94, 0.26)';
      ctx.beginPath();
      ell(ctx, 0, my + 4.2, mw7 * 0.62, 3.2);
      ctx.fill();
    }
    if (cfg.likeness === 'buffett' && (mood === 'happy' || mood === 'laugh')) {
      mouth7 = true;
      const mw7 = SK.headR * 0.34;
      toonFill(ctx, (c) => {
        c.moveTo(-mw7, my);
        c.quadraticCurveTo(0, my - 5, mw7, my);
        c.quadraticCurveTo(mw7 * 0.8, my + 11, 0, my + 12);
        c.quadraticCurveTo(-mw7 * 0.8, my + 11, -mw7, my);
        c.closePath();
      }, '#7A2A2E', { outlineW: 2.6 });
      toonFill(ctx, (c) => {
        c.moveTo(-mw7 * 0.80, my - 0.5);
        c.quadraticCurveTo(0, my - 3.8, mw7 * 0.80, my - 0.5);
        c.lineTo(mw7 * 0.70, my + 3.0);
        c.quadraticCurveTo(0, my + 1.0, -mw7 * 0.70, my + 3.0);
        c.closePath();
      }, '#FFFFFF', { outlineW: 1.8 });
    }
    // ---- mood mouth chain (skipped when likeness mouth drew) ----
    if (!mouth7) {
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
    } // end mouth7 gate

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
  // ---- V9 High-Fidelity Jagged Torn-Paper Polygon Helper --------------------
  function traceTornPaperRect(ctx, hw, hh, seed = 1, opts = {}) {
    const rng = mulberry32(seed);
    const stepX = opts.stepX ?? 12;
    const stepY = opts.stepY ?? 9;
    const ampX = opts.ampX ?? 5.5; // ragged tear depth on left/right edges
    const ampY = opts.ampY ?? 4.0; // ragged tear depth on top/bottom edges
    const nx = Math.max(8, Math.round((hw * 2) / stepX));
    const ny = Math.max(4, Math.round((hh * 2) / stepY));
    ctx.beginPath();
    // Top edge (L -> R)
    for (let i = 0; i <= nx; i++) {
      const px = -hw + (hw * 2 * i) / nx;
      const py = -hh + (rng() - 0.5) * ampY * 2 + Math.sin(i * 1.4) * (ampY * 0.28);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    // Right torn edge (T -> B)
    for (let j = 1; j <= ny; j++) {
      const py = -hh + (hh * 2 * j) / ny;
      const px = hw + (rng() - 0.5) * ampX * 2.1;
      ctx.lineTo(px, py);
    }
    // Bottom edge (R -> L)
    for (let i = nx - 1; i >= 0; i--) {
      const px = -hw + (hw * 2 * i) / nx;
      const py = hh + (rng() - 0.5) * ampY * 2 + Math.cos(i * 1.3) * (ampY * 0.28);
      ctx.lineTo(px, py);
    }
    // Left torn edge (B -> T)
    for (let j = ny - 1; j >= 1; j--) {
      const py = -hh + (hh * 2 * j) / ny;
      const px = -hw + (rng() - 0.5) * ampX * 2.1;
      ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  // V11 Reference-Exact Active-Word RED Karaoke Torn-White Subtitle Strip!
  // Matches @iamnamang: each spoken word turns vivid crimson RED (#DF1E18) one-by-one
  // in real-time sync with vocal cadence (or exact Whisper/SRT word timestamps), while
  // the other words stay pure ink-black (#110D0C) on a steady 4-edge jagged paper scrap.
  // Supports:
  //   1) Plain string:  drawTornCaption(ctx, "CLASH OF CLANS", prog, idx) -> auto spoken-weight karaoke
  //   2) Timed cue obj: drawTornCaption(ctx, { words: [{w:"CLASH",s:0,e:0.35},...], time: lt }, prog, idx)
  //   3) Static legacy: drawTornCaption(ctx, "CLASH *OF* CLANS", prog, idx, { mode: "static" })
  function drawTornCaption(ctx, phraseOrCue, prog, index, yOrOpts = 982) {
    const opts = typeof yOrOpts === "object" && yOrOpts !== null ? yOrOpts : { y: yOrOpts };
    const y = opts.y ?? 982;
    const mode = opts.mode || "karaoke";

    let words = [];
    let activeIdx = -1;
    let activeWordProg = 0;

    if (phraseOrCue && typeof phraseOrCue === "object" && Array.isArray(phraseOrCue.words)) {
      words = phraseOrCue.words.map((item) => ({
        w: String(item.w || item.word || "").replace(/\*/g, "").trim(),
        s: Number(item.s ?? item.start ?? 0),
        e: Number(item.e ?? item.end ?? 0),
        red: false,
      })).filter((o) => o.w.length > 0);
      if (!words.length) return;
      const tCur = phraseOrCue.time ?? (words[0].s + Math.max(0, Math.min(1, prog)) * Math.max(0.01, words[words.length - 1].e - words[0].s));
      activeIdx = 0;
      for (let i = 0; i < words.length; i++) {
        if (tCur >= words[i].s) {
          activeIdx = i;
          const span = Math.max(0.05, words[i].e - words[i].s);
          activeWordProg = Math.max(0, Math.min(1, (tCur - words[i].s) / span));
        }
      }
    } else {
      const raw = typeof phraseOrCue === "object" && phraseOrCue !== null ? (phraseOrCue.text || "") : String(phraseOrCue || "");
      const parts = raw.trim().split(/\s+/);
      let redOn = false;
      for (const p of parts) {
        let w = p;
        let isRed = redOn;
        if (w[0] === "*") { redOn = true; isRed = true; w = w.slice(1); }
        if (w.length > 0 && w[w.length - 1] === "*") { redOn = false; isRed = true; w = w.slice(0, -1); }
        if (w.length > 0) words.push({ w, red: isRed });
      }
      if (!words.length) return;
      if (mode !== "static") {
        // Auto spoken-cadence weighting: proportional to syllable/char length so short words
        // ("OF", "KA", "NE") flash crisply and longer words ("BUILDER", "HUMARI") hold naturally!
        const weights = words.map((o) => {
          const cleanLen = o.w.replace(/[^A-Za-z0-9]/g, "").length;
          return Math.max(2.1, cleanLen) + 1.6;
        });
        const totalWt = weights.reduce((a, b) => a + b, 0);
        const pClamped = Math.max(0, Math.min(0.9999, prog));
        let cursor = pClamped * totalWt;
        activeIdx = words.length - 1;
        for (let i = 0; i < weights.length; i++) {
          if (cursor < weights[i]) {
            activeIdx = i;
            activeWordProg = cursor / weights[i];
            break;
          }
          cursor -= weights[i];
        }
      }
    }

    ctx.save();
    let fontSize = opts.fontSize ?? 54;
    ctx.font = `${fontSize}px "Anton", sans-serif`;
    let spaceW = ctx.measureText(" ").width;
    let totalW = words.reduce((a, o) => a + ctx.measureText(o.w).width, 0) + spaceW * (words.length - 1);
    const maxTextW = W - 110;
    if (totalW > maxTextW) {
      fontSize = Math.max(36, Math.floor(fontSize * (maxTextW / totalW)));
      ctx.font = `${fontSize}px "Anton", sans-serif`;
      spaceW = ctx.measureText(" ").width;
      totalW = words.reduce((a, o) => a + ctx.measureText(o.w).width, 0) + spaceW * (words.length - 1);
    }

    const padX = words.length === 1 ? 34 : 42;
    const stripW = Math.min(W - 44, totalW + padX * 2);
    const stripH = Math.round(fontSize * 1.54);
    const cx = W / 2;

    // Snappy spring overshoot pop-in on strip entrance only (stays rock-steady while red word moves!)
    const ep = Math.min(1, Math.max(0, prog * 9));
    const pop = ep < 0.72
      ? 0.86 + (ep / 0.72) * 0.17
      : 1.03 - ((ep - 0.72) / 0.28) * 0.03;

    ctx.translate(cx, y);
    ctx.rotate(Math.sin(index * 2.31) * 0.011);
    ctx.scale(pop, pop);

    // Crisp lifted paper drop shadow
    ctx.save();
    ctx.shadowColor = "rgba(14, 10, 8, 0.44)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 6;
    traceTornPaperRect(ctx, stripW / 2, stripH / 2, Math.floor(index * 977 + 19), {
      stepX: 11, stepY: 8, ampX: 5.5, ampY: 3.4,
    });
    ctx.fillStyle = "#FAF8F2";
    ctx.fill();
    ctx.restore();

    // Subtle deckle fiber bevel along torn rim
    ctx.save();
    traceTornPaperRect(ctx, stripW / 2, stripH / 2, Math.floor(index * 977 + 19), {
      stepX: 11, stepY: 8, ampX: 5.5, ampY: 3.4,
    });
    ctx.strokeStyle = "rgba(218, 210, 194, 0.78)";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // Bold condensed typography: active spoken word pops in vivid scarlet crimson (#DF1E18),
    // non-active words stay pure ink-black (#0E0A0C)!
    ctx.font = `${fontSize}px "Anton", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let wx = -totalW / 2;
    for (let i = 0; i < words.length; i++) {
      const o = words[i];
      const m = ctx.measureText(o.w).width;
      const isHighlight = mode === "static" ? o.red : (i === activeIdx);
      const wordCenterX = wx + m / 2;
      if (isHighlight) {
        const kick = mode === "static" ? 1 : (1 + Math.sin(Math.min(1, activeWordProg * 4.5) * Math.PI) * 0.055);
        ctx.save();
        ctx.translate(wordCenterX, 2);
        ctx.scale(kick, kick);
        ctx.fillStyle = "#DF1E18";
        ctx.fillText(o.w, 0, 0);
        ctx.restore();
      } else {
        ctx.fillStyle = "#0E0A0C";
        ctx.fillText(o.w, wordCenterX, 2);
      }
      wx += m + spaceW;
    }
    ctx.restore();
  }

  // V9 Mid-scene floating ripped-paper callout label ('cream' | 'yellow' | 'dark')
  // Exact match to "PRINCIPAL TAKAKURA", "GANGSTER?", "GANG KA BOSS?", "NAAM BHI FILMI!"
  function drawCalloutTag(ctx, text, prog, opts = {}) {
    const p = Math.max(0, Math.min(1, prog));
    if (p <= 0) return;
    const style = opts.style || 'yellow';
    const fontSize = opts.fontSize ?? (style === 'cream' ? 32 : 34);
    const seed = opts.seed ?? 404;

    ctx.save();
    ctx.font = `${fontSize}px "Anton", sans-serif`;
    const tw = ctx.measureText(text).width;
    const w = Math.max(opts.minW ?? 0, tw + (opts.padX ?? 44));
    const h = opts.h ?? Math.round(fontSize * 1.68);
    const cx = opts.x ?? W / 2;
    const cy = opts.y ?? 160;

    // Pop-in + optional fade out near end
    const popIn = Math.min(1, p * 7);
    const sc = popIn < 0.7 ? (0.4 + (popIn / 0.7) * 0.65) : (1.05 - ((popIn - 0.7) / 0.3) * 0.05);
    const driftY = Math.sin(p * Math.PI * 2 + seed) * (opts.floatAmp ?? 3.5);
    const alpha = opts.fadeOut && p > 0.85 ? Math.max(0, (1 - p) / 0.15) : 1;

    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy + driftY);
    ctx.rotate(rad(opts.tilt ?? -1.6));
    ctx.scale(sc, sc);

    const bg = style === 'dark' ? '#1E1A18'
      : style === 'cream' ? '#ECE6D8'
      : (opts.bg || '#F5D636');
    const fg = style === 'dark' ? '#FAF7F0' : (opts.color || '#181412');

    ctx.save();
    ctx.shadowColor = 'rgba(18, 12, 8, 0.34)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 5;
    traceTornPaperRect(ctx, w / 2, h / 2, seed, { stepX: 14, stepY: 10, ampX: 3.4, ampY: 2.2 });
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 2);
    ctx.restore();
  }

  // Backward-compatible hook banner (upgraded to reference torn canary-yellow strip!)
  function drawHookTag(ctx, text, prog, opts = {}) {
    const p = Math.max(0, Math.min(1, prog));
    const pop = Math.min(1, p * 5);
    const sc = pop < 0.75 ? (0.72 + (pop / 0.75) * 0.31) : (1.03 - ((pop - 0.75) / 0.25) * 0.03);
    const fontSize = opts.fontSize ?? 48;
    ctx.save();
    ctx.font = `${fontSize}px "Anton", sans-serif`;
    const tw = ctx.measureText(text).width;
    const w = Math.min(W - 76, Math.max(opts.minW ?? 520, tw + 74));
    const h = opts.h ?? 96;
    const cx = opts.x ?? W / 2;
    const cy = opts.y ?? 268;
    ctx.translate(cx, cy);
    ctx.rotate(rad(opts.tilt ?? -1.5));
    ctx.scale(sc, sc);

    ctx.save();
    ctx.shadowColor = 'rgba(18, 12, 8, 0.32)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 6;
    traceTornPaperRect(ctx, w / 2, h / 2, 707, { stepX: 18, stepY: 12, ampX: 4.0, ampY: 2.6 });
    ctx.fillStyle = opts.bg || '#F4DA36';
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = opts.color || '#181412';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 3);
    ctx.restore();
  }

  // Reference-exact 12-point serrated/scalloped crimson PART seal badge!
  function drawPartBadge(ctx, n, prog, opts = {}) {
    const p = Math.max(0, Math.min(1, prog));
    if (p <= 0) return;
    const pop = Math.min(1, p * 6);
    const sc = pop < 0.7 ? (0.2 + (pop / 0.7) * 0.88) : (1.08 - ((pop - 0.7) / 0.3) * 0.08);
    const cx = opts.x ?? (W * 0.815);
    const cy = opts.y ?? 160;
    const outerR = opts.r ?? 56;
    const innerR = outerR * 0.84;
    const spikes = 12;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rad(opts.tilt ?? 9));
    ctx.scale(sc, sc);

    const traceSeal = (rOut, rIn) => {
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i * Math.PI) / spikes;
        const r = i % 2 === 0 ? rOut : rIn;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    ctx.save();
    ctx.shadowColor = 'rgba(20, 10, 8, 0.34)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 5;
    traceSeal(outerR + 2.5, innerR + 2.5);
    ctx.fillStyle = '#FAF6EE';
    ctx.fill();
    ctx.restore();

    traceSeal(outerR, innerR);
    ctx.fillStyle = opts.color || '#DF2A20';
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${Math.round(outerR * 0.42)}px "Anton", sans-serif`;
    ctx.fillText(opts.label || 'PART', 0, -outerR * 0.26);
    ctx.font = `${Math.round(outerR * 0.76)}px "Anton", sans-serif`;
    ctx.fillText(String(n), 0, outerR * 0.25);
    ctx.restore();
  }

  // Complete 3-piece Opening Hook Stack (Exact match to ref_01_hook.png!):
  // 1. Dark charcoal torn eyebrow strip ("KASUKABE KA SACH")
  // 2. Wide canary-yellow torn main banner ("PRINCIPAL YA GANGSTER?")
  // 3. Red 12-point scalloped PART seal badge overlapping top-right
  function drawHookStack(ctx, opts = {}, prog = 1) {
    const p = Math.max(0, Math.min(1, prog));
    const fade = opts.fadeOut !== false && p > 0.88 ? Math.max(0, (1 - p) / 0.12) : 1;
    ctx.save();
    ctx.globalAlpha = fade;
    if (opts.eyebrow) {
      drawCalloutTag(ctx, opts.eyebrow, Math.min(1, p * 2.2), {
        style: 'dark',
        x: opts.x ?? W / 2,
        y: opts.eyebrowY ?? 154,
        fontSize: 28,
        padX: 30,
        h: 48,
        tilt: -0.6,
        floatAmp: 0,
        seed: 511,
      });
    }
    if (opts.title) {
      drawHookTag(ctx, opts.title, Math.min(1, p * 2.0), {
        x: opts.x ?? W / 2,
        y: opts.titleY ?? 262,
        fontSize: opts.fontSize ?? 46,
        tilt: opts.tilt ?? -1.6,
        h: opts.titleH ?? 94,
        minW: opts.minW,
      });
    }
    if (opts.part !== undefined && opts.part !== null) {
      drawPartBadge(ctx, opts.part, Math.max(0, (p - 0.06) * 2.2), {
        x: opts.partX ?? W * 0.818,
        y: opts.partY ?? 162,
        r: opts.partR ?? 55,
      });
    }
    ctx.restore();
  }

  // ---- CONFIGURABLE WATERMARK (default: @Sinket-X, exact ref placement) -----
  let WATERMARK_TEXT = '@Sinket-X';
  function setWatermark(text) {
    if (text === undefined || text === null) return;
    const cleaned = String(text).trim();
    if (cleaned === '' || cleaned.toLowerCase() === 'none' || cleaned.toLowerCase() === 'off') {
      WATERMARK_TEXT = '';
    } else {
      WATERMARK_TEXT = cleaned;
    }
  }
  function getWatermark() {
    return WATERMARK_TEXT;
  }
  function drawWatermark(ctx, opts = {}) {
    const label = opts.text !== undefined ? opts.text : WATERMARK_TEXT;
    if (!label) return;
    ctx.save();
    const x = opts.x ?? W / 2;
    const y = opts.y ?? 898; // Directly above torn caption strip (70.2% H — exact reference placement!)
    const size = opts.size ?? 28;
    ctx.font = `${size}px "Anton", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Subtle dark shadow + translucent warm cream text so it reads over both bright & dark scenes
    ctx.shadowColor = 'rgba(18, 12, 8, 0.44)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 1.5;
    ctx.globalAlpha = opts.alpha ?? 0.52;
    ctx.fillStyle = opts.color || '#FAF6EC';
    ctx.fillText(label.toUpperCase(), x, y);
    ctx.restore();
  }

  // ============================================================================
  // V9 TORN-PAPER TRANSITIONS — jagged vertical wipe + iconic center rip-open!
  // ============================================================================
  function buildJaggedVerticalSeam(baseX, seed = 909, step = 10, amp = 14) {
    const rng = mulberry32(seed);
    const pts = [];
    for (let yy = -16; yy <= H + 16; yy += step) {
      const coarse = Math.sin(yy * 0.022 + seed) * (amp * 0.55);
      const jagged = (rng() - 0.5) * amp * 1.45;
      pts.push([baseX + coarse + jagged, yy]);
    }
    return pts;
  }

  // Reference-exact jagged torn-paper vertical wipe (dir: 'right' L->R, or 'left' R->L)
  function transitionTornWipe(ctx, canvasA, canvasB, p, dir = 'left') {
    const q = easeInOutCubic(Math.max(0, Math.min(1, p)));
    const x = dir === 'right'
      ? (-45 + q * (W + 90))
      : (W + 45 - q * (W + 90));
    const seam = buildJaggedVerticalSeam(x, dir === 'right' ? 911 : 909, 10, 14);

    // Draw incoming scene B behind, or outgoing scene A clipped along torn edge
    ctx.drawImage(canvasB, 0, 0);

    // Cast soft paper shadow from the overlapping torn sheet onto Scene B
    ctx.save();
    ctx.beginPath();
    if (dir === 'right') {
      ctx.moveTo(W + 40, -20);
      for (let i = 0; i < seam.length; i++) ctx.lineTo(seam[i][0], seam[i][1]);
      ctx.lineTo(W + 40, H + 20);
    } else {
      ctx.moveTo(-40, -20);
      for (let i = 0; i < seam.length; i++) ctx.lineTo(seam[i][0], seam[i][1]);
      ctx.lineTo(-40, H + 20);
    }
    ctx.closePath();

    ctx.save();
    ctx.shadowColor = 'rgba(18, 12, 8, 0.42)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = dir === 'right' ? -6 : 6;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = '#F7F3EA';
    ctx.fill();
    ctx.restore();

    ctx.clip();
    ctx.drawImage(canvasA, 0, 0);
    ctx.restore();

    // Crisp white torn deckle paper fiber lip right along the rip edge
    ctx.save();
    ctx.beginPath();
    const lip = dir === 'right' ? -11 : 11;
    const rng2 = mulberry32(417);
    for (let i = 0; i < seam.length; i++) {
      const [sx, sy] = seam[i];
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    for (let i = seam.length - 1; i >= 0; i--) {
      const [sx, sy] = seam[i];
      ctx.lineTo(sx + lip + (rng2() - 0.5) * 6, sy);
    }
    ctx.closePath();
    ctx.fillStyle = '#FAF7F0';
    ctx.fill();
    ctx.strokeStyle = 'rgba(60, 48, 38, 0.20)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  function transitionTornV(ctx, canvasA, canvasB, p) {
    transitionTornWipe(ctx, canvasA, canvasB, p, 'right');
  }

  // ICONIC CENTER PAPER RIP-OPEN (ref_sheet2 frame 17 — "NARAM DIL THA" -> Poster room!)
  // Scene A literally rips down the vertical center along a dramatic zigzag tear
  // and pulls apart left & right with crisp white deckle edges revealing Scene B!
  function transitionTornSplit(ctx, canvasA, canvasB, p) {
    const q = easeInOutCubic(Math.max(0, Math.min(1, p)));
    // Slight settle zoom on incoming Scene B underneath
    ctx.save();
    const sB = 1.06 - q * 0.06;
    ctx.translate(W / 2, H / 2);
    ctx.scale(sB, sB);
    ctx.translate(-W / 2, -H / 2);
    ctx.drawImage(canvasB, 0, 0);
    ctx.restore();

    // Build dramatic jagged center tear line
    const rng = mulberry32(7331);
    const seam = [];
    for (let yy = -20; yy <= H + 20; yy += 28) {
      const zig = Math.sin(yy * 0.015) * 28 + (rng() - 0.5) * 34;
      seam.push([W * 0.5 + zig, yy]);
    }

    const sep = q * (W * 0.58 + 70);
    const tilt = q * 0.045;

    const drawHalf = (side) => {
      ctx.save();
      ctx.translate(side * sep, 0);
      ctx.translate(W * 0.5, H * 0.5);
      ctx.rotate(side * tilt);
      ctx.translate(-W * 0.5, -H * 0.5);

      // Build clipped half polygon
      const traceHalf = (offsetX = 0) => {
        ctx.beginPath();
        if (side < 0) {
          ctx.moveTo(-80, -30);
          for (let i = 0; i < seam.length; i++) ctx.lineTo(seam[i][0] + offsetX, seam[i][1]);
          ctx.lineTo(-80, H + 30);
        } else {
          ctx.moveTo(W + 80, -30);
          for (let i = 0; i < seam.length; i++) ctx.lineTo(seam[i][0] + offsetX, seam[i][1]);
          ctx.lineTo(W + 80, H + 30);
        }
        ctx.closePath();
      };

      // White torn paper deckle lip + shadow sticking out past the tear
      ctx.save();
      ctx.shadowColor = 'rgba(12, 8, 6, 0.55)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetX = -side * 6;
      ctx.shadowOffsetY = 4;
      traceHalf(-side * 12);
      ctx.fillStyle = '#FAF6EE';
      ctx.fill();
      ctx.restore();

      // Clipped Scene A half
      ctx.save();
      traceHalf(0);
      ctx.clip();
      ctx.drawImage(canvasA, 0, 0);
      ctx.restore();

      ctx.restore();
    };

    drawHalf(-1);
    drawHalf(1);
  }

  // Smooth zoom-in cross-blend (e.g. exterior bus zooming into interior cutaway)
  function transitionZoomCut(ctx, canvasA, canvasB, p) {
    const q = easeInOutCubic(Math.max(0, Math.min(1, p)));
    ctx.save();
    const sA = 1 + q * 0.28;
    ctx.translate(W / 2, H / 2);
    ctx.scale(sA, sA);
    ctx.translate(-W / 2, -H / 2);
    ctx.drawImage(canvasA, 0, 0);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = q;
    const sB = 1.12 - q * 0.12;
    ctx.translate(W / 2, H / 2);
    ctx.scale(sB, sB);
    ctx.translate(-W / 2, -H / 2);
    ctx.drawImage(canvasB, 0, 0);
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

  // ============================================================================
  // V6 OG-GRADE KIT — decoded from ref6 (U3v7S31rmsU + 6q-Vzhx5xEU):
  // hard-cut transitions, spotlight landing beam, UK terraced street, Indian
  // bazaar facades, globe with minis, thought cloud, pigeons, toy car, bed,
  // park bench, statue shatter, jail bars, stop-motion paper jitter.
  // ============================================================================

  // Stop-motion jitter for any prop: quantize time to 12fps, offset ±1.4px.
  function paperJitter(ctx, seed, t, amp = 1.4) {
    const qt = Math.floor(t * 12);
    const jr = mulberry32(seed * 911 + qt * 7);
    ctx.translate((jr() - 0.5) * 2 * amp, (jr() - 0.5) * 1.7 * amp);
    ctx.rotate((jr() - 0.5) * 0.007 * amp);
  }

  // Hard cut (the ONLY transition the reference reels use) — B replaces A
  // outright; the settle-in zoom lives in the timeline renderShot.
  function transitionHardCut(ctx, canvasA, canvasB, p) {
    ctx.drawImage(canvasB, 0, 0);
  }

  // Spotlight landing beam: layered translucent cone + elliptical ground pool
  // + slow flicker. Reference "roshni" shot @U3v7S31rmsU 28-36s.
  function spotlightBeam(ctx, x, topY, groundY, w0, w1, t, col = '236, 238, 244') {
    const flick = 0.9 + Math.sin(t * 2.1) * 0.06 + Math.sin(t * 5.3) * 0.04;
    const grad = ctx.createLinearGradient(x, topY, x, groundY);
    grad.addColorStop(0, `rgba(${col}, ${(0.30 * flick).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${col}, ${(0.16 * flick).toFixed(3)})`);
    ctx.beginPath();
    ctx.moveTo(x - w0 * 0.75, topY);
    ctx.lineTo(x - w1, groundY);
    ctx.lineTo(x + w1, groundY);
    ctx.lineTo(x + w0 * 0.75, topY);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - w0 * 0.42, topY);
    ctx.lineTo(x - w1 * 0.55, groundY);
    ctx.lineTo(x + w1 * 0.55, groundY);
    ctx.lineTo(x + w0 * 0.42, topY);
    ctx.closePath();
    ctx.fillStyle = `rgba(248, 250, 253, ${(0.20 * flick).toFixed(3)})`;
    ctx.fill();
    // ground pool (ellipse via squash)
    ctx.save();
    ctx.translate(x, groundY);
    ctx.scale(1, 0.22);
    const pg = ctx.createRadialGradient(0, 0, 8, 0, 0, w1);
    pg.addColorStop(0, `rgba(240, 242, 247, ${(0.60 * flick).toFixed(3)})`);
    pg.addColorStop(1, 'rgba(240, 242, 247, 0)');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(0, 0, w1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // UK terraced street row (brick houses, sash windows, colored doors, lamp,
  // postbox, cobble road) — day or night. opts: {x,y,scale,seed,night,roadY}
  function ukStreet(ctx, opts = {}, t = 0) {
    const x = opts.x ?? 0, y = opts.y ?? 0, sc = opts.scale ?? 1;
    const seed = opts.seed ?? 3;
    const night = !!opts.night;
    const roadY = opts.roadY ?? 1046;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    const rng = mulberry32(seed * 31 + 5);
    // sky band
    ctx.fillStyle = night ? '#232E3E' : '#C9DCE2';
    ctx.fillRect(-40, -40, 800, roadY + 40);
    // house row: 3 terraces
    const cols = [' #B0604A', '#B0604A', '#A65646', '#B46450'];
    const doors = ['#3E7C74', '#5E8A3C', '#4C74C8'];
    for (let i = 0; i < 3; i++) {
      const hx = -30 + i * 262;
      const hw = 262;
      const top = 150 + (rng() - 0.5) * 24;
      const bc = night ? adjustHex(cols[i + 1], -70) : cols[i + 1];
      // facade
      ctx.fillStyle = bc;
      ctx.fillRect(hx, top, hw, roadY - 130 - top);
      // roof + chimney
      ctx.fillStyle = night ? '#20242C' : '#3A3236';
      ctx.fillRect(hx - 10, top - 34, hw + 20, 36);
      ctx.fillRect(hx + hw * 0.22, top - 76, 34, 44);
      // brick lines
      ctx.strokeStyle = night ? 'rgba(20, 14, 16, 0.30)' : 'rgba(60, 28, 22, 0.22)';
      ctx.lineWidth = 2;
      for (let by = top + 14; by < roadY - 140; by += 16) {
        ctx.beginPath();
        ctx.moveTo(hx + 6, by);
        ctx.lineTo(hx + hw - 6, by);
        ctx.stroke();
        for (let bx = hx + 12 + (by / 16 % 2) * 14; bx < hx + hw - 8; bx += 30) {
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx, by + 16);
          ctx.stroke();
        }
      }
      // windows: 2 cols x 2 rows, white frame + blue glass + pane bars
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const wx = hx + 34 + c * 122, wy = top + 56 + r * 148;
          const ww = 62, wh = 84;
          const lit = night && (i + r + c) % 2 === 0;
          ctx.fillStyle = '#EFEAE0';
          ctx.fillRect(wx - 7, wy - 7, ww + 14, wh + 14);
          ctx.fillStyle = lit ? '#F2D98A' : (night ? '#2C3A4C' : '#9CC4D4');
          ctx.fillRect(wx, wy, ww, wh);
          ctx.strokeStyle = '#EFEAE0';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
          ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(46, 38, 52, 0.4)';
          ctx.lineWidth = 2.2;
          ctx.strokeRect(wx - 7, wy - 7, ww + 14, wh + 14);
          if (lit) lightPool(ctx, wx + ww / 2, wy + wh / 2, 90, 'rgba(255, 214, 130,', 0.22);
        }
      }
      // door + steps
      const dx = hx + hw / 2 - 32, dcol = night ? adjustHex(doors[i], -50) : doors[i];
      ctx.fillStyle = dcol;
      ctx.fillRect(dx, roadY - 208, 64, 82);
      ctx.fillStyle = '#EFEAE0';
      ctx.fillRect(dx - 8, roadY - 214, 80, 10);
      ctx.beginPath(); ctx.arc(dx + 52, roadY - 166, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = night ? '#4A4E56' : '#8C8880';
      ctx.fillRect(dx - 10, roadY - 126, 84, 10);
      // sill between rows
      ctx.fillStyle = night ? '#3A3E46' : '#B0AA9E';
      ctx.fillRect(hx + 20, top + 148, hw - 40, 8);
    }
    // sidewalk + road
    ctx.fillStyle = night ? '#565A62' : '#A8A29A';
    ctx.fillRect(-40, roadY - 26, 800, 30);
    ctx.fillStyle = night ? '#26262A' : '#565650';
    ctx.fillRect(-40, roadY, 800, 1290 - roadY + 40);
    if (night) {
      // cobbles
      const rngC = mulberry32(seed * 77);
      ctx.fillStyle = 'rgba(90, 92, 100, 0.5)';
      for (let i = 0; i < 90; i++) {
        const cx2 = -40 + rngC() * 800;
        const cy2 = roadY + 8 + rngC() * (1260 - roadY);
        ell(ctx, cx2, cy2, 10 + rngC() * 12, 6 + rngC() * 5);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = 'rgba(240, 238, 230, 0.75)';
      for (let i = 0; i < 5; i++) ctx.fillRect(20 + i * 160, roadY + 40, 74, 7);
    }
    // street lamp (glowing at night) at x=92
    const lx = 96, ltop = roadY - 330;
    ctx.strokeStyle = night ? '#101418' : '#2E2830';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(lx, roadY - 18); ctx.lineTo(lx, ltop + 26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx - 16, roadY - 18); ctx.lineTo(lx, roadY - 44); ctx.lineTo(lx + 16, roadY - 18); ctx.stroke();
    ctx.fillStyle = night ? '#101418' : '#2E2830';
    ctx.beginPath();
    ctx.moveTo(lx - 15, ltop + 30); ctx.lineTo(lx - 11, ltop); ctx.lineTo(lx + 11, ltop); ctx.lineTo(lx + 15, ltop + 30);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = night ? '#F5DF9A' : '#D8D4C8';
    ctx.fillRect(lx - 10, ltop + 8, 20, 18);
    if (night) {
      lightPool(ctx, lx, ltop + 20, 130, 'rgba(255, 222, 140,', 0.5);
      lightPool(ctx, lx, roadY - 40, 170, 'rgba(255, 214, 130,', 0.26);
    }
    // red postbox
    const px = 618, py = roadY - 118;
    toonFill(ctx, (c) => {
      c.moveTo(px - 24, py + 46);
      c.lineTo(px - 24, py - 40);
      c.quadraticCurveTo(px, py - 66, px + 24, py - 40);
      c.lineTo(px + 24, py + 46);
      c.closePath();
    }, night ? '#7E2820' : '#C03A2C', { outlineW: 3 });
    ctx.fillStyle = night ? '#58201A' : '#8E2A20';
    ctx.fillRect(px - 13, py - 26, 26, 8);
    ctx.fillStyle = 'rgba(240, 236, 226, 0.75)';
    ctx.font = '14px "Anton", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('POST', px, py + 14);
    ctx.restore();
  }

  // Indian bazaar facade stack (pastel houses, shuttered arch windows, striped
  // awnings, balcony, shop shelves, power pole) — reference John market look.
  function bazaarRow(ctx, opts = {}, t = 0) {
    const x = opts.x ?? 0, y = opts.y ?? 0, sc = opts.scale ?? 1;
    const seed = opts.seed ?? 9;
    const warm = !!opts.warm;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    const rng = mulberry32(seed * 41 + 9);
    const pinks = ['#E8B4C8', '#F2E3C2', '#C8DCC0', '#C8B8D8', '#EFD98A', '#E8C4B0'];
    const floory = opts.floorY ?? 940;
    // sky / haze behind
    ctx.fillStyle = warm ? '#EFD5B0' : '#CBDCE0';
    ctx.fillRect(-40, -40, 800, floory + 40);
    // 3x2 building grid with overlapping heights
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 2; i++) {
        const bw = 300 + rng() * 90;
        const bx = -60 + i * 330 + (rng() - 0.5) * 30;
        const bh = 300 + rng() * 130;
        const by = floory - 90 - r * 240 - bh + 60;
        const col = warm ? adjustHex(pinks[Math.floor(rng() * 6)], 18) : pinks[Math.floor(rng() * 6)];
        ctx.fillStyle = col;
        ctx.fillRect(bx, by, bw, bh + 40);
        ctx.strokeStyle = 'rgba(58, 44, 40, 0.30)';
        ctx.lineWidth = 3;
        ctx.strokeRect(bx, by, bw, bh + 40);
        // arched windows 2x2
        for (let wr = 0; wr < 2; wr++) {
          for (let wc = 0; wc < 2; wc++) {
            const wx = bx + 40 + wc * (bw * 0.44), wy = by + 40 + wr * 118;
            ctx.fillStyle = '#4A3E44';
            ctx.beginPath();
            ctx.moveTo(wx, wy + 40);
            ctx.arc(wx + 26, wy + 40, 26, Math.PI, 0);
            ctx.lineTo(wx + 52, wy + 40);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = adjustHex(col, -50);
            ctx.lineWidth = 5;
            ctx.stroke();
            // shutters
            ctx.fillStyle = adjustHex(col, -66);
            ctx.fillRect(wx - 9, wy + 6, 9, 62);
            ctx.fillRect(wx + 52, wy + 6, 9, 62);
          }
        }
        // awning between floors
        const ay = by + bh * 0.52;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(bx + 14, ay);
        ctx.lineTo(bx + bw - 14, ay);
        ctx.lineTo(bx + bw - 28, ay + 34);
        ctx.lineTo(bx + 28, ay + 34);
        ctx.closePath();
        ctx.clip();
        for (let s2 = 0; s2 < 9; s2++) {
          ctx.fillStyle = s2 % 2 ? '#E8C84E' : '#3C7C4E';
          ctx.fillRect(bx + 14 + s2 * (bw - 28) / 9, ay - 4, (bw - 28) / 9 + 1, 42);
        }
        ctx.restore();
        ctx.strokeStyle = 'rgba(58, 44, 40, 0.35)';
        ctx.lineWidth = 2.4;
        ctx.strokeRect(bx + 14, ay, bw - 28, 34);
        // balcony rail + plant
        if (r === 1 && i === 1) {
          ctx.strokeStyle = '#3A3E44';
          ctx.lineWidth = 4;
          for (let b2 = 0; b2 < 8; b2++) {
            ctx.beginPath();
            ctx.moveTo(bx + 60 + b2 * 26, by + bh - 74);
            ctx.lineTo(bx + 60 + b2 * 26, by + bh - 30);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.moveTo(bx + 52, by + bh - 74); ctx.lineTo(bx + bw - 44, by + bh - 74);
          ctx.moveTo(bx + 52, by + bh - 30); ctx.lineTo(bx + bw - 44, by + bh - 30);
          ctx.stroke();
          pottedPlant(ctx, bx + bw - 62, by + bh - 76, 0.5, seed + r, '#5E7A4A');
        }
      }
    }
    // street-level shop shelves with colorful goods
    for (let i = 0; i < 2; i++) {
      const sx = 30 + i * 380, sy = floory - 128;
      ctx.fillStyle = warm ? '#8A6242' : '#6E5A48';
      ctx.fillRect(sx, sy, 210, 84);
      ctx.fillStyle = 'rgba(40, 28, 22, 0.35)';
      ctx.fillRect(sx, sy + 26, 210, 5);
      ctx.fillRect(sx, sy + 56, 210, 5);
      const rngG = mulberry32(seed * 5 + i);
      const goods = ['#D84A3A', '#E8B23A', '#3C7C4E', '#4C74C8', '#D87AB0', '#E8E2D2'];
      for (let g2 = 0; g2 < 9; g2++) {
        ctx.fillStyle = goods[Math.floor(rngG() * 6)];
        ctx.beginPath();
        ctx.arc(sx + 20 + (g2 % 5) * 44, sy + 13 + Math.floor(g2 / 5) * 30, 11, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // power pole + sagging wires
    ctx.strokeStyle = '#6E5E50';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(500, floory - 470); ctx.lineTo(500, floory - 40); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(462, floory - 452); ctx.lineTo(538, floory - 452); ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = 'rgba(52, 42, 38, 0.8)';
    ctx.beginPath(); ctx.moveTo(462, floory - 448);
    ctx.quadraticCurveTo(200, floory - 380, -40, floory - 420); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(538, floory - 448);
    ctx.quadraticCurveTo(760, floory - 370, 760, floory - 420); ctx.stroke();
    ctx.restore();
  }

  // Globe finale: paper earth + ring of mini humans + stars — reference shot.
  function globeMinis(ctx, opts = {}, t = 0) {
    const cx = opts.x ?? W / 2, cy = opts.y ?? 640, r = opts.r ?? 268;
    const seed = opts.seed ?? 4;
    const spin = t * 0.06;
    ctx.save();
    // stars
    const rng = mulberry32(seed * 13);
    for (let i = 0; i < 26; i++) {
      const sx = rng() * W, sy = rng() * H * 0.9;
      const tw2 = 0.5 + Math.sin(t * 2 + i * 1.7) * 0.5;
      ctx.fillStyle = `rgba(236, 240, 244, ${(0.25 + tw2 * 0.5).toFixed(2)})`;
      const sr = 1.5 + rng() * 2.6;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      if (i % 6 === 0) {
        ctx.strokeStyle = `rgba(236, 240, 244, ${(0.3 + tw2 * 0.4).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(sx - sr * 3, sy); ctx.lineTo(sx + sr * 3, sy);
        ctx.moveTo(sx, sy - sr * 3); ctx.lineTo(sx, sy + sr * 3);
        ctx.stroke();
      }
    }
    // ocean sphere
    const og = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.2, cx, cy, r);
    og.addColorStop(0, '#8FC0E0');
    og.addColorStop(0.55, '#6BA8CC');
    og.addColorStop(1, '#4A86B4');
    toonFill(ctx, (c) => ell(c, cx, cy, r, r), og, { outlineW: 4 });
    // continents
    const rngL = mulberry32(seed * 29);
    for (let i = 0; i < 7; i++) {
      const la = rngL() * Math.PI * 2, ld = rngL() * r * 0.62;
      const lx2 = cx + Math.cos(la) * ld, ly2 = cy + Math.sin(la) * ld * 0.9;
      const lr = 34 + rngL() * 44;
      ctx.fillStyle = '#7CA84E';
      ctx.beginPath();
      ctx.moveTo(lx2 - lr, ly2);
      ctx.quadraticCurveTo(lx2 - lr * 0.4, ly2 - lr * 0.8, lx2 + lr * 0.5, ly2 - lr * 0.4);
      ctx.quadraticCurveTo(lx2 + lr, ly2 + lr * 0.1, lx2 + lr * 0.3, ly2 + lr * 0.6);
      ctx.quadraticCurveTo(lx2 - lr * 0.3, ly2 + lr, lx2 - lr, ly2);
      ctx.closePath();
      ctx.fill();
    }
    // cloud streaks
    ctx.fillStyle = 'rgba(244, 248, 250, 0.8)';
    ell(ctx, cx - r * 0.42, cy - r * 0.34, r * 0.34, r * 0.075); ctx.fill();
    ell(ctx, cx + r * 0.2, cy + r * 0.44, r * 0.28, r * 0.06); ctx.fill();
    // pale paper rim
    ctx.strokeStyle = 'rgba(248, 244, 236, 0.8)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, r + 2, 0, Math.PI * 2); ctx.stroke();
    // minis STAND on the edge — feet on circle, heads outward (reference)
    const minis = [
      { skin: '#F6CBA6', top: '#4C74C8', hair: '#2E2830' },
      { skin: '#C68E62', top: '#C03A2C', hair: '#1E1A22' },
      { skin: '#8A5E3C', top: '#E8C84E', hair: '#181418' },
      { skin: '#F2D9B8', top: '#3C7C4E', hair: '#D8D2C6' },
      { skin: '#E8B48E', top: '#D87AB0', hair: '#5B3A24' },
      { skin: '#A87850', top: '#EFEAE0', hair: '#181418' },
    ];
    for (let i = 0; i < 10; i++) {
      const a = spin + (i / 10) * Math.PI * 2;
      const fx = cx + Math.cos(a) * (r - 4);
      const fy = cy + Math.sin(a) * (r - 4);
      const sc = (0.56 + 0.16 * (0.5 + 0.5 * Math.sin(a))) ; // front minis bigger
      const m = minis[i % 6];
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(a + Math.PI / 2); // local up = outward
      ctx.scale(sc, sc);
      if (Math.sin(a) < -0.2) ctx.globalAlpha = 0.94;
      // tiny body (feet at local 0,0, head up)
      toonFill(ctx, (c) => rr(c, -13, -30, 11, 30, 5), adjustHex(m.top, -40), { outlineW: 2.4 });
      toonFill(ctx, (c) => rr(c, 2, -30, 11, 30, 5), adjustHex(m.top, -40), { outlineW: 2.4 });
      toonFill(ctx, (c) => rr(c, -17, -88, 34, 62, 14), m.top, { outlineW: 2.8 });
      // arms
      toonFill(ctx, (c) => caps(c, -16, -80, -22, -42, 7, 6), m.top, { outlineW: 2.2 });
      toonFill(ctx, (c) => caps(c, 16, -80, 22, -42, 7, 6), m.top, { outlineW: 2.2 });
      // head
      toonFill(ctx, (c) => ell(c, 0, -104, 21, 23), m.skin, { outlineW: 2.8 });
      toonFill(ctx, (c) => ell(c, 0, -112, 21, 13), m.hair, { outlineW: 2.4 });
      // face
      ctx.fillStyle = '#2E2830';
      ctx.beginPath(); ctx.arc(-7, -104, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(7, -104, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2E2830';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -97, 5, 0.15, Math.PI - 0.15); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Thought cloud with mini figures inside (reference imagination shots).
  function thoughtCloud(ctx, opts = {}, t = 0) {
    const cx = opts.x ?? W / 2, cy = opts.y ?? 260, w = opts.w ?? 420, h = opts.h ?? 200;
    const seed = opts.seed ?? 6;
    ctx.save();
    const rng = mulberry32(seed * 61);
    ctx.fillStyle = 'rgba(250, 248, 242, 0.96)';
    for (let i = 0; i < 12; i++) {
      const px = cx + (rng() - 0.5) * w * 0.86, py = cy + (rng() - 0.5) * h * 0.7;
      ell(ctx, px, py, 40 + rng() * 46, 30 + rng() * 32);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(58, 44, 40, 0.28)';
    ctx.lineWidth = 2.6;
    // trailing bubbles toward speaker
    ctx.beginPath(); ctx.arc(cx - w * 0.36, cy + h * 0.52, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx - w * 0.46, cy + h * 0.78, 8, 0, Math.PI * 2); ctx.stroke();
    // minis inside (silhouettes)
    ctx.fillStyle = 'rgba(88, 72, 64, 0.75)';
    for (let i = 0; i < 4; i++) {
      const mx = cx + (rng() - 0.5) * w * 0.6, my = cy + (rng() - 0.5) * h * 0.3 + 10;
      ctx.beginPath(); ctx.arc(mx, my - 26, 13, 0, Math.PI * 2); ctx.fill();
      rr(ctx, mx - 12, my - 12, 24, 34, 9); ctx.fill();
    }
    ctx.restore();
  }

  // Pigeons (park floor) — reference waddling birds.
  function pigeons(ctx, opts = {}, t = 0) {
    const bx = opts.x ?? 140, by = opts.y ?? 980, n = opts.n ?? 6, seed = opts.seed ?? 2;
    const sc = opts.scale ?? 1;
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(sc, sc);
    const rng = mulberry32(seed * 47);
    for (let i = 0; i < n; i++) {
      const px = rng() * 460, py = rng() * 90;
      const wob = Math.sin(t * 2.2 + i * 2.4) * 5;
      const dir = rng() > 0.5 ? 1 : -1;
      ctx.save();
      ctx.translate(px + wob, py);
      ctx.scale(dir, 1);
      toonFill(ctx, (c) => ell(c, 0, 0, 20, 13), '#9AA4B0', { outlineW: 2.6 });
      toonFill(ctx, (c) => ell(c, -4, -4, 13, 8), '#5E6A78', { outlineW: 2.2, paperEdge: false });
      toonFill(ctx, (c) => ell(c, 16, -9, 8, 7), '#8A94A0', { outlineW: 2.4 });
      ctx.fillStyle = '#E8A83A';
      ctx.beginPath();
      ctx.moveTo(23, -9); ctx.lineTo(31, -7); ctx.lineTo(23, -5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2E2830';
      ctx.beginPath(); ctx.arc(18, -10, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#C87A3A';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-3, 12); ctx.lineTo(-3, 17); ctx.moveTo(5, 12); ctx.lineTo(5, 17); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Toy car (reference lime mini) with optional roof driver.
  function toyCar(ctx, opts = {}, t = 0) {
    const cx = opts.x ?? 360, cy = opts.y ?? 950, w = opts.w ?? 330;
    const col = opts.col || '#8CB84E';
    const driver = !!opts.driver;
    const roll = t * (opts.drive ? 4.2 : 0);
    const h = w * 0.52;
    ctx.save();
    ctx.translate(cx, cy);
    // body
    toonFill(ctx, (c) => {
      c.moveTo(-w / 2, 0);
      c.quadraticCurveTo(-w / 2, -h * 0.42, -w * 0.34, -h * 0.44);
      c.quadraticCurveTo(-w * 0.22, -h * 0.86, -w * 0.02, -h * 0.86);
      c.quadraticCurveTo(w * 0.2, -h * 0.86, w * 0.3, -h * 0.4);
      c.quadraticCurveTo(w * 0.46, -h * 0.4, w * 0.5, -h * 0.14);
      c.quadraticCurveTo(w * 0.52, 0, w * 0.44, 0);
      c.closePath();
    }, col, { outlineW: 3.6 });
    // window band
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-w * 0.30, -h * 0.46);
    ctx.quadraticCurveTo(-w * 0.2, -h * 0.78, -w * 0.02, -h * 0.78);
    ctx.quadraticCurveTo(w * 0.16, -h * 0.78, w * 0.26, -h * 0.42);
    ctx.closePath();
    ctx.fillStyle = '#D8E8EE';
    ctx.fill();
    ctx.strokeStyle = 'rgba(46, 38, 52, 0.5)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();
    // wheels
    for (const sgn of [-1, 1]) {
      const wx = sgn * w * 0.30, wy = 6;
      toonFill(ctx, (c) => ell(c, wx, wy, w * 0.115, w * 0.115), '#26222E', { outlineW: 3 });
      toonFill(ctx, (c) => ell(c, wx + Math.cos(roll) * 4, wy, w * 0.05, w * 0.05), '#D8D4C8', { outlineW: 2.2 });
    }
    // headlight + bumper
    ctx.fillStyle = '#F2E19A';
    ell(ctx, w * 0.455, -h * 0.2, 7, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(46, 38, 52, 0.4)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-w * 0.5, -h * 0.08); ctx.lineTo(-w * 0.42, -h * 0.08); ctx.stroke();
    // roof driver (sits on top, reference gag)
    if (driver) {
      ctx.save();
      ctx.translate(0, -h * 0.86);
      toonFill(ctx, (c) => ell(c, 0, -12, 20, 22), '#F6CBA6', { outlineW: 3 });
      toonFill(ctx, (c) => {
        c.moveTo(-21, -18);
        c.quadraticCurveTo(-22, -34, -2, -32);
        c.quadraticCurveTo(20, -34, 21, -18);
        c.quadraticCurveTo(6, -26, -21, -18);
        c.closePath();
      }, '#3A3028', { outlineW: 2.8 });
      ctx.fillStyle = '#2E2830';
      ctx.beginPath(); ctx.arc(-6, -12, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(7, -12, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // Bed side view with sleeper + teddy (reference night shot).
  function bedSide(ctx, opts = {}, t = 0) {
    const cx = opts.x ?? 380, cy = opts.y ?? 880, sc = opts.scale ?? 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    const breathe = Math.sin(t * 1.4) * 2.2;
    // headboard + frame
    toonFill(ctx, (c) => rr(c, -210, -210, 46, 220, 10), '#8A5E3C', { outlineW: 3 });
    toonFill(ctx, (c) => rr(c, 150, -140, 40, 150, 10), '#8A5E3C', { outlineW: 3 });
    // mattress
    toonFill(ctx, (c) => rr(c, -170, -110, 330, 66, 12), '#EFEAE0', { outlineW: 3 });
    // pillow
    toonFill(ctx, (c) => rr(c, -150, -150, 120, 44, 16), '#F7F4EC', { outlineW: 3 });
    // sleeper: head + closed eye + hair
    ctx.save();
    ctx.translate(-96, -168);
    ctx.rotate(0.22);
    toonFill(ctx, (c) => ell(c, 0, 0, 34, 30), '#F6CBA6', { outlineW: 3 });
    toonFill(ctx, (c) => {
      c.moveTo(-35, -6);
      c.quadraticCurveTo(-38, -30, -6, -30);
      c.quadraticCurveTo(26, -32, 35, -10);
      c.quadraticCurveTo(10, -22, -35, -6);
      c.closePath();
    }, '#2E241E', { outlineW: 2.8 });
    ctx.strokeStyle = '#3E322C';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, 4); ctx.quadraticCurveTo(-4, 8, 4, 4);
    ctx.stroke();
    ctx.restore();
    // teddy
    ctx.save();
    ctx.translate(-40, -140 + breathe * 0.4);
    toonFill(ctx, (c) => ell(c, 0, 0, 16, 13), '#B08050', { outlineW: 2.6 });
    toonFill(ctx, (c) => ell(c, 0, -16, 11, 10), '#B08050', { outlineW: 2.4 });
    toonFill(ctx, (c) => ell(c, -6, -24, 4, 4), '#B08050', { outlineW: 2 });
    toonFill(ctx, (c) => ell(c, 6, -24, 4, 4), '#B08050', { outlineW: 2 });
    ctx.fillStyle = '#3E322C';
    ctx.beginPath(); ctx.arc(-4, -16, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(4, -16, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // striped blanket
    ctx.save();
    ctx.beginPath();
    rr(ctx, -50, -126 + breathe, 190, 84, 10);
    ctx.clip();
    ctx.fillStyle = '#5B84C4';
    ctx.fillRect(-50, -126 + breathe, 190, 84);
    ctx.fillStyle = '#E8EEF4';
    for (let i = 0; i < 5; i++) ctx.fillRect(-50 + i * 44 + 8, -126 + breathe, 18, 84);
    ctx.restore();
    ctx.strokeStyle = 'rgba(46, 38, 52, 0.45)';
    ctx.lineWidth = 2.6;
    rr(ctx, -50, -126 + breathe, 190, 84, 10);
    ctx.stroke();
    // legs of bed
    toonFill(ctx, (c) => rr(c, -160, -48, 16, 52, 5), '#6E4A30', { outlineW: 2.6 });
    toonFill(ctx, (c) => rr(c, 150, -48, 16, 52, 5), '#6E4A30', { outlineW: 2.6 });
    ctx.restore();
  }

  // Park bench (reference reading scene).
  function parkBench(ctx, opts = {}, t = 0) {
    const cx = opts.x ?? 120, cy = opts.y ?? 880, sc = opts.scale ?? 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    toonFill(ctx, (c) => rr(c, -110, -96, 220, 16, 6), '#8A5E3C', { outlineW: 3 });
    toonFill(ctx, (c) => rr(c, -110, -160, 220, 14, 6), '#8A5E3C', { outlineW: 3 });
    toonFill(ctx, (c) => rr(c, -110, -128, 220, 14, 6), '#8A5E3C', { outlineW: 3 });
    toonFill(ctx, (c) => caps(c, -92, -96, -100, 0, 7, 8), '#3E322C', { outlineW: 2.6 });
    toonFill(ctx, (c) => caps(c, 92, -96, 100, 0, 7, 8), '#3E322C', { outlineW: 2.6 });
    toonFill(ctx, (c) => caps(c, -96, -160, -100, -96, 6, 7), '#3E322C', { outlineW: 2.4 });
    toonFill(ctx, (c) => caps(c, 96, -160, 100, -96, 6, 7), '#3E322C', { outlineW: 2.4 });
    ctx.restore();
  }

  // Statue shatter burst (reference golden statue break).
  function shatterShards(ctx, opts = {}, t = 0) {
    const cx = opts.x ?? W / 2, cy = opts.y ?? 560;
    const n = opts.n ?? 24, seed = opts.seed ?? 8;
    const col = opts.color || '#E2B93C';
    const prog = Math.max(0, Math.min(1, t / 0.9));
    ctx.save();
    const rng = mulberry32(seed * 91);
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2;
      const d = (0.25 + rng() * 0.75) * prog;
      const sx = cx + Math.cos(a) * d * 330;
      const sy = cy + Math.sin(a) * d * 300 + d * d * 260;
      const rot = rng() * Math.PI * 2 + prog * (rng() - 0.5) * 8;
      const sr = 20 + rng() * 46;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      ctx.globalAlpha = Math.min(1, 1.4 - prog * 0.5);
      ctx.fillStyle = rng() > 0.35 ? col : adjustHex(col, -38);
      ctx.beginPath();
      ctx.moveTo(-sr * 0.6, -sr * 0.4);
      ctx.lineTo(sr * 0.5, -sr * 0.55);
      ctx.lineTo(sr * 0.62, sr * 0.35);
      ctx.lineTo(-sr * 0.3, sr * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(58, 44, 24, 0.6)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Jail bars overlay (reference lockup scenes).
  function jailBars(ctx, opts = {}, t = 0) {
    const x = opts.x ?? 0, y = opts.y ?? 0, h = opts.h ?? H;
    ctx.save();
    ctx.translate(x, y);
    for (let i = 0; i < 7; i++) {
      const bx = 30 + i * 108;
      ctx.fillStyle = '#14100E';
      ctx.fillRect(bx, 0, 17, h);
      ctx.fillStyle = 'rgba(210, 214, 220, 0.14)';
      ctx.fillRect(bx + 3, 0, 4, h);
    }
    ctx.fillStyle = '#14100E';
    ctx.fillRect(0, y + h * 0.42, W, 12);
    ctx.restore();
  }


  // ============================================================================
  // V9 STORYBOOK WATERCOLOR PUPPET ENGINE (drawStoryChar)
  // Built directly from deep visual analysis of classic illustrated Hindi reels:
  // - Clean charcoal ink outlines (no clunky white limb sticker halos)
  // - Expressive adult ('rect'/'oval'/'round') & chibi kid proportions
  // - Jointed elbow-seam arms, textured coiled perm / swoop / buzz / pigtail hair
  // - Tinted rectangular glasses, anime/dot/squint/happy eyes, comic FX
  // - Full acting poses: walk, run, fall, sit, drive, wave, cheer, carryChild
  // ============================================================================
  function drawStoryChar(ctx, cfg = {}, pose = {}, t = 0) {
    const x = cfg.x ?? W * 0.5;
    const yBase = cfg.y ?? 880;
    const sc = cfg.scale ?? 1.0;
    const isKid = cfg.bodyType === 'kid' || !!cfg.child;
    const flipX = pose.flipX || cfg.flipX ? -1 : 1;
    const seed = cfg.seed ?? 11;

    const skin = cfg.skin || (isKid ? '#F9DFC2' : '#F3BE8E');
    const skinShade = adjustHex(skin, -18);
    const hair = cfg.hair || '#463529';
    const topColor = cfg.topColor || (isKid ? '#5EB8E5' : '#F7DA3B');
    const innerColor = cfg.innerColor || '#3D4866';
    const pantsColor = cfg.pantsColor || (isKid ? '#E89548' : '#735334');
    const shoeColor = cfg.shoeColor || (isKid ? '#8B7B6B' : '#4E3929');
    const headShape = cfg.headShape || (isKid ? 'round' : 'rect');
    const eyeStyle = pose.eyeStyle || cfg.eyeStyle || (isKid ? 'anime' : 'squint');
    const mood = pose.mood || 'neutral';
    const hairstyle = cfg.hairstyle || (isKid ? 'crop' : 'perm');

    const walking = !!(pose.walk || pose.run);
    const cadence = pose.run ? 9.5 : 6.2;
    const runAmp = pose.run ? 1.55 : 1.0;
    const bounce = pose.cheer
      ? Math.abs(Math.sin(t * 7.5 + seed)) * 11
      : walking
        ? Math.abs(Math.sin(t * cadence + seed)) * (pose.run ? 10 : 5.5)
        : Math.sin(t * 2.4 + seed) * 1.6;

    // 10fps stop-motion organic paper boil (subtle, never jittery)
    const qt = Math.floor(t * 10);
    const jr = mulberry32(seed * 733 + qt * 13);
    const jx = (jr() - 0.5) * 1.4;
    const jy = (jr() - 0.5) * 1.2;

    ctx.save();
    ctx.translate(x + jx, yBase + jy - (pose.fall ? 0 : bounce * sc));
    if (pose.fall) {
      ctx.translate(0, -18 * sc);
      ctx.rotate(rad(pose.fallAngle ?? -84));
    } else if (pose.tilt) {
      ctx.rotate(rad(pose.tilt));
    }
    ctx.scale(sc * flipX, sc);

    // Grounded soft watercolor contact shadow
    if (!pose.noShadow && !pose.sit && !pose.fall) {
      ctx.save();
      ctx.fillStyle = 'rgba(34, 24, 16, 0.24)';
      ell(ctx, 0, 4, isKid ? 44 : 62, isKid ? 10 : 13);
      ctx.fill();
      ctx.restore();
    }

    // Proportions (feet at y = 0)
    const P = isKid
      ? {
          legTop: -62, legW: 13, hipW: 36,
          torsoTop: -124, torsoBot: -56, torsoW: 40,
          headCY: -168, headRX: 46, headRY: 44,
          shoX: 38, shoY: -116, upperL: 28, foreL: 24, armW: 10.5,
        }
      : {
          legTop: -146, legW: 16, hipW: 54,
          torsoTop: -316, torsoBot: -136, torsoW: 66,
          headCY: -380, headRX: 56, headRY: 66,
          shoX: 60, shoY: -302, upperL: 66, foreL: 58, armW: 14.5,
        };

    const sitDrop = pose.sit ? (isKid ? 24 : 56) : 0;
    const stride = walking ? Math.sin(t * cadence + seed) * (isKid ? 18 : 26) * runAmp : 0;

    // ---- 1. LEGS & SHOES ---------------------------------------------------
    const drawLeg = (side, sw) => {
      const hx = side * (isKid ? 15 : 22);
      const hy = P.legTop + sitDrop;
      const fx = hx + sw;
      const fy = pose.sit ? hy + (isKid ? 32 : 52) : -8;

      if (isKid) {
        // Shorts leg + bare shin + sock + shoe
        const shortEndY = hy + 22;
        toonFill(ctx, (c) => {
          c.moveTo(hx - 14, hy); c.lineTo(hx + 14, hy);
          c.lineTo(hx + sw * 0.35 + 13, shortEndY); c.lineTo(hx + sw * 0.35 - 13, shortEndY);
          c.closePath();
        }, pantsColor, { outlineW: 2.3, verticalGrain: true });
        // Bare shin
        toonFill(ctx, (c) => caps(c, hx + sw * 0.35, shortEndY - 2, fx, fy - 4, 7.5, 6.5), skin, { outlineW: 2.2 });
        // Cute white sock + sneaker
        toonFill(ctx, (c) => ell(ctx, fx + side * 4, fy + 4, 15, 7.5), shoeColor, { outlineW: 2.3 });
      } else {
        // Tall tapered crayon-textured trousers (vertical colored-pencil grain!)
        toonFill(ctx, (c) => {
          c.moveTo(hx - P.legW, hy);
          c.lineTo(hx + P.legW, hy);
          c.lineTo(fx + P.legW * 0.84, fy);
          c.lineTo(fx - P.legW * 0.84, fy);
          c.closePath();
        }, pantsColor, { outlineW: 2.5, verticalGrain: true, hatchCount: 12 });
        // Rounded slip-on shoe
        toonFill(ctx, (c) => {
          c.moveTo(fx - 17, fy + 8);
          c.quadraticCurveTo(fx - 18, fy - 5, fx, fy - 5);
          c.quadraticCurveTo(fx + 22, fy - 4, fx + 22, fy + 5);
          c.quadraticCurveTo(fx + 20, fy + 10, fx - 14, fy + 10);
          c.closePath();
        }, shoeColor, { outlineW: 2.4 });
      }
    };
    drawLeg(-1, -stride);
    drawLeg(1, stride);

    // ---- 2. TORSO / OUTFIT -------------------------------------------------
    const tTop = P.torsoTop + sitDrop;
    const tBot = P.torsoBot + sitDrop;
    const torsoPath = (c) => {
      if (isKid) {
        rr(c, -P.torsoW, tTop, P.torsoW * 2, tBot - tTop, 16);
      } else {
        // Boxy storybook blazer / cardigan silhouette (exact Principal Takakura shape!)
        c.moveTo(-P.torsoW, tTop + 14);
        c.quadraticCurveTo(-P.torsoW, tTop, -P.torsoW + 18, tTop);
        c.lineTo(P.torsoW - 18, tTop);
        c.quadraticCurveTo(P.torsoW, tTop, P.torsoW, tTop + 14);
        c.lineTo(P.torsoW + 3, tBot - 16);
        c.quadraticCurveTo(P.torsoW + 2, tBot, P.torsoW - 18, tBot);
        c.lineTo(-P.torsoW + 18, tBot);
        c.quadraticCurveTo(-P.torsoW - 2, tBot, -P.torsoW - 3, tBot - 16);
        c.closePath();
      }
    };
    toonFill(ctx, torsoPath, topColor, { outlineW: 2.6, verticalGrain: !cfg.plaid });

    // Optional plaid check grid (Principal Takakura's yellow check blazer!)
    if (cfg.plaid || cfg.check) {
      patternPlaid(ctx, torsoPath, {
        stepX: isKid ? 12 : 18,
        stepY: isKid ? 12 : 18,
        color: cfg.plaidColor || 'rgba(196, 134, 18, 0.50)',
        lineWidth: 2.1,
      });
    }

    // Outfit layer details
    const topStyle = cfg.top || (isKid ? 'tee' : 'blazer');
    if (topStyle === 'blazer' && !isKid) {
      // Inner turtleneck / navy shirt strip right down center
      const inW = 22;
      toonFill(ctx, (c) => {
        rr(c, -inW, tTop + 2, inW * 2, tBot - tTop - 10, 4);
      }, innerColor, { outlineW: 2.1, verticalGrain: true });
      // Crisp blazer lapels
      ctx.strokeStyle = '#2C211B';
      ctx.lineWidth = 2.4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-inW - 14, tTop + 2); ctx.lineTo(-inW - 2, tTop + 48); ctx.lineTo(-inW - 2, tBot - 2);
      ctx.moveTo(inW + 14, tTop + 2); ctx.lineTo(inW + 2, tTop + 48); ctx.lineTo(inW + 2, tBot - 2);
      ctx.stroke();
      // Optional tiny white pocket tag (signature detail on Takakura's right jacket pocket!)
      if (cfg.pocketTag) {
        toonFill(ctx, (c) => rr(c, P.torsoW - 16, tBot - 38, 12, 18, 3), '#FAF6EE', { outlineW: 1.8 });
      }
    } else if (topStyle === 'vest' && !isKid) {
      // Elder neighbor green knit vest over white shirt
      toonFill(ctx, (c) => {
        c.moveTo(-24, tTop); c.lineTo(0, tTop + 44); c.lineTo(24, tTop); c.closePath();
      }, innerColor || '#FAF5EA', { outlineW: 2.0 });
    } else if (topStyle === 'apron' && !isKid) {
      // Housewife pale yellow apron over pink cardigan
      toonFill(ctx, (c) => rr(c, -36, tTop + 24, 72, tBot - tTop - 12, 10), cfg.apronColor || '#F6E89A', { outlineW: 2.2 });
      toonFill(ctx, (c) => rr(c, -16, tBot - 52, 32, 24, 5), adjustHex(cfg.apronColor || '#F6E89A', -10), { outlineW: 1.8 });
    } else if (isKid && cfg.collar) {
      // Cute rounded kid Peter-Pan collar (Kazama / Nene!)
      toonFill(ctx, (c) => {
        c.arc(-11, tTop + 6, 11, 0, Math.PI * 2);
        c.arc(11, tTop + 6, 11, 0, Math.PI * 2);
      }, '#FAF7F0', { outlineW: 1.9 });
    }

    // ---- 3. JOINTED TWO-SEGMENT ARMS WITH CURVED ELBOW SEAM ----------------
    const drawArm = (side, angDeg, elbowDeg) => {
      const sx = side * P.shoX;
      const sy = P.shoY + sitDrop;
      const a1 = rad(90 - side * angDeg);
      const ex = sx + Math.cos(a1) * P.upperL;
      const ey = sy + Math.sin(a1) * P.upperL;
      const a2 = a1 + rad(side * elbowDeg);
      const wx = ex + Math.cos(a2) * P.foreL;
      const wy = ey + Math.sin(a2) * P.foreL;
      const sleeveCol = cfg.sleeveColor || topColor;

      const uPath = (c) => caps(c, sx, sy, ex, ey, P.armW, P.armW * 0.92);
      const fPath = (c) => caps(c, ex, ey, wx, wy, P.armW * 0.92, P.armW * 0.80);

      toonFill(ctx, uPath, sleeveCol, { outlineW: 2.4 });
      if (cfg.plaid || cfg.check) patternPlaid(ctx, uPath, { stepX: 16, stepY: 16, color: cfg.plaidColor || 'rgba(196, 134, 18, 0.45)', lineWidth: 1.8 });

      toonFill(ctx, fPath, isKid && topStyle === 'tee' ? skin : sleeveCol, { outlineW: 2.4 });
      if ((cfg.plaid || cfg.check) && !isKid) patternPlaid(ctx, fPath, { stepX: 16, stepY: 16, color: cfg.plaidColor || 'rgba(196, 134, 18, 0.45)', lineWidth: 1.8 });

      // Rounded storybook mitten hand
      toonFill(ctx, (c) => ell(ctx, wx, wy + 2, P.armW * 0.96, P.armW * 0.92), skin, { outlineW: 2.3 });
    };

    const armWalk = walking ? Math.sin(t * cadence + seed) * 26 * runAmp : 0;
    let armL = pose.armL ?? (pose.cheer ? 128 : pose.drive ? -48 : pose.carryChild ? -32 : pose.reachOut ? 62 : 6 + armWalk);
    let armR = pose.armR ?? (pose.cheer ? 128 : pose.wave ? 118 + Math.sin(t * 9) * 18 : pose.drive ? 58 : pose.handOnHip ? 44 : pose.carryChild ? -32 : 6 - armWalk);
    let elbowL = pose.elbowL ?? (pose.cheer ? -16 : pose.carryChild ? 78 : pose.reachOut ? -14 : 10);
    let elbowR = pose.elbowR ?? (pose.cheer ? -16 : pose.wave ? -24 : pose.handOnHip ? 98 : pose.carryChild ? 78 : 10);

    drawArm(-1, armL, elbowL);
    if (!pose.carryChild) drawArm(1, armR, elbowR);

    // Optional carried sleeping child cradled in arms (exact match to ref_06_center_tear.png!)
    if (pose.carryChild) {
      ctx.save();
      ctx.translate(6, tTop + 44);
      ctx.rotate(rad(-5 + Math.sin(t * 2.2) * 1.6));
      const cCfg = typeof pose.carryChild === "object" ? pose.carryChild : {};
      // Sleeping kid horizontal torso + shorts
      toonFill(ctx, (c) => rr(c, -16, -24, 68, 50, 16), cCfg.topColor || "#F7E76D", { outlineW: 2.3 });
      toonFill(ctx, (c) => rr(c, 42, -20, 30, 42, 8), cCfg.pantsColor || "#5EB5C4", { outlineW: 2.2 });
      // Tiny dangling legs + white sneakers
      toonFill(ctx, (c) => caps(c, 70, -9, 92, -13, 6.5, 5.5), "#F9DFC2", { outlineW: 2.0 });
      toonFill(ctx, (c) => caps(c, 70, 12, 92, 16, 6.5, 5.5), "#F9DFC2", { outlineW: 2.0 });
      toonFill(ctx, (c) => ell(c, 98, -13, 11, 6.5), "#FAF6EE", { outlineW: 2.0 });
      toonFill(ctx, (c) => ell(c, 98, 16, 11, 6.5), "#FAF6EE", { outlineW: 2.0 });
      // Sleeping kid big round head resting on left
      toonFill(ctx, (c) => ell(c, -48, -2, 40, 36), "#F9E6CD", { outlineW: 2.4 });
      toonFill(ctx, (c) => {
        c.arc(-48, -2, 40, Math.PI * 0.65, Math.PI * 1.48);
        c.quadraticCurveTo(-62, -2, -66, 28);
        c.closePath();
      }, cCfg.hair || "#6E4C32", { outlineW: 2.2 });
      // Peaceful closed eyes & tiny smile
      ctx.strokeStyle = "#2C211B";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(-50, -12, 6, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(-50, 8, 6, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(-28, -2, 4.5, -Math.PI * 0.3, Math.PI * 0.3); ctx.stroke();
      // Two gentle cradling adult hands supporting beneath child shoulder & back!
      toonFill(ctx, (c) => ell(c, -16, 22, 14, 13), skin, { outlineW: 2.2 });
      toonFill(ctx, (c) => ell(c, 32, 22, 14, 13), skin, { outlineW: 2.2 });
      ctx.restore();
    }

    // ---- 3b. Subtle neck tuck connecting head snugly to collar -------------
    toonFill(ctx, (c) => rr(c, isKid ? -10 : -15, tTop - 16, isKid ? 20 : 30, 24, 6), skinShade, { outlineW: 2.0, hatch: false });

    // ---- 4. HEAD, EARS, HAIR, FACE, GLASSES, COMIC FX ----------------------
    ctx.save();
    const headY = P.headCY + sitDrop;
    ctx.translate(0, headY);
    ctx.rotate(rad((pose.headTilt ?? 0) + Math.sin(t * 2.1 + seed) * 1.1));

    // Side ears
    toonFill(ctx, (c) => ell(c, -P.headRX - 3, 2, 10, 14), skin, { outlineW: 2.3 });
    toonFill(ctx, (c) => ell(c, P.headRX + 3, 2, 10, 14), skin, { outlineW: 2.3 });

    // Head silhouette
    const headPath = (c) => {
      if (headShape === 'rect') {
        rr(c, -P.headRX, -P.headRY, P.headRX * 2, P.headRY * 2, 28);
      } else if (headShape === 'square') {
        rr(c, -P.headRX, -P.headRY * 0.92, P.headRX * 2, P.headRY * 1.84, 20);
      } else if (headShape === 'bean') {
        // Classic Shinchan slight cheek puff silhouette
        c.moveTo(-P.headRX * 0.88, -P.headRY * 0.4);
        c.quadraticCurveTo(-P.headRX, -P.headRY, 0, -P.headRY);
        c.quadraticCurveTo(P.headRX, -P.headRY, P.headRX * 0.92, -P.headRY * 0.25);
        c.quadraticCurveTo(P.headRX * 1.08, P.headRY * 0.5, P.headRX * 0.65, P.headRY * 0.94);
        c.quadraticCurveTo(0, P.headRY * 1.04, -P.headRX * 0.72, P.headRY * 0.92);
        c.quadraticCurveTo(-P.headRX * 1.12, P.headRY * 0.48, -P.headRX * 0.88, -P.headRY * 0.4);
        c.closePath();
      } else {
        ell(c, 0, 0, P.headRX, P.headRY);
      }
    };
    toonFill(ctx, headPath, skin, { outlineW: 2.7, shadeAlpha: 0.14 });

    // Optional rosy cheek blush ovals
    if (cfg.blush || isKid) {
      ctx.save();
      ctx.fillStyle = 'rgba(235, 132, 118, 0.28)';
      ell(ctx, -P.headRX * 0.56, P.headRY * 0.22, P.headRX * 0.20, P.headRY * 0.12);
      ctx.fill();
      ell(ctx, P.headRX * 0.56, P.headRY * 0.22, P.headRX * 0.20, P.headRY * 0.12);
      ctx.fill();
      ctx.restore();
    }

    // Optional gaunt cheek lines + chin stubble dots (Principal Takakura signature!)
    if (cfg.cheekLines) {
      ctx.save();
      ctx.strokeStyle = 'rgba(138, 86, 52, 0.42)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-P.headRX * 0.42, -2); ctx.quadraticCurveTo(-P.headRX * 0.48, 22, -P.headRX * 0.36, 42);
      ctx.moveTo(P.headRX * 0.42, -2); ctx.quadraticCurveTo(P.headRX * 0.48, 22, P.headRX * 0.36, 42);
      ctx.stroke();
      ctx.restore();
    }
    if (cfg.stubble) {
      const srng = mulberry32(seed * 419);
      ctx.fillStyle = 'rgba(66, 44, 30, 0.55)';
      for (let i = 0; i < 16; i++) {
        const sx = (srng() - 0.5) * P.headRX * 1.2;
        const sy = P.headRY * 0.44 + srng() * P.headRY * 0.42;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.2 + srng() * 1.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // ---- 5. TEXTURED STORYBOOK HAIR ----------------------------------------
    const hr = P.headRX;
    const hyTop = -P.headRY;
    if (hairstyle === 'perm' || hairstyle === 'curly') {
      // Iconic coiled perm-curl afro dome (exact Principal Takakura!)
      const domePath = (c) => {
        c.moveTo(-hr - 6, hyTop + 34);
        c.quadraticCurveTo(-hr - 12, hyTop - 22, 0, hyTop - 26);
        c.quadraticCurveTo(hr + 12, hyTop - 22, hr + 6, hyTop + 34);
        c.quadraticCurveTo(hr * 0.5, hyTop + 42, hr * 0.25, hyTop + 26);
        c.quadraticCurveTo(0, hyTop + 14, -hr * 0.25, hyTop + 26);
        c.quadraticCurveTo(-hr * 0.5, hyTop + 42, -hr - 6, hyTop + 34);
        c.closePath();
      };
      toonFill(ctx, domePath, hair, { outlineW: 2.5, hatch: false });
      // Dense coiled spiral curl texture with light warm highlight rims!
      ctx.save();
      ctx.beginPath(); domePath(ctx); ctx.clip();
      const crng = mulberry32(seed * 613);
      for (let row = -18; row <= 36; row += 10) {
        for (let col = -hr - 4; col <= hr + 4; col += 12) {
          const cx = col + (row % 20 === 0 ? 0 : 5) + (crng() - 0.5) * 3;
          const cy = hyTop + row + (crng() - 0.5) * 3;
          ctx.strokeStyle = 'rgba(242, 224, 198, 0.52)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(cx, cy, 5.2, Math.PI * 1.05, Math.PI * 2.05);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(26, 16, 10, 0.58)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(cx, cy + 2, 4.6, 0.1, Math.PI * 0.95);
          ctx.stroke();
        }
      }
      ctx.restore();
    } else if (hairstyle === 'crop') {
      // Classic Shinchan dark short crop
      toonFill(ctx, (c) => {
        c.moveTo(-hr * 0.96, hyTop + 34);
        c.quadraticCurveTo(-hr * 0.95, hyTop - 8, 0, hyTop - 10);
        c.quadraticCurveTo(hr * 0.95, hyTop - 8, hr * 0.96, hyTop + 34);
        c.quadraticCurveTo(hr * 0.65, hyTop + 18, 0, hyTop + 18);
        c.quadraticCurveTo(-hr * 0.65, hyTop + 18, -hr * 0.96, hyTop + 34);
        c.closePath();
      }, hair, { outlineW: 2.4 });
    } else if (hairstyle === 'swoop') {
      // Swept spiky wave quiff (Kazama-style!)
      toonFill(ctx, (c) => {
        c.moveTo(-hr * 0.95, hyTop + 30);
        c.quadraticCurveTo(-hr * 1.15, hyTop - 22, -hr * 0.25, hyTop - 26);
        c.quadraticCurveTo(hr * 0.35, hyTop - 10, hr * 1.18, hyTop - 22);
        c.quadraticCurveTo(hr * 1.0, hyTop + 14, hr * 0.85, hyTop + 28);
        c.quadraticCurveTo(0, hyTop + 14, -hr * 0.95, hyTop + 30);
        c.closePath();
      }, hair, { outlineW: 2.4 });
    } else if (hairstyle === 'buzz') {
      // Rounded buzz-cut cap (Masao-style!)
      toonFill(ctx, (c) => {
        c.moveTo(-hr * 0.94, hyTop + 26);
        c.quadraticCurveTo(-hr * 0.85, hyTop - 8, 0, hyTop - 10);
        c.quadraticCurveTo(hr * 0.85, hyTop - 8, hr * 0.94, hyTop + 26);
        c.quadraticCurveTo(0, hyTop + 18, -hr * 0.94, hyTop + 26);
        c.closePath();
      }, hair, { outlineW: 2.3 });
    } else if (hairstyle === 'pigtails') {
      // Twin round side pigtails + bangs (Nene-style!)
      toonFill(ctx, (c) => ell(c, -hr - 14, hyTop + 36, 17, 13, -0.3), hair, { outlineW: 2.3 });
      toonFill(ctx, (c) => ell(c, hr + 14, hyTop + 36, 17, 13, 0.3), hair, { outlineW: 2.3 });
      toonFill(ctx, (c) => {
        c.moveTo(-hr * 0.98, hyTop + 36);
        c.quadraticCurveTo(-hr * 0.95, hyTop - 12, 0, hyTop - 12);
        c.quadraticCurveTo(hr * 0.95, hyTop - 12, hr * 0.98, hyTop + 36);
        c.lineTo(hr * 0.4, hyTop + 18);
        c.lineTo(0, hyTop + 26);
        c.lineTo(-hr * 0.4, hyTop + 18);
        c.closePath();
      }, hair, { outlineW: 2.4 });
    } else if (hairstyle === 'baldElder') {
      // Balding elder with grey side puffs
      toonFill(ctx, (c) => ell(c, -hr + 2, hyTop + 42, 12, 22), hair, { outlineW: 2.2 });
      toonFill(ctx, (c) => ell(c, hr - 2, hyTop + 42, 12, 22), hair, { outlineW: 2.2 });
      // Subtle forehead wrinkle lines
      ctx.strokeStyle = 'rgba(92, 66, 46, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-24, hyTop + 22); ctx.lineTo(24, hyTop + 22);
      ctx.moveTo(-18, hyTop + 29); ctx.lineTo(18, hyTop + 29);
      ctx.stroke();
    } else if (hairstyle === 'housewifeBun') {
      // Curly dark bangs + twin cute top knots
      toonFill(ctx, (c) => ell(c, -hr * 0.65, hyTop + 4, 11, 9), hair, { outlineW: 2.1 });
      toonFill(ctx, (c) => ell(c, hr * 0.65, hyTop + 4, 11, 9), hair, { outlineW: 2.1 });
      toonFill(ctx, (c) => {
        c.moveTo(-hr, hyTop + 36);
        c.quadraticCurveTo(-hr * 0.95, hyTop - 10, 0, hyTop - 10);
        c.quadraticCurveTo(hr * 0.95, hyTop - 10, hr, hyTop + 36);
        c.quadraticCurveTo(0, hyTop + 22, -hr, hyTop + 36);
        c.closePath();
      }, hair, { outlineW: 2.4 });
    } else {
      // Clean general storybook side-part / short hair
      toonFill(ctx, (c) => {
        c.moveTo(-hr * 0.98, hyTop + 38);
        c.quadraticCurveTo(-hr * 1.0, hyTop - 16, 0, hyTop - 16);
        c.quadraticCurveTo(hr * 1.0, hyTop - 16, hr * 0.98, hyTop + 38);
        c.quadraticCurveTo(hr * 0.35, hyTop + 14, -hr * 0.25, hyTop + 26);
        c.quadraticCurveTo(-hr * 0.65, hyTop + 22, -hr * 0.98, hyTop + 38);
        c.closePath();
      }, hair, { outlineW: 2.4 });
    }

    // Optional driver cap / hat
    if (cfg.hat === 'driverCap') {
      toonFill(ctx, (c) => {
        c.moveTo(-hr - 4, hyTop + 24);
        c.quadraticCurveTo(-hr * 0.9, hyTop - 18, 0, hyTop - 18);
        c.quadraticCurveTo(hr * 0.9, hyTop - 18, hr + 4, hyTop + 24);
        c.closePath();
      }, '#3E4B64', { outlineW: 2.4 });
      toonFill(ctx, (c) => {
        c.moveTo(-hr - 8, hyTop + 24);
        c.quadraticCurveTo(0, hyTop + 16, hr + 18, hyTop + 26);
        c.quadraticCurveTo(0, hyTop + 32, -hr - 8, hyTop + 24);
        c.closePath();
      }, '#272F40', { outlineW: 2.2 });
    }

    // ---- 6. EYES, BROWS, GLASSES, NOSE & MOUTH -----------------------------
    const eyY = isKid ? -2 : -10;
    const eyeSep = isKid ? 16 : 21;
    const blinkPhase = (t * 0.35 + seed * 0.71) % 1;
    const isBlink = pose.eyesClosed || (blinkPhase > 0.94 && blinkPhase < 0.985);
    const activeEye = isBlink ? 'closed' : (mood === 'laugh' || mood === 'happy' || mood === 'warmSmile' ? 'happy' : eyeStyle);

    // Custom face hook if provided (v8.1 compatibility!)
    if (cfg.likeness === 'custom' && typeof cfg.customFace === 'function') {
      cfg.customFace(ctx, {
        hy: 0, eyY, ER: P.headRX * 0.85, headR: P.headRX,
        hair, skin, OUTLINE: '#2C211B', ell, toonFill, adjustHex, cfg, pose, t,
      });
    } else {
      // Expressive Brows
      const browY = eyY - (isKid ? 16 : 24) - (pose.browLift ?? 0) * 4;
      const stern = mood === 'frown' || mood === 'stern' || mood === 'angry';
      const worried = mood === 'worried' || mood === 'scared';
      ctx.save();
      ctx.strokeStyle = cfg.browColor || '#2C211B';
      ctx.lineCap = 'round';
      ctx.lineWidth = cfg.thickBrows ? 9.5 : (isKid ? 3.4 : 6.2);
      for (const s of [-1, 1]) {
        const bx = s * eyeSep;
        ctx.beginPath();
        if (stern) {
          ctx.moveTo(bx - s * 13, browY + 3);
          ctx.lineTo(bx + s * 13, browY - 5);
        } else if (worried) {
          ctx.moveTo(bx - s * 11, browY - 4);
          ctx.lineTo(bx + s * 11, browY + 3);
        } else if (mood === 'laugh' || mood === 'happy' || mood === 'warmSmile') {
          ctx.arc(bx, browY + 6, 12, Math.PI * 1.15, Math.PI * 1.85);
        } else {
          ctx.moveTo(bx - 10, browY);
          ctx.quadraticCurveTo(bx, browY - 4, bx + 10, browY);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Eyes
      ctx.save();
      ctx.strokeStyle = '#241B16';
      ctx.fillStyle = '#241B16';
      ctx.lineCap = 'round';
      for (const s of [-1, 1]) {
        const ex = s * eyeSep + (pose.lookX ?? 0) * 3;
        const ey = eyY + (pose.lookY ?? 0) * 2;
        if (activeEye === 'happy') {
          ctx.lineWidth = 3.0;
          ctx.beginPath();
          ctx.arc(ex, ey + 4, 10, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
        } else if (activeEye === 'closed') {
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(ex, ey - 2, 9, Math.PI * 0.15, Math.PI * 0.85);
          ctx.stroke();
        } else if (activeEye === 'squint') {
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(ex - 11, ey - 1);
          ctx.lineTo(ex + 11, ey + (s < 0 ? 2 : -2));
          ctx.stroke();
        } else if (activeEye === 'wide') {
          ctx.fillStyle = '#FFFFFF';
          ell(ctx, ex, ey, 11, 12);
          ctx.fill();
          ctx.lineWidth = 2.4;
          ctx.stroke();
          ctx.fillStyle = '#1E1614';
          ell(ctx, ex + (pose.lookX ?? 0) * 2, ey, 4.5, 5);
          ctx.fill();
        } else if (activeEye === 'dot') {
          ell(ctx, ex, ey, 4.2, 4.8);
          ctx.fill();
        } else {
          // Classic charming anime storybook oval with white specular sparkle
          ell(ctx, ex, ey, 7.2, 8.8);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ell(ctx, ex - 2.2, ey - 2.8, 2.6, 3.0);
          ctx.fill();
          ctx.fillStyle = '#241B16';
        }
      }
      ctx.restore();

      // Optional Glasses (coral-tinted rectangular = exact Principal Takakura!)
      if (cfg.glasses) {
        ctx.save();
        if (cfg.glasses === 'tintedRect' || cfg.glasses === 'rect') {
          const tint = cfg.glasses === 'tintedRect'
            ? (cfg.glassesTint || 'rgba(232, 124, 106, 0.34)')
            : 'rgba(235, 246, 255, 0.25)';
          const gw = 38, gh = 26, gy = eyY - 12;
          for (const s of [-1, 1]) {
            const gx = s < 0 ? (-eyeSep - gw * 0.56) : (eyeSep - gw * 0.44);
            ctx.fillStyle = tint;
            rr(ctx, gx, gy, gw, gh, 5);
            ctx.fill();
            ctx.strokeStyle = '#3A281E';
            ctx.lineWidth = 2.5;
            rr(ctx, gx, gy, gw, gh, 5);
            ctx.stroke();
          }
          // Bridge & temples
          ctx.strokeStyle = '#3A281E';
          ctx.lineWidth = 2.3;
          ctx.beginPath();
          ctx.moveTo(-4, eyY - 2); ctx.lineTo(4, eyY - 2);
          ctx.moveTo(-P.headRX, eyY - 5); ctx.lineTo(-eyeSep - gw * 0.56, eyY - 2);
          ctx.moveTo(P.headRX, eyY - 5); ctx.lineTo(eyeSep + gw * 0.56, eyY - 2);
          ctx.stroke();
        } else if (cfg.glasses === 'round') {
          ctx.strokeStyle = '#3A2C22';
          ctx.lineWidth = 2.4;
          for (const s of [-1, 1]) {
            ctx.fillStyle = 'rgba(240, 248, 255, 0.26)';
            ctx.beginPath(); ctx.arc(s * eyeSep, eyY, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          ctx.beginPath(); ctx.moveTo(-6, eyY); ctx.lineTo(6, eyY); ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Subtle storybook nose
    if (!isKid) {
      ctx.strokeStyle = 'rgba(72, 46, 30, 0.55)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(0, eyY + 12);
      ctx.lineTo(2, eyY + 24);
      ctx.lineTo(-3, eyY + 26);
      ctx.stroke();
    }

    // Optional mustache (neighborhood grandpa!)
    if (cfg.mustache) {
      toonFill(ctx, (c) => ell(c, 0, eyY + 30, 18, 6), cfg.hair || '#665E58', { outlineW: 1.8 });
    }

    // Expressive Mouths
    const mY = isKid ? 14 : 26;
    ctx.save();
    ctx.strokeStyle = '#2A1E18';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    if (mood === 'laugh') {
      // Big joyful D-shaped open laugh mouth with terracotta interior + pink tongue!
      const mw = isKid ? 20 : 26;
      const mh = isKid ? 22 : 26;
      ctx.beginPath();
      ctx.moveTo(-mw, mY - 4);
      ctx.lineTo(mw, mY - 4);
      ctx.quadraticCurveTo(mw * 0.9, mY + mh, 0, mY + mh);
      ctx.quadraticCurveTo(-mw * 0.9, mY + mh, -mw, mY - 4);
      ctx.closePath();
      ctx.fillStyle = '#9C3B30';
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#E57A74';
      ell(ctx, 0, mY + mh * 0.85, mw * 0.65, mh * 0.45);
      ctx.fill();
      ctx.restore();
      ctx.stroke();
    } else if (mood === 'warmSmile' || mood === 'smile' || mood === 'happy') {
      ctx.beginPath();
      ctx.arc(0, mY - 8, isKid ? 12 : 16, Math.PI * 0.16, Math.PI * 0.84);
      ctx.stroke();
    } else if (mood === 'frown' || mood === 'stern' || mood === 'angry') {
      ctx.beginPath();
      ctx.arc(0, mY + 14, isKid ? 11 : 17, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();
    } else if (mood === 'shock' || mood === 'scared') {
      ctx.fillStyle = '#8F3934';
      ell(ctx, 0, mY + 2, 9, 11);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-10, mY);
      ctx.quadraticCurveTo(0, mY + 3, 10, mY);
      ctx.stroke();
    }
    ctx.restore();

    // Comic FX (embarrassed sweat drop, anger cross-vein!)
    const fx = pose.fx || cfg.fx;
    if (fx === 'sweat') {
      const sy = -P.headRY + 30 + Math.sin(t * 7) * 3;
      toonFill(ctx, (c) => {
        c.moveTo(P.headRX - 4, sy - 14);
        c.quadraticCurveTo(P.headRX + 10, sy + 4, P.headRX - 4, sy + 12);
        c.quadraticCurveTo(P.headRX - 18, sy + 4, P.headRX - 4, sy - 14);
        c.closePath();
      }, '#E4F4FF', { outlineW: 2.0 });
    } else if (fx === 'anger') {
      const ax = -P.headRX + 8, ay = -P.headRY + 26;
      const pulse = 1 + Math.sin(t * 14) * 0.14;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.scale(pulse, pulse);
      ctx.strokeStyle = '#D8261E';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(4, -12); ctx.quadraticCurveTo(4, -4, 12, -4);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore(); // end head
    ctx.restore(); // end char
  }

  // ============================================================================
  // V9 4-PLANE CINEMATIC STORYBOOK DIORAMA KITS
  // Exact match to reference schoolyard, Japanese street, cutaway bus & poster room!
  // ============================================================================
  function storybookSky(ctx, opts = {}, t = 0) {
    const mood = opts.mood || 'day';
    const palettes = {
      day: ['#9BC0D4', '#C6DCE8', '#E9F0F0'],
      peach: ['#C798A6', '#E5B8A0', '#F7DDB4'],
      sunset: ['#D68B6B', '#F0B674', '#FDE3A0'],
      golden: ['#D89D46', '#F4C466', '#FCE69C'],
      dusk: ['#6E7A9C', '#B496A6', '#E8B89A'],
      night: ['#1B243C', '#283658', '#3B4E74'],
    };
    const [c0, c1, c2] = opts.colors || palettes[mood] || palettes.day;
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.68);
    g.addColorStop(0, c0);
    g.addColorStop(0.55, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H * 0.72);

    // Optional radiant glowing sun disk + atmospheric backlight halo
    if (opts.sun) {
      const sx = opts.sun.x ?? W * 0.5;
      const sy = opts.sun.y ?? 210;
      const sr = opts.sun.r ?? 82;
      const halo = ctx.createRadialGradient(sx, sy, sr * 0.25, sx, sy, sr * 4.4);
      halo.addColorStop(0, 'rgba(255, 250, 214, 0.92)');
      halo.addColorStop(0.26, 'rgba(255, 232, 162, 0.56)');
      halo.addColorStop(0.65, 'rgba(255, 198, 114, 0.18)');
      halo.addColorStop(1, 'rgba(255, 190, 100, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, W, H * 0.8);
    }

    // Soft hand-painted blurred watercolor clouds drifting gently
    const cloudCol = mood === 'day' ? 'rgba(252, 248, 238, 0.55)'
      : mood === 'golden' || mood === 'sunset' ? 'rgba(232, 186, 128, 0.44)'
      : 'rgba(250, 232, 212, 0.36)';
    const drift = (t * 8) % (W + 260);
    drawDOFLayer(ctx, `clouds_${mood}`, 6, (b) => {
      b.fillStyle = cloudCol;
      const drawCloud = (cx, cy, s) => {
        b.beginPath();
        b.ellipse(cx, cy, 86 * s, 32 * s, 0, 0, Math.PI * 2);
        b.ellipse(cx - 42 * s, cy + 8 * s, 52 * s, 24 * s, 0, 0, Math.PI * 2);
        b.ellipse(cx + 46 * s, cy + 6 * s, 56 * s, 26 * s, 0, 0, Math.PI * 2);
        b.fill();
      };
      drawCloud(190, 120, 1.0);
      drawCloud(560, 200, 0.85);
      drawCloud(360, 310, 0.72);
    }, (drift * 0.18) % 60 - 30, 0);
  }

  function blurTreeCanopy(ctx, opts = {}) {
    const y = opts.y ?? 580;
    const seed = opts.seed ?? 21;
    const blurPx = opts.blur ?? 2.4;
    const tint = opts.warm ? '#8EA34C' : '#6E9A3F';
    const darkTint = opts.warm ? '#586E2B' : '#466D28';
    const hiTint = opts.warm ? '#B4C466' : '#8EB952';

    drawDOFLayer(ctx, `trees_${seed}_${y}_${opts.warm ? 1 : 0}`, blurPx, (b) => {
      const rng = mulberry32(seed * 97);
      // Soft wooden trunks first
      for (let i = 0; i < 6; i++) {
        const tx = 40 + i * 135 + (rng() - 0.5) * 34;
        b.fillStyle = '#7A5438';
        b.fillRect(tx - 16, y + 60, 32, 210);
      }
      // Lush overlapping watercolor foliage puffs (NO harsh black outlines!)
      for (let i = 0; i < 20; i++) {
        const cx = -40 + (i / 19) * (W + 80) + (rng() - 0.5) * 44;
        const cy = y + (rng() - 0.5) * 140;
        const r = 68 + rng() * 58;
        const g = b.createRadialGradient(cx - r * 0.25, cy - r * 0.3, r * 0.1, cx, cy, r);
        g.addColorStop(0, hiTint);
        g.addColorStop(0.58, tint);
        g.addColorStop(1, darkTint);
        b.fillStyle = g;
        b.beginPath();
        b.arc(cx, cy, r, 0, Math.PI * 2);
        b.fill();
      }
    }, opts.ox ?? 0, opts.oy ?? 0);

    // Optional blurred overhanging foreground branch in top-right corner (signature reference framing!)
    if (opts.cornerBranch) {
      drawDOFLayer(ctx, `branch_${seed}`, 6.5, (b) => {
        b.strokeStyle = '#5E4026';
        b.lineWidth = 22;
        b.lineCap = 'round';
        b.beginPath();
        b.moveTo(W + 30, 320);
        b.quadraticCurveTo(W - 90, 370, W - 180, 410);
        b.stroke();
        b.fillStyle = 'rgba(92, 126, 48, 0.85)';
        b.beginPath(); b.arc(W - 40, 290, 92, 0, Math.PI * 2); b.fill();
        b.beginPath(); b.arc(W - 110, 355, 68, 0, Math.PI * 2); b.fill();
      }, opts.ox ? opts.ox * 1.3 : 0, 0);
    }
  }

  function picketFence(ctx, opts = {}) {
    const y = opts.y ?? 735;
    const h = opts.h ?? 108;
    const blurPx = opts.blur ?? 2.0;
    drawDOFLayer(ctx, `fence_${y}_${h}`, blurPx, (b) => {
      b.fillStyle = '#EFE9DD';
      b.strokeStyle = 'rgba(130, 114, 96, 0.52)';
      b.lineWidth = 2;
      // Horizontal rails
      b.fillRect(-20, y + 26, W + 40, 14);
      b.fillRect(-20, y + h - 30, W + 40, 14);
      // Pointed pickets
      for (let x = -12; x <= W + 24; x += 38) {
        b.beginPath();
        b.moveTo(x, y + 16);
        b.lineTo(x + 12, y);
        b.lineTo(x + 24, y + 16);
        b.lineTo(x + 24, y + h);
        b.lineTo(x, y + h);
        b.closePath();
        b.fill();
        b.stroke();
      }
    }, opts.ox ?? 0, 0);
  }

  // Signature Bottom Foreground Diorama Frame (curb, red ball, bucket+shovel, chalk, stones, flowered olive hedge!)
  function playgroundForeground(ctx, opts = {}) {
    const curbY = opts.curbY ?? 948;
    const hedgeY = opts.hedgeY ?? 1126;
    const ox = opts.ox ?? 0;

    ctx.save();
    ctx.translate(ox, 0);

    // Warm sandy play-strip below main path
    const sandG = ctx.createLinearGradient(0, curbY, 0, H);
    sandG.addColorStop(0, '#BEA178');
    sandG.addColorStop(1, '#9E8159');
    ctx.fillStyle = sandG;
    ctx.fillRect(-60, curbY, W + 120, H - curbY);

    // Horizontal brown wooden curb beam separating playground & foreground strip
    toonFill(ctx, (c) => rr(c, -40, curbY - 10, W + 80, 22, 6), '#8D613A', { outlineW: 2.6 });

    // Cute red-and-white playground rubber ball tucked behind curb on left
    toonFill(ctx, (c) => {
      c.arc(146, curbY - 8, 30, Math.PI, Math.PI * 2);
      c.closePath();
    }, '#D63F34', { outlineW: 2.4 });
    ctx.strokeStyle = '#FAF5EA';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(136, curbY - 36); ctx.lineTo(156, curbY - 9); ctx.stroke();

    // Blue sand bucket + yellow shovel on right
    toonFill(ctx, (c) => {
      c.moveTo(560, curbY + 40); c.lineTo(618, curbY + 40);
      c.lineTo(610, curbY + 104); c.lineTo(568, curbY + 104);
      c.closePath();
    }, '#5A8AC4', { outlineW: 2.3 });
    // Yellow plastic shovel leaning next to bucket
    toonFill(ctx, (c) => caps(c, 608, curbY + 52, 646, curbY + 100, 5, 5), '#E8C544', { outlineW: 2.1 });
    toonFill(ctx, (c) => ell(c, 650, curbY + 106, 16, 12, 0.5), '#E8C544', { outlineW: 2.1 });

    // Scattered oval grey stepping stones
    const stones = [[78, curbY + 86, 42, 15], [220, curbY + 106, 36, 14], [520, curbY + 96, 40, 15], [680, curbY + 76, 34, 13]];
    for (const [sx, sy, rx, ry] of stones) {
      toonFill(ctx, (c) => ell(c, sx, sy, rx, ry), '#928C82', { outlineW: 2.2 });
    }

    // Scattered colorful chalk sticks (red, blue, green, yellow) in bottom center!
    const chalks = [
      [345, curbY + 148, -0.25, '#D94B40'],
      [388, curbY + 156, 0.18, '#4E8AC6'],
      [428, curbY + 150, -0.14, '#5FA354'],
      [464, curbY + 154, 0.36, '#E8C946'],
    ];
    for (const [cx, cy, ang, col] of chalks) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      toonFill(ctx, (c) => rr(c, -22, -6, 44, 12, 3), col, { outlineW: 1.9 });
      ctx.restore();
    }

    // Scalloped dark-olive foreground hedge along very bottom edge + pastel wildflowers!
    const rng = mulberry32(551);
    const flowerCols = ['#E896A6', '#F4DC78', '#B89AD4', '#FAF5E8'];
    for (let i = -1; i <= 7; i++) {
      const bx = i * 112 + 24;
      const bh = 165 + (rng() - 0.5) * 34;
      toonFill(ctx, (c) => {
        c.moveTo(bx - 68, H + 20);
        c.lineTo(bx - 64, hedgeY + (175 - bh));
        c.quadraticCurveTo(bx, hedgeY - 36 + (175 - bh), bx + 64, hedgeY + (175 - bh));
        c.lineTo(bx + 68, H + 20);
        c.closePath();
      }, i % 2 === 0 ? '#5D7B32' : '#4E6B28', { outlineW: 2.5 });
      // Tiny cute pastel flowers on top rim of hedge
      for (let f = 0; f < 3; f++) {
        const fx = bx - 36 + f * 36 + (rng() - 0.5) * 14;
        const fy = hedgeY + 10 + (rng() - 0.5) * 20;
        ctx.fillStyle = flowerCols[(i * 3 + f + 12) % flowerCols.length];
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5;
          ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 4.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#F2C53A';
        ctx.beginPath(); ctx.arc(fx, fy, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    }

    ctx.restore();
  }

  // Complete 4-Plane Schoolyard / Park Diorama (ref_01_hook.png & ref_08_finale.png!)
  function schoolyardDiorama(ctx, opts = {}, t = 0) {
    const pan = opts.pan ?? 0;
    const mood = opts.mood || 'day';
    storybookSky(ctx, { mood, sun: opts.sun }, t);

    // Plane 1: Far blurred schoolhouse + orange roof + waving red flag + power wires (blur 5px)
    drawDOFLayer(ctx, `school_bg_${mood}`, 5.0, (b) => {
      // Distant orange-roofed kindergarten building
      b.fillStyle = '#F2EBE0';
      b.fillRect(110, 470, 500, 260);
      // Orange pitched roof
      b.fillStyle = '#E58A4A';
      b.beginPath();
      b.moveTo(85, 480); b.lineTo(360, 355); b.lineTo(635, 480); b.closePath();
      b.fill();
      // Soft pastel windows
      b.fillStyle = '#B8D4E6';
      for (let i = 0; i < 4; i++) b.fillRect(150 + i * 112, 535, 72, 68);
      // Roof flagpole + red flag
      b.strokeStyle = '#6E665C'; b.lineWidth = 4;
      b.beginPath(); b.moveTo(390, 360); b.lineTo(390, 290); b.stroke();
      b.fillStyle = '#DF443C';
      b.beginPath(); b.moveTo(390, 292); b.lineTo(438, 304); b.lineTo(390, 320); b.closePath(); b.fill();
      // Distant power pole + horizontal wires
      b.strokeStyle = '#685648'; b.lineWidth = 10;
      b.beginPath(); b.moveTo(610, 370); b.lineTo(610, 720); b.stroke();
      b.lineWidth = 7;
      b.beginPath(); b.moveTo(575, 405); b.lineTo(645, 405); b.stroke();
      b.strokeStyle = 'rgba(72, 62, 54, 0.42)'; b.lineWidth = 2.2;
      b.beginPath(); b.moveTo(0, 412); b.lineTo(W, 400); b.moveTo(0, 434); b.lineTo(W, 424); b.stroke();
    }, pan * 0.28, 0);

    // Plane 2: Mid-bg lush watercolor trees + optional playground slide + white picket fence
    blurTreeCanopy(ctx, { y: 565, seed: opts.seed ?? 21, blur: 2.2, warm: mood === 'golden' || mood === 'sunset', cornerBranch: opts.cornerBranch !== false, ox: pan * 0.55 });
    picketFence(ctx, { y: 745, h: 102, blur: 1.8, ox: pan * 0.72 });

    // Plane 3: Crisp grass border + warm sandy schoolyard action path
    ctx.fillStyle = '#739A3D';
    ctx.fillRect(0, 822, W, 32);
    ctx.strokeStyle = '#3C5420'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 854); ctx.lineTo(W, 854); ctx.stroke();

    const pathG = ctx.createLinearGradient(0, 854, 0, 960);
    pathG.addColorStop(0, '#D7BA8B');
    pathG.addColorStop(1, '#C5A678');
    ctx.fillStyle = pathG;
    ctx.fillRect(0, 854, W, 110);

    // Optional caller action callback between action path and foreground curb!
    if (typeof opts.onAction === 'function') {
      opts.onAction(ctx);
    }

    // Plane 4: Signature Foreground Play-Strip & Flowered Hedge
    if (opts.foreground !== false) {
      playgroundForeground(ctx, { curbY: opts.curbY ?? 952, hedgeY: opts.hedgeY ?? 1126, ox: pan * 1.18 });
    }
  }

  // Complete 4-Plane Japanese Neighborhood Street Diorama (ref_03_street.png & ref_06_center_tear.png!)
  function japaneseStreetDiorama(ctx, opts = {}, t = 0) {
    const mood = opts.mood || 'day';
    const roadY = opts.roadY ?? 762;
    const pan = opts.pan ?? 0;
    storybookSky(ctx, { mood, sun: opts.sun }, t);

    // Pastel neighborhood houses with colored triangular roofs + warm windows
    ctx.save();
    ctx.translate(pan * 0.5, 0);
    const houses = [
      { x: -30, w: 185, h: 255, roof: '#8D5844', wall: '#FAF4E4', winLit: mood !== 'day' },
      { x: 165, w: 205, h: 270, roof: '#C4683E', wall: '#FBF6E8', winLit: mood !== 'day' },
      { x: 385, w: 200, h: 260, roof: '#658052', wall: '#F8F2E2', winLit: mood !== 'day' },
      { x: 595, w: 195, h: 250, roof: '#4D5D80', wall: '#F4EEF2', winLit: mood !== 'day' },
    ];
    for (const h of houses) {
      const topY = roadY - h.h;
      toonFill(ctx, (c) => c.rect(h.x, topY, h.w, h.h), h.wall, { outlineW: 2.3 });
      // Triangular roof
      toonFill(ctx, (c) => {
        c.moveTo(h.x - 16, topY + 6);
        c.lineTo(h.x + h.w / 2, topY - 82);
        c.lineTo(h.x + h.w + 16, topY + 6);
        c.closePath();
      }, h.roof, { outlineW: 2.4 });
      // Windows
      const winCol = h.winLit ? '#FCE88E' : '#B6D9EE';
      toonFill(ctx, (c) => rr(c, h.x + 28, topY + 76, 46, 54, 4), winCol, { outlineW: 2.0 });
      toonFill(ctx, (c) => rr(c, h.x + h.w - 74, topY + 76, 46, 54, 4), winCol, { outlineW: 2.0 });
    }

    // Japanese colorful vending machine on right sidewalk (ref_06_center_tear.png!)
    if (opts.vendingMachine !== false) {
      const vx = 602, vy = roadY - 210;
      toonFill(ctx, (c) => rr(c, vx, vy, 114, 210, 8), '#FAF7F0', { outlineW: 2.4 });
      const cols = ['#E54E46', '#4E9AE0', '#F2C944', '#58B064'];
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          ctx.fillStyle = cols[(r * 3 + c) % 4];
          ctx.fillRect(vx + 16 + c * 22, vy + 24 + r * 42, 14, 28);
        }
      }
      ctx.fillStyle = '#383436';
      ctx.fillRect(vx + 18, vy + 150, 78, 22);
    }

    // Wooden utility poles + sagging power lines + cute perched silhouette birds!
    const poles = [110, 495];
    for (const px of poles) {
      toonFill(ctx, (c) => rr(c, px - 9, 285, 18, roadY - 285, 4), '#8B7966', { outlineW: 2.1 });
      toonFill(ctx, (c) => rr(c, px - 42, 316, 84, 11, 3), '#8B7966', { outlineW: 2.0 });
    }
    ctx.strokeStyle = 'rgba(54, 42, 34, 0.72)';
    ctx.lineWidth = 2.0;
    for (let i = 0; i < 3; i++) {
      const ly = 324 + i * 18;
      ctx.beginPath();
      ctx.moveTo(-40, ly);
      ctx.quadraticCurveTo(W * 0.5, ly + 18, W + 40, ly);
      ctx.stroke();
    }
    // Perched little birds on wire
    const birds = [[218, 333], [312, 338], [392, 336]];
    ctx.fillStyle = '#2B221D';
    for (let i = 0; i < birds.length; i++) {
      const [bx, by] = birds[i];
      const bob = Math.sin(t * 3 + i * 2) * 1.4;
      ell(ctx, bx, by - 5 + bob, 11, 8); ctx.fill();
      ctx.beginPath(); ctx.arc(bx + 8, by - 12 + bob, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(bx - 8, by - 4 + bob); ctx.lineTo(bx - 18, by - 9 + bob); ctx.lineTo(bx - 14, by + 1 + bob); ctx.fill();
    }
    ctx.restore();

    // Textured crayon-asphalt road + soft dashed center lane
    const roadG = ctx.createLinearGradient(0, roadY, 0, H);
    roadG.addColorStop(0, '#9E9A96');
    roadG.addColorStop(0.5, '#7C7874');
    roadG.addColorStop(1, '#585450');
    ctx.fillStyle = roadG;
    ctx.fillRect(0, roadY, W, H - roadY);
    ctx.strokeStyle = 'rgba(46, 38, 32, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, roadY); ctx.lineTo(W, roadY); ctx.stroke();

    // Dashed lane divider
    ctx.fillStyle = 'rgba(225, 220, 210, 0.45)';
    for (let dx = ((pan * 1.2) % 140) - 140; dx < W + 140; dx += 140) {
      rr(ctx, dx, roadY + 286, 86, 14, 5);
      ctx.fill();
    }
  }

  // Hand-drawn Cream & Tangerine Storybook School Bus (exterior OR cutaway interior!)
  // Exact match to ref_04_bus.png & ref_05_bus_inside.png!
  function storyBus(ctx, opts = {}, t = 0) {
    const cx = opts.x ?? W * 0.5;
    const cy = opts.y ?? 780;
    const sc = opts.scale ?? 1.0;
    const cutaway = !!opts.cutaway;
    const moving = opts.moving !== false;
    const bounce = moving ? Math.sin(t * 14) * 2.4 : 0;
    const wheelRot = moving ? t * 7.5 : 0;
    const label = opts.label || 'FUTABA';
    const signText = opts.signText || 'ふたば';

    ctx.save();
    ctx.translate(cx, cy + bounce);
    ctx.scale(sc, sc);

    // Ground contact shadow
    ctx.fillStyle = 'rgba(32, 22, 14, 0.25)';
    ell(ctx, 0, 12, 310, 18);
    ctx.fill();

    // Roof vent bump
    toonFill(ctx, (c) => rr(c, -155, -242, 108, 24, 10), '#F5EBD6', { outlineW: 2.3 });

    // Main cream bus body
    const bodyPath = (c) => {
      c.moveTo(-300, -206);
      c.quadraticCurveTo(-300, -224, -278, -224);
      c.lineTo(258, -224);
      c.quadraticCurveTo(286, -224, 294, -192);
      c.lineTo(312, -52);
      c.quadraticCurveTo(314, -18, 294, -14);
      c.lineTo(-288, -14);
      c.quadraticCurveTo(-306, -16, -304, -42);
      c.closePath();
    };
    toonFill(ctx, bodyPath, '#FBF3DE', { outlineW: 2.8 });

    // Tangerine lower stripe + crimson trim line
    ctx.save();
    ctx.beginPath(); bodyPath(ctx); ctx.clip();
    ctx.fillStyle = '#F29F3D';
    ctx.fillRect(-320, -96, 650, 86);
    ctx.fillStyle = '#DE5238';
    ctx.fillRect(-320, -104, 650, 7);
    ctx.fillStyle = '#B8B0A4';
    ctx.fillRect(-320, -26, 650, 16);
    ctx.restore();
    // Re-stroke outer contour cleanly
    ctx.beginPath(); bodyPath(ctx);
    ctx.strokeStyle = '#2C211B'; ctx.lineWidth = 2.8; ctx.stroke();

    // Front windshield + Japanese destination sign
    toonFill(ctx, (c) => rr(c, 224, -196, 62, 84, 7), '#CBE7F6', { outlineW: 2.3 });
    toonFill(ctx, (c) => rr(c, 214, -222, 72, 22, 5), '#4A433E', { outlineW: 2.0 });
    ctx.fillStyle = '#FAF5EA';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(signText, 250, -206);

    // Headlight + front grill lines
    toonFill(ctx, (c) => ell(c, 286, -66, 12, 13), '#FFF6D4', { outlineW: 2.2 });

    if (cutaway) {
      // OPEN CUTAWAY INTERIOR (ref_05_bus_inside.png!)
      toonFill(ctx, (c) => rr(c, -280, -194, 488, 166, 8), '#E5D8B8', { outlineW: 2.3, hatch: false });
      // Three plush blue passenger seats
      const seatXs = [-232, -124, -16];
      for (const sx of seatXs) {
        toonFill(ctx, (c) => rr(c, sx, -138, 86, 102, 14), '#549AE0', { outlineW: 2.3 });
        toonFill(ctx, (c) => rr(c, sx + 4, -56, 78, 22, 7), '#4284C8', { outlineW: 2.1 });
      }
      // Driver seat + steering column + steering wheel!
      toonFill(ctx, (c) => rr(c, 108, -76, 84, 46, 10), '#6C645E', { outlineW: 2.2 });
      // Optional seated passengers & driver callback!
      if (typeof opts.onInterior === 'function') {
        opts.onInterior(ctx);
      }
      // Steering wheel in front of driver
      ctx.strokeStyle = '#3A322C';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(196, -54); ctx.lineTo(182, -104);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(180, -106, 14, 34, -0.35, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // EXTERIOR BUS: 5 cute windows with pink curtains + folding door + decals!
      for (let i = 0; i < 5; i++) {
        const wx = -238 + i * 78;
        toonFill(ctx, (c) => rr(c, wx, -196, 62, 68, 6), '#CBE7F6', { outlineW: 2.2 });
        // Cute soft pink curtains on window edges
        toonFill(ctx, (c) => {
          c.moveTo(wx, -196); c.lineTo(wx + 18, -196);
          c.quadraticCurveTo(wx + 12, -158, wx, -132); c.closePath();
        }, '#F6C6CA', { outlineW: 1.5, hatch: false });
        toonFill(ctx, (c) => {
          c.moveTo(wx + 62, -196); c.lineTo(wx + 44, -196);
          c.quadraticCurveTo(wx + 50, -158, wx + 62, -132); c.closePath();
        }, '#F6C6CA', { outlineW: 1.5, hatch: false });
      }
      // Folding glass passenger door
      toonFill(ctx, (c) => rr(c, 162, -196, 48, 168, 5), '#CBE7F6', { outlineW: 2.2 });
      ctx.strokeStyle = '#2C211B'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(186, -196); ctx.lineTo(186, -28); ctx.stroke();

      // Cute kindergarten decals (sunflower, bunny, bear) + brand label
      // Sunflower
      ctx.save();
      ctx.translate(-180, -76);
      ctx.fillStyle = '#F7DA42';
      for (let p = 0; p < 10; p++) {
        const a = (p * Math.PI * 2) / 10;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 18, Math.sin(a) * 18, 7, 0, Math.PI * 2); ctx.fill();
      }
      toonFill(ctx, (c) => ell(c, 0, 0, 12, 12), '#9C6234', { outlineW: 1.6 });
      ctx.restore();
      // Bunny face
      toonFill(ctx, (c) => ell(c, -48, -94, 5, 13), '#FAF8F4', { outlineW: 1.6 });
      toonFill(ctx, (c) => ell(c, -36, -94, 5, 13), '#FAF8F4', { outlineW: 1.6 });
      toonFill(ctx, (c) => ell(c, -42, -74, 15, 14), '#FAF8F4', { outlineW: 1.8 });
      // Bear face
      toonFill(ctx, (c) => ell(c, 16, -86, 6, 6), '#DFAA6E', { outlineW: 1.6 });
      toonFill(ctx, (c) => ell(c, 36, -86, 6, 6), '#DFAA6E', { outlineW: 1.6 });
      toonFill(ctx, (c) => ell(c, 26, -74, 15, 14), '#DFAA6E', { outlineW: 1.8 });

      ctx.fillStyle = '#FAF6EE';
      ctx.font = 'bold 24px "Anton", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(label, 66, -64);
    }

    // Two chunky spinning crayon wheels!
    for (const wx of [-174, 186]) {
      ctx.save();
      ctx.translate(wx, -12);
      ctx.rotate(wheelRot);
      toonFill(ctx, (c) => ell(c, 0, 0, 44, 44), '#4E443E', { outlineW: 2.8 });
      toonFill(ctx, (c) => ell(c, 0, 0, 19, 19), '#DAD4C8', { outlineW: 2.2 });
      ctx.fillStyle = '#5E564E';
      for (let b = 0; b < 4; b++) {
        const a = (b * Math.PI) / 2;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 9, Math.sin(a) * 9, 2.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // Warm Dark-Walnut Wood-Paneled Interior + Pinned Torn-Paper Posters (ref_07_posters.png!)
  function drawPinnedPoster(ctx, opts = {}) {
    const cx = opts.x ?? 200;
    const cy = opts.y ?? 340;
    const w = opts.w ?? 220;
    const h = opts.h ?? 310;
    const accent = opts.accent || '#D84B32';
    const seed = opts.seed ?? 303;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rad(opts.tilt ?? -2.4));

    // Torn-edge cream poster paper + shadow
    ctx.save();
    ctx.shadowColor = 'rgba(12, 8, 4, 0.45)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 6;
    traceTornPaperRect(ctx, w / 2, h / 2, seed, { stepX: 14, stepY: 14, ampX: 3.0, ampY: 3.0 });
    ctx.fillStyle = '#F3EAD8';
    ctx.fill();
    ctx.restore();

    // Inner colored art panel
    const pad = 16;
    const panelH = h * 0.64;
    ctx.fillStyle = accent;
    ctx.fillRect(-w / 2 + pad, -h / 2 + pad, w - pad * 2, panelH);

    // Radiant spotlight circle + heroic dark silhouette inside poster!
    const symY = -h / 2 + pad + panelH * 0.56;
    ctx.fillStyle = opts.haloColor || 'rgba(248, 214, 160, 0.65)';
    ctx.beginPath(); ctx.arc(0, symY - 12, w * 0.24, 0, Math.PI * 2); ctx.fill();

    // Classic film hero silhouette (head + coat shoulders)
    ctx.fillStyle = '#241B16';
    ctx.beginPath();
    ctx.arc(0, symY - 56, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-22, symY - 34);
    ctx.quadraticCurveTo(0, symY - 40, 22, symY - 34);
    ctx.lineTo(36, symY + 72);
    ctx.quadraticCurveTo(0, symY + 86, -36, symY + 72);
    ctx.closePath();
    ctx.fill();

    // Poster title lines at bottom
    ctx.strokeStyle = '#362A22';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    const ly = -h / 2 + pad + panelH + 26;
    ctx.beginPath();
    ctx.moveTo(-w * 0.34, ly); ctx.lineTo(w * 0.34, ly);
    ctx.moveTo(-w * 0.24, ly + 18); ctx.lineTo(w * 0.24, ly + 18);
    ctx.stroke();

    // Little brass thumbtack pin at top center
    toonFill(ctx, (c) => ell(c, 0, -h / 2 + 10, 5.5, 5.5), '#D8AE52', { outlineW: 1.6 });
    ctx.restore();
  }

  function walnutPosterRoom(ctx, opts = {}, t = 0) {
    const floorY = opts.floorY ?? 760;
    // Vertical walnut wood-planked wall
    const wallG = ctx.createLinearGradient(0, 0, 0, floorY);
    wallG.addColorStop(0, '#5D3C1E');
    wallG.addColorStop(0.55, '#6C4724');
    wallG.addColorStop(1, '#4C3016');
    ctx.fillStyle = wallG;
    ctx.fillRect(0, 0, W, floorY);

    ctx.strokeStyle = 'rgba(32, 18, 8, 0.26)';
    ctx.lineWidth = 2;
    for (let x = 24; x < W; x += 62) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, floorY); ctx.stroke();
    }

    // Dark timber baseboard trim
    ctx.fillStyle = '#2B1A0D';
    ctx.fillRect(0, floorY - 12, W, 16);

    // Warm wooden floor fading darker toward bottom foreground
    const flG = ctx.createLinearGradient(0, floorY, 0, H);
    flG.addColorStop(0, '#8A5E2C');
    flG.addColorStop(0.45, '#68441E');
    flG.addColorStop(1, '#3B230E');
    ctx.fillStyle = flG;
    ctx.fillRect(0, floorY, W, H - floorY);

    // Warm overhead gallery spotlight pool
    const spot = ctx.createRadialGradient(W * 0.5, 420, 40, W * 0.5, 480, 460);
    spot.addColorStop(0, 'rgba(255, 224, 158, 0.22)');
    spot.addColorStop(0.6, 'rgba(255, 200, 120, 0.06)');
    spot.addColorStop(1, 'rgba(20, 10, 4, 0.36)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, W, H);

    // Default twin gangster-film posters unless customized
    const posters = opts.posters || [
      { x: 204, y: 342, w: 224, h: 312, accent: '#D94B2E', tilt: -3.2, seed: 301 },
      { x: 520, y: 342, w: 224, h: 312, accent: '#3E5E9C', haloColor: 'rgba(218, 226, 236, 0.72)', tilt: 2.8, seed: 302 },
    ];
    for (const p of posters) drawPinnedPoster(ctx, p);
  }


  // ============================================================================
  // V10 LIVING CHARACTER & EMOTION ENGINE
  // Decoded frame-by-frame from high-emotion animated reels (Oggy/Jack, Shinchan,
  // real-life biopics). Empowers AI agents to build BESPOKE living characters
  // (humans, animals, cartoon icons, insects, historical figures) with genuine
  // breathing, blinking, squash-stretch, emotion morphing, comic FX & blurred
  // multi-plane interiors — NEVER generic lifeless template dolls!
  // ============================================================================

  // Smooth keyframe evaluator for acting INSIDE a single shot:
  //   emotionTrack(lt, [
  //     { t: 0.0, mood: 'smug', mouthOpen: 0, browAng: 0.1, blush: 0, armL: -18 },
  //     { t: 1.1, mood: 'shout', mouthOpen: 1, browAng: 0.85, blush: 0, armL: 110 },
  //   ])
  function emotionTrack(lt, keyframes = []) {
    if (!keyframes.length) return {};
    if (lt <= keyframes[0].t) return { ...keyframes[0] };
    const last = keyframes[keyframes.length - 1];
    if (lt >= last.t) return { ...last };
    for (let i = 0; i < keyframes.length - 1; i++) {
      const a = keyframes[i], b = keyframes[i + 1];
      if (lt >= a.t && lt <= b.t) {
        const raw = (lt - a.t) / Math.max(0.0001, b.t - a.t);
        const q = easeInOutCubic(Math.max(0, Math.min(1, raw)));
        const out = { ...a };
        for (const k of Object.keys(b)) {
          if (k === 't') continue;
          const va = a[k], vb = b[k];
          if (typeof va === 'number' && typeof vb === 'number') {
            out[k] = va + (vb - va) * q;
          } else {
            out[k] = q < 0.5 ? (va !== undefined ? va : vb) : vb;
          }
        }
        return out;
      }
    }
    return { ...last };
  }

  // V10 Felt / Soft Watercolor Paper-Cutout Primitive (exact Oggy/Jack tactile material!):
  // Soft shaded fill + fine watercolor/felt tooth + optional gentle lift shadow + whisper-soft edge (NO harsh thick black border unless requested).
  function softCutout(ctx, pathFn, fill, opts = {}) {
    ctx.save();
    if (opts.shadow) {
      ctx.save();
      ctx.shadowColor = opts.shadowColor || 'rgba(20, 14, 10, 0.28)';
      ctx.shadowBlur = opts.shadowBlur ?? 10;
      ctx.shadowOffsetX = opts.shadowX ?? 2;
      ctx.shadowOffsetY = opts.shadowY ?? 5;
      ctx.beginPath();
      pathFn(ctx);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.restore();
    } else {
      ctx.beginPath();
      pathFn(ctx);
      ctx.fillStyle = fill;
      ctx.fill();
    }

    // Interior soft shading + felt-paper highlight/depth
    ctx.save();
    ctx.beginPath();
    pathFn(ctx);
    ctx.clip();
    const shadeA = opts.shadeAlpha ?? 0.16;
    const sg = ctx.createRadialGradient(-30, -60, 12, 0, 20, opts.shadeR ?? 180);
    sg.addColorStop(0, 'rgba(255, 252, 242, 0.14)');
    sg.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
    sg.addColorStop(1, `rgba(32, 20, 12, ${shadeA})`);
    ctx.fillStyle = sg;
    ctx.fillRect(-520, -520, 1040, 1040);
    ctx.restore();

    // Subtle deckle paper rim or crisp thin ink contour (opt-in outlineW)
    if (opts.rim !== false) {
      ctx.beginPath();
      pathFn(ctx);
      ctx.strokeStyle = opts.rimColor || 'rgba(255, 250, 240, 0.34)';
      ctx.lineWidth = opts.rimW ?? 1.8;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    if (opts.outlineW && opts.outlineW > 0) {
      ctx.beginPath();
      pathFn(ctx);
      ctx.strokeStyle = opts.outlineColor || '#2B211B';
      ctx.lineWidth = opts.outlineW;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  // V10 Living Character Rig Wrapper:
  // Wraps ANY bespoke character painter in organic breathing, 10fps stop-motion paper boil,
  // squash-and-stretch impulse, ground shadow, walk bounce & tilt!
  function livingRig(ctx, opts = {}, t = 0, drawFn) {
    const x = opts.x ?? W * 0.5;
    const y = opts.y ?? 880;
    const sc = opts.scale ?? 1.0;
    const flipX = opts.flipX ? -1 : 1;
    const seed = opts.seed ?? 17;
    const breathAmp = opts.breathAmp ?? 0.018;
    const breathSpeed = opts.breathSpeed ?? 2.8;
    const breath = Math.sin(t * breathSpeed + seed) * breathAmp;
    const squash = opts.squash ?? 0; // positive = wide squash, negative = tall stretch
    const sx = (1 + squash * 0.14 - breath * 0.45) * sc * flipX;
    const sy = (1 - squash * 0.14 + breath) * sc;

    const bounce = opts.walk
      ? Math.abs(Math.sin(t * (opts.walkSpeed ?? 7.2) + seed)) * (opts.walkAmp ?? 8)
      : opts.hop
        ? Math.abs(Math.sin(t * 8.5 + seed)) * 14
        : 0;

    // Subtle 10fps stop-motion paper cutout micro-boil
    const qt = Math.floor(t * 10);
    const jr = mulberry32(seed * 887 + qt * 17);
    const jx = (jr() - 0.5) * (opts.jitter ?? 1.4);
    const jy = (jr() - 0.5) * (opts.jitter ?? 1.2);

    ctx.save();
    ctx.translate(x + jx, y + jy - bounce * sc);

    if (opts.shadow !== false) {
      ctx.save();
      ctx.fillStyle = 'rgba(22, 14, 10, 0.24)';
      ell(ctx, 0, 4, (opts.shadowW ?? 74) * sc, (opts.shadowH ?? 14) * sc);
      ctx.fill();
      ctx.restore();
    }

    if (opts.tilt) ctx.rotate(rad(opts.tilt));
    ctx.scale(sx, sy);

    const blinkPhase = (t * 0.34 + seed * 0.63) % 1;
    const blink = !!opts.eyesClosed || (blinkPhase > 0.935 && blinkPhase < 0.985);
    const rigState = { t, breath, blink, bounce, seed };
    if (typeof drawFn === 'function') drawFn(ctx, rigState);
    ctx.restore();
  }

  // Universal Expressive Living Eyes (supports heavyLid, guilty, angry, happy, wide, anime, mismatched)
  function drawExpressiveEyes(ctx, opts = {}, t = 0) {
    const cx = opts.x ?? 0, cy = opts.y ?? 0;
    const sep = opts.sep ?? 22;
    const rx = opts.rx ?? 14, ry = opts.ry ?? 16;
    const style = opts.style || 'heavyLid';
    const lookX = (opts.lookX ?? 0) * (rx * 0.28);
    const lookY = (opts.lookY ?? 0) * (ry * 0.26);
    const blink = !!opts.blink;
    const colors = opts.scleraColors || ['#FFFFFF', '#FFFFFF'];
    const lidColor = opts.lidColor || '#4C5834';
    const pupilR = opts.pupilR ?? Math.max(3.6, rx * 0.34);

    ctx.save();
    for (let idx = 0; idx < 2; idx++) {
      const s = idx === 0 ? -1 : 1;
      const ex = cx + s * sep;
      const ey = cy;
      if (blink || style === 'closed') {
        ctx.strokeStyle = '#241B16';
        ctx.lineWidth = 3.0;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ex, ey, rx * 0.85, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
        continue;
      }
      if (style === 'happy' || style === 'laugh') {
        ctx.strokeStyle = '#241B16';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ex, ey + ry * 0.25, rx * 0.88, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
        continue;
      }

      // Sclera oval
      ctx.save();
      ctx.beginPath();
      ell(ctx, ex, ey, rx, ry);
      ctx.fillStyle = colors[idx] || '#FFFFFF';
      ctx.fill();
      ctx.clip();

      // Pupil + white catchlight sparkle
      ctx.fillStyle = opts.pupilColor || '#1C1614';
      ctx.beginPath();
      ctx.arc(ex + lookX, ey + lookY, pupilR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex + lookX - pupilR * 0.35, ey + lookY - pupilR * 0.35, pupilR * 0.36, 0, Math.PI * 2);
      ctx.fill();

      // Expressive upper eyelid drop (heavyLid / guilty / angry / sleepy!)
      if (style === 'heavyLid' || style === 'sleepy' || style === 'guilty' || style === 'angry') {
        const drop = style === 'sleepy' ? 0.55 : style === 'guilty' ? 0.44 : style === 'angry' ? 0.38 : 0.42;
        const slope = style === 'guilty' ? -s * 8 : style === 'angry' ? s * 11 : 0;
        ctx.fillStyle = lidColor;
        ctx.beginPath();
        ctx.moveTo(ex - rx - 4, ey - ry - 4);
        ctx.lineTo(ex + rx + 4, ey - ry - 4);
        ctx.lineTo(ex + rx + 4, ey - ry + ry * 2 * drop + slope);
        ctx.lineTo(ex - rx - 4, ey - ry + ry * 2 * drop - slope);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#241B16';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(ex - rx - 2, ey - ry + ry * 2 * drop - slope);
        ctx.lineTo(ex + rx + 2, ey - ry + ry * 2 * drop + slope);
        ctx.stroke();
      }
      ctx.restore();

      // Outer eye contour
      ctx.strokeStyle = '#2A201A';
      ctx.lineWidth = 2.0;
      ell(ctx, ex, ey, rx, ry);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Universal Expressive Living Mouth (smirk, shout, bigGrin, sadFrown, fangFrown, shySmile, laugh, talk)
  function drawExpressiveMouth(ctx, opts = {}, t = 0) {
    const cx = opts.x ?? 0, cy = opts.y ?? 0;
    const w = opts.w ?? 36, h = opts.h ?? 22;
    const mood = opts.mood || 'smirk';
    const talkAmp = opts.talk ? (0.35 + Math.abs(Math.sin(t * 15)) * 0.65) : (opts.open ?? 1);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = '#2A1E18';
    ctx.lineWidth = opts.lineWidth ?? 2.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (mood === 'shout' || mood === 'angry') {
      const mh = Math.max(12, h * 1.15 * talkAmp);
      ctx.beginPath();
      ctx.moveTo(-w * 0.72, mh * 0.45);
      ctx.quadraticCurveTo(-w * 0.78, -mh * 0.72, 0, -mh * 0.72);
      ctx.quadraticCurveTo(w * 0.78, -mh * 0.72, w * 0.72, mh * 0.45);
      ctx.quadraticCurveTo(0, mh * 0.72, -w * 0.72, mh * 0.45);
      ctx.closePath();
      ctx.fillStyle = '#8C2F3E';
      ctx.fill();
      ctx.save();
      ctx.clip();
      // Upper teeth strip + pink tongue
      ctx.fillStyle = '#FAF8F2';
      ctx.fillRect(-w, -mh * 0.76, w * 2, mh * 0.36);
      ctx.fillStyle = '#EA8594';
      ell(ctx, 0, mh * 0.46, w * 0.56, mh * 0.38);
      ctx.fill();
      ctx.restore();
      ctx.stroke();
    } else if (mood === 'bigGrin') {
      // Wide manic toothy grin (Jack proud inventor smile!)
      ctx.beginPath();
      ctx.moveTo(-w, -4);
      ctx.quadraticCurveTo(0, 2, w, -4);
      ctx.quadraticCurveTo(w * 0.9, h * 1.1, 0, h * 1.15);
      ctx.quadraticCurveTo(-w * 0.9, h * 1.1, -w, -4);
      ctx.closePath();
      ctx.fillStyle = '#FAF8F2';
      ctx.fill();
      ctx.stroke();
      // Vertical tooth dividers
      ctx.lineWidth = 1.6;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * (w * 0.3), -2);
        ctx.lineTo(i * (w * 0.28), h * 0.96);
        ctx.stroke();
      }
    } else if (mood === 'laugh' || mood === 'joy') {
      const mh = h * 1.25 * talkAmp;
      ctx.beginPath();
      ctx.moveTo(-w, -6);
      ctx.quadraticCurveTo(0, 6, w, -6);
      ctx.quadraticCurveTo(w * 0.85, mh, 0, mh);
      ctx.quadraticCurveTo(-w * 0.85, mh, -w, -6);
      ctx.closePath();
      ctx.fillStyle = '#7E2846';
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#F07E98';
      ell(ctx, 0, mh * 0.78, w * 0.58, mh * 0.45);
      ctx.fill();
      if (opts.fangs) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.moveTo(-w * 0.62, -2); ctx.lineTo(-w * 0.54, 10); ctx.lineTo(-w * 0.46, -1); ctx.fill();
        ctx.beginPath(); ctx.moveTo(w * 0.62, -2); ctx.lineTo(w * 0.54, 10); ctx.lineTo(w * 0.46, -1); ctx.fill();
      }
      ctx.restore();
      ctx.stroke();
    } else if (mood === 'fangFrown' || mood === 'sadFrown' || mood === 'guilty') {
      ctx.beginPath();
      ctx.moveTo(-w * 0.65, 8);
      ctx.quadraticCurveTo(0, -10, w * 0.65, 8);
      ctx.stroke();
      if (mood === 'fangFrown' || opts.fangs) {
        ctx.fillStyle = '#FAF8F2';
        ctx.lineWidth = 1.6;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(s * w * 0.28, 2);
          ctx.lineTo(s * w * 0.20, 12);
          ctx.lineTo(s * w * 0.14, 1);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
      }
    } else if (mood === 'shySmile' || mood === 'smile') {
      ctx.beginPath();
      ctx.moveTo(-w * 0.68, -2);
      ctx.quadraticCurveTo(0, 14, w * 0.68, -2);
      ctx.stroke();
      if (opts.fangs) {
        ctx.fillStyle = '#FAF8F2';
        ctx.lineWidth = 1.5;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(s * w * 0.26, 4);
          ctx.lineTo(s * w * 0.20, 12);
          ctx.lineTo(s * w * 0.14, 5);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
      }
    } else {
      // Confident smirk / calm closed smile
      ctx.beginPath();
      ctx.moveTo(-w * 0.66, -1);
      ctx.quadraticCurveTo(0, 10, w * 0.68, -4);
      ctx.stroke();
    }
    ctx.restore();
  }

  // V10 Comic Acting FX: explosion burst, anger spark, diagonal blush hatch (///), sweat drop, zzz
  function drawComicFX(ctx, kind, x, y, t = 0, opts = {}) {
    ctx.save();
    ctx.translate(x, y);
    const sc = opts.scale ?? 1.0;
    ctx.scale(sc, sc);

    if (kind === 'explosion') {
      const p = Math.max(0, Math.min(1, opts.prog ?? ((t * 1.4) % 1)));
      const puffScale = 0.55 + Math.sin(p * Math.PI) * 0.65;
      // Layered translucent white/grey smoke puffs (r2_07_kitchen_checker.png!)
      const puffs = [[-48, -22, 48], [32, -34, 44], [52, 16, 42], [-22, 26, 44], [0, -6, 54]];
      for (let i = 0; i < puffs.length; i++) {
        const [px, py, pr] = puffs[i];
        ctx.fillStyle = i % 2 === 0 ? 'rgba(246, 244, 238, 0.80)' : 'rgba(196, 198, 206, 0.72)';
        ctx.beginPath();
        ctx.arc(px * puffScale, py * puffScale, pr * puffScale, 0, Math.PI * 2);
        ctx.fill();
      }
      // Crisp yellow starburst impact rays!
      ctx.strokeStyle = '#FCE23B';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + 0.12;
        const r0 = 26 * puffScale;
        const r1 = (94 + (i % 2) * 32) * puffScale;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.stroke();
      }
    } else if (kind === 'angerSpark') {
      const rot = Math.sin(t * 12) * 0.18;
      ctx.rotate(rot);
      ctx.strokeStyle = '#E63B2E';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(4, -14); ctx.quadraticCurveTo(4, -5, 14, -5);
        ctx.stroke();
      }
    } else if (kind === 'blushHatch') {
      // Iconic diagonal pink pencil blush strokes (///  ///) from r2_05_night_medicine.png!
      const alpha = opts.alpha ?? 0.65;
      const spread = opts.spread ?? 68;
      ctx.strokeStyle = `rgba(236, 108, 126, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (const s of [-1, 1]) {
        const bx = s * spread;
        ctx.fillStyle = `rgba(244, 134, 148, ${(alpha * 0.32).toFixed(2)})`;
        ell(ctx, bx, 0, 22, 12);
        ctx.fill();
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath();
          ctx.moveTo(bx + k * 9 - 4, 8);
          ctx.lineTo(bx + k * 9 + 4, -8);
          ctx.stroke();
        }
      }
    } else if (kind === 'sweatDrop') {
      const bob = Math.sin(t * 7) * 3;
      softCutout(ctx, (c) => {
        c.moveTo(0, -16 + bob);
        c.quadraticCurveTo(13, 4 + bob, 0, 14 + bob);
        c.quadraticCurveTo(-13, 4 + bob, 0, -16 + bob);
        c.closePath();
      }, '#E6F5FF', { outlineW: 2.0, outlineColor: '#48627A' });
    }
    ctx.restore();
  }

  // Horizontal Jagged Torn-Paper Wipe UP or DOWN (exact r2_08_torn_up_lawn.png!)
  function transitionTornWipeY(ctx, canvasA, canvasB, p, dir = 'down') {
    const q = easeInOutCubic(Math.max(0, Math.min(1, p)));
    const y = dir === 'down'
      ? (-45 + q * (H + 90))
      : (H + 45 - q * (H + 90));
    const rng = mulberry32(dir === 'down' ? 613 : 619);
    const seam = [];
    for (let xx = -16; xx <= W + 16; xx += 12) {
      seam.push([xx, y + Math.sin(xx * 0.025) * 7 + (rng() - 0.5) * 14]);
    }

    ctx.drawImage(canvasB, 0, 0);

    ctx.save();
    ctx.beginPath();
    if (dir === 'down') {
      ctx.moveTo(-20, H + 40);
      for (const [sx, sy] of seam) ctx.lineTo(sx, sy);
      ctx.lineTo(W + 20, H + 40);
    } else {
      ctx.moveTo(-20, -40);
      for (const [sx, sy] of seam) ctx.lineTo(sx, sy);
      ctx.lineTo(W + 20, -40);
    }
    ctx.closePath();

    ctx.save();
    ctx.shadowColor = 'rgba(16, 10, 8, 0.42)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = dir === 'down' ? -5 : 5;
    ctx.fillStyle = '#F7F3EA';
    ctx.fill();
    ctx.restore();

    ctx.clip();
    ctx.drawImage(canvasA, 0, 0);
    ctx.restore();

    // Crisp white torn deckle paper lip along horizontal rip
    ctx.save();
    const lip = dir === 'down' ? -10 : 10;
    const rng2 = mulberry32(317);
    ctx.beginPath();
    for (let i = 0; i < seam.length; i++) {
      if (i === 0) ctx.moveTo(seam[i][0], seam[i][1]);
      else ctx.lineTo(seam[i][0], seam[i][1]);
    }
    for (let i = seam.length - 1; i >= 0; i--) {
      ctx.lineTo(seam[i][0], seam[i][1] + lip + (rng2() - 0.5) * 5);
    }
    ctx.closePath();
    ctx.fillStyle = '#FAF7F0';
    ctx.fill();
    ctx.restore();
  }

  // ============================================================================
  // V10 SOFT-BLURRED INTERIOR & BOKEH DIORAMA KITS (from Oggy/Jack reference!)
  // ============================================================================
  function foregroundBokehProp(ctx, opts = {}) {
    const kind = opts.kind || 'plant';
    const side = opts.side || 'right';
    drawDOFLayer(ctx, `fg_bokeh_${kind}_${side}`, 7.5, (b) => {
      if (kind === 'plant') {
        const px = side === 'right' ? W - 64 : 64;
        const py = 860;
        b.fillStyle = '#3B6CA8';
        b.fillRect(px - 54, py, 108, 130);
        b.fillStyle = '#539A3A';
        for (let i = -2; i <= 2; i++) {
          b.beginPath();
          b.ellipse(px + i * 28, py - 46 - Math.abs(i) * 8, 36, 92, i * 0.22, 0, Math.PI * 2);
          b.fill();
        }
      }
    }, opts.ox ?? 0, opts.oy ?? 0);
  }

  // 1. Workshop / Inventor Lab Diorama (r2_01_jack_shout.png & r2_06_workshop_cage.png!)
  function workshopDiorama(ctx, opts = {}, t = 0) {
    const floorY = opts.floorY ?? 790;
    const sunbeams = !!opts.sunbeams;
    drawDOFLayer(ctx, `workshop_bg_${sunbeams ? 1 : 0}`, 4.2, (b) => {
      // Soft blue-grey plastered workshop wall + concrete floor
      const wg = b.createLinearGradient(0, 0, 0, floorY);
      wg.addColorStop(0, '#96A4B0');
      wg.addColorStop(1, '#B4BEC6');
      b.fillStyle = wg;
      b.fillRect(0, 0, W, floorY);

      const fg = b.createLinearGradient(0, floorY, 0, H);
      fg.addColorStop(0, '#9E9B96');
      fg.addColorStop(1, '#6C6A68');
      b.fillStyle = fg;
      b.fillRect(0, floorY, W, H - floorY);

      // Tan wooden pegboard on upper wall with colorful tools (wrench, pliers, tape!)
      b.fillStyle = '#C7A972';
      b.fillRect(34, 24, 435, 200);
      b.fillStyle = '#C94836'; b.fillRect(72, 42, 24, 118); // red handle tool
      b.fillStyle = '#4B74B8'; b.fillRect(142, 42, 28, 128); // blue tool
      b.strokeStyle = '#DFBC3C'; b.lineWidth = 24;
      b.beginPath(); b.arc(270, 96, 42, 0, Math.PI * 2); b.stroke(); // yellow tape coil

      // Right bright window opening
      b.fillStyle = '#E8F2F6';
      b.fillRect(545, 0, 175, 640);
      b.fillStyle = '#C8E6F2';
      b.fillRect(545, 490, 175, 150);

      // Red tool chest drawers on left + workbench table
      b.fillStyle = '#C27E3E';
      b.fillRect(14, 465, 515, 26);
      b.fillRect(36, 490, 22, 290);
      b.fillRect(465, 490, 22, 290);
      b.fillStyle = '#D94436';
      b.fillRect(4, 520, 128, 225);
      b.fillStyle = 'rgba(255,250,240,0.65)';
      for (let i = 0; i < 4; i++) b.fillRect(42, 550 + i * 50, 52, 8);

      // Colorful spray cans on shelf
      const cans = ['#E5583C', '#56A8D8', '#68B25E', '#B468CC'];
      for (let i = 0; i < cans.length; i++) {
        b.fillStyle = cans[i];
        b.fillRect(82 + i * 32, 398, 26, 68);
        b.fillStyle = '#FAF6EE';
        b.fillRect(84 + i * 32, 412, 22, 16);
      }
    }, opts.ox ?? 0, 0);

    // Optional retro inventor gadget console on right (dial gauge + green LED bars + red dome!)
    if (opts.gadget !== false) {
      ctx.save();
      ctx.translate(548, 668);
      softCutout(ctx, (c) => rr(c, -150, -155, 300, 210, 24), '#D8AD6C', { shadow: true, outlineW: 0 });
      // Red dome siren on top
      softCutout(ctx, (c) => rr(c, -22, -238, 44, 84, 6), '#7C7874', { rim: false });
      softCutout(ctx, (c) => {
        c.arc(0, -236, 60, Math.PI, Math.PI * 2);
        c.closePath();
      }, '#E03B30', { shadow: true, rim: false });
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ell(ctx, -20, -264, 16, 8, -0.3); ctx.fill();
      // Analog pressure dial
      softCutout(ctx, (c) => ell(c, -62, -46, 56, 56), '#FAF6EE', { rim: false });
      ctx.fillStyle = '#3A3432';
      ell(ctx, -62, -46, 42, 42); ctx.fill();
      const needleAng = -0.7 + Math.sin(t * 4.5) * 0.55;
      ctx.strokeStyle = '#E84438'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-62, -46);
      ctx.lineTo(-62 + Math.cos(needleAng) * 32, -46 + Math.sin(needleAng) * 32);
      ctx.stroke();
      // Glowing green battery bars
      ctx.fillStyle = '#2C2826';
      rr(ctx, 18, -74, 110, 54, 8); ctx.fill();
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = (Math.floor(t * 3) + i) % 4 === 0 ? '#96F468' : '#58DC48';
        rr(ctx, 28 + i * 32, -62, 24, 30, 4); ctx.fill();
      }
      ctx.restore();
    }

    // Optional bright diagonal morning sunbeams streaming from right window!
    if (sunbeams) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 252, 240, 0.22)';
      for (const [x0, w0] of [[680, 96], [560, 62], [470, 38]]) {
        ctx.beginPath();
        ctx.moveTo(x0, 0);
        ctx.lineTo(x0 + w0, 0);
        ctx.lineTo(x0 - 380 + w0, H * 0.72);
        ctx.lineTo(x0 - 380, H * 0.72);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // 2. Cozy Patterned Living Room Diorama (r2_02_oggy_livingroom.png & r2_05_night_medicine.png!)
  function cozyLivingRoomDiorama(ctx, opts = {}, t = 0) {
    const night = !!opts.night;
    const floorY = opts.floorY ?? 610;
    drawDOFLayer(ctx, `living_bg_${night ? 1 : 0}`, 3.6, (b) => {
      // Sky-blue fish-patterned wallpaper
      b.fillStyle = night ? '#5A8098' : '#8AD2E6';
      b.fillRect(0, 0, W, floorY);
      b.fillStyle = night ? 'rgba(220, 198, 96, 0.38)' : 'rgba(248, 224, 92, 0.65)';
      for (let row = 42; row < floorY; row += 54) {
        for (let col = (row % 108 === 0 ? 18 : 54); col < W; col += 74) {
          b.beginPath(); b.ellipse(col, row, 16, 7, 0, 0, Math.PI * 2); b.fill();
          b.beginPath(); b.moveTo(col + 14, row); b.lineTo(col + 24, row - 6); b.lineTo(col + 24, row + 6); b.fill();
        }
      }
      // Colorful packed bookshelf on left
      b.fillStyle = '#9C6234';
      b.fillRect(16, 265, 162, 355);
      const bookCols = ['#E54C44', '#56A4E2', '#64B65E', '#F2CC46', '#B864CC', '#F28A42'];
      for (let shelf = 0; shelf < 4; shelf++) {
        const sy = 278 + shelf * 84;
        b.fillStyle = '#7C4B24'; b.fillRect(24, sy + 64, 146, 12);
        for (let k = 0; k < 6; k++) {
          b.fillStyle = bookCols[(shelf * 5 + k) % bookCols.length];
          const bh = 42 + ((shelf + k) % 3) * 10;
          b.fillRect(28 + k * 23, sy + 64 - bh, 19, bh);
        }
      }
      // Framed sailboat painting + clock
      b.fillStyle = '#FAF5EA';
      b.beginPath(); b.arc(110, 68, 36, 0, Math.PI * 2); b.fill();
      b.strokeStyle = '#38302A'; b.lineWidth = 4;
      b.beginPath(); b.moveTo(110, 68); b.lineTo(110, 48); b.moveTo(110, 68); b.lineTo(126, 72); b.stroke();

      b.fillStyle = '#C8984C'; b.fillRect(280, 74, 136, 114);
      b.fillStyle = '#E6F2F6'; b.fillRect(292, 86, 112, 90);
      b.fillStyle = '#D94A38'; b.beginPath(); b.moveTo(312, 152); b.lineTo(384, 152); b.lineTo(372, 166); b.lineTo(324, 166); b.fill();
      b.fillStyle = '#FFFFFF'; b.beginPath(); b.moveTo(352, 100); b.lineTo(352, 150); b.lineTo(378, 150); b.fill();

      // Window with blue curtains (day sky or starry night!)
      b.fillStyle = night ? '#1E2C4A' : '#A6DCF2';
      b.fillRect(465, 36, 200, 224);
      if (night) {
        b.fillStyle = '#FFF8DC';
        for (const [sx, sy] of [[505, 86], [590, 72], [630, 140], [520, 190]]) {
          b.beginPath(); b.arc(sx, sy, 3.2, 0, Math.PI * 2); b.fill();
        }
      }
      b.strokeStyle = '#FAF6EE'; b.lineWidth = 8;
      b.beginPath(); b.moveTo(565, 36); b.lineTo(565, 260); b.moveTo(465, 148); b.lineTo(665, 148); b.stroke();
      b.fillStyle = '#3B64C4';
      b.beginPath(); b.ellipse(455, 158, 32, 138, 0, 0, Math.PI * 2); b.fill();
      b.beginPath(); b.ellipse(675, 158, 32, 138, 0, 0, Math.PI * 2); b.fill();

      // Vibrant indigo-purple living room carpet
      const cg = b.createLinearGradient(0, floorY, 0, H);
      cg.addColorStop(0, night ? '#483B92' : '#6454C8');
      cg.addColorStop(1, night ? '#261D5C' : '#3C2D96');
      b.fillStyle = cg;
      b.fillRect(0, floorY, W, H - floorY);

      // Concentric yellow-orange-red oval woven rug in lower center
      b.fillStyle = '#F2C53A'; b.beginPath(); b.ellipse(W * 0.5, 904, 218, 54, 0, 0, Math.PI * 2); b.fill();
      b.fillStyle = '#E46834'; b.beginPath(); b.ellipse(W * 0.5, 904, 164, 38, 0, 0, Math.PI * 2); b.fill();
      b.fillStyle = '#C83B32'; b.beginPath(); b.ellipse(W * 0.5, 904, 112, 24, 0, 0, Math.PI * 2); b.fill();
    }, opts.ox ?? 0, 0);

    // Optional warm glowing mouse/cockroach wall hole + lamp on right
    if (opts.wallHole !== false) {
      ctx.save();
      ctx.fillStyle = '#4A321C';
      ctx.beginPath();
      ctx.arc(650, floorY - 12, 40, Math.PI, Math.PI * 2);
      ctx.lineTo(690, floorY + 22);
      ctx.lineTo(610, floorY + 22);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // 3. Midnight Bedroom Diorama + Quilted Puffy Blanket Helper (r2_04_bed_guilt.png!)
  function midnightBedroomDiorama(ctx, opts = {}, t = 0) {
    drawDOFLayer(ctx, 'midnight_bed_bg', 4.4, (b) => {
      // Deep warm purple-indigo bedroom wall & floor
      b.fillStyle = '#5C446E';
      b.fillRect(0, 0, W, 620);
      const fl = b.createLinearGradient(0, 620, 0, H);
      fl.addColorStop(0, '#4C3E8C');
      fl.addColorStop(1, '#261B52');
      b.fillStyle = fl;
      b.fillRect(0, 620, W, H - 620);

      // Starry night window with golden curtain
      b.fillStyle = '#182442';
      b.fillRect(380, 0, 340, 240);
      b.fillStyle = '#FFF6D4';
      for (const [sx, sy] of [[425, 65], [495, 115], [600, 48], [655, 145], [535, 185]]) {
        b.beginPath(); b.arc(sx, sy, 3.4, 0, Math.PI * 2); b.fill();
      }
      b.strokeStyle = '#7E542E'; b.lineWidth = 10;
      b.strokeRect(380, 0, 340, 240);
      b.beginPath(); b.moveTo(555, 0); b.lineTo(555, 240); b.stroke();
      b.fillStyle = '#B88632';
      b.beginPath(); b.moveTo(320, 0); b.lineTo(390, 0); b.lineTo(410, 260); b.lineTo(310, 260); b.fill();

      // Bedside table, glowing warm night lamp & red alarm clock
      b.fillStyle = '#8C5B2C'; b.fillRect(520, 455, 200, 170);
      const glow = b.createRadialGradient(600, 390, 12, 600, 390, 165);
      glow.addColorStop(0, 'rgba(255, 232, 138, 0.52)');
      glow.addColorStop(1, 'rgba(255, 200, 100, 0)');
      b.fillStyle = glow; b.fillRect(420, 220, 300, 300);
      b.fillStyle = '#E8D264'; b.fillRect(580, 345, 52, 54);
      b.fillStyle = '#DF483B'; b.beginPath(); b.arc(695, 422, 24, 0, Math.PI * 2); b.fill();
      b.fillStyle = '#FAF6EE'; b.beginPath(); b.arc(695, 422, 15, 0, Math.PI * 2); b.fill();

      // Red rubber ball on carpet in bottom left
      b.fillStyle = '#DC4432'; b.beginPath(); b.arc(82, 1068, 38, 0, Math.PI * 2); b.fill();
    }, 0, 0);

    // Wooden bed headboard + white pillow
    softCutout(ctx, (c) => rr(c, 114, 286, 492, 340, 22), '#98602B', { shadow: true, outlineW: 0 });
    softCutout(ctx, (c) => ell(c, 228, 528, 86, 44, -0.18), '#FAF7F0', { shadow: false, outlineW: 0 });

    // Caller draws sleeper torso sitting up against pillow here!
    if (typeof opts.onSleeper === 'function') opts.onSleeper(ctx);

    // Puffy quilted blue blanket + wooden footboard in front of sleeper (with gentle breathing rise!)
    const rise = Math.sin(t * 2.2) * 3.5;
    softCutout(ctx, (c) => {
      c.moveTo(92, 596 + rise);
      c.quadraticCurveTo(360, 560 + rise, 628, 596 + rise);
      c.quadraticCurveTo(672, 740, 650, 866);
      c.lineTo(70, 866);
      c.quadraticCurveTo(48, 740, 92, 596 + rise);
      c.closePath();
    }, '#6EA2F2', { shadow: true, outlineW: 0 });
    // Quilted vertical stitch lines on blanket
    ctx.strokeStyle = 'rgba(220, 238, 255, 0.45)';
    ctx.lineWidth = 3.2;
    for (let x = 152; x <= 576; x += 84) {
      ctx.beginPath();
      ctx.moveTo(x, 590 + rise);
      ctx.quadraticCurveTo(x + (x - 360) * 0.06, 730, x + (x - 360) * 0.1, 860);
      ctx.stroke();
    }
    // Wooden footboard
    softCutout(ctx, (c) => rr(c, 74, 848, 572, 68, 12), '#A66C32', { shadow: true, outlineW: 0 });
  }

  // 4. Retro Checkered Kitchen Diorama (r2_07_kitchen_checker.png — true 1-pt perspective checker!)
  function retroKitchenDiorama(ctx, opts = {}, t = 0) {
    const floorY = opts.floorY ?? 615;
    drawDOFLayer(ctx, "retro_kitchen_bg", 3.8, (b) => {
      // Pink refrigerator on left + chrome handle + yellow sticky notes
      b.fillStyle = "#F0A0B6"; b.fillRect(0, 0, 146, floorY);
      b.fillStyle = "rgba(180, 90, 118, 0.25)"; b.fillRect(140, 0, 6, floorY);
      b.fillStyle = "#D4D8DE"; b.fillRect(118, 178, 10, 134);
      b.fillStyle = "#E6DC78";
      for (const [nx, ny] of [[12, 168], [38, 224], [46, 302]]) b.fillRect(nx, ny, 44, 52);
      // Vivid cobalt-blue kitchen cabinets & backsplash
      b.fillStyle = "#367EE2"; b.fillRect(146, 0, W - 146, floorY);
      b.fillStyle = "#2A68C8";
      b.fillRect(146, 0, W - 146, 150);
      b.fillRect(146, 392, W - 146, floorY - 392);
      // Subtle cabinet door dividers & white handles
      b.strokeStyle = "rgba(22, 56, 128, 0.35)"; b.lineWidth = 3;
      for (const cx of [275, 405, 535, 650]) {
        b.beginPath(); b.moveTo(cx, 0); b.lineTo(cx, 150); b.stroke();
        b.beginPath(); b.moveTo(cx, 392); b.lineTo(cx, floorY); b.stroke();
      }
      b.fillStyle = "#D8E4F8";
      for (const hx of [260, 290, 390, 420, 636]) { b.fillRect(hx, 92, 6, 30); b.fillRect(hx, 440, 6, 36); }
      b.fillStyle = "#76B2EC"; b.fillRect(146, 378, W - 146, 18); // counter edge
      // Kitchen window with yellow curtains
      b.fillStyle = "#BCE6FA"; b.fillRect(198, 180, 176, 164);
      b.strokeStyle = "#FAF6EE"; b.lineWidth = 8; b.strokeRect(198, 180, 176, 164);
      b.beginPath(); b.moveTo(286, 180); b.lineTo(286, 344); b.stroke();
      b.fillStyle = "#F4C834";
      b.beginPath(); b.ellipse(194, 246, 24, 74, 0, 0, Math.PI * 2); b.fill();
      b.beginPath(); b.ellipse(376, 246, 24, 74, 0, 0, Math.PI * 2); b.fill();
      // Counter dish rack + white plates
      b.fillStyle = "#FAF6EE";
      for (let i = 0; i < 4; i++) { b.beginPath(); b.arc(240 + i * 24, 362, 20, 0, Math.PI * 2); b.fill(); }
      b.fillStyle = "#E4E6EA"; b.fillRect(160, 344, 58, 36);
      // Red oven range + range hood + two silver pots + stove knobs + kettle
      b.fillStyle = "#92969E";
      b.beginPath(); b.moveTo(458, 86); b.lineTo(598, 86); b.lineTo(654, 156); b.lineTo(400, 156); b.fill();
      b.fillStyle = "#E44432"; b.fillRect(438, 372, 180, floorY - 372);
      b.fillStyle = "#7E3C26"; b.fillRect(466, 446, 124, 118);
      b.fillStyle = "#8C2218";
      for (let k = 0; k < 4; k++) { b.beginPath(); b.arc(466 + k * 38, 398, 7, 0, Math.PI * 2); b.fill(); }
      b.fillStyle = "#D8DCE2"; b.fillRect(448, 310, 72, 62); b.fillRect(536, 310, 72, 62);
      b.fillStyle = "#E44E38"; b.beginPath(); b.arc(680, 356, 38, 0, Math.PI * 2); b.fill();
    }, 0, 0);

    // True 1-point vanishing perspective trapezoid black-and-white checkered floor!
    ctx.save();
    const vpX = W * 0.5;
    const vpY = floorY - 340;
    const rows = 9;
    const cols = 14;
    const rowY = (r) => floorY + Math.pow(r / rows, 1.48) * (H - floorY);
    const projX = (colIndex, y) => {
      const depth = (y - vpY) / (floorY - vpY); // 1.0 at horizon, ~2.96 at bottom
      const baseX = (colIndex - cols * 0.5) * 76;
      return vpX + baseX * depth;
    };
    for (let r = 0; r < rows; r++) {
      const y0 = rowY(r);
      const y1 = rowY(r + 1);
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#181414" : "#FAF7F0";
        ctx.beginPath();
        ctx.moveTo(projX(c, y0), y0 - 0.5);
        ctx.lineTo(projX(c + 1, y0), y0 - 0.5);
        ctx.lineTo(projX(c + 1, y1), y1 + 0.5);
        ctx.lineTo(projX(c, y1), y1 + 0.5);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // 5. Iron Trap Cage with Optional Yellow Mini Escape Door (r2_06 & r2_07!)
  function ironCage(ctx, opts = {}) {
    const cx = opts.x ?? 520, cy = opts.y ?? 860, sc = opts.scale ?? 1.0;
    const escapeDoor = !!opts.escapeDoor;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    // Floor shadow
    ctx.fillStyle = 'rgba(20, 14, 10, 0.25)';
    ell(ctx, 0, 4, 118, 16); ctx.fill();
    // Cage arch & bars
    ctx.strokeStyle = '#3E3A38';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-104, 0);
    ctx.lineTo(-104, -124);
    ctx.quadraticCurveTo(0, -172, 104, -124);
    ctx.lineTo(104, 0);
    ctx.stroke();
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(-108, -64); ctx.lineTo(108, -64); ctx.stroke();
    for (let bx = -80; bx <= 80; bx += 26.5) {
      const topY = -124 - Math.cos((bx / 104) * Math.PI * 0.5) * 24;
      ctx.beginPath(); ctx.moveTo(bx, topY); ctx.lineTo(bx, 0); ctx.stroke();
    }
    // Bright yellow mini escape door built into right side!
    if (escapeDoor) {
      ctx.strokeStyle = '#F5CE28';
      ctx.lineWidth = 5.5;
      rr(ctx, 36, -54, 42, 54, 4);
      ctx.stroke();
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(50, -54); ctx.lineTo(50, 0);
      ctx.moveTo(64, -54); ctx.lineTo(64, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 6. Bandage Roll & Red-Cross Medicine Bottle Props (r2_05_night_medicine.png!)
  function medicineProps(ctx, x, y, sc = 1.0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    // White bandage roll on left
    softCutout(ctx, (c) => ell(c, -72, 0, 26, 26), '#FAF8F4', { shadow: true, outlineW: 1.8 });
    ctx.fillStyle = '#E04436';
    ctx.fillRect(-78, -18, 12, 8);
    // Orange medicine bottle with white label & red cross on right
    softCutout(ctx, (c) => rr(c, 42, -32, 42, 62, 9), '#DE7A32', { shadow: true, outlineW: 1.8 });
    softCutout(ctx, (c) => rr(c, 49, -46, 28, 16, 4), '#FAF7F0', { outlineW: 1.5 });
    ctx.fillStyle = '#FAF8F4';
    ctx.fillRect(46, -12, 34, 28);
    ctx.fillStyle = '#DC2A22';
    ctx.fillRect(60, -6, 6, 16);
    ctx.fillRect(55, -1, 16, 6);
    ctx.restore();
  }


  // ============================================================================
  // V11 HAND-CUT WATERCOLOR PAPER-CRAFT MASTERPIECE ENGINE (@iamnamang Grade!)
  // Every hero part looks like hand-painted watercolor cardboard cut with
  // scissors: crisp off-white paper rim + directional gouache wash + warm
  // sepia ink outline + stitched leather seams + 2-segment jointed arms +
  // sculpted 5-finger hands + 3D nose/eyes/teeth + rich living worlds + VFX!
  // ============================================================================

  // 1. Hand-Cut Watercolor Paper Piece (THE signature @iamnamang puppet craft shader!)
  function craftPaperPiece(ctx, pathFn, opts = {}) {
    const fill = opts.fill || "#E8B68A";
    const rimW = opts.rimWidth ?? 3.0;
    const rimColor = opts.rimColor || "rgba(250, 244, 232, 0.90)";
    const outlineW = opts.outlineW ?? 2.0;
    const outlineColor = opts.outlineColor || "#5B3A22";
    const shadow = opts.shadow !== false;
    const gx0 = opts.gx0 ?? -80, gy0 = opts.gy0 ?? -90, gx1 = opts.gx1 ?? 80, gy1 = opts.gy1 ?? 90;

    ctx.save();
    // Pass 1: Soft lifted cardboard drop shadow + off-white hand-cut paper edge rim
    if (shadow || rimW > 0) {
      ctx.save();
      if (shadow) {
        ctx.shadowColor = opts.shadowColor || "rgba(22, 14, 8, 0.34)";
        ctx.shadowBlur = opts.shadowBlur ?? 9;
        ctx.shadowOffsetX = opts.shadowX ?? 2;
        ctx.shadowOffsetY = opts.shadowY ?? 4;
      }
      ctx.beginPath();
      pathFn(ctx);
      if (rimW > 0) {
        ctx.strokeStyle = rimColor;
        ctx.lineWidth = rimW * 2;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.stroke();
      }
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.restore();
    }

    // Pass 2: Directional watercolor gouache wash + warm pigment pooling edge inside clip
    ctx.save();
    ctx.beginPath();
    pathFn(ctx);
    ctx.clip();
    const grad = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
    grad.addColorStop(0, opts.lightFill || adjustHex(fill, opts.lightBoost ?? 18));
    grad.addColorStop(0.55, fill);
    grad.addColorStop(1, opts.darkFill || adjustHex(fill, opts.darkDrop ?? -24));
    ctx.fillStyle = grad;
    ctx.fill();

    // Soft inner watercolor edge pooling (darker pigment settles along borders!)
    ctx.beginPath();
    pathFn(ctx);
    ctx.strokeStyle = opts.poolColor || "rgba(92, 46, 20, 0.16)";
    ctx.lineWidth = opts.poolW ?? 8;
    ctx.stroke();

    // Optional stitched leather/fabric dashed seam inset
    if (opts.stitch) {
      ctx.beginPath();
      pathFn(ctx);
      ctx.setLineDash(opts.stitchDash || [7, 6]);
      ctx.strokeStyle = opts.stitchColor || "rgba(252, 238, 208, 0.72)";
      ctx.lineWidth = opts.stitchW ?? 2.2;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();

    // Pass 3: Fine warm sepia hand-inked outline inside the white paper edge
    if (outlineW > 0) {
      ctx.beginPath();
      pathFn(ctx);
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = outlineW;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();
    }
    ctx.restore();
  }

  // Helper: tapered paper-cutout capsule polygon between two points
  function traceTaperedSegment(c, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const ux = dx / len, uy = dy / len;
    c.moveTo(x0 + nx * r0, y0 + ny * r0);
    c.quadraticCurveTo((x0 + x1) * 0.5 + nx * (r0 + r1) * 0.54, (y0 + y1) * 0.5 + ny * (r0 + r1) * 0.54, x1 + nx * r1, y1 + ny * r1);
    c.quadraticCurveTo(x1 + ux * r1 * 0.65, y1 + uy * r1 * 0.65, x1 - nx * r1, y1 - ny * r1);
    c.quadraticCurveTo((x0 + x1) * 0.5 - nx * (r0 + r1) * 0.54, (y0 + y1) * 0.5 - ny * (r0 + r1) * 0.54, x0 - nx * r0, y0 - ny * r0);
    c.quadraticCurveTo(x0 - ux * r0 * 0.55, y0 - uy * r0 * 0.55, x0 + nx * r0, y0 + ny * r0);
    c.closePath();
  }

  // 2. Articulated 2-Segment Paper-Cutout Limb (Upper arm + Elbow overlap + Forearm + Optional Bracer!)
  function craftJointedLimb(ctx, x0, y0, mx, my, x1, y1, opts = {}) {
    const skin = opts.skin || "#F2C69C";
    const sleeve = opts.sleeve || null;
    const rShoulder = opts.rShoulder ?? 24;
    const rElbow = opts.rElbow ?? 20;
    const rWrist = opts.rWrist ?? 17;

    // Upper segment (shoulder -> elbow)
    craftPaperPiece(ctx, (c) => traceTaperedSegment(c, x0, y0, mx, my, rShoulder, rElbow), {
      fill: sleeve || skin,
      rimWidth: opts.rimWidth ?? 2.6,
      outlineW: opts.outlineW ?? 1.9,
      gx0: x0 - 20, gy0: y0 - 20, gx1: mx + 20, gy1: my + 20,
    });

    // Forearm segment (elbow -> wrist) overlapping cleanly with joint shadow!
    craftPaperPiece(ctx, (c) => traceTaperedSegment(c, mx, my, x1, y1, rElbow * 0.96, rWrist), {
      fill: skin,
      rimWidth: opts.rimWidth ?? 2.6,
      outlineW: opts.outlineW ?? 1.9,
      shadowBlur: 7,
      gx0: mx - 20, gy0: my - 20, gx1: x1 + 20, gy1: y1 + 20,
    });

    // Optional leather bracer / studded wristband (Barbarian, Builder, Warrior!)
    if (opts.bracer) {
      const t0 = 0.54, t1 = 0.88;
      const bx0 = mx + (x1 - mx) * t0, by0 = my + (y1 - my) * t0;
      const bx1 = mx + (x1 - mx) * t1, by1 = my + (y1 - my) * t1;
      craftPaperPiece(ctx, (c) => traceTaperedSegment(c, bx0, by0, bx1, by1, rWrist * 1.15, rWrist * 1.08), {
        fill: opts.bracerColor || "#6E4226",
        rimWidth: 1.4,
        outlineW: 1.6,
      });
      if (opts.bracerStuds) {
        ctx.fillStyle = "#E6CE9C";
        const cx = (bx0 + bx1) * 0.5, cy = (by0 + by1) * 0.5;
        ctx.beginPath(); ctx.arc(cx, cy, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // 3. Sculpted 5-Fingered Paper-Craft Hand ("open" | "wave" | "fist" | "grip" | "clasp")
  function craftHand(ctx, x, y, opts = {}) {
    const skin = opts.skin || "#F2C69C";
    const sc = opts.scale ?? 1.0;
    const side = opts.side ?? 1;
    const pose = opts.pose || "open";
    const angle = opts.angle ?? 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(side * sc, sc);

    if (pose === "fist" || pose === "grip") {
      craftPaperPiece(ctx, (c) => rr(c, -22, -18, 44, 38, 14), { fill: skin, rimWidth: 2.4, outlineW: 1.9 });
      // 4 sculpted curled knuckle bumps
      for (let i = 0; i < 4; i++) {
        craftPaperPiece(ctx, (c) => ell(c, -13 + i * 9, 14, 6.2, 8.2), {
          fill: adjustHex(skin, -4), rimWidth: 1.0, outlineW: 1.4, shadow: false,
        });
      }
      // Overlying thumb
      craftPaperPiece(ctx, (c) => ell(c, -15, -4, 12, 8, -0.35), {
        fill: adjustHex(skin, 6), rimWidth: 1.0, outlineW: 1.5, shadow: false,
      });
    } else if (pose === "clasp") {
      // Interlaced sad/waiting hands resting together in lap (r3_08_waiting.png!)
      craftPaperPiece(ctx, (c) => ell(c, 0, 0, 32, 22), { fill: skin, rimWidth: 2.5, outlineW: 1.8 });
      for (let i = -2; i <= 2; i++) {
        craftPaperPiece(ctx, (c) => ell(c, i * 10, 9 + Math.abs(i) * 1.5, 7, 10, i * 0.12), {
          fill: adjustHex(skin, i % 2 === 0 ? 4 : -6), rimWidth: 0.8, outlineW: 1.4, shadow: false,
        });
      }
    } else {
      // Open / Waving sculpted 5-finger palm!
      const spread = pose === "wave" ? 1.18 : 0.92;
      // 4 distinct fingers fanning out
      const fSpecs = [[-16, -24, -0.38, 17], [-6, -28, -0.14, 21], [5, -28, 0.12, 20], [15, -22, 0.36, 16]];
      for (const [fx, fy, fa, fl] of fSpecs) {
        ctx.save();
        ctx.translate(fx * spread, fy * 0.55);
        ctx.rotate(fa * spread);
        craftPaperPiece(ctx, (c) => rr(c, -5.5, -fl, 11, fl + 6, 5.5), {
          fill: skin, rimWidth: 1.5, outlineW: 1.5, shadow: false,
        });
        ctx.restore();
      }
      // Thumb
      ctx.save();
      ctx.translate(-22, -2);
      ctx.rotate(-0.78);
      craftPaperPiece(ctx, (c) => rr(c, -5.5, -16, 11, 20, 5.5), {
        fill: skin, rimWidth: 1.5, outlineW: 1.5, shadow: false,
      });
      ctx.restore();
      // Palm
      craftPaperPiece(ctx, (c) => ell(c, 0, 0, 21, 18), {
        fill: skin, rimWidth: 2.2, outlineW: 1.8, shadow: true, shadowBlur: 6,
      });
    }
    ctx.restore();
  }

  // 4. High-Craft Expressive Storybook Face (3D nose, iris+eyelids+lashes, textured brows, toothy grin/tender smile!)
  function craftFace(ctx, opts = {}, t = 0) {
    const cx = opts.x ?? 0, cy = opts.y ?? 0;
    const eyeY = cy - 16, eyeSep = opts.eyeSep ?? 30;
    const eyeStyle = opts.eyeStyle || "bright"; // happyClosed | bright | tired | sad | fierce | closed
    const mouthStyle = opts.mouthStyle || "toothGrin"; // toothGrin | tenderSmile | sadFrown | tiredFlat | openCheer | shout | smirk
    const browColor = opts.browColor || "#D67E32";
    const irisColor = opts.irisColor || "#4E92DA";
    const skin = opts.skin || "#F7CFA8";
    const blink = !!opts.blink;
    const lookX = opts.lookX ?? 0, lookY = opts.lookY ?? 0;

    ctx.save();
    // 1) EYES
    for (const s of [-1, 1]) {
      const ex = cx + s * eyeSep;
      if (blink || eyeStyle === "closed" || eyeStyle === "happyClosed") {
        ctx.strokeStyle = "#4A2E1B";
        ctx.lineWidth = 3.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        if (eyeStyle === "happyClosed") {
          ctx.arc(ex, eyeY + 6, 16, Math.PI * 1.12, Math.PI * 1.88);
        } else {
          ctx.moveTo(ex - 16, eyeY + 2);
          ctx.quadraticCurveTo(ex, eyeY + 8, ex + 16, eyeY + 2);
        }
        ctx.stroke();
      } else {
        const erx = opts.eyeRx ?? 16, ery = opts.eyeRy ?? 17;
        // White sclera with delicate sepia rim
        ctx.fillStyle = "#FCFBF7";
        ctx.strokeStyle = "#4E3220";
        ctx.lineWidth = 2.0;
        ell(ctx, ex, eyeY, erx, ery); ctx.fill(); ctx.stroke();

        // Colored iris + crisp pupil + glossy white specular dot!
        ctx.save();
        ell(ctx, ex, eyeY, erx - 1, ery - 1); ctx.clip();
        const px = ex + lookX * 5, py = eyeY + lookY * 4;
        ctx.fillStyle = irisColor;
        ctx.beginPath(); ctx.arc(px, py, erx * 0.56, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#181412";
        ctx.beginPath(); ctx.arc(px, py, erx * 0.30, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.arc(px - 3.5, py - 4, 3.4, 0, Math.PI * 2); ctx.fill();

        // Expressive drooping eyelids (tired / sad / fierce!)
        if (eyeStyle === "tired" || eyeStyle === "sad" || eyeStyle === "fierce") {
          const drop = eyeStyle === "tired" ? 0.52 : eyeStyle === "sad" ? 0.44 : 0.36;
          const tilt = eyeStyle === "sad" ? s * 6 : eyeStyle === "fierce" ? s * -8 : s * 3;
          ctx.fillStyle = adjustHex(skin, -10);
          ctx.beginPath();
          ctx.moveTo(ex - erx - 4, eyeY - ery - 4);
          ctx.lineTo(ex + erx + 4, eyeY - ery - 4);
          ctx.lineTo(ex + erx + 4, eyeY - ery + ery * 2 * drop + tilt);
          ctx.lineTo(ex - erx - 4, eyeY - ery + ery * 2 * drop - tilt);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#4E3220"; ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(ex - erx - 2, eyeY - ery + ery * 2 * drop - tilt);
          ctx.lineTo(ex + erx + 2, eyeY - ery + ery * 2 * drop + tilt);
          ctx.stroke();
        }
        ctx.restore();

        // Subtle lower-lid tired pouch line for emotional beats
        if (eyeStyle === "tired" || eyeStyle === "sad") {
          ctx.strokeStyle = "rgba(120, 74, 48, 0.42)";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(ex, eyeY + 5, erx * 0.85, 0.25, Math.PI - 0.25);
          ctx.stroke();
        }
      }
    }

    // 2) SCULPTED THICK TEXTURED EYEBROWS
    const browAng = eyeStyle === "sad" ? 0.22 : eyeStyle === "fierce" ? -0.26 : eyeStyle === "tired" ? 0.12 : -0.04;
    const browY = eyeY - (eyeStyle === "sad" ? 26 : 24);
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(cx + s * (eyeSep + 2), browY);
      ctx.rotate(s * browAng);
      craftPaperPiece(ctx, (c) => rr(c, -22, -7, 44, 13, 5), {
        fill: browColor, rimWidth: 1.0, outlineW: 1.5, shadow: false,
      });
      ctx.restore();
    }

    // 3) 3D SHADED BULBOUS NOSE WITH SPECULAR HIGHLIGHT (Signature @iamnamang warmth!)
    const nw = opts.noseW ?? 20, nh = opts.noseH ?? 17;
    craftPaperPiece(ctx, (c) => {
      c.moveTo(cx - nw * 0.72, cy + 10);
      c.bezierCurveTo(cx - nw, cy - nh * 0.85, cx + nw, cy - nh * 0.85, cx + nw * 0.72, cy + 10);
      c.quadraticCurveTo(cx, cy + nh * 0.95, cx - nw * 0.72, cy + 10);
      c.closePath();
    }, {
      fill: opts.noseColor || adjustHex(skin, -12),
      lightFill: adjustHex(skin, 18),
      darkFill: adjustHex(skin, -32),
      rimWidth: 1.2,
      outlineW: 1.8,
      shadowBlur: 5,
      gx0: cx - nw, gy0: cy - nh, gx1: cx + nw, gy1: cy + nh,
    });
    // Glossy nose tip highlight
    ctx.fillStyle = "rgba(255, 252, 244, 0.56)";
    ell(ctx, cx - nw * 0.22, cy - nh * 0.15, nw * 0.32, nh * 0.24, -0.3);
    ctx.fill();

    // 4) EXPRESSIVE MOUTHS (Including iconic Builder toothy grin with vertical tooth lines!)
    const my = cy + (opts.mouthOffsetY ?? 42);
    const mw = opts.mouthW ?? 62;
    if (mouthStyle === "toothGrin") {
      // Huge bright white D-shaped grin with individual tooth divider lines!
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - mw, my - 10);
      ctx.quadraticCurveTo(cx, my - 4, cx + mw, my - 10);
      ctx.bezierCurveTo(cx + mw * 0.92, my + 32, cx - mw * 0.92, my + 32, cx - mw, my - 10);
      ctx.closePath();
      ctx.fillStyle = "#FCFBF7";
      ctx.fill();
      ctx.save();
      ctx.clip();
      // Subtle lower-lip tooth shade + crisp vertical teeth seams
      ctx.strokeStyle = "rgba(92, 62, 42, 0.55)";
      ctx.lineWidth = 1.6;
      for (let tx = -mw + 16; tx < mw; tx += 15.5) {
        ctx.beginPath(); ctx.moveTo(cx + tx, my - 12); ctx.lineTo(cx + tx * 0.92, my + 32); ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - mw, my + 12); ctx.quadraticCurveTo(cx, my + 17, cx + mw, my + 12); ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = "#4A2C1A";
      ctx.lineWidth = 2.6;
      ctx.stroke();
      // Cheek smile dimple lines
      ctx.lineWidth = 2.0;
      ctx.strokeStyle = "rgba(110, 62, 34, 0.55)";
      ctx.beginPath();
      ctx.arc(cx - mw - 4, my - 6, 10, -0.5, 1.1); ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + mw + 4, my - 6, 10, Math.PI - 1.1, Math.PI + 0.5); ctx.stroke();
      ctx.restore();
    } else if (mouthStyle === "openCheer" || mouthStyle === "shout") {
      const flap = mouthStyle === "shout" ? Math.sin(t * 18) * 4 : 0;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, my + 4, mw * 0.44, 18 + flap, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#6C1E22"; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = "#E87A84"; ell(ctx, cx, my + 18, mw * 0.34, 11); ctx.fill();
      ctx.fillStyle = "#FCFBF7"; ctx.fillRect(cx - mw * 0.36, my - 16, mw * 0.72, 9);
      ctx.restore();
      ctx.strokeStyle = "#4A2C1A"; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.restore();
    } else if (mouthStyle === "sadFrown") {
      ctx.strokeStyle = "#4E301E"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - mw * 0.48, my + 6);
      ctx.quadraticCurveTo(cx, my - 9, cx + mw * 0.48, my + 6);
      ctx.stroke();
    } else if (mouthStyle === "tiredFlat") {
      ctx.strokeStyle = "#4E301E"; ctx.lineWidth = 3.2; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - mw * 0.45, my);
      ctx.quadraticCurveTo(cx, my + 2, cx + mw * 0.45, my - 1);
      ctx.stroke();
    } else {
      // tenderSmile / smirk (warm emotional closed-lip smile like r3_08_waiting.png!)
      ctx.strokeStyle = "#4E301E"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - mw * 0.52, my - 2);
      ctx.quadraticCurveTo(cx, my + 11, cx + mw * 0.52, my - 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 5. Animated Storytelling Particles & World Badges ("gems" | "sweatDrops" | "smokePlumes" | "fireEmbers" | "dustMotes" | "cobweb" | "timerTag" | "resourceBubble" | "shockwaveRing")
  function craftParticles(ctx, kind, t = 0, opts = {}) {
    ctx.save();
    if (kind === "sweatDrops") {
      const drops = opts.drops || [[opts.x ?? 460, opts.y ?? 420, 0], [(opts.x ?? 460) + 34, (opts.y ?? 420) + 46, 0.45]];
      for (const [dx, dy, ph] of drops) {
        const cyc = (t * 0.9 + ph) % 1;
        const yy = dy + cyc * 34;
        const alpha = cyc < 0.8 ? 0.95 : (1 - cyc) / 0.2;
        ctx.save();
        ctx.globalAlpha = alpha;
        craftPaperPiece(ctx, (c) => {
          c.moveTo(dx, yy - 16);
          c.bezierCurveTo(dx + 14, yy + 2, dx + 12, yy + 16, dx, yy + 16);
          c.bezierCurveTo(dx - 12, yy + 16, dx - 14, yy + 2, dx, yy - 16);
          c.closePath();
        }, { fill: "#EAF4FC", lightFill: "#FFFFFF", darkFill: "#BFD6E8", rimWidth: 1.5, outlineW: 1.5, shadowBlur: 4 });
        ctx.restore();
      }
    } else if (kind === "gems") {
      const count = opts.count ?? 6;
      const rng = mulberry32(opts.seed ?? 77);
      for (let i = 0; i < count; i++) {
        const bx = (opts.x ?? 460) + (rng() - 0.5) * (opts.spread ?? 220);
        const speed = 180 + rng() * 110;
        const y = ((t * speed + i * 190) % 720) - 40;
        const rot = Math.sin(t * 3 + i) * 0.35;
        ctx.save();
        ctx.translate(bx, y);
        ctx.rotate(rot);
        craftPaperPiece(ctx, (c) => {
          c.moveTo(0, -18); c.lineTo(14, -6); c.lineTo(14, 8); c.lineTo(0, 18); c.lineTo(-14, 8); c.lineTo(-14, -6); c.closePath();
        }, { fill: "#36D868", lightFill: "#8CFFA8", darkFill: "#168E3C", rimWidth: 1.8, outlineW: 1.5 });
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.beginPath(); ctx.moveTo(-4, -10); ctx.lineTo(5, -4); ctx.lineTo(-3, 2); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    } else if (kind === "shockwaveRing") {
      const cx = opts.x ?? 490, cy = opts.y ?? 580;
      const p = (t * 0.9) % 1;
      ctx.strokeStyle = `rgba(255, 250, 210, ${((1 - p) * 0.82).toFixed(3)})`;
      ctx.lineWidth = 6 * (1 - p) + 2;
      ctx.beginPath(); ctx.ellipse(cx, cy, 35 + p * 145, 16 + p * 62, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (kind === "smokePlumes") {
      const xs = opts.xs || [130, 270, 445, 595];
      for (let i = 0; i < xs.length; i++) {
        const bx = xs[i];
        for (let k = 0; k < 5; k++) {
          const cyc = (t * 0.28 + k * 0.2 + i * 0.13) % 1;
          const py = 540 - cyc * 460;
          const px = bx + Math.sin(cyc * 5 + i) * 28;
          const r = 34 + cyc * 42;
          ctx.fillStyle = `rgba(96, 92, 86, ${(0.32 * (1 - cyc * 0.65)).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (kind === "fireEmbers") {
      const cx = opts.x ?? 360, cy = opts.y ?? 680;
      for (let i = 0; i < 12; i++) {
        const cyc = (t * 0.65 + i * 0.083) % 1;
        const px = cx + Math.sin(t * 2.5 + i * 1.9) * (24 + cyc * 48);
        const py = cy - cyc * 140;
        ctx.fillStyle = `rgba(255, ${185 + (i % 3) * 25}, 64, ${(1 - cyc).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(px, py, 3.2 * (1 - cyc * 0.5), 0, Math.PI * 2); ctx.fill();
      }
    } else if (kind === "dustMotes") {
      const rng = mulberry32(opts.seed ?? 303);
      for (let i = 0; i < 22; i++) {
        const bx = rng() * W, by = rng() * H;
        const px = (bx + Math.sin(t * 0.6 + i) * 28 + W) % W;
        const py = (by - t * (14 + (i % 4) * 6) + H * 10) % H;
        const a = 0.25 + 0.35 * Math.sin(t * 2 + i);
        ctx.fillStyle = `rgba(255, 246, 214, ${Math.max(0.05, a).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(px, py, 2.2 + (i % 3) * 1.5, 0, Math.PI * 2); ctx.fill();
      }
    } else if (kind === "cobweb") {
      const cx = opts.x ?? 120, cy = opts.y ?? 580, r = opts.r ?? 56;
      ctx.strokeStyle = "rgba(246, 242, 232, 0.56)";
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        const a = (i / 5) * Math.PI * 0.72 - 0.1;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.stroke();
      }
      for (const rr0 of [r * 0.35, r * 0.65, r * 0.92]) {
        ctx.beginPath(); ctx.arc(cx, cy, rr0, -0.1, Math.PI * 0.72 - 0.1); ctx.stroke();
      }
    } else if (kind === "timerTag") {
      const cx = opts.x ?? 570, cy = opts.y ?? 560, label = opts.label || "3d 00h";
      const bob = Math.sin(t * 3.2) * 3;
      ctx.save();
      ctx.translate(cx, cy + bob);
      craftPaperPiece(ctx, (c) => rr(c, -62, -22, 124, 44, 7), {
        fill: "#62503D", lightFill: "#78634C", darkFill: "#4A3B2C", rimWidth: 2.0, outlineW: 1.8,
      });
      ctx.fillStyle = "#FCF8EE";
      ctx.font = `bold 24px "Anton", sans-serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(label, 0, 2);
      ctx.restore();
    } else if (kind === "resourceBubble") {
      const cx = opts.x ?? 380, cy = opts.y ?? 420;
      const bob = Math.sin(t * 3.6 + cx) * 5;
      const isElixir = (opts.type || "elixir") === "elixir";
      ctx.save();
      ctx.translate(cx, cy + bob);
      craftPaperPiece(ctx, (c) => {
        rr(c, -26, -28, 52, 48, 12);
      }, { fill: "#F6F2EA", rimWidth: 1.5, outlineW: 1.5, shadowBlur: 6 });
      if (isElixir) {
        ctx.fillStyle = "#C44AE2";
        ctx.beginPath();
        ctx.moveTo(0, -18); ctx.bezierCurveTo(13, -2, 13, 12, 0, 12); ctx.bezierCurveTo(-13, 12, -13, -2, 0, -18);
        ctx.fill();
      } else {
        ctx.fillStyle = "#F2C42E";
        ctx.beginPath(); ctx.arc(0, -4, 12, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // 6. Dreamy Double-Exposure Dissolve & Radial Iris Transitions (00:24 & 00:32!)
  function transitionDissolve(ctx, canvasA, canvasB, p) {
    const e = easeInOutCubic(Math.max(0, Math.min(1, p)));
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(canvasA, 0, 0);
    ctx.save();
    ctx.globalAlpha = e;
    ctx.drawImage(canvasB, 0, 0);
    ctx.restore();
  }

  function transitionIris(ctx, canvasA, canvasB, p, cx = W * 0.5, cy = H * 0.56) {
    const e = easeInOutCubic(Math.max(0, Math.min(1, p)));
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(canvasA, 0, 0);
    const maxR = Math.hypot(W, H) * 0.85;
    const r = e * maxR;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(canvasB, 0, 0);
    ctx.restore();
    // Soft glowing parchment halo around iris edge
    if (e > 0.02 && e < 0.98) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 248, 224, 0.72)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 7. Rich 4-Plane Painted Village Diorama (Clash of Clans meadow, winding path, huts, elixir glow, lantern, cobwebs!)
  function craftVillageDiorama(ctx, opts = {}, t = 0) {
    const night = !!opts.night;
    const abandoned = !!opts.abandoned;
    const scaffold = !!opts.scaffold;

    // Plane 1: Blurred sunlit/moonlit meadow + rounded forest treeline + curved sandy dirt path!
    const bgKey = `village_bg_${night ? "n" : "d"}_${abandoned ? "a" : "l"}`;
    drawDOFLayer(ctx, bgKey, 3.2, (b) => {
      // Sky strip at top
      const sky = b.createLinearGradient(0, 0, 0, 260);
      if (night) { sky.addColorStop(0, "#142238"); sky.addColorStop(1, "#223446"); }
      else { sky.addColorStop(0, "#68B4DC"); sky.addColorStop(1, "#A8D4C2"); }
      b.fillStyle = sky; b.fillRect(0, 0, W, 260);

      // Night moon
      if (night) {
        b.fillStyle = "#F4E4B4";
        b.beginPath(); b.arc(595, 118, 46, 0, Math.PI * 2); b.fill();
      }

      // Lush grassy meadow base
      const gr = b.createLinearGradient(0, 180, 0, H);
      if (night) { gr.addColorStop(0, "#243E1A"); gr.addColorStop(1, "#162A10"); }
      else { gr.addColorStop(0, "#7AB62E"); gr.addColorStop(0.55, "#649E22"); gr.addColorStop(1, "#4C7E18"); }
      b.fillStyle = gr; b.fillRect(0, 180, W, H - 180);

      // Soft fluffy painted clouds in upper sky
      if (!night) {
        b.fillStyle = "rgba(255, 252, 240, 0.72)";
        for (const [cx, cy, rx] of [[118, 52, 68], [385, 38, 86], [620, 62, 62]]) {
          b.beginPath();
          b.arc(cx, cy, rx * 0.45, 0, Math.PI * 2);
          b.arc(cx - rx * 0.4, cy + 8, rx * 0.34, 0, Math.PI * 2);
          b.arc(cx + rx * 0.42, cy + 10, rx * 0.36, 0, Math.PI * 2);
          b.fill();
        }
      }

      // Organic layered forest treeline with varied canopy heights & radii
      const trees = [
        [26, 118, 68, "#468420"], [104, 96, 56, "#5C9E28"], [186, 124, 72, "#3F781B"],
        [278, 104, 58, "#589A26"], [364, 128, 64, "#4A8A22"], [454, 98, 62, "#5E9E2A"],
        [548, 120, 74, "#427C1E"], [642, 102, 58, "#569624"], [712, 122, 66, "#488620"],
      ];
      for (const [tx, ty, tr, col] of trees) {
        b.fillStyle = night ? "#3C2B1C" : "#7A4C24";
        b.fillRect(tx - 9, ty + tr * 0.35, 18, 108);
        b.fillStyle = night ? "#1C3618" : col;
        b.beginPath(); b.arc(tx, ty, tr, 0, Math.PI * 2); b.fill();
        b.fillStyle = night ? "rgba(62,102,52,0.32)" : "rgba(182, 232, 92, 0.28)";
        b.beginPath(); b.arc(tx - tr * 0.22, ty - tr * 0.24, tr * 0.56, 0, Math.PI * 2); b.fill();
      }

      // Curved sandy village dirt road down the center
      b.fillStyle = night ? "#4E4634" : "#9E945C";
      b.beginPath();
      b.moveTo(318, 340);
      b.quadraticCurveTo(372, 680, 412, H);
      b.lineTo(256, H);
      b.quadraticCurveTo(278, 680, 294, 340);
      b.closePath();
      b.fill();

      // Tiny sparkling blue pond with white pebbles on right meadow
      if (!night) {
        b.fillStyle = "#48AEE8";
        b.beginPath(); b.ellipse(578, 705, 58, 22, -0.08, 0, Math.PI * 2); b.fill();
        b.fillStyle = "rgba(255,255,255,0.55)";
        b.beginPath(); b.ellipse(562, 700, 22, 6, 0, 0, Math.PI * 2); b.fill();
      }
    }, 0, 0);

    // Plane 2: Soft-focus (1.4px DOF) Midground Village Buildings so hero Builder pops forward!
    const midKey = `village_mid_${night ? "n" : "d"}_${scaffold ? "s" : "n"}`;
    drawDOFLayer(ctx, midKey, 1.4, (m) => {
      // Left Builder Hut (thatched dark brown roof + warm ochre walls + arched timber door)
      craftPaperPiece(m, (c) => rr(c, 92, 466, 152, 114, 8), {
        fill: night ? "#6E4B28" : "#B87A3C", rimWidth: 1.4, outlineW: 1.4,
      });
      craftPaperPiece(m, (c) => {
        c.moveTo(68, 480); c.quadraticCurveTo(168, 412, 266, 480); c.closePath();
      }, { fill: night ? "#3E2A1A" : "#6A482A", rimWidth: 1.4, outlineW: 1.4 });
      craftPaperPiece(m, (c) => rr(c, 146, 514, 44, 66, 18), {
        fill: night ? "#C88C28" : "#5A381C", rimWidth: 0.8, outlineW: 1.4, shadow: false,
      });
      m.strokeStyle = "#8C5828"; m.lineWidth = 6;
      m.beginPath(); m.moveTo(114, 434); m.lineTo(86, 396); m.stroke();
      craftPaperPiece(m, (c) => rr(c, 98, 424, 38, 22, 4), { fill: "#DDD8CE", rimWidth: 1.0, outlineW: 1.2, shadow: false });

      // Center Elixir Collector crystal tank
      craftPaperPiece(m, (c) => rr(c, 360, 422, 56, 68, 8), {
        fill: "#E266F4", lightFill: "#FFAEFF", darkFill: "#A22EC4", rimWidth: 1.2, outlineW: 1.3,
      });

      // Right Golden Town Hall / Timber House with optional upgrade scaffolding
      craftPaperPiece(m, (c) => rr(c, 464, 432, 188, 146, 8), {
        fill: night ? "#7A522A" : "#C48844", rimWidth: 1.4, outlineW: 1.4,
      });
      craftPaperPiece(m, (c) => {
        c.moveTo(444, 444); c.quadraticCurveTo(558, 356, 672, 444); c.closePath();
      }, { fill: night ? "#8C6222" : "#E8A636", rimWidth: 1.4, outlineW: 1.4 });
      m.fillStyle = night ? "#FFE278" : "#F6D478";
      rr(m, 488, 486, 36, 36, 4); m.fill();
      m.strokeStyle = "#6A421E"; m.lineWidth = 2.2; m.stroke();
      craftPaperPiece(m, (c) => rr(c, 558, 496, 48, 82, 20), {
        fill: "#6C4422", rimWidth: 0.8, outlineW: 1.4, shadow: false,
      });
      if (scaffold) {
        m.strokeStyle = "#C69454"; m.lineWidth = 5;
        for (const sx of [462, 556, 650]) { m.beginPath(); m.moveTo(sx, 368); m.lineTo(sx, 582); m.stroke(); }
        for (const sy of [392, 470, 536]) { m.beginPath(); m.moveTo(454, sy); m.lineTo(660, sy); m.stroke(); }
      }
    }, 0, 0);

    // Live pulsing neon-magenta Elixir glow aura
    ctx.save();
    const glowA = 0.24 + Math.sin(t * 4) * 0.08;
    const eg = ctx.createRadialGradient(388, 456, 8, 388, 456, 74);
    eg.addColorStop(0, `rgba(232, 92, 255, ${(glowA * 1.35).toFixed(3)})`);
    eg.addColorStop(1, "rgba(232, 92, 255, 0)");
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(388, 456, 74, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Floating Elixir & Gold resource icons when village is active
    if (!abandoned && !night) {
      craftParticles(ctx, "resourceBubble", t, { x: 388, y: 368, type: "elixir" });
      craftParticles(ctx, "resourceBubble", t, { x: 204, y: 392, type: "gold" });
    }

    // Glowing wooden lantern post (at night or waiting dusk!)
    if (night || opts.lantern) {
      const lx = 592, ly = 650;
      ctx.strokeStyle = "#7A4C24"; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(lx, ly + 150); ctx.lineTo(lx, ly); ctx.stroke();
      const lg = ctx.createRadialGradient(lx, ly - 18, 6, lx, ly - 18, 128);
      lg.addColorStop(0, "rgba(255, 232, 124, 0.72)");
      lg.addColorStop(0.45, "rgba(255, 198, 76, 0.25)");
      lg.addColorStop(1, "rgba(255, 180, 60, 0)");
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly - 18, 128, 0, Math.PI * 2); ctx.fill();
      craftPaperPiece(ctx, (c) => rr(c, lx - 22, ly - 46, 44, 52, 8), {
        fill: "#FFF096", lightFill: "#FFFFCC", darkFill: "#E8BC44", rimWidth: 1.6, outlineW: 1.6,
      });
    }

    // Cobwebs on abandoned huts!
    if (abandoned) {
      craftParticles(ctx, "cobweb", t, { x: 86, y: 468, r: 64 });
      craftParticles(ctx, "cobweb", t, { x: 454, y: 432, r: 58 });
    }
  }

  // 8. Coastal Dock & Attack Boat Diorama (00:04 farewell scene!)
  function craftDockDiorama(ctx, opts = {}, t = 0) {
    // Sky + soft clouds
    storybookSky(ctx, { mood: "day" }, t);
    // Vivid cerulean ocean with gentle animated ripple lines
    const og = ctx.createLinearGradient(0, 355, 0, H);
    og.addColorStop(0, "#4AA6DA"); og.addColorStop(0.5, "#2C78B6"); og.addColorStop(1, "#1C568C");
    ctx.fillStyle = og; ctx.fillRect(0, 355, W, H - 355);
    ctx.strokeStyle = "rgba(255,255,255,0.32)"; ctx.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      const wy = 410 + i * 92;
      const wx = 340 + Math.sin(t * 1.8 + i) * 32 + (i % 3) * 84;
      ctx.beginPath(); ctx.moveTo(wx - 36, wy); ctx.quadraticCurveTo(wx, wy - 7, wx + 36, wy); ctx.stroke();
    }
    // Curved sandy shore + green grass bluff on left
    ctx.fillStyle = "#E8D2A2";
    ctx.beginPath(); ctx.moveTo(0, 390); ctx.quadraticCurveTo(430, 560, 260, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6AA824";
    ctx.beginPath(); ctx.moveTo(0, 412); ctx.quadraticCurveTo(370, 560, 210, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    // Wooden pier jutting out into the ocean
    craftPaperPiece(ctx, (c) => rr(c, 286, 514, 240, 28, 4), {
      fill: "#9E6A38", rimWidth: 1.5, outlineW: 1.6,
    });
    for (let px = 310; px <= 500; px += 46) {
      ctx.fillStyle = "#6C4420"; ctx.fillRect(px, 538, 12, 58);
    }
  }


  // ============================================================================
  // V12: ORGANIC STORYBOOK ILLUSTRATION & LIVING ANATOMY ENGINE
  // Eliminates boxy/robotic AI drawings forever: gouache chalk textures, soulful
  // lashed storybook eyes, universal quadruped animal rig, organic illustrated
  // human rig with woven plaid textiles, macro hero props & Indian village sets.
  // ============================================================================

  // Cached procedural dappled chalk/gouache brush speckle stamp
  let _chalkCache = null;
  function getChalkTexture() {
    if (_chalkCache) return _chalkCache;
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const g = c.getContext("2d");
    const rng = mulberry32(42911);
    for (let i = 0; i < 1900; i++) {
      const x = rng() * 256, y = rng() * 256;
      const r = 0.8 + rng() * 3.4;
      const light = rng() > 0.48;
      g.fillStyle = light
        ? `rgba(255, 250, 238, ${(0.04 + rng() * 0.09).toFixed(3)})`
        : `rgba(42, 26, 14, ${(0.04 + rng() * 0.09).toFixed(3)})`;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    _chalkCache = c;
    return c;
  }

  // 1. Organic Gouache / Oil-Pastel Paint Fill (ZERO harsh black wireframes or Lego boxes!)
  function storyPaintFill(ctx, pathFn, opts = {}) {
    const fill = opts.fill || "#F6F2E9";
    const light = opts.lightFill || adjustHex(fill, 18);
    const dark = opts.darkFill || adjustHex(fill, -20);
    const chalk = opts.chalk ?? 0.55;
    const outline = opts.outline || null;
    const outlineW = opts.outlineW ?? 1.8;

    ctx.save();
    if (opts.shadow) {
      ctx.shadowColor = opts.shadowColor || "rgba(22, 14, 10, 0.24)";
      ctx.shadowBlur = opts.shadowBlur ?? 10;
      ctx.shadowOffsetX = opts.shadowX ?? 0;
      ctx.shadowOffsetY = opts.shadowY ?? 5;
    }
    ctx.beginPath();
    pathFn(ctx);
    const gx0 = opts.gx0 ?? -80, gy0 = opts.gy0 ?? -90, gx1 = opts.gx1 ?? 80, gy1 = opts.gy1 ?? 95;
    const gr = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
    gr.addColorStop(0, light);
    gr.addColorStop(0.55, fill);
    gr.addColorStop(1, dark);
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.restore();

    // Clipped inner mottled chalk texture + optional woven fabric pattern
    ctx.save();
    ctx.beginPath();
    pathFn(ctx);
    ctx.clip();

    if (opts.pattern === "plaid" || opts.pattern === "gamcha" || opts.pattern === "lungi") {
      const pBase = opts.patternBase || "#C6382E";
      const pStripe = opts.patternStripe || "#F6EFE6";
      const step = opts.patternStep || 11;
      const rot = opts.patternRot || 0;
      ctx.save();
      if (rot) ctx.rotate(rot);
      ctx.fillStyle = pBase;
      ctx.fillRect(-300, -300, 600, 600);
      ctx.fillStyle = "rgba(248, 240, 228, 0.55)";
      for (let x = -280; x <= 280; x += step) ctx.fillRect(x, -280, 2.6, 560);
      ctx.fillStyle = pStripe;
      for (let y = -280; y <= 280; y += step) ctx.fillRect(-280, y, 560, 2.4);
      ctx.fillStyle = "rgba(130, 24, 20, 0.24)";
      for (let y = -280 + step * 0.5; y <= 280; y += step) ctx.fillRect(-280, y, 560, 2.0);
      ctx.restore();
    } else if (opts.pattern === "wood") {
      ctx.strokeStyle = "rgba(62, 36, 16, 0.22)";
      ctx.lineWidth = 1.6;
      for (let i = -180; i <= 180; i += 9) {
        ctx.beginPath();
        ctx.moveTo(i, -220);
        ctx.bezierCurveTo(i + 4, -70, i - 4, 70, i + 2, 220);
        ctx.stroke();
      }
    }

    if (chalk > 0) {
      ctx.globalAlpha = chalk;
      const pat = ctx.createPattern(getChalkTexture(), "repeat");
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fillRect(-400, -400, 800, 800);
      }
      ctx.globalAlpha = 1;
    }

    // Soft inner edge warmth/depth
    if (opts.innerShade !== false) {
      ctx.strokeStyle = opts.innerShadeColor || "rgba(58, 36, 20, 0.14)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      pathFn(ctx);
      ctx.stroke();
    }
    ctx.restore();

    if (outline) {
      ctx.save();
      ctx.beginPath();
      pathFn(ctx);
      ctx.strokeStyle = outline;
      ctx.lineWidth = outlineW;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();
    }
  }

  // 2. Soulful Illustrated Storybook Eye (Expressive Pupils, Amber Glow, Twin Catchlights, Lashes!)
  function storySoulEye(ctx, x, y, opts = {}) {
    const r = opts.size ?? 13;
    const s = opts.side ?? 1; // -1 left, +1 right
    const emotion = opts.emotion || "tender";
    const lashes = opts.lashes !== false;
    const lookX = opts.lookX ?? 0;
    const lookY = opts.lookY ?? 0;
    const irisColor = opts.irisColor || "#2B1910";
    const amberGlow = opts.amberGlow || "#8D5A30";
    const blink = opts.blink ?? 0;
    const browColor = opts.browColor || "#583A22";

    ctx.save();
    ctx.translate(x, y);

    const closed = emotion === "sleep" || blink > 0.72;
    if (closed) {
      // Peaceful downward curved sleeping/blinking eye arc
      ctx.strokeStyle = "#2E1C12";
      ctx.lineWidth = Math.max(2.4, r * 0.22);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-r * 0.88, -r * 0.08);
      ctx.quadraticCurveTo(0, r * 0.56, r * 0.88, -r * 0.08);
      ctx.stroke();
      if (lashes) {
        ctx.lineWidth = Math.max(1.8, r * 0.15);
        for (let i = 0; i < 2; i++) {
          const lx = s * (r * (0.56 + i * 0.24));
          ctx.beginPath();
          ctx.moveTo(lx, r * 0.16);
          ctx.lineTo(lx + s * r * 0.28, r * (0.38 - i * 0.14));
          ctx.stroke();
        }
      }
      if (opts.drawBrow !== false) {
        ctx.strokeStyle = browColor;
        ctx.lineWidth = Math.max(2.6, r * 0.24);
        ctx.beginPath();
        ctx.moveTo(-r * 0.75, -r * 0.92);
        ctx.quadraticCurveTo(0, -r * 1.18, r * 0.75, -r * 0.92);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    const rx = r * 0.92;
    const ry = r * (emotion === "gasp" ? 1.12 : emotion === "angry" ? 0.84 : 1.04) * (1 - blink * 0.8);

    // Warm sclera
    ctx.fillStyle = "#FFFDF9";
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(62, 38, 22, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Clipped iris + amber warmth + glossy twin catchlights
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx - 0.8, ry - 0.8, 0, 0, Math.PI * 2);
    ctx.clip();

    const ix = lookX * r * 0.26;
    const iy = lookY * r * 0.22;
    const ir = r * (emotion === "gasp" ? 0.72 : 0.76);

    ctx.fillStyle = irisColor;
    ctx.beginPath();
    ctx.ellipse(ix, iy, ir * 0.92, ir, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lower warm amber iris crescent (gives soul & warmth!)
    ctx.fillStyle = amberGlow;
    ctx.beginPath();
    ctx.ellipse(ix, iy + ir * 0.46, ir * 0.56, ir * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Deep center pupil
    ctx.fillStyle = "#120A07";
    ctx.beginPath();
    ctx.arc(ix, iy, ir * 0.46, 0, Math.PI * 2);
    ctx.fill();

    // Twin crisp white specular catchlights
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(ix - ir * 0.32, iy - ir * 0.34, Math.max(2.2, ir * 0.28), 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ix + ir * 0.28, iy + ir * 0.26, Math.max(1.2, ir * 0.13), 0, Math.PI * 2);
    ctx.fill();

    // Expressive eyelid clipping for angry / fierce / worried
    if (emotion === "angry" || emotion === "fierce") {
      const slope = emotion === "angry" ? 0.48 : 0.32;
      ctx.fillStyle = opts.lidColor || "#EFE6D8";
      ctx.beginPath();
      ctx.moveTo(-rx - 4, -ry - 4);
      ctx.lineTo(rx + 4, -ry - 4);
      ctx.lineTo(rx + 4, -ry + ry * (s > 0 ? 0.28 : 0.28 + slope * 1.4));
      ctx.lineTo(-rx - 4, -ry + ry * (s < 0 ? 0.28 : 0.28 + slope * 1.4));
      ctx.closePath();
      ctx.fill();
    } else if (emotion === "worried" || emotion === "sad") {
      ctx.fillStyle = opts.lidColor || "#EFE6D8";
      ctx.beginPath();
      ctx.moveTo(-rx - 4, -ry - 4);
      ctx.lineTo(rx + 4, -ry - 4);
      ctx.lineTo(rx + 4, -ry + ry * (s > 0 ? 0.54 : 0.14));
      ctx.lineTo(-rx - 4, -ry + ry * (s < 0 ? 0.54 : 0.14));
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Thick dark curved upper lash line
    ctx.strokeStyle = "#22140C";
    ctx.lineWidth = Math.max(2.2, r * 0.22);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 0, rx * 1.01, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    // 3 Dainty curved outer eyelashes (signature storybook warmth!)
    if (lashes) {
      ctx.lineWidth = Math.max(1.8, r * 0.15);
      const baseAng = s > 0 ? -0.42 : Math.PI + 0.42;
      for (let i = 0; i < 3; i++) {
        const a = baseAng + s * (-0.36 + i * 0.34);
        const x0 = Math.cos(a) * rx * 0.96;
        const y0 = Math.sin(a) * ry * 0.96;
        const len = r * (0.48 - i * 0.05);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(x0 + s * len * 0.65, y0 - len * 0.45, x0 + s * len, y0 - len * 0.65 + i * 2.2);
        ctx.stroke();
      }
    }

    // Expressive eyebrows
    if (opts.drawBrow !== false) {
      let bAng = 0;
      let bLift = 0;
      if (emotion === "worried" || emotion === "sad") { bAng = s * 0.28; bLift = -2; }
      else if (emotion === "angry") { bAng = s * -0.40; bLift = 3; }
      else if (emotion === "fierce") { bAng = s * -0.26; bLift = 1; }
      else if (emotion === "gasp") { bAng = s * 0.12; bLift = -4; }
      else if (emotion === "happy" || emotion === "tender") { bAng = s * -0.06; bLift = -1; }

      ctx.save();
      ctx.translate(0, -ry - r * 0.38 + bLift);
      ctx.rotate(bAng);
      ctx.strokeStyle = browColor;
      ctx.lineWidth = opts.browW ?? Math.max(2.8, r * 0.28);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, 1);
      ctx.quadraticCurveTo(0, -r * 0.24, r * 0.72, 1);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  // 3. Universal Organic Quadruped Storybook Animal Rig (Goat, Kid, Dog, Cat, Cow, Deer, Horse, Fox, Lion)
  function storyQuadruped(ctx, opts = {}, t = 0) {
    const sp = opts.species || "goat";
    const isKid = sp === "kid";
    const x = opts.x ?? 360;
    const y = opts.y ?? 760;
    const scale = opts.scale ?? (isKid ? 0.68 : 1.0);
    const dir = opts.dir ?? -1; // -1 = head on left, +1 = head on right
    const pose = opts.pose || "stand"; // stand | walk | run | gallop | chew | sleepCurl | push | nuzzle
    const emotion = opts.emotion || (isKid ? "happy" : "worried");
    const lookX = opts.lookX ?? 0;
    const lookY = opts.lookY ?? 0;

    // Species defaults
    const coat = opts.coat || (sp === "fox" ? "#D8682C" : sp === "deer" ? "#B88450" : sp === "dog" ? "#C89862" : sp === "lion" ? "#D49B44" : "#FAF6EE");
    const farLegCol = opts.farLegColor || adjustHex(coat, -16);
    const hoofColor = opts.hoofColor || (sp === "dog" || sp === "cat" || sp === "fox" || sp === "lion" ? adjustHex(coat, -26) : "#4C3B30");
    const spotColor = opts.spotColor !== undefined ? opts.spotColor : (sp === "goat" ? "#C88A46" : sp === "cow" ? "#3B2D26" : null);
    const headPatch = opts.headPatch !== undefined ? opts.headPatch : (sp === "goat" ? "#C28444" : null);
    const hasHorns = opts.horns !== undefined ? opts.horns : (sp === "goat" || sp === "cow" || sp === "deer");
    const hasBeard = opts.beard !== undefined ? opts.beard : (sp === "goat");
    const hasFluff = opts.fluff !== undefined ? opts.fluff : isKid;
    const hasBell = !!opts.bell;
    const hasCollar = !!opts.collar || hasBell;
    const collarColor = opts.collarColor || "#D6382E";
    const outlineCol = opts.outline || "rgba(96, 72, 54, 0.28)";

    // Organic idle breathing + natural blink
    const breath = Math.sin(t * 2.6 + (opts.seed || 0)) * 2.2;
    const blinkCycle = (t * 0.92 + (opts.seed || 0) * 0.7) % 3.8;
    const blink = (pose === "sleepCurl" || emotion === "sleep") ? 1 : (blinkCycle > 3.62 ? Math.sin(((blinkCycle - 3.62) / 0.18) * Math.PI) : 0);

    // Locomotion kinematics
    const isMoving = pose === "walk" || pose === "run" || pose === "gallop";
    const spd = pose === "walk" ? 6.5 : 13.5;
    const ph = t * spd + (opts.seed || 0);
    const gallopBob = isMoving ? Math.abs(Math.sin(ph)) * (pose === "walk" ? -6 : -14) : 0;
    const gallopPitch = isMoving ? Math.sin(ph) * (pose === "walk" ? 0.04 : 0.11) : 0;

    ctx.save();
    ctx.translate(x, y);

    // Soft elliptical ground contact shadow
    ctx.save();
    ctx.fillStyle = "rgba(24, 18, 16, 0.28)";
    ctx.beginPath();
    ctx.ellipse(0, 6, (pose === "sleepCurl" ? 82 : 112) * scale, 16 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Flip horizontally if facing right (+1); keep head upright & un-mirrored for natural face reading
    ctx.scale(scale, scale);

    // SPECIAL POSE: Curled-up sleeping baby/animal (exact match for r4_04_night_sleep.jpg!)
    if (pose === "sleepCurl") {
      ctx.save();
      ctx.translate(0, -16 + breath * 0.5);
      // Curled rounded body
      storyPaintFill(ctx, (c) => {
        c.ellipse(-28 * -dir, -8, 66, 40, 0, 0, Math.PI * 2);
      }, { fill: coat, lightFill: adjustHex(coat, 10), darkFill: adjustHex(coat, -14), outline: outlineCol, chalk: 0.35 });

      // Tucked folded hind haunch swirl
      ctx.strokeStyle = "rgba(88, 66, 52, 0.35)";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(-46 * -dir, -2, 22, 0.3, Math.PI * 1.45);
      ctx.stroke();

      // Tiny tucked front leg
      storyPaintFill(ctx, (c) => {
        c.ellipse(18 * -dir, 22, 24, 10, 0.08, 0, Math.PI * 2);
      }, { fill: adjustHex(coat, -6), outline: outlineCol, chalk: 0.3 });

      // Peaceful resting head on front paws
      ctx.save();
      ctx.translate(42 * -dir, 6);
      ctx.rotate(dir * -0.14);
      drawAnimalHead(ctx, {
        sp, isKid, coat, headPatch, hasHorns, hasBeard, hasFluff, outlineCol,
        emotion: "sleep", blink: 1, lookX: 0, lookY: 0, dir, t, opts,
      });
      ctx.restore();

      ctx.restore();
      ctx.restore();
      return;
    }

    // Standard standing / walking / galloping / chewing / pushing rig
    ctx.save();
    ctx.translate(0, gallopBob);
    ctx.rotate(gallopPitch * -dir);

    // Helper for 1 tapered articulated leg (hip/shoulder -> hoof/paw)
    const drawLeg = (hx, hy, ang, len, col, isFront) => {
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(ang);
      const topW = isKid ? 12 : 14;
      const botW = isKid ? 7.5 : 8.5;
      storyPaintFill(ctx, (c) => {
        c.moveTo(-topW * 0.5, 0);
        c.quadraticCurveTo(-topW * 0.42, len * 0.52, -botW * 0.5, len - 10);
        c.lineTo(botW * 0.5, len - 10);
        c.quadraticCurveTo(topW * 0.45, len * 0.52, topW * 0.5, 0);
        c.closePath();
      }, { fill: col, lightFill: adjustHex(col, 8), darkFill: adjustHex(col, -12), outline: outlineCol, outlineW: 1.3, chalk: 0.25 });

      // Dark split hoof or paw tip
      ctx.fillStyle = hoofColor;
      ctx.beginPath();
      ctx.moveTo(-botW * 0.62, len - 11);
      ctx.lineTo(botW * 0.62, len - 11);
      ctx.lineTo(botW * 0.85, len + 2);
      ctx.lineTo(-botW * 0.85, len + 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const legLen = isKid ? 66 : 94;
    const bodyY = isKid ? -94 : -130;
    const fX = dir * 56; // front shoulder X
    const bX = -dir * 66; // back hip X

    // Compute leg swing angles
    let flAng = 0.04 * dir, frAng = -0.05 * dir, blAng = -0.04 * dir, brAng = 0.06 * dir;
    if (pose === "walk") {
      flAng = Math.sin(ph) * 0.34;
      frAng = Math.sin(ph + Math.PI) * 0.34;
      blAng = Math.sin(ph + Math.PI * 0.85) * 0.34;
      brAng = Math.sin(ph - Math.PI * 0.15) * 0.34;
    } else if (pose === "run" || pose === "gallop") {
      flAng = Math.sin(ph) * 0.64 + dir * 0.18;
      frAng = Math.sin(ph + 0.55) * 0.58 + dir * 0.14;
      blAng = Math.sin(ph + Math.PI) * 0.68 - dir * 0.18;
      brAng = Math.sin(ph + Math.PI + 0.55) * 0.62 - dir * 0.14;
    } else if (pose === "push") {
      flAng = dir * 0.28; frAng = dir * 0.12; blAng = -dir * 0.24; brAng = -dir * 0.14;
    }

    // 1) Far legs (behind torso, subtly shaded for 3D depth)
    drawLeg(bX + dir * 14, bodyY + 34, brAng, legLen, farLegCol, false);
    drawLeg(fX - dir * 16, bodyY + 34, frAng, legLen, farLegCol, true);

    // 2) Upturned fluffy tail
    ctx.save();
    ctx.translate(-dir * 92, bodyY - 8 + breath * 0.3);
    const tailWag = Math.sin(t * (isMoving ? 14 : 4.2) + (opts.seed || 0)) * (isMoving ? 0.28 : 0.12);
    ctx.rotate(tailWag);
    storyPaintFill(ctx, (c) => {
      if (sp === "dog" || sp === "fox" || sp === "cat") {
        c.moveTo(0, 6);
        c.bezierCurveTo(-dir * 34, -22, -dir * 48, -48, -dir * 26, -54);
        c.bezierCurveTo(-dir * 16, -34, -dir * 12, -14, 0, -4);
      } else {
        // Cute short upturned goat/kid/deer tail
        c.moveTo(0, 8);
        c.quadraticCurveTo(-dir * 32, -8, -dir * 34, -36);
        c.quadraticCurveTo(-dir * 12, -26, 2, -4);
      }
      c.closePath();
    }, { fill: coat, outline: outlineCol, outlineW: 1.4, chalk: 0.25 });
    ctx.restore();

    // 3) Smooth Continuous Organic S-Curve Torso + Neck Base
    storyPaintFill(ctx, (c) => {
      const ty = bodyY + breath * 0.45;
      // Back & rump curve
      c.moveTo(dir * 72, ty - 26); // base of neck
      c.bezierCurveTo(dir * 22, ty - 22, -dir * 32, ty - 34, -dir * 76, ty - 26);
      c.bezierCurveTo(-dir * 108, ty - 16, -dir * 108, ty + 32, -dir * 76, ty + 42);
      // Soft belly curve
      c.bezierCurveTo(-dir * 22, ty + 52, dir * 32, ty + 48, dir * 70, ty + 38);
      // Rounded chest curving smoothly into neck
      c.bezierCurveTo(dir * 98, ty + 28, dir * 96, ty - 12, dir * 72, ty - 26);
      c.closePath();
    }, {
      fill: coat, lightFill: adjustHex(coat, 8), darkFill: adjustHex(coat, -10),
      outline: outlineCol, outlineW: 1.5, chalk: 0.28, shadow: true, shadowBlur: 12,
    });

    // Optional organic rump coat patch (iconic golden-brown patch on Mother Goat!)
    if (spotColor) {
      storyPaintFill(ctx, (c) => {
        c.ellipse(-dir * 52, bodyY - 2 + breath * 0.4, 34, 21, -dir * 0.14, 0, Math.PI * 2);
      }, { fill: spotColor, lightFill: adjustHex(spotColor, 14), darkFill: adjustHex(spotColor, -14), chalk: 0.42, innerShade: false });
    }

    // 4) Near legs (emerging seamlessly from front shoulder & hip with blended coat joint)
    drawLeg(bX - dir * 8, bodyY + 30, blAng, legLen + 4, coat, false);
    drawLeg(fX + dir * 2, bodyY + 30, flAng, legLen + 4, coat, true);
    ctx.fillStyle = coat;
    ctx.beginPath(); ctx.ellipse(bX - dir * 8, bodyY + 30, 15, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(fX + dir * 2, bodyY + 30, 15, 11, 0, 0, Math.PI * 2); ctx.fill();

    // 5) Optional Neck Collar & Swinging Golden Bell!
    const headBaseX = dir * (isKid ? 66 : 74);
    const headBaseY = bodyY - (isKid ? 24 : 38) + breath * 0.6 + (pose === "chew" ? 42 : pose === "push" ? 10 : 0);

    if (hasCollar) {
      ctx.save();
      ctx.translate(headBaseX - dir * 8, headBaseY + (isKid ? 28 : 42));
      ctx.strokeStyle = collarColor;
      ctx.lineWidth = isKid ? 5.5 : 6.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, -14, isKid ? 22 : 27, 0.25, Math.PI - 0.25);
      ctx.stroke();

      if (hasBell) {
        const bellSwing = Math.sin(t * (isMoving ? 18 : 5.5)) * (isMoving ? 0.48 : 0.16);
        ctx.save();
        ctx.translate(dir * 6, 12);
        ctx.rotate(bellSwing);
        // Tiny shiny golden bell
        ctx.fillStyle = "#F4C224";
        ctx.strokeStyle = "#8C5A12";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-10, 12);
        ctx.quadraticCurveTo(-9, -4, 0, -6);
        ctx.quadraticCurveTo(9, -4, 10, 12);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#B87A14";
        ctx.beginPath(); ctx.arc(0, 13, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Subtle animated sound waves when running!
        if (isMoving || opts.bellRing) {
          const waveP = (t * 3.5) % 1;
          ctx.strokeStyle = `rgba(248, 220, 96, ${(0.95 - waveP * 0.7).toFixed(2)})`;
          ctx.lineWidth = 3.2;
          ctx.lineCap = "round";
          for (const rad of [22 + waveP * 14, 34 + waveP * 14]) {
            ctx.beginPath();
            ctx.arc(dir * 6, 16, rad, -0.55, 0.55);
            ctx.stroke();
          }
        }
      }
      ctx.restore();
    }

    // 6) Expressive Independent Head (tilts, nods, chews, gazes at viewer!)
    ctx.save();
    ctx.translate(headBaseX, headBaseY);
    let headTilt = Math.sin(t * 1.9 + (opts.seed || 0)) * 0.04;
    if (pose === "chew") headTilt = dir * -0.22 + Math.sin(t * 12) * 0.09;
    else if (pose === "push") headTilt = dir * -0.18;
    else if (pose === "nuzzle") headTilt = dir * 0.12;
    else if (emotion === "worried" || emotion === "sad") headTilt += dir * -0.06;
    ctx.rotate(headTilt);

    drawAnimalHead(ctx, {
      sp, isKid, coat, headPatch, hasHorns, hasBeard, hasFluff, outlineCol,
      emotion, blink, lookX, lookY, dir, t, opts,
    });
    ctx.restore();

    ctx.restore();
    ctx.restore();
  }

  // Internal helper: Organic Sculpted Animal Head with Soulful Eyes, Ears, Horns, Beard, Snout
  function drawAnimalHead(ctx, p) {
    const { sp, isKid, coat, headPatch, hasHorns, hasBeard, hasFluff, outlineCol, emotion, blink, lookX, lookY, dir, t, opts } = p;
    const hw = isKid ? 38 : 42;
    const hh = isKid ? 38 : 54;

    // Floppy or pointed ears BEHIND head
    const earTwitch = Math.sin(t * 3.1 + (opts.seed || 0)) * 0.06;
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(s * (hw * 0.72), -hh * 0.36);
      ctx.rotate(s * (isKid ? 0.12 : 0.24) + s * earTwitch);
      const eLen = isKid ? 36 : 48;
      const eH = isKid ? 15 : 19;
      storyPaintFill(ctx, (c) => {
        c.moveTo(0, -eH * 0.45);
        c.quadraticCurveTo(s * eLen * 0.65, -eH * 0.85, s * eLen, eH * 0.15);
        c.quadraticCurveTo(s * eLen * 0.55, eH * 0.95, 0, eH * 0.45);
        c.closePath();
      }, { fill: s > 0 && headPatch ? adjustHex(headPatch, 18) : coat, outline: outlineCol, outlineW: 1.4, chalk: 0.25 });
      // Soft rosy inner ear
      ctx.fillStyle = "rgba(240, 178, 176, 0.72)";
      ctx.beginPath();
      ctx.moveTo(s * 6, -eH * 0.16);
      ctx.quadraticCurveTo(s * eLen * 0.58, -eH * 0.42, s * eLen * 0.82, eH * 0.1);
      ctx.quadraticCurveTo(s * eLen * 0.5, eH * 0.54, s * 6, eH * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Twin curved ringed horns (for goat / cow / deer)
    if (hasHorns) {
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.translate(s * 14, -hh * 0.78);
        storyPaintFill(ctx, (c) => {
          c.moveTo(-s * 7, 10);
          c.bezierCurveTo(-s * 4, -16, s * 12, -38, s * 32, -46);
          c.quadraticCurveTo(s * 36, -42, s * 30, -34);
          c.bezierCurveTo(s * 18, -24, s * 10, -8, s * 9, 10);
          c.closePath();
        }, { fill: "#E8CB8E", lightFill: "#FAF0C8", darkFill: "#C49E5A", outline: "rgba(116, 84, 44, 0.45)", outlineW: 1.5, chalk: 0.35 });
        // Horn ridges
        ctx.strokeStyle = "rgba(130, 94, 48, 0.42)";
        ctx.lineWidth = 1.6;
        for (let r = 0; r < 3; r++) {
          const ry = -6 - r * 9;
          ctx.beginPath();
          ctx.moveTo(s * (4 + r * 4), ry);
          ctx.lineTo(s * (14 + r * 5), ry - 4);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Cute cream chin goatee beard (behind lower jaw!)
    if (hasBeard) {
      storyPaintFill(ctx, (c) => {
        c.moveTo(-14, hh * 0.72);
        c.quadraticCurveTo(-8, hh * 1.24, 0, hh * 1.38);
        c.quadraticCurveTo(10, hh * 1.24, 14, hh * 0.72);
        c.closePath();
      }, { fill: "#EFE4C8", lightFill: "#F8F0DA", darkFill: "#D8C8A2", outline: outlineCol, outlineW: 1.2, chalk: 0.3 });
    }

    // Main sculpted organic head (longer oval for adult goat, rounder cute heart-oval for baby kid!)
    storyPaintFill(ctx, (c) => {
      if (isKid) {
        c.moveTo(0, -hh);
        c.bezierCurveTo(hw * 1.15, -hh, hw * 1.18, hh * 0.42, hw * 0.72, hh * 0.86);
        c.quadraticCurveTo(0, hh * 1.14, -hw * 0.72, hh * 0.86);
        c.bezierCurveTo(-hw * 1.18, hh * 0.42, -hw * 1.15, -hh, 0, -hh);
      } else {
        c.moveTo(0, -hh * 0.96);
        c.bezierCurveTo(hw * 1.12, -hh * 0.94, hw * 1.16, -hh * 0.08, hw * 0.82, hh * 0.46);
        c.bezierCurveTo(hw * 0.62, hh * 0.96, -hw * 0.62, hh * 0.96, -hw * 0.82, hh * 0.46);
        c.bezierCurveTo(-hw * 1.16, -hh * 0.08, -hw * 1.12, -hh * 0.94, 0, -hh * 0.96);
      }
      c.closePath();
    }, { fill: coat, lightFill: "#FFFFFF", darkFill: adjustHex(coat, -12), outline: outlineCol, outlineW: 1.6, chalk: 0.25 });

    // Clipped warm forehead fur patch over one side (iconic Mother Goat charm!)
    if (headPatch) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, hw * 1.04, hh * 0.98, 0, 0, Math.PI * 2);
      ctx.clip();
      storyPaintFill(ctx, (c) => {
        c.ellipse(hw * 0.48, -hh * 0.44, hw * 0.68, hh * 0.56, 0.25, 0, Math.PI * 2);
      }, { fill: headPatch, lightFill: adjustHex(headPatch, 14), darkFill: adjustHex(headPatch, -14), chalk: 0.42, innerShade: false });
      ctx.restore();
    }

    // Adorable curly 3-tuft head fluff for baby kid!
    if (hasFluff) {
      storyPaintFill(ctx, (c) => {
        c.arc(-10, -hh * 0.92, 11, 0, Math.PI * 2);
        c.arc(2, -hh * 1.02, 13, 0, Math.PI * 2);
        c.arc(14, -hh * 0.88, 10, 0, Math.PI * 2);
      }, { fill: coat, lightFill: "#FFFFFF", darkFill: adjustHex(coat, -8), outline: outlineCol, outlineW: 1.2, chalk: 0.2 });
    }

    // Rosy pink blush cheeks for baby kid or tender moments
    if (isKid || emotion === "tender" || emotion === "happy") {
      ctx.fillStyle = "rgba(244, 152, 158, 0.42)";
      ctx.beginPath(); ctx.ellipse(-hw * 0.64, hh * 0.24, 9, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(hw * 0.64, hh * 0.24, 9, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    }

    // HUGE SOULFUL STORYBOOK EYES!
    const eyeY = isKid ? -hh * 0.14 : -hh * 0.20;
    const eyeSep = isKid ? 17 : 18.5;
    const eyeSize = isKid ? 13.5 : 14;
    for (const s of [-1, 1]) {
      storySoulEye(ctx, s * eyeSep, eyeY, {
        size: eyeSize,
        side: s,
        emotion,
        lashes: opts.lashes !== false,
        lookX,
        lookY,
        blink,
        lidColor: coat,
        browColor: headPatch ? "#78502C" : "#6E5846",
        drawBrow: !isKid || emotion === "worried" || emotion === "gasp",
      });
    }

    // Soft pink muzzle & twin cute nostrils
    const muzzleY = isKid ? hh * 0.44 : hh * 0.40;
    if (isKid) {
      ctx.fillStyle = "rgba(246, 206, 204, 0.72)";
      ctx.beginPath(); ctx.ellipse(0, muzzleY + 4, 18, 13, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#543B32";
    ctx.beginPath(); ctx.ellipse(-6.5, muzzleY, 2.3, 3.2, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6.5, muzzleY, 2.3, 3.2, 0.35, 0, Math.PI * 2); ctx.fill();

    // Expressive mouth (worried frown, happy open grin, tender smile, wide O gasp, fierce line, chewing)
    const mouthY = muzzleY + (isKid ? 13 : 16);
    ctx.strokeStyle = "#483024";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    if (emotion === "happy") {
      ctx.fillStyle = "#4A1C1A";
      ctx.beginPath();
      ctx.arc(0, mouthY - 2, isKid ? 9.5 : 8.5, 0.08, Math.PI - 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#E87A82";
      ctx.beginPath();
      ctx.ellipse(0, mouthY + 3.5, 5.2, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (emotion === "gasp" || emotion === "shock") {
      ctx.fillStyle = "#4A1C1A";
      ctx.beginPath();
      ctx.ellipse(0, mouthY, 7.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (emotion === "tender" || emotion === "sleep") {
      ctx.beginPath();
      ctx.moveTo(-8, mouthY - 2);
      ctx.quadraticCurveTo(0, mouthY + 5, 8, mouthY - 2);
      ctx.stroke();
    } else if (emotion === "worried" || emotion === "sad") {
      ctx.beginPath();
      ctx.moveTo(-7, mouthY + 3);
      ctx.quadraticCurveTo(0, mouthY - 4, 7, mouthY + 3);
      ctx.stroke();
    } else if (emotion === "chew") {
      const ch = Math.abs(Math.sin(t * 14)) * 5;
      ctx.fillStyle = "#4A1C1A";
      ctx.beginPath();
      ctx.ellipse(0, mouthY, 10, 4 + ch, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFFDF8";
      ctx.fillRect(-6, mouthY - 4 - ch * 0.3, 12, 3.5);
    } else {
      // Fierce / determined steady mouth
      ctx.beginPath();
      ctx.moveTo(-8, mouthY + 1);
      ctx.lineTo(8, mouthY + 1);
      ctx.stroke();
    }
  }

  // 4. Universal Organic Illustrated Human Rig (Indian Villager / Butcher / Mother / Elder / Hero)
  function storyHuman(ctx, opts = {}, t = 0) {
    const x = opts.x ?? 260;
    const y = opts.y ?? 760;
    const scale = opts.scale ?? 1.0;
    const pose = opts.pose || "stand"; // stand | angryStance | sleepCrossLegged | walk
    const emotion = opts.emotion || (pose === "sleepCrossLegged" ? "sleep" : pose === "angryStance" ? "angry" : "stern");
    const skin = opts.skin || "#8A5B36";
    const tunicColor = opts.tunicColor || "#C8C4BE";
    const sashColor = opts.sashColor || "#D04432";
    const lungiColor = opts.lungiColor || "#B4302C";
    const mustache = opts.mustache !== false;
    const earrings = opts.earrings !== false;
    const headband = opts.headband !== false;
    const breath = Math.sin(t * (pose === "sleepCrossLegged" ? 1.8 : 2.8)) * (pose === "sleepCrossLegged" ? 3.2 : 2.0);
    const blinkCycle = (t * 0.85 + (opts.seed || 2)) % 4.1;
    const blink = emotion === "sleep" ? 1 : (blinkCycle > 3.92 ? Math.sin(((blinkCycle - 3.92) / 0.18) * Math.PI) : 0);

    ctx.save();
    ctx.translate(x, y);

    // Ground contact shadow
    ctx.fillStyle = "rgba(22, 14, 12, 0.30)";
    ctx.beginPath();
    ctx.ellipse(0, 6, (pose === "sleepCrossLegged" ? 112 : pose === "angryStance" ? 105 : 78) * scale, 16 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(scale, scale);

    // === LOWER BODY: Cross-Legged Sleeping Lungi OR Standing/Angry Checkered Lungi + Feet ===
    let torsoBaseY = -128;
    let torsoTilt = 0;

    if (pose === "sleepCrossLegged") {
      torsoBaseY = -58;
      torsoTilt = 0.08 + Math.sin(t * 1.8) * 0.025;
      // Wide folded cross-legged checkered lungi cushion
      storyPaintFill(ctx, (c) => {
        c.moveTo(-104, -2);
        c.bezierCurveTo(-116, -34, -68, -66, 0, -68);
        c.bezierCurveTo(68, -66, 116, -34, 104, -2);
        c.quadraticCurveTo(0, 14, -104, -2);
        c.closePath();
      }, {
        fill: lungiColor, pattern: "lungi", patternBase: lungiColor, patternStripe: "#F2E6DA",
        patternStep: 10, chalk: 0.35, outline: "rgba(74, 22, 18, 0.45)", outlineW: 1.6,
      });
      // Tucked brown bare feet peeking out
      for (const s of [-1, 1]) {
        storyPaintFill(ctx, (c) => {
          c.ellipse(s * 74, 0, 26, 11, s * 0.14, 0, Math.PI * 2);
        }, { fill: adjustHex(skin, -12), chalk: 0.45 });
      }
    } else {
      const stance = pose === "angryStance" ? 44 : 18;
      const walkSw = pose === "walk" ? Math.sin(t * 7.5) * 14 : 0;
      // Ankles & brown sandals/feet
      for (const s of [-1, 1]) {
        const fx = s * (stance + 18) + s * walkSw;
        storyPaintFill(ctx, (c) => {
          c.moveTo(s * (stance * 0.65) - 14, -64);
          c.lineTo(fx - 13, -12);
          c.lineTo(fx + 13, -12);
          c.lineTo(s * (stance * 0.65) + 14, -64);
          c.closePath();
        }, { fill: adjustHex(skin, -8), chalk: 0.5 });
        // Sandals/feet
        storyPaintFill(ctx, (c) => {
          c.ellipse(fx + s * 8, -4, 28, 11, 0, 0, Math.PI * 2);
        }, { fill: "#5E3418", lightFill: "#7A4824", darkFill: "#3E200C", chalk: 0.4 });
      }

      // Checkered Lungi / Dhoti pants (organic draped silhouette)
      storyPaintFill(ctx, (c) => {
        c.moveTo(-58, -142);
        c.lineTo(58, -142);
        c.bezierCurveTo(68, -108, stance + 44, -68, stance + 40, -48);
        c.lineTo(stance - 8, -48);
        c.quadraticCurveTo(0, -84, -(stance - 8), -48);
        c.lineTo(-(stance + 40), -48);
        c.bezierCurveTo(-(stance + 44), -68, -68, -108, -58, -142);
        c.closePath();
      }, {
        fill: lungiColor, pattern: "lungi", patternBase: lungiColor, patternStripe: "#F2E6DA",
        patternStep: 10, chalk: 0.35, outline: "rgba(74, 22, 18, 0.42)", outlineW: 1.5,
      });
    }

    // === UPPER BODY: Organic Draped Kurta + Diagonal Checkered Gamcha + Curved Muscular Arms ===
    ctx.save();
    ctx.translate(0, torsoBaseY + breath);
    ctx.rotate(torsoTilt);

    // Draped Kurta / Vest torso
    storyPaintFill(ctx, (c) => {
      c.moveTo(-48, -142);
      c.quadraticCurveTo(0, -148, 48, -142);
      c.bezierCurveTo(64, -104, 68, -42, 66, -2);
      c.quadraticCurveTo(0, 6, -66, -2);
      c.bezierCurveTo(-68, -42, -64, -104, -48, -142);
      c.closePath();
    }, { fill: tunicColor, lightFill: adjustHex(tunicColor, 14), darkFill: adjustHex(tunicColor, -14), chalk: 0.42, outline: "rgba(86, 80, 74, 0.38)", outlineW: 1.5 });

    // Diagonal Red-and-White Checkered Gamcha Sash draped across chest!
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-46, -142);
    ctx.quadraticCurveTo(0, -148, 48, -142);
    ctx.bezierCurveTo(64, -104, 68, -42, 66, -2);
    ctx.quadraticCurveTo(0, 6, -66, -2);
    ctx.bezierCurveTo(-68, -42, -64, -104, -46, -142);
    ctx.closePath();
    ctx.clip();

    // Sash goes top-left -> bottom-right (or reversed if specified)
    const sDir = opts.sashFlip ? -1 : 1;
    storyPaintFill(ctx, (c) => {
      c.moveTo(sDir * -34, -148);
      c.lineTo(sDir * -4, -148);
      c.lineTo(sDir * 56, 2);
      c.lineTo(sDir * 24, 2);
      c.closePath();
    }, {
      fill: sashColor, pattern: "gamcha", patternBase: sashColor, patternStripe: "#F6EFE6",
      patternStep: 9, patternRot: sDir * -0.45, chalk: 0.25, outline: "rgba(130, 32, 24, 0.45)", outlineW: 1.3,
    });

    // Crimson waistband trim
    ctx.fillStyle = "#B4302C";
    ctx.fillRect(-70, -24, 140, 12);
    ctx.restore();

    // Curved muscular arms (smooth organic rounded arcs — ZERO Lego rectangles!)
    for (const s of [-1, 1]) {
      ctx.save();
      const shX = s * 52, shY = -128;
      storyPaintFill(ctx, (c) => {
        if (pose === "sleepCrossLegged") {
          c.moveTo(shX, shY);
          c.bezierCurveTo(s * 104, shY + 12, s * 116, shY + 86, s * 82, shY + 114);
          c.bezierCurveTo(s * 60, shY + 118, s * 56, shY + 96, s * 72, shY + 82);
          c.bezierCurveTo(s * 76, shY + 52, s * 64, shY + 28, shX - s * 14, shY + 34);
        } else if (pose === "angryStance") {
          c.moveTo(shX, shY);
          c.bezierCurveTo(s * 102, shY + 14, s * 106, shY + 84, s * 68, shY + 110);
          c.bezierCurveTo(s * 48, shY + 112, s * 46, shY + 88, s * 60, shY + 78);
          c.bezierCurveTo(s * 66, shY + 54, s * 58, shY + 34, shX - s * 14, shY + 34);
        } else {
          c.moveTo(shX, shY);
          c.bezierCurveTo(s * 96, shY + 16, s * 98, shY + 96, s * 72, shY + 118);
          c.bezierCurveTo(s * 50, shY + 122, s * 46, shY + 98, s * 56, shY + 80);
          c.bezierCurveTo(s * 60, shY + 54, s * 54, shY + 32, shX - s * 14, shY + 34);
        }
        c.closePath();
      }, { fill: skin, lightFill: adjustHex(skin, 18), darkFill: adjustHex(skin, -20), chalk: 0.68, outline: "rgba(54, 30, 14, 0.35)", outlineW: 1.5 });
      ctx.restore();
    }

    // === HEAD: Expressive Indian Villager / Butcher Face ===
    ctx.save();
    ctx.translate(0, -196);
    if (pose === "sleepCrossLegged") ctx.rotate(0.24 + Math.sin(t * 1.8) * 0.04);

    // Ears + gold hoop earrings!
    for (const s of [-1, 1]) {
      storyPaintFill(ctx, (c) => {
        c.ellipse(s * 54, -4, 12, 16, s * 0.1, 0, Math.PI * 2);
      }, { fill: adjustHex(skin, -8), chalk: 0.55 });
      if (earrings) {
        ctx.fillStyle = "#F6C828";
        ctx.strokeStyle = "#9C6E0E";
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(s * 54, 11, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }

    // Organic rounded head
    storyPaintFill(ctx, (c) => {
      c.moveTo(0, -54);
      c.bezierCurveTo(56, -54, 58, -4, 50, 26);
      c.bezierCurveTo(38, 54, -38, 54, -50, 26);
      c.bezierCurveTo(-58, -4, -56, -54, 0, -54);
      c.closePath();
    }, { fill: skin, lightFill: adjustHex(skin, 20), darkFill: adjustHex(skin, -22), chalk: 0.65, outline: "rgba(52, 28, 12, 0.38)", outlineW: 1.5 });

    // Hair cap + crisp white village cloth headband
    storyPaintFill(ctx, (c) => {
      c.moveTo(-52, -24);
      c.bezierCurveTo(-54, -62, 54, -62, 52, -24);
      c.quadraticCurveTo(0, -40, -52, -24);
      c.closePath();
    }, { fill: "#2E221E", lightFill: "#463630", darkFill: "#1A1210", chalk: 0.35 });

    if (headband) {
      ctx.strokeStyle = "#F2ECE4";
      ctx.lineWidth = 5.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-50, -24);
      ctx.quadraticCurveTo(0, -42, 50, -24);
      ctx.stroke();
    }

    // Soulful Eyes (sleeping / stern / furious angry glare!)
    for (const s of [-1, 1]) {
      storySoulEye(ctx, s * 22, -6, {
        size: 10.5,
        side: s,
        emotion: emotion === "stern" ? "fierce" : emotion,
        lashes: false,
        blink,
        lidColor: skin,
        browColor: "#1E1410",
        browW: 4.6,
      });
    }

    // Sculpted nose
    ctx.strokeStyle = "rgba(44, 22, 10, 0.55)";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(5, 8, -3, 12);
    ctx.stroke();

    // Thick Curled Handlebar Mustache!
    if (mustache) {
      storyPaintFill(ctx, (c) => {
        c.moveTo(0, 11);
        c.bezierCurveTo(-18, 7, -38, 14, -50, 24);
        c.bezierCurveTo(-58, 28, -64, 22, -60, 14);
        c.bezierCurveTo(-68, 24, -60, 38, -44, 35);
        c.bezierCurveTo(-26, 32, -12, 26, 0, 24);
        c.bezierCurveTo(12, 26, 26, 32, 44, 35);
        c.bezierCurveTo(60, 38, 68, 24, 60, 14);
        c.bezierCurveTo(64, 22, 58, 28, 50, 24);
        c.bezierCurveTo(38, 14, 18, 7, 0, 11);
        c.closePath();
      }, { fill: "#281C18", lightFill: "#3E2E28", darkFill: "#140D0B", chalk: 0.25 });
    }

    // Mouth beneath mustache (angry teeth/shout or relaxed frown)
    if (emotion === "angry") {
      ctx.fillStyle = "#5A1816";
      ctx.beginPath(); ctx.ellipse(0, 33, 14, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#F6EFE8";
      ctx.fillRect(-10, 29, 20, 4);
    } else if (emotion === "sleep") {
      ctx.fillStyle = "#5A2420";
      ctx.beginPath(); ctx.ellipse(0, 32, 6, 4 + Math.sin(t * 1.8) * 1.6, 0, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore(); // end head
    ctx.restore(); // end upper body
    ctx.restore(); // end human
  }

  // 5. Macro Storytelling Props (Giant Golden Bell, Fraying Braided Rope, Lantern, Zzz, Fireflies, Dust)
  function storyMacroProp(ctx, type, opts = {}, t = 0) {
    ctx.save();
    if (type === "goldenBell") {
      const x = opts.x ?? 360, y = opts.y ?? 420;
      const scale = opts.scale ?? 1.0;
      const ring = opts.ring !== false;
      const swing = ring ? Math.sin(t * 10.5) * 0.22 : Math.sin(t * 2.2) * 0.05;

      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Animated golden sound-wave arcs (( 🔔 ))
      if (ring) {
        for (const s of [-1, 1]) {
          for (let i = 0; i < 2; i++) {
            const p = ((t * 1.9 + i * 0.45) % 1);
            const alpha = Math.sin(p * Math.PI) * 0.85;
            const rad = 74 + i * 32 + p * 24;
            ctx.strokeStyle = `rgba(248, 224, 92, ${alpha.toFixed(2)})`;
            ctx.lineWidth = 7.5;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.arc(0, 26, rad, s > 0 ? -0.58 : Math.PI - 0.58, s > 0 ? 0.58 : Math.PI + 0.58);
            ctx.stroke();
          }
        }
      }

      // Red cord loop on top
      ctx.strokeStyle = "#E44A34";
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.ellipse(0, -64, 46, 54, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#9C2618";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, -64, 51, 59, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Swinging bell body
      ctx.save();
      ctx.translate(0, -10);
      ctx.rotate(swing);

      // Red ribbon tie knot
      ctx.fillStyle = "#E44A34";
      ctx.beginPath(); ctx.ellipse(0, -2, 16, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#E44A34"; ctx.lineWidth = 8; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-8, 2); ctx.quadraticCurveTo(-30, 18, -36, 36); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, 2); ctx.quadraticCurveTo(30, 18, 36, 36); ctx.stroke();

      // Swinging clapper beneath bell
      ctx.fillStyle = "#D48418";
      ctx.strokeStyle = "#74420A";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(Math.sin(t * 10.5) * 8, 92, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Glossy golden bell dome
      storyPaintFill(ctx, (c) => {
        c.moveTo(0, 0);
        c.bezierCurveTo(-48, 4, -52, 56, -72, 82);
        c.quadraticCurveTo(0, 96, 72, 82);
        c.bezierCurveTo(52, 56, 48, 4, 0, 0);
        c.closePath();
      }, { fill: "#F8CF24", lightFill: "#FFF078", darkFill: "#D89A12", outline: "#7E4C0E", outlineW: 4, chalk: 0.16 });

      // Crisp curved white specular gleam
      ctx.strokeStyle = "rgba(255, 255, 244, 0.88)";
      ctx.lineWidth = 9;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-22, 18);
      ctx.quadraticCurveTo(-36, 44, -46, 66);
      ctx.stroke();

      // Bell rim accent
      ctx.strokeStyle = "#C67E12";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-64, 76);
      ctx.quadraticCurveTo(0, 88, 64, 76);
      ctx.stroke();

      ctx.restore();

      // Twinkling 4-point white sparkle stars
      if (ring) {
        for (const [sx, sy, ph] of [[-78, 84, 0], [82, 46, 1.4], [-56, -82, 2.7]]) {
          const sp = 0.5 + 0.5 * Math.sin(t * 6 + ph);
          const sr = 12 * sp;
          ctx.fillStyle = "rgba(255, 250, 210, 0.92)";
          ctx.beginPath();
          ctx.moveTo(sx, sy - sr); ctx.quadraticCurveTo(sx, sy, sx + sr, sy);
          ctx.quadraticCurveTo(sx, sy, sx, sy + sr); ctx.quadraticCurveTo(sx, sy, sx - sr, sy);
          ctx.quadraticCurveTo(sx, sy, sx, sy - sr); ctx.fill();
        }
      }
    } else if (type === "braidedRope") {
      const x1 = opts.x1 ?? 180, y1 = opts.y1 ?? 720;
      const x2 = opts.x2 ?? 540, y2 = opts.y2 ?? 780;
      const fray = opts.fray ?? 0; // 0..1 chewing fray progress
      const snapped = !!opts.snapped;
      const mx = (x1 + x2) * 0.5, my = (y1 + y2) * 0.5 + (opts.sag ?? 18);

      const drawStrand = (ax, ay, bx, by) => {
        const dx = bx - ax, dy = by - ay;
        const dist = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(ang);
        ctx.strokeStyle = "#6E4416";
        ctx.lineWidth = 15;
        ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(dist, 0); ctx.stroke();
        ctx.strokeStyle = "#D49B3E";
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(dist, 0); ctx.stroke();
        // Diagonal jute twist marks
        ctx.strokeStyle = "#7E4E18";
        ctx.lineWidth = 2.6;
        for (let px = 10; px < dist - 8; px += 14) {
          ctx.beginPath(); ctx.moveTo(px - 4, -5); ctx.lineTo(px + 4, 5); ctx.stroke();
        }
        ctx.restore();
      };

      if (snapped) {
        drawStrand(x1, y1, mx - 26, my - 10);
        drawStrand(mx + 26, my + 8, x2, y2);
      } else {
        drawStrand(x1, y1, mx, my);
        drawStrand(mx, my, x2, y2);
      }

      // Splintering frayed rope fibers where chewed!
      if (fray > 0.05 || snapped) {
        const rng = mulberry32(8821);
        const count = Math.round(10 + fray * 18);
        ctx.strokeStyle = "#E6B85C";
        ctx.lineWidth = 2.2;
        for (let i = 0; i < count; i++) {
          const a = rng() * Math.PI * 2;
          const len = 18 + rng() * 34 * Math.max(0.4, fray);
          const ox = (snapped ? (i % 2 === 0 ? -24 : 24) : 0);
          ctx.beginPath();
          ctx.moveTo(mx + ox, my);
          ctx.lineTo(mx + ox + Math.cos(a) * len, my + Math.sin(a) * len);
          ctx.stroke();
        }
      }
      // Wooden knot end peg at x2, y2
      ctx.fillStyle = "#8C541C";
      ctx.strokeStyle = "#4A2A0C";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(x2, y2, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (type === "hangingLantern") {
      const x = opts.x ?? 310, y = opts.y ?? 580;
      const h = opts.height ?? 270;
      // Rustic wooden post + arm
      storyPaintFill(ctx, (c) => rr(c, x - 12, y - 30, 24, h, 4), {
        fill: "#7A5D46", lightFill: "#947458", darkFill: "#563E2C", pattern: "wood", chalk: 0.45,
      });
      ctx.fillStyle = "#7A5D46";
      ctx.fillRect(x - 64, y - 22, 68, 12);
      // Yellow cord wraps on pole
      ctx.strokeStyle = "#E2C872"; ctx.lineWidth = 3.5;
      for (const wy of [y + 38, y + 48]) {
        ctx.beginPath(); ctx.moveTo(x - 13, wy); ctx.lineTo(x + 13, wy); ctx.stroke();
      }
      // Warm volumetric glow halo
      const lx = x - 52, ly = y + 26;
      const flicker = 0.92 + Math.sin(t * 7.2) * 0.08;
      const lg = ctx.createRadialGradient(lx, ly, 8, lx, ly, 140 * flicker);
      lg.addColorStop(0, "rgba(255, 236, 134, 0.82)");
      lg.addColorStop(0.35, "rgba(255, 198, 76, 0.34)");
      lg.addColorStop(1, "rgba(255, 178, 56, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(lx, ly, 140 * flicker, 0, Math.PI * 2); ctx.fill();
      // Hanging lantern glass
      ctx.strokeStyle = "#4A3422"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(lx, y - 10); ctx.lineTo(lx, ly - 22); ctx.stroke();
      ctx.fillStyle = "#FFE670";
      ctx.strokeStyle = "#9C6616";
      ctx.lineWidth = 2.4;
      rr(ctx, lx - 16, ly - 18, 32, 38, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFF8C8";
      ctx.beginPath(); ctx.ellipse(lx, ly, 8, 12, 0, 0, Math.PI * 2); ctx.fill();
    } else if (type === "sleepZzz") {
      const x = opts.x ?? 260, y = opts.y ?? 500;
      ctx.font = `700 32px "Patrick Hand", sans-serif`;
      ctx.textAlign = "center";
      for (let i = 0; i < 3; i++) {
        const p = (t * 0.55 + i * 0.33) % 1;
        const alpha = Math.sin(p * Math.PI) * 0.78;
        const sz = 18 + p * 22;
        ctx.font = `700 ${Math.round(sz)}px "Anton", sans-serif`;
        ctx.fillStyle = `rgba(232, 236, 255, ${alpha.toFixed(2)})`;
        ctx.fillText("Z", x + p * 34 + Math.sin(p * 5) * 6, y - p * 115);
      }
    } else if (type === "fireflies") {
      const count = opts.count ?? 14;
      const rng = mulberry32(opts.seed ?? 914);
      for (let i = 0; i < count; i++) {
        const bx = rng() * W, by = (opts.yMin ?? 580) + rng() * (opts.ySpan ?? 290);
        const fx = bx + Math.sin(t * (0.9 + rng()) + i) * 32;
        const fy = by + Math.cos(t * (0.8 + rng()) + i * 1.3) * 18;
        const glow = 0.55 + 0.42 * Math.sin(t * 3.8 + i * 2.1);
        const fr = Math.max(4, 18 * glow);
        const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, fr);
        fg.addColorStop(0, "rgba(255, 240, 148, 0.95)");
        fg.addColorStop(0.45, "rgba(255, 198, 66, 0.38)");
        fg.addColorStop(1, "rgba(255, 180, 40, 0)");
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.fill();
      }
    } else if (type === "dustPuffs") {
      const x = opts.x ?? 360, y = opts.y ?? 800, dir = opts.dir ?? 1;
      for (let i = 0; i < 4; i++) {
        const p = (t * 2.6 + i * 0.25) % 1;
        const px = x - dir * (18 + p * 74);
        const py = y - p * 22 + Math.sin(i * 2) * 5;
        ctx.fillStyle = `rgba(222, 212, 198, ${((1 - p) * 0.42).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(px, py, 8 + p * 14, 0, Math.PI * 2); ctx.fill();
      }
    } else if (type === "impactBurst") {
      const x = opts.x ?? 360, y = opts.y ?? 620, r = opts.r ?? 58;
      ctx.strokeStyle = opts.color || "#FFF8E6";
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      const rays = opts.rays ?? 7;
      for (let i = 0; i < rays; i++) {
        const a = -Math.PI * 0.92 + (i / (rays - 1)) * Math.PI * 0.84;
        const p = 0.8 + Math.sin(t * 14 + i) * 0.2;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * (r * 0.55), y + Math.sin(a) * (r * 0.55));
        ctx.lineTo(x + Math.cos(a) * (r * p), y + Math.sin(a) * (r * p));
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 6. Authentic Indian Village Courtyard Diorama (Day with Sunbeams OR Starry Moonlit Night!)
  function storyVillageBackdrop(ctx, opts = {}, t = 0) {
    const night = (opts.timeOfDay || "night") === "night";
    const panX = opts.panX ?? 0;

    // 1) Sky Gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 640);
    if (night) {
      sky.addColorStop(0, "#121E3E");
      sky.addColorStop(0.52, "#1F3666");
      sky.addColorStop(1, "#354F7E");
    } else {
      sky.addColorStop(0, "#2C94DC");
      sky.addColorStop(0.58, "#6EC2EC");
      sky.addColorStop(1, "#C6E2DC");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 680);

    // 2) Celestial Sky Layer (Stars + Cratered Full Moon OR Rotating Painterly Sunbeams!)
    if (night) {
      const rng = mulberry32(7104);
      for (let i = 0; i < 95; i++) {
        const sx = rng() * W, sy = rng() * 540;
        const tw = 0.35 + 0.65 * Math.sin(t * (1.6 + rng() * 2.4) + i);
        const sr = 1.0 + rng() * 2.2;
        ctx.fillStyle = `rgba(242, 246, 255, ${tw.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      }
      // Soft translucent night clouds
      ctx.fillStyle = "rgba(110, 140, 190, 0.22)";
      for (const [cx, cy, rx] of [[120, 310, 110], [560, 220, 95], [310, 410, 120]]) {
        const dx = cx + Math.sin(t * 0.22 + cy) * 14 - panX * 0.12;
        ctx.beginPath();
        ctx.arc(dx, cy, rx * 0.45, 0, Math.PI * 2);
        ctx.arc(dx - rx * 0.45, cy + 12, rx * 0.34, 0, Math.PI * 2);
        ctx.arc(dx + rx * 0.48, cy + 14, rx * 0.36, 0, Math.PI * 2);
        ctx.fill();
      }
      // Luminous Cratered Full Moon
      const mx = opts.moonX ?? 592, my = opts.moonY ?? 342;
      const mg = ctx.createRadialGradient(mx, my, 20, mx, my, 120);
      mg.addColorStop(0, "rgba(255, 252, 232, 0.55)");
      mg.addColorStop(0.5, "rgba(200, 222, 255, 0.18)");
      mg.addColorStop(1, "rgba(180, 200, 255, 0)");
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 120, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#F6F3E4";
      ctx.beginPath(); ctx.arc(mx, my, 46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(192, 190, 174, 0.42)";
      ctx.beginPath(); ctx.arc(mx - 14, my - 8, 10, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(mx + 14, my + 12, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(mx + 10, my - 18, 5, 0, Math.PI * 2); ctx.fill();
    } else {
      // Daylight Glowing Sun + Rotating Painterly Chalk Sunbeams!
      const sx = 148, sy = 292;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(t * 0.08);
      ctx.strokeStyle = "rgba(255, 250, 212, 0.42)";
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 62, Math.sin(a) * 62);
        ctx.lineTo(Math.cos(a) * 142, Math.sin(a) * 142);
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = "#FFF096";
      ctx.beginPath(); ctx.arc(sx, sy, 46, 0, Math.PI * 2); ctx.fill();

      // Silky-smooth unified flat-bottom clouds (zero double-alpha seams!)
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = "#FFFDF6";
      for (const [cx, cy, sc] of [[56, 336, 1.0], [600, 224, 0.92]]) {
        const dx = cx + Math.sin(t * 0.25 + cy) * 10;
        ctx.beginPath();
        ctx.moveTo(dx - 32 * sc, cy + 16 * sc);
        ctx.arc(dx - 2 * sc, cy - 8 * sc, 32 * sc, Math.PI * 0.72, Math.PI * 1.85);
        ctx.arc(dx + 44 * sc, cy - 22 * sc, 40 * sc, Math.PI * 1.08, Math.PI * 1.94);
        ctx.arc(dx + 88 * sc, cy - 6 * sc, 28 * sc, Math.PI * 1.25, Math.PI * 0.28);
        ctx.lineTo(dx - 32 * sc, cy + 16 * sc);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 3) Distant Misty Hills & Tree Silhouettes (Parallax 0.35x)
    ctx.save();
    ctx.translate(-panX * 0.35, 0);
    ctx.fillStyle = night ? "#1F3B4A" : "#6E9876";
    ctx.beginPath();
    ctx.moveTo(-200, 720);
    ctx.quadraticCurveTo(140, 520, 420, 620);
    ctx.quadraticCurveTo(640, 480, 960, 640);
    ctx.lineTo(960, 760); ctx.lineTo(-200, 760); ctx.closePath(); ctx.fill();

    ctx.fillStyle = night ? "#1D4446" : "#4E7E4C";
    for (const [hx, hy, rx, ry] of [[80, 620, 150, 96], [560, 608, 175, 118], [910, 616, 160, 108]]) {
      ctx.beginPath(); ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 4) Village Courtyard Wall, Hut Corner, Wooden Gate, Bench & Blue Plastic Drum (Parallax 1.0x)
    ctx.save();
    ctx.translate(-panX, 0);

    // Courtyard mud/stone boundary wall
    const wallY = 678;
    storyPaintFill(ctx, (c) => {
      c.moveTo(-260, wallY + 6);
      for (let wx = -240; wx <= 1180; wx += 90) {
        c.quadraticCurveTo(wx + 45, wallY - 12 + ((wx * 13) % 14), wx + 90, wallY + 4);
      }
      c.lineTo(1180, 810); c.lineTo(-260, 810); c.closePath();
    }, {
      fill: night ? "#625864" : "#C69E64",
      lightFill: night ? "#746874" : "#D8B278",
      darkFill: night ? "#48404C" : "#9E7844",
      chalk: 0.55,
    });

    // Optional village thatched hut edge on left
    if (opts.hut !== false) {
      storyPaintFill(ctx, (c) => c.rect(-160, 588, 198, 224), {
        fill: night ? "#4E4246" : "#B8844A", chalk: 0.5,
      });
      if (night && opts.hutWindowGlow) {
        ctx.fillStyle = "#F4D468";
        ctx.fillRect(-44, 680, 42, 46);
      }
      storyPaintFill(ctx, (c) => {
        c.moveTo(-180, 602); c.lineTo(44, 520); c.lineTo(86, 616); c.lineTo(-180, 616); c.closePath();
      }, { fill: night ? "#5C4E4A" : "#D4A43C", chalk: 0.5 });
    }

    // Wooden fence gate + tether posts with yellow rope wraps
    if (opts.gate !== false) {
      const gx = opts.gateX ?? 508;
      // Slatted wooden gate
      if (!opts.gateOpen) {
        storyPaintFill(ctx, (c) => rr(c, gx, 642, 168, 152, 4), {
          fill: night ? "#4A3A3A" : "#8E5E2E", pattern: "wood", chalk: 0.45,
        });
      }
      // Tall dark wooden gate posts with yellow rope loops
      for (const px of [gx - 18, gx + 164]) {
        storyPaintFill(ctx, (c) => rr(c, px, 560, 32, 240, 4), {
          fill: night ? "#4C3B38" : "#7A4C24", pattern: "wood", chalk: 0.45,
        });
        ctx.strokeStyle = "#E4C86E"; ctx.lineWidth = 4;
        for (const wy of [718, 730]) {
          ctx.beginPath(); ctx.moveTo(px - 2, wy); ctx.lineTo(px + 34, wy); ctx.stroke();
        }
      }
    }

    // Blue ribbed plastic village water drum (iconic detail across ALL courtyard scenes!)
    if (opts.drum !== false) {
      const dx = opts.drumX ?? 322;
      storyPaintFill(ctx, (c) => rr(c, dx, 682, 82, 126, 8), {
        fill: night ? "#2D5A98" : "#4482BE", lightFill: night ? "#4276B8" : "#62A2DC",
        darkFill: night ? "#1C3C6C" : "#2C5E92", chalk: 0.55,
      });
      ctx.strokeStyle = "rgba(220, 238, 255, 0.35)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(dx + 41, 686, 36, 9, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // Rustic wooden bench on left
    if (opts.bench !== false) {
      const bx = opts.benchX ?? 62;
      ctx.fillStyle = night ? "#4E3E3C" : "#9E723C";
      ctx.fillRect(bx, 768, 170, 14);
      ctx.fillRect(bx + 18, 782, 12, 34);
      ctx.fillRect(bx + 138, 782, 12, 34);
    }

    // Optional hanging streetlamp on wall (Scene 8 mother running away!)
    if (opts.lantern) {
      storyMacroProp(ctx, "hangingLantern", { x: opts.lanternX ?? 346, y: 536, height: 274 }, t);
    }

    ctx.restore();

    // 5) Foreground Courtyard Ground (Ochre Gold Day OR Deep Slate-Purple Night!)
    const gr = ctx.createLinearGradient(0, 790, 0, H);
    if (night) {
      gr.addColorStop(0, "#504A5E");
      gr.addColorStop(0.32, "#383446");
      gr.addColorStop(1, "#1D1B2A");
    } else {
      gr.addColorStop(0, "#D6AA4C");
      gr.addColorStop(0.38, "#BE9034");
      gr.addColorStop(1, "#8A621C");
    }
    ctx.fillStyle = gr;
    ctx.fillRect(0, 796, W, H - 796);

    // Subtle ground chalk texture + tiny grass tufts
    ctx.save();
    ctx.globalAlpha = 0.42;
    const pat = ctx.createPattern(getChalkTexture(), "repeat");
    if (pat) { ctx.fillStyle = pat; ctx.fillRect(0, 796, W, H - 796); }
    ctx.restore();

    // Foreground silhouette grass tuft in bottom corner
    ctx.fillStyle = night ? "rgba(22, 30, 26, 0.55)" : "rgba(86, 114, 38, 0.42)";
    ctx.beginPath();
    ctx.moveTo(576, 1210); ctx.lineTo(560, 1110); ctx.lineTo(590, 1170);
    ctx.lineTo(604, 1094); ctx.lineTo(618, 1174); ctx.lineTo(646, 1114);
    ctx.lineTo(630, 1210); ctx.closePath(); ctx.fill();
  }

  // 7. Moonlit Firefly Forest Escape Backdrop (Scene 7 Baby Kid running to jungle!)
  function storyForestBackdrop(ctx, opts = {}, t = 0) {
    const panX = opts.panX ?? 0;
    // Starry deep indigo sky
    const sky = ctx.createLinearGradient(0, 0, 0, 740);
    sky.addColorStop(0, "#0E1A36");
    sky.addColorStop(0.55, "#1C3568");
    sky.addColorStop(1, "#2A4778");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 760);

    // Stars
    const rng = mulberry32(3199);
    for (let i = 0; i < 85; i++) {
      const sx = rng() * W, sy = rng() * 520;
      const tw = 0.35 + 0.65 * Math.sin(t * (1.8 + rng() * 2) + i);
      ctx.fillStyle = `rgba(240, 246, 255, ${tw.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(sx, sy, 1 + rng() * 2.1, 0, Math.PI * 2); ctx.fill();
    }

    // Moon peeking behind tall forest trunk
    const mx = 590, my = 382;
    ctx.fillStyle = "#F6F3E4";
    ctx.beginPath(); ctx.arc(mx, my, 48, 0, Math.PI * 2); ctx.fill();

    // Rolling dark forest canopies + tall tree trunk (parallax)
    ctx.save();
    ctx.translate(-panX * 0.45, 0);
    ctx.fillStyle = "#162C38";
    for (const [bx, by, br] of [[240, 610, 125], [380, 560, 138], [520, 620, 145], [760, 590, 130], [960, 610, 140]]) {
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#141D26";
    ctx.fillRect(584, 0, 48, 760);
    ctx.restore();

    // Moonlit forest floor
    const gr = ctx.createLinearGradient(0, 750, 0, H);
    gr.addColorStop(0, "#38527C");
    gr.addColorStop(0.28, "#223456");
    gr.addColorStop(1, "#0E1A32");
    ctx.fillStyle = gr; ctx.fillRect(0, 750, W, H - 750);

    // Stylized dark swaying forest reeds with delicate pale-outlined oval leaves!
    ctx.save();
    ctx.translate(-(panX % 360), 0);
    for (let i = -2; i < 16; i++) {
      const rx = i * 82 + 24;
      const sway = Math.sin(t * 2.2 + i) * 6;
      ctx.strokeStyle = "#142230";
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(rx, 774); ctx.quadraticCurveTo(rx + sway * 0.5, 680, rx + sway, 620 + (i % 3) * 26); ctx.stroke();
      ctx.fillStyle = "#162634";
      ctx.strokeStyle = "rgba(182, 200, 218, 0.36)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(rx + sway, 610 + (i % 3) * 26, 12, 24, sway * 0.02, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();

    // Drifting golden fireflies!
    storyMacroProp(ctx, "fireflies", { count: 16, yMin: 610, ySpan: 240, seed: 505 }, t);
  }

  // 8. Tilted Yellow Story Banner with Optional Top-Left Red Serrated PART Seal (@rupayastories signature!)
  function drawStoryBanner(ctx, text, opts = {}, t = 0) {
    const x = opts.x ?? W * 0.5;
    const y = opts.y ?? 186;
    const tilt = opts.tilt ?? -0.022;
    const pop = Math.min(1, (t - (opts.delay || 0)) * 5.2);
    if (pop <= 0) return;
    const sc = 0.88 + 0.12 * (1 - Math.pow(1 - pop, 3));

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.rotate(tilt);

    const fontSize = opts.fontSize ?? (text.length > 22 ? 40 : 46);
    ctx.font = `400 ${fontSize}px "Anton", "Impact", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const tw = ctx.measureText(text).width;
    const bw = Math.min(W - 60, Math.max(opts.minW ?? 520, tw + 54));
    const bh = fontSize + 28;

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.42)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    traceTornPaperRect(ctx, -bw / 2, -bh / 2, bw, bh, opts.seed ?? 311, 3.6);
    ctx.fillStyle = opts.bg || "#F6D81E";
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = opts.fg || "#261E14";
    ctx.fillText(text, 0, 2);
    ctx.restore();

    // Optional 12-point serrated crimson PART seal cleanly at top-left above banner!
    if (opts.part) {
      drawPartBadge(ctx, opts.part, pop, { x: x - bw * 0.43, y: y - bh * 1.12, r: 50 });
    }
  }


  // ============================================================================
  // V14 COMBINED HYBRID MASTER CHARACTER ENGINE (9.9/10 R&D WINNERS FUSED)
  // Combines ONLY the 9+ rated Hit-and-Trial winners:
  //   1. 2.5D Live2D Head-Turn Z-Depth Parallax (9.1/10)
  //   2. Pressure-Tapered Ghibli Calligraphy Brush Ink + 8fps Hand-Drawn Boil (9.1/10)
  //   3. Klaus Volumetric 2D Rim/Key Lighting + Wet Pigment Pooling + Gouache Grain (9.0/10)
  //   4. Seamless Analytic 2-Bone IK Limbs + Secondary Follow-Through Lag
  //   5. Pixar-2D Soulful Eyes with Sclera Shadow, Amber Bounce, Twin Catchlights & Tears
  // ============================================================================

  let _hybridGouacheTex = null;
  function getHybridGouacheCanvas() {
    if (_hybridGouacheTex) return _hybridGouacheTex;
    const c = document.createElement('canvas');
    c.width = 160;
    c.height = 160;
    const g = c.getContext('2d');
    const rnd = mulberry32(41414);
    for (let i = 0; i < 420; i++) {
      const x = rnd() * 160;
      const y = rnd() * 160;
      const rx = 2 + rnd() * 5.5;
      const ry = 0.8 + rnd() * 2.2;
      g.save();
      g.translate(x, y);
      g.rotate((rnd() - 0.5) * 1.4);
      g.fillStyle = rnd() > 0.48 ? 'rgba(255, 250, 240, 0.085)' : 'rgba(28, 18, 12, 0.065)';
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    _hybridGouacheTex = c;
    return c;
  }

  /**
   * Exact analytic 2-Bone Inverse Kinematics solver (Law of Cosines).
   * Returns { mid, end } joint coordinates for natural knee/elbow bending.
   */
  function solve2BoneIK(root, target, len1, len2, bendDir = 1) {
    const dx = target.x - root.x;
    const dy = target.y - root.y;
    const rawDist = Math.hypot(dx, dy);
    const minDist = Math.abs(len1 - len2) + 0.001;
    const maxDist = len1 + len2 - 0.001;
    const dist = Math.max(minDist, Math.min(maxDist, rawDist || minDist));
    const baseAngle = Math.atan2(dy, dx);
    const cosA = Math.max(-1, Math.min(1, (len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist)));
    const angleA = Math.acos(cosA);
    const jointAngle = baseAngle + bendDir * angleA;
    const mid = {
      x: root.x + Math.cos(jointAngle) * len1,
      y: root.y + Math.sin(jointAngle) * len1,
    };
    const end = rawDist > maxDist
      ? { x: root.x + Math.cos(baseAngle) * maxDist, y: root.y + Math.sin(baseAngle) * maxDist }
      : { x: target.x, y: target.y };
    return { mid, end };
  }

  /**
   * Live2D-style 2.5D head-turn z-depth parallax projection.
   * Positive zDepth (snout, nose, eyes, bangs) shifts with yaw/pitch; negative zDepth (far ears) tucks behind.
   */
  function project25DParallax(baseX, baseY, zDepth, yaw, pitch, strengthX = 18, strengthY = 12) {
    return {
      x: baseX + yaw * zDepth * strengthX,
      y: baseY + pitch * zDepth * strengthY,
    };
  }

  function evalCubicBezier(p0, p1, p2, p3, u) {
    const m = 1 - u;
    return {
      x: m * m * m * p0.x + 3 * m * m * u * p1.x + 3 * m * u * u * p2.x + u * u * u * p3.x,
      y: m * m * m * p0.y + 3 * m * m * u * p1.y + 3 * m * u * u * p2.y + u * u * u * p3.y,
    };
  }

  /**
   * Builds a variable-width calligraphy brush ribbon with 8fps hand-drawn line boil.
   */
  function buildTaperedBrushRibbon(points, minW, maxW, boilSeed = 0) {
    const n = points.length;
    if (n < 2) return [];
    const out = [];
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const prev = points[Math.max(0, i - 1)];
      const next = points[Math.min(n - 1, i + 1)];
      const tx = next.x - prev.x;
      const ty = next.y - prev.y;
      const len = Math.hypot(tx, ty) || 1;
      const nx = -ty / len;
      const ny = tx / len;
      const pressure = Math.sin(u * Math.PI);
      const boil = boilSeed > 0 ? Math.sin(boilSeed * 12.9898 + i * 4.31) * 0.72 : 0;
      const halfW = (minW + (maxW - minW) * Math.pow(pressure, 0.78)) * 0.5;
      out.push({
        left: { x: points[i].x + nx * (halfW + boil), y: points[i].y + ny * (halfW + boil) },
        right: { x: points[i].x - nx * (halfW - boil), y: points[i].y - ny * (halfW - boil) },
      });
    }
    return out;
  }

  /**
   * Renders a Ghibli pressure-tapered ink contour along cubic bezier segments with optional 8fps boil.
   */
  function drawTaperedContour(ctx, segments, color, minW = 1.2, maxW = 4.2, boilSeed = 0) {
    ctx.save();
    ctx.fillStyle = color;
    for (let s = 0; s < segments.length; s++) {
      const [p0, p1, p2, p3] = segments[s];
      const pts = [];
      const steps = 14;
      for (let i = 0; i <= steps; i++) pts.push(evalCubicBezier(p0, p1, p2, p3, i / steps));
      const rib = buildTaperedBrushRibbon(pts, minW, maxW, boilSeed ? boilSeed + s * 3 : 0);
      if (rib.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(rib[0].left.x, rib[0].left.y);
      for (let i = 1; i < rib.length; i++) ctx.lineTo(rib[i].left.x, rib[i].left.y);
      for (let i = rib.length - 1; i >= 0; i--) ctx.lineTo(rib[i].right.x, rib[i].right.y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Real Klaus 2D Volumetric Lighting Presets ('night' | 'sunset' | 'day' | 'campfire').
   */
  function getHybridLightPalette(lighting = 'night') {
    if (lighting === 'sunset' || lighting === 'golden') {
      return {
        rimColor: '#FFE8A0',
        rimAlpha: 0.72,
        rimDirX: 0.85,
        rimDirY: -0.52,
        keyColor: '#FFAC46',
        keyAlpha: 0.34,
        keyDirX: 0.78,
        keyDirY: -0.45,
        shadowTint: '#5E2B3A',
        shadowAlpha: 0.24,
      };
    }
    if (lighting === 'day' || lighting === 'morning') {
      return {
        rimColor: '#FFFBE6',
        rimAlpha: 0.56,
        rimDirX: -0.78,
        rimDirY: -0.62,
        keyColor: '#FFE59E',
        keyAlpha: 0.24,
        keyDirX: -0.72,
        keyDirY: -0.6,
        shadowTint: '#48607A',
        shadowAlpha: 0.16,
      };
    }
    if (lighting === 'campfire' || lighting === 'warmInterior') {
      return {
        rimColor: '#FFD078',
        rimAlpha: 0.76,
        rimDirX: -0.82,
        rimDirY: 0.25,
        keyColor: '#FF9838',
        keyAlpha: 0.42,
        keyDirX: -0.75,
        keyDirY: 0.35,
        shadowTint: '#1D1838',
        shadowAlpha: 0.32,
      };
    }
    // Default 'night': cool crisp moonlight rim from top-right + warm lantern bounce from left!
    return {
      rimColor: '#C8E6FF',
      rimAlpha: 0.76,
      rimDirX: 0.78,
      rimDirY: -0.62,
      keyColor: '#FFB652',
      keyAlpha: 0.34,
      keyDirX: -0.82,
      keyDirY: 0.22,
      shadowTint: '#18244A',
      shadowAlpha: 0.28,
    };
  }

  /**
   * Klaus Volumetric 2D Painting + Wet Pigment Edge Pooling + Gouache Brush Grain.
   * Replaces flat fills so every character piece sits INSIDE real moonlight, sunset, or warm lantern light.
   */
  function klausPaintForm(ctx, pathFn, opts = {}) {
    const fill = opts.fill || '#FAF5EC';
    const hi = opts.hi || adjustHex(fill, 18);
    const shade = opts.shade || adjustHex(fill, -26);
    const pal = getHybridLightPalette(opts.lighting || 'night');
    const radius = opts.radius || 84;
    const seed = opts.seed || 7;

    ctx.save();
    ctx.beginPath();
    pathFn(ctx);

    // 1. Directional sculpted base wash aligned with scene key light
    const gx = pal.keyDirX * radius * 0.72;
    const gy = pal.keyDirY * radius * 0.72;
    const g = ctx.createLinearGradient(gx, gy, -gx, -gy);
    g.addColorStop(0, hi);
    g.addColorStop(0.54, fill);
    g.addColorStop(1, shade);
    ctx.fillStyle = g;
    ctx.fill();

    // 2. Clipped interior painterly passes (textile pattern, gouache grain, wet pooling, Klaus key + rim!)
    ctx.save();
    ctx.clip();

    // Optional woven Indian village textile pattern (gamcha / lungi / plaid)
    if (opts.pattern === 'gamcha' || opts.pattern === 'plaid' || opts.pattern === 'lungi') {
      const step = opts.patternStep || 12;
      const stripe = opts.patternStripe || '#F4EAE0';
      ctx.save();
      ctx.globalAlpha = opts.pattern === 'lungi' ? 0.32 : 0.42;
      ctx.fillStyle = stripe;
      for (let x = -radius * 2; x <= radius * 2; x += step * 2) {
        ctx.fillRect(x, -radius * 2, step * 0.42, radius * 4);
      }
      for (let y = -radius * 2; y <= radius * 2; y += step * 2) {
        ctx.fillRect(-radius * 2, y, radius * 4, step * 0.42);
      }
      ctx.restore();
    }

    // Cached offscreen gouache brush-dab texture
    const pat = ctx.createPattern(getHybridGouacheCanvas(), 'repeat');
    if (pat) {
      ctx.save();
      ctx.globalAlpha = opts.grainAlpha ?? 0.62;
      ctx.fillStyle = pat;
      ctx.fillRect(-radius * 2.2, -radius * 2.2, radius * 4.4, radius * 4.4);
      ctx.restore();
    }

    // Subtle directional painterly gouache strokes
    const rnd = mulberry32(seed * 97 + 19);
    const strokeCount = opts.strokes ?? 8;
    for (let i = 0; i < strokeCount; i++) {
      const sx = (rnd() - 0.5) * radius * 1.45;
      const sy = (rnd() - 0.5) * radius * 1.35;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate((rnd() - 0.5) * 1.1);
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = i % 2 === 0 ? hi : shade;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * (0.14 + rnd() * 0.14), radius * (0.045 + rnd() * 0.04), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Wet-on-wet watercolor pigment edge pooling (concentrates warm/dark pigment at border!)
    ctx.save();
    ctx.strokeStyle = shade;
    ctx.lineWidth = Math.max(4, radius * 0.09);
    ctx.globalAlpha = opts.wetEdge ?? 0.32;
    ctx.beginPath();
    pathFn(ctx);
    ctx.stroke();
    ctx.restore();

    // Klaus Volumetric Key-Light Glow (warm lantern / sunset bounce)
    const kl = ctx.createRadialGradient(
      pal.keyDirX * radius * 0.85,
      pal.keyDirY * radius * 0.85,
      radius * 0.06,
      pal.keyDirX * radius * 0.65,
      pal.keyDirY * radius * 0.65,
      radius * 1.55,
    );
    kl.addColorStop(0, pal.keyColor);
    kl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save();
    ctx.globalAlpha = pal.keyAlpha * (opts.keyMult ?? 1.0);
    ctx.fillStyle = kl;
    ctx.fillRect(-radius * 2.2, -radius * 2.2, radius * 4.4, radius * 4.4);
    ctx.restore();

    // Klaus Volumetric Shadow-Side Cool Ambient Wash
    const sh = ctx.createLinearGradient(-pal.rimDirX * radius, -pal.rimDirY * radius, pal.rimDirX * radius * 0.4, pal.rimDirY * radius * 0.4);
    sh.addColorStop(0, pal.shadowTint);
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = pal.shadowAlpha * (opts.shadowMult ?? 0.85);
    ctx.fillStyle = sh;
    ctx.fillRect(-radius * 2.2, -radius * 2.2, radius * 4.4, radius * 4.4);
    ctx.restore();

    // Klaus Crisp Moonlight / Sunset Rim-Light Edge (shifted inward opposite rim vector!)
    if (opts.rim !== false) {
      ctx.save();
      ctx.translate(-pal.rimDirX * 5.2, -pal.rimDirY * 5.2);
      ctx.strokeStyle = pal.rimColor;
      ctx.lineWidth = opts.rimWidth ?? 7.5;
      ctx.globalAlpha = pal.rimAlpha * (opts.rimMult ?? 0.88);
      ctx.beginPath();
      pathFn(ctx);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore(); // end clip

    // Optional soft tinted contour (when tapered contour isn't drawn separately)
    if (opts.outline) {
      ctx.strokeStyle = opts.outline;
      ctx.lineWidth = opts.outlineW ?? 1.8;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      pathFn(ctx);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Seamless 2-Bone Analytic IK Limb (hip/shoulder -> knee/elbow -> hoof/shoe/rounded hand).
   * Continuous curved muscle rails eliminate ugly internal joint seams!
   */
  function drawSeamlessIKLimb(ctx, root, target, len1, len2, bendDir = 1, opts = {}) {
    const { mid, end } = solve2BoneIK(root, target, len1, len2, bendDir);
    const fill = opts.fill || '#FAF5EC';
    const shade = opts.shade || adjustHex(fill, -22);
    const footFill = opts.footFill || '#4C3B30';
    const inkColor = opts.inkColor !== undefined ? opts.inkColor : 'rgba(84, 56, 36, 0.56)';
    const isHand = !!opts.isHand;
    const wRoot = opts.wRoot ?? (isHand ? 11.5 : 13.0);
    const wMid = opts.wMid ?? (isHand ? 9.0 : 9.4);
    const wEnd = opts.wEnd ?? (isHand ? 7.2 : 6.8);

    const d1x = mid.x - root.x;
    const d1y = mid.y - root.y;
    const l1 = Math.hypot(d1x, d1y) || 1;
    const n1x = -d1y / l1;
    const n1y = d1x / l1;

    const d2x = end.x - mid.x;
    const d2y = end.y - mid.y;
    const l2 = Math.hypot(d2x, d2y) || 1;
    const n2x = -d2y / l2;
    const n2y = d2x / l2;

    let nmx = n1x + n2x;
    let nmy = n1y + n2y;
    const nml = Math.hypot(nmx, nmy) || 1;
    nmx /= nml;
    nmy /= nml;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(root.x + n1x * wRoot, root.y + n1y * wRoot);
    ctx.quadraticCurveTo(mid.x + nmx * wMid, mid.y + nmy * wMid, end.x + n2x * wEnd, end.y + n2y * wEnd);
    ctx.arc(end.x, end.y, wEnd, Math.atan2(n2y, n2x), Math.atan2(-n2y, -n2x), false);
    ctx.quadraticCurveTo(mid.x - nmx * wMid, mid.y - nmy * wMid, root.x - n1x * wRoot, root.y - n1y * wRoot);
    ctx.arc(root.x, root.y, wRoot, Math.atan2(-n1y, -n1x), Math.atan2(n1y, n1x), false);
    ctx.closePath();

    const g = ctx.createLinearGradient(root.x, root.y, end.x, end.y);
    g.addColorStop(0, fill);
    g.addColorStop(1, shade);
    ctx.fillStyle = g;
    ctx.fill();

    if (inkColor) {
      // Pro 2D animation trick: stroke ONLY the two side muscle rails (NOT the hip/shoulder cap!)
      // so the limb merges organically into the torso with ZERO seam cutting across the belly!
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = opts.inkWidth ?? 2.1;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(root.x + n1x * wRoot, root.y + n1y * wRoot);
      ctx.quadraticCurveTo(mid.x + nmx * wMid, mid.y + nmy * wMid, end.x + n2x * wEnd, end.y + n2y * wEnd);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(root.x - n1x * wRoot, root.y - n1y * wRoot);
      ctx.quadraticCurveTo(mid.x - nmx * wMid, mid.y - nmy * wMid, end.x - n2x * wEnd, end.y - n2y * wEnd);
      ctx.stroke();
    }

    // Hoof, sandal/shoe, or rounded storybook hand with thumb!
    if (isHand) {
      ctx.fillStyle = footFill;
      ctx.beginPath();
      ctx.arc(end.x, end.y, opts.handR ?? 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(end.x - bendDir * 7.2, end.y - 3.6, (opts.handR ?? 10.5) * 0.44, 0, Math.PI * 2);
      ctx.fill();
      if (inkColor) {
        ctx.strokeStyle = inkColor;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(end.x, end.y, opts.handR ?? 10.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (opts.noFoot !== true) {
      ctx.fillStyle = footFill;
      ctx.beginPath();
      ctx.ellipse(end.x + (opts.footOffsetX ?? 3), end.y + 3, opts.footW ?? 12.5, opts.footH ?? 7.0, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    return { mid, end };
  }

  /**
   * Pixar-2D Soulful Studio Eye with upper-lid sclera shadow, amber subsurface iris bounce,
   * twin specular catchlights, curved outer lashes, animated glistening tears & dynamic brow acting!
   */
  function hybridStudioEye(ctx, x, y, opts = {}, t = 0) {
    const r = opts.r ?? 15;
    const side = opts.side ?? -1; // -1 = left eye, +1 = right eye
    const emotion = opts.emotion || 'tender';
    const yaw = opts.yaw ?? 0;
    const pitch = opts.pitch ?? 0;
    const lashes = opts.lashes !== false;
    const browCol = opts.browColor || '#4E311B';
    const seed = opts.seed ?? 0;

    // Emotion rig parameters
    let eyeOpenY = 1.0;
    let pupilScale = 1.0;
    let browAngle = 0;
    let browLift = 0;
    let tearLevel = opts.tears ? 1.0 : 0;

    if (emotion === 'sad' || emotion === 'worried') {
      eyeOpenY = 0.92;
      pupilScale = 1.12;
      browAngle = emotion === 'sad' ? -0.34 : -0.26;
      browLift = -3.5;
      tearLevel = opts.tears === false ? 0 : (emotion === 'sad' ? 1.0 : 0.72);
    } else if (emotion === 'fierce' || emotion === 'angry') {
      eyeOpenY = 0.80;
      pupilScale = 0.88;
      browAngle = 0.36;
      browLift = 2.5;
    } else if (emotion === 'joy' || emotion === 'happy') {
      eyeOpenY = 0.94;
      pupilScale = 1.08;
      browAngle = -0.10;
      browLift = -4.2;
    } else if (emotion === 'gasp') {
      eyeOpenY = 1.16;
      pupilScale = 0.78;
      browAngle = -0.16;
      browLift = -6.5;
    } else if (emotion === 'tender' || emotion === 'warm') {
      eyeOpenY = 0.92;
      pupilScale = 1.10;
      browAngle = -0.14;
      browLift = -2.2;
    } else if (emotion === 'stern') {
      eyeOpenY = 0.76;
      pupilScale = 0.90;
      browAngle = 0.22;
      browLift = 1.5;
    }

    const blinkPh = (t * 0.9 + seed * 0.65) % 3.8;
    const blink = emotion === 'sleep'
      ? 1
      : (blinkPh > 3.62 ? Math.sin(((blinkPh - 3.62) / 0.18) * Math.PI) : 0);

    ctx.save();
    ctx.translate(x, y);

    if (emotion === 'sleep' || blink > 0.74) {
      ctx.strokeStyle = '#2B1910';
      ctx.lineWidth = Math.max(2.6, r * 0.24);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.88, 0);
      ctx.quadraticCurveTo(0, r * 0.68, r * 0.88, 0);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const rx = r * 0.96;
    const ry = Math.max(3, r * eyeOpenY * (1 - blink * 0.86));

    // Soft sclera with upper-lid shadow gradient
    const sg = ctx.createLinearGradient(0, -ry, 0, ry);
    sg.addColorStop(0, '#D4CAC0');
    sg.addColorStop(0.28, '#FFFDF9');
    sg.addColorStop(1, '#F8F2E8');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx - 0.7, ry - 0.7, 0, 0, Math.PI * 2);
    ctx.clip();

    const ix = yaw * r * 0.36;
    const iy = pitch * r * 0.24;
    const ir = r * 0.72 * pupilScale;

    // Deep glossy iris + warm amber lower subsurface bounce light
    const ig = ctx.createRadialGradient(ix, iy + ir * 0.32, ir * 0.1, ix, iy, ir);
    ig.addColorStop(0, '#BF7B3C');
    ig.addColorStop(0.54, '#4B2B17');
    ig.addColorStop(1, '#1A0D07');
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.ellipse(ix, iy, ir * 0.92, ir, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp pupil
    ctx.fillStyle = '#0F0806';
    ctx.beginPath();
    ctx.ellipse(ix, iy, ir * 0.45, ir * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();

    // Twin Pixar-2D specular catchlights!
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(ix - ir * 0.32, iy - ir * 0.34, ir * 0.27, ir * 0.21, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ix + ir * 0.26, iy + ir * 0.22, ir * 0.11, 0, Math.PI * 2);
    ctx.fill();

    // Shimmering tear pool along lower eyelid
    if (tearLevel > 0.2) {
      const shimmer = 0.65 + Math.sin(t * 5.2 + side) * 0.22;
      ctx.fillStyle = `rgba(202, 236, 255, ${(tearLevel * shimmer * 0.82).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(0, ry * 0.64, rx * 0.78, ry * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Falling glistening teardrop on sad/worried close-ups!
    if (tearLevel > 0.55) {
      const dropP = (t * 0.58 + (side > 0 ? 0.45 : 0)) % 1;
      const dy = ry + dropP * (r * 1.9);
      const da = Math.sin(dropP * Math.PI);
      ctx.save();
      ctx.globalAlpha = da * tearLevel * 0.92;
      ctx.fillStyle = '#D4F0FF';
      ctx.beginPath();
      ctx.moveTo(side * rx * 0.48, dy - r * 0.42);
      ctx.quadraticCurveTo(side * rx * 0.48 + r * 0.32, dy + r * 0.14, side * rx * 0.48, dy + r * 0.3);
      ctx.quadraticCurveTo(side * rx * 0.48 - r * 0.32, dy + r * 0.14, side * rx * 0.48, dy - r * 0.42);
      ctx.fill();
      ctx.restore();
    }

    // Thick expressive upper lash line
    ctx.strokeStyle = '#25150D';
    ctx.lineWidth = Math.max(2.6, r * 0.24);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    // Delicate curved outer eyelashes
    if (lashes) {
      ctx.lineWidth = Math.max(1.8, r * 0.14);
      for (let i = 0; i < 3; i++) {
        const a = side > 0 ? -0.25 - i * 0.22 : Math.PI + 0.25 + i * 0.22;
        const bx = Math.cos(a) * rx;
        const by = Math.sin(a) * ry;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + side * (r * 0.36 + i * 1.2), by - r * 0.18 - i * 1.6);
        ctx.stroke();
      }
    }

    // Dynamic curved eyebrow
    ctx.save();
    ctx.translate(0, -ry - r * 0.42 + browLift);
    ctx.rotate(side * browAngle);
    ctx.strokeStyle = browCol;
    ctx.lineWidth = Math.max(3.2, r * 0.28);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.82, 1.5);
    ctx.quadraticCurveTo(0, -r * 0.34, r * 0.82, 1.5);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  /**
   * V14 COMBINED HYBRID MASTER QUADRUPED (9.9/10)
   * Fuses: Sculpted Bezier Anatomy + 2.5D Live2D Head Parallax + Seamless 2-Bone IK Legs +
   * Pressure-Tapered 8fps Boil Ink + Secondary Follow-Through Lag + Klaus Volumetric Lighting + Pixar-2D Eyes!
   */
  function hybridQuadruped(ctx, opts = {}, t = 0) {
    const sp = opts.species || 'goat';
    const isKid = sp === 'kid';
    const x = opts.x ?? 360;
    const y = opts.y ?? 780;
    const scale = opts.scale ?? (isKid ? 0.72 : 1.0);
    const dir = opts.dir ?? -1; // -1 = head left, +1 = head right
    const pose = opts.pose || 'stand'; // stand | walk | run | gallop | chew | sleepCurl | push | nuzzle
    const emotion = opts.emotion || (isKid ? 'happy' : 'worried');
    const lighting = opts.lighting || 'night';
    const lookX = opts.lookX ?? 0;
    const lookY = opts.lookY ?? 0;
    const seed = opts.seed ?? 11;
    const boilSeed = opts.boil === false ? 0 : (Math.floor(t * 8) + 1 + seed);

    const coat = opts.coat || (sp === 'fox' ? '#D8682C' : sp === 'deer' ? '#B88450' : sp === 'dog' ? '#C89862' : sp === 'lion' ? '#D49B44' : '#FAF6EE');
    const coatHi = adjustHex(coat, 16);
    const coatShade = adjustHex(coat, -24);
    const farLegCol = opts.farLegColor || adjustHex(coat, -20);
    const hoofColor = opts.hoofColor || (sp === 'dog' || sp === 'cat' || sp === 'fox' || sp === 'lion' ? adjustHex(coat, -30) : '#4A362A');
    const spotColor = opts.spotColor !== undefined ? opts.spotColor : (sp === 'goat' ? '#C68646' : sp === 'cow' ? '#3B2D26' : null);
    const headPatch = opts.headPatch !== undefined ? opts.headPatch : (sp === 'goat' ? '#C28242' : null);
    const hasHorns = opts.horns !== undefined ? opts.horns : (sp === 'goat' || sp === 'cow' || sp === 'deer');
    const hasBeard = opts.beard !== undefined ? opts.beard : (sp === 'goat');
    const hasFluff = opts.fluff !== undefined ? opts.fluff : isKid;
    const hasBell = !!opts.bell;
    const hasCollar = !!opts.collar || hasBell;
    const collarColor = opts.collarColor || '#D6382E';
    const inkCol = opts.inkColor || '#563B27';

    const breath = Math.sin(t * 2.6 + seed) * 2.6;
    const isMoving = pose === 'walk' || pose === 'run' || pose === 'gallop';
    const spd = pose === 'walk' ? 6.4 : 11.5;
    const stride = t * spd + seed;
    const tLag = t - 0.14; // secondary follow-through lag!
    const bob = isMoving ? Math.abs(Math.sin(stride)) * (pose === 'walk' ? -6 : -14) : 0;
    const pitchBody = isMoving ? Math.sin(stride) * (pose === 'walk' ? 0.035 : 0.095) : (pose === 'push' ? 0.08 : pose === 'chew' ? 0.06 : 0);

    // Live2D 2.5D head yaw & pitch (alive subtle search + explicit lookX/lookY)
    const yaw = Math.max(-1, Math.min(1, lookX + Math.sin(t * 1.6 + seed) * 0.18));
    const pitch = Math.max(-1, Math.min(1, lookY + Math.cos(t * 1.2 + seed) * 0.10));

    ctx.save();
    ctx.translate(x, y);

    // Grounded soft contact shadow
    ctx.save();
    ctx.fillStyle = lighting === 'night' ? 'rgba(10, 14, 30, 0.42)' : 'rgba(26, 18, 14, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 6, (pose === 'sleepCurl' ? 88 : 114) * scale, 16 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.scale(scale, scale);

    // SPECIAL POSE: Curled-up sleeping animal (full Klaus rim + tapered boil ink + Pixar-2D sleeping face!)
    if (pose === 'sleepCurl') {
      ctx.save();
      ctx.scale(dir, 1);
      const curlSegs = [
        [{ x: -78, y: -12 }, { x: -84, y: -64 }, { x: -12, y: -76 }, { x: 46, y: -52 }],
        [{ x: 46, y: -52 }, { x: 86, y: -32 }, { x: 80, y: 12 }, { x: 24, y: 12 }],
        [{ x: 24, y: 12 }, { x: -24, y: 14 }, { x: -72, y: 14 }, { x: -78, y: -12 }],
      ];
      klausPaintForm(ctx, (c) => {
        c.moveTo(-78, -12);
        for (const [, p1, p2, p3] of curlSegs) c.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
        c.closePath();
      }, { fill: coat, hi: coatHi, shade: coatShade, lighting, radius: 92, seed });
      drawTaperedContour(ctx, curlSegs, inkCol, 1.3, 4.0, boilSeed);
      ctx.restore();

      // Resting curled head with peaceful closed eyes
      ctx.save();
      ctx.translate(dir * 34, -34 + breath * 0.5);
      const headSegs = [
        [{ x: 0, y: -36 }, { x: 34, y: -36 }, { x: 38, y: 0 }, { x: 26, y: 24 }],
        [{ x: 26, y: 24 }, { x: 14, y: 38 }, { x: -14, y: 38 }, { x: -26, y: 24 }],
        [{ x: -26, y: 24 }, { x: -38, y: 0 }, { x: -34, y: -36 }, { x: 0, y: -36 }],
      ];
      klausPaintForm(ctx, (c) => {
        c.moveTo(0, -36);
        for (const [, p1, p2, p3] of headSegs) c.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
        c.closePath();
      }, { fill: coat, hi: coatHi, shade: coatShade, lighting, radius: 46, seed: seed + 5 });
      drawTaperedContour(ctx, headSegs, inkCol, 1.1, 3.4, boilSeed + 4);
      hybridStudioEye(ctx, -14, -2, { r: 10.5, side: -1, emotion: 'sleep', seed }, t);
      hybridStudioEye(ctx, 14, -2, { r: 10.5, side: 1, emotion: 'sleep', seed }, t);
      ctx.strokeStyle = '#583A2A';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7, 16);
      ctx.quadraticCurveTo(0, 22, 7, 16);
      ctx.stroke();
      ctx.restore();
      ctx.restore();
      return;
    }

    // === STANDING / WALKING / GALLOPING / PUSHING / CHEWING RIG ===
    ctx.save();
    ctx.translate(0, -108 + bob);
    ctx.rotate(dir * pitchBody);

    // 1. FAR PAIR OF SEAMLESS 2-BONE IK LEGS
    const liftAmp = pose === 'walk' ? 22 : isMoving ? 34 : 0;
    const reachAmp = pose === 'walk' ? 32 : isMoving ? 54 : 0;
    const legFarBack = isMoving
      ? { x: dir * (-62 + Math.cos(stride + 0.5) * reachAmp), y: 106 - Math.max(0, Math.sin(stride + 0.5)) * liftAmp }
      : { x: dir * -64, y: 106 };
    const legFarFront = isMoving
      ? { x: dir * (48 + Math.cos(stride + Math.PI) * reachAmp), y: 106 - Math.max(0, Math.sin(stride + Math.PI)) * liftAmp }
      : { x: dir * (pose === 'push' ? 68 : 48), y: 106 };

    drawSeamlessIKLimb(ctx, { x: dir * -56, y: 24 }, legFarBack, 46, 44, -dir, {
      fill: farLegCol, hoofColor, footFill: hoofColor, inkColor: 'rgba(84, 56, 36, 0.48)',
    });
    drawSeamlessIKLimb(ctx, { x: dir * 48, y: 20 }, legFarFront, 46, 44, dir, {
      fill: farLegCol, footFill: hoofColor, inkColor: 'rgba(84, 56, 36, 0.48)',
    });

    // 2. SECONDARY-LAGGING TAIL
    ctx.save();
    ctx.translate(dir * -94, -18 + breath * 0.4);
    ctx.rotate(dir * (-0.52 + Math.sin(tLag * (isMoving ? 10 : 3.4) + seed) * 0.24));
    klausPaintForm(ctx, (c) => {
      c.moveTo(0, 0);
      c.bezierCurveTo(-dir * 16, -24, -dir * 34, -36, -dir * 24, -46);
      c.bezierCurveTo(-dir * 10, -40, 2, -16, 8, 8);
      c.closePath();
    }, { fill: coat, hi: coatHi, shade: coatShade, lighting, radius: 42, seed: seed + 1 });
    ctx.restore();

    // 3. SCULPTED ORGANIC BEZIER TORSO (Klaus volumetric paint + tapered 8fps boil ink!)
    ctx.save();
    ctx.scale(dir, 1);
    const torsoSegs = [
      [{ x: -94, y: -14 }, { x: -98, y: -56 }, { x: -34, y: -62 }, { x: 24, y: -56 }],
      [{ x: 24, y: -56 }, { x: 76, y: -52 }, { x: 96, y: -16 }, { x: 82, y: 22 }],
      [{ x: 82, y: 22 }, { x: 54, y: 44 }, { x: -50, y: 44 }, { x: -84, y: 24 }],
      [{ x: -84, y: 24 }, { x: -98, y: 12 }, { x: -96, y: -4 }, { x: -94, y: -14 }],
    ];
    klausPaintForm(ctx, (c) => {
      c.moveTo(-94, -14);
      for (const [, p1, p2, p3] of torsoSegs) c.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
      c.closePath();
    }, { fill: coat, hi: coatHi, shade: coatShade, lighting, radius: 108, seed: seed + 2 });

    // Optional warm organic coat spot clipped smoothly inside torso!
    if (spotColor) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-94, -14);
      for (const [, p1, p2, p3] of torsoSegs) ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
      ctx.closePath();
      ctx.clip();
      klausPaintForm(ctx, (c) => {
        c.ellipse(-46, -12, 42, 26, -0.22, 0, Math.PI * 2);
      }, { fill: spotColor, hi: adjustHex(spotColor, 20), shade: adjustHex(spotColor, -24), lighting, radius: 46, seed: seed + 3, rim: false });
      ctx.restore();
    }

    drawTaperedContour(ctx, torsoSegs, inkCol, 1.4, 4.4, boilSeed);
    ctx.restore();

    // 4. NEAR PAIR OF SEAMLESS 2-BONE IK LEGS
    const legNearBack = isMoving
      ? { x: dir * (-42 + Math.cos(stride + Math.PI + 0.4) * reachAmp), y: 108 - Math.max(0, Math.sin(stride + Math.PI + 0.4)) * liftAmp }
      : { x: dir * -44, y: 108 };
    const legNearFront = isMoving
      ? { x: dir * (66 + Math.cos(stride) * reachAmp), y: 108 - Math.max(0, Math.sin(stride)) * liftAmp }
      : { x: dir * (pose === 'push' ? 86 : 64), y: 108 };

    drawSeamlessIKLimb(ctx, { x: dir * -46, y: 26 }, legNearBack, 48, 44, -dir, {
      fill: coat, footFill: hoofColor, inkColor: 'rgba(84, 56, 36, 0.62)',
    });
    drawSeamlessIKLimb(ctx, { x: dir * 60, y: 22 }, legNearFront, 48, 44, dir, {
      fill: coat, footFill: hoofColor, inkColor: 'rgba(84, 56, 36, 0.62)',
    });

    // 5. RED COLLAR + SECONDARY-LAGGING GOLDEN BELL
    if (hasCollar) {
      ctx.save();
      ctx.translate(dir * 78, -42 + breath * 0.5);
      ctx.strokeStyle = collarColor;
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-dir * 16, -6);
      ctx.quadraticCurveTo(0, 12, dir * 18, 4);
      ctx.stroke();

      if (hasBell) {
        const ringAng = opts.bellRing
          ? Math.sin(t * 16) * 0.42
          : Math.sin(tLag * (isMoving ? 10 : 3.5)) * 0.18;
        ctx.translate(dir * 4, 14);
        ctx.rotate(ringAng);
        const bg = ctx.createRadialGradient(-3, -2, 2, 0, 5, 16);
        bg.addColorStop(0, '#FFF5AE');
        bg.addColorStop(0.55, '#EAB22B');
        bg.addColorStop(1, '#9E6B12');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(-10, -4);
        ctx.quadraticCurveTo(-14, 14, -15, 16);
        ctx.lineTo(15, 16);
        ctx.quadraticCurveTo(14, 14, 10, -4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#6A440C';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#7A4D0D';
        ctx.beginPath();
        ctx.arc(0, 17, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. EXPRESSIVE 2.5D LIVE2D HEAD (UN-MIRRORED FOR NATURAL FACE & PARALLAX READING!)
    const headBaseX = dir * (pose === 'chew' ? 112 : pose === 'nuzzle' ? 102 : 94);
    const headBaseY = (pose === 'chew' ? -36 : pose === 'nuzzle' ? -58 : -84) + breath + (pose === 'chew' ? Math.sin(t * 9) * 5 : 0);
    ctx.save();
    ctx.translate(headBaseX, headBaseY);
    ctx.rotate(yaw * 0.12 + (pose === 'nuzzle' ? dir * 0.18 : 0));

    // Curved sculpted horns shifting in 2.5D depth (-0.35)
    if (hasHorns) {
      const hL = project25DParallax(-20, -48, -0.35, yaw, pitch, 14, 8);
      const hR = project25DParallax(20, -48, -0.35, yaw, pitch, 14, 8);
      for (const [hp, s] of [[hL, -1], [hR, 1]]) {
        klausPaintForm(ctx, (c) => {
          c.moveTo(hp.x - s * 7, hp.y + 8);
          c.quadraticCurveTo(hp.x + s * 8, hp.y - 26, hp.x + s * 22, hp.y - 36);
          c.quadraticCurveTo(hp.x + s * 16, hp.y - 16, hp.x + s * 6, hp.y + 10);
          c.closePath();
        }, { fill: '#D9CBAE', hi: '#F6EEDD', shade: '#998766', lighting, radius: 34, seed: seed + 12, outline: 'rgba(84, 58, 36, 0.55)', outlineW: 1.5 });
      }
    }

    // Secondary-lagging floppy ears (-0.48 z-depth)
    const earWag = Math.sin(tLag * (isMoving ? 9.5 : 2.6) + seed) * 0.16;
    const eL = project25DParallax(-48, -14, -0.48, yaw, pitch, 14, 8);
    const eR = project25DParallax(48, -14, -0.48, yaw, pitch, 14, 8);
    for (const [ep, s] of [[eL, -1], [eR, 1]]) {
      ctx.save();
      ctx.translate(ep.x, ep.y);
      ctx.rotate(s * (0.48 + earWag));
      klausPaintForm(ctx, (c) => c.ellipse(s * 18, 0, 26, 13, 0, 0, Math.PI * 2), {
        fill: coat, hi: coatHi, shade: coatShade, lighting, radius: 32, seed: seed + 14, outline: 'rgba(86, 58, 38, 0.52)', outlineW: 1.6,
      });
      ctx.fillStyle = 'rgba(232, 162, 152, 0.72)';
      ctx.beginPath();
      ctx.ellipse(s * 17, 2, 15, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Sculpted Head Contour (Klaus volumetric paint + tapered 8fps boil ink)
    const headSegs = [
      [{ x: 0, y: -56 }, { x: 48, y: -56 }, { x: 54, y: -6 }, { x: 38, y: 28 }],
      [{ x: 38, y: 28 }, { x: 26, y: 54 }, { x: -26, y: 54 }, { x: -38, y: 28 }],
      [{ x: -38, y: 28 }, { x: -54, y: -6 }, { x: -48, y: -56 }, { x: 0, y: -56 }],
    ];
    klausPaintForm(ctx, (c) => {
      c.moveTo(0, -56);
      for (const [, p1, p2, p3] of headSegs) c.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
      c.closePath();
    }, { fill: coat, hi: coatHi, shade: coatShade, lighting, radius: 64, seed: seed + 16 });

    // Optional goat beard or cute baby kid head fluff
    if (hasBeard) {
      const bp = project25DParallax(0, 52, 0.85, yaw, pitch, 14, 8);
      klausPaintForm(ctx, (c) => {
        c.moveTo(bp.x - 10, bp.y - 4);
        c.quadraticCurveTo(bp.x, bp.y + 22, bp.x + 10, bp.y - 4);
        c.closePath();
      }, { fill: coat, hi: coatHi, shade: coatShade, lighting, radius: 24, seed: seed + 17 });
    } else if (hasFluff) {
      const fp = project25DParallax(0, -56, 0.35, yaw, pitch, 12, 8);
      klausPaintForm(ctx, (c) => {
        c.moveTo(fp.x - 18, fp.y + 6);
        c.quadraticCurveTo(fp.x - 6, fp.y - 18, fp.x + 4, fp.y - 4);
        c.quadraticCurveTo(fp.x + 14, fp.y - 16, fp.x + 20, fp.y + 6);
        c.closePath();
      }, { fill: coatHi, hi: '#FFFFFF', shade: coatShade, lighting, radius: 26, seed: seed + 18 });
    }

    // Chestnut forehead patch shifted in 2.5D inside head clip
    if (headPatch) {
      const patchP = project25DParallax(18, -30, 0.42, yaw, pitch, 16, 10);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, -56);
      for (const [, p1, p2, p3] of headSegs) ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
      ctx.closePath();
      ctx.clip();
      klausPaintForm(ctx, (c) => c.ellipse(patchP.x, patchP.y, 32, 26, 0.25, 0, Math.PI * 2), {
        fill: headPatch, hi: adjustHex(headPatch, 20), shade: adjustHex(headPatch, -26), lighting, radius: 36, seed: seed + 19, rim: false,
      });
      ctx.restore();
    }

    drawTaperedContour(ctx, headSegs, inkCol, 1.2, 4.2, boilSeed + 7);

    // 2.5D Parallax Facial Features (eyes at +0.72, snout at +1.18!)
    const eyeL = project25DParallax(-20, -10, 0.72, yaw, pitch, 16, 10);
    const eyeR = project25DParallax(20, -10, 0.72, yaw, pitch, 16, 10);
    const snout = project25DParallax(0, 24, 1.18, yaw, pitch, 16, 10);

    // Warm subsurface rosy cheeks
    const blushA = emotion === 'tender' || emotion === 'joy' || emotion === 'happy' ? 0.42 : emotion === 'sad' ? 0.34 : 0.22;
    ctx.fillStyle = `rgba(244, 138, 142, ${blushA})`;
    ctx.beginPath();
    ctx.ellipse(eyeL.x - 8, eyeL.y + 24, 11.5, 6.5, 0, 0, Math.PI * 2);
    ctx.ellipse(eyeR.x + 8, eyeR.y + 24, 11.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    hybridStudioEye(ctx, eyeL.x, eyeL.y, { r: 14.5, side: -1, emotion, yaw, pitch, lashes: !isKid || opts.lashes !== false, tears: opts.tears, seed }, t);
    hybridStudioEye(ctx, eyeR.x, eyeR.y, { r: 14.5, side: 1, emotion, yaw, pitch, lashes: !isKid || opts.lashes !== false, tears: opts.tears, seed }, t);

    // Sculpted nostrils + morphing expressive mouth!
    ctx.fillStyle = '#4E352B';
    ctx.beginPath();
    ctx.ellipse(snout.x - 7, snout.y - 3, 2.8, 3.6, -0.3, 0, Math.PI * 2);
    ctx.ellipse(snout.x + 7, snout.y - 3, 2.8, 3.6, 0.3, 0, Math.PI * 2);
    ctx.fill();

    if (emotion === 'joy' || emotion === 'happy') {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(snout.x - 13, snout.y + 10);
      ctx.quadraticCurveTo(snout.x, snout.y + 13, snout.x + 13, snout.y + 10);
      ctx.quadraticCurveTo(snout.x + 9, snout.y + 24, snout.x, snout.y + 24);
      ctx.quadraticCurveTo(snout.x - 9, snout.y + 24, snout.x - 13, snout.y + 10);
      ctx.closePath();
      ctx.fillStyle = '#6A211D';
      ctx.fill();
      ctx.clip();
      ctx.fillStyle = '#EB7C82';
      ctx.beginPath();
      ctx.ellipse(snout.x, snout.y + 22, 7.5, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#4A2E22';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(snout.x - 13, snout.y + 10);
      ctx.quadraticCurveTo(snout.x, snout.y + 24, snout.x + 13, snout.y + 10);
      ctx.stroke();
    } else if (emotion === 'gasp' || emotion === 'fierce' || emotion === 'angry') {
      ctx.fillStyle = '#521B19';
      ctx.beginPath();
      ctx.ellipse(snout.x, snout.y + 14, 9.5, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E67A80';
      ctx.beginPath();
      ctx.ellipse(snout.x, snout.y + 18, 5.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const curve = emotion === 'sad' || emotion === 'worried' ? -9 : 8;
      ctx.strokeStyle = '#4A2E22';
      ctx.lineWidth = 3.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(snout.x - 10, snout.y + 14);
      ctx.quadraticCurveTo(snout.x, snout.y + 14 + curve, snout.x + 10, snout.y + 14);
      ctx.stroke();
    }

    ctx.restore(); // end head
    ctx.restore(); // end body
    ctx.restore(); // end root
  }

  /**
   * V14 COMBINED HYBRID MASTER HUMAN (9.9/10)
   * Supports Indian village heroes, children, elders, and stern villains (e.g. Kasai) with:
   * Seamless 2-Bone IK limbs + Rounded Hands with Thumbs + 2.5D Live2D Head & Tousled Hair Tufts +
   * Tapered 8fps Boil Ink + Secondary-Lagging Scarf/Gamcha + Klaus Volumetric Lighting + Pixar-2D Eyes!
   */
  function hybridHuman(ctx, opts = {}, t = 0) {
    const x = opts.x ?? 260;
    const y = opts.y ?? 790;
    const scale = opts.scale ?? 1.0;
    const pose = opts.pose || 'stand'; // stand | angryStance | sleepCrossLegged | walk | run | celebrate
    const emotion = opts.emotion || (pose === 'sleepCrossLegged' ? 'sleep' : pose === 'angryStance' ? 'angry' : 'warm');
    const lighting = opts.lighting || 'day';
    const seed = opts.seed ?? 5;
    const boilSeed = opts.boil === false ? 0 : (Math.floor(t * 8) + 1 + seed);

    const skin = opts.skin || '#B67B4E';
    const skinHi = adjustHex(skin, 22);
    const skinShade = adjustHex(skin, -28);
    const tunicColor = opts.tunicColor || '#DF9236';
    const sashColor = opts.sashColor || '#CC3A2E';
    const lungiColor = opts.lungiColor || '#465878';
    const hairColor = opts.hairColor || '#261A16';
    const useLungiPattern = opts.lungiPattern !== false && !!opts.lungiColor;
    const mustache = !!opts.mustache;
    const earrings = !!opts.earrings;
    const headband = !!opts.headband;
    const inkCol = opts.inkColor || '#4A2B18';

    const breath = Math.sin(t * (pose === 'sleepCrossLegged' ? 1.8 : 2.8) + seed) * 2.5;
    const isMoving = pose === 'walk' || pose === 'run';
    const stride = t * (pose === 'run' ? 9.5 : 6.2) + seed;
    const tLag = t - 0.14;
    const yaw = Math.max(-1, Math.min(1, (opts.lookX ?? 0) + Math.sin(t * 1.4 + seed) * 0.16));
    const pitch = Math.max(-1, Math.min(1, (opts.lookY ?? 0) + Math.cos(t * 1.1 + seed) * 0.08));

    ctx.save();
    ctx.translate(x, y);

    // Grounded contact shadow
    ctx.fillStyle = lighting === 'night' ? 'rgba(10, 14, 30, 0.44)' : 'rgba(24, 16, 12, 0.30)';
    ctx.beginPath();
    ctx.ellipse(0, 6, (pose === 'sleepCrossLegged' ? 114 : pose === 'angryStance' ? 104 : 82) * scale, 16 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(scale, scale);

    // 1. LOWER BODY: Cross-Legged Sleeping Lungi OR Seamless 2-Bone IK Standing/Running Legs
    let torsoY = -148;
    let torsoTilt = 0;

    if (pose === 'sleepCrossLegged') {
      torsoY = -74;
      torsoTilt = 0.07 + Math.sin(t * 1.8) * 0.025;
      const cushionSegs = [
        [{ x: -104, y: -2 }, { x: -116, y: -38 }, { x: -64, y: -68 }, { x: 0, y: -70 }],
        [{ x: 0, y: -70 }, { x: 64, y: -68 }, { x: 116, y: -38 }, { x: 104, y: -2 }],
        [{ x: 104, y: -2 }, { x: 48, y: 14 }, { x: -48, y: 14 }, { x: -104, y: -2 }],
      ];
      klausPaintForm(ctx, (c) => {
        c.moveTo(-104, -2);
        for (const [, p1, p2, p3] of cushionSegs) c.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
        c.closePath();
      }, {
        fill: lungiColor, lighting, radius: 116, seed: seed + 1,
        pattern: 'lungi', patternStripe: '#F4E8DC', patternStep: 11,
      });
      drawTaperedContour(ctx, cushionSegs, inkCol, 1.3, 4.0, boilSeed);
    } else {
      const footL = isMoving
        ? { x: -24 + Math.cos(stride) * 38, y: -4 - Math.max(0, Math.sin(stride)) * 24 }
        : pose === 'angryStance' ? { x: -34, y: -4 } : { x: -24, y: -4 };
      const footR = isMoving
        ? { x: 24 + Math.cos(stride + Math.PI) * 38, y: -4 - Math.max(0, Math.sin(stride + Math.PI)) * 24 }
        : pose === 'angryStance' ? { x: 34, y: -4 } : { x: 24, y: -4 };

      drawSeamlessIKLimb(ctx, { x: -22, y: -96 }, footL, 50, 48, 1, {
        fill: lungiColor, footFill: '#5C341C', inkColor: 'rgba(64, 38, 22, 0.58)', wRoot: 16, wMid: 13, wEnd: 10,
      });
      drawSeamlessIKLimb(ctx, { x: 22, y: -96 }, footR, 50, 48, 1, {
        fill: lungiColor, footFill: '#5C341C', inkColor: 'rgba(64, 38, 22, 0.58)', wRoot: 16, wMid: 13, wEnd: 10,
      });

      // Optional draped checkered lungi wrap over hips
      if (useLungiPattern) {
        const lungiSegs = [
          [{ x: -48, y: -116 }, { x: -16, y: -120 }, { x: 16, y: -120 }, { x: 48, y: -116 }],
          [{ x: 48, y: -116 }, { x: 56, y: -76 }, { x: 54, y: -46 }, { x: 46, y: -26 }],
          [{ x: 46, y: -26 }, { x: 16, y: -20 }, { x: -16, y: -20 }, { x: -46, y: -26 }],
          [{ x: -46, y: -26 }, { x: -54, y: -46 }, { x: -56, y: -76 }, { x: -48, y: -116 }],
        ];
        klausPaintForm(ctx, (c) => {
          c.moveTo(-48, -116);
          for (const [, p1, p2, p3] of lungiSegs) c.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
          c.closePath();
        }, { fill: lungiColor, lighting, radius: 66, seed: seed + 2, pattern: 'lungi', patternStripe: '#F4E8DC', patternStep: 10 });
        drawTaperedContour(ctx, lungiSegs, inkCol, 1.2, 3.8, boilSeed + 2);
      }
    }

    // 2. UPPER TORSO + SEAMLESS 2-BONE IK ARMS + LAGGING GAMCHA/SCARF + 2.5D HEAD
    ctx.save();
    ctx.translate(0, torsoY + breath);
    ctx.rotate(torsoTilt);

    // Sculpted Kurta / Tunic Torso
    const kurtaSegs = [
      [{ x: -44, y: -56 }, { x: -14, y: -64 }, { x: 14, y: -64 }, { x: 44, y: -56 }],
      [{ x: 44, y: -56 }, { x: 58, y: -18 }, { x: 58, y: 24 }, { x: 50, y: 48 }],
      [{ x: 50, y: 48 }, { x: 16, y: 56 }, { x: -16, y: 56 }, { x: -50, y: 48 }],
      [{ x: -50, y: 48 }, { x: -58, y: 24 }, { x: -58, y: -18 }, { x: -44, y: -56 }],
    ];
    klausPaintForm(ctx, (c) => {
      c.moveTo(-44, -56);
      for (const [, p1, p2, p3] of kurtaSegs) c.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
      c.closePath();
    }, { fill: tunicColor, lighting, radius: 68, seed: seed + 3 });
    drawTaperedContour(ctx, kurtaSegs, inkCol, 1.3, 4.2, boilSeed + 3);

    // Seamless 2-Bone IK Expressive Arms with Rounded Hands & Thumbs!
    const handL = pose === 'celebrate' || emotion === 'joy' || emotion === 'gasp'
      ? { x: -82, y: -58 + Math.sin(t * 6) * 8 }
      : pose === 'angryStance'
        ? { x: -72, y: 12 }
        : pose === 'sleepCrossLegged'
          ? { x: -34, y: 42 }
          : { x: -66 + (isMoving ? Math.sin(stride) * 28 : 0), y: 30 };
    const handR = pose === 'celebrate' || emotion === 'joy'
      ? { x: 82, y: -60 + Math.cos(t * 6) * 8 }
      : pose === 'angryStance'
        ? { x: 86, y: -38 + Math.sin(t * 7) * 6 }
        : pose === 'sleepCrossLegged'
          ? { x: 34, y: 42 }
          : { x: 66 - (isMoving ? Math.sin(stride) * 28 : 0), y: 30 };

    drawSeamlessIKLimb(ctx, { x: -44, y: -38 }, handL, 42, 38, -1, {
      fill: adjustHex(tunicColor, -8), footFill: skin, inkColor: 'rgba(66, 38, 22, 0.58)', isHand: true, wRoot: 13, wMid: 10.5, wEnd: 8.5, handR: 11,
    });
    drawSeamlessIKLimb(ctx, { x: 44, y: -38 }, handR, 42, 38, 1, {
      fill: adjustHex(tunicColor, -8), footFill: skin, inkColor: 'rgba(66, 38, 22, 0.58)', isHand: true, wRoot: 13, wMid: 10.5, wEnd: 8.5, handR: 11,
    });

    // Secondary-Lagging Woven Gamcha / Flowing Crimson Scarf
    ctx.save();
    ctx.translate(0, -50);
    ctx.rotate(Math.sin(tLag * (isMoving ? 9 : 2.8) + seed) * 0.12);
    klausPaintForm(ctx, (c) => {
      c.moveTo(-36, 0);
      c.quadraticCurveTo(0, 18, 36, 0);
      c.quadraticCurveTo(54, 30, 66, 62);
      c.quadraticCurveTo(44, 68, 30, 38);
      c.quadraticCurveTo(0, 30, -36, 14);
      c.closePath();
    }, { fill: sashColor, lighting, radius: 56, seed: seed + 4, pattern: 'gamcha', patternStripe: '#F6E8D8', patternStep: 9 });
    ctx.restore();

    // 3. SCULPTED 2.5D LIVE2D EXPRESSIVE HEAD
    ctx.save();
    ctx.translate(0, -114 + (pose === 'sleepCrossLegged' ? 14 : 0));
    ctx.rotate(yaw * 0.1 + (pose === 'sleepCrossLegged' ? 0.14 : 0));

    // Ears at -0.5 z-depth (plus optional gold earrings!)
    const earL = project25DParallax(-50, 4, -0.5, yaw, pitch, 14, 8);
    const earR = project25DParallax(50, 4, -0.5, yaw, pitch, 14, 8);
    for (const ep of [earL, earR]) {
      klausPaintForm(ctx, (c) => c.ellipse(ep.x, ep.y, 11, 16, 0, 0, Math.PI * 2), {
        fill: skin, hi: skinHi, shade: skinShade, lighting, radius: 22, seed: seed + 5,
      });
      if (earrings) {
        ctx.strokeStyle = '#F2C13A';
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.arc(ep.x, ep.y + 15, 5.2, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Sculpted Face Silhouette
    const faceSegs = [
      [{ x: 0, y: -60 }, { x: 52, y: -60 }, { x: 56, y: -6 }, { x: 46, y: 34 }],
      [{ x: 46, y: 34 }, { x: 32, y: 60 }, { x: -32, y: 60 }, { x: -46, y: 34 }],
      [{ x: -46, y: 34 }, { x: -56, y: -6 }, { x: -52, y: -60 }, { x: 0, y: -60 }],
    ];
    klausPaintForm(ctx, (c) => {
      c.moveTo(0, -60);
      for (const [, p1, p2, p3] of faceSegs) c.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
      c.closePath();
    }, { fill: skin, hi: skinHi, shade: skinShade, lighting, radius: 66, seed: seed + 6, rimWidth: 4.5, rimMult: 0.52 });
    drawTaperedContour(ctx, faceSegs, inkCol, 1.2, 4.0, boilSeed + 11);

    // Organic Tousled Storybook Hair Tufts shifting in 2.5D (+0.38 z-depth!)
    const hairP = project25DParallax(0, 0, 0.38, yaw, pitch, 14, 8);
    klausPaintForm(ctx, (c) => {
      c.moveTo(-54 + hairP.x * 0.4, -8);
      c.bezierCurveTo(-64, -44, -52, -74, -24 + hairP.x * 0.3, -70);
      c.quadraticCurveTo(-10 + hairP.x * 0.4, -88, 6 + hairP.x * 0.4, -70);
      c.quadraticCurveTo(24 + hairP.x * 0.4, -84, 36 + hairP.x * 0.4, -62);
      c.bezierCurveTo(62, -56, 62, -32, 54 + hairP.x * 0.4, -8);
      c.quadraticCurveTo(42 + hairP.x * 0.7, -34, 26 + hairP.x, -26);
      c.quadraticCurveTo(10 + hairP.x, -42, -3 + hairP.x, -24);
      c.quadraticCurveTo(-18 + hairP.x, -38, -32 + hairP.x, -22);
      c.quadraticCurveTo(-44 + hairP.x * 0.6, -30, -54 + hairP.x * 0.4, -8);
      c.closePath();
    }, { fill: hairColor, hi: adjustHex(hairColor, 26), shade: '#100908', lighting, radius: 68, seed: seed + 7, rimWidth: 3.6, rimMult: 0.38 });

    // Optional crimson village headband (for Kasai / warrior archetypes)
    if (headband) {
      ctx.save();
      ctx.strokeStyle = '#C82D26';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-52, -36);
      ctx.quadraticCurveTo(0, -48, 52, -36);
      ctx.stroke();
      ctx.restore();
    }

    // 2.5D Facial Features
    const eyeL = project25DParallax(-21, -5, 0.72, yaw, pitch, 16, 10);
    const eyeR = project25DParallax(21, -5, 0.72, yaw, pitch, 16, 10);
    const nose = project25DParallax(0, 14, 1.2, yaw, pitch, 16, 10);
    const mouth = project25DParallax(0, 32, 1.05, yaw, pitch, 16, 10);

    // Subtle warm cheek blush
    const blush = emotion === 'joy' || emotion === 'warm' || emotion === 'happy' ? 0.34 : 0.16;
    ctx.fillStyle = `rgba(242, 120, 114, ${blush})`;
    ctx.beginPath();
    ctx.ellipse(eyeL.x - 6, eyeL.y + 22, 11, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(eyeR.x + 6, eyeR.y + 22, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    hybridStudioEye(ctx, eyeL.x, eyeL.y, { r: 14, side: -1, emotion, yaw, pitch, lashes: false, browColor: hairColor, tears: opts.tears, seed }, t);
    hybridStudioEye(ctx, eyeR.x, eyeR.y, { r: 14, side: 1, emotion, yaw, pitch, lashes: false, browColor: hairColor, tears: opts.tears, seed }, t);

    // Sculpted 3D nose
    ctx.strokeStyle = adjustHex(skin, -42);
    ctx.lineWidth = 3.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(nose.x, nose.y - 10);
    ctx.quadraticCurveTo(nose.x + 6 + yaw * 5, nose.y + 2, nose.x - 3, nose.y + 6);
    ctx.stroke();

    // Optional sculpted village mustache (attached cleanly above upper lip!)
    if (mustache) {
      ctx.fillStyle = hairColor;
      ctx.beginPath();
      ctx.moveTo(mouth.x, mouth.y - 10);
      ctx.bezierCurveTo(mouth.x - 14, mouth.y - 16, mouth.x - 32, mouth.y - 4, mouth.x - 34, mouth.y + 2);
      ctx.quadraticCurveTo(mouth.x - 16, mouth.y - 2, mouth.x, mouth.y - 3);
      ctx.quadraticCurveTo(mouth.x + 16, mouth.y - 2, mouth.x + 34, mouth.y + 2);
      ctx.bezierCurveTo(mouth.x + 32, mouth.y - 4, mouth.x + 14, mouth.y - 16, mouth.x, mouth.y - 10);
      ctx.fill();
    }

    // Genuine Pixar-2D Mouth Acting (Joyful D-grin with teeth & pink tongue, fierce/gasp, or expressive curve!)
    if (emotion === 'joy' || emotion === 'happy') {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(mouth.x - 18, mouth.y - 3);
      ctx.quadraticCurveTo(mouth.x, mouth.y + 2, mouth.x + 18, mouth.y - 3);
      ctx.quadraticCurveTo(mouth.x + 14, mouth.y + 18, mouth.x, mouth.y + 18);
      ctx.quadraticCurveTo(mouth.x - 14, mouth.y + 18, mouth.x - 18, mouth.y - 3);
      ctx.closePath();
      ctx.fillStyle = '#6B211E';
      ctx.fill();
      ctx.clip();
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(mouth.x - 17, mouth.y - 4, 34, 6);
      ctx.fillStyle = '#EB7C82';
      ctx.beginPath();
      ctx.ellipse(mouth.x, mouth.y + 15, 10.5, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#56291A';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(mouth.x - 18, mouth.y - 3);
      ctx.quadraticCurveTo(mouth.x, mouth.y + 2, mouth.x + 18, mouth.y - 3);
      ctx.quadraticCurveTo(mouth.x + 14, mouth.y + 18, mouth.x, mouth.y + 18);
      ctx.quadraticCurveTo(mouth.x - 14, mouth.y + 18, mouth.x - 18, mouth.y - 3);
      ctx.stroke();
    } else if (emotion === 'angry' || emotion === 'fierce' || emotion === 'gasp') {
      ctx.fillStyle = '#5C1C1A';
      ctx.beginPath();
      ctx.ellipse(mouth.x, mouth.y + 3, 12, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E87E82';
      ctx.beginPath();
      ctx.ellipse(mouth.x, mouth.y + 8, 6.8, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const curve = emotion === 'stern' || emotion === 'sad' ? -9 : emotion === 'sleep' ? 5 : 10;
      ctx.strokeStyle = '#522618';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mouth.x - 13, mouth.y + 3);
      ctx.quadraticCurveTo(mouth.x, mouth.y + 3 + curve, mouth.x + 13, mouth.y + 3);
      ctx.stroke();
    }

    ctx.restore(); // end head
    ctx.restore(); // end torso
    ctx.restore(); // end root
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
    setPaperEdge, paperJitter, spotlightBeam, transitionHardCut,
    ukStreet, bazaarRow, globeMinis, thoughtCloud, pigeons, toyCar,
    bedSide, parkBench, shatterShards, jailBars, jointScrew, patternCheck,
    // V9 Watercolor Storybook Engine exports
    watercolorPaperCanvas, drawDOFLayer, patternPlaid, traceTornPaperRect,
    drawStoryChar, drawHookStack, drawCalloutTag, getWatermark,
    transitionTornWipe, transitionTornSplit, transitionZoomCut,
    storybookSky, blurTreeCanopy, picketFence, playgroundForeground,
    schoolyardDiorama, japaneseStreetDiorama, storyBus, drawPinnedPoster, walnutPosterRoom,
    // V10 Living Character, Emotion Acting & Interior Diorama Engine exports
    emotionTrack, softCutout, livingRig, drawExpressiveEyes, drawExpressiveMouth, drawComicFX,
    transitionTornWipeY, foregroundBokehProp,
    workshopDiorama, cozyLivingRoomDiorama, midnightBedroomDiorama, retroKitchenDiorama,
    ironCage, medicineProps,
    // V11 Hand-Cut Paper-Craft Masterpiece Engine exports
    craftPaperPiece, craftJointedLimb, craftHand, craftFace, craftParticles,
    transitionDissolve, transitionIris, craftVillageDiorama, craftDockDiorama,
    // V12 Organic Storybook Illustration & Living Anatomy Engine exports
    storyPaintFill, storySoulEye, storyQuadruped, storyHuman, storyMacroProp,
    storyVillageBackdrop, storyForestBackdrop, drawStoryBanner,
    // V14 Combined Hybrid Master Character Engine exports (9.9/10 R&D Winners!)
    solve2BoneIK, project25DParallax, evalCubicBezier, buildTaperedBrushRibbon,
    drawTaperedContour, getHybridLightPalette, klausPaintForm, drawSeamlessIKLimb,
    hybridStudioEye, hybridQuadruped, hybridHuman,
  };
})();
