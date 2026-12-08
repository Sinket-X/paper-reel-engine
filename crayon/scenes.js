// ============================================================================
// SCENES v3 — crayon storybook Elon Musk story (drawn with CrayonEngine v2)
// Muted warm palette, dense set dressing, light pools, character halos.
// Every scene: fn(ctx, lt, t) where lt = shot-local seconds, t = global.
(function () {
  const CE = window.CrayonEngine;
  const { W, H } = CE;
  const { toonStage, checkeredFloor, bokehNight, toonFill, rr, ell, caps,
          drawHumanChar, mulberry32, adjustHex, blotchCanvas,
          lightPool, rug, roomShell, decorateRoom, pottedPlant, plushBookshelf,
          posterTaped, windowNightCity, lightShaft, ceilingLamp, armchair,
          papersStack, wallFrame, shelfBox, hangingTags, wallClock, moonWindow,
          floorStones, bushes, fgDepthProps,
          paperJitter, spotlightBeam, ukStreet, bazaarRow, globeMinis,
          thoughtCloud, pigeons, toyCar, bedSide, parkBench, shatterShards,
          jailBars } = CE;

  const rad = (d) => (d * Math.PI) / 180;

  // ------------------------------------------------------------ set helpers --
  // Big warm light pool wash (reference burrow/kitchen glow)
  // wall picture frame with rocket doodle
  // paper tags hanging on a line (reference CHIPS/MILK tags)
  // scattered stones / floor dots
  // bushes row with tiny flowers (reference foreground hedges)
  function bed(ctx, x, y, w, h) {
    toonFill(ctx, (c) => rr(c, x, y, w, h, 16), '#7E5636');
    toonFill(ctx, (c) => rr(c, x + 6, y - 26, w * 0.3, 34, 12), '#EFE6D2');
    toonFill(ctx, (c) => rr(c, x + w * 0.28, y - 8, w * 0.72, h - 12, 14), '#9E6257');
    ctx.strokeStyle = 'rgba(60,44,34,0.8)';
    ctx.lineWidth = 3.4;
    rr(ctx, x, y, w, h, 16);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 250, 234, 0.5)';
    ctx.lineWidth = 3;
    rr(ctx, x + 4, y + 4, w - 8, h - 8, 12);
    ctx.stroke();
  }

  function nightstandLamp(ctx, x, y, t) {
    toonFill(ctx, (c) => rr(c, x - 24, y - 44, 48, 44, 8), '#7E5636');
    lightPool(ctx, x, y - 66, 150 + Math.sin(t * 2.2) * 8, 'rgba(255, 202, 120,', 0.40);
    toonFill(ctx, (c) => { c.moveTo(x - 8, y - 44); c.lineTo(x + 8, y - 44); c.lineTo(x + 4, y - 66); c.lineTo(x - 4, y - 66); c.closePath(); }, '#C9A54A');
    toonFill(ctx, (c) => { c.moveTo(x - 26, y - 66); c.quadraticCurveTo(x, y - 108, x + 26, y - 66); c.closePath(); }, '#E3C165');
  }

  function bookOpen(ctx, x, y, s = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    toonFill(ctx, (c) => { c.moveTo(-22, -6); c.quadraticCurveTo(0, -14, 22, -6); c.lineTo(22, 8); c.quadraticCurveTo(0, 0, -22, 8); c.closePath(); }, '#EFE6D2');
    ctx.strokeStyle = 'rgba(60,44,34,0.75)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 0); ctx.stroke();
    ctx.restore();
  }

  function crayonRocket(ctx, x, y, s = 1, tilt = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rad(tilt));
    ctx.scale(s, s);
    toonFill(ctx, (c) => { c.moveTo(-10, 42); c.quadraticCurveTo(0, 92, 10, 42); c.quadraticCurveTo(0, 58, -10, 42); c.closePath(); }, '#DD9A45');
    toonFill(ctx, (c) => { c.moveTo(-5, 42); c.quadraticCurveTo(0, 72, 5, 42); c.quadraticCurveTo(0, 54, -5, 42); c.closePath(); }, '#E9C95C');
    toonFill(ctx, (c) => { c.moveTo(-16, 20); c.lineTo(-30, 46); c.lineTo(-14, 40); c.closePath(); }, '#A5483E');
    toonFill(ctx, (c) => { c.moveTo(16, 20); c.lineTo(30, 46); c.lineTo(14, 40); c.closePath(); }, '#A5483E');
    toonFill(ctx, (c) => { c.moveTo(0, -46); c.quadraticCurveTo(18, -18, 16, 34); c.lineTo(-16, 34); c.quadraticCurveTo(-18, -18, 0, -46); c.closePath(); }, '#EFE6D2');
    ctx.strokeStyle = 'rgba(60,44,34,0.85)';
    ctx.lineWidth = 3;
    ctx.stroke();
    toonFill(ctx, (c) => { c.arc(0, -6, 8.5, 0, Math.PI * 2); }, '#7FA0BC');
    toonFill(ctx, (c) => { c.moveTo(-8, -30); c.quadraticCurveTo(0, -50, 8, -30); c.quadraticCurveTo(0, -38, -8, -30); c.closePath(); }, '#A5483E');
    ctx.restore();
  }

  function thoughtBubble(ctx, x, y, w, h) {
    toonFill(ctx, (c) => ell(c, x - w * 0.42, y + h * 0.66, 9, 9), 'rgba(255,253,246,0.92)');
    toonFill(ctx, (c) => ell(c, x - w * 0.30, y + h * 0.84, 6, 6), 'rgba(255,253,246,0.92)');
    toonFill(ctx, (c) => ell(c, x, y, w / 2, h / 2), 'rgba(255,253,246,0.94)');
  }

  function crayonBus(ctx, x, y, s = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    toonFill(ctx, (c) => rr(c, -130, -84, 260, 92, 18), '#C2913A');
    for (let i = 0; i < 4; i++) toonFill(ctx, (c) => rr(c, -112 + i * 58, -66, 44, 30, 8), '#B6D2DC');
    toonFill(ctx, (c) => { c.arc(-72, 12, 20, 0, Math.PI * 2); }, '#332B28');
    toonFill(ctx, (c) => { c.arc(72, 12, 20, 0, Math.PI * 2); }, '#332B28');
    toonFill(ctx, (c) => { c.arc(-72, 12, 8, 0, Math.PI * 2); }, '#8F8776');
    toonFill(ctx, (c) => { c.arc(72, 12, 8, 0, Math.PI * 2); }, '#8F8776');
    ctx.strokeStyle = 'rgba(60,44,34,0.7)';
    ctx.lineWidth = 3;
    rr(ctx, -130, -84, 260, 92, 18);
    ctx.stroke();
    ctx.restore();
  }

  function suitcase(ctx, x, y, s = 1, c = '#7E5636') {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    toonFill(ctx, (c2) => rr(c2, -26, -44, 52, 56, 10), c);
    ctx.strokeStyle = 'rgba(255,252,240,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-26, -22); ctx.lineTo(26, -22); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,44,34,0.85)';
    ctx.lineWidth = 3.4;
    rr(ctx, -26, -44, 52, 56, 10); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -48, 10, Math.PI, 0); ctx.stroke();
    ctx.restore();
  }

  function skyline(ctx, seed, horizonY, night) {
    const rng = mulberry32(seed);
    const cols = night ? '#3A3654' : '#8A7E8A';
    for (let i = 0; i < 12; i++) {
      const bw = 60 + rng() * 90;
      const bh = 120 + rng() * 300;
      const bx = rng() * (W - bw);
      toonFill(ctx, (c) => rr(c, bx, horizonY - bh, bw, bh + 60, 8), cols, { outline: false });
      for (let r = 0; r < Math.floor(bh / 46); r++) {
        for (let cIdx = 0; cIdx < Math.floor(bw / 40); cIdx++) {
          const lit = rng() > (night ? 0.45 : 0.2);
          ctx.fillStyle = lit
            ? (night ? 'rgba(235, 200, 130, 0.85)' : 'rgba(215, 228, 235, 0.5)')
            : 'rgba(30, 26, 44, 0.5)';
          ctx.fillRect(bx + 10 + cIdx * 40, horizonY - bh + 16 + r * 46, 20, 24);
        }
      }
    }
  }

  function deskTop(ctx, x, y, w, h = 16) {
    toonFill(ctx, (c) => rr(c, x - w / 2, y, w, h, 7), '#7E5636');
    toonFill(ctx, (c) => caps(c, x - w / 2 + 10, y + h, x - w / 2 + 10, y + 90, 7, 6), '#63452B');
    toonFill(ctx, (c) => caps(c, x + w / 2 - 10, y + h, x + w / 2 - 10, y + 90, 7, 6), '#63452B');
  }

  function monitorCode(ctx, x, y, t) {
    toonFill(ctx, (c) => rr(c, x - 62, y - 84, 124, 84, 10), '#262432');
    const rng = mulberry32(7);
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = i === 2 ? 'rgba(220,170,80,0.9)' : 'rgba(120, 200, 130, 0.85)';
      ctx.fillRect(x - 50, y - 72 + i * 10, 30 + rng() * 60, 5);
    }
    ctx.fillStyle = '#332B28';
    ctx.fillRect(x - 8, y, 16, 12);
    ctx.fillRect(x - 24, y + 12, 48, 7);
    lightPool(ctx, x, y - 44, 130, 'rgba(150, 220, 160,', 0.13);
    if (Math.floor(t * 2.6) % 2 === 0) {
      ctx.fillStyle = 'rgba(120, 200, 130, 0.9)';
      ctx.fillRect(x + 12, y - 72 + 6 * 10, 8, 5);
    }
  }

  function whiteboard(ctx, x, y, w, h) {
    toonFill(ctx, (c) => rr(c, x - w / 2, y - h, w, h, 10), '#F2EBD8');
    ctx.strokeStyle = 'rgba(70, 48, 32, 0.7)';
    ctx.lineWidth = 4;
    rr(ctx, x - w / 2, y - h, w, h, 10);
    ctx.stroke();
    const rng = mulberry32(21);
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = i % 2 ? 'rgba(165, 72, 62, 0.6)' : 'rgba(70, 96, 140, 0.6)';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(x - w / 2 + 18, y - h + 22 + i * 26);
      ctx.lineTo(x - w / 2 + 18 + rng() * (w - 40), y - h + 22 + i * 26);
      ctx.stroke();
    }
    toonFill(ctx, (c) => caps(c, x - w / 2 + 16, y, x - w / 2 + 16, y + 26, 4, 4), '#6E6255');
    toonFill(ctx, (c) => caps(c, x + w / 2 - 16, y, x + w / 2 - 16, y + 26, 4, 4), '#6E6255');
  }

  function cashStacks(ctx, x, y) {
    for (const [dx, dy, n] of [[-40, 0, 4], [30, 6, 3], [-6, -8, 5]]) {
      for (let i = 0; i < n; i++) {
        toonFill(ctx, (c) => rr(c, x + dx - 34, y + dy - i * 9 - 12, 68, 14, 4), '#6F9060');
        ctx.fillStyle = 'rgba(255,253,246,0.75)';
        ctx.beginPath(); ctx.arc(x + dx, y + dy - i * 9 - 5, 5, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function bigCheck(ctx, x, y, w, h) {
    toonFill(ctx, (c) => rr(c, x - w / 2, y - h / 2, w, h, 8), '#F2EBD8');
    ctx.strokeStyle = 'rgba(70,48,32,0.7)';
    ctx.lineWidth = 3;
    rr(ctx, x - w / 2, y - h / 2, w, h, 8);
    ctx.stroke();
    ctx.fillStyle = 'rgba(70,96,140,0.85)';
    ctx.font = 'bold 26px "Anton", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('$ 1,000,000', x - w / 2 + 20, y - h / 2 + 34);
    ctx.strokeStyle = 'rgba(70,48,32,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - w / 2 + 20, y + 2); ctx.lineTo(x + w / 2 - 60, y + 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(40,60,110,0.7)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 120, y + 8);
    ctx.bezierCurveTo(x + w / 2 - 90, y - 18, x + w / 2 - 60, y + 20, x + w / 2 - 40, y - 2);
    ctx.stroke();
  }

  function coinsRain(ctx, t, seed) {
    const rng = mulberry32(seed);
    for (let i = 0; i < 12; i++) {
      const px = rng() * W;
      const py = ((t * (90 + rng() * 120) + rng() * H * 2) % (H * 1.2)) - 60;
      const rot = t * 2.4 + i;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      toonFill(ctx, (c) => ell(c, 0, 0, 11, 11), '#DCB45C');
      ctx.fillStyle = '#A5822E';
      ctx.font = 'bold 13px "Anton", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('$', 0, 5);
      ctx.restore();
    }
  }

  function blueprintWall(ctx, x, y, w, h, t) {
    toonFill(ctx, (c) => rr(c, x - w / 2, y - h / 2, w, h, 6), '#EFE6D2');
    ctx.strokeStyle = 'rgba(70,48,32,0.8)';
    ctx.lineWidth = 4;
    rr(ctx, x - w / 2, y - h / 2, w, h, 6);
    ctx.stroke();
    ctx.save();
    ctx.translate(x, y - h * 0.06);
    const wob = Math.sin(t * 1.8) * 0.012;
    ctx.rotate(wob);
    crayonRocket(ctx, 0, 0, h / 300, 0);
    ctx.strokeStyle = 'rgba(70,96,140,0.6)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-w * 0.3, -h * 0.28); ctx.lineTo(w * 0.3, -h * 0.28);
    ctx.stroke();
    ctx.restore();
  }

  function launchPad(ctx, x, y, s = 1) {
    toonFill(ctx, (c) => rr(c, x - 90 * s, y - 16 * s, 180 * s, 26 * s, 8), '#544E60');
    toonFill(ctx, (c) => caps(c, x - 60 * s, y + 10 * s, x - 60 * s, y + 60 * s, 10 * s, 9 * s), '#42404E');
    toonFill(ctx, (c) => caps(c, x + 60 * s, y + 10 * s, x + 60 * s, y + 60 * s, 10 * s, 9 * s), '#42404E');
  }

  function smokePlume(ctx, x, y, p, seed = 77, tint = ['#AC9E92', '#8E8276', '#72665C']) {
    const rng = mulberry32(seed);
    const n = Math.floor(26 * Math.min(1, p * 1.6));
    for (let i = 0; i < n; i++) {
      const ang = rng() * Math.PI * 2;
      const dist = (0.25 + rng() * 0.75) * p * 300;
      const sx = x + Math.cos(ang) * dist * 1.25;
      const sy = y - Math.abs(Math.sin(ang)) * dist * 0.8;
      const r = (30 + rng() * 66) * Math.min(1, p * 2.2);
      const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, r);
      const col = tint[i % tint.length];
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(110, 100, 92, 0)');
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (p < 0.75) {
      const fr = 90 * (1 - p * 0.9);
      const g2 = ctx.createRadialGradient(x, y, 4, x, y, fr);
      g2.addColorStop(0, 'rgba(240, 190, 100, 0.95)');
      g2.addColorStop(0.5, 'rgba(210, 130, 55, 0.75)');
      g2.addColorStop(1, 'rgba(210, 130, 55, 0)');
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.arc(x, y, fr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function bigFlame(ctx, x, y, w, t) {
    const flick = 1 + Math.sin(t * 14) * 0.14;
    toonFill(ctx, (c) => {
      c.moveTo(x - w * 0.5, y);
      c.quadraticCurveTo(x - w * 0.34, y + w * 1.1 * flick, x, y + w * 1.7 * flick);
      c.quadraticCurveTo(x + w * 0.34, y + w * 1.1 * flick, x + w * 0.5, y);
      c.quadraticCurveTo(x, y + w * 0.3, x - w * 0.5, y);
      c.closePath();
    }, '#DD9A45');
    toonFill(ctx, (c) => {
      c.moveTo(x - w * 0.26, y);
      c.quadraticCurveTo(x - w * 0.16, y + w * 0.7 * flick, x, y + w * 1.05 * flick);
      c.quadraticCurveTo(x + w * 0.16, y + w * 0.7 * flick, x + w * 0.26, y);
      c.quadraticCurveTo(x, y + w * 0.2, x - w * 0.26, y);
      c.closePath();
    }, '#E9C95C');
    toonFill(ctx, (c) => {
      c.moveTo(x - w * 0.12, y);
      c.quadraticCurveTo(x, y + w * 0.5 * flick, x + w * 0.12, y);
      c.quadraticCurveTo(x, y + w * 0.14, x - w * 0.12, y);
      c.closePath();
    }, '#FFF2C8');
  }

  function earthGlow(ctx, yTop) {
    const g = ctx.createLinearGradient(0, yTop, 0, H);
    g.addColorStop(0, 'rgba(100, 140, 190, 0.9)');
    g.addColorStop(0.5, 'rgba(84, 116, 172, 0.95)');
    g.addColorStop(1, 'rgba(48, 70, 128, 1)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(W / 2, yTop + (H - yTop) * 0.9, W * 0.95, (H - yTop) * 1.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(190, 220, 245, 0.8)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(W / 2, yTop + (H - yTop) * 0.9, W * 0.95, (H - yTop) * 1.05, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
  }

  function confetti(ctx, t, seed) {
    const rng = mulberry32(seed);
    const cols = ['#A5483E', '#DCB45C', '#4A6EA0', '#5E8C61', '#9E6257'];
    for (let i = 0; i < 26; i++) {
      const px = rng() * W;
      const py = ((t * (70 + rng() * 90) + rng() * H * 2) % (H * 1.25)) - 60;
      const rot = t * 3 + i * 1.3;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.fillStyle = cols[i % cols.length];
      ctx.fillRect(-7, -4, 14, 8);
      ctx.restore();
    }
  }

  function bunting(ctx, y) {
    const cols = ['#A5483E', '#DCB45C', '#4A6EA0', '#5E8C61'];
    ctx.strokeStyle = 'rgba(70,48,32,0.5)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-10, y);
    ctx.quadraticCurveTo(W / 2, y + 40, W + 10, y);
    ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const px = (i / 8) * W;
      const py = y + Math.sin((i / 8) * Math.PI) * 30 + 4;
      toonFill(ctx, (c) => {
        c.moveTo(px - 14, py); c.lineTo(px + 14, py); c.lineTo(px, py + 22); c.closePath();
      }, cols[i % cols.length], { outlineW: 2 });
    }
  }

  function crowdMinis(ctx, t, seed, y, n = 10) {
    const rng = mulberry32(seed);
    const tops = ['#A5483E', '#4A6EA0', '#5E8C61', '#9E6257', '#C2913A', '#4C74C8'];
    for (let i = 0; i < n; i++) {
      const px = 40 + (i / (n - 1)) * (W - 80) + (rng() - 0.5) * 40;
      const jump = Math.abs(Math.sin(t * 4.4 + i * 0.9)) * 10;
      const s = 0.62 + rng() * 0.12;
      drawHumanChar(ctx, {
        x: px, y: y - jump, scale: s, seed: i + 3, halo: false,
        topColor: tops[i % tops.length], pantsColor: '#3A3348',
        hairstyle: rng() > 0.5 ? 'short' : 'curly', hair: rng() > 0.5 ? '#2A1E16' : '#4A3018',
        skin: rng() > 0.3 ? '#F2C9A4' : '#D9A173',
      }, { mood: 'laugh', armL: 40 + Math.sin(t * 5 + i) * 18, armR: 40 - Math.sin(t * 5 + i) * 18, elbowL: 6, elbowR: -6 }, t);
    }
  }

  // ================================================================ SCENES ====
  // S01 — night bedroom, kid reading with lamp (dense: bed, rug, shelf, frame, clock)
  function s01_nightRoom(ctx, lt, t) {
    roomShell(ctx, { floorY: 980, wallTop: '#332F58', wallBot: '#4E4370', floorCol: '#39325C', seed: 101, style: 'planks' });
    decorateRoom(ctx, 101, 980, { window: [470, 250, 190, 230], tags: ['ABC', 'XYZ'], art: 1 }, t);
    spotlightBeam(ctx, 560, 240, 980, 44, 200, t, '196, 214, 238');
    bed(ctx, 60, 900, 260, 120);
    rug(ctx, 480, 1080, 300, 120, '#3E5C86');
    drawHumanChar(ctx, {
      x: 330, y: 1120, scale: 1.5, child: true, seed: 5, halo: true,
      hairstyle: 'kid', hair: '#5B3A24', topColor: '#A5483E', pantsColor: '#4D3D30',
    }, {
      mood: 'happy', sit: false, eyesClosed: false, lookY: 0.4,
      armL: 44, armR: 44, elbowL: 60, elbowR: 60,
      leftProp: (c, wx, wy) => bookOpen(c, wx, wy - 6, 1.5),
      rightProp: (c, wx, wy) => bookOpen(c, wx - 2, wy - 6, 1.5),
    }, t);
    nightstandLamp(ctx, 150, 1075, t);
    floorStones(ctx, 3, 1090, 1260, 8);
  }

  // S02 — dream of rockets (thought bubble) + star doodles wall
  function s02_dream(ctx, lt, t) {
    roomShell(ctx, { floorY: 1000, wallTop: '#37315E', wallBot: '#544878', floorCol: '#3E3868', seed: 102, style: 'planks' });
    decorateRoom(ctx, 102, 1000, { art: 2, tags: ['DREAM'], clock: false, lamp: false, shelf: false, boxes: false, plant: true }, t);
    lightShaft(ctx, 470, 300, 180, 560, 0.12, t);
    drawHumanChar(ctx, {
      x: 250, y: 1125, scale: 1.45, child: true, seed: 6, halo: true,
      hairstyle: 'kid', hair: '#5B3A24', topColor: '#A5483E', pantsColor: '#4D3D30',
    }, {
      mood: 'happy', lookX: 0.4, lookY: -0.4,
      armL: 12, armR: 16, elbowL: 8, elbowR: 8,
    }, t);
    thoughtBubble(ctx, 470, 380, 380, 300);
    crayonRocket(ctx, 470, 400, 1.15, Math.sin(t * 1.4) * 6);
    for (let i = 0; i < 5; i++) {
      const a = t * 0.9 + i * 1.3;
      ctx.fillStyle = 'rgba(255,250,224,0.8)';
      ctx.beginPath();
      ctx.arc(470 + Math.cos(a) * 130, 400 + Math.sin(a) * 90, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    floorStones(ctx, 8, 1040, 1260, 9);
  }

  // S03 — school day: bullies laugh at kid (hills, fence, clouds, light pool)
  function s03_school(ctx, lt, t) {
    toonStage(ctx, '#8AA6C2', '#C2A47C', 103, 1000, '#9B7E55');
    // clouds
    const rng = mulberry32(31);
    for (const [cx, cy, s] of [[150, 170, 1], [430, 120, 0.8], [620, 220, 0.65]]) {
      ctx.fillStyle = 'rgba(245, 242, 234, 0.75)';
      ell(ctx, cx, cy, 60 * s, 22 * s); ctx.fill();
      ell(ctx, cx - 34 * s, cy + 8 * s, 34 * s, 16 * s); ctx.fill();
      ell(ctx, cx + 34 * s, cy + 8 * s, 34 * s, 16 * s); ctx.fill();
    }
    toonFill(ctx, (c) => ell(c, 610, 190, 52, 52), '#E9C95C');
    toonFill(ctx, (c) => ell(c, 140, 300, 220, 90), '#7E9E6B');
    toonFill(ctx, (c) => ell(c, 580, 330, 260, 100), '#6E8E5B');
    // fence
    ctx.strokeStyle = 'rgba(240, 234, 220, 0.8)';
    ctx.lineWidth = 6;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(40 + i * 58, 880);
      ctx.lineTo(40 + i * 58, 990);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(0, 915); ctx.lineTo(W, 915); ctx.stroke();
    rug(ctx, 360, 1120, 640, 180, '#B09066');
    drawHumanChar(ctx, {
      x: 190, y: 1140, scale: 1.35, child: true, seed: 7, halo: true,
      hairstyle: 'kid', hair: '#5B3A24', topColor: '#A5483E', pantsColor: '#4D3D30',
    }, {
      mood: 'sad', headTilt: 6, walk: true,
      armL: 10, armR: 22, elbowR: 40,
      rightProp: (c, wx, wy) => bookOpen(c, wx, wy + 4, 1.1),
    }, t);
    drawHumanChar(ctx, {
      x: 480, y: 1130, scale: 1.42, child: true, seed: 8,
      hairstyle: 'short', hair: '#2A1E16', topColor: '#4A6EA0', pantsColor: '#3A3348',
    }, { mood: 'laugh', headTilt: -4, lookX: -0.6, armL: 26, elbowL: 34, armR: 26, elbowR: 34, browLift: 2 }, t);
    drawHumanChar(ctx, {
      x: 620, y: 1140, scale: 1.3, child: true, seed: 9,
      hairstyle: 'curly', hair: '#4A3018', topColor: '#C2913A', pantsColor: '#4D3D30',
    }, { mood: 'laugh', headTilt: 5, lookX: -0.8, armL: 30, elbowL: 30, armR: 18, elbowR: 26 }, t);
    // tossed paper balls at poor kid
    for (let i = 0; i < 4; i++) {
      const px = 280 + ((lt * 140 + i * 130) % 220);
      const py = 900 + ((lt * 200 + i * 90) % 160);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(lt * 6 + i);
      toonFill(ctx, (c) => ell(c, 0, 0, 13, 11), '#EFE6D2');
      ctx.restore();
    }
  }

  // S04 — leaving home: teen + suitcase, mom waves, bus, station tags
  function s04_leave(ctx, lt, t) {
    ukStreet(ctx, { seed: 7, night: false, roadY: 1046 }, t);
    paperJitter(ctx, 104, t, 1.1);
    lightPool(ctx, 560, 1010, 260, 'rgba(255, 190, 110,', 0.22);
    crayonBus(ctx, 560, 1010, 0.94);
    drawHumanChar(ctx, {
      x: 270, y: 1185, scale: 1.4, seed: 10, halo: true,
      hairstyle: 'elon', likeness: 'elon', hair: '#5B3A24', top: 'hoodie', topColor: '#4E6653', pantsColor: '#3B3E3C',
    }, {
      mood: 'determined', walk: false,
      armR: 24, elbowR: 26,
      rightProp: (c, wx, wy) => suitcase(c, wx + 14, wy + 58, 0.95),
    }, t);
    drawHumanChar(ctx, {
      x: 55, y: 1165, scale: 1.3, seed: 11, halo: true,
      hairstyle: 'bun', hair: '#3B2A22', top: 'shirt', topColor: '#9E6257', pantsColor: '#5A4632',
      lips: 'rgba(170, 80, 70, 0.9)',
    }, {
      mood: 'sad', lookX: 0.5, headTilt: 4,
      armR: 58, elbowR: -8, browLift: 1,
    }, t);
    // luggage pile
    suitcase(ctx, 150, 1240, 1.1, '#63452B');
    bushes(ctx, 1236, 44, 8);
  }

  // S05 — America skyline, young adult arrives (sun, flag, posters)
  function s05_america(ctx, lt, t) {
    toonStage(ctx, '#7A9EC0', '#C9A87E', 105, 1010, '#8E8468');
    skyline(ctx, 55, 940, false);
    toonFill(ctx, (c) => ell(c, 600, 200, 48, 48), '#E9C95C');
    // clouds
    ctx.fillStyle = 'rgba(245, 242, 234, 0.72)';
    ell(ctx, 180, 190, 66, 24); ctx.fill();
    ell(ctx, 140, 198, 38, 17); ctx.fill();
    fgDepthProps(ctx, 105);
    rug(ctx, 360, 1150, 720, 180, '#A08A66');
    drawHumanChar(ctx, {
      x: 330, y: 1190, scale: 1.42, seed: 12, halo: true,
      hairstyle: 'elon', likeness: 'elon', hair: '#5B3A24', top: 'jacket', topColor: '#4C74C8', pantsColor: '#3B3E3C',
    }, {
      mood: 'determined', lookY: -0.5, headTilt: -3,
      armR: 20, elbowR: 22,
      rightProp: (c, wx, wy) => suitcase(c, wx + 12, wy + 60, 0.9),
    }, t);
    pigeons(ctx, { x: 60, y: 1080, n: 5, seed: 5 }, t);
    toonFill(ctx, (c) => caps(c, 590, 1160, 590, 1050, 3, 3), '#6E6255');
    toonFill(ctx, (c) => rr(c, 592, 1052, 64, 40, 4), '#A5483E');
    ctx.fillStyle = 'rgba(255,253,246,0.85)';
    for (let r = 0; r < 3; r++) for (let cc = 0; cc < 4; cc++) ctx.fillRect(598 + cc * 14, 1058 + r * 12, 7, 6);
    floorStones(ctx, 26, 1180, 1265, 8);
  }

  // S06 — dorm night, writing code (dense dorm: posters, shelf, window, mug)
  function s06_code(ctx, lt, t) {
    roomShell(ctx, { floorY: 1010, wallTop: '#2E2B52', wallBot: '#483E68', floorCol: '#38315C', seed: 106, style: 'planks' });
    moonWindow(ctx, 60, 230, 170, 210, t);
    toonFill(ctx, (c) => rr(c, 560, 300, 110, 150, 8), '#A5483E');
    crayonRocket(ctx, 615, 390, 0.5, 0);
    decorateRoom(ctx, 106, 1010, { tags: ['ZIP2'], art: 1, clock: false, lamp: false, shelf: false, boxes: true, plant: true }, t);
    deskTop(ctx, 380, 1010, 420);
    monitorCode(ctx, 330, 990, t);
    rug(ctx, 380, 1180, 500, 130, '#3E3868');
    drawHumanChar(ctx, {
      x: 500, y: 1180, scale: 1.36, seed: 13, halo: true,
      hairstyle: 'elon', likeness: 'elon', hair: '#5B3A24', top: 'tee', topColor: '#C2913A', pantsColor: '#3B3E3C',
    }, {
      mood: 'determined', lookX: -0.5, lookY: -0.15,
      armL: 38, armR: 34, elbowL: 52, elbowR: 46,
    }, t);
    toonFill(ctx, (c) => rr(c, 470, 976, 26, 26, 6), '#EFE6D2');
    ctx.strokeStyle = 'rgba(60,44,34,0.7)';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(502, 988, 8, -0.6, 2.4); ctx.stroke();
    // coffee steam
    ctx.strokeStyle = 'rgba(245, 240, 228, 0.35)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(482, 970);
    ctx.quadraticCurveTo(486 + Math.sin(t * 3) * 5, 948, 482, 928);
    ctx.stroke();
    floorStones(ctx, 41, 1200, 1265, 6);
  }

  // S07 — startup garage: whiteboard + partner (garage door, tools, crates)
  function s07_startup(ctx, lt, t) {
    roomShell(ctx, { floorY: 1010, wallTop: '#C9B088', wallBot: '#A67E58', floorCol: '#9B7E55', seed: 107, style: 'planks' });
    ctx.strokeStyle = 'rgba(60,44,34,0.25)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(40, 200 + i * 60);
      ctx.lineTo(W - 40, 200 + i * 60);
      ctx.stroke();
    }
    lightPool(ctx, 200, 480, 300, 'rgba(255, 226, 170,', 0.20);
    plushBookshelf(ctx, 596, 330, 110, 170, 107);
    hangingTags(ctx, 90, 280, 240, 27, ['MAPS']);
    decorateRoom(ctx, 107, 1010, { art: 1, clock: false, lamp: false, shelf: false, boxes: false, plant: true }, t);
    rug(ctx, 360, 1150, 720, 200, '#A08A66');
    whiteboard(ctx, 150, 940, 230, 170);
    deskTop(ctx, 560, 1020, 240);
    // crates
    shelfBox(ctx, 40, 900, 90, 70, '#8A6842');
    shelfBox(ctx, 46, 838, 78, 56, '#7E5636');
    drawHumanChar(ctx, {
      x: 420, y: 1180, scale: 1.34, seed: 14, halo: true,
      hairstyle: 'elon', likeness: 'elon', hair: '#5B3A24', top: 'tee', topColor: '#4A6EA0', pantsColor: '#3B3E3C',
    }, {
      mood: 'happy', lookX: -0.3,
      armR: 52, elbowR: -14, headTilt: -2, browLift: 1,
    }, t);
    drawHumanChar(ctx, {
      x: 625, y: 1170, scale: 1.26, seed: 15,
      hairstyle: 'short', hair: '#2A1E16', top: 'shirt', topColor: '#E3D9C2', pantsColor: '#4D3D30',
    }, {
      mood: 'happy', lookX: -0.5, armL: 30, elbowL: 40, armR: 12, elbowR: 12,
    }, t);
    floorStones(ctx, 51, 1200, 1265, 6);
  }

  // S08 — first money: check + cash + coffee + wall clock + shade lamp
  function s08_money(ctx, lt, t) {
    roomShell(ctx, { floorY: 1010, wallTop: '#B9A078', wallBot: '#86685A', floorCol: '#7A6248', seed: 108, style: 'planks' });
    lightPool(ctx, 360, 900, 340, 'rgba(255, 220, 150,', 0.20);
    wallClock(ctx, 600, 330, 34, t);
    decorateRoom(ctx, 108, 1010, { art: 1, clock: false, lamp: false }, t);
    rug(ctx, 360, 1160, 720, 180, '#6E5840');
    deskTop(ctx, 380, 1040, 520, 20);
    bigCheck(ctx, 250, 940, 300, 170);
    cashStacks(ctx, 545, 990);
    toonFill(ctx, (c) => rr(c, 640, 900, 30, 30, 7), '#EFE6D2');
    ctx.strokeStyle = 'rgba(60,44,34,0.7)';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(676, 914, 9, -0.6, 2.4); ctx.stroke();
    drawHumanChar(ctx, {
      x: 360, y: 1215, scale: 1.38, seed: 16, halo: true,
      hairstyle: 'elon', likeness: 'elon', hair: '#5B3A24', top: 'tee', topColor: '#5E8C61', pantsColor: '#3B3E3C',
    }, {
      mood: 'laugh', lookY: -0.3, headTilt: -3, browLift: 2,
      armL: 46, armR: 46, elbowL: -10, elbowR: 10,
    }, t);
    coinsRain(ctx, lt, 88);
  }

  // S09 — all-in: pouring money into rocket blueprint (dark, warm pool)
  function s09_allin(ctx, lt, t) {
    roomShell(ctx, { floorY: 1010, wallTop: '#443E60', wallBot: '#645270', floorCol: '#3E3860', seed: 109, style: 'planks' });
    lightPool(ctx, 360, 560, 330, 'rgba(255, 202, 120,', 0.20);
    blueprintWall(ctx, 360, 520, 380, 460, t);
    decorateRoom(ctx, 109, 1010, { tags: ['RISK'], art: 0, plant: false, lamp: false, clock: false }, t);
    rug(ctx, 360, 1160, 720, 180, '#463F66');
    drawHumanChar(ctx, {
      x: 230, y: 1210, scale: 1.4, seed: 17, halo: true,
      hairstyle: 'elon', likeness: 'elon', hair: '#5B3A24', top: 'jacket', topColor: '#2E3A4E', pantsColor: '#23282E', stubble: true,
    }, {
      mood: 'determined', lookY: -0.35,
      armR: 64, elbowR: -20, armL: 12,
      rightProp: (c, wx, wy) => {
        ctx.fillStyle = '#DCB45C';
        ctx.beginPath(); ctx.arc(wx + 4, wy - 14, 22, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(60,44,34,0.8)';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#A5822E';
        ctx.font = 'bold 20px "Anton", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('$', wx + 4, wy - 7);
      },
    }, t);
    for (let i = 0; i < 7; i++) {
      const p = ((lt * 0.9 + i / 7) % 1);
      const px = 250 + p * 110;
      const py = 1050 - p * 420;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(p * 6);
      toonFill(ctx, (c) => ell(c, 0, 0, 10, 10), '#DCB45C');
      ctx.restore();
    }
  }

  // S10 — rocket failure: smoke plume + shocked team + falling embers
  function s10_fail(ctx, lt, t) {
    const p = Math.min(1, lt / 1.2);
    toonStage(ctx, '#38325C', '#52466A', 110, 1010, '#322C50');
    bokehNight(ctx, 77, 120, 150, 'rgba(120, 100, 210,');
    fgDepthProps(ctx, 110);
    launchPad(ctx, 360, 700, 1.1);
    smokePlume(ctx, 360, 680, 0.25 + p * 0.75, 77);
    shatterShards(ctx, { x: 360, y: 620, n: 20, seed: 110, color: '#D88A4A' }, Math.max(0, lt - 0.9));
    rug(ctx, 360, 1160, 720, 180, '#3E3860');
    drawHumanChar(ctx, {
      x: 240, y: 1200, scale: 1.36, seed: 18, halo: true,
      hairstyle: 'elon', likeness: 'elon', hair: '#5B3A24', top: 'jacket', topColor: '#2E3A4E', pantsColor: '#23282E', stubble: true,
    }, { mood: 'shock', lookY: -0.6, headTilt: -5, browLift: 3, armL: 22, armR: 22, elbowL: 10, elbowR: 10 }, t);
    drawHumanChar(ctx, {
      x: 470, y: 1195, scale: 1.26, seed: 19,
      hairstyle: 'short', hair: '#2A1E16', top: 'shirt', topColor: '#E3D9C2', pantsColor: '#4D3D30',
    }, { mood: 'shock', lookY: -0.6, armL: 18, armR: 30, elbowR: -14, headTilt: 4 }, t);
    const rng = mulberry32(99);
    for (let i = 0; i < 10; i++) {
      const ex = 200 + rng() * 320;
      const ey = 500 + ((lt * 160 + rng() * 700) % 500);
      ctx.fillStyle = `rgba(220, 140, 60, ${Math.max(0, 0.8 - lt * 0.4)})`;
      ctx.beginPath(); ctx.arc(ex, ey, 3 + rng() * 3, 0, Math.PI * 2); ctx.fill();
    }
    floorStones(ctx, 71, 1200, 1265, 7);
  }

  // S11 — dark alone in the rain (puddle blotches, lamp post, halo)
  function s11_dark(ctx, lt, t) {
    ukStreet(ctx, { seed: 12, night: true, roadY: 1090 }, t);
    paperJitter(ctx, 111, t, 1.1);
    const rng = mulberry32(123);
    ctx.strokeStyle = 'rgba(190, 205, 232, 0.34)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 62; i++) {
      const rx = rng() * W;
      const ry = ((t * 620 + rng() * H * 2) % (H + 100)) - 50;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 8, ry + 26);
      ctx.stroke();
    }
    lightPool(ctx, 430, 1160, 230, 'rgba(255, 220, 150,', 0.14);
    // puddles
    ctx.drawImage(blotchCanvas('rainblot', 91, 'rgba(140, 150, 190, A)'), 0, 0);
    drawHumanChar(ctx, {
      x: 430, y: 1210, scale: 1.42, seed: 20, halo: true,
      hairstyle: 'elon', likeness: 'elon', hair: '#5B3A24', top: 'jacket', topColor: '#232A38', pantsColor: '#1C212C', stubble: true, noShadow: true,
    }, {
      mood: 'cry', kneel: true, headTilt: 8, lookY: 0.3,
      armL: 20, armR: 20, elbowL: 34, elbowR: 34,
    }, t);
    floorStones(ctx, 91, 1150, 1265, 9);
  }

  // S12 — rebuild: wind, papers flying, determined stand (garage again)
  function s12_rebuild(ctx, lt, t) {
    roomShell(ctx, { floorY: 1010, wallTop: '#463E5C', wallBot: '#7E6270', floorCol: '#544A64', seed: 112, style: 'planks' });
    const rng = mulberry32(55);
    for (let i = 0; i < 8; i++) {
      const wy2 = 200 + i * 110;
      const off = ((t * 220 + rng() * 900) % 1100) - 200;
      ctx.strokeStyle = 'rgba(247, 243, 234, 0.22)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(off, wy2);
      ctx.quadraticCurveTo(off + 90, wy2 - 12, off + 180, wy2);
      ctx.stroke();
    }
    decorateRoom(ctx, 112, 1010, { tags: ['FALCON'], art: 1, clock: false, lamp: false, plant: false }, t);
    rug(ctx, 360, 1160, 720, 180, '#544A64');
    drawHumanChar(ctx, {
      x: 360, y: 1215, scale: 1.5, seed: 21, halo: true,
      hairstyle: 'elon', likeness: 'elon', hair: '#5B3A24', top: 'jacket', topColor: '#2E3A4E', pantsColor: '#23282E', stubble: true,
    }, {
      mood: 'determined', lookY: -0.3, headTilt: -3, browLift: 1,
      armL: 14, armR: 14, elbowL: 8, elbowR: 8,
    }, t);
    for (let i = 0; i < 9; i++) {
      const px = ((t * (120 + rng() * 100) + rng() * W * 2) % (W + 200)) - 100;
      const py = 300 + rng() * 700;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * 2 + i);
      toonFill(ctx, (c) => rr(c, -22, -14, 44, 28, 3), 'rgba(247, 243, 234, 0.85)', { outlineW: 2 });
      ctx.restore();
    }
  }

  // S13 — third rocket lifts off (dawn, clouds, pad light)
  function s13_launch(ctx, lt, t) {
    const rise = Math.max(0, lt - 0.4) * 260;
    toonStage(ctx, '#4A4270', '#C9825E', 113, 1120, '#5E5470');
    bokehNight(ctx, 88, 580, 180, 'rgba(230, 150, 100,');
    // dawn clouds
    ctx.fillStyle = 'rgba(240, 218, 196, 0.4)';
    ell(ctx, 140, 300, 70, 24); ctx.fill();
    ell(ctx, 100, 310, 40, 17); ctx.fill();
    ell(ctx, 560, 380, 60, 20); ctx.fill();
    launchPad(ctx, 360, 1120, 1.15);
    lightPool(ctx, 360, 1090, 300, 'rgba(255, 180, 100,', 0.24);
    const ry = 900 - rise;
    ctx.save();
    ctx.translate(0, -rise * 0.12);
    crayonRocket(ctx, 360, ry, 2.1, 0);
    bigFlame(ctx, 360, ry + 100, 110, t);
    ctx.restore();
    smokePlume(ctx, 360, 1090, Math.max(0, 1 - lt * 0.7) * 0.8, 55, ['#C0A898', '#A09484', '#847A6E']);
    drawHumanChar(ctx, {
      x: 110, y: 1215, scale: 1.28, seed: 23, halo: true,
      hairstyle: 'elon', likeness: 'elon', hair: '#5B3A24', top: 'jacket', topColor: '#2E3A4E', pantsColor: '#23282E', stubble: true,
    }, { mood: 'happy', lookY: -0.7, headTilt: -6, armR: 40, elbowR: -8, browLift: 2 }, t);
  }

  // S14 — space hero shot (earth, stars, sparkle ring)
  function s14_space(ctx, lt, t) {
    ctx.fillStyle = '#141A2C';
    ctx.fillRect(0, 0, W, H);
    paperJitter(ctx, 114, t, 1.1);
    globeMinis(ctx, { x: 360, y: 610, r: 262, seed: 14 }, t);
    // tiny rocket orbiting the globe
    const oa = t * 0.55;
    ctx.save();
    ctx.translate(360 + Math.cos(oa) * 396, 610 + Math.sin(oa) * 250);
    ctx.rotate(oa + Math.PI / 2);
    crayonRocket(ctx, 0, 0, 0.55, 0);
    ctx.restore();
  }

  // S15 — celebration stage + confetti + bunting + crowd
  function s15_crowd(ctx, lt, t) {
    toonStage(ctx, '#7A9EC0', '#C2A47C', 115, 1010, '#9B7E55');
    toonFill(ctx, (c) => ell(c, 130, 210, 44, 44), '#E9C95C');
    bunting(ctx, 170);
    wallFrame(ctx, 540, 330, 130, 100, 19, '#B98A5A');
    wallClock(ctx, 90, 380, 32, t);
    fgDepthProps(ctx, 115);
    rug(ctx, 360, 1150, 720, 200, '#A08A66');
    toonFill(ctx, (c) => rr(c, 200, 880, 320, 90, 14), '#7E5636');
    ctx.strokeStyle = 'rgba(60,44,34,0.8)';
    ctx.lineWidth = 4;
    rr(ctx, 200, 880, 320, 90, 14);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 250, 234, 0.5)';
    ctx.lineWidth = 3;
    rr(ctx, 206, 886, 308, 78, 12);
    ctx.stroke();
    drawHumanChar(ctx, {
      x: 360, y: 930, scale: 1.35, seed: 24, halo: true,
      hairstyle: 'elon', likeness: 'elon', hair: '#5B3A24', top: 'jacket', topColor: '#2E3A4E', pantsColor: '#23282E', stubble: true,
    }, {
      mood: 'laugh', headTilt: -3, browLift: 2,
      armL: 120, armR: -120, elbowL: -20, elbowR: 20,
    }, t);
    lightPool(ctx, 360, 960, 320, 'rgba(255, 214, 140,', 0.20);
    crowdMinis(ctx, t, 66, 1180, 11);
    confetti(ctx, t, 12);
    bushes(ctx, 1236, 44, 8);
  }

  window.CrayonScenes = {
    s01_nightRoom, s02_dream, s03_school, s04_leave, s05_america,
    s06_code, s07_startup, s08_money, s09_allin, s10_fail,
    s11_dark, s12_rebuild, s13_launch, s14_space, s15_crowd,
  };
})();
