// The War Room's glass going up (Area 1's roof, climb.js's boom; Dec 15, Adrian: "make it a real good explosion", the sign fall gone,
// an object flying at us into the cut to Vic). Looks only, every function stateless: give it the ms since the boom on the film's world
// clock (slowed with it) and it draws that moment. Flat painted like rocket.js's fire: the fireball is unions of circles in five tones
// (smoke, red, orange, yellow, a white core early), hot tones shrinking as it cools to show the smoke under them; no glow "suns", no
// gradient made per frame (paint.js `light` is its cached sprite). drawShard is one of its glass pieces flying at
// the lens, drawGlint its flare: the climb ends on its white, lastcall.js's dinner opens on the wine glass's glint in the same spot.
// Every look and number mine, unseen by Adrian.
import { light } from './paint.js';
import { drawFire } from './rocket.js';

const TAU = Math.PI * 2;
const INK = '#0b0b0e';
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (u) => u * u * (3 - 2 * u);
const hash = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// ---------- The fireball ----------
// One mass: a cauliflower cap (lobes round its rim, one big filler in its middle) rolling up off the mouth on a short stem, with a sheet
// of fire along the deck for its first second. Each hotter tone is the same mass shrunk toward its hot base, so the tones nest as one
// shape (shrinking each lobe about its own middle gave every lobe its own rings: polka dots).
function mass(x, y, e, seed) {
  const grow = 1 - Math.exp(-e / 140);
  const R = 62 * grow + e * 0.007;
  const rise = 64 * (1 - Math.exp(-e / 450)) + e * 0.02;
  const cy = y - 16 - rise;
  const L = [[x, cy, R * 0.78]];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + seed + (e / 1800) * (i % 2 ? 1 : -1);
    const s = Math.sin(a);
    L.push([x + Math.cos(a) * R * 0.62, cy + s * R * 0.34 - (s < 0 ? R * 0.14 : 0), R * (0.36 + 0.16 * hash(seed + i))]);
  }
  // The stem burns out from the bottom up as it cools, so the smoke lifts off as a cap (not a black ball on the mouth).
  const stem = clamp01(Math.exp(-e / 750) * 1.8);
  for (let i = 0; i < 4; i++) {
    const v = (i + 0.5) / 4;
    const k = clamp01(stem * 1.4 - (1 - v) * 0.5);
    if (k > 0.05) L.push([x + Math.sin(i * 2.1 + seed + e / 700) * 6, mix(y - 6, cy + R * 0.4, v), R * (0.36 - v * 0.06) * k]);
  }
  const skirt = 1 - span(e, 150, 750);
  return { L, R, cy, base: [x, mix(y - 8, cy, 0.35)], skirt: [x, y - 4, R * 1.7 * skirt, R * 0.26 * skirt] };
}
function blob(g, M, f, dx, dy, fill, now) {
  const [bx, by] = M.base;
  g.beginPath();
  for (let i = 0; i < M.L.length; i++) {
    const [x, y, r0] = M.L[i];
    const r = r0 * f * (1 + 0.03 * Math.sin(now / 61 + i * 1.7));
    if (r < 0.4) continue;
    const px = bx + (x - bx) * f + dx * M.R;
    const py = by + (y - by) * f + dy * M.R;
    g.moveTo(px + r, py);
    g.arc(px, py, r, 0, TAU);
  }
  const [sx, sy, rx, ry] = M.skirt;
  if (f > 0.75 && rx > 1) {
    g.moveTo(sx + rx * f, sy);
    g.ellipse(sx, sy, rx * f, ry * f, 0, 0, TAU);
  }
  g.fillStyle = fill;
  g.fill();
}
// x, y: the mouth of the hole. e: world ms since the boom.
export function drawFireball(g, x, y, e, now, seed = 1.3) {
  if (e < 0 || e > 5600) return;
  const M = mass(x, y, e, seed);
  const h = Math.exp(-e / 750);
  // The smoke it leaves, short (Adrian dislikes big smoke): dark, its top lit by the fire under it, gone by ~5.5 s.
  const smoke = clamp01((e - 120) / 300) * (1 - span(e, 2600, 5600));
  if (smoke > 0) {
    g.globalAlpha = smoke;
    blob(g, M, 1.08, 0, -0.04, '#221d1d', now);
    blob(g, M, 0.9, -0.08, -0.16, '#3b3330', now);
    if (h > 0.05) blob(g, M, 0.7, -0.1, -0.24, `rgba(130,74,44,${(0.6 * clamp01(h * 2.5)).toFixed(3)})`, now);
    g.globalAlpha = 1;
  }
  // The fire: dark red at its rim, orange, yellow, a white heart early; cooling from the inside out.
  const tones = [
    [1.0, 0.3, '#a3260f'],
    [0.82, 0.55, '#ef6418'],
    [0.6, 0.9, '#ffbd45'],
    [0.34, 1.8, '#fff0c4'],
  ];
  for (const [f, p, fill] of tones) {
    const k = f * Math.pow(h, p);
    if (k > 0.06) blob(g, M, k, 0, 0, fill, now);
  }
}

// ---------- The shock ----------
// A ring of snow blown across the deck (clipped to its band, y0..y1), and one thin ring of air off the mouth.
export function drawShock(g, x, y, y0, y1, e) {
  if (e < 0 || e > 650) return;
  const u = e / 650;
  const r = 30 + 470 * (1 - (1 - u) ** 3);
  g.save();
  g.beginPath();
  g.rect(x - 620, y0, 1240, y1 - y0);
  g.clip();
  g.strokeStyle = `rgba(236,242,252,${(0.8 * (1 - u)).toFixed(3)})`;
  g.lineWidth = 3.4 * (1 - u) + 0.6;
  g.beginPath();
  g.ellipse(x, (y0 + y1) / 2, r, (y1 - y0) * 0.5 * Math.min(1, r / 200), 0, 0, TAU);
  g.stroke();
  g.restore();
  if (e < 260) {
    const v = e / 260;
    g.strokeStyle = `rgba(255,236,210,${(0.16 * (1 - v)).toFixed(3)})`;
    g.lineWidth = 6 * (1 - v) + 0.8;
    g.beginPath();
    g.arc(x, y - 20, 20 + 240 * (1 - (1 - v) ** 2), 0, TAU);
    g.stroke();
  }
}

// ---------- Its light ----------
// The burst washing everything, then the fire's own flicker and the room's light up out of the hole. Call after the bodies.
export function drawBlastLight(g, x, y, e, now) {
  if (e < 0) return;
  light(g, '255,150,70', x, y - 50, 560, 0.85 * Math.exp(-e / 520), 300);
  light(g, '255,226,170', x, y - 40, 170, Math.exp(-e / 200), 150);
  const fl = 0.86 + 0.1 * Math.sin(now / 73) + 0.06 * Math.sin(now / 29 + 1);
  const burn = Math.min(1, e / 500);
  light(g, '255,140,60', x, y - 24, 240 * fl, 0.3 * burn, 110);
  light(g, '255,200,130', x, y - 110, 44, 0.2 * burn, 140);
}
// How strong the light off the blast is at e (0-1.3), for shadows and rims.
export const blastLit = (e) => (e < 0 ? 0 : 1.3 * Math.exp(-e / 520) + 0.3 * Math.min(1, e / 500));
// A body's long shadow thrown along the deck away from the blast (x: his feet, sx: the blast), k from blastLit.
export function drawThrownShadow(g, x, y, sx, k) {
  if (k < 0.03) return;
  const d = Math.sign(x - sx) || 1;
  const L = 30 + 150 * Math.min(1, k);
  g.fillStyle = `rgba(8,8,18,${(0.42 * Math.min(1, k)).toFixed(3)})`;
  g.beginPath();
  g.moveTo(x - 8 * d, y + 0.5);
  g.lineTo(x + 6 * d, y + 0.5);
  g.lineTo(x + d * L, y - 2.6);
  g.lineTo(x + d * (L - 8), y - 4.2);
  g.closePath();
  g.fill();
}

// ---------- What it throws ----------
// Chunks of the lantern's curb and bars on arcs, the burning ones trailing flame, landing on the deck (y0..y1) and burning out there.
const PIECES = Array.from({ length: 14 }, (_, i) => ({
  a: -Math.PI / 2 + (hash(i * 3.1) - 0.5) * 2.5,
  v: 0.3 + hash(i * 5.7) * 0.42,
  s: 2.6 + hash(i * 1.3) * 5,
  spin: (hash(i * 2.9) - 0.5) * 0.024,
  burn: hash(i * 7.3) < 0.65,
  bar: i % 3 === 0,
  lands: hash(i * 4.1),
}));
const GR = 0.0011;
export function drawDebris(g, x, y, y0, y1, e, now) {
  if (e < 0) return;
  for (let i = 0; i < PIECES.length; i++) {
    const p = PIECES[i];
    const vx = Math.cos(p.a) * p.v;
    const vy = Math.sin(p.a) * p.v - 0.08;
    const fy = mix(y0 + 2, y1 - 1, p.lands);
    const tl = (-vy + Math.sqrt(vy * vy + 2 * GR * Math.max(0, fy - y))) / GR;
    const t = Math.min(e, tl);
    const px = x + vx * t;
    const py = y + vy * t + 0.5 * GR * t * t;
    const age = e - tl;
    if (age > 3000) continue;
    if (p.burn) {
      if (age < 0) {
        // A tongue streaming back off it, and its light.
        const a = Math.atan2(vy + GR * t, vx) + Math.PI;
        const len = 7 + p.s * 1.6;
        for (const [k, fill] of [[1, '#ef6418'], [0.6, '#ffcf6a']]) {
          g.fillStyle = fill;
          g.beginPath();
          g.moveTo(px + Math.cos(a + 1.6) * p.s * 0.5 * k, py + Math.sin(a + 1.6) * p.s * 0.5 * k);
          g.lineTo(px + Math.cos(a + Math.sin(now / 40 + i) * 0.15) * len * k, py + Math.sin(a) * len * k);
          g.lineTo(px + Math.cos(a - 1.6) * p.s * 0.5 * k, py + Math.sin(a - 1.6) * p.s * 0.5 * k);
          g.closePath();
          g.fill();
        }
        light(g, '255,150,60', px, py, 16 + p.s * 2, 0.3);
      } else {
        // Burning out where it lies: one small tongue, shrinking.
        const k = 1 - age / 3000;
        const h = (5 + p.s * 1.4) * k * (0.8 + 0.2 * Math.sin(now / 55 + i * 2));
        for (const [f, fill] of [[1, '#e2551a'], [0.55, '#ffcf6a']]) {
          g.fillStyle = fill;
          g.beginPath();
          g.moveTo(px - p.s * 0.6 * f, py);
          g.quadraticCurveTo(px - p.s * 0.4 * f, py - h * 0.6 * f, px + Math.sin(now / 90 + i) * 1.5, py - h * f);
          g.quadraticCurveTo(px + p.s * 0.4 * f, py - h * 0.5 * f, px + p.s * 0.6 * f, py);
          g.closePath();
          g.fill();
        }
        light(g, '255,150,60', px, py - 4, 14 + p.s * 2, 0.28 * k);
      }
    }
    g.save();
    g.translate(px, py - (age >= 0 ? p.s * 0.2 : 0));
    g.rotate(p.spin * t);
    g.globalAlpha = age > 2600 ? 1 - (age - 2600) / 400 : 1;
    g.beginPath();
    if (p.bar) g.rect(-p.s * 1.3, -0.9, p.s * 2.6, 1.8);
    else {
      g.moveTo(-p.s * 0.5, -p.s * 0.3);
      g.lineTo(p.s * 0.45, -p.s * 0.4);
      g.lineTo(p.s * 0.55, p.s * 0.25);
      g.lineTo(-p.s * 0.3, p.s * 0.35);
      g.closePath();
    }
    g.fillStyle = p.bar ? '#2a2e34' : '#3a3230';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.7;
    g.stroke();
    g.restore();
    g.globalAlpha = 1;
  }
}
// Embers going up off the fire for the rest of it.
export function drawEmbers(g, x, y, e, now) {
  if (e < 0) return;
  for (let i = 0; i < 36; i++) {
    const born = hash(i * 9.1) * 3400;
    const life = 1400 + hash(i * 2.3) * 1500;
    const age = e - born;
    if (age < 0 || age > life) continue;
    const u = age / life;
    const ex = x + (hash(i * 3.7) - 0.5) * 70 + Math.sin(age / 300 + i) * 8 + age * 0.012;
    const ey = y - 16 - age * (0.035 + hash(i * 6.1) * 0.05);
    const a = Math.sin(Math.PI * u) * (0.6 + 0.4 * Math.sin(now / 50 + i * 3));
    if (a <= 0.02) continue;
    g.fillStyle = `rgba(255,${170 + (i % 3) * 25},80,${a.toFixed(3)})`;
    g.fillRect(ex - 0.7, ey - 0.7, 1.4, 1.4);
  }
}
// The fire left in the mouth: two patches at the curb's ends and one in the middle, catching one after another.
export function drawHoleFire(g, x, y, e, now) {
  if (e < 0) return;
  drawFire(g, x - 30, y, e, now, 11, 18, 1.1);
  drawFire(g, x + 4, y + 1, e - 120, now, 23, 26, 1.5);
  drawFire(g, x + 32, y, e - 260, now, 37, 16, 1);
}

// ---------- The shard at the lens (Dec 15, Adrian: "those flying parts of the glass, one of those should fly at us"; his pick of three:
// the glint match cut) ----------
// One piece of the lantern's glass out of the burst itself, tumbling at the camera in the slow motion: u 0-1 from `from` (the burst, in
// the view's pixels) to `to` (where it reaches the lens), growing as it comes (1/distance). Glass, so the fire shows through it; its lit
// edge catches the fireball. Draw in the view's space (K.world) before the post. Returns where its bright corner is, for the glint.
const SHARD = [[-30, -46], [8, -40], [36, 18], [12, 44], [-22, 30]];
export function drawShard(g, view, u, from, to, now) {
  if (u <= 0) return null;
  // Its distance falls away exponentially (1 at the burst, 0.008 at the lens): it leaves the size of the other bits and grows steadily.
  const d = Math.pow(0.008, Math.pow(Math.min(u, 1), 1.2));
  const s = (Math.hypot(view.w, view.h) * 0.00012) / d;
  const x = to[0] + (from[0] - to[0]) * d;
  const y = to[1] + (from[1] - to[1]) * d;
  const r = 0.6 + u * 4.2;
  const flip = mix(0.25 + 0.75 * Math.abs(Math.cos(u * 6.5)), 1, ease(span(u, 0.7, 1)));
  g.save();
  g.translate(x, y);
  g.rotate(r);
  g.scale(s * flip, s);
  const path = () => {
    g.beginPath();
    SHARD.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
  };
  path();
  g.fillStyle = 'rgba(190,214,240,.28)';
  g.fill();
  g.save();
  path();
  g.clip();
  // The fire caught in it: a warm band across, and the far side darker.
  g.fillStyle = 'rgba(255,170,80,.3)';
  g.beginPath();
  g.moveTo(-40, -10);
  g.lineTo(40, -30);
  g.lineTo(40, 2);
  g.lineTo(-40, 22);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(20,24,40,.18)';
  g.beginPath();
  g.moveTo(-40, 26);
  g.lineTo(40, 8);
  g.lineTo(40, 60);
  g.lineTo(-40, 60);
  g.closePath();
  g.fill();
  g.restore();
  path();
  g.strokeStyle = 'rgba(11,11,14,.7)';
  g.lineWidth = 1.6;
  g.lineJoin = 'round';
  g.stroke();
  // Its lit edges.
  g.strokeStyle = 'rgba(255,236,200,.9)';
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(SHARD[0][0] + 2, SHARD[0][1] + 3);
  g.lineTo(SHARD[1][0] - 1, SHARD[1][1] + 3);
  g.lineTo(SHARD[2][0] - 3, SHARD[2][1]);
  g.stroke();
  g.restore();
  // Where its bright corner is, in the view's units.
  const cx = SHARD[1][0] * s * flip;
  const cy = SHARD[1][1] * s;
  return [x + cx * Math.cos(r) - cy * Math.sin(r), y + cx * Math.sin(r) + cy * Math.cos(r)];
}
// The glint: a star of light on a point of glass (view units), k 0-1, and the warm-white wash over the frame (wash 0-1).
export function drawGlint(g, view, at, k, wash, now) {
  if (k > 0.01) {
    const R = Math.hypot(view.w, view.h);
    const [x, y] = at;
    light(g, '255,226,170', x, y, R * 0.3 * k, 0.9 * k);
    light(g, '255,250,235', x, y, R * 0.06 * k, k);
    const op = g.globalCompositeOperation;
    g.globalCompositeOperation = 'lighter';
    const turn = now / 2400;
    for (let i = 0; i < 4; i++) {
      const a = turn + (i * Math.PI) / 2 + (i % 2 ? 0.08 : 0);
      const len = R * (i % 2 ? 0.28 : 0.42) * k;
      const w = R * 0.006 * (0.5 + k);
      for (const [f, al] of [[1, 0.35], [0.45, 0.7]]) {
        g.fillStyle = `rgba(255,240,215,${(al * k).toFixed(3)})`;
        g.beginPath();
        g.moveTo(x + Math.cos(a) * len * f, y + Math.sin(a) * len * f);
        g.lineTo(x + Math.cos(a + Math.PI / 2) * w * f, y + Math.sin(a + Math.PI / 2) * w * f);
        g.lineTo(x - Math.cos(a) * len * f, y - Math.sin(a) * len * f);
        g.lineTo(x - Math.cos(a + Math.PI / 2) * w * f, y - Math.sin(a + Math.PI / 2) * w * f);
        g.closePath();
        g.fill();
      }
    }
    g.globalCompositeOperation = op;
  }
  if (wash > 0.004) {
    g.fillStyle = `rgba(255,244,226,${Math.min(1, wash).toFixed(3)})`;
    g.fillRect(view.l - 20, view.t - 20, view.w + 40, view.h + 40);
  }
}
// Where the glint sits in the frame (fractions of the view), the same for both films so the cut matches.
export const GLINT_AT = [0.57, 0.42];
