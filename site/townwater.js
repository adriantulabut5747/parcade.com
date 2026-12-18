// Lantern Row's water (Dec 8, Adrian: "revamp all the water", reuse Rods' arena water, waves splashing on the stone like a cliff side on
// a beach, not too much but varied, width on the water, as many decorations as it takes: "the best water in this whole game").
// Rods' Fishery water is the base: its rolling surface (art.js `surface`, film), its broken bright waterline (paint.js `waterRim`) and its
// glints (`waterGlints`). On top of it, mine, unseen:
//  - width: the water is a plane running from the quay's foot toward you, darker near, lit by the sky far, swells rolling in across it;
//  - swells: three at a time, each carrying height only along some stretches (different every time it comes); where a big one meets the
//    quay it breaks on the stones: a sheet of white up the wall, spray thrown out and falling, foam sliding back down the joints and a lace
//    of foam spreading on the water at the foot; small ones only slap; never across a canal's mouth;
//  - backwash: a breathing line of foam all along the wall's foot;
//  - reflections: the wall's dark band under the waterline, broken by the ripples; the lit houses' warm light in wobbling dashes; the
//    floating lanterns' light. Everything sits in the world: nothing follows the camera (Adrian, Dec 8: the moon's path did, cut).
//  - things on it: paper lanterns drifting with their light under them, mooring posts with a rope to the quay and a ring of foam, punts
//    tied to some of them, a heron on one post, fish rising and now and then one jumping, petals and leaves drifting, a breath of mist.
// The canals' own water (townground.js) takes the same swells in at their mouths (`canalSwells`). All live, nothing baked but the glow
// (paint.js's cached glow). Painted flat: no noise, no blur.
import { LAVA_Y } from './art.js';
import { DZ, yAt } from './depth.js';
import { canvas, glow, seeded, waterRim } from './paint.js';
import { sprite } from './heroes.js';

const PERIOD = 6200;
const SWELLS = 3;
const NEAR = -150;
const FAR = -DZ - 1;
const hash = (x, k = 0) => {
  const v = Math.sin(x * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const frac = (u) => u - Math.floor(u);

// Rods' surface (art.js `surface`, his film's water): long slow rolls under short chop.
export const surf = (x, t) =>
  LAVA_Y +
  Math.sin(x * 0.012 - t * 0.0009) * 3.4 * (0.55 + 0.45 * Math.sin(x * 0.0041 + t * 0.00031)) +
  Math.sin(x * 0.03 + t * 0.002) * 1.8 +
  Math.sin(x * 0.071 - t * 0.0017) * 1.1 * (0.6 + 0.4 * Math.sin(x * 0.0093 - t * 0.0005)) +
  Math.sin(x * 0.19 + t * 0.0061) * 0.4;
// The waterline on the quay's face.
const lineY = (x, t) => yAt(surf(x, t), -DZ);

// A swell: where it is (p 0 far out, 1 at the wall), which time round it is (c), and how much height it carries at x on that round.
const phase = (i, t) => t / PERIOD + i / SWELLS + i * 0.11;
const carry = (x, i, c) => Math.max(0, Math.sin(x * 0.0023 + c * 2.39 + i * 1.7) * 0.62 + Math.sin(x * 0.0067 + c * 1.31 + i) * 0.38);
export function swellAt(i, t) {
  const ph = phase(i, t);
  return { p: frac(ph), c: Math.floor(ph) };
}

// ---------- What's where (built once per road) ----------
function setOf(road) {
  const t = road.town;
  if (t.water) return t.water;
  const floors = t.ground?.floors;
  if (!floors) return null;
  // The quay's face: every stretch's front, the canals' mouths left out.
  const walls = floors.map((f) => [f.x0, f.x1]).sort((a, b) => a[0] - b[0]);
  const spans = [];
  for (const [a, b] of walls) {
    const last = spans.at(-1);
    if (last && a <= last[1] + 2) last[1] = Math.max(last[1], b);
    else spans.push([a, b]);
  }
  const onWall = (x, pad = 0) => spans.some(([a, b]) => x > a + pad && x < b - pad);
  // Mooring posts along the quay, some with a punt tied up, one with the heron.
  const posts = [];
  for (let x = 1260; x < t.roofs - 60; x += 380 + hash(x, 1) * 300) if (onWall(x, 40)) posts.push({ x, z: -30 - hash(x, 2) * 8, h: 22 + hash(x, 3) * 10 });
  posts.forEach((p, k) => {
    if (k % 3 === 1) p.punt = { dx: hash(p.x, 4) < 0.5 ? -54 : 54, z: p.z - 18, s: hash(p.x, 5) };
    if (k === 4) p.heron = true;
  });
  const spots = [];
  for (let x = 1100; x < t.roofs + 3000; x += 120 + hash(x, 30) * 180) if (onWall(x, 20)) spots.push({ x, k: Math.round(x), w: 18 + hash(x, 31) * 22, h: 0.6 + hash(x, 32) * 0.6, late: hash(x, 33) * 500 });
  // Paper lanterns set on the water in little groups, each drifting its own way about where it was set.
  const lanterns = [];
  for (let x = 1500; x < t.roofs + 2600; x += 520 + hash(x, 6) * 520) {
    const n = 1 + Math.floor(hash(x, 7) * 3);
    for (let k = 0; k < n; k++) lanterns.push({ x: x + k * (26 + hash(x, k + 8) * 30), z: -24 - hash(x, k + 11) * 96, dir: hash(x, k + 14) < 0.5 ? -1 : 1, v: 0.003 + hash(x, k + 17) * 0.004, ph: hash(x, k + 20) * 6 });
  }
  // Each lit house's lanterns along its front (where town.js hangs them): a column of light on the water under each.
  const lit = [];
  for (const h of t.houses) {
    if (h.shut || h.kind === 'kura') continue;
    // The kimono house hangs four (gofuku.js `gofukuLanterns`).
    if (h.kind === 'armory') {
      for (const d of [46, 242, 424, 620]) lit.push({ x: h.x + d, red: false });
      continue;
    }
    for (let x = h.x + 34; x < h.x + h.w - 20; x += 86) lit.push({ x, red: Math.floor(x / 86) % 3 === 1 });
  }
  return (t.water = { spans, onWall, posts, lanterns, lit, spots });
}

// ---------- The water's body: width, the sky on it far out, dark near ----------
let body = null;
function bodyFill(g) {
  if (body?.g === g) return body.f;
  const f = g.createLinearGradient(0, LAVA_Y + 2, 0, LAVA_Y + 150);
  f.addColorStop(0, '#2b3c5c');
  f.addColorStop(0.08, '#1d2c48');
  f.addColorStop(0.35, '#15223c');
  f.addColorStop(0.7, '#0e182e');
  f.addColorStop(1, '#091123');
  body = { g, f };
  return f;
}

// ---------- Reflections ----------
// Dec 17: the town itself, upside down in its water. What's already on the canvas above the waterline is copied once a frame into a small
// buffer, flipped, and laid back down in thin bands that slide from side to side, more the nearer they come, fading into the dark.
const MIR_W = 620;
const MIR_H = 132;
const SRC = 215;
const DST = 112;
let mir = null;
let grabbed = false;
// Taken from the water's back pass (art.js), before anyone is drawn: people and their name tags stay out of it.
export function grabTownMirror(g, view, t) {
  grabbed = false;
  const T = g.getTransform();
  if (T.b || T.c || !g.canvas) return;
  const [l, r] = [view.l - 30, view.l + view.w + 30];
  const y0 = lineY((l + r) / 2, t);
  mir ??= canvas(MIR_W, MIR_H);
  const m = mir.getContext('2d');
  m.setTransform(1, 0, 0, 1, 0, 0);
  m.clearRect(0, 0, MIR_W, MIR_H);
  m.setTransform(1, 0, 0, -1, 0, MIR_H);
  m.drawImage(g.canvas, l * T.a + T.e, (y0 - SRC) * T.d + T.f, (r - l) * T.a, SRC * T.d, 0, 0, MIR_W, MIR_H);
  grabbed = true;
}
function mirror(g, l, r, t) {
  if (!grabbed) return;
  grabbed = false;
  const y0 = lineY((l + r) / 2, t);
  const N = 30;
  const base = g.globalAlpha;
  for (let i = 0; i < N; i++) {
    const u = i / N;
    const slide = Math.sin(t * 0.0017 + i * 0.83) * (0.5 + u * 4.5) + Math.sin(t * 0.0036 + i * 2.1) * (0.3 + u * 2.2);
    g.globalAlpha = base * 0.66 * (1 - u) ** 0.9 * (0.86 + 0.14 * Math.sin(t * 0.0023 + i * 1.7));
    g.drawImage(mir, 0, u * MIR_H, MIR_W, MIR_H / N, l + slide, y0 + 1 + u * DST, r - l, DST / N + 0.5);
  }
  g.globalAlpha = base;
}
// A stroke of light or shade on the water, its ends fading out (they were cut rectangles).
const strokes = new Map();
function strokeOf(rgb) {
  let c = strokes.get(rgb);
  if (!c) {
    strokes.set(rgb, (c = canvas(64, 4)));
    const g = c.getContext('2d');
    const f = g.createLinearGradient(0, 0, 64, 0);
    for (const [u, a] of [[0, 0], [0.35, 1], [0.65, 1], [1, 0]]) f.addColorStop(u, `rgba(${rgb},${a})`);
    g.fillStyle = f;
    g.fillRect(0, 0, 64, 4);
  }
  return c;
}
function reflections(g, W, l, r, t, low) {
  // On slow machines, in the mirror's place: the quay's dark band, broken by the ripples.
  for (let k = 0; k < (low ? 3 : 0); k++) {
    g.fillStyle = '#060a14';
    g.globalAlpha = 0.3 - k * 0.045;
    for (const [a, b] of W.spans) {
      if (b < l || a > r) continue;
      for (let x = a + Math.max(0, Math.floor((l - 20 - a) / 28)) * 28; x < Math.min(b, r + 20); x += 28) {
        const sh = Math.sin(t * 0.0021 + k * 1.3 + x * 0.013) * (2 + k * 1.2);
        const len = 28 * (0.55 + 0.45 * Math.sin(x * 0.07 + k + t * 0.001));
        g.fillRect(x + sh, lineY(x, t) + 1.5 + k * 2.6, len, 2.4);
      }
    }
  }
  g.globalAlpha = 1;
  // The lanterns' light: under each a column of short gold dashes, wide and strong at the wall, narrower, broken and wandering further out.
  for (const o of W.lit) {
    if (o.x < l - 30 || o.x > r + 30) continue;
    const top = lineY(o.x, t);
    const warm = strokeOf(o.red ? '255,150,108' : '255,200,130');
    for (let k = 0; k < (low ? 6 : 14); k++) {
      const on = Math.sin(t * 0.0024 + k * 1.9 + o.x * 0.7);
      if (on < -0.35 && k > 1) continue;
      const w = (22 - k * 0.7) * (0.45 + 0.55 * (on + 1) / 2);
      const x = o.x + Math.sin(t * 0.0015 + k * 1.3 + o.x) * (1 + k * 0.9);
      const al = (0.62 - k * 0.04) * (0.55 + 0.45 * (on + 1) / 2);
      g.globalAlpha = al;
      g.drawImage(warm, x - w / 2, top + 3 + k * 3 + k * k * 0.3, w, 1.5 + k * 0.06);
    }
    g.globalAlpha = 1;
  }
}

// ---------- The ripple field: the whole plane's small waves, bigger and further apart toward you ----------
const RIP = new Float32Array(5 * 3000);
function ripples(g, l, r, t, low) {
  // Laid out once, then drawn in two passes (the shade, then the lit face) so the colour is set twice, not per dash.
  let n = 0;
  let z = -20;
  for (let row = 0; z > NEAR - 10; row++) {
    const y0 = yAt(LAVA_Y, z);
    const near = (-z - 20) / (-NEAR - 20);
    const len = 6 + near * 22;
    const gap = (low ? 44 : 26) + near * 40;
    const drift = t * (0.004 + (row % 3) * 0.002) * (row % 2 ? 1 : -1);
    for (let x = l - ((l - drift) % gap) - gap; x < r + gap && n < 3000; x += gap) {
      const cell = Math.round((x - drift) / gap);
      const h = hash(cell, row);
      if (h < 0.35) continue;
      const on = 0.5 + 0.5 * Math.sin(t * 0.0018 + cell * 1.7 + row);
      const px = x + hash(cell, row + 50) * gap * 0.6;
      RIP.set([px, y0 + Math.sin(px * 0.03 + t * 0.002) * (0.6 + near), len * (0.5 + h * 0.8) * (0.6 + 0.4 * on), on, near], 5 * n++);
    }
    z -= 4 + near * 10;
  }
  // The lit face of each wave toward the sky, its shade under it.
  for (const pass of [0, 1]) {
    const c = strokeOf(pass ? '126,152,198' : '4,8,18');
    for (let i = 0; i < n; i++) {
      const j = 5 * i;
      const [px, py, w, on, near] = [RIP[j], RIP[j + 1], RIP[j + 2], RIP[j + 3], RIP[j + 4]];
      if (pass) {
        g.globalAlpha = (0.4 - near * 0.16) * on;
        g.drawImage(c, px, py, w * 1.3, 1 + near * 0.7);
      } else {
        g.globalAlpha = 0.42 * on;
        g.drawImage(c, px - w * 0.2, py + 1 + near, w * 1.7, 1.1 + near * 1.4);
      }
    }
  }
  g.globalAlpha = 1;
}

// ---------- The swells rolling in, with their crests lit ----------
function swells(g, l, r, t, low) {
  const step = low ? 16 : 9;
  for (let i = 0; i < SWELLS; i++) {
    const { p, c } = swellAt(i, t);
    const z = NEAR + (FAR - NEAR) * p ** 0.85;
    const fade = clamp01(p * 3) * (p > 0.96 ? (1 - p) / 0.04 : 1);
    if (fade <= 0.02) continue;
    const near = 1 - p;
    // The trough's shade before each crest, then the crest: dashes lit where it carries height, a white fleck where it's about to break.
    for (let x = l - (l % step) - step; x < r + step; x += step) {
      const a = carry(x, i, c);
      if (a < 0.08) continue;
      const lift = a * (1.6 + p * 3.2);
      if (hash(Math.floor(x / step), c * 7 + i) < 0.45) continue;
      const y = yAt(LAVA_Y - lift + Math.sin(x * 0.011 + c + i) * 5 * (0.6 + near) + (hash(Math.floor(x / step), c + 40) - 0.5) * 3 + Math.sin(x * 0.03 + t * 0.002) * 0.8, z);
      g.globalAlpha = 0.3 * a * fade;
      g.fillStyle = '#03060e';
      g.fillRect(x, y + 1, step * (0.5 + hash(x, c + 3) * 0.6), 1.6 + near * 2.4);
      g.globalAlpha = 0.55 * a * fade;
      g.fillStyle = '#96acce';
      g.fillRect(x, y - 0.4, step * (0.55 + 0.45 * Math.sin(x * 0.11 + i)), 1.1 + near * 0.6);
      if (a > 0.7 && p > 0.6 && hash(x, c + i) > 0.45) {
        g.globalAlpha = (0.7 * (a - 0.7) / 0.3) * fade;
        g.fillStyle = '#ecf2f8';
        g.fillRect(x + hash(x, 2) * step * 0.4, y - 1.2, 2 + hash(x, 3) * 4, 1.1);
      }
    }
  }
  g.globalAlpha = 1;
}

// ---------- Where a swell breaks on the quay ----------
// Spots along the wall where the stones meet it badly (set once per road, 120-300 apart). A swell that still carries height there when it
// arrives bursts: lumps of white water thrown up the stones that rise, open and fall back, a few drops, then a veil of foam draining down
// the face in two or three runs, and foam flecks spreading on the water at the foot. A weaker one only slaps. Each spot hits a little late
// or early on its own, so a swell breaks along the quay in a ragged run, never in a row.
const LIFE = 2600;
// Dec 17: spray, not lumps (they read as crystals): a fan of fine drops with mist low in it, three of them baked, thrown up the stones and
// falling back through itself.
const spraySprite = (v) =>
  sprite(`twspray${v}`, [-40, -62, 80, 68], (g) => {
    const r = seeded(9100 + v * 37);
    for (let k = 0; k < 9; k++) {
      const [x, y, q] = [(r() - 0.5) * 34, -4 - r() * 22, 9 + r() * 12];
      const f = g.createRadialGradient(x, y, 0, x, y, q);
      f.addColorStop(0, 'rgba(196,212,234,.17)');
      f.addColorStop(1, 'rgba(196,212,234,0)');
      g.fillStyle = f;
      g.fillRect(x - q, y - q, q * 2, q * 2);
    }
    // Jets: each a run of drops along its own throw, thick at the foot, thinning to single drops.
    for (let k = 0; k < 15; k++) {
      const lean = (r() - 0.5) * 1.1;
      const tall = 20 + r() * 38 * (1 - Math.abs(lean) * 0.6);
      for (let i = 0; i < 34; i++) {
        const u = r() ** 1.35;
        const h = u * tall;
        const x = (k / 14 - 0.5) * 20 + lean * h * 0.8 + (r() - 0.5) * (2 + u * 6);
        g.fillStyle = `rgba(${r() < 0.5 ? '232,240,250' : '184,202,228'},${(0.75 * (1 - u * 0.75)).toFixed(3)})`;
        g.beginPath();
        g.ellipse(x, -h, 0.4 + r() * 0.8 * (1.2 - u), 0.5 + r() * 1.1 * (1.2 - u), lean, 0, 7);
        g.fill();
      }
    }
  });
function burst(g, o, x, foot, age, big, k, low) {
  const peak = (15 + big * 30) * o.h;
  const base = g.globalAlpha;
  // Water heaped white against the foot while it's thrown.
  if (age < 900) {
    const up = Math.sin((age / 900) * Math.PI);
    g.globalAlpha = base * 0.5 * up;
    g.drawImage(strokeOf('214,226,242'), x - o.w * (0.7 + 0.3 * up), foot - 1.6 - 2 * up, o.w * (1.4 + 0.6 * up), 3 + 2 * up);
  }
  for (let d = 0; d < (low ? 1 : 2); d++) {
    const T = 900 + hash(k, d + 30) * 260;
    const u = (age - d * 130) / T;
    if (u < 0 || u > 1) continue;
    // Up fast, hangs, falls: its height a throw's, its width opening all the way.
    const high = 4 * peak * (d ? 0.72 : 1) * (u - u * u);
    const c = spraySprite(Math.abs(Math.round(k) + d) % 3);
    const [bx, by, bw, bh] = c.box;
    const sx = (o.w / 30) * (0.55 + u * 0.75);
    const sy = Math.max(0.05, high / 54);
    g.globalAlpha = base * Math.min(1, u * 9) * (1 - u) ** 0.8 * 0.95;
    g.drawImage(c, x + (d ? o.w * 0.2 : 0) * (hash(k, 5) < 0.5 ? -1 : 1) + bx * sx, foot + by * sy, bw * sx, bh * sy);
  }
  g.globalAlpha = base;
  // Single drops thrown clear, falling back to the water.
  if (!low && age < 1300) {
    for (let d = 0; d < 6 + Math.floor(big * 8); d++) {
      const at = age - 40 - hash(k, d + 110) * 160;
      if (at < 0) continue;
      const T = 320 + hash(k, d + 130) * 260;
      const u = at / (2 * T);
      if (u > 1) continue;
      const y = foot - 4 * peak * (0.7 + hash(k, d + 140) * 0.6) * (u - u * u);
      g.fillStyle = `rgba(226,236,248,${(0.85 * (1 - u * 0.7)).toFixed(3)})`;
      g.beginPath();
      g.arc(x + (hash(k, d + 170) - 0.5) * (o.w * 0.5 + at * 0.08), y, 0.5 + hash(k, d + 150) * 0.6, 0, 7);
      g.fill();
    }
  }
  // Wet runs draining down the joints, then foam on the water at the foot, spreading and thinning.
  if (age > 500 && age < 2300) {
    const u = (age - 500) / 1800;
    const top = foot - peak * 0.7 * (1 - u) ** 1.4;
    g.strokeStyle = `rgba(206,220,238,${(0.4 * (1 - u)).toFixed(3)})`;
    g.lineWidth = 0.9;
    for (let s = 0; s < 6; s++) {
      if (hash(k, s + 210) < 0.25) continue;
      const sx = x + (s / 5 - 0.5) * o.w * 0.9 + hash(k, s + 220) * 3;
      const head = top + (foot - top) * (hash(k, s + 230) * 0.5 + u * 0.5);
      g.beginPath();
      g.moveTo(sx, head);
      g.lineTo(sx + (hash(k, s + 240) - 0.5) * 2, Math.min(foot, head + 3 + (foot - head) * 0.4));
      g.stroke();
    }
  }
  if (age > 200) {
    const u = clamp01((age - 200) / (LIFE - 200));
    const spread = o.w * (0.6 + u * 1.4);
    const foam = strokeOf('222,232,244');
    g.globalAlpha = base * 0.55 * (1 - u);
    for (let d = 0; d < (low ? 5 : 13); d++) {
      if (hash(k, d + 250) < u * 0.8) continue;
      const w = 4 + hash(k, d + 280) * 9;
      g.drawImage(foam, x + (hash(k, d + 260) - 0.5) * spread * 2 - w / 2, foot + 1.2 + hash(k, d + 270) * (2 + u * 7), w, 0.9 + hash(k, d + 290) * 0.7);
    }
    g.globalAlpha = base;
  }
}
function breakers(g, W, l, r, t, low) {
  for (let i = 0; i < SWELLS; i++) {
    const { p, c } = swellAt(i, t);
    // Time since this swell last reached the wall, on its last round.
    const since = p * PERIOD;
    if (since > LIFE + 500) continue;
    for (const o of W.spots) {
      if (o.x < l - 60 || o.x > r + 60) continue;
      const k = o.k + c * 131 + i * 977;
      const a = carry(o.x, i, c - 1) * (0.75 + 0.5 * hash(k, 3));
      const age = since - o.late - hash(k, 2) * 300;
      if (age < 0 || age > LIFE) continue;
      const foot = lineY(o.x, t);
      if (a >= 0.42) burst(g, o, o.x, foot, age, clamp01((a - 0.42) / 0.55), k, low);
      else if (a >= 0.22 && age < 650) {
        // A slap: a low lip of white along the foot, gone in a moment.
        const u = 1 - age / 650;
        g.fillStyle = `rgba(220,230,240,${(0.55 * u).toFixed(3)})`;
        g.beginPath();
        g.ellipse(o.x, foot, o.w * 0.5 * (1.2 - u * 0.4), 1.5 + 5 * u * (a - 0.22) * 4, 0, Math.PI, Math.PI * 2);
        g.fill();
      }
    }
  }
}

// ---------- Things on the water ----------
function post(g, p, t, low) {
  const s = 1 / (1 + p.z / 1000);
  const foot = yAt(surf(p.x, t), p.z);
  const top = yAt(LAVA_Y - p.h, p.z);
  const w = 7 * s;
  // The rope back to the quay's coping, sagging.
  const qy = yAt(LAVA_Y - 46, -DZ);
  g.strokeStyle = 'rgba(150,130,96,.8)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(p.x, top + 4);
  g.quadraticCurveTo(p.x + 10, (top + qy) / 2 + 10, p.x + 18, qy);
  g.stroke();
  g.fillStyle = '#140e0a';
  g.fillRect(p.x - w / 2 - 0.8, top - 0.8, w + 1.6, foot - top + 1);
  g.fillStyle = '#3a2a1e';
  g.fillRect(p.x - w / 2, top, w, foot - top);
  g.fillStyle = 'rgba(220,200,160,.28)';
  g.fillRect(p.x + w / 2 - 1.6, top, 1.4, foot - top);
  g.fillStyle = '#5a4634';
  g.beginPath();
  g.ellipse(p.x, top, w / 2, 1.6, 0, 0, Math.PI * 2);
  g.fill();
  // Wet and slimed below the high mark, an iron band.
  g.fillStyle = 'rgba(30,46,34,.6)';
  g.fillRect(p.x - w / 2, foot - 6, w, 6);
  g.fillStyle = '#26262a';
  g.fillRect(p.x - w / 2 - 0.4, top + 5, w + 0.8, 2);
  // Its reflection, and a ring of foam where the water wraps it.
  g.fillStyle = 'rgba(20,14,10,.35)';
  for (let k = 0; k < 4; k++) g.fillRect(p.x - w / 2 + Math.sin(t * 0.003 + k) * 1.5, foot + 1.5 + k * 2.4, w, 1.4);
  if (!low) {
    const b = 0.5 + 0.5 * Math.sin(t * 0.004 + p.x);
    g.strokeStyle = `rgba(214,226,238,${(0.35 + 0.3 * b).toFixed(3)})`;
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(p.x, foot + 0.6, w * (0.8 + b * 0.3), 1.6, 0, 0, Math.PI * 2);
    g.stroke();
  }
  if (p.heron) heron(g, p.x, top - 1, t);
}
// A grey heron on a post, still, now and then turning its head.
function heron(g, x, y, t) {
  const look = Math.sin(t * 0.0004 + 1.3) > 0.7 ? -1 : 1;
  g.fillStyle = '#7e8a98';
  g.beginPath();
  g.ellipse(x, y - 9, 6.5, 4.4, -0.35 * look, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#5a6472';
  g.beginPath();
  g.ellipse(x - 2 * look, y - 8, 5, 3, -0.4 * look, 0, Math.PI);
  g.fill();
  g.strokeStyle = '#8e9aa8';
  g.lineWidth = 1.8;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x + 4 * look, y - 11);
  g.quadraticCurveTo(x + 8 * look, y - 15, x + 5 * look, y - 20);
  g.stroke();
  g.fillStyle = '#9aa6b4';
  g.beginPath();
  g.arc(x + 5 * look, y - 21, 2, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#c9a24a';
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(x + 6.5 * look, y - 21);
  g.lineTo(x + 12 * look, y - 20.2);
  g.stroke();
  g.strokeStyle = '#3a3e46';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(x - 1, y - 5);
  g.lineTo(x - 1, y);
  g.moveTo(x + 1.5, y - 5);
  g.lineTo(x + 1.5, y);
  g.stroke();
  g.lineCap = 'butt';
}
// A punt tied to a post, riding the swell: dark hull, lit gunwale, a straw mat over half, its pole.
function punt(g, p, t) {
  const b = p.punt;
  const x = p.x + b.dx;
  const s = 1 / (1 + b.z / 1000);
  const y = yAt(surf(x, t) - 1, b.z);
  const tilt = (surf(x + 30, t) - surf(x - 30, t)) / 60;
  g.save();
  g.translate(x, y);
  g.rotate(tilt * 0.6);
  g.scale(s, s);
  g.fillStyle = '#0e0907';
  g.beginPath();
  g.moveTo(-44, -6);
  g.quadraticCurveTo(-20, 7, 0, 7);
  g.quadraticCurveTo(22, 7, 46, -8);
  g.lineTo(38, -3);
  g.lineTo(-38, -2);
  g.closePath();
  g.fill();
  g.fillStyle = '#3a2a1e';
  g.fillRect(-38, -4, 76, 3.2);
  g.fillStyle = 'rgba(230,200,150,.4)';
  g.fillRect(-38, -4, 76, 0.9);
  if (b.s > 0.4) {
    g.fillStyle = '#6a5636';
    g.beginPath();
    g.moveTo(-26, -3);
    g.quadraticCurveTo(-12, -20, 4, -3);
    g.fill();
    g.fillStyle = 'rgba(200,170,110,.3)';
    for (let k = -22; k < 2; k += 3) g.fillRect(k, -13 + Math.abs(k + 11) * 0.5, 0.8, 8);
  }
  g.strokeStyle = '#2a1e16';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(20, -4);
  g.lineTo(34, -40);
  g.stroke();
  g.restore();
  // The line to the post.
  g.strokeStyle = 'rgba(150,130,96,.7)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x - Math.sign(b.dx) * 38 * s, y - 3);
  g.quadraticCurveTo((x + p.x) / 2, y + 4, p.x, yAt(LAVA_Y - p.h + 8, p.z));
  g.stroke();
  // Its reflection.
  g.fillStyle = 'rgba(4,4,8,.32)';
  for (let k = 0; k < 3; k++) g.fillRect(x - 36 * s + Math.sin(t * 0.003 + k * 2) * 2, y + 7 + k * 2.6, 72 * s * (1 - k * 0.2), 1.6);
}
// A paper lantern set on the water: a little wooden float, the paper box lit from inside, its light around it and under it.
function floatLantern(g, o, t, low) {
  const x = o.x + Math.sin(t * o.v * 0.05 + o.ph) * 60 + o.dir * ((t * o.v) % 240) * 0.12;
  const s = 1 / (1 + o.z / 1000);
  const y = yAt(surf(x, t) - 0.6, o.z);
  const flick = 0.85 + 0.15 * Math.sin(t * 0.011 + o.ph * 7) * Math.sin(t * 0.0037 + o.ph);
  glow(g, '255,190,110', x, y - 6 * s, 26 * s, 0.32 * flick, 14 * s);
  if (!low) for (let k = 0; k < 4; k++) {
    const w = (9 - k * 1.4) * s * (0.6 + 0.4 * Math.sin(t * 0.004 + k + o.ph));
    g.fillStyle = `rgba(255,200,120,${(0.4 - k * 0.08).toFixed(3)})`;
    g.fillRect(x - w / 2 + Math.sin(t * 0.003 + k) * 1.2, y + 2 + k * 2.2, w, 1);
  }
  const tilt = (surf(x + 8, t) - surf(x - 8, t)) / 16;
  g.save();
  g.translate(x, y);
  g.rotate(tilt * 0.8);
  g.scale(s, s);
  g.fillStyle = '#1a120c';
  g.fillRect(-6.5, -2.2, 13, 3);
  g.fillStyle = '#4a3624';
  g.fillRect(-6, -2.2, 12, 1);
  g.fillStyle = `rgba(255,${Math.round(214 * flick)},${Math.round(140 * flick)},1)`;
  g.fillRect(-4.6, -11, 9.2, 9);
  g.fillStyle = 'rgba(255,246,214,.75)';
  g.fillRect(-2.4, -9.6, 4.8, 6);
  g.fillStyle = '#20150e';
  g.fillRect(-5.2, -11.8, 10.4, 1.4);
  g.fillRect(-0.5, -11, 1, 9);
  g.restore();
}
// Fish rising: rings opening out at spots that change; now and then one jumps, arcing out and back with a splash.
function rises(g, l, r, t, low) {
  // Every 180 of the world is a cell; each takes its turn now and then, so the rings stay where they are when you move.
  const slot = Math.floor(t / 900);
  for (let cell = Math.floor(l / 180) - 1; cell <= Math.ceil(r / 180); cell++) {
    for (const sl of [slot, slot - 1, slot - 2]) {
      const k = cell * 13 + sl * 7;
      if (hash(k, 4) > (low ? 0.06 : 0.14)) continue;
      const x = cell * 180 + hash(k, 1) * 180;
      const z = -24 - hash(k, 2) * 100;
      const age = (t - sl * 900 - hash(k, 3) * 600) / 2200;
      if (age < 0 || age > 1) continue;
      const y = yAt(surf(x, t) + 1, z);
      g.strokeStyle = `rgba(190,206,228,${(0.5 * (1 - age)).toFixed(3)})`;
      g.lineWidth = 0.9;
      for (const m of [1, 0.6]) {
        g.beginPath();
        g.ellipse(x, y, (2 + age * 22) * m, (0.6 + age * 3.2) * m, 0, 0, Math.PI * 2);
        g.stroke();
      }
    }
  }
  // The jump: every 5.2 s some stretches of 700 get a fish out of the water, at its own spot in the stretch.
  const js = Math.floor(t / 5200);
  const ja = (t - js * 5200) / 900;
  if (low || ja >= 1) return;
  for (let cell = Math.floor(l / 700) - 1; cell <= Math.ceil(r / 700); cell++) {
    const k = js * 31 + cell * 17;
    if (hash(k, 9) > 0.35) continue;
    const x = cell * 700 + (0.1 + hash(k, 10) * 0.8) * 700;
    if (x < l - 40 || x > r + 40) continue;
    const z = -30 - hash(k, 11) * 90;
    const y0 = yAt(surf(x, t), z);
    const dir = hash(k, 12) < 0.5 ? -1 : 1;
    const fx = x + dir * ja * 30;
    const fy = y0 - Math.sin(ja * Math.PI) * 16;
    g.save();
    g.translate(fx, fy);
    g.rotate(dir * (ja - 0.5) * 2.2);
    g.fillStyle = '#9aa8b8';
    g.beginPath();
    g.ellipse(0, 0, 5, 1.8, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(-dir * 4.5, 0);
    g.lineTo(-dir * 8, -2.4);
    g.lineTo(-dir * 8, 2.4);
    g.fill();
    g.restore();
    g.fillStyle = 'rgba(230,238,246,.7)';
    for (let d = 0; d < 4; d++) g.fillRect(x + (d - 1.5) * 3 + dir * ja * 8, y0 - ja * (6 + d * 2) + ja * ja * 10, 1.2, 1.2);
  }
}
// Petals and leaves on the water, drifting slowly and riding the swell.
function drift(g, l, r, t, low) {
  // One petal or leaf per world cell of 40 (some cells empty), each drifting slowly about its own place: they stay put when you move.
  const cw = low ? 70 : 40;
  for (let cell = Math.floor(l / cw) - 2; cell <= Math.ceil(r / cw) + 2; cell++) {
    if (hash(cell, 7) < 0.3) continue;
    const v = 0.004 + hash(cell, 2) * 0.008;
    const x = cell * cw + hash(cell, 1) * cw + Math.sin(t * v * 0.06 + hash(cell, 8) * 6) * 30 + (hash(cell, 9) < 0.5 ? -1 : 1) * ((t * v * 0.3) % 60);
    const z = -20 - hash(cell, 3) * 120;
    const y = yAt(surf(x, t) - 0.3, z);
    g.fillStyle = hash(cell, 4) < 0.55 ? 'rgba(240,196,204,.85)' : 'rgba(186,120,58,.85)';
    g.beginPath();
    g.ellipse(x, y, 1.6 + hash(cell, 5), 0.7, hash(cell, 6) * 3, 0, Math.PI * 2);
    g.fill();
  }
}

// ---------- All of it ----------
// Behind the fighters: nothing of the water itself (the quay's foot is under the front water); the night's motes are art.js's.
// In front: the body, its reflections, the swells, the breakers, the waterline, glints, and what floats on it.
export function drawTownWater(g, road, view, t, low) {
  const W = setOf(road);
  const l = view.l - 30;
  const r = view.l + view.w + 30;
  const bottom = Math.max(view.t + view.h, LAVA_Y + 260) + 60;
  const step = low ? 20 : 10;
  // The body, from the waterline on the quay's face down past the screen's foot.
  g.fillStyle = bodyFill(g);
  g.beginPath();
  g.moveTo(l, bottom);
  const pts = [];
  for (let x = l - (((l % step) + step) % step); x <= r + step; x += step) {
    const y = lineY(x, t);
    g.lineTo(x, y);
    pts.push([x, y]);
  }
  g.lineTo(r + step, bottom);
  g.closePath();
  g.fill();
  if (!W) return;
  if (!low) mirror(g, l, r, t);
  ripples(g, l, r, t, low);
  reflections(g, W, l, r, t, low);
  swells(g, l, r, t, low);
  // A breath of mist lying on the water, in long thin wisps.
  if (!low) {
    // One wisp per 600 of the world, drifting a little about its place.
    for (let cell = Math.floor(l / 600) - 1; cell <= Math.ceil(r / 600) + 1; cell++) {
      const y = yAt(LAVA_Y - 2, -24 - (cell & 3) * 16);
      const x = cell * 600 + hash(cell, 60) * 300 + Math.sin(t * 0.00012 + cell) * 120;
      glow(g, '170,186,214', x, y, 260, 0.06, 6);
    }
  }
  drift(g, l, r, t, low);
  rises(g, l, r, t, low);
  // The waterline on the stones: Rods' broken bright line, a dark line for its thickness under it, then the backwash's foam where there's wall.
  waterRim(g, pts, t, 1.6, 0.4, 2, '#04070e');
  waterRim(g, pts, t, 0, 0.75, 1.6, '#b9c6da');
  // Glints on the face of the water (as paint.js waterGlints, but in world cells so they stay put when you move).
  if (!low) {
    g.fillStyle = '#c8d4e6';
    for (let cell = Math.floor(l / 30); cell <= Math.ceil(r / 30); cell++) {
      const fl = Math.sin(t / (260 + hash(cell, 53) * 400) + cell * 1.7);
      if (fl < 0.4) continue;
      const x = cell * 30 + hash(cell, 51) * 30;
      g.globalAlpha = (fl - 0.4) * 0.55;
      g.fillRect(x, lineY(x, t) + 2 + (2 + hash(cell, 54) * 9) * 1.2, (3 + hash(cell, 55) * 9) * 1.2, 1.2);
    }
    g.globalAlpha = 1;
  }
  g.fillStyle = '#dee8f2';
  for (const [a, b] of W.spans) {
    if (b < l || a > r) continue;
    for (let x = a + Math.max(0, Math.floor((l - a) / 7)) * 7; x < Math.min(b, r); x += 7) {
      const br = 0.5 + 0.5 * Math.sin(t * 0.0026 + x * 0.05) * Math.sin(t * 0.0011 + x * 0.013);
      if (br < 0.25) continue;
      g.globalAlpha = 0.4 * br;
      g.fillRect(x, lineY(x, t) - 0.8 + Math.sin(x) * 0.6, 3 + br * 3, 1.1);
    }
  }
  g.globalAlpha = 1;
  breakers(g, W, l, r, t, low);
  // Lanterns, posts and punts, far ones first.
  const things = [];
  for (const o of W.lanterns) if (o.x > l - 120 && o.x < r + 120) things.push([o.z, () => floatLantern(g, o, t, low)]);
  for (const p of W.posts) {
    if (p.x < l - 100 || p.x > r + 100) continue;
    things.push([p.z, () => post(g, p, t, low)]);
    if (p.punt) things.push([p.punt.z, () => punt(g, p, t)]);
  }
  things.sort((a, b) => b[0] - a[0]);
  for (const [, draw] of things) draw();
}

// The canals' water takes the swells in at their mouths, weaker the further back they run (townground.js draws it on the canal's top).
export function canalSwells(g, c, t, vx, prj) {
  for (let i = 0; i < SWELLS; i++) {
    const { p, c: round } = swellAt(i, t);
    // A crest that reached the quay goes on into the canal for the first part of the next round.
    const u = p * 4;
    if (u > 1) continue;
    const z = -DZ + u * 2 * DZ;
    const a = 1 - u;
    for (let x = c.a + 6; x < c.b - 6; x += 8) {
      const h = carry(x, i, round - 1);
      if (h < 0.15) continue;
      const [px, py] = prj(x, LAVA_Y - h * 2 * a, z);
      g.fillStyle = `rgba(160,180,212,${(0.5 * h * a).toFixed(3)})`;
      g.fillRect(px, py, 6, 1);
    }
  }
  // Ripples drifting back and the light on them.
  for (let k = 0; k < 6; k++) {
    const z = -DZ + frac(t / 4000 + k / 6) * 2 * DZ;
    const x = c.a + 20 + hash(k, c.a) * (c.b - c.a - 60) + Math.sin(t * 0.001 + k) * 8;
    const [px, py] = prj(x, LAVA_Y, z);
    g.fillStyle = `rgba(200,214,236,${(0.22 * (1 - Math.abs(z) / (2 * DZ))).toFixed(3)})`;
    g.fillRect(px, py, 14 + hash(k, 3) * 20, 0.9);
  }
}
