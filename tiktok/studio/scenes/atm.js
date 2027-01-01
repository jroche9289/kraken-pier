// ATM in profile: customer side at -x, near wall (+z) comes off to show the inside.
export default k => {
  const { THREE, env, camera, ramp, mix, clamp, rand, line, at, mat, mesh, box, sun, fly, label, canvasTex } = k;
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = .7; scene.background = new THREE.Color('#1d49d6');
  sun(scene, -9, 13, 16, 2.3, 13);
  const floor = mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: .28 }), 0, -6.4, 0); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const shell = mat('#eef1f7', { roughness: .5 }), coral = mat('#ff5a3c', { roughness: .7 }), dark = mat('#141a2e', { roughness: .8 }), steel = mat('#c3ccda', { metalness: .9, roughness: .32 }), safeM = mat('#6d7a94', { metalness: .75, roughness: .4 }), tray = mat('#dfe6f3', { roughness: .55 }), yellow = mat('#ffd32a', { roughness: .5 }), rubber = mat('#262c3d', { roughness: .85 });

  // ---- money (made-up design)
  const note = (hi, lo, pale) => canvasTex(760, 336, (c, w, h) => { c.fillStyle = hi; c.fillRect(0, 0, w, h); c.strokeStyle = lo; c.lineWidth = 12; c.strokeRect(20, 20, w - 40, h - 40); c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(w / 2, h / 2, 60 + i * 26, 28 + i * 12, 0, 0, 7); c.stroke(); } c.fillStyle = lo; c.beginPath(); c.arc(w / 2, h / 2, 86, 0, 7); c.fill(); c.fillStyle = pale; c.font = '800 104px Archivo'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('20', w / 2, h / 2 + 6); c.fillStyle = lo; c.font = '800 62px Archivo'; c.fillText('20', 92, 76); c.fillText('20', w - 92, h - 70); });
  const noteTex = note('#8fe0ae', '#1f7a4d', '#e6fff0'), redTex = note('#ff8f7a', '#b3200f', '#fff0ec');
  const noteM = () => new THREE.MeshStandardMaterial({ map: noteTex, roughness: .8, side: 2 });
  const BL = .86, BW = 1.95, SEG = 14;
  const strip = () => { const g = new THREE.PlaneGeometry(1, 1, 1, SEG), m = mesh(g, noteM()); m.frustumCulled = false; scene.add(m); return m; };
  const V = p => p.map(a => new THREE.Vector3(a[0], a[1], 0)), curve = p => { const c = new THREE.CatmullRomCurve3(V(p), false, 'centripetal'); c.arcLengthDivisions = 600; return c; };
  const head = [[-1.93, -2.95], [-1.96, -2.2], [-2.3, -1.4], [-2.4, -.4], [-2.35, .8], [-1.9, 1.6], [-1.1, 1.9], [-.2, 1.9], [.8, 1.9]];
  const OUT = curve([...head, [1.7, 2.12], [2.1, 2.75], [1.7, 3.35], [.6, 3.6], [-1, 3.6], [-2.6, 3.6], [-4.6, 3.6]]), REJ = curve([...head, [1.55, 1.75], [2.0, 1.25], [2.08, .35]]);
  const LO = OUT.getLength(), LR = REJ.getLength(), P = (c, s) => c.getPointAt(clamp(s / (c === OUT ? LO : LR))), Tn = (c, s) => c.getTangentAt(clamp(s / (c === OUT ? LO : LR)));
  const sAt = (c, L, f) => { let b = 0, bd = 1e9; for (let s = 0; s < L; s += .01) { const d = f(P(c, s)); if (d < bd) { bd = d; b = s; } } return b; };
  const SX = -.2, sS = sAt(OUT, LO, p => Math.hypot(p.x - SX, p.y - 1.9)), sGate = sAt(OUT, LO, p => Math.hypot(p.x - .95, p.y - 1.9));
  const lay = (m, c, s, off = 0, show = true) => { m.visible = show; if (!show) return; const a = m.geometry.attributes.position; for (let j = 0; j <= SEG; j++) { const q = s + (.5 - j / SEG) * BL, p = P(c, q), n = Tn(c, q); for (const i of [0, 1]) a.setXYZ(j * 2 + i, p.x - n.y * off, p.y + n.x * off, (i ? .5 : -.5) * BW); } a.needsUpdate = true; m.geometry.computeVertexNormals(); };

  // ---- cabinet
  const B = new THREE.Group(); scene.add(B);
  B.add(box(6.2, 13, .2, shell, 0, .4, -2.4), box(.2, 13, 4.8, shell, 3.1, .4, 0), box(6.4, .3, 5, shell, 0, 6.95, 0, .1), box(6.4, .3, 5, coral, 0, -6.2, 0, .08));
  // front face, in pieces so the slot is a real hole
  const F = new THREE.Group(); B.add(F);
  F.add(box(.25, 9.3, 4.8, shell, -3.1, -1.5, 0), box(.25, 3, 4.8, shell, -3.1, 5.4, 0), box(.25, .9, 1.1, shell, -3.1, 3.55, 1.85), box(.25, .9, 1.1, shell, -3.1, 3.55, -1.85));
  F.add(box(.3, .16, 2.9, yellow, -3.22, 4.0, 0, .05), box(.3, .16, 2.9, yellow, -3.22, 3.16, 0, .05), box(.3, 1, .16, yellow, -3.22, 3.58, 1.4, .05), box(.3, 1, .16, yellow, -3.22, 3.58, -1.4, .05));
  F.add(box(.12, 2.3, 3.7, dark, -3.2, 5.5, 0, .05)); const scrTex = canvasTex(740, 460, (c, w, h) => { c.fillStyle = '#0f2f9c'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '700 52px Archivo'; c.fillText('Counting your cash', w / 2, 130); c.fillStyle = '#ffd32a'; c.font = '800 190px Archivo'; c.fillText('$60', w / 2, 350); });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.05), new THREE.MeshBasicMaterial({ map: scrTex, toneMapped: false })); scr.rotation.y = -Math.PI / 2; scr.position.set(-3.27, 5.5, 0); F.add(scr);
  F.add(box(1.3, .3, 3.9, shell, -3.7, 1.9, 0, .1)); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) F.add(box(.2, .1, .34, r === 3 ? [coral, steel, yellow][c] : steel, -4.05 + r * .26, 2.09, (c - 1) * .46 - .5, .03)); F.add(box(.12, .5, 1.1, dark, -3.2, 2.62, 1.1, .03), box(.14, .08, .85, yellow, -3.24, 2.62, 1.1));
  F.add(box(.1, 4.4, 3.8, coral, -3.22, -2.4, 0, .05));
  const door = new THREE.Group(); door.add(box(6.2, 13, .2, shell, 0, 0, 0, .05), box(5, 4.4, .06, coral, 0, -2.8, .12, .02)); door.position.set(0, .4, 2.4); scene.add(door);
  // ---- safe with four cassettes
  const sf = new THREE.Group(); scene.add(sf);
  sf.add(box(5.7, 5.9, .35, safeM, .1, -3, -2.05), box(.35, 5.9, 4.2, safeM, 2.8, -3, 0), box(4.75, .35, 4.2, safeM, .55, -.15, 0), box(5.7, .35, 4.2, safeM, .1, -5.85, 0));
  const sF = new THREE.Group(); sF.add(box(.2, 5.6, 4.2, safeM, -2.86, -3.1, 0), box(.2, 5.6, .03, coral, -2.86, -3.1, 2.12)); sf.add(sF);
  sf.add(box(4.75, .35, .03, coral, .55, -.15, 2.12), box(.35, 5.35, .03, coral, 2.8, -3, 2.12), box(5.7, .35, .03, coral, .1, -5.85, 2.12));
  const CY = [-1.15, -2.45, -3.75, -5.05], cas = CY.map((y, i) => {
    const g = new THREE.Group(); g.position.y = y; sf.add(g);
    g.add(box(4.2, .1, 2.5, tray, .32, -.52, 0, .03), box(4.2, 1.1, .1, tray, .32, 0, -1.2, .03), box(.14, 1.1, 2.5, tray, 2.38, 0, 0, .04), box(4.2, .3, .08, i === 1 ? yellow : tray, .32, -.42, 1.24, .03), box(.16, .5, 1.2, coral, 2.2, .0, 0, .05), box(.12, .95, 2.1, steel, 1.75, 0, 0, .03));
    const n = 58, im = new THREE.InstancedMesh(new THREE.BoxGeometry(.045, BL, BW), mat('#ffffff', { roughness: .85 }), n), O = new THREE.Object3D(), c = new THREE.Color(); im.castShadow = im.receiveShadow = true;
    for (let j = 0; j < n; j++) { O.position.set(-1.86 + j * .061, -.03 + (rand(j + i * 70) - .5) * .05, (rand(j * 3 + i) - .5) * .07); O.updateMatrix(); im.setMatrixAt(j, O.matrix); im.setColorAt(j, c.set(['#8fe0ae', '#6fcb93', '#b4efc9'][j % 3])); } g.add(im); return g; });
  // ---- transport: guide rails and rollers
  const rail = (c, a, b, off) => { const L = c === OUT ? LO : LR, pts = []; for (let i = 0; i <= 60; i++) { const s = mix(a, b, i / 60), p = P(c, s), n = Tn(c, s); pts.push(new THREE.Vector3(p.x - n.y * off, p.y + n.x * off, 0)); } for (const z of [-1.12, 1.12]) { const m = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, .035, 8), steel, 0, 0, z); scene.add(m); } };
  rail(OUT, 1.6, LO - 1.7, -.13); rail(OUT, 1.6, sS - .55, .13); rail(OUT, sS + .55, sGate, .13); rail(OUT, sGate + .9, LO - 1.7, .13); rail(REJ, sGate + .5, LR - 1.05, .13);
  const spins = [], roller = (x, y, r, dir, m = rubber, w = .34) => { const g = new THREE.Group(); g.position.set(x, y, 0); const ax = mesh(new THREE.CylinderGeometry(.06, .06, 2.5, 16), steel); ax.rotation.x = Math.PI / 2; g.add(ax); for (const z of [-.62, .62]) { const c = mesh(new THREE.CylinderGeometry(r, r, w, 36), m, 0, 0, z); c.rotation.x = Math.PI / 2; g.add(c); for (let i = 0; i < 3; i++) { const a = i * 2.094, d = mesh(new THREE.CylinderGeometry(r * .17, r * .17, w + .03, 14), yellow, Math.cos(a) * r * .58, Math.sin(a) * r * .58, z); d.rotation.x = Math.PI / 2; d.castShadow = false; g.add(d); } } g.dir = dir; g.r = r; scene.add(g); spins.push(g); return g; };
  const pair = s => { const p = P(OUT, s), n = Tn(OUT, s), r = .21, d = r + .025; roller(p.x - n.y * d, p.y + n.x * d, r, 1); roller(p.x + n.y * d, p.y - n.x * d, r, -1); };
  [2.5, 3.55, 4.55, sS - 1.0, sGate + 1.5, sGate + 3, sGate + 4.3, sGate + 5.5].forEach(pair);
  const picker = roller(-2.2, -2.52, .24, 1, coral);
  const lo = roller(SX, 1.9 - .42, .4, -1, coral, .42), hi = roller(SX, 1.9 + .42, .4, 1, coral, .42);
  // gauge driven by the top roller
  const gauge = new THREE.Group(); gauge.scale.setScalar(.78); gauge.position.set(SX, 2.86, 1.36); scene.add(gauge);
  const wedge = (a, b, col) => { const s = new THREE.Shape(); s.absarc(0, 0, .95, a, b, false); s.absarc(0, 0, .66, b, a, true); s.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 40), new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); m.position.z = .05; gauge.add(m); return m; };
  { const s = new THREE.Shape(); s.absarc(0, 0, 1.06, -.12, Math.PI + .12, false); s.closePath(); gauge.add(mesh(new THREE.ExtrudeGeometry(s, { depth: .04, bevelEnabled: false, curveSegments: 50 }), mat('#ffffff', { roughness: .6 }))); }
  const okZ = wedge(Math.PI * .5, Math.PI - .1, '#35c77a'), badZ = wedge(.1, Math.PI * .48, '#ff3d2e');
  const needle = new THREE.Group(); needle.add(box(.07, .86, .04, dark, 0, .4, 0, .015)); needle.position.z = .1; gauge.add(needle, mesh(new THREE.CylinderGeometry(.11, .11, .1, 24).rotateX(Math.PI / 2), dark, 0, 0, .1));
  const rod = box(.07, .62, .07, steel, 0, 0, 0); scene.add(rod);
  // gate and reject bin
  const gate = new THREE.Group(); gate.add(box(.62, .07, 2.1, yellow, .28, 0, 0, .02)); gate.position.set(1.02, 1.74, 0); scene.add(gate);
  const bin = new THREE.Group(); bin.position.set(2.08, .1, 0); scene.add(bin); const binM = mat('#ff5a3c', { roughness: .6 });
  bin.add(box(1.5, .1, 2.4, binM, 0, 0, 0, .03), box(.1, 1, 2.4, binM, -.72, .5, 0, .03), box(.1, 1, 2.4, binM, .72, .5, 0, .03), box(1.5, 1, .1, binM, 0, .5, -1.15, .03), box(1.5, .34, .08, binM, 0, .17, 1.16, .03));
  const flat = (bend = .1) => { const g = new THREE.PlaneGeometry(BW, BL, 16, 4); const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(a.getX(i) * 1.7 + .6) * bend + a.getY(i) * bend * .3); g.computeVertexNormals(); return mesh(g, noteM()); };
  const old = [0, 1, 2, 3].map(i => { const m = flat(.05); m.rotation.set(-Math.PI / 2 + (rand(i) - .5) * .12, 0, Math.PI / 2 + (rand(i + 4) - .5) * .5); m.position.set((rand(i + 8) - .5) * .16, .13 + i * .075, (rand(i + 2) - .5) * .12); bin.add(m); return m; });
  // ---- opening: cash flying out, and the pair that is really two
  const fly0 = [...Array(15)].map((_, i) => { const m = flat(.14); scene.add(m); return m; });
  const hero = new THREE.Group(), hA = flat(.1), hB = flat(.1); hero.add(hA, hB); scene.add(hero);
  const pool = [0, 1, 2, 3].map(strip), dA = strip(), dB = strip(), tail = [0, 1, 2].map(() => { const m = flat(.03); scene.add(m); return m; });

  const L = [0, 1, 2, 3, 4, 5, 6, 7].map(line), tTwo = at(0, 'two'), tPeel = at(2, 'peels'), tSo = at(3, 'so'), t1 = at(4, 'nudges'), t2 = at(4, 'it') - .25, tDrop = at(5, 'drops'), tBin = at(5, 'bin'), tAgain = at(5, 'picks');
  const picks = [tPeel, at(2, 'stack'), at(2, 'at')];
  const keys = [
    [0, [-15, 4.6, 3.6], [-3, 3.4, 0], 40], [1.5, [-17.5, 3.6, 4.4], [-3, 2.5, 0], 40], [tTwo + .2, [-17.8, 3.6, 3], [-3, 3.1, 0], 34], [L[1] - .05, [-17, 3.6, 3], [-3, 3.1, 0], 32],
    [L[1] + 1.1, [-10, 4, 27], [0, .5, 0], 34], [at(1, 'cash'), [-5, 2, 27], [0, .3, 0], 33], [L[2] - .1, [-4, -1.2, 17.5], [0, -2.6, 0], 34],
    [L[2] + .8, [-6.6, -.4, 8.2], [-1.5, -1.6, 0], 34], [L[3], [-6.2, -.5, 7.4], [-1.7, -1.6, 0], 34], [tSo - .05, [-5.4, -.8, 6.2], [-1.8, -1.9, 0], 34],
    [tSo, [-3.6, 3.5, 8], [-.9, 2.2, 0], 36, true], [L[4], [-2.2, 3.0, 8], [-.2, 2.3, 0], 34], [L[5] - .05, [-.9, 2.9, 7.6], [-.15, 2.35, 0], 33],
    [at(5, 'try'), [-.3, 2.9, 7.0], [0, 2.3, 0], 33], [tDrop, [1.4, 3, 9], [1.0, 1.7, 0], 34], [tBin + .3, [1.8, 2.9, 7.6], [1.6, 1.3, 0], 34], [tAgain, [-3, 2.6, 15], [-.3, .9, 0], 34], [L[6] - .05, [-6, 3, 16], [-.6, 1.4, 0], 34],
    [L[6], [-15.5, 4.8, 5.4], [-3, 3.7, 0], 34, true], [L[7] - .05, [-12.6, 4.4, 3.2], [-3, 3.6, 0], 34],
    [L[7], [-2.5, 5, 15], [.6, 1.6, 0], 34, true], [at(7, 'little'), [2.0, 2.9, 7.2], [2.05, .75, 0], 34], [k.dur, [2.3, 2.4, 5.4], [2.08, .6, 0], 34]];
  const jit = (t, f) => Math.sin(t * f) + Math.sin(t * f * 1.37);
  const update = t => {
    fly(camera, keys, t);
    const front = t < L[1] + .2 || t >= L[6] && t < L[7]; const open = ramp(t, L[1] + .15, L[1] + 1); door.visible = front || open < 1; door.position.set(front ? 0 : open * 9, .4 + (front ? 0 : open * 1.5), 2.4 + (front ? 0 : open * 7)); door.rotation.y = front ? 0 : open * .7;
    { const u = t > L[2] && t < L[6] ? ramp(t, L[2], L[2] + .7) : 0; F.position.x = -u * 14; sF.position.x = -u * 14; F.visible = sF.visible = u < 1; }
    // spraying cash
    fly0.forEach((m, i) => { const u = t - (-.45 + i * .11), on = t < tTwo + .5 && u > 0 && u < 1.6; m.visible = on; if (!on) return; const q = u / 1.0, zz = (rand(i) - .5) * 9, yy = (rand(i + 20) - .45) * 7; m.position.set(-3.2 - q * 13, 3.6 + yy * q - q * q * 1.5, zz * q); m.rotation.set(rand(i + 3) * 3 * q, -Math.PI / 2 + Math.sin(q * 4 + i) * .9, u * 2.6 * (rand(i + 7) - .5)); m.scale.setScalar(.9); });
    hero.visible = t < L[1] + .1; { const u = ramp(t, tTwo - .75, tTwo + .1), out = ramp(t, L[1] - .25, L[1] + .1), pull = ramp(t, tTwo + .2, tTwo + .55); hero.position.set(mix(-3.2, -11.2, u), mix(3.6, 3.15, u) - out * 6, mix(0, 1.62, u)); hero.rotation.set(0, -Math.PI / 2 + .25 + (1 - u) * 2, .12 + (1 - u) * 2 + Math.sin(t * 2) * .03); const w = pull * (.8 + .2 * Math.sin(t * 26) * (t < L[1] ? 1 : 0)); hA.position.set(-.12 * w, .13 * w, .05); hB.position.set(.12 * w, -.13 * w, -.05); hA.rotation.z = .1 * w; hB.rotation.z = -.1 * w; hero.scale.setScalar(.93); }
    // cassettes light up
    cas.forEach((g, i) => { const a = at(1, 'separate') + i * .16, u = ramp(t, a, a + .15) * (1 - ramp(t, a + .3, a + .55)); g.position.z = u * .5; });
    // bills in the works
    const move = (m, a, d, s0, s1, on = true) => { const u = (t - a) / d; lay(m, OUT, mix(s0, s1, clamp(u)), 0, on && u >= 0 && u < 1); };
    pool.forEach(m => m.visible = false); let running = 0;
    if (t >= L[2] && t < L[3] + .1) { picks.forEach((a, i) => { move(pool[i], a - .1, 1.25, BL / 2, 6.2); if (t > a - .1 && t < a + .3) running = 1; }); }
    let dbl = -1, dc = OUT, gap = .02;
    if (t >= L[3] && t < tSo) { dbl = mix(BL / 2, 1.75, ramp(t, L[3], at(3, 'sticks') + .4)); gap = .035; }
    // sensor pass 1 (one bill), pass 2 (two bills)
    let lift = 0; const over = s => ramp(s, sS - BL / 2 - .06, sS - BL / 2 + .1) * (1 - ramp(s, sS + BL / 2 - .1, sS + BL / 2 + .06));
    if (t >= tSo && t < L[4]) { const s = mix(sS - 2.6, sS + .15, ramp(t, tSo, at(3, 'measured'))); lay(pool[0], OUT, s); lift = over(s); }
    if (t >= L[4] && t < t2) { const s = sS + .15 + mix(0, .12, ramp(t, L[4], t1 + 1)) + ramp(t, at(4, 'amount') + .1, t2 - .2) * 2.8; lay(pool[0], OUT, s, 0, s < sS + 2.4); lift = over(s); }
    if (t >= at(4, 'two') - .1 && t < tBin + .12) { const s = t < tDrop ? mix(sS - 2.6, sS, ramp(t, at(4, 'two') - .1, t2 + .25)) + ramp(t, t2, tDrop) * .1 : mix(sS + .1, LR - .5, ((t - tDrop) / (tBin - tDrop - .05)) ** 1.4); dbl = Math.min(s, LR - .5); dc = REJ; gap = .035; lift = Math.max(lift, over(s) * 2); }
    if (t >= tAgain) for (let i = 0; i < 2 && t < L[6]; i++) { move(pool[i], tAgain + i * .3, 1.0, BL / 2, LO - 1.4); running = 1; }
    lay(dA, dc, Math.max(dbl, BL / 2), gap, dbl > 0); lay(dB, dc, Math.max(dbl, BL / 2) - .17, -gap, dbl > 0);
    const alarm = t > at(4, 'twice') && t < tBin + .6 || t > at(3, 'sticks') && t < tSo; for (const m of [dA, dB]) { m.material.map = alarm ? redTex : noteTex; }
    // rollers
    const spinT = t < tSo ? t * 7 : t < L[5] ? t * 2.2 : t < tDrop ? 0 : t * 7; spins.forEach(g => g.rotation.z = g.dir * spinT * .21 / g.r); picker.rotation.z = -t * 6;
    hi.position.y = 1.9 + .42 + lift * .05; needle.rotation.z = Math.PI * .5 - .3 - lift * 1.0 + (lift > .1 ? jit(t, 31) * .008 : 0);
    rod.position.set(SX, 2.62 + lift * .05, 1.3); gauge.visible = rod.visible = t >= tSo && t < tDrop + .1; badZ.scale.setScalar(lift > 1.7 ? 1 + .04 * Math.sin(t * 16) : 1);
    gate.rotation.z = mix(-.05, .62, ramp(t, tDrop - .15, tDrop + .05) * (1 - ramp(t, tAgain - .1, tAgain + .1)));
    old.forEach((m, i) => m.visible = i < 2 || t > tBin + .1);
    // three good bills arrive at the slot
    tail.forEach((m, i) => { const a = L[6] + .25 + i * .42, u = ramp(t, a, a + .3); m.visible = t >= L[6] && t < L[7] && u > 0; m.position.set(mix(-2.6, -3.95, u) - i * .05, 3.42 + i * .1, i * .05 - .05); m.rotation.set(-Math.PI / 2, 0, Math.PI / 2 + (i - 1) * .04); });
    const whirr = t > L[6] && t < L[7] ? jit(t, 90) * .006 : 0; B.position.z = whirr;
    // labels
    const a = (s, e) => ramp(t, s, s + .2) * (1 - ramp(t, e - .2, e)), Y = { bg: '#ffd32a' }, R = { bg: '#ff5a3c', ink: '#fff' };
    label('two bills', [hero.position.x, hero.position.y - .4, hero.position.z], a(tTwo + .15, L[1] - .05), { dy: 270, dx: 60, size: 56, ...R });
    label('slot', [-3.3, 3.6, 1], a(at(1, 'slot'), at(1, 'cash')), { dx: 40, dy: -170 }); label('safe', [-1.2, -.1, 2.1], a(at(1, 'safe'), at(1, 'separate')), { dx: 110, dy: -170, ...Y });
    label('cassettes', [.8, -1.0, 1.3], a(at(1, 'cassettes') - .1, L[2] - .1), { dx: 40, dy: -300, ...Y });
    picks.forEach((s, i) => label(['$20', '$40', '$60'][i], [-2.2, -1.5, .9], a(s + .1, picks[i + 1] ? picks[i + 1] + .1 : L[3]), { dx: 250, dy: -330, size: 76, ...Y }));
    label('stuck', [-2, -1.6, .9], a(at(3, 'sticks'), tSo), { dx: 250, dy: -330, size: 56, ...R });
    label('thickness sensor', [SX, 2.3, 1], a(at(3, 'measured') - .1, L[4]), { dx: 60, dy: 330, ...Y });
    label('1 bill', [SX + .2, 1.9, 1], a(at(4, 'bill'), at(4, 'two')), { dx: 40, dy: 330, size: 62 }); label('2 bills', [SX, 1.9, 1], a(at(4, 'bills'), L[5] + .1), { dx: 40, dy: 330, size: 62, ...R });
    label('too thick', [SX, 1.9, 1], a(L[5] + .1, tDrop - .1), { dx: 40, dy: 330, size: 62, ...R });
    label('reject bin', [2.08, .5, 1.2], a(at(5, 'reject'), tAgain + .1), { dx: -90, dy: 210, size: 52, ...R });
  };
  const C = (t, v = 1) => ['click', t, v], S = (t, v = 1) => ['swish', t, v], K = (t, v = 1) => ['clunk', t, v];
  return { scene, update, titleEnd: 3.3, sfx: [...[...Array(9)].map((_, i) => S(.02 + i * .13, .45)), K(tTwo + .1, .8), S(L[1] + .1), K(L[1] + 1, .7), ...[0, 1, 2, 3].map(i => C(at(1, 'separate') + i * .16, .9)), ...picks.flatMap(s => [S(s - .05, .7), C(s + .1, .8)]), K(at(3, 'sticks'), .7), S(tSo, .8), C(at(3, 'measured'), 1), C(t1, .7), K(t2 + .2, 1), ['ding', at(4, 'twice') + .1, .4], K(L[5] + .1, .6), C(tDrop, 1.2), S(tDrop + .1), K(tBin, 1.1), S(tAgain, .7), S(tAgain + .3, .7), ...[0, 1, 2].flatMap(i => [S(L[6] + .2 + i * .42, .6), C(L[6] + .45 + i * .42, .7)]), S(L[7], .6), K(at(7, 'box'), .6), ['ding', at(7, 'trust'), .5]] };
};
