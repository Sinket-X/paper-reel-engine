// Local Chromium Canvas -> FFmpeg Video Renderer (Preview & Full 1,500-Frame MP4)
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const showcaseArg = process.argv.find((a) => a.startsWith('--showcase'));
const showcaseName = showcaseArg ? showcaseArg.split('=')[1] || 'accordion' : null;
const mode = process.argv.includes('--preview')
  ? 'preview'
  : process.argv.includes('--chars')
  ? 'chars'
  : showcaseName
  ? 'showcase'
  : 'full';
const ROOT = __dirname;
const PREVIEW_DIR = process.env.PREVIEW_DIR || path.join(os.homedir(), '.cache', 'elon_preview');
const OUT_MP4 =
  process.env.OUT_MP4 ||
  path.join(os.homedir(), showcaseName ? `trans_${showcaseName}.mp4` : 'elon_musk_story.mp4');

if (mode === 'preview' || mode === 'chars') {
  fs.mkdirSync(PREVIEW_DIR, { recursive: true });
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
      '-an', // Strictly video-only (no vocal / no voice as requested!)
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
    // Keep last errors visible if any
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

  // Serve static files from ROOT
  let filePath = path.join(ROOT, u.pathname === '/' ? 'index.html' : u.pathname);
  if (!fs.existsSync(filePath)) {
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
  const targetUrl = `http://127.0.0.1:${port}/index.html?mode=${mode}${trParam}`;
  console.log(`Render server listening on port ${port} (${mode} mode${showcaseName ? ' ' + showcaseName : ''})`);

  chromeProc = spawn(
    process.env.CHROME_BIN || 'chromium',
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

  chromeProc.stderr.on('data', (d) => {
    const msg = String(d);
    if (msg.includes('ERROR:') && !msg.includes('dbus') && !msg.includes('vulkan')) {
      // ignore benign headless warnings unless fatal
    }
  });
});
