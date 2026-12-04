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

    // Optional subtle theatre center panel seam (seen in several iamnamang scenes)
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
  // TORN-PAPER SUBTITLES & FLOATING TAPE BANNERS (EXACT IAMNAMANG TYPOGRAPHY)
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
  function drawTornSubtitle(ctx, phrase, progress, cardIndex = 0, yCenter = 975) {
    if (!phrase) return;
    const words = phrase.trim().split(/\s+/);
    const activeIdx = Math.min(words.length - 1, Math.floor(progress * words.length));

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

    // Render each word: active word in punchy crimson (#D11F1F), others in deep ink (#181818)
    let curX = -totalTextW / 2;
    for (let i = 0; i < words.length; i++) {
      ctx.fillStyle = i === activeIdx ? '#D42020' : '#181818';
      ctx.fillText(words[i], curX, 2);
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
  function transitionPortalZoom(ctx, canvasA, canvasB, rect, rawP) {
    const p = easeInOutCubic(Math.max(0, Math.min(1, rawP)));
    // Compute zoom transform so at p=0 rect is at rect, and at p=1 rect maps to [0,0,W,H]
    const scaleEnd = Math.max(W / rect.w, H / rect.h);
    const scale = 1 + (scaleEnd - 1) * Math.pow(p, 1.55);
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;

    ctx.save();
    // Translate center of portal toward screen center while scaling up
    const targetX = cx + (W / 2 - cx) * p;
    const targetY = cy + (H / 2 - cy) * p;
    ctx.translate(targetX, targetY);
    ctx.scale(scale, scale);
    ctx.translate(-cx, -cy);

    ctx.drawImage(canvasA, 0, 0);

    // Draw Scene B clipped inside the glowing portal rect!
    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();
    ctx.drawImage(canvasB, rect.x, rect.y, rect.w, rect.h);
    // Warm portal flash during initial reveal
    if (p < 0.35) {
      ctx.fillStyle = `rgba(255, 248, 220, ${(1 - p / 0.35) * 0.65})`;
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    }
    ctx.restore();

    ctx.restore();
  }

  // 2) 3D Hinged Theatre Wall Rotation (perspective vertical-strip cube turn, exact match to 7.4s & 40.3s!)
  function transition3DWallTurn(ctx, canvasA, canvasB, rawP) {
    const p = easeInOutCubic(Math.max(0, Math.min(1, rawP)));
    ctx.fillStyle = '#181411';
    ctx.fillRect(0, 0, W, H);

    const strips = 48;
    const angleA = p * (Math.PI / 2); // 0 -> 90 deg
    const angleB = (1 - p) * (Math.PI / 2); // 90 -> 0 deg
    const splitX = W * (1 - p);

    // Left turning wall (Scene A hinging away on left edge)
    if (splitX > 2) {
      for (let i = 0; i < strips; i++) {
        const u0 = i / strips;
        const u1 = (i + 1) / strips;
        const sx = u0 * W;
        const sw = W / strips + 1;
        const dx0 = u0 * splitX;
        const dx1 = u1 * splitX;
        // Perspective vertical foreshortening away from hinge
        const depth = Math.sin(angleA) * u0 * 0.16;
        const dh = H * (1 - depth);
        const dy = (H - dh) / 2;
        ctx.drawImage(canvasA, sx, 0, sw, H, dx0, dy, dx1 - dx0 + 1, dh);
      }
      // Dynamic shadow as wall turns away from light
      ctx.fillStyle = `rgba(10, 7, 5, ${p * 0.55})`;
      ctx.fillRect(0, 0, splitX, H);
    }

    // Cardboard wall thickness edge right at splitX!
    ctx.fillStyle = '#DDD3BE';
    ctx.fillRect(splitX - 5, 0, 10, H);

    // Right incoming wall (Scene B hinging into view from right)
    const rightW = W - splitX;
    if (rightW > 2) {
      for (let i = 0; i < strips; i++) {
        const u0 = i / strips;
        const u1 = (i + 1) / strips;
        const sx = u0 * W;
        const sw = W / strips + 1;
        const dx0 = splitX + u0 * rightW;
        const dx1 = splitX + u1 * rightW;
        const depth = Math.sin(angleB) * (1 - u0) * 0.16;
        const dh = H * (1 - depth);
        const dy = (H - dh) / 2;
        ctx.drawImage(canvasB, sx, 0, sw, H, dx0, dy, dx1 - dx0 + 1, dh);
      }
      ctx.fillStyle = `rgba(10, 7, 5, ${(1 - p) * 0.48})`;
      ctx.fillRect(splitX, 0, rightW, H);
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
  function transitionSmokeBurst(ctx, canvasA, canvasB, rawP) {
    const p = Math.max(0, Math.min(1, rawP));
    ctx.drawImage(p < 0.5 ? canvasA : canvasB, 0, 0);

    const rng = mulberry32(20080928);
    const intensity = Math.sin(p * Math.PI); // peaks at p=0.5!
    ctx.save();
    for (let i = 0; i < 68; i++) {
      const cx = W * 0.5 + (rng() - 0.5) * W * 1.25;
      const cy = H * 0.5 + (rng() - 0.5) * H * 1.15;
      const maxR = 45 + rng() * 95;
      const driftY = -p * (50 + rng() * 110);
      const r = maxR * Math.pow(intensity, 0.65);
      if (r < 2) continue;
      const pick = rng();
      ctx.fillStyle =
        pick < 0.45
          ? `rgba(244, 239, 228, ${0.88 * intensity})`
          : pick < 0.78
          ? `rgba(224, 78, 56, ${0.84 * intensity})`
          : `rgba(242, 168, 58, ${0.82 * intensity})`;
      ctx.beginPath();
      ctx.arc(cx, cy + driftY, r, 0, Math.PI * 2);
      ctx.fill();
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

  // The reverse side of a sheet of paper (bleed-through print + soft creases)
  function drawPaperBack(ctx, x, y, w, h, seed = 12) {
    const rng = mulberry32(seed);
    ctx.save();
    ctx.fillStyle = '#EFE7D2';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(120, 108, 88, 0.15)';
    ctx.lineWidth = Math.max(2, w * 0.006);
    for (let i = 0; i < 9; i++) {
      const ly = y + (i + 0.55) * (h / 9) + rng() * 6;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.05 + rng() * w * 0.06, ly);
      ctx.lineTo(x + w * (0.55 + rng() * 0.38), ly);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(92, 78, 58, 0.13)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) {
      const cx0 = x + rng() * w;
      const cy0 = y + rng() * h;
      ctx.beginPath();
      ctx.moveTo(cx0, cy0);
      ctx.lineTo(cx0 + (rng() - 0.5) * w * 0.4, cy0 + (rng() - 0.5) * h * 0.3);
      ctx.stroke();
    }
    // edge darkening so the sheet reads physical
    const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, 'rgba(80, 66, 48, 0.10)');
    g.addColorStop(0.5, 'rgba(80, 66, 48, 0)');
    g.addColorStop(1, 'rgba(80, 66, 48, 0.12)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  // Crease overlay that sells the "crumpling sheet" look
  function drawCreaseOverlay(ctx, x, y, w, h, seed, intensity = 1) {
    const rng = mulberry32(seed);
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const isLight = i % 2 === 0;
      ctx.strokeStyle = isLight
        ? `rgba(255, 250, 236, ${0.34 * intensity})`
        : `rgba(58, 46, 34, ${0.30 * intensity})`;
      ctx.lineWidth = isLight ? 1.6 + rng() * 1.6 : 2.4 + rng() * 2.6;
      let px = x + rng() * w;
      let py = y + rng() * h;
      ctx.beginPath();
      ctx.moveTo(px, py);
      const segs = 3 + Math.floor(rng() * 3);
      for (let s = 0; s < segs; s++) {
        px += (rng() - 0.5) * w * 0.42;
        py += (rng() - 0.5) * h * 0.30;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    // corner crush shading
    const g = ctx.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * 0.18, x + w / 2, y + h / 2, Math.max(w, h) * 0.62);
    g.addColorStop(0, 'rgba(40, 30, 20, 0)');
    g.addColorStop(1, `rgba(40, 30, 20, ${0.34 * intensity})`);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  // ============================================================================
  // SIGNATURE TRANSITIONS — SERIES 2 (paper-physics scene switches)
  // All share signature: (mainCtx, bufA, bufB, rawP) — A outgoing, B incoming.
  // ============================================================================

  // 1) ACCORDION FOLD — screen splits into zigzag paper columns that fold away
  //    one-by-one (alternating hinge direction), revealing the next scene.
  function transitionAccordionFold(mainCtx, bufA, bufB, rawP) {
    const p = Math.max(0, Math.min(1, rawP));
    mainCtx.drawImage(bufB, 0, 0);
    const N = 6;
    const colW = W / N;
    for (let i = 0; i < N; i++) {
      const start = i * 0.085;
      const lp = Math.max(0, Math.min(1, (p - start) / 0.58));
      if (lp >= 1) continue;
      const hingeLeft = i % 2 === 0;
      const ang = lp * Math.PI / 2;
      const sc = Math.cos(ang);
      const shade = Math.sin(ang);
      const hingeX = hingeLeft ? i * colW : (i + 1) * colW;
      // cast shadow on the revealed scene, on the side the flap folds toward
      if (shade > 0.02) {
        const sg = mainCtx.createLinearGradient(hingeX, 0, hingeX + (hingeLeft ? 34 : -34), 0);
        sg.addColorStop(0, `rgba(16, 11, 7, ${0.30 * shade})`);
        sg.addColorStop(1, 'rgba(16, 11, 7, 0)');
        mainCtx.fillStyle = sg;
        mainCtx.fillRect(hingeLeft ? hingeX - 34 : hingeX, 0, 34, H);
      }
      if (sc > 0.006) {
        mainCtx.save();
        mainCtx.translate(hingeX, 0);
        if (!hingeLeft) mainCtx.scale(-1, 1);
        mainCtx.scale(sc, 1);
        mainCtx.drawImage(bufA, i * colW, 0, colW, H, 0, 0, colW, H);
        // turning-paper darkening
        mainCtx.fillStyle = `rgba(22, 15, 9, ${0.34 * shade})`;
        mainCtx.fillRect(0, 0, colW, H);
        // bright fold-edge flash near the hinge mid-fold
        mainCtx.fillStyle = `rgba(255, 248, 232, ${0.5 * Math.sin(lp * Math.PI)})`;
        mainCtx.fillRect(0, 0, 2.5, H);
        mainCtx.restore();
      }
    }
  }

  // 2) PAGE TURN — the scene is a book page: it lifts, turns around the spine
  //    (with a two-strip curl), shows its paper back, and drifts off-screen left.
  function transitionPageTurn(mainCtx, bufA, bufB, rawP) {
    const p = Math.max(0, Math.min(1, rawP));
    const spineX = W * 0.5;
    const pageW = W - spineX;
    if (p < 0.5) {
      mainCtx.drawImage(bufA, 0, 0);
      const q = p / 0.5;
      const ang = q * Math.PI / 2;
      // spine shadow on the sheet below the lifting page
      const sg = mainCtx.createLinearGradient(spineX, 0, spineX + 90, 0);
      sg.addColorStop(0, `rgba(18, 12, 8, ${0.30 * Math.sin(ang)})`);
      sg.addColorStop(1, 'rgba(18, 12, 8, 0)');
      mainCtx.fillStyle = sg;
      mainCtx.fillRect(spineX, 0, 90, H);
      // flipping page in two sub-strips (curl illusion)
      const subW = pageW / 2;
      for (let s = 0; s < 2; s++) {
        const a2 = Math.max(0.01, ang - s * 0.11);
        const sc = Math.cos(a2);
        if (sc <= 0.01) continue;
        const sx = spineX + s * subW;
        mainCtx.save();
        mainCtx.translate(sx, 0);
        mainCtx.scale(sc, 1);
        mainCtx.drawImage(bufA, sx, 0, subW, H, 0, 0, subW, H);
        mainCtx.fillStyle = `rgba(24, 16, 10, ${0.30 * Math.sin(a2)})`;
        mainCtx.fillRect(0, 0, subW, H);
        mainCtx.restore();
      }
    } else {
      mainCtx.drawImage(bufB, 0, 0);
      const q = (p - 0.5) / 0.5;
      const exitP = Math.max(0, Math.min(1, (p - 0.58) / 0.42));
      const offX = -Math.pow(exitP, 1.55) * (spineX + 220);
      // shadow under the drifting page
      const shA = 0.26 * (1 - q);
      const shg = mainCtx.createLinearGradient(spineX - 60, 0, spineX + 40, 0);
      shg.addColorStop(0, 'rgba(18, 12, 8, 0)');
      shg.addColorStop(1, `rgba(18, 12, 8, ${shA})`);
      mainCtx.fillStyle = shg;
      mainCtx.fillRect(spineX - 60, 0, 100, H);
      const f = Math.max(0.02, q);
      mainCtx.save();
      mainCtx.translate(spineX + offX, 0);
      mainCtx.scale(-f, 1);
      drawPaperBack(mainCtx, 0, 0, pageW, H, 91);
      mainCtx.restore();
      // a few loose paper bits flutter off with the page
      const rng = mulberry32(515);
      for (let i = 0; i < 7; i++) {
        const bx = spineX - rng() * 300 - q * 380;
        const by = rng() * H + Math.sin(q * 9 + i) * 40;
        if (bx < -30) continue;
        mainCtx.save();
        mainCtx.translate(bx, by);
        mainCtx.rotate(q * (rng() - 0.5) * 5);
        mainCtx.fillStyle = `rgba(238, 229, 208, ${0.85 * (1 - q * 0.4)})`;
        mainCtx.fillRect(-7, -5, 14, 10);
        mainCtx.restore();
      }
    }
  }

  // 3) CRUMPLE & TOSS — the old scene crumples into a paper ball (creases grow,
  //    edges round off) and is tossed off-screen, leaving the new scene behind.
  function transitionCrumpleToss(mainCtx, bufA, bufB, rawP) {
    const p = Math.max(0, Math.min(1, rawP));
    mainCtx.drawImage(bufB, 0, 0);
    const SHRINK = 0.40;
    const s1 = Math.max(0, Math.min(1, p / SHRINK));
    const scale = 1 - 0.60 * s1;
    const cx = W * 0.5 + 70 * s1;
    let cy = H * 0.42;
    let rot = Math.sin(s1 * Math.PI * 2) * 0.08;
    let gone = false;
    if (p >= SHRINK) {
      const s2 = Math.max(0, Math.min(1, (p - SHRINK) / 0.33));
      cy = H * 0.42 + s2 * s2 * (H * 0.85);
      rot += s2 * 2.6;
      gone = s2 >= 1;
    }
    if (!gone) {
      const w = W * scale;
      const h = H * scale;
      mainCtx.save();
      mainCtx.translate(cx, cy);
      mainCtx.rotate(rot);
      // crumple rounding: corners round off as the sheet crushes
      const cr = Math.min(w, h) * 0.5 * s1 * 0.72;
      mainCtx.beginPath();
      mainCtx.roundRect(-w / 2, -h / 2, w, h, cr);
      mainCtx.clip();
      mainCtx.drawImage(bufA, -w / 2, -h / 2, w, h);
      drawCreaseOverlay(mainCtx, -w / 2, -h / 2, w, h, 4242, 0.35 + 0.65 * s1);
      // jagged torn outline
      mainCtx.restore();
      const rng = mulberry32(808);
      mainCtx.save();
      mainCtx.translate(cx, cy);
      mainCtx.rotate(rot);
      mainCtx.strokeStyle = `rgba(244, 238, 222, ${0.5 + 0.4 * s1})`;
      mainCtx.lineWidth = 3;
      mainCtx.beginPath();
      const steps = 14;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const rr = (Math.min(w, h) / 2) * (0.92 + rng() * 0.16) * (1 + 0.18 * s1);
        const ox = Math.cos(a) * rr * (w >= h ? 1.12 : 0.9);
        const oy = Math.sin(a) * rr * (w >= h ? 0.9 : 1.12);
        if (i === 0) mainCtx.moveTo(ox, oy); else mainCtx.lineTo(ox, oy);
      }
      mainCtx.stroke();
      mainCtx.restore();
    }
    // leftover paper scraps flutter down after the toss
    if (p > 0.5) {
      const rng = mulberry32(919);
      const q = (p - 0.5) / 0.5;
      for (let i = 0; i < 12; i++) {
        const bx = 300 + rng() * 260 + Math.sin(q * 7 + i * 1.7) * 30;
        const by = cy + q * (rng() * 500 + 120);
        const ba = (1 - q) * 0.9;
        if (ba <= 0.03) continue;
        mainCtx.save();
        mainCtx.translate(bx, by);
        mainCtx.rotate(q * (rng() - 0.5) * 6 + i);
        mainCtx.fillStyle = `rgba(240, 233, 214, ${ba})`;
        mainCtx.fillRect(-6, -4, 12, 8);
        mainCtx.restore();
      }
    }
  }

  // 4) FOLD TO PAPER PLANE — the scene folds in half (down), folds again
  //    (sideways) into a quarter sheet, gets pressed small, detaches, becomes a
  //    paper plane and swoops off top-right leaving the new scene behind.
  function transitionFoldToPlane(mainCtx, bufA, bufB, rawP) {
    const p = Math.max(0, Math.min(1, rawP));
    const F1 = 0.18, F2 = 0.32, PRESS = 0.46;
    const halfH = H / 2;
    const halfW = W / 2;

    // landed-flap composite: bottom half = top half of A folded down (v-flip)
    const drawFlap1 = () => {
      mainCtx.save();
      mainCtx.translate(0, H);
      mainCtx.scale(1, -1);
      mainCtx.drawImage(bufA, 0, 0, W, halfH, 0, 0, W, halfH);
      mainCtx.fillStyle = 'rgba(30, 22, 14, 0.18)';
      mainCtx.fillRect(0, 0, W, halfH);
      mainCtx.restore();
      // fold seam shadow + bright crease flash
      const g = mainCtx.createLinearGradient(0, halfH - 26, 0, halfH + 26);
      g.addColorStop(0, 'rgba(20, 14, 8, 0.22)');
      g.addColorStop(0.5, 'rgba(20, 14, 8, 0.40)');
      g.addColorStop(1, 'rgba(20, 14, 8, 0.16)');
      mainCtx.fillStyle = g;
      mainCtx.fillRect(0, halfH - 26, W, 52);
    };
    // landed-flap composite after fold 2: bottom-right quadrant, double-flipped
    const drawFlap2 = () => {
      mainCtx.save();
      mainCtx.translate(W, H);
      mainCtx.scale(-1, -1);
      mainCtx.drawImage(bufA, 0, 0, halfW, halfH, 0, 0, halfW, halfH);
      mainCtx.fillStyle = 'rgba(30, 22, 14, 0.16)';
      mainCtx.fillRect(0, 0, halfW, halfH);
      mainCtx.restore();
      const g = mainCtx.createLinearGradient(halfW - 26, 0, halfW + 26, 0);
      g.addColorStop(0, 'rgba(20, 14, 8, 0.18)');
      g.addColorStop(0.5, 'rgba(20, 14, 8, 0.40)');
      g.addColorStop(1, 'rgba(20, 14, 8, 0.12)');
      mainCtx.fillStyle = g;
      mainCtx.fillRect(halfW - 26, halfH, 52, halfH);
    };
    // pressed mini sheet = quadrant content with custom transform
    const drawMiniSheet = (px, py, sc, rot) => {
      mainCtx.save();
      mainCtx.translate(px, py);
      mainCtx.rotate(rot);
      mainCtx.scale(sc, sc);
      mainCtx.translate(-halfW - halfW / 2, -halfH - halfH / 2);
      mainCtx.translate(W, H);
      mainCtx.scale(-1, -1);
      mainCtx.drawImage(bufA, 0, 0, halfW, halfH, 0, 0, halfW, halfH);
      mainCtx.fillStyle = 'rgba(30, 22, 14, 0.18)';
      mainCtx.fillRect(0, 0, halfW, halfH);
      // fold creases on the mini sheet
      mainCtx.strokeStyle = 'rgba(70, 55, 38, 0.45)';
      mainCtx.lineWidth = 2;
      mainCtx.beginPath();
      mainCtx.moveTo(0, halfH / 2); mainCtx.lineTo(halfW, halfH / 2);
      mainCtx.moveTo(halfW / 2, 0); mainCtx.lineTo(halfW / 2, halfH);
      mainCtx.stroke();
      mainCtx.restore();
    };

    mainCtx.drawImage(bufB, 0, 0);

    if (p < F1) {
      // top half of A lifts & folds down around the horizontal midline
      mainCtx.drawImage(bufA, 0, halfH, W, halfH, 0, halfH, W, halfH); // static bottom
      const q = p / F1;
      const sc = Math.cos(q * Math.PI / 2);
      if (sc > 0.01) {
        mainCtx.save();
        mainCtx.translate(0, halfH);
        mainCtx.scale(1, sc);
        mainCtx.drawImage(bufA, 0, 0, W, halfH, 0, -halfH, W, halfH);
        mainCtx.fillStyle = `rgba(24, 16, 10, ${0.3 * Math.sin(q * Math.PI / 2)})`;
        mainCtx.fillRect(0, -halfH, W, halfH);
        mainCtx.restore();
        // bright crease flash at the hinge
        mainCtx.fillStyle = `rgba(255, 248, 232, ${0.55 * Math.sin(q * Math.PI)})`;
        mainCtx.fillRect(0, halfH - 1.5, W, 3);
      }
    } else if (p < F2) {
      drawFlap1();
      const q = (p - F1) / (F2 - F1);
      const sc = Math.cos(q * Math.PI / 2);
      if (sc > 0.01) {
        mainCtx.save();
        mainCtx.translate(halfW, halfH);
        mainCtx.scale(sc, 1);
        mainCtx.drawImage(bufA, 0, halfH, halfW, halfH, 0, 0, halfW, halfH);
        mainCtx.fillStyle = `rgba(24, 16, 10, ${0.3 * Math.sin(q * Math.PI / 2)})`;
        mainCtx.fillRect(0, 0, halfW, halfH);
        mainCtx.restore();
        mainCtx.fillStyle = `rgba(255, 248, 232, ${0.55 * Math.sin(q * Math.PI)})`;
        mainCtx.fillRect(halfW - 1.5, halfH, 3, halfH);
      }
    } else if (p < PRESS) {
      drawFlap2();
      // quadrant begins pressing down into a mini sheet (shrink + drift to center)
      const q = (p - F2) / (PRESS - F2);
      const px = halfW + halfW / 2 - q * 110;
      const py = halfH + halfH / 2 - q * 260;
      const sc = 1 - 0.45 * q;
      drawMiniSheet(px, py, sc, -0.1 - 0.35 * q);
    } else {
      // flight: pressed sheet swaps to a paper plane and swoops off top-right
      const q = (p - PRESS) / (1 - PRESS);
      if (q < 0.10) {
        // hand-off: mini sheet continues drifting along the flight start
        drawMiniSheet(430 + q * 40, 700 - q * 60, 0.55 - q, -0.45 - q * 2);
      } else {
        const fq = (q - 0.10) / 0.90;
        const flight = (tq) => [400 + Math.pow(tq, 1.7) * 760, 660 - Math.pow(tq, 1.7) * 820];
        const [px, py] = flight(fq);
        const rot = -0.45 - fq * 0.6 + Math.sin(fq * 9) * 0.05;
        const sc = 1.05 - fq * 0.55;
        // swoosh trail along the flight path
        mainCtx.save();
        mainCtx.strokeStyle = `rgba(240, 234, 216, ${0.5 * (1 - fq * 0.55)})`;
        mainCtx.lineWidth = 3;
        mainCtx.setLineDash([10, 13]);
        mainCtx.beginPath();
        for (let s = 0; s <= 10; s++) {
          const tq = Math.max(0, fq - 0.14 - s * 0.012);
          const [tx, ty] = flight(tq);
          if (s === 0) mainCtx.moveTo(tx, ty); else mainCtx.lineTo(tx, ty);
        }
        mainCtx.stroke();
        mainCtx.restore();
        // trailing paper bits
        const rng = mulberry32(1337);
        for (let i = 0; i < 6; i++) {
          const tq = Math.max(0, fq - 0.05 * (1 + rng() * 2));
          const [tx, ty] = flight(tq);
          mainCtx.save();
          mainCtx.translate(tx + (rng() - 0.5) * 50, ty + (rng() - 0.5) * 50);
          mainCtx.rotate(fq * 7 + i);
          mainCtx.fillStyle = `rgba(240, 234, 216, ${0.7 * (1 - fq)})`;
          mainCtx.fillRect(-5, -4, 10, 8);
          mainCtx.restore();
        }
        // the plane (nose pointing right-up)
        mainCtx.save();
        mainCtx.translate(px, py);
        mainCtx.rotate(rot);
        mainCtx.scale(sc * 1.35, sc * 1.35);
        // under wing
        mainCtx.fillStyle = '#CFC3A6';
        mainCtx.strokeStyle = 'rgba(60, 48, 34, 0.55)';
        mainCtx.lineWidth = 2.2;
        mainCtx.beginPath();
        mainCtx.moveTo(52, 2); mainCtx.lineTo(-46, 34); mainCtx.lineTo(8, 16);
        mainCtx.closePath(); mainCtx.fill(); mainCtx.stroke();
        // top wing
        mainCtx.fillStyle = '#F2EAD6';
        mainCtx.beginPath();
        mainCtx.moveTo(52, 2); mainCtx.lineTo(-58, -6); mainCtx.lineTo(6, 8);
        mainCtx.closePath(); mainCtx.fill(); mainCtx.stroke();
        // body fold
        mainCtx.fillStyle = '#E4DAC0';
        mainCtx.beginPath();
        mainCtx.moveTo(52, 2); mainCtx.lineTo(-30, 6); mainCtx.lineTo(4, 12);
        mainCtx.closePath(); mainCtx.fill(); mainCtx.stroke();
        // center crease
        mainCtx.strokeStyle = 'rgba(90, 74, 54, 0.5)';
        mainCtx.lineWidth = 1.6;
        mainCtx.beginPath();
        mainCtx.moveTo(52, 2); mainCtx.lineTo(-58, -6);
        mainCtx.stroke();
        mainCtx.restore();
      }
    }
  }

  // 5) SHRED FALL — the scene is torn into vertical paper strips that rip free
  //    and flutter/fall away with sway & spin like confetti.
  function transitionShredFall(mainCtx, bufA, bufB, rawP) {
    const p = Math.max(0, Math.min(1, rawP));
    mainCtx.drawImage(bufB, 0, 0);
    const N = 12;
    const sw = W / N;
    for (let i = 0; i < N; i++) {
      const rng = mulberry32(777 + i * 13);
      const delay = (i % 5) * 0.045 + rng() * 0.16;
      const lp = Math.max(0, Math.min(1, (p - delay) / 0.56));
      if (lp <= 0) {
        mainCtx.drawImage(bufA, i * sw, 0, sw, H, i * sw, 0, sw, H);
        // tear seam: pale torn edge flash before release
        mainCtx.fillStyle = `rgba(245, 240, 226, ${0.5 * Math.sin(Math.min(1, p / delay > 0 ? 0 : p / 0.12) * Math.PI)})`;
        mainCtx.fillRect(i * sw, 0, 1.8, H);
        continue;
      }
      if (lp >= 1) continue;
      const e = lp * lp;
      const sway = (rng() - 0.5) * 52;
      const rotA = (rng() > 0.5 ? 1 : -1) * (0.18 + rng() * 0.42) * lp;
      mainCtx.save();
      mainCtx.translate(i * sw + sw / 2 + sway * lp, H / 2 + e * (H + 200) + Math.sin(lp * 8 + i) * 5);
      mainCtx.rotate(rotA);
      mainCtx.drawImage(bufA, i * sw, 0, sw, H, -sw / 2, -H / 2, sw, H);
      // torn white edges on both sides of the strip
      mainCtx.fillStyle = 'rgba(245, 240, 226, 0.85)';
      mainCtx.fillRect(-sw / 2 - 1.2, -H / 2, 2.2, H);
      mainCtx.fillRect(sw / 2 - 1, -H / 2, 2.2, H);
      // falling shading
      mainCtx.fillStyle = `rgba(30, 22, 14, ${0.16 * lp})`;
      mainCtx.fillRect(-sw / 2, -H / 2, sw, H);
      mainCtx.restore();
    }
    // loose tiny scraps flutter between strips
    const rng = mulberry32(2929);
    for (let i = 0; i < 10; i++) {
      const lp = Math.max(0, Math.min(1, (p - 0.12 - rng() * 0.2) / 0.5));
      if (lp <= 0 || lp >= 1) continue;
      const sx = rng() * W + Math.sin(lp * 6 + i) * 36;
      const sy = lp * lp * (H + 100);
      mainCtx.save();
      mainCtx.translate(sx, sy);
      mainCtx.rotate(lp * (rng() - 0.5) * 8 + i);
      mainCtx.fillStyle = `rgba(242, 236, 219, ${0.85 * (1 - lp * 0.5)})`;
      mainCtx.fillRect(-6, -4, 12, 8);
      mainCtx.restore();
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
    drawPaperBack,
    transitionPortalZoom,
    transition3DWallTurn,
    transitionSplitDoors,
    transitionTornWipe,
    transitionSmokeBurst,
    transitionAccordionFold,
    transitionPageTurn,
    transitionCrumpleToss,
    transitionFoldToPlane,
    transitionShredFall,
    easeInOutCubic,
  };
})();
