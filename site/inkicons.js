// The icons (Dec 10, 2026), "Ink Stamp": every gear piece, rune, the lock and the chain, drawn as one family. Adrian's picks: the Ink Stamp
// style (a thick clean ink edge, flat lit and shadow sides lit from the top left, no gradients, glints or glow), each gear piece the
// beaten boss's own object shown alone ("taken trophies"), runes apart in one dark stone with their mark cut in gold; each item in its
// in-game shape and colours; Emman's Iron Jaw kept as drawn, the black shapes behind it removed; Ken's, Harry's and Shade's redone.
// Mine, unseen: every shape and colour, the warm rim outside the ink, Shade's bomb wrapped in a shroud cloth, Calli's cream pot, the
// net as a square mesh, Heavy Round's and Final Stand's new marks (runes.js GLYPHS matches them). Mock and /rate rounds: scratchpad
// icons/all.mjs. gear.js and runes.js read these; nothing here touches a canvas.
const K = '#060708';
const RIM = '#3b352c';
const TONE = {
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
    const id = 'ikc' + uid++, r = it.rule || 'nonzero';
    let out = `<clipPath id="${id}"><path d="${it.d}" clip-rule="${r}"/></clipPath><path d="${it.d}" fill="${s}" fill-rule="${r}"/>` +
      `<g clip-path="url(#${id})"><path d="${it.d}" fill="${l}" fill-rule="${r}" transform="translate(${sh[0]} ${sh[1]})"/></g>` +
      `<path d="${it.d}" fill="none" stroke="${K}" stroke-width="${it.edge ?? 5}" stroke-linejoin="round"/>`;
    if (it.clip) { const c2 = 'ikk' + uid++; out = `<clipPath id="${c2}"><path d="${it.clip}"/></clipPath><g clip-path="url(#${c2})">${out}</g>`; }
    return out + (it.after || '');
  }).join('');
  return `<g transform="${tf}">${sil}${body}${inner}</g>`;
}
// The shadow offset inside a group rotated by deg (and scaled by s), so the light stays top left on screen.
const R2 = (deg, s = 1) => { const a = (deg * Math.PI) / 180, v = [-7 / s, -7 / s]; return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)]; };
const clipped = (shape, inner) => { const id = 'ikq' + uid++; return `<clipPath id="${id}"><path d="${shape}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };

const ART = {};

// 0 Parker's Long Rifle (sniper.js rifleArt): walnut stock and grip, gunmetal action and barrel, the tan cloth wrap, gold scope.
ART.rifle = stamp([
  { d: 'M4 58 L42 54 L46 57 L46 76 L32 78 L14 90 Q4 92 4 82 Z', tone: 'walnut' },
  { d: 'M55 72 L69 72 L65 88 L53 88 Z', tone: 'walnut' },
  { d: 'M78 58 L118 58 L118 68 L78 68 Z', tone: 'gunmetal' },
  { d: 'M86 56 L104 56 L104 70 L86 70 Z', tone: 'cloth' },
  { d: 'M116 55 L126 55 L126 71 L116 71 Z', tone: 'gunmetal' },
  { d: 'M44 55 L82 55 L82 74 L44 74 Z', tone: 'gunmetal' },
  { d: 'M56 46 L62 46 L62 57 L56 57 Z', tone: 'gunmetal' },
  { d: 'M71 46 L77 46 L77 57 L71 57 Z', tone: 'gunmetal' },
  { d: 'M38 36 L48 36 L48 52 L38 52 Z', tone: 'gold' },
  { d: 'M48 38 L82 38 L82 50 L48 50 Z', tone: 'gold' },
  { d: 'M82 32 L94 32 L94 56 L82 56 Z', tone: 'gold' },
], ink('M92 57 L98 69 M98 57 L104 69', 3) + ink('M14 70 L24 66 M16 76 L26 72', 3) + hi('M52 41 H78', 3, 0.6),
{ tf: 'translate(64 64) scale(1.12) translate(-64 -64) translate(-3 -5) rotate(-35 64 64)', sh: R2(35, 1.12) });

// 1 The Hunter's Snare (fx.js netShape): Ken's net as it flies, eight spokes and two rings of cream cord, four gold weights, the rope back.
ART.snare = (() => {
  const r = 46, NETC = ell(0, 0, r, r), grid = [];
  for (let k = -50; k <= 50; k += 20) grid.push(`M${k} -50 L${k} 50`, `M-50 ${k} L50 ${k}`);
  const g = grid.join('');
  const wts = Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3 + 0.26; return [f(Math.cos(a) * r), f(Math.sin(a) * r)]; });
  const rf = [f(Math.cos(Math.PI * 0.8) * r), f(Math.sin(Math.PI * 0.8) * r)];
  return stamp([
    { line: `M${rf[0]} ${rf[1]} Q-56 40 -62 64`, tone: 'net', w: 5, ow: 8 },
    { d: NETC, tone: 'hole', silW: 12, edge: 0 },
  ], clipped(NETC, ink(g, 10) + ink(g, 4.5, TONE.net[0])) + ink(NETC, 13) + ink(NETC, 6.5, TONE.net[0]) + wts.map(([x, y]) => ball(x, y, 9, 'gold')).join(''),
  { tf: 'translate(66 58) rotate(-16) scale(1 0.8)', sh: R2(16) });
})();

// 2 The Swap Log: Kalpe's log, wearing his crimson headband, a shuriken bitten into it.
ART.log = stamp([
  { d: 'M40 30 L88 30 L88 108 Q64 120 40 108 Z', tone: 'logwood' },
  { d: 'M40 30 L14 22 L20 34 L10 44 L40 42 Z', tone: 'crimson' },
  { d: 'M38 34 L90 34 L90 48 L38 48 Z', tone: 'crimson' },
  { d: ell(64, 30, 24, 9), tone: 'logend' },
  { d: star(86, 90, 4, 22, 6, Math.PI / 8), tone: 'gunmetal' },
], ink(ell(64, 30, 15, 5.5), 2.5, '#8a5a2b') + ink(ell(64, 30, 6, 2.2), 2.5, '#8a5a2b') + ink('M50 56 V84 M76 58 V76 M56 92 V106', 3.5) +
  `<path d="${ell(86, 90, 4, 4)}" fill="${K}"/>`);

// 3 The Overdrive Coil: the Sprinter's arc gun, royal blue, four gold coils, a live spark at the muzzle.
ART.coil = stamp([
  { d: 'M28 62 L50 62 L44 100 L24 100 Z', tone: 'royal' },
  { d: 'M20 42 L88 42 Q94 42 94 48 L94 60 Q94 66 88 66 L20 66 Q14 66 14 60 L14 48 Q14 42 20 42 Z', tone: 'royal' },
  ...[38, 50, 62, 74].map((x) => ({ d: `M${x} 34 L${x + 8} 34 L${x + 8} 74 L${x} 74 Z`, tone: 'gold', silW: 12 })),
  { d: 'M92 45 L108 38 L108 70 L92 63 Z', tone: 'gold' },
  { line: 'M110 54 L118 40 L120 56 L127 46', tone: 'spark', w: 5, ow: 9 },
], ink('M50 66 Q54 82 64 80 L64 66', 4) + hi('M20 47 H34', 3, 0.5));

// 4 The Shrinking Draught: the Shifter's round flask of gold, cork, gold neck band, squeezed by two gold chevrons.
const FLASK = ell(64, 84, 32, 32);
ART.draught = stamp([
  { line: 'M6 68 L18 82 L6 96', tone: 'gold', w: 7 },
  { line: 'M122 68 L110 82 L122 96', tone: 'gold', w: 7 },
  { d: 'M54 30 L74 30 L74 56 L54 56 Z', tone: 'glass' },
  { d: FLASK, tone: 'glass' },
  { d: 'M28 84 Q46 76 64 84 T100 84 V120 H28 Z', tone: 'gold', silW: 0, clip: FLASK, edge: 3.5 },
  { d: 'M50 48 L78 48 L78 58 L50 58 Z', tone: 'gold' },
  { d: 'M52 14 L76 14 L74 32 L54 32 Z', tone: 'cork' },
], ink(FLASK, 5) + hi('M42 70 Q38 80 42 92', 5, 0.7) + `<path d="${ell(52, 100, 3.5, 3.5)}" fill="#fff4c4" fill-opacity=".85"/><path d="${ell(72, 94, 2.5, 2.5)}" fill="#fff4c4" fill-opacity=".85"/>`);

// 5 The Last Gift: Santa's crimson box, gold ribbon and bow, its fuse lit.
ART.gift = stamp([
  { line: 'M66 42 C70 30 82 28 88 18', tone: 'fuse', w: 4, ow: 8 },
  { d: 'M88 4 Q100 14 92 22 Q84 26 82 18 Q80 10 88 4 Z', tone: 'flame', silW: 10 },
  { d: 'M16 58 L42 42 L110 42 L84 58 Z', tone: 'giftTop' },
  { d: 'M84 58 L110 42 L110 98 L84 114 Z', tone: 'giftSide' },
  { d: 'M16 58 L84 58 L84 114 L16 114 Z', tone: 'giftFront' },
  { d: 'M44 58 L56 58 L56 114 L44 114 Z', tone: 'gold' },
  { d: 'M44 58 L70 42 L82 42 L56 58 Z', tone: 'gold' },
  { d: 'M84 80 L110 64 L110 76 L84 92 Z', tone: 'gold' },
  { d: 'M64 50 C48 30 34 42 54 52 Z', tone: 'gold' },
  { d: 'M64 50 C82 28 96 40 74 52 Z', tone: 'gold' },
  { d: ell(64, 50, 5, 5), tone: 'gold', silW: 8 },
], `<path d="M88 11 Q93 15 90 19 Q85 19 86 14 Z" fill="#ff9a4d"/>`);

// 6 The Ink Well: Calli's ink pot, gold band and neck, the ink tide curling up out of it.
const POT = 'M30 88 C30 74 40 70 50 70 L78 70 C88 70 98 74 98 88 L98 106 C98 112 92 116 86 116 L42 116 C36 116 30 112 30 106 Z';
ART.ink = stamp([
  { d: 'M8 80 C4 46 30 18 66 16 C98 14 122 32 122 54 C122 70 106 74 100 64 C95 56 101 49 108 53 C104 40 90 35 77 39 C60 45 56 64 64 78 Z', tone: 'ink' },
  { d: POT, tone: 'ivory' },
  { d: 'M20 94 L110 94 L110 102 L20 102 Z', tone: 'gold', silW: 0, clip: POT, edge: 3.5 },
  { d: 'M44 62 L84 62 L84 72 L44 72 Z', tone: 'gold' },
  { d: 'M44 64 Q40 56 50 54 L78 54 Q88 56 84 64 Z', tone: 'ink', silW: 8 },
], ink(POT, 5) + ink('M14 72 C12 46 36 24 66 22 C94 20 112 34 116 50', 4, '#9cc8f0') + hi('M38 86 Q38 78 46 76', 4, 0.6));

// 7 The Bronze Guard: Aquilles' round bronze shield, gold rim and star, over his spear.
const SHIELD = ell(58, 70, 40, 40);
ART.guard = stamp([
  { line: 'M14 120 L104 24', tone: 'rod', w: 7 },
  { d: 'M104 24 L122 6 L114 30 Z', tone: 'steel', silW: 12 },
  { d: SHIELD, tone: 'bronze' },
  { d: ell(58, 70, 40, 40) + ell(58, 70, 32, 32), tone: 'gold', rule: 'evenodd', silW: 0 },
  { d: star(58, 70, 8, 24, 11), tone: 'gold', silW: 0, edge: 4 },
  { d: ell(58, 70, 9, 9), tone: 'bronze', silW: 0 },
], hi('M28 54 A33 33 0 0 1 46 36', 4, 0.45));

// 8 The Half Mask: the Illusionist's porcelain half mask, two dim copies behind it.
const MASK = 'M20 66 C20 54 40 48 64 54 C88 48 108 54 108 66 C108 84 92 94 78 90 C72 88 68 82 64 82 C60 82 56 88 50 90 C36 94 20 84 20 66 Z';
ART.mask = stamp([
  { line: 'M22 68 C12 72 10 82 6 90', tone: 'rod', w: 4, ow: 8 },
  { line: 'M106 68 C116 72 118 82 122 90', tone: 'rod', w: 4, ow: 8 },
  { d: MASK, tone: 'ivory' },
  { d: 'M64 48 L71 57 L64 66 L57 57 Z', tone: 'gold', silW: 8 },
], `<path d="${ellR(44, 70, 11, 7, 8)}" fill="${K}"/><path d="${ellR(84, 70, 11, 7, -8)}" fill="${K}"/>` +
  ink('M28 62 C30 56 38 55 42 59 M100 62 C98 56 90 55 86 59', 3, '#b07a20'), { tf: 'translate(0 8)' });
// the copies: the same mask raised to each side, dark, drawn first.

// 9 The Iron Jaw (trap.js): Emman's open trap: steel jaw ring, white teeth standing in, rusty pan, a flat spring each side.
const TX = 64, TY = 60;
const teeth = [];
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2 + Math.PI / 10;
  const p = (r, ry, da, dy = 0) => `${f(TX + r * Math.cos(a + da))} ${f(TY + ry * Math.sin(a + da) + dy)}`;
  teeth.push({ s: Math.sin(a), d: `M${p(33, 21, -0.27)} L${p(13, 7, 0, -9)} L${p(33, 21, 0.27)} Z` });
}
teeth.sort((a, b) => a.s - b.s);
ART.trap = stamp([
  { d: 'M10 54 L30 54 L30 66 L10 66 Z', tone: 'steel', silW: 8, edge: 3.5 },
  { d: 'M98 54 L118 54 L118 66 L98 66 Z', tone: 'steel', silW: 8, edge: 3.5 },
  { d: ell(9, 60, 9, 9) + ell(9, 60, 3.5, 3.5), tone: 'steel', rule: 'evenodd', silW: 8, edge: 3 },
  { d: ell(119, 60, 9, 9) + ell(119, 60, 3.5, 3.5), tone: 'steel', rule: 'evenodd', silW: 8, edge: 3 },
  { d: ell(TX, TY, 42, 30), tone: 'steel', silW: 11 },
  { d: ell(TX, TY, 32, 21), tone: 'drum', silW: 0 },
  { d: ell(TX, TY + 3, 9, 5.5), tone: 'rust', silW: 0 },
  ...teeth.map((t) => ({ d: t.d, tone: 'tooth', silW: 0, edge: 3.5 })),
], hi('M30 44 Q64 26 98 44', 3.5, 0.6));

// 10 The Angler's Reel: Harry's big steel hook (fx.js drawHook), its line wound on his brass reel.
ART.reel = stamp([
  { line: 'M84 16 Q62 2 46 20', tone: 'net', w: 3, ow: 8 },
  { line: 'M88 24 L88 84 Q88 114 64 114 Q42 114 42 92', tone: 'steel', w: 10 },
  { d: 'M42 78 L50 96 L34 94 Z', tone: 'steel', silW: 10 },
  { d: ell(88, 20, 9, 9) + ell(88, 20, 3.5, 3.5), tone: 'steel', rule: 'evenodd', silW: 8, edge: 3 },
  { d: ell(34, 42, 27, 27), tone: 'brass' },
  { d: ell(34, 42, 18, 18), tone: 'net', silW: 0 },
  { d: ell(34, 42, 6, 6), tone: 'brass', silW: 0 },
  { line: 'M34 42 L54 64', tone: 'gunmetal', w: 6 },
  { d: ell(56, 66, 7, 7), tone: 'cork' },
], ink(ell(34, 42, 12.5, 12.5), 2.5) + hi('M94 32 V80', 3, 0.55) + hi('M14 34 Q18 22 28 18', 4, 0.5));

// 11 Greg's Collar: William's dog's red studded collar, the steel buckle, a gold gear tag with a paw.
ART.collar = stamp([
  { line: 'M56 72 Q56 84 64 84 Q72 84 72 72', tone: 'gold', w: 5 },
  { d: ell(64, 44, 54, 32) + ell(64, 44, 36, 17), tone: 'collar', rule: 'evenodd' },
  { d: 'M2 30 L22 30 L22 58 L2 58 Z', tone: 'steel', silW: 10 },
  { d: cog(64, 102, 23, 18, 10), tone: 'gold' },
  { d: ell(64, 102, 12, 12), tone: 'bronze', silW: 0 },
], [25, 60, 120, 155, 200, 340].map((d) => { const a = (d * Math.PI) / 180; return ball(f(64 + 45 * Math.cos(a)), f(44 + 24.5 * Math.sin(a)), 5, 'gold'); }).join('') +
  `<path d="${ell(12, 44, 4, 7)}" fill="${K}"/><path d="${ell(64, 106, 5, 4)}" fill="#3a2408"/>` +
  [[57, 99], [61.5, 95.5], [66.5, 95.5], [71, 99]].map(([x, y]) => `<path d="${ell(x, y, 2.4, 2.4)}" fill="#3a2408"/>`).join('') + hi('M24 30 Q42 16 70 15', 4, 0.5));

// 12 The Moss Stone: Bourbon's standing stone (the hall's 2.5D rock, front carried round the side), moss over its crown, a crack.
ART.moss = stamp([
  { d: ell(62, 114, 50, 8), tone: 'stoneSide', silW: 6 },
  { d: 'M92 44 L110 36 L114 72 L110 104 L96 112 L100 78 Z', tone: 'stoneSide' },
  { d: 'M28 46 Q60 38 92 44 L100 78 L96 112 L26 112 L22 76 Z', tone: 'stone' },
  { d: 'M22 52 Q20 34 44 28 Q80 20 112 34 L110 46 Q104 58 98 48 Q90 60 82 50 Q72 64 64 50 Q54 60 46 50 Q36 62 28 52 Q24 60 22 52 Z', tone: 'moss' },
], ink('M58 62 L52 78 L60 88 L54 104', 4) + ink('M80 70 L86 82', 4) + ink('M36 84 L44 90', 3.5) + hi('M32 34 Q60 24 92 28', 3.5, 0.45));

// 13 The Storm Horn: Rime's ivory horn, gold bands, winter pouring out of its mouth.
const HORN = 'M6 94 C28 104 44 92 56 78 C68 62 76 48 82 28 C98 34 112 46 122 60 C104 68 90 80 76 96 C60 114 34 124 6 112 Z';
ART.horn = stamp([
  { d: HORN, tone: 'horn' },
  { d: ellR(102, 44, 24, 11, 42), tone: 'pot', silW: 10 },
  { d: 'M96 26 Q92 8 108 6 Q116 -4 126 6 Q132 20 122 26 Q114 36 104 32 Q96 34 96 26 Z', tone: 'frost', silW: 12 },
  { d: ell(8, 103, 7, 7), tone: 'gold', silW: 10 },
], clipped(HORN, ink('M28 94 L40 118', 13) + ink('M28 94 L40 118', 7, TONE.gold[0]) + ink('M52 74 L70 98', 13) + ink('M52 74 L70 98', 7, TONE.gold[0]) + ink('M72 50 L94 72', 13) + ink('M72 50 L94 72', 7, TONE.gold[0])) +
  ink(ellR(102, 44, 24, 11, 42), 4, TONE.gold[0]) + hi('M14 100 C34 100 50 88 62 72', 3.5, 0.6));

// 14 The Silk Spool: Tether's blue spool with a red ring, white silk, the line running to his grapple.
ART.spool = stamp([
  { line: 'M80 66 C96 66 100 48 104 36', tone: 'silk', w: 4, ow: 9 },
  { d: ell(46, 104, 30, 10), tone: 'tether' },
  { d: ell(46, 97, 30, 10), tone: 'tether' },
  { d: 'M22 40 Q18 70 22 98 L70 98 Q74 70 70 40 Z', tone: 'silk' },
  { d: ell(46, 42, 30, 10), tone: 'tether' },
  { d: ell(46, 35, 30, 10), tone: 'tether' },
  { line: 'M106 34 L106 8', tone: 'steel', w: 5, ow: 10 },
  { line: 'M106 8 Q96 6 92 18', tone: 'steel', w: 5, ow: 10 },
  { line: 'M106 8 Q116 6 120 18', tone: 'steel', w: 5, ow: 10 },
  { d: 'M88 16 L92 26 L96 16 Z', tone: 'red', silW: 8 },
  { d: 'M116 16 L120 26 L124 16 Z', tone: 'red', silW: 8 },
], ink(ell(46, 35, 22, 6.5), 3, '#e03a2e') + `<path d="${ell(46, 35, 5, 2)}" fill="${K}"/>` + ink('M24 56 Q46 62 70 55 M22 72 Q46 78 72 71 M23 88 Q46 94 71 87', 3));

// 15 The Hush Bomb: Shade's smoke pouch, shroud cloth gathered and tied with a bone cord, a candle's wick lit in her pale flame.
ART.hush = stamp([
  { d: ell(64, 82, 38, 38), tone: 'slateDark' },
  { line: 'M76 46 Q92 52 98 40', tone: 'shroud', w: 7, ow: 10 },
  { line: 'M74 48 Q86 62 84 74', tone: 'shroud', w: 6, ow: 10 },
  { d: 'M26 74 Q28 46 64 44 Q100 46 102 74 Q94 66 86 76 Q76 66 66 76 Q56 66 46 76 Q36 66 26 74 Z', tone: 'shroud' },
  { d: 'M54 46 Q46 34 54 26 L74 26 Q82 34 74 46 Z', tone: 'shroud' },
  { line: 'M52 42 Q64 48 76 42', tone: 'fuse', w: 4, ow: 8 },
  { line: 'M64 26 Q62 16 68 10', tone: 'fuse', w: 4, ow: 8 },
  { d: 'M70 -8 Q82 2 76 10 Q70 14 65 9 Q61 2 70 -8 Z', tone: 'flame', silW: 10 },
], `<path d="M70 -1 Q75 4 73 8 Q68 9 69 4 Z" fill="#ff9a4d"/>` + ink('M44 56 Q42 66 46 74 M64 52 L64 72 M84 56 Q86 66 82 74', 2.5, '#9a958a') + ink('M60 28 L62 42 M68 28 L66 42', 2.5, '#9a958a') + hi('M38 92 Q38 82 44 76', 5, 0.3), { tf: 'translate(0 6)' });

// 16 The Tide Shell: Seedea's pearl scallop with gold ears, the tide rising out of it.
const shell = (() => {
  const hx = 64, hy = 108, R = 50, n = 7, a0 = (-160 * Math.PI) / 180, a1 = (-20 * Math.PI) / 180;
  const at = (a, r) => `${f(hx + r * Math.cos(a))} ${f(hy + r * Math.sin(a))}`;
  let d = `M${hx} ${hy} L${at(a0, R)}`;
  const valleys = [];
  for (let i = 0; i < n; i++) {
    const s = a0 + ((a1 - a0) * i) / n, e = a0 + ((a1 - a0) * (i + 1)) / n;
    d += ` Q${at((s + e) / 2, R + 13)} ${at(e, R)}`;
    if (i < n - 1) valleys.push(at(e, R - 3));
  }
  return { d: d + ' Z', ribs: valleys.map((v) => ink(`M${hx} ${hy - 6}L${v}`, 4, '#8a5a3e')).join('') };
})();
ART.shell = stamp([
  { d: 'M34 70 Q24 44 36 26 Q42 42 50 48 Q50 20 64 6 Q78 20 78 48 Q86 42 92 26 Q104 44 94 70 Z', tone: 'water' },
  { d: shell.d, tone: 'pearl' },
  { d: 'M46 102 L82 102 L78 118 L50 118 Z', tone: 'gold' },
], shell.ribs + hi('M40 62 Q34 46 38 34', 3.5, 0.8) + hi('M58 46 Q58 26 64 16', 3.5, 0.8) + hi('M86 60 Q90 46 90 36', 3.5, 0.8) + `<path d="${ell(62, 16, 4, 3)}" fill="#fff"/><path d="${ell(74, 18, 3, 2.5)}" fill="#fff"/>` + hi('M26 86 Q38 72 54 68', 3.5, 0.6));

// 17 The Road King's Key: Cassio's steel key, a gold bow cut with a crown, a red leather fob with a flame.
ART.key = stamp([
  { line: 'M14 30 L26 40', tone: 'steel', w: 4, ow: 8 },
  { d: 'M10 30 L34 32 Q38 33 37 37 L34 54 Q33 58 29 57 L8 54 Q4 53 5 49 L7 33 Q8 30 10 30 Z', tone: 'leather' },
  { d: 'M16 52 C12 46 17 42 18 37 C20 42 23 42 24 39 C28 44 26 48 29 47 C29 52 25 55 21 55 Z', tone: 'flame', silW: 0, edge: 3 },
]) + stamp([
  { d: 'M50 56 H114 L121 64 L114 72 H101 L98 79 L94 72 L89 79 L85 72 L80 79 L76 72 H50 Z', tone: 'steel' },
  { d: 'M42 54 L54 54 L54 74 L42 74 Z', tone: 'gold' },
  { d: ell(22, 64, 22, 22) + ell(8, 64, 4, 4), tone: 'gold', rule: 'evenodd' },
], `<path d="M11 72 L11 58 L17 64 L23 54 L29 64 L35 58 L35 72 Z" fill="#5a3a0c" transform="rotate(-45 23 64)"/>` + hi('M56 60 H112', 3, 0.7),
{ tf: 'translate(8 14) rotate(45 64 64)', sh: R2(-45) });

// 18 The Marked Blade: Dextar's big knife, steel blade, gold guard, maroon grip, a red pommel; his red mark beside it.
ART.blade = stamp([
  { d: 'M40 53 L104 49 C116 49 122 55 126 62 C112 70 80 75 40 75 Z', tone: 'steel' },
  { d: 'M31 44 L42 44 L42 84 L31 84 Z', tone: 'gold' },
  { d: 'M10 57 L33 57 L33 71 L10 71 Z', tone: 'grip' },
  { d: ell(8, 64, 8, 8), tone: 'red', silW: 10 },
], ink('M16 58 L20 70 M22 58 L26 70 M28 58 L32 70', 2.5, '#2a0610') + ink('M44 66 H102', 3, '#6b7580') + hi('M44 57 L106 53', 3, 0.85),
{ tf: 'translate(-2 10) rotate(-35 64 64)', sh: R2(35) });
ART.blade += stamp([
  { d: ell(100, 26, 15, 15) + ell(100, 26, 9, 9), tone: 'red', rule: 'evenodd', silW: 8 },
  ...[0, 90, 180, 270].map((r) => { const a = (r * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), P = (u, v) => `${f(100 + u * c - v * s)} ${f(26 + u * s + v * c)}`; return { d: `M${P(-4, -22)} L${P(4, -22)} L${P(0, -11)} Z`, tone: 'ivory', silW: 6, edge: 3 }; }),
]);

// 19 The Vortex Charge: VI's purple grenade, its orbit ring and pale core, a gold cap and pin ring, the vortex swirling round it.
ART.vortex = stamp([
  ...[0, 120, 240].map((r) => { const P = (rad, deg) => { const a = ((deg + r) * Math.PI) / 180; return `${f(62 + rad * Math.cos(a))} ${f(76 + rad * Math.sin(a))}`; };
    return { line: `M${P(56, 180)} Q${P(58, 225)} ${P(48, 265)} Q${P(42, 290)} ${P(36, 305)}`, tone: 'viArc', w: 6, ow: 8 }; }),
  { d: ell(62, 78, 31, 31), tone: 'vi' },
  { d: 'M52 40 L72 40 L72 52 L52 52 Z', tone: 'gold' },
  { d: ell(42, 40, 9, 9) + ell(42, 40, 4.5, 4.5), tone: 'gold', rule: 'evenodd', silW: 8, edge: 3 },
  { d: ell(62, 78, 11, 11), tone: 'viCore', silW: 0 },
], ink(ellR(62, 78, 31, 11.5, 28), 4, TONE.viCore[1]) + hi('M42 68 Q46 58 56 54', 4.5, 0.4));

// 20 Mae's Umbrella: her wagasa as it stands planted: black oiled paper, a wide red ring, bamboo ribs underneath, lacquer cap, bound grip.
const CANOPY = 'M6 72 Q26 34 64 20 Q102 34 122 72 Q64 82 6 72 Z';
ART.umbrella = stamp([
  { line: 'M64 84 L64 102', tone: 'cork', w: 6 },
  { d: 'M6 72 Q64 82 122 72 Q64 94 6 72 Z', tone: 'under', silW: 12 },
  { d: CANOPY, tone: 'paper' },
  { d: 'M56 22 L72 22 L68 12 L60 12 Z', tone: 'paper', silW: 10 },
  { d: 'M59 100 L69 100 L69 124 L59 124 Z', tone: 'bone', silW: 10 },
  { d: 'M57 97 L71 97 L71 102 L57 102 Z', tone: 'gold', silW: 8 },
], clipped(CANOPY, ink('M6 62 Q64 44 122 62', 14, TONE.crimson[0]) + ink('M6 70 Q64 52 122 70', 2.5, '#efe4d2') + ink('M64 22 L30 74 M64 22 L48 76 M64 22 L80 76 M64 22 L98 74', 2, '#000')) +
  ink('M10 74 L64 86 M34 78 L64 86 M94 78 L64 86 M118 74 L64 86', 1.8, TONE.cork[0]) + ink('M59 104 L69 108 M59 110 L69 114 M59 116 L69 120', 2.5) + ink('M58 18 H70', 2.5, TONE.gold[0]) + hi('M54 30 Q40 40 30 52', 3.5, 0.3));

// 26 Juno's Grenades (powder.js nadeBody): the olive cast-iron egg, segment grid, gold waist band, steel fuse head, gold lever, ring.
const EGG = ell(60, 76, 34, 40);
ART.juno = stamp([
  { d: EGG, tone: 'olive' },
  { d: 'M10 62 L110 62 L110 74 L10 74 Z', tone: 'gold', silW: 0, clip: EGG, edge: 3.5 },
  { d: 'M46 26 L74 26 L74 40 L46 40 Z', tone: 'gunmetal' },
  { d: 'M51 18 L69 18 L69 27 L51 27 Z', tone: 'gunmetal' },
  { d: 'M72 22 L96 30 Q100 32 99 37 L97 84 L88 84 L90 42 L72 36 Z', tone: 'gold' },
  { d: ell(30, 24, 13, 13) + ell(30, 24, 6.5, 6.5), tone: 'gold', rule: 'evenodd', silW: 10, edge: 3 },
], clipped(EGG, ink('M28 50 Q60 44 92 50', 4) + ink('M28 96 Q60 104 92 96', 4) + ink('M44 38 Q38 76 44 114', 4) + ink('M76 38 Q82 76 76 114', 4)) +
  ink('M43 30 L40 26', 4) + ink(EGG, 5) + hi('M36 52 Q38 44 46 40', 4, 0.45));

// Runes: always the same dark stone, the mark (runes.js GLYPHS) cut in gold.
const STONE = 'M64 10 L104 24 Q114 28 114 40 L112 92 Q112 104 100 110 L64 120 L28 110 Q16 104 16 92 L14 40 Q14 28 24 24 Z';
const groove = (d) => ink(d, 13) + ink(d, 6, TONE.gold[0]);
const G = (pts) => pts.map((p) => typeof p === 'string' ? p : `${f(64 + p[0] * 2.7)} ${f(65 + p[1] * 2.7)}`).join(' ');
const rune = (d) => stamp([{ d: STONE, tone: 'runeStone' }], ink('M30 30 L40 40 M98 98 L88 92', 3.5) + groove(d));
ART.r_quickdraw = rune('M83.5 50.5 A24.3 24.3 0 1 1 79.1 46 M74.8 30 L55.9 67.7 L74.8 67.7 L53.2 100');
ART.r_heavy = rune(G(['M', [-13, -5], 'L', [2, -5], 'Q', [9, 0], [2, 5], 'L', [-13, 5], 'Z', 'M', [-7, -5], 'L', [-7, 5], 'M', [9, -9], 'L', [13, -12], 'M', [11, 0], 'L', [15, 0], 'M', [9, 9], 'L', [13, 12]]));
ART.r_glass = rune(G(['M', [0, -13], 'L', [10, 0], 'L', [0, 13], 'L', [-10, 0], 'Z', 'M', [-5, -6], 'L', [1, -1], 'L', [-2, 3], 'L', [5, 7]]));
ART.r_stand = rune(G(['M', [-6, 13], 'L', [-6, -13], 'L', [10, -8], 'L', [-6, -3], 'M', [-12, 13], 'L', [12, 13]]));
ART.r_breaker = rune(G(['M', [-10, -11], 'L', [0, 0], 'L', [-10, 11], 'M', [-1, -11], 'L', [9, 0], 'L', [-1, 11]]));
ART.r_scavenger = rune(G(['M', [-12, 0], 'Q', [0, -12], [12, 0], 'Q', [0, 12], [-12, 0], 'M', [3.5, 0], 'A 9.5 9.5 0 1 1', [-3.5, 0], 'A 9.5 9.5 0 1 1', [3.5, 0]]));

// The lock (gear not yet yours) and the chain (gear locked to a slot).
ART.lock = stamp([
  { line: 'M48 60 V44 A16 16 0 0 1 80 44 V60', tone: 'steel', w: 9 },
  { d: 'M36 58 L92 58 Q96 58 96 62 L96 104 Q96 110 90 110 L38 110 Q32 110 32 104 L32 62 Q32 58 36 58 Z', tone: 'gold' },
], `<path d="${ell(64, 78, 6, 6)}" fill="${K}"/><path d="M61 80 L67 80 L68 96 L60 96 Z" fill="${K}"/>` + hi('M40 66 H60', 3.5, 0.6));
ART.chain = stamp([0, 1, 2].map((i) => ({ d: ellR(30 + i * 34, 30 + i * 34, 24, 14, 45) + ellR(30 + i * 34, 30 + i * 34, 13, 5, 45), tone: 'steel', rule: 'evenodd', silW: 10, edge: 4 })));


// Gear by hero id (gear.js GEAR), runes by id (campaign.js RUNES), and the two marks.
export const GEAR_ICONS = { 0: ART.rifle, 1: ART.snare, 2: ART.log, 3: ART.coil, 4: ART.draught, 5: ART.gift, 6: ART.ink, 7: ART.guard, 8: ART.mask, 9: ART.trap, 10: ART.reel, 11: ART.collar, 12: ART.moss, 13: ART.horn, 14: ART.spool, 15: ART.hush, 16: ART.shell, 17: ART.key, 18: ART.blade, 19: ART.vortex, 20: ART.umbrella, 26: ART.juno };
export const RUNE_ICONS = { quickdraw: ART.r_quickdraw, heavy: ART.r_heavy, glass: ART.r_glass, stand: ART.r_stand, breaker: ART.r_breaker, scavenger: ART.r_scavenger };
export const LOCK_ICON = ART.lock;
export const CHAIN_ICON = ART.chain;
