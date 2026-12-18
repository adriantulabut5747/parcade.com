// Harry's other pet (Dec 18, Area 14): a giant old snapping turtle, painted in the cave's own hand (drowncave.js's moss, mossart.js's
// cushions, caveprops.js's ink edge), in parts that move: shell, belly, tail, four legs on two bones each, a neck of skin folds, skull, jaw,
// eye, the collar with the last ring on it. beast.js poses it and drives it; asleep, its moss covers it and it reads as a hill (`drawHill`).
// Everything here in its own space: 0, 0 the top middle of its shell, looking right. Every shape and colour mine, unseen by Adrian.
import { moss, shroom } from './canalart.js';
import { CAVE_MOSS, cushion } from './mossart.js';
import { HILL, drop } from './beastrun.js';
import { TAU, canvas, clamp01, glow, hgrad, line, mix, seeded, vgrad } from './paint.js';
import { JUNGLE as J } from './rootwater.js';
import { stone } from './homefall.js';

const { rgb, blend, ell, seg, fillPts, curve } = J;
const INKY = '#0b0d09';
const SKIN = [[34, 40, 30], [66, 74, 52], [104, 112, 76], [156, 160, 108]];
const HORN = [[30, 27, 18], [70, 62, 40], [116, 104, 66], [176, 162, 106]];

// ---------- Pictures, kept ----------
const PICS = new Map();
export const sharpness = { k: 1.5 };
function pic(key, box, paint, more = 1) {
  const k = sharpness.k * more;
  let e = PICS.get(key);
  if (!(e?.k >= k)) {
    const c = canvas(Math.ceil(box[2] * k), Math.ceil(box[3] * k));
    const g = c.getContext('2d');
    g.scale(k, k);
    g.translate(-box[0], -box[1]);
    g.lineJoin = g.lineCap = 'round';
    paint(g);
    PICS.set(key, (e = { c, box, k }));
  }
  return e;
}
const put = (g, e) => g.drawImage(e.c, ...e.box);
// A shape with an ink edge, a fill, and what's painted inside it.
function solid(g, path, fill, inside, edge = 3) {
  path(g);
  g.strokeStyle = INKY;
  g.lineWidth = edge * 2;
  g.stroke();
  g.fillStyle = fill;
  g.fill();
  if (!inside) return;
  g.save();
  path(g);
  g.clip();
  inside();
  g.restore();
}
// A closed smooth line through points.
const round = (pts) => (g) => {
  g.beginPath();
  const n = pts.length;
  const m = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  g.moveTo(...m(0));
  for (let i = 1; i <= n; i++) g.quadraticCurveTo(...pts[i % n], ...m(i));
  g.closePath();
};
// Old hide: folds across it, then worn scales, each its own shape and tone, a few catching the light.
function hide(g, x, y, w, h, seed, o = {}) {
  const r = seeded(seed);
  const P = o.P ?? SKIN;
  for (let k = 0; k < (w * h) / (o.grain ?? 46); k++) {
    const px = x + r() * w;
    const py = y + r() * h;
    const q = (1.6 + r() * 3) * (o.s ?? 1);
    const up = clamp01(1 - (py - y) / h);
    const c = blend(blend(P[0], P[1], r()), P[2], r() * 0.75 * (0.3 + up * 0.7));
    fillPts(g, rgb(c, 0.75), [[px - q, py], [px - q * 0.3, py - q * 0.8], [px + q * 0.8, py - q * 0.5], [px + q, py + q * 0.3], [px, py + q * 0.8]]);
    if (r() < 0.2) seg(g, rgb(P[3], 0.3), 0.7, [[px - q * 0.8, py - q * 0.2], [px - q * 0.2, py - q * 0.8], [px + q * 0.6, py - q * 0.5]]);
  }
}

// ---------- The shell ----------
const END = 246;
// Its top line and its rim, u along it.
const top = (u) => drop(u) + Math.max(0, (Math.abs(u) - 204) / 42) ** 2 * 50;
const rim = (u) => 116 - 8 * Math.cos((u / END) * 1.5) + (u < -150 ? ((-150 - u) / 96) ** 2 * 10 : 0);
const on = (u, v) => [u * (1 + 0.02 * Math.sin(v * 3)), mix(top(u), rim(u), v)];
const PLATES = [-226, -138, -50, 42, 132, 222];
function plate(g, pts, apex, c, r) {
  const cx = apex[0];
  const cy = apex[1];
  // Four or more faces rising to a blunt point behind its middle: lit up and left, dark down and right.
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const m = [(a[0] + b[0]) / 2 - cx, (a[1] + b[1]) / 2 - cy];
    const d = Math.hypot(...m) || 1;
    const lit = clamp01(0.5 - (m[1] * 0.75 + m[0] * 0.45) / d / 1.7);
    fillPts(g, rgb(blend(blend(HORN[0], c, 0.45 + lit * 0.5), HORN[3], Math.max(0, lit - 0.55) * 0.55)), [a, b, [cx, cy]]);
  }
  // The rings it has put on, year by year, never quite even.
  for (let k = 1; k < 7; k++) {
    const u = 1 - k * 0.135 - r() * 0.03;
    const q = pts.map(([x, y]) => [mix(cx, x, u) + (r() - 0.5) * 2, mix(cy, y, u) + (r() - 0.5) * 2]);
    q.push(q[0]);
    seg(g, `rgba(10,9,5,${(0.5 - k * 0.04).toFixed(2)})`, 1.5, q);
    seg(g, rgb(HORN[3], 0.2), 0.8, q.map(([x, y]) => [x + 0.6, y + 1.5]).slice(0, 1 + Math.ceil(q.length * 0.6)));
  }
  // Ridges running out from the point, chips, stains.
  for (let k = 0; k < 13; k++) {
    const p = pts[Math.floor(r() * pts.length)];
    const q = pts[Math.floor(r() * pts.length)];
    const [ex, ey] = [mix(p[0], q[0], r()), mix(p[1], q[1], r())];
    const s = 0.2 + r() * 0.3;
    seg(g, r() < 0.5 ? 'rgba(8,8,4,.32)' : rgb(HORN[3], 0.16), 0.8 + r(), [[mix(cx, ex, s), mix(cy, ey, s)], [mix(cx, ex, 0.75) + (r() - 0.5) * 4, mix(cy, ey, 0.75)], [mix(cx, ex, 0.97), mix(cy, ey, 0.97)]]);
  }
  ell(g, rgb(HORN[3], 0.4), cx - 2, cy - 2, 5, 3);
}
function paintShell(g) {
  const r = seeded(140);
  const N = 60;
  const us = Array.from({ length: N + 1 }, (_, i) => -END + (i / N) * END * 2);
  // Its far side, over the top line: knobs of the ridge down its back, so the top has a depth you stand in the middle of.
  const far = us.filter((u) => Math.abs(u) < 222).map((u) => [u, top(u) - 10 - 7 * Math.max(0, Math.sin((u + 40) / 28)) ** 0.6 * (1 - Math.abs(u) / 260)]);
  solid(g, () => (g.beginPath(), far.forEach((p) => g.lineTo(...p)), g.lineTo(222, 60), g.lineTo(-222, 60), g.closePath()), rgb(blend(HORN[0], HORN[1], 0.4)), null, 2.6);
  // The rim's plates under the big ones: saw-toothed at the tail.
  for (let i = 0; i < 14; i++) {
    const a = -END + (i / 14) * END * 2;
    const b = -END + ((i + 1) / 14) * END * 2;
    const m = (a + b) / 2;
    const out = 13 + 12 * clamp01((-m - 60) / 150) + 4 * clamp01((m - 120) / 100);
    const p = [[a + 1, rim(a) - 22], [b - 1, rim(b) - 22], [b + 1, rim(b) + 3], [m - 5 - out * 0.35, rim(m) + out], [a - 1, rim(a) + 2]];
    const c = blend(HORN[1], HORN[2], r() * 0.7);
    solid(g, round(p), vgrad(g, rim(m) - 24, rim(m) + out, [[0, rgb(blend(c, HORN[3], 0.25))], [0.5, rgb(c)], [1, rgb(blend(c, [8, 8, 5], 0.6))]]), () => {
      for (let k = 0; k < 4; k++) curve(g, 'rgba(10,9,5,.4)', 1.2, a + 2, rim(a) - 12 + k * 6, m - 4, rim(m) - 6 + k * 7, b - 2, rim(b) - 13 + k * 6);
      for (let k = 0; k < 9; k++) ell(g, r() < 0.5 ? 'rgba(12,12,7,.34)' : rgb(HORN[3], 0.2), a + r() * (b - a), rim(m) - 18 + r() * 30, 1 + r() * 2.4, 0.8 + r() * 1.4);
    }, 2.2);
  }
  const body = () => {
    g.beginPath();
    us.forEach((u) => g.lineTo(u, top(u)));
    [...us].reverse().forEach((u) => g.lineTo(u, rim(u) - 10 - 3 * Math.abs(Math.sin(u / 35))));
    g.closePath();
  };
  solid(g, body, rgb(HORN[0]), () => {
    // Two rows: the ridge's edge along the top, the great keeled ones under it.
    for (let i = 0; i + 1 < PLATES.length; i++) {
      const [a, b] = [PLATES[i] + 2.4, PLATES[i + 1] - 2.4];
      const m = (a + b) / 2;
      const V = (u, v) => on(u, v);
      const c = blend(HORN[1], HORN[2], 0.2 + r() * 0.6);
      plate(g, [V(a, -0.1), V(m, -0.14), V(b, -0.1), V(b - 4, 0.13), V(m, 0.19), V(a + 4, 0.14)], V(m - 10, 0.02), blend(c, HORN[2], 0.3), r);
      plate(g, [V(a + 5, 0.18), V(m, 0.235), V(b - 5, 0.17), V(b + 1, 0.5), V(b - 11, 0.84), V(m, 0.9), V(a + 11, 0.85), V(a - 1, 0.5)], V(m - 12, 0.4), c, r);
    }
    // Dark in the seams and down toward the rim, the light along the top.
    for (let k = 0; k < 18; k++) glow(g, '6,8,5', -230 + k * 27, 112, 42, 0.5, 26);
    for (const u of [-250, 250]) glow(g, '6,8,5', u, 90, 60, 0.6, 70);
    glow(g, '206,204,140', -60, 8, 190, 0.16, 46);
    // Old hurts: a healed gouge across two plates, a hook's barb still in it.
    seg(g, 'rgba(8,7,4,.8)', 3.4, [[66, 34], [82, 52], [91, 74], [106, 88]]);
    seg(g, rgb(HORN[3], 0.4), 1.2, [[68.6, 34], [84.6, 52], [93.6, 74], [108, 87]]);
    // Lime and little snails' shells low down, where it lies in the water.
    for (let k = 0; k < 46; k++) {
      const u = -225 + r() * 450;
      const y = rim(u) - 12 - r() * r() * 34;
      ell(g, 'rgba(10,12,8,.5)', u + 0.8, y + 0.8, 2.6, 2.2);
      ell(g, rgb(blend([120, 118, 92], [188, 184, 146], r()), 0.7), u, y, 1 + r() * 1.8, 0.9 + r() * 1.4);
    }
  }, 3);
  // What has grown on it: thick along the top where you stand, in patches down the plates, hanging off the seams and the rim.
  for (let k = 0; k < 15; k++) {
    const u = -205 + r() * 410;
    const [x, y] = on(u, 0.16 + r() * 0.16);
    moss(g, x, y, 34 + r() * 30, 8, r, 12 + r() * 20);
  }
  for (let k = 0; k < 8; k++) {
    const [x, y] = on(-215 + k * 60 + r() * 20, 0.55 + r() * 0.25);
    moss(g, x, y, 22 + r() * 24, 7, r, 8 + r() * 14);
  }
  for (let k = 0; k < 12; k++) {
    const u = -228 + k * 40 + r() * 12;
    moss(g, u, rim(u) - 10, 24 + r() * 16, 6, r, 22 + r() * 20);
  }
  const crest = us.filter((u) => Math.abs(u) < 214).map((u) => [u, top(u) - 3]);
  cushion(g, crest.filter((_, i) => i % 2 === 0), 77, CAVE_MOSS, 1.25, 0.4);
  cushion(g, crest.filter((_, i) => i % 2 === 0).map(([x, y]) => [x, y + 5]), 78, CAVE_MOSS, 0.8, 0.3);
  // Low things only: nothing on its top stands in your way.
  for (const u of [-186, -122, -64, 34, 92, 176]) J.fern(g, u, top(u) - 4, 11 + r() * 6, r);
  for (const [u, v] of [[-150, 0.3], [-20, 0.34], [118, 0.3], [196, 0.42]]) {
    const [x, y] = on(u, v);
    for (let k = 0; k < 4; k++) shroom(g, x + k * 5 - 8, y + (k % 2) * 3, 3.4 + r() * 3);
  }
  for (const [u, l] of [[-170, 44], [-30, 34], [86, 40], [186, 30]]) {
    const [x, y] = on(u, 0.5);
    J.climber(g, x, y - 20, y + l, 12, r);
  }
}
export const shell = () => pic('shell', [-272, -58, 544, 250], paintShell);

// ---------- Under it ----------
const belly = () =>
  pic('belly', [-200, 84, 420, 96], (g) => {
    const r = seeded(51);
    const pts = [[-196, 96], [-150, 138], [-60, 156], [60, 160], [150, 148], [208, 104], [160, 88], [-150, 86]];
    solid(g, round(pts), vgrad(g, 90, 162, [[0, '#15160e'], [0.5, '#4c452c'], [1, '#2a2618']]), () => {
      for (const x of [-120, -44, 36, 112]) {
        seg(g, 'rgba(8,8,5,.8)', 2.6, [[x - 6, 92], [x + 3, 124], [x - 2, 164]]);
        seg(g, 'rgba(206,192,130,.2)', 1.2, [[x - 3, 110], [x + 5, 126], [x + 1, 160]]);
      }
      for (let k = 0; k < 50; k++) ell(g, r() < 0.5 ? 'rgba(10,10,6,.3)' : 'rgba(190,176,118,.12)', -180 + r() * 360, 118 + r() * 42, 3 + r() * 9, 1 + r() * 1.6);
      g.fillStyle = vgrad(g, 88, 134, [[0, 'rgba(4,6,4,.92)'], [1, 'rgba(4,6,4,0)']]);
      g.fillRect(-200, 84, 420, 60);
    });
  });
// A leg's two bones, its joint at 0, 0, hanging straight down; `fore` the front pair. LEG: how long each is.
export const LEG = { up: 86, low: 80 };
const thigh = (fore) =>
  pic(`thigh${fore}`, [-50, -44, 100, 156], (g) => {
    const w = fore ? 1 : 1.08;
    solid(g, round([[-30 * w, -34], [4, -40], [36 * w, -28], [38 * w, 10], [30 * w, 58], [24, 96], [0, 106], [-24, 96], [-32 * w, 54], [-40 * w, 6]]), hgrad(g, -40, 40, [[0, rgb(SKIN[2])], [0.42, rgb(SKIN[1])], [1, rgb(SKIN[0])]]), () => {
      hide(g, -46, -44, 92, 152, fore ? 5 : 9);
      for (let k = 0; k < 8; k++) curve(g, 'rgba(10,12,8,.5)', 1.6, -40, -14 + k * 15, -2, -2 + k * 15, 40, -16 + k * 15), curve(g, rgb(SKIN[3], 0.2), 1, -38, -11.5 + k * 15, -2, 0.5 + k * 15, 36, -13 + k * 15);
      glow(g, '5,8,5', 36, 40, 40, 0.6, 90);
      glow(g, '5,8,5', 0, -40, 60, 0.75, 34);
    });
  });
const shin = (fore) =>
  pic(`shin${fore}`, [-44, -34, 88, 140], (g) => {
    const r = seeded(fore ? 31 : 37);
    solid(g, round([[-25, -22], [2, -29], [26, -20], [27, 18], [22, 56], [24, 88], [0, 94], [-24, 88], [-23, 54], [-30, 16]]), hgrad(g, -32, 32, [[0, rgb(SKIN[2])], [0.45, rgb(SKIN[1])], [1, rgb(SKIN[0])]]), () => {
      hide(g, -40, -32, 80, 128, fore ? 15 : 19, { grain: 60 });
      // Big plates down its front, each lapping the next.
      for (let k = 0; k < 6; k++) {
        const y = -8 + k * 15;
        const x = 9 + r() * 4;
        const p = [[x - 17, y], [x - 3, y - 6], [x + 14, y - 1], [x + 15, y + 9], [x - 1, y + 15], [x - 16, y + 10]];
        fillPts(g, INKY, p.map(([a, b]) => [x + (a - x) * 1.12, y + 4 + (b - y - 4) * 1.2]));
        fillPts(g, rgb(blend(SKIN[1], HORN[2], 0.35 + r() * 0.4)), p);
        seg(g, rgb(SKIN[3], 0.5), 1.2, [p[0], p[1], p[2]]);
      }
      glow(g, '5,8,5', 32, 50, 32, 0.45, 70);
      glow(g, '5,8,5', -4, 96, 46, 0.55, 22);
    });
  });
const foot = (fore) =>
  pic(`foot${fore}`, [-52, -30, 112, 52], (g) => {
    for (let i = 0; i < 4; i++) {
      const x = -2 + i * 13;
      solid(g, () => (g.beginPath(), g.moveTo(x - 5, 2), g.quadraticCurveTo(x + 12, 0, x + 17, 15), g.quadraticCurveTo(x + 4, 15, x - 5, 11), g.closePath()), vgrad(g, 0, 15, [[0, '#b9ac7c'], [1, '#3a3320']]), null, 1.8);
    }
    solid(g, round([[-32, -18], [0, -26], [28, -16], [46, -2], [44, 9], [10, 13], [-30, 13], [-40, 2]]), vgrad(g, -24, 13, [[0, rgb(SKIN[2])], [0.5, rgb(SKIN[1])], [1, rgb(SKIN[0])]]), () => {
      hide(g, -44, -28, 92, 42, fore ? 41 : 47, { grain: 40 });
      for (let i = 0; i < 3; i++) curve(g, 'rgba(8,10,6,.65)', 1.8, 8 + i * 12, -12 + i * 3, 13 + i * 12, -2, 11 + i * 12, 12);
    });
  });

// ---------- Tail, neck ----------
const tailRing = () =>
  pic('tail', [-22, -34, 44, 62], (g) => {
    solid(g, () => (g.beginPath(), g.moveTo(-9, -16), g.quadraticCurveTo(-8, -28, 5, -31), g.quadraticCurveTo(6, -22, 10, -15), g.closePath()), vgrad(g, -31, -14, [[0, rgb(HORN[3])], [1, rgb(HORN[1])]]), null, 2);
    solid(g, round([[-16, -14], [0, -20], [16, -14], [18, 2], [13, 17], [0, 21], [-13, 17], [-18, 2]]), vgrad(g, -20, 21, [[0, rgb(SKIN[2])], [0.45, rgb(SKIN[1])], [1, rgb(SKIN[0])]]), () => hide(g, -20, -20, 40, 42, 61, { grain: 34 }), 2.2);
  });
// One fold of the neck's loose skin, 0, 0 its middle, the head's way right.
const fold = (i) =>
  pic(`fold${i}`, [-34, -48, 68, 96], (g) => {
    solid(g, round([[-18, -34], [0, -41], [17, -33], [23, -4], [17, 32], [0, 42], [-19, 33], [-25, 0]]), vgrad(g, -40, 42, [[0, rgb(SKIN[2])], [0.34, rgb(blend(SKIN[1], SKIN[2], 0.4))], [0.72, rgb(SKIN[1])], [1, rgb(SKIN[0])]]), () => {
      hide(g, -30, -44, 60, 88, 71 + i * 5, { grain: 40 });
      curve(g, 'rgba(8,11,7,.6)', 3, -12, -42, -23, 0, -11, 42);
      curve(g, rgb(SKIN[3], 0.34), 1.6, 10, -38, 19, -6, 13, 22);
      glow(g, '5,8,5', -20, 8, 22, 0.7, 50);
      glow(g, '5,8,5', 4, 44, 40, 0.65, 22);
    }, 2.4);
    // A few soft tags of skin along the top.
    for (let k = 0; k < 2; k++) solid(g, () => (g.beginPath(), g.moveTo(-9 + k * 12, -36), g.quadraticCurveTo(-7 + k * 12, -46, 0 + k * 12, -45), g.quadraticCurveTo(2 + k * 11, -40, 2 + k * 12, -35), g.closePath()), rgb(SKIN[2]), null, 1.4);
  });

// ---------- The head: 0, 0 where the neck meets it, the beak out right ----------
export const EYE = [66, -19, 11.5];
const BEAK = ['#191510', '#4a412a', '#8c7d50', '#c9b87c'];
const skull = () =>
  pic('skull', [-40, -70, 190, 112], (g) => {
    const r = seeded(900);
    const path = () => {
      g.beginPath();
      g.moveTo(-26, -22);
      g.bezierCurveTo(-16, -42, 10, -50, 34, -49);
      g.bezierCurveTo(50, -50, 60, -47, 74, -41);
      g.bezierCurveTo(92, -36, 108, -30, 121, -19);
      g.bezierCurveTo(130, -11, 133, 0, 131, 12);
      // The hook of the beak, then back along the mouth.
      g.quadraticCurveTo(130, 24, 123, 31);
      g.quadraticCurveTo(119, 19, 110, 13);
      g.bezierCurveTo(92, 9, 76, 16, 56, 15);
      g.bezierCurveTo(40, 14, 30, 22, 14, 25);
      g.bezierCurveTo(-8, 30, -26, 24, -30, 4);
      g.closePath();
    };
    solid(g, path, vgrad(g, -50, 30, [[0, rgb(blend(SKIN[2], SKIN[3], 0.35))], [0.36, rgb(blend(SKIN[1], SKIN[2], 0.5))], [0.75, rgb(SKIN[1])], [1, rgb(SKIN[0])]]), () => {
      hide(g, -34, -52, 130, 84, 77, { grain: 30, s: 0.95 });
      // The crown's plates, worn nearly smooth.
      for (const [x, y, w, h] of [[-4, -36, 17, 9], [20, -41, 18, 9], [44, -41, 15, 8], [10, -24, 14, 8], [34, -27, 14, 7]]) {
        const p = Array.from({ length: 7 }, (_, k) => [x + Math.cos((k / 7) * TAU) * w * (0.8 + r() * 0.3), y + Math.sin((k / 7) * TAU) * h * (0.8 + r() * 0.3)]);
        fillPts(g, 'rgba(9,11,7,.75)', p.map(([a, b]) => [x + (a - x) * 1.14, y + 1 + (b - y) * 1.2]));
        fillPts(g, rgb(blend(SKIN[2], HORN[2], 0.2 + r() * 0.5)), p);
        seg(g, rgb(SKIN[3], 0.5), 1.1, p.slice(3, 7));
      }
      // The horn of the beak, coming out of the skin in a ragged edge.
      fillPts(g, vgrad(g, -34, 30, [[0, BEAK[3]], [0.4, BEAK[2]], [1, BEAK[1]]]), [[92, -40], [86, -26], [93, -18], [85, -9], [89, 0], [78, 5], [72, 18], [140, 40], [142, -30]]);
      for (let k = 0; k < 8; k++) curve(g, 'rgba(28,22,12,.36)', 1.1, 88 + k * 5, -30 + k * 2.4, 98 + k * 4, -8 + k * 2, 96 + k * 4, 14 + k * 2);
      seg(g, 'rgba(255,244,196,.5)', 2, [[94, -31], [110, -23], [121, -12], [126, 0]]);
      for (let k = 0; k < 12; k++) ell(g, 'rgba(30,24,14,.35)', 90 + r() * 38, -22 + r() * 34, 1 + r() * 2.4, 0.8 + r());
      ell(g, '#0c0a07', 119, -10, 3.6, 2.6);
      seg(g, 'rgba(255,240,190,.4)', 1, [[116, -13], [120, -13.6], [123, -11.6]]);
      // Where the eye sits: a deep ring of folds.
      for (const [q, c] of [[1.95, 'rgba(8,10,7,.35)'], [1.55, rgb(SKIN[0])], [1.36, rgb(blend(SKIN[1], SKIN[2], 0.5))], [1.14, '#0a0b08']]) ell(g, c, EYE[0], EYE[1], EYE[2] * q, EYE[2] * q * 0.94);
      for (let k = 0; k < 5; k++) curve(g, 'rgba(8,10,7,.5)', 1.2, EYE[0] - 14 - k * 5, EYE[1] - 8 + k * 2, EYE[0] - 18 - k * 5, EYE[1] + 4, EYE[0] - 11 - k * 4, EYE[1] + 15 + k);
      // The brow over it, its shade on the eye.
      fillPts(g, rgb(blend(SKIN[2], SKIN[3], 0.4)), [[46, -32], [58, -38], [76, -35], [84, -25], [74, -29], [60, -31.5]]);
      seg(g, 'rgba(7,9,6,.8)', 2, [[46, -31], [60, -31], [74, -28.4], [84, -24]]);
      // Pale streak back from the mouth; the jaw's shade.
      curve(g, 'rgba(188,180,112,.4)', 4, 60, 8, 30, 6, -18, 16);
      glow(g, '5,8,5', -22, 18, 46, 0.6, 26);
    }, 3.2);
    // Its crown has been under moss a long time.
    cushion(g, [[-24, -28], [-6, -42], [16, -49], [38, -50], [58, -47]], 12, CAVE_MOSS, 0.95, 0.5);
    moss(g, 2, -32, 34, 7, r, 16);
    J.fern(g, 8, -48, 13, r);
  }, 1.7);
const jaw = () =>
  pic('jaw', [-40, -26, 150, 60], (g) => {
    const r = seeded(41);
    const path = () => {
      g.beginPath();
      g.moveTo(-24, -14);
      g.bezierCurveTo(10, -10, 50, -4, 84, -6);
      g.quadraticCurveTo(93, -8, 97, -16);
      g.quadraticCurveTo(102, -2, 92, 8);
      g.bezierCurveTo(70, 20, 24, 26, -4, 20);
      g.bezierCurveTo(-22, 14, -30, 0, -24, -14);
      g.closePath();
    };
    solid(g, path, vgrad(g, -16, 24, [[0, rgb(SKIN[1])], [1, rgb(SKIN[0])]]), () => {
      hide(g, -30, -16, 100, 42, 83, { grain: 36 });
      fillPts(g, vgrad(g, -16, 18, [[0, BEAK[2]], [1, BEAK[0]]]), [[52, -10], [58, 2], [50, 8], [60, 24], [110, 20], [110, -20]]);
      // The mouth's inside along the top: dark, wet.
      seg(g, '#3b1c1a', 5, [[-20, -13], [30, -8], [82, -6]]);
      seg(g, 'rgba(210,130,110,.4)', 1.2, [[-10, -13], [34, -9], [78, -7]]);
    }, 3);
    for (const [x, l] of [[12, 13], [24, 9], [40, 11]]) solid(g, () => (g.beginPath(), g.moveTo(x - 4, 20), g.quadraticCurveTo(x - 2, 20 + l, x + 2, 20 + l), g.quadraticCurveTo(x + 4, 24, x + 4, 18), g.closePath()), rgb(SKIN[1]), null, 1.5);
    moss(g, 0, 18, 24, 4, r, 12);
  }, 1.7);
const iris = () =>
  pic('iris', [-14, -14, 28, 28], (g) => {
    const r = seeded(7);
    ell(g, '#0b0906', 0, 0, 12.6, 12.6);
    const f = g.createRadialGradient(0, 0, 1, 0, 0, 12);
    for (const [q, c] of [[0, '#ffe79a'], [0.45, '#e9a93a'], [0.8, '#a35f18'], [1, '#3c1d08']]) f.addColorStop(q, c);
    g.fillStyle = f;
    g.beginPath();
    g.arc(0, 0, 11.6, 0, TAU);
    g.fill();
    for (let k = 0; k < 46; k++) {
      const a = r() * TAU;
      const [q, w] = [3 + r() * 3, 8 + r() * 3.4];
      seg(g, r() < 0.5 ? 'rgba(90,44,8,.5)' : 'rgba(255,232,150,.45)', 0.5 + r() * 0.5, [[Math.cos(a) * q, Math.sin(a) * q], [Math.cos(a + 0.06) * w, Math.sin(a + 0.06) * w]]);
    }
  }, 2.6);
// lid: 0 wide open, 1 shut. wide: the pupil, 0 a slit, 1 all but the whole eye (it's afraid).
function eye(g, lid, wide, look) {
  const [x, y, r] = EYE;
  g.save();
  g.beginPath();
  g.ellipse(x, y, r, r * 0.94, 0, 0, TAU);
  g.clip();
  if (lid < 0.97) {
    g.save();
    g.translate(x + look[0] * 1.4, y + look[1] * 1.4);
    put(g, iris());
    ell(g, '#070503', 0, 0, mix(1.7, 7.4, wide), mix(8.6, 8, wide));
    g.restore();
    ell(g, 'rgba(255,255,244,.95)', x - 4, y - 4.4, 2.5, 2);
    ell(g, 'rgba(226,240,220,.5)', x + 4.4, y + 4.8, 1.5, 1);
    g.fillStyle = vgradOnce(g);
    g.fillRect(x - r, y - r, r * 2, r * 1.1);
  }
  // Two lids closing to a line a little under the middle.
  const up = mix(-r * 1.1, r * 0.24, lid);
  const dn = mix(r * 1.1, r * 0.24, lid);
  for (const [a, s, c] of [[up, -1, rgb(blend(SKIN[1], SKIN[2], 0.55))], [dn, 1, rgb(SKIN[1])]]) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x - r - 2, y + s * r * 1.4);
    g.lineTo(x - r - 2, y + r * 0.1);
    g.quadraticCurveTo(x, y + a * 1.5, x + r + 2, y + r * 0.1);
    g.lineTo(x + r + 2, y + s * r * 1.4);
    g.closePath();
    g.fill();
    curve(g, '#0a0b08', 1.5, x - r - 2, y + r * 0.1, x, y + a * 1.5, x + r + 2, y + r * 0.1);
  }
  g.restore();
}
let shadeOf = null;
let shadeFor = null;
const vgradOnce = (g) => (shadeFor === g ? shadeOf : ((shadeFor = g), (shadeOf = vgrad(g, EYE[1] - EYE[2], EYE[1] + 2, [[0, 'rgba(8,6,3,.75)'], [1, 'rgba(8,6,3,0)']]))));

// ---------- Harry's collar: a band of old iron with his hook stamped on it ----------
const collar = () =>
  pic('collar', [-26, -52, 52, 104], (g) => {
    const r = seeded(33);
    solid(g, round([[-10, -42], [4, -46], [13, -38], [16, 0], [11, 40], [-2, 47], [-13, 40], [-15, 0]]), vgrad(g, -46, 47, [[0, '#8a7c66'], [0.3, '#51483c'], [0.7, '#37302a'], [1, '#191613']]), () => {
      for (let k = 0; k < 30; k++) ell(g, r() < 0.6 ? 'rgba(150,78,34,.42)' : 'rgba(14,12,10,.4)', (r() - 0.5) * 30, -44 + r() * 90, 1.5 + r() * 5, 1 + r() * 3);
      curve(g, 'rgba(236,220,180,.4)', 1.6, 6, -42, 12, -4, 8, 36);
      curve(g, 'rgba(8,7,6,.7)', 2, -9, -40, -12, 0, -10, 40);
      // His mark.
      g.strokeStyle = '#120f0c';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(2, -10);
      g.lineTo(2, 4);
      g.arc(-2, 4, 4, 0, Math.PI);
      g.stroke();
    }, 2.6);
    for (const y of [-34, -20, 18, 32]) ell(g, INKY, 1, y, 3.2, 3.2), ell(g, '#9c8d72', 0.6, y - 0.5, 2, 2);
  });
// The last ring: the same iron as the ones in the roof, on a lug over the collar.
const ring = () =>
  pic('ring', [-20, -20, 40, 48], (g) => {
    solid(g, () => (g.beginPath(), g.roundRect(-6, 10, 12, 16, 3)), '#4a4238', null, 2);
    for (const [w, c] of [[9, INKY], [5, '#6d6454'], [1.8, '#c9bd9c']]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.arc(w < 2 ? -0.8 : 0, w < 2 ? -0.8 : 0, 12, w < 2 ? 2.6 : 0, w < 2 ? 5 : TAU);
      g.stroke();
    }
  });
export const link = (flat) =>
  pic(`link${flat}`, [-9, -6, 18, 12], (g) => {
    for (const [w, c] of [[5.6, INKY], [3, '#5c5348'], [0.9, '#b3a78c']]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      if (flat) g.moveTo(-6, 0), g.lineTo(6, 0);
      else g.ellipse(0, 0, 5.6, 3, 0, 0, TAU);
      g.stroke();
    }
  });

// ---------- The whole of it ----------
// Two bones from hip to foot; `bend` which way the joint goes. Returns the joint.
function knee(hx, hy, fx, fy, bend) {
  const d = Math.min(LEG.up + LEG.low - 1, Math.max(26, Math.hypot(fx - hx, fy - hy)));
  const a = Math.atan2(fy - hy, fx - hx);
  const c = Math.acos(Math.max(-1, Math.min(1, (LEG.up ** 2 + d * d - LEG.low ** 2) / (2 * LEG.up * d))));
  return [hx + Math.cos(a + bend * c) * LEG.up, hy + Math.sin(a + bend * c) * LEG.up];
}
const at = (g, x, y, a, e, sx = 1, sy = sx) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(sx, sy);
  put(g, e);
  g.restore();
};
// A picture of a part in the dark across its back.
const DARK = new Map();
function dark(e) {
  let d = DARK.get(e);
  if (!d) {
    const c = canvas(e.c.width, e.c.height);
    const g = c.getContext('2d');
    g.drawImage(e.c, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(7,12,9,.62)';
    g.fillRect(0, 0, c.width, c.height);
    DARK.set(e, (d = { ...e, c }));
  }
  return d;
}
function leg(g, q, fore, size = 1, put1 = (e) => e) {
  const [hx, hy, fx, fy, ankle] = q;
  const [kx, ky] = knee(hx, hy, fx, fy - 12, fore ? 1 : -1);
  at(g, fx, fy, ankle, put1(foot(fore)), size);
  at(g, kx, ky, Math.atan2(fy - 12 - ky, fx - kx) - Math.PI / 2, put1(shin(fore)), size);
  at(g, hx, hy, Math.atan2(ky - hy, kx - hx) - Math.PI / 2, put1(thigh(fore)), size);
}
// b: { x, y its shell's top middle in the world, a its tip, head [x, y] where the neck ends (its own space), tilt the head's, jaw 0-1, lid,
// wide, look [x, y], legs [near front, near back, far front, far back] each [hip x, hip y, foot x, foot y, ankle] in its own space, tail
// [[x, y], ...], shadeFar how dark the far side is, ringUp how far the ring stands up (0 lying, 1) }
export const PIVOT = 96;
export const PLUG = [196, 84];
export function place(b, u, v) {
  const [s, c] = [Math.sin(b.a), Math.cos(b.a)];
  return [b.x + u * c - (v - PIVOT) * s, b.y + PIVOT + u * s + (v - PIVOT) * c];
}
export const neckAt = (b, u) => {
  const [p, h] = [PLUG, b.head];
  const m = [mix(p[0], h[0], 0.55), mix(p[1], h[1], 0.35) - 4];
  const k = 1 - u;
  return [k * k * p[0] + 2 * k * u * m[0] + u * u * h[0], k * k * p[1] + 2 * k * u * m[1] + u * u * h[1]];
};
// Where the ring is, its own space.
export const RING_U = 0.3;
export function ringAt(b) {
  const [x, y] = neckAt(b, RING_U);
  return [x + 2, y - 42];
}
export function drawBeast(g, b) {
  g.save();
  g.translate(b.x, b.y + PIVOT);
  g.rotate(b.a);
  g.translate(0, -PIVOT);
  // The far pair, smaller, up and darker: across its back from you.
  g.save();
  g.translate(16, -9);
  leg(g, b.legs[2], true, 0.9, dark);
  leg(g, b.legs[3], false, 0.9, dark);
  g.restore();
  // Tail, tip first.
  const n = b.tail.length;
  for (let i = n - 1; i >= 0; i--) {
    const [x, y] = b.tail[i];
    const [px, py] = b.tail[Math.max(0, i - 1)];
    const s = mix(1.25, 0.3, i / (n - 1));
    at(g, x, y, i ? Math.atan2(py - y, px - x) : 0, tailRing(), s);
  }
  put(g, belly());
  // The neck: folds from the head back into the shell.
  const N = 9;
  for (let i = N; i >= 0; i--) {
    const u = i / N;
    const [x, y] = neckAt(b, u);
    const [x2, y2] = neckAt(b, Math.min(1, u + 0.06));
    const [x1, y1] = neckAt(b, Math.max(0, u - 0.06));
    at(g, x, y, Math.atan2(y2 - y1, x2 - x1), fold(i % 3), mix(1.12, 0.86, u));
  }
  // The head: the jaw swings from its corner under the skull.
  g.save();
  g.translate(b.head[0], b.head[1]);
  g.rotate(b.tilt);
  at(g, 18, 20, b.jaw * 0.5, jaw());
  put(g, skull());
  eye(g, b.lid, b.wide, b.look);
  g.restore();
  // The collar, where the neck comes out, and the ring on it; `bare` once it's off.
  if (!b.bare) wearCollar(g, b);
  // The near legs, then the shell over the top of them.
  leg(g, b.legs[1], false);
  leg(g, b.legs[0], true);
  put(g, shell());
  g.restore();
}
function wearCollar(g, b) {
  const [cx, cy] = neckAt(b, RING_U);
  const [dx, dy] = neckAt(b, RING_U + 0.1);
  const ca = Math.atan2(dy - cy, dx - cx);
  at(g, cx, cy, ca, collar(), 1.04);
  const [rx, ry] = ringAt(b);
  at(g, rx, ry - (b.tug ?? 0), mix(1.1, b.pull ?? 0, b.ringUp), ring());
}
// Off it: the ring in your hand, the collar going down. 0, 0 their middles.
export const drawRing = (g) => put(g, ring());
export const drawCollar = (g) => put(g, collar());

// ---------- Asleep: what has grown over it, one hill, that breaks in pieces and slides off when it wakes ----------
const HX = [-336, 450];
// Its outline past the shell: down into the water behind, and in front a saddle where the ring stands out, then a knoll over its head.
const PROFILE = [[-336, 214], [-316, 158], [-282, 120], [-246, 92], [-214, 62], [214, 56], [236, 72], [262, 84], [304, 75], [346, 80], [390, 104], [424, 146], [450, 214]];
const hillTop = (x) => {
  const wave = 3 * Math.sin(x * 0.07) + 2 * Math.sin(x * 0.19);
  if (x > -214 && x < 214) return top(x) + 3 + wave;
  const i = Math.max(1, PROFILE.findIndex(([q]) => q >= x));
  const [p, q] = [PROFILE[i - 1], PROFILE[i]];
  const u = (x - p[0]) / (q[0] - p[0]);
  return mix(p[1], q[1], x > 250 && x < 350 ? u * u * (3 - 2 * u) : u) + wave;
};
const hill = () =>
  pic('hill', [HX[0] - 20, -40, HX[1] - HX[0] + 40, 260], (g) => {
    const r = seeded(404);
    const xs = Array.from({ length: 80 }, (_, i) => HX[0] + (i / 79) * (HX[1] - HX[0]));
    const line0 = xs.map((x) => [x, hillTop(x)]);
    // Its far side, so its top has a depth.
    const back = xs.filter((x) => Math.abs(x) < 226).map((x) => [x, top(x) - 19 * (1 - (Math.abs(x) / 240) ** 3) + 2 * Math.sin(x * 0.11)]);
    solid(g, () => (g.beginPath(), back.forEach((p) => g.lineTo(...p)), g.lineTo(226, 110), g.lineTo(-226, 110), g.closePath()), '#22301b', null, 2.4);
    cushion(g, back.filter((_, i) => i % 3 === 0), 407, CAVE_MOSS, 0.9, 0.3);
    solid(g, () => (g.beginPath(), line0.forEach((p) => g.lineTo(...p)), g.lineTo(HX[1], 220), g.lineTo(HX[0], 220), g.closePath()), vgrad(g, 0, 190, [[0, '#3c4727'], [0.45, '#2b2d1c'], [1, '#12140e']]), () => {
      // Rock showing through, big low down, then earth and moss in hanging banks, each lit along its top.
      for (let k = 0; k < 44; k++) {
        const x = HX[0] + r() * (HX[1] - HX[0]);
        const y0 = hillTop(x);
        const y = y0 + 26 + r() * (186 - y0);
        const q = 13 + ((y - y0) / 160) * 24 + r() * 10;
        stone(g, x, y, q * 1.25, q * 0.8, blend([40, 46, 40], [74, 80, 64], r()), r, 0.16);
      }
      for (let tier = 0; tier < 3; tier++)
        for (let k = 0; k < 8; k++) {
          const x = HX[0] + 24 + (k + (tier % 2) * 0.5) * 96 + r() * 26;
          const y = hillTop(x) + 24 + tier * 44 + r() * 18;
          const w = 40 + r() * 40;
          cushion(g, [0, 1, 2, 3, 4].map((i) => [x - w + (i / 4) * w * 2, y + Math.sin((i / 4) * Math.PI) * -9 + r() * 5 + (i % 4 ? 0 : 7)]), 500 + tier * 10 + k, CAVE_MOSS, 1.25, 0.5);
          moss(g, x, y + 7, w * 1.1, 9, r, 18 + r() * 18);
        }
      g.fillStyle = vgrad(g, 120, 200, [[0, 'rgba(6,10,8,0)'], [1, 'rgba(6,10,8,.75)']]);
      g.fillRect(HX[0], 120, HX[1] - HX[0], 100);
    }, 2.6);
    cushion(g, line0.filter((_, i) => i % 3 === 0), 405, CAVE_MOSS, 1.5, 0.45);
    cushion(g, line0.filter((_, i) => i % 3 === 0).map(([x, y]) => [x, y + 7]), 406, CAVE_MOSS, 1, 0.4);
    for (const x of [-286, -232, -168, -96, 40, 118, 190, 284, 330, 392]) J.fern(g, x, hillTop(x) + 2, 12 + r() * 9, r);
    for (const [x, d] of [[-250, 60], [-60, 70], [150, 54], [320, 46]]) J.leafCluster(g, x, hillTop(x) + d, 18 + r() * 5, r);
    for (const [x, d] of [[-190, 34], [10, 40], [226, 62]]) for (let k = 0; k < 4; k++) shroom(g, x + k * 5, hillTop(x) + d + (k % 2) * 3, 3.6 + r() * 3);
  });
// Where it breaks, each break ragged. LUMPS: [its middle x, its middle y] from the shell's top middle.
const CUTS = [HX[0] - 20, -236, -128, -18, 92, 196, 290, HX[1] + 20];
const cut = (i, y) => (i === 0 || i === CUTS.length - 1 ? CUTS[i] : CUTS[i] + 13 * Math.sin(y * 0.09 + i * 2) + 7 * Math.sin(y * 0.23 + i));
export const LUMPS = CUTS.slice(1).map((c, i) => [(c + CUTS[i]) / 2, 110]);
const lump = (i) => {
  const [mx, my] = LUMPS[i];
  const [x0, x1] = [CUTS[i] - 22, CUTS[i + 1] + 22];
  return pic(`lump${i}`, [x0 - mx, -40 - my, x1 - x0, 260], (g) => {
    const side = (k) => Array.from({ length: 27 }, (_, n) => [cut(k, n * 10 - 40) - mx, n * 10 - 40 - my]);
    g.beginPath();
    [...side(i), ...side(i + 1).reverse()].forEach((p) => g.lineTo(...p));
    g.closePath();
    g.clip();
    g.translate(-mx, -my);
    put(g, hill());
  });
};
export function drawLump(g, i) {
  put(g, lump(i));
}
export const drawHill = (g) => put(g, hill());
// Every picture of it, one a call, so a loading frame takes one; true when they're all there.
const ALL = [shell, belly, () => thigh(true), () => thigh(false), () => shin(true), () => shin(false), () => foot(true), () => foot(false), tailRing, () => fold(0), () => fold(1), () => fold(2), skull, jaw, iris, collar, ring, () => link(0), () => link(1), hill, ...LUMPS.map((_, i) => () => lump(i))];
let warmed = 0;
let warmedK = 0;
export function warmBeast() {
  if (warmedK !== sharpness.k) (warmedK = sharpness.k), (warmed = 0);
  if (warmed >= ALL.length) return true;
  ALL[warmed++]();
  return warmed >= ALL.length;
}

// ---------- How it moves ----------
// Its stride: from where one foot comes down to where it comes down again, how much of that it's on the ground, how high it lifts it.
export const STRIDE = 292;
const DUTY = 0.62;
const LIFT = 50;
// The ground its feet find, under the water, from the top of its shell when it stands.
const GROUND = 270;
const HIPS = [[158, 118], [-142, 122], [150, 112], [-134, 116]];
const PHASE = [0, 0.56, 0.5, 0.06];
const HOME = [172, -150, 158, -142];
// The pose for how far it has gone (d), how far up it stands (up 0-1), how hard it's going (go 0-1), `swim` its legs rowing instead.
export function legsAt(b, d, go, up, swim = 0, t = 0) {
  const low = GROUND - (HILL.lie - HILL.stand) * (1 - up) - (b.lift ?? 0);
  return HIPS.map(([hx, hy], i) => {
    const f = (((d / STRIDE + PHASE[i]) % 1) + 1) % 1;
    const half = (STRIDE * DUTY) / 2;
    const on = f < DUTY;
    const q = on ? f / DUTY : (f - DUTY) / (1 - DUTY);
    const sx = on ? mix(half, -half, q) : mix(-half, half, q * q * (3 - 2 * q));
    const sy = on ? 0 : -LIFT * Math.sin(Math.PI * q) * (i % 2 ? 0.8 : 1);
    let fx = HOME[i] + sx * go * 0.86;
    let fy = low + sy * go;
    let an = on ? 0 : mix(0.5, -0.35, q) * go;
    if (swim) {
      const w = t * 4.4 + PHASE[i] * TAU;
      fx = mix(fx, HOME[i] + Math.cos(w) * 74 - (i % 2 ? 40 : -10), swim);
      fy = mix(fy, 214 + Math.sin(w) * 40, swim);
      an = mix(an, 0.6 + Math.sin(w) * 0.4, swim);
    }
    // Its foot stays on the ground when the body tips.
    const s = Math.sin(-b.a);
    const c = Math.cos(b.a);
    const [x, y] = [fx, fy - PIVOT];
    return [hx, hy, x * c - y * s, PIVOT + x * s + y * c, an - b.a * (1 - swim)];
  });
}
// Which feet came down between two distances: for the splash, the knock and the sound.
export const stepsIn = (d0, d1) => PHASE.map((p, i) => (Math.floor(d1 / STRIDE + p) !== Math.floor(d0 / STRIDE + p) ? i : -1)).filter((i) => i >= 0);
export const footX = (i) => HOME[i] + (STRIDE * DUTY * 0.86) / 2;
