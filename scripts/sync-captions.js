#!/usr/bin/env node
// ============================================================================
// V11 Word-by-Word Karaoke Caption Synchronizer
// Converts SRT, Whisper word-timestamp JSON, or plain script + duration into
// exact V11 drawTornCaption() karaoke cues so EVERY spoken word highlights RED
// in real-time sync with your voiceover!
//
// Usage:
//   node scripts/sync-captions.js --srt=voice.srt --out=captions.json
//   node scripts/sync-captions.js --whisper=whisper.json --max-words=3 --out=captions.json
//   node scripts/sync-captions.js --text="CLASH OF CLANS KA ASLI HERO" --dur=4.2
// ============================================================================
const fs = require('fs');

function parseArgs() {
  const args = {};
  for (const a of process.argv.slice(2)) {
    const m = a.match(/^--([^=]+)=(.*)$/);
    if (m) args[m[1]] = m[2];
  }
  return args;
}

function parseSrtTime(ts) {
  const m = ts.trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/);
  if (!m) return 0;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
}

function distributeWords(text, start, end) {
  const raw = String(text).trim().split(/\s+/).filter(Boolean);
  if (!raw.length) return [];
  const weights = raw.map((w) => Math.max(2.1, w.replace(/[^A-Za-z0-9]/g, '').length) + 1.6);
  const sum = weights.reduce((a, b) => a + b, 0);
  const dur = Math.max(0.15, end - start);
  let cur = start;
  return raw.map((w, i) => {
    const span = (weights[i] / sum) * dur;
    const item = { w: w.toUpperCase(), s: Number(cur.toFixed(3)), e: Number((cur + span).toFixed(3)) };
    cur += span;
    return item;
  });
}

function chunkWordList(words, maxWords = 3) {
  const cues = [];
  for (let i = 0; i < words.length; i += maxWords) {
    const slice = words.slice(i, i + maxWords);
    cues.push({
      text: slice.map((x) => x.w).join(' '),
      start: slice[0].s,
      end: slice[slice.length - 1].e,
      words: slice,
    });
  }
  return cues;
}

function fromSrt(content, maxWords = 3) {
  const blocks = content.replace(/\r/g, '').split(/\n\n+/);
  const cues = [];
  for (const b of blocks) {
    const lines = b.trim().split('\n');
    const timeLine = lines.find((l) => l.includes('-->'));
    if (!timeLine) continue;
    const [sStr, eStr] = timeLine.split('-->');
    const start = parseSrtTime(sStr);
    const end = parseSrtTime(eStr);
    const idx = lines.indexOf(timeLine);
    const text = lines.slice(idx + 1).join(' ').replace(/<[^>]+>/g, '').trim();
    const words = distributeWords(text, start, end);
    cues.push(...chunkWordList(words, maxWords));
  }
  return cues;
}

function fromWhisperJson(data, maxWords = 3) {
  const flat = [];
  const segments = Array.isArray(data.segments) ? data.segments : (Array.isArray(data) ? data : []);
  for (const seg of segments) {
    if (Array.isArray(seg.words) && seg.words.length) {
      for (const wd of seg.words) {
        const w = String(wd.word || wd.w || '').trim();
        if (w) flat.push({ w: w.toUpperCase(), s: Number(wd.start ?? wd.s ?? 0), e: Number(wd.end ?? wd.e ?? 0) });
      }
    } else if (seg.text) {
      flat.push(...distributeWords(seg.text, Number(seg.start ?? 0), Number(seg.end ?? 1)));
    }
  }
  return chunkWordList(flat, maxWords);
}

if (require.main === module) {
  const args = parseArgs();
  const maxWords = Number(args['max-words'] || 3);
  let cues = [];
  if (args.srt) {
    cues = fromSrt(fs.readFileSync(args.srt, 'utf8'), maxWords);
  } else if (args.whisper) {
    cues = fromWhisperJson(JSON.parse(fs.readFileSync(args.whisper, 'utf8')), maxWords);
  } else if (args.text) {
    const dur = Number(args.dur || 3.0);
    cues = chunkWordList(distributeWords(args.text, 0, dur), maxWords);
  } else {
    console.log('Usage: node scripts/sync-captions.js --srt=file.srt | --whisper=file.json | --text="..." --dur=3.0 [--out=captions.json]');
    process.exit(0);
  }
  const out = JSON.stringify(cues, null, 2);
  if (args.out) {
    fs.writeFileSync(args.out, out);
    console.log(`Wrote ${cues.length} word-synced karaoke cues to ${args.out}`);
  } else {
    console.log(out);
  }
}

module.exports = { distributeWords, chunkWordList, fromSrt, fromWhisperJson };
