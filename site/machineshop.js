// Area 16's machine shop (Dec 9, Adrian: "upgrade this room", the pillars and machines standing on the floor, not on the wall, the War
// Room's light): its painters and live pieces; homeart.js places and lights them. The room runs 5650-6600 on the ground floor
// (homemap.js), its gear pit 5900-6200 under the sliding bed, the saws at 5780 and 6340. Layout and rules untouched; every look mine.
import { sprite, stamp } from './heroes.js';
import { TAU, canvas, glow, hgrad, seeded, vgrad } from './paint.js';
import { DZ, VY, drawTop, onPlane, pr, sOf } from './depth.js';
import { JUNGLE as J } from './rootwater.js';
import * as HM from './homemap.js';

const { rgb, blend, ell, seg, fillPts } = J;
const { L1, L2 } = HM;
const ST = [[14, 15, 18], [28, 30, 35], [46, 49, 55], [72, 76, 82], [118, 122, 128]];
const BR = [[66, 46, 18], [116, 84, 34], [168, 128, 60], [214, 176, 100]];
const CO = [[38, 36, 34], [60, 57, 53], [86, 82, 76], [120, 114, 104], [160, 152, 138]];
// His machines' enamel: the old works' grey-green, worn to iron at the edges.
const IRON = [[20, 25, 24], [40, 50, 47], [64, 78, 72], [104, 118, 110]];
const RED = [118, 34, 26];
const LIT = [255, 236, 204];

export const PIT = { x0: 5900, x1: 6200, bot: L1 + 140 };
// The H-columns holding up the floor above, one either side of the pit, standing on the floor (Adrian: never on the wall).
export const COLS = [5862, 6236];
const CZ = [8, 15];
// His machines, standing at the back of their floor: [x, kind]. The drill came off the pit (it stood at 6150 over the gears).
export const MACHINES = [[5760, 'lathe'], [6290, 'drill'], [6396, 'weld'], [6492, 'press']];
// Where the line shaft's belt comes down to each machine's pulley: [x, height over the floor].
export const BELTS = [[5728, -66], [6293, -75], [6462, -60]];

// ---------- Small painters ----------
const dot = (g, x, y, c = 'rgba(200,190,170,.22)') => {
  ell(g, 'rgba(0,0,0,.42)', x + 0.6, y + 0.8, 1.4, 1.2);
  ell(g, c, x, y, 1.15, 1);
};
// A machine's casting: its top seen from above (a pale band), the front shaded down, darker toward both ends, a lit crest.
function body(g, x, y, w, h, P = IRON, top = 2.5, rr = 2) {
  g.fillStyle = rgb(blend(P[3], LIT, 0.1));
  g.beginPath();
  g.roundRect(x + 0.5, y - top, w - 1, top + 1, Math.min(rr, 1.5));
  g.fill();
  g.fillStyle = vgrad(g, y, y + h, [[0, rgb(P[2])], [0.45, rgb(P[1])], [1, rgb(P[0])]]);
  g.beginPath();
  g.roundRect(x, y, w, h, rr);
  g.fill();
  g.fillStyle = hgrad(g, x, x + w, [[0, 'rgba(0,0,0,.22)'], [0.25, 'rgba(0,0,0,0)'], [0.75, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.38)']]);
  g.beginPath();
  g.roundRect(x, y, w, h, rr);
  g.fill();
  seg(g, rgb(blend(P[3], LIT, 0.3), 0.55), 0.8, [[x + rr, y + 0.5], [x + w - rr, y + 0.5]]);
}
// A round bar standing or lying: lit down one side.
function bar(g, x, y, w, h, vertical = true, P = ST) {
  g.fillStyle = vertical
    ? hgrad(g, x, x + w, [[0, rgb(P[1])], [0.35, rgb(P[4])], [0.6, rgb(P[2])], [1, rgb(P[0])]])
    : vgrad(g, y, y + h, [[0, rgb(P[4])], [0.4, rgb(P[2])], [1, rgb(P[0])]]);
  g.fillRect(x, y, w, h);
}
function wheel(g, x, y, rad, c = BR[2]) {
  g.strokeStyle = rgb(c);
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(x, y, rad, 0, TAU);
  g.stroke();
  for (const a of [0.3, 2.4, 4.5]) seg(g, rgb(c, 0.8), 0.9, [[x, y], [x + Math.cos(a) * rad, y + Math.sin(a) * rad]]);
  ell(g, rgb(blend(c, LIT, 0.4)), x, y, 1.3, 1.3);
}
// Gold and black hazard bands across a box, laid at 45 degrees (clipped to it).
export function hazard(g, x, y, w, h, step = 6, a = 0.85) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = '#121212';
  g.fillRect(x, y, w, h);
  g.fillStyle = rgb(BR[2], a);
  for (let k = x - h - step * 2; k < x + w + step; k += step * 2) {
    g.beginPath();
    g.moveTo(k, y + h);
    g.lineTo(k + step, y + h);
    g.lineTo(k + step + h, y);
    g.lineTo(k + h, y);
    g.fill();
  }
  g.restore();
}

// ---------- The back wall (baked by homeart.js) ----------
// Plate in two staggered courses (no seam runs floor to ceiling), the works' grey-green dado under a worn gold line, the kick plate,
// grime where his machines work, the air line and its drops, his isolator, the pit's placard, the tool board over the press.
export function paintShopWall(g, R, ceil, H) {
  const x0 = R.x0 - 30;
  const x1 = R.x1 + 30;
  const yt = R.top - 4;
  const yb = R.y + 30;
  const dado = R.y - 64;
  const r = seeded(5651);
  g.fillStyle = rgb(ST[1]);
  g.fillRect(x0, yt, x1 - x0, yb - yt);
  const mid = Math.round(ceil + (dado - ceil) * 0.46);
  for (const [a, b] of [[yt, mid], [mid, dado]]) {
    for (let x = x0 - r() * 120; x < x1; ) {
      const w = 96 + r() * 90;
      const c = blend(ST[2], ST[3], 0.15 + r() * 0.4);
      g.fillStyle = vgrad(g, a, b, [[0, rgb(blend(c, LIT, 0.05))], [0.55, rgb(c)], [1, rgb(blend(c, [0, 0, 0], 0.22))]]);
      g.fillRect(x + 1, a + 1, w - 2, b - a - 2);
      seg(g, 'rgba(0,0,0,.45)', 1.1, [[x, a], [x, b]]);
      seg(g, rgb(ST[3], 0.16), 0.8, [[x + 1.5, a + 2], [x + 1.5, b - 2]]);
      for (let y = a + 12; y < b - 8; y += 24) dot(g, x + 4.5, y);
      x += w;
    }
    // The lap where one course sits over the next: its lit lip, the shadow under it, a row of rivets.
    seg(g, 'rgba(0,0,0,.55)', 2.2, [[x0, b], [x1, b]]);
    seg(g, rgb(ST[3], 0.3), 1, [[x0, b - 1.8], [x1, b - 1.8]]);
    for (let x = x0 + 6; x < x1; x += 13) dot(g, x, b - 5.5);
  }
  // Damp from the ceiling's seams, long and few, fading down.
  for (let x = x0 + 60 + r() * 100; x < x1; x += 170 + r() * 190) {
    const len = 70 + r() * 120;
    g.fillStyle = vgrad(g, ceil, ceil + len, [[0, 'rgba(10,12,10,.4)'], [1, 'rgba(10,12,10,0)']]);
    g.fillRect(x, ceil, 3 + r() * 8, len);
  }
  // The dado: the old works' grey-green enamel, rubbed to steel where things knock it.
  const DA = [52, 64, 58];
  g.fillStyle = vgrad(g, dado, R.y - 26, [[0, rgb(blend(DA, LIT, 0.07))], [0.3, rgb(DA)], [1, rgb(blend(DA, [0, 0, 0], 0.35))]]);
  g.fillRect(x0, dado, x1 - x0, R.y - 26 - dado);
  for (let k = 0; k < 16; k++) ell(g, rgb(ST[2], 0.4), x0 + r() * (x1 - x0), dado + 8 + r() * 22, 5 + r() * 16, 1.6 + r() * 2.4);
  for (let k = 0; k < 22; k++) {
    const x = x0 + r() * (x1 - x0);
    const y = dado + 6 + r() * 30;
    seg(g, 'rgba(170,180,170,.12)', 0.7, [[x, y], [x + 6 + r() * 14, y + (r() - 0.5) * 3]]);
  }
  g.fillStyle = vgrad(g, dado - 4, dado + 1, [[0, rgb(ST[3])], [1, rgb(ST[0])]]);
  g.fillRect(x0, dado - 4, x1 - x0, 5);
  seg(g, 'rgba(0,0,0,.45)', 2, [[x0, dado + 2], [x1, dado + 2]]);
  for (let x = x0; x < x1; x += 30) seg(g, rgb(BR[2], 0.45 + 0.35 * Math.abs(Math.sin(x / 97))), 1.1, [[x, dado + 5], [x + 30, dado + 5]]);
  // Grime where he works: soft, over each machine and the pit, scorch behind the welding bay.
  for (const [x, y, w, h, a, c] of [[5760, R.y - 50, 90, 60, 0.4, '0,0,0'], [6290, R.y - 60, 50, 70, 0.3, '0,0,0'], [6492, R.y - 50, 60, 60, 0.35, '0,0,0'], [6396, R.y - 80, 70, 80, 0.5, '24,14,6'], [6050, R.y - 20, 170, 40, 0.45, '0,0,0']]) glow(g, c, x, y, w, a, h);
  // The kick plate the floor runs into.
  g.fillStyle = vgrad(g, R.y - 26, yb, [[0, rgb(ST[3])], [0.06, rgb(ST[2])], [0.5, rgb(ST[1])], [1, rgb(ST[0])]]);
  g.fillRect(x0, R.y - 26, x1 - x0, yb - R.y + 26);
  seg(g, 'rgba(240,236,226,.25)', 1, [[x0, R.y - 25.4], [x1, R.y - 25.4]]);
  for (let x = x0 + 11; x < x1; x += 22) dot(g, x, R.y - 18);
  for (let x = x0 + r() * 80; x < x1; x += 70 + r() * 120) ell(g, 'rgba(0,0,0,.25)', x, R.y - 8 - r() * 10, 14 + r() * 20, 2 + r() * 2);
  H.girder(g, x0, x1, ceil);
  H.cables(g, x0, x1, ceil + 22, 3, x0 + 1);
  // His air line along the wall: copper on brackets, a drop with its regulator and hose to the drill, a drop to the lathe.
  const ay = R.y - 172;
  g.fillStyle = vgrad(g, ay - 3, ay + 3, [[0, rgb([196, 132, 84])], [0.4, rgb([138, 82, 46])], [1, rgb([62, 34, 18])]]);
  g.fillRect(x0, ay - 3, x1 - x0, 6);
  for (let x = x0 + 50; x < x1; x += 150) {
    g.fillStyle = rgb(ST[0]);
    g.fillRect(x - 2, ay - 6, 4, 12);
    dot(g, x, ay + 8);
  }
  for (const [x, to] of [[5704, R.y - 96], [6262, R.y - 86]]) {
    g.fillStyle = hgrad(g, x - 2, x + 2, [[0, rgb([170, 110, 64])], [1, rgb([60, 32, 18])]]);
    g.fillRect(x - 2, ay, 4, to - ay);
    // The regulator: a brass body, its gauge, a coupler, the hose looping down.
    g.fillStyle = vgrad(g, to - 6, to + 8, [[0, rgb(BR[3])], [1, rgb(BR[0])]]);
    g.fillRect(x - 4, to - 6, 8, 14);
    ell(g, '#0c0c0c', x + 8, to - 2, 5.2, 5.2);
    ell(g, '#d6ccb4', x + 8, to - 2, 4, 4);
    seg(g, '#3a1a12', 0.9, [[x + 8, to - 2], [x + 10.5, to - 4.6]]);
    seg(g, '#16100c', 2.2, [[x, to + 8], [x, to + 30]]);
    g.fillStyle = vgrad(g, to + 30, to + 36, [[0, rgb(BR[3])], [1, rgb(BR[1])]]);
    g.fillRect(x - 2.2, to + 30, 4.4, 6);
  }
  // His isolator: a steel box with a red handle, its conduit up to the cable tray.
  seg(g, '#0e0e10', 3, [[5730, ceil + 24], [5730, R.y - 140]]);
  body(g, 5718, R.y - 140, 24, 30, ST, 2, 2);
  dot(g, 5721, R.y - 136);
  dot(g, 5739, R.y - 136);
  g.fillStyle = rgb(RED);
  g.fillRect(5741, R.y - 128, 6, 3);
  g.fillRect(5745, R.y - 132, 3, 10);
  // The pit's placard over it: black diamond, gold border, a gear and a hand.
  const px = 6050;
  const py = R.y - 124;
  fillPts(g, rgb(BR[2]), [[px, py - 18], [px + 18, py], [px, py + 18], [px - 18, py]]);
  fillPts(g, '#101010', [[px, py - 15], [px + 15, py], [px, py + 15], [px - 15, py]]);
  g.fillStyle = rgb(BR[2]);
  g.beginPath();
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * TAU;
    const rr = k % 2 ? 5 : 6.6;
    g.lineTo(px - 2 + Math.cos(a) * rr, py - 2 + Math.sin(a) * rr);
  }
  g.fill();
  ell(g, '#101010', px - 2, py - 2, 2, 2);
  fillPts(g, rgb(BR[2]), [[px + 2, py + 4], [px + 8, py + 2], [px + 9, py + 7], [px + 3, py + 9]]);
  for (const [x, y] of [[px, py - 13], [px, py + 13]]) dot(g, x, y);
  // His tool board over the press, his welding lead coiled on its hook behind the bay.
  H.small(g, 6452, R.y - 132, 0.5, (c) => H.toolBoard(c, 0, 0, 140, 80, 71));
  seg(g, rgb(ST[3]), 2, [[6428, R.y - 108], [6428, R.y - 100], [6434, R.y - 100]]);
  for (let k = 0; k < 3; k++) {
    g.strokeStyle = k % 2 ? '#141416' : '#0b0b0c';
    g.lineWidth = 1.8;
    g.beginPath();
    g.ellipse(6430 + k * 1.2, R.y - 86 + k, 7 + k, 14 - k, 0.1, 0, TAU);
    g.stroke();
  }
}

// ---------- His machines (props, stamped at the back of their floor; 0 is the floor under the middle) ----------
export function paintMachine(g, k) {
  ell(g, 'rgba(0,0,0,.5)', 0, 0, k === 'drill' ? 24 : k === 'weld' ? 48 : 54, 4.5);
  if (k === 'lathe') {
    // An engine lathe: two cabinet pedestals and a chip pan, the bed and its ways, the headstock with its chuck and cone pulley (the
    // belt comes down to it), the saddle and apron with their handwheels, the tailstock, a bar between centres, his task lamp.
    body(g, -44, -24, 88, 4, ST);
    for (const [x, w] of [[-48, 24], [26, 20]]) {
      body(g, x, -26, w, 26);
      seg(g, 'rgba(0,0,0,.5)', 0.8, [[x + 3, -21], [x + w - 3, -21]]);
      g.fillStyle = rgb(ST[4], 0.6);
      g.fillRect(x + w - 6, -16, 2, 6);
    }
    body(g, -50, -34, 100, 8, IRON, 3);
    seg(g, rgb(LIT, 0.3), 0.7, [[-46, -35.6], [46, -35.6]]);
    seg(g, rgb(ST[3]), 1.2, [[-44, -29.5], [42, -29.5]]);
    body(g, -50, -56, 26, 22, IRON, 3);
    // Its cone pulley on top, three steps.
    for (const [w, y] of [[14, -60], [11, -63.5], [8, -67]]) {
      g.fillStyle = hgrad(g, -32 - w / 2, -32 + w / 2, [[0, rgb(ST[1])], [0.35, rgb(ST[4])], [1, rgb(ST[0])]]);
      g.fillRect(-32 - w / 2, y, w, 3.6);
    }
    // The chuck and its jaws, the bar, the tailstock and its wheel.
    ell(g, rgb(ST[0]), -21, -44, 4.6, 7.6);
    g.fillStyle = hgrad(g, -24, -17, [[0, rgb(ST[2])], [0.5, rgb(ST[4])], [1, rgb(ST[1])]]);
    g.fillRect(-24, -51, 7, 14);
    for (const y of [-50, -44, -38]) g.fillRect(-17, y - 1, 3, 2);
    bar(g, -14, -45.5, 42, 3, false);
    body(g, 26, -48, 16, 14, IRON, 3);
    bar(g, 22, -44.5, 5, 2.4, false);
    wheel(g, 46, -41, 4.5, ST[4]);
    // The saddle and apron, their wheels in brass, the toolpost.
    body(g, -6, -41, 24, 6, IRON, 2.5);
    body(g, -2, -35, 16, 12, IRON, 1.5);
    wheel(g, 5, -27, 4);
    body(g, 4, -48, 8, 6, ST, 2, 1);
    seg(g, rgb(ST[4]), 1.2, [[8, -45], [12, -45.6]]);
    ell(g, rgb(BR[3]), -40, -48, 2.2, 2.2);
    // His lamp on its jointed arm, aimed at the work.
    seg(g, '#1a1a1c', 1.6, [[-46, -56], [-42, -80], [-20, -86]]);
    ell(g, rgb(ST[2]), -42, -80, 1.8, 1.8);
    fillPts(g, rgb(ST[2]), [[-24, -90], [-14, -86], [-10, -78], [-24, -80]]);
    fillPts(g, rgb(BR[3]), [[-23, -80], [-11, -78], [-12, -76.5], [-22, -78.5]]);
    glow(g, '255,220,170', -17, -77, 7, 0.9, 4);
  } else if (k === 'drill') {
    // A pillar drill in profile (Dec 9: stacked up the middle it read as a stool): its cast base, the round column at the back, the
    // head reaching forward off it with the motor behind, the table on its arm, the quill, chuck and bit over the vice, the feed
    // handles, the belt guard on top that the shaft's belt runs into.
    body(g, -20, -6, 40, 6, IRON, 3);
    for (const x of [-12, -4]) seg(g, 'rgba(0,0,0,.6)', 1, [[x, -8], [x + 1.5, -6.2]]);
    bar(g, 6, -64, 9, 58, true, [...IRON, blend(IRON[3], LIT, 0.3)]);
    body(g, 1, -27, 14, 7, IRON, 1.5);
    body(g, -17, -32, 26, 5, ST, 4, 1);
    for (const x of [-12, -5, 2]) seg(g, 'rgba(0,0,0,.55)', 1, [[x - 1, -35.6], [x + 1, -32.4]]);
    body(g, -14, -36, 11, 4, ST, 1.5, 1);
    body(g, 16, -66, 11, 15, ST, 2, 4);
    for (const y of [-62, -58.5, -55]) seg(g, 'rgba(0,0,0,.55)', 0.8, [[17, y], [26, y]]);
    body(g, -15, -68, 33, 18, IRON, 3, 3);
    seg(g, 'rgba(0,0,0,.4)', 0.8, [[-13, -59], [16, -59]]);
    body(g, -12, -75, 30, 7, IRON, 3, 3);
    bar(g, -10.5, -50, 5, 8);
    g.fillStyle = rgb(ST[3]);
    g.fillRect(-11, -42, 6, 4);
    seg(g, rgb(ST[4]), 1, [[-8, -38], [-8, -40.5]]);
    for (const a of [0.9, 3, 5.1]) {
      seg(g, rgb(ST[3]), 1.3, [[4, -56], [4 + Math.cos(a) * 9, -56 + Math.sin(a) * 9]]);
      ell(g, rgb(BR[2]), 4 + Math.cos(a) * 9, -56 + Math.sin(a) * 9, 1.7, 1.7);
    }
    ell(g, rgb(ST[1]), 4, -56, 2.4, 2.4);
    ell(g, rgb(RED), -11, -64, 1.8, 1.8);
    ell(g, rgb(BR[2]), -6, -64, 1.5, 1.5);
  } else if (k === 'press') {
    // A flywheel press: its feet and bolster, the two uprights, the crown, the ram and die, the flywheel on its side with spokes (the
    // shaft's belt on it), a guard in gold and black across the die.
    for (const x of [-24, 16]) body(g, x, -7, 8, 7, ST, 2);
    body(g, -22, -16, 44, 9, IRON, 3);
    for (const x of [-20, 12]) body(g, x, -52, 8, 36, IRON, 2);
    body(g, -24, -62, 48, 11, IRON, 3);
    body(g, -8, -50, 16, 14, ST, 2);
    bar(g, -3, -36, 6, 10);
    body(g, -10, -26, 20, 5, ST, 1.5, 1);
    const fx = -30;
    const fy = -48;
    g.strokeStyle = rgb(IRON[1]);
    g.lineWidth = 3.4;
    g.beginPath();
    g.arc(fx, fy, 13, 0, TAU);
    g.stroke();
    g.strokeStyle = rgb(blend(IRON[3], LIT, 0.2), 0.7);
    g.lineWidth = 1;
    g.beginPath();
    g.arc(fx, fy, 14.4, Math.PI * 1.05, Math.PI * 1.75);
    g.stroke();
    for (let k2 = 0; k2 < 5; k2++) {
      const a = (k2 / 5) * TAU + 0.3;
      seg(g, rgb(IRON[2]), 1.6, [[fx, fy], [fx + Math.cos(a) * 12, fy + Math.sin(a) * 12]]);
    }
    ell(g, rgb(ST[3]), fx, fy, 2.6, 2.6);
    seg(g, rgb(ST[2]), 2.4, [[fx, fy], [-20, fy]]);
    hazard(g, -14, -20, 28, 3.5, 3);
    seg(g, rgb(ST[3]), 1.4, [[-14, -4], [14, -4]]);
    ell(g, rgb(BR[2]), -16, -58, 1.6, 1.6);
  } else if (k === 'weld') {
    // His welding bay: two bottles chained to a bracket and his bench behind, seen through the bay's amber screen on its tube frame.
    body(g, -34, -30, 50, 4, ST, 2);
    for (const x of [-32, 12]) bar(g, x, -26, 3, 26, true);
    body(g, -26, -36, 10, 6, ST, 1.5, 1);
    for (const [x, c] of [[24, [30, 32, 34]], [33, [96, 36, 28]]]) {
      g.fillStyle = hgrad(g, x - 4.5, x + 4.5, [[0, rgb(blend(c, [0, 0, 0], 0.5))], [0.35, rgb(blend(c, LIT, 0.18))], [1, rgb(blend(c, [0, 0, 0], 0.6))]]);
      g.beginPath();
      g.roundRect(x - 4.5, -46, 9, 46, [4, 4, 1, 1]);
      g.fill();
      g.fillStyle = rgb(BR[2]);
      g.fillRect(x - 1.5, -51, 3, 5);
      ell(g, '#d6ccb4', x + 3, -50, 2, 2);
    }
    seg(g, '#5a5a5e', 1, [[18, -32], [24, -31], [33, -31], [39, -32]]);
    // The screen: a tube frame on T feet, two amber panels hung on rings in soft folds, the left one bunched back.
    const fold = seeded(6396);
    const ph = [fold() * TAU, fold() * TAU, fold() * TAU];
    for (const [a, b, bunch] of [[-40, -2, 1.9], [-1, 40, 1]]) {
      for (let x = a; x < b; x += 0.75) {
        const u = (x - a) / (b - a);
        const s = Math.sin(u * 9 * bunch + ph[0]) * 0.6 + Math.sin(u * 23 * bunch + ph[1]) * 0.3 + Math.sin(u * 4 + ph[2]) * 0.25;
        const lit = 0.5 + 0.5 * s;
        const bot = -5 - 2.2 * (1 + s);
        g.fillStyle = `rgba(${Math.round(84 + 96 * lit)},${Math.round(40 + 62 * lit)},${Math.round(14 + 24 * lit)},${(0.5 + 0.24 * (1 - lit)).toFixed(3)})`;
        g.fillRect(x, -60, 0.9, bot + 60);
      }
      for (let x = a + 3; x < b; x += 6.5) {
        g.strokeStyle = rgb(ST[4], 0.8);
        g.lineWidth = 0.8;
        g.beginPath();
        g.arc(x, -61, 1.6, 0, TAU);
        g.stroke();
      }
    }
    for (const x of [-43, 41]) {
      bar(g, x, -63, 2.4, 63, true);
      g.fillStyle = rgb(ST[2]);
      g.fillRect(x - 6, -2.4, 14.4, 2.4);
      ell(g, '#0c0c0c', x - 4, -0.4, 1.4, 1.4);
      ell(g, '#0c0c0c', x + 6.4, -0.4, 1.4, 1.4);
    }
    bar(g, -43, -63.5, 86.4, 2.4, false);
  }
}

// ---------- Live: the columns, the pit, the bed, the saws ----------
// The column's top: where its front meets the bottom of the floor slab over the room (drawn at the front, -DZ).
const colTop = (z) => VY + (L2 + HM.DECK - VY) * (sOf(-DZ) / sOf(z));
const colStrip = () =>
  sprite('ms-col', [-8, 0, 16, 4], (g) => {
    g.fillStyle = hgrad(g, -8, 8, [[0, rgb(ST[0])], [0.08, rgb(ST[4])], [0.16, rgb(ST[2])], [0.24, rgb(ST[1])], [0.5, rgb(ST[2])], [0.76, rgb(ST[1])], [0.86, rgb(ST[3])], [1, rgb(ST[0])]]);
    g.fillRect(-8, 0, 16, 4);
  });
// Its splice plate, base plate and knee braces, baked once: drawn on the column's front plane.
const colParts = (h) =>
  sprite(`ms-colp${Math.round(h)}`, [-34, -h - 2, 68, h + 6], (g) => {
    // Knee braces up into the slab, each a plate with a lit edge.
    for (const s of [-1, 1]) {
      fillPts(g, rgb(ST[2]), [[s * 7, -h], [s * 30, -h], [s * 7, -h + 22]]);
      seg(g, rgb(ST[4], 0.7), 1.2, [[s * 30, -h + 0.5], [s * 7, -h + 22]]);
      dot(g, s * 11, -h + 5);
      dot(g, s * 18, -h + 4);
    }
    // A splice plate halfway, bolted.
    const y = -h * 0.52;
    g.fillStyle = vgrad(g, y, y + 20, [[0, rgb(ST[3])], [1, rgb(ST[1])]]);
    g.fillRect(-9, y, 18, 20);
    for (const yy of [y + 4, y + 16]) for (const xx of [-5, 5]) dot(g, xx, yy, 'rgba(214,176,100,.5)');
  });
const basePlate = () =>
  sprite('ms-base', [-16, -4, 32, 6], (g) => {
    g.fillStyle = vgrad(g, -3, 0, [[0, rgb(ST[3])], [1, rgb(ST[1])]]);
    g.fillRect(-15, -3, 30, 3);
    for (const x of [-11, 11]) {
      g.fillStyle = rgb(ST[2]);
      g.fillRect(x - 2, -4.6, 4, 1.8);
      ell(g, rgb(ST[4], 0.6), x, -4.4, 1.4, 0.5);
    }
  });
export function drawColumns(g, vx, l, right) {
  for (const x of COLS) {
    if (x < l - 60 || x > right + 60) continue;
    const [zf, zb] = CZ;
    const top = colTop(zf);
    // Its contact shade on the floor top, then the web's side toward the eye (flat: drawn every frame), the flange's lit edge.
    onPlane(g, vx, (zf + zb) / 2, () => glow(g, '0,0,0', x, L1, 20, 0.55, 3));
    const sx = vx > x ? x + 7.5 : x - 7.5;
    const q = (z0, z1, c) => {
      const p = [pr(vx, sx, top, z0), pr(vx, sx, L1, z0), pr(vx, sx, L1, z1), pr(vx, sx, top, z1)];
      g.fillStyle = c;
      g.beginPath();
      p.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
      g.fill();
    };
    q(zf, zb, rgb(ST[0]));
    q(zf, zf + 1.6, rgb(ST[2]));
    q(zb - 1.6, zb, rgb(ST[1]));
    onPlane(g, vx, zf, () => {
      g.drawImage(colStrip(), x - 8, top, 16, L1 - top);
      stamp(g, colParts(L1 - top), x, L1);
      stamp(g, basePlate(), x, L1);
    });
  }
}

// The pit's gears, meshed (pitch radius = module x teeth / 2, so they really roll on each other), and their phases worked out so a
// tooth sits in its neighbour's gap where they meet.
const MOD = 4.4;
const GEARS = [[5966, 500, 20], [6036, 474, 14], [6102, 498, 18], [6162, 471, 12]].map(([x, y, n]) => ({ x, y, n, rp: (MOD * n) / 2 }));
function gearAngles(a0) {
  const out = [a0];
  for (let i = 1; i < GEARS.length; i++) {
    const P = GEARS[i - 1];
    const Q = GEARS[i];
    const beta = Math.atan2(Q.y - P.y, Q.x - P.x);
    out.push(beta + Math.PI + Math.PI / Q.n - (P.n / Q.n) * (out[i - 1] - beta));
  }
  return out;
}
// One gear, unlit (it turns; its light is laid over it after): teeth, rim, web with lightening holes, hub and key. `dark`: its back face.
// Dec 9 (/rate: holes in a ring round a hub read as a face): the big ones spoked, the small ones a solid web, see-through between spokes.
function gearShape(g, G, c) {
  const tip = G.rp + MOD;
  const root = G.rp - MOD * 1.2;
  g.fillStyle = rgb(c);
  g.beginPath();
  for (let k = 0; k < G.n; k++) {
    const a = (k / G.n) * TAU;
    const h = (TAU / G.n) * 0.5;
    for (const [da, rr] of [[-h, root], [-h * 0.55, root], [-h * 0.3, tip], [h * 0.3, tip], [h * 0.55, root]]) g.lineTo(Math.cos(a + da) * rr, Math.sin(a + da) * rr);
  }
  g.closePath();
  g.fill();
  if (G.n < 18) return;
  const rim = root - 5;
  const hub = root * 0.32;
  const S = 6;
  g.save();
  g.globalCompositeOperation = 'destination-out';
  for (let k = 0; k < S; k++) {
    const a0 = (k / S) * TAU + 0.16;
    const a1 = ((k + 1) / S) * TAU - 0.16;
    g.beginPath();
    g.arc(0, 0, rim, a0 + 0.05, a1 - 0.05);
    g.arc(0, 0, hub + 3, a1, a0, true);
    g.closePath();
    g.fill();
  }
  g.restore();
}
const gearArt = (G, dark) =>
  sprite(`ms-gear${G.n}${dark ? 'd' : ''}`, [-G.rp - 8, -G.rp - 8, 2 * G.rp + 16, 2 * G.rp + 16], (g) => {
    gearShape(g, G, dark ? [24, 25, 28] : [96, 98, 100]);
    if (dark) return;
    const root = G.rp - MOD * 1.2;
    // The teeth's worn faces catch light all round, the rim's inner lip, the spokes' edges, the hub and its key.
    g.strokeStyle = 'rgba(220,222,224,.3)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.arc(0, 0, root, 0, TAU);
    g.stroke();
    if (G.n >= 18) {
      g.strokeStyle = 'rgba(0,0,0,.5)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.arc(0, 0, root - 5, 0, TAU);
      g.stroke();
    } else {
      ell(g, rgb([72, 74, 76]), 0, 0, root - 3, root - 3);
      g.strokeStyle = 'rgba(0,0,0,.4)';
      g.lineWidth = 1;
      g.beginPath();
      g.arc(0, 0, root * 0.6, 0, TAU);
      g.stroke();
    }
    ell(g, rgb([112, 114, 116]), 0, 0, root * 0.32, root * 0.32);
    ell(g, '#0c0c0d', 0, 0, root * 0.14, root * 0.14);
    g.fillStyle = rgb(BR[2]);
    g.fillRect(-1.4, -root * 0.3, 2.8, root * 0.16);
  });
// The light on a gear, which doesn't turn with it: the pit lamp low on the right, the room's lamps over the lip.
const gearLight = (G) =>
  sprite(`ms-gl${G.n}`, [-G.rp - 8, -G.rp - 8, 2 * G.rp + 16, 2 * G.rp + 16], (g) => {
    const R = G.rp + MOD + 1;
    g.save();
    g.beginPath();
    g.arc(0, 0, R, 0, TAU);
    g.clip();
    g.fillStyle = vgrad(g, -R, R, [[0, 'rgba(255,226,180,.16)'], [0.45, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]);
    g.fillRect(-R, -R, 2 * R, 2 * R);
    g.fillStyle = hgrad(g, -R, R, [[0, 'rgba(0,0,0,.3)'], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(255,190,120,.12)']]);
    g.fillRect(-R, -R, 2 * R, 2 * R);
    g.restore();
  });
// The pit's back wall (at the floors' back edge, down to its floor): poured, lined at the lip with steel angle, the gears' bearing
// plates bolted on, oil run down it, his caged lamp low on the right.
const pitBack = () =>
  sprite('ms-pitback', [PIT.x0 - 4, L1 - 4, PIT.x1 - PIT.x0 + 8, PIT.bot - L1 + 12], (g) => {
    const { x0, x1, bot } = PIT;
    const r = seeded(5901);
    g.fillStyle = vgrad(g, L1, bot, [[0, rgb(CO[1])], [0.35, rgb(blend(CO[1], CO[0], 0.6))], [1, '#0a0a0a']]);
    g.fillRect(x0, L1 - 4, x1 - x0, bot - L1 + 12);
    for (const y of [L1 + 48, L1 + 98]) {
      g.beginPath();
      g.moveTo(x0, y);
      for (let x = x0 + 30; x <= x1; x += 30) g.lineTo(x, y + (r() - 0.5) * 2);
      g.strokeStyle = 'rgba(0,0,0,.4)';
      g.lineWidth = 1.2;
      g.stroke();
    }
    for (let k = 0; k < 5; k++) {
      const x = x0 + 20 + r() * (x1 - x0 - 40);
      const len = 30 + r() * 70;
      g.fillStyle = vgrad(g, L1 + 6, L1 + 6 + len, [[0, 'rgba(6,5,4,.55)'], [1, 'rgba(6,5,4,0)']]);
      g.beginPath();
      g.moveTo(x - 3, L1 + 6);
      g.lineTo(x + 3, L1 + 6);
      g.lineTo(x + 1, L1 + 6 + len);
      g.lineTo(x - 1, L1 + 6 + len);
      g.fill();
    }
    g.fillStyle = vgrad(g, L1 - 2, L1 + 6, [[0, rgb(ST[4])], [0.25, rgb(ST[3])], [1, rgb(ST[0])]]);
    g.fillRect(x0, L1 - 2, x1 - x0, 8);
    for (let x = x0 + 10; x < x1; x += 24) dot(g, x, L1 + 3);
    for (const G of GEARS) {
      g.fillStyle = vgrad(g, G.y - 11, G.y + 11, [[0, rgb(ST[3])], [1, rgb(ST[0])]]);
      g.fillRect(G.x - 11, G.y - 11, 22, 22);
      for (const [dx, dy] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) dot(g, G.x + dx, G.y + dy, 'rgba(214,176,100,.4)');
    }
    // His lamp: a bracket, a cage over the bulb.
    const lx = 6178;
    const ly = L1 + 120;
    seg(g, rgb(ST[2]), 2, [[lx + 14, ly - 4], [lx + 4, ly - 4]]);
    glow(g, '255,206,150', lx, ly, 22, 0.5, 22);
    ell(g, 'rgba(255,232,190,1)', lx, ly, 4.4, 5.4);
    g.strokeStyle = rgb(ST[3]);
    g.lineWidth = 0.9;
    for (const a of [-0.8, 0, 0.8]) {
      g.beginPath();
      g.ellipse(lx, ly, 6 * Math.cos(a) + 0.5, 7, 0, 0, TAU);
      g.stroke();
    }
    ell(g, 'rgba(255,220,170,.35)', lx, bot - 4, 26, 3);
  });
// The rails the bed rides on, across the pit at its back and front.
const railArt = () =>
  sprite('ms-rail', [PIT.x0 - 2, L1 + 12, PIT.x1 - PIT.x0 + 4, 10], (g) => {
    g.fillStyle = vgrad(g, L1 + 14, L1 + 21, [[0, rgb(ST[4])], [0.25, rgb(ST[3])], [1, rgb(ST[0])]]);
    g.fillRect(PIT.x0 - 2, L1 + 14, PIT.x1 - PIT.x0 + 4, 7);
    for (let x = PIT.x0 + 30; x < PIT.x1; x += 60) dot(g, x, L1 + 18);
  });
// The chain across the pit's back: a bollard in gold and black on each floor's back edge, the chain sagging between.
const chainArt = () =>
  sprite('ms-chain', [PIT.x0 - 24, L1 - 40, PIT.x1 - PIT.x0 + 48, 44], (g) => {
    const a = [PIT.x0 - 12, L1 - 30];
    const b = [PIT.x1 + 12, L1 - 30];
    let last = null;
    for (let k = 0; k <= 48; k++) {
      const u = k / 48;
      const x = a[0] + (b[0] - a[0]) * u;
      const y = a[1] + 22 * 4 * u * (1 - u);
      if (last) {
        g.strokeStyle = k % 2 ? rgb(ST[4]) : rgb(ST[2]);
        g.lineWidth = k % 2 ? 1.1 : 1.8;
        g.beginPath();
        g.moveTo(last[0], last[1]);
        g.lineTo(x, y);
        g.stroke();
      }
      last = [x, y];
    }
    for (const [x] of [a, b]) {
      ell(g, 'rgba(0,0,0,.5)', x, L1, 9, 2);
      g.fillStyle = rgb(ST[1]);
      g.fillRect(x - 7, L1 - 3, 14, 3);
      for (let k = 0; k < 5; k++) {
        g.fillStyle = k % 2 ? '#141414' : rgb(BR[2]);
        g.fillRect(x - 3, L1 - 3 - (k + 1) * 6, 6, 6);
      }
      g.fillStyle = hgrad(g, x - 3, x + 3, [[0, 'rgba(0,0,0,.35)'], [0.4, 'rgba(255,240,210,.12)'], [1, 'rgba(0,0,0,.45)']]);
      g.fillRect(x - 3, L1 - 33, 6, 30);
      ell(g, rgb(ST[4]), x, L1 - 33, 3, 1.2);
    }
  });
export function drawPit(g, vx, st) {
  const angles = gearAngles((st * 0.04) % TAU);
  onPlane(g, vx, DZ, () => stamp(g, pitBack()));
  onPlane(g, vx, DZ - 3, () => stamp(g, railArt()));
  for (const [z, dark] of [[10, true], [8.5, true], [7, true], [5.5, true], [4, true], [3, false]]) onPlane(g, vx, z, () => {
    GEARS.forEach((G, i) => {
      g.save();
      g.translate(G.x, G.y);
      g.rotate(angles[i]);
      stamp(g, gearArt(G, dark));
      g.restore();
      if (!dark) stamp(g, gearLight(G), G.x, G.y);
    });
  });
  // The pit floor's top, seen past the gears, wet with oil.
  const bot = PIT.bot;
  const P = [pr(vx, PIT.x0, bot, -DZ), pr(vx, PIT.x1, bot, -DZ), pr(vx, PIT.x1, bot, DZ), pr(vx, PIT.x0, bot, DZ)];
  g.fillStyle = '#121212';
  g.beginPath();
  P.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.fill();
  onPlane(g, vx, -DZ + 3, () => stamp(g, railArt()));
  onPlane(g, vx, DZ - 4, () => stamp(g, chainArt()));
}

// The bed (homemap.js MOVERS 'bed'): a tread-plate carriage on the pit's rails, its top seen, its front in gold and black, its rollers.
let BED = null;
function bedTop(w) {
  if (BED) return BED;
  const k = 2;
  BED = canvas(w * k, 2 * DZ * k);
  const g = BED.getContext('2d');
  g.scale(k, k);
  g.fillStyle = vgrad(g, 0, 2 * DZ, [[0, rgb(ST[1])], [0.5, rgb(ST[2])], [1, rgb(ST[3])]]);
  g.fillRect(0, 0, w, 2 * DZ);
  for (let y = 2; y < 2 * DZ; y += 5) for (let x = ((y / 5) % 2) * 5; x < w; x += 10) seg(g, (y / 5) % 2 ? 'rgba(150,156,160,.22)' : 'rgba(0,0,0,.25)', 1, [[x, y], [x + 3, y + 1.6]]);
  for (const x of [1, w - 4]) {
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(x, 0, 3, 2 * DZ);
  }
  g.fillStyle = vgrad(g, 2 * DZ - 4, 2 * DZ, [[0, 'rgba(255,236,200,0)'], [1, 'rgba(255,236,200,.3)']]);
  g.fillRect(0, 2 * DZ - 4, w, 4);
  BED.box = [0, 0, w, 2 * DZ];
  return BED;
}
const bedFront = (w) =>
  sprite(`ms-bedf${w}`, [0, -1, w, 20], (g) => {
    g.fillStyle = vgrad(g, 0, 11, [[0, rgb(ST[4])], [0.2, rgb(ST[3])], [1, rgb(ST[1])]]);
    g.fillRect(0, 0, w, 11);
    hazard(g, 3, 3, w - 6, 5, 4, 0.8);
    for (const x of [14, w - 14]) {
      ell(g, '#0b0b0c', x, 13.5, 4.6, 4.6);
      ell(g, rgb(ST[3]), x, 13.5, 1.6, 1.6);
    }
  });
export function drawBed(g, vx, at, w) {
  const xe = vx > at.x + w ? at.x + w : vx < at.x ? at.x : null;
  if (xe !== null) {
    const p = [pr(vx, xe, at.y, -DZ), pr(vx, xe, at.y + 11, -DZ), pr(vx, xe, at.y + 11, DZ), pr(vx, xe, at.y, DZ)];
    g.fillStyle = rgb(ST[1]);
    g.beginPath();
    p.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.fill();
  }
  const c = bedTop(w);
  c.box[0] = at.x;
  drawTop(g, vx, c, at.y, 6);
  onPlane(g, vx, -DZ, () => stamp(g, bedFront(w), at.x, at.y));
}

// A saw: its plate let into the floor's top (gold and black round the slot), the blade turning up through it.
const sawPlate = (x) => {
  const c = sprite(`ms-saw${x}`, [x - 34, 0, 68, 14], (g) => {
    hazard(g, x - 34, 0, 68, 14, 4, 0.75);
    g.fillStyle = vgrad(g, 2, 12, [[0, rgb(ST[1])], [1, rgb(ST[3])]]);
    g.fillRect(x - 30, 2.5, 60, 9);
    g.fillStyle = '#050505';
    g.fillRect(x - 27, 6, 54, 2.4);
    for (const xx of [x - 28, x + 28]) for (const y of [3.6, 10.4]) dot(g, xx, y);
  });
  return c;
};
const bladeArt = () =>
  sprite('ms-blade', [-28, -28, 56, 56], (g) => {
    g.fillStyle = rgb(ST[4]);
    g.beginPath();
    for (let k = 0; k < 32; k++) {
      const a = (k / 32) * TAU;
      g.lineTo(Math.cos(a) * 26.5, Math.sin(a) * 26.5);
      g.lineTo(Math.cos(a + 0.12) * 21.5, Math.sin(a + 0.12) * 21.5);
    }
    g.fill();
    ell(g, rgb([150, 154, 158]), 0, 0, 20.5, 20.5);
    g.strokeStyle = 'rgba(255,255,255,.18)';
    g.lineWidth = 1;
    for (const rr of [8, 13, 17]) {
      g.beginPath();
      g.arc(0, 0, rr, 0.4, 1.9);
      g.stroke();
    }
    ell(g, rgb(ST[2]), 0, 0, 7, 7);
    ell(g, rgb(BR[2]), 0, 0, 3, 3);
    for (let k = 0; k < 4; k++) ell(g, rgb(ST[0]), Math.cos(k * 1.57) * 4.8, Math.sin(k * 1.57) * 4.8, 0.9, 0.9);
  });
export function drawSaw(g, vx, s, up, now) {
  const c = sawPlate(s.x);
  drawTop(g, vx, c, s.y, 4);
  if (up <= 0) return;
  g.save();
  g.beginPath();
  g.rect(s.x - 40, s.y - 60, 80, 60);
  g.clip();
  g.translate(s.x, s.y + 22 - up * 26);
  g.rotate((now / 40) % TAU);
  stamp(g, bladeArt());
  g.restore();
  if (up >= 1) for (let i = 0; i < 6; i++) {
    const u = ((now / 260 + i / 6) % 1);
    g.fillStyle = `rgba(255,${200 + Math.round(40 * (1 - u))},140,${(0.9 * (1 - u)).toFixed(2)})`;
    g.fillRect(s.x + 22 + u * (10 + i * 4), s.y - 6 - u * (8 + i * 2) + u * u * 12, 1.4, 1.4);
  }
}

// ---------- The light (into homeart.js's light map) ----------
// Added: his lathe's lamp, the pit's caged lamp up through the gears, the bay's amber.
export function lightShop(m) {
  // Each pendant's warm fall on the wall and its pool on the floor, stronger than the house's (the War Room's look).
  for (const x of [5900, 6380]) {
    glow(m, '255,186,116', x, L1 - 120, 170, 0.6, 130);
    glow(m, '255,206,150', x, L1 - 8, 190, 0.7, 30);
  }
  glow(m, '255,200,140', 5742, L1 - 44, 70, 0.6, 46);
  glow(m, '255,190,120', 6150, L1 + 95, 85, 1, 70);
  glow(m, '255,196,130', 6080, L1 + 50, 100, 0.45, 40);
  glow(m, '255,170,90', 6396, L1 - 32, 60, 0.15, 36);
  glow(m, '255,214,170', 6125, L1 - 130, 520, 0.2, 170);
  // A little of it over the floor's edge, so the footing and his rock under it read (the dark below still wins).
  glow(m, '200,190,176', 6125, L1 + 70, 560, 0.24, 90);
}
// Multiplied after: the ceiling falling into dark, each column's shade on the wall and floor away from its lamp, the machines' shade
// on the floor, the pit darker the deeper.
export function shadeShop(m) {
  m.fillStyle = vgrad(m, L2 + HM.DECK, L2 + HM.DECK + 80, [[0, 'rgb(120,120,130)'], [1, 'rgb(255,255,255)']]);
  m.fillRect(5650, L2 + HM.DECK, 950, 80);
  for (const [x, s] of [[5862, -1], [6236, 1]]) {
    glow(m, '40,40,48', x + s * 16, (L2 + L1) / 2 + 60, 12, 0.55, 150);
    glow(m, '30,30,36', x + s * 30, L1, 34, 0.6, 6);
  }
  for (const [x, w] of [[5736, 64], [6278, 28], [6504, 40], [6396, 50]]) glow(m, '30,30,36', x, L1 - 2, w, 0.55, 7);
  m.fillStyle = vgrad(m, L1 + 10, PIT.bot, [[0, 'rgb(255,255,255)'], [1, 'rgb(110,110,120)']]);
  m.fillRect(PIT.x0, L1 + 10, PIT.x1 - PIT.x0, PIT.bot - L1 - 10);
}
// The additive layer: the bulbs themselves.
export function glowShop(a) {
  glow(a, '255,170,96', 6178, L1 + 120, 18, 0.55, 18);
  glow(a, '255,180,110', -17 + 5760, L1 - 77, 10, 0.5, 8);
}
