// Putters you can buy, and how many coins a hole pays.
{
  globalThis.PUTTERS = [
    { id: 'red', name: 'Lifeguard red', c: '#e23d3d', cost: 0 },
    { id: 'teal', name: 'Sea teal', c: '#13a7ad', cost: 40 },
    { id: 'coral', name: 'Coral', c: '#ff8a6b', cost: 60 },
    { id: 'lime', name: 'Kelp green', c: '#7cc243', cost: 80 },
    { id: 'pink', name: 'Candyfloss', c: '#ff7ec1', cost: 110 },
    { id: 'purple', name: 'Kraken purple', c: '#9a48bd', cost: 150 },
    { id: 'night', name: 'Midnight', c: '#23305c', cost: 180 },
    { id: 'silver', name: 'Polished steel', c: '#c3ced2', cost: 240, metal: true },
    { id: 'jelly', name: 'Glowing jellyfish', c: '#4df0d0', cost: 320, glow: true },
    { id: 'gold', name: 'Solid gold', c: '#f2b52b', cost: 450, metal: true },
    { id: 'rainbow', name: 'Rainbow', c: '#ff5a8a', cost: 700, rainbow: true }
  ];
  // Fewer strokes, more coins. `best` is the earlier best on this hole, if any.
  globalThis.coinsFor = (k, par, best) => (k === 1 ? 60 : k <= par - 2 ? 40 : k === par - 1 ? 25 : k === par ? 15 : k === par + 1 ? 8 : k === par + 2 ? 4 : 2) + (best && k < best ? 10 : 0);
  globalThis.putterArt = p => { const f = p.rainbow || p.metal ? `url(#g-${p.id})` : p.c, st = p.rainbow ? ['#ff4d5e', '#ffb02e', '#45c46b', '#2aa7e0', '#a04cc2'] : [p.c, '#ffffff', p.c, p.c];
    return `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="g-${p.id}">${st.map((c, i) => `<stop offset="${i / (st.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>${p.glow ? `<circle cx="42" cy="92" r="34" fill="${p.c}" opacity=".35"/>` : ''}<path d="M96 8 60 86" stroke="#8fa3a6" stroke-width="5" stroke-linecap="round"/><path d="M98 4 84 34" stroke="${p.rainbow ? '#ff4d5e' : p.c}" stroke-width="11" stroke-linecap="round"/><path d="M18 84h44q8 0 8 8v6q0 8-8 8H26q-14 0-14-14 0-8 6-8Z" fill="${f}"/><path d="M14 98q4 8 12 8h36q8 0 8-8Z" fill="#08303a" opacity=".22"/><path d="M40 84h5v9h-5Z" fill="#fff"/></svg>`; };
}
