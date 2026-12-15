// The Rose Window's world, rebuilt (Dec 15, the user: the facade-and-shelves version "doesn't fit the game ... doesn't look natural";
// study Ken's Rise, Mossback's hall and Rods' Fishery). What those three share (docs/vesper.md, the arena notes): every floor its own
// object with air round it, each showing what holds it up, its own material with a bright top and a dark undercut, uneven organic
// edges, big framing masses at the screen's sides, a backdrop paler and softer than the floors, one key light with a direction and
// warm local lamps, props that tell the story. So the cathedral is a ruin under the moon, not a wall:
// - the eaves are the broken tops of the nave walls, old masonry with moss and grass on top, ivy down them, candles in their windows;
// - the gargoyle ledges are buttress piers standing on the eaves, each with its gargoyle and a pinnacle;
// - the sills are the masons' scaffold, plank decks on lashed and braced poles standing on the eaves (they were mending her window);
// - the hood is the keystone of the one crossing arch still standing, its legs on the eaves' inner ends, the drop under it where the
//   roof fell in;
// - far behind, hazed and pale: the west front with her rose window, glass gone in places so the sky shows through;
// - in the side gaps, behind play: a broken tower on the left, a spire on the right.
// The floors, their tops and every rule are unchanged (sim.js MAPS[ROSE_WINDOW], vesper.js). Shapes, colours and numbers mine.
import { canvas, seeded, glow, light, vgrad, hgrad, clamp01, mix, TAU } from './paint.js';
import { MAPS, ROSE_WINDOW } from './sim.js';
import { DZ, pr, sOf } from './depth.js';
import { ROSE, LANTERNS } from './vesper.js';

const VX = 480;
const VY = -300;
const P = (x, y, z) => pr(VX, x, y, z, VY);
const plats = () => MAPS[ROSE_WINDOW].platforms;

// Base colours, before the night's light map: warm sandstone, moss, weathered timber. The map turns them to moonlit night.
const STONE = ['#7c766b', '#857e71', '#8e8676'];
const STONE_TOP = '#9a927f';
const MOSS = '#5f7a3a';
const MOSS_D = '#3c5428';
const MOSS_L = '#88a24c';
const WOOD = '#86664a';
const WOOD_D = '#4e3a28';
const WOOD_L = '#a88460';
const ROPE = '#a89870';
const IRON = '#1a1c1e';
// The moon's light along the edges it catches (drawn after the map, so they read).
const RIM = 'rgba(214,224,246,';
const WARM = '255,196,130';
const LIGHT = '243,223,162';

// ---------- Small drawing helpers ----------
function path(g, pts) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
}
function shape(g, pts, fill) {
  path(g, pts);
  g.fillStyle = fill;
  g.fill();
}
function seg(g, col, w, pts) {
  g.strokeStyle = col;
  g.lineWidth = w;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
}
function ell(g, col, x, y, rx, ry, rot = 0) {
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU);
  g.fill();
}
function leaf(g, x, y, sz, col, tilt) {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(0, -sz);
  g.quadraticCurveTo(sz * 1.1, -sz * 0.1, 0, sz);
  g.quadraticCurveTo(-sz * 1.1, -sz * 0.1, 0, -sz);
  g.fill();
  g.restore();
}
const flipX = (pts) => pts.map(([x, y]) => [960 - x, y]).reverse();

// ---------- Blocks (Ken's Rise's way: an outline at z0 pushed back to z1; its front, and the sides the camera sees, farthest first) ----------
function prism(pts, z0, z1) {
  const sides = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (b[1] - a[1]) / len;
    const ny = (a[0] - b[0]) / len;
    const quad = [P(a[0], a[1], z1), P(b[0], b[1], z1), P(b[0], b[1], z0), P(a[0], a[1], z0)];
    const seen = (VX - a[0]) * nx + (VY - a[1]) * ny > 0;
    sides.push({ a, b, nx, ny, quad, seen, d: Math.hypot((a[0] + b[0]) / 2 - VX, (a[1] + b[1]) / 2 - VY) });
  }
  sides.sort((p, q) => q.d - p.d);
  return { sides, cap: pts.map(([x, y]) => P(x, y, z0)) };
}
// How much the moon (high on the right, a little in front) lights a face looking along (nx, ny).
const moonOn = (nx, ny) => clamp01(nx * 0.62 - ny * 0.62 + 0.05);

// Old dressed stone: courses of big blocks, each its own tone, soft joints, chipped arrises, rain streaks from the top, darker to
// the foot. Clipped to the face's outline (screen points).
function masonry(g, poly, tone, seed, o = {}) {
  const r = seeded(seed);
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  const x0 = Math.min(...xs) - 2;
  const x1 = Math.max(...xs) + 2;
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  const ch = o.h ?? 17;
  const cw = o.w ?? 38;
  const ja = o.ja ?? 1;
  const A = (a) => (a * ja).toFixed(3);
  g.save();
  path(g, poly);
  g.clip();
  g.fillStyle = tone;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  let y = y0 + (o.off ?? 2);
  while (y < y1) {
    const h = ch + (r() - 0.5) * 6;
    let x = x0 - r() * cw;
    while (x < x1) {
      const w = cw + (r() - 0.5) * cw * 0.6;
      const v = r();
      g.fillStyle = v < 0.5 ? `rgba(24,20,26,${A(0.04 + r() * 0.12)})` : `rgba(255,238,210,${A(0.03 + r() * 0.08)})`;
      g.fillRect(x + 1, y + 1, w - 2, h - 2);
      g.fillStyle = `rgba(255,240,214,${A(0.08)})`;
      g.fillRect(x + 1.5, y + 1, w - 3, 1.6);
      g.fillStyle = `rgba(12,10,16,${A(0.16)})`;
      g.fillRect(x + 1.5, y + h - 3, w - 3, 2);
      seg(g, `rgba(16,14,20,${A(0.36)})`, 1, [[x + w, y + 1], [x + w + (r() - 0.5) * 1.4, y + h]]);
      if (r() < 0.2) shape(g, [[x + w - 6, y], [x + w + 1, y], [x + w + 1, y + 6]], `rgba(16,14,20,${A(0.38)})`);
      if (r() < 0.12) shape(g, [[x + 1, y + h], [x + 7, y + h], [x + 1, y + h - 5]], `rgba(16,14,20,${A(0.32)})`);
      x += w;
    }
    const pts = [];
    for (let xx = x0; xx <= x1 + 14; xx += 14) pts.push([xx, y + h + (r() - 0.5) * 1.2]);
    seg(g, `rgba(16,14,20,${A(0.42)})`, 1.1, pts);
    y += h;
  }
  for (let k = 0; k < (x1 - x0) / 22; k++) {
    const sx = x0 + r() * (x1 - x0);
    const len = 24 + r() * 100;
    const sw = 3 + r() * 9;
    g.fillStyle = vgrad(g, y0, y0 + len, [[0, 'rgba(20,22,26,.26)'], [1, 'rgba(20,22,26,0)']]);
    g.fillRect(sx, y0, sw, len);
  }
  // Lichen: pale rosettes here and there.
  for (let k = 0; k < (x1 - x0) * (y1 - y0) / 2600; k++) ell(g, 'rgba(196,200,170,.16)', x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 2 + r() * 4, 1.5 + r() * 2.5);
  if (o.foot !== false) {
    g.fillStyle = vgrad(g, y0, y1, [[0, 'rgba(0,0,0,0)'], [0.45, 'rgba(8,8,14,.1)'], [1, 'rgba(8,8,14,.45)']]);
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  g.restore();
}
// A stone side going back from the front: lit or shaded by where it looks, its courses running back, its joints staggered, darker at
// the back.
function stoneSide(g, f, tone, z0, z1) {
  const lit = moonOn(f.nx, f.ny);
  g.save();
  path(g, f.quad);
  g.fillStyle = tone;
  g.fill();
  g.fillStyle = lit > 0.3 ? `rgba(214,224,250,${(0.05 + lit * 0.14).toFixed(3)})` : `rgba(8,10,22,${(0.42 - lit * 0.6).toFixed(3)})`;
  g.fill();
  g.clip();
  const [a, b] = [f.a, f.b];
  const ya = Math.min(a[1], b[1]);
  const yb = Math.max(a[1], b[1]);
  const xAt = (y) => mix(a[0], b[0], (y - a[1]) / (b[1] - a[1] || 1));
  let row = 0;
  for (let y = Math.floor(ya / 17) * 17; y < yb; y += 17, row++) {
    seg(g, 'rgba(12,10,18,.4)', 1, [P(xAt(y), y, z1), P(xAt(y), y, z0)]);
    const z = mix(z0, z1, row % 2 ? 0.34 : 0.68);
    seg(g, 'rgba(12,10,18,.3)', 0.9, [P(xAt(y), y, z), P(xAt(y + 17), y + 17, z)]);
  }
  const p0 = f.quad[0];
  const p3 = f.quad[3];
  if (Math.abs(p3[0] - p0[0]) > 1) {
    g.fillStyle = hgrad(g, p0[0], p3[0], [[0, 'rgba(6,6,16,.4)'], [1, 'rgba(6,6,16,0)']]);
    g.fillRect(Math.min(p0[0], p3[0]) - 30, ya - 60, Math.abs(p3[0] - p0[0]) + 60, yb - ya + 120);
  }
  g.restore();
}
// A stone top nobody stands on.
function stoneTop(g, f) {
  shape(g, f.quad, STONE_TOP);
  shape(g, f.quad, 'rgba(255,240,214,.1)');
}
// A floor's top, seen from above: moss over old flags, thin where feet wear it, tufts, a few pale flowers. (x0, x1, y) its line.
function mossTop(g, quad, x0, x1, y, seed) {
  const r = seeded(seed);
  shape(g, quad, MOSS);
  g.save();
  path(g, quad);
  g.clip();
  // The flags showing through, worn down the middle where they walk.
  for (let x = x0 + r() * 20; x < x1; x += 18 + r() * 26) {
    const w = 12 + r() * 22;
    const za = mix(-DZ, DZ, 0.15 + r() * 0.3);
    const zb = mix(-DZ, DZ, 0.55 + r() * 0.4);
    const q = [P(x, y, zb), P(x + w, y, zb), P(x + w, y, za), P(x, y, za)];
    shape(g, q, r() < 0.5 ? '#8e8775' : '#7d776a');
    seg(g, 'rgba(20,18,16,.35)', 0.6, [q[3], q[2]]);
  }
  for (let x = x0 - 4; x < x1 + 4; x += 3.2) {
    const z = mix(-DZ, DZ, r());
    const [sx, sy] = P(x + r() * 3, y, z);
    const u = r();
    ell(g, u < 0.4 ? 'rgba(30,46,18,.34)' : u < 0.78 ? 'rgba(150,180,92,.22)' : 'rgba(64,92,40,.5)', sx, sy, 3 + r() * 9, 1 + r() * 1.7);
    if (r() < 0.45) {
      const h = 2 + r() * 3.5;
      seg(g, r() < 0.5 ? '#46622c' : '#7c9844', 0.7, [[sx, sy], [sx + (r() - 0.5) * 2.4, sy - h]]);
    }
    if (r() < 0.018) ell(g, '#e6dcc2', sx, sy - 1.5, 1.2, 1);
  }
  g.restore();
  // The back edge's shade, and the front lip's bright line (the moon's own line goes on after the light).
  seg(g, 'rgba(10,16,8,.4)', 1, [quad[0], quad[1]]);
}
// The moss and grass hanging over a floor's front lip: a rounded band, a dark undercut, blades over the edge, strands and ivy down the
// face. `pts`: the lip as screen points, left to right.
function mossLip(g, x0, x1, y, z, seed, o = {}) {
  const r = seeded(seed);
  const top = [];
  const bot = [];
  for (let x = x0 - 2; x <= x1 + 2.01; x += 3) {
    const [sx, sy] = P(x, y, z);
    top.push([sx, sy - 0.6]);
    bot.push([sx, sy + 3.2 + 2.2 * Math.sin(x * 0.19 + seed) + 1.4 * Math.sin(x * 0.53 + seed * 2) + r() * 1.6]);
  }
  shape(g, [...top, ...bot.slice().reverse()], '#557133');
  shape(g, [...top, ...bot.map(([bx, by], i) => [bx, mix(top[i][1], by, 0.45)]).reverse()], 'rgba(180,204,110,.28)');
  seg(g, 'rgba(8,12,6,.6)', 1.2, bot);
  // Blades over the lip.
  g.lineWidth = 0.8;
  for (let i = 0; i < bot.length; i += 1) {
    if (r() < 0.35) continue;
    const [bx, by] = bot[i];
    g.strokeStyle = r() < 0.5 ? '#4a6a2c' : '#6c8a3c';
    g.beginPath();
    g.moveTo(bx, by - 2);
    g.quadraticCurveTo(bx + (r() - 0.5) * 3, by + 1, bx + (r() - 0.5) * 4, by + 2 + r() * 4);
    g.stroke();
  }
  // Strands of moss down the face, and ivy where it's given.
  for (let i = 2; i < bot.length - 2; i++) {
    if (r() < 0.12) {
      const [bx, by] = bot[i];
      const len = 4 + r() * 12;
      seg(g, 'rgba(58,82,34,.85)', 1.2, [[bx, by - 1], [bx + (r() - 0.5) * 2, by + len]]);
      ell(g, 'rgba(70,96,40,.9)', bx, by + len, 1.4, 1.8);
    }
  }
  for (const [ix, len] of o.ivy ?? []) {
    const [sx, sy] = P(ix, y, z);
    ivy(g, sx, sy + 2, len, seed + ix);
  }
}
// Ivy: a wandering stem and its leaves, dark and moonlit.
function ivy(g, x, y, len, seed) {
  const r = seeded(Math.round(seed));
  const strands = 1 + Math.floor(r() * 3);
  for (let s = 0; s < strands; s++) {
    let px = x + (r() - 0.5) * 10;
    let py = y;
    const pts = [[px, py]];
    const L = len * (0.5 + r() * 0.6);
    while (py < y + L) {
      px += (r() - 0.5) * 4;
      py += 5;
      pts.push([px, py]);
    }
    seg(g, '#26341a', 0.9, pts);
    for (const [lx, ly] of pts) {
      if (r() < 0.15) continue;
      const side = r() < 0.5 ? -1 : 1;
      leaf(g, lx + side * (1.5 + r() * 2.5), ly + r() * 3, 2 + r() * 1.8, r() < 0.55 ? '#344c22' : '#4c6a2e', side * (0.4 + r() * 0.8));
    }
  }
}

// ---------- The pieces ----------
const [EAVE_L, EAVE_R, GARG_L, GARG_R, SILL_L, SILL_R, HOOD] = [0, 1, 2, 3, 4, 5, 6];
const BOT = 640;
// The eaves: the broken tops of the nave walls. Their tops are the floors; the ends toward the middle broken where the crossing fell,
// the outer ends rough; both going down out of sight.
function eaveLeft(seed) {
  const r = seeded(seed);
  const [x0, x1, y] = [94, 410, 420];
  const pts = [[x0, y], [x1, y], [x1 + 2, y + 5]];
  for (let yy = y + 13; yy < BOT; yy += 14 + r() * 16) pts.push([x1 + r() * 7 - 2, yy]);
  pts.push([x1 + 1, BOT], [x0 - 2, BOT]);
  const outer = [];
  for (let yy = y + 16; yy < BOT; yy += 18 + r() * 20) outer.push([x0 - r() * 5, yy]);
  pts.push(...outer.reverse(), [x0 - 1.5, y + 5]);
  return pts;
}
const EAVES = [eaveLeft(611), flipX(eaveLeft(677))];
// The crossing arch: two halves meeting under the keystone, legs on the eaves' inner ends (their feet clear of the drop), its pointed
// opening over the drop.
const ARCH_E = [[378, 300], [381, 276], [388, 254], [398, 236], [410, 223], [421, 215], [430, 212]];
const ARCH_I = [[411, 300], [416, 286], [425, 272], [437, 259], [451, 248], [466, 240], [480, 236]];
const ARCH_L = [[378, 420], [377, 381], [379, 341], ...ARCH_E, [480, 212], ...ARCH_I.slice().reverse(), [410, 340], [411, 381], [410, 420]];
const ARCH_R = flipX(ARCH_L);
const ARCH_Z = [-6, 12];
// The keystone block whose top is the hood.
const KEY = [[430, 195], [530, 195], [534, 202], [531, 217], [429, 217], [426, 202]];
// The buttress piers under the gargoyle ledges, standing on the eaves.
const PIER_L = [[150, 345], [250, 345], [252, 352], [249, 372], [253, 397], [250, 420], [150, 420], [147, 399], [151, 374], [148, 353]];
const PIER_R = flipX(PIER_L.map(([x, y]) => [x + (y > 360 && y < 410 ? (x < 200 ? 1.5 : -1) : 0), y]));
const PIER_Z = [-DZ + 2, DZ];

// The crossing arch's face: voussoirs round its opening, courses down its legs, its intrados moulding, weathering.
function archFace(g, cap, left) {
  const tone = STONE[0];
  const pts = left ? ARCH_L : ARCH_R;
  const z = ARCH_Z[0];
  const E = left ? ARCH_E : flipX(ARCH_E).reverse();
  const I = left ? ARCH_I : flipX(ARCH_I).reverse();
  g.save();
  path(g, cap);
  g.clip();
  g.fillStyle = tone;
  g.fillRect(340, 180, 280, 260);
  const r = seeded(left ? 31 : 37);
  // Each voussoir its own tone.
  for (let k = 0; k < E.length - 1; k++) {
    const q = [P(...I[k], z), P(...E[k], z), P(...E[k + 1], z), P(...I[k + 1], z)];
    shape(g, q, r() < 0.5 ? `rgba(24,20,26,${(0.05 + r() * 0.1).toFixed(3)})` : `rgba(255,238,210,${(0.04 + r() * 0.08).toFixed(3)})`);
    seg(g, 'rgba(16,14,20,.45)', 1.1, [P(...I[k + 1], z), P(...E[k + 1], z)]);
  }
  // The legs' courses.
  const lx0 = left ? 376 : 548;
  const lx1 = left ? 412 : 584;
  for (let y = 304, row = 0; y < 424; y += 17, row++) {
    seg(g, 'rgba(16,14,20,.42)', 1.1, [P(lx0, y, z), P(lx1, y, z)]);
    const jx = mix(lx0, lx1, row % 2 ? 0.35 : 0.68);
    seg(g, 'rgba(16,14,20,.34)', 1, [P(jx, y, z), P(jx, y + 17, z)]);
    shape(g, [P(lx0 + 2, y + 2, z), P(lx1 - 2, y + 2, z), P(lx1 - 2, y + 15, z), P(lx0 + 2, y + 15, z)], r() < 0.5 ? 'rgba(24,20,26,.08)' : 'rgba(255,238,210,.06)');
  }
  // The moulding along the opening: a raised roll, lit on its upper side.
  const roll = I.map(([x, y]) => P(x + (left ? -4 : 4), y - 3, z));
  seg(g, 'rgba(255,240,214,.16)', 2.4, roll);
  seg(g, 'rgba(16,14,20,.35)', 1, I.map(([x, y]) => P(x + (left ? -6.5 : 6.5), y - 5, z)));
  weather(g, cap, left ? 41 : 43);
  g.restore();
}
// Rain streaks from the top, lichen, darker to the foot: over a face already clipped.
function weather(g, poly, seed, foot = true) {
  const r = seeded(seed);
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  for (let k = 0; k < (x1 - x0) / 20; k++) {
    const sx = x0 + r() * (x1 - x0);
    const len = 20 + r() * 80;
    g.fillStyle = vgrad(g, y0, y0 + len, [[0, 'rgba(20,22,26,.24)'], [1, 'rgba(20,22,26,0)']]);
    g.fillRect(sx, y0, 3 + r() * 8, len);
  }
  for (let k = 0; k < ((x1 - x0) * (y1 - y0)) / 2600; k++) ell(g, 'rgba(196,200,170,.16)', x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 2 + r() * 4, 1.5 + r() * 2.5);
  if (foot) {
    g.fillStyle = vgrad(g, y0, y1, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(8,8,14,.1)'], [1, 'rgba(8,8,14,.4)']]);
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
}
// A block of stone: its sides (moss on a floor's top), its front, the moss lip over a floor's front.
function stoneBlock(g, pts, z0, z1, tone, seed, o = {}) {
  const { sides, cap } = prism(pts, z0, z1);
  const fl = o.floor;
  for (const f of sides) {
    if (!f.seen) continue;
    if (f.ny < -0.6) {
      if (fl && Math.abs(f.a[1] - fl.y) < 0.5 && Math.abs(f.b[1] - fl.y) < 0.5) mossTop(g, f.quad, f.a[0], f.b[0], fl.y, seed + 3);
      else stoneTop(g, f);
    } else stoneSide(g, f, tone, z0, z1);
  }
  if (o.face) o.face(g, cap);
  else masonry(g, cap, tone, seed, o.mas);
  if (fl) mossLip(g, fl.x, fl.x + fl.w, fl.y, z0, seed + 5, { ivy: o.ivy });
  return cap;
}
// A clerestory window in an eave's face, candlelit inside: its dark deep reveal here, the warm glass after the light (`windowGlow`).
const WINDOWS = [[196, 466], [330, 470], [630, 470], [764, 466]];
function lancet(g, x, y, w, h) {
  g.beginPath();
  g.moveTo(x - w / 2, y + h);
  g.lineTo(x - w / 2, y + w * 0.4);
  g.quadraticCurveTo(x - w / 2, y - w * 0.2, x, y - w * 0.55);
  g.quadraticCurveTo(x + w / 2, y - w * 0.2, x + w / 2, y + w * 0.4);
  g.lineTo(x + w / 2, y + h);
  g.closePath();
}
function windowReveal(g, x, y) {
  const [sx, sy] = P(x, y, -DZ);
  g.fillStyle = '#4c4840';
  lancet(g, sx, sy - 3, 30, 120);
  g.fill();
  g.fillStyle = '#17161a';
  lancet(g, sx, sy, 22, 120);
  g.fill();
}
function windowGlow(g, x, y) {
  const [sx, sy] = P(x, y, -DZ);
  g.save();
  lancet(g, sx, sy + 2, 16, 120);
  g.clip();
  g.fillStyle = vgrad(g, sy - 8, sy + 70, [[0, 'rgba(120,84,52,.5)'], [0.5, 'rgba(214,156,96,.62)'], [1, 'rgba(240,186,120,.75)']]);
  g.fillRect(sx - 10, sy - 12, 20, 140);
  // Its mullion and a crossbar, black against the candlelight.
  g.fillStyle = 'rgba(16,14,12,.85)';
  g.fillRect(sx - 0.9, sy - 10, 1.8, 130);
  g.fillRect(sx - 9, sy + 26, 18, 1.6);
  g.restore();
  light(g, WARM, sx, sy + 50, 34, 0.16, 60);
}

// A buttress pier's pinnacle at the back of its top: a square shaft, a crocketed spirelet, a finial.
function pinnacle(g, x, foot, z) {
  const s = sOf(z);
  const [bx, by] = P(x, foot, z);
  const w = 15 * s;
  const sh = 34 * s;
  g.fillStyle = STONE[1];
  g.fillRect(bx - w / 2, by - sh, w, sh);
  g.fillStyle = 'rgba(8,10,22,.3)';
  g.fillRect(bx - w / 2, by - sh, w * 0.4, sh);
  // Its gablets and the spire.
  shape(g, [[bx - w / 2 - 1.5, by - sh], [bx, by - sh - 9 * s], [bx + w / 2 + 1.5, by - sh]], STONE_TOP);
  shape(g, [[bx - w * 0.38, by - sh - 2], [bx, by - sh - 40 * s], [bx + w * 0.38, by - sh - 2]], STONE[2]);
  shape(g, [[bx - w * 0.38, by - sh - 2], [bx, by - sh - 40 * s], [bx, by - sh - 2]], 'rgba(8,10,22,.3)');
  for (let k = 1; k < 4; k++) {
    const yy = by - sh - 2 - k * 9 * s;
    const hw = w * 0.38 * (1 - k / 4.4);
    ell(g, STONE_TOP, bx - hw - 1.5, yy, 2, 1.3);
    ell(g, STONE_TOP, bx + hw + 1.5, yy, 2, 1.3);
  }
  ell(g, STONE_TOP, bx, by - sh - 42 * s, 2.4, 2.4);
  RIMS.push(['v', [bx + w / 2, by - sh], [bx + w / 2, by], 0.35], ['v', [bx + 0.5, by - sh - 40 * s], [bx + w * 0.38, by - sh - 2], 0.3]);
}
// A gargoyle spouting from a pier's outer corner, head out toward the arena's side, its mouth at the given point.
function gargoyle(g, mx, my, dir) {
  g.save();
  g.translate(mx, my);
  g.scale(-dir, 1);
  // Its crouched body as a corbel on the face, wings folded back along it.
  g.fillStyle = '#70695e';
  g.beginPath();
  g.moveTo(2, -10);
  g.quadraticCurveTo(14, -16, 30, -12);
  g.lineTo(34, -4);
  g.quadraticCurveTo(30, 10, 18, 14);
  g.lineTo(6, 12);
  g.closePath();
  g.fill();
  g.fillStyle = '#5c564d';
  g.beginPath();
  g.moveTo(16, -12);
  g.quadraticCurveTo(30, -22, 38, -8);
  g.quadraticCurveTo(30, -10, 22, -4);
  g.closePath();
  g.fill();
  // Neck and head out past the corner: brow, horns, the open jaw.
  g.fillStyle = '#7c7468';
  g.beginPath();
  g.moveTo(10, -9);
  g.quadraticCurveTo(2, -10, -4, -7);
  g.quadraticCurveTo(-10, -6, -10, -1);
  g.lineTo(-2, 0);
  g.lineTo(-9, 2);
  g.quadraticCurveTo(-8, 6, -2, 6);
  g.quadraticCurveTo(6, 8, 12, 6);
  g.closePath();
  g.fill();
  g.fillStyle = '#121014';
  g.beginPath();
  g.moveTo(-10, -1);
  g.lineTo(-1, 0.5);
  g.lineTo(-9, 2.2);
  g.closePath();
  g.fill();
  g.fillStyle = '#5c564d';
  g.beginPath();
  g.moveTo(-1, -8);
  g.lineTo(2, -15);
  g.lineTo(4, -8);
  g.fill();
  g.beginPath();
  g.moveTo(3, -8);
  g.lineTo(8, -14);
  g.lineTo(8, -7);
  g.fill();
  ell(g, '#121014', -4, -4.5, 1.6, 1.1);
  // Claws gripping the stone.
  for (const cx of [10, 15, 20]) ell(g, '#5c564d', cx, 14, 1.6, 2.2);
  g.restore();
  RIMS.push(['h', [mx + dir * 10, my - 7], [mx - dir * 8, my - 10], 0.4], ['h', [mx - dir * 4, my - 13], [mx - dir * 30, my - 12], 0.25]);
}

// ---------- Timber: the masons' scaffold ----------
const ZB = DZ - 3;
const ZF = 5;
function pole(g, x, y0, y1, z, w) {
  const s = sOf(z);
  const [sx, sy] = P(x, y0, z);
  const ey = P(x, y1, z)[1];
  const hw = (w * s) / 2;
  g.fillStyle = hgrad(g, sx - hw, sx + hw, [[0, WOOD_D], [0.4, WOOD], [0.78, WOOD_L], [1, WOOD_D]]);
  g.beginPath();
  g.moveTo(sx - hw * 0.85, sy);
  g.lineTo(sx + hw * 0.85, sy);
  g.lineTo(sx + hw, ey);
  g.lineTo(sx - hw, ey);
  g.closePath();
  g.fill();
  const r = seeded(Math.round(x * 3 + z * 7));
  for (let yy = sy + 6; yy < ey - 4; yy += 8 + r() * 14) seg(g, 'rgba(34,22,12,.5)', 0.7, [[sx - hw * 0.7, yy], [sx - hw * 0.05, yy + 1.4]]);
  ell(g, 'rgba(8,8,10,.5)', sx + 1, ey, hw + 4, 1.6);
}
function beam(g, a, b, w, col = WOOD) {
  g.lineCap = 'butt';
  seg(g, WOOD_D, w + 1.2, [a, b]);
  seg(g, col, w, [a, b]);
  seg(g, 'rgba(255,230,190,.2)', w * 0.3, [[a[0], a[1] - w * 0.28], [b[0], b[1] - w * 0.28]]);
}
function lash(g, x, y) {
  ell(g, ROPE, x, y, 3.4, 2.2);
  seg(g, 'rgba(40,30,16,.6)', 0.6, [[x - 3, y - 1], [x + 3, y + 1]]);
  seg(g, 'rgba(40,30,16,.6)', 0.6, [[x - 3, y + 0.6], [x + 3, y + 2.2]]);
}
const postsOf = (pl) => (pl.x < VX ? [pl.x + 10, pl.x + pl.w - 22] : [pl.x + 22, pl.x + pl.w - 10]);
// The scaffold's back: poles, the X bracing, a ledger; the tie across at the side facing the middle.
function scaffoldBack(g, pl) {
  const [pa, pb] = postsOf(pl);
  const foot = 420;
  const top = pl.y + 6;
  const mid = (top + foot) / 2 + 4;
  for (const [y0, y1] of [[top + 8, mid], [mid, foot - 6]]) {
    beam(g, P(pa, y0, ZB), P(pb, y1, ZB), 3.6, WOOD_D);
    beam(g, P(pb, y0, ZB), P(pa, y1, ZB), 3.6, WOOD_D);
  }
  for (const px of [pa, pb]) pole(g, px, top - 2, foot, ZB, 6);
  beam(g, P(pa - 6, mid, ZB), P(pb + 6, mid, ZB), 4, WOOD);
  const sx = pl.x < VX ? pb : pa;
  beam(g, P(sx, foot - 6, ZB), P(sx, top + 12, ZF), 3.4, WOOD_D);
  beam(g, P(sx, mid, ZB), P(sx, mid, ZF), 3.6, WOOD);
}
// Its front: poles, braces, ledgers and lashings, then the deck (planks seen from above, the fascia, the end), then a rope rail at the
// back.
function scaffoldFront(g, pl, seed) {
  const r = seeded(seed);
  const [pa, pb] = postsOf(pl);
  const { x, y, w } = pl;
  const foot = 420;
  const top = y + 8;
  const mid = (top + foot) / 2 + 4;
  for (const px of [pa, pb]) pole(g, px, top, foot, ZF, 7);
  beam(g, P(pa, top + 10, ZF), P(pb, mid - 4, ZF), 3.8);
  beam(g, P(pb, mid + 4, ZF), P(pa, foot - 8, ZF), 3.8);
  beam(g, P(pa - 7, mid, ZF), P(pb + 7, mid, ZF), 4.2);
  for (const px of [pa, pb]) {
    lash(g, ...P(px, mid, ZF));
    lash(g, ...P(px, top + 4, ZF));
  }
  // The deck.
  const pts = [[x - 3, y], [x + w + 3, y], [x + w + 3, y + 8], [x - 3, y + 8]];
  const { sides, cap } = prism(pts, -DZ, DZ);
  for (const f of sides) {
    if (!f.seen || f.ny < -0.6) continue;
    shape(g, f.quad, '#4a3626');
    for (let k = 1; k < 6; k++) seg(g, 'rgba(18,10,4,.7)', 0.6, [P(f.a[0], y, mix(-DZ, DZ, k / 6)), P(f.a[0], y + 8, mix(-DZ, DZ, k / 6))]);
  }
  planks(g, x - 3, x + w + 3, y, seed);
  const [cx0, cy0] = cap[0];
  const [cx1, cy1] = cap[2];
  g.fillStyle = vgrad(g, cy0, cy1, [[0, WOOD_L], [0.3, WOOD], [1, WOOD_D]]);
  g.fillRect(cx0, cy0, cx1 - cx0, cy1 - cy0);
  for (let bx = cx0 + 12 + r() * 10; bx < cx1 - 6; bx += 20 + r() * 16) seg(g, 'rgba(20,12,6,.55)', 0.7, [[bx, cy0 + 1], [bx, cy1 - 1]]);
  for (let bx = cx0 + 6; bx < cx1 - 3; bx += 17) ell(g, '#2a2420', bx, cy0 + 4, 0.8, 0.8);
  RIMS.push(['top', [cx0, cy0 + 0.4], [cx1, cy0 + 0.4], 0.7]);
  // The rope rail along the back, on two short stakes.
  const ra = P(x + 2, y - 26, DZ - 1);
  const rb = P(x + w - 2, y - 26, DZ - 1);
  for (const sx of [x + 2, x + w - 2]) pole(g, sx, y - 28, y, DZ - 1, 3.6);
  g.strokeStyle = ROPE;
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(...ra);
  g.quadraticCurveTo((ra[0] + rb[0]) / 2, ra[1] + 9, ...rb);
  g.stroke();
}
// The plank top seen from above: boards in courses from back to front, joints staggered, each its own tone with grain, a gap between.
function planks(g, x0, x1, y, seed) {
  const r = seeded(seed + 7);
  const n = 6;
  const bw = (2 * DZ) / n;
  shape(g, [P(x0, y, DZ), P(x1, y, DZ), P(x1, y, -DZ), P(x0, y, -DZ)], '#24180f');
  for (let i = 0; i < n; i++) {
    const za = DZ - i * bw - 0.4;
    const zb = za - bw + 1.1;
    let xa = x0 - (i % 2 ? 0 : r() * 40);
    while (xa < x1) {
      const xb = Math.min(x1, xa + 40 + r() * 60);
      const a = Math.max(x0, xa);
      const c = 118 + r() * 26;
      const q = [P(a, y, za), P(xb, y, za), P(xb, y, zb), P(a, y, zb)];
      shape(g, q, `rgb(${Math.round(c + 6)},${Math.round(c - 14)},${Math.round(c - 40)})`);
      const zg = mix(zb, za, 0.3 + r() * 0.4);
      seg(g, 'rgba(50,30,14,.3)', 0.5, [P(a + 3, y, zg), P(xb - 4, y, zg + (r() - 0.5))]);
      seg(g, 'rgba(255,232,190,.25)', 0.6, [P(a, y, za - 0.3), P(xb, y, za - 0.3)]);
      xa = xb + 0.8;
    }
  }
}
// A ladder leaning on the left scaffold; the hoist on the right one (a gin pole at its back, a pulley, the rope down to a basket of cut
// stone for her window's repair, hung beside the pier).
function ladder(g, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const nx = (-dy / len) * 5;
  const ny = (dx / len) * 5;
  for (let k = 1; k < len / 11; k++) {
    const u = (k * 11) / len;
    seg(g, WOOD_D, 1.8, [[a[0] + dx * u - nx, a[1] + dy * u - ny], [a[0] + dx * u + nx, a[1] + dy * u + ny]]);
  }
  for (const sg of [-1, 1]) beam(g, [a[0] + nx * sg, a[1] + ny * sg], [b[0] + nx * sg, b[1] + ny * sg], 2.4);
}
function hoist(g, pl) {
  const px = pl.x + pl.w - 4;
  pole(g, px, 214, pl.y, DZ - 1, 5);
  const [tx, ty] = P(px, 216, DZ - 1);
  beam(g, [tx - 2, ty + 10], [tx + 26, ty + 1], 3.4);
  beam(g, [tx, ty + 24], [tx + 20, ty + 3], 2.4, WOOD_D);
  ell(g, IRON, tx + 23, ty + 4, 3.6, 3.6);
  ell(g, '#3a3a3c', tx + 23, ty + 4, 1.4, 1.4);
  // The rope down to the basket, and its tail to a cleat on the pole.
  seg(g, ROPE, 1, [[tx + 26.5, ty + 4], [tx + 26.5, ty + 104]]);
  seg(g, ROPE, 0.9, [[tx + 20, ty + 5], [tx + 2, ty + 46]]);
  const [bx, by] = [tx + 26.5, ty + 104];
  seg(g, ROPE, 0.8, [[bx, by], [bx - 7, by + 6]]);
  seg(g, ROPE, 0.8, [[bx, by], [bx + 7, by + 6]]);
  shape(g, [[bx - 9, by + 6], [bx + 9, by + 6], [bx + 7, by + 18], [bx - 7, by + 18]], '#6a5236');
  for (let k = 0; k < 4; k++) seg(g, 'rgba(30,20,10,.6)', 0.6, [[bx - 8 + k * 0.5, by + 9 + k * 2.6], [bx + 8 - k * 0.5, by + 9 + k * 2.6]]);
  shape(g, [[bx - 7, by + 6], [bx - 1, by + 1], [bx + 6, by + 3], [bx + 8, by + 6]], '#8a8274');
  RIMS.push(['v', [tx + 2.5, ty], [tx + 2.5, P(px, pl.y, DZ - 1)[1]], 0.3]);
}

// ---------- The frame: a broken tower on the left, a spire on the right, in the side gaps behind play ----------
const TOWER_L = [[-96, BOT], [-96, 40], [-84, 40], [-84, -6], [-76, -18], [-70, -10], [-62, -34], [-50, -28], [-44, -48], [-30, -40], [-22, -58], [-10, -46], [0, -52], [10, -30], [20, -36], [28, -12], [34, -16], [36, 40], [40, 40], [40, 168], [50, 180], [50, 288], [58, 300], [58, BOT]];
const TOWER_R = [[920, BOT], [904, BOT], [904, 282], [912, 270], [912, 170], [920, 158], [920, 150], [926, 150], [926, 50], [980, -190], [1044, 50], [1044, BOT]];
function frameTowers(g) {
  const r = seeded(5101);
  shape(g, TOWER_L, '#77716a');
  masonry(g, TOWER_L, '#77716a', 5103, { h: 19, w: 44, foot: false });
  shape(g, TOWER_R, '#7a746c');
  masonry(g, TOWER_R, '#7a746c', 5107, { h: 19, w: 44, foot: false });
  // The right tower's spire: its facets, crockets up its edges, a shadowed left face.
  shape(g, [[926, 50], [980, -190], [952, 50]], 'rgba(8,10,22,.32)');
  seg(g, 'rgba(16,14,20,.35)', 1, [[1008, 50], [980, -190]]);
  for (let y = 40; y > -80; y -= 15) {
    const u = (50 - y) / 240;
    ell(g, '#8a8378', mix(926, 980, u) - 2.5, y, 3, 2);
    ell(g, '#8a8378', mix(1044, 980, u) + 2.5, y, 3, 2);
  }
  // String courses and the belfry's gablets.
  for (const [x0, x1, y] of [[-96, 40, 40], [-96, 40, 172], [920, 1044, 150], [926, 1044, 50]]) {
    g.fillStyle = '#8e877b';
    g.fillRect(x0, y - 3, x1 - x0, 5);
    g.fillStyle = 'rgba(8,8,14,.35)';
    g.fillRect(x0, y + 2, x1 - x0, 3);
  }
  shape(g, [[932, 52], [950, 20], [968, 52]], '#7a746c');
  shape(g, [[996, 52], [1014, 20], [1032, 52]], '#7a746c');
  // The buttresses' set-offs, lit on top.
  for (const [x0, x1, y] of [[40, 50, 168], [50, 58, 288], [904, 912, 270], [912, 920, 158]]) seg(g, 'rgba(255,238,210,.3)', 1.6, [[x0, y + 1], [x1, y + 12]]);
  // The belfries' openings, the sky through them.
  g.globalCompositeOperation = 'destination-out';
  lancet(g, -26, -6, 34, 44);
  g.fill();
  for (const x of [956, 994]) {
    lancet(g, x, 70, 20, 66);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = '#4c4840';
  g.lineWidth = 3;
  lancet(g, -26, -6, 34, 44);
  g.stroke();
  for (const x of [956, 994]) {
    lancet(g, x, 70, 20, 66);
    g.stroke();
  }
  // A rowan grown out of the left tower's broken top, leaning out.
  seg(g, '#3a2c20', 2.4, [[-34, -42], [-40, -60], [-38, -76]]);
  seg(g, '#3a2c20', 1.4, [[-40, -60], [-52, -70]]);
  for (let k = 0; k < 26; k++) leaf(g, -44 + (r() - 0.5) * 34, -74 + (r() - 0.5) * 24, 3 + r() * 2, r() < 0.5 ? '#3d5626' : '#557236', r() * 3);
  // Ivy up the left tower's buttress, and the right tower's foot.
  for (const [x, y, len] of [[46, 176, 150], [54, 290, 120], [30, 44, 110], [-60, 44, 80], [910, 278, 140], [930, 156, 90]]) ivy(g, x, y, len, x * 7 + y);
  // A window low in each tower, candlelit inside (glass after the light).
  for (const [x, y] of TOWER_WINDOWS) {
    g.fillStyle = '#4c4840';
    lancet(g, x, y - 3, 26, 70);
    g.fill();
    g.fillStyle = '#17161a';
    lancet(g, x, y, 18, 64);
    g.fill();
  }
}
const TOWER_WINDOWS = [[-20, 222], [982, 232]];
function towerWindowGlow(g, x, y) {
  g.save();
  lancet(g, x, y + 2, 13, 60);
  g.clip();
  g.fillStyle = vgrad(g, y - 6, y + 62, [[0, 'rgba(140,96,58,.5)'], [1, 'rgba(236,180,116,.7)']]);
  g.fillRect(x - 8, y - 8, 16, 72);
  g.fillStyle = 'rgba(16,14,12,.85)';
  g.fillRect(x - 0.8, y - 6, 1.6, 70);
  g.restore();
  light(g, WARM, x, y + 30, 26, 0.12, 40);
}

// ---------- Far behind: the west front with her rose window ----------
const WF_TONE = '#8c8b8c';
const GABLE = [[300, 480], [300, 70], [480, -56], [492, -44], [500, -26], [512, -32], [522, -8], [536, -12], [548, 12], [562, 8], [574, 30], [590, 26], [600, 46], [612, 40], [660, 72], [660, 480]];
const WF_TOWER_L = [[230, 480], [230, 96], [224, 88], [224, -6], [234, -18], [242, -10], [252, -32], [262, -24], [270, -46], [282, -38], [292, -52], [302, -32], [306, -12], [306, 480]];
const WF_TOWER_R = [[654, 480], [654, -22], [660, -36], [668, -30], [676, -64], [684, -58], [690, -86], [700, -72], [712, -80], [722, -50], [734, -42], [736, 96], [730, 104], [730, 480]];
const WHEEL = { x: ROSE.x, y: ROSE.y, r: 122 };
// Painted in world units; the bake lays it back at half resolution with the night's haze over it (`haze`), the event card under its own.
export function drawWestFront(g, haze = true) {
  for (const [pts, seed] of [[WF_TOWER_L, 901], [WF_TOWER_R, 907], [GABLE, 911]]) {
    shape(g, pts, WF_TONE);
    masonry(g, pts, WF_TONE, seed, { h: 22, w: 54, foot: false, ja: 0.35 });
  }
  // The towers' edges and set-offs; the gable's coping and its crockets up the slope that's left.
  shape(g, [[300, 70], [480, -56], [480, -46], [300, 80]], '#9a978f');
  for (let k = 1; k < 9; k++) ell(g, '#9a978f', mix(300, 480, k / 9), mix(70, -56, k / 9) - 3, 3.2, 2.4);
  shape(g, [[475, -56], [480, -74], [485, -56]], '#9a978f');
  ell(g, '#9a978f', 480, -78, 3.4, 3.4);
  for (const x of [230, 654]) {
    g.fillStyle = 'rgba(10,10,18,.28)';
    g.fillRect(x, -40, 12, 520);
  }
  // The gallery of kings over the wheel: a row of niches with their worn statues.
  for (let x = 322; x < 640; x += 32) {
    g.fillStyle = '#4e4d52';
    lancet(g, x + 14, 118, 22, 46);
    g.fill();
    g.fillStyle = '#7d7b78';
    ell(g, '#7d7b78', x + 14, 124, 3.4, 4);
    shape(g, [[x + 9, 160], [x + 10, 132], [x + 14, 128], [x + 18, 132], [x + 19, 160]], '#7d7b78');
  }
  g.fillStyle = '#9a978f';
  g.fillRect(304, 164, 352, 5);
  g.fillRect(304, 106, 352, 4);
  // The oculus high in the gable, empty.
  ell(g, '#5c5b60', 480, 34, 20, 20);
  // The wheel: its deep mouldings, then the glass and the tracery.
  const { x, y, r: R } = WHEEL;
  ell(g, '#6e6d72', x, y, R + 18, R + 18);
  ell(g, '#a29f96', x, y, R + 12, R + 12);
  ell(g, '#5a5960', x, y, R + 6, R + 6);
  ell(g, '#26272e', x, y, R, R);
  const rr = seeded(919);
  for (let ring = 0; ring < 3; ring++) {
    const r0 = (R * ring) / 3;
    const r1 = (R * (ring + 1)) / 3;
    const n = 12 * (ring + 1);
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * TAU;
      const a1 = ((k + 1) / n) * TAU;
      const warm = 0.62 - ring * 0.14 + rr() * 0.12;
      g.fillStyle = `rgba(${k % 3 ? '226,196,140' : '196,168,118'},${warm.toFixed(3)})`;
      g.beginPath();
      g.arc(x, y, r1 - 1.2, a0 + 0.02, a1 - 0.02);
      g.arc(x, y, r0 + 1.2, a1 - 0.02, a0 + 0.02, true);
      g.closePath();
      g.fill();
    }
  }
  // Panes gone: the sky shows through (mostly in the upper right, where the moon's side took the storms).
  g.globalCompositeOperation = 'destination-out';
  for (const [ring, k, n] of [[2, 4, 36], [2, 5, 36], [2, 6, 36], [1, 3, 24], [2, 9, 36], [2, 10, 36], [1, 7, 24], [2, 27, 36], [0, 2, 12]]) {
    const r0 = (R * ring) / 3;
    const r1 = (R * (ring + 1)) / 3;
    const a0 = (k / n) * TAU;
    const a1 = ((k + 1) / n) * TAU;
    g.beginPath();
    g.arc(x, y, r1 - 1.2, a0, a1);
    g.arc(x, y, r0 + 1.2, a1, a0, true);
    g.closePath();
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = '#a5a198';
  g.lineCap = 'round';
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU - Math.PI / 2;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(x + Math.cos(a) * R * 0.18, y + Math.sin(a) * R * 0.18);
    g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R);
    g.stroke();
    const b = a + TAU / 24;
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(x + Math.cos(b) * R * 0.66, y + Math.sin(b) * R * 0.66, R * 0.2, 0, TAU);
    g.stroke();
  }
  g.lineWidth = 3;
  for (const k of [0.34, 1]) {
    g.beginPath();
    g.arc(x, y, R * k, 0, TAU);
    g.stroke();
  }
  ell(g, '#a5a198', x, y, R * 0.12, R * 0.12);
  g.lineCap = 'butt';
  // The towers' belfries, open to the sky.
  g.globalCompositeOperation = 'destination-out';
  lancet(g, 268, 4, 26, 64);
  g.fill();
  for (const bx of [678, 708]) {
    lancet(g, bx, -2, 18, 74);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  if (!haze) return;
  // The night's haze over all of it: paler and bluer than the stone in front, mist thickening toward its foot.
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = vgrad(g, -90, 480, [[0, 'rgba(52,64,98,.62)'], [0.6, 'rgba(60,72,106,.62)'], [1, 'rgba(84,96,126,.7)']]);
  g.fillRect(150, -200, 660, 700);
  g.globalCompositeOperation = 'lighter';
  // Her light behind the glass.
  glow(g, '255,206,150', x, y, R * 1.1, 0.16);
  glow(g, '255,226,186', x, y, R * 0.5, 0.08);
  g.globalCompositeOperation = 'source-over';
}

// ---------- Props (Dec 15, the fight-level props, kept and re-hung on the new pieces) ----------
const PROP_Z = DZ - 3;
// Candles on an iron stand: where each flame is, for the bake's light after the stone light.
function standCandles(x) {
  const r = seeded(Math.round(x) * 7 + 11);
  return [-11, -5.5, 0, 5.5, 11].map((dx) => ({ dx, h: 6 + r() * 9 }));
}
function candleStand(g, x, y) {
  const [bx, by] = P(x, y, PROP_Z);
  const top = by - 30;
  g.fillStyle = '#16181a';
  // Three splayed feet, the stem, a collar, the tray.
  for (const dx of [-9, 0, 9]) {
    g.beginPath();
    g.moveTo(bx + dx * 0.2, by - 8);
    g.lineTo(bx + dx, by);
    g.lineTo(bx + dx + (dx < 0 ? 2 : dx > 0 ? -2 : 1.5), by);
    g.lineTo(bx + dx * 0.2 + 1.5, by - 8);
    g.fill();
  }
  g.fillRect(bx - 1.2, top, 2.4, by - top - 4);
  g.fillRect(bx - 3, by - 10, 6, 3);
  g.fillRect(bx - 15, top - 1, 30, 2.5);
  g.fillStyle = '#2a2c2e';
  g.fillRect(bx - 15, top - 1, 30, 0.8);
  // The candles, wax run down over the tray's edge.
  for (const c of standCandles(x)) {
    g.fillStyle = '#d9ccad';
    g.fillRect(bx + c.dx - 1.8, top - 1 - c.h, 3.6, c.h);
    g.fillStyle = 'rgba(255,248,226,.5)';
    g.fillRect(bx + c.dx - 1.8, top - 1 - c.h, 1.1, c.h);
    g.fillStyle = '#cfc2a2';
    g.fillRect(bx + c.dx - 0.6, top + 1.5, 1.4, 2 + (c.h % 3));
    g.fillStyle = '#1a1612';
    g.fillRect(bx + c.dx - 0.3, top - 3 - c.h, 0.8, 2);
  }
}
function candleFlames(g, x, y, now = 0) {
  const [bx, by] = P(x, y, PROP_Z);
  const top = by - 30;
  for (const c of standCandles(x)) {
    const fx = bx + c.dx;
    const fy = top - 3 - c.h;
    g.fillStyle = 'rgba(255,214,150,.9)';
    g.beginPath();
    g.ellipse(fx, fy - 2, 1.4, 3, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,248,226,.95)';
    g.beginPath();
    g.ellipse(fx, fy - 1.4, 0.7, 1.5, 0, 0, TAU);
    g.fill();
  }
  light(g, '255,196,128', bx, top - 12, 46, 0.2, 60);
  glow(g, '255,206,150', bx, top - 10, 18, 0.25);
}
// Broken glass from her window, lying at the back of an eave: cream, amber and smoke panes, a bent length of lead came.
function shardPile(x) {
  const r = seeded(Math.round(x) * 13 + 5);
  return Array.from({ length: 9 }, () => ({
    dx: (r() - 0.5) * 40,
    z: PROP_Z - r() * 12,
    w: 4 + r() * 8,
    h: 3 + r() * 6,
    a: r() * TAU,
    c: ['#cdbf98', '#b98d4c', '#6d6a62', '#e2d6b6', '#8f6a3a'][Math.floor(r() * 5)],
  }));
}
function shards(g, x, y) {
  const [cx, cy] = P(x - 12, y, PROP_Z - 4);
  g.strokeStyle = '#17191b';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(cx - 10, cy);
  g.quadraticCurveTo(cx, cy - 7, cx + 12, cy - 2);
  g.stroke();
  for (const s of shardPile(x)) {
    const [px, py] = P(x + s.dx, y, s.z);
    g.fillStyle = s.c;
    g.beginPath();
    g.moveTo(px + Math.cos(s.a) * s.w, py - 0.5 + Math.sin(s.a) * s.h * 0.4);
    g.lineTo(px + Math.cos(s.a + 2.2) * s.w * 0.7, py - s.h);
    g.lineTo(px + Math.cos(s.a + 4.1) * s.w, py + 0.5);
    g.closePath();
    g.fill();
  }
}
function shardGlints(g, x, y) {
  for (const s of shardPile(x)) {
    if (s.c === '#6d6a62') continue;
    const [px, py] = P(x + s.dx, y, s.z);
    g.fillStyle = 'rgba(255,240,206,.55)';
    g.fillRect(px - 0.6, py - s.h * 0.6, 1.4, 1.2);
  }
  const [cx, cy] = P(x, y, PROP_Z);
  light(g, '255,210,150', cx, cy - 2, 22, 0.08, 30);
}
// A banner of her court, black with a gold moth, eaten through, hanging on a rod from under a sill's outer end, against the wall.
let bannerC = null;
function bannerSprite() {
  if (bannerC) return bannerC;
  const W = 26;
  const H = 56;
  const c = canvas(W * 2, H * 2);
  const g = c.getContext('2d');
  g.scale(2, 2);
  const r = seeded(4471);
  // The cloth, ragged at the foot.
  g.fillStyle = '#1b1a1c';
  g.beginPath();
  g.moveTo(2, 2);
  g.lineTo(W - 2, 2);
  let u = W - 2;
  g.lineTo(u, H - 10);
  while (u > 2) {
    const nu = Math.max(2, u - 3 - r() * 4);
    g.lineTo((u + nu) / 2, H - 4 - r() * 8);
    g.lineTo(nu, H - 10 - r() * 3);
    u = nu;
  }
  g.closePath();
  g.fill();
  // Its folds, a gold border, the moth.
  g.fillStyle = 'rgba(255,255,255,.05)';
  g.fillRect(6, 2, 3, H - 14);
  g.fillRect(16, 2, 2, H - 16);
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.fillRect(11, 2, 3, H - 14);
  g.strokeStyle = '#a88a4c';
  g.lineWidth = 1;
  g.strokeRect(4.5, 4.5, W - 9, H - 20);
  g.fillStyle = '#c9a65e';
  const mx = W / 2;
  const my = 20;
  for (const sx of [-1, 1]) {
    g.beginPath();
    g.moveTo(mx, my);
    g.quadraticCurveTo(mx + sx * 9, my - 9, mx + sx * 8, my + 1);
    g.quadraticCurveTo(mx + sx * 6, my + 3, mx, my + 2);
    g.fill();
    g.beginPath();
    g.moveTo(mx, my + 2);
    g.quadraticCurveTo(mx + sx * 6, my + 4, mx + sx * 4, my + 9);
    g.lineTo(mx, my + 5);
    g.fill();
  }
  g.fillRect(mx - 0.7, my - 3, 1.4, 10);
  // Moth holes, eaten through.
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 9; i++) {
    g.beginPath();
    g.ellipse(4 + r() * (W - 8), 8 + r() * (H - 18), 0.8 + r() * 1.8, 0.6 + r() * 1.4, r(), 0, TAU);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  return (bannerC = c);
}
function banner(g, x, y) {
  // Hung just under the sill's front, where it shows (y: the sill's foot).
  const [bx, by] = P(x, y, -DZ);
  g.fillStyle = '#16181a';
  g.fillRect(bx - 16, by, 32, 2);
  g.fillRect(bx - 1, by - 3, 2, 4);
  g.drawImage(bannerSprite(), bx - 14, by + 1, 28, 62);
}
// Silk cocoons under a gargoyle ledge, each on its thread.
function cocoons(g, x, y) {
  const r = seeded(Math.round(x) * 3 + 1);
  for (let i = 0; i < 3; i++) {
    const [tx, ty] = P(x + i * 9 - 9, y, -DZ);
    const len = 6 + r() * 12;
    g.strokeStyle = 'rgba(210,204,190,.35)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(tx, ty);
    g.lineTo(tx, ty + len);
    g.stroke();
    g.fillStyle = '#5e5a52';
    g.beginPath();
    g.ellipse(tx, ty + len + 6, 2.6, 6.5, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(233,220,192,.22)';
    g.beginPath();
    g.ellipse(tx - 0.8, ty + len + 5, 1, 4.6, 0, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(40,38,34,.4)';
    g.lineWidth = 0.5;
    for (let k = -3; k <= 3; k += 2) {
      g.beginPath();
      g.moveTo(tx - 2.4, ty + len + 6 + k);
      g.lineTo(tx + 2.4, ty + len + 6 + k + 1);
      g.stroke();
    }
  }
}
// Two or three votive candles at the back of a sill.
function votives(g, x, y) {
  for (const [dx, h] of [[-5, 7], [0, 4], [5, 9]]) {
    const [cx, cy] = P(x + dx, y, PROP_Z);
    g.fillStyle = '#d9ccad';
    g.fillRect(cx - 1.6, cy - h, 3.2, h);
    g.fillStyle = 'rgba(255,248,226,.45)';
    g.fillRect(cx - 1.6, cy - h, 1, h);
  }
}
function votiveFlames(g, x, y) {
  for (const [dx, h] of [[-5, 7], [0, 4], [5, 9]]) {
    const [cx, cy] = P(x + dx, y, PROP_Z);
    g.fillStyle = 'rgba(255,214,150,.9)';
    g.beginPath();
    g.ellipse(cx, cy - h - 2.4, 1.2, 2.6, 0, 0, TAU);
    g.fill();
  }
  const [cx, cy] = P(x, y, PROP_Z);
  light(g, '255,196,128', cx, cy - 8, 30, 0.16, 50);
}
// Where they go: candles on the eaves between pier and scaffold, glass fallen under the scaffolds, banners on the piers' faces, cocoons
// under the decks, votives at the decks' backs.
const STANDS = [272, 688];
const SHARDS = [338, 622];
const BANNERS = [218, 742];
const COCOONS = [334, 626];
const VOTIVES = [322, 638];
// Tumbled blocks from the crossing's fall, at the eaves' outer ends and backs.
const RUBBLE = [[112, 0], [126, 1], [834, 2], [848, 0]];
function rubble(g, x, k) {
  const r = seeded(x * 5 + k);
  const w = 12 + r() * 8;
  const h = 7 + r() * 5;
  const z0 = DZ - 6 - r() * 6;
  const { sides, cap } = prism([[x - w / 2, 420 - h], [x + w / 2, 420 - h + r() * 2], [x + w / 2, 420], [x - w / 2, 420]], z0, z0 + 6);
  for (const f of sides) if (f.seen) (f.ny < -0.6 ? stoneTop(g, f) : stoneSide(g, f, STONE[1], z0, z0 + 6));
  masonry(g, cap, STONE[2], x + k, { h: 30, w: 40, foot: false });
  ell(g, 'rgba(58,82,34,.8)', cap[0][0] + 3, cap[0][1] + 1, 4, 1.6);
}

// ---------- The night's light (Ken's Rise's way: one low-res map multiplied over the world, masked to it) ----------
// Pale moonlight from above, cooler down the masses the deeper into them a point is (the tops lit, the faces going to dark), her rose
// window warm on the middle, the moon's side on the right, soft dark under every lip, under the decks and at the feet of what stands.
let RIMS = [];
function nightLight(wc, q, left, top, wide, tall) {
  const W = wc.width;
  const H = wc.height;
  const LK = 0.25;
  const lw = Math.ceil(W * LK);
  const lh = Math.ceil(H * LK);
  const lm = canvas(lw, lh);
  const m = lm.getContext('2d');
  m.setTransform(q * LK, 0, 0, q * LK, -left * q * LK, -top * q * LK);
  m.fillStyle = vgrad(m, -90, 560, [[0, '#aeb8d6'], [0.45, '#a4aecc'], [0.7, '#96a0c0'], [0.86, '#7a82a0'], [1, '#4c5068']]);
  m.fillRect(left, top, wide, tall);
  m.globalCompositeOperation = 'lighter';
  glow(m, '120,86,44', ROSE.x, ROSE.y - 20, 250, 0.6, 210);
  glow(m, '70,60,40', ROSE.x, 420, 260, 0.5, 60);
  glow(m, '40,48,70', 920, 0, 420, 0.6, 380);
  // How deep into its mass each cell lies, down each column from where the solid starts.
  const dc = canvas(lw, lh);
  const dg = dc.getContext('2d');
  dg.drawImage(wc, 0, 0, lw, lh);
  const src = dg.getImageData(0, 0, lw, lh).data;
  const out = dg.createImageData(lw, lh);
  const cell = 1 / (q * LK);
  for (let x = 0; x < lw; x++) {
    let d = 0;
    for (let y = 0; y < lh; y++) {
      const i = (y * lw + x) * 4;
      d = src[i + 3] > 90 ? d + 1 : 0;
      const k = 1 - 0.36 * clamp01((d * cell - 22) / 260);
      out.data[i] = 255 * k;
      out.data[i + 1] = 255 * k;
      out.data[i + 2] = 255 * (0.12 + 0.88 * k);
      out.data[i + 3] = 255;
    }
  }
  dg.putImageData(out, 0, 0);
  m.save();
  m.setTransform(1, 0, 0, 1, 0, 0);
  m.globalCompositeOperation = 'multiply';
  m.drawImage(dc, 0, 0);
  m.restore();
  m.globalCompositeOperation = 'multiply';
  const AO = '30,30,46';
  const pl = plats();
  // Under every floor's lip, down its face.
  for (const f of pl) {
    const deep = f.y >= 420 ? 22 : f.y === 270 ? 14 : 18;
    glow(m, AO, ...P(f.x + f.w / 2, f.y + deep, -DZ), f.w * 0.56, 0.55, 12);
  }
  // Under the decks on the eaves' tops; at the piers' and the arch legs' feet; the keystone's shade on the arch.
  for (const s of [pl[SILL_L], pl[SILL_R]]) glow(m, AO, ...P(s.x + s.w / 2, 420, 2), s.w * 0.62, 0.7, 12);
  for (const s of [pl[GARG_L], pl[GARG_R]]) glow(m, AO, ...P(s.x + s.w / 2, 420, -DZ + 2), s.w * 0.6, 0.45, 7);
  for (const x of [394, 566]) glow(m, AO, ...P(x, 420, 2), 26, 0.6, 7);
  glow(m, AO, ...P(480, 222, -6), 60, 0.45, 12);
  m.globalCompositeOperation = 'source-over';
  const keep = canvas(W, H);
  keep.getContext('2d').drawImage(wc, 0, 0);
  const wg = wc.getContext('2d');
  wg.save();
  wg.setTransform(1, 0, 0, 1, 0, 0);
  wg.globalCompositeOperation = 'multiply';
  wg.drawImage(lm, 0, 0, W, H);
  wg.globalCompositeOperation = 'destination-in';
  wg.drawImage(keep, 0, 0);
  wg.restore();
}
// The moon's edges: the tops' front lips brightest, then the edges facing it, drawn after the map so they read like Ken's turf lips.
function rims(g, caps) {
  for (const cap of caps) {
    for (let i = 0; i < cap.length; i++) {
      const a = cap[i];
      const b = cap[(i + 1) % cap.length];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      if (dy > Math.abs(dx) * 0.8 && Math.hypot(dx, dy) > 3) seg(g, 'rgba(206,216,240,.22)', 1.1, [[a[0] - 0.7, a[1]], [b[0] - 0.7, b[1]]]);
    }
  }
  for (const [k, a, b, al] of RIMS) seg(g, `${RIM}${al})`, k === 'top' ? 1.2 : 1, [a, b]);
}

// The crossing's well: the nave's dark under the drop, its far wall's arches just showing, mist low in it.
function well(g) {
  const x0 = 400;
  const x1 = 560;
  g.fillStyle = vgrad(g, 400, 600, [[0, 'rgba(20,26,40,.75)'], [0.4, '#121826'], [1, '#07090e']]);
  g.fillRect(x0, 420, x1 - x0, 200);
  for (const ax of [436, 480, 524]) {
    g.fillStyle = 'rgba(40,48,66,.55)';
    lancet(g, ax, 470, 30, 120);
    g.fill();
    g.fillStyle = 'rgba(10,12,20,.8)';
    lancet(g, ax, 476, 22, 120);
    g.fill();
  }
  g.fillStyle = vgrad(g, 430, 520, [[0, 'rgba(130,144,180,0)'], [0.6, 'rgba(130,144,180,.12)'], [1, 'rgba(130,144,180,.04)']]);
  g.fillRect(x0, 430, x1 - x0, 90);
}

// ---------- The bake ----------
export function bakeRoseRuin(g, left, top, wide, tall) {
  RIMS = [];
  const pl = plats();
  const W = g.canvas.width;
  const H = g.canvas.height;
  const q = W / wide;
  // Far: the west front, soft, at half resolution; the mist between it and the ruin.
  const BQ = 0.36;
  const back = canvas(Math.ceil(W * BQ), Math.ceil(H * BQ));
  const b = back.getContext('2d');
  b.setTransform(q * BQ, 0, 0, q * BQ, -left * q * BQ, -top * q * BQ);
  drawWestFront(b);
  g.drawImage(back, left, top, wide, tall);
  g.fillStyle = vgrad(g, 260, 560, [[0, 'rgba(140,154,190,0)'], [0.5, 'rgba(140,154,190,.1)'], [1, 'rgba(150,162,194,.16)']]);
  g.fillRect(left, 260, wide, 300);
  // The crossing's well under the drop, falling away into the dark nave; a little mist rising in it.
  well(g);
  // Near: the frame towers, hazed a little, then the ruin, then the night's light over all of it.
  const wc = canvas(W, H);
  const w = wc.getContext('2d');
  w.setTransform(q, 0, 0, q, -left * q, -top * q);
  frameTowers(w);
  w.globalCompositeOperation = 'source-atop';
  w.fillStyle = 'rgba(70,82,112,.36)';
  w.fillRect(left, top, wide, tall);
  w.globalCompositeOperation = 'source-over';
  const caps = [];
  // The eaves.
  EAVES.forEach((pts, i) => {
    const e = pl[i];
    caps.push(
      stoneBlock(w, pts, -DZ, DZ, STONE[i === 0 ? 1 : 2], 600 + i * 50, {
        floor: e,
        ivy: i === 0 ? [[128, 70], [236, 40], [372, 90]] : [[590, 80], [722, 46], [840, 70]],
        face: (g2, cap) => {
          masonry(g2, cap, STONE[i === 0 ? 1 : 2], 601 + i * 50, { h: 18, w: 40 });
          for (const [x, y] of WINDOWS) if ((x < VX) === (i === 0)) windowReveal(g2, x, y);
        },
      }),
    );
  });
  for (const u of STANDS) candleStand(w, u, 420);
  for (const [x, k] of RUBBLE) rubble(w, x, k);
  // The crossing arch and its keystone (the hood).
  for (const [pts, left2] of [[ARCH_L, true], [ARCH_R, false]]) caps.push(stoneBlock(w, pts, ...ARCH_Z, STONE[0], left2 ? 700 : 710, { face: (g2, cap) => archFace(g2, cap, left2) }));
  caps.push(stoneBlock(w, KEY, -DZ, DZ, STONE[1], 720, { floor: pl[HOOD], ivy: [[446, 46], [514, 30]], mas: { h: 11, w: 26 } }));
  // The piers, their pinnacles and gargoyles, the banners on their faces.
  for (const [pts, i] of [[PIER_L, GARG_L], [PIER_R, GARG_R]]) {
    const p = pl[i];
    const lft = p.x < VX;
    pinnacle(w, lft ? p.x + 12 : p.x + p.w - 12, p.y, DZ - 2);
    caps.push(stoneBlock(w, pts, ...PIER_Z, STONE[i === GARG_L ? 2 : 1], 730 + i, { floor: p, ivy: lft ? [[164, 50]] : [[796, 60]], mas: { h: 16, w: 30 } }));
  }
  for (const u of BANNERS) banner(w, u, pl[GARG_L].y + 10);
  gargoyle(w, ...GARGOYLE_MOUTHS[0], -1);
  gargoyle(w, ...GARGOYLE_MOUTHS[1], 1);
  // The scaffolds: their backs, glass fallen under them, cocoons under the decks, then their fronts, the ladder and the hoist.
  for (const s of [pl[SILL_L], pl[SILL_R]]) scaffoldBack(w, s);
  for (const u of SHARDS) shards(w, u, 420);
  ladder(w, P(268, 420, -4), P(292, 272, -6));
  for (const [s, seed] of [[pl[SILL_L], 801], [pl[SILL_R], 809]]) scaffoldFront(w, s, seed);
  for (const u of COCOONS) cocoons(w, u, pl[SILL_L].y + 8);
  hoist(w, pl[SILL_R]);
  for (const u of VOTIVES) votives(w, u, pl[SILL_L].y);
  // The lanterns' iron posts (the lanterns themselves are live: they break).
  for (const l of LANTERNS) {
    const [bx, by] = P(l.x, l.y, DZ - 6);
    w.fillStyle = IRON;
    w.fillRect(bx - 1.5, by - 4, 3, 4);
    w.fillRect(bx - 7, by - 1, 14, 2);
  }
  for (const f of pl) RIMS.push(['top', P(f.x, f.y, -DZ), P(f.x + f.w, f.y, -DZ), 0.62]);
  nightLight(wc, q, left, top, wide, tall);
  // Over the light: the moon's edges, her window's warmth on the arch's inner edges, the candlelit windows, the flames.
  rims(w, caps);
  for (const I of [ARCH_I, flipX(ARCH_I).reverse()]) seg(w, 'rgba(255,206,150,.34)', 1.4, I.map(([x, y]) => P(x, y + 1, ARCH_Z[0])));
  for (const [x, y] of WINDOWS) windowGlow(w, x, y);
  for (const [x, y] of TOWER_WINDOWS) towerWindowGlow(w, x, y);
  for (const u of STANDS) candleFlames(w, u, 420);
  for (const u of VOTIVES) votiveFlames(w, u, pl[SILL_L].y);
  for (const u of SHARDS) shardGlints(w, u, 420);
  g.drawImage(wc, left, top, wide, tall);
}
// A gargoyle's mouth on each pier's outer corner (moth dust pours from it before a gust; rosewindow.js draws it).
export const GARGOYLE_MOUTHS = [
  [146, 362],
  [814, 362],
];
