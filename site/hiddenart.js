// The hidden cave (Area 11's side quest 1), its own look (Nov 28, Adrian: "make it really look like it's ancient and magical, go crazy,
// add whatever needs adding", the War Room's light). A temple drowned in the cave: every floor is a pier of its dressed stone on the
// cave's bedrock (a carved frieze of glyphs under a worn cornice, some inlaid in old gold, some lit from inside), flagstones with gilt
// rune discs on top, stelae, crystals, fallen drums and a statue's head on them; behind, the temple's face cut into the rock (colossal
// hooded guardians in arched niches, glyph pilasters, great sigils, the cave's rock fallen over it); carved columns at the middle
// depth with a lit rune band; crystal lanterns; a sealed door at the end (its prize is later, Adrian's call). The beat hall's holes are
// framed in carved jambs whose runes light before each stone; the crack bristles with crystal; the big ones' low roof is a carved
// lintel; the stones are carved blocks and rune wheels, the big ones lit. Colours: cool stone, teal light, old gold (no purple: VI's).
// sunkart.js bakes and places the pictures (its cache, its planes, its light map); this file paints them. Every shape mine, unseen.
import { sprite, stamp } from './heroes.js';
import { TAU, clamp01, glow, hgrad, light, mix, seeded, vgrad } from './paint.js';
import { JUNGLE as J } from './rootwater.js';
import { cushion, finish, h2, lip, slabsSteps, trimTop, vn } from './mossart.js';
import { HIDDEN_GOAL as GOAL, HIDDEN_SUNK as HS, WATER_Y } from './sunkmap.js';

const { rgb, blend, ell, seg, fillPts, curve } = J;
const smooth = (u) => u * u * (3 - 2 * u);

// ---------- Colours ----------
// The temple's limestone, cool; the cave's bedrock under it; loose shale; the backdrop's stone, pressed darker; old gold; the runes' light.
export const ST = { seam: [22, 28, 34], dark: [62, 72, 78], mid: [102, 112, 114], lit: [148, 154, 148], sun: [204, 208, 194] };
const BED = { seam: [16, 22, 26], dark: [44, 54, 60], mid: [66, 78, 82], lit: [96, 106, 106], sun: [132, 140, 134] };
const SL = { seam: [12, 16, 20], dark: [38, 46, 54], mid: [60, 70, 78], lit: [90, 100, 106], sun: [138, 148, 150] };
const WS = { seam: [8, 13, 18], dark: [24, 34, 42], mid: [38, 50, 58], lit: [56, 68, 76], sun: [80, 92, 98] };
const GS = { seam: [10, 16, 22], dark: [32, 44, 52], mid: [50, 64, 72], lit: [76, 90, 96], sun: [100, 112, 116] };
const CS = { seam: [14, 20, 26], dark: [40, 50, 58], mid: [66, 78, 84], lit: [100, 110, 112], sun: [140, 148, 144] };
export const GILT = [[80, 60, 26], [152, 118, 56], [214, 178, 98], [248, 226, 164]];
export const RUNE = '130,226,240';
const RUNE_C = [150, 236, 246];
export const GMOSS = [[20, 54, 58], [34, 100, 102], [86, 186, 176]];
const CRY = [[54, 112, 134], [132, 204, 222], [228, 250, 255]];

// ---------- Glyphs: the temple's writing (mine, no real script) ----------
const GL = [
  (g) => {
    g.arc(0, 0, 0.42, 0, TAU);
    g.moveTo(0.1, 0);
    g.arc(0, 0, 0.1, 0, TAU);
  },
  (g) => {
    g.moveTo(-0.42, 0.38);
    g.lineTo(0, -0.44);
    g.lineTo(0.42, 0.38);
    g.closePath();
    g.moveTo(0, -0.05);
    g.lineTo(0, 0.5);
  },
  (g) => {
    g.arc(0, 0, 0.42, -1.9, 1.9);
    g.moveTo(-0.46, 0);
    g.lineTo(0.12, 0);
  },
  (g) => {
    g.moveTo(0, -0.5);
    g.lineTo(0, 0.5);
    g.moveTo(0, -0.28);
    g.lineTo(-0.34, -0.48);
    g.moveTo(0, 0.02);
    g.lineTo(0.34, -0.18);
    g.moveTo(0, 0.3);
    g.lineTo(-0.34, 0.1);
  },
  (g) => {
    g.arc(0, 0, 0.4, 0, Math.PI * 1.5);
    g.lineTo(0, 0.06);
  },
  (g) => {
    g.moveTo(0, -0.5);
    g.lineTo(0.42, 0);
    g.lineTo(0, 0.5);
    g.lineTo(-0.42, 0);
    g.closePath();
    g.moveTo(-0.18, 0);
    g.lineTo(0.18, 0);
  },
  (g) => {
    g.moveTo(-0.5, 0);
    g.quadraticCurveTo(0, -0.46, 0.5, 0);
    g.quadraticCurveTo(0, 0.46, -0.5, 0);
    g.moveTo(0.1, 0);
    g.arc(0, 0, 0.1, 0, TAU);
  },
  (g) => {
    g.moveTo(-0.44, -0.34);
    g.lineTo(-0.15, 0.36);
    g.lineTo(0.15, -0.34);
    g.lineTo(0.44, 0.36);
  },
  (g) => {
    g.moveTo(-0.4, -0.44);
    g.lineTo(0.4, -0.44);
    g.moveTo(0, -0.44);
    g.lineTo(0, 0.2);
    g.arc(0, 0.28, 0.08, -Math.PI / 2, Math.PI * 1.5);
    g.moveTo(-0.3, 0.46);
    g.lineTo(0.3, 0.46);
  },
];
function glyphPath(g, x, y, s, n) {
  const m = g.getTransform();
  g.translate(x, y);
  g.scale(s, s);
  GL[((n % GL.length) + GL.length) % GL.length](g);
  g.setTransform(m);
}
// One glyph: carved (a groove, its lower lip catching light), inlaid in gold, or lit from inside.
export function glyph(g, x, y, s, n, how = 'carve', a = 1) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const path = (dx, dy) => {
    g.beginPath();
    glyphPath(g, x + dx, y + dy, s, n);
  };
  if (how === 'carve') {
    path(0.5, 0.8);
    g.strokeStyle = `rgba(220,226,214,${(0.2 * a).toFixed(3)})`;
    g.lineWidth = s * 0.15;
    g.stroke();
    path(0, 0);
    g.strokeStyle = `rgba(8,12,16,${(0.6 * a).toFixed(3)})`;
    g.lineWidth = s * 0.12;
    g.stroke();
  } else if (how === 'gilt') {
    path(0, 0.4);
    g.strokeStyle = `rgba(8,12,16,${(0.5 * a).toFixed(3)})`;
    g.lineWidth = s * 0.17;
    g.stroke();
    path(0, 0);
    g.strokeStyle = rgb(GILT[1], a);
    g.lineWidth = s * 0.13;
    g.stroke();
    path(-0.25, -0.3);
    g.strokeStyle = rgb(GILT[3], 0.7 * a);
    g.lineWidth = s * 0.05;
    g.stroke();
  } else {
    path(0, 0);
    g.strokeStyle = `rgba(6,12,16,${(0.6 * a).toFixed(3)})`;
    g.lineWidth = s * 0.17;
    g.stroke();
    glow(g, RUNE, x, y, s * 1.15, 0.34 * a);
    path(0, 0);
    g.strokeStyle = rgb(RUNE_C, a);
    g.lineWidth = s * 0.1;
    g.stroke();
    path(0, 0);
    g.strokeStyle = `rgba(236,255,255,${(0.75 * a).toFixed(3)})`;
    g.lineWidth = s * 0.04;
    g.stroke();
  }
}

// A closed shape through the middles of its points: worn stone, never a sharp box.
function softPath(g, pts) {
  const n = pts.length;
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  g.beginPath();
  const s = m(pts[n - 1], pts[0]);
  g.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) {
    const q = m(pts[i], pts[(i + 1) % n]);
    g.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]);
  }
  g.closePath();
}

// Crystals: a cluster of prisms from one root, leaning out, a lit face and a shaded one, a bright arris. up -1 hangs them.
export function crystals(g, x, y, s, r, up = 1, a = 1) {
  const n = 3 + Math.floor(r() * 4);
  ell(g, `rgba(4,10,14,${(0.45 * a).toFixed(3)})`, x, y + up, s * 0.5, s * 0.08);
  const order = Array.from({ length: n }, (_, i) => i).sort((p, q) => Math.abs(q - n / 2) - Math.abs(p - n / 2));
  for (const i of order) {
    const ang = (i - (n - 1) / 2) * 0.32 + (r() - 0.5) * 0.4;
    const len = s * (0.45 + r() * 0.5) * (1.35 - Math.abs(i - (n - 1) / 2) * 0.22);
    const w = s * (0.1 + r() * 0.07);
    const bx = x + (i - (n - 1) / 2) * w * 1.1;
    const dx = Math.sin(ang);
    const dy = -Math.cos(ang) * up;
    const tip = [bx + dx * len, y + dy * len];
    const nx = -dy * up;
    const ny = dx * up;
    const L = [bx - nx * w, y - ny * w];
    const R = [bx + nx * w, y + ny * w];
    const sL = [L[0] + dx * len * 0.76, L[1] + dy * len * 0.76];
    const sR = [R[0] + dx * len * 0.76, R[1] + dy * len * 0.76];
    fillPts(g, rgb(CRY[0], a), [L, sL, tip, sR, R]);
    fillPts(g, rgb(blend(CRY[1], CRY[0], r() * 0.3), 0.92 * a), [[bx, y], [bx + dx * len * 0.78, y + dy * len * 0.78], tip, sR, R]);
    seg(g, rgb(CRY[2], 0.8 * a), 0.8, [[bx + dx * len * 0.12, y + dy * len * 0.12], tip]);
    fillPts(g, `rgba(236,255,255,${(0.5 * a).toFixed(3)})`, [[tip[0] - dx * 4 + nx * 1.2, tip[1] - dy * 4 + ny * 1.2], tip, [tip[0] - dx * 4 - nx * 0.4, tip[1] - dy * 4 - ny * 0.4]]);
  }
}

// ---------- The temple's stone ----------
// Dressed blocks in courses on one grid for the whole cave (so joined faces carry on), each worn round at its corners, chipped, now and
// then cracked, carved, sagged or fallen out; glowing moss in the joints under what juts.
const masonry = (...a) => finish(masonrySteps(...a));
function* masonrySteps(g, xa, xb, ya, yb, P, seed, mossK = 1, gaps = true) {
  g.fillStyle = rgb(blend(P.seam, P.dark, 0.45));
  g.fillRect(xa, ya, xb - xa, yb - ya);
  const rowH = (row) => 20 + h2(row, seed + 5) * 24;
  const wave = (x) => (vn(x / 300, seed + 91) - 0.5) * 8 + (vn(x / 70, seed + 92) - 0.5) * 2;
  let row = -60;
  let y = -1500;
  while (y + rowH(row) < ya - 30) y += rowH(row++);
  for (; y < yb + 30; y += rowH(row++)) {
    const h = rowH(row);
    const unit = 50 + h2(row, seed + 6) * 56;
    const off = h2(row, seed + 9) * unit;
    const jt = (k) => k * unit + off + (h2(k, row * 13 + seed) - 0.5) * 20;
    for (let k = Math.floor((xa - 160 - off) / unit); jt(k) < xb + 160; k++) {
      const x0 = jt(k);
      const x1 = jt(k + 1);
      const w = x1 - x0;
      const v = h2(k * 31 + row, seed + 2);
      const sag = v > 0.06 && v < 0.11 ? 3 : 0;
      const W = (px, py) => [px, py + wave(px) + sag];
      const yy = y + wave((x0 + x1) / 2) + sag;
      if (gaps && v < 0.045 && y > ya + 40) {
        // Fallen out: the socket's straight cut sides, the block behind it in shade, a broken piece left in its foot.
        fillPts(g, rgb(blend(P.seam, P.dark, 0.3)), [W(x0 + 1, y + 1), W(x1 - 1, y + 1), W(x1 - 1, y + h - 1), W(x0 + 1, y + h - 1)]);
        fillPts(g, rgb(blend(P.dark, P.seam, 0.35)), [W(x0 + 5, y + 6), W(x1 - 4, y + 6), W(x1 - 4, y + h - 2), W(x0 + 5, y + h - 2)]);
        fillPts(g, rgb(P.dark), [W(x0 + 3, y + h - 8), W(x0 + w * 0.4, y + h - 6), W(x0 + w * 0.55, y + h - 1), W(x0 + 3, y + h - 1)]);
        seg(g, rgb(P.sun, 0.18), 1, [W(x0 + 4, y + h - 8), W(x0 + w * 0.4, y + h - 6)]);
        continue;
      }
      // Tone in big zones first (damp, a paler run where water came down), the block's own a little on top, never a checkerboard.
      const big = vn(x0 / 340 + row * 0.05, seed + 3) * 0.7 + vn(x0 / 120 + row * 0.3, seed + 4) * 0.3;
      const base = blend(blend(P.dark, P.mid, 0.3 + 0.6 * big), v > 0.8 ? P.lit : P.dark, v > 0.8 ? 0.1 : v < 0.3 ? 0.12 : 0);
      const j = (q) => (h2(Math.round(x0) + q, row * 7 + seed) - 0.5) * 2;
      const c = 2.4;
      // Dressed square, its arrises worn off: a narrow chamfer at each corner, edges a hair out of true.
      const pts = [W(x0 + 1 + c + j(1), y + 1 + j(2)), W((x0 + x1) / 2, y + 1 + j(3) * 0.5), W(x1 - 1 - c + j(4), y + 1 + j(5)), W(x1 - 1 + j(6), y + 1 + c), W(x1 - 1 + j(7), y + h - 1 - c), W(x1 - 1 - c + j(8), y + h - 1), W((x0 + x1) / 2, y + h - 1 + j(9) * 0.5), W(x0 + 1 + c + j(10), y + h - 1), W(x0 + 1 + j(11), y + h - 1 - c), W(x0 + 1 + j(12), y + 1 + c)];
      fillPts(g, vgrad(g, yy, yy + h, [[0, rgb(blend(base, P.lit, 0.14))], [0.5, rgb(base)], [1, rgb(blend(base, P.seam, 0.2))]]), pts);
      seg(g, rgb(P.sun, 0.26), 1, [pts[0], pts[1], pts[2]]);
      seg(g, rgb(P.seam, 0.42), 1.2, [pts[5], pts[6], pts[7]]);
      if (v > 0.3 && v < 0.4) fillPts(g, rgb(P.seam, 0.75), [[x1 - 3, yy + 2], [x1 - 12 - h2(k, row) * 10, yy + 2], [x1 - 3, yy + 9 + h2(row, k) * 9]]);
      if (v > 0.18 && v < 0.27 && w > 40) seg(g, rgb(P.seam, 0.6), 0.9, [W(x0 + w * 0.4, y + 2), W(x0 + w * 0.47, y + h * 0.45), W(x0 + w * 0.41, y + h * 0.7), W(x0 + w * 0.45, y + h - 2)]);
      if (v > 0.94 && w > 50 && h > 32) glyph(g, (x0 + x1) / 2, yy + h / 2, h * 0.42, k + row, v > 0.975 ? 'glow' : 'carve');
      if (h2(Math.round(x0) + row * 11, seed + 5) < 0.2 * mossK && w > 30) cushion(g, [W(x0 + 6, y + h - 1), W((x0 + x1) / 2, y + h), W(x1 - 6, y + h - 1)], x0 + row, GMOSS, 0.6, 0.45);
    }
    yield;
  }
}

// The frieze under the cornice: a band of dressed stone with a running line of glyphs, every few inlaid in gold or lit; broken away
// in places (the rough core showing), moss hanging in the breaks. Glyphs sit on one grid for the whole cave.
function frieze(g, xa, xb, y0, s) {
  const bot = (x) => y0 + 28 + (vn(x / 60, s + 1) - 0.5) * 3.4 + (vn(x / 13, s + 2) - 0.5) * 1.4;
  const worn = (x) => vn(x / 110, 33) > 0.7;
  g.fillStyle = vgrad(g, y0 - 10, y0 + 30, [[0, rgb(ST.sun)], [0.35, rgb(blend(ST.mid, ST.lit, 0.55))], [1, rgb(blend(ST.mid, ST.dark, 0.2))]]);
  g.beginPath();
  g.moveTo(xa - 4, y0 - 12);
  for (let x = xa - 4; x <= xb + 4; x += 4) g.lineTo(x, bot(x));
  g.lineTo(xb + 4, y0 - 12);
  g.fill();
  // The moulding along its foot: a groove, then a lit roll.
  g.fillStyle = 'rgba(6,10,14,.6)';
  g.beginPath();
  for (let x = xa - 4; x <= xb + 4; x += 4) g.lineTo(x, bot(x));
  for (let x = xb + 4; x >= xa - 4; x -= 4) g.lineTo(x, bot(x) + 3.4);
  g.fill();
  g.fillStyle = rgb(ST.lit, 0.55);
  g.beginPath();
  for (let x = xa - 4; x <= xb + 4; x += 4) g.lineTo(x, bot(x) + 3.4);
  for (let x = xb + 4; x >= xa - 4; x -= 4) g.lineTo(x, bot(x) + 5.6 + (vn(x / 9, s + 5) - 0.5));
  g.fill();
  for (let i = Math.floor(xa / 30); i * 30 < xb + 30; i++) {
    const x = i * 30 + 15;
    if (worn(x)) continue;
    const v = h2(i, 71);
    glyph(g, x, y0 + 15, 11, Math.floor(h2(i, 72) * 9), v < 0.14 ? 'glow' : v < 0.34 ? 'gilt' : 'carve');
    ell(g, 'rgba(8,12,16,.5)', x + 15, y0 + 15, 1.3, 1.3);
  }
  // Where it's broken away: one ragged socket along the worn stretch, shallow at its ends, its rough core showing.
  const depth = (x) => smooth(clamp01((vn(x / 110, 33) - 0.7) / 0.08));
  const t = (q) => y0 + 3 + 5 * vn(q / 7, s + 6) + (1 - depth(q)) * 12;
  const b = (q) => bot(q) - 2 - 4 * vn(q / 6, s + 7) - (1 - depth(q)) * 10;
  for (let x = Math.floor(xa / 4) * 4; x < xb; ) {
    if (!worn(x)) {
      x += 4;
      continue;
    }
    let e = x;
    while (e < xb + 60 && worn(e)) e += 4;
    const top = [];
    const low = [];
    for (let q = x - 6; q <= e + 6; q += 3) {
      top.push([q, t(q)]);
      low.push([q, Math.max(t(q), b(q))]);
    }
    fillPts(g, rgb(blend(ST.dark, ST.seam, 0.3)), [...top, ...low.reverse()]);
    seg(g, rgb(ST.seam, 0.6), 1.2, top);
    seg(g, rgb(ST.lit, 0.35), 1, low.reverse());
    x = e;
  }
  for (let x = Math.floor(xa / 110) * 110 + 30; x < xb; x += 110) if (worn(x)) cushion(g, [[x - 18, bot(x) - 6], [x, bot(x) - 4], [x + 22, bot(x) - 6]], x, GMOSS, 0.9, 0.7);
}

// A sigil carved in a face: rings, gilt, a ring of glyphs, a lit eye in the middle.
export function sigil(g, cx, cy, R, seed, a = 1) {
  ell(g, `rgba(6,10,14,${(0.5 * a).toFixed(3)})`, cx + 1, cy + 2, R + 3, R + 3);
  g.fillStyle = rgb(blend(ST.mid, ST.dark, 0.3), a);
  g.beginPath();
  g.arc(cx, cy, R + 1, 0, TAU);
  g.fill();
  for (const [rr, c, w] of [[R, 'rgba(8,12,16,.55)', 2.2], [R * 0.72, rgb(GILT[1], 0.9), 1.8], [R * 0.36, 'rgba(8,12,16,.55)', 1.6]]) {
    g.strokeStyle = c;
    g.globalAlpha = a;
    g.lineWidth = w;
    g.beginPath();
    g.arc(cx, cy, rr, 0, TAU);
    g.stroke();
    g.globalAlpha = 1;
  }
  seg(g, rgb(GILT[3], 0.4 * a), 0.8, Array.from({ length: 9 }, (_, i) => [cx + Math.cos(-2.6 + i * 0.2) * R * 0.72, cy + Math.sin(-2.6 + i * 0.2) * R * 0.72]));
  const n = Math.max(6, Math.round(R / 3.6));
  for (let i = 0; i < n; i++) {
    const t = (i / n) * TAU;
    glyph(g, cx + Math.cos(t) * R * 0.86, cy + Math.sin(t) * R * 0.86, R * 0.2, i + seed, (i + seed) % 4 ? 'carve' : 'glow', a);
  }
  glow(g, RUNE, cx, cy, Math.min(R * 0.5, 16), 0.5 * a);
  ell(g, rgb(RUNE_C, a), cx, cy, R * 0.13, R * 0.13);
  ell(g, `rgba(240,255,255,${(0.85 * a).toFixed(3)})`, cx - R * 0.03, cy - R * 0.04, R * 0.05, R * 0.05);
}

// A floor's front: the cave's bedrock, the temple's courses built on it (their foot wandering, a few blocks hanging past it), the frieze
// and its cornice, a sigil or a niche here and there, glowing vines out of the joints, crystals at the foot, the wet band, then the shade
// that deepens toward the water and the stone shoulder of the edge.
// In steps (Dec 18), as sunkart.js's painters are.
export function* templeFace(g, p, xa, xb, foot) {
  const y0 = p.y;
  const at = () => y0;
  const s = Math.abs(p.x0 % 997);
  const r = seeded(s + 19);
  yield* slabsSteps(g, xa, xb, y0 - 4, foot + 6, BED, 611, { cw: 120, bh: 84, moss: 0.08, mossC: GMOSS });
  const base = (x) => y0 + 118 + 70 * vn(x / 170, s + 3) + 14 * vn(x / 37, 5);
  g.save();
  g.beginPath();
  g.moveTo(xa - 4, y0 - 20);
  for (let x = xa - 4; x <= xb + 4; x += 6) g.lineTo(x, base(x));
  g.lineTo(xb + 4, y0 - 20);
  g.closePath();
  g.clip();
  yield* masonrySteps(g, xa, xb, y0 + 20, y0 + 230, ST, 7);
  g.restore();
  yield;
  // Its bedding on the rock: a shade under the courses, the moss along it, a few blocks fallen and lodged lower.
  g.fillStyle = 'rgba(4,8,10,.5)';
  g.beginPath();
  for (let x = xa - 4; x <= xb + 4; x += 6) g.lineTo(x, base(x) - 1);
  for (let x = xb + 4; x >= xa - 4; x -= 6) g.lineTo(x, base(x) + 9 + 4 * vn(x / 11, 9));
  g.fill();
  for (let x = Math.floor(xa / 64) * 64; x < xb; x += 64) if (h2(Math.round(x / 64), s + 8) < 0.45) cushion(g, [[x, base(x) - 1], [x + 34, base(x + 34)], [x + 70, base(x + 70) - 1]], x + s, GMOSS, 0.8, 0.3);
  for (let x = xa + 40 + r() * 80; x < xb - 30; x += 140 + r() * 200) {
    const y = base(x) + 20 + r() * 50;
    const w = 26 + r() * 22;
    const h = 16 + r() * 10;
    const tilt = (r() - 0.5) * 0.4;
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    ell(g, 'rgba(4,8,10,.45)', 2, h / 2 + 2, w * 0.55, 4);
    softPath(g, [[-w / 2, -h / 2], [w / 2, -h / 2 + 1], [w / 2 - 1, h / 2], [-w / 2 + 1, h / 2]]);
    g.fillStyle = vgrad(g, -h / 2, h / 2, [[0, rgb(ST.lit)], [0.4, rgb(ST.mid)], [1, rgb(ST.dark)]]);
    g.fill();
    if (r() < 0.5) glyph(g, 0, 0, h * 0.5, Math.floor(r() * 9));
    g.restore();
  }
  // Quoins at each free corner: long and short stones in turn, paler and bigger than the courses, carried round onto the side.
  for (const [free, cx, d] of [[!p.jl, p.x0, 1], [!p.jr, p.x1, -1]]) {
    if (!free) continue;
    for (let y = y0 + 24, n = 0; y < base(cx) - 6; n++) {
      const h = 26 + h2(n, s + 41) * 10;
      const long = n % 2 ? 40 : 24;
      const x0 = d > 0 ? cx - 22 : cx - long;
      const x1 = d > 0 ? cx + long : cx + 22;
      const tone = blend(ST.mid, ST.lit, 0.25 + h2(n, s + 42) * 0.35);
      const j = (q) => (h2(n * 9 + q, s + 43) - 0.5) * 2.4;
      fillPts(g, rgb(blend(ST.seam, ST.dark, 0.4)), [[x0, y], [x1, y], [x1, y + h], [x0, y + h]]);
      fillPts(g, vgrad(g, y, y + h, [[0, rgb(blend(tone, ST.sun, 0.2))], [0.5, rgb(tone)], [1, rgb(blend(tone, ST.dark, 0.35))]]), [[x0 + 3 + j(1), y + 1], [x1 - 3 + j(2), y + 1], [x1 - 1, y + 3], [x1 - 1, y + h - 3], [x1 - 3 + j(3), y + h - 1], [x0 + 3 + j(4), y + h - 1], [x0 + 1, y + h - 3], [x0 + 1, y + 3]]);
      seg(g, rgb(ST.sun, 0.3), 1, [[x0 + 3, y + 1.2], [x1 - 3, y + 1.2]]);
      if (h2(n, s + 44) < 0.3) fillPts(g, rgb(ST.seam, 0.7), [[d > 0 ? x0 + 1 : x1 - 1, y + h - 2], [d > 0 ? x0 + 9 : x1 - 9, y + h - 1], [d > 0 ? x0 + 1 : x1 - 1, y + h - 10]]);
      y += h;
    }
  }
  // Big sheets the eye reads from across the room, so no course rules the face: damp dark runs down from the cornice, a pale salt
  // run here and there, pads of glowing moss on the courses.
  for (let x = xa + r() * 60; x < xb; x += 70 + r() * 130) {
    const len = 60 + r() * 170;
    const w = 20 + r() * 46;
    const salt = r() < 0.25;
    const c = salt ? '200,214,206' : '6,14,18';
    const ya = y0 + 30;
    g.fillStyle = vgrad(g, ya, ya + len, [[0, `rgba(${c},${salt ? 0.12 : 0.34})`], [1, `rgba(${c},0)`]]);
    g.beginPath();
    g.moveTo(x, ya);
    g.bezierCurveTo(x + w * 0.3, ya + len * 0.4, x - w * 0.1, ya + len * 0.7, x + w * 0.35, ya + len);
    g.bezierCurveTo(x + w * 0.6, ya + len * 0.8, x + w * 1.1, ya + len * 0.4, x + w, ya);
    g.fill();
  }
  for (let x = xa + 40 + r() * 100; x < xb - 40; x += 120 + r() * 200) {
    const y = y0 + 50 + r() * 70;
    const len = 30 + r() * 50;
    cushion(g, [[x, y + 2], [x + len * 0.3, y], [x + len * 0.7, y - 1], [x + len, y + 1]], x, GMOSS, 0.9, 0.25);
  }
  frieze(g, xa, xb, y0, s);
  // A sigil or a niche now and then, on one grid for the cave, clear of the face's ends.
  for (let k = Math.floor(xa / 260); k * 260 < xb; k++) {
    const cx = k * 260 + 130 + (h2(k, 82) - 0.5) * 80;
    if (cx < p.x0 + 46 || cx > p.x1 - 46 || h2(k, 81) > 0.62) continue;
    if (h2(k, 83) < 0.5) sigil(g, cx, y0 + 70, 22, k);
    else {
      // A niche: a round-headed recess, a crystal standing in it lit from below.
      const hw = 15;
      const top = y0 + 46;
      const bt = y0 + 100;
      g.strokeStyle = rgb(ST.lit, 0.7);
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(cx - hw - 2, bt);
      g.lineTo(cx - hw - 2, top + hw);
      g.arc(cx, top + hw, hw + 2, Math.PI, 0);
      g.lineTo(cx + hw + 2, bt);
      g.stroke();
      g.fillStyle = vgrad(g, top, bt, [[0, '#04080c'], [1, '#10222a']]);
      g.beginPath();
      g.moveTo(cx - hw, bt);
      g.lineTo(cx - hw, top + hw);
      g.arc(cx, top + hw, hw, Math.PI, 0);
      g.lineTo(cx + hw, bt);
      g.fill();
      glow(g, RUNE, cx, bt - 8, 16, 0.5);
      crystals(g, cx, bt - 2, 22, seeded(k * 7 + 3));
      fillPts(g, rgb(ST.lit), [[cx - hw - 5, bt], [cx + hw + 5, bt], [cx + hw + 3, bt + 5], [cx - hw - 3, bt + 5]]);
    }
  }
  // Vines of glowing moss out of the joints under the frieze.
  for (let x = xa + 30 + r() * 60; x < xb - 30; x += 70 + r() * 150) {
    const y = y0 + 30;
    const len = 30 + r() * 120;
    const bend = (r() - 0.5) * 24;
    curve(g, 'rgba(4,8,10,.4)', 2.6, x + 1.4, y + 1, x + bend * 0.3 + 1.4, y + len * 0.6, x + bend + 1.4, y + len);
    curve(g, rgb(GMOSS[0]), 1.3 + r(), x, y, x + bend * 0.3, y + len * 0.6, x + bend, y + len);
    for (let t = 0.08; t < 1; t += 0.1) if (r() < 0.65) ell(g, rgb(blend(GMOSS[1], GMOSS[2], r() * 0.8)), x + bend * t * t + (r() - 0.5) * 6, y + len * t, 2.4, 1.4, r() * 3);
    glow(g, RUNE, x + bend, y + len + 2, 6, 0.6);
    ell(g, rgb(RUNE_C), x + bend, y + len + 1.5, 1.5, 1.8);
  }
  // Crystals pushing out of the rock lower down.
  for (let x = xa + 60 + r() * 120; x < xb - 40; x += 160 + r() * 240) crystals(g, x, base(x) + 60 + r() * 60, 18 + r() * 16, r, 1, 0.9);
  if (foot > WATER_Y - 30) {
    const top = (x) => WATER_Y - 44 - 14 * vn(x / 37, 31) - 6 * vn(x / 9, 32);
    g.fillStyle = 'rgba(6,20,26,.7)';
    g.beginPath();
    for (let x = xa; x <= xb + 3; x += 3) g.lineTo(x, top(x));
    g.lineTo(xb + 3, foot + 6);
    g.lineTo(xa, foot + 6);
    g.fill();
    for (let x = xa; x < xb; x += 6) if (vn(x / 21, 34) > 0.45) seg(g, 'rgba(170,226,236,.28)', 1, [[x, top(x) - 0.5], [x + 6, top(x + 6) - 0.5]]);
  }
  // Light falling down the face from the top, then the shade toward the water.
  g.fillStyle = vgrad(g, y0, y0 + 90, [[0, 'rgba(255,248,228,.08)'], [1, 'rgba(255,248,228,0)']]);
  g.fillRect(xa, y0, xb - xa, 90);
  g.fillStyle = vgrad(g, y0 + 40, WATER_Y + 40, [[0, 'rgba(3,8,12,0)'], [1, 'rgba(3,8,12,.62)']]);
  g.fillRect(xa, y0 + 40, xb - xa, foot - y0);
  trimTop(g, at, xa, xb);
  lip(g, at, xa, xb, 'stone', p.x0, { k: 0.8 });
}

// The top: big worn flagstones, glowing moss in the joints and thick at the back, a gilt rune disc inlaid every so often.
export function templeTop(g, p, D) {
  const a = p.x0;
  const b = p.x1;
  const T = D;
  const r = seeded(a * 5 + b + 3);
  g.save();
  g.beginPath();
  g.moveTo(a, T);
  for (let x = a; x <= b; x += 5) g.lineTo(x, 0.4 + 2 * vn(x / 17, 81));
  g.lineTo(b, T);
  g.closePath();
  g.clip();
  g.fillStyle = rgb(blend(GMOSS[0], ST.seam, 0.4));
  g.fillRect(a, 0, b - a, T);
  for (let row = 0; row < 2; row++) {
    const y0 = row * (T / 2);
    for (let x = a - r() * 40; x < b; ) {
      const w = 40 + r() * 46;
      const j = () => (r() - 0.5) * 2.2;
      const tone = blend(ST.mid, ST.lit, 0.3 + r() * 0.5 + row * 0.12);
      softPath(g, [[x + 1.6 + j(), y0 + 1.4 + j()], [x + w - 1.6 + j(), y0 + 1.4 + j()], [x + w - 1.6 + j(), y0 + T / 2 - 1.4 + j()], [x + 1.6 + j(), y0 + T / 2 - 1.4 + j()]]);
      g.fillStyle = rgb(tone);
      g.fill();
      seg(g, rgb(ST.sun, 0.3), 0.8, [[x + 3, y0 + T / 2 - 1.8], [x + w - 3, y0 + T / 2 - 1.8]]);
      if (r() < 0.22) seg(g, rgb(ST.seam, 0.5), 0.7, [[x + w * 0.3, y0 + 2], [x + w * 0.5, y0 + T / 4], [x + w * 0.44, y0 + T / 2 - 2]]);
      x += w;
    }
  }
  for (let i = Math.ceil(a / 150); i * 150 < b; i++) {
    const cx = i * 150 + (h2(i, 4) - 0.5) * 40;
    if (cx < a + 24 || cx > b - 24 || h2(i, 5) < 0.35) continue;
    g.save();
    g.translate(cx, T * 0.55);
    g.scale(1, 0.42);
    g.strokeStyle = 'rgba(8,12,16,.5)';
    g.lineWidth = 3.2;
    g.beginPath();
    g.arc(0, 0, 15, 0, TAU);
    g.stroke();
    g.strokeStyle = rgb(GILT[2]);
    g.lineWidth = 1.8;
    g.beginPath();
    g.arc(0, 0, 15, 0, TAU);
    g.stroke();
    for (let k = 0; k < 6; k++) {
      const t = (k / 6) * TAU + i;
      seg(g, rgb(GILT[1]), 1.4, [[Math.cos(t) * 6, Math.sin(t) * 6], [Math.cos(t) * 11, Math.sin(t) * 11]]);
    }
    ell(g, rgb(RUNE_C), 0, 0, 3.4, 3.4);
    g.restore();
  }
  for (let i = 0; i < (b - a) / 5; i++) {
    const y = r() ** 2.2 * T * 0.8;
    ell(g, rgb(blend(GMOSS[0], GMOSS[1], r()), 0.75), a + r() * (b - a), y, 4 + r() * 9, 1.1 + r() * 1.6);
  }
  g.fillStyle = vgrad(g, 0, 9, [[0, 'rgba(4,10,14,.6)'], [1, 'rgba(4,10,14,0)']]);
  g.fillRect(a, 0, b - a, 9);
  g.fillStyle = vgrad(g, T - 8, T, [[0, 'rgba(240,250,244,0)'], [1, 'rgba(240,250,244,.22)']]);
  g.fillRect(a, T - 8, b - a, 8);
  g.restore();
}

// Loose shale: thin plates in layers, a broken block of the temple caught in them now and then.
export function* slateFace(g, p, xa, xb, foot) {
  const y0 = p.y;
  const at = () => y0;
  const r = seeded(p.x0 + 5);
  yield* slabsSteps(g, xa, xb, y0 - 4, foot + 6, SL, 613, { cw: 52, bh: 15, moss: 0.04, mossC: GMOSS });
  for (let x = xa + 50 + r() * 60; x < xb - 30; x += 110 + r() * 160) {
    const y = y0 + 30 + r() * 90;
    const w = 24 + r() * 18;
    const h = 15 + r() * 8;
    softPath(g, [[x - w / 2, y], [x + w / 2, y + (r() - 0.5) * 6], [x + w / 2 - 2, y + h], [x - w / 2 + 2, y + h]]);
    g.fillStyle = vgrad(g, y, y + h, [[0, rgb(ST.mid)], [1, rgb(ST.dark)]]);
    g.fill();
    if (r() < 0.6) glyph(g, x, y + h / 2, h * 0.5, Math.floor(r() * 9));
  }
  g.fillStyle = vgrad(g, y0 + 20, WATER_Y + 40, [[0, 'rgba(3,8,12,0)'], [1, 'rgba(3,8,12,.6)']]);
  g.fillRect(xa, y0, xb - xa, foot - y0 + 6);
  trimTop(g, at, xa, xb);
  lip(g, at, xa, xb, 'slate', p.x0, { k: 0.7 });
}
export function slateTop(g, p, D) {
  const a = p.x0;
  const b = p.x1;
  const r = seeded(a + 9);
  g.fillStyle = rgb(SL.dark);
  g.fillRect(a, 0, b - a, D);
  for (let i = 0; i < (b - a) / 3; i++) {
    const x = a + r() * (b - a);
    const y = r() * D;
    const w = 5 + r() * 12;
    fillPts(g, rgb(blend(SL.mid, SL.lit, r())), [[x - w / 2, y], [x + w / 2, y - 1 + r() * 2], [x + w / 2 - 2, y + 2.4], [x - w / 2 + 1, y + 2.2]]);
  }
  g.fillStyle = vgrad(g, 0, 8, [[0, 'rgba(4,8,12,.6)'], [1, 'rgba(4,8,12,0)']]);
  g.fillRect(a, 0, b - a, 8);
}

// ---------- What stands on the floors ----------
function stela(g, x, y, r) {
  const w = 8 + r() * 5;
  const h = 26 + r() * 30;
  const tilt = (r() - 0.5) * 0.16;
  ell(g, 'rgba(4,8,10,.5)', x + 2, y + 1, w * 1.7, 3.4);
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  const pts = [[-w, 0], [-w * 0.94, -h + w], [-w * 0.6, -h - w * 0.15], [0, -h - w * 0.45], [w * 0.6, -h - w * 0.15], [w * 0.94, -h + w], [w, 0]];
  softPath(g, [...pts, [0, 1]]);
  g.fillStyle = hgrad(g, -w, w, [[0, rgb(ST.dark)], [0.55, rgb(ST.mid)], [0.85, rgb(ST.lit)], [1, rgb(ST.mid)]]);
  g.fill();
  const n = Math.floor((h - 8) / 12);
  const lit = Math.floor(r() * n);
  for (let i = 0; i < n; i++) glyph(g, 0, -h + 6 + i * 12, 8, Math.floor(r() * 9), i === lit ? 'glow' : 'carve');
  if (r() < 0.4) fillPts(g, rgb(ST.seam, 0.85), [[w * 0.2, -h - w * 0.35], [w, -h + w * 0.4], [w * 0.4, -h + w * 0.8]]);
  g.restore();
  cushion(g, [[x - w * 1.6, y], [x, y - 1.5], [x + w * 1.6, y]], x, GMOSS, 0.8, 0.2);
}
function drum(g, x, y, r) {
  const R = 9 + r() * 6;
  const h = 10 + r() * 18;
  ell(g, 'rgba(4,8,10,.5)', x + 2, y + 1, R * 1.5, 3);
  const top = (t) => y - h + (vn(t * 4 + x, 5) - 0.5) * 7;
  const pts = [[x - R, y]];
  for (let k = 0; k <= 8; k++) pts.push([x - R + (k / 8) * 2 * R, top(k / 8)]);
  pts.push([x + R, y]);
  fillPts(g, hgrad(g, x - R, x + R, [[0, rgb(ST.dark)], [0.6, rgb(ST.mid)], [0.85, rgb(ST.lit)], [1, rgb(ST.mid)]]), pts);
  for (let f = -0.66; f <= 0.7; f += 0.33) seg(g, 'rgba(8,12,16,.28)', 1, [[x + Math.sin(f) * R, top(0.5 + f / 2) + 3], [x + Math.sin(f) * R, y - 1]]);
  seg(g, rgb(ST.sun, 0.35), 1, pts.slice(1, 9));
  cushion(g, pts.slice(2, 8).map(([px, py]) => [px, py + 1]), x, GMOSS, 0.6, 0.4);
}
// A statue's head, fallen and half sunk: the hood's curve, a closed eye, a crack through it.
function head(g, x, y, r) {
  const s = 14 + r() * 6;
  const d = r() < 0.5 ? -1 : 1;
  ell(g, 'rgba(4,8,10,.55)', x, y + 1, s * 1.5, 4);
  g.save();
  g.translate(x, y - s * 0.55);
  g.scale(d, 1);
  g.rotate(0.35);
  softPath(g, [[-s, s * 0.6], [-s * 1.05, -s * 0.2], [-s * 0.5, -s * 0.95], [s * 0.3, -s * 1.02], [s * 0.95, -s * 0.45], [s * 1.0, s * 0.5], [0, s * 0.75]]);
  g.fillStyle = hgrad(g, -s, s, [[0, rgb(ST.dark)], [0.6, rgb(ST.mid)], [1, rgb(ST.lit)]]);
  g.fill();
  // The face's plane inside the hood, in shade; one closed eye; the brow.
  softPath(g, [[-s * 0.1, s * 0.6], [-s * 0.25, -s * 0.3], [s * 0.35, -s * 0.55], [s * 0.85, -s * 0.15], [s * 0.8, s * 0.5]]);
  g.fillStyle = rgb(blend(ST.dark, ST.mid, 0.5));
  g.fill();
  curve(g, 'rgba(8,12,16,.7)', 1.4, s * 0.2, -s * 0.05, s * 0.4, s * 0.06, s * 0.6, -s * 0.05);
  curve(g, rgb(ST.sun, 0.35), 1, s * 0.15, -s * 0.2, s * 0.4, -s * 0.3, s * 0.65, -s * 0.2);
  seg(g, 'rgba(8,12,16,.6)', 1, [[-s * 0.6, -s * 0.7], [-s * 0.3, -s * 0.2], [-s * 0.45, s * 0.3]]);
  g.restore();
  cushion(g, [[x - s * 1.4, y], [x - s * 0.4, y - s * 0.9], [x + s * 0.4, y - s * 1.0]], x, GMOSS, 0.7, 0.3);
}
function rubble(g, x, y, r) {
  for (let k = 0; k < 2 + r() * 3; k++) {
    const w = 8 + r() * 10;
    const h = 5 + r() * 6;
    const px = x + (r() - 0.5) * 26;
    ell(g, 'rgba(4,8,10,.45)', px + 1, y + 1, w * 0.7, 2);
    softPath(g, [[px - w / 2, y], [px - w / 2 + 1, y - h], [px + w / 2 - 1, y - h - (r() - 0.5) * 3], [px + w / 2, y]]);
    g.fillStyle = vgrad(g, y - h, y, [[0, rgb(ST.lit)], [0.4, rgb(ST.mid)], [1, rgb(ST.dark)]]);
    g.fill();
  }
}
function fungi(g, x, y, r) {
  for (let k = 0; k < 3 + r() * 4; k++) {
    const px = x + (r() - 0.5) * 22;
    const s = 4 + r() * 6;
    seg(g, '#86aebe', Math.max(1, s * 0.22), [[px, y], [px + (r() - 0.5) * 2, y - s * 1.4]]);
    g.fillStyle = '#bfeaf6';
    g.beginPath();
    g.ellipse(px, y - s * 1.4, s * 0.62, s * 0.42, 0, Math.PI, TAU);
    g.fill();
    ell(g, 'rgba(255,255,255,.7)', px + s * 0.15, y - s * 1.6, s * 0.22, s * 0.09);
  }
  glow(g, RUNE, x, y - 8, 22, 0.35);
}
// One stretch of a floor's dressing (sunkart.js bakes it in 420s): a bank of rubble and glowing moss along the back, so floor and wall
// never meet on a line, then stelae, crystals, drums, a head, rubble, fungus, clear of `busy` (flags, lamps, the shrine).
export function templeDress(g, p, c0, c1) {
  const r = seeded(Math.round(c0 * 5 + p.y + 7));
  const y = p.y;
  const free = (x) => Math.min(p.jl ? 1 : clamp01((x - p.x0) / 30), p.jr ? 1 : clamp01((p.x1 - x) / 30));
  const bank = (x) => (3 + 10 * vn(x / 60, 111) ** 1.6 + 3 * vn(x / 13, 112)) * free(x);
  g.fillStyle = '#121e24';
  g.beginPath();
  g.moveTo(c0, y + 4);
  for (let x = c0; x <= c1; x += 4) g.lineTo(x, y + 2 - bank(x));
  g.lineTo(c1, y + 4);
  g.fill();
  for (const [f, k] of [[1, 0.8], [0.5, 1]]) {
    for (let x = c0 - 10; x < c1; x += 70) {
      const line = [];
      for (let q = x; q <= x + 84; q += 7) if (q > p.x0 + 2 && q < p.x1 - 2) line.push([q, y + 2 - bank(q) * f]);
      if (line.length > 3) cushion(g, line, x + f * 10, GMOSS.map((c) => blend(c, [10, 20, 24], f * 0.35)), k);
    }
  }
  for (let x = c0 + r() * 50; x < c1; x += 46 + r() * 80) {
    if (x < p.x0 + 18 || x > p.x1 - 18 || p.busy?.(x)) continue;
    const t = r();
    if (t < 0.2) stela(g, x, y + 2, r);
    else if (t < 0.42) crystals(g, x, y + 2, 16 + r() * 22, r);
    else if (t < 0.54) drum(g, x, y + 2, r);
    else if (t < 0.62) head(g, x, y + 2, r);
    else if (t < 0.8) rubble(g, x, y + 2, r);
    else fungi(g, x, y + 2, r);
  }
}

// ---------- Behind: the temple's face cut into the cave ----------
const BAY = 360;
// A guardian in his niche: hooded, his hands folded on the pommel of a long blade point-down before him, the robe falling in folds;
// his eyes the faintest light. Broken ones have lost the head and a shoulder.
function guardian(g, cx, top, base, broken, r) {
  const H = base - top;
  const PRO = [[0, 5], [0.04, 15], [0.13, 17], [0.17, 33], [0.25, 41], [1, 50]];
  const w = (t) => {
    const i = PRO.findIndex(([u]) => u >= t);
    if (i <= 0) return PRO[0][1];
    const [u0, w0] = PRO[i - 1];
    const [u1, w1] = PRO[i];
    return mix(w0, w1, (t - u0) / (u1 - u0));
  };
  const L = [];
  const R = [];
  for (let k = 0; k <= 24; k++) {
    const t = k / 24;
    const y = top + t * H;
    const ww = w(t) * (1 + (vn(t * 9 + cx, 3) - 0.5) * 0.04);
    L.push([cx - ww, y]);
    R.push([cx + ww, y]);
  }
  const out = [[cx, top - 14], ...R, ...L.reverse()];
  g.save();
  softPath(g, out);
  g.fillStyle = hgrad(g, cx - 52, cx + 52, [[0, rgb(GS.dark)], [0.5, rgb(GS.mid)], [0.8, rgb(GS.lit)], [1, rgb(GS.mid)]]);
  g.fill();
  g.clip();
  // The folds: long curves down the robe, each a shade with a lit edge beside it.
  for (let f = -0.8; f <= 0.81; f += 0.27) {
    const x = cx + f * 44;
    curve(g, rgb(GS.seam, 0.45), 3, x, top + H * 0.3, x + f * 8, top + H * 0.65, x + f * 20, base);
    curve(g, rgb(GS.sun, 0.14), 1.4, x + 3, top + H * 0.3, x + 3 + f * 8, top + H * 0.65, x + 3 + f * 20, base);
  }
  // The hood's opening: the face in deep shade, two faint lights for eyes.
  softPath(g, [[cx - 13, top + 12], [cx, top + 2], [cx + 13, top + 12], [cx + 12, top + 40], [cx, top + 48], [cx - 12, top + 40]]);
  g.fillStyle = rgb(GS.seam);
  g.fill();
  if (!broken) {
    for (const d of [-5, 5]) {
      glow(g, RUNE, cx + d, top + 24, 6, 0.5);
      ell(g, rgb(RUNE_C, 0.8), cx + d, top + 24, 1.6, 0.9);
    }
  }
  // The blade, point down, and the hands folded on its pommel.
  const bt = top + H * 0.26;
  fillPts(g, hgrad(g, cx - 8, cx + 8, [[0, rgb(GS.dark)], [0.6, rgb(GS.lit)], [1, rgb(GS.mid)]]), [[cx - 7, bt + 16], [cx + 7, bt + 16], [cx + 5, base - 50], [cx, base - 26], [cx - 5, base - 50]]);
  seg(g, rgb(GS.sun, 0.3), 1, [[cx + 2, bt + 18], [cx + 1.5, base - 40]]);
  fillPts(g, rgb(GS.mid), [[cx - 26, bt + 10], [cx + 26, bt + 10], [cx + 22, bt + 18], [cx - 22, bt + 18]]);
  softPath(g, [[cx - 22, bt - 10], [cx, bt - 18], [cx + 22, bt - 10], [cx + 18, bt + 8], [cx - 18, bt + 8]]);
  g.fillStyle = hgrad(g, cx - 22, cx + 22, [[0, rgb(GS.dark)], [0.65, rgb(GS.lit)], [1, rgb(GS.mid)]]);
  g.fill();
  seg(g, rgb(GS.seam, 0.5), 1.2, [[cx - 4, bt - 14], [cx - 2, bt + 6]]);
  g.restore();
  if (broken) {
    // Broken off at the neck and one shoulder: the cut rough, crystal grown in it.
    const d = h2(cx, 3) < 0.5 ? -1 : 1;
    g.save();
    g.globalCompositeOperation = 'destination-out';
    const jag = [[cx - 90, top - 30]];
    for (let k = 0; k <= 10; k++) jag.push([cx - 70 + k * 14, top + 40 + (d * (k - 5)) * 7 + (h2(k, cx) - 0.5) * 14]);
    jag.push([cx + 90, top - 30]);
    fillPts(g, '#000', jag);
    g.restore();
    crystals(g, cx + d * 20, top + 46 - d * 6, 46, r, 1, 0.5);
  }
}
// A bay of the temple's face: the niche's carved surround, its dark, the guardian or a great sigil in it, the plinth under it.
function bay(g, cx, k) {
  const v = h2(k, 501);
  const hw = 80;
  const spring = 30 + h2(k, 502) * 24;
  const r = seeded(k * 13 + 5);
  // The surround, a band of voussoirs, each its own block.
  for (let i = 0; i < 13; i++) {
    const a0 = Math.PI + (i / 13) * Math.PI;
    const a1 = a0 + Math.PI / 13;
    const p = (rr, t) => [cx + Math.cos(t) * rr, spring + Math.sin(t) * rr];
    fillPts(g, rgb(blend(WS.mid, WS.lit, h2(i, k) * 0.6)), [p(hw, a0 + 0.015), p(hw + 22, a0 + 0.015), p(hw + 22, a1 - 0.015), p(hw, a1 - 0.015)]);
  }
  fillPts(g, rgb(WS.lit), [[cx - 13, spring - hw - 30], [cx + 13, spring - hw - 30], [cx + 10, spring - hw + 4], [cx - 10, spring - hw + 4]]);
  glyph(g, cx, spring - hw - 14, 12, k, 'glow', 0.7);
  for (const d of [-1, 1]) {
    for (let y = spring, n = 0; y < 560; y += 30, n++) {
      const x = cx + d * (hw + 11);
      softPath(g, [[x - 11, y + 1], [x + 11, y + 1], [x + 11, y + 29], [x - 11, y + 29]]);
      g.fillStyle = rgb(blend(WS.dark, WS.lit, 0.35 + h2(n, k + d) * 0.4));
      g.fill();
    }
  }
  // Its dark.
  g.fillStyle = vgrad(g, spring - hw, 560, [[0, 'rgba(2,5,8,.95)'], [0.6, 'rgba(4,10,14,.88)'], [1, 'rgba(6,14,18,.8)']]);
  g.beginPath();
  g.moveTo(cx - hw, 560);
  g.lineTo(cx - hw, spring);
  g.arc(cx, spring, hw, Math.PI, 0);
  g.lineTo(cx + hw, 560);
  g.fill();
  if (v < 0.36) sigil(g, cx, spring + 90, 54, k, 0.7);
  else {
    guardian(g, cx, spring - hw + 34, 330, v < 0.5, r);
    // The plinth he stands on, a line of glyphs along it, and its die down into the water: one built mass, the niche's sides behind.
    fillPts(g, hgrad(g, cx - 60, cx + 60, [[0, rgb(GS.dark)], [0.7, rgb(GS.mid)], [1, rgb(GS.dark)]]), [[cx - 60, 368], [cx + 60, 368], [cx + 64, 560], [cx - 64, 560]]);
    softPath(g, [[cx - 70, 330], [cx + 70, 330], [cx + 72, 372], [cx - 72, 372]]);
    g.fillStyle = vgrad(g, 330, 372, [[0, rgb(GS.mid)], [0.3, rgb(blend(GS.mid, GS.dark, 0.4))], [1, rgb(GS.dark)]]);
    g.fill();
    for (let i = -2; i <= 2; i++) glyph(g, cx + i * 24, 351, 11, i + k, i === 0 ? 'glow' : 'carve', 0.8);
  }
}
function pilaster(g, x, k) {
  const r = seeded(k * 7 + 1);
  const ed = (y, d) => x + d * (22 + (vn(y / 40, k + d) - 0.5) * 3);
  const pts = [];
  for (let y = -300; y <= 560; y += 20) pts.push([ed(y, 1), y]);
  for (let y = 560; y >= -300; y -= 20) pts.push([ed(y, -1), y]);
  fillPts(g, hgrad(g, x - 22, x + 22, [[0, rgb(WS.dark)], [0.6, rgb(WS.mid)], [0.86, rgb(WS.lit)], [1, rgb(WS.mid)]]), pts);
  for (let y = -270, n = 0; y < 540; y += 34, n++) glyph(g, x, y, 14, n + k * 3, h2(n, k) < 0.1 ? 'glow' : 'carve', 0.8);
  // Its capital, stepped out at the top.
  for (const [y, w, h] of [[-330, 34, 14], [-316, 28, 10]]) fillPts(g, rgb(blend(WS.mid, WS.lit, 0.4)), [[x - w, y], [x + w, y], [x + w - 2, y + h], [x - w + 2, y + h]]);
  if (r() < 0.5) crystals(g, x + (r() - 0.5) * 20, 480, 40 + r() * 30, r, 1, 0.45);
}
// The tile's x0..x1, painted over the cave's slabs (sunkart.js caveWall): bays and pilasters on one grid for the cave, every few bays
// fallen in (rock only), the cave's rock hanging down over the face's top and crystals at its foot.
export function* templeWall(g, x0, x1, rockP, rockMoss) {
  for (let k = Math.floor((x0 - BAY) / BAY); k * BAY < x1 + BAY; k++) {
    if (h2(k, 500) < 0.16) continue;
    bay(g, k * BAY + BAY / 2, k);
    yield;
  }
  for (let k = Math.floor((x0 - BAY) / BAY); k * BAY < x1 + BAY; k++) if (h2(k, 500) >= 0.16 || h2(k - 1, 500) >= 0.16) pilaster(g, k * BAY, k);
  // The cave's rock over the top of it, deep in places.
  const hang = (x) => -250 + 190 * vn(x / 300, 7) + 60 * vn(x / 80, 8);
  g.save();
  g.beginPath();
  g.moveTo(x0 - 4, -560);
  for (let x = x0 - 4; x <= x1 + 4; x += 6) g.lineTo(x, hang(x));
  g.lineTo(x1 + 4, -560);
  g.clip();
  yield* slabsSteps(g, x0 - 4, x1 + 4, -560, 200, rockP, 557, { cw: 150, bh: 110, moss: 0.08, mossC: rockMoss });
  g.restore();
  g.fillStyle = 'rgba(2,5,8,.55)';
  g.beginPath();
  for (let x = x0 - 4; x <= x1 + 4; x += 6) g.lineTo(x, hang(x) - 2);
  for (let x = x1 + 4; x >= x0 - 4; x -= 6) g.lineTo(x, hang(x) + 22);
  g.fill();
  const r = seeded(x0 + 11);
  for (let x = x0 + r() * 120; x < x1; x += 140 + r() * 200) crystals(g, x, 440 + r() * 60, 30 + r() * 50, r, 1, 0.4);
}

// ---------- The columns at the middle depth ----------
// A carved column from the water to the roof: drums, flutes, a band of lit runes; some snapped, crystal grown in the break.
export function templeColumn(g, x, c, bottom, k) {
  const r = seeded(k * 17 + 3);
  const broken = h2(k, 61) < 0.4;
  const R = 30;
  const top = broken ? c + 90 + r() * 120 : c - 60;
  const half = (y) => R * (1 - 0.07 * clamp01((y - top) / (bottom - top))) + 2 * (vn(y / 50, k) - 0.5);
  const tp = (t) => top + (broken ? (vn(t * 5 + k, 9) - 0.5) * 26 + (t - 0.5) * 30 * (h2(k, 62) < 0.5 ? 1 : -1) : 0);
  const pts = [];
  for (let k2 = 0; k2 <= 10; k2++) pts.push([x - half(top) + (k2 / 10) * 2 * half(top), tp(k2 / 10)]);
  for (let y = top + 20; y <= bottom; y += 20) pts.push([x + half(y), y]);
  for (let y = bottom; y >= top + 20; y -= 20) pts.push([x - half(y), y]);
  g.save();
  fillPts(g, hgrad(g, x - R, x + R, [[0, rgb(CS.dark)], [0.5, rgb(CS.mid)], [0.78, rgb(CS.lit)], [1, rgb(CS.dark)]]), pts);
  g.clip();
  for (const f of [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]) {
    const fx = x + Math.sin(f * 1.3) * R;
    seg(g, `rgba(10,14,18,${(0.22 * Math.cos(f)).toFixed(3)})`, 2.2 * Math.cos(f), [[fx, top - 30], [fx + 1, bottom]]);
    seg(g, `rgba(200,210,206,${(0.07 * Math.cos(f)).toFixed(3)})`, 1, [[fx + 2.4, top - 30], [fx + 3.4, bottom]]);
  }
  for (let y = top + 50 + h2(k, 63) * 30; y < bottom; y += 66) {
    g.strokeStyle = 'rgba(8,12,16,.5)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.ellipse(x, y, R + 2, 4, 0, 0, Math.PI);
    g.stroke();
  }
  // The rune band, a third of the way up from the floors: glyphs that turn with the drum.
  const band = mix(top, 420, 0.35) + 40;
  g.fillStyle = 'rgba(6,10,14,.45)';
  g.fillRect(x - R - 2, band - 13, 2 * R + 4, 26);
  for (let i = 0; i < 9; i++) {
    const t = -1.25 + (i / 8) * 2.5;
    const sx = x + Math.sin(t) * R * 0.92;
    const s = 11 * Math.cos(t);
    if (s < 3) continue;
    g.save();
    g.translate(sx, band);
    g.scale(Math.cos(t), 1);
    glyph(g, 0, 0, 11, i + k, i % 3 ? 'carve' : 'glow');
    g.restore();
  }
  g.restore();
  if (!broken) {
    // The capital: a cushion, then the slab the roof rests on.
    for (const [y, w, h] of [[top - 18, R + 8, 18], [top - 34, R + 16, 16]]) {
      softPath(g, [[x - w, y], [x + w, y], [x + w - 4, y + h], [x - w + 4, y + h]]);
      g.fillStyle = vgrad(g, y, y + h, [[0, rgb(CS.lit)], [1, rgb(CS.dark)]]);
      g.fill();
    }
  } else crystals(g, x + (r() - 0.5) * 16, top + 6, 50, r, 1, 0.85);
  for (let n = 0; n < 4; n++) {
    const vx = x - R + 6 + r() * (2 * R - 12);
    const vy = top + (broken ? 14 : 0) + r() * 30;
    const len = 30 + r() * 80;
    curve(g, rgb(GMOSS[0]), 1.4, vx, vy, vx + (r() - 0.5) * 10, vy + len * 0.6, vx + (r() - 0.5) * 14, vy + len);
    glow(g, RUNE, vx, vy + len, 5, 0.5);
  }
}

// ---------- The sealed door at the end (Adrian: the prize later) ----------
export function shrineArt(g) {
  const cx = GOAL.x;
  const fy = GOAL.y;
  const r = seeded(6151);
  // Steps up to it along the floor's back.
  for (const [dy, w] of [[0, 120], [-7, 104], [-14, 92]]) {
    softPath(g, [[cx - w, fy + dy + 1], [cx - w + 3, fy + dy - 7], [cx + w - 3, fy + dy - 7], [cx + w, fy + dy + 1]]);
    g.fillStyle = vgrad(g, fy + dy - 7, fy + dy + 1, [[0, rgb(ST.sun)], [0.3, rgb(ST.lit)], [1, rgb(ST.dark)]]);
    g.fill();
  }
  const base = fy - 20;
  const sp = base - 118;
  // The door: two leaves of one stone, the great sigil across both.
  g.fillStyle = vgrad(g, sp - 70, base, [[0, rgb(ST.dark)], [1, rgb(blend(ST.dark, ST.mid, 0.5))]]);
  g.beginPath();
  g.moveTo(cx - 62, base);
  g.lineTo(cx - 62, sp);
  g.arc(cx, sp, 62, Math.PI, 0);
  g.lineTo(cx + 62, base);
  g.fill();
  seg(g, 'rgba(6,10,14,.7)', 1.6, [[cx, sp - 60], [cx + 0.5, sp], [cx - 0.5, base]]);
  sigil(g, cx, sp + 20, 40, 3);
  for (let i = 0; i < 4; i++) glyph(g, cx + (i < 2 ? -40 : 40), base - 22 - (i % 2) * 22, 10, i + 5, 'gilt');
  // The jambs and the arch, carved; the keystone.
  for (const d of [-1, 1]) {
    for (let y = sp, n = 0; y < base; y += 24, n++) {
      const x = cx + d * 74;
      softPath(g, [[x - 12, y + 1], [x + 12, y + 1], [x + 12, y + 23], [x - 12, y + 23]]);
      g.fillStyle = hgrad(g, x - 12, x + 12, [[0, rgb(ST.dark)], [0.65, rgb(blend(ST.mid, ST.lit, h2(n, d) * 0.6))], [1, rgb(ST.mid)]]);
      g.fill();
      glyph(g, x, y + 12, 9, n * 2 + d, n === 2 ? 'glow' : 'carve');
    }
  }
  for (let i = 0; i < 11; i++) {
    const a0 = Math.PI + (i / 11) * Math.PI;
    const a1 = a0 + Math.PI / 11;
    const p = (rr, t) => [cx + Math.cos(t) * rr, sp + Math.sin(t) * rr];
    fillPts(g, rgb(blend(ST.mid, ST.lit, 0.2 + h2(i, 7) * 0.5)), [p(62, a0 + 0.02), p(86, a0 + 0.02), p(86, a1 - 0.02), p(62, a1 - 0.02)]);
    seg(g, rgb(ST.sun, 0.35), 1, [p(86, a0 + 0.04), p(86, a1 - 0.04)]);
  }
  fillPts(g, rgb(ST.lit), [[cx - 14, sp - 96], [cx + 14, sp - 96], [cx + 10, sp - 60], [cx - 10, sp - 60]]);
  glyph(g, cx, sp - 80, 13, 6, 'gilt');
  // Crystal and moss at its feet; a vine over the arch.
  crystals(g, cx - 92, fy - 12, 34, r);
  crystals(g, cx + 96, fy - 12, 28, r);
  cushion(g, [[cx - 110, fy - 13], [cx - 80, fy - 15], [cx - 60, fy - 14]], 1, GMOSS, 1, 0.3);
  cushion(g, Array.from({ length: 8 }, (_, i) => { const t = Math.PI * (1.1 + i * 0.06); return [cx + Math.cos(t) * 88, sp + Math.sin(t) * 88 - 2]; }), 2, GMOSS, 1, 0.8);
}
export const SHRINE_BOX = [GOAL.x - 150, GOAL.y - 250, 300, 252];

// ---------- Lanterns: a carved post with a crystal floating over its cup ----------
export const lanternPost = () =>
  sprite('hid-lpost', [-18, -46, 36, 50], (g) => {
    ell(g, 'rgba(3,8,10,.55)', 0, 1, 14, 3);
    softPath(g, [[-8, 1], [-6, -30], [6, -30], [8, 1]]);
    g.fillStyle = hgrad(g, -8, 8, [[0, rgb(ST.dark)], [0.65, rgb(ST.lit)], [1, rgb(ST.mid)]]);
    g.fill();
    glyph(g, 0, -15, 9, 4, 'carve');
    softPath(g, [[-13, -30], [13, -30], [9, -38], [-9, -38]]);
    g.fillStyle = vgrad(g, -38, -30, [[0, rgb(ST.sun)], [1, rgb(ST.dark)]]);
    g.fill();
    seg(g, rgb(GILT[2]), 1.2, [[-12, -31], [12, -31]]);
    ell(g, 'rgba(150,236,246,.6)', 0, -38, 7, 1.6);
    cushion(g, [[-12, 0], [0, -1], [12, 0]], 3, GMOSS, 0.7, 0.2);
  });
export const lanternCrystal = () =>
  sprite('hid-lcry', [-12, -24, 24, 34], (g) => {
    glow(g, RUNE, 0, -6, 12, 0.6);
    fillPts(g, rgb(CRY[0]), [[0, -22], [7, -6], [0, 8], [-7, -6]]);
    fillPts(g, rgb(CRY[1]), [[0, -22], [7, -6], [0, 8], [1, -6]]);
    fillPts(g, rgb(CRY[2]), [[0, -22], [2.4, -8], [0.6, -6], [-1.4, -9]]);
  });

// ---------- Live: the beat hall, the crack, the low roof, the stones (drawn after sunkart.js's floors, under everyone) ----------
// A ceiling of the temple: dressed courses down to a carved underside with a frieze of glyphs, its ends breaking back into the cave's
// rock; `holes` cut through it, each framed in carved jambs; `crack` a crystal-toothed fissure instead.
function ceiling(g, x0, x1, low, holes, seed, crack) {
  const edge = (x) => {
    const t = Math.min(clamp01((x - x0) / 50), clamp01((x1 - x) / 50));
    return mix(low - 70 - 26 * vn(x / 17, seed + 1), low - 1.6 * vn(x / 40, seed), smooth(t));
  };
  g.save();
  g.beginPath();
  g.moveTo(x0, -400);
  for (let x = x0; x <= x1; x += 4) g.lineTo(x, edge(x));
  g.lineTo(x1, -400);
  g.closePath();
  g.clip();
  masonry(g, x0 - 10, x1 + 10, -400, low + 10, CS, seed, 0.6, false);
  // The underside's band: glyphs under a groove, lit faintly from the floors below.
  g.fillStyle = vgrad(g, low - 26, low, [[0, rgb(CS.dark)], [1, rgb(CS.mid)]]);
  g.fillRect(x0, low - 26, x1 - x0, 30);
  seg(g, 'rgba(6,10,14,.6)', 2, Array.from({ length: Math.ceil((x1 - x0) / 8) + 1 }, (_, i) => [x0 + i * 8, low - 26 + (vn(i / 3, seed + 4) - 0.5) * 1.2]));
  for (let x = Math.ceil(x0 / 28) * 28; x < x1; x += 28) glyph(g, x, low - 13, 10, Math.round(x / 28), h2(Math.round(x / 28), seed) < 0.12 ? 'glow' : h2(Math.round(x / 28), seed + 1) < 0.3 ? 'gilt' : 'carve');
  g.fillStyle = vgrad(g, -400, low - 30, [[0, 'rgba(2,4,6,.95)'], [1, 'rgba(2,4,6,0)']]);
  g.fillRect(x0, -400, x1 - x0, low + 370);
  g.restore();
  for (let x = x0; x < x1; x += 6) if (vn(x / 27, seed + 5) > 0.4) seg(g, 'rgba(170,220,230,.3)', 1, [[x, edge(x) - 0.6], [x + 6, edge(x + 6) - 0.6]]);
  for (const [hx, hw] of holes) {
    g.save();
    g.globalCompositeOperation = 'destination-out';
    softPath(g, [[hx - hw, -400], [hx - hw, low - 26], [hx - hw * 0.8, low + 6], [hx + hw * 0.8, low + 6], [hx + hw, low - 26], [hx + hw, -400]]);
    g.fill();
    g.restore();
    // The shaft's dark, then its jambs: a carved post down each side, a ring stone at the mouth.
    g.fillStyle = vgrad(g, -300, low, [[0, 'rgba(1,3,5,.95)'], [1, 'rgba(6,14,18,.6)']]);
    g.fillRect(hx - hw + 4, -300, 2 * hw - 8, low + 300 - 10);
    for (const d of [-1, 1]) {
      const x = hx + d * (hw + 1);
      softPath(g, [[x - 6, low - 90], [x + 6, low - 90], [x + 7, low + 6], [x - 7, low + 6]]);
      g.fillStyle = hgrad(g, x - 7, x + 7, [[0, rgb(CS.dark)], [0.6, rgb(CS.lit)], [1, rgb(CS.mid)]]);
      g.fill();
      for (let n = 0; n < 3; n++) glyph(g, x, low - 70 + n * 26, 8, n + d + hx, 'carve');
    }
  }
  if (crack) {
    const [cx, cw] = crack;
    const jag = [];
    for (let k = 0; k <= 8; k++) jag.push([cx - cw + (h2(k, 3) - 0.5) * 8 - (k / 8) * cw * 0.4, low + 4 - k * 30]);
    const jag2 = [];
    for (let k = 8; k >= 0; k--) jag2.push([cx + cw + (h2(k, 4) - 0.5) * 8 + (k / 8) * cw * 0.3, low + 4 - k * 30]);
    g.save();
    g.globalCompositeOperation = 'destination-out';
    fillPts(g, '#000', [...jag, ...jag2]);
    g.restore();
    fillPts(g, vgrad(g, low - 240, low + 4, [[0, 'rgba(1,4,6,.95)'], [1, 'rgba(20,60,74,.85)']]), [...jag, ...jag2]);
    const r = seeded(seed + 9);
    for (const [x, y] of [...jag.slice(0, 6), ...jag2.slice(3)]) crystals(g, x, y, 10 + r() * 14, r, -1, 0.95);
    glow(g, RUNE, cx, low, 40, 0.4, 24);
  }
}
const HALL = { x0: 2740, x1: 3760, low: 40 };
const hallSprite = () => sprite('hid-hall2', [HALL.x0, -400, HALL.x1 - HALL.x0, 450], (g) => ceiling(g, HALL.x0, HALL.x1, HALL.low, HS.drops.holes.map(([x]) => [x, 22]), 41));
const CRACK = { x0: 4360, x1: 4620, low: 44 };
const crackSprite = () => sprite('hid-crack2', [CRACK.x0, -400, CRACK.x1 - CRACK.x0, 452], (g) => ceiling(g, CRACK.x0, CRACK.x1, CRACK.low, [], 43, [HS.fall.x, 14]));
const roofSprite = () => {
  const { x0, x1, y, gap } = HS.roof;
  return sprite('hid-roof2', [x0, -400, x1 - x0, 406 + y - gap], (g) => ceiling(g, x0, x1, y - gap, [], 47));
};
// A carved block (the beat hall's), a rune wheel (the big ones' corridor; the big ones lit).
const blockSprite = () =>
  sprite('hid-block', [-20, -20, 40, 40], (g) => {
    softPath(g, [[-15, -15], [15, -14], [15, 15], [-14, 15]]);
    g.fillStyle = vgrad(g, -15, 15, [[0, rgb(ST.sun)], [0.3, rgb(ST.lit)], [1, rgb(ST.dark)]]);
    g.fill();
    seg(g, 'rgba(8,12,16,.5)', 1.2, [[10, -14], [6, -6], [11, 2]]);
    glyph(g, -1, 1, 16, 5, 'glow');
  });
const wheelSprite = (big) =>
  sprite(big ? 'hid-wheelb' : 'hid-wheel', [-20, -20, 40, 40], (g) => {
    g.fillStyle = hgrad(g, -16, 16, [[0, rgb(ST.dark)], [0.6, rgb(ST.mid)], [0.9, rgb(ST.lit)], [1, rgb(ST.mid)]]);
    g.beginPath();
    g.arc(0, 0, 16, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(8,12,16,.6)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(0, 0, 12.5, 0, TAU);
    g.stroke();
    for (let i = 0; i < 6; i++) {
      const t = (i / 6) * TAU;
      glyph(g, Math.cos(t) * 9.4, Math.sin(t) * 9.4, 5, i, big ? 'glow' : 'carve');
    }
    ell(g, big ? rgb(RUNE_C) : rgb(ST.lit), 0, 0, 3.4, 3.4);
    ell(g, 'rgba(8,12,16,.6)', 0, 0, 1.4, 1.4);
    if (big) {
      g.strokeStyle = rgb(GILT[2]);
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(0, 0, 15.2, 0, TAU);
      g.stroke();
    }
  });

// seen: the world's part on screen { l, w }; camp: the room's last snapshot (sk.t the clock, sk.d falling stones, sk.r rolling ones).
export function drawHiddenLive(g, seen, camp, now) {
  const l = seen.l;
  const right = seen.l + seen.w;
  const sk = camp?.sk;
  if (HALL.x1 > l && HALL.x0 < right) {
    stamp(g, hallSprite());
    // Before each stone: grit out of its hole and its jambs' runes lighting up, brighter as it comes.
    const d = HS.drops;
    for (const [x, at] of d.holes) {
      const ph = ((((sk?.t ?? 0) - at) % d.every) + d.every) % d.every;
      const k = ph < d.every - d.warn ? 0 : (ph - (d.every - d.warn)) / d.warn;
      light(g, RUNE, x, HALL.low - 30, 34, 0.08 + 0.42 * k, 46);
      if (!k) continue;
      for (const s of [-1, 1]) for (let n = 0; n < 3; n++) light(g, '200,250,255', x + s * 23, HALL.low - 70 + n * 26, 7, 0.5 * k);
      g.fillStyle = 'rgba(200,230,236,.75)';
      for (let n = 0; n < 6; n++) g.fillRect(x - 8 + ((n * 37) % 16), HALL.low + ((now * 0.25 + n * 31) % 120), 2, 3);
    }
  }
  if (CRACK.x1 > l && CRACK.x0 < right) {
    stamp(g, crackSprite());
    light(g, RUNE, HS.fall.x, CRACK.low, 30, 0.18 + 0.08 * Math.sin(now / 400), 20);
  }
  if (HS.roof.x1 > l && HS.roof.x0 < right) stamp(g, roofSprite());
  for (const [x, y] of sk?.d ?? []) {
    if (x < l - 60 || x > right + 60) continue;
    stamp(g, blockSprite(), x, y - 16);
    light(g, RUNE, x, y - 16, 22, 0.25);
  }
  for (const [x, y, rot, R = 16] of sk?.r ?? []) {
    if (x < l - 60 || x > right + 60) continue;
    g.save();
    g.translate(x, y - R);
    g.rotate(rot);
    if (R !== 16) g.scale(R / 16, R / 16);
    stamp(g, wheelSprite(R > 18));
    g.restore();
    if (R > 18) light(g, RUNE, x, y - R, R * 2.2, 0.3);
  }
}
