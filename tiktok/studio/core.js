import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const W = 1080, H = 1920;
const id = new URLSearchParams(location.search).get('v') || 'lock';
const out = document.getElementById('out'), g = out.getContext('2d');
const [ep, timing] = await Promise.all([`../episodes/${id}.json`, `../build/${id}.timing.json`].map(u => fetch(u).then(r => r.json())));
await document.fonts.load('800 90px Archivo');

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.localClippingEnabled = true;
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

// ---- helpers shared by every scene
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ramp = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k;
const rand = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const line = i => timing.lines[i].s;
// time at which a word is spoken, e.g. at(3, 'wrong')
const at = (i, word) => {
  const L = timing.lines[i], w = timing.words.find(w => w.s >= L.s - .01 && w.s < L.e && w.w.toLowerCase().startsWith(word));
  if (!w) throw new Error(`"${word}" is not in line ${i} of ${id}`);
  return w.s;
};
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .6, ...o });
const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const box = (w, h, d, m, x, y, z, r = 0) => mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), m, x, y, z);
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const sun = (scene, x, y, z, i, size, color = 0xffffff) => { const l = new THREE.DirectionalLight(color, i); l.position.set(x, y, z); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); const c = l.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = .1; c.far = 400; l.shadow.normalBias = .03; scene.add(l, l.target); return l; };
// camera path: keys are [time, [camera xyz], [target xyz], fov]; `cut:true` as 5th item jumps
const v = new THREE.Vector3();
function fly(camera, keys, t) {
  let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
  const a = keys[i], b = keys[i + 1] && !keys[i + 1][4] ? keys[i + 1] : a, k = a === b ? 0 : ramp(t, a[0], b[0]);
  camera.position.set(...a[1].map((x, j) => mix(x, b[1][j], k)));
  v.set(...a[2].map((x, j) => mix(x, b[2][j], k)));
  camera.fov = mix(a[3], b[3], k); camera.updateProjectionMatrix(); camera.lookAt(v);
}
const labels = [];
const label = (text, pos, alpha = 1, o = {}) => alpha > .01 && labels.push({ text, pos: Array.isArray(pos) ? new THREE.Vector3(...pos) : pos, alpha, ...o });

const camera = new THREE.PerspectiveCamera(35, W / H, .05, 900);
camera.setViewOffset(W, H, 0, 130, W, H); // sit the subject above the captions
const kit = { THREE, env, renderer, camera, clamp, ramp, mix, rand, line, at, mat, mesh, box, canvasTex, sun, fly, label, RoundedBoxGeometry, dur: timing.duration };
const show = (await import(`./scenes/${id}.js`)).default(kit);

// ---- captions: 2 to 4 words at a time, spoken word in yellow
const groups = []; { let cur = [];
  for (const w of timing.words) {
    if (cur.length && [...cur, w].map(x => x.w).join(' ').length > 15) { groups.push(cur); cur = []; }
    cur.push(w); if (w.end || /,$/.test(w.w) || cur.length === 4) { groups.push(cur); cur = []; }
  }
  groups.forEach((q, i) => { q.s = q[0].s; q.e = Math.min(groups[i + 1] ? groups[i + 1][0].s : 1e9, q.at(-1).e + .3); }); }
const font = (px, wdth = 'expanded', wt = 800) => { g.font = `${wt} ${px}px Archivo`; g.fontStretch = wdth; };
function captions(t) {
  const q = groups.find(q => t >= q.s && t < q.e); if (!q) return;
  let px = 84; font(px); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  const rows = [[]]; let x = 0;
  for (const w of q) { const m = g.measureText(w.w + ' ').width; if (x + m > 860 && rows.at(-1).length) { rows.push([]); x = 0; } rows.at(-1).push([w, m]); x += m; }
  rows.forEach((r, i) => {
    let x = (W - 30 - r.reduce((s, a) => s + a[1], 0) + g.measureText(' ').width) / 2; const y = 1370 + i * 96;
    for (const [w, m] of r) { g.lineWidth = 20; g.strokeStyle = '#0c1020'; g.strokeText(w.w, x, y); g.fillStyle = t >= w.s && t < w.e + .06 ? '#ffd32a' : '#fff'; g.fillText(w.w, x, y); x += m; }
  });
}
function wrap(text, width) { const rows = ['']; for (const w of text.split(' ')) { const n = (rows.at(-1) + ' ' + w).trim(); if (g.measureText(n).width > width) rows.push(w); else rows[rows.length - 1] = n; } return rows; }
function title(t) {
  const end = show.titleEnd ?? 3.2, a = 1 - ramp(t, end, end + .3); if (a <= 0) return;
  g.save(); g.globalAlpha = a; font(82); g.textAlign = 'left'; g.textBaseline = 'middle';
  const rows = wrap(ep.title, 820);
  rows.forEach((r, i) => { const y = 250 + i * 112, w = g.measureText(r).width; g.fillStyle = '#ffd32a'; g.beginPath(); g.roundRect(70, y - 56, w + 52, 114, 14); g.fill(); });
  rows.forEach((r, i) => { g.fillStyle = '#0c1020'; g.fillText(r, 96, 255 + i * 112); });
  g.restore();
}
function drawLabels() {
  for (const l of labels) {
    v.copy(l.pos).project(camera); if (v.z > 1) continue;
    const x = (v.x + 1) / 2 * W + (l.dx || 0), py = (1 - v.y) / 2 * H;
    let y = Math.max(170, py + (l.dy || 0)); if (y > 1225 && y < 1560) y = 1225; // keep clear of the captions
    g.save(); g.globalAlpha = l.alpha; font(l.size || 44, 'normal', 750); g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(l.text).width / 2 + 24, h = (l.size || 44) * .82, cx = clamp(x, w + 30, W - 30 - w);
    if (l.dx || l.dy) { g.strokeStyle = l.bg || '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, y); g.lineTo(x - (l.dx || 0), py); g.stroke(); g.beginPath(); g.arc(x - (l.dx || 0), py, 9, 0, 7); g.fillStyle = l.bg || '#fff'; g.fill(); }
    g.fillStyle = l.bg || '#fff'; g.beginPath(); g.roundRect(cx - w, y - h, w * 2, h * 2, 12); g.fill();
    g.fillStyle = l.ink || '#0c1020'; g.fillText(l.text, cx, y + 3); g.restore();
  }
}
window.renderAt = (t, clean) => {
  labels.length = 0; show.update(t);
  renderer.render(show.scene, camera);
  g.drawImage(renderer.domElement, 0, 0); drawLabels();
  if (clean === 'cover') title(t); else if (!clean) { show.over?.(g, t); title(t); captions(t); }
};
window.frame = (t, clean) => { window.renderAt(t, clean); return out.toDataURL('image/jpeg', .95).slice(23); };
window.meta = { duration: timing.duration, sfx: show.sfx || [] };
window.ready = true;
if (!navigator.webdriver) { const t0 = performance.now(); (function loop() { window.renderAt((performance.now() - t0) / 1000 % timing.duration); requestAnimationFrame(loop); })(); }
