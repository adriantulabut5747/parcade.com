// William's shield (Area 2's, climb.js `drawShield`; Area 4's, raid.js), as one drawer any film can plant: the puck lands, three claws
// bite, the shell opens on its gold core, the mast goes up in four, the ribs swing up into the lens's line, the rim is drawn and the
// lens fills with hex cells; a pulse when it's whole; a round off it lights a ring of cells. Ported from raid.js's (Nov 22) with the
// lens able to face either way. raid.js keeps its own copy (shortcut: two copies; point raid.js here next time it's touched).
import { INK, ink } from './paint.js';
import { TAU, clamp01, ease, glow, line, mix, oval, span } from './film.js';

const PI = Math.PI;
const backOut = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
const addGlow = (g, rgb, x, y, r, a, ry = r) => {
  g.globalCompositeOperation = 'lighter';
  glow(g, rgb, x, y, r, a, ry);
  g.globalCompositeOperation = 'source-over';
};
// How long it takes from the puck landing to whole.
export const SHIELD_OPEN = 1400;

// The puck itself, at (x, y), turned `flip` in the air; lights, shell and core 0-1.
export function drawPuck(g, x, y, flip, lights = 0, shell = 0, core = 0, clock = 0) {
  const c = Math.cos(flip);
  const th = 1.6;
  g.save();
  g.translate(x, y);
  ink(g, '#6a5230', () => g.ellipse(0, th / 2, 7.4, Math.max(0.6, Math.abs(c) * 2.8) + th * Math.abs(Math.sin(flip)), 0, 0, TAU), 0.9);
  ink(g, '#b08a4a', () => g.ellipse(0, 0, 7.4, Math.max(0.5, Math.abs(c) * 2.8), 0, 0, TAU), 0.8);
  g.fillStyle = '#3a2a16';
  g.fillRect(-6.4, -0.3, 12.8, 0.6);
  for (const dx of [-5, -2.5, 2.5, 5]) oval(g, '#e8c878', dx, -Math.abs(c) * 1.2, 0.35, 0.3);
  for (let k = 0; k < 3; k++) {
    const on = lights > k / 3 + 0.05;
    const lx = -4 + k * 4;
    oval(g, on ? '#fff0c0' : '#4a3a20', lx, 1.2, 0.8, 0.5);
    if (on) addGlow(g, '255,226,150', lx, 1.2, 4, 0.6 + 0.3 * Math.sin(clock / 90 + k));
  }
  if (shell > 0) {
    addGlow(g, '255,214,140', 0, -2, 6 + core * 10, 0.5 + 0.5 * core);
    oval(g, '#fff4d0', 0, -1.6, 1.6 + core, 1.1 + core * 0.6);
    for (const d of [-1, 1]) {
      g.save();
      g.translate(d * 6.6, -0.6);
      g.rotate(-d * shell * 1.9);
      ink(g, '#b08a4a', () => g.ellipse(-d * 3.4, 0, 3.4, 1.4, 0, PI, TAU), 0.7);
      g.restore();
    }
  }
  g.restore();
}

// The shield planted at x on floor line z, h tall, its lens facing `face` (1 right, -1 left). tl: ms since the puck landed. fold 0-1:
// folding back down. hit: [x, y] in the world where the last round struck, ping 1 → 0 after it.
export function drawShield(g, { x, z, h = 70, face = 1, tl, fold = 0, hit = null, ping = 0, clock = 0 }) {
  if (tl < 0) return;
  g.save();
  g.translate(x, 0);
  g.scale(face, 1);
  const Z = z;
  const lensX = (y) => 15 * Math.sin(PI * clamp01((Z - y) / h));
  const H = hit ? [(hit[0] - x) * face, hit[1]] : null;
  if (tl < 500) for (let k = 0; k < 5; k++) glow(g, '220,226,240', 10 + k * 4 - tl * 0.01, Z - 2 - tl * 0.008 * (k % 3), 4 + tl * 0.012, 0.3 * (1 - tl / 500));
  const lights = clamp01((tl - 80) / 180) * (1 - fold);
  const claws = ease(span(tl, 220, 340)) * (1 - fold);
  const shell = ease(span(tl, 360, 640)) * (1 - fold);
  const core = 0.5 + 0.5 * Math.sin(clock / 120);
  for (const d of [-1, 0, 1]) {
    if (!claws) break;
    const tip = [d * (6 + claws * 5), Z + 0.2];
    line(g, INK, 2, [[d * 4, Z - 1.6], [d * (5 + claws * 3), Z - 1.6], tip]);
    line(g, '#8a6a3a', 1, [[d * 4, Z - 1.6], [d * (5 + claws * 3), Z - 1.6], tip]);
    if (tl > 340 && tl < 460) addGlow(g, '255,220,150', tip[0], tip[1], 5, 1 - (tl - 340) / 120);
  }
  // The mast: four sections, each sliding up with a little overshoot and locking with a flash.
  const SEG = h / 4;
  let top = Z - 3;
  for (let k = 0; k < 4; k++) {
    const m = backOut(span(tl, 420 + k * 90, 420 + (k + 1) * 90)) * (1 - fold);
    if (m <= 0) break;
    const y0 = top;
    top -= SEG * m;
    ink(g, k % 2 ? '#7a5e36' : '#6a5230', () => g.rect(-1.8 + k * 0.3, top, 3.6 - k * 0.6, y0 - top + 0.6), 0.6);
    const lock = 420 + (k + 1) * 90;
    if (tl > lock && tl < lock + 120) {
      addGlow(g, '255,236,190', 0, top, 7, 1 - (tl - lock) / 120);
      g.fillStyle = '#fff4d0';
      g.fillRect(-3, top - 0.4, 6, 0.8);
    }
  }
  // The ribs: lying flat toward the lens's side, then swinging up one after another into its line.
  for (let k = 0; k < 6; k++) {
    const y = Z - (h * (k + 1)) / 6;
    const P = [lensX(y), y];
    const L = Math.hypot(P[0], P[1] - (Z - 3));
    const end = Math.atan2(P[1] - (Z - 3), P[0]);
    const u = backOut(span(tl, 700 + k * 45, 700 + k * 45 + 200));
    if (u <= 0 || fold >= 1) continue;
    const a = mix(0, end, u * (1 - fold));
    const tip = [Math.cos(a) * L, Z - 3 + Math.sin(a) * L];
    line(g, INK, 1.8, [[0, Z - 3], tip]);
    line(g, '#b08a4a', 0.8, [[0, Z - 3], tip]);
    oval(g, '#fff0c0', tip[0], tip[1], 0.9, 0.9);
  }
  const rim = clamp01((tl - 1000) / 250) * (1 - fold);
  const fill = clamp01((tl - 1100) / 300) * (1 - fold);
  const n = 24;
  const lens = [];
  for (let k = 0; k <= n; k++) {
    const y = Z - (k / n) * h;
    lens.push([lensX(y), y]);
  }
  if (fill > 0) {
    g.save();
    g.beginPath();
    lens.forEach(([lx, y], k) => (k ? g.lineTo(lx, y) : g.moveTo(lx, y)));
    for (let k = n; k >= 0; k--) g.lineTo(-3 + 4 * Math.sin((PI * k) / n), lens[k][1]);
    g.closePath();
    g.globalAlpha = Math.min(1, fill * 1.2);
    g.fillStyle = 'rgba(255,226,160,.16)';
    g.fill();
    g.clip();
    const lit = Z - h * fill;
    const rows = Math.ceil(h / 6);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < 4; col++) {
        const cx = -4 + col * 6 + (row % 2) * 3;
        const cy = Z - 3 - row * 6;
        if (cy < lit) continue;
        const fresh = clamp01(1 - (cy - lit) / 14);
        const near = ping > 0 && H ? clamp01(1 - Math.hypot(cx - H[0], cy - H[1]) / (8 + 26 * (1 - ping))) * ping : 0;
        const pulse = 0.18 + 0.12 * Math.sin(clock / 260 + row * 0.7 + col) + fresh * 0.6 + near;
        g.strokeStyle = `rgba(255,236,190,${Math.min(1, pulse).toFixed(2)})`;
        g.lineWidth = 0.5 + fresh * 0.6 + near;
        g.beginPath();
        for (let q = 0; q < 6; q++) {
          const a = (q / 6) * TAU + PI / 6;
          g.lineTo(cx + Math.cos(a) * 3.2, cy + Math.sin(a) * 3.2);
        }
        g.closePath();
        g.stroke();
      }
    }
    if (fill < 1) {
      g.fillStyle = 'rgba(255,250,230,.6)';
      g.fillRect(-10, lit - 1, 40, 2);
    }
    const sh = ((clock / 1400) % 1) * (h + 30);
    g.fillStyle = 'rgba(255,250,230,.18)';
    g.fillRect(-10, Z - sh, 40, 6);
    g.restore();
    g.globalAlpha = 1;
    addGlow(g, '255,220,160', 8, Z - h / 2, 40, 0.22 * fill, h * 0.7);
  }
  if (rim > 0) {
    const m = Math.max(1, Math.round(n * rim));
    line(g, 'rgba(255,240,200,.95)', 1.4, lens.slice(0, m + 1));
    line(g, 'rgba(201,162,74,.9)', 0.6, lens.slice(0, m + 1).map(([lx, y]) => [lx - 1.4, y]));
    const tip = lens[m];
    if (rim < 1) addGlow(g, '255,236,190', tip[0], tip[1], 10, 0.9);
  }
  const done = tl - SHIELD_OPEN;
  if (done > 0 && done < 600 && fold === 0) {
    const e = done / 600;
    addGlow(g, '255,240,210', 8, Z - h / 2, 50 + e * 34, 0.7 * (1 - e), h * 0.8);
    g.strokeStyle = `rgba(255,240,210,${(0.7 * (1 - e)).toFixed(2)})`;
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(8, Z - h / 2, 12 + e * 34, h * 0.55 + e * 26, 0, 0, TAU);
    g.stroke();
  }
  if (ping > 0 && H) {
    addGlow(g, '255,244,214', H[0], H[1], 10 + 16 * (1 - ping), ping);
    g.strokeStyle = `rgba(255,240,210,${(0.8 * ping).toFixed(2)})`;
    g.lineWidth = 0.8;
    g.beginPath();
    g.ellipse(H[0] - 1, H[1], 2 + 6 * (1 - ping), 4 + 14 * (1 - ping), 0, 0, TAU);
    g.stroke();
  }
  drawPuck(g, 0, Z - 2.6, 0, lights, shell, core, clock);
  g.restore();
}

// Where a round strikes the lens at height y (world), for a shield at x facing `face`.
export const lensAt = (x, z, h, face, y) => [x + face * (15 * Math.sin(PI * clamp01((z - y) / h)) + 1), y];
