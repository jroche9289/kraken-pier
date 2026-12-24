// node test.js [hole numbers...] : searches for a line on every hole and checks it can be done within par.
require('./courses.js'); require('./physics.js');
const G = Golf, N = 20;
let bad = 0;
// slopes: a ball left on a steep hill must roll down, and the slope must match the height
{ const o = {}, h = HOLES[0]; G.ground(h, 315, 300, o); const num = (G.ground(h, 316, 300) - G.ground(h, 314, 300)) / 2;
  const w = G.makeWorld(h); w.x = 315; w.mode = 'roll'; for (let i = 0; i < 1200; i++) G.step(w);
  if (Math.abs(o.gx - num) > .01 || w.x > 260) { bad++; console.log('slope check failed', o.gx, num, w.x); } }
const pick = process.argv.slice(2).map(Number);
// the course of the day: no repeats, and a fresh front nine every day
if (!pick.length) for (let d = 20000; d < 20400; d++) {
  const a = courseFor(d).map(x => x.id), b = courseFor(d + 1).map(x => x.id);
  if (new Set(a).size !== HOLES.length || a.slice(0, 9).some(x => b.slice(0, 9).includes(x)) || JSON.stringify(courseFor(d)) !== JSON.stringify(courseFor(d))) { bad++; console.log('daily course failed', d); break; }
}
// mirrored holes must be exact mirrors
HOLES.forEach((h, i) => { const m = holeFor(i, true); for (let k = 0; k < 200; k++) { const x = 60 + k * 4.4, y = 70 + k * 37 % 460; if (Math.abs(G.ground(h, x, y) - G.ground(m, x, 600 - y)) > .001) { bad++; console.log('mirror failed', h.name); break; } }
  const p = G.makeWorld(h), q = G.makeWorld(m); G.shoot(p, .3, .6); G.shoot(q, -.3, .6); for (let k = 0; k < 480; k++) { G.step(p); G.step(q); } if (Math.hypot(p.x - q.x, p.y - 600 + q.y) > .5) { bad++; console.log('mirror roll failed', h.name, p.x - q.x, p.y - 600 + q.y); } });
HOLES.forEach((h, hi) => {
  if (pick.length && !pick.includes(hi + 1)) return;
  // walking distance to the cup, on a coarse grid
  const key = (i, j) => i * 100 + j, dist = new Map(), w0 = G.makeWorld(h);
  const ok = (i, j) => { const x = i * N, y = j * N;
    return G.legal(w0, x, y) && !w0.st.some(c => { const dx = c.bx - c.ax, dy = c.by - c.ay, l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((x - c.ax) * dx + (y - c.ay) * dy) / l)) : 0; return Math.hypot(x - c.ax - dx * u, y - c.ay - dy * u) < c.r + 5; }); };
  const q = [[Math.round(h.cup[0] / N), Math.round(h.cup[1] / N)]]; dist.set(key(...q[0]), 0);
  for (let n = 0; n < q.length; n++) { const [i, j] = q[n], d = dist.get(key(i, j));
    const nb = [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]];
    for (const p of h.pipes || []) if (Math.hypot(i * N - p.b[0], j * N - p.b[1]) < N) nb.push([Math.round(p.a[0] / N), Math.round(p.a[1] / N)]);
    for (const [a, b] of nb) if (!dist.has(key(a, b)) && ok(a, b)) { dist.set(key(a, b), d + 1); q.push([a, b]); } }
  const geo = w => { let m = 999; const i = Math.round(w.x / N), j = Math.round(w.y / N); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) m = Math.min(m, dist.get(key(i + a, j + b)) ?? 999); return m; };
  let beam = [{ x: h.tee[0], y: h.tee[1], t: 0 }], done = 0, aces = 0, tries = 0, ms = 0;
  for (let s = 1; s <= 7 && !done; s++) {
    const next = [];
    for (const b of beam) for (let a = 0; a < 120; a++) for (const p of [.12, .25, .4, .6, .8, 1]) {
      const w = G.makeWorld(h, b.t); w.x = b.x; w.y = b.y; let wet = 0, n = 0;
      G.shoot(w, a * Math.PI / 60, p);
      while ((w.mode !== 'rest' && w.mode !== 'sunk') && n++ < 240 * 30) G.step(w, e => { if (e === 'splash') wet = 1; });
      if (!isFinite(w.x) || n >= 7200) { bad++; console.log('stuck', h.name, a, p, w.mode); }
      ms = Math.max(ms, n / 240); tries++;
      if (w.mode === 'sunk') { done = s; if (s === 1) aces++; } else if (!wet) next.push({ x: w.x, y: w.y, t: w.t, d: geo(w) });
    }
    next.sort((a, b) => a.d - b.d); beam = next.slice(0, 5);
  }
  if (!done || done > h.par) bad++;
  console.log(hi + 1, h.name, '| par', h.par, '| best found', done, '| aces', aces + '/720', '| longest roll', ms.toFixed(1) + 's');
});
console.log(bad ? 'FAILED ' + bad : 'all holes OK'); process.exit(bad ? 1 : 0);
