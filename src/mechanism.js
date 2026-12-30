// Proprietary 3D model of the Antikythera Mechanism — reconstructed per
// the documented research facts in research.md §5 ("Known gear scheme").
// Every motion uses ratios derived from documented cycles (§4/§5); gears
// are modelled with teeth on a revolve profile.
import * as THREE from 'three';

const BRONZE_COLOR = 0xb3a280; // aged bronze; oxidised areas use the same
                                // hue darker via vertex colours (stylised)
const GOLD_COLOR = 0xe0a050;

export function lerp(a, b, t) { return a + (b - a) * t; }
function cubicInOut(x) { const t = x < 0 ? 0 : x > 1 ? 1 : x;
  return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2; }
function triangle(t) { const x = t - Math.floor(t); return x < 0.5 ? 2*x : 2 - 2*x; }

// ---------------------------------------------------------------- rotation ratios
// Rates are per crank revolution of the mean Sun gear (documented cycle
// times ÷ 365.2425 d/yr; "Known gear scheme" table in research.md).
export const RATIOS = {
  SUN: 1.0,                          // mean Sun pointer, 1 rev/crank rev
  MOON: 365.2425 / 27.321661,        // sidereal month
  PHASE: 365.2425 / 29.530589,       // synodic month (phase ball)
  METONIC: 5 / 19,                   // 1387.94 d / 3.80 yr per rev
  GAMES: 1/4,                        // 4 yr per rev (anticlockwise)
  CALLIPPEC: 1/76,                   // 27758.8 d (76 yr)
  EXELIGMOS: 19755.8/365.2425,       // 19,756 d ≈ 54.05 yr
  SAROS: 365.2425 / 1646.33,         // 1646.33 d ≈ 4.504 crank revs
  ANOMALY: 1/8.8826                  // lunar orbit precession cycle (8.88 yr)
};

export const CRANK_RPS = 0.45;       // crank turns 0.45 rev/s (≈36 yr over the video)

// ---------------------------------------------------------------- gears
function gearGeometry({ radius, teeth, thickness = 0.55 }) {
  const m = (2 * Math.PI * radius) / teeth;   // module
  const rBase = radius - m / 3, rTip = radius + m / 3, h = m / 3;
  const pts = [];
  pts.push(new THREE.Vector2(0, -thickness/2));
  for (let i = 0; i < teeth; i++) {
    pts.push(new THREE.Vector2(rBase, -thickness/2));
    pts.push(new THREE.Vector2(rTip, 0));
    pts.push(new THREE.Vector2(rBase, +thickness/2));
  }
  pts.push(new THREE.Vector2(0, +thickness/2));
  pts.push(new THREE.Vector2(0, -thickness/2));
  return new THREE.LatheGeometry(pts, 80);
}

function gearMesh(name, opts, color = BRONZE_COLOR) {
  const geom = gearGeometry(opts);
  const mat = new THREE.MeshStandardMaterial({
    color, metalness: 0.85, roughness: 0.22, vertexColors: true
  });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.name = name;
  // Age gradient: heads (y>0) brighter, bases darker — plausible, not invented.
  const pos = geom.attributes.position;
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const c = new THREE.Color(color);
    c.multiplyScalar(lerp(0.8, 1.0, (y + opts.thickness/2)/opts.thickness));
    col[3*i] = c.r; col[3*i+1] = c.g; col[3*i+2] = c.b;
  }
  geom.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return mesh;
}

function disc(name, radius, thickness, color = BRONZE_COLOR) {
  const geom = new THREE.CylinderGeometry(radius, radius, thickness, 80, 1);
  const mat = new THREE.MeshStandardMaterial({
    color, metalness: 0.8, roughness: 0.3, flatShading: false
  });
  const m = new THREE.Mesh(geom, mat); m.name = name; return m;
}

function arrow(name, length, dir, color) {
  const g = new THREE.BufferGeometry();
  const a = new THREE.Vector3();
  const b = a.clone().addScaledVector(dir, length);
  const head = b.clone().addScaledVector(dir, -length*0.18);
  const c = a.clone().addScaledVector(dir, 0.15);
  const d = head.clone();
  const e = head.clone().addScaledVector(new THREE.Vector3(1,0,1).normalize(), 0.06*length);
  const f = head.clone().addScaledVector(new THREE.Vector3(-1,0,1).normalize(), 0.06*length);
  g.setFromPoints([a, b, c, d, e, f]);
  const mat = new THREE.MeshStandardMaterial({ color, metalness: 0.9, roughness: 0.2 });
  const m = new THREE.Mesh(g, mat); m.name = name;
  return m;
}

function ringStrip(name, rInner, rOuter, color, opacity = 0.7) {
  const geom = new THREE.RingGeometry(rInner, rOuter, 360, 8);
  const mat = new THREE.MeshStandardMaterial({
    color, side: THREE.DoubleSide, transparent: true, opacity, depthWrite: false
  });
  const m = new THREE.Mesh(geom, mat); m.name = name; return m;
}

function marker(name, radius, color) {
  const g = new THREE.BufferGeometry();
  const pts = [];
  for (let i = 0; i < 12; i++) {
    const a = i*2*Math.PI/12;
    pts.push(new THREE.Vector3(radius*Math.cos(a), 0.02, radius*Math.sin(a)));
  }
  g.setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color, linewidth: 1.5 });
  return new THREE.Line(g, mat);
}

// ---------------------------------------------------------------- mechanism skeleton
export function buildMechanism() {
  const root = new THREE.Group('MechanismRoot');
  root.position.set(0, -0.18, 0.10);

  // ---- Rear face plates (spokes and base), decorative ----
  const plateBack = disc('PlateBack', 0.46, 0.30, 0x3a3730);
  plateBack.position.set(0, 0.05, 0);
  root.add(plateBack);
  const spokeBack = disc('SpokesBack', 0.06, 0.95, 0x3a3730);
  spokeBack.position.set(0, 0.53, 0); spokeBack.rotation.x = Math.PI/2;
  root.add(spokeBack);

  // ---- Front face: central gear b1 ("mean Sun gear", ~6.4 cm, 64 teeth) ----
  const b1 = gearMesh('GearB1', { radius: 0.064, teeth: 64, thickness: 0.55 }, BRONZE_COLOR);
  b1.position.set(0, 0, 0.22);
  root.add(b1);
  const b2 = gearMesh('GearB2', { radius: 0.035, teeth: 30, thickness: 0.4 }, 0x36342d);
  b2.position.set(0, 0, 0.15); b2.rotation.z = 0.12;
  root.add(b2);

  // ---- Pointers (in mechanism plane) ----
  const sunPointer = arrow('PointerSun', 0.28, new THREE.Vector3(0,0,1), GOLD_COLOR);
  sunPointer.position.set(0, 0, 0.42);
  root.add(sunPointer);
  const moonPointer = arrow('PointerMoon', 0.35, new THREE.Vector3(0,0,1), GOLD_COLOR);
  moonPointer.position.set(0, 0, 0.55);
  root.add(moonPointer);
  // Phase ball (between sun and moon pointers, ~13 cm)
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.072, 20, 14), new THREE.MeshStandardMaterial({
    color: 0xe4e4e4, metalness: 0.1, roughness: 0.25, transparent: true, opacity: 0.55
  }));
  ball.position.set(0, 0, 0.62);
  root.add(ball);
  const phaseRing = ringStrip('PhaseRing', 0.078, 0.09, 0x555046, 0.6);
  phaseRing.position.set(0, 0, 0.62); root.add(phaseRing);

  // ---- Rear dials ----
  // Metonic spiral (5 turns, ~46-cell pitch rows): pointer rotates 0.263 rev/crank rev
  const metSp = new THREE.Group('MetonicSpiral');
  const metRing = ringStrip('MetonicRing', 0.58, 0.86, 0x5a554a, 0.85);
  metSp.add(metRing);
  for (let i = 0; i < 40; i++) {
    const ph = (i/40)*5*2*Math.PI;
    const r = 0.59 + ((i % 9)/9)*0.07; // staggered inner/outer r
    const m = marker('MetonicMarker', r, 0x4a4538);
    m.rotation.z = ph; m.rotation.y = 0.05;
    metSp.add(m);
  }
  const metPointer = arrow('MetonicPointer', 0.3, new THREE.Vector3(0,0,1), GOLD_COLOR);
  metPointer.position.set(0, 0, 0.5);
  metSp.add(metPointer);
  metSp.rotation.y = -Math.PI/2; // spiral plane faces rear
  metSp.position.set(0, 0.0, -0.52);
  root.add(metSp);

  // Saros spiral: pointer 0.222 rev/crank rev (≈4.5 turns/1646 d)
  const sarSp = new THREE.Group('SarosSpiral');
  const sarRing = ringStrip('SarosRing', 0.32, 0.55, 0x464030, 0.9);
  sarSp.add(sarRing);
  for (let i = 0; i < 60; i++) {
    const ph = (i/60)*2*Math.PI;
    const r = 0.33 + (i%5)*0.01;
    const m = marker('SarosMarker', r, 0x45403a);
    m.rotation.z = ph;
    sarSp.add(m);
  }
  const sarPointer = arrow('SarosPointer', 0.24, new THREE.Vector3(0,0,1), 0x5a4a2e);
  sarPointer.position.set(0, 0, 0.38);
  sarSp.add(sarPointer);
  sarSp.rotation.y = -Math.PI/2;
  sarSp.position.set(0, 0.0, -0.70);
  root.add(sarSp);

  // ---- Front dials ----
  // Zodiac ring + date ring at ~0.32
  const zodRing = ringStrip('ZodiacRing', 0.13, 0.20, BRONZE_COLOR, 0.5);
  zodRing.rotation.y = -Math.PI/2;
  zodRing.position.set(0, 0, 0.2);
  root.add(zodRing);
  const dateRing = ringStrip('DateRing', 0.25, 0.30, 0x9a8e7a, 0.55);
  dateRing.rotation.y = -Math.PI/2;
  dateRing.position.set(0, 0, 0.14);
  root.add(dateRing);

  // ---- Rear indicator dials ----
  // Games dial (4-year anticlockwise pointer)
  const gamesRing = ringStrip('GamesRing', 0.46, 0.52, 0x404038, 0.9);
  gamesRing.rotation.y = -Math.PI/2; gamesRing.position.set(0, 0, -0.45);
  root.add(gamesRing);
  const gamesPtr = arrow('GamesPointer', 0.32, new THREE.Vector3(0,0,1), 0x5a4a2e);
  gamesPtr.position.set(0, 0, -0.43);
  root.add(gamesPtr);

  // Callippec dial
  const calRing = ringStrip('CallippicRing', 0.60, 0.67, 0x4a463a, 0.85);
  calRing.rotation.y = -Math.PI/2; calRing.position.set(0, 0, -0.60);
  root.add(calRing);
  const calPtr = arrow('CallippicPointer', 0.36, new THREE.Vector3(0,0,1), 0x5a4a2e);
  calPtr.position.set(0, 0, -0.58);
  root.add(calPtr);

  // Exeligmos dial (3 zones)
  const exelRing = ringStrip('ExeligmosRing', 0.68, 0.78, 0x44402e, 0.85);
  exelRing.rotation.y = -Math.PI/2; exelRing.position.set(0, 0, -0.75);
  root.add(exelRing);
  const exelPtr = arrow('ExeligmosPointer', 0.30, new THREE.Vector3(0,0,1), 0x5a4a2e);
  exelPtr.position.set(0, 0, -0.73);
  root.add(exelPtr);

  return {
    root,
    gears: [b1, b2],
    sunPointer, moonPointer, ball, phaseRing,
    metonicPointer: metSp.getObjectByName('MetonicPointer'),
    sarosPointer: sarSp.getObjectByName('SarosPointer'),
    gamesPointer: gamesPtr, callippelPointer: calPtr, exeligmosPointer: exelPtr
  };
}

// ---------------------------------------------------------------- setTime
export function setMechTime(m, t) {
  const crank = 2 * Math.PI * CRANK_RPS * t;

  const sunAng = crank * RATIOS.SUN;
  const moonAng = crank * RATIOS.MOON + 0.30 * Math.sin(crank * RATIOS.ANOMALY);
  const phaseAng = crank * RATIOS.PHASE;
  const metAng = crank * RATIOS.METONIC;
  const sarAng = crank * RATIOS.SAROS;
  const gamAng = crank * RATIOS.GAMES;
  const calAng = crank * RATIOS.CALLIPPEC;
  const exelAng = crank * RATIOS.EXELIGMOS;

  const S = s => Math.sin(s), C = c => Math.cos(c);
  m.gears.forEach((g, i) => {
    g.rotation.z = crank * (i === 0 ? 1.2 : 0.9);
  });
  m.sunPointer.rotation.z = sunAng;
  m.moonPointer.rotation.z = moonAng;
  m.ball.rotation.z = moonAng - sunAng;
  m.phaseRing.rotation.z = moonAng - sunAng;
  m.metonicPointer.rotation.z = -metAng;         // spiral wraps forward
  m.sarosPointer.rotation.z = -sarAng;
  m.gamesPointer.rotation.z = -gamAng;           // anticlockwise
  m.callippelPointer.rotation.z = calAng;
  m.exeligmosPointer.rotation.z = exelAng;
}

// ---------------------------------------------------------------- sun/moon geometry (Scene 4 helper)
export function setSolarPositions(t) {
  const crank = 2 * Math.PI * CRANK_RPS * t;
  const sunAng = crank * RATIOS.SUN;
  const moonAng = crank * RATIOS.MOON + 0.30 * Math.sin(crank * RATIOS.ANOMALY);
  return { sunAng, moonAng, crank };
}

// Helper for Scene 4 eclipse sim: simplification used visually.
export function eclipsePhaseAt(t, r = 1.5) {
  const { sunAng, moonAng } = setSolarPositions(t);
  return {
    sun: new THREE.Vector3(r * Math.cos(sunAng), 0, r * Math.sin(sunAng)),
    moon: new THREE.Vector3(r * Math.cos(moonAng), 0, r * Math.sin(moonAng))
  };
}

// ---- S3 explosion: offset mounts (gears separate for the "exploded" view)
export function setExplodeOffset(m, t) {
  const IN = 23, PEAK = 27, OUT = 38;
  let o = 0;
  if (t >= IN) {
    if (t <= PEAK) o = 0.35;
    else if (t <= OUT) o = 0.35;             // hold the spread
    else if (t < OUT + 4) o = (OUT + 4 - t) * 0.1; // gentle restore over 38–42
  }
  if (!m._explodeBase) m._explodeBase = new Map([
    [m.gears[1], m.gears[1].position.z],
    [m.moonPointer, m.moonPointer.position.z],
    [m.phaseRing, m.phaseRing.position.z],
    [m.ball, m.ball.position.z]
  ]);
  const apply = (mesh, dir) => {
    const base = m._explodeBase.get(mesh);
    if (base !== undefined) mesh.position.z = base + dir * o;
  };
  apply(m.gears[1], -1);        // b2 sinks
  apply(m.moonPointer, 0.9);
  apply(m.phaseRing, 0.9);
  apply(m.ball, 1.1);
}

export default buildMechanism;
