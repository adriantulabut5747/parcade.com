// Area 11's art (Nov 27, the texture pass; Adrian: "use the textures and designing we used on Area 9's cave", triple A, add anything,
// the War Room's light). Built to docs/2.5d.md on Area 9's own machinery: every floor is a mossart.js block in live perspective (its
// sides the front carried round the corner, "the edge" on every top, higher floors further back), so the cave half is Area 9's rock,
// moss, lips and dressing exactly. What Area 9 hasn't got is painted here in the same manner and handed to those blocks as their face
// and top: the drowned town's cut stone (ruins, the seam, the columns lying across the gap) and Rods' drains (brick in big patches of
// tone, lime render, stains, the wet band, the pale coping as a built edge, an iron rail at the back). Behind: the cave's wall (Area 9's
// slabs, a sunken façade of the town in it now and then) and the drains' vaulted brick with tunnel mouths, pillars at the middle depth,
// the roof over it all (hanging stone, the vault and its street grates). Over everyone: the near water, then one baked light map
// multiplied over the world and everyone in it with warm light added (the War Room's way): Emman's lamps, the drains' lamps, the forge,
// light down the grates, the moss. The hidden cave is the same in blue. Every shape, colour and number mine, unseen.
import { CRUMBLE_STEPS, DROP_SHAKE } from './campaign.js';
import { sprite, stamp } from './heroes.js';
import { canvas, clamp01, glow, hgrad, light, mix, seeded, vgrad } from './paint.js';
import { DZ, VY, onPlane, pr, sOf, yAt } from './depth.js';
import { JUNGLE as J } from './rootwater.js';
import { lantern } from './larchfall.js';
import { CAVE_MOSS, RC, RW, atSharp, bakeAhead, cushion, drawPieceAt, faceWaiting, finish, h2, lip, pieceFrame, postSprite, slabsSteps, spike, stepFor, trimTop, vn, nearWater, waterTop, fishSprite, boulder, crag, dipOf, inset } from './mossart.js';
import { H } from './sim.js';
import { FLUE, HEAD, HEADWALL, HOLE, SEAM, SMITH, SOURCE, SURGE, WATER_Y } from './sunkmap.js';
import { EXIT_X, SWING, drawOnward, drawOutfall, drawSmithy, warmSmithy, worksMap, worksWarm } from './sunkworks.js';
import { RUNE, SHRINE_BOX, crystals, glyph, lanternCrystal, lanternPost, shrineArt, slateFace, slateTop, templeColumn, templeDress, templeFace, templeTop, templeWall } from './hiddenart.js';

const { rgb, blend, ell, seg, fillPts, curve } = J;
const D = 2 * DZ;

// ---------- A cache of big pictures, keyed on their sharpness (films and slow machines step it down) ----------
const CACHE = new Map();
let Q = 1;
const sharp = (k = 1) => Math.max(0.5, Math.round(Math.min(1.75, Q * k) * 4) / 4);
// A picture baked sharper serves a lower sharpness too (Nov 27: each step down in quality rebaked the whole screen in one frame).
let made = 0;
// Dec 18 (speed, the same strokes in the same order): the big painters work in steps (`yield`), so a picture painted ahead (AHEAD) takes a
// few ms a frame (`stepJob`) instead of one long one; asked for before it's done, the rest is painted at once.
let AHEAD = false;
let job = null;
function baked(key, box, paint, q = sharp()) {
  let e = CACHE.get(key);
  if (!(e?.q >= q)) {
    made++;
    let it;
    if (job?.key === key && job.e.q >= q) {
      ({ e, it } = job);
      job = null;
    } else {
      const c = canvas(Math.ceil(box[2] * q), Math.ceil(box[3] * q));
      const g = c.getContext('2d');
      g.scale(q, q);
      g.translate(-box[0], -box[1]);
      e = { c, box, q };
      it = paint(g);
    }
    if (AHEAD && it?.next) {
      job = { key, e, it };
      return e;
    }
    finish(it);
    CACHE.set(key, e);
  }
  return e;
}
function stepJob() {
  if (!stepFor(job.it)) return;
  if (!(CACHE.get(job.key)?.q >= job.e.q)) CACHE.set(job.key, job.e);
  job = null;
}
const put = (g, e) => g.drawImage(e.c, e.box[0], e.box[1], e.box[2], e.box[3]);
function evict(l, r) {
  for (const [k, e] of CACHE) if (e.box[0] > r + 1800 || e.box[0] + e.box[2] < l - 1800) CACHE.delete(k);
}
// A picture blurred a little in place, so the backdrop sits out of focus behind the sharp floors.
export function soften(g, px) {
  const c = g.canvas;
  const t = canvas(c.width, c.height);
  const tg = t.getContext('2d');
  tg.filter = `blur(${(px * (g.getTransform().a || 1)).toFixed(2)}px)`;
  tg.drawImage(c, 0, 0);
  const m = g.getTransform();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'copy';
  g.drawImage(t, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.setTransform(m);
}
// Paints a box twice where the cave gives way to the drains and lays the second over the first through the blend, so nothing changes
// on a line (docs/2.5d.md: light and haze never stop on an edge).
function* byKind(g, road, box, paint) {
  const [x, , w] = box;
  if (road.sunk.hidden) return yield* paint(g, 'hide');
  if (x + w < SEAM[0]) return yield* paint(g, 'cave');
  if (x > SEAM[1]) return yield* paint(g, 'drain');
  yield* paint(g, 'cave');
  const q = g.getTransform().a || 1;
  const c = canvas(Math.ceil(box[2] * q), Math.ceil(box[3] * q));
  const cg = c.getContext('2d');
  cg.setTransform(q, 0, 0, q, -box[0] * q, -box[1] * q);
  yield* paint(cg, 'drain');
  cg.globalCompositeOperation = 'destination-in';
  cg.fillStyle = hgrad(cg, SEAM[0], SEAM[1], [[0, 'rgba(0,0,0,0)'], [1, '#000']]);
  cg.fillRect(box[0], box[1], box[2], box[3]);
  g.drawImage(c, box[0], box[1], box[2], box[3]);
}

// ---------- Colours ----------
const PAL = (P, to, k) => Object.fromEntries(Object.entries(P).map(([n, c]) => [n, blend(c, to, k)]));
// The backdrop is never a place to stand: its values pressed together, darker and cooler than any floor (Area 9's rule).
const WALL_CAVE = PAL(RW, [30, 42, 41], 0.42);
const WALL_HIDE = PAL(RW, [20, 36, 48], 0.5);
const RIB_CAVE = PAL(RC, [34, 46, 45], 0.45);
const RIB_HIDE = PAL(RC, [26, 42, 54], 0.5);
const ROOF_ROCK = PAL(RC, [10, 14, 14], 0.45);
// Brick from its darkest to its palest; the mortar; the coping's pale stone; the town's cut stone.
const BR = [[74, 38, 27], [102, 55, 37], [128, 72, 48], [152, 98, 68]];
const MORTAR = [62, 40, 30];
const COPE = { lit: [240, 232, 212], top: [214, 204, 182], mid: [178, 168, 146], dark: [110, 100, 84], seam: [62, 54, 44] };
const ASH = { seam: [30, 30, 27], dark: [70, 69, 60], mid: [104, 101, 87], lit: [146, 140, 118], sun: [196, 186, 154] };
const RENDER = [132, 112, 90];

const drainAt = (road, x) => (road.sunk.hidden ? 0 : clamp01((x - SEAM[0]) / (SEAM[1] - SEAM[0])));
const kindAt = (road, x) => (road.sunk.hidden ? 'hide' : drainAt(road, x) > 0.5 ? 'drain' : 'cave');
const Yp = (p, x) => p.y + (p.rp * Math.max(0, Math.min(p.w, x - p.x0))) / p.w;

// ---------- The roof and the floors' line, per road ----------
// floorAt: the highest floor near x, smoothed; the roof stands well over it, so a jump never meets it and the camera always shows it.
const LINES = new Map();
function linesOf(road) {
  let L = LINES.get(road);
  if (L) return L;
  const STEP = 20;
  const x0 = -800;
  const n = Math.ceil((road.end + 1600) / STEP);
  const raw = Array.from({ length: n }, (_, i) => {
    const x = x0 + i * STEP;
    let m = Infinity;
    for (const p of road.platforms) if (!p.hall && x > p.x - 280 && x < p.x + p.w + 280) m = Math.min(m, p.y, p.y + (p.ramp ?? 0));
    return m === Infinity ? 345 : m;
  });
  const sm = raw.map((_, i) => {
    let s = 0;
    for (let k = -10; k <= 10; k++) s += raw[Math.max(0, Math.min(n - 1, i + k))];
    return s / 21;
  });
  const floorAt = (x) => {
    const f = (x - x0) / STEP;
    const i = Math.max(0, Math.min(n - 2, Math.floor(f)));
    return mix(sm[i], sm[i + 1], clamp01(f - i));
  };
  // The drains' vault rises in a bay between each pair of ribs.
  const bay = (x) => Math.sin(Math.PI * ((((x - 116) % 233) + 233) % 233) / 233);
  const roofAt = (x) => floorAt(x) - 262 - 34 * vn(x / 90, 7) * (1 - drainAt(road, x)) - 12 * vn(x / 23, 8) * (1 - drainAt(road, x)) - 30 * bay(x) * drainAt(road, x);
  L = { floorAt, roofAt };
  LINES.set(road, L);
  return L;
}

// ---------- Lamps ----------
// [x, the floor's y, kind]: 0 Emman's on posts (Area 9's own), 1 the drains' iron ones, 2 the hidden cave's crystal lanterns.
const LAMPS = [
  [800, 345, 0],
  [2300, 145, 0],
  [3706, 200, 0],
  [5090, 420, 0],
  [7650, 420, 0],
  [8320, 340, 1],
  [9200, 220, 1],
  [10120, 345, 1],
  [11400, 70, 1],
  [12290, 195, 1],
];
// Nov 28: the hidden cave's crystal lanterns, the whole way along (hiddenart.js).
const HIDDEN_LAMPS = [[240, 345, 2], [560, 145, 2], [1080, 420, 2], [2280, 420, 2], [2560, 220, 2], [2900, 220, 2], [3920, 220, 2], [4700, 220, 2], [5060, 220, 2], [5700, 145, 2], [6000, 220, 2], [6290, 220, 2]];
const lampsOf = (road) => (road.sunk.hidden ? HIDDEN_LAMPS : LAMPS);
// Where each kind's flame is, from its foot.
const flame = (x, y, k) => (k === 0 ? [x, y - 57] : k === 1 ? [x, y - 72] : [x, y - 50]);
const LAMP_C = ['255,150,64', '255,196,112', '140,210,255'];
export const drainLamp = () =>
  sprite('sk-dlamp', [-22, -96, 44, 100], (g) => {
    ell(g, 'rgba(6,4,2,.5)', 0, 1, 10, 3);
    // A town lamp post, cast iron, its foot rusted into the coping.
    fillPts(g, '#1f1d1a', [[-6, 0], [6, 0], [3.6, -10], [-3.6, -10]]);
    seg(g, '#26231f', 3.4, [[0, -10], [0, -78]]);
    seg(g, 'rgba(255,230,190,.18)', 1, [[1.2, -12], [1.2, -76]]);
    for (const y of [-30, -58]) seg(g, '#2d2925', 5.4, [[-1, y], [1, y]]);
    seg(g, 'rgba(120,64,34,.5)', 2, [[-1.4, -4], [-1.4, -22]]);
    lantern(g, 0, -70, true);
  });
function drawLamp(g, vx, x, y, k, now) {
  onPlane(g, vx, DZ - 5, () => {
    if (k === 0) stamp(g, postSprite(), x - 12, y + 1);
    else if (k === 1) stamp(g, drainLamp(), x, y);
    else {
      // The hidden cave's: a carved post, its crystal floating over the cup, turning a little.
      stamp(g, lanternPost(), x, y);
      stamp(g, lanternCrystal(), x, y - 44 + Math.sin(now / 640 + x) * 2.4);
    }
  });
}

// ---------- Floors: Area 9's blocks, with the town's and the drains' own faces and tops ----------
const PIECES = new Map();
// Nov 29 (Adrian): Rods' rock and the way down are brick too, like the rest (no grass).
const BRICKS = new Set(['walk', 'deck', 'culvert', 'rock', 'way']);
// Spots dressing keeps clear: flags' feet, lamps, the smith's forge, the head's plinth, the headwall, the cave's mouth.
function busyOf(road) {
  const spots = [...road.checks.map((c) => [c.x, 40]), ...lampsOf(road).map(([x]) => [x, 34])];
  if (road.sunk.hidden) spots.push([road.goal.x, 150]);
  else spots.push([SMITH.x, 360], [HEAD.x, 70], [HEADWALL, 170], [4300, 60], [4290, 260], [road.goal.x, 120], [EXIT_X, 90], [13420, 130], [13010, 80], [SOURCE.x, 90]);
  return (x) => spots.some(([s, w]) => Math.abs(x - s) < w);
}
// The top of the floor under a pocket's middle (it stands on the slope, Nov 29: they floated).
function slopeUnder(road, pl) {
  const x = pl.x + pl.w / 2;
  const f = road.platforms.find((q) => q !== pl && !q.pocket && q.y > pl.y && x >= q.x && x <= q.x + q.w);
  return f ? f.y + ((f.ramp ?? 0) * (x - f.x)) / f.w : pl.y + 44;
}
function piecesOf(road) {
  let list = PIECES.get(road);
  if (list) return list;
  const key = road.sunk.hidden ? 'skh' : 'sk';
  const busy = busyOf(road);
  list = road.platforms
    .filter((pl) => pl.sk !== 'col' && !pl.bridge && !pl.hall)
    .map((pl) => {
      const k = pl.sk;
      const u = drainAt(road, pl.x + pl.w / 2);
      const brick = BRICKS.has(k) || (k === 'seam' && u > 0.5);
      const stone = !brick && (k === 'ruin' || k === 'seam' || k === 'arch');
      // Nov 30 (Adrian: not natural): the hatchery's shelf and the hole's lip jut out of its cliff as ledges, a tapered rock under each
      // (Area 9's floating stones), instead of pillars down to the water.
      const hang = !road.sunk.hidden && (k === 'shelf' || k === 'hole');
      const p = { x0: pl.x, x1: pl.x + pl.w, y: pl.y, rp: pl.ramp ?? 0, k, w: pl.w, key, top: k === 'rock' || k === 'way' || k === 'shale' ? 'mud' : 'mossy', cave: !brick, float: !!pl.crumble || hang, hang, pl, u, busy, brick };
      if (!pl.crumble && !hang) p.foot = pl.pocket ? slopeUnder(road, pl) + 26 : WATER_Y + 90;
      // Nov 28: the hidden cave is a drowned temple: its piers of dressed stone, its shale loose plates (hiddenart.js).
      if (road.sunk.hidden) Object.assign(p, k === 'shale' ? { face: slateFace, paintTop: (g, q) => slateTop(g, q, D), hid: true } : { face: templeFace, paintTop: (g, q) => templeTop(g, q, D), temple: true, hid: true });
      else if (brick) Object.assign(p, { face: brickFaceSteps, paintTop: brickTop });
      else if (stone) Object.assign(p, { face: ruinFace, paintTop: flagTop });
      return p;
    });
  for (const p of list) {
    const meets = (q, x) => q !== p && !q.float && !p.float && !q.pl.pocket && !p.pl.pocket && Math.abs(Yp(q, x) - Yp(p, x)) < 0.5;
    // Nov 29 (Adrian: the low walkway and the raised one weren't joined): a brick floor butting against a higher brick floor's end is
    // built onto it, one mass, no end of its own there (the step's riser is the higher one's side).
    const steps = (q, x) => q !== p && p.brick && q.brick && Yp(q, x) < Yp(p, x) - 0.5;
    p.jl = list.find((q) => q.x1 === p.x0 && (meets(q, p.x0) || steps(q, p.x0))) ?? null;
    p.jr = list.find((q) => q.x0 === p.x1 && (meets(q, p.x1) || steps(q, p.x1))) ?? null;
  }
  // Dec 6 (Adrian: a gap of water between the raised walkway, the outfall's pier and the low walkway; make it one): the higher one's
  // end is built down onto the lower too, no shoulder tapering in, so the three are one mass (the pier hides the riser).
  for (const p of list) if (!road.sunk.hidden && p.x0 === SURGE.x0 && p.jl?.brick && !p.jl.jr) p.jl.jr = p;
  PIECES.set(road, list);
  return list;
}

// The dust a landing kicks up, by the floor under (x, y) (fx.js `setDustAt`; Dec 4, Adrian: green only off the grass): Area 9's moss
// tops green, brick, cut stone and the hidden temple pale, mud brown. Colours mine.
export function dustAt(road, x, y) {
  if (road.platforms.some((pl) => pl.sk === 'col' && x >= pl.x - 4 && x <= pl.x + pl.w + 4 && Math.abs(pl.y - y) < 30)) return '#e2ddd2';
  const p = piecesOf(road).find((q) => x >= q.x0 - 4 && x <= q.x1 + 4 && Math.abs(Yp(q, x) - y) < 14);
  if (!p) return null;
  if (p.brick || p.hid || p.face === ruinFace) return '#e2ddd2';
  return p.top === 'mud' ? '#9a8470' : null;
}

// Brick in the flat painted way: big patches of tone first, then each brick's own, its lit top and dark foot; some gone.
export function brickWall(...a) {
  finish(brickSteps(...a));
}
export function* brickSteps(g, xa, xb, ya, yb, seed, o = {}) {
  const BW = o.bw ?? 28;
  const BH = o.bh ?? 10;
  g.fillStyle = rgb(MORTAR);
  g.fillRect(xa, ya, xb - xa, yb - ya);
  const s = Math.abs(seed % 997);
  // Big patches of tone first (damp, soot, newer repairs), so no small pattern rules the wall. Courses on one grid for the whole road,
  // so neighbouring pieces and tiles meet without a seam.
  const patch = (x, y) => vn(x / 260 + y / 900, s + 1) * 0.65 + vn(x / 90 + y / 140, s + 4) * 0.35;
  for (let row = Math.floor((ya + 2000) / BH), y = row * BH - 2000; y < yb; row++, y += BH) {
    const off = (row % 2 ? BW / 2 : 0) + (h2(row, s) - 0.5) * 3;
    for (let x = Math.floor((xa - off) / BW) * BW + off - BW; x < xb + BW; x += BW) {
      const ix = Math.round(x / BW);
      const big = patch(x, y);
      const sm = h2(ix * 7 + row * 131, s + 3);
      const mid = vn(x / 52 + row * 0.19, s + 2);
      if (mid > 0.9 && sm > 0.8 && y > ya + 20) {
        g.fillStyle = 'rgba(16,10,7,.35)';
        g.fillRect(x + 1, y + 1, BW - 2, BH - 2);
        continue;
      }
      let c = big < 0.5 ? blend(BR[1], BR[0], (0.5 - big) * 1.9) : blend(BR[1], BR[3], (big - 0.5) * 1.5);
      c = blend(c, sm < 0.5 ? BR[0] : BR[2], Math.abs(sm - 0.5) * 0.28);
      // Zones the eye reads from across the room: a later repair in greyer brick, soot from old lamps, salt-bleached bands.
      const repair = clamp01((vn(x / 310 + 7, s + 11) + vn(y / 230 + 3, s + 12) * 0.6 - 1.05) * 4);
      const soot = clamp01((vn(x / 240 + 2, s + 13) - 0.62) * 4);
      const salt = clamp01((vn(x / 180 + y / 260, s + 14) - 0.7) * 4);
      c = blend(c, [108, 94, 80], repair * 0.75);
      c = blend(c, [30, 20, 14], soot * 0.6);
      c = blend(c, [170, 142, 118], salt * 0.4);
      // Each course drifts in tone along its length, so the rows don't read as ruled stripes.
      c = blend(c, (vn(x / 120 + row * 1.7, s + 15) < 0.5 ? BR[0] : BR[3]), Math.abs(vn(x / 120 + row * 1.7, s + 15) - 0.5) * 0.5);
      // Half-bricks and headers here and there, the bond broken where it was mended.
      const split = sm > 0.78 || repair > 0.5 ? (sm > 0.9 ? 3 : 2) : 1;
      const w = (BW - 1.6 * split) / split;
      for (let q = 0; q < split; q++) {
        const cq = q ? blend(c, h2(ix + q, row) < 0.5 ? BR[0] : BR[2], 0.25) : c;
        const bx = x + 0.8 + q * (w + 1.6);
        g.fillStyle = rgb(cq);
        g.fillRect(bx, y + 0.8, w, BH - 1.6);
        g.fillStyle = rgb(blend(cq, [255, 228, 186], 0.09));
        g.fillRect(bx, y + 0.8, w, 1);
      }
    }
    yield;
  }
  // Damp and soot in broad sheets down the wall.
  const r = seeded(s + 7);
  for (let x = xa + r() * 80; x < xb; x += 90 + r() * 160) {
    const len = 60 + r() * 240;
    const w = 26 + r() * 60;
    g.fillStyle = vgrad(g, ya, ya + len, [[0, `rgba(20,12,8,${(0.2 + r() * 0.18).toFixed(2)})`], [1, 'rgba(20,12,8,0)']]);
    g.beginPath();
    g.moveTo(x, ya);
    g.bezierCurveTo(x + w * 0.3, ya + len * 0.4, x - w * 0.1, ya + len * 0.7, x + w * 0.35, ya + len);
    g.bezierCurveTo(x + w * 0.6, ya + len * 0.8, x + w * 1.1, ya + len * 0.4, x + w, ya);
    g.fill();
  }
  // Old lime render hanging on in a few ragged sheets, a little proud of the brick, the colour of the dust.
  for (let x = xa + 120 + r() * 300; x < xb; x += 420 + r() * 420) {
    if (o.render === 0) break;
    const cy = ya + 22 + r() * Math.min(90, (yb - ya) * 0.35);
    const rx = 20 + r() * 34;
    const ry = 10 + r() * 18;
    const pts = Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2;
      const k = 0.62 + 0.55 * vn(i * 0.6 + x, s + 9);
      return [x + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
    });
    fillPts(g, 'rgba(14,8,5,.25)', pts.map(([px, py]) => [px - 1, py + 2]));
    fillPts(g, rgb(blend(RENDER, BR[1], 0.25 + r() * 0.25), 0.62), pts);
    seg(g, 'rgba(255,236,206,.14)', 0.8, pts.slice(12, 20));
  }
  // The salt comes out of a joint here and there.
  for (let x = xa + r() * 120; x < xb; x += 110 + r() * 180) {
    const len = 20 + r() * 60;
    g.fillStyle = vgrad(g, ya + 6, ya + 6 + len, [[0, 'rgba(226,220,200,.16)'], [1, 'rgba(226,220,200,0)']]);
    g.fillRect(x, ya + 6, 3, len);
  }
}
// The wet band: where the water has stood, slime dark and green, a wet sheen along its top.
// `rise`: how far up the wet goes (a low walk's face isn't wet all the way up, Dec 5).
export function wetBand(g, xa, xb, yb, rise = 40) {
  const k = rise / 40;
  const top = (x) => WATER_Y - rise - (14 * vn(x / 37, 31) + 6 * vn(x / 9, 32)) * k;
  g.fillStyle = 'rgba(16,24,12,.72)';
  g.beginPath();
  for (let x = xa; x <= xb + 3; x += 3) g.lineTo(x, top(x));
  g.lineTo(xb + 3, yb);
  g.lineTo(xa, yb);
  g.fill();
  g.fillStyle = 'rgba(34,52,22,.5)';
  g.beginPath();
  for (let x = xa; x <= xb + 3; x += 3) g.lineTo(x, top(x));
  for (let x = xb + 3; x >= xa; x -= 3) g.lineTo(x, top(x) + 7 + 4 * vn(x / 13, 33));
  g.fill();
  for (let x = xa; x < xb; x += 6) if (vn(x / 21, 34) > 0.45) seg(g, 'rgba(200,214,170,.3)', 1, [[x, top(x) - 0.5], [x + 6, top(x + 6) - 0.5]]);
}
// The coping: the drains' built edge, pale stone with a rounded nose (the edge's shoulder and its shade; no band or broken seam).
function copeLip(g, at, xa, xb, s) {
  const T = (x) => at(x) + (vn(x / 31, s) - 0.5) * 0.7;
  const SH = 9;
  for (const [d, a] of [[14, 0.2], [6, 0.42]]) {
    g.fillStyle = `rgba(8,5,3,${a})`;
    g.beginPath();
    for (let x = xa; x <= xb; x += 4) g.lineTo(x, T(x) + SH - 1);
    for (let x = xb; x >= xa; x -= 4) g.lineTo(x, T(x) + SH + d);
    g.fill();
  }
  const bands = [0, 0.22, 0.55, 0.82, 1];
  const cols = [COPE.lit, COPE.top, COPE.mid, COPE.dark];
  for (let i = 3; i >= 0; i--) {
    g.fillStyle = rgb(cols[i]);
    g.beginPath();
    for (let x = xa; x <= xb + 2; x += 3) g.lineTo(x, T(x) + SH * bands[i] - 0.3);
    for (let x = xb + 2; x >= xa; x -= 3) g.lineTo(x, T(x) + SH * bands[i + 1] * (i === 3 ? 1 : 1.05));
    g.fill();
  }
  const r = seeded(Math.abs(Math.round(s)) + 13);
  // Joints, a chip now and then, the crest broken.
  for (let x = xa + r() * 30; x < xb; x += 30 + r() * 18) {
    seg(g, rgb(COPE.seam, 0.7), 1, [[x, T(x) + 0.5], [x + 0.6, T(x) + SH - 0.5]]);
    seg(g, 'rgba(255,250,236,.4)', 0.7, [[x + 1.2, T(x) + 1], [x + 1.6, T(x) + SH - 1]]);
    if (r() < 0.25) fillPts(g, rgb(COPE.seam, 0.8), [[x + 4, T(x) + SH], [x + 10 + r() * 6, T(x) + SH], [x + 8, T(x) + SH - 3 - r() * 2]]);
    if (r() < 0.3) {
      g.fillStyle = vgrad(g, T(x) + SH, T(x) + SH + 26, [[0, 'rgba(30,24,14,.4)'], [1, 'rgba(30,24,14,0)']]);
      g.fillRect(x - 2, T(x) + SH, 5, 26);
    }
  }
  g.lineCap = 'round';
  for (let x = xa; x < xb; x += 7) {
    g.strokeStyle = `rgba(255,252,240,${(0.45 + 0.5 * vn(x / 23, s + 9)).toFixed(2)})`;
    g.lineWidth = 1 + vn(x / 11, s + 10) * 0.8;
    g.beginPath();
    g.moveTo(x, T(x));
    g.lineTo(x + 7.4, T(x + 7.4));
    g.stroke();
  }
}
export function brickFace(...a) {
  finish(brickFaceSteps(...a));
}
function* brickFaceSteps(g, p, xa, xb, foot) {
  const at = (x) => Yp(p, x);
  const y0 = Math.min(p.y, p.y + p.rp);
  yield* brickSteps(g, xa, xb, y0 - 14, foot + 6, 11);
  {
    const r = seeded(p.x0 + 31);
    for (let x = Math.floor(xa / 9) * 9; x < xb; x += 9) {
      const c = blend(BR[1], h2(x, 41) < 0.5 ? BR[0] : BR[2], h2(x, 42) * 0.5);
      g.fillStyle = rgb(MORTAR);
      g.fillRect(x, at(x) + 7, 9, 20);
      g.fillStyle = rgb(c);
      g.fillRect(x + 0.8, at(x) + 7.8, 7.4, 18.4);
      g.fillStyle = 'rgba(8,5,3,.3)';
      g.fillRect(x + 0.8, at(x) + 23, 7.4, 3.2);
      if (r() < 0.04) {
        g.fillStyle = 'rgba(10,6,4,.6)';
        g.fillRect(x + 0.8, at(x) + 7.8, 7.4, 18.4);
      }
    }
  }
  // A tall face is built, not tiled: shallow pilasters, stone string courses, each with its light and shade.
  // `plain`: Area 13's drains, where the pilasters' edges read as ruled lines.
  if (WATER_Y - y0 > 170 && !p.plain) {
    for (let x = Math.ceil(xa / 230) * 230 + 60; x < xb - 20; x += 230) {
      g.fillStyle = 'rgba(255,222,180,.07)';
      g.fillRect(x, y0 + 12, 30, foot - y0);
      seg(g, 'rgba(10,6,4,.4)', 3, [[x + 31.5, y0 + 12], [x + 31.5, foot]]);
      seg(g, 'rgba(255,226,186,.18)', 1, [[x + 0.5, y0 + 12], [x + 0.5, foot]]);
    }
    for (let y = y0 + 120; y < WATER_Y - 70; y += 130) {
      const band = (x) => y + (vn(x / 80, 17) - 0.5) * 1.2;
      g.fillStyle = 'rgba(8,5,3,.4)';
      g.beginPath();
      for (let x = xa; x <= xb; x += 6) g.lineTo(x, band(x) + 9);
      for (let x = xb; x >= xa; x -= 6) g.lineTo(x, band(x) + 14);
      g.fill();
      g.fillStyle = rgb(blend(COPE.mid, BR[1], 0.35));
      g.beginPath();
      for (let x = xa; x <= xb; x += 6) g.lineTo(x, band(x));
      for (let x = xb; x >= xa; x -= 6) g.lineTo(x, band(x) + 9);
      g.fill();
      seg(g, 'rgba(255,240,214,.3)', 1, Array.from({ length: Math.ceil((xb - xa) / 6) + 1 }, (_, k) => [xa + k * 6, band(xa + k * 6) + 0.6]));
      for (let x = Math.ceil(xa / 46) * 46; x < xb; x += 46) seg(g, rgb(COPE.seam, 0.5), 0.8, [[x, band(x) + 1], [x, band(x) + 8]]);
    }
  }
  if (foot > WATER_Y - 30) wetBand(g, xa, xb, foot + 6, Math.min(40, (WATER_Y - y0) * 0.3));
  // A drain mouth in a tall wall, its stain down the brick. `dry`: Area 13's base past the cage (clockart.js), not a drain.
  if (WATER_Y - y0 > 160 && !p.dry) {
    const r = seeded(p.x0 + 5);
    for (let x = xa + 90 + r() * 120; x < xb - 60; x += 260 + r() * 260) {
      const y = y0 + 60 + r() * Math.min(120, WATER_Y - y0 - 140);
      g.fillStyle = vgrad(g, y, WATER_Y, [[0, 'rgba(70,84,40,.45)'], [1, 'rgba(70,84,40,0)']]);
      g.fillRect(x - 8, y, 16, WATER_Y - y);
      ell(g, rgb(blend(BR[1], COPE.dark, 0.5)), x, y, 14, 14);
      ell(g, '#0a0604', x + 0.6, y + 0.8, 10.5, 10.5);
      seg(g, 'rgba(255,226,186,.22)', 1.2, Array.from({ length: 7 }, (_, k) => [x + Math.cos(Math.PI * 1.15 + k * 0.12) * 13.5, y + Math.sin(Math.PI * 1.15 + k * 0.12) * 13.5]));
    }
  }
  // Warm at the top where the lamps reach, dark going down.
  bandsUnder(g, at, xa, xb, '255,222,176', [[0, 40, 0.07], [0, 100, 0.05]]);
  bandsUnder(g, at, xa, xb, '8,5,3', [[70, 600, 0.14], [160, 600, 0.18]]);
  deepShade(g, xa, xb, y0, foot + 6, '8,5,3', 0.5);
  trimTop(g, at, xa, xb);
  copeLip(g, at, xa, xb, p.x0);
  // Near the seam the cave's moss still creeps over the coping.
  if (p.u < 1) {
    g.globalAlpha = 1 - p.u;
    for (let x = xa + 20; x < xb - 40; x += 60 + h2(x, 3) * 80) cushion(g, [[x, at(x) + 1], [x + 20, at(x + 20)], [x + 44, at(x + 44) + 1]], x, CAVE_MOSS, 0.9);
    g.globalAlpha = 1;
  }
}
// The coping seen from above: pale slabs, their joints running back, grime at the back, worn where everyone walks, puddles.
export function brickTop(g, p) {
  const a = p.x0;
  const b = p.x1;
  const T = D;
  const r = seeded(a * 11 + b + 3);
  g.save();
  g.beginPath();
  g.rect(a, 0, b - a, T);
  g.clip();
  g.fillStyle = vgrad(g, 0, T, [[0, rgb(COPE.dark)], [0.4, rgb(COPE.mid)], [1, rgb(COPE.top)]]);
  g.fillRect(a, 0, b - a, T);
  for (let x = a - r() * 30; x < b; ) {
    const w = 34 + r() * 18;
    const t = r();
    g.fillStyle = t < 0.5 ? `rgba(60,50,38,${(0.08 + t * 0.2).toFixed(2)})` : `rgba(255,248,226,${((t - 0.5) * 0.18).toFixed(2)})`;
    g.fillRect(x, 0, w, T);
    seg(g, rgb(COPE.seam, 0.55), 1, [[x, 0], [x + 1.5, T]]);
    seg(g, 'rgba(255,250,236,.3)', 0.6, [[x + 1.2, 0], [x + 2.6, T]]);
    if (r() < 0.3) seg(g, 'rgba(50,40,30,.4)', 0.7, [[x + w * 0.3, T * 0.2], [x + w * 0.45, T * 0.5], [x + w * 0.4, T * 0.9]]);
    x += w;
  }
  // Worn and damp down the middle, never a stripe.
  for (let x = a + r() * 12; x < b; x += 14 + r() * 26) {
    if (vn(x / 60, 91) < 0.35) continue;
    ell(g, 'rgba(72,60,44,.32)', x, T / 2 + (r() - 0.5) * 8, 8 + r() * 18, 2 + r() * 2.4);
  }
  for (let i = 0; i < (b - a) / 150; i++) {
    const x = a + 20 + r() * (b - a - 40);
    const y = 8 + r() * (T - 16);
    const w = 8 + r() * 18;
    ell(g, 'rgba(40,36,24,.5)', x, y, w + 2, 3);
    ell(g, '#5d6448', x, y, w, 2.2);
    ell(g, 'rgba(240,244,220,.45)', x - w * 0.25, y - 0.7, w * 0.4, 0.6);
  }
  for (let i = 0; i < (b - a) / 40; i++) {
    const x = a + r() * (b - a);
    const y = r() * T;
    const w = 1.6 + r() * 2.6;
    ell(g, 'rgba(30,20,14,.4)', x + 0.6, y + 0.6, w, w * 0.6);
    ell(g, rgb(blend(BR[1], BR[3], r())), x, y, w, w * 0.55);
  }
  if (p.u < 1) {
    g.globalAlpha = (1 - p.u) * 0.9;
    for (let i = 0; i < (b - a) / 10; i++) ell(g, rgb(blend(CAVE_MOSS[0], CAVE_MOSS[1], r()), 0.8), a + r() * (b - a), r() * T * 0.6, 4 + r() * 10, 1.4 + r() * 2);
    g.globalAlpha = 1;
  }
  g.fillStyle = vgrad(g, 0, 10, [[0, 'rgba(14,10,6,.65)'], [1, 'rgba(14,10,6,0)']]);
  g.fillRect(a, 0, b - a, 10);
  g.fillStyle = vgrad(g, T - 7, T, [[0, 'rgba(255,246,220,0)'], [1, 'rgba(255,246,220,.3)']]);
  g.fillRect(a, T - 7, b - a, 7);
  g.restore();
}

// The drowned town's cut stone: courses of blocks, each chipped and weathered, moss on what juts.
// Area 14's Shade half uses it in her black stone, with no moss (`moss` false, drownway.js).
export function ashlar(...a) {
  finish(ashlarSteps(...a));
}
function* ashlarSteps(g, xa, xb, ya, yb, seed, P, moss = true) {
  g.fillStyle = rgb(P.seam);
  g.fillRect(xa, ya, xb - xa, yb - ya);
  const s = Math.abs(seed % 991);
  // Courses on one grid for the whole road (row heights by row, block widths by place), so joined pieces carry on unbroken. The ground
  // has settled under them: every course waves a little, together; each row's joints fall at places of their own; some blocks have
  // sagged, some have fallen out.
  const rowH = (row) => 18 + h2(row, 5) * 18;
  const wave = (x) => (vn(x / 260, 91) - 0.5) * 12 + (vn(x / 90, 92) - 0.5) * 3;
  let row = -80;
  let y = -2000;
  while (y + rowH(row) < ya - 20) y += rowH(row++);
  for (; y < yb + 20; y += rowH(row++)) {
    const h = rowH(row);
    const unit = 52 + h2(row, 6) * 30;
    const off = h2(row, 9) * unit;
    for (let k = Math.floor((xa - 100 - off) / unit); k * unit + off < xb + 100; k++) {
      const x0 = k * unit + off;
      const cut = x0 + 14 + h2(k, row * 13 + 1) * (unit - 28);
      for (const [x, w] of [[x0, cut - x0], [cut, x0 + unit - cut]]) {
        const v = h2(Math.round(x) * 3 + row, s + 2);
        if (v < 0.05 && y > ya + 30) {
          // Fallen out: a dark socket, a broken corner left in it.
          fillPts(g, rgb(P.seam, 0.9), [[x + 1, y + wave(x)], [x + w - 1, y + wave(x + w)], [x + w - 1, y + h + wave(x + w)], [x + 1, y + h + wave(x)]]);
          fillPts(g, rgb(P.dark), [[x + 2, y + h - 6 + wave(x)], [x + w * 0.4, y + h - 3 + wave(x)], [x + 3, y + h - 1 + wave(x)]]);
          continue;
        }
        const drop = v > 0.05 && v < 0.1 ? 3 : 0;
        const big = vn(x / 170 + row * 0.1, s + 3);
        const base = blend(blend(P.dark, P.mid, 0.2 + 0.75 * big), v > 0.85 ? P.lit : P.seam, v > 0.85 ? 0.2 : v < 0.16 ? 0.28 : 0);
        const j = (q) => (h2(Math.round(x) + q, row * 7 + 3) - 0.5) * 3.4;
        const W = (px, py) => [px, py + wave(px) + drop];
        const pts = [W(x + 2 + j(1), y + 2 + j(2)), W(x + w / 2, y + 1.5 + j(3)), W(x + w - 2 + j(4), y + 2 + j(5)), W(x + w - 1.5 + j(6), y + h / 2), W(x + w - 2 + j(7), y + h - 2 + j(8)), W(x + w / 2, y + h - 1.5 + j(9)), W(x + 2 + j(10), y + h - 2 + j(11)), W(x + 1.5 + j(12), y + h / 2)];
        const yy = y + wave(x + w / 2) + drop;
        fillPts(g, vgrad(g, yy, yy + h, [[0, rgb(blend(base, P.lit, 0.3))], [0.4, rgb(base)], [1, rgb(blend(base, P.seam, 0.38))]]), pts);
        seg(g, rgb(P.sun, 0.18), 1, [pts[0], pts[1], pts[2]]);
        seg(g, rgb(P.seam, drop ? 0.6 : 0.35), drop ? 2.4 : 1.2, drop ? [pts[0], pts[1], pts[2]] : [pts[4], pts[5], pts[6]]);
        if (v < 0.3 && w > 20) seg(g, rgb(P.seam, 0.6), 0.9, [W(x + w * 0.4, y + 2), W(x + w * 0.46, y + h * 0.5), W(x + w * 0.38, y + h - 3)]);
        if (v > 0.55 && v < 0.7) ell(g, rgb(P.seam, 0.45), x + w * 0.6, yy + h * 0.55, 2.4, 1.6);
        if (moss && h2(Math.round(x) + row * 11, s + 5) < 0.3 && w > 16) cushion(g, [W(x + 3, y + 2.5), W(x + w / 2, y + 1.5), W(x + w - 3, y + 2.5)], x + row, CAVE_MOSS, 0.6, 0.3);
      }
    }
    yield;
  }
}
// Light that follows a top line down a face, in soft bands (never a box that starts at one piece's top, so joined pieces agree).
function bandsUnder(g, at, xa, xb, col, steps) {
  for (const [d0, d1, a] of steps) {
    g.fillStyle = `rgba(${col},${a})`;
    g.beginPath();
    for (let x = xa; x <= xb + 4; x += 4) g.lineTo(x, at(x) + d0);
    for (let x = xb + 4; x >= xa; x -= 4) g.lineTo(x, at(x) + d1);
    g.fill();
  }
}
const deepShade = (g, xa, xb, ya, yb, col, a) => {
  g.fillStyle = vgrad(g, WATER_Y - 240, WATER_Y + 40, [[0, `rgba(${col},0)`], [1, `rgba(${col},${a})`]]);
  g.fillRect(xa, ya, xb - xa, yb - ya);
};
function* ruinFace(g, p, xa, xb, foot) {
  const at = (x) => Yp(p, x);
  const y0 = Math.min(p.y, p.y + p.rp);
  yield* ashlarSteps(g, xa, xb, y0 - 12, foot + 6, 7, ASH);
  // The cave has had it a long time: broad stains of damp and moss over the courses.
  for (let x = Math.floor(xa / 60) * 60; x < xb; x += 60) glow(g, h2(x, 61) < 0.5 ? '8,14,10' : '60,90,40', x + h2(x, 62) * 40, at(x) + 40 + h2(x, 63) * 160, 50 + h2(x, 64) * 60, 0.3, 70);
  const r = seeded(p.x0 + 19);
  // Roots and ivy of his down the old wall.
  for (let x = xa + 30 + r() * 60; x < xb - 30; x += 90 + r() * 170) {
    const y = at(x) + 6;
    const len = 30 + r() * 90;
    const bend = (r() - 0.5) * 22;
    curve(g, 'rgba(6,4,2,.4)', 3, x + 1.4, y + 1, x + bend * 0.3 + 1.4, y + len * 0.6, x + bend + 1.4, y + len);
    curve(g, '#3d2f20', 1.4 + r() * 1.4, x, y, x + bend * 0.3, y + len * 0.6, x + bend, y + len);
    for (let t = 0.1; t < 1; t += 0.12) if (r() < 0.6) ell(g, rgb(blend(CAVE_MOSS[0], CAVE_MOSS[2], r() * 0.7)), x + bend * t * t + (r() - 0.5) * 6, y + len * t, 2.6, 1.6, r() * 3);
  }
  if (foot > WATER_Y - 30) wetBand(g, xa, xb, foot + 6);
  bandsUnder(g, at, xa, xb, '255,236,190', [[0, 40, 0.06], [0, 90, 0.04]]);
  bandsUnder(g, at, xa, xb, '3,7,8', [[60, 400, 0.18], [130, 400, 0.22]]);
  deepShade(g, xa, xb, y0, foot + 6, '3,7,8', 0.6);
  trimTop(g, at, xa, xb);
  lip(g, at, xa, xb, 'mossy', p.x0, { k: 0.9 });
}
// Flagstones from above, moss in every joint, thick at the back.
function flagTop(g, p) {
  const a = p.x0;
  const b = p.x1;
  const T = D;
  const r = seeded(a * 5 + b + 1);
  g.save();
  g.beginPath();
  g.moveTo(a, T);
  for (let x = a; x <= b; x += 5) g.lineTo(x, 0.4 + 2 * vn(x / 17, 81));
  g.lineTo(b, T);
  g.closePath();
  g.clip();
  g.fillStyle = rgb(blend(CAVE_MOSS[0], [20, 30, 18], 0.4));
  g.fillRect(a, 0, b - a, T);
  for (let row = 0; row < 2; row++) {
    const y0 = row * (T / 2);
    for (let x = a - r() * 30; x < b; ) {
      const w = 24 + r() * 30;
      const j = () => (r() - 0.5) * 2.4;
      const tone = blend(ASH.mid, ASH.lit, 0.2 + r() * 0.6 + row * 0.1);
      fillPts(g, rgb(tone), [[x + 1.4 + j(), y0 + 1.2 + j()], [x + w - 1.4 + j(), y0 + 1.2 + j()], [x + w - 1.4 + j(), y0 + T / 2 - 1.2 + j()], [x + 1.4 + j(), y0 + T / 2 - 1.2 + j()]]);
      seg(g, rgb(ASH.sun, 0.35), 0.8, [[x + 2, y0 + T / 2 - 1.6], [x + w - 2, y0 + T / 2 - 1.6]]);
      if (r() < 0.25) seg(g, rgb(ASH.seam, 0.5), 0.7, [[x + w * 0.3, y0 + 2], [x + w * 0.5, y0 + T / 4], [x + w * 0.45, y0 + T / 2 - 2]]);
      x += w;
    }
  }
  for (let i = 0; i < (b - a) / 6; i++) {
    const y = r() ** 2 * T * 0.8;
    ell(g, rgb(blend(CAVE_MOSS[0], CAVE_MOSS[1], r()), 0.75), a + r() * (b - a), y, 4 + r() * 9, 1.2 + r() * 1.8);
  }
  for (let x = a + r() * 14; x < b; x += 16 + r() * 28) if (vn(x / 60, 91) > 0.4) ell(g, 'rgba(40,40,30,.4)', x, T / 2 + (r() - 0.5) * 8, 8 + r() * 16, 1.6 + r() * 2);
  g.fillStyle = vgrad(g, 0, 9, [[0, 'rgba(6,14,8,.6)'], [1, 'rgba(6,14,8,0)']]);
  g.fillRect(a, 0, b - a, 9);
  g.fillStyle = vgrad(g, T - 8, T, [[0, 'rgba(255,244,200,0)'], [1, 'rgba(255,244,200,.2)']]);
  g.fillRect(a, T - 8, b - a, 8);
  g.restore();
}

// What holds the two fallen columns up (Nov 29, Adrian: they floated): the third column still standing under their joint, a pier of
// broken rock under each end, rubble and a sunken drum in the water between. Art only: the gaps at both banks stay open.
const COLS_FEET = [[1012, 1140], [1156, 1322], [1332, 1460]];
// A standing drum of the town's column, broken top and foot, a little off true. bot: its foot; lean in radians.
function drum(g, x, top, bot, rad, lean, seed) {
  const h = bot - top;
  g.save();
  g.translate(x, bot);
  g.rotate(lean);
  const pts = [];
  for (let u = -rad; u <= rad; u += rad / 5) pts.push([u, -h + (vn(u / 7 + seed, 61) - 0.5) * 9]);
  for (let u = rad; u >= -rad; u -= rad / 5) pts.push([u * 1.04, (vn(u / 6 + seed, 62) - 0.5) * 5]);
  fillPts(g, hgrad(g, -rad, rad, [[0, '#2f2e27'], [0.4, '#615c4d'], [0.72, '#968d76'], [1, '#4b473d']]), pts);
  g.save();
  g.beginPath();
  pts.forEach(([u, v], i) => (i ? g.lineTo(u, v) : g.moveTo(u, v)));
  g.closePath();
  g.clip();
  for (let k = 1; k < 7; k++) {
    const u = -rad * Math.cos((k * Math.PI) / 7);
    const w = (v) => u * (1 + 0.04 * (v / h)) + (vn(v / 23 + k * 3 + seed, 66) - 0.5) * 2.2;
    const line = (dx) => Array.from({ length: 7 }, (_, i) => [w(-h - 6 + (i / 6) * (h + 12)) + dx, -h - 6 + (i / 6) * (h + 12)]);
    seg(g, `rgba(28,26,20,${(0.18 + 0.2 * vn(k + seed, 67)).toFixed(2)})`, 1.5, line(0));
    seg(g, 'rgba(232,222,190,.12)', 0.9, line(1.7));
  }
  g.fillStyle = vgrad(g, -h * 0.55, 4, [[0, 'rgba(14,22,14,0)'], [1, 'rgba(14,22,14,.55)']]);
  g.fillRect(-rad - 4, -h * 0.55, rad * 2 + 8, h * 0.55 + 8);
  const mx = (vn(seed * 2.3, 68) - 0.5) * rad;
  g.fillStyle = vgrad(g, -h, 0, [[0, 'rgba(70,100,44,.4)'], [1, 'rgba(70,100,44,0)']]);
  g.beginPath();
  g.moveTo(mx - 5, -h - 4);
  g.quadraticCurveTo(mx - 7, -h * 0.4, mx - 1, 0);
  g.quadraticCurveTo(mx + 5, -h * 0.5, mx + 6, -h - 4);
  g.fill();
  g.restore();
  ell(g, '#7d755f', 0, -h + 3, rad - 3, 3.4);
  ell(g, 'rgba(36,32,24,.55)', -2, -h + 3.6, rad * 0.55, 2);
  g.restore();
}
// A broken block of the town's stone, tipped.
function chunk(g, x, y, w, h, ang, seed) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  const j = (k) => (vn(k * 1.7 + seed, 65) - 0.5) * 6;
  const a = w / 2;
  const b = h / 2;
  const pts = [[-a + j(1), -b + 2], [-a * 0.3, -b + j(2) * 0.4], [a - 3, -b + j(3) * 0.5], [a + j(4), -b * 0.2], [a - 2 + j(5), b], [a * 0.1, b + j(6) * 0.6], [-a + 3, b - 1], [-a + j(7), b * 0.1]];
  fillPts(g, vgrad(g, -b, b, [[0, '#8f876f'], [0.35, '#6d6755'], [1, '#2e2c25']]), pts);
  fillPts(g, 'rgba(6,8,6,.35)', [pts[6], pts[7], pts[0], [-a * 0.55, -b * 0.3], [-a * 0.6, b - 1]]);
  seg(g, 'rgba(226,216,182,.22)', 1, [pts[0], pts[1], pts[2]]);
  seg(g, 'rgba(20,18,14,.45)', 1.2, [[a * 0.2, -b + 1], [a * 0.05, 0], [a * 0.2, b * 0.6]]);
  g.restore();
}
const colWreck = () =>
  baked('skcolwreck', [960, 284, 550, 232], function* (g) {
    const r = seeded(517);
    const rock = (x, y, w, h) => crag(g, x, y, w, h, RC, r, { moss: 0.6, mossC: CAVE_MOSS });
    // Under the joint: the third column, still up in three slipped drums, its foot buried in what came down around it.
    drum(g, 1243, 424, 506, 30, -0.02, 1);
    drum(g, 1235, 368, 427, 25, 0.07, 2);
    drum(g, 1245, 318, 371, 22, -0.06, 3);
    chunk(g, 1239, 312, 78, 20, 0.04, 4);
    ell(g, 'rgba(4,6,4,.5)', 1241, 307, 30, 4);
    yield;
    rock(1286, 456, 72, 70);
    rock(1199, 466, 88, 62);
    chunk(g, 1214, 425, 52, 22, -0.95, 5);
    rock(1262, 486, 60, 44);
    yield;
    // Under the left end: rock heaped on rock, a slab wedged up to the column's belly.
    rock(1078, 466, 112, 80);
    rock(1052, 428, 72, 56);
    rock(1072, 399, 50, 34);
    chunk(g, 1062, 381, 56, 19, -0.358, 11);
    rock(1115, 486, 52, 36);
    chunk(g, 1104, 438, 40, 24, 0.7, 12);
    yield;
    // Under the right end: one great block of the cave's own stone, a short drum standing askew on it.
    rock(1404, 462, 98, 92);
    drum(g, 1396, 372, 428, 21, 0.13, 13);
    chunk(g, 1399, 374, 50, 19, 0.358, 14);
    rock(1368, 482, 58, 42);
    rock(1438, 484, 42, 34);
    for (const [x, y] of [[1061, 371], [1399, 364]]) ell(g, 'rgba(4,6,4,.45)', x, y + 2, 22, 4);
    yield;
    // A drum gone over into the water, and small stuff breaking it.
    chunk(g, 1152, 476, 46, 22, -0.32, 7);
    for (const [x, y, w] of [[1030, 482, 21], [1126, 478, 14], [1172, 486, 17], [1238, 490, 21], [1312, 482, 15], [1338, 490, 12], [1424, 482, 18]]) boulder(g, x, y, w, r);
    chunk(g, 1316, 468, 40, 19, 0.28, 8);
    // Moss over what's flat, threads off the capital.
    cushion(g, [[1202, 306], [1216, 303], [1230, 306]], 41, CAVE_MOSS, 0.8, 0.4);
    cushion(g, [[1252, 306], [1266, 306], [1278, 311]], 42, CAVE_MOSS, 0.7, 0.4);
    for (const [x, y, len] of [[1205, 320, 26], [1212, 321, 13], [1272, 322, 34], [1046, 392, 18], [1416, 386, 24]]) curve(g, rgb(CAVE_MOSS[0], 0.85), 0.9, x, y, x + (r() - 0.5) * 4, y + len * 0.5, x + (r() - 0.5) * 6, y + len);
    // Dark and wet toward the water, so the columns stay the bright line.
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = vgrad(g, 300, 482, [[0, 'rgba(6,14,12,.04)'], [0.65, 'rgba(6,14,12,.14)'], [1, 'rgba(6,16,12,.55)']]);
    g.fillRect(960, 284, 550, 232);
    g.globalCompositeOperation = 'source-over';
  });

// A column of the town lying across the gap: a drum seen from the side, fluted, its joints curving round it, broken at both ends.
function colArt(pl) {
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  const yL = pl.y;
  const yR = pl.y + (pl.ramp ?? 0);
  const R = 17;
  return baked(`skcol${x0}`, [x0 - 30, Math.min(yL, yR) - 24, pl.w + 60, Math.abs(yR - yL) + 2 * R + 60], (g) => {
    const r = seeded(x0);
    const ang = Math.atan2(yR - yL, x1 - x0);
    const len = Math.hypot(x1 - x0, yR - yL);
    g.save();
    g.translate(x0, yL + R);
    g.rotate(ang);
    const eL = (v) => 3 + (vn(v / 5 + 3, x0 % 50) - 0.5) * 12;
    const eR = (v) => len - 3 - (vn(v / 5 + 7, x0 % 50) - 0.5) * 12;
    const out = [];
    for (let u = eL(-R); u <= eR(-R); u += 8) out.push([u, -R + (vn(u / 9, 4) - 0.5) * 0.8]);
    for (let v = -R; v <= R; v += 3) out.push([eR(v), v]);
    for (let u = eR(R); u >= eL(R); u -= 8) out.push([u, R]);
    for (let v = R; v >= -R; v -= 3) out.push([eL(v), v]);
    fillPts(g, vgrad(g, -R, R, [[0, '#e6dec7'], [0.22, '#cbc2a7'], [0.6, '#8d8573'], [1, '#433f35']]), out);
    g.save();
    g.beginPath();
    out.forEach(([u, v], i) => (i ? g.lineTo(u, v) : g.moveTo(u, v)));
    g.closePath();
    g.clip();
    for (let k = 1; k < 12; k++) {
      const v = -R * Math.cos((k * Math.PI) / 12);
      seg(g, `rgba(40,36,28,${(0.12 + 0.16 * (k / 12)).toFixed(2)})`, 1.4, [[0, v], [len, v]]);
      seg(g, `rgba(255,248,226,${(0.2 * (1 - k / 12)).toFixed(2)})`, 0.8, [[0, v + 1.6], [len, v + 1.6]]);
    }
    for (let u = 50 + r() * 30; u < len - 30; u += 64 + r() * 30) {
      g.strokeStyle = 'rgba(36,32,24,.5)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(u, -R);
      g.quadraticCurveTo(u + 6, 0, u, R);
      g.stroke();
      g.strokeStyle = 'rgba(255,246,220,.25)';
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(u + 1.8, -R + 2);
      g.quadraticCurveTo(u + 7.6, 0, u + 1.8, R - 2);
      g.stroke();
    }
    for (let i = 0; i < len / 40; i++) ell(g, r() < 0.5 ? 'rgba(60,70,40,.26)' : 'rgba(40,34,26,.22)', r() * len, (r() - 0.2) * R * 1.2, 10 + r() * 18, 0.9 + r() * 0.8);
    g.fillStyle = vgrad(g, 0, R, [[0, 'rgba(6,8,6,0)'], [1, 'rgba(6,8,6,.5)']]);
    g.fillRect(-10, 0, len + 20, R + 2);
    g.restore();
    // Broken ends: the drum's cross-section, rough inside, flutes notched round its rim.
    for (const [u, d] of [[eL(0), -1], [eR(0), 1]]) {
      ell(g, '#9f977f', u + d * 1, 0, 5.5, R - 1);
      ell(g, 'rgba(60,54,42,.5)', u + d * 2, 2, 3.4, R * 0.7);
      for (let k = 0; k < 7; k++) ell(g, '#5c564a', u + d * 4.4 * Math.cos((k / 6) * Math.PI - Math.PI / 2) * 0.2 + d * 4, -R + 2 + (k / 6) * (2 * R - 4), 1.2, 1.4);
    }
    g.restore();
    // Moss along its top, threads hanging off its belly.
    const top = [];
    for (let x = x0 + 26; x <= x1 - 30; x += 8) top.push([x, yL + ((yR - yL) * (x - x0)) / (x1 - x0) + 1]);
    for (let i = 0; i + 6 < top.length; i += 10 + Math.floor(r() * 6)) if (r() < 0.75) cushion(g, top.slice(i, i + 6 + Math.floor(r() * 5)), x0 + i, CAVE_MOSS, 0.85, 0.3);
    for (let x = x0 + 20; x < x1 - 20; x += 12 + r() * 30) {
      const y = yL + ((yR - yL) * (x - x0)) / (x1 - x0) + 2 * R - 3;
      curve(g, rgb(CAVE_MOSS[0], 0.8), 0.9, x, y, x + (r() - 0.5) * 3, y + 6, x + (r() - 0.5) * 5, y + 8 + r() * 16);
    }
  });
}

// A squared timber: ink edge, then the wood.
function bar(g, col, w, x0, y0, x1, y1) {
  seg(g, '#0d0b09', w + 2, [[x0, y0], [x1, y1]]);
  seg(g, col, w, [[x0, y0], [x1, y1]]);
}
// ---------- The boulder run's old house (Nov 29, Adrian: the pockets floated like windows; make it one long house, long abandoned,
// joined to where the boulders come from) ----------
// One long hall of the drowned town built up the slope in three bays, each a step higher, on the walkway's back plane: rough coursed
// stone on a plinth of big blocks that follows the ground, quoins, a string course, lime render hanging on in sheets, the roof's stone
// slates seen from above, holed in the low bay and gone to bare rafters over the top one, a chimney, boarded windows, two arched windows
// whose sills are the pockets you hop into, and at the top the store's doorway, its door off its hinge, the heap of boulders inside.
// His roots and ivy over all of it, moss on every ledge. Every shape mine, unseen.
const HOUSE = { x0: 2938, x1: 3902 };
const slopeAt = (x) => (x < 3300 ? 420 - (110 * (x - 2900)) / 400 : x < 3700 ? 310 - (110 * (x - 3300)) / 400 : 200);
// [left, right, eave]: each bay's wall top.
const BAYS = [
  [HOUSE.x0, 3262, 214],
  [3248, 3582, 120],
  [3568, HOUSE.x1, 58],
];
const SLATE = { seam: [18, 20, 24], dark: [40, 46, 52], mid: [66, 74, 80], lit: [104, 112, 116] };
const DOOR = { x: SOURCE.x, w: 34, top: SOURCE.y - 92 };
// An opening's path: jambs from the sill, a round head of radius r springing at `spring`.
function openPath(g, cx, r, spring, sill) {
  g.beginPath();
  g.moveTo(cx - r, sill);
  g.lineTo(cx - r, spring);
  g.arc(cx, spring, r, Math.PI, 0);
  g.lineTo(cx + r, sill);
  g.closePath();
}
// A ring of voussoirs and stone jambs round an opening.
function stoneSurround(g, cx, r, spring, sill, seed) {
  const n = 9;
  const p = (q, t) => [cx + Math.cos(t) * q, spring + Math.sin(t) * q];
  for (let k = 0; k < n; k++) {
    const a0 = Math.PI + (k / n) * Math.PI + 0.015;
    const a1 = Math.PI + ((k + 1) / n) * Math.PI - 0.015;
    const ro = r + 14 + (k === (n - 1) / 2 ? 5 : 0);
    fillPts(g, rgb(ASH.seam), [p(r - 1, a0 - 0.02), p(ro + 1, a0 - 0.02), p(ro + 1, a1 + 0.02), p(r - 1, a1 + 0.02)]);
    fillPts(g, rgb(blend(ASH.mid, ASH.lit, 0.3 + h2(k, seed) * 0.5)), [p(r, a0), p(ro, a0), p(ro, a1), p(r, a1)]);
    seg(g, rgb(ASH.sun, 0.35), 0.9, [p(ro - 0.5, a0 + 0.04), p(ro - 0.5, a1 - 0.04)]);
  }
  for (const d of [-1, 1]) for (let y = spring; y < sill; y += 14) {
    const h = Math.min(13, sill - y);
    const w = 12 + (Math.round(y / 14) % 2) * 5;
    fillPts(g, rgb(ASH.seam), [[cx + d * (r - 1), y], [cx + d * (r + w + 1), y], [cx + d * (r + w + 1), y + h], [cx + d * (r - 1), y + h]]);
    fillPts(g, rgb(blend(ASH.mid, ASH.lit, 0.25 + h2(y, seed + d) * 0.5)), [[cx + d * r, y + 0.8], [cx + d * (r + w), y + 0.8], [cx + d * (r + w), y + h - 0.6], [cx + d * r, y + h - 0.6]]);
  }
}
// A dark opening with its inside: the far wall in shadow, a beam end, a slit of light from a hole in the roof.
function darkInside(g, cx, r, spring, sill, seed) {
  g.save();
  openPath(g, cx, r, spring, sill);
  g.clip();
  g.fillStyle = vgrad(g, spring - r, sill, [[0, '#050605'], [0.6, '#0c0f0c'], [1, '#141812']]);
  g.fillRect(cx - r - 2, spring - r - 2, 2 * r + 4, sill - spring + r + 4);
  // The inner reveal: the wall's thickness, lit on the far side.
  fillPts(g, 'rgba(70,72,62,.55)', [[cx + r - 7, spring - r * 0.6], [cx + r, spring - r * 0.9], [cx + r, sill], [cx + r - 7, sill - 4]]);
  const r2 = seeded(seed);
  g.fillStyle = 'rgba(170,190,160,.08)';
  g.beginPath();
  const lx = cx - r * 0.2 + r2() * r * 0.4;
  g.moveTo(lx, spring - r);
  g.lineTo(lx + 6, spring - r);
  g.lineTo(lx + 16, sill);
  g.lineTo(lx + 2, sill);
  g.fill();
  g.restore();
}
// A window boarded up: a dark square under a sagging lintel, three planks nailed across, one hanging.
function boarded(g, cx, top, w, h, seed) {
  const r = seeded(seed);
  fillPts(g, '#070807', [[cx - w / 2, top], [cx + w / 2, top + 2], [cx + w / 2, top + h], [cx - w / 2, top + h]]);
  fillPts(g, rgb(ASH.seam), [[cx - w / 2 - 6, top - 9], [cx + w / 2 + 6, top - 6], [cx + w / 2 + 6, top + 1], [cx - w / 2 - 6, top - 1]]);
  fillPts(g, rgb(blend(ASH.mid, ASH.lit, 0.4)), [[cx - w / 2 - 5, top - 8], [cx + w / 2 + 5, top - 5.6], [cx + w / 2 + 5, top], [cx - w / 2 - 5, top - 2]]);
  seg(g, 'rgba(20,16,12,.6)', 1, [[cx + 2, top - 7], [cx - 1, top - 1]]);
  fillPts(g, rgb(blend(ASH.mid, ASH.lit, 0.3)), [[cx - w / 2 - 4, top + h], [cx + w / 2 + 4, top + h], [cx + w / 2 + 3, top + h + 6], [cx - w / 2 - 3, top + h + 6]]);
  for (let k = 0; k < 3; k++) {
    const y = top + 6 + k * (h / 3);
    const tilt = (r() - 0.5) * 8 + (k === 2 ? 10 : 0);
    g.save();
    g.translate(cx, y);
    g.rotate((tilt * Math.PI) / 180);
    fillPts(g, '#1a1208', [[-w / 2 - 6, -4], [w / 2 + 6, -4], [w / 2 + 6, 5], [-w / 2 - 6, 5]]);
    fillPts(g, rgb(blend([86, 62, 40], [120, 92, 62], r())), [[-w / 2 - 5, -3], [w / 2 + 5, -3], [w / 2 + 5, 4], [-w / 2 - 5, 4]]);
    seg(g, 'rgba(255,226,180,.2)', 0.8, [[-w / 2 - 4, -2.4], [w / 2 + 4, -2.4]]);
    for (let x = -w / 2; x < w / 2; x += 9 + r() * 6) seg(g, 'rgba(20,12,6,.5)', 0.7, [[x, -2], [x + 5, 3]]);
    for (const x of [-w / 2 - 2, w / 2 + 2]) ell(g, '#2a2620', x, 0, 1.2, 1.2);
    g.restore();
  }
}
// A bay's roof seen from above: stone slates in courses from the eave back to the ridge, moss in their laps; `hole` [x0, x1] fallen in
// (rafters and the dark under them), `bare` all gone to its timbers.
function roof(g, a, b, eave, seed, o = {}) {
  const ridge = eave - 46;
  const r = seeded(seed);
  const out = [[a - 10, eave + 3], [b + 10, eave + 3], [b - 4, ridge], [a + 4, ridge]];
  // Under it, the dark of the house where the slates are gone.
  if (o.bare || o.hole) {
    const [h0, h1] = o.bare ? [a, b] : o.hole;
    g.save();
    fillPts(g, '#000', [[h0, eave + 2], [h1, eave + 2], [h1 - 2, ridge + 2], [h0 + 2, ridge + 2]]);
    g.clip();
    ashlar(g, h0 - 10, h1 + 10, ridge - 10, eave + 10, seed + 5, PAL(ASH, [8, 10, 9], 0.72), false);
    g.fillStyle = vgrad(g, ridge, eave, [[0, 'rgba(4,5,4,.2)'], [1, 'rgba(4,5,4,.7)']]);
    g.fillRect(h0 - 10, ridge - 10, h1 - h0 + 20, eave - ridge + 20);
    g.restore();
    // Rafters going back, purlins across, one broken and hanging.
    for (let x = h0 + 10; x < h1 - 4; x += 22) {
      const brk = h2(x, seed) < 0.25;
      bar(g, '#6a5038', 4.4, x, eave + 2, x + 2, brk ? mix(eave, ridge, 0.45) : ridge);
      seg(g, 'rgba(255,226,180,.22)', 1, [[x - 1, eave + 1], [x + 1, brk ? mix(eave, ridge, 0.45) : ridge]]);
      if (brk) bar(g, '#6a5038', 3.6, x + 2, mix(eave, ridge, 0.45), x + 9, mix(eave, ridge, 0.45) + 18);
    }
    for (const t of [0.35, 0.75]) bar(g, '#7a5c40', 3.6, h0 + 2, mix(eave, ridge, t), h1 - 2, mix(eave, ridge, t) + (h2(t * 10, seed) - 0.5) * 6);
    // The wall plate along the eave, still there.
    bar(g, '#5e4632', 5, h0, eave + 1, h1, eave + 1);
  }
  g.save();
  g.beginPath();
  out.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
  g.clip();
  const rows = 4;
  for (let k = rows - 1; k >= 0; k--) {
    const y0 = mix(eave + 3, ridge, k / rows);
    const y1 = mix(eave + 3, ridge, (k + 1) / rows) - 1;
    const h = y0 - y1;
    // The course above throws its shade down over this one's top.
    g.fillStyle = 'rgba(6,8,10,.55)';
    g.fillRect(a - 12, y1 - 1, b - a + 24, 4);
    for (let x = a - 12 + (k % 2) * 11; x < b + 12; x += 21 + r() * 7) {
      const w = 19 + r() * 7;
      if (o.bare) continue;
      if (o.hole && x + w > o.hole[0] - (k > 3 ? 8 : 0) && x < o.hole[1] + (k < 2 ? 10 : 0) && r() < 0.92) continue;
      if (r() < 0.04) continue;
      const v = vn(x / 70 + k * 0.3, seed);
      const c = blend(blend(SLATE.dark, SLATE.lit, 0.1 + v * 0.55), CAVE_MOSS[0], r() < 0.3 ? 0.45 : 0.08);
      const sag = Math.sin(((x - a) / (b - a)) * Math.PI) * 3;
      const tail = (px, py) => [px, py + sag];
      const out2 = [tail(x, y1 + 0.6), tail(x + w, y1 + 0.6), tail(x + w, y0 - 2.5), tail(x + w - 2, y0 + 1.2), tail(x + w / 2, y0 + 2.2), tail(x + 2, y0 + 1.2), tail(x, y0 - 2.5)];
      fillPts(g, 'rgba(4,5,6,.7)', out2.map(([px, py]) => [px + 1.2, py + 2]));
      fillPts(g, vgrad(g, y1 + sag, y0 + sag + 2, [[0, rgb(blend(c, SLATE.lit, 0.2))], [0.7, rgb(c)], [1, rgb(blend(c, SLATE.seam, 0.4))]]), out2);
      seg(g, 'rgba(230,236,226,.18)', 0.8, [out2[6], out2[5], out2[4], out2[3], out2[2]]);
      if (h > 4 && r() < 0.25) seg(g, 'rgba(10,12,10,.5)', 0.8, [[x + w * 0.4, y0 + sag], [x + w * 0.55, y1 + sag + 1]]);
    }
  }
  // Moss thick in the laps and along the eave, lit toward the ridge.
  for (let i = 0; i < (b - a) / 9; i++) {
    const x = a + r() * (b - a);
    if (o.bare || (o.hole && x > o.hole[0] - 6 && x < o.hole[1] + 6)) continue;
    const t = r() ** 1.6;
    ell(g, rgb(blend(CAVE_MOSS[0], CAVE_MOSS[2], r() * 0.6), 0.75), x, mix(eave + 1, ridge, t), 5 + r() * 12, 1.4 + r() * 2);
  }
  g.fillStyle = vgrad(g, ridge, eave + 3, [[0, 'rgba(255,240,206,.08)'], [0.7, 'rgba(0,0,0,0)'], [1, 'rgba(4,6,4,.4)']]);
  g.fillRect(a - 12, ridge, b - a + 24, eave - ridge + 4);
  g.restore();
  // The ridge's capping stones and the eave's broken edge.
  if (!o.bare) {
    for (let x = a + 4; x < b - 4; x += 16) {
      if (o.hole && x > o.hole[0] && x < o.hole[1]) continue;
      fillPts(g, rgb(SLATE.seam), [[x - 1, ridge + 2], [x + 17, ridge + 2], [x + 15, ridge - 5], [x + 1, ridge - 5]]);
      fillPts(g, rgb(blend(SLATE.mid, SLATE.lit, h2(x, seed) * 0.6)), [[x, ridge + 1], [x + 16, ridge + 1], [x + 14, ridge - 4], [x + 2, ridge - 4]]);
    }
    cushion(g, Array.from({ length: 9 }, (_, i) => [mix(a + 10, b - 10, i / 8), ridge - 4 + (h2(i, seed) - 0.5) * 3]), seed + 3, CAVE_MOSS, 0.9);
  }
  // Ferns out of the gutter, threads of moss off the eave.
  for (let x = a + 10 + r() * 30; x < b - 10; x += 26 + r() * 40) curve(g, rgb(CAVE_MOSS[0], 0.85), 1, x, eave + 3, x + (r() - 0.5) * 4, eave + 10, x + (r() - 0.5) * 6, eave + 12 + r() * 22);
}
// One bay's wall: coursed stone clipped to the bay (its top a little broken), plinth, string course, quoins, render, damp.
function* bayWall(g, [a, b, eave], i) {
  const r = seeded(7300 + i);
  const top = (x) => eave + (vn(x / 30, 40 + i) - 0.5) * 3;
  const foot = (x) => slopeAt(x) + 14;
  const out = [];
  for (let x = a; x <= b; x += 8) out.push([x, top(x)]);
  for (let x = b; x >= a; x -= 8) out.push([x, foot(x)]);
  // Its shade on what's behind and its thickness past the right end, the end wall seen going back.
  fillPts(g, rgb(blend(ASH.seam, ASH.dark, 0.25)), [[b, top(b)], [b + 12, top(b) - 6], [b + 12, foot(b) - 4], [b, foot(b)]]);
  g.save();
  fillPts(g, '#000', out);
  g.clip();
  yield* ashlarSteps(g, a - 20, b + 20, eave - 20, foot(a) + 10, 7310 + i * 13, ASH);
  // The plinth: big blocks stepping with the ground.
  for (let x = a; x < b; x += 46 + r() * 18) {
    const w = 44 + r() * 18;
    const y = Math.min(foot(x), foot(x + w)) - 30;
    fillPts(g, rgb(ASH.seam), [[x, y - 1], [x + w, y - 1], [x + w, foot(x + w) + 4], [x, foot(x) + 4]]);
    fillPts(g, vgrad(g, y, y + 30, [[0, rgb(blend(ASH.mid, ASH.lit, 0.35))], [1, rgb(ASH.dark)]]), [[x + 1, y], [x + w - 1, y], [x + w - 1, foot(x + w) + 4], [x + 1, foot(x) + 4]]);
    seg(g, rgb(ASH.sun, 0.3), 1, [[x + 2, y + 1], [x + w - 2, y + 1]]);
  }
  // The string course under the eave, broken in places.
  for (let x = a; x < b; x += 30) {
    if (h2(x, i + 70) < 0.12) continue;
    fillPts(g, rgb(ASH.seam), [[x, top(x) + 15], [x + 30, top(x + 30) + 15], [x + 30, top(x + 30) + 24], [x, top(x) + 24]]);
    fillPts(g, vgrad(g, top(x) + 15, top(x) + 23, [[0, rgb(ASH.lit)], [1, rgb(ASH.dark)]]), [[x + 0.6, top(x) + 15.6], [x + 29.4, top(x + 30) + 15.6], [x + 29.4, top(x + 30) + 23], [x + 0.6, top(x) + 23]]);
  }
  // Lime render hanging on in ragged sheets.
  for (let n = 0; n < 2; n++) {
    const cx = a + 60 + r() * (b - a - 120);
    const cy = eave + 50 + r() * 60;
    const pts = Array.from({ length: 20 }, (_, k) => {
      const t = (k / 20) * Math.PI * 2;
      const q = 0.6 + 0.6 * vn(k * 0.7 + cx, 77);
      return [cx + Math.cos(t) * 40 * q, cy + Math.sin(t) * 24 * q];
    });
    fillPts(g, 'rgba(10,8,6,.3)', pts.map(([x, y]) => [x - 1, y + 2]));
    fillPts(g, rgb([150, 142, 120], 0.55), pts);
    seg(g, 'rgba(255,244,220,.15)', 0.8, pts.slice(11, 18));
  }
  // Damp rising from the ground, dark at the foot; soot and green streaks down from the eave.
  g.fillStyle = 'rgba(8,14,10,.5)';
  g.beginPath();
  for (let x = a; x <= b; x += 8) g.lineTo(x, foot(x) - 40 - 26 * vn(x / 40, 81 + i));
  g.lineTo(b, foot(b) + 4);
  g.lineTo(a, foot(a) + 4);
  g.fill();
  for (let x = a + r() * 30; x < b; x += 30 + r() * 50) {
    const len = 30 + r() * 80;
    g.fillStyle = vgrad(g, eave, eave + len, [[0, r() < 0.5 ? 'rgba(60,84,36,.4)' : 'rgba(14,12,10,.35)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(x, eave, 5 + r() * 8, len);
  }
  // Light from the lamp at the top and the right; the low end in shade.
  g.fillStyle = hgrad(g, a, b, [[0, 'rgba(4,8,6,.35)'], [0.5, 'rgba(4,8,6,.1)'], [1, 'rgba(255,230,190,.04)']]);
  g.fillRect(a - 20, eave - 20, b - a + 40, 600);
  g.restore();
  // Quoins at each end: long and short stones in turn.
  for (const [x, d] of [[a, 1], [b, -1]]) {
    for (let y = eave + 2, k = 0; y < foot(x) - 26; y += 17, k++) {
      const w = k % 2 ? 16 : 28;
      fillPts(g, rgb(ASH.seam), [[x, y], [x + d * (w + 1), y], [x + d * (w + 1), y + 16], [x, y + 16]]);
      fillPts(g, vgrad(g, y, y + 16, [[0, rgb(blend(ASH.mid, ASH.lit, 0.28 + h2(k, x) * 0.15))], [1, rgb(blend(ASH.dark, ASH.mid, 0.6))]]), [[x + d * 0.6, y + 0.8], [x + d * w, y + 0.8], [x + d * w, y + 15.2], [x + d * 0.6, y + 15.2]]);
      seg(g, rgb(ASH.sun, 0.2), 0.9, [[x + d, y + 1.2], [x + d * (w - 1), y + 1.2]]);
    }
  }
  // Moss along the string course and the plinth's top.
  for (let x = a + 10; x < b - 10; x += 22 + r() * 30) if (r() < 0.7) cushion(g, [[x, top(x) + 15], [x + 10, top(x + 10) + 14], [x + 20, top(x + 20) + 15]], x + i, CAVE_MOSS, 0.7);
}
// A crack down a wall, its two sides a little out of line.
function crack(g, pts) {
  seg(g, 'rgba(6,6,4,.75)', 2.2, pts);
  seg(g, 'rgba(230,220,190,.18)', 0.8, pts.map(([x, y]) => [x + 1.6, y + 0.6]));
}
// His roots over the house and ivy up it.
function overgrowth(g) {
  const r = seeded(7399);
  for (const [x, y0, len] of [[2990, 200, 210], [3236, 110, 220], [3380, 108, 160], [3560, 50, 200], [3700, 40, 130], [3872, 52, 160]]) {
    const bend = (r() - 0.5) * 40;
    curve(g, 'rgba(4,4,2,.4)', 6, x + 2, y0, x + bend * 0.4 + 2, y0 + len * 0.5, x + bend + 2, y0 + len);
    curve(g, '#3a2c1d', 3 + r() * 2.4, x, y0, x + bend * 0.4, y0 + len * 0.5, x + bend, y0 + len);
    curve(g, 'rgba(255,220,170,.14)', 1, x - 1, y0, x + bend * 0.4 - 1, y0 + len * 0.5, x + bend - 1, y0 + len);
    for (let t = 0.1; t < 1; t += 0.09) {
      const px = x + bend * t * t + (r() - 0.5) * 10;
      const py = y0 + len * t;
      ell(g, rgb(blend(CAVE_MOSS[0], CAVE_MOSS[2], r() * 0.8)), px, py, 3 + r() * 2.4, 2 + r(), r() * 3);
    }
  }
}
const houseArt = (part) =>
  baked(`skhouse${part}`, part ? [3240, -30, HOUSE.x1 - 3240 + 30, 360] : [HOUSE.x0 - 30, 110, 3270 - HOUSE.x0 + 30, 340], function* (g) {
    const bays = part ? [1, 2] : [0, 1];
    for (const i of bays) {
      const bay = BAYS[i];
      // The roof first, so the next bay's wall stands over its end.
      roof(g, bay[0], bay[1], bay[2], 7350 + i, i === 0 ? { hole: [3070, 3170] } : i === 2 ? { bare: true } : {});
      yield;
      yield* bayWall(g, bay, i);
      yield;
    }
    if (!part) {
      // The low bay: its arched window (the first pocket's sill), two boarded, a long crack.
      darkInside(g, 3055, 26, 278, 320, 1);
      stoneSurround(g, 3055, 26, 278, 320, 31);
      boarded(g, 3168, 250, 34, 40, 33);
      boarded(g, 2980, 250, 26, 36, 34);
      crack(g, [[3110, 226], [3104, 250], [3116, 272], [3109, 300], [3118, 330]]);
      // The low corner fallen: blocks tumbled down the slope at its foot.
      const r = seeded(7381);
      for (let n = 0; n < 9; n++) chunk(g, HOUSE.x0 - 10 + r() * 50, slopeAt(HOUSE.x0) + 4 - r() * 18, 18 + r() * 16, 10 + r() * 8, (r() - 0.5) * 1.2, n + 40);
    } else {
      // The middle bay: its arched window (the second pocket), a boarded one, the chimney.
      darkInside(g, 3445, 26, 173, 215, 2);
      stoneSurround(g, 3445, 26, 173, 215, 41);
      boarded(g, 3320, 150, 30, 40, 43);
      boarded(g, 3530, 140, 28, 38, 44);
      const cx = 3500;
      fillPts(g, rgb(ASH.seam), [[cx - 17, 76], [cx + 17, 76], [cx + 16, 10], [cx - 15, 14]]);
      g.save();
      fillPts(g, '#000', [[cx - 16, 76], [cx + 16, 76], [cx + 15, 11], [cx - 14, 15]]);
      g.clip();
      ashlar(g, cx - 20, cx + 20, 0, 80, 7391, ASH);
      g.fillStyle = hgrad(g, cx - 16, cx + 16, [[0, 'rgba(4,6,4,.5)'], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(4,6,4,.35)']]);
      g.fillRect(cx - 20, 0, 40, 80);
      g.restore();
      fillPts(g, rgb(ASH.lit), [[cx - 19, 14], [cx + 19, 10], [cx + 19, 4], [cx - 19, 8]]);
      cushion(g, [[cx - 16, 6], [cx - 4, 2], [cx + 10, 3]], 7392, CAVE_MOSS, 0.8);
      crack(g, [[3360, 128], [3372, 150], [3366, 176], [3380, 200], [3372, 232]]);
      // The top bay: the store's doorway, its leaf off the top hinge and leaning, the heap of boulders inside (drawn live).
      fillPts(g, '#050605', [[DOOR.x - DOOR.w, SOURCE.y + 2], [DOOR.x - DOOR.w, DOOR.top + DOOR.w], [DOOR.x, DOOR.top - 2], [DOOR.x + DOOR.w, DOOR.top + DOOR.w], [DOOR.x + DOOR.w, SOURCE.y + 2]]);
      g.save();
      openPath(g, DOOR.x, DOOR.w, DOOR.top + DOOR.w, SOURCE.y + 2);
      g.clip();
      g.fillStyle = vgrad(g, DOOR.top, SOURCE.y, [[0, '#040504'], [1, '#121410']]);
      g.fillRect(DOOR.x - DOOR.w, DOOR.top - 4, 2 * DOOR.w, SOURCE.y - DOOR.top + 8);
      g.restore();
      stoneSurround(g, DOOR.x, DOOR.w, DOOR.top + DOOR.w, SOURCE.y + 1, 51);
      // The leaf: planks on two ledges, leaning on the jamb to the left, its top hinge torn out.
      g.save();
      g.translate(DOOR.x - DOOR.w - 22, SOURCE.y + 1);
      g.rotate(-0.16);
      fillPts(g, '#160e06', [[-1, 1], [27, 1], [27, -84], [-1, -84]]);
      for (let k = 0; k < 4; k++) fillPts(g, rgb(blend([70, 50, 32], [104, 78, 50], h2(k, 52))), [[k * 6.5, 0], [k * 6.5 + 6, 0], [k * 6.5 + 6, -82 + k], [k * 6.5, -83 + k]]);
      for (const y of [-16, -62]) bar(g, '#2a2620', 3, 0, y, 26, y - 2);
      g.restore();
      bar(g, '#2a2620', 3, DOOR.x - DOOR.w + 2, DOOR.top + 40, DOOR.x - DOOR.w + 12, DOOR.top + 42);
      crack(g, [[3640, 70], [3648, 96], [3640, 120], [3652, 150], [3646, 190]]);
      // Its upper end: the end wall broken back to a ragged crest over the cave's rock.
      const r = seeded(7393);
      for (let n = 0; n < 7; n++) chunk(g, HOUSE.x1 - 20 + r() * 24, 196 - r() * 10, 14 + r() * 14, 9 + r() * 7, (r() - 0.5) * 1, n + 60);
    }
    yield;
    overgrowth(g);
  });
// The house, behind the slope; the heap in the store's door rocks before each boulder comes out (sunkrun.js camp `n`).
function drawHouse(g, vx, camp, now, l, right) {
  onPlane(g, vx, DZ, () => {
    if (l < 3300) put(g, houseArt(0));
    if (right > 3220) put(g, houseArt(1));
  });
  if (right > SOURCE.x - 120 && l < SOURCE.x + 120) drawSource(g, vx, camp, now);
}

// ---------- The hatchery's cliff and the hidden cave's mouth (Nov 30, Adrian: "make it look more natural, that cave doesn't look like a
// cave at all") ----------
// One buttress of the cave's rock behind the hatchery floor, out of the water and up into the roof's dark, built of crags (Area 9's
// masses) stacked so each one's top takes the light and the moss and the next one down hides its foot: no grid of blocks, no stepped
// outline. The shelf and the lip jut out of it as ledges (piecesOf `hang`), and the hidden cave opens in it over the lip: a brow hanging
// over the mouth with stone teeth and roots, the tunnel going back into the dark and turning, its blue light coming from round the bend
// onto the tunnel's floor and walls. Mine, unseen.
const CLIFF = { x0: 3900, x1: 4660, top: -150, foot: 490 };
const MOUTH = { x: HOLE.x + 4, foot: HOLE.y + 1, w: 62, h: 96 };
// The ledges jutting from it (sunkmap.js FLOORS 'shelf' and 'hole'): [x0, x1, y].
const LEDGES = [[4400, 4510, 220], [4290, 4390, 140]];
// How far out the mass reaches at height y, each side: steep and lumpy, broadening to the water ([y, x], top last).
const LEFT = [[490, 3918], [440, 3946], [400, 3982], [350, 4026], [300, 4074], [250, 4124], [200, 4170], [150, 4204], [100, 4226], [40, 4242], [-60, 4256], [-150, 4262]];
const RIGHT = [[490, 4642], [440, 4620], [400, 4606], [340, 4594], [280, 4578], [230, 4562], [180, 4540], [130, 4516], [80, 4498], [20, 4486], [-60, 4478], [-150, 4474]];
function edgeAt(E, y, s) {
  let i = 0;
  while (i < E.length - 2 && y < E[i + 1][0]) i++;
  const [ya, xa] = E[i];
  const [yb, xb] = E[i + 1];
  return mix(xa, xb, clamp01((y - ya) / (yb - ya))) + (vn(y / 46, s) - 0.5) * 34 + (vn(y / 13, s + 1) - 0.5) * 9;
}
const cliffArt = () =>
  baked('skcliff', [CLIFF.x0, CLIFF.top, CLIFF.x1 - CLIFF.x0, CLIFF.foot - CLIFF.top], function* (g) {
    const r = seeded(4601);
    const L = (y) => edgeAt(LEFT, y, 501);
    const R = (y) => edgeAt(RIGHT, y, 511);
    // The mass's dark body, a little inside where its crags stand, so they make the outline.
    const body = [];
    for (let y = CLIFF.foot; y >= CLIFF.top; y -= 10) body.push([L(y) + 30, y]);
    for (let y = CLIFF.top; y <= CLIFF.foot; y += 10) body.push([R(y) - 30, y]);
    fillPts(g, rgb(RC.seam), body);
    // Crags strewn over it, a few big ones among many smaller, never in rows; the higher first so each one lower hides the feet of
    // those over it. A little darker than the floors' rock, so the ledges stand off it.
    const P = PAL(RC, [16, 22, 22], 0.22);
    const list = [];
    for (let y = CLIFF.top + 10; y < CLIFF.foot; y += 56) {
      for (let x = CLIFF.x0; x < CLIFF.x1; x += 70) {
        const cy = y + r() * 56;
        const cx = x + r() * 70;
        const s = 0.6 + r() ** 3 * 1.9;
        if (cx > L(cy) + 10 && cx < R(cy) - 10) list.push([cx, cy, s, r()]);
      }
    }
    // Its two flanks, so the outline is all crags.
    for (let y = CLIFF.top + 20; y < CLIFF.foot; y += 26 + r() * 22) for (const x of [L(y) + 22, R(y) - 22]) list.push([x + (r() - 0.5) * 16, y, 0.55 + r() * 0.6, r()]);
    list.sort((a, b) => a[1] - b[1]);
    for (const [x, y, s, v] of list) {
      crag(g, x, y, (64 + v * 40) * s, (42 + v * 22) * s, P, r, { moss: y > 0 ? 0.45 : 0.1, mossC: CAVE_MOSS, lit: 0.4 + v * 0.6 });
      yield;
    }
    // Light: its left in shade, the face round the mouth lit cold; wet and dark toward the water.
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = hgrad(g, CLIFF.x0, CLIFF.x1, [[0, 'rgba(3,6,6,.6)'], [0.32, 'rgba(3,6,6,.2)'], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(3,6,6,.42)']]);
    g.fillRect(CLIFF.x0, CLIFF.top, CLIFF.x1 - CLIFF.x0, CLIFF.foot - CLIFF.top);
    g.fillStyle = vgrad(g, 240, CLIFF.foot, [[0, 'rgba(4,10,8,0)'], [1, 'rgba(4,10,8,.62)']]);
    g.fillRect(CLIFF.x0, 240, CLIFF.x1 - CLIFF.x0, CLIFF.foot - 240);
    // Under each ledge, its shade on the rock it comes out of.
    for (const [x0, x1, y] of LEDGES) {
      glow(g, '2,5,5', (x0 + x1) / 2 - 4, y + 50, (x1 - x0) * 0.8, 0.85, 70);
      glow(g, '2,5,5', (x0 + x1) / 2, y + 24, (x1 - x0) * 0.6, 0.6, 30);
    }
    glow(g, '120,200,235', MOUTH.x + 8, MOUTH.foot - 14, 190, 0.2, 170);
    g.globalCompositeOperation = 'source-over';
    // A boulder of it under each ledge, the ledge's tapered rock coming down onto it: it grows out of the cliff, it doesn't hang.
    for (const [x0, x1, y] of LEDGES) {
      crag(g, x0 + 10, y + 64, 54, 70, P, r, { lit: 0.3 });
      crag(g, (x0 + x1) / 2 + 4, y + 82, (x1 - x0) * 1.2, 86, RC, r, { moss: 0.8, mossC: CAVE_MOSS, lit: 0.5 });
    }
    caveMouth(g, r);
    // Where it meets the water: wet rock, fallen blocks at both feet.
    for (const [x, y, w, h] of [[3950, 470, 52, 30], [3994, 462, 32, 22], [4602, 470, 50, 30], [4572, 464, 30, 20], [3976, 478, 22, 14], [4626, 478, 20, 12]]) crag(g, x, y, w, h, RC, r, { moss: 0.5, mossC: CAVE_MOSS });
    // Up into the roof's dark: no top to it.
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = vgrad(g, CLIFF.top, 0, [[0, '#000'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(CLIFF.x0, CLIFF.top, CLIFF.x1 - CLIFF.x0, -CLIFF.top);
    g.globalCompositeOperation = 'source-over';
  });
// The mouth: its outline, the tunnel going back inside it, then the jambs and the brow over its edges.
function caveMouth(g, r) {
  const { x: cx, foot: fy, w, h } = MOUTH;
  // The left jamb leaning in, the brow lower on the left, the right jamb bulging; the floor line at the foot.
  const rim = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const a = Math.PI * (1 - t);
    const k = 1 + (vn(i * 0.9, 611) - 0.5) * 0.22;
    rim.push([cx + Math.cos(a) * w * k * (t < 0.5 ? 0.92 : 1.04), fy - Math.sin(a) ** 0.7 * h * k * (0.84 + 0.16 * t)]);
  }
  const open = [...rim, [cx + w * 1.04, fy + 2], [cx - w * 0.92, fy + 2]];
  // Where the tunnel turns, low and right; its light comes from round there.
  const vp = [cx + 14, fy - 20];
  const toward = (pts, s, j) => pts.map(([x, y], i) => [vp[0] + (x - vp[0]) * s + (vn(i * 1.3, j) - 0.5) * 6, vp[1] + (y - vp[1]) * s + (vn(i * 1.7, j + 1) - 0.5) * 4]);
  g.save();
  fillPts(g, '#2a302f', open);
  g.clip();
  // The tunnel's rock closing in, darker the further in; the floor's own band at the foot of each.
  [[0.74, [18, 23, 23]], [0.52, [10, 14, 15]], [0.32, [5, 8, 9]]].forEach(([s, c], k) => fillPts(g, rgb(c), toward(open, s, 620 + k * 3)));
  const floor = [[cx - w * 0.95, fy + 3], [cx + w * 1.06, fy + 3], [vp[0] + 16, vp[1] + 9], [vp[0] - 12, vp[1] + 9]];
  fillPts(g, vgrad(g, vp[1] + 8, fy + 3, [[0, '#4a7a86'], [0.35, '#24443c'], [1, '#1c2c1c']]), floor);
  for (let k = 0; k < 7; k++) {
    const t = r();
    const y = mix(vp[1] + 10, fy, t);
    ell(g, rgb(blend([40, 62, 40], [90, 150, 160], 1 - t), 0.8), mix(vp[0], cx, t) + (r() - 0.5) * w * t * 1.6, y, 2 + t * 4, 0.8 + t * 1.2);
  }
  // The bend: a glow round the corner, half hidden by a spur of the tunnel's left wall.
  glow(g, '150,214,240', vp[0] + 8, vp[1] - 4, 30, 0.95, 24);
  glow(g, '90,170,210', vp[0] + 4, vp[1], w * 1.1, 0.4, h * 0.6);
  const spur = [[cx - w, fy - h * 0.7], [vp[0] - 14, vp[1] - 18], [vp[0] - 4, vp[1] - 6], [vp[0] - 10, vp[1] + 8], [cx - w, fy - 6]];
  fillPts(g, '#0b1012', spur);
  seg(g, 'rgba(150,214,240,.28)', 1, [spur[2], spur[3]]);
  // Crystals on the floor by the bend, catching it.
  for (const [x, hh, lean] of [[vp[0] + 2, 9, -2], [vp[0] + 6, 13, 1], [vp[0] + 11, 7, 3], [vp[0] - 3, 5, -3]]) {
    fillPts(g, 'rgba(176,230,250,.85)', [[x - 2, vp[1] + 9], [x + lean, vp[1] + 9 - hh], [x + 2, vp[1] + 9]]);
    seg(g, 'rgba(240,252,255,.8)', 0.6, [[x + 0.5, vp[1] + 8], [x + lean + 0.3, vp[1] + 10 - hh]]);
  }
  // Glowworms hanging from the tunnel's roof.
  for (let k = 0; k < 9; k++) {
    const x = cx - w * 0.6 + r() * w * 1.4;
    const top = fy - h * (0.62 + r() * 0.2);
    const len = 6 + r() * 22;
    seg(g, 'rgba(180,230,250,.3)', 0.6, [[x, top], [x, top + len]]);
    ell(g, '#dff6ff', x, top + len, 1.1, 1.1);
  }
  // The rock's thickness round the opening, in shade.
  g.strokeStyle = 'rgba(2,4,4,.75)';
  g.lineWidth = 12;
  g.lineJoin = 'round';
  g.beginPath();
  rim.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  g.restore();
  // The jambs: a crag each side over the opening's edge, so it isn't one clean arch.
  crag(g, cx - w - 8, fy - h * 0.42, 44, h * 0.92, RC, r, { moss: 0.6, mossC: CAVE_MOSS });
  crag(g, cx + w + 12, fy - h * 0.3, 40, h * 0.66, RC, r, { moss: 0.6, mossC: CAVE_MOSS });
  // The brow, hanging over the mouth: one big crag, moss on it, teeth and roots off its underside.
  const top = fy - h;
  crag(g, cx - 4, top - 12, w * 2.5, 50, RC, r, { moss: 1, mossC: CAVE_MOSS, mossK: 1.3 });
  for (const [dx, sw, sh] of [[-30, 6, 20], [-12, 3.6, 9], [14, 7, 27], [33, 3, 8]]) spike(g, cx + dx, top - 2, sw, sh, 0.45, [20, 24, 24]);
  for (let k = 0; k < 6; k++) {
    const x = cx - w * 0.8 + k * w * 0.3 + (r() - 0.5) * 10;
    const len = 14 + r() * (k === 1 ? 50 : 26);
    curve(g, '#2b2418', 1 + r() * 1.4, x, top - 4, x + (r() - 0.5) * 8, top + len * 0.5, x + (r() - 0.5) * 12, top + len);
    if (r() < 0.6) curve(g, rgb(CAVE_MOSS[0], 0.85), 1, x + 3, top - 2, x + 4, top + len * 0.3, x + 2 + (r() - 0.5) * 6, top + len * 0.45);
  }
  // Its light out over the jambs' feet and the rock under the lip.
  g.globalCompositeOperation = 'source-atop';
  glow(g, '120,200,235', cx + 6, fy - 4, w * 1.9, 0.22, 40);
  g.globalCompositeOperation = 'source-over';
}

// ---------- The statue the head comes off (Nov 29, Adrian: it should come from above) ----------
// A king of the drowned town in the round-headed way, standing on a plinth at the back of the floor before the curve: robed, a sword
// held point down, his crown's circlet on the head; the neck cracked through. The head is drawn live on his shoulders (drawHead) until
// it goes.
const STATUE = { x: HEAD.x, foot: HEAD.y, neck: HEAD.perch };
const statueArt = () =>
  baked('skstatue', [STATUE.x - 70, STATUE.neck - 10, 140, STATUE.foot - STATUE.neck + 16], (g) => {
    const { x, foot, neck } = STATUE;
    const S = (c) => rgb(blend(ASH.mid, ASH.lit, c));
    // The plinth: two steps of big blocks, an old inscription worn to marks, moss on its treads.
    for (const [w, h, y] of [[62, 12, foot - 12], [50, 22, foot - 34]]) {
      fillPts(g, rgb(ASH.seam), [[x - w - 1, y + h + 1], [x - w - 1, y - 1], [x + w + 1, y - 1], [x + w + 1, y + h + 1]]);
      fillPts(g, vgrad(g, y, y + h, [[0, S(0.5)], [1, rgb(ASH.dark)]]), [[x - w, y + h], [x - w, y], [x + w, y], [x + w, y + h]]);
      seg(g, rgb(ASH.sun, 0.4), 1, [[x - w + 1, y + 1], [x + w - 1, y + 1]]);
      cushion(g, [[x - w + 4, y], [x - w + 18, y - 2], [x - w + 30, y]], w, CAVE_MOSS, 0.8);
    }
    for (let k = 0; k < 7; k++) seg(g, 'rgba(30,28,22,.55)', 1, [[x - 30 + k * 9, foot - 26], [x - 27 + k * 9, foot - 20]]);
    // The robe, falling in folds from the shoulders to the plinth, a cloak over it.
    const sh = neck + 8;
    const base = foot - 34;
    const robe = [[x - 30, sh + 6], [x - 36, sh + 40], [x - 40, base], [x + 40, base], [x + 36, sh + 40], [x + 30, sh + 6], [x + 14, sh - 2], [x - 14, sh - 2]];
    fillPts(g, rgb(ASH.seam), robe.map(([px, py]) => [px + (px < x ? -1.4 : 1.4), py + (py < sh + 10 ? -1.4 : 0)]));
    fillPts(g, hgrad(g, x - 40, x + 40, [[0, rgb(ASH.dark)], [0.45, S(0.45)], [0.75, S(0.8)], [1, rgb(ASH.mid)]]), robe);
    for (let k = -3; k <= 3; k++) {
      const fx = x + k * 10;
      seg(g, 'rgba(30,28,22,.45)', 1.6, [[fx * 0.7 + x * 0.3, sh + 30], [fx + k * 1.5, base - 2]]);
      seg(g, 'rgba(240,230,200,.2)', 0.9, [[fx * 0.7 + x * 0.3 + 2.4, sh + 32], [fx + k * 1.5 + 2.4, base - 3]]);
    }
    // Arms: hands folded on the sword's pommel, the blade down his front to the plinth.
    fillPts(g, rgb(ASH.seam), [[x - 5, sh + 34], [x + 5, sh + 34], [x + 3, base - 1], [x - 3, base - 1]]);
    fillPts(g, vgrad(g, sh + 34, base, [[0, S(0.85)], [1, S(0.35)]]), [[x - 4, sh + 36], [x + 4, sh + 36], [x + 2.4, base - 2], [x - 2.4, base - 2]]);
    fillPts(g, S(0.6), [[x - 14, sh + 32], [x + 14, sh + 32], [x + 14, sh + 37], [x - 14, sh + 37]]);
    for (const d of [-1, 1]) {
      curve(g, rgb(ASH.seam), 11, x + d * 30, sh + 8, x + d * 30, sh + 24, x + d * 9, sh + 26);
      curve(g, S(0.55 + d * 0.15), 8.6, x + d * 30, sh + 8, x + d * 30, sh + 24, x + d * 9, sh + 26);
    }
    ell(g, S(0.7), x, sh + 25, 9, 6);
    ell(g, S(0.95), x - 2, sh + 23, 4, 2);
    // The neck: a short cracked stump on the shoulders, the break's raw face pale.
    fillPts(g, rgb(ASH.seam), [[x - 11, sh + 1], [x - 10, neck - 4], [x + 10, neck - 2], [x + 11, sh + 1]]);
    fillPts(g, S(0.5), [[x - 10, sh], [x - 9, neck - 3], [x + 9, neck - 1], [x + 10, sh]]);
    fillPts(g, S(1), [[x - 9, neck - 3], [x - 2, neck - 6], [x + 4, neck - 2], [x + 9, neck - 1], [x + 3, neck + 1]]);
    // Age: moss over the shoulders and in the folds, a crack down the robe, his roots round the plinth.
    cushion(g, [[x - 32, sh + 8], [x - 22, sh - 1], [x - 10, sh - 1]], 5501, CAVE_MOSS, 1);
    cushion(g, [[x + 12, sh], [x + 24, sh + 2], [x + 31, sh + 8]], 5502, CAVE_MOSS, 0.7);
    seg(g, 'rgba(10,10,6,.6)', 1.6, [[x + 20, sh + 14], [x + 24, sh + 40], [x + 18, sh + 60], [x + 26, base - 4]]);
    for (const [a, b] of [[x - 60, x - 30], [x + 34, x + 62]]) {
      curve(g, 'rgba(4,4,2,.4)', 5, a, foot - 2, (a + b) / 2, foot - 20, b, foot - 34);
      curve(g, '#3a2c1d', 2.6, a, foot - 3, (a + b) / 2, foot - 21, b, foot - 35);
    }
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = vgrad(g, neck, foot, [[0, 'rgba(255,240,206,.05)'], [1, 'rgba(4,8,6,.4)']]);
    g.fillRect(x - 70, neck - 10, 140, foot - neck + 16);
    g.globalCompositeOperation = 'source-over';
  });

const pileStone = () =>
  sprite('sk-pile', [-18, -34, 36, 36], (g) => {
    g.fillStyle = vgrad(g, -32, 0, [[0, '#7a7e6a'], [0.55, '#55594a'], [1, '#2a2d26']]);
    g.beginPath();
    g.arc(0, -16, 16, 0, Math.PI * 2);
    g.fill();
    cushion(g, [[-11, -26], [-2, -32], [8, -29]], 3, CAVE_MOSS, 0.6);
  });
// The heap in the store's doorway: stones stacked in the dark; the front one rocks before it comes loose, grit trickling.
function drawSource(g, vx, camp, now) {
  const n = camp?.sk?.n;
  const shake = n !== undefined && n < 18 ? Math.sin(now / 30) * (1 - n / 18) * 2.4 : 0;
  onPlane(g, vx, DZ, () => {
    g.save();
    g.beginPath();
    g.rect(SOURCE.x - 40, SOURCE.y - 90, 80, 92);
    g.clip();
    for (const [dx, dy, k] of [[-24, -2, 0.8], [22, -2, 0.85], [-12, -26, 0.75], [14, -24, 0.7], [0, -46, 0.65]]) {
      g.save();
      g.translate(SOURCE.x + dx, SOURCE.y + dy);
      g.scale(k, k);
      g.globalAlpha = 0.75;
      stamp(g, pileStone());
      g.restore();
    }
    g.restore();
    g.save();
    g.translate(SOURCE.x + shake, SOURCE.y);
    g.rotate(shake * 0.03);
    stamp(g, pileStone());
    g.restore();
    if (shake) {
      g.fillStyle = 'rgba(170,164,140,.7)';
      for (let i = 0; i < 6; i++) {
        const k = (now / 260 + i / 6) % 1;
        g.fillRect(SOURCE.x - 30 + i * 11, SOURCE.y - 60 + k * 58, 1.4, 2.6);
      }
    }
  });
}

// What the drains' walkways carry at their back: an iron rail (always at the back, docs/2.5d.md), bent and broken in places, and
// brick fallen from the vault.
export const railArt = (p) =>
  baked(`skrail${p.x0},${p.y}`, [p.x0 - 20, p.y - 60, p.w + 40, 80], (g) => {
    const r = seeded(p.x0 * 3 + 1);
    const at = (x) => Yp(p, x);
    const posts = [];
    for (let x = p.x0 + 14; x < p.x1 - 10; x += 40 + r() * 10) if (!p.busy(x)) posts.push([x, r()]);
    const gap = (i) => posts[i][1] < 0.12;
    for (let i = 0; i < posts.length; i++) {
      const [x, v] = posts[i];
      if (v < 0.06) continue;
      const lean = v > 0.9 ? 4 : 0;
      seg(g, '#1c1a17', 2.6, [[x, at(x) + 1], [x + lean, at(x) - 32]]);
      seg(g, 'rgba(255,226,190,.16)', 0.7, [[x + 0.8, at(x)], [x + 0.8 + lean, at(x) - 31]]);
      ell(g, '#2a2620', x + lean, at(x) - 33, 2.4, 1.6);
      if (i + 1 < posts.length && !gap(i) && !gap(i + 1)) {
        const [x2] = posts[i + 1];
        for (const [h, w] of [[31, 1.8], [17, 1.3]]) {
          const sag = v > 0.8 && h === 17 ? 6 : 1.4;
          g.strokeStyle = '#211e1a';
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(x + lean * (h / 32), at(x) - h);
          g.quadraticCurveTo((x + x2) / 2, (at(x) + at(x2)) / 2 - h + sag, x2, at(x2) - h);
          g.stroke();
        }
        if (r() < 0.4) seg(g, 'rgba(130,70,36,.45)', 1.2, [[x + 3, at(x) - 30], [x + 10, at(x) - 30]]);
      }
    }
    for (let x = p.x0 + 30 + r() * 80; x < p.x1 - 30; x += 160 + r() * 260) {
      if (p.busy(x)) continue;
      for (let k = 0; k < 4 + r() * 5; k++) {
        const bx = x + (r() - 0.5) * 30;
        // Dec 6 (Adrian: they floated on the back edge): down onto the walkway's top.
        const by = at(bx) + 6 + r() * 3;
        const w = 6 + r() * 5;
        g.save();
        g.translate(bx, by - 2);
        g.rotate((r() - 0.5) * 0.9);
        g.fillStyle = 'rgba(8,5,3,.4)';
        g.fillRect(-w / 2 + 1, -1, w, 5);
        g.fillStyle = rgb(blend(BR[1], BR[3], r()));
        g.fillRect(-w / 2, -2.6, w, 4.4);
        g.fillStyle = 'rgba(255,230,190,.25)';
        g.fillRect(-w / 2, -2.6, w, 1);
        g.restore();
      }
    }
  });

// ---------- The backdrop ----------
const BWT = 700;
const WZ = 92;
const RIB_Z = 50;
// A temple front of the drowned town sunk in the cave's rock to its waist, hazed into the wall (Adrian: a few ruins, not a city).
function facade(g, cx, base, P) {
  const stone = rgb(blend(P.mid, P.lit, 0.45));
  const dark = rgb(blend(P.seam, P.dark, 0.3));
  fillPts(g, dark, [[cx - 120, base], [cx - 120, base - 150], [cx + 120, base - 150], [cx + 120, base]]);
  for (let k = 0; k < 4; k++) {
    const x = cx - 90 + k * 60;
    const top = base - 170 - (k === 2 ? -40 : 0);
    g.fillStyle = hgrad(g, x - 11, x + 11, [[0, rgb(P.dark)], [0.6, stone], [1, rgb(P.mid)]]);
    g.fillRect(x - 11, top, 22, base - top);
    for (let f = -6; f <= 6; f += 4) seg(g, rgb(P.seam, 0.35), 1, [[x + f, top + 6], [x + f, base]]);
    fillPts(g, stone, [[x - 15, top], [x + 15, top], [x + 13, top + 8], [x - 13, top + 8]]);
  }
  fillPts(g, stone, [[cx - 130, base - 178], [cx + 40, base - 178], [cx + 52, base - 170], [cx + 30, base - 162], [cx - 130, base - 162]]);
  fillPts(g, stone, [[cx - 120, base - 178], [cx - 30, base - 230], [cx + 20, base - 204], [cx - 10, base - 178]]);
  g.fillStyle = '#05080a';
  g.beginPath();
  g.moveTo(cx - 22, base);
  g.lineTo(cx - 22, base - 70);
  g.arc(cx, base - 70, 22, Math.PI, 0);
  g.lineTo(cx + 22, base);
  g.fill();
  g.fillStyle = 'rgba(26,38,37,.42)';
  g.fillRect(cx - 140, base - 240, 280, 260);
}
function* caveWall(g, i, hide) {
  const x0 = i * BWT;
  const x1 = x0 + BWT;
  const P = hide ? WALL_HIDE : WALL_CAVE;
  const tone = hide ? [22, 36, 46] : [30, 42, 41];
  yield* slabsSteps(g, x0 - 2, x1 + 2, -560, 760, P, hide ? 555 : 515, { cw: 168, bh: 128, moss: 0.1, mossC: CAVE_MOSS.map((c) => blend(c, tone, 0.6)) });
  yield;
  if (!hide && h2(i, 77) < 0.42) facade(g, x0 + 170 + h2(i, 78) * 360, 330 + h2(i, 79) * 60, P);
  for (let x = Math.floor((x0 - 500) / 210) * 210; x < x1 + 500; x += 210) {
    const dark = h2(x, 6) < 0.5;
    glow(g, dark ? '2,6,7' : hide ? '110,140,160' : '120,138,124', x + (h2(x, 5) - 0.5) * 120, mix(-160, 420, h2(x, 7)), 120 + h2(x, 8) * 100, dark ? 0.6 : 0.1, 260);
  }
  g.fillStyle = vgrad(g, -300, 640, hide ? [[0, 'rgba(10,20,28,.35)'], [0.6, 'rgba(20,34,44,.42)'], [1, 'rgba(8,16,22,.6)']] : [[0, 'rgba(18,28,28,.3)'], [0.6, 'rgba(28,42,40,.4)'], [1, 'rgba(14,22,22,.55)']]);
  g.fillRect(x0 - 2, -560, BWT + 4, 1320);
  if (hide) {
    // The temple's face cut into the rock behind (Nov 28), then the haze over it again, lighter, so it stays back.
    yield;
    yield* templeWall(g, x0, x1, P, CAVE_MOSS.map((c) => blend(c, tone, 0.6)));
    g.fillStyle = vgrad(g, -300, 640, [[0, 'rgba(6,14,20,.4)'], [0.6, 'rgba(14,26,34,.3)'], [1, 'rgba(6,12,18,.5)']]);
    g.fillRect(x0 - 2, -560, BWT + 4, 1320);
    // Glowworm threads hanging off the dark.
    const r = seeded(i * 31 + 7);
    for (let n = 0; n < 30; n++) {
      const x = x0 + r() * BWT;
      const top = -200 + r() * 120;
      const len = 40 + r() * 170;
      seg(g, 'rgba(170,220,255,.14)', 0.8, [[x, top], [x, top + len]]);
      ell(g, 'rgba(200,238,255,.85)', x, top + len, 1.5, 1.5);
    }
  }
}
function* drainWall(g, i) {
  const x0 = i * BWT;
  const x1 = x0 + BWT;
  yield* brickSteps(g, x0 - 2, x1 + 2, -560, 760, 900 + i, { bw: 30, bh: 11, render: 0 });
  yield;
  // Bays: a deep arch between each pair of piers, some with a tunnel going on behind.
  for (let k = Math.floor((x0 - 240) / 233); k * 233 < x1 + 240; k++) {
    const cx = k * 233 + 116;
    const w = 84;
    const sp = 60 + h2(k, 3) * 30;
    g.fillStyle = 'rgba(10,6,4,.5)';
    g.beginPath();
    g.moveTo(cx - w, 760);
    g.lineTo(cx - w, sp + w);
    g.arc(cx, sp + w, w, Math.PI, 0);
    g.lineTo(cx + w, 760);
    g.fill();
    glow(g, '0,0,0', cx - w * 0.5, sp + w + 20, w * 0.9, 0.5, 120);
    g.strokeStyle = rgb(blend(COPE.mid, MORTAR, 0.55));
    g.lineWidth = 12;
    g.beginPath();
    g.arc(cx, sp + w, w + 5, Math.PI, 0);
    g.stroke();
    for (let a = Math.PI; a < Math.PI * 2; a += Math.PI / 9) seg(g, 'rgba(20,12,8,.6)', 1.4, [[cx + Math.cos(a) * (w - 1), sp + w + Math.sin(a) * (w - 1)], [cx + Math.cos(a) * (w + 11), sp + w + Math.sin(a) * (w + 11)]]);
    if (h2(k, 5) < 0.4) {
      g.fillStyle = '#050302';
      g.beginPath();
      g.moveTo(cx - 46, 480);
      g.lineTo(cx - 46, 410);
      g.arc(cx, 410, 46, Math.PI, 0);
      g.lineTo(cx + 46, 480);
      g.fill();
      glow(g, '120,104,70', cx + 6, 446, 22, 0.35, 16);
    }
  }
  yield;
  // Piers between: their stone quoins.
  for (let k = Math.floor((x0 - 240) / 233); k * 233 < x1 + 240; k++) {
    const px = k * 233;
    for (let y = -560, n = 0; y < 760; y += 22, n++) {
      const w = n % 2 ? 22 : 32;
      g.fillStyle = rgb(blend(BR[1], COPE.dark, 0.35 + h2(n, k) * 0.15));
      g.fillRect(px - w / 2, y + 1, w, 20);
    }
  }
  // The great pipes along the hall.
  for (const [y, rr] of [[150, 13], [196, 8]]) {
    g.fillStyle = vgrad(g, y - rr, y + rr, [[0, '#3c3229'], [0.35, '#5a4a3a'], [1, '#1d1712']]);
    g.fillRect(x0 - 2, y - rr, BWT + 4, rr * 2);
    for (let x = Math.ceil(x0 / 160) * 160; x < x1; x += 160) {
      g.fillStyle = '#2a221b';
      g.fillRect(x - 3, y - rr - 3, 6, rr * 2 + 6);
      g.fillStyle = vgrad(g, y, y + 70, [[0, 'rgba(120,64,30,.4)'], [1, 'rgba(120,64,30,0)']]);
      g.fillRect(x - 3, y + rr, 5, 70);
    }
  }
  g.fillStyle = vgrad(g, -300, 640, [[0, 'rgba(14,9,6,.78)'], [0.55, 'rgba(30,21,15,.66)'], [1, 'rgba(12,8,5,.76)']]);
  g.fillRect(x0 - 2, -560, BWT + 4, 1320);
}
const wallTile = (road, i) =>
  baked(`skwall${road.sunk.hidden ? 'h' : ''}${i}`, [i * BWT - 2, -560, BWT + 4, 1320], function* (g) {
    yield* byKind(g, road, [i * BWT - 2, -560, BWT + 4, 1320], (c, k) => (k === 'drain' ? drainWall(c, i) : caveWall(c, i, k === 'hide')));
    yield;
    soften(g, 1.6);
  }, sharp(0.75));

// Pillars at the middle depth: the cave's rock, the drains' brick piers springing into the vault.
const RIBS = [1300, 3020, 4700, 6080, 7240, 8420, 9050, 9930, 10620, 11700, 12560];
const HIDDEN_RIBS = [700, 1700, 2620, 3420, 4300, 5160, 5900];
const ribArt = (road, x) =>
  baked(`skrib${road.sunk.hidden ? 'h' : ''}${x}`, [x - 200, linesOf(road).roofAt(x) - 160, 400, WATER_Y + 220 - linesOf(road).roofAt(x)], function* (g) {
    const c = linesOf(road).roofAt(x) - 40;
    const kind = kindAt(road, x);
    if (kind === 'hide') templeColumn(g, x, c, WATER_Y + 200, HIDDEN_RIBS.indexOf(x));
    else if (kind === 'drain') {
      const w = 34;
      g.fillStyle = 'rgba(4,3,2,.4)';
      g.fillRect(x - w - 14, c, 2 * w + 28, WATER_Y + 200 - c);
      yield* brickSteps(g, x - w, x + w, c, WATER_Y + 200, x, { bw: 22, bh: 9, render: 0 });
      for (let y = c, n = 0; y < WATER_Y + 200; y += 20, n++) {
        const ww = n % 2 ? 14 : 22;
        for (const d of [-1, 1]) {
          g.fillStyle = rgb(blend(COPE.dark, BR[1], 0.45 + h2(n, x + d) * 0.3));
          g.fillRect(d < 0 ? x - w : x + w - ww, y + 1, ww, 18);
        }
      }
      // The vault's ribs springing off it.
      for (const d of [-1, 1]) {
        g.strokeStyle = rgb(COPE.dark);
        g.lineWidth = 16;
        g.beginPath();
        g.moveTo(x + d * w, c + 90);
        g.quadraticCurveTo(x + d * (w + 40), c + 10, x + d * (w + 130), c - 20);
        g.stroke();
      }
      g.fillStyle = hgrad(g, x - w, x + w, [[0, 'rgba(4,3,2,.55)'], [0.45, 'rgba(4,3,2,0)'], [0.8, 'rgba(255,220,170,.06)'], [1, 'rgba(4,3,2,.3)']]);
      g.fillRect(x - w, c, 2 * w, WATER_Y + 200 - c);
      wetBand(g, x - w, x + w, WATER_Y + 200);
    } else {
      const half = (y) => {
        const t = clamp01((y - c) / (WATER_Y - c));
        return (38 + h2(x, 1) * 16) * (1 + 1.6 * (1 - t) ** 4 + 0.9 * t ** 2.4);
      };
      const mid = (y) => x + 12 * Math.sin(y / 150 + x);
      const edge = (y, d) => mid(y) + d * (half(y) + (vn(y / 38, x + d) - 0.5) * 20 - 8);
      g.save();
      g.beginPath();
      for (let y = c - 120; y <= WATER_Y + 200; y += 6) g.lineTo(edge(y, 1), y);
      for (let y = WATER_Y + 200; y >= c - 120; y -= 6) g.lineTo(edge(y, -1), y);
      g.closePath();
      g.clip();
      yield* slabsSteps(g, x - 200, x + 200, c - 130, WATER_Y + 210, kind === 'hide' ? RIB_HIDE : RIB_CAVE, x, { cw: 66, bh: 78, moss: 0.14, mossC: CAVE_MOSS.map((q) => blend(q, [34, 46, 45], 0.5)) });
      g.filter = 'blur(9px)';
      const down = (f, w, col) => {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        for (let y = c - 130; y <= WATER_Y + 200; y += 10) g.lineTo(mid(y) + half(y) * f, y);
        g.stroke();
      };
      for (let k = 0; k < 4; k++) down(-1, 26 + k * 26, 'rgba(3,7,8,.3)');
      for (let k = 0; k < 2; k++) down(1.1, 18 + k * 14, 'rgba(3,7,8,.3)');
      down(0.42, 34, 'rgba(255,240,200,.1)');
      g.filter = 'none';
      g.restore();
    }
    g.fillStyle = vgrad(g, c - 30, c + 140, [[0, 'rgba(3,5,5,.85)'], [1, 'rgba(3,5,5,0)']]);
    g.fillRect(x - 200, c - 160, 400, 300);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = kind === 'drain' ? 'rgba(20,13,9,.5)' : 'rgba(16,26,26,.34)';
    g.fillRect(x - 200, c - 160, 400, WATER_Y + 400 - c);
    g.globalCompositeOperation = 'source-over';
    yield;
    soften(g, 1);
  }, sharp(0.75));

// The roof, nearest you: hanging stone over the cave, the brick vault over the drains with light down its street grates.
const GRATES = [8620, 9300, 10900, 12280, 13895];
// Where the flue's water is drawn to (the street's walk ends there), and how far its end dies away.
const FLUE_START = 10598;
// Nov 29 (Adrian: the water runs on to the end at one height): its fade lies past the road's end.
const FLUE_END = FLUE.x1 + 200;
const FLUE_FADE = 60;
function* caveRoof(g, road, x0, x1, top) {
  const ra = linesOf(road).roofAt;
  const r = seeded(x0 + 3);
  yield* slabsSteps(g, x0 - 4, x1 + 4, top, ra(x0) + 60, ROOF_ROCK, 333, { cw: 120, bh: 90, moss: 0.05 });
  yield;
  // His roots come through the roof here and there.
  for (let x = x0 + r() * 90; x < x1; x += 70 + r() * 140) {
    const y = ra(x) - 6;
    const len = 24 + r() * 80;
    curve(g, '#2c2318', 1.2 + r() * 2.2, x, y, x + (r() - 0.5) * 20, y + len * 0.6, x + (r() - 0.5) * 30, y + len);
  }
  for (let x = x0 + r() * 40; x < x1; x += 22 + r() * 46) {
    if (vn(x / 60, 41) < 0.4) continue;
    spike(g, x, ra(x) - 14, 5 + r() * 9, 20 + r() * 74 * vn(x / 130, 42), road.sunk.hidden ? 0.5 : 0.25);
  }
  for (let x = x0 + r() * 20; x < x1; x += 9 + r() * 22) if (vn(x / 80, 43) > 0.5) curve(g, rgb(CAVE_MOSS[0], 0.75), 0.9, x, ra(x) - 2, x + (r() - 0.5) * 4, ra(x) + 8, x + (r() - 0.5) * 6, ra(x) + 10 + r() * 22);
}
function* drainRoof(g, road, x0, x1, top) {
  const ra = linesOf(road).roofAt;
  yield* brickSteps(g, x0 - 4, x1 + 4, top, ra(x0) + 60, 700 + x0, { bw: 26, bh: 10, render: 0 });
  for (let k = Math.floor((x0 - 240) / 233); k * 233 < x1 + 240; k++) {
    const px = k * 233;
    g.fillStyle = vgrad(g, ra(px) - 120, ra(px) + 4, [[0, 'rgba(0,0,0,0)'], [1, rgb(COPE.dark)]]);
    g.fillRect(px - 12, top, 24, ra(px) + 4 - top);
  }
  for (const x of GRATES) {
    if (x < x0 - 60 || x > x1 + 60) continue;
    const y = ra(x);
    fillPts(g, '#1a1410', [[x - 40, y + 2], [x + 40, y + 2], [x + 34, y - 26], [x - 34, y - 26]]);
    g.fillStyle = 'rgba(250,238,204,.92)';
    g.fillRect(x - 30, y - 24, 60, 18);
    for (let b = x - 28; b < x + 30; b += 7) seg(g, '#15110d', 2.4, [[b, y - 25], [b, y - 5]]);
    seg(g, '#15110d', 2.4, [[x - 31, y - 15], [x + 31, y - 15]]);
  }
}
const roofTile = (road, i) => {
  const L = linesOf(road);
  const x0 = i * BWT;
  const x1 = x0 + BWT;
  let lo = Infinity;
  let hi = -Infinity;
  for (let x = x0 - 10; x <= x1 + 10; x += 20) {
    lo = Math.min(lo, L.roofAt(x));
    hi = Math.max(hi, L.roofAt(x));
  }
  const top = lo - 420;
  return baked(`skroof${road.sunk.hidden ? 'h' : ''}${i}`, [x0, top, BWT + 1, hi + 140 - top], function* (g) {
    g.save();
    g.beginPath();
    g.moveTo(x0 - 4, top);
    for (let x = x0 - 4; x <= x1 + 4; x += 4) g.lineTo(x, L.roofAt(x) + (vn(x / 7, 44) - 0.5) * 3);
    g.lineTo(x1 + 4, top);
    g.closePath();
    g.clip();
    yield* byKind(g, road, [x0, top, BWT + 1, hi + 140 - top], (c, k) => (k === 'drain' ? drainRoof(c, road, x0, x1, top) : caveRoof(c, road, x0, x1, top)));
    yield;
    g.fillStyle = vgrad(g, lo - 220, hi, [[0, 'rgba(2,3,3,.95)'], [0.7, 'rgba(2,3,3,.35)'], [1, 'rgba(2,3,3,0)']]);
    g.fillRect(x0 - 4, top, BWT + 8, hi - top + 40);
    g.restore();
    for (let x = x0; x < x1; x += 6) if (vn(x / 27, 45) > 0.45) seg(g, 'rgba(210,214,190,.18)', 1, [[x, L.roofAt(x) - 1], [x + 6, L.roofAt(x + 6) - 1]]);
    // The cave's hanging stone past the underside.
    if (kindAt(road, (x0 + x1) / 2) !== 'drain') {
      const r = seeded(i * 17 + 5);
      for (let x = x0 + r() * 50; x < x1; x += 40 + r() * 90) if (vn(x / 70, 46) > 0.5) spike(g, x, L.roofAt(x) - 10, 4 + r() * 7, 30 + r() * 60, road.sunk.hidden ? 0.5 : 0.2);
      // The hidden cave's: crystal hanging in clusters, glowworm threads with their lights.
      if (road.sunk.hidden) {
        for (let x = x0 + r() * 80; x < x1; x += 90 + r() * 160) if (vn(x / 90, 47) > 0.45) crystals(g, x, L.roofAt(x) - 4, 22 + r() * 34, r, -1, 0.9);
        for (let n = 0; n < 26; n++) {
          const x = x0 + r() * BWT;
          const y = L.roofAt(x) - 2;
          const len = 10 + r() * 70;
          seg(g, 'rgba(170,220,255,.18)', 0.8, [[x, y], [x, y + len]]);
          glow(g, '150,230,250', x, y + len, 5, 0.5);
          ell(g, 'rgba(220,250,255,.9)', x, y + len, 1.3, 1.3);
        }
      }
    }
  }, sharp(0.85));
};

// ---------- Water (Nov 29, Adrian: Area 9's own, colour and texture, and more of its leaping fish) ----------
const FAR = yAt(WATER_Y, 84);
const NEAR = yAt(WATER_Y, -DZ);
const SWIM = yAt(WATER_Y, -4);
// The surface, from the far wall to the near edge: Area 9's two drifting sheets and sliding glints.
export function drawWater(g, l, right, now, fade = 1) {
  if (fade <= 0) return;
  g.save();
  g.beginPath();
  g.rect(l - 20, FAR, right - l + 40, NEAR - FAR + 1);
  g.clip();
  for (const [sp, al] of [[0.011, 1], [-0.007, 0.45]]) {
    const off = (((now * sp * 0.6) % 256) + 256) % 256;
    g.globalAlpha = al * fade;
    for (let x = Math.floor((l - 20) / 256) * 256 - 256 + off; x < right + 20; x += 256) g.drawImage(waterTop(1), x - 0.5, FAR, 257, NEAR - FAR + 1);
  }
  g.globalAlpha = fade;
  // Five rows of glints by depth, each sliding at its own pace, in world places.
  for (let i = 0; i < 5; i++) {
    const d = i / 5;
    const off = now * (0.004 + d * 0.01) + i * 61.7;
    for (let n = Math.floor((l - 30 - off) / 130); n * 130 + off < right + 30; n++) {
      const k = 0.5 + 0.5 * Math.sin(now / (500 + i * 140) + n * 1.7 + i);
      g.fillStyle = `rgba(170,200,170,${(0.1 + 0.16 * k).toFixed(3)})`;
      g.beginPath();
      g.ellipse(n * 130 + off, mix(FAR + 2, NEAR - 2, d), 4 + d * 9 + 3 * k, 0.5 + d * 0.8, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.globalAlpha = 1;
  g.restore();
}
// The flue's water once it has risen (Nov 29): its surface from the far wall to the near edge at its own height, behind the floors, so
// whatever stands in it stands out of it. The near sheet over everyone is drawSunkOver's.
function drawRisen(g, l, right, now, fy, fade = 1) {
  if (fade <= 0) return;
  const far = yAt(fy, 84);
  const near = yAt(fy, -DZ);
  // Its left end: the smith walkway's end, carried back to the wall (below).
  const strip = (a, b, k) => {
    a = Math.max(a, l - 20);
    b = Math.min(b, right + 20);
    if (b <= a) return;
    g.save();
    g.beginPath();
    g.rect(a, far, b - a, near - far + 1);
    g.clip();
    k *= fade;
    g.globalAlpha = 0.9 * k;
    g.fillStyle = 'rgb(10,22,18)';
    g.fillRect(a, far, b - a, near - far + 1);
    for (const [sp, al] of [[0.011, 0.9], [-0.007, 0.4]]) {
      const off = (((now * sp * 0.6) % 256) + 256) % 256;
      g.globalAlpha = al * k;
      for (let x = Math.floor((a - 20) / 256) * 256 - 256 + off; x < b + 20; x += 256) g.drawImage(waterTop(1), x - 0.5, far, 257, near - far + 1);
    }
    g.globalAlpha = k;
    // Its far edge against the wall: a wet line; glints sliding by depth.
    g.fillStyle = 'rgba(190,214,190,.28)';
    g.fillRect(a, far, b - a, 1.4);
    for (let i = 0; i < 4; i++) {
      const d = i / 4;
      const off = now * (0.006 + d * 0.01) + i * 47.3;
      for (let n = Math.floor((a - off) / 110); n * 110 + off < b; n++) {
        const q = 0.5 + 0.5 * Math.sin(now / (480 + i * 130) + n * 1.9 + i);
        g.fillStyle = 'rgba(170,200,170,' + (0.1 + 0.16 * q).toFixed(3) + ')';
        g.beginPath();
        g.ellipse(n * 110 + off, mix(far + 2, near - 2, d), 4 + d * 9 + 3 * q, 0.5 + d * 0.8, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
  };
  // Dec 6 (Adrian: "water should blend well on the stone"): its left end faded behind the smithy in strips, a teal slab standing over
  // his walkway. Now it stops at the walkway's end, carried straight back to the far wall in depth, a wet line where it meets the stone.
  const vx = (l + right) / 2;
  const [nx, ny] = pr(vx, FLUE_START + 2, fy, -DZ);
  const [fx, fy2] = pr(vx, FLUE_START + 2, fy, 84);
  g.save();
  g.beginPath();
  g.moveTo(fx, fy2 - 2);
  g.lineTo(right + 40, fy2 - 2);
  g.lineTo(right + 40, ny + 2);
  g.lineTo(nx, ny + 2);
  g.closePath();
  g.clip();
  strip(FLUE_START - 40, FLUE_END, 1);
  g.restore();

  g.globalAlpha = fade;
  g.strokeStyle = 'rgba(190,214,190,.4)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(fx, fy2);
  g.lineTo(nx, ny);
  g.stroke();
  g.globalAlpha = 1;
}
// The hidden cave's: a sigil ring sunk in the water every so often, lit from under.
const sigilSprite = () =>
  sprite('sk-sigil', [-195, -27, 390, 54], (g) => {
    g.scale(1, 0.13);
    glow(g, '60,170,200', 0, 0, 190, 0.35);
    for (const [rr, col, w] of [[150, 'rgba(120,220,236,.32)', 6], [118, 'rgba(214,178,98,.22)', 5], [70, 'rgba(120,220,236,.22)', 4]]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.arc(0, 0, rr, 0, Math.PI * 2);
      g.stroke();
    }
    for (let q = 0; q < 16; q++) glyph(g, Math.cos((q / 16) * Math.PI * 2) * 134, Math.sin((q / 16) * Math.PI * 2) * 134, 16, q, 'glow', 0.45);
  });
// A fish out of the water and back (Area 9's), in every gap between the floors standing in it, each on its own beat.
const SPOTS = new Map();
function fishSpots(road) {
  let spots = SPOTS.get(road);
  if (spots) return spots;
  spots = [];
  const stand = piecesOf(road).filter((p) => !p.float && p.foot >= WATER_Y).sort((a, b) => a.x0 - b.x0);
  let edge = 0;
  for (const p of [...stand, { x0: road.end, x1: road.end }]) {
    for (let x = edge + 6; x + 46 <= p.x0 - 6; x += 130) spots.push(x);
    edge = Math.max(edge, p.x1);
  }
  SPOTS.set(road, spots);
  return spots;
}
function drawFish(g, road, l, right, now) {
  g.lineWidth = 1.2;
  for (const x of fishSpots(road)) {
    if (x < l - 80 || x > right + 30) continue;
    const r = h2(x, 5);
    const t = (now + r * 9000) % (2400 + r * 2600);
    const dir = h2(x, 6) < 0.5 ? -1 : 1;
    const from = dir > 0 ? x : x + 46;
    // Ripples where it left and where it went back in.
    for (const [t0, rx] of [[0, from], [760, from + dir * 46]]) {
      const v = (t - t0) / 900;
      if (v < 0 || v >= 1) continue;
      g.strokeStyle = `rgba(220,236,214,${((1 - v) * 0.55).toFixed(3)})`;
      g.beginPath();
      g.ellipse(rx, SWIM, 3 + v * 20, 1 + v * 3.6, 0, 0, Math.PI * 2);
      g.stroke();
    }
    const u = t / 760;
    if (u >= 1) continue;
    g.save();
    g.translate(from + dir * u * 46, SWIM - Math.sin(u * Math.PI) * 46);
    g.scale(dir, 1);
    g.rotate(mix(-1, 1, u));
    stamp(g, fishSprite());
    g.restore();
  }
}

// ---------- Live things ----------
const rockSprite = () =>
  sprite('sk-rock', [-20, -20, 40, 40], (g) => {
    g.fillStyle = hgrad(g, -16, 16, [[0, '#3c4038'], [0.6, '#666b5a'], [1, '#858a72']]);
    g.beginPath();
    g.arc(0, 0, 16, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(255,240,200,.18)';
    g.beginPath();
    g.arc(-4, -5, 9, 0, Math.PI * 2);
    g.fill();
    cushion(g, [[-12, -9], [-2, -15], [8, -13]], 4, CAVE_MOSS, 0.7);
    seg(g, 'rgba(0,0,0,.35)', 1.5, [[-8, 6], [2, 2], [9, 9]]);
  });

// The town's stone head: a worn face with a circlet, eyes shut, moss in the creases.
const headSprite = () =>
  sprite('sk-head', [-40, -40, 80, 80], (g) => {
    const r = HEAD.r;
    g.fillStyle = vgrad(g, -r, r, [[0, '#cdc4ae'], [0.45, '#a59c86'], [1, '#5d574a']]);
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(30,26,20,.35)';
    g.beginPath();
    g.arc(6, 6, r - 3, 0.2, 1.9);
    g.lineTo(6, 6);
    g.fill();
    g.strokeStyle = '#d9d2bf';
    g.lineWidth = 6;
    g.beginPath();
    g.arc(0, 0, r - 5, Math.PI * 1.05, Math.PI * 1.95);
    g.stroke();
    for (let a = Math.PI * 1.1; a < Math.PI * 1.95; a += 0.18) seg(g, 'rgba(80,72,58,.5)', 1, [[Math.cos(a) * (r - 8), Math.sin(a) * (r - 8)], [Math.cos(a) * (r - 2), Math.sin(a) * (r - 2)]]);
    g.strokeStyle = '#4e4739';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(-14, -2);
    g.quadraticCurveTo(-9, 2, -4, -2);
    g.moveTo(4, -2);
    g.quadraticCurveTo(9, 2, 14, -2);
    g.moveTo(0, 0);
    g.lineTo(-3, 11);
    g.lineTo(3, 12);
    g.moveTo(-7, 19);
    g.lineTo(7, 19);
    g.stroke();
    seg(g, 'rgba(50,44,34,.6)', 1.2, [[10, -26], [14, -12], [9, 4]]);
    cushion(g, [[-30, -12], [-22, -24], [-10, -31]], 9, CAVE_MOSS, 0.9);
    cushion(g, [[14, 26], [22, 20], [28, 10]], 12, CAVE_MOSS, 0.6);
  });
// On the statue (st 0) and cracking off it (4) it's on the statue's plane; once it drops, on the play line. Cracking: it shudders, grit
// and chips spill off the neck, and it tips forward a little.
function drawHead(g, camp, vx, now) {
  const h = camp?.sk?.h ?? [HEAD.x, HEAD.perch, 0, 0];
  const on = h[3] === 0 || h[3] === 4;
  const paint = () => {
    g.save();
    const shake = h[3] === 4 ? Math.sin(now / 26) * 1.6 : 0;
    g.translate(h[0] + shake, h[1] - HEAD.r);
    g.rotate(h[3] === 4 ? 0.06 + shake * 0.02 : h[2]);
    stamp(g, headSprite());
    g.restore();
    if (h[3] === 4) {
      g.fillStyle = 'rgba(196,186,154,.8)';
      for (let i = 0; i < 9; i++) {
        const k = (now / 300 + i / 9) % 1;
        g.fillRect(h[0] - 12 + i * 3 + k * 4, h[1] + k * (HEAD.y - h[1]), 1.6, 2.4);
      }
    }
  };
  if (on) onPlane(g, vx, DZ - 2, paint);
  else paint();
}
function drawRocks(g, camp, l, right) {
  for (const [x, y, rot] of camp?.sk?.r ?? []) {
    if (x < l - 40 || x > right + 40) continue;
    g.save();
    if (y === SOURCE.y && x > SOURCE.x - 30) g.globalAlpha = clamp01((SOURCE.x + 2 - x) / 30);
    g.translate(x, y - 16);
    g.rotate(rot);
    stamp(g, rockSprite());
    g.restore();
  }
}

// The hidden cave's way in (Nov 27, Adrian: no wooden stair up to it; obvious, lit, and you can tell you can climb there). Since Nov 30
// it's the mouth in the hatchery's cliff (caveMouth, baked with the cliff); live here: the bend's light breathing, brighter as you come
// up, and motes drifting out of it. The spire with its window and the glowing patches up the climb went (Adrian: not a cave).
const WIN = { x: MOUTH.x + 10, y: MOUTH.foot - 26 };
function drawHole(g, vx, now, you) {
  const near = you ? clamp01(1 - (Math.hypot(you.x - HOLE.x, you.y - HOLE.y) - 60) / 220) : 0;
  const f = 0.8 + 0.2 * Math.sin(now / 900);
  onPlane(g, vx, DZ + 2, () => {
    light(g, '120,200,240', WIN.x + 6, WIN.y + 6, 34 + near * 12, (0.2 + near * 0.16) * f, 24);
    for (let n = 0; n < 7; n++) {
      const k = ((now / 4800 + n / 7) % 1 + 1) % 1;
      const x = WIN.x + 6 - k * (30 + n * 4) + Math.sin(now / 700 + n) * 3;
      const y = WIN.y + 4 - k * (24 + n * 6);
      light(g, '200,240,255', x, y, 3, 0.5 * Math.sin(Math.PI * k));
    }
  });
}

// The headwall where the drains begin: the town's cut stone growing out of the cave, its arch and keystone (the town's arms, a fish over
// waves), the drain dark behind, its grate torn open by his roots.
const headwallArt = () =>
  baked('skheadwall', [HEADWALL - 200, -200, 400, 690], function* (g) {
    const cx = HEADWALL;
    // Its sides broken back course by course and spreading to its foot, never a ruled edge (Nov 29).
    const side = (d) => Array.from({ length: 34 }, (_, i) => {
      const y = -190 + i * 20;
      const x = cx + d * (124 + Math.max(0, y - 340) * 0.24 + (h2(i, 50 + d) - 0.5) * 30);
      return [[x, y], [x + d * (h2(i, 60) - 0.5) * 5, y + 19]];
    }).flat();
    // Its thickness, showing past each edge.
    for (const d of [-1, 1]) fillPts(g, rgb(blend(ASH.seam, ASH.dark, 0.35)), [...side(d), ...side(d).reverse().map(([x, y]) => [x + d * (9 + 6 * vn(y / 31, d + 2)), y + 3])]);
    const outline = () => {
      g.beginPath();
      for (const [x, y] of side(-1)) g.lineTo(x, y);
      for (const [x, y] of side(1).reverse()) g.lineTo(x, y);
      g.closePath();
    };
    outline();
    g.save();
    g.clip();
    yield* ashlarSteps(g, cx - 180, cx + 180, -200, 490, 7711, PAL(ASH, [30, 40, 38], 0.25));
    g.fillStyle = hgrad(g, cx - 140, cx + 140, [[0, 'rgba(4,6,6,.55)'], [0.4, 'rgba(4,6,6,0)'], [0.8, 'rgba(255,236,200,.05)'], [1, 'rgba(4,6,6,.4)']]);
    g.fillRect(cx - 180, -200, 360, 690);
    g.restore();
    g.fillStyle = '#0d0a07';
    g.beginPath();
    g.moveTo(cx - 64, 470);
    g.lineTo(cx - 64, 290);
    g.arc(cx, 290, 64, Math.PI, 0);
    g.lineTo(cx + 64, 470);
    g.fill();
    glow(g, '0,0,0', cx - 20, 340, 60, 0.6, 90);
    for (let k = 0; k < 11; k++) {
      const a = Math.PI + (k / 11) * Math.PI;
      const a1 = a + Math.PI / 11;
      const p = (rr, t) => [cx + Math.cos(t) * rr, 290 + Math.sin(t) * rr];
      fillPts(g, rgb(blend(ASH.mid, ASH.lit, h2(k, 77) * 0.6)), [p(65, a + 0.02), p(84, a + 0.02), p(84, a1 - 0.02), p(65, a1 - 0.02)]);
      seg(g, rgb(ASH.sun, 0.3), 0.9, [p(84, a + 0.04), p(84, a1 - 0.04)]);
    }
    fillPts(g, rgb(ASH.lit), [[cx - 15, 196], [cx + 15, 196], [cx + 11, 230], [cx - 11, 230]]);
    g.strokeStyle = rgb(ASH.seam);
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse(cx, 208, 6, 3, 0, 0, Math.PI * 2);
    g.moveTo(cx + 6, 208);
    g.lineTo(cx + 10, 205);
    g.lineTo(cx + 10, 211);
    g.moveTo(cx - 8, 220);
    g.quadraticCurveTo(cx - 4, 216, cx, 220);
    g.quadraticCurveTo(cx + 4, 224, cx + 8, 220);
    g.stroke();
    const r = seeded(77);
    for (let n = 0; n < 6; n++) {
      seg(g, '#2c2620', 3, [[cx - 44 + n * 17, 228], [cx - 50 + n * 22, 270], [cx - 70 + n * 30 + r() * 10, 310 + r() * 30]]);
    }
    for (let n = 0; n < 16; n++) {
      const x = cx - 130 + r() * 260;
      const len = 120 + r() * 220;
      curve(g, 'rgba(4,4,2,.4)', 5, x + 2, -190, x + 12, -190 + len * 0.5, x - 8 + r() * 20, -190 + len);
      curve(g, '#3a2c1d', 2 + r() * 3, x, -190, x + 10, -190 + len * 0.5, x - 10 + r() * 20, -190 + len);
    }
    for (let x = cx - 130; x < cx + 130; x += 40 + r() * 30) cushion(g, [[x, -60 + r() * 200], [x + 20, -64 + r() * 200]], x, CAVE_MOSS, 0.8);
    // Its own blocks fallen round its foot, in the water, moss on them.
    for (let n = 0; n < 34; n++) {
      const d = n % 2 ? 1 : -1;
      const x = cx + d * (72 + r() * 112);
      const w = 14 + r() * 22;
      const h = 9 + r() * 12;
      const y = WATER_Y + 6 - r() * (Math.abs(x - cx) > 110 && Math.abs(x - cx) < 160 ? 30 : 12);
      g.save();
      g.translate(x, y);
      g.rotate((r() - 0.5) * 0.7);
      fillPts(g, vgrad(g, -h, 0, [[0, rgb(blend(ASH.mid, ASH.lit, r() * 0.4))], [1, rgb(ASH.seam)]]), [[-w / 2, 0], [-w / 2 + 2, -h + r() * 3], [w / 2 - 3, -h], [w / 2, -h * 0.3], [w / 2 - 2, 0]]);
      seg(g, rgb(ASH.sun, 0.3), 0.9, [[-w / 2 + 3, -h + 1.4], [w / 2 - 4, -h + 0.8]]);
      if (r() < 0.4) cushion(g, [[-w / 2 + 2, -h + 1], [0, -h - 1], [w / 2 - 3, -h + 1]], n, CAVE_MOSS, 0.6);
      g.restore();
    }
  }, sharp(0.85));

// The hidden cave's shafts of light down through cracks in the roof: [x, top, where it lands], kept clear of the carved ceilings.
const HIDDEN_SHAFTS = [470, 1520, 2380, 4160, 5760, 6150];
function shaftsOf(road) {
  const lines = linesOf(road);
  return HIDDEN_SHAFTS.map((x) => {
    const top = lines.roofAt(x) - 20;
    const floor = road.platforms.filter((pl) => pl.x < x + 50 && pl.x + pl.w > x + 50 && pl.y > top).sort((p, q) => p.y - q.y)[0];
    return [x, top, floor ? floor.y + 12 : WATER_Y];
  });
}

// ---------- The light (the War Room's way): one low map multiplied over the world and everyone in it, warm light added over it ----------
const LK = 0.25;
const MAPS = new Map();
function lightOf(road) {
  let L = MAPS.get(road);
  if (L) return L;
  const hidden = !!road.sunk.hidden;
  // From -800 (Nov 27, Adrian: a bright strip past the gate): the road starts at the gate, x -560, and the map started at -400.
  const box = [-800, -760, road.end + 1200, 1500];
  const [bx, by, bw, bh] = box;
  const M = canvas(Math.ceil(bw * LK), Math.ceil(bh * LK));
  const A = canvas(Math.ceil(bw * LK), Math.ceil(bh * LK));
  const m = M.getContext('2d');
  const a = A.getContext('2d');
  for (const g of [m, a]) {
    g.scale(LK, LK);
    g.translate(-bx, -by);
  }
  const lines = linesOf(road);
  const list = piecesOf(road);
  // Ambient, column by column: the cave cool and green, the drains warm and brown, the hidden cave blue; dim under the roof, fullest along
  // the floors, darker toward the water.
  for (let x = bx; x < bx + bw; x += 16) {
    const u = drainAt(road, x);
    const pick = (c, d, hd) => (hidden ? hd : blend(c, d, u));
    const gl = lines.floorAt(x);
    const stops = [
      [lines.roofAt(x) - 40, pick([78, 92, 90], [96, 82, 70], [58, 78, 98])],
      [gl - 170, pick([150, 166, 156], [172, 150, 124], [112, 142, 166])],
      [gl + 30, pick([206, 214, 200], [216, 196, 164], [160, 190, 206])],
      [WATER_Y + 10, pick([122, 138, 128], [130, 112, 92], [86, 112, 132])],
      [WATER_Y + 170, pick([58, 70, 66], [60, 52, 44], [42, 58, 70])],
    ];
    const at = (y) => clamp01((y - by) / bh);
    const st = [[0, rgb(stops[0][1])], ...stops.map(([y, c]) => [at(y), rgb(c)]), [1, rgb(stops[4][1])]];
    st.sort((p, q) => p[0] - q[0]);
    m.fillStyle = vgrad(m, by, by + bh, st);
    m.fillRect(x, by, 17, bh);
  }
  // Under every lip the face falls into shade; what stands over something shades it.
  m.globalCompositeOperation = 'multiply';
  for (const p of list) {
    if (p.float) continue;
    for (let x = p.x0 + 14; x < p.x1; x += 34) {
      glow(m, '70,80,84', x, Yp(p, x) + 40, 46, 0.24, 26);
      glow(m, '54,62,66', x, Yp(p, x) + 130, 70, 0.4, 80);
    }
    const under = list.filter((o) => !o.float && o.y > p.y + 30 && o.x0 < p.x1 && o.x1 > p.x0).sort((s, t) => s.y - t.y)[0];
    if (under) glow(m, '50,56,60', (Math.max(p.x0, under.x0) + Math.min(p.x1, under.x1)) / 2, under.y - 2, (Math.min(p.x1, under.x1) - Math.max(p.x0, under.x0)) * 0.6, 0.4, 14);
  }
  // Lamps, the forge, the grates' light and the moss lift it to full where they reach.
  m.globalCompositeOperation = 'lighten';
  for (const [x0, y0, k] of lampsOf(road)) {
    const [x, y] = flame(x0, y0, k);
    const c = k === 2 ? '170,214,240' : '238,214,176';
    glow(m, c, x, y + 50, 270, 0.72, 230);
    glow(m, k === 2 ? '200,232,250' : '248,234,206', x, y + 14, 110, 0.78, 96);
  }
  if (!hidden) {
    glow(m, '250,206,160', SMITH.x + 70, SMITH.y - 50, 300, 0.85, 220);
    for (const x of GRATES) {
      const top = lines.roofAt(x) - 20;
      const floor = list.filter((p) => !p.float && p.x0 < x + 60 && p.x1 > x + 60 && p.y > top).sort((p, q) => p.y - q.y)[0];
      const y = floor ? floor.y + 12 : WATER_Y;
      m.fillStyle = 'rgba(246,238,214,.9)';
      m.beginPath();
      m.moveTo(x - 30, top);
      m.lineTo(x + 30, top);
      m.lineTo(x + 30 + (y - top) * 0.16 + 26, y);
      m.lineTo(x - 30 + (y - top) * 0.16 - 26, y);
      m.fill();
      glow(m, '240,232,206', x + (y - top) * 0.16, y, 120, 0.7, 40);
    }
    worksMap(m);
    glow(m, '196,230,246', WIN.x, WIN.y, 120, 0.9, 110);
    glow(m, '180,220,236', 4440, 230, 90, 0.7, 80);
    glow(m, '170,210,226', 4430, 320, 70, 0.5, 90);
  } else {
    // The hidden cave (Nov 28): the friezes' runes lift their faces, the sealed door's sigil lights its end, shafts fall from the roof.
    for (const p of list) if (p.temple) for (let x = p.x0 + 20; x < p.x1; x += 50) glow(m, '160,206,220', x, p.y + 18, 46, 0.5, 18);
    glow(m, '210,238,246', road.goal.x, road.goal.y - 100, 230, 0.9, 170);
    // The rune chest (Dec 1) lights its own floor.
    for (const c of road.chests ?? []) if (c.rune) glow(m, '240,236,220', c.x, c.y - 50, 170, 0.95, 130);
    for (const [x, top, y] of shaftsOf(road)) {
      m.fillStyle = 'rgba(214,236,246,.6)';
      m.beginPath();
      m.moveTo(x - 24, top);
      m.lineTo(x + 24, top);
      m.lineTo(x + 24 + (y - top) * 0.16 + 30, y);
      m.lineTo(x - 24 + (y - top) * 0.16 - 30, y);
      m.fill();
      glow(m, '220,240,248', x + (y - top) * 0.16, y, 110, 0.7, 36);
    }
  }
  const r = seeded(hidden ? 717 : 313);
  for (const p of list) {
    if (!p.cave) continue;
    for (let x = p.x0 + r() * 120; x < p.x1; x += 180 + r() * 260) glow(m, hidden ? '170,206,230' : '190,214,170', x, Yp(p, x) - 20 - r() * 60, 90 + r() * 50, 0.5, 70);
  }
  // Enough to see a fighter by on every floor.
  for (const p of list) for (let x = p.x0 + 20; x < p.x1; x += 70) glow(m, hidden ? '190,212,226' : '214,212,200', x, Yp(p, x) - 22, 80, 0.5, 44);
  // Warm added.
  a.fillStyle = '#000';
  a.fillRect(bx, by, bw, bh);
  a.globalCompositeOperation = 'lighter';
  for (const [x0, y0, k] of lampsOf(road)) {
    const [x, y] = flame(x0, y0, k);
    glow(a, k === 2 ? '60,150,230' : k === 1 ? '255,170,80' : '255,130,46', x, y + 36, 230, 0.2, 210);
    glow(a, k === 2 ? '120,200,255' : '255,186,100', x, y + 6, 80, 0.26, 70);
    glow(a, k === 2 ? '80,170,240' : '255,164,84', x, y0, 130, 0.16, 12);
  }
  if (!hidden) {
    glow(a, '255,110,30', SMITH.x + 70, SMITH.y - 40, 260, 0.34, 200);
    glow(a, '255,150,60', SMITH.x + 60, SMITH.y, 200, 0.3, 16);
    for (const x of GRATES) {
      const top = lines.roofAt(x) - 20;
      a.fillStyle = 'rgba(255,236,190,.07)';
      a.beginPath();
      a.moveTo(x - 30, top);
      a.lineTo(x + 30, top);
      a.lineTo(x + 30 + 60, top + 380);
      a.lineTo(x - 30 + 10, top + 380);
      a.fill();
    }
    worksWarm(a);
    glow(a, '90,190,240', WIN.x, WIN.y, 110, 0.3, 90);
    glow(a, '80,180,230', WIN.x, HOLE.y, 90, 0.22, 10);
    glow(a, '70,170,200', 4450, 224, 70, 0.18, 30);
  }
  if (hidden) {
    for (const p of list) if (p.temple) for (let x = p.x0 + 30; x < p.x1; x += 90) glow(a, '40,150,180', x, p.y + 16, 50, 0.14, 14);
    glow(a, '60,170,210', road.goal.x, road.goal.y - 110, 170, 0.32, 130);
    for (const c of road.chests ?? []) if (c.rune) glow(a, '255,190,90', c.x, c.y - 40, 110, 0.22, 90);
    for (const [x, top, y] of shaftsOf(road)) {
      a.fillStyle = 'rgba(110,200,230,.06)';
      a.beginPath();
      a.moveTo(x - 24, top);
      a.lineTo(x + 24, top);
      a.lineTo(x + 24 + (y - top) * 0.16 + 30, y);
      a.lineTo(x - 24 + (y - top) * 0.16 - 30, y);
      a.fill();
    }
  }
  for (const p of list) {
    if (!p.cave) continue;
    for (let x = p.x0 + r() * 200; x < p.x1; x += 260 + r() * 300) glow(a, hidden ? '70,150,210' : '110,170,70', x, Yp(p, x) - 8, 50 + r() * 40, 0.14, 30);
  }
  const soft = (c, px) => {
    const s = canvas(c.width, c.height);
    const g = s.getContext('2d');
    g.filter = `blur(${px}px)`;
    g.drawImage(c, 0, 0);
    return s;
  };
  L = { M: soft(M, 5), A: soft(A, 6), box };
  MAPS.set(road, L);
  return L;
}
function drawLight(g, road, v) {
  const L = lightOf(road);
  const [bx, by, bw, bh] = L.box;
  const l = Math.max(bx, v.l - 20);
  const t = Math.max(by, v.t - 20);
  const r = Math.min(bx + bw, v.l + v.w + 20);
  const b = Math.min(by + bh, v.t + v.h + 20);
  if (r <= l || b <= t) return;
  for (const [c, op] of [[L.M, 'multiply'], [L.A, 'lighter']]) {
    g.globalCompositeOperation = op;
    g.drawImage(c, (l - bx) * LK, (t - by) * LK, (r - l) * LK, (b - t) * LK, l, t, r - l, b - t);
  }
  g.globalCompositeOperation = 'source-over';
}

// ---------- What the page calls ----------
const skySprite = (k) =>
  sprite(`sk-sky-${k}`, [0, 0, 4, H], (g) => {
    const c = { cave: ['#060c0a', '#0d1a15', '#12241c'], drain: ['#0c0806', '#17110c', '#211811'], hide: ['#03070a', '#071116', '#0b1a1f'] }[k];
    g.fillStyle = vgrad(g, 0, H, [[0, c[0]], [0.55, c[1]], [1, c[2]]]);
    g.fillRect(0, 0, 4, H);
  });
const crumbleIndex = new Map();
const crackOf = (road, pl, camp) => {
  if (!crumbleIndex.has(pl)) crumbleIndex.set(pl, road.platforms.filter((p) => p.crumble).indexOf(pl));
  return camp?.cr?.[crumbleIndex.get(pl)] ?? 0;
};
// Tiles of a layer at depth z that the camera shows.
function tiles(vx, l, right, z, pad) {
  const s = sOf(z);
  return [Math.floor((vx + (l - vx) / s - pad) / BWT), Math.floor((vx + (right - vx) / s + pad) / BWT)];
}

// The hidden cave's dressing (hiddenart.js templeDress), baked in stretches on the floor's back, as Area 9's is.
const DRESS_W = 420;
const dressTile = (p, c0, c1) => baked(`skhd${c0},${p.y}`, [c0 - 70, p.y - 120, c1 - c0 + 140, 128], (g) => templeDress(g, p, c0, c1), sharp(0.9));
function drawTempleDress(g, vx, p, l, right) {
  onPlane(g, vx, DZ - 3, () => {
    for (let c0 = p.x0; c0 < p.x1; c0 += DRESS_W) {
      const c1 = Math.min(p.x1, c0 + DRESS_W);
      if (c1 + 220 > l && c0 - 220 < right) put(g, dressTile(p, c0, c1));
    }
  });
}
const shrineSprite = () => baked('skshrine', SHRINE_BOX, shrineArt, sharp(0.9));

// What stands in the water behind the path ends at its own waterline, its shade under it and the water lapping it (Nov 29, Adrian: the
// headwall floated: the water's far edge cut it on a ruled line).
// `wy`: the water's height there (Dec 6, Adrian: the pier by the smith stood dry in front of the flue's risen water).
function inWater(g, vx, z, x, half, now, paint, wy = WATER_Y) {
  onPlane(g, vx, z, () => {
    g.save();
    g.beginPath();
    g.rect(x - 600, -2000, 1200, 2000 + wy);
    g.clip();
    paint();
    g.restore();
    glow(g, '3,10,8', x, wy + 3, half * 1.15, 0.6, 9);
    // Drained (stepDrain), no foam round its foot.
    g.globalAlpha = 1 - drainK();
    g.fillStyle = 'rgba(196,222,196,.5)';
    for (let i = 0, n = Math.round(half / 6); i <= n; i++) {
      const k = Math.sin(now / 520 + i * 2.3 + x);
      g.beginPath();
      g.ellipse(x - half + (i * 2 * half) / n + k * 3, wy + Math.sin(i * 5.1) * 1.2, Math.max(0.5, 4 + k * 3), 0.9, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
  });
}

// Dec 4 (Adrian: the fall looked unreal with water all round the hole; drain it so it's a deep hole): once you're on the last stretch
// (past DRAIN_X, where jumping already stops) the water sinks away over DRAIN_MS and the dark under the walkways shows; back left of
// DRAIN_BACK (a respawn at the last flag) it fills again. The numbers mine.
const DRAIN_X = 12900;
const DRAIN_BACK = 12850;
const DRAIN_MS = 3500;
let drained = 0;
let drainLast = 0;
function stepDrain(road, you, now) {
  const dt = drainLast ? Math.min(100, Math.max(0, now - drainLast)) : 0;
  drainLast = now;
  if (road.sunk.hidden || !you) return;
  if (you.x > DRAIN_X) drained = Math.min(1, drained + dt / DRAIN_MS);
  else if (you.x < DRAIN_BACK) drained = Math.max(0, drained - dt / DRAIN_MS);
}
const drainK = () => drained * drained * (3 - 2 * drained);
// The deep dark where the water was: clear at the top, black below.
const abyssSprite = () =>
  sprite('sk-abyss', [0, 0, 4, 256], (g) => {
    g.fillStyle = vgrad(g, 0, 256, [[0, 'rgba(2,3,3,0)'], [0.3, 'rgba(2,3,3,.88)'], [1, 'rgba(0,0,0,1)']]);
    g.fillRect(0, 0, 4, 256);
  });

// Behind everyone: the cave or the drains, the water, the floors and every live thing on them. you: where you are, or null.
export function drawSunkBack(g, road, seen, camp, now, you) {
  const l = seen.l;
  const right = seen.l + seen.w;
  const vx = (l + right) / 2;
  const hidden = !!road.sunk.hidden;
  Q = g.getTransform().a || 1;
  pieceFrame(g, l, right);
  evict(l, right);
  const u = drainAt(road, vx);
  const top = seen.t - 40;
  const tall = seen.h + 80;
  if (hidden) g.drawImage(skySprite('hide'), l - 20, top, seen.w + 40, tall);
  else {
    if (u < 1) g.drawImage(skySprite('cave'), l - 20, top, seen.w + 40, tall);
    if (u > 0) {
      g.globalAlpha = u;
      g.drawImage(skySprite('drain'), l - 20, top, seen.w + 40, tall);
      g.globalAlpha = 1;
    }
  }
  // The far wall, the water, the pillars and the headwall standing in it, the roof.
  onPlane(g, vx, WZ, () => {
    const [a, b] = tiles(vx, l, right, WZ, 20);
    for (let i = Math.max(-2, a); i <= b; i++) put(g, wallTile(road, i));
  });
  stepDrain(road, you, now);
  const dk = hidden ? 0 : drainK();
  drawWater(g, l, right, now, 1 - dk);
  const risen = !hidden && camp?.sk?.w !== undefined ? camp.sk.w + dk * 110 : undefined;
  if (risen !== undefined) drawRisen(g, l, right, now, risen, 1 - dk);
  if (dk > 0) {
    g.globalAlpha = dk;
    g.drawImage(abyssSprite(), l - 20, FAR - 60, right - l + 40, H + 600);
    g.globalAlpha = 1;
  }
  for (const x of hidden ? HIDDEN_RIBS : RIBS) {
    const px = vx + (x - vx) * sOf(RIB_Z);
    const wy = risen !== undefined && x > FLUE_START && x < FLUE_END ? Math.min(WATER_Y, risen) : WATER_Y;
    if (px + 220 > l && px - 220 < right) inWater(g, vx, RIB_Z, x, kindAt(road, x) === 'drain' ? 46 : 74, now, () => put(g, ribArt(road, x)), wy);
  }
  if (!hidden && HEADWALL > l - 220 && HEADWALL < right + 220) inWater(g, vx, DZ + 8, HEADWALL, 176, now, () => put(g, headwallArt()));
  onPlane(g, vx, -DZ - 4, () => {
    const [a, b] = tiles(vx, l, right, -DZ - 4, 40);
    for (let i = Math.max(-2, a); i <= b; i++) put(g, roofTile(road, i));
  });
  if (!hidden && l < 1500 && right > 970) put(g, colWreck());
  // What stands behind the floors, their feet hidden by them: the boulder run's old house, the hatchery's cliff, the statue.
  if (!hidden) {
    if (l < HOUSE.x1 + 80 && right > HOUSE.x0 - 80) drawHouse(g, vx, camp, now, l, right);
    if (l < CLIFF.x1 + 60 && right > CLIFF.x0 - 60) onPlane(g, vx, DZ + 2, () => put(g, cliffArt()));
    if (HEAD.x < right + 200 && HEAD.x > l - 200) onPlane(g, vx, DZ - 2, () => put(g, statueArt()));
  }
  // The floors, higher (further back) first, with what stands on each.
  const pieces = piecesOf(road);
  const order = [
    ...pieces.filter((p) => !p.pl.way && p.x1 + 160 > l && p.x0 - 160 < right).map((p) => ({ y: p.y, p })),
    ...road.platforms.filter((pl) => pl.sk === 'col' && pl.x + pl.w + 60 > l && pl.x - 60 < right).map((pl) => ({ y: Math.min(pl.y, pl.y + (pl.ramp ?? 0)), col: pl })),
  ].sort((m, n) => m.y - n.y || (m.p?.x0 ?? m.col.x) - (n.p?.x0 ?? n.col.x));
  for (const o of order) {
    if (o.col) {
      put(g, colArt(o.col));
      continue;
    }
    const p = o.p;
    if (p.float && !p.hang) {
      const s = crackOf(road, p.pl, camp);
      if (s < 0) continue;
      const k = s / CRUMBLE_STEPS;
      g.save();
      g.translate(Math.sin(now * 0.09) * 2 * k, 0);
      drawPieceAt(g, vx, p, k * k * 10 + dipOf(camp, p.x0), true, l, right);
      g.restore();
      continue;
    }
    drawPieceAt(g, vx, p, 0, p.cave && !p.pl.pocket && !p.hid, l, right);
    if (p.temple) drawTempleDress(g, vx, p, l, right);
    if (p.brick && p.w > 120) onPlane(g, vx, DZ - 2, () => put(g, railArt(p)));
  }
  if (hidden && road.goal.x + 160 > l && road.goal.x - 160 < right) onPlane(g, vx, DZ - 4, () => put(g, shrineSprite()));
  if (!hidden) {
    drawWay(g, road, camp, now, l, right, vx);
  }
  for (const [x, y, k] of lampsOf(road)) if (x > l - 60 && x < right + 60) drawLamp(g, vx, x, y, k, now);
  if (!hidden) {
    if (HOLE.x > l - 200 && HOLE.x < right + 200) drawHole(g, vx, now, you);
    drawSmithy(g, vx, now, l, right);
    drawOnward(g, vx, now, l, right);
    if (SURGE.x0 < right + 100 && SURGE.x1 > l - 400) drawOutfall(g, camp, now, vx);
    if (HEAD.x < right + 200 && (camp?.sk?.h?.[0] ?? HEAD.x) > l - 200) drawHead(g, camp, vx, now);
    drawRocks(g, camp, l, right);
  }
  drawFish(g, road, l, right, now);
  if (job) stepJob();
  else if (faceWaiting() || ++ahead % 3 === 0) {
    AHEAD = true;
    const gx = road.goal.x;
    // Dec 18: the cave-in's camera closes in to 2.5x (client.js caveCam), and each step of it remade every picture in its frame while the
    // floor shook. They're painted that sharp on the walk up to it, so none is made in the shot.
    if (!warmAhead(road, vx, l - 500, right + 900, l, right) && !hidden && right > gx - 800) {
      const q = Q;
      Q *= 2.5;
      atSharp(Q, () => warmAhead(road, gx, gx - seen.w * 0.7, gx + seen.w * 0.7, l, right));
      Q = q;
    }
    AHEAD = false;
  }
}

// One picture just out of sight is baked every few frames, so nothing has to be the frame it comes in (Nov 27, Adrian: it stuttered;
// Area 9 does the same). It stops at the first that baked, and says whether one did. [l, right]: where to look; [l0, r0]: the screen.
let ahead = 0;
function warmAhead(road, vx, l, right, l0, r0) {
  const was = made;
  const done = () => made !== was;
  // Only what `evict` keeps (a far plane's tiles reach well past the screen in world x): else it's baked, thrown out, baked again.
  const kept = (x0, x1) => x1 > l0 - 1700 && x0 < r0 + 1700;
  const layers = [[WZ, 20, wallTile], [-DZ - 4, 40, roofTile]];
  for (const [z, pad, tile] of layers) {
    const [a, b] = tiles(vx, l, right, z, pad);
    for (let i = Math.max(-2, a); i <= b; i++) if (kept(i * BWT, (i + 1) * BWT) && done(tile(road, i))) return true;
  }
  for (const x of road.sunk.hidden ? HIDDEN_RIBS : RIBS) {
    const px = vx + (x - vx) * sOf(RIB_Z);
    if (px + 220 > l && px - 220 < right && kept(x - 200, x + 200) && done(ribArt(road, x))) return true;
  }
  for (const p of piecesOf(road)) {
    if (p.x1 + 160 < l || p.x0 - 160 > right) continue;
    if (bakeAhead(p, vx, p.float || (p.cave && !p.pl.pocket && !p.hid), l, right)) return true;
    if (p.temple) for (let c0 = p.x0; c0 < p.x1; c0 += DRESS_W) if (Math.min(p.x1, c0 + DRESS_W) + 220 > l && c0 - 220 < right && done(dressTile(p, c0, Math.min(p.x1, c0 + DRESS_W)))) return true;
    if (p.brick && p.w > 120 && done(railArt(p))) return true;
  }
  if (!road.sunk.hidden && l < 1500 && right > 970 && done(colWreck())) return true;
  if (!road.sunk.hidden) {
    if (l < 3300 && right > HOUSE.x0 - 80 && done(houseArt(0))) return true;
    if (l < HOUSE.x1 + 80 && right > 3220 && done(houseArt(1))) return true;
    if (l < CLIFF.x1 + 60 && right > CLIFF.x0 - 60 && done(cliffArt())) return true;
    if (l < HEAD.x + 200 && right > HEAD.x - 200 && done(statueArt())) return true;
    if (l < HEADWALL + 220 && right > HEADWALL - 220 && done(headwallArt())) return true;
    if (warmSmithy(l, right)) return true;
  }
  for (const pl of road.platforms) if (pl.sk === 'col' && pl.x + pl.w + 60 > l && pl.x - 60 < right && done(colArt(pl))) return true;
  return false;
}

// ---------- The way down at Rods' rock, and the cave-in ----------
// Nov 29 (Adrian: the stone cracking looked weird and unreal; as cinematic as it can be). Mine, unseen: fissures that run out from under
// your feet across the top and down the front, opening and spitting grit and dust; the slab sagging in a V over the drain under it; then it
// goes: the top falls in as broken slabs (pieces of the floor's own picture, brick and coping), the front lip snaps down in a notch, rubble,
// a dust plume, and you drop into the dark behind the lip (`drawWayFront` puts the front back over you). All in perspective (top `z`,
// front at -DZ). Read off `dp` (steps since you stopped) and the clock; the hole is [goal + A, goal + B].
const CAVE_A = -80;
const CAVE_B = 62;
const CAVE_T = 15; // the slab's thickness, seen where it broke
const XZ = (vx, x, y, z) => [vx + (x - vx) * sOf(z), yAt(y, z)];
// A line with its corners knocked about: each span cut in n, every new point pushed sideways a little.
function jag(r, pts, n, amp) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    for (let j = 1; j <= n; j++) {
      const u = j / n;
      const o = j === n ? 0 : (r() - 0.5) * 2 * amp;
      out.push([ax + (bx - ax) * u + (-(by - ay) / len) * o, ay + (by - ay) * u + ((bx - ax) / len) * o]);
    }
  }
  return out;
}
// The fissures: [where, points, when it starts (0-1 of the shake), how long it takes, how wide it opens]. 'top' points are [dx, z] on the
// floor's top; 'front' are [dx, dy] down the front from its top edge, stepping along the brick's joints as masonry cracks.
const CAVE_CRACKS = (() => {
  const r = seeded(4411);
  const t = (pts, at, dur, w) => ({ on: 'top', pts: jag(r, pts, 3, 2.2), at, dur, w });
  // Down a course, along a joint, down again.
  const f = (x0, y0, dir, steps, at, dur, w) => {
    const pts = [[x0, y0]];
    let x = x0;
    let y = y0;
    for (let i = 0; i < steps; i++) {
      y += 7 + r() * 3;
      x += (r() - 0.5) * 2.4;
      pts.push([x, y]);
      x += dir * (4 + r() * 10) * (r() < 0.2 ? -0.5 : 1);
      pts.push([x, y + (r() - 0.5) * 1.6]);
    }
    return { on: 'front', pts, at, dur, w };
  };
  return [
    t([[-8, -DZ], [-6, -6], [-10, 4], [-7, DZ - 2]], 0, 0.3, 4.6),
    f(-8, 0, -1, 2, 0.06, 0.3, 3.6),
    f(-12, 14, 1, 4, 0.2, 0.34, 2.6),
    t([[-9, 2], [-30, 6], [-52, 10], [-78, 13]], 0.18, 0.34, 2.8),
    t([[-7, -5], [16, -8], [40, -11], [60, -14]], 0.26, 0.32, 2.8),
    f(-38, 0, -1, 4, 0.36, 0.32, 2.2),
    f(26, 0, 1, 4, 0.42, 0.32, 2.2),
    t([[-30, 7], [-42, -1], [-56, -10], [-72, -15]], 0.5, 0.26, 2),
    t([[18, -9], [26, 2], [42, 9], [58, 13]], 0.56, 0.26, 2),
    t([[-34, 6], [-28, 14]], 0.6, 0.2, 1.2),
    t([[34, -10], [44, -2]], 0.64, 0.2, 1.2),
    t([[-74, 14], [-79, 0], [-76, -15]], 0.68, 0.22, 2),
    t([[57, 13], [62, 0], [60, -15]], 0.72, 0.22, 2),
    f(-77, 0, -1, 2, 0.8, 0.18, 1.8),
    f(60, 0, 1, 2, 0.84, 0.16, 1.8),
  ];
})();
// The hole's outline: its back edge (a lip of the top left at the back), its two ends, and the notch the front breaks down in, stepped
// course by course the way brickwork lets go.
const CAVE_EDGE = (() => {
  const r = seeded(5123);
  const back = [];
  for (let dx = CAVE_A + 7; dx <= CAVE_B - 7; dx += 6) back.push([dx + (r() - 0.5) * 3, DZ - 9 - r() * 4]);
  const sideL = jag(r, [[CAVE_A + 7, DZ - 11], [CAVE_A - 3, 2], [CAVE_A + 3, -DZ]], 3, 2.6);
  const sideR = jag(r, [[CAVE_B - 7, DZ - 11], [CAVE_B + 3, -2], [CAVE_B - 2, -DZ]], 3, 2.6);
  const notch = [];
  let x = CAVE_B - 2;
  while (x > CAVE_A + 3) {
    const w = Math.min(x - CAVE_A - 3, 8 + r() * 9);
    const u = (x - w / 2 - CAVE_A) / (CAVE_B - CAVE_A);
    const d = Math.max(3, Math.round((34 * Math.sin(Math.PI * u) ** 0.8) / 8 + (r() - 0.5) * 1.2) * 8);
    notch.push([x - r() * 2, d + (r() - 0.5) * 2], [x - w + r() * 2, d + (r() - 0.5) * 2]);
    x -= w;
  }
  notch.push([CAVE_A + 3, 0]);
  return { back, sideL, sideR, notch };
})();
let cave = null;
// The hole in screen (world) points: back edge, right end down, the notch along the front, left end up.
function holePts(vx, gx, y) {
  const { back, sideL, sideR, notch } = CAVE_EDGE;
  return [
    ...back.map(([dx, z]) => XZ(vx, gx + dx, y, z)),
    ...sideR.map(([dx, z]) => XZ(vx, gx + dx, y, z)),
    ...notch.map(([dx, d]) => XZ(vx, gx + dx, y + d, -DZ)),
    ...sideL.slice().reverse().map(([dx, z]) => XZ(vx, gx + dx, y, z)),
  ];
}
const path = (g, pts) => {
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
};
// A fissure, as far as it has run: dark, tapering to its tip, a shadowed upper lip and a lit lower one.
function fissure(g, pts, f, w) {
  if (f <= 0) return;
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let left = len * f;
  const run = [pts[0]];
  for (let i = 1; i < pts.length && left > 0; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const u = Math.min(1, left / d);
    run.push([ax + (bx - ax) * u, ay + (by - ay) * u]);
    left -= d;
  }
  g.lineCap = 'round';
  for (let i = 1; i < run.length; i++) {
    const k = 1 - (i - 1) / Math.max(1, run.length - 1);
    const [ax, ay] = run[i - 1];
    const [bx, by] = run[i];
    const lw = 0.4 + w * k * 0.72;
    g.strokeStyle = 'rgba(255,232,196,.32)';
    g.lineWidth = Math.max(0.6, lw * 0.45);
    g.beginPath();
    g.moveTo(ax + 0.3, ay + lw * 0.55);
    g.lineTo(bx + 0.3, by + lw * 0.55);
    g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.38)';
    g.lineWidth = lw + 1.2;
    g.beginPath();
    g.moveTo(ax, ay - 0.4);
    g.lineTo(bx, by - 0.4);
    g.stroke();
    g.strokeStyle = '#070504';
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(bx, by);
    g.stroke();
  }
}
const crackPts = (c, vx, gx, y) => c.pts.map(([dx, v]) => (c.on === 'top' ? XZ(vx, gx + dx, y, v) : XZ(vx, gx + dx, y + v, -DZ)));
// Grit and dust out of the open fissures while it shakes.
function caveSpit(g, vx, gx, y, k, ms) {
  for (let i = 0; i < 9; i++) {
    const c = CAVE_CRACKS[i % CAVE_CRACKS.length];
    if (k < c.at + 0.1) continue;
    const per = 520 + h2(i, 3) * 380;
    const u = ((ms + h2(i, 4) * per) % per) / per;
    const pts = crackPts(c, vx, gx, y);
    const [x0, y0] = pts[Math.floor(h2(i, 5) * (pts.length - 1))];
    glow(g, '150,138,118', x0 + (h2(i, 6) - 0.5) * 10 * u, y0 - 4 - u * 22, 5 + u * 14, 0.32 * Math.sin(u * Math.PI) * k);
    // A chip popping up out of it and falling back.
    const tt = u * 0.9;
    const cx = x0 + (h2(i, 7) - 0.5) * 30 * tt;
    const cy = y0 - (60 * tt - 90 * tt * tt);
    if (cy < y0 + 1) {
      g.fillStyle = '#0b0807';
      g.fillRect(cx - 1.4, cy - 1.4, 2.8, 2.8);
      g.fillStyle = h2(i, 8) < 0.5 ? '#9a6a4c' : '#b9a68a';
      g.fillRect(cx - 0.9, cy - 0.9, 1.8, 1.8);
    }
  }
}
const CAVE_G = 0.0019; // px per ms per ms, the pieces' fall
const BR3 = ['#3a2219', '#5e3826', '#7d5036', '#a07050'];
// The moment it goes: the top broken into slabs (each cut from a picture of the floor as it was), the notch's lip in three, rubble.
function caveBreak(g, vx, p, gx, now) {
  const y = p.y;
  const [bxa] = XZ(vx, gx + CAVE_A - 14, y, -DZ);
  const [bxb] = XZ(vx, gx + CAVE_B + 14, y, -DZ);
  const bya = yAt(y, DZ) - 26;
  const byb = yAt(y, -DZ) + 40;
  const q = Math.min(2, Math.max(1, g.getTransform().a || 1));
  const pic = canvas(Math.ceil((bxb - bxa) * q), Math.ceil((byb - bya) * q));
  const pg = pic.getContext('2d');
  pg.scale(q, q);
  pg.translate(-bxa, -bya);
  drawPieceAt(pg, vx, p, 0, false);
  pic.box = [bxa, bya, bxb - bxa, byb - bya];
  const r = seeded(Math.floor(now) % 9973 + 1);
  const cols = [CAVE_A + 3, CAVE_A + 28, -30, -8, 16, 40, CAVE_B - 2];
  const chunks = [];
  const add = (pts, front) => {
    const cx = pts.reduce((s, q2) => s + q2[0], 0) / pts.length;
    const cy = pts.reduce((s, q2) => s + q2[1], 0) / pts.length;
    chunks.push({ pts, cx, cy, vx: (cx - XZ(vx, gx - 6, y, 0)[0]) * 0.0016 + (r() - 0.5) * 0.03, vy: front ? -0.02 - r() * 0.04 : -0.04 - r() * 0.07, va: (r() - 0.5) * 0.009, front });
  };
  for (let i = 0; i < cols.length - 1; i++) {
    const a = cols[i] + (r() - 0.5) * 3;
    const b = cols[i + 1] + (r() - 0.5) * 3;
    const zm = (r() - 0.5) * 8;
    add([XZ(vx, gx + a, y, DZ - 10), XZ(vx, gx + b, y, DZ - 10), XZ(vx, gx + b + 2, y, zm), XZ(vx, gx + a - 1, y, zm + 2)], false);
    add([XZ(vx, gx + a - 1, y, zm + 2), XZ(vx, gx + b + 2, y, zm), XZ(vx, gx + b, y, -DZ), XZ(vx, gx + a, y, -DZ)], false);
  }
  // The lip: the front between its old top edge and the notch, in three.
  const notch = CAVE_EDGE.notch;
  for (const [a, b] of [[CAVE_A + 3, -36], [-36, -6], [-6, 26], [26, CAVE_B - 2]]) {
    const run = notch.filter(([dx]) => dx <= b + 0.1 && dx >= a - 0.1).map(([dx, d]) => XZ(vx, gx + dx, y + d, -DZ));
    add([XZ(vx, gx + a, y, -DZ), XZ(vx, gx + b, y, -DZ), ...run], true);
  }
  const bits = [];
  for (let i = 0; i < 34; i++) {
    const dx = CAVE_A + r() * (CAVE_B - CAVE_A);
    const front = i % 3 === 0;
    const [x0, y0] = XZ(vx, gx + dx, y + (front ? r() * 16 : 0), front ? -DZ : (r() - 0.5) * 2 * DZ);
    bits.push({ x: x0, y: y0, vx: (r() - 0.5) * 0.09, vy: -0.03 - r() * 0.12, s: 1.4 + r() * 3.6, a: r() * 6, va: (r() - 0.5) * 0.02, c: BR3[1 + Math.floor(r() * 3)], front });
  }
  return { at: now, pic, chunks, bits, vx };
}
function drawChunks(g, now, front) {
  if (!cave?.brk) return;
  const { pic, chunks, bits, at } = cave.brk;
  const t = now - at;
  const [bx, by, bw, bh] = pic.box;
  for (const c of chunks) {
    if (c.front !== front) continue;
    const dy = c.vy * t + 0.5 * CAVE_G * t * t;
    if (dy > 420) continue;
    g.save();
    g.translate(c.cx + c.vx * t, c.cy + dy);
    g.rotate(c.va * t);
    g.translate(-c.cx, -c.cy);
    g.beginPath();
    path(g, c.pts);
    g.save();
    g.clip();
    g.drawImage(pic, bx, by, bw, bh);
    // Its underside going dark as it turns away from the light.
    g.fillStyle = `rgba(4,4,4,${Math.min(0.55, t / 900).toFixed(3)})`;
    g.fill();
    g.restore();
    g.strokeStyle = 'rgba(8,5,4,.9)';
    g.lineWidth = 1.1;
    g.stroke();
    g.restore();
  }
  for (const b of bits) {
    if (b.front !== front) continue;
    const dy = b.vy * t + 0.5 * CAVE_G * t * t;
    if (dy > 420) continue;
    g.save();
    g.translate(b.x + b.vx * t, b.y + dy);
    g.rotate(b.a + b.va * t);
    g.fillStyle = '#0a0706';
    g.fillRect(-b.s / 2 - 0.7, -b.s / 3 - 0.7, b.s + 1.4, (b.s * 2) / 3 + 1.4);
    g.fillStyle = b.c;
    g.fillRect(-b.s / 2, -b.s / 3, b.s, (b.s * 2) / 3);
    g.restore();
  }
}
// The dark under the floor, seen through the hole: the slab's broken thickness at the back and both ends (brick, a lit top course), the
// drain going down black under it.
function caveThroat(g, vx, gx, y, pts) {
  g.save();
  g.beginPath();
  path(g, pts);
  g.clip();
  g.fillStyle = '#030404';
  g.fill();
  const { back, sideL, sideR } = CAVE_EDGE;
  const face = (edge, shade) => {
    const top = edge.map(([dx, z]) => XZ(vx, gx + dx, y, z));
    const low = top.slice().reverse().map(([x, yy], i) => [x, yy + CAVE_T + ((i * 7) % 5)]);
    g.beginPath();
    path(g, [...top, ...low]);
    g.fillStyle = BR3[1];
    g.fill();
    // Its courses: bricks of their own tones, staggered, mortar between.
    for (let row = 0; row < 3; row++)
      for (let i = row % 2; i < top.length - 1; i += 2) {
        const [x0, y0] = top[i];
        const [x1, y1] = top[Math.min(top.length - 1, i + 2)];
        g.fillStyle = BR3[(i * 5 + row * 3) % 3];
        g.beginPath();
        path(g, [[x0 + 0.7, y0 + 4 + row * 6], [x1 - 0.7, y1 + 4 + row * 6], [x1 - 0.7, y1 + 9 + row * 6], [x0 + 0.7, y0 + 9 + row * 6]]);
        g.fill();
      }
    g.beginPath();
    path(g, [...top, ...low]);
    g.fillStyle = `rgba(3,2,2,${shade})`;
    g.fill();
    // The flagstones' broken thickness along its top.
    g.strokeStyle = '#5c4f40';
    g.lineWidth = 2.2;
    g.beginPath();
    for (const [x, yy] of top) g.lineTo(x, yy + 1.4);
    g.stroke();
    g.strokeStyle = 'rgba(217,200,168,.4)';
    g.lineWidth = 0.7;
    g.beginPath();
    for (const [x, yy] of top) g.lineTo(x, yy + 0.4);
    g.stroke();
  };
  face(back, 0.74);
  face(sideL, 0.6);
  face(sideR, 0.84);
  // The floor's own shadow falling in from its rim, so it reads as a cut down into it, not a thing laid on it.
  g.strokeStyle = 'rgba(0,0,0,.55)';
  g.lineWidth = 9;
  g.beginPath();
  path(g, pts);
  g.stroke();
  // The drain's far wall, just made out down inside: a few courses going under into the dark.
  for (let row = 0; row < 4; row++) {
    const yy = XZ(vx, gx, y, DZ)[1] + CAVE_T + 6 + row * 9;
    g.fillStyle = `rgba(150,96,66,${(0.2 - row * 0.045).toFixed(3)})`;
    for (let dx = CAVE_A + (row % 2) * 9; dx < CAVE_B; dx += 18) g.fillRect(XZ(vx, gx + dx, y, DZ)[0], yy, 15, 6);
  }
  // Black down the drain under it, the slab's foot fading into it.
  const [, yb] = XZ(vx, gx, y, DZ);
  g.drawImage(throatSprite(), XZ(vx, gx + CAVE_A - 10, y, 0)[0], yb + 8, (CAVE_B - CAVE_A + 20) * sOf(0), 70);
  g.restore();
}
const throatSprite = () =>
  sprite('sk-throat', [0, 0, 64, 70], (g) => {
    g.fillStyle = vgrad(g, 0, 22, [[0, 'rgba(3,4,4,0)'], [1, 'rgba(3,4,4,1)']]);
    g.fillRect(0, 0, 64, 70);
  });
function drawWay(g, road, camp, now, l, right, vx) {
  const p = piecesOf(road).find((q) => q.pl.way);
  if (!p || p.x1 + 160 < l || p.x0 - 160 > right) return;
  const dp = camp?.dp ?? 0;
  const N = road.dropShake ?? DROP_SHAKE;
  const gx = road.goal.x;
  const y = p.y;
  if (!dp) cave = null;
  else cave ??= { t0: now };
  const ms = cave ? now - cave.t0 : 0;
  const k = cave ? Math.min(1, ms / ((N * 1000) / 30)) : 0;
  const broke = dp >= N;
  if (broke && !cave.brk) cave.brk = caveBreak(g, vx, p, gx, now);
  // The tremor builds; the halves over the hole tip in toward the split before it goes.
  const shake = broke || !dp ? 0 : (Math.sin(ms * 0.11) * 1.3 + Math.sin(ms * 0.27) * 0.8) * k * k;
  const sag = broke ? 0 : 0.055 * clamp01((k - 0.3) / 0.7) ** 2;
  const [hx0] = XZ(vx, gx + CAVE_A, y, -DZ);
  const [hx1] = XZ(vx, gx + CAVE_B, y, -DZ);
  const [mx] = XZ(vx, gx - 8, y, -DZ);
  const pts = broke ? holePts(vx, gx, y) : null;
  g.save();
  g.beginPath();
  if (broke) {
    g.rect(l - 400, -800, right - l + 800, H + 1600);
    path(g, pts);
    g.clip('evenodd');
  } else if (sag) {
    g.rect(l - 400, -800, hx0 - l + 400, H + 1600);
    g.rect(hx1, -800, right - hx1 + 400, H + 1600);
    g.clip();
  }
  g.translate(shake, 0);
  drawPieceAt(g, vx, p, 0, false, l, right);
  onPlane(g, vx, DZ - 2, () => put(g, railArt(p)));
  g.restore();
  if (sag) {
    for (const [a, b, pivot, sign] of [[hx0, mx, hx0, 1], [mx, hx1, hx1, -1]]) {
      g.save();
      g.beginPath();
      g.rect(a, -800, b - a, H + 1600);
      g.clip();
      g.translate(shake, 0);
      g.translate(pivot, y);
      g.rotate(sag * sign);
      g.translate(-pivot, -y);
      drawPieceAt(g, vx, p, 0, false, l, right);
      g.restore();
    }
    // The split opening between them.
    const [sx, sy] = XZ(vx, gx - 8, y, 0);
    g.fillStyle = '#050404';
    g.fillRect(sx - 0.8 + shake, sy - 12, 1.6 + sag * 50, 34);
  }
  if (!dp) return;
  if (broke) {
    caveThroat(g, vx, gx, y, pts);
    drawChunks(g, now, false);
    // The plume up out of it.
    const t = now - cave.brk.at;
    for (let i = 0; i < 26; i++) {
      const u = clamp01((t - i * 16) / (900 + h2(i, 9) * 600));
      if (u <= 0 || u >= 1) continue;
      const [px, py] = XZ(vx, gx + CAVE_A + ((i * 37) % (CAVE_B - CAVE_A)), y, 0);
      const r = 5 + 20 * u + h2(i, 3) * 6;
      glow(g, '122,98,78', px + (h2(i, 2) - 0.5) * 70 * u, py - 4 - 50 * Math.sqrt(u) * h2(i, 4), r * 1.5, 0.3 * (1 - u) * Math.min(1, u * 8), r * 0.7);
    }
    return;
  }
  // Bricks shoved out of line as it strains.
  for (const [dx, dy, bw, mx2, my2, at] of [[-24, 6, 14, -2.4, 1.8, 0.5], [6, 16, 13, 2.8, 2.6, 0.62], [-4, 28, 15, -1.6, 3.4, 0.74], [34, 7, 13, 2.2, 1.4, 0.82]]) {
    const u = clamp01((k - at) / 0.12);
    if (!u) continue;
    const [bx, by] = XZ(vx, gx + dx, y + dy, -DZ);
    g.fillStyle = '#0a0605';
    g.fillRect(bx + shake - 0.5, by - 0.5, bw + 1, 8);
    g.save();
    g.beginPath();
    g.rect(bx + shake + mx2 * u, by + my2 * u, bw, 7);
    g.clip();
    g.translate(shake + mx2 * u, my2 * u);
    drawPieceAt(g, vx, p, 0, false, l, right);
    g.restore();
  }
  g.save();
  g.translate(shake, 0);
  for (const c of CAVE_CRACKS) fissure(g, crackPts(c, vx, gx, y), clamp01((k - c.at) / c.dur), c.w * (0.45 + 0.55 * k));
  caveSpit(g, vx, gx, y, k, ms);
  g.restore();
}
// Over you, once it's gone: the floor's front put back below the notch, so you drop out of sight behind its broken lip, then the lip's own
// pieces tumbling down in front of it.
function drawWayFront(g, road, camp, now, l, right, vx) {
  if (!cave?.brk || !((camp?.dp ?? 0) >= (road.dropShake ?? DROP_SHAKE))) return;
  const p = piecesOf(road).find((q) => q.pl.way);
  if (!p || p.x1 + 160 < l || p.x0 - 160 > right) return;
  const gx = road.goal.x;
  const y = p.y;
  const run = CAVE_EDGE.notch.map(([dx, d]) => XZ(vx, gx + dx, y + d, -DZ));
  g.save();
  g.beginPath();
  path(g, [...run, [run[run.length - 1][0] - 4, H + 400], [run[0][0] + 4, H + 400]]);
  g.clip();
  drawPieceAt(g, vx, p, 0, false, l, right);
  g.restore();
  // The broken edge: a dark break, each step's brick end lit along its top.
  g.strokeStyle = '#080605';
  g.lineWidth = 2.4;
  g.lineJoin = 'miter';
  g.beginPath();
  for (const [x, yy] of run) g.lineTo(x, yy);
  g.stroke();
  for (let i = 0; i + 1 < run.length - 1; i += 2) {
    const [x0, y0] = run[i];
    const [x1] = run[i + 1];
    g.fillStyle = BR3[(i / 2) % 2 ? 3 : 2];
    g.fillRect(x1 + 0.8, y0 + 1.2, Math.max(0, x0 - x1 - 1.6), 3.4);
    g.fillStyle = 'rgba(255,226,190,.45)';
    g.fillRect(x1 + 0.8, y0 + 1.2, Math.max(0, x0 - x1 - 1.6), 0.9);
  }
  drawChunks(g, now, true);
}

const beamSprite = () =>
  sprite('sk-beam', [-90, -10, 200, 520], (g) => {
    g.fillStyle = hgrad(g, -60, 110, [[0, 'rgba(255,240,200,0)'], [0.5, 'rgba(255,240,200,1)'], [1, 'rgba(255,240,200,0)']]);
    g.beginPath();
    g.moveTo(-30, -10);
    g.lineTo(30, -10);
    g.lineTo(110, 500);
    g.lineTo(-10, 500);
    g.fill();
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = vgrad(g, -10, 500, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(-90, -10, 200, 520);
  });
const coolBeam = () =>
  sprite('sk-beamc', [-90, -10, 200, 520], (g) => {
    g.fillStyle = hgrad(g, -60, 110, [[0, 'rgba(190,236,255,0)'], [0.5, 'rgba(190,236,255,1)'], [1, 'rgba(190,236,255,0)']]);
    g.beginPath();
    g.moveTo(-24, -10);
    g.lineTo(24, -10);
    g.lineTo(104, 500);
    g.lineTo(-16, 500);
    g.fill();
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = vgrad(g, -10, 500, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(-90, -10, 200, 520);
  });
const vignette = () =>
  sprite('sk-vig', [0, 0, 320, 180], (g) => {
    const f = g.createRadialGradient(160, 90, 60, 160, 90, 200);
    f.addColorStop(0, 'rgba(0,0,0,0)');
    f.addColorStop(1, 'rgba(0,0,0,.55)');
    g.fillStyle = f;
    g.fillRect(0, 0, 320, 180);
  });

// Over everyone: the near water over the floors' feet, foam where it meets them, the flue filling, then the light over it all; the
// lamps' flames, the grates' beams, spores and drips, the dark at the edges.
export function drawSunkOver(g, road, seen, camp, now) {
  const l = seen.l;
  const right = seen.l + seen.w;
  const vx = (l + right) / 2;
  const hidden = !!road.sunk.hidden;
  const u = drainAt(road, vx);
  if (!hidden) drawWayFront(g, road, camp, now, l, right, vx);
  // Area 9's near water over the floors' feet, its surface line rocking.
  const sw = Math.sin(now / 1300) * 1.2;
  const dk = hidden ? 0 : drainK();
  const fullWater = 1 - dk;
  g.globalAlpha = fullWater;
  g.drawImage(nearWater(1), l - 20, NEAR + sw + dk * 60, right - l + 40, 320);
  g.globalAlpha = 1;
  if (hidden) for (let n = Math.floor((l - 750) / 1100); n * 1100 + 355 < right; n++) stamp(g, sigilSprite(), n * 1100 + 550, WATER_Y + 46);
  // The lamps in it.
  for (const [x0, y0, k] of lampsOf(road)) {
    if (x0 < l - 200 || x0 > right + 200) continue;
    const [x] = flame(x0, y0, k);
    glow(g, k === 2 ? '120,200,255' : '255,180,90', x, WATER_Y + 30, 18, 0.22, 40);
  }
  if (!hidden && SMITH.x > l - 300 && SMITH.x < right + 300) glow(g, '255,130,50', SMITH.x + 70, WATER_Y + 30, 40, 0.25, 50);
  g.globalAlpha = fullWater;
  g.strokeStyle = 'rgba(150,180,150,.32)';
  g.lineWidth = 1.3;
  g.beginPath();
  for (let x = Math.floor(l / 6) * 6 - 6; x <= right + 6; x += 6) g.lineTo(x, NEAR + sw + 1.2 * Math.sin(x / 23 + now / 420) + 0.8 * Math.sin(x / 9 - now / 300));
  g.stroke();
  // Its line round what stands in it.
  g.strokeStyle = 'rgba(170,184,140,.35)';
  g.lineWidth = 1.4;
  for (const p of piecesOf(road)) {
    if (p.float || p.foot < WATER_Y || p.x1 < l - 20 || p.x0 > right + 20) continue;
    g.beginPath();
    for (let x = Math.max(p.x0, l - 20); x <= Math.min(p.x1, right + 20); x += 5) g.lineTo(x, NEAR + 1 + Math.sin(x / 9 + now / 340) * 0.9);
    g.stroke();
  }
  if (!hidden && l < 1500 && right > 970)
    for (const [a, b] of COLS_FEET) {
      g.beginPath();
      for (let x = a; x <= b; x += 5) g.lineTo(x, NEAR + 1 + Math.sin(x / 9 + now / 340) * 0.9);
      g.stroke();
    }
  g.globalAlpha = 1;
  const fy = camp?.sk?.w === undefined ? undefined : camp.sk.w + dk * 110;
  if (dk > 0) {
    // Drained: the walkways' feet go down into the dark, no cut line at their foot.
    g.globalAlpha = dk;
    g.drawImage(abyssSprite(), l - 20, NEAR - 70, right - l + 40, H + 600);
    g.globalAlpha = 1;
  }
  if (!hidden && fy !== undefined && dk < 1 && FLUE.x0 < right && FLUE.x1 > l) {
    // From under the smith's walkway's end, so it meets its wall. Dec 6 (Adrian: blend it on the stone): its left side runs down the
    // walkway's brick end course by course (mossart.js `inset`, on the front's plane), not a ruled line beside it.
    const smithP = piecesOf(road).find((p) => p.x1 === FLUE_START + 2 && p.y === SMITH.y);
    const sF = sOf(-DZ);
    const endAt = (ys) => (smithP ? pr(vx, smithP.x1 - inset(smithP, 1, VY + (ys - VY) / sF - smithP.y), 0, -DZ)[0] : FLUE_START);
    const a = Math.max(l - 10, FLUE_START - 30);
    const b = Math.min(right + 10, FLUE_END);
    // Its right end thins away into the dark under the street: the surface bends down to nothing, never a cut.
    const edge = (x) => {
      const y = fy + Math.sin(x * 0.045 + now / 260) * 1.8 + Math.sin(x * 0.11 - now / 170) * 0.9;
      const k = clamp01((x - (FLUE_END - FLUE_FADE)) / FLUE_FADE);
      return mix(y, NEAR + 2, k * k * (3 - 2 * k));
    };
    const x0 = Math.max(a, endAt(edge(FLUE_START)));
    g.save();
    g.beginPath();
    for (let ys = NEAR + 2; ys >= edge(x0); ys -= 4) g.lineTo(Math.max(a, endAt(ys)), ys);
    for (let x = x0; x <= b; x += 8) g.lineTo(x, edge(x));
    g.lineTo(b, NEAR + 2);
    g.closePath();
    g.clip();
    g.globalAlpha = 0.8 * fullWater;
    g.drawImage(nearWater(1), a, fy - 6, b - a, NEAR + 18 - fy);
    g.restore();
    g.globalAlpha = fullWater;
    g.strokeStyle = 'rgba(150,180,150,.6)';
    g.lineWidth = 1.6;
    g.beginPath();
    for (let x = x0; x <= b; x += 8) (x === x0 ? g.moveTo(x, edge(x)) : g.lineTo(x, edge(x)));
    g.stroke();
    if (x0 > l - 40) {
      // Where it meets the brick: the water climbs it a little in a pale curl, a few flecks of foam bobbing against it, the stone over
      // it dark with wet.
      const y0 = edge(x0);
      g.fillStyle = 'rgba(8,14,10,.35)';
      g.fillRect(x0 - 5, y0 - 7, 5, 7);
      g.strokeStyle = 'rgba(206,226,206,.55)';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(x0, y0 - 2.5);
      g.quadraticCurveTo(x0 + 3, y0 + 0.5, x0 + 14, y0);
      g.stroke();
      g.fillStyle = 'rgba(220,234,214,.6)';
      for (let i = 0; i < 4; i++) {
        const k = Math.sin(now / 380 + i * 1.9);
        g.beginPath();
        g.ellipse(x0 + 4 + i * 6 + k, y0 + Math.sin(now / 260 + i) * 0.8, 1.6 + 0.6 * k, 0.9, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.fillStyle = 'rgba(196,204,140,.5)';
    for (let x = Math.ceil(a / 22) * 22; x < b; x += 22) {
      const k = Math.sin(x * 0.31 + now / 300);
      if (k > 0.2) g.fillRect(x, edge(x) - 0.5, 6 + k * 8, 1.8);
    }
    g.globalAlpha = 1;
  }
  // The swimmers' wakes, behind them.
  g.strokeStyle = 'rgb(220,236,214)';
  g.lineWidth = 1.2;
  for (const b of camp?.bb ?? []) {
    if (b[1] !== WATER_Y || b[3] !== 0 || b[0] < l - 30 || b[0] > right + 30) continue;
    const k = (now / 900 + b[0] * 0.01) % 1;
    g.globalAlpha = 0.5 * (1 - k);
    g.beginPath();
    g.ellipse(b[0] - b[2] * 8, SWIM, 12 + k * 18, 3 + k * 3, 0, 0, Math.PI * 2);
    g.stroke();
  }
  g.globalAlpha = 1;

  drawLight(g, road, seen);

  // The flames themselves, flickering.
  for (const [x0, y0, k] of lampsOf(road)) {
    if (x0 < l - 200 || x0 > right + 200) continue;
    const [x, y] = flame(x0, y0, k);
    const f = 0.85 + 0.12 * Math.sin(now / 90 + x0) * Math.sin(now / 37 + y0);
    light(g, LAMP_C[k], x, y, 60 * f, 0.18);
    light(g, k === 2 ? '210,240,255' : '255,230,170', x, y, 14 * f, 0.55);
  }
  if (!hidden) {
    if (SMITH.x > l - 300 && SMITH.x < right + 300) {
      const f = 0.8 + 0.2 * Math.sin(now / 70) * Math.sin(now / 23);
      light(g, '255,130,50', SMITH.x + 70, SMITH.y - 40, 120 * f, 0.22);
      const ph = (now / SWING) % 1;
      // Every fourth beat he looks the piece over instead (sunkworks.js): no blow, no flash.
      if (ph > 0.62 && ph < 0.74 && Math.floor(now / SWING) % 4 !== 3) light(g, '255,210,120', SMITH.x + 4, SMITH.y - 26, 90, 0.6 * (1 - (ph - 0.62) / 0.12));
    }
    const op = g.globalCompositeOperation;
    g.globalCompositeOperation = 'lighter';
    const ra = linesOf(road).roofAt;
    for (const x of GRATES) {
      if (x < l - 300 || x > right + 300) continue;
      g.globalAlpha = 0.09 + 0.035 * Math.sin(now / 2600 + x);
      stamp(g, beamSprite(), x, ra(x) - 20);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = op;

  }
  if (hidden) {
    const op = g.globalCompositeOperation;
    g.globalCompositeOperation = 'lighter';
    for (const [x, top] of shaftsOf(road)) {
      if (x < l - 300 || x > right + 300) continue;
      g.globalAlpha = 0.11 + 0.04 * Math.sin(now / 2600 + x);
      stamp(g, coolBeam(), x, top);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = op;
    // Now and then a pulse of light runs along a frieze's runes; the sealed door's sigil breathes.
    onPlane(g, vx, -DZ, () => {
      for (const p of piecesOf(road)) {
        if (!p.temple || p.x1 < l - 40 || p.x0 > right + 40) continue;
        const x = p.x0 - 400 + ((now * 0.07 + p.x0 * 7) % (p.w + 800));
        if (x > p.x0 && x < p.x1) light(g, RUNE, x, p.y + 15, 40, 0.24, 13);
      }
    });
    if (road.goal.x + 200 > l && road.goal.x - 200 < right) {
      const b = Math.sin(now / 800);
      onPlane(g, vx, DZ - 4, () => light(g, RUNE, road.goal.x, road.goal.y - 118, 48 + 6 * b, 0.26 + 0.08 * b));
    }
  }
  // Spores in the cave, drips in the drains. Pinned to the world in columns (never to the screen), rising floor to roof / falling roof to water.
  const lines = linesOf(road);
  const col = (c, k) => seeded((((c % 5000) + 5000) % 5000) * 4 + k + 1);
  if (u < 1) {
    g.fillStyle = hidden ? 'rgba(190,230,255,.6)' : 'rgba(200,240,170,.5)';
    for (let c = Math.floor((l - 40) / 150); c <= Math.floor((right + 40) / 150); c++) {
      for (let k = 0; k < 2; k++) {
        const r = col(c, k);
        // The hidden cave's motes: most the runes' blue, some gold.
        if (hidden) g.fillStyle = (c + k) % 3 ? 'rgba(190,236,250,.7)' : 'rgba(250,222,150,.7)';
        const bx = c * 150 + r() * 150;
        const top = lines.roofAt(bx);
        const h = lines.floorAt(bx) - top;
        const t = (r() + now * (0.00003 + r() * 0.00003)) % 1;
        g.globalAlpha = (1 - u) * Math.sin(Math.PI * t) * 0.8;
        g.beginPath();
        g.arc(bx + Math.sin(now / 2400 + c * 3 + k) * 14, top + h * (1 - t), 1 + r(), 0, Math.PI * 2);
        g.fill();
      }
    }
    g.globalAlpha = 1;
  }
  if (u > 0 && !hidden) {
    g.strokeStyle = 'rgba(200,210,170,.45)';
    g.lineWidth = 1.2;
    g.globalAlpha = u;
    for (let c = Math.floor(l / 110); c <= Math.floor(right / 110); c++) {
      const r = col(c, 3);
      const x = c * 110 + r() * 110;
      const top = lines.roofAt(x);
      const y = top + ((now * (0.25 + r() * 0.2) + r() * 600) % Math.max(40, WATER_Y - top));
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y + 7);
      g.stroke();
    }
    g.globalAlpha = 1;
  }
  g.drawImage(vignette(), l - 10, seen.t - 10, seen.w + 20, seen.h + 20);
}
