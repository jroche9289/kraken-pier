export default k => {
  const { THREE, env, camera, ramp, mix, clamp, line, at, mat, mesh, box, sun, fly, label } = k;
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = .75;
  const blue = new THREE.Color('#1d49d6'), sand = new THREE.Color('#d98a3d'); scene.background = blue.clone();
  sun(scene, -7, 14, 12, 2.6, 14);
  const floor = mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: .28 }), 0, -4.2, 0); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const steel = mat('#cfd6e2', { metalness: 1, roughness: .28 }), brass = mat('#f0b440', { metalness: 1, roughness: .3 }), body = mat('#8f9bb3', { metalness: .9, roughness: .38, side: 2 });
  const cut = mat('#ff5a3c', { roughness: .8 }), dark = mat('#2a1418', { roughness: 1 });
  const R = 1.5, X = [-3, -1.5, 0, 1.5, 3], C = [.35, -.3, .1, -.45, .25], WRONG = [-.35, .3, .1, .3, -.4], REST = -.75;
  const lock = new THREE.Group(); scene.add(lock);
  const half = () => {
    const s = new THREE.Shape(); s.moveTo(0, R); s.lineTo(0, 6.2); s.lineTo(1.0, 6.2); s.quadraticCurveTo(1.2, 6.2, 1.2, 6); s.lineTo(1.2, Math.sqrt(2.35 ** 2 - 1.44)); s.absarc(0, 0, 2.35, Math.acos(1.2 / 2.35), -Math.PI / 2, true); s.lineTo(0, -R); s.absarc(0, 0, R, -Math.PI / 2, Math.PI / 2, false);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 9, bevelEnabled: false, curveSegments: 40 }); geo.rotateY(Math.PI / 2); geo.translate(-4.5, 0, 0); return mesh(geo, body);
  };
  const back = half(), front = half(); front.material = body.clone(); front.material.transparent = true; front.renderOrder = 6; front.scale.z = -1; lock.add(back, front);
  lock.add(box(9, 4.7, .02, cut, 0, 3.85, .012), box(9, .85, .02, cut, 0, -1.925, .012));
  // plug and everything that turns with it
  const plug = new THREE.Group(); lock.add(plug);
  const cyl = (r, h, m, seg = 40) => mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
  const glass = cyl(1.47, 9.1, new THREE.MeshStandardMaterial({ color: '#ffe2a0', transparent: true, opacity: .2, roughness: .1, depthWrite: false, side: 2 })); glass.rotation.z = Math.PI / 2; glass.castShadow = false; glass.renderOrder = 5; plug.add(glass);
  for (const x of [-4.6, 4.6]) { const r = mesh(new THREE.TorusGeometry(1.42, .13, 12, 60), brass, x); r.rotation.y = Math.PI / 2; plug.add(r); }
  const cam = box(.35, 3.1, .9, brass, 5, -.6, 0, .12); plug.add(cam);
  const springGeo = (() => { const p = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2 * 7; p.push(new THREE.Vector3(Math.cos(a) * .27, i / 160 * 3, Math.sin(a) * .27)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 320, .05, 8); })();
  const D = 1.9, stacks = X.map((x, i) => {
    lock.add(box(.94, 4.35, .02, dark, x, R + 2.17, .02));
    const L = R - C[i], pin = new THREE.Group(), b = cyl(.38, L - .35, brass); b.position.y = .35 + (L - .35) / 2; const tip = mesh(new THREE.CylinderGeometry(.38, .12, .35, 40), brass, 0, .175); pin.add(b, tip); plug.add(pin); pin.position.x = x;
    const drv = mesh(new k.RoundedBoxGeometry(.01, .01, .01), steel); drv.geometry = new THREE.CylinderGeometry(.38, .38, D - .04, 40); lock.add(drv); drv.position.x = x;
    const sp = mesh(springGeo, steel, x); lock.add(sp);
    return { pin, drv, sp, L };
  });
  const profile = (cuts, x) => { if (x > 4.35) return -9; let y = Math.min(.85, .85 - (x - 3.75) * 2.4); cuts.forEach((c, i) => { y = Math.min(y, c + Math.max(0, Math.abs(x - X[i]) - .22) * 1.15); }); return Math.max(y, -.98); };
  const key = (cuts, m) => {
    const s = new THREE.Shape(); s.moveTo(-6, -1); for (let x = -6; x <= 4.35; x += .03) s.lineTo(x, profile(cuts, x)); s.lineTo(4.3, -1); s.closePath();
    const grp = new THREE.Group(), blade = mesh(new THREE.ExtrudeGeometry(s, { depth: .26, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1 }), m, 0, 0, -.13);
    const b = new THREE.Shape(); b.absellipse(0, 0, 2.1, 1.9, 0, 7); const h = new THREE.Path(); h.absellipse(-.9, 0, .5, .5, 0, 7); b.holes.push(h);
    grp.add(blade, mesh(new THREE.ExtrudeGeometry(b, { depth: .3, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, curveSegments: 48 }), m, -7.6, -.1, -.15), box(.5, 2.5, .5, m, -5.6, -.1, 0, .1)); return grp;
  };
  const good = key(C, mat('#ffc93c', { metalness: .95, roughness: .25 })), bad = key(WRONG, mat('#ff6a4d', { metalness: .7, roughness: .35 })); plug.add(good, bad);
  const shear = box(9.3, .07, .07, new THREE.MeshBasicMaterial({ color: '#fff', transparent: true }), 0, R, .62); shear.castShadow = false; lock.add(shear);
  const pick = new THREE.Group(); { const c = new THREE.CatmullRomCurve3([[-12, -.9, 0], [-4, -.85, 0], [2.4, -.85, 0], [2.85, -.6, 0], [3, -.35, 0]].map(p => new THREE.Vector3(...p))); pick.add(mesh(new THREE.TubeGeometry(c, 80, .09, 10), steel), box(4, .5, .3, mat('#ff5a3c'), -13, -.9, 0, .12)); } lock.add(pick);

  // ancient Egyptian wooden lock
  const wood = c => mat(c, { roughness: .85 }), old = new THREE.Group(); scene.add(old);
  const tex = k.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(70,30,0,${.05 + k.rand(i) * .2})`; c.lineWidth = 1 + k.rand(i + 9) * 3; c.beginPath(); const y = k.rand(i + 3) * h; c.moveTo(0, y); c.bezierCurveTo(80, y + 9, 160, y - 9, w, y + 3); c.stroke(); } });
  const w1 = wood('#8a5228'), w2 = wood('#d9a25f'), w3 = wood('#f0d3a0'), w4 = wood('#5d3216');[w1, w2, w3, w4].forEach(m => m.map = tex);
  old.add(box(6, 9, .8, w1, 0, 0, -1.6, .1), box(6, 3.4, .9, w1, 0, 2.6, -.75, .08), box(6, 1.4, 2.2, w1, 0, -2.7, -.1, .08));
  const bolt = new THREE.Group(); bolt.add(box(12, .5, 1.7, w2, 0, .55, 0, .05), box(12, .5, 1.7, w2, 0, -1.65, 0, .05), box(12, 1.8, .3, w2, 0, -.5, -.7)); old.add(bolt);
  const opins = [-1.4, 0, 1.4].map(x => { const p = new THREE.Group(); p.add(box(.5, 2.3, .5, w3, 0, 1.15, 0, .06), box(.8, .35, .7, w3, 0, 2.3, 0, .06)); p.position.set(x, .3, .2); old.add(p); return p; });
  const okey = new THREE.Group(); okey.add(box(11, .45, .7, w4, -3.6, 0, 0, .1)); for (const x of [-1.4, 0, 1.4]) okey.add(box(.38, .75, .38, w4, x, .5, 0, .06)); old.add(okey);

  const tCut = at(1, 'half'), tWrong = line(3), tRight = line(4), tTurn = at(5, 'turns'), tOld = line(7), tPick = line(8), tLift = at(4, 'lifts');
  const keys = [
    [0, [-19, 8, 25], [-3, 1, 0], 34], [1.6, [-15, 7, 26], [-1.6, 1.3, 0], 34], [4.8, [-8, 5, 25], [-.4, 1.6, 0], 33],
    [tCut + .1, [-13, 7, 29], [0, 1.5, 0], 32], [line(2), [-5, 4.6, 30], [0, 1.7, 0], 32],
    [at(2, 'pins'), [-4.6, 3.6, 14.5], [-1, 2.2, 0], 34], [at(2, 'barrel'), [-2.6, 2.4, 10.5], [-1.2, 1.2, 0], 34],
    [tWrong + .8, [-9, 5, 28], [-.3, 1.5, 0], 32], [line(4) - .2, [-3, 4, 27], [.2, 1.6, 0], 32],
    [tLift + .8, [-2, 2.8, 22], [0, 1.4, 0], 32], [line(5) + .6, [-9, 5, 27], [-.4, 1.1, 0], 34],
    [tTurn + 1.2, [-17, 7, 25], [-2.4, .6, 0], 34], [line(6) + .3, [-21, 6, 37], [-17, .4, 0], 34, true], [tOld - .05, [-16, 3, 30], [-15.4, .3, 0], 32],
    [tOld, [-11, 6, 26], [-.6, .2, 0], 34, true], [tPick - .1, [-4, 3.4, 23], [0, .1, 0], 34],
    [tPick, [-12, 6, 28], [-.8, 1.4, 0], 32, true], [k.dur, [-5, 3.4, 21], [.4, 1.4, 0], 32]];
  // slide position of a key: far left, in, out again
  const slide = (t, a, b, c, d) => -15 * (1 - ramp(t, a, b)) - 15 * ramp(t, c, d);
  const update = t => {
    const ancient = t >= tOld && t < tPick; old.visible = ancient; lock.visible = !ancient;
    const bg = ancient ? sand : blue; scene.background.copy(bg);
    fly(camera, keys, t);
    const f = t < 3 ? 0 : ramp(t, tCut - .15, tCut + .9); front.visible = f < 1; const xray = ramp(t, at(0, 'lifting') - .3, at(0, 'lifting') + .3) * (1 - ramp(t, line(1), line(1) + .4)); front.material.opacity = 1 - .86 * xray; front.material.depthWrite = xray < .01; front.position.set(0, -f * 1, f * 16); front.rotation.x = f * .8;
    const out = line(6) + .2; // key pulled out to look at it
    let gx = t < 5 ? slide(t, .1, .75, 60, 61) : t < tPick ? slide(t, tRight - .1, tLift + .5, line(6) - .25, line(6) + .45) : -30;
    if (t > 5 && t < tRight - .2) gx = t < tCut + 1 ? -15 * ramp(t, line(1), tCut) : -30;
    const bx = slide(t, tWrong, tWrong + 1.3, tRight - .75, tRight - .1);
    good.position.x = gx; bad.position.x = bx; good.visible = gx > -29; bad.visible = bx > -14.9;
    const free = t < 5 ? ramp(t, .9, 1.4) - ramp(t, 1.9, 2.4) : ramp(t, tTurn - .1, tTurn + .7) - ramp(t, line(6) - .6, line(6) - .25);
    const jam = (t > tWrong + 1.4 && t < tRight - .8 ? Math.sin(t * 22) * .035 * (Math.sin(t * 3) > 0) : 0) + (t > at(2, 'barrel') ? 1 : 0) * (t < tWrong ? Math.sin(t * 24) * .03 : 0);
    plug.rotation.x = free * 1.35 + jam;
    const top = (kx, cuts, x) => { let y = -9; for (let d = -.12; d <= .13; d += .06) y = Math.max(y, x + d - kx > 4.35 ? -9 : profile(cuts, x + d - kx)); return y; };
    stacks.forEach((s, i) => {
      let y = REST; if (good.visible) y = Math.max(y, top(gx, C, X[i])); if (bad.visible) y = Math.max(y, top(bx, WRONG, X[i]));
      if (t > tPick) y = Math.max(y, REST + clamp(Math.sin((t - tPick) * 6 - i * .9)) * .9 * (i === 4 ? 1 : .15));
      s.pin.position.y = y; const b = y + s.L; s.drv.position.y = b + D / 2 + .02; const st = b + D; s.sp.position.y = st; s.sp.scale.y = (5.8 - st) / 3;
    });
    pick.visible = t > tPick; pick.position.set(-8 * (1 - ramp(t, tPick, tPick + .8)), .12 * Math.sin((t - tPick) * 6), 0);
    const ok = (t > tLift + .45 && t < line(6) - .2); shear.visible = t > at(2, 'gap') - .2 && !ancient && t < tPick || ok; shear.material.color.set(ok ? '#ffd32a' : '#fff'); shear.scale.set(1, ok ? 1.6 : 1, 1);
    if (ancient) { const u = ramp(t, at(7, 'lifting') - .1, at(7, 'wooden') + .4), s = ramp(t, at(7, 'keys') + .1, at(7, 'four') + .6); okey.position.set(-9 * (1 - ramp(t, tOld, at(7, 'lifting') - .1)) + s * 2.6, -.95 + u * .82, .2); bolt.position.x = s * 2.6; opins.forEach(p => p.position.y = -.25 + u * 1.12); }
    // labels
    const a = (s, e) => ramp(t, s, s + .25) * (1 - ramp(t, e - .25, e));
    label('barrel', [2, -.9, 1.3], a(at(1, 'barrel'), line(2)), { dy: 190 }); label('pins', [1.5, 3, .4], a(at(1, 'pins'), line(2)), { dy: -330 });
    label('top pin', [-1.5, 2.4, .4], a(at(2, 'two'), at(2, 'gap')), { dx: 330, dy: -60 }); label('bottom pin', [-1.5, .2, .4], a(at(2, 'two'), at(2, 'gap')), { dx: 330, dy: 110 });
    label('the gap', [-.75, R, .7], a(at(2, 'gap'), tWrong), { dx: 250, dy: -190, bg: '#ffd32a' });
    label('too high', [-1.5, 2.0, .4], a(at(3, 'too'), line(4) - .7), { dy: -360, bg: '#ff5a3c', ink: '#fff' }); label('too low', [3, 1.3, .4], a(at(3, 'low') - .2, line(4) - .7), { dy: 330, bg: '#ff5a3c', ink: '#fff' });
    if (t > line(6) && t < tOld) C.forEach((c, i) => label(String(Math.round((c + .5) * 5) + 1), [X[i] + gx, c, .2], ramp(t, at(6, 'five') + i * .13, at(6, 'five') + i * .13 + .15), { dy: -150, bg: '#ffd32a', size: 52 }));
  };
  const click = (t, v = 1) => ['click', t, v], swish = (t, v = 1) => ['swish', t, v];
  return { scene, update, titleEnd: 4.9, sfx: [swish(.15), ...[0, 1, 2, 3, 4].map(i => click(.4 + i * .07, .6)), ['clunk', 1.7, .8], swish(tCut), ['clunk', at(2, 'jammed'), .9], swish(tWrong + .2), ...[0, 1, 2, 3, 4].map(i => click(tWrong + .7 + i * .11, .6)), ['clunk', at(3, 'block'), .8], swish(tRight), ...[0, 1, 2, 3, 4].map(i => click(tLift - .1 + i * .11, .8)), ['ding', tLift + .5, .7], ['clunk', tTurn + .6, 1.2], ...[0, 1, 2, 3, 4].map(i => click(at(6, 'five') + i * .13, .8)), ['wood', at(7, 'wooden') + .4, 1], ['wood', at(7, 'four') + .6, 1.2], ...[0, 1, 2, 3].map(i => click(tPick + 1 + i * .5, .6))], bed: 'room' };
};
