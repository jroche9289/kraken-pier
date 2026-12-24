// Every hole lives in a 1000 x 600 world. Add a hole by adding an object here.
// Hills: {x,y,r,h} is a round mound (negative h makes a bowl). {ax:'x'|'y',from,to,h} climbs by h
// between two lines and stays there; `only` limits it to an x range. `base` is the starting height.
{
  const R = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  globalThis.HOLES = [
    { name: 'The Gangway', par: 2, note: 'Climb the ramp, then bank it round the mooring posts.', hills: [{ ax: 'x', from: 240, to: 390, h: 34 }],
      felt: [R(80, 190, 840, 220)], tee: [160, 300], cup: [830, 300],
      posts: [[480, 300, 26], [640, 238, 16], [640, 362, 16]] },

    { name: 'Windmill Row', par: 2, note: 'Roll downhill into four sweeping sails. Time it.', base: 36, hills: [{ ax: 'x', from: 220, to: 390, h: -36 }, { x: 700, y: 185, r: 95, h: 34 }, { x: 700, y: 415, r: 95, h: 34 }],
      felt: [R(80, 130, 840, 340)], tee: [160, 300], cup: [840, 300],
      blocks: [R(470, 130, 60, 60), R(470, 410, 60, 60)],
      movers: [{ k: 'mill', x: 500, y: 300, n: 4, r0: 20, len: 76, w: 5, spin: 1.15 }],
      posts: [[720, 300, 15]] },

    { name: 'Crab Crossing', par: 3, note: 'Three crabs patrol the dog-leg, and the last stretch is uphill.', hills: [{ ax: 'y', from: 340, to: 215, h: 38 }],
      felt: [[[80, 330], [80, 520], [920, 520], [920, 80], [700, 80], [700, 330]]], tee: [150, 425], cup: [810, 150],
      movers: [
        { k: 'crab', a: [340, 378], b: [340, 472], r: 20, period: 2.6, phase: 0 },
        { k: 'crab', a: [540, 378], b: [540, 472], r: 20, period: 2.2, phase: .5 },
        { k: 'crab', a: [752, 275], b: [868, 275], r: 20, period: 2.4, phase: .2 }] },

    { name: 'Buoy Pinball', par: 3, note: 'Rubber buoys on a hill. Everything rolls away from the middle.', hills: [{ x: 560, y: 300, r: 230, h: 46 }],
      felt: [[[160, 80], [840, 80], [920, 160], [920, 440], [840, 520], [160, 520], [80, 440], [80, 160]]],
      tee: [165, 430], cup: [825, 170],
      bumpers: [[330, 330, 28], [440, 190, 28], [480, 425, 28], [590, 300, 34], [680, 160, 24], [730, 410, 28], [790, 270, 20]] },

    { name: 'Tide Pools', par: 3, note: 'Thread the causeway, climb the step, dodge the big pool.', hills: [{ ax: 'x', from: 497, to: 588, h: 26 }, { x: 845, y: 300, r: 75, h: -10 }],
      felt: [R(80, 90, 840, 420)], tee: [150, 300], cup: [845, 300],
      water: [[370, 182, 125, 72], [370, 418, 125, 72], [670, 300, 78, 90]],
      sand: [[560, 150, 62, 38], [800, 440, 74, 42]] },

    { name: 'Lost Luggage', par: 3, note: 'Three pipes: one great, one fair, one sends you home.', hills: [{ x: 235, y: 370, r: 90, h: 30 }, { x: 650, y: 300, r: 95, h: 36 }],
      felt: [R(70, 100, 370, 400), R(570, 80, 360, 440)], tee: [135, 300], cup: [850, 160],
      pipes: [
        { a: [385, 165], b: [635, 150], dir: 0, c: '#8f4fd1' },
        { a: [385, 300], b: [130, 165], dir: Math.PI / 2, c: '#ffcc33' },
        { a: [385, 435], b: [640, 450], dir: 0, c: '#ff6b4a' }],
      posts: [[290, 215, 17], [745, 165, 15]],
      blocks: [R(720, 290, 210, 34)],
      movers: [{ k: 'crab', a: [300, 330], b: [300, 455], r: 18, period: 2.8, phase: 0 }] },

    { name: 'Rip Current', par: 4, note: 'Up to the high bridge, along the right lane, down to the cup.', hills: [{ ax: 'y', from: 400, to: 290, h: 44 }],
      felt: [[[80, 80], [920, 80], [920, 520], [700, 520], [700, 290], [300, 290], [300, 520], [80, 520]]],
      tee: [190, 455], cup: [810, 455],
      belts: [
        { x: 87, y: 300, w: 100, h: 80, f: [0, 420] }, 
        { x: 340, y: 87, w: 320, h: 98, f: [-340, 0] }, { x: 340, y: 185, w: 320, h: 98, f: [340, 0] },
        { x: 707, y: 320, w: 103, h: 70, f: [0, -420] }],
      posts: [[810, 390, 14]] },

    { name: 'Double Whirlpool', par: 3, note: 'Bend your putt around the drains, or go down one.', hills: [{ x: 540, y: 130, r: 110, h: 38 }, { x: 480, y: 480, r: 110, h: 38 }, { ax: 'x', from: 770, to: 825, h: 14 }],
      felt: [R(80, 80, 840, 440)], tee: [150, 300], cup: [850, 300],
      whirls: [{ x: 390, y: 235, r: 135, s: 1 }, { x: 645, y: 370, r: 135, s: -1 }],
      posts: [[515, 300, 18]] },

    { name: 'The Kraken', par: 5, note: 'Down its cellar stairs, past the arms, and up to the cup.', base: 40, hills: [{ ax: 'y', from: 220, to: 370, h: -40, only: [0, 284] }, { ax: 'y', from: -2, to: -1, h: -40, only: [284, 1001] }, { ax: 'y', from: 215, to: 345, h: 32, only: [716, 1001] }],
      felt: [R(60, 60, 880, 480)], tee: [165, 150], cup: [840, 440],
      blocks: [R(268, 60, 32, 330), R(700, 210, 32, 330)],
      movers: [{ k: 'kraken', x: 500, y: 300, n: 3, r0: 58, len: 154, w: 11, spin: -.75 },
        { k: 'crab', a: [765, 270], b: [900, 270], r: 19, period: 2.7, phase: .3 }],
      sand: [[165, 455, 60, 40]], water: [[600, 497, 62, 30]] },

    { name: 'Lighthouse Stairs', par: 4, note: 'Three landings, each one higher. Leave enough for the climb.', hills: [{ ax: 'x', from: 385, to: 470, h: 22 }, { ax: 'x', from: 680, to: 760, h: 22 }],
      felt: [R(80, 80, 840, 440)], tee: [170, 160], cup: [835, 440], blocks: [R(320, 80, 32, 300), R(625, 220, 32, 300)], posts: [[490, 200, 17]] },

    { name: 'Log Flume', par: 3, note: 'Two loose logs slide across the lane. Slip past the ends.', hills: [{ ax: 'x', from: 690, to: 790, h: 28 }],
      felt: [R(80, 170, 840, 260)], tee: [155, 300], cup: [850, 300],
      movers: [{ k: 'log', a: [390, 256], b: [390, 344], half: [0, 45], r: 12, period: 2.4, phase: 0 }, { k: 'log', a: [590, 256], b: [590, 344], half: [0, 45], r: 12, period: 2, phase: .5 }] },

    { name: 'Jellyfish Disco', par: 3, note: 'Drifting jellyfish fling anything that touches them.',
      felt: [[[160, 90], [840, 90], [920, 170], [920, 430], [840, 510], [160, 510], [80, 430], [80, 170]]], tee: [150, 300], cup: [850, 300], hills: [{ x: 500, y: 300, r: 130, h: -12 }], base: 12,
      movers: [{ k: 'jelly', a: [340, 160], b: [340, 440], r: 24, period: 3.4, phase: 0 }, { k: 'jelly', a: [500, 160], b: [500, 440], r: 28, period: 2.9, phase: .5 }, { k: 'jelly', a: [660, 160], b: [660, 440], r: 24, period: 3.1, phase: .2 }] },

    { name: 'Volcano', par: 3, note: 'The cup sits in the crater. Too soft and you roll all the way back.', hills: [{ x: 640, y: 300, r: 200, h: 62 }],
      felt: [R(80, 90, 840, 420)], tee: [160, 300], cup: [640, 300], sand: [[868, 300, 34, 90]] },

    { name: 'The Fishbowl', par: 2, note: 'Get past the posts and the bowl does the rest.', base: 44, hills: [{ x: 660, y: 300, r: 235, h: -44 }],
      felt: [R(80, 90, 840, 420)], tee: [150, 300], cup: [660, 300], posts: [[400, 300, 24], [420, 205, 14], [420, 395, 14]] },

    { name: 'Harbour Zigzag', par: 3, note: 'Two tight corners, with someone waiting in each lane.',
      felt: [[[80, 80], [420, 80], [420, 380], [920, 380], [920, 520], [280, 520], [280, 220], [80, 220]]], tee: [145, 150], cup: [855, 450], base: 30, hills: [{ ax: 'y', from: 230, to: 350, h: -30 }],
      movers: [{ k: 'crab', a: [325, 290], b: [375, 290], r: 18, period: 2.2, phase: 0 }, { k: 'jelly', a: [640, 426], b: [640, 474], r: 18, period: 1.9, phase: .3 }] },

    { name: 'Twin Mills', par: 3, note: 'Two mills turning opposite ways, with a hump in between.', hills: [{ x: 510, y: 300, r: 60, h: 20 }],
      felt: [R(80, 120, 840, 360)], tee: [150, 300], cup: [850, 300],
      movers: [{ k: 'mill', x: 350, y: 300, n: 4, r0: 20, len: 82, w: 5, spin: 1 }, { k: 'mill', x: 670, y: 300, n: 3, r0: 20, len: 86, w: 5, spin: -1.35 }] },

    { name: 'Pipe Dream', par: 4, note: 'Three islands and six pipes. Two of them go backwards.',
      felt: [R(70, 90, 230, 420), R(390, 90, 230, 420), R(710, 90, 220, 420)], tee: [125, 300], cup: [870, 300],
      pipes: [{ a: [250, 160], b: [440, 440], dir: 0, c: '#ff6b4a' }, { a: [250, 300], b: [440, 160], dir: 0, c: '#ffcc33' }, { a: [250, 440], b: [120, 150], dir: Math.PI / 2, c: '#8f4fd1' },
        { a: [570, 160], b: [120, 450], dir: 0, c: '#2a6fdb' }, { a: [570, 300], b: [760, 160], dir: Math.PI / 2, c: '#ff7ec1' }, { a: [570, 440], b: [760, 440], dir: 0, c: '#7cc243' }],
      hills: [{ x: 505, y: 300, r: 60, h: 18 }], posts: [[815, 300, 14]] },

    { name: 'Upstream', par: 3, note: 'The middle runs against you. The far lane does not.',
      felt: [R(80, 150, 840, 300)], tee: [150, 300], cup: [850, 300],
      belts: [{ x: 300, y: 250, w: 400, h: 100, f: [-520, 0] }, { x: 300, y: 157, w: 400, h: 93, f: [320, 0] }], water: [[500, 402, 170, 36]] },

    { name: 'Kraken Nursery', par: 4, note: 'Twins. They are only playing.', hills: [{ x: 510, y: 130, r: 100, h: 34 }, { x: 510, y: 470, r: 100, h: 34 }],
      felt: [R(60, 70, 880, 460)], tee: [135, 300], cup: [870, 300],
      movers: [{ k: 'kraken', x: 360, y: 300, n: 3, r0: 36, len: 100, w: 9, spin: .95 }, { k: 'kraken', x: 660, y: 300, n: 3, r0: 36, len: 100, w: 9, spin: -.95 }] },

    { name: 'The Moat', par: 3, note: 'One dry way in, and the crab knows it.', hills: [{ ax: 'x', from: 300, to: 420, h: 24 }],
      felt: [R(80, 90, 840, 420)], tee: [150, 300], cup: [730, 300], water: [[715, 170, 140, 54], [715, 430, 140, 54], [868, 300, 34, 70]],
      movers: [{ k: 'crab', a: [570, 240], b: [570, 360], r: 20, period: 2.3, phase: .1 }] },

    { name: 'Sandcastle', par: 3, note: 'The gate is round the back. Use the banked wall.', hills: [{ x: 920, y: 300, r: 170, h: 44 }],
      felt: [R(80, 80, 840, 440)], tee: [150, 300], cup: [640, 300], blocks: [R(530, 180, 32, 240), R(562, 180, 180, 30), R(562, 390, 180, 30)], sand: [[420, 300, 50, 80]] },

    { name: 'Switchback', par: 4, note: 'Down one lane, back along the next, and down again.', base: 44, hills: [{ ax: 'y', from: 185, to: 250, h: -22 }, { ax: 'y', from: 340, to: 405, h: -22 }],
      felt: [R(80, 80, 840, 440)], tee: [150, 140], cup: [850, 462], blocks: [R(80, 212, 690, 22), R(230, 366, 690, 22)] },

    { name: 'Barrel Bay', par: 4, note: 'Dodge a log, cross the ridge, dodge another log.', hills: [{ ax: 'y', from: 320, to: 400, h: 30 }],
      felt: [[[80, 80], [360, 80], [360, 380], [640, 380], [640, 80], [920, 80], [920, 520], [80, 520]]], tee: [220, 140], cup: [780, 140],
      movers: [{ k: 'log', a: [166, 260], b: [274, 260], half: [45, 0], r: 12, period: 2.3, phase: 0 }, { k: 'log', a: [726, 260], b: [834, 260], half: [45, 0], r: 12, period: 2.1, phase: .4 }] },

    { name: 'The Big Drain', par: 3, note: 'One enormous whirlpool. Go round it, fast.',
      felt: [R(80, 80, 840, 440)], tee: [145, 300], cup: [855, 300], whirls: [{ x: 500, y: 300, r: 190, s: 1 }] }
  ];

  // The same hole mirrored top to bottom, so a returning hole still plays differently.
  const cache = {};
  globalThis.holeFor = (id, flip) => {
    if (!flip) return HOLES[id]; if (cache[id]) return cache[id];
    const h = HOLES[id], Y = y => 600 - y, p = ([x, y, ...r]) => [x, Y(y), ...r], all = (k, f) => h[k] && h[k].map(f);
    return cache[id] = { ...h, felt: h.felt.map(q => q.map(p)), tee: p(h.tee), cup: p(h.cup), blocks: all('blocks', q => q.map(p)), posts: all('posts', p), bumpers: all('bumpers', p), water: all('water', p), sand: all('sand', p),
      hills: all('hills', m => m.ax === 'y' ? { ...m, from: Y(m.from), to: Y(m.to) } : m.ax ? m : { ...m, y: Y(m.y) }), whirls: all('whirls', w => ({ ...w, y: Y(w.y), s: -w.s })),
      belts: all('belts', b => ({ ...b, y: Y(b.y + b.h), f: [b.f[0], -b.f[1]] })), pipes: all('pipes', q => ({ ...q, a: p(q.a), b: p(q.b), dir: -q.dir })),
      movers: all('movers', m => m.a ? { ...m, a: p(m.a), b: p(m.b), half: m.half && [m.half[0], -m.half[1]] } : { ...m, y: Y(m.y), spin: -m.spin }) };
  };

  // The course of the day. Everyone with the same date gets the same holes.
  // Each day's front nine shares nothing with the day before; its back nine is what was in front yesterday.
  globalThis.dayNumber = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  globalThis.courseFor = day => {
    let s = (day * 48271 + 11) % 2147483647; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
    const N = HOLES.length, order = HOLES.map((_, i) => i * 7 % N), from = ((-9 * day) % N + N) % N, take = (a, n) => Array.from({ length: n }, (_, i) => order[(from + a + i) % N]);
    // shuffle each nine, then finish it on its hardest hole
    const nine = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } const top = a.reduce((m, x, i) => HOLES[x].par > HOLES[a[m]].par ? i : m, 0); a.push(a.splice(top, 1)[0]); return a; };
    return [...nine(take(0, 9)), ...nine(take(9, 9)), ...take(18, N - 18)].map(id => ({ id, flip: rnd() < .5 }));
  };
}
