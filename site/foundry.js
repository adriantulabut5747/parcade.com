// Area 16's forge, rebuilt Dec 5 (Adrian: the tap "looks so bad, unrealistic and doesn't feel connected", the ladle and the moulds
// too, the metal looks bad, the bricks zigzag; revamp the whole room). A foundry corner the way one works: a firebrick furnace on a
// stone plinth, iron hoops round it, an arched firebox, its tap block and a hinged launder (the trough the iron runs down) that drops
// onto the ladle's rim to fill it and is lifted clear by its chain as the ladle rises; the ladle a tapered, banded pot lined with
// firebrick; the moulds real sand flasks (drag, cope, clamps, a pouring cup and a riser); the iron white-hot with a slag skin, not lava.
// Every shape, size and colour mine. homeart.js calls these; the rules (homerun.js) and the ladle's path (homemap.js) are unchanged.
import { sprite, stamp } from './heroes.js';
import { TAU, glow, hgrad, seeded, vgrad } from './paint.js';
import { onPlane, pr } from './depth.js';
import { JUNGLE as J } from './rootwater.js';
import { h2 } from './mossart.js';
import { L1, LADLE, craneAt, ladleDrips } from './homemap.js';

const { rgb, blend, ell, seg, fillPts } = J;
const IR = [[14, 15, 18], [28, 30, 35], [46, 49, 55], [72, 76, 82], [118, 122, 128]];
// Firebrick: buff, not the wall's red, so the furnace reads as its own thing.
const FB = [[70, 50, 34], [112, 84, 58], [148, 114, 80], [182, 146, 104]];
const STONE = [[40, 37, 33], [66, 61, 55], [96, 90, 80], [132, 124, 110]];
const WOOD = [[40, 25, 15], [70, 44, 26], [104, 68, 38], [142, 98, 58]];
const BRASS = [[78, 56, 24], [138, 104, 46], [196, 160, 88]];
// Iron hot enough to run: white-yellow at its heart, orange at its edge; its skin of slag dark and cracked.
const HOT = ['#fff4cc', '#ffd27a', '#ff9a3a', '#d8561a'];
const SLAG = [[44, 30, 24], [70, 48, 36]];

export const FX = 5010;
// The furnace: its plinth, its body (wider at its foot), its cap, its hood.
const F = { plinth: L1 - 14, foot: 84, top: 250, head: 74, cap: 238, hoodTop: 192 };
// The tap block on the furnace's face, where the launder hangs from its hinge.
export const TAP = { x: 4950, y: 282 };
const LAUNDER = 54;
// The firebox's arch: its middle, the opening's half width, where it springs, its sill.
const ARCH = { x: FX, w: 28, spring: 366, sill: F.plinth };
// The moulds' height over the floor: the pour lands in the cup on top.
export const MOULD_H = 27;

// ---------- Small painters ----------
function rivets(g, x0, x1, y, step = 10, c = 'rgba(210,196,170,.3)') {
  for (let x = x0 + step / 2; x < x1; x += step) {
    ell(g, 'rgba(0,0,0,.45)', x + 0.5, y + 0.7, 1.3, 1.1);
    ell(g, c, x, y, 1.1, 0.9);
  }
}
// The furnace's outline at height y: its left and right faces (it narrows going up).
const bodyAt = (y) => {
  const k = (F.plinth - y) / (F.plinth - F.top);
  const hw = F.foot + (F.head - F.foot) * k;
  return [FX - hw, FX + hw];
};
// Courses of firebrick inside whatever is clipped: whole bricks, each its own tone, joints a shade darker than the brick.
function firebrick(g, x0, x1, y0, y1, seed, bw = 18, bh = 8) {
  g.fillStyle = rgb(blend(FB[0], [20, 14, 10], 0.4));
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let row = 0, y = y1 - bh; y > y0 - bh; row++, y -= bh) {
    const off = row % 2 ? bw / 2 : 0;
    for (let x = x0 - bw + off; x < x1 + bw; x += bw) {
      const v = h2(Math.round(x / bw) * 7 + row * 13, seed);
      const big = h2(Math.round(x / 70) + Math.round(y / 40) * 5, seed + 3);
      const c = blend(blend(FB[1], FB[2], v * 0.7), FB[0], big * 0.35);
      g.fillStyle = rgb(c);
      g.fillRect(x + 0.7, y + 0.7, bw - 1.4, bh - 1.4);
      // Its lit top edge, its worn corner.
      g.fillStyle = rgb(blend(c, [255, 232, 196], 0.14));
      g.fillRect(x + 0.7, y + 0.7, bw - 1.4, 1.1);
    }
  }
}
// A hoop round the furnace at height y: it bows a little at the middle, because the furnace is round.
function hoop(g, y, h = 6) {
  const [l, r] = bodyAt(y);
  const [l2, r2] = bodyAt(y + h);
  const bow = 2.4;
  const path = () => {
    g.beginPath();
    g.moveTo(l - 2, y);
    g.quadraticCurveTo(FX, y + bow * 2, r + 2, y);
    g.lineTo(r2 + 2, y + h);
    g.quadraticCurveTo(FX, y + h + bow * 2, l2 - 2, y + h);
    g.closePath();
  };
  g.fillStyle = vgrad(g, y, y + h + bow, [[0, rgb(IR[4])], [0.25, rgb(IR[3])], [0.7, rgb(IR[1])], [1, rgb(IR[0])]]);
  path();
  g.fill();
  for (let x = l + 8; x < r - 4; x += 14) {
    const u = (x - l) / (r - l);
    const dy = bow * 2 * 4 * u * (1 - u) * 0.5;
    ell(g, 'rgba(0,0,0,.5)', x + 0.5, y + h / 2 + dy + 0.6, 1.3, 1.1);
    ell(g, 'rgba(220,206,180,.35)', x, y + h / 2 + dy, 1.1, 0.9);
  }
}

// ---------- The wall: the furnace, its hood, its tap block (baked with the room) ----------
export function paintFurnace(g) {
  const r = seeded(4712);
  // Heat and smoke have browned the wall round it: a soft bloom, no edge.
  glow(g, '14,9,6', FX, F.top + 40, 170, 0.5, 150);
  // The plinth: dressed stone, a lit top, its foot in the floor's grime.
  const pl = [FX - F.foot - 12, FX + F.foot + 12];
  g.fillStyle = vgrad(g, F.plinth, L1, [[0, rgb(STONE[3])], [0.18, rgb(STONE[2])], [1, rgb(STONE[0])]]);
  g.beginPath();
  g.roundRect(pl[0], F.plinth, pl[1] - pl[0], L1 - F.plinth + 2, [3, 3, 0, 0]);
  g.fill();
  // Its top seen from above, worn hollow in front of the firebox and chipped along its nose, so no ruled edge.
  g.fillStyle = rgb(blend(STONE[3], [230, 200, 160], 0.12));
  g.beginPath();
  g.moveTo(pl[0] + 2, F.plinth + 3);
  for (let x = pl[0] + 2; x <= pl[1] - 2; x += 6) {
    const worn = Math.max(0, 1 - Math.abs(x - FX) / 46);
    g.lineTo(x, F.plinth - 0.5 + worn * 1.4 + (h2(x, 31) - 0.5) * 1.2);
  }
  g.lineTo(pl[1] - 2, F.plinth + 3);
  g.closePath();
  g.fill();
  for (let x = pl[0] + 26 + r() * 10; x < pl[1] - 10; x += 34 + r() * 16) {
    seg(g, 'rgba(0,0,0,.35)', 1, [[x, F.plinth + 3], [x - 1, L1]]);
    seg(g, 'rgba(255,236,206,.12)', 0.8, [[x + 1, F.plinth + 3], [x, L1]]);
  }
  // Scale and spilt sand round its foot.
  for (let k = 0; k < 14; k++) ell(g, rgb(blend(STONE[0], [90, 70, 48], r())), pl[0] + r() * (pl[1] - pl[0]), L1 - 0.5, 1 + r() * 2, 0.8);
  // The body: firebrick inside its outline, shaded round, the side carried round its right corner a shade darker.
  const out = () => {
    g.beginPath();
    const [l0, r0] = bodyAt(F.plinth);
    const [l1, r1] = bodyAt(F.top);
    g.moveTo(l0, F.plinth);
    g.lineTo(l1, F.top);
    g.lineTo(r1, F.top);
    g.lineTo(r0, F.plinth);
    g.closePath();
  };
  g.save();
  out();
  g.clip();
  // A riveted steel shell (a cupola: firebrick inside, iron outside), round: lit left of its middle, dark at both sides.
  g.fillStyle = hgrad(g, FX - F.foot, FX + F.foot, [[0, rgb(IR[0])], [0.16, rgb(IR[2])], [0.36, rgb(blend(IR[3], [200, 170, 140], 0.15))], [0.56, rgb(IR[2])], [0.84, rgb(IR[1])], [1, rgb(IR[0])]]);
  g.fillRect(FX - F.foot - 4, F.top, F.foot * 2 + 8, F.plinth - F.top);
  // Its plates' upright seams, following the taper, riveted.
  for (const u of [-0.62, -0.2, 0.24, 0.66]) {
    const [a0, b0] = bodyAt(F.plinth);
    const [a1, b1] = bodyAt(F.top);
    const xb = FX + (u * (b0 - a0)) / 2;
    const xt = FX + (u * (b1 - a1)) / 2;
    seg(g, 'rgba(0,0,0,.5)', 1.3, [[xb, F.plinth], [xt, F.top]]);
    seg(g, 'rgba(210,200,186,.16)', 0.8, [[xb + 1.5, F.plinth], [xt + 1.4, F.top]]);
    for (let y = F.top + 6; y < F.plinth - 4; y += 9) {
      const k = (y - F.top) / (F.plinth - F.top);
      const x = xt + (xb - xt) * k + 4;
      ell(g, 'rgba(0,0,0,.45)', x + 0.4, y + 0.6, 1.2, 1);
      ell(g, 'rgba(220,206,180,.3)', x, y, 1, 0.85);
    }
  }
  // The heat has tempered it: straw, brown and blue rings round the firebox, faint.
  glow(g, '150,90,40', FX, ARCH.spring, 110, 0.35, 90);
  glow(g, '70,80,110', FX, ARCH.spring - 30, 140, 0.12, 110);
  // Soot climbing from the mouth and the tap; heat low down.
  g.fillStyle = vgrad(g, F.top, ARCH.spring, [[0, 'rgba(10,7,5,.55)'], [0.6, 'rgba(10,7,5,.2)'], [1, 'rgba(10,7,5,0)']]);
  g.fillRect(FX - F.foot - 4, F.top, F.foot * 2 + 8, ARCH.spring - F.top);
  glow(g, '255,130,60', FX, ARCH.sill - 10, 90, 0.18, 50);
  g.restore();
  // Hoops, low to high.
  for (const y of [392, 340, 300, 262]) hoop(g, y);
  // The firebox's arch: wedge-shaped firebrick round it, a keystone, firebrick jambs down to an iron sill; inside, the fire.
  const A = ARCH;
  const R0 = A.w;
  const R1 = A.w + 12;
  g.fillStyle = '#0c0705';
  g.beginPath();
  g.moveTo(A.x - R0, A.sill);
  g.lineTo(A.x - R0, A.spring);
  g.arc(A.x, A.spring, R0, Math.PI, 0);
  g.lineTo(A.x + R0, A.sill);
  g.closePath();
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = vgrad(g, A.spring - R0, A.sill, [[0, 'rgba(60,18,8,.9)'], [0.6, 'rgba(150,50,16,.7)'], [1, 'rgba(255,140,50,.9)']]);
  g.fillRect(A.x - R0, A.spring - R0, R0 * 2, A.sill - A.spring + R0);
  // The fire bed: coals, the hottest at the middle.
  for (let k = 0; k < 16; k++) {
    const x = A.x - R0 + 3 + r() * (R0 * 2 - 6);
    const hot = 1 - Math.abs(x - A.x) / R0;
    fillPts(g, rgb(blend([120, 40, 14], [255, 210, 120], hot * 0.8 + r() * 0.2)), [[x - 4, A.sill], [x - 3, A.sill - 4 - r() * 3], [x + 2, A.sill - 5 - r() * 3], [x + 4, A.sill]]);
  }
  g.restore();
  // The firebrick breast the arch is cut through: the lining showing where the shell is open.
  g.save();
  g.beginPath();
  g.moveTo(A.x - R1 - 12, A.sill);
  g.lineTo(A.x - R1 - 12, A.spring - 6);
  g.arc(A.x, A.spring - 6, R1 + 12, Math.PI, 0);
  g.lineTo(A.x + R1 + 12, A.sill);
  g.closePath();
  g.moveTo(A.x - R0, A.sill);
  g.lineTo(A.x + R0, A.sill);
  g.lineTo(A.x + R0, A.spring);
  g.arc(A.x, A.spring, R0, 0, Math.PI, true);
  g.closePath();
  g.clip('evenodd');
  firebrick(g, A.x - R1 - 14, A.x + R1 + 14, A.spring - R1 - 20, A.sill, 63);
  g.fillStyle = vgrad(g, A.spring - R1 - 18, A.sill, [[0, 'rgba(10,7,5,.5)'], [1, 'rgba(10,7,5,.1)']]);
  g.fillRect(A.x - R1 - 14, A.spring - R1 - 20, (R1 + 14) * 2, A.sill - A.spring + R1 + 20);
  g.restore();
  // The shell's cut edge round the breast: a riveted iron frame.
  g.strokeStyle = rgb(IR[3]);
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(A.x - R1 - 13, A.sill - 3);
  g.lineTo(A.x - R1 - 13, A.spring - 6);
  g.arc(A.x, A.spring - 6, R1 + 13, Math.PI, 0);
  g.lineTo(A.x + R1 + 13, A.sill - 3);
  g.stroke();
  const n = 9;
  for (let k = 0; k < n; k++) {
    const a0 = Math.PI + (k / n) * Math.PI;
    const a1 = Math.PI + ((k + 1) / n) * Math.PI;
    const c = blend(FB[2], FB[3], h2(k, 7) * 0.6);
    const key = k === Math.floor(n / 2);
    const rr = key ? R1 + 3 : R1;
    fillPts(g, rgb(c), [[A.x + Math.cos(a0 + 0.02) * R0, A.spring + Math.sin(a0 + 0.02) * R0], [A.x + Math.cos(a0 + 0.02) * rr, A.spring + Math.sin(a0 + 0.02) * rr], [A.x + Math.cos(a1 - 0.02) * rr, A.spring + Math.sin(a1 - 0.02) * rr], [A.x + Math.cos(a1 - 0.02) * R0, A.spring + Math.sin(a1 - 0.02) * R0]]);
  }
  // Its underside lit by the fire.
  g.strokeStyle = 'rgba(255,170,90,.45)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(A.x, A.spring, R0 + 0.6, Math.PI + 0.1, -0.1);
  g.stroke();
  for (const s of [-1, 1]) {
    const x = A.x + s * (R0 + 6);
    for (let y = A.spring; y < A.sill - 2; y += 8) {
      g.fillStyle = rgb(blend(FB[2], FB[3], h2(y, s + 3) * 0.5));
      g.fillRect(x - 5.5, y + 0.7, 11, 6.6);
    }
  }
  g.fillStyle = vgrad(g, A.sill - 3, A.sill + 3, [[0, rgb(IR[4])], [0.3, rgb(IR[2])], [1, rgb(IR[0])]]);
  g.fillRect(A.x - R1 - 4, A.sill - 3, (R1 + 4) * 2, 6);
  // The cap: two courses stepped out, an iron plate on them.
  const [cl, cr] = bodyAt(F.top);
  g.fillStyle = vgrad(g, F.cap, F.top + 2, [[0, rgb(IR[3])], [0.3, rgb(IR[2])], [1, rgb(IR[0])]]);
  g.beginPath();
  g.roundRect(cl - 6, F.cap, cr - cl + 12, F.top - F.cap + 2, 2);
  g.fill();
  rivets(g, cl - 4, cr + 4, (F.cap + F.top) / 2 + 1, 10);
  g.fillStyle = vgrad(g, F.cap - 4, F.cap, [[0, rgb(IR[4])], [1, rgb(IR[1])]]);
  g.fillRect(cl - 10, F.cap - 4, cr - cl + 20, 4);
  // The hood on it: sheet steel, panels converging, a lapped seam riveted across, its lip lit from the fire under it.
  const hb = F.cap - 4;
  const [bl, br, tl, tr] = [cl - 14, cr + 14, FX - 34, FX + 34];
  g.fillStyle = vgrad(g, F.hoodTop, hb, [[0, rgb(IR[1])], [0.65, rgb(IR[2])], [1, rgb(blend(IR[3], [255, 160, 90], 0.22))]]);
  fillPts(g, g.fillStyle, [[bl, hb], [br, hb], [tr, F.hoodTop], [tl, F.hoodTop]]);
  for (const k of [-0.62, -0.2, 0.2, 0.62]) {
    const xb = FX + k * (br - bl) / 2;
    const xt = FX + k * 34;
    seg(g, 'rgba(0,0,0,.45)', 1.2, [[xb, hb], [xt, F.hoodTop]]);
    seg(g, 'rgba(200,196,186,.14)', 0.8, [[xb + 1.4, hb], [xt + 1.2, F.hoodTop]]);
  }
  const mid = (hb + F.hoodTop) / 2;
  const mw = (br - bl) / 2 - ((br - bl) / 2 - 34) * ((hb - mid) / (hb - F.hoodTop));
  seg(g, 'rgba(0,0,0,.5)', 1.4, [[FX - mw, mid + 1], [FX + mw, mid + 1]]);
  seg(g, 'rgba(210,200,186,.2)', 0.8, [[FX - mw, mid - 0.4], [FX + mw, mid - 0.4]]);
  rivets(g, FX - mw + 4, FX + mw - 4, mid + 3, 11);
  g.fillStyle = vgrad(g, hb - 3, hb + 2, [[0, rgb(IR[3])], [1, rgb(blend(IR[3], [255, 170, 100], 0.4))]]);
  g.fillRect(bl - 2, hb - 3, br - bl + 4, 5);
  // The tap block: a cast-iron plate bolted through the brick, a fireclay-lined hole, the launder's hinge under it.
  const T = TAP;
  g.fillStyle = vgrad(g, T.y - 15, T.y + 15, [[0, rgb(IR[3])], [0.2, rgb(IR[2])], [1, rgb(IR[0])]]);
  g.beginPath();
  g.roundRect(T.x - 14, T.y - 15, 28, 30, 3);
  g.fill();
  for (const [x, y] of [[-10, -11], [10, -11], [-10, 11], [10, 11]]) {
    ell(g, rgb(IR[0]), T.x + x + 0.4, T.y + y + 0.5, 2, 2);
    ell(g, rgb(IR[4]), T.x + x, T.y + y, 1.4, 1.4);
  }
  ell(g, rgb(blend(FB[2], [0, 0, 0], 0.2)), T.x, T.y - 2, 6.5, 6.5);
  ell(g, '#1a0c07', T.x, T.y - 2, 3.6, 3.6);
  // Spilt iron dried down the plate from old taps.
  fillPts(g, rgb(SLAG[1]), [[T.x - 2, T.y + 3], [T.x + 2, T.y + 3], [T.x + 1.5, T.y + 12], [T.x - 1, T.y + 14]]);
}

// ---------- Live: the launder, its chain, the iron running, the pour, the moulds ----------
// How far the launder is tipped down (radians from level, + down): onto the ladle's rim while it's low, lifted clear as it rises.
function launderAngle(rim, atHome) {
  if (!atHome) return -1.25;
  const want = Math.asin(Math.max(-1, Math.min(1, (rim - 9 - TAP.y) / LAUNDER)));
  return Math.max(-1.25, Math.min(0.44, want));
}

export function drawForgeLive(g, vx, t, now, l, right, wallZ) {
  if (!(l < 5500 && right > 4740)) return;
  const L = LADLE;
  const C = L.crane;
  const cr = craneAt(L, t);
  const rim = L.y - L.h + cr.drop * C.drop;
  const home = Math.abs(cr.x - C.home) < 1;
  const a = launderAngle(rim, home);
  const q = (x, y, z) => pr(vx, x, y, z);
  // Along the launder: s 0 at the hinge (on the wall's plane), 1 at its spout (well out from the wall).
  const zAt = (s) => wallZ * (1 - s) + 4 * s;
  // dy: across it, + toward its underside (so it keeps its depth tipped up as well as down).
  const at = (s, dy = 0) => q(TAP.x + 4 + Math.cos(a) * LAUNDER * s - Math.sin(a) * dy, TAP.y + 12 + Math.sin(a) * LAUNDER * s + Math.cos(a) * dy, zAt(s));
  const running = cr.k === 'fill';
  // Its lifting chain, from an eye under the hood's lip to the spout's bail.
  const eye = q(TAP.x + 40, F.cap + 4, wallZ - 2);
  const end = at(0.96, -6);
  const links = Math.max(3, Math.round(Math.hypot(end[0] - eye[0], end[1] - eye[1]) / 4));
  for (let k = 0; k < links; k++) {
    const u = (k + 0.5) / links;
    const x = eye[0] + (end[0] - eye[0]) * u;
    const y = eye[1] + (end[1] - eye[1]) * u;
    ell(g, rgb(IR[0]), x + 0.4, y + 0.4, 2, 2);
    ell(g, k % 2 ? rgb(IR[4]) : rgb(IR[3]), x, y, k % 2 ? 1.2 : 1.8, k % 2 ? 1.8 : 1.2);
  }
  // The trough: an iron shell, its fireclay lining, the channel in it bright while the iron runs, dark with old skull when not.
  const shell = [at(0, -3), at(1, -3), at(1, 6), at(0.12, 7), at(0, 5)];
  fillPts(g, rgb(IR[1]), shell);
  fillPts(g, rgb(IR[0], 0.8), [at(0, 2.5), at(1, 2.5), at(1, 6), at(0.12, 7), at(0, 5)]);
  fillPts(g, rgb([150, 118, 86]), [at(0, -4.5), at(1, -4.5), at(1, -1), at(0, -1)]);
  fillPts(g, running ? HOT[2] : rgb(SLAG[0]), [at(0.02, -3.6), at(0.97, -3.6), at(0.97, -1.8), at(0.02, -1.8)]);
  if (running) seg(g, HOT[0], 1, [at(0.04, -2.9), at(0.95, -2.9)]);
  seg(g, 'rgba(240,214,176,.55)', 0.9, [at(0, -4.6), at(1, -4.6)]);
  for (const s of [0.3, 0.66]) seg(g, rgb(IR[3]), 1.3, [at(s, -4), at(s, 6)]);
  // The spout's lip, turned down; the hinge pin at the block.
  fillPts(g, rgb([150, 118, 86]), [at(1, -4.5), at(1.06, -2), at(1.04, 2), at(1, 1)]);
  const [hx, hy] = at(0, 1);
  ell(g, rgb(IR[0]), hx, hy, 3.2, 3.2);
  ell(g, rgb(IR[4]), hx - 0.6, hy - 0.6, 1.4, 1.4);
  // The tap hole glows while it runs, and the stream off the spout into the ladle.
  onPlane(g, vx, wallZ, () => ell(g, running ? HOT[1] : '#1a0c07', TAP.x, TAP.y - 2, 3.6, 3.6));
  if (running) {
    const [sx, sy] = at(1.04, 0);
    const w = 2.6 + Math.sin(now / 45) * 0.5;
    fillPts(g, HOT[2], [[sx - w / 2 - 0.6, sy], [sx + w / 2 + 0.6, sy], [sx + w / 2 + 1.4, rim + 2], [sx - w / 2 + 0.4, rim + 2]]);
    fillPts(g, HOT[0], [[sx - w / 4, sy], [sx + w / 4, sy], [sx + w / 4 + 0.8, rim + 2], [sx - w / 4 + 0.6, rim + 2]]);
  }
  onPlane(g, vx, 0, () => {
    // The moulds: their flasks baked; the cup and the riser hot when just poured, a crust as they cool.
    C.moulds.forEach((mx, i) => {
      stamp(g, flaskArt(), mx, L1);
      const since = cr.since[i] ?? 1e9;
      const k = since < C.pour ? 1 : Math.max(0, 1 - (since - C.pour) / 260);
      if (k <= 0) return;
      const y = L1 - MOULD_H;
      ell(g, k > 0.5 ? HOT[1] : HOT[3], mx, y + 1, 4.2 * (0.6 + 0.4 * k), 1.4);
      ell(g, k > 0.5 ? HOT[1] : HOT[3], mx + 13, y + 1, 2.4 * (0.6 + 0.4 * k), 1);
      if (k > 0.6) {
        // Fume off the fresh casting, pale and faint (dark smoke reads as bubbles under the room's light).
        for (let f = 0; f < 3; f++) {
          const u = ((now / 1400 + f / 3) % 1);
          ell(g, `rgba(220,206,188,${(0.12 * (1 - u) * k).toFixed(3)})`, mx + Math.sin(now / 500 + f * 2) * 4 * u, y - 6 - u * 40, 4 + u * 8, 3 + u * 6);
        }
      }
    });
    // The pour off the lip it's tipped toward: a white core, orange skin, thinning as the ladle empties; sparks where it lands.
    if (cr.k === 'pour') {
      const s = Math.sign(cr.tip);
      const top = L.y - L.h;
      const lx = cr.x + 36 * s * Math.cos(cr.tip) + 16 * Math.sin(cr.tip);
      const ly = top + 16 + 36 * s * Math.sin(cr.tip) - 16 * Math.cos(cr.tip);
      const mx = C.moulds[cr.m];
      const y1 = L1 - MOULD_H;
      const w = (9 + Math.sin(now / 50) * 1.4) * (0.45 + 0.55 * cr.full);
      const stream = (k, col) => {
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(lx - w * k * 0.7, ly);
        g.quadraticCurveTo(mx - w * k * 0.4 + (lx - mx) * 0.25, (ly + y1) / 2, mx - w * k * 0.35, y1);
        g.lineTo(mx + w * k * 0.35, y1);
        g.quadraticCurveTo(mx + w * k * 0.4 + (lx - mx) * 0.25, (ly + y1) / 2, lx + w * k * 0.7, ly);
        g.fill();
      };
      stream(1, HOT[2]);
      stream(0.62, HOT[1]);
      stream(0.28, HOT[0]);
      for (let k = 0; k < 7; k++) {
        const u = ((now / 380 + k / 7) % 1);
        const d = (h2(k, 4) - 0.5) * 2;
        ell(g, `rgba(255,214,140,${(0.9 * (1 - u)).toFixed(2)})`, mx + d * 26 * u, y1 - 18 * u + 34 * u * u, 1, 1);
      }
    }
    for (const [x, y] of ladleDrips(L, t)) {
      fillPts(g, HOT[2], [[x - 1.2, y - 6], [x + 1.2, y - 6], [x + 2, y], [x - 2, y]]);
      ell(g, HOT[0], x, y, 1.6, 2.2);
    }
  });
}

// A sand flask: the drag on a bed of spilt sand, the cope clamped on it, lugs to lift it by, the pouring cup and a riser on top.
const flaskArt = () =>
  sprite('fo-flask', [-34, -MOULD_H - 6, 68, MOULD_H + 10], (g) => {
    const H = MOULD_H;
    ell(g, 'rgba(0,0,0,.45)', 0, 0, 30, 3);
    // Spilt sand at its foot.
    fillPts(g, rgb([92, 74, 52]), [[-31, 0.5], [-26, -2.5], [-10, -3], [12, -3], [27, -2.4], [32, 0.5]]);
    const box = (y0, y1, c) => {
      g.fillStyle = vgrad(g, y0, y1, [[0, rgb(blend(c, [255, 240, 210], 0.18))], [0.2, rgb(c)], [1, rgb(blend(c, [0, 0, 0], 0.5))]]);
      g.fillRect(-24, y0, 48, y1 - y0);
      // Its flanges, top and bottom, a lit edge on each.
      g.fillStyle = rgb(IR[3]);
      g.fillRect(-26, y0, 52, 2);
      g.fillStyle = rgb(IR[1]);
      g.fillRect(-26, y1 - 2, 52, 2);
      for (const x of [-12, 12]) seg(g, 'rgba(0,0,0,.4)', 1, [[x, y0 + 3], [x, y1 - 3]]);
    };
    box(-13, 0, IR[2]);
    box(-H + 1, -13, IR[2]);
    // The parting line between them, a crack of sand.
    g.fillStyle = rgb([126, 102, 72]);
    g.fillRect(-23, -13.6, 46, 1.2);
    // Lugs and the clamps holding cope to drag.
    for (const s of [-1, 1]) {
      g.fillStyle = rgb(IR[2]);
      g.beginPath();
      g.roundRect(s * 24 - (s > 0 ? 0 : 5), -9, 5, 5, 1.5);
      g.fill();
      // A wedge clamp over the parting line only.
      g.fillStyle = vgrad(g, -19, -8, [[0, rgb(IR[3])], [1, rgb(IR[1])]]);
      g.fillRect(s * 19 - 2.5, -19, 5, 11);
      fillPts(g, rgb(IR[4]), [[s * 19 - 2.5, -19], [s * 19 + 2.5, -19], [s * 19 + 1.5, -21], [s * 19 - 1.5, -21]]);
    }
    // The sand on top, rammed flat, the cup and the riser in it.
    g.fillStyle = rgb([112, 90, 64]);
    g.fillRect(-22, -H - 1, 44, 2.4);
    for (const [x, rx] of [[0, 4.4], [13, 2.6]]) {
      ell(g, rgb([140, 114, 82]), x, -H, rx + 1.4, 1.8);
      ell(g, '#1a1008', x, -H + 0.4, rx, 1.2);
    }
  });

// The ladle's pot, upright, (0, 0) on its trunnions: tapered (wider at the top), banded and riveted, its rolled rim, the firebrick
// ring inside it, a pouring lip each side, the trunnion bosses.
const potArt = () =>
  sprite('fo-pot', [-46, -24, 92, 70], (g) => {
    const top = -16;
    const bot = 42;
    const tw = 33;
    const bw = 25;
    const side = (y) => tw + ((bw - tw) * (y - top)) / (bot - top);
    g.fillStyle = hgrad(g, -tw, tw, [[0, rgb(IR[0])], [0.22, rgb(IR[3])], [0.4, rgb(IR[2])], [0.8, rgb(IR[1])], [1, rgb(IR[0])]]);
    g.beginPath();
    g.moveTo(-tw, top);
    g.lineTo(tw, top);
    g.lineTo(bw, bot - 4);
    g.quadraticCurveTo(bw, bot, bw - 4, bot);
    g.lineTo(-bw + 4, bot);
    g.quadraticCurveTo(-bw, bot, -bw, bot - 4);
    g.closePath();
    g.fill();
    // Heat has blued and browned it under the rim.
    g.fillStyle = vgrad(g, top, top + 18, [[0, 'rgba(80,44,24,.4)'], [1, 'rgba(80,44,24,0)']]);
    g.fillRect(-tw, top, tw * 2, 18);
    // Bands, riveted, bowing with the round.
    for (const y of [-6, 16, 34]) {
      const w = side(y) + 1;
      g.fillStyle = vgrad(g, y - 3, y + 4, [[0, rgb(IR[4])], [0.3, rgb(IR[2])], [1, rgb(IR[0])]]);
      g.beginPath();
      g.moveTo(-w, y - 3);
      g.quadraticCurveTo(0, y, w, y - 3);
      g.lineTo(w, y + 3);
      g.quadraticCurveTo(0, y + 6, -w, y + 3);
      g.closePath();
      g.fill();
      for (let x = -w + 5; x < w - 3; x += 9) ell(g, 'rgba(220,206,180,.35)', x, y + 1.5 * (1 - (x / w) ** 2) + 0.4, 1, 0.9);
    }
    // The base ring.
    g.fillStyle = rgb(IR[0]);
    g.fillRect(-bw + 2, bot - 3, (bw - 2) * 2, 3);
    // Pouring lips, one each side.
    for (const s of [-1, 1]) fillPts(g, rgb(IR[2]), [[s * (tw - 4), top - 1], [s * (tw + 8), top - 5], [s * (tw + 9), top - 2], [s * (tw + 1), top + 4]]);
    // The rolled rim and the firebrick lining inside it.
    ell(g, rgb(IR[3]), 0, top, tw + 1, 5.2);
    ell(g, rgb(FB[2]), 0, top + 0.3, tw - 2.5, 4.2);
    ell(g, rgb(FB[1]), 0, top + 0.6, tw - 6, 3.4);
    // Trunnion bosses where the bail turns.
    for (const s of [-1, 1]) {
      const x = s * (side(0) + 1);
      ell(g, rgb(IR[1]), x, 0, 5, 5);
      ell(g, rgb(IR[3]), x - 0.8, -0.8, 3, 3);
    }
  });

// The ladle itself: hook block, the bail on the trunnions, the pot tipped, the iron in it, the hand wheel.
export function drawLadle(g, L, cx, ry, top, t) {
  const c = craneAt(L, t);
  const dy = c.drop * L.crane.drop;
  const hy = top + dy - 18;
  const ty = top + dy + 16;
  const half = 34;
  // The hook block's two falls up to the trolley.
  for (const d of [-4, 4]) {
    seg(g, rgb(IR[0]), 1.8, [[cx + d, ry + 4], [cx + d, hy + 2]]);
    seg(g, 'rgba(200,196,186,.18)', 0.6, [[cx + d - 0.6, ry + 4], [cx + d - 0.6, hy + 2]]);
  }
  g.fillStyle = vgrad(g, hy, hy + 13, [[0, rgb(IR[3])], [1, rgb(IR[1])]]);
  g.beginPath();
  g.roundRect(cx - 9, hy, 18, 13, 3);
  g.fill();
  ell(g, rgb(IR[4]), cx, hy + 6, 2, 2);
  // The hook through the bail's eye.
  g.strokeStyle = rgb(IR[2]);
  g.lineWidth = 3;
  g.beginPath();
  g.arc(cx, hy + 18, 4, -Math.PI / 2, Math.PI * 0.8);
  g.stroke();
  // The bail: a forged bar from eye to trunnions.
  for (const [col, lw] of [[rgb(IR[1]), 4], [rgb(IR[3], 0.7), 1.2]]) {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(cx - half - 3, ty);
    g.lineTo(cx - half - 3, hy + 30);
    g.quadraticCurveTo(cx - half - 3, hy + 20, cx, hy + 21);
    g.quadraticCurveTo(cx + half + 3, hy + 20, cx + half + 3, hy + 30);
    g.lineTo(cx + half + 3, ty);
    g.stroke();
  }
  g.save();
  g.translate(cx, ty);
  g.rotate(c.tip);
  stamp(g, potArt());
  // The iron in it: white at its heart while it's fresh, a slag skin drifting on it, dark once it's poured.
  const y = -15.5;
  if (c.full > 0.02) {
    ell(g, HOT[3], 0, y, 27, 3.2);
    ell(g, HOT[2], -1, y, 24 * (0.5 + 0.5 * c.full), 2.6);
    ell(g, HOT[1], -2, y - 0.2, 17 * c.full, 1.9);
    ell(g, HOT[0], -3, y - 0.3, 9 * c.full, 1.1);
    const drift = (t * 0.05) % 30;
    for (const [x0, w] of [[-18, 7], [6, 5], [14, 4]]) {
      const x = ((x0 + drift + 30) % 50) - 24;
      if (Math.abs(x) + w > 25) continue;
      ell(g, rgb(SLAG[0]), x, y + 0.6, w * (1.1 - c.full * 0.5), 0.9);
    }
  } else {
    ell(g, rgb(SLAG[0]), 0, y, 25, 2.8);
    ell(g, rgb(SLAG[1]), -4, y - 0.3, 12, 1.3);
  }
  g.restore();
  // The hand wheel and its gear case on the near trunnion, turning as it tips.
  const wx = cx + half + 7;
  g.fillStyle = rgb(IR[1]);
  g.beginPath();
  g.roundRect(cx + half + 1, ty - 5, 8, 10, 2);
  g.fill();
  g.strokeStyle = rgb(BRASS[2]);
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(wx, ty, 7, 0, TAU);
  g.stroke();
  for (let k = 0; k < 3; k++) {
    const a = c.tip * 3 + (k * TAU) / 3;
    seg(g, rgb(BRASS[1]), 1.2, [[wx, ty], [wx + Math.cos(a) * 7, ty + Math.sin(a) * 7]]);
  }
  ell(g, rgb(BRASS[2]), wx, ty, 2, 2);
}

// ---------- His forge's things on the floor (props, baked) ----------
export const PROPS = {
  // The anvil on its elm stump, an iron band round the stump: knee to hip on you.
  anvil(g) {
    ell(g, 'rgba(0,0,0,.45)', 0, 0, 20, 3);
    const sw = 10;
    g.fillStyle = hgrad(g, -sw, sw, [[0, rgb(WOOD[0])], [0.3, rgb(WOOD[2])], [1, rgb(WOOD[0])]]);
    g.beginPath();
    g.moveTo(-sw - 1, 0);
    g.lineTo(-sw, -15);
    g.lineTo(sw, -15);
    g.lineTo(sw + 1, 0);
    g.closePath();
    g.fill();
    for (const x of [-6, -1, 5]) seg(g, rgb(WOOD[0], 0.7), 0.8, [[x, -14], [x + 0.6, -1]]);
    seg(g, rgb(IR[3]), 1.8, [[-sw - 0.5, -5], [sw + 0.5, -5]]);
    ell(g, rgb(WOOD[3]), 0, -15, sw, 1.6);
    // The anvil: feet, waist, body, the heel with its hardy hole, the horn to the right.
    const P = [[-11, -15], [-9, -17.5], [-5, -18.5], [-5, -21], [-10, -22], [-15, -23.5], [-15, -27], [10, -27], [13, -26.5], [22, -25.6], [13, -23.6], [7, -22], [5, -21], [5, -18.5], [9, -17.5], [11, -15]];
    fillPts(g, hgrad(g, -15, 22, [[0, rgb(IR[1])], [0.35, rgb(IR[3])], [0.7, rgb(IR[2])], [1, rgb(IR[1])]]), P);
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(-5, -21, 10, 2.5);
    seg(g, 'rgba(232,226,214,.55)', 1.1, [[-15, -26.8], [10, -26.8]]);
    seg(g, 'rgba(232,226,214,.3)', 0.8, [[10, -26.8], [21, -25.6]]);
    g.fillStyle = '#0a0a0b';
    g.fillRect(-12, -27, 2.4, 1.2);
    // A hammer on its face.
    seg(g, rgb(WOOD[2]), 1.6, [[-6, -28.4], [5, -30]]);
    g.fillStyle = rgb(IR[2]);
    g.fillRect(4, -32, 4, 4);
  },
  // The quench tub: a riveted iron tank on two skids, the water black with an orange shine off the furnace, his tongs in it.
  quench(g) {
    ell(g, 'rgba(0,0,0,.45)', 0, 0, 30, 3);
    for (const x of [-18, 18]) {
      g.fillStyle = rgb(WOOD[1]);
      g.fillRect(x - 4, -3, 8, 3);
    }
    g.fillStyle = vgrad(g, -22, -3, [[0, rgb(IR[3])], [0.15, rgb(IR[2])], [1, rgb(IR[0])]]);
    g.beginPath();
    g.roundRect(-25, -22, 50, 19, [2, 2, 4, 4]);
    g.fill();
    for (const x of [-10, 10]) seg(g, 'rgba(0,0,0,.45)', 1, [[x, -20], [x, -4]]);
    rivets(g, -24, 24, -19, 7);
    rivets(g, -24, 24, -6, 7);
    ell(g, rgb(IR[3]), 0, -22, 25.5, 3);
    ell(g, '#0f1a1b', 0, -21.6, 23, 2.2);
    ell(g, 'rgba(255,150,80,.35)', -8, -21.8, 9, 0.8);
    ell(g, 'rgba(255,200,150,.25)', 7, -21.6, 4, 0.5);
    // His tongs, reins up out of the water against the rim.
    seg(g, rgb(IR[3]), 1.3, [[-14, -21], [-22, -42]]);
    seg(g, rgb(IR[2]), 1.3, [[-12, -21], [-19, -43]]);
  },
  // Clay-and-graphite crucibles on a low iron rack, one more on the floor, and the shank that carries one leaning on the wall.
  crucibles(g) {
    ell(g, 'rgba(0,0,0,.4)', 0, 0, 24, 2.6);
    const pot = (x, y0) => {
      g.fillStyle = hgrad(g, x - 6, x + 6, [[0, rgb([22, 22, 22])], [0.35, rgb([70, 66, 62])], [1, rgb([20, 20, 20])]]);
      g.beginPath();
      g.moveTo(x - 5, y0);
      g.quadraticCurveTo(x - 7.5, y0 - 7, x - 5.5, y0 - 13);
      g.lineTo(x + 5.5, y0 - 13);
      g.quadraticCurveTo(x + 7.5, y0 - 7, x + 5, y0);
      g.closePath();
      g.fill();
      ell(g, rgb([150, 128, 104]), x, y0 - 13, 5.6, 1.4);
      ell(g, '#120c08', x, y0 - 12.8, 4, 0.9);
    };
    seg(g, rgb(IR[2]), 1.6, [[-20, -6], [6, -6]]);
    for (const x of [-18, 4]) seg(g, rgb(IR[1]), 1.6, [[x, -6], [x, 0]]);
    pot(-12, -6);
    pot(0, -6);
    pot(14, 0);
    seg(g, rgb(IR[3]), 1.5, [[20, 0], [27, -34]]);
    seg(g, rgb(IR[2]), 1.5, [[24, 0], [28, -34]]);
    g.strokeStyle = rgb(IR[3]);
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(22, -4, 5, Math.PI, 0);
    g.stroke();
  },
};

// The coal bin his heap is in (its top is a floor): an iron-framed plank bin to the floor's ends, the coal crowning its rim, a hatch
// at its foot where it spills onto the floor.
export function paintCoalBin(g, pl) {
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  const y0 = pl.y;
  const r = seeded(51);
  ell(g, 'rgba(0,0,0,.5)', (x0 + x1) / 2, L1, (x1 - x0) / 2 + 10, 3.5);
  // Upright boards, weathered grey-brown (they stand off his brick), each its own tone, a lit left edge, dark joints.
  for (let x = x0 + 2, k = 0; x < x1 - 2; x += 11, k++) {
    const w = Math.min(11, x1 - 2 - x);
    const c = blend([88, 74, 58], [124, 106, 84], h2(k, 5) * 0.8);
    g.fillStyle = hgrad(g, x, x + w, [[0, rgb(blend(c, [255, 236, 206], 0.16))], [0.2, rgb(c)], [1, rgb(blend(c, [0, 0, 0], 0.4))]]);
    g.fillRect(x, y0 + 3, w, L1 - y0 - 3);
    seg(g, 'rgba(0,0,0,.55)', 0.8, [[x + 0.4, y0 + 3], [x + 0.4, L1]]);
    for (const ny of [y0 + 16, L1 - 18]) ell(g, 'rgba(20,16,12,.8)', x + w / 2, ny, 0.8, 0.8);
  }
  // Coal dust darkening it low down.
  g.fillStyle = vgrad(g, y0 + 30, L1, [[0, 'rgba(10,9,8,0)'], [1, 'rgba(10,9,8,.55)']]);
  g.fillRect(x0 + 2, y0 + 30, x1 - x0 - 4, L1 - y0 - 30);
  // Iron corner posts and two straps, riveted.
  for (const x of [x0 + 2, x1 - 2]) {
    g.fillStyle = hgrad(g, x - 3, x + 3, [[0, rgb(IR[1])], [0.4, rgb(IR[3])], [1, rgb(IR[0])]]);
    g.fillRect(x - 3, y0 + 2, 6, L1 - y0 - 2);
  }
  for (const y of [y0 + 14, L1 - 20]) {
    g.fillStyle = vgrad(g, y, y + 4, [[0, rgb(IR[3])], [1, rgb(IR[1])]]);
    g.fillRect(x0, y, x1 - x0, 4);
    rivets(g, x0 + 4, x1 - 4, y + 2, 12);
  }
  // The hatch at its foot, open, and the coal run out of it.
  const hx = (x0 + x1) / 2 + 8;
  g.fillStyle = '#0b0a09';
  g.fillRect(hx - 14, L1 - 16, 28, 16);
  seg(g, rgb(IR[3]), 1.6, [[hx - 15, L1 - 17], [hx + 15, L1 - 17]]);
  const lump = (x, y, s) => {
    const k = r();
    const c = blend([22, 21, 21], [74, 72, 70], k * 0.7);
    fillPts(g, rgb(c), [[x - s, y], [x - s * 0.6, y - s * 0.9], [x + s * 0.4, y - s], [x + s, y - s * 0.3], [x + s * 0.7, y]]);
    // A facet catching the lamp: coal shines.
    fillPts(g, rgb(blend(c, [200, 206, 214], 0.28)), [[x - s * 0.6, y - s * 0.9], [x + s * 0.4, y - s], [x + s * 0.1, y - s * 0.55]]);
  };
  for (let k = 0; k < 26; k++) {
    const u = r();
    lump(hx - 18 + u * 40 + (u - 0.5) * 14, L1 - r() * 6 * (1 - Math.abs(u - 0.5) * 2), 2 + r() * 2.6);
  }
  // The crown over the rim: lumps heaped just past the boards, no ruled top.
  g.fillStyle = '#121110';
  g.beginPath();
  g.moveTo(x0, y0 + 6);
  for (let x = x0; x <= x1; x += 6) g.lineTo(x, y0 + 1.5 - Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 2 + (h2(x, 9) - 0.5) * 2);
  g.lineTo(x1, y0 + 6);
  g.closePath();
  g.fill();
  for (let x = x0 + 3; x < x1 - 2; x += 4 + r() * 3) lump(x, y0 + 4 + r() * 2, 2 + r() * 2.2);
  // The shovel left in it.
  seg(g, rgb(WOOD[2]), 2, [[x1 - 26, y0 + 2], [x1 - 12, y0 - 24]]);
  fillPts(g, rgb(IR[3]), [[x1 - 30, y0 + 5], [x1 - 24, y0 - 2], [x1 - 19, y0 + 3], [x1 - 25, y0 + 9]]);
  seg(g, rgb(WOOD[3]), 2.4, [[x1 - 14, y0 - 24], [x1 - 9, y0 - 25]]);
}
