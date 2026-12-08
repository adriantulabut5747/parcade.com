// The Boss's man's rockets (Nov 30, Adrian: "realistic: smokes, fogs, fires, lighting"): the rocket in flight, its smoke trail, the blast
// where it lands and the fire it leaves. Stateless: everything comes from ms since launch or since the hit, so "The Rocket" (brutefilm.js)
// and the run after it (snow.js, campaign.js `blast`) draw the same thing from their own clocks. Glows are paint.js's cached sprites, so
// nothing makes a gradient per frame; no filter, no shadowBlur. Every look and number mine, unseen.
import { glow, light } from './paint.js';

const TAU = Math.PI * 2;
// A fixed 0-1 for n (no state, no Math.random: the same frame draws the same smoke).
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// ---------- The rocket ----------
function shape(g, fill, pts, w = 0.8) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = '#0b0b0e';
  g.lineWidth = w;
  g.lineJoin = 'round';
  g.stroke();
}
// At (x, y), pointing along a. The motor's flame, long and flickering, and the light it throws; a steel motor tube lit along its top; four
// fins (the near pair flat, the far one edge-on); the olive warhead with its fuse cap and the gold band of the Boss's men.
export function drawRocket(g, x, y, a, now) {
  const f = 0.82 + 0.12 * Math.sin(now / 13) + 0.06 * Math.sin(now / 5.3);
  light(g, '255,170,80', x - Math.cos(a) * 16, y - Math.sin(a) * 16, 70 * f, 0.5);
  g.save();
  g.translate(x, y);
  g.rotate(a);
  // The exhaust: a long orange plume, a yellow cone in it, a white-hot throat.
  glow(g, '255,120,40', -30, 0, 26 * f, 0.55, 5 * f);
  glow(g, '255,200,90', -21, 0, 13 * f, 0.9, 3.4);
  glow(g, '255,252,232', -15, 0, 5.5, 1, 2.4);
  // Fins: the far one edge-on behind the tube, the near pair swept back.
  shape(g, '#2b2e33', [[-12, -0.6], [-17, -1], [-17, 1], [-12, 0.6]], 0.6);
  for (const s of [-1, 1]) shape(g, s < 0 ? '#3d4148' : '#2a2d33', [[-9, s * 1.4], [-15.5, s * 6], [-17, s * 6], [-14, s * 1.4]], 0.6);
  // The motor: dark steel, lit along its top, a shadow along its belly, the nozzle ring.
  shape(g, '#3a3e45', [[-14, -1.8], [-2, -1.8], [-2, 1.8], [-14, 1.8]], 0.7);
  g.fillStyle = 'rgba(214,222,236,.55)';
  g.fillRect(-13, -1.4, 10, 0.7);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(-13, 0.8, 10, 0.8);
  shape(g, '#1c1e22', [[-15.4, -2.2], [-14, -2.2], [-14, 2.2], [-15.4, 2.2]], 0.5);
  // The warhead: an olive ogive, darker on its belly, a highlight along its shoulder, the band, the fuse.
  g.beginPath();
  g.moveTo(-2.5, -3.6);
  g.quadraticCurveTo(4, -4.6, 8.5, -1.7);
  g.lineTo(11, -0.8);
  g.lineTo(11, 0.8);
  g.lineTo(8.5, 1.7);
  g.quadraticCurveTo(4, 4.6, -2.5, 3.6);
  g.closePath();
  g.fillStyle = '#556040';
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = 'rgba(10,14,6,.4)';
  g.fillRect(-3, 0.9, 15, 4);
  g.fillStyle = 'rgba(236,240,200,.4)';
  g.fillRect(-1, -3.2, 8, 1);
  g.fillStyle = '#c9a24a';
  g.fillRect(1, -5, 1.5, 10);
  g.restore();
  g.strokeStyle = '#0b0b0e';
  g.lineWidth = 0.9;
  g.stroke();
  shape(g, '#9aa1ab', [[11, -0.9], [13.6, -0.4], [13.6, 0.4], [11, 0.9]], 0.5);
  g.restore();
}

// ---------- The trail ----------
// path(ms) -> [x, y]: where the rocket was ms after launch. t: ms since launch now. end: when it stopped leaving smoke (the hit). Puffs
// left every ~22 ms: lit orange off the motor, then grey-white, swelling, rising a little, thinning out over LIFE.
export const TRAIL_LIFE = 2600;
const TRAIL_STEP = 22;
export function drawTrail(g, path, t, end = Infinity) {
  const to = Math.min(t, end);
  for (let tb = Math.max(0, Math.ceil((t - TRAIL_LIFE) / TRAIL_STEP) * TRAIL_STEP); tb <= to; tb += TRAIL_STEP) {
    const age = t - tb;
    const u = age / TRAIL_LIFE;
    const [px, py] = path(tb);
    const j = hash(tb);
    const r = 3.5 + age * 0.011 + j * 3;
    const x = px + (j - 0.5) * age * 0.01;
    const y = py - age * 0.007 - hash(tb + 1) * age * 0.006;
    const a = (1 - u) ** 1.6;
    if (age < 140) glow(g, '255,176,96', x, y, r + 4, 0.7 * (1 - age / 140));
    glow(g, age < 600 ? '214,216,222' : '150,152,160', x, y, r * 1.5, 0.5 * a);
    glow(g, '238,240,244', x - r * 0.2, y - r * 0.25, r * 0.8, 0.3 * a);
  }
}

// ---------- The blast ----------
// At (x, y), y the ground it hits. ms since the hit; seed: a number of its own. A white flash and the light it throws round the place; a
// fireball of lobes going white, gold, orange, then dark; the shock ring across the snow; rock and snow thrown up and falling back; sparks;
// then the smoke column rising and spreading, lit from under while it still burns, and snow powder hanging low as fog.
export const BLAST_MS = 9000;
export function drawBlast(g, x, y, ms, seed = 0, k = 1) {
  if (ms < 0 || ms > BLAST_MS) return;
  const e = ms / 1000;
  // The flash and the light on everything round it.
  if (ms < 160) light(g, '255,250,236', x, y - 20 * k, 220 * k, 1 - ms / 160);
  light(g, '255,160,70', x, y - 10 * k, 260 * k, 0.75 * Math.exp(-ms / 420) * (0.9 + 0.1 * Math.sin(ms / 23)));
  // The shock ring, flat on the snow.
  if (ms < 320) {
    const u = ms / 320;
    g.save();
    g.globalAlpha = (1 - u) * 0.7;
    g.strokeStyle = '#f4f7fc';
    g.lineWidth = 4 * (1 - u) + 1;
    g.beginPath();
    g.ellipse(x, y - 2, (24 + 200 * u) * k, (6 + 30 * u) * k, 0, 0, TAU);
    g.stroke();
    g.restore();
  }
  // Snow powder kicked up, hanging low and spreading: the fog.
  const fog = Math.min(1, e * 4) * clamp01(1 - (e - 2) / 5);
  glow(g, '206,214,230', x, y - 8 * k, (70 + 180 * (1 - Math.exp(-e * 0.9))) * k, 0.55 * fog, (22 + 24 * (1 - Math.exp(-e))) * k);
  // The smoke column: puffs born over the first ~0.7 s, rising and spreading, lit orange from under early on.
  for (let i = 0; i < 10; i++) {
    const born = 60 + i * 70;
    const age = (ms - born) / 1000;
    if (age < 0) continue;
    const h1 = hash(seed + i * 7.1);
    const h2 = hash(seed + i * 3.7 + 1);
    const rise = (40 + 120 * h1) * (1 - Math.exp(-age * 1.1)) + age * (14 + 10 * h2);
    const px = x + (h2 - 0.5) * 50 * k + age * 9 * (h1 - 0.35);
    const py = y - (14 + rise) * k;
    const r = (16 + 14 * h1 + age * 13) * k;
    const a = Math.min(1, age * 3) * clamp01(1 - (age - 2.5) / 5);
    glow(g, '46,44,50', px, py, r * 1.25, 0.62 * a);
    glow(g, '96,94,102', px - r * 0.25, py - r * 0.3, r * 0.75, 0.32 * a);
    if (age < 1.6) glow(g, '255,130,50', px, py + r * 0.35, r * 0.9, 0.45 * (1 - age / 1.6) * a);
  }
  // The fireball: lobes swelling out and up, white to gold to orange to a dark red, then gone into the smoke.
  if (ms < 1300) {
    const u = ms / 1300;
    for (let i = 0; i < 7; i++) {
      const ang = -Math.PI / 2 + (hash(seed + i) - 0.5) * 2.6;
      const d = (14 + 46 * hash(seed + i + 9)) * (1 - Math.exp(-ms / 160)) * k;
      const lx = x + Math.cos(ang) * d;
      const ly = y - 12 * k + Math.sin(ang) * d * 0.8 - u * 40 * k;
      const r = (22 + 20 * hash(seed + i + 4)) * (0.6 + 0.6 * Math.sqrt(u)) * k;
      const a = (1 - u) ** 1.3;
      glow(g, '150,52,24', lx, ly, r * 1.35, 0.7 * a * Math.min(1, u * 3));
      glow(g, '255,136,40', lx, ly, r, 0.95 * a);
      glow(g, '255,214,120', lx, ly + r * 0.1, r * 0.62, a * (1 - u));
      if (u < 0.35) glow(g, '255,252,236', lx, ly, r * 0.38, 1 - u / 0.35);
    }
  }
  // Rock and snow thrown up, falling back past the edge; sparks streaking out and dying.
  if (e < 2) {
    g.save();
    for (let i = 0; i < 22; i++) {
      const h1 = hash(seed + i * 1.3 + 40);
      const h2 = hash(seed + i * 2.9 + 41);
      const vx = (h1 - 0.5) * 520 * k;
      const vy = -(260 + 420 * h2) * k;
      const px = x + vx * e;
      const py = y - 8 + vy * e + 0.5 * 980 * e * e;
      const s = (1.6 + 3.4 * hash(seed + i + 77)) * k;
      g.globalAlpha = clamp01(1 - (e - 1.4) / 0.6);
      g.fillStyle = i % 3 === 0 ? '#eef3fb' : i % 3 === 1 ? '#3a4459' : '#262d40';
      g.beginPath();
      const rot = e * (6 + 10 * h1);
      for (let c = 0; c < 4; c++) {
        const aa = rot + c * (TAU / 4) + h2;
        g.lineTo(px + Math.cos(aa) * s * (c % 2 ? 0.7 : 1), py + Math.sin(aa) * s * (c % 2 ? 0.7 : 1));
      }
      g.fill();
    }
    g.globalCompositeOperation = 'lighter';
    if (e < 1) for (let i = 0; i < 18; i++) {
      const ang = -Math.PI / 2 + (hash(seed + i * 5.3 + 90) - 0.5) * 3;
      const v = (200 + 360 * hash(seed + i + 91)) * k;
      const px = x + Math.cos(ang) * v * e;
      const py = y - 10 + Math.sin(ang) * v * e + 0.5 * 700 * e * e;
      const vxx = Math.cos(ang) * v;
      const vyy = Math.sin(ang) * v + 700 * e;
      g.globalAlpha = 1 - e;
      g.strokeStyle = i % 2 ? '#ffd35c' : '#fff1c4';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px - vxx * 0.025, py - vyy * 0.025);
      g.stroke();
    }
    g.restore();
  }
}

// ---------- The fire it leaves ----------
// Burning at (x, y) on the floor's walking line, ms since the hit: it catches at once, burns hard ~14 s, dies down by 20 s, smoulders to
// FIRE_MS (Nov 30, Adrian: longer, more of them). s: the flames' height, w: how wide the patch is.
// Tongues of flame (flat fills, three tones), the light they throw on the snow, soot round the edge, smoke curling off.
export const FIRE_MS = 28000;
export function drawFire(g, x, y, ms, now, seed = 0, w = 26, s = 1) {
  if (ms < 0 || ms > FIRE_MS) return;
  const e = ms / 1000;
  const k = Math.min(1, e * 4) * clamp01(1 - (e - 14) / 6);
  const flick = 0.85 + 0.1 * Math.sin(now / 70 + seed) + 0.05 * Math.sin(now / 23 + seed * 2);
  // Soot on the snow round the edge.
  glow(g, '22,18,16', x, y - 1, w * 1.6, 0.6 * Math.min(1, e * 5), 4);
  if (k > 0) light(g, '255,150,60', x, y - 14, 90 * flick, 0.55 * k);
  // Smoke curling off, darker while it burns hard, thin once it smoulders.
  for (let i = 0; i < 5; i++) {
    const per = 2200 + 400 * hash(seed + i);
    const age = ((now + i * 530 + seed * 97) % per) / per;
    const a = (k * 0.4 + 0.12 * clamp01(1 - (e - 20) / 8)) * Math.sin(Math.PI * age);
    const px = x + (hash(seed + i + 3) - 0.5) * w + age * 26;
    glow(g, '58,56,62', px, y - 20 - age * 110, 8 + age * 26, a);
  }
  if (k <= 0) {
    // Embers.
    glow(g, '255,110,40', x, y - 2, w * 0.7, 0.4 * clamp01(1 - (e - 20) / 8) * flick, 3);
    return;
  }
  const tongue = (bx, h, hw, sway, fill) => {
    g.beginPath();
    g.moveTo(bx - hw, y);
    g.quadraticCurveTo(bx - hw * 0.9, y - h * 0.5, bx + sway, y - h);
    g.quadraticCurveTo(bx + hw * 0.9, y - h * 0.45, bx + hw, y);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  };
  for (let i = 0; i < 6; i++) {
    const bx = x + (hash(seed + i * 1.7) - 0.5) * w;
    const ph = now / (80 + 40 * hash(seed + i + 5)) + i * 1.9;
    const h = (12 + 20 * hash(seed + i + 6)) * s * k * (0.75 + 0.25 * Math.sin(ph));
    const sway = Math.sin(ph * 0.7) * 3 + 2;
    const hw = 4 + 3 * hash(seed + i + 8);
    g.globalAlpha = 0.85;
    tongue(bx, h, hw, sway, '#d8461a');
    g.globalAlpha = 0.95;
    tongue(bx, h * 0.72, hw * 0.7, sway * 0.8, '#ff9a2e');
    tongue(bx, h * 0.42, hw * 0.42, sway * 0.5, '#fff0b0');
  }
  g.globalAlpha = 1;
}
