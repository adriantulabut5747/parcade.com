// The gear icons (Adrian, Nov 8): one painted piece of gear per hero, in the hero's own in-game colours.
// Built from the icon sheet he approved (https://claude.ai/artifact/EepY8vft438RCcyX1kZjuA). Names and lines on the cards are mine, his to change.
// installGear() puts one hidden <svg> of symbols in the page; gearIcon(h) is a tiny <svg> that points at one, so the bag, the slots and the HUD share them.

const DEFS = `<linearGradient id="g-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4c4"/><stop offset=".35" stop-color="#ffd35c"/><stop offset=".75" stop-color="#c9851a"/><stop offset="1" stop-color="#7a4a10"/></linearGradient><radialGradient id="g-goldR" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff4c4"/><stop offset=".4" stop-color="#ffd35c"/><stop offset=".8" stop-color="#c9851a"/><stop offset="1" stop-color="#7a4a10"/></radialGradient><linearGradient id="g-bronze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0cf8a"/><stop offset=".5" stop-color="#b98a3e"/><stop offset="1" stop-color="#5e421c"/></linearGradient><radialGradient id="g-bronzeR" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#f7dc9e"/><stop offset=".45" stop-color="#c49447"/><stop offset=".85" stop-color="#7a5524"/><stop offset="1" stop-color="#4a3212"/></radialGradient><linearGradient id="g-iron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3c7cf"/><stop offset=".55" stop-color="#6d727c"/><stop offset="1" stop-color="#2e3138"/></linearGradient><linearGradient id="g-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#cfd3db"/><stop offset="1" stop-color="#6b707a"/></linearGradient><linearGradient id="g-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c88e56"/><stop offset=".55" stop-color="#8a5428"/><stop offset="1" stop-color="#4a2a12"/></linearGradient><linearGradient id="g-leather" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a86e3c"/><stop offset=".6" stop-color="#6a3e1e"/><stop offset="1" stop-color="#3a1f0c"/></linearGradient><linearGradient id="g-cork" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecc892"/><stop offset=".5" stop-color="#bb8a50"/><stop offset="1" stop-color="#7a5428"/></linearGradient><linearGradient id="g-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a4d"/><stop offset=".55" stop-color="#d8301f"/><stop offset="1" stop-color="#7a1408"/></linearGradient><linearGradient id="g-redTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a6e"/><stop offset="1" stop-color="#e2402c"/></linearGradient><linearGradient id="g-redSide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8200f"/><stop offset="1" stop-color="#4a0a04"/></linearGradient><linearGradient id="g-inkG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#33468a"/><stop offset=".45" stop-color="#141a48"/><stop offset="1" stop-color="#070920"/></linearGradient><linearGradient id="g-pot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#46536e"/><stop offset=".45" stop-color="#1c2232"/><stop offset="1" stop-color="#0a0c14"/></linearGradient><radialGradient id="g-glass" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fffbea" stop-opacity=".62"/><stop offset=".6" stop-color="#c8d6d8" stop-opacity=".34"/><stop offset="1" stop-color="#7e9296" stop-opacity=".5"/></radialGradient><linearGradient id="g-water" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f0feff"/><stop offset=".3" stop-color="#bdf3fa"/><stop offset=".7" stop-color="#8fe6f4"/><stop offset="1" stop-color="#3a9fba"/></linearGradient><linearGradient id="g-frost" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#dceef8"/><stop offset="1" stop-color="#8fb8d0"/></linearGradient><linearGradient id="g-ivory" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbf2"/><stop offset=".5" stop-color="#ebdfc6"/><stop offset="1" stop-color="#a6977a"/></linearGradient><linearGradient id="g-moss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe484"/><stop offset=".5" stop-color="#5f9a3a"/><stop offset="1" stop-color="#24481a"/></linearGradient><linearGradient id="g-stone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bab3a5"/><stop offset=".55" stop-color="#6e685e"/><stop offset="1" stop-color="#2f2c26"/></linearGradient><radialGradient id="g-ball" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#70707a"/><stop offset=".45" stop-color="#2a2a32"/><stop offset="1" stop-color="#070709"/></radialGradient><radialGradient id="g-violet" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#9a68d8"/><stop offset=".5" stop-color="#40207a"/><stop offset="1" stop-color="#12082a"/></radialGradient><radialGradient id="g-smoke" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#f2ede2"/><stop offset=".6" stop-color="#b9b3a7"/><stop offset="1" stop-color="#7a756b"/></radialGradient><linearGradient id="g-pearl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff5e9"/><stop offset=".5" stop-color="#eec8a6"/><stop offset="1" stop-color="#a8704e"/></linearGradient><linearGradient id="g-coral" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe2d2"/><stop offset="1" stop-color="#d4826a"/></linearGradient><linearGradient id="g-silk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9aa0ae"/><stop offset=".35" stop-color="#ffffff"/><stop offset="1" stop-color="#7a8090"/></linearGradient><linearGradient id="g-navy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3e5292"/><stop offset=".6" stop-color="#1c2654"/><stop offset="1" stop-color="#0a0f28"/></linearGradient><linearGradient id="g-slate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a7a94"/><stop offset=".5" stop-color="#2f3a4c"/><stop offset="1" stop-color="#151b26"/></linearGradient><linearGradient id="g-gunmetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6b2c6"/><stop offset=".5" stop-color="#59657a"/><stop offset="1" stop-color="#2a313e"/></linearGradient><linearGradient id="g-royal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6cd6"/><stop offset=".5" stop-color="#2d3a8c"/><stop offset="1" stop-color="#141a4a"/></linearGradient><linearGradient id="g-logwood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3818"/><stop offset=".3" stop-color="#a8703a"/><stop offset=".65" stop-color="#8a5a2b"/><stop offset="1" stop-color="#4a2c12"/></linearGradient><linearGradient id="g-crimson" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f05a4a"/><stop offset=".55" stop-color="#c81e36"/><stop offset="1" stop-color="#5a0f1e"/></linearGradient><linearGradient id="g-collarRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a58"/><stop offset=".5" stop-color="#d8261c"/><stop offset="1" stop-color="#6e0c06"/></linearGradient><linearGradient id="g-earth" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a3018"/><stop offset=".35" stop-color="#7a5532"/><stop offset=".7" stop-color="#6b4a2b"/><stop offset="1" stop-color="#3a2412"/></linearGradient><linearGradient id="g-canopy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e05a50"/><stop offset=".45" stop-color="#c43a3a"/><stop offset=".8" stop-color="#8e1f2a"/><stop offset="1" stop-color="#4f0e16"/></linearGradient><linearGradient id="g-tether" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a6ad0"/><stop offset=".5" stop-color="#2a4aaa"/><stop offset="1" stop-color="#142260"/></linearGradient><radialGradient id="g-shadeBall" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8a97a8"/><stop offset=".45" stop-color="#46536a"/><stop offset="1" stop-color="#141920"/></radialGradient><radialGradient id="g-viBall" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#6a3ea8"/><stop offset=".5" stop-color="#2a1248"/><stop offset="1" stop-color="#12042a"/></radialGradient><linearGradient id="g-jaw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2e8f0"/><stop offset=".5" stop-color="#9aa3ae"/><stop offset="1" stop-color="#5e6573"/></linearGradient>`;

const K = '#060708';
const O = `stroke="${K}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"`;
const T = `stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"`;
// A line with a dark outline under it.
const L = (d, c, w) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const S = (d, c, w, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="round" stroke-linejoin="round"/>`;
const H = (d, w = 2, op = 0.6) => S(d, '#fff6dc', w, op);
const f = (n) => n.toFixed(1);
const star = (cx, cy, n, r1, r2, rot = 0) => {
  const p = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (Math.PI * i) / n - Math.PI / 2, r = i % 2 ? r2 : r1;
    p.push(`${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a))}`);
  }
  return `M${p.join(' L')}Z`;
};
const gear = (cx, cy, ro, ri, n) => {
  const p = [], w = Math.PI / n;
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n;
    for (const [b, r] of [[a - w * 0.55, ri], [a - w * 0.32, ro], [a + w * 0.32, ro], [a + w * 0.55, ri]]) p.push(`${f(cx + r * Math.cos(b))} ${f(cy + r * Math.sin(b))}`);
  }
  return `M${p.join(' L')}Z`;
};
const ell = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const flake = (cx, cy, r) => [0, 60, 120].map((a) => {
  const c = Math.cos((a * Math.PI) / 180) * r, s = Math.sin((a * Math.PI) / 180) * r;
  return L(`M${f(cx - c)} ${f(cy - s)}L${f(cx + c)} ${f(cy + s)}`, '#eef8ff', 2);
}).join('');
const glint = (cx, cy, r) => `<path d="${star(cx, cy, 4, r, r * 0.22)}" fill="#fffaf0"/>`;

const ICON = [];

// 0 Sniper: long rifle with a gilded scope.
ICON[0] = `<g transform="rotate(-32 64 64)">
  <path d="M8 60 L42 57 L48 59 L48 73 L34 74 L16 85 Q9 87 8 80 Z" fill="url(#g-slate)" ${O}/>
  ${S('M14 77 L41 64', '#8a97ad', 1.6, .8)}
  <rect x="76" y="60" width="38" height="6" rx="2" fill="url(#g-gunmetal)" ${O}/>
  <path d="M57 70 h10 l-2 13 h-8 Z" fill="url(#g-slate)" ${O}/>
  <rect x="55" y="51" width="5" height="8" fill="url(#g-gunmetal)" ${T}/><rect x="70" y="51" width="5" height="8" fill="url(#g-gunmetal)" ${T}/>
  <rect x="46" y="57" width="30" height="13" rx="2.5" fill="url(#g-slate)" ${O}/>
  ${S('M50 66 H72', '#8a97ad', 1.5, .8)}
  <rect x="110" y="57.5" width="13" height="11" rx="2" fill="url(#g-slate)" ${O}/>
  ${S('M114.5 60.5v5M118.5 60.5v5', K, 1.6)}
  <rect x="44" y="44" width="8" height="9" rx="2" fill="url(#g-gold)" ${O}/>
  <rect x="50" y="43" width="31" height="10" rx="5" fill="url(#g-gold)" ${O}/>
  <rect x="79" y="40" width="9" height="16" rx="2.5" fill="url(#g-gold)" ${O}/>
  <rect x="58" y="43" width="3" height="10" fill="#7a4a10"/><rect x="72" y="43" width="3" height="10" fill="#7a4a10"/>
  <ellipse cx="88" cy="48" rx="1.8" ry="5.5" fill="#fff1b8"/>
  ${L('M71 57 L74 51', '#9aa0aa', 2.5)}<circle cx="74.5" cy="50.5" r="3" fill="url(#g-gold)" ${T}/>
  ${H('M53 45.5 H78', 2, .55)}${H('M78 61.5 H109', 1.4, .7)}
</g>${glint(100, 26, 7)}`;

// 1 Ken: weighted snare net with bronze weights and a gold throwing ring.
ICON[1] = (() => {
  const rim = [[20, 102], [40, 110], [64, 114], [88, 110], [108, 102]];
  const mesh = 'M64 32 L20 102 M64 32 Q48 70 40 110 M64 32 L64 114 M64 32 Q80 70 88 110 M64 32 L108 102 M47 52 Q64 59 81 52 M35 72 Q64 83 93 72 M26 91 Q64 105 102 91';
  return `<path d="M64 32 C40 56 22 84 20 102 Q64 122 108 102 C106 84 88 56 64 32 Z" fill="#3a2c18" fill-opacity=".55" ${O}/>
  ${S(mesh, K, 5.5)}${S(mesh, '#f3e1b0', 2.6)}
  ${S('M20 102 Q64 122 108 102', '#f3e1b0', 2.6)}
  ${rim.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="url(#g-iron)" ${O}/>${H(`M${x - 3} ${y - 2} q2 -2 4 -1`, 1.4, .8)}`).join('')}
  ${L('M64 18 C60 8 42 8 30 16 C24 20 20 18 16 14', '#f3e1b0', 2.8)}
  <circle cx="64" cy="26" r="7.5" fill="none" stroke="${K}" stroke-width="8"/><circle cx="64" cy="26" r="7.5" fill="none" stroke="url(#g-gold)" stroke-width="4"/>`;
})();

// 2 Ninja: a gold-bound swap log in a puff of smoke, a shuriken bitten into it.
ICON[2] = `<circle cx="28" cy="40" r="15" fill="url(#g-smoke)" ${O}/><circle cx="46" cy="30" r="12" fill="url(#g-smoke)" ${O}/><circle cx="16" cy="58" r="10" fill="url(#g-smoke)" ${O}/><circle cx="104" cy="104" r="12" fill="url(#g-smoke)" ${O}/><circle cx="118" cy="92" r="8" fill="url(#g-smoke)" ${O}/>
<rect x="40" y="30" width="48" height="86" rx="16" fill="url(#g-logwood)" ${O}/>
${S('M50 46 V84 M76 56 V102 M58 90 V108', '#6d431d', 3)}
<ellipse cx="64" cy="31" rx="24" ry="9" fill="#c79a5e" ${O}/>
<ellipse cx="64" cy="31" rx="15" ry="5.5" fill="none" stroke="#8a5a2b" stroke-width="1.6"/><ellipse cx="64" cy="31" rx="6" ry="2.2" fill="none" stroke="#8a5a2b" stroke-width="1.6"/>
<path d="M42 64 L16 58 L22 67 L14 76 L42 72 Z" fill="url(#g-crimson)" ${O}/>
<rect x="40" y="62" width="48" height="11" fill="url(#g-crimson)" ${O}/>
${H('M47 40 V60 M47 78 V104', 2.5, .4)}
<path d="${star(86, 92, 4, 15, 4.2, Math.PI / 8)}" fill="url(#g-gunmetal)" ${O}/><circle cx="86" cy="92" r="3" fill="#2a313e" ${T}/>`;

// 3 Sprinter: the arc gun, bronze coils and a live spark.
ICON[3] = `${L('M6 50 H20', '#7fd8ff', 2.5)}${L('M4 60 H18', '#7fd8ff', 2.5)}${L('M8 70 H20', '#7fd8ff', 2.5)}
<path d="M34 62 L56 62 L49 98 Q47 102 43 102 L30 102 Q25 102 26 97 Z" fill="url(#g-royal)" ${O}/>
${S('M33 72 L52 72 M32 80 L50 80 M30 88 L48 88', '#0c1030', 2)}
${L('M54 64 Q56 80 66 78 L66 64', '#8a8f99', 2.5)}
<rect x="24" y="42" width="64" height="22" rx="6" fill="url(#g-royal)" ${O}/>
<rect x="30" y="35" width="10" height="8" rx="2" fill="url(#g-royal)" ${T}/>
${[44, 53, 62, 71].map((x) => `<rect x="${x}" y="36" width="6.5" height="34" rx="3" fill="url(#g-gold)" ${O}/>`).join('')}
<path d="M88 45 L104 50 L104 58 L88 63 Z" fill="url(#g-gold)" ${O}/>
${L('M104 50 L112 45', '#ffd35c', 3)}${L('M104 58 L112 63', '#ffd35c', 3)}
${L('M110 54 L116 44 L117 53 L124 47', '#fff1b8', 2.6)}${L('M112 56 L119 62 L121 70', '#fff1b8', 2)}
${H('M29 46 H85', 2, .5)}<circle cx="34" cy="55" r="2.6" fill="url(#g-gold)" ${T}/>`;

// 4 Shifter: the shrinking draught, gold inside, squeezed by two chevrons.
ICON[4] = `${L('M10 64 L22 76 L10 88', '#ffd35c', 4)}${L('M118 64 L106 76 L118 88', '#ffd35c', 4)}
<rect x="55" y="26" width="18" height="26" rx="3" fill="url(#g-glass)" ${O}/>
<circle cx="64" cy="80" r="32" fill="url(#g-glass)" ${O}/>
<clipPath id="g-vialclip"><circle cx="64" cy="80" r="29.5"/></clipPath>
<g clip-path="url(#g-vialclip)"><path d="M30 78 Q47 71 64 78 T98 78 V116 H30 Z" fill="url(#g-gold)"/>${S('M30 78 Q47 71 64 78 T98 78', '#fff4c4', 2.5)}</g>
<circle cx="54" cy="94" r="3.2" fill="#fff4c4" fill-opacity=".85"/><circle cx="71" cy="88" r="2.2" fill="#fff4c4" fill-opacity=".85"/><circle cx="63" cy="102" r="2.4" fill="#fff4c4" fill-opacity=".85"/>
${H('M44 64 Q38 76 42 90', 4, .7)}${H('M60 30 V48', 2.5, .55)}
<rect x="51" y="44" width="26" height="8" rx="3" fill="url(#g-gold)" ${O}/>
<path d="M54 13 H74 L72 28 H56 Z" fill="url(#g-cork)" ${O}/>${S('M58 18 H70', '#7a5428', 1.5)}
<circle cx="64" cy="48" r="4.2" fill="url(#g-red)" ${T}/>`;

// 5 Santa: the last gift, crimson paper, gold ribbon, fuse lit.
ICON[5] = `<path d="M24 52 L46 38 L108 38 L86 52 Z" fill="url(#g-redTop)" ${O}/>
<path d="M86 52 L108 38 L108 92 L86 106 Z" fill="url(#g-redSide)" ${O}/>
<rect x="24" y="52" width="62" height="54" fill="url(#g-red)" ${O}/>
${[[34, 64], [74, 62], [36, 94], [76, 96], [96, 66]].map(([x, y]) => `<path d="${star(x, y, 4, 3.6, 1)}" fill="#ffd35c" fill-opacity=".75"/>`).join('')}
<rect x="50" y="52" width="10" height="54" fill="url(#g-gold)" ${O}/>
<path d="M50 52 L72 38 L82 38 L60 52 Z" fill="url(#g-gold)" ${O}/>
<path d="M31.9 47 L93.9 47 L100.1 43 L38.1 43 Z" fill="url(#g-gold)" ${O}/>
<path d="M86 74 L108 60 L108 68 L86 82 Z" fill="url(#g-gold)" ${O}/>
<path d="M66 45 C50 28 40 40 56 47 Z" fill="url(#g-gold)" ${O}/><path d="M66 45 C82 26 94 40 76 47 Z" fill="url(#g-gold)" ${O}/>
<circle cx="66" cy="45" r="4.5" fill="url(#g-goldR)" ${T}/>
${L('M68 41 C72 28 84 26 88 18', '#4a3420', 3)}
<path d="${star(90, 15, 8, 10, 3.6)}" fill="#fff1b8" ${T}/><path d="${star(90, 15, 4, 5, 1.6)}" fill="#ffd35c"/>
${H('M27 56 V102', 2, .35)}${H('M28 54 H48', 2, .5)}`;

// 6 Dusk: an ink well, the tide surging and curling out of it.
ICON[6] = `<path d="M48 64 C40 38 58 14 86 14 C110 14 120 36 108 50 C100 60 86 56 88 44 C89 38 96 37 98 42 C96 30 80 28 72 38 C66 46 70 56 80 64 Z" fill="url(#g-inkG)" ${O}/>
${S('M54 58 C48 38 62 20 86 19 C104 19 114 32 110 44', '#7fe0ff', 2.4, .9)}
${S('M92 41 C93 39 95 39 96 41', '#7fe0ff', 1.5, .8)}
<path d="M30 88 C30 74 40 70 50 70 L78 70 C88 70 98 74 98 88 L98 104 C98 110 92 114 86 114 L42 114 C36 114 30 110 30 104 Z" fill="url(#g-pot)" ${O}/>
<rect x="30" y="93" width="68" height="6" fill="url(#g-gold)" ${T}/>
<rect x="45" y="62" width="38" height="10" rx="3" fill="url(#g-gold)" ${O}/>
${H('M36 84 Q36 76 46 74', 3, .45)}${H('M36 102 V104', 3, .3)}
<path d="M112 70 q4 7 0 9 q-4 -2 0 -9Z" fill="url(#g-inkG)" ${T}/><path d="M18 60 q3 5 0 7 q-3 -2 0 -7Z" fill="url(#g-inkG)" ${T}/>
<path d="${star(64, 106, 4, 4, 1.2)}" fill="#1c2232"/>`;

// 7 Aquilles: the bronze guard over a spear.
ICON[7] = `${L('M16 116 L106 24', '#8a5428', 5)}
<path transform="translate(109 21) rotate(45)" d="M0 -22 C8 -10 8 2 0 9 C-8 2 -8 -10 0 -22 Z" fill="url(#g-steel)" ${O}/>
<rect transform="translate(102 28) rotate(45)" x="-6" y="-3.5" width="12" height="7" rx="2" fill="url(#g-gold)" ${T}/>
<circle cx="62" cy="68" r="40" fill="url(#g-bronzeR)" ${O}/>
<circle cx="62" cy="68" r="36.5" fill="none" stroke="url(#g-gold)" stroke-width="6"/>
<circle cx="62" cy="68" r="33" fill="none" stroke="${K}" stroke-width="1.6" stroke-opacity=".7"/>
${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<circle cx="${f(62 + 36.5 * Math.cos(a))}" cy="${f(68 + 36.5 * Math.sin(a))}" r="2" fill="#fff4c4" stroke="${K}" stroke-width="1"/>`; }).join('')}
<path d="${star(62, 68, 12, 25, 11)}" fill="url(#g-gold)" ${T}/>
<circle cx="62" cy="68" r="10" fill="url(#g-bronzeR)" ${T}/>
${H('M32 52 A33 33 0 0 1 52 34', 4, .45)}${glint(48, 56, 6)}`;

// 8 Illusionist: the porcelain half mask, two copies standing behind it.
ICON[8] = (() => {
  const d = 'M20 62 C20 50 40 44 64 50 C88 44 108 50 108 62 C108 80 92 90 78 86 C72 84 68 78 64 78 C60 78 56 84 50 86 C36 90 20 80 20 62 Z';
  const echo = (dx) => `<path d="${d}" transform="translate(${dx} -16)" fill="#2c2720" stroke="#fff1b8" stroke-opacity=".5" stroke-width="2"/>`;
  return `${echo(-14)}${echo(14)}
  ${L('M22 64 C12 68 10 78 6 86', '#b98a3e', 3)}${L('M106 64 C116 68 118 78 122 86', '#b98a3e', 3)}
  <path d="${d}" fill="url(#g-ivory)" ${O}/>
  <ellipse cx="44" cy="66" rx="11" ry="7" transform="rotate(8 44 66)" fill="#0c0b09" ${T}/>
  <ellipse cx="84" cy="66" rx="11" ry="7" transform="rotate(-8 84 66)" fill="#0c0b09" ${T}/>
  ${S('M28 58 C30 52 38 51 42 55 M100 58 C98 52 90 51 86 55 M32 76 C36 80 42 80 46 78 M96 76 C92 80 86 80 82 78', '#c9851a', 2)}
  <path d="M64 46 L70 54 L64 62 L58 54 Z" fill="url(#g-gold)" ${T}/>
  ${H('M26 60 C28 54 36 52 44 53', 2.5, .7)}`;
})();

// 9 Emman: his one trap design (trap.js, Area 7's, Nov 24): a steel ring of white teeth round a rusty pan, a flat spring out to each side.
ICON[9] = (() => {
  const k = 1.7, cx = 64, cy = 70;
  const X = (x) => f(cx + x * k), Y = (y) => f(cy + y * k);
  const springs = [-1, 1].map((d) => `${L(`M${X(d * 12)} ${Y(0)} L${X(d * 30)} ${Y(0)}`, '#a2acb4', 4.8)}${S(`M${X(d * 13)} ${Y(-0.8)} L${X(d * 29)} ${Y(-0.8)}`, '#e6ecf0', 1.5)}
  <ellipse cx="${X(d * 31)}" cy="${Y(0)}" rx="${f(3.4 * k)}" ry="${f(2.6 * k)}" fill="#a2acb4" ${T}/>`).join('');
  const teeth = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const p = [[Math.cos(a - 0.13) * 17.5, Math.sin(a - 0.13) * 6.8], [Math.cos(a) * 12.5, Math.sin(a) * 4.4 - 2.6], [Math.cos(a + 0.13) * 17.5, Math.sin(a + 0.13) * 6.8]];
    return `<path d="M${p.map(([x, y]) => `${X(x)} ${Y(y)}`).join(' L')} Z" fill="#eef2f2" stroke="${K}" stroke-width="1.2" stroke-linejoin="round"/>`;
  }).join('');
  return `<ellipse cx="64" cy="${Y(5)}" rx="60" ry="12" fill="#000" fill-opacity=".4"/>
  ${springs}
  <ellipse cx="${cx}" cy="${cy}" rx="${f(19 * k)}" ry="${f(7.5 * k)}" fill="none" stroke="${K}" stroke-width="${f(5 * k)}"/>
  <ellipse cx="${cx}" cy="${cy}" rx="${f(19 * k)}" ry="${f(7.5 * k)}" fill="none" stroke="#a2acb4" stroke-width="${f(3 * k)}"/>
  ${H(`M${X(-16)} ${Y(-4.8)} Q${X(0)} ${Y(-10)} ${X(16)} ${Y(-4.8)}`, 1.8, .8)}
  ${teeth}
  <ellipse cx="${cx}" cy="${Y(0.6)}" rx="${f(7.4 * k)}" ry="${f(3.2 * k)}" fill="${K}"/>
  <ellipse cx="${cx}" cy="${cy}" rx="${f(6.2 * k)}" ry="${f(2.6 * k)}" fill="#8a4a26"/>
  <ellipse cx="${X(-1.2)}" cy="${Y(-0.7)}" rx="${f(3 * k)}" ry="${f(1.1 * k)}" fill="#c07a40"/>
  ${glint(104, 52, 6)}`;
})();

// 10 Rods: the angler's rod, gold reel and a big gold hook.
ICON[10] = `${L('M18 112 Q60 40 108 20', '#5a3418', 4.5)}${S('M20 108 Q60 42 106 21', '#a87040', 1.4, .9)}
${L('M18 112 Q24 101 30 92', '#d2a468', 9)}${S('M19 106 L25 100 M22 102 L28 96', '#7a5428', 1.5)}
${[[52, 62], [74, 42], [94, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="none" stroke="${K}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="3" fill="none" stroke="#ffd35c" stroke-width="1.8"/>`).join('')}
${S('M108 20 L100 68', '#b98a3e', 1.8, .95)}
<circle cx="39" cy="92" r="13" fill="url(#g-bronzeR)" ${O}/><circle cx="39" cy="92" r="7" fill="url(#g-gold)" ${T}/><circle cx="39" cy="92" r="2" fill="${K}"/>
${L('M39 92 L50 100', '#c3c7cf', 2.5)}<circle cx="51" cy="101" r="3.2" fill="url(#g-ivory)" ${T}/>
${L('M100 68 L100 98 C100 112 82 112 82 100 L87 93', '#dfe6ee', 5)}${S('M101.5 72 V97', '#8a95a6', 1.4, .9)}
<circle cx="100" cy="66" r="4" fill="none" stroke="${K}" stroke-width="5"/><circle cx="100" cy="66" r="4" fill="none" stroke="#dfe6ee" stroke-width="2"/>
${H('M98 72 V96', 1.6, .8)}${glint(90, 104, 6)}`;

// 11 William: Greg's studded collar with a gear tag and a paw on it.
ICON[11] = `<ellipse cx="64" cy="46" rx="44" ry="22" fill="none" stroke="${K}" stroke-width="20"/>
<ellipse cx="64" cy="46" rx="44" ry="22" fill="none" stroke="url(#g-collarRed)" stroke-width="14"/>
<ellipse cx="64" cy="46" rx="48" ry="26" fill="none" stroke="#e2c28a" stroke-width="1" stroke-dasharray="3 4" stroke-opacity=".7"/>
<ellipse cx="64" cy="46" rx="40" ry="18" fill="none" stroke="#e2c28a" stroke-width="1" stroke-dasharray="3 4" stroke-opacity=".7"/>
${[28, 52, 128, 152, 200, 340].map((d) => { const a = (d * Math.PI) / 180; return `<circle cx="${f(64 + 44 * Math.cos(a))}" cy="${f(46 + 22 * Math.sin(a))}" r="3.4" fill="url(#g-goldR)" stroke="${K}" stroke-width="1.5"/>`; }).join('')}
${L('M12 36 H28 V56 H12 Z', '#c3c7cf', 3)}${L('M20 46 H32', '#c3c7cf', 2.5)}
${L('M56 66 Q56 81 64 81 Q72 81 72 66', '#ffd35c', 3.5)}
<path d="${gear(64, 100, 21, 16.5, 10)}" fill="url(#g-gold)" ${O}/>
<circle cx="64" cy="100" r="12" fill="url(#g-bronzeR)" ${T}/>
<ellipse cx="64" cy="104" rx="5.2" ry="4.2" fill="#3a2408"/>
<circle cx="57" cy="97" r="2.3" fill="#3a2408"/><circle cx="61.5" cy="93.5" r="2.3" fill="#3a2408"/><circle cx="66.5" cy="93.5" r="2.3" fill="#3a2408"/><circle cx="71" cy="97" r="2.3" fill="#3a2408"/>
${H('M26 34 Q40 26 60 25', 2.5, .5)}${glint(80, 88, 5)}`;

// 12 Bourbon: the moss stone, a gold leaf rune cut into it, rising out of the ground.
ICON[12] = `${L('M16 100 V78', '#b98a3e', 2.5)}${L('M112 100 V74', '#b98a3e', 2.5)}${L('M22 86 V70', '#b98a3e', 2)}
<ellipse cx="64" cy="110" rx="48" ry="9" fill="#2a2016" ${O}/>
<rect x="30" y="28" width="68" height="84" rx="7" fill="url(#g-earth)" ${O}/>
${[[35, 44, 24, 18, '#856039'], [65, 58, 26, 17, '#7a5734'], [36, 70, 22, 20, '#8f6a41'], [66, 84, 24, 20, '#775433'], [38, 96, 18, 12, '#856039']].map(([x, y, w, h, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" ${T}/>${H(`M${x + 3} ${y + 3} H${x + w - 4}`, 1.5, .3)}`).join('')}
${S('M88 40 L80 52 L86 60', K, 2)}
<path d="M24 44 Q26 20 64 19 Q102 20 104 44 L96 37 L90 48 L80 38 L64 46 L50 37 L38 49 L32 37 Z" fill="url(#g-moss)" ${O}/>
${S('M34 30 Q48 24 66 23', '#e4f5b8', 2, .6)}
${L('M56 21 Q54 12 48 8', '#5f9a3a', 2.5)}<path d="M48 8 q-8 2 -6 8 q6 0 6 -8Z" fill="url(#g-moss)" ${T}/><path d="M52 14 q8 -4 10 2 q-6 3 -10 -2Z" fill="url(#g-moss)" ${T}/>
<path d="M22 112 l6 -8 l8 4 l-2 6 Z" fill="url(#g-stone)" ${T}/><path d="M96 113 l4 -9 l9 3 l1 7 Z" fill="url(#g-stone)" ${T}/>`;

// 13 Rime: an ivory storm horn, gold bands, winter pouring out.
ICON[13] = `<path d="M12 98 C30 104 46 92 60 78 C72 66 84 54 94 34 C104 40 112 48 118 58 C102 62 86 74 72 88 C56 104 34 114 12 106 Z" fill="url(#g-ivory)" ${O}/>
${H('M20 99 C38 100 54 86 66 72', 2.5, .7)}
${L('M38 95 L44 107', '#ffd35c', 3.5)}${L('M60 77 L70 89', '#ffd35c', 4)}${L('M80 58 L92 69', '#ffd35c', 4.5)}
<ellipse cx="106" cy="46" rx="18" ry="7" transform="rotate(43 106 46)" fill="#222a32" ${O}/>
<ellipse cx="106" cy="46" rx="18" ry="7" transform="rotate(43 106 46)" fill="none" stroke="url(#g-gold)" stroke-width="3"/>
<circle cx="11" cy="102" r="5.5" fill="url(#g-goldR)" ${O}/>
<circle cx="112" cy="26" r="10" fill="url(#g-frost)" ${O}/><circle cx="98" cy="18" r="8" fill="url(#g-frost)" ${O}/><circle cx="118" cy="12" r="6.5" fill="url(#g-frost)" ${O}/><circle cx="104" cy="30" r="6" fill="url(#g-frost)" ${O}/>
${S('M100 26 C104 18 114 18 114 26', '#8fb8d0', 1.8)}
${flake(80, 16, 7)}${flake(122, 44, 5)}${flake(86, 36, 4)}`;

// 14 Tether: a silk spool in gold flanges, the line running to a grapple.
ICON[14] = `<ellipse cx="46" cy="104" rx="28" ry="9" fill="url(#g-tether)" ${O}/>
<rect x="26" y="56" width="40" height="48" fill="url(#g-silk)" ${O}/>
${[63, 70, 77, 84, 91, 98].map((y) => S(`M27 ${y} Q46 ${y + 3} 65 ${y}`, '#9aa0ae', 1.2, .8)).join('')}
<ellipse cx="46" cy="56" rx="28" ry="9" fill="url(#g-tether)" ${O}/>
<ellipse cx="46" cy="56" rx="22" ry="6.5" fill="none" stroke="#e03a2e" stroke-width="2"/>
<ellipse cx="46" cy="56" rx="5" ry="2" fill="${K}"/>
${S('M20 104 A28 9 0 0 0 72 104', '#e03a2e', 2, .95)}
${L('M65 72 C84 72 90 52 98 35', '#f6f8fc', 2)}
<g transform="translate(104 26) rotate(34)">
  ${L('M0 10 L0 -12', '#cfd3db', 4)}
  ${L('M0 -12 C-6 -14 -13 -9 -12 0', '#cfd3db', 3.5)}${L('M0 -12 C6 -14 13 -9 12 0', '#cfd3db', 3.5)}
  <path d="M-12 0 l-3 -4 l5 0 Z" fill="#e03a2e" ${T}/><path d="M12 0 l3 -4 l-5 0 Z" fill="#e03a2e" ${T}/>
  <circle cx="0" cy="-12" r="3.5" fill="#e03a2e" ${T}/>
  <circle cx="0" cy="11" r="3.5" fill="none" stroke="${K}" stroke-width="5"/><circle cx="0" cy="11" r="3.5" fill="none" stroke="#ffd35c" stroke-width="2"/>
</g>
${H('M36 62 V98', 2.5, .5)}`;

// 15 Shade: the hush bomb, half gone into smoke, his pale eyes in it.
ICON[15] = `${L('M58 34 C60 22 72 22 76 14', '#4a3420', 3)}
<path d="${star(78, 12, 8, 9, 3.2)}" fill="#fff1b8" ${T}/><path d="${star(78, 12, 4, 4.5, 1.4)}" fill="#ffd35c"/>
<circle cx="56" cy="62" r="30" fill="url(#g-shadeBall)" ${O}/>
${S('M26 62 A30 9 0 0 0 86 62', '#7fd8ff', 3)}
<rect x="48" y="28" width="16" height="9" rx="2" fill="url(#g-gunmetal)" ${O}/>
<ellipse cx="45" cy="50" rx="8" ry="5" transform="rotate(-30 45 50)" fill="#fff" fill-opacity=".28"/>
${S('M82 72 A30 30 0 0 1 64 90', '#fff1b8', 2.5, .35)}
<circle cx="24" cy="100" r="14" fill="url(#g-smoke)" ${O}/><circle cx="46" cy="110" r="13" fill="url(#g-smoke)" ${O}/><circle cx="70" cy="106" r="15" fill="url(#g-smoke)" ${O}/><circle cx="112" cy="104" r="12" fill="url(#g-smoke)" ${O}/><circle cx="100" cy="74" r="11" fill="url(#g-smoke)" ${O}/><circle cx="96" cy="94" r="18" fill="url(#g-smoke)" ${O}/>
<path d="M84 92 q6 -4 11 0 q-6 3 -11 0Z" fill="#f4fbff" ${T}/><path d="M99 92 q5 -4 11 0 q-5 3 -11 0Z" fill="#f4fbff" ${T}/>`;

// 16 Seedea: a pearl conch with gold tips, the tide rising out of its mouth.
ICON[16] = (() => {
  // A scallop: a fan of ribs from the hinge, scalloped along the top.
  const n = 7, top = [];
  for (let i = 0; i <= n; i++) { const a = Math.PI * (0.98 - (0.96 * i) / n); top.push([64 + 48 * Math.cos(a), 104 - 50 * Math.sin(a)]); }
  let edge = `M56 112 L${f(top[0][0])} ${f(top[0][1])}`;
  for (let i = 1; i <= n; i++) { const [x0, y0] = top[i - 1], [x1, y1] = top[i], mx = (x0 + x1) / 2, my = (y0 + y1) / 2; const dx = mx - 64, dy = my - 104, k = 1.12; edge += ` Q${f(64 + dx * k)} ${f(104 + dy * k)} ${f(x1)} ${f(y1)}`; }
  edge += ' L72 112 Z';
  const ribs = top.slice(1, -1).map(([x, y]) => `M64 106 L${f(x)} ${f(y)}`).join(' ');
  return `<path d="M48 58 C42 40 56 26 48 6 L80 6 C72 26 86 40 80 58 Z" fill="url(#g-water)" fill-opacity=".96" ${O}/>
  ${S('M55 52 C50 38 62 26 56 10', '#ffffff', 2, .8)}${S('M72 50 C76 38 70 24 74 12', '#bff7ef', 1.5, .6)}
  <circle cx="66" cy="30" r="5.5" fill="#bff7ef" fill-opacity=".25" stroke="#ffffff" stroke-width="1.8"/><circle cx="64.5" cy="28.5" r="1.5" fill="#fff"/>
  <path d="M40 10 q-4 -6 0 -6 q3 2 0 6Z" fill="#bff7ef" ${T}/><path d="M90 12 q-3 -6 1 -6 q3 2 -1 6Z" fill="#bff7ef" ${T}/><path d="M100 26 q-3 -5 1 -5 q2 2 -1 5Z" fill="#bff7ef" ${T}/>
  <path d="${edge}" fill="url(#g-pearl)" ${O}/>
  ${S(ribs, '#a8704e', 2)}${H('M30 72 Q44 58 60 56', 2.5, .6)}
  <path d="M46 114 L56 104 L72 104 L82 114 Z" fill="url(#g-gold)" ${O}/>
  <circle cx="64" cy="106" r="3.2" fill="url(#g-coral)" ${T}/>`;
})();

// 17 Cassio: the road king's key, crown on the bow, wheel on the fob.
ICON[17] = `<g transform="rotate(45 64 64)">
  <path d="M52 58 H116 L121 64 L116 70 H101 L98 75 L94 70 L89 76 L85 70 L79 75 L75 70 H52 Z" fill="url(#g-steel)" ${O}/>
  ${S('M56 61.5 H114', '#ffffff', 1.5, .8)}${S('M56 66 H112', '#6b707a', 1.2, .8)}
  <rect x="44" y="57" width="12" height="14" rx="2" fill="url(#g-gold)" ${O}/>
  <circle cx="26" cy="64" r="21" fill="url(#g-goldR)" ${O}/>
  <circle cx="26" cy="64" r="16" fill="none" stroke="#7a4a10" stroke-width="1.6"/>
  <circle cx="10" cy="64" r="3.6" fill="${K}"/>
  <g transform="rotate(-45 27 65)"><path d="M16 71 L16 59 L21 64 L27 55 L33 64 L38 59 L38 71 Z" fill="#5a3a0c"/><circle cx="16" cy="58" r="1.6" fill="#fff4c4"/><circle cx="27" cy="54" r="1.6" fill="#fff4c4"/><circle cx="38" cy="58" r="1.6" fill="#fff4c4"/></g>
</g>
<circle cx="19" cy="19" r="11" fill="none" stroke="${K}" stroke-width="7"/><circle cx="19" cy="19" r="11" fill="none" stroke="url(#g-steel)" stroke-width="3"/>
<g transform="rotate(-12 54 16)"><rect x="36" y="5" width="38" height="22" rx="7" fill="url(#g-red)" ${O}/>
<path d="M44 22 C42 16 46 12 48 8 C49 13 52 13 53 10 C56 14 54 18 58 16 C58 20 64 18 66 14 C68 20 64 24 60 23 Z" fill="#ff9a2e" ${T}/>
<path d="M48 22 C47 18 49 16 50 13 C52 17 55 16 56 18 C58 20 56 23 54 23 Z" fill="#ffd35c"/></g>
${L('M28 14 L38 15', '#c3c7cf', 2.2)}${glint(40, 30, 6)}`;

// 18 Dextar: the marked blade, a gold mark on the steel, an afterimage behind.
ICON[18] = (() => {
  const blade = 'M40 58 L104 54 C114 54 120 58 123 62 C112 66 80 70 40 70 Z';
  return `<g transform="rotate(-35 64 64)">
  <rect x="-20" y="61.5" width="56" height="5" fill="#ff5a6e" fill-opacity=".32"/><rect x="0" y="63" width="28" height="2" fill="#fff0f0" fill-opacity=".7"/>
  <path d="${blade}" fill="url(#g-steel)" ${O}/>
  ${S('M42 60 L104 56.5 C112 56.5 117 59 120 61.5', '#ffd9d9', 1.5, .9)}${S('M44 64 H100', '#7d8794', 2, .9)}
  <rect x="33" y="50" width="8" height="27" rx="2.5" fill="url(#g-gold)" ${O}/>
  <rect x="10" y="58" width="25" height="12" rx="4" fill="#5a1020" ${O}/>
  ${S('M15 58 L19 70 M21 58 L25 70 M27 58 L31 70', '#2a0610', 1.8)}
  <circle cx="9" cy="64" r="5.5" fill="#ff4a5e" ${O}/><circle cx="7.5" cy="62.5" r="1.6" fill="#ffd9de"/>
</g>
<g transform="translate(100 30)">
  <circle r="13" fill="none" stroke="${K}" stroke-width="6"/><circle r="13" fill="none" stroke="#ff3a50" stroke-width="3"/>
  ${[0, 90, 180, 270].map((r) => `<path transform="rotate(${r})" d="M-3.4 -19 L3.4 -19 L0 -8 Z" fill="#fff1f1" ${T}/>`).join('')}
</g>`;
})();

// 19 VI: the vortex charge, the only purple in the armoury.
ICON[19] = `${[0, 120, 240].map((r) => `<g transform="rotate(${r} 62 72)">${S('M16 72 A46 36 0 0 1 62 36', K, 8, .8)}${S('M16 72 A46 36 0 0 1 62 36', '#c79bff', 4, .9)}${S('M30 72 A32 26 0 0 1 62 46', '#8a5ad8', 2.5, .8)}</g>`).join('')}
<circle cx="62" cy="76" r="28" fill="url(#g-viBall)" ${O}/>
<ellipse cx="62" cy="76" rx="28" ry="10.5" transform="rotate(28 62 76)" fill="none" stroke="${K}" stroke-width="6"/>
<ellipse cx="62" cy="76" rx="28" ry="10.5" transform="rotate(28 62 76)" fill="none" stroke="#c79cff" stroke-width="3"/>
<circle cx="62" cy="76" r="10" fill="#f3e6ff" ${O}/><circle cx="62" cy="76" r="4.5" fill="#c79cff"/>
<rect x="53" y="40" width="18" height="11" rx="3" fill="url(#g-gold)" ${O}/>
<circle cx="46" cy="40" r="6.5" fill="none" stroke="${K}" stroke-width="7"/><circle cx="46" cy="40" r="6.5" fill="none" stroke="url(#g-gold)" stroke-width="3"/>
<ellipse cx="51" cy="63" rx="7" ry="4" transform="rotate(-35 51 63)" fill="#fff" fill-opacity=".22"/>`;

// 20 Mae: her wagasa as it stands planted in the game (Adrian, Nov 15): black oiled paper on bamboo ribs, a wide red ring, a lacquer cap,
// the ribs running in to the runner underneath, a grip bound like a sword hilt.
ICON[20] = (() => {
  const s = 1.5, ox = 64, oy = 117, R = 40, rim = -50, apex = -76, N = 16;
  const P = (x, y) => `${f(ox + x * s)} ${f(oy + y * s)}`;
  const rx = (i) => -R + (2 * R * i) / N;
  const ry = (x) => rim + (x * x) / (R * R) * 1.6;
  let rimPath = '';
  for (let i = 1; i <= N; i++) rimPath += ` Q${P((rx(i - 1) + rx(i)) / 2, ry((rx(i - 1) + rx(i)) / 2) - 1.4)} ${P(rx(i), ry(rx(i)))}`;
  const under = `M${P(rx(0), ry(rx(0)))}${rimPath} Q${P(0, rim + 9)} ${P(rx(0), ry(rx(0)))} Z`;
  const ribsUnder = Array.from({ length: N + 1 }, (_, i) => `M${P(rx(i), ry(rx(i)))} L${P(0, rim + 6)}`).join(' ');
  const cone = `M${P(rx(N), ry(rx(N)))} Q${P(R * 0.55, apex + 8)} ${P(0, apex)} Q${P(-R * 0.55, apex + 8)} ${P(rx(0), ry(rx(0)))}${rimPath} Z`;
  const ribsTop = Array.from({ length: N - 1 }, (_, i) => `M${P(rx(i + 1) * 0.12, apex + 2)} L${P(rx(i + 1), ry(rx(i + 1)))}`).join(' ');
  return `<defs><clipPath id="g-wagasa"><path d="${cone}"/></clipPath></defs>
  ${L(`M${P(0, -12)} L${P(0, -60)}`, '#c9a46a', 3.6)}
  <path d="${under}" fill="#241012" ${O}/>
  ${S(ribsUnder, '#c9a46a', 0.9, 0.9)}
  <path d="${cone}" fill="#1c181c" ${O}/>
  <g clip-path="url(#g-wagasa)">
    ${S(`M${P(-R, -56)} Q${P(0, -66.4)} ${P(R, -56)}`, '#c22e36', 9)}
    ${S(`M${P(-R, -52.2)} Q${P(0, -62.6)} ${P(R, -52.2)}`, '#efe4d2', 1.6)}
    ${S(ribsTop, '#000000', 0.9, 0.5)}
    ${S(`M${P(-6, apex + 4)} Q${P(-18, apex + 9)} ${P(-28, apex + 18)}`, '#ffffff', 3.4, 0.25)}
  </g>
  <path d="M${P(-5.4, apex + 3)} L${P(5.4, apex + 3)} L${P(2.2, apex - 3)} L${P(-2.2, apex - 3)} Z" fill="#16121a" ${T}/>
  ${S(`M${P(-4.4, apex + 1.4)} L${P(4.4, apex + 1.4)}`, '#ffd35c', 1.5)}
  <rect x="${f(ox - 2.4 * s)}" y="${f(oy - 12 * s)}" width="${f(4.8 * s)}" height="${f(12 * s)}" rx="2" fill="#efe6d2" ${T}/>
  ${[0, 1, 2, 3].map((k) => `<path d="M${P(-2.4, -11.4 + k * 2.8)} L${P(0, -10 + k * 2.8)} L${P(2.4, -11.4 + k * 2.8)} L${P(2.4, -10 + k * 2.8)} L${P(0, -8.6 + k * 2.8)} L${P(-2.4, -10 + k * 2.8)} Z" fill="#16121a"/>`).join('')}
  <rect x="${f(ox - 3.8 * s)}" y="${f(oy - 13.8 * s)}" width="${f(7.6 * s)}" height="${f(2 * s)}" rx="1" fill="url(#g-gold)" ${T}/>`;
})();

// 26 Big Juno (Nov 29): a frag grenade, olive with its grooves, the gold lever, the pin's ring pulled out on a scrap of fuse cord.
ICON[26] = `<ellipse cx="60" cy="74" rx="30" ry="38" fill="#3d4a33" ${O}/>
  ${S('M32 58 Q60 66 88 58', '#141a10', 2.2, 0.7)}${S('M30 76 Q60 85 90 76', '#141a10', 2.2, 0.7)}${S('M34 94 Q60 101 86 94', '#141a10', 2.2, 0.7)}${S('M60 37 V111', '#141a10', 2, 0.6)}
  ${H('M42 52 Q46 44 54 41', 3, 0.35)}
  <rect x="48" y="24" width="24" height="16" rx="3" fill="#2a2c33" ${T}/>
  <path d="M70 26 L92 34 L90 84 L82 86 L80 44 L68 38 Z" fill="url(#g-gold)" ${T}/>
  <circle cx="40" cy="24" r="11" fill="none" stroke="${K}" stroke-width="8"/><circle cx="40" cy="24" r="11" fill="none" stroke="url(#g-gold)" stroke-width="4"/>
  ${L('M30 30 Q16 44 22 60 Q26 70 14 80', '#7a5a3a', 2.4)}
  ${glint(96, 30, 7)}`;

const CHAIN = Array.from({ length: 7 }, (_, i) => {
  const x = 4 + i * 20, y = 24 + i * 14, r = i % 2 ? -55 : 35;
  return `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" transform="rotate(${r} ${x} ${y})" fill="none" stroke="${K}" stroke-width="9"/><ellipse cx="${x}" cy="${y}" rx="11" ry="6" transform="rotate(${r} ${x} ${y})" fill="none" stroke="url(#g-iron)" stroke-width="4.5"/>`;
}).join('');
const LOCK = `${L('M52 60 V48 a12 12 0 0 1 24 0 V60', '#c3c7cf', 5)}<rect x="44" y="58" width="40" height="32" rx="5" fill="url(#g-gold)" ${O}/><circle cx="64" cy="71" r="4" fill="${K}"/><path d="M62 72 h4 l1 9 h-6Z" fill="${K}"/>`;

// [hero, gear name, skill, cooldown, roles, what it does, line]. Same order as HEROES.
export const GEAR = [
  ['Sniper', 'Parker’s Long Rifle', 'Long Shot', '25 s', ['Gun'], 'Five heavy rifle rounds that shove twice as far. You fade almost out of sight while you hold it.', 'Parker’s own. Five rounds. He never needed a sixth.'],
  ['Ken the Trapper', 'The Hunter’s Snare', 'Snare Net', '15 s', ['Control'], 'A long-range net. The first enemy caught can’t run or jump for 1.5 s, but can still be pushed.', 'Ken tied every knot himself.'],
  ['Kalpe the Ninja', 'The Swap Log', 'Smoke Step', '20 s after the log', ['Escape'], 'Leave a log, then press again within 7 s, inside its circle, to swap back to it. Breaks a net and arms 3 big shurikens.', 'Leave it behind. Come back to it.'],
  ['Sprinter', 'The Overdrive Coil', 'Overdrive', '25 s', ['Speed', 'Gun'], 'Run half again as fast for 6 s and draw an arc gun with 5 shots that reaches across the map.', 'Built for a man who never waits.'],
  ['Shifter', 'The Shrinking Draught', 'Shrink', '20 s', ['Dodge'], 'Shrink and run a little faster for 5 s. Shots fired from your own floor fly over your head.', 'One sip. Less to hit.'],
  ['Santa', 'The Last Gift', 'Gift Bomb', '15 s', ['Push'], 'Toss a gift in front of you. After 1.1 s it bursts with a huge sideways shove on every enemy near it.', 'Open it from a distance.'],
  ['Calli', 'The Ink Well', 'Ink Tide', '25 s', ['Control'], 'A tall ink wave that slows and nearly blinds for 3 s. Landing it makes you a fast shadow for 3 s.', 'One drop darkens a room.'],
  ['Aquilles', 'The Bronze Guard', 'Bronze Guard', '20 s', ['Guard', 'Gun'], 'Raise the shield for 4 s and fire the spear as a gun. Bullets, blasts, nets and hooks stop. Touching you shoves back.', 'Nothing passes.'],
  ['Illusionist', 'The Half Mask', 'Double Trouble', '20 s', ['Decoy'], 'Two copies of you run around firing weak shots for 5 s. One hit from anything and a copy vanishes.', 'Which one is real?'],
  ['Emman the Poacher', 'The Iron Jaw', 'Bear Trap', '15 s', ['Trap'], 'Toss a trap onto a platform. It holds the first enemy for 0.8 s, then slows them. Up to 3 stay out.', 'It has waited longer than you.'],
  ['Harry the Angler', 'The Angler’s Reel', 'Reel In', '20 s', ['Pull'], 'A fast, long hook drags the first enemy to just behind you and stuns them for 0.8 s.', 'Everything comes to the line.'],
  ['William the Mechanic', 'Greg’s Collar', 'Good Dog', '25 s', ['Summon'], 'Greg goes after the nearest enemy for 15 s and shoves them every 1.5 s. Five shots bring him down.', 'He comes when called.'],
  ['Bourbon', 'The Moss Stone', 'Earth Wall', '15 s', ['Wall'], 'A wall of earth for 10 s. It stops players and bullets, holds your weight and takes 10 shots.', 'Older than the grove.'],
  ['Rime', 'The Storm Horn', 'Whiteout', '25 s', ['Push', 'Control'], 'A slow blizzard rolls forward for 4 s, throwing back and slowing anyone it reaches, again and again.', 'Blow once. Winter answers.'],
  ['Tether', 'The Silk Spool', 'Zip Line', '20 s', ['Reach'], 'Web the nearest enemy wherever they are and zip to them. They’re webbed and slowed for 1 s.', 'However far they run.'],
  ['Shade', 'The Hush Bomb', 'Vanish', '25 s', ['Stealth'], 'Smoke, then invisible for 6 s. You fire a slow candle-snuff bolt that hits harder than a sniper round, and it shows you.', 'Seen once. Then not.'],
  ['Seedea', 'The Tide Shell', 'Rising Tide', '20 s', ['Wall', 'Push'], 'A floor-to-sky waterfall for 7 s. No bullet gets through. Anyone near is carried up in a bubble and thrown out.', 'The sea keeps its promises.'],
  ['Cassio', 'The Road King’s Key', 'Road King', '25 s', ['Speed'], 'Ride the bike almost twice as fast for 8 s. Press again to hurl it: whoever it hits is stunned for 1.5 s.', 'The bike is never far.'],
  ['Dextar', 'The Marked Blade', 'Marked Blade', '20 s', ['Teleport'], 'A huge knife crosses the map and marks the first enemy. Press again within 5 s to appear behind them and stun them.', 'Where it lands, he follows.'],
  ['VI', 'The Vortex Charge', 'Mind Vortex', '20 s', ['Pull'], 'A grenade opens a huge vortex on the floor that drags enemies in and slows them for 2 s. A dash breaks free.', 'Everything falls inward.'],
  ['Mae the Canopy', 'Mae’s Umbrella', 'Canopy Step', '20 s', ['Push', 'Recovery'], 'Plant the umbrella for 7 s. Enemies who walk into it are shoved. Press again inside its circle to land on it, even from a fall.', 'Rain or not, she lands.'],
];
// Big Juno's grenades (Nov 29): the first gear, in MAFIA's slot. Name and line mine.
GEAR[26] = ['Big Juno', 'Juno’s Grenades', 'Frag Grenade', '12 s', ['Push'], 'Lob a grenade that bounces, then bursts and throws everyone near it, you too. A shot sets one off where it is.', 'He made every one himself.'];

let installed = false;
export function installGear() {
  if (installed) return;
  installed = true;
  const lib = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  lib.setAttribute('width', '0');
  lib.setAttribute('height', '0');
  lib.setAttribute('aria-hidden', 'true');
  lib.style.position = 'absolute';
  lib.innerHTML =
    `<defs>${DEFS}</defs>` +
    ICON.map((s, i) => `<symbol id="gear-${i}" viewBox="0 0 128 128">${s}</symbol>`).join('') +
    `<symbol id="gear-chain" viewBox="0 0 128 128">${CHAIN}</symbol><symbol id="gear-lock" viewBox="0 0 128 128">${LOCK}</symbol>`;
  document.body.prepend(lib);
}

// One hero's gear as markup. Draws nothing until installGear() has run.
export const gearIcon = (h) => `<svg class="gear-svg" viewBox="0 0 128 128" aria-hidden="true"><use href="#gear-${h}"/></svg>`;
export const chainIcon = () => '<svg class="gear-svg" viewBox="0 0 128 128" aria-hidden="true"><use href="#gear-chain"/></svg>';
export const lockIcon = () => '<svg class="gear-svg" viewBox="0 0 128 128" aria-hidden="true"><use href="#gear-lock"/></svg>';
