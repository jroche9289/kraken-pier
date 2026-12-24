// The illustration at the top of the page.
{
  const smooth = (P, n = 14) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } o.push(P[P.length - 1]); return o; };
  const arm = (P, w0, w1, side = 1) => {
    const s = smooth(P), L = [], M = [], R = [], dots = [];
    s.forEach(([x, y], i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * side, ny = (b[0] - a[0]) / l * side, w = w0 + (w1 - w0) * i / (s.length - 1);
      L.push([x + nx * w, y + ny * w]); R.unshift([x - nx * w, y - ny * w]); M.unshift([x + nx * w * .25, y + ny * w * .25]); if (i % 4 === 2) dots.push(`<ellipse cx="${x + nx * w * .62}" cy="${y + ny * w * .62}" rx="${w * .27}" ry="${w * .27}"/>`); });
    const d = p => 'M' + p.map(q => q.map(n => n.toFixed(1)).join()).join('L') + 'Z', e = s[s.length - 1];
    return `<path d="${d(L.concat(R))}" fill="#a04cc2"/><circle cx="${e[0]}" cy="${e[1]}" r="${w1}" fill="#a04cc2"/><path d="${d(L.concat(M))}" fill="#7a2f9a"/><g fill="#ffb9a6">${dots.join('')}</g>`;
  };
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff1da"><circle cx="0" r="26"/><circle cx="34" cy="-14" r="34"/><circle cx="74" cy="-2" r="26"/><rect x="-26" y="0" width="126" height="26" rx="13"/></g>`;
  const piles = [730, 850, 970, 1090].map(x => `<rect x="${x}" y="560" width="24" height="160" fill="#7a4a2b"/><rect x="${x}" y="560" width="8" height="160" fill="#a5672f"/><ellipse cx="${x + 12}" cy="668" rx="30" ry="6" fill="#bdf0e6" opacity=".7"/>`).join('');
  const waves = [[560, .35], [606, .5], [652, .6]].map(([y, o], j) => `<path d="M${Array.from({ length: 21 }, (_, i) => `${i * 62 - 40 + j * 20} ${y}q15 -9 30 0`).join('M')}" fill="none" stroke="#bdf0e6" stroke-width="4" stroke-linecap="round" opacity="${o}"/>`).join('');
  document.getElementById('poster').innerHTML = `<defs>
    <linearGradient id="pk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc58f"/><stop offset="1" stop-color="#ff9c7d"/></linearGradient>
    <linearGradient id="ps" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17a0a6"/><stop offset="1" stop-color="#0c8390"/></linearGradient></defs>
    <rect width="1200" height="520" fill="url(#pk)"/><circle cx="760" cy="430" r="150" fill="#ffe08a"/><circle cx="760" cy="430" r="112" fill="#fff0b8"/>
    ${cloud(520, 120, 1)}${cloud(1040, 80, .8)}${cloud(860, 200, .55)}
    <path d="M430 512q50-60 130-52 40 4 70 52Z" fill="#c96a6a"/><path d="M513 460l7-128h34l8 128Z" fill="#fff4e2"/><path d="M516 412l3-34h38l2 34ZM514 446l1-18h45l1 18Z" fill="#e23d3d"/><path d="M537 332h17l8 128h-20Z" fill="#08303a" opacity=".12"/><rect x="521" y="308" width="32" height="24" fill="#ffe08a"/><path d="M515 309l22-22 22 22Z" fill="#e23d3d"/>
    <rect y="508" width="1200" height="192" fill="url(#ps)"/><path d="M650 520h220l-30 14h-150ZM690 544h140l-16 10h-100Z" fill="#ffe9a8" opacity=".75"/>${waves}
    ${arm([[640, 730], [650, 600], [610, 480], [640, 360], [740, 300], [800, 230], [770, 165], [715, 185], [728, 222]], 36, 9)}
    ${piles}<rect x="690" y="536" width="530" height="30" fill="#c98a52"/><rect x="690" y="554" width="530" height="12" fill="#a5672f"/><rect x="700" y="516" width="520" height="22" fill="#36b176"/><rect x="700" y="530" width="520" height="8" fill="#23855a"/><path d="M700 516h-10v24h10ZM690 536" fill="#e23d3d"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${716 + i * 58} 536v16" stroke="#7a4a2b" stroke-width="3"/>`).join('')}
    <path d="M1035 516l22-190h66l22 190Z" fill="#fffaf0"/><path d="M1096 326h27l22 190h-36Z" fill="#dcc9b4"/><path d="M1045 328q45-66 90 0Z" fill="#e23d3d"/><path d="M1074 516v-46q16-22 32 0v46Z" fill="#7a4a2b"/><rect x="1080" y="392" width="20" height="26" rx="10" fill="#0c8390"/>
    <g id="sails" style="transform-origin:1090px 330px">${[0, 90, 180, 270].map(a => `<g transform="rotate(${a + 20} 1090 330)"><path d="M1090 330V178" stroke="#7a4a2b" stroke-width="8" stroke-linecap="round"/><path d="M1094 186h34v104h-34Z" fill="${a % 180 ? '#ffcc33' : '#fff'}"/><path d="M1094 212h34M1094 238h34M1094 264h34M1111 186v104" stroke="#08303a" stroke-opacity=".3" stroke-width="3"/></g>`).join('')}</g><circle cx="1090" cy="330" r="13" fill="#e23d3d"/>
    <ellipse cx="800" cy="518" rx="17" ry="4" fill="#06262c"/><path d="M800 518V374" stroke="#fffaf0" stroke-width="6" stroke-linecap="round"/><path d="M803 374q36-4 66 20-34 14-66 24Z" fill="#e23d3d"/>
    <g><ellipse cx="962" cy="518" rx="34" ry="5" fill="#08303a" opacity=".3"/><path d="M936 512l-14 6M943 516l-10 6M988 512l14 6M981 516l10 6" stroke="#b52a2a" stroke-width="5" stroke-linecap="round"/><circle cx="926" cy="478" r="12" fill="#e23d3d"/><circle cx="998" cy="478" r="12" fill="#e23d3d"/><path d="M926 478l-7-14h14ZM998 478l-7-14h14Z" fill="#ffae86"/><path d="M936 494l-8-8M988 494l8-8" stroke="#b52a2a" stroke-width="6"/><ellipse cx="962" cy="500" rx="31" ry="18" fill="#e23d3d"/><path d="M932 504a31 18 0 0 0 60 0q-30 12-60 0Z" fill="#b52a2a"/><path d="M953 486v-12M971 486v-12" stroke="#b52a2a" stroke-width="4"/><circle cx="953" cy="472" r="7" fill="#fff"/><circle cx="971" cy="472" r="7" fill="#fff"/><circle cx="951" cy="473" r="3"/><circle cx="969" cy="473" r="3"/></g>
    <g transform="rotate(24 728 210)"><path d="M728 160v276" stroke="#08303a" stroke-width="8" stroke-linecap="round"/><path d="M728 156v58" stroke="#e23d3d" stroke-width="14" stroke-linecap="round"/><path d="M722 428h50q10 14 0 24h-50Z" fill="#dfe7e6"/><path d="M722 441h54q0 7-4 11h-50Z" fill="#9fb4b3"/></g>
    ${arm([[770, 165], [726, 176], [724, 216], [752, 214]], 15, 8)}
    <circle cx="716" cy="506" r="14" fill="#fff"/><path d="M704 513a14 14 0 0 0 25-3q-12 7-25 3Z" fill="#c9d6d2"/>
    ${arm([[1180, 740], [1160, 640], [1180, 590], [1150, 545], [1120, 556]], 30, 9, -1)}
    ${arm([[560, 730], [545, 650], [500, 610], [470, 640], [492, 662]], 24, 7)}`;
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) document.getElementById('sails').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 14000, iterations: Infinity });
}
