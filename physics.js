// Ball physics. No drawing and no DOM in here, so it also runs in Node (see test.js).
{
  const BALL = 9, CURB = 7, CUP = 15, DT = 1 / 240;
  const inside = (p, x, y) => {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
    return c;
  };
  const inEll = (e, x, y, k = 1) => ((x - e[0]) / e[2]) ** 2 + ((y - e[1]) / e[3]) ** 2 < k * k;
  const edges = p => p.map((a, i) => { const b = p[(i + 1) % p.length]; return { ax: a[0], ay: a[1], bx: b[0], by: b[1], r: CURB, e: .72 }; });
  // Ground height and its slope. Gravity pulls the ball along the slope in step().
  const PULL = 900;
  function ground(h, x, y, out) {
    let z = h.base || 0, gx = 0, gy = 0;
    for (const m of h.hills || []) {
      if (m.ax) {
        if (m.only && (x < m.only[0] || x >= m.only[1])) continue;
        const L = m.to - m.from, u = Math.max(0, Math.min(1, ((m.ax === 'x' ? x : y) - m.from) / L)), s = 6 * u * (1 - u) * m.h / L;
        z += m.h * u * u * (3 - 2 * u); if (m.ax === 'x') gx += s; else gy += s;
      } else {
        const dx = x - m.x, dy = y - m.y, q = 1 - (dx * dx + dy * dy) / (m.r * m.r);
        if (q > 0) { z += m.h * q * q; const s = -4 * m.h * q / (m.r * m.r); gx += s * dx; gy += s * dy; }
      }
    }
    if (out) { out.gx = gx; out.gy = gy; }
    return z;
  }
  const slope = {};
  const speed = p => 70 + 1030 * p;

  // Moving things are circles and capsules whose position depends only on time.
  function moverShapes(m, t) {
    if (m.a) {
      const w = Math.PI * 2 / m.period / 1.4, a = w * t + m.phase * 6.283, u = .5 - .5 * Math.cos(a), du = .5 * Math.sin(a) * w;
      const dx = m.b[0] - m.a[0], dy = m.b[1] - m.a[1], x = m.a[0] + dx * u, y = m.a[1] + dy * u;
      const [hx, hy] = m.half || [0, 0];
      return [{ ax: x - hx, ay: y - hy, bx: x + hx, by: y + hy, r: m.r, e: .8, kick: m.k === 'jelly' ? 330 : 0, vx: dx * du, vy: dy * du, w: 0, cx: x, cy: y }];
    }
    const out = [{ ax: m.x, ay: m.y, bx: m.x, by: m.y, r: m.r0, e: .7, vx: 0, vy: 0, w: 0, cx: m.x, cy: m.y }];
    for (let i = 0; i < m.n; i++) {
      const a = m.spin * t + i * 6.28319 / m.n;
      out.push({ ax: m.x, ay: m.y, bx: m.x + Math.cos(a) * m.len, by: m.y + Math.sin(a) * m.len, r: m.w, e: .5, vx: 0, vy: 0, w: m.spin, cx: m.x, cy: m.y });
    }
    return out;
  }

  function makeWorld(hole, t = 0) {
    const st = [];
    hole.felt.forEach(p => st.push(...edges(p)));
    (hole.blocks || []).forEach(p => st.push(...edges(p)));
    (hole.posts || []).forEach(([x, y, r]) => st.push({ ax: x, ay: y, bx: x, by: y, r, e: .8 }));
    (hole.bumpers || []).forEach(([x, y, r], i) => st.push({ ax: x, ay: y, bx: x, by: y, r, e: 1, kick: 430, i }));
    const [x, y] = hole.tee;
    return { hole, st, t, x, y, vx: 0, vy: 0, mode: 'rest', timer: 0, roll: 0, mark: [x, y], markT: 0, from: [x, y] };
  }

  function hit(w, c, on) {
    const dx = c.bx - c.ax, dy = c.by - c.ay, l = dx * dx + dy * dy;
    const u = l ? Math.max(0, Math.min(1, ((w.x - c.ax) * dx + (w.y - c.ay) * dy) / l)) : 0;
    const px = c.ax + dx * u, py = c.ay + dy * u;
    let nx = w.x - px, ny = w.y - py;
    const d = Math.hypot(nx, ny) || 1e-6, pen = c.r + BALL - d;
    if (pen <= 0) return false;
    nx /= d; ny /= d;
    w.x += nx * pen; w.y += ny * pen;
    let sx = 0, sy = 0;
    if (c.cx !== undefined) { sx = c.vx - c.w * (py - c.cy); sy = c.vy + c.w * (px - c.cx); }
    const vn = (w.vx - sx) * nx + (w.vy - sy) * ny;
    if (vn < 0) {
      let j = -(1 + c.e) * vn;
      if (c.kick) j = Math.max(j, c.kick - vn);
      w.vx += j * nx; w.vy += j * ny;
      on(c.kick ? 'bumper' : 'wall', { v: -vn, x: px, y: py, i: c.i });
    }
    return true;
  }

  const legal = (w, x, y) => w.hole.felt.some(p => inside(p, x, y)) && !(w.hole.blocks || []).some(p => inside(p, x, y));
  const put = (w, x, y) => { w.x = x; w.y = y; w.vx = w.vy = 0; w.mode = 'rest'; };

  function shoot(w, ang, p) {
    const v = speed(p);
    w.from = [w.x, w.y]; w.vx = Math.cos(ang) * v; w.vy = Math.sin(ang) * v;
    w.mode = 'roll'; w.roll = 0; w.markT = 0; w.mark = [w.x, w.y];
  }

  function step(w, on = () => {}) {
    const h = w.hole; w.t += DT;
    if (w.mode === 'sunk') return;
    if (w.mode === 'splash') { if ((w.timer -= DT) <= 0) { put(w, ...w.from); on('reset'); } return; }
    if (w.mode === 'pipe') {
      if ((w.timer -= DT) <= 0) {
        const p = w.pipe, v = Math.max(260, Math.min(520, w.pv * .8));
        w.x = p.b[0]; w.y = p.b[1]; w.vx = Math.cos(p.dir) * v; w.vy = Math.sin(p.dir) * v; w.mode = 'roll'; on('pipeout', { x: w.x, y: w.y });
      }
      return;
    }
    if (w.mode === 'roll') {
      ground(h, w.x, w.y, slope);
      let fx = -PULL * slope.gx, fy = -PULL * slope.gy, dec = 110;
      for (const b of h.belts || []) if (w.x > b.x && w.x < b.x + b.w && w.y > b.y && w.y < b.y + b.h) { fx += b.f[0]; fy += b.f[1]; }
      for (const q of h.whirls || []) {
        const dx = q.x - w.x, dy = q.y - w.y, d = Math.hypot(dx, dy);
        if (d < 20) return drown(w, on);
        if (d < q.r) { const k = 130 + 420 * (1 - d / q.r), s = 210 * q.s; fx += (dx * k - dy * s) / d; fy += (dy * k + dx * s) / d; }
      }
      for (const s of h.sand || []) if (inEll(s, w.x, w.y)) dec = 900;
      const cx = h.cup[0] - w.x, cy = h.cup[1] - w.y, cd = Math.hypot(cx, cy);
      let v = Math.hypot(w.vx, w.vy);
      if (cd < CUP && v < 560) { w.mode = 'sunk'; on('sunk'); return; }
      if (cd < 28 && v < 220) { fx += cx / cd * 300; fy += cy / cd * 300; }
      w.vx += fx * DT; w.vy += fy * DT; v = Math.hypot(w.vx, w.vy);
      const nv = Math.min(1300, Math.max(0, v - (dec + .55 * v) * DT));
      if (v) { w.vx *= nv / v; w.vy *= nv / v; }
      w.x += w.vx * DT; w.y += w.vy * DT;
      w.roll += DT; w.markT += DT;
      let still = nv < 5 && Math.hypot(fx, fy) <= dec;
      if (w.markT > 2) { if (Math.hypot(w.x - w.mark[0], w.y - w.mark[1]) < 14) still = true; w.mark = [w.x, w.y]; w.markT = 0; }
      if (still || w.roll > 12) { w.vx = w.vy = 0; w.mode = 'rest'; on('rest'); }
    }
    for (const m of h.movers || []) for (const c of moverShapes(m, w.t))
      if (hit(w, c, on) && w.mode === 'rest') { w.mode = 'roll'; w.roll = 0; w.markT = 0; w.mark = [w.x, w.y]; on('nudged'); }
    if (w.mode !== 'roll') return;
    for (const c of w.st) hit(w, c, on);
    for (const e of h.water || []) if (inEll(e, w.x, w.y, .95)) return drown(w, on);
    for (const p of h.pipes || []) if (Math.hypot(p.a[0] - w.x, p.a[1] - w.y) < 17) {
      w.pv = Math.hypot(w.vx, w.vy); w.mode = 'pipe'; w.pipe = p; w.timer = .45; on('pipein', { x: p.a[0], y: p.a[1] }); return;
    }
    // Squeezed out of bounds by a moving obstacle: put it back, no penalty.
    if (!legal(w, w.x, w.y)) { const f = w.squash ? h.tee : w.from; w.squash = !w.squash; put(w, ...f); on('reset'); }
  }
  function drown(w, on) { w.mode = 'splash'; w.timer = .9; on('splash', { x: w.x, y: w.y }); }

  globalThis.Golf = { BALL, CURB, CUP, DT, inside, legal, ground, moverShapes, makeWorld, shoot, step, put };
}
