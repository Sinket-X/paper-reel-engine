// ============================================================================
// SCENES — WARREN BUFFETT: "COLA KA BADSHAH" crayon storybook reel
// Dense v3 dressing: paper-weave finish (engine), light pools, shelves, tags,
// clocks, stones. Character: elder white-hair glasses Buffett + young/kid.
(function () {
  const CE = window.CrayonEngine;
  const { W, H } = CE;
  const { toonStage, bokehNight, toonFill, rr, ell, caps,
          drawHumanChar, mulberry32, adjustHex, blotchCanvas } = CE;

  const rad = (d) => (d * Math.PI) / 180;

  // ------------------------------------------------------------ set helpers --
  function lightPool(ctx, x, y, r, col = 'rgba(255, 202, 120,', a = 0.34) {
    const g = ctx.createRadialGradient(x, y, 8, x, y, r);
    g.addColorStop(0, `${col} ${a})`);
    g.addColorStop(0.55, `${col} ${(a * 0.45).toFixed(2)})`);
    g.addColorStop(1, `${col} 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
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
    const a = rad((t * 30) % 360) - Math.PI / 2;
    ctx.strokeStyle = '#3E322C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62);
    ctx.stroke();
    ctx.fillStyle = '#3E322C';
    ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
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

  function deskTop(ctx, x, y, w, h = 16) {
    toonFill(ctx, (c) => rr(c, x - w / 2, y, w, h, 7), '#7E5636');
    toonFill(ctx, (c) => caps(c, x - w / 2 + 10, y + h, x - w / 2 + 10, y + 90, 7, 6), '#63452B');
    toonFill(ctx, (c) => caps(c, x + w / 2 - 10, y + h, x + w / 2 - 10, y + 90, 7, 6), '#63452B');
  }

  function coinStack(ctx, x, y, n, s = 1) {
    for (let i = 0; i < n; i++) {
      toonFill(ctx, (c) => ell(c, x, y - i * 9 * s, 22 * s, 8 * s), '#DCB45C');
      ctx.strokeStyle = 'rgba(120, 90, 40, 0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = '#A5822E';
    ctx.font = `bold ${13 * s}px "Anton", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('$', x, y - n * 9 * s - 6 * s + 5);
  }

  // cola bottle — red cap, white label band, dark drink
  function colaBottle(ctx, x, y, s = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    toonFill(ctx, (c) => {
      c.moveTo(-3, -64);
      c.lineTo(3, -64);
      c.lineTo(4, -52);
      c.quadraticCurveTo(14, -40, 14, -14);
      c.quadraticCurveTo(14, 0, 0, 0);
      c.quadraticCurveTo(-14, 0, -14, -14);
      c.quadraticCurveTo(-14, -40, -4, -52);
      c.closePath();
    }, '#5A3A28');
    toonFill(ctx, (c) => rr(c, -13, -34, 26, 16, 4), '#F2EBD8');
    ctx.fillStyle = '#A5483E';
    ctx.font = '9px "Anton", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('COLA', 0, -22);
    toonFill(ctx, (c) => rr(c, -5, -68, 10, 6, 2), '#A5483E');
    ctx.restore();
  }

  // red cola crate with bottle bumps + white band
  function colaCrate(ctx, x, y, w, h, label = 'COLA') {
    toonFill(ctx, (c) => rr(c, x - w / 2, y - h, w, h, 8), '#A5483E');
    ctx.strokeStyle = 'rgba(60, 30, 24, 0.5)';
    ctx.lineWidth = 3;
    rr(ctx, x - w / 2, y - h, w, h, 8);
    ctx.stroke();
    const n = Math.max(3, Math.floor(w / 34));
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = 'rgba(90, 58, 40, 0.9)';
      ctx.beginPath();
      ctx.ellipse(x - w / 2 + (i + 0.5) * (w / n), y - h + 10, 8, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    toonFill(ctx, (c) => rr(c, x - w / 2 + 6, y - h * 0.42, w - 12, h * 0.28, 4), '#F2EBD8');
    ctx.fillStyle = '#A5483E';
    ctx.font = `${Math.max(12, h * 0.3)}px "Anton", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y - h * 0.26);
  }

  function burger(ctx, x, y, s = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    toonFill(ctx, (c) => { c.moveTo(-30, -8); c.quadraticCurveTo(0, -40, 30, -8); c.quadraticCurveTo(0, -18, -30, -8); c.closePath(); }, '#D9A13B');
    ctx.fillStyle = 'rgba(255, 244, 214, 0.7)';
    for (const [dx, dy] of [[-14, -22], [0, -28], [14, -21]]) { ctx.beginPath(); ctx.arc(dx, dy, 2.4, 0, Math.PI * 2); ctx.fill(); }
    toonFill(ctx, (c) => rr(c, -32, -8, 64, 12, 6), '#6E4A2E');
    toonFill(ctx, (c) => { c.moveTo(-30, 4); c.quadraticCurveTo(0, 14, 30, 4); c.lineTo(26, 14); c.quadraticCurveTo(0, 20, -26, 14); c.closePath(); }, '#E3C165');
    toonFill(ctx, (c) => rr(c, -24, -6, 48, 8, 4), '#7E9E5B');
    ctx.restore();
  }

  function tickerBoard(ctx, x, y, w, h, t) {
    toonFill(ctx, (c) => rr(c, x - w / 2, y - h, w, h, 10), '#262432');
    ctx.strokeStyle = 'rgba(70, 48, 32, 0.7)';
    ctx.lineWidth = 4;
    rr(ctx, x - w / 2, y - h, w, h, 10);
    ctx.stroke();
    const rows = [['COLA', 1, '#6FBF7A'], ['MOTOR', 0, '#D9D4CA'], ['BANK', -1, '#D96A5A'], ['COLA', 1, '#6FBF7A']];
    rows.forEach((rw, i) => {
      const ry = y - h + 26 + i * 30;
      ctx.fillStyle = 'rgba(240, 235, 220, 0.9)';
      ctx.font = '16px "Anton", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(rw[0], x - w / 2 + 16, ry);
      const wob = Math.sin(t * (2 + i) + i * 2) * 8;
      ctx.fillStyle = rw[2];
      ctx.textAlign = 'right';
      ctx.fillText((rw[1] > 0 ? '▲ +' : rw[1] < 0 ? '▼ -' : '• ') + (12 + i * 7 + Math.round(wob)) + '%', x + w / 2 - 16, ry);
    });
    if (Math.floor(t * 2.4) % 2 === 0) {
      ctx.fillStyle = 'rgba(111, 191, 122, 0.95)';
      ctx.beginPath(); ctx.arc(x + w / 2 - 28, y - h + 16, 4, 0, Math.PI * 2); ctx.fill();
    }
  }

  function calendarWall(ctx, x, y, w, h, year) {
    toonFill(ctx, (c) => rr(c, x, y, w, h, 6), '#F2EBD8');
    ctx.strokeStyle = 'rgba(70, 48, 32, 0.6)';
    ctx.lineWidth = 3.4;
    rr(ctx, x, y, w, h, 6);
    ctx.stroke();
    toonFill(ctx, (c) => rr(c, x, y, w, h * 0.24, 6), '#A5483E');
    ctx.fillStyle = '#F7F3EA';
    ctx.font = `${h * 0.17}px "Anton", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(year, x + w / 2, y + h * 0.19);
    ctx.fillStyle = 'rgba(60, 44, 34, 0.75)';
    ctx.font = `${h * 0.13}px "Anton", sans-serif`;
    const rng = mulberry32(9);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        if (r === 0 && c > 2) continue;
        ctx.fillText(String(r * 4 + c + 1), x + (c + 0.5) * w / 4, y + h * (0.42 + r * 0.18));
      }
    }
    ctx.strokeStyle = 'rgba(165, 72, 62, 0.8)';
    ctx.lineWidth = 3;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        if (r === 0 && c > 2) continue;
        const px = x + (c + 0.5) * w / 4;
        const py = y + h * (0.42 + r * 0.18);
        ctx.beginPath();
        ctx.moveTo(px - 7, py - 7); ctx.lineTo(px + 7, py + 7);
        ctx.stroke();
      }
    }
  }

  function houseFront(ctx, x, y, s = 1, bodyCol = '#C9B088') {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    toonFill(ctx, (c) => rr(c, -110, -90, 220, 90, 6), bodyCol);
    toonFill(ctx, (c) => { c.moveTo(-130, -90); c.lineTo(0, -170); c.lineTo(130, -90); c.closePath(); }, '#8A6842');
    toonFill(ctx, (c) => rr(c, -26, -62, 52, 62, 6), '#63452B');
    ctx.fillStyle = '#E3C165';
    ctx.beginPath(); ctx.arc(16, -32, 4, 0, Math.PI * 2); ctx.fill();
    toonFill(ctx, (c) => rr(c, -92, -66, 44, 34, 6), '#B6D2DC');
    ctx.strokeStyle = 'rgba(60,44,34,0.7)';
    ctx.lineWidth = 3.4;
    rr(ctx, -92, -66, 44, 34, 6); ctx.stroke();
    toonFill(ctx, (c) => rr(c, 48, -66, 44, 34, 6), '#B6D2DC');
    rr(ctx, 48, -66, 44, 34, 6); ctx.stroke();
    ctx.restore();
  }

  function heartBig(ctx, x, y, s = 1, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    const beat = 1 + Math.sin(t * 4) * 0.05;
    ctx.scale(beat, beat);
    ctx.fillStyle = '#C05A5A';
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.bezierCurveTo(-40, -14, -22, -44, 0, -24);
    ctx.bezierCurveTo(22, -44, 40, -14, 0, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60, 30, 30, 0.6)';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 240, 230, 0.5)';
    ctx.beginPath(); ctx.arc(-12, -18, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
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
  // S01 — kid Warren counting coins under lamp at night
  function s01_coinRoom(ctx, lt, t) {
    toonStage(ctx, '#332F58', '#4E4370', 201, 980, '#39325C');
    bokehNight(ctx, 21, 600, 150, 'rgba(120, 100, 210,');
    moonWindow(ctx, 60, 240, 180, 220, t);
    hangingTags(ctx, 300, 560, 300, 12, ['DIME', 'PENNY']);
    shelfBox(ctx, 620, 400, 90, 26, '#7E5636');
    shelfBox(ctx, 620, 440, 90, 24, '#63452B');
    wallClock(ctx, 420, 400, 32, t);
    rug(ctx, 360, 1160, 640, 170, '#3E5C86');
    drawHumanChar(ctx, {
      x: 300, y: 1165, scale: 1.4, child: true, seed: 5, halo: true,
      hairstyle: 'kid', hair: '#A5763E', topColor: '#C2913A', pantsColor: '#4D3D30',
    }, {
      mood: 'happy', lookY: 0.35, headTilt: 4,
      armL: 40, armR: 40, elbowL: 56, elbowR: 56,
    }, t);
    coinStack(ctx, 470, 1230, 5);
    coinStack(ctx, 520, 1235, 3);
    coinStack(ctx, 170, 1235, 4);
    nightstandLamp(ctx, 110, 1090, t);
    floorStones(ctx, 3, 1180, 1265, 7);
  }

  // S02 — abacus-grade counting: kid + big coin piles, math doodles
  function s02_counting(ctx, lt, t) {
    toonStage(ctx, '#3A345E', '#5A4C78', 202, 1000, '#423A64');
    bokehNight(ctx, 22, 120, 140, 'rgba(130, 105, 210,');
    wallFrame(ctx, 480, 300, 140, 100, 9, '#C9A96E');
    shelfBox(ctx, 40, 350, 120, 26, '#63452B');
    shelfBox(ctx, 40, 390, 120, 24, '#7E5636');
    // chalk math doodles
    ctx.strokeStyle = 'rgba(240, 234, 220, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(300, 330); ctx.quadraticCurveTo(380, 300, 450, 335);
    ctx.stroke();
    ctx.font = '34px "Anton", sans-serif';
    ctx.fillStyle = 'rgba(240, 234, 220, 0.55)';
    ctx.textAlign = 'center';
    ctx.fillText('10 + 5 = 15', 380, 380);
    rug(ctx, 360, 1170, 700, 180, '#4A5C86');
    drawHumanChar(ctx, {
      x: 250, y: 1190, scale: 1.42, child: true, seed: 6, halo: true,
      hairstyle: 'kid', hair: '#A5763E', topColor: '#C2913A', pantsColor: '#4D3D30',
    }, {
      mood: 'determined', lookY: 0.3, headTilt: -3,
      armR: 46, elbowR: 50,
      rightProp: (c, wx, wy) => bookOpen(c, wx, wy + 2, 1.2),
    }, t);
    coinStack(ctx, 470, 1235, 6);
    coinStack(ctx, 540, 1240, 8);
    coinStack(ctx, 610, 1238, 4);
    floorStones(ctx, 8, 1200, 1265, 6);
  }

  // S03 — teen devouring investing books (library wall)
  function s03_books(ctx, lt, t) {
    toonStage(ctx, '#5E5270', '#866A70', 203, 1010, '#6E5868');
    // tall bookshelf
    for (let r = 0; r < 4; r++) {
      shelfBox(ctx, 130, 300 + r * 90, 180, 26, r % 2 ? '#7E5636' : '#63452B');
      const rng = mulberry32(31 + r);
      for (let b = 0; b < 6; b++) {
        ctx.fillStyle = ['#A5483E', '#3E6FA8', '#5E8C61', '#C2913A', '#9E6257', '#6E6255'][Math.floor(rng() * 6)];
        ctx.fillRect(60 + b * 27, 262 + r * 90, 18, 34);
      }
    }
    hangingTags(ctx, 420, 680, 280, 14, ['VALUE', 'GURU']);
    rug(ctx, 360, 1160, 700, 180, '#5E4A5C');
    drawHumanChar(ctx, {
      x: 420, y: 1185, scale: 1.4, seed: 7, halo: true,
      hairstyle: 'short', hair: '#A5763E', top: 'shirt', topColor: '#4A6EA0', pantsColor: '#3B3E3C',
    }, {
      mood: 'happy', lookY: 0.3, headTilt: 5,
      armL: 44, armR: 44, elbowL: 60, elbowR: 60,
      leftProp: (c, wx, wy) => bookOpen(c, wx, wy - 4, 1.4),
      rightProp: (c, wx, wy) => bookOpen(c, wx - 2, wy - 4, 1.4),
    }, t);
    // floating book sparkles
    const rng2 = mulberry32(55);
    for (let i = 0; i < 5; i++) {
      const a = t * 0.8 + i * 1.3;
      ctx.fillStyle = 'rgba(255, 244, 214, 0.7)';
      ctx.beginPath();
      ctx.arc(420 + Math.cos(a) * 190, 880 + Math.sin(a) * 90, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    floorStones(ctx, 21, 1200, 1265, 6);
  }

  // S04 — 11 saal: first stock buy, ticker board + certificate
  function s04_firststock(ctx, lt, t) {
    toonStage(ctx, '#4A4468', '#6E5878', 204, 1010, '#463F66');
    bokehNight(ctx, 24, 600, 140, 'rgba(120, 100, 210,');
    tickerBoard(ctx, 360, 420, 420, 210, t);
    hangingTags(ctx, 90, 300, 260, 17, ['STOCK']);
    shelfBox(ctx, 600, 700, 110, 24, '#63452B');
    rug(ctx, 360, 1170, 720, 180, '#3E3860');
    // stock certificate
    ctx.save();
    ctx.translate(150, 960);
    ctx.rotate(-0.06);
    toonFill(ctx, (c) => rr(c, -95, -60, 190, 120, 8), '#EFE6D2');
    ctx.strokeStyle = 'rgba(70, 48, 32, 0.7)';
    ctx.lineWidth = 3.4;
    rr(ctx, -95, -60, 190, 120, 8);
    ctx.stroke();
    ctx.fillStyle = '#3E6FA8';
    ctx.font = '26px "Anton", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SHARES', 0, -22);
    ctx.strokeStyle = 'rgba(40, 60, 110, 0.7)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-40, 30);
    ctx.bezierCurveTo(-15, 5, 15, 55, 45, 22);
    ctx.stroke();
    ctx.restore();
    drawHumanChar(ctx, {
      x: 520, y: 1190, scale: 1.4, child: true, seed: 8, halo: true,
      hairstyle: 'kid', hair: '#A5763E', topColor: '#5E8C61', pantsColor: '#4D3D30',
    }, {
      mood: 'laugh', headTilt: -4, browLift: 2,
      armL: 44, armR: 44, elbowL: 34, elbowR: 34,
    }, t);
    floorStones(ctx, 26, 1200, 1265, 7);
  }

  // S05 — paper boy dawn: akhbaare batta, junoon
  function s05_paper(ctx, lt, t) {
    toonStage(ctx, '#7A6E90', '#D9A97E', 205, 1010, '#9B7E66');
    // dawn sun
    toonFill(ctx, (c) => ell(c, 600, 260, 56, 56), '#E9C95C');
    lightPool(ctx, 600, 300, 260, 'rgba(255, 200, 120,', 0.26);
    // skyline low
    toonFill(ctx, (c) => rr(c, 20, 640, 150, 200, 8), '#7A6E8E', { outline: false });
    toonFill(ctx, (c) => rr(c, 190, 700, 120, 160, 8), '#8A7E8E', { outline: false });
    toonFill(ctx, (c) => rr(c, 560, 660, 140, 190, 8), '#7A6E8E', { outline: false });
    rug(ctx, 360, 1160, 720, 190, '#A08A66');
    drawHumanChar(ctx, {
      x: 300, y: 1180, scale: 1.36, seed: 9, halo: true,
      hairstyle: 'short', hair: '#A5763E', top: 'jacket', topColor: '#6E6255', pantsColor: '#3B3E3C',
    }, {
      mood: 'determined', walk: true, headTilt: -3,
      armR: 30, elbowR: 40,
      rightProp: (c, wx, wy) => {
        // paper sack
        toonFill(ctx, (c2) => rr(c2, wx - 6, wy + 8, 52, 64, 8), '#8A6842');
        ctx.fillStyle = 'rgba(245, 240, 228, 0.9)';
        ctx.fillRect(wx - 2, wy + 26, 44, 9);
        ctx.fillRect(wx - 2, wy + 44, 44, 9);
      },
    }, t);
    // tossed paper stack
    toonFill(ctx, (c) => rr(c, 520, 1150, 80, 60, 6), '#EFE6D2');
    ctx.strokeStyle = 'rgba(70,48,32,0.6)';
    ctx.lineWidth = 3;
    rr(ctx, 520, 1150, 80, 60, 6);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(70,48,32,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(526, 1166); ctx.lineTo(594, 1166); ctx.moveTo(526, 1180); ctx.lineTo(594, 1180); ctx.stroke();
    hangingTags(ctx, 60, 260, 300, 23, ['5 AM']);
    floorStones(ctx, 31, 1200, 1265, 6);
  }

  // S06 — young Buffett office: desk, papers, adding machine, partner
  function s06_office(ctx, lt, t) {
    toonStage(ctx, '#C9B088', '#A67E58', 206, 1010, '#9B7E55');
    ctx.strokeStyle = 'rgba(60,44,34,0.25)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(40, 220 + i * 62);
      ctx.lineTo(W - 40, 220 + i * 62);
      ctx.stroke();
    }
    lightPool(ctx, 220, 480, 300, 'rgba(255, 226, 170,', 0.20);
    wallClock(ctx, 600, 320, 34, t);
    hangingTags(ctx, 90, 300, 250, 27, ['712%']);
    shelfBox(ctx, 610, 420, 100, 24, '#63452B');
    shelfBox(ctx, 610, 460, 100, 22, '#7E5636');
    rug(ctx, 360, 1160, 720, 190, '#A08A66');
    deskTop(ctx, 240, 1020, 300);
    // paper sheets on desk
    for (const [px, py, rot] of [[180, 990, -0.08], [280, 984, 0.1]]) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      toonFill(ctx, (c) => rr(c, -34, -22, 68, 44, 4), '#F2EBD8');
      ctx.strokeStyle = 'rgba(70,48,32,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-24, -6); ctx.lineTo(24, -6); ctx.moveTo(-24, 4); ctx.lineTo(16, 4); ctx.stroke();
      ctx.restore();
    }
    // adding machine
    toonFill(ctx, (c) => rr(c, 560, 960, 110, 62, 8), '#6E6255');
    toonFill(ctx, (c) => rr(c, 572, 936, 60, 28, 4), '#EFE6D2');
    const rng = mulberry32(77);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#3E322C' : '#8F8776';
      ctx.beginPath(); ctx.arc(580 + (i % 3) * 26, 1000 + Math.floor(i / 3) * 16, 6, 0, Math.PI * 2); ctx.fill();
    }
    drawHumanChar(ctx, {
      x: 430, y: 1185, scale: 1.34, seed: 10, halo: true,
      hairstyle: 'short', hair: '#A5763E', top: 'jacket', topColor: '#3E5C78', pantsColor: '#3B3E3C',
    }, {
      mood: 'happy', lookX: -0.3, browLift: 1,
      armR: 46, elbowR: -12,
    }, t);
    floorStones(ctx, 41, 1200, 1265, 6);
  }

  // S07 — Omaha return: simple house, mom waves, suitcase
  function s07_omaha(ctx, lt, t) {
    toonStage(ctx, '#7A9EC0', '#C2A47C', 207, 1010, '#9B7E55');
    toonFill(ctx, (c) => ell(c, 130, 210, 46, 46), '#E9C95C');
    // clouds
    ctx.fillStyle = 'rgba(245, 242, 234, 0.75)';
    ell(ctx, 420, 180, 64, 22); ctx.fill();
    ell(ctx, 380, 188, 36, 16); ctx.fill();
    ell(ctx, 460, 188, 36, 16); ctx.fill();
    houseFront(ctx, 420, 1010, 1.25);
    // picket fence segments
    ctx.strokeStyle = 'rgba(240, 234, 220, 0.85)';
    ctx.lineWidth = 6;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(30 + i * 40, 1000);
      ctx.lineTo(30 + i * 40, 1090);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(10, 1035); ctx.lineTo(250, 1035); ctx.stroke();
    rug(ctx, 360, 1170, 720, 180, '#A08A66');
    drawHumanChar(ctx, {
      x: 250, y: 1190, scale: 1.36, seed: 11, halo: true,
      hairstyle: 'short', hair: '#A5763E', top: 'jacket', topColor: '#6E6255', pantsColor: '#3B3E3C',
    }, {
      mood: 'happy', headTilt: -3,
      armR: 24, elbowR: 26,
      rightProp: (c, wx, wy) => {
        toonFill(ctx, (c2) => rr(c2, wx + 6, wy + 20, 46, 56, 8), '#7E5636');
        ctx.strokeStyle = 'rgba(255,252,240,0.55)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(wx + 8, wy + 42); ctx.lineTo(wx + 50, wy + 42); ctx.stroke();
      },
    }, t);
    drawHumanChar(ctx, {
      x: 600, y: 1160, scale: 1.1, seed: 12, halo: false,
      hairstyle: 'bun', hair: '#3B2A22', top: 'shirt', topColor: '#9E6257', pantsColor: '#5A4632',
    }, {
      mood: 'happy', lookX: -0.5, armR: 58, elbowR: -8, browLift: 1,
    }, t);
    bushes(ctx, 1240, 40, 6);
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

  // S08 — cola discovery: red crates + bottles, Buffett first sip glow
  function s08_cola(ctx, lt, t) {
    toonStage(ctx, '#8A5A50', '#C9825E', 208, 1010, '#9B5E50');
    lightPool(ctx, 360, 820, 340, 'rgba(255, 190, 110,', 0.28);
    wallFrame(ctx, 70, 300, 130, 100, 15, '#B98A5A');
    wallClock(ctx, 620, 340, 32, t);
    hangingTags(ctx, 380, 660, 260, 29, ['FIZZ', 'KOLO']);
    // crate pyramid
    colaCrate(ctx, 170, 1050, 190, 90);
    colaCrate(ctx, 400, 1050, 190, 90);
    colaCrate(ctx, 285, 1140, 190, 90);
    colaBottle(ctx, 560, 1030, 1.15);
    colaBottle(ctx, 610, 1035, 1.0);
    rug(ctx, 360, 1180, 720, 170, '#8A5E50');
    drawHumanChar(ctx, {
      x: 560, y: 1200, scale: 1.38, seed: 13, halo: true,
      hairstyle: 'short', hair: '#A5763E', top: 'jacket', topColor: '#3E5C78', pantsColor: '#3B3E3C',
    }, {
      mood: 'laugh', headTilt: -4, browLift: 2, lookY: 0.2,
      armR: 52, elbowR: -14,
      rightProp: (c, wx, wy) => colaBottle(ctx, wx + 8, wy + 26, 0.86),
    }, t);
    // sparkle bubbles
    const rng = mulberry32(88);
    for (let i = 0; i < 8; i++) {
      const a = t * 1.1 + i;
      ctx.fillStyle = 'rgba(255, 240, 210, 0.6)';
      ctx.beginPath();
      ctx.arc(560 + Math.cos(a) * 130, 950 + Math.sin(a * 1.4) * 60, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    floorStones(ctx, 51, 1210, 1265, 6);
  }

  // S09 — 1988: sab laga diya — cash stacks → cola crates, calendar
  function s09_1988(ctx, lt, t) {
    toonStage(ctx, '#443E60', '#645270', 209, 1010, '#3E3860');
    bokehNight(ctx, 61, 600, 140, 'rgba(140, 110, 200,');
    lightPool(ctx, 360, 560, 320, 'rgba(255, 202, 120,', 0.22);
    calendarWall(ctx, 80, 300, 130, 170, '1988');
    hangingTags(ctx, 420, 660, 280, 33, ['ALL IN']);
    shelfBox(ctx, 600, 780, 100, 24, '#63452B');
    rug(ctx, 360, 1170, 720, 180, '#463F66');
    deskTop(ctx, 380, 1030, 420);
    cashStacks(ctx, 250, 985);
    colaCrate(ctx, 520, 1030, 150, 74);
    colaBottle(ctx, 620, 1020, 0.8);
    drawHumanChar(ctx, {
      x: 230, y: 1200, scale: 1.36, seed: 14, halo: true,
      hairstyle: 'short', hair: '#A5763E', top: 'jacket', topColor: '#2E3A4E', pantsColor: '#23282E',
    }, {
      mood: 'determined', lookY: -0.3, browLift: 1,
      armR: 60, elbowR: -18,
      rightProp: (c, wx, wy) => {
        ctx.fillStyle = '#DCB45C';
        ctx.beginPath(); ctx.arc(wx + 4, wy - 14, 20, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(60,44,34,0.8)';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#A5822E';
        ctx.font = 'bold 18px "Anton", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('$', wx + 4, wy - 7);
      },
    }, t);
    // coin stream to crate
    for (let i = 0; i < 6; i++) {
      const p = ((lt * 0.9 + i / 6) % 1);
      const px = 260 + p * 220;
      const py = 1060 - p * 160;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(p * 6);
      toonFill(ctx, (c) => ell(c, 0, 0, 9, 9), '#DCB45C');
      ctx.restore();
    }
    floorStones(ctx, 61, 1200, 1265, 6);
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

  // S10 — doubt: dark, shocked neighbors pointing
  function s10_doubt(ctx, lt, t) {
    toonStage(ctx, '#2C2848', '#463C5E', 210, 1010, '#322C50');
    bokehNight(ctx, 71, 120, 140, 'rgba(120, 100, 210,');
    lightPool(ctx, 360, 760, 300, 'rgba(255, 202, 120,', 0.16);
    colaCrate(ctx, 300, 1010, 170, 80);
    colaBottle(ctx, 470, 990, 0.9);
    rug(ctx, 360, 1170, 720, 170, '#3E3860');
    drawHumanChar(ctx, {
      x: 360, y: 1195, scale: 1.38, seed: 15, halo: true,
      hairstyle: 'short', hair: '#A5763E', top: 'jacket', topColor: '#2E3A4E', pantsColor: '#23282E',
    }, {
      mood: 'determined', headTilt: -2, browLift: 1,
      armL: 14, armR: 14, elbowL: 8, elbowR: 8,
    }, t);
    // shocked whisper crowd (dark silhouettes-ish)
    drawHumanChar(ctx, {
      x: 90, y: 1160, scale: 0.95, seed: 16, halo: false,
      hairstyle: 'curly', hair: '#2A1E16', topColor: '#5A4A5E', pantsColor: '#3A3348',
    }, { mood: 'shock', lookX: 0.7, headTilt: -5, armL: 26, elbowL: 40, armR: 10, elbowR: 10 }, t);
    drawHumanChar(ctx, {
      x: 640, y: 1155, scale: 0.95, seed: 17, halo: false,
      hairstyle: 'short', hair: '#2A1E16', topColor: '#4A5A6E', pantsColor: '#3A3348',
    }, { mood: 'worried', lookX: -0.7, headTilt: 5, armR: 24, elbowR: 36, armL: 8, elbowL: 8 }, t);
    // whisper lines
    ctx.strokeStyle = 'rgba(240, 234, 220, 0.4)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(150 + i * 8, 1020 - i * 10, 10 + i * 9, Math.PI * 1.2, Math.PI * 1.9);
      ctx.stroke();
    }
    floorStones(ctx, 66, 1200, 1265, 5);
  }

  // S11 — patience years: calendar X'd, sipping cola calmly
  function s11_patience(ctx, lt, t) {
    toonStage(ctx, '#4E4468', '#6E5878', 211, 1010, '#4A4066');
    bokehNight(ctx, 81, 600, 140, 'rgba(130, 105, 210,');
    calendarWall(ctx, 90, 320, 130, 170, '1998');
    calendarWall(ctx, 250, 320, 130, 170, '2008');
    shelfBox(ctx, 600, 420, 110, 24, '#63452B');
    shelfBox(ctx, 600, 460, 110, 22, '#7E5636');
    hangingTags(ctx, 430, 650, 280, 35, ['10Y', '20Y']);
    rug(ctx, 360, 1170, 720, 180, '#463F66');
    // growing coke chart line
    ctx.strokeStyle = 'rgba(111, 191, 122, 0.75)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(430, 980);
    ctx.quadraticCurveTo(490, 950, 520, 900);
    ctx.quadraticCurveTo(550, 860, 580, 820);
    ctx.quadraticCurveTo(610, 780, 640, 740);
    ctx.stroke();
    ctx.fillStyle = '#6FBF7A';
    ctx.beginPath(); ctx.moveTo(640, 740); ctx.lineTo(622, 748); ctx.lineTo(636, 760); ctx.closePath(); ctx.fill();
    drawHumanChar(ctx, {
      x: 360, y: 1200, scale: 1.38, seed: 18, halo: true,
      hairstyle: 'elder', hair: '#D8D2C6', top: 'jacket', topColor: '#6E6255', pantsColor: '#3B3E3C',
      glasses: true, iris: '#6E5A48',
    }, {
      mood: 'happy', headTilt: -3, lookY: 0.15,
      armR: 54, elbowR: -12,
      rightProp: (c, wx, wy) => colaBottle(ctx, wx + 6, wy + 24, 0.8),
    }, t);
    floorStones(ctx, 71, 1210, 1265, 5);
  }

  // S12 — wealth grows: gold piles rise around calm Buffett
  function s12_growth(ctx, lt, t) {
    toonStage(ctx, '#544868', '#7E6270', 212, 1010, '#544A64');
    lightPool(ctx, 360, 800, 360, 'rgba(255, 210, 130,', 0.26);
    wallClock(ctx, 100, 350, 32, t);
    wallFrame(ctx, 540, 300, 140, 100, 25, '#B98A5A');
    hangingTags(ctx, 200, 460, 300, 37, ['$100B']);
    rug(ctx, 360, 1170, 720, 180, '#544A64');
    drawHumanChar(ctx, {
      x: 360, y: 1205, scale: 1.4, seed: 19, halo: true,
      hairstyle: 'elder', hair: '#D8D2C6', top: 'jacket', topColor: '#2E3A4E', pantsColor: '#23282E',
      glasses: true, iris: '#6E5A48',
    }, {
      mood: 'smug', headTilt: -2, browLift: 1,
      armL: 12, armR: 12, elbowL: 8, elbowR: 8,
    }, t);
    coinStack(ctx, 130, 1240, 9 + Math.round(Math.min(3, lt)));
    coinStack(ctx, 200, 1245, 6 + Math.round(Math.min(4, lt * 1.4)));
    coinStack(ctx, 530, 1242, 8 + Math.round(Math.min(4, lt * 1.2)));
    coinStack(ctx, 600, 1245, 5 + Math.round(Math.min(5, lt * 1.6)));
    // rising arrow sparkles
    const rng = mulberry32(95);
    for (let i = 0; i < 6; i++) {
      const py = 1000 - ((t * 60 + rng() * 300) % 260);
      ctx.fillStyle = 'rgba(220, 180, 92, 0.75)';
      ctx.beginPath();
      ctx.moveTo(rng() * 300 + 60, py);
      ctx.lineTo(rng() * 300 + 80, py - 14);
      ctx.stroke();
    }
    floorStones(ctx, 76, 1210, 1265, 5);
  }

  // S13 — simple life: burger + cherry cola + same old house interior
  function s13_simple(ctx, lt, t) {
    toonStage(ctx, '#C9B088', '#A67E58', 213, 1010, '#9B7E55');
    lightPool(ctx, 360, 700, 320, 'rgba(255, 226, 170,', 0.22);
    wallFrame(ctx, 80, 300, 130, 100, 27, '#B98A5A');
    wallClock(ctx, 620, 340, 32, t);
    hangingTags(ctx, 400, 660, 280, 39, ['OMAHA']);
    shelfBox(ctx, 610, 430, 100, 24, '#63452B');
    shelfBox(ctx, 610, 470, 100, 22, '#7E5636');
    rug(ctx, 360, 1170, 720, 180, '#A08A66');
    deskTop(ctx, 380, 1040, 460, 18);
    burger(ctx, 300, 1000, 1.2);
    colaBottle(ctx, 440, 1010, 1.0);
    colaBottle(ctx, 500, 1015, 0.85);
    drawHumanChar(ctx, {
      x: 360, y: 1215, scale: 1.4, seed: 20, halo: true,
      hairstyle: 'elder', hair: '#D8D2C6', top: 'jacket', topColor: '#8A5E50', pantsColor: '#3B3E3C',
      glasses: true, iris: '#6E5A48',
    }, {
      mood: 'laugh', headTilt: -3, browLift: 2, lookY: 0.1,
      armL: 40, armR: 40, elbowL: 46, elbowR: 46,
    }, t);
    floorStones(ctx, 81, 1210, 1265, 5);
  }

  // S14 — giving pledge: daulat bant diya — heart + gift boxes + crowd
  function s14_giving(ctx, lt, t) {
    toonStage(ctx, '#6E5A78', '#9E6E70', 214, 1010, '#6E585E');
    lightPool(ctx, 360, 640, 340, 'rgba(255, 202, 140,', 0.26);
    heartBig(ctx, 360, 560, 1.5, t);
    // gift boxes
    for (const [gx, gy, gc] of [[150, 1010, '#A5483E'], [230, 1040, '#4A6EA0'], [560, 1020, '#5E8C61'], [620, 1060, '#C2913A']]) {
      toonFill(ctx, (c) => rr(c, gx - 34, gy - 52, 68, 52, 6), gc);
      ctx.strokeStyle = 'rgba(60,44,34,0.6)';
      ctx.lineWidth = 3;
      rr(ctx, gx - 34, gy - 52, 68, 52, 6);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(245, 240, 228, 0.8)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(gx, gy - 52); ctx.lineTo(gx, gy);
      ctx.moveTo(gx - 34, gy - 26); ctx.lineTo(gx + 34, gy - 26);
      ctx.stroke();
      toonFill(ctx, (c) => ell(c, gx, gy - 58, 12, 8), '#E3C165');
    }
    rug(ctx, 360, 1180, 720, 170, '#6E585E');
    drawHumanChar(ctx, {
      x: 360, y: 1210, scale: 1.36, seed: 21, halo: true,
      hairstyle: 'elder', hair: '#D8D2C6', top: 'jacket', topColor: '#3E5C78', pantsColor: '#23282E',
      glasses: true, iris: '#6E5A48',
    }, {
      mood: 'happy', headTilt: -2, browLift: 1,
      armL: 50, armR: 50, elbowL: -14, elbowR: 14,
    }, t);
    crowdMinis(ctx, t, 71, 1185, 7);
    confetti(ctx, t, 15);
  }

  // S15 — finale: COLA KA BADSHAH — podium, bunting, crate throne, confetti
  function s15_crowd(ctx, lt, t) {
    toonStage(ctx, '#7A9EC0', '#C2A47C', 215, 1010, '#9B7E55');
    toonFill(ctx, (c) => ell(c, 130, 210, 44, 44), '#E9C95C');
    bunting(ctx, 170);
    wallFrame(ctx, 540, 330, 130, 100, 29, '#B98A5A');
    wallClock(ctx, 90, 380, 32, t);
    rug(ctx, 360, 1150, 720, 200, '#A08A66');
    // podium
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
      x: 360, y: 930, scale: 1.35, seed: 22, halo: true,
      hairstyle: 'elder', hair: '#D8D2C6', top: 'jacket', topColor: '#2E3A4E', pantsColor: '#23282E',
      glasses: true, iris: '#6E5A48',
    }, {
      mood: 'laugh', headTilt: -3, browLift: 2,
      armL: 120, armR: -120, elbowL: -20, elbowR: 20,
    }, t);
    colaCrate(ctx, 90, 1160, 150, 74);
    colaCrate(ctx, 630, 1160, 150, 74);
    lightPool(ctx, 360, 960, 320, 'rgba(255, 214, 140,', 0.20);
    crowdMinis(ctx, t, 66, 1180, 11);
    confetti(ctx, t, 12);
  }

  window.CrayonScenes = {
    s01_coinRoom, s02_counting, s03_books, s04_firststock, s05_paper,
    s06_office, s07_omaha, s08_cola, s09_1988, s10_doubt,
    s11_patience, s12_growth, s13_simple, s14_giving, s15_crowd,
  };
})();
