// Three sets: the cutaway lock, the bare barrel from above, and one pin seen end-on.
export default k => {
  const { THREE, env, camera, ramp, mix, clamp, line, at, mat, mesh, box, sun, fly, label } = k;
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = .75;
  const blue = new THREE.Color('#1d49d6'), night = new THREE.Color('#101c5c'); scene.background = blue.clone();
  sun(scene, -7, 14, 12, 2.6, 14);
  const floor = mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: .28 }), 0, -4.2, 0); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const steel = mat('#cfd6e2', { metalness: 1, roughness: .28 }), brass = mat('#f0b440', { metalness: 1, roughness: .3 }), body = mat('#8f9bb3', { metalness: .9, roughness: .38, side: 2 }), cut = mat('#ff5a3c', { roughness: .8 }), dark = mat('#2a1418', { roughness: 1 }), yellow = mat('#ffd32a', { roughness: .5 });
  const cyl = (r, h, m, seg = 40) => mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
  const spoolGeo = (r, h) => new THREE.LatheGeometry([[0, -h / 2], [r, -h / 2], [r, -h / 2 + .32], [r * .48, -h / 2 + .5], [r * .48, h / 2 - .5], [r, h / 2 - .32], [r, h / 2], [0, h / 2]].map(p => new THREE.Vector2(...p)), 44);

  // ---- 1. cutaway lock
  const R = 1.5, X = [-3, -1.5, 0, 1.5, 3], C = [.35, -.3, .1, -.45, .25], REST = -.75, D = 1.9, ORDER = [3, 0, 4, 1, 2];
  const lock = new THREE.Group(); scene.add(lock);
  { const s = new THREE.Shape(); s.moveTo(0, R); s.lineTo(0, 6.2); s.lineTo(1.0, 6.2); s.quadraticCurveTo(1.2, 6.2, 1.2, 6); s.lineTo(1.2, Math.sqrt(2.35 ** 2 - 1.44)); s.absarc(0, 0, 2.35, Math.acos(1.2 / 2.35), -Math.PI / 2, true); s.lineTo(0, -R); s.absarc(0, 0, R, -Math.PI / 2, Math.PI / 2, false);
    const g = new THREE.ExtrudeGeometry(s, { depth: 9, bevelEnabled: false, curveSegments: 40 }); g.rotateY(Math.PI / 2); g.translate(-4.5, 0, 0); lock.add(mesh(g, body)); }
  lock.add(box(9, 4.7, .02, cut, 0, 3.85, .012), box(9, .85, .02, cut, 0, -1.925, .012));
  const plug = new THREE.Group(); lock.add(plug);
  const glass = cyl(1.47, 9.1, new THREE.MeshStandardMaterial({ color: '#ffe2a0', transparent: true, opacity: .2, roughness: .1, depthWrite: false, side: 2 })); glass.rotation.z = Math.PI / 2; glass.castShadow = false; glass.renderOrder = 5; plug.add(glass);
  for (const x of [-4.6, 4.6]) { const r = mesh(new THREE.TorusGeometry(1.42, .13, 12, 60), brass, x); r.rotation.y = Math.PI / 2; plug.add(r); }
  plug.add(box(.35, 3.1, .9, brass, 5, -.6, 0, .12));
  const springGeo = (() => { const p = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 14; p.push(new THREE.Vector3(Math.cos(a) * .27, i / 160 * 3, Math.sin(a) * .27)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 320, .05, 8); })();
  const stacks = X.map((x, i) => {
    lock.add(box(.94, 4.35, .02, dark, x, R + 2.17, .02));
    const L = R - C[i], pin = new THREE.Group(), pm = brass.clone(), dm = steel.clone(), b = cyl(.38, L - .35, pm); b.position.y = .35 + (L - .35) / 2; pin.add(b, mesh(new THREE.CylinderGeometry(.38, .12, .35, 40), pm, 0, .175)); plug.add(pin); pin.position.x = x;
    const drv = cyl(.38, D - .04, dm), spl = mesh(spoolGeo(.38, D - .04), dm); lock.add(drv, spl); drv.position.x = spl.position.x = x;
    const sp = mesh(springGeo, steel, x); lock.add(sp); return { pin, drv, spl, sp, L, pm, dm };
  });
  const profile = x => { if (x > 4.35) return -9; let y = Math.min(.85, .85 - (x - 3.75) * 2.4); C.forEach((c, i) => { y = Math.min(y, c + Math.max(0, Math.abs(x - X[i]) - .22) * 1.15); }); return Math.max(y, -.98); };
  const key = new THREE.Group(); { const s = new THREE.Shape(); s.moveTo(-6, -1); for (let x = -6; x <= 4.35; x += .03) s.lineTo(x, profile(x)); s.lineTo(4.3, -1); s.closePath(); const m = mat('#ffc93c', { metalness: .95, roughness: .25 }), b = new THREE.Shape(); b.absellipse(0, 0, 2.1, 1.9, 0, 7); const h = new THREE.Path(); h.absellipse(-.9, 0, .5, .5, 0, 7); b.holes.push(h);
    key.add(mesh(new THREE.ExtrudeGeometry(s, { depth: .26, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1 }), m, 0, 0, -.13), mesh(new THREE.ExtrudeGeometry(b, { depth: .3, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, curveSegments: 48 }), m, -7.6, -.1, -.15), box(.5, 2.5, .5, m, -5.6, -.1, 0, .1)); plug.add(key); }
  const shear = box(9.3, .07, .07, new THREE.MeshBasicMaterial({ color: '#fff' }), 0, R, .62); shear.castShadow = false; lock.add(shear);
  const mkPick = () => { const g = new THREE.Group(), c = new THREE.CatmullRomCurve3([[-12, -.55, 0], [-3, -.5, 0], [-.6, -.5, 0], [-.18, -.28, 0], [0, -.09, 0]].map(p => new THREE.Vector3(...p))); g.add(mesh(new THREE.TubeGeometry(c, 80, .09, 10), steel), box(4.4, .55, .34, cut, -13.4, -.55, 0, .14)); return g; };
  const pick = mkPick(); lock.add(pick);
  const wrench = new THREE.Group(); wrench.add(box(2.4, .26, .12, steel, -4.6, -1.2, .1, .04), box(.26, .26, 4.6, steel, -5.75, -1.2, 2.3, .04), box(.42, .42, 2.2, yellow, -5.75, -1.2, 4.4, .1)); plug.add(wrench);

  // ---- 2. the barrel on its own: pin holes that wander off the line
  const bar = new THREE.Group(); scene.add(bar); bar.rotation.order = 'YXZ'; bar.rotation.y = 1.18; { const c = cyl(1.47, 9.1, mat('#e9b24a', { metalness: .85, roughness: .38 }), 80); c.rotation.z = Math.PI / 2; bar.add(c); for (const x of [-4.6, 4.6]) { const r = mesh(new THREE.TorusGeometry(1.42, .13, 12, 60), brass, x); r.rotation.y = Math.PI / 2; bar.add(r); } }
  const OFF = [.2, -.14, .06, -.3, .26], holes = X.map((x, i) => { const g = new THREE.Group(), a = OFF[i] / 1.47; g.rotation.x = a; const h = cyl(.4, .1, mat('#1a0f12', { roughness: 1 })), r = mesh(new THREE.TorusGeometry(.42, .05, 10, 48), new THREE.MeshBasicMaterial({ color: '#fff' }), 0, 1.51, 0); h.position.y = 1.46; r.rotation.x = Math.PI / 2; g.add(h, r); g.position.x = x; g.ring = r; bar.add(g); return g; });
  const ruler = box(9.6, .05, .07, new THREE.MeshBasicMaterial({ color: '#ff3d2e' }), 0, 1.6, 0); ruler.castShadow = false; bar.add(ruler);

  // ---- 3. one pin, seen end-on
  const sec = new THREE.Group(); scene.add(sec); const Q = 2.2, W2 = .52, T = 1.5;
  { const s = new THREE.Shape(); s.moveTo(-3.4, -3); s.lineTo(3.4, -3); s.lineTo(3.4, 6.6); s.lineTo(-3.4, 6.6); s.closePath(); const h = new THREE.Path(), a = Math.asin(W2 / (Q + .04)); h.moveTo(W2, 6.1); h.lineTo(W2, Q); h.absarc(0, 0, Q + .04, Math.PI / 2 - a, Math.PI / 2 + a - Math.PI * 2, true); h.lineTo(-W2, 6.1); h.closePath(); s.holes.push(h); sec.add(mesh(new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false, curveSegments: 60 }), [cut, body], 0, 0, -T / 2), box(6.8, 9.6, .1, dark, 0, 1.8, -T / 2 - .1)); }
  const sp2 = new THREE.Group(); sec.add(sp2); { const a = Math.asin(W2 / Q), s = new THREE.Shape(); s.moveTo(W2, Math.cos(a) * Q); s.absarc(0, 0, Q, Math.PI / 2 - a, Math.PI / 2 + a - Math.PI * 2, true); s.lineTo(-W2, -1.35); s.lineTo(W2, -1.35); s.closePath(); sp2.add(mesh(new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false, curveSegments: 80 }), [mat('#f3c766', { metalness: .55, roughness: .45 }), brass], 0, 0, -T / 2)); }
  const kp = new THREE.Group(), KL = 1.75; { const m = mat('#ffd98a', { metalness: .8, roughness: .3 }); kp.add(mesh(new THREE.CylinderGeometry(.47, .47, KL - .35, 48), m, 0, .35 + (KL - .35) / 2), mesh(new THREE.CylinderGeometry(.47, .14, .35, 48), m, 0, .175)); sp2.add(kp); }
  const dm2 = steel.clone(), dA = cyl(.47, 1.9, dm2, 48), dB = mesh(spoolGeo(.47, 1.9), dm2), spr2 = mesh(springGeo, steel); spr2.scale.set(1.35, 1, 1.35); sec.add(dA, dB, spr2);
  const tip = new THREE.Group(); tip.add(cyl(.16, 6, steel)); tip.children[0].rotation.x = Math.PI / 2; tip.children[0].position.z = 1.6; sp2.add(tip);
  const arc = mesh(new THREE.TorusGeometry(Q + .02, .045, 8, 60, 1.1), new THREE.MeshBasicMaterial({ color: '#fff' }), 0, 0, T / 2 + .03); arc.rotation.z = Math.PI / 2 - .55; arc.castShadow = false; sec.add(arc);

  const L = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(line), tOpen = at(0, 'open'), tHoles = at(2, 'holes'), tJam = at(3, 'jams'), tSec = at(4, 'when'), tClick = at(4, 'click'), tLedge = at(4, 'lands'), tL2 = at(5, 'lift'), tNext = at(5, 'then'), tKey = at(6, 'solves'), tPick = at(6, 'one') - 1.2, tSpool = at(7, 'their'), tCatch = at(7, 'catch'), tFeel = at(7, 'feels'), tTrap = at(7, 'trap');
  // when each pin gets set, per pass over the lock
  const passA = ORDER.map((p, j) => [p, .3 + j * (tOpen - .55) / 5]), t56 = L[6] - .25, passB = [[ORDER[0], tClick], [ORDER[1], tL2 + .55], ...[2, 3, 4].map(j => [ORDER[j], mix(tNext + .3, t56 - .15, (j - 2) / 2)])], passC = ORDER.map((p, j) => [p, tPick + .35 + j * .22]);
  const tTurn = passC[4][1] + .15;
  const keys = [
    [0, [-7, 4.8, 25], [-.3, 1.1, 0], 34], [tOpen + .1, [-12, 6, 27], [-.5, 1.1, 0], 34], [L[1] - .02, [-13, 6, 27], [-.5, 1.1, 0], 34],
    [L[1] + 1, [-4, 4.4, 31], [0, 1.5, 0], 32], [L[2] - .05, [-2, 3.4, 27.5], [0, 1.4, 0], 32],
    [L[2], [-5, 9, 22], [0, 0, 0], 32, true], [tHoles + .4, [-2, 20, 12], [0, 0, .2], 32], [L[3] - .05, [0, 22, 5.5], [0, 0, .3], 32],
    [L[3], [-13, 6, 27], [-.8, .9, 0], 34, true], [tJam - .2, [-5, 4, 28], [0, 1.4, 0], 32], [tJam + .5, [-2.5, 3.2, 20], [.7, 1.5, 0], 32], [L[4], [-.6, 2.9, 14], [1.3, 1.5, 0], 32], [tSec - .05, [-.4, 2.6, 12.5], [1.3, 1.4, 0], 32],
    [tSec, [3.2, 3.4, 17], [0, 1.9, 0], 34, true], [tClick, [1.5, 3, 13.5], [0, 2.0, 0], 34], [tLedge, [-.8, 3.4, 9.6], [-.1, 2.3, 0], 32], [L[5] - .05, [-1.2, 3.6, 8.8], [-.1, 2.3, 0], 32],
    [L[5], [-7, 4.4, 30], [-.1, 1.4, 0], 32, true], [L[6] - .05, [-3.5, 4, 28.5], [0, 1.4, 0], 32],
    [L[6], [-12, 6, 31], [-2, 1.2, 0], 34, true], [tPick, [-10, 5.4, 29], [-.7, 1.2, 0], 34], [L[7] - .05, [-13, 6, 27], [-.6, 1.0, 0], 34],
    [L[7], [4, 4, 18], [0, 1.9, 0], 34, true], [tSpool + .8, [2.5, 4.4, 11], [0, 3.1, 0], 34], [tCatch + .4, [.4, 3.2, 10], [0, 2.2, 0], 34], [L[8] - .05, [-.8, 3, 8.4], [0, 2.1, 0], 34],
    [L[8], [-3, 3.6, 24], [0, 1.5, 0], 34, true], [k.dur, [-10, 5, 27], [-.5, 1.1, 0], 34]];
  const red = new THREE.Color('#ff3d2e'), green = new THREE.Color('#38d27f'), sc = steel.color.clone(), bc = brass.color.clone();
  const update = t => {
    fly(camera, keys, t);
    const inBar = t >= L[2] && t < L[3], inSec = t >= tSec && t < L[5] || t >= L[7] && t < L[8]; lock.visible = !inBar && !inSec; bar.visible = inBar; sec.visible = inSec;
    scene.background.copy(blue).lerp(night, ramp(t, L[7] - .01, L[7] + .3) * (1 - ramp(t, k.dur - .5, k.dur)));
    // ---- lock
    const A = t < L[1] + .1, B = t >= L[3] && t < L[6], Cc = t >= tPick && t < L[7], end = t >= L[8], pass = A ? passA : B ? passB : Cc ? passC : [];
    const n = pass.filter(p => t >= p[1]).length, last = pass[n - 1], next = pass[n];
    let lift = null; if (next && (t > next[1] - .32 || B && next === passB[0] && t > L[4] + .1)) { const a = B && next === passB[0] ? L[4] + .1 : next[1] - .32, b = B && next === passB[0] ? tSec + .4 : next[1]; lift = [next[0], ramp(t, a, b)]; } else if (last && t < last[1] + .16) lift = [last[0], 1 - ramp(t, last[1], last[1] + .16)];
    if (end) { const u = (t - L[8]) * 1.6, i = ORDER[Math.floor(u) % 5]; lift = [i, .55 * Math.sin((u % 1) * Math.PI)]; }
    const opened = A ? ramp(t, tOpen - .12, tOpen + .45) : Cc ? ramp(t, tTurn, tTurn + .6) : 0;
    const kx = t > L[6] - .01 && t < tPick + .1 ? -15 * (1 - ramp(t, L[6], tKey + .35)) - 15 * ramp(t, tPick - .55, tPick + .05) : -30; key.visible = kx > -14.9; key.position.x = kx; const keyed = kx > -.05, keyTurn = ramp(t, at(6, 'five'), at(6, 'at') + .1) * (1 - ramp(t, tPick - .95, tPick - .6));
    const tension = (B ? ramp(t, at(3, 'twist'), at(3, 'slightly')) : A || Cc || end ? 1 : 0);
    plug.rotation.x = opened * 1.25 + keyTurn * .9 + (opened > 0 ? 0 : tension * .03 + n * .018 + (B && t > at(3, 'twist') && t < tJam || end ? Math.sin(t * 24) * .012 : 0));
    const jamOn = i => B && t > tJam && next && next[0] === i && (n > 0 ? t > last[1] + .15 : true);
    stacks.forEach((s, i) => {
      const set = pass.slice(0, n).some(p => p[0] === i); let y = REST; if (lift && lift[0] === i) y = mix(REST, C[i], lift[1]); if (key.visible) { let q = -9; for (let d = -.12; d <= .13; d += .06) q = Math.max(q, profile(X[i] + d - kx)); y = Math.max(y, q); }
      s.pin.position.y = y; const b = set ? Math.max(R, y + s.L) : y + s.L; s.drv.position.y = s.spl.position.y = b + D / 2 + .02; s.drv.visible = !end; s.spl.visible = end; s.sp.position.y = b + D; s.sp.scale.y = (5.8 - b - D) / 3;
      const c = set ? green : jamOn(i) ? red : null; s.dm.color.copy(c || sc); s.pm.color.copy(jamOn(i) && c ? red : bc); s.dm.metalness = c ? .35 : 1; s.pm.metalness = jamOn(i) ? .35 : 1;
    });
    const tgt = lift ? lift[0] : next ? next[0] : last ? last[0] : 3, prev = last ? last[0] : tgt; const mv = next ? ramp(t, (last ? last[1] : -1) + .14, next[1] - .3) : 1; const px = lift ? X[tgt] : mix(X[prev], X[next ? next[0] : prev], mv);
    pick.visible = wrench.visible = A || B || Cc || end; pick.position.set(px - 14 * (B ? 1 - ramp(t, at(3, 'one') + .1, L[4]) : Cc ? 1 - ramp(t, tPick, tPick + .3) : 0), (lift ? stacks[tgt].pin.position.y : REST) - .06 - opened * .1, 0); if (opened > 0) pick.position.y = REST - .1;
    wrench.position.x = B ? -8 * (1 - ramp(t, L[3], at(3, 'twist') + .1)) : 0;
    shear.visible = !A || t > .1; const ok = n === 5 || keyed; shear.material.color.set(ok || t > at(1, 'edge') && t < L[2] ? '#ffd32a' : '#fff'); shear.scale.y = shear.scale.z = t > at(1, 'split') && t < L[2] ? 1.5 + .4 * Math.sin(t * 9) : 1;
    // ---- barrel
    bar.rotation.x = mix(-.9, .0, ramp(t, L[2], tHoles)); holes.forEach((h, i) => { const u = ramp(t, tHoles + i * .1, tHoles + i * .1 + .2); h.ring.scale.setScalar(.001 + u); }); ruler.scale.x = Math.max(.001, ramp(t, at(2, 'perfectly') - .1, at(2, 'line'))); ruler.visible = t > at(2, 'perfectly') - .1;
    // ---- end-on pin
    if (inSec) {
      const spool = t >= L[7], rest = -.55, setY = Q - KL; let y, th, b;
      if (!spool) { const u = ramp(t, tSec, tClick), s = ramp(t, tClick, tClick + .22), dn = ramp(t, tClick + .3, tLedge + .1); y = mix(mix(rest + .25, setY, u), rest, dn); b = Math.max(y + KL, s > 0 ? Q + .02 : -9); th = .02 + s * .17 + (s ? 0 : Math.sin(t * 26) * .006); dm2.color.copy(s > 0 ? green : red); }
      else { const u = ramp(t, at(7, 'they') - .2, tCatch + .1), s = ramp(t, tCatch, tCatch + .2); y = mix(rest, Q - KL - .62, u); b = y + KL; th = .02 + s * .115 + (s >= 1 ? Math.sin(t * 24) * .006 * (t > tFeel ? 1 : 0) : 0); dm2.color.copy(s > 0 ? red : sc); }
      dm2.metalness = dm2.color.equals(sc) ? 1 : .35; sp2.rotation.z = th; dA.visible = !spool; dB.visible = spool; const show = spool ? ramp(t, tSpool, at(7, 'shaped')) * (1 - ramp(t, at(7, 'spools') + .1, at(7, 'they') - .1)) : 0;
      dA.position.y = dB.position.y = b + .97; dA.position.z = dB.position.z = show * 2.2; dB.rotation.x = show * .5; spr2.position.y = b + 1.95; spr2.scale.y = (6.1 - b - 1.95) / 3; kp.position.y = y; tip.position.y = y - .16; tip.visible = !(spool ? t < at(7, 'they') - .2 : t > tClick + .3);
    }
    // ---- labels
    const a = (s, e) => ramp(t, s, s + .2) * (1 - ramp(t, e - .2, e)), Y = { bg: '#ffd32a' }, Rd = { bg: '#ff5a3c', ink: '#fff' }, G = { bg: '#38d27f' };
    label('no key', [-5.4, -1, 0], a(.5, tOpen - .1), { dx: 60, dy: 260, size: 56, ...Y }); label('open', [4.9, .5, 0], a(tOpen + .1, L[1]), { dx: -120, dy: 300, size: 60, ...G });
    label('the edge', [-.75, R, .7], a(at(1, 'edge') - .1, L[2]), { dx: 250, dy: 330, ...Y }); if (t > at(1, 'split') - .1 && t < at(1, 'edge') - .1) stacks.forEach((s, i) => i % 2 || label('split', [X[i], s.pin.position.y + s.L, .4], a(at(1, 'split') - .1, at(1, 'edge') - .1), { dy: -300 - (i === 2 ? 90 : 0) }));
    const bw = (x, y, z) => bar.localToWorld(new THREE.Vector3(x, y, z)); bar.updateMatrixWorld();
    label('straight line', bw(4.9, 1.6, 0), a(at(2, 'straight') - .1, L[3]), { dx: 170, dy: -90, size: 52, ...Rd }); for (const i of [3, 4]) label('off', bw(X[i], 1.5, OFF[i]), a(at(2, 'straight'), L[3]), { dx: i === 3 ? -260 : 260, dy: i === 3 ? 0 : 60, size: 50, ...Y });
    label('jammed', [X[3], 2.6, .4], a(tJam, L[4] + .9), { dx: -30, dy: -330, size: 56, ...Rd });
    label('its split', [0, Q - .2, .8], a(tSec + .1, tClick - .05), { dx: 280, dy: -120 }); label('click', [0, Q, .8], a(tClick, at(4, 'moves') + .3), { dx: 280, dy: -170, size: 66, ...G }); label('tiny ledge', [-.36, Q, .8], a(tLedge, L[5]), { dx: -120, dy: 260, size: 54, ...Y });
    if (B && t >= L[5]) { label('stuck up here', [X[ORDER[0]], R + .7, .4], a(L[5] + .1, at(5, 'different')), { dx: -60, dy: -400, ...G }); label('jammed', [X[ORDER[1]], 2.4, .4], a(at(5, 'different'), tL2 + .5), { dx: 60, dy: -380, size: 56, ...Rd }); }
    if (Cc || B && t > tL2) label(n + ' of 5', [0, 6.4, 0], a(B ? tL2 + .5 : tPick + .4, B ? L[6] : L[7]), { dy: -110, size: 64, ...(n === 5 ? G : Y) });
    label('all five', [0, 6.4, 0], a(at(6, 'five') - .1, tPick - .1), { dy: -110, size: 64, ...G });
    label('spool pin', [0, dB.position.y, 2.2], a(at(7, 'shaped'), at(7, 'they')), { dx: 230, dy: 250, size: 54, ...Y }); label('caught', [0, Q, .8], a(tCatch, tFeel), { dx: 280, dy: -170, size: 54, ...Rd }); label('click?', [0, Q, .8], a(tFeel, tTrap - .1), { dx: 280, dy: -170, size: 66, ...G }); label('trap', [0, Q, .8], a(tTrap - .1, L[8]), { dx: 280, dy: -170, size: 74, ...Rd });
  };
  const K = (t, v = 1) => ['click', t, v], S = (t, v = 1) => ['swish', t, v], T1 = (t, v = 1) => ['clunk', t, v];
  return { scene, update, titleEnd: 3, sfx: [...passA.map(p => K(p[1], .9)), T1(tOpen + .1, 1.1), S(L[1], .7), ...[0, 1, 2, 3, 4].map(i => K(at(1, 'split') + i * .07, .4)), S(L[2], .8), ...[0, 1, 2, 3, 4].map(i => K(tHoles + i * .1, .6)), S(at(2, 'perfectly')), S(L[3], .7), T1(tJam, 1), S(tSec, .7), K(tClick, 1.4), T1(tLedge, .7), T1(at(5, 'different'), .7), ...passB.slice(1).map(p => K(p[1], 1.1)), S(L[6], .8), ...[0, 1, 2, 3, 4].map(i => K(tKey + .05 + i * .06, .7)), T1(at(6, 'at'), 1), ...passC.map(p => K(p[1], 1.1)), T1(tTurn + .3, 1.1), S(L[7]), S(tSpool, .7), T1(tCatch + .1, 1), K(tFeel + .2, 1.2), T1(tTrap, 1.2), ...[0, 1, 2, 3].map(i => K(L[8] + .4 + i * .62, .5)), ['ding', at(8, 'liar'), .5]] };
};
