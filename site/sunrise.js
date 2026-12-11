// The sunrise behind Ken's Rise (Nov 29, Adrian: the background was bugging; change it all, the most epic sunrise, fogs and moving things,
// still joined to the areas before and after). One picture for three places: Area 6's fight and intro (kenrise.js), the end of Larchfall's
// road (larchfall.js, faded in) and the Rise at the start of Rootwater (rootwater.js, faded out). Painted flat, no noise, no purple:
// navy to steel blue to pale gold to orange, the sun rising in the saddle between two great snow peaks, cloud lit from under, a valley
// with a winding river and a far fall, forest ridges in mist. `paintSunrise` is baked; `drawSunriseLive` moves (rays, cloud, mist, birds,
// the fall). Every shape, colour and number mine, unseen by Adrian.
import { canvas, seeded, glow, light, vgrad, hgrad, mix, clamp01, TAU, PHONE } from './paint.js';

const PI = Math.PI;
// In Ken's Rise's own numbers: the floor 420, its water 492, the arena's middle 480.
export const SUN = { x: 738, y: 214, r: 30 };

const poly = (g, pts, fill) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
};
const line = (g, pts, color, w) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.strokeStyle = color;
  g.lineWidth = w;
  g.lineJoin = g.lineCap = 'round';
  g.stroke();
};
// A ridge's line between control points, broken up (midpoint displacement).
function crag(r, ctrl, rough, n) {
  let pts = ctrl;
  for (let k = 0; k < n; k++, rough *= 0.52) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      out.push([(ax + bx) / 2 + (r() - 0.5) * rough * 0.4, (ay + by) / 2 + (r() - 0.5) * rough], pts[i]);
    }
    pts = out;
  }
  return pts;
}

// ---------- The mountains ----------
// The far range's summits: [x, y, half width]. The two great peaks stand either side of the sun.
const PEAKS = [
  [-1120, 220, 190], [-820, 168, 220], [-520, 238, 170], [-250, 150, 240], [40, 232, 170], [292, 118, 250], [530, 214, 160],
  [972, 96, 260], [1250, 204, 180], [1500, 150, 230], [1780, 232, 180],
];
// One great peak: its faces toward the sun lit rose-gold, the others deep blue, snow down from the summit in tongues, gullies, a bright
// rim on the edge that faces the light.
function peak(g, [x, y, hw], r) {
  const foot = 392;
  const left = crag(r, [[x - hw * 1.25, foot], [x - hw * 0.62, mix(y, foot, 0.55)], [x - hw * 0.24, mix(y, foot, 0.22)], [x, y]], 30, 4);
  const right = crag(r, [[x, y], [x + hw * 0.2, mix(y, foot, 0.2)], [x + hw * 0.66, mix(y, foot, 0.58)], [x + hw * 1.25, foot]], 30, 4);
  const sunRight = x < SUN.x;
  const all = [...left, ...right];
  poly(g, all, vgrad(g, y, foot, [[0, '#446a8e'], [0.55, '#55788f'], [1, '#97a6a0']]));
  g.save();
  g.beginPath();
  all.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
  g.clip();
  // The spine from the summit down splits lit from shade.
  const spine = crag(r, [[x, y], [x - (sunRight ? 1 : -1) * hw * 0.12, mix(y, foot, 0.45)], [x + (sunRight ? -1 : 1) * hw * 0.02, foot]], 22, 4);
  const lit = sunRight ? right : left;
  const dark = sunRight ? left : right;
  poly(g, [...spine, ...(sunRight ? [...lit].reverse() : lit)], vgrad(g, y, foot, [[0, 'rgba(255,150,64,.7)'], [1, 'rgba(255,178,96,.35)']]));
  poly(g, [...spine, ...(sunRight ? dark : [...dark].reverse())], 'rgba(18,38,78,.34)');
  // Ribs running down from the summit, each starting in a point and widening as it falls: its sun side warm, the other in shade.
  for (let k = 0; k < 5; k++) {
    const end = x + (k - 2) * hw * 0.34 + (r() - 0.5) * hw * 0.2;
    const from = mix(y, foot, 0.04 + Math.abs(k - 2) * 0.1 + r() * 0.08);
    const rib = crag(r, [[mix(x, end, 0.25), from], [mix(x, end, 0.65), mix(from, foot, 0.5)], [end, foot]], 12, 3);
    const wide = 12 + r() * hw * 0.1;
    for (const [side, fill] of [[sunRight ? 1 : -1, 'rgba(255,176,100,.2)'], [sunRight ? -1 : 1, 'rgba(16,40,74,.24)']]) {
      poly(g, [...rib, ...rib.map(([px, py], i) => [px + side * wide * (i / (rib.length - 1)), py]).reverse()], fill);
    }
  }
  // Snow: down to a ragged line with tongues in the gullies; rose-gold in the sun, blue in shade.
  const depth = (foot - y) * 0.5;
  const tongues = [[x - hw * 1.3, y - 10]];
  for (let k = 0; k <= 14; k++) {
    const u = k / 14;
    const tx = x - hw * 0.8 + u * hw * 1.6;
    tongues.push([tx + (r() - 0.5) * hw * 0.09, y + depth * (k % 2 ? 0.3 + r() * 0.45 : 0.6 + r() * 0.85)]);
  }
  tongues.push([x + hw * 1.3, y - 10], [x + hw * 1.3, y - 60], [x - hw * 1.3, y - 60]);
  g.save();
  g.beginPath();
  tongues.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
  g.clip();
  poly(g, [...spine, ...(sunRight ? [...lit].reverse() : lit)], vgrad(g, y, y + depth * 1.3, [[0, '#ffe6bc'], [0.6, '#ffbe8a'], [1, '#f6a46a']]));
  poly(g, [...spine, ...(sunRight ? dark : [...dark].reverse())], vgrad(g, y, y + depth * 1.3, [[0, '#b9d0e4'], [1, '#7d9cc0']]));
  g.restore();
  // Rock ribs down both faces.
  for (let k = 0; k < 7; k++) {
    const u = 0.4 + r() * 0.45;
    const s = r() < 0.5 ? -1 : 1;
    const px = x + s * hw * u * (0.15 + r() * 0.75);
    const py = mix(y, foot, u * 0.9) + 6;
    const shade = s === (sunRight ? 1 : -1) ? 'rgba(160,88,48,.45)' : 'rgba(14,38,66,.42)';
    poly(g, [[px, py], [px + s * (4 + r() * 6), py + 12 + r() * 14], [px + s * (1 + r() * 2), py + 8 + r() * 8]], shade);
  }
  g.restore();
  line(g, sunRight ? right : left, 'rgba(255,214,150,.6)', 1.1);
}
// A forested ridge: its body, then trees in clumps along and under its crest: tiered spruces, a gold larch here and there (Larchfall's),
// each with the sun down its right side.
function spruce(g, x, y, h, col, rim) {
  const half = [[0, -h]];
  for (let k = 1; k <= 3; k++) half.push([h * 0.11 * k, -h + h * 0.27 * k], [h * 0.055 * k, -h + h * 0.27 * k - h * 0.05]);
  half.push([h * 0.04, 0]);
  const side = (s) => half.map(([dx, dy]) => [x + s * dx, y + dy]);
  poly(g, [...side(1), ...side(-1).reverse()], col);
  poly(g, side(1), rim);
}
// gap: [a, b], where the ridge rolls down into the valley on both sides (a shoulder, not a cut), its trees thinning down the slope.
function forest(g, l, r_, y0, amp, seed, col, rim, tree, gold, gap) {
  const fall = (x) => {
    if (!gap || x <= gap[0] || x >= gap[1]) return 0;
    const u = Math.min(1, Math.min(x - gap[0], gap[1] - x) / 120);
    return 190 * u * u;
  };
  const top = (x) => y0 + Math.sin(x / 173 + seed) * amp + Math.sin(x / 67 + seed * 2.3) * amp * 0.4 + Math.sin(x / 23 + seed * 5) * 3.2 + Math.sin(x / 9.7 + seed) * 1.4 + fall(x);
  const pts = [[l, 640]];
  for (let x = l; x <= r_ + 4; x += 4) pts.push([x, top(x)]);
  pts.push([r_ + 4, 640]);
  poly(g, pts, col);
  // Seeded by place, so the same tree stands at the same x whatever frame is baked.
  for (let k = Math.floor(l / 7) - 1; k <= Math.ceil(r_ / 7) + 1; k++) {
    const t = seeded((k + 4000) * 131 + seed);
    t();
    const x = k * 7 + t() * 9;
    const clump = 0.55 + 0.45 * Math.sin(x / 41 + seed) * Math.sin(x / 97 + seed * 1.7);
    const h = tree * clump * (0.6 + t() * 0.9) * (1 - 0.55 * Math.min(1, fall(x) / 70));
    const deep = t();
    if (fall(x) > 110) continue;
    if (gold && t() < 0.09) {
      spruce(g, x, top(x) + 8 + deep * 16, h * 0.95, gold, 'rgba(255,214,140,.45)');
      continue;
    }
    spruce(g, x, top(x) + 3, h, col, rim);
    if (deep > 0.35) spruce(g, x + 4, top(x) + 12 + deep * 26, h * 0.8, col, rim);
  }
}
const haze = (g, l, w, y0, y1, a, rgb = '255,214,176') => {
  g.fillStyle = vgrad(g, y0, y1, [[0, `rgba(${rgb},0)`], [0.6, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]);
  g.fillRect(l, y0, w, y1 - y0);
};

// ---------- Cloud ----------
// A cumulus bank: a heap of lobes, its underside as uneven as its top; a warm rim left showing round the bottom, the body cool over it.
function cumulus(g, x, y, w, h, r, warm = 1) {
  const lobes = [];
  const n = 11 + Math.floor(w / 22);
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const round = Math.sin(u * PI);
    const rr = h * (0.18 + 0.5 * round * (0.4 + r() * 0.6));
    lobes.push([x - w / 2 + u * w + (r() - 0.5) * 18, y - rr * 0.5 + (r() - 0.5) * h * 0.3 - (i % 3 === 0 ? round * h * 0.25 : 0), rr]);
  }
  const heap = (dx, dy, k) => {
    g.beginPath();
    for (const [cx, cy, rr] of lobes) {
      g.moveTo(cx + dx + rr * k * 1.5, cy + dy);
      g.ellipse(cx + dx, cy + dy, rr * k * 1.5, rr * k, 0, 0, TAU);
    }
  };
  const was = g.globalAlpha;
  g.globalAlpha = was * warm;
  heap(0, 0, 1);
  g.fillStyle = vgrad(g, y - h, y, [[0, '#ffc890'], [0.6, '#ffae5c'], [1, '#ffd890']]);
  g.fill();
  heap(-4, -h * 0.13, 0.93);
  g.fillStyle = vgrad(g, y - h * 1.2, y, [[0, '#44668e'], [0.55, '#6c7a8c'], [0.85, '#c8906c'], [1, '#f0a660']]);
  g.fill();
  glow(g, '52,84,120', x - w * 0.12, y - h * 0.65, w * 0.42, 0.45, h * 0.3);
  g.globalAlpha = was;
  // Wisps torn off its ends, and its warm glow under it.
  for (let i = 0; i < 5; i++) {
    const s = r() < 0.5 ? -1 : 1;
    glow(g, '232,160,120', x + s * (w * 0.4 + r() * w * 0.3), y - r() * h * 0.4, 26 + r() * 44, 0.5 * warm, 2 + r() * 3);
  }
  glow(g, '255,184,110', x, y + 2, w * 0.6, 0.3 * warm, h * 0.3);
}
// The drifting banks, baked once as a strip that repeats.
const STRIP = { W: 1800, H: 170 };
const strips = new Map();
function strip(k) {
  if (strips.has(k)) return strips.get(k);
  const q = PHONE ? 0.4 : 0.55;
  const c = canvas(STRIP.W * q, STRIP.H * q);
  const g = c.getContext('2d');
  g.scale(q, q);
  const r = seeded(7001 + k * 77);
  for (let i = 0; i < (k ? 5 : 4); i++) {
    const w = k ? 110 + r() * 120 : 190 + r() * 170;
    const x = (i + 0.2 + r() * 0.6) * (STRIP.W / (k ? 5 : 4));
    const cx = Math.max(w, Math.min(STRIP.W - w, x));
    cumulus(g, cx, 110 + r() * 40, w, k ? 16 + r() * 12 : 30 + r() * 22, r, k ? 0.85 : 1);
  }
  strips.set(k, c);
  return c;
}

// ---------- The baked picture ----------
// Everything that holds still, over the frame [l, t, w, h] in Ken's Rise's numbers. part: 'sky' (sky, cloud, sun) or 'land' (the rest, clear
// above), for the roads; without it, both.
export function paintSunrise(g, l, t, w, h, part) {
  g.save();
  g.beginPath();
  g.rect(l, t, w, h);
  g.clip();
  if (part !== 'land') paintSky(g, l, t, w, h);
  if (part !== 'sky') paintLand(g, l, t, w, h, part === 'land');
  g.restore();
}
function paintSky(g, l, t, w, h) {
  const b = t + h;
  // The sky: navy overhead, steel blue, a pale band, gold and fire behind the peaks.
  g.fillStyle = '#0a1634';
  g.fillRect(l, t, w, h);
  g.fillStyle = vgrad(g, -140, 330, [[0, '#0a1634'], [0.24, '#173360'], [0.42, '#2f6390'], [0.55, '#7fadb8'], [0.66, '#e9ddb0'], [0.78, '#ffc56a'], [0.9, '#ff9350'], [1, '#f2784a']]);
  g.fillRect(l, -140, w, b + 140);
  const r = seeded(919);
  // Stars and streaks at the same places whatever frame is baked (Nov 29: the fight's and Rootwater's bakes put them apart, and they
  // swapped under the dissolve between them). Off the frame they're clipped.
  const SX = -1300;
  const SW = 3400;
  for (let i = 0; i < 640; i++) {
    const x = SX + r() * SW;
    const y = -400 + r() * 490;
    const s = 0.6 + r() * 0.9;
    g.fillStyle = `rgba(236,242,255,${(0.25 + r() * 0.5) * clamp01((90 - y) / 120)})`;
    g.fillRect(x, y, s, s);
  }
  // The sun's light in the sky: a wide warm fan, then its heart.
  glow(g, '255,150,70', SUN.x, SUN.y + 70, 760, 0.55, 190);
  glow(g, '255,186,96', SUN.x, SUN.y + 20, 360, 0.75, 220);
  glow(g, '255,224,150', SUN.x, SUN.y, 170, 0.85, 150);
  // Long rays printed faintly into the sky (the moving ones are live).
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 15; i++) {
    const a = -PI * 1.04 + (i / 14) * PI * 1.08 + (r() - 0.5) * 0.1;
    const wd = 26 + r() * 70;
    g.save();
    g.translate(SUN.x, SUN.y);
    g.rotate(a - PI / 2);
    g.globalAlpha = 0.09;
    g.drawImage(raySprite(), -wd / 2, 0, wd, 380 + r() * 420);
    g.restore();
  }
  g.restore();
  // High streaks of cloud, lit underneath, long and thin, most of them near the sun.
  for (let i = 0; i < 76; i++) {
    const x = SX + r() * SW;
    const y = -40 + r() * 190;
    if (x < l - 200 || x > l + w + 200) {
      for (let k = 0; k < 17; k++) r();
      continue;
    }
    const len = 50 + r() * 120;
    const near = clamp01(1 - Math.abs(x - SUN.x) / 700);
    g.save();
    g.translate(x, y);
    g.rotate((x - SUN.x) * 0.00012 + (r() - 0.5) * 0.09);
    for (let k = 0; k < 3; k++) {
      const dx = (r() - 0.5) * len;
      const dy = (r() - 0.5) * 9;
      const part = len * (0.35 + r() * 0.35);
      glow(g, '44,66,108', dx, dy - 2.4, part, 0.32, 5 + r() * 5);
      glow(g, y > 50 ? '255,176,110' : '255,150,120', dx + 6, dy + 2, part * 0.8, 0.22 + near * 0.45, 3 + r() * 3);
    }
    g.restore();
  }
  // Two great banks standing far off over the range.
  cumulus(g, 80, 190, 300, 42, r, 0.9);
  cumulus(g, 1190, 168, 340, 50, r, 0.9);
  cumulus(g, -560, 120, 260, 38, r, 0.8);
  // The sun itself, half behind the peaks.
  glow(g, '255,246,214', SUN.x, SUN.y, SUN.r * 2.6, 0.9);
  g.fillStyle = vgrad(g, SUN.y - SUN.r, SUN.y + SUN.r, [[0, '#fffdf0'], [0.6, '#fff0b8'], [1, '#ffd070']]);
  g.beginPath();
  g.arc(SUN.x, SUN.y, SUN.r, 0, TAU);
  g.fill();
}
function paintLand(g, l, t, w, h, alone) {
  const r_ = l + w;
  const b = t + h;
  // A low far ridge behind the great peaks, nearly the sky's own colour.
  const rr = seeded(311);
  const back = [];
  // Over a fixed span (its line breaks up the same whatever frame is baked, so the fight and Rootwater show one ridge).
  for (let x = -1430; x <= 2210; x += 130) {
    const s = seeded((x / 130 + 900) * 53);
    s();
    back.push([x, Math.abs(x - SUN.x) < 160 ? 292 + s() * 14 : 236 + s() * 50]);
  }
  poly(g, [[back[0][0], 640], ...crag(rr, back, 36, 4), [back.at(-1)[0], 640]], vgrad(g, 236, 380, [[0, '#d99a6c'], [0.4, '#a8a494'], [1, '#c8bca4']]));
  // The great range, the far peaks first.
  for (const p of [...PEAKS].sort((a, c) => c[1] - a[1])) if (p[0] + p[2] * 1.3 > l && p[0] - p[2] * 1.3 < r_) peak(g, p, seeded(Math.round(p[0]) + 5000));
  // Its feet lost in gold mist; the sun's spill over the saddle onto the near slopes.
  haze(g, l, w, 292, 410, 0.85);
  glow(g, '255,220,150', SUN.x, 300, 230, 0.6, 50);
  // The valley: three forest ridges, nearer is darker, mist lying between them.
  forest(g, l, r_, 344, 13, 41, '#56788a', 'rgba(255,190,120,.4)', 17, '#93906a');
  haze(g, l, w, 330, 392, 0.55);
  forest(g, l, r_, 376, 17, 87, '#36586a', 'rgba(255,184,104,.36)', 25, '#80784e');
  haze(g, l, w, 368, 428, 0.45, '232,206,190');
  // The valley floor with the river winding down it out of the sunrise.
  const floor = [[l, 640], [l, 414]];
  for (let x = l; x <= r_ + 20; x += 20) floor.push([x, 412 + Math.sin(x / 210) * 7 - 9 * Math.exp(-(((x - SUN.x) / 220) ** 2))]);
  floor.push([r_ + 20, 640]);
  poly(g, floor, vgrad(g, 400, 520, [[0, '#7d8a72'], [0.35, '#4e6458'], [1, '#22383c']]));
  const S = [[SUN.x - 4, 405, 1.5], [SUN.x - 46, 415, 4], [SUN.x + 18, 428, 7], [SUN.x - 80, 446, 13], [SUN.x - 10, 468, 21], [SUN.x - 130, 500, 34], [SUN.x - 90, 560, 60]];
  const bank = (side) => S.map(([x, y, hw]) => [x + side * hw, y]);
  const river = () => {
    const a = bank(-1);
    const c = bank(1).reverse();
    g.beginPath();
    g.moveTo(...a[0]);
    for (let i = 1; i < a.length - 1; i++) g.quadraticCurveTo(...a[i], (a[i][0] + a[i + 1][0]) / 2, (a[i][1] + a[i + 1][1]) / 2);
    g.lineTo(...a.at(-1));
    g.lineTo(...c[0]);
    for (let i = 1; i < c.length - 1; i++) g.quadraticCurveTo(...c[i], (c[i][0] + c[i + 1][0]) / 2, (c[i][1] + c[i + 1][1]) / 2);
    g.lineTo(...c.at(-1));
    g.closePath();
  };
  river();
  g.fillStyle = vgrad(g, 405, 520, [[0, '#ffe6a8'], [0.25, '#ffb870'], [0.6, '#c89a88'], [1, '#6a8698']]);
  g.fill();
  glow(g, '255,230,170', SUN.x - 20, 418, 90, 0.7, 14);
  // The nearest woods, dark, standing either side of the river's way.
  // Dec 8, later (Adrian: "that cropped looking cliff on the background"): they were clipped to a box either side of the river, a straight
  // cut down their ends; now each rolls down to the valley floor in a shoulder (`gap`), trees thinning on the slope.
  forest(g, l, r_, 452, 16, 133, '#1d3c42', 'rgba(255,170,90,.3)', 34, '#6c5a2a', [SUN.x - 230, SUN.x + 130]);
  // The far fall: a rounded crag of the second ridge with the water dropping off it in a narrow ribbon (its streaks move live).
  const fr = seeded(661);
  const lip = crag(fr, [[FALL.x - 66, 432], [FALL.x - 40, FALL.y + 14], [FALL.x - 22, FALL.y - 8], [FALL.x - 3, FALL.y - 2], [FALL.x + 3, FALL.y - 2], [FALL.x + 18, FALL.y - 5], [FALL.x + 34, FALL.y + 20], [FALL.x + 62, 432]], 9, 3);
  poly(g, lip, vgrad(g, FALL.y - 8, 432, [[0, '#4c6476'], [1, 'rgba(64,92,104,0)']]));
  line(g, lip.slice(Math.floor(lip.length * 0.5), Math.floor(lip.length * 0.86)), 'rgba(255,190,120,.55)', 1);
  for (let k = 0; k < 9; k++) spruce(g, FALL.x - 42 + k * 9 + (k > 4 ? 6 : -4), FALL.y + 6 + Math.abs(k - 4) * 4, 9 + fr() * 7, '#2e4c58', 'rgba(255,184,104,.35)');
  for (const [wd, a] of [[1.15, 0.22], [0.75, 0.3], [0.35, 0.5]]) poly(g, [[FALL.x - 4 * wd, FALL.y - 1], [FALL.x + 4 * wd, FALL.y - 1], [FALL.x + 6 * wd, FALL.y + FALL.h * 0.7], [FALL.x + 9 * wd, FALL.y + FALL.h], [FALL.x - 9 * wd, FALL.y + FALL.h], [FALL.x - 5 * wd, FALL.y + FALL.h * 0.6]], `rgba(244,238,228,${a})`);
  glow(g, '255,236,214', FALL.x, FALL.y + FALL.h, 36, 0.85, 12);
  // A watch tower on a knoll across the valley, a light in it.
  poly(g, [[150, 420], [176, 380], [196, 372], [214, 384], [238, 420]], '#2e4a58');
  poly(g, [[188, 374], [190, 344], [202, 344], [204, 374]], '#24394a');
  poly(g, [[185, 345], [196, 332], [207, 345]], '#3a2c34');
  line(g, [[204, 374], [202, 345]], 'rgba(255,190,130,.8)', 1.2);
  g.fillStyle = '#ffd080';
  g.fillRect(194, 352, 3.5, 5);
  // The air over it all: warm where the sun is, cool to the far left (on the land alone when there's no sky under it).
  if (alone) g.globalCompositeOperation = 'source-atop';
  g.fillStyle = hgrad(g, -500, SUN.x, [[0, 'rgba(36,70,120,.2)'], [1, 'rgba(36,70,120,0)']]);
  g.fillRect(l, t, w, h);
  g.globalCompositeOperation = 'source-over';
}
const FALL = { x: 352, y: 352, h: 52 };

// ---------- What moves ----------
// A ray: tiny, so stretched it has no edge anywhere.
let ray = null;
function raySprite() {
  if (ray) return ray;
  ray = canvas(12, 48);
  const g = ray.getContext('2d');
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 12; x++) {
      const v = y / 47;
      const half = 0.8 + v * 4.2;
      const a = clamp01(1 - Math.abs(x + 0.5 - 6) / half) * (1 - v);
      g.fillStyle = `rgba(255,${Math.round(178 - v * 40)},${Math.round(92 - v * 30)},${a.toFixed(3)})`;
      g.fillRect(x, y, 1, 1);
    }
  }
  return ray;
}
let fog = null;
function fogSprite() {
  if (fog) return fog;
  fog = canvas(384, 64);
  const g = fog.getContext('2d');
  const r = seeded(4404);
  for (let i = 0; i < 16; i++) glow(g, '255,232,208', 60 + r() * 264, 30 + (r() - 0.5) * 16, 34 + r() * 26, 0.5, 9 + r() * 9);
  return fog;
}
const wrap = (v, m) => ((v % m) + m) % m;
function bird(g, x, y, s, flap) {
  g.moveTo(x - s, y - flap * s * 0.7);
  g.quadraticCurveTo(x - s * 0.4, y - s * 0.3 - flap * s * 0.15, x, y + s * 0.14);
  g.quadraticCurveTo(x + s * 0.4, y - s * 0.3 - flap * s * 0.15, x + s, y - flap * s * 0.7);
}
// Over the baked picture and behind the ground, in the same numbers. l, w: what to cover across.
export function drawSunriseLive(g, now, l, w, fade = 1) {
  g.globalAlpha = fade;
  // The sun breathing, its rays turning slowly.
  g.save();
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,200,120', SUN.x, SUN.y, 96 + Math.sin(now / 1900) * 7, 0.2 + Math.sin(now / 2600) * 0.04);
  for (let i = 0; i < 9; i++) {
    const a = -2.0 + (i / 8) * 4.0 + Math.sin(now / 9000 + i * 1.9) * 0.09;
    g.save();
    g.translate(SUN.x, SUN.y);
    g.rotate(PI + a);
    g.globalAlpha = fade * 0.09 + fade * 0.08 * Math.max(0, Math.sin(now / (2300 + i * 170) + i * 2.7));
    const len = 300 + ((i * 137) % 220);
    g.drawImage(raySprite(), -24 - (i % 3) * 12, 26, 48 + (i % 3) * 24, len);
    g.restore();
  }
  g.restore();
  // Two layers of cloud crossing, the near one faster.
  for (const [k, y, sp, a] of [[1, -4, 0.0035, 0.85], [0, -96, 0.0065, 1]]) {
    const off = wrap(now * sp + k * 700, STRIP.W);
    g.globalAlpha = a * fade;
    for (let x = l - STRIP.W + wrap(off - l, STRIP.W); x < l + w; x += STRIP.W) g.drawImage(strip(k), x, y, STRIP.W, STRIP.H);
  }
  g.globalAlpha = fade;
  // The fall's water running, its spray rising.
  g.strokeStyle = 'rgba(255,255,250,.9)';
  g.lineWidth = 1;
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const u = wrap(now / 900 + i * 0.29, 1);
    const x = FALL.x + ((i % 3) - 1) * (1.6 + u * 3);
    g.moveTo(x, FALL.y - 2 + u * u * (FALL.h - 8));
    g.lineTo(x, FALL.y + 4 + u * u * (FALL.h - 8));
  }
  g.stroke();
  for (let i = 0; i < 4; i++) {
    const u = wrap(now / 2600 + i / 4, 1);
    glow(g, '255,236,220', FALL.x + Math.sin(i * 2.1) * 10 + u * 8, FALL.y + FALL.h - u * 20, 12 + u * 20, 0.5 * (1 - u), 7 + u * 9);
  }
  // Mist rolling down the valley in three depths.
  for (const [y, hh, ww, sp, a, n] of [[318, 34, 430, 0.006, 0.5, 4], [372, 40, 520, -0.009, 0.55, 4], [424, 46, 600, 0.014, 0.5, 3]]) {
    const span = w + ww * 2;
    g.globalAlpha = a * fade;
    for (let i = 0; i < n; i++) {
      const x = l - ww + wrap(now * sp + (i * span) / n + y * 7, span);
      g.drawImage(fogSprite(), x, y + Math.sin(now / 4100 + i * 2.3 + y) * 5, ww, hh);
    }
  }
  g.globalAlpha = fade;
  // The river's sparks under the sun.
  for (let i = 0; i < 14; i++) {
    const a = Math.sin(now / 260 + i * 2.4);
    if (a < 0.3) continue;
    const u = (i * 0.618) % 1;
    light(g, '255,240,196', SUN.x - 50 + ((i * 0.377) % 1) * 70 - u * 30, 412 + u * 50, 2 + u * 2, a * 0.8);
  }
  // Birds: two skeins crossing toward the sun, and one hawk riding round over the far peak.
  g.strokeStyle = 'rgba(16,24,48,.85)';
  g.lineCap = 'round';
  for (const [cycle, delay, y, s, n] of [[23000, 0, 128, 6.5, 9], [31000, 12000, 196, 4, 7]]) {
    const u = wrap(now + delay, cycle) / cycle;
    const bx = l - 140 + u * (w + 300);
    g.lineWidth = s * 0.24;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const rank = Math.ceil(i / 2);
      const side = i % 2 ? 1 : -1;
      bird(g, bx - rank * s * 2.6, y + side * rank * s * 1.25 - u * 46 + Math.sin(now / 900 + i) * 1.5, s, Math.sin(now / 130 + i * 1.3));
    }
    g.stroke();
  }
  const a = now / 4200;
  g.lineWidth = 2;
  g.beginPath();
  bird(g, 250 + Math.cos(a) * 130, 96 + Math.sin(a) * 26, 11, 0.25 + 0.2 * Math.sin(now / 520));
  g.stroke();
  g.globalAlpha = 1;
}

// ---------- On a road ----------
// The same sunrise for Larchfall's end and Rootwater's start, fitted to what's on screen: baked once for the wide frame a PC fight sees.
// k is how far into it you are (0-1). Mountains never cross-fade (two ranges showed through each other): the sky blends (`'sky'`), then
// the land rises solid from below (`'land'`, the moving things with it).
// Baked over BIG (the screen-fit FRAME is a piece of it), so Rootwater's start can show it at the fight's own size with room to drift.
const FRAME = { l: -215, t: 0, w: 1390, h: 540 };
// Dec 8 (Adrian: "a vertical straight cropped line" in the valley): it drifts with the camera, so past about x 2200 on Rootwater's way down
// its right end came on screen. Now on to 2080 (the far ridge runs to 2210): off screen until the jungle's edge hides it.
const BIG = { l: -420, t: -360, w: 2500, h: 900 };
const road = {};
// rise: Rootwater's start (Nov 29, Adrian: the step from Area 6 must be unnoticeable): the picture in Ken's Rise's own numbers at scale 1,
// exactly as his fight bakes it while the camera is on the fight's frame (the middle at x 480, the top at 540 less the screen's height),
// drifting a twelfth of the camera's moves (far land). Without it (Larchfall's end), FRAME fitted to the screen.
const DRIFT = 1 / 12;
// How far the Rise's sky sits from the fight's on a road (`rise`): it drifts a twelfth with the camera.
export const riseDrift = (seen) => [(seen.l + seen.w / 2 - 480) * (1 - DRIFT), (seen.t - (540 - seen.h)) * (1 - DRIFT)];
export function drawSunriseRoad(g, seen, now, k, part, rise = false) {
  if (k <= 0.01) return;
  if (!road[part]) {
    const q = PHONE ? 0.9 : 1.4;
    const c = canvas(BIG.w * q, BIG.h * q);
    const rg = c.getContext('2d');
    rg.setTransform(q, 0, 0, q, -BIG.l * q, -BIG.t * q);
    paintSunrise(rg, BIG.l, BIG.t, BIG.w, BIG.h, part);
    road[part] = c;
  }
  const u = clamp01(k);
  const q = road[part].width / BIG.w;
  g.save();
  if (rise) {
    g.translate(...riseDrift(seen));
    // Above the bake, the sky's own top colour.
    if (part === 'sky' && seen.t < BIG.t + 4) {
      g.globalAlpha = u;
      g.fillStyle = '#0a1634';
      g.fillRect(seen.l - 40, seen.t - 40, seen.w + 80, BIG.t + 44 - seen.t);
    }
  } else {
    const z = Math.max((seen.w + 40) / FRAME.w, (seen.h + 40) / FRAME.h);
    g.translate(seen.l + seen.w / 2, seen.t + seen.h + 20);
    g.scale(z, z);
    g.translate(-(FRAME.l + FRAME.w / 2), -(FRAME.t + FRAME.h));
  }
  const F = rise ? BIG : FRAME;
  if (part === 'sky') g.globalAlpha = u;
  else g.translate(0, (1 - u * u * (3 - 2 * u)) * 480);
  g.drawImage(road[part], (F.l - BIG.l) * q, (F.t - BIG.t) * q, F.w * q, F.h * q, F.l, F.t, F.w, F.h);
  // Dec 8 (Adrian: the bottom "all black", glitching): low on Rootwater's way down the camera sees under the bake (it drifts a twelfth),
  // so its last row runs on down, the valley's own colours.
  if (rise && part === 'land') g.drawImage(road.land, 0, road.land.height - 2, road.land.width, 1, F.l, F.t + F.h - 0.5, F.w, 2400);
  if (part === 'land') drawSunriseLive(g, now, F.l, F.w, u * u);
  g.restore();
}
