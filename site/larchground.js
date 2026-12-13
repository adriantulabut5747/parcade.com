// Area 5, Larchfall's ground in 2.5D (Nov 22, Adrian: every area 2.5D, Larchfall's turn; his picks: the same top depth on every floor,
// like the rooms; "variations on the ground, not flat, bumps, rocks"; the snow on until it meets the blacksmith, then a real fade from
// snow to grass to trodden earth, never a flat line; the rock "layered stones, 3D, it's a mountain"). docs/2.5d.md, "Area 5".
// What's here, painted into larchfall.js's lit chunks:
//  - `groundTop`: every run's top seen from above, `TB` to `TF` round its play line (fighters stand on its middle): turf in rows, patches,
//    bare earth where people walk, cart ruts and puddles in the village and the yard, mounds, half-buried stones and layered outcrops at
//    the back breaking the skyline, tufts, roots by the trees, larch needles; the snow over it in drifts that break into patches and melt
//    rings toward the forge, footprints down the middle;
//  - `groundLip`: the near edge, the brightest line on screen, turf or a snow cornice with icicles over a band of earth with stones and
//    roots, ivy and moss hanging down;
//  - `rockFace`: the face under it in layered beds; each bed sticks out or sits back (a lit ledge with moss or snow on it, or a dark
//    undercut), its stones chamfered and faceted, lit from above and the sun's side;
//  - `drawGroundEnds` (live): where the ground ends at a drop or steps up a cliff, the end facing the screen's middle, turning as you walk
//    (Adrian's live perspective for roads), from a sprite skewed into place.
// The bake is flat across, like the rooms (Areas 2-4); only the ends are live. Physics untouched. Every shape, colour and number mine.
import { canvas, seeded, mix, clamp01, vgrad } from './paint.js';
import { OVER, sOf, DZ, ROOM_BACK, ROOM_FRONT } from './depth.js';

const PI = Math.PI;
const TAU = PI * 2;
// The top runs from y + TB (its back edge) to y + TF (its near edge); a point at depth z is drawn at y + zOff(z).
export const TB = ROOM_BACK;
export const TF = ROOM_FRONT;
export const zOff = (z) => OVER * (sOf(z) - 1);
// How far an end's back edge slides toward the view's middle, per unit of distance from it.
// Dec 9 (Adrian: the sides "appear and disappear so quickly, it feels like they're teleporting", thinner and subtler): drawn at 0.4
// of the true slide, so they hint at depth without catching the eye.
const KS = (1 - sOf(DZ) / sOf(-DZ)) * 0.4;
const BOT = 640;

export const hash = (x, k) => {
  const v = Math.sin(x * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const smooth = (t) => {
  const u = clamp01(t);
  return u * u * (3 - 2 * u);
};
// Value noise on a grid, smooth between its points (patches with soft, wandering edges).
export function vnoise(x, y, k) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const sx = smooth(x - xi);
  const sy = smooth(y - yi);
  const h = (i, j) => hash(i * 57.13 + j * 311.71, k);
  return mix(mix(h(xi, yi), h(xi + 1, yi), sx), mix(h(xi, yi + 1), h(xi + 1, yi + 1), sx), sy);
}
const css = (c, a = 1) => (a >= 1 ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`);
const shade = (c, d) => c.map((v) => Math.max(0, Math.min(255, v + d)));
function path(g, pts) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
}
function shape(g, pts, fill) {
  path(g, pts);
  g.fillStyle = fill;
  g.fill();
}
function seg(g, color, w, pts) {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.stroke();
}
function ell(g, color, x, y, rx, ry, rot = 0) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU);
  g.fill();
}
// A band between two offsets under a profile; offsets numbers or functions of x.
function ribbon(g, P, off0, off1, fill) {
  const o = (f, x) => (typeof f === 'function' ? f(x) : f);
  // Dec 9, later: one piece per side of a cliff (a profile steps more than 60 there): one band through the step closed on itself and its
  // zero-wide sliver drew a hairline down the whole cliff.
  g.beginPath();
  for (let s0 = 0; s0 < P.length; ) {
    let s1 = s0 + 1;
    while (s1 < P.length && Math.abs(P[s1][1] - P[s1 - 1][1]) <= 60) s1++;
    for (let i = s0; i < s1; i++) (i > s0 ? g.lineTo : g.moveTo).call(g, P[i][0], P[i][1] + o(off0, P[i][0]));
    for (let i = s1 - 1; i >= s0; i--) g.lineTo(P[i][0], P[i][1] + o(off1, P[i][0]));
    g.closePath();
    s0 = s1;
  }
  g.fillStyle = fill;
  g.fill();
}
export const profY = (run, x) => run.prof[Math.max(0, Math.min(run.prof.length - 1, Math.round((x - run.a) / 2)))][1];
// The profile between a and b, its ends exactly at a and b.
function profIn(run, a, b) {
  const P = run.prof.filter(([x]) => x > a && x < b);
  return [[a, profY(run, a)], ...P, [b, profY(run, b)]];
}

// ---------- What lies where ----------
// The snow (Adrian, Nov 22: on until it meets the blacksmith): whole to 1600, thinning across the square, patches at the forge's door,
// the last of it in the shade at the back by 2250. Roofs, trees, wires and flakes read the same number.
export const snowAt = (x) => smooth((2250 - x) / 760);
// Trodden earth: how much of the turf is worn through, by place (the square and the forge's yard most, the trap yard, the training pit).
const DIRT = [[0, 0.15], [900, 0.2], [1300, 0.5], [2000, 0.74], [2600, 0.72], [3100, 0.4], [4500, 0.38], [5300, 0.3], [5900, 0.7], [6800, 0.68], [7100, 0.42], [7350, 0.42], [8460, 0.4], [8960, 0.3]];
export function dirtAt(x) {
  if (x <= DIRT[0][0]) return DIRT[0][1];
  for (let i = 1; i < DIRT.length; i++) {
    const [x1, d1] = DIRT[i];
    if (x <= x1) {
      const [x0, d0] = DIRT[i - 1];
      return mix(d0, d1, smooth((x - x0) / (x1 - x0)));
    }
  }
  return DIRT[DIRT.length - 1][1];
}
const frostAt = (x, y) => (y >= 380 && x < 2950 ? 0.55 : y >= 330 && x < 2950 ? 0.3 : 0);
const pathOf = (z) => Math.max(0, 1 - Math.abs(z) / 7);
// Snow at a point of the top: more at the back (out of the way, in the shade), less down the trodden middle, broken by two sizes of noise.
export function snowCover(x, z) {
  const s = snowAt(x);
  if (s <= 0) return 0;
  const n = vnoise(x / 34, z / 9, 3) * 0.75 + vnoise(x / 11, z / 4, 4) * 0.25;
  // Long tongues along the road: the snow lasts longer in some lanes than others, so its edge never runs straight across.
  const lane = (vnoise(x / 120, z / 5 + 7, 5) - 0.5) * 0.7;
  return s * 1.4 - 0.12 + (z / DZ) * 0.24 - pathOf(z) * 0.28 + (n - 0.5) * 0.95 + lane;
}
// Trodden earth at a point: down the middle most, in wandering patches.
function earthAt(x, z) {
  const d = dirtAt(x);
  const n = vnoise(x / 30, z / 8, 7) * 0.7 + vnoise(x / 9, z / 3, 8) * 0.3;
  return d * 1.15 - 0.5 + pathOf(z) * 0.5 - Math.max(0, z - 10) * 0.04 + (n - 0.5) * 1.0;
}
// Dec 5 (speed): the edge's numbers depend on x alone and every ribbon asks again for the same points; kept once worked out.
const memo = (f) => {
  const m = new Map();
  return (x) => {
    let v = m.get(x);
    if (v === undefined) {
      if (m.size > 2e5) m.clear();
      m.set(x, (v = f(x)));
    }
    return v;
  };
};
// The back edge isn't a ruler line: low swells of turf, bigger drifts where there's snow.
const backHump = memo((x) => Math.max(0, vnoise(x / 46, 0.5, 9) - 0.5) * 11 + snowAt(x) * Math.max(0, vnoise(x / 70, 1.5, 10) - 0.42) * 15);
// How deep the earth under the turf goes at x (the rock starts under it): long swells, shorter lobes; now and then it has slumped away
// and the turf's shoulder sits on bare rock (Nov 23, Adrian picked the rounded shoulder, "C").
const slump = (x) => smooth((vnoise(x / 90, 8.3, 43) - 0.2) * 6);
export const earthDepth = memo((x) => 2 + slump(x) * (5 + 20 * vnoise(x / 55, 3.3, 40) ** 1.5 + 9 * vnoise(x / 17, 1.1, 41)));
// The turf's shoulder: how far it curls down over the edge before it turns under.
const shoulder = memo((x) => 4.5 + 3 * vnoise(x / 40, 6.1, 42) + (vnoise(x / 8, 2.2, 45) - 0.5) * 1.6);
// The near edge wanders a little (never more than a pixel and a half: it's where the top stops).
const lipWob = memo((x) => (vnoise(x / 17, 2.5, 11) - 0.5) * 2.4);
// Where the earth gives way to rock, under the play line (the rock's shade starts here, larchfall.js `runRock`).
export const earthFoot = (x) => TF + lipWob(x) + Math.max(earthDepth(x), shoulder(x) + 1);

// Turf, back (sunnier) to front, and its patches.
// A rounded end's corner (Dec 9): how far along the side its top reaches (the rest rounds off), and how far in the top's back edge bends.
const ROUND_T = 0.6;
const ROUND_H = (TF - TB) * (1 - ROUND_T);
const ROUND_R = 20;
const GRASS = ['#7b8c41', '#748740', '#6c823c', '#647d38', '#5c7735', '#557133', '#4e6b31', '#47662f'];
const EARTH = [107, 85, 59];
const FLAT = 0.42;

// ---------- The top ----------
// busy(x, w): something stands there (a house, a prop, a tree, a flag); big stones and mounds keep off it.
// Dec 13 (speed): in steps like `landBackSteps` (the same strokes in the same order); Ken's Rise and the Kill Pit take it whole.
export function groundTop(g, run, xa, xb, busy, trees) {
  for (const _ of groundTopSteps(g, run, xa, xb, busy, trees));
}
export function* groundTopSteps(g, run, xa, xb, busy, trees) {
  const a = Math.max(run.a, xa);
  const b = Math.min(run.b, xb);
  if (b <= a) return;
  const Y = (x) => profY(run, x);
  const P = profIn(run, a, b);
  const at = (x, z) => Y(x) + zOff(z);
  // Dec 9 (Adrian, the Way Down: "sharp squarish platforms"): an end over a hole has its back corner rounded off (`run.roundA/B`): the
  // back edge comes down over the last ROUND_R to where the live side's shortened top ends (drawGroundEnds), its swells gone there.
  const rh = (x) => Math.max(run.roundA ? 1 - smooth((x - run.a) / ROUND_R) : 0, run.roundB ? 1 - smooth((run.b - x) / ROUND_R) : 0);
  const backAt = (x) => {
    const h = rh(x);
    return TB + h * ROUND_H - backHump(x) * (1 - h);
  };
  g.save();
  // Clip to the top itself (its humped back edge to its near edge) so nothing spills over either.
  // Dec 9, later: one piece per side of each cliff (one outline through a cliff's step closed on itself there, and the zero-wide
  // sliver it left drew a bright hairline down the whole cliff).
  g.beginPath();
  for (let s0 = 0; s0 < P.length; ) {
    let s1 = s0 + 1;
    while (s1 < P.length && Math.abs(P[s1][1] - P[s1 - 1][1]) <= 60) s1++;
    for (let i = s0; i < s1; i++) (i > s0 ? g.lineTo : g.moveTo).call(g, P[i][0], P[i][1] + backAt(P[i][0]));
    for (let i = s1 - 1; i >= s0; i--) g.lineTo(P[i][0], P[i][1] + TF + lipWob(P[i][0]));
    g.closePath();
    s0 = s1;
  }
  g.clip();
  // 1. The turf in rows, back to front (the first row fills the swells over the back edge).
  const rows = GRASS.length;
  for (let j = 0; j < rows; j++) {
    const z0 = DZ - (j * 2 * DZ) / rows;
    const z1 = DZ - ((j + 1) * 2 * DZ) / rows;
    ribbon(g, P, j === 0 ? TB - 16 : zOff(z0) - 0.5, j === rows - 1 ? TF + 3 : zOff(z1) + 0.5, GRASS[j]);
  }
  yield;
  // The swells catch the low sun on their tops.
  for (let x = Math.ceil((a - 30) / 23) * 23; x < b + 30; x += 23) {
    const h = backHump(x);
    if (h > 2) ell(g, 'rgba(206,214,122,.16)', x + 4, Y(x) + TB - h * 0.6, 12, h * 0.4);
  }
  // 2. Patches of darker and sunnier grass, flattened by the view.
  for (let x = Math.ceil((a - 30) / 9) * 9; x < b + 30; x += 9) {
    const z = mix(-15, 15, hash(x, 101));
    const rx = 6 + hash(x, 102) * 16;
    ell(g, hash(x, 103) < 0.55 ? 'rgba(40,66,26,.3)' : 'rgba(170,190,90,.2)', x + hash(x, 104) * 9, at(x, z), rx, rx * FLAT * 0.6);
  }
  // Frost where the sun hasn't come yet (the low village): a pale sheen on the back half.
  for (let x = Math.ceil((a - 20) / 40) * 40; x < b + 20; x += 40) {
    const fr = frostAt(x, Y(x));
    if (fr > 0) ell(g, `rgba(214,226,240,${(fr * 0.22).toFixed(3)})`, x + 20, at(x, 9), 30, 6);
  }
  yield;
  // 3. Trodden earth: a ring of trampled grass, then the earth, then its dry, lit tops.
  const earth = [[], [], []];
  for (let x = Math.ceil((a - 12) / 6) * 6; x < b + 12; x += 6) {
    for (let z = -15; z <= 15; z += 3) {
      const e = earthAt(x + 3, z);
      if (e < 0.38) continue;
      const jx = x + hash(x * 7 + z, 105) * 4;
      const r = 2.4 + clamp01((e - 0.38) * 2.2) * 5.2;
      earth[0].push([jx, at(jx, z), r + 2.2]);
      if (e > 0.5) earth[1].push([jx, at(jx, z), r]);
      if (e > 0.72) earth[2].push([jx + 1, at(jx, z) - 0.4, r * 0.55]);
    }
  }
  const blobs = (list, fill, fl = FLAT) => {
    if (!list.length) return;
    g.beginPath();
    for (const [x, y, r] of list) {
      g.moveTo(x + r, y);
      g.ellipse(x, y, r, r * fl, 0, 0, TAU);
    }
    g.fillStyle = fill;
    g.fill();
  };
  blobs(earth[0], 'rgba(128,132,72,.32)');
  blobs(earth[1], css(EARTH));
  blobs(earth[2], 'rgba(150,124,88,.55)');
  yield;
  // Grit and small stones in the earth; straw and hoof marks where the carts and beasts go.
  for (let x = Math.ceil((a - 10) / 5) * 5; x < b + 10; x += 5) {
    const z = mix(-14, 14, hash(x, 106));
    if (earthAt(x, z) < 0.55 || hash(x, 107) < 0.45) continue;
    const px = x + hash(x, 108) * 5;
    const y = at(px, z);
    const c = 70 + hash(x, 109) * 40;
    ell(g, css([c + 8, c + 2, c - 8]), px, y, 0.9 + hash(x, 110) * 1.3, 0.6 + hash(x, 111) * 0.6);
    if (hash(x, 112) < 0.2) seg(g, 'rgba(196,168,96,.6)', 0.6, [[px - 2, y], [px + 2.5, y - 0.5 + hash(x, 113)]]);
  }
  yield;
  // 4. Cart ruts and puddles where the earth is worn deepest: two grooves a wheel apart, water standing in them now and then.
  for (let x = Math.ceil((a - 20) / 20) * 20; x < b + 20; x += 20) {
    const d = dirtAt(x);
    if (d < 0.52 || Math.abs(Y(x + 20) - Y(x)) > 6) continue;
    const al = clamp01((d - 0.52) * 3.5);
    for (const [z, k] of [[8, 121], [-7.5, 122]]) {
      const w = (u) => (vnoise((x + u) / 40, z, k) - 0.5) * 1.2;
      const y0 = at(x, z) + w(0);
      const y1 = at(x + 20, z) + w(20);
      g.globalAlpha = al;
      shape(g, [[x - 0.5, y0 - 0.9], [x + 20.5, y1 - 0.9], [x + 20.5, y1 + 0.9], [x - 0.5, y0 + 0.9]], 'rgba(52,38,26,.6)');
      seg(g, 'rgba(196,166,122,.35)', 0.7, [[x, y0 + 1.2], [x + 20, y1 + 1.2]]);
      g.globalAlpha = 1;
      if (hash(x, k) < 0.16 * al) {
        const px = x + 10;
        const py = (y0 + y1) / 2;
        const rw = 6 + hash(x, k + 3) * 9;
        ell(g, 'rgba(40,30,20,.5)', px, py + 0.4, rw + 1.2, 2.2);
        ell(g, '#5f6d8a', px, py, rw, 1.6);
        seg(g, 'rgba(226,232,246,.55)', 0.7, [[px - rw * 0.6, py - 0.9], [px + rw * 0.5, py - 1.1]]);
        ell(g, 'rgba(255,214,150,.35)', px + rw * 0.3, py - 0.2, rw * 0.25, 0.5);
      }
    }
  }
  yield;
  // 5. Mounds: low swells of turf on the back half (earth heaps where it's trodden, drifts where there's snow).
  const items = [];
  for (let x = Math.ceil((a - 60) / 64) * 64; x < b + 60; x += 64) {
    if (hash(x, 130) < 0.45) continue;
    const mx = x + hash(x, 131) * 40;
    const w = 18 + hash(x, 132) * 30;
    if (busy(mx, w * 0.5)) continue;
    items.push({ z: 4 + hash(x, 133) * 9, x: mx, k: 'mound', w, h: 2.5 + hash(x, 134) * 3.5, v: hash(x, 135) });
  }
  // 6. Stones: half-buried boulders and layered outcrops at the back (some breaking the skyline), small stones anywhere but the path.
  for (let x = Math.ceil((a - 60) / 52) * 52; x < b + 60; x += 52) {
    const u = hash(x, 140);
    if (u < 0.42) continue;
    const sx = x + hash(x, 141) * 30;
    const big = u > 0.8;
    const w = big ? 16 + hash(x, 142) * 16 : 8 + hash(x, 142) * 8;
    if (busy(sx, w * 0.6)) continue;
    const kind = big && hash(x, 143) < 0.45 ? 'outcrop' : 'boulder';
    items.push({ z: big ? 11 + hash(x, 144) * 4 : 6 + hash(x, 144) * 8, x: sx, k: kind, w, h: kind === 'outcrop' ? 9 + hash(x, 145) * 9 : w * (0.45 + hash(x, 145) * 0.25), v: hash(x, 146) });
  }
  for (let x = Math.ceil((a - 10) / 13) * 13; x < b + 10; x += 13) {
    if (hash(x, 150) < 0.35) continue;
    const z = mix(-14, 14, hash(x, 151));
    if (Math.abs(z) < 5 && hash(x, 152) < 0.85) continue;
    items.push({ z, x: x + hash(x, 153) * 12, k: 'pebble', w: 2.5 + hash(x, 154) * 4, v: hash(x, 155) });
  }
  // Tufts (fewer where it's trodden or under snow), dry ones gold.
  for (let x = Math.ceil((a - 6) / 2.2) * 2.2; x < b + 6; x += 2.2) {
    const xr = Math.round(x * 10);
    const z = mix(-15, 15, hash(xr, 160));
    if (Math.abs(z) < 6 && hash(xr, 161) < 0.8) continue;
    if (earthAt(x, z) > 0.45 || snowCover(x, z) > 0.62) continue;
    items.push({ z, x: x + hash(xr, 162) * 2, k: 'tuft', v: hash(xr, 163), w: hash(xr, 164) });
  }
  // Roots out from the trees across the back of the top; golden needles under the larches.
  for (const [k, tx, s] of trees) {
    if (tx < a - 60 || tx > b + 60) continue;
    for (let i = 0; i < 3; i++) items.push({ z: 13 - i * 0.2, x: tx, k: 'root', v: hash(tx + i, 170), w: s, i });
    if (k === 'larch') for (let i = 0; i < 26; i++) items.push({ z: mix(-12, 15, hash(tx * 3 + i, 171)), x: tx + (hash(tx + i, 172) - 0.5) * 120, k: 'needle', v: hash(tx + i, 173) });
  }
  items.sort((p, q) => q.z - p.z);
  for (const it of items) if (it.k === 'mound' || it.k === 'root') drawItem(g, it, Y(it.x) + zOff(it.z), snowCover(it.x, it.z), earthAt(it.x, it.z));
  // 7. Snow: a melt ring of wet earth, the snow's blue underside, the snow, its lit tops; drifts filling the swells at the back.
  yield;
  snowTop(g, a, b, Y, at);
  yield;
  // 8. Everything that stands on the top, back to front, capped with snow where it lies.
  let drawn = 0;
  for (const it of items) if (it.k !== 'mound' && it.k !== 'root') {
    drawItem(g, it, Y(it.x) + zOff(it.z), snowCover(it.x, it.z), earthAt(it.x, it.z));
    if (++drawn % 60 === 0) yield;
  }
  g.restore();
  yield;
  // 9. The back edge: blades standing over it with the sun on their tips, a warm rim where there's snow.
  for (const [col, k0] of [['#3c6226', 0], ['#6a9440', 1]]) {
    g.strokeStyle = col;
    g.lineWidth = 0.9;
    g.beginPath();
    for (let x = Math.ceil(a / 3) * 3 + k0 * 1.5; x < b - 1; x += 3) {
      if (snowCover(x, 15) > 0.5 || earthAt(x, 15) > 0.5) continue;
      const y = Y(x) + backAt(x) + 1;
      const h = 2 + hash(x, 180 + k0) * 5;
      g.moveTo(x, y);
      g.lineTo(x + (hash(x, 182) - 0.5) * 3, y - h);
    }
    g.stroke();
  }
  g.strokeStyle = 'rgba(255,214,150,.45)';
  g.lineWidth = 0.8;
  g.beginPath();
  // Dec 9, later: broken at a cliff (drawn on across its step it stood as a warm line down the cliff).
  for (let x = a; x <= b; x += 4) {
    const y = Y(x) + backAt(x) + 0.4;
    if (x === a || Math.abs(Y(x) - Y(x - 4)) > 60) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
}

// The snow over the top: in blobs on a grid (each sized by how much snow is there), so whole snow, patches and the last scraps are one
// thing, and the edge between snow and turf is always broken. Passes: melt ring, underside, body, lit tops; then prints and drifts.
function snowTop(g, a, b, Y, at) {
  if (snowAt(a - 20) <= 0 && snowAt(b + 20) <= 0) return;
  const P = [[], [], [], []];
  for (let x = Math.ceil((a - 10) / 4) * 4; x < b + 10; x += 4) {
    if (snowAt(x) <= 0) continue;
    for (let z = -15; z <= 15.1; z += 2.5) {
      const c = snowCover(x, z);
      if (c < 0.38) continue;
      const jx = x + (hash(x * 5 + z * 7, 190) - 0.5) * 2.5;
      const y = at(jx, z);
      const r = 2.6 + clamp01((c - 0.5) * 2.5) * 4.6;
      P[0].push([jx, y + 0.6, Math.max(2, r) + 2.4]);
      if (c < 0.5) continue;
      P[1].push([jx - 0.4, y + 0.9, r]);
      P[2].push([jx, y - 0.3, r - 0.5]);
      if (c > 0.66) P[3].push([jx + 1, y - 0.9, r * 0.5]);
    }
    // The swells at the back filled with snow.
    if (snowCover(x, 15.5) > 0.5) {
      const h0 = backHump(x);
      const h1 = backHump(x + 4);
      P[2].push(['q', [[x - 0.3, Y(x) + TB - h0 - 0.3], [x + 4.3, Y(x + 4) + TB - h1 - 0.3], [x + 4.3, Y(x + 4) + TB + 2.5], [x - 0.3, Y(x) + TB + 2.5]]]);
    }
  }
  const fills = ['rgba(62,50,40,.42)', '#aebcd6', '#e8edf4', 'rgba(255,248,236,.6)'];
  for (let i = 0; i < 4; i++) {
    if (!P[i].length) continue;
    g.beginPath();
    for (const it of P[i]) {
      if (it[0] === 'q') {
        const q = it[1];
        g.moveTo(q[0][0], q[0][1]);
        for (let k = 1; k < 4; k++) g.lineTo(q[k][0], q[k][1]);
        g.closePath();
        continue;
      }
      const [x, y, r] = it;
      g.moveTo(x + r, y);
      g.ellipse(x, y, r, r * FLAT, 0, 0, TAU);
    }
    g.fillStyle = fills[i];
    g.fill();
  }
  // Drifts: long lobes along the back, lit on the sun's side (right) with a blue hollow to their left.
  for (let x = Math.ceil((a - 40) / 37) * 37; x < b + 40; x += 37) {
    const z = 6 + hash(x, 191) * 8;
    if (snowCover(x, z) < 0.85) continue;
    const y = at(x, z);
    const w = 14 + hash(x, 192) * 18;
    ell(g, 'rgba(150,168,204,.35)', x - w * 0.25, y + 0.6, w * 0.6, 2.2);
    ell(g, 'rgba(255,250,242,.5)', x + w * 0.2, y - 0.8, w * 0.45, 1.5);
  }
  // Prints down the middle: the boys' and the villagers' boots, pressed blue, in pairs.
  for (let x = Math.ceil((a - 10) / 9) * 9; x < b + 10; x += 9) {
    if (hash(x, 193) < 0.3) continue;
    for (const [dz, dx] of [[2.4, 0], [-2.4, 4.5]]) {
      const px = x + dx + (hash(x + dz, 194) - 0.5) * 2;
      const z = dz + (hash(x, 195) - 0.5) * 3;
      if (snowCover(px, z) < 0.58) continue;
      const y = at(px, z);
      ell(g, 'rgba(118,136,172,.45)', px, y, 2.1, 0.8);
      seg(g, 'rgba(255,250,240,.45)', 0.5, [[px - 1.6, y + 0.8], [px + 1.6, y + 0.8]]);
    }
  }
  // Glints where the low sun catches the crust.
  g.fillStyle = 'rgba(255,250,236,.85)';
  for (let x = Math.ceil((a - 10) / 7) * 7; x < b + 10; x += 7) {
    const z = mix(-14, 15, hash(x, 196));
    if (hash(x, 197) < 0.55 || snowCover(x, z) < 0.75) continue;
    g.fillRect(x + hash(x, 198) * 6, at(x, z) - 0.5, 0.8, 0.8);
  }
}

// One thing on the top, at screen y (its foot), with how much snow and earth lie there.
function drawItem(g, it, y, sn, ea) {
  const { x, w, v } = it;
  const s = sOf(it.z);
  switch (it.k) {
    case 'mound': {
      const h = it.h;
      const snowy = sn > 0.5;
      const body = snowy ? '#e6ebf3' : ea > 0.6 ? css(shade(EARTH, -6)) : v < 0.5 ? '#68803a' : '#5f7a36';
      ell(g, snowy ? 'rgba(130,148,190,.4)' : 'rgba(16,26,10,.32)', x - w * 0.12, y + 0.8, w * 0.55, 1.8);
      g.fillStyle = body;
      g.beginPath();
      g.ellipse(x, y, w / 2, h, 0, PI, TAU);
      g.closePath();
      g.fill();
      ell(g, snowy ? 'rgba(255,248,236,.6)' : 'rgba(200,210,120,.24)', x + w * 0.14, y - h * 0.62, w * 0.26, h * 0.32);
      if (!snowy && ea < 0.6) {
        g.strokeStyle = '#7aa448';
        g.lineWidth = 0.8;
        g.beginPath();
        for (let k = -3; k <= 3; k++) {
          const bx = x + k * w * 0.11;
          const by = y - h * Math.sqrt(Math.max(0, 1 - (k / 4) ** 2));
          g.moveTo(bx, by + 0.5);
          g.lineTo(bx + (hash(x + k, 200) - 0.5) * 2, by - 2 - hash(x + k, 201) * 2.5);
        }
        g.stroke();
      }
      return;
    }
    case 'boulder':
      boulder(g, x, y, w * s, it.h * s, v, Math.round(x * 7), sn > 0.45 ? 'snow' : ea < 0.4 && v < 0.6 ? 'moss' : null);
      return;
    case 'outcrop':
      outcrop(g, x, y, w * s, it.h * s, v, Math.round(x * 11), sn > 0.45 ? 'snow' : v < 0.5 ? 'moss' : null);
      return;
    case 'pebble': {
      const c = 84 + v * 36;
      const col = [c + 6, c + 2, c - 6];
      ell(g, 'rgba(14,14,10,.3)', x + 0.4, y + 0.5, w * 0.6, w * 0.22);
      ell(g, css(col), x, y - w * 0.16, w * 0.5, w * 0.3);
      ell(g, css(shade(col, 26)), x + w * 0.1, y - w * 0.28, w * 0.28, w * 0.14);
      if (sn > 0.55) ell(g, '#eef2f7', x, y - w * 0.34, w * 0.4, w * 0.14);
      return;
    }
    case 'tuft': {
      const col = v < 0.12 ? '#b89a58' : ['#2f5220', '#4a7a2e', '#7aa448', '#9aba58'][Math.floor(v * 4)];
      const h = (2.5 + w * 4.5) * s;
      g.strokeStyle = col;
      g.lineWidth = 0.8;
      g.beginPath();
      for (let m = -1; m <= 1; m++) {
        g.moveTo(x + m * 1.1, y);
        g.quadraticCurveTo(x + m * 1.4, y - h * 0.6, x + m * 2.4 + (v - 0.5) * 2, y - h);
      }
      g.stroke();
      return;
    }
    case 'root': {
      // From the trunk at the back edge out over the top, half sunk, lit along their tops.
      const dir = it.i === 0 ? -1 : it.i === 1 ? 1 : (v - 0.5) * 2;
      const len = (14 + v * 18) * w;
      const pts = [];
      for (let k = 0; k <= 6; k++) {
        const u = k / 6;
        pts.push([x + dir * len * u + Math.sin(u * 5 + v * 9) * 1.5, y + u * (6 + v * 6)]);
      }
      g.lineCap = 'round';
      seg(g, '#3e2c1e', 3.2 * (1 - 0.4 * v), pts);
      seg(g, 'rgba(160,126,90,.55)', 1, pts.map(([px, py]) => [px, py - 1]));
      g.lineCap = 'butt';
      return;
    }
    case 'needle':
      ell(g, v < 0.5 ? 'rgba(214,160,64,.75)' : 'rgba(236,190,90,.6)', x, y, 1.6, 0.5, v * 2);
      return;
  }
}

// A half-buried boulder: rounded, its top seen from above and lit, the sun's side warm, the shaded side and foot dark, a chiselled ridge.
export function boulder(g, x, y, w, h, v, seed, cap) {
  const r = seeded(seed);
  const c = 86 + v * 26;
  const tone = [c + 4, c + 1, c - 4 + v * 8];
  ell(g, 'rgba(12,14,10,.4)', x + w * 0.08, y + 0.6, w * 0.62, Math.max(1.3, w * 0.1));
  const n = 9;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = PI + (i / (n - 1)) * PI;
    const rx = (w / 2) * (0.88 + r() * 0.18);
    const ry = h * (0.85 + r() * 0.25);
    pts.push([x + Math.cos(t) * rx, y + Math.sin(t) * ry]);
  }
  pts.push([x + w * 0.44, y + 1], [x - w * 0.44, y + 1]);
  g.save();
  shape(g, pts, css(tone));
  g.clip();
  ell(g, css(shade(tone, 24)), x - w * 0.06, y - h * 0.92, w * 0.44, h * 0.42);
  ell(g, 'rgba(255,212,160,.16)', x + w * 0.32, y - h * 0.45, w * 0.22, h * 0.6);
  ell(g, 'rgba(10,10,22,.28)', x - w * 0.28, y - h * 0.05, w * 0.42, h * 0.38);
  const ry = y - h * (0.5 + r() * 0.15);
  seg(g, 'rgba(255,240,220,.22)', 0.8, [[x - w * 0.5, ry + 1], [x - w * 0.1, ry - 0.5], [x + w * 0.25, ry + 0.3], [x + w * 0.5, ry - 0.4]]);
  seg(g, 'rgba(8,8,14,.25)', 0.7, [[x - w * 0.5, ry + 2], [x - w * 0.1, ry + 0.6], [x + w * 0.25, ry + 1.4], [x + w * 0.5, ry + 0.8]]);
  if (r() < 0.4) seg(g, 'rgba(8,8,14,.4)', 0.7, [[x + w * (r() - 0.5) * 0.5, y - h], [x + w * (r() - 0.5) * 0.5, y - h * 0.5], [x + w * (r() - 0.3) * 0.5, y]]);
  g.restore();
  seg(g, 'rgba(255,236,208,.36)', 0.8, pts.slice(2, n - 2).map(([px, py]) => [px, py + 0.5]));
  capOn(g, pts.slice(1, n - 1), h, cap, r);
}
// A layered outcrop: two or three flat beds stacked and stepping back, each with its top seen (lit) and its face, a dark seam under each.
export function outcrop(g, x, y, w, h, v, seed, cap) {
  const r = seeded(seed);
  const tiers = h > 13 ? 3 : 2;
  let yb = y + 0.5;
  let cw = w;
  let cx = x;
  const c = 82 + v * 24;
  ell(g, 'rgba(12,14,10,.42)', x + w * 0.06, y + 0.8, w * 0.62, Math.max(1.4, w * 0.09));
  let top = null;
  for (let t = 0; t < tiers; t++) {
    const th = h / tiers;
    const tone = [c + t * 5 + r() * 8, c + t * 4 + r() * 6, c - 2 + r() * 8];
    const lt = 1.8 + r() * 1.4;
    const x0 = cx - cw / 2;
    const x1 = cx + cw / 2;
    const ch = Math.min(2.5, th * 0.3);
    const face = [[x0 + ch, yb - th], [x1 - ch, yb - th], [x1, yb - th + ch], [x1 - 0.5, yb], [x0 + 0.5, yb], [x0, yb - th + ch]];
    shape(g, face, css(tone));
    shape(g, [[x1 - ch, yb - th], [x1, yb - th + ch], [x1 - 0.5, yb], [x1 - 3, yb], [x1 - 3.5, yb - th + ch]], 'rgba(255,210,160,.14)');
    seg(g, 'rgba(6,6,12,.45)', 1, [[x0 + 0.5, yb - 0.3], [x1 - 0.5, yb - 0.3]]);
    if (r() < 0.5) seg(g, 'rgba(6,6,12,.35)', 0.7, [[mix(x0, x1, 0.3 + r() * 0.4), yb - th + 0.5], [mix(x0, x1, 0.3 + r() * 0.4), yb - 0.5]]);
    // The bed's top, seen from above.
    top = [[x0 + ch + 1, yb - th - lt], [x1 - ch - 1.5, yb - th - lt], [x1 - ch, yb - th], [x0 + ch, yb - th]];
    shape(g, top, css(shade(tone, 30)));
    seg(g, 'rgba(255,238,212,.45)', 0.7, [[x0 + ch, yb - th + 0.2], [x1 - ch, yb - th + 0.2]]);
    yb -= th + lt * 0.6;
    cx += (r() - 0.6) * cw * 0.2;
    cw *= 0.62 + r() * 0.16;
  }
  if (cap && top) capOn(g, [top[0], top[1]], 3, cap, r);
}
// Moss or snow on a stone's top line.
function capOn(g, line, h, cap, r) {
  if (!cap || line.length < 2) return;
  if (cap === 'snow') {
    const up = line.map(([px, py]) => [px, py - 0.8]);
    const dn = line.slice().reverse().map(([px, py], i) => [px, py + Math.min(2.6, h * 0.35) * (0.6 + 0.4 * Math.sin(i * 1.7 + r() * 2))]);
    shape(g, [...up, ...dn], '#eef2f7');
    seg(g, 'rgba(140,160,200,.6)', 0.6, dn);
    return;
  }
  const n = Math.max(1, Math.floor(line.length / 2));
  for (let i = 0; i < n; i++) {
    const [px, py] = line[Math.floor(r() * line.length)];
    ell(g, 'rgba(70,104,44,.85)', px, py + 0.6, 2 + r() * 2.5, 0.9 + r() * 0.6);
    ell(g, 'rgba(120,160,70,.6)', px + 0.6, py, 1.2 + r(), 0.5);
  }
}

// ---------- The near edge ----------
// The shoulder's four bands, crest to underside (docs/2.5d.md "The edge"): turf, trodden earth, snow; where each band starts.
const GR = [[96, 128, 56], [74, 106, 46], [52, 80, 36], [34, 54, 24]];
const EA = [[138, 110, 78], [110, 86, 60], [80, 60, 40], [50, 36, 24]];
const SN = [[255, 255, 255], [232, 238, 246], [196, 210, 230], [150, 166, 196]];
const F = [0, 0.22, 0.5, 0.78, 1];
// One band's colour: turf, toward earth by `ea`, toward snow by `sn`.
const bandCol = (i, ea, sn) => [0, 1, 2].map((j) => mix(mix(GR[i][j], EA[i][j], ea), SN[i][j], sn));
// ivy: larchfall.js's painter, passed in so this file never imports larchfall.js (which imports this one).
export function groundLip(g, run, xa, xb, ivy) {
  const a = Math.max(run.a, xa);
  const b = Math.min(run.b, xb);
  if (b <= a) return;
  const Y = (x) => profY(run, x);
  const P = profIn(run, a, b);
  const lip = (x) => TF + lipWob(x);
  // Nov 23, Adrian's pick "C" (the earth and stone looked flat): the turf curls over a rounded shoulder; under it the earth sits in the
  // shoulder's shade, warm lower down, crumbling at its foot into the rock: stones knuckling up into it, soil down the joints, spill
  // washed down the face, lobes bulging out with their own shadow, and stretches where it has slumped and the turf sits on bare rock.
  const SH = shoulder;
  const ft = (x) => lip(x) + Math.max(earthDepth(x), SH(x) + 1);
  const foot = (x) => ft(x) + (vnoise(x / 6, 9.7, 44) - 0.5) * 3 + hash(Math.round(x / 5), 1) * 1.2;
  const eat = (f) => (x) => mix(lip(x) + SH(x) * 0.6, foot(x), f);
  const inRun = (x, m) => x > run.a + m && x < run.b - m;
  // Dec 9, later: a piece from x to x1 stops short of a cliff's step (one across it stood the shoulder's snow and its bright line down
  // the whole cliff as a thin slanted band).
  const upTo = (x, x1) => {
    if (Math.abs(Y(x1) - Y(x)) <= 60) return x1;
    let u = x;
    while (u + 0.5 < x1 && Math.abs(Y(u + 0.5) - Y(x)) <= 60) u += 0.5;
    return u;
  };
  // 1. The earth: in the shoulder's shade at the top, warm in the middle, a seam of paler subsoil, a dark undercut at its foot.
  ribbon(g, P, (x) => lip(x) + 1, foot, '#4a3524');
  ribbon(g, P, eat(0), eat(0.4), 'rgba(18,10,4,.5)');
  ribbon(g, P, eat(0.4), eat(0.6), 'rgba(18,10,4,.22)');
  ribbon(g, P, eat(0.5), (x) => eat(0.5)(x) + 0.8, 'rgba(120,90,58,.35)');
  ribbon(g, P, eat(0.66), eat(0.86), 'rgba(150,112,72,.16)');
  ribbon(g, P, (x) => foot(x) - 2.2, foot, 'rgba(14,8,4,.45)');
  // 2. Lobes of earth bulging out over the rock, their shadow under them.
  for (let x = Math.ceil(a / 130) * 130; x < b; x += 130) {
    if (hash(x, 230) > 0.45) continue;
    const w = 26 + hash(x, 232) * 34;
    const cx = x + hash(x, 231) * 90;
    if (!inRun(cx - w / 2, 30) || !inRun(cx + w / 2, 30)) continue;
    const hg = 5 + hash(x, 233) * 7;
    const y = Y(cx) + ft(cx) - 3;
    ell(g, 'rgba(8,6,14,.28)', cx - w * 0.06, y + hg + 3, w * 0.46, hg * 0.6);
    for (const [col, dx, dy, rx, ry] of [['#33251a', 0, 0, w / 2, hg + 1], ['#4a3524', -1, -0.5, w / 2 - 1.5, hg - 1], ['rgba(150,112,72,.18)', -w * 0.08, -1, w * 0.32, hg * 0.55]]) {
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(cx + dx, y + dy, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, PI);
      g.fill();
    }
  }
  // 3. Below the foot: soil down the joints, spill washed down the face, crumbs.
  for (let x = Math.ceil(a / 13) * 13; x < b; x += 13) {
    const ox = x + hash(x, 251) * 8;
    if (!inRun(ox, 8)) continue;
    const k = hash(x, 250);
    const y = Y(ox) + foot(ox) - 1;
    if (k < 0.22) {
      const w = 2 + hash(x, 252) * 4;
      const len = 4 + hash(x, 253) * 9;
      shape(g, [[ox - w, y], [ox + w, y], [ox + w * 0.4, y + len * 0.6], [ox + 0.3, y + len], [ox - w * 0.5, y + len * 0.55]], '#3e2c1d');
      seg(g, 'rgba(14,8,4,.45)', 0.7, [[ox + w, y + 0.5], [ox + w * 0.4, y + len * 0.6], [ox + 0.3, y + len]]);
    } else if (k < 0.5) {
      const w = 2 + hash(x, 254) * 5;
      const len = 10 + hash(x, 255) * 28;
      g.fillStyle = vgrad(g, y, y + len, [[0, 'rgba(64,44,26,.38)'], [1, 'rgba(64,44,26,0)']]);
      g.fillRect(ox - w / 2, y, w, len);
    }
    if (hash(x, 256) < 0.5) for (let q = 0; q < 3; q++) ell(g, '#3a2a1c', ox + (hash(x + q, 257) - 0.5) * 10, y + 2 + hash(x + q, 258) * 7, 0.7 + hash(x + q, 259) * 0.9, 0.6 + hash(x + q, 260) * 0.6);
  }
  // 4. Stones of the rock knuckling up into the earth's foot, the earth packed dark round them.
  for (let x = Math.ceil(a / 19) * 19; x < b; x += 19) {
    if (hash(x, 240) > 0.38) continue;
    const ox = x + hash(x, 241) * 10;
    const room = foot(ox) - lip(ox) - SH(ox);
    if (room < 7 || !inRun(ox, 10)) continue;
    const w = 5 + hash(x, 242) * 8;
    const h = Math.min(room * 0.6, 2.5 + hash(x, 243) * 4);
    const y = Y(ox) + foot(ox) + 1;
    const c = 78 + hash(x, 244) * 26;
    g.beginPath();
    g.ellipse(ox, y, w / 2, h, 0, PI, TAU);
    g.fillStyle = css([c, c - 1, c + 4]);
    g.fill();
    g.strokeStyle = 'rgba(20,12,6,.55)';
    g.lineWidth = 0.9;
    g.stroke();
    g.beginPath();
    g.ellipse(ox - 0.5, y + 0.6, w / 2 - 1.2, h - 1, 0, PI * 1.15, PI * 1.75);
    g.strokeStyle = 'rgba(255,236,210,.22)';
    g.lineWidth = 0.8;
    g.stroke();
  }
  // 5. Pebbles at every depth, some half out of the foot.
  for (let x = Math.ceil(a / 26) * 26; x < b - 6; x += 26) {
    if (hash(x, 2) < 0.35) continue;
    const ox = x + hash(x, 3) * 18;
    const room = foot(ox) - lip(ox) - SH(ox);
    if (room < 5) continue;
    const f = hash(x, 5);
    const w = 3 + hash(x, 6) * (f > 0.7 ? 9 : 5);
    boulder(g, ox, Y(ox) + lip(ox) + SH(ox) + room * (0.35 + f * 0.7), w, w * (0.4 + hash(x, 7) * 0.2), hash(x, 4), Math.round(x) + 9, null);
  }
  // 6. Roots out of the foot, some into the cracks.
  g.strokeStyle = 'rgba(66,46,26,.85)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (let x = Math.ceil(a / 11) * 11; x < b; x += 11) {
    if (hash(x, 8) < 0.35) continue;
    const y = Y(x) + foot(x);
    g.moveTo(x, y);
    g.quadraticCurveTo(x + (hash(x, 9) - 0.5) * 6, y + 5, x + (hash(x, 10) - 0.5) * 8, y + 5 + hash(x, 11) * 12);
  }
  g.stroke();
  // 7. The shoulder: lit on its crest, turning down into its own shade (snow or bare earth where those reach the edge), its shade on
  // the earth under it.
  ribbon(g, P, (x) => lip(x) + SH(x) - 1, (x) => lip(x) + SH(x) + 3.5, 'rgba(10,6,2,.42)');
  ribbon(g, P, (x) => lip(x) + SH(x) - 1, (x) => lip(x) + SH(x) + 7, 'rgba(10,6,2,.18)');
  for (let x = a; x < b; x += 3) {
    // Each column overlaps the next a little, so no seams show.
    const x1 = upTo(x, Math.min(b, x + 3.6));
    const sn = clamp01((snowCover(x + 1.5, -15) - 0.42) * 6);
    const ea = clamp01((earthAt(x + 1.5, -14) - 0.5) * 5) * (1 - sn);
    for (let i = 0; i < 4; i++) {
      const c = bandCol(i, ea, sn);
      const y0 = (u) => Y(u) + lip(u) + SH(u) * F[i] - (i ? 0.3 : 0.5);
      const y1 = (u) => Y(u) + lip(u) + SH(u) * F[i + 1];
      shape(g, [[x, y0(x)], [x1, y0(x1)], [x1, y1(x1)], [x, y1(x)]], css(c));
    }
  }
  // Blades curling over the shoulder, and the fringe hanging under it.
  g.lineWidth = 0.8;
  g.strokeStyle = 'rgba(40,66,28,.7)';
  g.beginPath();
  for (let x = Math.ceil(a / 3.5) * 3.5; x < b; x += 3.5) {
    if (snowCover(x, -15) > 0.5 || earthAt(x, -14) > 0.62 || hash(x, 214) < 0.3) continue;
    const y = Y(x) + lip(x) + SH(x) * 0.12;
    g.moveTo(x, y);
    g.quadraticCurveTo(x + (hash(x, 215) - 0.5) * 2, y + SH(x) * 0.3, x + (hash(x, 216) - 0.5) * 3, y + SH(x) * (0.45 + hash(x, 217) * 0.3));
  }
  g.stroke();
  g.lineWidth = 0.9;
  for (const [col, k0] of [['#2a4a1c', 0], ['#3e6428', 1]]) {
    g.strokeStyle = col;
    g.beginPath();
    for (let x = Math.ceil(a / 2.5) * 2.5 + k0; x < b; x += 2.5) {
      if (snowCover(x, -15) > 0.5 || earthAt(x, -14) > 0.62) continue;
      const y = Y(x) + lip(x) + SH(x) - 0.8;
      g.moveTo(x, y);
      g.quadraticCurveTo(x + (hash(x, 210 + k0) - 0.5) * 3, y + 1.5, x + (hash(x, 212) - 0.5) * 4, y + 2 + hash(x, 213 + k0) * 4);
    }
    g.stroke();
  }
  // The line itself, its colour by what's there (turf, trodden earth, snow).
  for (let x = a; x < b; x += 8) {
    const x1 = upTo(x, Math.min(b, x + 8));
    const sn = clamp01((snowCover(x + 4, -15) - 0.42) * 6);
    const ea = clamp01((earthAt(x + 4, -14) - 0.5) * 5) * (1 - sn);
    const col = [mix(mix(226, 236, ea), 255, sn), mix(mix(238, 206, ea), 252, sn), mix(mix(168, 160, ea), 246, sn)];
    seg(g, css(col, mix(0.6, 0.9, sn)), 1, [[x, Y(x) + lip(x) - 0.4], [x1, Y(x1) + lip(x1) - 0.4]]);
  }
  // The cornice: lobes hanging over the edge, a blue shade under, icicles in clusters.
  for (let x = Math.ceil(a / 6) * 6; x < b; x += 6) {
    const c = snowCover(x, -15);
    if (c < 0.5) continue;
    const y = Y(x) + lip(x) + SH(x) - 1;
    const k = clamp01((c - 0.5) * 3);
    const rw = (1.6 + hash(x, 220) * 2.4) * (0.5 + 0.5 * k) + k * 1.2;
    ell(g, '#9fb0cc', x, y + 1.8, rw, 2.2);
    ell(g, '#eef2f7', x, y + 0.8, rw, 2);
    if (hash(x, 221) < 0.35 * k) {
      for (let k = 0; k < 3; k++) {
        const ix = x - 2 + k * 2 + hash(x + k, 222);
        const len = 2 + hash(x + k, 223) * 7;
        shape(g, [[ix - 0.8, y + 2.5], [ix + 0.8, y + 2.5], [ix + 0.1, y + 2.5 + len]], 'rgba(216,230,246,.85)');
      }
    }
  }
  // Ivy, roots and beards of moss hanging down the face now and then (none under the snow).
  for (let x = Math.ceil(a / 29) * 29; x < b; x += 29) {
    const k = hash(x, 50);
    if (k > 0.3 || snowCover(x, -15) > 0.5) continue;
    const y = Y(x) + lip(x) + SH(x) - 1;
    const r = seeded(Math.round(x) * 7 + 5);
    if (k < 0.12) ivy(g, x + hash(x, 51) * 12, y, 18 + hash(x, 52) * 60, r);
    else if (k < 0.22) {
      const y = Y(x) + foot(x);
      const len = 10 + hash(x, 53) * 26;
      seg(g, 'rgba(58,40,24,.85)', 0.9, [[x, y], [x + (hash(x, 54) - 0.5) * 5, y + len * 0.5], [x + (hash(x, 55) - 0.5) * 8, y + len]]);
      seg(g, 'rgba(58,40,24,.6)', 0.6, [[x + 2, y + len * 0.4], [x + 5, y + len * 0.7]]);
    } else {
      const len = 6 + hash(x, 56) * 12;
      shape(g, [[x - 5, y - 2], [x + 5, y - 2], [x + 3, y + len * 0.6], [x + 1, y + len], [x - 1, y + len * 0.7], [x - 3, y + len]], 'rgba(62,92,40,.85)');
    }
  }
}

// ---------- The rock under it: layered beds ----------
// Bed k runs between bedY(k) and bedY(k + 1), wandering and dipping a little across the valley, each its own thickness and tone.
const SPK = 44;
// Nov 23, later (Adrian: the wall looked unreal, flat; lots of curves): every bed follows one shared fold (so they never cross), plus waves
// of its own at three sizes.
const fold = (x) => 16 * Math.sin(x / 310) + 8 * Math.sin(x / 123 + 2);
const bedY = (k, x) => k * SPK + (hash(k, 61) - 0.5) * 12 + fold(x) + 8 * Math.sin(x / 180 + k * 2.3) + 4 * Math.sin(x / 67 + k * 5.1) + 2 * Math.sin(x / 27 + k * 1.3) + x * 0.03;
const outOf = (k) => hash(k, 62);
const TONES = [[94, 92, 98], [80, 80, 90], [104, 96, 86], [72, 72, 82], [110, 102, 92], [86, 80, 90], [68, 66, 72], [98, 90, 82]];
const toneOf = (k) => TONES[Math.floor(hash(k, 63) * TONES.length)];
// Run's rock, clipped to its face already; top is the face's highest point. `big` false leaves out the big rounded rocks (Area 7's way
// down, Dec 1: on its narrow cliffs they read as pale pillows pasted on).
export function rockFace(g, run, xa, xb, top, big = true) {
  const k0 = Math.floor((top - xb * 0.03 - 40) / SPK);
  const k1 = Math.ceil((BOT - xa * 0.03 + 40) / SPK);
  for (let k = k0; k <= k1; k++) {
    const r = seeded((k + 1000) * 7919 + Math.abs(run.a) * 13 + 1);
    const tone = toneOf(k);
    // A recessed bed sits back in the dark.
    let x = run.a - 30 - r() * 60;
    let lean = (r() - 0.5) * 0.5;
    while (x < run.b + 30) {
      const w = 40 + r() * 160;
      const nl = (r() - 0.5) * 0.6;
      const rv = [r(), r(), r(), r(), r(), r(), r()];
      if (x + w > xa - 40 && x < xb + 40) stoneBlock(g, k, x, x + w, lean, nl, rv, tone);
      x += w;
      lean = nl;
    }
  }
  // Big rounded rocks set across the beds now and then, so the courses never run unbroken.
  if (big) for (let x = Math.floor((run.a - 100) / 170) * 170; x < run.b + 100; x += 170) {
    if (hash(x, 400 + run.a) > 0.55) continue;
    const cx = x + hash(x, 401) * 150;
    const w = 50 + hash(x, 402) * 90;
    if (cx + w < xa - 20 || cx - w > xb + 20) continue;
    const cy = top + 30 + hash(x, 403) * 200;
    bigRock(g, cx, cy, w, w * (0.45 + hash(x, 404) * 0.3), Math.round(cx * 7 + run.a), toneOf(Math.round(cy / SPK)));
  }
}
// A big rock bulging out of the face: an irregular rounded outline, lit on top and on the sun's side, dark under, a crack or two, its
// shadow on the beds below.
function bigRock(g, cx, cy, w, h, seed, tone) {
  const r = seeded(seed);
  const n = 11;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const k = 0.78 + r() * 0.3;
    pts.push([cx + Math.cos(a) * w * 0.5 * k, cy + Math.sin(a) * h * 0.5 * k * (Math.sin(a) > 0 ? 0.85 : 1)]);
  }
  g.fillStyle = vgrad(g, cy + h * 0.2, cy + h * 0.8, [[0, 'rgba(4,4,12,.45)'], [1, 'rgba(4,4,12,0)']]);
  g.beginPath();
  g.ellipse(cx - w * 0.08, cy + h * 0.42, w * 0.46, h * 0.38, 0, 0, TAU);
  g.fill();
  const col = shade(tone, 22 + r() * 14);
  g.save();
  curvePath(g, pts);
  g.fillStyle = css(col);
  g.fill();
  g.clip();
  ell(g, css(shade(col, 22)), cx - w * 0.04, cy - h * 0.3, w * 0.42, h * 0.26);
  ell(g, 'rgba(255,212,160,.14)', cx + w * 0.3, cy - h * 0.05, w * 0.2, h * 0.38);
  ell(g, 'rgba(6,6,16,.3)', cx - w * 0.22, cy + h * 0.28, w * 0.42, h * 0.3);
  const cr = [[cx - w * 0.1 + r() * w * 0.2, cy - h * 0.45], [cx + (r() - 0.5) * w * 0.2, cy], [cx + (r() - 0.3) * w * 0.3, cy + h * 0.5]];
  seg(g, 'rgba(6,5,10,.5)', 1, cr);
  seg(g, 'rgba(255,230,200,.18)', 0.6, cr.map(([px, py]) => [px + 1, py + 0.4]));
  if (r() < 0.5) ell(g, 'rgba(70,100,48,.55)', cx - w * 0.1, cy - h * 0.42, w * 0.22, h * 0.07);
  g.restore();
  curvePath(g, pts);
  g.strokeStyle = 'rgba(6,6,14,.5)';
  g.lineWidth = 1.1;
  g.stroke();
  seg(g, 'rgba(255,232,204,.45)', 1.2, pts.slice(6, 10).concat([pts[0]]).map(([px, py]) => [px, py + 1.2]));
}
// A closed outline drawn through its points' midpoints, so every corner is rounded.
function curvePath(g, pts) {
  const n = pts.length;
  g.beginPath();
  g.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % n];
    g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  }
  g.closePath();
}
// How a joint between two stones bows (the same for both, so they fit).
const bowAt = (x, k) => (hash(Math.round(x), k + 90) - 0.5) * 26;
function stoneBlock(g, k, xl, xr, ll, lr, rv, tone) {
  const t = (x) => bedY(k, x);
  const bt = (x) => bedY(k + 1, x);
  const bx = (x, l) => x + l * SPK;
  const xm = (xl + xr) / 2 + (rv[3] - 0.5) * 10;
  // Its top and foot sampled along the beds' curves, a little lumpy; its joints bowed; every corner rounded.
  const n = Math.max(3, Math.round((xr - xl) / 12));
  const wob = (x, o) => (vnoise(x / 17, k * 3.1 + o, 70) - 0.5) * 4;
  const top = [];
  const bot = [];
  for (let i = 0; i <= n; i++) {
    const x = mix(xl, xr, i / n);
    // Each stone crowns a little or sags, so the course never reads as one straight edge.
    top.push([x, t(x) + wob(x, 0) - Math.sin((i / n) * PI) * (rv[1] - 0.35) * 9]);
    const xb = mix(bx(xl, ll), bx(xr, lr), i / n);
    bot.push([xb, bt(xb) + wob(xb, 5)]);
  }
  const joint = (A, B, bow) => [1, 2, 3].map((j) => [mix(A[0], B[0], j / 4) + Math.sin((j / 4) * PI) * bow, mix(A[1], B[1], j / 4)]);
  const TL = top[0];
  const TM = [xm, t(xm)];
  const TR = top[n];
  const BL = bot[0];
  const BR = bot[n];
  const BM = [(BL[0] + BR[0]) / 2, bt((BL[0] + BR[0]) / 2)];
  const raw = [...top, ...joint(TR, BR, bowAt(xr, k)), ...bot.slice().reverse(), ...joint(BL, TL, -bowAt(xl, k))];
  // Pulled in from its neighbours so the joints show dark between them, the corners more.
  const cx = (xl + xr + BL[0] + BR[0]) / 4;
  const cy = (TL[1] + TR[1] + BL[1] + BR[1]) / 4;
  const corner = new Set([0, n, n + 4, 2 * n + 4]);
  const pts = raw.map(([px, py], i) => {
    const d = Math.hypot(px - cx, py - cy) || 1;
    const p = corner.has(i) ? 7 : 1.8;
    return [px + ((cx - px) * p) / d, py + ((cy - py) * p) / d];
  });
  const out = outOf(k);
  const col = shade(tone, (rv[0] - 0.5) * 20 - (out < 0.45 ? (0.45 - out) * 56 : 0));
  if (rv[4] < 0.14) col[0] += 10, col[2] -= 6;
  else if (rv[4] > 0.88) col[2] += 8;
  g.save();
  curvePath(g, pts);
  g.fillStyle = css(col);
  g.fill();
  g.clip();
  const y0 = Math.min(TL[1], TR[1]);
  const y1 = Math.max(BL[1], BR[1]);
  g.fillStyle = vgrad(g, y0, y1, [[0, 'rgba(255,240,222,.1)'], [0.45, 'rgba(255,240,222,0)'], [1, 'rgba(4,4,12,.24)']]);
  g.fillRect(Math.min(xl, BL[0]) - 4, y0 - 4, Math.max(xr, BR[0]) - Math.min(xl, BL[0]) + 8, y1 - y0 + 8);
  // Fine layering inside the bed: one or two thin wavy seams, so a bed reads as rock laid down in sheets, not a cut block.
  if (rv[0] < 0.6) {
    const m = rv[0] < 0.25 ? 2 : 1;
    for (let j = 1; j <= m; j++) {
      const f = j / (m + 1) + (rv[2] - 0.5) * 0.15;
      const line = [];
      for (let i = 0; i <= n; i++) {
        const x = mix(xl, xr, i / n) + mix(0, mix(bot[0][0] - xl, bot[n][0] - xr, i / n), f);
        line.push([x, mix(t(x), bt(x), f) + Math.sin(x / 13 + k + j) * 1.6]);
      }
      seg(g, 'rgba(8,8,16,.22)', 0.8, line);
      seg(g, 'rgba(255,236,214,.1)', 0.6, line.map(([px, py]) => [px, py + 1]));
    }
  }
  // Facets: a block split by a chisel line, one side turned from the light.
  if (rv[1] < 0.4) {
    const u0 = 0.25 + rv[2] * 0.5;
    const fx0 = mix(xl, xr, u0);
    const fx1 = mix(BL[0], BR[0], u0 + (rv[6] - 0.5) * 0.3);
    const side = rv[6] < 0.5;
    shape(g, side ? [[fx0, t(fx0) - 2], [xr + 6, TR[1] - 2], [BR[0] + 6, BR[1] + 2], [fx1, bt(fx1) + 2]] : [[fx0, t(fx0) - 2], [xl - 6, TL[1] - 2], [BL[0] - 6, BL[1] + 2], [fx1, bt(fx1) + 2]], side ? 'rgba(255,214,170,.07)' : 'rgba(8,8,18,.14)');
    seg(g, 'rgba(255,236,210,.18)', 0.8, [[fx0 + 0.8, t(fx0)], [fx1 + 0.8, bt(fx1)]]);
    seg(g, 'rgba(6,6,12,.3)', 0.8, [[fx0 - 0.4, t(fx0)], [fx1 - 0.4, bt(fx1)]]);
  }
  // Top bevel lit (the camera's above), the sun's side warm, the foot and the far side dark.
  ribbon(g, top, 0, 6, 'rgba(255,238,214,.12)');
  ribbon(g, bot, -4, 2, 'rgba(6,6,12,.34)');
  shape(g, [[TR[0] - 6, TR[1]], [TR[0] + 2, TR[1]], [BR[0] + 2, BR[1]], [BR[0] - 6, BR[1]]], 'rgba(255,206,160,.13)');
  shape(g, [[TL[0] - 2, TL[1]], [TL[0] + 4, TL[1]], [BL[0] + 4, BL[1]], [BL[0] - 2, BL[1]]], 'rgba(6,6,14,.24)');
  if (rv[2] < 0.25) {
    const cx2 = mix(xl, xr, 0.2 + rv[5] * 0.6);
    const cr = [[cx2, t(cx2) + 2], [cx2 + (rv[4] - 0.5) * 10, mix(t(cx2), bt(cx2), 0.45)], [cx2 + (rv[3] - 0.4) * 14, bt(cx2) - 3]];
    seg(g, 'rgba(6,5,10,.45)', 0.9, cr);
    seg(g, 'rgba(255,230,200,.16)', 0.6, cr.map(([px, py]) => [px + 0.9, py + 0.4]));
  }
  g.restore();
  seg(g, 'rgba(255,226,194,.18)', 1, pts.slice(1, n).map(([px, py]) => [px, py + 1.4]));
  // The bed's lift: sticking out past the one above, its top shows as a ledge (moss, grass or snow on it); sitting back under it, a dark
  // undercut.
  // One block now and then sticks out on its own: its top shows over it, its shadow falls on the bed below.
  const own = rv[6] > 0.82 ? 3 + (rv[6] - 0.82) * 30 : 0;
  if (own) {
    g.fillStyle = vgrad(g, Math.min(BL[1], BR[1]), Math.max(BL[1], BR[1]) + 14, [[0, 'rgba(4,4,12,.5)'], [1, 'rgba(4,4,12,0)']]);
    g.beginPath();
    g.moveTo(BL[0] + 2, BL[1]);
    g.lineTo(BM[0], BM[1]);
    g.lineTo(BR[0] - 2, BR[1]);
    g.lineTo(BR[0] - 6, BR[1] + 14);
    g.lineTo(BL[0] - 4, BL[1] + 14);
    g.closePath();
    g.fill();
  }
  const lift = out - outOf(k - 1) + (own ? 0.6 : 0);
  if (lift > 0.12) {
    const d = own ? own : Math.min(11, lift * 15);
    // The ledge's lip rounds down at both ends, so it reads as a worn shelf, not a plank.
    const lip = pts.slice(0, n + 1);
    const up = lip.map(([px, py], i) => [px, py - d * Math.sqrt(Math.sin((Math.max(0.12, Math.min(0.88, i / n))) * PI))]);
    shape(g, [...lip, ...up.slice().reverse()], css(shade(col, 34)));
    seg(g, 'rgba(6,5,10,.5)', 1, up);
    seg(g, 'rgba(255,232,200,.5)', 0.9, lip.map(([px, py]) => [px, py - 0.4]));
    const gx = mix(xl, xr, 0.15 + rv[2] * 0.6);
    const gy = t(gx) - d * 0.5;
    if (snowAt(gx) > 0.4) ribbon(g, [[xl + 3, t(xl + 3) - d * 0.55], [xm, t(xm) - d * 0.6], [xr - 3, t(xr - 3) - d * 0.55]], -1.6, 1.6, 'rgba(238,242,248,.92)');
    else if (rv[5] < 0.5) {
      g.strokeStyle = rv[4] < 0.5 ? '#4f7a34' : '#6a8a3e';
      g.lineWidth = 1;
      g.beginPath();
      for (let q = 0; q < 9; q++) {
        const qx = gx + q * 2.6 - 10;
        g.moveTo(qx, gy);
        g.lineTo(qx + (q - 4) * 0.6, gy - 3 - ((q * 7) % 5));
      }
      g.stroke();
    } else if (rv[5] < 0.75) ell(g, 'rgba(70,100,48,.7)', gx, gy, 8 + rv[3] * 8, d * 0.35);
  } else if (lift < -0.12) {
    const d = Math.min(32, -lift * 44);
    g.fillStyle = vgrad(g, y0, y0 + d, [[0, `rgba(4,4,14,${Math.min(0.72, -lift * 1.2).toFixed(2)})`], [1, 'rgba(4,4,14,0)']]);
    path(g, pts);
    g.fill();
  }
}

// ---------- The ends (live) ----------
// Every end the camera can turn to: where a run of ground stops over a drop, and where it steps up a cliff (more than 60). `d` is the
// way the end faces (-1 left, 1 right), `bot` how far down it goes.
export function endsOf(runs) {
  const out = [];
  for (const run of runs) {
    const segs = run.segs;
    if (run.a > 0) out.push({ x: run.a, y: profY(run, run.a), bot: BOT, d: -1 });
    out.push({ x: run.b, y: profY(run, run.b - 1), bot: BOT, d: 1 });
    for (let k = 0; k + 1 < segs.length; k++) {
      const s = segs[k];
      const n = segs[k + 1];
      if (Math.abs(s[3] - n[2]) <= 60) continue;
      if (n[2] < s[3]) out.push({ x: n[0], y: n[2], bot: s[3], d: -1 });
      else out.push({ x: s[1], y: s[3], bot: n[2], d: 1 });
    }
  }
  return out;
}
const endCache = new Map();
// The end face drawn flat (32 deep across, from the top down), the way it faces lit or shaded, beds running back across it.
function endSprite(e, q) {
  const key = `${e.x},${e.d},${q}`;
  let c = endCache.get(key);
  if (c) return c;
  const W = DZ * 2;
  const H = e.bot - e.y + 8;
  c = canvas(Math.ceil(W * q), Math.ceil(H * q));
  const g = c.getContext('2d');
  g.scale(q, q);
  const lit = e.d > 0;
  const tint = lit ? [1.06, 0.98, 0.88] : [0.62, 0.66, 0.82];
  const tc = (col) => col.map((v, i) => v * tint[i]);
  g.fillStyle = css(tc([74, 72, 78]));
  g.fillRect(0, 0, W, H);
  const top = e.y + TF;
  for (let k = Math.floor((top - e.x * 0.03 - 40) / SPK); k < Math.ceil((e.bot - e.x * 0.03 + 40) / SPK); k++) {
    const y0 = bedY(k, e.x) - top;
    const y1 = bedY(k + 1, e.x) - top;
    if (y1 < 0 || y0 > H) continue;
    const col = tc(shade(toneOf(k), -6 - (outOf(k) < 0.4 ? (0.4 - outOf(k)) * 30 : 0)));
    g.fillStyle = css(col);
    g.fillRect(0, y0 + 1, W, y1 - y0 - 1);
    g.fillStyle = 'rgba(255,236,210,.14)';
    g.fillRect(0, y0 + 1, W, 2.5);
    g.fillStyle = 'rgba(6,6,12,.45)';
    g.fillRect(0, y1 - 1.5, W, 1.5);
    // Joints across the bed, at its own places.
    for (let j = 0; j < 2; j++) {
      const jx = 5 + hash(k * 3 + j + e.x, 230) * (W - 10);
      seg(g, 'rgba(6,6,12,.4)', 1, [[jx, y0 + 1], [jx + (hash(k + j, 231) - 0.5) * 6, y1 - 1]]);
      seg(g, 'rgba(255,232,204,.14)', 0.7, [[jx + 1, y0 + 1], [jx + 1 + (hash(k + j, 231) - 0.5) * 6, y1 - 1]]);
    }
  }
  // Nov 23 (docs/2.5d.md "The edge"): the near edge carried round the corner: the turf's (or snow's) shoulder, its shade, the earth in
  // it, a ragged foot, roots; darker going down, into the mist.
  const sn = clamp01((snowCover(e.x, -15) - 0.42) * 6);
  const sh = shoulder(e.x);
  const ed = Math.max(earthDepth(e.x), sh + 1);
  const foots = [];
  for (let x = 0; x < W; x += 2) {
    const s = sh * (1 + (hash(e.x + x, 235) - 0.5) * 0.25);
    const f = ed + Math.sin(x / 3 + e.x) * 1.2 + hash(e.x + x, 236) * 1.2;
    foots.push([x + 1, f]);
    g.fillStyle = css(tc([74, 53, 36]));
    g.fillRect(x, 0, 2.4, f);
    g.fillStyle = 'rgba(18,10,4,.5)';
    g.fillRect(x, s * 0.6, 2.4, (f - s * 0.6) * 0.4);
    g.fillStyle = 'rgba(14,8,4,.45)';
    g.fillRect(x, f - 2.2, 2.4, 2.2);
    g.fillStyle = 'rgba(10,6,2,.42)';
    g.fillRect(x, s - 1, 2.4, 4.5);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = css(tc(bandCol(i, 0, sn)));
      g.fillRect(x, s * F[i], 2.4, s * (F[i + 1] - F[i]) + 0.3);
    }
  }
  for (let i = 0; i < 6; i++) {
    const [rx, f] = foots[Math.floor(hash(e.x + i, 232) * foots.length)];
    seg(g, 'rgba(66,46,26,.85)', 0.8, [[rx, f - 1], [rx + (hash(e.x + i, 233) - 0.5) * 5, f + 4 + hash(e.x + i, 234) * 10]]);
  }
  g.fillStyle = vgrad(g, 0, H, [[0, 'rgba(8,8,20,0)'], [0.25, 'rgba(8,8,20,.18)'], [1, 'rgba(8,8,20,.7)']]);
  g.fillRect(0, 0, W, H);
  if (lit) {
    g.fillStyle = vgrad(g, 0, 90, [[0, 'rgba(255,190,120,.16)'], [1, 'rgba(255,190,120,0)']]);
    g.fillRect(0, 0, W, 90);
  }
  // The near corner's edge.
  g.fillStyle = lit ? 'rgba(255,220,180,.35)' : 'rgba(6,6,14,.5)';
  g.fillRect(0, 0, 1.2, H);
  endCache.set(key, c);
  if (endCache.size > 60) endCache.delete(endCache.keys().next().value);
  return c;
}
// Nov 23, later (Adrian: the flat end walls over the range's river looked unnatural): an island's side in the river, live. Its near edge
// is the front face's own curve (`e.side`), its far edge that curve carried back with the top and pulled in going down, so the island
// tapers both ways under its lip: turf and earth at the top, rock in rough beds going back, lumps standing out, moss, wet and dark down to
// the water (`e.wet`). Shapes and colours mine, unseen.
function wetEnd(g, e, w, lit) {
  const yf = e.y + TF;
  const dy = TB - TF;
  const span = e.wet + 4 - yf;
  const N = [];
  const B = [];
  for (let y = yf; y <= e.wet + 4; y += 4) {
    const k = 1 - 0.5 * smooth((y - yf) / span);
    const nx = e.x + e.side(y);
    N.push([nx, y]);
    B.push([nx + w * k, y + dy * k]);
  }
  const at = (i, f) => [mix(N[i][0], B[i][0], f), mix(N[i][1], B[i][1], f)];
  g.save();
  path(g, [...N, ...B.slice().reverse()]);
  // Dec 5: the Way Down's (`e.snow`) in its cool grey, gone dark well before the foot (its holes have no water).
  // Dec 6 (the Hunting grounds: a pale ribbon down every ravine): dark within a man's height of the top. Later: the lit rock's warm
  // grey, not blue (drawn after the light, it read as a blue ribbon beside the faces).
  const C = e.snow ? (lit ? [[0, '#625a58'], [0.1, '#423c3e'], [1, '#121014']] : [[0, '#56504f'], [0.1, '#36313a'], [1, '#0e0c12']]) : lit ? [[0, '#8a7a66'], [0.6, '#6a6058'], [1, '#2e3236']] : [[0, '#5a5e6e'], [0.6, '#44485a'], [1, '#1c2228']];
  g.fillStyle = vgrad(g, yf, e.wet, C);
  g.fill();
  g.clip();
  // Rough beds running back, each line wandering.
  for (let i = 3; i < N.length - 1; i += 3 + Math.floor(hash(e.x + i, 240) * 3)) {
    const line = [0, 0.33, 0.66, 1].map((f, j) => {
      const [x, y] = at(i, f);
      return [x, y + (hash(e.x + i * 7 + j, 241) - 0.5) * 3];
    });
    seg(g, 'rgba(6,6,14,.45)', 1, line);
    seg(g, lit ? 'rgba(255,226,190,.2)' : 'rgba(200,210,240,.12)', 0.8, line.map(([x, y]) => [x, y + 1.2]));
  }
  // Lumps of rock standing out: a lit top, a dark belly.
  for (let j = 0; j < 5 && N.length > 8; j++) {
    const [cx, cy] = at(3 + Math.floor(hash(e.x + j, 242) * (N.length - 6)), 0.2 + hash(e.x + j, 243) * 0.6);
    const rx = 3 + Math.abs(w) * (0.12 + hash(e.x + j, 244) * 0.12);
    const ry = 4 + hash(e.x + j, 245) * 5;
    ell(g, e.snow ? (lit ? '#665e5e' : '#4a4446') : lit ? '#8e806e' : '#555a6a', cx, cy, rx, ry);
    ell(g, lit ? 'rgba(255,226,190,.3)' : 'rgba(210,220,250,.16)', cx, cy - ry * 0.4, rx * 0.8, ry * 0.4);
    ell(g, 'rgba(6,6,14,.35)', cx, cy + ry * 0.55, rx * 0.9, ry * 0.35);
  }
  // Moss in the hollows near the top; the foot wet and dark.
  for (let j = 0; j < 4 && N.length > 8; j++) {
    const [cx, cy] = at(2 + Math.floor(hash(e.x + j, 246) * 6), hash(e.x + j, 247));
    ell(g, e.snow ? 'rgba(214,224,240,.5)' : 'rgba(70,102,48,.6)', cx, cy, 3 + Math.abs(w) * 0.1, 2);
  }
  g.fillStyle = vgrad(g, e.wet - 30, e.wet, [[0, 'rgba(6,12,16,0)'], [1, 'rgba(6,12,16,.6)']]);
  g.fillRect(Math.min(e.x, e.x + w) - 50, e.wet - 30, Math.abs(w) + 100, 34);
  // Turf over earth carried round the top.
  const ed = Math.max(earthDepth(e.x), shoulder(e.x) + 1);
  const band = (d0, d1, fill) => shape(g, [[N[0][0], yf + d0], [B[0][0], yf + dy + d0], [B[0][0], yf + dy + d1], [N[0][0] + e.side(yf + d1) - e.side(yf), yf + d1]], fill);
  band(0, ed, lit ? '#6e5236' : '#4a3828');
  band(0, Math.max(3, shoulder(e.x)), e.snow ? (lit ? '#eef0f4' : '#b8c4d8') : lit ? '#6c853a' : '#4e6236');
  g.restore();
  // The near edge down its curve: lit toward the sun, a dark line away from it. Down a Way Down ravine only near the top, fading.
  if (e.snow) {
    const n = Math.min(N.length, 16);
    for (let i = 0; i + 1 < n; i++) seg(g, lit ? `rgba(255,216,170,${(0.45 * (1 - i / n)).toFixed(3)})` : `rgba(6,6,14,${(0.5 * (1 - i / n)).toFixed(3)})`, 1.2, [N[i], N[i + 1]]);
  } else seg(g, lit ? 'rgba(255,216,170,.45)' : 'rgba(6,6,14,.5)', 1.2, N);
}
// Drawn after the chunks: each end that faces the screen's middle, its top's corner and its face skewed back toward the middle.
// Dec 6 (Adrian, from Area 7: the corner of Larchfall's last island read as an unfinished light and dark green slab; any flat colour
// mismatched the baked, lit top beside it): the chunk just inside the end (`ch`: [canvas, x, y, w, h]) mirrored across it at x0, sheared
// down by k per unit out, inside `clip`, so the top's own turf rows, its lip and its light run round the corner.
function carry(g, clip, ch, x0, k) {
  g.save();
  path(g, clip);
  g.clip();
  g.transform(-1, -k, 0, 1, 2 * x0, x0 * k);
  g.drawImage(ch[0], ch[1], ch[2], ch[3], ch[4]);
  g.restore();
}
// Dec 9 (Adrian, the Way Down: the sides "no 3D, it pops, cuts into nothing, it should fade like real POV"): a side over a hole or down a
// cliff is the front itself carried round the corner. The chunk's own pixels (rock, snow shoulder, icicles, the light baked on them) in
// rows down the front's curved edge, each row's last few units mirrored across the edge and squeezed into the side's width w; the whole
// side clipped once to its outline (the edge's curve and that curve carried back with the top), shaded a little going back. No pixel of it
// is drawn flat, so it grows out of the corner from nothing as you walk past. Learned: sheared up the side's slant, the front's level
// grain turned into a steep hatch; a clip per row left a hairline at every row; all 32 units squeezed in aliased into stripes.
const BAND = 5;
function carrySide(g, e, w, ch, a, k = 1) {
  const [img, cx0, cy0, cw] = ch;
  const sc = img.width / cw;
  const S = 12;
  const dy = (TB - TF) * k;
  const T = g.getTransform();
  const vTop = -T.f / T.d;
  const vBot = (g.canvas.height - T.f) / T.d;
  const yf = e.y + TF;
  const y0 = Math.max(yf, vTop - 20);
  const y1 = Math.min(e.wet, vBot + 4);
  if (y1 <= y0) return;
  const at = (y) => [e.x + e.side(y), y];
  const N = [];
  for (let y = y0; y < y1; y += BAND) N.push(at(y));
  N.push(at(y1));
  // Its back edge: the front edge's outer envelope over the top's slant, carried back (the edge itself, carried back 23 up, crossed
  // the front edge wherever it wandered more than the side is wide, and the side twisted like a ribbon).
  // Dec 9, later (Adrian, the Way Down: "some too straight"): the front edge itself carried back w (a prism's side). The old envelope's
  // back edge stood as a ruled line at the corner wherever the edge wandered in, and smoothing it reached over the snow beside a cliff.
  const far = N.map(([x, y]) => [x + w, y + dy]);
  const back = (f) => N.map(([x, y], i) => [mix(x, far[i][0], f), mix(y, far[i][1], f)]);
  // Only what faces the camera (mossart.js `side`, Area 9's): where the edge cuts back in going down, the side carried back from it
  // is an overhang's underside, hidden from above (drawn, its carried rows filled the hollow as a flight of stairs).
  const runs = [];
  for (let i = 0; i + 1 < N.length; i++) {
    const ex = N[i + 1][0] - N[i][0];
    const ey = N[i + 1][1] - N[i][1];
    if ((ex * dy - ey * w) * w >= 0) continue;
    const r = runs[runs.length - 1];
    if (r && r[1] === i) r[1] = i + 1;
    else runs.push([i, i + 1]);
  }
  if (!runs.length) return;
  const sides = (f0, f1) => {
    g.beginPath();
    const A0 = back(f0);
    const A1 = back(f1);
    for (const [s0, s1] of runs) {
      g.moveTo(A0[s0][0], A0[s0][1]);
      for (let i = s0 + 1; i <= s1; i++) g.lineTo(A0[i][0], A0[i][1]);
      for (let i = s1; i >= s0; i--) g.lineTo(A1[i][0], A1[i][1]);
      g.closePath();
    }
  };
  g.save();
  g.globalAlpha = a;
  g.imageSmoothingQuality = 'high';
  g.save();
  sides(0, 1);
  g.clip();
  // Dec 9, later: each band mapped the way Area 9's `side` maps its strip (mossart.js): O its front top, E carried back (w, dy), F its
  // front foot, so it follows the edge between rows. Each row used to read its own column with no shear, and wherever the edge slanted
  // the rows stepped like stairs.
  const d = e.d;
  for (let i = 0; i + 1 < N.length; i++) {
    const [ox, oy] = N[i];
    const [fx, fy] = N[i + 1];
    const h = fy - oy;
    if (h <= 0) continue;
    // From 2 in from the edge, so none of what's behind it comes along.
    const xm = ox - d * 2;
    const ca = (fx - ox) / h;
    const a0 = (-d * w) / S;
    const b0 = (-d * dy) / S;
    g.save();
    g.transform(a0, b0, ca, 1, ox + d * xm * (w / S) - oy * ca, oy + d * xm * (dy / S) - oy);
    const sx = d > 0 ? xm - S : xm;
    g.drawImage(img, (sx - cx0) * sc, (oy - cy0) * sc, S * sc, (h + 0.7) * sc, sx, oy, S, h + 0.7);
    g.restore();
  }
  g.restore();
  {

    // Shade: the side away from the sun bluer and darker, either side a little darker toward its back edge.
    // Dec 9: softer (subtle sides, Adrian).
    // Dec 9, later (Adrian: Area 9's shadowing): the shaded side darker, nearer Area 9's (mossart.js `side`: .42 and .22).
    sides(0, 1);
    g.fillStyle = lit(e) ? 'rgba(255,196,140,.04)' : 'rgba(10,14,30,.28)';
    g.fill();
    sides(0.55, 1);
    g.fillStyle = 'rgba(8,10,24,.13)';
    g.fill();
    // The corner: a soft lit (or dark) edge down the front's curve, gone within a man's height or so.
    const n = Math.min(N.length, 24);
    for (let i = 0; i + 1 < n; i++) seg(g, lit(e) ? `rgba(255,222,184,${(0.16 * (1 - i / n)).toFixed(3)})` : `rgba(6,6,14,${(0.18 * (1 - i / n)).toFixed(3)})`, 1, [N[i], N[i + 1]]);
  }
  g.restore();
}
const lit = (e) => e.d > 0;
// chunkOf(x): the baked chunk under x, as `carry` takes it (larchfall.js), or nothing.
export function drawGroundEnds(g, ends, l, r, q, chunkOf) {
  const vx = (l + r) / 2;
  for (const e of ends) {
    if (e.x < l - 40 || e.x > r + 40 || (vx - e.x) * e.d <= 0) continue;
    const w = (vx - e.x) * KS;
    const yb = e.y + TB;
    const yf = e.y + TF;
    const sn = snowCover(e.x, 0) > 0.5;
    const lit = e.d > 0;
    // The top's corner: the top carried round to its back edge (Dec 6: the top itself, mirrored; flat only if its chunk isn't baked yet).
    const ch = chunkOf?.(e.x - e.d * 2);
    // Dec 9: the Way Down's sides fade in over their first few pixels of width (they popped in and out at the middle of the screen).
    if (e.snow && ch) {
      // Dec 9: eased in over 6 px of width, so it grows in as you walk instead of switching on.
      const a = smooth(Math.abs(w) / 6);
      // A rounded corner (Dec 9): the side reaches ROUND_T of the way back, its top meeting the top's bent-in back edge at yA.
      const t = e.round ? ROUND_T : 1;
      const w2 = w * t;
      const yA = mix(yf, yb, t);
      const corner = e.round ? [[e.x, yf], [e.x + w2, yA], [e.x + w2 * 0.5, yA - 0.6], [e.x, yA]] : [[e.x, yf], [e.x + w, yb], [e.x, yb]];
      g.save();
      g.globalAlpha = a;
      carry(g, corner, ch, e.x, 0);
      g.restore();
      carrySide(g, e, w2, ch, a, t);
      seg(g, `rgba(255,252,246,${(0.5 * a).toFixed(3)})`, 1, corner.slice(0, e.round ? 4 : 2).map(([x, y]) => [x, y - 0.3]));
      continue;
    }
    const tri = [[e.x, yf], [e.x + w, yb], [e.x, yb]];
    if (ch) carry(g, tri, ch, e.x, 0);
    else shape(g, tri, sn ? (lit ? '#efe9e0' : '#b4c0d6') : lit ? '#6c853a' : '#4e6236');
    // The face, skewed back with the top (a vertical plane receding toward the middle); over the range's river, the island's own side.
    if (e.wet) wetEnd(g, e, w, lit);
    else {
      const c = endSprite(e, q);
      g.save();
      g.transform(w / (DZ * 2), (TB - TF) / (DZ * 2), 0, 1, e.x, yf);
      g.drawImage(c, 0, 0, DZ * 2, c.height / q);
      g.restore();
    }
    // Dec 6: the front's lip (turf shoulder, earth, the grass hanging off it) carried round onto the face, skewed back with it.
    if (ch && !sn) {
      const d = Math.max(earthDepth(e.x), shoulder(e.x) + 1) + 7;
      carry(g, [[e.x, yf - 1], [e.x + w, yb - 1], [e.x + w, yb + d], [e.x, yf + d]], ch, e.x, (TB - TF) / w);
    }
    // The edge between the top and the end: the brightest line, like the near edge.
    seg(g, sn ? 'rgba(255,252,246,.9)' : 'rgba(236,240,180,.65)', 1, [[e.x, yf - 0.3], [e.x + w, yb - 0.3]]);
    if (sn) {
      ell(g, '#eef2f7', e.x + w * 0.5, (yf + yb) / 2 + 1.2, Math.abs(w) * 0.5 + 1.5, 1.8, Math.atan2(yb - yf, w));
    }
  }
}
// ======================================================================================================================================
// ---------- The land behind the path (Nov 23, Adrian: the houses floated, no land under them since 2.5D; "slightly elevated land" with
// the houses on it, unwalkable, walls, trees to hide things, bigger rocks, a lot of bushes, more kinds of grass, earth and stone) ----------
// A low bank up from the top's back edge (`LIFT`), then a terrace running back under the houses to scrub and trees at its far edge.
// `landBack` is baked into its own lit layer drawn under the houses' 3D sides (larchfall.js `landChunk`); `landFront` (what grows on the
// bank's lip) goes in the world's chunks over the house fronts. Height up the terrace stands for depth read with the houses' own camera
// (about `EYE` over the ground), so a house's back corners land on it. Physics untouched. Every shape, colour and number mine.
export const LIFT = 9;
// A house's front foot: on the terrace, a step in from the bank's lip.
export const HOUSE_Y = TB - LIFT - 3;
// Nov 23, later (Adrian: too deep and flat): shallow, and a thicket.
export const LAND = 40;
const EYE = 330;
const sAt = (h) => 1 - h / EYE;
// Only real stretches of ground get a terrace (not the range's pillars).
export const landOn = (run) => run.b - run.a >= 300;
export const bankY = (run, x) => profY(run, x) + TB - LIFT;
// How far the terrace runs back (up the screen) at x: its far edge wanders; it rounds down to the bank over 80 at a run's ends.
// Dec 1: the Way Down (left of here) has its own wooded bank behind the path (larchfall.js `wayBack`), no terrace or bush wall.
export const LAND_FROM = -720;
function landH(run, x) {
  const e = clamp01(Math.min(x - Math.max(run.a, LAND_FROM), run.b - x) / 80);
  return (LAND + (vnoise(x / 90, 4.5, 31) - 0.5) * 16) * Math.sqrt(e);
}
const NEAR = [90, 118, 52];
const FAR = [118, 136, 104];
const landCol = (t) => NEAR.map((v, i) => mix(v, FAR[i], t));
// Snow on the terrace lasts a little longer than on the path (nobody treads it), thicker toward the back, broken by noise.
function landSnow(x, t) {
  const s = snowAt(x - 120);
  if (s <= 0) return 0;
  return s * 1.5 - 0.12 + t * 0.25 + (vnoise(x / 40, t * 6, 32) - 0.5) * 0.9 + (vnoise(x / 13, t * 14, 33) - 0.5) * 0.3;
}
// The bank's face by stretch: dry stone, earth, or big rocks set in it.
const bankKind = (x) => {
  const u = hash(Math.floor(x / 140), 300);
  return u < 0.46 ? 'stone' : u < 0.84 ? 'earth' : 'rock';
};
function blobs(g, list, fill, fl) {
  if (!list.length) return;
  g.beginPath();
  for (const [x, y, r] of list) {
    g.moveTo(x + r, y);
    g.ellipse(x, y, r, r * fl, 0, 0, TAU);
  }
  g.fillStyle = fill;
  g.fill();
}
// Bush and tree palettes: dark, mid, lit. Near ones full, far ones hazed toward the valley.
const BUSH = [
  ['#22391c', '#3d6628', '#6f9a44'],
  ['#2a3e1e', '#4a6a2e', '#88a450'],
  ['#1c3326', '#2e5038', '#5a8a5a'],
  ['#2e3a1a', '#566a2a', '#9aa848'],
  ['#4a3a1c', '#7a6a2a', '#b8a050'],
];
const FAR_BUSH = ['#3a5238', '#4f6a48', '#7a8e64'];
const FAR_PINE = ['#2e4842', '#405e52', 'rgba(255,206,160,.3)', 1];

// o: { homes: [[x0, x1]], doors: [[x, w]], canopy, spruce, birch, fern, ivy } (larchfall.js's painters, passed in: this file never imports it).
// Dec 13 (speed): in steps (between its parts and every few things standing on it), the same strokes in the same order, so a chunk baked
// ahead never spends one frame on a whole stretch of it (up to 50 ms, 200 on a slow PC).
export function landBack(g, run, xa, xb, o) {
  for (const _ of landBackSteps(g, run, xa, xb, o));
}
export function* landBackSteps(g, run, xa, xb, o) {
  if (!landOn(run)) return;
  const a = Math.max(run.a, xa, LAND_FROM);
  const b = Math.min(run.b, xb);
  if (b <= a) return;
  const P = profIn(run, a, b);
  const Y = (x) => bankY(run, x);
  const H = (x) => landH(run, x);
  const at = (x, h) => Y(x) - h;
  const inRun = (x, m = 12) => x > run.a + m && x < run.b - m;
  // 1. The terrace in rows, near to far, each a little hazier.
  const N = 9;
  for (let j = 0; j < N; j++) {
    const t0 = j / N;
    const t1 = (j + 1) / N;
    ribbon(g, P, (x) => TB - LIFT - H(x) * t0 + 0.6, (x) => TB - LIFT - H(x) * t1 - 0.6, css(landCol(t0 + 0.5 / N)));
  }
  yield;
  g.save();
  g.beginPath();
  P.forEach(([x, y], i) => (i ? g.lineTo(x, y + TB - LIFT - H(x)) : g.moveTo(x, y + TB - LIFT - H(x))));
  for (let i = P.length - 1; i >= 0; i--) g.lineTo(P[i][0], P[i][1] + TB - LIFT + 1);
  g.closePath();
  g.clip();
  // 2. Patches flattened by the view: dark clover, sunny meadow, dry grass, moss, bare earth; long mown bands now and then.
  for (let x = Math.ceil((a - 40) / 11) * 11; x < b + 40; x += 11) {
    const h = hash(x, 301) * H(x);
    const s = sAt(h);
    const rx = (8 + hash(x, 302) * 30) * s;
    const u = hash(x, 303);
    const col = u < 0.33 ? 'rgba(44,70,30,.3)' : u < 0.58 ? 'rgba(176,188,96,.24)' : u < 0.74 ? 'rgba(168,150,84,.26)' : u < 0.88 ? 'rgba(74,104,52,.3)' : 'rgba(107,85,59,.42)';
    ell(g, col, x + hash(x, 304) * 11, at(x, h), rx, rx * (0.26 - (h / LAND) * 0.1));
  }
  yield;
  // Undergrowth: dark, tangled, so the gaps between the bushes read as thicket, not lawn.
  for (let x = Math.ceil((a - 20) / 5) * 5; x < b + 20; x += 5) {
    const h = 3 + hash(x, 306) * H(x);
    const s = sAt(h);
    const rx = (6 + hash(x, 307) * 10) * s;
    ell(g, hash(x, 308) < 0.6 ? 'rgba(28,46,22,.55)' : 'rgba(52,76,34,.5)', x + hash(x, 309) * 5, at(x, h), rx, rx * 0.4);
  }
  yield;
  // Worn earth in front of each door.
  for (const [dx, dw] of o.doors) {
    if (dx < a - 40 || dx > b + 40 || !inRun(dx)) continue;
    ell(g, 'rgba(96,76,52,.75)', dx, Y(dx) - 1.5, dw * 0.7, 3);
    ell(g, 'rgba(150,124,88,.4)', dx + 3, Y(dx) - 2, dw * 0.4, 1.4);
  }
  // 4. Flowers, few (cream, yellow, a little red), none in the snow.
  for (let x = Math.ceil((a - 10) / 6) * 6; x < b + 10; x += 6) {
    if (hash(x, 316) > 0.16) continue;
    const h = hash(x, 317) * H(x) * 0.8;
    if (landSnow(x, h / LAND) > 0.2) continue;
    ell(g, ['#efe6c8', '#e8c84a', '#d8d0b0', '#c8503a'][Math.floor(hash(x, 318) * 4)], x + hash(x, 319) * 6, at(x, h) - 1, 0.9 * sAt(h), 0.6 * sAt(h));
  }
  // 5. Snow in jittered blobs (so whole snow, patches and scraps are one thing, and no rows show), then long drifts: a blue shade on
  // their near side, the low sun on their crests; stones and stalks poking through.
  if (snowAt(a - 160) > 0) {
    const S = [[], []];
    for (let x = Math.ceil((a - 10) / 5) * 5; x < b + 10; x += 5) {
      const Hx = H(x);
      for (let h0 = 0; h0 <= Hx + 4; h0 += 3.5) {
        const k = x * 3 + h0 * 7;
        const h = h0 + (hash(k, 309) - 0.5) * 3.4;
        const c = landSnow(x, h / LAND);
        if (c < 0.36) continue;
        const s = sAt(h);
        const jx = x + (hash(k, 305) - 0.5) * 5;
        const r = (3.4 + clamp01((c - 0.45) * 2.5) * 4.6) * s;
        const y = at(jx, h);
        S[0].push([jx, y, r]);
        if (c > 0.66 && hash(k, 306) < 0.35) S[1].push([jx + r * 0.25, y - r * 0.12, r * 0.6]);
      }
    }
    yield;
    blobs(g, S[0], '#e6ebf2', 0.36);
    blobs(g, S[1], 'rgba(255,250,242,.55)', 0.36);
    yield;
    for (let x = Math.ceil((a - 60) / 23) * 23; x < b + 60; x += 23) {
      const h = 4 + hash(x, 390) * (H(x) - 8);
      if (landSnow(x, h / LAND) < 0.7) continue;
      const s = sAt(h);
      const w = (18 + hash(x, 391) * 34) * s;
      const px = x + hash(x, 392) * 20;
      ell(g, 'rgba(120,140,186,.28)', px - w * 0.1, at(px, h) + 1.2 * s, w, 2.2 * s);
      ell(g, 'rgba(255,248,236,.55)', px + w * 0.12, at(px, h) - 0.8 * s, w * 0.7, 1.3 * s);
    }
    for (let x = Math.ceil((a - 10) / 7) * 7; x < b + 10; x += 7) {
      if (hash(x, 393) > 0.3) continue;
      const h = hash(x, 394) * H(x);
      const c = landSnow(x, h / LAND);
      if (c < 0.5) continue;
      const px = x + hash(x, 395) * 7;
      const y = at(px, h);
      if (hash(x, 396) < 0.45) ell(g, '#6a6660', px, y - 0.4, 1.4 * sAt(h), 0.8 * sAt(h));
      else seg(g, hash(x, 397) < 0.5 ? '#8a7448' : '#5a6a38', 0.6, [[px, y], [px + (hash(x, 398) - 0.5) * 2, y - 3 * sAt(h)]]);
    }
  }
  g.restore();

  // 6. What stands on it, far to near. Near the houses only what's behind them (their sides would cover it wrongly otherwise).
  const free = (x, w, h) => h > 20 || !o.homes.some(([p, q]) => x + w > p - 26 && x - w < q + 26);
  const items = [];
  const each = (step, k, p, fn) => {
    for (let x = Math.floor((a - 130) / step) * step; x < b + 130; x += step) if (hash(x, k) < p) fn(x + hash(x, k + 1) * step * 0.8);
  };
  // The far edge: a line of scrub and hedge so it never ends on a ruler line, trees standing in it.
  each(8, 320, 1, (x) => inRun(x, 4) && items.push({ k: 'scrub', x, h: H(x) - 1 + hash(x, 322) * 3, r: 8 + hash(x, 323) * 10 }));
  each(46, 324, 0.7, (x) => inRun(x, 40) && items.push({ k: 'ftree', x, h: H(x) - 2 - hash(x, 326) * 6, v: hash(x, 327) }));
  // Small trees between the houses, standing back.
  each(120, 330, 0.55, (x) => {
    const h = 12 + hash(x, 332) * (LAND - 18);
    if (inRun(x, 50) && h < H(x) - 4 && free(x, 34, h)) items.push({ k: 'tree', x, h, v: hash(x, 333) });
  });
  // A thicket: bushes packed in two or three rows, big enough to wall it off.
  for (const [step, k, h0, h1] of [[9, 334, 0.55, 1], [8, 335, 0.25, 0.6], [10, 336, 0, 0.3]]) each(step, k, 0.92, (x) => {
    const h = 2 + mix(h0, h1, hash(x, k + 7)) * (H(x) - 4);
    const r = 9 + hash(x, k + 8) * 12;
    if (inRun(x, 14) && free(x, r, h)) items.push({ k: 'bush', x, h, r, v: hash(x, k + 9) });
  });
  // Big rocks, rounded or in beds.
  each(95, 340, 0.3, (x) => {
    const h = 4 + hash(x, 342) * (H(x) - 8);
    const w = 18 + hash(x, 343) * 24;
    if (inRun(x, 30) && free(x, w * 0.6, h)) items.push({ k: hash(x, 344) < 0.7 ? 'boulder' : 'outcrop', x, h, w, v: hash(x, 345) });
  });
  // Dry-stone field walls and post-and-rail fences across the terrace.
  each(260, 346, 0.3, (x) => {
    const h = 8 + hash(x, 348) * 20;
    const w = 40 + hash(x, 349) * 60;
    if (inRun(x - w, 30) && inRun(x + w, 30) && h < H(x - w) - 6 && h < H(x + w) - 6 && free(x, w, h)) items.push({ k: 'wall', x, h, w });
  });
  each(140, 354, 0.3, (x) => {
    const h = 4 + hash(x, 356) * (H(x) - 8);
    if (inRun(x, 20) && free(x, 8, h)) items.push({ k: 'stump', x, h, v: hash(x, 357) });
  });
  each(24, 358, 0.5, (x) => {
    const h = 3 + hash(x, 360) * (H(x) - 8);
    if (inRun(x, 12) && free(x, 8, h) && landSnow(x, h / LAND) < 0.5) items.push({ k: 'fern', x, h, v: hash(x, 361) });
  });
  each(6, 362, 0.5, (x) => {
    const h = hash(x, 364) * (H(x) - 3);
    if (inRun(x, 6) && free(x, 3, h) && landSnow(x, h / LAND) < 0.45) items.push({ k: 'grass', x, h, v: hash(x, 365) });
  });
  items.sort((p, q) => q.h - p.h);
  // Dec 5 (speed): an item that can't reach the canvas, or the strip being painted (larchfall.js `sliced`'s `g.cull`), isn't drawn.
  const m = g.getTransform();
  const v0 = Math.max(-m.e / m.a, g.cull?.[0] ?? -Infinity);
  const v1 = Math.min((g.canvas.width - m.e) / m.a, g.cull?.[1] ?? Infinity);
  let drawn = 0;
  for (const it of items) if (Math.abs(it.x - (v0 + v1) / 2) < (v1 - v0) / 2 + (it.w ?? 0) + 90) {
    landItem(g, it, at(it.x, it.h), at, o);
    if (++drawn % 4 === 0) yield;
  }
  yield;
  // 7. Haze over the far part (only over what's painted), so the terrace goes back into the valley's air.
  g.save();
  g.globalCompositeOperation = 'source-atop';
  for (let x = Math.floor(a / 32) * 32; x < b; x += 32) {
    const y0 = at(x + 16, H(x + 16) * 0.4);
    const y1 = at(x + 16, H(x + 16)) - 70;
    g.fillStyle = vgrad(g, y0, y1, [[0, 'rgba(150,168,180,0)'], [0.45, 'rgba(150,168,180,.08)'], [1, 'rgba(150,168,180,.2)']]);
    g.fillRect(x, y1, 32.5, y0 - y1);
  }
  g.restore();
  yield;
  // 8. The bank: its face by stretch, the lip, steps up to each door.
  bankFace(g, run, a, b, P, Y, o);
}

// One thing on the terrace, its foot at screen y.
function landItem(g, it, y, at, o) {
  const { x, h } = it;
  const s = sAt(h);
  const snowy = landSnow(x, h / LAND) > 0.5;
  const r = seeded(Math.round(x * 17 + h * 3));
  switch (it.k) {
    case 'scrub': {
      const rr = it.r * s;
      ell(g, FAR_BUSH[0], x, y - rr * 0.35, rr, rr * 0.62);
      ell(g, FAR_BUSH[1], x + rr * 0.15, y - rr * 0.5, rr * 0.75, rr * 0.48);
      ell(g, FAR_BUSH[2], x + rr * 0.35, y - rr * 0.68, rr * 0.36, rr * 0.22);
      if (snowy) ell(g, 'rgba(236,240,246,.9)', x + rr * 0.1, y - rr * 0.82, rr * 0.7, rr * 0.2);
      return;
    }
    case 'ftree': {
      const sc = (0.42 + it.v * 0.32) * s;
      if (it.v < 0.62) o.spruce(g, x, y, sc, r, snowy ? 0.7 : 0, FAR_PINE);
      else {
        seg(g, '#3a3028', 3 * sc, [[x, y], [x, y - 60 * sc]]);
        o.canopy(g, x, y - 80 * sc, 32 * sc, 22 * sc, 9, sc, r, FAR_BUSH);
      }
      return;
    }
    case 'tree': {
      const sc = (0.3 + it.v * 0.22) * s;
      ell(g, 'rgba(16,26,10,.3)', x + 3, y + 0.5, 14 * sc + 4, 1.8);
      if (it.v < 0.45) o.spruce(g, x, y, sc, r, snowy ? 0.8 : 0);
      else if (it.v < 0.7) o.birch(g, x, y, sc * 1.1, r);
      else {
        shape(g, [[x - 4 * sc, y + 1], [x - 2 * sc, y - 50 * sc], [x + 2 * sc, y - 50 * sc], [x + 5 * sc, y + 1]], '#4a3628');
        o.canopy(g, x, y - 78 * sc, 34 * sc, 24 * sc, 11, sc, r, BUSH[Math.floor(it.v * 10) % 3]);
      }
      return;
    }
    case 'bush': {
      const rr = it.r * s;
      const pal = BUSH[Math.floor(it.v * 4.6) % BUSH.length];
      ell(g, 'rgba(16,26,10,.32)', x + rr * 0.2, y + 0.4, rr * 1.05, Math.max(1.2, rr * 0.18));
      o.canopy(g, x, y - rr * 0.6, rr * 0.75, rr * 0.38, 3 + Math.round(rr / 5), rr / 26, r, pal);
      // Berries now and then.
      if (it.v > 0.82 && !snowy) for (let k = 0; k < 5; k++) ell(g, '#b8362a', x + (r() - 0.5) * rr * 1.2, y - rr * (0.3 + r() * 0.6), 0.9, 0.9);
      if (snowy) {
        shape(g, [[x - rr * 0.9, y - rr * 0.8], [x - rr * 0.4, y - rr * 1.25], [x + rr * 0.3, y - rr * 1.3], [x + rr * 0.9, y - rr * 0.85], [x + rr * 0.4, y - rr * 0.95], [x - rr * 0.3, y - rr * 0.92]], '#eef2f7');
        ell(g, 'rgba(255,250,240,.6)', x + rr * 0.25, y - rr * 1.15, rr * 0.3, rr * 0.1);
      }
      return;
    }
    case 'boulder':
      boulder(g, x, y, it.w * s, it.w * s * (0.5 + it.v * 0.2), it.v, Math.round(x * 7), snowy ? 'snow' : it.v < 0.6 ? 'moss' : null);
      return;
    case 'outcrop':
      outcrop(g, x, y, it.w * 1.3 * s, (12 + it.v * 14) * s, it.v, Math.round(x * 11), snowy ? 'snow' : it.v < 0.5 ? 'moss' : null);
      return;
    case 'wall': {
      // Field stones in two courses with flat capstones, its shade on the ground under it, the ends tumbled.
      const w = it.w;
      const wh = 8 * s;
      const x0 = x - w;
      const x1 = x + w;
      const Yb = (px) => at(px, h);
      g.beginPath();
      for (let px = x0; px <= x1; px += 6) g.lineTo(px, Yb(px) + 1.5);
      for (let px = x1; px >= x0; px -= 6) g.lineTo(px, Yb(px) - 1);
      g.fillStyle = 'rgba(14,18,10,.35)';
      g.fill();
      for (let c = 0; c < 3; c++) {
        const cap = c === 2;
        const ch = cap ? wh * 0.3 : wh * 0.35;
        const y0 = c * wh * 0.35;
        let px = x0 + (c === 1 ? 3 : 0) + r() * 2;
        while (px < x1) {
          const sw = (cap ? 7 + r() * 6 : 4 + r() * 6) * s;
          const end = Math.min(x1, px + sw);
          // Tumbled ends: the courses step down toward each end.
          const edge = Math.min(px - x0, x1 - end);
          if (edge < c * 6 * s) {
            px = end + 0.6;
            continue;
          }
          const yb = Yb((px + end) / 2) - y0;
          const tone = 92 + r() * 34;
          const col = [tone + 4, tone, tone - 8];
          shape(g, [[px + 0.5, yb], [px, yb - ch * 0.6], [px + 0.8, yb - ch], [end - 0.8, yb - ch - r() * 0.6], [end, yb - ch * 0.5], [end - 0.4, yb]], css(col));
          seg(g, 'rgba(255,236,210,.35)', 0.6, [[px + 0.8, yb - ch + 0.3], [end - 0.8, yb - ch + 0.3]]);
          seg(g, 'rgba(6,6,10,.35)', 0.6, [[px + 0.3, yb - 0.2], [end - 0.3, yb - 0.2]]);
          if (cap && snowy) ell(g, '#eef2f7', (px + end) / 2, yb - ch - 0.3, (end - px) * 0.55, 1.1);
          else if (cap && r() < 0.3) ell(g, 'rgba(84,118,52,.8)', (px + end) / 2, yb - ch, (end - px) * 0.35, 0.8);
          px = end + 0.4;
        }
      }
      return;
    }
    case 'stump': {
      const w = (4 + it.v * 4) * s;
      const sh = (4 + it.v * 5) * s;
      ell(g, 'rgba(16,26,10,.32)', x + 1, y + 0.4, w * 1.4, 1.2);
      shape(g, [[x - w, y], [x - w * 0.9, y - sh], [x + w * 0.9, y - sh], [x + w, y]], '#4a3628');
      seg(g, 'rgba(255,214,170,.3)', 0.8, [[x + w * 0.8, y - sh], [x + w * 0.95, y]]);
      ell(g, snowy ? '#eef2f7' : '#a8865a', x, y - sh, w * 0.9, w * 0.32);
      if (!snowy) {
        g.strokeStyle = 'rgba(90,64,40,.6)';
        g.lineWidth = 0.4;
        g.beginPath();
        g.ellipse(x, y - sh, w * 0.5, w * 0.16, 0, 0, TAU);
        g.stroke();
      }
      return;
    }
    case 'fern':
      o.fern(g, x, y, (0.55 + it.v * 0.35) * s, it.v < 0.5 ? -1 : 1);
      return;
    case 'grass': {
      const col = it.v < 0.15 ? '#b89a58' : ['#2f5220', '#4a7a2e', '#6a9a3e', '#8aae50'][Math.floor(it.v * 4)];
      const gh = (3 + it.v * 5) * s;
      g.strokeStyle = col;
      g.lineWidth = 0.8;
      g.beginPath();
      for (let m = -2; m <= 2; m++) {
        g.moveTo(x + m * 0.8, y);
        g.quadraticCurveTo(x + m * 1.2, y - gh * 0.6, x + m * 2 + (it.v - 0.5) * 2, y - gh * (0.7 + 0.3 * Math.abs(Math.cos(m))));
      }
      g.stroke();
      return;
    }
  }
}

// The bank's face from its lip down under the path's back edge: dry stone, earth with roots and stones, or big rocks set in it; turf or
// snow over its lip; stone steps up to each door.
function bankFace(g, run, a, b, P, Y, o) {
  const foot = TB + 3;
  ribbon(g, P, TB - LIFT, foot, '#4a3626');
  ribbon(g, P, TB - LIFT * 0.35, foot, 'rgba(18,10,6,.32)');
  const doorAt = (x, m) => o.doors.some(([dx, dw]) => Math.abs(x - dx) < dw / 2 + m);
  for (let c = Math.floor(a / 140); c * 140 < b; c++) {
    const x0 = Math.max(a, c * 140);
    const x1 = Math.min(b, (c + 1) * 140);
    const kind = bankKind(c * 140);
    const r = seeded(c * 29 + 3);
    if (kind === 'stone') {
      // Coursed field stone, a little irregular, chinked dark, lit along each top.
      for (let k = 0; k < 3; k++) {
        const ch = (LIFT + 4) / 3;
        let px = x0 - r() * 6;
        while (px < x1) {
          const sw = 6 + r() * 9;
          const end = Math.min(x1, px + sw);
          const yt = Y((px + end) / 2) + k * ch;
          if (!doorAt((px + end) / 2, 8)) {
            const tone = 84 + r() * 34 - k * 6;
            const col = [tone + 6, tone + 1, tone - 8];
            shape(g, [[px + 0.6, yt + ch - 0.4], [px + 0.2, yt + 0.8], [px + 1, yt + 0.2], [end - 1, yt + 0.1 + r() * 0.5], [end - 0.3, yt + ch * 0.5], [end - 0.6, yt + ch - 0.4]], css(col));
            seg(g, 'rgba(255,236,210,.32)', 0.6, [[px + 1, yt + 0.6], [end - 1, yt + 0.5]]);
            if (r() < 0.12) ell(g, 'rgba(84,118,52,.7)', px + sw * 0.5, yt + 1, sw * 0.3, 0.8);
          }
          px = end + 0.5;
        }
      }
      if (r() < 0.5 && o.ivy) {
        const ix = x0 + r() * (x1 - x0);
        if (!doorAt(ix, 12)) o.ivy(g, ix, Y(ix) + 1, 8 + r() * 6, r);
      }
    } else if (kind === 'earth') {
      for (let k = 0; k < 7; k++) {
        const px = x0 + r() * (x1 - x0);
        if (doorAt(px, 6)) continue;
        boulder(g, px, Y(px) + 4 + r() * 6, 3 + r() * 5, 2 + r() * 2, r(), Math.round(px * 3), null);
      }
      g.strokeStyle = 'rgba(70,48,28,.85)';
      g.lineWidth = 0.7;
      g.beginPath();
      for (let k = 0; k < 9; k++) {
        const px = x0 + r() * (x1 - x0);
        const py = Y(px) + 1.5;
        g.moveTo(px, py);
        g.quadraticCurveTo(px + (r() - 0.5) * 4, py + 3, px + (r() - 0.5) * 6, py + 4 + r() * 6);
      }
      g.stroke();
    } else {
      for (let k = 0; k < 3; k++) {
        const px = x0 + 15 + r() * (x1 - x0 - 30);
        if (doorAt(px, 14)) continue;
        const w = 14 + r() * 16;
        boulder(g, px, Y(px) + LIFT + 3, w, LIFT + 4 + r() * 4, r(), Math.round(px * 5), landSnow(px, 0) > 0.5 ? 'snow' : r() < 0.5 ? 'moss' : null);
      }
    }
  }
  // The lip (Nov 23, docs/2.5d.md "The edge", scaled to a bank 9 high): the turf's (or snow's) shoulder curled over it, its shade on the
  // face, the fringe off its foot, and a soft lit line, dimmer than the path's own edge.
  const BS = (x) => 2.5 + 1.5 * vnoise(x / 30, 4.4, 46);
  for (let x = a; x < b; x += 3) {
    if (doorAt(x + 1.5, 2)) continue;
    const x1 = Math.min(b, x + 3.6);
    const sn = clamp01((landSnow(x + 1.5, 0) - 0.42) * 6);
    shape(g, [[x, Y(x) + BS(x) - 0.5], [x1, Y(x1) + BS(x1) - 0.5], [x1, Y(x1) + BS(x1) + 3], [x, Y(x) + BS(x) + 3]], 'rgba(10,6,2,.35)');
    for (let i = 0; i < 4; i++) {
      const ya = (u) => Y(u) + BS(u) * F[i] - (i ? 0.3 : 0.5);
      const yb = (u) => Y(u) + BS(u) * F[i + 1];
      shape(g, [[x, ya(x)], [x1, ya(x1)], [x1, yb(x1)], [x, yb(x)]], css(bandCol(i, 0, sn)));
    }
  }
  g.lineWidth = 0.9;
  for (const [col, k0] of [['#2a4a1c', 0], ['#3e6428', 1]]) {
    g.strokeStyle = col;
    g.beginPath();
    for (let x = Math.ceil(a / 2.5) * 2.5 + k0; x < b; x += 2.5) {
      if (landSnow(x, 0) > 0.5 || doorAt(x, 4)) continue;
      const y = Y(x) + BS(x) - 0.8;
      g.moveTo(x, y);
      g.quadraticCurveTo(x + (hash(x, 370 + k0) - 0.5) * 3, y + 1.5, x + (hash(x, 372) - 0.5) * 4, y + 1.5 + hash(x, 373 + k0) * 3.5);
    }
    g.stroke();
  }
  for (let x = a; x < b; x += 8) {
    const x1 = Math.min(b, x + 8);
    const sn = clamp01((landSnow(x + 4, 0) - 0.42) * 6);
    seg(g, sn > 0.5 ? 'rgba(250,250,246,.75)' : 'rgba(214,226,150,.38)', 0.9, [[x, Y(x) - 0.4], [x1, Y(x1) - 0.4]]);
    if (sn > 0.5 && !doorAt(x + 4, 2)) {
      ell(g, '#9fb0cc', x + 4, Y(x + 4) + BS(x + 4) + 1, 4.5, 1.8);
      ell(g, '#eef2f7', x + 4, Y(x + 4) + BS(x + 4), 4.5, 1.7);
    }
  }
  // Steps up to each door: two dressed slabs, their tops lit, the lower one wider.
  for (const [dx, dw] of o.doors) {
    if (dx < a - 40 || dx > b + 40 || dx < run.a || dx > run.b) continue;
    const y = Y(dx);
    const sn = landSnow(dx, 0) > 0.5;
    slab(g, dx - dw / 2 - 7, dx + dw / 2 + 7, y + LIFT * 0.5, y + LIFT + 3, sn);
    slab(g, dx - dw / 2 - 3, dx + dw / 2 + 3, y - 1.5, y + LIFT * 0.5, sn);
  }
}
function slab(g, x0, x1, top, bot, sn) {
  shape(g, [[x0, bot], [x0, top + 0.4], [x1, top + 0.4], [x1, bot]], '#6e6a66');
  shape(g, [[x0 + 0.6, top - 2.2], [x1 - 0.6, top - 2.2], [x1, top + 0.4], [x0, top + 0.4]], sn ? '#e8edf4' : '#9a948a');
  seg(g, 'rgba(255,238,212,.5)', 0.7, [[x0, top + 0.4], [x1, top + 0.4]]);
  seg(g, 'rgba(6,6,10,.4)', 0.8, [[x0, bot - 0.4], [x1, bot - 0.4]]);
  seg(g, 'rgba(6,6,10,.3)', 0.6, [[(x0 + x1) / 2 + 3, top + 0.6], [(x0 + x1) / 2 + 2, bot]]);
}

// On the bank's lip, in the world's chunks (over the house fronts): bushes, tall grass and stones along it, never across a door, the
// forge's bay, a shed's open front, the tavern or a tree's trunk (`clear`).
// Dec 13 (speed): in steps, the same strokes in the same order.
export function landFront(g, run, xa, xb, o) {
  for (const _ of landFrontSteps(g, run, xa, xb, o));
}
export function* landFrontSteps(g, run, xa, xb, o) {
  if (!landOn(run)) return;
  const a = Math.max(run.a, xa, LAND_FROM);
  const b = Math.min(run.b, xb);
  if (b <= a) return;
  const Y = (x) => bankY(run, x);
  const whole = (x) => landH(run, x) > LAND * 0.6;
  const home = (x, w) => o.homes.some(([p, q]) => x + w > p + 4 && x - w < q - 4);
  // Between the houses the thicket comes right to the lip, a wall of bushes; in front of a house only a few small ones.
  const at = (px, h) => Y(px) - h;
  for (let x = Math.ceil((a - 30) / 9) * 9; x < b + 30; x += 9) {
    if (hash(x, 400) > 0.85) continue;
    const bx = x + hash(x, 401) * 6;
    const rr = 8 + hash(x, 402) * 10;
    if (!whole(bx) || home(bx, rr * 0.5) || o.clear(bx, rr * 0.8)) continue;
    landItem(g, { k: 'bush', x: bx, h: 1 + hash(x, 403) * 3, r: rr, v: hash(x, 404) }, at(bx, 1 + hash(x, 403) * 3), at, o);
    if (x % 72 === 0) yield;
  }
  yield;
  for (let x = Math.ceil((a - 20) / 19) * 19; x < b + 20; x += 19) {
    if (hash(x, 380) > 0.4) continue;
    const bx = x + hash(x, 381) * 12;
    const rr = 5 + hash(x, 382) * 7;
    if (!whole(bx) || o.clear(bx, rr + 2)) continue;
    landItem(g, { k: 'bush', x: bx, h: 1 + hash(x, 383) * 2, r: rr, v: hash(x, 384) }, Y(bx) - 1 - hash(x, 383) * 2, (px, h) => Y(px) - h, o);
  }
  yield;
  for (let x = Math.ceil((a - 20) / 53) * 53; x < b + 20; x += 53) {
    if (hash(x, 385) > 0.28) continue;
    const bx = x + hash(x, 386) * 30;
    const w = 7 + hash(x, 387) * 8;
    if (!whole(bx) || o.clear(bx, w)) continue;
    boulder(g, bx, Y(bx) + 1, w, w * 0.55, hash(x, 388), Math.round(bx * 13), landSnow(bx, 0) > 0.5 ? 'snow' : 'moss');
  }
  for (let x = Math.ceil((a - 6) / 5) * 5; x < b + 6; x += 5) {
    if (hash(x, 389) > 0.3 || !whole(x) || o.clear(x, 3) || landSnow(x, 0) > 0.45) continue;
    landItem(g, { k: 'grass', x, h: 0, v: hash(x, 390) }, Y(x) + 0.5, null, o);
  }
}
