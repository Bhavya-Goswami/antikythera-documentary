// Generates the sound-design layer:
//   render/audio/sfx_ambience.wav     — deep brown ocean ambience (S1–S2 span)
//   render/audio/sfx_swoosh.wav       — short mechanistic whoosh (S3)
//   render/audio/sfx_ticks.wav        — metallic ticks during mechanism rotation (S3–S5)
//   render/audio/sfx_chime.wav        — warm bronze chime at S6 (0.9s at t=85)
//   render/audio/sfx_stars.wav        — stardust pops (S6, t=85–89)
//   render/audio/sfx_music.wav        — ceremonial swell pad (S6)
// Pure JS — deterministic PCM16 synthesis, no deps.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const ADIR = path.join(ROOT, 'render/audio');
fs.mkdirSync(ADIR, { recursive: true });
const RATE = 44100;
const lcg = (() => { let s = 85321; return () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; })();

function writeWav(name, samples) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + samples.length * 2, 4);
  buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(RATE, 24); buf.writeUInt32LE(RATE * 2, 28);
  buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-32767, Math.min(32767, Math.round(samples[i] * 32767)));
    buf.writeInt16LE(v, 44 + i * 2);
  }
  const p = path.join(ADIR, name);
  fs.writeFileSync(p, buf);
  console.log('wrote', p, `(${(samples.length/RATE).toFixed(2)}s)`);
}
const silence = (sec) => new Array(Math.round(sec * RATE)).fill(0);
function brownNoise(dur, level = 0.25) {
  const n = Math.round(dur * RATE), out = new Array(n);
  let v = 0;
  for (let i = 0; i < n; i++) { v += (lcg() * 2 - 1) * 0.03; v *= 0.99; out[i] = v; }
  let m = 0; for (const x of out) m = Math.max(m, Math.abs(x));
  for (let i = 0; i < n; i++) out[i] = out[i] * (level / (m || 1));
  return out;
}
function sine(freq, dur, volume, phase = 0) {
  const n = Math.round(dur * RATE), out = new Array(n);
  for (let i = 0; i < n; i++) {
    out[i] = Math.sin(2 * Math.PI * freq * i / RATE + phase) * volume;
  }
  return out;
}
function ramp(a, b, v) { const t = v<0?0:v>1?1:v; return a + (b - a) * t; }
function sineEnv(freq, dur, volume, t0, t1) { // sine with exp decay from t0->t1, envelope ramp
  const n = Math.round(dur * RATE);
  const out = new Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    let e = Math.exp(-Math.max(0, (t - t0)) / Math.max(0.001, (t1 - t0)));
    if (t < t0) e = Math.exp(-((t0 - t) / 0.01)); // small attack
    out[i] = Math.sin(2 * Math.PI * freq * t) * volume * e;
  }
  return out;
}
function noiseEnv(dur, volume, decay) {
  const n = Math.round(dur * RATE); const out = new Array(n);
  for (let i = 0; i < n; i++) { out[i] = (lcg()*2 - 1) * volume * Math.exp(-i / (RATE*decay)); }
  return out;
}

// 1) ambience — S1–S2 span; subtle tremolo + weighty brown rumble
{
  const base = brownNoise(23, 0.3);
  const n = base.length;
  for (let i = 0; i < n; i++) {
    base[i] += 0.12 * Math.sin(2 * Math.PI * 0.35 * i / RATE) * base[i] * 0.5;
  }
  writeWav('sfx_ambience_s1_s2.wav', base);
}

// 2) swoosh — mechanistic rise at start of S3 (t=23, dur 0.9)
{
  writeWav('sfx_swoosh.wav', noiseEnv(0.9, 0.35, 0.6));
}

// 3) metallic ticks — bursts every 0.2s from t=25 to t=58 (S3–S5)
{
  const total = silence(58 - 25);
  const tickDur = Math.round(0.12 * RATE);
  for (let i = 0; i < 37; i++) {
    const tStart = Math.round((25 + i * 0.2) * RATE) - 25 * RATE;
    if (tStart + tickDur > total.length) break;
    const tick = sineEnv(150, 0.12, 0.45, 0, 0.15).concat(
                 Array.from(sine(235, 0.12, 0.3)).concat(
                 Array.from(noiseEnv(0.05, 0.15, 0.8))));
    for (let j = 0; j < tick.length && tStart + j < total.length; j++) total[tStart + j] += tick[j];
  }
  writeWav('sfx_ticks.wav', total);
}

// 4) bronze chime — warm decaying cluster at S6 start (t=85, dur 1.2)
{
  const chime = sineEnv(3600, 0.7, 0.35, 0, 0.7)
    .concat(Array.from(sineEnv(7200, 0.9, 0.18, 0, 0.5)))
    .concat(Array.from(sine(4800, 0.4, 0.1, 0.8)));
  writeWav('sfx_chime.wav', chime);
}

// 5) star pops — soft twinkles at t=85–89 (S6)
{
  const n = Math.round(4.0 * RATE); const out = new Array(n).fill(0);
  for (let p = 0; p < 8; p++) {
    const start = Math.round((85 + p * 0.6) * RATE) - 85 * RATE;
    const dur = 0.045;
    const pop = noiseEnv(dur, 0.25, 2.2);
    for (let i = 0; i < pop.length && start + i < n; i++) out[start + i] += pop[i];
  }
  writeWav('sfx_stars.wav', out);
}

// 6) ceremonial music pad — S6 t=85–90
{
  const n = Math.round(5.2 * RATE); const out = new Array(n).fill(0);
  const m1 = sine(210, n/RATE, 0.05);
  const m2 = sine(420, n/RATE, 0.03);
  const m3 = sine(990, n/RATE, 0.018);
  for (let i = 0; i < n; i++) {
    const f = 1 + 0.18 * Math.sin(2 * Math.PI * 0.55 * i / RATE);
    out[i] = (m1[i]*f + m2[i] + m3[i]) * 0.6;
    if (i < RATE) out[i] *= i / RATE;             // fade in 1s
    if (i > 4.2 * RATE) out[i] *= (n - i) / (n - 4.2 * RATE); // fade out last 0.8s
  }
  writeWav('sfx_music.wav', out);
}
console.log('done');
