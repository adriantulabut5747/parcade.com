// Area 14, "Harry's Other Pet" (Dec 18, Adrian's pick of three): the last ring past the high ledge is on a collar, the hill you're standing on
// is the giant old turtle that wears it. You're in his coat (the road's first line). It wakes and snaps its chain (a film), bolts for the river with
// you on it (you play it: beastrun.js), and goes through the old sluice and under (a film), where canal.js's swim begins.
// His: the pick and that shape. Mine: every time, look, sound and line here, and that it's scared, not angry.
// The cave is drownway.js's, the same road run on past the last ledge, so nothing changes as the road hands over.
// Dev: ?campaign=1&beast=1, or beast={"wake":2.4} | {"d":3900,"x":0} | {"dive":0.8} | {"under":2} (&hold freezes it).
// Test: node browser-tests/beast-run.mjs
import { audioReady, playAt, setBeds, setSong, setSongLevel, setUnderwater } from './audio.js';
import { EYE, LUMPS, drawBeast, drawHill, drawLump, footX, legsAt, link, neckAt, place, ringAt, sharpness, stepsIn, warmBeast } from './beastart.js';
import { CATCH, END, HILL, OVER, ROCK, THINGS, TRUNK, drop, feet, newRide, pace, step } from './beastrun.js';
import { bannerSprite } from './art.js';
import { bake, drumArt, moss, put, root } from './canalart.js';
import { warmCanal } from './canal.js';
import { onPlane, sOf, VY } from './depth.js';
import { LIVE, drownRoof } from './drownart.js';
import { drawDrownBack, drawDrownOver, holdSharp } from './drownway.js';
import { GRAIN, INK, TAU, clamp01, ease, easeOut, filmKit, gameBody, glow, line, missCard, mix, oval, prompt, readMs, ringPrompt, seeded, span, subtitle, vgrad, youLook } from './film.js';
import { drawHookLine } from './fx.js';
import { stamp, stampHero } from './heroes.js';
import { JUNGLE as J } from './rootwater.js';
import { stone } from './homefall.js';
import { KEY, LOOKOUT, PISTOL, RIFLE } from './sim.js';

const { rgb, blend, ell, seg, fillPts } = J;
const h1 = (i, n = 0) => {
  const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const W = HILL.water;
const snd = (n, vol = 1, pan = 0) => playAt(n, pan, vol);

// ---------- Asleep, on the road ----------
const SLEEP_HEAD = [285, 132];
const STAND_HEAD = [334, 74];
const restTail = (k = 1) => Array.from({ length: 9 }, (_, i) => [-206 - i * 17 * k + i * i * 0.5, 102 + i * 6 + Math.sin(i * 0.9) * 3]);
const asleep = () => {
  const b = { x: HILL.x, y: HILL.lie, a: 0, head: SLEEP_HEAD, tilt: 0.16, jaw: 0, lid: 1, wide: 0.2, look: [0, 0], tail: restTail(), ringUp: 0.35, pull: 0 };
  b.legs = legsAt(b, 0, 0, 0);
  return b;
};
let tick = 0;
// seen: the camera's box. Its pictures are painted one every few frames from the ledge before it.
export function drawAsleep(g, seen, now) {
  if (seen.l + seen.w < HILL.x - 1900) return;
  sharpness.k = Math.max(1, Math.min(1.75, Math.round((g.getTransform().a || 1) * 4) / 4));
  if (++tick % 4 === 0) warmBeast();
  if (seen.l + seen.w < HILL.x - 420 || seen.l > HILL.x + 520) return;
  drawBeast(g, asleep());
  g.save();
  g.translate(HILL.x, HILL.lie);
  drawHill(g);
  g.restore();
  // The one thing that gives it away: it breathes out, under the water in front of it, every few seconds.
  const u = (now % 5200) / 1500;
  if (u < 1) for (let i = 0; i < 6; i++) {
    const v = clamp01(u * 1.5 - i * 0.09);
    if (v > 0 && v < 1) oval(g, `rgba(214,232,208,${(0.5 * Math.sin(Math.PI * v)).toFixed(3)})`, HILL.x + 428 + Math.sin(i * 2.4) * 14, W + 3 - v * 3, 1.5 + v * 3.4, 1 + v * 1.6);
  }
}

// ---------- What's across the cave ----------
const bark = [[26, 21, 13], [56, 45, 28], [92, 76, 46], [146, 126, 80]];
// The broken end of a trunk, toward you: its rings, its splinters, its bark round it. 0, 0 its middle.
const endArt = (i) =>
  bake(`beastlog${i}`, -24, -24, 48, 48, (g) => {
    const r = seeded(60 + i);
    const R = TRUNK;
    const rim = (q, j) => Array.from({ length: 18 }, (_, k) => [Math.cos((k / 18) * TAU) * R * q * (1 - j + r() * j * 2), Math.sin((k / 18) * TAU) * R * q * (1 - j + r() * j * 2)]);
    fillPts(g, INK, rim(1.16, 0.05));
    fillPts(g, rgb(bark[1]), rim(1, 0.06));
    fillPts(g, vgrad(g, -R, R, [[0, '#c9ac72'], [0.5, '#94784a'], [1, '#4d3c24']]), rim(0.8, 0.07));
    for (let k = 1; k < 6; k++) {
      g.strokeStyle = 'rgba(58,40,20,.5)';
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(1, 1, k * 2.1, k * 1.9, 0.3, 0, TAU);
      g.stroke();
    }
    for (let k = 0; k < 7; k++) {
      const a = r() * TAU;
      line(g, 'rgba(34,22,12,.7)', 0.9, [[Math.cos(a) * 3, Math.sin(a) * 3], [Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78]]);
    }
    for (let k = 0; k < 4; k++) fillPts(g, '#dcc48c', [[-7 + k * 4, -3 + r() * 6], [-5 + k * 4, -4 + r() * 6], [-6 + k * 4 + (r() - 0.5) * 3, -12 + r() * 4]]);
    moss(g, 0, -R + 1, 30, 7, r, 10);
  }, 2);
const fernArt = (i) => bake(`beastfern${i}`, -34, -36, 68, 80, (g) => { const r = seeded(i * 7 + 3); moss(g, 0, 2, 42, 8, r, 30); J.fern(g, 0, 0, 22, r); J.climber(g, 6, 0, 34, 12, r); });
// What holds a high one up: roots out of the roof, two of them twisted round it. Its middle at 0, 0, the roof up at -340.
const slingArt = (i) =>
  bake(`beastsling${i}`, -64, -350, 128, 392, (g) => {
    const r = seeded(19 + i * 5);
    for (const [x, w, to] of [[-30, 9, -7], [26, 11, 5], [2, 15, 0]]) {
      const pts = Array.from({ length: 13 }, (_, k) => [mix(x, to, (k / 12) ** 1.6) + (Math.sin(k * 0.8 + x) * 7 + Math.sin(k * 0.37 + x * 2 + i) * 9) * (1 - k / 12), -346 + k * 28]);
      line(g, INK, w + 4.5, pts);
      line(g, '#43341f', w, pts);
      line(g, 'rgba(190,164,112,.34)', w * 0.2, pts.map(([q, y]) => [q - w * 0.24, y]));
      line(g, 'rgba(16,11,7,.5)', w * 0.2, pts.map(([q, y]) => [q + w * 0.28, y]));
    }
    for (let k = 0; k < 8; k++) moss(g, (r() - 0.5) * 34 * (1 - k / 9), -318 + k * 38, 34 - k * 2, 9, r, 26);
    for (let k = 0; k < 4; k++) root(g, (r() - 0.5) * 22, -30 + r() * 20, 40 + r() * 34, Math.PI / 2 + (r() - 0.5) * 0.9, 5, r);
  }, 1.75);
// And round the trunk itself, over its near side.
const loopArt = () =>
  bake('beastloop', -24, -24, 48, 48, (g) => {
    for (const [x, w] of [[-5, 7], [4, 5]]) {
      const pts = Array.from({ length: 11 }, (_, k) => [x + Math.sin((k / 10) * Math.PI) * 5, -19 + k * 3.7]);
      line(g, INK, w + 3.6, pts);
      line(g, '#55432b', w, pts);
      line(g, 'rgba(214,188,132,.5)', 1.3, pts.map(([q, y]) => [q - w * 0.22, y]));
    }
  }, 2);
// Its foot goes into the water: dissolved from y0 down, a little foam where it meets it.
const sink = (g, x, w, y0, r) => {
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = vgrad(g, y0, y0 + 46, [[0, 'rgba(0,0,0,0)'], [0.3, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,1)']]);
  g.fillRect(x - w * 3, y0, w * 6, 400);
  g.restore();
  for (let k = 0; k < 9; k++) glow(g, '176,206,186', x + (k / 8 - 0.5) * w * 2.1, y0 + 3 + (r() - 0.5) * 5, 12 + r() * 9, 0.3, 4 + r() * 3);
};
// What a low one lies on: a stack of rock out of the water, against the far wall. Its top at 0, 0.
const stackArt = (i) =>
  bake(`beaststack${i}`, -80, -34, 160, 330, (g) => {
    const r = seeded(340 + i * 11);
    // Dark rock behind them, so no light comes through between.
    fillPts(g, '#1c2621', [...Array.from({ length: 12 }, (_, k) => [-(24 + (k / 11) ** 1.3 * 38) + Math.sin(k * 2.1 + i) * 5, 4 + k * 27]), ...Array.from({ length: 12 }, (_, k) => [24 + ((11 - k) / 11) ** 1.3 * 38 + Math.sin(k * 1.7) * 5, 4 + (11 - k) * 27])]);
    for (let y = 296; y > 2; ) {
      // Courses of one, two or three rocks, none the size of the last.
      const n = 1 + Math.floor(r() * 2.6);
      const h = (n === 1 ? 26 : 17) + r() * 13;
      const w = 30 + (y / 300) ** 1.3 * 36 + (r() - 0.5) * 16;
      for (let k = 0; k < n; k++) stone(g, n === 1 ? (r() - 0.5) * 12 : mix(-w, w, (k + 0.5) / n) * 0.9 + (r() - 0.5) * 8, y - h * 0.5 + (r() - 0.5) * 9, (w / n) * (1.12 + r() * 0.3), h * 0.72, blend([38, 48, 41], [84, 95, 76], r() * 0.7 + (1 - y / 300) * 0.3), r, 0.2);
      y -= h * 0.92;
    }
    for (const [x, y, w] of [[-18, -4, 50], [20, 0, 46], [0, 64, 60], [-24, 140, 56], [26, 210, 60]]) moss(g, x, y, w, 10, r, 30);
    J.fern(g, -26, -4, 22, r);
    J.fern(g, 28, 60, 18, r);
    sink(g, 0, 60, 246, r);
  }, 1.5);
// A trunk across the cave at height y over the ground of the world, seen from where you are: its far end in the wall, its near one broken
// off toward us. `half` 0 the part behind the play line, 1 the part before it. The high ones hang by roots, the low ones lie on a stack.
const ZB = 78;
const ZF = -13;
function drawTrunk(g, vx, x, y, i, half, high, roof) {
  const R = TRUNK;
  const at = (z) => [vx + (x - vx) * sOf(z), VY + (y - VY) * sOf(z), R * sOf(z)];
  const [za, zb] = half ? [0, ZF] : [ZB, 0];
  if (!half) onPlane(g, vx, high ? ZB + 4 : ZB - 12, () => put(g, high ? slingArt(i % 3) : stackArt(i % 3), x, high ? y : y + R * 0.7));
  const n = 10;
  const A = at(za);
  const B = at(zb);
  const dx = B[0] - A[0];
  const dy = B[1] - A[1];
  const t = Math.atan2(dy, dx);
  const [nx, ny] = Math.abs(dx) + Math.abs(dy) > 1 ? [-Math.sin(t), Math.cos(t)] : [0, 1];
  // Its body: the outline of every slice of it, then bark in bands along it, light on top.
  for (const [grow, c] of [[2.4, INK], [0, rgb(bark[1])]]) {
    for (let k = 0; k <= n; k++) {
      const q = at(mix(za, zb, k / n));
      oval(g, c, q[0], q[1], q[2] + grow, q[2] + grow);
    }
    fillPts(g, c, [[A[0] + nx * (A[2] + grow), A[1] + ny * (A[2] + grow)], [B[0] + nx * (B[2] + grow), B[1] + ny * (B[2] + grow)], [B[0] - nx * (B[2] + grow), B[1] - ny * (B[2] + grow)], [A[0] - nx * (A[2] + grow), A[1] - ny * (A[2] + grow)]]);
  }
  for (let k = 0; k < 9; k++) {
    const u = -0.86 + (k / 8) * 1.72;
    const up = u * Math.sign(ny || 1);
    const c = up < -0.35 ? rgb(bark[3], 0.7) : up < 0.1 ? rgb(bark[2], 0.7) : rgb(bark[0], 0.75);
    seg(g, c, 2.6, [[A[0] + nx * A[2] * u, A[1] + ny * A[2] * u], [mix(A[0], B[0], 0.5) + nx * A[2] * (u + (h1(k, i) - 0.5) * 0.16), mix(A[1], B[1], 0.5) + ny * A[2] * u], [B[0] + nx * B[2] * u, B[1] + ny * B[2] * u]]);
  }
  for (const z of half ? [-8] : [58, 30]) {
    const q = at(z + h1(i, z) * 8);
    const e = fernArt(i % 3);
    g.drawImage(e.c, q[0] - 34 * 0.8, q[1] - q[2] - 36 * 0.8, 68 * 0.8, 80 * 0.8);
  }
  // Its far end goes in among stones and moss; its near one hangs over us by a second root, or just sticks out, broken.
  if (!half) onPlane(g, vx, ZB, () => put(g, plugArt(i % 2), x, y));
  if (half && high) onPlane(g, vx, -8, () => (put(g, slingArt((i + 1) % 3), x, y), put(g, loopArt(), x, y)));
  if (half) onPlane(g, vx, ZF, () => put(g, endArt(i % 4), x, y));
}
const plugArt = (i) =>
  bake(`beastplug${i}`, -40, -40, 80, 84, (g) => {
    const r = seeded(90 + i);
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * TAU + i;
      stone(g, Math.cos(a) * 19, Math.sin(a) * 17, 11 + r() * 5, 9 + r() * 4, blend([34, 43, 37], [74, 85, 68], r()), r, 0.2);
    }
    moss(g, 0, -20, 56, 10, r, 22);
    moss(g, 6, 12, 40, 8, r, 24);
  }, 1.5);
// A stone tooth off the roof, its point at 0, 0: one big one between two short ones, lit from under by the water.
const toothArt = (i) =>
  bake(`beasttooth${i}`, -70, -360, 140, 366, (g) => {
    const r = seeded(i * 31 + 5);
    const cone = (x, y, w, l, dim) => {
      const s = r() * 40;
      const at = (u, d) => [x + d * w * (0.07 + 0.93 * (1 - u) ** 0.85) * (0.9 + 0.2 * Math.sin(u * 11 + s + d * 2)) + Math.sin(u * 4 + s) * 7 * (1 - u), y - l * (1 - u)];
      const side = (d, o) => Array.from({ length: 15 }, (_, k) => at(k / 14, d)).map(([a, b]) => [a + d * o, b]);
      fillPts(g, INK, [...side(-1, 2.2), [x, y + 3], ...side(1, 2.2).reverse()]);
      fillPts(g, vgrad(g, y - l, y, [[0, '#1b2420'], [0.45, dim ? '#36433a' : '#48564a'], [0.85, dim ? '#56645a' : '#7d8b74'], [1, '#aeb894']]), [...side(-1, 0), ...side(1, 0).reverse()]);
      fillPts(g, 'rgba(8,14,12,.42)', [...side(0.25, 0), ...side(1, 0).reverse()]);
      for (let k = 1; k < 9; k++) {
        const u = k / 9 + (r() - 0.5) * 0.06;
        line(g, 'rgba(6,10,8,.45)', 1.3, [at(u, -0.96), [at(u, 0)[0], at(u, 0)[1] + 5], at(u - 0.02, 0.96)]);
      }
      line(g, 'rgba(214,224,184,.4)', 1.6, Array.from({ length: 9 }, (_, k) => at(0.4 + k * 0.07, -0.62)));
    };
    cone(-34, -128 - r() * 20, 24, 220, true);
    cone(38, -104 - r() * 30, 28, 250, true);
    cone(0, 0, 50, 356, false);
    for (let k = 0; k < 6; k++) moss(g, (k - 2.5) * 15, -268 + Math.abs(k - 2.5) * 22 + r() * 30, 34, 9, r, 34);
    moss(g, -8, -150, 26, 7, r, 20);
  }, 1.75);
// The boulder: one round stone, mossy on a side.
const rockArt = () =>
  bake('beastrock', -24, -24, 48, 48, (g) => {
    const r = seeded(17);
    ell(g, INK, 0, 0, ROCK.r + 2.6, ROCK.r + 2.4);
    ell(g, '#59645a', 0, 0, ROCK.r, ROCK.r);
    g.save();
    g.beginPath();
    g.arc(0, 0, ROCK.r, 0, TAU);
    g.clip();
    for (let k = 0; k < 13; k++) stone(g, (r() - 0.5) * 30, (r() - 0.5) * 30, 5 + r() * 6, 4 + r() * 5, blend([50, 58, 50], [104, 112, 92], r()), r, 0.2);
    moss(g, 6, -9, 26, 10, r, 4);
    g.restore();
  }, 2);

// Parcademy's log walk over the channel: you see it coming, they don't.
const CAMP = HILL.x + 4330;
const DECK = 366;
const walkArt = () =>
  bake('beastwalk', -110, -60, 220, 200, (g) => {
    const r = seeded(212);
    for (const x of [-88, -30, 34, 90]) {
      line(g, INK, 13, [[x, 4], [x + 2, 132]]);
      line(g, rgb(bark[1]), 9, [[x, 4], [x + 2, 132]]);
      line(g, rgb(bark[3], 0.5), 2, [[x - 2.6, 6], [x - 1, 130]]);
      moss(g, x, 108, 20, 8, r, 16);
    }
    for (const [a, b] of [[-88, -30], [34, 90]]) line(g, INK, 7, [[a, 22], [b, 92]]), line(g, rgb(bark[2]), 4, [[a, 22], [b, 92]]);
    for (let k = 0; k < 15; k++) {
      const x = -104 + k * 14;
      const y = (r() - 0.5) * 2;
      fillPts(g, INK, [[x - 1, y - 3], [x + 14, y - 3], [x + 14, y + 10], [x - 1, y + 10]]);
      fillPts(g, vgrad(g, -3, 10, [[0, rgb(blend(bark[2], bark[3], r()))], [1, rgb(bark[1])]]), [[x + 0.5, y - 1.5], [x + 12.6, y - 1.5], [x + 12.6, y + 8], [x + 0.5, y + 8]]);
    }
    // Their lantern on a pole.
    line(g, INK, 5, [[78, 0], [78, -50]]);
    line(g, rgb(bark[2]), 2.6, [[78, 0], [78, -50]]);
    line(g, INK, 4, [[77, -48], [64, -46]]);
    ell(g, INK, 64, -37, 6, 8);
    ell(g, '#ffd48a', 64, -37, 3.6, 5.4);
  });
// Water thrown up in a crown: jets fanned out of one line, foam at their foot. Its foot at 0, 0.
const crownArt = (i) =>
  bake(`beastcrown${i}`, -130, -210, 260, 224, (g) => {
    const r = seeded(700 + i * 17);
    for (const [c, q, n] of [['rgba(92,132,122,.5)', 1, 26], ['rgba(170,204,186,.46)', 0.84, 28], ['rgba(236,245,232,.6)', 0.62, 24]]) for (let k = 0; k < n; k++) {
      const a = mix(-1, 1, (k + 0.5) / n) + (r() - 0.5) * 0.22;
      const h = (200 - 130 * Math.abs(a) ** 1.5) * q * (0.45 + r() * 0.57);
      const w = (1.1 + r() * 2.3) * (q + 0.2);
      const s2 = r() * 9;
      const u1 = 0.72 + r() * 0.28;
      // Up and over, thick and thin along its length, then it comes apart in drops.
      const at = (u, d) => [a * 84 * (0.35 + u * 0.95) + Math.sin(u * 5 + s2) * 3 + d * w * (1 - u * 0.8) * (0.75 + 0.5 * Math.sin(u * 15 + s2)), -h * Math.sin(u * 1.95) + 5];
      fillPts(g, c, [...Array.from({ length: 13 }, (_, j) => at((j / 12) * u1, -1)), ...Array.from({ length: 13 }, (_, j) => at((1 - j / 12) * u1, 1))]);
      for (let j = 0; j < 6; j++) {
        const [x, y] = at(u1 + j * 0.035, 0);
        const d = (0.7 + r() * 2.2) * (1 - j * 0.1);
        ell(g, c, x + (r() - 0.5) * (4 + j * 4), y + (r() - 0.5) * (4 + j * 4), d, d);
      }
    }
    for (let k = 0; k < 12; k++) glow(g, '226,240,224', (k - 5.5) * 13, 2 - r() * 10, 14 + r() * 12, 0.3, 9 + r() * 8);
    glow(g, '236,245,232', 0, 2, 100, 0.55, 18);
  }, 1.5);
// What flies off things: a plank, a clod of the hill, a length of trunk, a splinter.
const bitArt = (k) =>
  bake(`beastbit${k}`, -36, -18, 72, 36, (g) => {
    const r = seeded(k * 13 + 2);
    if (k === 2) {
      ell(g, '#1a1d12', 0, 2, 15, 10);
      for (let i = 0; i < 4; i++) stone(g, (r() - 0.5) * 16, 2 + r() * 4, 7, 5, [56, 62, 48], r, 0.2);
      return moss(g, 0, -4, 26, 8, r, 10);
    }
    const [w, h] = [[34, 4.5], [24, 4], 0, [27, 12], [11, 2]][k];
    const q = (o) => [[-w - o, -h - o], [w * 0.8, -h - o], [w + o, -h * 0.2], [w * 0.86, h + o], [-w * 0.7, h + o], [-w - o - 3, h * 0.2]];
    fillPts(g, INK, q(2));
    fillPts(g, vgrad(g, -h, h, [[0, rgb(bark[3])], [0.4, rgb(bark[2])], [1, rgb(bark[0])]]), q(0));
    for (let i = 0; i < 4; i++) seg(g, 'rgba(20,14,8,.5)', 1, [[-w + r() * 8, (r() - 0.5) * h], [w * 0.6, (r() - 0.5) * h * 1.4]]);
    if (k === 3) moss(g, -4, -h + 1, 34, 7, r, 12);
  }, 1.75);

// ---------- The old sluice at the end of the cave: Harry's gate on the river, its iron roller over it ----------
// Its beak is on it a third of a second after the ride ends.
const GATE = HILL.x + END + 580;
const LEAF = [70, -22];
function drawGateLeaf(g, vx, roof) {
  // Hung at a slant across the channel, so you see it's a door and not a post.
  const q = (y, z) => [vx + (GATE + (z - LEAF[1]) * 0.9 - vx) * sOf(z), VY + (y - VY) * sOf(z)];
  const n = 6;
  for (let i = 0; i < n; i++) {
    const [a, b] = [mix(LEAF[0], LEAF[1], i / n), mix(LEAF[0], LEAF[1], (i + 1) / n)];
    const p = [q(roof - 30, a), q(roof - 30, b), q(W + 20, b), q(W + 20, a)];
    fillPts(g, rgb(blend(bark[0], bark[2], 0.3 + h1(i, 3) * 0.6)), p);
    line(g, INK, 1.6, [p[1], p[2]]);
    for (let k = 0; k < 3; k++) {
      const z = mix(a, b, 0.2 + k * 0.28);
      line(g, 'rgba(20,14,8,.4)', 0.8, [q(roof + h1(i, k) * 60, z), q(W, z)]);
    }
  }
  for (const y of [roof + 40, 150, 260, 380]) {
    line(g, INK, 13, [q(y, LEAF[0]), q(y, LEAF[1])]);
    line(g, '#5a3d2a', 9, [q(y, LEAF[0]), q(y, LEAF[1])]);
    line(g, 'rgba(214,150,96,.4)', 2, [q(y - 3, LEAF[0]), q(y - 3, LEAF[1])]);
    for (let i = 0; i < n; i++) {
      const c = q(y, mix(LEAF[0], LEAF[1], (i + 0.5) / n));
      oval(g, '#a0714a', c[0], c[1], 2, 2);
    }
  }
}
// The rock it's hung in, at the near edge: a pillar, the roller in its bearings over it.
const jambArt = () =>
  bake('beastjamb', -70, -260, 190, 780, (g) => {
    const r = seeded(808);
    fillPts(g, '#1a241f', [...Array.from({ length: 16 }, (_, k) => [-14 + Math.sin(k * 1.9) * 7, -262 + k * 51]), ...Array.from({ length: 16 }, (_, k) => [60 + Math.sin(k * 2.3) * 7, 503 - k * 51])]);
    for (let y = 500; y > -270; ) {
      const n = 1 + Math.floor(r() * 2.8);
      const h = (n === 1 ? 34 : 20) + r() * 20;
      const w = 34 + (28 * Math.abs(y - 180)) / 400 + (r() - 0.5) * 18;
      for (let k = 0; k < n; k++) stone(g, 22 + (n === 1 ? (r() - 0.5) * 14 : mix(-w, w, (k + 0.5) / n) * 0.9 + (r() - 0.5) * 10), y - h * 0.5 + (r() - 0.5) * 10, (w / n) * (1.12 + r() * 0.3), h * 0.72, blend([36, 45, 39], [78, 88, 70], r()), r, 0.18);
      y -= h * 0.92;
    }
    for (let k = 0; k < 12; k++) moss(g, 20 + (r() - 0.5) * 50, -230 + k * 62, 44, 10, r, 34);
    for (let k = 0; k < 4; k++) J.climber(g, 10 + (r() - 0.5) * 40, -200 + k * 110, -110 + k * 110, 20, r);
    sink(g, 22, 56, 366, r);
  }, 1.25);

// ---------- The film's times, in seconds ----------
// Wake: the tug, the tremor, its eye, your line, up it gets, the chain, off.
const T = { STIR: 0.55, FACE: 1.1, OPEN: 1.75, LINE: 2.7, BLINK: 3.5, RISE: 5, UP: 6.7, CRY: 6.9, TUG: 8.1, GO: 9.3 };
const LINE = 'It knows this coat.';
// From the sluice: the hit, over its head and off, the water, then under it.
const B = { HIT: 0.42, WATER: 1.75 };
const U = { DARK: 1.25, TURN: 3.1, AWAY: 4.3, TAKEN: 4.7, END: 5.35 };
const TIP = ['Thrown off', 'Hook its collar before you reach the water.'];

export function createBeast(name, road, onDone, at = null, from = null, hold = false) {
  const K = filmKit();
  let last = null;
  let part = 'wake';
  let t = 0;
  let clock = 0;
  let s = newRide(0);
  let acc = 0;
  let done = false;
  let ready = false;
  let black = 0;
  let white = 0;
  let stop = 0;
  let bars = at ? 0 : 1;
  let tip = null;
  let callAt = -1;
  const told = new Set();
  const you = gameBody('beastyou');
  const look = { ...youLook('beastflat'), noGun: true };
  const men = [0, 1].map((i) => ({ hero: LOOKOUT, soldier: true, color: '#8b1f1c', id: `beastman${i}`, v: i, alpha: 1, label: '', gun: i ? RIFLE : PISTOL, hitAgo: 1e9 }));
  const start = { u: Math.max(-150, Math.min(170, (at?.x ?? HILL.x - 20) - HILL.x)), f: 1 };
  // Where you're stood as it runs: near its middle, so the first lean is yours to answer.
  const U0 = Math.max(-70, Math.min(80, start.u));
  const cam = { x: HILL.x, y: 250, z: 1, roll: 0 };
  let big = { lead: 0, y: 0 };
  // What it looks like now, every number eased toward what it wants.
  const b = { ...asleep(), head: [...SLEEP_HEAD], look: [0, 0], up: 0, go: 0, lift: 0, d: 0 };
  const gone = LUMPS.map(() => -1);
  let snapped = -1;
  let gateAt = -1;
  let campAt = -1;
  const snapsAt = new Map();
  const off = { x: 0, y: 0 };
  let raw = null;
  const bits = [];
  const drops = [];
  const foam = [];

  // ---------- The chain: from its collar to a bolt in the rock under it ----------
  const BOLT = [HILL.x - 70, W + 8];
  const chain = Array.from({ length: 19 }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
  let chained = false;
  const collarFoot = () => place(b, neckAt(b, 0.3)[0] - 4, neckAt(b, 0.3)[1] + 44);
  function moveChain(dt) {
    const [cx, cy] = collarFoot();
    if (!chained) {
      chain.forEach((p, i) => (snapped < 0 ? ((p.x = p.px = mix(cx, BOLT[0], i / 18)), (p.y = p.py = mix(cy, BOLT[1], i / 18) + Math.sin((i / 18) * Math.PI) * 40)) : ((p.x = p.px = cx - i * 4), (p.y = p.py = cy + i * 14))));
      chained = true;
    }
    const tied = snapped < 0;
    const n = tied ? 18 : 9;
    for (let i = 1; i <= n; i++) {
      const p = chain[i];
      const [vx, vy] = [(p.x - p.px) * 0.985, (p.y - p.py) * 0.985];
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy + 1300 * dt * dt;
      if (p.y > W + 22) p.y = W + 22;
    }
    const len = tied ? Math.max(15, Math.hypot(cx - BOLT[0], cy - BOLT[1]) / 18) : 15;
    for (let k = 0; k < 9; k++) {
      Object.assign(chain[0], { x: cx, y: cy });
      if (tied) Object.assign(chain[18], { x: BOLT[0], y: BOLT[1] });
      for (let i = 0; i < n; i++) {
        const [p, q] = [chain[i], chain[i + 1]];
        const [dx, dy] = [q.x - p.x, q.y - p.y];
        const e = ((Math.hypot(dx, dy) || 1) - len) / (Math.hypot(dx, dy) || 1) / 2;
        if (i) (p.x += dx * e), (p.y += dy * e);
        q.x -= dx * e * (i ? 1 : 2);
        q.y -= dy * e * (i ? 1 : 2);
      }
    }
  }
  function drawChain(g) {
    const n = snapped < 0 ? 18 : 9;
    for (let i = 0; i < n; i++) {
      const [p, q] = [chain[i], chain[i + 1]];
      const a = Math.atan2(q.y - p.y, q.x - p.x);
      for (let k = 0; k < 2; k++) {
        g.save();
        g.translate(mix(p.x, q.x, 0.25 + k * 0.5), mix(p.y, q.y, 0.25 + k * 0.5));
        g.rotate(a);
        const e = link(k);
        g.drawImage(e.c, ...e.box);
        g.restore();
      }
    }
  }

  // ---------- Bits ----------
  const throwBits = (k, n, x, y, o = {}) => {
    for (let i = 0; i < n && bits.length < 90; i++) {
      const q = Array.isArray(k) ? k[i % k.length] : k;
      bits.push({ k: q, x: x + (Math.random() - 0.5) * (o.w ?? 20), y: y + (Math.random() - 0.5) * (o.h ?? 20), vx: (o.vx ?? 0) + (Math.random() - 0.5) * (o.v ?? 260), vy: (o.vy ?? -120) - Math.random() * (o.v ?? 260) * 0.8, r: Math.random() * TAU, vr: (Math.random() - 0.5) * 12, s: (o.s ?? 1) * (0.6 + Math.random() * 0.6), t: 0 });
    }
  };
  const spray = (x, n, v, o = {}) => {
    for (let i = 0; i < n && drops.length < 260; i++) drops.push({ x: x + (Math.random() - 0.5) * (o.w ?? 30), y: o.y ?? W, vx: (o.vx ?? 0) + (Math.random() - 0.5) * v * 0.8, vy: -(0.25 + Math.random()) * v * (o.up ?? 1), r: (o.r ?? 1) * (0.8 + Math.random() * 2), t: 0 });
  };
  const splash = (x, k) => {
    spray(x, Math.round(16 * k), 230 * Math.sqrt(k), { w: 46 * k });
    foam.push({ x, t: 0, k });
    if (foam.length > 26) foam.shift();
  };
  function moveBits(dt) {
    for (let i = bits.length - 1; i >= 0; i--) {
      const q = bits[i];
      q.t += dt;
      q.vy += 900 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.r += q.vr * dt;
      if (q.y > W + 14) bits.splice(i, 1), q.k < 4 && Math.random() < 0.7 && splash(q.x, 0.35);
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const q = drops[i];
      q.t += dt;
      q.vy += 860 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      if (q.y > W + 12 || q.t > 2.4) drops.splice(i, 1);
    }
    for (let i = foam.length - 1; i >= 0; i--) if ((foam[i].t += dt) > 1.1) foam.splice(i, 1);
  }

  // ---------- The beast's body ----------
  let want = null;
  const toward = (k, v, rate, dt) => (b[k] += (v - b[k]) * (1 - Math.exp(-dt * rate)));
  // d: how far it's gone; go: how hard; the rest wanted of it.
  function pose(dt, d, go, o) {
    const was = b.d;
    b.d = d;
    b.go = go;
    const beat = (d / 292) * TAU;
    b.x = HILL.x + d;
    toward('up', o.up ?? 1, o.upRate ?? 3.4, dt);
    b.rise = mix(HILL.lie, HILL.stand, b.up);
    b.y = b.rise + Math.sin(beat * 2) * 4.5 * go - b.lift + (o.dy ?? 0);
    b.a = (o.a ?? 0) + Math.sin(beat * 2 + 1) * 0.011 * go;
    const h = o.head ?? STAND_HEAD;
    const e = 1 - Math.exp(-dt * (o.headRate ?? 7));
    b.hx = (b.hx ?? SLEEP_HEAD[0]) + (h[0] - (b.hx ?? SLEEP_HEAD[0])) * e;
    b.hy = (b.hy ?? SLEEP_HEAD[1]) + (h[1] - (b.hy ?? SLEEP_HEAD[1])) * e;
    b.head = [b.hx + Math.sin(beat * 2 + 0.6) * 7 * go, b.hy + Math.sin(beat * 2 - 0.5) * 5 * go];
    toward('tilt', o.tilt ?? 0.04, o.headRate ?? 7, dt);
    toward('jaw', o.jaw ?? 0, 14, dt);
    toward('lid', o.lid ?? 0, o.lidRate ?? 22, dt);
    toward('wide', o.wide ?? 0.6, 6, dt);
    toward('ringUp', o.ringUp ?? 1, 9, dt);
    toward('pull', o.pull ?? Math.sin(beat * 2) * 0.3 * go, 9, dt);
    const l = o.look ?? [0.5, 0];
    for (const i of [0, 1]) b.look[i] += (l[i] - b.look[i]) * (1 - Math.exp(-dt * 8));
    b.tail = Array.from({ length: 9 }, (_, i) => [-206 - i * 17 + i * i * 0.5, 102 + i * mix(6, 3.4, go) + Math.sin(i * 0.8 - beat * 2) * (2 + i * 1.3) * (0.35 + go * 0.65)]);
    b.legs = legsAt(b, d, go, b.up, o.swim ?? 0, clock);
    // Each foot down: the water up round it, a knock, a thud, lower as it comes from behind.
    if (go > 0.3) for (const i of stepsIn(was, d)) {
      splash(b.x + footX(i), i > 1 ? 0.5 : 0.8);
      K.kick(0.13);
      snd(i % 2 ? 'thud' : 'heavyland', i > 1 ? 0.3 : 0.42, i % 2 ? -0.2 : 0.1);
    }
  }
  const eyeAt = () => {
    const c = Math.cos(b.tilt);
    const n = Math.sin(b.tilt);
    return place(b, b.head[0] + EYE[0] * c - EYE[1] * n, b.head[1] + EYE[0] * n + EYE[1] * c);
  };
  const ringWorld = () => place(b, ...ringAt(b));

  // ---------- Waking ----------
  const shed = (i, w) => {
    if (gone[i] < 0 && t >= w) {
      gone[i] = t;
      const [x, y] = place(b, ...LUMPS[i]);
      throwBits(2, 5, x, y, { v: 150, w: 80, h: 70 });
      snd(i > 4 ? 'crumble' : 'rockland', i > 4 ? 0.6 : 0.5, (i - 3) * 0.15);
    }
  };
  function wake(dt) {
    const was = t;
    t += dt;
    const hit = (w) => was < w && t >= w;
    if (hit(0.02)) snd('ropetaut', 0.9), snd('clank', 0.6);
    if (hit(0.3)) snd('ropetaut', 0.6), snd('stonegroan', 0.7);
    if (hit(T.STIR)) snd('rumble', 0.9), K.kick(0.35), snd('stonegroan', 1);
    if (hit(T.OPEN)) snd('eyeopen', 1);
    if (hit(T.BLINK)) snd('eyeopen', 0.5);
    if (hit(T.RISE)) snd('cavein', 0.9), snd('surgewave', 0.9), snd('stonegroan', 1), K.kick(0.5);
    if (hit(T.RISE + 0.5)) snd('bigsplash', 0.5), snd('rumble', 0.8);
    if (hit(T.RISE + 1)) snd('cavein', 0.5);
    if (hit(T.CRY)) snd('bellow', 1), K.kick(0.45);
    if (hit(T.TUG)) snd('chainsnap', 0.7), snd('groan', 0.8), K.kick(0.6), splash(b.x + 160, 1.2);
    shed(6, T.STIR + 0.25);
    shed(5, T.FACE);
    [3, 4, 2, 1, 0].forEach((i, n) => shed(i, T.RISE + 0.03 + n * 0.1));
    const rise = span(t, T.RISE, T.UP);
    const cry = t > T.CRY && t < T.CRY + 1;
    // It throws itself at the chain once, is stopped dead, and gathers for the next.
    const tug = t < T.TUG - 0.34 ? 0 : t < T.TUG ? 46 * ease(span(t, T.TUG - 0.34, T.TUG)) : 46 * (1 - ease(span(t, T.TUG + 0.1, T.GO - 0.25)));
    const tremble = t > T.STIR && t < T.RISE ? 1.1 * Math.max(0, 1 - (t - T.STIR) * 0.55) : rise > 0 && rise < 1 ? 1.4 : 0;
    const peek = t > T.FACE - 0.2;
    pose(dt, tug, 0, {
      up: t > T.RISE ? 1 : 0,
      upRate: 2.3,
      a: t > T.TUG && t < T.TUG + 0.7 ? -0.07 * Math.sin(Math.PI * span(t, T.TUG, T.TUG + 0.7)) : rise > 0 && rise < 1 ? 0.05 * Math.sin(Math.PI * 2 * rise) : 0,
      dy: Math.sin(t * 61) * tremble,
      // Its neck comes round and up so that eye can find what's on its back.
      head: cry ? [300, 22] : t > T.TUG ? [346, 84] : t > T.RISE ? [322, 64] : peek ? [290, 112] : SLEEP_HEAD,
      headRate: cry ? 9 : t > T.RISE ? 5 : 3,
      tilt: cry ? -0.42 : t > T.TUG - 0.4 ? 0.12 : peek && t < T.RISE ? -0.1 : 0.06,
      jaw: cry ? 1 : t > T.TUG - 0.2 ? 0.35 : 0,
      lid: t < T.OPEN ? 1 : t > T.BLINK && t < T.BLINK + 0.15 ? 1 : t < T.RISE ? 0.08 : 0,
      lidRate: t < T.BLINK ? 5 : 26,
      // It takes you in, then sees the coat.
      wide: t < T.LINE ? 0.25 : t < T.BLINK + 0.1 ? 0.1 : 1,
      look: t < T.OPEN + 0.4 ? [0, 0.6] : t < T.RISE + 0.6 ? [-2.2, -1.4] : [1.4, 0.2],
      ringUp: t < 0.3 ? 0.35 + t * 2 : 1,
      pull: t < T.RISE ? -0.5 : 0,
    });
    // Water off it as it comes up.
    if (t > T.RISE && t < T.UP + 1.2) for (let i = 0; i < 4; i++) if (Math.random() < dt * 60) {
      const [x, y] = place(b, -230 + Math.random() * 460, 100 + Math.random() * 26);
      spray(x, 1, 20, { y, w: 6, up: 0 });
    }
    if (t > T.RISE && t < T.UP && Math.random() < dt * 9) splash(b.x - 240 + Math.random() * 520, 0.7);
    setSongLevel(mix(0.35, 0.12, span(t, 0, 1.5)), 0.3);
    if (t >= T.GO) toRide();
  }
  function toRide() {
    part = 'ride';
    t = 0;
    s = newRide(0);
    s.p.x = U0;
    b.up = 1;
    gone.forEach((v, i) => v < 0 && (gone[i] = -2));
    setSong('rodsfight', 0, 0.25);
    setSongLevel(1, 0.25);
    raw = null;
  }

  // ---------- The ride ----------
  let slow = 1;
  let bumps = 0;
  function happened(list) {
    for (const e of list) {
      if (e === 'jump') snd('hop', 0.8);
      else if (e === 'jump2') snd('hop2', 0.8);
      else if (e === 'land') snd('step', 0.9);
      else if (e === 'dash') snd('dash', 0.8);
      else if (e === 'duck') snd('thud', 0.35);
      else if (e === 'hit') (stop = 0.07), K.kick(0.5), snd('thud', 1), snd('crash', 0.4), throwBits(4, 8, ...youWorld(), { v: 200 });
      else if (e === 'roll') K.kick(0.35), snd('rockland', 0.9, 0.4), snd('crumble', 0.8, 0.4), (bumps = 1), throwBits(2, 9, b.x + b.head[0] + 60, b.y + 40, { v: 300, vx: 160, s: 0.8 });
      else if (e === 'rear') snd('bellow', 0.9, 0.2), K.kick(0.6), splash(b.x + 190, 1.6), snd('bigsplash', 0.5);
      else if (e === 'off') K.kick(0.4), snd('swingwind', 1), snd('heartbeat', 0.9);
      else if (e === 'caught') snd('hookbite', 1), snd('ropetaut', 1), K.kick(0.25);
      else if (e === 'in') snd('heavyland', 0.7), K.kick(0.3);
      else if (e === 'lost') (tip = clock), K.kick(0.5), snd('plunge', 1), snd('bigsplash', 0.7), splash(youWorld()[0], 1.4);
      else if (e === 'end') toDive();
      else if (e.startsWith('pass:')) {
        // What its back goes under comes down behind it.
        const i = +e.slice(5);
        const q = THINGS[i];
        if (q.k === 'low' || q.k === 'high') {
          snapsAt.set(i, clock);
          snd('timbersplit', 0.8, -0.3);
          K.kick(0.2);
          throwBits([3, 4, 4, 1], 9, HILL.x + q.d, HILL.stand - OVER[q.k], { v: 230, vx: pace(q.d) * 12 });
        }
      }
    }
  }
  function ride(dt, keys) {
    const over = s.ph === 'off' ? 0.36 : s.ph === 'pull' ? 0.7 : 1;
    slow += (over - slow) * Math.min(1, dt * 14);
    const gd = dt * slow;
    acc += gd;
    while (acc >= 1 / 30 && part === 'ride') {
      acc -= 1 / 30;
      const was = s.ph;
      happened(step(s, keys));
      if (s.ph !== was) smooth();
    }
    if (part !== 'ride') return;
    const k = acc * 30;
    const d = s.ph === 'lost' ? b.d + pace(b.d) * gd * 30 : s.d + s.v * k;
    // Over the weir it goes up, and down off it.
    b.lift = 46 * ease(span(d, 5240, 5360)) * (1 - ease(span(d, 5600, 5720)));
    bumps = Math.max(0, bumps - gd * 2.6);
    const ahead = THINGS.find((q) => q.d > d - 40 && q.k !== 'lean');
    const near = ahead ? ahead.d - d : 999;
    const reared = s.a < -0.2;
    pose(gd, d, clamp01(s.v / 7), {
      a: s.a,
      head: reared ? [312, 34] : bumps > 0 ? [350, 60] : near < 420 && near > 60 && ahead.k === 'camp' ? [356, 108] : [342, 84],
      tilt: reared ? -0.3 : bumps > 0 ? 0.3 : 0.05,
      jaw: reared ? 1 : 0.16 + 0.12 * Math.sin(clock * 5),
      wide: 0.85,
      look: Math.sin(clock * 0.9) > 0.55 ? [-1.8, -1] : [1.2, 0.3],
    });
    off.x *= Math.exp(-gd * 7);
    off.y *= Math.exp(-gd * 7);
    // The chain goes on the second pull.
    if (snapped < 0 && d > 46) {
      snapped = clock;
      stop = 0.13;
      K.kick(0.9);
      white = 0.16;
      snd('chainsnap', 1);
      snd('crash', 0.8);
      snd('bellow', 0.7, 0.3);
      for (const p of chain.slice(5, 14)) throwBits(4, 1, p.x, p.y, { v: 420 });
    }
    if (campAt < 0 && d + 330 > CAMP - HILL.x - 70) {
      campAt = clock;
      stop = 0.09;
      K.kick(0.75);
      snd('timbersplit', 1, 0.2);
      snd('crash', 0.9, 0.2);
      snd('cavein', 0.5, 0.2);
      throwBits([0, 1, 3, 0, 4], 26, CAMP, DECK + 20, { w: 190, h: 60, v: 420, vx: 210, vy: -170 });
      splash(CAMP, 1.8);
    }
    if (callAt < 0 && d > CAMP - HILL.x - 800) callAt = clock;
    if (s.ph === 'lost') {
      black = ease(span(s.pt / 30, 0.35, 0.85));
      if (s.pt > 34) back();
    } else black = Math.max(0, black - dt * 2.4);
    setBeds({ race: 0.3 + 0.4 * span(d, 6600, END) });
    setSongLevel(s.ph === 'off' ? 0.35 : 1, 0.12);
    if (s.ph === 'off' && Math.floor(clock / 0.34) !== Math.floor((clock - dt) / 0.34)) snd('heartbeat', 0.8);
  }
  // Back on it, running, from the last mark.
  function back() {
    const m = s.m;
    s = newRide(m);
    if (!m) s.p.x = U0;
    for (const [i] of snapsAt) if (THINGS[i].d > s.d - 200) snapsAt.delete(i);
    if (CAMP - HILL.x > s.d + 330) campAt = callAt = -1;
    told.clear();
    raw = null;
    off.x = off.y = 0;
    bits.length = drops.length = foam.length = 0;
    // The camera's there already, behind the black.
    cam.x = HILL.x + s.d + 150;
    if (!m) snapped = -1;
    chained = false;
  }
  // Where you are in the world by the rules, on it or in the air.
  const bare = () => (s.ph === 'ride' ? place(b, s.p.x, feet(s)) : [b.x + s.p.x, b.y + s.p.y]);
  const youWorld = () => {
    const [x, y] = bare();
    return [x + off.x, y + off.y];
  };
  // Nothing jumps as you're thrown or brought in: what the two ways of measuring differ by fades out.
  function smooth() {
    if (!raw) return;
    const [x, y] = bare();
    off.x = raw[0] - x;
    off.y = raw[1] - y;
  }

  // ---------- Through the sluice and under ----------
  let fly = null;
  function toDive() {
    part = 'dive';
    t = 0;
    fly = { x: s.p.x, y: feet(s) };
    snd('heartbeat', 1);
  }
  function breach() {
    gateAt = clock;
    stop = 0.1;
    white = 0.3;
    K.kick(1);
    snd('timbersplit', 1, 0.3);
    snd('chargecrash', 0.9, 0.2);
    snd('cavein', 0.9);
    snd('floodrush', 1);
    const r = drownRoof(road, GATE);
    for (let y = r; y < W; y += 60) throwBits([0, 3, 0, 1, 4], 7, GATE, y, { w: 30, h: 60, v: 460, vx: 330, vy: -60, s: 1.15 });
    splash(GATE, 2.4);
  }
  // Where it is, t from END: at the sluice, through it, nose down, gone.
  const diveD = (w) => END + (w < B.HIT ? 14.6 * 30 * w * 0.72 : 14.6 * 30 * (B.HIT * 0.72 + (w - B.HIT) * 0.62));
  function dive(dt) {
    const was = t;
    const sl = t > B.HIT - 0.04 && t < B.HIT + 0.5 ? 0.5 : 1;
    t += dt * sl;
    const hit = (w) => was < w && t >= w;
    if (hit(B.HIT)) breach();
    const n = span(t, B.HIT + 0.1, B.WATER + 0.3);
    b.lift = -190 * n * n;
    pose(dt * sl, diveD(t), 1, { a: 0.62 * ease(n) - 0.05 * Math.sin(Math.PI * span(t, 0, B.HIT)), head: [352, 88 - 10 * n], tilt: 0.12, jaw: 0.4, wide: 1, look: [1.6, 0.6], swim: n });
    if (hit(B.HIT + 0.62)) splash(b.x + 380, 2), splash(b.x + 270, 2.6);
    if (hit(B.HIT + 0.8)) splash(b.x + 330, 3.2),  snd('bigsplash', 1), snd('plunge', 0.8), K.kick(0.6);
    if (n > 0.4 && Math.random() < dt * 24) splash(b.x + 120 + Math.random() * 260, 1.3);
    setBeds({ race: 0.8 });
    setSongLevel(mix(1, 0.5, span(t, B.HIT, B.WATER)), 0.2);
    if (t >= B.WATER) {
      part = 'under';
      t = 0;
      white = 1;
      K.kick(0.8);
      snd('plunge', 1);
      snd('bubble', 1);
      setUnderwater(true);
      bubbles.length = 0;
      for (let i = 0; i < 70; i++) blow(Math.random() * 300 - 150, Math.random() * 200 - 130, 1);
    }
  }
  // Thrown over its head as it stops on the gate, and into the river ahead of it.
  const flown = (w) => {
    const u = clamp01((w - B.HIT) / (B.WATER - B.HIT));
    const [x0, y0] = [HILL.x + diveD(B.HIT) + fly.x, HILL.stand + Math.min(drop(0), fly.y)];
    return [mix(x0, GATE + 430, u), y0 + (W + 6 - y0) * (1.9 * u * u - 0.9 * u) - 60 * Math.sin(Math.PI * u)];
  };
  const bubbles = [];
  const blow = (x, y, n) => {
    for (let i = 0; i < n && bubbles.length < 120; i++) bubbles.push({ x: x + (Math.random() - 0.5) * 20, y: y + (Math.random() - 0.5) * 20, r: 0.8 + Math.random() * 2.8, t: 0, life: 1 + Math.random() * 1.6, v: 50 + Math.random() * 70 });
  };
  let canalReady = false;
  function under(dt) {
    const was = t;
    t += dt;
    const hit = (w) => was < w && t >= w;
    // The canal's pictures, one a frame while there's nothing here but the dark and the bubbles.
    if (t > 0.3 && !canalReady) {
      canalReady = warmCanal(K.px);
      if (!canalReady) t = Math.min(t, U.DARK - 0.2);
    }
    if (hit(U.DARK)) snd('whale', 1, -0.4);
    if (hit(U.TURN)) snd('heartbeat', 0.8), snd('eyeopen', 0.6);
    if (hit(U.AWAY)) snd('stroke', 1, 0.4), snd('whale', 0.6, 0.6);
    if (hit(U.TAKEN)) snd('floodrush', 1, -0.5), snd('surgewave', 0.8);
    for (const q of [...bubbles]) {
      q.t += dt;
      q.y -= q.v * dt;
      q.x += Math.sin(q.t * 5 + q.r * 9) * 10 * dt;
      if (q.t > q.life) bubbles.splice(bubbles.indexOf(q), 1);
    }
    if (Math.random() < dt * 16) blow(...mine(t), 1);
    if (t > U.TAKEN) K.kick(dt * 1.2);
    setBeds({ race: mix(0.25, 0.8, span(t, U.AWAY, U.END)) });
    setSongLevel(mix(0.3, 0.8, span(t, U.AWAY, U.END)), 0.3);
    if (t >= U.END) finish();
  }
  // You, under: sinking, righting yourself, treading, then taken.
  const mine = (w) => {
    const u = easeOut(span(w, 0, U.DARK + 0.6));
    const k = span(w, U.TAKEN - 0.15, U.END);
    return [mix(-70, -30, u) + 900 * k * k, mix(-210, -62, u) + Math.sin(w * 1.8) * 5];
  };
  // It, under: past below you, round to look, and off down the river.
  const theirs = (w) => {
    const p = ease(span(w, U.DARK - 0.45, U.TURN));
    const q = span(w, U.AWAY - 0.15, U.END + 0.4);
    return { x: mix(-980, -175, p) + 1500 * q * q, y: mix(230, 46, p) + 190 * q * q, k: mix(1, 0.72, q), a: mix(-0.2, 0, p) + 0.24 * q };
  };

  function finish() {
    if (done) return;
    done = true;
    setUnderwater(false);
    holdSharp(false);
    onDone();
  }
  // A Skip lands on the next part you play: the ride, then the swim.
  function skip() {
    if (part === 'wake') {
      t = T.GO;
      snapped = -1;
      Object.assign(b, { hx: STAND_HEAD[0], hy: STAND_HEAD[1], lid: 0, up: 1, ringUp: 1 });
      toRide();
      cam.x = b.x + 150;
      black = 1;
    } else finish();
  }

  // ---------- The camera ----------
  // Everything fits between the bars at this zoom, on any screen.
  function shot() {
    const tall = K.B.view.h / K.B.s / 540;
    const fit = 0.9 * tall;
    if (part === 'wake') {
      const road0 = at?.lens ? [at.lens.x, at.lens.y, at.lens.z] : [HILL.x + 40, 262, 1.06 * tall];
      if (t < T.STIR + 0.1) return [road0, 2];
      if (t < T.RISE - 0.15) {
        // Its eye and you, the two of them in one picture, closer as it finds you.
        const [ex, ey] = eyeAt();
        const px = raw?.[0] ?? ex - 340;
        const z = Math.min(mix(1.5, 1.86, ease(span(t, T.FACE, T.RISE))), 760 / Math.max(300, ex - px + 60));
        return [[(ex + 30 + px) / 2, ey - 58, z * tall], 2.4];
      }
      return [[b.x + (t > T.CRY - 0.2 ? 90 : 60), 292, 0.84 * tall], t < T.UP ? 2.2 : 1.8];
    }
    if (part === 'dive') return [[mix(b.x + 190, GATE + 150, span(t, 0, B.HIT + 0.3)), mix(290, 330, span(t, B.HIT, B.WATER)), mix(0.86, 1, span(t, B.HIT, B.WATER)) * tall], 5];
    const [x, y] = youWorld();
    const onIt = s.ph === 'ride';
    // Ahead of you, enough to see what's coming; it looks up with you when you jump, in close when you're off it.
    if (onIt) return [[b.x + 175 + s.p.x * 0.3, 282 - b.lift * 0.7 + Math.min(0, s.p.y) * 0.14 - 40 * span(-s.a, 0.15, 0.4), fit * (s.a < -0.2 ? 0.88 : s.v > 10.4 ? 0.93 : 0.97)], 5];
    return [[mix(x, b.x + 130, 0.6), mix(y, 262, 0.7) - 40 * span(-s.a, 0.15, 0.4), fit * (s.a < -0.2 ? 0.92 : 1.12)], 5];
  }

  // ---------- Drawing ----------
  function drawYou(g) {
    if (part === 'wake') {
      // On your feet up there: you lean on the line, you're shaken, you catch your balance as the ground gets up.
      const u = mix(start.u, U0, ease(span(t, T.RISE - 0.6, T.RISE + 0.3)));
      const [x, y] = place(b, u, drop(u) + 2 * (1 - b.up));
      const shaky = (t > T.RISE + 0.25 && t < T.UP + 0.2) || (t > T.TUG - 0.1 && t < T.TUG + 0.8);
      raw = [x, y];
      if (t < 1.05) {
        const [rx, ry] = ringWorld();
        drawHookLine(g, ['ring', mix(rx, x + 14, ease(span(t, 0.85, 1.05))), mix(ry, y - 30, ease(span(t, 0.85, 1.05))), 1], { x, y });
      }
      if (shaky) return stampHero(g, { ...youLook('beastyou'), x, y, f: 1, vx: 0, vy: 0, ground: true, j: 2, t: clock * 1000, flash: 0, cs: 'teeter', ci: Math.floor(t * 13) % 10 });
      // Down on one knee, a hand on the moss, while it cries out and gathers itself.
      if (t > T.CRY - 0.1) return stampHero(g, { ...youLook('beastyou'), x, y, f: 1, vx: 0, vy: 0, ground: true, j: 2, t: clock * 1000, flash: 0, cs: 'kneel', ci: Math.min(5, Math.floor((t > T.TUG ? t - T.TUG - 0.8 : t - T.CRY + 0.1) * 16)) });
      const moving = t > T.RISE - 0.6 && t < T.RISE + 0.3 && Math.abs(start.u - U0) > 8;
      return you(g, { x, y, f: moving ? Math.sign(U0 - start.u) : 1, ground: true, run: moving ? Math.sign(U0 - start.u) * 2.4 : 0 }, { x, y, t: clock * 1000 - 16 }, clock * 1000);
    }
    if (part === 'dive') {
      if (t < B.HIT) {
        const [x, y] = place(b, fly.x, fly.y);
        raw = [x, y];
        return you(g, { x, y, f: 1, ground: fly.y >= drop(fly.x) - 1, run: 0.1, vy: 2 }, { x, y, t: clock * 1000 - 16 }, clock * 1000);
      }
      const [x, y] = flown(t);
      const u = span(t, B.HIT, B.WATER);
      g.save();
      g.translate(x, y - 26);
      // One turn over, then he stretches out for the water.
      g.rotate(ease(span(u, 0, 0.7)) * TAU * 0.98 + ease(span(u, 0.62, 1)) * 2.5);
      stampHero(g, { ...look, x: 0, y: 26, f: 1, vx: 0, vy: 0, ground: false, j: 2, t: clock * 1000, flash: 0, cs: u < 0.62 ? 'tumble' : 'swim', ci: 0 });
      return g.restore();
    }
    const p = s.p;
    const [x, y] = youWorld();
    raw = [x, y];
    const still = { ...look, x: 0, y: 26, f: p.f, vx: 0, vy: 0, ground: false, j: 2, t: clock * 1000, flash: 0 };
    if (s.ph === 'lost') {
      if (s.pt > 13) return;
      g.save();
      g.translate(x, y - 26 + s.pt * 5);
      g.rotate(-s.pt * 0.2);
      stampHero(g, { ...still, cs: 'tumble', ci: 0 });
      return g.restore();
    }
    if (s.ph === 'off') {
      const u = s.pt / CATCH;
      g.save();
      g.translate(x, y - 26);
      g.rotate(-Math.sign(p.vx) * (0.5 + u * 1.5));
      stampHero(g, { ...still, f: 1, cs: 'tumble', ci: 0 });
      return g.restore();
    }
    if (s.ph === 'pull') {
      const [rx, ry] = ringWorld();
      drawHookLine(g, ['ring', rx, ry, 1], { x, y });
      g.save();
      g.translate(x, y - 26);
      g.rotate(mix(-0.9, 0.1, s.pt / 11));
      stampHero(g, { ...still, f: 1, cs: 'swing', ci: 0 });
      return g.restore();
    }
    g.save();
    g.translate(x, y);
    g.rotate(b.a * 0.6);
    const blink = s.safe && s.t % 4 < 2 && !s.hurt ? 0.65 : 1;
    if (s.duck) {
      // Flat on the moss, holding on.
      g.translate(0, -11);
      g.rotate(Math.PI / 2 + 0.05);
      stampHero(g, { ...still, f: 1, alpha: blink, cs: 'swim', ci: 0 });
    } else if (s.hurt) stampHero(g, { ...still, y: 0, f: 1, cs: 'hit', ci: Math.min(5, Math.floor((13 - s.hurt) / 2.2)) });
    else {
      g.globalAlpha = blink;
      you(g, { x: 0, y: 0, f: p.f, ground: p.g, j: p.j, dash: p.ds > 0, run: p.vx, vy: p.vy }, { x: 0, y: 0, t: clock * 1000 - 16 }, clock * 1000);
      g.globalAlpha = 1;
    }
    g.restore();
  }
  function drawMen(g) {
    if (campAt < 0) {
      stamp(g, bannerSprite(true), CAMP - 62, DECK - 44);
      line(g, INK, 4, [[CAMP - 80, DECK], [CAMP - 80, DECK - 46], [CAMP - 44, DECK - 46]]);
      line(g, rgb(bark[2]), 2, [[CAMP - 80, DECK], [CAMP - 80, DECK - 46], [CAMP - 44, DECK - 46]]);
      const far = CAMP - b.x;
      men.forEach((m, i) => {
        // They stand about; they look; they run for it, and there's nowhere to run.
        const run = far < 620 ? Math.min(38, (620 - far) * 0.14) : 0;
        stampHero(g, { ...m, x: CAMP - 26 + i * 44 + run, y: DECK - 2, f: far < 900 && !run ? -1 : i && !run ? -1 : 1, vx: run && run < 38 ? 5 : 0, vy: 0, ground: true, j: 2, t: clock * 1000 + i * 300, flash: 0 });
      });
      return;
    }
    const u = clock - campAt;
    if (u > 1.7) return;
    men.forEach((m, i) => {
      const x = CAMP + 30 + i * 50 + (360 + i * 130) * u;
      const y = DECK - 20 - (430 - i * 60) * u + 560 * u * u;
      if (y > W + 30) return void (told.has(`man${i}`) || (told.add(`man${i}`), splash(x, 1), snd('splash', 1, 0.5)));
      g.save();
      g.translate(x, y - 26);
      g.rotate(u * (5 + i * 2));
      stampHero(g, { ...m, x: 0, y: 26, f: -1, vx: 0, vy: 0, ground: false, j: 2, t: clock * 1000, flash: 0, cs: 'tumble', ci: 0 });
      g.restore();
    });
  }
  function drawThings(g, vx, l, r, half) {
    THINGS.forEach((q, i) => {
      const x = HILL.x + q.d;
      if (!(q.k in OVER) || x < l - 120 || x > r + 160 || snapsAt.has(i)) return;
      const roof = drownRoof(road, x);
      if (q.k === 'spike') {
        if (half) return;
        const y = HILL.stand - OVER.spike;
        for (const [z, dx, up] of [[50, 34, 44], [0, 0, 0]]) onPlane(g, vx, z, () => put(g, toothArt((i + (z ? 1 : 0)) % 3), x + dx, y - up));
      } else drawTrunk(g, vx, x, HILL.stand - OVER[q.k], i, half, q.k === 'high', roof);
    });
  }
  // The weir it climbs: old blocks across the channel, the water coming over them.
  const weirArt = () =>
    bake('beastweir', -190, -40, 400, 130, (g) => {
      const r = seeded(55);
      for (let k = 0; k < 46; k++) {
        const x = -165 + r() * 340;
        const h = Math.max(0, 1 - Math.abs(x) / 190);
        stone(g, x, 24 - h * 34 * r() + (1 - h) * 20, 24 + r() * 14, 15 + r() * 9, blend([34, 43, 38], [80, 90, 72], r()), r, 0.2);
      }
      for (let k = 0; k < 12; k++) moss(g, -150 + k * 26, 4 + Math.abs(k - 6) * 3, 46, 8, r, 22);
    });
  function drawGate(g, vx, r) {
    if (GATE - 260 > r) return;
    const roof = drownRoof(road, GATE);
    const u = gateAt < 0 ? -1 : clock - gateAt;
    onPlane(g, vx, 78, () => put(g, jambArt(), GATE, 120));
    if (u < 0) drawGateLeaf(g, vx, roof);
    const y0 = Math.max(roof + 46, 34);
    const y = u < 0.3 ? y0 : y0 + 620 * (u - 0.3) ** 2;
    if (y < W + 120) {
      for (let j = 0; j < 7; j++) onPlane(g, vx, mix(66, -14, j / 7), () => (oval(g, INK, GATE, y, 81, 81), oval(g, j % 2 ? '#3d2a1e' : '#312219', GATE, y, 78, 78)));
      onPlane(g, vx, -20, () => {
        const e = drumArt();
        g.save();
        g.translate(GATE, y);
        g.rotate(u > 0 ? -u * 1.1 : 0.4);
        g.drawImage(e.c, -88, -88, 176, 176);
        g.restore();
      });
    }
  }
  function cave(g, view) {
    const w = view.w / (cam.z * K.B.s) + 60;
    const h = view.h / (cam.z * K.B.s) + 60;
    const seen = { l: cam.x - w / 2, t: cam.y - h / 2, w, h };
    const [l, r] = [seen.l, seen.l + w];
    const now = clock0;
    const vx = cam.x;
    holdSharp(true);
    drawDrownBack(g, road, seen, now);
    drawGate(g, vx, r);
    drawThings(g, vx, l, r, 0);
    if (CAMP > l - 300 && CAMP < r + 300) {
      if (campAt < 0) onPlane(g, vx, 6, () => put(g, walkArt(), CAMP, DECK));
      drawMen(g);
    }
    if (HILL.x + 5520 > l - 260 && HILL.x + 5520 < r + 260) onPlane(g, vx, 22, () => put(g, weirArt(), HILL.x + 5520, 474));
    // White water where its legs are in it, behind it.
    drawFoam(g, 0);
    if (b.x < GATE - 300 || part !== 'wake') drawChain(g);
    drawBeast(g, b);
    gone.forEach((v, i) => {
      if (v === -2) return;
      const u = v < 0 ? 0 : t - v + (part === 'ride' ? T.GO : 0);
      const [x, y0] = place(b, ...LUMPS[i]);
      // It comes up through them: they stay down till they slide.
      const y = y0 + Math.max(0, HILL.lie - 12 - b.y) * Math.max(0, 1 - u * 1.2) + 330 * u * u;
      if (y > W + 190) return;
      g.save();
      g.translate(x + (i - 3) * 22 * u, y);
      g.rotate((v < 0 ? b.a : (i - 3.2) * 0.16 * u + b.a));
      drawLump(g, i);
      g.restore();
    });
    for (const q of s.rocks) {
      if (part !== 'ride') break;
      const [x, y] = place(b, q.u, drop(q.u) - ROCK.r - Math.abs(Math.sin(q.hop)) * 9);
      g.save();
      g.translate(x, y);
      g.rotate(q.spin);
      put(g, rockArt());
      g.restore();
    }
    // Light on the rock behind him, always: whatever he wears, you can tell him from it.
    if (raw) (g.globalCompositeOperation = 'lighter'), glow(g, '96,122,88', raw[0] + s.p.vx * 2, raw[1] - 26, 78, 0.5, 62), (g.globalCompositeOperation = 'source-over');
    drawYou(g);
    drawThings(g, vx, l, r, 1);
    for (const q of bits) {
      const e = bitArt(q.k);
      g.save();
      g.translate(q.x, q.y);
      g.rotate(q.r);
      g.scale(q.s, q.s);
      put(g, e);
      g.restore();
    }
    drawFoam(g, 1);
    for (const q of drops) {
      const a = Math.atan2(q.vy, q.vx);
      const n = Math.min(7, 1 + Math.hypot(q.vx, q.vy) / 90);
      line(g, 'rgba(206,226,206,.75)', q.r, [[q.x, q.y], [q.x - Math.cos(a) * n, q.y - Math.sin(a) * n]]);
    }
    // In the stretch with no sun, what little comes off the water finds the two of you.
    LIVE.push([b.x + 40, 250, 400, '126,156,114', 0.2 + 0.34 * span(b.x, 11600, 12100) * (1 - span(b.x, 13100, 13500))]);
    if (campAt < 0) LIVE.push([CAMP + 64, DECK - 37, 130, '255,190,110', 0.6]);
    drawDrownOver(g, road, seen, now);
  }
  let clock0 = performance.now();
  function drawFoam(g, front) {
    for (const q of foam) {
      const u = q.t / 1.1;
      const a = (1 - u) ** 1.4;
      const w = (34 + 90 * easeOut(u)) * q.k;
      if (front && q.k >= 1) {
        const e = crownArt(Math.floor(h1(q.x) * 2));
        const up = Math.sin(Math.PI * Math.min(1, u * 1.15) ** 0.62) * q.k * 0.5;
        const wide = (0.5 + 0.55 * easeOut(u)) * q.k * 0.62;
        g.globalAlpha = Math.min(1, (1 - u) * 2.2) * 0.9;
        g.drawImage(e.c, q.x - 130 * wide, W + 4 - 210 * up, 260 * wide, 224 * up);
        g.globalAlpha = 1;
        for (let i = 0; i < 4; i++) glow(g, '226,240,224', q.x + (i - 1.5) * 56 * wide, W + 2, 44 * wide, 0.5 * Math.min(1, (1 - u) * 2), 13);
      }
      if (front) {
        for (let i = 0; i < 5; i++) glow(g, '232,242,226', q.x + (h1(i, q.k * 9) - 0.5) * w * 1.6, W + 3, 8 + 10 * q.k, 0.42 * a, 5);
        g.strokeStyle = `rgba(232,242,226,${(0.5 * a).toFixed(3)})`;
        g.lineWidth = 1.6;
        g.beginPath();
        g.ellipse(q.x, W + 5, w, 4 + 5 * u, 0, 0, TAU);
        g.stroke();
      } else glow(g, '214,230,212', q.x, W - 6 - 18 * q.k * Math.sin(Math.PI * Math.min(1, u * 1.6)), 30 * q.k + 12, 0.5 * a, 26 * q.k + 6);
    }
  }

  // ---------- Under the river ----------
  const deepArt = () =>
    bake('beastdeep', 0, 0, 480, 270, (g) => {
      g.fillStyle = vgrad(g, 0, 270, [[0, '#5d8a6c'], [0.22, '#2f6052'], [0.6, '#123732'], [1, '#061b1b']]);
      g.fillRect(0, 0, 480, 270);
      const r = seeded(71);
      for (let k = 0; k < 10; k++) {
        const x = 60 + r() * 380;
        const w = 8 + r() * 26;
        g.fillStyle = vgrad(g, 0, 230, [[0, `rgba(206,230,176,${(0.12 + r() * 0.14).toFixed(2)})`], [1, 'rgba(206,230,176,0)']]);
        g.beginPath();
        for (const p of [[x, 0], [x + w, 0], [x + w * 1.7 + 70, 240], [x + 50, 240]]) g.lineTo(...p);
        g.fill();
      }
    }, 1);
  function drawUnder(g, view) {
    const e = deepArt();
    const w = view.w / (cam.z * K.B.s) + 80;
    const h = view.h / (cam.z * K.B.s) + 80;
    g.drawImage(e.c, cam.x - w / 2, cam.y - h / 2, w, h);
    const q = theirs(t);
    if (t > U.DARK - 0.45) {
      const seeing = t > U.TURN - 0.35 && t < U.AWAY;
      const o = { ...b, x: 0, y: 0, a: q.a, up: 1, lift: 0, head: [b.hx, b.hy], tail: Array.from({ length: 9 }, (_, i) => [-206 - i * 18 + i * i * 0.4, 104 + i * 1.5 + Math.sin(i * 0.6 - clock * 3) * (2 + i * 1.6)]) };
      o.legs = legsAt(o, 0, 0, 1, 1, clock * (seeing ? 0.5 : 1));
      g.save();
      g.translate(q.x, q.y);
      g.scale(q.k, q.k);
      drawBeast(g, o);
      g.restore();
      // The river between you and it.
      const fog = 0.36 + 0.5 * span(t, U.AWAY, U.END) + 0.3 * (1 - span(t, U.DARK - 0.4, U.DARK + 1));
      g.fillStyle = `rgba(16,52,46,${Math.min(0.94, fog).toFixed(3)})`;
      g.fillRect(cam.x - w / 2, cam.y - h / 2, w, h);
      if (t > U.DARK + 0.6 && t < U.AWAY + 0.5) {
        const c = [q.x + (o.head[0] + EYE[0]) * q.k, q.y + (o.head[1] + EYE[1]) * q.k];
        g.globalCompositeOperation = 'lighter';
        glow(g, '255,186,80', c[0], c[1], 26, 0.5 * span(t, U.DARK + 0.6, U.TURN) * (1 - span(t, U.AWAY, U.AWAY + 0.5)));
        g.globalCompositeOperation = 'source-over';
      }
    }
    const [x, y] = mine(t);
    const took = span(t, U.TAKEN - 0.15, U.END);
    g.globalCompositeOperation = 'lighter';
    glow(g, '104,146,116', x, y, 84, 0.4, 60);
    g.globalCompositeOperation = 'source-over';
    g.save();
    g.translate(x, y);
    const down = span(t, 0.2, U.DARK + 0.5);
    g.rotate(mix(2.4, 0.12, ease(down)) + (Math.PI / 2 + 0.1) * ease(clamp01(took * 2)) + Math.sin(clock * 1.6) * 0.05);
    stampHero(g, { ...look, x: 0, y: 26, f: 1, vx: 0, vy: 0, ground: false, j: 2, t: clock * 1000, flash: 0, cs: down < 0.55 ? 'tumble' : took > 0.2 ? 'swim' : 'tread', ci: down < 0.55 ? 0 : took > 0.2 ? Math.floor(clock * 10) % 6 : Math.floor(clock * 7) % 8 });
    g.restore();
    for (const p of bubbles) {
      g.globalAlpha = 0.7 * (1 - p.t / p.life);
      oval(g, '#d2e4cc', p.x, p.y, p.r, p.r);
      oval(g, '#ffffff', p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.4, p.r * 0.4);
    }
    g.globalAlpha = 1;
    // The current as it takes hold.
    if (t > U.AWAY) for (let i = 0; i < 26; i++) {
      const u = (h1(i, 2) + clock * (1.4 + h1(i, 3))) % 1;
      const yy = cam.y + (h1(i, 4) - 0.5) * h;
      const xx = cam.x - w * 0.7 + u * w * 1.5;
      line(g, `rgba(220,238,212,${(0.34 * span(t, U.AWAY, U.TAKEN)).toFixed(3)})`, 1 + h1(i, 5) * 1.6, [[xx, yy], [xx + 60 + h1(i, 6) * 130, yy + 3]]);
    }
  }

  // ---------- Asks and words ----------
  const DIM = { side: 0.2 };
  function asks(g, view) {
    if (part === 'wake') {
      if (t > T.LINE && t < T.LINE + readMs(LINE) / 1000) subtitle(g, view, name, LINE, (t - T.LINE) * 1000, readMs(LINE));
      return;
    }
    if (part !== 'ride') return;
    if (s.ph === 'off') return ringPrompt(g, view, 'L', 'HOOK', s.pt / CATCH, { side: 0.5 });
    if (tip !== null) {
      const age = (clock - tip) * 1000 - 120;
      missCard(g, view, ...TIP, age, 3000, 0.5);
      if (age > 3000) tip = null;
    }
    if (s.ph !== 'ride') return;
    if (callAt >= 0 && clock - callAt < 2.2) subtitle(g, view, 'Soldier', 'That hill is moving!', (clock - callAt) * 1000, 2200);
    const me = s.d + s.p.x;
    // The first of each, and the first again after a fall: which key, and how long until it's there.
    for (const [k, key, word, far] of [['high', 'S', 'DROP FLAT', 470], ['low', 'W', 'JUMP', 360], ['spike', 'S', 'DROP FLAT', 470]]) {
      const q = THINGS.find((o) => o.k === k && o.d > me - 30);
      const first = THINGS.find((o) => o.k === k && o.d > (s.m ? newRide(s.m).d : 0));
      if (!q || q !== first || q.d - me > far) continue;
      return ringPrompt(g, view, key, word, 1 - Math.max(0, q.d - me) / far, { ...DIM, held: !!(heldKeys & (key === 'S' ? KEY.DOWN : KEY.JUMP)) });
    }
    if (s.rocks.length && s.d < 3300 && s.rocks[0].u > s.p.x) return ringPrompt(g, view, 'W', 'JUMP', 1 - (s.rocks[0].u - s.p.x) / 170, DIM);
    const lean = THINGS.find((q) => q.k === 'lean' && s.d > q.d - 20 && s.d < q.d + q.w);
    if (lean && s.d < 2100) prompt(g, view, [[lean.a < 0 ? 'D' : 'A', 'Run against it']]);
  }

  // Dev: start anywhere.
  if (from) {
    if (from.wake !== undefined) t = 0;
    else if (from.d !== undefined) {
      const m = newRide(0);
      Object.assign(m, { d: from.d, v: pace(from.d), m: 0, safe: 9999, seen: THINGS.filter((q) => q.d < from.d).length });
      toRide();
      s = m;
      s.p.x = from.x ?? 0;
      snapped = from.d > 46 ? 0 : -1;
      gone.fill(-2);
      for (const [i, q] of THINGS.entries()) if (q.d < from.d - 20 && q.k in OVER) snapsAt.set(i, 0);
      if (CAMP - HILL.x < from.d + 330) campAt = callAt = -5;
    } else {
      toRide();
      Object.assign(s, { d: END, v: pace(END) });
      gone.fill(-2);
      snapped = 0;
      toDive();
      b.d = END;
      if (from.under !== undefined) (part = 'under'), (t = 0), (white = 0.6);
    }
    if (from.wake === undefined) Object.assign(b, { up: 1, hx: STAND_HEAD[0], hy: STAND_HEAD[1], lid: 0, ringUp: 1 });
  }
  let heldKeys = 0;
  const run = (dt, keys) => {
    if (stop > 0) return void (stop -= dt);
    clock += dt;
    if (part === 'wake') wake(dt);
    else if (part === 'ride') ride(dt, keys);
    else if (part === 'dive') dive(dt);
    else under(dt);
    if (done) return;
    moveChain(Math.min(0.02, dt));
    moveBits(dt);
  };
  // Where a held still stops.
  const heldAt = from && hold ? from.wake ?? from.dive ?? from.under ?? (from.run ?? 0) : null;
  const frameCam = (dt, whole = false) => {
    if (part === 'under') {
      const k = whole ? 1 : 1 - Math.exp(-dt * 3);
      const tall = K.B.view.h / K.B.s / 540;
      const w = [mix(-10, 70, span(t, U.DARK, U.TURN)), mix(-40, 0, span(t, U.DARK, U.TURN)), mix(1.25, 1.02, span(t, U.DARK, U.TURN)) * tall];
      ['x', 'y', 'z'].forEach((q, i) => (cam[q] += (w[i] - cam[q]) * k));
      return;
    }
    const [w, rate] = shot();
    const e = whole ? 1 : 1 - Math.exp(-dt * rate);
    // Two eases one after the other: it sets off as softly as it stops. On the ride its lead eases, not its place.
    if (part === 'ride' || part === 'dive') {
      big.lead = whole ? w[0] - b.x : big.lead + (w[0] - b.x - big.lead) * e;
      cam.x = b.x + big.lead;
    } else {
      big.vx = (big.vx ?? w[0]) + (w[0] - (big.vx ?? w[0])) * (whole ? 1 : 1 - Math.exp(-dt * rate * 2));
      cam.x += (big.vx - cam.x) * (whole ? 1 : 1 - Math.exp(-dt * rate * 1.7));
      big.lead = cam.x - b.x;
    }
    cam.y += (w[1] - cam.y) * e;
    cam.z += (w[2] - cam.z) * e;
    cam.roll += ((part === 'ride' ? s.a * -0.1 : 0) - cam.roll) * (1 - Math.exp(-dt * 4));
  };

  return {
    frame(g, view, q, keys, now) {
      if (done) return 'play';
      const dt = last === null ? 0.016 : Math.min(0.05, (now - last) / 1000);
      last = now;
      heldKeys = keys;
      K.setup(g, view, q);
      if (!ready) {
        sharpness.k = Math.max(1, Math.min(1.75, Math.round(q * K.B.s * 4) / 4));
        if (!at) {
          // From the dev link there's no road under it: built behind black.
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.fillStyle = '#000';
          g.fillRect(0, 0, g.canvas.width, g.canvas.height);
          if (!warmBeast()) return 'play';
          if (!audioReady() && !keys && !hold) return 'play';
        } else while (!warmBeast());
        ready = true;
        for (let k = 0; k < 4; k++) endArt(k), bitArt(k), fernArt(k % 3), toothArt(k % 3), crownArt(k % 2), slingArt(k % 3), stackArt(k % 3), plugArt(k % 2);
        bitArt(4), loopArt(), rockArt(), walkArt(), weirArt();
        pose(1, b.d, 0, { up: b.up, upRate: 99, head: b.up ? STAND_HEAD : SLEEP_HEAD, headRate: 99, tilt: b.up ? 0.04 : 0.16, lid: b.lid, ringUp: b.ringUp });
        if (part === 'ride' || part === 'dive') pose(1, s.d, 1, {});
        frameCam(1, true);
        if (heldAt !== null) {
          for (let k = 0; k < 2400 && !done && (part === 'ride' ? k * 0.016 < heldAt : t < heldAt); k++) run(0.016, from.keys ?? 0), frameCam(0.016, part === 'ride' && (from.run ?? 0) < 0.1);
          stop = 0;
        }
      }
      clock0 = now;
      if (!hold) run(dt, keys);
      if (done) return 'play';
      K.decay(dt * 1000);
      if (!hold) frameCam(dt);
      white = Math.max(0, white - dt * 1.9);
      bars = Math.min(1, bars + dt * 1.6);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#030504';
      g.fillRect(0, 0, g.canvas.width, g.canvas.height);
      K.camera(g, cam, clock * 1000, part === 'ride' ? 0.35 : at && part === 'wake' ? 0.5 * span(t, 0, 1) : 0.5);
      if (part === 'under') drawUnder(g, view);
      else cave(g, view);
      if (part === 'wake') black = 0;
      const gone0 = part === 'under' ? 0.75 * ease(span(t, U.TAKEN + 0.1, U.END)) : 0;
      K.post(g, view, { black, bars: ease(bars), vig: part === 'under' ? 0.9 : 0.35, grain: GRAIN * ease(bars), flash: Math.max(white * 0.8, gone0), flashRgb: '206,222,200' });
      asks(g, view);
      return 'play';
    },
    skip,
    playing: () => !done && part === 'ride',
    pad: () => (part === 'ride' ? 'game' : false),
    holdMoves: () => false,
    phase: () => part,
    state: () => ({ part, t, s, b }),
    close() {
      setUnderwater(false);
      setBeds({});
      holdSharp(false);
    },
  };
}
