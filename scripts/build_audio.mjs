// Mixes narration + sound design into render/audio/final_sound.wav (90 s).
// Narration (S1–S6) placed at window start + 0.4 s (per script.json).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const ADIR = path.join(ROOT, 'render/audio');
const D = t => Math.round(t * 1000);

const plan = [
  // narration segments
  { input: 'narration_S1.wav', vol: 0.9, delayMs: 400 },
  { input: 'narration_S2.wav', vol: 0.9, delayMs: 10400 },
  { input: 'narration_S3.wav', vol: 0.9, delayMs: 23400 },
  { input: 'narration_S4.wav', vol: 0.9, delayMs: 38400 },
  { input: 'narration_S5.wav', vol: 0.9, delayMs: 57400 },
  { input: 'narration_S6.wav', vol: 0.9, delayMs: 73400 },
  // sound design
  { input: 'sfx_ambience_s1_s2.wav', vol: 0.32, delayMs: 0 },
  { input: 'sfx_swoosh.wav',        vol: 0.3,  delayMs: 23000 },
  { input: 'sfx_ticks.wav',         vol: 0.18, delayMs: 25000 },
  { input: 'sfx_chime.wav',         vol: 0.55, delayMs: 85000 },
  { input: 'sfx_stars.wav',         vol: 0.10, delayMs: 85000 },
  { input: 'sfx_music.wav',         vol: 0.15, delayMs: 84500 }
];

const inputs = plan.map(p => ['-i', path.join(ADIR, p.input)])
                   .reduce((a, b) => a.concat(b), []);
const filters = [];
plan.forEach((p, i) => {
  const delay = p.delayMs ? `,adelay=${p.delayMs}` : '';
  filters.push(`[${i}:a]apad=whole_dur=90,atrim=0:90,volume=${p.vol}${delay}[in_${i}]`);
});
const segs = plan.map((_, i) => `[in_${i}]`).join('');
filters.push(`${segs}amix=inputs=${plan.length}:duration=longest:normalize=0,alimiter=limit=0.95,atrim=0:90[aout]`);

const out = path.join(ADIR, 'final_sound.wav');
const r = spawnSync('ffmpeg', ['-y', ...inputs, '-filter_complex', filters.join(';'), '-map', '[aout]', '-t', '90', out],
                    { stdio: 'pipe', encoding: 'utf8', cwd: ROOT });
if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
console.log('mix done ->', out);

const dur = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out],
                      { encoding: 'utf8' });
console.log('final_sound duration:', dur.stdout.trim());
