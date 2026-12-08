// Local Chromium Canvas -> FFmpeg Video Renderer (V9 — Preview, Chars, Showcase & Full MP4)
// Supports user-configurable watermark:
//   node render.js --watermark="@YourHandle"
//   WATERMARK="@YourHandle" node render.js
//   Default watermark: @Sinket-X   (pass --watermark=none to hide)
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn, execFileSync } = require('child_process');

const showcaseArg = process.argv.find((a) => a.startsWith('--showcase'));
const showcaseName = showcaseArg ? showcaseArg.split('=')[1] || 'tornSplit' : null;
const wmArg = process.argv.find((a) => a.startsWith('--watermark=') || a.startsWith('--wm='));
const audioArg = process.argv.find((a) => a.startsWith('--audio='));
const audioFile = audioArg ? audioArg.slice(audioArg.indexOf('=') + 1) : (process.env.AUDIO_FILE || '');
const watermark = wmArg
  ? wmArg.slice(wmArg.indexOf('=') + 1)
  : (process.env.WATERMARK !== undefined ? process.env.WATERMARK : '@Sinket-X');

const mode = process.argv.includes('--preview')
  ? 'preview'
  : process.argv.includes('--chars')
  ? 'chars'
  : showcaseName
  ? 'showcase'
  : 'full';

const ROOT = __dirname;
const PREVIEW_DIR = process.env.PREVIEW_DIR || path.join(os.homedir(), '.cache', 'reel_preview');
const OUT_MP4 =
  process.env.OUT_MP4 ||
  path.join(os.homedir(), showcaseName ? `trans_${showcaseName}.mp4` : 'living_emotion_v10_demo.mp4');

if (mode === 'preview' || mode === 'chars') {
  fs.mkdirSync(PREVIEW_DIR, { recursive: true });
}

function resolveChromeBin() {
  if (process.env.CHROME_BIN && fs.existsSync(process.env.CHROME_BIN)) return process.env.CHROME_BIN;
  const candidates = [
    '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  for (const bin of ['chromium', 'chromium-browser', 'google-chrome']) {
    try {
      const found = execFileSync('which', [bin], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
      if (found) return found;
    } catch (_) {}
  }
  return 'chromium';
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.ttf': 'font/ttf',
  '.css': 'text/css; charset=utf-8',
};

let ffmpegProc = null;
let frameCount = 0;
const startTime = Date.now();

if (mode === 'full' || mode === 'showcase') {
  ffmpegProc = spawn(
    'ffmpeg',
    [
      '-y',
      '-f', 'image2pipe',
      '-vcodec', 'mjpeg',
      '-framerate', '30',
      '-i', '-',
      ...(audioFile && fs.existsSync(audioFile) ? ['-i', audioFile, '-c:a', 'aac', '-b:a', '128k', '-shortest'] : ['-an']),
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '18',
      '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p',
      '-color_range', 'tv',
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      OUT_MP4,
    ],
    { stdio: ['pipe', 'ignore', 'pipe'] }
  );
  ffmpegProc.stderr.on('data', (d) => {
    if (String(d).toLowerCase().includes('error')) {
      process.stderr.write(d);
    }
  });
}

let chromeProc = null;
function shutdown(code = 0) {
  if (chromeProc) {
    try { chromeProc.kill('SIGKILL'); } catch (_) {}
  }
  process.exit(code);
}

const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');

  if (req.method === 'POST' && u.pathname === '/preview-frame') {
    const idx = String(u.searchParams.get('idx')).padStart(2, '0');
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const buf = Buffer.concat(chunks);
      fs.writeFileSync(path.join(PREVIEW_DIR, `frame_${idx}.jpg`), buf);
      console.log(`Saved preview frame_${idx}.jpg (${(buf.length / 1024).toFixed(1)} KB)`);
      res.writeHead(200);
      res.end('ok');
    });
    return;
  }

  if (req.method === 'POST' && u.pathname === '/frame') {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const buf = Buffer.concat(chunks);
      frameCount++;
      if (frameCount % 150 === 0 || frameCount === 1) {
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        console.log(`Rendered ${frameCount} frames (${elapsed}s elapsed)`);
      }
      const ok = ffmpegProc.stdin.write(buf);
      if (ok) {
        res.writeHead(200);
        res.end('ok');
      } else {
        ffmpegProc.stdin.once('drain', () => {
          res.writeHead(200);
          res.end('ok');
        });
      }
    });
    return;
  }

  if (req.method === 'POST' && u.pathname === '/done') {
    res.writeHead(200);
    res.end('bye');
    if ((mode === 'full' || mode === 'showcase') && ffmpegProc) {
      ffmpegProc.stdin.end();
      ffmpegProc.on('close', (code) => {
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        console.log(`FFmpeg finished (code=${code}) in ${elapsed}s -> ${OUT_MP4}`);
        server.close();
        shutdown(code || 0);
      });
    } else {
      console.log('Preview job complete!');
      server.close();
      shutdown(0);
    }
    return;
  }

  if (req.method === 'POST' && u.pathname === '/error') {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      console.error('BROWSER RENDER ERROR:', Buffer.concat(chunks).toString());
      res.writeHead(500);
      res.end('err');
      shutdown(1);
    });
    return;
  }

  // Serve static files from ROOT (and allow ../fonts or ../crayon/crayon-engine.js cleanly)
  const reqPath = u.pathname === '/' ? '/index.html' : u.pathname;
  let filePath = path.resolve(ROOT, '.' + reqPath);
  if (!fs.existsSync(filePath)) {
    const altPath = path.resolve(ROOT, '..', '.' + reqPath);
    if (fs.existsSync(altPath)) filePath = altPath;
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(0, '127.0.0.1', () => {
  const port = server.address().port;
  const trParam = showcaseName ? `&tr=${encodeURIComponent(showcaseName)}` : '';
  const wmParam = `&wm=${encodeURIComponent(watermark)}`;
  const targetUrl = `http://127.0.0.1:${port}/index.html?mode=${mode}${trParam}${wmParam}`;
  const chromeBin = resolveChromeBin();
  console.log(`Render server listening on port ${port} (${mode} mode, watermark="${watermark || '(hidden)'}")`);
  chromeProc = spawn(
    chromeBin,
    [
      '--headless',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--window-size=720,1280',
      targetUrl,
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  );
});
