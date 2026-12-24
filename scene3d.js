// The 3D view (three.js r128). World x,y from the physics become x,z here; height is y.
{
  const make = canvas => {
    const T = globalThis.THREE; if (!T) return null;
    let R; try { R = new T.WebGLRenderer({ canvas, antialias: true }); } catch { return null; }
    const small = matchMedia('(pointer:coarse)').matches, C = Scene.C, V3 = T.Vector3, TAU = Math.PI * 2, { BALL, CURB, CUP } = Golf, DECK = -28;
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 2, 9000), HORIZON = '#ffb48c';
    scene.fog = new T.Fog(HORIZON, 1500, 5200);
    const sunDir = new V3(.93, .16, -.34).normalize();
    scene.add(new T.HemisphereLight('#fff3e2', '#6fa7a8', .82));
    const sun = new T.DirectionalLight('#ffe2b8', .62); sun.position.set(330, 620, -330); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -640, right: 640, top: 560, bottom: -560, near: 100, far: 1700 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = 1.2; scene.add(sun);

    // ---- small helpers
    const mat = (c, o = {}) => new T.MeshLambertMaterial({ color: c, ...o }), shiny = (c, o = {}) => new T.MeshPhongMaterial({ color: c, shininess: 70, specular: '#777777', ...o });
    const mesh = (geo, m, x = 0, y = 0, z = 0, p = null, cast = true) => { const o = new T.Mesh(geo, typeof m === 'string' ? mat(m) : m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p?.add(o); return o; };
    const cyl = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n), ball = (r, n = 18) => new T.SphereGeometry(r, n, Math.ceil(n * .7)), box = (x, y, z) => new T.BoxGeometry(x, y, z);
    const X = x => x - 500, Z = y => y - 300;
    const texture = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); return t; };
    const planks = texture(256, 256, g => { for (let i = 0; i < 4; i++) { g.fillStyle = ['#c98a52', '#bd7e48', '#d0935b', '#b87842'][i]; g.fillRect(0, i * 64, 256, 64); g.fillStyle = 'rgba(80,42,18,.65)'; g.fillRect(0, i * 64, 256, 4); g.fillRect((i * 97 + 40) % 256, i * 64, 4, 64); g.fillStyle = 'rgba(80,42,18,.16)'; for (let k = 0; k < 5; k++) g.fillRect((k * 71 + i * 31) % 230, i * 64 + 12 + k * 10, 60, 2); } });
    planks.wrapS = planks.wrapT = T.RepeatWrapping; planks.repeat.set(1 / 110, 1 / 110);
    // A tapering tube through points: tentacles.
    const tube = (n = 18, m = 9) => {
      const g = new T.BufferGeometry(), pos = new Float32Array((n + 1) * (m + 1) * 3), ix = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
      g.setIndex(ix); g.setAttribute('position', new T.BufferAttribute(pos, 3));
      const d = new V3(), u = new V3(), v = new V3(), p = new V3(), q = new V3();
      g.userData.set = (at, r) => { let k = 0; for (let i = 0; i <= n; i++) { at(i / n, p); at(Math.min(1, i / n + .01), q); if (i === n) { at(.99, d); d.subVectors(p, d); } else d.subVectors(q, p); d.normalize(); u.set(0, 1, 0); if (Math.abs(d.y) > .9) u.set(1, 0, 0); v.crossVectors(d, u).normalize(); u.crossVectors(v, d); const w = i === n ? .1 : r(i / n); for (let j = 0; j <= m; j++) { const a = j / m * TAU, c = Math.cos(a) * w, s = Math.sin(a) * w; pos[k++] = p.x + v.x * c + u.x * s; pos[k++] = p.y + v.y * c + u.y * s; pos[k++] = p.z + v.z * c + u.z * s; } } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); };
      return g;
    };

    // ---- sky and sea
    const sky = new T.Mesh(new T.SphereGeometry(8000, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { s: { value: sunDir } },
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 d;uniform vec3 s;void main(){vec3 n=normalize(d);float h=clamp(n.y,0.,1.);vec3 c=mix(vec3(1.,.705,.55),vec3(1.,.8,.6),smoothstep(0.,.25,h));c=mix(c,vec3(.42,.72,.78),smoothstep(.18,.95,h));float a=dot(n,s);c=mix(c,vec3(1.,.88,.56),smoothstep(.93,.985,a)*.8);c=mix(c,vec3(1.,.97,.8),smoothstep(.9905,.9915,a));gl_FragColor=vec4(c,1.);}' })); scene.add(sky);
    const seaU = { t: { value: 0 }, s: { value: new T.Vector2(sunDir.x, sunDir.z).normalize() } };
    const sea = new T.Mesh(new T.PlaneGeometry(16000, 16000), new T.ShaderMaterial({ uniforms: seaU,
      vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `precision highp float;varying vec3 w;uniform float t;uniform vec2 s;void main(){vec2 r=w.xz-cameraPosition.xz;float d=length(r),k=exp(-d/1500.);
        float n=sin(w.x*.021+t*.9+sin(w.z*.013+t*.4)*2.)*sin(w.z*.027-t*.7+sin(w.x*.011)*2.);float m=sin(w.x*.055-t*1.3+n*2.)*sin(w.z*.07+t);
        vec3 c=mix(vec3(.04,.42,.48),vec3(.06,.58,.62),.5+.5*n*k);c=mix(c,vec3(.75,.95,.9),smoothstep(.82,.95,n*.7+m*.4)*.55*k);
        float g=pow(max(dot(normalize(r+.001),s),0.),40.);c+=vec3(1.,.75,.42)*g*(.22+.5*smoothstep(.35,.9,m))*smoothstep(150.,900.,d);
        c=mix(c,vec3(1.,.705,.55),smoothstep(900.,4600.,d)*.92);gl_FragColor=vec4(c,1.);}` }));
    sea.rotation.x = -Math.PI / 2; sea.position.y = -105; scene.add(sea);

    // ---- scenery that stays for every hole
    const bob = [], far = new T.Group(); scene.add(far);
    { const purple = shiny('#9a48bd');
      const tentacle = (x, z, h, r, lean) => { const g = tube(26, 10); const o = mesh(g, purple, x, -120, z, far, false); bob.push(t => g.userData.set((u, p) => p.set(Math.sin(u * 3.6 + t * .5 + lean) * 90 * u * lean, h * Math.sin(u * 2.1) * 1.1, Math.cos(u * 4 + t * .4) * 70 * u), u => r * (1 - u * .8))); };
      tentacle(840, -560, 420, 50, 1); tentacle(1010, -330, 300, 36, -1); tentacle(-420, -620, 330, 42, 1); tentacle(-840, 420, 280, 34, -1);
      const isle = mesh(ball(210, 24), '#b8705c', 1250, -120, -1050, far, false); isle.scale.y = .42;
      [0, 1, 2, 3, 4].forEach(i => mesh(cyl(38 - i * 4, 42 - i * 4, 62, 24), i % 2 ? C.red : C.white, 1250, i * 62, -1050, far, false)); mesh(cyl(20, 20, 34, 16), new T.MeshBasicMaterial({ color: '#fff0b0' }), 1250, 296, -1050, far, false); mesh(new T.ConeGeometry(34, 34, 24), C.red, 1250, 330, -1050, far, false);
      const boat = (x, z, a, s) => { const g = new T.Group(); const hull = mesh(ball(40, 16), C.white, 0, 0, 0, g, false); hull.scale.set(1.7, .6, .75); mesh(box(4, 120, 4), C.pile, 8, 70, 0, g, false); const sail = new T.Shape(); sail.moveTo(0, 0); sail.lineTo(0, 100); sail.quadraticCurveTo(-55, 40, -62, 0); mesh(new T.ShapeGeometry(sail), mat(s, { side: T.DoubleSide }), 5, 28, 0, g, false); g.position.set(x, -102, z); g.rotation.y = a; far.add(g); bob.push(t => { g.position.y = -102 + Math.sin(t + x) * 4; g.rotation.z = Math.sin(t * .8 + x) * .06; }); };
      boat(760, 620, .5, C.yellow); boat(-760, -300, 2, C.red); boat(1700, 260, 1, C.white); boat(100, -1000, 3, '#ff9a86');
      const cm = new T.MeshBasicMaterial({ color: '#fff0de', fog: false }); [[2600, 820, -2300], [3400, 620, 900], [-2600, 900, -2200], [600, 1100, -3600], [-3300, 700, 1400], [900, 950, 3300]].forEach(([x, y, z], i) => { const g = new T.Group(); [[0, 0, 190], [210, 40, 250], [460, 10, 200], [640, -40, 130]].forEach(([a, b, r]) => mesh(ball(r, 14), cm, a, b, 0, g, false).scale.y = .6); g.position.set(x, y, z); g.lookAt(0, y, 0); far.add(g); });
      for (let i = 0; i < 6; i++) { const g = new T.Group(), wm = mat('#ffffff', { side: T.DoubleSide }); mesh(ball(5, 8), wm, 0, 0, 0, g, false).scale.x = 2; const w = [1, -1].map(s => { const h = new T.Group(); mesh(box(8, 1, 24), wm, 0, 0, s * 13, h, false); g.add(h); return h; }); far.add(g); bob.push(t => { const a = t * .22 + i * 1.05, r = 520 + i * 90; g.position.set(Math.cos(a) * r, 210 + i * 26 + Math.sin(t + i) * 14, Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2; const f = Math.sin(t * 7 + i * 2) * .5; w[0].rotation.x = -f; w[1].rotation.x = f; }); }
    }

    // ---- ball, putter, aim dots, particles
    const ballTex = texture(256, 128, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 128); g.fillStyle = 'rgba(8,48,58,.13)'; for (let y = 6; y < 128; y += 12) for (let x = (y / 12 | 0) % 2 * 8; x < 256; x += 16) { g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill(); } g.fillStyle = C.red; g.fillRect(0, 59, 256, 9); });
    const theBall = mesh(ball(BALL, 28), shiny('#fff', { map: ballTex }), 0, 0, 0, scene), Q = new T.Quaternion(), ax = new V3();
    const putter = new T.Group(), club = new T.Group(), LEN = 56; scene.add(putter); const lean = new T.Group(), head = new T.Group(), LEAN = .5; putter.add(lean); lean.add(club); lean.rotation.x = LEAN; club.position.y = LEN + 1.5; head.position.y = -LEN + 4.5; head.rotation.x = -LEAN; club.add(head);
    const headM = shiny(C.red), gripM = mat(C.red), steel = shiny('#d5dfe0', { specular: '#ffffff' });
    mesh(cyl(1.3, 1.3, LEN - 4, 10), steel, 0, -LEN / 2, 0, club); mesh(cyl(2.7, 2.1, 20, 12), gripM, 0, -4, 0, club); mesh(box(6, 7, 26), headM, 0, 0, 0, head); mesh(box(7, 3, 9), headM, -5, -1.5, 0, head); mesh(box(.8, 5.4, 22), steel, 3.2, 0, 0, head); mesh(box(8, .6, 1.4), '#ffffff', -4, 3.7, 0, head, false);
    const DOTS = 26, dots = new T.InstancedMesh(ball(2.7, 10), new T.MeshBasicMaterial({ color: '#fff', fog: false }), DOTS); dots.frustumCulled = false; scene.add(dots);
    const BITS = 110, bits = new T.InstancedMesh(box(1, 1, 1), new T.MeshBasicMaterial(), BITS); bits.frustumCulled = false; scene.add(bits); const M = new T.Matrix4(), col = new T.Color(), P = new V3(), S = new V3(), I = new T.Quaternion(), E = new T.Euler();

    // ---- one hole
    let hole = null, group = null, tick = [], bumps = [], tall = [], arms = [];
    // Height as drawn: the physics ground plus the funnel of a whirlpool.
    const H = (x, y) => { let h = Golf.ground(hole, x, y); for (const w of hole.whirls || []) { const d = Math.hypot(x - w.x, y - w.y); if (d < w.r) h -= 25 * (1 - d / w.r) ** 1.6; } return h; };
    const grow = (p, by) => { let A = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; A += a[0] * b[1] - b[0] * a[1]; }); const s = Math.sign(A) * by, n = p.length; return p.map((b, i) => { const a = p[(i + n - 1) % n], c = p[(i + 1) % n], n1 = [b[1] - a[1], a[0] - b[0]], n2 = [c[1] - b[1], b[0] - c[0]], l1 = Math.hypot(...n1), l2 = Math.hypot(...n2), u = [n1[0] / l1, n1[1] / l1], v = [n2[0] / l2, n2[1] / l2], k = 1 + u[0] * v[0] + u[1] * v[1]; return [b[0] + (u[0] + v[0]) * s / k, b[1] + (u[1] + v[1]) * s / k]; }); };
    const slab = (p, y, d, m) => { const s = new T.Shape(p.map(([a, b]) => new T.Vector2(X(a), Z(b)))), o = mesh(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), m, 0, y, 0, group); o.rotation.x = Math.PI / 2; return o; };
    // Striped curbs on a wooden skirt, following the ground.
    function curbs(list, skirt) {
      const pos = [], cs = [], c = new T.Color(), tri = (...v) => v.forEach(a => { pos.push(...a); cs.push(c.r, c.g, c.b); }), quad = (a, b, d, e) => tri(a, b, d, a, d, e);
      const bar = (a, b, w, ya, yb, lo, color) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * w, nz = (b[0] - a[0]) / l * w; c.set(color); const v = (p, y, s) => [X(p[0]) + nx * s, y, Z(p[1]) + nz * s], A = v(a, ya, 1), B = v(b, yb, 1), D = v(b, yb, -1), F = v(a, ya, -1), la = lo ?? ya - 20, lb = lo ?? yb - 20, a1 = v(a, la, 1), b1 = v(b, lb, 1), d1 = v(b, lb, -1), f1 = v(a, la, -1); quad(A, B, D, F); quad(a1, b1, B, A); quad(F, D, d1, f1); quad(B, b1, d1, D); quad(A, F, f1, a1); };
      for (const p of list) p.forEach((a, i) => {
        const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 22)), at = k => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
        for (let k = 0; k < n; k++) { const u = at(k), v = at(k + 1), hu = H(...u), hv = H(...v); bar(u, v, CURB, hu + 12, hv + 12, null, k % 2 ? C.red : C.white); if (skirt) bar(u, v, CURB - .6, hu - 7, hv - 7, DECK - 2, k % 4 < 2 ? '#b87842' : '#c98a52'); }
        const hc = H(...a); mesh(cyl(CURB + 1.5, CURB + 1.5, hc + 16 - DECK, 14), C.white, X(a[0]), (hc + 16 + DECK) / 2, Z(a[1]), group);
      });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cs, 3)); g.computeVertexNormals(); mesh(g, mat('#fff', { vertexColors: true, side: T.DoubleSide }), 0, 0, 0, group);
    }
    function sheet(x0, y0, w, h, step, m, lift = 0, uv) { // a piece of ground that follows the height
      const nx = Math.ceil(w / step), ny = Math.ceil(h / step), pos = [], uvs = [], ix = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = x0 + w * i / nx, y = y0 + h * j / ny; pos.push(X(x), H(x, y) + lift, Z(y)); uvs.push(...uv(x, y)); if (i < nx && j < ny) { const a = j * (nx + 1) + i, b = a + nx + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } }
      const g = new T.BufferGeometry(); g.setIndex(ix); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); g.computeVertexNormals(); return mesh(g, m, 0, 0, 0, group, false);
    }
    const well = (x, y, r, d, c, h = H(x, y)) => { mesh(new T.CylinderGeometry(r, r, d, 28, 1, true), mat(c, { side: T.BackSide }), X(x), h - d / 2 + .5, Z(y), group, false); mesh(new T.CircleGeometry(r, 28), new T.MeshBasicMaterial({ color: '#04161a' }), X(x), h - d + .6, Z(y), group, false).rotation.x = -Math.PI / 2; };
    const ring = (x, y, r, w, c, lift = 1) => { const o = mesh(new T.TorusGeometry(r, w, 10, 32), shiny(c), X(x), H(x, y) + lift, Z(y), group); o.rotation.x = Math.PI / 2; return o; };

    function setHole(h, seed) {
      if (group) { scene.remove(group); group.traverse(o => { o.geometry?.dispose(); if (o.material) { if (o.material.map && o.material.map !== planks) o.material.map.dispose(); o.material.dispose(); } }); }
      hole = h; group = new T.Group(); scene.add(group); tick = []; bumps = []; tall = []; arms = [];
      const rnd = Scene.rng(seed * 977 + 13), inHole = (g, e, k) => { g.beginPath(); g.ellipse(e[0], e[1], e[2] * k, e[3] * k, 0, 0, TAU); g.fill(); };
      const turf = texture(small ? 1500 : 2000, small ? 900 : 1200, g => {
        const s = g.canvas.width / 1000; g.scale(s, s); g.save(); g.beginPath(); h.felt.forEach(p => { p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); }); g.clip();
        g.fillStyle = '#2a9460'; g.fillRect(0, 0, 1000, 600); g.fillStyle = '#31a36b'; for (let x = 0; x < 1000; x += 80) g.fillRect(x, 0, 40, 600);
        g.fillStyle = 'rgba(8,60,40,.09)'; for (let i = 0; i < 9000; i++) g.fillRect(rnd() * 1000, rnd() * 600, 1.4, 1.4);
        Scene.hillArt(g, h, false); Scene.sandArt(g, h, rnd); Scene.teeArt(g, h);
        for (const w of h.whirls || []) { const k = g.createRadialGradient(w.x, w.y, 15, w.x, w.y, w.r); k.addColorStop(0, '#06465c'); k.addColorStop(.5, 'rgba(20,140,165,.9)'); k.addColorStop(1, 'rgba(60,190,190,0)'); g.fillStyle = k; g.beginPath(); g.arc(w.x, w.y, w.r, 0, TAU); g.fill(); }
        for (const w of h.water || []) { g.fillStyle = '#ecd9ab'; inHole(g, w, 1.07); }
        for (const p of h.pipes || []) { g.save(); g.translate(...p.b); g.fillStyle = '#123a3a'; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill(); g.rotate(p.dir); g.fillStyle = p.c; g.beginPath(); g.moveTo(44, 0); g.lineTo(27, -11); g.lineTo(27, 11); g.fill(); g.restore(); }
        g.globalCompositeOperation = 'destination-out'; inHole(g, [...h.cup, CUP, CUP], 1); for (const w of h.water || []) inHole(g, w, 1); for (const p of h.pipes || []) inHole(g, [...p.a, 17, 17], 1); for (const w of h.whirls || []) inHole(g, [w.x, w.y, 15, 15], 1);
        g.restore();
      });
      sheet(0, 0, 1000, 600, 8, mat('#fff', { map: turf, alphaTest: .5, side: T.DoubleSide }), 0, (x, y) => [x / 1000, 1 - y / 600]);
      // pier deck, piles, lamps
      const wood = mat('#fff', { map: planks });
      h.felt.forEach(p => {
        const out = grow(p, 40); slab(out, DECK, 14, wood); const lamps = [];
        out.forEach((a, i) => { const b = out[(i + 1) % out.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 170)); for (let k = 0; k < n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; mesh(cyl(8, 9, 110, 10), C.pile, X(x), DECK - 60, Z(y), group, false); if (n < 2 || k % 2 === 0) lamps.push(new V3(X(x), 104, Z(y))); } });
        const bulbs = []; lamps.forEach((a, i) => { const b = lamps[(i + 1) % lamps.length]; mesh(cyl(2, 2.6, 132, 8), C.ink, a.x, 38, a.z, group); mesh(ball(7, 12), new T.MeshBasicMaterial({ color: '#fff2b8' }), a.x, 108, a.z, group, false); const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12, q = a.clone().lerp(b, u); q.y -= Math.sin(u * Math.PI) * 24; pts.push(q); if (k && k < 12 && k % 2 === 0) bulbs.push(q); } group.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: C.ink }))); });
        const im = new T.InstancedMesh(ball(3, 8), new T.MeshBasicMaterial(), bulbs.length); bulbs.forEach((q, i) => { im.setMatrixAt(i, M.makeTranslation(q.x, q.y - 3, q.z)); im.setColorAt(i, col.set(['#ffe08a', '#ff8f7a', '#a8f0e0'][i % 3])); }); group.add(im);
      });
      curbs(h.felt, true); if (h.blocks) { curbs(h.blocks, false); for (const b of h.blocks) { const top = Math.max(...b.map(q => H(...q))) + 14; slab(b, top, top + 5, wood); } }
      for (const w of h.water || []) {
        const y = H(w[0], w[1]); const bed = mesh(new T.CylinderGeometry(1, .8, 17, 36, 1, true), mat('#ecd9ab', { side: T.BackSide }), X(w[0]), y - 8, Z(w[1]), group, false); bed.scale.set(w[2], 1, w[3]);
        const fl = mesh(new T.CircleGeometry(1, 36), '#0b7f92', X(w[0]), y - 16, Z(w[1]), group, false); fl.rotation.x = -Math.PI / 2; fl.scale.set(w[2], w[3], 1);
        const sf = mesh(new T.CircleGeometry(1, 36), shiny('#39c3cf', { transparent: true, opacity: .72, specular: '#fff2cc', shininess: 120 }), X(w[0]), y - 5, Z(w[1]), group, false); sf.rotation.x = -Math.PI / 2; sf.scale.set(w[2], w[3], 1);
        const rp = [0, 1].map(() => { const o = mesh(new T.RingGeometry(.94, 1, 40), new T.MeshBasicMaterial({ color: '#fff', transparent: true }), X(w[0]), y - 4.4, Z(w[1]), group, false); o.rotation.x = -Math.PI / 2; return o; }); tick.push(t => rp.forEach((o, i) => { const u = (t * .25 + i / 2) % 1; o.scale.set(w[2] * (.2 + u * .75), w[3] * (.2 + u * .75), 1); o.material.opacity = .5 * (1 - u); }));
      }
      for (const w of h.whirls || []) {
        well(w.x, w.y, 17, 5, '#042f3c', H(w.x + 15, w.y)); const swirl = texture(256, 256, g => { g.translate(128, 128); g.strokeStyle = 'rgba(230,255,250,.95)'; for (let i = 0; i < 5; i++) { g.beginPath(); for (let k = 0; k <= 40; k++) { const u = k / 40, r = 16 + u * 108, a = -w.s * u * 3.6 + i * TAU / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.lineWidth = 5; g.stroke(); } });
        const n = 40, rr = 8, pos = [], uv = [], ix = []; for (let j = 0; j <= rr; j++) for (let i = 0; i <= n; i++) { const a = i / n * TAU, u = j / rr, r = 15 + (w.r - 17) * u; pos.push(Math.cos(a) * r, H(w.x + Math.cos(a) * r, w.y + Math.sin(a) * r) + 1.4, Math.sin(a) * r); uv.push(.5 + Math.cos(a) * r / w.r / 2, .5 + Math.sin(a) * r / w.r / 2); if (i < n && j < rr) { const p = j * (n + 1) + i; ix.push(p, p + 1, p + n + 1, p + 1, p + n + 2, p + n + 1); } }
        const g = new T.BufferGeometry(); g.setIndex(ix); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); swirl.center.set(.5, .5); swirl.flipY = false; mesh(g, new T.MeshBasicMaterial({ map: swirl, transparent: true, side: T.DoubleSide, depthWrite: false }), X(w.x), 0, Z(w.y), group, false); tick.push(t => swirl.rotation = w.s * t * 2.2);
      }
      for (const b of h.belts || []) {
        const hor = !!b.f[0], d = Math.sign(b.f[0] || b.f[1]), tx = texture(64, 64, g => { g.fillStyle = '#1a8fa8'; g.fillRect(0, 0, 64, 64); g.strokeStyle = 'rgba(222,252,246,.95)'; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(20, 14); g.lineTo(42, 32); g.lineTo(20, 50); g.stroke(); }); tx.wrapS = tx.wrapT = T.RepeatWrapping;
        sheet(b.x, b.y, b.w, b.h, 10, new T.MeshLambertMaterial({ map: tx }), .8, (x, y) => hor ? [x * d / 46, y / 49] : [y * d / 46, x / 50]); tick.push(t => tx.offset.x = -(t * 1.9) % 1);
      }
      for (const p of h.pipes || []) { well(...p.a, 17, 24, '#0a2529'); ring(...p.a, 20, 4.5, p.c, 2); ring(...p.b, 17, 3.5, p.c, .5); }
      well(...h.cup, CUP, 24, '#dfe9e4'); ring(...h.cup, CUP + 1, 1.2, '#fff', .2);
      { const [x, y] = h.cup, b = H(x, y), fl = new T.PlaneGeometry(44, 26, 10, 1); fl.translate(22, 0, 0); mesh(cyl(1.3, 1.3, 112, 8), C.white, X(x), b + 34, Z(y), group); const f = mesh(fl, mat(C.red, { side: T.DoubleSide }), X(x), b + 76, Z(y), group), base = fl.attributes.position.array.slice(); f.rotation.y = .6; tick.push(t => { const a = fl.attributes.position; for (let i = 0; i < a.count; i++) { const u = base[i * 3] / 44; a.array[i * 3 + 2] = Math.sin(u * 5 - t * 5) * 5 * u; a.array[i * 3 + 1] = base[i * 3 + 1] * (1 - u * .85); } a.needsUpdate = true; }); }
      for (const [x, y, r] of h.posts || []) { const b = H(x, y); mesh(cyl(r, r * 1.08, 46), C.pile, X(x), b + 14, Z(y), group); mesh(cyl(r * 1.12, r * 1.12, 6), C.white, X(x), b + 37, Z(y), group); mesh(ball(r * .86), C.wood, X(x), b + 38, Z(y), group).scale.y = .5; }
      (h.bumpers || []).forEach(([x, y, r], i) => { const g = new T.Group(), a = i % 2 ? C.red : '#ff8a2b'; mesh(cyl(r * .86, r, 16, 26), a, 0, 8, 0, g); mesh(cyl(r * .66, r * .86, 11, 26), C.white, 0, 21, 0, g); mesh(cyl(r * .34, r * .66, 15, 26), a, 0, 34, 0, g); mesh(ball(r * .3, 14), new T.MeshBasicMaterial({ color: C.yellow }), 0, 46, 0, g); g.position.set(X(x), H(x, y) - 1, Z(y)); group.add(g); bumps.push(g); });
      for (const m of h.movers || []) {
        const g = new T.Group(); group.add(g);
        if (m.k === 'crab') {
          const red = shiny(C.red), dk = mat('#b52a2a'), body = mesh(ball(m.r, 20), red, 0, 13, 0, g); body.scale.set(1, .58, .8);
          const legs = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const l = mesh(cyl(1.6, 1, 17, 6), dk, s * (m.r + 3), 7, i * 8 - 6, g); l.rotation.z = s * .8; legs.push([l, s, i]); }
          const claws = [-1, 1].map(s => { const c = new T.Group(); for (const k of [0, 1]) { const q = mesh(ball(7, 12), red, 0, k ? 3 : -3, 0, c); q.scale.set(.8, .45, 1.2); } c.position.set(s * m.r * .95, 21, m.r * .85); g.add(c); return c; });
          for (const s of [-6, 6]) { mesh(cyl(1.3, 1.3, 11, 6), dk, s, 26, 6, g); mesh(ball(4.4, 12), '#fff', s, 32, 6, g); mesh(ball(2.1, 8), C.ink, s, 32.6, 9.6, g); }
          tick.push((t, w) => { const c = Golf.moverShapes(m, t)[0]; g.position.set(X(c.ax), H(c.ax, c.ay) + Math.abs(Math.sin(t * 13)) * 1.5, Z(c.ay)); const a = Math.atan2(w.x - c.ax, w.y - c.ay); g.rotation.y += Math.atan2(Math.sin(a - g.rotation.y), Math.cos(a - g.rotation.y)) * .06; legs.forEach(([l, s, i]) => l.rotation.x = Math.sin(t * 16 + i * 2 + s) * .5); claws.forEach((q, i) => q.children.forEach((e, k) => e.rotation.x = (k ? -1 : 1) * (.25 + .25 * Math.sin(t * 6 + i)))); });
        } else if (m.k === 'log') {
          const [hx, hy] = m.half, L = Math.hypot(hx, hy) * 2, roll = new T.Group(); roll.rotation.order = 'YXZ'; if (hx) roll.rotation.y = Math.PI / 2; g.add(roll);
          const spin = new T.Group(); roll.add(spin); const bark = mesh(cyl(m.r, m.r, L, 18), C.pile, 0, 0, 0, spin); bark.rotation.x = Math.PI / 2;
          for (const s of [-1, 1]) { const e = mesh(ball(m.r, 16), '#e3b47d', 0, 0, s * L / 2, spin); e.scale.z = .5; for (const q of [.28, .62]) mesh(cyl(m.r + .7, m.r + .7, 4, 18), '#a5672f', 0, 0, s * L / 2 * q, spin).rotation.x = Math.PI / 2; } for (let i = 0; i < 5; i++) mesh(box(3, 2.4, L * .3), '#94602f', Math.cos(i * 1.26) * m.r, Math.sin(i * 1.26) * m.r, (i % 3 - 1) * L * .25, spin, false);
          tick.push(t => { const c = Golf.moverShapes(m, t)[0], x = (c.ax + c.bx) / 2, y = (c.ay + c.by) / 2; g.position.set(X(x), H(x, y) + m.r, Z(y)); spin.rotation.z = Math.sin(t * 1.5) * .5; });
        } else if (m.k === 'jelly') {
          const skin = shiny('#ff7ec1', { transparent: true, opacity: .86, emissive: '#7a1f55' }), bell = new T.Group(); g.add(bell); const top = mesh(new T.SphereGeometry(m.r, 26, 14, 0, TAU, 0, Math.PI / 2), skin, 0, 12, 0, bell); top.scale.y = 1.15; skin.side = T.DoubleSide; mesh(new T.TorusGeometry(m.r * .95, 3, 8, 28), '#ff5aae', 0, 12, 0, bell).rotation.x = Math.PI / 2; mesh(ball(m.r * .45, 12), new T.MeshBasicMaterial({ color: '#ffe3f2' }), 0, 18, 0, bell, false);
          for (const s of [-1, 1]) { mesh(ball(3, 8), C.ink, s * m.r * .34, 22, m.r * .86, bell, false); }
          const legs = Array.from({ length: 7 }, (_, i) => { const a = i * TAU / 7; return mesh(cyl(2, 1, 14, 6), '#ffa9d8', Math.cos(a) * m.r * .7, 6, Math.sin(a) * m.r * .7, g); });
          tick.push((t, w) => { const c = Golf.moverShapes(m, t)[0], k = Math.sin(t * 5); g.position.set(X(c.ax), H(c.ax, c.ay), Z(c.ay)); bell.scale.set(1 + k * .06, 1 - k * .1, 1 + k * .06); bell.position.y = 3 + k * 3; legs.forEach((l, i) => l.rotation.z = Math.sin(t * 5 + i) * .35); const a = Math.atan2(w.x - c.ax, w.y - c.ay); bell.rotation.y += Math.atan2(Math.sin(a - bell.rotation.y), Math.cos(a - bell.rotation.y)) * .05; });
        } else if (m.k === 'mill') {
          const y0 = H(m.x, m.y); g.position.set(X(m.x), y0, Z(m.y)); tall.push([m.x, m.y, 40, y0 + 108]);
          mesh(cyl(m.r0 * .72, m.r0, 74, 20), C.white, 0, 37, 0, g); mesh(new T.ConeGeometry(m.r0 * .95, 24, 20), C.red, 0, 86, 0, g); mesh(box(1.5, 20, 11), C.pile, -m.r0 * .97, 46, 0, g, false);
          const low = new T.Group(), up = new T.Group(); g.add(low); up.position.set(-m.r0 - 1, 74, 0); g.add(up); mesh(ball(4, 10), C.red, -1, 0, 0, up);
          for (let i = 0; i < m.n; i++) { const a = new T.Group(); a.rotation.y = -i * TAU / m.n; mesh(box(m.len - 8, 7, m.w * 2), C.pile, m.len / 2 + 4, 6, 0, a); mesh(cyl(m.w, m.w, 7, 12), C.pile, m.len, 6, 0, a); mesh(box(m.len - 32, 24, 2), i % 2 ? C.white : C.yellow, m.len / 2 + 13, 21, 0, a); for (let k = 0; k < 3; k++) mesh(box(1.6, 26, 3), C.pile, 32 + k * 19, 21, 0, a); low.add(a); const b = new T.Group(); b.rotation.x = i * TAU / m.n; mesh(box(1.6, 40, 2), C.pile, 0, 20, 0, b); mesh(box(1, 28, 9), i % 2 ? C.white : C.yellow, 0, 25, 5, b); up.add(b); }
          tick.push(t => { low.rotation.y = -m.spin * t; up.rotation.x = t * 1.1; });
        } else {
          const y0 = H(m.x, m.y), skin = shiny('#9a48bd'), hd = new T.Group(); g.position.set(X(m.x), y0, Z(m.y)); g.add(hd); const z = m.r0 / 58; hd.scale.setScalar(z); tall.push([m.x, m.y, m.r0 + 16, y0 + 92 * z]);
          const dome = mesh(ball(58, 32), skin, 0, 24, 0, hd); dome.scale.y = 1.05; mesh(cyl(58, 58, 24, 32), skin, 0, 12, 0, hd); for (const [a, b, r] of [[-24, 76, 7], [6, 82, 9], [-6, 66, 6]]) mesh(ball(r, 10), '#b96fd6', a, b, -b * .1, hd, false);
          const eyes = [-20, 20].map(s => { const e = new T.Group(); mesh(ball(14, 18), '#fff', 0, 0, 0, e); mesh(ball(7, 12), C.ink, 0, 0, 9.5, e); e.position.set(s, 40, 48); hd.add(e); return e; }); const mouth = mesh(new T.TorusGeometry(11, 2.2, 8, 18, Math.PI), C.ink, 0, 18, 57, hd, false); mouth.rotation.z = Math.PI;
          const A = Array.from({ length: m.n }, (_, i) => { const geo = tube(18, 10); mesh(geo, skin, 0, 0, 0, g).frustumCulled = false; const cups = Array.from({ length: 6 }, () => mesh(ball(3.4, 8), '#ffb9a6', 0, 0, 0, g, false)); return [geo, cups, i]; });
          tick.push((t, w) => { const a = Math.atan2(w.x - m.x, w.y - m.y); hd.rotation.y += Math.atan2(Math.sin(a - hd.rotation.y), Math.cos(a - hd.rotation.y)) * .05; eyes.forEach(e => e.scale.y = t % 4 < .14 ? .12 : 1);
            for (const [geo, cups, i] of A) { const q = m.spin * t + i * TAU / m.n, c = Math.cos(q), s = Math.sin(q), at = (u, p) => { const r = m.r0 * .6 + u * (m.len + 8 - m.r0 * .6), k = Math.sin(u * 7 - t * 3 + i) * 5 * u; return p.set(c * r - s * k, 10 + 9 * Math.max(0, u - .7) * 3 + Math.sin(u * 6 - t * 2) * 2 * u, s * r + c * k); }; geo.userData.set(at, u => (m.w + 9) * (1 - u) + m.w * .8 * u); cups.forEach((o, k) => { const u = .25 + k * .125; at(u, P); o.position.copy(P); o.position.y += ((m.w + 9) * (1 - u) + m.w * .8 * u) * .85; }); } });
        }
      }
      shown = null; near = 0;
    }

    // ---- cameras. Each view returns where to stand, where to look and how wide.
    const cp = new V3(), cl = new V3(), tp = new V3(), tl = new V3(), B = new V3(), stand = new V3(); let fov = 50, yaw = 0, blend = 0, view = '', shown = null, intro = 0, near = 0, sunk = 0, aspect = 1, zoom = 1;
    const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    function camera(w, s, d) {
      const rest = w.mode === 'rest', v = Math.hypot(w.vx, w.vy), tall0 = aspect < .8;
      if (view !== s.view) { if (view) blend = .7; view = s.view; }
      const want = rest || s.swing ? s.aim.ang : v > 40 ? Math.atan2(w.vy, w.vx) : yaw; if (w.mode === 'sunk') yaw += d * .5; else yaw += wrap(want - yaw) * (1 - Math.exp(-d * (rest ? 14 : view === 'ball' ? 5 : 2.4)));
      const dx = Math.cos(yaw), dz = Math.sin(yaw), cx = X(hole.cup[0]), cz = Z(hole.cup[1]); let f = 50, rate = 8, up = 0;
      if (view === 'ball') { tp.set(B.x - dx * 5, B.y + 7, B.z - dz * 5); const fx = w.x + dx * 60, fy = w.y + dz * 60, hy = Golf.legal(w, fx, fy) ? H(fx, fy) + 13 : B.y + 2; tl.set(B.x + dx * 60, B.y + (hy - B.y) * .6, B.z + dz * 60); f = tall0 ? 88 : 74; rate = 40; }
      else if (view === 'golfer') { if (rest || s.swing) stand.set(B.x - dx * 44 - dz * 24, B.y + 84, B.z - dz * 44 + dx * 24); tp.copy(stand); if (rest || s.swing) tl.set(B.x + dx * 88, B.y, B.z + dz * 88); else tl.copy(B); f = tall0 ? 78 : 66; rate = rest ? 6 : 5; }
      else if (view === 'flag') { let ex = cx - B.x, ez = cz - B.z, l = Math.hypot(ex, ez) || 1; ex /= l; ez /= l; const k = l < 8 ? 0 : 1; tp.set(cx + (k ? ex : -1) * 125 - ez * 46, H(...hole.cup) + 96, cz + ez * 125 + ex * 46); tl.set(cx + (B.x - cx) * .55, B.y, cz + (B.z - cz) * .55); f = tall0 ? 64 : 46; rate = 3; }
      else if (view === 'sky') { f = 42; const vt = Math.tan(f * Math.PI / 360), ht = vt * aspect, D = tall0 ? Math.max(530 / vt, 330 / ht) : Math.max(345 / vt, 545 / ht); if (tall0) { tp.set(-D * .24, D, 0); } else tp.set(0, D * .93, D * .42); tl.set(0, 0, 0); up = tall0 ? 1 : 0; rate = 5; }
      else { const r = (tall0 ? 205 : 165) * zoom; tp.set(B.x - dx * r, B.y + r * .56, B.z - dz * r); tl.set(B.x + dx * 80, B.y + 4, B.z + dz * 80); f = tall0 ? 60 : 50; rate = 9; }
      if (view === 'chase' || view === 'golfer' && !rest) for (const [x, y, r, h] of tall) { const q = Math.hypot(tp.x - X(x), tp.z - Z(y)); if (q < r * 1.7) tp.y = Math.max(tp.y, h + 50 * (1 - q / (r * 1.7)) + 14); }
      if (intro > 0) { intro -= d; const u = 1 - Math.max(0, intro) / 3, e = u * u * (3 - 2 * u), sx = B.x - cx, sz = B.z - cz, l = Math.hypot(sx, sz) || 1; P.set(cx - sx / l * 130, 105, cz - sz / l * 130); S.set((B.x + cx) / 2 + sz / l * 260, 290, (B.z + cz) / 2 - sx / l * 260); const a = (1 - e) ** 2, b = 2 * e * (1 - e), c = e * e; tp.multiplyScalar(c).addScaledVector(P, a).addScaledVector(S, b); P.set(cx, 20, cz); tl.lerp(P, 1 - e); rate = 30; }
      blend = Math.max(0, blend - d); if (blend > 0) rate = Math.min(rate, 7); const k = shown ? 1 - Math.exp(-d * rate) : 1; shown = 1;
      cp.lerp(tp, k); cl.lerp(tl, k); fov += (f - fov) * (k < 1 ? Math.min(1, d * 7) : 1);
      cam.position.copy(cp); cam.up.set(0, 1, 0); cam.fov = fov; cam.near = intro > 0 ? 4 : view === 'ball' ? 1 : view === 'chase' ? Math.min(100, 78 * zoom) : view === 'flag' ? 40 : 4; // clips lamps right in front of the camera
      cam.updateProjectionMatrix(); cam.lookAt(cl); sky.position.copy(cp);
    }

    function frame(w, s, d) {
      const t = w.t, y = w.mode === 'pipe' ? H(...w.pipe.a) - 16 : H(w.x, w.y);
      const gone = w.mode === 'splash' || w.mode === 'pipe';
      if (w.mode === 'sunk') { sunk = Math.min(1, sunk + d * 5); theBall.position.set(X(w.x + (hole.cup[0] - w.x) * sunk), H(...hole.cup) + BALL - sunk * 21, Z(w.y + (hole.cup[1] - w.y) * sunk)); B.set(X(hole.cup[0]), H(...hole.cup) + BALL, Z(hole.cup[1])); }
      else { sunk = 0; B.set(X(w.x), y + BALL, Z(w.y)); theBall.position.copy(B); }
      const v = Math.hypot(w.vx, w.vy); if (w.mode === 'roll' && v > 1) { ax.set(w.vy / v, 0, -w.vx / v); Q.setFromAxisAngle(ax, v * d / BALL); theBall.quaternion.premultiply(Q); }
      theBall.visible = !gone && (s.view !== 'ball' || w.mode === 'sunk' || intro > 0); theBall.material.color.set(s.color);
      for (const f of bob) f(t); for (const f of tick) f(t, w); seaU.t.value = t;
      bumps.forEach((g, i) => { const k = Math.max(0, 1 - (t - (s.pulses[i] ?? -9)) * 4); g.scale.set(1 + k * .22, 1 + k * .12, 1 + k * .22); });
      // putter
      const sw = s.swing, at = sw ? [sw.x, sw.y, sw.ang] : [w.x, w.y, s.aim.ang]; putter.visible = !!sw || w.mode === 'rest' && !s.over; if (putter.visible) {
        const a = at[2], back = 4 + s.aim.p * 40, b = sw ? sw.t < .13 ? 4 + sw.p * 40 + (-4 - sw.p * 40) * (sw.t / .13) ** 2 : -Math.sin(Math.min(1, (sw.t - .13) / .22) * Math.PI / 2) * (8 + sw.p * 30) : s.aim.show ? back : 4, o = BALL + 5;
        putter.position.set(X(at[0]) - Math.cos(a) * o, H(at[0], at[1]), Z(at[1]) - Math.sin(a) * o); putter.rotation.y = -a; club.rotation.z = -Math.asin(b / LEN);
        const p = s.putter, c = p.rainbow ? col.setHSL(t * .12 % 1, .85, .55) : col.set(p.c); headM.color.copy(c); headM.emissive.copy(c).multiplyScalar(p.glow ? .6 : p.metal ? .12 : 0); headM.shininess = p.metal ? 160 : 60; headM.specular.set(p.metal ? '#ffffff' : '#666666'); gripM.color.copy(c);
      }
      // aim dots
      const pts = s.aim.show && w.mode === 'rest' && !sw && s.path || []; dots.count = Math.min(DOTS, pts.length); dots.material.color.set(s.aim.p > .75 ? '#ff5a4a' : s.aim.p > .4 ? C.yellow : '#ffffff');
      for (let i = 0; i < dots.count; i++) { const k = (1.15 - i * .022) * (view === 'ball' ? .42 : 1); dots.setMatrixAt(i, M.compose(P.set(X(pts[i][0]), H(...pts[i]) + 4, Z(pts[i][1])), I, S.set(k, k, k))); } dots.instanceMatrix.needsUpdate = true;
      let n = 0; for (const p of s.fx) if (!p.ring && n < BITS) { const k = p.s * Math.min(1, p.l * 2) * .8; bits.setMatrixAt(n, M.compose(P.set(X(p.x), p.z, Z(p.y)), Q.setFromEuler(E.set(p.l * 9, p.l * 7, 0)), S.set(k, k, k * .4))); bits.setColorAt(n, col.set(p.c)); n++; } bits.count = n; bits.instanceMatrix.needsUpdate = true; if (bits.instanceColor) bits.instanceColor.needsUpdate = true;
      camera(w, s, d); R.render(scene, cam); pace(d);
    }
    // Drop resolution, then shadows, on machines that cannot keep up.
    let ratio = 1, W = 1, HH = 1, slow = 0, count = 0, level = 0;
    function pace(d) { count++; if (d > .03) slow++; if (count >= 90) { if (slow > 55 && level < 3) { level++; if (level < 3) resize(W, HH, ratio * .75); else { sun.castShadow = false; } } count = slow = 0; } }
    function resize(w, h, dpr) { W = w; HH = h; ratio = Math.max(.75, dpr); R.setPixelRatio(ratio); R.setSize(w, h, false); aspect = w / h; cam.aspect = aspect; cam.updateProjectionMatrix(); }
    canvas.addEventListener('webglcontextlost', e => e.preventDefault());
    const ray = new T.Raycaster(), nd = new T.Vector2();
    return {
      setHole, resize: (w, h, dpr) => resize(w, h, dpr * .75 ** Math.min(2, level)), frame, height: (x, y) => H(x, y),
      fly: () => { intro = 3; shown = null; }, skip: () => { if (intro > 0) { intro = 0; blend = .7; } }, get flying() { return intro > 0; }, face: a => { yaw = a; },
      zoom: k => zoom = Math.max(.6, Math.min(1.9, zoom * k)),
      // Turn a drag on screen into a direction on the ground, as seen from this camera.
      dir: (dx, dy) => { const e = cam.matrixWorld.elements, l = Math.hypot(e[0], e[2]) || 1, rx = e[0] / l, rz = e[2] / l; return [dx * rx - dy * rz, dx * rz + dy * rx]; },
      // The point on the ground (at ball height) under a screen position.
      pick: (x, y, h) => { nd.set(x / W * 2 - 1, 1 - y / HH * 2); ray.setFromCamera(nd, cam); const o = ray.ray.origin, r = ray.ray.direction; if (r.y > -.01) return null; const k = (h - o.y) / r.y; return [o.x + r.x * k + 500, o.z + r.z * k + 300]; },
      get info() { return R.info.render; }
    };
  };
  globalThis.Scene3D = { make };
}
