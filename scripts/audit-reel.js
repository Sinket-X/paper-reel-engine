#!/usr/bin/env node
// ============================================================================
// Paper-Reel Engine V14 — Combined Hybrid Master Craft Auditor & 10/10 Lock
//
// Usage:
//   node scripts/audit-reel.js <demo-dir>
//   node scripts/audit-reel.js <demo-dir> --init-scorecard [preview-dir]
//   node scripts/audit-reel.js <demo-dir> --verify-lock
//
// Enforces V14 Combined Hybrid Master (9.9/10 R&D winners: 2.5D Live2D
// parallax, tapered 8fps boil ink, Klaus volumetric rim/key lighting,
// seamless 2-bone IK limbs, Pixar-2D tearful/joyful eyes) AND blocks final
// MP4 export until EVERY preview frame earns a verified 10/10.
// ============================================================================
const fs = require('fs');
const path = require('path');

const RUBRIC_CRITERIA = [
  {
    key: 'anatomyCraft',
    label: 'V14 Hybrid Anatomy & Seamless 2-Bone IK',
    rule: 'Organic bezier silhouettes, seamless 2-bone IK limbs (zero knee/elbow seams), rounded hands with thumbs, tousled hair tufts; ZERO boxy rectangles.',
  },
  {
    key: 'soulfulEyesEmotion',
    label: 'Pixar-2D Soulful Eyes, Tears & Expression Acting',
    rule: 'Sclera shadow, amber iris bounce, twin catchlights, curved brows, tears on sad/worried, joyful D-grin on joy; NEVER dead black dots.',
  },
  {
    key: 'livingMotion',
    label: '2.5D Parallax, 8fps Boil & Secondary Lag Motion',
    rule: 'Visible 2.5D head parallax, IK stride/pose bend, secondary-lagging ears/tail/scarf/bell, tapered 8fps boil ink, or camera pan/zoom.',
  },
  {
    key: 'worldDepth',
    label: 'World Depth & Klaus Volumetric Scene Lighting',
    rule: 'Multi-plane backdrop + grounded shadows + Klaus moonlight/sunset/day rim & key lighting matching the exact scene mood.',
  },
  {
    key: 'heroProps',
    label: 'Hero Props & Visual Storytelling',
    rule: 'Plot-driving objects clearly staged at readable scale with rich craft (bells, ropes, lanterns, sparks, dust, fireflies).',
  },
  {
    key: 'textureColor',
    label: 'Gouache Brush Grain, Wet Edge Pooling & 300gsm Tooth',
    rule: 'Klaus gouache brush texture, wet watercolor pigment edge pooling, woven textiles, and 300gsm paper tooth; NOT flat plastic hex fills.',
  },
  {
    key: 'composition',
    label: '9:16 Composition & Safe Framing',
    rule: 'Clean vertical balance, hero well-framed above caption strip, nothing awkwardly cropped or colliding.',
  },
  {
    key: 'bannerWatermark',
    label: 'Header Banner, PART Seal & Watermark',
    rule: 'Hook/cliffhanger banner and PART seal have ZERO text overlap; watermark sits cleanly above caption strip.',
  },
  {
    key: 'karaokeCaption',
    label: 'Word-by-Word Active RED Karaoke Caption',
    rule: 'Torn-white strip with ONLY the currently spoken word glowing vivid RED; crisp contrast, 2-4 punchy words.',
  },
  {
    key: 'zeroMicroDefects',
    label: 'Zero Micro-Defects (Nitpick Pass)',
    rule: 'Zero joint seams, detached limbs/mustaches, flipped eyebrows, double-alpha cloud bands, or stray pixels.',
  },
];

function stripCommentsAndBlankLines(src) {
  const noBlock = src.replace(/\/\*[\s\S]*?\*\//g, '');
  return noBlock
    .split('\n')
    .map((l) => l.replace(/\/\/.*$/, '').trim())
    .filter((l) => l.length > 0);
}

function auditCode(demoDir) {
  const scenesPath = path.join(demoDir, 'scenes.js');
  const timelinePath = path.join(demoDir, 'timeline.js');
  const errors = [];
  const warnings = [];
  const stats = {};

  if (!fs.existsSync(scenesPath)) {
    errors.push(`Missing scenes.js at ${scenesPath}`);
    return { ok: false, errors, warnings, stats };
  }
  if (!fs.existsSync(timelinePath)) {
    errors.push(`Missing timeline.js at ${timelinePath}`);
    return { ok: false, errors, warnings, stats };
  }

  const scenesSrc = fs.readFileSync(scenesPath, 'utf8');
  const timelineSrc = fs.readFileSync(timelinePath, 'utf8');
  const scenesCodeLines = stripCommentsAndBlankLines(scenesSrc).length;
  const timelineCodeLines = stripCommentsAndBlankLines(timelineSrc).length;
  const totalCodeLines = scenesCodeLines + timelineCodeLines;

  stats.scenesCodeLines = scenesCodeLines;
  stats.timelineCodeLines = timelineCodeLines;
  stats.totalCodeLines = totalCodeLines;

  // Anti-laziness depth check
  if (scenesCodeLines < 180) {
    errors.push(
      `LAZY CODE DETECTED: scenes.js has only ${scenesCodeLines} non-comment lines (minimum 180 for demos, target 600-1500+ lines for rich custom reels!). Write deep custom characters, worlds, and motion.`,
    );
  } else if (scenesCodeLines < 450) {
    warnings.push(
      `scenes.js has ${scenesCodeLines} lines. For original bespoke stories, aim for 600-1500+ lines of custom V14 Hybrid characters, multi-layered environments, and nuanced acting.`,
    );
  }

  // V14 Combined Hybrid Master Character Engine check (9+ rated R&D winners!)
  const hybridCalls = (
    scenesSrc.match(
      /\b(hybridQuadruped|hybridHuman|klausPaintForm|drawTaperedContour|drawSeamlessIKLimb|hybridStudioEye|solve2BoneIK|project25DParallax)\s*\(/g,
    ) || []
  ).length;
  const lightingProps = (scenesSrc.match(/\blighting\s*:\s*['"](night|sunset|day|campfire|golden|morning)['"]/g) || []).length;
  stats.hybridCalls = hybridCalls;
  stats.lightingProps = lightingProps;

  if (hybridCalls < 4) {
    errors.push(
      `LEGACY CHARACTER ENGINE DETECTED: Only ${hybridCalls} V14 Hybrid calls found in scenes.js (need >= 4). Upgrade to CE.hybridQuadruped / CE.hybridHuman / CE.klausPaintForm / CE.drawTaperedContour / CE.drawSeamlessIKLimb so characters get 2.5D parallax, tapered 8fps boil ink, 2-bone IK, and Klaus volumetric rim lighting!`,
    );
  }
  if (lightingProps < 2) {
    warnings.push(
      `Few explicit scene lighting moods (${lightingProps}). Pass lighting: 'night' | 'sunset' | 'day' | 'campfire' to V14 Hybrid characters so Klaus rim light matches each scene!`,
    );
  }

  // Organic craft vs raw boxy primitives
  const rawRects = (scenesSrc.match(/\b(fillRect|strokeRect)\s*\(/g) || []).length;
  const organicCalls = (
    scenesSrc.match(
      /\b(hybridQuadruped|hybridHuman|klausPaintForm|drawTaperedContour|drawSeamlessIKLimb|hybridStudioEye|storyQuadruped|storyHuman|storyPaintFill|storySoulEye|storyMacroProp|storyVillageBackdrop|storyForestBackdrop|craftPaperPiece|craftJointedLimb|craftHand|craftFace|craftParticles|livingRig|softCutout|drawStoryChar|bezierCurveTo|quadraticCurveTo)\s*\(/g,
    ) || []
  ).length;
  stats.rawRects = rawRects;
  stats.organicCalls = organicCalls;

  if (organicCalls < 8) {
    errors.push(
      `LOW ORGANIC CRAFT: Only ${organicCalls} organic/character engine calls found in scenes.js (need >= 8). Never build living characters out of bare circles/rectangles.`,
    );
  }
  if (rawRects > 12 && rawRects > organicCalls * 0.6) {
    warnings.push(
      `High raw fillRect/strokeRect count (${rawRects} vs ${organicCalls} organic calls). Ensure zero living anatomy uses boxy rectangles.`,
    );
  }

  // Check active-word RED karaoke compliance (ban static red lock!)
  const staticAsteriskCaps = (timelineSrc.match(/captions\s*:\s*\[[^\]]*\*[^\]]*\]/g) || []).length;
  const staticModeFlag = /mode\s*:\s*['"]static['"]/.test(timelineSrc);
  stats.staticAsteriskCaps = staticAsteriskCaps;
  if (staticAsteriskCaps > 0 || staticModeFlag) {
    errors.push(
      `STATIC RED CAPTION DETECTED: Remove *word* static markers / mode:'static' in timeline.js so word-by-word active RED karaoke highlights each spoken word dynamically!`,
    );
  }

  // Required cinematic finish, watermark & captions
  if (!/applyStorybookFinish\s*\(/.test(timelineSrc)) {
    errors.push('Missing CE.applyStorybookFinish() in timeline.js (300gsm paper tooth & lighting mood required).');
  }
  if (!/drawWatermark\s*\(/.test(timelineSrc)) {
    errors.push('Missing CE.drawWatermark() in timeline.js (default @Sinket-X watermark required).');
  }
  if (!/drawTornCaption\s*\(/.test(timelineSrc)) {
    errors.push('Missing CE.drawTornCaption() in timeline.js (word-by-word active RED karaoke required).');
  }

  // Scene count & transitions variety
  const shotIds = (timelineSrc.match(/id\s*:\s*['"][a-zA-Z0-9_]+['"]/g) || []).length;
  const transTypes = new Set(
    (timelineSrc.match(/type\s*:\s*['"]([a-zA-Z0-9_]+)['"]/g) || []).map((m) =>
      m.replace(/.*['"]([a-zA-Z0-9_]+)['"].*/, '$1'),
    ),
  );
  stats.shotCount = shotIds;
  stats.transitionTypes = Array.from(transTypes);
  if (shotIds < 6) {
    errors.push(`Too few scenes (${shotIds}). Build a complete 6-10 shot emotional arc.`);
  }
  if (transTypes.size < 2) {
    warnings.push(`Only ${transTypes.size} transition type(s) used. Mix torn wipes, center rip-open, and dissolve.`);
  }

  return { ok: errors.length === 0, errors, warnings, stats };
}

function initScorecard(demoDir, previewDir) {
  const dirToScan = previewDir || path.join(demoDir, 'preview');
  if (!fs.existsSync(dirToScan)) {
    throw new Error(`Preview directory not found: ${dirToScan}. Run "node render.js --preview" first!`);
  }
  const files = fs
    .readdirSync(dirToScan)
    .filter((f) => /^frame_\d+\.(jpg|jpeg|png)$/i.test(f))
    .sort();
  if (files.length === 0) {
    throw new Error(`No frame_XX.jpg/png files found in ${dirToScan}.`);
  }

  const frames = files.map((file) => {
    const full = path.join(dirToScan, file);
    const sizeKB = Number((fs.statSync(full).size / 1024).toFixed(1));
    const scores = {};
    for (const c of RUBRIC_CRITERIA) scores[c.key] = null;
    return {
      frame: file,
      filePath: full,
      sizeKB,
      checked: false,
      round: 0,
      scores,
      total: 0,
      observation: '',
      defectsFound: [],
      fixesApplied: [],
    };
  });

  const scorecard = {
    version: 'V14-Hybrid-10x10-Perfection-Gate',
    demoDir: path.resolve(demoDir),
    previewDir: path.resolve(dirToScan),
    updatedAt: new Date().toISOString(),
    targetScorePerFrame: 10,
    criteria: RUBRIC_CRITERIA,
    frames,
  };
  const outPath = path.join(demoDir, 'scorecard.json');
  fs.writeFileSync(outPath, JSON.stringify(scorecard, null, 2));
  return { outPath, count: frames.length, scorecard };
}

function verifyScorecardLock(demoDir) {
  const codeAudit = auditCode(demoDir);
  const lockErrors = [...codeAudit.errors];
  const scPath = path.join(demoDir, 'scorecard.json');

  if (!fs.existsSync(scPath)) {
    lockErrors.push(
      `Missing ${scPath}. Run "node scripts/audit-reel.js ${demoDir} --init-scorecard <preview-dir>", inspect EVERY frame visually, and score every frame honestly until all reach 10/10.`,
    );
    return { unlocked: false, codeAudit, lockErrors, summary: null };
  }

  const sc = JSON.parse(fs.readFileSync(scPath, 'utf8'));
  const frames = Array.isArray(sc.frames) ? sc.frames : [];
  if (frames.length < 8) {
    lockErrors.push(`Scorecard has only ${frames.length} frames (need >= 8 inspected frames; standard preview has 16).`);
  }

  let perfectFrames = 0;
  const failingFrames = [];

  for (const fr of frames) {
    const issues = [];
    if (fr.sizeKB !== undefined && fr.sizeKB < 25) {
      issues.push(`suspiciously tiny/blank frame (${fr.sizeKB} KB)`);
    }
    if (!fr.checked) issues.push('not yet visually inspected (checked !== true)');
    if (!fr.round || fr.round < 1) issues.push('round must be >= 1');
    if (!fr.observation || String(fr.observation).trim().length < 20) {
      issues.push('missing concrete visual observation (>= 20 chars describing what is rendered)');
    }
    if (Array.isArray(fr.defectsFound) && fr.defectsFound.length > 0) {
      issues.push(`unresolved defectsFound still listed (${fr.defectsFound.length}) — fix code, re-render & re-verify!`);
    }

    let computedTotal = 0;
    const missingCriteria = [];
    const lowCriteria = [];
    for (const c of RUBRIC_CRITERIA) {
      const val = fr.scores ? fr.scores[c.key] : null;
      if (val !== 0 && val !== 1) {
        missingCriteria.push(c.key);
      } else {
        computedTotal += val;
        if (val < 1) lowCriteria.push(c.key);
      }
    }
    if (missingCriteria.length > 0) {
      issues.push(`unscored criteria: ${missingCriteria.join(', ')}`);
    }
    if (lowCriteria.length > 0) {
      issues.push(`below 10/10 (${computedTotal}/10) — failed: ${lowCriteria.join(', ')}`);
    }

    if (issues.length === 0 && computedTotal === 10) {
      perfectFrames++;
    } else {
      failingFrames.push({ frame: fr.frame, total: computedTotal, issues });
    }
  }

  if (failingFrames.length > 0) {
    for (const ff of failingFrames) {
      lockErrors.push(`${ff.frame} (${ff.total}/10): ${ff.issues.join(' | ')}`);
    }
  }

  const summary = {
    totalFrames: frames.length,
    perfectFrames,
    failingCount: failingFrames.length,
    averageScore:
      frames.length > 0
        ? Number(
            (
              frames.reduce((acc, fr) => {
                let s = 0;
                for (const c of RUBRIC_CRITERIA) if (fr.scores && fr.scores[c.key] === 1) s += 1;
                return acc + s;
              }, 0) / frames.length
            ).toFixed(2),
          )
        : 0,
  };

  return {
    unlocked: lockErrors.length === 0 && perfectFrames === frames.length && frames.length >= 8,
    codeAudit,
    lockErrors,
    summary,
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const demoDir = args.find((a) => !a.startsWith('--'));
  if (!demoDir) {
    console.error('Usage: node scripts/audit-reel.js <demo-dir> [--init-scorecard [preview-dir]] [--verify-lock]');
    process.exit(1);
  }
  const initIdx = args.indexOf('--init-scorecard');
  const verifyLock = args.includes('--verify-lock');

  if (initIdx >= 0) {
    const maybePrev = args[initIdx + 1] && !args[initIdx + 1].startsWith('--') ? args[initIdx + 1] : null;
    const res = initScorecard(demoDir, maybePrev);
    console.log(`Initialized V14 10/10 frame scorecard (${res.count} frames) -> ${res.outPath}`);
    console.log('Now inspect EVERY frame visually, fix any defect (<10/10), re-render, and run --verify-lock.');
    process.exit(0);
  }

  if (verifyLock) {
    const res = verifyScorecardLock(demoDir);
    console.log('=== PAPER-REEL V14 HYBRID 10/10 PERFECTION LOCK ===');
    console.log('Code Stats:', JSON.stringify(res.codeAudit.stats));
    if (res.summary) {
      console.log(
        `Frames Perfect: ${res.summary.perfectFrames}/${res.summary.totalFrames} (Avg: ${res.summary.averageScore}/10)`,
      );
    }
    if (res.codeAudit.warnings.length > 0) {
      console.log('\nWarnings:');
      for (const w of res.codeAudit.warnings) console.log(`  [WARN] ${w}`);
    }
    if (!res.unlocked) {
      console.error('\nBLOCKED — DO NOT RENDER FINAL MP4 YET! Fix every item below until ALL frames are 10/10:');
      for (const e of res.lockErrors) console.error(`  [FAIL] ${e}`);
      process.exit(1);
    }
    console.log('\nUNLOCKED — V14 Hybrid craft & ALL frames verified 10/10! Ready for full 30fps MP4 render.');
    process.exit(0);
  }

  const res = auditCode(demoDir);
  console.log('=== PAPER-REEL V14 COMBINED HYBRID CODE AUDIT ===');
  console.log('Stats:', JSON.stringify(res.stats, null, 2));
  for (const w of res.warnings) console.log(`[WARN] ${w}`);
  for (const e of res.errors) console.error(`[FAIL] ${e}`);
  if (!res.ok) {
    console.error('\nCODE AUDIT FAILED — Fix V14 Hybrid craft errors before previewing.');
    process.exit(1);
  }
  console.log('\nCODE AUDIT PASSED (V14 Hybrid Master)!');
}

module.exports = { RUBRIC_CRITERIA, auditCode, initScorecard, verifyScorecardLock };
