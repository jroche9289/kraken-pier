// Draws a hole from above: used for the hole cards, for the turf texture of the 3D view, and as
// the whole game if a browser has no WebGL. Static scenery is painted once to an offscreen canvas; moving parts every frame.
{
  const TAU = Math.PI * 2, { CURB, BALL, CUP, moverShapes } = Golf;
  const C = { sea: '#0c8390', deep: '#0a6d7b', foam: '#bdf0e6', wood: '#c98a52', wood2: '#b87842', pile: '#7a4a2b', felt: '#2fa56b', felt2: '#36b176', white: '#fffaf0', red: '#e23d3d', yellow: '#ffcc33', ink: '#08303a' };
  const BALLS = ['#ffffff', '#ffd84a', '#ff9a86', '#8fdcff'];

  function fit(W, H, pad = [0, 0, 0, 0]) {
    const w = W - pad[1] - pad[3], h = H - pad[0] - pad[2], rot = h > w * 1.05, a = rot ? 600 : 1000, b = rot ? 1000 : 600;
    const s = Math.min(w / a, h / b), ox = pad[3] + (w - a * s) / 2, oy = pad[0] + (h - b * s) / 2;
    return { W, H, s, rot, ox, oy };
  }
  const apply = (g, v, dpr) => v.rot ? g.setTransform(0, -v.s * dpr, v.s * dpr, 0, v.ox * dpr, (v.oy + 1000 * v.s) * dpr) : g.setTransform(v.s * dpr, 0, 0, v.s * dpr, v.ox * dpr, v.oy * dpr);
  const toWorld = (v, x, y) => v.rot ? [1000 - (y - v.oy) / v.s, (x - v.ox) / v.s] : [(x - v.ox) / v.s, (y - v.oy) / v.s];
  const dirToWorld = (v, dx, dy) => v.rot ? [-dy / v.s, dx / v.s] : [dx / v.s, dy / v.s];

  const path = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  const disc = (g, x, y, r, f) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f; g.fill(); };
  const ell = (g, e, k = 1) => { g.beginPath(); g.ellipse(e[0], e[1], e[2] * k, e[3] * k, 0, 0, TAU); };
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  function curb(g, p) {
    g.lineJoin = 'round'; path(g, p);
    g.strokeStyle = 'rgba(8,48,58,.35)'; g.lineWidth = CURB * 2 + 5; g.stroke();
    g.strokeStyle = C.white; g.lineWidth = CURB * 2; g.stroke();
    g.strokeStyle = C.red; g.lineWidth = CURB * 2; g.setLineDash([22, 22]); g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 3; g.stroke();
  }

  function decor(g, k, x, y, a) {
    g.save(); g.translate(x, y); g.rotate(a);
    if (k === 0) { // rowboat
      g.fillStyle = 'rgba(4,50,60,.35)'; g.beginPath(); g.ellipse(6, 9, 52, 24, 0, 0, TAU); g.fill();
      const hull = s => { g.beginPath(); g.moveTo(52 * s, 0); g.quadraticCurveTo(10, 30 * s, -46 * s, 19 * s); g.lineTo(-46 * s, -19 * s); g.quadraticCurveTo(10, -30 * s, 52 * s, 0); };
      hull(1); g.fillStyle = C.white; g.fill(); hull(.8); g.fillStyle = C.wood; g.fill();
      g.fillStyle = C.pile; g.fillRect(-24, -15, 9, 30); g.fillRect(6, -14, 9, 28);
      g.strokeStyle = C.yellow; g.lineWidth = 4; g.beginPath(); g.moveTo(-8, 6); g.lineTo(-26, 48); g.moveTo(-8, -6); g.lineTo(-26, -48); g.stroke();
    } else if (k === 1) { // life ring
      disc(g, 4, 6, 25, 'rgba(4,50,60,.35)'); g.lineWidth = 13; g.strokeStyle = C.white; g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.stroke();
      g.strokeStyle = C.red; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, 18, i * TAU / 4, i * TAU / 4 + .7); g.stroke(); }
    } else { // turtle
      g.fillStyle = 'rgba(4,50,60,.35)'; g.beginPath(); g.ellipse(5, 8, 30, 24, 0, 0, TAU); g.fill();
      g.fillStyle = '#8fc25a'; for (const [u, v, r] of [[20, 20, .7], [20, -20, -.7], [-20, 17, 2.4], [-20, -17, -2.4], [32, 0, 0]]) { g.beginPath(); g.ellipse(u, v, 13, 7, r, 0, TAU); g.fill(); }
      g.beginPath(); g.ellipse(0, 0, 28, 23, 0, 0, TAU); g.fillStyle = '#a5672f'; g.fill(); g.beginPath(); g.ellipse(-2, -3, 21, 16, 0, 0, TAU); g.fillStyle = '#c98a52'; g.fill();
    }
    g.restore();
  }

  // Arrows that point downhill, stronger where it is steeper.
  function hillArt(g, hole, shade) {
    const o = {};
    if (shade) for (let x = 0; x < 1000; x += 10) for (let y = 0; y < 600; y += 10) { Golf.ground(hole, x + 5, y + 5, o); const k = (-o.gx - o.gy) * .55; if (Math.abs(k) > .02) { g.fillStyle = k < 0 ? `rgba(255,255,255,${Math.min(.3, -k)})` : `rgba(4,50,40,${Math.min(.34, k)})`; g.fillRect(x, y, 10.5, 10.5); } }
    g.lineWidth = 4; g.lineCap = g.lineJoin = 'round';
    for (let x = 40; x < 1000; x += 40) for (let y = 40; y < 600; y += 40) {
      Golf.ground(hole, x, y, o); const s = Math.hypot(o.gx, o.gy); if (s < .1 || Math.hypot(x - hole.cup[0], y - hole.cup[1]) < 34) continue;
      g.save(); g.translate(x, y); g.rotate(Math.atan2(-o.gy, -o.gx)); g.strokeStyle = `rgba(255,255,255,${Math.min(.75, .15 + s)})`; g.beginPath(); g.moveTo(-5, -8); g.lineTo(4, 0); g.lineTo(-5, 8); g.stroke(); g.restore();
    }
  }
  function sandArt(g, hole, r) { for (const s of hole.sand || []) { ell(g, s, 1.07); g.fillStyle = '#d9b36c'; g.fill(); ell(g, s); g.fillStyle = '#f2d798'; g.fill(); g.fillStyle = '#d9b36c'; for (let i = 0; i < 40; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .88; g.fillRect(s[0] + Math.cos(a) * d * s[2], s[1] + Math.sin(a) * d * s[3], 3, 2); } } }
  function teeArt(g, hole) { const [tx, ty] = hole.tee; g.fillStyle = 'rgba(8,48,58,.55)'; g.beginPath(); g.rect(tx - 26, ty - 26, 52, 52); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.stroke(); }

  function buildStatic(hole, v, dpr, seed) {
    const c = document.createElement('canvas'); c.width = Math.max(1, v.W * dpr); c.height = Math.max(1, v.H * dpr);
    const g = c.getContext('2d'), r = rng(seed * 977 + 13);
    g.fillStyle = C.sea; g.fillRect(0, 0, c.width, c.height); apply(g, v, dpr);
    const near = (x, y) => { let m = 1e9; for (const p of hole.felt) { if (Golf.inside(p, x, y)) return 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u)); }); } return m; };
    g.fillStyle = C.deep; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(-500 + r() * 2000, -400 + r() * 1400, 90 + r() * 160, 26 + r() * 40, 0, 0, TAU); g.fill(); }
    // deck: shadow on water, piles, planks
    g.save(); g.translate(14, 22); g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = 'rgba(4,50,60,.45)'; g.lineWidth = 62; hole.felt.forEach(p => { path(g, p); g.fill(); g.stroke(); }); g.restore();
    g.lineJoin = 'miter'; g.strokeStyle = C.pile; g.lineWidth = 64; hole.felt.forEach(p => { path(g, p); g.stroke(); });
    const pl = document.createElement('canvas'); pl.width = 120; pl.height = 48; const q = pl.getContext('2d');
    q.fillStyle = C.wood; q.fillRect(0, 0, 120, 48); q.fillStyle = C.wood2; q.fillRect(0, 24, 120, 24); q.fillStyle = 'rgba(80,42,18,.55)'; q.fillRect(0, 0, 120, 2); q.fillRect(0, 24, 120, 2); q.fillRect(40, 0, 2, 24); q.fillRect(100, 24, 2, 24);
    g.strokeStyle = g.createPattern(pl, 'repeat'); g.lineWidth = 58; hole.felt.forEach(p => { path(g, p); g.stroke(); });
    hole.felt.forEach(p => {
      g.save(); path(g, p); g.clip(); g.fillStyle = C.felt; g.fillRect(-50, -50, 1100, 700); g.fillStyle = C.felt2; for (let x = 0; x < 1000; x += 80) g.fillRect(x, 0, 40, 600); hillArt(g, hole, true);
      // light comes from the top left, so curbs shade the felt below and to the right
      g.translate(9, 11); path(g, p); g.strokeStyle = 'rgba(6,60,40,.28)'; g.lineWidth = CURB * 2; g.stroke(); g.restore();
    });
    sandArt(g, hole, r);
    for (const w of hole.water || []) { ell(g, w, 1.06); g.fillStyle = '#e9d7ac'; g.fill(); ell(g, w); g.fillStyle = '#0b6f86'; g.fill(); g.save(); ell(g, w); g.clip(); g.translate(5, 9); ell(g, w); g.fillStyle = '#1a9db0'; g.fill(); g.restore(); }
    for (const w of hole.whirls || []) { const k = g.createRadialGradient(w.x, w.y, 15, w.x, w.y, w.r); k.addColorStop(0, 'rgba(6,70,92,1)'); k.addColorStop(.45, 'rgba(20,140,165,.75)'); k.addColorStop(1, 'rgba(60,190,190,.12)'); disc(g, w.x, w.y, w.r, k); }
    for (const b of hole.belts || []) { g.fillStyle = '#1a8fa8'; g.fillRect(b.x, b.y, b.w, b.h); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.strokeRect(b.x, b.y, b.w, b.h); }
    // tee mat
    teeArt(g, hole);
    for (const p of hole.pipes || []) {
      disc(g, ...p.b, 21, 'rgba(8,48,58,.3)'); disc(g, ...p.b, 17, p.c); disc(g, ...p.b, 11, '#123a3a');
      const [x, y] = p.b; g.save(); g.translate(x, y); g.rotate(p.dir); g.fillStyle = p.c; g.beginPath(); g.moveTo(38, 0); g.lineTo(25, -9); g.lineTo(25, 9); g.fill(); g.restore();
      disc(g, p.a[0] + 4, p.a[1] + 5, 25, 'rgba(8,48,58,.3)'); disc(g, ...p.a, 25, p.c); disc(g, p.a[0] - 2, p.a[1] - 2, 20, 'rgba(255,255,255,.35)'); disc(g, ...p.a, 17, '#0a2529');
    }
    for (const b of hole.blocks || []) {
      g.save(); g.translate(9, 12); path(g, b); g.fillStyle = 'rgba(6,60,40,.35)'; g.fill(); g.restore();
      path(g, b); g.fillStyle = g.createPattern(pl, 'repeat'); g.fill(); curb(g, b);
    }
    hole.felt.forEach(p => curb(g, p));
    for (const [x, y, rad] of hole.posts || []) { disc(g, x + 6, y + 8, rad, 'rgba(6,60,40,.4)'); disc(g, x, y, rad, C.pile); disc(g, x - rad * .1, y - rad * .1, rad * .8, C.wood); g.strokeStyle = C.white; g.lineWidth = rad * .2; g.beginPath(); g.arc(x, y, rad * .88, 0, TAU); g.stroke(); disc(g, x - rad * .2, y - rad * .2, rad * .3, '#dfa66e'); }
    // cup
    const [cx, cy] = hole.cup; disc(g, cx, cy, CUP + 3, 'rgba(255,255,255,.85)'); disc(g, cx, cy, CUP, '#06262c'); disc(g, cx + 2, cy + 3, CUP - 4, '#0f3f46');
    const put = []; for (let i = 0, n = 0; i < 300 && n < 6; i++) { const x = -250 + r() * 1500, y = -150 + r() * 900; if (near(x, y) > 95 && put.every(p => Math.hypot(p[0] - x, p[1] - y) > 210)) { decor(g, n % 3, x, y, r() * TAU); put.push([x, y]); n++; } }
    const glints = []; for (let i = 0; i < 260 && glints.length < 60; i++) { const x = -500 + r() * 2000, y = -400 + r() * 1400; if (near(x, y) > 62 && put.every(p => Math.hypot(p[0] - x, p[1] - y) > 80)) glints.push([x, y, r() * TAU, 12 + r() * 22]); }
    return { canvas: c, glints };
  }

  function crab(g, x, y, r, t) {
    g.save(); g.translate(x, y); g.fillStyle = 'rgba(6,60,40,.35)'; g.beginPath(); g.ellipse(6, 9, r * 1.15, r * .85, 0, 0, TAU); g.fill();
    g.strokeStyle = '#b52a2a'; g.lineWidth = 4; g.lineCap = 'round';
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const k = Math.sin(t * 14 + i * 2) * 3; g.beginPath(); g.moveTo(s * r * .6, i * 7 - 3); g.lineTo(s * (r + 5), i * 9 - 5 + k); g.stroke(); }
    for (const s of [-1, 1]) { const o = .35 + .25 * Math.sin(t * 6); g.fillStyle = C.red; g.beginPath(); g.moveTo(s * r * .85, -r * .85); g.arc(s * r * .85, -r * .85, 9, -Math.PI / 2 + o, -Math.PI / 2 - o + TAU); g.fill(); }
    g.fillStyle = C.red; g.beginPath(); g.ellipse(0, 0, r, r * .8, 0, 0, TAU); g.fill(); g.fillStyle = '#ff6b5c'; g.beginPath(); g.ellipse(-3, -4, r * .66, r * .42, 0, 0, TAU); g.fill();
    for (const s of [-6, 6]) { disc(g, s, -r * .62, 5, C.white); disc(g, s + 1, -r * .66, 2.4, C.ink); }
    g.restore();
  }
  function log(g, c, half) {
    g.lineCap = 'round'; const line = (dx, dy, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(c.ax + dx, c.ay + dy); g.lineTo(c.bx + dx, c.by + dy); g.stroke(); };
    line(7, 9, 24, 'rgba(6,60,40,.38)'); line(0, 0, 24, C.pile); line(half[0] ? 0 : -2, half[0] ? -2 : 0, 15, '#a5672f'); disc(g, c.ax, c.ay, 7, '#e3b47d'); disc(g, c.bx, c.by, 7, '#e3b47d');
  }
  function jelly(g, x, y, r, t) {
    const k = r + Math.sin(t * 5) * 1.5; disc(g, x + 7, y + 10, k, 'rgba(6,60,40,.35)'); disc(g, x, y, k, '#ff7ec1'); disc(g, x, y, k * .72, '#ffa9d8'); g.fillStyle = '#ff7ec1'; for (let i = 0; i < 4; i++) disc(g, x + Math.cos(i * TAU / 4 + t) * k * .36, y + Math.sin(i * TAU / 4 + t) * k * .36, k * .2, '#ff5aae'); disc(g, x - k * .35, y - k * .45, k * .14, '#fff');
  }
  function mill(g, m, t) {
    for (const sh of [1, 0]) for (let i = 0; i < m.n; i++) {
      g.save(); g.translate(m.x + sh * 9, m.y + sh * 13); g.rotate(m.spin * t + i * TAU / m.n);
      if (sh) { g.fillStyle = 'rgba(6,60,40,.32)'; g.fillRect(0, -6, m.len + 5, 26); }
      else {
        g.fillStyle = i % 2 ? C.white : C.yellow; g.fillRect(24, 3, m.len - 22, 17); g.strokeStyle = 'rgba(8,48,58,.35)'; g.lineWidth = 1.5; g.strokeRect(24, 3, m.len - 22, 17);
        for (let x = 36; x < m.len; x += 13) { g.beginPath(); g.moveTo(x, 3); g.lineTo(x, 20); g.stroke(); }
        g.strokeStyle = C.pile; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(m.len, 0); g.stroke();
      }
      g.restore();
    }
    disc(g, m.x, m.y, m.r0, C.red); disc(g, m.x - 2, m.y - 2, m.r0 * .7, '#ff6b5c'); disc(g, m.x, m.y, 6, C.white);
  }
  function kraken(g, m, t, ball) {
    const arm = (off, col, w) => {
      for (let i = 0; i < m.n; i++) {
        const a = m.spin * t + i * TAU / m.n; g.save(); g.translate(m.x + off, m.y + off * 1.3); g.rotate(a); g.fillStyle = col; const T = [], B = [];
        for (let k = 0; k <= 16; k++) { const u = k / 16, x = 30 + u * (m.len - 26), y = Math.sin(u * 7 - t * 3 + i) * 5 * u, h = (w + 9) * (1 - u) + w * .85 * u; T.push([x, y - h]); B.unshift([x, y + h]); }
        path(g, T.concat(B)); g.fill(); const e = T[16]; disc(g, e[0], (e[1] + B[0][1]) / 2, w * .85, col);
        if (!off) { g.fillStyle = '#ffb3a0'; for (let k = 3; k < 16; k += 2) { const u = k / 16; disc(g, 30 + u * (m.len - 26), Math.sin(u * 7 - t * 3 + i) * 5 * u + 4, 4.6 - 2 * u, '#ffb3a0'); } }
        g.restore();
      }
    };
    arm(9, 'rgba(6,60,40,.35)', m.w); disc(g, m.x + 9, m.y + 13, m.r0, 'rgba(6,60,40,.35)');
    arm(0, '#8f3fb0', m.w);
    disc(g, m.x, m.y, m.r0, '#8f3fb0'); disc(g, m.x - m.r0 * .12, m.y - m.r0 * .15, m.r0 * .76, '#a955c9'); disc(g, m.x - m.r0 * .3, m.y - m.r0 * .48, m.r0 * .15, '#c987e0');
    const z = m.r0 / 58, a = Math.atan2(ball.y - m.y, ball.x - m.x), blink = t % 4 < .14;
    g.save(); g.translate(m.x, m.y); g.scale(z, z); for (const s of [-21, 21]) { g.beginPath(); g.ellipse(s, 4, 14, blink ? 2 : 16, 0, 0, TAU); g.fillStyle = C.white; g.fill(); if (!blink) disc(g, s + Math.cos(a) * 6, 4 + Math.sin(a) * 7, 7, C.ink); }
    g.strokeStyle = C.ink; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(0, 24, 11, .3, Math.PI - .3); g.stroke(); g.restore();
  }

  // s: {world, ball, aim:{ang,p,show}, fx, pulses, color}
  function draw(g, v, dpr, st, w, s) {
    const h = w.hole, t = w.t;
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(st.canvas, 0, 0); apply(g, v, dpr);
    g.lineCap = 'round'; g.strokeStyle = C.foam; g.lineWidth = 3;
    for (const [x, y, p, l] of st.glints) { const a = Math.sin(t * 1.3 + p); if (a < 0) continue; g.globalAlpha = a * .55; g.beginPath(); g.moveTo(x - l, y); g.quadraticCurveTo(x - l / 2, y - 6, x, y); g.quadraticCurveTo(x + l / 2, y - 6, x + l, y); g.stroke(); }
    g.globalAlpha = 1;
    for (const e of h.water || []) { g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; for (let i = 0; i < 2; i++) { const u = (t * .25 + i / 2) % 1; g.globalAlpha = 1 - u; ell(g, e, .2 + u * .7); g.stroke(); } g.globalAlpha = 1; }
    for (const b of h.belts || []) {
      g.save(); g.beginPath(); g.rect(b.x, b.y, b.w, b.h); g.clip(); g.strokeStyle = 'rgba(214,250,244,.85)'; g.lineWidth = 6; g.lineJoin = 'round';
      const hor = !!b.f[0], d = Math.sign(b.f[0] || b.f[1]), off = (t * 90) % 46;
      g.translate(b.x + b.w / 2, b.y + b.h / 2); g.rotate(hor ? (d > 0 ? 0 : Math.PI) : d * Math.PI / 2); const L = (hor ? b.w : b.h) / 2, S = (hor ? b.h : b.w) / 2;
      for (const y of [-S / 2, S / 2]) for (let x = -L - 46 + off; x < L + 46; x += 46) { g.beginPath(); g.moveTo(x - 9, y - 12); g.lineTo(x + 4, y); g.lineTo(x - 9, y + 12); g.stroke(); }
      g.restore();
    }
    for (const q of h.whirls || []) {
      g.strokeStyle = 'rgba(225,255,250,.75)'; g.lineWidth = 4;
      for (let i = 0; i < 4; i++) { g.beginPath(); for (let k = 0; k <= 30; k++) { const u = k / 30, r = 18 + u * (q.r - 24), a = q.s * (t * 2.4 - u * 3.4) + i * TAU / 4; k ? g.lineTo(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r) : g.moveTo(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r); } g.stroke(); }
      disc(g, q.x, q.y, 18, '#042f3c');
    }
    (h.bumpers || []).forEach(([x, y, r], i) => {
      const k = Math.max(0, 1 - (t - (s.pulses?.[i] ?? -9)) * 4), R = r + k * 6; disc(g, x + 7, y + 10, R, 'rgba(6,60,40,.38)');
      disc(g, x, y, R, i % 2 ? C.red : '#ff8a2b'); g.strokeStyle = C.white; g.lineWidth = R * .26; g.beginPath(); g.arc(x, y, R * .66, 0, TAU); g.stroke(); disc(g, x, y, R * .3, k ? '#fff' : C.yellow);
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, R - 4, 3.5, 4.6); g.stroke();
    });
    // aim guide
    if (s.aim?.show && w.mode === 'rest') {
      const { ang, p } = s.aim, dx = Math.cos(ang), dy = Math.sin(ang), hot = p > .75 ? '#ff5a4a' : p > .4 ? C.yellow : '#fff';
      const pts = s.path || [];
      for (let i = 1; i <= pts.length; i++) { const [x, y] = pts[i - 1]; disc(g, x, y, Math.max(2, 5 - i * .18), 'rgba(8,48,58,.45)'); disc(g, x, y, Math.max(1.4, 3.8 - i * .15), hot); }
      g.lineWidth = 6; g.strokeStyle = 'rgba(8,48,58,.45)'; g.beginPath(); g.arc(w.x, w.y, 24, 0, TAU); g.stroke();
      g.strokeStyle = hot; g.beginPath(); g.arc(w.x, w.y, 24, ang + Math.PI - p * Math.PI, ang + Math.PI + p * Math.PI); g.stroke();
      g.save(); g.translate(w.x, w.y); g.rotate(ang); const b = -16 - p * 34; g.fillStyle = 'rgba(8,48,58,.3)'; g.fillRect(b - 6, -10, 11, 30); g.fillStyle = '#dfe7e6'; g.fillRect(b - 9, -15, 10, 30); g.fillStyle = C.red; g.fillRect(b - 9, -4, 10, 8); g.restore();
    } else if (w.mode === 'rest') { const k = (t * .8) % 1; g.strokeStyle = `rgba(255,255,255,${.7 - k * .7})`; g.lineWidth = 3; g.beginPath(); g.arc(w.x, w.y, 11 + k * 20, 0, TAU); g.stroke(); }
    if (w.mode === 'rest' || w.mode === 'roll') { disc(g, w.x + 4, w.y + 6, BALL, 'rgba(6,50,40,.4)'); disc(g, w.x, w.y, BALL, s.color || '#fff'); disc(g, w.x + 2, w.y + 2.5, BALL * .62, 'rgba(8,48,58,.12)'); disc(g, w.x - 3, w.y - 3, 2.4, '#fff'); }
    for (const m of h.movers || []) { if (m.k === 'crab') { const c = moverShapes(m, t)[0]; crab(g, c.ax, c.ay, m.r, t); } else if (m.k === 'log') log(g, moverShapes(m, t)[0], m.half); else if (m.k === 'jelly') { const c = moverShapes(m, t)[0]; jelly(g, c.ax, c.ay, m.r, t); } else if (m.k === 'mill') mill(g, m, t); else kraken(g, m, t, w); }
    // flag, always upright on screen
    const [cx, cy] = h.cup; g.save(); g.translate(cx, cy); if (v.rot) g.rotate(Math.PI / 2); g.strokeStyle = 'rgba(6,60,40,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(30, 22); g.stroke(); g.strokeStyle = C.white; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -66); g.stroke();
    const f = Math.sin(t * 4) * 4; g.fillStyle = C.red; g.beginPath(); g.moveTo(1, -66); g.quadraticCurveTo(20, -66 + f, 42, -53 + f); g.quadraticCurveTo(20, -46 + f, 1, -40); g.fill(); g.restore();
    for (const p of s.fx || []) { g.globalAlpha = Math.max(0, Math.min(1, p.l * 2)); if (p.ring) { g.strokeStyle = p.c; g.lineWidth = 4; g.beginPath(); g.arc(p.x, p.y, p.ring * (1.1 - p.l), 0, TAU); g.stroke(); } else { g.fillStyle = p.c; g.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); } }
    g.globalAlpha = 1;
  }
  globalThis.Scene = { fit, toWorld, dirToWorld, hillArt, sandArt, teeArt, rng, buildStatic, draw, BALLS, C };
}
