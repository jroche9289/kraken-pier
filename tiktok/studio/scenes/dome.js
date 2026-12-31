export default k => {
  const { THREE, env, renderer, camera, ramp, mix, clamp, rand, line, at, mat, mesh, box, sun, fly, label, canvasTex } = k;
  // metres. The dome springs from y = 0; the cathedral floor is 53 m below.
  const L = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(line), FLOOR = -53, R0 = 22.5, TOP = 31.5;
  const rho = h => Math.sqrt(36 * 36 - h * h) - 13.5; // pointed profile
  const cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const skyMat = new THREE.ShaderMaterial({ side: 1, depthWrite: false, uniforms: { lo: { value: new THREE.Color('#ffe0b0') }, hi: { value: new THREE.Color('#2f7fcf') } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 lo,hi;void main(){gl_FragColor=vec4(mix(lo,hi,smoothstep(-.02,.45,p.y)),1.);\n#include <colorspace_fragment>\n}' });
  const world = () => { const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = .35; s.add(new THREE.Mesh(new THREE.SphereGeometry(700, 32, 24), skyMat)); return s; };
  // ---- textures
  const noise = (c, w, h, n, a) => { for (let i = 0; i < n; i++) { c.fillStyle = rand(i) > .5 ? `rgba(255,240,210,${a})` : `rgba(60,30,10,${a})`; c.fillRect(rand(i + 1) * w, rand(i + 2) * h, 2 + rand(i + 3) * 26, 1 + rand(i + 4) * 8); } };
  const stoneTex = canvasTex(1024, 1024, (c, w, h) => { c.fillStyle = '#d9cbb0'; c.fillRect(0, 0, w, h); for (let r = 0; r < 12; r++) for (let q = -1; q < 7; q++) { const x = q * 160 + (r % 2) * 80, y = r * 85.34; c.fillStyle = `hsl(38 ${24 + rand(r * 9 + q) * 10}% ${70 + rand(r * 7 + q * 3) * 12}%)`; c.fillRect(x + 2, y + 2, 156, 81); } noise(c, w, h, 900, .05); });
  const bc = n => `hsl(${13 + rand(n) * 9} ${52 + rand(n + 4) * 14}% ${41 + rand(n + 8) * 13}%)`;
  // the brick bond: upright bricks 3 courses tall, stepping one unit sideways each course
  const P = 11, brickTex = canvasTex(1100, 1100, (c, w, h) => { const U = 1100 / 33; c.fillStyle = '#cdb898'; c.fillRect(0, 0, w, h); for (let r = -3; r < 33; r++) for (let q = -4; q < 4; q++) { const y = h - (r + 1) * U, x0 = (r + q * P) * U; for (const [a, l] of [[1, 4], [5, 4]]) { c.fillStyle = bc(r * 31 + q * 7 + a); c.fillRect(x0 + a * U + 2, y + 2, l * U - 4, U - 4); } c.fillStyle = `hsl(20 62% ${32 + rand(r + q * 5) * 6}%)`; c.fillRect(x0 + 2, y - 2 * U + 2, U - 4, 3 * U - 4); } });
  const tileTex = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#8c3a1e'; c.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let q = 0; q < 16; q++) { c.fillStyle = `hsl(${12 + rand(r * 17 + q) * 8} 58% ${42 + rand(r * 3 + q * 13) * 12}%)`; c.fillRect(q * 32 + 1, r * 32 + 2, 30, 29); } });
  const woodTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#b98a55'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(70,35,5,${.08 + rand(i) * .22})`; c.lineWidth = 1 + rand(i + 9) * 3; const y = rand(i + 3) * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(80, y + 7, 160, y - 7, w, y); c.stroke(); } });
  const wood = mat('#fff', { map: woodTex, roughness: .9 }), stone = mat('#fff', { map: stoneTex, roughness: .9, side: 2 }), skin = mat('#c98d66', { roughness: .7 }), sleeve = mat('#2f5fa8', { roughness: .95 }), mortar = mat('#d8ccb4', { roughness: 1 });
  // eight curved sails
  const shell = (out, m, rep) => { const g = new THREE.BufferGeometry(), pos = [], uv = [], idx = [], n = 48; for (let s = 0; s < 8; s++) { const a0 = (s - .5) * Math.PI / 4, a1 = a0 + Math.PI / 4; for (let i = 0; i <= n; i++) { const h = TOP * i / n, r = rho(h) + out, w = r * .7654; for (const [a, u] of [[a0, -.5], [a1, .5]]) { pos.push(Math.sin(a) * r, h, Math.cos(a) * r); uv.push(u * w / rep, 38 * Math.asin(h / 38) / rep); } if (i < n) { const b = s * (n + 1) * 2 + i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return mesh(g, m); };
  const octWall = (r, y0, y1, m, rep) => { const g = new THREE.CylinderGeometry(r, r, y1 - y0, 8, 1, true, Math.PI / 8); const w = r * .7654 * 8 / rep, u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w, u.getY(i) * (y1 - y0) / rep); return mesh(g, m, 0, (y0 + y1) / 2, 0); };
  const apo = R0 * Math.cos(Math.PI / 8);

  // ---- inside the crossing
  const inside = world(), sunIn = sun(inside, 30, 90, 40, 3.2, 45, '#ffe2b0'); inside.add(new THREE.HemisphereLight('#bcd9ff', '#b98d5c', 1.5));
  inside.add(octWall(R0, FLOOR, 0, stone, 12));
  const glow = new THREE.MeshBasicMaterial({ color: '#fff1c9' }), trim = mat('#8f9a8c', { roughness: .8 }), shade = mat('#5e4a38', { roughness: 1 });
  for (let s = 0; s < 8; s++) { const p = new THREE.Group(); p.rotation.y = s * Math.PI / 4; const c = mesh(new THREE.CircleGeometry(2.6, 40), glow, 0, -9, -apo + .15), t = mesh(new THREE.TorusGeometry(2.8, .45, 10, 48), trim, 0, -9, -apo + .15); p.add(c, t, box(17.4, .7, 1, trim, 0, -15, -apo + .3), box(17.4, .6, .9, trim, 0, -2.6, -apo + .3));
    const a = new THREE.Shape(); const hw = s % 2 ? 4 : 6.4; a.moveTo(-hw, 0); a.lineTo(-hw, 17); a.quadraticCurveTo(-hw, 25, 0, 30); a.quadraticCurveTo(hw, 25, hw, 17); a.lineTo(hw, 0); p.add(mesh(new THREE.ShapeGeometry(a, 20), shade, 0, FLOOR, -apo + .12)); inside.add(p); }
  const floorTex = canvasTex(512, 512, (c, w) => { c.fillStyle = '#e6dcc6'; c.fillRect(0, 0, w, w); c.fillStyle = '#7f5a48'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) c.fillRect(i * 64, j * 64, 64, 64); }); floorTex.repeat.set(4, 4);
  const fl = mesh(new THREE.CircleGeometry(R0, 8, Math.PI / 8), mat('#fff', { map: floorTex, roughness: .5 }), 0, FLOOR, 0); fl.rotation.x = -Math.PI / 2; inside.add(fl);
  const rim = octWall(R0 + 2.1, -1, .02, stone, 12); inside.add(rim); const rg = new THREE.RingGeometry(R0 - .05, R0 + 2.4, 8, 1, Math.PI / 8), rimTop = mesh(rg, mortar, 0, .02, 0); rimTop.rotation.x = -Math.PI / 2; inside.add(rimTop);
  const inBrick = mat('#fff', { map: brickTex, roughness: .95, side: 2, clippingPlanes: [cut], clipShadows: true }), domeIn = shell(0, inBrick, 7), domeOut = shell(1.6, inBrick, 7); inside.add(domeIn, domeOut);
  const lip = mesh(new THREE.RingGeometry(.93, 1, 8, 1, Math.PI / 8), mat('#e08a55', { side: 2 })); lip.rotation.x = -Math.PI / 2; inside.add(lip);
  // little people
  const person = (c, x, y, z, s = 1) => { const g = new THREE.Group(), m = mat(c, { roughness: .95 }); g.add(mesh(new THREE.CylinderGeometry(.2, .42, 1.25, 16), m, 0, .62, 0), mesh(new THREE.SphereGeometry(.21, 20, 16), skin, 0, 1.5, 0), mesh(new THREE.CylinderGeometry(.24, .2, .16, 16), m, 0, 1.68, 0)); for (const e of [-.07, .07]) g.add(mesh(new THREE.SphereGeometry(.028, 10, 8), mat('#2a1c14'), e, 1.53, .195)); const arm = mesh(new THREE.CapsuleGeometry(.075, .6, 4, 10), m, .3, 1.02, .16); arm.rotation.set(-.9, 0, .5); g.add(arm); g.arm = arm; g.position.set(x, y, z); g.scale.setScalar(s); return g; };
  const crowd = new THREE.Group(); for (let i = 0; i < 26; i++) crowd.add(person(['#a33327', '#3a5a40', '#d9a441', '#4b3b6b', '#e8e0cf'][i % 5], (rand(i) - .5) * 26, FLOOR, (rand(i + 9) - .5) * 24)); inside.add(crowd);
  const doubters = [['#a33327', -1.5], ['#e8c35a', -.1], ['#3a5a40', 1.35]].map(([c, x]) => { const p = person(c, x, .05, -apo - .9, 1); inside.add(p); return p; });
  // the timber frame nobody can build
  const frame = new THREE.Group(); { const M = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), wood, 420); M.castShadow = M.receiveShadow = true; M.frustumCulled = false; let n = 0; const o = new THREE.Object3D(), beam = (a, b, w = .5) => { o.position.copy(a).add(b).multiplyScalar(.5); o.lookAt(b); o.scale.set(w, w, a.distanceTo(b)); o.updateMatrix(); M.setMatrixAt(n++, o.matrix); };
    const V = (r, a, y) => new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r);
    for (let s = 0; s < 8; s++) { const a = (s + .5) * Math.PI / 4, b = a + Math.PI / 4; for (let i = 0; i < 6; i++) { const y = i * 5, y2 = y + 5, r = rho(y) - 1.4, r2 = rho(y2) - 1.4; beam(V(r, a, y), V(r2, a, y2), .7); beam(V(r, a, y), V(r, b, y)); beam(V(3, a, y), V(r2, a, y2), .4); beam(V(3, a, y), V(r, a, y), .4); } for (let i = 0; i < 10; i++) { const y = FLOOR + i * 5.3; beam(V(15, a, y), V(15, a, y + 5.3), .7); beam(V(15, a, y), V(15, b, y + 5.3), .35); beam(V(15, a, y), V(15, b, y), .4); } } M.count = n; frame.add(M); frame.M = M; frame.n = n; } inside.add(frame);
  // work platform under your feet
  const deck = new THREE.Group(); for (let i = 0; i < 9; i++) deck.add(box(.42, .1, 3.4, wood, (i - 4) * .45, 0, 0, .02)); deck.add(box(4.6, .16, .16, wood, 0, -.14, 1.1), box(4.6, .16, .16, wood, 0, -.14, -1.3)); inside.add(deck);

  // ---- bricklaying, close up: a leaning patch of wall, top tipped towards you
  const close = world(); close.add(new THREE.HemisphereLight('#dcebff', '#c99a68', 1.3)); sun(close, 5, 9, 7, 3.1, 9, '#ffe6bd');
  for (let i = 0; i < 9; i++) { const h = mesh(new THREE.SphereGeometry(110, 32, 16), mat(['#7d9a63', '#94aa72', '#6d8c5c'][i % 3], { roughness: 1 }), (i - 4) * 95, -112 - rand(i) * 14, -260 - rand(i + 4) * 70); h.castShadow = h.receiveShadow = false; close.add(h); }
  for (let i = 0; i < 150; i++) { const x = (rand(i) - .5) * 190, z = -60 - rand(i + 40) * 120, q = 5 + rand(i + 8) * 5; const b = box(q, 8, q, mat(['#e9c58d', '#dba968', '#f0dab2'][i % 3]), x, -29, z), t = mesh(new THREE.ConeGeometry(q * .78, 3, 4), mat('#b5532f'), x, -23.6, z); t.rotation.y = Math.PI / 4; b.castShadow = t.castShadow = false; close.add(b, t); }
  const wall = new THREE.Group(); wall.rotation.x = .62; close.add(wall);
  const U = .5, bricks = [], BG = new k.RoundedBoxGeometry(4 * U - .07, U - .07, 1.3, 2, .04), VG = new k.RoundedBoxGeometry(U - .07, 3 * U - .07, 1.3, 2, .04);
  const bm = [...Array(6)].map((_, i) => mat(new THREE.Color().setStyle(['#b5532f', '#c4623a', '#a84a2b', '#bd5a38', '#c96f47', '#b04e30'][i]), { roughness: .95 })), vm = [mat('#8e3517', { roughness: .95 }), mat('#9b3d1c', { roughness: .95 })];
  const tUp = at(4, 'stand') - .1, tPinch = at(5, 'pinch'), tShift = at(6, 'shift');
  const BASE = -25, ROWS = 26; // rows below 0 are already built
  for (let r = BASE; r < ROWS; r++) for (let q = -3; q <= 3; q++) { const x0 = (r + q * P) * U; if (x0 < -16 || x0 > 14) continue;
    const add = (geo, m, x, y, type) => { const o = mesh(geo, m, x, y, 0); o.r = r; o.type = type; o.home = o.position.clone(); wall.add(o); bricks.push(o); return o; };
    if (r >= 0) add(VG, vm[(r + q + 30) % 2], x0 + U / 2, (r + 1.5) * U, 'v'); if (r === 0 || r === 1) add(new k.RoundedBoxGeometry((2 - r) * U - .07, U - .07, 1.3, 2, .04), bm[2], x0 + (9 + (2 - r) / 2) * U, (r + .5) * U, 'f'); // closers, where no upright comes up from below
    for (const a of r < 0 ? [0, 4, 8] : [1, 5]) { const o = add(BG, bm[Math.floor(rand(r * 13 + q * 5 + a) * 6)], x0 + (a + 2) * U, (r + .5) * U, 'f'); if (r < 0) { o.position.x = o.home.x = ((q * 3 + a / 4) * 4 + (r & 1) * 2) * U; } } }
  const bed = box(60, 60, .6, mortar, 0, BASE * U, -.5); wall.add(bed); const bedCut = new THREE.Plane(); bed.material = mortar.clone(); bed.material.clippingPlanes = [bedCut];
  const order = o => (o.type === 'v' ? 0 : .45) + (o.home.x + 9) / 18 * .5;
  // hands
  const hand = (side, len = 3.4) => { const g = new THREE.Group(); g.add(box(.62, .26, .74, skin, 0, 0, 0, .12)); for (let i = 0; i < 4; i++) { const f = mesh(new THREE.CapsuleGeometry(.075, .34, 4, 12), skin, (i - 1.5) * .155, -.05, -.5); f.rotation.x = 1.15; const f2 = mesh(new THREE.CapsuleGeometry(.07, .2, 4, 12), skin, (i - 1.5) * .155, -.25, -.7); f2.rotation.x = .3; g.add(f, f2); } const th = mesh(new THREE.CapsuleGeometry(.09, .3, 4, 12), skin, -side * .38, -.08, -.18); th.rotation.set(1.1, 0, side * .7); g.add(th); const arm = mesh(new THREE.CylinderGeometry(.2, .24, .7, 24), skin, 0, .02, .62); arm.rotation.x = Math.PI / 2; const sl = mesh(new THREE.CylinderGeometry(.33, .46, len, 24), sleeve, 0, 0, .8 + len / 2); sl.rotation.x = Math.PI / 2; g.add(arm, sl); return g; };
  const hR = hand(1, 16), hL = hand(-1, 16); close.add(hR, hL); const held = mesh(BG, bm[1]), heldV = mesh(VG, vm[0]); close.add(held, heldV);
  const sliders = [0, 1, 2].map(i => { const o = mesh(BG, bm[i + 2]); wall.add(o); return o; });

  // ---- outside, 1436
  const outside = world(); outside.add(new THREE.HemisphereLight('#cfe4ff', '#d9a066', 1.2)); sun(outside, -70, 80, 90, 3.4, 95, '#ffdca6');
  const tiles = mat('#fff', { map: tileTex, roughness: .85 }), marble = mat('#f1eadb', { roughness: .7 }), green = mat('#5d7a66', { roughness: .8 }), cathedral = new THREE.Group(); outside.add(cathedral);
  cathedral.add(shell(4, tiles, 6)); for (let s = 0; s < 8; s++) { const a = (s + .5) * Math.PI / 4, pts = []; for (let i = 0; i <= 20; i++) { const h = TOP * i / 20, r = rho(h) + 4.25; pts.push(new THREE.Vector3(Math.sin(a) * r, h, Math.cos(a) * r)); } cathedral.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .85, 8), marble)); }
  const top = mesh(new THREE.CylinderGeometry(6.4, 7.6, 1.8, 8, 1, false, Math.PI / 8), marble, 0, TOP + .4, 0); cathedral.add(top);
  const RO = R0 + 4.2, ap2 = RO * Math.cos(Math.PI / 8); const drum = mesh(new THREE.CylinderGeometry(RO, RO, 16, 8, 1, false, Math.PI / 8), marble, 0, -8, 0); cathedral.add(drum);
  for (let s = 0; s < 8; s++) { const p = new THREE.Group(); p.rotation.y = s * Math.PI / 4; p.add(box(20.6, 1.1, 1.2, marble, 0, -.4, ap2 + .3), box(19, .7, .4, green, 0, -2.6, ap2 + .1), box(19, .7, .4, green, 0, -14, ap2 + .1), box(.7, 11, .4, green, -8.6, -8.3, ap2 + .1), box(.7, 11, .4, green, 8.6, -8.3, ap2 + .1), mesh(new THREE.TorusGeometry(3.1, .6, 10, 40), green, 0, -8.3, ap2 + .1), mesh(new THREE.CircleGeometry(3, 40), mat('#2b2620'), 0, -8.3, ap2 + .12)); cathedral.add(p); }
  for (const a of [0, Math.PI / 2, -Math.PI / 2]) { const p = new THREE.Group(); p.rotation.y = a; const low = mesh(new THREE.CylinderGeometry(14, 14, 24, 8, 1, false, Math.PI / 8), marble, 0, -41, 25), cap = mesh(new THREE.SphereGeometry(13.4, 8, 10, Math.PI / 8, 6.3, 0, Math.PI / 2), tiles, 0, -29, 25); p.add(low, cap); for (let i = -1; i < 2; i++) p.add(box(1.8, 10, .5, mat('#2b2620'), i * 9 * (i ? .98 : 0), -41, 38 - Math.abs(i) * 5, .2)); for (const y of [-52, -46.5, -34, -30.5]) p.add(mesh(new THREE.CylinderGeometry(14.2, 14.2, .7, 8, 1, false, Math.PI / 8), green, 0, y, 25)); cathedral.add(p); }
  cathedral.add(box(38, 40, 70, marble, 0, -33, -55)); const gr = mesh(new THREE.PlaneGeometry(900, 900), mat('#cda878', { roughness: 1 }), 0, FLOOR, 0); gr.rotation.x = -Math.PI / 2; outside.add(gr);
  const house = [mat('#e9c58d'), mat('#dba968'), mat('#f0dab2'), mat('#cf9a62')], roof = mat('#b5532f', { roughness: .95 }), win = mat('#4a3524');
  for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, z = 44 + Math.floor(i / 2) * 9.5 - (i > 30 ? 230 : 0), far = i > 30, x = side * (far ? 60 + rand(i) * 60 : 19 + rand(i) * 3), w = 11, h = 11 + rand(i + 3) * 9, g = new THREE.Group(); g.add(box(w, h, 9.2, house[i % 4], 0, h / 2, 0)); const rf = mesh(new THREE.CylinderGeometry(.01, 7.4, 3, 4, 1), roof, 0, h + 1.4, 0); rf.rotation.y = Math.PI / 4; rf.scale.z = .95; g.add(rf); for (let r = 0; r < Math.floor(h / 4); r++) for (const q of [-2.4, 2.4]) g.add(box(.2, 1.9, 1.2, win, -side * w / 2, 2.6 + r * 4, q)); g.position.set(x, FLOOR, z); outside.add(g); }
  for (let i = 0; i < 9; i++) { const h = mesh(new THREE.SphereGeometry(110, 24, 12), mat('#7d9a63', { roughness: 1 }), (i - 4) * 120, FLOOR - 78, -330 - rand(i) * 60); h.castShadow = false; outside.add(h); }
  for (let i = 0; i < 12; i++) outside.add(person(['#a33327', '#3a5a40', '#d9a441', '#4b3b6b'][i % 4], (i % 2 ? 1 : -1) * (4 + rand(i) * 7), FLOOR, 60 + i * 5));
  const sheet = new THREE.Group(); { const m = mat('#f3e6c6', { roughness: 1, side: 2 }); const g = new THREE.PlaneGeometry(2.1, 2.7, 20, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 1.5) * .1 + Math.max(0, -p.getY(i) - .9) * .3); g.computeVertexNormals(); sheet.add(mesh(g, m)); const a = hand(1), b = hand(-1); a.position.set(1.12, -.75, .3); b.position.set(-1.12, -.75, .3); a.rotation.set(.9, .5, 0); b.rotation.set(.9, -.5, 0); sheet.add(a, b); sheet.scale.setScalar(.3); } outside.add(sheet);

  // ---- cameras (first person: every shot is from your eyes)
  const tDown = at(0, 'you'), tDrop = at(2, 'nothing') - .2, tThey = at(2, 'they') - .15, tWide = at(6, 'until');
  const eye = [0, 1.75, 21.2];
  const kIn = [[0, [3, FLOOR + 1.7, 12], [0, -26, -10], 62], [2.2, [2, FLOOR + 1.7, 9], [0, 0, -2], 66], [tDown - .05, [1, FLOOR + 1.7, 6], [0, 8, 0], 66],
    [tDown, [0, 1.75, 21.6], [0, -2, 0], 62, true], [tDown + 1.4, [0, 1.9, 19.9], [0, -22, 11], 70], [L[1] - .05, [0, 1.9, 20.1], [0, -18, 6], 70],
    [L[1] + 1, eye, [0, 2.4, -20], 60], [at(1, 'huge') - .3, eye, [0, 2.6, -20], 60], [L[2] - .1, eye, [0, 9, -8], 72], [tDrop, eye, [0, 5, -8], 72], [tDrop + 1.1, eye, [0, -16, 0], 66],
    [tThey, [0, 1.75, -11.4], [0, 1.2, -22], 40, true], [L[3], [0, 1.75, -12.4], [0, 1.2, -22], 40]];
  const kCl = [[L[3], [-5.5, 2.6, 8.4], [-.4, .2, 0], 48], [L[4] - .1, [-2.4, 3.2, 8.4], [-.2, .4, 0], 46], [tUp + .6, [.2, 2.9, 7.0], [.2, .6, 0], 44], [L[5] + 1.1, [2.6, 4.2, 13], [2.8, .7, 0], 48], [L[6], [2.6, 4.2, 12.4], [2.9, .9, .3], 48], [tWide, [1.6, 6.5, 17], [1.6, 3.6, 1.5], 50]];
  const kUp = [[tWide, [0, 0, 15], [0, 7, -14], 64], [L[7], [0, 0, 13], [0, 11, -13], 70], [L[7] + 1, [0, 0, 9], [0, 14, -5], 74], [L[8], [0, 0, 3], [0, 14, -.6], 76]];
  const kOut = [[L[8], [0, FLOOR + 1.7, 128], [0, FLOOR + 6, 60], 58], [at(8, 'look') - .1, [0, FLOOR + 1.7, 122], [0, FLOOR + 8, 40], 58], [at(8, 'look') + 1.4, [0, FLOOR + 1.7, 116], [0, -14, 0], 54], [L[9], [0, FLOOR + 1.7, 112], [0, -12, 0], 52], [k.dur, [0, FLOOR + 1.7, 108], [0, -11, 0], 50]];
  const show = { scene: inside, titleEnd: 3.6 };
  const setHand = (h, x, y, z, rx, ry, rz) => { h.position.set(x, y, z); h.rotation.set(rx, ry, rz); };
  const wp = new THREE.Vector3();
  show.update = t => {
    const bob = [Math.sin(t * 2.3) * .035, Math.sin(t * 3.1) * .03];
    const a = (s, e) => ramp(t, s, s + .2) * (1 - ramp(t, e - .2, e));
    if (t < L[3] || t >= tWide && t < L[8]) {
      show.scene = inside; const late = t >= tWide, H = late ? mix(5, TOP, ramp(t, tWide + .3, L[8] - .5)) : 0;
      fly(camera, late ? kUp : kIn, t); if (late) { const y = Math.min(H * .55, 14); camera.position.y += y; wp.copy(camera.position); }
      camera.position.x += bob[0]; camera.position.y += bob[1];
      if (late) { const ks = ramp(t, tWide, L[8]); camera.lookAt(0, mix(H * .75, TOP, ks), mix(-15, -.5, ks)); }
      cut.constant = H; domeIn.visible = domeOut.visible = late; lip.visible = late; lip.position.y = H; lip.scale.setScalar(rho(H) + 1.7);
      const day = late && t > L[7] ? (t - L[7]) * 3.2 : .6; sunIn.position.set(Math.sin(day) * 45, 85, Math.cos(day) * 45);
      const grow = ramp(t, at(1, 'huge') - .2, at(1, 'hold') + .5), fall = Math.max(0, t - tDrop + .5); frame.visible = t > at(1, 'huge') - .3 && t < tDrop + 2; frame.M.count = Math.floor(frame.n * grow); frame.position.y = -fall * fall * 26; frame.rotation.z = fall * .05;
      crowd.visible = !late; doubters.forEach((d, i) => { d.visible = !late; d.rotation.y = Math.sin(t * 7 + i * 2) * .3; d.arm.rotation.x = -1.2 + Math.sin(t * 9 + i) * .5; }); rimTop.visible = rim.visible = !late;
      deck.visible = t > tDown && t < tThey; deck.position.set(0, .05, 22.1);
      label('150 feet across', [0, 1, -apo], a(at(1, 'hundred'), at(1, 'normally')), { dy: -200, bg: '#ffd32a', size: 52 });
      label('175 feet down', [0, FLOOR, 4], a(tDown + 1.2, L[1]), { dy: -160, bg: '#ffd32a', size: 48 });
      if (late) label('herringbone', [0, H * .6, -rho(H * .6) * .92], a(at(6, 'called'), L[7]), { bg: '#ffd32a', size: 56 });
    } else if (t < tWide) {
      show.scene = close; fly(camera, kCl, t); camera.position.x += bob[0]; camera.position.y += bob[1];
      // how many courses are up at time t
      const prog = t < L[5] ? 0 : t < tShift - .2 ? ramp(t, L[5] + .2, tPinch + 1) * .999 : 1 + (t - tShift + .2) / (tWide - tShift + .2) * 13;
      let topY = 0;
      for (const o of bricks) { if (o.r < 0) continue; const first = o.r === 0 && o.type === 'v'; let q; if (first) { const i = (o.home.x - U / 2) / (P * U); q = clamp((t - tUp - .35 - Math.abs(i) * .55) / .3); if (Math.abs(i) < .1) q = t > tUp + .65 ? 1 : 0; } else q = clamp((prog - o.r - order(o)) * (o.r ? 1.6 : 4)); o.visible = q > 0; const e = 1 - (1 - q) ** 3; o.position.set(o.home.x, o.home.y + (1 - e) * 1.2, (1 - e) * 2.4); if (q >= 1 && o.type === 'f') topY = Math.max(topY, o.home.y); }
      wall.updateMatrixWorld(); bedCut.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, -1, 0).transformDirection(wall.matrixWorld), new THREE.Vector3(0, Math.max(0, topY) + .02, 0).applyMatrix4(wall.matrixWorld));
      // wet bricks sliding off the leaning wall
      const s0 = [L[3] + .9, at(3, 'more') , at(3, 'wet') - .1]; sliders.forEach((o, i) => { const u = t - s0[i]; o.visible = u > 0 && t < L[4] + .3; const sl = Math.max(0, u - .5), z = sl * sl * 1.6, off = Math.max(0, z - .9); o.position.set([.1, -1.7, .9][i], U / 2 - off * off * 1.2, z); o.rotation.set(off * 1.1, off * .2 * (i - 1), 0); });
      // hands: place, let go, come back
      const place = (t0, x, h) => { const u = clamp((t - t0 + .7) / .7), e = u * u * (3 - 2 * u), back = ramp(t, t0 + .15, t0 + .6); return [x, h, e * (1 - back)]; };
      const ev = t < L[4] ? s0.map((s, i) => [s, [.1, -1.7, .9][i], 0]) : t < L[5] ? [[tUp + .7, U / 2, 1]] : [[L[5] + 1.5, 3 * U, 0], [tPinch - .1, 7 * U, 0]];
      let cur = ev.reduce((m, e) => Math.abs(t - e[0] + .1) < Math.abs(t - m[0] + .1) ? e : m), [, , near] = place(cur[0], 0, 0); if (t > tShift - .3) near = 0;
      const tgt = wall.localToWorld(new THREE.Vector3(cur[1], cur[2] ? 1.5 * U : U / 2, 0)), rest = new THREE.Vector3(cur[1] * .4 + .4, -1.2, 6.2), p = rest.lerp(tgt, near), up = cur[2];
      const holding = t < cur[0] + .02 && near > .02 && t < tShift - .3; held.visible = holding && !up; heldV.visible = holding && !!up; for (const h of [held, heldV]) { h.position.copy(p); h.rotation.x = .62 * near; }
      const sx = up ? .55 : 1.15, open = ramp(t, cur[0], cur[0] + .2) * .35; setHand(hR, p.x + sx + open, p.y + .12, p.z + .75, .15, .5, -.25); setHand(hL, p.x - sx - open, p.y + .12, p.z + .75, .15, -.5, .25); for (const [h, d] of [[hR, 1], [hL, -1]]) { h.lookAt(camera.position.x + d * 2.6, camera.position.y - 4.6, camera.position.z); h.rotateZ(-d * .25); } hR.visible = hL.visible = near > .03 && t < tShift;
      const wpt = (x, y) => wall.localToWorld(new THREE.Vector3(x, y, .7));
      label('leans in', wpt(1.6, -1.1), a(at(3, 'leans') - .2, L[4])); label('on its end', wpt(U / 2, 2.2 * U), a(tUp + .9, L[5]), { dx: 270, dy: -170, bg: '#ffd32a' });
      label('bookend', wpt(U / 2, 2.6 * U), a(at(5, 'bookends') - .1, tPinch), { dx: -160, dy: -200, bg: '#ffd32a' }); label('bookend', wpt(U / 2 + P * U, 2.6 * U), a(at(5, 'bookends') + .1, tPinch), { dx: -130, dy: -200, bg: '#ffd32a' });
      label('held tight', wpt(5 * U, U * .8), a(tPinch, L[6]), { dy: -300 });
    } else {
      show.scene = outside; fly(camera, kOut, t); camera.position.x += bob[0]; camera.position.y += bob[1]; camera.updateMatrixWorld();
      const up = ramp(t, L[9] - .1, L[9] + .5) - ramp(t, at(9, 'did'), k.dur - .1) * .75; sheet.visible = up > 0; sheet.quaternion.copy(camera.quaternion); sheet.position.set(0, mix(-1.6, -.42, up), -1.9).applyMatrix4(camera.matrixWorld);
      label('finished 1436', [0, TOP, 0], a(at(8, 'still') , L[9]), { dy: -130, bg: '#ffd32a', size: 48 });
    }
  };
  const taps = []; for (let i = 0; i < 22; i++) taps.push(['brick', tShift + i * (tWide - tShift + 2.5) / 22, .5 + rand(i) * .4]);
  show.sfx = [['bell', .2, .8], ['swish', tDown, 1], ['wood', at(1, 'huge'), 1], ['wood', at(1, 'huge') + .4, 1], ['wood', at(1, 'wooden') + .3, 1], ['wood', at(1, 'hold'), 1], ['rumble', tDrop - .4, 1.1], ['swish', tThey, .8], ['brick', L[3] + .9, 1], ['brick', at(3, 'more'), 1], ['brick', at(3, 'wet') - .1, 1], ['rumble', at(3, 'slide') - .1, .5], ['brick', tUp + .7, 1.3], ['brick', L[5] + 1.3, 1], ['brick', tPinch - .1, 1.2], ...taps, ['swish', L[8], 1], ['bell', at(8, 'look') + .5, 1], ['bell', L[9] + .6, .6]]; show.bed = 'wind';
  return show;
};
