// 13 Hand-Crafted Paper-Cutout Diorama Scenes — THE STORY OF ELON MUSK
(function () {
  const {
    W,
    H,
    mulberry32,
    adjustHex,
    drawCutout,
    drawPuppet,
    drawPaperTag,
    buildTornRectPath,
  } = window.PaperEngine;

  // Offscreen static backdrop/foreground cache: computes expensive blur/cutout backdrops ONCE per scene!
  const layerCache = new Map();
  function drawCachedLayer(ctx, key, drawFn, cw = W, ch = H) {
    let c = layerCache.get(key);
    if (!c) {
      c = document.createElement('canvas');
      c.width = cw;
      c.height = ch;
      const cctx = c.getContext('2d');
      drawFn(cctx);
      layerCache.set(key, c);
    }
    ctx.drawImage(c, 0, 0);
  }

  // Helper: Draw a warm/cool volumetric light cone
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

  // Helper: Starry window or night sky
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

  // Helper: Wall & Floor two-tone cardstock stage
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

    // Baseboard paper strip
    drawCutout(
      ctx,
      (c) => c.rect(-10, floorY - 10, W + 20, 14),
      adjustHex(floorTop, -18),
      { shadowBlur: 6, shadowOffsetY: 2 }
    );
  }

  // ============================================================================
  // SCENE 1: HOOK — 12-YEAR-OLD BULLIED ELON IN SCHOOL CORRIDOR (Portal Frame!)
  // Portal rect on right wall: { x: 430, y: 295, w: 205, h: 255 }
  // ============================================================================
  function scene01_hook(ctx, lt, gt) {
    drawCachedLayer(ctx, 's01_bg', (b) => {
      drawRoomStage(b, '#8A9A95', '#687974', '#5A6762', '#3E4845', 865);
      drawLightCone(
        b,
        330, 60, 50,
        320, 880, 520,
        'rgba(255, 248, 215, 0.24)',
        'rgba(255, 248, 215, 0.0)'
      );
      drawCutout(b, (c) => {
        c.moveTo(295, 62);
        c.lineTo(365, 62);
        c.lineTo(380, 82);
        c.lineTo(280, 82);
        c.closePath();
      }, '#59635E');
      b.strokeStyle = 'rgba(40,40,40,0.45)';
      b.lineWidth = 2;
      b.beginPath(); b.moveTo(330, 0); b.lineTo(330, 62); b.stroke();

      b.save();
      b.filter = 'blur(1.5px)';
      for (let i = 0; i < 3; i++) {
        const lx = 38 + i * 95;
        drawCutout(b, (c) => c.rect(lx, 340, 86, 515), '#5E727D', { bounds: [lx, 340, lx, 855] });
        b.strokeStyle = 'rgba(25,35,40,0.35)';
        b.lineWidth = 2;
        for (let s = 0; s < 4; s++) {
          b.beginPath();
          b.moveTo(lx + 18, 380 + s * 12);
          b.lineTo(lx + 68, 380 + s * 12);
          b.stroke();
        }
      }
      b.restore();

      drawCutout(b, (c) => c.rect(416, 281, 233, 283), '#6D543E', { bounds: [416, 281, 416, 564] });
      drawCutout(b, (c) => c.rect(430, 295, 205, 255), '#3E4B51', { shadow: false });
      b.strokeStyle = 'rgba(235, 242, 245, 0.35)';
      b.lineWidth = 1.6;
      b.beginPath();
      b.moveTo(510, 320); b.lineTo(545, 395); b.lineTo(525, 455);
      b.moveTo(545, 395); b.lineTo(585, 420);
      b.stroke();

      for (const [px, py, rot] of [[150, 885, -0.2], [470, 895, 0.32], [220, 910, 0.14]]) {
        b.save();
        b.translate(px, py);
        b.rotate(rot);
        drawCutout(b, (c) => c.rect(-26, -16, 52, 32), '#EFEAD8', { shadowBlur: 4, shadowOffsetY: 2 });
        b.restore();
      }
    });

    if (lt > 1.25) {
      const glowP = Math.min(1, (lt - 1.25) / 0.85);
      const rg = ctx.createRadialGradient(532, 422, 10, 532, 422, 135);
      rg.addColorStop(0, `rgba(255, 248, 212, ${0.92 * glowP})`);
      rg.addColorStop(0.6, `rgba(255, 224, 150, ${0.48 * glowP})`);
      rg.addColorStop(1, 'rgba(255, 224, 150, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(430, 295, 205, 255);
    }

    // Young bruised 12yo Elon marionette!
    const wipeWave = Math.sin(lt * 4.5) * 14;
    drawPuppet(
      ctx,
      {
        x: 285,
        y: 878,
        scale: 1.18,
        child: true,
        hairStyle: 'elon_kid',
        hairColor: '#2B221D',
        outfit: 'school',
        topColor: '#486894',
        pantsColor: '#5B4B3A',
        bruised: true,
        seed: 1,
      },
      {
        mood: lt > 1.4 ? 'shock' : 'sad',
        torsoTilt: -4 + Math.sin(lt * 2.2) * 2,
        headTilt: lt > 1.4 ? 6 : -7,
        lookX: lt > 1.3 ? 1.2 : -0.4,
        lShoulder: 42 + wipeWave,
        lElbow: 28 - wipeWave * 0.5,
        rShoulder: 22,
        rElbow: 25,
        lHip: 6,
        rHip: -5,
        rightProp: (c) => {
          // Holding crumpled sci-fi book in right hand
          drawCutout(c, (p) => p.rect(-18, 2, 38, 48), '#B54238', { shadowBlur: 4 });
          c.fillStyle = '#F5EFE0';
          c.font = 'bold 11px "Anton", sans-serif';
          c.fillText('MARS', -12, 30);
        },
      },
      gt
    );

    // Top Yellow Hook Tape Banner (just like "9 SAAL KA JANITOR"!)
    drawPaperTag(ctx, '12 SAAL KA LADKA', 360, 175, {
      variant: 'yellow',
      fontSize: 44,
      tilt: -1.6,
      progress: Math.min(1, lt * 5 + 0.2),
      seed: 11,
    });

    // Blurred foreground locker/bag corner for depth-of-field
    drawCachedLayer(ctx, 's01_fg', (b) => {
      b.filter = 'blur(7px)';
      drawCutout(b, (c) => c.roundRect(560, 1060, 180, 220, 24), '#3A4A44');
    });
  }

  // ============================================================================
  // SCENE 2: MODERN HOOK — TESLA ON STREET + ROCKET STREAK IN STARRY NIGHT SKY
  // ============================================================================
  function scene02_modern(ctx, lt, gt) {
    drawCachedLayer(ctx, 's02_bg', (b) => {
      drawRoomStage(b, '#222146', '#3A3163', '#2F2640', '#1D1729', 875);
      b.save();
      b.filter = 'blur(3px)';
      const buildings = [
        [30, 430, 95, 445, '#2A2B52'],
        [140, 360, 110, 515, '#323463'],
        [270, 460, 90, 415, '#27294B'],
        [480, 380, 120, 495, '#2E305C'],
        [610, 440, 95, 435, '#26284A'],
      ];
      const rng = mulberry32(55);
      for (const [bx, by, bw, bh, col] of buildings) {
        b.fillStyle = col;
        b.fillRect(bx, by, bw, bh);
        for (let wy = by + 24; wy < 820; wy += 34) {
          for (let wx = bx + 14; wx < bx + bw - 18; wx += 24) {
            if (rng() > 0.38) {
              b.fillStyle = rng() > 0.5 ? 'rgba(255, 222, 130, 0.55)' : 'rgba(135, 215, 255, 0.45)';
              b.fillRect(wx, wy, 12, 16);
            }
          }
        }
      }
      b.restore();
    });
    drawStars(ctx, 40, 60, 640, 480, 202, 34, gt);

    // Glowing SpaceX Rocket Arc rising across the starry night sky!
    const rProg = Math.min(1, 0.15 + lt * 0.24);
    const rx = 310 + rProg * 190;
    const ry = 540 - rProg * 390;
    ctx.save();
    const trailGrad = ctx.createLinearGradient(310, 540, rx, ry);
    trailGrad.addColorStop(0, 'rgba(255, 190, 110, 0)');
    trailGrad.addColorStop(0.7, 'rgba(255, 210, 140, 0.55)');
    trailGrad.addColorStop(1, 'rgba(255, 250, 230, 0.95)');
    ctx.strokeStyle = trailGrad;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(310, 540);
    ctx.quadraticCurveTo(370, 360, rx, ry);
    ctx.stroke();

    // Tiny glowing rocket tip + exhaust star
    ctx.fillStyle = '#FFF9E2';
    ctx.beginPath();
    ctx.arc(rx, ry, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sleek Crimson Electric Tesla gliding along the street at y=795
    const carX = 160 + lt * 105;
    ctx.save();
    ctx.translate(carX, 800);
    // Headlight beam
    drawLightCone(ctx, 88, 6, 12, 230, 14, 65, 'rgba(200, 245, 255, 0.52)', 'rgba(200, 245, 255, 0)');
    drawCutout(ctx, (c) => {
      c.moveTo(-78, 18);
      c.lineTo(-72, -2);
      c.quadraticCurveTo(-35, -26, 18, -24);
      c.lineTo(68, -4);
      c.quadraticCurveTo(86, 4, 84, 18);
      c.closePath();
    }, '#C62B32', { bounds: [-80, -26, 85, 20] });
    // Glass canopy
    drawCutout(ctx, (c) => {
      c.moveTo(-42, -3);
      c.quadraticCurveTo(-12, -20, 20, -19);
      c.lineTo(48, -3);
      c.closePath();
    }, '#8ED8F8', { shadow: false });
    // Wheels
    for (const wx of [-46, 48]) {
      drawCutout(ctx, (c) => c.arc(wx, 18, 14, 0, Math.PI * 2), '#1C1D22');
      ctx.fillStyle = '#D6DCE2';
      ctx.beginPath(); ctx.arc(wx, 18, 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Balcony Railing + Cozy Rug + Modern Viewer Puppet holding Smartphone (just like jensen-story 1.8s!)
    ctx.strokeStyle = '#1B182B';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 745); ctx.lineTo(W, 745);
    for (let bx = 30; bx < W; bx += 55) {
      ctx.moveTo(bx, 745); ctx.lineTo(bx, 875);
    }
    ctx.stroke();

    // Decorative woven rug on balcony floor
    drawCutout(ctx, (c) => c.roundRect(115, 885, 310, 48, 8), '#3A4B8A');
    drawCutout(ctx, (c) => c.ellipse(270, 909, 95, 14, 0, 0, Math.PI * 2), '#E8B838', { shadow: false });

    // Modern viewer puppet holding glowing phone centered in front of torso (like jensen-story 1.8s!)
    drawPuppet(
      ctx,
      {
        x: 235,
        y: 896,
        scale: 1.08,
        hairStyle: 'bun',
        hairColor: '#2A1F1D',
        outfit: 'hoodie',
        topColor: '#DD5B45',
        pantsColor: '#2D3552',
        seed: 2,
      },
      {
        mood: 'smile',
        lShoulder: 36,
        lElbow: -78,
        rShoulder: 36,
        rElbow: -78,
        lookX: 0.5,
        lookY: -0.3,
        rightProp: (c) => {
          // Upright glowing white smartphone held cleanly between both hands
          c.rotate(-0.72);
          drawCutout(c, (p) => p.roundRect(-24, -48, 46, 82, 8), '#FFFFFF');
          c.fillStyle = '#D9F4FF';
          c.fillRect(-19, -40, 36, 64);
          c.fillStyle = '#E0443E';
          c.beginPath(); c.arc(-8, 14, 4, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#38B865';
          c.beginPath(); c.arc(8, 14, 4, 0, Math.PI * 2); c.fill();
        },
      },
      gt
    );

    // Yellow "?" sticky note popping in at lt > 1.1s (exact homage to jensen-story 3.0s!)
    if (lt > 1.0) {
      drawPaperTag(ctx, '?', 565, 290, {
        variant: 'yellow',
        fontSize: 64,
        padX: 30,
        padY: 18,
        tilt: 3.5,
        progress: Math.min(1, (lt - 1.0) * 4.2),
        seed: 29,
      });
    }

    // Blurred foreground plant leaves & mug
    drawCachedLayer(ctx, 's02_fg', (b) => {
      b.filter = 'blur(6px)';
      drawCutout(b, (c) => c.ellipse(660, 1140, 75, 140, -0.3, 0, Math.PI * 2), '#2E6B40');
      drawCutout(b, (c) => c.roundRect(45, 1080, 78, 92, 12), '#DFD6C5');
    });
  }

  // ============================================================================
  // SCENE 3: PRETORIA 1983 — RED-BRICK SCHOOL & BULLIES ON CONCRETE STAIRS
  // ============================================================================
  function scene03_pretoria(ctx, lt, gt) {
    drawCachedLayer(ctx, 's03_bg', (b) => {
      drawRoomStage(b, '#9DB6C8', '#C9D6DC', '#807970', '#58524A', 875);
      b.save();
      b.filter = 'blur(1.8px)';
      drawCutout(b, (c) => {
        c.moveTo(-20, 310);
        c.lineTo(360, 215);
        c.lineTo(740, 310);
        c.closePath();
      }, '#5E3B33');
      drawCutout(b, (c) => c.rect(15, 305, 690, 570), '#B85A3A', { bounds: [15, 305, 15, 875] });
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 5; col++) {
          const wx = 58 + col * 130;
          const wy = 360 + row * 125;
          drawCutout(b, (c) => c.rect(wx, wy, 68, 82), '#6E8EA4', { shadow: false });
          b.strokeStyle = '#EDE6D6';
          b.lineWidth = 3;
          b.strokeRect(wx, wy, 68, 82);
        }
      }
      b.restore();
      for (let s = 0; s < 5; s++) {
        const sx = 330 + s * 78;
        const sy = 845 - s * 32;
        drawCutout(b, (c) => c.rect(sx, sy, 410, 36), '#9E9689');
      }
    });

    // 3 Taller Intimidating School Bullies standing on the steps!
    const bullies = [
      { x: 430, y: 842, scale: 1.06, hair: '#C99642', top: '#2E3546', lS: 38, lE: -65, rS: 28, rE: -55, seed: 31 },
      { x: 542, y: 810, scale: 1.12, hair: '#3B2820', top: '#4A2428', lS: 32, lE: -60, rS: 32, rE: -60, seed: 32 },
      { x: 645, y: 778, scale: 1.08, hair: '#1E1A18', top: '#2E473B', lS: 22, lE: 12, rS: 22, rE: 12, seed: 33 },
    ];
    for (const b of bullies) {
      drawPuppet(
        ctx,
        {
          x: b.x,
          y: b.y,
          scale: b.scale,
          hairStyle: 'spiky',
          hairColor: b.hair,
          outfit: 'school',
          topColor: b.top,
          pantsColor: '#363940',
          seed: b.seed,
        },
        {
          mood: 'grit',
          lookX: -1.1,
          lookY: 0.8,
          lShoulder: b.lS + Math.sin(lt * 3 + b.seed) * 6,
          lElbow: b.lE,
          rShoulder: b.rS,
          rElbow: b.rE,
        },
        gt
      );
    }

    // Tiny bruised 12yo Elon slumped/kneeling at the bottom left of the stairs!
    drawPuppet(
      ctx,
      {
        x: 185,
        y: 892,
        scale: 0.96,
        child: true,
        hairStyle: 'elon_kid',
        hairColor: '#2B221D',
        outfit: 'school',
        topColor: '#486894',
        pantsColor: '#5B4B3A',
        bruised: true,
        seed: 30,
      },
      {
        mood: 'sad',
        torsoTilt: -14 + Math.sin(lt * 2.5) * 2,
        headTilt: -12,
        lookX: 1.0,
        lookY: -0.5,
        lShoulder: 36,
        lElbow: 30,
        rShoulder: 38,
        rElbow: 24,
        lHip: 20,
        lKnee: -26,
        rHip: -14,
        rKnee: 18,
      },
      gt
    );

    //Scattered torn books on ground near Elon
    drawCutout(ctx, (c) => c.rect(260, 882, 54, 34), '#A63A32');
    drawCutout(ctx, (c) => c.rect(85, 895, 48, 30), '#EDE5D2');

    // Cream school banner + Yellow Hospital tag
    drawPaperTag(ctx, 'PRETORIA · 1983', 360, 255, {
      variant: 'cream',
      fontSize: 34,
      tilt: 1.1,
      progress: Math.min(1, lt * 4),
      seed: 301,
    });
    if (lt > 2.2) {
      drawPaperTag(ctx, 'HASPATAAL!', 205, 470, {
        variant: 'yellow',
        fontSize: 34,
        tilt: -2.8,
        progress: Math.min(1, (lt - 2.2) * 4.5),
        seed: 302,
      });
    }
  }

  // ============================================================================
  // SCENE 4: LONELY NIGHT BEDROOM — BOOKS -> WHIP-PAN TO "BLASTAR · $500" PC!
  // Duration ~ 5.8s: [0..2.6s] reading sci-fi stacks, [2.4..3.1s] whip-pan right to Commodore PC!
  // ============================================================================
  function scene04_blastar(ctx, lt, gt) {
    drawRoomStage(ctx, '#282C4D', '#3B3F6B', '#684B32', '#442F1E', 865);

    // Smooth camera pan X across a 1160px wide bedroom!
    const panRaw = Math.max(0, Math.min(1, (lt - 2.35) / 0.75));
    const pan = panRaw < 0.5 ? 4 * panRaw * panRaw * panRaw : 1 - Math.pow(-2 * panRaw + 2, 3) / 2;
    const camX = -pan * 440;

    ctx.save();
    ctx.translate(camX, 0);

    drawCachedLayer(ctx, 's04_room_wide', (b) => {
      // Starry cross-pane window at x=90..295
      drawCutout(b, (c) => c.rect(82, 145, 220, 275), '#EAE4D3');
      drawCutout(b, (c) => c.rect(94, 157, 196, 251), '#161B36', { shadow: false });
      drawStars(b, 100, 165, 184, 235, 404, 24, 0);
      b.strokeStyle = '#EAE4D3';
      b.lineWidth = 6;
      b.beginPath();
      b.moveTo(192, 157); b.lineTo(192, 408);
      b.moveTo(94, 282); b.lineTo(290, 282);
      b.stroke();

      // Tall Bookshelf packed with colorful paper books at x=360..535
      b.save();
      b.filter = 'blur(1.2px)';
      drawCutout(b, (c) => c.rect(365, 240, 165, 620), '#5B3D26');
      const bookCols = ['#B84339', '#3D7A5A', '#D99B26', '#466899', '#8C4A72', '#C96A32'];
      const rng = mulberry32(410);
      for (let shelf = 0; shelf < 4; shelf++) {
        const sy = 265 + shelf * 135;
        b.fillStyle = '#3E2817';
        b.fillRect(375, sy, 145, 115);
        let bx = 380;
        while (bx < 505) {
          const bw = 14 + Math.floor(rng() * 10);
          const bh = 78 + Math.floor(rng() * 32);
          b.fillStyle = bookCols[Math.floor(rng() * bookCols.length)];
          b.fillRect(bx, sy + 115 - bh, bw, bh);
          bx += bw + 3;
        }
      }
      b.restore();

      const bookCols2 = ['#B84339', '#3D7A5A', '#D99B26', '#466899', '#8C4A72', '#C96A32'];
      for (let i = 0; i < 6; i++) {
        drawCutout(
          b,
          (c) => c.rect(65 + (i % 2) * 8, 840 - i * 22, 86, 20),
          bookCols2[i % bookCols2.length]
        );
      }

      drawLightCone(
        b,
        1025, 540, 28,
        910, 865, 380,
        'rgba(255, 214, 115, 0.42)',
        'rgba(255, 214, 115, 0.0)'
      );
      drawCutout(b, (c) => c.rect(760, 680, 310, 18), '#8A5B36');
      drawCutout(b, (c) => c.rect(780, 698, 16, 168), '#6E4627');
      drawCutout(b, (c) => c.rect(1038, 698, 16, 168), '#6E4627');
      drawCutout(b, (c) => {
        c.moveTo(1005, 535); c.lineTo(1045, 535); c.lineTo(1055, 565); c.lineTo(995, 565); c.closePath();
      }, '#E58A35');
      b.strokeStyle = '#B89A74'; b.lineWidth = 4;
      b.beginPath(); b.moveTo(1025, 565); b.lineTo(1042, 680); b.stroke();

      drawCutout(b, (c) => c.roundRect(815, 520, 168, 145, 12), '#DDD5C1');
      drawCutout(b, (c) => c.roundRect(831, 534, 136, 106, 6), '#11261F', { shadow: false });
      drawCutout(b, (c) => c.rect(795, 665, 195, 15), '#CFC6B0');
    }, 1160, H);
    // CRT Screen glow + pixel rocket shooting laser up at alien!
    ctx.save();
    ctx.beginPath(); ctx.roundRect(831, 534, 136, 106, 6); ctx.clip();
    ctx.fillStyle = '#4AF58A';
    ctx.font = 'bold 13px "Courier Prime", monospace';
    ctx.fillText('BLASTAR  $500', 842, 552);
    const shipX = 898 + Math.sin(gt * 4) * 26;
    // Pixel ship
    ctx.fillStyle = '#62FF9E';
    ctx.beginPath();
    ctx.moveTo(shipX, 612); ctx.lineTo(shipX - 11, 630); ctx.lineTo(shipX + 11, 630); ctx.closePath();
    ctx.fill();
    // Laser bolts rising
    const boltY = 608 - ((gt * 140) % 52);
    ctx.fillStyle = '#FFE45E';
    ctx.fillRect(shipX - 2, boltY, 4, 12);
    // Alien sprite
    ctx.fillStyle = '#FF6464';
    ctx.fillRect(890 + Math.cos(gt * 3) * 24, 566, 18, 10);
    ctx.restore();

    // Young 12yo Elon: moves smoothly from reading in Left Zone to typing at Right Zone!
    const elonX = 240 + pan * 475;
    const typingWave = pan > 0.5 ? Math.sin(gt * 14) * 10 : 0;
    drawPuppet(
      ctx,
      {
        x: elonX,
        y: 874,
        scale: 1.08,
        child: true,
        hairStyle: 'elon_kid',
        hairColor: '#2B221D',
        outfit: 'blazer',
        topColor: '#4F709C',
        pantsColor: '#5B4B3A',
        seed: 4,
      },
      {
        mood: pan > 0.6 ? 'smile' : 'determined',
        lookX: pan > 0.5 ? 1.1 : -0.4,
        lookY: pan > 0.5 ? -0.3 : 0.4,
        lShoulder: pan > 0.5 ? 14 : 46,
        lElbow: pan > 0.5 ? 12 : 34,
        rShoulder: pan > 0.5 ? 58 + typingWave : 20,
        rElbow: pan > 0.5 ? 24 - typingWave : 15,
        leftProp: pan <= 0.5
          ? (c) => {
              // Open glowing sci-fi encyclopedia in left hand before whip-pan!
              drawCutout(c, (p) => p.rect(-36, -12, 62, 42), '#F5EFE0');
              c.fillStyle = '#2B221D';
              c.font = '12px "Patrick Hand", sans-serif';
              c.fillText('ROCKETS', -28, 12);
            }
          : null,
      },
      gt
    );

    ctx.restore(); // end camera pan

    // Floating Tags (screen-space)
    if (lt < 2.6) {
      drawPaperTag(ctx, '10 GHANTE · KITAABEIN', 485, 185, {
        variant: 'cream',
        fontSize: 28,
        tilt: 1.8,
        progress: Math.min(1, lt * 4),
        seed: 401,
      });
    } else {
      drawPaperTag(ctx, 'BLASTAR · $500', 225, 195, {
        variant: 'yellow',
        fontSize: 38,
        tilt: -2.1,
        progress: Math.min(1, (lt - 2.6) * 4.5),
        seed: 402,
      });
    }
  }

  // ============================================================================
  // SCENE 5: AGE 17 IN CANADA — SHOVELING GLOWING FURNACE BOILER ($18/HR)
  // ============================================================================
  function scene05_boiler(ctx, lt, gt) {
    drawCachedLayer(ctx, 's05_bg', (b) => {
      drawRoomStage(b, '#4B3A32', '#332520', '#2D2320', '#1B1513', 870);
      b.save();
      b.filter = 'blur(1.5px)';
      drawCutout(b, (c) => c.rect(-10, 120, W + 20, 28), '#5D534D');
      drawCutout(b, (c) => c.rect(95, 148, 26, 722), '#4D443F');
      drawCutout(b, (c) => c.rect(-10, 290, 480, 22), '#544A44');
      b.restore();

      drawCutout(b, (c) => c.roundRect(455, 345, 245, 525, 28), '#584840', {
        bounds: [455, 345, 455, 870],
      });
      drawCutout(b, (c) => c.rect(452, 435, 251, 18), '#3A312C');
      drawCutout(b, (c) => c.arc(577, 392, 24, 0, Math.PI * 2), '#EFE8D5');
      b.strokeStyle = '#C83228'; b.lineWidth = 2.5;
      b.beginPath(); b.moveTo(577, 392); b.lineTo(590, 380); b.stroke();

      drawLightCone(
        b,
        545, 650, 110,
        210, 870, 420,
        'rgba(255, 145, 35, 0.52)',
        'rgba(255, 90, 15, 0.0)'
      );
      drawCutout(b, (c) => c.roundRect(490, 565, 155, 175, 75), '#FF6A1A', { shadow: false });
      drawCutout(b, (c) => {
        c.moveTo(15, 875);
        c.quadraticCurveTo(105, 765, 205, 875);
        c.closePath();
      }, '#23201E');
    });
    // Animated paper flames inside furnace
    const flicker = Math.sin(gt * 11) * 10;
    drawCutout(
      ctx,
      (c) => {
        c.moveTo(505, 735);
        c.quadraticCurveTo(525, 620 + flicker, 550, 665);
        c.quadraticCurveTo(575, 580 - flicker, 595, 655);
        c.quadraticCurveTo(620, 610 + flicker, 632, 735);
        c.closePath();
      },
      '#FFD23F',
      { shadow: false, rim: false }
    );

    // Rising glowing orange embers
    const rng = mulberry32(505);
    for (let i = 0; i < 18; i++) {
      const ex = 430 + rng() * 240 - ((gt * (25 + rng() * 30)) % 180);
      const ey = 720 - ((gt * (55 + rng() * 45) + i * 35) % 420);
      ctx.fillStyle = 'rgba(255, 185, 65, 0.78)';
      ctx.beginPath(); ctx.arc(ex, ey, 2.5 + rng() * 2.5, 0, Math.PI * 2); ctx.fill();
    }

    // Dark coal mound on left floor
    drawCutout(ctx, (c) => {
      c.moveTo(15, 875);
      c.quadraticCurveTo(105, 765, 205, 875);
      c.closePath();
    }, '#23201E');

    // 17yo Immigrant Elon in dusty overalls shoveling coal toward furnace!
    const shovelSwing = Math.sin(lt * 3.8) * 18;
    drawPuppet(
      ctx,
      {
        x: 285,
        y: 876,
        scale: 1.12,
        shoulderW: 27,
        hairStyle: 'elon_adult',
        hairColor: '#2B221D',
        outfit: 'overalls',
        underShirt: '#C8B89E',
        pantsColor: '#485A6E',
        seed: 5,
      },
      {
        mood: 'grit',
        torsoTilt: 8 + shovelSwing * 0.25,
        headTilt: 5,
        lookX: 1.0,
        lShoulder: -28 - shovelSwing * 0.6,
        lElbow: -42,
        rShoulder: 52 + shovelSwing,
        rElbow: 22,
        lHip: -8,
        rHip: 10,
        rightProp: (c) => {
          // Iron shovel extending toward the fiery furnace!
          c.rotate(-0.35);
          c.strokeStyle = '#7A5435';
          c.lineWidth = 6.5;
          c.beginPath(); c.moveTo(-75, 0); c.lineTo(70, 0); c.stroke();
          drawCutout(c, (p) => p.roundRect(66, -18, 44, 34, 6), '#3E3B39');
          drawCutout(c, (p) => p.arc(88, -3, 12, 0, Math.PI * 2), '#FF8A2B', { shadow: false });
        },
      },
      gt
    );

    drawPaperTag(ctx, 'CANADA · 17 SAAL', 215, 195, {
      variant: 'cream',
      fontSize: 32,
      tilt: -1.5,
      progress: Math.min(1, lt * 4.2),
      seed: 501,
    });
    if (lt > 1.4) {
      drawPaperTag(ctx, '$18 · GHANTA', 515, 255, {
        variant: 'yellow',
        fontSize: 36,
        tilt: 2.2,
        progress: Math.min(1, (lt - 1.4) * 4.5),
        seed: 502,
      });
    }
  }

  // ============================================================================
  // SCENE 6: 1995 SILICON VALLEY (ZIP2) — SLEEPING ON OFFICE FLOOR, 1 COMPUTER
  // ============================================================================
  function scene06_zip2(ctx, lt, gt) {
    // Cramped startup room inspired directly by jensen-story 29.0s!
    drawRoomStage(ctx, '#474C5E', '#333746', '#564738', '#3B3025', 868);

    // Hanging tangled ethernet/power cables from ceiling (exact motif from jensen-story 29.0s!)
    ctx.strokeStyle = 'rgba(22, 24, 30, 0.65)';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(290 + i * 52, 0);
      ctx.quadraticCurveTo(316 + i * 52, 115 + (i % 2) * 38, 342 + i * 52, 0);
      ctx.stroke();
    }

    // Dim night office window on left
    ctx.save();
    ctx.filter = 'blur(2px)';
    drawCutout(ctx, (c) => c.rect(55, 225, 165, 210), '#232942');
    drawStars(ctx, 65, 235, 145, 190, 606, 14, gt);
    ctx.restore();

    // Rolled mattress / sleeping bag & pillow right on the office floor!
    drawCutout(ctx, (c) => c.roundRect(42, 822, 215, 48, 18), '#8C4339');
    drawCutout(ctx, (c) => c.roundRect(52, 804, 64, 28, 12), '#EFEAD8');

    // Startup Wooden Desk + Glowing Bulky 1995 CRT Computer on Right
    drawLightCone(
      ctx,
      535, 575, 120,
      415, 868, 340,
      'rgba(130, 205, 255, 0.28)',
      'rgba(130, 205, 255, 0.0)'
    );
    drawCutout(ctx, (c) => c.rect(395, 682, 285, 18), '#8A623E');
    drawCutout(ctx, (c) => c.rect(415, 700, 16, 168), '#6C4B2E');
    drawCutout(ctx, (c) => c.rect(642, 700, 16, 168), '#6C4B2E');

    // Bulky beige CRT PC + scrolling green/cyan Zip2 map code!
    drawCutout(ctx, (c) => c.roundRect(455, 505, 175, 155, 12), '#E2DAC8');
    drawCutout(ctx, (c) => c.roundRect(472, 522, 141, 112, 6), '#142230', { shadow: false });
    ctx.save();
    ctx.beginPath(); ctx.roundRect(472, 522, 141, 112, 6); ctx.clip();
    ctx.strokeStyle = '#4AD8FF';
    ctx.lineWidth = 1.6;
    // Wireframe city map + code lines
    for (let k = 0; k < 6; k++) {
      const ly = 538 + ((k * 20 - gt * 32) % 105 + 105) % 105;
      ctx.fillStyle = k % 2 === 0 ? '#5BF2A3' : '#4AD8FF';
      ctx.fillRect(484, ly, 45 + (k * 17) % 65, 5);
    }
    ctx.restore();
    drawCutout(ctx, (c) => c.rect(440, 662, 195, 18), '#CFC6B2');

    // Steaming coffee cups stacked on desk
    drawCutout(ctx, (c) => c.roundRect(405, 646, 26, 34, 4), '#F5F0E4');

    // Young Founder Elon standing/coding beside desk (right arm reaching out to keyboard!)
    const codeBob = Math.sin(gt * 10) * 9;
    drawPuppet(
      ctx,
      {
        x: 312,
        y: 874,
        scale: 1.12,
        beard: 'stubble',
        hairStyle: 'elon_adult',
        hairColor: '#2B221D',
        outfit: 'blazer',
        topColor: '#5676A3',
        pantsColor: '#363A45',
        seed: 6,
      },
      {
        mood: 'determined',
        lookX: 1.1,
        lookY: -0.2,
        lShoulder: 18,
        lElbow: 15,
        rShoulder: 64 + codeBob,
        rElbow: 22 - codeBob,
      },
      gt
    );

    drawPaperTag(ctx, 'ZIP2 · 1995', 525, 185, {
      variant: 'cream',
      fontSize: 32,
      tilt: 1.6,
      progress: Math.min(1, lt * 4.5),
      seed: 601,
    });
    if (lt > 1.3) {
      drawPaperTag(ctx, 'EK HI COMPUTER', 235, 310, {
        variant: 'yellow',
        fontSize: 34,
        tilt: -2.2,
        progress: Math.min(1, (lt - 1.3) * 4.5),
        seed: 602,
      });
    }
  }

  // ============================================================================
  // SCENE 7: TOP-DOWN WALNUT DESK — $180 MILLION PAYPAL CHECK ALL-IN ON SPACEX & TESLA!
  // Direct visual twin of jensen-story 36.2s!
  // ============================================================================
  function scene07_allin(ctx, lt, gt) {
    // Rich warm walnut mahogany top-down desk
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.48, 60, W * 0.5, H * 0.5, H * 0.72);
    bg.addColorStop(0, '#7C4B27');
    bg.addColorStop(1, '#432510');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Two Blueprint Folders at Top of Desk: SPACEX (left) & TESLA (right)
    // SpaceX Folder
    ctx.save();
    ctx.translate(210, 355);
    ctx.rotate(-0.06);
    drawCutout(ctx, (c) => c.roundRect(-135, -105, 270, 210, 8), '#264B73');
    drawCutout(ctx, (c) => c.rect(-118, -88, 236, 174), '#32649B', { shadow: false });
    // Hand-drawn rocket blueprint sketch
    ctx.strokeStyle = '#E6F4FF';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -68); ctx.quadraticCurveTo(22, -25, 18, 42); ctx.lineTo(-18, 42); ctx.quadraticCurveTo(-22, -25, 0, -68);
    ctx.moveTo(-18, 25); ctx.lineTo(-34, 52); ctx.lineTo(-18, 42);
    ctx.moveTo(18, 25); ctx.lineTo(34, 52); ctx.lineTo(18, 42);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '28px "Anton", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPACEX', 0, 76);
    ctx.restore();

    // Tesla Folder
    ctx.save();
    ctx.translate(515, 360);
    ctx.rotate(0.05);
    drawCutout(ctx, (c) => c.roundRect(-135, -105, 270, 210, 8), '#7A2428');
    drawCutout(ctx, (c) => c.rect(-118, -88, 236, 174), '#9E2E34', { shadow: false });
    ctx.strokeStyle = '#FFEAEA';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-68, 18); ctx.quadraticCurveTo(-30, -28, 30, -24); ctx.lineTo(72, 18); ctx.closePath();
    ctx.arc(-40, 20, 14, 0, Math.PI * 2);
    ctx.arc(42, 20, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '28px "Anton", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TESLA', 0, 76);
    ctx.restore();

    // Coffee Cup & Saucer on upper right (exact detail from jensen-story 36.2s!)
    drawCutout(ctx, (c) => c.ellipse(615, 175, 46, 16, 0, 0, Math.PI * 2), '#F2EDE2');
    drawCutout(ctx, (c) => c.roundRect(585, 138, 56, 38, 12), '#FAF6EE');
    drawCutout(ctx, (c) => c.ellipse(613, 146, 22, 7, 0, 0, Math.PI * 2), '#6B3A1E', { shadow: false });
    ctx.strokeStyle = 'rgba(255,250,240,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(613, 128);
    ctx.quadraticCurveTo(602 + Math.sin(gt * 3) * 8, 95, 618, 68);
    ctx.stroke();

    // Giant Crisp PayPal Proceeds Check sliding forward ALL-IN onto SpaceX & Tesla!
    const pushP = Math.min(1, lt / 2.2);
    const easePush = 1 - Math.pow(1 - pushP, 3);
    const checkY = 675 - easePush * 105;

    ctx.save();
    ctx.translate(360, checkY);
    ctx.rotate(-0.025);
    drawCutout(ctx, (c) => c.rect(-235, -88, 470, 176), '#FAF7EE', {
      shadowBlur: 18,
      shadowOffsetY: 10,
    });
    ctx.fillStyle = '#2B3A55';
    ctx.font = 'bold 20px "Courier Prime", monospace';
    ctx.fillText('PAYPAL PROCEEDS · 2002', -205, -44);
    ctx.strokeStyle = 'rgba(40,55,80,0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-205, -20); ctx.lineTo(205, -20); ctx.stroke();
    ctx.fillStyle = '#1D5C38';
    ctx.font = '46px "Anton", sans-serif';
    ctx.fillText('$180,000,000', -65, 36);
    // Signature scribble
    ctx.strokeStyle = '#243B6B';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-195, 52); ctx.quadraticCurveTo(-135, 24, -85, 55); ctx.stroke();
    ctx.restore();

    // Elon's Two Puppet Arms reaching in ABOVE the subtitle (exact match to jensen-story 36.2s!)
    const handY = 910 - easePush * 95;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(360 + side * 125, handY);
      ctx.rotate(side * -0.64);
      // Cute 4-finger cardstock hand
      drawCutout(ctx, (c) => {
        c.arc(0, -18, 30, 0, Math.PI * 2);
      }, '#F1C9AA');
      ctx.strokeStyle = 'rgba(130, 78, 52, 0.48)';
      ctx.lineWidth = 2;
      for (const fx of [-12, -4, 4, 12]) {
        ctx.beginPath(); ctx.moveTo(fx, -47); ctx.lineTo(fx, -33); ctx.stroke();
      }
      // White cuff + blue blazer sleeve extending to bottom corners
      drawCutout(ctx, (c) => c.roundRect(-28, 2, 56, 20, 6), '#F4EFE4');
      drawCutout(ctx, (c) => c.roundRect(-34, 16, 68, 290, 24), '#4E6E9B');
      ctx.restore();
    }

    drawPaperTag(ctx, '$180 MILLION', 430, 155, {
      variant: 'yellow',
      fontSize: 40,
      tilt: 2.1,
      progress: Math.min(1, lt * 4.5),
      seed: 701,
    });
  }

  // ============================================================================
  // SCENE 8: KWAJALEIN ISLAND (2006-2008) — FIRST 3 FALCON ROCKETS EXPLODE!
  // ============================================================================
  function scene08_explosions(ctx, lt, gt) {
    // Stormy twilight sky over tropical island launchpad
    drawRoomStage(ctx, '#2C2538', '#5E3838', '#3B4236', '#242921', 875);

    // Palm silhouettes on island horizon
    ctx.save();
    ctx.filter = 'blur(2px)';
    for (const px of [75, 645]) {
      ctx.strokeStyle = '#1D221B';
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(px, 875); ctx.quadraticCurveTo(px + 12, 740, px + 5, 650); ctx.stroke();
      for (let a = -2.4; a <= 0.6; a += 0.75) {
        ctx.beginPath();
        ctx.moveTo(px + 5, 650);
        ctx.quadraticCurveTo(px + Math.cos(a) * 45, 635, px + Math.cos(a) * 75, 675);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Launch Gantry Tower at center-right
    ctx.strokeStyle = '#4A4E54';
    ctx.lineWidth = 4;
    ctx.strokeRect(475, 470, 52, 405);
    for (let gy = 470; gy < 860; gy += 45) {
      ctx.beginPath();
      ctx.moveTo(475, gy); ctx.lineTo(527, gy + 45);
      ctx.moveTo(527, gy); ctx.lineTo(475, gy + 45);
      ctx.stroke();
    }

    // Mid-Air Falcon 1 Rocket Cracking & Exploding in Paper Fireball Clouds!
    const boomT = Math.max(0, lt - 0.25);
    const expX = 365;
    const expY = 365;

    // Bright sky flash glow behind fireball
    const fg = ctx.createRadialGradient(expX, expY, 15, expX, expY, 270);
    fg.addColorStop(0, 'rgba(255, 235, 150, 0.85)');
    fg.addColorStop(0.45, 'rgba(235, 85, 45, 0.45)');
    fg.addColorStop(1, 'rgba(235, 85, 45, 0)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, 40, W, 680);

    // Layered paper-cutout explosion puffs
    const rng = mulberry32(808);
    for (let i = 0; i < 24; i++) {
      const ang = rng() * Math.PI * 2;
      const dist = (20 + rng() * 115) * Math.min(1.25, 0.45 + boomT * 0.35);
      const pr = 24 + rng() * 44;
      const col = i % 3 === 0 ? '#F4EFE2' : i % 3 === 1 ? '#E04F3A' : '#F2A93B';
      drawCutout(
        ctx,
        (c) => c.arc(expX + Math.cos(ang) * dist, expY + Math.sin(ang) * dist, pr, 0, Math.PI * 2),
        col,
        { shadowBlur: 6 }
      );
    }

    // Two broken halves of white Falcon 1 rocket tumbling apart!
    ctx.save();
    ctx.translate(expX - 38 - boomT * 18, expY - 32 - boomT * 12);
    ctx.rotate(-0.45 - boomT * 0.25);
    drawCutout(ctx, (c) => {
      c.moveTo(0, -55); c.lineTo(18, -15); c.lineTo(18, 28); c.lineTo(-18, 20); c.lineTo(-18, -15); c.closePath();
    }, '#F4F1E8');
    ctx.restore();

    ctx.save();
    ctx.translate(expX + 42 + boomT * 16, expY + 38 + boomT * 18);
    ctx.rotate(0.38 + boomT * 0.22);
    drawCutout(ctx, (c) => c.rect(-18, -28, 36, 62), '#EAE5D9');
    ctx.restore();

    // Elon & Engineer standing in heartbreak at bottom left watching the sky!
    drawPuppet(
      ctx,
      {
        x: 205,
        y: 882,
        scale: 1.08,
        beard: 'stubble',
        hairStyle: 'elon_adult',
        hairColor: '#2B221D',
        outfit: 'tshirt',
        topColor: '#2A2F3A',
        pantsColor: '#434A58',
        seed: 8,
      },
      {
        mood: 'shock',
        headTilt: -12,
        lookX: 0.6,
        lookY: -1.2,
        lShoulder: 132,
        lElbow: 32,
        rShoulder: 132,
        rElbow: 32,
      },
      gt
    );

    drawPuppet(
      ctx,
      {
        x: 355,
        y: 884,
        scale: 1.02,
        hairStyle: 'spiky',
        hairColor: '#5B402B',
        outfit: 'blazer',
        topColor: '#6E7A65',
        pantsColor: '#3E3A35',
        glasses: true,
        seed: 81,
      },
      {
        mood: 'sad',
        headTilt: -10,
        lookY: -1.0,
        lShoulder: 20,
        rShoulder: 22,
      },
      gt
    );

    drawPaperTag(ctx, 'FALCON 1 · 2 · 3', 210, 175, {
      variant: 'cream',
      fontSize: 30,
      tilt: -1.8,
      progress: Math.min(1, lt * 4),
      seed: 801,
    });
    if (lt > 1.0) {
      drawPaperTag(ctx, 'TEENO FATE!', 535, 225, {
        variant: 'yellow',
        fontSize: 38,
        tilt: 2.6,
        progress: Math.min(1, (lt - 1.0) * 4.5),
        seed: 802,
      });
    }
  }

  // ============================================================================
  // SCENE 9: 2008 ROCK BOTTOM — MIDNIGHT OFFICE SKYLINE & ONE LAST ROCKET (FLIGHT 4)
  // Direct dramatic homage to jensen-story 33.5s!
  // ============================================================================
  function scene09_crisis2008(ctx, lt, gt) {
    drawRoomStage(ctx, '#1E2238', '#2A2E48', '#3B2F28', '#241C18', 868);

    // Tall panoramic office windows overlooking blurred midnight city + red tower (like jensen-story 33.5s!)
    ctx.save();
    ctx.filter = 'blur(3.2px)';
    ctx.fillStyle = '#14192E';
    ctx.fillRect(45, 110, 630, 560);
    const skyCols = [
      [70, 310, 85, 360],
      [175, 240, 105, 430],
      [305, 340, 95, 330],
      [430, 275, 90, 395],
    ];
    const rng = mulberry32(909);
    for (const [bx, by, bw, bh] of skyCols) {
      ctx.fillStyle = '#222B4C';
      ctx.fillRect(bx, by, bw, bh);
      for (let wy = by + 18; wy < 650; wy += 28) {
        for (let wx = bx + 12; wx < bx + bw - 14; wx += 22) {
          if (rng() > 0.42) {
            ctx.fillStyle = 'rgba(185, 215, 255, 0.52)';
            ctx.fillRect(wx, wy, 10, 13);
          }
        }
      }
    }
    // Red & White Radio/Launch Beacon Tower on right!
    for (let s = 0; s < 5; s++) {
      ctx.fillStyle = s % 2 === 0 ? '#D93B2B' : '#F2ECE1';
      const twTop = 18 + s * 9;
      const twBot = 18 + (s + 1) * 9;
      const ty = 250 + s * 65;
      ctx.beginPath();
      ctx.moveTo(585 - twTop, ty);
      ctx.lineTo(585 + twTop, ty);
      ctx.lineTo(585 + twBot, ty + 65);
      ctx.lineTo(585 - twBot, ty + 65);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Window Mullions
    ctx.strokeStyle = '#181B2B';
    ctx.lineWidth = 10;
    ctx.strokeRect(45, 110, 630, 560);
    ctx.beginPath();
    ctx.moveTo(255, 110); ctx.lineTo(255, 670);
    ctx.moveTo(465, 110); ctx.lineTo(465, 670);
    ctx.stroke();

    // Overhead green-brass banker/office lamp + warm cone
    drawLightCone(ctx, 360, 92, 46, 360, 868, 460, 'rgba(255, 236, 175, 0.22)', 'rgba(255,236,175,0)');
    drawCutout(ctx, (c) => c.ellipse(360, 92, 34, 12, 0, 0, Math.PI * 2), '#6D8C6E');

    // Executive Desk on Right + Red Bankruptcy Chart + White "FLIGHT 4" Model Rocket!
    drawCutout(ctx, (c) => c.rect(355, 695, 285, 173), '#6D4B2F');
    drawCutout(ctx, (c) => c.rect(342, 682, 310, 18), '#8A613E');

    // White Falcon 1 Flight 4 Model standing proudly on the desk!
    drawCutout(ctx, (c) => {
      c.moveTo(545, 525);
      c.quadraticCurveTo(563, 565, 561, 678);
      c.lineTo(529, 678);
      c.quadraticCurveTo(527, 565, 545, 525);
      c.closePath();
    }, '#F5F2EA');
    ctx.fillStyle = '#D42020';
    ctx.font = '14px "Anton", sans-serif';
    ctx.fillText('4', 541, 625);

    // Exhausted but resolute Elon standing at left of desk (matching Jensen at 33.5s!)
    const resolveP = Math.min(1, Math.max(0, (lt - 1.5) / 1.2));
    drawPuppet(
      ctx,
      {
        x: 215,
        y: 876,
        scale: 1.16,
        beard: 'stubble',
        hairStyle: 'elon_adult',
        hairColor: '#2B221D',
        outfit: 'blazer',
        topColor: '#6B8FB8', // wrinkled light-blue dress shirt look!
        pantsColor: '#2F323B',
        seed: 9,
      },
      {
        mood: resolveP > 0.45 ? 'determined' : 'sad',
        torsoTilt: -3 + resolveP * 7,
        headTilt: -5 + resolveP * 8,
        lookX: 1.0,
        lShoulder: 18,
        lElbow: 14,
        rShoulder: 22 + resolveP * 54,
        rElbow: 16 + resolveP * 24,
      },
      gt
    );

    drawPaperTag(ctx, '2008 · KANGAL?', 215, 245, {
      variant: 'yellow',
      fontSize: 36,
      tilt: -2.4,
      progress: Math.min(1, lt * 4.5),
      seed: 901,
    });
    if (lt > 1.5) {
      drawPaperTag(ctx, 'FLIGHT 4', 545, 215, {
        variant: 'cream',
        fontSize: 34,
        tilt: 1.8,
        progress: Math.min(1, (lt - 1.5) * 4.5),
        seed: 902,
      });
    }
  }

  // ============================================================================
  // SCENE 10: FLIGHT 4 SUCCEEDS -> NASA SLIDES $1.6 BILLION CONTRACT ACROSS DESK!
  // Exact visual sister to jensen-story 36.2s ($5 MILLION check handoff)!
  // ============================================================================
  function scene10_nasa(ctx, lt, gt) {
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 50, W * 0.5, H * 0.5, H * 0.72);
    bg.addColorStop(0, '#7E4D29');
    bg.addColorStop(1, '#3F230F');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Official NASA Mission Report Document on Top-Left
    drawCutout(ctx, (c) => c.rect(58, 255, 205, 155), '#EDE8DA');
    ctx.fillStyle = '#1D468A';
    ctx.font = '24px "Anton", sans-serif';
    ctx.fillText('NASA · ORBIT OK', 80, 295);
    ctx.strokeStyle = 'rgba(30,30,30,0.28)';
    ctx.lineWidth = 2;
    for (let ly = 320; ly <= 385; ly += 20) {
      ctx.beginPath(); ctx.moveTo(80, ly); ctx.lineTo(235, ly); ctx.stroke();
    }

    // Coffee Cup on Top-Right
    drawCutout(ctx, (c) => c.ellipse(585, 285, 44, 14, 0, 0, Math.PI * 2), '#F2EDE2');
    drawCutout(ctx, (c) => c.roundRect(556, 248, 54, 36, 10), '#FAF6EE');
    drawCutout(ctx, (c) => c.ellipse(583, 255, 20, 6, 0, 0, Math.PI * 2), '#6B3A1E', { shadow: false });

    // NASA Suit Arm sliding down from Top Center!
    const slideP = Math.min(1, lt / 1.4);
    const easeSlide = 1 - Math.pow(1 - slideP, 3);
    const armY = 140 + easeSlide * 115;

    ctx.save();
    ctx.translate(360, armY);
    drawCutout(ctx, (c) => c.roundRect(-34, -220, 68, 220, 20), '#252B38');
    drawCutout(ctx, (c) => c.roundRect(-28, -8, 56, 22, 6), '#F5F1E6');
    drawCutout(ctx, (c) => c.arc(0, 34, 28, 0, Math.PI * 2), '#F1C9AA');
    ctx.restore();

    // Giant Crisp Check: PAY SPACEX — $1,600,000,000!
    const checkY = 470 + easeSlide * 85;
    ctx.save();
    ctx.translate(360, checkY);
    ctx.rotate(-0.02);
    drawCutout(ctx, (c) => c.rect(-242, -92, 484, 184), '#FBF9F2', {
      shadowBlur: 16,
      shadowOffsetY: 8,
    });
    ctx.fillStyle = '#22262E';
    ctx.font = 'bold 19px "Courier Prime", monospace';
    ctx.fillText('PAY TO: SPACEX (DEC 23, 2008)', -212, -46);
    ctx.fillStyle = '#1B4B9C';
    ctx.font = '44px "Anton", sans-serif';
    ctx.fillText('$1,600,000,000', -45, 34);
    ctx.strokeStyle = '#1B4B9C';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-205, 48); ctx.quadraticCurveTo(-145, 22, -90, 50); ctx.stroke();
    ctx.restore();

    // Elon's Two Blue-Shirt Arms reaching in ABOVE subtitle to receive check (exact match to 36.2s!)
    const reach = Math.min(1, Math.max(0, (lt - 0.25) / 1.2));
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(360 + side * (165 - reach * 38), 915 - reach * 88);
      ctx.rotate(side * -0.64);
      drawCutout(ctx, (c) => c.arc(0, -18, 30, 0, Math.PI * 2), '#F1C9AA');
      ctx.strokeStyle = 'rgba(130, 78, 52, 0.48)';
      ctx.lineWidth = 2;
      for (const fx of [-12, -4, 4, 12]) {
        ctx.beginPath(); ctx.moveTo(fx, -47); ctx.lineTo(fx, -33); ctx.stroke();
      }
      drawCutout(ctx, (c) => c.roundRect(-34, 6, 68, 290, 22), '#6B8FB8');
      ctx.restore();
    }

    if (lt > 0.55) {
      drawPaperTag(ctx, '$1.6 BILLION', 515, 175, {
        variant: 'yellow',
        fontSize: 42,
        tilt: 2.2,
        progress: Math.min(1, (lt - 0.55) * 4.5),
        seed: 1001,
      });
    }
  }

  // ============================================================================
  // SCENE 11: ICONIC BACKLIT SILHOUETTE STAGE — ELON BEFORE COLOSSAL GLOWING STARSHIP!
  // Exact dramatic twin of jensen-story 39.2s (silhouette before glowing green NVIDIA chip)!
  // ============================================================================
  function scene11_silhouette(ctx, lt, gt) {
    // Deep emerald-midnight cosmic theatre stage
    drawRoomStage(ctx, '#0B1F22', '#123338', '#1C1A17', '#0E0D0B', 895);

    // Volumetric cyan-emerald spotlight rays pouring down from top center!
    for (let i = -2; i <= 2; i++) {
      drawLightCone(
        ctx,
        360, -20, 90,
        360 + i * 115, 905, 195,
        'rgba(88, 245, 210, 0.16)',
        'rgba(88, 245, 210, 0.0)'
      );
    }

    // Glowing Halo behind Colossal Starship & Mars Icon
    const pulse = 0.9 + 0.1 * Math.sin(gt * 4);
    const rg = ctx.createRadialGradient(360, 390, 30, 360, 390, 290);
    rg.addColorStop(0, `rgba(120, 255, 225, ${0.55 * pulse})`);
    rg.addColorStop(0.55, `rgba(45, 185, 165, ${0.22 * pulse})`);
    rg.addColorStop(1, 'rgba(20, 90, 85, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 60, W, 720);

    // Giant Iconic Glowing Paper-Cutout Orbital Ring + Starship Monument on Stage Wall!
    drawCutout(ctx, (c) => c.roundRect(175, 205, 370, 370, 28), '#1E4E4A', {
      shadowBlur: 24,
      shadowColor: 'rgba(95, 255, 220, 0.35)',
    });
    // Golden pins around square frame (subtle visual rhyme with tech hardware / launch tower!)
    ctx.strokeStyle = '#9CF7D8';
    ctx.lineWidth = 4;
    for (let p = 0; p < 9; p++) {
      const off = 230 + p * 32.5;
      ctx.beginPath();
      ctx.moveTo(148, off); ctx.lineTo(175, off);
      ctx.moveTo(545, off); ctx.lineTo(572, off);
      ctx.stroke();
    }
    // Glowing inner Starship Rocket Cutout
    drawCutout(
      ctx,
      (c) => {
        c.moveTo(360, 238);
        c.quadraticCurveTo(404, 305, 400, 495);
        c.lineTo(432, 535);
        c.lineTo(396, 525);
        c.lineTo(324, 525);
        c.lineTo(288, 535);
        c.lineTo(320, 495);
        c.quadraticCurveTo(316, 305, 360, 238);
        c.closePath();
      },
      '#A8FFE4',
      { shadowBlur: 22, shadowColor: 'rgba(150, 255, 230, 0.75)' }
    );

    // Bold glowing white headline at top: SPACEX · TESLA
    ctx.save();
    ctx.shadowColor = 'rgba(140, 255, 230, 0.75)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#F5FFF9';
    ctx.font = '68px "Anton", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPACEX · TESLA', 360, 168);
    ctx.restore();

    // Stage floor oval spotlight
    ctx.fillStyle = 'rgba(140, 245, 220, 0.18)';
    ctx.beginPath();
    ctx.ellipse(360, 898, 175, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark Backlit Puppet Silhouette of Elon standing center-stage (with subtle cyan stage rim-light)!
    drawPuppet(
      ctx,
      {
        x: 360,
        y: 904,
        scale: 1.24,
        outfit: 'silhouette',
        silRim: true,
        strings: false,
        seed: 11,
      },
      {
        lShoulder: 18,
        lElbow: 10,
        rShoulder: 22 + Math.sin(lt * 2.5) * 8,
        rElbow: 12,
      },
      gt
    );

    // Softly blurred white audience phone/camera bokeh lights at very bottom (exact match to 39.2s!)
    ctx.save();
    ctx.filter = 'blur(5px)';
    const rng = mulberry32(1111);
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = 'rgba(255, 252, 240, 0.65)';
      ctx.beginPath();
      ctx.arc(40 + i * 50 + (rng() - 0.5) * 18, 1235 + (rng() - 0.5) * 35, 6 + rng() * 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ============================================================================
  // SCENE 12A: VINTAGE CREAM DOUBLE-PANEL WALL STAMPED "1983" IN BOLD RED!
  // Exact twin of jensen-story 40.5s ("1973" + "JENSEN HUANG")!
  // ============================================================================
  function scene12a_yearWall(ctx, lt, gt) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#F5F0E2');
    g.addColorStop(0.5, '#EDE5D2');
    g.addColorStop(1, '#DDD2BC');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Center vertical seam + subtle horizontal cross seam (exact match to 40.5s!)
    ctx.strokeStyle = 'rgba(65, 52, 38, 0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 0); ctx.lineTo(W * 0.5, H);
    ctx.moveTo(135, 710); ctx.lineTo(585, 710);
    ctx.stroke();

    // Giant bold vintage red "1983" in center
    ctx.save();
    ctx.translate(W * 0.5, 555);
    ctx.rotate(-0.025);
    ctx.fillStyle = '#C83228';
    ctx.font = '192px "Anton", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('1983', 0, 0);
    ctx.restore();
  }

  // ============================================================================
  // SCENE 12B: WARM GOLDEN 1983 PRETORIA CHILDHOOD DESK NOSTALGIA
  // Exact warm amber homage to jensen-story 42.2s!
  // ============================================================================
  function scene12b_childhoodWarm(ctx, lt, gt) {
    drawRoomStage(ctx, '#9C6228', '#7D4B1B', '#5E3714', '#40240C', 875);

    // Soft warm sunlit window on upper right
    ctx.save();
    ctx.filter = 'blur(2.5px)';
    drawCutout(ctx, (c) => c.rect(455, 165, 225, 255), '#748E54');
    drawCutout(ctx, (c) => c.rect(472, 182, 191, 221), '#E8C78E', { shadow: false });
    ctx.strokeStyle = '#7A552E'; ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(567, 182); ctx.lineTo(567, 403);
    ctx.moveTo(472, 292); ctx.lineTo(663, 292);
    ctx.stroke();
    ctx.restore();

    // Chalkboard / Sci-Fi Pinboard on Upper Left (like 10-words chalkboard in jensen-story 42.2s!)
    drawCutout(ctx, (c) => c.rect(62, 175, 315, 235), '#8C5B32');
    drawCutout(ctx, (c) => c.rect(76, 189, 287, 207), '#2B2D2A', { shadow: false });
    ctx.fillStyle = '#F2EDE2';
    ctx.font = '22px "Patrick Hand", sans-serif';
    const notes = [
      ['1. ROCKET', '5. ORBIT'],
      ['2. MARS', '6. PHYSICS'],
      ['3. STARS', '7. ENERGY'],
      ['4. BLASTAR', '8. FUTURE'],
    ];
    for (let r = 0; r < notes.length; r++) {
      ctx.fillText(notes[r][0], 94, 232 + r * 40);
      ctx.fillText(notes[r][1], 228, 232 + r * 40);
    }

    // Wooden Study Desk + Glowing Golden Lamp + Tiny Commodore Screen
    drawLightCone(ctx, 515, 635, 30, 480, 875, 280, 'rgba(255, 225, 120, 0.45)', 'rgba(255,225,120,0)');
    drawCutout(ctx, (c) => c.rect(330, 705, 235, 16), '#7D4E24');
    drawCutout(ctx, (c) => c.rect(348, 721, 14, 154), '#5E3918');
    drawCutout(ctx, (c) => c.rect(535, 721, 14, 154), '#5E3918');

    // Tiny vintage monitor on desk
    drawCutout(ctx, (c) => c.roundRect(365, 595, 108, 96, 8), '#E2DAC8');
    drawCutout(ctx, (c) => c.roundRect(376, 605, 86, 68, 4), '#163328', { shadow: false });
    ctx.fillStyle = '#62FF9E';
    ctx.beginPath(); ctx.moveTo(419, 625); ctx.lineTo(409, 652); ctx.lineTo(429, 652); ctx.closePath(); ctx.fill();

    // Glowing candle/oil lamp on right of desk
    drawCutout(ctx, (c) => c.roundRect(502, 665, 26, 40, 6), '#E5B548');
    ctx.fillStyle = '#FFF3B0';
    ctx.beginPath(); ctx.ellipse(515, 648, 9, 16, 0, 0, Math.PI * 2); ctx.fill();

    // Smiling 12-year-old Elon standing warmly beside his childhood desk!
    drawPuppet(
      ctx,
      {
        x: 235,
        y: 882,
        scale: 1.12,
        child: true,
        hairStyle: 'elon_kid',
        hairColor: '#2B221D',
        outfit: 'blazer',
        topColor: '#4F709C',
        pantsColor: '#5B4B3A',
        seed: 12,
      },
      {
        mood: 'smile',
        headTilt: 4,
        lShoulder: 18,
        rShoulder: 46,
        rElbow: 18,
      },
      gt
    );
  }

  // ============================================================================
  // SCENE 13: POETIC FRAME-IN-FRAME FINALE — 1983 DESK WORDS STREAM UP INTO STARSHIP & MARS!
  // Exact poetic finale twin of jensen-story 44.0s-46.5s!
  // ============================================================================
  function scene13_finale(ctx, lt, gt) {
    // Deep starry cosmic indigo background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0D132B');
    bg.addColorStop(0.55, '#1D1D48');
    bg.addColorStop(1, '#2D1E4A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    drawStars(ctx, 20, 20, W - 40, 760, 1313, 55, gt);

    // Softly blurred night city skyline across middle horizon (just like jensen-story 45.5s!)
    ctx.save();
    ctx.filter = 'blur(3.5px)';
    const rng = mulberry32(1300);
    for (let bx = 10; bx < W; bx += 68) {
      const bh = 160 + rng() * 140;
      ctx.fillStyle = '#252A58';
      ctx.fillRect(bx, 745 - bh, 56, bh);
      for (let wy = 745 - bh + 16; wy < 735; wy += 24) {
        ctx.fillStyle = 'rgba(165, 210, 255, 0.42)';
        ctx.fillRect(bx + 12, wy, 10, 12);
        ctx.fillRect(bx + 32, wy, 10, 12);
      }
    }
    ctx.restore();

    // TOP MONUMENT: Glowing Cosmic Halo + Red Planet Mars + Shining Starship at Top Center!
    const halo = ctx.createRadialGradient(360, 175, 20, 360, 175, 230);
    halo.addColorStop(0, 'rgba(130, 255, 230, 0.55)');
    halo.addColorStop(0.55, 'rgba(235, 110, 70, 0.25)');
    halo.addColorStop(1, 'rgba(30, 40, 90, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(60, 0, 600, 420);

    // Glowing Red Planet Mars behind Starship
    drawCutout(ctx, (c) => c.arc(435, 145, 68, 0, Math.PI * 2), '#D9583B', {
      shadowBlur: 24,
      shadowColor: 'rgba(255, 120, 80, 0.55)',
    });

    // Shining Silver-Cyan Starship at Top Center
    drawCutout(
      ctx,
      (c) => {
        c.moveTo(335, 42);
        c.quadraticCurveTo(372, 98, 368, 255);
        c.lineTo(395, 288);
        c.lineTo(364, 278);
        c.lineTo(306, 278);
        c.lineTo(275, 288);
        c.lineTo(302, 255);
        c.quadraticCurveTo(298, 98, 335, 42);
        c.closePath();
      },
      '#BFFFEA',
      { shadowBlur: 22, shadowColor: 'rgba(140, 255, 225, 0.8)' }
    );

    // LOWER MIDDLE: Warm Wooden Picture Frame holding 1983 Young Elon & Desk (y = 555..875)!
    drawCutout(ctx, (c) => c.roundRect(108, 548, 504, 334, 10), '#7A512D', {
      shadowBlur: 20,
      shadowOffsetY: 10,
    });
    // Warm amber childhood room inside frame
    ctx.save();
    ctx.beginPath();
    ctx.rect(126, 566, 468, 298);
    ctx.clip();
    const wg = ctx.createLinearGradient(0, 566, 0, 864);
    wg.addColorStop(0, '#B57632');
    wg.addColorStop(1, '#7D4B1B');
    ctx.fillStyle = wg;
    ctx.fillRect(126, 566, 468, 298);

    // Mini chalkboard inside frame
    drawCutout(ctx, (c) => c.rect(152, 590, 145, 98), '#2B2D2A');
    ctx.fillStyle = '#F2EDE2';
    ctx.font = '13px "Patrick Hand", sans-serif';
    ctx.fillText('1. ROCKET   5. ORBIT', 162, 616);
    ctx.fillText('2. MARS     6. PHYSICS', 162, 638);
    ctx.fillText('3. BLASTAR  7. STARS', 162, 660);

    // Mini desk + glowing lamp + mini CRT
    drawCutout(ctx, (c) => c.rect(310, 765, 165, 10), '#6E421C');
    drawCutout(ctx, (c) => c.roundRect(332, 700, 68, 58, 5), '#E2DAC8');
    drawCutout(ctx, (c) => c.roundRect(340, 707, 52, 40, 3), '#18382C', { shadow: false });
    ctx.fillStyle = '#FFF2A6';
    ctx.beginPath(); ctx.arc(445, 735, 16, 0, Math.PI * 2); ctx.fill();

    // Mini 12yo Elon smiling inside frame!
    drawPuppet(
      ctx,
      {
        x: 245,
        y: 858,
        scale: 0.56,
        child: true,
        hairStyle: 'elon_kid',
        hairColor: '#2B221D',
        outfit: 'blazer',
        topColor: '#4F709C',
        pantsColor: '#5B4B3A',
        strings: false,
        seed: 13,
      },
      {
        mood: 'smile',
        rShoulder: -35,
      },
      gt
    );
    ctx.restore();

    // STREAM OF GLOWING DREAM WORDS RISING FROM THE 1983 PICTURE FRAME UP INTO STARSHIP & MARS!!
    // (Exact breathtaking visual poetry of jensen-story 45.5s-46.5s!)
    const dreamWords = [
      'MARS', 'BLASTAR', 'DREAM', 'ORBIT', '1983', 'ROCKET',
      'COURAGE', 'STARSHIP', 'PHYSICS', 'FUTURE', 'STARS', 'HOPE',
      'TESLA', 'EARTH', 'FIRE', 'BELIEVE', 'LAUNCH', 'VISION',
    ];
    ctx.save();
    ctx.font = 'bold 18px "Patrick Hand", sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < 34; i++) {
      const cycle = ((lt * 0.48 + i * 0.085) % 1);
      // Rise from mini CRT (x=366, y=565) up into Starship (x=345, y=275)
      const wy = 565 - cycle * 305;
      const spread = Math.sin(cycle * Math.PI) * 58;
      const wx = 355 + Math.sin(i * 2.1 + gt * 2.2) * spread;
      const alpha = Math.sin(cycle * Math.PI) * 0.92;
      ctx.shadowColor = 'rgba(130, 255, 225, 0.85)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = `rgba(220, 255, 245, ${alpha})`;
      ctx.fillText(dreamWords[i % dreamWords.length], wx, wy);
    }
    ctx.restore();
  }

  window.ElonScenes = {
    scene01_hook,
    scene02_modern,
    scene03_pretoria,
    scene04_blastar,
    scene05_boiler,
    scene06_zip2,
    scene07_allin,
    scene08_explosions,
    scene09_crisis2008,
    scene10_nasa,
    scene11_silhouette,
    scene12a_yearWall,
    scene12b_childhoodWarm,
    scene13_finale,
  };
})();
