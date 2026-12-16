// The second skills' icons (Dec 16), one per hero, in the Ink Stamp family (inkicons.js, whose drawing helpers are copied here so the two
// files stay apart). Made and rated in the second-skills preview; gear.js puts them in as gear-40 to gear-60 (sim.js `secondOf`).
// Their clip ids start s2, so they never meet inkicons.js's.
const K = '#060708';
const RIM = '#3b352c';
const TONE = {
  slime: ['#ff9ec4', '#b8487a'], ash: ['#c8a272', '#7c5a34'], bear: ['#8a5a32', '#4a2c14'], iron: ['#8c949e', '#3e444c'], cloud: ['#8a929e', '#3c424c'], night: ['#2c3040', '#0e1018'], ribbon: ['#e0403a', '#8a160e'],
  walnut: ['#a2683a', '#5e3519'], gunmetal: ['#7d899c', '#434b5a'], cloth: ['#cdb98a', '#8a764c'], gold: ['#ecbd52', '#a2701c'],
  olive: ['#66784f', '#323f29'], steel: ['#c6ced6', '#78828c'], tooth: ['#f4f6f6', '#aeb6ba'], rust: ['#c87e42', '#7a3e1e'],
  net: ['#f3e1b0', '#b59c6a'], stone: ['#a39886', '#5f574b'], stoneSide: ['#7a7062', '#463f35'], moss: ['#86b552', '#3f6a2a'],
  brass: ['#dcb460', '#8a6424'], drum: ['#4a423c', '#221d1a'], cork: ['#d8b47c', '#97703f'], slate: ['#6c7688', '#2c3340'],
  smoke: ['#c4beb2', '#7d786e'], flame: ['#fff4d6', '#ffb060'], fuse: ['#6a4a2a', '#3a2614'], rod: ['#a8844c', '#6a4c26'],
  runeStone: ['#4d545c', '#2b3036'], logwood: ['#a8703a', '#5a3818'], logend: ['#e0b478', '#a07040'], crimson: ['#e0404a', '#7a1424'],
  royal: ['#5266d0', '#1e2870'], spark: ['#c8f4ff', '#5cc4e8'], glass: ['#dfeaea', '#8fa4a6'], giftFront: ['#e04a3a', '#8a1a10'],
  giftSide: ['#b02a1a', '#5a0e06'], giftTop: ['#ff7a5e', '#c8402c'], ink: ['#3a4c9a', '#121a4c'], pot: ['#46536e', '#151b28'],
  bronze: ['#d6a85a', '#7a5424'], ivory: ['#f6eedd', '#b8a888'], echo: ['#3a342c', '#26211c'], collar: ['#ee5040', '#8a1a0e'],
  frost: ['#eef8ff', '#9fc4da'], horn: ['#f6eedd', '#b5a283'], tether: ['#4e6ed4', '#1c2c78'], silk: ['#f0f2f8', '#9aa0ae'],
  pearl: ['#f6d4b6', '#b87e58'], water: ['#6fd0ec', '#2276a0'], maroon: ['#7a1a2a', '#3a0812'], red: ['#e04a4a', '#8a1a1a'],
  vi: ['#8a5ad8', '#2a1248'], viCore: ['#f3e6ff', '#c79cff'], paper: ['#3a333a', '#141016'], under: ['#3a1a1e', '#1e0c0e'],
  shroud: ['#dcd8cf', '#8a857a'], slateDark: ['#4a5262', '#1c2230'], bone: ['#efe6d2', '#a89c80'], wax: ['#f2ead8', '#b8aa8a'], leather: ['#c4402c', '#6a160c'], hole: ['#1a1612', '#0e0c0a'], grip: ['#a83a4a', '#5a1020'], viArc: ['#b48af0', '#6a3ab0'],
};
const f = (n) => +n.toFixed(1);
const ell = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const ellR = (cx, cy, rx, ry, deg) => { const a = (deg * Math.PI) / 180, dx = rx * Math.cos(a), dy = rx * Math.sin(a);
  return `M${f(cx - dx)} ${f(cy - dy)}A${rx} ${ry} ${deg} 1 0 ${f(cx + dx)} ${f(cy + dy)}A${rx} ${ry} ${deg} 1 0 ${f(cx - dx)} ${f(cy - dy)}Z`; };
const ink = (d, w = 4.5, c = K) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const hi = (d, w = 3, op = 0.55) => `<path d="${d}" fill="none" stroke="#fff8e6" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round"/>`;
const star = (cx, cy, n, r1, r2, rot = 0) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + (Math.PI * i) / n - Math.PI / 2, r = i % 2 ? r2 : r1; p.push(`${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a))}`); } return `M${p.join(' L')}Z`; };
const cog = (cx, cy, ro, ri, n) => { const p = [], w = Math.PI / n; for (let i = 0; i < n; i++) { const a = (2 * Math.PI * i) / n; for (const [b, r] of [[a - w * 0.55, ri], [a - w * 0.32, ro], [a + w * 0.32, ro], [a + w * 0.55, ri]]) p.push(`${f(cx + r * Math.cos(b))} ${f(cy + r * Math.sin(b))}`); } return `M${p.join(' L')}Z`; };
let uid = 0;
const ball = (x, y, r, tone) => `<path d="${ell(x, y, r, r)}" fill="${TONE[tone][1]}" stroke="${K}" stroke-width="4.5"/><path d="${ell(x - r * 0.25, y - r * 0.25, r * 0.6, r * 0.6)}" fill="${TONE[tone][0]}"/>`;

// items: {d, tone, rule, silW, clip, edge} filled parts, {line, tone, w, ow} stroked parts. inner: details drawn last.
// The silhouette goes down twice: a warm dark rim (so the ink edge shows on near-black) and the ink over it.
function stamp(items, inner = '', { tf = '', sh = [-7, -7] } = {}) {
  const silOf = (it, c, extra) => it.line
    ? `<path d="${it.line}" fill="none" stroke="${c}" stroke-width="${it.w + (it.ow ?? 14) + extra}" stroke-linecap="round" stroke-linejoin="round"/>`
    : it.silW === 0 ? '' : `<path d="${it.d}" fill="${c}" fill-rule="${it.rule || 'nonzero'}" stroke="${c}" stroke-width="${(it.silW ?? 16) + extra}" stroke-linejoin="round"/>`;
  const sil = items.map((it) => silOf(it, RIM, 3)).join('') + items.map((it) => silOf(it, K, 0)).join('');
  const body = items.map((it) => {
    const [l, s] = TONE[it.tone];
    if (it.line) return `<path d="${it.line}" fill="none" stroke="${l}" stroke-width="${it.w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const id = 's2c' + uid++, r = it.rule || 'nonzero';
    let out = `<clipPath id="${id}"><path d="${it.d}" clip-rule="${r}"/></clipPath><path d="${it.d}" fill="${s}" fill-rule="${r}"/>` +
      `<g clip-path="url(#${id})"><path d="${it.d}" fill="${l}" fill-rule="${r}" transform="translate(${sh[0]} ${sh[1]})"/></g>` +
      `<path d="${it.d}" fill="none" stroke="${K}" stroke-width="${it.edge ?? 5}" stroke-linejoin="round"/>`;
    if (it.clip) { const c2 = 's2k' + uid++; out = `<clipPath id="${c2}"><path d="${it.clip}"/></clipPath><g clip-path="url(#${c2})">${out}</g>`; }
    return out + (it.after || '');
  }).join('');
  return `<g transform="${tf}">${sil}${body}${inner}</g>`;
}
// The shadow offset inside a group rotated by deg (and scaled by s), so the light stays top left on screen.
const R2 = (deg, s = 1) => { const a = (deg * Math.PI) / 180, v = [-7 / s, -7 / s]; return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)]; };
const clipped = (shape, inner) => { const id = 's2q' + uid++; return `<clipPath id="${id}"><path d="${shape}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };

const ART = {};
const I = [];
const dot = (x, y, r, c) => `<path d="${ell(x, y, r, r)}" fill="${c}"/>`;

// 0 Sniper, Ricochet Round: a heavy brass round turned back off a broken stone face, its path bent at the strike.
I[0] = stamp([
  { d: 'M92 12 L118 8 L122 40 L114 62 L124 94 L116 120 L90 116 Z', tone: 'stone' },
  { d: 'M8 86 L40 68 L50 80 L18 98 Q6 98 8 86 Z', tone: 'brass' },
  { d: 'M40 68 L54 60 Q62 62 60 70 L50 80 Z', tone: 'gunmetal' },
], ink('M90 50 L100 64 L94 78 M104 30 L112 44', 3) + ink('M60 66 L90 56 L54 40 L24 34', 5, '#f3e1b0') + ink('M60 66 L90 56 L54 40 L24 34', 2.2, '#fff8e6') +
  ink(star(90, 56, 5, 13, 5, 0.3), 3) + `<path d="${star(90, 56, 5, 11, 4, 0.3)}" fill="#ffd27a"/>` + ink('M16 84 L22 81', 2.5, '#fff8e6'));

// 1 Ken, Big Throw: the big net spun flat overhead, gold weights flying out, the wind torn round it.
I[1] = (() => {
  const r = 44, NETC = ell(0, 0, r, r), grid = [];
  for (let k = -50; k <= 50; k += 18) grid.push(`M${k} -50 L${k} 50`, `M-50 ${k} L50 ${k}`);
  const gr = grid.join('');
  const w = Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4 + 0.2; return [f(Math.cos(a) * (r + 2)), f(Math.sin(a) * (r + 2))]; });
  return stamp([{ d: NETC, tone: 'hole', silW: 12, edge: 0 }],
    clipped(NETC, ink(gr, 9) + ink(gr, 4, TONE.net[0])) + ink(NETC, 12) + ink(NETC, 6, TONE.net[0]) + w.map(([x, y]) => ball(x, y, 7, 'gold')).join('') +
    ink('M-58 -18 A60 60 0 0 1 -20 -58', 4, '#f3e1b0') + ink('M58 18 A60 60 0 0 1 20 58', 4, '#f3e1b0'),
    { tf: 'translate(64 64) scale(1 0.62)' });
})();

// 2 Kalpe, Caltrops: three iron caltrops scattered on the floor, one point up on each.
const caltrop = (x, y, s, rot) => stamp([
  { d: `M${-7 * s} ${3 * s} L0 ${-24 * s} L${7 * s} ${3 * s} Z`, tone: 'steel' },
  { d: `M${-3 * s} ${-5 * s} L${-22 * s} ${14 * s} L${4 * s} ${6 * s} Z`, tone: 'gunmetal' },
  { d: `M${-4 * s} ${6 * s} L${21 * s} ${14 * s} L${3 * s} ${-5 * s} Z`, tone: 'steel' },
  { d: ell(0, 1 * s, 5 * s, 5 * s), tone: 'steel' },
], '', { tf: `translate(${x} ${y}) rotate(${rot})`, sh: R2(rot) });
I[2] = `<path d="M8 108 Q64 100 120 108" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>` + caltrop(30, 92, 1.15, -10) + caltrop(98, 94, 1.05, 12) + caltrop(64, 58, 1.3, 0);

// 3 Sprinter, Slide Tackle: his boot low along the floor, dust thrown up behind it, speed lines.
I[3] = stamp([
  { d: 'M10 62 Q30 52 40 70 Q46 76 38 82 L18 86 Q4 84 10 62 Z', tone: 'smoke', silW: 10 },
  { d: 'M34 50 L68 50 L70 70 L100 74 Q118 78 118 92 L118 98 L44 98 Q34 98 34 88 Z', tone: 'leather' },
  { d: 'M44 98 L118 98 L118 106 L44 106 Q38 106 40 100 Z', tone: 'drum' },
  { d: 'M34 42 L70 42 L70 56 L34 56 Z', tone: 'royal' },
], ink('M76 78 L82 70 M88 80 L94 72', 3) + ink('M8 100 H30 M14 112 H40', 4, '#f3e1b0') + hi('M40 60 L40 84', 3, 0.5));

// 4 Shifter, Prop Disguise: a plain wooden crate, two pale eyes peeking out of the gap between its boards.
I[4] = stamp([
  { d: 'M18 30 Q64 24 110 30 L112 112 Q64 116 16 112 Z', tone: 'walnut' },
  { d: 'M16 28 L28 26 L30 114 L16 114 Z', tone: 'logwood', silW: 8 },
  { d: 'M100 26 L112 28 L112 114 L98 114 Z', tone: 'logwood', silW: 8 },
], ink('M30 56 Q64 52 98 56 M30 86 Q64 82 98 86', 5) + ink('M32 108 Q60 80 96 34', 7) + ink('M32 108 Q60 80 96 34', 3.5, TONE.logwood[0]) +
  `<path d="M32 50 Q64 46 96 50 L96 60 Q64 56 32 60 Z" fill="#140e09"/>` +
  `<path d="${ellR(52, 55, 6, 3.4, -4)}" fill="#f6f0e0"/>` + `<path d="${ellR(74, 54, 6, 3.4, -4)}" fill="#f6f0e0"/>` + dot(53, 55, 1.8, K) + dot(75, 54, 1.8, K) +
  ink('M40 74 Q56 70 70 74 M44 98 Q60 96 74 100', 1.8, '#6a3e1c') + hi('M34 36 Q60 32 94 34', 2.5, 0.5));

// 5 Santa, Ribbon Wrap: the spool of red ribbon thrown, the ribbon running off it into a tied bow.
I[5] = stamp([
  { line: 'M44 76 C70 92 84 60 98 44', tone: 'ribbon', w: 9, ow: 10 },
  { d: 'M14 58 L44 58 L44 96 L14 96 Z', tone: 'ribbon' },
  { d: ellR(14, 77, 6, 24, 0), tone: 'walnut' },
  { d: ellR(44, 77, 6, 24, 0), tone: 'walnut' },
  { d: 'M98 40 C82 14 66 28 90 44 Z', tone: 'ribbon' },
  { d: 'M98 40 C118 14 128 34 106 46 Z', tone: 'ribbon' },
  { d: 'M96 44 L86 70 L94 68 L100 46 Z', tone: 'ribbon' },
  { d: 'M102 44 L118 66 L110 66 L98 46 Z', tone: 'ribbon' },
  { d: ell(99, 43, 7, 7), tone: 'gold', silW: 8 },
], ink('M18 70 H40 M18 84 H40', 2.5, '#e8c35a') + hi('M84 22 Q90 28 92 36', 3, 0.5));

// 6 Dusk, Ink Slip: her ink pooled flat on the floor, sliding, her two pale eyes riding its front.
I[6] = stamp([
  { d: 'M6 96 Q10 84 30 84 Q52 78 74 74 Q100 64 116 80 Q124 92 112 100 Q60 110 6 96 Z', tone: 'paper' },
  { d: ell(26, 112, 6, 3), tone: 'paper', silW: 8 },
], dot(90, 80, 5.5, '#eef2f6') + dot(106, 80, 5.5, '#eef2f6') + ink('M40 86 Q60 80 76 80', 3, '#8a7f90') + hi('M70 72 Q84 66 96 68', 3, 0.5) + ink('M4 70 H26 M10 58 H34', 4, '#f3e1b0'));

// 7 Aquilles, Spear Throw: his ash spear in flight, bronze leaf head forward, the air streaming off it.
I[7] = stamp([
  { line: 'M12 112 L86 38', tone: 'ash', w: 9, ow: 10 },
  { d: 'M84 40 Q92 20 120 8 Q108 36 88 44 Z', tone: 'bronze' },
  { d: 'M6 118 L10 104 L20 114 Z', tone: 'bronze' },
], ink('M86 40 L118 10', 2.5, '#7a5424') + ink('M26 80 L44 62 M40 94 L58 76', 4, '#f3e1b0') + hi('M24 96 L76 44', 2.5, 0.5));

// 8 Euan, Switcheroo: his card spinning, two arrows chasing round it.
I[8] = stamp([
  { d: 'M44 22 L86 30 L76 106 L34 98 Z', tone: 'ivory' },
  { d: 'M60 46 L72 64 L58 82 L46 64 Z', tone: 'red', silW: 0, edge: 3.5 },
], ink('M18 54 A48 48 0 0 1 96 16', 5) + ink('M18 54 A48 48 0 0 1 96 16', 2.5, '#ecbd52') + ink('M86 12 L98 16 L94 28', 4) +
  ink('M110 74 A48 48 0 0 1 32 112', 5) + ink('M110 74 A48 48 0 0 1 32 112', 2.5, '#ecbd52') + ink('M42 116 L30 112 L34 100', 4), { tf: '' });

// 9 Emman, The Bear: the iron cage dropped and sprung open, the bear's head roaring out of it.
I[9] = stamp([
  { d: 'M14 28 L74 28 L74 118 L14 118 Z', tone: 'hole' },
  { d: 'M40 58 Q48 34 76 38 Q104 34 112 58 Q124 70 114 88 Q104 108 76 108 Q48 108 40 88 Q30 70 40 58 Z', tone: 'bear' },
  { d: ell(48, 40, 9, 9), tone: 'bear', silW: 10 },
  { d: ell(104, 40, 9, 9), tone: 'bear', silW: 10 },
  { d: 'M60 78 Q76 70 92 78 Q96 96 76 100 Q56 96 60 78 Z', tone: 'cloth' },
  { d: 'M66 86 L86 86 L82 96 L70 96 Z', tone: 'maroon', silW: 0, edge: 3 },
], ink('M14 28 L74 28 M14 118 L74 118 M24 28 V118 M38 28 V118 M52 28 V60', 5) + ink('M24 28 V118 M38 28 V118', 2.2, TONE.iron[0]) +
  dot(62, 62, 4, K) + dot(90, 62, 4, K) + dot(76, 74, 5, K) + ink('M68 86 L70 90 M84 86 L82 90', 2.5, '#fff'));

// 10 Rods, Slippery Catch: a fresh fish thrown, curved mid-flip, water flying off it.
I[10] = stamp([
  { d: 'M104 30 Q120 22 122 10 Q112 18 100 18 Q108 10 104 0 Q96 16 92 30 Z', tone: 'olive' },
  { d: 'M96 30 Q100 60 72 86 Q50 106 22 104 Q12 98 18 88 Q30 70 52 56 Q76 38 96 30 Z', tone: 'steel' },
], `<path d="M96 30 Q86 44 64 58 Q42 72 26 88 Q40 70 58 52 Q80 34 96 30 Z" fill="${TONE.olive[1]}" opacity=".8"/>` +
  dot(30, 92, 4.5, '#f2ecd8') + dot(31, 92, 2.2, K) + ink('M40 82 Q46 92 44 100', 3) + hi('M40 92 Q64 80 84 54', 3, 0.7) +
  ink('M62 112 Q74 116 86 110 M96 98 Q104 102 112 96', 3, TONE.water[0]) + dot(108, 76, 3.5, TONE.water[0]) + dot(118, 64, 2.5, TONE.water[0]) + dot(14, 116, 3, TONE.water[0]));

// 11 William, Turret: the little turret unfolded on its three legs, barrel out, a light on top.
I[11] = stamp([
  { line: 'M64 76 L34 116 M64 76 L94 116 M64 76 L64 116', tone: 'gunmetal', w: 6, ow: 10 },
  { d: 'M70 50 L118 50 L118 62 L70 62 Z', tone: 'gunmetal' },
  { d: 'M36 40 Q36 28 50 28 L80 28 Q92 28 92 40 L92 70 Q92 80 82 80 L46 80 Q36 80 36 70 Z', tone: 'olive' },
  { d: ell(64, 22, 7, 7), tone: 'red', silW: 8 },
], ink('M46 44 H82 M46 56 H82', 3) + dot(60, 64, 3, '#ecbd52') + hi('M42 36 L42 66', 3, 0.5) + ink('M118 48 L118 64', 4));

// 12 Bourbon, Stone Spike: three broken stone spikes bursting up out of the floor, chips flying.
const spikeI = (x, y, h, w, lean) => [
  { d: `M${x - w} ${y} L${x - w * 0.5 + lean * 0.4} ${y - h * 0.55} L${x + lean} ${y - h} L${x + lean * 0.3} ${y} Z`, tone: 'stone' },
  { d: `M${x + lean * 0.3} ${y} L${x + lean} ${y - h} L${x + w * 0.5 + lean * 0.5} ${y - h * 0.5} L${x + w * 0.9} ${y} Z`, tone: 'stoneSide' },
];
I[12] = stamp([...spikeI(30, 112, 50, 18, -4), ...spikeI(92, 112, 56, 20, 6), ...spikeI(62, 112, 92, 22, 2),
  { d: 'M10 26 L20 20 L24 30 L14 34 Z', tone: 'stone', silW: 8 }, { d: 'M104 30 L114 26 L116 36 L106 38 Z', tone: 'stone', silW: 8 }],
  `<path d="${ellR(72, 96, 6, 3.5, -40)}" fill="${TONE.moss[0]}"/>` + ink('M4 114 H124', 5) + ink('M54 70 L60 62 L56 54', 2.5));

// 13 Rime, Black Ice: a slab of clear ice over the floor, cracked, a skid line across it.
I[13] = stamp([
  { d: 'M8 66 L40 56 L120 60 L116 92 L84 100 L10 96 Z', tone: 'frost' },
  { d: 'M10 96 L84 100 L116 92 L118 108 L84 116 L12 112 Z', tone: 'water' },
], ink('M30 66 L46 78 L40 92 M46 78 L66 74 M84 64 L92 80 L104 84', 2.5, '#5c90b0') + ink('M18 78 Q60 70 110 74', 4, '#fff') + hi('M20 62 L60 58', 3, 0.9) +
  `<path d="${star(98, 40, 4, 12, 3)}" fill="#fff" stroke="${K}" stroke-width="3"/>`);

// 14 Tether, Safety Line: a steel piton driven into the stone, her blue line through its ring and pulled taut.
I[14] = stamp([
  { line: 'M44 40 C80 44 96 80 118 66', tone: 'tether', w: 7, ow: 10 },
  { d: 'M10 92 L118 88 L120 122 L8 122 Z', tone: 'stone' },
  { d: 'M40 44 L48 44 L46 100 L42 100 Z', tone: 'steel' },
], ink(ell(44, 34, 10, 10), 9) + ink(ell(44, 34, 10, 10), 4, TONE.steel[0]) + ink('M30 100 L34 94 M54 98 L58 92', 3) + hi('M42 50 L42 86', 2, 0.6));

// 15 Shade, Darkness: a black night with only his two pale eyes in it.
I[15] = stamp([{ d: ell(64, 64, 54, 54), tone: 'night' }],
  `<path d="${ell(64, 64, 30, 30)}" fill="#1a1e2c"/>` + `<path d="${ellR(48, 64, 11, 6, 8)}" fill="#eef4ff"/>` + `<path d="${ellR(80, 64, 11, 6, -8)}" fill="#eef4ff"/>` +
  dot(50, 64, 3, '#7ab0e0') + dot(78, 64, 3, '#7ab0e0') + hi('M24 40 Q30 28 42 22', 3, 0.3));

// 16 Seedea, Siren Song: her pearl conch, the song rolling out of it in rings.
I[16] = stamp([
  { d: 'M50 112 L22 100 Q6 70 18 46 Q30 22 54 18 Q80 16 92 40 Q102 64 86 98 Z', tone: 'pearl' },
  { d: 'M40 108 L60 108 L64 120 L36 120 Z', tone: 'pearl' },
], ink('M50 110 L26 52 M50 110 L40 30 M50 110 L58 24 M50 110 L76 32 M50 110 L88 58', 3, '#b87e58') + ink('M98 44 Q108 62 98 82', 5) + ink('M98 44 Q108 62 98 82', 2.5, '#6fd0ec') +
  ink('M110 30 Q126 62 110 96', 5) + ink('M110 30 Q126 62 110 96', 2.5, '#6fd0ec') + hi('M24 60 Q28 40 44 28', 3, 0.7), { tf: 'rotate(-10 64 64)', sh: R2(10) });

// 17 Cassio, Engine Roar: the bike's chrome pipe blasting out a cloud of exhaust and noise.
I[17] = stamp([
  { d: 'M6 74 L54 66 L58 80 L10 90 Z', tone: 'steel' },
  { d: 'M52 62 L64 60 L68 84 L56 86 Z', tone: 'steel' },
  { d: 'M70 58 Q76 40 92 46 Q104 32 116 46 Q126 56 118 68 Q124 84 108 88 Q100 100 86 92 Q70 96 70 80 Q60 70 70 58 Z', tone: 'smoke' },
], ink('M16 76 L48 70', 2.5, '#fff') + ink('M84 70 L96 70 M90 62 L100 56 M90 78 L100 84', 3) + ink('M90 22 L96 10 M110 24 L120 14 M120 98 L126 110', 4));

// 18 Dextar, Parry: the rapier swept across, a bullet knocked back off it in a spark.
I[18] = stamp([
  { line: 'M22 110 L108 22', tone: 'steel', w: 6, ow: 9 },
  { d: 'M16 98 Q24 88 34 98 Q30 110 20 112 Z', tone: 'gold' },
  { d: 'M44 34 L58 28 L62 38 L48 44 Z', tone: 'brass' },
], ink(star(68, 62, 6, 16, 5, 0.2), 3) + `<path d="${star(68, 62, 6, 14, 4, 0.2)}" fill="#ffe9a8"/>` + ink('M44 38 L18 46 M48 44 L24 58', 3.5, '#f3e1b0') + ink('M10 116 L24 104', 6) + hi('M40 92 L96 36', 2, 0.7));

// 19 Vi, Mind Flip: her violet swirl, two arrows turned against each other in it.
I[19] = stamp([{ d: ell(64, 64, 46, 46), tone: 'vi' }],
  ink('M64 30 A34 34 0 1 1 30 64', 6, TONE.viCore[1]) + ink('M64 46 A18 18 0 1 0 82 64', 5, TONE.viCore[0]) +
  ink('M36 86 L18 86 M24 78 L16 86 L24 94', 5, '#fff8e6') + ink('M92 42 L110 42 M104 34 L112 42 L104 50', 5, '#fff8e6'));

// 20 Mae, Parasol Throw: her folded umbrella spinning end over end, the loop of its flight curling back.
I[20] = stamp([
  { line: 'M100 104 Q126 64 96 34 Q70 10 40 30', tone: 'silk', w: 3, ow: 7 },
  { d: 'M24 96 L30 90 L88 32 Q98 24 104 26 Q106 32 98 42 L40 100 L34 106 Z', tone: 'paper' },
  { d: 'M16 104 L28 92 L38 102 L26 114 Z', tone: 'gold', silW: 8 },
], ink('M44 70 L60 86', 7, TONE.crimson[0]) + ink('M44 70 L60 86', 2.2, '#efe4d2') + ink('M36 92 L92 36', 2, '#5a5058') + ink('M34 38 L40 30 L48 34', 4) + hi('M40 86 L86 40', 2, 0.35) +
  ink('M10 52 Q4 64 10 76 M118 22 Q124 14 120 6', 3, '#f0f2f8'));


// Kind 40 + hero.
export const SECOND_ICONS = Object.fromEntries(I.map((s, h) => [40 + h, s]));
