// Headless frame-capture renderer.
//   node scripts/render.js            -> full 90s capture into render/frames/
//   node scripts/render.js --test N   -> capture N frames (t=0..N/30s) to render/frames/test/
// Uses the installed Google Chrome via puppeteer-core. Deterministic:
// window.renderFrame(t) runs App.setTime(t) + renderer.render().
import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ROOT = path.resolve(path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const PORT = 4173;
const BASE = `http://127.0.0.1:${PORT}`;
const W = 1920, H = 1080, FPS = 30, DUR = 90;

function startServer() {
  return new Promise((resolve, reject) => {
    const srv = spawn('node', ['scripts/serve.js'], { cwd: ROOT });
    srv.stderr.on('data', d => process.stderr.write(d));
    (async () => {
      for (let i = 0; i < 40; i++) {
        try { const r = await fetch(`${BASE}/index.html`); if (r.ok) return resolve(srv); } catch {}
        await new Promise(r => setTimeout(r, 250));
      }
      reject(new Error('server start timeout'));
    })();
  });
}

async function main() {
  const testMode = process.argv.includes('--test');
  const server = await startServer();
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: [
      '--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage',
      '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
      '--disable-features=MediaRouter', '--autoplay-policy=no-user-gesture-required'
    ],
    defaultViewport: { width: W, height: H }
  });
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H });
  await page.goto(`${BASE}/index.html`, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.waitForFunction('window.APP_READY === true', { timeout: 120000, polling: 100 });
  // check WebGL renderer info
  const glInfo = await page.evaluate(() => {
    const gl = document.getElementById('mainCanvas').getContext('webgl2') ||
              document.getElementById('mainCanvas').getContext('webgl');
    if (!gl) return 'NO GL';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  });
  console.log('WebGL renderer:', glInfo);

  const outDir = testMode ? 'render/frames/test' : 'render/frames';
  fs.mkdirSync(path.join(ROOT, outDir), { recursive: true });

  // exposure: window.renderFrame(t) — returns JPEG dataURL
  await page.waitForFunction(`typeof window.renderFrame === 'function'`);

  const frames = testMode ? [0, 8, 16, 26, 37, 44, 55, 68, 74, 79, 85, 89.5]
                          : Array.from({ length: DUR*FPS + 1 }, (_, i) => i / FPS);
  let n = 0;
  for (const t of frames) {
    const dataUrl = await page.evaluate(t => window.renderFrame(t), t);
    const b64 = dataUrl.split(',')[1];
    const fn = path.join(ROOT, outDir, `frame_${String(n).padStart(5, '0')}.jpg`);
    fs.writeFileSync(fn, Buffer.from(b64, 'base64'));
    n++;
    if (n % 300 === 0 || n === frames.length) console.log(`captured ${n}/${frames.length} (t=${t.toFixed(2)}s)`);
  }
  console.log('done:', n, 'frames ->', outDir);
  await browser.close();
  server.kill('SIGTERM');
}

main().catch(e => { console.error(e); process.exit(1); });
