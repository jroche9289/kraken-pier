{
  const $ = i => document.getElementById(i), MAX = 10;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const mq = matchMedia('(any-pointer:fine)'), finger = () => matchMedia('(pointer:coarse)').matches && !mq.matches;
  const device = () => { document.documentElement.classList.toggle('finger', finger()); if (G) hud(); };
  // ---- saved preferences, best scores, coins and putters
  const KEY = 'krakenpier1'; let save = { ctl: 'mouse', flip: false, snd: true, best: {}, round: null, coins: 0, owned: ['red'], putter: 'red', view: 'chase', holes: 9, record: {}, daily: null };
  try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { }
  if (save.round) { save.record = { 9: save.round - 28, ...save.record }; save.round = null; } // older saves kept a total for the one fixed course
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };
  Sound.set(save.snd);

  // ---- state
  const VIEWS = [['chase', 'Chase'], ['golfer', 'Golfer'], ['ball', 'Ball'], ['flag', 'Flag'], ['sky', 'Sky']], behind = () => D3 && ['chase', 'golfer', 'ball'].includes(save.view);
  let G = null, W = null, D3 = null, flat = null, view = null, stat = null, fx = [], pulses = {}, drag = null, swing = null, acc = 0, then = 0, raf = 0, stopT = 0, box = [1, 1];
  const aim = { ang: 0, p: .35, show: false }, cv = $('cv');
  // The day's course: 24 holes in order. The first 9 or 18 are the round, the rest are for practice.
  let day = dayNumber(), course = courseFor(day);
  const newG = (mode, n, h, len = save.holes) => { const list = mode === 'round' ? course.slice(0, len) : course; return { mode, n, p: 0, h, k: 0, day, list, scores: Array.from({ length: n }, () => Array(list.length).fill(null)), over: false }; };
  const spot = () => G.list[G.h], cur = () => holeFor(spot().id, spot().flip), parOf = list => list.reduce((s, x) => s + HOLES[x.id].par, 0), toPar = d => d < 0 ? `${-d} under par` : d ? `${d} over par` : 'level par';
  const putter = () => PUTTERS.find(p => p.id === save.putter) || PUTTERS[0];

  const seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; seen.unobserve(e.target); const i = +e.target.dataset.i, x = course[i], h = holeFor(x.id, x.flip), v = { W: 600, H: 360, s: .6, rot: false, ox: 0, oy: 0 }, w = Golf.makeWorld(h, 1.9); Scene.draw(e.target.getContext('2d'), v, 1, Scene.buildStatic(h, v, 1, x.id + 1), w, { color: '#fff' }); }), { rootMargin: '500px' });
  function thumbs() {
    const head = { 0: 'Front nine', 9: 'Back nine', 18: 'Resting today, open for practice' };
    $('grid').innerHTML = course.map((x, i) => { const h = HOLES[x.id]; return `${head[i] ? `<h3 class="set">${head[i]}</h3>` : ''}<button type="button" data-h="${i}"><canvas width="600" height="360" data-i="${i}"></canvas><div><h3>${i < 18 ? i + 1 + '. ' : ''}${h.name}</h3><p>${h.note}</p><b>Par ${h.par}<span></span></b></div></button>`; }).join('');
    document.querySelectorAll('#grid canvas').forEach(c => seen.observe(c)); bests();
  }
  function bests() {
    document.querySelectorAll('#grid b span').forEach((s, i) => { const k = save.best[course[i].id]; s.textContent = k ? `, your best ${k}` : ''; });
    const date = new Date(day * 864e5).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }), n = save.holes, d = save.daily?.day === day && save.daily[n], r = save.record[n];
    $('today').textContent = `The course for ${date}`; $('play').textContent = `Play today’s ${n}`; $('len').textContent = `Par ${parOf(course.slice(0, n))}`;
    $('best').textContent = 'It changes at midnight. Tap any hole to practise it.' + (d ? ` Your best ${n} today is ${d}.` : '') + (r !== undefined ? ` Your best ${n} ever is ${toPar(r)}.` : '');
  }
  // Swap in the new course when the date changes. A round in progress keeps its own holes.
  const newDay = () => { if (!G && dayNumber() !== day) { day = dayNumber(); course = courseFor(day); thumbs(); } };
  setInterval(newDay, 30000); addEventListener('visibilitychange', newDay);

  // ---- putter shop
  function racks() {
    const coin = document.querySelector('.coin').outerHTML;
    document.querySelectorAll('.coins').forEach(e => e.textContent = save.coins);
    document.querySelectorAll('.rack').forEach(r => r.innerHTML = PUTTERS.map(p => { const own = save.owned.includes(p.id), on = save.putter === p.id, short = p.cost - save.coins; return `<button type="button" data-p="${p.id}" aria-pressed="${on}"${!own && short > 0 ? ' disabled' : ''}>${putterArt(p)}${p.name}<span>${on ? 'In your hands' : own ? 'Use this' : short > 0 ? `${coin} ${p.cost}, ${short} to go` : `Buy for ${coin} ${p.cost}`}</span></button>`; }).join(''));
  }
  document.querySelectorAll('.rack').forEach(r => r.onclick = e => {
    const b = e.target.closest('[data-p]'), p = b && PUTTERS.find(q => q.id === b.dataset.p); if (!p) return; Sound.wake();
    if (!save.owned.includes(p.id)) { if (save.coins < p.cost) return; save.coins -= p.cost; save.owned = [...save.owned, p.id]; Sound.coin(5); }
    save.putter = p.id; store(); racks(); r.querySelector(`[data-p="${p.id}"]`).focus({ preventScroll: true });
  });
  $('shopb').onclick = () => { drop(); racks(); $('shop').showModal(); }; $('shopx').onclick = () => $('shop').close(); $('shop').onclose = () => cv.focus({ preventScroll: true });

  // ---- running a hole
  function open(state) {
    G = state; $('site').inert = true; $('game').hidden = false; document.body.style.overflow = 'hidden'; Sound.wake();
    if (!D3 && !flat) { D3 = Scene3D.make(cv); if (!D3) flat = cv.getContext('2d'); $('views').hidden = !D3; }
    tee(null, true); cv.focus({ preventScroll: true }); then = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  }
  function close() { cancelAnimationFrame(raf); G = null; swing = null; if ($('card').open) $('card').close(); $('game').hidden = true; $('site').inert = false; document.body.style.overflow = ''; bests(); racks(); newDay(); }
  const toCup = () => { const [x, y] = W.hole.cup; aim.ang = Math.atan2(y - W.y, x - W.x); aim.p = .35; };
  function tee(at, fresh) {
    W = Golf.makeWorld(cur(), W?.t || 0); if (at) { W.x = at[0]; W.y = at[1]; W.from = [...at]; }
    fx = []; pulses = {}; drag = null; swing = null; G.over = false; if (!at) G.k = 0;
    toCup(); aim.show = tracking(); if (D3 && fresh) D3.setHole(W.hole, spot().id + 1); resize(); hud();
    if (D3) { D3.face(aim.ang); if (fresh && !calm && G.p === 0) D3.fly(); }
  }
  function resize() {
    if (!G) return; const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); if (!r.width || !r.height) return; box = [r.width, r.height];
    if (D3) return D3.resize(r.width, r.height, dpr);
    cv.width = r.width * dpr; cv.height = r.height * dpr; view = Scene.fit(r.width, r.height, [6, 4, 6, 4]); view.dpr = dpr; stat = Scene.buildStatic(cur(), view, dpr, spot().id + 1);
  }
  const tracking = () => save.ctl === 'trackpad' && !finger();
  function hud() {
    const h = cur(); $('hname').textContent = `${G.h < 18 ? G.h + 1 + '. ' : ''}${h.name}`;
    $('hsub').textContent = (G.n > 1 ? `Player ${G.p + 1}, ` : '') + `par ${h.par}` + (G.mode === 'practice' ? ', practice' : `, hole ${G.h + 1} of ${G.list.length}`);
    $('strokes').textContent = G.k === 1 ? '1 stroke' : `${G.k} strokes`; document.querySelectorAll('.coins').forEach(e => e.textContent = save.coins);
    $('ctl').textContent = save.ctl === 'mouse' ? 'Mouse' : 'Trackpad'; $('ctl').hidden = finger(); $('flip').hidden = !tracking(); $('snd').textContent = save.snd ? 'Sound on' : 'Sound off';
    $('views').innerHTML = VIEWS.map(([k, n]) => `<button type="button" data-v="${k}" aria-pressed="${save.view === k}">${n}</button>`).join('');
    $('hint').textContent = tracking() ? (behind() ? 'Move to turn, slide two fingers for power, tap to putt.' : 'Point to aim, slide two fingers for power, tap to putt.') : behind() ? 'Drag down for power, sideways to turn.' : 'Drag back like a slingshot and let go.';
  }
  function look(v) { save.view = v; store(); drop(); aim.show = tracking() && W.mode === 'rest'; hud(); }
  $('views').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { D3.skip(); look(b.dataset.v); cv.focus({ preventScroll: true }); } };
  const drop = () => { drag = null; if (!tracking()) aim.show = false; };

  const burst = (x, y, cs, n, v) => { const z0 = D3 ? D3.height(x, y) + 6 : 0; if (!calm) for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = v * (.3 + Math.random()) * .7; fx.push({ x, y, z: z0, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: v * (.7 + Math.random() * 1.1), l: .7 + Math.random() * .8, s: 4 + Math.random() * 6, c: cs[i % cs.length] }); } };
  function on(e, d) {
    if (e === 'wall') Sound.wall(d.v);
    if (e === 'bumper') { pulses[d.i] = W.t; Sound.bumper(); burst(d.x, d.y, ['#ffcc33', '#fff'], 6, 90); }
    if (e === 'splash') { G.k++; hud(); Sound.splash(); burst(d.x, d.y, ['#bdf0e6', '#fff', '#5cc9cf'], 34, 150); fx.push({ x: d.x, y: d.y, ring: 60, l: .9, c: '#fff' }); $('hint').textContent = 'Splash. One extra stroke.'; }
    if (e === 'pipein') { Sound.pipe(); fx.push({ ...d, ring: 40, l: .8, c: '#fff' }); }
    if (e === 'pipeout') fx.push({ ...d, ring: 46, l: .8, c: '#fff' });
    if (e === 'nudged') { drop(); if (swing && !swing.hit) swing = null; }
    if (e === 'sunk') { Sound.sink(); burst(...W.hole.cup, ['#ffcc33', '#e23d3d', '#fff', '#8f3fb0'], 70, 190); finish(false); }
    if (e === 'rest' || e === 'reset') { if (G.k >= MAX) finish(true); else { hud(); if (e === 'reset') $('hint').textContent = 'Back where you hit it from.'; toCup(); aim.show = tracking(); } }
  }
  function putt() {
    if (!G || G.over || swing || W.mode !== 'rest' || $('card').open || $('shop').open) return;
    Sound.wake(); swing = { t: 0, p: aim.p, ang: aim.ang, x: W.x, y: W.y, hit: false }; drag = null; aim.show = false;
  }
  function contact() { swing.hit = true; G.k++; Sound.putt(swing.p); Golf.shoot(W, swing.ang, swing.p); hud(); }
  // Where the ball would roll, slopes included, up to the first thing it hits.
  let ghost = null, ghostFor = null;
  function path() {
    if (!aim.show || W.mode !== 'rest') return null; if (ghostFor !== W.hole) { ghostFor = W.hole; ghost = { ...W.hole, movers: [] }; }
    const w = { ...W, hole: ghost, mark: [W.x, W.y] }, out = [], far = 70 + aim.p * 270; let stop = false, lx = W.x, ly = W.y, run = 0; Golf.shoot(w, aim.ang, aim.p);
    for (let i = 0; i < 700 && !stop && run < far; i++) { Golf.step(w, () => stop = true); if (stop) break; const q = Math.hypot(w.x - lx, w.y - ly); if (q >= 15) { run += q; lx = w.x; ly = w.y; out.push([lx, ly]); } }
    return out;
  }
  function sim(d) {
    if (swing) { swing.t += d; if (!swing.hit && swing.t >= .13) contact(); if (swing.t > .6) swing = null; }
    for (acc += d; acc >= Golf.DT; acc -= Golf.DT) Golf.step(W, on);
    for (const p of fx) { p.l -= d; if (!p.ring) { p.x += p.vx * d; p.y += p.vy * d; p.z += p.vz * d; p.vz -= 420 * d; } } fx = fx.filter(p => p.l > 0);
  }
  function frame(now) {
    raf = requestAnimationFrame(frame); const real = (now - then) / 1000, d = Math.min(.05, real); then = now;
    if (edge && tracking() && behind() && ready()) aim.ang += edge * d * 1.5;
    if (!$('shop').open) sim(d);
    const s = { aim, fx, pulses, swing, over: G.over, view: save.view, putter: putter(), path: path(), color: Scene.BALLS[G.p] };
    $('power').hidden = !aim.show; if (aim.show) { const i = $('power').firstChild; i.style.height = aim.p * 100 + '%'; i.style.background = aim.p > .75 ? '#ff5a4a' : aim.p > .4 ? '#ffcc33' : '#fff'; }
    if (D3) D3.frame(W, s, d); else Scene.draw(flat, view, view.dpr, stat, W, s);
  }

  // ---- end of a hole
  const word = (k, par) => k === 1 ? 'Hole in one!' : ({ '-3': 'Albatross!', '-2': 'Eagle!', '-1': 'Birdie!', 0: 'Par', 1: 'Bogey', 2: 'Double bogey' })[k - par] || `${k - par} over par`;
  const sum = r => r.reduce((a, b) => a + (b || 0), 0);
  function finish(up) {
    if (G.over) return; G.over = true; const h = cur(), id = spot().id; G.k = Math.min(MAX, G.k); G.scores[G.p][G.h] = G.k;
    G.won = up ? 0 : coinsFor(G.k, h.par, save.best[id]); G.record = !up && !!save.best[id] && G.k < save.best[id]; save.coins += G.won; if (G.won) setTimeout(() => Sound.coin(Math.min(6, 1 + G.won / 10)), 750);
    if (!up && (!save.best[id] || G.k < save.best[id])) save.best[id] = G.k;
    const lastP = G.p === G.n - 1, end = G.mode === 'round' && G.h === G.list.length - 1 && lastP;
    if (end) { const n = G.list.length, lo = Math.min(...G.scores.map(sum)), d = lo - parOf(G.list); if (!(save.record[n] <= d)) save.record[n] = d; if (save.daily?.day !== G.day) save.daily = { day: G.day }; if (!(save.daily[n] <= lo)) save.daily[n] = lo; }
    store(); hud(); const mine = G; clearTimeout(stopT);
    stopT = setTimeout(() => { if (G === mine) { if ($('shop').open) $('shop').close(); card(up, h, lastP, end); } }, up ? 200 : 1700);
  }
  function card(up, h, lastP, end) {
    $('ct').textContent = up ? 'Picked up' : word(G.k, h.par);
    let msg = up ? `${MAX} strokes is the limit on one hole.` : `${G.k === 1 ? '1 stroke' : G.k + ' strokes'} on ${h.name}, par ${h.par}.`;
    if (end) {
      const T = G.scores.map(sum), lo = Math.min(...T), win = T.map((t, i) => t === lo ? i + 1 : 0).filter(Boolean), diff = lo - parOf(G.list);
      $('ct').textContent = G.n === 1 ? `Round finished in ${lo}` : win.length > 1 ? `Players ${win.join(' and ')} tie on ${lo}` : `Player ${win[0]} wins with ${lo}`;
      msg = `That is ${toPar(diff)} for today’s ${G.list.length}.`.replace('today’s', G.day === dayNumber() ? 'today’s' : 'yesterday’s');
    } else if (G.mode === 'round' && !lastP) msg += ` Player ${G.p + 2} is up.`;
    $('cp').textContent = msg; const nx = PUTTERS.find(p => !save.owned.includes(p.id));
    $('earn').textContent = `+${G.won || 0} coins${G.record ? ', with 10 for a new best' : ''}. ` + (!nx ? 'You own every putter.' : save.coins >= nx.cost ? `You can afford the ${nx.name} putter.` : `${nx.cost - save.coins} more for the ${nx.name} putter.`);
    $('tb').hidden = G.mode !== 'round';
    // one table per nine, so 18 holes still fit a phone
    $('tb').innerHTML = [0, 9].filter(o => o < G.list.length).map(o => { const L = G.list.slice(o, o + 9), two = G.list.length > 9, all = two && o; return `<div class="scroll"><table><thead><tr><th>Hole</th>${L.map((_, i) => `<th>${o + i + 1}</th>`).join('')}<th>${two ? (o ? 'In' : 'Out') : 'Total'}</th>${all ? '<th>All</th>' : ''}</tr></thead><tbody><tr><th>Par</th>${L.map(x => `<td>${HOLES[x.id].par}</td>`).join('')}<td>${parOf(L)}</td>${all ? `<td>${parOf(G.list)}</td>` : ''}</tr>${G.scores.map((r, p) => { const q = r.slice(o, o + 9); return `<tr><th>${G.n > 1 ? 'P' + (p + 1) : 'You'}</th>${q.map((k, i) => `<td${k && k < HOLES[L[i].id].par ? ' class="u"' : ''}>${k ?? ''}</td>`).join('')}<td><b>${sum(q) || ''}</b></td>${all ? `<td><b>${sum(r) || ''}</b></td>` : ''}</tr>`; }).join('')}</tbody></table></div>`; }).join('');
    $('alt').textContent = G.mode === 'practice' ? 'Try again' : 'Leave';
    $('next').textContent = end ? 'Play again' : G.mode === 'round' && !lastP ? `Player ${G.p + 2}, tee off` : G.mode === 'practice' ? 'Next hole' : `Hole ${G.h + 2}`;
    $('card').showModal(); $('next').focus();
  }
  function next() {
    if (!$('card').open) return; $('card').close(); const was = G.h;
    if (G.mode === 'round') { if (G.p < G.n - 1) G.p++; else if (G.h === G.list.length - 1) { const { n, list } = G; G = null; newDay(); G = newG('round', n, 0, list.length); } else { G.p = 0; G.h++; } } else G.h = (G.h + 1) % G.list.length;
    tee(null, G.h !== was || G.mode === 'round' && !G.p); cv.focus({ preventScroll: true });
  }
  $('next').onclick = next; $('alt').onclick = () => { $('card').close(); if (G.mode === 'practice') { tee(); cv.focus(); } else close(); };
  $('card').addEventListener('cancel', e => e.preventDefault());

  // ---- input
  // Behind the ball (Chase, Golfer, Ball): sideways turns, down is power. Flag and Sky: slingshot or point.
  // Mouse and touch hold and release; trackpad moves, slides two fingers, then taps.
  let ptr = null, edge = 0; const ready = () => G && !G.over && !swing && W.mode === 'rest' && !(D3 && D3.flying);
  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, reach = () => Math.min(260, box[1] * .42);
  const aimAt = p => { const q = D3 ? D3.pick(...p, D3.height(W.x, W.y) + 9) : Scene.toWorld(view, ...p); if (q && Math.hypot(q[0] - W.x, q[1] - W.y) > 6) aim.ang = Math.atan2(q[1] - W.y, q[0] - W.x); };
  const byPad = e => save.ctl === 'trackpad' && e.pointerType !== 'touch';
  cv.addEventListener('pointerdown', e => {
    if (e.button || !G) return; Sound.wake(); cv.focus({ preventScroll: true }); if (D3 && D3.flying) { D3.skip(); return; }
    if (byPad(e)) { if (ready()) { if (!behind()) aimAt(at(e)); putt(); } return; }
    if (!ready() || drag) return; const p = at(e); drag = { id: e.pointerId, at: p, last: p }; aim.p = 0; try { cv.setPointerCapture(e.pointerId); } catch { }
  });
  cv.addEventListener('pointermove', e => {
    if (!G) return; const p = at(e), dx = ptr ? p[0] - ptr[0] : 0; ptr = p;
    if (drag && e.pointerId === drag.id) {
      if (behind()) {
        const pull = (p[1] - drag.at[1] - 10) / reach(); aim.ang += (p[0] - drag.last[0]) / box[0] * (box[0] < 600 ? 1.5 : 2.4) * (aim.p > .08 ? .3 : 1); aim.p = Math.max(0, Math.min(1, pull)); aim.show = aim.p > .015;
      } else {
        const sx = drag.at[0] - p[0], sy = drag.at[1] - p[1], [x, y] = D3 ? D3.dir(sx, sy) : Scene.dirToWorld(view, sx, sy), l = Math.hypot(sx, sy); aim.show = l > 12; if (aim.show) { aim.ang = Math.atan2(y, x); aim.p = Math.min(1, Math.max(.02, (l - 12) / reach())); }
      }
      drag.last = p;
    } else if (byPad(e)) {
      edge = p[0] < box[0] * .05 ? -1 : p[0] > box[0] * .95 ? 1 : 0; if (!ready()) return; aim.show = true;
      if (behind()) { if (Math.abs(dx) < 200) aim.ang += dx / box[0] * 2.4; } else aimAt(p);
    }
  });
  cv.addEventListener('pointerleave', () => { ptr = null; edge = 0; });
  const end = (e, go) => { if (!drag || e.pointerId !== drag.id) return; drag = null; if (go && aim.show) putt(); aim.show = false; };
  cv.addEventListener('pointerup', e => end(e, true)); cv.addEventListener('pointercancel', e => end(e, false));
  // iOS Safari: stop rubber-banding, pinch zoom and the magnifier while playing
  for (const n of ['touchstart', 'touchmove']) cv.addEventListener(n, e => e.preventDefault(), { passive: false });
  $('game').addEventListener('gesturestart', e => e.preventDefault());
  addEventListener('blur', drop);
  cv.addEventListener('contextmenu', e => { e.preventDefault(); if (drag) drop(); });
  $('game').addEventListener('wheel', e => {
    e.preventDefault(); const u = e.deltaMode ? 16 : 1; if (save.ctl !== 'trackpad') { D3?.zoom(1 + Math.max(-.2, Math.min(.2, e.deltaY * u / 900))); return; }
    if (!ready()) return; aim.show = true;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { if (behind()) aim.ang -= e.deltaX * u * (save.flip ? -1 : 1) / 420; return; }
    // With natural scrolling, fingers moving down give a negative deltaY.
    aim.p = Math.min(1, Math.max(.03, aim.p - e.deltaY * u * (save.flip ? -1 : 1) / 700));
  }, { passive: false });
  addEventListener('keydown', e => {
    if (!G || $('card').open || $('shop').open || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') { drop(); D3?.skip(); return; }
    const vi = VIEWS.findIndex(v => v[0] === save.view), to = e.key === 'c' || e.key === 'C' ? (vi + 1) % 5 : '12345'.indexOf(e.key); if (D3 && to >= 0 && e.key.length === 1) { D3.skip(); look(VIEWS[to][0]); return; }
    if (e.target.tagName === 'BUTTON' || drag) return; if (D3?.flying && (e.key === ' ' || e.key === 'Enter')) { D3.skip(); e.preventDefault(); return; } if (!ready()) return;
    const k = e.shiftKey ? .3 : 1; let ok = true;
    if (e.key === 'ArrowLeft') aim.ang -= .035 * k; else if (e.key === 'ArrowRight') aim.ang += .035 * k; else if (e.key === 'ArrowUp') aim.p = Math.min(1, aim.p + .025 * k); else if (e.key === 'ArrowDown') aim.p = Math.max(.03, aim.p - .025 * k);
    else if (e.key === ' ' || e.key === 'Enter') { if (!e.repeat) { if (aim.p < .03) aim.p = .35; putt(); } e.preventDefault(); return; } else ok = false;
    if (ok) { aim.show = true; e.preventDefault(); }
  });

  // ---- buttons
  const setCtl = v => { save.ctl = v; store(); $('ctl-' + v).checked = true; };
  document.querySelectorAll('[name=ctl]').forEach(r => r.onchange = () => setCtl(r.value)); setCtl(save.ctl === 'trackpad' ? 'trackpad' : 'mouse');
  $('start').onsubmit = e => { e.preventDefault(); newDay(); open(newG('round', +document.querySelector('[name=np]:checked').value, 0)); };
  const setLen = n => { save.holes = n; store(); $('nh' + n).checked = true; bests(); }; document.querySelectorAll('[name=nh]').forEach(x => x.onchange = () => setLen(+x.value));
  $('quit').onclick = close;
  $('redo').onclick = () => { if (!G.over) { tee(); cv.focus(); } };
  $('ctl').onclick = () => { setCtl(save.ctl === 'mouse' ? 'trackpad' : 'mouse'); drag = null; aim.show = tracking() && W.mode === 'rest'; hud(); cv.focus(); };
  $('flip').onclick = () => { save.flip = !save.flip; store(); $('hint').textContent = save.flip ? 'Flipped. Slide up for more power.' : 'Slide down for more power.'; cv.focus(); };
  $('snd').onclick = () => { save.snd = !save.snd; Sound.set(save.snd); store(); hud(); cv.focus(); };
  device(); mq.addEventListener('change', device);
  new ResizeObserver(resize).observe(cv);
  thumbs(); setLen(save.holes === 18 ? 18 : 9); racks(); $('grid').onclick = e => { const b = e.target.closest('[data-h]'); if (b) open(newG('practice', 1, +b.dataset.h)); };

  // ---- keep a round going if the page is republished while someone is playing
  const hot = window.claude?.hot, boot = d => { if (d?.G?.list) { $('splash')?.remove(); const over = d.G.over; open(d.G); D3?.skip(); if (over) { card(G.k >= MAX, cur(), G.p === G.n - 1, G.mode === 'round' && G.h === G.list.length - 1 && G.p === G.n - 1); G.over = true; } else { const k = d.k; tee(d.ball); G.k = k; hud(); } } };
  hot?.snapshot(() => ({ G, k: G?.k, ball: G && W ? (W.mode === 'rest' ? [W.x, W.y] : W.from) : null }));
  hot?.ready ? hot.ready(boot) : boot(hot?.data);
  globalThis.__pier = { get W() { return W; }, get G() { return G; }, get D3() { return D3; }, aim, save, skip: s => { for (let t = 0; t < s && G; t += .02) sim(.02); } }; // for tests
}
