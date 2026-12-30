// cinematic scene driver — Three.js + GSAP. Deterministic in time (t):
// renderFrame(t) → App.setTime(t) → renderer.render(). This makes headless
// frame capture exact; the same App also drives interactive playback via
// requestAnimationFrame when App.interactive is true.
import * as THREE from 'three';
import {
  buildMechanism, setMechTime, setExplodeOffset, setSolarPositions
} from './mechanism.js';
import { createOverlays } from './overlays.js';

const TOTAL = 90;
export const App = { interactive: false };

// ---- canvas & renderer
const canvas = document.getElementById('mainCanvas');
canvas.width = 1920;
canvas.height = 1080;
export const renderer = new THREE.WebGLRenderer({
  canvas, antialias: true, powerPreference: 'high-performance'
});
renderer.setSize(1920, 1080);
renderer.setPixelRatio(1);
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(52, 1920/1080, 0.05, 40);
camera.position.set(0, -1.2, 1.1);

// ---- light (warm, documentary-grade; ambient so gear faces are never pitch-black)
const light = new THREE.DirectionalLight(0xffe0c0, 1.5);
light.position.set(3, 2, -2);
light.target.position.set(0, 0.1, 0);
light.shadow.mapSize.set(2048, 2048);
light.shadow.camera = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.5, 12);
light.shadow.bias = -0.0004;
light.shadow.normalBias = 0.02;
scene.add(light);
scene.add(light.target);
const ambient = new THREE.AmbientLight(0xffffff, 0.45);
scene.add(ambient);

// ---- noise/caustic decal over the mechanism (compiled GLSL shader)
const caustic = new THREE.Mesh(
  new THREE.PlaneGeometry(1.3, 1.3),
  new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      float noise(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      void main(){
        vec2 q = vUv*12.0;
        float d = noise(q + vec2(uTime*0.11, uTime*0.07));
        float dots = step(0.75, d) * 0.25 + step(0.92, d) * 0.5;
        gl_FragColor = vec4(vec3(0.5,0.45,0.3) + vec3(0.2,0.12,0.05)*dots, 0.35*step(0.75,d));
      }`,
    transparent: true, depthWrite: false
  }), 1);
caustic.rotation.x = Math.PI/2;
caustic.position.set(0, -0.32, 0.02);

// ---- stars (added in Scene 6)
const starField = new THREE.Group('StarField');
function makeStars(n, radius, size, color, lum) {
  const g = new THREE.BufferGeometry();
  const pos = [];
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(
      Math.cos(Math.acos(2*Math.random()-1)) * Math.sqrt(Math.random())*radius,
      0,
      Math.sin(Math.random()*2*Math.PI)*Math.sqrt(Math.random())*radius
    ).setLength(radius*Math.random());
    pos.push(v.x, v.y, v.z);
  }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  const mat = new THREE.PointsMaterial({ color, size, sizeAttenuation: true, transparent: true, opacity: lum });
  return new THREE.Points(g, mat);
}
starField.add(makeStars(900, 2.5, 0.09, 0xffffff, 0.65));
starField.add(makeStars(300, 5.0, 0.05, 0xffffff, 0.8));
starField.position.set(0, -0.2, -2.2);

// ---- sun & moon proxies (Scene 6)
const sunProxy = new THREE.Mesh(
  new THREE.SphereGeometry(0.09, 16, 12),
  new THREE.MeshBasicMaterial({ color: 0xfff2e2 })
);
sunProxy.position.set(0.62, -0.42, -0.9);
const moonProxy = new THREE.Mesh(
  new THREE.SphereGeometry(0.055, 16, 12),
  new THREE.MeshStandardMaterial({ color: 0xd8d0b0, metalness: 0.3, roughness: 0.4 })
);
moonProxy.position.set(0.42, -0.53, -0.1);
const sunHalo = new THREE.Mesh(
  new THREE.RingGeometry(0.13, 0.162, 64),
  new THREE.MeshBasicMaterial({ color: 0xfff6e6, transparent: true, opacity: 0.35 })
);
sunHalo.rotation.x = Math.PI/2;
sunHalo.position.set(sunProxy.position);

// ---- mechanism
const mechanism = buildMechanism();
mechanism.root.add(caustic);
scene.add(mechanism.root);
scene.add(sunProxy); scene.add(moonProxy); scene.add(sunHalo); scene.add(starField);

// ---- discovery props (archaeology artifacts on the seabed, shown in S1–S2)
const props = new THREE.Group('DiscoveryProps');
function archaeoProp(geo, size, color, pos, style = {}) {
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial(
    Object.assign({ color, roughness: 0.85, metalness: 0.25 }, style)));
  m.position.set(pos[0], pos[1], pos[2]);
  m.castShadow = false; m.receiveShadow = false;
  props.add(m);
  return m;
}
// wood fragment (remnant of the case; Fragment F)
archaeoProp(new THREE.BoxGeometry(0.14, 0.014, 0.19), 0, 0x635544, [-0.55, -0.32, 0.15], { color: 0x635544, roughness: 0.95 });
// bronze vase shard
archaeoProp(new THREE.BoxGeometry(0.05, 0.06, 0.11), 0, 0x9a8e78, [-0.35, -0.22, -0.08]);
// statue arm fragment
archaeoProp(new THREE.BoxGeometry(0.03, 0.5, 0.07), 0, 0x7a6f5f, [-0.45, -0.12, 0.0]);
// another bronze fragment
archaeoProp(new THREE.BoxGeometry(0.06, 0.02, 0.04), 0, 0x9a8e78, [0.35, -0.5, 0.06]);
scene.add(props);
function setPropsVisibility(v){ props.visible = v; }

// ---- underwater particles
const UNDERWATER = 30;
const wp = new THREE.BufferGeometry();
{
  const arr = [];
  for (let i = 0; i < UNDERWATER; i++) {
    const x = (Math.random()-0.5)*2.2, y = (Math.random()-0.5)*1.4, z = (Math.random()-0.5)*2.4;
    arr.push(x, y, z);
  }
  wp.setAttribute('position', new THREE.BufferAttribute(new Float32Array(arr), 3));
  wp.setDrawRange(0, UNDERWATER);
}
const wm = new THREE.PointsMaterial({ color: 0xa3b8cc, size: 0.008, sizeAttenuation: true, transparent: true, opacity: 0.5 });
const waterParticles = new THREE.Points(wp, wm);
scene.add(waterParticles);

// ---- overlays
const overlays = createOverlays();

// ---- helpers
function clamp01(x){ return x < 0 ? 0 : x > 1 ? 1 : x; }
function smoothstep(t){ return t<=0?0:t>=1?1:t*t*(3-2*t); }
function sceneOf(t){
  return t < 10 ? 'S1' : t < 23 ? 'S2' : t < 38 ? 'S3' : t < 57 ? 'S4' : t < 73 ? 'S5' : t < 85 ? 'S6' : 'S7';
}

// ---- camera rigs
function camS1(t){
  const x = Math.sin(t*1.2)*0.12, y = -0.5 - 0.35*Math.sin(t*0.8), z = 0.45 + 0.4*Math.sin(t*0.35);
  camera.position.set(x, y, z);
  camera.lookAt(0, -0.2, 0.05);
}
function camS2(t){
  const x = Math.sin(t*0.7)*0.15, y = -1.1, z = 0.4 + 0.15*Math.sin(t*0.25);
  camera.position.set(x, y, z);
  const tt = clamp01((t-10)/4);
  camera.lookAt(lerpVec(new THREE.Vector3(0, -1.4, 0), new THREE.Vector3(-0.5, -0.7, 0.2), smoothstep(tt)));
}
function lerpVec(a,b,t){ return a.clone().addScaledVector(b.clone().sub(a), t); }

function camOrbit(t, r, cy, tilt, turnSpeed, phase){
  const a = turnSpeed*t + phase;
  camera.position.set(r*Math.cos(a), cy + Math.sin(a)*tilt, r*Math.sin(a));
  camera.lookAt(0, -0.18, 0);
  camera.up.set(0,1,0);
}
function camS5(t){
  if (t < 57) camOrbit(t, 1.25, -0.05, 0.08, 1.6, 0);
  else if (t < 68) camOrbit(t, 0.5, -0.3, 0.3, 1.6, Math.PI*0.5); // zoom in on teeth
  else camOrbit(t, 0.75, -0.1, 0.12, 1.6, Math.PI*1.2); // pull back
}
function camS6(t){
  if (t < 82) camOrbit(t, 1.8, -0.3, 0.15, 0.15, 0);
  else if (t < 86) camera.position.set(0.1*Math.sin(t*1.5), -0.05, 2.4);
  else { camera.position.set(0.12, 0.25, 2.6); camera.lookAt(0, -0.18, 0); camera.up.set(0,1,0); }
}
function setCamera(t){
  const s = sceneOf(t);
  if (s === 'S1') camS1(t);
  else if (s === 'S2') camS2(t);
  else if (s === 'S3') camOrbit(t, 1.05, -0.05, 0.08, 0.9, Math.PI*0.3);
  else if (s === 'S4') camOrbit(t, 1.1, -0.03, 0.08, 1.3, 0);
  else if (s === 'S5') camS5(t);
  else if (s === 'S6') camS6(t);
  else { camera.position.set(0, 0.1, 2.7); camera.lookAt(0, -0.18, 0); camera.up.set(0,1,0); }
}

// ---- setTime
export function setAppTime(t){
  t = Math.max(0, Math.min(TOTAL, t));
  const s = sceneOf(t);

  // underwater ambience on (S1–S2)
  const underwater = s === 'S1' || s === 'S2' ? 1 : (s === 'S3' ? smoothstep((t-22.5)/1) : 0);
  waterParticles.traverse(o => { o.visible = underwater > 0.2; });

  // mechanism rotations
  setMechTime(mechanism, t);
  // S3: gears spread apart (exploded view, 25–38 s); reassembles ~42 s
  setExplodeOffset(mechanism, t);

  // discovery props visible during S1–S2 (fade while leaving the seabed)
  setPropsVisibility(t < 22.5);

  // caustic deco: visible in S1–S2, fades in S3
  caustic.visible = underwater > 0.1;

  // sun/moon/stars proxy
  {
    const { sunAng, moonAng } = setSolarPositions(t);
    const R = 0.9, M = 0.62;
    sunProxy.position.set(R*Math.cos(sunAng), -0.42, R*Math.sin(sunAng));
    sunProxy.visible = s === 'S6';
    sunHalo.visible = s === 'S6';
    moonProxy.position.set(M*Math.cos(moonAng*0.4+0.2), -0.55, M*Math.sin(moonAng*0.4+0.2));
    moonProxy.visible = s === 'S6';
    starField.rotation.y += 0.0003*0 + Math.sin(t*0.01)*0.004*(t<85?1:0);
  }

  setCamera(t);
  overlays.set(t);
}

export function renderFrame(t){
  setAppTime(t);
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/jpeg', 0.87);
}

function loop(){
  if (!App.interactive) return;
  setAppTime(Date.now()/1000);
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

// ---- init
App.mechanism = mechanism; App.sunProxy = sunProxy; App.moonProxy = moonProxy;
App.scene = scene; App.camera = camera; App.renderer = renderer; App.light = light;
window.APP_READY = true;
window.App = App;
window.renderFrame = renderFrame;
export default App;
