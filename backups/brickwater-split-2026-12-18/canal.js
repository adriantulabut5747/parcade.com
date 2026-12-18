// Area 14's canal, the picture (Dec 17). Adrian: "a canal looking sewer", then, on the first pass: "an underground abandoned sewer, less
// lights, the lights should be like sunlights only, some part would be caves", "a waterfall at the very end, that's the end and where you
// will go, and land on Shade's area" (William's garden fall for its water and its sound), "overgrown, mosses, leaves, plants, rustic",
// "lots of random objects that gotten into the sewer". His swim, current and shark: canalrun.js. Dec 18, his pick "It Takes You Under": no
// iron roller behind you any more ("it came from nowhere"); Harry's turtle has you on its chain (undertow.js). beast.js opens this scene
// itself and draws the way in from the mossy cave through `through`, so the two are one place with no flash between them.
// You swim at z = 0 of a sewer seen from its side; the far wall is at z = BACK; the light is a small map multiplied over everything (the
// War Room's way), its only sources the holes in the roof. Then a short film: over the edge, down the fall, under, up, out on Shade's
// shore, her candle going out. Every look, shape, sound and time here mine, unseen by him.
// Dev: ?campaign=1&canal=1, or canal={"x":4300,"y":300} for a state (&hold freezes it). Test: node browser-tests/canal-run.mjs
import { audioReady, playAt, setBeds, setSong, setSongLevel, setUnderwater } from './audio.js';
import { BACK, FRONT, HOLLOW_Z, LAKE, MOUTH, MOUTH_Z, ON_BED, ON_PATH, SEG, SHORE, SUNS, VY, WALL_TOP, archArt, bake, bedArt, buttressArt, cliffArt, crown, damArt, damSide, farArt, farSteps, h1, hangArt, hollowArt, hollowSteps, junkArt, looseArt, moss, mouthArt, lipArt, mouthSide, mouthSteps, pipeArt, poly, put, px, shoreArt, sideArt, sillArt, sunArt, teethArt, toothArt, weedArt } from './canalart.js';
import { AIR, BED, FIXED, FLAT, FREE, GATE, JAM, LIP, LOOSE, MARKS, PIN, PULLS, ROOF, SHARK, SNAP, THROE, TOP, WALLS, WIND, atPin, current, inCave, looseX, looseY, newRun, step, throe } from './canalrun.js';
import { createTurtle } from './undertow.js';
import { DZ, VY as ROAD_VY, pr as prAt, sOf } from './depth.js';
import { snuffLight, snuffPost } from './drownway.js';
import { GRAIN, INK, TAU, canvas, clamp01, ease, easeOut, filmKit, gameBody, glow, light, line, missCard, mix, oval, prompt, ringPrompt, seeded, span, vgrad, youLook } from './film.js';
import { stampHero } from './heroes.js';
import { drawOne, landing } from './homefall.js';
import { KEY } from './sim.js';
import { drawShark } from './shark.js';

// The vanishing height: fixed along the canal; on the way down it rides with the camera.
let vyNow = VY;
const pr = (vx, x, y, z) => prAt(vx, x, y, z, vyNow);
const onZ = (g, vx, z, fn) => {
  const s = sOf(z);
  g.save();
  g.translate(vx * (1 - s), vyNow * (1 - s));
  g.scale(s, s);
  fn();
  g.restore();
};
// Her post is the road's (drownway.js), which hangs its depth from its own vanishing height: shifted onto ours.
const onRoad = (g, fn) => {
  g.save();
  g.translate(0, (vyNow - ROAD_VY) * (1 - sOf(DZ - 5)));
  fn();
  g.restore();
};
const wrap = (v, n) => ((v % n) + n) % n;

// ---------- Water ----------
// The surface from over it: dark green, what the current tears along it, leaves and scum riding it; runs end to end.
const faceArt = () =>
  bake('face', 0, 0, 512, 48, (g) => {
    const r = seeded(19);
    g.fillStyle = vgrad(g, 0, 48, [[0, '#1b2f27'], [0.55, '#2e4c3e'], [1, '#4b6f58']]);
    g.fillRect(0, 0, 512, 48);
    const streak = (col, x, y, w, h) => {
      for (const o of [-512, 0, 512]) oval(g, col, x + o, y, w, h);
    };
    for (let k = 0; k < 150; k++) streak(r() < 0.5 ? 'rgba(6,16,12,.34)' : 'rgba(168,200,160,.13)', r() * 512, r() * 48, 10 + r() * 46, 0.7 + r() * 1.3);
    for (let k = 0; k < 40; k++) {
      const [x, y] = [r() * 512, 4 + r() * 42];
      streak('rgba(222,234,206,.46)', x, y, 5 + r() * 22, 0.6 + (y / 48) * 1.1);
      if (r() < 0.6) streak('rgba(238,244,224,.56)', x + 8 - r() * 16, y + r() * 2, 2 + r() * 4, 1 + r());
    }
    for (let k = 0; k < 90; k++) streak(['#7d8a3a', '#566b2e', '#8d6a2c', '#94a04c'][k % 4], r() * 512, 3 + r() * 43, 1.4 + r() * 2.6, 0.8 + r() * 0.9);
  });
const deepArt = () =>
  bake('deep', 0, 0, 4, 400, (g) => {
    g.fillStyle = vgrad(g, 0, 400, [[0, 'rgba(52,92,70,.5)'], [0.16, 'rgba(30,66,54,.6)'], [0.55, 'rgba(15,42,38,.74)'], [1, 'rgba(6,20,20,.88)']]);
    g.fillRect(0, 0, 4, 400);
  }, 1);
const nearArt = () =>
  bake('near', 0, 0, 4, 320, (g) => {
    g.fillStyle = vgrad(g, 0, 320, [[0, 'rgba(132,170,128,.32)'], [0.1, 'rgba(62,106,82,.2)'], [0.6, 'rgba(22,58,50,.16)'], [1, 'rgba(8,26,26,.36)']]);
    g.fillRect(0, 0, 4, 320);
  }, 1);
// The light the surface throws down the wall: a loose net of bright threads.
const netArt = () =>
  bake('net', 0, 0, 320, 160, (g) => {
    const r = seeded(88);
    g.lineCap = 'round';
    for (let k = 0; k < 70; k++) {
      const [x, y, w, d] = [r() * 320, r() * 150, 16 + r() * 30, (r() - 0.5) * 20];
      g.strokeStyle = `rgba(214,236,178,${((0.12 + r() * 0.3) * (1 - y / 170)).toFixed(3)})`;
      g.lineWidth = 0.8 + r() * 1.6;
      for (const o of [-320, 0, 320]) g.beginPath(), g.moveTo(x + o, y), g.quadraticCurveTo(x + o + w / 2, y + d, x + o + w, y + (r() - 0.5) * 3), g.stroke();
    }
  });
// A clump of white water.
const foamArt = (i) =>
  bake(`foam${i}`, -32, -32, 64, 64, (g) => {
    const r = seeded(500 + i);
    for (let k = 0; k < 26; k++) {
      const [a, d] = [r() * TAU, Math.sqrt(r()) * 22];
      oval(g, `rgba(204,222,200,${(0.1 + r() * 0.16).toFixed(2)})`, Math.cos(a) * d, Math.sin(a) * d * 0.8, 4 + r() * 8, 3 + r() * 6);
    }
    for (let k = 0; k < 46; k++) {
      const [a, d] = [r() * TAU, Math.sqrt(r()) * 28];
      oval(g, `rgba(240,246,232,${(0.25 + r() * 0.5).toFixed(2)})`, Math.cos(a) * d, Math.sin(a) * d * 0.8, 0.7 + r() * 1.8, 0.7 + r() * 1.6);
    }
  });
const puffFoam = (g, k, x, y, q, a, h = q) => {
  const e = foamArt(k % 3);
  g.globalAlpha = a;
  g.drawImage(e.c, x - q, y - h, q * 2, h * 2);
  g.globalAlpha = 1;
};

// ---------- Things across the canal ----------
// The right or left side of a block from y0 to y1, its picture carried back along it.
function side(g, vx, x, y0, y1, cave, zf = FRONT, zb = BACK, e = sideArt(cave ? 1 : 0)) {
  const n = 14;
  const top = Math.max(y0, WALL_TOP);
  const sy = (top - WALL_TOP) * e.k;
  const sh = Math.max(1, (y1 - top) * e.k);
  for (let j = 0; j < n; j++) {
    const z1 = mix(zb, zf, (j + 1) / n);
    const a = pr(vx, x, top, mix(zb, zf, j / n));
    const b = pr(vx, x, y1, z1);
    const t = (a[1] + pr(vx, x, top, z1)[1]) / 2;
    g.drawImage(e.c, ((j * 80) / n) * e.k, sy, (80 / n) * e.k, sh, Math.min(a[0], b[0]) - 0.3, t, Math.abs(b[0] - a[0]) + 0.6, b[1] - t);
  }
}
// A fallen wall's top seen from over it: stones and moss, broken at the back.
function cap(g, vx, x0, x1, y) {
  const q = [pr(vx, x0 + 3, y, BACK), pr(vx, x1 - 3, y, BACK), pr(vx, x1, y, FRONT), pr(vx, x0, y, FRONT)];
  poly(g, q);
  g.fillStyle = '#5e6a44';
  g.fill();
  const e = bake('captop', 0, 0, 60, 24, (c) => {
    const r = seeded(17);
    for (let k = 0; k < 9; k++) moss(c, r() * 60, 3 + r() * 18, 26, 6, r);
  });
  for (let j = 0; j < 4; j++) {
    const a = pr(vx, x0, y, mix(BACK, FRONT, j / 4));
    const b = pr(vx, x1, y, mix(BACK, FRONT, (j + 1) / 4));
    g.drawImage(e.c, 0, j * 6 * e.k, 60 * e.k, 6 * e.k, a[0], a[1], b[0] - a[0], b[1] - a[1] + 0.6);
  }
  const t = bake('captuft', -44, -22, 88, 40, (c) => {
    const r = seeded(23);
    moss(c, 0, 0, 80, 12, r, 8);
    for (let k = 0; k < 6; k++) moss(c, (r() - 0.5) * 60, -3 - r() * 4, 22, 8, r);
  });
  for (const z of [BACK, BACK - 24, BACK - 50]) {
    const [a, b] = [pr(vx, x0, y, z), pr(vx, x1, y, z)];
    const w = (b[0] - a[0]) * 1.16;
    g.drawImage(t.c, (a[0] + b[0]) / 2 - w / 2, a[1] - 11, w, 20);
  }
}
function drawPipe(g, vx, o, clock) {
  const a = pr(vx, o.x, o.y, BACK);
  const b = pr(vx, o.x, o.y, FRONT);
  const [ra, rb] = [o.r * sOf(BACK), o.r * sOf(FRONT)];
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const [nx, ny] = [-Math.sin(an), Math.cos(an)];
  // Its socket in the wall: an iron collar, the brick round it stained.
  glow(g, '8,12,9', a[0], a[1], ra * 2.6, 0.75);
  for (const [k, col] of [[1.42, INK], [1.34, '#4b3325'], [1.06, '#1a120d']]) oval(g, col, a[0], a[1], ra * k, ra * k);
  for (let k = 0; k < 8; k++) oval(g, '#7b5236', a[0] + Math.cos(k * 0.785) * ra * 1.2, a[1] + Math.sin(k * 0.785) * ra * 1.2, 1.6, 1.6);
  for (const [k, col, up] of [[1.1, INK, 0], [1, '#4a3122', 0], [0.66, '#62412b', 0], [0.26, '#7d5438', 0]]) {
    const u = -o.r * up;
    poly(g, [[a[0] + nx * ra * k, a[1] + ny * ra * k + u], [b[0] + nx * rb * k, b[1] + ny * rb * k + u], [b[0] - nx * rb * k, b[1] - ny * rb * k + u], [a[0] - nx * ra * k, a[1] - ny * ra * k + u]]);
    g.fillStyle = col;
    g.fill();
  }
  onZ(g, vx, FRONT, () => put(g, pipeArt(o.r), o.x, o.y));
  // Weed streaming off it down the current.
  for (const [k, dx, q] of [[0, -o.r * 0.5, 0.62], [2, o.r * 0.4, 0.8]]) {
    g.save();
    g.translate(b[0] + dx, b[1] + rb * 0.86);
    g.rotate(1.25 + 0.07 * Math.sin(clock * 3 + dx));
    g.scale(q, q);
    put(g, weedArt(k));
    g.restore();
  }
}
// Rusted bars from the vault to the bed, rank by rank across the canal, with a hole torn in them: the cut ends bright, so the hole reads.
const BAR_Z = [54, 37, 20, 3, -14];
// sl: how far round the gate is turned to us; the turtle's two are seen nearly face on.
const barX = (o, z) => o.x + 6 + (z - 20) * (o.sl ?? 0.3);
function bar(g, vx, o, z, y0, y1, bend) {
  const s = sOf(z);
  const p = pr(vx, barX(o, z), y0, z);
  const q = pr(vx, barX(o, z), y1, z);
  const cut = bend > 0 ? q : p;
  const w = 4.6 * s;
  const end = [cut[0] + 9 * Math.abs(bend) * s, cut[1] - Math.sign(bend) * 2];
  const way = bend > 0 ? [p, [q[0], q[1] - 13], end] : [q, [p[0], p[1] + 13], end];
  g.lineCap = g.lineJoin = 'round';
  line(g, INK, w + 2.2, way);
  line(g, z > 30 ? '#33241b' : '#4e3426', w, way);
  line(g, z > 30 ? 'rgba(200,132,80,.18)' : 'rgba(226,142,84,.42)', w * 0.28, way.map(([x, y]) => [x - w * 0.22, y]));
  oval(g, z > 30 ? '#8a5c3a' : '#e8a468', end[0], end[1], w * 0.42, w * 0.42);
}
function drawGrate(g, vx, o, i) {
  for (const z of BAR_Z) {
    const j = h1(z, i) * 12;
    bar(g, vx, o, z, WALL_TOP, o.a - 4 - j * 0.5, 0.7 + h1(z, i + 3) * 0.5);
    bar(g, vx, o, z, BED, o.b + 4 + j * 0.5, -0.7 - h1(z, i + 5) * 0.5);
  }
  for (const y of [10, o.a - 24, o.b + 24]) if (y < BED - 10) rail(g, vx, o, y, 4);
  // Ivy that has had the bars for years, and what has caught on them.
  const p = pr(vx, barX(o, -14), 0, -14);
  g.save();
  g.translate(p[0], -90);
  g.scale(0.62, Math.min(1, (o.a + 70) / 200));
  put(g, hangArt(2));
  g.restore();
}
const rail = (g, vx, o, y, w) => {
  const a = pr(vx, barX(o, 54), y, 54);
  const b = pr(vx, barX(o, -14), y, -14);
  line(g, INK, w + 2.4, [a, b]);
  line(g, '#553829', w, [a, b]);
};

// The cave's end wall over the way in, seen from inside the cave: back from the cut to the cave's far side; down past the water beside it.
function mouthWall(g, vx) {
  if (vx > MOUTH - 4) return;
  const e = mouthSide();
  const n = 16;
  for (let j = 0; j < n; j++) {
    const [z0, z1] = [mix(MOUTH_Z[0], MOUTH_Z[1], j / n), mix(MOUTH_Z[0], MOUTH_Z[1], (j + 1) / n)];
    const bot = z1 >= BACK - 1 ? 330 : -34 + (j % 3) * 2;
    const a = pr(vx, MOUTH, -900, z0);
    const b = pr(vx, MOUTH, bot, z1);
    const t = (a[1] + pr(vx, MOUTH, -900, z1)[1]) / 2;
    g.drawImage(e.c, ((j * 112) / n) * e.k, 0, (112 / n) * e.k, (bot + 900) * e.k, Math.min(a[0], b[0]) - 0.4, t, Math.abs(b[0] - a[0]) + 0.8, b[1] - t);
  }
}

// The dark: 0 under the open holes, 1 where the shark lives.
const darkAt = (x) => Math.max(0.3 * span(x, 2420, 2700) * (1 - span(x, 3300, 3500)), span(x, 5150, 5600) * (1 - span(x, 6330, 6660)));
const TIP = {
  air: ['Out of air', 'Pull the ring while it’s still. When it gathers, back off.'],
  log: ['Struck', 'The spiked logs can’t be pushed aside.'],
  shark: ['Taken', 'Get under its shell before the shark is on you.'],
  breath: ['Out of breath', 'One hit winds you. Don’t take another before it’s back.'],
};
// What hangs from the vault, what grows on the bed: [x, depth, which, size].
const HANGS = Array.from({ length: 96 }, (_, k) => [k * 78 + h1(k, 71) * 70, 20 + h1(k, 72) * 34, Math.floor(h1(k, 73) * 4), 0.5 + h1(k, 74) * 0.62]);
const WEEDS = Array.from({ length: 118 }, (_, k) => [k * 62 + h1(k, 81) * 56, [52, 38, 26, -13][k % 4], Math.floor(h1(k, 83) * 3), 0.45 + h1(k, 84) * 0.65]);
// Close to us, out of the way of where you swim: greenery hanging over the top, weed and stones along the foot.
const NEAR = [140, 700, 1120, 1580, 1830, 2400, 2760, 3180, 3500, 3700, 4180, 4420, 4760, 5060, 5420, 5700, 6180, 6500, 6720, 7040];

// ---------- Over the edge: the film, in seconds from LIP ----------
const F = { SPLASH: 2.15, UP: 4.15, OUT: 4.75, STAND: 5.35, SNUFF: 6.7, END: 8.1 };
const POST = SHORE + 190;
const INTO = [LIP + 160, LAKE];
// Where you are on it: { x, y, rot, cs, ci } in the air and water, or { x, y, ground, run } on your feet, drawn by the game's own body.
function fallAt(t, s) {
  const [fx, fy] = [s.fx ?? LIP - 30, s.fy ?? 110];
  if (t < F.SPLASH) {
    // It hangs at the edge, then goes.
    const u = t / F.SPLASH;
    const x = mix(fx, INTO[0], easeOut(clamp01(u * 1.15)));
    const y = fy + (LAKE - fy) * (0.1 * u + 0.9 * u ** 2.5);
    // One slow turn off the lip, then he straightens into a dive.
    const turn = ease(span(u, 0.04, 0.52));
    const rot = Math.PI / 2 + turn * TAU + ease(span(u, 0.5, 0.78)) * Math.PI * 0.46;
    return u < 0.5 ? { x, y, rot, cs: 'tumble', ci: 0 } : { x, y, rot, cs: 'swim', ci: 0 };
  }
  if (t < F.UP) {
    const u = span(t, F.SPLASH, F.UP);
    const w = easeOut(Math.min(1, u * 1.04));
    const a = INTO;
    const c = [INTO[0] + 60, LAKE + 320];
    const b = [SHORE - 34, LAKE + 14];
    const at = (q) => [mix(mix(a[0], c[0], q), mix(c[0], b[0], q), q), mix(mix(a[1], c[1], q), mix(c[1], b[1], q), q)];
    const [x, y] = at(w);
    const [x2, y2] = at(Math.min(1, w + 0.02));
    const along = Math.atan2(y2 - y, x2 - x || 1) + Math.PI / 2;
    return { x, y, rot: mix(along, 0.12, ease(span(u, 0.8, 1))), cs: u > 0.9 ? 'tread' : 'swim', ci: u > 0.9 ? Math.floor(t * 9) % 8 : u < 0.16 ? 0 : Math.floor((t - F.SPLASH) * 9) % 6 };
  }
  // Out of the water in one jump onto her stone, a few steps, and he stands.
  const top = LAKE - 16;
  if (t < F.OUT) {
    const u = span(t, F.UP, F.OUT);
    return { x: mix(SHORE - 34, SHORE + 40, u), y: mix(LAKE + 32, top, u) - 78 * Math.sin(Math.PI * u) * (1 - u * 0.2), ground: u >= 1, j: 1 };
  }
  const w = span(t, F.OUT + 0.35, F.STAND + 0.5);
  return { x: SHORE + 40 + 62 * ease(w), y: top, ground: true, run: w > 0 && w < 1 ? 2.1 : 0 };
}

// Hanging green as a dark shape, near and soft.
const nearArt2 = (i) =>
  bake(`nearhang${i}`, -44, -6, 88, 210, (g) => {
    put(g, hangArt(i));
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(5,10,7,.86)';
    g.fillRect(-44, -6, 88, 210);
  }, 1);
// Every big picture of it, built before its first frame: behind the black, or a little a frame while you ride there (beast.js `warmCanal`).
// Each takes a step of its work a call, and says whether it's done.
const whole = (fn) => () => (fn(), true);
const PICTURES = [() => farSteps(-1), () => farSteps(0), mouthSteps, whole(mouthSide), whole(lipArt), whole(() => (buttressArt(0), buttressArt(1), bedArt())), whole(() => (sideArt(0), sideArt(1), damSide(), sunArt())), ...[0, 1, 2, 3].map((k) => whole(() => (hangArt(k), nearArt2(k)))), whole(() => [0, 1, 2].forEach(weedArt)), whole(() => [...LOOSE.map((o) => o.k), 'block', 'rail', 'board', 'rock'].forEach(looseArt)), ...[0, 1].map((h) => whole(() => [...new Set([...ON_BED, ...ON_PATH].map(([k]) => k))].forEach((k, i) => i % 2 === h && junkArt(k)))), ...WALLS.map((w, i) => whole(() => wallArt(w, i))), whole(() => ROOF.forEach((_, i) => (toothArt(i), toothArt(i, 1)))), ...Array.from({ length: Math.ceil(LIP / SEG) - 1 }, (_, i) => () => farSteps(i + 1)), whole(() => FIXED.forEach((o, i) => (o.k === 'arch' ? archArt(o, i) : o.k === 'sill' ? sillArt(o, i) : o.k === 'teeth' ? [0, 1, 2].forEach((r) => teethArt(o, i, r)) : 0))), hollowSteps, whole(cliffArt), whole(shoreArt)];
let warmed = 0;
// Paints them for a screen this sharp (filmKit `px`), a step at a time for about `ms` a call; true once they're all there.
const sharpOf = (k) => Math.max(1, Math.round(Math.min(1.75, k) * 4) / 4);
export function warmCanal(k, ms = 0) {
  // A step down in sharpness keeps what's painted.
  if (sharpOf(k) > px.k || !warmed) (px.k = sharpOf(k)), (warmed = 0);
  const t0 = performance.now();
  while (warmed < PICTURES.length) {
    if (PICTURES[warmed]()) warmed++;
    if (performance.now() - t0 >= ms) break;
  }
  return warmed >= PICTURES.length;
}
// What stands across it, whole and after the turtle: the wall or dam's two pictures.
const wallArt = (w, i) => (w.k === 'brick' ? [archArt({ ...w, y: BED + 8 }, 40 + i * 2), archArt({ ...w, y: TOP + 26 }, 41 + i * 2), sillArt({ ...w, y: BED - 30 }, 40 + i)] : w.k === 'boards' ? [damArt(i, w.w, -52), damArt(i, w.w, BED - 34, true)] : []);

// wet: opened by the turtle's dive (beast.js), which draws its way in and then says `begin`: no black, the song and the camera carried on.
export function createCanal(name, onDone, from = null, hold = false, wet = false) {
  const K = filmKit();
  let s = newRun(0);
  if (from) {
    const m = Math.max(0, MARKS.findLastIndex((m) => m <= (from.x ?? 0)));
    s = newRun(from.at === 'jam' || from.ph === 'free' ? 3 : m);
    if (s.at === 'tow' && from.x) (s.b.x = from.x + 150), (s.rams = WALLS.map((w) => w.x < s.b.x + 344)), (s.fell = ROOF.map((w) => w.x < s.b.x + 130));
    Object.assign(s, from, { b: { ...s.b, ...from.b }, jam: { ...s.jam, ...from.jam }, shark: { ...s.shark, ...from.shark } });
    if (s.ph === 'free') s.from ??= [PIN[0] - 20, PIN[1]];
  }
  const turtle = createTurtle();
  const you = { ...youLook('canal'), noGun: true };
  const onFeet = gameBody('canalout', { noGun: true });
  let last = null;
  let clock = 0;
  let acc = 0;
  let black = from || wet ? 0 : 1;
  let foam = from ? 0 : 1;
  let slow = 1;
  let quiet = 1;
  let flow = 0;
  let stroke = 0;
  let first = !from;
  let tip = null;
  let done = false;
  // When each wall went; the gate; the last pull.
  const went = {};
  let boom = -1e9;
  let pulled = -1e9;
  let dashAt = -1e9;
  let white = 0;
  let begun = false;
  let stop = 0;
  const cam = { x: s.x - (from ? 0 : 60), y: 148, z: 1.2, roll: 0 };
  const bubbles = [];
  const drops = [];
  const blow = (x, y, n, o = {}) => {
    for (let i = 0; i < n && bubbles.length < 170; i++) {
      const a = Math.random() * TAU;
      const v = (o.v ?? 60) * Math.random();
      bubbles.push({ x: x + (Math.random() - 0.5) * (o.w ?? 10), y: y + (Math.random() - 0.5) * (o.h ?? 10), vx: (o.vx ?? current(s.x) * 0.8) + Math.cos(a) * v, vy: Math.sin(a) * v, r: (o.r ?? 1.6) * (0.4 + Math.random() * 1.3), t: 0, life: (o.life ?? 1) * (0.5 + Math.random() * 0.9), top: o.top ?? TOP + 2 });
    }
  };
  const spray = (x, y, n, v, w = 20) => {
    for (let i = 0; i < n && drops.length < 160; i++) drops.push({ x: x + (Math.random() - 0.5) * w, y, vx: (Math.random() - 0.5) * v, vy: -Math.random() * v, t: 0, life: 0.5 + Math.random() * 0.7, r: 0.7 + Math.random() * 1.5 });
  };
  const snd = (n, vol = 1, pan = 0) => playAt(n, pan, vol);
  const finish = () => {
    if (done) return;
    done = true;
    setUnderwater(false);
    setBeds({});
    onDone();
  };

  function happened(list) {
    for (const what of list) {
      if (what === 'hit') K.kick(0.45), snd('thud', 0.9), snd('bubble', 0.8), snd('heartbeat', 0.7), blow(s.x, s.y, 16, { v: 130 });
      else if (what === 'pin') K.kick(0.2), snd('thud', 0.5), blow(s.x + 18, s.y, 8, { vx: 20 });
      else if (what === 'dash') (dashAt = clock), snd('kick', 1), snd('stroke', 0.9), blow(s.x - 20, s.y, 22, { vx: 60, v: 90, w: 30 });
      else if (what.startsWith('ram')) {
        const w = WALLS[+what.slice(4)];
        went[what.slice(4)] = clock;
        stop = 0.07;
        turtle.jolt(1);
        K.kick(0.75);
        snd('timbersplit', w.k === 'bars' ? 0.5 : 1, 0.4);
        snd(w.k === 'bars' ? 'clank' : 'cavein', 0.9, 0.4);
        snd('crash', 0.8, 0.4);
        blow(w.x + 10, 190, 60, { v: 260, w: 40, h: 200, vx: 90, r: 2.4 });
      } else if (what === 'rock') snd('crumble', 0.9, 0.2), snd('rockland', 0.7, 0.2), K.kick(0.25), turtle.jolt(0.3);
      else if (what === 'jam') {
        stop = 0.1;
        turtle.jolt(1);
        K.kick(1);
        snd('chargecrash', 0.8, 0.4);
        snd('clank', 1, 0.4);
        snd('groan', 1, 0.3);
        snd('whale', 0.9, 0.3);
        blow(GATE - 10, 170, 60, { v: 240, w: 30, h: 180, vx: 60, r: 2.4 });
      } else if (what === 'gather') snd('stonegroan', 0.7, 0.2);
      else if (what === 'toss') snd('whale', 0.7, 0.2), snd('clank', 0.9, 0.3), snd('stroke', 0.8), K.kick(0.45), blow(PIN[0] + 40, 130, 26, { v: 200, w: 60, h: 50, vx: -30 });
      else if (what === 'pull') (pulled = clock), turtle.tugRing(), snd('ropetaut', 0.5), snd(s.jam.n % 3 ? 'clank' : 'chain', 0.55), K.kick(0.08);
      else if (what === 'free') (stop = 0.12), snd('chainsnap', 1), snd('clank', 1), snd('bubble', 1), K.kick(0.35), blow(...PIN, 24, { v: 130, vx: 0 });
      else if (what === 'look') snd('eyeopen', 0.6), snd('whale', 0.8, 0.2);
      else if (what === 'go') snd('stroke', 1, 0.2), snd('stonegroan', 0.6, 0.2);
      else if (what === 'burst') (boom = clock), (stop = 0.08), turtle.jolt(0.8), snd('cavein', 0.9, 0.4), snd('crash', 1, 0.4), snd('clank', 1, 0.4), snd('floodrush', 1, 0.3), K.kick(0.9), blow(GATE, 190, 80, { v: 320, w: 60, h: 200, vx: 260, r: 2.6 });
      else if (what === 'shell') (stop = 0.12), snd('jaws', 1, 0.2), snd('hookbite', 0.9, 0.2), snd('crack', 0.8, 0.2), K.kick(0.8), blow(s.b.x + 165, 150, 40, { v: 200, w: 30, h: 40, r: 2 });
      else if (what === 'snap') (stop = 0.12), snd('jaws', 1, 0.3), snd('bellow', 0.9, 0.3), snd('bigsplash', 0.5, 0.3), K.kick(0.9), blow(s.b.x + 330, 150, 50, { v: 260, w: 60, h: 60, r: 2.4 });
      else if (what === 'shark') snd('sharkeye', 1, 0.5);
      else if (what === 'bite') snd('jaws', 1), snd('sharkpass', 0.9, -0.2), K.kick(0.7), blow(s.x + 40, 130, 34, { v: 160, w: 40, h: 40, r: 2.2 });
      else if (what === 'edge') snd('surface', 1), snd('gasp', 0.9), snd('floodrush', 1), (bubbles.length = 0), spray(LIP, TOP + 10, 40, 220, 60), (tip = null);
    }
  }
  const beat = (every, dt) => Math.floor(clock / every) !== Math.floor((clock - dt) / every);

  function advance(dt, keys) {
    const was = s.ph;
    // Slow and near silent as the shark comes at the shell over you.
    const bite = s.shark.t >= 0 && s.shark.t < 90 && (s.shark.bt < 0 ? s.shark.x < s.x + 420 : s.shark.bt < SNAP + 0.12);
    slow += ((bite ? 0.5 : 1) - slow) * Math.min(1, dt * 12);
    quiet += ((bite || (s.ph === 'free' && s.pt > 0.3 && s.pt < FREE.GO) ? 0.22 : s.shark.t >= 0 && s.shark.t < 2.6 ? 0.5 : 1) - quiet) * Math.min(1, dt * 4);
    const gameDt = dt * slow;
    if (s.ph === 'fall') return fallSteps(dt);
    acc += gameDt;
    while (acc >= 1 / 60) {
      acc -= 1 / 60;
      happened(step(s, keys, 1 / 60));
      if (s.ph === 'fall' || s.ph === 'lost') break;
    }
    flow += current(s.x) * gameDt;
    moveTurtle(gameDt);
    if (s.ph === 'lost' && was !== 'lost') {
      tip = { why: s.why, at: clock };
      K.kick(0.8);
      snd(s.why === 'shark' ? 'jaws' : s.why === 'breath' ? 'gasp' : 'crash', 1);
      snd('bubble', 1);
      blow(s.x, s.y, 40, { v: 200, r: 2.4 });
    }
    if (s.ph === 'lost') {
      if (s.why === 'shark') (s.shark.x -= 420 * gameDt), (s.x = s.shark.x - 120), (s.y += (SHARK.y + 6 - s.y) * 0.2);
      else s.x += current(s.x) * 0.5 * gameDt, (s.y = Math.min(BED - 12, s.y + 40 * gameDt));
      black = ease(span(s.pt, 0.35, 0.8));
      if (s.pt > 1) {
        s = newRun(s.m);
        for (const k in went) delete went[k];
        turtle.reset();
        taken = false;
        bubbles.length = 0;
        boom = -1e9;
        cut = true;
      }
    } else black = Math.max(0, black - dt * 2.2);
    foam = Math.max(0, foam - dt * 1.5);
    moveBits(gameDt);
    if (s.ph === 'swim') {
      const going = keys & (KEY.JUMP | KEY.DOWN | KEY.RIGHT);
      const before = Math.floor(stroke);
      stroke += gameDt * (s.dash ? 16 : going ? 10 : 6);
      if (Math.floor(stroke) !== before && Math.floor(stroke) % 6 === 0) snd('stroke', 0.45);
      if (Math.random() < dt * (s.wind ? 34 : 14)) blow(s.x + 22, s.y - 4, 1, { r: 1.3, v: 20 });
      if (s.wind && beat(0.72, dt)) snd('heartbeat', 0.5);
      // Drowned iron throws water: a thread of bubbles off whatever is near.
      for (const o of FIXED) if (o.x > s.x - 100 && o.x < s.x + 620 && Math.random() < dt * 12) blow(o.x + 4, o.k === 'grate' ? (Math.random() < 0.5 ? o.a : o.b) : o.k === 'pour' ? TOP + 70 : o.y ?? BED - 24, 2, { v: 40, w: 20, h: o.k === 'pour' ? 120 : 8, r: 1.8 });
    }
    // The turtle's own stroke, its breath, its iron.
    if (s.b.on && s.at === 'tow' && beat(0.71, dt)) snd('stroke', 0.75, 0.2), blow(s.b.x - 40 + Math.random() * 160, 240, 7, { v: 60, w: 60, vx: 120 });
    if (s.b.on && s.at === 'tow' && beat(1.43, dt)) snd('chain', 0.4);
    if (s.at === 'jam' && s.ph === 'swim' && beat(0.36, dt)) snd('stroke', 0.4, 0.2), blow(JAM + (Math.random() < 0.5 ? 160 : -120), 250, 6, { v: 120, w: 60, vx: -60 });
    if (s.at === 'jam' && s.ph === 'swim' && s.jam.t > AIR - 8 && beat(0.8, dt)) snd('heartbeat', 0.7);
    if (s.ph === 'free' && beat(1.1, dt)) snd('heartbeat', 0.35);
    if (s.ph === 'free' && Math.random() < dt * 14) blow(s.x + 6, s.y - 16, 1, { r: 1.2, v: 10, vx: 0 });
    if (beat(1.9, dt)) snd('surgewave', 0.28);
    const pour = FIXED.find((o) => o.k === 'pour' && Math.abs(o.x - s.x) < 260);
    if (pour && beat(0.8, dt)) snd('pour', 0.9, (pour.x - s.x) / 300);
    setUnderwater(s.ph === 'lost' || s.y > TOP + 22);
    setSongLevel(quiet, 0.2);
    // The fall at the end is heard long before it's seen.
    setBeds({ race: (0.7 + 0.2 * span(s.x, 6000, 7000)) * mix(0.3, 1, quiet), fall: 0.9 * span(s.x, 5900, 7150) });
  }
  // Its body after the rules; its chain in your hand; what you have the moment the ring comes off.
  let taken = false;
  let cut = false;
  function moveTurtle(dt) {
    if (!s.b.on) return turtle.moveCollar(dt, BED);
    turtle.pose(s, dt);
    if (s.ph === 'free' && !taken) (taken = true), turtle.unclasp();
    if (!turtle.b.bare) turtle.moveChain(Math.min(0.02, dt), s.at === 'tow' && s.ph !== 'lost' ? hand() : null, s.at === 'tow' ? -330 : -70, BED - 6);
    turtle.moveCollar(dt, BED);
  }
  const hand = () => {
    const r = youTurn();
    return [s.x + Math.sin(r) * 27, s.y - Math.cos(r) * 27];
  };
  const youTurn = () => (s.hit ? Math.PI / 2 : Math.PI / 2 + Math.atan2(s.vy, 360) * 0.85);
  function moveBits(dt) {
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.t += dt;
      if (b.t > b.life || b.y < b.top) bubbles.splice(i, 1);
      else (b.x += b.vx * dt), (b.y += b.vy * dt), (b.vy += (-46 - b.vy) * dt * 2);
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const b = drops[i];
      b.t += dt;
      if (b.t > b.life) drops.splice(i, 1);
      else (b.x += b.vx * dt), (b.y += b.vy * dt), (b.vy += 520 * dt);
    }
  }
  // The film's clock, its sounds where things happen on screen.
  function fallSteps(dt) {
    const was = s.pt;
    s.pt += dt;
    const t = s.pt;
    const at = (w) => was < w && t >= w;
    const p = fallAt(t, s);
    black = Math.max(0, black - dt * 2.2);
    flow += 330 * dt;
    if (at(0.55)) snd('floodrush', 0.9), snd('plunge', 0.5);
    if (at(F.SPLASH)) (white = 1), K.kick(1), snd('plunge', 1), snd('crash', 0.35), snd('floodrush', 0.8), spray(INTO[0], LAKE - 6, 90, 420, 60), blow(INTO[0], LAKE + 60, 100, { v: 240, w: 70, h: 120, vx: 0, r: 2.6, life: 2, top: LAKE });
    if (t > F.SPLASH && t < F.UP && Math.random() < dt * 40) blow(p.x, p.y, 2, { vx: 0, v: 24, life: 1.4, top: LAKE });
    if (t > F.SPLASH + 0.5 && t < F.UP - 0.1 && Math.floor((t - F.SPLASH) * 1.5) !== Math.floor((was - F.SPLASH) * 1.5)) snd('stroke', 0.8);
    if (at(F.UP - 0.12)) snd('surface', 1), snd('gasp', 1), spray(SHORE - 34, LAKE, 24, 170);
    if (at(F.OUT)) snd('thud', 0.8), spray(SHORE + 40, LAKE - 18, 22, 120);
    // He drips.
    if (t > F.OUT && Math.random() < dt * 26) drops.push({ x: p.x + (Math.random() - 0.5) * 18, y: p.y - 10 - Math.random() * 30, vx: 0, vy: 10, t: 0, life: 0.34, r: 0.8 });
    if (at(F.SNUFF)) snd('shadeout', 1, 0.5);
    moveBits(dt);
    white = Math.max(0, white - dt * 1.8);
    setUnderwater(t > F.SPLASH && t < F.UP - 0.1);
    // The song stays up at the edge and dies away down on her side; his garden's fall is the last thing running.
    setSongLevel(mix(1, 0, ease(span(t, F.SPLASH, F.UP + 0.6))), 0.25);
    setBeds({ race: 0.8 * (1 - span(t, 0.4, 1.6)), fall: mix(1, 0.45, span(t, F.UP, F.SNUFF)) });
    if (t > F.END) finish();
  }

  function drawYou(g) {
    let { x, y } = s;
    let rot = youTurn();
    let cs = 'swim';
    let ci = Math.floor(stroke) % 6;
    let a = 1;
    if (s.ph === 'fall') {
      const p = fallAt(s.pt, s);
      if (p.ground !== undefined) return onFeet(g, { ...p, f: 1, noGun: true }, { ...fallAt(s.pt - 0.016, s), t: (s.pt - 0.016) * 1000 }, s.pt * 1000);
      ({ x, y, rot, cs, ci } = p);
    } else if (s.ph === 'lost') {
      [cs, ci] = ['tumble', 0];
      rot += s.pt * 5;
    } else if (s.ph === 'free') {
      // Still in the water in front of it, its ring in your hand; then its wake has you.
      const u = ease(span(s.pt, FREE.BURST, FREE.BURST + 0.7));
      cs = u > 0.5 ? 'swim' : 'tread';
      ci = u > 0.5 ? Math.floor(stroke) % 6 : Math.floor(clock * 6) % 8;
      rot = mix(0.1 + Math.sin(clock * 1.5) * 0.05, Math.PI / 2, u);
    } else if (s.at === 'jam' && !s.hit && !s.dash && Math.abs(s.vx) < 130) {
      // Upright at the ring, heaving on it.
      cs = 'tread';
      ci = Math.floor(clock * 9) % 8;
      rot = atPin(s) ? 0.45 - 0.5 * Math.max(0, 1 - (clock - pulled) / 0.14) : 0.4;
    } else if (s.at === 'tow' && !s.hit && Math.abs(s.vy) < 60) {
      // Stretched out on the end of the chain.
      ci = 0;
      rot += Math.sin(clock * 5) * 0.05;
    } else if (s.hit) {
      cs = 'hit';
      ci = Math.floor((1 - s.hit / 0.42) * 5);
      rot += (s.at === 'tow' ? 0.5 : 1) * s.spin * TAU * ease(1 - s.hit / 0.42) * (s.at === 'tow' ? 2 : 1);
    } else if (s.pin > 0.06) {
      cs = 'tread';
      ci = Math.floor(clock * 14) % 8;
      rot = 0.9;
    } else if (s.y > FLAT && s.at === 'alone') {
      ci = 0;
      rot = Math.PI / 2 + 0.04;
    }
    if (s.wind > WIND - 1.1 && s.ph === 'swim') a = 0.7 + 0.3 * Math.sin(clock * 34);
    if (s.ph === 'swim' && clock - dashAt < 0.4) {
      const u = (clock - dashAt) / 0.4;
      for (let k = 0; k < 7; k++) line(g, `rgba(226,240,214,${(0.5 * (1 - u)).toFixed(2)})`, 1.6, [[x - 26 - h1(k) * 30, y - 9 + k * 3.4], [x - 90 - h1(k, 4) * 80, y - 9 + k * 3.4]]);
    }
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    stampHero(g, { ...you, alpha: a, x: 0, y: 26, f: 1, vx: 0, vy: 0, ground: false, j: 2, dash: false, t: clock * 1000, flash: 0, cs, ci });
    g.restore();
    // The ring, held; let go as you're carried off.
    if (s.ph === 'free') turtle.drawRingAt(g, x + 15, y + 2 + 160 * span(s.pt, FREE.BURST, FREE.END) ** 2, 0.3 + span(s.pt, FREE.BURST, FREE.END) * 2);
  }

  function drawFixed(g, vx, o, i, part) {
    if (o.x + (o.w ?? o.r) < vx - 620 || o.x > vx + 620) return;
    if (o.k === 'teeth') {
      for (const [row, z] of part === 'back' ? [[0, 44], [1, 18]] : [[2, -10]]) onZ(g, vx, z, () => put(g, teethArt(o, i, row)));
      return;
    }
    if (part !== 'back') return;
    const cave = inCave(o.x);
    if (o.k === 'arch') {
      if (vx < o.x) side(g, vx, o.x, WALL_TOP, o.y - 2, cave);
      if (vx > o.x + o.w) side(g, vx, o.x + o.w, WALL_TOP, o.y - 2, cave);
      onZ(g, vx, FRONT, () => put(g, archArt(o, i)));
    } else if (o.k === 'sill') {
      if (vx < o.x) side(g, vx, o.x, o.y + 3, BED, cave);
      if (vx > o.x + o.w) side(g, vx, o.x + o.w, o.y + 3, BED, cave);
      cap(g, vx, o.x, o.x + o.w, o.y + 3);
      onZ(g, vx, FRONT, () => put(g, sillArt(o, i)));
    } else if (o.k === 'pipe') drawPipe(g, vx, o, clock);
    else if (o.k === 'grate') drawGrate(g, vx, o, i);
    else {
      // The street's own stream coming down its hole, its white plunge down into the canal.
      const p = pr(vx, o.x, 0, 20);
      const t = clock * 420;
      for (let k = 0; k < 18; k++) {
        const x = p[0] + (k / 17 - 0.5) * o.w * (0.66 + 0.1 * Math.sin(k * 2.1));
        const y = ((t * (0.8 + h1(k) * 0.5) + h1(k, 2) * 200) % 150) - 90;
        g.globalAlpha = 0.2 + h1(k, 5) * 0.34;
        line(g, k % 3 ? '#93b6a0' : '#e2efdc', 2 + h1(k, 3) * 4, [[x, -130], [x + 2, TOP]]);
        g.globalAlpha = 0.8;
        line(g, '#f2f8ea', 1.6, [[x, y], [x + 1, Math.min(TOP, y + 26)]]);
      }
      g.globalAlpha = 1;
      for (let k = 0; k < 16; k++) {
        const u = (h1(k, 8) + clock * (0.9 + h1(k, 9) * 0.6)) % 1;
        puffFoam(g, k, p[0] + (h1(k, 11) - 0.5) * o.w * 0.9 + u * 40, TOP - 8 + u * (BED - 80 - TOP), 26 + u * 34, 0.75 * (1 - u) ** 0.8);
      }
    }
  }
  // What stands across it ahead of the turtle, and what it leaves.
  function drawWall(g, vx, w, i) {
    if (w.x + w.w < vx - 620 || w.x > vx + 620) return;
    const broken = s.rams[i];
    const key = went[i] === undefined ? 1 : span(clock - went[i], 0, 0.25);
    if (w.k === 'bars') {
      if (broken) return drawGrate(g, vx, { x: w.x, a: 74, b: BED - 22, sl: -0.8 }, 60 + i);
      const o = { ...w, sl: -0.8 };
      for (const z of BAR_Z) bar(g, vx, o, z, WALL_TOP, BED + 4, 0.01);
      for (const y of [10, 110, 210, 290]) rail(g, vx, o, y, 5);
      return;
    }
    const cave = inCave(w.x);
    if (w.k === 'boards') {
      const y0 = broken ? BED - 34 : -52;
      if (vx < w.x) side(g, vx, w.x, y0, BED, cave, FRONT, BACK, damSide());
      if (vx > w.x + w.w) side(g, vx, w.x + w.w, y0, BED, cave, FRONT, BACK, damSide());
      return onZ(g, vx, FRONT, () => put(g, damArt(i, w.w, y0, broken), w.x, 0));
    }
    const o = { ...w, y: broken ? TOP + 26 : BED + 8 };
    if (vx < w.x) side(g, vx, w.x, WALL_TOP, o.y - 2, cave);
    if (vx > w.x + w.w) side(g, vx, w.x + w.w, WALL_TOP, o.y - 2, cave);
    if (broken) {
      const y = BED - 30;
      if (vx < w.x) side(g, vx, w.x, y + 3, BED, cave);
      if (vx > w.x + w.w) side(g, vx, w.x + w.w, y + 3, BED, cave);
      cap(g, vx, w.x, w.x + w.w, y + 3);
      onZ(g, vx, FRONT, () => put(g, sillArt({ ...w, y }, 40 + i)));
    }
    onZ(g, vx, FRONT, () => put(g, archArt(o, (broken ? 41 : 40) + i * 2)));
    // The dust of it in the water, a moment.
    if (key < 1) glow(g, '150,132,96', w.x + 40, 180, 130, 0.4 * (1 - key), 110);
  }
  const drawTeeth = (g, vx) => ROOF.forEach((t, i) => Math.abs(t.x - vx) < 620 && onZ(g, vx, 6, () => put(g, toothArt(i, s.fell[i] ? 1 : 0), t.x + (!s.fell[i] && t.x - s.b.x < 260 ? Math.sin(clock * 50) * 0.8 : 0), 70)));
  // The last gate: the far bars behind its neck, the near ones before it; torn right out when it goes.
  function drawGate(g, vx, near) {
    if (GATE < vx - 620 || GATE > vx + 620) return;
    const gone = s.b.on ? s.ph === 'free' && s.pt >= FREE.BURST : s.at === 'alone';
    if (gone || s.at === 'alone') return near ? undefined : drawGrate(g, vx, { x: GATE, a: 46, b: BED - 12, sl: -0.8 }, 77);
    const o = { x: GATE, sl: -0.8 };
    const shake = s.at === 'jam' ? Math.sin(clock * 40) * 1.2 * (throe(s) > THROE.calm ? 1 : 0.4) : 0;
    g.save();
    g.translate(shake, 0);
    for (const z of BAR_Z) {
      if (z < 10 !== near) continue;
      // Bent apart round its neck.
      if (s.at === 'jam') bar(g, vx, o, z, WALL_TOP, 92 - z * 0.3, 0.5), bar(g, vx, o, z, BED + 4, 214 + z * 0.2, -0.5);
      else bar(g, vx, o, z, WALL_TOP, BED + 4, 0.01);
    }
    if (!near) for (const y of [10, 290]) rail(g, vx, o, y, 6);
    if (!near && s.at !== 'jam') for (const y of [110, 210]) rail(g, vx, o, y, 5);
    g.restore();
  }
  // The gate's bars going down the canal.
  function drawWreck(g) {
    const t = clock - boom;
    if (t > 1.5 || t < 0) return;
    const e = looseArt('rail');
    for (let k = 0; k < 11; k++) {
      g.save();
      g.translate(GATE + 10 + (240 + h1(k) * 420) * t, Math.min(BED - 8, 60 + k * 22 + (h1(k, 2) - 0.5) * 160 * t + 70 * t * t));
      g.rotate(h1(k, 4) * 3 + t * (h1(k, 3) - 0.5) * 11);
      g.globalAlpha = 1 - span(t, 1.1, 1.5);
      put(g, e);
      g.restore();
    }
  }
  // What else comes off a wall as it goes: broken small, behind the turtle, where it can't touch you.
  function drawChips(g, vx) {
    WALLS.forEach((w, i) => {
      const t = clock - (went[i] ?? -9);
      if (t > 1.3) return;
      const kinds = w.k === 'bars' ? ['rail'] : w.k === 'brick' ? ['block', 'rock'] : ['board', 'rail', 'board'];
      onZ(g, vx, 34, () => {
        for (let k = 0; k < 20; k++) {
          const out = easeOut(Math.min(1, t * 1.1));
          g.save();
          g.translate(w.x + (h1(k, i) - 0.35) * 330 * out, 80 + k * 11 + (h1(k, i + 2) - 0.5) * 150 * out + 46 * t * t);
          g.rotate(h1(k, 4) * 6 + t * (h1(k, 3) - 0.5) * 9);
          const q = 0.28 + h1(k, i + 6) * 0.36;
          g.scale(q, q);
          g.globalAlpha = 1 - span(t, 0.7, 1.3);
          put(g, looseArt(kinds[k % kinds.length]));
          g.restore();
        }
      });
    });
  }
  function drawBits(g) {
    for (const q of s.bits) {
      g.save();
      g.translate(q.x, q.y);
      g.rotate(q.k === 'rock' ? Math.sin(q.t * 3) * 0.3 : q.t * (q.k === 'block' ? 1.5 : 2.1) * (q.to > 180 ? 1 : -1) + q.to);
      if (q.hit) g.globalAlpha = 0.6;
      put(g, looseArt(q.k));
      g.restore();
    }
  }

  // ---------- The canal's water: from its far edge to the near one, then down through it ----------
  // A stretch [l, r] of it with its surface at `lvl`; what stands in it is drawn between the two halves.
  function waterBack(g, vx, l, r, lvl, D, speed) {
    const top = pr(vx, 0, lvl, BACK)[1];
    const near = pr(vx, 0, lvl, FRONT)[1];
    if (r <= l) return;
    const deep = deepArt();
    g.drawImage(deep.c, 0, 0, deep.c.width, deep.c.height, l, top, r - l, 420);
    g.save();
    g.beginPath();
    g.rect(l, top - 2, r - l, 360);
    g.clip();
    g.globalCompositeOperation = 'lighter';
    const net = netArt();
    for (const [sp, al, dy] of [[0.5, 0.42, 14], [0.72, 0.28, 4]]) {
      g.globalAlpha = al * (1 - D * 0.85);
      const off = (flow * sp * speed) % 320;
      for (let x = Math.floor((l - off) / 320) * 320 + off; x < r; x += 320) g.drawImage(net.c, x, near - 10 + dy, 321, 190);
    }
    g.globalCompositeOperation = 'source-over';
    const face = faceArt();
    for (const [sp, al] of [[0.94, 1], [1.16, 0.5]]) {
      g.globalAlpha = al;
      const off = (flow * sp * speed) % 512;
      for (let x = Math.floor((l - off) / 512) * 512 + off; x < r; x += 512) g.drawImage(face.c, x - 0.5, top + Math.sin(clock * 1.3) * 0.8, 513, near - top);
    }
    g.globalAlpha = 1;
    g.restore();
  }
  function waterFront(g, vx, l, r, lvl, speed, streaks) {
    if (r <= l) return;
    const near = pr(vx, 0, lvl, FRONT)[1];
    const e = nearArt();
    const run = flow * speed;
    g.drawImage(e.c, 0, 0, e.c.width, e.c.height, l, near, r - l, 320);
    const yAt = (x) => near + Math.sin((x - run) / 31 + clock * 2) * 1.7 + Math.sin((x - run) / 11 - clock * 3);
    g.strokeStyle = 'rgba(226,240,206,.6)';
    g.lineWidth = 1.4;
    g.beginPath();
    for (let x = l; x <= r; x += 6) g.lineTo(x, yAt(x));
    g.stroke();
    for (let i = 0; i < 20; i++) {
      const x = l + wrap(h1(i, 41) * 1100 + run * (0.9 + h1(i, 42) * 0.3) - l, 1100);
      if (x < r - 20) puffFoam(g, i, x, yAt(x), 12 + h1(i, 43) * 22, 0.45, 4.5);
    }
    if (!streaks) return;
    // Threads of it tearing past.
    g.lineCap = 'round';
    for (let i = 0; i < 18; i++) {
      const x = l - 80 + wrap(h1(i, 52) * 1200 - cam.x * (0.35 + h1(i, 51) * 0.4), 1200);
      const y = near + 14 + h1(i, 53) * (BED - near - 20);
      const w = 30 + h1(i, 54) * 70 + (s.dash ? 70 : 0);
      if (x + w < r) line(g, `rgba(208,230,200,${(0.07 + h1(i, 55) * 0.13 + (s.dash ? 0.12 : 0)).toFixed(2)})`, 0.8 + h1(i, 56), [[x, y], [x + w * 0.3, y + 2 * Math.sin(i)], [x + w * 0.7, y - 2 * Math.sin(i)], [x + w, y + 1]]);
    }
  }

  // ---------- The edge, the fall, the hollow ----------
  // Three sheets of it, drawn with his garden fall's water (homefall.js): off the lip together, each with its own lean.
  const SHEETS = [
    { x: LIP + 108, top: 330, bot: LAKE - 6, w0: 96, w1: 176, v0: 210, lean: 22, a: 0.9, seed: 1, rocks: [], soft: 260 },
    { x: LIP + 126, top: 350, bot: LAKE + 2, w0: 80, w1: 150, v0: 240, lean: 30, a: 0.8, seed: 2, rocks: [], soft: 280 },
    { x: LIP + 66, top: 400, bot: LAKE - 10, w0: 60, w1: 110, v0: 160, lean: 8, a: 0.6, seed: 3, rocks: [], soft: 240 },
  ];
  // The body of it going over: the canal's whole depth bending down, its threads along the bend.
  const bend = (u, q) => {
    const x0 = LIP - 200;
    const y0 = mix(TOP - 28, BED - 6, q);
    const reach = mix(400, 262, q ** 0.7);
    return [x0 + reach * (1 - (1 - u) ** 1.7), y0 + (640 - y0) * u ** mix(2.7, 5.5, q)];
  };
  function drawLip(g) {
    const N = 22;
    g.beginPath();
    for (let k = 0; k <= N; k++) g.lineTo(...bend(k / N, 0));
    for (let k = N; k >= 0; k--) g.lineTo(...bend(k / N, 1));
    g.closePath();
    // It comes in with the canal's own water and goes out into the fall's: no edge at either end.
    const e = bake('lip', 0, 0, 420, 600, (c) => {
      c.fillStyle = vgrad(c, 0, 600, [[0, 'rgba(70,108,92,.97)'], [0.3, 'rgba(52,90,80,.92)'], [0.6, 'rgba(112,142,134,.6)'], [1, 'rgba(160,186,176,0)']]);
      c.fillRect(0, 0, 420, 600);
      c.globalCompositeOperation = 'destination-in';
      const m = c.createLinearGradient(0, 0, 118, 0);
      m.addColorStop(0, 'rgba(0,0,0,0)');
      m.addColorStop(1, '#000');
      c.fillStyle = m;
      c.fillRect(0, 0, 420, 600);
    }, 1);
    g.save();
    g.clip();
    g.drawImage(e.c, 0, 0, e.c.width, e.c.height, LIP - 200, TOP - 30, 420, 600);
    // Its top, the canal's own surface going over; the near edge of it carries on from the waterline.
    const TOPQ = 0.115;
    g.fillStyle = 'rgba(16,40,32,.075)';
    for (let m = 1; m <= 6; m++) {
      g.beginPath();
      for (let k = m; k <= N; k++) g.lineTo(...bend(k / N, 0));
      for (let k = N; k >= m; k--) g.lineTo(...bend(k / N, TOPQ));
      g.closePath();
      g.fill();
    }
    const edge = Array.from({ length: 24 }, (_, k) => bend(mix(0.222, 0.82, k / 23), TOPQ + Math.sin(k * 0.9 - clock * 7) * 0.003));
    for (const [from, a] of [[0, 0.5], [9, 0.2], [16, -0.35]]) line(g, `rgba(226,240,206,${Math.max(0.12, 0.35 + a * 0.5).toFixed(2)})`, 1.4, edge.slice(from, from === 16 ? 24 : from + 10));
    g.lineCap = 'round';
    for (let k = 0; k < 64; k++) {
      const q = h1(k, 91) ** 1.3;
      const u = (h1(k, 92) + clock * (0.75 + h1(k, 93) * 0.5)) % 1;
      const v = u ** 1.5;
      g.globalAlpha = (0.16 + h1(k, 94) * 0.42) * Math.min(1, (1 - v) * 2.2, v * 5);
      line(g, k % 3 ? '#b4ccbe' : '#eef6ea', 1 + h1(k, 95) * 2.6, [0, 0.2, 0.4, 0.6, 0.8, 1].map((m) => bend(Math.min(1, v + (0.1 + v * 0.14) * m), q)));
    }
    g.restore();
    // White where it breaks over the stone.
    for (let k = 0; k < 12; k++) {
      const u = (h1(k, 101) + clock * (0.8 + h1(k, 102) * 0.5)) % 1;
      const p = bend(0.34 + u * 0.4, h1(k, 103) * 0.16);
      puffFoam(g, k, p[0], p[1], 10 + u * 22, 0.62 * Math.sin(Math.PI * u));
    }
  }
  function drawHollow(g, vx, vis) {
    if (vis.r < LIP - 40) return;
    const back = hollowArt();
    onZ(g, vx, HOLLOW_Z, () => put(g, back));
    if (vis.b > LAKE - 160) waterBack(g, vx, Math.max(vis.l, LIP - 60), SHORE + 16, LAKE, 0.2, 0.08);
  }
  function drawFalls(g, vx, vis) {
    if (vis.r < LIP - 120) return;
    const now = clock * 1000;
    // The wall it comes down, cut where we look in.
    onZ(g, vx, FRONT, () => put(g, cliffArt()));
    for (const f of SHEETS) drawOne(g, f, now, Math.max(f.top, vis.t - 20), Math.min(f.bot + 6, vis.b + 20));
    drawLip(g);
    if (vis.b > LAKE - 120) for (const q of [[LIP + 92, LAKE - 4, 84, 1], [LIP + 168, LAKE, 70, 0.8], [LIP + 40, LAKE, 50, 0.6]]) landing(g, q, now);
  }
  function drawShore(g, vx, vis) {
    if (vis.b < LAKE - 260 || vis.r < SHORE - 60) return;
    if (vx < SHORE) {
      side(g, vx, SHORE, LAKE - 14, LAKE + 300, true);
      // Drowned like the rest of it below the water.
      const [a, b] = [pr(vx, SHORE, LAKE, BACK), pr(vx, SHORE, LAKE, FRONT)];
      poly(g, [a, b, [b[0], b[1] + 340], [a[0], a[1] + 340]]);
      g.fillStyle = 'rgba(10,34,32,.74)';
      g.fill();
    }
    const q = [pr(vx, SHORE, LAKE - 16, BACK), pr(vx, SHORE + 710, LAKE - 16, BACK), pr(vx, SHORE + 710, LAKE - 16, FRONT), pr(vx, SHORE, LAKE - 16, FRONT)];
    poly(g, q);
    g.fillStyle = '#4a5353';
    g.fill();
    for (let x = SHORE + 46, k = 0; x < SHORE + 700; x += 40 + h1(k++, 7) * 26) line(g, 'rgba(8,10,11,.7)', 1.2, [pr(vx, x, LAKE - 16, BACK), pr(vx, x + 3, LAKE - 16, FRONT)]);
    line(g, 'rgba(8,10,11,.5)', 1.2, [pr(vx, SHORE, LAKE - 16, 22), pr(vx, SHORE + 700, LAKE - 16, 22)]);
    onZ(g, vx, FRONT, () => put(g, shoreArt()));
    onRoad(g, () => snuffPost(g, vx, POST, LAKE - 16));
  }

  // ---------- The light: a small map multiplied over everything. The sun down the holes; nothing else ----------
  let lmap = null;
  const sunLean = (y) => (y + 110) * 0.27;
  function lights(g, vis) {
    lmap ??= canvas(192, 108);
    const l = lmap.getContext('2d');
    const [w, h] = [vis.r - vis.l, vis.b - vis.t];
    const vx = cam.x;
    const D = darkAt(s.x);
    const down = s.ph === 'fall' ? span(cam.y, 300, 900) : 0;
    l.setTransform(1, 0, 0, 1, 0, 0);
    l.globalCompositeOperation = 'source-over';
    l.fillStyle = `rgb(${[mix(mix(100, 58, D), 112, down), mix(mix(116, 80, D), 132, down), mix(mix(100, 82, D), 132, down)].map(Math.round).join(',')})`;
    l.fillRect(0, 0, 192, 108);
    l.setTransform(192 / w, 0, 0, 108 / h, (-vis.l * 192) / w, (-vis.t * 108) / h);
    l.globalCompositeOperation = 'lighter';
    // The cave's light on the rock it's cut through.
    if (vis.l < MOUTH + 300) glow(l, '150,176,134', MOUTH + 10, -190, 460, 0.5, 420);
    for (const [sx, half] of SUNS) {
      if (Math.abs(sx + 50 - vx) > 780) continue;
      const k = half / 60;
      const x = pr(vx, sx, 0, 20)[0];
      for (const [y, r, a] of [[-70, 120, 0.9], [20, 92, 0.85], [110, 92, 0.62], [200, 96, 0.46], [290, 110, 0.4]]) glow(l, y > 60 ? '214,232,176' : '255,236,184', x + sunLean(y), y, r * (0.5 + 0.5 * k), a * Math.min(1, 0.45 + 0.55 * k), r * 0.95);
      glow(l, '190,206,150', x + 40, 60, 330, 0.34 * k, 210);
    }
    // A little round you, so you always read; the turtle's eye and shell; the gate going.
    const me = s.ph === 'fall' ? fallAt(s.pt, s) : s;
    glow(l, '176,200,172', me.x + 24, me.y - (me.ground ? 24 : 0), 190, 0.62, 140);
    if (s.b.on) glow(l, '150,168,124', s.b.x + 60, s.b.y + 70, 330, 0.4, 170), glow(l, '196,190,140', s.b.x + 290, s.b.y + 60, 150, 0.4, 110);
    // The shark's beat is in the darkest of it: what comes off its white belly and the water finds the three of you.
    if (s.shark.t >= 0 && s.shark.t < 90) glow(l, '150,186,168', s.x + 110, 150, 460, 0.62 * span(s.shark.t, 0.2, 1.2), 250), glow(l, '196,206,170', s.b.x + 250, s.b.y + 60, 220, 0.4, 150);
    if (s.ph === 'free') glow(l, '214,206,150', JAM + 250, 130, 300, 0.34 * span(s.pt, 0.2, 1), 190);
    if (clock - boom < 0.6) glow(l, '255,236,190', GATE, 180, 340, 0.7 * (1 - (clock - boom) / 0.6));
    if (vis.r > LIP - 200) {
      // The hollow's own hole, high over it: the fall stands in it all the way down.
      glow(l, '255,240,196', LIP + 210, -160, 420, 1, 330);
      glow(l, '226,236,196', LIP + 190, 260, 300, 0.75, 360);
      glow(l, '170,200,180', LIP + 170, 660, 260, 0.6, 330);
      glow(l, '190,216,196', LIP + 130, LAKE - 20, 240, 0.7, 120);
      if (s.ph === 'fall' && s.pt < F.SNUFF) glow(l, '255,206,140', POST + 18, LAKE - 110, 190, 0.8 * flame(), 150);
    }
    g.globalCompositeOperation = 'multiply';
    g.drawImage(lmap, vis.l, vis.t, w, h);
    g.globalCompositeOperation = 'source-over';
  }
  const flame = () => 0.9 + 0.1 * Math.sin(clock * 9) * Math.sin(clock * 5.3);
  // Over the light: the shafts themselves, dust and leaves turning down through them, the sun on the water under each.
  function shafts(g, vis) {
    const vx = cam.x;
    if (vis.t > 330) return;
    const e = sunArt();
    for (const [sx, half] of SUNS) {
      if (Math.abs(sx + 60 - vx) > 780) continue;
      const k = half / 60;
      const x = pr(vx, sx, 0, 20)[0];
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = (0.62 + 0.1 * Math.sin(clock * 0.7 + sx)) * Math.min(1, 0.5 + k * 0.5);
      g.drawImage(e.c, x - 110 * k, -114, 420 * mix(k, 1, 0.4), 452);
      g.globalAlpha = 1;
      glow(g, '255,246,210', x - 4, -70, 90 * k, 0.75, 60);
      glow(g, '236,240,180', x + sunLean(54), 54, 74 * k, 0.42, 11);
      for (let i = 0; i < 16; i++) {
        const u = (h1(i, sx) + clock * (0.03 + h1(i, 5) * 0.04)) % 1;
        const y = -50 + u * 108;
        const q = 0.35 + 0.65 * Math.abs(Math.sin(clock * 1.4 + i * 2));
        glow(g, '255,244,200', x + sunLean(y) + (h1(i, sx + 1) - 0.5) * half * 2.1 + Math.sin(clock + i) * 5, y, 1.8 + h1(i, 9) * 1.6, q * Math.sin(Math.PI * u));
      }
      g.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 4; i++) {
        const u = (h1(i, sx + 3) + clock * 0.11) % 1;
        const y = -60 + u * 118;
        g.save();
        g.translate(x + sunLean(y) + (h1(i, sx + 4) - 0.5) * half * 1.8 + Math.sin(u * 14 + i) * 12, y);
        g.rotate(Math.sin(u * 14 + i) * 1.1);
        oval(g, ['#8f9a44', '#a97f34', '#6f8a3a', '#b7a04a'][i], 0, 0, 3.6, 1.5);
        g.restore();
      }
    }
  }

  // Back to front: all that's behind you and the turtle; the two of you; all that's over you, the water's near side and the light.
  function draw(g, vis) {
    drawBack(g, vis);
    drawUs(g, vis);
    drawFront(g, vis);
  }
  function drawBack(g, vis) {
    const vx = cam.x;
    const D = darkAt(s.x);
    const canalSeen = vis.t < 420;
    drawHollow(g, vx, vis);
    if (canalSeen) {
      const sB = sOf(BACK);
      const l = vx + (vis.l - vx) / sB;
      const r = vx + (vis.r - vx) / sB;
      g.save();
      // The sewer's far wall stops at the edge, behind the cliff's cut.
      g.beginPath();
      g.rect(vis.l, vis.t, Math.max(0, pr(vx, LIP - 14, 0, BACK)[0] - vis.l), 900);
      g.clip();
      onZ(g, vx, BACK, () => {
        for (let i = Math.max(-1, Math.floor(l / SEG)); i <= Math.floor(r / SEG); i++) if (i * SEG < LIP) put(g, farArt(i));
        for (const [k, x, rot] of ON_PATH) {
          if (x < l - 60 || x > r + 60) continue;
          g.save();
          g.translate(x, 46);
          g.rotate(rot);
          put(g, junkArt(k));
          g.restore();
        }
      });
      for (let i = Math.floor((vis.l - 120) / SEG); i <= Math.floor((vis.r + 220) / SEG) + 1; i++) {
        const x = i * SEG;
        if (x > LIP || x < MOUTH) continue;
        const cave = inCave(x);
        if (vx < x - 30) side(g, vx, x - 30, WALL_TOP, BED, cave, 44, BACK);
        if (vx > x + 30) side(g, vx, x + 30, WALL_TOP, BED, cave, 44, BACK);
        onZ(g, vx, 44, () => put(g, buttressArt(cave ? 1 : 0), x));
      }
      g.restore();
      // And its first, at the mouth.
      if (vis.l < MOUTH + 200) onZ(g, vx, 44, () => put(g, buttressArt(1), MOUTH + 14));
      // Its last rib of rock, where the wall ends and the hollow opens.
      if (vis.r > LIP - 160) onZ(g, vx, 44, () => put(g, buttressArt(1), LIP - 8));

      const right = Math.min(vis.r, LIP - 66);
      waterBack(g, vx, vis.l, right, TOP, D, 1);
      // The bed, in strips back to front.
      const b = bedArt();
      const n = 9;
      for (let j = 0; j < n; j++) {
        const q = sOf(mix(BACK, -BACK, (j + 0.5) / n));
        const y0 = pr(vx, 0, BED, mix(BACK, -BACK, j / n))[1];
        const y1 = pr(vx, 0, BED, mix(BACK, -BACK, (j + 1) / n))[1];
        for (let i = Math.floor((vx - 640) / 800); i * 800 < Math.min(vx + 640, LIP); i++) {
          const w = Math.min(800, LIP - i * 800);
          g.drawImage(b.c, 0, ((j * 120) / n) * b.k, w * b.k, (120 / n) * b.k, vx + (i * 800 - vx) * q, y0, w * q + 0.6, y1 - y0 + 0.6);
        }
      }
      // What lies on it, the furthest first, weed grown up behind it.
      plants(g, vx, WEEDS, (z) => z > 0);
      for (const [k, x, z, rot, sunk, flip] of ON_BED) {
        if (Math.abs(x - vx) > 600 || x < MOUTH + 40) continue;
        onZ(g, vx, z, () => {
          glow(g, '4,8,6', x, BED, 50, 0.75, 7);
          g.save();
          g.translate(x, BED + sunk);
          g.rotate(rot);
          g.scale(flip ? -1.3 : 1.3, 1.3);
          put(g, junkArt(k));
          g.restore();
          glow(g, '58,60,38', x, BED + 6, 46, 0.8, 6);
        });
      }
      // Where the way through is, the water runs lighter.
      g.globalCompositeOperation = 'lighter';
      for (const o of FIXED) {
        if (Math.abs(o.x - vx) > 600) continue;
        const way = o.k === 'arch' ? [o.y, BED] : o.k === 'sill' ? [TOP, o.y] : o.k === 'grate' ? [o.a, o.b] : null;
        if (way) glow(g, '126,176,126', o.x + 8, (way[0] + way[1]) / 2, 74, 0.34, (way[1] - way[0]) * 0.62);
      }
      g.globalCompositeOperation = 'source-over';
      hangs(g, vx);
      drawTeeth(g, vx);
      WALLS.forEach((w, i) => drawWall(g, vx, w, i));
      drawChips(g, vx);
      FIXED.forEach((o, i) => drawFixed(g, vx, o, i, 'back'));
      drawGate(g, vx, false);
      drawLoose(g, vx);
    }
    drawShore(g, vx, vis);
    drawFalls(g, vx, vis);
  }
  function drawUs(g, vis) {
    const vx = cam.x;
    // The shark in front of its shell while it has hold of it, behind its head once that has hold of the shark.
    const k = s.shark;
    const held = k.bt >= SNAP;
    if (held) drawShark1(g);
    if (s.b.on && s.ph !== 'fall') {
      turtle.draw(g);
      drawGate(g, vx, true);
      if (!turtle.b.bare) turtle.drawChain(g);
    }
    turtle.drawCollar(g);
    if (!held) drawShark1(g);
    drawBits(g);
    if (s.ph !== 'lost' || s.why !== 'shark' || s.pt < 0.5) {
      // Paler water behind him: he's all black, and has to read at a glance.
      const me = s.ph === 'fall' ? fallAt(s.pt, s) : s;
      if (me.ground !== undefined) glow(g, '2,4,5', me.x, LAKE - 15, 24, me.ground ? 0.7 : 0.25, 5);
      else {
        g.globalCompositeOperation = 'lighter';
        glow(g, '116,160,126', me.x + 4, me.y, 78, 0.56, 52);
        g.globalCompositeOperation = 'source-over';
      }
      drawYou(g);
    }
  }
  function drawFront(g, vis) {
    const vx = cam.x;
    const canalSeen = vis.t < 420;
    if (canalSeen) {
      drawWreck(g);
      FIXED.forEach((o, i) => drawFixed(g, vx, o, i, 'front'));
      plants(g, vx, WEEDS, (z) => z < 0);
    }
    for (const q of bubbles) {
      g.globalAlpha = 0.75 * (1 - q.t / q.life);
      oval(g, '#d2e4cc', q.x, q.y, q.r, q.r);
      oval(g, '#ffffff', q.x - q.r * 0.3, q.y - q.r * 0.3, q.r * 0.4, q.r * 0.4);
    }
    g.globalAlpha = 1;
    if (vis.l < 900) onZ(g, vx, FRONT, () => put(g, mouthArt()));
    if (canalSeen) waterFront(g, vx, vis.l, Math.min(vis.r, LIP - 60), TOP, 1, s.ph !== 'fall');
    if (vis.b > LAKE - 60) waterFront(g, vx, Math.max(vis.l, LIP - 60), pr(vx, SHORE, LAKE, FRONT)[0] + 1, LAKE, 0.08, false);
    if (vis.b > LAKE - 60) {
      g.save();
      g.beginPath();
      g.rect(LIP - 800, LAKE - 24, 800, 400);
      g.clip();
      onZ(g, vx, FRONT, () => put(g, cliffArt()));
      g.restore();
    }
    for (const q of drops) {
      g.globalAlpha = 0.85 * (1 - q.t / q.life);
      oval(g, '#e6f0de', q.x, q.y, q.r * 0.7, q.r * 1.2);
    }
    g.globalAlpha = 1;
    lights(g, vis);
    // On the way in you look at the cut rock over the vault from outside: the sun and what hangs close stay under it.
    const under = vis.t < -130 && s.ph !== 'fall';
    if (under) {
      const way = [[vis.r + 20, vis.b + 20], [vis.l - 20, vis.b + 20]];
      for (let x = vis.l - 40; x < vis.r + 60; x += 9) way.push(pr(vx, x, crown(x) + 1, FRONT));
      g.save();
      poly(g, way);
      g.clip();
    }
    shafts(g, vis);
    const k = s.shark;
    // Its eye in the dark, before the rest of it.
    if (k.t >= 0 && k.t < SHARK.warn + 0.7) light(g, '210,240,200', k.x - 78, SHARK.y - 12, 16, 0.7 * span(k.t, 0.1, 0.5));
    // And the turtle's, on you.
    if (s.ph === 'free') light(g, '255,186,80', ...turtle.eye(), 18, 0.3 * span(s.pt, 0.5, 1.2) * (1 - span(s.pt, FREE.GO, FREE.BURST)));
    if (s.ph === 'fall') {
      const t = s.pt;
      if (t > F.SPLASH && t < F.SNUFF) snuffLight2(g, vx);
      else if (t >= F.SNUFF) for (let i = 0; i < 7; i++) {
        // A thread of smoke off the wick.
        const u = clamp01((t - F.SNUFF) * 0.8 - i * 0.07);
        glow(g, '170,178,180', POST + 19 + Math.sin(u * 7 + i * 0.5) * 7 * u, LAKE - 124 - u * 54, 4 + u * 9, 0.26 * Math.sin(Math.PI * u), 6 + u * 12);
      }
    }
    // What passes close to us.
    if (canalSeen) NEAR.forEach((x, i) => {
      if (Math.abs(x - vx) > 520) return;
      onZ(g, vx, -190, () => {
        g.save();
        g.translate(x, -196);
        g.rotate(Math.sin(clock * 0.9 + i) * 0.05);
        const q = 0.75 + h1(i, 6) * 0.4;
        g.scale(q, q * 0.72);
        put(g, nearArt2(i % 4));
        g.restore();
      });
    });
    if (under) g.restore();
  }
  const snuffLight2 = (g, vx) => onRoad(g, () => snuffLight(g, vx, POST, LAKE - 16, clock * 1000));
  function plants(g, vx, list, want) {
    for (let i = 0; i < list.length; i++) {
      const [x, z, k, q] = list[i];
      if (!want(z) || x > LIP - 90 || Math.abs(x - vx) > 560) continue;
      onZ(g, vx, z, () => {
        g.save();
        g.translate(x, BED + 3);
        // The current lies them over to the right; they beat in it.
        g.transform(q, 0, 0.16 * Math.sin(clock * 2.6 + i * 1.7), q * (z < 0 ? 0.5 : 0.92), 0, 0);
        put(g, weedArt(k));
        g.restore();
      });
    }
  }
  function hangs(g, vx) {
    for (let i = 0; i < HANGS.length; i++) {
      const [x, z, k, q] = HANGS[i];
      if (x > LIP - 40 || Math.abs(x - vx) > 600) continue;
      onZ(g, vx, z, () => {
        g.save();
        g.translate(x, -104);
        g.rotate(Math.sin(clock * 0.8 + i * 1.3) * 0.035);
        g.scale(q, q);
        put(g, hangArt(k));
        g.restore();
      });
    }
  }
  function drawLoose(g, vx) {
    LOOSE.forEach((o, i) => {
      const x = looseX(o, s.x);
      if (s.at !== 'alone') return;
      if (Math.abs(x - vx) > 600 || x > LIP - 40) return;
      const gone = s.gone.includes(i);
      const back = s.x - x;
      const y = looseY(o, s.t);
      g.save();
      g.translate(x, y + (gone ? Math.min(60, Math.max(0, back)) * (y > s.y ? 0.5 : -0.5) : 0));
      const turn = { log: 0.1, plank: 0.34, clock: 0.3, tub: 0.22, chair: 0.7 }[o.k] ?? 0.6;
      g.rotate(Math.sin(s.t * 1.3 + o.x) * turn + (gone ? back * 0.03 : 0));
      put(g, looseArt(o.k));
      g.restore();
    });
  }
  // The shark: out of the dark at you; on the edge of its shell, shaking; taken by the side and carried off.
  function drawShark1(g) {
    const k = s.shark;
    if (k.t < 0 || k.t >= 90 || s.ph === 'fall') return;
    const on = k.bt >= 0;
    const held = k.bt >= SNAP;
    const shake = on && !held ? Math.sin(clock * 46) : 0;
    const y = SHARK.y + (on ? shake * 5 - (held ? 10 : 2) : Math.sin(clock * 3) * 4);
    const jaw = held ? 0.8 : on ? 0.24 : clamp01(1 - (k.x - s.x - 60) / 330);
    drawShark(g, k.x, y, 250, -1, held ? -0.35 + Math.sin(clock * 22) * 0.16 : shake * 0.07, clock * 1000, { jaw, shine: 0.9, lit: 0.8, beat: on ? 4 : 1.7, fog: ['16,40,34', on ? 0 : 0.5 * clamp01((k.x - s.x - 200) / 420)] });
  }

  function camWant() {
    // Between the bars, the vault's foot to the bed always fits.
    const fit = Math.min(1.22, ((K.B.view.h / K.B.s) * 0.8) / 352);
    if (s.ph === 'fall') {
      const t = s.pt;
      const p = fallAt(t, s);
      // Wide off the edge as it all opens up, down beside him, close under the water, then her shore.
      if (t < 0.9) return [[LIP + 110, 190, fit * 0.74], 2.4];
      if (t < F.SPLASH) return [[p.x + 70, p.y + 60, fit * mix(0.72, 0.95, span(t, 1.1, F.SPLASH))], 5.5];
      if (t < F.UP) return [[p.x + 60, Math.max(LAKE + 10, p.y - 10), fit * 1.12], 3];
      return [[SHORE + 120, LAKE - 84, fit * 1.16], 1.7];
    }
    if (s.ph === 'free') {
      // In close on the two of you, its eye and yours; back out as it goes.
      const u = ease(span(s.pt, FREE.BURST - 0.35, FREE.BURST + 0.3));
      const near = Math.min(1.95, (K.B.view.w / K.B.s) / 440);
      return [[mix(JAM + 252, s.x + 250, u), mix(134, 150, u), fit * mix(near, 0.95, u)], s.pt < FREE.BURST - 0.35 ? 2.2 : 3.4];
    }
    if (s.at === 'jam') return [[JAM + 165, 152, fit * 1.04], 2.4];
    if (s.at === 'tow' && s.ph === 'swim') return [[s.b.x + 130 + s.off * 0.3, 150, fit * 0.97], 3];
    const k = s.shark;
    if (k.t >= 0 && k.t < 90 && s.ph === 'swim') return [[s.x + (k.bt < 0 ? 120 : 190), 150, fit * (k.bt < 0 ? 0.92 : 1.02)], 2.6];
    if (s.ph === 'lost') return [[cam.x + 40, 148, fit * 1.03], 2];
    if (s.x > 6880) return [[s.x + 190, 150, fit * 0.92], 2];
    return [[s.x + 155, 148 + (s.y - 190) * 0.06, fit * (s.dash ? 0.965 : 1)], 2.6];
  }

  return {
    frame(g, view, q, keys, now) {
      if (done) return 'play';
      const dt = last === null ? 0.016 : Math.min(0.05, (now - last) / 1000);
      last = now;
      K.setup(g, view, q);
      if (!begun) {
        begun = true;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.fillStyle = '#000';
        g.fillRect(0, 0, g.canvas.width, g.canvas.height);
        if (!warmCanal(K.px, 24)) return void (begun = false), 'play';
        if (!audioReady() && !keys) return void (begun = false), 'play';
        setSong('rodsfight', 0, 0.8);
        snd('floodrush', 1);
        snd('plunge', 0.9);
        const [w] = camWant();
        [cam.x, cam.y, cam.z] = w;
        if (s.b.on) turtle.b.t = 2;
      }
      if (stop > 0) stop -= dt;
      else {
        clock += dt;
        if (!hold) advance(dt, keys);
        else moveTurtle(dt);
      }
      if (done) return 'play';
      K.decay(dt * 1000);
      const [want, rate] = camWant();
      const e = hold || cut ? 1 : 1 - Math.exp(-dt * rate);
      cut = false;
      // It rides with you, or with the turtle while you're on its chain; only its lead and height ease.
      const with1 = s.ph !== 'swim' || s.at === 'jam' ? 0 : s.at === 'tow' ? s.b.x : s.x;
      cam.with ??= with1;
      const moved = Math.abs(with1 - cam.with) < 200 ? with1 - cam.with : 0;
      cam.with = with1;
      cam.x += moved;
      cam.x += (want[0] - cam.x) * e;
      cam.y += (want[1] - cam.y) * e;
      cam.z += (want[2] - cam.z) * e;
      vyNow = s.ph === 'fall' ? mix(VY, cam.y - 556, span(s.pt, 0, 0.8)) : VY;
      const roll = s.ph === 'swim' ? (s.vy / 235) * 0.012 : s.ph === 'fall' && s.pt < F.SPLASH ? 0.02 * Math.sin(Math.PI * (s.pt / F.SPLASH)) : 0;
      cam.roll += (roll - cam.roll) * (1 - Math.exp(-dt * 4));
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#030504';
      g.fillRect(0, 0, g.canvas.width, g.canvas.height);
      K.camera(g, cam, clock * 1000, 0.5);
      draw(g, K.seen(cam));

      const out = s.ph === 'fall' ? ease(span(s.pt, F.SNUFF + 0.35, F.END - 0.15)) : 0;
      // Winded, the edges close in with the heart.
      const faint = s.wind && s.ph === 'swim' ? (s.wind / WIND) * (0.18 + 0.08 * Math.sin(clock * 8.7)) : 0;
      K.post(g, view, { black: Math.max(black, out, faint), bars: 1, vig: 0.85 + 0.15 * darkAt(s.x), grain: GRAIN, flash: Math.max(foam * 0.7, white * 0.8), flashRgb: '206,222,200' });

      if (s.ph === 'swim') {
        const held = !!(keys & KEY.DOWN);
        const c = throe(s);
        if (s.at === 'jam') {
          if (c > THROE.calm && c < THROE.calm + THROE.gather + THROE.toss) ringPrompt(g, view, 'A', 'BACK OFF', (c - THROE.calm) / THROE.gather, { side: 0.2, held: !!(keys & KEY.LEFT), fail: 0 });
          else if (atPin(s)) ringPrompt(g, view, 'J', 'PULL', s.jam.n / PULLS, { side: 0.3 });
          else if (s.jam.t > 0.5) prompt(g, view, [['D', 'To the ring on its collar']]);
        } else if (s.shark.t >= 0 && s.shark.t < 90 && s.shark.bt < 0) ringPrompt(g, view, 'S', 'GET DOWN', s.shark.t / 2.3, { side: 0.16, held });
        else if (first && s.at === 'tow' && s.t < 4.2) prompt(g, view, [['W', 'Swim up'], ['S', 'Sink'], ['Shift', 'Burst through']], Math.min(1, (4.2 - s.t) * 2, s.t * 2));
      }
      if (tip) {
        const age = (clock - tip.at) * 1000 - 120;
        missCard(g, view, ...TIP[tip.why], age, 3000, 0.5);
        if (age > 3000) (tip = null), (first = false);
      }
      return 'play';
    },
    // A Skip of the look at the gate lands on the swim after it; of the falls, on her shore.
    skip() {
      if (s.ph !== 'free') return finish();
      s.ph = 'swim';
      Object.assign(s, newRun(4), { t: s.t });
      cut = true;
      taken = false;
      turtle.reset();
    },
    // You play it to the edge; past that it's a film, with a Skip.
    playing: () => !done && s.ph !== 'fall' && s.ph !== 'free',
    pad: () => (s.ph === 'fall' || s.ph === 'free' ? false : 'game'),
    holdMoves: () => false,
    phase: () => s.ph,
    state: () => s,
    // ---------- For the way in (beast.js): this place drawn in another camera, in three layers, and then taken over ----------
    turtle,
    // c: that camera in this place's numbers; vy: its vanishing height; t: the dive's own step.
    through(c, vy, dt, part, g, seen) {
      Object.assign(cam, { x: c.x, y: c.y, z: c.z });
      vyNow = vy;
      if (part === 'move') return (clock = c.clock), (flow += 330 * dt), moveBits(dt);
      const vis = { l: seen.l, r: seen.r, t: seen.t, b: seen.b };
      if (part === 'wall') return mouthWall(g, c.x);
      if (part === 'lip') return onZ(g, c.x, FRONT, () => put(g, lipArt()));
      if (part === 'back') return drawBack(g, vis), mouthWall(g, c.x);
      drawFront(g, vis);
    },
    blow,
    // You have the chain; from here it's yours. With nothing passed it opens at its first frame (a Skip).
    begin(state, c) {
      s = Object.assign(newRun(0), state);
      last = null;
      begun = true;
      black = foam = 0;
      if (c) Object.assign(cam, c, { with: s.b.x });
      else (cut = true), turtle.reset(), (black = 1);
    },
    then: (fn) => (onDone = fn),
    close() {
      setUnderwater(false);
      setBeds({});
    },
  };
}
