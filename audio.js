// Small synthesised sounds, so there are no audio files to load.
{
  let ac, on = true, last = 0;
  const wake = () => { try { ac ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume().catch(() => {}); } catch { } };
  const tone = (f, f2, d, v = .15, type = 'sine', at = 0) => {
    if (!on || !ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
  };
  const noise = (d, v, hz) => {
    if (!on || !ac) return; const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 2;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = hz; g.gain.value = v; s.connect(f).connect(g).connect(ac.destination); s.start();
  };
  globalThis.Sound = {
    wake, set: v => on = v,
    putt: p => { tone(900, 300, .07, .1 + p * .2, 'triangle'); noise(.04, .2, 3000); },
    wall: v => { const n = performance.now(); if (v < 25 || n - last < 45) return; last = n; tone(320, 150, .08, Math.min(.2, v / 3500), 'triangle'); },
    bumper: () => tone(240, 720, .16, .18, 'square'), splash: () => { noise(.7, .5, 1100); tone(420, 90, .4, .1); },
    coin: n => { for (let i = 0; i < n; i++) { tone(1180, 1180, .06, .07, 'square', i * .09); tone(1760, 1760, .14, .06, 'square', i * .09 + .05); } },
    pipe: () => tone(180, 900, .4, .12, 'sawtooth'), sink: () => { tone(500, 260, .09, .2, 'triangle'); tone(420, 200, .09, .18, 'triangle', .1);[523, 659, 784, 1047].forEach((f, i) => tone(f, f, .22, .12, 'triangle', .25 + i * .1)); }
  };
}
