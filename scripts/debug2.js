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
await page.setViewport({ width: 1920, height: 1080 });
await page.goto('http://127.0.0.1:4173/index.html', { waitUntil: 'networkidle0' });
await page.waitForFunction('window.APP_READY === true', { timeout: 60000 });

const summary = await page.evaluate(() => {
  const s = [];
  App.scene.traverse(o => {
    if (o.visible) s.push(`${o.name||o.type}:${o.type} visible=${o.visible}`);
  });
  return {
    children: s.slice(0, 40),
    background: App.scene.background ? (App.scene.background.getHexString ? '#' + App.scene.background.getHexString() : 'texture') : 'none',
    lightIntensity: App.scene.children.filter(c=>c.isLight).map(l=>l.name+':'+l.intensity+':'+l.power),
    lightPos: App.light ? [App.light.position.toArray(), App.light.target.position.toArray()] : null,
  };
});
console.log(JSON.stringify(summary, null, 1));

const raw = await page.evaluate(() => {
  const gl = window.App.renderer.getContext();
  window.renderFrame(7);
  const W = 1920, H = 1080;
  const buf = new Uint8Array(W*H*4);
  gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, buf);
  // downsample 100x40 via box filter on green channel
  const cols = 100, rows = 40;
  const cs = 18, rs = 27;
  const out = new Uint8Array(cols*rows*3);
  for (let y=0; y<rows; y++) for (let x=0; x<cols; x++) {
    let r=0,g=0,b=0,n=0;
    for (let j=0;j<rs;j++) for (let i=0;i<cs;i++) {
      const px = Math.floor((y*rs+j)*H/rows), py = Math.floor((x*cs+i)*W/cols);
      const o = (py*W+px)*4;
      r+=buf[o]; g+=buf[o+1]; b+=buf[o+2]; n++;
    }
    out[(y*cols+x)*3]=Math.round(r/n/5); out[(y*cols+x)*3+1]=Math.round(g/n/5); out[(y*cols+x)*3+2]=Math.round(b/n/5);
  }
  // ascii
  const lines=[];
  const RAMP=' .:-=+*#%@';
  for (let y=0;y<rows;y++){
    let line='';
    for (let x=0;x<cols;x++){
      const o=(y*cols+x)*3; const v=(out[o]*0.299+out[o+1]*0.587+out[o+2]*0.114);
      line+=RAMP[Math.min(9,Math.floor(v/25.5*9+0.5))];
    }
    lines.push(line);
  }
  // stats
  let max=0,min=255,sum=0; for(let i=0;i<out.length;i+=3){const v=out[i];min=Math.min(min,v);max=Math.max(max,v);sum+=v;}
  return { ascii: lines.join('\n'), min, max, avg: Math.round(sum/(out.length/3)) };
});
console.log(raw.ascii);
console.log('pixel stats:', raw.min, raw.max, raw.avg);

await browser.close();
srv.kill('SIGTERM');
