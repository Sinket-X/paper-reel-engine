const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { RUBRIC_CRITERIA, auditCode, initScorecard, verifyScorecardLock } = require('./audit-reel');

test('auditCode rejects lazy short scenes.js and static asterisk captions', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pre-lazy-'));
  fs.writeFileSync(path.join(tmp, 'scenes.js'), 'function s1(ctx){ ctx.fillRect(0,0,10,10); }\n');
  fs.writeFileSync(
    path.join(tmp, 'timeline.js'),
    "const SHOTS = [{ id: 's1', captions: ['HELLO *WORLD*'] }];\n",
  );
  const res = auditCode(tmp);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.includes('LAZY CODE DETECTED')));
  assert.ok(res.errors.some((e) => e.includes('STATIC RED CAPTION')));
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('verifyScorecardLock blocks if ANY frame is 9/10 and unlocks ONLY when all frames are 10/10', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pre-lock-'));
  const prevDir = path.join(tmp, 'preview');
  fs.mkdirSync(prevDir);

  // Copy real passing story-demo scenes & timeline
  const storyDir = path.resolve(__dirname, '../story-demo');
  fs.copyFileSync(path.join(storyDir, 'scenes.js'), path.join(tmp, 'scenes.js'));
  fs.copyFileSync(path.join(storyDir, 'timeline.js'), path.join(tmp, 'timeline.js'));

  // Create 8 realistic-size dummy frame files (> 40KB)
  const payload = Buffer.alloc(48 * 1024, 0xaa);
  for (let i = 0; i < 8; i++) {
    fs.writeFileSync(path.join(prevDir, `frame_${String(i).padStart(2, '0')}.jpg`), payload);
  }

  const init = initScorecard(tmp, prevDir);
  assert.equal(init.count, 8);

  // Initially blocked (unchecked)
  let check = verifyScorecardLock(tmp);
  assert.equal(check.unlocked, false);

  // Mark 7 frames 10/10 and 1 frame 9/10 -> MUST STILL BLOCK!
  const scPath = path.join(tmp, 'scorecard.json');
  const sc = JSON.parse(fs.readFileSync(scPath, 'utf8'));
  for (let i = 0; i < sc.frames.length; i++) {
    const fr = sc.frames[i];
    fr.checked = true;
    fr.round = 2;
    fr.observation = `Verified frame ${i} anatomy, soulful eyes, active red karaoke word, and lighting cleanly.`;
    for (const c of RUBRIC_CRITERIA) fr.scores[c.key] = 1;
    if (i === 5) fr.scores.zeroMicroDefects = 0;
  }
  fs.writeFileSync(scPath, JSON.stringify(sc, null, 2));
  check = verifyScorecardLock(tmp);
  assert.equal(check.unlocked, false);
  assert.equal(check.summary.perfectFrames, 7);
  assert.ok(check.lockErrors.some((e) => e.includes('frame_05.jpg (9/10)')));

  // Fix frame 5 to true 10/10 -> NOW UNLOCKS!
  sc.frames[5].scores.zeroMicroDefects = 1;
  sc.frames[5].fixesApplied.push('Blended near-leg shoulder joint seam cleanly');
  fs.writeFileSync(scPath, JSON.stringify(sc, null, 2));
  check = verifyScorecardLock(tmp);
  assert.equal(check.unlocked, true);
  assert.equal(check.summary.perfectFrames, 8);
  assert.equal(check.summary.averageScore, 10);

  fs.rmSync(tmp, { recursive: true, force: true });
});
