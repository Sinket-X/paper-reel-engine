// Paper-Cutout Marionette Diorama Engine (720x1280 @ 30fps)
// Crafted for handmade cardstock embossing, brad-rivet marionettes, torn-paper typography & 2.5D transitions

(function () {
  const W = 720;
  const H = 1280;

  // Deterministic PRNG (Mulberry32)
  function mulberry32(a) {
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Smooth 2D Value Noise + Multi-octave fBm for authentic handmade cotton/cardstock paper
  const NOISE_SIZE = 256;
  const noiseGrid = new Float32Array(NOISE_SIZE * NOISE_SIZE);
  {
    const rng = mulberry32(19830628);
    for (let i = 0; i < noiseGrid.length; i++) noiseGrid[i] = rng();
  }

  function sampleNoise(x, y) {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const x0 = ((xi % NOISE_SIZE) + NOISE_SIZE) % NOISE_SIZE;
    const y0 = ((yi % NOISE_SIZE) + NOISE_SIZE) % NOISE_SIZE;
    const x1 = (x0 + 1) % NOISE_SIZE;
    const y1 = (y0 + 1) % NOISE_SIZE;
    const a = noiseGrid[y0 * NOISE_SIZE + x0];
    const b = noiseGrid[y0 * NOISE_SIZE + x1];
    const c = noiseGrid[y1 * NOISE_SIZE + x0];
    const d = noiseGrid[y1 * NOISE_SIZE + x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function fbm(x, y, octaves = 5) {
    let val = 0;
    let amp = 0.5;
    let freq = 1;
    let norm = 0;
    for (let i = 0; i < octaves; i++) {
      val += amp * sampleNoise(x * freq, y * freq);
      norm += amp;
      amp *= 0.52;
      freq *= 2.07;
    }
    return val / norm;
  }

  // Pre-build high-detail embossed paper overlay & vignette once at startup
  let paperOverlayCanvas = null;
  let vignetteCanvas = null;
  let dustParticles = null;

  function initPaperTextures() {
    if (paperOverlayCanvas) return;

    // 1) Embossed Handmade Paper Normal-Lit Overlay (neutral = 128 for 'overlay' / 'soft-light' blend)
    paperOverlayCanvas = document.createElement('canvas');
    paperOverlayCanvas.width = W;
    paperOverlayCanvas.height = H;
    const pctx = paperOverlayCanvas.getContext('2d');
    const img = pctx.createImageData(W, H);
    const data = img.data;

    // Heightfield buffer so we can compute crisp directional paper embossing (top-left warm light)
    const hmap = new Float32Array(W * H);
    const rng = mulberry32(991177);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        // Coarse crumpled cardstock undulation + medium watercolor bump + fine cotton fiber grain
        const coarse = fbm(x * 0.018, y * 0.018, 4);
        const medium = fbm(x * 0.075 + 31.7, y * 0.075 + 19.3, 3);
        const fine = fbm(x * 0.28 + 7.1, y * 0.28 + 53.9, 2);
        const micro = (rng() - 0.5) * 0.14;
        hmap[y * W + x] = coarse * 0.48 + medium * 0.32 + fine * 0.16 + micro * 0.08;
      }
    }

    for (let y = 0; y < H; y++) {
      const ym = Math.max(0, y - 1);
      const yp = Math.min(H - 1, y + 1);
      for (let x = 0; x < W; x++) {
        const xm = Math.max(0, x - 1);
        const xp = Math.min(W - 1, x + 1);
        const dzdx = (hmap[y * W + xp] - hmap[y * W + xm]) * 3.6;
        const dzdy = (hmap[yp * W + x] - hmap[ym * W + x]) * 3.6;

        // Directional light from upper-left (-0.65, -0.75)
        const shade = (-dzdx * 0.65 - dzdy * 0.75) * 185;
        const grain = (hmap[y * W + x] - 0.5) * 34;
        const base = Math.max(0, Math.min(255, Math.round(128 + shade + grain)));

        const idx = (y * W + x) * 4;
        // Slight warm paper tint in highlights, cool in crevices
        data[idx] = Math.min(255, Math.max(0, base + 2));
        data[idx + 1] = base;
        data[idx + 2] = Math.min(255, Math.max(0, base - 3));
        data[idx + 3] = 255;
      }
    }
    pctx.putImageData(img, 0, 0);

    // Add tiny organic paper fibers
    pctx.strokeStyle = 'rgba(255, 250, 240, 0.10)';
    pctx.lineWidth = 0.8;
    for (let i = 0; i < 420; i++) {
      const fx = rng() * W;
      const fy = rng() * H;
      const ang = rng() * Math.PI * 2;
      const len = 3 + rng() * 9;
      pctx.beginPath();
      pctx.moveTo(fx, fy);
      pctx.lineTo(fx + Math.cos(ang) * len, fy + Math.sin(ang) * len);
      pctx.stroke();
    }

    // 2) Warm Theatre Vignette
    vignetteCanvas = document.createElement('canvas');
    vignetteCanvas.width = W;
    vignetteCanvas.height = H;
    const vctx = vignetteCanvas.getContext('2d');
    const grad = vctx.createRadialGradient(W * 0.5, H * 0.46, W * 0.28, W * 0.5, H * 0.5, H * 0.68);
    grad.addColorStop(0, 'rgba(255, 242, 215, 0.04)');
    grad.addColorStop(0.58, 'rgba(15, 10, 8, 0.05)');
    grad.addColorStop(0.85, 'rgba(10, 7, 5, 0.28)');
    grad.addColorStop(1, 'rgba(5, 3, 2, 0.56)');
    vctx.fillStyle = grad;
    vctx.fillRect(0, 0, W, H);

    // 3) Floating Dust Motes in Spotlight
    dustParticles = [];
    for (let i = 0; i < 32; i++) {
      dustParticles.push({
        x: rng() * W,
        y: rng() * H,
        r: 1.0 + rng() * 2.2,
        vx: (rng() - 0.5) * 14,
        vy: -6 - rng() * 14,
        alpha: 0.08 + rng() * 0.22,
        phase: rng() * Math.PI * 2,
      });
    }
  }

  // Apply the signature handmade cardstock paper embossing + vignette over a completed scene canvas
  function applyPaperFinish(ctx, t, opts = {}) {
    initPaperTextures();
    ctx.save();

    // Floating dust motes before paper emboss so they sit inside the diorama air
    if (opts.dust !== false) {
      for (const p of dustParticles) {
        const px = ((p.x + p.vx * t + Math.sin(t * 1.3 + p.phase) * 12) % W + W) % W;
        const py = ((p.y + p.vy * t) % H + H) % H;
        ctx.fillStyle = `rgba(255, 244, 214, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Optional subtle theatre center panel seam
    if (opts.centerSeam) {
      ctx.strokeStyle = 'rgba(20, 14, 8, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(W * 0.5, 0);
      ctx.lineTo(W * 0.5, H);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 250, 238, 0.12)';
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + 1.5, 0);
      ctx.lineTo(W * 0.5 + 1.5, H);
      ctx.stroke();
    }

    // Embossed paper lighting pass (tuned so walls feel tactile & faces stay warm/smooth)
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = opts.paperStrength ?? 0.43;
    ctx.drawImage(paperOverlayCanvas, 0, 0);

    ctx.globalCompositeOperation = 'soft-light';
    ctx.globalAlpha = 0.30;
    ctx.drawImage(paperOverlayCanvas, 0, 0);

    // Vignette pass
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = opts.vignetteStrength ?? 0.92;
    ctx.drawImage(vignetteCanvas, 0, 0);

    ctx.restore();
  }

  // Color helpers
  function adjustHex(hex, amt) {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    const num = parseInt(c, 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + amt));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
    const b = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));
    return `rgb(${r},${g},${b})`;
  }

  // Core Paper Cutout Shape Drawer: drop-shadow + subtle gouache gradient + scissors-cut cream bevel rim
  function drawCutout(ctx, pathFn, fill, opts = {}) {
    ctx.save();
    ctx.beginPath();
    pathFn(ctx);

    // 1) Layered cardstock drop-shadow + fill
    if (opts.shadow !== false) {
      ctx.shadowColor = opts.shadowColor || 'rgba(12, 8, 4, 0.36)';
      ctx.shadowBlur = opts.shadowBlur ?? 8;
      ctx.shadowOffsetX = opts.shadowOffsetX ?? 1;
      ctx.shadowOffsetY = opts.shadowOffsetY ?? 4;
    }

    if (typeof fill === 'string' && fill.startsWith('#') && opts.flat !== true) {
      const b = opts.bounds || [0, -60, 0, 60];
      const g = ctx.createLinearGradient(b[0], b[1], b[2], b[3]);
      g.addColorStop(0, adjustHex(fill, 12));
      g.addColorStop(1, adjustHex(fill, -12));
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = fill;
    }
    ctx.fill();

    // Reset shadow for crisp paper-cut rim
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    // 2) Subtle cream cardstock cut-edge rim (signature scissors-cut paper look!)
    if (opts.rim !== false) {
      ctx.lineWidth = opts.rimWidth ?? 1.4;
      ctx.strokeStyle = opts.rimColor || 'rgba(255, 248, 234, 0.34)';
      ctx.stroke();

      ctx.lineWidth = 0.7;
      ctx.strokeStyle = 'rgba(25, 18, 12, 0.22)';
      ctx.stroke();
    }
    ctx.restore();
  }

  // Rounded capsule segment helper for puppet limbs
  function capsulePath(ctx, len, rTop, rBot) {
    ctx.moveTo(-rTop, 0);
    ctx.arc(0, 0, rTop, Math.PI, 0, false);
    ctx.lineTo(rBot, len);
    ctx.arc(0, len, rBot, 0, Math.PI, false);
    ctx.closePath();
  }

  // Brass / cardstock circular marionette brad rivet at joints (exact match to jensen-story!)
  function drawRivet(ctx, x, y, r = 3.4) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 247, 230, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, r * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(38, 30, 22, 0.42)';
    ctx.fill();
    ctx.restore();
  }

  // ============================================================================
  // ARTICULATED KATHPUTLI / PAPER-CUTOUT MARIONETTE RIG
  // ============================================================================
  function drawPuppet(ctx, cfg, pose = {}, t = 0) {
    const x = cfg.x ?? 360;
    const y = cfg.y ?? 860; // Standing ground Y (feet touch y)
    const scale = cfg.scale ?? 1.0;
    const skin = cfg.skin || '#F1C9AA';
    const hairColor = cfg.hairColor || '#2C231E';
    const hairStyle = cfg.hairStyle || 'elon_adult';
    const topColor = cfg.topColor || '#4C6D9A';
    const underShirt = cfg.underShirt || '#EDE8DC';
    const pantsColor = cfg.pantsColor || '#4D3D30';
    const shoeColor = cfg.shoeColor || '#2D2520';
    const outfit = cfg.outfit || 'blazer'; // 'blazer', 'school', 'overalls', 'hoodie', 'tshirt', 'suit', 'silhouette'
    const isSil = outfit === 'silhouette';

    // ---- Character Design v2: proportions & face palette ----
    const isChild = cfg.child || false;                 // storybook child proportions (big head, small shoulders)
    const shoulderW = cfg.shoulderW ?? (isChild ? 25 : 30);
    const headScale = cfg.headScale ?? (isChild ? 1.14 : 1.0);
    const neckW = cfg.neckW ?? (isChild ? 13 : 16);
    const handScale = cfg.handScale ?? (isChild ? 0.85 : 1.0);
    const irisColor = cfg.irisColor || '#3E6E5E';

    // Natural marionette string sway
    const sway = (pose.sway ?? 1) * Math.sin(t * 2.3 + (cfg.seed ?? 0)) * 1.6;
    const bob = (pose.bob ?? 1) * Math.abs(Math.sin(t * 2.3 + (cfg.seed ?? 0))) * 2.5;

    const torsoTilt = (pose.torsoTilt ?? 0) + sway * 0.35;
    const headTilt = (pose.headTilt ?? 0) + Math.sin(t * 1.7 + (cfg.seed ?? 0)) * 2.2;

    const lShoulder = pose.lShoulder ?? 16;   // degrees outward/forward
    const lElbow = pose.lElbow ?? -12;
    const rShoulder = pose.rShoulder ?? -16;
    const rElbow = pose.rElbow ?? 12;
    const lHip = pose.lHip ?? 3;
    const lKnee = pose.lKnee ?? 0;
    const rHip = pose.rHip ?? -3;
    const rKnee = pose.rKnee ?? 0;

    // Dimensions in local puppet units (total height ~ 320px at scale=1)
    const shinLen = 58;
    const thighLen = 62;
    const torsoH = 98;
    const uArmLen = 50;
    const fArmLen = 46;

    const pelvisY = y - (shinLen + thighLen + 10) * scale + bob;
    const pelvisX = x + sway * scale;

    // Track world coordinates of head-top & both wrists so marionette strings go straight up to y=0!
    const deg = (d) => (d * Math.PI) / 180;

    // Compute approximate world points for the hanging strings
    const tRad = deg(torsoTilt);
    const shoulderCenterX = pelvisX + Math.sin(tRad) * (torsoH * 0.85 * scale);
    const shoulderCenterY = pelvisY - Math.cos(tRad) * (torsoH * 0.85 * scale);
    const headTopX = pelvisX + Math.sin(tRad) * ((torsoH + 78 * headScale) * scale);
    const headTopY = pelvisY - Math.cos(tRad) * ((torsoH + 78 * headScale) * scale);

    // Convention:
    //   lShoulder > 0 swings LEFT arm outward-LEFT (clockwise in canvas = +angle)
    //   rShoulder > 0 swings RIGHT arm outward-RIGHT (counter-clockwise in canvas = -angle)
    //   lElbow > 0 bends LEFT forearm upward/inward; rElbow > 0 bends RIGHT forearm upward/outward
    const lsX = shoulderCenterX - Math.cos(tRad) * shoulderW * scale;
    const lsY = shoulderCenterY - Math.sin(tRad) * shoulderW * scale;
    const la1 = tRad + deg(lShoulder);
    const leX = lsX - Math.sin(la1) * uArmLen * scale;
    const leY = lsY + Math.cos(la1) * uArmLen * scale;
    const la2 = la1 + deg(lElbow);
    const lwX = leX - Math.sin(la2) * fArmLen * scale;
    const lwY = leY + Math.cos(la2) * fArmLen * scale;

    const rsX = shoulderCenterX + Math.cos(tRad) * shoulderW * scale;
    const rsY = shoulderCenterY + Math.sin(tRad) * shoulderW * scale;
    const ra1 = tRad - deg(rShoulder);
    const reX = rsX - Math.sin(ra1) * uArmLen * scale;
    const reY = rsY + Math.cos(ra1) * uArmLen * scale;
    const ra2 = ra1 - deg(rElbow);
    const rwX = reX - Math.sin(ra2) * fArmLen * scale;
    const rwY = reY + Math.cos(ra2) * fArmLen * scale;

    ctx.save();

    // 1) Puppet Strings from top of stage (signature detail!)
    if (cfg.strings !== false && !isSil) {
      ctx.save();
      ctx.strokeStyle = 'rgba(28, 22, 16, 0.22)';
      ctx.lineWidth = 1.15;
      for (const [sx, sy] of [
        [headTopX, headTopY + 8 * scale],
        [lwX, lwY],
        [rwX, rwY],
      ]) {
        ctx.beginPath();
        ctx.moveTo(sx - 2, -20);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2) Soft Ground Contact Shadow
    if (cfg.floorShadow !== false) {
      ctx.save();
      ctx.fillStyle = 'rgba(10, 7, 4, 0.30)';
      ctx.beginPath();
      ctx.ellipse(x, y + 4 * scale, 46 * scale, 9 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Helper for one articulated leg
    function renderLeg(hipOffsetX, hipDeg, kneeDeg) {
      ctx.save();
      ctx.translate(pelvisX + hipOffsetX * scale, pelvisY);
      ctx.scale(scale, scale);
      ctx.rotate(deg(hipDeg));

      // Thigh
      drawCutout(
        ctx,
        (c) => capsulePath(c, thighLen, 11.5, 9.5),
        isSil ? '#121514' : pantsColor,
        { bounds: [-12, 0, 12, thighLen], rim: !isSil }
      );
      if (!isSil) drawRivet(ctx, 0, 2, 3.2);

      // Knee -> Shin
      ctx.translate(0, thighLen);
      ctx.rotate(deg(kneeDeg));
      drawCutout(
        ctx,
        (c) => capsulePath(c, shinLen, 9.2, 7.8),
        isSil ? '#121514' : pantsColor,
        { bounds: [-10, 0, 10, shinLen], rim: !isSil }
      );
      if (!isSil) drawRivet(ctx, 0, 0, 3.2);

      // Shoe
      ctx.translate(0, shinLen + 2);
      drawCutout(
        ctx,
        (c) => {
          c.moveTo(-10, -4);
          c.quadraticCurveTo(0, -8, 12, -2);
          c.quadraticCurveTo(17, 4, 14, 9);
          c.lineTo(-11, 9);
          c.quadraticCurveTo(-13, 3, -10, -4);
          c.closePath();
        },
        isSil ? '#121514' : shoeColor,
        { bounds: [-12, -6, 15, 10], rim: !isSil }
      );
      if (!isSil) {
        // White paper shoe sole trim
        ctx.strokeStyle = '#ECE6D8';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-11, 8.5);
        ctx.lineTo(14, 8.5);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (!cfg.hideLegs) {
      renderLeg(-14, lHip, lKnee);
      renderLeg(14, rHip, rKnee);
    }

    // 3) Torso, Arms & Head rooted at Pelvis
    ctx.translate(pelvisX, pelvisY);
    ctx.scale(scale, scale);
    ctx.rotate(tRad);

    // Helper for one articulated arm
    // side = -1 (left arm: +deg rotates clockwise = outward left)
    // side = +1 (right arm: +deg rotates counter-clockwise = outward right)
    const silRim = cfg.silRim || false;
    function renderArm(side, shDeg, elDeg, propFn) {
      ctx.save();
      ctx.translate(side * shoulderW, -torsoH + 14);
      ctx.rotate(-side * deg(shDeg));

      // Upper Arm
      drawCutout(
        ctx,
        (c) => capsulePath(c, uArmLen, 9.5, 8.0),
        isSil ? '#111615' : (outfit === 'overalls' ? underShirt : topColor),
        { bounds: [-10, 0, 10, uArmLen], rim: !isSil || silRim, rimColor: silRim ? 'rgba(130,255,225,0.28)' : undefined }
      );
      if (!isSil) drawRivet(ctx, 0, 0, 3.5);

      // Elbow -> Forearm
      ctx.translate(0, uArmLen);
      ctx.rotate(-side * deg(elDeg));
      drawCutout(
        ctx,
        (c) => capsulePath(c, fArmLen, 7.8, 6.8),
        isSil ? '#111615' : (outfit === 'tshirt' ? skin : outfit === 'overalls' ? underShirt : topColor),
        { bounds: [-8, 0, 8, fArmLen], rim: !isSil || silRim, rimColor: silRim ? 'rgba(130,255,225,0.28)' : undefined }
      );
      if (!isSil) drawRivet(ctx, 0, 0, 3.3);

      // Hand — paper mitten with thumb lobe (reads as a real hand, not a dot)
      ctx.translate(0, fArmLen + 3);
      const hw = 8.5 * handScale;
      drawCutout(
        ctx,
        (c) => {
          c.ellipse(0, 3.5, hw, hw * 1.05, 0.12, 0, Math.PI * 2);
          c.ellipse(hw * 0.62, -hw * 0.38, hw * 0.42, hw * 0.38, 0.5, 0, Math.PI * 2);
        },
        isSil ? '#111615' : skin,
        { bounds: [-hw - 1, -hw - 2, hw + 4, hw + 8], rim: !isSil || silRim, rimColor: silRim ? 'rgba(130,255,225,0.28)' : undefined }
      );
      // Sleeve cuff band for tailored outfits
      if (!isSil && (outfit === 'blazer' || outfit === 'suit' || outfit === 'school')) {
        ctx.strokeStyle = adjustHex(topColor, 34);
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-6.4 * handScale, -4.5);
        ctx.lineTo(6.4 * handScale, -4.5);
        ctx.stroke();
      }

      if (propFn) {
        ctx.save();
        propFn(ctx);
        ctx.restore();
      }
      ctx.restore();
    }

    // Back arm (left if facing slightly right, else render torso between or shoulders on top)
    // In jensen-story, shoulders overlap torso with visible circular rivets on both shoulders!
    // Draw Torso first so both shoulder rivets sit cleanly on top just like jensen-story!
    drawCutout(
      ctx,
      (c) => {
        c.moveTo(-shoulderW, -torsoH + 12);
        c.quadraticCurveTo(0, -torsoH - 4, shoulderW, -torsoH + 12);
        c.lineTo(shoulderW * 0.84, -4);
        c.quadraticCurveTo(0, 6, -shoulderW * 0.84, -4);
        c.closePath();
      },
      isSil ? '#111615' : topColor,
      { bounds: [-(shoulderW + 2), -torsoH, shoulderW + 2, 6], rim: !isSil || silRim, rimColor: silRim ? 'rgba(130,255,225,0.32)' : undefined }
    );

    // Outfit details on torso
    if (!isSil) {
      if (outfit === 'blazer' || outfit === 'school' || outfit === 'suit') {
        // V-neck undershirt + lapels + buttons
        drawCutout(
          ctx,
          (c) => {
            c.moveTo(-11, -torsoH + 4);
            c.lineTo(11, -torsoH + 4);
            c.lineTo(0, -torsoH + 34);
            c.closePath();
          },
          underShirt,
          { shadow: false, rim: false }
        );
        if (outfit === 'suit' || outfit === 'school') {
          // Tie
          ctx.fillStyle = outfit === 'school' ? '#8E2929' : '#263850';
          ctx.beginPath();
          ctx.moveTo(-3, -torsoH + 10);
          ctx.lineTo(3, -torsoH + 10);
          ctx.lineTo(4.5, -torsoH + 32);
          ctx.lineTo(0, -torsoH + 38);
          ctx.lineTo(-4.5, -torsoH + 32);
          ctx.closePath();
          ctx.fill();
        }
        // Center seam & two buttons
        ctx.strokeStyle = 'rgba(20,15,10,0.28)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -torsoH + 34);
        ctx.lineTo(0, 0);
        ctx.stroke();
        for (const by of [-torsoH + 48, -torsoH + 66]) {
          ctx.fillStyle = 'rgba(245,238,225,0.65)';
          ctx.beginPath();
          ctx.arc(0, by, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (outfit === 'overalls') {
        // Bib overalls straps + front pocket
        drawCutout(
          ctx,
          (c) => {
            c.rect(-24, -torsoH + 30, 48, torsoH - 28);
            c.rect(-21, -torsoH + 6, 9, 28);
            c.rect(12, -torsoH + 6, 9, 28);
          },
          pantsColor,
          { shadow: false }
        );
      } else if (outfit === 'hoodie') {
        ctx.strokeStyle = 'rgba(255,250,240,0.4)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-7, -torsoH + 10);
        ctx.lineTo(-7, -torsoH + 32);
        ctx.moveTo(7, -torsoH + 10);
        ctx.lineTo(7, -torsoH + 32);
        ctx.stroke();
      }
    }

    // Neck
    drawCutout(
      ctx,
      (c) => c.rect(-neckW / 2, -torsoH - 14, neckW, 18),
      isSil ? '#121514' : skin,
      { shadow: false, rim: !isSil }
    );

    // Render Both Articulated Arms (with rivets on shoulders & elbows!)
    renderArm(-1, lShoulder, lElbow, pose.leftProp);
    renderArm(1, rShoulder, rElbow, pose.rightProp);

    // 4) Head & Expressive Storybook Face
    ctx.save();
    ctx.translate(0, -torsoH - 12);
    ctx.rotate(deg(headTilt));
    ctx.scale(headScale, headScale);

    // Ears
    for (const side of [-1, 1]) {
      drawCutout(
        ctx,
        (c) => c.ellipse(side * 33, -28, 6.5, 9, 0, 0, Math.PI * 2),
        isSil ? '#121514' : adjustHex(skin, -8),
        { shadow: false, rim: !isSil }
      );
    }

    const faceShape = cfg.faceShape || 'round'; // 'round' | 'oval' | 'square'
    // Head oval — 3 scissor-cut silhouettes
    drawCutout(
      ctx,
      (c) => {
        if (faceShape === 'oval') {
          c.moveTo(0, 2);
          c.bezierCurveTo(-30, 2, -34, -30, -30, -56);
          c.bezierCurveTo(-26, -78, 26, -78, 30, -56);
          c.bezierCurveTo(34, -30, 30, 2, 0, 2);
        } else if (faceShape === 'square') {
          c.moveTo(0, 2);
          c.bezierCurveTo(-31, 1, -36, -20, -35, -46);
          c.bezierCurveTo(-34, -72, 34, -72, 35, -46);
          c.bezierCurveTo(36, -20, 31, 1, 0, 2);
        } else {
          c.moveTo(0, 2);
          c.bezierCurveTo(-34, 2, -37, -28, -33, -52);
          c.bezierCurveTo(-29, -74, 29, -74, 33, -52);
          c.bezierCurveTo(37, -28, 34, 2, 0, 2);
        }
        c.closePath();
      },
      isSil ? '#111615' : skin,
      { bounds: [-35, -72, 35, 4], rim: !isSil || silRim, rimColor: silRim ? 'rgba(130,255,225,0.38)' : undefined }
    );

    if (!isSil) {
      const mood = pose.mood || 'neutral';
      // Soft warm cheek blush — intensity reacts to emotion
      const blushA = mood === 'laugh' || mood === 'happy' ? 0.34 : mood === 'sad' || mood === 'shock' ? 0.13 : 0.22;
      ctx.fillStyle = `rgba(224, 128, 108, ${blushA})`;
      ctx.beginPath();
      ctx.ellipse(-19, -22, 7, 4.5, 0, 0, Math.PI * 2);
      ctx.ellipse(19, -22, 7, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Freckles (cute paper-cut detail)
      if (cfg.freckles) {
        ctx.fillStyle = 'rgba(150, 92, 58, 0.4)';
        const fr = mulberry32((cfg.seed ?? 1) * 13 + 7);
        for (const side of [-1, 1]) {
          for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.arc(side * (14 + fr() * 9), -24 + fr() * 8, 1.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Optional Band-Aid / Bruise for bullied 12yo Pretoria scene
      if (cfg.bruised) {
        // Purple bruise on left cheekbone
        ctx.fillStyle = 'rgba(112, 58, 84, 0.30)';
        ctx.beginPath();
        ctx.ellipse(-21, -26, 5.5, 4, 0.3, 0, Math.PI * 2);
        ctx.fill();
        // Crossed paper band-aid on right cheek
        ctx.save();
        ctx.translate(21, -16);
        ctx.rotate(-0.3);
        ctx.fillStyle = '#E9C49A';
        ctx.strokeStyle = 'rgba(122, 78, 44, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(-8, -3.2, 16, 6.4, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(160, 108, 60, 0.5)';
        for (const px of [-2.5, 0.8, 4]) {
          ctx.beginPath();
          ctx.arc(px, 0, 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Sculpted Paper Hairstyles
      drawCutout(
        ctx,
        (c) => {
          if (hairStyle === 'elon_kid') {
            // Boyish side-parted tousled hair (raised fringe keeps brows visible)
            c.moveTo(-33, -40);
            c.quadraticCurveTo(-38, -64, -18, -74);
            c.quadraticCurveTo(-4, -81, 14, -76);
            c.quadraticCurveTo(36, -69, 33, -40);
            c.quadraticCurveTo(26, -56, 12, -59);
            c.quadraticCurveTo(-2, -53, -14, -59);
            c.quadraticCurveTo(-26, -55, -33, -40);
          } else if (hairStyle === 'elon_adult') {
            // Distinct side-swept textured crown, shorter neat temples
            c.moveTo(-33, -42);
            c.quadraticCurveTo(-36, -65, -16, -75);
            c.lineTo(-6, -80);
            c.lineTo(6, -76);
            c.lineTo(17, -79);
            c.quadraticCurveTo(35, -68, 33, -42);
            c.quadraticCurveTo(26, -59, 12, -62);
            c.quadraticCurveTo(-6, -59, -22, -61);
            c.quadraticCurveTo(-30, -53, -33, -42);
          } else if (hairStyle === 'bun') {
            // Top bun + neat parted hair (modern viewer)
            c.arc(0, -78, 12, 0, Math.PI * 2);
            c.moveTo(-34, -39);
            c.quadraticCurveTo(-35, -72, 0, -73);
            c.quadraticCurveTo(35, -72, 34, -39);
            c.quadraticCurveTo(18, -59, 0, -56);
            c.quadraticCurveTo(-18, -59, -34, -39);
          } else {
            // Spiky/wavy bully or engineer hair
            c.moveTo(-33, -40);
            c.lineTo(-32, -64);
            c.lineTo(-16, -78);
            c.lineTo(0, -73);
            c.lineTo(15, -80);
            c.lineTo(32, -64);
            c.lineTo(33, -40);
            c.quadraticCurveTo(0, -58, -33, -40);
          }
          c.closePath();
        },
        hairColor,
        { bounds: [-36, -82, 36, -34] }
      );

      // Hair shine strands (paper collage feel)
      ctx.strokeStyle = 'rgba(255, 246, 224, 0.30)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-18, -62);
      ctx.quadraticCurveTo(-8, -70, 4, -69);
      ctx.moveTo(10, -68);
      ctx.quadraticCurveTo(18, -66, 23, -59);
      ctx.stroke();

      // ---- EXPRESSIVE FACE v2: eyes with iris, squint & mood brows ----
      const eyeOpen = pose.eyeOpen ?? 1;
      const lookX = pose.lookX ?? 0;
      const lookY = pose.lookY ?? 0;
      const browLift = pose.browLift ?? 0;
      const blinkPhase = (t * 0.31 + (cfg.seed ?? 0) * 0.7) % 1;
      const isBlinking = pose.eyesClosed || (blinkPhase > 0.94 && blinkPhase < 0.985);

      // Eyes — colored iris + double catchlight + eyelid shading
      for (const side of [-1, 1]) {
        const ex = side * 12.5;
        const ey = -34;
        const eh = 5.0 * Math.max(0.12, eyeOpen); // squint squashes eye height
        if (isBlinking || eyeOpen < 0.15) {
          // Closed lid with soft lash ticks
          ctx.strokeStyle = '#2B211B';
          ctx.lineWidth = 2.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(ex - 6, ey);
          ctx.quadraticCurveTo(ex, ey + 3.2, ex + 6, ey);
          ctx.stroke();
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(ex - 6.2, ey - 0.4); ctx.lineTo(ex - 8, ey - 2.4);
          ctx.moveTo(ex + 6.2, ey - 0.4); ctx.lineTo(ex + 8, ey - 2.4);
          ctx.stroke();
        } else {
          // White sclera
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.ellipse(ex, ey, 6.4, eh, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(ex, ey, 6.4, eh, 0, 0, Math.PI * 2);
          ctx.clip();
          // Upper eyelid contact shadow
          ctx.fillStyle = 'rgba(96, 62, 40, 0.16)';
          ctx.fillRect(ex - 6.4, ey - eh, 12.8, eh * 0.5);
          // Iris + pupil + catchlights (clipped inside sclera)
          const ix = ex + lookX * 2.2;
          const iy = ey + lookY * 1.6;
          ctx.fillStyle = irisColor;
          ctx.beginPath(); ctx.arc(ix, iy, 3.7, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(20, 26, 22, 0.5)';
          ctx.lineWidth = 0.9;
          ctx.stroke();
          ctx.fillStyle = '#1C1512';
          ctx.beginPath(); ctx.arc(ix, iy + 0.2, 1.9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(ix - 1.1, iy - 1.3, 1.25, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
          ctx.beginPath(); ctx.arc(ix + 1.2, iy + 1.4, 0.7, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          // Sclera outline
          ctx.strokeStyle = 'rgba(40, 30, 22, 0.5)';
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          ctx.ellipse(ex, ey, 6.4, eh, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Crow's feet when laughing
        if (mood === 'laugh' || mood === 'happy') {
          ctx.strokeStyle = 'rgba(96, 58, 36, 0.4)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(ex + side * 7.5, ey - 2);
          ctx.lineTo(ex + side * 10.5, ey - 3.4);
          ctx.moveTo(ex + side * 7.5, ey + 1.5);
          ctx.lineTo(ex + side * 10.5, ey + 2.4);
          ctx.stroke();
        }
      }

      // Eyebrows — wide mood vocabulary (inner/mid/outer heights per mood)
      ctx.strokeStyle = hairColor;
      ctx.lineCap = 'round';
      ctx.lineWidth = mood === 'angry' ? 3.2 : mood === 'grit' || mood === 'determined' ? 2.9 : 2.6;
      for (const side of [-1, 1]) {
        const ex = side * 12.5;
        const ey = -34;
        const exIn = ex - side * 6.5;   // inner end (toward nose)
        const exOut = ex + side * 6.5;  // outer end (toward ear)
        let yIn, yMid, yOut;
        switch (mood) {
          case 'sad': yIn = -14.2; yMid = -12.6; yOut = -7.6; break;
          case 'worried': yIn = -15.4; yMid = -14.2; yOut = -9.4; break;
          case 'determined':
          case 'grit': yIn = -7.4; yMid = -9.6; yOut = -11.6; break;
          case 'angry': yIn = -6.4; yMid = -8.8; yOut = -10.6; break;
          case 'shock': yIn = -13.6; yMid = -17.2; yOut = -13.6; break;
          case 'cunning': yIn = side < 0 ? -8.2 : -13; yMid = side < 0 ? -9 : -14.6; yOut = side < 0 ? -10.4 : -11.4; break;
          case 'sleep': yIn = -9.4; yMid = -10.2; yOut = -9.4; break;
          case 'happy':
          case 'laugh': yIn = -11.6; yMid = -14.4; yOut = -11.6; break;
          default: yIn = -10.6; yMid = -13; yOut = -10.6;
        }
        yIn += browLift; yMid += browLift; yOut += browLift;
        ctx.beginPath();
        ctx.moveTo(exIn, ey + yIn);
        ctx.quadraticCurveTo(ex, ey + yMid, exOut, ey + yOut);
        ctx.stroke();
      }
      // Forehead crease ticks for angry / worried
      if (mood === 'angry' || mood === 'worried') {
        ctx.strokeStyle = 'rgba(96, 58, 36, 0.4)';
        ctx.lineWidth = 1.3;
        for (const cx of [-4.5, 4.5]) {
          ctx.beginPath();
          ctx.moveTo(cx, -47.5);
          ctx.lineTo(cx, -44.2);
          ctx.stroke();
        }
      }

      // Optional Glasses (for engineer / executive)
      if (cfg.glasses) {
        ctx.strokeStyle = '#2A2420';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(-12.5, -34, 8.2, 0, Math.PI * 2);
        ctx.moveTo(-4.3, -34);
        ctx.lineTo(4.3, -34);
        ctx.moveTo(20.7, -34);
        ctx.arc(12.5, -34, 8.2, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Nose — three paper-cut styles
      const noseStyle = cfg.noseStyle || 'button';
      ctx.strokeStyle = 'rgba(130, 82, 56, 0.68)';
      ctx.lineWidth = 1.7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (noseStyle === 'pointed') {
        ctx.moveTo(-1, -33);
        ctx.quadraticCurveTo(4.5, -26, 1, -20);
        ctx.lineTo(-2.5, -21.5);
      } else if (noseStyle === 'round') {
        ctx.moveTo(-3, -26);
        ctx.quadraticCurveTo(0, -21.5, 3, -26);
      } else {
        ctx.moveTo(0, -32);
        ctx.quadraticCurveTo(3.5, -24, -0.5, -22);
      }
      ctx.stroke();

      // Beard / stubble (drawn under mouth)
      if (cfg.beard === 'full') {
        drawCutout(
          ctx,
          (c) => {
            c.moveTo(-24, -26);
            c.quadraticCurveTo(-26, 4, 0, 8);
            c.quadraticCurveTo(26, 4, 24, -26);
            c.quadraticCurveTo(14, -12, 0, -12);
            c.quadraticCurveTo(-14, -12, -24, -26);
            c.closePath();
          },
          hairColor,
          { bounds: [-26, -26, 26, 8], rim: false, shadowBlur: 3 }
        );
      } else if (cfg.beard === 'stubble') {
        ctx.fillStyle = 'rgba(46, 36, 28, 0.34)';
        const sr = mulberry32((cfg.seed ?? 1) * 29 + 3);
        for (let i = 0; i < 46; i++) {
          const bx = (sr() - 0.5) * 44;
          const by = -13 + sr() * 18;
          if (Math.abs(bx) < 9 && by < 2) continue; // keep mouth area clear
          ctx.beginPath();
          ctx.arc(bx, by, 1.0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Mouth — wide expression vocabulary
      const mouthY = -12;
      ctx.lineCap = 'round';
      if (mood === 'laugh') {
        ctx.fillStyle = '#5E221E';
        ctx.beginPath();
        ctx.moveTo(-9.5, mouthY - 3.5);
        ctx.quadraticCurveTo(0, mouthY - 5.5, 9.5, mouthY - 3.5);
        ctx.quadraticCurveTo(8, mouthY + 10, 0, mouthY + 11.5);
        ctx.quadraticCurveTo(-8, mouthY + 10, -9.5, mouthY - 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#3A1712';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        // Upper teeth
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(-8, mouthY - 3.2);
        ctx.quadraticCurveTo(0, mouthY - 5, 8, mouthY - 3.2);
        ctx.lineTo(7.2, mouthY + 0.8);
        ctx.quadraticCurveTo(0, mouthY - 0.8, -7.2, mouthY + 0.8);
        ctx.closePath();
        ctx.fill();
        // Tongue
        ctx.fillStyle = '#C4453B';
        ctx.beginPath();
        ctx.ellipse(0, mouthY + 7.5, 4.6, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (mood === 'happy') {
        ctx.fillStyle = '#5E221E';
        ctx.beginPath();
        ctx.moveTo(-7.5, mouthY - 2.5);
        ctx.quadraticCurveTo(0, mouthY - 3.6, 7.5, mouthY - 2.5);
        ctx.quadraticCurveTo(5.5, mouthY + 6.5, 0, mouthY + 7.5);
        ctx.quadraticCurveTo(-5.5, mouthY + 6.5, -7.5, mouthY - 2.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(-6.4, mouthY - 2.3);
        ctx.quadraticCurveTo(0, mouthY - 3.4, 6.4, mouthY - 2.3);
        ctx.lineTo(5.8, mouthY + 0.6);
        ctx.quadraticCurveTo(0, mouthY - 0.5, -5.8, mouthY + 0.6);
        ctx.closePath();
        ctx.fill();
      } else if (mood === 'smile') {
        ctx.strokeStyle = '#4A251D';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-8.5, mouthY - 2.5);
        ctx.quadraticCurveTo(0, mouthY + 4.5, 8.5, mouthY - 2.5);
        ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-8.5, mouthY - 2.5); ctx.lineTo(-10, mouthY - 4);
        ctx.moveTo(8.5, mouthY - 2.5); ctx.lineTo(10, mouthY - 4);
        ctx.stroke();
      } else if (mood === 'smirk') {
        ctx.strokeStyle = '#4A251D';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-7, mouthY - 1);
        ctx.quadraticCurveTo(2, mouthY + 1.5, 8.5, mouthY - 4.5);
        ctx.stroke();
      } else if (mood === 'sad') {
        ctx.strokeStyle = '#4A251D';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-7.5, mouthY - 3);
        ctx.quadraticCurveTo(0, mouthY - 8.5, 7.5, mouthY - 3);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(120, 60, 45, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-4.5, mouthY + 1.5);
        ctx.quadraticCurveTo(0, mouthY + 3, 4.5, mouthY + 1.5);
        ctx.stroke();
      } else if (mood === 'worried') {
        ctx.strokeStyle = '#4A251D';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(-7, mouthY - 2);
        ctx.quadraticCurveTo(-3.5, mouthY - 4.4, 0, mouthY - 2.2);
        ctx.quadraticCurveTo(3.5, mouthY - 0.2, 7, mouthY - 2.6);
        ctx.stroke();
      } else if (mood === 'shock') {
        ctx.fillStyle = '#5E221E';
        ctx.beginPath();
        ctx.ellipse(0, mouthY - 1, 4.8, 6.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(-4.2, mouthY - 4.4);
        ctx.quadraticCurveTo(0, mouthY - 6, 4.2, mouthY - 4.4);
        ctx.lineTo(3.4, mouthY - 1.8);
        ctx.quadraticCurveTo(0, mouthY - 2.6, -3.4, mouthY - 1.8);
        ctx.closePath();
        ctx.fill();
      } else if (mood === 'grit') {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#3A1712';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(-8.5, mouthY - 4, 17, 8, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        for (const gx of [-4.2, 0, 4.2]) {
          ctx.moveTo(gx, mouthY - 4);
          ctx.lineTo(gx, mouthY + 4);
        }
        ctx.moveTo(-8.5, mouthY);
        ctx.lineTo(8.5, mouthY);
        ctx.stroke();
      } else if (mood === 'sleep') {
        ctx.strokeStyle = '#4A251D';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-4, mouthY - 1);
        ctx.quadraticCurveTo(0, mouthY + 3, 4, mouthY - 1);
        ctx.stroke();
      } else {
        // neutral / determined — earnest slight curve
        ctx.strokeStyle = '#4A251D';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(-6.5, mouthY - 1);
        ctx.quadraticCurveTo(0, mouthY + 1, 6.5, mouthY - 2.5);
        ctx.stroke();
      }
      // Nasolabial smile lines for big joy
      if (mood === 'laugh' || mood === 'happy') {
        ctx.strokeStyle = 'rgba(120, 70, 45, 0.35)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-11, mouthY - 5);
        ctx.quadraticCurveTo(-9, mouthY - 1, -6.5, mouthY + 1);
        ctx.moveTo(11, mouthY - 5);
        ctx.quadraticCurveTo(9, mouthY - 1, 6.5, mouthY + 1);
        ctx.stroke();
      }
    }

    ctx.restore(); // end head
    ctx.restore(); // end puppet
  }

  // ============================================================================
  // TORN-PAPER SUBTITLES & FLOATING TAPE BANNERS (reference-exact typography)
  // ============================================================================
  function buildTornRectPath(ctx, x, y, w, h, seed = 42, amp = 4.2) {
    const rng = mulberry32(seed);
    const step = 7;
    ctx.beginPath();
    ctx.moveTo(x, y + (rng() - 0.5) * amp);
    // Top torn edge
    for (let px = x + step; px < x + w; px += step) {
      ctx.lineTo(px, y + (rng() - 0.5) * amp);
    }
    ctx.lineTo(x + w, y + (rng() - 0.5) * amp);
    // Right torn edge
    for (let py = y + step; py < y + h; py += step) {
      ctx.lineTo(x + w + (rng() - 0.5) * amp * 0.8, py);
    }
    ctx.lineTo(x + w, y + h + (rng() - 0.5) * amp);
    // Bottom torn edge
    for (let px = x + w - step; px > x; px -= step) {
      ctx.lineTo(px, y + h + (rng() - 0.5) * amp);
    }
    ctx.lineTo(x, y + h + (rng() - 0.5) * amp);
    // Left torn edge
    for (let py = y + h - step; py > y; py -= step) {
      ctx.lineTo(x + (rng() - 0.5) * amp * 0.8, py);
    }
    ctx.closePath();
  }

  // Bottom White Torn-Paper Subtitle with Word-by-Word Crimson Highlight
  function drawTornSubtitle(ctx, phrase, progress, cardIndex = 0, yCenter = 975, opts = {}) {
    if (!phrase) return;
    // Supports plain string, or V11 Whisper/SRT cue object { words: [{ w, s, e }], time }
    let words = [];
    let activeIdx = 0;
    let activeLocalP = 0.5;
    if (typeof phrase === "object" && Array.isArray(phrase.words)) {
      const cues = phrase.words;
      const nowT = phrase.time ?? opts.time ?? 0;
      words = cues.map((c) => String(c.w || c.word || "").replace(/\*/g, ""));
      activeIdx = cues.length - 1;
      for (let i = 0; i < cues.length; i++) {
        if (nowT <= cues[i].e || i === cues.length - 1) {
          activeIdx = i;
          activeLocalP = Math.max(0, Math.min(1, (nowT - cues[i].s) / Math.max(0.05, cues[i].e - cues[i].s)));
          break;
        }
      }
      phrase = words.join(" ");
    } else {
      words = String(phrase).trim().split(/\s+/).map((w) => w.replace(/\*/g, ""));
      const weights = words.map((w) => Math.max(2, w.replace(/[^A-Za-z0-9]/g, "").length) + 1.2);
      const totalW = weights.reduce((a, b) => a + b, 0);
      const target = Math.max(0, Math.min(0.9999, progress)) * totalW;
      let acc = 0;
      for (let i = 0; i < words.length; i++) {
        if (target < acc + weights[i] || i === words.length - 1) {
          activeIdx = i;
          activeLocalP = Math.max(0, Math.min(1, (target - acc) / weights[i]));
          break;
        }
        acc += weights[i];
      }
    }

    // Gentle pop-in during first 110ms of a card
    const pop = Math.min(1, progress * 9.5);
    const scale = 0.94 + 0.06 * (1 - Math.pow(1 - pop, 3));
    const tilt = ((cardIndex % 3) - 1) * 0.008; // very subtle organic angle

    ctx.save();
    ctx.translate(W * 0.5, yCenter);
    ctx.scale(scale, scale);
    ctx.rotate(tilt);

    const fontSize = phrase.length > 20 ? 46 : 52;
    ctx.font = `400 ${fontSize}px "Anton", "Bebas Neue", sans-serif`;
    ctx.textBaseline = 'middle';

    const spaceW = ctx.measureText(' ').width * 1.18;
    const wordWidths = words.map((w) => ctx.measureText(w).width);
    const totalTextW =
      wordWidths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, words.length - 1);

    const padX = 28;
    const padY = 17;
    const boxW = totalTextW + padX * 2;
    const boxH = fontSize + padY * 2;

    // Torn white paper strip + strong theatre drop-shadow
    ctx.save();
    buildTornRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 700 + cardIndex * 37, 4.6);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.52)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#F7F5EE';
    ctx.fill();
    ctx.restore();

    // Subtle paper grain border on subtitle card
    ctx.save();
    buildTornRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 700 + cardIndex * 37, 4.6);
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // Render each word: ONLY the active spoken word turns vivid crimson RED (#DF1E18) with subtle kinetic pop
    let curX = -totalTextW / 2;
    for (let i = 0; i < words.length; i++) {
      const isAct = i === activeIdx;
      ctx.save();
      ctx.translate(curX + wordWidths[i] * 0.5, 2);
      if (isAct) {
        const kPop = 1 + 0.055 * Math.sin(Math.min(1, activeLocalP * 2.4) * Math.PI);
        ctx.scale(kPop, kPop);
      }
      ctx.fillStyle = isAct ? '#DF1E18' : '#181818';
      ctx.fillText(words[i], -wordWidths[i] * 0.5, 0);
      ctx.restore();
      curX += wordWidths[i] + spaceW;
    }

    ctx.restore();
  }

  // Floating Yellow Hook Banner or Cream Location/Year Paper Stamp
  function drawPaperTag(ctx, text, x, y, opts = {}) {
    const p = Math.max(0, Math.min(1, opts.progress ?? 1));
    if (p <= 0.01) return;
    // Overshoot spring pop
    const spring = p < 1 ? 1 - Math.pow(1 - p, 3) * Math.cos(p * Math.PI * 1.4) : 1;

    const variant = opts.variant || 'yellow'; // 'yellow', 'cream', 'dark_green'
    const fontSize = opts.fontSize || (variant === 'yellow' ? 38 : 26);
    const angle = ((opts.tilt ?? -1.8) * Math.PI) / 180;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(spring, spring);
    ctx.rotate(angle);

    ctx.font = `400 ${fontSize}px "Anton", "Bebas Neue", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tw = ctx.measureText(text).width;
    const padX = opts.padX ?? (variant === 'yellow' ? 28 : 18);
    const padY = opts.padY ?? (variant === 'yellow' ? 14 : 9);
    const bw = tw + padX * 2;
    const bh = fontSize + padY * 2;

    buildTornRectPath(ctx, -bw / 2, -bh / 2, bw, bh, opts.seed ?? 123, 3.8);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    if (variant === 'yellow') {
      ctx.fillStyle = '#F2C51C';
    } else if (variant === 'dark_green') {
      ctx.fillStyle = '#36543B';
    } else {
      ctx.fillStyle = '#EDE6D4';
    }
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.fillStyle = variant === 'dark_green' ? '#F6F2E6' : '#1E1B17';
    ctx.fillText(text, 0, 2);
    ctx.restore();
  }

  // ============================================================================
  // SIGNATURE CINEMATIC DIORAMA TRANSITIONS
  // ============================================================================
  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  // 1) Portal Zoom-Through (Scene B appears inside a glowing frame in Scene A, then zooms full-screen!)
  // 1) PORTAL ZOOM — reference-accurate (jensen-story 8.9s): the window first
  //    PREVIEWS the next scene inside it (teaser zoom + warm pulse), then the
  //    camera pushes through — window expands faster than the frame — bright
  //    landing flash, settle.
  function transitionPortalZoom(ctx, canvasA, canvasB, rect, rawP) {
    const p = Math.max(0, Math.min(1, rawP));
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;

    if (p < 0.42) {
      // PHASE A — preview: A static, B teased inside the window
      ctx.drawImage(canvasA, 0, 0);
      const q = p / 0.42;
      ctx.save();
      ctx.beginPath();
      ctx.rect(rect.x, rect.y, rect.w, rect.h);
      ctx.clip();
      const bz = 1.08 + q * 0.16;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(bz, bz);
      ctx.translate(-W / 2, -H / 2);
      ctx.drawImage(canvasB, 0, 0);
      ctx.restore();
      ctx.fillStyle = `rgba(255, 244, 206, ${0.28 + 0.36 * Math.sin(q * Math.PI)})`;
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      ctx.strokeStyle = `rgba(255, 240, 200, ${0.55 * q})`;
      ctx.lineWidth = 5;
      ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
      ctx.restore();
    } else if (p < 0.88) {
      // PHASE B — push through: frame drifts, window EXPANDS aggressively
      const q = (p - 0.42) / 0.46;
      const frameScale = 1 + q * 0.55;
      const expand = 1 + Math.pow(q, 1.3) * 7.2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(frameScale, frameScale);
      ctx.translate(-cx, -cy);
      ctx.drawImage(canvasA, 0, 0);
      const rw = (rect.w * expand) / frameScale;
      const rh = (rect.h * expand) / frameScale;
      ctx.save();
      ctx.beginPath();
      ctx.rect(cx - rw / 2, cy - rh / 2, rw, rh);
      ctx.clip();
      ctx.drawImage(canvasB, 0, 0);
      const flash = Math.pow(q, 2.2) * 0.5;
      const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(rw, rh) * 0.6);
      rg.addColorStop(0, `rgba(255, 248, 224, ${flash})`);
      rg.addColorStop(1, 'rgba(255, 248, 224, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(cx - rw / 2, cy - rh / 2, rw, rh);
      ctx.restore();
      const vg = ctx.createRadialGradient(cx, cy, W * 0.18, cx, cy, W * 0.75);
      vg.addColorStop(0, 'rgba(12, 8, 5, 0)');
      vg.addColorStop(1, `rgba(12, 8, 5, ${0.42 * Math.sin(q * Math.PI)})`);
      ctx.fillStyle = vg;
      ctx.fillRect(-W, -H, W * 3, H * 3);
      ctx.restore();
    } else {
      // PHASE C — landing settle
      const q = (p - 0.88) / 0.12;
      const s = 1.06 - 0.06 * easeInOutCubic(q);
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(s, s);
      ctx.translate(-W / 2, -H / 2);
      ctx.drawImage(canvasB, 0, 0);
      ctx.restore();
      if (q < 0.6) {
        ctx.fillStyle = `rgba(255, 248, 224, ${(1 - q / 0.6) * 0.22})`;
        ctx.fillRect(0, 0, W, H);
      }
    }
  }

  // 2) 3D Hinged Theatre Wall Rotation (perspective vertical-strip cube turn, exact match to 7.4s & 40.3s!)
  // Cached cream year-wall (reference: 2026 → 1973 cardstock wall, big red Anton year)
  const yearWallCache = new Map();
  function getYearWallCanvas(year) {
    let c = yearWallCache.get(String(year));
    if (!c) {
      c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const b = c.getContext('2d');
      b.fillStyle = '#EFE8D4';
      b.fillRect(0, 0, W, H);
      b.strokeStyle = 'rgba(150, 138, 116, 0.18)';
      b.lineWidth = 2;
      b.beginPath(); b.moveTo(W / 2, 0); b.lineTo(W / 2, H); b.stroke();
      b.strokeStyle = 'rgba(150, 138, 116, 0.10)';
      for (let i = 1; i < 6; i++) {
        b.beginPath(); b.moveTo(0, (H / 6) * i); b.lineTo(W, (H / 6) * i); b.stroke();
      }
      const g = b.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.72);
      g.addColorStop(0, 'rgba(255, 252, 240, 0.16)');
      g.addColorStop(1, 'rgba(112, 98, 74, 0.22)');
      b.fillStyle = g;
      b.fillRect(0, 0, W, H);
      b.fillStyle = '#C8352B';
      b.font = '150px "Anton", sans-serif';
      b.textAlign = 'center';
      b.textBaseline = 'middle';
      b.fillText(String(year), W / 2, H * 0.46);
      yearWallCache.set(String(year), c);
    }
    return c;
  }

  // 2) WALL3D — reference-accurate DOUBLE-DOOR + ODOMETER YEAR WALL
  //    (jensen-story 3.7s / 21.85s / 40.45s): the scene swings open like a door
  //    → behind it a cream year wall whose digits ROLL odometer-style → the year
  //    wall opens as double doors revealing the next scene.
  //    opts.years = [fromYear, toYear] · opts.hinge = 'left' | 'right'
  //    Without years it is a single clean door-open onto the next scene.
  function transition3DWallTurn(ctx, canvasA, canvasB, rawP, opts = {}) {
    const p = Math.max(0, Math.min(1, rawP));
    const years = opts.years || null;
    const hingeLeft = (opts.hinge || 'right') === 'left';

    const drawDoorStage = (q) => {
      const openW = W * (1 - q);
      const hingeX = hingeLeft ? 0 : W;
      ctx.drawImage(years ? getYearWallCanvas(years[0]) : canvasB, 0, 0);
      if (openW > 2) {
        ctx.save();
        ctx.translate(hingeX, 0);
        if (!hingeLeft) ctx.scale(-1, 1);
        ctx.scale(1 - q, 1);
        ctx.drawImage(canvasA, 0, 0, W, H, 0, 0, W, H);
        ctx.fillStyle = `rgba(18, 12, 8, ${0.14 + 0.46 * Math.sin(q * Math.PI / 2)})`;
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#D9CFB8';
        ctx.fillRect(W * (1 - q) - 4, 0, 8, H);
        ctx.restore();
        const sg = ctx.createLinearGradient(hingeX, 0, hingeX + (hingeLeft ? 130 : -130), 0);
        sg.addColorStop(0, `rgba(16, 11, 7, ${0.14 + 0.44 * Math.sin(q * Math.PI / 2)})`);
        sg.addColorStop(1, 'rgba(16, 11, 7, 0)');
        ctx.fillStyle = sg;
        ctx.fillRect(hingeLeft ? 0 : W - 130, 0, 130, H);
      }
    };

    const drawOdometer = (q) => {
      ctx.drawImage(getYearWallCanvas(years[0]), 0, 0);
      ctx.save();
      ctx.beginPath();
      ctx.rect(W * 0.5 - 265, H * 0.46 - 108, 530, 216);
      ctx.clip();
      const y0 = H * 0.46 - q * 196;
      const y1 = H * 0.46 + 196 - q * 196;
      ctx.fillStyle = '#C8352B';
      ctx.font = '150px "Anton", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(years[0]), W / 2, y0);
      ctx.fillText(String(years[1]), W / 2, y1);
      ctx.fillStyle = `rgba(200, 53, 43, ${0.26 * Math.sin(q * Math.PI)})`;
      ctx.fillRect(W * 0.5 - 245, H * 0.46 - 108, 490, 216);
      ctx.restore();
      const g = ctx.createLinearGradient(0, H * 0.46 - 108, 0, H * 0.46 + 108);
      g.addColorStop(0, 'rgba(96, 82, 60, 0.22)');
      g.addColorStop(0.5, 'rgba(96, 82, 60, 0)');
      g.addColorStop(1, 'rgba(96, 82, 60, 0.22)');
      ctx.fillStyle = g;
      ctx.fillRect(W * 0.5 - 265, H * 0.46 - 108, 530, 216);
    };

    const drawWallDoors = (q) => {
      ctx.drawImage(canvasB, 0, 0);
      const lw = (W * 0.5) * (1 - q);
      if (lw > 2) {
        const shade = 0.10 + 0.40 * Math.sin(q * Math.PI / 2);
        // left door panel (hinge at screen left)
        ctx.save();
        ctx.scale(lw / (W * 0.5), 1);
        ctx.drawImage(getYearWallCanvas(years[1]), 0, 0, W * 0.5, H, 0, 0, W * 0.5, H);
        ctx.fillStyle = `rgba(18, 12, 8, ${shade})`;
        ctx.fillRect(0, 0, W * 0.5, H);
        ctx.restore();
        // right door panel (hinge at screen right)
        ctx.save();
        ctx.translate(W, 0);
        ctx.scale(-lw / (W * 0.5), 1);
        ctx.drawImage(getYearWallCanvas(years[1]), W * 0.5, 0, W * 0.5, H, 0, 0, W * 0.5, H);
        ctx.fillStyle = `rgba(18, 12, 8, ${shade})`;
        ctx.fillRect(0, 0, W * 0.5, H);
        ctx.restore();
        ctx.fillStyle = `rgba(240, 232, 214, ${0.8 * Math.sin(q * Math.PI)})`;
        ctx.fillRect(W / 2 - 3, 0, 6, H);
      }
    };

    if (!years) {
      drawDoorStage(easeInOutCubic(Math.min(1, p / 0.6)));
      return;
    }
    if (p < 0.32) {
      drawDoorStage(easeInOutCubic(p / 0.32));
    } else if (p < 0.66) {
      drawOdometer(easeInOutCubic((p - 0.34) / 0.32));
    } else {
      drawWallDoors(easeInOutCubic((p - 0.66) / 0.34));
    }
  }

  // 3) Split Center Theatre Doors Slide Open
  function transitionSplitDoors(ctx, canvasA, canvasB, rawP) {
    const p = easeInOutCubic(Math.max(0, Math.min(1, rawP)));
    ctx.drawImage(canvasB, 0, 0);
    const offset = (W * 0.54) * p;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 18;
    // Left half of Scene A slides left
    ctx.drawImage(canvasA, 0, 0, W / 2, H, -offset, 0, W / 2, H);
    // Right half of Scene A slides right
    ctx.drawImage(canvasA, W / 2, 0, W / 2, H, W / 2 + offset, 0, W / 2, H);
    ctx.restore();
  }

  // 4) Jagged White Torn-Paper Wipe (horizontal or vertical pull-up, exact match to 42.8s!)
  function transitionTornWipe(ctx, canvasA, canvasB, rawP, dir = 'up') {
    const p = easeInOutCubic(Math.max(0, Math.min(1, rawP)));
    ctx.drawImage(canvasB, 0, 0);

    const rng = mulberry32(8844);
    ctx.save();
    if (dir === 'up') {
      const edgeY = H * (1 - p);
      // White paper tear core underneath
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(W, 0);
      ctx.lineTo(W, edgeY + 14);
      for (let x = W; x >= 0; x -= 10) {
        ctx.lineTo(x, edgeY + 10 + (rng() - 0.5) * 14);
      }
      ctx.closePath();
      ctx.shadowColor = 'rgba(0,0,0,0.48)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#F5EFE2';
      ctx.fill();

      // Clip Scene A slightly above the white tear core
      const rng2 = mulberry32(8844);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(W, 0);
      ctx.lineTo(W, edgeY);
      for (let x = W; x >= 0; x -= 10) {
        ctx.lineTo(x, edgeY + (rng2() - 0.5) * 14);
      }
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(canvasA, 0, -H * p * 0.28);
    } else {
      // Left-to-right wipe
      const edgeX = W * (1 - p);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(edgeX + 12, 0);
      for (let y = 0; y <= H; y += 12) {
        ctx.lineTo(edgeX + 9 + (rng() - 0.5) * 14, y);
      }
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.shadowColor = 'rgba(0,0,0,0.48)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetX = 6;
      ctx.fillStyle = '#F5EFE2';
      ctx.fill();

      const rng2 = mulberry32(8844);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(edgeX, 0);
      for (let y = 0; y <= H; y += 12) {
        ctx.lineTo(edgeX + (rng2() - 0.5) * 14, y);
      }
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(canvasA, 0, 0);
    }
    ctx.restore();
  }

  // 5) Red & White Paper-Cloud Explosion Burst Transition (exact match to jensen-story 28.3s!)
  // Color helper for tint arrays
  function hexToRgb(hex) {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    const n = parseInt(c, 16);
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
  }
  function easeOutCubic(x) {
    return 1 - Math.pow(1 - x, 3);
  }

  // 5) SMOKE BURST — reference-accurate (28.3s / 36.6s): 50+ LARGE soft paper
  //    circles blast from center in the NEXT scene's palette (opts.tint), flood
  //    the screen at the cover peak, then thin out in place revealing the new
  //    scene beneath. Confetti bits ride the blast.
  function transitionSmokeBurst(ctx, canvasA, canvasB, rawP, opts = {}) {
    const p = Math.max(0, Math.min(1, rawP));
    const tint = opts.tint || ['#F4EFE4', '#E04E38', '#F2A83A'];

    if (p < 0.52) {
      const q = p / 0.52;
      const s = 1 + q * 0.05;
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(s, s);
      ctx.translate(-W / 2, -H / 2);
      ctx.drawImage(canvasA, 0, 0);
      ctx.restore();
    } else {
      ctx.drawImage(canvasB, 0, 0);
    }

    const rng = mulberry32(20080928);
    ctx.save();
    for (let i = 0; i < 56; i++) {
      const ang = rng() * Math.PI * 2;
      const dist = (0.12 + rng() * 0.95) * W * 0.62;
      const maxR = 52 + rng() * 95;
      const cx = W * 0.5 + Math.cos(ang) * dist * easeOutCubic(p);
      const cy = H * 0.5 + Math.sin(ang) * dist * easeOutCubic(p) - p * 30;
      const grow = Math.min(1, p / 0.42);
      const r = maxR * (0.14 + 0.86 * grow);
      const aIn = Math.min(1, p / 0.09);
      const aOut = p < 0.55 ? 1 : Math.max(0, 1 - (p - 0.55) / 0.4);
      const alpha = aIn * aOut;
      if (alpha <= 0.02 || r < 3) continue;
      const rgb = hexToRgb(tint[i % tint.length]);
      const g = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
      g.addColorStop(0, `rgba(${rgb}, ${0.95 * alpha})`);
      g.addColorStop(0.72, `rgba(${rgb}, ${0.82 * alpha})`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const wash = Math.sin(Math.min(1, p / 0.52) * Math.PI) * 0.22;
    ctx.fillStyle = `rgba(250, 244, 228, ${wash})`;
    ctx.fillRect(0, 0, W, H);
    const rng2 = mulberry32(777);
    for (let i = 0; i < 16; i++) {
      const ang = rng2() * Math.PI * 2;
      const dist = (0.2 + rng2() * 0.9) * W * 0.6 * easeOutCubic(p);
      const bx = W * 0.5 + Math.cos(ang) * dist;
      const by = H * 0.5 + Math.sin(ang) * dist;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(p * (rng2() - 0.5) * 9);
      ctx.fillStyle = `rgba(${hexToRgb(tint[i % tint.length])}, ${0.85 * Math.max(0, 1 - p)})`;
      ctx.fillRect(-7, -5, 14, 10);
      ctx.restore();
    }
    ctx.restore();
  }

  // Ready-made pose presets so any story scene gets instant expressive staging.
  // Arms: lShoulder/lElbow > 0 swing the LEFT arm outward; rShoulder/rElbow > 0 swing the RIGHT arm outward.
  const PUPPET_POSES = {
    idle: { mood: 'neutral', lShoulder: 12, lElbow: 10, rShoulder: 12, rElbow: 10 },
    happy: { mood: 'happy', lShoulder: 34, lElbow: 20, rShoulder: 34, rElbow: 20, lookY: -0.2 },
    laugh: { mood: 'laugh', lShoulder: 46, lElbow: 30, rShoulder: 46, rElbow: 30, headTilt: -4, lookY: -0.3 },
    sad: { mood: 'sad', lShoulder: 6, lElbow: 4, rShoulder: 6, rElbow: 4, lookY: 0.5, headTilt: 3 },
    defeated: { mood: 'sad', lShoulder: 3, lElbow: 2, rShoulder: 3, rElbow: 2, lookY: 0.6, headTilt: 6 },
    determined: { mood: 'determined', lShoulder: 10, lElbow: 26, rShoulder: 26, rElbow: 8, lookX: 0.6 },
    shock: { mood: 'shock', lShoulder: 52, lElbow: 40, rShoulder: 52, rElbow: 40, browLift: 1.5, lookY: -0.4 },
    angry: { mood: 'angry', lShoulder: 20, lElbow: 34, rShoulder: 20, rElbow: 34 },
    grit: { mood: 'grit', lShoulder: 24, lElbow: 36, rShoulder: 24, rElbow: 36 },
    explaining: { mood: 'neutral', lShoulder: 14, lElbow: 8, rShoulder: 44, rElbow: 26, lookX: 0.4 },
    pointingUp: { mood: 'determined', lShoulder: 10, lElbow: 6, rShoulder: 118, rElbow: 22, lookY: -0.5 },
    cheer: { mood: 'laugh', lShoulder: 128, lElbow: 18, rShoulder: 128, rElbow: 18, lookY: -0.5 },
    cower: { mood: 'shock', lShoulder: 8, lElbow: 52, rShoulder: 8, rElbow: 52, headTilt: 8, lookY: 0.6 },
    working: { mood: 'determined', lShoulder: 14, lElbow: 12, rShoulder: 58, rElbow: 24, lookY: 0.3 },
  };

  // ============================================================================
  // SHARED PRIMITIVES (also used by templates & scene painters)
  // ============================================================================
  // Wall & Floor two-tone cardstock stage
  function drawRoomStage(ctx, wallTop, wallBot, floorTop, floorBot, floorY = 855) {
    const wg = ctx.createLinearGradient(0, 0, 0, floorY);
    wg.addColorStop(0, wallTop);
    wg.addColorStop(1, wallBot);
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, W, floorY);
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, floorTop);
    fg.addColorStop(1, floorBot);
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);
    drawCutout(
      ctx,
      (c) => c.rect(-10, floorY - 10, W + 20, 14),
      adjustHex(floorTop, -18),
      { shadowBlur: 6, shadowOffsetY: 2 }
    );
  }

  // Warm/cool volumetric light cone
  function drawLightCone(ctx, xTop, yTop, wTop, xBot, yBot, wBot, colorTop, colorBot) {
    ctx.save();
    const g = ctx.createLinearGradient(xTop, yTop, xBot, yBot);
    g.addColorStop(0, colorTop);
    g.addColorStop(1, colorBot);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(xTop - wTop / 2, yTop);
    ctx.lineTo(xTop + wTop / 2, yTop);
    ctx.lineTo(xBot + wBot / 2, yBot);
    ctx.lineTo(xBot - wBot / 2, yBot);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Twinkling stars field
  function drawStars(ctx, rx, ry, rw, rh, seed, count, t) {
    const rng = mulberry32(seed);
    ctx.save();
    for (let i = 0; i < count; i++) {
      const sx = rx + rng() * rw;
      const sy = ry + rng() * rh;
      const sr = 1.0 + rng() * 2.2;
      const tw = 0.45 + 0.55 * Math.sin(t * (2 + rng() * 3) + rng() * 6.28);
      ctx.fillStyle = `rgba(255, 248, 224, ${tw * 0.85})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3) WHIP PAN — reference-accurate (8.9s): the whole frame slides out fast
  //    with heavy motion blur while the next scene slides in from the right;
  //    tiny settle bounce at the end. Captions stay pinned (drawn after).
  function transitionWhipPan(ctx, canvasA, canvasB, rawP) {
    const p = Math.max(0, Math.min(1, rawP));
    const q = easeInOutCubic(p);
    const bounce = p > 0.86 ? -Math.sin(((p - 0.86) / 0.14) * Math.PI) * 16 : 0;
    const xa = -q * 1.12 * W;
    const xb = (1 - q) * 1.12 * W + bounce;
    const blur = 2 + Math.sin(p * Math.PI) * 7.5;

    ctx.save();
    ctx.fillStyle = '#14100C';
    ctx.fillRect(0, 0, W, H);
    ctx.filter = `blur(${(blur * 0.85).toFixed(1)}px)`;
    ctx.drawImage(canvasA, xa, 0);
    ctx.filter = `blur(${blur.toFixed(1)}px)`;
    ctx.drawImage(canvasB, xb, 0);
    ctx.filter = 'none';
    const sa = Math.sin(p * Math.PI);
    for (let i = 0; i < 9; i++) {
      const yy = (i / 9) * H + ((i * 97) % 60);
      ctx.fillStyle = `rgba(244, 238, 222, ${0.10 * sa})`;
      ctx.fillRect(0, yy, W, 2 + (i % 3));
    }
    ctx.restore();
  }

  // Cached paper vehicle bodies for the vehicle wipe
  const vehicleCache = new Map();
  function getBusCanvas(vw, vh) {
    const key = `bus${vw}x${vh}`;
    let c = vehicleCache.get(key);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = vw;
    c.height = vh;
    const b = c.getContext('2d');
    b.fillStyle = '#3E6FB8';
    b.strokeStyle = 'rgba(24, 34, 52, 0.6)';
    b.lineWidth = 5;
    b.beginPath();
    b.roundRect(6, vh * 0.10, vw - 12, vh * 0.62, 42);
    b.fill();
    b.stroke();
    b.fillStyle = '#F2C51C';
    b.beginPath();
    b.roundRect(vw * 0.10, vh * 0.02, vw * 0.62, vh * 0.14, 24);
    b.fill();
    b.fillStyle = '#E8EEF2';
    for (let i = 0; i < 5; i++) {
      b.beginPath();
      b.roundRect(vw * (0.09 + i * 0.155), vh * 0.20, vw * 0.12, vh * 0.24, 14);
      b.fill();
    }
    b.fillStyle = '#2C4E86';
    b.beginPath();
    b.roundRect(vw * 0.86, vh * 0.20, vw * 0.09, vh * 0.44, 10);
    b.fill();
    for (const wx of [vw * 0.20, vw * 0.78]) {
      b.fillStyle = '#1A1A1E';
      b.beginPath(); b.arc(wx, vh * 0.80, vh * 0.14, 0, Math.PI * 2); b.fill();
      b.fillStyle = '#8B8F98';
      b.beginPath(); b.arc(wx, vh * 0.80, vh * 0.055, 0, Math.PI * 2); b.fill();
    }
    vehicleCache.set(key, c);
    return c;
  }
  function getCarCanvas(vw, vh) {
    const key = `car${vw}x${vh}`;
    let c = vehicleCache.get(key);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = vw;
    c.height = vh;
    const b = c.getContext('2d');
    b.fillStyle = '#A8322E';
    b.strokeStyle = 'rgba(40, 18, 16, 0.6)';
    b.lineWidth = 5;
    b.beginPath();
    b.moveTo(vw * 0.03, vh * 0.80);
    b.lineTo(vw * 0.10, vh * 0.38);
    b.quadraticCurveTo(vw * 0.14, vh * 0.18, vw * 0.34, vh * 0.16);
    b.lineTo(vw * 0.46, vh * 0.16);
    b.quadraticCurveTo(vw * 0.60, vh * 0.15, vw * 0.70, vh * 0.38);
    b.lineTo(vw * 0.97, vh * 0.50);
    b.quadraticCurveTo(vw * 1.0, vh * 0.62, vw * 0.97, vh * 0.80);
    b.closePath();
    b.fill();
    b.stroke();
    b.fillStyle = '#D8E6EE';
    b.beginPath();
    b.roundRect(vw * 0.36, vh * 0.22, vw * 0.30, vh * 0.22, 14);
    b.fill();
    for (const wx of [vw * 0.24, vw * 0.78]) {
      b.fillStyle = '#15151A';
      b.beginPath(); b.arc(wx, vh * 0.82, vh * 0.20, 0, Math.PI * 2); b.fill();
      b.fillStyle = '#9AA0A8';
      b.beginPath(); b.arc(wx, vh * 0.82, vh * 0.08, 0, Math.PI * 2); b.fill();
    }
    vehicleCache.set(key, c);
    return c;
  }

  // 4) VEHICLE WIPE — reference-accurate (5.6s bus / 24.4s car): a BIG blurred
  //    paper vehicle crosses L→R like a squeegee — the new scene is revealed
  //    BEHIND it (to its left), the old scene lingers to its right until the
  //    vehicle exits. opts.variant = 'bus' | 'car'
  function transitionVehicleWipe(ctx, canvasA, canvasB, rawP, opts = {}) {
    const p = Math.max(0, Math.min(1, rawP));
    const variant = opts.variant || 'bus';
    const q = (p - 0.10) / 0.80;

    if (q <= 0) {
      ctx.drawImage(canvasA, 0, 0);
      return;
    }
    ctx.drawImage(canvasB, 0, 0);
    if (q >= 1) return;

    const vh = variant === 'bus' ? 470 : 340;
    const vw = variant === 'bus' ? 980 : 880;
    const vy = 880 - vh + 30;
    const vx = -vw + q * (W + vw + 140);

    // old scene remains visible to the RIGHT of the vehicle
    const rightX = vx + vw;
    if (rightX < W) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(rightX, 0, W - rightX, H);
      ctx.clip();
      ctx.drawImage(canvasA, 0, 0);
      ctx.restore();
    }

    const body = variant === 'bus' ? getBusCanvas(vw, vh) : getCarCanvas(vw, vh);
    ctx.save();
    ctx.filter = 'blur(5px)';
    ctx.globalAlpha = 0.30;
    ctx.drawImage(body, vx - 46, vy);
    ctx.globalAlpha = 0.55;
    ctx.drawImage(body, vx + 46, vy);
    ctx.globalAlpha = 1;
    ctx.drawImage(body, vx, vy);
    ctx.filter = 'none';
    const rng = mulberry32(4747);
    for (let i = 0; i < 10; i++) {
      const sy = vy + rng() * vh;
      const sx = vx - 30 - rng() * 220;
      ctx.fillStyle = `rgba(240, 234, 220, ${0.14 + rng() * 0.14})`;
      ctx.fillRect(sx, sy, 90 + rng() * 160, 3 + rng() * 3);
    }
    ctx.restore();
  }


  // ---- CONFIGURABLE WATERMARK (default: @Sinket-X) --------------------------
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
  function getWatermark() { return WATERMARK_TEXT; }
  function drawWatermark(ctx, opts = {}) {
    const label = opts.text !== undefined ? opts.text : WATERMARK_TEXT;
    if (!label) return;
    ctx.save();
    const x = opts.x ?? W * 0.5;
    const y = opts.y ?? 898;
    const size = opts.size ?? 28;
    ctx.font = `${size}px "Anton", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(18, 12, 8, 0.30)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 1;
    ctx.globalAlpha = opts.alpha ?? 0.42;
    ctx.fillStyle = opts.color || '#FAF6EC';
    ctx.fillText(label.toUpperCase(), x, y);
    ctx.restore();
  }

  // ---- CENTER PAPER RIP-OPEN TRANSITION (V9) --------------------------------
  function transitionTornSplit(ctx, canvasA, canvasB, rawP) {
    const q = easeInOutCubic(Math.max(0, Math.min(1, rawP)));
    ctx.save();
    const sB = 1.06 - q * 0.06;
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(sB, sB);
    ctx.translate(-W * 0.5, -H * 0.5);
    ctx.drawImage(canvasB, 0, 0);
    ctx.restore();
    const rng = mulberry32(7331);
    const seam = [];
    for (let yy = -20; yy <= H + 20; yy += 28) {
      seam.push([W * 0.5 + Math.sin(yy * 0.015) * 28 + (rng() - 0.5) * 34, yy]);
    }
    const sep = q * (W * 0.58 + 70);
    const tilt = q * 0.045;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * sep, 0);
      ctx.translate(W * 0.5, H * 0.5);
      ctx.rotate(side * tilt);
      ctx.translate(-W * 0.5, -H * 0.5);
      const trace = (ox) => {
        ctx.beginPath();
        ctx.moveTo(side < 0 ? -80 : W + 80, -30);
        for (const [sx, sy] of seam) ctx.lineTo(sx + ox, sy);
        ctx.lineTo(side < 0 ? -80 : W + 80, H + 30);
        ctx.closePath();
      };
      ctx.save();
      ctx.shadowColor = 'rgba(12, 8, 6, 0.55)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetX = -side * 6;
      trace(-side * 12);
      ctx.fillStyle = '#FAF6EE';
      ctx.fill();
      ctx.restore();
      ctx.save();
      trace(0);
      ctx.clip();
      ctx.drawImage(canvasA, 0, 0);
      ctx.restore();
      ctx.restore();
    }
  }

  window.PaperEngine = {
    W,
    H,
    mulberry32,
    adjustHex,
    initPaperTextures,
    applyPaperFinish,
    drawCutout,
    drawPuppet,
    PUPPET_POSES,
    drawTornSubtitle,
    drawPaperTag,
    buildTornRectPath,
    drawRoomStage,
    drawLightCone,
    drawStars,
    transitionPortalZoom,
    transition3DWallTurn,
    transitionSplitDoors,
    transitionTornWipe,
    transitionSmokeBurst,
    transitionWhipPan,
    transitionVehicleWipe,
    easeInOutCubic,
    setWatermark,
    getWatermark,
    drawWatermark,
    transitionTornSplit,
  };
})();
