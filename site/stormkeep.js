// Area 20, The Storm Keep (Dec 15). The user's words: Kalpe and Mae's cherry map out ("boring, not epic"), their pick "Storm Keep",
// "a japanese one ... with tons of foliages, bamboos maybe", "it would rain, i love that cuz it didnt rain here yet", still the fight where
// they both die, floors that move or break, in PvP once 2.5D; on the concept art: "needs some fixing on those 3dness".
//
// Their clan's castle on its stone bases in the game's first storm, at night. Every floor is its own built thing, standing on what holds it
// up (docs/2.5d.md): the terrace is the top of the keep's stone base; the two turrets stand on their own bases, their walks are timber
// balconies off them on brackets and posts, their roofs' ridges the floors above; the keep's gallery is a timber veranda on posts down to
// the terrace, and its two roofs' ridges are the top floors, each roof the top of the storey under it, each storey standing on the floor
// below. The buildings stand behind the play line (their walls at WALL_Z), their ends facing the middle drawn in depth. Bamboo and black
// pines fill every gap and frame both edges; the hills behind go back into the rain in hazed layers.
//
// Built the Five Eaves' way (eaves.js, the War Room's light): the world on its own layer, a cool storm light map multiplied over it and the
// lanterns' and windows' warmth added, both masked to it; the fighters lit by the same numbers (`keepSun`). The crown (the keep's top
// storey, its roof and its mast) is its own lit layer, drawn live, so it can break off in the fight (keepstorm.js) and fall. Live behind
// the fighters: the lanterns swinging, the far lightning, the rain, the mist; over them: the near rain, the splashes on every floor, the
// drips off the eaves, a strike's crackle and bolt and its flash.
//
// Style (CLAUDE.md): flat painted, black and gold, the night navy; no red or purple, no coloured glows (the lanterns' warmth is lamplight).
// Mine, unseen by anyone yet: every shape, colour and number in here.
import { TAU, canvas, clamp01, glow, mix, seeded, vgrad } from './paint.js';
import { DZ, drawTop, onPlane, pr, sides, sOf, yAt } from './depth.js';
import { MAPS, STEPS_PER_SEC, STORM_KEEP, VOW_CLIMB } from './sim.js';
import { BOLT, CRASH, KEEP_MASTS, SPARK } from './keepstorm.js';
import { SHAKE_ROOM, clanCrest } from './art.js';
import { mass } from './townleaves.js';
import { play, setBeds } from './audio.js';

export const KEEP_MAP = STORM_KEEP;
const VX = 480;
const P = (x, y, z) => pr(VX, x, y, z);
const FLOORS = MAPS[STORM_KEEP].platforms;
const [TER, WWALK, GAL, EWALK, WROOF, KROOF, EROOF, WLEDGE, SCAF, CROWN] = FLOORS;
// The keep stands right of middle (Dec 15, second pass): its middle, and a keep x drawn round 480 moved onto it.
const KC = KROOF.x + KROOF.w / 2;
const kx = (x) => KC + x - 480;
// The breach in the outer wall, between what's left of the wall's top and the keep's terrace: open air down into the ravine.
const BREACH = [WLEDGE.x + WLEDGE.w, TER.x];
// The buildings' fronts, just behind the floors' back edges, and how deep they run back.
const WALL_Z = 20;
const BASE_Z = 64;
const BACK_Z = 104;
// The roofs' tile skirts under the ridges you stand on.
const SKIRT = 26;
// How far the eaves stand out toward you past the floor's front (deep eaves: the roofs read as solids hanging over the walls).
const EAVE_Z = -DZ - 18;
// Where the stone bases go down into the ravine's mist.
const FOOT = 660;
const MIST_Y = 488;

// The buildings, in the world's numbers: the keep's three storeys (the third, the crown, is its own layer), each turret's two.
const K1 = { x0: kx(330), x1: kx(630), y0: GAL.y, y1: TER.y + 3 };
const K2 = { x0: kx(398), x1: kx(562), y0: KROOF.y + SKIRT - 2, y1: GAL.y + 2 };
const K3 = { x0: kx(434), x1: kx(526), y0: CROWN.y + SKIRT - 2, y1: KROOF.y + 2 };
// The west turret: a tall plastered tower standing back from the play line on its own stone base, its walk out in front over the drop.
// The east gate tower: smaller, one room on its walk, the walk on timber legs braced down into the ravine (open, so you see the air).
const K1_WIN = [kx(366), kx(418), kx(542), kx(594)];
const TURRETS = [
  { up: { x0: 134, x1: 214, y0: WROOF.y + SKIRT - 2, y1: WWALK.y + 2 }, low: { x0: 128, x1: 220, y0: WWALK.y, y1: 462 }, base: { x0: 130, x1: 218, y: 462 }, roof: WROOF, walk: WWALK },
  { up: { x0: 768, x1: 834, y0: EROOF.y + SKIRT - 2, y1: EWALK.y + 2 }, legs: [EWALK.x + 10, EWALK.x + EWALK.w - 12], roof: EROOF, walk: EWALK },
];

// ---------- Small helpers (eaves.js's) ----------
const hash = (a, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const ell = (g, c, x, y, rx, ry, a = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.05, rx), Math.max(0.05, ry), a, 0, TAU);
  g.fill();
};
function path(g, pts) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
}
function fillPts(g, pts, c) {
  path(g, pts);
  g.fillStyle = c;
  g.fill();
}
const rgb = ([r, gg, b], d = 0, a = 1) => `rgba(${Math.round(Math.max(0, Math.min(255, r + d)))},${Math.round(Math.max(0, Math.min(255, gg + d)))},${Math.round(Math.max(0, Math.min(255, b + d)))},${a})`;
function wander(seed, amp, scale) {
  const r = seeded(seed);
  const ph = [r() * 9, r() * 9, r() * 9];
  return (x) => amp * (0.55 * Math.sin(x / scale + ph[0]) + 0.3 * Math.sin(x / (scale * 0.43) + ph[1]) + 0.15 * Math.sin(x / (scale * 0.19) + ph[2]));
}
const sheet = (g, c, x, y, rx, ry, a) => glow(g, c, x, y, rx, a, ry);
// A canvas the size of the bake's box, for a layer of its own.
const layer = (wide, tall, q) => canvas(wide * q, tall * q);

// ---------- Materials (in the storm's light: everything cool, wet, darker than dry) ----------
const WOOD = [[150, 118, 86], [100, 76, 54], [56, 42, 30], [24, 17, 12]];
const LACQ = ['#3c2e26', '#231a14', '#120c08', '#070403'];
const GILT = '#c9a24a';
const GILT_LIT = '#ecd08a';
const GILT_DK = '#7a5a22';
const STONE = [[128, 130, 136], [96, 98, 104], [66, 68, 76], [34, 36, 42]];
const PLASTER = [[206, 204, 196], [176, 174, 168], [132, 132, 132]];
const BOARD = ['#2a2522', '#1a1614', '#0d0b0a'];
const TILE = ['#5a6374', '#3c4352', '#2a303c', '#171b23'];
const SKYLIT = (a) => `rgba(206,214,234,${a})`;

// ---------- The sky: a storm at night, the cloud's underside pale where the lightning lives in it ----------
const SKY_STOPS = [[0, '#060b15'], [0.3, '#0b1424'], [0.62, '#152139'], [0.86, '#1f2d47'], [1, '#26354f']];
function sky(g, left, top, wide, tall) {
  g.fillStyle = vgrad(g, top, 520, SKY_STOPS);
  g.fillRect(left, top, wide, tall);
  // The glow of lightning deep in the cloud, far off left and right: soft, no edge.
  glow(g, '150,164,200', 140, 120, 420, 0.16, 200);
  glow(g, '150,164,200', 900, 170, 380, 0.11, 170);
  // Behind the keep the cloud thins: a pale break the castle stands dark against (its silhouette reads first).
  glow(g, '112,128,168', KC, 250, 420, 0.42, 190);
  glow(g, '150,164,204', KC, 280, 220, 0.22, 90);
  // Three banks of cloud, far to near; each one lobed mass with a pale crown and a dark ragged belly.
  cloudBank(g, left, wide, 300, 46, 9101, [[38, 50, 74], [62, 76, 104], [26, 34, 52]], 0.75);
  cloudBank(g, left, wide, 190, 64, 9131, [[28, 38, 60], [58, 70, 98], [16, 22, 36]], 0.85);
  cloudBank(g, left, wide, 40, 90, 9161, [[18, 26, 44], [46, 58, 84], [9, 13, 24]], 0.95);
  // Wind-torn scud streaming right under the banks: long thin shreds, never in rows.
  const r = seeded(9201);
  for (let i = 0; i < Math.round(wide / 40); i++) {
    const x = left - 120 + r() * (wide + 240);
    const y = 70 + r() * 260;
    const w = 90 + r() * 220;
    const h = 2.5 + r() * 5;
    g.fillStyle = `rgba(${54 + r() * 24},${66 + r() * 24},${92 + r() * 24},${(0.14 + r() * 0.2).toFixed(3)})`;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + w * 0.5, y - h, x + w, y + h * 0.3);
    g.quadraticCurveTo(x + w * 0.45, y + h, x, y);
    g.fill();
  }
}
// One bank: lobes along a wandering line, filled as one shape; lit from above-left where its tops catch the far lightning, its belly
// darker and torn into hanging shreds (no rows of scallops).
function cloudBank(g, left, wide, y, h, seed, [base, lit, belly], a) {
  const q = Math.abs(g.getTransform().a) || 1;
  const x0 = left - 160;
  const x1 = left + wide + 160;
  const C = canvas((x1 - x0) * q * 0.5, (h * 3.2) * q * 0.5);
  const c = C.getContext('2d');
  c.setTransform(q * 0.5, 0, 0, q * 0.5, -x0 * q * 0.5, -(y - h * 1.6) * q * 0.5);
  const r = seeded(seed);
  const lobes = [];
  const wy = wander(seed + 1, h * 0.45, 140);
  // Clusters with gaps between them (the sky shows through), each a heap: big lobes in its middle, small ones at its ends.
  for (let x = x0; x < x1; ) {
    const span = 160 + r() * 260;
    for (let u = 0; u < span; u += 18 + r() * 26) {
      const heap = Math.sin((u / span) * Math.PI);
      const rad = h * (0.25 + heap * (0.5 + r() * 0.55));
      lobes.push([x + u, y + wy(x + u) - rad * 0.35 + (1 - heap) * h * 0.3, rad * (1.1 + r() * 0.8), rad]);
    }
    x += span + (r() < 0.6 ? 40 + r() * 140 : -30);
  }
  const blob = (dx, dy, col, k = 1) => {
    c.fillStyle = col;
    c.beginPath();
    for (const [lx, ly, rx, ry] of lobes) {
      c.moveTo(lx + dx + rx * k, ly + dy);
      c.ellipse(lx + dx, ly + dy, rx * k, ry * k, 0, 0, TAU);
    }
    c.fill();
  };
  blob(0, 0, rgb(lit));
  c.globalCompositeOperation = 'source-atop';
  blob(1.5, 3.5, rgb(base));
  blob(3, h * 0.4, rgb(belly));
  c.globalCompositeOperation = 'source-over';
  // Shreds hanging off the belly, leaning with the wind.
  for (let i = 0; i < lobes.length; i++) {
    if (r() < 0.45) continue;
    const [lx, ly, rx, ry] = lobes[i];
    const sx = lx + (r() - 0.5) * rx;
    const sy = ly + ry * 0.7;
    const len = 10 + r() * h * 0.6;
    c.fillStyle = rgb(belly, 0, 0.8);
    c.beginPath();
    c.moveTo(sx - 9, sy - 4);
    c.quadraticCurveTo(sx + len * 0.3, sy + len * 0.5, sx + len * 0.7, sy + len);
    c.quadraticCurveTo(sx + len * 0.2, sy + len * 0.3, sx + 12, sy - 4);
    c.closePath();
    c.fill();
  }
  g.globalAlpha = a;
  g.drawImage(C, x0, y - h * 1.6, x1 - x0, h * 3.2);
  g.globalAlpha = 1;
}

// ---------- Far away: ranges in the rain, a far town's windows, the forest below the keep ----------
function far(g, left, wide) {
  const x0 = left - 60;
  const x1 = left + wide + 60;
  // Ranges, back to front, each darker and nearer; rain veils hang between them.
  const ranges = [
    [336, 70, 9301, [50, 62, 88]],
    [376, 78, 9311, [38, 49, 72]],
    [420, 64, 9321, [27, 36, 55]],
  ];
  ranges.forEach(([y, amp, seed, col], i) => {
    const wv = wander(seed, amp, 180 - i * 30);
    const pk = wander(seed + 5, amp * 0.5, 40);
    g.fillStyle = rgb(col);
    g.beginPath();
    g.moveTo(x0, 560);
    for (let x = x0; x <= x1; x += 6) g.lineTo(x, y - Math.abs(wv(x)) - Math.max(0, pk(x)) * 0.6);
    g.lineTo(x1, 560);
    g.closePath();
    g.fill();
    // The rain hanging in front of it: soft veils, leaning with the wind.
    const r = seeded(seed + 9);
    for (let k = 0; k < Math.round(wide / 260); k++) {
      const vx = x0 + r() * (x1 - x0);
      g.save();
      g.translate(vx, y - 120);
      g.transform(1, 0, 0.32, 1, 0, 0);
      g.fillStyle = vgrad(g, 0, 170, [[0, 'rgba(120,134,164,0)'], [0.4, `rgba(120,134,164,${(0.08 + r() * 0.06).toFixed(3)})`], [1, 'rgba(120,134,164,0)']]);
      g.fillRect(-40 - r() * 60, 0, 80 + r() * 140, 170);
      g.restore();
    }
    // Mist lying in each valley.
    for (let x = x0; x < x1; x += 200) sheet(g, '96,110,140', x + hash(x, i) * 90, y + 26, 190, 16, 0.22);
  });
  // A far castle town at the foot of the ranges: a few warm windows, a pagoda's silhouette.
  const r = seeded(9341);
  for (let i = 0; i < Math.round(wide / 34); i++) {
    const x = x0 + r() * (x1 - x0);
    if (x > kx(300) && x < kx(660)) continue;
    const y = 452 + r() * 22;
    g.fillStyle = `rgba(255,${190 + r() * 30},${110 + r() * 40},${(0.35 + r() * 0.4).toFixed(3)})`;
    g.fillRect(x, y, 1.2 + r() * 1.4, 1 + r() * 0.8);
  }
  for (const [px, s] of [[-140, 0.9], [1080, 1.1]]) {
    g.fillStyle = 'rgb(22,30,46)';
    for (let k = 0; k < 4; k++) {
      const w = (26 - k * 5) * s;
      const y = 470 - k * 13 * s;
      g.beginPath();
      g.moveTo(px - w, y);
      g.quadraticCurveTo(px, y - 6 * s, px + w, y);
      g.lineTo(px + w * 0.55, y - 5 * s);
      g.lineTo(px - w * 0.55, y - 5 * s);
      g.closePath();
      g.fill();
      g.fillRect(px - w * 0.42, y - 1, w * 0.84, 9 * s);
    }
    g.fillRect(px - 0.8, 470 - 66 * s, 1.6, 16 * s);
  }
  // The forest on the slopes under the keep, dark pine crowns in the rain.
  const fr = seeded(9351);
  for (let x = x0; x < x1; x += 22 + fr() * 18) {
    const y = 468 + Math.abs(wander(9353, 14, 90)(x));
    mass(g, fr, x, y, 22 + fr() * 16, 14 + fr() * 8, ['rgb(14,22,30)', 'rgb(20,32,40)', 'rgb(30,44,54)', 'rgb(38,54,62)'], true);
  }
}

// ---------- Foliage: bamboo, black pines, ferns ----------
// A stand of bamboo: culms rising and bending with the wind (to the right), a node every so often, sprays of thin leaves near the top.
// `tone` 0 near and dark, 1 far and hazed. Deterministic from the seed.
function bamboo(g, seed, x0, x1, foot, top, tone, n, opt = {}) {
  const r = seeded(seed);
  const cool = (c, k) => [mix(c[0], 58, k), mix(c[1], 72, k), mix(c[2], 96, k)];
  const STALK = [[86, 112, 74], [58, 80, 52], [34, 48, 32], [16, 22, 16]].map((c) => cool(c, tone * 0.75));
  const LEAF = [[60, 88, 54], [40, 62, 40], [24, 38, 26], [90, 120, 76]].map((c) => cool(c, tone * 0.75));
  const culms = [];
  for (let i = 0; i < n; i++) culms.push({ x: x0 + r() * (x1 - x0), h: (foot - top) * (0.7 + r() * 0.3), w: (opt.w ?? 4) * (0.7 + r() * 0.6), bend: (opt.bend ?? 26) * (0.5 + r()), s: r() });
  culms.sort((a, b) => b.w - a.w);
  for (const c of culms) {
    const at = (u) => [c.x + c.bend * u * u, foot - c.h * u];
    // The culm: a dark edge, the body, its lit left side (the sky), a node ring every 16-26.
    const pts = Array.from({ length: 13 }, (_, k) => at(k / 12));
    const w = (u) => c.w * (1 - u * 0.55);
    const side = (s) => pts.map(([x, y], k) => [x + s * w(k / 12) * 0.5, y]);
    path(g, [...side(-1.25), ...side(1.25).reverse()]);
    g.fillStyle = rgb(STALK[3]);
    g.fill();
    path(g, [...side(-1), ...side(1).reverse()]);
    g.fillStyle = rgb(STALK[1], (c.s - 0.5) * 18);
    g.fill();
    path(g, [...side(-1), ...side(-0.2).reverse()]);
    g.fillStyle = rgb(STALK[0], (c.s - 0.5) * 18);
    g.fill();
    for (let u = 0.04 + c.s * 0.05; u < 0.98; u += 0.07 + r() * 0.05) {
      const [nx, ny] = at(u);
      const ww = w(u);
      g.fillStyle = rgb(STALK[3], 0, 0.9);
      g.fillRect(nx - ww * 0.62, ny - 0.6, ww * 1.24, 1.5);
      g.fillStyle = rgb(STALK[0], 24, 0.5);
      g.fillRect(nx - ww * 0.55, ny - 1.4, ww * 0.6, 0.8);
      // A twig off some nodes in the upper half, carrying a spray.
      if (u > 0.45 && r() < 0.55) spray(g, r, nx, ny, (r() < 0.5 ? -1 : 1) * (8 + r() * 14), LEAF, c.w);
    }
    for (let k = 0; k < 3; k++) {
      const [tx, ty] = at(0.92 + k * 0.03);
      spray(g, r, tx, ty, (r() < 0.3 ? -1 : 1) * (10 + r() * 14), LEAF, c.w);
    }
  }
}
// A spray of bamboo leaves: thin blades off a twig, hanging and swept right by the wind; a lit edge on some.
function spray(g, r, x, y, reach, LEAF, s) {
  const k = Math.max(0.7, Math.min(1.5, s / 4));
  const tx = x + reach;
  const ty = y - 4 - r() * 6;
  g.strokeStyle = rgb(LEAF[2]);
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x + reach * 0.5, y - 6, tx, ty);
  g.stroke();
  const n = 4 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const u = 0.35 + (i / n) * 0.65;
    const bx = mix(x, tx, u);
    const by = mix(y, ty, u) - 2;
    const a = 0.35 + r() * 0.9 + (reach < 0 ? 0.3 : 0);
    const len = (13 + r() * 9) * k;
    const wid = (1.9 + r() * 1.1) * k;
    const col = r() < 0.25 ? LEAF[0] : r() < 0.6 ? LEAF[1] : LEAF[2];
    leafBlade(g, bx, by, len, wid, a, rgb(col));
    if (r() < 0.3) leafBlade(g, bx - 0.3, by - 0.3, len * 0.8, wid * 0.35, a, rgb(LEAF[3], 0, 0.6));
  }
}
function leafBlade(g, x, y, len, wid, a, col) {
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const tx = x + ca * len;
  const ty = y + sa * len;
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x + ca * len * 0.4 - sa * wid, y + sa * len * 0.4 + ca * wid, tx, ty);
  g.quadraticCurveTo(x + ca * len * 0.45 + sa * wid * 0.6, y + sa * len * 0.45 - ca * wid * 0.6, x, y);
  g.fill();
}
// A black pine (kuromatsu): a leaning, twisting trunk, branches out to flat pads of needles with lit tops.
function pine(g, seed, x, y, s, dir = 1, tone = 0) {
  const r = seeded(seed);
  const cool = (c) => [mix(c[0], 40, tone), mix(c[1], 52, tone), mix(c[2], 70, tone)];
  const BARK = [[74, 62, 54], [44, 36, 32], [22, 18, 16]].map(cool);
  const PAD = [[16, 30, 28], [30, 50, 42], [52, 76, 58], [78, 104, 74]].map(cool);
  const pts = [];
  let px = x;
  let py = y;
  for (let k = 0; k <= 8; k++) {
    pts.push([px, py]);
    px += dir * (4 + r() * 6) * s + Math.sin(k * 1.3 + seed) * 4 * s;
    py -= (13 + r() * 5) * s;
  }
  const tw = (k) => (9 - k * 0.8) * s;
  const edge = (side) => pts.map(([px0, py0], k) => [px0 + side * tw(k) * 0.5, py0]);
  path(g, [...edge(-1), ...edge(1).reverse()]);
  g.fillStyle = rgb(BARK[2]);
  g.fill();
  path(g, [...edge(-0.85), ...edge(0.1).reverse()]);
  g.fillStyle = rgb(BARK[1]);
  g.fill();
  path(g, [...edge(-0.85), ...edge(-0.45).reverse()]);
  g.fillStyle = rgb(BARK[0], 0, 0.7);
  g.fill();
  // Bark plates: short dark scores across the trunk.
  for (let k = 1; k < 8; k++) {
    const [bx, by] = pts[k];
    g.fillStyle = rgb(BARK[2], 0, 0.8);
    g.fillRect(bx - tw(k) * 0.35, by + 3, tw(k) * 0.6, 1);
  }
  // Branches to pads: tiered, flat, wide.
  const pads = [];
  for (let k = 3; k <= 8; k++) {
    const [bx, by] = pts[k];
    const side = k % 2 ? 1 : -1;
    const reach = (18 + r() * 26) * s * (k === 8 ? 0.5 : 1);
    const ex = bx + side * reach + dir * 8 * s;
    const ey = by - 4 * s - r() * 6 * s;
    g.strokeStyle = rgb(BARK[2]);
    g.lineWidth = Math.max(1, (4 - k * 0.3) * s);
    g.beginPath();
    g.moveTo(bx, by);
    g.quadraticCurveTo(mix(bx, ex, 0.5), by - 8 * s, ex, ey);
    g.stroke();
    pads.push([ex, ey, (28 + r() * 18) * s, (9 + r() * 5) * s]);
  }
  pads.push([px, py, 30 * s, 11 * s]);
  for (const [ex, ey, rx, ry] of pads) mass(g, r, ex, ey, rx, ry, [rgb(PAD[0]), rgb(PAD[1]), rgb(PAD[2]), rgb(PAD[3])], true);
}
// Ferns and grasses at a wall's foot and in its joints: arching fronds.
function fern(g, r, x, y, s, tone = 0) {
  const col = [[46, 70, 50], [30, 48, 36], [70, 98, 66]].map((c) => [mix(c[0], 50, tone), mix(c[1], 62, tone), mix(c[2], 84, tone)]);
  const n = 4 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.4 + (r() - 0.5) * 0.3;
    const len = (12 + r() * 10) * s;
    const ex = x + Math.cos(a) * len;
    const ey = y + Math.sin(a) * len * 0.8;
    const cx = x + Math.cos(a) * len * 0.6 + (Math.cos(a) > 0 ? 4 : -4) * s;
    const cy = y + Math.sin(a) * len * 0.9 - 3 * s;
    g.strokeStyle = rgb(col[1]);
    g.lineWidth = 0.8 * s;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(cx, cy, ex, ey);
    g.stroke();
    for (let u = 0.25; u < 1; u += 0.12) {
      const fx = mix(mix(x, cx, u), mix(cx, ex, u), u);
      const fy = mix(mix(y, cy, u), mix(cy, ey, u), u);
      const l = (1 - u) * 5 * s + 1.5;
      leafBlade(g, fx, fy, l, 1 * s, a + 1.2, rgb(col[r() < 0.3 ? 2 : 0]));
      leafBlade(g, fx, fy, l, 1 * s, a - 1.2, rgb(col[0]));
    }
  }
}

// ---------- Stone: the bases (ishigaki), dressed granite in courses, the curve of a castle wall flaring out at its foot ----------
// The x of a base's left (or right) edge at height y: steep at the top, flaring out lower down.
const flare = (top, y, F = 46) => F * Math.pow(clamp01((y - top) / (FOOT - top)), 1.7);
// A castle base is battered: its face leans back as it rises, so its foot stands out toward you and its top meets the coping at the
// floor's front (z -DZ). The depth of the face at height y; each course is drawn on its own plane, so the lower courses spread wider and
// the wall reads as a slope in depth, not a flat sheet.
let BATTER = 120;
const zFace = (top, y, z0 = -DZ) => z0 - BATTER * Math.pow(clamp01((y - top) / (FOOT - top)), 1.25);
// A shallower batter for a base with air beside it (so its foot doesn't lean out over where a fighter falls).
function battered(b, fn) {
  const was = BATTER;
  BATTER = b;
  fn();
  BATTER = was;
}
// One base's front face: the stones in courses following the flare (kirikomi-hagi: big squared granite fitted tight), each its own width
// and tone, pillowed (a lit bevel on its top and left, its foot and right side in shade), wet runs from the top, moss low down.
// `broke`: the end (-1 left, 1 right) the breach tore: its upper courses' corner stones gone, stepped back into the wall's rubble core
// under the coping, so that end reads as broken stone, not a clean box.
function stoneFace(g, x0, x1, top, seed, F = 46, dark = 0, z0 = -DZ, broke = 0) {
  const r = seeded(seed);
  const edge = (side, y) => (side < 0 ? x0 - flare(top, y, F) : x1 + flare(top, y, F));
  // The courses first (their own draw), so the outline can follow a broken end's steps.
  const rr = seeded(seed + 991);
  const rows = [];
  for (let y = top + 1, row = 0; y < FOOT; row++) {
    const h = 20 + (row % 2) * 5 + (y - top) * 0.03 + rr() * 8;
    const ins = broke && row > 0 ? Math.max(0, 58 - row * 9 + rr() * 20) : 0;
    rows.push([y, h, ins]);
    y += h;
  }
  const at = (side, y, ins) => edge(side, y) - (side === broke ? side * ins : 0);
  const outline = [];
  for (const [y, h, ins] of rows) outline.push(P(at(-1, y, ins), y, zFace(top, y, z0)), P(at(-1, y + h, ins), y + h, zFace(top, y + h, z0)));
  for (const [y, h, ins] of rows.slice().reverse()) outline.push(P(at(1, y + h, ins), y + h, zFace(top, y + h, z0)), P(at(1, y, ins), y, zFace(top, y, z0)));
  // The rubble core showing where the corner stones fell: dark packed rubble set back in the gap.
  if (broke) {
    const core = [];
    for (const [y, h] of rows) core.push(P(edge(broke, y), y, zFace(top, y, z0) + 18), P(edge(broke, y + h), y + h, zFace(top, y + h, z0) + 18));
    for (const [y, h, ins] of rows.slice().reverse()) core.push(P(at(broke, y + h, ins) - broke * 2, y + h, zFace(top, y + h, z0)), P(at(broke, y, ins) - broke * 2, y, zFace(top, y, z0)));
    fillPts(g, core, rgb(STONE[3], -8));
    const cr = seeded(seed + 993);
    for (const [y, h, ins] of rows) {
      if (ins < 4) continue;
      for (let k = 0; k < ins / 7; k++) {
        const [cx, cy] = P(edge(broke, y) - broke * cr() * ins, y + cr() * h, zFace(top, y, z0) + 12);
        ell(g, rgb(STONE[2], -10 - cr() * 16), cx, cy, 2.5 + cr() * 4, 1.8 + cr() * 2.4);
        ell(g, rgb(STONE[1], -14, 0.5), cx - 0.8, cy - 0.8, 1.2 + cr() * 1.6, 0.7);
      }
    }
  }
  g.save();
  path(g, outline);
  g.clip();
  const [, sy0] = P(x0, top, z0);
  const [, sy1] = P(x0, FOOT, zFace(top, FOOT, z0));
  g.fillStyle = vgrad(g, sy0, sy1, [[0, 'rgba(6,8,12,1)'], [1, 'rgba(6,8,12,1)']]);
  g.fillRect(VX - 1200, sy0 - 2, 2400, sy1 - sy0 + 4);
  for (let row = 0; row < rows.length; row++) {
    const [y, h, ins] = rows[row];
    const L = at(-1, y + h / 2, ins);
    const R = at(1, y + h / 2, ins);
    const deep = clamp01((y - top) / 200);
    // The row laid between its top's and its foot's own depths, so each row meets the next with no step.
    const ty = yAt(y, zFace(top, y, z0));
    const by = yAt(y + h, zFace(top, y + h, z0));
    const sm = sOf(zFace(top, y + h / 2, z0));
    const k = (by - ty) / h;
    g.save();
    g.translate(VX * (1 - sm), ty - y * k);
    g.scale(sm, k);
    // One stone from x to x + w in this row (uchikomi-hagi: big rough-dressed granite, each its own shape): chamfered corners of its own,
    // faces bowed a little, standing proud of the dark joints. Lit by the sky on its top and left rim, its foot and right side in shade,
    // a soft pillow of light on its face, so every stone is a lump with a front, not a tile. `corner`: a sangi-zumi corner stone (long and
    // short in turn up the arris), dressed smoother and lighter, the arris lit.
    const stone = (x, w, tone, corner, ya = y, yb = y + h) => {
      const gap = corner ? 1.4 : 1.8 + r() * 0.8;
      const a = x + gap;
      const b = x + w - gap;
      const t0 = ya + gap + (corner ? 0 : -1.5 + r() * 4);
      const t1 = yb - gap + (corner ? 0 : -2.5 + r() * 6);
      const ch = () => (corner ? 2.4 : 3 + r() * Math.min(9, (t1 - t0) * 0.42));
      const [c0, c1, c2, c3] = [ch(), ch(), ch(), ch()];
      const bow = (k) => (corner ? 0 : (r() - 0.5) * k);
      const [mt, mr, mb, ml] = [bow(2.4), bow(1.6), bow(2.4), bow(1.6)];
      const mx = mix(a, b, 0.3 + r() * 0.4);
      // Rounded corners of its own radius each, faces bowed: a rough boulder face, not a tile.
      const shp = (dx, dy) => {
        g.beginPath();
        g.moveTo(a + c0 + dx, t0 + dy);
        g.lineTo(mx + dx, t0 + mt + dy);
        g.lineTo(b - c1 + dx, t0 + dy);
        g.quadraticCurveTo(b + dx, t0 + dy, b + dx, t0 + c1 + dy);
        g.lineTo(b + mr + dx, mix(t0, t1, 0.5) + dy);
        g.lineTo(b + dx, t1 - c2 + dy);
        g.quadraticCurveTo(b + dx, t1 + dy, b - c2 + dx, t1 + dy);
        g.lineTo(mx + dx, t1 + mb + dy);
        g.lineTo(a + c3 + dx, t1 + dy);
        g.quadraticCurveTo(a + dx, t1 + dy, a + dx, t1 - c3 + dy);
        g.lineTo(a + ml + dx, mix(t0, t1, 0.5) + dy);
        g.lineTo(a + dx, t0 + c0 + dy);
        g.quadraticCurveTo(a + dx, t0 + dy, a + c0 + dx, t0 + dy);
        g.closePath();
      };
      // Its shadow on the joint under and right of it: the stone stands proud.
      shp(1.6, 2.2);
      g.fillStyle = 'rgba(2,3,6,.85)';
      g.fill();
      shp(0, 0);
      g.save();
      g.clip();
      // The shade on its foot and right side (everything outside the face set up and left), the lit rim on its top and left (sky from
      // above-left: the face set up-left, less the face set down-right), the face between.
      g.fillStyle = 'rgba(14,16,24,1)';
      g.fillRect(a - 4, t0 - 4, b - a + 8, t1 - t0 + 8);
      g.fillStyle = rgb(STONE[1], tone - 34);
      g.fillRect(a - 4, t0 - 4, b - a + 8, t1 - t0 + 8);
      shp(-2.2, -2.6);
      g.fillStyle = rgb(STONE[0], tone + (corner ? 40 : 34));
      g.fill();
      g.save();
      shp(1.5, 2);
      g.clip();
      shp(-2.2, -2.6);
      g.fillStyle = rgb(STONE[1], tone);
      g.fill();
      g.restore();
      // The pillow: a soft light on the upper face, the stone's bulge.
      ell(g, rgb(STONE[0], tone + 14, corner ? 0.22 : 0.18 + r() * 0.12), mix(a, b, 0.38 + r() * 0.14), mix(t0, t1, 0.34), (b - a) * 0.34, (t1 - t0) * 0.24);
      // Wet: a dark streak run down from its top now and then; a fleck of sheen.
      if (r() < 0.3) {
        const sx = mix(a, b, 0.2 + r() * 0.6);
        g.fillStyle = 'rgba(8,10,16,.32)';
        g.fillRect(sx, t0, 1.4 + r() * 3, (t1 - t0) * (0.5 + r() * 0.5));
      }
      if (r() < 0.35) ell(g, 'rgba(200,212,236,.22)', mix(a, b, 0.2 + r() * 0.6), t0 + 3, 2 + r() * 4, 0.8);
      if (!corner && r() < 0.1) {
        g.strokeStyle = 'rgba(6,8,12,.55)';
        g.lineWidth = 0.9;
        g.beginPath();
        g.moveTo(mix(a, b, r()), t0);
        g.lineTo(mix(a, b, r()), mix(t0, t1, 0.5));
        g.lineTo(mix(a, b, r()), t1);
        g.stroke();
      }
      g.restore();
      if (corner) {
        g.fillStyle = rgb(STONE[0], tone + 34, 0.7);
        g.fillRect(corner < 0 ? a : b - 2, t0, 2, t1 - t0);
      }
      // Moss in the joint at its foot, more low down where it stays wet.
      if (r() < 0.06 + deep * 0.3) ell(g, `rgba(${40 + r() * 18},${64 + r() * 18},46,${(0.65 + r() * 0.3).toFixed(3)})`, a + r() * (b - a), t1 + 0.6, 4 + r() * 10, 1.4 + r() * 1.4);
    };
    // Small pinning stones (kaiishi) wedged into the joints between the big ones.
    const pin = (x) => {
      const pw = 6 + r() * 6;
      const py = y + h * (0.3 + r() * 0.4);
      ell(g, 'rgba(2,3,6,.7)', x + 0.8, py + 1, pw * 0.5, 2.6);
      ell(g, rgb(STONE[1], -10 - deep * 20), x, py, pw * 0.5, 2.4);
      ell(g, rgb(STONE[0], -4 - deep * 20, 0.5), x - 1, py - 0.8, pw * 0.3, 0.9);
    };
    let x = L - r() * 40;
    while (x < R) {
      const w = 30 + r() * 50 + (r() < 0.22 ? 34 : 0);
      const tone = (r() - 0.5) * 40 + (r() < 0.14 ? -22 : 0) - dark - 16 - deep * 46;
      // Now and then two smaller stones stacked in the course's height, so the courses don't read as rows of equal tiles.
      if (w < 50 && h > 24 && r() < 0.16) {
        const ys = y + h * (0.38 + r() * 0.24);
        stone(x, w, tone + 6, 0, y, ys);
        stone(x + (r() - 0.5) * 6, w, tone - 6, 0, ys, y + h);
      } else stone(x, w, tone);
      if (r() < 0.35 && x > L + 20) pin(x);
      x += w;
    }
    const long = 40 + r() * 8;
    const short = 22 + r() * 5;
    const ct = 2 - dark - deep * 22 + (r() - 0.5) * 10;
    // On a broken end the corner stones are gone where the courses step back: a rough stone, darker, takes the end.
    if (broke < 0 && ins > 0) stone(L, 30 + r() * 16, ct - 22);
    else stone(L, row % 2 ? long : short, ct, -1);
    if (broke > 0 && ins > 0) stone(R - 30 - r() * 16, 30 + r() * 16, ct - 26);
    else stone(R - (row % 2 ? short : long), row % 2 ? short : long, ct - 6, 1);
    g.restore();
  }
  // The coping's shadow on the courses under its lip (the lip stands out over the face), so the top and the face read as one block.
  g.fillStyle = vgrad(g, sy0, sy0 + 22, [[0, 'rgba(2,3,6,.8)'], [0.35, 'rgba(2,3,6,.4)'], [1, 'rgba(2,3,6,0)']]);
  g.fillRect(VX - 1200, sy0, 2400, 22);
  // Rain run down the face from the top: long soft dark streaks; a wet sheen on the upper courses.
  for (let i = 0; i < (x1 - x0) / 22; i++) {
    const sx = P(x0 + r() * (x1 - x0), top, z0)[0];
    const len = 40 + r() * 140;
    g.fillStyle = vgrad(g, sy0, sy0 + len, [[0, 'rgba(8,10,16,.3)'], [1, 'rgba(8,10,16,0)']]);
    g.fillRect(sx, sy0, 2 + r() * 5, len);
  }
  g.fillStyle = vgrad(g, sy0, sy0 + 40, [[0, 'rgba(180,190,214,.14)'], [1, 'rgba(180,190,214,0)']]);
  g.fillRect(VX - 1200, sy0, 2400, 40);
  g.restore();
  // Ferns out of the joints near the corners; ivy hanging off the coping.
  for (const [fx, fy] of [[x0 - flare(top, top + 60, F) + 4, top + 60], [x1 + flare(top, top + 90, F) - 5, top + 90], [x0 - flare(top, top + 130, F) + 6, top + 130]]) onPlane(g, VX, zFace(top, fy, z0), () => fern(g, r, fx, fy, 0.8));
  onPlane(g, VX, z0, () => ivy(g, r, x0, x1, top));
}
// Ivy hanging off a coping's lip: a few strands, leaves down them, longer near the corners.
function ivy(g, r, x0, x1, top) {
  const n = Math.round((x1 - x0) / 60);
  for (let i = 0; i < n; i++) {
    const x = x0 + 8 + r() * (x1 - x0 - 16);
    const len = 14 + r() * 46;
    g.strokeStyle = 'rgba(30,44,32,.9)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(x, top);
    g.quadraticCurveTo(x + 3, top + len * 0.5, x + 1 + r() * 4, top + len);
    g.stroke();
    for (let u = 0.1; u < 1; u += 0.12) {
      const ly = top + u * len;
      const lx = x + u * 2.4 + (r() - 0.5) * 3;
      ell(g, r() < 0.3 ? 'rgb(64,90,62)' : 'rgb(38,58,42)', lx, ly, 2.4 - u, 1.8 - u * 0.6, r());
    }
  }
}
// The end of a base facing the middle: the stones carried round the corner (the same courses, in shade), back to BACK_Z.
function stoneSide(g, x, top, side, seed, F = 46, z0 = -DZ) {
  // side -1: the base's left end (seen when it's right of the middle); 1: its right end.
  if ((side > 0 && x > VX) || (side < 0 && x < VX)) return;
  const r = seeded(seed);
  const zb = BACK_Z;
  const ex = (y) => x + side * flare(top, y, F);
  const out = [];
  for (let y = top; y <= FOOT; y += 6) out.push(P(ex(y), y, zFace(top, y, z0)));
  for (let y = FOOT; y >= top; y -= 6) out.push(P(ex(y), y, zb));
  g.save();
  path(g, out);
  g.clip();
  const [ax, ay] = P(ex(top), top, z0);
  const [, by] = P(ex(FOOT), FOOT, zFace(top, FOOT, z0));
  g.fillStyle = vgrad(g, ay, by, [[0, rgb(STONE[2], -14)], [0.5, rgb(STONE[3], 0)], [1, rgb(STONE[3], -12)]]);
  g.fillRect(Math.min(ax, VX) - 300, ay - 40, 600 + Math.abs(ax - VX), by - ay + 80);
  let y = top + 1;
  for (let row = 0; y < FOOT; row++) {
    const h = 16 + (row % 2) * 4 + (y - top) * 0.02 + r() * 4;
    const [fx, fy] = P(ex(y), y, zFace(top, y, z0));
    const [kx, ky] = P(ex(y), y, zb);
    g.strokeStyle = 'rgba(6,8,12,.5)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(fx, fy);
    g.lineTo(kx, ky);
    g.stroke();
    g.strokeStyle = 'rgba(190,200,222,.07)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(fx, fy + 1.2);
    g.lineTo(kx, ky + 1.2);
    g.stroke();
    for (let k = 0; k < 2; k++) {
      const u = 0.12 + r() * 0.5;
      const za = mix(zFace(top, y, z0), zb, u);
      const zc = mix(zFace(top, y + h, z0), zb, u);
      const [jx, jy] = P(ex(y), y, za);
      const [jx2, jy2] = P(ex(y + h), y + h, zc);
      g.strokeStyle = 'rgba(6,8,12,.36)';
      g.beginPath();
      g.moveTo(jx, jy);
      g.lineTo(jx2, jy2);
      g.stroke();
    }
    y += h;
  }
  g.restore();
}

// ---------- Floors ----------
// A timber deck's top, baked flat from above (eaves.js's plankTop), wet: darker boards, the lanterns' light lying in long sheens.
function plankTop(x0, x1, seed, base, q) {
  const w = x1 - x0;
  const k = Math.max(1, q * 1.25);
  const c = canvas(w * k, 2 * DZ * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-x0, 0);
  const r = seeded(seed);
  g.fillStyle = '#100a06';
  g.fillRect(x0, 0, w, 2 * DZ);
  for (let x = x0; x < x1; x += 9) {
    const t = (r() - 0.5) * 22 + (r() < 0.08 ? -16 : 0);
    const b = Math.min(x1, x + 9);
    g.fillStyle = rgb(base, t);
    g.fillRect(x + 0.55, 0, b - x - 1.1, 2 * DZ);
    if (r() < 0.28) {
      const zj = 4 + r() * (2 * DZ - 8);
      g.fillStyle = 'rgba(16,10,6,.6)';
      g.fillRect(x + 0.55, zj, b - x - 1.1, 0.6);
    }
    g.fillStyle = rgb(base, -40, 0.35);
    for (let j = 0; j < 2; j++) {
      const gx = x + 1.6 + r() * 5.6;
      const z0 = r() * 10;
      g.fillRect(gx, z0, 0.45, 2 * DZ - z0 - r() * 10);
    }
  }
  // Wet: standing water in the joints at the back, a long sheen of sky down the middle (the brightest line stays the front crest).
  const fade = g.createLinearGradient(0, 0, 0, 2 * DZ);
  fade.addColorStop(0, 'rgba(6,8,18,.4)');
  fade.addColorStop(0.35, 'rgba(6,8,18,.1)');
  fade.addColorStop(0.55, 'rgba(190,200,226,.07)');
  fade.addColorStop(0.7, 'rgba(6,8,18,0)');
  fade.addColorStop(1, 'rgba(190,200,226,.06)');
  g.fillStyle = fade;
  g.fillRect(x0, 0, w, 2 * DZ);
  for (let i = 0; i < w / 40; i++) ell(g, 'rgba(170,182,210,.1)', x0 + r() * w, 8 + r() * 16, 8 + r() * 18, 1.6 + r() * 2);
  const wv = wander(seed + 3, 1, 22);
  for (let x = x0; x < x1; x += 3) {
    g.fillStyle = `rgba(255,244,220,${(0.36 + 0.22 * wv(x)).toFixed(3)})`;
    g.fillRect(x, 2 * DZ - 1.5, 3.2, 1.5);
  }
  c.box = [x0, 0, w, 2 * DZ];
  return c;
}
// The lacquer beam along a deck's front (eaves.js's fasciaFace): three steps, a crest that wears along it, gold caps at the ends and over
// each post.
function fascia(g, x0, x1, y, h, seed, caps = []) {
  const r = seeded(seed);
  g.fillStyle = LACQ[3];
  g.fillRect(x0 - 0.6, y, x1 - x0 + 1.2, h + 0.8);
  g.fillStyle = LACQ[1];
  g.fillRect(x0, y + 0.5, x1 - x0, h - 1);
  g.fillStyle = LACQ[0];
  g.fillRect(x0, y + 0.5, x1 - x0, h * 0.32);
  g.fillStyle = LACQ[2];
  g.fillRect(x0, y + h * 0.68, x1 - x0, h * 0.32 - 0.5);
  const wv = wander(seed + 11, 1, 30);
  for (let x = x0; x < x1; x += 3) {
    g.fillStyle = SKYLIT((0.3 + 0.22 * wv(x)).toFixed(3));
    g.fillRect(x, y + 0.5, 3.1, 0.9);
  }
  for (let k = 0; k < Math.ceil((x1 - x0) / 26); k++) {
    g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.28)' : 'rgba(150,110,80,.2)';
    g.fillRect(x0 + r() * (x1 - x0 - 30), y + 1.5 + r() * (h - 3), 20 + r() * 60, 0.6);
  }
  for (const cx of [x0 - 1.2, x1 - 2.8, ...caps]) {
    g.fillStyle = GILT_DK;
    g.fillRect(cx, y + 0.2, 4, h - 0.2);
    g.fillStyle = GILT;
    g.fillRect(cx, y + 0.2, 3, h - 0.2);
    g.fillStyle = GILT_LIT;
    g.fillRect(cx, y + 0.2, 1, h - 0.2);
  }
  // Drips hanging off the beam's foot.
  for (let x = x0 + 4; x < x1 - 4; x += 7 + r() * 16) ell(g, 'rgba(200,210,232,.5)', x, y + h + 1.2, 0.6, 1.2);
}
// The end of a deck facing the middle: the beam carried round, the boards' ends over it, gold at its front edge.
function deckEnd(g, pl, h) {
  for (const f of sides(VX, [[pl.x - 3, pl.y], [pl.x + pl.w + 3, pl.y], [pl.x + pl.w + 3, pl.y + h], [pl.x - 3, pl.y + h]])) {
    if (Math.abs(f.n[0]) < 0.5) continue;
    const [a, b, c, d] = f.q;
    fillPts(g, f.q, LACQ[2]);
    const at = (u, v) => [mix(mix(a[0], d[0], u), mix(b[0], c[0], u), v), mix(mix(a[1], d[1], u), mix(b[1], c[1], u), v)];
    fillPts(g, [at(0, 0), at(1, 0), at(1, 0.28), at(0, 0.28)], rgb(WOOD[1], -8));
    fillPts(g, [at(0, 0.32), at(1, 0.32), at(1, 0.58), at(0, 0.58)], LACQ[1]);
    fillPts(g, [at(0, 0), at(0.14, 0), at(0.14, 1), at(0, 1)], GILT);
  }
}
function deck(g, pl, q, seed, caps = []) {
  deckEnd(g, pl, 9);
  drawTop(g, VX, plankTop(pl.x - 3, pl.x + pl.w + 3, seed, [140, 110, 82], q), pl.y, 24);
  onPlane(g, VX, -DZ, () => fascia(g, pl.x - 3, pl.x + pl.w + 3, pl.y, 9, seed + 5, caps));
}
// The rail along a deck's back (docs/2.5d.md's deck rail): black lacquer posts with gold onion caps (giboshi), two rails.
function rail(g, pl, seed, gaps = []) {
  const r = seeded(seed);
  onPlane(g, VX, DZ - 2, () => {
    const x0 = pl.x + 2;
    const x1 = pl.x + pl.w - 2;
    const n = Math.max(2, Math.round((x1 - x0) / 46));
    const posts = Array.from({ length: n + 1 }, (_, i) => mix(x0, x1, i / n));
    for (const [yy, hh] of [[pl.y - 33, 4.5], [pl.y - 17, 3]]) {
      g.fillStyle = LACQ[3];
      g.fillRect(x0, yy - 0.5, x1 - x0, hh + 1);
      g.fillStyle = LACQ[1];
      g.fillRect(x0, yy, x1 - x0, hh);
      g.fillStyle = SKYLIT(0.22);
      g.fillRect(x0, yy, x1 - x0, 0.8);
    }
    for (const px of posts) {
      if (gaps.some(([a, b]) => px > a && px < b)) continue;
      g.fillStyle = LACQ[3];
      g.fillRect(px - 3.4, pl.y - 36, 6.8, 36);
      g.fillStyle = LACQ[1];
      g.fillRect(px - 2.8, pl.y - 36, 5.6, 36);
      g.fillStyle = 'rgba(206,214,234,.18)';
      g.fillRect(px - 2.8, pl.y - 36, 1.1, 36);
      // The giboshi: a gold onion on a collar.
      g.fillStyle = GILT_DK;
      g.fillRect(px - 3.6, pl.y - 38.5, 7.2, 2.6);
      ell(g, GILT_DK, px, pl.y - 42, 3.6, 3.6);
      ell(g, GILT, px - 0.3, pl.y - 42.3, 3, 3);
      g.fillStyle = GILT;
      g.beginPath();
      g.moveTo(px - 1.6, pl.y - 44.5);
      g.quadraticCurveTo(px, pl.y - 49, px + 0.4, pl.y - 50);
      g.quadraticCurveTo(px + 0.6, pl.y - 47, px + 1.6, pl.y - 44.5);
      g.fill();
      ell(g, GILT_LIT, px - 1.2, pl.y - 43.2, 1, 1.1);
      void r;
    }
  });
}
// Posts under a deck down to the floor below, at the front (z -11) and the back (z 11), each in a stone footing; braces at the back.
function posts(g, pl, foot, xs, back) {
  const z = back ? 11 : -11;
  onPlane(g, VX, z, () => {
    for (const px of xs) {
      const w = back ? 8 : 9;
      g.fillStyle = 'rgba(4,6,10,.5)';
      g.fillRect(px - w / 2 - 2, foot - 2, w + 4, 3);
      g.fillStyle = rgb(STONE[2]);
      g.fillRect(px - w / 2 - 3, foot - 6, w + 6, 6);
      g.fillStyle = rgb(STONE[0], -18);
      g.fillRect(px - w / 2 - 3, foot - 6, w + 6, 1.2);
      g.fillStyle = LACQ[3];
      g.fillRect(px - w / 2 - 0.6, pl.y + 8, w + 1.2, foot - 6 - pl.y - 8);
      g.fillStyle = back ? LACQ[2] : LACQ[1];
      g.fillRect(px - w / 2, pl.y + 8, w, foot - 6 - pl.y - 8);
      g.fillStyle = 'rgba(206,214,234,.16)';
      g.fillRect(px - w / 2, pl.y + 8, 1.2, foot - 6 - pl.y - 8);
      // Its far side in shade, so it reads as a square post, not a strip.
      g.fillStyle = 'rgba(0,0,0,.45)';
      g.fillRect(px + w * 0.12, pl.y + 8, w * 0.38, foot - 6 - pl.y - 8);
      // A gold band at the head and over the footing.
      for (const by of [pl.y + 11, foot - 11]) {
        g.fillStyle = GILT_DK;
        g.fillRect(px - w / 2 - 0.6, by, w + 1.2, 2.6);
        g.fillStyle = GILT;
        g.fillRect(px - w / 2 - 0.6, by, w * 0.7, 2);
      }
    }
    if (back && xs.length > 1) {
      // A tie beam between the back posts, under the deck.
      g.fillStyle = LACQ[2];
      g.fillRect(xs[0], pl.y + 16, xs[xs.length - 1] - xs[0], 5);
    }
  });
}

// ---------- Walls: white plaster over black weatherboards, a beam between, barred windows lit from inside ----------
// On the plane z, in the world's numbers. `win`: windows' x middles; `low`: where the boards start (y).
function wallFace(g, b, z, seed, win = [], low = null, lit = 1, winAt = 0.5) {
  const r = seeded(seed);
  const { x0, x1, y0, y1 } = b;
  const bl = low ?? mix(y0, y1, 0.55);
  onPlane(g, VX, z, () => {
    // Plaster: cool white, darker up under the eave, stained where the rain runs.
    g.fillStyle = vgrad(g, y0, bl, [[0, rgb(PLASTER[2], -20)], [0.35, rgb(PLASTER[1])], [1, rgb(PLASTER[0], -6)]]);
    g.fillRect(x0, y0, x1 - x0, bl - y0);
    for (let i = 0; i < (x1 - x0) / 30; i++) {
      const sx = x0 + r() * (x1 - x0);
      g.fillStyle = vgrad(g, y0, bl, [[0, 'rgba(40,44,56,.22)'], [1, 'rgba(40,44,56,0)']]);
      g.fillRect(sx, y0, 3 + r() * 8, (bl - y0) * (0.4 + r() * 0.6));
    }
    // The eave's shadow (or the deck's, over the keep's first storey) across the wall's head: hard under the lip, fading down.
    g.fillStyle = vgrad(g, y0, y0 + 26, [[0, 'rgba(6,8,14,.72)'], [0.3, 'rgba(6,8,14,.42)'], [1, 'rgba(6,8,14,0)']]);
    g.fillRect(x0, y0, x1 - x0, 26);
    // Posts showing through the plaster at the corners and between bays (the frame).
    for (const px of [x0, x1 - 5, ...(x1 - x0 > 120 ? [mix(x0, x1, 0.33), mix(x0, x1, 0.66)] : [])]) {
      g.fillStyle = BOARD[1];
      g.fillRect(px, y0, 5, bl - y0);
      g.fillStyle = 'rgba(206,214,234,.1)';
      g.fillRect(px, y0, 1, bl - y0);
    }
    // The beam between plaster and boards.
    g.fillStyle = BOARD[2];
    g.fillRect(x0, bl - 3, x1 - x0, 6);
    g.fillStyle = BOARD[0];
    g.fillRect(x0, bl - 3, x1 - x0, 1.2);
    // Weatherboards: long horizontal boards lapped down the wall, each lower edge in shadow.
    for (let y = bl + 3; y < y1; y += 5.5) {
      g.fillStyle = BOARD[r() < 0.3 ? 0 : 1];
      g.fillRect(x0, y, x1 - x0, 5.5);
      g.fillStyle = 'rgba(0,0,0,.55)';
      g.fillRect(x0, y + 4.6, x1 - x0, 0.9);
      g.fillStyle = 'rgba(206,214,234,.06)';
      g.fillRect(x0, y, x1 - x0, 0.6);
    }
    // Battens over the boards, a fixed rhythm.
    for (let x = x0 + 6; x < x1 - 2; x += 14) {
      g.fillStyle = BOARD[2];
      g.fillRect(x, bl + 3, 2, y1 - bl - 3);
    }
    // Windows: a dark frame, bars, the warm room behind them.
    for (const wx of win) {
      const ww = 24;
      const wh = Math.min(18, (bl - y0) * 0.42);
      const wy0 = mix(y0, bl - wh - 4, winAt);
      g.fillStyle = BOARD[2];
      g.fillRect(wx - ww / 2 - 3, wy0 - 3, ww + 6, wh + 6);
      g.fillStyle = lit ? vgrad(g, wy0, wy0 + wh, [[0, '#ffcf7e'], [1, '#d88a40']]) : '#1a1a20';
      g.fillRect(wx - ww / 2, wy0, ww, wh);
      g.fillStyle = 'rgba(120,60,20,.35)';
      g.fillRect(wx - ww / 2, wy0, ww, 3);
      for (let bx = wx - ww / 2 + 2.5; bx < wx + ww / 2; bx += 4.2) {
        g.fillStyle = BOARD[1];
        g.fillRect(bx, wy0, 1.8, wh);
      }
      g.fillStyle = BOARD[0];
      g.fillRect(wx - ww / 2 - 3, wy0 + wh + 2, ww + 6, 2);
    }
  });
}
// A building's end facing the middle, from its front (WALL_Z) back to BACK_Z, in shade: plaster above, boards below, as the front.
function wallSide(g, b, seed, low = null) {
  const side = b.x1 < VX ? 1 : b.x0 > VX ? -1 : 0;
  if (!side) return;
  const x = side > 0 ? b.x1 : b.x0;
  const bl = low ?? mix(b.y0, b.y1, 0.55);
  const q = (ya, yb) => [P(x, ya, WALL_Z), P(x, ya, BACK_Z), P(x, yb, BACK_Z), P(x, yb, WALL_Z)];
  fillPts(g, q(b.y0, bl), rgb(PLASTER[2], -34));
  fillPts(g, q(bl - 3, b.y1), BOARD[1]);
  const r = seeded(seed);
  for (let y = bl + 3; y < b.y1; y += 5.5) {
    const [a1, a2] = [P(x, y + 4.6, WALL_Z), P(x, y + 4.6, BACK_Z)];
    g.strokeStyle = 'rgba(0,0,0,.5)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(a1[0], a1[1]);
    g.lineTo(a2[0], a2[1]);
    g.stroke();
  }
  // The corner post and a post half way back.
  for (const z of [WALL_Z + 2, mix(WALL_Z, BACK_Z, 0.5)]) {
    const [ax, ay] = P(x, b.y0, z);
    const [bx, by] = P(x, b.y1, z);
    g.strokeStyle = BOARD[2];
    g.lineWidth = 2.6 * sOf(z);
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(bx, by);
    g.stroke();
  }
  void r;
}

// ---------- Roofs: the tiled skirt under each ridge you stand on ----------
// The ridge's top (baked flat from above): ridge tiles stacked, a dark course each side, the front edge's crest bright and wet.
function ridgeTop(x0, x1, seed, q) {
  const w = x1 - x0;
  const k = Math.max(1, q * 1.25);
  const c = canvas(w * k, 2 * DZ * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-x0, 0);
  const r = seeded(seed);
  g.fillStyle = TILE[2];
  g.fillRect(x0, 0, w, 2 * DZ);
  // Front to back: the stacked flat ridge tiles (noshi), each course a band, joints every 10-14 across.
  const bands = [[0, 5, TILE[3]], [5, 9, TILE[2]], [9, 23, TILE[1]], [23, 27, TILE[2]], [27, 32, TILE[0]]];
  for (const [a, b, col] of bands) {
    g.fillStyle = col;
    g.fillRect(x0, a, w, b - a);
  }
  for (let x = x0 + r() * 8; x < x1; x += 10 + r() * 4) {
    g.fillStyle = 'rgba(6,8,12,.5)';
    g.fillRect(x, 9, 0.7, 14);
    g.fillStyle = 'rgba(200,210,232,.1)';
    g.fillRect(x + 0.7, 9, 0.6, 14);
  }
  // Wet sheen along the walking line, puddled in the dips.
  for (let i = 0; i < w / 30; i++) ell(g, 'rgba(180,192,222,.12)', x0 + r() * w, 14 + r() * 6, 6 + r() * 16, 1.4 + r() * 1.4);
  const wv = wander(seed + 4, 1, 18);
  for (let x = x0; x < x1; x += 3) {
    g.fillStyle = `rgba(236,240,250,${(0.42 + 0.2 * wv(x)).toFixed(3)})`;
    g.fillRect(x, 2 * DZ - 1.6, 3.2, 1.6);
  }
  c.box = [x0, 0, w, 2 * DZ];
  return c;
}
// The tiled skirt: from the ridge's front edge down and a little out to the eave, flared up at both corners; round tile rolls down it, the
// eave's tile ends in a row, a lacquer fascia with gold at the corners. `wide`: how far the eave runs past the floor at each end.
function skirt(g, pl, seed, wide = 14) {
  const x0 = pl.x - wide;
  const x1 = pl.x + pl.w + wide;
  const y = pl.y;
  const lift = (u) => 7 * Math.pow(Math.abs(u * 2 - 1), 4);
  const n = 24;
  const ridge = Array.from({ length: n + 1 }, (_, k) => P(mix(pl.x - 2, pl.x + pl.w + 2, k / n), y + 1, -DZ));
  const eave = Array.from({ length: n + 1 }, (_, k) => P(mix(x0, x1, k / n), y + SKIRT - 5 - lift(k / n), EAVE_Z));
  // The hip ends: from the ridge's ends down to the eave's corners, seen toward the middle.
  const endL = [ridge[0], eave[0], P(x0 + 6, y + SKIRT - 7, DZ + 8), P(pl.x - 2, y + 1, DZ)];
  const endR = [ridge[n], eave[n], P(x1 - 6, y + SKIRT - 7, DZ + 8), P(pl.x + pl.w + 2, y + 1, DZ)];
  for (const [e, right] of [[endL, false], [endR, true]]) {
    const seen = right ? pl.x + pl.w < VX + 60 : pl.x > VX - 60;
    if (!seen) continue;
    fillPts(g, e, TILE[3]);
    path(g, e);
    g.save();
    g.clip();
    for (let k = 1; k < 6; k++) {
      const a = [mix(e[0][0], e[3][0], k / 6), mix(e[0][1], e[3][1], k / 6)];
      const b = [mix(e[1][0], e[2][0], k / 6), mix(e[1][1], e[2][1], k / 6)];
      g.strokeStyle = 'rgba(90,100,120,.35)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.stroke();
    }
    g.restore();
  }
  const face = [...ridge, ...eave.slice().reverse()];
  path(g, face);
  g.fillStyle = vgrad(g, y, y + SKIRT, [[0, TILE[1]], [0.6, TILE[2]], [1, TILE[3]]]);
  g.fill();
  g.save();
  path(g, face);
  g.clip();
  // Tile rolls: lit on the sky's side, dark channels between, water running in the channels.
  const r = seeded(seed);
  for (let k = 0; k <= 80; k++) {
    const u = k / 80;
    const [ax, ay] = [mix(ridge[0][0], ridge[n][0], u), mix(ridge[0][1], ridge[n][1], u)];
    const ek = Math.min(n - 1, Math.floor(u * n));
    const eu = u * n - ek;
    const [bx, by] = [mix(eave[ek][0], eave[ek + 1][0], eu), mix(eave[ek][1], eave[ek + 1][1], eu)];
    if (k % 1 === 0 && (bx - ax) * 0 === 0) {
      const sp = (eave[n][0] - eave[0][0]) / 80;
      if (sp < 4 && k % 2) continue;
      g.lineCap = 'butt';
      g.strokeStyle = 'rgba(6,8,12,.6)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(ax + 2.6, ay);
      g.lineTo(bx + 2.6, by);
      g.stroke();
      g.strokeStyle = TILE[0];
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(ax - 0.2, ay);
      g.lineTo(bx - 0.2, by);
      g.stroke();
      g.strokeStyle = `rgba(206,216,238,${(0.22 + r() * 0.16).toFixed(3)})`;
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(ax - 0.8, ay);
      g.lineTo(bx - 0.8, by);
      g.stroke();
    }
  }
  // A darker band where the rain sheets off the lower slope; a wet sheen up near the ridge.
  g.fillStyle = vgrad(g, y, y + SKIRT, [[0, 'rgba(200,210,232,.14)'], [0.3, 'rgba(200,210,232,0)'], [0.75, 'rgba(4,6,10,0)'], [1, 'rgba(4,6,10,.35)']]);
  g.fillRect(x0 - 20, y - 4, x1 - x0 + 40, SKIRT + 20);
  g.restore();
  // The eave: tile ends in a row (round, a little gold boss on each corner), the lacquer fascia under them, gold at the corners.
  const under = eave.map(([ex, ey]) => [ex, ey + 4.5]);
  path(g, [...eave, ...under.slice().reverse()]);
  g.fillStyle = LACQ[2];
  g.fill();
  path(g, [...eave, ...eave.map(([ex, ey]) => [ex, ey + 1.2]).reverse()]);
  g.fillStyle = SKYLIT(0.18);
  g.fill();
  const ends = Math.round((x1 - x0) / 7);
  for (let k = 1; k < ends; k++) {
    const u = k / ends;
    const ek = Math.min(n - 1, Math.floor(u * n));
    const eu = u * n - ek;
    const ex = mix(eave[ek][0], eave[ek + 1][0], eu);
    const ey = mix(eave[ek][1], eave[ek + 1][1], eu);
    ell(g, TILE[2], ex, ey + 0.4, 2.2, 1.9);
    ell(g, 'rgba(200,210,232,.3)', ex - 0.6, ey - 0.2, 0.9, 0.7);
  }
  for (const k of [0, n]) {
    const [ex, ey] = eave[k];
    // The upturned corner: a gold-capped end tile.
    const d = k ? 1 : -1;
    g.fillStyle = TILE[1];
    g.beginPath();
    g.moveTo(ex - d * 8, ey - 1);
    g.quadraticCurveTo(ex + d * 3, ey - 1, ex + d * 7.5, ey - 7);
    g.lineTo(ex + d * 5, ey + 4.5);
    g.lineTo(ex - d * 8, ey + 4.5);
    g.closePath();
    g.fill();
    g.fillStyle = LACQ[2];
    g.fillRect(Math.min(ex - d * 8, ex + d * 5), ey + 2.5, 13, 2);
    ell(g, GILT_DK, ex + (k ? 6.5 : -6.5), ey - 6.5, 2.8, 2.8);
    ell(g, GILT, ex + (k ? 6.2 : -6.2), ey - 6.8, 2.2, 2.2);
    ell(g, GILT_LIT, ex + (k ? 5.6 : -6.8), ey - 7.4, 0.8, 0.8);
  }
  // A drip line off the eave: water hanging in a row of beads.
  for (let k = 0; k < ends; k += 2) {
    const u = (k + 0.5) / ends;
    const ek = Math.min(n - 1, Math.floor(u * n));
    const ex = mix(eave[ek][0], eave[ek + 1][0], u * n - ek);
    const ey = mix(eave[ek][1], eave[ek + 1][1], u * n - ek);
    ell(g, 'rgba(200,212,236,.45)', ex, ey + 6, 0.5, 1.3);
  }
  return { eave, x0, x1 };
}
// A roof floor: the skirt under it, the ridge you stand on, the ridge's two end tiles (gold shachihoko on the keep's), the ridge's end
// facing the middle.
function roofFloor(g, pl, q, seed, opt = {}) {
  const s = skirt(g, pl, seed, opt.wide ?? 14);
  drawTop(g, VX, ridgeTop(pl.x - 2, pl.x + pl.w + 2, seed + 1, q), pl.y, 24);
  // The ridge's front: a dark course under the crest, its round end tiles.
  onPlane(g, VX, -DZ, () => {
    g.fillStyle = TILE[3];
    g.fillRect(pl.x - 2, pl.y, pl.w + 4, 4);
    g.fillStyle = 'rgba(200,210,232,.12)';
    g.fillRect(pl.x - 2, pl.y + 3, pl.w + 4, 0.8);
  });
  for (const [ex, dir] of [[pl.x - 4, -1], [pl.x + pl.w + 4, 1]]) {
    onPlane(g, VX, 2, () => (opt.fish ? shachi(g, ex + dir * 2, pl.y + 1, dir, opt.fish) : onigawara(g, ex, pl.y + 1)));
  }
  return s;
}
// A ridge-end tile (onigawara): a dark tile standing up, a gold disc with their crest's outline.
function onigawara(g, x, y) {
  g.fillStyle = TILE[3];
  g.beginPath();
  g.moveTo(x - 5, y + 3);
  g.lineTo(x - 4.5, y - 8);
  g.quadraticCurveTo(x, y - 13, x + 4.5, y - 8);
  g.lineTo(x + 5, y + 3);
  g.closePath();
  g.fill();
  ell(g, GILT_DK, x, y - 4, 2.6, 2.6);
  ell(g, GILT, x - 0.2, y - 4.2, 2, 2);
  g.fillStyle = 'rgba(200,210,232,.25)';
  g.fillRect(x - 4.2, y - 7, 0.8, 9);
}
// A gold shachihoko: the tiger-headed carp that guards a keep's ridge from fire, tail up, facing in along the ridge. `s` its size.
function shachi(g, x, y, dir, s = 1) {
  g.save();
  g.translate(x, y);
  g.scale(-dir * s, s);
  // Body arching up from the ridge, tail fanned over the head.
  g.fillStyle = GILT_DK;
  g.beginPath();
  g.moveTo(-7, 2);
  g.quadraticCurveTo(-9, -8, -3, -14);
  g.quadraticCurveTo(2, -19, 1, -26);
  g.lineTo(6, -30);
  g.lineTo(4, -24);
  g.lineTo(9, -27);
  g.quadraticCurveTo(5, -18, 3, -12);
  g.quadraticCurveTo(6, -4, 5, 2);
  g.closePath();
  g.fill();
  g.fillStyle = GILT;
  g.beginPath();
  g.moveTo(-6, 1);
  g.quadraticCurveTo(-8, -8, -2.6, -13.4);
  g.quadraticCurveTo(1.4, -18, 0.6, -24.5);
  g.lineTo(4.8, -28);
  g.quadraticCurveTo(1.5, -18, -0.5, -12);
  g.quadraticCurveTo(-3.5, -7, -2, 1);
  g.closePath();
  g.fill();
  // Scales: little arcs; the head's jaw and eye.
  g.strokeStyle = GILT_DK;
  g.lineWidth = 0.5;
  for (let k = 0; k < 5; k++) {
    g.beginPath();
    g.arc(-2 + k * 0.4, -2 - k * 2.6, 1.6, 0.2, Math.PI - 0.2);
    g.stroke();
  }
  g.fillStyle = GILT_LIT;
  g.fillRect(-5.5, -7, 1, 7);
  ell(g, '#1a1208', 2.2, -1.5, 0.9, 0.9);
  g.restore();
}

// ---------- Lanterns ----------
// A paper chochin glowing from inside (eaves.js's): black lacquer caps, ribs, a cord; `s` its size.
function chochin(g, x, y, s) {
  g.strokeStyle = '#120c06';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, y + 4);
  g.stroke();
  const cy = y + 4 + s * 1.3;
  const body = g.createRadialGradient(x - s * 0.15, cy - s * 0.1, s * 0.1, x, cy, s * 1.3);
  body.addColorStop(0, '#fff6d6');
  body.addColorStop(0.45, '#ffd27e');
  body.addColorStop(0.85, '#e8913c');
  body.addColorStop(1, '#a8541e');
  ell(g, 'rgba(40,20,8,.9)', x, cy, s + 0.5, s * 1.25 + 0.5);
  ell(g, body, x, cy, s, s * 1.25);
  g.strokeStyle = 'rgba(150,72,22,.45)';
  g.lineWidth = 0.5;
  for (let k = -3; k <= 3; k++) {
    const v = k / 3.6;
    const half = s * Math.sqrt(1 - v * v);
    const yy = cy + v * s * 1.25;
    g.beginPath();
    g.moveTo(x - half, yy);
    g.quadraticCurveTo(x, yy + s * 0.12, x + half, yy);
    g.stroke();
  }
  g.fillStyle = '#140b06';
  g.fillRect(x - s * 0.62, cy - s * 1.38, s * 1.24, s * 0.34);
  g.fillRect(x - s * 0.62, cy + s * 1.06, s * 1.24, s * 0.34);
  g.fillStyle = 'rgba(201,162,74,.8)';
  g.fillRect(x - s * 0.62, cy - s * 1.38, s * 1.24, s * 0.1);
}
// A lantern baked once per size (no gradient made per frame, CLAUDE.md), hung from its cord's top at (w / 2, 1).
const LAMP_PICS = new Map();
function lampPic(s) {
  if (LAMP_PICS.has(s)) return LAMP_PICS.get(s);
  const K = 4;
  const w = Math.ceil(s * 2 + 4);
  const h = Math.ceil(s * 2.9 + 8);
  const c = canvas(w * K, h * K);
  const g = c.getContext('2d');
  g.scale(K, K);
  chochin(g, w / 2, 1, s);
  c.w = w;
  c.h = h;
  LAMP_PICS.set(s, c);
  return c;
}
// The hanging lanterns, where they hang from (screen points, under the eaves' corners and the gallery's beam), and how big.
const LAMPS = (() => {
  const out = [];
  const eaveAt = (pl, end, wide = 14) => P(end ? pl.x + pl.w + wide - 8 : pl.x - wide + 8, pl.y + SKIRT - 4, EAVE_Z + 2);
  for (const [pl, s] of [[KROOF, 4.2], [CROWN, 3.6], [WROOF, 3.6], [EROOF, 3.6]]) for (const end of [0, 1]) out.push({ at: eaveAt(pl, end), s, crown: pl === CROWN });
  for (const x of [GAL.x + 34, GAL.x + GAL.w - 34]) out.push({ at: P(x, GAL.y + 9, -DZ + 2), s: 4.4 });
  for (const t of TURRETS) out.push({ at: P(t.walk.x + (t.walk.x < VX ? 18 : t.walk.w - 18), t.walk.y + 9, -DZ + 2), s: 3.8 });
  return out;
})();
// Stone lanterns (toro) at the terrace's back corners, lit.
const TORO = [{ x: TER.x + 22 }, { x: TER.x + TER.w - 22 }];
function toro(g, x, foot) {
  onPlane(g, VX, DZ - 5, () => {
    const s = 1;
    g.fillStyle = 'rgba(4,6,10,.5)';
    ell(g, 'rgba(4,6,10,.45)', x, foot, 14, 2.4);
    const st = (y0, y1, w0, w1, c) => fillPts(g, [[x - w0, y0], [x + w0, y0], [x + w1, y1], [x - w1, y1]], c);
    st(foot - 6, foot, 9, 10, rgb(STONE[2]));
    st(foot - 26, foot - 6, 3.4, 4.2, rgb(STONE[1], -6));
    st(foot - 30, foot - 26, 8, 8, rgb(STONE[2]));
    // The fire box: an open window, warm.
    st(foot - 42, foot - 30, 6.5, 6.5, rgb(STONE[1]));
    g.fillStyle = '#ffcb78';
    g.fillRect(x - 3.6, foot - 40, 7.2, 8);
    g.fillStyle = 'rgba(255,240,200,.9)';
    g.fillRect(x - 1.6, foot - 38, 3.2, 4);
    // The cap: a wide hip, a little knob.
    fillPts(g, [[x - 13, foot - 41], [x + 13, foot - 41], [x + 5, foot - 49], [x - 5, foot - 49]], rgb(STONE[2], -4));
    fillPts(g, [[x - 13, foot - 41], [x + 13, foot - 41], [x + 12, foot - 43], [x - 12, foot - 43]], rgb(STONE[0], -10));
    ell(g, rgb(STONE[1]), x, foot - 51, 2.6, 3);
    void s;
  });
}

// ---------- The keep's crown: its top storey, its roof, the mast with the clan's banner ----------
function crown(g, q) {
  wallSide(g, K3, 3301, mix(K3.y0, K3.y1, 0.82));
  wallFace(g, K3, WALL_Z, 3311, [kx(462), kx(498)], mix(K3.y0, K3.y1, 0.82), 1, 0.7);
  // The mast: iron, up from the ridge's back to a gold spike (the bolt finds it).
  onPlane(g, VX, 8, () => {
    g.translate(KEEP_MASTS[0].x - 480, 0);
    g.fillStyle = '#0c0d10';
    g.fillRect(478, KEEP_MASTS[0].top, 4, CROWN.y - KEEP_MASTS[0].top + 2);
    g.fillStyle = 'rgba(200,210,232,.25)';
    g.fillRect(478, KEEP_MASTS[0].top, 1, CROWN.y - KEEP_MASTS[0].top);
    g.fillStyle = GILT;
    g.beginPath();
    g.moveTo(477, KEEP_MASTS[0].top + 2);
    g.lineTo(480, KEEP_MASTS[0].top - 10);
    g.lineTo(483, KEEP_MASTS[0].top + 2);
    g.fill();
    g.fillStyle = GILT_DK;
    g.fillRect(476, KEEP_MASTS[0].top + 2, 8, 3);
  });
  roofFloor(g, CROWN, q, 3321, { fish: 1.15, wide: 16 });
}
// The banner on the mast, live: black silk with their gold crest, streaming right in the wind.
function banner(g, now, x, top, z = 8) {
  const [bx, by] = P(x + 2, top + 12, z);
  const s = sOf(z);
  const w = 46 * s;
  const h = 20 * s;
  const wave = (u) => Math.sin(now * 0.009 - u * 5) * 3.2 * u * s + Math.sin(now * 0.021 - u * 9) * 1.2 * u * s;
  const N = 10;
  const topE = Array.from({ length: N + 1 }, (_, k) => [bx + (k / N) * w, by + wave(k / N) + (k / N) * 2 * s]);
  const botE = Array.from({ length: N + 1 }, (_, k) => [bx + (k / N) * w * 0.94, by + h + wave(k / N + 0.1) - (k / N) * 3 * s]);
  path(g, [...topE, [bx + w + 6 * s, by + h * 0.5 + wave(1)], ...botE.reverse()]);
  g.fillStyle = '#0d0b0b';
  g.fill();
  path(g, [...topE.slice(0, 7), ...botE.slice(4).map(([px, py]) => [px, py - h * 0.6])]);
  g.fillStyle = 'rgba(120,130,156,.12)';
  g.fill();
  g.fillStyle = GILT;
  g.fillRect(bx, by, w, 1.2 * s);
  const cx = bx + w * 0.36;
  const cy = by + h * 0.5 + wave(0.36);
  clanCrest(g, cx, cy, 6.2 * s, '#d6b060', '#0d0b0b');
}

// ---------- The whole picture ----------
// The keep's world, onto `wg` (the world layer); `bare` leaves its crown out (the crown is its own layer). `left`/`wide`: the box.
function world(wg, q, left, wide) {
  const right = left + wide;
  // Far back: bamboo and pines on the hill behind, hazed, filling the gaps between the buildings, and rising out of the breach.
  bamboo(wg, 4101, Math.max(left, -300), K1.x0, 470, 290, 0.85, Math.round((K1.x0 - Math.max(left, -300)) / 22));
  bamboo(wg, 4111, K1.x1, Math.min(right, 1260), 470, 290, 0.85, Math.round((Math.min(right, 1260) - K1.x1) / 22));
  pine(wg, 4121, kx(300), 470, 1.25, 1, 0.75);
  pine(wg, 4131, 260, 470, 1.05, -1, 0.75);
  bamboo(wg, 4141, Math.max(left, -300), 240, 520, 270, 0.55, Math.round((240 - Math.max(left, -300)) / 18));
  bamboo(wg, 4151, 860, Math.min(right, 1260), 520, 270, 0.55, Math.round((Math.min(right, 1260) - 860) / 18));
  bamboo(wg, 4241, BREACH[0] + 6, BREACH[1] - 4, 660, 430, 0.6, 4, { w: 4.5 });
  // The keep's second storey and its roof (the floor over it).
  wallSide(wg, K2, 3401, mix(K2.y0, K2.y1, 0.9));
  wallFace(wg, K2, WALL_Z, 3411, [kx(424), kx(462), kx(498), kx(536)], mix(K2.y0, K2.y1, 0.9), 1, 1);
  roofFloor(wg, KROOF, q, 3421, { wide: 18 });
  // The keep's first storey, behind the gallery.
  wallSide(wg, K1, 3501, mix(K1.y0, K1.y1, 0.8));
  wallFace(wg, K1, WALL_Z, 3511, K1_WIN, mix(K1.y0, K1.y1, 0.8), 1, 0.8);
  // The towers: the upper room and its roof; the west turret's lower storey on its stone base (set back, behind the play line, so you
  // fall past its face), the gate tower's legs.
  TURRETS.forEach((t, i) => {
    const s = 3600 + i * 100;
    if (t.legs) legs(wg, t, s + 9);
    wallSide(wg, t.up, s + 1, mix(t.up.y0, t.up.y1, 0.82));
    wallFace(wg, t.up, WALL_Z, s + 2, [mix(t.up.x0, t.up.x1, 0.32), mix(t.up.x0, t.up.x1, 0.68)], mix(t.up.y0, t.up.y1, 0.82), 1, 0.7);
    roofFloor(wg, t.roof, q, s + 3, { wide: 14 });
    if (!t.base) return;
    // Its footing is far back down the slope and fades into the mist, so the drop off the ledge's west end, past the tower, reads as air.
    battered(46, () => {
      stoneSide(wg, t.base.x1, t.base.y, 1, s + 4, 0, BASE_Z);
      stoneFace(wg, t.base.x0, t.base.x1, t.base.y, s + 5, 0, 10, BASE_Z);
    });
    onPlane(wg, VX, BASE_Z - 4, () => {
      wg.fillStyle = vgrad(wg, t.base.y - 10, t.base.y + 120, [[0, 'rgba(22,32,52,0)'], [0.35, 'rgba(22,32,52,.55)'], [1, 'rgba(18,26,44,.92)']]);
      wg.fillRect(t.base.x0 - 30, t.base.y - 10, t.base.x1 - t.base.x0 + 60, 400);
    });
    wallSide(wg, t.low, s + 6, mix(t.low.y0, t.low.y1, 0.62));
    wallFace(wg, t.low, WALL_Z, s + 7, [mix(t.low.x0, t.low.x1, 0.5)], mix(t.low.y0, t.low.y1, 0.62), 0.7, 0.35);
    onPlane(wg, VX, WALL_Z, () => copingFront(wg, t.base.x0 - 3, t.base.x1 + 3, t.base.y, s + 9));
  });
  // What's left of the outer wall west of the breach: its stone base, its paving, the earthen wall along its back, broken at the breach.
  battered(40, () => {
    stoneSide(wg, BREACH[0], WLEDGE.y + 7, 1, 3711, 0);
    stoneFace(wg, WLEDGE.x, BREACH[0], WLEDGE.y + 7, 3712, 0, 6, -DZ, 1);
  });
  dobei(wg, WLEDGE.x + 4, BREACH[0] - 20, WLEDGE.y, 3713);
  drawTop(wg, VX, paving(WLEDGE.x, BREACH[0], 3714, q), WLEDGE.y, 24);
  onPlane(wg, VX, -DZ, () => copingFront(wg, WLEDGE.x, BREACH[0], WLEDGE.y, 3715));
  rubble(wg, 3716);
  // The terrace: the keep's base, its paving, its coping. Straight ends, so nothing leans out over the air beside it.
  battered(40, () => {
    stoneSide(wg, TER.x + TER.w, TER.y + 7, 1, 3702, 0);
    stoneFace(wg, TER.x, TER.x + TER.w, TER.y + 7, 3703, 0, 0, -DZ, -1);
  });
  drawTop(wg, VX, paving(TER.x, TER.x + TER.w, 3704, q), TER.y, 24);
  onPlane(wg, VX, -DZ, () => copingFront(wg, TER.x, TER.x + TER.w, TER.y, 3705));
  for (const t of TORO) toro(wg, t.x, TER.y);
  // The builders' scaffold over the breach: bamboo poles lashed with rope, a slatted deck; the poles over the wall stand on its paving,
  // the far ones go down into the ravine.
  scaffold(wg, SCAF, q, 3751);
  // The gallery: back posts, the deck, its rail, the front posts down to the terrace.
  const gx = [GAL.x + 12, GAL.x + 92, GAL.x + GAL.w - 92, GAL.x + GAL.w - 12];
  posts(wg, GAL, TER.y, gx, true);
  deck(wg, GAL, q, 3801, gx);
  // The rail only at the gallery's two ends, so the keep's white second storey and its lit windows stand open behind the fight.
  rail(wg, { x: GAL.x, y: GAL.y, w: 58 }, 3802);
  rail(wg, { x: GAL.x + GAL.w - 58, y: GAL.y, w: 58 }, 3803);
  posts(wg, GAL, TER.y, gx, false);
  // The tower walks: out over the drop on knee braces back to the tower (the gate tower's on its legs).
  TURRETS.forEach((t, i) => {
    const w = t.walk;
    if (t.base) {
      knees(wg, w, w.x + 12, t.low.x0 + 10, w.y + 62);
      knees(wg, w, w.x + w.w - 12, t.low.x1 - 10, w.y + 62);
    }
    deck(wg, w, q, 3900 + i * 10, t.legs ?? []);
    // The rail along the walk's outer end (over the drop); the rest opens on the tower's door.
    rail(wg, i ? { x: w.x + w.w - 50, y: w.y, w: 50 } : { x: w.x, y: w.y, w: 56 }, 3901 + i * 10);
  });
  // Foreground: a black pine and a few bamboo at the very edges only, so the air beside the outer floors stays open.
  pine(wg, 4201, 10, 600, 1.3, 1, 0.1);
  pine(wg, 4211, 955, 600, 1.3, -1, 0.1);
  bamboo(wg, 4221, Math.max(left, -320), 34, 660, 90, 0.12, Math.round((34 - Math.max(left, -320)) / 22), { w: 6, bend: 34 });
  bamboo(wg, 4231, 930, Math.min(right, 1280), 660, 90, 0.12, Math.round((Math.min(right, 1280) - 930) / 22), { w: 6, bend: 34 });
  const fr = seeded(4261);
  for (const x of [WLEDGE.x + 6, BREACH[0] - 8, TER.x + 8, TER.x + TER.w - 8]) fern(wg, fr, x, 470 + fr() * 30, 1, 0.3);
}
// The gate tower's legs: four timber posts from under its walk down into the ravine, X-braced between them (open: the air shows through).
function legs(g, t, seed) {
  const w = t.walk;
  const r = seeded(seed);
  const foot = FOOT + 40;
  for (const z of [34, 4]) {
    onPlane(g, VX, z, () => {
      const [a, b] = t.legs;
      const back = z > 10;
      const post = (x) => {
        g.fillStyle = LACQ[3];
        g.fillRect(x - 4.6, w.y + 6, 9.2, foot - w.y);
        g.fillStyle = back ? LACQ[2] : LACQ[1];
        g.fillRect(x - 4, w.y + 6, 8, foot - w.y);
        g.fillStyle = 'rgba(206,214,234,.14)';
        g.fillRect(x - 4, w.y + 6, 1.1, foot - w.y);
        for (const by of [w.y + 12, w.y + 92, w.y + 172]) {
          g.fillStyle = GILT_DK;
          g.fillRect(x - 4.6, by, 9.2, 2.6);
          g.fillStyle = GILT;
          g.fillRect(x - 4.6, by, 6.4, 2);
        }
      };
      // The braces: an X in each bay, and a tie beam at each bay's head.
      g.lineCap = 'round';
      for (let y = w.y + 14; y < foot - 20; y += 80) {
        const y1 = Math.min(foot, y + 80);
        g.fillStyle = back ? LACQ[3] : LACQ[2];
        g.fillRect(a, y - 2, b - a, 5);
        for (const [x0, x1] of [[a, b], [b, a]]) {
          g.strokeStyle = LACQ[3];
          g.lineWidth = 4.4;
          g.beginPath();
          g.moveTo(x0, y + 4);
          g.lineTo(x1, y1 - 4);
          g.stroke();
          g.strokeStyle = back ? LACQ[2] : LACQ[1];
          g.lineWidth = 3.2;
          g.stroke();
        }
        // A rope lashing where the braces cross.
        ell(g, 'rgba(120,96,64,.8)', (a + b) / 2, (y + y1) / 2, 3.4, 2.6, r());
      }
      post(a);
      post(b);
    });
  }
}
// The builders' scaffold: bamboo poles front and back, rope at every joint, ledger poles, diagonal braces; a deck of split bamboo slats.
const CANE = [[142, 150, 92], [104, 114, 66], [70, 78, 46]];
function scaffold(g, pl, q, seed) {
  const r = seeded(seed);
  const xs = [pl.x + 6, pl.x + pl.w * 0.5, pl.x + pl.w - 6];
  const footOf = (x) => (x < BREACH[0] - 4 ? WLEDGE.y + 1 : FOOT + 40);
  for (const z of [26, -4]) {
    onPlane(g, VX, z, () => {
      const back = z > 10;
      const c = back ? CANE[2] : CANE[1];
      const cane = (x0, y0, x1, y1, w) => {
        g.strokeStyle = 'rgba(10,12,8,.85)';
        g.lineWidth = w + 1.2;
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.stroke();
        g.strokeStyle = rgb(c);
        g.lineWidth = w;
        g.stroke();
        g.strokeStyle = rgb(CANE[0], 0, back ? 0.18 : 0.35);
        g.lineWidth = 0.9;
        g.beginPath();
        g.moveTo(x0 - w * 0.25, y0);
        g.lineTo(x1 - w * 0.25, y1);
        g.stroke();
      };
      const knot = (x, y) => ell(g, 'rgba(150,118,74,.9)', x, y, 3.2, 2.2, r() * 0.6);
      for (const x of xs) {
        const f = footOf(x);
        cane(x, pl.y - 30, x, f, 4.6);
        // Nodes up the pole.
        for (let y = pl.y; y < f; y += 26 + r() * 8) {
          g.fillStyle = 'rgba(10,12,8,.6)';
          g.fillRect(x - 2.6, y, 5.2, 1.4);
        }
        if (f < FOOT) ell(g, 'rgba(4,6,10,.5)', x, f, 7, 1.6);
      }
      // Ledgers: one at the deck, one at the top as a guard, one lower down.
      cane(xs[0] - 6, pl.y + 7, xs[2] + 6, pl.y + 7, 3.6);
      cane(xs[0] - 4, pl.y - 26, xs[2] + 4, pl.y - 26, 3);
      cane(xs[0] - 4, pl.y + 46, xs[2] + 4, pl.y + 46, 3);
      for (const x of xs) {
        knot(x, pl.y + 7);
        knot(x, pl.y - 26);
        knot(x, pl.y + 46);
      }
      // Diagonals in each bay under the deck.
      cane(xs[0], pl.y + 46, xs[1], pl.y + 8, 2.8);
      cane(xs[1], pl.y + 46, xs[2], pl.y + 8, 2.8);
      if (!back) cane(xs[2], pl.y + 46, xs[2] - 30, footOf(xs[2]) - 120, 2.8);
      // A coil of rope and a straw cover thrown over the guard, wet.
      if (!back) {
        g.strokeStyle = 'rgba(132,104,66,.9)';
        g.lineWidth = 1.4;
        for (let k = 0; k < 3; k++) {
          g.beginPath();
          g.ellipse(xs[0] + 14, pl.y - 18 + k * 1.5, 7, 5, 0, 0, TAU);
          g.stroke();
        }
      }
    });
  }
  // The deck: split bamboo slats, lengthwise, lashed; its front a bundled cane.
  const w = pl.w + 8;
  const k = Math.max(1, q * 1.25);
  const c = canvas(w * k, 2 * DZ * k);
  const sg = c.getContext('2d');
  sg.scale(k, k);
  sg.fillStyle = '#12140c';
  sg.fillRect(0, 0, w, 2 * DZ);
  for (let z = 0; z < 2 * DZ; z += 3.2) {
    sg.fillStyle = rgb(CANE[1], (r() - 0.5) * 26 - 12);
    sg.fillRect(0, z + 0.4, w, 2.4);
    sg.fillStyle = rgb(CANE[0], 0, 0.25);
    sg.fillRect(0, z + 0.4, w, 0.6);
  }
  for (let x = 6; x < w; x += 24 + r() * 10) {
    sg.fillStyle = 'rgba(150,118,74,.8)';
    sg.fillRect(x, 0, 1.6, 2 * DZ);
  }
  c.box = [pl.x - 4, 0, w, 2 * DZ];
  drawTop(g, VX, c, pl.y, 16);
  onPlane(g, VX, -DZ, () => {
    g.fillStyle = 'rgba(10,12,8,.9)';
    g.fillRect(pl.x - 5, pl.y - 0.5, pl.w + 10, 7);
    g.fillStyle = rgb(CANE[1], -6);
    g.fillRect(pl.x - 4, pl.y, pl.w + 8, 2.8);
    g.fillStyle = rgb(CANE[2]);
    g.fillRect(pl.x - 4, pl.y + 3, pl.w + 8, 2.6);
    g.fillStyle = rgb(CANE[0], 0, 0.4);
    g.fillRect(pl.x - 4, pl.y, pl.w + 8, 0.8);
    for (let x = pl.x; x < pl.x + pl.w; x += 18) ell(g, 'rgba(150,118,74,.85)', x, pl.y + 3, 1.6, 3);
    for (let x = pl.x + 4; x < pl.x + pl.w; x += 9 + r() * 12) ell(g, 'rgba(200,210,232,.5)', x, pl.y + 7, 0.6, 1.2);
  });
}
// An earthen wall (dobei) along the back of the outer wall's top: white plaster over a stone footing, a tiled cap; its end at the breach
// broken off, ragged, its tiles gone.
function dobei(g, x0, x1, y, seed) {
  const r = seeded(seed);
  onPlane(g, VX, 2 * DZ - 2, () => {
    const top = y - 34;
    const edge = [];
    for (let yy = top - 4; yy <= y; yy += 5) edge.push([x1 + (r() - 0.5) * 10 - (yy < top + 8 ? 12 : 0), yy]);
    // The plaster, its broken end ragged.
    path(g, [[x0, top], ...edge, [x0, y]]);
    g.fillStyle = rgb(PLASTER[1], -40);
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = 'rgba(40,36,32,.5)';
    g.fillRect(x0, y - 8, x1 - x0 + 10, 8);
    for (let k = 0; k < (x1 - x0) / 14; k++) {
      g.fillStyle = 'rgba(20,24,34,.22)';
      g.fillRect(x0 + r() * (x1 - x0), top + 4, 1.4 + r() * 3, 10 + r() * 20);
    }
    g.fillStyle = 'rgba(70,58,46,.8)';
    for (const [px, py] of edge) ell(g, 'rgba(70,58,46,.55)', px - 3, py, 4, 2.6, r());
    g.restore();
    // The tiled cap, stopping short of the break.
    const cx1 = x1 - 16;
    fillPts(g, [[x0 - 8, top + 3], [cx1 + 4, top + 3], [cx1, top - 9], [x0 - 4, top - 9]], TILE[1]);
    for (let x = x0 - 4; x < cx1 - 2; x += 6) {
      g.fillStyle = TILE[0];
      g.fillRect(x, top - 8, 3.6, 10);
    }
    g.fillStyle = 'rgba(8,10,16,.55)';
    g.fillRect(x0, top + 3, cx1 - x0, 4);
    g.fillStyle = SKYLIT(0.55);
    g.fillRect(x0 - 4, top - 10, cx1 - x0 + 4, 1.6);
    // Two tiles hanging loose at the cap's broken end.
    fillPts(g, [[cx1 - 2, top - 4], [cx1 + 6, top + 3], [cx1 + 3, top + 6], [cx1 - 4, top]], TILE[1]);
  });
}
// The breach's rubble: blocks and a broken roof-end fallen down the slope into the mist, under where the wall gave way.
function rubble(g, seed) {
  const r = seeded(seed);
  const [a, b] = BREACH;
  for (let k = 0; k < 9; k++) {
    const x = mix(a - 10, b + 10, r());
    const y = 520 + r() * 110;
    const z = -30 - r() * 60;
    onPlane(g, VX, z, () => {
      const w = 12 + r() * 18;
      const h = 8 + r() * 8;
      g.save();
      g.translate(x, y);
      g.rotate((r() - 0.5) * 0.7);
      g.fillStyle = rgb(STONE[2], -10 - (y - 520) * 0.15);
      g.fillRect(-w / 2, -h / 2, w, h);
      g.fillStyle = rgb(STONE[0], -30, 0.4);
      g.fillRect(-w / 2, -h / 2, w, 1.6);
      g.fillStyle = 'rgba(6,8,12,.5)';
      g.fillRect(-w / 2, h / 2 - 2, w, 2);
      g.restore();
    });
  }
}
// Knee braces under a walk's end that reaches past its base: from under the deck back and down into the turret's base.
function knees(g, w, x, edge, foot) {
  onPlane(g, VX, -6, () => {
    const dir = Math.sign(edge - x);
    g.strokeStyle = LACQ[3];
    g.lineWidth = 6.5;
    g.beginPath();
    g.moveTo(x, w.y + 9);
    g.lineTo(edge - dir * 4, foot - 6);
    g.stroke();
    g.strokeStyle = LACQ[1];
    g.lineWidth = 5;
    g.stroke();
    g.strokeStyle = 'rgba(206,214,234,.15)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x - 1, w.y + 9);
    g.lineTo(edge - dir * 4 - 1, foot - 6);
    g.stroke();
    // A bearer under the deck out to the brace.
    g.fillStyle = LACQ[2];
    g.fillRect(Math.min(x, edge) - 2, w.y + 9, Math.abs(edge - x) + 4, 5);
    g.fillStyle = GILT;
    g.fillRect(x - 2, w.y + 9, 4, 5);
  });
}
// A stone coping's top: long dressed slabs, wet, a lit front edge (a built edge: shoulder and shade, no band).
function coping(x0, x1, seed, q) {
  const w = x1 - x0;
  const k = Math.max(1, q * 1.25);
  const c = canvas(w * k, 2 * DZ * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-x0, 0);
  const r = seeded(seed);
  g.fillStyle = rgb(STONE[1], -10);
  g.fillRect(x0, 0, w, 2 * DZ);
  for (let x = x0; x < x1; ) {
    const sw = 26 + r() * 30;
    g.fillStyle = rgb(STONE[1], (r() - 0.5) * 14 - 6);
    g.fillRect(x + 0.6, 0, sw - 1.2, 2 * DZ);
    x += sw;
  }
  g.fillStyle = 'rgba(4,6,12,.3)';
  g.fillRect(x0, 0, w, 8);
  const wv = wander(seed, 1, 20);
  for (let x = x0; x < x1; x += 3) {
    g.fillStyle = `rgba(226,232,246,${(0.32 + 0.16 * wv(x)).toFixed(3)})`;
    g.fillRect(x, 2 * DZ - 1.4, 3.2, 1.4);
  }
  c.box = [x0, 0, w, 2 * DZ];
  return c;
}
function copingFront(g, x0, x1, y, seed) {
  const r = seeded(seed);
  g.fillStyle = rgb(STONE[2], -6);
  g.fillRect(x0 - 2, y, x1 - x0 + 4, 7);
  g.fillStyle = rgb(STONE[0], -24);
  g.fillRect(x0 - 2, y, x1 - x0 + 4, 1.3);
  for (let x = x0; x < x1; ) {
    const sw = 26 + r() * 30;
    g.fillStyle = 'rgba(6,8,12,.45)';
    g.fillRect(x, y + 1, 0.8, 6);
    x += sw;
  }
  // Its shade on the wall under it.
  g.fillStyle = vgrad(g, y + 7, y + 15, [[0, 'rgba(4,6,10,.5)'], [1, 'rgba(4,6,10,0)']]);
  g.fillRect(x0 - 4, y + 7, x1 - x0 + 8, 8);
  for (let x = x0; x < x1; x += 6 + r() * 12) ell(g, 'rgba(200,212,236,.45)', x, y + 8, 0.5, 1.2);
}
// The terrace's paving from above: big granite flags, wet, puddles holding the lanterns' light, the coping along its front.
function paving(x0, x1, seed, q) {
  const w = x1 - x0;
  const k = Math.max(1, q * 1.25);
  const c = canvas(w * k, 2 * DZ * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-x0, 0);
  const r = seeded(seed);
  g.fillStyle = rgb(STONE[3], 8);
  g.fillRect(x0, 0, w, 2 * DZ);
  // Flags in three rows front to back, each row its own joints.
  const rows = [[0, 9], [9, 20], [20, 28]];
  for (const [a, b] of rows) {
    for (let x = x0 - r() * 20; x < x1; ) {
      const fw = 22 + r() * 30;
      g.fillStyle = rgb(STONE[1], (r() - 0.5) * 16 - 14 - (a === 0 ? 10 : 0));
      g.fillRect(Math.max(x0, x + 0.6), a + 0.6, Math.min(x1, x + fw) - Math.max(x0, x + 0.6) - 0.6, b - a - 1.2);
      g.fillStyle = 'rgba(200,210,232,.08)';
      g.fillRect(Math.max(x0, x + 0.6), a + 0.6, Math.min(x1, x + fw) - Math.max(x0, x + 0.6) - 0.6, 0.7);
      x += fw;
    }
  }
  // The coping's top along the front.
  g.fillStyle = rgb(STONE[1], -6);
  g.fillRect(x0, 28, w, 4);
  // Puddles: dark, holding a smear of the sky and the lanterns.
  for (let i = 0; i < w / 60; i++) {
    const px = x0 + 20 + r() * (w - 40);
    const pz = 6 + r() * 18;
    const pw = 10 + r() * 26;
    ell(g, 'rgba(10,14,24,.45)', px, pz, pw, 2.2 + r() * 2);
    ell(g, 'rgba(170,184,214,.18)', px - pw * 0.2, pz - 0.4, pw * 0.6, 0.9);
  }
  const fade = g.createLinearGradient(0, 0, 0, 2 * DZ);
  fade.addColorStop(0, 'rgba(6,8,18,.35)');
  fade.addColorStop(0.4, 'rgba(6,8,18,.05)');
  fade.addColorStop(1, 'rgba(6,8,18,0)');
  g.fillStyle = fade;
  g.fillRect(x0, 0, w, 2 * DZ);
  const wv = wander(seed + 2, 1, 24);
  for (let x = x0; x < x1; x += 3) {
    g.fillStyle = `rgba(232,238,250,${(0.36 + 0.18 * wv(x)).toFixed(3)})`;
    g.fillRect(x, 2 * DZ - 1.5, 3.2, 1.5);
  }
  c.box = [x0, 0, w, 2 * DZ];
  return c;
}

// ---------- Light: the storm's cool light map, multiplied; the lanterns' and windows' warmth, added; both masked to the layer ----------
const LQ = 6;
function light(L, q, left, top, wide, tall, crownOnly = false) {
  const lw = Math.ceil(wide / LQ) + 1;
  const lh = Math.ceil(tall / LQ) + 1;
  const M = canvas(lw, lh);
  const A = canvas(lw, lh);
  const mg = M.getContext('2d');
  const ag = A.getContext('2d');
  for (const c of [mg, ag]) c.setTransform(1 / LQ, 0, 0, 1 / LQ, -left / LQ, -top / LQ);
  mg.fillStyle = vgrad(mg, 120, FOOT, [[0, 'rgb(226,230,246)'], [0.45, 'rgb(204,210,234)'], [0.72, 'rgb(168,176,210)'], [1, 'rgb(104,114,156)']]);
  mg.fillRect(left, top, wide, tall);
  // The sky's light from above, strongest on what faces up and the left (the far lightning's side).
  glow(mg, '255,255,255', 300, 160, 520, 0.3, 300);
  mg.globalCompositeOperation = 'multiply';
  const AO = '46,52,92';
  // Under every eave and deck: the wall in its shade, the floor under a deck.
  for (const pl of [KROOF, CROWN, WROOF, EROOF]) sheet(mg, AO, pl.x + pl.w / 2, pl.y + SKIRT + 6, pl.w * 0.7, 8, 0.45);
  for (const pl of [GAL, WWALK, EWALK]) {
    sheet(mg, AO, pl.x + pl.w / 2, pl.y + 14, pl.w * 0.55, 9, 0.32);
    sheet(mg, AO, pl.x + pl.w / 2, pl.y + 75, pl.w * 0.45, 10, 0.4);
  }
  sheet(mg, AO, TER.x + TER.w / 2, TER.y + 26, TER.w * 0.55, 18, 0.45);
  for (const t of TURRETS) if (t.base) sheet(mg, AO, (t.base.x0 + t.base.x1) / 2, t.base.y + 22, 70, 16, 0.4);
  // The breach, down into the dark.
  sheet(mg, AO, (BREACH[0] + BREACH[1]) / 2, 480, 40, 120, 0.5);
  // Warmth: every lantern, the windows, the stone lanterns.
  ag.fillStyle = '#000';
  ag.fillRect(left, top, wide, tall);
  for (const l of LAMPS) {
    if (crownOnly && !l.crown) continue;
    const [lx, ly] = l.at;
    glow(ag, '255,150,62', lx, ly + 8, 56, 0.55, 46);
    glow(ag, '255,168,80', lx, ly + 30, 70, 0.3, 26);
  }
  if (!crownOnly) {
    for (const [x, y] of [...K1_WIN.map((x) => [x, 388]), [kx(440), 318], [kx(520), 318], ...TURRETS.map((t) => [(t.up.x0 + t.up.x1) / 2, 316])]) glow(ag, '255,166,86', x, y, 40, 0.2, 26);
    for (const t of TORO) {
      glow(ag, '255,160,72', t.x, TER.y - 30, 50, 0.5, 40);
      glow(ag, '255,170,90', t.x, TER.y - 2, 70, 0.4, 10);
    }
  } else glow(ag, '255,166,86', KC, CROWN.y + 50, 40, 0.3, 30);
  // The floors' tops keep a little warmth (the brightest thing you see is where you stand).
  for (const pl of FLOORS) glow(ag, '70,62,54', ...P(pl.x + pl.w / 2, pl.y, 0), pl.w * 0.6, 0.6, 8);
  const tmp = canvas(L.width, L.height);
  const tg = tmp.getContext('2d');
  const lg = L.getContext('2d');
  const was = lg.getTransform();
  lg.setTransform(1, 0, 0, 1, 0, 0);
  for (const [Lm, op] of [[M, 'multiply'], [A, 'lighter']]) {
    tg.globalCompositeOperation = 'copy';
    tg.drawImage(Lm, 0, 0, lw * LQ * q, lh * LQ * q);
    tg.globalCompositeOperation = 'destination-in';
    tg.drawImage(L, 0, 0);
    lg.globalCompositeOperation = op;
    lg.drawImage(tmp, 0, 0);
  }
  lg.globalCompositeOperation = 'source-over';
  lg.setTransform(was);
}

// The crown's own layer (lit), kept for the live layer: [canvas, its box in the world's numbers].
let CROWN_PIC = null;
const CROWN_BOX = [CROWN.x - 60, KEEP_MASTS[0].top - 16, CROWN.w + 120, KROOF.y - (KEEP_MASTS[0].top - 16) - 6];
function bakeCrown(q) {
  const [bx, by, bw, bh] = CROWN_BOX;
  const k = Math.max(1, q);
  const L = canvas(bw * k, bh * k);
  const g = L.getContext('2d');
  g.setTransform(k, 0, 0, k, -bx * k, -by * k);
  crown(g, k);
  light(L, k, bx, by, bw, bh, true);
  return { c: L, k };
}

export function bakeStormKeep(g, view, left, top, wide, tall) {
  const q = g.getTransform().a;
  paintKeep(g, q, left, top, wide, tall);
  CROWN_PIC = bakeCrown(q);
}
export function paintKeep(g, q, left, top, wide, tall) {
  sky(g, left, top, wide, tall);
  // The far ranges at half size, softened (Ken's Rise's way).
  const F = canvas((wide * q) / 2, (tall * q) / 2);
  const fg = F.getContext('2d');
  fg.setTransform(q / 2, 0, 0, q / 2, (-left * q) / 2, (-top * q) / 2);
  far(fg, left, wide);
  const F2 = canvas(F.width / 3, F.height / 3);
  F2.getContext('2d').drawImage(F, 0, 0, F2.width, F2.height);
  g.drawImage(F, left, top, wide, tall);
  g.globalAlpha = 0.4;
  g.drawImage(F2, left, top, wide, tall);
  g.globalAlpha = 1;
  // The ravine under everything: mist rising out of the dark.
  g.fillStyle = vgrad(g, 470, top + tall, [[0, 'rgba(40,52,76,0)'], [0.3, 'rgba(40,52,76,.6)'], [1, 'rgba(24,32,50,1)']]);
  g.fillRect(left, 470, wide, top + tall - 470);
  // The world on its own layer, lit.
  const WL = layer(wide, tall, q);
  const wg = WL.getContext('2d');
  wg.setTransform(q, 0, 0, q, -left * q, -top * q);
  world(wg, q, left, wide);
  if (left < -300) approach(wg, q, left);
  light(WL, q, left, top, wide, tall);
  g.drawImage(WL, left, top, wide, tall);
  // The ravine's mist rising up the bases (the lower, the deeper in it).
  g.fillStyle = vgrad(g, 440, 548, [[0, 'rgba(58,72,100,0)'], [0.55, 'rgba(58,72,100,.5)'], [1, 'rgba(44,56,82,.9)']]);
  g.fillRect(left, 440, wide, top + tall - 440);
  // Mist lying in the ravine in front of the bases' feet, in sheets that fade out at their ends.
  for (let x = left - 100; x < left + wide + 100; x += 170) sheet(g, '120,136,170', x + hash(x, 7) * 70, 520 + hash(x, 9) * 30, 180, 22, 0.22);
}

// ---------- The walk in (Area 20 opens on Kalpe's rig): the ledges on the mountain from his rig to the keep, in the rain ----------
// Each ledge a crag of the mountain's rock with a turf top and bamboo on it; drawn when the box reaches that far left.
function approach(g, q, left) {
  const r = seeded(4301);
  // The mountain's flank behind the ledges, dark, with its own bamboo.
  g.fillStyle = 'rgb(20,26,38)';
  g.beginPath();
  g.moveTo(Math.max(left, -1100), 640);
  for (let x = Math.max(left, -1100); x <= 120; x += 10) g.lineTo(x, 300 + Math.abs(wander(4303, 50, 120)(x)) + (x > -60 ? (x + 60) * 1.4 : 0));
  g.lineTo(120, 640);
  g.closePath();
  g.fill();
  bamboo(g, 4311, Math.max(left, -1080), -120, 470, 240, 0.6, 46);
  for (const f of VOW_CLIMB.flights) {
    const x0 = f.x;
    const x1 = f.x + f.w;
    // The crag under the ledge, down out of sight, its end facing the middle.
    stoneFace(g, x0 + 4, x1 - 4, f.y + 6, 4321 + f.x, 30, 12);
    drawTop(g, VX, coping(x0, x1, 4331 + f.x, q), f.y, 16);
    onPlane(g, VX, -DZ, () => copingFront(g, x0, x1, f.y, 4341 + f.x));
    if (r() < 0.8) bamboo(g, 4351 + f.x, x0 + 6, x0 + 30, f.y, f.y - 170, 0.25, 3, { w: 4 });
  }
  bamboo(g, 4361, Math.max(left, -1080), -140, 640, 280, 0.15, 22, { w: 6, bend: 34 });
}

// The rig's picture, then the keep's walk in over it: the rig fades out past its far ledge behind the mountain's bamboo.
export function bakeKeepClimb(view, q, rigPic) {
  const { dx, dy } = VOW_CLIMB;
  const box = { l: dx + view.l - SHAKE_ROOM, t: view.t - SHAKE_ROOM, r: view.l + view.w + SHAKE_ROOM, b: dy + view.t + view.h + SHAKE_ROOM };
  const c = document.createElement('canvas');
  c.width = Math.round((box.r - box.l) * q);
  c.height = Math.round((box.b - box.t) * q);
  const g = c.getContext('2d', { alpha: false });
  g.scale(q, q);
  g.translate(-box.l, -box.t);
  paintKeep(g, q, box.l, box.t, box.r - box.l, box.b - box.t);
  const rig = { l: dx + view.l - SHAKE_ROOM, t: dy + view.t - SHAKE_ROOM, w: view.w + SHAKE_ROOM * 2, h: view.h + SHAKE_ROOM * 2 };
  // The rig's own picture, faded out over its right edge past his far ledge (the mountain's bamboo stands in front of the seam).
  const R = canvas(rig.w * q, rig.h * q);
  const rg = R.getContext('2d');
  rg.drawImage(rigPic, 0, 0, R.width, R.height);
  const fadeA = (-960 - rig.l) * q;
  const fadeB = (-880 - rig.l) * q;
  rg.globalCompositeOperation = 'destination-in';
  const grd = rg.createLinearGradient(fadeA, 0, fadeB, 0);
  grd.addColorStop(0, 'rgba(0,0,0,1)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  rg.fillStyle = grd;
  rg.fillRect(0, 0, R.width, R.height);
  g.drawImage(R, rig.l, rig.t, rig.w, rig.h);
  // The seam: the mountain's near bamboo and a black pine stand over it.
  bamboo(g, 4401, -990, -880, 640, 160, 0.1, 9, { w: 6, bend: 30 });
  pine(g, 4411, -930, 600, 1.5, 1, 0.1);
  c.box = box;
  return c;
}
export function drawKeepClimb(g, pic) {
  const { box } = pic;
  g.drawImage(pic, box.l, box.t, box.r - box.l, box.b - box.t);
}

// ---------- The fighters' light (client.js `litHero`) ----------
let flashNow = 0;
export function keepSun(x, y) {
  let s = 0.56 - clamp01((y - 250) / 260) * 0.18;
  for (const pl of FLOORS) if (x > pl.x - 10 && x < pl.x + pl.w + 10 && pl.y < y - 30 && pl.y > y - 110) s -= 0.2;
  for (const l of LAMPS) s += Math.max(0, 1 - Math.hypot(x - l.at[0], y - l.at[1] - 24) / 100) * 0.34;
  for (const t of TORO) s += Math.max(0, 1 - Math.hypot(x - t.x, y - TER.y + 30) / 90) * 0.3;
  return clamp01(s + flashNow * 0.5);
}
export const KEEP_SHADE = 0.3;

// ---------- Live, behind the fighters: the crown, the banner, the lanterns swinging, the far lightning, the rain, the mist ----------
// `ks`: the fight's storm (keepstorm.js camp: sp, bo, br), or none (PvP, practice: weather only).
const RAIN = { far: null, near: null };
// One tile of rain that repeats inside itself (docs/2.5d.md 11): streaks leaning right, wrapped at the tile's edges.
function rainTile(n, len, lw, a, seed) {
  const T = 256;
  const c = canvas(T, T);
  const g = c.getContext('2d');
  const r = seeded(seed);
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = r() * T;
    const y = r() * T;
    const l = len * (0.6 + r() * 0.8);
    g.strokeStyle = `rgba(200,212,236,${(a * (0.5 + r() * 0.5)).toFixed(3)})`;
    g.lineWidth = lw * (0.7 + r() * 0.6);
    for (const ox of [-T, 0, T]) {
      for (const oy of [-T, 0, T]) {
        g.beginPath();
        g.moveTo(x + ox, y + oy);
        g.lineTo(x + ox + l * 0.28, y + oy + l);
        g.stroke();
      }
    }
  }
  return c;
}
function rainOver(g, view, now, which, speed, scale, alpha) {
  if (!RAIN[which]) RAIN[which] = which === 'far' ? rainTile(150, 14, 0.7, 0.4, 5101) : rainTile(46, 30, 1.2, 0.55, 5111);
  const tile = RAIN[which];
  const T = 256 * scale;
  const ox = ((now * speed * 0.28) % T + T) % T;
  const oy = ((now * speed) % T + T) % T;
  const x0 = Math.floor((view.l - SHAKE_ROOM) / T) * T - T + ox;
  const y0 = Math.floor((view.t - SHAKE_ROOM) / T) * T - T + oy;
  g.globalAlpha = alpha;
  for (let x = x0; x < view.l + view.w + SHAKE_ROOM; x += T) for (let y = y0; y < view.t + view.h + SHAKE_ROOM; y += T) g.drawImage(tile, x, y, T, T);
  g.globalAlpha = 1;
}
// The far lightning: a flash every few seconds somewhere in the cloud, by the clock (the same on every screen), thunder after it.
const FLASH_EVERY = 7400;
function farFlash(now) {
  const k = Math.floor(now / FLASH_EVERY);
  const t = now - k * FLASH_EVERY - hash(k, 3) * 2600;
  if (t < 0 || t > 900) return { a: 0, k, x: 0 };
  const a = (t < 80 ? t / 80 : 1) * Math.exp(-t / 160) + (t > 220 && t < 420 ? 0.5 * Math.exp(-(t - 220) / 90) : 0);
  return { a: a * (0.5 + hash(k, 5) * 0.5), k, x: hash(k, 7) };
}
let FLASH_PIC = null;
function flashPic() {
  if (FLASH_PIC) return FLASH_PIC;
  const c = canvas(4, 256);
  const g = c.getContext('2d');
  g.fillStyle = vgrad(g, 0, 256, [[0, 'rgba(214,222,246,1)'], [0.5, 'rgba(190,200,230,.55)'], [1, 'rgba(160,172,210,.12)']]);
  g.fillRect(0, 0, 4, 256);
  FLASH_PIC = c;
  return c;
}
let lastThunder = -1;
const swing = (now, i) => Math.sin(now * 0.0021 + i * 1.7) * 0.16 + Math.sin(now * 0.0047 + i) * 0.05 + 0.06;
export function drawKeepLive(g, view, now, ks, low = false) {
  // The rain's hiss and roar under everything here.
  setBeds({ rain: 0.6 });
  const br = ks?.br ?? -1;
  // The far flash: behind everything, brightening the sky (the bake is the sky, so it's laid lightly over all of it, strongest up high).
  const f = farFlash(now);
  if (f.k !== lastThunder && f.a > 0.2) {
    lastThunder = f.k;
    setTimeout(() => play('thunder'), 500 + hash(f.k, 9) * 1400);
  }
  // The crown, whole, breaking, or its stump.
  if (CROWN_PIC) drawCrown(g, now, br);
  // The lanterns, swinging in the wind.
  for (let i = 0; i < LAMPS.length; i++) {
    const l = LAMPS[i];
    if (l.crown && br >= 0) continue;
    const [lx, ly] = l.at;
    const pic = lampPic(l.s);
    g.save();
    g.translate(lx, ly);
    g.rotate(swing(now, i));
    g.drawImage(pic, -pic.w / 2, -1, pic.w, pic.h);
    g.restore();
    const fl = 0.85 + 0.15 * Math.sin(now * 0.013 + i * 3) * Math.sin(now * 0.007 + i);
    g.globalCompositeOperation = 'lighter';
    glow(g, '255,170,80', lx + Math.sin(swing(now, i)) * -10, ly + 10, 26, 0.32 * fl, 26);
    g.globalCompositeOperation = 'source-over';
  }
  for (const t of TORO) {
    const [tx, ty] = P(t.x, TER.y - 36, DZ - 5);
    g.globalCompositeOperation = 'lighter';
    glow(g, '255,170,80', tx, ty, 16, 0.3 + 0.08 * Math.sin(now * 0.011 + t.x), 16);
    g.globalCompositeOperation = 'source-over';
  }
  // The banner on the mast (it falls with the crown).
  if (br < 0) banner(g, now, KEEP_MASTS[0].x, KEEP_MASTS[0].top);
  // Far rain behind the fighters.
  rainOver(g, view, now, 'far', 0.62, 1, low ? 0.35 : 0.55);
  // Mist drifting through the ravine, in slow sheets.
  for (let i = 0; i < (low ? 3 : 6); i++) {
    const x = view.l + ((now * (0.008 + i * 0.002) + i * 320) % (view.w + 600)) - 300;
    sheet(g, '130,146,178', x, 500 + i * 9, 190, 16, 0.12);
  }
  // The flash itself, over the bake and under the fighters (the fighters get theirs from `keepSun`).
  const strike = ks?.bo ? Math.max(0, 1 - ks.bo[1] / 10) : 0;
  const a = Math.max(f.a * 0.38, strike * 0.7);
  flashNow = Math.max(f.a * 0.5, strike);
  if (a > 0.01) {
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = a;
    g.drawImage(flashPic(), view.l - SHAKE_ROOM, view.t - SHAKE_ROOM, view.w + SHAKE_ROOM * 2, Math.max(view.h, 540) + SHAKE_ROOM * 2);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  // A far bolt in the cloud now and then, small and behind everything (weather only).
  if (f.a > 0.3 && hash(f.k, 11) < 0.5) {
    const bx = view.l + 80 + f.x * (view.w - 160);
    if (Math.abs(bx - KC) > 160) bolt(g, f.k, bx, view.t - 10, 330 + hash(f.k, 13) * 60, 0.45 * f.a, 0.6);
  }
}
// The crown's three pieces when it breaks (jagged cuts, docs/2.5d.md: never plumb), and the stump left on the keep's roof.
const CUT_Y = K3.y0 + 22;
const CUT = (() => {
  const r = seeded(5201);
  const pts = [];
  for (let x = CROWN_BOX[0]; x <= CROWN_BOX[0] + CROWN_BOX[2]; x += 9) pts.push([x, CUT_Y + (r() - 0.5) * 10 + (x > kx(470) && x < kx(500) ? -6 : 0)]);
  return pts;
})();
const PIECES = [
  { x0: CROWN_BOX[0], x1: kx(452), vx: -0.9, spin: -0.012, lag: 3 },
  { x0: kx(452), x1: kx(506), vx: 0.2, spin: 0.006, lag: 0 },
  { x0: kx(506), x1: CROWN_BOX[0] + CROWN_BOX[2], vx: 1.1, spin: 0.014, lag: 6 },
];
function drawCrown(g, now, br) {
  const [bx, by, bw, bh] = CROWN_BOX;
  const { c } = CROWN_PIC;
  if (br < 0) return g.drawImage(c, bx, by, bw, bh);
  // The stump: the crown's storey below the cut, its broken top dark, splinters sticking up.
  g.save();
  g.beginPath();
  g.moveTo(bx, by + bh);
  for (const [x, y] of CUT) g.lineTo(x, y);
  g.lineTo(bx + bw, by + bh);
  g.closePath();
  g.clip();
  g.drawImage(c, bx, by, bw, bh);
  g.restore();
  // The broken top: a charred band along the cut, splintered posts standing up out of it.
  const edge = CUT.filter(([x]) => x > K3.x0 - 2 && x < K3.x1 + 2);
  path(g, [...edge, ...edge.slice().reverse().map(([x, y]) => [x, y + 5])]);
  g.fillStyle = '#0c0a09';
  g.fill();
  g.strokeStyle = 'rgba(206,214,234,.25)';
  g.lineWidth = 0.8;
  g.beginPath();
  edge.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  for (const sx of [K3.x0 + 3, kx(470), kx(498), K3.x1 - 5]) {
    const near = CUT.reduce((m, p) => (Math.abs(p[0] - sx) < Math.abs(m[0] - sx) ? p : m), CUT[0]);
    const [px, py] = [sx, near[1] + 1];
    g.fillStyle = LACQ[2];
    g.beginPath();
    g.moveTo(px - 2, py + 4);
    g.lineTo(px - 0.5, py - 7 - hash(sx) * 6);
    g.lineTo(px + 2.2, py + 4);
    g.fill();
  }
  // The pieces falling: each under gravity from its own moment, tumbling about its own middle, into the mist below.
  const t = br / STEPS_PER_SEC;
  if (br > CRASH * 1.5) return;
  for (const p of PIECES) {
    const u = Math.max(0, t - p.lag / STEPS_PER_SEC);
    const dy = 0.5 * 900 * u * u;
    const dx = p.vx * 60 * u;
    if (by + dy > 700) continue;
    const cx = (p.x0 + p.x1) / 2;
    const cy = (by + CUT_Y) / 2;
    g.save();
    g.translate(cx + dx, cy + dy);
    g.rotate(p.spin * 60 * u * 2);
    g.translate(-cx, -cy);
    g.beginPath();
    g.moveTo(p.x0, by - 20);
    g.lineTo(p.x1, by - 20);
    for (const [x, y] of CUT.slice().reverse()) if (x <= p.x1 + 0.1 && x >= p.x0 - 0.1) g.lineTo(x, y);
    g.closePath();
    g.clip();
    g.drawImage(c, bx, by, bw, bh);
    g.restore();
  }
  void now;
}
// A bolt of lightning from (x, y0) down to (x, y1): a jagged white-gold core, branches, a soft halo. Seeded, so it holds its shape.
function bolt(g, seed, x, y0, y1, a, w = 1) {
  const r = seeded(9000 + seed * 7);
  const main = [[x + (r() - 0.5) * 60, y0]];
  const n = 12;
  for (let k = 1; k <= n; k++) {
    const u = k / n;
    main.push([mix(main[0][0], x, u) + (k < n ? (r() - 0.5) * 34 * (1 - u * 0.5) : 0), mix(y0, y1, u)]);
  }
  const line = (pts, lw, col) => {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.lineJoin = 'miter';
    g.beginPath();
    pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.stroke();
  };
  g.globalCompositeOperation = 'lighter';
  for (const [px, py] of main.filter((_, i) => i % 3 === 1)) glow(g, '200,210,240', px, py, 60 * w, 0.18 * a, 60 * w);
  line(main, 7 * w, `rgba(170,184,226,${(0.25 * a).toFixed(3)})`);
  for (let b = 0; b < 3; b++) {
    const k = 2 + Math.floor(r() * (n - 4));
    const [sx, sy] = main[k];
    const br = [[sx, sy]];
    const dir = r() < 0.5 ? -1 : 1;
    for (let j = 1; j < 5; j++) br.push([sx + dir * j * (8 + r() * 10), sy + j * (10 + r() * 10)]);
    line(br, 1.2 * w, `rgba(236,240,255,${(0.6 * a).toFixed(3)})`);
  }
  line(main, 2.6 * w, `rgba(255,246,214,${(0.95 * a).toFixed(3)})`);
  line(main, 1.1 * w, `rgba(255,255,255,${a.toFixed(3)})`);
  g.globalCompositeOperation = 'source-over';
}

// ---------- Over the fighters: the near rain, splashes, the eaves' drips, a strike ----------
export function drawKeepOver(g, view, now, ks, low = false) {
  rainOver(g, view, now, 'near', 1.05, 1.6, low ? 0.3 : 0.42);
  const br = ks?.br ?? -1;
  // Splashes on every floor's top: little crowns that come and go by the clock, each in its own place.
  const n = low ? 40 : 90;
  for (let i = 0; i < n; i++) {
    const pl = FLOORS[i % FLOORS.length];
    if (pl === CROWN && br >= 0) continue;
    const per = 420 + hash(i, 1) * 380;
    const t = ((now + hash(i, 2) * per) % per) / per;
    if (t > 0.35) continue;
    const k = Math.floor((now + hash(i, 2) * per) / per);
    const x = pl.x + 4 + hash(i, k) * (pl.w - 8);
    const z = (hash(i, k + 3) - 0.5) * DZ * 1.6;
    const [sx, sy] = P(x, pl.y, z);
    const u = t / 0.35;
    g.strokeStyle = `rgba(214,224,244,${((1 - u) * 0.6).toFixed(3)})`;
    g.lineWidth = 0.7;
    g.beginPath();
    g.ellipse(sx, sy, 1 + u * 3.5, 0.4 + u * 1, 0, 0, TAU);
    g.stroke();
    if (u < 0.5) {
      g.fillStyle = `rgba(214,224,244,${(0.6 - u).toFixed(3)})`;
      g.fillRect(sx - 1.5 - u * 3, sy - 2 - u * 5, 0.8, 0.8);
      g.fillRect(sx + 1 + u * 3, sy - 2 - u * 4, 0.8, 0.8);
    }
  }
  // Drips off the eaves: a bead falls from each roof's eave now and then.
  for (const pl of [KROOF, WROOF, EROOF, ...(br < 0 ? [CROWN] : []), GAL, WWALK, EWALK]) {
    for (let j = 0; j < 3; j++) {
      const per = 900 + hash(pl.x, j) * 700;
      const t = ((now + hash(pl.y, j) * per) % per) / per;
      const x = pl.x + hash(pl.x + j, Math.floor((now + hash(pl.y, j) * per) / per)) * pl.w;
      const y0 = pl.y + (pl === GAL || pl === WWALK || pl === EWALK ? 10 : SKIRT + 4);
      const [sx, sy] = P(x, y0 + t * t * 120, -DZ - 6);
      g.fillStyle = 'rgba(210,222,244,.55)';
      g.fillRect(sx - 0.5, sy, 1, 2.4);
    }
  }
  if (!ks) return;
  // The crackle on a mast before its bolt: gold arcs running over the spike and down to the roof, faster as it comes.
  if (ks.sp) {
    const [m, age] = ks.sp;
    const mast = KEEP_MASTS[m];
    const pl = FLOORS[mast.pl];
    const u = clamp01(age / SPARK);
    const [tx, ty] = P(mast.x, mast.top, 6);
    g.globalCompositeOperation = 'lighter';
    glow(g, '255,206,110', tx, ty, 18 + u * 26, 0.2 + u * 0.4, 18 + u * 26);
    // The roof it will throw you off glows gold along its ridge: get off.
    const [rx0, ry] = P(pl.x, pl.y, 0);
    const [rx1] = P(pl.x + pl.w, pl.y, 0);
    const beat = 0.7 + 0.3 * Math.sin(now * 0.05);
    glow(g, '255,200,100', (rx0 + rx1) / 2, ry, (rx1 - rx0) * 0.6, 0.16 + u * 0.3 * beat, 14);
    g.fillStyle = `rgba(255,214,120,${(0.3 + u * 0.6 * beat).toFixed(3)})`;
    g.fillRect(rx0, ry - 1, rx1 - rx0, 2);
    const arcs = 2 + Math.floor(u * 5);
    const fr = Math.floor(now / 50);
    for (let i = 0; i < arcs; i++) {
      const r = seeded(fr * 31 + i * 7 + m);
      let px = tx;
      let py = ty;
      g.strokeStyle = `rgba(255,222,140,${(0.5 + u * 0.5).toFixed(3)})`;
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(px, py);
      const len = 3 + Math.floor(r() * 4);
      const down = r() < 0.5;
      for (let k = 0; k < len; k++) {
        px += (r() - 0.5) * 14;
        py += down ? 5 + r() * 9 : (r() - 0.5) * 12;
        g.lineTo(px, py);
      }
      g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
  }
  // The bolt: from above the screen down to the mast's tip, its glare.
  if (ks.bo && ks.bo[1] < BOLT) {
    const [m, age] = ks.bo;
    const mast = KEEP_MASTS[m];
    const [tx, ty] = P(mast.x, mast.top, 6);
    const a = age < 2 ? 1 : 1 - (age - 2) / (BOLT - 2);
    bolt(g, m * 100 + Math.floor(now / 200000), tx, view.t - 40, ty, a, 1.6);
    g.globalCompositeOperation = 'lighter';
    glow(g, '255,236,190', tx, ty, 50, 0.6 * a, 50);
    g.globalCompositeOperation = 'source-over';
  }
}
