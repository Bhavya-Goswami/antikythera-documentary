// Generates narration audio per scene via macOS `say` (voice Samantha) + ffmpeg.
// Output: render/audio/narration_S1..S6.wav (44.1 kHz mono) + durations.json
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const ADIR = path.join(ROOT, 'render/audio');
fs.mkdirSync(ADIR, { recursive: true });

const script = JSON.parse(fs.readFileSync(path.join(ROOT, 'script.json'), 'utf8'));
const results = [];

function ffprobeDuration(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  return parseFloat(r.stdout.trim()) || 0;
}
function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { stdio: 'pipe', encoding: 'utf8', cwd: ROOT, ...opts });
  if (r.status !== 0) throw new Error(`cmd failed (${r.status}): ${cmd} ${args.join(' ')}\n${r.stderr}`);
  return r.stdout;
}

for (const scene of script.scenes) {
  if (!scene.narration || scene.narration_voice !== 'Samantha') continue;
  const name = scene.id;
  const aiff = path.join(ADIR, `narration_${name}.aiff`);
  const wav = path.join(ADIR, `narration_${name}.wav`);
  console.log(`say: ${name} (${scene.narration.length} chars)...`);
  run('say', ['-v', 'Samantha', '-o', aiff, scene.narration]);
  run('ffmpeg', ['-y', '-i', aiff, '-vn', '-ar', '44100', '-ac', '1', '-b:a', '200k', wav]);
  const dur = ffprobeDuration(wav);
  results.push({ id: name, start: scene.start, end: scene.end, narrationDuration: +dur.toFixed(2), inWindow: dur <= (scene.end - scene.start), window: scene.end - scene.start });
  console.log(`  -> ${name}: ${dur.toFixed(2)}s window [${scene.start}–${scene.end}] (${dur <= scene.end - scene.start ? 'fits' : 'OVERFLOW'})`);
}
fs.writeFileSync(path.join(ADIR, 'narration_durations.json'), JSON.stringify(results, null, 2));
const total = results.reduce((a, r) => a + r.narrationDuration, 0);
console.log(`Total narration: ${total.toFixed(2)}s over video 90s`);
console.log(JSON.stringify(results, null, 1));
