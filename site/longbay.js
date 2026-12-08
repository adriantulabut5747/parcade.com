// Mech William's bay, made long (Dec 7). Adrian's calls: keep the bay he had, make it longer, no taller; the mech 3x you; the camera
// follows you (client.js `bayCam`); "add creativity, not just random looking platforms"; some floors permanent, some broken by his heavy
// moves; a blast leaves a permanent mark on the bay floor. Everything below (what each piece is, every shape, colour, number and light)
// is mine, unseen by him.
//
// The same foundry as the Workbench (its painters, workbench.js), a hall 2,400 long over the molten pit. Every ledge is something of his:
// West, Two: his second mech, half built, a skeleton standing in an alcove in the back wall, its scaffold deck in front of it and its
// spare foot hung on chains. The hung boiler, a spare core on chains. The crane cab hung from its bridge, the highest point. Timber
// boards on scaffold poles (`brk: 'wood'`: they crack, then drop). His parts crates. The welding loft on its posts, his bottles standing
// in their cradle under it (they go off), a spare clamp hand on a stand, palm up. Tool racks on both end walls.
//
// Live perspective, like a road (docs/2.5d.md): the vanishing point follows the camera, so every floor shows its top, its front and the
// end facing the middle wherever you are in the bay. Fronts, tops and ends are baked once (per quality); each frame only lays them.
import { TAU, canvas, glow, hgrad, vgrad, seeded } from './paint.js';
import { DZ, VY, onPlane, pr, sOf } from './depth.js';
import { JUNGLE as J } from './rootwater.js';
import { h2, vn } from './mossart.js';
import { MAPS } from './sim.js';
import { LAVA_Y } from './art.js';
import * as WB from './workbench.js';
import { drawHound } from './dog.js';

const { rgb, blend, ell, seg, fillPts } = J;
const { ST, BRS, OAK, CI, PLATE, LIT, crest, rivets, oakBody, plateWall, hColumn, pipeRun, cableRun } = WB;

export const BAY_MAP = MAPS.findIndex((m) => m.name === 'The Mech Bay');
const PL = MAPS[BAY_MAP].platforms;
export const BAY_W = MAPS[BAY_MAP].w;
// The camera's reach: the end walls just in view at either end.
export const BAY_L = -70;
export const BAY_R = BAY_W + 70;
// The back wall right behind the floors (as the Workbench's); Two's alcove cut back into it; the crane rails high up.
const WZ = DZ + 2;
// Two's alcove (Dec 7, later: the bay narrower, it moved with Two's scaffold).
const ALC = { x0: 392, x1: 690, z: 92 };
const TWO_X = 541;
const TWO_Z = 52;
const RUN_Y = -6;
// Everything baked flat sits in this box (world units).
const BOX = [-420, -360, BAY_W + 840, LAVA_Y + 120 + 360];
const FLOOR = PL[0];
// Where the work lamps hang (x, the shade's y), and the alcove's caged bulb over Two.
const LAMPS = [[200, 118], [560, 96], [900, 112], [1250, 104], [1560, 116]];
const TWO_LAMP = [TWO_X, 46];
// Greg (Dec 7, Adrian: hiding somewhere safe, watching): behind the crane cab's third window (mech.js's knockout film starts him here).
const CAB = PL.find((p) => p.k === 'cab');
export const GREG_SEAT = { x: CAB.x + 14 + 2 * ((CAB.w - 28) / 3) + ((CAB.w - 28) / 3 - 8) / 2, y: CAB.y + 41 };

// ---------- Laying flat textures with the live vanishing point ----------
// Dec 7 (Adrian: they looked undone, 2D): each strip used to be cut square, so every slanted edge came out as a staircase. Now each strip
// is laid wide enough to cover both its edges and the whole face is clipped to its true outline: straight slanted edges at any width.
// A top (u = x, v = z from -DZ at the front to DZ at the back) laid in n strips, each scaled for its depth.
function layTop(g, vx, c, Y, n = 10) {
  const xl = (z) => vx + (c.u0 - vx) * sOf(z);
  const xr = (z) => vx + (c.u0 + c.wu - vx) * sOf(z);
  const yy = (z) => VY + (Y - VY) * sOf(z);
  const zf = c.v0;
  const zb = c.v0 + c.hv;
  g.save();
  g.beginPath();
  g.moveTo(xl(zf), yy(zf));
  g.lineTo(xr(zf), yy(zf));
  g.lineTo(xr(zb), yy(zb));
  g.lineTo(xl(zb), yy(zb));
  g.closePath();
  g.clip();
  for (let j = 0; j < n; j++) {
    const za = c.v0 + (c.hv * j) / n;
    const zc = c.v0 + (c.hv * (j + 1)) / n;
    const l = Math.min(xl(za), xl(zc));
    const r = Math.max(xr(za), xr(zc));
    const ya = yy(za);
    const yb = yy(zc);
    g.drawImage(c, 0, (j * c.height) / n, c.width, c.height / n, l, Math.min(ya, yb) - 0.3, r - l, Math.abs(yb - ya) + 0.6);
  }
  g.restore();
}
// An end face on the plane x = X (u = depth z, v = height) in n slices, each scaled for its depth. `dy` lifts a face painted from 0
// (a piece's end, Dec 7: without it every piece's side was laid up at the roof, so each read as a blank gap) onto its piece.
function layEnd(g, vx, c, X, n = 12, dy = 0) {
  const xx = (z) => vx + (X - vx) * sOf(z);
  const top = (z) => VY + (c.v0 + dy - VY) * sOf(z);
  const bot = (z) => VY + (c.v0 + dy + c.hv - VY) * sOf(z);
  const z0 = c.u0;
  const z1 = c.u0 + c.wu;
  g.save();
  g.beginPath();
  g.moveTo(xx(z0), top(z0));
  g.lineTo(xx(z1), top(z1));
  g.lineTo(xx(z1), bot(z1));
  g.lineTo(xx(z0), bot(z0));
  g.closePath();
  g.clip();
  for (let j = 0; j < n; j++) {
    const za = c.u0 + (c.wu * j) / n;
    const zb = c.u0 + (c.wu * (j + 1)) / n;
    const xa = xx(za);
    const xb = xx(zb);
    const t = Math.min(top(za), top(zb));
    const b = Math.max(bot(za), bot(zb));
    g.drawImage(c, (j * c.width) / n, 0, c.width / n, c.height, Math.min(xa, xb) - 0.3, t, Math.abs(xb - xa) + 0.6, b - t);
  }
  g.restore();
}
// The end of a block, painted as its front carried round the corner (docs/2.5d.md "Making a platform"), darker going back, a soft bevel.
function endTex(X, dir, y0, y1, paint, k, dz = DZ) {
  return WB.tex(-dz, y0, 2 * dz, y1 - y0, (t) => {
    t.save();
    t.transform(dir, 0, 0, 1, -dir * X - dz, 0);
    paint(t, dir > 0 ? X : X - 2 * dz, dir > 0 ? X + 2 * dz : X);
    t.restore();
    // Dec 7 (Adrian: the sides read as a blank gap): only a little darker than the front, so its texture shows round the corner.
    t.fillStyle = hgrad(t, -dz, dz, [[0, 'rgba(6,5,5,.06)'], [1, 'rgba(6,5,5,.3)']]);
    t.fillRect(-dz, y0, 2 * dz, y1 - y0);
    t.fillStyle = hgrad(t, -dz, -dz + 4, [[0, 'rgba(255,240,214,.22)'], [1, 'rgba(255,240,214,0)']]);
    t.fillRect(-dz, y0, 4, y1 - y0);
  }, k);
}

// ---------- The pieces' fronts (painted flat, y 0 the top line, down to `th`) ----------
// The bay floor: the deck plate's worn edge, its stringer, then a deep plate girder down into the metal, stiffened, sooted, lit orange
// from below where the pit is.
function floorFront(g, x0, x1) {
  WB.steelFront(g, x0, x1);
  const y0 = 17;
  const y1 = LAVA_Y + 40 - FLOOR.y;
  plateWall(g, x0, x1, y0, y1, PLATE, 611, 96);
  for (let x = Math.ceil(x0 / 64) * 64; x < x1; x += 64) {
    g.fillStyle = hgrad(g, x - 4, x + 4, [[0, rgb(ST[0])], [0.4, rgb(ST[2])], [1, rgb(ST[0])]]);
    g.fillRect(x - 4, y0, 8, y1 - y0);
    g.fillStyle = 'rgba(255,236,206,.1)';
    g.fillRect(x - 4, y0, 1, y1 - y0);
  }
  g.fillStyle = rgb(ST[3]);
  g.fillRect(x0, y0, x1 - x0, 2);
  rivets(g, x0, x1, y0 + 6, 18, 0.3);
  g.fillStyle = vgrad(g, y0, y1, [[0, 'rgba(0,0,0,.45)'], [0.4, 'rgba(0,0,0,.1)'], [0.75, 'rgba(255,120,40,.1)'], [1, 'rgba(255,150,60,.42)']]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  // Its ends at the holes (Dec 7, later): a built edge, docs/2.5d.md "The edge": the deck plate curling over in a rounded lip, its shade
  // under it, then a heavy end stiffener lit on its rounded face, so the cut never reads as a ruled line.
  for (const [ex, d] of [[x0, 1], [x1, -1]]) {
    const sx = d > 0 ? ex : ex - 14;
    g.fillStyle = hgrad(g, sx, sx + 14, d > 0 ? [[0, rgb(ST[3])], [0.35, rgb(ST[2])], [1, 'rgba(28,30,35,0)']] : [[0, 'rgba(28,30,35,0)'], [0.65, rgb(ST[2])], [1, rgb(ST[3])]]);
    g.fillRect(sx, 0, 14, y1);
    g.fillStyle = hgrad(g, ex - d * 1, ex + d * 5, [[0, 'rgba(255,240,214,.28)'], [1, 'rgba(255,240,214,0)']]);
    g.fillRect(Math.min(ex - d, ex + d * 5), 0, 6, y1);
    g.fillStyle = vgrad(g, 4, 18, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(sx, 4, 14, 14);
    for (let yy = 26; yy < y1 - 6; yy += 16) {
      ell(g, "rgba(0,0,0,.45)", ex + d * 6 + 0.5, yy + 0.7, 1.4, 1.2);
      ell(g, "rgba(206,196,178,.3)", ex + d * 6, yy, 1.2, 1);
    }
  }
  // Drips of slag frozen down the girder from old pours.
  for (let x = x0 + 30; x < x1; x += 90 + h2(x, 7) * 160) {
    const l = 14 + h2(x, 9) * 30;
    g.fillStyle = vgrad(g, y0, y0 + l, [[0, 'rgba(26,20,16,.7)'], [1, 'rgba(26,20,16,0)']]);
    g.fillRect(x, y0, 3 + h2(x, 3) * 3, l);
  }
}
// Timber: the oak board's thick edge over an iron angle.
function plankFront(g, x0, x1) {
  crest(g, x0, x1, 0, 4, OAK, 13, 0.4);
  oakBody(g, x0, x1, 4, 10, 29);
  g.fillStyle = vgrad(g, 10, 14, [[0, rgb(ST[2])], [1, rgb(ST[0])]]);
  g.fillRect(x0, 10, x1 - x0, 4);
  rivets(g, x0, x1, 12, 20, 0.2);
}
// The racks: an oak shelf on a steel apron.
function rackFront(g, x0, x1) {
  crest(g, x0, x1, 0, 4.5, OAK, 41, 0.35);
  oakBody(g, x0, x1, 4.5, 12, 43);
  g.fillStyle = vgrad(g, 12, 18, [[0, rgb(ST[3])], [0.2, rgb(ST[2])], [1, rgb(ST[0])]]);
  g.fillRect(x0, 12, x1 - x0, 6);
  rivets(g, x0, x1, 15, 16);
}
// Two's spare foot: a cast sole, its tread band, the toe rounded up at the right, big bolts up its instep.
function footFront(g, x0, x1) {
  const th = 26;
  g.fillStyle = vgrad(g, 0, th, [[0, rgb(CI[3])], [0.1, rgb(CI[2])], [0.75, rgb(CI[1])], [1, rgb(CI[0])]]);
  g.beginPath();
  g.moveTo(x0, 0);
  g.lineTo(x1 - 10, 0);
  g.quadraticCurveTo(x1, 0, x1, 10);
  g.lineTo(x1 - 4, th);
  g.lineTo(x0 + 6, th);
  g.quadraticCurveTo(x0, th, x0, th - 8);
  g.closePath();
  g.fill();
  crest(g, x0, x1 - 6, 0, 3.5, CI, 51, 0.55);
  g.fillStyle = rgb(CI[0]);
  g.fillRect(x0 + 2, th - 7, x1 - x0 - 8, 3);
  for (let x = x0 + 6; x < x1 - 8; x += 9) {
    g.fillStyle = rgb(CI[2]);
    g.fillRect(x, th - 4, 5, 4);
  }
  for (const x of [x0 + 18, x0 + 44, x0 + 70]) {
    if (x > x1 - 14) continue;
    ell(g, rgb(CI[0]), x + 0.6, 12.6, 3.6, 3.2);
    ell(g, rgb(BRS[2]), x, 12, 2.8, 2.5);
    ell(g, 'rgba(255,240,214,.4)', x - 1, 11, 1.1, 0.8);
  }
}
// The spare boiler: a riveted drum, round in its shading, two bands, a gauge.
function boilerFront(g, x0, x1) {
  const th = 40;
  g.fillStyle = vgrad(g, 0, th, [[0, rgb(blend(CI[3], BRS[1], 0.25))], [0.25, rgb(CI[3])], [0.6, rgb(CI[2])], [1, rgb(CI[0])]]);
  g.beginPath();
  g.roundRect(x0, 0, x1 - x0, th, [3, 3, 14, 14]);
  g.fill();
  crest(g, x0, x1, 0, 3.5, CI, 61, 0.5);
  for (const yy of [11, 27]) {
    g.fillStyle = rgb(BRS[1]);
    g.fillRect(x0, yy, x1 - x0, 3.4);
    g.fillStyle = 'rgba(255,230,170,.35)';
    g.fillRect(x0, yy, x1 - x0, 0.8);
    rivets(g, x0, x1, yy + 1.7, 7, 0.4);
  }
  ell(g, rgb(ST[0]), x0 + 26, 19.4, 5.2, 5.2);
  ell(g, '#d8cfb8', x0 + 26, 19, 4, 4);
  seg(g, '#3a1a10', 1, [[x0 + 26, 19], [x0 + 28.4, 16.6]]);
}
// The crane cab: its roof plate, a body of riveted steel with three dark windows, a lamp lit inside.
function cabFront(g, x0, x1) {
  const th = 52;
  WB.steelFront(g, x0, x1);
  plateWall(g, x0, x1, 17, th, PLATE, 71, 46);
  for (let k = 0; k < 3; k++) {
    const wx = x0 + 14 + k * ((x1 - x0 - 28) / 3);
    const ww = (x1 - x0 - 28) / 3 - 8;
    g.fillStyle = rgb(ST[0]);
    g.fillRect(wx - 2, 21, ww + 4, 22);
    g.fillStyle = vgrad(g, 23, 41, [[0, '#2a2a2c'], [1, '#121214']]);
    g.fillRect(wx, 23, ww, 18);
    g.fillStyle = 'rgba(255,214,150,.18)';
    g.fillRect(wx + 2, 33, ww - 4, 8);
    seg(g, 'rgba(255,255,255,.12)', 1, [[wx + 3, 39], [wx + 9, 25]]);
  }
  g.fillStyle = rgb(ST[0]);
  g.fillRect(x0, th - 3, x1 - x0, 3);
}
// His parts crates (Dec 7, redone: they read flat): one crate a piece, framed in battens that catch the light on their top and left and
// fall to shade on their right and foot, slats with a gap of dark between, a braced diagonal, one stencil, nail heads at the corners.
function crateBody(g, x0, x1, th, stencil, brace = true) {
  const B = 7;
  g.fillStyle = rgb(blend(OAK[0], OAK[1], 0.5));
  g.fillRect(x0, 0, x1 - x0, th);
  const n = 6;
  const sh = (th - 2 * B) / n;
  for (let k = 0; k < n; k++) {
    const y = B + k * sh;
    g.fillStyle = vgrad(g, y, y + sh, [[0, rgb(blend(OAK[2], OAK[3], 0.35 + h2(x0 + k, 3) * 0.3))], [0.18, rgb(OAK[2])], [1, rgb(blend(OAK[1], OAK[2], 0.55))]]);
    g.fillRect(x0 + B, y + 0.6, x1 - x0 - 2 * B, sh - 1.6);
  }
  // The brace, bottom left to top right, its upper edge lit (fronts only: squeezed onto a side it breaks into specks).
  const bx0 = x0 + B;
  const bx1 = x1 - B;
  if (brace) {
    seg(g, rgb(OAK[0]), 9, [[bx0, th - B - 2], [bx1, B + 2]]);
    seg(g, rgb(blend(OAK[2], OAK[3], 0.3)), 6.4, [[bx0 + 1, th - B - 3], [bx1 - 1, B + 1]]);
    seg(g, 'rgba(255,236,200,.22)', 1.2, [[bx0 + 2, th - B - 6], [bx1 - 2, B - 2]]);
  }
  if (stencil) {
    g.fillStyle = 'rgba(28,16,8,.5)';
    g.font = 'bold 10px Sora, sans-serif';
    // Up in the corner the brace leaves free (at its foot the brace cut through the letters).
    g.fillText(stencil, x0 + B + 4, B + 14);
  }
  // The frame: a lit top and left batten, a shaded right and foot.
  const bat = (x, y, w, h, lit) => {
    g.fillStyle = lit ? vgrad(g, y, y + h, [[0, rgb(OAK[3])], [1, rgb(OAK[2])]]) : vgrad(g, y, y + h, [[0, rgb(OAK[1])], [1, rgb(OAK[0])]]);
    g.fillRect(x, y, w, h);
  };
  bat(x0, 0, x1 - x0, B, true);
  bat(x0, th - B, x1 - x0, B, false);
  bat(x0, 0, B, th, true);
  bat(x1 - B, 0, B, th, false);
  g.fillStyle = 'rgba(255,240,214,.3)';
  g.fillRect(x0, 0, x1 - x0, 1);
  g.fillRect(x0, 0, 1, th);
  g.fillStyle = 'rgba(12,6,2,.45)';
  g.fillRect(x0 + B, B, x1 - x0 - 2 * B, 1.4);
  g.fillRect(x1 - B, 0, 1, th);
  for (const x of [x0 + 3.5, x1 - 3.5]) for (const y of [3.5, th - 3.5]) {
    ell(g, 'rgba(10,6,2,.5)', x + 0.4, y + 0.4, 1.3, 1.2);
    ell(g, rgb(ST[3]), x, y, 1.1, 1);
  }
  g.fillStyle = vgrad(g, th - 16, th, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.3)']]);
  g.fillRect(x0, th - 16, x1 - x0, 16);
}
function crateFront(g, x0, x1) {
  crateBody(g, x0, x1, 75, h2(x0, 5) > 0.5 ? 'W-7' : 'W-2');
}
// Its side: the same crate turned, no stencil (a front carried round would mirror the letters).
function crateSide(g, x0, x1) {
  crateBody(g, x0, x1, 75, null, false);
}
// Its lid: battens round the edge, three boards across, nail heads at the corners, lit from the front.
function crateTop(pl) {
  return WB.tex(pl.x - 3, -DZ, pl.w + 6, 2 * DZ, (g) => {
    const x0 = pl.x - 3;
    const x1 = pl.x + pl.w + 3;
    g.fillStyle = rgb(OAK[1]);
    g.fillRect(x0, -DZ, x1 - x0, 2 * DZ);
    const n = 3;
    const bw = (2 * DZ - 10) / n;
    for (let k = 0; k < n; k++) {
      const z = -DZ + 5 + k * bw;
      g.fillStyle = vgrad(g, z, z + bw, [[0, rgb(blend(OAK[2], OAK[3], 0.5))], [1, rgb(OAK[2])]]);
      g.fillRect(x0 + 6, z + 0.5, x1 - x0 - 12, bw - 1);
    }
    g.fillStyle = vgrad(g, -DZ, -DZ + 5, [[0, rgb(OAK[2])], [1, rgb(OAK[1])]]);
    g.fillRect(x0, DZ - 5, x1 - x0, 5);
    g.fillStyle = rgb(OAK[3]);
    g.fillRect(x0, -DZ, x1 - x0, 5);
    g.fillRect(x0, -DZ, 6, 2 * DZ);
    g.fillStyle = rgb(blend(OAK[1], OAK[2], 0.5));
    g.fillRect(x1 - 6, -DZ, 6, 2 * DZ);
    g.fillStyle = 'rgba(255,244,222,.35)';
    g.fillRect(x0, -DZ, x1 - x0, 1);
    for (const x of [x0 + 3, x1 - 3]) for (const z of [-DZ + 2.5, DZ - 2.5]) ell(g, rgb(ST[3]), x, z, 1.1, 0.9);
    g.fillStyle = vgrad(g, -DZ, DZ, [[0, 'rgba(255,240,214,.08)'], [1, 'rgba(0,0,0,.3)']]);
    g.fillRect(x0, -DZ, x1 - x0, 2 * DZ);
  }, 3);
}
// The bottles' cradle: a grated cap plate, five tall cylinders standing to the floor, brass valves, a chain across them.
function bottlesFront(g, x0, x1) {
  const th = FLOOR.y - 345;
  g.fillStyle = rgb(ST[0]);
  g.fillRect(x0, 4, x1 - x0, th - 4);
  const n = 5;
  const w = (x1 - x0) / n;
  for (let k = 0; k < n; k++) {
    const cx = x0 + w * (k + 0.5);
    const col = k % 2 ? [92, 40, 30] : [50, 62, 56];
    g.fillStyle = hgrad(g, cx - w / 2 + 1, cx + w / 2 - 1, [[0, rgb(blend(col, [0, 0, 0], 0.5))], [0.35, rgb(blend(col, [255, 240, 210], 0.25))], [0.7, rgb(col)], [1, rgb(blend(col, [0, 0, 0], 0.6))]]);
    g.beginPath();
    g.roundRect(cx - w / 2 + 1.5, 10, w - 3, th - 10, [6, 6, 1, 1]);
    g.fill();
    g.fillStyle = rgb(BRS[2]);
    g.fillRect(cx - 2.5, 5, 5, 6);
    g.fillStyle = rgb(BRS[3]);
    g.fillRect(cx - 2.5, 5, 1.4, 6);
  }
  seg(g, rgb(ST[3]), 1.4, [[x0, 30], [x1, 32]]);
  g.fillStyle = vgrad(g, 0, 4, [[0, rgb(ST[4])], [1, rgb(ST[2])]]);
  g.fillRect(x0 - 2, 0, x1 - x0 + 4, 4);
  for (let x = x0; x < x1; x += 5) g.fillRect(x, 0, 1, 4);
}
// The spare hand's stand: the palm's thick plate, its knuckle line, then a riveted post down to the floor.
function handFront(g, x0, x1) {
  const th = FLOOR.y - 345;
  const mid = (x0 + x1) / 2;
  g.fillStyle = hgrad(g, mid - 12, mid + 12, [[0, rgb(ST[0])], [0.35, rgb(ST[3])], [1, rgb(ST[0])]]);
  g.fillRect(mid - 12, 18, 24, th - 18);
  rivets(g, mid - 10, mid + 10, 40, 8, 0.3);
  g.fillStyle = vgrad(g, th - 8, th, [[0, rgb(ST[2])], [1, rgb(ST[0])]]);
  g.fillRect(mid - 24, th - 8, 48, 8);
  g.fillStyle = vgrad(g, 0, 18, [[0, rgb(blend(BRS[1], ST[3], 0.5))], [0.3, rgb(ST[3])], [1, rgb(ST[1])]]);
  g.beginPath();
  g.roundRect(x0, 0, x1 - x0, 18, [2, 2, 8, 8]);
  g.fill();
  crest(g, x0, x1, 0, 3.5, ST, 91, 0.6);
  // Its knuckle line: four domed bolt heads (they read as holes when they were dark).
  for (let k = 0; k < 4; k++) {
    const bx = x0 + 16 + k * ((x1 - x0 - 32) / 3);
    ell(g, rgb(ST[0]), bx + 0.6, 11.6, 4.4, 3.6);
    ell(g, rgb(ST[3]), bx, 11, 3.6, 2.9);
    ell(g, 'rgba(255,240,214,.4)', bx - 1.2, 10, 1.3, 0.9);
  }
}
// The scaffold and loft decks: tread plate's edge and stringer (the Workbench's catwalks).
const steel = (g, x0, x1) => WB.steelFront(g, x0, x1);

// Each piece: its front painter, its depth under the top, and its top.
const KIND = {
  floor: { front: floorFront, th: LAVA_Y + 40 - FLOOR.y, top: 'steel' },
  rack: { front: rackFront, th: 18, top: 'oak' },
  plank: { front: plankFront, th: 14, top: 'oak' },
  foot: { front: footFront, th: 26, top: 'iron' },
  scaffold: { front: steel, th: 17, top: 'steel' },
  boiler: { front: boilerFront, th: 40, top: 'iron' },
  cab: { front: cabFront, th: 52, top: 'steel' },
  crates: { front: crateFront, side: crateSide, th: 75, top: 'crate' },
  loft: { front: steel, th: 17, top: 'steel' },
  bottles: { front: bottlesFront, th: FLOOR.y - 345, top: 'grate' },
  hand: { front: handFront, th: FLOOR.y - 345, top: 'iron' },
};
const thOf = (pl) => KIND[pl.k].th;

// ---------- Tops, flat in (x, z) ----------
function ironTop(pl, seed) {
  return WB.tex(pl.x - 4, -DZ, pl.w + 8, 2 * DZ, (g) => {
    const { x, w } = pl;
    g.fillStyle = vgrad(g, -DZ, DZ, [[0, rgb(CI[3])], [1, rgb(CI[2])]]);
    g.fillRect(x - 4, -DZ, w + 8, 2 * DZ);
    const r = seeded(seed);
    for (let k = 0; k < 7; k++) ell(g, 'rgba(10,9,8,.25)', x + r() * w, -DZ + r() * 2 * DZ, 6 + r() * 14, 1.4);
    g.fillStyle = 'rgba(255,240,214,.2)';
    g.fillRect(x - 4, -DZ, w + 8, 1.2);
    g.fillStyle = vgrad(g, -DZ, DZ, [[0, 'rgba(255,240,214,.1)'], [1, 'rgba(0,0,0,.35)']]);
    g.fillRect(x - 4, -DZ, w + 8, 2 * DZ);
  }, 3);
}
function grateTop(pl) {
  return WB.tex(pl.x - 4, -DZ, pl.w + 8, 2 * DZ, (g) => {
    const { x, w } = pl;
    g.fillStyle = rgb(ST[0]);
    g.fillRect(x - 4, -DZ, w + 8, 2 * DZ);
    g.fillStyle = rgb(ST[3]);
    for (let px = x - 2; px < x + w + 4; px += 5) g.fillRect(px, -DZ, 1.4, 2 * DZ);
    for (let z = -DZ + 2; z < DZ; z += 6) g.fillRect(x - 4, z, w + 8, 1.2);
    // The bottles' brass caps showing through the grate.
    for (let k = 0; k < 5; k++) ell(g, 'rgba(206,160,80,.5)', x + (w / 5) * (k + 0.5), 0, 4, 3);
    g.fillStyle = vgrad(g, -DZ, DZ, [[0, 'rgba(255,240,214,.12)'], [1, 'rgba(0,0,0,.4)']]);
    g.fillRect(x - 4, -DZ, w + 8, 2 * DZ);
  }, 3);
}
// The bay floor's top: tread plate, worn bright down the middle, his chalk marks and an oil stain by the cradle, slack cables across.
function floorTop(pl) {
  const t = WB.steelTop(pl, 401);
  const g = t.getContext('2d');
  g.save();
  g.scale(t.width / t.wu, t.height / t.hv);
  g.translate(-t.u0, -t.v0);
  const r = seeded(433);
  for (let k = 0; k < 9; k++) {
    const x = pl.x + 60 + r() * (pl.w - 120);
    g.fillStyle = `rgba(14,12,10,${(0.18 + r() * 0.2).toFixed(2)})`;
    g.beginPath();
    g.ellipse(x, DZ - 6 - r() * 10, 18 + r() * 40, 2 + r() * 3, 0, 0, TAU);
    g.fill();
  }
  // Chalk: his measurements and arrows, round the cradle in the middle.
  g.strokeStyle = 'rgba(230,226,214,.35)';
  g.lineWidth = 0.8;
  for (let k = 0; k < 6; k++) {
    const x = 990 + r() * 170;
    g.beginPath();
    g.moveTo(x, -6 + r() * 6);
    g.lineTo(x + 16 + r() * 30, -4 + r() * 8);
    g.stroke();
  }
  g.strokeRect(1028, -9, 100, 14);
  // Slack cables over the deck from the cradle, toward the wall.
  for (const [a, b, z] of [[985, 1060, 6], [1100, 1175, 9], [1290, 1420, 3]]) {
    g.strokeStyle = '#0d0d0f';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(a, z);
    g.bezierCurveTo(a + 40, z - 7, b - 50, z + 8, b, z + 2);
    g.stroke();
    g.strokeStyle = 'rgba(200,200,200,.12)';
    g.lineWidth = 0.7;
    g.stroke();
  }
  g.restore();
  return t;
}
function topOf(pl) {
  const kind = KIND[pl.k].top;
  if (pl.k === 'floor') return floorTop(pl);
  if (kind === 'steel') return WB.steelTop(pl, 500 + pl.x);
  if (kind === 'oak') return WB.oakTop(pl, 600 + pl.x, pl.x + pl.w / 2, pl.k === 'rack');
  if (kind === 'grate') return grateTop(pl);
  if (kind === 'crate') return crateTop(pl);
  return ironTop(pl, 700 + pl.x);
}

// ---------- The baked pieces, per quality ----------
let PIECES = null;
let PQ = 0;
function piecesFor(q) {
  if (PIECES && PQ === q) return PIECES;
  PQ = q;
  const k = Math.min(3, q * 1.5);
  PIECES = PL.map((pl) => {
    const kind = KIND[pl.k];
    const th = thOf(pl);
    const o = kind.top === 'oak' || kind.top === 'crate' ? 3 : 0;
    const x0 = pl.x - o;
    const x1 = pl.x + pl.w + o;
    const front = WB.tex(x0, 0, x1 - x0, th, (g) => kind.front(g, x0, x1), k);
    return {
      pl,
      th,
      x0,
      x1,
      front,
      top: topOf(pl),
      ends: [endTex(x0, -1, 0, th, kind.side ?? kind.front, k), endTex(x1, 1, 0, th, kind.side ?? kind.front, k)],
      crack: null,
      hot: null,
    };
  });
  return PIECES;
}
// Cracks across a struck plank's front and top: a few jagged dark lines from the point it was hit, splinters lit on one side.
function crackTex(p) {
  return WB.tex(p.x0, -DZ, p.x1 - p.x0, 2 * DZ + p.th + DZ, (g) => {
    const r = seeded(p.pl.x * 3 + 1);
    const cx = p.x0 + (p.x1 - p.x0) * (0.3 + r() * 0.4);
    for (let k = 0; k < 5; k++) {
      let x = cx + (r() - 0.5) * 10;
      let y = -DZ + r() * 4;
      g.beginPath();
      g.moveTo(x, y);
      const dir = r() < 0.5 ? -1 : 1;
      for (let s = 0; s < 6; s++) {
        x += dir * (3 + r() * 9);
        y += 3 + r() * 7;
        g.lineTo(x, y);
      }
      g.strokeStyle = 'rgba(10,6,3,.85)';
      g.lineWidth = 1.4;
      g.stroke();
      g.strokeStyle = 'rgba(255,226,180,.3)';
      g.lineWidth = 0.6;
      g.stroke();
    }
  }, 2);
}
// A hot piece's glow (Furnace Floor): its front and top tinted white-gold to orange, baked once, faded in with alpha.
function hotTex(p) {
  const c = canvas(p.front.width, p.front.height);
  const g = c.getContext('2d');
  g.drawImage(p.front, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = vgrad(g, 0, c.height, [[0, 'rgba(255,248,220,.95)'], [0.12, 'rgba(255,200,90,.85)'], [0.5, 'rgba(255,120,30,.6)'], [1, 'rgba(160,40,10,.35)']]);
  g.fillRect(0, 0, c.width, c.height);
  Object.assign(c, { u0: p.front.u0, v0: p.front.v0, wu: p.front.wu, hv: p.front.hv });
  const t = canvas(p.top.width, p.top.height);
  const h = t.getContext('2d');
  h.drawImage(p.top, 0, 0);
  h.globalCompositeOperation = 'source-atop';
  h.fillStyle = 'rgba(255,214,120,.8)';
  h.fillRect(0, 0, t.width, t.height);
  Object.assign(t, { u0: p.top.u0, v0: p.top.v0, wu: p.top.wu, hv: p.top.hv });
  return { front: c, top: t };
}

// ---------- The flat back of the hall (baked once per quality, drawn on its plane) ----------
function bakeBack(q) {
  const k = Math.min(2, q * 0.8);
  const [bx, by, bw, bh] = BOX;
  const c = canvas(Math.ceil(bw * k), Math.ceil(bh * k));
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-bx, -by);
  // The roof: trusses and purlins fading up into the dark.
  // Dec 7 (/rate: it read as a black strip): the roof's underside a step lighter, the trusses' chords lit along their lower face.
  g.fillStyle = vgrad(g, by, 40, [[0, '#08080a'], [0.6, '#17181c'], [1, '#23242a']]);
  g.fillRect(bx, by, bw, 40 - by);
  for (let x = bx + 40; x < bx + bw; x += 300) {
    for (const [a, b] of [[[x, -80], [x + 150, -250]], [[x + 150, -250], [x + 300, -80]], [[x, -80], [x + 300, -80]]]) {
      seg(g, rgb(ST[0]), 7, [a, b]);
      seg(g, rgb(ST[2]), 3, [a, b]);
      seg(g, 'rgba(255,236,206,.1)', 1, [[a[0], a[1] + 2.5], [b[0], b[1] + 2.5]]);
    }
    for (let k2 = 1; k2 < 5; k2++) seg(g, rgb(ST[0], 0.9), 2.4, [[x + k2 * 60, -80], [x + (k2 < 3 ? k2 * 60 : 300 - (5 - k2) * 60), -80 - (k2 < 3 ? k2 : 5 - k2) * 56]]);
  }
  // The back wall's plates, under a band of high windows on the night.
  plateWall(g, bx, bx + bw, -80, FLOOR.y + 4, PLATE, 821, 120);
  // Down past the floor into the pit (docs/2.5d.md rule 12: a hole's back wall runs to the bottom): the wall's footing, sooted dark,
  // seen through the holes, lit from below by the metal.
  const pitTop = FLOOR.y - 14;
  const pitBot = LAVA_Y + 110;
  plateWall(g, bx, bx + bw, pitTop, pitBot, [[14, 13, 13], [30, 27, 26], [40, 36, 34], [62, 54, 48], [96, 84, 72]], 841, 70);
  g.fillStyle = vgrad(g, pitTop, pitBot, [[0, 'rgba(6,5,5,.75)'], [0.45, 'rgba(10,6,4,.45)'], [0.8, 'rgba(120,50,14,.35)'], [1, 'rgba(255,140,50,.55)']]);
  g.fillRect(bx, pitTop, bw, pitBot - pitTop);
  // Slag runs down the footing, frozen.
  for (let x = bx + 20; x < bx + bw; x += 70 + h2(x, 3) * 110) {
    const l = 20 + h2(x, 5) * 50;
    g.fillStyle = vgrad(g, pitTop, pitTop + l, [[0, 'rgba(20,14,10,.8)'], [1, 'rgba(20,14,10,0)']]);
    g.fillRect(x, pitTop, 4 + h2(x, 7) * 4, l);
  }
  g.fillStyle = vgrad(g, -80, 120, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(bx, -80, bw, 200);
  // The windows (Dec 7, /rate: they repeated evenly): each its own width and gap, a column in every gap.
  const cols = [];
  for (let x = bx + 60, n = 0; x < bx + bw - 120; n++) {
    const wx = x;
    const ww = 110 + Math.round(h2(n, 21) * 4) * 20;
    x += ww + 60 + h2(n, 23) * 70;
    cols.push((wx + ww + x) / 2);
    g.fillStyle = rgb(ST[0]);
    g.fillRect(wx - 5, 4, ww + 10, 64);
    g.fillStyle = vgrad(g, 8, 64, [[0, '#0c1630'], [1, '#1b2a4a']]);
    g.fillRect(wx, 8, ww, 56);
    // Panes, a few broken dark, stars and a thin cloud through them.
    for (let s = 0; s < 6; s++) {
      g.fillStyle = 'rgba(230,226,214,.5)';
      g.fillRect(wx + h2(x, s) * ww, 10 + h2(x, s + 9) * 40, 1.2, 1.2);
    }
    g.fillStyle = 'rgba(160,176,210,.12)';
    g.fillRect(wx, 40, ww, 6);
    for (let m = 1; m < 5; m++) g.fillRect(wx + (ww / 5) * m - 1, 8, 2.4, 56);
    g.fillStyle = rgb(ST[0]);
    for (let m = 1; m < 5; m++) g.fillRect(wx + (ww / 5) * m - 1, 8, 2.4, 56);
    g.fillRect(wx, 34, ww, 2.4);
    if (h2(x, 3) < 0.3) {
      g.fillStyle = '#060708';
      g.fillRect(wx + (ww / 5) * 2 + 1.4, 36.4, ww / 5 - 2.4, 27.6);
    }
    g.fillStyle = 'rgba(255,255,255,.06)';
    g.fillRect(wx, 8, ww, 2);
  }
  // Columns between the windows, down to the floor.
  for (const x of cols) hColumn(g, x, -80, FLOOR.y + 4);
  // Pipes and cables along the wall.
  pipeRun(g, bx, bx + bw, 150, 6, [70, 64, 58], 831);
  pipeRun(g, bx, bx + bw, 176, 4, [96, 60, 40], 833);
  cableRun(g, bx, bx + bw, 196, 3, 835);
  // The crane rails along the top of the wall.
  g.fillStyle = vgrad(g, RUN_Y, RUN_Y + 20, [[0, rgb(ST[3])], [0.2, rgb(ST[2])], [1, rgb(ST[0])]]);
  g.fillRect(bx, RUN_Y, bw, 20);
  rivets(g, bx, bx + bw, RUN_Y + 10, 16);
  // The vent Area 18 brings you in by, high on the left: its grille gone, the duct's mouth dark.
  ventMouth(g, 236, 96);
  // His blueprint of the mech, pinned big over the loft, lit by its own lamp.
  blueprint(g, 1252, 112, 220, 112);
  // The shutter out (Area 20's way on) in the right end of the wall.
  shutter(g, 1500, FLOOR.y);
  // Tools hung on the walls by the racks.
  for (const [x0, x1] of [[0, 150], [BAY_W - 150, BAY_W]]) toolBoard(g, x0, x1);
  // The cradle in the middle of the floor where she was docked: clamp arms, the oil stain under it (on the floor top), the plugs.
  cradle(g, 1078, FLOOR.y);
  // Cut Two's alcove out of the wall: it's drawn on its own planes, further back.
  g.clearRect(ALC.x0, -80, ALC.x1 - ALC.x0, FLOOR.y + 10 + 80);
  return { c, k };
}
function ventMouth(g, x, y) {
  g.fillStyle = rgb(ST[2]);
  g.beginPath();
  g.roundRect(x - 40, y - 26, 80, 52, 4);
  g.fill();
  rivets(g, x - 36, x + 36, y - 22, 9, 0.35);
  rivets(g, x - 36, x + 36, y + 22, 9, 0.35);
  g.fillStyle = vgrad(g, y - 18, y + 18, [[0, '#020203'], [1, '#0b0b0d']]);
  g.fillRect(x - 32, y - 18, 64, 36);
  // The grille, torn off, hanging by one corner.
  g.save();
  g.translate(x + 30, y + 18);
  g.rotate(0.5);
  g.strokeStyle = rgb(ST[3]);
  g.lineWidth = 1.6;
  g.strokeRect(-2, 0, 30, 24);
  for (let k = 1; k < 6; k++) seg(g, rgb(ST[3]), 1, [[-2 + k * 5, 0], [-2 + k * 5, 24]]);
  g.restore();
}
function blueprint(g, x, y, w, h) {
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(x + 4, y + 5, w, h);
  g.fillStyle = vgrad(g, y, y + h, [[0, '#1d3556'], [1, '#162a46']]);
  g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(214,226,240,.5)';
  g.lineWidth = 0.8;
  for (let gx = x + 10; gx < x + w; gx += 20) seg(g, 'rgba(214,226,240,.08)', 0.6, [[gx, y], [gx, y + h]]);
  for (let gy = y + 10; gy < y + h; gy += 20) seg(g, 'rgba(214,226,240,.08)', 0.6, [[x, gy], [x + w, gy]]);
  // The mech in plan, side on: the dome, the barrel chest, the gun arm, the disc arm, the legs.
  const cx = x + w * 0.42;
  const cy = y + h * 0.5;
  g.beginPath();
  g.arc(cx, cy - 34, 10, Math.PI, 0);
  g.rect(cx - 22, cy - 34, 44, 40);
  g.moveTo(cx - 14, cy + 6);
  g.lineTo(cx - 18, cy + 44);
  g.moveTo(cx + 14, cy + 6);
  g.lineTo(cx + 18, cy + 44);
  g.moveTo(cx + 22, cy - 22);
  g.lineTo(cx + 58, cy - 18);
  g.rect(cx + 58, cy - 24, 22, 10);
  g.moveTo(cx - 22, cy - 22);
  g.lineTo(cx - 44, cy - 4);
  g.stroke();
  g.beginPath();
  g.arc(cx - 52, cy + 4, 13, 0, TAU);
  g.stroke();
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU;
    seg(g, 'rgba(214,226,240,.5)', 0.8, [[cx - 52 + Math.cos(a) * 13, cy + 4 + Math.sin(a) * 13], [cx - 52 + Math.cos(a) * 16, cy + 4 + Math.sin(a) * 16]]);
  }
  // Dimension lines and his notes, as strokes, not words.
  seg(g, 'rgba(214,226,240,.35)', 0.6, [[x + w * 0.78, y + 14], [x + w * 0.78, y + h - 14]]);
  for (let k = 0; k < 7; k++) seg(g, 'rgba(214,226,240,.3)', 0.8, [[x + w * 0.82, y + 18 + k * 12], [x + w * 0.82 + 10 + h2(k, 5) * 24, y + 18 + k * 12]]);
  for (const [px, py] of [[x + 3, y + 3], [x + w - 3, y + 3], [x + 3, y + h - 3], [x + w - 3, y + h - 3]]) ell(g, rgb(BRS[2]), px, py, 2, 2);
}
// The shutter (Dec 7, redone: it read flat): set back in a steel frame, the jambs lit on one face and dark on the other, the lintel's
// shadow across the top slats, each slat a rounded fold with its lip lit.
function shutter(g, x, foot) {
  const w = 110;
  const h = 120;
  const J = 10;
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(x - J + 4, foot - h - 16 + 5, w + 2 * J, h + 16);
  g.fillStyle = rgb(ST[0]);
  g.fillRect(x - J, foot - h - 16, w + 2 * J, h + 16);
  for (let y = foot - h; y < foot; y += 7) {
    g.fillStyle = vgrad(g, y, y + 7, [[0, rgb(ST[4] ?? ST[3])], [0.18, rgb(ST[3])], [0.6, rgb(ST[2])], [1, rgb(ST[0])]]);
    g.fillRect(x, y, w, 6.6);
  }
  g.fillStyle = vgrad(g, foot - h, foot - h + 30, [[0, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x, foot - h, w, 30);
  // Jambs: the left face lit, the right one in shade, each with its inner edge.
  g.fillStyle = hgrad(g, x - J, x, [[0, rgb(ST[3])], [1, rgb(ST[1])]]);
  g.fillRect(x - J, foot - h - 4, J, h + 4);
  g.fillStyle = hgrad(g, x + w, x + w + J, [[0, rgb(ST[0])], [1, rgb(ST[1])]]);
  g.fillRect(x + w, foot - h - 4, J, h + 4);
  g.fillStyle = vgrad(g, foot - h - 16, foot - h - 2, [[0, rgb(ST[3])], [1, rgb(ST[1])]]);
  g.fillRect(x - J, foot - h - 16, w + 2 * J, 14);
  g.fillStyle = 'rgba(255,240,214,.22)';
  g.fillRect(x - J, foot - h - 16, w + 2 * J, 1.2);
  rivets(g, x - J + 2, x + w + J - 2, foot - h - 9, 10, 0.3);
}
// A pegboard of his tools (Dec 7, redone: it was a flat orange panel): a board standing off the wall on its cleats, its top edge lit,
// its thickness showing on the side toward the middle, its shadow on the wall; peg holes in rows; each tool on a peg with its shadow.
function toolBoard(g, x0, x1) {
  const r = seeded(x0 + 9);
  const L = x0 + 6;
  const R = x1 - 6;
  const T = 210;
  const Bm = 310;
  const side = x0 < BAY_W / 2 ? 1 : -1;
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(L + side * 6, T + 7, R - L, Bm - T);
  g.fillStyle = 'rgba(0,0,0,.2)';
  g.fillRect(L + side * 10, T + 11, R - L, Bm - T);
  g.fillStyle = vgrad(g, T, Bm, [[0, rgb(blend(OAK[1], OAK[2], 0.55))], [1, rgb(blend(OAK[0], OAK[1], 0.5))]]);
  g.fillRect(L, T, R - L, Bm - T);
  g.fillStyle = 'rgba(16,8,3,.5)';
  for (let y = T + 9; y < Bm - 4; y += 10) for (let x = L + 7; x < R - 3; x += 10) g.fillRect(x, y, 1.6, 1.6);
  // Its edges: the top lit, the foot and the far side in shade, the near side's thickness.
  g.fillStyle = rgb(OAK[3]);
  g.fillRect(L, T, R - L, 2.5);
  g.fillStyle = rgb(OAK[0]);
  g.fillRect(L, Bm - 3, R - L, 3);
  const sx = side > 0 ? R : L - 4;
  g.fillStyle = hgrad(g, sx, sx + 4, side > 0 ? [[0, rgb(OAK[1])], [1, rgb(OAK[0])]] : [[0, rgb(OAK[0])], [1, rgb(OAK[1])]]);
  g.fillRect(sx, T + 1, 4, Bm - T);
  for (let k = 0; k < 9; k++) {
    const x = L + 12 + r() * (R - L - 26);
    const y = T + 12 + r() * 40;
    const kind = Math.floor(r() * 3);
    const shade = (f) => {
      g.save();
      g.translate(side * 3, 3);
      g.globalAlpha = 0.35;
      f('#120a04');
      g.restore();
      f(null);
    };
    ell(g, rgb(ST[0]), x, y - 3, 1.6, 1.6);
    if (kind === 0) {
      shade((c) => {
        seg(g, c ?? rgb(ST[3]), 2.6, [[x, y], [x, y + 28]]);
        ell(g, c ?? rgb(ST[3]), x, y + 30, 4.2, 3.2);
      });
      seg(g, 'rgba(255,240,214,.35)', 0.8, [[x - 0.8, y], [x - 0.8, y + 27]]);
    } else if (kind === 1) {
      shade((c) => {
        seg(g, c ?? rgb(OAK[2]), 3.2, [[x, y], [x, y + 22]]);
        g.fillStyle = c ?? rgb(ST[2]);
        g.fillRect(x - 6, y - 2, 12, 6);
      });
      g.fillStyle = 'rgba(255,240,214,.3)';
      g.fillRect(x - 6, y - 2, 12, 1);
    } else {
      shade((c) => {
        g.strokeStyle = c ?? rgb(BRS[1]);
        g.lineWidth = 1.8;
        g.beginPath();
        g.arc(x, y + 8, 7, 0, TAU);
        g.stroke();
      });
    }
  }
}
function cradle(g, x, foot) {
  for (const d of [-1, 1]) {
    const ax = x + d * 46;
    g.fillStyle = hgrad(g, ax - 7, ax + 7, [[0, rgb(ST[0])], [0.4, rgb(ST[3])], [1, rgb(ST[0])]]);
    g.fillRect(ax - 7, foot - 70, 14, 70);
    g.fillStyle = rgb(BRS[1]);
    g.fillRect(ax - 9, foot - 74, 18, 6);
    seg(g, rgb(ST[2]), 6, [[ax, foot - 66], [ax - d * 22, foot - 52]]);
  }
  // The plugs on their panel, the cables gone slack.
  g.fillStyle = rgb(ST[1]);
  g.fillRect(x - 20, foot - 110, 40, 30);
  for (let k = 0; k < 3; k++) ell(g, '#120f0c', x - 11 + k * 11, foot - 95, 4, 4);
  ell(g, '#ffb070', x + 14, foot - 104, 1.4, 1.4);
}

// ---------- Two, his second mech, half built in its alcove ----------
let TWO = null;
function bakeTwo(q) {
  const k = Math.min(2.5, q * 1.25);
  const W2 = 260;
  const H2 = 300;
  const c = canvas(Math.ceil(W2 * k), Math.ceil(H2 * k));
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(W2 / 2, H2 - 4);
  const iron = (a) => rgb(blend(CI[2], CI[3], a));
  // Legs: bare pistons and frames, no plates yet, a boot on one, the other's foot missing (it hangs on the chains in front).
  for (const [d, boot] of [[-1, true], [1, false]]) {
    const hx = d * 30;
    seg(g, rgb(CI[0]), 16, [[hx, -150], [hx + d * 6, -82]]);
    seg(g, iron(0.4), 10, [[hx, -150], [hx + d * 6, -82]]);
    seg(g, rgb(CI[0]), 13, [[hx + d * 6, -82], [hx, -18]]);
    seg(g, iron(0.2), 7, [[hx + d * 6, -82], [hx, -18]]);
    seg(g, rgb(BRS[1]), 3, [[hx - d * 6, -140], [hx - d * 4, -60]]);
    ell(g, rgb(CI[3]), hx + d * 6, -82, 9, 9);
    ell(g, rgb(ST[0]), hx + d * 6, -82, 4, 4);
    if (boot) {
      g.fillStyle = vgrad(g, -22, 0, [[0, rgb(CI[3])], [1, rgb(CI[0])]]);
      g.beginPath();
      g.roundRect(hx - 30, -22, 62, 22, [8, 10, 2, 2]);
      g.fill();
    } else {
      // A jack stand under the empty ankle.
      seg(g, rgb(ST[0]), 6, [[hx - 18, 0], [hx, -18], [hx + 18, 0]]);
    }
  }
  // The pelvis frame and the spine.
  g.fillStyle = rgb(CI[1]);
  g.fillRect(-46, -166, 92, 20);
  rivets(g, -44, 44, -156, 10, 0.3);
  seg(g, rgb(CI[0]), 14, [[0, -166], [0, -232]]);
  // The chest: ribs only, half its plates on, the core's housing empty and dark.
  for (let r = 0; r < 5; r++) {
    const y = -180 - r * 14;
    g.strokeStyle = rgb(CI[0]);
    g.lineWidth = 6;
    g.beginPath();
    g.ellipse(0, y, 44 - r * 1.6, 9, 0, Math.PI * 0.05, Math.PI * 0.95, true);
    g.stroke();
    g.strokeStyle = iron(0.5);
    g.lineWidth = 3;
    g.stroke();
  }
  g.fillStyle = vgrad(g, -246, -196, [[0, rgb(CI[3])], [1, rgb(CI[1])]]);
  g.beginPath();
  g.moveTo(-46, -246);
  g.lineTo(4, -246);
  g.lineTo(-2, -196);
  g.lineTo(-44, -200);
  g.closePath();
  g.fill();
  rivets(g, -42, 0, -240, 8, 0.3);
  ell(g, '#08080a', 0, -212, 15, 15);
  ell(g, rgb(CI[1]), 0, -212, 11, 11);
  // The shoulders: one arm on, hanging slack; the other socket empty, its arm lifted off on the hoist's chain.
  ell(g, rgb(CI[3]), -50, -238, 14, 14);
  seg(g, rgb(CI[0]), 13, [[-52, -232], [-66, -170]]);
  seg(g, iron(0.4), 8, [[-52, -232], [-66, -170]]);
  seg(g, rgb(CI[0]), 11, [[-66, -170], [-62, -116]]);
  g.fillStyle = rgb(CI[2]);
  g.beginPath();
  g.arc(-60, -108, 14, 0, TAU);
  g.fill();
  for (let t = 0; t < 10; t++) {
    const a = (t / 10) * TAU;
    seg(g, rgb(CI[1]), 3, [[-60 + Math.cos(a) * 13, -108 + Math.sin(a) * 13], [-60 + Math.cos(a) * 17, -108 + Math.sin(a) * 17]]);
  }
  ell(g, '#08080a', 50, -238, 10, 10);
  seg(g, '#16130f', 2, [[74, -296], [74, -206]]);
  g.fillStyle = rgb(CI[2]);
  g.fillRect(64, -206, 20, 54);
  g.fillStyle = rgb(CI[0]);
  g.fillRect(66, -152, 16, 10);
  // The head: an empty dome frame, its glass not fitted; two dead eye-lamps.
  g.strokeStyle = rgb(CI[0]);
  g.lineWidth = 5;
  g.beginPath();
  g.arc(-8, -256, 22, Math.PI, 0);
  g.stroke();
  for (const a of [0.25, 0.5, 0.75]) seg(g, rgb(CI[0]), 3, [[-8, -256], [-8 + Math.cos(Math.PI + a * Math.PI) * 22, -256 + Math.sin(Math.PI + a * Math.PI) * 22]]);
  for (const ex of [-18, 2]) {
    ell(g, rgb(ST[0]), ex, -250, 5, 4);
    ell(g, '#3a3226', ex, -250, 3, 2.4);
  }
  // Cables hanging out of the chest, a work light clamped on the spine.
  for (const [a, b] of [[[-20, -200], [-30, -150]], [[14, -196], [26, -138]], [[4, -190], [-4, -120]]]) {
    g.strokeStyle = '#0d0d0f';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(...a);
    g.quadraticCurveTo(a[0] + (b[0] - a[0]) * 0.5 + 8, (a[1] + b[1]) / 2 + 14, ...b);
    g.stroke();
  }
  // The light on him from the left and from the alcove's bulb: a lit rim, the rest dark.
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = hgrad(g, -W2 / 2, W2 / 2, [[0, 'rgba(255,220,170,.18)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
  g.fillRect(-W2 / 2, -H2, W2, H2);
  g.fillStyle = vgrad(g, -H2, 0, [[0, 'rgba(255,214,150,.12)'], [1, 'rgba(0,0,0,.3)']]);
  g.fillRect(-W2 / 2, -H2, W2, H2);
  g.globalCompositeOperation = 'source-over';
  TWO = { c, k, w: W2, h: H2, q };
}
// The alcove: its back wall far back, its two side walls, its floor, Two standing in it under its caged bulb, the scaffold poles round him.
let ALCB = null;
function bakeAlcove(q) {
  const k = Math.min(2, q);
  const x0 = ALC.x0 - 40;
  const w = ALC.x1 - ALC.x0 + 80;
  const y0 = -120;
  const h = FLOOR.y + 20 - y0;
  ALCB = { back: WB.tex(x0, y0, w, h, (g) => {
    plateWall(g, x0, x0 + w, y0, FLOOR.y + 20, PLATE, 851, 70);
    g.fillStyle = vgrad(g, y0, FLOOR.y, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,.25)']]);
    g.fillRect(x0, y0, w, h);
    hColumn(g, ALC.x0 + 30, y0, FLOOR.y);
    hColumn(g, ALC.x1 - 30, y0, FLOOR.y);
  }, k), side: WB.tex(WZ, y0, ALC.z - WZ, h, (g) => {
    plateWall(g, WZ, ALC.z, y0, FLOOR.y + 20, PLATE, 857, 40);
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(WZ, y0, ALC.z - WZ, h);
  }, k), floor: WB.tex(ALC.x0, WZ, ALC.x1 - ALC.x0, ALC.z - WZ, (g) => {
    g.fillStyle = rgb(blend(ST[2], ST[3], 0.4));
    g.fillRect(ALC.x0, WZ, ALC.x1 - ALC.x0, ALC.z - WZ);
    for (let x = ALC.x0; x < ALC.x1; x += 40) seg(g, rgb(ST[0], 0.6), 1, [[x, WZ], [x, ALC.z]]);
    ell(g, 'rgba(10,8,6,.5)', TWO_X, (WZ + ALC.z) / 2, 80, 12);
  }, k), q };
}
function drawAlcove(g, vx, dim) {
  const a = ALCB;
  const pw = a.back;
  onPlane(g, vx, ALC.z, () => g.drawImage(pw, pw.u0, pw.v0, pw.wu, pw.hv));
  // Its floor, back to the wall's foot.
  const f = a.floor;
  const N = 16;
  for (let j = 0; j < N; j++) {
    const za = f.v0 + (f.hv * (N - 1 - j)) / N + f.hv / N;
    const zb = f.v0 + (f.hv * (N - 1 - j)) / N;
    const s = sOf((za + zb) / 2);
    const ya = VY + (FLOOR.y - VY) * sOf(za);
    const yb = VY + (FLOOR.y - VY) * sOf(zb);
    g.drawImage(f, 0, (f.height * (N - 1 - j)) / N, f.width, f.height / N, vx + (f.u0 - vx) * s, Math.min(ya, yb) - 0.3, f.wu * s, Math.abs(yb - ya) + 0.6);
  }
  // The side walls, the ones facing the middle.
  if (vx > ALC.x0) layEnd(g, vx, a.side, ALC.x0, 24);
  if (vx < ALC.x1) layEnd(g, vx, a.side, ALC.x1, 24);
  // Two, standing on the alcove's floor.
  onPlane(g, vx, TWO_Z, () => {
    g.globalAlpha = dim;
    g.drawImage(TWO.c, TWO_X - TWO.w / 2, FLOOR.y + 4 - TWO.h, TWO.w, TWO.h);
    g.globalAlpha = 1;
  });
  // Scaffold poles round him, from the floor to the crane rails, and the caged bulb.
  for (const [x, z] of [[ALC.x0 + 48, 30], [ALC.x1 - 42, 30], [ALC.x0 + 48, 78], [ALC.x1 - 42, 78]]) {
    const [ax, ay] = pr(vx, x, -60, z);
    const [, by] = pr(vx, x, FLOOR.y, z);
    g.fillStyle = rgb(ST[1]);
    g.fillRect(ax - 2.2, ay, 4.4, by - ay);
    g.fillStyle = 'rgba(200,206,210,.16)';
    g.fillRect(ax - 2.2, ay, 1, by - ay);
  }
  for (const y of [40, 170]) {
    const [ax, ay] = pr(vx, ALC.x0 + 48, y, 30);
    const [bx] = pr(vx, ALC.x1 - 42, y, 30);
    g.fillStyle = rgb(ST[1]);
    g.fillRect(ax, ay - 2, bx - ax, 4);
  }
  const [lx, ly] = pr(vx, TWO_LAMP[0], TWO_LAMP[1], 40);
  ell(g, '#2c261e', lx, ly, 7, 8);
  ell(g, '#ffe2ae', lx, ly + 1, 4.6, 5.6);
}

// Two awake: its eyes lit, its chest building to the shot, its one arm swinging down over the scaffold deck and across it.
function twoAwake(g, vx) {
  const { arm, shot, t } = TWOS;
  const at = (x, y) => pr(vx, x, y, TWO_Z);
  const k = TWO.w / 260;
  for (const ex of [-18, 2]) {
    const [x, y] = at(TWO_X + ex * k, FLOOR.y + 4 - 4 - 250 * k);
    ell(g, '#fff1c8', x, y, 3.4, 2.8);
    ell(g, '#ffffff', x - 0.6, y - 0.5, 1.4, 1.1);
  }
  const charge = Math.max(0, Math.min(1, (t - shot.at + 40) / 40));
  if (t < shot.at + 30) {
    const [cx, cy] = at(TWO_X, FLOOR.y - 208 * k);
    ell(g, `rgba(255,214,140,${(0.3 + 0.7 * charge).toFixed(2)})`, cx, cy, 9, 9);
    ell(g, `rgba(255,255,236,${charge.toFixed(2)})`, cx, cy, 5, 5);
  }
  // The arm: up from its shoulder, then down across the deck, in the play's plane so it reads as reaching out over the floor.
  const [sx, sy] = at(TWO_X - 50, FLOOR.y - 236 * k);
  let hx;
  let hy;
  if (t < arm.at) {
    const u = t / arm.at;
    hx = sx - 30 + 20 * u;
    hy = sy - 60 * u;
  } else if (t < arm.at + arm.len) {
    const u = (t - arm.at) / arm.len;
    hx = arm.x0 + (arm.x1 - arm.x0) * u;
    hy = arm.y - 20;
  } else {
    const u = Math.min(1, (t - arm.at - arm.len) / 20);
    hx = arm.x1 - 60 * u;
    hy = arm.y - 20 + 120 * u;
  }
  const ex = (sx + hx) / 2 - 20;
  const ey = Math.min(sy, hy) - 30;
  for (const [w, c] of [[17, rgb(CI[0])], [11, rgb(CI[2])]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(sx, sy);
    g.lineTo(ex, ey);
    g.lineTo(hx, hy);
    g.stroke();
  }
  g.lineCap = 'butt';
  ell(g, rgb(CI[3]), ex, ey, 8, 8);
  g.fillStyle = rgb(CI[1]);
  g.beginPath();
  g.arc(hx, hy, 15, 0, TAU);
  g.fill();
  for (let n = 0; n < 10; n++) {
    const a = (n / 10) * TAU + t * 0.3;
    seg(g, rgb(CI[0]), 3, [[hx + Math.cos(a) * 14, hy + Math.sin(a) * 14], [hx + Math.cos(a) * 19, hy + Math.sin(a) * 19]]);
  }
}

// ---------- Supports, live ----------
// A scaffold pole: a tube with its lit side, a clamp bracket under what it holds, a foot plate where it stands (never a bare line meeting
// the floor), and its little shadow on the floor.
const post = (g, vx, x, y0, y1, z, w = 5) => {
  const [ax, ay] = pr(vx, x, y0, z);
  const [, by] = pr(vx, x, y1, z);
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.beginPath();
  g.ellipse(ax + 2, by, 9, 2.2, 0, 0, TAU);
  g.fill();
  g.fillStyle = rgb(ST[0]);
  g.fillRect(ax - w / 2, ay, w, by - ay);
  g.fillStyle = rgb(ST[2]);
  g.fillRect(ax - w / 2 + 1, ay, w - 2, by - ay);
  g.fillStyle = 'rgba(206,210,214,.28)';
  g.fillRect(ax - w / 2 + 1, ay, 1, by - ay);
  // Bracket: a short collar and two knee braces up to the underside.
  g.fillStyle = rgb(ST[1]);
  g.fillRect(ax - w / 2 - 1.5, ay + 2, w + 3, 5);
  seg(g, rgb(ST[1]), 2.2, [[ax - 1, ay + 18], [ax - 12, ay + 1]]);
  seg(g, rgb(ST[1]), 2.2, [[ax + 1, ay + 18], [ax + 12, ay + 1]]);
  // Foot plate, bolted.
  g.fillStyle = rgb(ST[0]);
  g.fillRect(ax - 7, by - 3.5, 14, 4);
  g.fillStyle = rgb(ST[3]);
  g.fillRect(ax - 7, by - 3.5, 14, 1);
  ell(g, rgb(ST[4], 0.5), ax - 4.5, by - 1.8, 0.9, 0.9);
  ell(g, rgb(ST[4], 0.5), ax + 4.5, by - 1.8, 0.9, 0.9);
};
let CHAIN = null;
function chainStrip() {
  if (CHAIN) return CHAIN;
  CHAIN = canvas(8, 600);
  const g = CHAIN.getContext('2d');
  for (let y = 0, k = 0; y < 600; y += 4.6, k++) {
    if (k % 2 === 0) {
      g.strokeStyle = rgb(ST[0]);
      g.lineWidth = 1.5;
      g.beginPath();
      g.ellipse(4.4, y + 2.4, 1.7, 2.9, 0, 0, TAU);
      g.stroke();
      g.strokeStyle = rgb(ST[3]);
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(4, y + 2, 1.7, 2.9, 0, 0, TAU);
      g.stroke();
    } else {
      g.fillStyle = rgb(ST[2]);
      g.fillRect(3.3, y - 0.4, 1.4, 5.6);
    }
  }
  return CHAIN;
}
const chainAt = (g, vx, x, y0, y1, z) => {
  const s = sOf(z);
  const [ax, ay] = pr(vx, x, y0, z);
  const h = (y1 - y0) * s;
  g.drawImage(chainStrip(), 0, 0, 8, Math.min(600, h / s), ax - 4 * s, ay, 8 * s, h);
};
// What holds each piece up: chains to the crane rails for what hangs, poles to the floor for timber and the loft, the racks' knees to
// their walls. `dy` moves it with a sagging piece; a dropped piece's chains are gone.
function supports(g, vx, p, dy, snapped) {
  const { pl } = p;
  const k = pl.k;
  const ends = [pl.x + 10, pl.x + pl.w - 10];
  if (k === 'foot' || k === 'boiler') {
    if (snapped) return;
    for (const x of ends) chainAt(g, vx, x, RUN_Y + 20, pl.y + 2 + dy, DZ - 4);
  } else if (k === 'cab') {
    for (const x of ends) post(g, vx, x, RUN_Y + 20, pl.y + 2, DZ - 3, 5);
  } else if (k === 'plank' || k === 'loft' || k === 'crates') {
    if (k === 'crates') return;
    const xs = pl.w > 200 ? [pl.x + 12, pl.x + pl.w / 2, pl.x + pl.w - 12] : ends;
    for (const x of xs) {
      // A pole down to whatever is under it; over a hole in the floor, chains up to the crane rails instead (Dec 7, later).
      const under = PL.filter((q) => q !== pl && q.y > pl.y && x > q.x && x < q.x + q.w).reduce((m, q) => Math.min(m, q.y), Infinity);
      if (under < Infinity) post(g, vx, x, pl.y + 6 + dy, under, DZ - 5);
      else if (!snapped) chainAt(g, vx, x, RUN_Y + 20, pl.y + 2 + dy, DZ - 4);
    }
  } else if (k === 'rack') {
    // Bolted to its end wall (Dec 7, later: it floated off it): a riveted plate on the wall, a steel arm out under the shelf to it.
    const west = pl.x < BAY_W / 2;
    const wx = west ? 0 : BAY_W;
    const near = west ? pl.x : pl.x + pl.w;
    const a0 = Math.min(wx, near) - 2;
    const a1 = Math.max(wx, near) + 2;
    g.fillStyle = rgb(ST[0]);
    g.fillRect(a0, pl.y + 1, a1 - a0, 15);
    g.fillStyle = rgb(ST[2]);
    g.fillRect(a0, pl.y + 3, a1 - a0, 10);
    g.fillStyle = 'rgba(206,210,214,.22)';
    g.fillRect(a0, pl.y + 3, a1 - a0, 1.2);
    const px = west ? wx : wx - 10;
    g.fillStyle = rgb(ST[0]);
    g.fillRect(px, pl.y - 14, 10, 64);
    g.fillStyle = rgb(ST[3]);
    g.fillRect(px + (west ? 1 : 7), pl.y - 14, 2, 64);
    for (const yy of [pl.y - 8, pl.y + 20, pl.y + 42]) ell(g, rgb(ST[4], 0.55), px + 5, yy, 1.4, 1.4);
    const wall = west ? pl.x : pl.x + pl.w;
    const [ax, ay] = pr(vx, wall, pl.y + 46, 0);
    const [bx, by] = pr(vx, pl.x + pl.w / 2, pl.y + 16, -DZ + 3);
    seg(g, rgb(ST[0]), 4.4, [[ax, ay], [bx, by]]);
    seg(g, rgb(ST[2]), 2.4, [[ax, ay], [bx, by]]);
  }
}
// Props on top of a piece, at its back: the loft's welding bench and hoses, his toolbox on the scaffold, a crate's crowbar.
function props(g, vx, p, dy) {
  const { pl } = p;
  if (pl.k === 'loft') onPlane(g, vx, DZ - 5, () => {
    const x = pl.x + 210;
    const y = pl.y + dy;
    g.fillStyle = rgb(ST[1]);
    g.fillRect(x - 40, y - 30, 80, 6);
    g.fillRect(x - 36, y - 24, 5, 24);
    g.fillRect(x + 31, y - 24, 5, 24);
    WB.gear(g, x - 10, y - 36, 6, 9, BRS[1]);
    ell(g, rgb(ST[2]), x + 14, y - 34, 7, 4);
    g.strokeStyle = '#141213';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x + 20, y - 30);
    g.bezierCurveTo(x + 50, y - 20, x + 70, y - 4, x + 96, y - 2);
    g.stroke();
  });
  else if (pl.k === 'scaffold') onPlane(g, vx, DZ - 5, () => WB.toolbox(g, pl.x + 200, pl.y + dy));
  else if (pl.k === 'hand') onPlane(g, vx, DZ - 6, () => {
    // The clamp's fingers curled up at the back of the palm, the thumb at its left (Dec 7, redone: they read as dark posts): jointed
    // iron, each finger two pieces bent in over the palm, a brass ring at the knuckle, lit down its left, an ink edge.
    const y = pl.y + dy;
    const finger = (x, h, bend, w) => {
      const kx = x;
      const ky = y - h * 0.55;
      const tx = x + bend;
      const ty = y - h;
      g.lineCap = 'round';
      for (const [col, lw] of [['#101012', w + 3], [rgb(ST[2]), w], [rgb(ST[3]), w * 0.45]]) {
        g.strokeStyle = col;
        g.lineWidth = lw;
        g.beginPath();
        g.moveTo(x, y - 2);
        g.lineTo(kx, ky);
        g.lineTo(tx, ty);
        g.stroke();
      }
      g.lineCap = 'butt';
      // The knuckle: a round steel joint with a brass pin; the tip a hooked claw over the palm.
      ell(g, '#101012', kx, ky, w * 0.66, w * 0.66);
      ell(g, rgb(ST[2]), kx, ky, w * 0.52, w * 0.52);
      ell(g, 'rgba(255,240,214,.22)', kx - w * 0.15, ky - w * 0.15, w * 0.25, w * 0.25);
      ell(g, rgb(BRS[1]), kx, ky, w * 0.16, w * 0.16);
      const d = Math.atan2(ty - ky, tx - kx);
      g.fillStyle = '#101012';
      g.beginPath();
      g.moveTo(tx + Math.cos(d + 1.6) * w * 0.55, ty + Math.sin(d + 1.6) * w * 0.55);
      g.quadraticCurveTo(tx + Math.cos(d) * w * 1.2, ty + Math.sin(d) * w * 1.2 - 2, tx + Math.cos(d) * w * 0.9 + 6, ty + Math.sin(d) * w * 0.9 + 6);
      g.lineTo(tx + Math.cos(d - 1.6) * w * 0.55, ty + Math.sin(d - 1.6) * w * 0.55);
      g.closePath();
      g.fill();
      ell(g, 'rgba(255,240,214,.3)', tx - w * 0.15, ty - 1, w * 0.18, w * 0.12);
    };
    for (const [x, h, bend] of [[pl.x + 64, 36, 9], [pl.x + 82, 42, 10], [pl.x + 100, 34, 8]]) finger(x, h, bend, 11);
    finger(pl.x + 12, 26, 9, 12);
  });
}

// ---------- Live state: the room's breaks and dents, his heat, the lamps' kicks ----------
const BAY = { heat: 0, stage: -1e9, slam: -1e9 };
export const setBayHeatLong = (h) => (BAY.heat = Math.max(0, Math.min(1, h)));
export function bayKickLong(kind, now) {
  if (kind === 'stage') BAY.stage = now;
  else if (kind === 'slam') BAY.slam = now;
}
let BREAKS = new Map();
let DENTS = [];
// From the room's snapshot (campaign.js bayFloors `camp`): which pieces are cracked or going, and the dents.
export function setBayState(by) {
  BREAKS = new Map((by?.p ?? []).map(([i, hits, age]) => [i, { hits, age }]));
  DENTS = by?.d ?? [];
}
// Two on his last life (campaign.js `two`, sim.js `twoWakes`): where its arm and its shot are.
let TWOS = null;
export const setTwo = (two) => (TWOS = two ?? null);
// Out of his window once the mech goes down.
let GREG_OUT = false;
export const setGregOut = (out) => (GREG_OUT = out);
export function resetBay() {
  TWOS = null;
  GREG_OUT = false;
  BREAKS = new Map();
  DENTS = [];
  Object.assign(BAY, { heat: 0, stage: -1e9, slam: -1e9 });
}
const STEP_S = 1 / 30;
// Where a going piece is, `age` steps after it went: it sags on the side that's still held, then drops, turning.
function fallOf(p, age) {
  const sag = 12;
  if (age < sag) return { dy: (age / sag) * 6, rot: (age / sag) * 0.06, gone: false };
  const t = (age - sag) * STEP_S;
  return { dy: 6 + 0.5 * 1400 * t * t, rot: 0.06 + t * (p.pl.x % 2 ? 1.6 : -1.6), gone: false };
}

// ---------- The bake the client keeps (per quality) ----------
export function bakeBay(view, q) {
  bakeTwo(q);
  bakeAlcove(q);
  piecesFor(q);
  return { bay: true, q, back: bakeBack(q) };
}

// ---------- Drawing, every frame, behind everyone ----------
// eye: what the camera shows (world units).
export function drawBay(g, bake, eye, now) {
  const vx = eye.l + eye.w / 2;
  const { c, k } = bake.back;
  const [bx, by] = BOX;
  // Two's alcove first: it's further back, seen through the hole cut in the wall.
  if (eye.l < ALC.x1 + 300 && eye.l + eye.w > ALC.x0 - 300) drawAlcove(g, vx, 1);
  // The back wall on its plane, only the part in view.
  onPlane(g, vx, WZ, () => {
    const s = sOf(WZ);
    const l = Math.max(bx, vx - (vx - eye.l) / s - 40);
    const r = Math.min(bx + BOX[2], vx + (eye.l + eye.w - vx) / s + 40);
    const t = Math.max(by, VY + (eye.t - VY) / s - 40);
    const b = Math.min(by + BOX[3], VY + (eye.t + eye.h - VY) / s + 40);
    if (r > l && b > t) g.drawImage(c, (l - bx) * k, (t - by) * k, (r - l) * k, (b - t) * k, l, t, r - l, b - t);
  });
  if (TWOS && eye.l < ALC.x1 + 300 && eye.l + eye.w > ALC.x0 - 300) twoAwake(g, vx);
  // The end walls' inner faces.
  endWalls(g, vx, eye);
  const P = piecesFor(bake.q);
  // Higher floors first (further back in the drawing), the bay floor last.
  const order = [...P].sort((a, b) => a.pl.y - b.pl.y);
  // Except what stands on another piece (the crates' stack): after it, so its foot covers the lid under it and the stack reads as one.
  for (const p of P) {
    const under = P.find((o) => o !== p && o.pl.y === p.pl.y + p.th && o.pl.x < p.pl.x + p.pl.w && o.pl.x + o.pl.w > p.pl.x);
    if (!under) continue;
    order.splice(order.indexOf(p), 1);
    order.splice(order.indexOf(under) + 1, 0, p);
  }
  for (const p of order) {
    const st = BREAKS.get(p.pl === FLOOR ? -1 : PL.indexOf(p.pl));
    const going = st && st.age >= 0;
    const f = going ? fallOf(p, st.age) : { dy: 0, rot: 0 };
    if (going && f.dy > LAVA_Y + 200 - p.pl.y) continue;
    if (p.x1 + 40 < eye.l - 60 || p.x0 - 40 > eye.l + eye.w + 60) continue;
    piece(g, vx, p, f, st, now);
  }
  dents(g, vx, eye);
  if (!GREG_OUT) gregWatching(g, vx, now);
}
function piece(g, vx, p, f, st, now) {
  const { pl } = p;
  const cx = (p.x0 + p.x1) / 2;
  g.save();
  if (f.rot) {
    const [px, py] = pr(vx, cx, pl.y, 0);
    g.translate(px, py + f.dy);
    g.rotate(f.rot);
    g.translate(-px, -py);
  } else if (f.dy) g.translate(0, f.dy);
  supports(g, vx, p, 0, st && st.age >= 0);
  // The end facing the middle, then the front on its plane, then the top.
  if (vx > p.x1) layEnd(g, vx, p.ends[1], p.x1, 12, pl.y);
  if (vx < p.x0) layEnd(g, vx, p.ends[0], p.x0, 12, pl.y);
  onPlane(g, vx, -DZ, () => g.drawImage(p.front, p.front.u0, pl.y, p.front.wu, p.front.hv));
  layTop(g, vx, p.top, pl.y);
  props(g, vx, p, 0);
  // Cracked: the lines from where it was struck.
  if (st && st.hits && pl.brk === 'wood') {
    p.crack ??= crackTex(p);
    onPlane(g, vx, -DZ, () => g.drawImage(p.crack, p.crack.u0, pl.y - DZ, p.crack.wu, p.crack.hv));
  }
  // Furnace Floor: the iron glowing, faded in.
  if (BAY.heat > 0.01 && pl.hot) {
    p.hot ??= hotTex(p);
    g.globalAlpha = BAY.heat;
    onPlane(g, vx, -DZ, () => g.drawImage(p.hot.front, p.front.u0, pl.y, p.front.wu, p.front.hv));
    layTop(g, vx, p.hot.top, pl.y, 6);
    g.globalAlpha = 1;
  }
  g.restore();
}
// The bay floor's dents (Adrian: a blast leaves a permanent mark): a scorched crater, the plates lifted round its lip.
let DENT = null;
function dentTex() {
  if (DENT) return DENT;
  DENT = WB.tex(-30, -DZ, 60, 2 * DZ, (g) => {
    g.fillStyle = 'rgba(8,6,5,.55)';
    g.beginPath();
    g.ellipse(0, 0, 26, 12, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(30,22,16,.85)';
    g.beginPath();
    g.ellipse(0, 1, 16, 7, 0, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(230,214,190,.35)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(0, -0.5, 17, 7.5, 0, Math.PI * 1.05, Math.PI * 1.95);
    g.stroke();
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU;
      seg(g, 'rgba(10,8,6,.6)', 0.8, [[Math.cos(a) * 15, Math.sin(a) * 6.5], [Math.cos(a) * 27, Math.sin(a) * 12]]);
    }
  }, 3);
  return DENT;
}
function dents(g, vx, eye) {
  if (!DENTS.length) return;
  const t = dentTex();
  for (const [x] of DENTS) {
    if (x < eye.l - 40 || x > eye.l + eye.w + 40) continue;
    t.u0 = x - 30;
    layTop(g, vx, t, FLOOR.y, 6);
  }
}
// The end walls: tall plate faces at the bay's two ends, seen from the middle, the racks bolted to them.
let ENDW = null;
function endWalls(g, vx, eye) {
  ENDW ??= WB.tex(-90, -140, 90 + WZ, LAVA_Y + 60 + 140, (t) => {
    plateWall(t, -90, WZ, -140, LAVA_Y + 60, PLATE, 871, 50);
    t.fillStyle = hgrad(t, -90, WZ, [[0, 'rgba(0,0,0,.15)'], [1, 'rgba(0,0,0,.55)']]);
    t.fillRect(-90, -140, 90 + WZ, LAVA_Y + 200);
  }, 1.5);
  if (eye.l < 200 && vx > 0) layEnd(g, vx, ENDW, 0, 10);
  if (eye.l + eye.w > BAY_W - 200 && vx < BAY_W) layEnd(g, vx, ENDW, BAY_W, 10);
}

// Greg in the cab's window: his head and front over the sill, watching the fight; ducking low when a blast shakes the hall.
function gregWatching(g, vx, now) {
  const cab = PL.find((p) => p.k === 'cab');
  const wx0 = cab.x + 14 + 2 * ((cab.w - 28) / 3);
  const ww = (cab.w - 28) / 3 - 8;
  const duck = now - BAY.slam < 900 || now - BAY.stage < 900 ? 6 : 0;
  onPlane(g, vx, -DZ + 0.5, () => {
    g.save();
    g.beginPath();
    g.rect(wx0, cab.y + 23, ww, 18);
    g.clip();
    drawHound(g, wx0 + ww / 2, cab.y + 50 + duck, -1, 5, 0, 0.62, 1, now);
    g.fillStyle = 'rgba(40,52,60,.28)';
    g.fillRect(wx0, cab.y + 23, ww, 18);
    g.restore();
  });
}

// ---------- Over everyone: the light ----------
const LK = 0.25;
let LM = null;
let LA = null;
function bakeLight() {
  const [bx, by, bw, bh] = BOX;
  LM = canvas(Math.ceil(bw * LK), Math.ceil(bh * LK));
  LA = canvas(Math.ceil(bw * LK), Math.ceil(bh * LK));
  const m = LM.getContext('2d');
  const a = LA.getContext('2d');
  for (const c of [m, a]) {
    c.scale(LK, LK);
    c.translate(-bx, -by);
  }
  // The hall in the dark: a little more at floor height, the roof black, the pit's glow coming up from below.
  // Dec 7, later (Adrian: too dark): a working hall's light, not a cellar's; the roof still falls off to dark.
  m.fillStyle = vgrad(m, by, by + bh, [[0, '#1e1c1b'], [0.3, '#3e3a36'], [0.5, '#5e5750'], [0.66, '#736a60'], [0.8, '#8a7058'], [1, '#a8723e']]);
  m.fillRect(bx, by, bw, bh);
  m.globalCompositeOperation = 'lighter';
  // The work lamps: a hot core under each shade and a wide warm pool below, reaching the floor.
  for (const [x, y] of LAMPS) {
    glow(m, '255,226,186', x, y + 12, 52, 1, 34);
    // A soft cone: many thin layers narrowing inward, so its edge fades instead of ruling a line (docs/2.5d.md: no boxes of light).
    for (let k = 0; k < 8; k++) {
      const sc = 1 - k * 0.08;
      WB.quad(m, [[x - 16 * sc, y + 8], [x + 16 * sc, y + 8], [x + 200 * sc, FLOOR.y + 30], [x - 200 * sc, FLOOR.y + 30]], vgrad(m, y + 8, FLOOR.y + 30, [[0, 'rgba(255,214,164,.12)'], [1, 'rgba(255,214,164,.03)']]));
    }
    glow(m, '255,222,180', x, FLOOR.y - 8, 240, 0.6, 46);
  }
  // A pool on every ledge a lamp reaches, and a little bounce off every top so nobody goes black.
  for (const pl of PL) {
    glow(m, '170,156,140', pl.x + pl.w / 2, pl.y - 20, pl.w / 2 + 34, 0.7, 30);
    for (const [x, y] of LAMPS) {
      const d = pl.y - y;
      if (d < 20) continue;
      const half = 16 + (174 * d) / (FLOOR.y + 30 - y);
      const a0 = Math.max(pl.x, x - half);
      const a1 = Math.min(pl.x + pl.w, x + half);
      if (a1 > a0) glow(m, '255,228,190', (a0 + a1) / 2, pl.y - 2, (a1 - a0) / 2 + 24, 0.7, 24);
    }
  }
  // Two in its alcove under one caged bulb; the blueprint under its own lamp; the night through the high windows.
  glow(m, '255,206,150', TWO_LAMP[0], TWO_LAMP[1] + 150, 170, 0.62, 230);
  glow(m, '255,226,186', TWO_LAMP[0], TWO_LAMP[1] + 8, 40, 0.8, 30);
  glow(m, '220,214,200', 1362, 168, 140, 0.4, 70);
  glow(m, '120,140,190', BAY_W / 2, 36, BAY_W, 0.2, 30);
  // The pit's light on the bay floor's front and up the ends.
  m.fillStyle = vgrad(m, FLOOR.y, LAVA_Y + 60, [[0, 'rgba(255,140,60,0)'], [0.6, 'rgba(255,140,60,.12)'], [1, 'rgba(255,150,70,.55)']]);
  m.fillRect(bx, FLOOR.y, bw, LAVA_Y + 60 - FLOOR.y);
  m.globalCompositeOperation = 'source-over';
  // The holes in the bay floor: darkest right under the lips, the dark falling away down the shaft to the metal's glow.
  const bigs = PL.filter((p) => p.big).sort((a, b) => a.x - b.x);
  for (let i = 0; i + 1 < bigs.length; i++) {
    const h0 = bigs[i].x + bigs[i].w;
    const h1 = bigs[i + 1].x;
    // From the floor top's back edge (where the wall shows through), in three passes so its sides feather.
    for (const [grow, al] of [[0, 0.6], [6, 0.25], [12, 0.12]]) {
      m.fillStyle = vgrad(m, FLOOR.y - 16, LAVA_Y, [[0, `rgba(6,5,5,${al})`], [0.5, `rgba(10,8,6,${al * 0.6})`], [1, 'rgba(10,8,6,0)']]);
      m.fillRect(h0 - grow, FLOOR.y - 16, h1 - h0 + grow * 2, LAVA_Y - FLOOR.y + 16);
    }
  }
  // Shadows: under every ledge, a soft band falling onto whatever is under it.
  for (const pl of PL) {
    if (pl === FLOOR) continue;
    const top = pl.y + thOf(pl);
    for (const [grow, al] of [[0, 0.32], [8, 0.16], [18, 0.08]]) {
      m.fillStyle = vgrad(m, top - 4, top + 90, [[0, `rgba(8,8,11,${al})`], [1, 'rgba(8,8,11,0)']]);
      m.fillRect(pl.x - grow, top - 4, pl.w + grow * 2, 94);
    }
  }
  // The haze in the air: the lamps' cones, and the pit's heat low down.
  a.fillStyle = '#000';
  a.fillRect(bx, by, bw, bh);
  a.globalCompositeOperation = 'lighter';
  for (const [x, y] of LAMPS) {
    glow(a, '255,206,150', x, y + 10, 60, 0.3, 40);
    glow(a, '255,190,130', x, y + 160, 200, 0.045, 170);
  }
  a.fillStyle = vgrad(a, LAVA_Y - 40, LAVA_Y + 40, [[0, 'rgba(255,120,40,0)'], [1, 'rgba(255,120,40,.1)']]);
  a.fillRect(bx, LAVA_Y - 40, bw, 80);
}
// The lamps live: a stage change puts them all out for a beat, a slam makes them stutter.
function lampLevel(now) {
  const s = now - BAY.stage;
  let v = 1;
  if (s >= 0 && s < 900) v = s < 480 ? 0.15 : s < 560 ? 0.7 : s < 700 ? 0.25 : s < 760 ? 0.85 : s < 840 ? 0.4 : 1;
  const k = now - BAY.slam;
  if (k >= 0 && k < 520 && Math.floor(k / 65) % 3 === 0) v *= 0.55;
  return v;
}
// Over everything in the fight, in world units: `eye` is what the camera shows.
export function drawBayOver(g, eye, now) {
  if (!LM) bakeLight();
  const [bx, by] = BOX;
  const sx = (eye.l - bx) * LK;
  const sy = (eye.t - by) * LK;
  const sw = eye.w * LK;
  const sh = eye.h * LK;
  g.globalCompositeOperation = 'multiply';
  g.drawImage(LM, sx, sy, sw, sh, eye.l, eye.t, eye.w, eye.h);
  const lv = lampLevel(now);
  if (lv < 0.99) {
    g.fillStyle = `rgba(40,36,40,${((1 - lv) * 0.75).toFixed(3)})`;
    g.fillRect(eye.l, eye.t, eye.w, eye.h);
  }
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = lv;
  g.drawImage(LA, sx, sy, sw, sh, eye.l, eye.t, eye.w, eye.h);
  // Furnace Floor's heat in the air over the iron.
  if (BAY.heat > 0.01) {
    g.globalAlpha = BAY.heat * 0.5;
    g.fillStyle = 'rgba(255,120,40,.25)';
    g.fillRect(eye.l, FLOOR.y - 160, eye.w, 200);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}
