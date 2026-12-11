// Area 6, Ken's Rise: his fight's ground (Nov 21, Adrian: keep my platforms, nothing floating, textured like the village, triple A, the War
// Room's light and shadows). The Broken Ridge's eight floors exactly (sim.js `KEN_RISE`), drawn as the top of the Rise over Larchfall, just
// past its gate, at sunrise with the sun low on the right (sunrise.js's sky, peaks and valley behind, moving):
//  - the two outer stacks of ledges are two crags of two pillars each in the river: the top ledge's behind, the lower shelf's in front;
//  - the middle ledge is Ken's Stone, a boulder on a stem standing on the bottom floor, drawn behind you;
//  - the top two are timber decks on posts down to the bottom floor; the right one carries his derrick, the left his net loft;
//  - the bottom floor is a shelf of rock over the river at the Rise's foot (a fall is the water).
// Baked once with the light the War Room's way: the world on its own layer, a low-res light map multiplied over it (sun warm, shade blue,
// darker deep in the rock, occlusion under every ledge and deck) and a warm one added (the sun's gold, the fire, the lanterns), both
// masked to the world so the sky stays clean. Real cast shadows: each point looks toward the low sun on the right and anything solid on
// the way shades it (`sunAt`). People get the same light (`riseSun`, client.js through larchfall.js `litHero`).
// Live: the fire, its smoke, pennants and hides in the wind, the cut rope under the derrick's pulley and the net wrapped round the antler
// post (both left there by the intro, rise.js; `setRiseFilm`). Over: the river, mist, motes, the near ground, the vignette.
// Style: Areas 1-4's flat painted look (no noise). Every shape, colour and number mine, unseen by Adrian.
import { canvas, seeded, glow, light, vgrad, hgrad, mix, clamp01, TAU, PHONE } from './paint.js';
import { MAPS, KEN_RISE, RISE_SQ, WALL_W, WALL_H, WALL_HP, WALL_STEPS } from './sim.js';
import { sprite, stamp } from './heroes.js';
import { paintSunrise, drawSunriseLive, SUN as RISING } from './sunrise.js';
import { drawLarchWorld, plank, beam, drawStone, logV, logH, barrel, strap, spruce, larchTree, birch, canopy, fern, ivy, lantern, pelt, antlerRack, rowan, lastFoot } from './larchfall.js';
import { RISE_DX, RISE_DY, LF_END, LAST_ISLE } from './larchmap.js';
import { groundTop, groundLip, rockFace } from './larchground.js';

const PI = Math.PI;
const LINE = 'rgba(24,15,9,.82)';
const IRON = '#2a2624';
const WOOD = '#6a4a30';
const OAK = '#4a3222';
export const WATER = 492;
const BOT = 700;
const TOP = -560;
const SUN_K = 0.34;
// Dec 6, later (Adrian: the battlefield a little thinner, more gap to the cliffs): the Rise's art keeps its old numbers and is squeezed
// toward the middle by SQ as it's drawn (`squeezed`); sim.js has its floors squeezed the same (`riseX`), so tops and feet still meet.
export const SQ = RISE_SQ;
export const riseX = (x) => 480 + (x - 480) * SQ;
const artX = (x) => 480 + (x - 480) / SQ;
export function squeezed(g, fn) {
  g.save();
  g.translate(480, 0);
  g.scale(SQ, 1);
  g.translate(-480, 0);
  try {
    return fn();
  } finally {
    g.restore();
  }
}
const [P0, P1, P2, P3, P4, P5, P6, P7] = MAPS[KEN_RISE].platforms.map((p) => ({ ...p, x: artX(p.x), w: p.w / SQ }));

// ---------- 2.5D (Nov 22, Adrian: platforms like a 2.5D game, their tops seen, you always on the middle of the floor) ----------
// Every floor is a solid block seen a little from above: its top, its front, and the side that faces the arena's middle. You stand on the
// top's middle line (z = 0) and still move only left and right; physics is untouched. One camera over the middle: a point at depth z
// (+ goes away from you) is drawn pulled toward (VX, VY) by FOC / (FOC + z). The whole layout is mirror symmetric about x 480.
let VX = 480;
let VY = -300;
const FOC = 1000;
const DZ = 16;
const sOf = (z) => FOC / (FOC + z);
const pr = (x, y, z) => {
  const s = sOf(z);
  return [VX + (x - VX) * s, VY + (y - VY) * s];
};
const flipX = (pts) => pts.map(([x, y]) => [960 - x, y]).reverse();

// ---------- The shapes (world units, cross-sections at z = 0, clockwise on screen) ----------
// Nov 22, later (Adrian: the shelves floated; make each its own tall rock, not joined to the crag; the top layers furthest back, the
// middle ones over them, the bottom floor in front): each crag is two pillars standing in the river, the top ledge's (P3) behind and the
// shelf's (P1) in front of it, and the bottom floor's shelf in front of both. Drawn back to front, each layer leaving a soft shadow on the
// one behind (`layerShade`).
const BACK_L = [[60, 270], [210, 270], [213, 292], [209, 330], [212, 372], [207, 430], [203, BOT], [38, BOT], [40, 456], [32, 400], [37, 334], [46, 298], [56, 281]];
const MID_L = [[120, 345], [230, 345], [234, 362], [229, 398], [233, 440], [228, BOT], [112, BOT], [109, 452], [113, 404], [110, 372], [116, 355]];
// The right crag, the same mirrored (P5 behind P2).
const BACK_R = flipX(BACK_L);
const MID_R = flipX(MID_L);
// Ken's Stone: a boulder (its top the middle ledge, P4) on a stem standing on the bottom floor.
const STONE = [[400, 270], [560, 270], [567, 280], [573, 297], [566, 316], [549, 331], [523, 341], [497, 344], [474, 338], [449, 343], [425, 335], [409, 320], [399, 304], [393, 287]];
const STEM = [[466, 338], [514, 338], [516, 350], [508, 371], [511, 392], [521, 409], [537, 420], [436, 420], [451, 409], [461, 390], [459, 366], [464, 350]];
// The bottom floor's shelf.
const SHELF = [[180, 420], [780, 420], [784, 450], [788, 500], [792, BOT], [168, BOT], [172, 500], [176, 450]];
// The rock blocks, back to front: id (a block never shades its own id), outline, depth, tone, seed, the floors on top.
const ROCKS = [
  { id: 1, pts: BACK_L, z0: -DZ, z1: DZ, tone: '#4f4b4b', seed: 911, tops: [[P3.x, P3.x + P3.w, P3.y, [true, true], 40]] },
  { id: 2, pts: BACK_R, z0: -DZ, z1: DZ, tone: '#4f4b4b', seed: 977, tops: [[P5.x, P5.x + P5.w, P5.y, [true, true], 70]] },
  { id: 7, pts: MID_L, z0: -DZ, z1: DZ, tone: '#58544f', seed: 1117, tops: [[P1.x, P1.x + P1.w, P1.y, [true, true], 50]] },
  { id: 8, pts: MID_R, z0: -DZ, z1: DZ, tone: '#58544f', seed: 1171, tops: [[P2.x, P2.x + P2.w, P2.y, [true, true], 50]] },
  { id: 3, pts: SHELF, z0: -DZ, z1: DZ, tone: '#625d5a', seed: 1409, tops: [[P0.x, P0.x + P0.w, P0.y, [true, true], 40]] },
];
// Dec 6 (Adrian): a mountain cliff on each side, taller than the highest floors, the right one higher; where his rockslides break off
// (sim.js `slideFrom`); scenery only, out of reach (no floor; a double jump off a crag tops out about 114, under both). The intro walks
// the left one's top and jumps off it, Ken comes off the right one (rise.js); Area 7 keeps them, its road passing in front of the right
// one. The left one stands in the crags' plane, the right one behind the fighters' line. Shapes, tones and trees mine.
// Dec 6, later again (Adrian: too tall; lower them, move them in; the left one is the one after Larchfall's bridge, at its height, so
// you come DOWN into the battlefield, all connected): the left cliff is Larchfall's own last island (larchmap.js `LAST_ISLE`), drawn by
// Larchfall's painters (`larchEnd`); the right one stays ours, lower and nearer, still higher than the left, leaning out over its gap.
export const CLIFF_L = { x0: LAST_ISLE.x0 - RISE_DX, x1: LF_END - RISE_DX, y: LAST_ISLE.y + RISE_DY };
// Dec 6, later still (Adrian, from Area 7: extend it by a lot so it covers some of the background): it runs on right to 1700, past the
// knoll a second step up to a higher crown (`CROWN`), so behind Area 7's wider shoulder it fills the sky. Shape and trees mine, unseen.
// Later (his: "even even even more"): on to 2460, a third step up to a summit (`SUMMIT`) past the crown.
export const CLIFF_R = { x0: 962, x1: 2590, y: 120 };
// Dec 6, later still (Adrian, from Area 7: "that tall flat cliff is so bad", its right end came straight down, "slowly curl it down in a
// unique and natural way"; its top "unfinished", a ruled line, steps that read as tilted slabs, "too green"): the knoll (a step up from
// the lip he stands on, his ask) and the crown are reached by rises of bare rock, not risers (from the fight's camera a riser showed its
// whole side as a slab); past the crown the cliff rolls over and comes down in three benches, each its own length and drop, on rounded
// noses, beside the hill Area 7 walks down, the last nose going into cliff 1's back before cliff 2 starts (its foot would hang over cliffs
// 2 and 3). The summit step is gone. Later (his: the zigzag "too perfect", "this is nature, everything is random"): no stair: a long
// ledge leaning down, a short drop to a little ledge tilted the other way, a tall broken nose, then a long hollow that dips and rises
// again before the last nose. The turf follows the ground over every gentle stretch (`turf`); the steep noses are bare rock.
// Every number mine, unseen.
const CLIFF_TOP = [[962, 120], [1078, 120], [1094, 117], [1110, 110], [1126, 101], [1142, 96], [1186, 93], [1238, 91], [1290, 94], [1330, 96], [1352, 92], [1374, 83], [1396, 72], [1416, 66], [1470, 63], [1530, 60], [1594, 63], [1648, 58], [1712, 56], [1770, 61], [1820, 66],
  [1846, 69], [1874, 76], [1900, 88], [1918, 100], [1930, 116], [1938, 134], [1946, 150], [1956, 158], [1990, 161], [2030, 168], [2068, 172], [2100, 181],
  [2112, 188], [2120, 200], [2126, 216], [2134, 226], [2146, 229], [2170, 226], [2186, 228],
  [2200, 236], [2212, 252], [2220, 274], [2226, 300], [2234, 322], [2246, 334], [2262, 340], [2290, 352], [2318, 356], [2346, 352], [2372, 357], [2398, 366], [2420, 370], [2444, 368], [2470, 374],
  [2488, 382], [2504, 398], [2518, 414], [2528, 436], [2535, 464], [2540, 496], [2546, 530], [2552, 566], [2560, 610], [2570, 660], [2580, 720], [CLIFF_R.x1, 800]];
// The top's height at x (its front edge; the top runs back level from it).
const lineY = (L, x) => {
  for (let i = 1; i < L.length; i++) if (x <= L[i][0] || i === L.length - 1) return mix(L[i - 1][1], L[i][1], clamp01((x - L[i - 1][0]) / (L[i][0] - L[i - 1][0] || 1)));
  return L[0][1];
};
const profAt = (x) => lineY(CLIFF_TOP, x);
// The stretches gentle enough to hold turf (slope 0.9 or less), each a line.
function turfLines(top) {
  const out = [];
  let cur = null;
  for (let i = 1; i < top.length; i++) {
    if (Math.abs(top[i][1] - top[i - 1][1]) <= 0.9 * (top[i][0] - top[i - 1][0])) {
      if (!cur) out.push((cur = [top[i - 1]]));
      cur.push(top[i]);
    } else cur = null;
  }
  return out;
}
const CLIFFS = [
  { id: 10, pts: [...CLIFF_TOP, [1040, BOT], [1028, 520], [1022, 450], [1002, 390], [1008, 330], [986, 270], [992, 214], [970, 166], [976, 138]], z0: 0, z1: 80, tone: '#4a4747', seed: 1553, turf: turfLines(CLIFF_TOP) },
];
// Where a tree, bush or rock can stand on the cliff: on a turf line, m in from its ends.
const onTurfX = (x, m) => CLIFFS[0].turf.some((L) => x > L[0][0] + m && x < L.at(-1)[0] - m);
const CLIFF_ID = 10;
// The cliff's own baked box [x, y, w, h], for the pictures that bake the Rise without it (Larchfall's far view, Area 7's road). Dec 6: down
// to 800 at its right end, where the last nose goes behind Area 7's cliff 1.
const CLIFF_BOX = [[920, -210, 1690, 1010]];
const STONE_ROCKS = [
  { id: 4, pts: STEM, z0: 2, z1: 15, tone: '#3c3b44', seed: 1201 },
  { id: 4, pts: STONE, z0: -DZ, z1: DZ, tone: '#6e6862', seed: 1301, tops: [[P4.x, P4.x + P4.w, P4.y, [true, true], 30]] },
];
// The decks' posts: front and back, each end, set in from the corners.
// Nov 29 (Adrian: the 3D at the towers' foot looked wrong): both rows behind the fighters' line (z 0). The front posts stood in front of
// it, their feet below yours, yet you were drawn over them.
const ZB = DZ - 3;
const ZF = 6;
const postsOf = (pl) => [pl.x + 7, pl.x + pl.w - 7];
// The derrick on the right deck: its mast at the deck's back left post, the boom's tip and the pulley the swing rope hangs from (rise.js
// swings Ken on it; the pulley sits on the fighters' line, z 0).
export const MAST = { x: 0, top: 4 };
export const PULLEY = { x: 540, y: 34 };
// The antler post at the back of the left crag's top (the intro's net ends up wrapped round it), the fire at the back of the bottom
// floor, the lanterns hung under the decks' fronts and on the left crag; a spring out of a crack in the left crag's front under its
// shelf, falling into the river past the bottom floor's end; the festoon between the decks' back rails ([x, y, on]); the pennant line
// from the mast's top to the larch on the right crag. All where the camera sees them from VX (`place`; Area 7 moves VX, `withRiseVX`).
export const POST = { x: 0, foot: 0, top: 0 };
const FIRE = { x: 0, y: 0 };
const LANTERNS = [];
const SPRING = { x: 0, y: 0 };
const FEST = { a: null, b: null, bulbs: [] };
const GUY = { a: null, b: null, sag: 40 };
function place() {
  MAST.x = pr(P7.x + 7, 0, ZB)[0] - 5;
  const p = pr(92, P3.y, ZB);
  Object.assign(POST, { x: p[0], foot: p[1], top: p[1] - 118 });
  const f = pr(716, P0.y, 12);
  Object.assign(FIRE, { x: f[0], y: f[1] });
  LANTERNS.splice(0, 3, pr(P6.x + P6.w / 2, P6.y + 30, ZF), pr(P7.x + P7.w / 2, P7.y + 30, ZF), pr(76, P3.y - 18, ZB - 4));
  const s = pr(150, 382, -DZ);
  Object.assign(SPRING, { x: s[0], y: s[1] });
  FEST.a = pr(P6.x + P6.w - 4, P6.y - 30, ZB);
  FEST.b = pr(P7.x + 4, P7.y - 30, ZB);
  FEST.bulbs = [];
  for (let i = 1; i < 9; i++) {
    const u = i / 9;
    FEST.bulbs.push([mix(FEST.a[0], FEST.b[0], u), mix(FEST.a[1], FEST.b[1], u) + Math.sin(u * PI) * 34, i !== 3 && i !== 7]);
  }
  GUY.a = [MAST.x + 2, MAST.top + 4];
  GUY.b = pr(896, 146, DZ + 8);
}
place();
// Area 7 (Nov 23, Adrian: Ken's battlefield must turn as you walk past, like every other block): the Rise drawn from a camera over vx,
// then put back over the arena's middle, so his fight and the films never see the change.
export function withRiseVX(vx, fn) {
  const was = VX;
  VX = vx;
  place();
  try {
    return fn();
  } finally {
    VX = was;
    place();
  }
}

// ---------- Helpers ----------
const path = (g, pts) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
const shape = (g, pts, fill, stroke = null, lw = 1) => {
  path(g, pts);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = lw;
    g.stroke();
  }
};
const seg = (g, color, w, pts) => {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};
const ell = (g, color, x, y, rx, ry, rot = 0) => {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU);
  g.fill();
};
const hash = (x, k) => {
  const v = Math.sin(x * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const boxOf = (pts) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
// A sagging line's point at u: [x0, y0, x1, y1, sag].
const catAt = (a, b, sag, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u) + Math.sin(u * PI) * sag];

// ---------- Rock ----------
// The outline's faces: lit where they look right (toward the sun), dark where they look left; the top edge is the turf's.
function faces(g, pts) {
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    if (Math.abs(dy) < Math.abs(dx) * 0.6) continue;
    // Walking the outline clockwise, a downward edge faces right.
    if (dy > 0) seg(g, 'rgba(255,212,168,.42)', 1.4, [[a[0] - 0.9, a[1]], [b[0] - 0.9, b[1]]]);
    else seg(g, 'rgba(6,5,12,.55)', 1.6, [[a[0] + 0.9, a[1]], [b[0] + 0.9, b[1]]]);
  }
}
const ribbon_ = (g, x0, x1, y0, y1, fill) => {
  g.fillStyle = fill;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
};
// ---------- Blocks ----------
// An outline pushed back from z0 to z1: its front (the outline at z0) and the sides the camera sees, farthest first. A side faces out
// along (nx, ny); the camera sees it when it lies on that side of the face.
function prism(pts, z0, z1) {
  const sides = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (b[1] - a[1]) / len;
    const ny = (a[0] - b[0]) / len;
    const quad = [pr(a[0], a[1], z1), pr(b[0], b[1], z1), pr(b[0], b[1], z0), pr(a[0], a[1], z0)];
    const seen = (VX - a[0]) * nx + (VY - a[1]) * ny > 0;
    sides.push({ a, b, nx, ny, quad, seen, d: Math.hypot((a[0] + b[0]) / 2 - VX, (a[1] + b[1]) / 2 - VY) });
  }
  sides.sort((p, q) => q.d - p.d);
  return { sides, cap: pts.map(([x, y]) => pr(x, y, z0)), back: pts.map(([x, y]) => pr(x, y, z1)) };
}
// How much the low sun on the right lights a face looking along (nx, ny, nz) (nz toward you is -1).
const sunOn = (nx, ny, nz) => clamp01(nx * 0.72 - ny * 0.5 - nz * 0.38);
// A rock side: the tone lit or shaded by where it looks, strata running back along it toward the middle (the depth's best tell), a
// crack or two down it, darker at the back where the face turns in.
function rockSide(g, f, tone, z0, z1) {
  const lit = sunOn(f.nx, f.ny, 0);
  g.save();
  path(g, f.quad);
  g.fillStyle = tone;
  g.fill();
  g.fillStyle = lit > 0.35 ? `rgba(255,206,160,${(0.08 + lit * 0.2).toFixed(3)})` : `rgba(8,10,26,${(0.42 - lit * 0.5).toFixed(3)})`;
  g.fill();
  g.clip();
  const [a, b] = [f.a, f.b];
  const ya = Math.min(a[1], b[1]);
  const yb = Math.max(a[1], b[1]);
  const xAt = (y) => mix(a[0], b[0], (y - a[1]) / (b[1] - a[1] || 1));
  for (let y = Math.ceil(ya / 15) * 15; y < yb; y += 15) {
    const w = (hash(y, 3) - 0.5) * 5;
    const x = xAt(y);
    seg(g, 'rgba(4,3,10,.42)', 1.1, [pr(x, y + w, z1), pr(x, y - w * 0.2, (z0 + z1) / 2), pr(x, y - w, z0)]);
    seg(g, `rgba(255,226,194,${(0.06 + lit * 0.18).toFixed(3)})`, 0.8, [pr(x, y + w + 1.6, z1), pr(x, y - w + 1.6, z0)]);
  }
  for (let k = 0; k < 2; k++) {
    const z = mix(z0, z1, 0.3 + hash(a[0] + a[1], k + 5) * 0.4);
    const y0 = mix(ya, yb, hash(a[1], k + 7) * 0.5);
    seg(g, 'rgba(4,3,10,.3)', 0.8, [pr(xAt(y0), y0, z), pr(xAt(y0 + 14), y0 + 14, z + 3), pr(xAt(y0 + 30), y0 + 30, z - 2)]);
  }
  // Darker deep in (toward the back) and at the foot.
  const p0 = f.quad[0];
  const p3 = f.quad[3];
  g.fillStyle = hgrad(g, p0[0], p3[0], [[0, 'rgba(4,4,14,.35)'], [1, 'rgba(4,4,14,0)']]);
  g.fillRect(Math.min(p0[0], p3[0]) - 40, ya - 40, Math.abs(p3[0] - p0[0]) + 80, yb - ya + 80);
  g.restore();
}
// A rock top nobody stands on: the tone, lit from above, a dark edge at its back.
function rockTop(g, f, tone) {
  shape(g, f.quad, tone);
  shape(g, f.quad, 'rgba(255,226,190,.16)');
  seg(g, 'rgba(4,3,10,.4)', 1, [f.quad[0], f.quad[1]]);
}
// A rock block: sides, the floors on its top, its front, then the front edge of each floor (the turf's lip over the front, the floor's
// brightest line, roots and ivy down the front).
function rockBlock(g, b) {
  const { sides, cap } = prism(b.pts, b.z0, b.z1);
  // Its turf: each flat top as a line of two points, or the block's own lines over its rises (Dec 6, the right cliff).
  const lines = b.turf ?? (b.tops ?? []).map(([x0, x1, y]) => [[x0, y], [x1, y]]);
  const onTurf = (f) => f.ny < -0.6 && lines.some((L) => f.a[0] >= L[0][0] - 1 && f.b[0] <= L.at(-1)[0] + 1 && Math.abs(lineY(L, f.a[0]) - f.a[1]) < 1 && Math.abs(lineY(L, f.b[0]) - f.b[1]) < 1);
  for (const f of sides) {
    if (!f.seen || (SKIP_END && b === CLIFFS[0] && isEnd(f))) continue;
    // A floor's top: plain turf under Larchfall's (it covers all but the corner turning toward the middle).
    if (onTurf(f)) shape(g, f.quad, b.turf ? '#4e6b31' : '#5c7735');
    else if (f.ny < -0.6) rockTop(g, f, b.tone);
    else rockSide(g, f, b.tone, b.z0, b.z1);
  }
  if (b.turf) backGrass(g, sides.filter((f) => f.seen && onTurf(f)), lines);
  // The front in Larchfall's rock beds.
  const xs = cap.map(([x]) => x);
  const x0 = Math.min(...xs) + RISE_DX;
  const x1 = Math.max(...xs) + RISE_DX;
  const y0 = Math.min(...cap.map(([, y]) => y)) - RISE_DY;
  g.save();
  path(g, cap);
  g.fillStyle = LROCK;
  g.fill();
  g.clip();
  inLarch(g, () => rockFace(g, { a: x0, b: x1, top: y0 }, x0, x1, y0));
  g.restore();
  faces(g, cap);
  // The tops and their near edges: Larchfall's turf and its rounded shoulder over a band of earth, run on past the ends and cut to the
  // block's own outline (its front and its top, the top's back raised for the swells), so the turf turns the corner and nothing hangs
  // past the rock (Nov 23, later, Adrian: the corners and edges didn't blend).
  const tops = sides.filter(onTurf);
  for (const L of lines) {
    const run = lineRun(L);
    g.save();
    outline(g, [cap, ...tops.map((f) => [[f.quad[0][0], f.quad[0][1] - 26], [f.quad[1][0], f.quad[1][1] - 26], f.quad[2], f.quad[3]])]);
    g.clip();
    inLarch(g, () => {
      groundTop(g, run, run.a, run.b, () => false, []);
      groundLip(g, run, run.a, run.b, ivy);
    });
    g.restore();
    // Each end turned toward the middle: the shoulder and the earth carried down its side, as Larchfall's ends are (only down a real side,
    // not where the line runs on down a nose).
    for (const [[ex, y], dir] of [[L[0], -1], [L.at(-1), 1]]) {
      const i = b.pts.findIndex(([px, py]) => Math.abs(px - ex) < 1 && Math.abs(py - y) < 1);
      if (i < 0 || (SKIP_END && b === CLIFFS[0] && ex === CLIFF_R.x0)) continue;
      const nb = b.pts[(i + dir + b.pts.length) % b.pts.length];
      const f = sides.find((q) => (q.a === b.pts[i] && q.b === nb) || (q.b === b.pts[i] && q.a === nb));
      if (f?.seen && Math.abs(f.ny) < 0.75) endBand(g, b.pts, i, dir, y, b.z0, b.z1, sunOn(f.nx, f.ny, 0) > 0.35);
    }
  }
}
// Dec 6, latest (Adrian: the right cliff's top left "so empty", its colour off from the rest): Larchfall's turf rows only reach a strip
// behind the lip; the rest of a deep top was one flat fill the warm light turned yellow. Behind the rows: grass laid by depth, darker
// and sunnier clumps, tufts, a shade under the back's trees, a few pebbles and flowers, cut to the tops (before the front, so a nose
// in front still covers what's behind it). Mine, unseen.
function backGrass(g, tops, lines) {
  if (!tops.length) return;
  g.save();
  outline(g, tops.map((f) => f.quad));
  g.clip();
  const r = seeded(5521);
  for (const L of lines) {
    for (let x = L[0][0] - 6; x < L.at(-1)[0] + 6; x += 5) {
      const y = lineY(L, x);
      const z = 18 + r() * 64;
      const [sx, sy] = pr(x, y, z);
      const s = sOf(z);
      const u = r();
      ell(g, u < 0.6 ? 'rgba(36,60,24,.32)' : 'rgba(150,176,80,.16)', sx, sy, (6 + r() * 16) * s, (2 + r() * 2.5) * s);
      if (r() < 0.55) {
        const h = (2.5 + r() * 3.5) * s;
        seg(g, r() < 0.5 ? '#46622c' : '#6f8a3c', 0.7, [[sx, sy], [sx + (r() - 0.5) * 2, sy - h]]);
        seg(g, '#55702f', 0.7, [[sx + 1.5, sy], [sx + 2.5 + (r() - 0.5) * 2, sy - h * 0.8]]);
      }
      if (r() < 0.04) ell(g, r() < 0.5 ? '#e8dcc0' : '#d8a03a', sx + 2, sy - 2 * s, 1.2 * s, 1 * s);
      else if (r() < 0.05) ell(g, 'rgba(150,140,124,.9)', sx, sy, 1.6 * s, 1 * s);
    }
    // The shade under the trees along the back.
    for (let x = L[0][0]; x < L.at(-1)[0]; x += 14) {
      const [sx, sy] = pr(x, lineY(L, x), 76);
      ell(g, 'rgba(18,30,14,.22)', sx, sy, 16, 3.5);
    }
  }
  g.restore();
}
// Several outlines as one path, all wound the same way, so a clip to it is their union.
function outline(g, polys) {
  const area = (P) => P.reduce((a, p, i) => a + p[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * p[1], 0);
  const w = Math.sign(area(polys[0]));
  g.beginPath();
  for (const P of polys) {
    const Q = Math.sign(area(P)) === w ? P : [...P].reverse();
    Q.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  }
}
// Down a block's side from a top's end (pts[i], going dir along the outline): the turf's rounded shoulder, its shade, a band of earth with
// a ragged foot and a dark undercut, the bright line where top and end meet, a few blades over the corner. Larchfall's end colours.
function endBand(g, pts, i, dir, y, z0, z1, lit) {
  const line = [pts[i]];
  for (let k = i; line[line.length - 1][1] < y + 26 && line.length < 9; ) {
    k = (k + dir + pts.length) % pts.length;
    line.push(pts[k]);
  }
  const xAt = (yy) => {
    for (let j = 0; j + 1 < line.length; j++) {
      const [ax, ay] = line[j];
      const [bx, by] = line[j + 1];
      if (yy <= by) return mix(ax, bx, (yy - ay) / (by - ay || 1));
    }
    return line[line.length - 1][0];
  };
  const at = (d, z) => pr(xAt(y + d), y + d, z);
  const N = 8;
  const zs = Array.from({ length: N + 1 }, (_, n) => mix(z0, z1, n / N));
  const strip = (d0, d1, fill) => shape(g, [...zs.map((z) => at(d0, z)), ...[...zs].reverse().map((z) => at(d1(z), z))], fill);
  const sd = pts[i][0] * 0.37;
  const foot = (z) => 11 + 3.5 * Math.sin(z * 0.33 + sd) + 1.6 * Math.sin(z * 1.1 + sd * 2);
  const sh = (z) => 4.6 + 1.3 * Math.sin(z * 0.7 + sd);
  strip(0, foot, lit ? '#6e5236' : '#4a3828');
  strip(0, (z) => sh(z) + (foot(z) - sh(z)) * 0.4, 'rgba(18,10,4,.42)');
  seg(g, 'rgba(8,6,10,.55)', 1.3, zs.map((z) => at(foot(z), z)));
  strip(0, sh, lit ? '#6c853a' : '#4e6236');
  strip(0, (z) => sh(z) * 0.4, lit ? 'rgba(206,214,122,.35)' : 'rgba(150,170,100,.18)');
  seg(g, lit ? 'rgba(236,240,180,.7)' : 'rgba(200,220,150,.35)', 1, [pr(pts[i][0], y - 0.3, z0), pr(pts[i][0], y - 0.3, z1)]);
  // Blades over the corner, and a few hanging off the shoulder.
  g.lineWidth = 0.8;
  g.strokeStyle = lit ? '#7aa448' : '#4f7a34';
  g.beginPath();
  for (let n = 0; n < 9; n++) {
    const z = mix(z0, z1, (n + 0.5) / 9);
    const [bx, by] = at(sh(z) - 0.5, z);
    const out = (pr(xAt(y + 2) + dir * 4, y, z)[0] - pr(xAt(y + 2), y, z)[0]) * 0.6;
    g.moveTo(bx, by);
    g.quadraticCurveTo(bx + out, by + 2, bx + out * 1.3, by + 3 + hash(n + sd, 3) * 3);
  }
  g.stroke();
}
// Nov 23, later (Adrian: the Rise's ground didn't match Larchfall's; the same colouring here and in the film): every floor is painted by
// Larchfall's own ground painters (larchground.js: the turf top, the rounded shoulder over its earth, the rock in beds) at its place in
// Larchfall (`RISE_DX`, `RISE_DY`), so its wear and snow maps read the range's end. The blocks' sides keep the Rise's 3D.
const LROCK = '#4a494e';
// A turf line as Larchfall's run, at its place there, run on 12 past each end along its end's slope (a flat top's as before).
function lineRun(L) {
  const k0 = (L[1][1] - L[0][1]) / (L[1][0] - L[0][0] || 1);
  const k1 = (L.at(-1)[1] - L.at(-2)[1]) / (L.at(-1)[0] - L.at(-2)[0] || 1);
  const E = [[L[0][0] - 12, L[0][1] - 12 * k0], ...L, [L.at(-1)[0] + 12, L.at(-1)[1] + 12 * k1]];
  const a = E[0][0] + RISE_DX;
  const b = E.at(-1)[0] + RISE_DX;
  const prof = [];
  for (let x = a; x < b; x += 2) prof.push([x, lineY(E, x - RISE_DX) - RISE_DY]);
  prof.push([b, E.at(-1)[1] - RISE_DY]);
  const segs = E.slice(1).map((p, i) => [E[i][0] + RISE_DX, p[0] + RISE_DX, E[i][1] - RISE_DY, p[1] - RISE_DY]);
  return { a, b, top: Math.min(...E.map(([, y]) => y)) - RISE_DY, prof, segs };
}
function inLarch(g, fn) {
  g.save();
  g.translate(-RISE_DX, RISE_DY);
  fn();
  g.restore();
}


// ---------- Timber ----------
// A deck on posts down to the bottom floor: fascia and boards, a header beam with its joist ends, two posts with X bracing and knee
// braces, a rail along the back, things hung under it.
// A deck on four posts down to the bottom floor's top. Drawn in two passes so things on the bottom floor can stand between them: the back
// (back posts, their X bracing, a brace up the side that faces the middle) and the front (front posts, the plank top seen from above, the
// fascia and header, the rail along the back edge).
const postFoot = (z) => pr(0, P0.y, z)[1];
function post3(g, x, ytop, z, w = 10, ybot = P0.y - 5) {
  const [sx, sy] = pr(x, ytop, z);
  const s = sOf(z);
  logV(g, sx - (w * s) / 2, sy, pr(0, ybot, z)[1], w * s);
}
// The squared stone a post stands on, built like every block here (top, front, the side toward the middle) with its contact shadow.
function footing(g, px, z) {
  ell(g, 'rgba(8,8,14,.5)', pr(px + 2, 0, z)[0], postFoot(z) + 0.5, 15, 3.2);
  const { sides, cap } = prism([[px - 9, P0.y - 7], [px + 9, P0.y - 7], [px + 9, P0.y], [px - 9, P0.y]], z - 6, z + 6);
  for (const f of sides) if (f.seen) shape(g, f.quad, f.ny < -0.6 ? '#b4a690' : '#6c6460', LINE, 0.5);
  shape(g, cap, vgrad(g, cap[0][1], cap[2][1], [[0, '#948878'], [1, '#625a56']]), LINE, 0.7);
  seg(g, 'rgba(255,232,196,.7)', 0.8, [cap[0], cap[1]]);
}
// The iron shoe round a post's foot.
const shoe = (g, px, z, w) => strap(g, pr(px - w / 2 - 0.5, 0, z)[0], pr(px + w / 2 + 0.5, 0, z)[0], pr(0, P0.y - 12, z)[1]);
function deckBack(g, pl) {
  const [pa, pb] = postsOf(pl);
  const y = pl.y + 8;
  const mid = (y + P0.y) / 2;
  for (const px of [pa, pb]) footing(g, px, ZB);
  for (const [y0, y1] of [[y + 8, mid], [mid, P0.y - 8]]) {
    beam(g, ...pr(pa, y0, ZB), ...pr(pb, y1, ZB), 4.5, '#4e3826');
    beam(g, ...pr(pb, y0, ZB), ...pr(pa, y1, ZB), 4.5, '#433021');
  }
  for (const px of [pa, pb]) {
    post3(g, px, y, ZB);
    shoe(g, px, ZB, 10);
  }
  plank(g, ...pr(pa, mid - 3, ZB), pr(pb, 0, ZB)[0] - pr(pa, 0, ZB)[0], 5 * sOf(ZB), OAK);
  // The brace up the side that faces the middle, from the back post's foot to the front post's head, and a tie across.
  const sx = pl.x + pl.w / 2 < VX ? pb : pa;
  beam(g, ...pr(sx, P0.y - 6, ZB), ...pr(sx, y + 10, ZF), 4, '#4e3826');
  beam(g, ...pr(sx, mid, ZB), ...pr(sx, mid, ZF), 4, OAK);
}
function deckFront(g, pl, seed) {
  const r = seeded(seed + 1);
  const { x, y, w } = pl;
  const [pa, pb] = postsOf(pl);
  for (const px of [pa, pb]) {
    footing(g, px, ZF);
    post3(g, px, y + 8, ZF, 11);
    shoe(g, px, ZF, 11);
    strap(g, pr(px - 6, 0, ZF)[0], pr(px + 6, 0, ZF)[0], pr(0, y + 22, ZF)[1]);
  }
  // Knee braces up to the header.
  beam(g, ...pr(pa, y + 44, ZF), ...pr(pa - 10, y + 12, ZF), 4, OAK);
  beam(g, ...pr(pb, y + 44, ZF), ...pr(pb + 10, y + 12, ZF), 4, OAK);
  // The block: its plank top, the end facing the middle, the fascia.
  const pts = [[x - 3, y], [x + w + 3, y], [x + w + 3, y + 8], [x - 3, y + 8]];
  const { sides, cap } = prism(pts, -DZ, DZ);
  for (const f of sides) {
    if (!f.seen || f.ny < -0.6) continue;
    shape(g, f.quad, '#3e2a1c');
    shape(g, f.quad, `rgba(255,214,170,${(sunOn(f.nx, 0, 0) * 0.2).toFixed(2)})`);
    // The boards' ends, in a row.
    for (let k = 1; k < 6; k++) seg(g, 'rgba(14,8,4,.7)', 0.6, [pr(f.a[0], y, mix(-DZ, DZ, k / 6)), pr(f.a[0], y + 8, mix(-DZ, DZ, k / 6))]);
  }
  deckTop(g, x - 3, x + w + 3, y, -DZ, DZ, seed);
  // The header under the fascia, its joist ends, then the fascia with the light along its top.
  const [hx0, hy] = pr(x - 1, y + 8, ZF + 2);
  const [hx1] = pr(x + w + 1, y + 8, ZF + 2);
  plank(g, hx0, hy, hx1 - hx0, 7, OAK);
  const [cx0, cy0] = cap[0];
  const [cx1, cy1] = cap[2];
  plank(g, cx0, cy0, cx1 - cx0, cy1 - cy0, WOOD);
  for (let bx = cx0 + 10 + r() * 10; bx < cx1 - 6; bx += 18 + r() * 14) seg(g, 'rgba(20,12,6,.5)', 0.6, [[bx, cy0 + 1], [bx, cy1 - 1]]);
  for (let bx = cx0 + 5; bx < cx1 - 3; bx += 16) for (const dy of [2.4, cy1 - cy0 - 2.4]) ell(g, '#2a2420', bx, cy0 + dy, 0.8, 0.8);
  seg(g, 'rgba(255,236,200,.75)', 1.2, [[cx0, cy0 + 0.4], [cx1, cy0 + 0.4]]);
  // The rail along its back edge (behind whoever stands on it).
  for (const px of [x + 3, x + w / 2, x + w - 3]) post3(g, px, y - 31, DZ - 2, 6, y);
  const [ra, ry] = pr(x - 2, y - 33, DZ - 2);
  const [rb] = pr(x + w + 2, y - 33, DZ - 2);
  plank(g, ra, ry, rb - ra, 4.5 * sOf(DZ), WOOD);
  plank(g, ra, pr(0, y - 17, DZ - 2)[1], rb - ra, 3, OAK);
}
// The plank top seen from above: boards along x in courses from back to front, butt joints staggered, each board its own weathered
// tone with grain, a lit back edge and a dark gap in front, nail pairs over the joists.
function deckTop(g, x0, x1, y, z0, z1, seed) {
  const r = seeded(seed + 7);
  const n = 6;
  const bw = (z1 - z0) / n;
  const q = [pr(x0, y, z1), pr(x1, y, z1), pr(x1, y, z0), pr(x0, y, z0)];
  shape(g, q, '#24180f');
  for (let i = 0; i < n; i++) {
    const za = z1 - i * bw - 0.4;
    const zb = za - bw + 1.1;
    let xa = x0 + (i % 2 ? 0 : -r() * 40);
    while (xa < x1) {
      const xb = Math.min(x1, xa + 46 + r() * 70);
      const a = Math.max(x0, xa);
      const c = 112 + r() * 26;
      const quad = [pr(a, y, za), pr(xb, y, za), pr(xb, y, zb), pr(a, y, zb)];
      shape(g, quad, `rgb(${Math.round(c + 8)},${Math.round(c - 10)},${Math.round(c - 36)})`);
      g.save();
      path(g, quad);
      g.clip();
      for (let k = 0; k < 3; k++) {
        const zg = mix(zb, za, 0.2 + r() * 0.6);
        const xs = a + r() * 10;
        seg(g, 'rgba(50,30,14,.32)', 0.5, [pr(xs, y, zg), pr(mix(xs, xb, 0.5), y, zg + (r() - 0.5) * 1.2), pr(xb - r() * 8, y, zg)]);
      }
      if (r() < 0.25) {
        const kx = mix(a, xb, 0.3 + r() * 0.4);
        const [kpx, kpy] = pr(kx, y, (za + zb) / 2);
        ell(g, 'rgba(50,30,14,.45)', kpx, kpy, 2.2, 0.9);
      }
      seg(g, 'rgba(255,232,190,.32)', 0.7, [pr(a, y, za - 0.3), pr(xb, y, za - 0.3)]);
      g.restore();
      for (let jx = Math.ceil(a / 22) * 22 + 4; jx < xb - 2; jx += 22) {
        for (const zz of [za - bw * 0.3, zb + bw * 0.3]) {
          const [nx, ny] = pr(jx, y, zz);
          ell(g, '#2e2622', nx, ny, 0.7, 0.5);
        }
      }
      // The butt joint.
      if (xb < x1) seg(g, 'rgba(20,12,6,.8)', 0.7, [pr(xb, y, za), pr(xb, y, zb)]);
      xa = xb;
    }
  }
  // Worn paler down the middle where everyone walks, darker toward the back.
  const [, yb] = q[0];
  const [, yf] = q[2];
  g.save();
  path(g, q);
  g.clip();
  g.fillStyle = vgrad(g, yb, yf, [[0, 'rgba(20,12,30,.2)'], [0.4, 'rgba(255,236,200,.06)'], [0.55, 'rgba(255,236,200,.1)'], [1, 'rgba(20,12,30,.08)']]);
  g.fillRect(q[3][0], yb, q[2][0] - q[3][0], yf - yb);
  g.restore();
}
// The derrick on the right deck: a mast lashed to the rail post, a brace, the boom out over the middle and its pulley block.
function derrick(g) {
  const { x, top } = MAST;
  // The deck's back edge, where the mast stands.
  const D7 = pr(0, P7.y, ZB)[1];
  beam(g, x + 5, D7 - 70, x + 46, D7 - 2, 5, OAK);
  logV(g, x, top, D7 + 2, 10, 4);
  for (const yy of [top + 40, top + 110, D7 - 32]) {
    strap(g, x - 1, x + 11, yy);
    seg(g, '#8a7656', 0.8, [[x - 1, yy + 3], [x + 11, yy + 5]]);
  }
  // The boom from the mast's head out to the pulley, a stay rope from its tip back up to the mast's top.
  beam(g, x + 3, top + 14, PULLEY.x - 2, PULLEY.y - 6, 6, WOOD);
  seg(g, '#140e08', 1, [[x + 4, top + 2], [PULLEY.x, PULLEY.y - 9]]);
  seg(g, 'rgba(210,190,160,.4)', 0.4, [[x + 4, top + 2], [PULLEY.x, PULLEY.y - 9]]);
  // The block: iron cheeks over a wooden sheave.
  ell(g, '#2a2624', PULLEY.x, PULLEY.y - 2, 7, 8);
  ell(g, '#7a5a3a', PULLEY.x, PULLEY.y - 2, 4.6, 5.4);
  ell(g, '#2a2624', PULLEY.x, PULLEY.y - 2, 1.4, 1.4);
  seg(g, 'rgba(255,230,200,.35)', 0.8, [[PULLEY.x + 3, PULLEY.y - 8], [PULLEY.x + 6, PULLEY.y - 3]]);
  // The guy line off the mast's top to the right crag's larch (the pennants on it are live).
  seg(g, '#1a120a', 0.9, Array.from({ length: 17 }, (_, i) => catAt(GUY.a, GUY.b, GUY.sag, i / 16)));
  // A coil of spare line hung on the mast, and a gaff hook.
  for (let k = 0; k < 4; k++) {
    g.strokeStyle = k % 2 ? '#a88c5e' : '#7c6440';
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse(x + 13, D7 - 52 + k * 1.2, 7, 11, 0.2, 0, TAU);
    g.stroke();
  }
  seg(g, IRON, 1.2, [[x - 2, D7 - 74], [x - 6, D7 - 40]]);
  seg(g, IRON, 1.2, [[x - 6, D7 - 40], [x - 2, D7 - 36], [x + 1, D7 - 40]]);
}
// The net loft on the left deck: two poles over its rail and a big net hung between them to dry, floats along its top rope.
function netLoft(g) {
  // On the deck's back edge.
  const D6 = pr(0, P6.y, ZB)[1];
  const a = pr(P6.x + 12, 0, ZB)[0];
  const b = pr(P6.x + P6.w - 16, 0, ZB)[0];
  const top = D6 - 92;
  for (const px of [a, b]) logV(g, px - 3, top, D6 - 2, 7, 3);
  const sag = 12;
  const topAt = (u) => top + 6 + Math.sin(u * PI) * sag;
  // Mesh: diamonds sagging toward the middle, darker strands behind, a pale light along each.
  g.save();
  g.beginPath();
  g.moveTo(a, topAt(0));
  for (let i = 0; i <= 20; i++) g.lineTo(mix(a, b, i / 20), topAt(i / 20));
  for (let i = 20; i >= 0; i--) g.lineTo(mix(a, b, i / 20), D6 - 36 + Math.sin((i / 20) * PI) * 16);
  g.closePath();
  g.clip();
  for (const [c, lw] of [['rgba(20,14,8,.85)', 0.8], ['rgba(196,172,120,.45)', 0.35]]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    for (let d = -80; d < b - a + 80; d += 7) {
      g.moveTo(a + d, top);
      g.lineTo(a + d + 70, top + 70);
      g.moveTo(a + d, top);
      g.lineTo(a + d - 70, top + 70);
    }
    g.stroke();
  }
  g.restore();
  seg(g, '#1a120a', 1.4, Array.from({ length: 21 }, (_, i) => [mix(a, b, i / 20), topAt(i / 20)]));
  for (let i = 1; i < 10; i++) {
    const u = i / 10;
    ell(g, '#c8a25a', mix(a, b, u), topAt(u) + 1, 2.6, 1.8);
    ell(g, 'rgba(255,236,190,.5)', mix(a, b, u) + 0.8, topAt(u), 1, 0.6);
  }
  // Leads along the bottom.
  for (let i = 1; i < 12; i++) {
    const u = i / 12;
    ell(g, '#33353c', mix(a, b, u), D6 - 35 + Math.sin(u * PI) * 16, 1.3, 1.5);
  }
}
// The antler post on the left crag: a peeled pole, a crossbar, a stag's rack on top, his horn hung off the bar on a thong.
function antlerPost(g) {
  const { x, foot, top } = POST;
  logV(g, x - 5, top, foot + 2, 10, 4);
  plank(g, x - 22, top + 30, 44, 5, OAK);
  antlerRack(g, x, top + 4, 1.25);
  // The horn: a long curved cow's horn with a brass mouthpiece and bands.
  seg(g, '#140e08', 0.8, [[x + 16, top + 34], [x + 17, top + 46]]);
  g.save();
  g.translate(x + 17, top + 50);
  g.rotate(0.25);
  g.beginPath();
  g.moveTo(-2, -2);
  g.quadraticCurveTo(12, -6, 18, 6);
  g.lineTo(13, 8);
  g.quadraticCurveTo(8, 0, -2, 2);
  g.closePath();
  g.fillStyle = hgrad(g, -2, 18, [[0, '#e8dcc0'], [0.6, '#b09068'], [1, '#4a3424']]);
  g.fill();
  g.strokeStyle = LINE;
  g.lineWidth = 0.8;
  g.stroke();
  for (const u of [0.3, 0.6]) seg(g, '#7a5a2a', 1.2, [[-2 + u * 18, -3 - u * 2], [-2 + u * 14, 4 - u * 1]]);
  ell(g, '#c8a040', -3, 0, 1.6, 2.2);
  g.restore();
  // Notches cut down the pole, a tally of seasons.
  for (let k = 0; k < 7; k++) seg(g, 'rgba(30,18,8,.7)', 0.8, [[x - 3, top + 60 + k * 5], [x + 2, top + 61 + k * 5]]);
}
// The fire on the bottom floor's back edge: a ring of stones, split logs, a tripod with a kettle (the flames and smoke are live).
function firePit(g, r) {
  const { x, y } = FIRE;
  for (let k = -3; k <= 3; k++) drawStone(g, x + k * 7.5 - 4, y - 6 + Math.abs(k) * 0.6, 9, 7, [96 + k * 3, 92, 86], r);
  logH(g, x - 14, x + 10, y - 7, 2.6, r);
  logH(g, x - 8, x + 16, y - 9, 2.4, r);
  ell(g, 'rgba(255,120,40,.65)', x, y - 9, 9, 3);
  for (const [a, b] of [[-16, 4], [16, 4], [0, -2]]) seg(g, '#2a1c12', 2, [[x + a, y + b - 4], [x, y - 46]]);
  seg(g, IRON, 0.8, [[x, y - 46], [x, y - 30]]);
  ell(g, '#1c1a1a', x, y - 25, 6, 5);
  ell(g, 'rgba(255,230,200,.25)', x + 2, y - 27, 2, 1.5);
  // A stack of split wood and a stump with an axe in it beside it.
  for (let k = 0; k < 5; k++) logH(g, x + 26 + (k % 3) * 2, x + 50 + (k % 3) * 2, y - 3 - Math.floor(k / 2) * 5, 2.6, r);
  logV(g, x - 46, y - 16, y + 1, 14);
  g.fillStyle = '#a88460';
  g.fillRect(x - 46, y - 17, 14, 2.5);
  beam(g, x - 40, y - 17, x - 30, y - 32, 2, '#7a5a3a');
  shape(g, [[x - 42, y - 18], [x - 36, y - 22], [x - 34, y - 15]], '#6a6a70', LINE, 0.6);
}
// The hide stretched in a pole frame and the boulders at the back of the right crag's top.
function dressTop(g, r) {
  const [hx, hy] = pr(826, P5.y, ZB - 2);
  for (const px of [hx - 24, hx + 24]) logV(g, px - 2, hy - 74, hy + 1, 5, 2);
  plank(g, hx - 28, hy - 72, 56, 4, OAK);
  plank(g, hx - 28, hy - 14, 56, 3.5, OAK);
  pelt(g, hx, hy - 66, 1.05, '#9a7046', r);
  g.strokeStyle = 'rgba(30,20,10,.8)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let k = 0; k < 7; k++) {
    g.moveTo(hx - 24, hy - 66 + k * 8);
    g.lineTo(hx - 12, hy - 64 + k * 8);
    g.moveTo(hx + 24, hy - 66 + k * 8);
    g.lineTo(hx + 12, hy - 64 + k * 8);
  }
  g.stroke();
  // Boulders and a stake for the guy line.
  const [bx, by] = pr(872, P5.y, ZB);
  drawStone(g, bx, by - 16, 26, 18, [104, 100, 96], r);
  drawStone(g, bx + 20, by - 10, 16, 11, [96, 92, 90], r);
  logV(g, bx + 12, by - 22, by + 1, 4, 3);
}
// Barrels and a crate at the back of the bottom floor by the left deck's back posts, a sledge leaning on the right deck's, a coil of
// rope by the stone's stem (between the decks' back and front posts).
function dressFloor(g, r) {
  const at = (x, z) => pr(x, P0.y, z);
  const [b1x, b1y] = at(P6.x + 30, 11);
  barrel(g, b1x, b1y - 22, 15, 22);
  const [b2x, b2y] = at(P6.x + 47, 9);
  barrel(g, b2x, b2y - 19, 13, 19);
  const [cx, cy] = at(P6.x + 70, 11);
  plank(g, cx, cy - 16, 22, 16, '#7a5a3a');
  plank(g, cx - 2, cy - 18, 26, 3, '#8a6a46');
  strap(g, cx, cx + 22, cy - 10);
  const [sx, sy] = at(P7.x + 80, 11);
  beam(g, sx, sy - 1, sx + 18, sy - 64, 3, '#7a5a3a');
  beam(g, sx - 10, sy - 1, sx + 8, sy - 64, 3, '#7a5a3a');
  for (let k = 0; k < 5; k++) plank(g, sx - 8 + k * 3.4, sy - 14 - k * 11, 14, 3, '#8a6a46');
  const [ox, oy] = at(408, 9);
  for (let k = 0; k < 4; k++) {
    g.strokeStyle = k % 2 ? '#a88c5e' : '#7c6440';
    g.lineWidth = 1.8;
    g.beginPath();
    g.ellipse(ox, oy - 3 - k * 0.8, 15, 4.5, 0, 0, TAU);
    g.stroke();
  }
}
// Traps hung on the decks' front posts.
// Nov 23 (Adrian, "one place"): on the left, across the river, Larchfall's last island, painted by Larchfall itself (its baked chunks, its
// light) at the shared offset (larchmap.js `RISE_DX`, `RISE_DY`), so the range's islands run on into the Rise. l..r the bake's x on the
// Rise; the island's live end turns toward the bake's middle. Cut off short of the left crag.
function larchEnd(g, l, r, q) {
  if (l > 10) return;
  g.save();
  g.beginPath();
  g.rect(l - 10, -2000, 20 - l, 4000);
  g.clip();
  g.translate(-RISE_DX, RISE_DY);
  // Its live end turned as from a step past it (Nov 23, later: from the arena's middle it showed as a wide flat slab).
  const vx = LF_END - RISE_DX + 140;
  drawLarchWorld(g, l + RISE_DX, 2 * vx - l + RISE_DX, q, true);
  void r;
  g.restore();
}
// The path you came down: worn steps cut in the high wall with a rope rail on stakes, down onto the left crag's top (unused since the
// left side became an island, Nov 21).
function path_(g, r) {
  const steps = [[-60, 120], [-38, 150], [-18, 182], [2, 214], [20, 242], [38, 266]];
  for (const [sx, sy] of steps) {
    shape(g, [[sx - 16, sy], [sx + 16, sy], [sx + 14, sy + 5], [sx - 14, sy + 6]], 'rgba(140,128,112,.9)');
    seg(g, 'rgba(255,230,196,.35)', 1, [[sx - 15, sy], [sx + 15, sy]]);
    seg(g, 'rgba(6,5,12,.45)', 1, [[sx - 14, sy + 6], [sx + 14, sy + 5]]);
  }
  const stakes = steps.map(([sx, sy]) => [sx + 13, sy - 24]);
  for (const [sx, sy] of stakes) logV(g, sx - 1.5, sy, sy + 24, 3, 2);
  for (let i = 0; i + 1 < stakes.length; i++) seg(g, '#8a7050', 1, [stakes[i], [(stakes[i][0] + stakes[i + 1][0]) / 2, (stakes[i][1] + stakes[i + 1][1]) / 2 + 4], stakes[i + 1]]);
  fern(g, -70, 128, 0.9, 1);
  fern(g, 30, 250, 0.8, -1);
}

// ---------- The world, baked ----------
// Draws fn on the plane at depth z: world units there shrink toward the camera's point, so a front face's details go on with it.
function onPlane(g, z, fn) {
  const s = sOf(z);
  g.save();
  g.translate(VX * (1 - s), VY * (1 - s));
  g.scale(s, s);
  fn();
  g.restore();
}
// A layer's soft shadow on the rock behind it: a wide dark stroke round its outline, cut to the rock already drawn; the layer covers the
// inner half, leaving a dark halo where it stands off the one behind.
function layerShade(g, b, behind) {
  g.save();
  g.beginPath();
  for (const o of behind) {
    const c = prism(o.pts, o.z0, o.z1).cap;
    c.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  }
  g.clip();
  const cap = prism(b.pts, b.z0, b.z1).cap;
  g.translate(-3, 2);
  for (let lw = 24, a = 0.085; lw > 1; lw -= 2.5) {
    g.lineJoin = 'round';
    path(g, cap);
    g.strokeStyle = `rgba(4,4,12,${a})`;
    g.lineWidth = lw;
    g.stroke();
  }
  g.restore();
}
// Nov 23 (Adrian, "one place": the range's island look on the Rise): where the crags stand in the river, larchfall.js `wetFace`'s look
// over their fronts: wet and dark at the waterline, a pale tide mark, the green scum line, lichen rosettes, moss and drip stains up the
// faces; boulders and reeds round the feet in the water (foamed live, `WET_FEET`), a rowan leaning out of each crag's outer side. Mine,
// unseen.
const WET_FEET = [32, 104, 856];
function wetFeet(g) {
  const Y = WATER;
  const r = seeded(5531);
  g.save();
  g.beginPath();
  for (const b of ROCKS) {
    prism(b.pts, b.z0, b.z1).cap.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  }
  g.clip();
  g.fillStyle = vgrad(g, Y - 40, Y + 4, [[0, 'rgba(8,14,18,0)'], [0.5, 'rgba(8,16,20,.34)'], [1, 'rgba(6,12,16,.7)']]);
  g.fillRect(-60, Y - 40, 1080, 44);
  for (let x = -60; x < 1020; x += 7) ell(g, 'rgba(226,220,196,.1)', x + hash(x, 2) * 5, Y - 30 + Math.sin(x / 29) * 2.6 + Math.sin(x / 11) * 1.3 + hash(x, 9) * 2, 3 + hash(x, 5) * 4, 0.7 + hash(x, 7));
  for (let x = -40; x < 1000; x += 5) {
    const h = r();
    ell(g, h < 0.5 ? 'rgba(62,92,50,.45)' : 'rgba(96,120,58,.32)', x, Y - 11 - h * 6 + Math.sin(x / 23) * 4 + Math.sin(x / 57) * 3, 2 + h * 5, 1 + h * 2);
  }
  for (let x = 0; x < 960; x += 9) {
    const h = r();
    const y = Y - 46 - r() * 120;
    const k = r();
    if (h > 0.5) continue;
    if (h < 0.1) {
      const c = k < 0.5 ? '196,120,52' : '200,190,84';
      ell(g, `rgba(${c},.5)`, x, y, 3 + k * 5, 2 + k * 3);
      ell(g, `rgba(${c},.28)`, x + 1.5, y - 0.8, 5 + k * 6, 3 + k * 3);
    } else if (h < 0.3) ell(g, 'rgba(64,94,46,.45)', x, y, 5 + k * 10, 2 + k * 3);
    else {
      g.fillStyle = vgrad(g, y, y + 40, [[0, 'rgba(10,10,16,.24)'], [1, 'rgba(10,10,16,0)']]);
      g.beginPath();
      g.moveTo(x - 3 - k * 2, y);
      g.quadraticCurveTo(x, y - 2, x + 3 + k * 2, y + 1);
      g.quadraticCurveTo(x - 1 + h * 5, y + 18, x + (k - 0.5) * 7, y + 26 + k * 18);
      g.quadraticCurveTo(x - 3 + h * 4, y + 14, x - 3 - k * 2, y);
      g.fill();
    }
  }
  g.restore();
  for (const [bx, bw, bh] of [[18, 14, 9], [44, 20, 11], [96, 15, 8], [160, 18, 10], [796, 16, 9], [866, 14, 8], [916, 22, 12], [946, 13, 8]]) {
    drawStone(g, bx - bw / 2, Y - bh + 3, bw, bh, [84 + bw, 88 + bw, 84 + bw * 0.6], r);
    ell(g, 'rgba(70,100,52,.55)', bx - bw * 0.1, Y - bh + 4, bw * 0.3, 1.6);
  }
  // Reeds in the shallows round the outer feet, a bulrush head here and there.
  for (const [rx, n] of [[8, 7], [62, 5], [898, 6], [952, 8]]) {
    for (let k = 0; k < n; k++) {
      const x = rx + (r() - 0.5) * 18;
      const h = 12 + r() * 14;
      const lean = (r() - 0.5) * 6;
      seg(g, '#2f4a26', 1.1, [[x, Y + 3], [x + lean * 0.4, Y - h * 0.5], [x + lean, Y - h]]);
      seg(g, 'rgba(190,210,120,.4)', 0.5, [[x + 0.4, Y + 1], [x + lean * 0.4 + 0.4, Y - h * 0.5]]);
      if (k % 3 === 0) ell(g, '#5a3a22', x + lean, Y - h - 2, 1, 3, lean * 0.05);
    }
  }
  rowan(g, 36, 400, -1, 7713);
  rowan(g, 926, 386, 1, 7741);
}
/// Ken's boulders (Dec 6, Adrian: "rocks, a ton of them, round ones, the one he throws at us"; fx.js `boulderSprite`). Dec 8 (Adrian:
// "the rocks are bad", revamp them, textures, variations): each its own stone. Its seed picks a shape (round, a low dome with beds, an angular block of facets, a tall egg, a split one), one of four greys, how deep it sits (a turf collar over its foot,
// never perched), and what grows on it (a moss cap, lichen). Lit from the top left, a core shade low right, a bounce rim under it; cracks
// of its own. Painted flat for the scenery (a soft line, no ink). (x, y) its foot on the ground, R its size. Every choice mine, unseen.
const ROCK_TONES = [
  ['#2f3139', '#4c4f58', '#6c6f78'],
  ['#36322f', '#55504a', '#767068'],
  ['#2a2d36', '#41454f', '#5e636e'],
  ['#383c40', '#565b5a', '#787d78'],
];
// `ground`: false for one resting on others (no shadow, no turf, not sunk).
function roundRock(g, x, y, R, sd, ground = true) {
  const h = (k) => hash(sd, k);
  const kind = h(11) < 0.38 ? 'round' : h(11) < 0.5 ? 'slab' : h(11) < 0.72 ? 'block' : h(11) < 0.86 ? 'egg' : 'split';
  const [dark, mid, lit] = ROCK_TONES[Math.floor(h(12) * 4)];
  const rx = R * (kind === 'slab' ? 1.15 : kind === 'egg' ? 0.82 : 1) * (0.92 + h(13) * 0.16);
  const ry = R * (kind === 'slab' ? 0.68 : kind === 'egg' ? 1.12 : 0.9) * (0.92 + h(14) * 0.16);
  // Sunk a fifth to a third of its height into the turf.
  const cy = y - ry * (ground ? 0.62 + h(15) * 0.18 : 0.9);
  const tilt = (h(16) - 0.5) * (kind === 'slab' ? 0.16 : 0.3);
  // The outline: corners for a block, a flat top for a slab, lumps for the rest.
  const N = kind === 'block' ? 6 + Math.floor(h(17) * 3) : 14;
  const P = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU + (kind === 'block' ? (h(30 + i) - 0.5) * 0.5 : 0) + tilt;
    let d = kind === 'block' ? 0.84 + h(40 + i) * 0.22 : 1 + Math.sin(i * 2.7 + sd) * 0.06 + Math.sin(i * 5.3 + sd * 0.3) * 0.045;
    let py = Math.sin(a) * ry * d;
    if (kind === 'slab' && py < -ry * 0.75) py = -ry * 0.75 + (py + ry * 0.75) * 0.45;
    P.push([x + Math.cos(a) * rx * d, cy + py]);
  }
  const outline = () => {
    g.beginPath();
    P.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
  };
  if (ground) ell(g, 'rgba(10,8,14,.34)', x + rx * 0.25, y + 0.4, rx * 1.15, Math.max(1, ry * 0.22));
  // What's under the turf isn't drawn (its foot showed below the collar).
  g.save();
  if (ground) {
    g.beginPath();
    g.rect(x - rx * 2, cy - ry * 3, rx * 4, y + 0.6 - (cy - ry * 3));
    g.clip();
  }
  outline();
  g.fillStyle = dark;
  g.fill();
  g.save();
  g.clip();
  if (kind === 'block') {
    // Each facet toward the light lit, the rest in shade (the outline's corners to a point up and left of the middle).
    const ox = x - rx * 0.18;
    const oy = cy - ry * 0.2;
    P.forEach(([ax, ay], i) => {
      const [bx, by] = P[(i + 1) % N];
      const k = clamp01(((ax + bx) / 2 - x) / rx * -0.5 + ((ay + by) / 2 - cy) / ry * -0.6 + 0.4);
      g.fillStyle = k > 0.62 ? lit : k > 0.3 ? mid : dark;
      g.beginPath();
      g.moveTo(ox, oy);
      g.lineTo(ax, ay);
      g.lineTo(bx, by);
      g.closePath();
      g.fill();
    });
    ell(g, lit, ox - rx * 0.12, oy - ry * 0.12, rx * 0.34, ry * 0.26, -0.4);
  } else {
    ell(g, mid, x - rx * 0.14, cy - ry * 0.16, rx * 0.92, ry * 0.8, tilt);
    ell(g, lit, x - rx * 0.36, cy - ry * (kind === 'slab' ? 0.5 : 0.42), rx * 0.46, ry * (kind === 'slab' ? 0.2 : 0.3), -0.5 + tilt);
    if (kind === 'slab') for (const v of [0.05, 0.34]) seg(g, 'rgba(30,26,24,.45)', Math.max(0.6, R * 0.05), [[x - rx, cy + ry * v], [x - rx * 0.2, cy + ry * (v + 0.06)], [x + rx, cy + ry * (v - 0.04)]]);
  }
  // The core shade low right, the turf's bounce under it, a glint.
  ell(g, 'rgba(14,12,20,.32)', x + rx * 0.42, cy + ry * 0.42, rx * 0.7, ry * 0.5, -0.3);
  ell(g, 'rgba(120,150,80,.16)', x, cy + ry * 0.95, rx * 0.8, ry * 0.18);
  ell(g, 'rgba(255,248,232,.14)', x - rx * 0.44, cy - ry * 0.5, rx * 0.16, ry * 0.08, -0.6);
  // What grows on it: a moss cap on some, lichen on others.
  if (h(18) < 0.42) {
    const mw = rx * (0.5 + h(19) * 0.35);
    const mx = x - rx * 0.1 + (h(20) - 0.5) * rx * 0.3;
    ell(g, '#3f5a28', mx, cy - ry * 0.86, mw, ry * 0.3, tilt);
    ell(g, '#5b7a34', mx - mw * 0.12, cy - ry * 0.94, mw * 0.8, ry * 0.2, tilt);
    ell(g, 'rgba(150,180,90,.5)', mx - mw * 0.3, cy - ry * 1.0, mw * 0.36, ry * 0.08, tilt);
    for (let k = 0; k < 3; k++) ell(g, '#3f5a28', mx + (h(50 + k) - 0.5) * mw * 1.4, cy - ry * 0.66 + h(53 + k) * ry * 0.2, Math.max(0.6, R * 0.07), R * (0.1 + h(56 + k) * 0.14));
  } else if (h(18) < 0.8) {
    for (let k = 0; k < 3 + R / 5; k++) {
      const a = PI * (1.05 + h(60 + k) * 0.9);
      const d = 0.3 + h(70 + k) * 0.6;
      ell(g, h(80 + k) < 0.7 ? 'rgba(196,198,150,.5)' : 'rgba(200,150,80,.45)', x + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, Math.max(0.5, R * (0.03 + h(90 + k) * 0.05)), Math.max(0.4, R * 0.03));
    }
  }
  g.restore();
  // Its cracks: its own count, from an edge in, wandering.
  const w = Math.max(0.6, R * 0.065);
  const nc = kind === 'split' ? 1 : Math.floor(h(21) * 2.6);
  for (let c = 0; c < nc; c++) {
    const a = PI * (1.1 + h(22 + c) * 0.8);
    let px = x + Math.cos(a) * rx * 0.95;
    let py = cy + Math.sin(a) * ry * 0.95;
    const line = [[px, py]];
    const steps = kind === 'split' ? 5 : 2 + Math.floor(h(24 + c) * 2);
    for (let s = 0; s < steps; s++) {
      px += (x - px) * 0.35 + (h(100 + c * 9 + s) - 0.5) * R * 0.4;
      py += (cy + ry * 0.8 - py) * (kind === 'split' ? 0.38 : 0.3) + (h(110 + c * 9 + s) - 0.5) * R * 0.2;
      line.push([px, py]);
    }
    seg(g, '#2a2624', kind === 'split' ? w * 1.8 : w, line);
    seg(g, 'rgba(255,240,215,.18)', w * 0.6, line.map(([a2, b2]) => [a2 + w, b2]));
  }
  outline();
  g.strokeStyle = 'rgba(24,15,9,.5)';
  g.lineWidth = Math.max(0.6, R * 0.055);
  g.stroke();
  g.restore();
  if (!ground) return;
  // The turf over its foot: a collar of the top's green, blades up its sides, so it sits in the ground.
  const fw = rx * (0.9 + h(26) * 0.25);
  ell(g, '#46602a', x, y - 0.2, fw, Math.max(1, ry * 0.12));
  ell(g, '#587534', x - fw * 0.15, y - ry * 0.06, fw * 0.75, Math.max(0.7, ry * 0.07));
  g.lineWidth = 0.8;
  g.strokeStyle = '#5a7432';
  g.beginPath();
  for (let k = 0; k < 4 + R / 2.5; k++) {
    const bx = x + (h(k + 9) - 0.5) * fw * 2.1;
    g.moveTo(bx, y + 0.5);
    g.quadraticCurveTo(bx + 0.5, y - 2, bx + (h(k + 120) - 0.5) * 3, y - 3 - h(k + 30) * (2 + R * 0.25));
  }
  g.stroke();
}
// His rock-fall at the lip (Dec 8, Adrian: the stones stood on a stick): boulders heaped on the turf, the bottom ones on the ground, the
// top ones nested between them, held at the drop side by a chock log lying across the slope (its end toward you) against two stakes
// driven in at the lip. A rope from the stakes' heads runs back over the turf to a coil by a peg: he pulls it, the stakes come out, the
// chock rolls and the heap goes over. f: the drop's side (-1 left). Mine, unseen.
function kenRig(g, x, y, f) {
  ell(g, 'rgba(8,6,12,.3)', x, y + 0.5, 40, 3.2);
  // The rope first, back over the turf to its coil and peg, then the stakes, the chock and the heap over it.
  for (const [c, w] of [['#24180e', 2], ['#c8b48a', 0.9]]) seg(g, c, w, [[x + f * 26, y - 17], [x + f * 6, y - 3], [x - f * 30, y - 0.5], [x - f * 44, y - 1]]);
  for (let k = 0; k < 3; k++) {
    g.strokeStyle = k % 2 ? '#c8b48a' : '#8a7452';
    g.lineWidth = 0.9;
    g.beginPath();
    g.ellipse(x - f * 44, y - 1.5, 6 - k * 1.4, 2 - k * 0.4, 0, 0, TAU);
    g.stroke();
  }
  logV(g, x - f * 52 - 1.5, y - 7, y + 1, 3, 1);
  logV(g, x + f * 26 - 3, y - 20, y + 1, 6, 1);
  logV(g, x + f * 32 - 2.5, y - 16, y + 1, 5, 1);
  // The rope's turns round both stakes' heads.
  for (const sx of [x + f * 26, x + f * 32]) for (let k = 0; k < 2; k++) seg(g, '#c8b48a', 0.8, [[sx - 3, y - 15 + k * 3], [sx + 3, y - 14 + k * 3]]);
  // The heap: three on the turf, two nested on them, the last in the gap on top.
  for (const [dx, dy, R, sd] of [[34, 0, 9, 911], [14, 0, 13, 917], [-8, 0, 12, 923], [24, -12, 10, 929], [3, -14, 11, 937], [13, -26, 8, 941]]) roundRock(g, x - f * dx, y + dy, R, sd, !dy);
  // The chock across the drop side of the bottom one, its end grain toward you.
  const cx = x + f * 19;
  const cy = y - 4.5;
  ell(g, '#2e2016', cx, cy, 5.4, 5.4);
  ell(g, '#4a3222', cx, cy, 4.8, 4.8);
  ell(g, '#9a7650', cx - 0.4, cy - 0.3, 3.9, 3.9);
  g.strokeStyle = 'rgba(60,40,24,.7)';
  g.lineWidth = 0.6;
  for (const r2 of [2.6, 1.3]) {
    g.beginPath();
    g.arc(cx - 0.4, cy - 0.3, r2, 0, TAU);
    g.stroke();
  }
}
// The cliffs: trees well back on their tops, then the rock.
function paintCliffs(g) {
  withRiseVX(CLIFF_VX, () => paintCliffsAt(g));
}
function paintCliffsAt(g) {
  // Dec 6, later (Adrian: too boring and flat; lots of trees, rocks, ferns, bushes; the rocks he pulls down): a stand of trees on the
  // knoll, more at the back, bushes and rocks along the top, his rock-fall by the lip; ferns in the face's cracks, bushes on its ledges,
  // ivy down from the lip, a rowan out of the rock. Places and sizes mine. Dec 6, later still: every height read off the ground (`profAt`),
  // which now rises and rolls down; a ton of his round boulders, bare patches so it isn't all turf, the noses dressed.
  const r = seeded(4471);
  // Past 1700 everything is set out by a seeded walk, so no two gaps or sizes alike, kept on the turf.
  const fr = seeded(4489);
  const walk = (a, b, lo, hi, f) => {
    const out = [];
    for (let x = a + fr() * lo; x < b; x += lo + fr() * (hi - lo)) out.push(f(Math.round(x)));
    return out;
  };
  const END = CLIFF_R.x1 - 18;
  // On the curl, near each bench's front: the bake is from the fight's camera far to the left, so anything set back slid left over the
  // nose above it.
  const zAt = (x, z) => (x > 1840 ? Math.min(z, 4 + z * 0.18) : z);
  const farTrees = walk(1720, END, 30, 72, (x) => [fr() < 0.6 ? 'pine' : fr() < 0.6 ? 'larch' : 'birch', x, 0, 0.8 + fr() * 0.7, Math.round(20 + fr() * 52)]).filter(([, x]) => onTurfX(x, 14)).sort((a, b) => b[4] - a[4]);
  // On the curl the trees stand in front of the rock, on their ledge's front (behind it, the nose above hid their feet: a trunk on nothing).
  const curlTrees = farTrees.filter(([, x]) => x > 1840);
  const backTrees = farTrees.filter(([, x]) => x <= 1840);
  const tree = ([k, x, , sc, z]) => {
    const rr = seeded(Math.round(x * 13 + z + 7));
    const [tx, ty] = pr(x, profAt(x) + 2, z);
    if (k === 'pine') spruce(g, tx, ty, sc, rr, 0);
    else if (k === 'larch') larchTree(g, tx, ty, sc, rr);
    else birch(g, tx, ty, sc, rr);
  };
  const farBush = walk(1700, END, 70, 130, (x) => [x, 0, 0.8 + fr() * 0.4]).filter(([x]) => onTurfX(x, 8));
  const farFern = walk(1700, END, 60, 120, (x) => [x, 0, fr() < 0.5 ? 1 : -1]).filter(([x]) => onTurfX(x, 6));
  const farStone = walk(1720, END, 150, 260, (x) => [x, 0, 2 + Math.floor(fr() * 2)]).filter(([x]) => onTurfX(x, 10));
  const farCrack = walk(1700, CLIFF_R.x1 - 50, 80, 140, (x) => [x, profAt(x) + 14, 420 + Math.round(fr() * 220), 12 + x, 0]);
  for (const [k, x, , sc, z] of [['pine', 1236, 0, 1.05, 70], ['pine', 1188, 0, 1.3, 64], ['larch', 1150, 0, 1.0, 66], ['pine', 1112, 0, 0.95, 58], ['birch', 1210, 0, 0.85, 40], ['larch', 1090, 0, 0.8, 44], ['pine', 1046, 0, 0.75, 60], ['pine', 1244, 0, 0.7, 20], ['pine', 1300, 0, 0.9, 50],
    ['pine', 1372, 0, 1.25, 66], ['larch', 1420, 0, 1.05, 58], ['pine', 1470, 0, 1.4, 70], ['birch', 1512, 0, 0.9, 44], ['pine', 1556, 0, 1.15, 62], ['larch', 1604, 0, 0.95, 52], ['pine', 1652, 0, 1.3, 68], ['pine', 1688, 0, 0.8, 30], ['pine', 1440, 0, 0.75, 24], ['pine', 992, 0, 0.9, 72], ['birch', 1022, 0, 0.75, 76], ['pine', 1064, 0, 0.7, 70], ...backTrees]) tree([k, x, 0, sc, z]);
  for (const b of CLIFFS) rockBlock(g, b);
  if (!LIVE_END) drawCliffEnd(g, 480, false);
  const slope = (x) => Math.atan((profAt(x + 6) - profAt(x - 6)) / 12);
  // Bare patches on the top, worn earth and grit with a few pebbles, so it isn't one carpet of turf.
  for (let x = 1096 + fr() * 50; x < END; x += 60 + fr() * 120) {
    if (!onTurfX(x, 24)) continue;
    const z = zAt(x, 12 + fr() * 52);
    const [sx, sy] = pr(x, profAt(x), z);
    const w = (20 + fr() * 44) * sOf(z);
    const a = slope(x);
    ell(g, 'rgba(98,86,68,.55)', sx, sy, w, w * 0.15, a);
    ell(g, 'rgba(150,136,112,.32)', sx - w * 0.18, sy - w * 0.03, w * 0.6, w * 0.07, a);
    for (let k = 0; k < 8; k++) {
      const u = (fr() - 0.5) * 1.7;
      ell(g, k % 2 ? 'rgba(176,164,142,.85)' : 'rgba(66,58,50,.7)', sx + u * w, sy + u * w * Math.tan(a) + (fr() - 0.5) * w * 0.2, 0.8 + fr() * 1.4, 0.5 + fr() * 0.8);
    }
  }
  // On the top, at its front: bushes, ferns, loose rocks; the rock-fall by the lip, ready to go over toward the Rise.
  onPlane(g, 4, () => {
    for (const [x, , s2] of [[1126, 0, 1.1], [1196, 0, 0.9], [1242, 0, 0.8], [1062, 0, 0.8], [1296, 0, 0.9], [1396, 0, 1.1], [1490, 0, 0.9], [1580, 0, 1.2], [1672, 0, 0.8], ...farBush]) canopy(g, x, profAt(x) - 11 * s2, 18 * s2, 8 * s2, 5, 0.6 * s2, seeded(x), ['#22391c', '#3d6628', '#6f9a44']);
    for (const [x, , d] of [[1098, 0, 1], [1170, 0, -1], [1226, 0, 1], [1004, 0, -1], [1360, 0, 1], [1450, 0, -1], [1538, 0, 1], [1626, 0, -1], ...farFern]) fern(g, x, profAt(x), 0.8, d);
    for (const [x, , n] of [[1146, 0, 3], [1218, 0, 2], [1070, 0, 2], [1318, 0, 2], [1430, 0, 3], [1600, 0, 2], ...farStone]) {
      const y = profAt(x);
      // Dec 8: little ones of his boulders' stone (drawStone's flat stones read as grey bricks beside them).
      for (let q = 0; q < n; q++) roundRock(g, x - 10 + q * 8 + r() * 3, y + 1, 3 + r() * 3.5, Math.round(x * 3 + q * 17));
    }
    kenRig(g, 1034, CLIFF_R.y, -1);
  });
  // His boulders: clusters and strays along every stretch of turf (the lip's first stretch is the rig's), big ones where each rise starts
  // and ends and on the benches, a few right on the lip over the turf's edge so it never runs on as one line. Far ones first.
  const rocks = [];
  for (let x = 1080 + fr() * 20; x < END; x += 30 + fr() * 80) {
    if (!onTurfX(x, 8)) continue;
    const n = fr() < 0.35 ? 2 + Math.floor(fr() * 3) : 1;
    for (let k = 0; k < n; k++) rocks.push([x + (fr() - 0.5) * 34, 8 + fr() * 62, 3.5 + fr() * fr() * 15]);
  }
  for (const [x, z, R] of [[976, 44, 12], [990, 64, 9], [1004, 70, 7], [1058, 52, 14], [1066, 66, 10], [2312, 10, 14], [2326, 30, 11], [2118, 8, 9], [1086, 24, 15], [1104, 50, 10], [1150, 30, 9], [1346, 36, 17], [1334, 58, 11], [1424, 22, 10], [1810, 30, 18], [1798, 56, 12], [1884, 20, 11], [1974, 40, 14], [2088, 24, 16], [2190, 34, 12], [2244, 20, 10], [2362, 44, 18], [2462, 26, 13], [2496, 52, 9]]) rocks.push([x, z, R]);
  for (let x = 1150 + fr() * 40; x < END; x += 60 + fr() * 110) if (onTurfX(x, 16)) rocks.push([x, 1 + fr() * 3, 7 + fr() * 9]);
  rocks.sort((a, b) => b[1] - a[1]);
  // Bushes and ferns at the back of the lip, round the rig.
  for (const [x, z, s2] of [[982, 56, 1], [1040, 68, 1.2], [1012, 40, 0.8], [1070, 46, 0.9]]) {
    const [sx, sy] = pr(x, profAt(x), z);
    const s = s2 * sOf(z);
    canopy(g, sx, sy - 10 * s, 17 * s, 8 * s, 5, 0.6 * s, seeded(x + z), ['#22391c', '#3d6628', '#6f9a44']);
  }
  for (const [x, z, d] of [[996, 30, 1], [1050, 24, -1], [972, 20, 1]]) {
    const [sx, sy] = pr(x, profAt(x), z);
    fern(g, sx, sy, 0.75 * sOf(z), d);
  }
  for (const [x, z0, R] of rocks) {
    const z = zAt(x, z0);
    const [sx, sy] = pr(x, profAt(x) + 1, z);
    roundRock(g, sx, sy, R * sOf(z), Math.round(x * 7 + z0));
  }
  for (const t of curlTrees) tree([t[0], t[1], 0, t[3] * 0.85, 3]);
  // Down the face: ivy from the lip, ferns in the cracks, a bush on each ledge, a rowan out of the rock, moss.
  const T = CLIFF_R.y;
  ivy(g, 966, T + 2, 96, seeded(966));
  ivy(g, 992, 216, 70, seeded(992));
  for (const [x, y, d] of [[970, 168, -1], [988, 272, -1], [1004, 392, -1], [1024, 452, -1]]) fern(g, x, y, 0.75, d);
  for (const [x, y] of [[996, 216], [1012, 332]]) canopy(g, x - 4, y - 7, 12, 5, 4, 0.45, seeded(x + 1), ['#22391c', '#3d6628', '#6f9a44']);
  rowan(g, 1004, 334, -1, 7741);
  for (let k = 0; k < 9; k++) ell(g, 'rgba(62,92,48,.45)', 984 + (k % 3) * 9 + r() * 6, 180 + k * 36, 4 + r() * 4, 2 + r() * 1.5);
  // Each nose where the turf rolls over: a bush half over the edge, ivy down the rock, a fern at its foot; a pine and a rowan out of the
  // lower noses' cracks. Later: the rowan went (out of a nose against the sky it stood on nothing).
  for (const L of CLIFFS[0].turf.slice(0, -1)) {
    const [ex, ey] = L.at(-1);
    canopy(g, ex + 2, ey - 4, 13, 6, 4, 0.5, seeded(ex + 3), ['#22391c', '#3d6628', '#6f9a44']);
    ivy(g, ex - 4, ey + 3, 34 + hash(ex, 5) * 40, seeded(ex));
    ivy(g, ex + 8, profAt(ex + 8) + 3, 20 + hash(ex, 6) * 26, seeded(ex + 1));
  }
  for (const L of CLIFFS[0].turf.slice(1)) fern(g, L[0][0] + 10, L[0][1], 0.75, 1);
  {
    const L = CLIFFS[0].turf.at(-1);
    const [ex, ey] = L.at(-1);
    canopy(g, ex + 2, ey - 4, 13, 6, 4, 0.5, seeded(ex + 3), ['#22391c', '#3d6628', '#6f9a44']);
    ivy(g, ex - 2, ey + 3, 60, seeded(ex));
  }
  spruce(g, 2123, 208, 0.42, seeded(2149), 0);
  // The fissures down its front, so the beds never read as a built wall; kept inside its outline.
  g.save();
  path(g, CLIFFS[0].pts);
  g.clip();
  for (const [x, y0, y1, sd, z] of [[1080, 140, 600, 4, 0], [1140, 120, 640, 5, 0], [1196, 120, 420, 6, 0], [1270, 110, 560, 7, 0], [1360, 90, 620, 8, 0], [1462, 80, 480, 9, 0], [1548, 80, 640, 10, 0], [1630, 90, 420, 11, 0], ...farCrack]) {
    const rr = seeded(sd * 977);
    const pts = [];
    let xx = x;
    for (let y = y0; y <= y1; y += 16) {
      xx += (rr() - 0.5) * 12;
      pts.push(pr(xx, y, z));
    }
    seg(g, 'rgba(6,5,12,.5)', 2.4, pts);
    seg(g, 'rgba(255,214,170,.16)', 0.9, pts.map(([a, b]) => [a + 1.8, b]));
    for (let k = 0; k < 5; k++) {
      const [mx, my] = pts[Math.floor(rr() * pts.length)];
      ell(g, 'rgba(62,92,48,.5)', mx + (rr() - 0.5) * 4, my, 3 + rr() * 4, 1.6 + rr() * 2);
    }
  }
  g.restore();
}
let CLIFF_PICS = null;
let CLIFF_ROAD = null;
// The cliff's left end (Dec 8, Adrian, Area 7: the shoulder's end turns as you walk, this one "doesn't have that feature", then "so
// fast", "too thick", then from the Rise a flat ribbon of ladder lines that shrank as he walked): it takes END_K of the perspective's
// turn, the same everywhere, as Area 7's shoulder below it (rootwater.js `SH_K`). The whole cliff is baked from the camera that turn
// gives the fight's (CLIFF_VX), so its top's corner meets the end, and the fight and the road show the same end at 480. Its faces are
// never drawn by rockBlock (`isEnd`); in the fight and Larchfall's far view the end is baked with the rest, on Area 7's road it's live
// (`LIVE_END`, `drawCliffEnd`).
const END_K = 0.4;
const endVX = (vx) => CLIFF_R.x0 + (vx - CLIFF_R.x0) * END_K;
const CLIFF_VX = endVX(480);
let LIVE_END = false;
const SKIP_END = true;
const isEnd = (f) => f.nx < -0.3 && Math.max(f.a[0], f.b[0]) < 1045;
const bakeCliffs = (live) =>
  CLIFF_BOX.map(([x, y, w, h]) => {
    const q = PHONE ? 1 : 1.5;
    const c = canvas(Math.round(w * q), Math.round(h * q));
    const fg = c.getContext('2d');
    fg.setTransform(q, 0, 0, q, -x * q, -y * q);
    LIVE_END = live;
    try {
      withRiseVX(480, () => {
        paintCliffs(fg);
        lightWorld(c, q, x, y);
      });
    } finally {
      LIVE_END = false;
    }
    return c;
  });
// Baked once, lit, for the pictures whose Rise bake leaves them out.
function drawCliffs(g, road = false) {
  const pics = road ? (CLIFF_ROAD ??= bakeCliffs(true)) : (CLIFF_PICS ??= bakeCliffs(false));
  CLIFF_BOX.forEach(([x, y, w, h], i) => g.drawImage(pics[i], x, y, w, h));
}
// The end as one band (its outline leans out over the valley, so face by face most of it was turned away and what showed was a column
// of black diamonds): every point of the end pushed back to z1, never past the front (with the camera right of it there's no end to
// see), sideways only below the corner (the true lift, up toward VY, ran the band along the leaning outline and pinched it shut), the
// lift held at the top so the corner meets the top's back. Laid in the cliff's own rock: beds of uneven height, each cut into blocks
// by staggered joints, each block its own shade, a lit lip on each bed and a dark joint under it, darker going back and down; then the
// turf and its earth carried round the corner. The light map's shade over it when live (the bake lights its own).
const END_PTS = (() => {
  const P = CLIFFS[0].pts;
  return [...P.slice(P.findIndex(([x, y]) => x === 1040 && y === BOT)), P[0]];
})();
// The end's x at height y (END_PTS run bottom to top).
const endXAt = (y) => {
  const L = END_PTS;
  for (let k = 1; k < L.length; k++) if (y >= L[k][1]) return mix(L[k - 1][0], L[k][0], (y - L[k - 1][1]) / (L[k][1] - L[k - 1][1] || 1));
  return L.at(-1)[0];
};
const END_BEDS = (() => {
  const out = [];
  let y = CLIFF_R.y + 13;
  for (let k = 0; y < BOT; k++) {
    const h = 14 + hash(k, 21) * 22;
    const joints = [0];
    for (let u = 0.16 + hash(k, 22) * 0.3; u < 0.86; u += 0.28 + hash(k + u, 23) * 0.3) joints.push(u);
    joints.push(1);
    out.push({ y, h, joints, shade: joints.map((_, n) => hash(k * 7 + n, 24)) });
    y += h;
  }
  return out;
})();
const END_TONES = ['#5c544e', '#544c48', '#4c4644', '#60574f'];
function drawCliffEnd(g, vx, live = true) {
  const b = CLIFFS[0];
  const x0 = CLIFF_R.x0;
  const T = CLIFF_R.y;
  withRiseVX(endVX(vx), () => {
    const lift = (y) => clamp01(1 - (y - T) / 30);
    // A point of the end: at height y, u of the way back.
    const P = (y, u) => {
      const x = endXAt(y);
      const [bx, by] = pr(x, y, b.z1);
      return [mix(x, Math.min(bx, x), u), y + (by - y) * lift(y) * u];
    };
    const [xb, yb] = pr(x0, T, b.z1);
    const [xk] = withRiseVX(CLIFF_VX, () => pr(x0, T, b.z1));
    if (xb < xk - 0.3) shape(g, [[x0, T], [xb, yb], [xk, yb]], '#56702f');
    const back = END_PTS.map(([, y]) => P(y, 1));
    if (!back.some(([bx], k) => bx < END_PTS[k][0] - 0.3)) return;
    const band = [...END_PTS, ...[...back].reverse()];
    g.save();
    shape(g, band, END_TONES[2]);
    g.clip();
    const yAt = (y0, y1, n) => Array.from({ length: n + 1 }, (_, i) => mix(y0, y1, i / n));
    const quadAt = (y0, y1, u0, u1) => {
      const ys = yAt(y0, y1, 3);
      return [...ys.map((y) => P(y, u0)), ...[...ys].reverse().map((y) => P(y, u1))];
    };
    for (const bed of END_BEDS) {
      const y0 = bed.y;
      const y1 = Math.min(BOT, bed.y + bed.h);
      for (let n = 0; n + 1 < bed.joints.length; n++) {
        const u0 = bed.joints[n];
        const u1 = bed.joints[n + 1];
        shape(g, quadAt(y0, y1, u0, u1), END_TONES[Math.floor(bed.shade[n] * END_TONES.length)]);
        if (n) seg(g, 'rgba(14,10,14,.5)', 1, [P(y0 + 1, u0), P(y1 - 1, u0)]);
      }
      // The bed's lit lip and the dark joint under it.
      seg(g, 'rgba(226,204,176,.2)', 1, [P(y0 + 1.2, 0), P(y0 + 1.2, 1)]);
      seg(g, 'rgba(14,10,14,.55)', 1.2, [P(y0, 0), P(y0, 1)]);
      // A crack now and then.
      if (hash(y0, 25) < 0.35) {
        const u = 0.2 + hash(y0, 26) * 0.6;
        seg(g, 'rgba(14,10,14,.35)', 0.8, [P(y0 + 2, u), P(y0 + bed.h * 0.5, u + 0.08), P(y1 - 1, u - 0.04)]);
      }
    }
    // Darker deep in and going down toward the valley's shade.
    shape(g, [...END_PTS.map(([, y]) => P(y, 0.55)), ...[...back].reverse()], 'rgba(10,8,16,.2)');
    g.fillStyle = vgrad(g, T, BOT, [[0, 'rgba(10,8,16,0)'], [1, 'rgba(10,8,16,.38)']]);
    g.fillRect(x0 - 140, T - 80, 260, BOT - T + 100);
    if (live) {
      // The light the bake's lightWorld gives it: warm up high, cool and dim lower.
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = vgrad(g, T, BOT, [[0, '#e8d8c8'], [0.5, '#b4aeb4'], [1, '#8e8e9c']]);
      g.fillRect(x0 - 140, T - 80, 260, BOT - T + 100);
      g.globalCompositeOperation = 'source-over';
    }
    seg(g, 'rgba(8,6,12,.5)', 1.2, back);
    // The turf and its earth carried round the corner, back along the end's top.
    const us = [0, 0.25, 0.5, 0.75, 1];
    const strip = (d0, d1, fill) => shape(g, [...us.map((u) => P(T + d0, u)), ...[...us].reverse().map((u) => P(T + d1, u))], fill);
    strip(0, 13, '#5a4430');
    strip(5, 8, 'rgba(18,10,4,.35)');
    strip(0, 5, '#5c7434');
    strip(0, 1.6, 'rgba(170,186,110,.55)');
    g.restore();
  });
}
// Where the bake's top runs past the end's turn, cut away (its corner from CLIFF_VX stood out over air once the camera was right of it).
function cutCorner(g, vx) {
  const x0 = CLIFF_R.x0;
  const T = CLIFF_R.y;
  const z1 = CLIFFS[0].z1;
  const [xb, yb] = withRiseVX(endVX(vx), () => pr(x0, T, z1));
  const [xk] = withRiseVX(CLIFF_VX, () => pr(x0, T, z1));
  if (xb <= xk + 0.5) return;
  g.beginPath();
  g.rect(x0 - 200, yb - 400, 2600, 1800);
  g.moveTo(x0 + 0.5, T + 0.5);
  g.lineTo(xk - 4, T + 0.5);
  g.lineTo(xk - 4, yb - 1);
  g.lineTo(xb, yb - 1);
  g.closePath();
  g.clip('evenodd');
}
function paintWorld(g, cliffs = true) {
  if (cliffs) paintCliffs(g);
  squeezed(g, () => paintRise(g));
}
function paintRise(g) {
  const r = seeded(6611);
  // Trees standing behind the right crag's top.
  for (const [k, x, s] of [['pine', 908, 1.15], ['larch', 866, 0.9]]) {
    const rr = seeded(Math.round(x * 13 + 5));
    const [tx, ty] = pr(x, P5.y + 2, DZ + 8);
    if (k === 'pine') spruce(g, tx, ty, s, rr, 0);
    else larchTree(g, tx, ty, s, rr);
  }
  // The crags: the top ledges' pillars at the back, the shelves' pillars over them.
  rockBlock(g, ROCKS[0]);
  rockBlock(g, ROCKS[1]);
  for (const b of ROCKS.slice(2, 4)) {
    layerShade(g, b, ROCKS.slice(0, 2));
    rockBlock(g, b);
  }
  onPlane(g, -DZ, () => {
    for (const [fx, fy, s, d] of [[60, 330, 0.9, 1], [150, 420, 0.8, -1], [900, 330, 0.8, -1], [800, 420, 0.9, 1]]) fern(g, fx, fy, s, d);
    // The spring's wet streak and the moss it feeds.
    for (let k = 0; k < 7; k++) glow(g, '10,16,20', 156 + Math.sin(k * 2.4) * 4, 384 + k * 17, 13 + k * 1.6, 0.4, 16);
    for (let k = 0; k < 5; k++) ell(g, 'rgba(70,104,52,.55)', 144 + k * 7, 390 + (k % 3) * 22, 6, 3);
  });
  // The bottom floor, then what stands on it from the back forward: the decks' back posts, the stone, the props, the decks' fronts.
  layerShade(g, ROCKS[4], ROCKS.slice(0, 4));
  rockBlock(g, ROCKS[4]);
  wetFeet(g);
  deckBack(g, P6);
  deckBack(g, P7);
  for (const b of STONE_ROCKS) rockBlock(g, b);
  onPlane(g, -DZ, () => {
    // Ken's Stone's split, and roots and ivy out from under it.
    seg(g, 'rgba(4,3,10,.6)', 1.8, STONE.slice(4));
    seg(g, 'rgba(4,3,10,.55)', 1.2, [[520, 282], [516, 296], [524, 308], [519, 324], [526, 338]]);
    seg(g, 'rgba(255,220,180,.25)', 0.8, [[521.5, 284], [517.5, 296], [525.5, 308]]);
    for (const [rx, len] of [[430, 40], [452, 26], [540, 34], [556, 22]]) {
      const rr = seeded(rx * 7);
      seg(g, 'rgba(58,40,24,.9)', 1, [[rx, 330], [rx + (rr() - 0.5) * 6, 330 + len * 0.5], [rx + (rr() - 0.5) * 10, 330 + len]]);
      if (rx < 500) ivy(g, rx + 4, 336, len + 10, rr);
    }
  });
  for (const [bx, bw, bh, z] of [[424, 18, 11, 8], [444, 11, 7, -14], [530, 22, 13, 10], [552, 12, 8, -12], [508, 9, 6, -17]]) {
    const [sx, sy] = pr(bx, P0.y, z);
    drawStone(g, sx, sy - bh + 1, bw, bh, [92 + bw, 88 + bw, 86 + bw * 0.6], r);
  }
  firePit(g, r);
  dressFloor(g, r);
  deckFront(g, P6, 401);
  deckFront(g, P7, 409);
  netLoft(g);
  derrick(g);
  dressTop(g, r);
  antlerPost(g);
  // The festoon between the decks: its wire and the bulbs (their glow is live).
  seg(g, '#14100c', 0.8, Array.from({ length: 19 }, (_, i) => catAt(FEST.a, FEST.b, 34, i / 18)));
  for (const [bx, by, on] of FEST.bulbs) {
    seg(g, '#14100c', 0.6, [[bx, by], [bx, by + 3]]);
    ell(g, on ? '#ffd890' : '#3a3632', bx, by + 5, 2, 2.6);
    if (on) ell(g, '#fff6d8', bx - 0.5, by + 4.4, 0.7, 1.1);
  }
  for (const [lx, ly] of LANTERNS) lantern(g, lx, ly, true);
}
// The solid shapes as drawn, for the shadows: [id, outline on screen]. A shape never shades its own id, so a face isn't dark from its own
// body.
const polysOf = (pts, z0, z1) => {
  const { sides, cap, back } = prism(pts, z0, z1);
  return [cap, back, ...sides.map((f) => f.quad)];
};
const boxPts = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const SOLIDS = [];
for (const b of CLIFFS) for (const p of polysOf(b.pts, b.z0, b.z1)) SOLIDS.push([b.id, p, true]);
for (const b of [...ROCKS, ...STONE_ROCKS]) for (const p of polysOf(b.pts, b.z0, b.z1)) SOLIDS.push([b.id, p]);
for (const [pl, id] of [[P6, 5], [P7, 6]]) {
  const parts = [
    [boxPts(pl.x - 3, pl.y, pl.x + pl.w + 3, pl.y + 15), -DZ, DZ],
    [boxPts(pl.x - 2, pl.y - 33, pl.x + pl.w + 2, pl.y), DZ - 3, DZ - 1],
  ];
  for (const px of postsOf(pl)) for (const z of [ZB, ZF]) parts.push([boxPts(px - 5, pl.y + 8, px + 5, P0.y), z - 4, z + 4]);
  for (const [pts, z0, z1] of parts) for (const p of polysOf(pts, z0, z1)) SOLIDS.push([id, p]);
}
{
  const D7 = pr(0, P7.y, ZB)[1];
  const D6 = pr(0, P6.y, ZB)[1];
  SOLIDS.push([6, boxPts(MAST.x, MAST.top, MAST.x + 10, D7)]);
  SOLIDS.push([5, boxPts(pr(P6.x + 9, 0, ZB)[0], D6 - 92, pr(P6.x + P6.w - 13, 0, ZB)[0], D6 - 40)]);
}

// ---------- The light ----------
const LQ = 4;
const GX0 = -800;
const GW = Math.ceil((1800 - GX0) / LQ);
const GH = Math.ceil((BOT - TOP) / LQ);
let OCC = null;
let SUN = null;
function occ() {
  if (OCC) return OCC;
  const c = canvas(GW, GH);
  const g = c.getContext('2d');
  g.setTransform(1 / LQ, 0, 0, 1 / LQ, -GX0 / LQ, -TOP / LQ);
  // The Rise's shapes squeezed as they're drawn (the cliffs aren't), so the light is in world numbers.
  for (const [id, pts, world] of SOLIDS) {
    if (world) shape(g, pts, `rgb(${id * 30},0,0)`);
    else squeezed(g, () => shape(g, pts, `rgb(${id * 30},0,0)`));
  }
  const d = g.getImageData(0, 0, GW, GH).data;
  OCC = new Uint8Array(GW * GH);
  for (let i = 0; i < GW * GH; i++) if (d[i * 4 + 3] > 140) OCC[i] = Math.round(d[i * 4] / 30);
  SUN = new Float32Array(GW * GH).fill(-1);
  return OCC;
}
// Sun at a cell (0 shade, 1 sun): march toward the low sun on the right; anything solid but the cell's own shape on the way shades it,
// softer the further off it is.
function sunCell(i, j) {
  const O = occ();
  const k = j * GW + i;
  if (SUN[k] >= 0) return SUN[k];
  const own = O[k];
  let s = 1;
  for (let n = 1; n < 520; n++) {
    const x = i + n;
    const y = Math.round(j - n * SUN_K);
    if (x >= GW || y < 0) break;
    const id = O[y * GW + x];
    // The cliffs stand back and high: they never shade the Rise (its light is as before), only each other's rock.
    if (id && id !== own && (id < CLIFF_ID || own >= CLIFF_ID)) {
      s = clamp01((n - 3) / 120) * 0.35;
      break;
    }
  }
  SUN[k] = s;
  return s;
}
// The sun on the world at x, y (0 shade, 1 sun), a little soft: what the bodies are lit by (client.js, rise.js).
// Nov 23, later (Adrian: the fighters looked too dark on the Rise): the shade's blue on a body here, a little under half Larchfall's.
export const RISE_SHADE = 0.17;
export function riseSun(x, y) {
  const i = Math.round((x - GX0) / LQ);
  const j = Math.round((y - TOP) / LQ);
  if (i < 1 || j < 1 || i >= GW - 1 || j >= GH - 1) return 1;
  return (sunCell(i, j) * 2 + sunCell(i - 1, j) + sunCell(i + 1, j) + sunCell(i, j - 2) + sunCell(i, j + 2)) / 6;
}
const AO = '58,62,104';
// Light over the world layer W (q pixels a unit, its top left at the world point l, t).
function lightWorld(W, q, l, t) {
  const O = occ();
  const lw = Math.ceil(W.width / q / LQ) + 1;
  const lh = Math.ceil(W.height / q / LQ) + 1;
  const M = canvas(lw, lh);
  const A = canvas(lw, lh);
  const mg = M.getContext('2d');
  const ag = A.getContext('2d');
  const md = mg.createImageData(lw, lh);
  const ad = ag.createImageData(lw, lh);
  // How deep into its rock a cell is: counted down each column from where the solid starts.
  for (let px = 0; px < lw; px++) {
    const i = Math.round((l + (px + 0.5) * LQ - GX0) / LQ);
    let depth = 0;
    let was = 0;
    // Start the count above the layer so a column already in rock at its top is deep.
    for (let j = Math.max(0, Math.round((t - TOP) / LQ) - 60); j < Math.round((t - TOP) / LQ); j++) {
      const id = i >= 0 && i < GW ? O[j * GW + i] : 0;
      depth = id && id === was ? depth + 1 : 0;
      was = id;
    }
    // How far in from the solid's right edge (the face toward the sun), along each row.
    const hd = [];
    for (let py = 0; py < lh; py++) {
      const j = Math.round((t + (py + 0.5) * LQ - TOP) / LQ);
      const own = i >= 0 && i < GW && j >= 0 && j < GH ? O[j * GW + i] : 0;
      let n = 0;
      if (own) while (n < 80 && i + n + 1 < GW && O[j * GW + i + n + 1] === own) n++;
      hd[py] = n;
    }
    for (let py = 0; py < lh; py++) {
      const j = Math.round((t + (py + 0.5) * LQ - TOP) / LQ);
      const inside = i >= 0 && i < GW && j >= 0 && j < GH;
      const id = inside ? O[j * GW + i] : 0;
      depth = id && id === was ? depth + 1 : 0;
      was = id;
      // Only what's solid is lit (the map is masked to the world), so the sky's cells needn't march.
      const s = inside && id ? sunCell(i, j) : 1;
      const y = t + (py + 0.5) * LQ;
      const dp = clamp01((Math.min(depth, hd[py] * 1.6) * LQ - 16) / 260);
      const dk = 1 - 0.42 * dp;
      const k = (py * lw + px) * 4;
      md.data[k] = (126 + 129 * s) * dk;
      md.data[k + 1] = (138 + 106 * s) * dk;
      md.data[k + 2] = (192 + 32 * s) * (1 - 0.28 * dp);
      md.data[k + 3] = 255;
      // The sun's gold on what it reaches, most on the tops and on what stands up, less down the rock faces.
      const face = depth > 4 ? 0.5 : 1;
      const wv = s * face * (1 - dp) * (0.55 + 0.45 * clamp01((440 - y) / 420));
      ad.data[k] = 104 * wv;
      ad.data[k + 1] = 60 * wv;
      ad.data[k + 2] = 16 * wv;
      ad.data[k + 3] = 255;
    }
  }
  mg.putImageData(md, 0, 0);
  ag.putImageData(ad, 0, 0);
  // Soften: down to half and back (the shadows' edges, the depth's steps).
  const soft = (c) => {
    const h = canvas(Math.ceil(c.width / 2), Math.ceil(c.height / 2));
    const hg = h.getContext('2d');
    hg.drawImage(c, 0, 0, h.width, h.height);
    const cg = c.getContext('2d');
    cg.clearRect(0, 0, c.width, c.height);
    cg.drawImage(h, 0, 0, c.width, c.height);
  };
  soft(M);
  soft(A);
  for (const q2 of [mg, ag]) q2.setTransform(1 / LQ, 0, 0, 1 / LQ, -l / LQ, -t / LQ);
  // Ambient occlusion: down each pillar's front under its lip, under the boulder and the decks, at the feet of posts and crags.
  mg.globalCompositeOperation = 'multiply';
  // In the Rise's own numbers, squeezed like its art.
  for (const q2 of [mg, ag]) {
    q2.save();
    q2.translate(480, 0);
    q2.scale(SQ, 1);
    q2.translate(-480, 0);
  }
  // Under each pillar's turf lip, down its front.
  for (const pl of [P1, P2, P3, P5]) glow(mg, AO, ...pr(pl.x + pl.w / 2, pl.y + 34, -DZ), pl.w * 0.55, 0.35, 14);
  // Under the stone and the decks, on the bottom floor's top; the stem's foot.
  glow(mg, AO, ...pr(480, 350, -DZ), 90, 0.9, 26);
  glow(mg, AO, ...pr(486, P0.y, 0), 80, 0.75, 16);
  for (const pl of [P6, P7]) {
    glow(mg, AO, ...pr(pl.x + pl.w / 2, pl.y + 24, -DZ), pl.w * 0.62, 0.6, 16);
    glow(mg, AO, ...pr(pl.x + pl.w / 2, P0.y, 4), pl.w * 0.62, 0.6, 18);
  }
  glow(mg, AO, ...pr(186, 420, 0), 30, 0.6, 12);
  glow(mg, AO, ...pr(774, 420, 0), 30, 0.6, 12);
  glow(mg, AO, FIRE.x, FIRE.y, 40, 0.5, 6);
  // Warmth: the fire's pool, the lanterns, the festoon, the sun's bounce off the water up the crags' feet.
  ag.globalCompositeOperation = 'lighter';
  glow(ag, '255,120,40', FIRE.x, FIRE.y - 16, 120, 0.7, 60);
  glow(ag, '255,140,50', FIRE.x, FIRE.y - 4, 70, 0.5, 14);
  for (const [lx, ly] of LANTERNS) {
    glow(ag, '255,160,70', lx, ly, 64, 0.5, 52);
    glow(ag, '255,150,60', lx, ly + 50, 50, 0.25, 30);
  }
  for (const [bx, by, on] of FEST.bulbs) if (on) glow(ag, '255,170,80', bx, by + 5, 24, 0.35, 20);
  for (const q2 of [mg, ag]) q2.restore();
  ag.globalCompositeOperation = 'lighter';
  glow(ag, '255,190,120', 480, WATER - 20, 520, 0.25, 40);
  // Laid over the world layer, each masked to its own pixels so the sky behind stays clean.
  const tmp = canvas(W.width, W.height);
  const tg = tmp.getContext('2d');
  const wg = W.getContext('2d');
  wg.setTransform(1, 0, 0, 1, 0, 0);
  for (const [L, op] of [[M, 'multiply'], [A, 'lighter']]) {
    tg.globalCompositeOperation = 'copy';
    tg.drawImage(L, 0, 0, lw * LQ * q, lh * LQ * q);
    tg.globalCompositeOperation = 'destination-in';
    tg.drawImage(W, 0, 0);
    wg.globalCompositeOperation = op;
    wg.drawImage(tmp, 0, 0);
  }
  wg.globalCompositeOperation = 'source-over';
}

// Where the sun sits (sunrise.js), for the water's glints and the rays over everyone.
const sunX = RISING.x;
const sunY = RISING.y;
export const riseSunPos = () => ({ x: sunX, y: sunY });
// The world layer of the last bake (the arena's, and the intro's with Larchfall's island): drawRiseLive lays it again over the moving sky.
let WORLD = null;
let WORLD_W = null;
// art.js bakeArena: g is the arena canvas, already scaled and moved to the world; left, top, wide, tall the area it covers. west: the
// intro's picture of what's left of the arena (`bakeRiseWest`), its world and reflection its own.
export function bakeKenRise(g, view, left, top, wide, tall, west = false) {
  const q = g.getTransform().a;
  paintSunrise(g, left, top, wide, tall);
  // The world on its own layer at the bake's resolution, lit, then laid over the sky.
  const W = canvas(wide * q, tall * q);
  const wg = W.getContext('2d');
  wg.setTransform(q, 0, 0, q, -left * q, -top * q);
  paintWorld(wg);
  lightWorld(W, q, left, top);
  // Larchfall's last island, in its own light, on the world layer so the river mirrors it too.
  wg.setTransform(q, 0, 0, q, -left * q, -top * q);
  larchEnd(wg, left, left + wide, q);
  g.drawImage(W, left, top, wide, tall);
  // Only the part with ground in it is laid again each frame.
  // Dec 6: wide enough for the cliffs.
  const x0 = west ? left : Math.max(left, -430);
  const y0 = Math.max(top, -250);
  const pic = { c: W, q, left, top, x: x0, y: y0, w: Math.min(left + wide, 1300) - x0, h: top + tall - y0, l: left, wide };
  if (west) WORLD_W = pic;
  else WORLD = pic;
  // The river's reflection of it: the world over the waterline flipped under it, half size and smeared, tinted the water's green, fading
  // with depth (drawRiseOver lays it on the water in rippling slices).
  const rh = Math.min(220, top + tall - WATER, WATER - top);
  let refl = null;
  if (rh > 4) {
    const R = canvas(Math.max(1, Math.round((wide * q) / 2)), Math.max(1, Math.round((rh * q) / 3)));
    const rg = R.getContext('2d');
    rg.setTransform(1, 0, 0, -1, 0, R.height);
    rg.drawImage(W, 0, (WATER - rh - top) * q, W.width, rh * q, 0, 0, R.width, R.height);
    rg.setTransform(1, 0, 0, 1, 0, 0);
    rg.globalCompositeOperation = 'source-atop';
    rg.fillStyle = 'rgba(30,58,60,.45)';
    rg.fillRect(0, 0, R.width, R.height);
    rg.globalCompositeOperation = 'destination-in';
    rg.fillStyle = vgrad(rg, 0, R.height, [[0, 'rgba(0,0,0,.8)'], [0.5, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]);
    rg.fillRect(0, 0, R.width, R.height);
    refl = { c: R, x: left, w: wide, h: rh };
  }
  if (west) REFL_W = refl;
  else {
    REFL = refl;
    REFL_W = null;
  }
}
// The intro's picture: Larchfall's last island and the whole Rise as one bake from WEST_L to the arena canvas's right edge (Nov 23, later:
// two bakes side by side left a seam). Drawn over the arena's own picture while the film runs; its reflection replaces the arena's then
// (`FILM.west`). Not past WEST_L: the light's grid starts at -800.
export const WEST_L = -780;
// Dec 6: up past the arena's top too, for the walk on the left cliff and Ken on the right one (rise.js lets its camera go this high).
export const WEST_T = -260;
// And past the arena's right edge, for Ken on the right cliff.
export const WEST_R = 1300;
export function bakeRiseWest(view, q, shake) {
  const left = WEST_L;
  const top = Math.min(view.t, WEST_T) - shake;
  const wide = Math.max(view.l + view.w, WEST_R) + shake - left;
  const tall = view.t + view.h + shake - top;
  const c = canvas(Math.round(wide * q), Math.round(tall * q));
  const g = c.getContext('2d');
  g.setTransform(q, 0, 0, q, -left * q, -top * q);
  bakeKenRise(g, view, left, top, wide, tall, true);
  return { c, l: left, t: top, w: wide, h: tall };
}
// The Rise seen from Larchfall's last island (larchfall.js draws it past its end, at the shared offset): the lit world, baked once.
const FAR_BOX = [-30, -90, 1110, WATER + 104];
let FAR = null;
export function drawRiseFar(g, l, r) {
  const [x, y, w, h] = FAR_BOX;
  // The cliffs reach past the box both ways.
  if (r < x + RISE_DX || l > CLIFF_BOX[0][0] + CLIFF_BOX[0][2] + RISE_DX) return;
  if (!FAR) {
    const q = PHONE ? 1 : 1.5;
    FAR = canvas(Math.round(w * q), Math.round(h * q));
    const fg = FAR.getContext('2d');
    fg.setTransform(q, 0, 0, q, -x * q, -y * q);
    paintWorld(fg, false);
    lightWorld(FAR, q, x, y);
  }
  g.save();
  g.translate(RISE_DX, -RISE_DY);
  drawCliffs(g);
  g.restore();
  g.drawImage(FAR, x + RISE_DX, y - RISE_DY, w, h);
}
// Area 7, Rootwater, starts on the Rise (Nov 23, Adrian: its battlefield must be 2.5D like the road's blocks, the sides turning as you
// walk; Larchfall's last island seen on its left, scenery only). The Rise is baked from a camera every ROAD_STEP along the road and the
// two nearest are cross-faded (a step moves an edge about 3 px). A bake is about 85 ms, so all of them are made at once the first time
// the Rise is in view (the road's start) rather than one every few steps as you walk, and dropped once it's well behind you. The island is
// Larchfall's own chunks, drawn live with its ends turned toward the camera. x is the road's, which is the Rise's own.
const ROAD_STEP = 200;
// Nov 29: offset so one bake is from 480, the fight's own camera: Rootwater opens on exactly his fight's picture (a mix of the 400 and 600
// bakes doubled every edge there).
const ROAD_X0 = 80;
const ROAD_K = [1, 10];
const ROAD_BAKES = new Map();
function roadBake(k) {
  const [x, y, w, h] = FAR_BOX;
  const q = PHONE ? 1 : 1.5;
  const c = canvas(Math.round(w * q), Math.round(h * q));
  const fg = c.getContext('2d');
  fg.setTransform(q, 0, 0, q, -x * q, -y * q);
  withRiseVX(ROAD_X0 + k * ROAD_STEP, () => {
    paintWorld(fg, false);
    lightWorld(c, q, x, y);
  });
  return c;
}
export function drawRiseRoad(g, l, r, vx, q) {
  // The cliffs behind everything (Dec 6), then the island (in front of the left one's foot, as in the fight; cut where the left crag's
  // feet begin).
  g.save();
  cutCorner(g, vx);
  drawCliffs(g, true);
  g.restore();
  drawCliffEnd(g, vx);
  if (l < 10) {
    g.save();
    g.beginPath();
    g.rect(l - 10, -2000, 20 - l, 4000);
    g.clip();
    g.translate(-RISE_DX, RISE_DY);
    const L = l + RISE_DX;
    drawLarchWorld(g, L, Math.max(L + 10, 2 * (vx + RISE_DX) - L), q, false);
    g.restore();
  }
  const [x, y, w, h] = FAR_BOX;
  if (l > x + w + 1200) {
    ROAD_BAKES.clear();
    MIX = null;
  }
  if (r < x || l > x + w) return;
  if (!ROAD_BAKES.size) for (let k = ROAD_K[0]; k <= ROAD_K[1]; k++) ROAD_BAKES.set(k, roadBake(k));
  const f = Math.max(ROAD_K[0], Math.min(ROAD_K[1], (vx - ROAD_X0) / ROAD_STEP));
  const k0 = Math.min(ROAD_K[1] - 1, Math.floor(f));
  // Nov 23, fifth look (Adrian: the fire, the lights and the ropes swelled and then jumped back): laying the next bake over the last
  // counted every soft edge twice halfway through. Now a true mix, (1 - u) of one plus u of the other, added into one reused canvas,
  // made again only when u moves a sixteenth.
  const u = Math.round((f - k0) * 16) / 16;
  const A = ROAD_BAKES.get(k0);
  if (u === 0) return g.drawImage(A, x, y, w, h);
  if (u === 1) return g.drawImage(ROAD_BAKES.get(k0 + 1), x, y, w, h);
  if (!MIX || MIX.width !== A.width || MIX.height !== A.height) MIX = canvas(A.width, A.height);
  if (MIX.key !== `${k0},${u}`) {
    MIX.key = `${k0},${u}`;
    const mg = MIX.getContext('2d');
    mg.globalCompositeOperation = 'copy';
    mg.globalAlpha = 1 - u;
    mg.drawImage(A, 0, 0);
    mg.globalCompositeOperation = 'lighter';
    mg.globalAlpha = u;
    mg.drawImage(ROAD_BAKES.get(k0 + 1), 0, 0);
    mg.globalCompositeOperation = 'source-over';
    mg.globalAlpha = 1;
  }
  g.drawImage(MIX, x, y, w, h);
}
let MIX = null;
// What's live on the Rise from the road's camera.
export const drawRiseLiveAt = (g, now, vx) => withRiseVX(vx, () => drawRiseLive(g, now, true));
let REFL_W = null;
let REFL = null;

// ---------- Live, behind the fighters ----------
// What the intro left there (rise.js): the swing rope cut under the pulley, the net wrapped round the antler post. Both on by default
// (a fight with no intro still shows them); the intro turns them off and back on when they happen.
const FILM = { rope: true, net: true, west: false };
export const setRiseFilm = (o) => Object.assign(FILM, o);
// The wind, 0-1, in slow gusts: everything that hangs moves together.
export const gust = (now) => 0.5 + 0.5 * Math.sin(now / 2300) * Math.sin(now / 870 + 1);
export function drawRiseLive(g, now, road = false) {
  const w = gust(now);
  // The sky and valley move behind the ground, which is laid over them again (Area 7's road draws its own of both).
  const P = road ? null : FILM.west && WORLD_W ? WORLD_W : WORLD;
  if (P) {
    drawSunriseLive(g, now, P.l, P.wide);
    g.drawImage(P.c, (P.x - P.left) * P.q, (P.y - P.top) * P.q, P.w * P.q, P.h * P.q, P.x, P.y, P.w, P.h);
  }
  squeezed(g, () => riseLive(g, now, w));
}
function riseLive(g, now, w) {
  // Pennants on the guy line.
  for (let i = 1; i < 12; i++) {
    const u = i / 12;
    const [x, y] = catAt(GUY.a, GUY.b, GUY.sag, u);
    const fl = Math.sin(now / 140 + i * 1.7) * (1 + w);
    const len = 11 + (i % 3);
    const col = ['#8a2a22', '#c8a050', '#3a5a6a', '#d8ccb0'][i % 4];
    shape(g, [[x - 3, y + 1], [x + 3, y + 1], [x - 2 * w - fl * 0.5, y + len - w * 4]], col, LINE, 0.5);
  }
  // The festoon's bulbs swing a hair.
  // The cut swing rope hanging from the pulley, swaying.
  if (FILM.rope) {
    const sw = Math.sin(now / 900) * (3 + w * 4);
    const len = 118;
    seg(g, '#0b0a0a', 2.6, [[PULLEY.x, PULLEY.y + 4], [PULLEY.x + sw * 0.4, PULLEY.y + len * 0.5], [PULLEY.x + sw, PULLEY.y + len]]);
    seg(g, '#fff1b8', 1.1, [[PULLEY.x, PULLEY.y + 4], [PULLEY.x + sw * 0.4, PULLEY.y + len * 0.5], [PULLEY.x + sw, PULLEY.y + len]]);
    for (let k = 0; k < 4; k++) seg(g, 'rgba(190,170,130,.8)', 0.4, [[PULLEY.x + sw, PULLEY.y + len], [PULLEY.x + sw + (k - 1.5) * 1.6, PULLEY.y + len + 3 + (k % 2) * 2]]);
  }
  // The spring off the left crag.
  {
    const { x: sx, y: sy } = SPRING;
    shape(g, [[sx - 10, sy + 2], [sx - 4, sy - 0.5], [sx - 1, sy - 3], [sx + 3, sy - 1], [sx + 8, sy - 2.5], [sx + 11, sy], [sx + 17, sy - 1], [sx + 10, sy + 1.5], [sx + 6, sy + 1], [sx, sy + 2.5]], 'rgba(8,10,18,.75)');
    const side = (u, d) => [sx + 3.5 + u * u * 3 + d * (2.6 + u * 4.5) + Math.sin(u * 17 - now / 130 + d) * (0.3 + u * 1.1), sy + u * (WATER - sy)];
    for (const [k, a] of [[1.35, 0.22], [1, 0.4], [0.45, 0.5]]) {
      g.fillStyle = `rgba(184,214,220,${a})`;
      g.beginPath();
      for (let n = 0; n <= 12; n++) g.lineTo(...side(n / 12, -k));
      for (let n = 12; n >= 0; n--) g.lineTo(...side(n / 12, k));
      g.fill();
    }
    g.strokeStyle = 'rgba(240,248,250,.8)';
    g.lineWidth = 0.8;
    g.beginPath();
    for (let k = 0; k < 7; k++) {
      const u = (((now / 700 + k * 0.29) % 1) + 1) % 1;
      const d = ((k % 3) - 1) * 0.6;
      g.moveTo(...side(u * u, d));
      g.lineTo(...side(Math.min(1, u * u + 0.07 + u * 0.06), d));
    }
    g.stroke();
    for (let k = 0; k < 3; k++) glow(g, '236,244,246', sx + 5 + Math.sin(now / 300 + k * 2) * 4, WATER - 2, 14 - k * 3, 0.45, 6);
  }
  // The net wrapped round the antler post, its leads swinging.
  if (FILM.net) wrappedNet(g, POST.x, POST.top + 52, now, w);
  // The fire, and its smoke leaning with the wind, lit on its sun side.
  const { x, y } = FIRE;
  for (let i = 0; i < 9; i++) {
    const a = ((now / 5200 + i / 9) % 1 + 1) % 1;
    const sx = x - 2 + a * a * (40 + w * 60) + Math.sin(now / 700 + i * 2) * 4;
    const sy = y - 30 - a * 220;
    glow(g, '120,110,104', sx, sy, 8 + a * 34, (1 - a) * 0.35 * Math.min(1, a * 8));
    glow(g, '255,200,150', sx + 4 + a * 6, sy - 2, 5 + a * 18, (1 - a) * 0.14 * Math.min(1, a * 8));
  }
  for (let k = 0; k < 5; k++) {
    const f = Math.sin(now / 90 + k * 1.9) * 0.5 + 0.5;
    const fx = x - 8 + k * 4;
    const h = 8 + f * 10 - Math.abs(k - 2) * 2;
    shape(g, [[fx - 3, y - 7], [fx + 3, y - 7], [fx + 1 + w * 2, y - 7 - h]], k % 2 ? 'rgba(255,170,60,.9)' : 'rgba(255,220,120,.9)');
  }
  light(g, '255,150,60', x, y - 10, 16, 0.5);
}
export function wrappedNet(g, x, y, now, w) {
  g.save();
  g.lineCap = 'round';
  // Turns of mesh round the pole, bunched, the rest hanging off it in a sagging bag.
  const sw = Math.sin(now / 760) * (1 + w * 2);
  for (const [c, lw] of [['#140e08', 0.9], ['#b8a06a', 0.4]]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    for (let k = 0; k < 4; k++) {
      g.moveTo(x + 9 * Math.cos(-0.15), y + k * 6 + 9 * Math.sin(-0.15));
      g.ellipse(x, y + k * 6, 9, 3, -0.15, 0, TAU);
    }
    for (let i = 0; i < 7; i++) {
      const u = i / 6;
      g.moveTo(x - 9 + u * 18, y + 18);
      g.quadraticCurveTo(x - 12 + u * 22 + sw, y + 34, x - 6 + u * 14 + sw * 1.6, y + 46 + Math.sin(u * PI) * 6);
    }
    for (let k = 0; k < 3; k++) {
      g.moveTo(x - 10 + sw * 0.4 * k, y + 26 + k * 7);
      g.lineTo(x + 10 + sw * 0.4 * k, y + 26 + k * 7);
    }
    g.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const u = i / 4;
    const lx = x - 6 + u * 14 + sw * 1.6 + Math.sin(now / 400 + i) * 0.6;
    ell(g, '#33353c', lx, y + 49 + Math.sin(u * PI) * 6, 1.2, 1.4);
  }
  g.restore();
}

// ---------- Over everyone ----------
let waterFill = null;
// A ray's fill, along its length (made once).
let rays = null;
const rayFill = (g) => {
  if (!rays) {
    rays = g.createLinearGradient(0, 0, 0, 1000);
    rays.addColorStop(0, 'rgba(255,220,170,1)');
    rays.addColorStop(0.6, 'rgba(255,214,160,.5)');
    rays.addColorStop(1, 'rgba(255,214,160,0)');
  }
  return rays;
};
let vig = null;
let vigKey = '';
let front = null;
function vigSprite(w, h) {
  const key = `${Math.round(w)}x${Math.round(h)}`;
  if (vig && key === vigKey) return vig;
  vigKey = key;
  vig = canvas(256, 144);
  const g = vig.getContext('2d');
  const f = g.createRadialGradient(128, 70, 40, 128, 72, 150);
  f.addColorStop(0, 'rgba(10,12,24,0)');
  f.addColorStop(0.7, 'rgba(10,12,24,.16)');
  f.addColorStop(1, 'rgba(10,12,24,.5)');
  g.fillStyle = f;
  g.fillRect(0, 0, 256, 144);
  return vig;
}
// The near ground at the screen's foot: dark rocks, ferns and a broken stump in silhouette, out of focus, drifting a little faster.
const FRONT_W = 1400;
function frontSprite() {
  if (front) return front;
  const px = PHONE ? 1 : 1.4;
  front = canvas(FRONT_W * px, 120 * px);
  const g = front.getContext('2d');
  g.scale(px, px);
  const r = seeded(8123);
  g.fillStyle = '#0d1016';
  g.beginPath();
  g.moveTo(0, 120);
  for (let x = 0; x <= FRONT_W; x += 20) {
    const near = Math.max(0, 1 - Math.min(x, FRONT_W - x) / 260);
    g.lineTo(x, 120 - 18 - near * 62 - Math.sin(x / 47) * 6 - r() * 6);
  }
  g.lineTo(FRONT_W, 120);
  g.fill();
  g.fillStyle = '#0d1016';
  for (let k = 0; k < 16; k++) {
    const x = r() < 0.5 ? r() * 230 : FRONT_W - r() * 230;
    const lean = (r() - 0.5) * 22;
    for (let q = 0; q < 7; q++) {
      const out = (q - 3) * (6 + r() * 5) + lean;
      const top = 54 + Math.abs(q - 3) * 9 + r() * 22;
      g.beginPath();
      g.moveTo(x + (q - 3) * 2 - 2.6, 112);
      g.quadraticCurveTo(x + out * 0.3 - 1, top + 18, x + out, top);
      g.quadraticCurveTo(x + out * 0.3 + 2.6, top + 22, x + (q - 3) * 2 + 2.6, 112);
      g.fill();
    }
    if (k % 3 === 0) {
      g.beginPath();
      g.ellipse(x + lean * 0.8, 50 + r() * 12, 2.4, 7, lean * 0.012, 0, TAU);
      g.fill();
      g.fillRect(x + lean * 0.4 - 0.6, 54, 1.2, 58);
    }
  }
  return front;
}
// seen: the world on screen ({ l, t, w, h }).
export function drawRiseOver(g, seen, now) {
  const { l, t, w, h } = seen;
  const wd = gust(now);
  // The river at the Rise's foot: dark green water, the sky's gold on it toward the sun, foam where it meets the rock.
  if (!waterFill) {
    // Nov 23: Larchfall's river's own colours (larchfall.js `riverFront`), so the two read as one water.
    waterFill = g.createLinearGradient(0, WATER, 0, WATER + 150);
    waterFill.addColorStop(0, '#4e7074');
    waterFill.addColorStop(0.22, '#2c474c');
    waterFill.addColorStop(1, '#0c1a1e');
  }
  const bottom = t + h + 30;
  if (bottom > WATER) {
    g.fillStyle = waterFill;
    g.beginPath();
    g.moveTo(l - 30, bottom);
    for (let x = l - 30; x <= l + w + 30; x += 16) g.lineTo(x, WATER + Math.sin(x / 31 + now / 600) * 1.2 + Math.sin(x / 13 - now / 380) * 0.6);
    g.lineTo(l + w + 30, bottom);
    g.fill();
    // The world's reflection (baked with it), laid in thin slices that sway against each other.
    for (const RF of [FILM.west && REFL_W ? REFL_W : REFL]) {
      if (!RF) continue;
      const { c, x, w: rw, h: rh } = RF;
      const n = 14;
      for (let i = 0; i < n; i++) {
        const sy = (c.height * i) / n;
        const dy = rh / n;
        const sway = Math.sin(now / 520 + i * 1.3) * (0.6 + i * 0.25);
        g.drawImage(c, 0, sy, c.width, c.height / n, x + sway, WATER + 1 + dy * i, rw, dy + 0.5);
      }
    }
    // Glints toward the sun, drifting.
    for (let i = 0; i < 26; i++) {
      const u = ((i * 0.618 + now / 26000) % 1 + 1) % 1;
      const x = sunX - 260 + u * 520;
      const y = WATER + 4 + ((i * 0.37) % 1) * 30;
      const a = (1 - Math.abs(x - sunX) / 260) * (0.4 + 0.4 * Math.sin(now / 300 + i * 2.1));
      if (a <= 0.02) continue;
      g.fillStyle = `rgba(255,214,150,${a.toFixed(2)})`;
      g.fillRect(x, y, 6 + (i % 4) * 3, 1);
    }
    g.strokeStyle = 'rgba(220,236,236,.6)';
    g.lineWidth = 1.2;
    g.beginPath();
    for (let x = l - 30; x <= l + w + 30; x += 10) g.lineTo(x, WATER - 0.5 + Math.sin(x / 31 + now / 600) * 1.2);
    g.stroke();
    // Foam where the water meets the rock, lapping.
    for (const fx of [...[174, 186, 784, 794, ...WET_FEET].map(riseX), lastFoot() - RISE_DX]) for (let k = 0; k < 3; k++) glow(g, '236,244,246', fx + Math.sin(now / 500 + k * 2 + fx) * 6, WATER + 2 + k * 4, 20 - k * 4, 0.35, 4);
    // Mist off the river, drifting, thicker when the wind drops.
    for (let i = 0; i < 6; i++) {
      const u = ((now / 30000 + i / 6) % 1 + 1) % 1;
      glow(g, '236,236,240', l - 200 + u * (w + 400), WATER - 14 - Math.sin(i * 1.7) * 8, 140, 0.18 * (1.2 - wd * 0.5), 26);
    }
  }
  riseLight(g, w, h, now);
  // Motes in the sun and larch needles in the wind, gold where the sun has them.
  for (let i = 0; i < 46; i++) {
    const fx = (i * 0.618034) % 1;
    const fy = (i * 0.414214 + 0.17) % 1;
    const x = l + ((((fx * w + now * (0.008 + wd * 0.01) * (1 + (i % 3)) + Math.sin(now / 1700 + i) * 20) % w) + w) % w);
    const y = t + ((((fy * h + (i % 4 === 0 ? now * 0.02 : -now * 0.004)) % h) + h) % h);
    const s = riseSun(x, y);
    if (s < 0.2) continue;
    if (i % 4 === 0) {
      g.strokeStyle = `rgba(214,180,80,${(0.7 * s).toFixed(2)})`;
      g.lineWidth = 0.8;
      g.beginPath();
      const a = now / 300 + i;
      g.moveTo(x - Math.cos(a) * 2.5, y - Math.sin(a) * 1.2);
      g.lineTo(x + Math.cos(a) * 2.5, y + Math.sin(a) * 1.2);
      g.stroke();
    } else {
      g.fillStyle = `rgba(255,232,184,${(0.45 * s * (0.5 + 0.5 * Math.sin(now / 600 + i))).toFixed(2)})`;
      g.fillRect(x, y, 1.4, 1.4);
    }
  }
  // The near ground, a little faster than the world, then the corners down.
  const k = 1.25;
  const ox = -((((l * (k - 1)) % FRONT_W) + FRONT_W) % FRONT_W);
  for (let x = l + ox - FRONT_W; x < l + w; x += FRONT_W) g.drawImage(frontSprite(), x, t + h - 62, FRONT_W, 120);
  g.drawImage(vigSprite(w, h), l, t, w, h);
}
// Dec 10 (Adrian: Ken's film, his fight and Area 7's start each looked different): the fight's light and corners, also laid over Area 7's
// lifted Rise (rootwater.js, `a` its share as you walk off, `sx`/`sy` where its drifting sky has the sun).
export function drawRiseLightAt(g, seen, now, vx, a, sx, sy) {
  if (a <= 0.004) return;
  g.save();
  g.globalAlpha = a;
  withRiseVX(vx, () => riseLight(g, seen.w, seen.h, now, a, sx, sy));
  g.restore();
}
export const drawRiseVig = (g, { l, t, w, h }, a) => {
  if (a <= 0.004) return;
  g.globalAlpha = a;
  g.drawImage(vigSprite(w, h), l, t, w, h);
  g.globalAlpha = 1;
};
// The sun's rays slanting in from the right over everything, slowly breathing, a warm bloom toward it; the lamps and fire flickering.
function riseLight(g, w, h, now, k = 1, sx = sunX, sy = sunY) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,170,100', sx, sy + 30, w * 0.38, 0.1 + 0.02 * Math.sin(now / 3000), h * 0.42);
  g.fillStyle = rayFill(g);
  for (let i = 0; i < 5; i++) {
    const a = 0.32 + i * 0.09 + Math.sin(now / 5200 + i * 1.3) * 0.015;
    const wd2 = 26 + i * 14;
    g.save();
    g.translate(sx, sy);
    g.rotate(PI / 2 + a);
    g.globalAlpha = k * (0.03 + 0.012 * Math.sin(now / 2700 + i * 2));
    g.beginPath();
    g.moveTo(-3, 0);
    g.lineTo(3, 0);
    g.lineTo(wd2, 1000);
    g.lineTo(-wd2, 1000);
    g.fill();
    g.restore();
  }
  g.restore();
  // The lanterns, the festoon and the fire flickering over the light.
  for (const [ax, ly] of LANTERNS) {
    const lx = riseX(ax);
    const f = 0.85 + 0.15 * Math.sin(now / 130 + lx) * Math.sin(now / 47 + lx);
    light(g, '255,206,140', lx, ly - 2, 8 * f, 0.7);
    glow(g, '255,180,100', lx, ly, 46, 0.14 * f);
  }
  for (const [ax, by, on] of FEST.bulbs) {
    if (!on) continue;
    const bx = riseX(ax);
    const f = 0.82 + 0.18 * Math.sin(now / 170 + bx) * Math.sin(now / 61 + bx * 0.3);
    light(g, '255,214,150', bx, by + 5, 4 * f, 0.8);
  }
  const ff = 0.8 + 0.2 * Math.sin(now / 70) * Math.sin(now / 190);
  glow(g, '255,140,60', riseX(FIRE.x), FIRE.y - 12, 70 * ff, 0.16);
}

// ---------- The earth wall, in the Rise's 2.5D ----------
// Nov 22, rebuilt (Adrian: the first one looked dirty and didn't fit; full reconstruct, free hand): Bourbon's wall here is a slab of the
// Rise's own rock heaved up through the floor. Painted by the floors' own painters (`rockBlock`: strata, sides, a turf top, the lit lip)
// in world space at its spot, lit by the bake's sun there (`riseSun`), no ink. It rises out of the floor, cut off at the floor's front
// edge; round its foot a shadow and torn turf behind, broken stone and clods in front. Collision is still fx.js's (WALL_W x WALL_H).
// Baked per spot (x to 4 units) and damage, stamped after.
const ZW = 11;
const WALL_TONE = '#77727a';
const wallPts = (x, y) => [[x - 15, y - WALL_H], [x + 14, y - WALL_H], [x + 16, y - WALL_H + 14], [x + 15, y - 40], [x + 18, y - 12], [x + 19, y + 2], [x - 19, y + 2], [x - 17, y - 16], [x - 18, y - 44], [x - 16, y - WALL_H + 16]];
// Multiplies a painted sprite by the sun at its spot, as the bake's light map does to the floors (masked to its own pixels).
function sunTint(c, s) {
  const t = canvas(c.width, c.height);
  const tg = t.getContext('2d');
  tg.drawImage(c, 0, 0);
  const g = c.getContext('2d');
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = `rgb(${Math.round(126 + 129 * s)},${Math.round(138 + 106 * s)},${Math.round(192 + 32 * s)})`;
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(t, 0, 0);
  g.restore();
}
function wallRock(g, x, y, stage) {
  const pts = wallPts(x, y);
  rockBlock(g, { pts, z0: -ZW, z1: ZW, tone: WALL_TONE, seed: Math.round(x) * 3 + 7, tops: [[x - 15, x + 14, y - WALL_H, [false, false], 0]], bare: true });
  // Fresh from the ground: the bottom of it still dark with earth, roots torn with it.
  onPlane(g, -ZW, () => {
    g.save();
    path(g, pts);
    g.clip();
    g.fillStyle = vgrad(g, y - 22, y + 2, [[0, 'rgba(40,26,14,0)'], [1, 'rgba(40,26,14,.7)']]);
    g.fillRect(x - 22, y - 22, 44, 24);
    for (const [rx, len] of [[x - 9, 14], [x + 4, 10], [x + 11, 16]]) seg(g, 'rgba(52,34,18,.9)', 0.9, [[rx, y - 8], [rx + 2, y - 8 + len * 0.5], [rx - 1, y - 8 + len]]);
    // A joint or two up it, lichen, the sun's edge.
    for (const [jx, y0, y1] of [[x - 3, y - 58, y - 41], [x + 7, y - 41, y - 25], [x - 8, y - 25, y - 6]]) seg(g, 'rgba(6,4,10,.45)', 1, [[jx, y0], [jx + 1, (y0 + y1) / 2], [jx - 0.5, y1]]);
    for (const [lx, ly, rr] of [[x - 11, y - 64, 2.2], [x - 8, y - 61, 1.4], [x + 9, y - 33, 1.8], [x + 11, y - 30, 1.1], [x - 12, y - 19, 1.5]]) ell(g, 'rgba(196,200,120,.55)', lx, ly, rr, rr * 0.75);
    g.fillStyle = hgrad(g, x + 8, x + 19, [[0, 'rgba(255,214,170,0)'], [1, 'rgba(255,214,170,.22)']]);
    g.fillRect(x + 8, y - WALL_H, 12, WALL_H + 4);
    // Cracks as it takes shots, dark with a lit edge on the sun's side; at the last, a corner broken off its top.
    const crack = (p) => {
      seg(g, 'rgba(6,4,10,.85)', 1.6, p);
      seg(g, 'rgba(255,226,190,.35)', 0.8, p.map(([a, b]) => [a + 1.2, b]));
    };
    if (stage > 0) crack([[x - 15, y - 50], [x - 6, y - 42], [x - 8, y - 32], [x - 1, y - 22]]);
    if (stage > 1) {
      crack([[x + 15, y - 66], [x + 6, y - 56], [x + 9, y - 46], [x + 2, y - 36], [x + 5, y - 26]]);
      crack([[x - 17, y - 24], [x - 9, y - 14]]);
      shape(g, [[x + 4, y - WALL_H - 2], [x + 16, y - WALL_H - 2], [x + 17, y - WALL_H + 13], [x + 9, y - WALL_H + 7]], 'rgba(30,26,34,.9)');
    }
    g.restore();
  });
}
// Behind it: its shadow on the floor and what it tore coming up, folded back: turf flaps, or on a deck, split boards.
let wallAway = false;
const onDeck = (y) => !wallAway && y <= P6.y + 1;
function wallBehind(g, x, y) {
  const r = seeded(Math.round(x) + 31);
  const [sx, sy] = pr(x - 6, y, 0);
  ell(g, 'rgba(10,8,8,.32)', sx, sy, 34, 9);
  for (const dx of [-24, -12, 8, 22]) {
    const [px, py] = pr(x + dx, y, ZW + 3);
    if (onDeck(y)) {
      beam(g, px - 7, py, px + 4, py - 5 - r() * 4, 3, '#8a7050');
      continue;
    }
    shape(g, [[px - 7, py + 1], [px - 3, py - 4 - r() * 3], [px + 5, py - 3 - r() * 3], [px + 8, py + 1]], '#3a2a1c');
    seg(g, '#6a9440', 1.2, [[px - 6, py - 2], [px + 6, py - 3]]);
  }
}
// In front: the floor broken open along its foot, chunks of stone and clods thrown out, grass leaning in.
function wallFront(g, x, y) {
  const r = seeded(Math.round(x) + 77);
  const [, fy] = pr(x, y, -ZW);
  if (onDeck(y)) {
    // Boards burst up round it, splinters and a stone or two.
    for (const [dx, a, len] of [[-22, -0.5, 14], [-14, -0.9, 10], [14, 0.8, 12], [21, 0.45, 15]]) {
      const [px, py] = pr(x + dx, y, -ZW - 1);
      beam(g, px, py, px + Math.sin(a) * len, py - Math.cos(a) * len * 0.7, 3.2, '#8a7050');
    }
    for (const [dx, w] of [[-26, 5], [24, 6]]) {
      const [px, py] = pr(x + dx, y, -14);
      drawStone(g, px - w / 2, py - 4, w, 4, [96, 92, 96], r);
    }
    return;
  }
  const lx = pr(x - 22, y, -ZW - 2)[0];
  const rx = pr(x + 22, y, -ZW - 2)[0];
  // The torn lip of earth.
  shape(g, [[lx, fy + 3], [lx + 4, fy - 3], [lx + 14, fy - 1], [pr(x, y, -ZW)[0], fy - 4], [rx - 12, fy - 1], [rx - 3, fy - 3], [rx, fy + 3]], '#3a2a1c');
  seg(g, 'rgba(255,214,160,.3)', 1, [[lx + 4, fy - 3], [lx + 14, fy - 1], [pr(x, y, -ZW)[0], fy - 4], [rx - 12, fy - 1], [rx - 3, fy - 3]]);
  // Stone and clods.
  for (const [dx, dz, w, h] of [[-26, -6, 7, 5], [-19, -15, 5, 4], [21, -8, 8, 5], [27, -16, 5, 3.5], [-4, -18, 4, 3], [9, -19, 6, 4]]) {
    const [px, py] = pr(x + dx, y, dz);
    ell(g, 'rgba(10,8,8,.3)', px + 1, py + 1, w * 0.7, 1.6);
    const c = 86 + r() * 22;
    drawStone(g, px - w / 2, py - h, w, h, r() < 0.4 ? [c - 10, c - 22, c - 34] : [c, c - 2, c + 6], r);
  }
  // Grass leaning on its foot.
  g.lineWidth = 0.9;
  for (const [col, off] of [['#3c6226', 0], ['#5f8a3a', 1.3], ['#8ab04c', 2.6]]) {
    g.strokeStyle = col;
    g.beginPath();
    for (let dx = -20 + off; dx < 20; dx += 3.9) {
      if (Math.abs(dx) < 9 && hash(dx, 5) < 0.5) continue;
      const [bx, by] = pr(x + dx, y, -ZW - 1);
      const h = 3 + hash(dx, 7 + off) * 5;
      g.moveTo(bx, by + 1);
      g.quadraticCurveTo(bx, by - h * 0.6, bx + (dx < 0 ? 2 : -2) + (hash(dx, 3) - 0.5) * 2, by - h);
    }
    g.stroke();
  }
}
const wallBox = [-56, -WALL_H - 40, 112, WALL_H + 74];
// Nov 26 (Adrian: this wall everywhere, the old flat one deleted): `away` is every other map. There it is painted once, seen straight on
// from a little above, in full sun, on earth (never the Rise's deck), and stamped wherever it stands.
export function drawRiseWall(g, w, x, y, t, away = false) {
  const bx = Math.round(x / 4) * 4;
  const [px, py] = away ? [0, 0] : [bx, y];
  const key = away ? 'a' : '';
  const most = w.mh ?? WALL_HP;
  const stage = w.hp > most * 0.66 ? 0 : w.hp > most * 0.33 ? 1 : 2;
  // `ru`: how many steps it takes to come up (Bourbon's Last Stone walls come slower); `h`: a shorter wall stands further down in the floor.
  // Dec 12 (casting, Adrian): a cast wall waits the 3 steps its crack runs (fx.js 'wallup'), then shoves up over 12 with a small heave
  // past the top; Bourbon's own (`ru`) keep their old ease.
  const age = (w.full ?? WALL_STEPS) - w.t + 1;
  const r0 = Math.min(1, Math.max(0, (age - 3) / 12));
  const rise = w.ru ? Math.min(1, age / w.ru) : Math.sqrt(Math.max(0, 1 - (1 - r0) ** 3 + Math.sin(r0 * Math.PI) * 0.04));
  const low = WALL_H - (w.h ?? WALL_H);
  const lit = (paint) => (c) => {
    c.translate(-px, -py);
    paint(c);
    sunTint(c.canvas, away ? 1 : 0.55 + 0.45 * riseSun(bx, y - 40));
  };
  const was = [VX, VY];
  if (away) [VX, VY, wallAway] = [0, -450, true];
  try {
    if (w.t < 45 && Math.floor(t / 120) % 2) g.globalAlpha = 0.55;
    g.save();
    g.translate(x - bx, 0);
    // `foot`: its broken foot drawn narrower (Bourbon's Last Stone walls, near a slab's end).
    const foot = (paint) => {
      g.save();
      g.translate(bx, y);
      g.scale(w.foot ?? 1, 1);
      stamp(g, paint, 0, 0);
      g.restore();
    };
    foot(sprite(`risewallb${key}${px},${py}`, wallBox, lit((c) => wallBehind(c, px, py))));
    // Up out of the floor: cut off at the floor's front edge, so it comes up through it.
    g.save();
    g.beginPath();
    g.rect(bx - 60, y - WALL_H - 60, 120, y + pr(px, py, -ZW)[1] - py + 1 - (y - WALL_H - 60));
    g.clip();
    stamp(g, sprite(`risewall${key}${stage},${px},${py}`, wallBox, lit((c) => wallRock(c, px, py, stage))), bx, y + low + (1 - rise * rise) * (WALL_H + 14));
    g.restore();
    foot(sprite(`risewallf${key}${px},${py}`, wallBox, lit((c) => wallFront(c, px, py))));
    g.restore();
    g.globalAlpha = 1;
  } finally {
    [VX, VY] = was;
    wallAway = false;
  }
}
