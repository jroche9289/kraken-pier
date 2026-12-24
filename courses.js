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
      sand: [[165, 455, 60, 40]], water: [[600, 497, 62, 30]] }
  ];
}
