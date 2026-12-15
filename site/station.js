// Area 13 from the workshop's door on (Dec 1, sixth build: "The Old Station"; layout clockmap.js, rules clockrun.js; the workshop and the
// cell stay clockart.js's). Painted the way the War Room is (Adrian, Dec 1: "shaders and shadows/lighting similar to the war room"): every
// wall, floor and thing painted lit, then one low light map multiplied over the world and everyone in it (a cool navy dark between the
// lamps, warm cones and pools under them), the bulbs and beams added on top. Flat painted styling (Areas 1-4), no noise; 2.5D floors at the
// rooms' depth (depth.js ROOM_BACK/ROOM_FRONT); nothing ruled across a wall or a floor. Everything big is baked once and stamped.
// `drawStationBack` (client.js): the rock, the shaft, the tunnel, the rooms' walls and what stands against them.
// `drawStationWorld` (art.js): the floors, the doors, the men, the rocket man, rockets and blasts, the train,
// room 6's window.
// `drawStationOver` (client.js): the light, beams, the alarm, fire, steam, sparks, the near dark, the J key.
// Once you're on the train the cars stand still and the tunnel runs left past them (Area 1's way); the rooms over the tunnel are hidden
// then (`riding`), the rock runs with the tunnel. Every shape, colour and number mine, unseen.
import { INK, CREAM } from './heroes.js';
import { folkBody } from './folk.js';
import { drawSight, concreteFace } from './homeart.js';
import { canvas, glow, vgrad, hgrad, seeded, yellowArrow } from './paint.js';
import { ROOM_BACK, ROOM_FRONT } from './depth.js';
import { cone, lampBeam } from './hotel.js';
import { drawRocket, drawTrail, drawBlast, drawFire, drawLauncher, drawHallRocket, drawHallTrail, drawHallBlast, HALL_TRAIL_LIFE, HALL_BLAST_MS } from './rocket.js';
import { stampSoldier, stampOtto, stampRunner, OTTO, OTTO_STRIDE, rockAt, T, pendant, rib } from './clockart.js';
import { drawOttoBeat } from './knock.js';
import { OTTO_K } from './otto.js';
import { storeWall, storeGear, storeGearDown, storeBench, kennelFloor, KENNEL_FACE } from './kennel.js';
import { handlersWall, cordBulb, bales, BULBS, STOVE } from './handlers.js';
import { play } from './audio.js';
import { HALL as PUMP_HALL } from './huntmap.js';
import { LAMP_G, lampY } from './clockrun.js';
import { drawGarageBack, drawGarageFront, drawGarageLight, GARAGE_LIT, garageEnd } from './garage.js';
// Dec 10: the Garage's DASH and Game Over over the screen, for client.js (through here, so the page's module order stays as it was).
export { drawGarageHud } from './garage.js';
import { TAU, INKD, ell, poly, seg, box, panel, rivet, contact, wear, bricks, drum, banner, cageLamp, duct } from './clockwh.js';
import {
  BED, CEIL, CREAK, FLOORS, HALL, HATCHES, LAMPS as RACK_LAMPS, SHELVES, SOOT, TILT, lampFoot, LEFT, O, PITCH, RIGHT, ROCKET, ROOF, RUN_L, RUN_R, SHAFT, SILL, SLAM, STATION, STATION_FLOORS,
  MOUTH, PLATE, TOP, TRAIN, TUNNEL, WALL, WINDOW, carX, WHEAD, CATWALK, CAR_S, SPACES, PARTS, DOOR_H, BALC, ARMS, LIP,
  CONSIST, COACHES, LOOSE, LOOP, looseDrift,
} from './clockmap.js';
import { drawFreight, drawEngineRunning, drawOncoming, oncomingX, oncomingLen, FREIGHT, FAR_BED, FS as ONC_S, ONC_LAMP } from './freight.js';
import { drawBats, calliTrain, calliTrainEyes, calliInkX } from './trainshow.js';
// &empty (the map card stills, Dec 16, Adrian): no J key, no soldiers or Otto in the picture (clockart.js).
const EMPTY = typeof location !== 'undefined' && new URLSearchParams(location.search).has('empty');

const STEP_MS = 1000 / 30;
const BACK = ROOM_BACK;
const FRONT = ROOM_FRONT;
const at = (dx) => O + dx;
const clamp = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const h2 = (a, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const room = (k) => STATION.find((r) => r.k === k);
const LAMP = room('lamp');
const WAIT = room('wait');
const HALLR = room('hall');
const ARMSR = room('arms');
const ctop = (r) => r.y - r.h;
// Where the hall's floor meets the foot of the steps.
const STEPS_X = STATION_FLOORS.find((f) => f.kind === 'steps').x;

// ---------- Caches ----------
const CACHE = new Map();
let Q = 1;
function setSharp(g) {
  Q = Math.max(0.75, Math.min(1.5, Math.round((g.getTransform().a || 1) * 4) / 4));
}
function baked(key, bx, paint, q = Q) {
  let e = CACHE.get(key);
  if (e?.q === q) return e;
  const c = canvas(Math.max(1, Math.ceil(bx[2] * q)), Math.max(1, Math.ceil(bx[3] * q)));
  const g = c.getContext('2d');
  g.scale(q, q);
  g.translate(-bx[0], -bx[1]);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  paint(g);
  e = { c, box: bx, q };
  CACHE.set(key, e);
  return e;
}
const put = (g, e, x = 0, y = 0) => g.drawImage(e.c, e.box[0] + x, e.box[1] + y, e.box[2], e.box[3]);
const path = (g, pts) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};

// ---------- The state the page gets ----------
let meX = 0;
let meY = 0;
let lastT = 0;
let lastAt = 0;
function ticks(ck, now) {
  const t = ck?.t ?? 0;
  if (t !== lastT) {
    lastT = t;
    lastAt = now;
  }
  return Math.max(0, t - 1 + clamp((now - lastAt) / STEP_MS));
}
// On the train (and not through the window yet): the rooms are hidden, the tunnel runs.
export const riding = (camp) => camp?.ck?.rn?.[2] !== null && camp?.ck?.rn?.[2] !== undefined;
// How far the station has run back past you on the train (knock.js carries Otto and his marks with it).
export const rideShift = (camp, now) => slide(camp?.ck, now);
// How far the tunnel has run past the cars since you landed (smooth between steps), and the cars' own run before that.
function slide(ck, now) {
  const tr = ck?.rn;
  if (!tr || tr[2] === null || tr[2] === undefined) return 0;
  const ride = ck.dn ? tr[2] : Math.max(0, tr[2] - 1 + clamp((now - lastAt) / STEP_MS));
  return ride * TRAIN.v;
}
function carRun(ck, now) {
  const tr = ck?.rn;
  if (!tr) return { off: 0, shift: 0 };
  if (tr[2] !== null && tr[2] !== undefined) return { off: tr[0], shift: tr[1] };
  const run = TRAIN.v * ticks(ck, now);
  return { off: run % PITCH, shift: Math.floor(run / PITCH) };
}

// ---------- Walls ----------
// A dado painted to chair height: its top a hand-cut edge, its sheen high, scuffed dark low.
function dado(g, x0, w, floorY, hgt, c, seed) {
  const dt = floorY - hgt;
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x0, floorY + 20);
  for (let x = x0; x <= x0 + w + 6; x += 6) g.lineTo(x, dt + Math.sin(x * 0.021 + seed) * 1.2 + Math.sin(x * 0.11) * 0.4);
  g.lineTo(x0 + w + 6, floorY + 20);
  g.closePath();
  g.fill();
  g.fillStyle = vgrad(g, dt, floorY, [[0, 'rgba(255,240,220,.08)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.26)']]);
  g.fillRect(x0, dt - 2, w, hgt + 22);
  const r = seeded(seed);
  for (let i = 0; i < w / 50; i++) ell(g, 'rgba(10,8,6,.2)', x0 + r() * w, floorY - 6 - r() * 18, 8 + r() * 26, 1.5 + r() * 3, (r() - 0.5) * 0.2);
}
// Panelled wainscot: stiles and rails in dark varnished wood, each panel a raised field with a lit upper edge.
// Dec 8 (Adrian: the waiting room's ran to 120, past the door): rails and skirting shrink with a low run, `pw` the field's width.
function wainscot(g, x0, w, floorY, hgt, seed, pw = 62) {
  const y0 = floorY - hgt;
  const rl = Math.min(14, hgt * 0.24);
  const sk = Math.min(16, hgt * 0.26);
  const fh = hgt - rl - sk - 4;
  const ins = Math.min(4, fh * 0.2);
  box(g, '#3a2214', x0, y0, w, hgt + 20);
  const r = seeded(seed);
  for (let x = x0 + 10; x < x0 + w - pw; x += pw + 12 + r() * 8) {
    box(g, '#2a170d', x, y0 + rl, pw, fh, 2);
    box(g, '#4a2c1a', x + ins, y0 + rl + ins, pw - ins * 2, fh - ins * 2, 2);
    g.fillStyle = vgrad(g, y0 + rl + ins, y0 + rl + fh - ins, [[0, 'rgba(255,220,180,.14)'], [0.3, 'rgba(255,220,180,0)'], [1, 'rgba(0,0,0,.2)']]);
    g.fillRect(x + ins, y0 + rl + ins, pw - ins * 2, fh - ins * 2);
    // The varnish's sheen: a soft upright patch where the light catches the field.
    const sw = Math.min(16, pw * 0.26);
    const sx = x + pw * 0.16 + r() * pw * 0.22;
    g.fillStyle = hgrad(g, sx, sx + sw, [[0, 'rgba(255,220,180,0)'], [0.5, 'rgba(255,220,180,.07)'], [1, 'rgba(255,220,180,0)']]);
    g.fillRect(sx, y0 + rl + ins + 2, sw, Math.max(0, fh - ins * 2 - 4));
  }
  // The cap rail, lit along its top.
  panel(g, x0 - 2, y0 - Math.min(6, hgt * 0.1), w + 4, Math.min(9, hgt * 0.15), '#5a3620', 2, 0.8);
  // The skirting.
  box(g, '#22140b', x0, floorY - sk, w, sk);
}
// A vaulted ceiling: the soffit's band, an iron rib over each bay.
function soffit(g, x0, w, t, deep, tone = '#3a3430') {
  box(g, tone, x0, t, w, deep);
  g.fillStyle = vgrad(g, t, t + deep + 30, [[0, 'rgba(0,0,0,.55)'], [0.6, 'rgba(0,0,0,.2)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x0, t, w, deep + 30);
}
// The alarm's caged red domes on the walls (lit live in the over pass).
const ALARMS = [at(-990), at(-2010), at(-2720), at(-3140)];
function alarmLamp(g, x, y) {
  panel(g, x - 10, y - 12, 20, 5, '#3a3c3e', 1);
  ell(g, INKD, x, y, 9, 7);
  ell(g, '#7a241c', x, y, 7.5, 5.8);
  for (const dx of [-5, 0, 5]) seg(g, '#2a2a2a', 1.2, [[x + dx, y - 6], [x + dx, y + 6]]);
}
// Where the ceiling lamps hang (bulb y) in each room: the War Room's pendants.
const LAMPS = [
  ...[-1170, -830].map((dx) => ({ x: at(dx), r: LAMP })),
  ...BULBS.map((b) => ({ x: at(b.x), r: WAIT, bulb: true, cold: b.cold, y: TOP + b.y })),
  ...[-3260, -2960, -2660, -2400].map((dx) => ({ x: at(dx), r: HALLR })),
  ...[-4080, -3740].map((dx) => ({ x: at(dx), r: ARMSR })),
].map((l) => ({ ...l, t: ctop(l.r), y: l.y ?? ctop(l.r) + (l.r === HALLR || l.r === ARMSR ? 85 : 70), fy: l.r.y }));

// ---------- The rooms' back walls, baked ----------
// Dec 8 (Adrian: the lamp room didn't fit; "an equipment room for dogs"): the kennel stores, the cell's vault carried on (kennel.js
// `storeWall`); its racks still come down, loaded with the dogs' kit now. The alarm lamp kept.
function lampRoom(g, r) {
  const t = ctop(r);
  storeWall(g, r, (h, x, y, ww, hh) => {
    h.globalAlpha = 0.55;
    for (let xx = Math.floor(x / T) * T; xx < x + ww; xx += T) for (let yy = Math.floor(y / T) * T; yy < y + hh; yy += T) put(h, rockAt(xx, yy), xx, yy);
    h.globalAlpha = 1;
  });
  alarmLamp(g, at(-990), t + 80);
}
// The lamp racks (Dec 3, Adrian's pick: the racks come down; clockmap.js `SHELVES`, `LAMPS`, rules clockrun.js). A shelf still up, or
// turned down about its left bracket once it gives (shaking through its creak), its lamps riding it until each goes over.
const shelfTilt = (go, t) => (go === null || go === undefined || t < go ? 0 : clamp((t - go) / 6) * TILT);
function drawRacks(g, ck, seen, t) {
  const go = ck?.sg ?? [];
  const rel = ck?.lr ?? [];
  SHELVES.forEach((sh, i) => {
    if (!seen(sh.x0 - 20, sh.x1 + 20)) return;
    const a = shelfTilt(go[i], t);
    const shake = go[i] !== null && go[i] !== undefined && t >= go[i] && t < go[i] + CREAK ? Math.sin(t * 2.6) * 1.2 : 0;
    // The left bracket holds; the right one tears out of the wall once it gives.
    for (const [bx, holds] of [[sh.x0 + 6, true], [sh.x1 - 12, !a]]) {
      if (!holds) continue;
      poly(g, INKD, [[bx - 1, sh.y + 6], [bx + 9, sh.y + 6], [bx - 1, sh.y + 16]]);
      poly(g, '#6a6c6e', [[bx, sh.y + 6.5], [bx + 7, sh.y + 6.5], [bx, sh.y + 14]]);
    }
    if (a) for (const d of [0, 5]) ell(g, 'rgba(0,0,0,.5)', sh.x1 - 9 + d, sh.y + 9, 1.4, 1.4);
    g.save();
    g.translate(sh.x0, sh.y + shake);
    g.rotate(a);
    panel(g, 0, 0, sh.x1 - sh.x0, 6, '#4a4d50', 1);
    seg(g, 'rgba(255,240,215,.2)', 1, [[1, 0.8], [sh.x1 - sh.x0 - 1, 0.8]]);
    for (const so of SOOT) if (so.shelf === i) ell(g, 'rgba(0,0,0,.28)', so.x - sh.x0, -0.5, 8, 1.6);
    RACK_LAMPS.forEach((l, k) => {
      if (l.shelf !== i || (rel[k] !== null && rel[k] !== undefined && t >= rel[k])) return;
      rackLamp(g, l.x - sh.x0, 0, l.kind, seeded(l.seed));
    });
    g.restore();
  });
}
// Lamps in the air (spinning over as they fall, a shadow on the floor growing under each) and the broken glass where they came down.
function drawFalling(g, ck, seen, t) {
  const rel = ck?.lr ?? [];
  const hit = new Set(ck?.lh ?? []);
  RACK_LAMPS.forEach((l, k) => {
    const r0 = rel[k];
    if (r0 === null || r0 === undefined || t < r0 || !seen(l.x - 30, l.x + 30)) return;
    const age = t - r0;
    const y = lampY(l, age);
    if (y !== null && !hit.has(k)) {
      const u = clamp((y - lampFoot(l)) / (TOP - lampFoot(l)));
      ell(g, `rgba(0,0,0,${(0.15 + u * 0.35).toFixed(2)})`, l.x, TOP - 1, 6 + u * 8, 1.6 + u * 1.4);
      g.save();
      g.translate(l.x, y);
      g.rotate(TILT + age * 0.12 * (l.seed % 2 ? 1 : -1));
      rackLamp(g, 0, 0, l.kind, seeded(l.seed));
      g.restore();
      return;
    }
    // Down: glass and a bent body on the floor (a lamp that hit someone breaks there too; its pieces end up on the floor all the same).
    if (age < Math.sqrt((2 * (TOP - lampFoot(l))) / LAMP_G) - 1 && !hit.has(k)) return;
    storeGearDown(g, l.x, TOP, l.kind, l.seed, seeded(l.seed));
  });
}
// Dec 8: the racks hold the dogs' kit now (kennel.js `storeGear`).
function rackLamp(g, x, y, kind, lr) {
  return storeGear(g, x, y, kind, lr);
}
// Dec 8 (Adrian: the waiting room "doesn't fit the vibe", make it belong to the Kennel Block; go crazy): the handlers' room, the cell's
// vault carried on with their things against it (handlers.js). Kept: the cots, the coats on the peg rail (oilskins now), the alarm, the
// banner (moved onto a pier). Gone: the plaster, the panelling, the blind arches and what hung in them, the fireplace and its mirror, the
// rifle rack, the duct.
const rockFill = (h, x, y, ww, hh) => {
  h.globalAlpha = 0.55;
  for (let xx = Math.floor(x / T) * T; xx < x + ww; xx += T) for (let yy = Math.floor(y / T) * T; yy < y + hh; yy += T) put(h, rockAt(xx, yy), xx, yy);
  h.globalAlpha = 1;
};
function waitRoom(g, r) {
  const t = ctop(r);
  handlersWall(g, r, rockFill);
  // The night shift's two iron cots, standing on the floor's back edge.
  for (const [cx, bl] of [[at(-2150), '#4a4c44'], [at(-2078), '#54483a']]) cot(g, cx, r.y + BACK, bl);
  // Dec 7 (they were slabs): greatcoats hung by the collar on a peg rail, each its own length and cut, a cap on one peg. Later Dec 7
  // (Adrian: the coats far too big): 0.55, the rail at shoulder height over the card table.
  const py = r.y - 172;
  g.save();
  g.translate(at(-1420), r.y - 72);
  g.scale(0.55, 0.55);
  g.translate(-at(-1420), -py);
  panel(g, at(-1436), py - 4, 128, 7, '#5a3a20', 2, 0.8);
  COATS.forEach(([dx, len, col, hood], k) => coat(g, at(-1420) + dx, py + 2, len, col, hood, k));
  const cx = at(-1420) + 66;
  panel(g, cx - 2, py, 4, 8, '#3a2414', 1);
  ell(g, INKD, cx, py + 9, 11, 6.5);
  ell(g, '#2a3226', cx, py + 8.4, 10, 5.6);
  ell(g, '#1c221a', cx + 4, py + 12, 11, 2.6);
  ell(g, 'rgba(255,240,215,.12)', cx - 3, py + 6, 5, 2);
  g.restore();
  // Parcademy's banner on the pier between the dummy and the bunk: this is their place.
  banner(g, at(-1790), r.y - 176, 0.6);
  alarmLamp(g, at(-2010), t + 80);
}
// A soldier's iron cot against the wall (feet at y, 64 long): head and foot rails, the mattress, a grey blanket over it, the pillow.
function cot(g, x, y, blanket) {
  for (const [dx, h] of [[-32, 26], [28, 18]]) {
    panel(g, x + dx, y - h, 4, h, '#4a4f53', 1);
    seg(g, '#5a6064', 2, [[x + dx + 2, y - h + 2], [x + dx + 2, y - 12]]);
  }
  panel(g, x - 32, y - 24, 4, 3, '#6a7074', 1);
  panel(g, x - 30, y - 14, 60, 4, '#4a4f53', 1);
  box(g, INKD, x - 29, y - 22, 58, 9, 3);
  box(g, '#b8b0a0', x - 28, y - 21, 56, 7, 3);
  box(g, INKD, x - 27, y - 25, 15, 6, 3);
  box(g, '#e2dccc', x - 26, y - 24.5, 13, 5, 2.5);
  poly(g, INKD, [[x - 12, y - 22.5], [x + 29, y - 22.5], [x + 30, y - 9], [x - 13, y - 10]]);
  poly(g, blanket, [[x - 11, y - 21.5], [x + 28, y - 21.5], [x + 29, y - 10], [x - 12, y - 11]]);
  seg(g, 'rgba(255,240,215,.18)', 1, [[x - 10, y - 21], [x + 27, y - 21]]);
  seg(g, 'rgba(0,0,0,.25)', 1.2, [[x + 6, y - 20], [x + 9, y - 11]]);
  ell(g, 'rgba(0,0,0,.3)', x, y - 1, 30, 2);
}
// The waiting room's coats: [x off the first peg, length, colour, hood].
const COATS = [[0, 62, '#3a3024', false], [30, 70, '#2a2620', true], [96, 56, '#46382a', false]];
// A greatcoat hung by its collar: shoulders dropped round the peg, the sleeves hanging at its sides, the front's buttons and its folds,
// an uneven hem, its shade on the wall behind. Painted flat, lit from the upper left.
function coat(g, x, y, len, col, hood, k) {
  const sh = 15;
  const hem = 19 + (k % 2) * 3;
  const r = seeded(31 + k * 7);
  // The hem in folds (Dec 7: a near straight edge read as a cut): each fold's end dips, the sides kick up, the front laps over.
  const hemPts = [];
  for (let i = 0; i <= 18; i++) {
    const u = i / 18;
    const dip = Math.sin(u * Math.PI * 3 + k) * 1.6 + Math.sin(u * Math.PI * 7 + k * 2) * 0.5 - (u - 0.5) * (u - 0.5) * 12;
    hemPts.push([x + hem - 1 - u * (hem * 2 - 1), y + len + 1 + dip]);
  }
  const body = [[x - 4, y], [x + 4, y], [x + sh, y + 10], ...hemPts, [x - sh, y + 10]];
  ell(g, 'rgba(0,0,0,.22)', x + 4, y + len * 0.55, hem + 2, len * 0.5);
  poly(g, INKD, body.map(([a, b]) => [a + (a > x ? 1.4 : -1.4), b + (b > y + 5 ? 1.2 : -1)]));
  poly(g, col, body);
  g.save();
  path(g, body);
  g.clip();
  // Light from the upper left, shade down the right and toward the hem.
  g.fillStyle = hgrad(g, x - hem, x + hem, [[0, 'rgba(255,236,200,.12)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.3)']]);
  g.fillRect(x - hem, y, hem * 2, len + 4);
  g.fillStyle = vgrad(g, y + len * 0.5, y + len + 4, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.25)']]);
  g.fillRect(x - hem, y + len * 0.5, hem * 2, len * 0.5 + 4);
  // The sleeves, hanging down each side over the body.
  for (const d of [-1, 1]) {
    const sl = [[x + d * (sh - 1), y + 9], [x + d * (sh + 3), y + 14], [x + d * (sh + 4), y + len * 0.62], [x + d * (sh - 4), y + len * 0.64], [x + d * (sh - 6), y + 16]];
    seg(g, 'rgba(0,0,0,.35)', 1.2, sl.slice(2).concat([sl[4]]));
    poly(g, d < 0 ? 'rgba(255,236,200,.06)' : 'rgba(0,0,0,.12)', sl);
  }
  // The folds: soft creases from the collar to the hem.
  for (let i = 0; i < 3; i++) {
    const fx = x - 6 + i * 6 + (r() - 0.5) * 3;
    g.strokeStyle = 'rgba(0,0,0,.22)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(fx, y + 14);
    g.quadraticCurveTo(fx + (r() - 0.5) * 6, y + len * 0.6, fx + (i - 1) * 4, y + len);
    g.stroke();
  }
  // The front's opening and its brass buttons.
  seg(g, 'rgba(0,0,0,.4)', 1.1, [[x + 1, y + 6], [x + 2, y + len]]);
  for (let b = 0; b < 4; b++) ell(g, '#a8843f', x + 4.5, y + 16 + b * 11, 1.3, 1.3);
  g.restore();
  // The collar turned over the peg, or a hood hanging down the back.
  poly(g, INKD, [[x - 7, y - 1], [x + 7, y - 1], [x + 9, y + 9], [x - 9, y + 9]]);
  poly(g, col, [[x - 6, y], [x + 6, y], [x + 8, y + 8], [x - 8, y + 8]]);
  seg(g, 'rgba(255,236,200,.2)', 1, [[x - 6, y + 0.8], [x + 5, y + 0.8]]);
  if (hood) ell(g, 'rgba(0,0,0,.25)', x, y + 13, 8, 5);
  panel(g, x - 2, y - 6, 4, 7, '#3a2414', 1);
}
// The booking office's windows: their arch's top and their height down to the counter.
// ---------- The hall: the officers' club (Dec 7, later; Adrian's pick of my three) ----------
// Adrian: the cook looked jailed behind the grilles, the gallery boring, the doors all the same, the walls too plain, Parcademy's
// paintings wanted. His pick, "the officers' club": the booking office an open bar (counter, back bar, mirror, bottles, the bartender in
// the open), oak columns under the gallery, a carved fascia and turned balusters, every door its own kind, gilt-framed paintings of
// Parcademy's own. Every shape, colour, size and place mine, unseen.
const PLASTER = '#7d705c';
const GILT = '#b08a3e';
// A painting in a gilt frame, its subject painted flat (Areas 1-4's styling). Subjects: Parcademy's own (none of them a face).
function painting(g, x, y, w, h, kind, seed) {
  panel(g, x - 5, y - 5, w + 10, h + 10, GILT, 2, 0.9);
  box(g, '#5a4220', x - 2, y - 2, w + 4, h + 4, 1);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  const r = seeded(seed);
  if (kind === 'train') {
    // The Boss's train at dusk on a viaduct, its windows lit: the one they took.
    g.fillStyle = vgrad(g, y, y + h, [[0, '#1c2638'], [0.55, '#5a4a40'], [1, '#2a2420']]);
    g.fillRect(x, y, w, h);
    poly(g, '#2a2a34', [[x, y + h * 0.62], [x + w * 0.3, y + h * 0.4], [x + w * 0.55, y + h * 0.58], [x + w * 0.8, y + h * 0.36], [x + w, y + h * 0.5], [x + w, y + h], [x, y + h]]);
    box(g, '#16151a', x, y + h * 0.66, w, 4);
    for (let ax = x + 4; ax < x + w; ax += 16) {
      g.fillStyle = '#16151a';
      g.beginPath();
      g.moveTo(ax, y + h);
      g.lineTo(ax, y + h * 0.78);
      g.arc(ax + 6, y + h * 0.78, 6, Math.PI, 0);
      g.lineTo(ax + 12, y + h);
      g.lineTo(ax + 16, y + h);
      g.lineTo(ax + 16, y + h * 0.66);
      g.lineTo(ax, y + h * 0.66);
      g.fill();
    }
    box(g, '#0c0b0e', x + w * 0.12, y + h * 0.56, w * 0.7, 6, 1);
    for (let k = 0; k < 6; k++) box(g, '#e8b86a', x + w * 0.16 + k * w * 0.11, y + h * 0.58, 3, 2);
    ell(g, 'rgba(200,190,180,.35)', x + w * 0.1, y + h * 0.46, 8, 4);
  } else if (kind === 'fort') {
    // Their stronghold on its crag, a gold sky over it.
    g.fillStyle = vgrad(g, y, y + h, [[0, '#6a5230'], [0.5, '#a8843f'], [1, '#3a2e24']]);
    g.fillRect(x, y, w, h);
    poly(g, '#3a342e', [[x, y + h], [x + w * 0.2, y + h * 0.55], [x + w * 0.42, y + h * 0.32], [x + w * 0.62, y + h * 0.5], [x + w * 0.85, y + h * 0.42], [x + w, y + h * 0.6], [x + w, y + h]]);
    for (const [fx, fw, fh] of [[0.34, 0.08, 0.22], [0.42, 0.06, 0.3], [0.5, 0.09, 0.18]]) box(g, '#1e1b1a', x + w * fx, y + h * (0.32 - fh) + 2, w * fw, h * fh + 4);
    seg(g, '#1e1b1a', 1, [[x + w * 0.45, y + h * 0.02], [x + w * 0.45, y + h * 0.1]]);
    poly(g, '#17141a', [[x + w * 0.45, y + h * 0.02], [x + w * 0.52, y + h * 0.04], [x + w * 0.45, y + h * 0.07]]);
  } else if (kind === 'drill') {
    // Their men drilled in rows under the banner, a long shadowed yard.
    g.fillStyle = vgrad(g, y, y + h, [[0, '#4a4236'], [0.6, '#6a5c48'], [1, '#3a3228']]);
    g.fillRect(x, y, w, h);
    box(g, '#2a241e', x, y, w, h * 0.3);
    for (let row = 0; row < 3; row++) for (let k = 0; k < 9 - row; k++) {
      const sx = x + w * 0.12 + k * (w * 0.09) + row * 4;
      const sy = y + h * (0.62 + row * 0.12);
      ell(g, '#16151a', sx, sy - 6 - row, 2.2 + row * 0.3, 2.2 + row * 0.3);
      box(g, '#16151a', sx - 2.4, sy - 4 - row, 4.8 + row * 0.6, 8 + row, 1);
    }
    seg(g, '#c9a24a', 1, [[x + w * 0.86, y + h * 0.75], [x + w * 0.86, y + h * 0.2]]);
    poly(g, '#16141a', [[x + w * 0.86, y + h * 0.2], [x + w * 0.96, y + h * 0.2], [x + w * 0.96, y + h * 0.42], [x + w * 0.91, y + h * 0.37], [x + w * 0.86, y + h * 0.42]]);
  } else {
    // The crest: the laurel round the cream point on black (the banner's own).
    box(g, '#17141a', x, y, w, h);
    const cx = x + w / 2;
    const cy = y + h / 2;
    const s = Math.min(w, h) / 60;
    for (const d of [-1, 1]) for (let i = 0; i < 7; i++) {
      const a = Math.PI / 2 + d * (0.35 + i * 0.38);
      ell(g, '#d6ad48', cx + Math.cos(a) * 18 * s, cy + Math.sin(a) * 18 * s, 5 * s, 2.4 * s, a + Math.PI / 2 + d * 0.5);
    }
    ell(g, '#efe4c6', cx, cy, 5 * s, 5 * s);
  }
  // The varnish: a soft sheen across one corner, darker at the foot.
  for (let i = 0; i < 2; i++) ell(g, 'rgba(255,236,200,.05)', x + r() * w, y + r() * h * 0.5, w * 0.4, h * 0.2);
  g.fillStyle = vgrad(g, y, y + h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.25)']]);
  g.fillRect(x, y, w, h);
  g.restore();
  // Its own small brass picture lamp over it, and its shade on the plaster under it.
  panel(g, x + w / 2 - 9, y - 13, 18, 4, '#8a6a2e', 1);
  seg(g, '#5a4a2a', 1.2, [[x + w / 2, y - 9], [x + w / 2, y - 6]]);
  g.fillStyle = vgrad(g, y + h + 5, y + h + 16, [[0, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x - 3, y + h + 5, w + 6, 11);
}
// The crossed katanas under the crest on a dark oak board.
function blades(g, x, y) {
  panel(g, x - 34, y - 30, 68, 60, '#3a2214', 2, 0.8);
  for (const d of [-1, 1]) {
    g.save();
    g.translate(x, y + 6);
    g.rotate(d * 0.62);
    box(g, INKD, -32, -2.2, 64, 4.4, 2);
    box(g, '#d6dae0', -14, -1.2, 44, 2.4, 1);
    box(g, '#1d1a1e', -30, -1.4, 14, 2.8, 1);
    ell(g, '#c9a24a', -15, 0, 1.4, 3.6);
    g.restore();
  }
  for (const d of [-1, 1]) for (let i = 0; i < 4; i++) {
    const a = -Math.PI / 2 + d * (0.5 + i * 0.4);
    ell(g, '#d6ad48', x + Math.cos(a) * 10, y - 12 + Math.sin(a) * 10, 2.6, 1.3, a + Math.PI / 2);
  }
  ell(g, '#efe4c6', x, y - 12, 2.6, 2.6);
}
// The gallery's back wall and doors over [x0, x1], the deck's shade under it. Each door its kind (`DOOR_KINDS`): a pair of glazed
// leaves, an office door with a lit frosted pane, one standing ajar on a lit room, an arched plank door, the rocket man's steel one (his
// drawn live). Never two alike, never an even step between them (clockmap.js `BALC.doors`).
const DOOR_KINDS = ['double', 'office', 'ajar', 'arched', 'steel'];
function galleryWall(g, x0, x1, t, y) {
  box(g, '#625645', x0, t + 30, x1 - x0, y - t - 30);
  g.fillStyle = vgrad(g, t + 30, y, [[0, 'rgba(0,0,0,.45)'], [0.6, 'rgba(0,0,0,.15)'], [1, 'rgba(0,0,0,.08)']]);
  g.fillRect(x0, t + 30, x1 - x0, y - t - 30);
  // A picture rail and a cornice under the vault.
  panel(g, x0, t + 30, x1 - x0, 7, '#4a3a2a', 1, 0.6);
  panel(g, x0, y - 150, x1 - x0, 3, '#4a3626', 1, 0.6);
  // A dado to chair height on the gallery too, its rail lit.
  box(g, '#3a2214', x0, y - 34, x1 - x0, 34);
  panel(g, x0, y - 37, x1 - x0, 5, '#5a3620', 1.5, 0.7);
  box(g, '#2e1c10', x0, y - 16, x1 - x0, 6);
  for (const [x, d] of [[x0, 1], [x1, -1]]) {
    g.fillStyle = hgrad(g, x, x + d * 40, [[0, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(Math.min(x, x + d * 40), t + 30, 40, y - t - 30);
  }
}
function balcDoor(g, kind, dx, y) {
  if (kind === 'double') {
    const dw = 58;
    const dh = 84;
    panel(g, dx - dw / 2 - 7, y - dh - 30, dw + 14, dh + 30, '#3a2214', 2, 0.8);
    // A fanlight: a half wheel of glazing over the pair.
    g.save();
    g.beginPath();
    g.arc(dx, y - dh - 2, dw / 2, Math.PI, 0);
    g.closePath();
    g.fillStyle = INKD;
    g.fill();
    g.clip();
    g.fillStyle = '#3a3a34';
    g.fillRect(dx - dw / 2, y - dh - 30, dw, 30);
    for (let k = 1; k < 6; k++) seg(g, '#3a2214', 1.4, [[dx, y - dh - 2], [dx + Math.cos(Math.PI + (k * Math.PI) / 6) * 30, y - dh - 2 + Math.sin(Math.PI + (k * Math.PI) / 6) * 30]]);
    g.restore();
    for (const s of [-1, 1]) {
      const lx = s < 0 ? dx - dw / 2 : dx;
      panel(g, lx, y - dh, dw / 2, dh, '#4a2c1a', 1.5, 0.8);
      box(g, INKD, lx + 5, y - dh + 6, dw / 2 - 10, dh * 0.5, 1.5);
      box(g, '#2e3236', lx + 6, y - dh + 7, dw / 2 - 12, dh * 0.5 - 2, 1);
      for (const q of [0.33, 0.66]) seg(g, '#3a2214', 1.2, [[lx + 6, y - dh + 7 + (dh * 0.5 - 2) * q], [lx + dw / 2 - 6, y - dh + 7 + (dh * 0.5 - 2) * q]]);
      box(g, '#2e1a0e', lx + 5, y - dh * 0.4, dw / 2 - 10, dh * 0.32, 1.5);
      ell(g, '#c9a24a', s < 0 ? dx - 4 : dx + 4, y - dh * 0.5, 1.8, 1.8);
    }
    return;
  }
  if (kind === 'office') {
    const dw = 38;
    const dh = 80;
    panel(g, dx - dw / 2 - 5, y - dh - 6, dw + 10, dh + 6, '#3a2214', 2, 0.8);
    panel(g, dx - dw / 2, y - dh, dw, dh, '#55331f', 1.5, 0.8);
    // The frosted upper pane, lit from the office behind; a brass plate, a kick plate.
    box(g, INKD, dx - dw / 2 + 5, y - dh + 6, dw - 10, 32, 1.5);
    box(g, '#c8b08a', dx - dw / 2 + 6, y - dh + 7, dw - 12, 30, 1);
    box(g, 'rgba(255,240,210,.35)', dx - dw / 2 + 8, y - dh + 9, dw - 22, 4, 1);
    box(g, '#2e1a0e', dx - dw / 2 + 5, y - dh + 44, dw - 10, 22, 1.5);
    panel(g, dx - 6, y - dh + 40, 12, 3, '#b08a3e', 1, 0.6);
    box(g, '#8a6a2e', dx - dw / 2 + 2, y - 8, dw - 4, 6, 1);
    ell(g, '#c9a24a', dx + dw / 2 - 6, y - dh * 0.45, 2, 2);
    return;
  }
  if (kind === 'ajar') {
    const dw = 36;
    const dh = 82;
    panel(g, dx - dw / 2 - 5, y - dh - 6, dw + 10, dh + 6, '#3a2214', 2, 0.8);
    // A lit room through the gap, the leaf swung in, its edge to us; the light falling out onto the deck.
    g.fillStyle = vgrad(g, y - dh, y, [[0, '#6a4a2a'], [1, '#a27a46']]);
    g.fillRect(dx - dw / 2, y - dh, dw, dh);
    poly(g, '#2a1a10', [[dx - dw / 2, y - dh], [dx + dw / 2 - 14, y - dh + 4], [dx + dw / 2 - 14, y - 2], [dx - dw / 2, y]]);
    poly(g, '#4a2c1a', [[dx + dw / 2 - 16, y - dh + 4], [dx + dw / 2 - 12, y - dh + 3], [dx + dw / 2 - 12, y - 1], [dx + dw / 2 - 16, y - 2]]);
    poly(g, 'rgba(255,214,150,.18)', [[dx + dw / 2 - 12, y - 1], [dx + dw / 2, y], [dx + dw / 2 + 30, y + 10], [dx + dw / 2 - 6, y + 10]]);
    return;
  }
  if (kind === 'arched') {
    const dw = 42;
    const dh = 88;
    const top = y - dh;
    const arch = (r) => {
      g.beginPath();
      g.moveTo(dx - dw / 2 - r, y);
      g.lineTo(dx - dw / 2 - r, top + dw / 2);
      g.arc(dx, top + dw / 2, dw / 2 + r, Math.PI, 0);
      g.lineTo(dx + dw / 2 + r, y);
      g.closePath();
    };
    arch(7);
    g.fillStyle = '#3a2214';
    g.fill();
    arch(0);
    g.fillStyle = INKD;
    g.fill();
    g.save();
    arch(-1.4);
    g.clip();
    for (let k = 0; k < 5; k++) box(g, k % 2 ? '#4e2e1a' : '#55331f', dx - dw / 2 + k * (dw / 5), top, dw / 5 - 1, dh);
    for (const sy of [top + 30, y - 22]) panel(g, dx - dw / 2, sy, dw * 0.8, 4, '#2a2a2e', 1, 0.6);
    g.restore();
    ell(g, '#3a3a3e', dx + dw / 2 - 8, y - dh * 0.45, 3, 3);
    return;
  }
  steelDoor(g, dx - 20, y - 80, 40, 80);
}
// The armoury's gallery (Dec 8, later): its two steel doors' openings, dark, a little warm light low from the passage behind.
const ARMS_GX = ARMS.x0 + 70;
const ARMS_IN = ARMS.x1 - 62;
const ARMS_OUT = at(-4010);
function armsDoorway(g, dx, y) {
  panel(g, dx - 25, y - 85, 50, 85, '#2a2a2e', 2, 0.8);
  g.fillStyle = vgrad(g, y - 80, y, [[0, '#0b0a09'], [0.7, '#17120e'], [1, '#33261a']]);
  g.fillRect(dx - 20, y - 80, 40, 80);
}
// The rocket man's: riveted steel, a vision slit, a heavy handle.
function steelDoor(g, x, y, w, h) {
  panel(g, x - 4, y - 4, w + 8, h + 4, '#2a2a2e', 2, 0.8);
  panel(g, x, y, w, h, '#3e4248', 1.5, 0.8);
  for (const ry of [y + 6, y + h / 2, y + h - 6]) for (const rx of [x + 5, x + w - 5]) rivet(g, rx, ry, 1.3);
  box(g, INKD, x + 10, y + 18, w - 20, 4, 1);
  panel(g, x + w - 9, y + h * 0.48, 4, 12, '#6a6e72', 1);
}
// The deck over [x0, x1] at y: boards from above, a carved fascia (sunk panels, a gold bead), dentils, its shade on the wall under it.
function galleryDeck(g, x0, x1, y) {
  const top = y - 10;
  g.fillStyle = vgrad(g, y + 22, y + 66, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x0, y + 22, x1 - x0, 44);
  box(g, '#5a3c24', x0 - 4, top, x1 - x0 + 8, 14);
  for (let k = 1; k < 3; k++) seg(g, 'rgba(20,10,4,.3)', 1, [[x0 - 4, top + k * 4.6], [x1 + 4, top + k * 4.6]]);
  g.fillStyle = vgrad(g, top, y + 4, [[0, 'rgba(0,0,0,.3)'], [1, 'rgba(255,230,190,.06)']]);
  g.fillRect(x0 - 4, top, x1 - x0 + 8, 14);
  panel(g, x0 - 6, y + 3, x1 - x0 + 12, 16, '#3e2616', 2, 0.9);
  for (let x = x0 + 8; x < x1 - 40; x += 58) box(g, '#2e1c10', x, y + 6, 50, 10, 1.5);
  seg(g, '#b08a3e', 1, [[x0 - 4, y + 18], [x1 + 4, y + 18]]);
  seg(g, 'rgba(255,230,190,.18)', 1, [[x0 - 4, y + 4], [x1 + 4, y + 4]]);
  for (let x = x0 - 2; x < x1; x += 8) box(g, '#2a170d', x, y + 20, 5, 4, 1);
}
// A column under the deck: a turned oak post on a plinth, a brass band, a carved bracket each side under the fascia.
function column(g, x, floorY, deckY) {
  const b = deckY + 24;
  contact(g, x, floorY - 8, 26, 0.5);
  panel(g, x - 9, floorY - 22, 18, 14, '#3a2214', 2, 0.8);
  panel(g, x - 6, b, 12, floorY - 22 - b, '#4a2c1a', 2, 0.8);
  box(g, 'rgba(255,220,180,.12)', x - 3, b + 2, 2, floorY - 26 - b);
  panel(g, x - 7.5, floorY - 52, 15, 4, '#8a6a2e', 1, 0.7);
  panel(g, x - 8, b - 2, 16, 8, '#3a2214', 2, 0.8);
  for (const d of [-1, 1]) poly(g, '#3a2214', [[x + d * 6, b], [x + d * 26, b], [x + d * 26, b + 3], [x + d * 6, b + 22]]);
}
// The rail over [x0, x1] at y, in front of whoever stands on it: turned oak balusters, square newels capped in brass.
const railArt = (x0, x1, y0, key) =>
  baked(key, [x0 - 20, y0 - 34, x1 - x0 + 40, 44], (g) => {
    const y = y0 + 3;
    const H = 20;
    for (let x = x0 + 4; x < x1 - 3; x += 9) {
      poly(g, INKD, [[x - 2.2, y], [x + 2.2, y], [x + 1.4, y - 5], [x + 3, y - 11], [x + 1.2, y - H + 2], [x - 1.2, y - H + 2], [x - 3, y - 11], [x - 1.4, y - 5]]);
      poly(g, '#5a3620', [[x - 1.2, y - 0.5], [x + 1.2, y - 0.5], [x + 0.6, y - 5], [x + 2, y - 11], [x + 0.5, y - H + 2.5], [x - 0.5, y - H + 2.5], [x - 2, y - 11], [x - 0.6, y - 5]]);
    }
    panel(g, x0 - 6, y - 4, x1 - x0 + 12, 4, '#3a2214', 1);
    const posts = [x0 - 3, x1 + 3];
    for (let x = x0 + 150 + h2(x0, 3) * 30; x < x1 - 80; x += 190 + h2(x, 4) * 60) posts.push(x);
    for (const x of posts) {
      panel(g, x - 4, y - H - 5, 8, H + 5, '#4a2c1a', 1.5);
      ell(g, INKD, x, y - H - 8, 3.6, 3.6);
      ell(g, '#c9a24a', x, y - H - 8.4, 2.6, 2.6);
    }
    panel(g, x0 - 7, y - H - 5, x1 - x0 + 14, 5, '#55331f', 2, 0.9);
    seg(g, 'rgba(255,230,190,.25)', 1, [[x0 - 5, y - H - 4.2], [x1 + 5, y - H - 4.2]]);
  });
// Two Parcademy banners hung off the hall's rail (Adrian, Nov 29: anywhere that's theirs flies it), drawn with the rail.
const RAIL_BANNERS = [at(-3150), at(-2768)];
const railBanners = () =>
  baked('st-railban', [RAIL_BANNERS[0] - 30, BALC.y - 30, RAIL_BANNERS[1] - RAIL_BANNERS[0] + 60, 80], (g) => {
    for (const x of RAIL_BANNERS) banner(g, x, BALC.y - 14, 0.62);
  });
function gallery(g, r, t) {
  const y = BALC.y;
  const w = r.x1 - r.x0;
  box(g, PLASTER, r.x0, t, w, r.y - t);
  const rr = seeded(53);
  for (let i = 0; i < w / 70; i++) ell(g, rr() < 0.5 ? 'rgba(40,30,20,.07)' : 'rgba(255,245,225,.05)', r.x0 + rr() * w, t + rr() * (r.y - t), 50 + rr() * 90, 30 + rr() * 60);
  galleryWall(g, BALC.x0, BALC.x1, t, y);
  BALC.doors.forEach((dx, k) => {
    // The rocket man's (the last) is live (`drawRocketMan`): only its frame and the dark behind it here.
    if (k === BALC.doors.length - 1) {
      panel(g, dx - 26, y - 86, 52, 86, '#2a2a2e', 2, 0.8);
      box(g, '#0c0806', dx - 20, y - 80, 40, 80);
      return;
    }
    balcDoor(g, DOOR_KINDS[k], dx, y);
  });
  // The paintings and the crest between the doors, a banner hung on the wall, the stair's big one.
  const [d0, d1, d2, d3, d4] = BALC.doors;
  // Dec 8 (Adrian: everything too big for us): each about 0.65, hung at a man's eye on the gallery, the big two still over the doors.
  painting(g, (d0 + d1) / 2 - 34, y - 86, 68, 38, 'train', 3);
  banner(g, (d1 + d2) / 2, y - 100, 0.56);
  blades(g, (d2 + d3) / 2, y - 76);
  painting(g, (d2 + d3) / 2 - 17, y - 142, 34, 26, 'crest', 5);
  painting(g, (d3 + d4) / 2 - 22, y - 82, 44, 30, 'fort', 7);
  painting(g, d0 - 46, y - 162, 92, 34, 'drill', 9);
  painting(g, at(-2338), HALL - 230, 62, 40, 'fort', 11);
  galleryDeck(g, BALC.x0, BALC.x1, y);
}
// Where each painting's brass lamp throws its light (the light map's; as `gallery` places them).
const PICTURE_LAMPS = (() => {
  const [d0, d1, d2, d3, d4] = BALC.doors;
  const y = BALC.y;
  return [[(d0 + d1) / 2, y - 66], [(d2 + d3) / 2, y - 132], [(d3 + d4) / 2, y - 70], [d0, y - 148], [at(-2307), HALL - 216]];
})();
function hallRoom(g, r) {
  const t = ctop(r);
  const w = r.x1 - r.x0;
  gallery(g, r, t);
  // Dec 7, later: the panelling to chair height (it ran to 100, leaving no wall under the gallery), small pictures over it.
  wainscot(g, r.x0, w, r.y, 58, 52);
  soffit(g, r.x0, w, t, 40, '#4a4236');
  // Dec 8: the duct up under the soffit, behind the pendants' mounts, its registers between the lamps.
  duct(g, r.x0, r.x1, t + 46, 73, { t: t + 36, regs: [at(-3050), at(-2810), at(-2530)] });
  for (let x = r.x0 + 140; x < r.x1 - 40; x += 300) {
    poly(g, INKD, [[x - 30, t + 40], [x + 30, t + 40], [x + 12, t + 66], [x - 12, t + 66]]);
    poly(g, '#3a3e42', [[x - 28, t + 40], [x + 28, t + 40], [x + 11, t + 64], [x - 11, t + 64]]);
    for (const d of [-14, 14]) rivet(g, x + d, t + 48, 1.4);
  }
  // The back bar where the booking office was: a mahogany surround, three mirror panes between carved pilasters, two shelves of
  // bottles before them, a cabinet under; the counter and the bartender in front are live (`drawCook`).
  const bx0 = at(-3320);
  const bx1 = at(-2980);
  const deck = BALC.y + 24;
  panel(g, bx0, deck, bx1 - bx0, r.y - deck, '#4a2414', 3, 0.8);
  const pw = (bx1 - bx0 - 24) / 3;
  for (let k = 0; k < 3; k++) {
    const x = bx0 + 12 + k * pw;
    box(g, INKD, x + 4, deck + 10, pw - 8, 66, 2);
    g.fillStyle = vgrad(g, deck + 10, deck + 76, [[0, '#3a3c3e'], [0.5, '#4e504c'], [1, '#2e2e2c']]);
    g.fillRect(x + 5, deck + 11, pw - 10, 64);
    poly(g, 'rgba(255,250,235,.08)', [[x + 10, deck + 70], [x + 40, deck + 12], [x + 58, deck + 12], [x + 28, deck + 70]]);
    for (const sy of [deck + 40, deck + 66]) {
      panel(g, x + 4, sy, pw - 8, 3, '#6a3a20', 1, 0.7);
      for (let bx = x + 10; bx < x + pw - 12; bx += 9 + h2(bx, 2) * 5) {
        const bh = 9 + h2(bx, 3) * 5;
        const c = ['#6a3a1a', '#2e3a2a', '#8a6a3a', '#3a2a22', '#a88a5a'][Math.floor(h2(bx, 4) * 5)];
        box(g, INKD, bx - 2.6, sy - bh - 0.6, 5.2, bh + 0.6, 1.8);
        box(g, c, bx - 2, sy - bh, 4, bh, 1.5);
        box(g, INKD, bx - 1, sy - bh - 3, 2, 3);
        box(g, 'rgba(255,240,210,.3)', bx - 1.2, sy - bh + 2, 1, bh - 4);
      }
    }
    if (k < 2) panel(g, x + pw - 3, deck + 4, 6, 78, '#5a2e18', 1.5, 0.8);
  }
  panel(g, bx0 + 4, deck + 82, bx1 - bx0 - 8, r.y - deck - 82, '#3a1c10', 2, 0.7);
  // Under the gallery right of the bar: small pictures over the panelling.
  painting(g, at(-2900), HALL - 108, 34, 24, 'crest', 13);
  painting(g, at(-2610), HALL - 110, 46, 28, 'drill', 15);
  // The gallery's columns: at the bar's ends, then on at uneven steps.
  for (const dx of [-3334, -2966, -2706, -2448]) column(g, at(dx), r.y, BALC.y);
  // Dec 9: velvet drapes tied back by two of the columns, and brass sconces between the small pictures.
  drape(g, at(-2966) + 22, r.y, 1);
  drape(g, at(-2448) - 22, r.y, -1);
  for (const x of SCONCES) sconce(g, x, HALL - 88);
  // The landing's handrail and its newels, down the steps.
  seg(g, INKD, 5, [[at(-2290), TOP - 52], [at(-2370), HALL - 52]]);
  seg(g, '#6a4428', 2.6, [[at(-2290), TOP - 52], [at(-2370), HALL - 52]]);
  seg(g, INKD, 5, [[at(-2290), TOP - 52], [at(-2210), TOP - 52]]);
  seg(g, '#6a4428', 2.6, [[at(-2290), TOP - 52], [at(-2210), TOP - 52]]);
  for (const x of [at(-2370), at(-2290)]) panel(g, x - 4, (x === at(-2370) ? HALL : TOP) - 60, 8, 60, '#6a4a2a', 2);
  alarmLamp(g, at(-2720), t + 96);
  alarmLamp(g, at(-3140), t + 96);
  for (const x of [at(-2840), at(-2540), at(-2420)]) {
    panel(g, x - 26, r.y - 22, 52, 6, '#5a3a20', 2);
    for (const d of [-20, 16]) panel(g, x + d, r.y - 16, 4, 16, '#3a2414', 1);
  }
}
// Dec 9 (the officers' club, Adrian: "so dark and repetitive"): a velvet drape from under the gallery to the floor, tied back toward the
// column with a gold cord and tassel (d: the side it's gathered to), and a brass two-candle sconce. Mine.
const SCONCES = [at(-2810), at(-2660)];
function drape(g, x, floorY, d) {
  const top = BALC.y + 26;
  const tie = floorY - 62;
  const out = (u) => x - d * (u < 0 ? 0 : u);
  // Its outline: wide at the top, drawn in at the tie, flaring to the floor.
  const L = [[out(30), top], [out(26), top + 30], [out(12), tie], [out(22), floorY - 20], [out(28), floorY]];
  const R = [[out(-2), floorY], [out(2), floorY - 20], [out(4), tie], [out(-2), top + 30], [out(-4), top]];
  poly(g, INKD, [...L.map(([px, py]) => [px - d * 1.5, py]), ...R.map(([px, py]) => [px + d * 1.5, py])]);
  poly(g, '#5a1a16', [...L, ...R]);
  // Its folds: darker valleys, a lit ridge, gathered at the tie.
  for (const [a, b, c] of [[6, 4, 8], [14, 7, 14], [22, 10, 21]]) {
    seg(g, '#3a0e0c', 2.2, [[out(a), top + 2], [out(b), tie], [out(c), floorY - 1]]);
    seg(g, 'rgba(170,70,56,.35)', 1, [[out(a + 3), top + 2], [out(b + 1.5), tie], [out(c + 3), floorY - 1]]);
  }
  // The pelmet's gold edge, the cord and its tassel.
  panel(g, Math.min(out(32), out(-6)), top - 3, 38, 6, '#3a1c10', 1.5);
  seg(g, '#c9a24a', 1, [[out(32), top + 2], [out(-6), top + 2]]);
  seg(g, INKD, 3, [[out(14), tie], [out(-1), tie - 4]]);
  seg(g, '#c9a24a', 1.6, [[out(14), tie], [out(-1), tie - 4]]);
  poly(g, INKD, [[out(-1) - 2.6, tie - 3], [out(-1) + 2.6, tie - 3], [out(-1) + 3.6, tie + 12], [out(-1) - 3.6, tie + 12]]);
  poly(g, '#c9a24a', [[out(-1) - 1.6, tie - 2], [out(-1) + 1.6, tie - 2], [out(-1) + 2.6, tie + 11], [out(-1) - 2.6, tie + 11]]);
}
function sconce(g, x, y) {
  panel(g, x - 5, y - 2, 10, 16, '#6a5228', 1.5);
  for (const d of [-1, 1]) {
    seg(g, INKD, 3.2, [[x, y + 8], [x + d * 10, y + 10], [x + d * 13, y + 2]]);
    seg(g, GILT, 1.6, [[x, y + 8], [x + d * 10, y + 10], [x + d * 13, y + 2]]);
    ell(g, INKD, x + d * 13, y + 2, 4.6, 2);
    ell(g, GILT, x + d * 13, y + 1.6, 3.6, 1.3);
    panel(g, x + d * 13 - 1.6, y - 7, 3.2, 8, '#efe6cc', 1);
    ell(g, '#fff1c8', x + d * 13, y - 9, 1.6, 2.4);
  }
}
// ---------- The armoury, across the shaft (Dec 7, later; Adrian's pick of my three) ----------
// Their armoury over the old hoist shaft: a gallery like the hall's (one steel door), rifle racks, a katana rack, the pistol bench with
// its ammunition tins, two steel lockers, the banner. Its wall onto the shaft (`armsWall`) and the lip (`lipArt`) are their own pieces.
function rifleRack(g, x, floorY, n) {
  panel(g, x - 4, floorY - 52, n * 12 + 8, 5, '#3a2214', 1.5);
  panel(g, x - 4, floorY - 10, n * 12 + 8, 6, '#3a2214', 1.5);
  for (let k = 0; k < n; k++) {
    const rx = x + 4 + k * 12;
    seg(g, INKD, 3.4, [[rx, floorY - 8], [rx + 1, floorY - 58]]);
    seg(g, '#4a4e52', 1.8, [[rx, floorY - 22], [rx + 1, floorY - 58]]);
    poly(g, INKD, [[rx - 3, floorY - 6], [rx + 3, floorY - 6], [rx + 2.4, floorY - 24], [rx - 1.4, floorY - 22]]);
    poly(g, '#6a4428', [[rx - 2, floorY - 7], [rx + 2, floorY - 7], [rx + 1.6, floorY - 23], [rx - 0.8, floorY - 21.5]]);
  }
}
function armsRoom(g, r) {
  const t = ctop(r);
  const w = r.x1 - r.x0;
  bricks(g, r.x0, t, w, r.h + 20, 97, ['#2a201a', '#4e3a2e', '#46342a', '#523e30'], 30, 12);
  g.fillStyle = vgrad(g, t, r.y, [[0, 'rgba(10,8,6,.55)'], [1, 'rgba(10,8,6,.15)']]);
  g.fillRect(r.x0, t, w, r.h + 20);
  dado(g, r.x0, w, r.y, 64, '#26282a', 7);
  soffit(g, r.x0, w, t, 30, '#34302c');
  // Dec 8, later (Adrian: the gallery back, the footbridge not): William and Otto run it (Dec 9: Otto for Shade), out of its right door and in at its left
  // (the doors' leaves are drawn live, station.js `drawGallery`).
  galleryWall(g, ARMS_GX, r.x1, t, BALC.y);
  for (const dx of [ARMS_IN, ARMS_OUT]) armsDoorway(g, dx, BALC.y);
  banner(g, at(-3850), BALC.y - 120, 0.74);
  galleryDeck(g, ARMS_GX, r.x1, BALC.y);
  column(g, ARMS_GX + 40, r.y, BALC.y);
  column(g, at(-3880), r.y, BALC.y);
  // The racks, the katanas, the bench, the lockers.
  rifleRack(g, at(-4200), r.y, 7);
  panel(g, at(-4070), r.y - 92, 92, 5, '#3a2214', 1.5);
  for (let k = 0; k < 4; k++) {
    const ky = r.y - 98 + k * 0 - (k % 2) * 8;
    const kx = at(-4062) + (k >> 1) * 42;
    box(g, INKD, kx - 1, ky - 2.2, 40, 4.4, 2);
    box(g, '#d6dae0', kx + 12, ky - 1.2, 26, 2.4, 1);
    box(g, '#1d1a1e', kx, ky - 1.4, 11, 2.8, 1);
    ell(g, '#c9a24a', kx + 11.5, ky, 1.3, 3.2);
  }
  // The pistol bench: a top, a vice, three pistols laid out, a rod, a lamp; tins under it.
  const bx = at(-3990);
  panel(g, bx, r.y - 28, 80, 6, '#5a3a20', 2);
  for (const dx of [4, 72]) panel(g, bx + dx, r.y - 22, 4, 22, '#3a2414', 1);
  panel(g, bx + 6, r.y - 34, 12, 6, '#4a4e52', 1);
  for (let k = 0; k < 3; k++) {
    const px = bx + 26 + k * 14;
    box(g, INKD, px - 1, r.y - 33, 11, 4, 1);
    box(g, '#3a3e42', px, r.y - 32.4, 9, 2.6, 1);
    box(g, INKD, px - 1, r.y - 31, 3.4, 4, 1);
  }
  seg(g, '#8a8e92', 1.2, [[bx + 66, r.y - 30], [bx + 78, r.y - 34]]);
  for (let k = 0; k < 3; k++) panel(g, bx + 10 + k * 18, r.y - 14 - (k === 1 ? 10 : 0), 16, 10, '#4a5040', 1.5, 0.7);
  for (let k = 0; k < 2; k++) {
    const lx = at(-3790) + k * 28;
    panel(g, lx, r.y - 62, 26, 62, '#3a3e42', 2, 0.8);
    for (let s = 0; s < 4; s++) box(g, INKD, lx + 7, r.y - 54 + s * 4, 12, 1.4);
    panel(g, lx + 20, r.y - 34, 3, 8, '#6a6e72', 1);
  }
  alarmLamp(g, at(-3940), t + 64);
}
// Its wall onto the shaft: poured, from the vault to the loading door's head (Dec 8: no footbridge doorway); the loading
// door's steel leaves folded back inside; the old hoist's beam out over the shaft, a block and hook hanging from it.
const ARMS_HEAD = HALL - 108;
const armsWall = () =>
  baked('st-armswall', [ARMS.x1 - 60, ctop(ARMSR) - 20, 160, ARMSR.h + 40], (g) => {
    const x = ARMS.x1;
    const w = { x, y: HALL };
    const [a, b] = [x - 16, x];
    concreteFace(g, w, a, b, ctop(ARMSR) - 12, ARMS_HEAD, 0);
    // The loading door's head, a hard dark edge (Dec 8: the footbridge's doorway over it gone with the bridge).
    for (const yy of [ARMS_HEAD]) {
      g.fillStyle = vgrad(g, yy - 6, yy, [[0, 'rgba(255,248,230,0)'], [0.5, 'rgba(255,248,230,.2)'], [0.7, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,.8)']]);
      g.fillRect(a, yy - 6, b - a, 6);
    }
    // The leaves, folded back against the room.
    for (const k of [0, 1]) panel(g, x - 46 - k * 14, ARMS_HEAD + 6 + k * 2, 12, HALL - ARMS_HEAD - 8, k ? '#34383c' : '#3e4248', 1.5, 0.7);
    // The hoist beam, a block and a hook on a short chain over the shaft.
    panel(g, x - 20, ARMS_HEAD - 22, 92, 12, '#2e3236', 1.5, 0.8);
    for (let k = 0; k < 6; k++) rivet(g, x - 12 + k * 15, ARMS_HEAD - 16, 1.2);
    panel(g, x + 56, ARMS_HEAD - 10, 12, 10, '#3a3a3e', 2);
    for (let k = 0; k < 5; k++) ell(g, '#4a4a4e', x + 62, ARMS_HEAD + 4 + k * 6, 1.6, 2.8);
    seg(g, INKD, 3, [[x + 62, ARMS_HEAD + 34], [x + 62, ARMS_HEAD + 40], [x + 57, ARMS_HEAD + 44], [x + 55, ARMS_HEAD + 39]]);
    seg(g, '#6a6e72', 1.4, [[x + 62, ARMS_HEAD + 34], [x + 62, ARMS_HEAD + 40], [x + 57, ARMS_HEAD + 44], [x + 55, ARMS_HEAD + 39]]);
  });
// The lip: the armoury's floor carried out over the shaft in a stone sill on two corbels (where he stands to stop you).
const lipArt = () =>
  baked('st-lip', [LIP.x - 30, HALL - 20, LIP.out + 60, 90], (g) => {
    const x = LIP.x;
    for (const dx of [6, 18]) poly(g, '#4a4038', [[x - 2 + dx, HALL + 14], [x + 8 + dx, HALL + 14], [x + 2 + dx, HALL + 44], [x - 2 + dx, HALL + 44]]);
    panel(g, x - 18, HALL + BACK, LIP.out + 18, FRONT - BACK + 16, STONE, 2, 0.9);
    seg(g, 'rgba(255,240,215,.5)', 1.4, [[x - 16, HALL + FRONT - 0.4], [x + LIP.out - 2, HALL + FRONT - 0.4]]);
    g.fillStyle = vgrad(g, HALL + FRONT + 4, HALL + FRONT + 16, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
    g.fillRect(x - 18, HALL + FRONT + 4, LIP.out + 18, 12);
  });
function roomArt(r) {
  return baked(`st${r.k}`, [r.x0 - 30, ctop(r) - 40, r.x1 - r.x0 + 60, r.h + 110], (g) => {
    g.save();
    g.beginPath();
    g.rect(r.x0, ctop(r), r.x1 - r.x0, r.h + 40);
    g.clip();
    if (r.k === 'lamp') lampRoom(g, r);
    if (r.k === 'wait') waitRoom(g, r);
    if (r.k === 'hall') hallRoom(g, r);
    if (r.k === 'arms') armsRoom(g, r);
    // Shade into the corners and under the ceiling (light comes from the lamps), soft, never a box.
    g.fillStyle = hgrad(g, r.x0, r.x0 + 90, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(r.x0, ctop(r), 90, r.h + 40);
    g.fillStyle = hgrad(g, r.x1 - 90, r.x1, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]);
    g.fillRect(r.x1 - 90, ctop(r), 90, r.h + 40);
    for (const l of LAMPS) if (l.r === r) {
      if (l.bulb) {
        cordBulb(g, l.x, ctop(r), l.y, l.cold);
        continue;
      }
      rib(g, l.x, ctop(r));
      pendant(g, l.x, ctop(r) + 25, l.y);
    }
    g.restore();
    // The lining round the room where it meets the rock: a dark seam, the cut edge of the slab, lit on its lip.
    g.fillStyle = 'rgba(8,6,4,.5)';
    g.fillRect(r.x0 - 14, ctop(r) - 16, r.x1 - r.x0 + 28, 16);
    g.fillStyle = '#3c3935';
    g.fillRect(r.x0 - 10, ctop(r) - 12, r.x1 - r.x0 + 20, 12);
    g.fillStyle = 'rgba(255,240,220,.08)';
    g.fillRect(r.x0 - 10, ctop(r) - 12, r.x1 - r.x0 + 20, 2);
  });
}

// ---------- Between rooms: a wall down from the ceiling to the doorway (Adrian, Nov 30: a wall and a doorway between every room) ----------
// Dec 7 (Adrian: not a fan of the brick pier and its lintel box; William's house the reference, thinner): his plain poured wall
// (homeart.js `concreteFace`), 18 thick (his is 48): from the vault to the doorway's head, lit bevels at its corners, the head's own
// bevel and hard dark edge; under it the same wall at the back down to the floor, in the head's shade; its shade on the walls each side.
const PART_W = 9;
const DOOR_TOP = 112;
const partArt = (x, floorY, topY) =>
  baked(`stpart${x}`, [x - PART_W - 40, topY - 20, PART_W * 2 + 80, floorY - topY + 40], (g) => {
    const head = floorY - DOOR_TOP;
    const w = { x, y: floorY };
    const [a, b] = [x - PART_W, x + PART_W];
    for (const [e, d] of [[a, -1], [b, 1]]) {
      g.fillStyle = hgrad(g, e, e + d * 40, [[0, 'rgba(0,0,0,.5)'], [0.4, 'rgba(0,0,0,.22)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(Math.min(e, e + d * 40), topY, 40, floorY - topY);
    }
    // The back part, down to the floor: darker, hard shade under the head, grime at its foot.
    concreteFace(g, w, a, b, head, floorY, 0.16);
    g.fillStyle = vgrad(g, head - 4, head + 52, [[0, 'rgba(0,0,0,.72)'], [0.35, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(a, head - 4, b - a, 56);
    g.fillStyle = vgrad(g, floorY - 26, floorY, [[0, 'rgba(8,7,6,0)'], [1, 'rgba(8,7,6,.5)']]);
    g.fillRect(a, floorY - 26, b - a, 26);
    // The front, from the vault to the head.
    concreteFace(g, w, a, b, topY, head + FRONT, 0);
    g.fillStyle = vgrad(g, topY, topY + 40, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(a, topY, b - a, 40);
    const H = head + FRONT;
    g.fillStyle = vgrad(g, H - 6, H, [[0, 'rgba(255,248,230,0)'], [0.4, 'rgba(255,248,230,.26)'], [0.62, 'rgba(255,248,230,.1)'], [0.7, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,.8)']]);
    g.fillRect(a, H - 6, b - a, 6);
  });
const PARTS3 = [
  { x: SLAM.x, y: TOP },
  { x: at(-2200), y: TOP },
];

// ---------- The shaft and the west wall ----------
const shaftArt = () =>
  baked('shaft', [SHAFT.x0 - 30, HALL - 520, SHAFT.x1 - SHAFT.x0 + 60, CEIL - HALL + 560], (g) => {
    const x0 = SHAFT.x0;
    const w = SHAFT.x1 - SHAFT.x0;
    // Sooty brick lining, black up into the dark, the tunnel's lamp light coming up from below.
    bricks(g, x0, HALL - 520, w, CEIL - HALL + 540, 81, ['#120d0a', '#2a1e18', '#251a15', '#30231b'], 30, 12);
    g.fillStyle = vgrad(g, HALL - 520, CEIL + 20, [[0, 'rgba(4,3,2,1)'], [0.5, 'rgba(4,3,2,.6)'], [0.9, 'rgba(60,40,24,.15)'], [1, 'rgba(120,80,40,.1)']]);
    g.fillRect(x0, HALL - 520, w, CEIL - HALL + 540);
    // Its edge into the rock (Dec 7: it met the rock on a ruled line): each course's end brick stepping out unevenly, sinking into the dark.
    g.fillStyle = hgrad(g, x0, x0 + 70, [[0, 'rgba(4,3,2,.6)'], [1, 'rgba(4,3,2,0)']]);
    g.fillRect(x0, HALL - 520, 70, CEIL - HALL + 540);
    for (let y = HALL - 520, k = 0; y < CEIL + 20; y += 11, k++) {
      const out = 3 + h2(k, 9) * 15;
      panel(g, x0 - out, y + 1, out + 4, 9, h2(k, 10) < 0.5 ? '#1c1410' : '#221812', 1.5, 0.35);
    }
    // The crown's stone course where the shaft was cut through it (Dec 7: its last stone ended square): broken back, the break lit faintly.
    {
      const t = TT_ROOMS;
      const brk = [[x0 - 30, t - 5], [x0 - 27, t + 1], [x0 - 20, t + 4], [x0 - 18, t + 9], [x0 - 11, t + 13], [x0 - 9, t + 19]];
      poly(g, '#120d0a', [[x0 + 2, t - 5], ...brk, [x0 + 2, t + 19]]);
      seg(g, 'rgba(160,130,100,.25)', 1.2, brk.slice(0, 4));
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.fillRect(x0 - 30, t + 16, 22, 5);
    }
    // Dec 7 (the iron rungs read as a ladder you couldn't use): the station's cables down its far side instead, sagging between cleats,
    // on down into the tunnel; soot streaks from the trains' smoke.
    for (const [cx, sw, sd] of [[x0 + 30, 2.6, 4], [x0 + 38, 2, 6], [x0 + 104, 3, 3]]) {
      for (let y = HALL - 470 + sd * 7; y < CEIL + 10; y += 96) {
        const b = 3 + h2(y, sd) * 5;
        g.strokeStyle = '#0c0a09';
        g.lineWidth = sw + 1.4;
        g.beginPath();
        g.moveTo(cx, y);
        g.quadraticCurveTo(cx + b, y + 48, cx, y + 96);
        g.stroke();
        g.strokeStyle = 'rgba(120,96,70,.35)';
        g.lineWidth = 0.9;
        g.stroke();
        panel(g, cx - 4, y - 2, 8, 4, '#3a3a3e', 1, 0.6);
      }
    }
    for (let i = 0; i < 8; i++) {
      const sx = x0 + 40 + h2(i, 3) * (w - 60);
      g.fillStyle = vgrad(g, HALL - 200, CEIL, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
      g.fillRect(sx, HALL - 200, 6 + h2(i, 4) * 10, CEIL - HALL + 200);
    }
  });
// The hall's west wall: brick from the floor to the ceiling, an iron-framed blind window in it; once blown, a ragged hole.
function westWall(g, blown, ms, now) {
  const x = WALL.x;
  const y0 = ctop(HALLR);
  const pts = holePts();
  g.save();
  // Once blown, the hole (Dec 8, Adrian: the footbridge and its doorway gone).
  g.beginPath();
  g.rect(x - 30, y0 - 20, 60, HALL - y0 + 30);
  if (blown) {
    pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
  }
  g.clip('evenodd');
  put(g, wallArt());
  g.restore();
  if (!blown) return;
  // Dec 7 (it was a hole cut on a ruled line): the break stepped brick by brick, the ends lit by the fire under them, cracks up the wall,
  // two bricks hanging loose, the hall's lining torn back off the brick round it; rubble on the floor, fire on the edges.
  put(g, breakArt());
  glow(g, '10,8,6', x + 10, HALL - 80, 80, 0.5 * clamp(ms / 300), 110);
  for (const [k, dx, w, hgt] of [[0, 40, 46, 16], [1, 78, 30, 10], [2, 104, 18, 7], [3, -8, 20, 9]]) {
    const cx = x + dx;
    contact(g, cx, HALL, w * 1.3, 0.6);
    poly(g, '#6a4632', [[cx - w / 2, HALL], [cx - w * 0.3, HALL - hgt], [cx + w * 0.1, HALL - hgt * 1.2], [cx + w / 2, HALL]]);
    seg(g, 'rgba(255,220,170,.3)', 1, [[cx - w * 0.3, HALL - hgt], [cx + w * 0.1, HALL - hgt * 1.2]]);
    if (k === 0) for (let i = 0; i < 5; i++) panel(g, cx - 18 + i * 8, HALL - 6 - (i % 2) * 5, 9, 5, '#8a5a3e', 1, 0.5);
  }
  // Burning where there's something to burn: the stump, the floor's broken end, the torn dado.
  for (const [fx, y, s] of [[x - 12, HALL - 10, 0.7], [x + 8, HALL - 2, 1], [x + 40, HALL - 30, 0.6]]) drawFire(g, fx, y, ms - s * 200, now, y, 18, s);
}
// The hole's outline, from (WALL.x, HALL), clockwise: the break across the top stepped on the brick courses (11), the wall's whole
// thickness gone under it (slivers of its face read as ruled lines; the lining's torn edge is breakArt's), a low stump of its foot.
// Dec 7, later: kept under the footbridge's doorway (its sill's girder at the gallery's height held; the brick under it went).
const BREAK = [[-31, -112], [-17, -112], [-17, -101], [-5, -101], [-5, -123], [6, -123], [6, -112], [18, -112], [18, -101], [31, -101]];
const HOLE_PTS = [...BREAK, [31, 4], [6, 4], [6, -4], [-7, -4], [-7, -10], [-19, -10], [-19, -3], [-31, -3]];
const holePts = () => HOLE_PTS.map(([dx, dy]) => [WALL.x + dx, HALL + dy]);
const BREAK_LIT = BREAK.slice(0, -1).flatMap(([a, y], i) => (y === BREAK[i + 1][1] && Math.min(BREAK[i + 1][0], 22) > Math.max(a, -24) ? [[Math.max(a, -24), Math.min(BREAK[i + 1][0], 22), y]] : []));
const breakArt = () =>
  baked('westbreak', [WALL.x - 40, HALL - 260, 140, 270], (g) => {
    const x = WALL.x;
    const P = (dx, dy) => [x + dx, HALL + dy];
    // Through the hole: the dark of the shaft, deepest in the wall's thickness (the hall's lining never shows through it).
    g.fillStyle = hgrad(g, x - 31, x + 31, [[0, 'rgba(5,4,3,.3)'], [0.55, 'rgba(5,4,3,.9)'], [1, 'rgba(5,4,3,.96)']]);
    path(g, holePts());
    g.fill();
    // The lining torn back off the hall's wall round the hole: bare scorched brick, its torn edge chipped and lit.
    const tear = [P(20, -128), P(34, -122), P(30, -110), P(46, -98), P(40, -86), P(58, -72), P(48, -58), P(54, -44), P(42, -32), P(50, -20), P(38, -10), P(44, 0), P(20, 0)];
    g.save();
    path(g, tear);
    g.clip();
    bricks(g, x + 10, HALL - 220, 60, 222, 63, ['#2a1c14', '#6e4630', '#5e3c2a', '#7a4e36'], 28, 11);
    g.fillStyle = hgrad(g, x + 14, x + 60, [[0, 'rgba(10,6,4,.75)'], [1, 'rgba(10,6,4,.2)']]);
    g.fillRect(x + 10, HALL - 220, 60, 222);
    g.restore();
    seg(g, 'rgba(240,226,196,.55)', 1.6, tear.slice(0, -1));
    seg(g, 'rgba(0,0,0,.45)', 1.2, tear.slice(0, -1).map(([a, b]) => [a - 1.6, b + 1]));
    // Soot fanning up the lining from the hole.
    for (const [dx, dy, a, b] of [[48, -90, 30, 40], [60, -56, 24, 30], [44, -118, 20, 12]]) ell(g, 'rgba(12,8,6,.32)', x + dx, HALL + dy, a, b);
    // The break: each step a brick end, its underside lit warm by the fire under it, its face dark.
    for (let i = 0; i < BREAK.length - 1; i++) {
      const [a, ya] = BREAK[i];
      const [b, yb] = BREAK[i + 1];
      if (ya !== yb) continue;
      const lo = Math.max(a, -24);
      const hi = Math.min(b, 22);
      if (hi <= lo) continue;
      panel(g, x + lo + 1, HALL + ya - 9, hi - lo - 2, 8, i % 4 ? '#7a4e36' : '#8a5a3e', 1.5, 0.8);
      seg(g, 'rgba(255,186,120,.5)', 1.4, [[x + lo + 2, HALL + ya - 0.6], [x + hi - 2, HALL + ya - 0.6]]);
      seg(g, 'rgba(14,8,5,.7)', 2.4, [[x + lo + 1, HALL + ya - 10], [x + hi - 1, HALL + ya - 10]]);
    }
    // Cracks up the wall from the break, along the mortar (stepped, never straight).
    for (const [sx, sy, n] of [[-12, -112, 1], [12, -112, 1], [-2, -123, 0]]) {
      const c = [P(sx, sy)];
      for (let k = 0; k < n; k++) {
        const [cx, cy] = c[c.length - 1];
        c.push([cx, cy - 11], [cx + (h2(sx + k, 4) < 0.5 ? -7 : 7), cy - 11]);
      }
      seg(g, 'rgba(10,6,4,.75)', 1.3, c);
    }
    // Two bricks hanging loose from the break.
    for (const [dx, dy, r] of [[-11, -96, 0.5], [12, -92, -0.35]]) {
      g.save();
      g.translate(x + dx, HALL + dy);
      g.rotate(r);
      panel(g, -7, -4, 14, 8, '#7a4e36', 1.5, 0.8);
      g.restore();
    }
    // The stump: its broken top lit.
    for (const [a, b, y] of [[-19, -7, -10], [-7, 6, -4]]) panel(g, x + a, HALL + y, b - a, -y + 2, '#6a4632', 1.5, 0.7);
  });
const wallArt = () =>
  baked('westwall', [WALL.x - 30, ctop(HALLR) - 20, 60, HALLR.h + 50], (g) => {
    const y0 = ctop(HALLR);
    bricks(g, WALL.x - 24, y0, 46, HALLR.h + 10, 61, ['#3e2a20', '#8a5a3e', '#7a4e36', '#93644a'], 28, 11);
    g.fillStyle = hgrad(g, WALL.x - 24, WALL.x + 22, [[0, 'rgba(0,0,0,.4)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.3)']]);
    g.fillRect(WALL.x - 24, y0, 46, HALLR.h + 10);
    // Its own face toward the room: the hall's plaster and panelling carried round so it meets the long wall, not a seam.
    box(g, PLASTER, WALL.x + 14, y0, 8, HALLR.h - 58);
    box(g, '#3a2214', WALL.x + 14, HALL - 58, 8, 58);
    g.fillStyle = 'rgba(255,240,220,.16)';
    g.fillRect(WALL.x + 20, y0, 2, HALLR.h + 10);
  });

// ---------- The tunnel: a tile that runs left past the train once you're on it ----------
const PT = 1440;
const TT = CEIL - 170;
// Under the rooms (not riding) the tunnel shows only from its crown down: the rooms stand over it.
const TT_ROOMS = CEIL - 60;
const TB = BED + 70;
// Each lamp's x in the tile (the light map has them too).
// Dec 7 (the brick, lamps and posts came round on a regular beat): within the tile nothing is evenly spaced. The ribs at uneven bays; a
// lamp in four of the six bays, the signal and the refuges in others; the cable posts at uneven gaps.
const TRIBS = [60, 270, 560, 740, 1010, 1230];
const TLAMPS = [165, 415, 875, 1365];
const TSIG = 650;
// The lamps hang under the catwalk (Dec 7), the signal on the wall below it.
const TLY = CATWALK + 44;
const SY = CATWALK + 62;
const TNICHE = [440, 1085];
const TPOSTS = (() => {
  const r = seeded(97);
  const gaps = Array.from({ length: 12 }, () => 90 + r() * 70);
  const k = PT / gaps.reduce((a, b) => a + b, 0);
  let x = 0;
  return gaps.map((v) => (x += v * k) - v * k);
})();
const tunnelTile = () =>
  baked('tunnel', [0, TT, PT, TB - TT], (g) => {
    // The lining: sooty brick, each course its own, the mortar close to the brick (a dark grid reads as tiles).
    bricks(g, 0, TT, PT, TB - TT, 91, ['#261c16', '#3a2a22', '#33251e', '#40302a', '#2e221b'], 30, 12);
    // Soot in long soft patches, thickest up in the vault where the smoke rolls.
    const sr = seeded(93);
    for (let i = 0; i < 26; i++) ell(g, 'rgba(8,6,5,.22)', sr() * PT, TT + sr() * (BED - TT), 60 + sr() * 120, 24 + sr() * 50);
    // The vault's crown: curving in over the train, darker and wet toward the top.
    g.fillStyle = vgrad(g, TT, CEIL + 40, [[0, 'rgba(0,0,0,.85)'], [0.6, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(0, TT, PT, CEIL + 40 - TT);
    for (let i = -1; i < TRIBS.length; i++) {
      // Each rib carried over as an arch in the crown to the next, its lit underside.
      const a = (i < 0 ? TRIBS[TRIBS.length - 1] - PT : TRIBS[i]) + 17;
      const b = (i + 1 < TRIBS.length ? TRIBS[i + 1] : TRIBS[0] + PT) + 17;
      g.strokeStyle = 'rgba(70,52,40,.55)';
      g.lineWidth = 16;
      g.beginPath();
      g.moveTo(a, CEIL - 10);
      g.quadraticCurveTo((a + b) / 2, TT + 30 - (b - a - 240) * 0.12, b, CEIL - 10);
      g.stroke();
      g.strokeStyle = 'rgba(255,210,170,.08)';
      g.lineWidth = 3;
      g.stroke();
    }
    // Brick arch rings every so often (the tunnel's ribs), seen on the back wall as pilasters.
    for (const x of TRIBS) {
      // The rib springs from the wall and curves into the vault: its outline round, never plumb from top to bottom.
      const shape = () => {
        g.beginPath();
        g.moveTo(x - 4, BED);
        g.lineTo(x, CEIL + 60);
        g.quadraticCurveTo(x + 2, CEIL + 6, x - 30, CEIL - 22);
        g.lineTo(x + 70, CEIL - 22);
        g.quadraticCurveTo(x + 36, CEIL + 6, x + 34, CEIL + 60);
        g.lineTo(x + 38, BED);
        g.closePath();
      };
      g.save();
      shape();
      g.clip();
      bricks(g, x - 40, CEIL - 30, 120, BED - CEIL + 40, x + 7, ['#120d0a', '#46342a', '#40302a', '#4a382c'], 26, 12);
      g.fillStyle = hgrad(g, x - 4, x + 38, [[0, 'rgba(255,220,180,.1)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]);
      g.fillRect(x - 40, CEIL - 30, 120, BED - CEIL + 40);
      g.restore();
      // Its shadow on the lining beside it, soft.
      g.fillStyle = hgrad(g, x + 36, x + 80, [[0, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(x + 36, CEIL + 40, 44, BED - CEIL - 40);
    }
    // Refuge niches: arched recesses into the dark.
    for (const x of TNICHE) {
      const nw = 70;
      g.save();
      g.beginPath();
      g.moveTo(x, BED - 4);
      g.lineTo(x, ROOF - 30);
      g.arc(x + nw / 2, ROOF - 30, nw / 2, Math.PI, 0);
      g.lineTo(x + nw, BED - 4);
      g.closePath();
      g.fillStyle = '#070505';
      g.fill();
      g.restore();
      seg(g, 'rgba(255,220,180,.12)', 1.6, [[x + 2, BED - 6], [x + 2, ROOF - 30]]);
    }
    // The cables on their brackets along the wall, sagging between.
    for (let k = 0; k < 3; k++) {
      const y = ROOF - 60 + k * 9;
      g.strokeStyle = INKD;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(0, y);
      for (let i = 0; i < TPOSTS.length; i++) {
        const a = TPOSTS[i];
        const b = TPOSTS[i + 1] ?? PT;
        g.quadraticCurveTo((a + b) / 2, y + (b - a) * 0.07, b, y);
      }
      g.stroke();
      g.strokeStyle = ['#3a3430', '#2a3438', '#3a2a26'][k];
      g.lineWidth = 1.6;
      g.stroke();
    }
    for (const x of TPOSTS) panel(g, x - 3, ROOF - 66, 6, 32, '#4a4a50', 1);
    // A patch of newer brick where the lining was mended, redder and cleaner, its edge stepped on the courses.
    {
      const pts = [];
      for (let y = ROOF - 40, k = 0; y <= BED - 8; y += 12, k++) pts.push([772 + h2(k, 3) * 16, y], [772 + h2(k + 1, 3) * 16, y + 12]);
      for (let y = BED - 8, k = 0; y >= ROOF - 40; y -= 12, k++) pts.push([850 - h2(k, 4) * 16, y], [850 - h2(k + 1, 4) * 16, y - 12]);
      g.save();
      path(g, pts);
      g.clip();
      bricks(g, 760, ROOF - 52, 110, BED - ROOF + 50, 95, ['#2a1c16', '#5a3a2a', '#4e3426', '#623e2c'], 30, 12);
      g.restore();
    }
    // The lamps in their cages (the light map's pools are theirs).
    for (const x of TLAMPS) {
      seg(g, INKD, 3, [[x, CATWALK + 10], [x, TLY - 10]]);
      seg(g, '#3a3c3e', 1.6, [[x, CATWALK + 10], [x, TLY - 10]]);
      cageLamp(g, x, TLY);
    }
    // A signal head: a black plate, a red lamp, a white post marker.
    const sx = TSIG;
    panel(g, sx - 2, SY, 4, 110, '#2a2a2e', 1);
    box(g, INKD, sx - 13, SY, 26, 44, 6);
    box(g, '#1a1a1e', sx - 11, SY + 2, 22, 40, 5);
    ell(g, '#b8281c', sx, SY + 14, 6, 6);
    ell(g, '#1a3a24', sx, SY + 30, 6, 6);
    panel(g, 1290, BED - 60, 12, 56, '#d8d2c0', 2);
    // Water seeping down, soot over the lamps.
    for (let i = 0; i < 10; i++) {
      const x = h2(i, 7) * PT;
      g.fillStyle = vgrad(g, CEIL, BED, [[0, 'rgba(20,30,34,.3)'], [1, 'rgba(20,30,34,0)']]);
      g.fillRect(x, CEIL, 4 + h2(i, 8) * 8, (BED - CEIL) * (0.4 + h2(i, 9) * 0.6));
    }
    for (const x of TLAMPS) {
      g.fillStyle = vgrad(g, TLY - 90, TLY - 24, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.3)']]);
      g.beginPath();
      g.ellipse(x, TLY - 48, 40, 40, 0, 0, TAU);
      g.fill();
    }
    // The far line (Dec 9: the oncoming train runs on it): its ballast shoulder up against the wall, its sleepers and rails, behind ours.
    g.fillStyle = vgrad(g, FAR_BED - 12, BED, [[0, '#2a221a'], [0.5, '#1e1812'], [1, '#14100c']]);
    g.fillRect(0, FAR_BED - 10, PT, BED - FAR_BED + 10);
    for (let i = 0; i < 160; i++) {
      const x = h2(i, 21) * PT;
      const y = FAR_BED - 6 + h2(i, 22) * (BED - FAR_BED);
      ell(g, i % 3 ? '#2a2119' : '#33281e', x, y, 2.4 + h2(i, 23) * 3, 1.6 + h2(i, 24) * 1.4);
    }
    for (let x = 4; x < PT; x += 18) poly(g, '#2a2018', [[x, FAR_BED - 4], [x + 11, FAR_BED - 4], [x + 12, FAR_BED + 1], [x - 1, FAR_BED + 1]]);
    for (const [y, c] of [[FAR_BED - 5, '#4a4e54'], [FAR_BED - 6.5, '#6e7278']]) {
      g.fillStyle = c;
      g.fillRect(0, y, PT, 1.5);
    }
    // The bed: ballast in the dark under the rails.
    // Dec 7 (it read as a black band): a lit crown by the rails, going dark down its shoulder; each stone lit on its top.
    g.fillStyle = vgrad(g, BED, TB, [[0, '#2c241c'], [0.45, '#1c1612'], [1, '#100c0a']]);
    g.fillRect(0, BED, PT, TB - BED);
    for (let i = 0; i < 320; i++) {
      const v = h2(i, 2);
      const x = h2(i, 1) * PT;
      const y = BED + 5 + v * (TB - BED - 8);
      const rx = 3 + h2(i, 3) * 4;
      const ry = 2 + h2(i, 4) * 2;
      const lit = 1 - v;
      ell(g, i % 3 ? '#2a2119' : '#352a20', x, y, rx, ry);
      ell(g, `rgba(150,124,96,${(0.1 + lit * 0.22).toFixed(2)})`, x - rx * 0.2, y - ry * 0.45, rx * 0.65, ry * 0.4);
    }
    // Into the dark under it, never a ruled foot.
    g.fillStyle = vgrad(g, BED + 24, TB, [[0, 'rgba(0,0,0,0)'], [0.6, 'rgba(4,3,2,.5)'], [1, 'rgba(4,3,2,.92)']]);
    g.fillRect(0, BED + 24, PT, TB - BED - 24);
    // The rails and sleepers (the cars stand on them).
    for (let x = 6; x < PT; x += 22) poly(g, '#2e241a', [[x, BED - 2], [x + 14, BED - 2], [x + 16, BED + 4], [x - 2, BED + 4]]);
    for (const [y, c] of [[BED - 4, '#5a5e64'], [BED - 6, '#8a8e94']]) {
      g.fillStyle = c;
      g.fillRect(0, y, PT, 2);
    }
  });
// The catwalk along the tunnel's wall (Dec 7, Adrian: above the train, not too low; it closes off the view up): a grated steel deck on
// knee brackets at the ribs, a railing on its front edge, a conduit under it. Its own tile, running with the tunnel's, drawn after the shaft
// so it carries on behind the hole you drop through.
const CW_T = CATWALK - 44;
const CW_H = 94;
const catwalkTile = () =>
  baked('catwalk', [0, CW_T, PT, CW_H], (g) => {
    const y = CATWALK;
    // Its shadow on the wall under it.
    g.fillStyle = vgrad(g, y + 6, y + 30, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(0, y + 6, PT, 24);
    for (const r of TRIBS) {
      // A knee brace: a plate bolted to the rib, its strut up to the deck's edge (a Y here read as a sign).
      const bx = r + 10;
      box(g, INKD, bx - 4, y + 6, 9, 38, 2);
      box(g, '#33363c', bx - 3, y + 7, 7, 36, 1);
      for (const k of [14, 34]) rivet(g, bx + 0.5, y + k, 1.2);
      seg(g, INKD, 4.4, [[bx + 2, y + 40], [bx + 30, y + 8]]);
      seg(g, '#3e4248', 2.2, [[bx + 2, y + 40], [bx + 30, y + 8]]);
      seg(g, 'rgba(230,220,200,.18)', 0.8, [[bx + 2, y + 38.5], [bx + 29, y + 6.8]]);
    }
    // The conduit along its underside, on clips.
    seg(g, INKD, 4, [[0, y + 14], [PT, y + 14]]);
    seg(g, '#24272c', 2.2, [[0, y + 14], [PT, y + 14]]);
    for (let x = 30; x < PT; x += 120) box(g, '#3a3e44', x - 2, y + 10, 4, 8, 1);
    // The deck: its grating seen from above, back to front, its front plate, the lit edge.
    poly(g, '#3c4046', [[0, y - 6], [PT, y - 6], [PT, y + 2], [0, y + 2]]);
    for (let x = 2; x < PT; x += 5) seg(g, 'rgba(0,0,0,.35)', 1, [[x, y - 5], [x - 1, y + 1]]);
    g.fillStyle = vgrad(g, y - 6, y + 2, [[0, 'rgba(0,0,0,.3)'], [1, 'rgba(230,220,200,.08)']]);
    g.fillRect(0, y - 6, PT, 8);
    box(g, '#24272c', 0, y + 2, PT, 7);
    seg(g, 'rgba(230,220,200,.45)', 1.4, [[0, y + 1.6], [PT, y + 1.6]]);
    seg(g, 'rgba(0,0,0,.4)', 1.2, [[0, y + 9.5], [PT, y + 9.5]]);
    // The railing: posts on the front edge, a mid rail and a top rail lit along its top.
    for (let x = 0; x < PT; x += 60) {
      seg(g, INKD, 3.6, [[x + 8, y + 1], [x + 8, y - 30]]);
      seg(g, '#50545a', 1.8, [[x + 8, y + 1], [x + 8, y - 30]]);
    }
    seg(g, INKD, 2.8, [[0, y - 15], [PT, y - 15]]);
    seg(g, '#3e4248', 1.3, [[0, y - 15], [PT, y - 15]]);
    seg(g, INKD, 3.6, [[0, y - 30], [PT, y - 30]]);
    seg(g, '#5a5e64', 1.9, [[0, y - 30], [PT, y - 30]]);
    seg(g, 'rgba(230,220,200,.35)', 0.9, [[0, y - 30.8], [PT, y - 30.8]]);
  });
// Dec 9 (Adrian: brick all the way; the ride ran past the tunnel's end into bare rock): on the train it never ends.
const TUN_END = (ride) => (ride ? Infinity : TUNNEL.x1);
function catwalkBand(g, l, right, w, ride = false) {
  const a = Math.max(l, TUNNEL.x0);
  const b = Math.min(right, TUN_END(ride));
  if (b <= a) return;
  const e = catwalkTile();
  const s = (((TUNNEL.x0 - w) % PT) + PT) % PT;
  g.save();
  g.beginPath();
  g.rect(a, CW_T, b - a, CW_H);
  g.clip();
  for (let x = Math.floor((a - s) / PT) * PT + s; x < b; x += PT) g.drawImage(e.c, x, CW_T, PT, CW_H);
  // Into the dark with the tunnel at its ends.
  for (const [x, d] of [[TUNNEL.x0, 1], [TUN_END(ride), -1]]) {
    if (x < l - 400 || x > right + 400) continue;
    g.fillStyle = hgrad(g, x, x + d * 360, [[0, 'rgba(4,3,3,1)'], [1, 'rgba(4,3,3,0)']]);
    g.fillRect(Math.min(x, x + d * 360), CW_T, 360, CW_H);
  }
  g.restore();
}
// The rock over the tunnel and round the rooms: clockart.js's tile, laid from x0 with an offset (the tunnel's run).
function rock(g, l, r, t, b, sx = 0) {
  const s0 = Math.floor((l + sx) / T) * T;
  for (let x = s0; x < r + sx; x += T) for (let y = Math.floor(t / T) * T; y < b; y += T) {
    const e = rockAt(x, y);
    g.drawImage(e.c, e.box[0] + x - sx, e.box[1] + y, e.box[2], e.box[3]);
  }
}

// ---------- The train: the Boss's cars, all one height (lacquer, gold lining, his lit windows) ----------
const BODY = 86;
const BED_W = BED;
// Dec 9 (Adrian: every car its own): seven looks for the seven coaches behind and under the shaft (they cycle while the train runs round
// before you land), and the two at the front, the Boss's private car and the baggage van.
// Dec 9: the seven are clockmap.js LOOP, crate loads among the rooms (freight.js draws those).
const LOOKS = LOOP;
const LOOK = {
  dining: { wall: '#4a1a17', drape: '#6e1f1a', n: 5, arch: true },
  parlour: { wall: '#173a2e', drape: '#1f4c3b', n: 4, arch: false },
  saloon: { wall: '#3a2818', drape: '#1c2a44', n: 4, arch: false },
  // Berths: twelve small windows in pairs, the blinds drawn most of the way, a lamp low behind a few.
  sleeper: { wall: '#3a2a1a', drape: '#2a1c10', n: 12, ww: 17, wh: 22, wy: 20, blind: true, pairs: true },
  // The galley: three small high windows, louvres between, the stove's pipe on the roof.
  kitchen: { wall: '#5a3014', drape: '#3a2010', n: 3, ww: 26, wh: 20, wy: 14, louvre: true, pipe: true },
  van: null,
  // The mail car: two small barred windows, the sorting door in the middle with its slot, the Boss's crest.
  mail: { wall: '#2a2a22', drape: '#1a1a14', n: 2, ww: 22, wh: 18, wy: 16, bars: true, door: true },
  // The Boss's own car, at the front: three wide windows in gold frames, his crest, the brass rail of its end platform.
  private: { wall: '#4a2414', drape: '#5a1612', n: 3, ww: 64, wh: 40, wy: 14, gilt: true, crest: true },
  // The baggage van behind the engine: its doors, a lookout bay each end, a lamp.
  baggage: null,
};
const carArt = (look, hatch) =>
  baked(`car${look}${hatch ? 'h' : ''}`, [-16, ROOF - 30, TRAIN.car + 32, BED - ROOF + 30], (g) => {
    // Dec 7 (Adrian: the train too small): the body, its windows and its ends drawn at CAR_S about the roof's front edge; the roof's top
    // itself stays at every floor's depth, the car's full length.
    const W = TRAIN.car;
    const w = W / CAR_S;
    const rf0 = ROOF + FRONT;
    g.save();
    g.translate(0, rf0);
    g.scale(CAR_S, CAR_S);
    g.translate(0, -rf0);
    const L = LOOK[look];
    const y0 = ROOF + FRONT;
    const y1 = ROOF + BODY;
    // The underframe and its trussing, dark (the bogies and wheels are live).
    box(g, '#0e1014', 6, y1, w - 12, 12, 2);
    seg(g, '#1c2026', 3, [[20, y1 + 10], [w / 2 - 40, y1 + 22], [w / 2 + 40, y1 + 22], [w - 20, y1 + 10]]);
    // The body: black lacquer panels with the gold lining, the sheen where the light catches the curve.
    g.fillStyle = vgrad(g, y0, y1, [[0, '#3a4458'], [0.14, '#2b303a'], [0.4, '#1b1e25'], [1, '#14161b']]);
    g.fillRect(0, y0, w, y1 - y0);
    for (let x = 0; x < w - 8; x += 60) {
      if (x > 0) {
        g.fillStyle = 'rgba(0,0,0,.5)';
        g.fillRect(x - 0.6, y0 + 3, 1.2, y1 - y0 - 6);
      }
      g.strokeStyle = '#a8843f';
      g.lineWidth = 1.1;
      g.beginPath();
      g.roundRect(x + 5, y0 + 6, Math.min(60, w - x) - 10, y1 - y0 - 14, 3);
      g.stroke();
      g.fillStyle = hgrad(g, x + 8, x + 22, [[0, 'rgba(160,176,206,0)'], [0.4, 'rgba(160,176,206,.1)'], [1, 'rgba(160,176,206,0)']]);
      g.fillRect(x + 8, y0 + 3, 14, (y1 - y0) * 0.7);
    }
    if (L) {
      // The windows: his warm rooms, drapes tied back, a lamp in each.
      const n = L.n;
      const ww = L.ww ?? 34;
      const gap = L.pairs ? 0 : (w - 30 - n * ww) / (n - 1);
      for (let k = 0; k < n; k++) {
        const wx = L.pairs ? 18 + Math.floor(k / 2) * ((w - 36 - 2 * ww - 4) / (n / 2 - 1)) + (k % 2) * (ww + 4) : 15 + k * (ww + gap);
        const wy = y0 + (L.wy ?? 16);
        const wh = L.wh ?? 38;
        g.save();
        g.beginPath();
        if (L.arch) {
          g.moveTo(wx, wy + wh);
          g.lineTo(wx, wy + ww / 2);
          g.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0);
          g.lineTo(wx + ww, wy + wh);
          g.closePath();
        } else g.roundRect(wx, wy, ww, wh, 3);
        g.fillStyle = INKD;
        g.fill();
        g.clip();
        g.fillStyle = vgrad(g, wy, wy + wh, [[0, '#f3c878'], [0.6, L.wall], [1, '#1a0c08']]);
        g.fillRect(wx, wy, ww, wh);
        poly(g, L.drape, [[wx, wy], [wx + 9, wy], [wx + 4, wy + wh]]);
        poly(g, L.drape, [[wx + ww, wy], [wx + ww - 9, wy], [wx + ww - 4, wy + wh]]);
        ell(g, '#fff0c8', wx + ww / 2, wy + 10, 3, 3);
        // The sleeper's blinds, most of the way down, each its own.
        if (L.blind) {
          const bh = wh * (0.45 + h2(k, 9) * 0.45);
          box(g, '#d8c8a0', wx, wy, ww, bh);
          g.fillStyle = vgrad(g, wy, wy + bh, [[0, 'rgba(0,0,0,.25)'], [1, 'rgba(255,230,180,.2)']]);
          g.fillRect(wx, wy, ww, bh);
          seg(g, '#6a5030', 1.2, [[wx, wy + bh], [wx + ww, wy + bh]]);
        }
        if (L.bars) for (let bx = wx + 5; bx < wx + ww; bx += 5) seg(g, INKD, 1.4, [[bx, wy], [bx, wy + wh]]);
        g.restore();
        seg(g, '#a8843f', 1.2, [[wx - 2, wy + wh + 3], [wx + ww + 2, wy + wh + 3]]);
        if (L.gilt) {
          g.strokeStyle = '#c9a24a';
          g.lineWidth = 1.6;
          g.beginPath();
          g.roundRect(wx - 3, wy - 3, ww + 6, wh + 6, 4);
          g.stroke();
        }
      }
      // The galley's louvres between its windows.
      if (L.louvre) for (const lx of [w * 0.33, w * 0.66]) {
        panel(g, lx - 14, y0 + 12, 28, 26, '#3a2010', 1.5, 0.6);
        for (let y = y0 + 16; y < y0 + 36; y += 4) seg(g, 'rgba(0,0,0,.6)', 1.2, [[lx - 11, y], [lx + 11, y + 1.5]]);
      }
      // The mail car's sorting door and its slot.
      if (L.door) {
        panel(g, w / 2 - 24, y0 + 8, 48, y1 - y0 - 16, '#22221c', 2, 0.6);
        seg(g, '#a8843f', 1.2, [[w / 2, y0 + 12], [w / 2, y1 - 12]]);
        box(g, INKD, w / 2 - 12, y0 + 30, 24, 5, 1);
        box(g, '#c9a24a', w / 2 - 11, y0 + 31, 22, 1.4, 0.5);
      }
      // The Boss's crest: a gold oval, a dark ground, his mark (a crossed key and quill, no letters).
      if (L.crest || L.door) {
        const cx = L.door ? w * 0.22 : w / 2;
        const cy = y1 - 16;
        ell(g, INKD, cx, cy, 13, 9);
        ell(g, '#c9a24a', cx, cy, 11.6, 7.8);
        ell(g, '#1a0e08', cx, cy, 9.4, 6);
        seg(g, '#c9a24a', 1.4, [[cx - 6, cy + 3], [cx + 6, cy - 3]]);
        seg(g, '#c9a24a', 1.4, [[cx - 6, cy - 3], [cx + 6, cy + 3]]);
      }
    } else if (look === 'baggage') {
      // The baggage van: two pairs of doors, a lookout bay at each end standing proud, its glass lit.
      for (const dx of [w * 0.36, w * 0.62]) {
        panel(g, dx - 22, y0 + 10, 44, y1 - y0 - 20, '#1d2028', 2, 0.6);
        seg(g, '#a8843f', 1.4, [[dx, y0 + 14], [dx, y1 - 14]]);
        for (const d of [-10, 10]) box(g, '#c9a24a', dx + d - 1, y0 + 34, 2, 14, 1);
      }
      for (const bx of [22, w - 46]) {
        panel(g, bx - 4, y0 + 4, 32, y1 - y0 - 10, '#262a32', 3, 0.9);
        box(g, INKD, bx + 2, y0 + 12, 20, 18, 2);
        g.fillStyle = vgrad(g, y0 + 12, y0 + 30, [[0, '#f3c878'], [1, '#6a3010']]);
        g.fillRect(bx + 3, y0 + 13, 18, 16);
        seg(g, '#a8843f', 1.2, [[bx - 2, y0 + 34], [bx + 26, y0 + 34]]);
      }
    } else {
      // The van: double doors with their gold rails, no glass.
      for (const dx of [w * 0.28, w * 0.62]) {
        panel(g, dx - 26, y0 + 10, 52, y1 - y0 - 20, '#1d2028', 2, 0.6);
        seg(g, '#a8843f', 1.4, [[dx, y0 + 14], [dx, y1 - 14]]);
        for (const d of [-14, 14]) seg(g, '#c9a24a', 2, [[dx + d, y0 + 30], [dx + d, y0 + 56]]);
      }
    }
    // The cornice under the roof's edge and its gold line, with the body.
    box(g, '#22262e', 0, rf0, w, 7);
    seg(g, '#a8843f', 1.2, [[2, rf0 + 5], [w - 2, rf0 + 5]]);
    // The ends: the body's corner carried round, the gangway's bellows (under the roof's edge, so the gap is open on top).
    for (const [x, d] of [[0, -1], [w, 1]]) {
      poly(g, '#0e1014', [[x, rf0 + 6], [x + d * 6, rf0 + 2], [x + d * 6, y1 - 2], [x, y1]]);
      for (let k = 0; k < 4; k++) box(g, k % 2 ? '#1a1c20' : '#24272c', x + d * (6 + k * 6) - (d < 0 ? 6 : 0), rf0 + 16, 6, y1 - rf0 - 24, 1);
    }
    g.restore();
    // The roof: its top seen back to front like any floor here, the roof walk's boards, a gutter rail, the lit crest.
    const rb = ROOF + BACK;
    const rf = ROOF + FRONT;
    poly(g, '#39404c', [[0, rb], [W, rb], [W, rf], [0, rf]]);
    g.fillStyle = vgrad(g, rb, rf, [[0, 'rgba(0,0,0,.35)'], [0.55, 'rgba(0,0,0,.05)'], [1, 'rgba(220,230,255,.12)']]);
    g.fillRect(0, rb, W, rf - rb);
    for (const u of [0.35, 0.65]) seg(g, 'rgba(10,12,16,.45)', 1, [[2, mix(rb, rf, u)], [W - 2, mix(rb, rf, u)]]);
    for (let x = 40; x < W; x += 46 + h2(x, 2) * 20) seg(g, 'rgba(10,12,16,.4)', 1, [[x, rb + 1], [x - 1, rf - 1]]);
    // The crest: the brightest line on the screen.
    seg(g, 'rgba(220,230,255,.75)', 1.6, [[1, rf - 0.4], [W - 1, rf - 0.4]]);
    // Ventilators along the roof's back edge.
    for (let x = 34; x < W - 20; x += 68 + h2(x, 4) * 10) {
      box(g, INKD, x - 6, rb - 7, 12, 8, 3);
      box(g, '#4a525e', x - 5, rb - 6, 10, 6, 2);
    }
    // The galley's stovepipe with its hood; the private car's brass rail round its front platform.
    if (look === 'kitchen') {
      const px = W * 0.7;
      box(g, INKD, px - 7, rb - 30, 14, 32, 2);
      box(g, '#2a2c30', px - 5.5, rb - 29, 11, 30, 1.5);
      poly(g, INKD, [[px - 12, rb - 30], [px + 12, rb - 30], [px + 8, rb - 38], [px - 8, rb - 38]]);
      poly(g, '#3a3c40', [[px - 10, rb - 31], [px + 10, rb - 31], [px + 7, rb - 36.5], [px - 7, rb - 36.5]]);
    }
    if (look === 'private') {
      for (let x = W - 64; x <= W - 4; x += 12) {
        seg(g, INKD, 2.4, [[x, rf], [x, rf - 22]]);
        seg(g, '#c9a24a', 1.2, [[x, rf], [x, rf - 22]]);
      }
      seg(g, INKD, 3, [[W - 66, rf - 22], [W - 2, rf - 22]]);
      seg(g, '#e0bc62', 1.6, [[W - 66, rf - 22], [W - 2, rf - 22]]);
    }
    if (look === 'baggage') {
      box(g, INKD, W * 0.5 - 7, rb - 14, 14, 14, 3);
      box(g, '#c84a24', W * 0.5 - 5, rb - 12, 10, 10, 2);
    }
    if (hatch) {
      const hx = W / 2;
      poly(g, INKD, [[hx - 20, rb + 1], [hx + 20, rb + 1], [hx + 22, rf - 1], [hx - 22, rf - 1]]);
      poly(g, '#4a525e', [[hx - 18, rb + 2], [hx + 18, rb + 2], [hx + 20, rf - 2], [hx - 20, rf - 2]]);
      seg(g, '#c9a24a', 1.2, [[hx - 12, mix(rb, rf, 0.5)], [hx + 12, mix(rb, rf, 0.5)]]);
    }
  });
const HATCH_CAR = new Set(HATCHES.map((h) => Math.round((h.x - TRAIN.x0 - TRAIN.car / 2) / PITCH)));
function wheels(g, x, ang, broken = false) {
  // At the cars' scale, about the roof's front edge, as their bodies (the rails under them at BED).
  const rf0 = ROOF + FRONT;
  const car = TRAIN.car / CAR_S;
  const gap = TRAIN.gap / CAR_S;
  const BED = rf0 + (BED_W - rf0) / CAR_S;
  g.save();
  g.translate(x, rf0);
  g.scale(CAR_S, CAR_S);
  g.translate(-x, -rf0);
  for (const bx of [x + 48, x + car - 48]) {
    box(g, INKD, bx - 34, ROOF + BODY + 8, 68, 10, 2);
    box(g, '#1c2026', bx - 32, ROOF + BODY + 9, 64, 7, 2);
    for (const d of [-20, 20]) {
      const cx = bx + d;
      const cy = BED - 14;
      ell(g, INKD, cx, cy, 13, 13);
      ell(g, '#2a2f37', cx, cy, 11.5, 11.5);
      for (let k = 0; k < 3; k++) {
        const a = ang + (k / 3) * Math.PI;
        seg(g, '#48505d', 1.4, [[cx - Math.cos(a) * 9, cy - Math.sin(a) * 9], [cx + Math.cos(a) * 9, cy + Math.sin(a) * 9]]);
      }
      ell(g, '#a8843f', cx, cy, 2.4, 2.4);
    }
  }
  // Couplers and buffers in the gap; the one the rocket broke hangs from its car, its link gone.
  if (!broken) box(g, '#1a1c20', x + car - 2, ROOF + BODY - 4, gap / 2 + 4, 5, 1);
  else {
    seg(g, INKD, 5, [[x + car - 2, ROOF + BODY - 2], [x + car + gap / 2 - 6, ROOF + BODY + 12]]);
    seg(g, '#3a3c40', 3, [[x + car - 2, ROOF + BODY - 2], [x + car + gap / 2 - 6, ROOF + BODY + 12]]);
  }
  box(g, '#1a1c20', x - gap / 2 - 2, ROOF + BODY - 4, gap / 2 + 4, 5, 1);
  g.restore();
}

// ---------- Room 6's window, and its small bore under it ----------
// Room 6 and the wall you meet, in two layers (Dec 7: the cars ran into a brick pier, the glass was a faint strip in it, its stone three
// grey slabs, room 6 a grey box over a black one). Behind the train: room 6 (built later; for now a room of the station's own lining
// seen through the window, its floor at the sill) and the small bore's dark the cars run on into. In front: the wall's brick round the
// window and over the bore, a dressed stone surround in one piece with it (quoins, lintel and keystone, the sill), the iron casement and
// its glass (or what's left of it), the rock under room 6's floor, and the bore's dark closing over the cars.
const R6_T = WHEAD - 200;
const WALL_T = 110;
const portalBack = () =>
  baked('portalB', [-40, R6_T - 20, WINDOW.w + 80, BED - R6_T + 80], (g) => {
    const t = R6_T;
    const w = WINDOW.w;
    // What shows through the window (Dec 9, Adrian: brick like the tunnel's, not the booking hall's white and green tile): the tunnel's
    // own lining carried on inside, warm in room 6's light.
    bricks(g, -34, t, w + 34, SILL - t, 91, ['#3a2618', '#6a4630', '#5e3e2a', '#74503a', '#583a28'], 30, 12);
    g.fillStyle = vgrad(g, t, SILL, [[0, 'rgba(10,6,4,.55)'], [0.35, 'rgba(255,200,140,.06)'], [1, 'rgba(255,190,120,.14)']]);
    g.fillRect(-34, t, w + 34, SILL - t);
    // Shade into its corners, as in every room (the near one soft from the wall's face, so the wall never meets the room on a line).
    g.fillStyle = hgrad(g, 0, 110, [[0, 'rgba(0,0,0,.55)'], [0.35, 'rgba(0,0,0,.22)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(0, t, 110, SILL + FRONT + 18 - t);
    g.fillStyle = hgrad(g, w - 120, w, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]);
    g.fillRect(w - 120, t, 120, SILL - t + 4);
    // Its floor at the sill: boards, their top and front.
    poly(g, '#86603c', [[-34, SILL + BACK], [w, SILL + BACK], [w, SILL + FRONT], [-34, SILL + FRONT]]);
    for (const u of [0.33, 0.66]) seg(g, 'rgba(30,18,8,.42)', 1.1, [[-34, SILL + mix(BACK, FRONT, u)], [w, SILL + mix(BACK, FRONT, u)]]);
    for (let x = 60; x < w; x += 110 + h2(x, 2) * 60) seg(g, 'rgba(30,18,8,.4)', 1.1, [[x, SILL + BACK + 1], [x, SILL + FRONT - 1]]);
    g.fillStyle = vgrad(g, SILL + BACK, SILL + FRONT, [[0, 'rgba(0,0,0,.3)'], [1, 'rgba(255,240,215,.1)']]);
    g.fillRect(-34, SILL + BACK, w + 34, FRONT - BACK);
    poly(g, '#4e3620', [[-34, SILL + FRONT], [w, SILL + FRONT], [w, SILL + FRONT + 18], [-34, SILL + FRONT + 18]]);
    seg(g, 'rgba(255,240,215,.7)', 1.6, [[-34, SILL + FRONT - 0.4], [w, SILL + FRONT - 0.4]]);
    // The bore's back wall: sooty brick going dark as it goes in.
    bricks(g, -34, ROOF - 14, w + 34, BED - ROOF + 60, 85, ['#120d0a', '#2a1e18', '#251a15', '#30231b'], 30, 12);
    g.fillStyle = hgrad(g, -34, 320, [[0, 'rgba(4,3,2,.3)'], [1, 'rgba(4,3,2,1)']]);
    g.fillRect(-34, ROOF - 14, 354, BED - ROOF + 60);
    g.fillStyle = '#040302';
    g.fillRect(320, ROOF - 14, w - 280, BED - ROOF + 60);
  });
const STONE = '#7d7468';
const portalFront = () =>
  baked('portalF', [-PLATE.reach - 30, R6_T - 30, WINDOW.w + PLATE.reach + 70, BED - R6_T + 100], (g) => {
    const w = WINDOW.w;
    // The bore's dark closing over the cars as they go in, and the rock between its roof and room 6's floor.
    g.fillStyle = hgrad(g, 0, 300, [[0, 'rgba(4,3,2,0)'], [0.6, 'rgba(4,3,2,.85)'], [1, 'rgba(4,3,2,1)']]);
    g.fillRect(0, ROOF - 14, 300, BED - ROOF + 60);
    g.fillStyle = '#040302';
    g.fillRect(300, ROOF - 14, w - 260, BED - ROOF + 60);
    const rt = SILL + FRONT + 18;
    bricks(g, 0, rt, w + 40, ROOF - 14 - rt, 87, ['#140f0c', '#3a2a22', '#33251e', '#2e221b'], 30, 12);
    g.fillStyle = vgrad(g, rt, ROOF - 14, [[0, 'rgba(0,0,0,.5)'], [0.4, 'rgba(0,0,0,.15)'], [1, 'rgba(0,0,0,.45)']]);
    g.fillRect(0, rt, w + 40, ROOF - 14 - rt);
    // The wall: brick over the window up to the room's ceiling, and between the sill and the bore.
    // Dec 12: the wall 110 thick (was 34), so its open mouth reads as a short lit passage into the room, not a slot.
    const wx = -30;
    const ww = WALL_T;
    bricks(g, wx, R6_T - 20, ww, WHEAD - 6 - R6_T + 20, 71, ['#140f0c', '#3a2a22', '#33251e', '#40302a'], 30, 12);
    bricks(g, wx, SILL + 4, ww, ROOF - 30 - SILL - 4, 72, ['#140f0c', '#4a3428', '#40302a'], 30, 12);
    // The wall's room face: a dark seam, its brick ends lit by the room, above the window and below the sill.
    for (const [y0, y1] of [[R6_T - 20, WHEAD - 10], [SILL + 6, ROOF - 32]]) {
      g.fillStyle = 'rgba(8,6,4,.6)';
      g.fillRect(wx + ww - 1, y0, 3, y1 - y0);
      for (let y = y0 + 2; y < y1 - 6; y += 12) panel(g, wx + ww - 6, y, 6, 10, '#6e5040', 1.5, 0.6);
    }
    // Quoins down the wall's tunnel side, long and short in turn, each stone its own, lit on its top.
    for (let y = R6_T - 18, k = 0; y < ROOF - 30; k++) {
      const hgt = 20 + h2(k, 5) * 6;
      const top = y;
      y += hgt + 2;
      if (top + hgt > WHEAD - 8 && top < SILL + 4) continue;
      panel(g, wx - 5, top, k % 2 ? 16 : 26, Math.min(hgt, ROOF - 32 - top), k % 2 ? '#746b5f' : STONE, 2, 0.8);
    }
    // The lintel over the window with its keystone, the sill under it (both reach into the wall each side), the lintel over the bore.
    panel(g, wx - 8, WHEAD - 10, ww + 16, 18, STONE, 2, 0.9);
    poly(g, INKD, [[wx + ww / 2 - 8, WHEAD - 13], [wx + ww / 2 + 8, WHEAD - 13], [wx + ww / 2 + 6, WHEAD + 9], [wx + ww / 2 - 6, WHEAD + 9]]);
    poly(g, '#8a8174', [[wx + ww / 2 - 7, WHEAD - 12], [wx + ww / 2 + 7, WHEAD - 12], [wx + ww / 2 + 5, WHEAD + 8], [wx + ww / 2 - 5, WHEAD + 8]]);
    g.fillStyle = vgrad(g, WHEAD + 8, WHEAD + 20, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(wx, WHEAD + 8, ww, 12);
    // The sill: a stone ledge standing out toward the train (Dec 9: the place to land reads as one), lit along its top.
    panel(g, wx - 30, SILL - 5, ww + 40, 12, '#8a8174', 2, 1);
    for (const x of [wx - 22, wx - 6]) {
      poly(g, INKD, [[x, SILL + 7], [x + 8, SILL + 7], [x + 8, SILL + 20], [x + 4, SILL + 24]]);
      poly(g, '#6e665a', [[x + 1, SILL + 7], [x + 7, SILL + 7], [x + 7, SILL + 19], [x + 4, SILL + 22]]);
    }
    seg(g, 'rgba(255,236,200,.7)', 1.4, [[wx - 29, SILL - 4.4], [wx + ww + 9, SILL - 4.4]]);
    panel(g, wx - 8, ROOF - 32, ww + 30, 18, '#5e564c', 2, 0.7);
    g.fillStyle = vgrad(g, ROOF - 14, ROOF + 4, [[0, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(wx, ROOF - 14, ww + 30, 18);
    // Dec 12 (Adrian: six classmates never saw the window was the way in; his pick of my three, "open loading mouth"): no casement, no
    // glass. A loading door, its shutter rolled up into a steel drum under the lintel, guide channels down both sides of the open mouth,
    // the room's light straight through it, hazard paint along the sill's lip. Mine: every look.
    const gy0 = WHEAD + 10;
    // The passage through it lit warm by the room, brightest at the floor, so it reads as the way in from down the tunnel.
    g.fillStyle = vgrad(g, gy0, SILL, [[0, 'rgba(255,214,160,.08)'], [1, 'rgba(255,214,160,.3)']]);
    g.fillRect(wx + 3, gy0, ww - 6, SILL - gy0);
    for (const fx of [wx - 1, wx + ww - 3]) {
      panel(g, fx, gy0, 4, SILL - 4 - gy0, '#2a2a2e', 1, 0.6);
      seg(g, 'rgba(255,236,200,.35)', 1, [[fx + 1, gy0 + 2], [fx + 1, SILL - 6]]);
    }
    panel(g, wx - 6, gy0 - 4, ww + 12, 20, '#3e3e44', 2, 0.9);
    for (const x of [wx - 2, wx + ww + 1]) ell(g, '#1a1a1e', x, gy0 + 6, 3, 3);
    for (let k = 0; k < 3; k++) box(g, k % 2 ? '#4a4a50' : '#5c5c62', wx, gy0 + 16 + k * 4, ww, 3.4, 0.5);
    seg(g, 'rgba(255,236,200,.45)', 1.2, [[wx - 5, gy0 - 3], [wx + ww + 5, gy0 - 3]]);
    g.save();
    g.beginPath();
    g.rect(wx - 30, SILL - 2, ww + 40, 9);
    g.clip();
    for (let x = wx - 40; x < wx + ww + 16; x += 12) poly(g, '#c9a24a', [[x, SILL - 2], [x + 6, SILL - 2], [x + 12, SILL + 7], [x + 6, SILL + 7]]);
    g.restore();
    // Dec 12 (Adrian: "flatten the area", run in even without a jump and trip): a steel dock plate hinged at the sill, its toe just over
    // the cars' roofs, so running along the roof takes you up it (clockrun.js `plateY`). Mine: the look.
    const tx = -PLATE.reach, ty = PLATE.lip, hx = wx, hy = SILL - 1, th = 7;
    seg(g, INKD, 5, [[tx + 40, ty + th - 2], [wx + 2, SILL + 46]]);
    seg(g, '#3a3a40', 3, [[tx + 40, ty + th - 2], [wx + 2, SILL + 46]]);
    poly(g, INKD, [[tx - 2, ty - 1], [hx + 2, hy - 2], [hx + 2, hy + th + 2], [tx + 2, ty + th + 1]]);
    poly(g, '#56565c', [[tx, ty], [hx, hy - 1], [hx, hy + th], [tx + 2, ty + th - 1]]);
    seg(g, 'rgba(255,236,200,.55)', 1.2, [[tx + 1, ty + 0.5], [hx, hy - 0.5]]);
    for (let k = 1; k < 9; k++) {
      const u = k / 9, x = tx + (hx - tx) * u, y = ty + (hy - ty) * u + 3;
      seg(g, '#38383e', 1.4, [[x - 3, y - 1], [x + 3, y + 1]]);
    }
    for (let k = 0; k < 3; k++) {
      const u = k * 0.06, x = tx + (hx - tx) * u, y = ty + (hy - ty) * u;
      poly(g, '#c9a24a', [[x + 2, y + 1], [x + 6, y - 1], [x + 6, y + th - 2], [x + 2, y + th]]);
    }
    for (const dx of [-14, -2]) ell(g, '#2a2a2e', hx + dx, hy + 3, 3.4, 3.4);
  });

// ---------- Floors: blocks at the rooms' depth ----------
const FACE = {
  kennel: KENNEL_FACE, stone: ['#7d7468', '#4a443c'], boards: ['#86603c', '#4e3620'], tile: ['#8a7e6a', '#4a4038'], steps: ['#86603c', '#4e3620'], arms: ['#6e675c', '#3e3832'],
};
function floorBlock(g, f) {
  const k = f.kind;
  const [tc, fc] = FACE[k] ?? FACE.stone;
  const th = 22;
  const ramp = f.ramp ?? 0;
  const yAt = (x) => f.y + (ramp ? ((x - f.x) / f.w) * ramp : 0);
  const yb = (x) => yAt(x) + BACK;
  const yf = (x) => yAt(x) + FRONT;
  const along = (fn, a = f.x, b = f.x + f.w) => [[a, fn(a)], [b, fn(b)]];
  // Its shade on the wall behind it.
  g.fillStyle = vgrad(g, f.y + BACK - 40, f.y + BACK, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
  path(g, [[f.x + 4, yb(f.x) - 40], [f.x + f.w - 4, yb(f.x + f.w) - 40], [f.x + f.w - 4, yb(f.x + f.w)], [f.x + 4, yb(f.x)]]);
  g.fill();
  // The landing over the hall: a plinth faced with the hall's tile down to its floor.
  const plinth = f.y === TOP && f.x < WAIT.x0 && k === 'tile';
  // Its face is the stair's side, run on under it (steps()), so the two are one wall of tile.
  if (k === 'steps') return steps(g, f);
  // Under it, its footing (Dec 7: a 60 px dark band read as nothing): brick down to the tunnel crown's stone course it stands on; under the
  // hall, whose floor is at the crown, a footing that sinks into the vault's dark. Not under the landing: its tiled plinth is its own.
  const bot = Math.max(yf(f.x), yf(f.x + f.w)) + th;
  if (!plinth) {
    const high = f.y < HALL - 20;
    const foot = (x) => (high ? HALL - 3 : bot + 32);
    // The hall's runs on under the steps and the landing to the waiting room's wall, so its course never stops short.
    const ext = !high && f.x + f.w === STEPS_X ? WAIT.x0 - STEPS_X : 0;
    const slab = [[f.x, yf(f.x) + th - 1], [f.x + f.w + ext, yf(f.x + f.w) + th - 1]];
    // Its far end steps back course by course into the dark under the waiting room (never a straight cut).
    if (ext) for (let y = yf(f.x) + th + 11, k = 0; y < bot + 32; y += 12, k++) slab.push([f.x + f.w + ext - 4 - h2(k, 7) * 16, y], [f.x + f.w + ext - 4 - h2(k + 1, 7) * 16, y]);
    for (let x = f.x + f.w + ext; x >= f.x; x -= 12) slab.push([x, foot(x)]);
    // The hall's floor where the west wall was blown off its end: its footing broken back in chunks.
    if (f.x === WALL.x) for (const [dx, dy] of [[12, 34], [4, 22], [15, 12], [6, 2], [10, -6]]) slab.push([f.x + dx, bot + dy]);
    g.save();
    path(g, slab);
    g.clip();
    const fb = high ? HALL : bot + 50;
    bricks(g, f.x - 4, yf(f.x) + th - 2, f.w + ext + 8, fb - yf(f.x) - th + 2, (Math.abs(f.x) % 389) + 5, ['#1a1410', '#3a2c22', '#342820', '#40302a', '#2e241c'], 30, 12);
    // In the floor's shadow at the top; under the hall, going dark into the vault.
    g.fillStyle = vgrad(g, bot - 2, high ? fb : bot + 32, high ? [[0, 'rgba(6,4,3,.6)'], [0.4, 'rgba(6,4,3,.2)'], [1, 'rgba(6,4,3,.35)']] : [[0, 'rgba(6,4,3,.42)'], [0.5, 'rgba(6,4,3,.08)'], [1, 'rgba(6,4,3,.18)']]);
    g.fillRect(f.x - 4, bot - 4, f.w + ext + 8, fb - bot + 10);
    g.restore();
    // Under the hall: the footing stands on a course of dressed stone over the vault (the upper rooms' is the tunnel crown's own).
    if (!high) {
      const r = seeded((Math.abs(f.x) % 577) + 3);
      const end = f.x + f.w + ext;
      for (let x = f.x + (f.x === WALL.x ? 14 : -4) - r() * 20; x < end; ) {
        const bw = 46 + r() * 40;
        panel(g, Math.max(x, f.x + (f.x === WALL.x ? 14 : -4)) + 1, bot + 32 + (r() - 0.5) * 2, Math.min(bw, end + 4 - x) - 2, 16, r() < 0.5 ? '#4a4038' : '#433a32', 2, 0.7);
        x += bw;
      }
      g.fillStyle = vgrad(g, bot + 48, bot + 70, [[0, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(f.x, bot + 48, end - f.x, 22);
      // Dec 7 (it stepped up to the crown's course on a ruled line at the waiting room): it climbs to it in stepped stones.
      if (ext) for (const [dx, dy, bw] of [[-4, -17, 38], [16, -34, 40], [38, -51, 44]]) {
        g.fillStyle = 'rgba(0,0,0,.35)';
        g.fillRect(end + dx + 2, bot + 32 + dy + 16, bw - 2, 6);
        panel(g, end + dx, bot + 32 + dy, bw, 16, dx > 20 ? '#52463c' : '#4a4038', 2, 0.7);
      }
    }
  }
  // The top, back to front.
  const topPts = [...along(yb), ...along(yf).reverse()];
  poly(g, tc, topPts);
  g.save();
  path(g, topPts);
  g.clip();
  if (k === 'tile') {
    // The hall's floor: cream and charcoal squares laid on the diagonal of the depth (each a soft lozenge, never a ruled grid).
    for (let x = f.x - 20; x < f.x + f.w + 20; x += 22) for (let u = 0; u < 2; u++) {
      // Dec 7 (Adrian: the hall's colours hard to look at): worn stone and slate, close in tone.
      const c = ((Math.round((x - f.x) / 22) + u) & 1) ? '#5a5046' : '#8e8270';
      const ya = mix(yb(x), yf(x), u * 0.5);
      const yz = mix(yb(x), yf(x), u * 0.5 + 0.5);
      poly(g, c, [[x + 1, ya + 0.5], [x + 21, ya + 0.5], [x + 21, yz - 0.5], [x + 1, yz - 0.5]]);
    }
  }
  if (k === 'kennel') kennelFloor(g, f, yb, yf);
  if (k === 'stone' || k === 'arms') for (let x = f.x + 20; x < f.x + f.w; x += 70 + h2(x, 2) * 50) {
    poly(g, 'rgba(0,0,0,.18)', [[x, yb(x)], [x + 2, yb(x)], [x + 3, yf(x)], [x + 1, yf(x)]]);
    ell(g, 'rgba(255,240,215,.05)', x + 30, mix(yb(x), yf(x), 0.5), 20, 3);
  }
  if (k === 'boards') {
    for (const u of [0.25, 0.5, 0.75]) seg(g, 'rgba(30,18,8,.42)', 1.1, along((x) => mix(yb(x), yf(x), u)));
    for (let x = f.x + 40 + h2(f.x, 1) * 40; x < f.x + f.w - 10; x += 90 + h2(x, 2) * 50) seg(g, 'rgba(30,18,8,.4)', 1.1, [[x, yb(x) + 1], [x, yf(x) - 1]]);
  }
  g.fillStyle = vgrad(g, f.y + BACK, f.y + FRONT, [[0, 'rgba(0,0,0,.32)'], [0.55, 'rgba(0,0,0,.06)'], [1, 'rgba(255,240,215,.1)']]);
  g.fillRect(f.x - 10, Math.min(yb(f.x), yb(f.x + f.w)) - 2, f.w + 20, 40);
  g.restore();
  // The front: the face under the shoulder.
  // (The landing's face is its plinth's tile, run up to the edge as the stair's is.)
  const facePts = [...along(yf), ...along((x) => yf(x) + th).reverse()];
  if (!plinth) {
    poly(g, fc, facePts);
    g.fillStyle = vgrad(g, f.y + FRONT, f.y + FRONT + th, [[0, 'rgba(0,0,0,0)'], [0.45, 'rgba(0,0,0,.12)'], [1, 'rgba(0,0,0,.45)']]);
    path(g, facePts);
    g.fill();
  }
  seg(g, tc, 4, along((x) => yf(x) + 1));
  seg(g, 'rgba(255,240,215,.78)', 1.8, along((x) => yf(x) - 0.4));
  seg(g, 'rgba(0,0,0,.3)', 2, along((x) => yf(x) + 4));
  wear(g, f.x, yf(f.x) + 4, f.w, th - 4, seeded((Math.abs(f.x) % 911) + 1), f.w / 18);
  // Where the west wall was blown off its end (Dec 7: its face stopped on a ruled line): the face and the slab broken back in chunks.
  if (f.x === WALL.x) {
    const y = yf(f.x);
    const cut = [[f.x - 2, y + 2], [f.x + 5, y + 4], [f.x + 3, y + 9], [f.x + 10, y + 13], [f.x + 6, y + th + 2], [f.x + 15, y + th + 10], [f.x + 8, y + th + 22], [f.x + 18, y + th + 38], [f.x + 6, y + th + 60], [f.x - 2, y + th + 70]];
    g.save();
    g.globalCompositeOperation = 'destination-out';
    path(g, cut);
    g.fill();
    g.restore();
    seg(g, 'rgba(255,230,190,.3)', 1.2, cut.slice(1, 4));
  }
}
// The four steps down into the hall (physics walks them as one slope): each tread's top seen, its riser, the stone's lit nosing.
function steps(g, f) {
  // Dec 8: eight risers of 9 (four of 19 were knee-high for him).
  const n = 8;
  const tw = f.w / n;
  const ty = (s) => f.y + (f.ramp * (s + 0.5)) / n;
  const x1 = WAIT.x0;
  // Dec 7 (they read as pale blocks floating apart; then, the landing's plinth a grey box beside them): the stair's side and the landing's
  // face are one stepped wall of the hall's tile, one phase, one shade, down to the hall floor; each tread's top over it.
  const side = [[f.x, HALL + FRONT]];
  for (let s = 0; s < n; s++) side.push([f.x + s * tw, ty(s) + FRONT], [f.x + (s + 1) * tw, ty(s) + FRONT]);
  side.push([f.x + f.w, TOP + FRONT], [x1, TOP + FRONT], [x1, HALL + FRONT]);
  g.save();
  path(g, side);
  g.clip();
  // Dec 7 (Adrian: the stair in wood like the floor on its right): its side the waiting room's panelling.
  wainscot(g, f.x - 8, x1 - f.x + 16, HALL + FRONT, HALL - TOP, 57);
  g.fillStyle = hgrad(g, f.x, x1, [[0, 'rgba(0,0,0,.42)'], [0.35, 'rgba(0,0,0,.2)'], [1, 'rgba(0,0,0,.34)']]);
  g.fillRect(f.x, TOP + FRONT - 2, x1 - f.x, HALL - TOP + 4);
  // Darker toward its foot, out of the pendants' reach.
  g.fillStyle = vgrad(g, TOP + FRONT, HALL + FRONT, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.18)']]);
  g.fillRect(f.x, TOP + FRONT - 2, x1 - f.x, HALL - TOP + 4);
  for (let s = 0; s < n; s++) {
    g.fillStyle = vgrad(g, ty(s) + FRONT, ty(s) + FRONT + 10, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(f.x + s * tw, ty(s) + FRONT, tw, 10);
  }
  g.fillStyle = vgrad(g, TOP + FRONT, TOP + FRONT + 10, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(f.x + f.w, TOP + FRONT, x1 - f.x - f.w, 10);
  g.restore();
  // Each riser shows a sliver of its face toward the hall (the back edges sit D to the left, as floorEnd turns a floor's end live):
  // without it the treads read as squares stacked up, the risers edge-on. Bottom to top, the landing's own riser last.
  const D = 5;
  const yOf = (s) => (s < 0 ? HALL : s >= n ? TOP : ty(s));
  for (let s = 0; s <= n; s++) {
    const x0 = f.x + s * tw;
    const lo = yOf(s - 1);
    const hi = yOf(s);
    const riser = [[x0, lo + FRONT], [x0 - D, lo + BACK], [x0 - D, hi + BACK], [x0, hi + FRONT]];
    poly(g, '#5e4128', riser);
    g.fillStyle = vgrad(g, hi + BACK, lo + FRONT, [[0, 'rgba(255,240,215,.1)'], [1, 'rgba(0,0,0,.25)']]);
    path(g, riser);
    g.fill();
    seg(g, 'rgba(255,240,215,.45)', 1, [[x0 - D, hi + BACK + 0.5], [x0, hi + FRONT - 0.5]]);
    if (s === n) break;
    const y = hi;
    // The tread: worn oak boards, darker at the back where the riser above shades it, its nosing lit (checker squares here read as
    // little two-tone cubes).
    const top = [[x0 - D, y + BACK], [x0 + tw - D, y + BACK], [x0 + tw, y + FRONT], [x0, y + FRONT]];
    poly(g, FACE.boards[0], top);
    g.save();
    path(g, top);
    g.clip();
    // Two boards to a tread, their joint along it.
    seg(g, 'rgba(40,24,12,.45)', 1, [[x0 - D, y + (BACK + FRONT) / 2], [x0 + tw, y + (BACK + FRONT) / 2]]);
    g.fillStyle = vgrad(g, y + BACK, y + FRONT, [[0, 'rgba(0,0,0,.4)'], [0.5, 'rgba(0,0,0,.1)'], [1, 'rgba(255,240,215,.1)']]);
    g.fillRect(x0 - D - 1, y + BACK, tw + D + 2, FRONT - BACK);
    // Worn hollow along the front where feet land, a long soft dip (a round mark read as a button).
    g.fillStyle = vgrad(g, y + FRONT - 7, y + FRONT - 1, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.12)']]);
    g.fillRect(x0, y + FRONT - 7, tw, 6);
    g.restore();
    seg(g, 'rgba(255,240,215,.7)', 1.6, [[x0 + 0.5, y + FRONT - 0.4], [x0 + tw - 0.5, y + FRONT - 0.4]]);
  }
  // The hall floor's front, carried on under them and the landing, and its foot into the dark.
  poly(g, FACE.tile[1], [[f.x, HALL + FRONT], [x1, HALL + FRONT], [x1, HALL + FRONT + 22], [f.x, HALL + FRONT + 22]]);
  g.fillStyle = vgrad(g, HALL + FRONT, HALL + FRONT + 22, [[0, 'rgba(0,0,0,0)'], [0.45, 'rgba(0,0,0,.12)'], [1, 'rgba(0,0,0,.45)']]);
  g.fillRect(f.x, HALL + FRONT, x1 - f.x, 22);
  // The waiting room's wall come down to the hall floor as a brick pier: the tile stops against it, never on a ruled line.
  g.save();
  g.beginPath();
  g.rect(x1 - 12, TOP + FRONT - 2, 12, HALL - TOP + 26);
  g.rect(x1, TOP + FRONT + 22, 14, HALL - TOP + 2);
  g.clip();
  bricks(g, x1 - 30, TOP + FRONT - 14, 60, HALL - TOP + 40, 61, ['#1a1410', '#4a3428', '#40302a', '#4a382c'], 26, 12);
  g.fillStyle = hgrad(g, x1 - 12, x1 + 14, [[0, 'rgba(255,220,180,.14)'], [0.25, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]);
  g.fillRect(x1 - 12, TOP + FRONT - 2, 26, HALL - TOP + 26);
  g.restore();
  g.fillStyle = hgrad(g, x1 - 24, x1 - 12, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
  g.fillRect(x1 - 24, TOP + FRONT, 12, HALL - TOP);
}
// The furniture you stand on: drawn as itself, its top where the floor is.
function furniture(g, f) {
  const x0 = f.x;
  const x1 = f.x + f.w;
  const y = f.y;
  const base = f.kind === 'table' ? HALL : TOP;
  contact(g, (x0 + x1) / 2, base, f.w + 10, 0.7);
  if (f.kind === 'table') {
    // Dec 8 (too long): two mess tables of 100 pushed end to end (the floor's the same), legs at each one's ends, the joint between.
    const mid = x0 + f.w / 2;
    for (const dx of [14, f.w / 2 - 14, f.w / 2 + 7, f.w - 20]) panel(g, x0 + dx, y + 4, 7, base - y - 4, '#2a1c0e', 1);
    poly(g, INKD, [[x0 + 1, y - 11], [x1 - 1, y - 11], [x1 + 5, y - 2], [x0 - 5, y - 2]]);
    poly(g, '#7e5c38', [[x0 + 2, y - 10], [x1 - 2, y - 10], [x1 + 3.5, y - 3], [x0 - 3.5, y - 3]]);
    seg(g, INKD, 1.4, [[mid - 0.5, y - 10], [mid + 0.5, y + 5]]);
    for (let x = x0 + 18; x < x1 - 14; x += 32) {
      ell(g, INKD, x, y - 6.5, 8.4, 2.6);
      ell(g, '#d8ccb0', x, y - 6.9, 7, 2);
      ell(g, '#7a4a28', x, y - 7.1, 3.4, 1);
      if (h2(x, 3) < 0.4) panel(g, x + 9, y - 17, 6, 10, '#8a7a62', 1);
      if (h2(x, 5) < 0.3) poly(g, '#c9a466', [[x - 10, y - 9], [x - 2, y - 12], [x - 4, y - 8]]);
    }
    panel(g, x0 - 4, y - 3, f.w + 8, 8, '#8a6640', 2);
    return;
  }
  if (f.kind === 'wick') {
    // Dec 8: the dogs' feeding bench (kennel.js).
    return storeBench(g, x0, x1, y, base);
  }
  if (f.kind === 'bunk') {
    // A steel double bunk: posts to the floor, the bottom bunk (his), the top one you can stand on.
    // Dec 8 (Adrian: too big): two bunks of 60 end to end, a man's length each, sharing the middle post; a pillow at each head.
    const mid = x0 + f.w / 2;
    for (const dx of [2, f.w / 2 - 2.5, f.w - 6]) panel(g, x0 + dx, y - 20, 5, base - y + 20, '#4a4f53', 1);
    panel(g, x0, base - 26, f.w, 6, '#5a6064', 1);
    for (const [a, b] of [[x0 + 6, mid - 2], [mid + 3, x1 - 6]]) box(g, '#5a5a4a', a, base - 34, b - a, 9, 3);
    panel(g, x0, y + 2, f.w, 6, '#5a6064', 1);
    for (const [a, b, bl] of [[x0 + 6, mid - 3, '#6a6a5a'], [mid + 3, x1 - 6, '#5e6250']]) {
      box(g, bl, a, y - 7, b - a, 9, 3);
      box(g, INKD, a + 1, y - 10, 14, 6, 2.5);
      box(g, '#e2dccc', a + 1.6, y - 9.4, 12.8, 4.8, 2);
    }
    box(g, '#8a2a24', x1 - 30, y - 7, 22, 9, 3);
    // Dec 8 (the handlers' room): a lead hung off the top bunk's rail, its clip down.
    seg(g, INKD, 2.6, [[x0 + 8, y + 4], [x0 + 6, y + 18], [x0 + 9, y + 30]]);
    seg(g, '#6a3e22', 1.4, [[x0 + 8, y + 4], [x0 + 6, y + 18], [x0 + 9, y + 30]]);
    panel(g, x0 + 7, y + 29, 4, 6, '#8a8e92', 1);
    return;
  }
  // Dec 8 (the handlers' room): straw bales, the kennels' bedding, where the sandbags were (handlers.js).
  if (f.kind === 'bench') bales(g, x0, x1, y, base);
}
// A floor's end facing the middle of the screen, live (the front carried round the corner).
function floorEnd(g, f, vx) {
  if (FACE[f.kind] === undefined) return;
  const [tc, fc] = FACE[f.kind];
  for (const [x, d] of [[f.x, -1], [f.x + f.w, 1]]) {
    if ((x - vx) * d > 0 || Math.abs(x - vx) < 40) continue;
    if ([...STATION_FLOORS, ...FLOORS].some((n) => n !== f && (FACE[n.kind] || n.kind === 'boards' || n.kind === 'tile') && Math.abs((d > 0 ? n.x : n.x + n.w) - x) < 3)) continue;
    const y = f.y + (f.ramp && d > 0 ? f.ramp : 0);
    const w = Math.min(16, Math.abs(x - vx) * 0.032);
    const xb = x + d * w;
    poly(g, tc, [[x, y + BACK], [xb, y + BACK], [x, y + FRONT]]);
    const face = [[x, y + FRONT], [xb, y + BACK], [xb, y + BACK + 40], [x, y + FRONT + 40]];
    poly(g, fc, face);
    g.fillStyle = vgrad(g, y + BACK, y + FRONT + 40, [[0, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,.55)']]);
    path(g, face);
    g.fill();
  }
}
const floorsArt = (key, list) => {
  const x0 = Math.min(...list.map((f) => f.x)) - 20;
  // Wide enough on the right for the hall's footing under the steps and the landing.
  const x1 = Math.max(...list.map((f) => f.x + f.w)) + 200;
  const y0 = Math.min(...list.map((f) => f.y)) - 60;
  const y1 = Math.max(...list.map((f) => f.y)) + 120;
  return baked(key, [x0, y0, x1 - x0, y1 - y0], (g) => {
    // The stair after the hall floor: its bottom riser stands on it.
    for (const f of [...list].sort((p, q) => (p.kind === 'steps') - (q.kind === 'steps'))) if (FACE[f.kind]) floorBlock(g, f);
    for (const f of list) if (!FACE[f.kind]) furniture(g, f);
  });
};
const FLOOR_GROUPS = [
  ['flamp', STATION_FLOORS.filter((f) => f.x >= LAMP.x0 - 2 && f.x < LEFT)],
  ['fwait', STATION_FLOORS.filter((f) => f.x < LAMP.x0 - 2 && f.x >= WAIT.x0 - 100 && f.y <= TOP)],
  ['fhall', STATION_FLOORS.filter((f) => f.x < WAIT.x0 - 80 && f.kind !== 'arms' && (f.y >= HALL - 40 || f.kind === 'steps'))],
  ['farms', STATION_FLOORS.filter((f) => f.kind === 'arms')],
];

// ---------- The back pass ----------
// Made once: its ends are fixed in the world.
let hallFade = null;
export function drawStationBack(g, seen, camp, now) {
  setSharp(g);
  const l = Math.max(seen.l - 40, RUN_L - 200);
  const right = Math.min(seen.l + seen.w + 40, RUN_R + 200);
  if (right <= l) return;
  const ck = camp?.ck;
  const t0 = seen.t - 40;
  const t1 = seen.t + seen.h + 40;
  const ride = riding(camp);
  const w = slide(ck, now);
  // On the train (Dec 8, very last, Adrian: a flicker and a stutter as you land on it): the station exactly as it was the moment before,
  // carried off behind you by the run, rooms, light and all (it used to swap to a tunnel-only picture, its arches where the hall's floor
  // had been, and bake that picture's light, on the very frame you landed).
  if (ride) {
    g.save();
    g.translate(-w, 0);
    backStation(g, l + w, right + w, t0, t1, true);
    g.restore();
    return;
  }
  backStation(g, l, right, t0, t1, false);
}
function backStation(g, l, right, t0, t1, ride) {
  // The rock round everything but the workshop (clockart.js's own). Dec 5 (Adrian: William and his men walked on nowhere): it starts
  // past the pump hall's end wall (huntart.js 'hu-end', black at its right), not over the hall's last 180 px, and comes out of that black.
  const rl = Math.max(l, PUMP_HALL.x1 + 200);
  g.save();
  g.beginPath();
  g.rect(rl, t0, Math.max(0, right - rl), t1 - t0);
  // The workshop is clockart.js's (not drawn on the train: rock there).
  if (!ride) g.rect(at(-640), TOP - 360, RIGHT + 40 - at(-640), TOP + 100 - (TOP - 360));
  g.clip('evenodd');
  rock(g, rl, right, t0, t1);
  g.restore();
  if (rl < right && rl < PUMP_HALL.x1 + 420) {
    hallFade ??= hgrad(g, PUMP_HALL.x1 + 198, PUMP_HALL.x1 + 420, [[0, 'rgba(3,2,2,1)'], [1, 'rgba(3,2,2,0)']]);
    g.fillStyle = hallFade;
    g.fillRect(PUMP_HALL.x1 + 198, t0, 222, t1 - t0);
  }
  tunnelBand(g, l, right, 0, TT_ROOMS, ride);
  // Where the station stands on the tunnel: a course of dressed stone along the crown, each block its own, lit on its top.
  const a = Math.max(l, TUNNEL.x0);
  const b = Math.min(right, TUN_END(ride));
  if (b > a) put(g, courseArt(Math.floor(a / 1024)), 0, 0), b > (Math.floor(a / 1024) + 1) * 1024 && put(g, courseArt(Math.floor(a / 1024) + 1), 0, 0);
  if (b > (Math.floor(a / 1024) + 2) * 1024) put(g, courseArt(Math.floor(a / 1024) + 2), 0, 0);
  if (SHAFT.x1 > l - 40 && SHAFT.x0 < right + 40) put(g, shaftArt());
  catwalkBand(g, l, right, 0, ride);
  for (const r of STATION) if (r.x1 > l - 60 && r.x0 < right + 60) put(g, roomArt(r));
  // Across the shaft (Dec 7, later): the armoury's wall onto it (Dec 8, Adrian: the footbridge over it removed).
  if (ARMS.x1 > l - 120 && ARMS.x1 < right + 120) put(g, armsWall());
  for (const p of PARTS3) if (p.x > l - 80 && p.x < right + 80) put(g, partArt(p.x, p.y, Math.min(ctop(LAMP), ctop(WAIT), ctop(HALLR)) - 4));
}
const courseArt = (n) =>
  baked(`course${n}`, [n * 1024, TT_ROOMS - 6, 1024, 30], (g) => {
    const r = seeded(n * 31 + 7);
    g.fillStyle = 'rgba(0,0,0,.5)';
    g.fillRect(n * 1024, TT_ROOMS - 6, 1024, 30);
    for (let x = n * 1024 - r() * 40; x < (n + 1) * 1024; ) {
      const bw = 46 + r() * 40;
      const y = TT_ROOMS - 2 + (r() - 0.5) * 2;
      panel(g, x + 1, y, bw - 2, 18, r() < 0.5 ? '#5a4e44' : '#52463c', 2, 0.8);
      x += bw;
    }
    g.fillStyle = vgrad(g, TT_ROOMS + 14, TT_ROOMS + 24, [[0, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(n * 1024, TT_ROOMS + 14, 1024, 10);
  });
function tunnelBand(g, l, right, w, top = TT, ride = false) {
  const a = Math.max(l, TUNNEL.x0);
  const b = Math.min(right, TUN_END(ride));
  if (b <= a) return;
  const e = tunnelTile();
  g.save();
  g.beginPath();
  g.rect(a, top, b - a, TB - top);
  g.clip();
  const s = (((TUNNEL.x0 - w) % PT) + PT) % PT;
  for (let x = Math.floor((a - s) / PT) * PT + s; x < b; x += PT) g.drawImage(e.c, x, TT, PT, TB - TT);
  g.restore();
  // Dec 9 (/rate): under the bed the dark carries on down (the map's pale ground showed under the ballast).
  g.fillStyle = '#040303';
  g.fillRect(a, TB - 1, b - a, 900);
  // The tunnel's ends go dark (the line runs on past them).
  for (const [x, d] of [[TUNNEL.x0, 1], [TUN_END(ride), -1]]) {
    if (x < l - 400 || x > right + 400) continue;
    g.fillStyle = hgrad(g, x, x + d * 360, [[0, 'rgba(4,3,3,1)'], [1, 'rgba(4,3,3,0)']]);
    g.fillRect(Math.min(x, x + d * 360), top, 360, TB - top);
  }
}

// ---------- The world pass ----------
const SOLD_LAST = new Map();
export function drawStationWorld(g, road, camp, l, right, now) {
  setSharp(g);
  if (right < RUN_L - 300 || l > RUN_R + 300) return;
  const ck = camp?.ck;
  if (ck?.me) [meX, meY] = ck.me;
  const seen = (a, b) => b > l - 80 && a < right + 80;
  const ride = riding(camp);
  const w = slide(ck, now);
  const t = ticks(ck, now);
  // The station's things in its own frame: carried off by the run once you're on the train (`seenS` what's in view there).
  const sw = ride ? w : 0;
  const seenS = (a, b) => b > l + sw - 80 && a < right + sw + 80;
  g.save();
  g.translate(-sw, 0);
  // The west wall (blown or whole), the floors, the furniture, the doors, the men in the rooms.
  if (seenS(WALL.x - 40, WALL.x + 40)) westWall(g, ck?.wl !== null && ck?.wl !== undefined, (ck?.wl ?? 0) * STEP_MS, now);
  const vx = (l + right) / 2 + sw;
  drawRacks(g, ck, seenS, t);
  for (const [key, list] of FLOOR_GROUPS) {
    if (!list.length || !seenS(Math.min(...list.map((f) => f.x)), Math.max(...list.map((f) => f.x + f.w)))) continue;
    put(g, floorsArt(key, list));
    for (const f of list) floorEnd(g, f, vx);
  }
  if (seenS(LIP.x - 30, LIP.x + 40)) put(g, lipArt());
  drawDoors(g, ck, now, seenS);
  drawFalling(g, ck, seenS, t);
  drawCook(g, now, seenS);
  drawCards(g, ck, now, seenS, t);
  g.restore();
  drawPortal(g, ck, now, seen, false);
  if (ride) drawFar(g, ck, now, seen);
  drawTrain(g, ck, now, seen, ride, w, t);
  drawPortal(g, ck, now, seen, true);
  drawMen(g, ck, now, seen, sw);
  g.save();
  g.translate(-sw, 0);
  drawRocketMan(g, ck, now, seenS, false);
  g.restore();
  if (ride) drawGunner(g, ck, now, seen);
  drawRounds(g, ck, now, seen, ride);
  // A few bats off the crown (Dec 9, trainshow.js).
  if (ride && !ck?.dn) drawBats(g, ck.rn[2] - 1 + clamp((now - lastAt) / STEP_MS), meX, now);
  // A shadow under you and every dog, so nothing floats.
  if (ck?.me && meX < LEFT) contact(g, meX, meY, 26, 0.9);
  for (const d of camp?.dg ?? []) if (!d[5] && d[0] < LEFT && seen(d[0] - 30, d[0] + 30)) contact(g, d[0], d[1] - 1, 34, 0.7);
}
function drawDoors(g, ck, now, seen) {
  // The waiting room's door: open against the wall; slammed shut (shaking when they hit it); then burst off its hinge.
  const x = SLAM.x;
  const y = SLAM.y;
  if (seen(x - 80, x + 80)) {
    const sl = ck?.sl;
    const H = 96;
    if (sl === null || sl === undefined) {
      // Open, back against the waiting room's wall.
      poly(g, INKD, [[x - 12, y + BACK], [x - 46, y + BACK - 4], [x - 46, y + BACK - H], [x - 12, y + BACK - H + 2]]);
      poly(g, '#5a3420', [[x - 13, y + BACK - 1], [x - 45, y + BACK - 5], [x - 45, y + BACK - H + 1], [x - 13, y + BACK - H + 3]]);
    } else if (sl < SLAM.hold) {
      const bump = sl % 18 < 3 ? Math.sin(now / 15) * 1.6 : 0;
      panel(g, x - 12 + bump, y - H, 24, H, '#5a3420', 2, 0.8);
      for (const yy of [y - H + 16, y - 30]) panel(g, x - 9 + bump, yy, 18, 4, '#3a2214', 1);
      ell(g, '#c9a24a', x + 6 + bump, y - 48, 2, 2);
      // Splinters starting at its edge as they hit it.
      if (sl > 40) seg(g, 'rgba(255,230,190,.6)', 1, [[x + 10, y - 60], [x + 14, y - 52], [x + 11, y - 46]]);
    } else {
      // Burst: the leaf hanging off its top hinge, splinters on the floor.
      g.save();
      g.translate(x - 12, y - H);
      g.rotate(-0.9);
      panel(g, 0, 0, 24, H, '#4a2a18', 2, 0.7);
      g.restore();
      for (let i = 0; i < 6; i++) panel(g, x - 40 + h2(i, 3) * 70, y - 4 - h2(i, 4) * 4, 10 + h2(i, 5) * 12, 3, '#6a4428', 1);
    }
  }
}
const jKey = (g, x, y, now) => {
  if (EMPTY) return;
  const push = (Math.floor(now / 220) % 2) * 3;
  box(g, INK, x - 14, y - 14 + push, 28, 26, 7);
  box(g, CREAM, x - 12, y - 12 + push, 24, 22, 5);
  g.fillStyle = INK;
  g.font = '800 15px Sora, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('J', x, y - 1 + push);
  g.textAlign = 'start';
  g.textBaseline = 'alphabetic';
};
// The cook (Dec 7: he read as a soldier, a masked soldier's throw pose): the station's own cook in a white jacket and apron, dark hair
// under a band (a cream cap was his skin's tone), Parcademy's red at his neck, eyes only; stirring the stew, two frames baked once.
// The bartender (Dec 7, later, Adrian: the cook looked jailed behind the grilles; the officers' club, his pick): the same man, the
// station's white jacket and apron, Parcademy's red at his neck, eyes only; in the open behind the bar, polishing a glass, two frames
// baked once. The counter, its brass rail, two lamps and the stools are drawn over him (`barFront`).
const COOK = { robe: ['#e8e2d2', '#aaa190'], sash: '#8a1c1c', hair: 'band', apron: '#f4efe2' };
const COOK_C = [];
const glass = (g, k, fr) => {
  const y = fr ? -27 : -29;
  box(g, INKD, 6, y - 7, 9, 10, 2);
  box(g, 'rgba(220,228,232,.85)', 7, y - 6, 7, 8, 1.5);
  box(g, '#e8e2d2', 4 + (fr ? 2 : 0), y - 2, 8, 4, 2);
};
function cookFrame(i) {
  if (COOK_C[i]) return COOK_C[i];
  const c = canvas(240, 200);
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.translate(52, 86);
  // `&empty` (card stills, Dec 16): an empty frame, no one in it.
  if (!EMPTY) folkBody(g, 'stcook', COOK, i, 'stand', glass, { hands: i ? [[6, -25], [12, -26]] : [[8, -27], [12, -28]] });
  return (COOK_C[i] = c);
}
const BAR = { x0: at(-3300), x1: at(-3000), top: HALL - 34 };
const barFront = () =>
  baked('st-barfront', [BAR.x0 - 30, BAR.top - 30, BAR.x1 - BAR.x0 + 60, 60], (g) => {
    const { x0, x1, top } = BAR;
    // The counter: a mahogany front in raised fields, a brass foot rail, the top's lit edge; two brass lamps with cream shades on it.
    panel(g, x0, top, x1 - x0, HALL - top, '#4a2414', 2, 0.9);
    for (let x = x0 + 8; x < x1 - 30; x += 44) {
      box(g, '#36190d', x, top + 8, 36, HALL - top - 16, 2);
      box(g, '#5a2c18', x + 2, top + 10, 32, HALL - top - 20, 1.5);
    }
    panel(g, x0 - 6, top - 5, x1 - x0 + 12, 7, '#6a3a20', 2, 1);
    seg(g, 'rgba(255,230,190,.35)', 1, [[x0 - 4, top - 4], [x1 + 4, top - 4]]);
    seg(g, INKD, 3.4, [[x0 + 4, HALL - 7], [x1 - 4, HALL - 7]]);
    seg(g, '#c9a24a', 1.8, [[x0 + 4, HALL - 7], [x1 - 4, HALL - 7]]);
    for (const lx of [x0 + 40, x1 - 46]) {
      panel(g, lx - 2, top - 20, 4, 15, '#8a6a2e', 1);
      poly(g, INKD, [[lx - 9, top - 18], [lx + 9, top - 18], [lx + 5, top - 27], [lx - 5, top - 27]]);
      poly(g, '#e8dcc0', [[lx - 7.5, top - 19], [lx + 7.5, top - 19], [lx + 4, top - 26], [lx - 4, top - 26]]);
    }
    // A glass and a bottle left on it.
    box(g, INKD, x0 + 120, top - 12, 6, 8, 1);
    box(g, 'rgba(220,228,232,.8)', x0 + 121, top - 11, 4, 6, 1);
    box(g, INKD, x0 + 200, top - 18, 6, 14, 2);
    box(g, '#6a3a1a', x0 + 201, top - 17, 4, 12, 1.5);
    // The stools: round oak seats on a turned post, a brass ring.
    for (const sx of [x0 + 70, x0 + 150, x0 + 236]) {
      contact(g, sx, HALL, 26, 0.5);
      panel(g, sx - 2, HALL - 24, 4, 22, '#3a2214', 1);
      seg(g, '#8a6a2e', 1.4, [[sx - 7, HALL - 9], [sx + 7, HALL - 9]]);
      ell(g, INKD, sx, HALL - 25, 10, 3.6);
      ell(g, '#6a3a20', sx, HALL - 25.6, 8.6, 2.6);
    }
  });
function drawCook(g, now, seen) {
  const x = at(-3150);
  if (!seen(x - 200, x + 200)) return;
  g.save();
  // On the duckboard behind the bar: his chest and head over the counter.
  g.translate(x, HALL - 24);
  g.scale(-0.85, 0.85);
  g.drawImage(cookFrame(Math.floor(now / 420) % 2), -52, -86, 120, 100);
  g.restore();
  put(g, barFront());
}
// Dec 7 (Adrian: the cards flew while he was still far off; they went with the sitting man, 520 away): they go up as you run past the
// table, once, and land on the floor round it; back on the table once you're in the workshop again (a respawn there).
let cardsAt = null;
function drawCards(g, ck, now, seen, t) {
  const x = at(-1420);
  if (meX > LEFT) cardsAt = null;
  else if (cardsAt === null && Math.abs(meX - x) < 40 && Math.abs(meY - TOP) < 90) cardsAt = t;
  if (!seen(x - 60, x + 60)) return;
  contact(g, x, TOP, 44, 0.6);
  panel(g, x - 21, TOP - 26, 42, 5, '#2e5a3e', 2);
  panel(g, x - 2.5, TOP - 21, 5, 21, '#2a2016', 1);
  const u = cardsAt === null ? 0 : clamp(((t - cardsAt) * STEP_MS) / 900);
  for (let i = 0; i < 6; i++) {
    const dx = (i - 2.5) * (14 + h2(i, 7) * 10);
    g.save();
    g.translate(x - 15 + i * 6 + u * dx, TOP - 29 + u * 28 - Math.sin(u * Math.PI) * (18 + h2(i, 8) * 16));
    g.rotate(i * 0.6 + u * (i - 2.5) * 2.2);
    // Lying flat once down: seen edge on, a thin sliver.
    if (u > 0.85) g.scale(1, 1 - ((u - 0.85) / 0.15) * 0.8);
    box(g, INKD, -3.1, -4.4, 6.2, 8.4, 1.2);
    box(g, '#efe6d2', -2.6, -3.9, 5.2, 7.4, 1);
    g.restore();
  }
}
// How far the loose cars have fallen back (Dec 9), smooth between steps.
function looseD(ck, now) {
  const lz = ck?.rn?.[4];
  if (lz === null || lz === undefined) return 0;
  return looseDrift(ck.dn ? lz : Math.max(0, lz - 1 + clamp((now - lastAt) / STEP_MS)));
}
const broke = (ck) => ck?.rn?.[4] !== null && ck?.rn?.[4] !== undefined;
// What car k is: a coach till you're on (they run round), then the train's own (clockmap.js CONSIST).
const kindOf = (k, ride) => (ride && k >= COACHES ? CONSIST[k] : 'coach');
const lookOf = (k, shift) => LOOKS[(((k - shift) % LOOKS.length) + LOOKS.length) % LOOKS.length];
// Where car k is drawn: the train's run, the loose ones fallen back.
const carDrawX = (k, off, d) => carX(k, off) - (d > 0 && k <= LOOSE.k ? d : 0);
function drawTrain(g, ck, now, seen, ride, w, t) {
  const { off, shift } = carRun(ck, now);
  // The wheels turn with the train's run: before you're on, with the cars; after, with the tunnel (the loose ones slower and slower).
  const dist = ride ? w : TRAIN.v * t;
  const stopped = !!ck?.dn;
  const d = ride ? looseD(ck, now) : 0;
  const bk = ride && broke(ck);
  for (let k = 0; k < TRAIN.n; k++) {
    const lo = bk && k <= LOOSE.k;
    const x = carDrawX(k, off, d);
    if (!seen(x - 40, x + TRAIN.car + 40)) continue;
    const kind = kindOf(k, ride);
    const run = lo ? dist - d : dist;
    // Rocking a hair on its springs while it runs.
    const bob = stopped || (lo && d > 700) ? 0 : Math.sin(run / 37 + k * 1.7) * 0.8;
    if (kind === 'engine') {
      drawEngineRunning(g, x, run / 25);
      drawFreight(g, kind, x, bob, Q);
      continue;
    }
    wheels(g, x, run / 13 + k, lo && k === LOOSE.k);
    const look = kind === 'coach' ? lookOf(k, shift) : kind;
    if (FREIGHT.has(look)) drawFreight(g, look === 'box' && bk ? 'boxb' : look, x, bob, Q);
    else put(g, carArt(look, HATCH_CAR.has(k)), x, bob);
  }
}
// The oncoming train on the far line (Dec 9): behind ours.
function farNose(ck, now) {
  const ox = ck?.rn?.[5];
  if (ox === null || ox === undefined || ck.dn) return null;
  return oncomingX(ox, Math.max(0, ck.rn[2] - ck.rn[6] - 1 + clamp((now - lastAt) / STEP_MS)));
}
function drawFar(g, ck, now, seen) {
  const nose = farNose(ck, now);
  if (nose === null) return;
  drawOncoming(g, nose, meX - 2000, meX + 2000, Q);
  // Calli over it (Dec 9, trainshow.js): the windows gone under her inked.
  calliTrain(g, ck, nose, meX, now);
}
// Where the window is now (between steps it keeps coming at the train's speed; it stopped once you're through), or null.
function portalX(ck, now) {
  const p = ck?.rn?.[3];
  if (p === null || p === undefined) return null;
  return ck.dn ? p : p - TRAIN.v * clamp((now - lastAt) / STEP_MS);
}
function drawPortal(g, ck, now, seen, front) {
  const x = portalX(ck, now);
  if (x === null || !seen(x - PLATE.reach - 40, x + MOUTH + garageEnd + 60)) return;
  if (!front) put(g, portalBack(), x, 0);
  // Room 6, the Garage (Dec 9): garage.js. Dec 12: it stands MOUTH on from the window (clockmap.js).
  if (front) drawGarageFront(g, x + MOUTH, ck?.gr, seen, now);
  else drawGarageBack(g, x + MOUTH, seen);
  if (front) put(g, portalFront(), x, 0);
}
function drawMen(g, ck, now, seen, sw = 0) {
  const rode = ck?.rn?.[2] !== null && ck?.rn?.[2] !== undefined;
  const seenS = (a, b) => seen(a - sw, b - sw);
  g.save();
  g.translate(-sw, 0);
  // Dec 12: his beat in the armoury is played; knock.js draws him through it (and his strike).
  drawGallery(g, ck, now, seenS, drawOttoBeat(g, ck, now));
  // Otto (Dec 9, Adrian: no longer waiting on the lip; he runs the gallery with William, drawGallery): while the beat plays knock.js draws
  // him; then he walks off west after William (`OTTO.away`, set by knock.js). Back in the station (a fall, a new run), it starts over.
  if (!rode && !ck?.kn) OTTO.away = null;
  const aw = OTTO.away;
  if (aw) {
    const d = (Math.max(0, performance.now() - aw.at) / 1000) * OTTO_WALK;
    const x = aw.x - d;
    if (x > ARMS.x0 - 50 && seenS(x - 70, x + 70)) stampOtto(g, 'walk', Math.floor(d / ((25 * OTTO_K) / 8)) % 8, x, HALL, -1);
  }
  g.restore();
  const px = portalX(ck, now);
  for (const s of ck?.so ?? []) {
    const [x0, y, up, gnd, f, shot, roof, sit, st] = s;
    // His look (soldier.js LOOKS, Dec 9): by his place in the rules' list (s[12]), so he keeps it all the way.
    const v = (s[12] ?? 0) % 6;
    // The station's men stand in its frame (carried off behind you on the train); the roofs' and the riders' in the train's.
    const x = !roof && !(s[10] ?? 0) ? x0 - sw : x0;
    if (!seen(x - 60, x + 60)) continue;
    // The two who jumped the shaft at you (Dec 8, very last): over the drop, the katana up for the cut; on the lip, a hand at your collar;
    // thrown by his hammer, turning over as they go.
    const lp = s[11] ?? 0;
    if (lp === 1) {
      stampSoldier(g, 'slash', 1, x, y, f, 1, v);
      continue;
    }
    if (lp === 3) {
      contact(g, x, y - 1, 30, 0.8);
      stampSoldier(g, 'grab', 0, x, y, f, 1, v);
      continue;
    }
    if (lp === 2) {
      g.save();
      g.translate(x, y - 26);
      g.rotate(((now / 160 + x * 0.01) % (Math.PI * 2)) * -f);
      stampSoldier(g, 'run', 1, 0, 26, f, 1, v);
      g.restore();
      continue;
    }
    // Dec 9: down on the cars after his drop, on his back a second (4), then up onto a knee (5) and after you.
    if (lp === 4) {
      contact(g, x, y - 1, 46, 0.8);
      g.save();
      g.translate(x, y - 9);
      g.rotate((-f * Math.PI) / 2);
      stampSoldier(g, 'guard', 0, 0, 26, f, 1, v);
      g.restore();
      continue;
    }
    if (lp === 5) {
      contact(g, x, y - 1, 30, 0.8);
      stampSoldier(g, 'crouch', 0, x, y, f, 1, v);
      continue;
    }
    // Gone on into the small bore's dark under room 6 (up through its window after you they show: Dec 9).
    if (roof && px !== null && x > px + 40 && y > SILL + 10) continue;
    const key = `${roof}${Math.round(x / 400)}${sit}`;
    const last = SOLD_LAST.get(key) ?? x;
    SOLD_LAST.set(key, x);
    const moving = Math.abs(x - last) > 0.5;
    if (up < 1) {
      if (roof) {
        // Dec 7 (their heads sat on the roofs before they came up): still inside, nothing shows; then up through the hatch, clipped at
        // the hole in the roof, from out of sight.
        if (up <= 0) continue;
        g.save();
        g.beginPath();
        g.rect(x - 40, y - 120, 80, 120 + (BACK + FRONT) / 2);
        g.clip();
        stampSoldier(g, 'crouch', 0, x, y + (1 - up) * 58, f, 1, v);
        g.restore();
      } else stampSoldier(g, 'crouch', 0, x, y - (sit ? 8 : 0), f, 1, v);
      continue;
    }
    const rider = s[10] ?? 0;
    if (roof && up >= 1 && !rider) {
      // The lid thrown back on the roof behind him.
      poly(g, INKD, [[x - 22, y + BACK], [x - 26, y + BACK - 22], [x - 4, y + BACK - 22], [x, y + BACK]]);
      poly(g, '#4a525e', [[x - 21, y + BACK - 1], [x - 24, y + BACK - 20], [x - 5, y + BACK - 20], [x - 1, y + BACK - 1]]);
    }
    contact(g, x, y - 1, 30, gnd ? 0.8 : 0.3);
    // The waiting room's two: katanas (Dec 7); `shot` counts steps since his cut began (clockrun.js: it lands on 5, he's free on 12).
    if (!roof) {
      if (shot < 12) {
        stampSoldier(g, 'slash', shot < 3 ? 0 : shot < 5 ? 1 : shot < 7 ? 2 : 3, x, y, f, 1, v);
        if (shot >= 4 && shot < 10) cutArc(g, x, y, f, (shot - 4) / 6);
      // His steps follow the ground he covers (sniper.js's run: about 69 px a stride over its 12 frames; on the clock his legs raced at a
      // slow pace), from the rules' own say on moving (frame to frame it flickered between running and standing).
      } else if (!gnd || s[9]) stampSoldier(g, 'blade', Math.floor(Math.abs(x) / 5.7) % 12, x, y, f, 1, v);
      else stampSoldier(g, 'guard', 0, x, y, f, 1, v);
      continue;
    }
    if (!gnd || moving) stampSoldier(g, 'run', Math.floor(now / 90) % 4, x, y, f, 1, v);
    else {
      stampSoldier(g, 'fire', +(shot < 3), x, y, f, 1, v);
      if (shot < 2) {
        g.fillStyle = 'rgba(255,241,184,.9)';
        g.beginPath();
        g.ellipse(x + f * 34, y - 26, 9, 4, 0, 0, TAU);
        g.fill();
      }
    }
    void st;
  }
}
// A katana's cut: a cream crescent from over his head down past his front, thinning and fading as u goes 0 to 1.
function cutArc(g, x, y, f, u) {
  const cx = x + f * 6;
  const cy = y - 30;
  g.fillStyle = `rgba(255,241,200,${(0.7 * (1 - u)).toFixed(3)})`;
  g.beginPath();
  for (let k = 0; k <= 12; k++) {
    const a = -1.7 + (k / 12) * 2.7;
    g.lineTo(cx + f * Math.cos(a) * 36, cy + Math.sin(a) * 36);
  }
  for (let k = 12; k >= 0; k--) {
    const a = -1.7 + (k / 12) * 2.7;
    const r = 36 - Math.sin((k / 12) * Math.PI) * (7 * (1 - u) + 1);
    g.lineTo(cx + f * Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  g.fill();
}
// William and Otto (Dec 8, Adrian: running the armoury's gallery right to left, timed so you see them as you jump; Dec 9: Otto, not
// Shade, and he's the one who comes for you): the first time you go out over the shaft (from the hall the armoury hardly shows: only out
// there does the camera take in its gallery), its right door opens and they come out of it, William first, and run for the left one, on
// west to Otto's furnace hall (Parker's fight there, Chapter 2). Otto pulls up over the armoury (`OTTO_STOP`) as he sees you jump: land
// on the lip and the beat takes him (knock.js, from where he stands, `OTTO.gal`); go down the shaft instead and he runs on after William.
// Once a run. Mine: the order, speeds, timings and where he stops.
const OTTO_WALK = 42;
const WS = [{ who: 'will', delay: 0, v: 205 }];
const WS_OPEN = 140;
const OTTO_RUN = { delay: 260, v: 195 };
const OTTO_STOP = LIP.x - 150;
let wsAt = null;
let ottoX = null;
let galLast = 0;
function drawGallery(g, ck, now, seen, busy) {
  const blown = ck?.wl !== null && ck?.wl !== undefined;
  const rode = ck?.rn?.[2] !== null && ck?.rn?.[2] !== undefined;
  if (!blown) (wsAt = null), (ottoX = null);
  else if (wsAt === null && meX < WALL.x - 6) {
    wsAt = now;
    play('door');
  }
  const y = BALC.y;
  const runs = WS.map((r) => {
    const t = wsAt === null ? -1 : now - wsAt - WS_OPEN - r.delay;
    return { ...r, t, x: ARMS_IN - (r.v * Math.max(0, t)) / 1000 };
  });
  // The doors: the right one open once they've started; the left as the first of them comes to it.
  if (seen(ARMS_IN - 30, ARMS_IN + 30)) {
    if (wsAt === null) steelDoor(g, ARMS_IN - 20, y - 80, 40, 80);
    else panel(g, ARMS_IN + 14, y - 80, 6, 80, '#3e4248', 1);
  }
  if (seen(ARMS_OUT - 30, ARMS_OUT + 30)) {
    if (wsAt === null || runs[0].x > ARMS_OUT + 36) steelDoor(g, ARMS_OUT - 20, y - 80, 40, 80);
    else panel(g, ARMS_OUT - 20, y - 80, 6, 80, '#3e4248', 1);
  }
  for (const r of runs) {
    if (r.t < 0 || !seen(r.x - 40, r.x + 40)) continue;
    // Out of the dark of the right door; into the dark of the left one.
    const a = Math.min(1, r.t / 140) * Math.max(0, Math.min(1, 1 - (ARMS_OUT - r.x) / 16));
    if (a <= 0) continue;
    stampRunner(g, r.who, Math.floor((ARMS_IN - r.x) / 9.4) % 8, r.x, y, -1, a);
  }
  // Otto, behind him: out of the right door, pulled up over the armoury till you've landed or gone down the shaft.
  const dt = Math.min(50, Math.max(0, now - galLast));
  galLast = now;
  const ot = wsAt === null ? -1 : now - wsAt - WS_OPEN - OTTO_RUN.delay;
  if (ot < 0) return;
  ottoX ??= ARMS_IN;
  const held = !rode && ottoX <= OTTO_STOP;
  if (!held) ottoX -= (OTTO_RUN.v * dt) / 1000;
  if (busy || OTTO.away) return;
  OTTO.gal = [ottoX, performance.now()];
  const a = Math.min(1, ot / 140) * Math.max(0, Math.min(1, 1 - (ARMS_OUT - ottoX) / 16));
  if (a <= 0 || !seen(ottoX - 70, ottoX + 70)) return;
  g.save();
  g.globalAlpha = a;
  if (held) stampOtto(g, 'carry', 1, ottoX, y, 1);
  else stampOtto(g, 'run', Math.floor((ARMS_IN - ottoX) / (OTTO_STRIDE.run / 8)) % 8, ottoX, y, -1);
  g.restore();
}
// Dec 9 (Adrian: "revamp that rocket launcher ... the rocket, and smokes, particles and the way it goes boom"): rocket.js's new launcher on
// his shoulder, aimed down each round's line, riding back on the kick, empty till he's loaded the next; the rounds' motors and plumes; their smoke kept by the page and hanging in the room after the round is gone; each blast's flash,
// fireball, smoke rolling along the ceiling, dust and debris (`drawHallBlast`, its glow over the light in `drawStationOver`). Mine.
const TRAILS = new Map();
let HB = [];
let lastFire = -999;
let lastAim = Math.PI;
const CLUB_CEIL = HALL - 290;
function stepFrac(ck, now) {
  return clamp(ticks(ck, now) - ((ck?.t ?? 0) - 1));
}
function hallBlasts(ck, now) {
  for (const [bx, by, bt] of ck?.bl ?? []) {
    if (bt > 3 || HB.some((b) => Math.abs(b.x - bx) < 2 && Math.abs(b.y - by) < 2 && now - b.at < 600)) continue;
    HB.push({ x: bx, y: by, at: now - bt * STEP_MS, seed: (Math.abs(bx * 7 + by) % 97) + 1 });
  }
  HB = HB.filter((b) => now - b.at < HALL_BLAST_MS);
  return HB;
}
// A man down on one knee with the tube on his shoulder, aimed at `at`, `since` steps after his last round (the hall's, the train's).
function kneeler(g, sx, y, at, since, look) {
  const f = Math.cos(at) < 0 ? -1 : 1;
  // The tube's angle in his own facing (b), held within a kneeling man's reach; the muzzle points (f cos b, sin b).
  const b = Math.max(-1, Math.min(1, Math.atan2(Math.sin(at), Math.cos(at) * f)));
  const kick = since < 7 ? 1 - since / 7 : 0;
  g.save();
  stampSoldier(g, 'crouch', 0, sx - f * kick * 2, y + 2, f, 1, look);
  g.translate(sx + f * 3 - f * kick * 3, y - 31);
  g.scale(f, 1);
  g.rotate(b);
  drawLauncher(g, kick, since > 40 || since < 0);
  g.restore();
  // The back-blast out of the venturi each time he fires: a hot puff, then grey rolling back off him.
  if (since >= 0 && since < 24) {
    const v = since / 24;
    const cx = f * Math.cos(b);
    const cy = Math.sin(b);
    const bx = sx - cx * 34;
    const by = y - 31 - cy * 34;
    for (let i = 0; i < 6; i++) {
      const d = 10 + v * 70 + i * 9;
      ell(g, `rgba(196,192,186,${(0.55 * (1 - v)).toFixed(3)})`, bx - cx * d + (h2(i, 3) - 0.5) * 16 * v, by - cy * d * 0.4 - v * 24 - i * 3, 9 + v * 20, 7 + v * 14);
    }
    if (since < 3) glow(g, '255,200,120', bx, by, 30, 0.9 * (1 - since / 3), 22);
  }
}
// The rocket gunner (Dec 9): kneeling on the catwalk, the tunnel carrying him back past you (his x comes in the tunnel's frame).
let gunFire = -999;
let gunAim = Math.PI;
function drawGunner(g, ck, now, seen) {
  const tg = ck?.tg;
  if (!tg) return;
  const [X, y, t] = tg;
  const x = X - slide(ck, now);
  if (!seen(x - 80, x + 80)) return;
  const rr = (ck.rr ?? []).filter((r) => r[1] > CEIL - 40 && r[1] < BED);
  const newest = rr.length ? rr.reduce((p, q) => (p[4] < q[4] ? p : q)) : null;
  if (newest && newest[4] < 6) {
    gunFire = (ck.t ?? 0) - newest[4];
    gunAim = Math.atan2(newest[3], newest[2]);
  }
  const since = (ck.t ?? 0) - gunFire;
  // Waiting for you (not ready yet): kneeling, the tube at rest; ready, he follows you with it.
  kneeler(g, x, y, t < 0 ? Math.PI + 0.25 : since < 24 ? gunAim : Math.atan2(meY - 30 - (y - 30), meX - x), t < 0 ? 99 : since, 4);
}
function drawRocketMan(g, ck, now, seen, ride) {
  const rk = ck?.rk ?? -1;
  const x = ROCKET.x;
  const y = ROCKET.y;
  const dx = BALC.doors[BALC.doors.length - 1];
  const rr = ck?.rr ?? [];
  const u = stepFrac(ck, now);
  // His door on the gallery: shut till he comes, then open (the leaf back against the room inside, its edge showing).
  if (!ride && seen(dx - 40, dx + 40)) {
    if (rk < 0) steelDoor(g, dx - 20, y - 80, 40, 80);
    else panel(g, dx + 14, y - 80, 6, 80, '#3e4248', 1);
  }
  const newest = rr.length ? rr.reduce((p, q) => (p[4] < q[4] ? p : q)) : null;
  if (newest && newest[4] < 6) {
    lastFire = (ck.t ?? 0) - newest[4];
    lastAim = Math.atan2(newest[3], newest[2]);
  }
  const since = (ck?.t ?? 0) - lastFire;
  if (!ride && rk >= 0 && seen(x - 80, x + 80)) {
    // Out of his door, down on one knee at the gallery's rail, the tube on his shoulder.
    const kneel = clamp(rk / 10);
    const sx = mix(dx, x, kneel);
    if (kneel < 1) stampSoldier(g, 'run', Math.floor(now / 90) % 4, sx, y + kneel * 2, -1, 1, 2);
    else kneeler(g, sx, y, since < 24 ? lastAim : Math.atan2(meY - 30 - (y - 30), meX - sx), since, 2);
  }
  if (!ride && seen(BALC.x0, BALC.x1)) put(g, railArt(BALC.x0, BALC.x1, BALC.y, 'st-rail')), put(g, railBanners());
  if (!ride && seen(ARMS.x0, ARMS.x1)) put(g, railArt(ARMS_GX, ARMS.x1, BALC.y, 'st-armsrail'));
}
// The rounds, their smoke left hanging after them, and the blasts: in the world's own frame (the hall's before the ride, the train's on it).
function drawRounds(g, ck, now, seen, ride) {
  const rr = ck?.rr ?? [];
  const u = stepFrac(ck, now);
  for (const [rx, ry, vx, vy, rt, n] of rr) {
    const px = rx - vx * (1 - u);
    const py = ry - vy * (1 - u);
    let T = TRAILS.get(n);
    if (!T) TRAILS.set(n, (T = []));
    const last = T[T.length - 1];
    if (!last || Math.hypot(px - last[0], py - last[1]) > 7) T.push([px, py, now]);
    if (seen(px - 400, px + 400)) drawHallRocket(g, px, py, Math.atan2(vy, vx), now, Math.max(0, rt - 1 + u) * STEP_MS);
  }
  for (const [n, T] of TRAILS) {
    if (!T.length || now - T[T.length - 1][2] > HALL_TRAIL_LIFE) TRAILS.delete(n);
    else if (seen(Math.min(...T.map((p) => p[0])) - 60, Math.max(...T.map((p) => p[0])) + 60)) drawHallTrail(g, T, now);
  }
  for (const b of hallBlasts(ck, now)) if (seen(b.x - 400, b.x + 400)) drawHallBlast(g, b.x, b.y, now - b.at, b.seed, 'world', ride ? CEIL : CLUB_CEIL);
}

// ---------- The light: the War Room's way ----------
const CHUNK = 1024;
const LT = TOP - 520;
const LH = BED + 120 - LT;
const LQ = 0.25;
const LPAD = 32;
const AMB = 'rgb(62,60,72)';
function roomLights() {
  const L = [];
  for (const l of LAMPS) L.push({ pend: true, x: l.x, y: l.y, fy: l.fy, r: l.r, cold: l.cold });
  // The fire in the grate, the booking office's windows, the dog run's dark mouth, a cold one in the shaft from the tunnel's lamps.
  L.push({ x: STOVE.x, y: STOVE.y, r: 110, ry: 62, rgb: '255,140,60', a: 0.8 });
  L.push({ x: at(-1880), y: TOP - 120, r: 80, ry: 90, rgb: '130,150,190', a: 0.3 });
  // The bar (Dec 7, later): its lamps on the counter, the mirror's glow; the paintings' brass lamps; the room behind the door ajar.
  L.push({ x: at(-3150), y: HALL - 70, r: 220, ry: 90, rgb: '255,190,110', a: 0.8 });
  for (const [x, y] of PICTURE_LAMPS) L.push({ x, y, r: 70, ry: 46, rgb: '255,206,150', a: 0.5 });
  for (const x of SCONCES) L.push({ x, y: HALL - 96, r: 90, ry: 70, rgb: '255,196,130', a: 0.55 });
  L.push({ x: BALC.doors[2] + 10, y: BALC.y - 30, r: 70, ry: 50, rgb: '255,190,120', a: 0.55 });
  L.push({ x: (SHAFT.x0 + SHAFT.x1) / 2, y: CEIL - 40, r: 160, ry: 120, rgb: '255,200,140', a: 0.4 });
  for (const r of STATION) L.push({ fill: true, x: r.x0, y: ctop(r), w: r.x1 - r.x0, h: r.h + 30, rgb: r === WAIT ? '10,10,18' : '22,22,32' });
  // The tunnel's lamps where they stand while it's still (its tile laid from TUNNEL.x0).
  // On the train it runs on past its end (TUN_END): the ride's whole slide and room 6 past it.
  for (let x = TUNNEL.x0; x < RUN_R + 16000; x += PT) for (const dx of TLAMPS) L.push({ tun: true, x: x + dx });
  return L;
}
let LIGHTS = null;
const roomLight = (n, add) =>
  baked(`stl${n}${add ? 'a' : 'm'}`, [n * CHUNK - LPAD, LT, CHUNK + LPAD * 2, LH], (g) => {
    LIGHTS ??= roomLights();
    const x0 = n * CHUNK - 400;
    const x1 = (n + 1) * CHUNK + 400;
    g.fillStyle = add ? '#000' : AMB;
    g.fillRect(n * CHUNK - LPAD, LT, CHUNK + LPAD * 2, LH);
    // Down in the tunnel (seen through the hole and under the rooms): the same as on the train.
    if (!add) {
      // Dec 9 (the freight read as black shapes): a little more of the lamps' spill down here.
      g.fillStyle = 'rgb(78,72,86)';
      g.fillRect(n * CHUNK - LPAD, CEIL - 60, CHUNK + LPAD * 2, LH);
    }
    g.globalCompositeOperation = 'lighter';
    for (const l of LIGHTS) {
      if (l.fill) {
        if (add || l.x > x1 || l.x + l.w < x0) continue;
        g.fillStyle = `rgb(${l.rgb})`;
        g.globalAlpha = 1 / 6;
        for (let k = -3; k < 3; k++) g.fillRect(l.x + k * 9, l.y + k * 9, l.w - k * 18, l.h - k * 18);
        g.globalAlpha = 1;
        continue;
      }
      if (l.x + 300 < x0 || l.x - 300 > x1) continue;
      if (l.tun) {
        if (!add) {
          cone(g, '255,190,120', l.x, TLY + 4, 10, BED, 170, 0.75);
          glow(g, '255,186,120', l.x, TLY + 32, 250, 0.65, 160);
          // Its pool on the train's sides as they pass under it.
          glow(g, '255,190,130', l.x, ROOF + 56, 300, 0.32, 110);
        } else glow(g, '255,220,170', l.x, TLY, 14, 0.8, 10, true);
        continue;
      }
      if (l.pend) {
        const d = l.fy - l.y;
        if (!add) {
          // Dec 8 (the waiting room's and lamp room's cones were flat bright triangles on bare plaster, brighter than the floor): in the
          // plaster rooms the cone is fainter and the pool on the floor stronger, so the floor is the lit thing.
          const plain = l.r === WAIT || l.r === LAMP;
          // There no cone at all: a soft scallop of light down the wall, brightest low where it nears the floor.
          // The handlers' cold bulbs light blue-white.
          const [c1, c2, c3] = l.cold ? ['150,172,212', '140,162,205', '176,196,228'] : ['255,186,120', '255,180,110', '255,206,150'];
          if (plain) glow(g, c1, l.x, l.fy - d * 0.3, Math.min(130, d * 0.5), 0.32, d * 0.42);
          else cone(g, '255,190,120', l.x, l.y - 2, 9, l.fy + 12, Math.min(150, d * 0.72), 0.85);
          glow(g, c2, l.x, l.y + d * 0.4, 200, plain ? 0.16 : 0.3, Math.max(90, d * 0.7));
          glow(g, c3, l.x, l.fy - 4, Math.min(160, d * 0.8), plain ? 0.85 : 0.6, plain ? 34 : 26);
        } else {
          glow(g, l.cold ? '170,190,225' : '255,200,140', l.x, l.y + 2, 30, 0.55, 16);
          glow(g, l.cold ? '220,232,250' : '255,228,180', l.x, l.y + 1, 9, 0.7, 4, true);
        }
        continue;
      }
      if (!add) {
        glow(g, l.rgb, l.x, l.y + l.ry * 0.25, l.r, l.a, l.ry);
        glow(g, l.rgb, l.x, l.y + 30, l.r * 0.45, l.a * 0.6, l.ry * 0.4);
      }
    }
  }, LQ);

// A close call: the edges darken for a breath (the slow-mo with it went Dec 9).
let closes = 0;
let closeAt = -1e9;
let VIG = null;
function vignette() {
  if (VIG) return VIG;
  VIG = canvas(240, 135);
  const g = VIG.getContext('2d');
  const f = g.createRadialGradient(120, 64, 40, 120, 64, 156);
  f.addColorStop(0, 'rgba(0,0,0,0)');
  f.addColorStop(0.7, 'rgba(0,0,0,.18)');
  f.addColorStop(1, 'rgba(0,0,0,.62)');
  g.fillStyle = f;
  g.fillRect(0, 0, 240, 135);
  return VIG;
}
// The near dark: a tunnel rib passing close to the eye, black, faster than the wall (you're moving).
const nearRib = () =>
  baked('nearrib', [-90, LT, 180, LH], (g) => {
    g.fillStyle = hgrad(g, -90, 90, [[0, 'rgba(5,4,4,0)'], [0.3, 'rgba(5,4,4,.85)'], [0.7, 'rgba(5,4,4,.85)'], [1, 'rgba(5,4,4,0)']]);
    g.beginPath();
    g.moveTo(-90, LT);
    g.lineTo(90, LT);
    g.lineTo(60, BED + 120);
    g.lineTo(-60, BED + 120);
    g.closePath();
    g.fill();
  }, 0.5);

// Room 6's light (Dec 9): the window's opening (full light) and the Garage, cut out of the station's light; the Garage's is its own.
// Dec 12: the mouth's passage is in the Garage's own (GARAGE_LIT starts at its tunnel face).
const R6_LIT = GARAGE_LIT.map(([a, b, c, d]) => [MOUTH + a, SILL + b, c, d]);

// Your sight inside the station (Dec 7, Adrian: like William's house, where from one room you barely see the next): his walls stop it,
// open below each doorway's head; the ceilings and the floors too (the tunnel under them goes dim). homeart.js's own shade, 0.3 dark.
const SIGHT = new Map();
function sightOcc(blown) {
  let o = SIGHT.get(blown);
  if (o) return o;
  const top = Math.min(...STATION.map(ctop)) - 4;
  o = [
    ...STATION.map((r) => [r.x0 - 10, ctop(r) - 600, r.x1 + 10, ctop(r)]),
    ...SPACES.map((r) => [r.x0 - 10, r.y - r.h - 600, r.x1 + 10, r.y - r.h]),
    // The floors: the lamp and waiting rooms, the landing and the workshop; the hall's; the stair's body between.
    [at(-2290), TOP + 2, RIGHT + 40, TOP + 600],
    [WALL.x - 30, HALL + 2, at(-2290), HALL + 600],
    [at(-2330), TOP + 38, at(-2290), HALL + 2],
    // The walls over the doorways; Parker's door, shut.
    ...PARTS3.map((p) => [p.x - PART_W - 4, top - 60, p.x + PART_W + 4, p.y - DOOR_TOP]),
    [PARTS[0].x - 14, top - 60, PARTS[0].x + 14, PARTS[0].y - DOOR_H],
    [PARTS[1].x - 14, top - 60, PARTS[1].x + 14, PARTS[1].y + 2],
    // The hall's west wall: whole, or open over its hole; past it the shaft's far side.
    [WALL.x - 24, top - 60, WALL.x + 12, blown ? WALL.hole[0] : HALL + 2],
    // Across the shaft (Dec 7, later): the armoury seen through the hole, its open doorways; the rock round it, its floor.
    [ARMS.x0 - 400, top - 600, ARMS.x0, BED + 600],
    [ARMS.x0 - 10, HALL + 2, SHAFT.x0, BED + 600],
    [ARMS.x1 - 16, top - 60, ARMS.x1 + 2, HALL - 108],
  ];
  SIGHT.set(blown, o);
  return o;
}
export function drawStationOver(g, view, camp, now) {
  const l = view.l;
  const right = view.l + view.w;
  if (right < RUN_L - 300 || l > RUN_R + 300) return;
  const ck = camp?.ck;
  if (ck?.me) [meX, meY] = ck.me;
  const ride = riding(camp);
  const w = slide(ck, now);
  // The light, chunk by chunk (only past the workshop's door: its own is clockart.js's), or the tunnel's running tile on the train.
  const M = g.getTransform();
  const snapX = (wx) => (Math.round(wx * M.a + M.e) - M.e) / M.a;
  // Dec 5 (Adrian: a dark box over the pump hall's top right): not over the hall; from its end wall's black on, as the rock is.
  const x0 = Math.max(l, ride ? RUN_L - 300 : PUMP_HALL.x1 + 200);
  const x1 = Math.min(right, RUN_R + 300);
  // Dec 8, very last (Adrian: a flicker as you land on the train): one light, the rooms' own, in the station's frame, carried off by the
  // run on the train like the rest (it used to swap to the tunnel's running tile, baked on the very frame you landed). Room 6 its own.
  const sw = ride ? w : 0;
  const px = ride ? portalX(ck, now) : null;
  const r6 = px !== null && px - 40 < x1 && px + MOUTH + garageEnd + 60 > x0;
  const snapS = (wx) => snapX(wx - sw) + sw;
  for (const [op, add] of [['multiply', false], ['lighter', true]]) {
    g.save();
    g.globalCompositeOperation = op;
    g.beginPath();
    if (!ride) {
      g.rect(x0, view.t - 20, Math.max(0, Math.min(x1, LEFT) - x0), view.h + 40);
      // Under the workshop only from the tunnel's crown down (TT reaches up into the vault for the ride; here it would shade the workshop).
      if (x1 > LEFT) g.rect(Math.max(x0, LEFT), TT_ROOMS, x1 - Math.max(x0, LEFT), view.t + view.h + 20 - TT_ROOMS);
    } else {
      g.rect(x0, view.t - 20, x1 - x0, view.h + 40);
      if (r6) for (const [a, b, c, d] of R6_LIT) g.rect(px + a, b, c, d);
    }
    g.clip(r6 ? 'evenodd' : 'nonzero');
    g.translate(-sw, 0);
    const xa = x0 + sw;
    const xb = x1 + sw;
    for (let n = Math.floor(xa / CHUNK); n * CHUNK < xb; n++) {
      const e = roomLight(n, add);
      const a = snapS(Math.max(n * CHUNK, xa));
      const b = snapS(Math.min((n + 1) * CHUNK, xb));
      if (b <= a) continue;
      g.drawImage(e.c, (a - e.box[0]) * e.q, 0, (b - a) * e.q, e.c.height, a, LT, b - a, LH);
    }
    if (!add && view.t < LT) {
      g.fillStyle = AMB;
      g.fillRect(xa, view.t - 10, xb - xa, LT - view.t + 10);
    }
    g.restore();
  }
  // The Garage's own light, in its cut-out (garage.js).
  if (r6) {
    g.save();
    g.beginPath();
    for (const [a, b, c, d] of GARAGE_LIT) g.rect(px + MOUTH + a, SILL + b, c, d);
    g.clip();
    drawGarageLight(g, px + MOUTH, ck?.gr, view, now, ck?.dn ? [meX, meY] : null);
    g.restore();
  }
  g.save();
  g.globalCompositeOperation = 'lighter';
  // The blasts' flash and fire (Dec 9).
  for (const b of HB) if (b.x > l - 400 && b.x < right + 400) drawHallBlast(g, b.x, b.y, now - b.at, b.seed, 'glow', ride ? CEIL : CLUB_CEIL);
  // The train's windows: warm light out of each, on the roof walk and the wall behind (the coaches'; the freight has none).
  const { off, shift } = carRun(ck, now);
  const d = ride ? looseD(ck, now) : 0;
  for (let k = 0; k < TRAIN.n; k++) {
    const x = carDrawX(k, off, d);
    if (x + TRAIN.car < l - 60 || x > right + 60) continue;
    const kind = kindOf(k, ride);
    if (kind === 'engine') {
      // The engine: the firebox through its cab, its headlamp's throw down the tunnel ahead, the lamp itself.
      const fl = 0.85 + 0.15 * Math.sin(now / 60) + 0.06 * Math.sin(now / 17);
      glow(g, '255,150,60', x + 56, ROOF + 40, 70 * fl, 0.5, 40);
      glow(g, '255,236,190', x + TRAIN.car + 3, ROOF + 91, 8, 0.9, 8, true);
      glow(g, '255,236,190', x + TRAIN.car + 260, ROOF + 70, 320, 0.22, 90);
      continue;
    }
    if ((kind !== 'coach' && kind !== 'private' && kind !== 'baggage') || (kind === 'coach' && FREIGHT.has(lookOf(k, shift)))) continue;
    const dim = kind === 'baggage' || (kind === 'coach' && (lookOf(k, shift) === 'van' || lookOf(k, shift) === 'mail')) ? 0.5 : 1;
    glow(g, '255,190,120', x + TRAIN.car / 2, ROOF + 60, TRAIN.car * 0.7, 0.28 * dim, 60);
    glow(g, '255,190,120', x + TRAIN.car / 2, ROOF - 30, TRAIN.car * 0.5, 0.12 * dim, 50);
  }
  // The loose cars' end, still burning where the round went in (Dec 9).
  if (ride && broke(ck)) {
    const bx = carDrawX(LOOSE.k, off, d) + TRAIN.car - 26;
    const age = ((ck.rn[4] ?? 0) * STEP_MS) / 1000;
    const a = Math.max(0, 1 - age / 9) * (0.8 + 0.2 * Math.sin(now / 50));
    if (a > 0 && bx > l - 200 && bx < right + 200) {
      glow(g, '255,140,50', bx, ROOF + 52, 60, 0.55 * a, 50);
      glow(g, '255,200,110', bx + 6, ROOF + 50, 14, 0.8 * a, 18);
    }
  }
  // The oncoming train (Dec 9): its headlamp's throw ahead of it on the wall, the lamp, its windows' band; a wash over everything as
  // its engine goes by you.
  const ox = ride && !ck?.dn ? ck?.rn?.[5] : null;
  if (ox !== null && ox !== undefined) {
    const u = Math.max(0, ck.rn[2] - ck.rn[6] - 1 + clamp((now - lastAt) / STEP_MS));
    const nose = oncomingX(ox, u);
    const lx = nose + ONC_LAMP[0] * ONC_S;
    const ly = FAR_BED + ONC_LAMP[1] * ONC_S;
    if (nose > l - 900 && nose < right + 900) {
      glow(g, '255,248,226', lx - 260, ly - 30, 380, 0.42, 120);
      glow(g, '255,250,235', lx, ly, 22, 1, 18, true);
      glow(g, '255,250,235', lx, ly, 80, 0.38, 50);
    }
    const len = oncomingLen() * ONC_S;
    // Not over the windows Calli has inked (trainshow.js); her lenses.
    const ik = calliInkX(ck);
    for (let x = nose + 300; x < nose + len; x += 200) if (x > l - 200 && x < right + 200 && (ik === null || x - 150 > ik)) glow(g, '255,196,130', x, FAR_BED - 80, 150, 0.2, 30);
    calliTrainEyes(g, ck, nose, meX, now);
    const near = 1 - Math.min(1, Math.abs(nose - meX) / 500);
    if (near > 0) {
      g.fillStyle = `rgba(255,236,200,${(0.16 * near).toFixed(3)})`;
      g.fillRect(view.l, view.t, view.w, view.h);
    }
  }
  // The station's own glows, in its frame (carried off by the run on the train).
  g.save();
  g.translate(-sw, 0);
  ((l, right) => {
    // The beams under the pendants, dust turning in them.
    for (const lp of LAMPS) if (!lp.bulb && lp.x > l - 160 && lp.x < right + 160) lampBeam(g, lp.x, lp.y + 2, lp.fy - lp.y + 8, lp.r === WAIT || lp.r === LAMP ? 0.025 : 0.065, now + lp.x * 7, 0, Math.min(0.9, (lp.fy - lp.y) / 190));
    // Otto's hammer, furnace-hot (Dec 8): a small hot glow on its head and a wash on what's near.
    const og = OTTO.glow;
    if (og && performance.now() - og[2] < 150 && og[0] > l - 100 && og[0] < right + 100) {
      glow(g, '255,150,70', og[0], og[1], 16, 0.55);
      glow(g, '255,120,50', og[0], og[1] + 6, 52, 0.14, 30);
    }
    // The alarm: the red domes turning.
    for (const x of ALARMS) {
      if (x < l - 200 || x > right + 200) continue;
      const r = STATION.find((q) => x >= q.x0 && x < q.x1);
      const ay = ctop(r) + (r === HALLR ? 96 : 80);
      const a = now / 300 + x;
      const beat = 0.6 + 0.4 * Math.sin(a * 2);
      glow(g, '255,60,36', x, ay, 18, 0.9 * beat);
      glow(g, '255,52,30', x + Math.cos(a) * 110, ay + 50, 130, 0.16 * beat, 80);
    }
    // The stove's coals through its open door, flickering, a spill of it on the flags; sparks out of the mouth now and then.
    const fx = STOVE.x;
    if (fx > l - 200 && fx < right + 200) {
      const fl = 0.85 + 0.15 * Math.sin(now / 70) + 0.08 * Math.sin(now / 23);
      glow(g, '255,170,80', fx, STOVE.y + 1, 9 * fl, 0.75, 6);
      glow(g, '255,130,50', fx, STOVE.y + 14, 40 * fl, 0.22, 12);
      for (let i = 0; i < 3; i++) {
        const u = (now / (700 + i * 130) + h2(i, 3)) % 1;
        glow(g, '255,190,90', fx - 2 + i * 2 + Math.sin(u * 9 + i) * 3, STOVE.y - 4 - u * 16, 1.6 * (1 - u), 0.9 * (1 - u));
      }
    }
    // The blown wall burning.
    if (ck?.wl !== null && ck?.wl !== undefined && ck.wl < 840) glow(g, '255,140,60', WALL.x + 10, HALL - 90, 170, 0.45 * (0.9 + 0.1 * Math.sin(now / 60)), 130);
    // Dec 7 (nothing under the hole said "train"): each car going by under the shaft throws its windows' light up the lining, dark at
    // every gap, so the shaft pulses car by car.
    if (SHAFT.x1 + 40 > l && SHAFT.x0 < right) {
      const mid = (SHAFT.x0 + SHAFT.x1) / 2;
      for (let k = 0; k < TRAIN.n; k++) {
        const u = 1 - Math.abs(carX(k, off) + TRAIN.car / 2 - mid) / (PITCH / 2 + 40);
        if (u > 0) glow(g, '255,186,120', mid + 10, HALL - 40, 150, 0.26 * Math.sin((u * Math.PI) / 2), 240);
      }
      // The break's brick ends, lit from under: by the fire while it burns, then just by the hall's lamps.
      const lit = ck?.wl !== null && ck?.wl !== undefined ? (ck.wl < 840 ? 0.55 : 0.2) : 0;
      if (lit) for (const [ax, bx, y] of BREAK_LIT) glow(g, '255,176,112', WALL.x + (ax + bx) / 2, HALL + y - 1, (bx - ax) / 2 + 3, lit, 2.5);
    }
  })(l + sw, right + sw);
  g.restore();
  if (ride) {
    // Sparks off the wheels as it runs, the lamps' glints sliding past.
    if (!ck?.dn) for (let i = 0; i < 14; i++) {
      const u = (now / (240 + i * 31) + h2(i, 5)) % 1;
      const sx = l + h2(i, 6) * view.w;
      glow(g, '255,200,120', sx - u * 60, BED - 10 - u * 10 + u * u * 20, 2.5, 0.8 * (1 - u));
    }
  }
  // The window's warm light, coming down the tunnel at you: out through the opening and across the roofs in front of it, onto the sill.
  const p = ck?.rn?.[3];
  if (p !== null && p !== undefined) {
    glow(g, '255,206,150', p + 60, SILL - 60, 220, 0.5, 120);
    if (!ck.dn) {
      const px = portalX(ck, now);
      for (let i = 0; i < 6; i++) glow(g, '255,206,150', px - 40 - i * 64, SILL - 58 + i * 16, 56 + i * 16, 0.16 - i * 0.015, 46 + i * 6);
      glow(g, '255,226,180', px - 14, SILL - 3, 46, 0.55, 8);
    }
  }
  // Dec 12 (Adrian: "remove that light glow aura on my character"): no light of your own following you here any more.
  // And the two who jump the shaft at you, so they read in its dark (Dec 8, very last: black on black over the drop).
  for (const so of ck?.so ?? []) {
    if (!(so[11] ?? 0)) continue;
    const sx = so[0] - (!so[6] && !(so[10] ?? 0) && ride ? w : 0);
    glow(g, '172,136,92', sx, so[1] - 24, 32, 0.32, 36);
  }
  g.restore();
  // Steam off the urn.
  const ux = at(-2440) - (ride ? w : 0);
  if (ux > l - 100 && ux < right + 100) {
    for (let i = 0; i < 6; i++) {
      const u = (now / 2100 + i / 6) % 1;
      ell(g, `rgba(240,234,220,${(0.24 * (1 - u) * Math.min(1, u * 5)).toFixed(3)})`, ux + Math.sin(u * 8 + i) * 5 * u, HALL - 90 - u * 46, 2 + u * 7, 3 + u * 6);
    }
  }
  // On the train: the tunnel's ribs flashing past close to the eye, and smoke rolling back along the roofs.
  if (ride && !ck?.dn) {
    const near = w * 1.7;
    for (let n = Math.floor((l + near) / 900) - 1; n * 900 - near < right + 100; n++) {
      const x = n * 900 - near + h2(n, 11) * 200;
      if (h2(n, 12) < 0.5) continue;
      g.globalAlpha = 0.7;
      put(g, nearRib(), x, 0);
      g.globalAlpha = 1;
    }
    for (let i = 0; i < 8; i++) {
      const u = (now / 1800 + i / 8) % 1;
      const sx = right + 100 - u * (view.w + 300);
      glow(g, '34,32,36', sx, CEIL + 10 + h2(i, 2) * 30, 90 + u * 80, 0.35 * Math.sin(u * Math.PI), 30 + u * 20);
    }
  }
  if (!ride && !ck?.kn && ck?.me && meX > WALL.x && meX < RIGHT) drawSight(g, view, { x: meX, y: meY }, sightOcc(ck.wl !== null && ck.wl !== undefined));
  if (right > RUN_L && l < RUN_R) g.drawImage(vignette(), l - 4, view.t - 4, view.w + 8, view.h + 8);
  // J, over the door it slams.
  if (ck?.j === 'slam') jKey(g, SLAM.x - 60, SLAM.y - 128, now);
  // The yellow arrow over the window while it's coming and you're not through (Dec 9: jump here).
  if (ride && !ck?.dn && p !== null && p !== undefined) {
    const px = portalX(ck, now);
    // Dec 12 (Adrian: nobody knew to jump in): bigger, in the open mouth over its sill (over the lintel it hid under the HUD).
    if (px > meX - 20 && px - meX < 2400) {
      g.save();
      g.translate(px - 30 + WALL_T / 2 - 13, SILL - 92);
      g.scale(2.2, 2.2);
      yellowArrow(g, 0, 0, now);
      g.restore();
    }
  }
  // A close call: the edges darken for a breath.
  const c = ck?.c ?? 0;
  if (c > closes) closeAt = now;
  closes = c;
  const u = 1 - clamp((now - closeAt) / 520);
  if (u > 0) {
    g.globalAlpha = u;
    g.drawImage(vignette(), view.l - 4, view.t - 4, view.w + 8, view.h + 8);
    g.drawImage(vignette(), view.l - 4, view.t - 4, view.w + 8, view.h + 8);
    g.globalAlpha = 1;
  }
}
