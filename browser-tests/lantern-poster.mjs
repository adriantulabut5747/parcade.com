// Lantern Row poster: paints the "Lantern Basin" town at night as SVG, plus crops and two concept thumbnails.
import fs from 'fs';
const OUT = process.argv[2] || '.';
let seed = 11;
const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = (a, b) => a + (b - a) * rnd();
const f = n => Math.round(n * 10) / 10;
let S = [];
const P = s => S.push(s);
const lights = []; // for reflections
let clipN = 0;

const W = 480; // water line
const C = {
  lac: '#24160f', lac2: '#33201a', beam: '#160d09', wood: '#5a3e28', plank: '#7a5a3c', plankTop: '#9a7650',
  tile: '#1b2230', tileHi: '#3f4b63', plaster: '#b4ad9c', plasterSh: '#8d8778', namako: '#262a31',
  shoji: '#f2d28e', shojiDim: '#6e5434', kumiko: '#a07a44', stone: '#454a54', stoneDk: '#30343c', stoneTop: '#8a8f98', stoneHi: '#a9adb4',
  gold: '#c9a24a', red: '#c8462e', cream: '#efe6d2', leaf: '#1b2c22', leafHi: '#2d4635', ink: '#0b0f17'
};

const DEFS = `<defs>
<linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050a15"/><stop offset=".55" stop-color="#0c1730"/><stop offset="1" stop-color="#16243f"/></linearGradient>
<linearGradient id="gWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10283a"/><stop offset="1" stop-color="#04090e"/></linearGradient>
<linearGradient id="gFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#142a3c"/><stop offset="1" stop-color="#0a1824"/></linearGradient>
<linearGradient id="gFall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8d4dc"/><stop offset="1" stop-color="#7f97a6"/></linearGradient>
<linearGradient id="gCave" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07080b"/><stop offset="1" stop-color="#2a1a0c"/></linearGradient>
<radialGradient id="gW"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".75"/><stop offset=".35" stop-color="#f0b65e" stop-opacity=".28"/><stop offset="1" stop-color="#f0b65e" stop-opacity="0"/></radialGradient>
<radialGradient id="gR"><stop offset="0" stop-color="#ff9a6a" stop-opacity=".7"/><stop offset=".4" stop-color="#c8462e" stop-opacity=".25"/><stop offset="1" stop-color="#c8462e" stop-opacity="0"/></radialGradient>
<radialGradient id="gMoon"><stop offset="0" stop-color="#efe6d2" stop-opacity=".35"/><stop offset="1" stop-color="#efe6d2" stop-opacity="0"/></radialGradient>
<radialGradient id="gPool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf80" stop-opacity=".45"/><stop offset="1" stop-color="#ffcf80" stop-opacity="0"/></radialGradient>
<pattern id="pFlag" width="64" height="24" patternUnits="userSpaceOnUse"><rect width="64" height="24" fill="#7d828b"/><path d="M0 12H64M22 0V12M50 12V24M8 12V24" stroke="#5d626b" stroke-width="2"/></pattern>
<pattern id="pCourse" width="90" height="34" patternUnits="userSpaceOnUse"><rect width="90" height="34" fill="${C.stone}"/><path d="M0 17H90M30 0V17M75 17V34M12 17V34" stroke="${C.stoneDk}" stroke-width="3"/></pattern>
<pattern id="pIshi" width="70" height="40" patternUnits="userSpaceOnUse"><rect width="70" height="40" fill="#3f444d"/><path d="M0 20Q18 14 35 20T70 20M0 40Q18 34 35 40T70 40M20 0L24 20M52 20L48 40" stroke="#2a2e35" stroke-width="3" fill="none"/></pattern>
<pattern id="pPlank" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="${C.plankTop}"/><path d="M0 10H40M14 0V10M32 10V20" stroke="#6a4c30" stroke-width="2"/></pattern>
<pattern id="pNamako" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="${C.namako}"/><path d="M0 0L24 24M24 0L0 24" stroke="#c9c2b0" stroke-width="3"/></pattern>
<pattern id="pKoshi" width="7" height="10" patternUnits="userSpaceOnUse"><rect width="7" height="10" fill="#3d2618"/><rect width="2.5" height="10" fill="#190e08"/></pattern>
</defs>`;

// ---------- primitives ----------
function glow(x, y, r, kind = 'gW', op = 1, reflect = true) {
  P(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${kind})" opacity="${op}"/>`);
  if (reflect) lights.push({ x, y, r, kind });
}
function chochin(x, y, s = 1, col = C.red, hang = 18) {
  glow(x, y, 70 * s, col === C.red ? 'gR' : 'gW', 1);
  P(`<path d="M${f(x)} ${f(y - 14 * s - hang)}V${f(y - 14 * s)}" stroke="#111" stroke-width="2"/>`);
  P(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(10 * s)}" ry="${f(14 * s)}" fill="${col}"/>`);
  P(`<ellipse cx="${f(x - 3 * s)}" cy="${f(y - 2 * s)}" rx="${f(4 * s)}" ry="${f(9 * s)}" fill="#ffd8a0" opacity=".55"/>`);
  P(`<rect x="${f(x - 6 * s)}" y="${f(y - 16 * s)}" width="${f(12 * s)}" height="${f(4 * s)}" fill="#111"/><rect x="${f(x - 6 * s)}" y="${f(y + 12 * s)}" width="${f(12 * s)}" height="${f(4 * s)}" fill="#111"/>`);
}
function toro(x, y, s = 1) { // stone lantern standing on y
  glow(x, y - 52 * s, 60 * s);
  P(`<path d="M${f(x - 7 * s)} ${f(y)}h${f(14 * s)}l-3 ${f(-30 * s)}h${f(-8 * s)}z" fill="#5c616b"/>`);
  P(`<rect x="${f(x - 14 * s)}" y="${f(y - 34 * s)}" width="${f(28 * s)}" height="${f(6 * s)}" fill="#6a707a"/>`);
  P(`<rect x="${f(x - 10 * s)}" y="${f(y - 58 * s)}" width="${f(20 * s)}" height="${f(24 * s)}" fill="#5c616b"/><rect x="${f(x - 6 * s)}" y="${f(y - 54 * s)}" width="${f(12 * s)}" height="${f(14 * s)}" fill="#ffd890"/>`);
  P(`<path d="M${f(x - 20 * s)} ${f(y - 58 * s)}Q${f(x)} ${f(y - 76 * s)} ${f(x + 20 * s)} ${f(y - 58 * s)}z" fill="#6a707a"/><circle cx="${f(x)}" cy="${f(y - 72 * s)}" r="${f(4 * s)}" fill="#6a707a"/>`);
}
function lampPost(x, y) { // gas-lamp style post on a floor
  glow(x, y - 92, 90);
  P(`<rect x="${f(x - 2.5)}" y="${f(y - 86)}" width="5" height="86" fill="#141414"/><path d="M${f(x - 11)} ${f(y - 86)}h22l-4 -20h-14z" fill="#ffe0a0" stroke="#141414" stroke-width="3"/><path d="M${f(x - 14)} ${f(y - 106)}h28l-14 -10z" fill="#141414"/>`);
}
function pool(x, y, w, op = 1) { P(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="${f(w * 0.16)}" fill="url(#gPool)" opacity="${op}"/>`); }

function roof(x, y, w, h, over = 26, fill = C.tile, ribs = true) { // concave Japanese roof, eave line at y
  const id = 'c' + (clipN++);
  const d = `M${f(x - over)} ${f(y - 8)}Q${f(x + w * 0.12)} ${f(y - h * 0.18)} ${f(x + w * 0.27)} ${f(y - h)}L${f(x + w * 0.73)} ${f(y - h)}Q${f(x + w * 0.88)} ${f(y - h * 0.18)} ${f(x + w + over)} ${f(y - 8)}Q${f(x + w / 2)} ${f(y + 6)} ${f(x - over)} ${f(y - 8)}Z`;
  P(`<path d="${d}" fill="${fill}"/>`);
  if (ribs && w > 60) {
    P(`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})" stroke="#11161f" stroke-width="3">`);
    for (let i = x - over + 10; i < x + w + over; i += 13) P(`<path d="M${f(i)} ${f(y + 4)}L${f(x + w / 2 + (i - x - w / 2) * 0.45)} ${f(y - h)}"/>`);
    P(`</g>`);
  }
  P(`<path d="M${f(x - over)} ${f(y - 8)}Q${f(x + w * 0.12)} ${f(y - h * 0.18)} ${f(x + w * 0.27)} ${f(y - h)}L${f(x + w * 0.73)} ${f(y - h)}Q${f(x + w * 0.88)} ${f(y - h * 0.18)} ${f(x + w + over)} ${f(y - 8)}" fill="none" stroke="${C.tileHi}" stroke-width="3"/>`);
  P(`<rect x="${f(x + w * 0.25)}" y="${f(y - h - 7)}" width="${f(w * 0.5)}" height="9" rx="3" fill="#10141c"/>`);
  P(`<path d="M${f(x + w * 0.25 - 6)} ${f(y - h - 2)}q2 -14 10 -12M${f(x + w * 0.75 + 6)} ${f(y - h - 2)}q-2 -14 -10 -12" stroke="#10141c" stroke-width="6" fill="none"/>`);
  P(`<path d="M${f(x - over + 4)} ${f(y - 4)}Q${f(x + w / 2)} ${f(y + 9)} ${f(x + w + over - 4)} ${f(y - 4)}" stroke="#0a0d13" stroke-width="5" fill="none"/>`);
}
function hisashi(x, y, w, over = 14) { // little eave between storeys
  P(`<path d="M${f(x - over)} ${f(y + 4)}L${f(x + 4)} ${f(y - 16)}H${f(x + w - 4)}L${f(x + w + over)} ${f(y + 4)}Q${f(x + w / 2)} ${f(y + 8)} ${f(x - over)} ${f(y + 4)}z" fill="${C.tile}"/>`);
  P(`<path d="M${f(x - over)} ${f(y + 3)}L${f(x + 4)} ${f(y - 15)}H${f(x + w - 4)}L${f(x + w + over)} ${f(y + 3)}" stroke="${C.tileHi}" stroke-width="2.5" fill="none"/>`);
}
function win(x, y, w, h, lit, kind = 'shoji') { // one window of a kind; nobody drawn behind the paper
  const paper = lit ? C.shoji : C.shojiDim, warm = lit ? '#ffcf80' : '#2a2420', ink = lit ? C.kumiko : '#3a2a1a';
  if (lit) lights.push({ x: x + w / 2, y: y + h / 2, r: w, kind: 'gW' });
  const frame = () => P(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="none" stroke="${C.beam}" stroke-width="4"/>`);
  if (kind === 'mushiko') { // plastered slats: a white panel with rounded slots, light coming through
    const n = Math.max(3, Math.round((w - 12) / 13)), sp = (w - 12) / n; let d = '';
    for (let i = 0; i < n; i++) d += `<rect x="${f(x + 6 + i * sp + sp / 2 - 3)}" y="${f(y + 8)}" width="6" height="${f(h - 16)}" rx="3" fill="${warm}"/>`;
    P(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${C.plaster}"/><rect x="${f(x + w - 8)}" y="${f(y)}" width="8" height="${f(h)}" fill="${C.plasterSh}"/>${d}`); return;
  }
  if (kind === 'koshi') { // fine upper lattice: thin slats over a warm room
    let d = ''; for (let px = x + 3; px < x + w; px += 6) d += `M${f(px)} ${f(y)}V${f(y + h)}`;
    P(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${warm}"/><path d="${d}" stroke="#3a2618" stroke-width="3.5"/><path d="M${f(x)} ${f(y + h * 0.3)}H${f(x + w)}" stroke="${C.beam}" stroke-width="3"/>`); frame(); return;
  }
  if (kind === 'maru' || kind === 'kato') { // a round or a bell-shaped window set in plaster
    const cx = x + w / 2, r = Math.min(w, h) / 2 - 5, cy = y + h / 2;
    P(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${C.plaster}"/><rect x="${f(x + w - 8)}" y="${f(y)}" width="8" height="${f(h)}" fill="${C.plasterSh}"/>`);
    if (kind === 'maru') {
      let d = ''; for (const dx of [-r / 3, r / 3]) { const c = Math.sqrt(r * r - dx * dx); d += `M${f(cx + dx)} ${f(cy - c)}V${f(cy + c)}`; } d += `M${f(cx - r)} ${f(cy)}H${f(cx + r)}`;
      P(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${paper}"/><path d="${d}" stroke="${ink}" stroke-width="1.5"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="none" stroke="${C.beam}" stroke-width="5"/>`);
    } else {
      const bw = Math.min(w - 14, r * 1.7), L = cx - bw / 2, Rr = cx + bw / 2, b = y + h - 5;
      const path = `M${f(L - 6)} ${f(b)}Q${f(L)} ${f(b - 4)} ${f(L)} ${f(y + h * 0.5)}Q${f(L)} ${f(y + 7)} ${f(cx)} ${f(y + 5)}Q${f(Rr)} ${f(y + 7)} ${f(Rr)} ${f(y + h * 0.5)}Q${f(Rr)} ${f(b - 4)} ${f(Rr + 6)} ${f(b)}z`;
      P(`<path d="${path}" fill="${paper}"/><path d="M${f(cx - bw / 4)} ${f(y + 12)}V${f(b)}M${f(cx)} ${f(y + 6)}V${f(b)}M${f(cx + bw / 4)} ${f(y + 12)}V${f(b)}" stroke="${ink}" stroke-width="1.5"/><path d="${path}" fill="none" stroke="${C.beam}" stroke-width="4"/>`);
    }
    return;
  }
  P(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${paper}"/>`);
  let d = '';
  if (kind === 'yoko') { for (let yy = y + 6; yy < y + h; yy += 7) d += `M${f(x)} ${f(yy)}H${f(x + w)}`; d += `M${f(x + w / 3)} ${f(y)}V${f(y + h)}M${f(x + 2 * w / 3)} ${f(y)}V${f(y + h)}`; }
  else { const cols = Math.max(2, Math.round(w / 26)), rows = Math.max(1, Math.round(h / 34)); for (let i = 1; i < cols; i++) d += `M${f(x + w * i / cols)} ${f(y)}V${f(y + h)}`; for (let j = 1; j < rows; j++) d += `M${f(x)} ${f(y + h * j / rows)}H${f(x + w)}`; }
  P(`<path d="${d}" stroke="${ink}" stroke-width="1.5"/>`);
  if (kind === 'shoji' && h > 40) P(`<rect x="${f(x)}" y="${f(y + h * 0.78)}" width="${f(w)}" height="${f(h * 0.22)}" fill="#5a3a24"/>`); // the wooden kick panel
  if (kind === 'sudare') { // a bamboo blind let half down
    const bh = h * (0.35 + rnd() * 0.3); let b = ''; for (let yy = y + 3; yy < y + bh; yy += 4) b += `M${f(x)} ${f(yy)}H${f(x + w)}`;
    P(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(bh)}" fill="#9a7a48"/><path d="${b}" stroke="#6a5030" stroke-width="1.2"/><rect x="${f(x - 2)}" y="${f(y + bh - 3)}" width="${f(w + 4)}" height="4" fill="#5a4020"/>`);
  }
  if (kind === 'amado') { // a wooden storm shutter slid part way
    const sw = w * (0.4 + rnd() * 0.3), left = rnd() < 0.5, sx = left ? x : x + w - sw; let p = ''; for (let px = sx + 10; px < sx + sw; px += 12) p += `M${f(px)} ${f(y)}V${f(y + h)}`;
    P(`<rect x="${f(sx)}" y="${f(y)}" width="${f(sw)}" height="${f(h)}" fill="#4a3222"/><path d="${p}" stroke="#3a2618" stroke-width="2"/><path d="M${f(left ? sx + sw : sx)} ${f(y)}V${f(y + h)}" stroke="#7a5638" stroke-width="2.5"/>`);
  }
  frame();
}
const ACC = [];
const WIN_KINDS = ['shoji', 'yoko', 'sudare', 'amado', 'koshi'];
function noren(x, y, w, col) {
  const n = Math.max(2, Math.round(w / 18));
  for (let i = 0; i < n; i++) P(`<rect x="${f(x + i * w / n + 1)}" y="${f(y)}" width="${f(w / n - 2)}" height="34" fill="${col}"/>`);
  P(`<rect x="${f(x)}" y="${f(y - 4)}" width="${f(w)}" height="5" fill="#111"/><circle cx="${f(x + w / 2)}" cy="${f(y + 15)}" r="7" fill="none" stroke="${C.cream}" stroke-width="2.5"/>`);
}
function person(x, y, col = '#2c4a6e', s = 1, opts = {}) { // 52 tall at s=1: kimono, sleeves, obi, rim light
  const h = 52 * s, k = Math.abs(Math.round(x * 7 + y * 3)) % 4, foe = col === '#7a1e18' || col === '#6e2a22';
  const obi = foe ? '#1a1410' : ['#c9a24a', '#8e2a22', '#e8dcc0', '#2c6e6a'][col === '#c9a24a' && k === 0 ? 1 : k];
  const sy = y - h * 0.6, hy = y - h * 0.8;
  P(`<path d="M${f(x - 11 * s)} ${f(y)}L${f(x - 9 * s)} ${f(sy)}Q${f(x)} ${f(y - h * 0.7)} ${f(x + 9 * s)} ${f(sy)}L${f(x + 11 * s)} ${f(y)}z" fill="${col}"/>`);
  P(`<path d="M${f(x - 9 * s)} ${f(sy)}L${f(x - 15 * s)} ${f(y - h * 0.34)}Q${f(x - 12 * s)} ${f(y - h * 0.3)} ${f(x - 8 * s)} ${f(y - h * 0.34)}zM${f(x + 9 * s)} ${f(sy)}L${f(x + 15 * s)} ${f(y - h * 0.34)}Q${f(x + 12 * s)} ${f(y - h * 0.3)} ${f(x + 8 * s)} ${f(y - h * 0.34)}z" fill="${col}"/><path d="M${f(x - 9 * s)} ${f(sy)}L${f(x - 15 * s)} ${f(y - h * 0.34)}Q${f(x - 12 * s)} ${f(y - h * 0.3)} ${f(x - 8 * s)} ${f(y - h * 0.34)}z" fill="#000" opacity=".25"/>`);
  P(`<path d="M${f(x - 5 * s)} ${f(y - h * 0.64)}L${f(x + 1 * s)} ${f(y - h * 0.48)}M${f(x + 5 * s)} ${f(y - h * 0.64)}L${f(x)} ${f(y - h * 0.52)}" stroke="${foe ? '#2a1a14' : '#e8dcc0'}" stroke-width="${f(2.4 * s)}" fill="none"/>`);
  P(`<rect x="${f(x - 9.6 * s)}" y="${f(y - h * 0.43)}" width="${f(19.2 * s)}" height="${f(6 * s)}" fill="${obi}"/><path d="M${f(x + 2 * s)} ${f(y - h * 0.37)}L${f(x + 3.5 * s)} ${f(y - 2)}" stroke="#000" stroke-width="${f(1.6 * s)}" opacity=".3"/>`);
  P(`<path d="M${f(x + 9 * s)} ${f(sy)}L${f(x + 11 * s)} ${f(y - 1)}" stroke="#ffcf80" stroke-width="${f(2 * s)}" opacity=".45"/><path d="M${f(x - 7 * s)} ${f(y)}h${f(5 * s)}M${f(x + 2 * s)} ${f(y)}h${f(5 * s)}" stroke="#1a1410" stroke-width="${f(3 * s)}"/>`);
  if (foe) {
    P(`<path d="M${f(x - 10 * s)} ${f(hy + 4 * s)}Q${f(x - 10 * s)} ${f(hy - 11 * s)} ${f(x)} ${f(hy - 11 * s)}Q${f(x + 10 * s)} ${f(hy - 11 * s)} ${f(x + 10 * s)} ${f(hy + 4 * s)}L${f(x + 8 * s)} ${f(sy + 2)}H${f(x - 8 * s)}z" fill="#0e0c0b"/><rect x="${f(x - 6.5 * s)}" y="${f(hy - 2.5 * s)}" width="${f(13 * s)}" height="${f(4 * s)}" rx="${f(2 * s)}" fill="#d8d0c0"/><path d="M${f(x - 3 * s)} ${f(hy - 0.5 * s)}h${f(1.6 * s)}M${f(x + 1.4 * s)} ${f(hy - 0.5 * s)}h${f(1.6 * s)}" stroke="#0e0c0b" stroke-width="${f(1.6 * s)}"/>`);
  } else {
    P(`<circle cx="${f(x)}" cy="${f(hy)}" r="${f(8.5 * s)}" fill="#1a1410"/><path d="M${f(x + 5 * s)} ${f(hy - 6 * s)}A${f(8.5 * s)} ${f(8.5 * s)} 0 0 1 ${f(x + 8 * s)} ${f(hy + 3 * s)}" stroke="#ffcf80" stroke-width="${f(1.6 * s)}" fill="none" opacity=".4"/>`);
    if (k === 3) P(`<path d="M${f(x - 17 * s)} ${f(hy - 3 * s)}L${f(x)} ${f(hy - 13 * s)}L${f(x + 17 * s)} ${f(hy - 3 * s)}z" fill="#8a6a3c"/><path d="M${f(x - 17 * s)} ${f(hy - 3 * s)}H${f(x + 17 * s)}" stroke="#5a4020" stroke-width="${f(1.6 * s)}"/>`);
    else if (k === 1) P(`<circle cx="${f(x - 2 * s)}" cy="${f(hy - 9 * s)}" r="${f(4.5 * s)}" fill="#1a1410"/><path d="M${f(x + 1 * s)} ${f(hy - 11 * s)}l${f(6 * s)} ${f(-3 * s)}" stroke="${C.gold}" stroke-width="${f(1.4 * s)}"/>`);
    else P(`<rect x="${f(x - 2 * s)}" y="${f(hy - 12 * s)}" width="${f(4 * s)}" height="${f(5 * s)}" rx="${f(1.5 * s)}" fill="#1a1410"/>`);
    if (k === 2 && !opts.lamp) P(`<path d="M${f(x - 15 * s)} ${f(y - h * 0.34)}l${f(-6 * s)} ${f(-9 * s)}a${f(9 * s)} ${f(9 * s)} 0 0 1 ${f(10 * s)} ${f(-2 * s)}z" fill="${obi}" opacity=".9"/>`); // a fan
  }
  if (opts.lamp) { chochin(x + 16 * s, y - h * 0.45, 0.55 * s, C.cream, 6); }
  if (opts.pole) P(`<path d="M${f(x + 6 * s)} ${f(y - h * 0.6)}L${f(x + 40 * s)} ${f(y - h * 1.6)}" stroke="#3a2a1a" stroke-width="3"/>`);
}
function cat(x, y) { P(`<path d="M${f(x)} ${f(y)}q2 -12 10 -12h12q6 0 6 -6l3 -5 2 6q2 8 -6 10q-2 7 -4 7zM${f(x)} ${f(y - 2)}q-10 -2 -8 -14" fill="#16110d" stroke="#16110d" stroke-width="2"/>`); }
function heron(x, y) { P(`<path d="M${f(x)} ${f(y)}v-24M${f(x + 6)} ${f(y)}v-24" stroke="#c7ccd2" stroke-width="2"/><path d="M${f(x - 14)} ${f(y - 24)}q10 -18 28 -8q-8 8 -26 8zM${f(x + 12)} ${f(y - 30)}q4 -20 -4 -28q10 -2 12 4l14 2-14 3q-2 8 0 19" fill="#c7ccd2"/>`); }
function boat(x, y, w, lit = true, op = 1) {
  P(`<g opacity="${op}"><path d="M${f(x)} ${f(y - 14)}Q${f(x + w * 0.1)} ${f(y + 6)} ${f(x + w * 0.3)} ${f(y + 6)}H${f(x + w * 0.85)}Q${f(x + w)} ${f(y + 2)} ${f(x + w + 8)} ${f(y - 18)}L${f(x + w * 0.9)} ${f(y - 10)}H${f(x + 8)}z" fill="#2a1a10"/><path d="M${f(x + 8)} ${f(y - 11)}H${f(x + w * 0.9)}" stroke="#7a5a3c" stroke-width="3"/></g>`);
  if (lit) chochin(x + w - 4, y - 34, 0.6, C.cream, 10);
}
function trunk(x, y, h, wd, bend = 0) { P(`<path d="M${f(x - wd)} ${f(y)}Q${f(x - wd * 0.6 + bend)} ${f(y - h * 0.5)} ${f(x - wd * 0.3 + bend)} ${f(y - h)}H${f(x + wd * 0.3 + bend)}Q${f(x + wd * 0.6 + bend)} ${f(y - h * 0.5)} ${f(x + wd)} ${f(y)}z" fill="#2a1c14"/>`); }
function crown(cx, cy, rx, ry, cols, n = 14) {
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd());
    P(`<ellipse cx="${f(cx + Math.cos(a) * rx * rr * 0.8)}" cy="${f(cy + Math.sin(a) * ry * rr * 0.8)}" rx="${f(rx * R(0.3, 0.5))}" ry="${f(ry * R(0.28, 0.45))}" fill="${cols[i % cols.length]}"/>`);
  }
}
function ginkgo(x, y, s = 1) {
  trunk(x, y, 300 * s, 22 * s, 6);
  P(`<path d="M${f(x)} ${f(y - 180 * s)}q-80 -40 -140 -30M${f(x + 4)} ${f(y - 220 * s)}q70 -50 150 -40" stroke="#2a1c14" stroke-width="${f(10 * s)}" fill="none"/>`);
  crown(x, y - 330 * s, 230 * s, 150 * s, ['#8f6a22', '#b8892e', '#d9b04a', '#e8c867', '#a67b28'], 26);
  for (let i = 0; i < 7; i++) chochin(x + R(-190, 190) * s, y - R(200, 300) * s, 0.8, i % 3 ? C.red : C.cream, 12);
  for (let i = 0; i < 30; i++) P(`<circle cx="${f(x + R(-260, 260) * s)}" cy="${f(y - R(-4, 40))}" r="3" fill="#d9b04a"/>`); // fallen leaves
}
function willow(x, y, s = 1) {
  trunk(x, y, 150 * s, 12 * s, 10);
  crown(x + 10, y - 170 * s, 90 * s, 50 * s, ['#1e3326', '#2a4532', '#1a2b20'], 8);
  let d = '';
  for (let i = 0; i < 26; i++) { const sx = x + R(-90, 100) * s, sy = y - R(140, 190) * s; d += `M${f(sx)} ${f(sy)}q${f(R(-8, 8))} ${f(60 * s)} ${f(R(-10, 6))} ${f(R(90, 150) * s)}`; }
  P(`<path d="${d}" stroke="#355a40" stroke-width="3" fill="none" opacity=".9"/>`);
}
function pine(x, y, s = 1) {
  P(`<path d="M${f(x - 10 * s)} ${f(y)}C${f(x - 4 * s)} ${f(y - 70 * s)} ${f(x + 40 * s)} ${f(y - 90 * s)} ${f(x + 20 * s)} ${f(y - 160 * s)}L${f(x + 30 * s)} ${f(y - 160 * s)}C${f(x + 54 * s)} ${f(y - 90 * s)} ${f(x + 10 * s)} ${f(y - 70 * s)} ${f(x + 10 * s)} ${f(y)}z" fill="#2a1c14"/>`);
  const pads = [[-40, -110, 70], [60, -140, 60], [10, -180, 80], [-30, -60, 50]];
  for (const [dx, dy, r] of pads) { P(`<ellipse cx="${f(x + dx * s)}" cy="${f(y + dy * s)}" rx="${f(r * s)}" ry="${f(r * 0.32 * s)}" fill="${C.leaf}"/><path d="M${f(x + (dx - r * 0.8) * s)} ${f(y + (dy - r * 0.12) * s)}Q${f(x + dx * s)} ${f(y + (dy - r * 0.42) * s)} ${f(x + (dx + r * 0.8) * s)} ${f(y + (dy - r * 0.12) * s)}" stroke="${C.leafHi}" stroke-width="${f(5 * s)}" fill="none"/>`); }
}
function cherry(x, y, s = 1) {
  trunk(x, y, 170 * s, 16 * s, -10);
  P(`<path d="M${f(x - 4)} ${f(y - 120 * s)}q-60 -30 -110 -10M${f(x)} ${f(y - 150 * s)}q60 -40 120 -20" stroke="#2a1c14" stroke-width="${f(8 * s)}" fill="none"/>`);
  glow(x, y - 220 * s, 230 * s, 'gMoon', 0.9, false);
  crown(x, y - 230 * s, 190 * s, 110 * s, ['#c98a99', '#e3a9b6', '#f2c4cc', '#f7d8de', '#d99aa8'], 28);
  for (let i = 0; i < 60; i++) P(`<circle cx="${f(x + R(-230, 260) * s)}" cy="${f(y - R(-2, 260) * s)}" r="${f(R(1.5, 3.5))}" fill="#f2c4cc" opacity="${f(R(0.5, 1))}"/>`);
}
function bamboo(x, y, w, h) { let d = ''; for (let i = 0; i < w / 14; i++) { const bx = x + i * 14 + R(-3, 3), bh = h * R(0.7, 1); d += `M${f(bx)} ${f(y)}V${f(y - bh)}`; } P(`<path d="${d}" stroke="#3d5f3a" stroke-width="5"/>`); for (let i = 0; i < w / 10; i++) P(`<path d="M${f(x + R(0, w))} ${f(y - R(h * 0.3, h))}l${f(R(-22, 22))} ${f(R(-6, 6))}" stroke="#4f7a48" stroke-width="5" stroke-linecap="round"/>`); }

// ---------- buildings ----------
function machiya(x, base, w, n, o = {}) { // n storeys, base = street floor y
  const H0 = 100, H = 86, top = base - H0 - (n - 1) * H;
  if (o.side) sideFace(x, top, base, w, o.side);
  P(`<rect x="${f(x)}" y="${f(top)}" width="${f(w)}" height="${f(base - top)}" fill="${o.plaster ? C.plaster : C.lac}"/>`);
  if (o.plaster) P(`<rect x="${f(x + w - 18)}" y="${f(top)}" width="18" height="${f(base - top)}" fill="${C.plasterSh}"/>`);
  P(`<rect x="${f(x - 4)}" y="${f(base - 9)}" width="${f(w + 8)}" height="9" fill="${C.stoneDk}"/><rect x="${f(x - 4)}" y="${f(base - 9)}" width="${f(w + 8)}" height="2" fill="#6a707a"/>`);
  // ground floor: koshi lattice + noren doorway with spill
  const dw = Math.min(70, w * 0.3), dx = x + (o.doorAt ?? 0.62) * (w - dw);
  if (!o.shut) {
    P(`<rect x="${f(x + 8)}" y="${f(base - H0 + 18)}" width="${f(w - 16)}" height="${f(H0 - 18)}" fill="url(#pKoshi)"/>`);
    P(`<rect x="${f(dx)}" y="${f(base - H0 + 18)}" width="${f(dw)}" height="${f(H0 - 18)}" fill="#ffcf80"/>`);
    lights.push({ x: dx + dw / 2, y: base - 40, r: 80, kind: 'gW' });
    glow(dx + dw / 2, base - 30, 110, 'gW', 0.8);
    pool(dx + dw / 2, base + 6, 110);
    noren(dx, base - H0 + 18, dw, o.noren || '#2c4a6e');
  } else {
    let d = ''; for (let yy = base - H0 + 22; yy < base; yy += 9) d += `M${f(x + 8)} ${f(yy)}H${f(x + w - 8)}`;
    P(`<rect x="${f(x + 8)}" y="${f(base - H0 + 18)}" width="${f(w - 16)}" height="${f(H0 - 18)}" fill="#2b2622"/><path d="${d}" stroke="#191512" stroke-width="3"/>`);
  }
  const sty = o.win || WIN_KINDS[rnd() * WIN_KINDS.length | 0], mush = rnd() < 0.45; let accent = n >= 3 && rnd() < 0.35 ? (rnd() < 0.5 ? 'maru' : 'kato') : null; // each house its own windows
  if (accent) { if (ACC.some(a => Math.abs(x - a.x) < 650)) accent = null; else { const near = ACC.filter(a => Math.abs(x - a.x) < 1400); if (near.some(a => a.k === accent)) accent = accent === 'maru' ? 'kato' : 'maru'; ACC.push({ x, k: accent }); } } // never on a neighbour, in any row
  for (let k = 1; k < n; k++) {
    const yb = base - H0 - (k - 1) * H;
    if (o.gal && o.gal.includes(k)) { block(x - 10, x + w + 10, yb, yb + 16, 'plank'); } else hisashi(x, yb, w, 14);
    const nw = Math.max(1, Math.round((w - 20) / 80));
    const kind = k === 1 && n >= 2 && mush && !(o.gal && o.gal.includes(k)) ? 'mushiko' : sty;
    for (let i = 0; i < nw; i++) { const ww = (w - 20) / nw; win(x + 10 + i * ww + 5, yb - H + 16, ww - 10, H - 30, o.shut ? false : rnd() < (o.lit ?? 0.7), accent && k === n - 1 && nw >= 2 && i === (nw / 2 | 0) ? accent : kind); }
    if (o.rail || k === 1 && o.balcony) { P(`<rect x="${f(x - 6)}" y="${f(yb - 26)}" width="${f(w + 12)}" height="5" fill="${C.wood}"/>`); let d = ''; for (let px = x - 4; px < x + w + 6; px += 12) d += `M${f(px)} ${f(yb - 22)}V${f(yb - 2)}`; P(`<path d="${d}" stroke="${C.wood}" stroke-width="2.5"/>`); }
  }
  roof(x, top, w, o.roofH ?? 60, 26);
  if (o.lanterns !== false && !o.shut) { chochin(x + 18, base - H0 + 6, 0.9, C.red, 6); if (w > 160) chochin(x + w - 18, base - H0 + 6, 0.9, C.red, 6); }
  return top;
}
function kura(x, base, w, h, o = {}) {
  P(`<rect x="${f(x)}" y="${f(base - h)}" width="${f(w)}" height="${f(h)}" fill="${C.plaster}"/><rect x="${f(x)}" y="${f(base - h * 0.38)}" width="${f(w)}" height="${f(h * 0.38)}" fill="url(#pNamako)"/>`);
  P(`<rect x="${f(x + w - 16)}" y="${f(base - h)}" width="16" height="${f(h)}" fill="#000" opacity=".22"/>`);
  P(`<rect x="${f(x + w / 2 - 18)}" y="${f(base - h * 0.85)}" width="36" height="30" fill="#1b1d22"/><rect x="${f(x + w / 2 - 26)}" y="${f(base - h * 0.85)}" width="9" height="30" fill="${C.plasterSh}"/><rect x="${f(x + w / 2 + 17)}" y="${f(base - h * 0.85)}" width="9" height="30" fill="${C.plasterSh}"/>`);
  if (o.crest) P(`<circle cx="${f(x + w / 2)}" cy="${f(base - h * 0.55)}" r="11" fill="none" stroke="${C.gold}" stroke-width="3"/>`);
  roof(x, base - h, w, 46, 18);
}
function sideFace(x, top, bottom, w, dir, col = '#3a2619') { // the side seen toward the screen's middle, carried back and up
  const sx = dir < 0 ? x : x + w, d = 26 * dir;
  P(`<path d="M${f(sx)} ${f(top)}L${f(sx + d)} ${f(top - 14)}V${f(bottom - 14)}L${f(sx)} ${f(bottom)}z" fill="${col}"/><path d="M${f(sx)} ${f(top - 6)}L${f(sx + d * 1.6)} ${f(top - 26)}L${f(sx + d * 1.6)} ${f(top - 12)}L${f(sx)} ${f(top + 6)}z" fill="#131925"/>`);
}
function funaya(x, w, o = {}) { // boathouse standing in the water; deck at 370 inside the bay
  const deck = 370, upper = 180, top = o.tall ? 20 : 100;
  sideFace(x, top, W, w, 1);
  P(`<rect x="${f(x)}" y="${f(top)}" width="${f(w)}" height="${f(W - top)}" fill="${o.dark ? '#1c120d' : C.lac}"/>`);
  // bay: open to the water, boat inside, lamp
  P(`<rect x="${f(x + 14)}" y="${f(upper + 14)}" width="${f(w - 28)}" height="${f(W - upper - 14)}" fill="#0c0806"/>`);
  if (!o.dark) glow(x + w * 0.6, deck - 70, 120, 'gW', 0.9);
  P(`<rect x="${f(x + 14)}" y="${f(deck)}" width="${f(w * 0.45)}" height="12" fill="${C.plankTop}"/><rect x="${f(x + 14)}" y="${f(deck + 12)}" width="${f(w * 0.45)}" height="10" fill="${C.beam}"/>`);
  if (o.festival) { // the festival boat sliding out of its bay, hung with lanterns
    boat(x + w * 0.2, W + 6, w * 1.1, false);
    P(`<path d="M${f(x + w * 0.35)} ${f(W - 6)}V${f(W - 120)}M${f(x + w * 1.05)} ${f(W - 6)}V${f(W - 110)}" stroke="#2a1c14" stroke-width="5"/><path d="M${f(x + w * 0.35)} ${f(W - 118)}Q${f(x + w * 0.7)} ${f(W - 80)} ${f(x + w * 1.05)} ${f(W - 108)}" stroke="#111" stroke-width="2" fill="none"/>`);
    for (let i = 0; i < 7; i++) chochin(x + w * (0.4 + i * 0.1), W - 104 + Math.sin(i / 6 * Math.PI) * 26, 0.7, i % 2 ? C.red : C.cream, 2);
    person(x + w * 0.6, W - 8, '#e8dcc0', 0.9, { pole: true });
  } else if (!o.empty) boat(x + w * 0.45, W - 4, w * 0.45, false);
  if (o.nets) P(`<path d="M${f(x + 20)} ${f(upper + 30)}q${f(w * 0.2)} 60 ${f(w * 0.4)} 0" stroke="#7a8a7a" stroke-width="2" fill="none" stroke-dasharray="3 4"/>`);
  if (!o.dark) chochin(x + w * 0.62, upper + 40, 0.8, C.cream, 8);
  if (o.fisher) person(x + w * 0.3, deck, '#3b5a4a', 1, {});
  // upper floor(s): shoji over the water, balcony
  const fk = ['shoji', 'sudare', 'amado', 'koshi', 'yoko'][rnd() * 5 | 0];
  const rowWins = (yy, hh) => { const nw = Math.max(1, Math.round((w - 32) / 80)), ww = (w - 32) / nw; for (let i = 0; i < nw; i++) win(x + 16 + i * ww + 3, yy, ww - 6, hh, !o.dark && rnd() < 0.82, fk); };
  if (o.tall) rowWins(top + 16, 56);
  rowWins(118, 50);
  if (o.dark) P(`<path d="M${f(x + 20)} 120L${f(x + w - 30)} 164M${f(x + w * 0.5)} 118V170" stroke="#140c08" stroke-width="7"/>`);
  P(`<rect x="${f(x - 8)}" y="${f(upper - 4)}" width="${f(w + 16)}" height="14" fill="${C.plankTop}"/><rect x="${f(x - 8)}" y="${f(upper + 10)}" width="${f(w + 16)}" height="8" fill="${C.beam}"/>`);
  let d = ''; for (let px = x - 6; px < x + w + 8; px += 12) d += `M${f(px)} ${f(upper - 26)}V${f(upper - 4)}`;
  P(`<path d="${d}" stroke="${C.wood}" stroke-width="2.5"/><rect x="${f(x - 8)}" y="${f(upper - 30)}" width="${f(w + 16)}" height="5" fill="${C.wood}"/>`);
  if (o.flank) { roof(x, top, w, 56, 22); return stilts(x, w); }
  // gable end facing the water (kirizuma): bargeboards, gold hanging fish
  P(`<path d="M${f(x - 20)} ${f(top + 4)}Q${f(x + w * 0.2)} ${f(top - 30)} ${f(x + w / 2)} ${f(top - 74)}Q${f(x + w * 0.8)} ${f(top - 30)} ${f(x + w + 20)} ${f(top + 4)}z" fill="${C.tile}"/>`);
  P(`<path d="M${f(x - 20)} ${f(top + 4)}Q${f(x + w * 0.2)} ${f(top - 30)} ${f(x + w / 2)} ${f(top - 74)}Q${f(x + w * 0.8)} ${f(top - 30)} ${f(x + w + 20)} ${f(top + 4)}" stroke="#4a2e1e" stroke-width="7" fill="none"/>`);
  P(`<path d="M${f(x + 12)} ${f(top)}Q${f(x + w / 2)} ${f(top - 52)} ${f(x + w - 12)} ${f(top)}z" fill="${C.lac2}"/><path d="M${f(x + w / 2)} ${f(top - 52)}v12" stroke="${C.gold}" stroke-width="4"/><circle cx="${f(x + w / 2)}" cy="${f(top - 36)}" r="5" fill="${C.gold}"/>`);
  stilts(x, w);
}
function stilts(x, w) { let d = ''; for (let px = x + 6; px < x + w; px += (w - 12) / 3) d += `M${f(px)} ${f(W - 10)}V${f(W + 30)}`; P(`<path d="${d}" stroke="${C.beam}" stroke-width="10"/>`); }
function pagoda(x, base, s, far) {
  const g = [];
  const col = far ? '#1d2840' : C.lac, rc = far ? '#141c2e' : C.tile;
  let y = base; let w = 150 * s;
  for (let i = 0; i < 5; i++) {
    const h = 62 * s, bw = w * 0.62;
    g.push(`<rect x="${f(x - bw / 2)}" y="${f(y - h)}" width="${f(bw)}" height="${f(h)}" fill="${col}"/><rect x="${f(x - bw * 0.3)}" y="${f(y - h * 0.8)}" width="${f(bw * 0.6)}" height="${f(h * 0.45)}" fill="#ffcf80" opacity="${far ? 0.8 : 1}"/>`);
    g.push(`<path d="M${f(x - w * 0.62)} ${f(y - h + 2)}Q${f(x - w * 0.36)} ${f(y - h - 6 * s)} ${f(x - bw * 0.4)} ${f(y - h - 26 * s)}H${f(x + bw * 0.4)}Q${f(x + w * 0.36)} ${f(y - h - 6 * s)} ${f(x + w * 0.62)} ${f(y - h + 2)}Q${f(x)} ${f(y - h + 8 * s)} ${f(x - w * 0.62)} ${f(y - h + 2)}z" fill="${rc}"/><path d="M${f(x - w * 0.62)} ${f(y - h + 2)}Q${f(x - w * 0.36)} ${f(y - h - 6 * s)} ${f(x - bw * 0.4)} ${f(y - h - 26 * s)}" stroke="#36435c" stroke-width="2.5" fill="none"/>`);
    y -= h + 26 * s; w *= 0.86;
  }
  g.push(`<rect x="${f(x - 3 * s)}" y="${f(y - 110 * s)}" width="${f(6 * s)}" height="${f(110 * s)}" fill="${C.gold}"/>`);
  for (let i = 0; i < 6; i++) g.push(`<rect x="${f(x - 10 * s)}" y="${f(y - 20 * s - i * 14 * s)}" width="${f(20 * s)}" height="${f(4 * s)}" fill="${C.gold}"/>`);
  return g.join('');
}
function keep(x, base) { // castle keep on a curved stone base, lit
  glow(x + 200, base - 260, 420, 'gW', 0.55, false);
  P(`<path d="M${f(x)} ${f(base)}Q${f(x + 30)} ${f(base - 90)} ${f(x + 40)} ${f(base - 170)}H${f(x + 360)}Q${f(x + 370)} ${f(base - 90)} ${f(x + 400)} ${f(base)}z" fill="url(#pIshi)"/>`);
  P(`<path d="M${f(x)} ${f(base)}Q${f(x + 30)} ${f(base - 90)} ${f(x + 40)} ${f(base - 170)}" stroke="#6a707a" stroke-width="5" fill="none"/><rect x="${f(x + 36)}" y="${f(base - 176)}" width="328" height="10" fill="#6a707a"/>`);
  let y = base - 170, w = 300, cx = x + 200;
  for (let i = 0; i < 3; i++) {
    const h = i === 0 ? 90 : 68;
    P(`<rect x="${f(cx - w / 2)}" y="${f(y - h)}" width="${f(w)}" height="${f(h)}" fill="#d2cab6"/><rect x="${f(cx + w / 2 - 26)}" y="${f(y - h)}" width="26" height="${f(h)}" fill="#a49d8b"/><rect x="${f(cx - w / 2)}" y="${f(y - 34)}" width="${f(w)}" height="34" fill="#2a2e36"/>`);
    for (let k = 0; k < Math.round(w / 60); k++) P(`<rect x="${f(cx - w / 2 + 20 + k * 60)}" y="${f(y - h + 22)}" width="26" height="30" fill="#ffd890"/><path d="M${f(cx - w / 2 + 26 + k * 60)} ${f(y - h + 22)}v30M${f(cx - w / 2 + 33 + k * 60)} ${f(y - h + 22)}v30M${f(cx - w / 2 + 40 + k * 60)} ${f(y - h + 22)}v30" stroke="#2a2e36" stroke-width="2"/>`);
    roof(cx - w / 2 - 10, y - h, w + 20, i === 2 ? 70 : 44, 34, '#1d2638');
    if (i < 2) P(`<path d="M${f(cx - 50)} ${f(y - h - 22)}L${f(cx)} ${f(y - h - 70)}L${f(cx + 50)} ${f(y - h - 22)}z" fill="#1d2638" stroke="#3f4b63" stroke-width="3"/><path d="M${f(cx - 30)} ${f(y - h - 26)}L${f(cx)} ${f(y - h - 56)}L${f(cx + 30)} ${f(y - h - 26)}z" fill="#d2cab6"/>`);
    y -= h + (i === 2 ? 0 : 28); w *= 0.74;
  }
  P(`<path d="M${f(cx - 44)} ${f(y - 76)}q-14 -10 -8 -28q8 10 16 10zM${f(cx + 44)} ${f(y - 76)}q14 -10 8 -28q-8 10 -16 10z" fill="${C.gold}"/>`);
}
function watchtower(x, base, top) {
  P(`<path d="M${f(x - 40)} ${f(base)}L${f(x - 20)} ${f(top + 40)}M${f(x + 40)} ${f(base)}L${f(x + 20)} ${f(top + 40)}" stroke="#2a1c14" stroke-width="10"/>`);
  let d = ''; for (let y = base - 30; y > top + 60; y -= 46) { const k = (base - y) / (base - top); const a = 40 - 20 * k; d += `M${f(x - a)} ${f(y)}H${f(x + a)}M${f(x - a)} ${f(y)}L${f(x + a - 4)} ${f(y - 46)}`; }
  P(`<path d="${d}" stroke="#3a2618" stroke-width="5"/>`);
  P(`<rect x="${f(x - 34)}" y="${f(top + 30)}" width="68" height="12" fill="${C.wood}"/><path d="M${f(x - 30)} ${f(top + 30)}V${f(top - 20)}M${f(x + 30)} ${f(top + 30)}V${f(top - 20)}" stroke="#2a1c14" stroke-width="6"/>`);
  P(`<path d="M${f(x - 46)} ${f(top - 14)}Q${f(x)} ${f(top - 56)} ${f(x + 46)} ${f(top - 14)}z" fill="${C.tile}" stroke="${C.tileHi}" stroke-width="3"/>`);
  P(`<path d="M${f(x - 12)} ${f(top + 26)}Q${f(x - 12)} ${f(top - 6)} ${f(x)} ${f(top - 8)}Q${f(x + 12)} ${f(top - 6)} ${f(x + 12)} ${f(top + 26)}z" fill="#8a6a2a"/>`);
  glow(x, top + 10, 70, 'gW', 0.7, false);
}
function bellFrame(x, base) {
  P(`<path d="M${f(x - 60)} ${f(base)}V${f(base - 150)}M${f(x + 60)} ${f(base)}V${f(base - 150)}" stroke="#2a1c14" stroke-width="12"/>`);
  roof(x - 70, base - 150, 140, 50, 22);
  P(`<path d="M${f(x - 30)} ${f(base - 30)}Q${f(x - 32)} ${f(base - 120)} ${f(x)} ${f(base - 124)}Q${f(x + 32)} ${f(base - 120)} ${f(x + 30)} ${f(base - 30)}z" fill="#3e5a4c"/><path d="M${f(x - 30)} ${f(base - 60)}H${f(x + 30)}M${f(x - 30)} ${f(base - 90)}H${f(x + 30)}" stroke="#6f8a74" stroke-width="3"/>`);
  P(`<path d="M${f(x - 130)} ${f(base - 70)}H${f(x - 40)}" stroke="${C.plank}" stroke-width="12"/>`); // the striking log
  glow(x, base - 80, 160, 'gW', 0.6, false);
}
function stall(x, y, w, col, o = {}) { // market stall with awning and goods
  P(`<rect x="${f(x)}" y="${f(y - 44)}" width="${f(w)}" height="44" fill="${C.wood}"/><rect x="${f(x)}" y="${f(y - 48)}" width="${f(w)}" height="6" fill="${C.plankTop}"/>`);
  for (let i = 0; i < w / 14; i++) P(`<circle cx="${f(x + 8 + i * 14)}" cy="${f(y - 54)}" r="6" fill="${['#d9b04a', '#c8462e', '#e8dcc0', '#6f9a5a'][i % 4]}"/>`);
  P(`<path d="M${f(x - 6)} ${f(y - 64)}V${f(y - 110)}M${f(x + w + 6)} ${f(y - 64)}V${f(y - 110)}" stroke="#2a1c14" stroke-width="4"/>`);
  const n = Math.round(w / 22); for (let i = 0; i < n; i++) P(`<path d="M${f(x - 12 + i * (w + 24) / n)} ${f(y - 112)}h${f((w + 24) / n)}v20q${f(-(w + 24) / n / 2)} 8 ${f(-(w + 24) / n)} 0z" fill="${i % 2 ? col : C.cream}"/>`);
  chochin(x + w / 2, y - 80, 0.7, C.red, 4);
  pool(x + w / 2, y + 4, w);
  if (o.vendor !== false) person(x + w / 2, y - 44 + 44, o.vc || '#6e2a22', 1);
}

// ---------- floors (2.5D blocks: top band seen, fighters on its middle line) ----------
function block(x1, x2, y, bottom, mat = 'stone') {
  const top = mat === 'plaza' ? 'url(#pFlag)' : mat === 'plank' ? 'url(#pPlank)' : 'url(#pFlag)';
  const front = mat === 'ishi' ? 'url(#pIshi)' : mat === 'plank' ? C.beam : 'url(#pCourse)';
  P(`<path d="M${f(x1)} ${f(y + 10)}H${f(x2)}V${f(bottom)}H${f(x1)}z" fill="${front}"/>`);
  P(`<path d="M${f(x1 + 6)} ${f(y - 12)}H${f(x2 - 6)}Q${f(x2)} ${f(y - 12)} ${f(x2)} ${f(y - 4)}V${f(y + 10)}H${f(x1)}V${f(y - 4)}Q${f(x1)} ${f(y - 12)} ${f(x1 + 6)} ${f(y - 12)}z" fill="${top}"/>`);
  const crest = mat === 'plank' ? '#d6aa76' : '#c3c7cd', mid = mat === 'plank' ? '#8a6440' : '#6a707a';
  P(`<rect x="${f(x1)}" y="${f(y + 6)}" width="${f(x2 - x1)}" height="5" rx="2.5" fill="${crest}"/><rect x="${f(x1 + 1)}" y="${f(y + 10)}" width="${f(x2 - x1 - 2)}" height="5" rx="2.5" fill="${mid}"/>`);
  P(`<rect x="${f(x1)}" y="${f(y + 15)}" width="${f(x2 - x1)}" height="4" fill="#000" opacity=".35"/><rect x="${f(x1)}" y="${f(y + 19)}" width="${f(x2 - x1)}" height="4" fill="#000" opacity=".18"/>`);
}
function steps(x1, y1, x2, y2, n) { // stair between two floors
  const dx = (x2 - x1) / n, dy = (y2 - y1) / n;
  for (let i = 0; i < n; i++) { const sx = x1 + dx * i, sy = y1 + dy * (i + 1); P(`<rect x="${f(Math.min(sx, sx + dx))}" y="${f(sy - 6)}" width="${f(Math.abs(dx) + 1)}" height="${f(Math.abs(dy) + 14)}" fill="${C.stone}"/><rect x="${f(Math.min(sx, sx + dx))}" y="${f(sy - 8)}" width="${f(Math.abs(dx) + 1)}" height="5" fill="${C.stoneTop}"/>`); }
}
function planks(x1, x2, y, bottom) { block(x1, x2, y, y + 22, 'plank'); let d = ''; for (let px = x1 + 10; px < x2; px += 90) d += `M${f(px)} ${f(y + 22)}V${f(bottom)}`; P(`<path d="${d}" stroke="${C.beam}" stroke-width="9"/>`); }
function rock(pts, fill = '#1d222c') { P(`<path d="M${pts.map(p => p.map(f).join(' ')).join('L')}z" fill="${fill}"/>`); }

// ---------- the town, in four depth layers: far, back, play, front ----------
// Far fades toward the sky, back is veiled, the play layer keeps full contrast, the front is dark silhouette.
const veil = op => P(`<rect x="-4600" y="-1400" width="9200" height="2100" fill="#0a1222" opacity="${op}"/>`);
const BK = y => y - 10; // houses and props stand at the back of their floor
const feet = []; // things standing in the water: wet band now, ripples on the water later
function inWater(x1, x2) { P(`<rect x="${f(x1)}" y="${W - 14}" width="${f(x2 - x1)}" height="14" fill="#000" opacity=".3"/><rect x="${f(x1)}" y="${W - 3}" width="${f(x2 - x1)}" height="3" fill="#5fa0a8" opacity=".25"/>`); feet.push([x1, x2]); }
function row(list, base, n, o = {}) { // a continuous row: shared walls, only the row's ends show a side
  list.forEach(([x, w, k, col, ex], i) => machiya(x, base, w, k ?? n, { ...o, ...ex, noren: col || o.noren, side: i === 0 ? (o.endL ?? 0) : i === list.length - 1 ? (o.endR ?? 0) : 0 }));
}

function farLayer() {
  P(`<rect x="-4600" y="-1400" width="9200" height="2100" fill="url(#gSky)"/>`);
  for (let i = 0; i < 120; i++) P(`<circle cx="${f(R(-4600, 4600))}" cy="${f(R(-1300, -300))}" r="${f(R(1, 2.6))}" fill="#efe6d2" opacity="${f(R(0.2, 0.7))}"/>`);
  glow(-1500, -760, 260, 'gMoon', 1, false); P(`<circle cx="-1500" cy="-760" r="58" fill="#efe6d2"/><circle cx="-1478" cy="-772" r="50" fill="#e2d8c0" opacity=".5"/>`);
  const ridge = (y0, amp, col, step) => { let d = `M-4600 700L-4600 ${y0}`; for (let x = -4600; x <= 4600; x += step) d += `L${x} ${f(y0 - amp * (0.5 + 0.5 * Math.sin(x / 700 + y0) * Math.cos(x / 1900)) - R(0, amp * 0.2))}`; P(`<path d="${d}L4600 700z" fill="${col}"/>`); };
  ridge(-80, 420, '#0f192b', 200); ridge(40, 260, '#13203a', 160);
  // the left hill, one stair of lamps up to a hilltop shrine (a short flag)
  P(`<path d="M-4600 140L-4600 -120Q-3900 -300 -3200 -260Q-2600 -230 -2100 -60Q-1700 60 -1200 140z" fill="#101a2b"/>`);
  for (let i = 0; i < 9; i++) { const lx = -2300 - i * 70, ly = 40 - i * 32; P(`<circle cx="${lx}" cy="${ly}" r="4" fill="#ffd890"/>`); glow(lx, ly, 22, 'gW', 0.7, false); }
  P(`<path d="M-2985 -250V-330M-2895 -250V-330" stroke="#5a2a20" stroke-width="9"/><path d="M-3010 -328H-2870M-3000 -310H-2880" stroke="#5a2a20" stroke-width="9"/>`); glow(-2940, -300, 80, 'gW', 0.6, false);
  // the far basin, its far shore, the pagoda island: the plaza's view
  P(`<rect x="-4600" y="130" width="9200" height="570" fill="url(#gFar)"/>`);
  for (let i = 0; i < 160; i++) P(`<rect x="${f(R(-4600, 4600))}" y="${f(R(96, 128))}" width="3" height="3" fill="#ffd890" opacity="${f(R(0.3, 0.9))}"/>`);
  P(`<path d="M-4600 132L-4600 100Q-3000 80 -1500 104T1500 96T4600 108V132z" fill="#0c1422"/>`);
  P(`<path d="M-300 214Q-220 170 0 160Q280 162 320 214z" fill="#0e1726"/>`);
  const pg = pagoda(10, 176, 1.6, true);
  glow(10, -260, 520, 'gW', 0.4, false);
  P(pg); P(`<g transform="translate(0 ${2 * 214}) scale(1 -1)" opacity=".2">${pg}</g>`);
  for (let i = 0; i < 9; i++) boat(R(-1800, 1800), R(190, 230), 40, true, 0.6);
}

function backLayer() {
  // the cliff at the town's far left: the lift comes down it from the Mech Bay to a headframe on top
  // the family houses on the land side, behind the boathouses (as in Ine): one row at the hill's foot
  row([[-3330, 240, 2], [-3090, 200, 2, 0, { shut: true }], [-2890, 260, 3], [-2630, 220, 2, 0, { shut: true }], [-2410, 250, 2], [-2160, 200, 3, 0, { lit: 0.12 }], [-1960, 240, 2, 0, { shut: true }], [-1720, 220, 2]], 80, 2, { lit: 0.3, lanterns: false, endL: 1, endR: 1 });
  // Inn Hill's second row up the slope, and a third near the headland: the town climbs
  row([[760, 230, 2], [990, 260, 3], [1250, 210, 2, 0, { shut: true }], [1460, 280, 3], [1740, 220, 2, 0, { lit: 0.1 }], [1960, 250, 3], [2210, 230, 2]], -40, 2, { lit: 0.3, lanterns: false, endL: -1, endR: -1, roofH: 54 });
  rock([[2440, 480], [2450, -230], [2540, -400], [3200, -420], [3240, -230], [3240, 480]], '#121824');
  row([[2460, 240, 2], [2700, 220, 3], [2920, 260, 2]], -230, 2, { lit: 0.25, lanterns: false, endL: -1, endR: -1, roofH: 50 });
  row([[2560, 210, 2], [2770, 230, 3], [3000, 180, 2]], -410, 2, { lit: 0.22, lanterns: false, endL: -1, endR: -1, roofH: 50 });
  // the headland's rock: the town's back wall at the right end
  rock([[3150, 700], [3150, 180], [3220, -220], [3300, -480], [3420, -720], [3600, -745], [4300, -765], [4600, -785], [4600, 700]], '#161c27');
  rock([[3240, -120], [3420, -300], [3560, -320], [3500, -150], [3360, 60]], '#1c2330'); rock([[3600, 300], [3700, -40], [3900, -120], [3820, 120]], '#1a202c'); rock([[3900, -120], [4060, -300], [4110, -200], [3980, 60]], '#1c2230'); rock([[3700, -40], [3760, -200], [3880, -260], [3900, -120]], '#1e2533');
  // the gully behind the covered bridge: its rock and a narrow fall
  rock([[2420, 480], [2440, 60], [2470, -140], [2520, -200], [2700, -190], [2760, -120], [2830, 60], [2840, 480]], '#141922');
  P(`<path d="M2560 -120Q2556 160 2580 470H2640Q2650 160 2630 -120z" fill="url(#gFall)" opacity=".85"/>`); { let g = ''; for (let i = 0; i < 6; i++) g += `M${2566 + i * 11} -110Q${2562 + i * 11} 160 ${2584 + i * 10} 466`; P(`<path d="${g}" stroke="#eef3f6" stroke-width="2" opacity=".6" fill="none"/><ellipse cx="2610" cy="474" rx="70" ry="10" fill="#dfe8ee" opacity=".6"/>`); }
}

function playLayer() {
  // ---- UP: the headland stair (top flight first: higher floors behind), the keep, the gate, the falls ----
  rock([[3120, 80], [3130, -590], [3260, -660], [3430, -712], [3700, -712], [3760, -560], [3740, 80]], '#1b212c');
  const tier = (x1, x2, y, bot, fl, fr) => { // a castle-wall tier: concave battered sides, its own top band
    P(`<path d="M${x1 - fl} ${bot}Q${x1 - fl * 0.15} ${f(bot - (bot - y) * 0.4)} ${x1} ${y + 10}H${x2}Q${x2 + fr * 0.15} ${f(bot - (bot - y) * 0.4)} ${x2 + fr} ${bot}z" fill="url(#pIshi)"/>`);
    P(`<path d="M${x1 - fl} ${bot}Q${x1 - fl * 0.15} ${f(bot - (bot - y) * 0.4)} ${x1} ${y + 10}" stroke="#565c66" stroke-width="5" fill="none" opacity=".4"/>`);
    P(`<path d="M${x2} ${y + 10}Q${x2 + fr * 0.15} ${f(bot - (bot - y) * 0.4)} ${x2 + fr} ${bot}" stroke="#000" stroke-width="10" fill="none" opacity=".25"/>`);
    block(x1, x2, y, y + 24, 'ishi'); };
  // the keep's shelf first (highest, furthest back), then the landings top down; every wall runs to the ground
  tier(3690, 4125, -700, -560, 0, 30); rock([[3700, -560], [4160, -560], [4100, -430], [3900, -380], [3760, -450]], '#1b212c');
  tier(3170, 3400, -570, 80, 30, 20); // landing 4, far left: the gate
  P(`<path d="M3380 -566L3690 -696L3706 -320H3400z" fill="url(#pIshi)"/><path d="M3380 -566L3690 -696" stroke="#000" stroke-width="8" opacity=".3"/>`); // the grand stair's own wall
  for (const t of [[3300, 3560, -450, 80, 44, 30], [3400, 3660, -330, 80, 16, 50], [3180, 3420, -220, 80, 50, 40]]) tier(...t);
  rock([[3150, 80], [3168, 44], [3200, 58], [3214, 80]], '#232a35'); rock([[3526, 80], [3548, 36], [3584, 52], [3600, 80]], '#232a35');
  steps(3320, -220, 3440, -330, 6); steps(3620, -330, 3500, -450, 6); steps(3340, -450, 3240, -570, 6); steps(3380, -570, 3690, -700, 12);
  toro(3220, BK(-220), 0.8); toro(3640, BK(-330), 0.8); toro(3420, BK(-450), 0.8); toro(3200, BK(-570), 0.8); toro(3740, BK(-700), 0.8);
  P(`<path d="M3270 -580V-670M3370 -580V-670" stroke="#2a1c14" stroke-width="10"/>`); roof(3260, -670, 120, 30, 16); // the gate before the grand stair
  keep(3700, -700); pine(4220, -705, 1.0); pine(3930, -110, 0.7); pine(4040, 20, 0.6); toro(3990, -30, 0.6);
  P(`<path d="M4400 -705V-865M4540 -705V-865" stroke="#2a1c14" stroke-width="16"/><rect x="4370" y="-865" width="200" height="16" fill="#3a2618"/>`); roof(4370, -881, 200, 34, 20);
  P(`<path d="M4130 -700Q4120 -200 4150 ${W}H4290Q4300 -200 4270 -700z" fill="url(#gFall)" opacity=".92"/>`);
  let fd = ''; for (let i = 0; i < 14; i++) { const fx = 4140 + i * 10; fd += `M${fx} -690Q${fx - 6} -200 ${fx + 8} ${W}`; } P(`<path d="${fd}" stroke="#eef3f6" stroke-width="2" opacity=".6" fill="none"/>`);
  P(`<ellipse cx="4220" cy="${W}" rx="130" ry="16" fill="#dfe8ee" opacity=".7"/>`); rock([[4290, W], [4300, -705], [4600, -725], [4600, W]], '#161c27');
  planks(4110, 4310, -705, -620); // the bridge over the fall's lip

  // ---- UP: the switchback behind the plaza, top terrace first ----
  block(120, 740, -80, 10, 'ishi'); block(150, 720, 10, 100, 'ishi'); block(150, 720, 100, 190, 'ishi'); block(150, 650, 190, 280, 'ishi');
  steps(150, 10, 120, -80, 4); steps(720, 100, 690, 10, 4); steps(150, 190, 120, 100, 4); steps(600, 280, 650, 190, 4);
  bellFrame(250, BK(10)); toro(400, BK(100), 1); toro(620, BK(10), 1); pine(170, BK(-80), 0.9); bamboo(260, BK(190), 200, 150);

  // ---- RIGHT: Inn Hill. Houses first, then the floors in front of their feet ----
  row([[760, 250, 2, '#2c4a6e'], [1010, 290, 3, '#8e2a22']], BK(240), 2, { sil: true, balcony: true, lit: 0.75, endL: -1 });
  row([[1390, 180, 3, '#e8dcc0'], [1570, 150, 2, '#2c4a6e'], [1720, 180, 3, '#c9a24a']], BK(150), 2, { sil: true, balcony: true, lit: 0.75 });
  // the Tall Inn (focal 3): galleries on storeys 2 and 3, lanterns along the top rail
  machiya(1900, BK(150), 500, 4, { noren: '#8e2a22', sil: true, rail: true, lit: 0.95, roofH: 80, doorAt: 0.15, gal: [1, 2] });
  steps(2330, 140, 2400, 40, 5); steps(1900, 40, 1960, -46, 5);
  for (let i = 0; i < 6; i++) chochin(1940 + i * 86, -146, 1, C.red, 4);
  P(`<path d="M2400 -130Q2620 -60 2850 -110" stroke="#111" stroke-width="2" fill="none"/>`); for (let i = 1; i < 8; i++) chochin(2400 + i * 56, -130 + Math.sin(i / 8 * Math.PI) * 52 + 18, 0.8, i % 2 ? C.red : C.cream, 2);
  // the covered bridge over the gully
  P(`<path d="M2410 -46V-136M2840 -46V-136M2625 -46V-136" stroke="#2a1c14" stroke-width="10"/>`); roof(2400, -136, 450, 44, 20);
  let rl = ''; for (let px = 2410; px < 2850; px += 14) rl += `M${px} -70V-50`; P(`<path d="${rl}" stroke="${C.wood}" stroke-width="2.5"/><rect x="2400" y="-74" width="450" height="5" fill="${C.wood}"/>`);
  block(2400, 2960, -46, -20, 'plank');
  // the bathhouse, its back steps down; then the dark end, shutters down, one row to the cliff
  machiya(2860, BK(250), 420, 4, { noren: '#2c6e6a', sil: true, lit: 0.8, roofH: 70, side: -1 });
  P(`<rect x="3150" y="-296" width="30" height="110" fill="#3a3430"/><path d="M3165 -306q-14 -30 6 -50q14 -16 0 -40" stroke="#cfd6dc" stroke-width="7" fill="none" opacity=".35"/>`);
  steps(2960, -46, 3280, 250, 11);
  row([[3300, 260, 2], [3560, 230, 2]], BK(250), 2, { shut: true, lanterns: false });
  kura(3790, BK(250), 170, 170, {});
  // the lane floors, built on dressed stone down to the water
  block(640, 770, 280, W, 'ishi'); steps(650, 280, 760, 240, 4); block(760, 1300, 240, W, 'ishi'); steps(1300, 240, 1390, 150, 5); block(1380, 2400, 150, W, 'ishi');
  block(2850, 4080, 250, W, 'ishi'); inWater(640, 2400); inWater(2850, 4080);
  rock([[4060, 252], [4096, 244], [4128, 270], [4140, 360], [4150, W], [4060, W]], '#1e2530'); rock([[4096, 244], [4128, 270], [4110, 300], [4080, 262]], '#2a313c');
  P(`<path d="M2990 ${W}V420Q2990 396 3016 396Q3042 396 3042 420V${W}z" fill="#090b0f"/>`); glow(3016, 430, 40, 'gW', 0.5);
  for (const rx of [3400, 3720]) P(`<circle cx="${rx}" cy="330" r="9" fill="none" stroke="#2a2e35" stroke-width="4"/><path d="M${rx} 321v-8" stroke="#2a2e35" stroke-width="4"/>`);
  cherry(3960, BK(250), 1.2);
  P(`<ellipse cx="3700" cy="246" rx="16" ry="6" fill="#111" opacity=".5"/>`); chochin(3700, 230, 0.8, C.cream, 0); cat(3560, 250);
  for (let i = 0; i < 40; i++) P(`<ellipse cx="${f(R(3350, 4100))}" cy="${f(R(244, 256))}" rx="3" ry="1.6" fill="#f2c4cc" opacity=".8"/>`);
  for (const [sx, sy] of [[4140, W - 4], [4320, W - 2]]) P(`<ellipse cx="${sx}" cy="${sy}" rx="26" ry="8" fill="#5c616b"/>`);
  lampPost(860, BK(240)); lampPost(1420, BK(150)); lampPost(1800, BK(150)); lampPost(3050, BK(250));
  person(940, 240, '#e8dcc0'); person(980, 240, '#2c4a6e'); person(1250, 240, '#8e2a22'); person(1620, 150, '#e8dcc0', 1, { lamp: true }); person(2200, 150, '#2c4a6e'); person(2130, 40, '#e8dcc0'); person(2300, -46, '#8e2a22');
  cat(1500, 150); cat(2760, -46);
  for (const gx of [1440, 1640, 1840]) { P(`<rect x="${gx}" y="140" width="70" height="10" fill="#ffcf80"/><path d="M${gx + 10} 140v10M${gx + 25} 140v10M${gx + 40} 140v10M${gx + 55} 140v10" stroke="#111" stroke-width="4"/>`); glow(gx + 35, 136, 70, 'gW', 0.9); }
  // masked men on the ridges, each with a drop behind him
  for (const [mx, my] of [[1450, -192], [2120, -298], [2200, -298], [3060, -188]]) person(mx, my, '#7a1e18', 1);

  // ---- DOWN: the drowned shrine cut into the lane's stone, the ledge, the stream's mouth ----
  P(`<path d="M1360 480V330Q1380 284 1460 276Q1720 266 1990 278Q2120 286 2160 340V480z" fill="url(#gCave)"/>`);
  glow(1760, 420, 360, 'gW', 0.9);
  P(`<rect x="1360" y="446" width="800" height="34" fill="#1a3038"/>`);
  for (let i = 0; i < 24; i++) { const cx = R(1380, 2140), cy = R(452, 474); P(`<rect x="${f(cx - 5)}" y="${f(cy - 7)}" width="10" height="8" fill="#ffe2a0"/>`); glow(cx, cy - 6, 28, 'gW', 0.9, false); }
  for (const px of [1600, 1760, 1920]) P(`<rect x="${px - 14}" y="292" width="28" height="150" fill="#4a4e57"/><rect x="${px - 20}" y="292" width="40" height="10" fill="#6a707a"/>`);
  P(`<path d="M1960 470Q1950 380 2030 372Q2110 380 2100 470z" fill="#3e5a4c" transform="rotate(-14 2030 430)"/>`);
  block(1530, 2150, 345, 362, 'plank'); block(1370, 1530, 345, 400); P(`<rect x="1410" y="315" width="40" height="30" fill="${C.gold}" stroke="#5a3e26" stroke-width="3"/>`);
  steps(2150, 440, 2100, 345, 6);
  block(1370, 1560, 440, 480); block(1620, 1800, 432, 480); block(1860, 2150, 440, 480);
  heron(1700, 432); person(2020, 440, '#7a1e18', 1);
  block(650, 1150, 430, W); inWater(650, 1150); person(950, 430, '#7a1e18', 1, { lamp: true });
  boat(1170, 462, 70, true); boat(1250, 466, 60, false);

  // ---- PLAZA: the lift house, the stone ring and the lantern ginkgo, the watchtower ----
  machiya(-650, BK(280), 190, 2, { noren: '#8e2a22', lit: 0.9, side: 1, doorAt: 0.5 }); // the tea house
  watchtower(560, BK(280), -240);
  block(-440, -160, 250, 280, 'plaza');
  ginkgo(-300, BK(250), 1.1);
  P(`<rect x="80" y="${BK(280) - 50}" width="150" height="10" fill="${C.plank}"/><path d="M90 ${BK(280) - 40}v40M220 ${BK(280) - 40}v40" stroke="#2a1c14" stroke-width="6"/>`);
  stall(380, BK(280), 120, '#2c6e6a', { vc: '#e8dcc0' });
  // the quay: its front runs to the water. Left half a plain wall with a drain, then the water stair, then three boat bays of different widths
  block(-650, 650, 280, W, 'plaza');
  P(`<path d="M-560 480V440Q-560 418 -536 418Q-512 418 -512 440V480z" fill="#090b0f"/>`); // drain outlet
  for (const rx of [-600, -440]) P(`<circle cx="${rx}" cy="400" r="10" fill="none" stroke="#2a2e35" stroke-width="4"/><path d="M${rx} 390v-8" stroke="#2a2e35" stroke-width="4"/>`);
  P(`<path d="M-470 300h24v40h-24z" fill="#2a2e35"/>`); chochin(-458, 360, 0.7, C.cream, 18); // a lamp bracket on the wall
  for (const [dx, y0, dl, wd] of [[-536, 440, 30, 30], [-600, 412, 46, 18], [-440, 412, 40, 18], [-458, 340, 56, 20], [-130, 300, 44, 14], [-560, 300, 36, 14]]) { P(`<path d="M${dx - wd / 2} ${y0}Q${dx - wd * 0.3} ${y0 + dl * 0.7} ${dx} ${y0 + dl}Q${dx + wd * 0.3} ${y0 + dl * 0.7} ${dx + wd / 2} ${y0}z" fill="#0f1a17" opacity=".32"/><path d="M${dx + wd * 0.3} ${y0 + 4}Q${dx + wd * 0.15} ${y0 + dl * 0.6} ${dx} ${y0 + dl - 6}" stroke="#7fa39c" stroke-width="2" fill="none" opacity=".35"/>`); } // drips, not a box
  const bays = [[-20, 180], [200, 250], [490, 150]];
  for (const [ax, aw] of bays) { P(`<path d="M${ax} 480V${400 - aw * 0.12}Q${ax} ${330 - aw * 0.08} ${ax + aw / 2} ${330 - aw * 0.08}Q${ax + aw} ${330 - aw * 0.08} ${ax + aw} ${400 - aw * 0.12}V480z" fill="#090b0f"/>`); glow(ax + aw / 2, 380, aw * 0.5, 'gW', 0.8); chochin(ax + aw / 2, 362, 0.7, C.cream, 18); }
  boat(230, W - 2, 120, false);
  // the water stair: its own stone, solid down to the water, a parapet along its outer edge
  P(`<path d="M-340 290L-70 430V${W}H-340z" fill="url(#pCourse)"/><path d="M-340 290L-70 430" stroke="#000" stroke-width="8" opacity=".35"/>`);
  steps(-340, 280, -60, 420, 8);
  P(`<path d="M-344 262L-64 402" stroke="#6a707a" stroke-width="8"/><path d="M-344 262V286M-204 332V356M-64 402V426" stroke="#6a707a" stroke-width="8"/>`);
  // the waterside walk along the quay's foot, in front of the bays
  block(-60, 650, 420, W, 'stone'); inWater(-650, 650);
  person(110, BK(280) - 50, '#2c4a6e', 0.9); person(160, 280, '#e8dcc0'); person(-40, 280, '#8e2a22'); person(20, 280, '#2c4a6e', 0.7); person(-120, 280, '#c9a24a', 0.7);
  person(320, 280, '#6e2a22', 1); P(`<path d="M308 248l30 -10" stroke="#e8dcc0" stroke-width="3"/>`);
  pool(0, 286, 500, 0.8); lampPost(-120, BK(280)); lampPost(640, BK(280)); cat(-420, 250);

  // ---- LEFT: the boatwright's hall, the boathouses, the lower quay and its market ----
  P(`<rect x="-3960" y="40" width="620" height="440" fill="${C.lac}"/><rect x="-3930" y="80" width="560" height="400" fill="#120b07"/>`);
  glow(-3650, 260, 380, 'gW', 1);
  P(`<path d="M-3870 420Q-3820 300 -3640 290Q-3460 300 -3420 420z" fill="#7a5a3c"/>`);
  let rib = ''; for (let i = 0; i < 9; i++) { const rx = -3840 + i * 46; rib += `M${rx} 410Q${rx + 6} 320 ${rx + 20} 296`; } P(`<path d="${rib}" stroke="#4a3020" stroke-width="7" fill="none"/>`);
  for (let i = 0; i < 6; i++) chochin(-3840 + i * 76, 170 + (i % 2) * 20, 1, i % 2 ? C.cream : C.red, 30);
  P(`<path d="M-3990 44Q-3800 -40 -3650 -110Q-3500 -40 -3310 44z" fill="${C.tile}" stroke="#4a2e1e" stroke-width="9"/>`);
  P(`<path d="M-3900 40Q-3650 -70 -3400 40z" fill="${C.lac2}"/><circle cx="-3650" cy="-30" r="20" fill="none" stroke="${C.gold}" stroke-width="5"/>`);
  block(-3930, -3800, 270, 290, 'plank'); block(-3930, -3700, 170, 190, 'plank');
  P(`<path d="M-3910 370V170M-3890 370V170" stroke="${C.plank}" stroke-width="5"/>`); let ld = ''; for (let y = 180; y < 370; y += 22) ld += `M-3912 ${y}H-3888`; P(`<path d="${ld}" stroke="${C.plank}" stroke-width="4"/>`);
  block(-3940, -3110, 370, W, 'plank'); inWater(-3960, -3340);
  person(-3560, 370, '#3b5a4a', 1); person(-3780, 270, '#3b5a4a', 1);
  for (const [x, w, o] of [[-1560, 180, { nets: true }], [-1800, 210, { tall: true, fisher: true }], [-1990, 150, { dark: true, empty: true }], [-2310, 260, { festival: true }], [-2560, 200, { flank: true, nets: true }], [-2820, 230, { tall: true, fisher: true }], [-3110, 190, {}]]) { funaya(x, w, o); inWater(x, x + w); }
  // plank hops between the boathouses at deck height
  // and at balcony height, so the way back along the balconies never crosses air
  for (const [a, b] of [[-1590, -1560], [-1840, -1800], [-2050, -1990], [-2360, -2310], [-2590, -2560], [-2920, -2820]]) block(a - 6, b + 6, 180, 198, 'plank');
  planks(-3346, -3104, 180, 370);
  for (const [a, b] of [[-1380, -1560], [-1590, -1800], [-1840, -1990], [-2050, -2310], [-2360, -2560], [-2590, -2820], [-2920, -3110]]) block(b - 10, a + 10, 370, 392, 'plank');
  block(-1360, -640, 320, W); steps(-650, 280, -600, 320, 3); inWater(-1360, -640);
  for (const rx of [-1250, -980, -720]) P(`<circle cx="${rx}" cy="420" r="10" fill="none" stroke="#2a2e35" stroke-width="4"/><path d="M${rx} 410v-8" stroke="#2a2e35" stroke-width="4"/>`);
  P(`<path d="M-1110 ${W}V430Q-1110 410 -1086 410Q-1062 410 -1062 430V${W}z" fill="#090b0f"/>`);
  stall(-1300, BK(320), 130, '#8e2a22'); stall(-1120, BK(320), 110, '#2c4a6e'); stall(-960, BK(320), 120, '#c9a24a', { vc: '#2c4a6e' });
  person(-1180, 320, '#e8dcc0'); person(-860, 320, '#8e2a22'); person(-760, 320, '#2c4a6e', 0.7);
  cat(-1700, 180); heron(-2480, 470);
  P(`<rect x="-1440" y="146" width="40" height="30" fill="${C.gold}" stroke="#5a3e26" stroke-width="3"/>`);
  // the lift: rails down the cliff into the lift house on its own quay, then the hall's deck
  rock([[-4600, 480], [-4600, -640], [-4480, -720], [-4360, -660], [-4240, -420], [-4120, -120], [-4020, 200], [-3980, 480]], '#1b212c');
  rock([[-4480, -720], [-4360, -660], [-4300, -500], [-4420, -470], [-4540, -560]], '#232a35'); rock([[-4240, -420], [-4120, -120], [-4180, -60], [-4300, -300]], '#20262f');
  pine(-4500, -690, 0.8); pine(-4110, -110, 0.6);
  P(`<path d="M-4420 -660L-4370 -760L-4320 -660M-4430 -660H-4310" stroke="#3a2618" stroke-width="10" fill="none"/><circle cx="-4370" cy="-760" r="26" fill="none" stroke="#3a2618" stroke-width="8"/>`); glow(-4370, -700, 70, 'gW', 0.7, false);
  P(`<path d="M-4176 300L-4352 -660M-4136 300L-4312 -660" stroke="#4a3220" stroke-width="8"/>`); { let t = ''; for (let i = 1; i < 16; i++) { const yy = 300 - i * 60, xx = -4176 - (300 - yy) * 176 / 960; t += `M${f(xx)} ${f(yy)}h40`; } P(`<path d="${t}" stroke="#4a3220" stroke-width="5"/>`); }
  P(`<rect x="-4300" y="-300" width="56" height="44" fill="#2a2018" stroke="#6a4a30" stroke-width="3"/>`); glow(-4272, -278, 40, 'gW', 0.7); // the cage on its way down
  block(-4320, -3940, 370, W, 'stone'); inWater(-4320, -3940);
  machiya(-4250, BK(370), 220, 2, { noren: '#2c4a6e', lit: 0.9, side: -1, doorAt: 0.75 }); toro(-4290, BK(370), 1);
}

function frontLayer() {
  P(`<rect x="-4600" y="${W}" width="9200" height="220" fill="url(#gWater)"/>`);
  P(`<path d="M-4600 ${W}H4600" stroke="#5fa0a8" stroke-width="3" opacity=".35"/>`);
  for (const l of lights) { if (l.y > W || l.y < -200) continue; const n = 6; for (let i = 0; i < n; i++) { const yy = W + 8 + i * 15 + R(-3, 3), ww = (l.kind === 'gR' ? 18 : 26) * (1 - i / n) + 6; P(`<rect x="${f(l.x - ww / 2 + R(-6, 6))}" y="${f(yy)}" width="${f(ww)}" height="4" fill="${l.kind === 'gR' ? '#e8765a' : '#ffd890'}" opacity="${f(0.55 * (1 - i / n))}"/>`); } }
  for (const [x1, x2] of feet) P(`<path d="M${f(x1 - 12)} ${W + 4}H${f(x2 + 12)}M${f(x1 + 10)} ${W + 11}H${f(x2 - 10)}" stroke="#9fd0d6" stroke-width="2" opacity=".35"/>`);
  for (const rx of [-1320, -1050]) { P(`<rect x="${rx}" y="${W - 14}" width="220" height="16" fill="#6a4c30"/><path d="M${rx} ${W + 2}h220" stroke="#2a1a10" stroke-width="5"/>`); stall(rx + 40, W - 14, 140, rx < -1100 ? '#c9a24a' : '#8e2a22', { vc: '#3b5a4a' }); }
  P(`<path d="M-1360 380Q-1100 430 -830 380" stroke="#111" stroke-width="2" fill="none"/>`); for (let i = 1; i < 9; i++) chochin(-1360 + i * 59, 390 + Math.sin(i / 9 * Math.PI) * 26, 0.6, i % 2 ? C.red : C.cream, 2);
  boat(-2700, W - 2, 90, true); boat(-500, W + 20, 80, true); boat(2950, W + 14, 70, true);
  for (let i = 0; i < 12; i++) { const cx = R(700, 1360), cy = R(486, 520); P(`<rect x="${f(cx - 4)}" y="${f(cy - 6)}" width="8" height="7" fill="#ffe2a0"/>`); glow(cx, cy - 4, 22, 'gW', 0.8, false); }
  // mooring posts nearest the eye: dark, few
  for (const mx of [-3200, -2050, -870, 320, 1500, 2700, 3600]) P(`<path d="M${mx} ${W + 80}V${W + 22}" stroke="#07090d" stroke-width="16" stroke-linecap="round"/>`);
}

function town() { farLayer(); veil(0.32); backLayer(); veil(0.34); playLayer(); frontLayer(); }

// ---------- overlay: routes along the floors, focal rings, flags, chests, labels ----------
const ROUTE = {
  L: ['#e8503c', [[-4140, 370], [-3905, 370], [-1380, 370], [-1340, 320], [-700, 320], [-650, 280], [-600, 280]]],
  L2: ['#e8503c', [[-3905, 370], [-3905, 170], [-3700, 170], [-3360, 180], [-1460, 180], [-1400, 180], [-1370, 320]]],
  R: ['#f292a8', [[650, 280], [760, 240], [1300, 240], [1390, 150], [2380, 150], [2380, 40], [1960, 40], [1960, -46], [2850, -46], [2960, -46], [3280, 250], [3880, 250]]],
  D: ['#46b0aa', [[-340, 280], [-60, 420], [650, 420], [650, 430], [1150, 430], [1300, 450], [1370, 440], [2120, 440], [2120, 345], [1450, 345]]],
  U: ['#e0b040', [[600, 280], [650, 190], [150, 190], [130, 100], [720, 100], [700, 10], [170, 10], [150, -80], [740, -80], [825, -16], [935, -16], [1086, -102], [1214, -102], [1440, -192], [1520, -192], [1608, -106], [1672, -106], [1766, -192], [1844, -192], [2030, -298], [2270, -298], [2520, -180], [2730, -180], [2970, -188], [3160, -188], [3200, -220], [3320, -220], [3440, -330], [3620, -330], [3500, -450], [3340, -450], [3240, -570], [3380, -570], [3690, -700], [3720, -700], [4300, -705], [4480, -705]]]
};
function overlay(sc = 1) {
  const sw = 4 / sc, RY = 18; // on the floor's front face, under the crest
  for (const [, [col, pts]] of Object.entries(ROUTE)) {
    const d = 'M' + pts.map(p => `${p[0]} ${p[1] + RY}`).join('L');
    P(`<path d="${d}" fill="none" stroke="#0b0f17" stroke-width="${f(sw * 2)}" stroke-linejoin="round" opacity=".6"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${f(sw)}" opacity=".95" stroke-dasharray="${f(sw * 3)} ${f(sw * 1.6)}" stroke-linejoin="round"/>`);
    const [a, b] = pts.slice(-2), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    P(`<path d="M0 0L${f(-sw * 3.5)} ${f(sw * 1.8)}L${f(-sw * 3.5)} ${f(-sw * 1.8)}z" fill="${col}" stroke="#0b0f17" stroke-width="${f(sw * 0.4)}" transform="translate(${b[0]} ${b[1] + RY}) rotate(${f(ang)})"/>`);
  }
  const flag = (x, y) => P(`<path d="M${x} ${BK(y)}V${BK(y) - 110}" stroke="#777" stroke-width="5"/><path d="M${x + 3} ${BK(y) - 108}h64l-13 20 13 20h-64z" fill="#111" stroke="${C.gold}" stroke-width="4"/><circle cx="${x + 28}" cy="${BK(y) - 88}" r="7" fill="${C.cream}"/>`);
  for (const [x, y] of [[230, 280], [-2160, 370], [40, 420], [1100, 240], [470, 10], [1500, -192], [2600, -180], [3460, -330]]) flag(x, y);
  const fr = 22 / sc;
  for (const [x, y, n] of [[260, -560, '1'], [-3650, 120, '2'], [1760, -400, '3'], [3620, 40, '4'], [1760, 300, '5'], [3330, -820, '6']]) P(`<circle cx="${x}" cy="${y}" r="${f(fr)}" fill="#0b0f17" stroke="${C.gold}" stroke-width="${f(fr * 0.16)}"/><text x="${x}" y="${f(y + fr * 0.36)}" text-anchor="middle" font-family="Sora, 'Segoe UI', Arial, sans-serif" font-weight="700" font-size="${f(fr * 1.05)}" fill="${C.gold}">${n}</text>`);
  const lab = (x, y, t, col = C.cream) => P(`<text x="${x}" y="${y}" text-anchor="middle" font-family="Sora, 'Segoe UI', Arial, sans-serif" font-weight="700" font-size="${f(14 / sc)}" fill="${col}" paint-order="stroke" stroke="#0b0f17" stroke-width="${f(5 / sc)}" stroke-linejoin="round">${t}</text>`);
  lab(170, 375, 'THE QUAY (the plaza)'); lab(-2450, 300, 'LEFT · Funaya Row', '#e8503c'); lab(1650, 70, 'RIGHT · Inn Hill', '#f292a8');
  lab(300, 555, 'DOWN · the water stair and the walk', '#46b0aa'); lab(1760, 555, 'the Drowned Shrine', '#46b0aa');
  lab(420, -150, 'UP · switchback', '#e0b040'); lab(2700, -420, 'the roofs: masked men', '#e0b040'); lab(4470, -960, 'valley gate (goal)', '#e0b040');
  lab(3600, 340, 'the dark end', '#f292a8'); lab(-1420, 120, 'net loft · chest', '#e8503c'); lab(-4120, -820, 'the lift from the Mech Bay: you arrive here');
  lab(-1100, 555, 'raft market'); lab(-2500, -110, 'the family houses, land side');
}

function svg(vb, w, h, body) { return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${DEFS}${body}</svg>`; }

seed = 11; S = []; lights.length = 0; feet.length = 0; town(); const base = S.join('');
S = []; overlay(0.4); const ov = S.join('');
fs.writeFileSync(`${OUT}/main.svg`, svg('-4500 -1200 9000 1830', 3600, 732, base + ov));
const crops = { plaza: [-800, -500, 1700, 1080], left: [-4500, -860, 3300, 1440], right: [600, -560, 2400, 1140], down: [-650, 120, 2900, 460], up: [-400, -1200, 4900, 1350], end: [2700, -1150, 1900, 1500] };
for (const [k, [x, y, w, h]] of Object.entries(crops)) { S = []; overlay(1200 / w); fs.writeFileSync(`${OUT}/zone-${k}.svg`, svg(`${x} ${y} ${w} ${h}`, 1200, Math.round(1200 * h / w), base + S.join(''))); }
console.log('ok', base.length + ov.length);

// ---------- concept thumbnails: B the Gorge, C the Canal Quarter ----------
function sky(x0, x1) {
  P(`<rect x="${x0}" y="-1000" width="${x1 - x0}" height="1600" fill="url(#gSky)"/>`);
  for (let i = 0; i < 40; i++) P(`<circle cx="${f(R(x0, x1))}" cy="${f(R(-1000, -400))}" r="2" fill="#efe6d2" opacity="${f(R(0.2, 0.7))}"/>`);
}
function lab2(x, y, t, col) { P(`<text x="${x}" y="${y}" text-anchor="middle" font-family="Sora, 'Segoe UI', Arial, sans-serif" font-weight="700" font-size="44" fill="${col}" paint-order="stroke" stroke="#0b0f17" stroke-width="12" stroke-linejoin="round">${t}</text>`); }
function route2(col, pts) { const d = 'M' + pts.map(p => `${p[0]} ${p[1] - 26}`).join('L'); P(`<path d="${d}" fill="none" stroke="#0b0f17" stroke-width="26" stroke-linejoin="round" opacity=".7"/><path d="${d}" fill="none" stroke="${col}" stroke-width="16" stroke-dasharray="44 28" stroke-linejoin="round"/>`); }
function gorge() {
  sky(-2000, 2000); lights.length = 0;
  P(`<path d="M-120 -900Q-110 -300 -80 480H80Q110 -300 120 -900z" fill="url(#gFall)" opacity=".8"/>`);
  rock([[-2000, 600], [-2000, -700], [-900, -760], [-700, -300], [-420, 120], [-330, 600]], '#161c27');
  rock([[2000, 600], [2000, -720], [900, -760], [700, -300], [420, 120], [330, 600]], '#161c27');
  const lv = [[250, 300], [80, 420], [-90, 560], [-260, 700]];
  for (const [y, inset] of lv) { block(-1950, -inset, y, y + 80, 'ishi'); block(inset, 1950, y, y + 80, 'ishi'); }
  let k = 0; for (const [y, inset] of lv) { for (let x = -1900; x < -inset - 150; x += 260) machiya(x, y, 220, 2 + (k++ % 2), { sil: true, lit: 0.8, noren: '#8e2a22' }); for (let x = inset + 40; x < 1800; x += 260) machiya(x, y, 220, 2 + (k++ % 2), { sil: true, lit: 0.8, noren: '#2c4a6e' }); }
  block(-300, 300, 250, 290, 'plaza'); planks(-420, 420, 80, 110); planks(-560, 560, -260, -230);
  keep(1200, -760); P(`<rect x="-2000" y="${W}" width="4000" height="120" fill="url(#gWater)"/>`);
  for (const l of lights) if (l.y < W && l.y > 0 && Math.abs(l.x) < 400) P(`<rect x="${f(l.x - 10)}" y="${W + 10}" width="20" height="4" fill="#ffd890" opacity=".4"/>`);
  route2('#e8503c', [[-300, 250], [-900, 250], [-900, 80], [-420, 80]]); route2('#f292a8', [[300, 250], [1200, 250], [1200, 80], [600, 80], [600, -90], [1500, -90]]);
  route2('#46b0aa', [[0, 250], [0, 440], [-300, 440]]); route2('#e0b040', [[420, 80], [560, -90], [560, -260], [-560, -260], [-700, -500], [1300, -760]]);
  lab2(0, 360, 'the plaza: a bridge over the gorge', C.cream); lab2(0, 545, 'river below: one wrong step is a life', '#46b0aa'); lab2(1400, -880, 'keep on the rim', '#e0b040');
}
function canal() {
  sky(-2000, 2000); lights.length = 0;
  P(`<path d="M-2000 140Q-1000 60 0 110T2000 90V600H-2000z" fill="#101a2b"/>`);
  block(-2000, 2000, 330, W, 'stone');
  let x = -1950, k = 0; while (x < 1900) { if (k % 3 === 1) kura(x, 330, 170, 200, { crest: true }); else machiya(x, 330, 220, 2, { sil: true, lit: 0.7, noren: ['#2c4a6e', '#8e2a22', '#e8dcc0'][k % 3] }); x += (k % 3 === 1 ? 170 : 220) + 40; k++; }
  for (let i = 0; i < 6; i++) willow(-1800 + i * 700, 330, 1);
  P(`<rect x="-2000" y="400" width="4000" height="200" fill="url(#gWater)"/>`);
  for (const bx of [-1100, 0, 1100]) P(`<path d="M${bx - 220} 400Q${bx} 250 ${bx + 220} 400" stroke="${C.stone}" stroke-width="40" fill="none"/><path d="M${bx - 220} 382Q${bx} 232 ${bx + 220} 382" stroke="${C.stoneTop}" stroke-width="8" fill="none"/>`);
  for (let i = 0; i < 5; i++) boat(-1700 + i * 800, 440, 90, true);
  route2('#e8503c', [[-200, 330], [-1900, 330]]); route2('#f292a8', [[200, 330], [1900, 330]]); route2('#46b0aa', [[0, 330], [0, 430], [-900, 430]]); route2('#e0b040', [[300, 330], [300, 60], [1500, 60]]);
  lab2(0, 200, 'the plaza: where two canals meet', C.cream); lab2(0, 560, 'every way is the same street', '#e8503c');
}
for (const [name, fn] of [['concept-gorge', gorge], ['concept-canal', canal]]) { seed = 5; S = []; fn(); fs.writeFileSync(`${OUT}/${name}.svg`, svg('-2000 -950 4000 1550', 1200, 465, S.join(''))); }
console.log('concepts ok');
