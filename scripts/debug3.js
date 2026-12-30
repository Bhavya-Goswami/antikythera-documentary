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
page.on('console', m => console.log('[console]', m.text().slice(0,200)));
await page.setViewport({ width: 1920, height: 1080 });
await page.goto('http://127.0.0.1:4173/index.html', { waitUntil: 'networkidle0' });
await page.waitForFunction('window.APP_READY === true', { timeout: 60000 });

const probe = async (t) => {
  const info = await page.evaluate(t => {
    window.renderFrame(t);
    const gl = window.App.renderer.getContext();
    const buf = new Uint8Array(4);
    gl.readPixels(960, 540, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    return { center: Array.from(buf), cam: [
      window.App.camera.position.toArray().map(x=>+x.toFixed(3)),
      window.App.camera.lookAt.toArray? window.App.camera.lookAt.toArray() : null
    ].flat().slice(0,6), t };
  }, t);
  return info;
};
for (const t of [0, 2, 7, 20, 45, 80]) {
  console.log(await probe(t));
}
await page.screenshot({ path: '/tmp/shot_t80.jpg', quality: 95 });
console.log('screenshot saved');
await browser.close();
srv.kill('SIGTERM');
