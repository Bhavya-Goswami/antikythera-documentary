import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ROOT = new URL('..', import.meta.url).pathname;

const srv = spawn('node', ['scripts/serve.js'], { cwd: ROOT });
await new Promise(r => srv.stdout.on('data', d => { if (String(d).includes('serving')) r(); }));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: [
    '--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage',
    '--enable-unsafe-swiftshader', '--disable-features=MediaRouter'
  ],
  defaultViewport: { width: 1920, height: 1080 }
});
const page = await browser.newPage();
page.on('console', m => console.log('[console]', m.type(), m.text()));
page.on('pageerror', e => console.log('[pageerror]', String(e).slice(0, 500)));
page.on('crash', () => console.log('[crash] page crashed'));
await page.setViewport({ width: 1920, height: 1080 });
try {
  await page.goto('http://127.0.0.1:4173/index.html', { waitUntil: 'networkidle0', timeout: 60000 });
  console.log('loaded; ready:', await page.evaluate('window.APP_READY').catch(e => String(e)));
  const info = await page.evaluate(() => {
    try {
      const c = document.getElementById('mainCanvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      const ext = gl ? gl.getExtension('WEBGL_debug_renderer_info') : null;
      return { gl: !!gl, renderer: gl ? gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL || gl.RENDERER) : 'none', errors: [] };
    } catch (e) { return { error: String(e) }; }
  });
  console.log('gl info:', JSON.stringify(info));
} catch (e) {
  console.error('goto/evaluate failed:', String(e).slice(0, 300));
}
await browser.close();
srv.kill('SIGTERM');
process.exit(0);
