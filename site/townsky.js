// Lantern Row's sky and far town (Dec 17, the whole-road revamp; mine, unseen by Adrian). One sky for the whole road, where there were
// three (the long still behind the road, a flat dark block over its top, the roofs' ranges) and a grey disc with rings round it:
//  - the dome: navy overhead down to a paler blue haze where the town's lights lift the dark, a faint river of stars across it, baked pixel
//    by pixel and dithered so a dark gradient never bands;
//  - the moon: its seas, its shaded limb, and a glow that fades without an edge;
//  - cloud banks lit along the moon's side, sliding slowly;
//  - two ranges of hills, forest along the near one's back, the castle on its hill (it crosses the screen as you walk the road);
//  - the far town in two rows, the farther one paler in the haze, every house its own sprite on a list (the old tiles cut houses in half
//    at their edges: the dark boxes by the fire tower), thinning out before the valley stair, warm haze lying in its streets.
// All baked once; a frame is about 35 stamps.
import { sprite, stamp } from './heroes.js';
import { canvas, seeded } from './paint.js';
import { cloudPine, tuft } from './towntrees.js';

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const hash = (n, k = 0) => {
  const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const vf = (g, y0, y1, ...c) => {
  const f = g.createLinearGradient(0, y0, 0, y1);
  c.forEach((v, i) => f.addColorStop(i / (c.length - 1), v));
  return f;
};

// ---------- The dome ----------
const DOME_W = 900;
const DOME_H = 520;
let dome = null;
// Smooth value noise, for the star river's thickness only.
const noise = (x, y) => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const s = (u) => u * u * (3 - 2 * u);
  const [u, v] = [s(x - i), s(y - j)];
  const at = (a, b) => hash(a + b * 57.3, 3);
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
};
function domeCanvas() {
  if (dome) return dome;
  dome = canvas(DOME_W, DOME_H);
  const g = dome.getContext('2d');
  const img = g.createImageData(DOME_W, DOME_H);
  const d = img.data;
  // Overhead to the skyline: [height, r, g, b].
  const stops = [[0, 5, 9, 22], [0.3, 9, 17, 38], [0.58, 18, 32, 62], [0.8, 33, 52, 88], [1, 50, 68, 100]];
  const r = seeded(4417);
  for (let y = 0; y < DOME_H; y++) {
    const u = y / (DOME_H - 1);
    const k = Math.max(0, stops.findIndex((s) => s[0] >= u) - 1);
    const [a, b] = [stops[k], stops[k + 1]];
    const f = (u - a[0]) / (b[0] - a[0]);
    for (let x = 0; x < DOME_W; x++) {
      // The star river: a slanting band, broken by dark lanes.
      const across = (x * 0.42 + y * 0.9 - 330) / 92;
      const river = u < 0.8 ? Math.exp(-across * across) * (0.35 + 0.65 * noise(x / 70, y / 46)) * (0.55 + 0.45 * noise(x / 23 + 9, y / 17)) * (1 - u / 0.8) : 0;
      const n = r() - 0.5;
      const i = 4 * (y * DOME_W + x);
      d[i] = a[1] + (b[1] - a[1]) * f + river * 26 + n * 1.6;
      d[i + 1] = a[2] + (b[2] - a[2]) * f + river * 32 + n * 1.6;
      d[i + 2] = a[3] + (b[3] - a[3]) * f + river * 46 + n * 1.6;
      d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return dome;
}
// Stars: most of them dust, thicker along the river, a few bright with a cold or warm tint; their own sharp sprite.
const SKY_W = 1280;
const starSprite = () =>
  sprite('tskystars', [0, 0, SKY_W, 470], (g) => {
    const r = seeded(7741);
    const at = () => {
      const x = r() * SKY_W;
      let y = r() ** 1.25 * 460;
      // Half of them gather to the river.
      if (r() < 0.45) y = clamp((330 - (x / SKY_W) * DOME_W * 0.42) / 0.9 * 0.95 + (r() + r() + r() - 1.5) * 120, 2, 460);
      return [x, y];
    };
    for (let i = 0; i < 620; i++) {
      const [x, y] = at();
      const a = (0.16 + r() * 0.5) * (1 - y / 520);
      const s = 0.45 + r() * 0.55;
      g.fillStyle = `rgba(${r() < 0.2 ? '255,230,200' : '206,220,255'},${a.toFixed(3)})`;
      g.beginPath();
      g.arc(x, y, s * 0.7, 0, TAU);
      g.fill();
    }
    for (let i = 0; i < 26; i++) {
      const [x, y] = at();
      const a = 1 - y / 560;
      const c = r() < 0.3 ? '255,226,190' : '224,234,255';
      const s = 0.6 + r() * 0.4;
      const f = g.createRadialGradient(x, y, 0, x, y, s * 5);
      f.addColorStop(0, `rgba(${c},${(0.28 * a).toFixed(3)})`);
      f.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = f;
      g.fillRect(x - 8, y - 8, 16, 16);
      g.fillStyle = `rgba(${c},${(0.95 * a).toFixed(3)})`;
      g.beginPath();
      g.arc(x, y, s, 0, TAU);
      g.fill();
    }
  });

// ---------- The moon ----------
const moonSprite = (R) =>
  sprite(`tskymoon${R}`, [-R * 5, -R * 5, R * 10, R * 10], (g) => {
    const glow = g.createRadialGradient(0, 0, R * 0.9, 0, 0, R * 5);
    for (const [u, a] of [[0, 0.3], [0.06, 0.2], [0.16, 0.115], [0.34, 0.05], [0.62, 0.016], [1, 0]]) glow.addColorStop(u, `rgba(216,224,246,${a})`);
    g.fillStyle = glow;
    g.fillRect(-R * 5, -R * 5, R * 10, R * 10);
    g.save();
    g.beginPath();
    g.arc(0, 0, R, 0, TAU);
    g.clip();
    const f = g.createRadialGradient(R * 0.25, -R * 0.28, R * 0.1, 0, 0, R);
    f.addColorStop(0, '#fffdf2');
    f.addColorStop(0.62, '#f8f0da');
    f.addColorStop(0.9, '#e2d6ba');
    f.addColorStop(1, '#c4b896');
    g.fillStyle = f;
    g.fillRect(-R, -R, R * 2, R * 2);
    // The seas: each a few soft lobes running into one another, never a round spot.
    const r = seeded(61);
    for (const [x, y, s, a] of [[-0.42, -0.34, 0.3, 0.1], [-0.12, -0.46, 0.24, 0.09], [0.2, -0.3, 0.2, 0.08], [0.34, -0.06, 0.22, 0.08], [-0.5, 0.06, 0.26, 0.1], [-0.28, 0.3, 0.2, 0.07], [0.56, -0.28, 0.12, 0.07]]) {
      for (let k = 0; k < 6; k++) {
        const b = r() * TAU;
        const q = r() * s * 0.6;
        const [sx, sy, sr] = [(x + Math.cos(b) * q) * R, (y + Math.sin(b) * q * 0.8) * R, s * R * (0.6 + r() * 0.5)];
        const sea = g.createRadialGradient(sx, sy, 0, sx, sy, sr);
        sea.addColorStop(0, `rgba(116,114,112,${a * 1.1})`);
        sea.addColorStop(0.6, `rgba(116,114,112,${a * 0.7})`);
        sea.addColorStop(1, 'rgba(116,114,112,0)');
        g.fillStyle = sea;
        g.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
      }
    }
    // One young crater low on it, its rays.
    for (let k = 0; k < 11; k++) {
      const b = (k / 11) * TAU + r() * 0.3;
      g.strokeStyle = 'rgba(255,253,242,.35)';
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(-0.08 * R + Math.cos(b) * R * 0.08, 0.66 * R + Math.sin(b) * R * 0.06);
      g.lineTo(-0.08 * R + Math.cos(b) * R * (0.2 + r() * 0.26), 0.66 * R + Math.sin(b) * R * (0.15 + r() * 0.2));
      g.stroke();
    }
    g.fillStyle = '#fffdf2';
    g.beginPath();
    g.ellipse(-0.08 * R, 0.66 * R, R * 0.06, R * 0.045, 0, 0, TAU);
    g.fill();
    g.restore();
  });

// ---------- Cloud ----------
// A long low bank: puffs piled along a bending line, flat and thin below, heaped above, the moon on their upper edges.
const CLOUD = [[560, 46, 7], [430, 34, 8], [700, 38, 9], [320, 24, 10]];
const cloudSprite = (k) => {
  const [W, H, seed] = CLOUD[k];
  return sprite(`tskycloud${k}`, [-W / 2 - 30, -H - 24, W + 60, H * 2 + 40], (g) => {
    const r = seeded(seed * 101);
    const puffs = [];
    const n = Math.round(W / 7);
    for (let i = 0; i < n; i++) {
      const u = (i + r()) / n;
      const body = Math.sin(Math.PI * u) ** 0.8 * (0.45 + 0.55 * Math.abs(Math.sin(u * 7 + seed)));
      puffs.push({ x: -W / 2 + u * W, y: Math.sin(u * 4 + seed) * 4 - r() * H * 0.7 * body, rx: 12 + r() * 34 * body + 8, ry: 2.5 + r() * H * 0.34 * body, b: body });
    }
    const soft = (x, y, rx, ry, c, a) => {
      g.save();
      g.translate(x, y);
      g.scale(1, ry / rx);
      const f = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      f.addColorStop(0, `rgba(${c},${a})`);
      f.addColorStop(0.55, `rgba(${c},${a * 0.6})`);
      f.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = f;
      g.fillRect(-rx, -rx, rx * 2, rx * 2);
      g.restore();
    };
    for (const p of puffs) soft(p.x, p.y + 3, p.rx * 1.5, p.ry * 1.9, '30,44,78', 0.34);
    for (const p of puffs) soft(p.x + 2, p.y - p.ry * 0.35, p.rx * 1.1, p.ry * 1.1, '74,96,142', 0.26 * p.b);
    for (const p of puffs) if (r() < 0.7) soft(p.x + 5, p.y - p.ry * 0.8, p.rx * 0.8, p.ry * 0.5, '176,194,230', 0.26 * p.b);
  });
};

// ---------- The hills ----------
const FAR_W = 2600;
const ridge = (x, k) => (k ? 262 + Math.sin(x / 310 + 1) * 26 + Math.sin(x / 127) * 12 + Math.sin(x / 53 + 2) * 4 : 226 + Math.sin(x / 420 + 3) * 40 + Math.sin(x / 170 + 1) * 16 + Math.sin(x / 71) * 5);
const CASTLE = 820;
const rangeSprite = (k) =>
  sprite(`tskyfar${k}`, [0, 60, FAR_W, 340], (g) => {
    const r = seeded(800 + k * 17);
    const base = 400;
    const castle = (x) => (k ? Math.max(0, 1 - ((x - CASTLE) / 250) ** 2) ** 1.6 * 62 : 0);
    const top = (x) => ridge(x, k) - castle(x);
    g.fillStyle = k ? vf(g, 170, base, '#1c2d4e', '#22345a') : vf(g, 150, base, '#283c62', '#31466e');
    g.beginPath();
    g.moveTo(0, base);
    for (let x = 0; x <= FAR_W; x += 8) g.lineTo(x, top(x) + (r() - 0.5) * 1.2);
    g.lineTo(FAR_W, base);
    g.closePath();
    g.fill();
    // Its folds: broad soft swells of moonlight and shade down the slopes, never an edge; woods lying in the folds.
    g.save();
    g.clip();
    const fold = (x, y, rx, ry, c, a) => {
      g.save();
      g.translate(x, y);
      g.rotate(0.5);
      g.scale(1, ry / rx);
      const f = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      f.addColorStop(0, `rgba(${c},${a})`);
      f.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = f;
      g.fillRect(-rx, -rx, rx * 2, rx * 2);
      g.restore();
    };
    for (let i = 0; i < 54; i++) {
      const x = r() * FAR_W;
      const y = top(x) + 30 + r() * 110;
      fold(x, y, 70 + r() * 100, 26 + r() * 34, i % 2 ? (k ? '104,132,182' : '136,160,204') : '12,20,42', i % 2 ? 0.13 : 0.16);
    }
    for (let i = 0; i < 70; i++) {
      const x0 = r() * FAR_W;
      const y0 = top(x0) + 22 + r() * 120;
      const n = 8 + Math.floor(r() * 22);
      for (let j = 0; j < n; j++) {
        const x = x0 + (r() + r() - 1) * 60;
        const y = y0 + (r() - 0.5) * 12 + (x - x0) * 0.16;
        const h = (k ? 3.4 : 2.2) + r() * (k ? 4 : 2.2);
        g.fillStyle = k ? (r() < 0.5 ? 'rgba(20,34,60,.6)' : 'rgba(26,42,70,.6)') : 'rgba(34,52,86,.5)';
        g.beginPath();
        g.moveTo(x - h * 0.34, y);
        g.lineTo(x, y - h);
        g.lineTo(x + h * 0.34, y);
        g.fill();
      }
    }
    g.restore();
    if (k) {
      // Forest along its back: small firs and round tops, uneven, the hill's own dark.
      for (let x = 6; x < FAR_W - 6; x += 3 + r() * 9) {
        const y = top(x) + 3;
        const h = 5 + r() * 9;
        if (Math.abs(x - CASTLE) < 62) continue;
        g.fillStyle = r() < 0.5 ? '#1a2a49' : '#1d2f50';
        g.beginPath();
        if (r() < 0.6) {
          g.moveTo(x - h * 0.28, y);
          g.lineTo(x, y - h);
          g.lineTo(x + h * 0.28, y);
        } else g.ellipse(x, y - h * 0.3, h * 0.4, h * 0.42, 0, 0, TAU);
        g.fill();
      }
      // Seen through the haze, so a shade nearer the hill's own tones; woods close over its foot.
      g.globalAlpha = 0.74;
      paintCastle(g, CASTLE, top(CASTLE) + 9);
      g.globalAlpha = 1;
      for (let i = 0; i < 90; i++) {
        const x = CASTLE + (r() + r() - 1) * 150;
        const y = top(x) + 14 + r() * 12;
        const h = 6 + r() * 8;
        g.fillStyle = r() < 0.5 ? '#1a2a49' : '#20335a';
        g.beginPath();
        g.moveTo(x - h * 0.3, y);
        g.lineTo(x, y - h);
        g.lineTo(x + h * 0.3, y);
        g.fill();
      }
      // A hamlet's lights on the far slope.
      for (let i = 0; i < 30; i++) {
        const x = 1330 + r() * 400;
        g.fillStyle = `rgba(255,${186 + Math.floor(r() * 40)},120,${(0.3 + r() * 0.45).toFixed(2)})`;
        g.fillRect(x, top(x) + 18 + r() * 46, 1.6, 1.6);
      }
    }
    // It sinks into the haze: no foot.
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = vf(g, 330, base, 'rgba(0,0,0,0)', 'rgba(0,0,0,1)');
    g.fillRect(0, 330, FAR_W, base - 329);
    g.globalCompositeOperation = 'source-over';
  });
// The castle: a battered stone base, five white storeys stepping in under sweeping roofs, gables on two of them, a low wall and a gatehouse
// along the brow, pines at its feet. Moonlight on its right, a few rooms lit.
function paintCastle(g, cx, y0) {
  const roof = (x, y, w, h, lift = 3) => {
    g.fillStyle = '#101b33';
    g.beginPath();
    g.moveTo(x - w / 2, y - lift * 0.4);
    g.quadraticCurveTo(x - w * 0.32, y, x - w * 0.26, y - h);
    g.lineTo(x + w * 0.26, y - h);
    g.quadraticCurveTo(x + w * 0.32, y, x + w / 2, y - lift * 0.4);
    g.quadraticCurveTo(x, y + 3, x - w / 2, y - lift * 0.4);
    g.fill();
    g.strokeStyle = 'rgba(170,190,228,.5)';
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(x - w * 0.1, y - h);
    g.lineTo(x + w * 0.26, y - h);
    g.quadraticCurveTo(x + w * 0.32, y, x + w / 2, y - lift * 0.4);
    g.stroke();
  };
  const walls = (x, y, w, h) => {
    const f = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    f.addColorStop(0, '#42557c');
    f.addColorStop(0.6, '#6c80a8');
    f.addColorStop(1, '#8c9ec2');
    g.fillStyle = f;
    g.fillRect(x - w / 2, y - h, w, h);
    g.fillStyle = 'rgba(16,26,50,.5)';
    g.fillRect(x - w / 2, y - h, w, 1.8);
  };
  // The outer wall and its gatehouse.
  for (const [x, w] of [[cx - 74, 64], [cx + 72, 58]]) {
    walls(x, y0 + 9, w, 8);
    roof(x, y0 + 1.5, w + 6, 3.4, 1);
  }
  walls(cx + 92, y0 + 6, 20, 15);
  roof(cx + 92, y0 - 8, 30, 8);
  // The stone base, curving out to its foot.
  const f = g.createLinearGradient(cx - 46, 0, cx + 46, 0);
  f.addColorStop(0, '#25365a');
  f.addColorStop(1, '#4a5e88');
  g.fillStyle = f;
  g.beginPath();
  g.moveTo(cx - 46, y0 + 10);
  g.quadraticCurveTo(cx - 37, y0 - 4, cx - 35, y0 - 18);
  g.lineTo(cx + 35, y0 - 18);
  g.quadraticCurveTo(cx + 37, y0 - 4, cx + 46, y0 + 10);
  g.fill();
  g.strokeStyle = 'rgba(18,28,54,.4)';
  g.lineWidth = 0.6;
  for (let k = 1; k < 5; k++) {
    g.beginPath();
    g.moveTo(cx - 36 - k * k * 0.4, y0 - 18 + k * 5.4);
    g.lineTo(cx + 36 + k * k * 0.4, y0 - 18 + k * 5.4);
    g.stroke();
  }
  let y = y0 - 18;
  const W = [62, 54, 43, 33, 23];
  const lit = [[0, -20], [0, 8], [1, 13], [2, -9], [3, 4], [4, -3], [4, 4]];
  W.forEach((w, i) => {
    const h = 12 - i * 0.7;
    walls(cx, y, w, h);
    for (let x = -w / 2 + 5; x < w / 2 - 4; x += 6.4) {
      g.fillStyle = 'rgba(20,30,56,.7)';
      g.fillRect(cx + x, y - h * 0.66, 2.4, 3.4);
    }
    for (const [s, x] of lit) if (s === i) {
      g.fillStyle = 'rgba(255,206,138,.95)';
      g.fillRect(cx + x, y - h * 0.66, 2.6, 3.4);
    }
    y -= h;
    roof(cx, y + 1, w + 20 - i * 1.4, 6.4, 4);
    // A gable over the middle of the second and fourth roofs.
    if (i === 1 || i === 3) {
      g.fillStyle = '#5c7099';
      g.beginPath();
      g.moveTo(cx - 8, y);
      g.lineTo(cx, y - 7);
      g.lineTo(cx + 8, y);
      g.fill();
      g.strokeStyle = '#0e1830';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(cx - 10, y + 1);
      g.quadraticCurveTo(cx - 3, y - 3, cx, y - 8.4);
      g.quadraticCurveTo(cx + 3, y - 3, cx + 10, y + 1);
      g.stroke();
    }
    y -= 4.2;
  });
  // The two gold fish on its ridge.
  g.fillStyle = 'rgba(232,196,110,.95)';
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(cx + s * 6, y - 1);
    g.quadraticCurveTo(cx + s * 8.6, y - 2, cx + s * 8, y - 6.4);
    g.quadraticCurveTo(cx + s * 6, y - 4, cx + s * 4.6, y - 1);
    g.fill();
  }
  const r = seeded(99);
  for (const x of [-116, -104, -54, -46, 50, 60, 112, 122]) {
    tuft(g, r, { x: cx + x, y: y0 + 2 + Math.abs(x) * 0.05, rad: 7 + r() * 4, fl: 0.62, up: -0.1 }, ['#101c36', '#1a2c4c', '#2c4468', '#4a6488'], { len: 3, wid: 1.4 });
  }
}

// ---------- The far town ----------
// Houses of seven kinds, each in a near and a far coat (the far one's darks lifted toward the haze, its moon side softer).
const NEAR_C = { wall: ['#141f38', '#1c2a48', '#26365a'], roof: ['#0b1326', '#141f3a', '#2a3a60'], rim: 'rgba(168,188,226,.34)', wood: '#0c1428', lit: 0.8 };
const FAR_C = { wall: ['#22335a', '#283b64', '#324670'], roof: ['#1b2a4c', '#223358', '#364c78'], rim: 'rgba(168,188,226,.24)', wood: '#1a2848', lit: 0.62 };
function tiledRoof(g, C, x, y, w, h, over = 9) {
  // A slope seen from the front: eave at y, ridge at y - h, its ends swept up, tile rolls down it, the ridge's own roll, the moon along it.
  const path = () => {
    g.beginPath();
    g.moveTo(x - over, y - 2.4);
    g.quadraticCurveTo(x + w * 0.04, y - 1, x + w * 0.11, y - h);
    g.lineTo(x + w * 0.89, y - h);
    g.quadraticCurveTo(x + w * 0.96, y - 1, x + w + over, y - 2.4);
    g.quadraticCurveTo(x + w / 2, y + 3.4, x - over, y - 2.4);
    g.closePath();
  };
  g.fillStyle = vf(g, y - h, y + 2, C.roof[1], C.roof[0]);
  path();
  g.fill();
  g.save();
  path();
  g.clip();
  g.strokeStyle = C.roof[2];
  g.lineWidth = 0.7;
  g.globalAlpha = 0.55;
  for (let t = x - over; t < x + w + over; t += 4.2) {
    const mid = x + w / 2;
    g.beginPath();
    g.moveTo(mid + (t - mid) * 0.8, y - h);
    g.lineTo(t, y + 3);
    g.stroke();
  }
  g.globalAlpha = 1;
  g.restore();
  g.fillStyle = C.roof[0];
  g.fillRect(x + w * 0.1, y - h - 2, w * 0.8, 2.8);
  g.strokeStyle = C.rim;
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(x + w * 0.3, y - h - 2);
  g.lineTo(x + w * 0.9, y - h - 2);
  g.quadraticCurveTo(x + w * 0.96, y - 3, x + w + over, y - 3);
  g.stroke();
}
function gableEnd(g, C, x, y, w, h) {
  // A house end-on: the wall up into a triangle, the roof's two slopes as a heavy edge over it.
  g.fillStyle = C.wall[1];
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + w / 2, y - h + 3);
  g.lineTo(x + w, y);
  g.fill();
  g.fillStyle = C.roof[0];
  g.beginPath();
  g.moveTo(x - 10, y + 3);
  g.quadraticCurveTo(x + w * 0.22, y - h * 0.36, x + w / 2, y - h - 2);
  g.quadraticCurveTo(x + w * 0.78, y - h * 0.36, x + w + 10, y + 3);
  g.lineTo(x + w + 3, y + 5);
  g.quadraticCurveTo(x + w * 0.74, y - h * 0.22, x + w / 2, y - h + 7);
  g.quadraticCurveTo(x + w * 0.26, y - h * 0.22, x - 3, y + 5);
  g.fill();
  g.strokeStyle = C.rim;
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(x + w / 2, y - h - 2);
  g.quadraticCurveTo(x + w * 0.78, y - h * 0.36, x + w + 10, y + 3);
  g.stroke();
  // Its vent.
  g.strokeStyle = C.wood;
  g.lineWidth = 1;
  for (let k = -2; k <= 2; k++) {
    g.beginPath();
    g.moveTo(x + w / 2 + k * 2.6, y - h * 0.5);
    g.lineTo(x + w / 2 + k * 2.6, y - h * 0.3);
    g.stroke();
  }
}
const HOUSE_H = 330;
const houseSprite = (k, far) => sprite(`tskyhouse${k}${far ? 'f' : 'n'}`, [-100, -HOUSE_H, 200, HOUSE_H + 2], (g) => farHouse(g, k, far));
// One of them, its foot at 0 (townroofs.js stands a few in the lanes between the roofs).
export function farHouse(g, k, far) {
    const C = far ? FAR_C : NEAR_C;
    const r = seeded(2100 + k * 43);
    const w = [108, 84, 132, 96, 74, 120, 92][k];
    const floors = [3, 4, 2, 3, 3, 2, 4][k];
    const fh = 42;
    const x = -w / 2;
    const wall = (y0, y1, ww = w) => {
      const f = g.createLinearGradient(-ww / 2, 0, ww / 2, 0);
      f.addColorStop(0, C.wall[0]);
      f.addColorStop(0.7, C.wall[1]);
      f.addColorStop(1, C.wall[2]);
      g.fillStyle = f;
      g.fillRect(-ww / 2, y0, ww, y1 - y0);
    };
    wall(-floors * fh - 8, 2);
    for (let i = 0; i < floors; i++) {
      const y = -i * fh;
      // Posts and a sill, then the rooms: paper lit or not, lattice, boards.
      g.fillStyle = C.wood;
      const bays = Math.max(2, Math.round(w / 32));
      for (let b = 0; b <= bays; b++) g.fillRect(x + (w * b) / bays - 1.2, y - fh, 2.4, fh);
      g.fillRect(x, y - 9, w, 1.8);
      for (let b = 0; b < bays; b++) {
        const bx = x + (w * b) / bays + 4;
        const bw = w / bays - 8;
        const by = y - fh + 12;
        const bh = fh - 24;
        const lit = r() < 0.34;
        g.fillStyle = C.wood;
        g.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
        if (lit) {
          const f = vf(g, by, by + bh, `rgba(255,206,134,${C.lit})`, `rgba(224,146,76,${C.lit * 0.8})`);
          g.fillStyle = f;
          g.fillRect(bx, by, bw, bh);
          const halo = g.createRadialGradient(bx + bw / 2, by + bh / 2, 2, bx + bw / 2, by + bh / 2, bw * 1.1);
          halo.addColorStop(0, `rgba(255,190,116,${C.lit * 0.22})`);
          halo.addColorStop(1, 'rgba(255,190,116,0)');
          g.fillStyle = halo;
          g.fillRect(bx - bw, by - bw, bw * 3, bh + bw * 2);
        } else {
          g.fillStyle = r() < 0.5 ? C.wall[0] : C.roof[1];
          g.fillRect(bx, by, bw, bh);
        }
        g.fillStyle = lit ? 'rgba(52,30,18,.75)' : C.wood;
        const bars = r() < 0.4 ? 7 : 3;
        for (let j = 1; j < bars; j++) g.fillRect(bx + (bw * j) / bars - 0.4, by, 0.8, bh);
        if (bars === 3) g.fillRect(bx, by + bh / 2 - 0.4, bw, 0.8);
      }
      // The eave over this storey (the top one's is the roof).
      if (i < floors - 1) {
        g.fillStyle = 'rgba(6,10,22,.3)';
        g.fillRect(x, y - fh + 3, w, 7);
        tiledRoof(g, C, x, y - fh + 4, w, 9, 7);
      }
    }
    const top = -floors * fh + 2;
    if (k === 1 || k === 4) gableEnd(g, C, x, top, w, 34);
    else {
      tiledRoof(g, C, x, top, w, 25 + (k % 3) * 4, 12);
      if (k === 2) {
        g.save();
        g.translate(-12, 0);
        gableEnd(g, C, -17, top - 6, 34, 18);
        g.restore();
      }
      if (k === 5) {
        // A little fire lookout on the ridge.
        g.fillStyle = C.wood;
        g.fillRect(10, top - 52, 2, 24);
        g.fillRect(26, top - 52, 2, 24);
        g.fillRect(8, top - 40, 22, 2);
        tiledRoof(g, C, 8, top - 50, 22, 8, 5);
      }
    }
    // Its foot goes into the street's haze.
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = vf(g, -46, 2, 'rgba(0,0,0,0)', 'rgba(0,0,0,.8)');
    g.fillRect(-100, -46, 200, 50);
    g.globalCompositeOperation = 'source-over';
}
// A pine over the far roofs, here and there.
const farPineSprite = (k) =>
  sprite(`tskypine${k}`, [-70, -190, 140, 194], (g) => {
    cloudPine(g, seeded(330 + k), k ? [[0, 0], [8, -50], [-4, -100], [4, -150]] : [[0, 0], [-10, -46], [6, -90], [16, -130]], 9, k ? [[-30, -84, 58, 2], [30, -112, 54, 2], [2, -158, 52, 3]] : [[-32, -70, 56, 1], [40, -96, 58, 2], [16, -140, 56, 3]], ['#0c1830', '#152642', '#24405e', '#3e5c7c']);
  });

// Where they stand, once per road: u = the layer's own space (screen x - view.l * p). `p` how still the layer is.
const ROWS = [{ p: 0.72, foot: 372, gap: [72, 46], far: true, s: 0.78 }, { p: 0.45, foot: 424, gap: [104, 76], far: false, s: 1 }];
function rowsOf(road) {
  const t = road.town;
  if (t.far) return t.far;
  t.far = ROWS.map((R, i) => {
    const r = seeded(5150 + i * 77);
    const list = [];
    const end = (t.stair - 200) * (1 - R.p);
    let last = -1;
    for (let u = 900 * (1 - R.p) - 400; u < end; u += R.gap[0] + r() * R.gap[1]) {
      let k = Math.floor(r() * 7);
      if (k === last) k = (k + 3) % 7;
      last = k;
      // Over the roofs they stand lower (the roof houses read against the hills), and they thin out into the valley's dark at the end.
      const at = u / (1 - R.p);
      const low = clamp((at - (t.roofs - 900)) / 700, 0, 1);
      if (end - u < 260 && r() < 0.55) continue;
      list.push({ u, k, y: R.foot + low * 30 + r() * 34, s: R.s * (0.9 + r() * 0.24), flip: r() < 0.3 });
      if (r() < 0.16) list.push({ u: u + 50, pine: 1 + Math.floor(r() * 2), y: R.foot + low * 30 + 22, s: R.s * (0.8 + r() * 0.3) });
    }
    list.sort((a, b) => b.s - a.s);
    return list;
  });
  return t.far;
}
// Haze in the streets between the rows: cool, with the town's own warmth low in it.
const hazeSprite = (warm) =>
  sprite(`tskyhaze${warm}`, [0, 0, 8, 260], (g) => {
    g.fillStyle = warm ? vf(g, 0, 260, 'rgba(255,170,96,0)', 'rgba(214,132,82,.1)', 'rgba(226,140,86,.17)', 'rgba(160,100,80,.05)') : vf(g, 0, 260, 'rgba(84,112,164,0)', 'rgba(84,112,164,.2)', 'rgba(72,98,148,.38)', 'rgba(60,84,130,.4)');
    g.fillRect(0, 0, 8, 260);
  });

const wide = (g, c, view, y, h) => g.drawImage(c, view.l - 30, y, view.w + 60, h);

// `moon` art.js's townMoon for this view; `k` the sky's share (the Mech Bay keeps its own light until you're out of it).
export function drawTownSky(g, road, view, now, moon) {
  const t = road.town;
  const base = g.globalAlpha;
  // The dome, pinned to the screen: its pale foot lies behind the roofs from the street, behind the hills from up on them.
  wide(g, domeCanvas(), view, view.t - 12, view.h + 24);
  const ss = starSprite();
  const sk = (view.w + 60) / SKY_W;
  g.drawImage(ss, view.l - 30, view.t - 6, SKY_W * sk, 470 * sk);
  // A dozen of them breathing.
  g.fillStyle = '#e4ecff';
  for (let i = 0; i < 12; i++) {
    const a = Math.sin(now / (700 + hash(i, 3) * 900) + i * 2.1);
    if (a < 0.2) continue;
    g.globalAlpha = base * (a - 0.2) * 0.7;
    g.beginPath();
    g.arc(view.l + hash(i, 1) * view.w, view.t + hash(i, 2) * view.h * 0.42, 0.95, 0, TAU);
    g.fill();
  }
  g.globalAlpha = base;
  // Cloud behind the moon, the moon, then one thin bank across its foot.
  const cloud = (c, y, speed, a) => {
    const span = view.w + 900;
    const x = view.l - 450 + ((((hash(c, 4) * span + now * speed - view.l * 0.03) % span) + span) % span);
    g.globalAlpha = base * a;
    stamp(g, cloudSprite(c), x, view.t + y);
  };
  cloud(2, 190, 0.0022, 0.9);
  cloud(0, 64, 0.0035, 0.8);
  g.globalAlpha = base;
  stamp(g, moonSprite(moon.r), moon.x, moon.y);
  cloud(1, 132, 0.005, 0.95);
  cloud(3, 236, 0.003, 0.8);
  g.globalAlpha = base;
  const climb = Math.min(0, view.t + 70);
  // The hills, nearly still on the screen as you climb (the castle always under the moon's height, never over it).
  for (const [n, p, y0] of [[0, 0.94, -2], [1, 0.88, 26]]) {
    const ox = view.l * p;
    const x0 = Math.floor((view.l - ox - FAR_W) / FAR_W);
    for (let j = x0; j <= x0 + 2; j++) {
      const x = j * FAR_W + ox + (n ? 700 : 0);
      if (x < view.l + view.w && x + FAR_W > view.l) stamp(g, rangeSprite(n), x, view.t + y0 - climb * 0.3);
    }
  }
  // The town, far row then near, the haze in front of each; gone past the stair's foot (the valley's own sky takes it).
  const mid = view.l + view.w / 2;
  const out = clamp((t.stair + 350 - mid) / 700, 0, 1);
  const low = clamp((mid - (t.roofs - 900)) / 700, 0, 1) * 30;
  const warm = clamp((t.roofs + 500 - mid) / 1400, 0.35, 1);
  // Up on the high roofs the rows climb with you (the hills sink a little), or they'd fall off the screen and leave one bare hill.
  rowsOf(road).forEach((list, i) => {
    const R = ROWS[i];
    const up = climb * (i ? 0.85 : 1);
    const off = view.l * R.p;
    for (const o of list) {
      const x = o.u + off;
      if (x < view.l - 130 || x > view.l + view.w + 130) continue;
      const c = o.pine ? farPineSprite(o.pine - 1) : houseSprite(o.k, R.far);
      const [bx, by, bw, bh] = c.box;
      if (o.flip) {
        g.save();
        g.translate(x, o.y + up);
        g.scale(-o.s, o.s);
        stamp(g, c);
        g.restore();
      } else g.drawImage(c, x + bx * o.s, o.y + up + by * o.s, bw * o.s, bh * o.s);
    }
    const y = (i ? 268 : 196) + low + up;
    g.globalAlpha = base * (0.35 + 0.65 * out);
    wide(g, hazeSprite(0), view, y, 260);
    g.globalAlpha = base * out * warm;
    wide(g, hazeSprite(1), view, y + 10, 250);
    g.globalAlpha = base;
  });
}
