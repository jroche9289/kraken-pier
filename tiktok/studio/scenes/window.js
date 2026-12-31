export default k => {
  const { THREE, env, camera, ramp, mix, clamp, rand, line, at, mat, mesh, box, sun, fly, label, canvasTex } = k;
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = .55;
  // sky and cloud deck
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 32), new THREE.ShaderMaterial({ side: 1, depthWrite: false, uniforms: { lo: { value: new THREE.Color('#8ccdf2') }, hi: { value: new THREE.Color('#0b4fae') } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 lo,hi;void main(){gl_FragColor=vec4(mix(lo,hi,smoothstep(-.06,.5,p.y)),1.);\n#include <colorspace_fragment>\n}' })); scene.add(sky);
  const puff = canvasTex(256, 256, c => { for (let i = 0; i < 26; i++) { const a = rand(i) * 6.3, r = rand(i + 50) * 62, x = 128 + Math.cos(a) * r, y = 138 + Math.sin(a) * r * .6, q = 28 + rand(i + 99) * 34, g = c.createRadialGradient(x, y - 5, 0, x, y, q); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); } });
  const clouds = new THREE.Group(); scene.add(clouds);
  for (let i = 0; i < 90; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, opacity: 1, depthWrite: false, toneMapped: false })); const z = -60 - rand(i) * 200, q = 22 + rand(i + 7) * 34; s.scale.set(q * 1.7, q * .8, 1); s.position.set((rand(i + 3) - .5) * 420, -20 - rand(i + 5) * 16 + z * .08, z); s.renderOrder = -1; clouds.add(s); }
  sun(scene, -6, 9, 10, 2.1, 9, '#fff3e0');
  const wing = new THREE.Group(); { const s = new THREE.Shape(); s.moveTo(-3, 0); s.lineTo(9, 0); s.lineTo(13, 34); s.lineTo(10, 34); s.closePath(); const w = mesh(new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelSize: .25, bevelThickness: .25 }), mat('#aebccd', { metalness: .3, roughness: .4 })); w.rotation.x = -Math.PI / 2; wing.add(w, box(3, 3, .3, mat('#ff5a3c'), 11.8, 1.4, -34.5, .1)); wing.position.set(-9, -4.2, -8); w.castShadow = false; } scene.add(wing);

  const rr = (S, w, h, r) => { const x = -w / 2, y = -h / 2; S.moveTo(x + r, y); S.lineTo(x + w - r, y); S.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); S.lineTo(x + w, y + h - r); S.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); S.lineTo(x + r, y + h); S.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); S.lineTo(x, y + r); S.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return S; };
  const ring = (w, h, r, t, d, m, bev = .04) => { const s = rr(new THREE.Shape(), w + t * 2, h + t * 2, r + t); s.holes.push(rr(new THREE.Path(), w, h, r)); return mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, curveSegments: 24 }), m); };
  const HY = -1.42, W = 2.7, Hh = 3.9, RR = 1.15;
  // cabin wall
  const cabin = new THREE.Group(), cream = mat('#ece7dd', { roughness: .75 }); scene.add(cabin);
  { const s = new THREE.Shape(); s.moveTo(-9, -12); s.lineTo(9, -12); s.lineTo(9, 9); s.lineTo(-9, 9); s.closePath(); s.holes.push(rr(new THREE.Path(), W + .3, Hh + .3, RR + .15)); cabin.add(mesh(new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelSize: .12, bevelThickness: .12, curveSegments: 24 }), cream)); cabin.add(ring(W + .3, Hh + .3, RR + .15, .3, .16, mat('#d9d2c4'), .06)); cabin.children[1].position.z = .62;
    for (const x of [-4.2, 4.2]) cabin.add(box(.05, 24, .06, mat('#bdb5a5'), x, 0, .64));
    const shade = box(W + .3, 1.3, .06, mat('#d9d2c4'), 0, 1.75, .12, .02); cabin.add(shade, box(1, .12, .16, mat('#b9b09f'), 0, 1.2, .16, .05)); }
  // three panes
  const paneGeo = (hole) => { const s = rr(new THREE.Shape(), W, Hh, RR); if (hole) { const h = new THREE.Path(); h.absellipse(0, HY, .06, .06, 0, 7); s.holes.push(h); } return new THREE.ExtrudeGeometry(s, { depth: .12, bevelEnabled: false, curveSegments: 24 }); };
  const mk = (tint, hole) => { const p = new THREE.Group(), gl = new THREE.MeshPhysicalMaterial({ color: tint, transparent: true, opacity: .16, roughness: .05, metalness: 0, envMapIntensity: 1.6, side: 2, depthWrite: false }), rim = mat(tint, { roughness: .5 }); const a = mesh(paneGeo(hole), gl); a.castShadow = false; const f = ring(W, Hh, RR, .1, .14, rim, .02); p.add(a, f); p.gl = gl; p.rim = rim; p.f = f; scene.add(p); return p; };
  const scratch = mk('#ffffff'), middle = mk('#ffd32a', true), outer = mk('#2f7bff');
  const holeRing = mesh(new THREE.TorusGeometry(.075, .018, 10, 40), mat('#2b3242')); middle.add(holeRing); holeRing.position.set(0, HY, .13);
  const crackTex = canvasTex(1024, 1400, (c, w, h) => { c.strokeStyle = '#fff'; c.lineCap = 'round'; const X = w * .56, Y = h * .42; for (let i = 0; i < 15; i++) { let a = i / 15 * 6.283 + rand(i) * .3, x = X, y = Y; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 9; j++) { a += (rand(i * 9 + j) - .5) * .7; x += Math.cos(a) * 70; y += Math.sin(a) * 70; c.lineTo(x, y); } c.stroke(); } for (let q = 1; q < 5; q++) { c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= 15; i++) { const a = i / 15 * 6.283, r = q * 62 + rand(i % 15 + q * 20) * 40; c.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); } c.stroke(); } });
  const overlay = (tex, z, parent) => { const g = new THREE.ShapeGeometry(rr(new THREE.Shape(), W, Hh, RR), 24), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / W + .5, p.getY(i) / Hh + .5); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: 2, opacity: 0 })); m.position.z = z; m.renderOrder = 4; parent.add(m); return m; };
  const crack = overlay(crackTex, .14, outer);
  const frostTex = canvasTex(1024, 1024, (c, w) => { c.translate(w / 2, w / 2); for (let i = 0; i < 46; i++) { c.save(); c.rotate(i / 46 * 6.283 + rand(i) * .1); const L = 230 + rand(i + 5) * 230; for (let j = 0; j < L; j += 13) { const o = 1 - j / L; c.strokeStyle = `rgba(255,255,255,${Math.min(1, 1.5 * o)})`; c.lineWidth = 5 * o + 1; c.beginPath(); c.moveTo(70 + j, 0); c.lineTo(84 + j, 0); c.stroke(); const b = 34 * o * (.5 + rand(i * 40 + j)); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(70 + j, 0); c.lineTo(70 + j + b, s * b); c.stroke(); } } c.restore(); } });
  const frost = new THREE.Mesh(new THREE.CircleGeometry(.95, 60), new THREE.MeshBasicMaterial({ map: frostTex, transparent: true, depthWrite: false, opacity: 0, side: 2, toneMapped: false })); frost.position.set(0, HY, .16); frost.renderOrder = 6; middle.add(frost);
  // cutaway fuselage, for the side view
  const skin = new THREE.Group(); scene.add(skin); const alu = mat('#cdd5e0', { metalness: .85, roughness: .35 }), foam = mat('#ff8a5c', { roughness: .95 });
  for (const s of [-1, 1]) { skin.add(box(5, 5, .18, alu, 0, s * 4.6, -1.75), box(5, 5, 1.7, foam, 0, s * 4.65, -.75), box(5, 5, .2, cream, 0, s * 4.6, .25)); }
  // air: dots in the cabin, dots leaking through the hole into the gap
  const N = 230, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(.055, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), N); scene.add(dots);
  const M = 60, leak = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), M); scene.add(leak); dots.frustumCulled = leak.frustumCulled = false;
  const thin = new THREE.InstancedMesh(new THREE.SphereGeometry(.055, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff' }), 9); scene.add(thin); thin.frustumCulled = false;
  const arrows = [1.15, 0, -1.0].map(y => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#ff3d2e' }); const s = mesh(new THREE.CylinderGeometry(.09, .09, .9, 16), m, 0, 0, .75), h = mesh(new THREE.ConeGeometry(.24, .42, 24), m, 0, 0, .2); s.rotation.x = Math.PI / 2; h.rotation.x = -Math.PI / 2; g.add(s, h); g.position.y = y; scene.add(g); g.traverse(o => o.castShadow = false); return g; });
  const O = new THREE.Object3D(), put = (im, i, x, y, z, s) => { O.position.set(x, y, z); O.scale.setScalar(Math.max(s, .0001)); O.updateMatrix(); im.setMatrixAt(i, O.matrix); };

  const L = [0, 1, 2, 3, 4, 5, 6, 7].map(line), tHole = at(4, 'cabin'), tCrack = at(5, 'cracks');
  const keys = [
    [0, [.9, .6, 9.5], [0, 0, 0], 40], [2.4, [.15, -.9, 4.2], [0, -1.05, 0], 34], [L[1] - .1, [0, -1.1, 3.0], [0, -1.2, 0], 32],
    [L[1] + .9, [-6.5, 2, 9], [0, 0, -.2], 40], [L[2] - .1, [-9.5, 1.6, 6.8], [0, 0, -.4], 40],
    [L[2] + 1.1, [-13, .8, 1.6], [0, 0, -.3], 40], [L[3], [-12.4, .6, .4], [0, 0, -.5], 38], [L[4] - .1, [-10.5, .8, 2.8], [0, 0, -.6], 38],
    [L[4] + 1, [-2.6, -.6, 6.4], [0, -1.0, -.5], 34], [at(4, 'slips'), [-4.4, -.5, 5.6], [0, -.9, -.6], 34], [L[5] - .1, [-11, .3, .6], [0, 0, -.7], 38],
    [tCrack + .2, [-9.5, .8, -2.8], [0, 0, -.6], 38], [at(5, 'middle') + .3, [-10.5, .6, 1.4], [0, 0, -.6], 38], [L[6] - .1, [-10, .4, 1.4], [0, -.2, -.6], 38],
    [L[6] + .05, [.4, -.4, 5.4], [0, -.9, 0], 38, true], [L[7] - .1, [-.1, -1.1, 2.9], [0, -1.15, 0], 36], [k.dur, [.6, .4, 9.2], [0, -.05, 0], 40]];
  const update = t => {
    fly(camera, keys, t); clouds.position.x = -t * 1.6;
    const seat = t < L[1] + .15 || t >= L[6]; // passenger view, everything in place
    const open = seat ? 0 : ramp(t, L[1] + .1, L[1] + 1.3), side = !seat && t > L[2] + .1;
    cabin.visible = seat || open < 1; cabin.position.y = -open * 16; skin.visible = side; wing.visible = !side;
    const spread = open * mix(1, .62, ramp(t, L[2], L[2] + 1.1));
    scratch.position.z = mix(-.05, .9, spread) + (1 - ramp(t, L[2] + .3, L[2] + 1)) * open * .6; middle.position.z = mix(-.2, -.35, spread); outer.position.z = mix(-.35, -1.75, spread) - (1 - ramp(t, L[2], L[2] + 1)) * open * .5;
    for (const [p, on] of [[scratch, ramp(t, at(1, 'scratch') - .2, at(1, 'scratch'))], [middle, 0], [outer, 0]]) { p.f.visible = !seat; p.gl.opacity = seat ? .05 : .2; }
    const eOuter = (t > at(3, 'outer') && t < at(3, 'middle') || t > at(4, 'only') && t < L[5]) ? 1 : 0, eMid = (t > at(3, 'middle') && t < L[4] || t > at(5, 'middle') && t < L[6]) ? 1 : 0;
    outer.gl.opacity += eOuter * .4; middle.gl.opacity += eMid * .4; scratch.gl.opacity += (t > at(1, 'scratch') - .1 && t < at(1, 'two') ? .35 : 0);
    outer.scale.setScalar(1 + eOuter * .02 * Math.sin(t * 9)); middle.scale.setScalar(1 + eMid * .02 * Math.sin(t * 9));
    crack.material.opacity = t > tCrack && t < L[6] ? 1 : 0; outer.position.z -= 0;
    frost.material.opacity = t > L[6] ? ramp(t, at(6, 'moisture'), at(6, 'frost') + .5) * .95 : 0; frost.scale.setScalar(.5 + .5 * ramp(t, at(6, 'moisture'), at(6, 'around') + .4));
    // air
    const cab = side ? ramp(t, at(2, 'cabin') - .1, at(2, 'tire') + .3) : 0;
    for (let i = 0; i < N; i++) { const s = i * 1.7, on = clamp(cab * 1.6 - rand(i + 40) * .6); put(dots, i, (rand(i) - .5) * 2.4 + Math.sin(t * 2.1 + s) * .12, (rand(i + 11) - .5) * 9 + Math.sin(t * 1.7 + s * 2) * .16, 1.25 + rand(i + 23) * 4.2 + Math.cos(t * 1.9 + s) * .12, on); }
    for (let i = 0; i < 9; i++) put(thin, i, (rand(i) - .5) * 2, (rand(i + 11) - .5) * 9, -2.6 - rand(i + 23) * 3.5 + Math.cos(t + i) * .2, side && t > at(2, 'thin') - .3 ? 1 : 0);
    const mz = middle.position.z, oz = outer.position.z, sz = scratch.position.z;
    for (let i = 0; i < M; i++) { const born = tHole + i * .055, u = t - born; let x, y, z, s = side && u > 0 ? 1 : 0; const a = clamp(u / .5), b = ramp(u, .5, 1.6), ty = (rand(i + 5) - .5) * 3.3, tz = mix(oz + .3, mz - .12, rand(i + 9));
      if (a < 1) { x = 0; y = mix(-.4 + rand(i) * .8, HY, a); z = mix(sz - .15, mz + .1, a); } else { x = mix(0, (rand(i + 2) - .5) * 1.8, b) + Math.sin(t * 2 + i) * .06; y = mix(HY, ty, b) + Math.sin(t * 2.3 + i * 2) * .07; z = mix(mz, tz, b); }
      if (t > tCrack && i % 3 === 0) { const q = ((t - tCrack) * .8 + rand(i)) % 1; x = 0; y = mix(HY, .3, q); z = mix(mz, oz - 2.2, q); s *= 1 - q * .5; } else if (t > tCrack + .1) s = 0;
      put(leak, i, x, y, z, s); }
    dots.instanceMatrix.needsUpdate = leak.instanceMatrix.needsUpdate = thin.instanceMatrix.needsUpdate = true;
    const onOuter = t > at(3, 'outer') && t < at(3, 'middle') || t > at(4, 'only') - .2 && t < at(5, 'middle'), push = t > at(2, 'pushes') - .1 && t < L[6] && !(t > L[4] - .1 && t < at(4, 'only') - .2);
    const z = onOuter ? oz + .14 : t < L[3] ? sz + .16 : mz + .14; arrows.forEach((a, i) => { a.visible = push && side; a.position.z = z + .12 + .12 * Math.sin(t * 8); a.scale.setScalar(onOuter || t >= L[3] ? .62 : 1); a.position.x = -1.45; });
    // labels
    const a = (s, e) => ramp(t, s, s + .2) * (1 - ramp(t, e - .2, e));
    label('this hole', [0, HY, .1], a(1.0, L[1]), { dx: 250, dy: 150, bg: '#ffd32a', size: 48 });
    label('scratch guard', [0, 1.9, scratch.position.z], a(at(1, 'scratch') - .1, L[2]), { dx: 130, dy: -190 });
    label('middle', [0, 1.9, mz], a(at(1, 'two'), L[2]), { dx: 0, dy: -320, bg: '#ffd32a' }); label('outer', [0, 1.9, oz], a(at(1, 'two'), L[2]), { dx: -170, dy: -190, bg: '#2f7bff', ink: '#fff' });
    label('thin air', [0, 3.1, -3.4], a(at(2, 'thin'), L[3] - .1)); label('cabin air', [0, 3.1, 3], a(at(2, 'cabin'), L[3] - .1), { bg: '#ffd32a' });
    label('takes the push', [0, 1.95, oz], a(at(3, 'outer'), L[4]), { dx: -120, dy: -230, bg: '#2f7bff', ink: '#fff' }); label('backup', [0, 1.95, mz], a(at(3, 'middle'), L[4]), { dx: 150, dy: -330, bg: '#ffd32a' });
    label('the hole', [0, HY, mz], a(L[4] + .3, at(4, 'slips')), { dx: 190, dy: 170, bg: '#ffd32a' });
    label('cracked', [0, 1.95, oz], a(tCrack, L[6]), { dx: -120, dy: -230, bg: '#ff5a3c', ink: '#fff' }); label('holding', [0, 1.95, mz], a(at(5, 'middle'), L[6]), { dx: 150, dy: -330, bg: '#ffd32a' });
    label('frost ring', [.5, HY + .5, 0], a(at(6, 'frost'), L[7]), { dx: 160, dy: -230 }); label('hi', [0, HY, .1], a(at(7, 'hi') - .1, k.dur + 1), { dx: 190, dy: 130, bg: '#ffd32a', size: 56 });
  };
  return { scene, update, titleEnd: 3.4, sfx: [['swish', 1.2, .6], ['swish', L[1] + .1, 1], ['click', at(1, 'scratch'), 1], ['click', at(1, 'two'), 1], ['swish', L[2] + .2, .7], ['clunk', at(2, 'pushes'), .8], ['click', at(3, 'outer'), 1], ['click', at(3, 'middle'), 1], ['hiss', tHole, 1], ['crack', tCrack, 1.2], ['clunk', at(5, 'middle'), 1], ['ding', at(6, 'frost'), .5], ['ding', at(7, 'hi'), .7]], bed: 'plane' };
};
