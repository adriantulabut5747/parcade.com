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
import { BAY_TH, MAPS } from './sim.js';
import { LAVA_Y } from './art.js';
import * as WB from './workbench.js';
import { drawHound } from './dog.js';
import { cone } from './hotel.js';
import { blastLights } from './mechblast.js';
import { playAt, setBeds } from './audio.js';
import { HOLES, HOOK_TOP, LAMPS, PIVOT_Y, chainBow, hallBeat, setHallRed, drawHallAir, drawHallGlow, drawHallLens, drawLampBodies, hookAt, hookCount, lampAt, lampCount, resetHall, stepHall } from './bayhall.js';
export { hallShock } from './bayhall.js';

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
// Dec 9: down to LAVA_Y + 220 (was + 120): the camera sits lower now (client.js BAY_DROP), and the light ended in a ruled line on the pit.
const BOX = [-420, -360, BAY_W + 840, LAVA_Y + 220 + 360];
const FLOOR = PL[0];
// The work lamps hang on cords from the roof (bayhall.js `LAMPS`, swinging since Dec 9); the alcove's caged bulb over Two.
const TWO_LAMP = [TWO_X, 46];
// The high windows (Dec 9: one list for the wall's paint and the light map): [x, width], each its own width and gap.
const WINDOWS = (() => {
  const out = [];
  for (let x = BOX[0] + 60, n = 0; x < BOX[0] + BOX[2] - 120; n++) {
    const ww = 110 + Math.round(h2(n, 21) * 4) * 20;
    out.push([x, ww]);
    x += ww + 60 + h2(n, 23) * 70;
  }
  return out;
})();
const WIN_T = 8;
const WIN_B = 64;
// Greg (Dec 7, Adrian: hiding somewhere safe, watching): behind the crane cab's third window (mech.js's knockout film starts him here).
const CAB = PL.find((p) => p.k === 'cab');
export const GREG_SEAT = { x: CAB.x + 14 + 2 * ((CAB.w - 28) / 3) + ((CAB.w - 28) / 3 - 8) / 2, y: CAB.y + 41 };

// ---------- Laying flat textures with the live vanishing point ----------
// Dec 7 (Adrian: they looked undone, 2D): each strip used to be cut square, so every slanted edge came out as a staircase. Now each strip
// is laid wide enough to cover both its edges and the whole face is clipped to its true outline: straight slanted edges at any width.
// A top (u = x, v = z from -DZ at the front to DZ at the back) laid in n strips, each scaled for its depth.
function layTop(g, vx, c, Y, n = 10, dz = 0) {
  const xl = (z) => vx + (c.u0 - vx) * sOf(z);
  const xr = (z) => vx + (c.u0 + c.wu - vx) * sOf(z);
  const yy = (z) => VY + (Y - VY) * sOf(z);
  const zf = c.v0 + dz;
  const zb = c.v0 + c.hv + dz;
  g.save();
  g.beginPath();
  g.moveTo(xl(zf), yy(zf));
  g.lineTo(xr(zf), yy(zf));
  g.lineTo(xr(zb), yy(zb));
  g.lineTo(xl(zb), yy(zb));
  g.closePath();
  g.clip();
  for (let j = 0; j < n; j++) {
    const za = zf + (c.hv * j) / n;
    const zc = zf + (c.hv * (j + 1)) / n;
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
function layEnd(g, vx, c, X, n = 12, dy = 0, dz = 0, sh = 1) {
  const xx = (z) => vx + (X - vx) * sOf(z);
  const top = (z) => VY + (c.v0 * sh + dy - VY) * sOf(z);
  const bot = (z) => VY + ((c.v0 + c.hv) * sh + dy - VY) * sOf(z);
  const z0 = c.u0 + dz;
  const z1 = c.u0 + c.wu + dz;
  g.save();
  g.beginPath();
  g.moveTo(xx(z0), top(z0));
  g.lineTo(xx(z1), top(z1));
  g.lineTo(xx(z1), bot(z1));
  g.lineTo(xx(z0), bot(z0));
  g.closePath();
  g.clip();
  for (let j = 0; j < n; j++) {
    const za = z0 + (c.wu * j) / n;
    const zb = z0 + (c.wu * (j + 1)) / n;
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
// The freight cage his entrance drops here (Dec 10, hoistfilm.js "Freight"; Adrian: it stays, its roof a floor). Crushed from 99 to 75 by
// the fall: the roof plate buckled down in the middle and sooted by his jets, the corner posts bowed, the mesh torn and curling, the floor
// plate's hazard edge rippled, the scissor gate hanging off the right post; the dark inside with the cut roof plate lying in it. Mine.
function cageBody(g, x0, x1, th, gate) {
  const w = x1 - x0;
  const r = seeded(Math.round(x0 * 7 + w));
  // The inside: dark, a back mesh just visible, the plate he cut out lying tilted on the floor, the bulb's cage hanging bent.
  g.fillStyle = 'rgb(11,11,13)';
  g.fillRect(x0, 0, w, th);
  g.strokeStyle = 'rgba(70,72,76,.35)';
  g.lineWidth = 1;
  for (let x = x0 - 12; x < x1 + 12; x += 9) {
    seg(g, 'rgba(70,72,76,.3)', 0.9, [[x, 8], [x + 9, th - 10]]);
    seg(g, 'rgba(70,72,76,.3)', 0.9, [[x + 9, 8], [x, th - 10]]);
  }
  fillPts(g, rgb(ST[2]), [[x0 + w * 0.3, th - 9], [x0 + w * 0.62, th - 15], [x0 + w * 0.64, th - 12], [x0 + w * 0.32, th - 7]]);
  seg(g, 'rgba(214,206,190,.55)', 1, [[x0 + w * 0.3, th - 9.4], [x0 + w * 0.62, th - 15.4]]);
  seg(g, '#111', 1, [[x0 + w * 0.5, 6], [x0 + w * 0.53, 22]]);
  g.strokeStyle = rgb(ST[2]);
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(x0 + w * 0.53, 26, 4.5, 0, TAU);
  g.stroke();
  // The front mesh, expanded metal on the dark, torn open in one place and curled back.
  const tear = [x0 + w * (0.55 + r() * 0.15), th * 0.45];
  for (let x = x0 + 6; x < x1 - 6; x += 7) {
    for (let y = 9; y < th - 12; y += 9) {
      if (Math.hypot(x - tear[0], (y - tear[1]) * 1.4) < 13) continue;
      const k = 0.7 + r() * 0.3;
      seg(g, `rgba(118,122,128,${(0.55 * k).toFixed(2)})`, 1.1, [[x, y], [x + 3.5, y + 4.5], [x, y + 9]]);
      seg(g, `rgba(118,122,128,${(0.55 * k).toFixed(2)})`, 1.1, [[x + 7, y], [x + 3.5, y + 4.5]]);
    }
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    seg(g, rgb(ST[3]), 1.1, [[tear[0] + Math.cos(a) * 11, tear[1] + Math.sin(a) * 8], [tear[0] + Math.cos(a) * 16, tear[1] + Math.sin(a) * 12 + 2]]);
  }
  // A mid rail, bowed down where the roof came in.
  const sag = (x) => Math.sin(((x - x0) / w) * Math.PI) * 5;
  g.fillStyle = rgb(ST[1]);
  g.beginPath();
  g.moveTo(x0, th * 0.5 - 2);
  for (let x = x0; x <= x1; x += 4) g.lineTo(x, th * 0.5 - 2 + sag(x));
  for (let x = x1; x >= x0; x -= 4) g.lineTo(x, th * 0.5 + 2.5 + sag(x));
  g.fill();
  // The roof plate, buckled down in the middle, its edge lit, sooted from his jets with blisters in the paint.
  g.fillStyle = rgb(ST[2]);
  g.beginPath();
  g.moveTo(x0 - 1, 0);
  g.lineTo(x1 + 1, 0);
  for (let x = x1 + 1; x >= x0 - 1; x -= 4) g.lineTo(x, 6 + sag(x) * 0.8);
  g.fill();
  g.fillStyle = 'rgba(255,240,214,.28)';
  g.fillRect(x0 - 1, 0, w + 2, 1);
  g.fillStyle = vgrad(g, 0, 18, [[0, 'rgba(8,6,5,.75)'], [1, 'rgba(8,6,5,0)']]);
  g.fillRect(x0, 0, w, 18);
  for (let i = 0; i < 6; i++) ell(g, 'rgba(70,40,26,.6)', x0 + 8 + r() * (w - 16), 3 + r() * 7, 2 + r() * 2, 1.2 + r());
  // The floor plate: checker edge and its hazard stripe, rippled by the impact.
  const fy = th - 9;
  g.fillStyle = rgb(ST[2]);
  g.fillRect(x0, fy, w, 9);
  for (let x = x0; x < x1; x += 8) {
    const dy = Math.sin(x * 0.21) * 1.2;
    g.fillStyle = Math.floor((x - x0) / 8) % 2 ? 'rgb(201,162,74)' : 'rgb(22,22,26)';
    g.fillRect(x, fy + 2 + dy, 8, 3.2);
  }
  g.fillStyle = 'rgba(0,0,0,.5)';
  g.fillRect(x0, th - 2, w, 2);
  // The corner posts, angle iron bowed out by the crush, lit down one flange.
  for (const [px, d] of [[x0, 1], [x1 - 7, -1]]) {
    g.fillStyle = rgb(ST[1]);
    g.beginPath();
    g.moveTo(px, 0);
    g.quadraticCurveTo(px - d * 3, th * 0.5, px, th);
    g.lineTo(px + 7, th);
    g.quadraticCurveTo(px + 7 - d * 3, th * 0.5, px + 7, 0);
    g.fill();
    seg(g, rgb(ST[3]), 1.4, [[px + (d > 0 ? 1.5 : 5.5), 1], [px + (d > 0 ? 1.5 : 5.5) - d * 3, th * 0.5], [px + (d > 0 ? 1.5 : 5.5), th - 1]]);
    for (const by of [6, th * 0.5, th - 13]) ell(g, 'rgba(206,196,178,.3)', px + 3.5 - d * (by === th * 0.5 ? 3 : 0), by, 1.2, 1);
  }
  // The gate's scissor lattice, torn off its top track, hanging from the right post at an angle.
  if (gate) {
    g.save();
    g.translate(x1 - 7, 4);
    g.rotate(0.32);
    for (let k = 0; k < 4; k++) {
      seg(g, rgb(ST[3]), 1.3, [[-1, k * 14], [-12, k * 14 + 14]]);
      seg(g, rgb(ST[3]), 1.3, [[-12, k * 14], [-1, k * 14 + 14]]);
    }
    g.restore();
  }
  // Dents: dark crescents with a lit lip.
  for (let i = 0; i < 3; i++) {
    const dx = x0 + 12 + r() * (w - 24);
    const dy = 12 + r() * (th - 30);
    g.strokeStyle = 'rgba(0,0,0,.4)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(dx, dy, 4 + r() * 3, 0.2, 2.6);
    g.stroke();
  }
}
const cageFront = (g, x0, x1) => cageBody(g, x0, x1, BAY_TH.cage, true);
const cageSide = (g, x0, x1) => cageBody(g, x0, x1, BAY_TH.cage, false);
// Its roof: the steel plate, sooted, buckled to the middle, and toward the back the ring he cut out of it (the fighters stand on the solid
// strip in front of it): a dark hole with a raw, blued rim.
function cageTop(pl) {
  return WB.tex(pl.x - 4, -DZ, pl.w + 8, 2 * DZ, (g) => {
    const { x, w } = pl;
    g.fillStyle = rgb(blend(ST[2], ST[3], 0.5));
    g.fillRect(x - 4, -DZ, w + 8, 2 * DZ);
    for (let z = -DZ + 2; z < DZ; z += 5) seg(g, 'rgba(14,15,18,.25)', 0.8, [[x, z], [x + w, z + Math.sin(z) * 0.6]]);
    g.fillStyle = 'rgba(8,6,5,.45)';
    g.beginPath();
    g.ellipse(x + w * 0.5, 0, w * 0.48, DZ * 0.9, 0, 0, TAU);
    g.fill();
    const hx = x + w * 0.52;
    const hz = -DZ * 0.42;
    g.fillStyle = 'rgb(6,6,8)';
    g.beginPath();
    g.ellipse(hx, hz, 33, DZ * 0.36, 0, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(150,150,170,.7)';
    g.lineWidth = 1.2;
    g.stroke();
    g.strokeStyle = 'rgba(120,80,60,.5)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.ellipse(hx, hz + 0.6, 24, DZ * 0.4, 0, 0.1, Math.PI - 0.1);
    g.stroke();
    // The crosshead's stub at the back, the cable's frayed end coiled on the plate.
    g.fillStyle = rgb(ST[1]);
    g.fillRect(x + w * 0.2, -DZ + 1, 16, 4);
    g.strokeStyle = 'rgb(26,26,28)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse(x + w * 0.24, DZ * 0.2, 9, 2.6, -0.2, 0.4, TAU - 0.6);
    g.stroke();
    g.fillStyle = vgrad(g, -DZ, DZ, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
    g.fillRect(x - 4, -DZ, w + 8, 2 * DZ);
  }, 3);
}
// Hidden while his entrance still has it in the air (hoistfilm.js); down for good otherwise.
let CAGE_DOWN = true;
export const setCageDown = (on) => (CAGE_DOWN = !!on);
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
  rack: { front: rackFront, th: BAY_TH.rack, top: 'oak' },
  plank: { front: plankFront, th: BAY_TH.plank, top: 'oak' },
  foot: { front: footFront, th: BAY_TH.foot, top: 'iron' },
  scaffold: { front: steel, th: BAY_TH.scaffold, top: 'steel' },
  boiler: { front: boilerFront, th: BAY_TH.boiler, top: 'iron' },
  cab: { front: cabFront, th: BAY_TH.cab, top: 'steel' },
  crates: { front: crateFront, side: crateSide, th: BAY_TH.crates, top: 'crate' },
  cage: { front: cageFront, side: cageSide, th: BAY_TH.cage, top: 'cage' },
  loft: { front: steel, th: BAY_TH.loft, top: 'steel' },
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
  if (kind === 'cage') return cageTop(pl);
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
    // Dec 9 (Adrian: you stand on the wall of the box): a block standing on another piece (the crates, the bottles, the clamp) had its
    // front on the near edge of the piece under it, nearer than the fighters on that piece, yet drawn behind them. Set back one DZ: its
    // front's foot on the fighters' line of the piece under it, its top's middle line still on its own standing line (`sb` lower in the
    // world), its front painted that much shorter (`sh`, scaled, never cropped).
    const on = PL.some((o) => o !== pl && o.y === pl.y + th && o.x < pl.x + pl.w && o.x + o.w > pl.x);
    const sb = on ? (pl.y - VY) * (1 / sOf(DZ) - 1) : 0;
    return {
      pl,
      th,
      dz: on ? DZ : 0,
      sb,
      sh: (th - sb) / th,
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
  // Dec 9 (Adrian: not a fan of the lighting and texture; the War Room's light): the wall repainted mid-toned so the light map does the
  // dark. Up top the roof's sheeting on purlins under the trusses, their lower chords catching the lamps; the plated upper wall with the
  // windows; a belt girder; sooted firebrick down to the floors (a foundry's wall, not a shed's); heavy I-beam columns braced up to a
  // deep runway girder on corbels. Big shapes first, then the joints; nothing repeats evenly.
  g.fillStyle = vgrad(g, by, -80, [[0, '#24252b'], [0.7, '#34363e'], [1, '#3c3e46']]);
  g.fillRect(bx, by, bw, -80 - by);
  for (let y = -96, k = 0; y > by; y -= 38 + (k % 3) * 7, k++) {
    g.fillStyle = rgb(ST[0], 0.7);
    g.fillRect(bx, y - 5, bw, 5);
    g.fillStyle = 'rgba(255,236,206,.07)';
    g.fillRect(bx, y, bw, 1.2);
  }
  for (let x = bx + 40; x < bx + bw; x += 300) {
    for (const [a, b] of [[[x, -80], [x + 150, -250]], [[x + 150, -250], [x + 300, -80]], [[x, -80], [x + 300, -80]]]) {
      seg(g, rgb(ST[0]), 8, [a, b]);
      seg(g, rgb(ST[2]), 4, [a, b]);
      seg(g, 'rgba(255,236,206,.2)', 1.2, [[a[0], a[1] + 3], [b[0], b[1] + 3]]);
    }
    for (let k2 = 1; k2 < 5; k2++) seg(g, rgb(ST[1]), 2.6, [[x + k2 * 60, -80], [x + (k2 < 3 ? k2 * 60 : 300 - (5 - k2) * 60), -80 - (k2 < 3 ? k2 : 5 - k2) * 56]]);
    // A gusset plate at each node.
    for (const [nx, ny] of [[x, -80], [x + 150, -250], [x + 300, -80]]) {
      g.fillStyle = rgb(ST[2]);
      g.fillRect(nx - 7, ny - 6, 14, 12);
      rivets(g, nx - 5, nx + 5, ny, 5, 0.3);
    }
  }
  // The upper wall: plates in courses.
  plateWall(g, bx, bx + bw, -80, 206, PLATE, 821, 120);
  // Firebrick down to the floors, then the footing down into the pit (docs/2.5d.md rule 12: a hole's back wall runs to the bottom).
  firebrick(g, bx, bx + bw, 206, FLOOR.y + 4, 829);
  const pitTop = FLOOR.y - 14;
  const pitBot = LAVA_Y + 110;
  plateWall(g, bx, bx + bw, pitTop, pitBot, [[14, 13, 13], [30, 27, 26], [40, 36, 34], [62, 54, 48], [96, 84, 72]], 841, 70);
  g.fillStyle = vgrad(g, pitTop, pitBot, [[0, 'rgba(6,5,5,.75)'], [0.45, 'rgba(10,6,4,.45)'], [0.8, 'rgba(120,50,14,.35)'], [1, 'rgba(255,140,50,.55)']]);
  g.fillRect(bx, pitTop, bw, pitBot - pitTop);
  for (let x = bx + 20; x < bx + bw; x += 70 + h2(x, 3) * 110) {
    const l = 20 + h2(x, 5) * 50;
    g.fillStyle = vgrad(g, pitTop, pitTop + l, [[0, 'rgba(20,14,10,.8)'], [1, 'rgba(20,14,10,0)']]);
    g.fillRect(x, pitTop, 4 + h2(x, 7) * 4, l);
  }
  // The belt girder between plate and brick: its top flange lit, its web, its foot in the brick's shadow.
  g.fillStyle = vgrad(g, 198, 214, [[0, rgb(ST[3])], [0.15, rgb(ST[2])], [0.8, rgb(ST[1])], [1, rgb(ST[0])]]);
  g.fillRect(bx, 198, bw, 16);
  g.fillStyle = 'rgba(255,236,206,.22)';
  g.fillRect(bx, 198, bw, 1.2);
  rivets(g, bx, bx + bw, 206, 15, 0.3);
  g.fillStyle = vgrad(g, 214, 236, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(bx, 214, bw, 22);
  // The windows: night through them (the light map keeps their glass bright), steel lights, a dead pane here and there, a soot sill.
  for (const [wx, ww] of WINDOWS) {
    g.fillStyle = rgb(ST[0]);
    g.fillRect(wx - 6, WIN_T - 5, ww + 12, WIN_B - WIN_T + 11);
    g.fillStyle = vgrad(g, WIN_T, WIN_B, [[0, '#0b1326'], [0.6, '#16233d'], [1, '#1e2c48']]);
    g.fillRect(wx, WIN_T, ww, WIN_B - WIN_T);
    for (let s = 0; s < 5; s++) {
      g.fillStyle = 'rgba(230,226,214,.55)';
      g.fillRect(wx + h2(wx, s) * ww, WIN_T + 2 + h2(wx, s + 9) * 22, 1.1, 1.1);
    }
    g.fillStyle = rgb(ST[0]);
    const n = Math.round(ww / 24);
    for (let m = 1; m < n; m++) g.fillRect(wx + (ww / n) * m - 1, WIN_T, 2.2, WIN_B - WIN_T);
    g.fillRect(wx, (WIN_T + WIN_B) / 2 - 1, ww, 2.2);
    if (h2(wx, 3) < 0.45) {
      const m = Math.floor(h2(wx, 4) * n);
      g.fillStyle = '#07080a';
      g.fillRect(wx + (ww / n) * m + 1.2, (WIN_T + WIN_B) / 2 + 1.2, ww / n - 2.4, (WIN_B - WIN_T) / 2 - 1.2);
    }
    g.fillStyle = 'rgba(255,255,255,.07)';
    g.fillRect(wx, WIN_T, ww, 2);
    g.fillStyle = vgrad(g, WIN_B + 6, WIN_B + 40, [[0, 'rgba(10,8,8,.5)'], [1, 'rgba(10,8,8,0)']]);
    g.fillRect(wx - 4, WIN_B + 6, ww + 8, 34);
  }
  // Columns in the gaps between the windows, down past the floors into the pit.
  const cols = WINDOWS.slice(0, -1).map(([wx, ww], i) => (wx + ww + WINDOWS[i + 1][0]) / 2);
  for (const x of cols) iColumn(g, x, RUN_Y + 20, pitBot);
  // Pipes and cables along the wall.
  pipeRun(g, bx, bx + bw, 150, 6, [70, 64, 58], 831);
  pipeRun(g, bx, bx + bw, 176, 4, [96, 60, 40], 833);
  cableRun(g, bx, bx + bw, 228, 3, 835);
  // The crane runway: a deep box girder with its rail on top and stiffeners, on a corbel at every column.
  g.fillStyle = vgrad(g, RUN_Y - 6, RUN_Y + 24, [[0, rgb(ST[4])], [0.08, rgb(ST[3])], [0.3, rgb(ST[2])], [1, rgb(ST[0])]]);
  g.fillRect(bx, RUN_Y - 6, bw, 30);
  g.fillStyle = rgb(ST[1]);
  g.fillRect(bx, RUN_Y - 10, bw, 4);
  g.fillStyle = 'rgba(255,236,206,.3)';
  g.fillRect(bx, RUN_Y - 6, bw, 1.2);
  for (let x = bx + 18; x < bx + bw; x += 46 + h2(x, 11) * 10) {
    g.fillStyle = rgb(ST[1]);
    g.fillRect(x, RUN_Y - 4, 3, 26);
    g.fillStyle = 'rgba(255,236,206,.1)';
    g.fillRect(x, RUN_Y - 4, 1, 26);
  }
  rivets(g, bx, bx + bw, RUN_Y + 19, 14);
  for (const x of cols) {
    g.fillStyle = rgb(ST[0]);
    g.beginPath();
    g.moveTo(x - 20, RUN_Y + 24);
    g.lineTo(x + 20, RUN_Y + 24);
    g.lineTo(x + 13, RUN_Y + 44);
    g.lineTo(x - 13, RUN_Y + 44);
    g.closePath();
    g.fill();
    g.fillStyle = rgb(ST[2]);
    g.fillRect(x - 17, RUN_Y + 24, 34, 3);
  }
  // The vent Area 18 brings you in by, high on the left: its grille gone, the duct's mouth dark.
  ventMouth(g, 236, 96);
  // His drawing of the mech, pinned over the loft under its own lamp (Dec 9: smaller, above the belt girder).
  blueprint(g, 1282, 96, 160, 92);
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
// His drawing of the mech (Dec 9, was a big blue blueprint that read as a lit box off the palette): a sheet of drafting paper gone
// yellow, pinned at its corners, curling at one, the mech side on in ink, dimension lines, a coffee ring; dim under its own small lamp.
function blueprint(g, x, y, w, h) {
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(x + 5, y + 6, w, h);
  g.fillStyle = vgrad(g, y, y + h, [[0, '#8e8266'], [1, '#756a50']]);
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + w, y);
  g.lineTo(x + w, y + h - 14);
  g.quadraticCurveTo(x + w - 4, y + h - 3, x + w - 16, y + h);
  g.lineTo(x, y + h);
  g.closePath();
  g.fill();
  // The curled corner's back.
  g.fillStyle = '#5e5440';
  g.beginPath();
  g.moveTo(x + w, y + h - 14);
  g.quadraticCurveTo(x + w - 10, y + h - 10, x + w - 16, y + h);
  g.quadraticCurveTo(x + w - 4, y + h - 3, x + w, y + h - 14);
  g.fill();
  g.fillStyle = vgrad(g, y, y + h, [[0, 'rgba(60,44,20,0)'], [1, 'rgba(60,44,20,.25)']]);
  g.fillRect(x, y, w, h);
  const ink = 'rgba(30,24,16,.7)';
  g.strokeStyle = ink;
  g.lineWidth = 0.9;
  g.strokeRect(x + 5, y + 5, w - 10, h - 10);
  const cx = x + w * 0.4;
  const cy = y + h * 0.55;
  g.beginPath();
  g.moveTo(cx - 18, cy - 30);
  g.quadraticCurveTo(cx, cy - 42, cx + 18, cy - 30);
  g.lineTo(cx + 20, cy + 4);
  g.lineTo(cx - 20, cy + 4);
  g.closePath();
  g.moveTo(cx - 12, cy + 4);
  g.lineTo(cx - 16, cy + 34);
  g.lineTo(cx - 24, cy + 36);
  g.moveTo(cx + 12, cy + 4);
  g.lineTo(cx + 16, cy + 34);
  g.lineTo(cx + 24, cy + 36);
  g.moveTo(cx + 20, cy - 18);
  g.lineTo(cx + 48, cy - 16);
  g.rect(cx + 48, cy - 21, 18, 8);
  g.moveTo(cx - 20, cy - 18);
  g.lineTo(cx - 36, cy - 4);
  g.stroke();
  g.beginPath();
  g.arc(cx - 42, cy + 1, 10, 0, TAU);
  g.stroke();
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * TAU;
    seg(g, ink, 0.8, [[cx - 42 + Math.cos(a) * 10, cy + 1 + Math.sin(a) * 10], [cx - 42 + Math.cos(a) * 12.5, cy + 1 + Math.sin(a) * 12.5]]);
  }
  seg(g, 'rgba(30,24,16,.45)', 0.6, [[x + w * 0.78, y + 12], [x + w * 0.78, y + h - 12]]);
  for (let k = 0; k < 6; k++) seg(g, 'rgba(30,24,16,.4)', 0.8, [[x + w * 0.82, y + 16 + k * 11], [x + w * 0.82 + 8 + h2(k, 5) * 16, y + 16 + k * 11]]);
  g.strokeStyle = 'rgba(90,50,20,.3)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(x + w * 0.66, y + h * 0.3, 9, 0.3, TAU - 0.6);
  g.stroke();
  for (const [px, py] of [[x + 4, y + 4], [x + w - 4, y + 4], [x + 4, y + h - 4]]) {
    ell(g, 'rgba(0,0,0,.4)', px + 0.8, py + 0.8, 2.2, 2.2);
    ell(g, rgb(BRS[2]), px, py, 2, 2);
  }
}
// Firebrick (Dec 9): soot-dark courses of long bricks, close in value so it stays quiet behind the play; big shapes over it: soot
// thick under the belt girder, a lighter patch where bricks were replaced, grime and lime bloom at its foot.
function firebrick(g, x0, x1, y0, y1, seed) {
  const r = seeded(seed);
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, y1 - y0);
  g.clip();
  g.fillStyle = '#1a1412';
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let y = y0, row = 0; y < y1; y += 10, row++) {
    for (let x = x0 - (row % 2) * 13 - r() * 3; x < x1; x += 26) {
      const t = r();
      g.fillStyle = rgb(blend([58, 40, 34], [70, 50, 42], t * 0.6));
      g.fillRect(x + 1, y + 1, 24, 8);
      g.fillStyle = 'rgba(255,220,180,.04)';
      g.fillRect(x + 1, y + 1, 24, 1);
    }
  }
  // Patches of newer brick, each its own size.
  for (let k = 0; k < (x1 - x0) / 420; k++) {
    const px = x0 + r() * (x1 - x0);
    const py = y0 + 40 + r() * (y1 - y0 - 80);
    g.fillStyle = 'rgba(160,110,70,.12)';
    g.beginPath();
    g.ellipse(px, py, 30 + r() * 50, 14 + r() * 20, 0, 0, TAU);
    g.fill();
  }
  g.fillStyle = vgrad(g, y0, y0 + 90, [[0, 'rgba(8,6,6,.7)'], [1, 'rgba(8,6,6,0)']]);
  g.fillRect(x0, y0, x1 - x0, 90);
  g.fillStyle = vgrad(g, y1 - 60, y1, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]);
  g.fillRect(x0, y1 - 60, x1 - x0, 60);
  // Soot streaks down from the girder, long and soft.
  for (let x = x0 + r() * 80; x < x1; x += 90 + r() * 140) {
    const l = 50 + r() * 110;
    g.fillStyle = vgrad(g, y0, y0 + l, [[0, 'rgba(6,5,5,.5)'], [1, 'rgba(6,5,5,0)']]);
    g.fillRect(x, y0, 10 + r() * 22, l);
  }
  g.restore();
}
// A column (Dec 9: was a thin round post): a rolled I-beam, both flanges' faces lit down their left, the web in shade between, a
// batten plate every so often, a cap under the runway's corbel.
function iColumn(g, x, y0, y1) {
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(x - 10, y0, 28, y1 - y0);
  g.fillStyle = rgb(ST[0]);
  g.fillRect(x - 13, y0, 26, y1 - y0);
  g.fillStyle = hgrad(g, x - 13, x + 13, [[0, rgb(ST[3])], [0.18, rgb(ST[2])], [0.24, rgb(ST[0])], [0.5, rgb(ST[1])], [0.76, rgb(ST[0])], [0.82, rgb(ST[2])], [1, rgb(ST[1])]]);
  g.fillRect(x - 13, y0, 26, y1 - y0);
  g.fillStyle = 'rgba(255,236,206,.18)';
  g.fillRect(x - 13, y0, 1.2, y1 - y0);
  for (let y = y0 + 70 + h2(x, 2) * 60; y < y1 - 20; y += 140 + h2(y, 3) * 60) {
    g.fillStyle = rgb(ST[2]);
    g.fillRect(x - 13, y, 26, 10);
    g.fillStyle = 'rgba(255,236,206,.16)';
    g.fillRect(x - 13, y, 26, 1);
    rivets(g, x - 9, x + 9, y + 5, 6, 0.3);
  }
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
  // Dec 9 (it read as a pale ghost over the alcove): dark cast iron in the alcove's gloom, only its upper edges caught by the bulb.
  g.fillStyle = 'rgba(8,8,10,.45)';
  g.fillRect(-W2 / 2, -H2, W2, H2);
  g.fillStyle = hgrad(g, -W2 / 2, W2 / 2, [[0, 'rgba(255,220,170,.12)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
  g.fillRect(-W2 / 2, -H2, W2, H2);
  g.fillStyle = vgrad(g, -H2, 0, [[0, 'rgba(255,214,150,.16)'], [0.45, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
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
// `bow` (Dec 9): how far its middle swings out on a blow (bayhall.js chainBow); its ends stay where they hang from and hold.
const chainAt = (g, vx, x, y0, y1, z, bow = 0) => {
  const s = sOf(z);
  const [ax, ay] = pr(vx, x, y0, z);
  const h = (y1 - y0) * s;
  if (Math.abs(bow) < 0.4) return g.drawImage(chainStrip(), 0, 0, 8, Math.min(600, h / s), ax - 4 * s, ay, 8 * s, h);
  const mx = ax + bow * s;
  const my = ay + h / 2;
  for (const [x0, y0a, x1, y1a] of [[ax, ay, mx, my], [mx, my, ax, ay + h]]) {
    const len = Math.hypot(x1 - x0, y1a - y0a);
    g.save();
    g.translate(x0, y0a);
    g.rotate(Math.atan2(x0 - x1, y1a - y0a));
    g.drawImage(chainStrip(), 0, 0, 8, Math.min(600, len / s), -4 * s, 0, 8 * s, len);
    g.restore();
  }
};
// The crane hooks on the runway (Dec 9): a chain down from the trolley, a sheave block, the hook; swinging when the hall is struck.
function drawHooks(g, vx, eye) {
  for (let i = 0; i < hookCount; i++) {
    const h = hookAt(i);
    if (h.x < eye.l - 100 || h.x > eye.l + eye.w + 100) continue;
    onPlane(g, vx, WZ - 1, () => {
      g.fillStyle = rgb(ST[1]);
      g.fillRect(h.x - 16, HOOK_TOP - 8, 32, 10);
      g.fillStyle = rgb(ST[3]);
      g.fillRect(h.x - 16, HOOK_TOP - 8, 32, 1.4);
      g.save();
      g.translate(h.x, HOOK_TOP);
      g.rotate(-h.a);
      const L = h.L;
      g.drawImage(chainStrip(), 0, 0, 8, Math.min(600, L - 14), -4, 0, 8, L - 14);
      // The block: two cheek plates round a sheave, its pin brass, its edges lit.
      g.fillStyle = rgb(ST[0]);
      g.beginPath();
      g.roundRect(-13, L - 16, 26, 30, 6);
      g.fill();
      g.fillStyle = vgrad(g, L - 16, L + 14, [[0, rgb(ST[3])], [0.3, rgb(ST[2])], [1, rgb(ST[0])]]);
      g.beginPath();
      g.roundRect(-11, L - 14, 22, 26, 5);
      g.fill();
      ell(g, rgb(BRS[1]), 0, L - 3, 3.2, 3.2);
      ell(g, 'rgba(255,236,206,.35)', -0.8, L - 3.8, 1.2, 1);
      // The hook: a thick C, its point up, its throat dark.
      g.lineCap = 'round';
      for (const [c, w] of [[rgb(ST[0]), 8], [rgb(ST[2]), 5]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(0, L + 12);
        g.lineTo(0, L + 20);
        g.arc(-6, L + 26, 8, -0.2, Math.PI * 0.95, false);
        g.stroke();
      }
      g.lineCap = 'butt';
      g.restore();
    });
  }
}
// What holds each piece up: chains to the crane rails for what hangs, poles to the floor for timber and the loft, the racks' knees to
// their walls. `dy` moves it with a sagging piece; a dropped piece's chains are gone.
function supports(g, vx, p, dy, snapped) {
  const { pl } = p;
  const k = pl.k;
  const ends = [pl.x + 10, pl.x + pl.w - 10];
  if (k === 'foot' || k === 'boiler') {
    if (snapped) return;
    for (const x of ends) chainAt(g, vx, x, RUN_Y + 20, pl.y + 2 + dy, DZ - 4, chainBow(PL.indexOf(pl)));
  } else if (k === 'cab') {
    for (const x of ends) post(g, vx, x, RUN_Y + 20, pl.y + 2, DZ - 3, 5);
  } else if (k === 'plank' || k === 'loft' || k === 'crates') {
    if (k === 'crates') return;
    const xs = pl.w > 200 ? [pl.x + 12, pl.x + pl.w / 2, pl.x + pl.w - 12] : ends;
    for (const x of xs) {
      // A pole down to whatever is under it; over a hole in the floor, chains up to the crane rails instead (Dec 7, later).
      const under = PL.filter((q) => q !== pl && q.y > pl.y && x > q.x && x < q.x + q.w).reduce((m, q) => Math.min(m, q.y), Infinity);
      if (under < Infinity) post(g, vx, x, pl.y + 6 + dy, under, DZ - 5);
      else if (!snapped) chainAt(g, vx, x, RUN_Y + 20, pl.y + 2 + dy, DZ - 4, chainBow(PL.indexOf(pl)));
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
  if (pl.k === 'loft') onPlane(g, vx, DZ - 5 + p.dz, () => {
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
  else if (pl.k === 'scaffold') onPlane(g, vx, DZ - 5 + p.dz, () => WB.toolbox(g, pl.x + 200, pl.y + dy));
  else if (pl.k === 'hand') onPlane(g, vx, DZ - 6 + p.dz, () => {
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
const BAY = { heat: 0, stage: -1e9, slam: -1e9, out: 0, redAt: 0 };
// Stage 3 (mech.js): the red lamps from the next blackout; the klaxon's beat, which runs a blink down the lamps.
export const setBayRed = (on, now) => (BAY.redAt = on ? BAY.redAt || now : 0);
export const bayBeat = (now) => (hallBeat(now), (BAY.beat = now));
// The camera's vanishing x this frame (mech.js lays its marks and scorch on the tops with it).
let VX = 0;
export const bayVX = () => VX;
// Meltdown (Dec 9, mech.js): the hall's lamps going out, 0 to 1.
export const setBayOut = (k) => (BAY.out = Math.max(0, Math.min(1, k)));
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
  resetHall();
  TWOS = null;
  GREG_OUT = false;
  CAGE_DOWN = true;
  BREAKS = new Map();
  DENTS = [];
  Object.assign(BAY, { heat: 0, stage: -1e9, slam: -1e9, redAt: 0 });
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
// wall (Dec 9): drawn on the back wall's plane after it, before any piece (mech.js lays his shadow there).
export function drawBay(g, bake, eye, now, wall) {
  const vx = eye.l + eye.w / 2;
  VX = vx;
  stepHall(now, eye);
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
  drawHooks(g, vx, eye);
  wall?.(g, lampSpots());
  // The molten pit's far part, behind every piece (seen through the holes).
  PIT_Q = bake.q;
  drawPitBack(g, vx, eye, now);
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
    if (!CAGE_DOWN && p.pl.k === 'cage') continue;
    const st = BREAKS.get(p.pl === FLOOR ? -1 : PL.indexOf(p.pl));
    const going = st && st.age >= 0;
    const f = going ? fallOf(p, st.age) : { dy: 0, rot: 0 };
    if (going && f.dy > LAVA_Y + 200 - p.pl.y) continue;
    if (p.x1 + 40 < eye.l - 60 || p.x0 - 40 > eye.l + eye.w + 60) continue;
    piece(g, vx, p, f, st, now);
  }
  dents(g, vx, eye);
  if (!GREG_OUT) gregWatching(g, vx, now);
  onPlane(g, vx, DZ - 2, () => drawLampBodies(g, eye));
}
// Where every lamp's light comes from now, and how strongly it burns (for the shadows it throws).
export function lampSpots(now = performance.now()) {
  const lv = lampLevel(now);
  // Dec 9: a blast is a light too while it burns (mechblast.js), so his shadow is thrown away from it.
  return Array.from({ length: lampCount }, (_, i) => {
    const [x, y] = lampAt(i);
    return [x, y, lv];
  }).concat(blastLights(now));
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
  const Y = pl.y + p.sb;
  if (vx > p.x1) layEnd(g, vx, p.ends[1], p.x1, 12, Y, p.dz, p.sh);
  if (vx < p.x0) layEnd(g, vx, p.ends[0], p.x0, 12, Y, p.dz, p.sh);
  onPlane(g, vx, -DZ + p.dz, () => g.drawImage(p.front, p.front.u0, Y, p.front.wu, p.front.hv * p.sh));
  layTop(g, vx, p.top, Y, 10, p.dz);
  props(g, vx, p, p.sb);
  // Cracked: the lines from where it was struck.
  if (st && st.hits && pl.brk === 'wood') {
    p.crack ??= crackTex(p);
    onPlane(g, vx, -DZ + p.dz, () => g.drawImage(p.crack, p.crack.u0, Y - DZ, p.crack.wu, p.crack.hv * p.sh));
  }
  // Furnace Floor: the iron glowing, faded in.
  if (BAY.heat > 0.01 && pl.hot) {
    p.hot ??= hotTex(p);
    g.globalAlpha = BAY.heat;
    onPlane(g, vx, -DZ + p.dz, () => g.drawImage(p.hot.front, p.front.u0, Y, p.front.wu, p.front.hv * p.sh));
    layTop(g, vx, p.hot.top, Y, 6, p.dz);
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
// Dec 9 (Adrian: the War Room's shaders and lighting, "so so good"): rebuilt the way the War Room and his Workbench are lit. A cool, deep
// dark is the hall's own light, darkest up in the roof; under every lamp a warm cone, a wash on the wall round it and a pool on each top
// it reaches; each ledge throws a wedge of shadow down and away from every lamp over it; the night comes in cold through the high
// windows and down in three faint shafts; the metal lights everything low from below, orange, strongest up the holes. The lamps
// themselves, their beams and halos, are drawn live over it (bayhall.js), swinging. Every number mine.
const LK = 0.25;
// Two light maps: the work lamps, and (Dec 9, Adrian: stage 3, the core broken, "all lights should be red ... not that red red") the
// same lamps on emergency red. The hall's base is only warmed a little; the windows' night and the metal's orange stay as they are.
const WARM = { base: ['#07080b', '#0f111a', '#252a39', '#353a4b', '#3d4152', '#2c2a30'], cone: '255,206,150', wash: '255,190,132', core: '255,228,190', truss: '255,196,140', pool: '255,226,184', bounce: '118,116,128', line: '200,190,176', two: '255,206,150', twoCore: '255,226,186', sheet: '255,216,160', cab: '255,214,150', haze: '255,190,130' };
const REDS = { base: ['#09070a', '#130d12', '#2c1f27', '#382830', '#3d2c33', '#2e2428'], cone: '255,98,78', wash: '236,80,64', core: '255,150,128', truss: '220,84,70', pool: '255,136,114', bounce: '124,104,110', line: '206,164,154', two: '255,112,92', twoCore: '255,160,140', sheet: '236,110,96', cab: '236,110,92', haze: '255,84,64' };
const MAPS_LIT = {};
// A lamp's cone: its half width d below the shade (the Workbench's).
const coneHalf = (d) => 18 + (157 * d) / 324;
// The moon shafts: from these windows (by index), down and to the right.
// Three of the windows over the bay itself (not over Two's alcove), spread out.
const SHAFTS = (() => {
  const inBay = WINDOWS.map((w, i) => [w, i]).filter(([[x, w]]) => x > 20 && x + w < BAY_W - 20 && (x + w < ALC.x0 || x > ALC.x1));
  return [0, Math.floor(inBay.length / 2), inBay.length - 1].map((k) => inBay[k]?.[1]).filter((i) => i != null);
})();
const SHAFT_K = 0.42;
function shaft(c, [wx, ww], col, a, grow = 0) {
  const x0 = wx + ww * 0.2 - grow;
  const x1 = wx + ww * 0.8 + grow;
  const y1 = FLOOR.y + 10;
  const d = (y1 - WIN_B) * SHAFT_K;
  c.fillStyle = vgrad(c, WIN_B, y1, [[0, `rgba(${col},${a})`], [0.6, `rgba(${col},${a * 0.5})`], [1, `rgba(${col},0)`]]);
  fillPts(c, c.fillStyle, [[x0, WIN_B], [x1, WIN_B], [x1 + d, y1], [x0 + d, y1]]);
}
function bakeLight(C) {
  const [bx, by, bw, bh] = BOX;
  const LM = canvas(Math.ceil(bw * LK), Math.ceil(bh * LK));
  const LA = canvas(Math.ceil(bw * LK), Math.ceil(bh * LK));
  const m = LM.getContext('2d');
  const a = LA.getContext('2d');
  for (const c of [m, a]) {
    c.scale(LK, LK);
    c.translate(-bx, -by);
  }
  const at = (y) => Math.max(0, Math.min(1, (y - by) / bh));
  // The hall's own light: cool and deep, black up in the roof, a little more down where everyone fights, black again down the shafts.
  m.fillStyle = vgrad(m, by, by + bh, [[0, C.base[0]], [at(-150), C.base[1]], [at(40), C.base[2]], [at(200), C.base[3]], [at(400), C.base[4]], [at(FLOOR.y + 20), C.base[5]], [at(LAVA_Y - 30), '#3a2420'], [at(LAVA_Y + 120), '#6a3418'], [1, '#6a3418']]);
  m.fillRect(bx, by, bw, bh);
  // The night keeps its own light through the glass.
  // Not over Two's alcove: the wall (and its windows) is cut away there, and a lit strip showed down its back.
  m.save();
  m.beginPath();
  // Nor past the bay's ends: the end walls stand in front there.
  m.rect(0, by, ALC.x0, bh);
  m.rect(ALC.x1, by, BAY_W - ALC.x1, bh);
  m.clip();
  m.fillStyle = 'rgb(214,222,245)';
  for (const [wx, ww] of WINDOWS) m.fillRect(wx, WIN_T, ww, WIN_B - WIN_T);
  m.restore();
  m.globalCompositeOperation = 'lighter';
  // Under the windows a cold wash on the wall; three of them put a faint shaft down across the hall.
  for (const w of WINDOWS) if ((w[0] + w[1] < ALC.x0 || w[0] > ALC.x1) && w[0] > 0 && w[0] + w[1] < BAY_W) glow(m, '96,112,156', w[0] + w[1] / 2, WIN_B + 30, w[1] * 0.75, 0.32, 60);
  for (const i of SHAFTS) if (WINDOWS[i]) for (const [grow, k] of [[16, 0.3], [6, 0.4], [0, 0.6]]) shaft(m, WINDOWS[i], '110,128,176', 0.28 * k, grow);
  // The lamps: a cone each, a wide warm wash, a hot core round the shade.
  for (const [x, y] of LAMPS) {
    cone(m, C.cone, x, y + 4, 15, FLOOR.y + 24, coneHalf(FLOOR.y + 20 - y), 0.95);
    glow(m, C.wash, x, y + 80, 250, 0.42, 210);
    glow(m, C.core, x, y + 4, 56, 0.95, 34);
    // Up onto the trusses and the roof over it.
    glow(m, C.truss, x, PIVOT_Y + 20, 150, 0.32, 90);
  }
  // A pool on every top a cone reaches, and a little bounce off every top so whoever stands there never goes black.
  for (const pl of PL) {
    for (const [x, y] of LAMPS) {
      const d = pl.y - y;
      if (d < 20) continue;
      const half = coneHalf(d);
      const a0 = Math.max(pl.x, x - half);
      const a1 = Math.min(pl.x + pl.w, x + half);
      if (a1 > a0) glow(m, C.pool, (a0 + a1) / 2, pl.y - 3, (a1 - a0) / 2 + 26, 0.85 * Math.max(0.5, 1 - d / 460), 22);
    }
    glow(m, C.bounce, pl.x + pl.w / 2, pl.y - 24, pl.w / 2 + 30, 0.6, 36);
    // The top's own line: a thin bright band along it, so every top is the brightest line in its part of the hall.
    glow(m, C.line, pl.x + pl.w / 2, pl.y - 1, pl.w / 2 + 8, 0.5, 6);
  }
  // Two in its alcove under one caged bulb: a small pool, so it stands dark with its edges caught.
  glow(m, C.two, TWO_LAMP[0], TWO_LAMP[1] + 110, 120, 0.36, 160);
  glow(m, C.twoCore, TWO_LAMP[0], TWO_LAMP[1] + 6, 34, 0.9, 24);
  // His drawing's little lamp; the crane cab lit inside (Greg in its window).
  glow(m, C.sheet, 1362, 120, 90, 0.28, 60);
  glow(m, C.cab, CAB.x + CAB.w / 2, CAB.y + 32, CAB.w * 0.55, 0.55, 26);
  // The metal from below: orange up every front, strongest at the bottom; hotter straight up the holes.
  m.fillStyle = vgrad(m, FLOOR.y - 60, LAVA_Y + 60, [[0, 'rgba(255,120,44,0)'], [0.45, 'rgba(255,120,44,.22)'], [1, 'rgba(255,150,70,.75)']]);
  m.fillRect(bx, FLOOR.y - 60, bw, LAVA_Y + 220 - FLOOR.y);
  for (const [h0, h1] of HOLES) glow(m, '255,130,50', (h0 + h1) / 2, LAVA_Y - 20, (h1 - h0) * 0.9 + 40, 0.5, 120);
  m.globalCompositeOperation = 'source-over';
  // The holes: darkest right under the lips, the dark falling away down the shaft to the metal's glow.
  for (const [h0, h1] of HOLES) {
    for (const [grow, al] of [[0, 0.55], [6, 0.22], [12, 0.1]]) {
      m.fillStyle = vgrad(m, FLOOR.y - 16, LAVA_Y, [[0, `rgba(6,5,5,${al})`], [0.45, `rgba(10,8,6,${al * 0.5})`], [1, 'rgba(10,8,6,0)']]);
      m.fillRect(h0 - grow, FLOOR.y - 16, h1 - h0 + grow * 2, LAVA_Y - FLOOR.y + 16);
    }
  }
  // Shadows: each ledge blocks every lamp over it, so under it a wedge falls away from that lamp, soft at its edges (three passes).
  for (const pl of PL) {
    if (pl.big) continue;
    const top = pl.y + thOf(pl);
    for (const [x, y] of LAMPS) {
      const d = pl.y - y;
      if (d < 20) continue;
      const half = coneHalf(d);
      if (pl.x > x + half + 40 || pl.x + pl.w < x - half - 40) continue;
      const len = Math.min(170, FLOOR.y + 10 - top);
      if (len < 8) continue;
      const k0 = (pl.x - x) / (top - y);
      const k1 = (pl.x + pl.w - x) / (top - y);
      for (const [grow, al] of [[0, 0.24], [8, 0.13], [18, 0.07]]) {
        const fill = vgrad(m, top - 4, top + len, [[0, `rgba(6,7,10,${al})`], [1, 'rgba(6,7,10,0)']]);
        WB.quad(m, [[pl.x - grow, top - 4], [pl.x + pl.w + grow, top - 4], [pl.x + pl.w + grow + k1 * len, top + len], [pl.x - grow + k0 * len, top + len]], fill);
      }
    }
    // Its contact shade right under it, on whatever stands below.
    m.fillStyle = vgrad(m, top - 2, top + 26, [[0, 'rgba(6,7,10,.3)'], [1, 'rgba(6,7,10,0)']]);
    m.fillRect(pl.x - 6, top - 2, pl.w + 12, 28);
  }
  // The air: haze round the lamps, the night's shafts faint in it, the metal's heat low down.
  a.fillStyle = '#000';
  a.fillRect(bx, by, bw, bh);
  a.globalCompositeOperation = 'lighter';
  for (const [x, y] of LAMPS) glow(a, C.haze, x, y + 150, 210, 0.05, 180);
  for (const i of SHAFTS) if (WINDOWS[i]) for (const [grow, k] of [[14, 0.35], [0, 0.65]]) shaft(a, WINDOWS[i], '120,140,190', 0.07 * k, grow);
  // Dec 9, later (Adrian: the lava too bright, "it's not the focal point of this battle"): half what it was over the pit.
  a.fillStyle = vgrad(a, LAVA_Y - 70, LAVA_Y + 40, [[0, 'rgba(255,110,40,0)'], [1, 'rgba(255,110,40,.08)']]);
  // Down the whole pit (Dec 9): it stopped at LAVA_Y + 40, a ruled step across the metal now that the pit shows.
  a.fillRect(bx, LAVA_Y - 70, bw, 290);
  return { LM, LA };
}
// ---------- The molten pit (Dec 9, Adrian: "like the Drowned Way's water", a surface you see the whole of; then lava poppings and
// stuff sunken in it; then "I don't like those blacks, I want it just lava", with a bubbling sound and particles) ----------
// One sheet of metal at LAVA_Y in the bay's own perspective, from the back wall's foot (z = WZ) to the bottom of the picture: its far
// part behind the floors (drawPitBack, seen through the holes), its near part over everyone (drawPit), so every floor stands in it and
// a fall goes under it. Two tiles seen from straight above, baked once (bakePit), drifting opposite ways so the patches churn. Laid in
// thin rows at one depth scale across, squashed hard at the wall and opening up toward you down the picture, so it reads as a plane seen
// at a slant. Live on it: bubbles that swell, burst and spit (each pop heard, `lavapop`; the boil a bed, `lava`), embers rising, the
// heat breathing, scrap sunk in it (a cog, a girder, a pipe, a drum, a crate, a chain), smaller and flatter further back; the near edge
// laps the floors' feet; the edges against the end walls run their perspective lines. Mine, unseen.
const PIT_TW = 960;
const PIT_TD = 300;
const PIT_K = 2.5;
// Where LAVA_Y is drawn at the wall's foot and at the floors' fronts.
const PIT_TOP = VY + (LAVA_Y - VY) * sOf(WZ);
const PIT_EDGE = VY + (LAVA_Y - VY) * sOf(-DZ);
// The squash down the picture: c(y) = SQ0 + SQ_A (y - PIT_TOP), up to SQ_MAX; a tile row per 1 / c screen units.
const SQ0 = 0.38;
const SQ_A = 0.0058;
const SQ_MAX = 1.3;
const SQ_Y = PIT_TOP + (SQ_MAX - SQ0) / SQ_A;
const squash = (y) => Math.min(SQ_MAX, SQ0 + SQ_A * Math.max(0, y - PIT_TOP));
const pitV = (y) => Math.min(PIT_TD - 0.01, y < SQ_Y ? Math.log(squash(y) / SQ0) / SQ_A : Math.log(SQ_MAX / SQ0) / SQ_A + (y - SQ_Y) / SQ_MAX);
// The depth scale of the metal drawn at height y.
const pitS = (y) => (y - VY) / (LAVA_Y - VY);
// Every row of the metal, and what sits on it, is laid across at one depth scale: a scale per row shifted each row against the last
// and stepped every slanted edge (round 2 of /rate, Dec 9).
const PIT_S0 = pitS(PIT_EDGE);
// How big a thing on the metal is drawn at height y: its true depth, and the squash's slant on top, so the far ones read further.
const pitSize = (y) => pitS(y) * Math.min(1.1, 0.55 + 0.5 * squash(y));
// The end walls stand in it down to their front edge (endWalls, z -90).
const END_S = sOf(-90);
let PIT = null;
let PIT_SHADE = null;
let PIT_FADE = null;
let PIT_Q = 2;
// Each bubble slot's round, armed while it swells, so its pop plays once.
const POP = [];

// A patch's outline drawn as a rounded blob through its edges' middles (no corners, no straight edges), scaled k round its middle.
function blob(t, x, y, pts, k = 1) {
  const n = pts.length;
  const mid = (i) => [x + ((pts[i % n][0] + pts[(i + 1) % n][0]) / 2) * k, y + ((pts[i % n][1] + pts[(i + 1) % n][1]) / 2) * k];
  t.beginPath();
  t.moveTo(...mid(n - 1));
  for (let i = 0; i < n; i++) t.quadraticCurveTo(x + pts[i][0] * k, y + pts[i][1] * k, ...mid(i));
  t.closePath();
}
// A soft patch of colour, drawn out along the flow, its edge fading in three steps; again across the seam, so the tile wraps.
function softBlob(t, r, x, y, rad, col) {
  const n = 7 + Math.floor(r() * 3);
  const a0 = r() * TAU;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = a0 + (i / n) * TAU + (r() - 0.5) * 0.6;
    const rr = rad * (0.7 + r() * 0.5);
    return [Math.cos(a) * rr * 1.7, Math.sin(a) * rr];
  });
  t.fillStyle = col;
  for (const [k, al] of [[1.3, 0.18], [1.12, 0.3], [0.95, 0.5]]) {
    t.globalAlpha = al;
    for (const ox of [-PIT_TW, 0, PIT_TW]) {
      blob(t, x + ox, y, pts, k);
      t.fill();
    }
  }
  t.globalAlpha = 1;
}
// Dec 9, latest (Adrian: the crust "so bad and unnatural", "I don't like those blacks, I want it just lava"): no crust, no black. Two
// tiles: the body, molten orange with deeper red-orange and brighter patches; and the churn, yellow-hot and deep patches laid over it
// and drifting the other way, so the patches seem to roll and change shape as they cross.
function bakePit() {
  const mk = (paint) => {
    const c = canvas(PIT_TW * PIT_K, PIT_TD * PIT_K);
    const t = c.getContext('2d');
    t.scale(PIT_K, PIT_K);
    paint(t);
    return c;
  };
  const body = mk((t) => {
    t.fillStyle = '#86341a';
    t.fillRect(0, 0, PIT_TW, PIT_TD);
    const r = seeded(611);
    for (let i = 0; i < 60; i++) softBlob(t, r, r() * PIT_TW, r() * PIT_TD, 10 + r() * 26, i % 3 ? '#6a2612' : '#5c200f');
    for (let i = 0; i < 45; i++) softBlob(t, r, r() * PIT_TW, r() * PIT_TD, 6 + r() * 16, i % 2 ? '#9a421c' : '#a64c20');
  });
  const churn = mk((t) => {
    const r = seeded(733);
    for (let i = 0; i < 40; i++) softBlob(t, r, r() * PIT_TW, r() * PIT_TD, 8 + r() * 22, i % 3 ? '#b45c28' : '#c4703a');
    for (let i = 0; i < 30; i++) softBlob(t, r, r() * PIT_TW, r() * PIT_TD, 10 + r() * 24, '#5a1e0e');
  });
  PIT = { body, churn };
}

// ---------- Scrap sunk in the metal: what fell in from the bay, only the part above the surface ----------
// Each baked once upright, origin at the waterline's middle, lit orange from the metal below. [width, height] in world units.
const SCRAP_BOX = { gear: [46, 26], beam: [58, 44], pipe: [36, 42], drum: [40, 28], crate: [44, 32], chain: [62, 20] };
const SCRAP = {};
const IRON = ['#0f0d0c', '#2a2724', '#44403b', '#5e5852'];
function scrapSprite(kind) {
  const [w, h] = SCRAP_BOX[kind];
  const k = 2;
  const c = canvas(w * k, (h + 2) * k);
  const t = c.getContext('2d');
  t.scale(k, k);
  t.translate(w / 2, h);
  t.beginPath();
  t.rect(-w / 2, -h, w, h + 0.6);
  t.clip();
  t.lineJoin = t.lineCap = 'round';
  if (kind === 'gear') {
    // A cog on its edge, a third of it under.
    t.save();
    t.translate(0, 6);
    t.rotate(0.18);
    t.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      const R = i % 2 ? 15 : 18.5;
      t.lineTo(Math.cos(a - 0.1) * R, Math.sin(a - 0.1) * R);
      t.lineTo(Math.cos(a + 0.1) * R, Math.sin(a + 0.1) * R);
    }
    t.closePath();
    t.fillStyle = IRON[1];
    t.fill();
    t.strokeStyle = IRON[0];
    t.lineWidth = 1.4;
    t.stroke();
    ell(t, IRON[2], 0, 0, 11, 11);
    for (let i = 0; i < 4; i++) {
      const a = (i * TAU) / 4 + 0.4;
      ell(t, IRON[0], Math.cos(a) * 6.5, Math.sin(a) * 6.5, 2.4, 1.8, a);
    }
    ell(t, IRON[3], 0, 0, 3.2, 3.2);
    ell(t, IRON[0], 0, 0, 1.4, 1.4);
    t.strokeStyle = 'rgba(230,220,200,.25)';
    t.lineWidth = 1;
    t.beginPath();
    t.arc(0, 0, 10.5, 3.6, 5.2);
    t.stroke();
    t.restore();
  } else if (kind === 'beam') {
    // A girder driven in at a slant, its cut end up: flanges, web, rivets, the I of its end.
    t.save();
    t.rotate(-0.95);
    t.fillStyle = IRON[0];
    t.fillRect(-7, -7, 55, 14);
    t.fillStyle = IRON[1];
    t.fillRect(-6, -3.4, 52, 6.8);
    t.fillStyle = IRON[2];
    t.fillRect(-6, -6, 52, 2.6);
    t.fillRect(-6, 3.4, 52, 2.6);
    t.fillStyle = 'rgba(230,220,200,.2)';
    t.fillRect(-6, -6, 52, 0.8);
    for (let x = 2; x < 44; x += 7) ell(t, IRON[3], x, 0, 0.9, 0.9);
    t.fillStyle = 'rgba(120,58,30,.45)';
    t.fillRect(14, -3, 9, 5);
    t.fillStyle = IRON[3];
    t.fillRect(45, -6, 3, 12);
    t.fillStyle = IRON[0];
    t.fillRect(45.6, -3.2, 1.8, 6.4);
    t.restore();
  } else if (kind === 'pipe') {
    // A pipe's elbow standing out, its open end turned over.
    const path = (dx) => {
      t.beginPath();
      t.moveTo(-8 + dx, 2);
      t.lineTo(-8 + dx, -20);
      t.quadraticCurveTo(-8 + dx, -32 + dx, 6, -32 + dx);
      t.lineTo(12, -32 + dx);
    };
    path(0);
    t.strokeStyle = IRON[0];
    t.lineWidth = 10;
    t.stroke();
    t.strokeStyle = IRON[2];
    t.lineWidth = 7.5;
    t.stroke();
    path(-2.4);
    t.strokeStyle = 'rgba(220,210,190,.28)';
    t.lineWidth = 1.6;
    t.stroke();
    t.fillStyle = IRON[3];
    t.fillRect(-13.5, -15, 11, 3);
    ell(t, IRON[3], 12.5, -32, 2.2, 4.8);
    ell(t, '#050303', 12.9, -32, 1.3, 3.3);
  } else if (kind === 'drum') {
    // One of his oil drums, charred, half gone under, tipped.
    t.save();
    t.rotate(0.32);
    t.fillStyle = hgrad(t, -11, 11, [[0, '#1e0c09'], [0.6, '#40180f'], [0.85, '#5a2418'], [1, '#2a100b']]);
    t.fillRect(-11, -22, 22, 28);
    t.strokeStyle = IRON[0];
    t.lineWidth = 1.2;
    t.strokeRect(-11, -22, 22, 28);
    for (const y of [-15, -6]) {
      t.fillStyle = IRON[0];
      t.fillRect(-11, y, 22, 1.6);
      t.fillStyle = 'rgba(230,200,170,.18)';
      t.fillRect(-11, y + 1.6, 22, 0.7);
    }
    ell(t, '#1a0a08', 0, -22, 11, 3.2);
    t.strokeStyle = '#5a2a20';
    t.lineWidth = 1;
    t.beginPath();
    t.ellipse(0, -22, 11, 3.2, 0, 0, TAU);
    t.stroke();
    t.restore();
  } else if (kind === 'crate') {
    // A parts crate gone in corner first, burnt black at the bottom.
    t.save();
    t.rotate(0.62);
    t.fillStyle = '#2c1c10';
    t.fillRect(-13, -27, 26, 27);
    t.strokeStyle = '#140c07';
    t.lineWidth = 1;
    for (const y of [-18, -9]) {
      t.beginPath();
      t.moveTo(-13, y);
      t.lineTo(13, y);
      t.stroke();
    }
    t.strokeStyle = '#3e2a18';
    t.lineWidth = 3;
    t.beginPath();
    t.moveTo(-11, -2);
    t.lineTo(11, -25);
    t.stroke();
    t.strokeStyle = '#0e0805';
    t.lineWidth = 1.6;
    t.strokeRect(-13, -27, 26, 27);
    t.strokeStyle = 'rgba(232,196,146,.3)';
    t.lineWidth = 1;
    t.beginPath();
    t.moveTo(-12.5, 0);
    t.lineTo(-12.5, -26.5);
    t.lineTo(12.5, -26.5);
    t.stroke();
    t.restore();
  } else {
    // A length of chain arching out of the metal and back in.
    for (let i = 0; i <= 6; i++) {
      const u = i / 6;
      const x = -27 + u * 54;
      const y = -Math.sin(u * Math.PI) * 15 + 2;
      const a = Math.atan2(-Math.cos(u * Math.PI) * 15 * Math.PI, 54);
      for (const [col, lw] of [[IRON[0], 2.8], [IRON[2], 1.6]]) {
        t.strokeStyle = col;
        t.lineWidth = lw;
        t.beginPath();
        t.ellipse(x, y, 5.4, i % 2 ? 1.5 : 3.2, a, 0, TAU);
        t.stroke();
      }
    }
  }
  // Lit from below by the metal, strongest at the waterline.
  t.globalCompositeOperation = 'source-atop';
  t.fillStyle = vgrad(t, 0, -h * 0.6, [[0, 'rgba(255,118,40,.7)'], [0.35, 'rgba(230,88,30,.22)'], [1, 'rgba(200,80,30,0)']]);
  t.fillRect(-w / 2, -h, w, h + 1);
  // A dark outline round the whole piece (round 3: without it the scrap read as glass against the metal).
  const o = canvas(c.width, c.height);
  const og = o.getContext('2d');
  for (let a = 0; a < 8; a++) og.drawImage(c, Math.round(Math.cos((a * TAU) / 8) * 2.4), Math.round(Math.sin((a * TAU) / 8) * 2.4));
  og.globalCompositeOperation = 'source-in';
  og.fillStyle = '#0a0605';
  og.fillRect(0, 0, o.width, o.height);
  og.globalCompositeOperation = 'source-over';
  og.drawImage(c, 0, 0);
  return { c: o, w, h };
}
// [world x, depth (0 at the floors' fronts or the wall's foot, 1 nearest), kind, which way it faces]
const SCRAP_NEAR = [[64, 0.55, 'drum', 1], [330, 0.2, 'beam', 1], [522, 0.78, 'gear', 1], [760, 0.42, 'chain', 1], [1012, 0.68, 'crate', -1], [1226, 0.3, 'pipe', 1], [1468, 0.62, 'gear', -1], [1702, 0.32, 'beam', -1]];
const SCRAP_FAR = [[78, 0.35, 'pipe', -1], [512, 0.45, 'crate', 1], [918, 0.6, 'chain', 1], [1222, 0.4, 'beam', -1], [1680, 0.5, 'drum', -1]];
const nearY = (d) => PIT_EDGE + 16 + d * 62;
const farY = (d) => PIT_TOP + 5 + d * (PIT_EDGE - PIT_TOP - 9);
// One piece, the metal swelling round its foot. add: only its glow (the bright lip round the foot, over the hall's light).
function drawScrap(g, vx, [wx, , kind, face], y, now, i, l, r, add) {
  const s = pitSize(y);
  const c = squash(y);
  const x = vx + (wx - vx) * PIT_S0;
  const sp = (SCRAP[kind] ??= scrapSprite(kind));
  if (x + sp.w * s < l || x - sp.w * s > r) return;
  const rx = sp.w * 0.4 * s;
  const ry = Math.max(1, rx * c * 0.42);
  if (add) {
    glow(g, '255,120,40', x, y, rx * 1.5, 0.15, ry * 3);
    return;
  }
  const bob = Math.sin(now / 1900 + i * 2.3) * 0.7 * s;
  ell(g, 'rgba(150,40,12,.75)', x, y, rx * 1.1, ry * 1.1);
  g.save();
  g.translate(x, y + bob);
  g.scale(face * s, s);
  g.drawImage(sp.c, -sp.w / 2, -sp.h, sp.w, sp.h + 2);
  g.restore();
  // The metal's front lip swelling over its foot.
  g.fillStyle = 'rgba(170,52,16,.8)';
  g.beginPath();
  g.ellipse(x, y + 0.4, rx * 1.1, ry * 1.1, 0, 0, Math.PI);
  g.fill();
}

// A tile laid on the plane from height y0 to y1 across [l, r], drifted `off`. pad: overlap the rows (opaque tiles only). al(y): each
// row's alpha, if it varies.
function layPit(g, vx, c, y0, y1, off, l, r, step, pad, al) {
  for (let ya = y0; ya < y1; ya += step) {
    const yb = Math.min(y1, ya + step);
    if (al) {
      const a = al((ya + yb) / 2);
      if (a <= 0.005) continue;
      g.globalAlpha = a;
    }
    const s = PIT_S0;
    const va = pitV(ya);
    const vb = Math.max(va + 0.01, pitV(yb));
    const wl = vx + (l - vx) / s;
    const wr = vx + (r - vx) / s;
    for (let x = Math.floor((wl - off) / PIT_TW) * PIT_TW + off; x < wr; x += PIT_TW) {
      g.drawImage(c, 0, va * PIT_K, c.width, (vb - va) * PIT_K, vx + (x - vx) * s - pad, ya - pad, PIT_TW * s + pad * 2, yb - ya + pad * 2);
    }
  }
}
// The metal's outline from y0 down to y1: inside the end walls (each a straight perspective line to its front edge, then straight down),
// its top edge `edge(x)`.
function pitClip(g, vx, y0, y1, edge) {
  const yEnd = Math.min(y1, VY + (LAVA_Y - VY) * END_S);
  const xl = (s) => vx * (1 - s);
  const xr = (s) => vx + (BAY_W - vx) * s;
  const s0 = pitS(y0);
  g.beginPath();
  g.moveTo(xl(s0), edge(xl(s0)));
  for (let x = xl(s0) + 12; x < xr(s0); x += 12) g.lineTo(x, edge(x));
  g.lineTo(xr(s0), edge(xr(s0)));
  g.lineTo(xr(pitS(yEnd)), yEnd);
  g.lineTo(xr(pitS(yEnd)), y1);
  g.lineTo(xl(pitS(yEnd)), y1);
  g.lineTo(xl(pitS(yEnd)), yEnd);
  g.closePath();
  g.clip();
}
// The body creeps one way, the churn the other, slowly.
const drift = (now, v) => ((((now / 1000) * v) % PIT_TW) + PIT_TW) % PIT_TW;
// Where the metal laps the floors' fronts: slow, as metal is.
const nearEdge = (x, now) => PIT_EDGE + Math.sin(x / 47 + now / 900) * 1.4 + Math.sin(x / 19 - now / 610) * 0.7;
// A live thing's turn: slot i comes round every `per` ms; which round it is, and how far into it (0 to 1).
function turn(now, i, per0, per1) {
  const per = per0 + h2(i, 5) * (per1 - per0);
  const tt = now + h2(i, 6) * per;
  return [Math.floor(tt / per), (tt % per) / per, per];
}

// The far part, between the back wall's foot and the floors' fronts: behind every piece (drawBay), seen through the holes.
function drawPitBack(g, vx, eye, now) {
  if (!PIT) bakePit();
  const low = PIT_Q < 1.2;
  const l = eye.l - 20;
  const r = eye.l + eye.w + 20;
  const y1 = PIT_EDGE + 4;
  g.save();
  pitClip(g, vx, PIT_TOP - 3, y1, (x) => PIT_TOP - 1 + Math.sin(x / 61 + now / 1300) * 1 + Math.sin(x / 23) * 0.6);
  layPit(g, vx, PIT.body, PIT_TOP - 3, y1, drift(now, 6), l, r, low ? 4 : 2, 0.3);
  g.globalAlpha = 0.5;
  layPit(g, vx, PIT.churn, PIT_TOP - 3, y1, drift(now, -9), l, r, low ? 4 : 2, 0);
  g.globalAlpha = 1;
  // Darker in under the wall, where the floors hide the light.
  g.fillStyle = PIT_SHADE ??= vgrad(g, PIT_TOP - 3, y1, [[0, 'rgba(110,26,8,.35)'], [1, 'rgba(110,26,8,0)']]);
  g.fillRect(l, PIT_TOP - 3, r - l, y1 - PIT_TOP + 3);
  // Its lip on the wall's foot: a broken bright line.
  for (let n = Math.floor(l / 29); n * 29 < r; n++) {
    const x = n * 29 + h2(n, 81) * 16;
    const k = Math.sin(now / 760 + n * 2.1);
    g.fillStyle = `rgba(255,170,80,${(0.12 + 0.14 * k * h2(n, 82)).toFixed(3)})`;
    g.beginPath();
    g.ellipse(x, PIT_TOP - 1 + Math.sin(x / 61 + now / 1300), Math.max(0.5, 3 + 3 * k), 0.6, 0, 0, TAU);
    g.fill();
  }
  g.restore();
  SCRAP_FAR.forEach((it, i) => {
    drawScrap(g, vx, it, farY(it[1]), now, i + 20, l, r, false);
    drawScrap(g, vx, it, farY(it[1]), now, i + 20, l, r, true);
  });
}
// The near part, laid over everything below the floors (in front of the fighters, so a fall goes under it). add: over the hall's light,
// what burns: the channels again (none at the edge, so the holes show no seam with the far part), the heat breathing in them, the
// glow round the scrap's feet, the bubbles and their spit, embers.
export function drawPit(g, eye, now, add = false) {
  if (!PIT) bakePit();
  const low = PIT_Q < 1.2;
  const vx = eye.l + eye.w / 2;
  const l = eye.l - 20;
  const r = eye.l + eye.w + 20;
  const b = eye.t + eye.h + 20;
  if (b <= PIT_EDGE) return;
  const step = low ? 6 : 3;
  // Rows on the metal live things use: from just off the floors' fronts to the bottom of the picture.
  const rowY = (u) => PIT_EDGE + 8 + u * Math.max(8, Math.min(b - 12, PIT_EDGE + 100) - PIT_EDGE - 8);
  const wxAt = (y, wx) => vx + (wx - vx) * PIT_S0;
  g.save();
  pitClip(g, vx, PIT_EDGE - 3, b, (x) => nearEdge(x, now));
  if (!add) {
    layPit(g, vx, PIT.body, PIT_EDGE - 3, b, drift(now, 6), l, r, step, 0.3);
    g.globalAlpha = 0.5;
    layPit(g, vx, PIT.churn, PIT_EDGE - 3, b, drift(now, -9), l, r, step * 2, 0);
    g.globalAlpha = 1;
    // The lip against the floors' fronts (and across the holes): a broken bright ripple, never one line.
    for (let n = Math.floor(l / 21); n * 21 < r; n++) {
      const x = n * 21 + h2(n, 71) * 14;
      const k = Math.sin(now / 820 + n * 2.3);
      g.globalAlpha = Math.max(0, 0.08 + 0.12 * k * h2(n, 72));
      ell(g, '#ffba60', x + k * 2, nearEdge(x, now) + 0.6, Math.max(0.5, 3.5 + 3.5 * k), 0.8);
    }
    g.globalAlpha = 1;
    // Dimmer away from the floors (Adrian: not the focal point): the heat reads where the fight stands, the rest sinks back.
    g.fillStyle = PIT_FADE ??= vgrad(g, PIT_EDGE + 12, PIT_EDGE + 100, [[0, 'rgba(36,10,4,0)'], [1, 'rgba(36,10,4,.5)']]);
    g.fillRect(l, PIT_EDGE + 12, r - l, Math.max(0, b - PIT_EDGE - 12));
    g.restore();
    SCRAP_NEAR.forEach((it, i) => drawScrap(g, vx, it, nearY(it[1]), now, i, l, r, false));
    return;
  }
  // Its boil, heard while the pit is drawn (the bed fades by itself when it isn't).
  setBeds({ lava: 0.7 });
  g.globalCompositeOperation = 'lighter';
  // The heat breathing: broad soft swells of light coming and going on the metal.
  for (let i = 0; i < (low ? 4 : 9); i++) {
    const [lap, u] = turn(now, i + 40, 5000, 9000);
    const y = rowY(h2(lap, 140 + i));
    const x = wxAt(y, 30 + h2(lap, 160 + i) * (BAY_W - 60));
    const s = pitSize(y);
    glow(g, '255,120,40', x, y, (60 + h2(lap, 180 + i) * 60) * s, 0.07 * Math.sin(Math.PI * u), (60 + h2(lap, 180 + i) * 60) * s * squash(y) * 0.45);
  }
  g.restore();
  g.save();
  // The footings: the heat licking up them where they stand in it, soft, uneven pools along the edge, breathing.
  g.globalCompositeOperation = 'lighter';
  for (let x = Math.floor(l / 90) * 90; x < r; x += 90) {
    const k = h2(Math.round(x / 90), 31);
    glow(g, '255,110,40', x + k * 60, PIT_EDGE - 4, 50 + k * 40, (0.08 + 0.05 * k) * (0.85 + 0.15 * Math.sin(now / 700 + k * 9)), 12 + k * 8);
  }
  SCRAP_NEAR.forEach((it, i) => drawScrap(g, vx, it, nearY(it[1]), now, i, l, r, true));
  // Embers off the metal: a fleck rising, swaying, gone.
  for (let i = 0; i < (low ? 6 : 16); i++) {
    const [lap, u] = turn(now, i + 60, 1800, 3400);
    const y0 = rowY(h2(lap, 200 + i));
    const x0 = wxAt(y0, 20 + h2(lap, 220 + i) * (BAY_W - 40));
    const rise = (30 + h2(lap, 240 + i) * 50) * u;
    g.globalAlpha = Math.sin(Math.PI * u) * 0.5;
    g.fillStyle = u < 0.5 ? '#ffd07a' : '#ff8a3a';
    g.fillRect(x0 + Math.sin(u * 6 + i) * 5, y0 - rise, 1.4, 1.4);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  // Bubbles: one swells up out of the metal, bright, thin-skinned; bursts; a ring runs out and the spit falls back.
  for (let i = 0; i < (low ? 4 : 10); i++) {
    const [lap, u, per] = turn(now, i, 2400, 5200);
    const y = rowY(h2(lap, 40 + i));
    const x = wxAt(y, 20 + h2(lap, 60 + i) * (BAY_W - 40));
    const s = pitSize(y);
    const c = squash(y);
    const rr = (4 + h2(lap, 80 + i) * 7) * s;
    if (x < l - 30 || x > r + 30) continue;
    // Its pop heard as it bursts, from its side, louder nearer.
    if (u < 0.6) POP[i] = lap;
    else if (POP[i] === lap) {
      POP[i] = -1;
      if (x > eye.l && x < eye.l + eye.w) playAt('lavapop', (x - vx) / (eye.w / 2), 0.35 + 0.45 * Math.min(1, (y - PIT_EDGE) / 90));
    }
    if (u < 0.6) {
      const k = u / 0.6;
      const rx = rr * (0.3 + 0.7 * k);
      const hh = rr * 0.9 * k;
      g.globalAlpha = 0.5 * k;
      ell(g, '#ffb860', x, y, rx * 1.6, rx * 1.6 * c * 0.45);
      g.globalAlpha = 1;
      g.fillStyle = k < 0.4 ? '#9a3c16' : '#d06a2a';
      g.beginPath();
      g.ellipse(x, y, rx, Math.max(0.5, hh), 0, Math.PI, 0);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(120,30,8,.7)';
      g.lineWidth = 0.8;
      g.stroke();
      if (k > 0.3) ell(g, 'rgba(255,220,160,.5)', x - rx * 0.35, y - hh * 0.6, rx * 0.24, Math.max(0.4, hh * 0.16));
    } else {
      const q = (u - 0.6) / 0.4;
      const tt = ((u - 0.6) * per) / 1000;
      if (q < 0.12) glow(g, '255,170,90', x, y - rr * 0.6, rr * 3, 0.35 * (1 - q / 0.12));
      g.strokeStyle = `rgba(255,190,100,${(0.4 * (1 - q) * (1 - q)).toFixed(3)})`;
      g.lineWidth = 1.8 * s;
      g.beginPath();
      g.ellipse(x, y, rr * (1 + 3 * q), Math.max(0.5, rr * (1 + 3 * q) * c * 0.45), 0, 0, TAU);
      g.stroke();
      g.fillStyle = q < 0.5 ? '#e8a860' : '#c86a2c';
      g.globalAlpha = 1 - q;
      for (let j = 0; j < 6; j++) {
        const vxj = (j - 2.5) * 9 * s * (0.6 + h2(lap * 7 + j, 90) * 0.8);
        const vyj = -(50 + h2(lap * 7 + j, 91) * 50) * s;
        const py = y - rr * 0.8 + vyj * tt + 0.5 * 320 * tt * tt;
        if (py < y) g.fillRect(x + vxj * tt - 0.8, py - 0.8, 1.6 * s, 1.6 * s);
      }
      g.globalAlpha = 1;
    }
  }
  g.restore();
}
// The lamps live: a stage change puts them all out for a beat, a slam makes them stutter.
function lampLevel(now) {
  const s = now - BAY.stage;
  let v = 1;
  if (s >= 0 && s < 900) v = s < 480 ? 0.15 : s < 560 ? 0.7 : s < 700 ? 0.25 : s < 760 ? 0.85 : s < 840 ? 0.4 : 1;
  const k = now - BAY.slam;
  if (k >= 0 && k < 520 && Math.floor(k / 65) % 3 === 0) v *= 0.55;
  // Stage 3's klaxon beat: the whole hall dips a touch while the blink runs down the lamps.
  const bt = now - (BAY.beat ?? -1e9);
  if (BAY.redAt && bt >= 0 && bt < 700) v *= 0.94;
  // Meltdown: they die one stutter at a time, down to almost nothing.
  if (BAY.out > 0.01) v *= 1 - 0.85 * BAY.out * (BAY.out < 0.95 && Math.floor(now / 70) % 5 === 0 ? 0.6 : 1);
  return v;
}
// Over everything in the fight, in world units: `eye` is what the camera shows. The grit under the light (lit where the lamps are), the
// map multiplied over everyone, the air added, then what burns: bulbs, beams, heat, sparks, embers; last the lens.
// Dec 10: `extra(c)` (a film's own lights, world units) adds into the map before it multiplies: hoistfilm.js's car falling out of the
// shaft, where the hall's map is black under the roof.
let XB = null;
export function drawBayOver(g, eye, now, extra) {
  // Red once his core is open, switched in the stage break's blackout (lampLevel), never faded across.
  const red = BAY.redAt && now - BAY.stage > 480;
  const key = red ? 'red' : 'warm';
  const { LM, LA } = (MAPS_LIT[key] ??= bakeLight(red ? REDS : WARM));
  setHallRed(red);
  const [bx, by] = BOX;
  const sx = (eye.l - bx) * LK;
  const sy = (eye.t - by) * LK;
  const sw = eye.w * LK;
  const sh = eye.h * LK;
  drawHallAir(g, eye);
  g.globalCompositeOperation = 'multiply';
  if (extra) {
    const W = 320;
    const H = Math.max(1, Math.round((W * eye.h) / eye.w));
    if (!XB || XB.width !== W || XB.height !== H) XB = canvas(W, H);
    const c = XB.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.drawImage(LM, sx, sy, sw, sh, 0, 0, W, H);
    c.globalCompositeOperation = 'lighter';
    const k = W / eye.w;
    c.setTransform(k, 0, 0, k, -eye.l * k, -eye.t * k);
    extra(c);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
    g.drawImage(XB, eye.l, eye.t, eye.w, eye.h);
  } else g.drawImage(LM, sx, sy, sw, sh, eye.l, eye.t, eye.w, eye.h);
  const lv = lampLevel(now);
  if (lv < 0.99) {
    g.fillStyle = `rgba(40,42,52,${((1 - lv) * 0.75).toFixed(3)})`;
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
  drawPit(g, eye, now, true);
  drawHallGlow(g, eye, now, lv);
}
// The lens goes last of all, over his glow too (client.js after mech.js drawMechGlow).
export const drawBayLens = (g, eye, now) => drawHallLens(g, eye, now);
