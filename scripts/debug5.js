import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ROOT = new URL('..', import.meta.url).pathname;
const srv = spawn('node', ['scripts/serve.js'], { cwd: ROOT });
for (let i = 0; i < 40; i++) {
  try { const r = await fetch('http://127.0.0.1:4173/index.html'); if (r.ok) break; } catch {}
  await new Promise(r => setTimeout(r, 250));
}

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new',
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
  defaultViewport: { width: 1920, height: 1080 }
});
const page = await browser.newPage();
page.on('pageerror', e => console.log('[pageerror]', String(e).slice(0, 300)));
page.on('console', m => { const t = m.text(); if (!t.includes('404')) console.log('[console]', t.slice(0, 200)); });
await page.setViewport({ width: 1920, height: 1080 });
await page.goto('http://127.0.0.1:4173/index.html', { waitUntil: 'networkidle0' });
await page.waitForFunction('window.APP_READY === true', { timeout: 60000 });

const targets = { s1: 3, s2: 15, s3: 30, s4: 45, s5: 60, s6: 78, s7: 86 };
for (const [name, t] of Object.entries(targets)) {
  await page.evaluate(tt => window.renderFrame(tt), t);
  await page.screenshot({ path: `/tmp/scene_${name}_t${t}.jpg`, quality: 95 });
  const cam = await page.evaluate((tt) => ({
    cam: window.App.camera.position.toArray().map(x => +x.toFixed(2)),
    time: tt
  }), t);
  console.log(name, JSON.stringify(cam));
}
await browser.close();
srv.kill('SIGTERM');
