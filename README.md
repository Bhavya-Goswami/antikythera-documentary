# The Antikythera Mechanism — Cinematic Historical Documentary (≈90 s)

A flat-pack production of a cinematic 3D historical documentary about the
**Antikythera Mechanism** — the world's oldest surviving geared astronomical
calculator. Built end-to-end with **code only**: Three.js (3D reconstruction),
GSAP (for selected sequences), puppeteer-core + Google Chrome (deterministic
headless frame capture), ffmpeg (video + audio).

- Video: 1920×1080, 16:9, 30 fps, MP4, H.264 + AAC — `render/antikythera_mechanism.mp4`
- Narrated with **Samantha** (macOS `say`, voice of a premium documentary style)
- 7 scenes: Discovery → Mystery → Reveal → How It Worked → Engineering → Final Reveal → Credits

## Deliverables

| File | Meaning |
|------|---------|
| `render/antikythera_mechanism.mp4` | Final video (1920×1080, 90 s, ~260 MB) |
| `render/frames/frame_%05d.jpg` | 2,701 raw frames, 1920×1080, 30 fps (input to the video) |
| `render/audio/final_sound.wav` | Full narration + sound-design mix (90 s, 44.1 kHz mono) |
| `render/audio/narration_S*.wav` | Per-scene narration (Samantha via macOS `say`) |
| `render/audio/sfx_*.wav` | Ambience / swoosh / ticks / chime / stars / music |
| `render/preview/key_*.jpg` | Keyframe previews of the final video |
| `research.md` | Research document (facts + sources + evidence vs reconstruction) |
| `bibliography.md` | Verified source list |
| `script.json` | Per-scene timing plan |
| `narration.txt` | Full narration text |
| `storyboard.md` | Scene-by-scene visual plan |
| `src/` | The Three.js + GSAP app (index.html = entry point) |
| `scripts/` | render.js, serve.js, generate_narration.mjs, generate_sfx.mjs, build_audio.mjs, mux.sh, preview.sh, debug*.js |

## How to run (full render)

```bash
npm install                       # three, gsap, puppeteer-core
node scripts/render.js            # capture 2701 frames → render/frames/ (slow, minutes)
sh scripts/mux.sh                 # encode frames + audio → render/antikythera_mechanism.mp4
sh scripts/preview.sh             # extract keyframe previews
```

For interactive watching (open Chrome, let it play by wall-clock time):

```bash
node scripts/serve.js &   # http://127.0.0.1:4173
# open http://127.0.0.1:4173/index.html
```

## Production workflow (stages)

1. Research → 2. Script → 3. Storyboard → 4. Assets → 5. Animation →
   6. Audio → 7. Preview → 8. Inspection → 9. Refinement → 10. Final render

(The render is driven deterministically: `window.renderFrame(t)` →
`App.setTime(t)` + `renderer.render(...)`. Render time in the app equals video
seconds 0–90.)

## Verification of final MP4

```bash
ffprobe -v error -show_format -show_streams render/antikythera_mechanism.mp4
# expected: size 1920x1080, r_frame_rate 30/1, duration ≈ 90.0, codecs h264 + aac
# frame count check: ffmpeg -i render/antikythera_mechanism.mp4 -map 0:v -c copy -f null -
```

## Notes (honest scope)

- The mechanism model is a **reconstruction** (documented gear ratios and
  cycles; teeth modeled on a revolve profile). Missing parts, visual details
  and dialogs of uncertitude are marked as reconstructions.
- Planet pointers (Jupiter debate) are **not animated** — not established by
  surviving fragments.
- Frames are JPEG-compressed (0.87 quality) for size/speed.
