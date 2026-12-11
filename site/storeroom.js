// Area 18's store bay (Dec 7, Adrian: left out of the Workbench, a store; a trolley on wheels you take hold of with J and walk with A and
// D; the vent high in the wall is the way out, the yellow arrow on it the whole time). The rules are storerun.js's.
// Dec 8 (Adrian: the vent too like Area 2's): the way out is a coal door now, the chute down to the Drive Room's boiler (ductrun.js);
// the rules still call it the vent.
// It is the Workbench's own hall carried on to its left end, in the dark "Lights Out" left (workbench.js `setBenchDark(1)`): one picture of
// the hall and the bay together (`drawWorks`), with the hall's own painters, perspective and light. The bay: an oak-block dock on a plate
// face over the grinder's feed, racks of his stock against the wall, drums and sacks, a chain hoist off the runway beam, the end wall, and
// the coal door in the wall; two caged bulkheads on the exit's circuit light it (workbench.js `EXIT_LAMPS`). Live: the trolley (its
// front wheels turn as it rolls), the coal door, you holding the trolley, the arrow.
// Every shape, number and colour mine, unseen by him.
import { SEARCH_ROAD } from './campaign.js';
import * as WB from './workbench.js';
import { EXIT_LAMPS, DARK_PAINTERS, bakeWorkbench, drawBenchSky, drawGrindBack, drawGrindFront, drawWorkbenchOver, drawDeadBulbs, benchLens } from './workbench.js';
import { TAU, PHONE, canvas, glow, hgrad, vgrad, seeded, keycap, yellowArrow } from './paint.js';
import { DZ, VY, onPlane, pr, sOf } from './depth.js';
import { JUNGLE as J } from './rootwater.js';
import { WR, cone, drawLamp, lampBeam } from './hotel.js';
import { LAVA_Y } from './art.js';
import { h2 } from './mossart.js';
import { hero as sniperFig } from './climb.js';
import { concreteFace, drawSeparator, WALL_SEP } from './homeart.js';
import { PW } from './sim.js';
import { HOLD_GAP } from './storerun.js';

const { rgb, blend, ell, seg, fillPts } = J;
const R = SEARCH_ROAD;
const S = R.store;
// The vent is in the wall (WB.WZ): its box there is set so it's seen where the rules have it (the road's `vent`, `SEEN`), the perspective
// toward the hall's VX far right would otherwise show it ~30 right of where you climb in.
const KW = sOf(WB.WZ);
export const SEEN = S.vent;
export const VENT = { ...S.vent, x: WB.VX + (S.vent.x - WB.VX) / KW, y: VY + (S.vent.y - VY) / KW };
const C = S.cart;
const DOCK = R.platforms.find((p) => p.dock);
export const CART_TOP = 420 - C.h;
const VX = WB.VX;
const P = WB.P;
const { ST, CI, OAK, BRS, SAND, PLATE, LIT } = WB;
// The coal door's box [x0, x1, y0, y1] on the wall (its hinge along the foot, y1).
export const GRILLE = [VENT.x - VENT.w / 2, VENT.x + VENT.w / 2, VENT.y - VENT.h / 2, VENT.y + VENT.h / 2];
// Its top and lip as seen.
export const SEEN_TOP = pr(WB.VX, 0, GRILLE[2], WB.WZ)[1];
export const SEEN_LIP = pr(WB.VX, 0, GRILLE[3], WB.WZ)[1];
// The bay's lamps on the exit's circuit: one beside the vent, one over the trolley where it stands. workbench.js draws them in the hall's
// picture and lights them in the dark map; the push lands before any bake.
// Dec 7, later (Adrian: too dark): the store room is a room of its own, on its own circuit: the vent's lamp and two over the racks,
// their pools on the floor, and a warm fill through the whole room under its ceiling.
// The room: its separator (homeart.js's wall) at `door`, its doorway open under the head; its ceiling slab, DECK thick.
const DOOR_X = S.door;
const CEIL = S.ceil;
const DECK = 64;
const HEAD = 420 - 120;
EXIT_LAMPS.push([VENT.x + 58, VENT.y - 22]);
// Dec 7, later still (Adrian: the light bad; the War Room's shaders and lighting): three enamel lamps hang from the ceiling, the War
// Room's own (hotel.js `drawLamp`, `lampBeam`), and the room has its own light map, painted into the hall's dark one (`roomLight`).
const LAMPS = [-1380, -1060, -740];
const ROD = 46;
// The racks' ends.
const RACKS = [[-1300, -1040], [-830, -650]];
// Past the blockade (Dec 9): the rack across the room [BK0, BK1], the hole cut in the ceiling, his lantern on its crate.
const [BK0, BK1] = S.blockade;
const HOLE_X = -1900;
// Near the slab's front, so the cut shows in its face as a notch.
const HOLE_Z = -DZ + 3;
const HOLE_R = 15;
const LANTERN = [-1806, 420 - 24];
const LANTERN_Z = 7;
DARK_PAINTERS.push((m) => roomLight(m));
// Where the grinder shows: right of the dock's end (its end face at the back, its front at the front plane).
// (The oak top overhangs the dock's end by 3, workbench.js `floor`.)
export const GRIND_FROM = [P(DOCK.x + DOCK.w + 3, 420, DZ)[0] + 1, P(DOCK.x + DOCK.w + 3, 420, -DZ)[0]];

// ---------- The picture: the hall and the bay, baked once per sharpness ----------
const BOX = [R.left - 60, -340, R.end + 60 - (R.left - 60), 1040];
let BAKE = null;
function bakeWorks(q) {
  const [x0, y0, w, h] = BOX;
  const c = canvas(Math.ceil(w * q), Math.ceil(h * q));
  const g = c.getContext('2d');
  g.scale(q, q);
  g.translate(-x0, -y0);
  bakeWorkbench(g, null, x0, y0, w, h);
  bay(g, q);
  return { c, q };
}
// The road's world (client.js): the night outside, then the hall and the bay, then what moves.
// The sky is drawn for a fixed box over the open side, so it's baked once, not every time the camera moves.
const SKY_VIEW = { l: 0, t: BOX[1] + 40, w: R.end + 40 };
export function drawWorks(g, view, q, now) {
  if (view.l + view.w > 600) drawBenchSky(g, SKY_VIEW, now);
  if (BAKE?.q !== q) BAKE = bakeWorks(q);
  g.drawImage(BAKE.c, BOX[0], BOX[1], BOX[2], BOX[3]);
  drawDeadBulbs(g);
}
// The grinder under the hall's floors, only right of the dock (client.js runs it like the fight's).
export function drawGrind(g, view, now, front) {
  g.save();
  g.beginPath();
  g.rect(GRIND_FROM[front ? 1 : 0], -1e4, 1e5, 2e4);
  g.clip();
  (front ? drawGrindFront : drawGrindBack)(g, view, now);
  g.restore();
  // The guard's cut end against the dock's face: a cast stanchion.
  if (front) {
    const x = GRIND_FROM[1] + 3;
    g.fillStyle = hgrad(g, x - 3, x + 4, [[0, rgb(CI[3])], [0.5, rgb(CI[2])], [1, rgb(CI[0])]]);
    g.fillRect(x - 3, 478, 7, 40);
    g.fillStyle = rgb(CI[4]);
    g.fillRect(x - 4, 476, 9, 3);
  }
}

function bay(g, q) {
  // The back wall: two more H-columns, the vent's mouth and duct, the fire buckets on their rail, the racks' shade on the plate.
  onPlane(g, EYE, WB.WZ, () => {
    for (const cx of [-940, -1360, -1800, -2240]) WB.hColumn(g, cx, WB.RUN_Y + 16, LAVA_Y + 60);
    // Past the blockade: the room's old fuse box, dead, its list gone yellow.
    fuseBox(g, -2080, 222);
    sheet(g, -2094, 268);
    // Dec 7, last (Adrian: more things, alive): a steam main and cables under the ceiling, behind the duct; his coat, apron and rope on
    // pegs; a stopped clock; a pegboard of tools, the saw gone from it; the room's fuse box; a list pinned up.
    WB.pipeRun(g, DOCK.x, DOOR_X, 182, 5, [96, 74, 50], 431);
    WB.cableRun(g, DOCK.x, DOOR_X, 198, 2, 432);
    ventMouth(g);
    buckets(g, -980, 300);
    coat(g, -1462, 238);
    apron(g, -1436, 236);
    ropeCoil(g, -1408, 244);
    clock(g, -994, 252);
    pegboard(g, -884, 210, 82, 72);
    fuseBox(g, -618, 222);
    sheet(g, -630, 268);
    for (const [a, b] of RACKS) glow(g, '0,0,0', (a + b) / 2, 380, (b - a) / 2 + 30, 0.4, 60);
    // Under the ceiling the wall goes dark.
    g.fillStyle = vgrad(g, CEIL - 4, CEIL + 70, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(DOCK.x, CEIL - 4, DOOR_X - DOCK.x, 74);
  });
  endWall(g);
  // The floor first, then everything standing on it (Dec 7, latest, Adrian: they stood on the wall: drawn before the floor, its top
  // hid their feet), each in depth between the wall and where you walk, left to right so each covers its neighbour's end.
  WB.floor(g, DOCK, dockFront, WB.oakTop(DOCK, 131, -1060, true), LAVA_Y + 188 - 420);
  litter(g);
  beyond(g);
  blockade(g);
  sacks(g, -1540, 420);
  drum(g, -1500, 420, [92, 40, 34], 8);
  stack(g, -1380, 420, 83, true, ['band', 'carton', 'case', 'carton']);
  jerry(g, -1324, 420, [104, 44, 34], 8, 12);
  rack(g, -1300, -1040, 61);
  bottles(g, -1026, 420);
  drum(g, -968, 420, [60, 64, 70], 11);
  drum(g, -942, 420, [86, 58, 40], 6);
  tarp(g, -878, 420, 64, 44);
  rack(g, -830, -650, 67);
  broom(g, -638, 420);
  stack(g, -600, 420, 77, true, ['slat', 'paint', 'case', 'open']);
  ceiling(g);
  // The room's wall toward the hall (William's house's separator): its doorway open under the head, its top into the ceiling.
  drawSeparator(g, VX, { x: DOOR_X, y: 420, top: CEIL - DECK, bottom: HEAD }, q);
}

// The ceiling: a poured slab (the separator's concrete) from the end wall to the room's wall, its top seen from above, its face lit.
function ceiling(g) {
  const a = DOCK.x;
  const b = DOOR_X;
  const top = CEIL - DECK;
  fillPts(g, rgb([92, 90, 86]), [pr(VX, a, top, -DZ), pr(VX, b, top, -DZ), pr(VX, b, top, WB.WZ), pr(VX, a, top, WB.WZ)]);
  const [fx0, fy] = pr(VX, a, top, -DZ);
  const [, by] = pr(VX, a, top, WB.WZ);
  g.fillStyle = vgrad(g, by, fy, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(255,246,226,.08)']]);
  g.fillRect(fx0 - 40, by, pr(VX, b, top, -DZ)[0] - fx0 + 80, fy - by);
  // Past the blockade: the round hole cut through it, its rim the slab's own grey broken bright, the dark of the floor above in it.
  const hole = (r, dz) => Array.from({ length: 24 }, (_, i) => {
    const t = (i / 24) * TAU;
    return Pz(HOLE_X + Math.cos(t) * r, top, HOLE_Z + Math.sin(t) * dz);
  });
  fillPts(g, rgb([150, 146, 138]), hole(HOLE_R + 2.5, 6.5));
  fillPts(g, rgb([24, 26, 32]), hole(HOLE_R, 5));
  onPlane(g, EYE, -DZ, () => {
    concreteFace(g, { x: -1000, y: CEIL }, a - END_T, b, top, CEIL);
    // Its underside's edge, dark.
    g.fillStyle = vgrad(g, CEIL - 5, CEIL, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.7)']]);
    g.fillRect(a - END_T, CEIL - 5, b - a + END_T, 5);
    // The hole's bite out of the face: ragged, the floor above's dark in it, a cold light down its back, two cut rebar ends.
    const r = seeded(1907);
    const w = HOLE_R * 0.9;
    const edge = (s) => Array.from({ length: 9 }, (_, i) => [HOLE_X + s * (w + (r() - 0.5) * 3.5), top + (i * (CEIL - top)) / 8]);
    const L = edge(-1);
    const Rr = edge(1);
    const bite = [...L, ...Rr.reverse()];
    fillPts(g, rgb([150, 146, 138]), bite.map(([x, y]) => [x + Math.sign(x - HOLE_X) * 1.6, y]));
    fillPts(g, '#0e1015', bite);
    g.fillStyle = vgrad(g, top, CEIL, [[0, 'rgba(130,148,186,.3)'], [1, 'rgba(130,148,186,0)']]);
    g.fillRect(HOLE_X - w * 0.5, top, w, CEIL - top);
    for (const [x, y, dx] of [[HOLE_X - w - 1, top + 22, 6], [HOLE_X + w + 1, top + 40, -5]]) seg(g, 'rgb(112,64,40)', 1.3, [[x, y], [x + dx, y + 1]]);
  });
  // The rope's top, up through the bite into the dark above.
  onPlane(g, EYE, HOLE_Z, () => rope(g, top, CEIL));
}
// The rope out of the hole, y0 to y1: knotted every arm's length, swaying a hair out of true.
const ropeX = (y) => HOLE_X + Math.sin((y - CEIL) / 70) * 2 + ((y - CEIL) / (420 - CEIL)) * 5;
function rope(g, y0, y1) {
  g.strokeStyle = 'rgb(128,104,66)';
  g.lineWidth = 3;
  g.beginPath();
  for (let y = y0; y <= y1 + 0.1; y += 6) (y === y0 ? g.moveTo : g.lineTo).call(g, ropeX(y), y);
  g.stroke();
  g.strokeStyle = 'rgba(214,184,130,.4)';
  g.lineWidth = 1;
  g.stroke();
  for (let y = CEIL + 40; y < 400; y += 34) {
    if (y < y0 || y > y1) continue;
    ell(g, 'rgb(104,84,54)', ropeX(y), y, 3.2, 2.6);
    ell(g, 'rgba(220,190,140,.35)', ropeX(y) - 0.8, y - 1, 1.2, 0.9);
  }
}

// The room's light map (the War Room's, hotel.js `bakeWarLight`), painted over the hall's dark map from the end wall to the room's wall:
// a cool dark between the lamps, a warm cone and pool under each, the vent's bulkhead; then the shade: under the ceiling, the end
// wall's corner, under the racks and everything standing, and down the floor's face. Multiplied over the room and everyone in it.
function roomLight(m) {
  const x0 = BOX[0];
  const a = DOOR_X - WALL_SEP;
  const y0 = CEIL - DECK - 40;
  const y1 = 600;
  const base = '84,82,104';
  m.fillStyle = `rgb(${base})`;
  m.fillRect(x0, y0, a - x0, y1 - y0);
  // Through the wall it gives way to the hall's dark.
  m.fillStyle = hgrad(m, a, DOOR_X + WALL_SEP + 20, [[0, `rgba(${base},1)`], [1, `rgba(${base},0)`]]);
  m.fillRect(a, y0, DOOR_X + WALL_SEP + 20 - a, y1 - y0);
  m.globalCompositeOperation = 'lighter';
  const sy = CEIL + ROD + 12;
  for (const x of LAMPS) {
    cone(m, '255,190,120', x, sy, 20, 436, 150, 0.85);
    glow(m, '255,180,110', x, sy + 70, 200, 0.34, 140);
    glow(m, '255,206,150', x, 426, 150, 0.6, 30);
  }
  glow(m, '255,196,136', VENT.x + 58, VENT.y - 2, 110, 0.5, 70);
  m.globalCompositeOperation = 'source-over';
  m.fillStyle = vgrad(m, CEIL - DECK, CEIL + 70, [[0, 'rgba(0,0,0,.25)'], [0.45, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]);
  m.fillRect(x0, CEIL - DECK, a - x0, DECK + 70);
  m.fillStyle = hgrad(m, DOCK.x - 40, DOCK.x + 110, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
  m.fillRect(DOCK.x - 40, y0, 150, y1 - y0);
  // Under the racks: soft dark on the wall behind and at their feet (what stands on the floor shades it in the bake).
  for (const [ra, rb] of RACKS) {
    glow(m, '0,0,0', (ra + rb) / 2, 392, (rb - ra) / 2 + 20, 0.32, 40);
    glow(m, '0,0,0', (ra + rb) / 2, 421, (rb - ra) / 2, 0.4, 4);
  }
  m.fillStyle = vgrad(m, 436, y1, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.55)']]);
  m.fillRect(x0, 436, a - x0, y1 - 436);
  // Past the blockade no lamp is on: darker from the rack on, then only his lantern and the cold of the floor above down the hole.
  m.fillStyle = hgrad(m, BK1 + 60, BK0 - 120, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.38)']]);
  m.fillRect(x0, y0, BK1 + 60 - x0, y1 - y0);
  m.globalCompositeOperation = 'lighter';
  glow(m, '255,176,104', LANTERN[0], LANTERN[1] - 8, 170, 0.5, 120);
  glow(m, '255,206,150', LANTERN[0], 424, 110, 0.5, 22);
  cone(m, '130,148,186', HOLE_X, CEIL, HOLE_R, 424, HOLE_R * 4, 0.7);
  glow(m, '140,158,196', HOLE_X, 424, 90, 0.55, 20);
  m.globalCompositeOperation = 'source-over';
}
// The lamps, live over the light map, each swinging a hair, its beam and the dust in it (the War Room's). Drawn by drawStoreOver.
function drawLamps(g, now) {
  const dy = CEIL - (WR.CEIL + 24);
  LAMPS.forEach((x, i) => {
    const sw = Math.sin(now / 1900 + i * 2.3) * 0.025;
    g.save();
    g.translate(0, dy);
    const [bx, by] = drawLamp(g, x, sw, 1, ROD);
    g.restore();
    lampBeam(g, bx, by + dy - 1, 434 - (by + dy), 0.12, now, -sw);
    // A moth round two of them (Dec 7, last: alive).
    if (i === 1) return;
    const t = now / 1000 + i * 1.7;
    const mx = bx + Math.sin(t * 2.3) * 16 + Math.sin(t * 6.1) * 4;
    const my = by + dy + 14 + Math.cos(t * 1.7) * 9 + Math.sin(t * 8.3) * 2;
    ell(g, 'rgba(70,58,44,.9)', mx, my, 0.8 + Math.abs(Math.sin(t * 40)) * 1.4, 0.8);
  });
}

// ---------- In depth on the floor ----------
// The floor's top runs from the wall (WB.WZ) to its front edge (-DZ); you walk at 0. What stands on it stands between FZ (its front)
// and BZ (its back); a rack's front is RZ, its back on the wall. The whole room is left of the hall's VX, so every block shows its top
// and its right end.
const FZ = 3;
const BZ = 15;
const RZ = 4;
// EYE: the vanishing point the painters below use, the hall's VX but while the blockade draws (its own, as the trolley has).
let EYE = VX;
const Pz = (x, y, z) => pr(EYE, x, y, z);
const darker = (c, k) => rgb(blend(c, [0, 0, 0], k));
// A block from x0 to x1, y0 (its top) to y1 (its foot), zf to zb: its end the front's colour carried round, darker going back, the
// front's seams carried round with it; its top lit, a bright front edge; front() paints the front on its own plane.
function block(g, x0, x1, y0, y1, zf, zb, c, front, seams = []) {
  const e = [Pz(x1, y0, zf), Pz(x1, y0, zb), Pz(x1, y1, zb), Pz(x1, y1, zf)];
  g.fillStyle = hgrad(g, e[0][0], e[1][0] + 0.01, [[0, darker(c, 0.28)], [1, darker(c, 0.55)]]);
  g.beginPath();
  e.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
  for (const y of seams) seg(g, 'rgba(20,10,4,.4)', 0.7, [Pz(x1, y, zf), Pz(x1, y, zb)]);
  fillPts(g, rgb(blend(c, LIT, 0.24)), [Pz(x0, y0, zf), Pz(x1, y0, zf), Pz(x1, y0, zb), Pz(x0, y0, zb)]);
  onPlane(g, EYE, zf, front);
  seg(g, 'rgba(255,240,214,.24)', 0.8, [Pz(x0, y0, zf), Pz(x1, y0, zf)]);
  seg(g, 'rgba(255,240,214,.12)', 0.7, [Pz(x1, y0, zf), Pz(x1, y1, zf)]);
}
// The shade a thing casts on the floor round its foot.
function shade(g, x0, x1, zf, zb, a = 0.5) {
  const [cx, cy] = Pz((x0 + x1) / 2 + 4, 420, (zf + zb) / 2);
  const ry = (Pz(0, 420, zf - 4)[1] - Pz(0, 420, zb)[1]) / 2;
  glow(g, '0,0,0', cx, cy, (x1 - x0) / 2 + 8, a, ry);
}
// A ring round (x, z) at height y: an upright oval as deep as the ring is, a0-a1 a part of it (PI to TAU its front half). Not the true
// projection: 2000 left of the hall's VX that shears a drum's top until it reads as lying down.
function ring(x, y, z, r, a0 = 0, a1 = TAU, n = 20) {
  const [cx, cy] = Pz(x, y, z);
  const rx = r * sOf(z);
  const ry = (Pz(x, y, z - r)[1] - Pz(x, y, z + r)[1]) / 2;
  const o = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    o.push([cx + rx * Math.cos(a), cy - ry * Math.sin(a)]);
  }
  return o;
}
const fillRing = (g, pts, fill) => fillPts(g, fill, pts);
// A standing cylinder at (x, z), foot y, h tall, rad(u) its radius from foot (0) to top (1): swept up in thin slices (a bake), lit
// from the left. Returns its top ring's height.
function cylinder(g, x, y, z, h, rad, c) {
  const [l] = Pz(x - rad(0) - 1, y, z);
  const [r] = Pz(x + rad(0) + 1, y, z);
  const fill = hgrad(g, l, r, [[0, darker(c, 0.55)], [0.3, rgb(blend(c, LIT, 0.2))], [0.65, rgb(c)], [1, darker(c, 0.62)]]);
  for (let k = 0; k <= h; k += 1.5) fillRing(g, ring(x, y - k, z, rad(k / h)), fill);
}
// A low slatted pallet: three stringers front to back, its deck boards across them.
function pallet(g, x, y, w, zf, zb) {
  const c = blend(OAK[1], SAND[1], 0.35);
  for (const bx of [x - w / 2, x - 4, x + w / 2 - 8]) block(g, bx, bx + 8, y - 5, y, zf, zb, blend(c, [0, 0, 0], 0.3), () => {
    g.fillStyle = darker(c, 0.35);
    g.fillRect(bx, y - 5, 8, 5);
  });
  block(g, x - w / 2 - 2, x + w / 2 + 2, y - 9, y - 5, zf, zb, c, () => {
    g.fillStyle = vgrad(g, y - 9, y - 5, [[0, rgb(blend(c, LIT, 0.15))], [1, darker(c, 0.2)]]);
    g.fillRect(x - w / 2 - 2, y - 9, w + 4, 4);
  });
  for (let k = 1; k < 5; k++) {
    const bx = x - w / 2 - 2 + ((w + 4) * k) / 5;
    seg(g, 'rgba(20,12,6,.4)', 0.7, [Pz(bx, y - 9, zf), Pz(bx, y - 9, zb)]);
  }
}
// Crates stacked on a pallet, one sitting on top, set back a little; `tall` three high.
function stack(g, x, y, seed, tall = false, kinds = []) {
  const r = seeded(seed);
  shade(g, x - 40, x + 40, FZ, BZ, 0.6);
  pallet(g, x, y, 76, FZ, BZ);
  const yb = y - 9;
  crate(g, x - 19, yb, 38, 32, seed + 1, FZ + 1, BZ - 1, kinds[0]);
  crate(g, x + 19, yb, 36, 28, seed + 2, FZ + 1, BZ - 1, kinds[1]);
  crate(g, x - 6, yb - 32, 44, 26, seed + 3, FZ + 2, BZ - 1, kinds[2]);
  if (tall) crate(g, x - 2 + r() * 6, yb - 58, 30, 22, seed + 4, FZ + 3, BZ - 2, kinds[3]);
}
// Gas bottles standing in a row: tall, round-shouldered, a brass valve and cap each.
function bottles(g, x, y) {
  shade(g, x - 8, x + 40, 6, 12, 0.55);
  [[0, 10, [70, 84, 72]], [16, 8, [86, 66, 46]], [32, 10, [70, 84, 72]]].forEach(([dx, z, c]) => {
    const bx = x + dx;
    cylinder(g, bx, y, z, 54, (u) => (u < 0.86 ? 6 : 6 * Math.sqrt(Math.max(0.12, 1 - ((u - 0.86) / 0.16) ** 2))), c);
    cylinder(g, bx, y - 54, z, 5, () => 2, BRS[1]);
    fillRing(g, ring(bx, y - 60, z, 3), rgb(BRS[2]));
  });
}
// A machine under a tarp: a lumpy shape swept back in slices (its top and end lit), its folds and a rope round its front.
function tarp(g, x, y, w, h) {
  shade(g, x - w / 2, x + w / 2, FZ, BZ, 0.55);
  const c = [72, 78, 62];
  const shape = () => {
    g.beginPath();
    g.moveTo(x - w / 2 - 2, y);
    g.bezierCurveTo(x - w / 2, y - h * 0.7, x - w * 0.3, y - h, x - w * 0.05, y - h);
    g.bezierCurveTo(x + w * 0.2, y - h * 1.04, x + w * 0.42, y - h * 0.86, x + w / 2 - 4, y - h * 0.62);
    g.bezierCurveTo(x + w / 2 + 2, y - h * 0.4, x + w / 2 + 2, y - h * 0.15, x + w / 2 + 3, y);
    g.closePath();
  };
  for (let z = BZ; z > FZ; z -= 1) {
    onPlane(g, EYE, z, () => {
      g.fillStyle = rgb(blend(c, LIT, 0.08 + (0.1 * (BZ - z)) / (BZ - FZ)));
      shape();
      g.fill();
    });
  }
  onPlane(g, EYE, FZ, () => {
    g.fillStyle = vgrad(g, y - h, y, [[0, rgb(blend(c, LIT, 0.16))], [0.6, rgb(c)], [1, darker(c, 0.4)]]);
    shape();
    g.fill();
    for (const [dx, k] of [[-0.25, 0.8], [0.05, 0.92], [0.3, 0.7]]) seg(g, 'rgba(0,0,0,.22)', 1.4, [[x + w * dx, y - h * k + 4], [x + w * dx + 3, y - 2]]);
    seg(g, rgb(SAND[1]), 1.3, [[x - w / 2 + 2, y - h * 0.38], [x + w / 2 + 1, y - h * 0.3]]);
  });
}
// Red fire buckets on a rail, sand in them.
function buckets(g, x, y) {
  g.fillStyle = rgb(ST[1]);
  g.fillRect(x - 32, y - 4, 64, 4);
  for (let k = 0; k < 3; k++) {
    const bx = x - 20 + k * 20;
    fillPts(g, rgb([128, 40, 32]), [[bx - 7, y - 2], [bx + 7, y - 2], [bx + 5, y + 14], [bx - 5, y + 14]]);
    fillPts(g, 'rgba(255,220,200,.16)', [[bx - 6, y - 2], [bx - 3, y - 2], [bx - 2, y + 14], [bx - 4, y + 14]]);
    seg(g, '#1a1410', 1, [[bx - 7, y - 2], [bx, y - 7], [bx + 7, y - 2]]);
  }
}

// The dock's face: the oak blocks' edge, a riveted steel kerb, then plate down into the trench, darker to the foot.
function dockFront(g, x0, x1) {
  WB.crest(g, x0, x1, 0, 4.5, OAK, 41);
  WB.oakBody(g, x0, x1, 4.5, 15, 43);
  g.fillStyle = vgrad(g, 15, 21, [[0, rgb(ST[3])], [0.2, rgb(ST[2])], [1, rgb(ST[0])]]);
  g.fillRect(x0, 15, x1 - x0, 6);
  WB.rivets(g, x0, x1, 18, 22);
  WB.plateWall(g, x0, x1, 21, 268, PLATE, 151, 96);
  g.fillStyle = vgrad(g, 21, 268, [[0, 'rgba(0,0,0,.22)'], [0.35, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,.7)']]);
  g.fillRect(x0, 21, x1 - x0, 247);
}

// The hall's end wall: its face toward the bay on the end (the plate carried round), then its cut front, full height.
// Dec 9 (Adrian: too thick, not 3D; the creative director's fix): the cut front END_T thick, the cutaway's black past it; the face
// clear where it meets the back wall and darker toward you (a side wall turning toward you, not a second flat panel).
const END_T = 32;
function endWall(g) {
  const X = DOCK.x;
  const y0 = BOX[1];
  const y1 = BOX[1] + BOX[3];
  const front = (t, a, b) => {
    WB.plateWall(t, a, b, y0, y1, PLATE, 171, 70);
    t.fillStyle = 'rgba(0,0,0,.2)';
    t.fillRect(a, y0, b - a, y1 - y0);
  };
  // On the face a is its front corner, b its back.
  WB.endFace(g, X, 1, y0, y1, (t, a, b) => {
    WB.plateWall(t, a, b, y0, y1, PLATE, 171, 70);
    t.fillStyle = hgrad(t, a, b, [[0, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']]);
    t.fillRect(a, y0, b - a, y1 - y0);
  }, WB.WZ, [0, 0]);
  onPlane(g, EYE, -DZ, () => {
    g.fillStyle = rgb([14, 13, 12]);
    g.fillRect(BOX[0] - 40, y0, X - END_T - BOX[0] + 40, y1 - y0);
    front(g, X - END_T, X);
    // The cut edge toward the bay, caught by the vent's lamp.
    g.fillStyle = hgrad(g, X - 6, X, [[0, 'rgba(255,214,160,0)'], [1, 'rgba(255,214,160,.22)']]);
    g.fillRect(X - 6, y0, 6, y1 - y0);
  });
}

// A pallet rack against the wall, standing on the floor: its back posts on the wall, its front posts at RZ, braces down its right end,
// three steel shelves seen from above with his stock on them (crates, flasks, coils, tins), a crate under the bottom shelf.
function rack(g, a, b, seed) {
  const r = seeded(seed);
  const levels = [372, 322, 272];
  const ups = [a, (a + b) / 2, b];
  const zb = WB.WZ - 1;
  const zf = RZ;
  const top = levels.at(-1) - 26;
  const post = (x) => {
    g.fillStyle = hgrad(g, x - 3, x + 3, [[0, rgb(ST[0])], [0.4, rgb(ST[3])], [1, rgb(ST[1])]]);
    g.fillRect(x - 3, top, 6, 420 - top);
    for (let y = top + 6; y < 418; y += 9) ell(g, 'rgba(0,0,0,.5)', x, y, 0.9, 1.4);
  };
  shade(g, a - 4, b + 4, zf, zb, 0.4);
  onPlane(g, EYE, zb, () => ups.forEach(post));
  // The right end: its back post seen past the front one, the braces zigzag between.
  for (let y = 414, k = 0; y > top + 10; y -= 26, k++) seg(g, rgb(ST[1]), 1.3, [Pz(b, y, k % 2 ? zf : zb), Pz(b, y - 26, k % 2 ? zb : zf)]);
  // Under the bottom shelf: what's too heavy to lift up there, a gap here and there; a smaller box on some.
  for (let x = a + 8; x < b - 30; ) {
    if (r() < 0.22) {
      x += 16 + r() * 20;
      continue;
    }
    const w = 22 + r() * 18;
    const h = 14 + r() * 18;
    const s = 1 + Math.round(r() * 999);
    crate(g, x + w / 2, 420, w, h, s, zf + 1, zb - 1);
    if (h < 26 && r() < 0.5) crate(g, x + w / 2 - 1, 420 - h, w * 0.65, 8 + r() * 5, s + 1, zf + 2, zb - 2);
    x += w + 4 + r() * 8;
  }
  const zm = (zf + zb) / 2;
  const flatOn = (fn) => onPlane(g, EYE, zm, fn);
  // His stock on a shelf: [width, draw at x] (Dec 7, last: every kind of box, and tins, jars, a lantern, rods, a toolbox, a gear).
  const item = (y) => {
    const k = r();
    const s = 1 + Math.round(r() * 999);
    if (k < 0.34) {
      const w = 20 + r() * 16;
      const h = 15 + r() * 11;
      return [w, (x) => crate(g, x + w / 2, y, w, h, s, zf + 2, zb - 1)];
    }
    if (k < 0.45) return [16, (x) => flask(g, x + 8, y, 16, zf + 2, zb - 2)];
    if (k < 0.52) return [18, (x) => flatOn(() => WB.coil(g, x + 9, y))];
    if (k < 0.62) {
      const n = 1 + Math.floor(r() * 3);
      return [n * 9, (x) => flatOn(() => {
        for (let i = 0; i < n; i++) WB.tin(g, x + 4.5 + i * 9, y, 9 + h2(s, i) * 6, pick(TINS, s, i + 20));
      })];
    }
    if (k < 0.7) {
      const n = 2 + Math.floor(r() * 2);
      return [n * 8, (x) => flatOn(() => jars(g, x, y, n, s))];
    }
    if (k < 0.76) return [28, (x) => flatOn(() => WB.toolbox(g, x + 14, y))];
    if (k < 0.81) return [12, (x) => flatOn(() => lantern(g, x + 6, y))];
    if (k < 0.88) return [24, (x) => {
      crate(g, x + 11, y, 22, 12, s, zf + 2, zb - 1, 'carton');
      crate(g, x + 10, y - 12, 16, 9, s + 1, zf + 3, zb - 2, 'carton');
    }];
    if (k < 0.94) return [34, (x) => flatOn(() => rods(g, x, y, 34))];
    return [32, (x) => flatOn(() => {
      WB.gear(g, x + 9, y - 10, 8, 10, CI[3]);
      WB.oilCan(g, x + 24, y);
    })];
  };
  for (const y of levels) {
    // The shelf's deck, then his stock on it (left to right), then its front beam.
    fillPts(g, rgb(blend(ST[2], [120, 70, 36], 0.25)), [Pz(a - 3, y, zf), Pz(b + 3, y, zf), Pz(b + 3, y, zb), Pz(a - 3, y, zb)]);
    for (let x = a + 8 + r() * 6; x < b - 18; ) {
      const [w, draw] = item(y);
      if (x + w > b - 6) break;
      draw(x);
      x += w + 5 + r() * 9;
    }
    onPlane(g, EYE, zf, () => {
      g.fillStyle = vgrad(g, y, y + 7, [[0, rgb(blend(ST[3], [150, 96, 52], 0.35))], [0.3, rgb(blend(ST[2], [120, 70, 36], 0.3))], [1, rgb(ST[0])]]);
      g.fillRect(a - 3, y, b - a + 6, 7);
      seg(g, 'rgba(255,236,206,.18)', 0.8, [[a - 3, y + 0.5], [b + 3, y + 0.5]]);
    });
    // The beam's end round the right post.
    fillPts(g, rgb(ST[0]), [Pz(b + 3, y, zf), Pz(b + 3, y, zb), Pz(b + 3, y + 7, zb), Pz(b + 3, y + 7, zf)]);
  }
  onPlane(g, EYE, zf, () => ups.forEach(post));
}
// ---------- His stock: every kind of box ----------
// Dec 7, last (Adrian: the boxes too plain, all alike; go wild, more things, make it alive): six kinds, picked by seed unless asked for:
// slatted crates (a frame, a Z brace, corner irons, a stencil, arrows or a brand), painted crates (chipped, stencilled, rope handles on
// the end), banded plywood (two steel straps carried over the lid, a paper tag), steel cases (lid line, latches, a pressed panel, a
// folding handle), taped cartons (printed marks, a label, a dent), and open crates spilling straw with bottle necks or pipe ends in it.
const KINDS = ['slat', 'band', 'paint', 'case', 'carton', 'slat', 'open', 'band', 'carton', 'case'];
const PAINTS = [[64, 74, 54], [96, 48, 36], [56, 64, 74], [112, 92, 50]];
const STEELS = [[62, 70, 56], [58, 64, 72], [82, 70, 52], [40, 42, 46]];
const TINS = [[96, 84, 66], [110, 52, 40], [60, 72, 82], [78, 86, 60], [140, 116, 64]];
const CODES = ['W 14', 'No 3', '212', 'W 7', 'B 40', '61', 'W 2', '7A', 'K 9', '330', 'W 31'];
const pick = (a, seed, k) => a[Math.floor(h2(seed, k) * a.length) % a.length];
const topQ = (x0, x1, y, zf, zb) => [Pz(x0, y, zf), Pz(x1, y, zf), Pz(x1, y, zb), Pz(x0, y, zb)];
function stencil(g, x, y, s, text, col) {
  g.font = `700 ${s}px Sora, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = col;
  g.fillText(text, x, y);
}
// "This way up": two arrows.
function upArrows(g, x, y, s, col) {
  for (const ax of [x - s * 0.6, x + s * 0.6]) {
    fillPts(g, col, [[ax, y - s], [ax + s * 0.45, y - s * 0.4], [ax + s * 0.15, y - s * 0.4], [ax + s * 0.15, y + s * 0.6], [ax - s * 0.15, y + s * 0.6], [ax - s * 0.15, y - s * 0.4], [ax - s * 0.45, y - s * 0.4]]);
  }
}
// "Glass": a goblet.
function glassMark(g, x, y, s, col) {
  fillPts(g, col, [[x - s * 0.5, y - s], [x + s * 0.5, y - s], [x + s * 0.12, y - s * 0.2], [x + s * 0.08, y + s * 0.55], [x + s * 0.4, y + s * 0.75], [x - s * 0.4, y + s * 0.75], [x - s * 0.08, y + s * 0.55], [x - s * 0.12, y - s * 0.2]]);
}
// A box in depth (`block`) from x - w / 2 to x + w / 2, its foot at y, h tall.
function crate(g, x, y, w, h, seed, zf = FZ, zb = BZ, kind = pick(KINDS, seed, 3)) {
  if (zf <= FZ + 1) shade(g, x - w / 2, x + w / 2, zf, zb, 0.45);
  const b = { x, y, w, h, L: x - w / 2, R: x + w / 2, T: y - h, zf, zb, seed, r: seeded(seed + 11) };
  if (kind === 'case') steelCase(g, b);
  else if (kind === 'carton') carton(g, b);
  else if (kind === 'band') banded(g, b);
  else slatted(g, b, kind);
}
function slatted(g, b, kind) {
  const { x, y, w, h, L, R, T, zf, zb, seed, r } = b;
  const paint = kind === 'paint';
  const c = paint ? pick(PAINTS, seed, 5) : blend(OAK[1], OAK[2], h2(seed, 1));
  const n = h > 24 ? 3 : 2;
  const seams = Array.from({ length: n - 1 }, (_, k) => T + (h * (k + 1)) / n);
  const bt = Math.max(1.6, Math.min(3, h * 0.11));
  const bc = darker(c, 0.22);
  const iron = w > 30 && !paint;
  const mark = h2(seed, 9);
  block(g, L, R, T, y, zf, zb, c, () => {
    g.fillStyle = vgrad(g, T, y, [[0, rgb(blend(c, LIT, 0.12))], [1, darker(c, 0.35)]]);
    g.fillRect(L, T, w, h);
    // Each board its own shade and a run of grain.
    for (let k = 0; k < n; k++) {
      const by = T + (h * k) / n;
      g.fillStyle = k % 2 ? 'rgba(0,0,0,.09)' : 'rgba(255,236,206,.04)';
      g.fillRect(L, by, w, h / n);
      g.fillStyle = 'rgba(20,10,4,.22)';
      g.fillRect(L + w * (0.15 + 0.5 * r()), by + (h / n) * (0.35 + 0.3 * r()), w * (0.15 + 0.2 * r()), 0.6);
    }
    for (const sy of seams) seg(g, 'rgba(20,10,4,.45)', 0.8, [[L, sy], [R, sy]]);
    // The paint worn through at its edges.
    if (paint) {
      g.fillStyle = rgb(OAK[1]);
      for (let k = 0; k < 3; k++) g.fillRect(r() < 0.5 ? L + 0.5 : R - 3, T + h * r(), 2.5, 1.2 + r() * 1.5);
    }
    // Its mark: a lot number, arrows, or his brand burnt in.
    const s = Math.max(5, Math.min(9, h * 0.3));
    if (paint || mark < 0.35) stencil(g, x, T + h * 0.55, s, pick(CODES, seed, 6), paint ? 'rgba(232,220,190,.42)' : 'rgba(18,10,4,.42)');
    else if (mark < 0.6 && h > 16) upArrows(g, x, T + h * 0.52, Math.min(5, h * 0.17), 'rgba(18,10,4,.38)');
    else if (mark < 0.78 && w > 22) {
      g.strokeStyle = 'rgba(18,10,4,.42)';
      g.lineWidth = 1;
      g.beginPath();
      g.arc(x, T + h / 2, Math.min(5.5, h * 0.22), 0, TAU);
      g.stroke();
      stencil(g, x, T + h / 2 + 0.3, 5, 'W', 'rgba(18,10,4,.5)');
    }
    // The frame round its edge, a Z brace across the plain ones.
    g.fillStyle = bc;
    g.fillRect(L, T, w, bt);
    g.fillRect(L, y - bt, w, bt);
    g.fillRect(L, T, bt, h);
    g.fillRect(R - bt, T, bt, h);
    if (!paint && mark >= 0.35 && w > 18 && h > 14) {
      seg(g, bc, bt, [[L + bt, y - bt * 1.2], [R - bt, T + bt * 1.2]]);
      seg(g, 'rgba(255,236,206,.12)', 0.6, [[L + bt, y - bt * 1.8], [R - bt * 1.5, T + bt * 1.2]]);
    }
    seg(g, 'rgba(255,236,206,.16)', 0.6, [[L, T + 0.4], [R, T + 0.4]]);
    seg(g, 'rgba(255,236,206,.1)', 0.6, [[L, y - bt + 0.4], [R, y - bt + 0.4]]);
    // Iron corner plates on the big ones, a nail at each corner.
    for (const [cx, cy] of [[L, T], [R - 4.5, T], [L, y - 4.5], [R - 4.5, y - 4.5]]) {
      if (iron) {
        g.fillStyle = rgb(ST[2]);
        g.fillRect(cx, cy, 4.5, 4.5);
        g.fillStyle = 'rgba(255,236,206,.18)';
        g.fillRect(cx, cy, 4.5, 0.7);
      }
      ell(g, 'rgba(8,6,4,.7)', cx + 2.25, cy + 2.25, 0.6, 0.6);
    }
  }, seams);
  if (kind === 'open') return openTop(g, b);
  for (let k = 1; k < 3; k++) {
    const bx = L + (w * k) / 3;
    seg(g, 'rgba(20,10,4,.3)', 0.6, [Pz(bx, T, zf), Pz(bx, T, zb)]);
  }
  // A rope handle on its end.
  if (paint && h > 14) {
    const yy = T + h * 0.36;
    const a = Pz(R, yy, zf + (zb - zf) * 0.25);
    const e = Pz(R, yy, zf + (zb - zf) * 0.75);
    const m = Pz(R, yy + h * 0.24, (zf + zb) / 2);
    g.strokeStyle = 'rgb(118,96,62)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.quadraticCurveTo(m[0], m[1], e[0], e[1]);
    g.stroke();
    for (const [px, py] of [a, e]) ell(g, 'rgb(60,46,28)', px, py, 1, 1);
  }
}
// Its lid off: the dark inside, bottle necks or pipe ends standing in it, straw packed up over them and over its front edge.
function openTop(g, { y, w, h, L, T, zf, zb, seed, r }) {
  fillPts(g, '#120c07', topQ(L + 2, L + w - 2, T, zf + 1, zb - 1));
  const n = 2 + Math.floor(r() * 2);
  const necks = h2(seed, 12) < 0.5;
  for (let k = 0; k < n; k++) {
    const [bx, by] = Pz(L + 6 + ((w - 12) * (k + 0.5)) / n, T, zb - 3 - r() * 4);
    if (necks) {
      g.fillStyle = 'rgb(40,58,44)';
      g.fillRect(bx - 1.4, by - 7, 2.8, 7);
      g.fillStyle = 'rgba(200,230,200,.25)';
      g.fillRect(bx - 1, by - 6.5, 0.8, 5);
      g.fillStyle = rgb(BRS[1]);
      g.fillRect(bx - 1.6, by - 8.2, 3.2, 1.5);
    } else {
      g.fillStyle = rgb(CI[2]);
      g.fillRect(bx - 2.6, by - 5, 5.2, 5);
      ell(g, rgb(CI[3]), bx, by - 5, 2.6, 2.6);
      ell(g, '#0a0a0b', bx, by - 5, 1.4, 1.4);
    }
  }
  const straw = [[150, 120, 66], [124, 98, 52], [176, 146, 86]];
  for (let k = 0; k < 30; k++) {
    const [sx, sy] = Pz(L + 1 + (w - 2) * r(), T, zf + 0.5 + (zb - zf - 1) * r());
    const a = -Math.PI / 2 + (r() - 0.5) * 2.4;
    const l = 2 + r() * 4;
    seg(g, rgb(straw[k % 3]), 0.6, [[sx, sy + 0.5], [sx + Math.cos(a) * l, sy + Math.sin(a) * l]]);
  }
  for (let k = 0; k < 6; k++) {
    const [px, py] = Pz(L + 3 + r() * (w - 6), T, zf);
    seg(g, rgb(straw[k % 3]), 0.6, [[px, py - 1], [px + (r() - 0.5) * 3, py + 2 + r() * Math.min(5, h * 0.3)]]);
  }
}
// Plywood, two steel straps round it crimped, a paper tag tacked on.
function banded(g, { x, y, w, h, L, R, T, zf, zb, seed, r }) {
  const c = blend([118, 90, 56], [146, 116, 76], h2(seed, 1));
  const straps = w > 22 ? [x - w * 0.3, x + w * 0.3] : [x];
  block(g, L, R, T, y, zf, zb, c, () => {
    g.fillStyle = vgrad(g, T, y, [[0, rgb(blend(c, LIT, 0.1))], [1, darker(c, 0.3)]]);
    g.fillRect(L, T, w, h);
    // The ply's grain: long soft waves.
    g.strokeStyle = 'rgba(60,36,16,.18)';
    g.lineWidth = 0.6;
    for (let k = 0; k < 3; k++) {
      const gy = T + h * (0.2 + 0.28 * k + r() * 0.08);
      g.beginPath();
      g.moveTo(L, gy);
      g.bezierCurveTo(L + w * 0.3, gy - 2 + r() * 4, L + w * 0.7, gy - 2 + r() * 4, R, gy + r() * 2 - 1);
      g.stroke();
    }
    g.strokeStyle = darker(c, 0.35);
    g.lineWidth = 0.8;
    g.strokeRect(L + 0.4, T + 0.4, w - 0.8, h - 0.8);
    if (w > 22 && h > 14) {
      const tw = Math.min(12, w * 0.3);
      const th = Math.min(9, h * 0.34);
      const tx = x - tw / 2;
      const ty = T + h * 0.28;
      g.fillStyle = 'rgba(214,200,168,.82)';
      g.fillRect(tx, ty, tw, th);
      g.fillStyle = 'rgba(40,30,20,.5)';
      g.fillRect(tx + 1.5, ty + 2, tw * 0.7, 0.7);
      g.fillRect(tx + 1.5, ty + 4.2, tw * 0.5, 0.7);
      if (th > 7) g.fillRect(tx + 1.5, ty + 6.2, tw * 0.6, 0.7);
    } else if (h > 12) upArrows(g, x, T + h * 0.5, 3.5, 'rgba(30,18,8,.4)');
    for (const sx of straps) {
      g.fillStyle = rgb(ST[1]);
      g.fillRect(sx - 1.2, T, 2.4, h);
      g.fillStyle = 'rgba(230,225,215,.2)';
      g.fillRect(sx - 1.2, T, 0.7, h);
      g.fillStyle = rgb(ST[3]);
      g.fillRect(sx - 1.8, T + h * 0.62, 3.6, 2.6);
    }
  });
  for (const sx of straps) fillPts(g, rgb(ST[1]), topQ(sx - 1.2, sx + 1.2, T, zf, zb));
}
// A steel case: its lid's line round it, two latches over it, a pressed panel, a lot number, a folding handle on the lid.
function steelCase(g, { x, y, w, h, L, R, T, zf, zb, seed }) {
  const c = pick(STEELS, seed, 5);
  const lid = T + Math.max(4, h * 0.3);
  block(g, L, R, T, y, zf, zb, c, () => {
    g.fillStyle = vgrad(g, T, y, [[0, rgb(blend(c, LIT, 0.16))], [0.5, rgb(c)], [1, darker(c, 0.4)]]);
    g.fillRect(L, T, w, h);
    seg(g, darker(c, 0.6), 1, [[L, lid], [R, lid]]);
    seg(g, 'rgba(255,240,214,.16)', 0.6, [[L, lid + 1], [R, lid + 1]]);
    if (h > 14 && w > 20) {
      seg(g, 'rgba(255,240,214,.14)', 0.7, [[L + 3, y - 3], [L + 3, lid + 3], [R - 3, lid + 3]]);
      seg(g, 'rgba(0,0,0,.35)', 0.7, [[R - 3, lid + 3], [R - 3, y - 3], [L + 3, y - 3]]);
    }
    if (w > 20 && h > 12) stencil(g, x, (lid + y) / 2 + 0.5, Math.max(4.5, Math.min(7, (y - lid) * 0.4)), pick(CODES, seed, 6), 'rgba(236,222,186,.34)');
    for (const lx of w > 18 ? [L + w * 0.22, R - w * 0.22] : [x]) {
      g.fillStyle = rgb(ST[0]);
      g.fillRect(lx - 2, lid - 2.5, 4, 5);
      g.fillStyle = rgb(ST[3]);
      g.fillRect(lx - 1.2, lid - 1.8, 2.4, 1.2);
      ell(g, rgb(BRS[2]), lx, lid + 1.2, 0.7, 0.7);
    }
    g.fillStyle = darker(c, 0.6);
    for (const [cx, cy] of [[L, T], [R - 2, T], [L, y - 2], [R - 2, y - 2]]) g.fillRect(cx, cy, 2, 2);
  }, [lid]);
  if (w > 14) {
    const zm = (zf + zb) / 2;
    const pts = [Pz(x - 5, T, zm), Pz(x - 5, T - 2.2, zm), Pz(x + 5, T - 2.2, zm), Pz(x + 5, T, zm)];
    seg(g, rgb(ST[0]), 1.8, pts);
    seg(g, 'rgba(230,224,210,.3)', 0.6, [pts[1], pts[2]]);
  }
}
// A carton: soft corners, maybe a dent, printed arrows, a goblet or a number, a label, the tape over its flaps carried down the front.
function carton(g, { x, y, w, h, L, R, T, zf, zb, seed, r }) {
  const c = blend([124, 94, 60], [146, 114, 76], h2(seed, 1));
  const tape = 'rgba(196,168,118,.6)';
  const ink = 'rgba(30,18,8,.45)';
  block(g, L, R, T, y, zf, zb, c, () => {
    g.fillStyle = vgrad(g, T, y, [[0, rgb(blend(c, LIT, 0.08))], [1, darker(c, 0.28)]]);
    g.fillRect(L, T, w, h);
    g.fillStyle = 'rgba(0,0,0,.14)';
    g.fillRect(L, T, 1.4, h);
    g.fillRect(R - 1.4, T, 1.4, h);
    if (h2(seed, 13) < 0.5) ell(g, 'rgba(0,0,0,.13)', L + w * (0.25 + r() * 0.5), T + h * (0.45 + r() * 0.3), 3, 2);
    const m = h2(seed, 9);
    const s = Math.min(4, h * 0.17);
    if (h > 12 && w > 14) {
      if (m < 0.4) upArrows(g, L + s + 3, T + h * 0.55, s, ink);
      else if (m < 0.7) glassMark(g, L + s + 2, T + h * 0.55, s, ink);
      else stencil(g, L + w * 0.28, T + h * 0.6, Math.max(4.5, s * 1.4), pick(CODES, seed, 6), ink);
    }
    if (w > 18 && h > 12) {
      const lw = w * 0.3;
      const lh = Math.min(7, h * 0.3);
      g.fillStyle = 'rgba(222,214,196,.8)';
      g.fillRect(R - lw - 3, y - lh - 3, lw, lh);
      g.fillStyle = 'rgba(40,30,20,.45)';
      g.fillRect(R - lw - 1.5, y - lh - 1.5, lw * 0.7, 0.6);
      g.fillRect(R - lw - 1.5, y - lh + 1, lw * 0.5, 0.6);
    }
    g.fillStyle = tape;
    g.fillRect(x - 2.5, T, 5, Math.min(h * 0.35, 8));
  });
  fillPts(g, tape, topQ(x - 2.5, x + 2.5, T, zf, zb));
  seg(g, 'rgba(30,18,8,.35)', 0.6, [Pz(x, T, zf), Pz(x, T, zb)]);
}
// Small things on a shelf, drawn on its middle plane: jars, a lantern, a bundle of rods.
function jars(g, x, y, n, seed) {
  for (let k = 0; k < n; k++) {
    const jx = x + 4 + k * 8;
    const h = 9 + h2(seed, k) * 4;
    const fill = pick([[92, 70, 34], [54, 62, 40], [70, 40, 30], [110, 96, 70]], seed, k + 30);
    g.fillStyle = rgb(blend(fill, [0, 0, 0], 0.2));
    g.beginPath();
    g.roundRect(jx - 3.2, y - h, 6.4, h, 1.5);
    g.fill();
    g.fillStyle = 'rgba(180,200,190,.14)';
    g.fillRect(jx - 3.2, y - h, 6.4, h * 0.28);
    g.fillStyle = 'rgba(255,250,235,.3)';
    g.fillRect(jx - 2.2, y - h + 1.5, 0.8, h - 3);
    g.fillStyle = rgb(BRS[1]);
    g.fillRect(jx - 3, y - h - 1.6, 6, 1.8);
  }
}
function lantern(g, x, y) {
  WB.foot(g, x, y, 10);
  g.fillStyle = rgb(ST[1]);
  g.fillRect(x - 4.5, y - 2.5, 9, 2.5);
  ell(g, 'rgba(120,96,60,.6)', x, y - 8, 3.6, 5.4);
  ell(g, 'rgba(255,236,200,.22)', x - 1.4, y - 9, 0.9, 3);
  for (const dx of [-3.8, 0, 3.8]) seg(g, rgb(ST[0]), 0.8, [[x + dx, y - 3], [x + dx * 0.8, y - 13]]);
  fillPts(g, rgb(ST[2]), [[x - 3.4, y - 13], [x + 3.4, y - 13], [x + 1.5, y - 16], [x - 1.5, y - 16]]);
  g.strokeStyle = rgb(ST[2]);
  g.lineWidth = 0.8;
  g.beginPath();
  g.arc(x, y - 16, 3.6, Math.PI, TAU);
  g.stroke();
}
function rods(g, x, y, w) {
  WB.foot(g, x + w / 2, y, w);
  // Three rows, fewer up top, round bars lying on each other, their cut ends bright; wired twice, the wire round the bundle.
  [3, 2, 1].forEach((n, k) => {
    for (let i = 0; i < n; i++) {
      const ry = y - 2.4 - k * 4.2;
      const a = x + k * 3 + i;
      const b = x + w - k * 2.5 - i * 1.5;
      g.fillStyle = vgrad(g, ry - 2.4, ry + 2.4, [[0, rgb(ST[4])], [0.35, rgb(ST[3])], [1, rgb(ST[0])]]);
      g.fillRect(a, ry - 2.2, b - a, 4.4);
      ell(g, rgb(ST[2]), b, ry, 1.5, 2.2);
      ell(g, 'rgba(255,240,214,.35)', b + 0.3, ry - 0.5, 0.8, 1.2);
    }
  });
  for (const t of [0.3, 0.7]) {
    const wx = x + w * t;
    g.strokeStyle = '#141416';
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(wx, y - 7, 1.6, 7, 0, 0, TAU);
    g.stroke();
  }
}
// A jerry can on the floor, broadside: its pressed X, three handles over the top, the spout capped.
function jerry(g, x, y, c, zf, zb) {
  const h = 17;
  shade(g, x - 6, x + 6, zf, zb, 0.5);
  block(g, x - 6, x + 6, y - h, y, zf, zb, c, () => {
    g.fillStyle = vgrad(g, y - h, y, [[0, rgb(blend(c, LIT, 0.16))], [1, darker(c, 0.4)]]);
    g.fillRect(x - 6, y - h, 12, h);
    seg(g, darker(c, 0.45), 1.1, [[x - 4, y - h + 4], [x + 4, y - 3]]);
    seg(g, darker(c, 0.45), 1.1, [[x + 4, y - h + 4], [x - 4, y - 3]]);
    seg(g, 'rgba(255,236,206,.14)', 0.6, [[x - 4, y - h + 3.3], [x + 4, y - 3.7]]);
    g.strokeStyle = darker(c, 0.5);
    g.lineWidth = 0.8;
    g.strokeRect(x - 5, y - h + 1.5, 10, h - 3);
  });
  for (const dx of [-3.5, 0, 3.5]) seg(g, darker(c, 0.2), 1.2, [Pz(x + dx, y - h, zf + 1), Pz(x + dx, y - h - 2.5, (zf + zb) / 2), Pz(x + dx, y - h, zb - 1)]);
  const [sx, sy] = Pz(x - 4.5, y - h, zf + 1);
  g.fillStyle = darker(c, 0.3);
  g.fillRect(sx - 1.5, sy - 3, 3, 3);
}

// ---------- On the wall ----------
// A pegboard of his hand tools, each on its painted outline; the saw's outline is empty.
function pegboard(g, x, y, w, h) {
  const L = x - w / 2;
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(L + 2, y + 3, w, h);
  g.fillStyle = vgrad(g, y, y + h, [[0, 'rgb(92,74,52)'], [1, 'rgb(68,52,36)']]);
  g.fillRect(L, y, w, h);
  g.fillStyle = 'rgba(20,12,6,.5)';
  for (let px = L + 5; px < L + w - 3; px += 5) for (let py = y + 5; py < y + h - 3; py += 5) g.fillRect(px, py, 0.9, 0.9);
  g.strokeStyle = rgb(OAK[0]);
  g.lineWidth = 2;
  g.strokeRect(L + 1, y + 1, w - 2, h - 2);
  const line = 'rgba(222,206,170,.32)';
  // Hammer.
  seg(g, line, 3.4, [[L + 12, y + 13], [L + 12, y + 42]]);
  seg(g, rgb(OAK[2]), 2, [[L + 12, y + 13], [L + 12, y + 42]]);
  g.fillStyle = rgb(ST[3]);
  g.fillRect(L + 6, y + 9, 12, 4.5);
  // Wrenches, big and small.
  for (const [wx, len] of [[L + 24, 32], [L + 31, 24]]) {
    seg(g, line, 3.4, [[wx, y + 12], [wx, y + 12 + len]]);
    seg(g, rgb(ST[3]), 2, [[wx, y + 12], [wx, y + 12 + len]]);
    ell(g, rgb(ST[3]), wx, y + 10, 3, 3);
    g.fillStyle = rgb([68, 52, 36]);
    g.fillRect(wx - 1, y + 6.5, 2, 3.5);
  }
  // The saw's outline, the saw gone.
  g.strokeStyle = line;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(L + 40, y + 12);
  g.lineTo(L + 64, y + 14);
  g.lineTo(L + 64, y + 22);
  g.lineTo(L + 40, y + 30);
  g.closePath();
  g.stroke();
  g.strokeRect(L + 34, y + 10, 6, 21);
  // Pliers.
  seg(g, rgb(ST[2]), 1.6, [[L + 70, y + 12], [L + 74, y + 40]]);
  seg(g, rgb(ST[2]), 1.6, [[L + 76, y + 12], [L + 72, y + 40]]);
  ell(g, rgb(ST[3]), L + 73, y + 20, 1.4, 1.4);
  // Screwdrivers, a square.
  [[96, 48, 36], [60, 72, 50], [112, 92, 50]].forEach((c, k) => {
    const sx = L + 10 + k * 6;
    seg(g, rgb(ST[3]), 1, [[sx, y + 50], [sx, y + 64]]);
    g.fillStyle = rgb(c);
    g.fillRect(sx - 1.5, y + 50, 3, 6);
  });
  seg(g, rgb(ST[3]), 2, [[L + 38, y + 50], [L + 38, y + 66], [L + 60, y + 66]]);
  // A tape measure on its hook.
  ell(g, rgb([112, 92, 50]), L + 72, y + 58, 5, 5);
  ell(g, rgb(ST[1]), L + 72, y + 58, 1.6, 1.6);
}
function clock(g, x, y) {
  ell(g, 'rgba(0,0,0,.4)', x + 1.5, y + 2, 12, 12);
  ell(g, rgb(ST[2]), x, y, 12, 12);
  ell(g, 'rgb(196,186,160)', x, y, 9.8, 9.8);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU;
    seg(g, 'rgba(30,24,16,.7)', k % 3 ? 0.5 : 1, [[x + Math.cos(a) * 7.6, y + Math.sin(a) * 7.6], [x + Math.cos(a) * 9, y + Math.sin(a) * 9]]);
  }
  // Stopped with his lights.
  seg(g, '#1a1410', 1.3, [[x, y], [x + Math.cos(-0.35) * 5, y + Math.sin(-0.35) * 5]]);
  seg(g, '#1a1410', 0.8, [[x, y], [x + Math.cos(-2.3) * 8, y + Math.sin(-2.3) * 8]]);
  ell(g, rgb(ST[0]), x, y, 1, 1);
  ell(g, 'rgba(255,255,255,.12)', x - 3, y - 4, 4, 2);
}
// His work coat on a peg: shoulders, sleeves down its sides, buttons, a pocket, folds.
function coat(g, x, y) {
  const c = [56, 54, 46];
  fillPts(g, 'rgba(0,0,0,.3)', [[x - 7, y + 4], [x + 11, y + 4], [x + 13, y + 40], [x - 7, y + 40]]);
  g.fillStyle = hgrad(g, x - 10, x + 10, [[0, rgb(blend(c, LIT, 0.14))], [0.5, rgb(c)], [1, darker(c, 0.4)]]);
  g.beginPath();
  g.moveTo(x - 2, y + 1);
  g.lineTo(x + 2, y + 1);
  g.lineTo(x + 9, y + 6);
  g.lineTo(x + 10, y + 36);
  g.quadraticCurveTo(x, y + 39, x - 10, y + 36);
  g.lineTo(x - 9, y + 6);
  g.closePath();
  g.fill();
  for (const s of [-1, 1]) fillPts(g, darker(c, s > 0 ? 0.45 : 0.2), [[x + s * 7, y + 6], [x + s * 10, y + 7], [x + s * 11, y + 30], [x + s * 8, y + 31]]);
  fillPts(g, darker(c, 0.5), [[x - 4, y + 2], [x + 4, y + 2], [x, y + 12]]);
  seg(g, 'rgba(0,0,0,.35)', 0.8, [[x, y + 12], [x + 0.5, y + 37]]);
  for (let k = 0; k < 3; k++) ell(g, rgb(BRS[1]), x - 1.5, y + 15 + k * 7, 0.8, 0.8);
  seg(g, 'rgba(0,0,0,.3)', 0.8, [[x + 2.5, y + 24], [x + 6.5, y + 24]]);
  ell(g, rgb(OAK[2]), x, y, 1.8, 1.8);
}
// A leather apron by its neck strap, scorched.
function apron(g, x, y) {
  const c = [94, 60, 36];
  seg(g, darker(c, 0.3), 1, [[x, y], [x - 5, y + 8]]);
  seg(g, darker(c, 0.3), 1, [[x, y], [x + 5, y + 8]]);
  fillPts(g, 'rgba(0,0,0,.3)', [[x - 4, y + 10], [x + 8, y + 10], [x + 10, y + 40], [x - 6, y + 40]]);
  g.fillStyle = hgrad(g, x - 8, x + 8, [[0, rgb(blend(c, LIT, 0.12))], [1, darker(c, 0.35)]]);
  g.beginPath();
  g.moveTo(x - 5, y + 8);
  g.lineTo(x + 5, y + 8);
  g.lineTo(x + 6, y + 16);
  g.lineTo(x + 8, y + 38);
  g.lineTo(x - 8, y + 38);
  g.lineTo(x - 6, y + 16);
  g.closePath();
  g.fill();
  seg(g, darker(c, 0.3), 1, [[x - 6, y + 16], [x - 10, y + 26]]);
  ell(g, 'rgba(20,10,4,.4)', x + 2, y + 27, 2, 1.4);
  ell(g, 'rgba(20,10,4,.3)', x - 3, y + 33, 1.4, 1);
  ell(g, rgb(OAK[2]), x, y, 1.8, 1.8);
}
// A coil of rope hung on a hook, its tail down.
function ropeCoil(g, x, y) {
  const c = 'rgb(118,96,62)';
  ell(g, 'rgba(0,0,0,.3)', x + 2, y + 16, 9, 12);
  g.lineWidth = 1.6;
  for (let k = 0; k < 4; k++) {
    g.strokeStyle = k % 2 ? c : 'rgb(96,78,50)';
    g.beginPath();
    g.ellipse(x + k * 0.6 - 1, y + 14, 8 - k * 0.4, 11, 0.06, 0, TAU);
    g.stroke();
  }
  seg(g, c, 1.4, [[x + 6, y + 22], [x + 7, y + 32], [x + 5, y + 36]]);
  seg(g, rgb(ST[3]), 1.4, [[x, y - 1], [x, y + 3], [x - 2, y + 4]]);
}
// The room's own fuse box, its conduit up into the ceiling, its lever up, a cable down the wall.
function fuseBox(g, x, y) {
  g.fillStyle = hgrad(g, x - 2, x + 2, [[0, rgb(ST[3])], [1, rgb(ST[0])]]);
  g.fillRect(x - 2, CEIL, 4, y - CEIL);
  for (let cy = CEIL + 24; cy < y - 6; cy += 30) {
    g.fillStyle = rgb(ST[1]);
    g.fillRect(x - 3.5, cy, 7, 2.5);
  }
  g.strokeStyle = '#0d0d0f';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(x - 4, y + 30);
  g.bezierCurveTo(x - 6, y + 60, x - 2, y + 100, x - 8, 420);
  g.stroke();
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(x - 9, y + 3, 22, 30);
  g.fillStyle = vgrad(g, y, y + 30, [[0, rgb(ST[3])], [1, rgb(ST[1])]]);
  g.fillRect(x - 11, y, 22, 30);
  g.strokeStyle = 'rgba(0,0,0,.45)';
  g.lineWidth = 0.7;
  g.strokeRect(x - 9, y + 2, 18, 26);
  seg(g, 'rgba(255,240,214,.18)', 0.6, [[x - 11, y + 0.4], [x + 11, y + 0.4]]);
  g.fillStyle = 'rgba(214,200,168,.6)';
  g.fillRect(x - 5, y + 6, 10, 5);
  seg(g, rgb(ST[2]), 1.6, [[x + 11, y + 16], [x + 16, y + 8]]);
  ell(g, 'rgb(118,34,26)', x + 16, y + 8, 1.8, 1.8);
}
// A sheet pinned to the wall: a list in pencil, its corner curled.
function sheet(g, x, y) {
  fillPts(g, 'rgba(0,0,0,.3)', [[x + 1, y + 2], [x + 15, y + 2], [x + 15, y + 22], [x + 1, y + 22]]);
  fillPts(g, 'rgba(212,200,172,.75)', [[x, y], [x + 14, y], [x + 14, y + 16], [x + 10, y + 20], [x, y + 20]]);
  fillPts(g, 'rgba(160,148,120,.8)', [[x + 14, y + 16], [x + 10, y + 20], [x + 10.5, y + 16.5]]);
  g.fillStyle = 'rgba(40,30,20,.5)';
  for (let k = 0; k < 5; k++) g.fillRect(x + 2, y + 4 + k * 3, 6 + ((k * 5) % 5), 0.6);
  ell(g, 'rgb(118,34,26)', x + 7, y + 1.5, 1, 1);
}

// ---------- On the floor, where you walk ----------
// A sheet of paper, straw blown from the open crate, a crowbar, a few nails: flat on the floor's top.
function litter(g) {
  const flat = (cx, cz, w, d, a, fill) => {
    const c = Math.cos(a);
    const s = Math.sin(a);
    fillPts(g, fill, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => Pz(cx + (u * w * c - v * d * s) / 2, 420, cz + (u * w * s + v * d * c) / 2)));
  };
  flat(-1222, -7, 11, 8, 0.4, 'rgba(206,194,166,.6)');
  flat(-1204, -11, 9, 7, -0.3, 'rgba(206,194,166,.5)');
  const r = seeded(77);
  const straw = ['rgb(150,120,66)', 'rgb(124,98,52)', 'rgb(176,146,86)'];
  for (let k = 0; k < 18; k++) {
    const x = -630 + r() * 70;
    const z = -6 + r() * 8;
    const a = r() * Math.PI;
    seg(g, straw[k % 3], 0.6, [Pz(x, 419.6, z), Pz(x + Math.cos(a) * 4, 419.6, z + Math.sin(a) * 3)]);
  }
  seg(g, 'rgb(104,40,30)', 1.6, [Pz(-992, 419.4, -9), Pz(-960, 419.4, -6)]);
  seg(g, 'rgb(104,40,30)', 1.6, [Pz(-992, 419.4, -9), Pz(-995, 419.4, -12), Pz(-993, 418, -13)]);
  seg(g, 'rgba(255,220,200,.18)', 0.6, [Pz(-990, 418.8, -9), Pz(-962, 418.8, -6.2)]);
  for (let k = 0; k < 5; k++) {
    const x = -720 + r() * 30;
    const z = -8 + r() * 6;
    seg(g, rgb(ST[3]), 0.7, [Pz(x, 419.6, z), Pz(x + 2.5, 419.6, z + (r() - 0.5) * 2)]);
  }
}
// A small moulding flask on the rack: a ribbed iron box in depth.
function flask(g, x, y, w, zf, zb) {
  const h = 14;
  block(g, x - w / 2, x + w / 2, y - h, y, zf, zb, CI[2], () => {
    g.fillStyle = vgrad(g, y - h, y, [[0, rgb(CI[3])], [1, rgb(CI[1])]]);
    g.fillRect(x - w / 2, y - h, w, h);
    for (let bx = x - w / 2 + 4; bx < x + w / 2 - 2; bx += 5) {
      g.fillStyle = 'rgba(255,236,206,.1)';
      g.fillRect(bx, y - h + 2, 1, h - 4);
    }
    ell(g, rgb(CI[0]), x + w / 2 - 3, y - h / 2, 2, 2);
  });
}
// An oil drum standing at depth z: a cylinder, ribbed twice round its front, its lid with a bung.
function drum(g, x, y, c, z = 9) {
  const r = 11;
  const h = 31;
  shade(g, x - r, x + r, z - r, z + r, 0.55);
  cylinder(g, x, y, z, h, () => r, c);
  for (const ry of [y - h * 0.33, y - h * 0.66]) {
    seg(g, 'rgba(0,0,0,.4)', 1.4, ring(x, ry + 0.8, z, r, Math.PI, TAU));
    seg(g, 'rgba(255,236,206,.18)', 0.8, ring(x, ry - 0.6, z, r, Math.PI, TAU));
  }
  fillRing(g, ring(x, y - h, z, r), darker(c, 0.3));
  fillRing(g, ring(x, y - h, z, r - 1.4), rgb(blend(c, LIT, 0.12)));
  fillRing(g, ring(x + 4, y - h, z + 3, 1.8, 0, TAU, 10), darker(c, 0.5));
}
// Sand sacks piled on the floor: a row at the back, one in front, two on top; rounded lumps, each in its own depth.
function sacks(g, x, y) {
  shade(g, x - 30, x + 30, FZ, BZ, 0.55);
  const lump = (dx, dy, w, h, z) => onPlane(g, EYE, z, () => {
    const cx = x + dx;
    const cy = y + dy - h / 2;
    ell(g, rgb(blend(SAND[1], [0, 0, 0], 0.25)), cx + 0.8, cy + 1, w * 0.55, h * 0.55);
    ell(g, rgb(blend(SAND[2], [150, 130, 100], 0.25)), cx, cy, w * 0.52, h * 0.5);
    ell(g, 'rgba(255,240,214,.14)', cx - w * 0.15, cy - h * 0.2, w * 0.26, h * 0.18);
  });
  for (const dx of [-18, 0, 18]) lump(dx, 0, 17, 12, 12);
  for (const dx of [-10, 9]) lump(dx, 0, 18, 13, 5);
  for (const dx of [-9, 9]) lump(dx, -11, 17, 11, 8);
}
// A broom leaning on the wall, its head on the floor.
function broom(g, x, y) {
  seg(g, rgb(OAK[2]), 1.8, [Pz(x, y - 2, 12), Pz(x + 12, y - 52, WB.WZ - 1)]);
  onPlane(g, EYE, 12, () => fillPts(g, rgb(blend(SAND[2], OAK[1], 0.5)), [[x - 8, y], [x + 7, y], [x + 4, y - 9], [x - 3, y - 9]]));
}
// ---------- Past the blockade (Dec 9): Chapter 2's, seen and never reached ----------
// Adrian's: the room runs on to the left, a blockade like a shelf, the room past it in sight, no way there; Parker's been through (his
// pick of three, "his way in"). Mine, unseen by him: a round hole cut through the ceiling slab, its plug fallen and broken under it, a
// knotted rope from the hole to the floor, a lantern left lit on a crate, a coal sack split and boot prints through the dust, on left
// into the dark. Nobody there.
const flatOval = (g, cx, cz, w, d, fill) =>
  fillPts(g, fill, Array.from({ length: 12 }, (_, i) => Pz(cx + (Math.cos((i / 12) * TAU) * w) / 2, 419.6, cz + (Math.sin((i / 12) * TAU) * d) / 2)));
function beyond(g) {
  const CON = [78, 76, 72];
  const r = seeded(1931);
  // On the floor first. The coal run out of the split sack across the floor, under the rope.
  fillPts(g, 'rgba(14,12,11,.78)', [[-1990, -2], [-1966, -9], [-1934, -8], [-1906, -3], [-1912, 6], [-1948, 11], [-1984, 9]].map(([x, z]) => Pz(x, 419.6, z)));
  for (let k = 0; k < 26; k++) {
    const [lx, ly] = Pz(-1984 + r() * 70, 419, -7 + r() * 16);
    ell(g, k % 3 ? '#151312' : '#2a2724', lx, ly, 1.2 + r() * 1.8, 0.9 + r() * 1.1);
  }
  // His boot prints out of the dust, two by two, on left past everything standing, fading as the dust wears off his soles.
  for (let k = 0; k < 12; k++) {
    const px = -2004 - k * 22;
    const pz = -5 + (k % 2 ? 2.5 : -2.5);
    const a = 0.62 * (1 - k / 12);
    flatOval(g, px, pz, 8.5, 3.2, `rgba(16,14,12,${a})`);
    flatOval(g, px + 7, pz, 3.6, 2.8, `rgba(16,14,12,${a})`);
  }
  for (let k = 0; k < 9; k++) {
    const [cx, cy] = Pz(-1940 + r() * 70, 419.4, -9 + r() * 14);
    ell(g, rgb(blend(CON, [0, 0, 0], r() * 0.4)), cx, cy, 1 + r() * 1.6, 0.8 + r());
  }
  // Then what stands, left to right: a rack of old stock on the back wall, two drums, a stack, the split sack.
  rack(g, -2330, -2130, 73);
  drum(g, -2096, 420, [60, 64, 70], 12);
  drum(g, -2070, 420, [92, 40, 34], 10);
  stack(g, -2010, 420, 97, false, ['case', 'slat', 'carton']);
  const sx = -1952;
  onPlane(g, EYE, 12, () => {
    ell(g, 'rgb(54,46,36)', sx, 410, 17, 10);
    ell(g, 'rgb(78,66,50)', sx - 2, 407, 14, 7.5);
    ell(g, '#121110', sx + 12, 412, 6, 5);
    seg(g, 'rgba(255,236,206,.14)', 0.8, [[sx - 14, 403], [sx + 2, 400]]);
  });
  // The plug out of the slab: in two on the floor under the hole.
  for (const [x0, x1, h, zf, zb] of [[-1932, -1906, 15, -3, 9], [-1902, -1884, 11, -7, 3]]) {
    shade(g, x0, x1, zf, zb, 0.5);
    block(g, x0, x1, 420 - h, 420, zf, zb, CON, () => {
      g.fillStyle = vgrad(g, 420 - h, 420, [[0, rgb(blend(CON, LIT, 0.12))], [1, darker(CON, 0.35)]]);
      g.fillRect(x0, 420 - h, x1 - x0, h);
      seg(g, 'rgba(0,0,0,.35)', 0.8, [[x0 + 4, 420 - h + 3], [x0 + 9, 420 - h / 2], [x0 + 6, 418]]);
    });
  }
  // The rope: from the hole to the floor, knotted every arm's length, its tail coiled loose at the foot.
  onPlane(g, EYE, HOLE_Z, () => {
    rope(g, CEIL, 414);
    g.strokeStyle = 'rgb(118,96,62)';
    g.lineWidth = 2.6;
    for (const [dx, rx] of [[2, 13], [8, 10], [-3, 9]]) {
      g.beginPath();
      g.ellipse(HOLE_X + 5 + dx, 416, rx, 3.4, 0, 0, TAU);
      g.stroke();
    }
  });
  // His lantern on a crate by the blockade, left burning (its flame is live, drawStoreOver).
  crate(g, LANTERN[0], 420, 28, 24, 503, 2, 12, 'slat');
  onPlane(g, EYE, LANTERN_Z, () => {
    lantern(g, LANTERN[0], LANTERN[1]);
    ell(g, 'rgba(255,196,120,.55)', LANTERN[0], LANTERN[1] - 8, 3.2, 4.8);
  });
}
// The blockade: a heavy rack stood across the room, wedged from the floor into the ceiling slab, crammed with stock; boards nailed
// across its end. The hidden wall just right of it (the road's `blocks`) is what stops you; this is what you see.
function blockade(g) {
  // Seen from its own vanishing point a little right of it, as the trolley is: through the hall's, ~2200 right, its end sheared into a
  // slab some 270 wide (Dec 9, the end wall's fault too).
  EYE = BK1 + 360;
  const a = BK0;
  const b = BK1;
  const zf = -DZ + 1;
  const zb = WB.WZ - 1;
  const top = CEIL;
  const levels = [360, 290, 222, 156];
  const r = seeded(1667);
  const post = (x) => {
    g.fillStyle = hgrad(g, x - 4, x + 4, [[0, rgb(ST[0])], [0.4, rgb(ST[3])], [1, rgb(ST[1])]]);
    g.fillRect(x - 4, top, 8, 420 - top);
    for (let y = top + 6; y < 418; y += 9) ell(g, 'rgba(0,0,0,.5)', x, y, 1, 1.5);
  };
  shade(g, a - 8, b + 8, zf, zb, 0.65);
  onPlane(g, EYE, zb, () => [a, b].forEach(post));
  for (let y = 414, k = 0; y > top + 14; y -= 34, k++) seg(g, rgb(ST[1]), 1.6, [Pz(b, y, k % 2 ? zf : zb), Pz(b, y - 34, k % 2 ? zb : zf)]);
  // Under the bottom shelf, then on each: what was there pushed in tight, to the shelf above.
  const fill = (y0, room) => {
    const k = r();
    const s = 1 + Math.round(r() * 999);
    if (k < 0.7) crate(g, (a + b) / 2 + (r() - 0.5) * 4, y0, b - a - 8 - r() * 8, room - 4 - r() * 10, s, zf + 1, zb - 1);
    else {
      crate(g, a + 18, y0, 30, room * 0.55, s, zf + 1, zb - 1);
      crate(g, b - 16, y0, 24, room * 0.75, s + 1, zf + 2, zb - 2, 'case');
    }
  };
  fill(420, 420 - levels[0] - 7);
  levels.forEach((y, i) => {
    fillPts(g, rgb(blend(ST[2], [120, 70, 36], 0.25)), [Pz(a - 3, y, zf), Pz(b + 3, y, zf), Pz(b + 3, y, zb), Pz(a - 3, y, zb)]);
    const next = levels[i + 1] ?? top;
    if (y - next > 30) fill(y, y - next - 7);
    onPlane(g, EYE, zf, () => {
      g.fillStyle = vgrad(g, y, y + 7, [[0, rgb(blend(ST[3], [150, 96, 52], 0.35))], [0.3, rgb(blend(ST[2], [120, 70, 36], 0.3))], [1, rgb(ST[0])]]);
      g.fillRect(a - 3, y, b - a + 6, 7);
    });
    fillPts(g, rgb(ST[0]), [Pz(b + 3, y, zf), Pz(b + 3, y, zb), Pz(b + 3, y + 7, zb), Pz(b + 3, y + 7, zf)]);
  });
  onPlane(g, EYE, zf, () => [a, b].forEach(post));
  // Boards nailed across its end, post to post, each at its own slant: shut.
  for (const [y, dy] of [[392, -5], [318, 4], [250, -3], [186, 5]]) {
    const x = b + 4;
    const q = [Pz(x, y, zf - 1), Pz(x, y + dy, zb + 1), Pz(x, y + dy + 9, zb + 1), Pz(x, y + 9, zf - 1)];
    fillPts(g, rgb(blend(OAK[1], [0, 0, 0], 0.15)), q);
    seg(g, 'rgba(255,236,206,.2)', 0.8, [q[0], q[1]]);
    seg(g, 'rgba(0,0,0,.4)', 0.8, [q[3], q[2]]);
    for (const p of [Pz(x, y + 4.5, zf + 1), Pz(x, y + dy + 4.5, zb - 1)]) ell(g, rgb(ST[4]), p[0], p[1], 0.9, 0.9);
  }
  // And two across its face, post to post, crossed: nobody goes through.
  onPlane(g, EYE, zf - 1, () => {
    for (const [ya, yb] of [[402, 262], [266, 396]]) {
      const ang = Math.atan2(yb - ya, b - a + 12);
      const len = Math.hypot(b - a + 12, yb - ya);
      g.save();
      g.translate(a - 6, ya);
      g.rotate(ang);
      g.fillStyle = 'rgba(0,0,0,.35)';
      g.fillRect(0, 3, len, 9);
      g.fillStyle = vgrad(g, -4.5, 4.5, [[0, rgb(blend(OAK[2], LIT, 0.1))], [1, rgb(blend(OAK[1], [0, 0, 0], 0.25))]]);
      g.fillRect(0, -4.5, len, 9);
      for (const u of [5, len - 5]) ell(g, rgb(ST[4]), u, 0, 1.1, 1.1);
      g.restore();
    }
  });
  EYE = VX;
}
// The coal door's mouth (Dec 8): a heavy cast-iron frame bolted in the wall, the chute's black behind it, its floor falling away inside;
// soot round it, coal dust run down the wall under it, lumps fallen at the wall's foot. No duct: the chute goes down, behind the wall.
function ventMouth(g) {
  const [a, b, t, bt] = GRILLE;
  const r = seeded(1809);
  glow(g, '0,0,0', (a + b) / 2, (t + bt) / 2, (b - a) / 2 + 30, 0.45, (bt - t) / 2 + 26);
  // The dust down the wall: soft dark runs from the sill to the floor.
  for (let i = 0; i < 9; i++) {
    const x = a + 2 + r() * (b - a - 4);
    const w = 2 + r() * 6;
    const len = 30 + r() * 60;
    g.fillStyle = `rgba(8,7,6,${(0.12 + r() * 0.16).toFixed(3)})`;
    g.beginPath();
    g.moveTo(x - w / 2, bt + 9);
    g.quadraticCurveTo(x - w * 0.7, bt + 9 + len * 0.6, x, bt + 9 + len);
    g.quadraticCurveTo(x + w * 0.7, bt + 9 + len * 0.6, x + w / 2, bt + 9);
    g.fill();
  }
  // The frame: thick cast iron, its face lit from the bay, a bolt at each corner and rivets between.
  g.fillStyle = vgrad(g, t - 10, bt + 10, [[0, rgb(CI[3])], [0.45, rgb(CI[2])], [1, rgb(CI[1])]]);
  g.beginPath();
  g.roundRect(a - 10, t - 10, b - a + 20, bt - t + 20, 2.5);
  g.fill();
  g.strokeStyle = 'rgba(0,0,0,.75)';
  g.lineWidth = 1.4;
  g.stroke();
  seg(g, 'rgba(255,240,214,.2)', 0.9, [[a - 9, t - 9], [b + 9, t - 9]]);
  for (const [x, y] of [[a - 5, t - 5], [b + 5, t - 5], [a - 5, bt + 5], [b + 5, bt + 5]]) {
    ell(g, rgb(CI[4]), x, y, 2.2, 2.2);
    ell(g, rgb(CI[0]), x + 0.5, y + 0.6, 1.1, 1.1);
  }
  WB.rivets(g, a + 4, b - 4, t - 5, 8, 0.3);
  WB.rivets(g, a + 4, b - 4, bt + 5, 8, 0.3);
  // The black, and the chute's floor seen falling away under the sill.
  g.fillStyle = '#030304';
  g.fillRect(a, t, b - a, bt - t);
  fillPts(g, 'rgba(58,54,50,.55)', [[a, bt], [b, bt], [b - 9, bt - 11], [a + 9, bt - 11]]);
  seg(g, 'rgba(0,0,0,.8)', 2, [[a, t + 1], [b, t + 1]]);
  // The sill: a worn iron lip, bright where sacks have been dragged over it.
  g.fillStyle = rgb(CI[2]);
  g.fillRect(a - 3, bt - 1, b - a + 6, 4);
  seg(g, 'rgba(255,240,214,.34)', 0.8, [[a + 4, bt - 0.5], [b - 4, bt - 0.5]]);
  // Lumps fallen at the wall's foot.
  for (let i = 0; i < 14; i++) {
    const x = a - 10 + r() * (b - a + 20);
    const s = 1.4 + r() * 3;
    fillPts(g, rgb(CI[0]), [[x - s, 420], [x - s * 0.6, 420 - s * 1.1], [x + s * 0.5, 420 - s * 1.2], [x + s, 420]]);
    ell(g, 'rgba(200,200,210,.18)', x - s * 0.2, 420 - s * 0.9, s * 0.3, s * 0.2);
  }
}
// The coal door itself: a flap on a hinge along its sill that falls in, open by `a` (0 shut, PI / 2 flat in the chute, out of sight).
// Drawn on the wall's plane. Flat fills only: it's drawn every frame.
export function drawCoalDoor(g, a = 0) {
  const [x0, x1, y0, y1] = GRILLE;
  const h = y1 - y0;
  const c = Math.cos(a);
  // A touch narrower as it falls away from you.
  const wx = -(x1 - x0) * 0.04 * Math.sin(a);
  const Y = (p) => y1 - p * h * c;
  const L = (p) => x0 - wx * p;
  const R = (p) => x1 + wx * p;
  const quad = (p0, p1, i0 = 0, i1 = 0) => [[L(p0) + i0, Y(p0)], [R(p0) - i0, Y(p0)], [R(p1) - i1, Y(p1)], [L(p1) + i1, Y(p1)]];
  // The hinge knuckles along the sill, whatever the door does.
  for (const kx of [x0 + 7, x1 - 7]) {
    g.fillStyle = rgb(CI[3]);
    g.fillRect(kx - 4, y1 - 2, 8, 4);
  }
  if (Math.abs(c) < 0.04) {
    seg(g, rgb(CI[2]), 3, [[L(1), y1], [R(1), y1]]);
    return;
  }
  if (c > 0) {
    // Its outer face: cast iron, a raised border, two ribs, rivets, the drop latch over its top edge.
    fillPts(g, rgb(CI[1]), quad(0, 1));
    fillPts(g, rgb(CI[2]), quad(0.1, 0.9, 4, 4));
    fillPts(g, rgb(CI[1]), quad(0.16, 0.84, 7, 7));
    for (const p of [0.4, 0.6]) {
      seg(g, 'rgba(0,0,0,.55)', 1.6, [[L(p) + 7, Y(p)], [R(p) - 7, Y(p)]]);
      seg(g, 'rgba(255,240,214,.16)', 0.7, [[L(p) + 7, Y(p) - 1.2 * c], [R(p) - 7, Y(p) - 1.2 * c]]);
    }
    for (const p of [0.06, 0.94]) for (let x = L(p) + 4; x < R(p) - 2; x += 7) ell(g, rgb(CI[4]), x, Y(p), 0.9, 0.9 * c + 0.2);
    seg(g, 'rgba(255,240,214,.24)', 0.8, [[L(1), Y(1) + 0.6], [R(1), Y(1) + 0.6]]);
    const mx = (x0 + x1) / 2;
    g.fillStyle = rgb(CI[3]);
    g.fillRect(mx - 9, Y(1.04) - 1.5, 18, 3);
    ell(g, rgb(CI[4]), mx + 10, Y(1.04), 2, 2);
  } else {
    // Its inside, hanging down: soot and coal dust, the free edge caught by the lamp.
    fillPts(g, '#0d0d0e', quad(0, 1));
    for (let i = 1; i < 6; i++) {
      const x = x0 + ((x1 - x0) * i) / 6;
      seg(g, 'rgba(46,42,36,.6)', 1.2, [[x, Y(0.08)], [x + (i % 2 ? 1 : -1), Y(0.9)]]);
    }
    seg(g, 'rgba(255,240,214,.22)', 0.9, [[L(1), Y(1) - 0.6], [R(1), Y(1) - 0.6]]);
  }
  g.strokeStyle = 'rgba(0,0,0,.85)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (const [x, y] of quad(0, 1)) g.lineTo(x, y);
  g.closePath();
  g.stroke();
}

// ---------- The trolley ----------
// His flask trolley: a channel-steel bed on four flanged wheels, two moulding flasks strapped on it (their sand top is what you stand on), a
// push bar at each end. Baked as if it stood at REF; drawn where it is, its front wheels live.
// Dec 7, last (Adrian: too big, too wide, its 3D glitching): 84 x 50, and seen from its own vanishing point CVX, a little right of it,
// so it shows its top and right end as the bay's crates do. The hall's VX is ~1600 right of the bay: through that it sheared ~40, its
// end a wide slab, its push bars slanted panels, its front ~20 left of where it stands.
const REF = -1100;
const CVX = REF + C.w / 2 + 360;
const CZ = 11;
const WH = 7;
const CQ = (x, y, z) => pr(CVX, x, y, z);
// The push bars' grip height and depth; where each end's grip is drawn, from you holding it (x along your facing, y from your feet):
// [far hand, near hand], as drawTowing reaches them. You stand PW / 2 + HOLD_GAP off its end (storerun.js snaps you there).
const GY = 390;
const GZ = CZ - 2;
const BAR = 3;
export const GRIPS = [-1, 1].map((f) => {
  const ex = f > 0 ? REF - BAR : REF + C.w + BAR;
  const you = f > 0 ? REF - PW / 2 - HOLD_GAP : REF + C.w + PW / 2 + HOLD_GAP;
  const at = (z) => {
    const [x, y] = CQ(ex, GY, z);
    return [(x - you) * f, y - 420];
  };
  const [nx, ny] = at(-GZ);
  const [fx, fy] = at(-GZ + 2 * GZ * 0.4);
  return [[fx, fy], [nx, ny]];
});
let CART = null;
function cartSprite(q) {
  const x0 = REF - 24;
  const y0 = CART_TOP - 20;
  const w = C.w + 56;
  const h = 420 + 8 - y0;
  const c = canvas(Math.ceil(w * q), Math.ceil(h * q));
  const g = c.getContext('2d');
  g.scale(q, q);
  g.translate(-x0, -y0);
  const Q = CQ;
  const L = REF;
  const Rr = REF + C.w;
  const bed = 420 - WH * 2;
  // Its shade on the floor, as deep as it is.
  const [sx, sy] = Q(L + C.w / 2, 420, 0);
  glow(g, '0,0,0', sx, sy, C.w / 2 + 8, 0.55, (Q(0, 420, -CZ - 3)[1] - Q(0, 420, CZ)[1]) / 2 + 2);
  // The far wheels, behind the bed.
  for (const wx of [L + 13, Rr - 13]) {
    const [px, py] = Q(wx, 420 - WH, CZ - 2);
    ell(g, '#0d0d0f', px, py, WH, WH);
    ell(g, rgb(ST[1]), px, py, WH * 0.45, WH * 0.45);
  }
  // The far push-bar posts.
  for (const ex of [L - BAR, Rr + BAR]) seg(g, rgb(ST[0]), 2.6, [Q(ex, bed + 2, GZ), Q(ex, GY, GZ)]);
  // The flasks' end toward the middle, then the bed's: the fronts carried round.
  const endQ = (x, ya, yb) => [Q(x, ya, -CZ), Q(x, ya, CZ), Q(x, yb, CZ), Q(x, yb, -CZ)];
  g.fillStyle = vgrad(g, CART_TOP, bed, [[0, rgb(blend(CI[2], [0, 0, 0], 0.25))], [1, rgb(blend(CI[0], [0, 0, 0], 0.3))]]);
  g.beginPath();
  endQ(Rr - 4, CART_TOP, bed).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.fill();
  fillPts(g, rgb(ST[0]), endQ(Rr, bed, bed + 8));
  // The top: the struck-off sand in its iron rim, seen from above.
  fillPts(g, rgb(CI[3]), [Q(L + 4, CART_TOP, -CZ), Q(Rr - 4, CART_TOP, -CZ), Q(Rr - 4, CART_TOP, CZ), Q(L + 4, CART_TOP, CZ)]);
  fillPts(g, rgb(SAND[2]), [Q(L + 7, CART_TOP, -CZ + 2.5), Q(Rr - 7, CART_TOP, -CZ + 2.5), Q(Rr - 7, CART_TOP, CZ - 2.5), Q(L + 7, CART_TOP, CZ - 2.5)]);
  for (let k = 1; k < 4; k++) {
    const z = -CZ + 2.5 + ((2 * CZ - 5) * k) / 4;
    seg(g, 'rgba(110,100,86,.2)', 0.7, [Q(L + 8, CART_TOP, z), Q(Rr - 8, CART_TOP, z)]);
  }
  const [mx, my] = Q(L + C.w * 0.62, CART_TOP, 1);
  ell(g, rgb(SAND[3]), mx, my, 5, 1.8);
  ell(g, rgb(SAND[0]), mx, my - 0.3, 1.8, 0.7);
  seg(g, 'rgba(255,240,214,.3)', 1, [Q(L + 4, CART_TOP, -CZ), Q(Rr - 4, CART_TOP, -CZ)]);
  // The flasks' fronts: two, ribbed, lugs at their ends, the sand line between.
  const [fl, fy] = Q(L + 4, CART_TOP, -CZ);
  const [fr] = Q(Rr - 4, CART_TOP, -CZ);
  const [, by] = Q(L, bed, -CZ);
  const rows = 2;
  const fh = (by - fy) / rows;
  for (let k = 0; k < rows; k++) {
    const y = fy + k * fh;
    g.fillStyle = vgrad(g, y, y + fh, [[0, rgb(CI[3])], [0.12, rgb(CI[2])], [0.85, rgb(CI[1])], [1, rgb(CI[0])]]);
    g.fillRect(fl, y, fr - fl, fh);
    for (let x = fl + 8 + k * 5; x < fr - 6; x += 15) {
      g.fillStyle = rgb(CI[2]);
      g.fillRect(x, y + 3, 3, fh - 6);
      g.fillStyle = 'rgba(255,236,206,.14)';
      g.fillRect(x, y + 3, 1, fh - 6);
    }
    for (const lx of [fl + 6, fr - 6]) {
      ell(g, rgb(CI[0]), lx + 0.5, y + fh / 2 + 0.6, 2.7, 2.4);
      ell(g, rgb(CI[3]), lx, y + fh / 2, 2.4, 2.1);
    }
    if (k) {
      g.fillStyle = rgb(SAND[0]);
      g.fillRect(fl, y - 0.6, fr - fl, 1.2);
    }
    // Each flask's upper edge catching the lamps above (under the room's light map the front went one flat dark).
    g.fillStyle = vgrad(g, y + 0.6, y + 5, [[0, 'rgba(255,224,176,.3)'], [1, 'rgba(255,224,176,0)']]);
    g.fillRect(fl + 1, y + 0.6, fr - fl - 2, 4.4);
  }
  // A strap over both, buckled, carried over the top.
  for (const t of [0.3, 0.72]) {
    const sx2 = L + 4 + (C.w - 8) * t;
    const [ax] = Q(sx2, CART_TOP, -CZ);
    fillPts(g, '#2a2018', [Q(sx2 - 1.6, CART_TOP, CZ), Q(sx2 + 1.6, CART_TOP, CZ), Q(sx2 + 1.6, CART_TOP, -CZ), Q(sx2 - 1.6, CART_TOP, -CZ)]);
    g.fillStyle = '#2a2018';
    g.fillRect(ax - 1.7, fy, 3.4, by - fy);
    g.fillStyle = rgb(BRS[2]);
    g.fillRect(ax - 2.3, fy + fh - 2, 4.6, 3.6);
  }
  // The bed: a channel, its flange lit, bolted.
  const [bl, bt] = Q(L, bed, -CZ);
  const [br] = Q(Rr, bed, -CZ);
  g.fillStyle = vgrad(g, bt, bt + 8, [[0, rgb(ST[3])], [0.2, rgb(ST[2])], [1, rgb(ST[0])]]);
  g.fillRect(bl, bt, br - bl, 8);
  seg(g, 'rgba(255,240,214,.25)', 0.8, [[bl, bt + 0.5], [br, bt + 0.5]]);
  WB.rivets(g, bl, br, bt + 4, 11, 0.3);
  // The near push bars: a post from the bed up to waist height, the grip back to the far post, worn bright.
  for (const ex of [L - BAR, Rr + BAR]) {
    const a = Q(ex, bed + 3, -GZ);
    const b = Q(ex, GY, -GZ);
    const c2 = Q(ex, GY, GZ);
    seg(g, rgb(ST[0]), 3.2, [b, c2]);
    seg(g, 'rgba(230,220,200,.5)', 1, [[b[0], b[1] - 0.7], [c2[0], c2[1] - 0.7]]);
    seg(g, rgb(ST[0]), 3.4, [a, b]);
    seg(g, rgb(ST[3]), 1.4, [[a[0] - 0.6, a[1]], [b[0] - 0.6, b[1]]]);
    ell(g, rgb(ST[2]), b[0], b[1], 1.9, 1.9);
  }
  return { c, x0: x0 - REF, y0, w, h, q };
}
// Its front wheels, turned by how far it has rolled: placed in the sprite's own perspective (REF), moved with it.
function wheel(g, x, dx, rolled) {
  const [rx, py] = CQ(REF + dx, 420 - WH, -CZ + 2);
  const px = rx - REF + x;
  ell(g, '#0d0d0f', px, py, WH, WH);
  ell(g, rgb(CI[2]), px, py, WH - 2, WH - 2);
  const a = rolled / WH;
  for (let k = 0; k < 4; k++) {
    const s = a + (k * TAU) / 4;
    seg(g, rgb(CI[0]), 1.2, [[px, py], [px + Math.cos(s) * (WH - 2.4), py + Math.sin(s) * (WH - 2.4)]]);
  }
  ell(g, rgb(CI[4]), px, py, 1.6, 1.6);
  ell(g, 'rgba(255,240,214,.2)', px - 1.8, py - 2.6, 2, 1);
}
function drawCart(g, x, rolled, q) {
  if (CART?.q !== q) CART = cartSprite(q);
  g.drawImage(CART.c, x + CART.x0, CART.y0, CART.w, CART.h);
  for (const dx of [13, C.w - 13]) wheel(g, x, dx, rolled);
}

// ---------- Live ----------
// The film opens the coal door and draws it itself (ventin.js).
let grilleFilm = false;
export const setGrilleFilm = (on) => (grilleFilm = on);
// held: your drawn x when you hold it (it goes with your drawn body, so the two never part), else null. camp: the room's.
export function drawStoreLive(g, camp, youX, q) {
  const x = camp?.ch != null && youX !== null ? youX + camp.ch : camp?.cx ?? C.x;
  drawCart(g, x, camp?.cr ?? 0, q);
  if (!grilleFilm) onPlane(g, EYE, WB.WZ, () => drawCoalDoor(g, 0));
}
// Over everyone: the hall's dark light (workbench.js), then the arrow on the vent and J once you can climb in.
// The lens comes on as the camera goes in (0-1 by where the view's middle is): the room's lens, the War Room's vignette and grain, comes with it.
export function drawStoreOver(g, eye, camp, now, film) {
  // The grain and vignette are the hall's now (workbench.js `benchLens`, Dec 7), the same in and out of the room; over the lamps.
  drawWorkbenchOver(g, eye, now, false);
  if (eye.l < DOOR_X + 200) drawLamps(g, now);
  // His lantern, past the blockade, still burning: its flame breathing.
  if (eye.l < BK0) {
    const [fx, fy] = Pz(LANTERN[0], LANTERN[1] - 9, LANTERN_Z);
    const k = 0.75 + 0.25 * Math.sin(now / 130) * Math.sin(now / 317);
    glow(g, '255,186,110', fx, fy, 16, 0.32 * k, 14);
    ell(g, `rgba(255,226,160,${0.85 * k})`, fx, fy + 1, 1.6, 3 * k);
  }
  benchLens(g, eye, now);
  if (film) return;
  // Half again its usual size: the coal door is high and small at this distance.
  g.save();
  // Clear of your name when you stand under it on the trolley.
  g.translate(SEEN.x, SEEN_TOP - 34);
  g.scale(1.5, 1.5);
  const b = yellowArrow(g, 0, 0, now) * 1.5;
  g.restore();
  if (camp?.cj === 'vent' && !PHONE) keycap(g, SEEN.x, SEEN_TOP - 62 + b, 'J', 0.55);
}

// You, holding it: walking it along (backwards when you pull), both hands on its push bar; a walk, not the sprint (its lean hid the bar). Drawn the films' way (climb.js) so the hands
// can reach the bar; only while you hold it.
let walkD = 0;
let lastX = null;
export function drawTowing(g, o, x, y, now) {
  if (lastX !== null) walkD += (x - lastX) * (o.f || 1);
  lastX = x;
  // Stopped, your speed only decays toward 0, and the body walks on the clock for any vx left (the walk went on after you stopped).
  const moving = Math.abs(o.vx ?? 0) > 0.3;
  sniperFig(g, x, y, { f: o.f, run: false, walkD: moving ? walkD : null, vx: moving ? o.vx : 0, reach: GRIPS[o.f > 0 ? 1 : 0] }, now);
}
export const stopTowing = () => (lastX = null);
