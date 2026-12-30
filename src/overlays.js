// DOM overlays — motion graphics (titles, labels, map, timeline, credits).
// Visibility/animation is driven by overlays.set(t) — deterministic on time t.

const conf = {
  map:            { start: 13,  end: 23 },
  discovery:      { start: 14,  end: 22.5 },
  s3title:        { start: 26,  end: 37.5 },
  pointerlabels:  { start: 38,  end: 56 },
  timeline:       { start: 62,  end: 71 },
  scale:          { start: 69,  end: 73 },
  title:          { start: 80,  end: 87 },
  credits:        { start: 85,  end: 90 }
};

const texts = {
  map: 'ANTIKYTHERA ISLAND — AE. MAP, DETECTED INVASION: 1901 (AEROP. DEPTH. GREECE. SOLE. -40.0 + 23.3)',
  discovery:
    'Sponge divers from Symi (Island of the Dodecanese) retrieved the wreck ' +
    'in 1901 — Roman-era cargo ship',
  s3title: 'BRONZE GEAR ARRANGEMENT — RECONSTRUCTION',
  pointerLabels: [
    'MEAN SUN POINTER — 1 rev per crank rev',
    'MOON POINTER — sidereal ≈ 27.32 d',
    'LUNAR PHASE BALL — synodic ≈ 29.53 d',
    'METONIC SPIRAL — 235 lunations ≈ 19 yr',
    'SAROS DIAL — 18.03-yr eclipse cycle, 223 months',
    'GAMES DIAL — 4-yr anticlockwise pointer',
    'CALLIPPEC DIAL — 76-yr cycle',
    'EXELIGMOS DIAL — 54-yr cycle (+8/+16 h corrections)'
  ],
  timeline: [
    ['c. 5th century BCE', 'Antikythera is known as Aegilia'],
    ['150–100 BCE', 'Estimated construction (2nd/1st c. BCE)'],
    ['1901', 'Wreck discovered by sponge divers — mechanism recovered'],
    ['1902+', 'Studies begin — fragments studied by Stais, de Solla Price, & al.'],
    ['2004+', 'Cardinal CAT méd uses GT scàn... (citing Freeth & Jones 2005)']
  ],
  scale: ['SCALE — Mechanism ≈ 13 cm wide', 'A human hand ≈ 19 cm'],
  title: 'THE ANTIKYTHERA MECHANISM\nAN ANCIENT ASTRONOMICAL CALCULATOR',
  credits: [
    'The Antikythera Mechanism — Wikipedia',
    'Antikythera — Wikipedia',
    'National Archaeological Museum, Athens',
    'The Antikythera Mechanism Research Project (IMedOS)',
    'Carman & Evans (2014) — 10.1007/s00407-014-0145-5',
    'The New York Times (2008) — “Ancient device was used to predict Olympic dates”',
    'The New York Times (2014) — “Scientists may have solved ancient mystery of ‘first computer’”'
  ]
};

function ease(t){ return t <= 0 ? 0 : t >= 1 ? 1 : t*t*(3-2*t); }
function fadeInOut(t, start, end){
  if (t < start - 0.7) return 0;
  if (t > end + 0.4) return 0;
  const a = clamp01((t - (start - 0.7))/0.7);
  const b = t > end ? clamp01((end + 0.4 - t)/0.4) : 1;
  return Math.min(a, b);
}
function clamp01(x){ return x < 0 ? 0 : x > 1 ? 1 : x; }

const root = document.getElementById('overlays');

function makeEl(tag, cls) {
  const el = document.createElement(tag);
  el.className = cls;
  root.appendChild(el);
  return el;
}

export const overlays = {
  elements: {},
  create(){
    this.elements.map = makeEl('div', 'ovl-map');
    this.elements.map.innerHTML =
      `<div style="font-size:10px;color:#8ac4e8;letter-spacing:1.5px;margin-bottom:5px;text-align:center;">ANTIKYTHERA ISLAND — COVERED AT DEPTH</div>` +
      `<div style="width:140px;height:64px;position:relative;background:#223147;border:1px solid #45698a;border-radius:6px;overflow:hidden;margin:0 auto;">` +
      `<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);">` +
      `<div style="position:absolute;left:45%;top:34%;width:26px;height:26px;border-radius:50%;background:#e8b55a;border:2px solid #f0d48c;"></div>` +
      `<div style="position:absolute;left:52%;top:50%;width:8px;height:8px;border-radius:50%;background:#e8b55a;"></div>` +
      `<div style="position:absolute;left:55%;top:46%;width:13px;height:13px;border-radius:50%;background:#e8b55a;"></div>` +
      `<div style="position:absolute;left:45%;bottom:32%;width:30px;height:2px;background:#f0d48c;"></div>` +
      `<div style="position:absolute;right:12%;top:30%;width:40%;height:2px;background:#f0d48c;"></div>` +
      `<div style="position:absolute;left:12%;top:62%;width:24px;height:2px;background:#e8b55a;"></div>` +
      `<div style="position:absolute;right:12%;top:66%;width:12px;height:2px;background:#f0d48c;"></div>` +
      `<div style="position:absolute;left:25%;top:68%;width:20px;height:2px;background:#f0d48c;"></div></div>` +
      `<div style="font-size:9px;color:#9cc3de;margin-top:6px;text-align:center;">DISCOVERED: 19 01</div></div>`;

    this.elements.discovery = makeEl('div', 'ovl-discovery');

    this.elements.s3title = makeEl('div', 'ovl-s3title');

    const labels = makeEl('div', 'ovl-pointerlabels');
    texts.pointerLabels.forEach((t, i) => {
      const el = makeEl('div', 'ovl-label');
      el.textContent = t;
      labels.appendChild(el);
      this.elements[`label${i}`] = el;
    });
    this.elements.pointerlabels = labels;

    const tl = makeEl('div', 'ovl-timeline');
    texts.timeline.forEach(([a, b], i) => {
      const row = makeEl('div', 'ovl-timeline-row');
      row.innerHTML = `<div style="font-size:10px;color:#a9a195;">${a}</div>` +
        `<div style="font-size:13px;color:#f3f0e8;margin-top:2px;">${b}</div>` +
        `<div style="height:1px;background:linear-gradient(to right,#7d7367 0%,transparent 100%);margin-top:2px;"></div>`;
      tl.appendChild(row);
      this.elements[`tl${i}`] = row;
    });
    this.elements.timeline = tl;

    this.elements.scale = makeEl('div', 'ovl-scale');
    this.elements.scale.innerHTML =
      `<div style="font-size:11px;color:#d4c4b0;letter-spacing:0.5px;margin-bottom:6px;">${texts.scale[0]}</div>` +
      `<div style="display:flex;align-items:center;gap:8px;font-size:12px;color:#f3f0e8;margin-bottom:4px;">` +
      `<div style="width:12px;height:22px;background:linear-gradient(to bottom,#b3a280 0%,#4a422f 100%);border-radius:2px;"></div>` +
      `<div style="font-size:10px;color:#8a7f70;">~13 cm</div>` +
      `<svg viewBox="0 0 80 20" width="60" height="16" fill="none"><path d="M0 18 L60 18 L76 15" stroke="#8a7f70" stroke-width="1" opacity="0.7"/></svg>` +
      `<svg viewBox="0 0 80 20" width="24" height="16" fill="none"><path d="M0 0 L20 0 L40 8 L60 16 L80 16" stroke="#8a7f70" stroke-width="1"/></svg>` +
      `</div><div style="font-size:11px;color:#f3f0e8;">≈ ${texts.scale[1]}</div>`;

    this.elements.title = makeEl('div', 'ovl-title');
    this.elements.title.textContent = texts.title;

    this.elements.credits = makeEl('div', 'ovl-credits');
    this.elements.credits.innerHTML =
      `<div class="ovl-credits-head">THE ANTIKYTHERA MECHANISM</div>` +
      `<div class="ovl-credits-sub">AN ANCIENT ASTRONOMICAL CALCULATOR</div>` +
      `<div class="ovl-credits-list">` + texts.credits.map(t => `<div class="ovl-credits-item">${t}</div>`).join('') +
      `</div><div class="ovl-credits-note">All facts traced to sources: research.md, bibliography.md — Wikipedia (2), National Archaeological Museum, Athens, The Antikythera Mechanism Research Project (IMedOS), Carman & Evans 2014 (DOI 10.1007/s00407-014-0145-5), The New York Times (2008, 2014)</div>`;
  },

  set(t){
    for (const key of ['map','discovery','s3title','pointerlabels','timeline','scale','title','credits']) {
      const el = this.elements[key];
      if (!el) continue;
      el.style.opacity = String(fadeInOut(t, conf[key].start, conf[key].end));
    }
    // stagger pointer labels in during 38–56
    texts.pointerLabels.forEach((_, i) => {
      const el = this.elements[`label${i}`];
      if (!el) return;
      const start = 38 + i*0.2, end = 50 + i*0.2;
      const o = t >= start ? (t <= end ? ease((t - start)/(end - start)) : 1) : 0;
      el.style.opacity = String(o);
    });
    // typewriter for discovery text (14–22)
    if (this.elements.discovery) {
      const str = texts.discovery;
      const progress = clamp01((t - 14)/8);
      this.elements.discovery.textContent = str.slice(0, Math.round(progress*str.length));
    }
    // S3 title fade at 26–37
    if (this.elements.s3title) {
      const o = fadeInOut(t, 26, 37.5);
      this.elements.s3title.style.opacity = String(o);
    }
    // title fade in at 80
    if (this.elements.title) {
      this.elements.title.style.opacity = String(fadeInOut(t, 80, 87));
    }
    // credits fade in/out 85–90
    if (this.elements.credits) {
      this.elements.credits.style.opacity = String(fadeInOut(t, 85, 90));
    }
  }
};

overlays.create();
export function createOverlays(){ return overlays; }
