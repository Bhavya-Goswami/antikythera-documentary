import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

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
page.on('console', m => console.log('[console]', m.type(), m.text().slice(0,300)));
await page.setViewport({ width: 1920, height: 1080 });
await page.goto('http://127.0.0.1:4173/index.html', { waitUntil: 'networkidle0' });
await page.waitForFunction('window.APP_READY === true', { timeout: 60000 });

const shot = async (t, name) => {
  await page.evaluate(tt => window.renderFrame(tt), t);
  await page.screenshot({ path: `/tmp/${name}.jpg`, quality: 95 });
  // also dump row of raw pixels through middle
  const row = await page.evaluate(() => {
    const gl = window.App.renderer.getContext();
    const W = 1920, H = 1080;
    const buf = new Uint8Array(W*H*4);
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    const out = [];
    for (let x = 0; x < W; x += 160) out.push([x, buf[(540*W+x)*4], buf[(540*W+x)*4+1], buf[(540*W+x)*4+2]]);
    return out;
  });
  console.log(`shot ${name}: center-row pixels:`, JSON.stringify(row));
};

await shot(0, 't0');
await shot(2, 't2');
await shot(80, 't80');
await browser.close();
srv.kill('SIGTERM');
