// The new intro, "Let Him Come" (docs/story.md; the idea and its seven beats are Adrian's, Nov 9). It plays instead of the old cliff opening
// while the page has `?intro` (client.js `NEW_INTRO`), until Areas 1-3 are rebuilt for the new story.
//  1 Black. A clock ticking, wind.
//  2 The Peak: his lodge on the summit under the moon, one window lit, the lava glowing through the cloud far below. The camera drifts in
//    to the lit window until it fills the screen.
//  3 The Hall: inside, side on like the game: the long table, every seat empty but his wing chair at its head. Candles, a fire, the clock.
//  4 The Trophy: Parker's rifle on its stand under a picture lamp, the camera tracking along it to the scope's glint.
//  5 The Doors: Vic comes down the hall and takes his hat off. "Someone's coming up the cave."
//  6 The Answer: he draws on the cigar. "Let him come."
//  7 The Ash: his ringed hand taps the ash off into the crystal. Hard cut.
//  8 The Cave: you at the cave mouth at dusk, his lodge a speck of light on the peak above you.
//  9 The File: Mission 1 typed out, his lodge and the rifle clipped to it, EYES ONLY. Harrow on the radio: "It's your brother's. Bring it home."
// 10 You: "On my way." 11 You walk into the cave and the dark takes you. 12 The title, then Area 1.
// Mine, unconfirmed: the shots past the doc's seven, every picture, timing, sound and the song; the man's name (Vic, one of the five from
// Area 1), "Vic" taking his hat off, the stamp, the red ring on the photo, the title's subtitle. The lines are the doc's drafts (mine too).
// Everything is painted in a 960 x 540 frame scaled to cover the screen; what matters stays inside the middle 720 x 360. Each shot's still
// parts are baked once while the screen is black at the start; only flames, smoke, cloth and figures are drawn per frame (CLAUDE.md, fast).
// It runs only on the `now` it's given (cineNow), J moves a line on, K asks to skip (client.js).
import { ffRate } from './paint.js';
import { drawBubble } from './art.js';
import { audioReady, play, setSong } from './audio.js';
import { GOLD, INK, drawHero, outlined } from './heroes.js';
import { drawBars } from './entrance.js';
import { drawRadio, radioMs } from './radio.js';
import { KEY, SNIPER } from './sim.js';
import { STRIDE } from './sniper.js';
import { bossBody, bossGrip, vicBody } from './boss.js';

const DW = 960;
const DH = 540;
// Every still is painted this far past the frame on each side, so the camera can drift and zoom without showing an edge.
const M = 70;
const TAU = Math.PI * 2;
const ease = (u) => u * u * (3 - 2 * u);
const easeOut = (u) => 1 - (1 - u) ** 3;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const bump = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u));
// The game's reading time (client.js `readMs`).
const READ = (s) => 1100 + s.length * 65;
const PHONE = !!document.documentElement?.classList.contains('touch');
// A seeded random, so every bake is the same picture. The seed stays positive.
function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};
const fadeV = (g, y0, y1, a, b) => {
  const p = g.createLinearGradient(0, y0, 0, y1);
  p.addColorStop(0, a);
  p.addColorStop(1, b);
  return p;
};

// A gradient made once per canvas and reused every frame, for the figures drawn live (making one per frame is slow).
const grads = new WeakMap();
function cfade(g, y0, y1, a, b) {
  let m = grads.get(g);
  if (!m) grads.set(g, (m = new Map()));
  const k = `${y0},${y1},${a},${b}`;
  let p = m.get(k);
  if (!p) m.set(k, (p = fadeV(g, y0, y1, a, b)));
  return p;
}

// ---------- The script ----------

const BOSS = 'The Boss';
const MAN = 'Vic';
const HARROW = 'Harrow';
const MAN_LINE = 'Someone’s coming up the cave.';
const BOSS_LINE = 'Let him come.';
const RADIO_LINE = 'It’s your brother’s. Bring it home.';
const YOU_LINE = 'On my way.';
const FILE_LINES = ['Recover the legendary rifle.', 'Holder: the mafia boss.'];
const TYPE_MS = 36;
// The file: the heading is there, the two lines type out, the stamp comes down, the photo gets its ring, and the radio opens over it.
const F = { L1: 650, L2: 650 + FILE_LINES[0].length * TYPE_MS + 240 };
F.END = F.L2 + FILE_LINES[1].length * TYPE_MS;
F.STAMP = F.END + 220;
F.RING = [F.STAMP + 260, F.STAMP + 860];
F.RADIO = F.STAMP + 120;
F.MS = F.RADIO + radioMs(RADIO_LINE) + 250;

// k: the shot. ms: how long it runs at least. line: said over it from `at`; the beat waits for it to be read.
const BEATS = [
  { k: 'black', ms: 2000 },
  { k: 'peak', ms: 5400 },
  { k: 'hall', ms: 3800 },
  { k: 'rifle', ms: 4200 },
  { k: 'doors', ms: 5800, line: { who: 'man', text: MAN_LINE, at: 5450 } },
  { k: 'answer', ms: 2500, line: { who: 'boss', text: BOSS_LINE, at: 1650 } },
  { k: 'ash', ms: 2300 },
  { k: 'cave', ms: 2700 },
  { k: 'file', ms: F.MS },
  { k: 'reply', ms: 700, line: { who: 'you', text: YOU_LINE, at: 420 } },
  { k: 'walk', ms: 5000 },
  { k: 'title', ms: 4300 },
];
// After The Drop (Nov 15) only the lodge plays, and Vic reports the blast (mine, unconfirmed).
const SHORT = new Set(['black', 'peak', 'hall', 'rifle', 'doors', 'answer', 'ash']);
const SHORT_STILLS = new Set(['sky', 'range', 'peak', 'hall', 'hallFront', 'rifle', 'ash']);
const SHORT_MAN_LINE = 'Someone just blew a hole in the roof.';
const INDOORS = new Set(['black', 'hall', 'rifle', 'doors', 'answer', 'ash']);
const HALL_SHOTS = new Set(['hall', 'doors', 'answer']);
const CAVE_SHOTS = new Set(['cave', 'reply', 'walk', 'title']);

// ---------- Soft light and smoke, made once ----------

const glows = new Map();
function glow(rgb, soft = false) {
  const key = rgb + soft;
  let c = glows.get(key);
  if (!c) {
    c = canvas(128, 128);
    const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    if (soft) {
      r.addColorStop(0, `rgba(${rgb},.55)`);
      r.addColorStop(0.5, `rgba(${rgb},.22)`);
    } else {
      r.addColorStop(0, `rgba(${rgb},1)`);
      r.addColorStop(0.3, `rgba(${rgb},.42)`);
    }
    r.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    glows.set(key, c);
  }
  return c;
}
// Additive light: a soft disc of colour, r its radius, a its strength.
function light(g, rgb, x, y, r, a, ry = r) {
  if (a <= 0.003) return;
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = Math.min(1, a);
  g.drawImage(glow(rgb), x - r, y - ry, r * 2, ry * 2);
  g.globalAlpha = 1;
  g.globalCompositeOperation = op;
}
function puff(g, rgb, x, y, r, a) {
  if (a <= 0.003) return;
  g.globalAlpha = Math.min(1, a);
  g.drawImage(glow(rgb, true), x - r, y - r, r * 2, r * 2);
  g.globalAlpha = 1;
}

// A teardrop flame, its tip at (x, y - h).
function flame(g, x, y, w, h, outer, inner) {
  g.fillStyle = outer;
  g.beginPath();
  g.moveTo(x, y - h);
  g.quadraticCurveTo(x + w, y - h * 0.35, x + w * 0.55, y);
  g.quadraticCurveTo(x, y + w * 0.5, x - w * 0.55, y);
  g.quadraticCurveTo(x - w, y - h * 0.35, x, y - h);
  g.fill();
  g.fillStyle = inner;
  g.beginPath();
  g.moveTo(x, y - h * 0.62);
  g.quadraticCurveTo(x + w * 0.45, y - h * 0.2, x, y + w * 0.12);
  g.quadraticCurveTo(x - w * 0.45, y - h * 0.2, x, y - h * 0.62);
  g.fill();
}

// His mark: the three-point crown from scene.js, on his ring, his hat, his chair and over his doors.
function crown(g, x, y, s, fill, edge = INK) {
  g.beginPath();
  g.moveTo(x - 3 * s, y + 1.6 * s);
  g.lineTo(x - 3.4 * s, y - 2 * s);
  g.lineTo(x - 1.5 * s, y - 0.3 * s);
  g.lineTo(x, y - 2.8 * s);
  g.lineTo(x + 1.5 * s, y - 0.3 * s);
  g.lineTo(x + 3.4 * s, y - 2 * s);
  g.lineTo(x + 3 * s, y + 1.6 * s);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  if (!edge) return;
  g.strokeStyle = edge;
  g.lineWidth = Math.max(0.6, 0.45 * s);
  g.stroke();
}

function stroke(g, color, w, pts) {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
}
function fillPts(g, color, pts) {
  g.fillStyle = color;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
}
function oval(g, color, x, y, rx, ry, a = 0) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, a, 0, TAU);
  g.fill();
}

// A ragged skyline: a walk that keeps coming back to y0, with peaks [x, height, half-width] raised out of it.
function skyline(r, y0, amp, step, peaks = []) {
  const pts = [];
  let y = y0;
  for (let x = -M - 12; x <= DW + M + 12; x += step) {
    y += (r() - 0.5) * amp;
    y += (y0 - y) * 0.2;
    let lift = 0;
    for (const [px, h, w] of peaks) lift += h * Math.max(0, 1 - Math.abs(x - px) / w) ** 1.25;
    pts.push([x, y - lift]);
  }
  return pts;
}
function hill(g, pts, fill, bottom = DH + M) {
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(pts[0][0], bottom);
  for (const [x, y] of pts) g.lineTo(x, y);
  g.lineTo(pts[pts.length - 1][0], bottom);
  g.closePath();
  g.fill();
}
// Corners with noise between them, for rock.
function jag(r, pts, n, amt) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    for (let k = 0; k < n; k++) {
      const u = k / n;
      out.push([mix(x0, x1, u) + (k ? (r() - 0.5) * amt * 0.6 : 0), mix(y0, y1, u) + (k ? (r() - 0.5) * amt : 0)]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

// ---------- 2 The Peak ----------

const MOON = { x: 452, y: 166, r: 50 };
const WIN = { x: 588, y: 263 };
const CHIMNEY = { x: 503, y: 145 };

function paintSky(g) {
  const sky = g.createLinearGradient(0, -M, 0, DH + M);
  sky.addColorStop(0, '#03060d');
  sky.addColorStop(0.42, '#08102a');
  sky.addColorStop(0.68, '#111a36');
  sky.addColorStop(0.8, '#1a1f33');
  sky.addColorStop(0.89, '#3a2219');
  sky.addColorStop(1, '#5a2a14');
  g.fillStyle = sky;
  g.fillRect(-M, -M, DW + M * 2, DH + M * 2);
  const r = seeded(9137);
  // A faint river of tiny stars, high left to low right.
  g.fillStyle = '#dfe6ff';
  for (let i = 0; i < 520; i++) {
    const u = r();
    g.globalAlpha = 0.1 + r() * 0.22;
    g.fillRect(-M + u * (DW + M * 2), mix(-60, 300, u) + (r() - 0.5) * 150 * (0.3 + r()), 0.8, 0.8);
  }
  for (let i = 0; i < 260; i++) {
    const x = -M + r() * (DW + M * 2);
    const y = -M + r() ** 1.5 * 480;
    const big = r() < 0.07;
    const sz = big ? 1.5 + r() * 0.8 : 0.55 + r() * 0.8;
    g.globalAlpha = (0.35 + r() * 0.6) * (1 - Math.max(0, y) / 560);
    g.fillStyle = r() < 0.8 ? '#fff6dc' : '#cfdcff';
    g.fillRect(x - sz / 2, y - sz / 2, sz, sz);
    if (big) {
      g.globalAlpha *= 0.45;
      g.fillRect(x - sz * 2.6, y - 0.3, sz * 5.2, 0.6);
      g.fillRect(x - 0.3, y - sz * 2.6, 0.6, sz * 5.2);
    }
  }
  g.globalAlpha = 1;
  const { x: mx, y: my, r: mr } = MOON;
  const halo = g.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 4.6);
  halo.addColorStop(0, 'rgba(240,228,190,.24)');
  halo.addColorStop(0.4, 'rgba(200,200,190,.07)');
  halo.addColorStop(1, 'rgba(200,200,190,0)');
  g.fillStyle = halo;
  g.fillRect(mx - mr * 5, my - mr * 5, mr * 10, mr * 10);
  const disc = g.createLinearGradient(mx - mr, my - mr, mx + mr, my + mr);
  disc.addColorStop(0, '#fbf2d4');
  disc.addColorStop(0.6, '#eadbb0');
  disc.addColorStop(1, '#c9b688');
  g.fillStyle = disc;
  g.beginPath();
  g.arc(mx, my, mr, 0, TAU);
  g.fill();
  for (const [dx, dy, rx, ry, a] of [[-14, -10, 16, 11, 0.4], [10, 6, 13, 9, 0.2], [-6, 18, 9, 6, -0.3], [18, -16, 7, 5, 0], [-26, 10, 6, 8, 0.5], [4, -26, 8, 4, 0.1]]) oval(g, 'rgba(170,150,108,.32)', mx + dx, my + dy, rx, ry, a);
  for (const [dx, dy, cr] of [[22, 22, 3], [-30, -14, 2.2], [6, 30, 2.6]]) {
    g.strokeStyle = 'rgba(150,130,96,.35)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.arc(mx + dx, my + dy, cr, 0, TAU);
    g.stroke();
  }
  g.fillStyle = 'rgba(46,38,30,.26)';
  g.beginPath();
  g.arc(mx, my, mr, 0, TAU);
  g.arc(mx - 13, my - 10, mr - 1, 0, TAU);
  g.fill('evenodd');
  // Thin cloud across the sky, lit on top near the moon.
  for (const [x, y, w, h, a] of [[170, 232, 280, 7, 0.38], [540, 196, 320, 6, 0.32], [780, 112, 240, 5, 0.26], [330, 288, 360, 9, 0.32], [660, 302, 280, 7, 0.24], [60, 140, 200, 5, 0.2]]) {
    oval(g, `rgba(26,32,54,${a})`, x, y, w / 2, h);
    const near = Math.max(0, 1 - Math.hypot(x - mx, y - my) / 420);
    oval(g, `rgba(220,206,166,${(a * (0.15 + near * 0.6)).toFixed(3)})`, x - 10, y - h * 0.45, w * 0.4, h * 0.32);
  }
}

function paintRange(g) {
  const r = seeded(551);
  const far = skyline(r, 404, 7, 9, [[120, 64, 150], [300, 34, 90], [760, 76, 170], [930, 42, 100]]);
  hill(g, far, '#0e1529');
  stroke(g, 'rgba(206,194,150,.17)', 1, far);
  const mid = skyline(r, 430, 6, 8, [[40, 44, 120], [560, 30, 160], [870, 56, 140]]);
  hill(g, mid, '#0a0f1f');
  stroke(g, 'rgba(206,194,150,.1)', 1, mid);
  // The cloud sea far below, lit from underneath by the lava.
  const sea = g.createLinearGradient(0, 430, 0, DH + M);
  sea.addColorStop(0, 'rgba(22,26,44,0)');
  sea.addColorStop(0.16, '#161a2c');
  sea.addColorStop(0.55, '#2a1a16');
  sea.addColorStop(1, '#4e200f');
  g.fillStyle = sea;
  g.fillRect(-M, 430, DW + M * 2, DH + M * 2 - 430);
  g.globalCompositeOperation = 'lighter';
  for (const [x, y, rad, a] of [[90, 524, 100, 0.36], [330, 544, 130, 0.3], [610, 516, 86, 0.42], [860, 538, 120, 0.3], [470, 502, 54, 0.24]]) {
    const gl = g.createRadialGradient(x, y, 0, x, y, rad);
    gl.addColorStop(0, `rgba(255,120,40,${a})`);
    gl.addColorStop(1, 'rgba(255,90,30,0)');
    g.fillStyle = gl;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  g.lineCap = 'round';
  for (const [x, y, w] of [[60, 530, 1.6], [300, 550, 1.8], [590, 522, 1.4], [820, 542, 1.6], [470, 506, 1]]) {
    for (const [c, lw] of [['rgba(255,110,40,.25)', w * 4], ['rgba(255,170,80,.75)', w]]) {
      g.strokeStyle = c;
      g.lineWidth = lw;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + 30, y - 6, x + 60, y + 8, x + 112, y + 2);
      g.stroke();
    }
  }
  g.lineCap = 'butt';
  g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 52; i++) {
    const x = -M + r() * (DW + M * 2);
    const y = 446 + r() * 86;
    const rx = 30 + r() * 84;
    const ry = 7 + r() * 14;
    oval(g, `rgba(${r() < 0.5 ? '26,30,46' : '36,32,34'},${(0.34 + r() * 0.32).toFixed(2)})`, x, y, rx, ry);
    oval(g, `rgba(255,120,50,${(0.05 + r() * 0.09).toFixed(3)})`, x, y + ry * 0.5, rx * 0.9, ry * 0.5);
  }
}

// His lodge: a stone ground storey cut into the summit, a timber storey under a steep gable, a watchtower with his crown on the vane.
function lodge(g) {
  const r = seeded(77);
  const STONE = '#1b202c';
  const WOOD = '#191511';
  const RIM = 'rgba(226,212,170,.42)';
  // The tower, behind the main roof's right edge.
  g.fillStyle = WOOD;
  g.fillRect(652, 198, 76, 92);
  g.fillStyle = 'rgba(0,0,0,.35)';
  for (let x = 655; x < 728; x += 4) g.fillRect(x, 198, 0.8, 92);
  fillPts(g, '#0d1018', [[640, 202], [690, 124], [740, 202]]);
  stroke(g, RIM, 1.2, [[640, 202], [690, 124]]);
  for (let y = 138; y < 202; y += 6) {
    const half = ((y - 124) / 78) * 50;
    stroke(g, 'rgba(0,0,0,.4)', 0.8, [[690 - half, y], [690 + half, y]]);
  }
  stroke(g, '#0b0d14', 1.8, [[690, 128], [690, 103]]);
  stroke(g, 'rgba(226,212,170,.55)', 0.7, [[689.2, 126], [689.2, 104]]);
  stroke(g, '#2a2418', 1.2, [[680, 110], [702, 110]]);
  fillPts(g, '#2a2418', [[702, 110], [697, 107], [697, 113]]);
  crown(g, 690, 100, 1.6, '#8a6a2a', '#06080d');
  for (const y of [222, 262]) {
    fillPts(g, '#0a0d17', [[685, y + 22], [685, y + 4], [690, y - 2], [695, y + 4], [695, y + 22]]);
    stroke(g, 'rgba(120,140,180,.22)', 0.7, [[690, y], [690, y + 22]]);
  }
  // The stone ground storey.
  g.fillStyle = STONE;
  g.fillRect(466, 286, 268, 42);
  for (let y = 288; y < 328; y += 7) {
    let x = 466 + (((y / 7) | 0) % 2) * 7;
    while (x < 734) {
      const w = 9 + r() * 9;
      g.fillStyle = r() < 0.5 ? '#1f2532' : '#171b26';
      g.fillRect(x + 0.6, y + 0.6, w - 1.2, 5.8);
      x += w;
    }
  }
  fillPts(g, '#07090f', [[550, 326], [550, 300], [563, 290], [576, 300], [576, 326]]);
  for (const x of [506, 616]) {
    g.fillStyle = '#0a0d17';
    g.fillRect(x - 6, 298, 12, 14);
  }
  // The timber storey and its gable.
  g.fillStyle = WOOD;
  g.fillRect(470, 232, 186, 56);
  fillPts(g, WOOD, [[470, 234], [563, 176], [656, 234]]);
  g.fillStyle = 'rgba(0,0,0,.34)';
  g.save();
  g.beginPath();
  g.moveTo(470, 288);
  g.lineTo(470, 234);
  g.lineTo(563, 176);
  g.lineTo(656, 234);
  g.lineTo(656, 288);
  g.closePath();
  g.clip();
  for (let x = 472; x < 656; x += 4) g.fillRect(x, 176, 0.8, 112);
  g.restore();
  g.fillStyle = '#0b0907';
  g.fillRect(468, 230, 190, 4);
  g.fillRect(468, 284, 190, 4);
  stroke(g, '#0b0907', 2.4, [[490, 230], [563, 186], [636, 230]]);
  stroke(g, '#0b0907', 1.8, [[520, 230], [563, 202], [606, 230]]);
  oval(g, '#0b0907', 563, 206, 9, 9);
  oval(g, '#0a0d17', 563, 206, 6.6, 6.6);
  stroke(g, 'rgba(120,140,180,.24)', 0.7, [[556.4, 206], [569.6, 206]]);
  stroke(g, 'rgba(120,140,180,.24)', 0.7, [[563, 199.4], [563, 212.6]]);
  // Windows: dark, with the moon in their panes, all but one.
  for (const x of [500, 538, 626]) {
    fillPts(g, '#0a0d17', [[x - 8, 278], [x - 8, 254], [x - 4.5, 247], [x, 245.5], [x + 4.5, 247], [x + 8, 254], [x + 8, 278]]);
    stroke(g, 'rgba(120,140,180,.25)', 0.8, [[x, 247], [x, 278]]);
    stroke(g, 'rgba(120,140,180,.25)', 0.8, [[x - 8, 264], [x + 8, 264]]);
    g.fillStyle = 'rgba(226,212,170,.3)';
    g.fillRect(x - 6, 251, 2, 3);
    g.fillStyle = '#2a2418';
    g.fillRect(x - 10, 278, 20, 2);
  }
  const { x: wx, y: wy } = WIN;
  const pane = g.createRadialGradient(wx, wy + 4, 1, wx, wy + 2, 19);
  pane.addColorStop(0, '#fff2b8');
  pane.addColorStop(0.45, '#ffc45a');
  pane.addColorStop(1, '#c86e20');
  fillPts(g, pane, [[wx - 8, wy + 15], [wx - 8, wy - 9], [wx - 4.5, wy - 16], [wx, wy - 17.5], [wx + 4.5, wy - 16], [wx + 8, wy - 9], [wx + 8, wy + 15]]);
  // Inside: a glint of the chandelier, and the top of a high chair with a hat over it.
  for (const dx of [-4, -1.5, 1.5, 4]) oval(g, '#fff6d0', wx + dx, wy - 6, 0.7, 0.9);
  fillPts(g, 'rgba(70,30,8,.85)', [[wx - 3, wy + 15], [wx - 3, wy + 7], [wx, wy + 5.5], [wx + 3, wy + 7], [wx + 3, wy + 15]]);
  oval(g, 'rgba(50,22,6,.9)', wx, wy + 5, 4, 1);
  stroke(g, '#2a1406', 1.4, [[wx, wy - 17], [wx, wy + 15]]);
  stroke(g, '#2a1406', 1.4, [[wx - 8, wy + 1], [wx + 8, wy + 1]]);
  g.fillStyle = '#6a4a24';
  g.fillRect(wx - 10, wy + 15, 20, 2.4);
  // The main roof's barge boards and shingle edge, moonlit on the left.
  fillPts(g, '#0d1018', [[452, 240], [563, 162], [674, 240], [664, 240], [563, 172], [462, 240]]);
  stroke(g, RIM, 1.3, [[452, 240], [563, 162]]);
  stroke(g, 'rgba(226,212,170,.14)', 1, [[563, 162], [674, 240]]);
  // The chimney against the moon, on the left slope.
  g.fillStyle = '#141824';
  g.fillRect(494, 150, 18, 66);
  g.fillStyle = '#1c2130';
  g.fillRect(490, 145, 26, 6);
  g.fillRect(497, 139, 5, 6);
  g.fillRect(505, 140, 5, 5);
  stroke(g, RIM, 1, [[494, 151], [494, 214]]);
  for (let y = 156; y < 214; y += 6) stroke(g, 'rgba(0,0,0,.45)', 0.7, [[494, y], [512, y]]);
  // The porch rail along the front of the ground storey.
  g.fillStyle = '#0e0b09';
  g.fillRect(456, 326, 288, 4);
  g.fillStyle = 'rgba(226,212,170,.2)';
  g.fillRect(456, 326, 288, 0.8);
  g.fillStyle = '#0b0d14';
  g.fillRect(484, 305, 258, 3);
  g.fillRect(484, 321, 258, 1.6);
  for (let x = 484; x <= 742; x += 18) g.fillRect(x - 1, 305, 2.2, 21);
  for (let x = 487; x < 742; x += 6) g.fillRect(x, 308, 0.8, 13);
  g.fillStyle = 'rgba(226,212,170,.28)';
  g.fillRect(484, 305, 258, 0.8);
  // The lit window's halo and its light on the rail.
  light(g, '255,184,90', wx, wy, 74, 0.32);
  light(g, '255,170,80', wx, 314, 46, 0.14, 18);
}

function paintPeak(g) {
  const r = seeded(4019);
  const left = jag(r, [[-M - 12, 470], [40, 452], [130, 436], [205, 404], [262, 388], [318, 360], [372, 343], [420, 331], [458, 328]], 4, 10);
  const right = jag(r, [[740, 328], [772, 338], [812, 356], [866, 384], [920, 404], [DW + M + 12, 428]], 4, 10);
  const top = [...left, ...right];
  const rock = new Path2D();
  rock.moveTo(-M - 12, DH + M);
  for (const [x, y] of top) rock.lineTo(x, y);
  rock.lineTo(DW + M + 12, DH + M);
  rock.closePath();
  const body = g.createLinearGradient(0, 320, 0, DH + M);
  body.addColorStop(0, '#141a29');
  body.addColorStop(1, '#05070c');
  g.fillStyle = body;
  g.fill(rock);
  g.save();
  g.clip(rock);
  // Facets and cracks running down from the ridge.
  for (let i = 0; i < 34; i++) {
    const [x, y] = top[Math.floor(r() * top.length)];
    const w = 20 + r() * 50;
    fillPts(g, r() < 0.6 ? 'rgba(0,0,0,.28)' : 'rgba(150,160,190,.05)', [[x, y + 2], [x + w, y + 60 + r() * 120], [x - w * 0.3, y + 90 + r() * 140]]);
  }
  for (let i = 0; i < 18; i++) {
    let [x, y] = top[Math.floor(r() * top.length)];
    const pts = [[x, y]];
    for (let k = 0; k < 6; k++) pts.push([(x += (r() - 0.5) * 18), (y += 10 + r() * 16)]);
    stroke(g, 'rgba(0,0,0,.5)', 1.2, pts);
  }
  const under = g.createLinearGradient(0, 380, 0, DH + M);
  under.addColorStop(0, 'rgba(255,96,30,0)');
  under.addColorStop(1, 'rgba(255,96,30,.3)');
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = under;
  g.fillRect(-M, 380, DW + M * 2, DH);
  g.globalCompositeOperation = 'source-over';
  g.restore();
  // The moon catches every ridge that faces it.
  stroke(g, 'rgba(226,212,170,.34)', 1.2, left);
  stroke(g, 'rgba(255,140,70,.1)', 1, right);
  // Boulders and two dead trees on the slopes.
  for (const [x, y, rx, ry] of [[150, 432, 14, 8], [300, 364, 10, 6], [832, 366, 12, 7], [900, 398, 16, 8], [96, 446, 9, 5]]) {
    oval(g, '#0b0e17', x, y, rx, ry);
    g.strokeStyle = 'rgba(226,212,170,.22)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.6);
    g.stroke();
  }
  g.lineCap = 'round';
  for (const [x, y, s, d] of [[236, 396, 1, 1], [868, 386, 0.8, -1]]) {
    stroke(g, '#05070b', 2.6 * s, [[x, y], [x + d * 3 * s, y - 16 * s], [x + d * 1 * s, y - 30 * s], [x + d * 6 * s, y - 42 * s]]);
    stroke(g, '#05070b', 1.5 * s, [[x + d * 2 * s, y - 18 * s], [x - d * 9 * s, y - 28 * s], [x - d * 12 * s, y - 36 * s]]);
    stroke(g, '#05070b', 1.2 * s, [[x + d * 2 * s, y - 30 * s], [x + d * 13 * s, y - 34 * s]]);
    stroke(g, '#05070b', 1, [[x + d * 6 * s, y - 42 * s], [x + d * 4 * s, y - 50 * s]]);
  }
  g.lineCap = 'butt';
  // His stone stair down off the summit.
  const path = [[470, 330], [430, 339], [452, 351], [404, 363], [428, 377], [366, 393], [392, 409], [320, 428]];
  stroke(g, 'rgba(0,0,0,.6)', 3.4, path);
  stroke(g, 'rgba(170,160,130,.22)', 1.6, path);
  for (let i = 0; i < path.length - 1; i++) {
    const [x0, y0] = path[i];
    const [x1, y1] = path[i + 1];
    const n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 6);
    for (let k = 1; k < n; k++) stroke(g, 'rgba(0,0,0,.45)', 0.7, [[mix(x0, x1, k / n), mix(y0, y1, k / n) - 1.5], [mix(x0, x1, k / n), mix(y0, y1, k / n) + 1.5]]);
  }
  lodge(g);
}

// The man on watch at the head of the stair: a coat, a hat, and his cigarette brightening when he draws on it.
function guard(g, clock) {
  const x = 476;
  const y = 329;
  const sway = Math.sin(clock / 1800) * 0.4;
  g.fillStyle = '#06080d';
  g.fillRect(x - 3 + sway, y - 8, 2, 8);
  g.fillRect(x + 1 + sway, y - 8, 2, 8);
  fillPts(g, '#06080d', [[x - 4.5 + sway, y - 7], [x - 3.5 + sway, y - 19], [x + 3.5 + sway, y - 19], [x + 4.5 + sway, y - 7]]);
  oval(g, '#06080d', x + sway, y - 21.5, 2.6, 2.8);
  g.fillRect(x - 4.4 + sway, y - 23.6, 8.8, 1.1);
  g.fillRect(x - 2.4 + sway, y - 26.4, 4.8, 3);
  stroke(g, 'rgba(226,212,170,.35)', 0.6, [[x - 3.5 + sway, y - 19], [x - 4.5 + sway, y - 7]]);
  const draw = Math.max(0, Math.sin(clock / 900)) ** 6;
  const ex = x + 3.2 + sway;
  const ey = y - 21;
  g.fillStyle = `rgba(255,${Math.round(120 + draw * 80)},50,${(0.55 + draw * 0.45).toFixed(2)})`;
  g.fillRect(ex - 0.6, ey - 0.6, 1.3, 1.3);
  light(g, '255,140,60', ex, ey, 6 + draw * 6, 0.25 + draw * 0.4);
  for (let i = 0; i < 4; i++) {
    const a = ((clock / 1400 + i / 4) % 1);
    puff(g, '150,150,160', ex + a * 6 + Math.sin(a * 8 + i) * 1.5, ey - a * 16, 1.5 + a * 4, (1 - a) * 0.22);
  }
}

// ---------- 3, 5, 6 The Hall: side on, like the game (Adrian, Nov 9: "make that thing 2d") ----------
// Left to right: his doors, the tall clock, two draped windows, the long table with its empty chairs, Parker's rifle on the wall under a
// lamp, his wing chair at the head of the table, the fireplace. He faces down the table toward the doors; the chair's wing hides his face,
// so you see his hat over it, the tip of his mustache past it, his crossed legs and the hand with the cigar.

// Where the back wall meets the floor, and the line Vic walks along in front of the table.
const HF = 440;
const LANE = 482;
const DOOR = { x0: 60, x1: 170, top: 196 };
const CLOCK = { x: 222, face: 252, pivot: 276 };
const TABLE = { x0: 252, x1: 642, top: 352 };
const CANDLES = [322, 442, 562];
const LUSTRE = { x: 400, y: 168 };
const HEARTH = { x0: 826, x1: 912, top: 376 };
// Parker's rifle on the wall: rifle() from the close-up, drawn small. Its butt at x, its line at y.
const RACK = { x: 530, y: 200, s: 0.27 };
const CHAIR = { x: 742, feet: 470 };
const MAN_STOP = 548;
const HALL_FLAMES = [
  ...CANDLES.flatMap((x) => [[x - 14, 284], [x, 276], [x + 14, 284]]),
  ...[-46, -28, -10, 10, 28, 46].map((d) => [LUSTRE.x + d, LUSTRE.y - 12]),
  [188, 262],
  [818, 288],
  [920, 288],
].map(([x, y], i) => ({ x, y, s: 1, i }));

function window2d(g, x0, top, w, h, moon, r) {
  const rad = w / 2;
  const shape = () => {
    g.beginPath();
    g.moveTo(x0, top + h);
    g.lineTo(x0, top + rad);
    g.arc(x0 + rad, top + rad, rad, Math.PI, 0);
    g.lineTo(x0 + w, top + h);
    g.closePath();
  };
  shape();
  g.fillStyle = fadeV(g, top, top + h, '#070c1c', '#17213e');
  g.fill();
  g.save();
  shape();
  g.clip();
  for (let i = 0; i < 18; i++) {
    g.fillStyle = `rgba(255,246,220,${(0.3 + r() * 0.5).toFixed(2)})`;
    g.fillRect(x0 + r() * w, top + r() * h * 0.7, 0.8, 0.8);
  }
  if (moon) {
    oval(g, '#eadbb0', x0 + w * 0.66, top + rad * 1.1, 13, 13);
    oval(g, 'rgba(170,150,108,.35)', x0 + w * 0.62, top + rad * 1.05, 5, 4);
    light(g, '240,228,190', x0 + w * 0.66, top + rad * 1.1, 46, 0.22);
  }
  // Far peaks under the night, through the glass.
  fillPts(g, '#0a0f1e', [[x0, top + h], [x0, top + h - 30], [x0 + w * 0.3, top + h - 52], [x0 + w * 0.55, top + h - 34], [x0 + w * 0.8, top + h - 58], [x0 + w, top + h - 40], [x0 + w, top + h]]);
  g.restore();
  g.strokeStyle = '#1a1009';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x0 + rad, top);
  g.lineTo(x0 + rad, top + h);
  for (const k of [0.38, 0.62, 0.84]) {
    g.moveTo(x0, top + h * k);
    g.lineTo(x0 + w, top + h * k);
  }
  g.stroke();
  shape();
  g.strokeStyle = '#3a2616';
  g.lineWidth = 4;
  g.stroke();
  g.strokeStyle = 'rgba(255,190,110,.18)';
  g.lineWidth = 1;
  g.stroke();
  g.fillStyle = '#3a2616';
  g.fillRect(x0 - 6, top + h, w + 12, 6);
  g.fillStyle = 'rgba(255,200,130,.25)';
  g.fillRect(x0 - 6, top + h, w + 12, 1);
}

// Red drapes from a rod to the floor, gathered at gold tiebacks.
function drape(g, x, d) {
  const pts = [[x - d * 4, 92], [x + d * 26, 92], [x + d * 18, 250], [x + d * 30, HF], [x - d * 4, HF], [x + d * 2, 250]];
  fillPts(g, fadeV(g, 92, HF, '#4a1311', '#2a0807'), pts);
  for (let k = 1; k < 4; k++) stroke(g, 'rgba(18,3,3,.6)', 0.9, [[x + d * k * 6, 96], [x + d * (k * 4 + 2), 250], [x + d * k * 7.5, HF]]);
  stroke(g, 'rgba(255,170,110,.18)', 1, [[x + d * 26, 94], [x + d * 18, 250], [x + d * 30, HF - 2]]);
  g.fillStyle = '#9a7430';
  // A gold cord across the gathered waist of the drape, knotted on its outer side, a tassel hanging from the knot.
  const kx = x + d * 18;
  g.lineCap = 'round';
  stroke(g, '#6a4a1a', 3.6, [[x + d * 1, 247], [kx, 251]]);
  stroke(g, '#d9a441', 2.2, [[x + d * 1, 247], [kx, 251]]);
  g.lineCap = 'butt';
  oval(g, '#d9a441', kx, 251, 2.6, 2.6);
  stroke(g, '#c99a3a', 1.2, [[kx, 253], [kx + d * 1, 260]]);
  fillPts(g, '#c99a3a', [[kx + d * 1 - 2, 260], [kx + d * 1 + 2, 260], [kx + d * 1 + 3, 270], [kx + d * 1 - 3, 270]]);
}

function paintHall(g) {
  const r = seeded(2217);
  // The back wall: dark boards, a gold picture rail, the wainscot and its panels.
  g.fillStyle = '#1e130c';
  g.fillRect(-M, -M, DW + M * 2, HF + M);
  g.strokeStyle = 'rgba(0,0,0,.22)';
  g.lineWidth = 0.8;
  for (let x = -M; x < DW + M; x += 7) {
    g.beginPath();
    g.moveTo(x, 70);
    g.lineTo(x + Math.sin(x) * 1.5, 300);
    g.stroke();
  }
  for (const x of [-30, 252, 382, 760]) {
    g.fillStyle = '#26180f';
    g.fillRect(x, 72, 22, 228);
    g.fillStyle = 'rgba(255,190,110,.08)';
    g.fillRect(x, 72, 1.4, 228);
  }
  g.fillStyle = '#5a3e1a';
  g.fillRect(-M, 94, DW + M * 2, 3);
  g.fillStyle = '#150c07';
  g.fillRect(-M, 300, DW + M * 2, HF - 300);
  g.fillStyle = '#5a3e1a';
  g.fillRect(-M, 297, DW + M * 2, 6);
  g.fillStyle = 'rgba(255,214,150,.3)';
  g.fillRect(-M, 297, DW + M * 2, 1);
  for (let x = -40; x < DW + M; x += 92) {
    g.strokeStyle = 'rgba(255,190,110,.09)';
    g.lineWidth = 1;
    g.strokeRect(x + 8, 318, 76, 108);
    g.strokeStyle = 'rgba(0,0,0,.35)';
    g.strokeRect(x + 11, 321, 70, 102);
  }
  // The ceiling: a heavy beam with corbels under it.
  g.fillStyle = '#0c0806';
  g.fillRect(-M, -M, DW + M * 2, 54 + M);
  g.fillStyle = '#170f0a';
  g.fillRect(-M, 50, DW + M * 2, 20);
  g.fillStyle = 'rgba(255,170,90,.16)';
  g.fillRect(-M, 69, DW + M * 2, 1.2);
  for (let x = -40; x < DW + M; x += 130) fillPts(g, '#120b07', [[x, 70], [x + 26, 70], [x + 26, 78], [x + 13, 92], [x, 92]]);
  // Two tall windows on the night, with drapes.
  for (const [x0, moon] of [[282, false], [404, true]]) {
    window2d(g, x0, 108, 70, 170, moon, r);
    drape(g, x0 - 2, -1);
    drape(g, x0 + 72, 1);
    g.fillStyle = '#4a1311';
    g.fillRect(x0 - 34, 88, 138, 16);
    g.fillStyle = '#9a7430';
    g.fillRect(x0 - 34, 103, 138, 1.4);
  }
  // His doors, under his crown.
  g.fillStyle = '#3a2616';
  g.fillRect(DOOR.x0 - 12, DOOR.top - 14, DOOR.x1 - DOOR.x0 + 24, HF - DOOR.top + 14);
  fillPts(g, '#2e1d12', [[DOOR.x0 - 20, DOOR.top - 14], [(DOOR.x0 + DOOR.x1) / 2, DOOR.top - 44], [DOOR.x1 + 20, DOOR.top - 14]]);
  stroke(g, '#9a7430', 1, [[DOOR.x0 - 20, DOOR.top - 14], [(DOOR.x0 + DOOR.x1) / 2, DOOR.top - 44], [DOOR.x1 + 20, DOOR.top - 14], [DOOR.x0 - 20, DOOR.top - 14]]);
  g.fillStyle = '#0a0604';
  g.fillRect(DOOR.x0, DOOR.top, DOOR.x1 - DOOR.x0, HF - DOOR.top);
  {
    const cx = (DOOR.x0 + DOOR.x1) / 2;
    light(g, '255,190,90', cx, DOOR.top - 70, 30, 0.16);
    crown(g, cx, DOOR.top - 68, 4.4, '#c99a3a', '#2a1406');
  }
  // Sconces either side of the room.
  for (const x of [188]) {
    g.fillStyle = '#7a5a24';
    g.fillRect(x - 5, 276, 10, 3);
    g.fillRect(x - 1, 276, 2, 12);
    g.fillStyle = '#efe3c4';
    g.fillRect(x - 2, 262, 4, 14);
  }
  // The tall clock: hood, face at seven to midnight, the glass for its pendulum.
  {
    const x = CLOCK.x;
    g.fillStyle = '#22120a';
    g.fillRect(x - 22, 420, 44, HF - 420);
    outlined(g, fadeV(g, 236, 420, '#331b0d', '#22120a'), () => g.rect(x - 18, 236, 36, 184), 1.6);
    outlined(g, '#3a1f10', () => g.rect(x - 22, 222, 44, 52), 1.6);
    fillPts(g, '#2a160b', [[x - 26, 222], [x, 204], [x + 26, 222]]);
    stroke(g, '#9a7430', 1, [[x - 26, 222], [x, 204], [x + 26, 222]]);
    oval(g, '#e6d8b0', x, CLOCK.face, 14, 14);
    g.strokeStyle = '#9a7430';
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(x, CLOCK.face, 14, 0, TAU);
    g.stroke();
    g.strokeStyle = '#2a1406';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      g.lineWidth = i % 3 ? 0.6 : 1;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * 10.5, CLOCK.face + Math.sin(a) * 10.5);
      g.lineTo(x + Math.cos(a) * 12.6, CLOCK.face + Math.sin(a) * 12.6);
      g.stroke();
    }
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(x, CLOCK.face);
    g.lineTo(x + Math.cos(-Math.PI / 2 - 0.06) * 6.5, CLOCK.face + Math.sin(-Math.PI / 2 - 0.06) * 6.5);
    g.moveTo(x, CLOCK.face);
    g.lineTo(x + Math.cos(-Math.PI / 2 - 0.73) * 10, CLOCK.face + Math.sin(-Math.PI / 2 - 0.73) * 10);
    g.stroke();
    g.fillStyle = '#0e0805';
    g.fillRect(x - 10, 284, 20, 112);
    g.strokeStyle = '#9a7430';
    g.lineWidth = 1;
    g.strokeRect(x - 10, 284, 20, 112);
  }
  // Parker's rifle, his trophy, on gold brackets on the wall under a small picture lamp.
  {
    const { x, y, s } = RACK;
    const cx = x + 411 * s;
    const cone = g.createLinearGradient(0, 152, 0, 292);
    cone.addColorStop(0, 'rgba(255,214,140,.26)');
    cone.addColorStop(1, 'rgba(255,214,140,0)');
    g.globalCompositeOperation = 'lighter';
    fillPts(g, cone, [[cx - 34, 152], [cx + 34, 152], [cx + 124, 292], [cx - 124, 292]]);
    g.globalCompositeOperation = 'source-over';
    light(g, '255,210,140', cx, y, 140, 0.16, 52);
    oval(g, '#5a3e14', cx, 132, 4, 2.4);
    stroke(g, '#7a5420', 2, [[cx, 132], [cx, 146]]);
    outlined(g, fadeV(g, 144, 156, '#e8c070', '#7a5420'), () => g.roundRect(cx - 34, 145, 68, 9, 4), 1.4);
    for (const [dx, dy, a] of [[7, 9, 0.1], [4, 6, 0.12], [2, 3, 0.14]]) {
      g.globalAlpha = a;
      g.fillStyle = '#000';
      g.fillRect(x + dx, y - 6 + dy, 222, 13);
    }
    g.globalAlpha = 1;
    for (const fx of [x + 260 * s, x + 640 * s]) {
      g.fillStyle = '#9a7430';
      g.fillRect(fx - 2, y + 6, 4, 12);
      stroke(g, '#c99a3a', 2.4, [[fx - 7, y - 1], [fx - 6, y + 7], [fx + 6, y + 7], [fx + 7, y - 1]]);
    }
    g.save();
    g.translate(x - 90 * s, y - 295 * s);
    g.scale(s, s);
    rifle(g, seeded(808));
    g.restore();
    outlined(g, fadeV(g, y + 46, y + 58, '#e8c070', '#8a6526'), () => g.rect(cx - 22, y + 46, 44, 12), 1.2);
    crown(g, cx, y + 52.5, 1.3, '#5a3e14', null);
  }
  // The fireplace: stone, a mantel with two candles, a gilt mirror over it.
  {
    const { x0, x1, top } = HEARTH;
    outlined(g, fadeV(g, 300, HF, '#3a342e', '#24201c'), () => g.rect(x0 - 20, 310, x1 - x0 + 40, HF - 310), 1.6);
    for (let y = 324; y < HF; y += 22) stroke(g, 'rgba(0,0,0,.35)', 0.8, [[x0 - 20, y], [x1 + 20, y]]);
    for (let y = 310, k = 0; y < HF; y += 22, k++) for (let x = x0 - 20 + (k % 2) * 18; x < x1 + 20; x += 36) stroke(g, 'rgba(0,0,0,.3)', 0.8, [[x, y], [x, y + 22]]);
    const mouth = () => {
      g.beginPath();
      g.moveTo(x0, HF);
      g.lineTo(x0, top + 16);
      g.quadraticCurveTo((x0 + x1) / 2, top - 8, x1, top + 16);
      g.lineTo(x1, HF);
      g.closePath();
    };
    mouth();
    g.fillStyle = '#040202';
    g.fill();
    g.strokeStyle = 'rgba(255,140,60,.3)';
    g.lineWidth = 1.2;
    g.stroke();
    outlined(g, fadeV(g, 298, 312, '#4a3424', '#2a1c12'), () => g.rect(x0 - 30, 298, x1 - x0 + 60, 13), 1.6);
    g.fillStyle = '#9a7430';
    g.fillRect(x0 - 30, 298, x1 - x0 + 60, 1.2);
    for (const cx of [818, 920]) {
      g.fillStyle = '#7a5a24';
      g.fillRect(cx - 4, 294, 8, 4);
      g.fillStyle = '#efe3c4';
      g.fillRect(cx - 2, 288, 4, 7);
    }
    outlined(g, '#9a7430', () => g.rect(x0 - 4, 170, x1 - x0 + 8, 118), 1.6);
    g.fillStyle = '#121212';
    g.fillRect(x0 + 4, 178, x1 - x0 - 8, 102);
    fillPts(g, 'rgba(255,200,140,.1)', [[x0 + 14, 178], [x0 + 34, 178], [x0 + 6, 240], [x0 + 4, 230]]);
    // Andirons and the logs on them.
    g.fillStyle = '#1a0d06';
    g.fillRect(x0 + 10, HF - 14, x1 - x0 - 20, 7);
    g.fillRect(x0 + 18, HF - 22, x1 - x0 - 40, 7);
  }
  // The floor: dark boards going away from us, and a long red rug with a gold border.
  g.fillStyle = fadeV(g, HF, DH + M, '#1a0f08', '#0a0604');
  g.fillRect(-M, HF, DW + M * 2, DH + M * 2 - HF);
  g.fillStyle = '#0e0805';
  g.fillRect(-M, HF - 8, DW + M * 2, 8);
  g.fillStyle = 'rgba(201,154,58,.5)';
  g.fillRect(-M, HF - 8, DW + M * 2, 1);
  for (const [y, k] of [[HF + 10, 0], [HF + 24, 1], [HF + 42, 2], [HF + 64, 3], [HF + 92, 4]]) {
    stroke(g, 'rgba(0,0,0,.45)', 1, [[-M, y], [DW + M, y]]);
    for (let i = 0; i < 9; i++) {
      const x = -M + r() * (DW + M * 2);
      stroke(g, 'rgba(0,0,0,.35)', 0.8, [[x, y], [x + k * 2, y + 10 + k * 6]]);
    }
  }
  fillPts(g, '#360d0b', [[206, 454], [834, 454], [850, 516], [190, 516]]);
  for (const [y0, y1, a] of [[458, 512, 0.6], [464, 506, 0.32]]) {
    stroke(g, `rgba(170,120,50,${a})`, 1.2, [[206 + (y0 - 454) * 0.25, y0], [834 - (y0 - 454) * 0.25, y0]]);
    stroke(g, `rgba(170,120,50,${a})`, 1.2, [[192 + (516 - y1) * 0.25, y1], [848 - (516 - y1) * 0.25, y1]]);
  }
  for (let x = 196; x < 846; x += 46) for (const dy of [480, 490]) oval(g, 'rgba(170,120,50,.18)', x + 23, dy, 6, 2);
  for (const d of [-1, 1]) for (let k = 0; k < 14; k++) {
    const y = 456 + k * 4.2;
    const ex = d < 0 ? mix(206, 190, (y - 454) / 62) : mix(834, 850, (y - 454) / 62);
    stroke(g, 'rgba(200,160,90,.5)', 0.8, [[ex, y], [ex + d * 7, y]]);
  }
  // The empty chairs along the far side of the table, their backs to the wall.
  for (const x of [300, 390, 480, 570]) {
    g.fillStyle = '#0c0705';
    g.fillRect(x - 22, 380, 4, HF - 380);
    g.fillRect(x + 18, 380, 4, HF - 380);
    outlined(g, '#1a0d08', () => {
      g.moveTo(x - 26, 360);
      g.lineTo(x - 26, 272);
      g.quadraticCurveTo(x, 252, x + 26, 272);
      g.lineTo(x + 26, 360);
      g.closePath();
    }, 1.6);
    g.fillStyle = fadeV(g, 270, 352, '#3c1612', '#240c0a');
    g.beginPath();
    g.moveTo(x - 19, 352);
    g.lineTo(x - 19, 278);
    g.quadraticCurveTo(x, 262, x + 19, 278);
    g.lineTo(x + 19, 352);
    g.closePath();
    g.fill();
    for (let j = 0; j < 5; j++) for (let i = 0; i < 2; i++) oval(g, '#b08a3a', x - 7 + i * 14, 288 + j * 13, 1.3, 1.3);
    crown(g, x, 260, 1.8, '#8a6526', '#120804');
  }
  // The table, side on: its top, carved apron, turned legs; a red runner over the edge; plates, glasses, three candelabra.
  {
    const { x0, x1, top } = TABLE;
    for (const lx of [x0 + 16, (x0 + x1) / 2, x1 - 16]) {
      outlined(g, fadeV(g, 384, HF, '#2a190e', '#120a05'), () => {
        g.moveTo(lx - 6, 384);
        g.lineTo(lx + 6, 384);
        g.quadraticCurveTo(lx + 12, 404, lx + 5, 418);
        g.lineTo(lx + 4, HF);
        g.lineTo(lx - 4, HF);
        g.lineTo(lx - 5, 418);
        g.quadraticCurveTo(lx - 12, 404, lx - 6, 384);
        g.closePath();
      }, 1.4);
    }
    outlined(g, fadeV(g, top + 12, top + 32, '#22150c', '#140c07'), () => g.rect(x0 + 6, top + 12, x1 - x0 - 12, 20), 1.6);
    for (let x = x0 + 20; x < x1 - 20; x += 40) g.strokeRect(x, top + 16, 32, 12);
    outlined(g, fadeV(g, top, top + 13, '#3a2414', '#22150c'), () => g.rect(x0, top, x1 - x0, 13), 1.8);
    g.fillStyle = 'rgba(255,200,130,.3)';
    g.fillRect(x0, top, x1 - x0, 1.2);
    outlined(g, fadeV(g, top, top + 26, '#5a1614', '#3a0e0c'), () => g.rect(290, top - 1, 314, 26), 1.4);
    g.fillStyle = '#9a7430';
    g.fillRect(290, top + 23, 314, 2);
    for (let x = 292; x < 604; x += 4) g.fillRect(x, top + 25, 1, 3);
    for (const x of [300, 390, 480, 570]) {
      oval(g, '#cfc3a6', x, top - 1.4, 16, 2.4);
      const gx = x + 24;
      g.fillStyle = '#7a5a24';
      g.fillRect(gx - 0.8, top - 11, 1.6, 10);
      oval(g, '#7a5a24', gx, top - 1, 4, 1.2);
      fillPts(g, 'rgba(180,140,70,.9)', [[gx - 4.5, top - 22], [gx + 4.5, top - 22], [gx + 2.4, top - 11], [gx - 2.4, top - 11]]);
      g.fillStyle = 'rgba(255,240,200,.8)';
      g.fillRect(gx + 2, top - 21, 0.9, 7);
    }
    // A decanter by his end.
    oval(g, 'rgba(120,30,20,.85)', 622, top - 13, 9, 11);
    g.fillStyle = 'rgba(160,190,210,.4)';
    g.fillRect(619.5, top - 36, 5, 14);
    g.fillStyle = 'rgba(255,240,210,.7)';
    g.fillRect(616, top - 18, 1.4, 8);
    for (const x of CANDLES) {
      oval(g, '#5a4018', x, top - 1, 14, 3);
      g.fillStyle = '#7a5a24';
      g.fillRect(x - 2.5, 300, 5, top - 300);
      g.fillStyle = 'rgba(255,220,150,.35)';
      g.fillRect(x - 1, 300, 1.2, top - 300);
      stroke(g, '#7a5a24', 3, [[x - 14, 296], [x - 14, 302], [x, 306], [x + 14, 302], [x + 14, 296]]);
      for (const [cx, y0] of [[x - 14, 284], [x, 276], [x + 14, 284]]) {
        oval(g, '#8a6526', cx, cx === x ? 300 : 296, 5, 1.8);
        g.fillStyle = '#efe3c4';
        g.fillRect(cx - 2.5, y0, 5, (cx === x ? 300 : 296) - y0);
        g.fillStyle = 'rgba(0,0,0,.18)';
        g.fillRect(cx + 0.8, y0, 1.7, (cx === x ? 300 : 296) - y0);
      }
    }
  }
  // The chandelier, on its chain from the beam.
  {
    const { x, y } = LUSTRE;
    stroke(g, '#120d0a', 1.6, [[x, 70], [x, y - 34]]);
    for (const d of [-46, -28, -10, 10, 28, 46]) stroke(g, '#120d0a', 1.2, [[x, y - 34], [x + d, y]]);
    g.strokeStyle = '#120d0a';
    g.lineWidth = 3.4;
    g.beginPath();
    g.ellipse(x, y, 52, 7, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = 'rgba(255,190,110,.4)';
    g.lineWidth = 1;
    g.stroke();
    for (const d of [-46, -28, -10, 10, 28, 46]) {
      g.fillStyle = '#efe3c4';
      g.fillRect(x + d - 1.6, y - 12, 3.2, 12);
    }
    oval(g, '#120d0a', x, y - 34, 4, 4);
  }
  bossSeated(g);
  // The light the candles and the fire throw.
  for (const x of CANDLES) light(g, '255,170,80', x, 300, 160, 0.15);
  light(g, '255,190,110', 450, TABLE.top, 220, 0.1, 20);
  light(g, '255,110,40', 870, 420, 260, 0.22);
  light(g, '255,180,90', LUSTRE.x, LUSTRE.y, 260, 0.08);
}

// The front of the room: dark columns at the edges of the frame, and the vignette.
function paintHallFront(g) {
  for (const [x0, x1] of [[-M, 30], [944, DW + M]]) {
    g.fillStyle = fadeV(g, -M, DH + M, '#120b07', '#060403');
    g.fillRect(x0, -M, x1 - x0, DH + M * 2);
    const edge = x0 < 0 ? x1 : x0;
    g.fillStyle = 'rgba(201,154,58,.45)';
    g.fillRect(edge - 1, -M, 1.4, DH + M * 2);
    g.fillStyle = 'rgba(255,170,90,.12)';
    g.fillRect(x0 < 0 ? edge - 8 : edge + 2, -M, 6, DH + M * 2);
  }
  const v = g.createRadialGradient(480, 300, 200, 480, 300, 640);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.6)');
  g.fillStyle = v;
  g.fillRect(-M, -M, DW + M * 2, DH + M * 2);
}

// The Boss (boss.js) in his wing chair at the head of the table, facing down it to the left. The wing hides his face.
const WARM = 'rgba(255,180,110,.6)';
// His size in the body's units, and where his hips sit.
const BOSS_S = 4.6;
const BOSS_X = 736;
const SEAT_Y = 424;
// The chair's back, seat and legs, baked with the hall. The wing and the near armrest go over him live (chairFront).
function bossSeated(g) {
  const F = CHAIR.feet;
  g.fillStyle = '#140b07';
  g.fillRect(784, SEAT_Y + 18, 9, F - SEAT_Y - 18);
  outlined(g, fadeV(g, SEAT_Y + 18, F, '#24150c', '#120a05'), () => {
    g.moveTo(694, SEAT_Y + 20);
    g.lineTo(704, SEAT_Y + 20);
    g.quadraticCurveTo(708, SEAT_Y + 34, 700, SEAT_Y + 38);
    g.lineTo(704, F);
    g.lineTo(690, F);
    g.quadraticCurveTo(696, SEAT_Y + 32, 694, SEAT_Y + 20);
    g.closePath();
  }, 1.4);
  outlined(g, '#1a0d08', () => g.rect(688, SEAT_Y + 12, 106, 10), 1.4);
  outlined(g, fadeV(g, SEAT_Y - 4, SEAT_Y + 14, '#4a1a14', '#2a0d0b'), () => g.roundRect(690, SEAT_Y - 4, 100, 18, 5), 1.6);
  for (let x = 696; x < 788; x += 8) oval(g, '#b08a3a', x, SEAT_Y + 17, 1.1, 1.1);
  // The tall back, buttoned red leather on a carved frame, his crown on the crest over his hat.
  outlined(g, fadeV(g, 214, SEAT_Y, '#2a0f0c', '#170807'), () => g.roundRect(774, 214, 22, SEAT_Y - 210, 6), 2);
  crown(g, 785, 212, 2.2, '#c99a3a', '#1a0d06');
  stroke(g, 'rgba(255,130,50,.55)', 1.6, [[796, 218], [796, SEAT_Y]]);
}
// The wing over his head (only the hat shows above it) and the near armrest, drawn over him. Gradients are cached per canvas (cfade).
const WING = [[782, 238], [716, 244], [686, 284]];
function chairFront(g) {
  const wing = () => {
    g.moveTo(...WING[0]);
    g.quadraticCurveTo(...WING[1], ...WING[2]);
    g.quadraticCurveTo(674, 300, 676, 330);
    g.lineTo(684, 380);
    g.lineTo(782, 388);
    g.closePath();
  };
  outlined(g, cfade(g, 238, 388, '#46191a', '#260b0a'), wing, 2.4);
  g.save();
  g.beginPath();
  wing();
  g.clip();
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = 1;
  g.beginPath();
  for (let k = -6; k < 10; k++) {
    g.moveTo(670, 240 + k * 16);
    g.lineTo(790, 280 + k * 16);
    g.moveTo(790, 240 + k * 16);
    g.lineTo(670, 280 + k * 16);
  }
  g.stroke();
  for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) oval(g, '#b08a3a', 698 + i * 16 + (j % 2) * 8, 262 + j * 15, 1.3, 1.3);
  g.restore();
  for (let k = 0; k <= 14; k++) {
    const u = k / 14;
    const [[x0, y0], [x1, y1], [x2, y2]] = WING;
    oval(g, '#c99a3a', mix(mix(x0, x1, u), mix(x1, x2, u), u), mix(mix(y0, y1, u), mix(y1, y2, u), u), 1.2, 1.2);
  }
  stroke(g, WARM, 1.4, [[780, 239], [716, 246], [686, 285], [676, 320], [682, 372]]);
  outlined(g, '#2a0d0b', () => g.rect(684, 426, 12, 18), 1.4);
  outlined(g, cfade(g, 410, 428, '#4a1a14', '#2a0d0b'), () => g.roundRect(684, 410, 100, 18, 8), 1.8);
  outlined(g, '#3a1410', () => g.arc(690, 419, 11, 0, TAU), 1.8);
  g.strokeStyle = 'rgba(176,138,58,.8)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(690, 419, 5.5, 0, TAU * 0.8);
  g.stroke();
  stroke(g, WARM, 1, [[694, 410.5], [780, 410.5]]);
}

// The Boss live, his cigar hand on the armrest or lifted to his mouth behind the wing, then the wing over him. Returns where the ember is.
function bossLive(g, lift, ember) {
  g.save();
  g.translate(BOSS_X, CHAIR.feet);
  g.scale(-BOSS_S, BOSS_S);
  bossBody(g, { lift });
  g.restore();
  const [gx, gy] = bossGrip(lift);
  const H = [BOSS_X - gx * BOSS_S, CHAIR.feet + gy * BOSS_S];
  const a = mix(Math.PI + 0.15, Math.PI + 0.35, ease(clamp01(lift)));
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const at = (d) => [H[0] + d * ca, H[1] + d * sa];
  const tip = at(60);
  g.lineCap = 'round';
  for (const [c, w] of [[INK, 11], ['#5a3a1e', 8]]) stroke(g, c, w, [at(8), at(57)]);
  stroke(g, '#d9a441', 8, [at(18), at(24)]);
  stroke(g, '#8f8b85', 8, [at(50), at(57)]);
  g.lineCap = 'butt';
  const e = clamp01(ember);
  const [ex, ey] = at(52);
  oval(g, `rgb(255,${Math.round(90 + e * 90)},${Math.round(30 + e * 40)})`, ex, ey, 3.6, 3.6);
  light(g, '255,130,50', tip[0], tip[1], 14 + e * 18, 0.35 + e * 0.5);
  chairFront(g);
  return tip;
}

// Vic (boss.js), side on and facing right: out of the doorway and along the table, his feet planted by the distance walked; he stops and
// takes his hat off to his chest. Drawn live every frame.
const VIC_S = 4.2;
// The box he's drawn in around his feet, frame units at full size.
const MAN_BOX = [-100, -270, 210, 282];
// His walk: out of the doorway (DOOR_SEG along his path) onto the rug, then along the table to MAN_STOP.
const DOOR_MID = (DOOR.x0 + DOOR.x1) / 2;
const DOOR_SEG = 55;
const MAN_PATH = DOOR_SEG + (MAN_STOP - 150);
// A footfall every half stride.
const STEP_PX = (STRIDE.walk * VIC_S) / 2;
// When he walks (ms into the doors beat), and when the hat comes off.
const WALK = [400, 5100];
const HAT = [5200, 5750];

// Linear ramps at both ends and a steady pace between: how far along (0 to 1) at time t of T, ramping up over a ms and down over d ms.
function glide(t, T, a, d) {
  if (t <= 0) return 0;
  if (t >= T) return 1;
  const v = 1 / (T - a / 2 - d / 2);
  if (t < a) return (v * t * t) / (2 * a);
  if (t < T - d) return v * (a / 2 + (t - a));
  const r = T - t;
  return 1 - (v * r * r) / (2 * d);
}

// Where Vic is at ms into the doors beat: how far along his path, where that puts him and how big, and the doorway's glare on him.
function manAt(ms) {
  const s = MAN_PATH * glide(ms - WALK[0], WALK[1] - WALK[0], 700, 900);
  const e = ease(clamp01(s / DOOR_SEG));
  return {
    x: s < DOOR_SEG ? mix(DOOR_MID, 150, e) : 150 + (s - DOOR_SEG),
    feet: mix(HF, LANE, e),
    s: mix(0.9, 1, e),
    dark: 1 - e,
    walking: s > 0 && s < MAN_PATH,
    dist: s,
  };
}

// ---------- 4 The Trophy ----------

// The top of the scope and barrel, for the light sliding along them.
const SHEEN = new Path2D();
SHEEN.rect(400, 254, 266, 16);
SHEEN.rect(540, 287, 372, 6);
SHEEN.rect(404, 280, 136, 6);

function paintRifle(g) {
  const r = seeded(808);
  // The wall: dark vertical boards, a gold rail, the wainscot.
  for (let x = -M; x < DW + M; x += 46) {
    g.fillStyle = (x / 46) % 2 ? '#1b110b' : '#1e130c';
    g.fillRect(x, -M, 46, DH + M * 2);
    g.fillStyle = '#0a0604';
    g.fillRect(x, -M, 1.6, DH + M * 2);
    g.strokeStyle = 'rgba(0,0,0,.22)';
    g.lineWidth = 0.8;
    for (let k = 0; k < 3; k++) {
      const gx = x + 8 + r() * 30;
      g.beginPath();
      g.moveTo(gx, -M);
      for (let y = -M; y < DH + M; y += 40) g.lineTo(gx + Math.sin(y * 0.02 + k) * 3, y);
      g.stroke();
    }
  }
  g.fillStyle = '#2a1a10';
  g.fillRect(-M, 452, DW + M * 2, 10);
  g.fillStyle = '#9a7430';
  g.fillRect(-M, 452, DW + M * 2, 1.4);
  g.fillStyle = '#140c07';
  g.fillRect(-M, 462, DW + M * 2, DH + M);
  // The picture lamp's cone.
  const cone = g.createLinearGradient(0, 100, 0, 470);
  cone.addColorStop(0, 'rgba(255,214,140,.2)');
  cone.addColorStop(1, 'rgba(255,214,140,0)');
  g.globalCompositeOperation = 'lighter';
  fillPts(g, cone, [[392, 100], [608, 100], [800, 470], [200, 470]]);
  light(g, '255,200,130', 500, 290, 330, 0.18, 160);
  g.globalCompositeOperation = 'source-over';
  // The stand: a dark plinth with a brass plate, two brass forks.
  g.fillStyle = '#120a06';
  g.fillRect(150, 474, 700, DH + M);
  g.fillStyle = '#2a1a10';
  g.fillRect(140, 466, 720, 10);
  g.fillStyle = 'rgba(255,214,140,.25)';
  g.fillRect(140, 466, 720, 1.2);
  const plate = g.createLinearGradient(0, 488, 0, 520);
  plate.addColorStop(0, '#e8c070');
  plate.addColorStop(1, '#8a6526');
  g.fillStyle = plate;
  g.fillRect(436, 488, 128, 32);
  g.strokeStyle = '#5a3e14';
  g.lineWidth = 1;
  g.strokeRect(440, 492, 120, 24);
  crown(g, 500, 505, 3, '#5a3e14', null);
  for (const fx of [300, 700]) {
    g.fillStyle = fadeV(g, 330, 466, '#c99a3a', '#6a4a1a');
    g.fillRect(fx - 4, 330, 8, 136);
    g.strokeStyle = '#c99a3a';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(fx - 16, 300);
    g.quadraticCurveTo(fx - 14, 330, fx, 330);
    g.quadraticCurveTo(fx + 14, 330, fx + 16, 300);
    g.stroke();
    g.lineCap = 'butt';
    g.fillStyle = 'rgba(255,240,190,.5)';
    g.fillRect(fx - 3, 334, 1.4, 128);
  }
  // The rifle's soft shadow on the wall behind it.
  for (const [dx, dy, a] of [[14, 22, 0.12], [10, 16, 0.14], [6, 10, 0.16]]) {
    g.globalAlpha = a;
    g.fillStyle = '#000';
    g.fillRect(100 + dx, 276 + dy, 810, 40);
    g.fillRect(400 + dx, 254 + dy, 266, 26);
  }
  g.globalAlpha = 1;
  rifle(g, r);
}

// Parker's rifle, the game's own (heroes.js SNIPER_GUN: navy steel, a long barrel, a gold scope with the star glint), drawn up close.
function rifle(g, r) {
  // The sling hanging under it.
  g.lineCap = 'round';
  for (const [c, w] of [[INK, 11], ['#3a2412', 8.6], ['rgba(255,214,150,.18)', 1.4]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(170, 336);
    g.bezierCurveTo(300, 430, 560, 430, 682, 322);
    g.stroke();
  }
  g.setLineDash([3, 3]);
  g.strokeStyle = 'rgba(255,214,150,.3)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(172, 333);
  g.bezierCurveTo(300, 426, 560, 426, 680, 319);
  g.stroke();
  g.setLineDash([]);
  g.lineCap = 'butt';
  outlined(g, fadeV(g, 386, 400, '#d9a84a', '#7a5420'), () => g.roundRect(391, 397, 18, 14, 2), 1.6);
  // The stock.
  const stock = () => {
    g.moveTo(92, 280);
    g.lineTo(106, 278);
    g.quadraticCurveTo(200, 268, 300, 282);
    g.lineTo(404, 288);
    g.lineTo(404, 318);
    g.quadraticCurveTo(396, 352, 392, 360);
    g.lineTo(366, 360);
    g.quadraticCurveTo(360, 334, 336, 322);
    g.quadraticCurveTo(220, 324, 106, 338);
    g.lineTo(92, 338);
    g.closePath();
  };
  outlined(g, fadeV(g, 270, 360, '#3a4a64', '#141b28'), stock, 3);
  g.save();
  g.beginPath();
  stock();
  g.clip();
  g.fillStyle = '#12161e';
  g.fillRect(90, 270, 16, 80);
  g.strokeStyle = 'rgba(0,0,0,.4)';
  g.lineWidth = 0.7;
  for (let k = -10; k < 10; k++) {
    g.beginPath();
    g.moveTo(340 + k * 6, 318);
    g.lineTo(380 + k * 6, 362);
    g.moveTo(380 + k * 6, 318);
    g.lineTo(340 + k * 6, 362);
    g.stroke();
  }
  g.strokeStyle = 'rgba(220,230,255,.16)';
  for (let i = 0; i < 9; i++) {
    const x = 120 + r() * 240;
    const y = 286 + r() * 34;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 4 + r() * 8, y + (r() - 0.5) * 3);
    g.stroke();
  }
  g.restore();
  g.strokeStyle = 'rgba(255,211,92,.75)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(116, 287);
  g.quadraticCurveTo(200, 277, 300, 290);
  g.lineTo(392, 295);
  g.stroke();
  g.beginPath();
  g.moveTo(116, 330);
  g.quadraticCurveTo(220, 318, 330, 316);
  g.stroke();
  // His initial, inlaid in gold in an oval on the stock.
  g.strokeStyle = 'rgba(255,211,92,.85)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.ellipse(226, 304, 17, 11, 0, 0, TAU);
  g.stroke();
  g.font = 'italic 900 17px Tourney, Sora, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#ffd35c';
  g.fillText('P', 226, 305);
  // The receiver, the bolt and its gold knob, the guard and trigger, the magazine.
  outlined(g, fadeV(g, 284, 312, '#5a6478', '#262c38'), () => g.roundRect(398, 284, 144, 28, 3), 2.4);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(452, 290, 34, 8);
  for (const x of [410, 528]) oval(g, '#8a94a8', x, 304, 2, 2);
  outlined(g, fadeV(g, 278, 288, '#9aa4b8', '#4a5262'), () => g.roundRect(426, 278, 98, 9, 4), 1.8);
  g.lineCap = 'round';
  for (const [c, w] of [[INK, 7], ['#6a7488', 4.6]]) stroke(g, c, w, [[470, 292], [486, 322]]);
  g.lineCap = 'butt';
  outlined(g, fadeV(g, 318, 334, '#ffe08a', '#a8701a'), () => g.arc(488, 326, 7, 0, TAU), 2);
  g.fillStyle = 'rgba(255,255,255,.6)';
  g.fillRect(484, 321, 3, 2);
  g.strokeStyle = INK;
  g.lineWidth = 5.6;
  g.beginPath();
  g.moveTo(410, 312);
  g.quadraticCurveTo(414, 340, 440, 340);
  g.quadraticCurveTo(458, 340, 458, 312);
  g.stroke();
  g.strokeStyle = '#3a4252';
  g.lineWidth = 3.4;
  g.stroke();
  stroke(g, '#2a303c', 3, [[430, 312], [434, 330]]);
  outlined(g, '#1e232c', () => g.roundRect(470, 312, 32, 30, 3), 2);
  // The fore-end, chequered.
  const fore = () => g.roundRect(540, 292, 166, 28, 10);
  outlined(g, fadeV(g, 292, 320, '#33425a', '#141b28'), fore, 2.6);
  g.save();
  g.beginPath();
  fore();
  g.clip();
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = 0.7;
  for (let k = 0; k < 30; k++) {
    g.beginPath();
    g.moveTo(560 + k * 6, 292);
    g.lineTo(590 + k * 6, 322);
    g.moveTo(590 + k * 6, 292);
    g.lineTo(560 + k * 6, 322);
    g.stroke();
  }
  g.restore();
  oval(g, '#8a94a8', 682, 320, 3, 3);
  // The barrel, fluted, and its muzzle brake.
  outlined(g, fadeV(g, 286, 302, '#8a94a8', '#323a48'), () => {
    g.moveTo(540, 286);
    g.lineTo(882, 289);
    g.lineTo(882, 300);
    g.lineTo(540, 304);
    g.closePath();
  }, 2.2);
  for (const y of [292, 295.5, 299]) stroke(g, 'rgba(0,0,0,.35)', 0.7, [[712, y], [868, y - (y - 295) * 0.1]]);
  stroke(g, 'rgba(255,255,255,.4)', 0.9, [[544, 287.6], [878, 290]]);
  outlined(g, fadeV(g, 284, 306, '#5a6478', '#1e232c'), () => g.roundRect(880, 284, 32, 22, 3), 2.2);
  g.fillStyle = '#0a0c10';
  for (const x of [886, 894, 902]) g.fillRect(x, 287, 3, 16);
  // The scope: its rings, the gold tube, the turret, the bells and the lenses.
  for (const x of [446, 566]) outlined(g, '#2a303c', () => g.roundRect(x - 9, 262, 18, 26, 3), 2);
  const tube = fadeV(g, 258, 282, '#ffe8a0', '#8a5416');
  outlined(g, tube, () => g.roundRect(430, 262, 176, 15, 6), 2.4);
  outlined(g, tube, () => {
    g.moveTo(404, 258);
    g.lineTo(434, 261);
    g.lineTo(434, 278);
    g.lineTo(404, 281);
    g.closePath();
  }, 2.4);
  outlined(g, tube, () => {
    g.moveTo(600, 262);
    g.lineTo(636, 253);
    g.lineTo(666, 253);
    g.lineTo(666, 285);
    g.lineTo(636, 285);
    g.lineTo(600, 277);
    g.closePath();
  }, 2.4);
  outlined(g, tube, () => g.roundRect(510, 244, 20, 19, 3), 2);
  g.strokeStyle = 'rgba(80,46,10,.6)';
  g.lineWidth = 0.8;
  for (let x = 513; x < 528; x += 2.4) {
    g.beginPath();
    g.moveTo(x, 246);
    g.lineTo(x, 253);
    g.stroke();
  }
  outlined(g, tube, () => g.arc(520, 279, 7, 0, TAU), 1.6);
  stroke(g, 'rgba(255,255,255,.55)', 1.2, [[436, 264.6], [600, 264.6]]);
  stroke(g, 'rgba(255,255,255,.4)', 1, [[640, 255.6], [664, 255.6]]);
  stroke(g, 'rgba(90,50,10,.5)', 1, [[434, 275], [602, 275]]);
  outlined(g, '#0c1426', () => g.ellipse(667, 269, 3.4, 14, 0, 0, TAU), 1.6);
  stroke(g, 'rgba(255,241,184,.6)', 1, [[667, 260], [667, 266]]);
  outlined(g, '#0c1426', () => g.ellipse(403, 269.5, 2.4, 10.6, 0, 0, TAU), 1.4);
  // The star engraved near the bell, the game's mark on this rifle.
  g.save();
  g.translate(585, 269.5);
  g.fillStyle = 'rgba(90,50,10,.8)';
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * TAU;
    const rr = i % 2 ? 2 : 4.6;
    g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  g.closePath();
  g.fill();
  g.restore();
}

// ---------- 7 The Ash ----------

const ASHTRAY = { x: 520, y: 404 };
// The hand turns about the wrist when he taps.
const WRIST = [770, 296];
function paintAsh(g) {
  const r = seeded(611);
  g.fillStyle = fadeV(g, -M, 330, '#0b0705', '#1c110a');
  g.fillRect(-M, -M, DW + M * 2, 400);
  // The hall behind, out of focus: candles and fire as soft discs.
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 22; i++) {
    const x = -M + r() * (DW + M * 2);
    const y = 40 + r() * 270;
    const rad = 12 + r() * 40;
    const warm = r() < 0.75;
    const gl = g.createRadialGradient(x, y, rad * 0.6, x, y, rad);
    gl.addColorStop(0, `rgba(${warm ? '255,200,120' : '255,120,60'},${(0.08 + r() * 0.2).toFixed(2)})`);
    gl.addColorStop(1, 'rgba(255,180,100,0)');
    g.fillStyle = gl;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  g.globalCompositeOperation = 'source-over';
  // The table: polished, with the candles streaking down it.
  g.fillStyle = fadeV(g, 330, DH + M, '#2a180d', '#0c0603');
  g.fillRect(-M, 330, DW + M * 2, DH + M);
  g.fillStyle = 'rgba(255,200,140,.25)';
  g.fillRect(-M, 330, DW + M * 2, 1.2);
  g.strokeStyle = 'rgba(0,0,0,.25)';
  g.lineWidth = 1;
  for (let k = 0; k < 16; k++) {
    const y = 340 + k * 14 + r() * 6;
    g.beginPath();
    g.moveTo(-M, y);
    for (let x = -M; x < DW + M; x += 60) g.lineTo(x, y + Math.sin(x * 0.01 + k) * 2);
    g.stroke();
  }
  for (let i = 0; i < 8; i++) light(g, '255,190,120', -40 + r() * 1040, 360 + r() * 40, 20, 0.12, 60);
  // The ashtray: heavy cut crystal, two old butts in it.
  const { x, y } = ASHTRAY;
  oval(g, 'rgba(0,0,0,.55)', x + 10, y + 42, 140, 26);
  const body = new Path2D();
  body.ellipse(x, y, 128, 30, 0, 0, Math.PI);
  body.lineTo(x - 112, y + 34);
  body.ellipse(x, y + 34, 112, 22, 0, Math.PI, 0, true);
  body.closePath();
  g.fillStyle = 'rgba(150,170,190,.2)';
  g.fill(body);
  g.save();
  g.clip(body);
  for (let k = -7; k <= 7; k++) {
    const fx = x + k * 17;
    g.fillStyle = k % 2 ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.18)';
    g.fillRect(fx - 7, y, 14, 60);
  }
  light(g, '255,200,130', x - 60, y + 26, 50, 0.25, 12);
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,.35)';
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(x, y + 34, 112, 22, 0, 0, Math.PI);
  g.stroke();
  oval(g, 'rgba(190,205,220,.24)', x, y, 128, 30);
  oval(g, 'rgba(14,10,8,.86)', x, y, 98, 21);
  for (let i = 0; i < 26; i++) {
    const v = Math.round(110 + r() * 60);
    oval(g, `rgba(${v},${v - 4},${v - 8},.6)`, x - 60 + r() * 120, y - 6 + r() * 14, 3 + r() * 9, 1.4 + r() * 3);
  }
  for (const [bx, by, a] of [[x - 40, y + 2, 0.3], [x + 34, y - 4, -0.5]]) {
    g.save();
    g.translate(bx, by);
    g.rotate(a);
    outlined(g, '#4a2e18', () => g.roundRect(-14, -3, 26, 6, 2), 1.4);
    g.fillStyle = '#d9a441';
    g.fillRect(4, -3, 4, 6);
    g.fillStyle = '#6a6460';
    g.fillRect(-14, -3, 4, 6);
    g.restore();
  }
  g.strokeStyle = 'rgba(255,255,255,.6)';
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(x, y, 128, 30, 0, Math.PI * 0.05, Math.PI * 0.95);
  g.stroke();
  g.lineWidth = 1;
  g.strokeStyle = 'rgba(255,255,255,.35)';
  g.beginPath();
  g.ellipse(x, y, 128, 30, 0, Math.PI * 1.05, Math.PI * 1.95);
  g.stroke();
  for (const a of [Math.PI * 1.15, Math.PI * 1.5, Math.PI * 1.85]) {
    const nx = x + Math.cos(a) * 128;
    const ny = y + Math.sin(a) * 30;
    oval(g, 'rgba(8,6,5,.9)', nx, ny + 1, 8, 4);
  }
  for (const [px, py] of [[x - 90, y + 14], [x + 70, y + 24], [x - 20, y + 28]]) {
    g.fillStyle = 'rgba(255,246,220,.9)';
    g.fillRect(px - 1, py - 1, 2, 2);
    light(g, '255,220,170', px, py, 8, 0.4);
  }
  const v = g.createRadialGradient(560, 320, 200, 560, 320, 620);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.55)');
  g.fillStyle = v;
  g.fillRect(-M, -M, DW + M * 2, DH + M * 2);
}

// The cigar in his hand: held in his fist, its lit end over the tray, sloping down to it. d runs from the hand outward.
const CIG = { x: 712, y: 302, a: 0.12 };
const cigarAt = (d) => [CIG.x - d * Math.cos(CIG.a), CIG.y + d * Math.sin(CIG.a)];
const CIG_LEAF = 116;
const CIG_ASH = 26;
// How far the hand sits lower in the frame than it's drawn, so the cigar's end hangs over the tray.
const HAND_DY = 34;
// Across the cigar at d: a short stroke from its top edge to its bottom.
const across = (d, k = 1) => {
  const [x, y] = cigarAt(d);
  return [[x - Math.sin(CIG.a) * 11 * k, y - Math.cos(CIG.a) * 11 * k], [x + Math.sin(CIG.a) * 11 * k, y + Math.cos(CIG.a) * 11 * k]];
};
// His hand up close, the ink mitten of the reworked body: coat sleeve, white cuff and gold link, the cigar through his fist with its crown
// band, the signet with his crown on the lobe over it.
function bossHand(g, broke, ember) {
  for (const [c, w] of [[INK, 76], ['#1b1c21', 72]]) stroke(g, c, w, [[1040, 250], [800, 292]]);
  stroke(g, 'rgba(255,180,110,.5)', 1.6, [[1040, 214], [800, 257]]);
  outlined(g, '#ece4d2', () => {
    g.moveTo(802, 256);
    g.lineTo(786, 260);
    g.lineTo(790, 334);
    g.lineTo(808, 330);
    g.closePath();
  }, 2);
  outlined(g, '#ecbd4c', () => g.ellipse(798, 298, 5, 7, 0.1, 0, TAU), 1.4);
  // The fist behind the cigar, lit warm along its top by the fire.
  const MITT = '#1d1b1a';
  outlined(g, MITT, () => g.ellipse(752, 304, 46, 42, -0.1, 0, TAU), 3.2);
  g.strokeStyle = 'rgba(255,170,100,.35)';
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(752, 304, 41, 37, -0.1, -2.7, -0.9);
  g.stroke();
  // The cigar: dark leaf with its veins, a gold band with his crown, the burning ring, and the long ash until he taps it off.
  const leaf = broke ? CIG_LEAF + 4 : CIG_LEAF;
  for (const [c, w] of [[INK, 25], ['#5b3a1f', 22]]) stroke(g, c, w, [cigarAt(-4), cigarAt(leaf)]);
  for (let d = 34; d < leaf - 10; d += 14) stroke(g, 'rgba(0,0,0,.26)', 0.9, [across(d, 0.9)[0], across(d + 8, 0.9)[1]]);
  stroke(g, 'rgba(255,220,170,.25)', 2, [[cigarAt(0)[0], cigarAt(0)[1] - 7.5], [cigarAt(leaf - 4)[0], cigarAt(leaf - 4)[1] - 7.5]]);
  stroke(g, '#d9a441', 22, [cigarAt(12), cigarAt(28)]);
  stroke(g, 'rgba(255,240,190,.55)', 1.2, [[cigarAt(12)[0], cigarAt(12)[1] - 9], [cigarAt(28)[0], cigarAt(28)[1] - 9]]);
  crown(g, cigarAt(20)[0], cigarAt(20)[1], 1.8, '#5a3e14', null);
  const e = clamp01(ember);
  if (broke) {
    // The bare end after the tap: a charred rim, a glowing coal face with brighter flecks, a film of new ash.
    stroke(g, '#2e2420', 22, [cigarAt(leaf - 7), cigarAt(leaf)]);
    const [fx, fy] = cigarAt(leaf + 1);
    oval(g, '#3a2c26', fx, fy, 4.6, 11.2, -CIG.a);
    oval(g, `rgb(255,${Math.round(70 + e * 50)},${Math.round(20 + e * 20)})`, fx - 0.6, fy, 3.4, 9.4, -CIG.a);
    for (const [dy, s] of [[-5, 1.4], [-1, 1.8], [3, 1.3], [6.5, 1]]) oval(g, '#ffd35c', fx - 1.2, fy + dy, s * 0.8, s, -CIG.a);
    for (const dy of [-8, 2, 8]) oval(g, 'rgba(200,196,190,.7)', fx - 2.6, fy + dy, 1.2, 0.9);
  } else stroke(g, `rgb(255,${Math.round(80 + e * 80)},40)`, 22, [cigarAt(leaf - 5), cigarAt(leaf)]);
  if (!broke) {
    stroke(g, '#9a958e', 22, [cigarAt(leaf), cigarAt(leaf + CIG_ASH)]);
    for (const d of [leaf + 7, leaf + 14, leaf + 21]) stroke(g, 'rgba(60,56,52,.5)', 1.2, across(d));
    stroke(g, 'rgba(235,232,226,.55)', 3, [[cigarAt(leaf)[0], cigarAt(leaf)[1] - 8], [cigarAt(leaf + CIG_ASH)[0], cigarAt(leaf + CIG_ASH)[1] - 8]]);
    oval(g, '#9a958e', cigarAt(leaf + CIG_ASH)[0], cigarAt(leaf + CIG_ASH)[1], 3.5, 11, -CIG.a);
  }
  const tip = cigarAt(broke ? leaf + 2 : leaf);
  light(g, '255,120,40', tip[0], tip[1], 30 + e * 22, (0.4 + e * 0.5) * (broke ? 1 : 0.55));
  // The lobe of the mitten closed over the cigar, its shine.
  g.lineCap = 'round';
  stroke(g, INK, 32, [[752, 288], [714, 292]]);
  stroke(g, MITT, 26, [[752, 288], [714, 292]]);
  g.lineCap = 'butt';
  oval(g, 'rgba(255,255,255,.12)', 736, 281, 16, 4.5, -0.05);
  oval(g, 'rgba(255,255,255,.1)', 744, 276, 22, 8, -0.3);
  // His signet on the lobe, the crown on its face.
  g.save();
  g.translate(722, 291);
  outlined(g, cfade(g, -9, 9, '#ffe08a', '#a8701a'), () => g.roundRect(-4, -8.5, 8, 17, 3), 1.6);
  outlined(g, '#ecbd4c', () => g.ellipse(0, -10, 7.5, 4.2, 0, 0, TAU), 1.4);
  crown(g, 0, -10.2, 1.15, '#7a4e12', null);
  g.fillStyle = 'rgba(255,255,255,.7)';
  g.fillRect(-4, -12.6, 3, 1);
  g.restore();
  return tip;
}

// ---------- 8, 10, 11, 12 The Cave ----------

const CAVE = { x0: 204, x1: 418, top: 232, floor: 424, mid: 311 };
const LAMP = { x: 444, y: 276 };
const SPECK = { x: 798, y: 130 };
const YOU_X = 652;
const YOU_GONE = 300;
const YOU_SCALE = 2.05;
const GRASS = [[128, 0.8], [470, 1], [512, 0.7], [560, 1.1], [612, 0.9], [700, 1.2], [742, 0.8], [806, 1], [880, 1.2], [930, 0.9]];

function paintDusk(g) {
  const r = seeded(3301);
  const sky = g.createLinearGradient(0, -M, 0, 470);
  sky.addColorStop(0, '#081022');
  sky.addColorStop(0.35, '#121d38');
  sky.addColorStop(0.58, '#26293a');
  sky.addColorStop(0.72, '#5a3b2c');
  sky.addColorStop(0.83, '#a5582a');
  sky.addColorStop(0.92, '#de8a42');
  sky.addColorStop(1, '#f2b766');
  g.fillStyle = sky;
  g.fillRect(-M, -M, DW + M * 2, DH + M * 2);
  for (let i = 0; i < 46; i++) {
    g.fillStyle = `rgba(255,246,220,${(0.2 + r() * 0.5).toFixed(2)})`;
    const s = 0.6 + r() * 0.8;
    g.fillRect(-M + r() * (DW + M * 2), -M + r() ** 1.8 * 200, s, s);
  }
  for (const [x, y, w, h] of [[620, 300, 300, 8], [840, 262, 220, 6], [380, 330, 260, 7], [700, 352, 340, 9], [130, 280, 240, 6]]) {
    oval(g, 'rgba(30,32,44,.5)', x, y, w / 2, h);
    oval(g, 'rgba(255,170,90,.42)', x + 6, y + h * 0.5, w * 0.42, h * 0.38);
  }
  // His peak, far off, and his lodge on it with the one lit window.
  const peak = jag(r, [[540, 480], [640, 380], [700, 300], [740, 222], [772, 152], [790, 134], [812, 136], [834, 170], [870, 240], [920, 300], [DW + M + 10, 362]], 3, 6);
  hill(g, peak, '#1b2133', 520);
  stroke(g, 'rgba(240,160,90,.3)', 1, peak.slice(0, Math.floor(peak.length * 0.5)));
  fillPts(g, '#121624', [[784, 136], [798, 123], [812, 136]]);
  g.fillStyle = '#121624';
  g.fillRect(785, 134, 26, 4);
  g.fillRect(808, 120, 7, 16);
  fillPts(g, '#121624', [[806, 121], [811.5, 111], [817, 121]]);
  g.fillRect(788, 124, 2.4, 6);
  g.fillStyle = '#ffd36a';
  g.fillRect(SPECK.x - 1, SPECK.y - 1, 2, 2);
  light(g, '255,190,90', SPECK.x, SPECK.y, 9, 0.6);
  // A thin grey thread of his chimney's smoke.
  g.strokeStyle = 'rgba(160,150,150,.25)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(789, 123);
  g.bezierCurveTo(796, 110, 790, 100, 806, 88);
  g.stroke();
}

function paintRidges(g) {
  const r = seeded(7120);
  const far = skyline(r, 438, 6, 10, [[120, 30, 140], [420, 22, 120], [640, 18, 90]]);
  hill(g, far, '#2a1e1c');
  stroke(g, 'rgba(255,170,100,.3)', 1, far);
  const near = skyline(r, 458, 5, 8, [[80, 20, 120], [520, 14, 140], [900, 26, 120]]);
  hill(g, near, '#1a1312');
  g.fillStyle = '#120d0c';
  for (let i = 0; i < near.length; i += 2) {
    if (r() < 0.45) continue;
    const [x, y] = near[i];
    const h = 8 + r() * 12;
    fillPts(g, '#120d0c', [[x - h * 0.3, y + 2], [x, y - h], [x + h * 0.3, y + 2]]);
  }
  for (const [x, y, w] of [[300, 466, 260], [760, 470, 300], [40, 462, 200]]) oval(g, 'rgba(240,170,110,.08)', x, y, w, 8);
}

function paintCliff(g) {
  const r = seeded(5150);
  // The ground and the track up to the cave.
  g.fillStyle = fadeV(g, 424, DH + M, '#2c2016', '#0e0a07');
  g.fillRect(-M, 424, DW + M * 2, DH + M);
  stroke(g, 'rgba(255,190,120,.3)', 1.2, [[600, 424], [DW + M, 424]]);
  stroke(g, 'rgba(255,190,120,.12)', 1, [[CAVE.x1, 424], [600, 424]]);
  for (let i = 0; i < 9; i++) {
    const y = 432 + i * 9 + r() * 4;
    stroke(g, 'rgba(0,0,0,.22)', 1, [[-M + r() * 200, y], [400 + r() * 500, y + (r() - 0.5) * 3]]);
  }
  for (let i = 0; i < 70; i++) {
    const x = -M + r() * (DW + M * 2);
    const y = 428 + r() * 90;
    const s = 1 + r() * 3.4;
    oval(g, '#1a120c', x, y, s * 1.3, s * 0.7);
    oval(g, 'rgba(255,190,120,.18)', x - s * 0.2, y - s * 0.35, s * 0.7, s * 0.25);
  }
  // The cliff wall, lit from the sunset on its right.
  const face = jag(r, [[548, -M], [556, 30], [540, 80], [570, 140], [552, 200], [588, 260], [574, 320], [604, 372], [596, 425]], 3, 14);
  const wallPath = new Path2D();
  wallPath.moveTo(-M, -M);
  for (const [x, y] of face) wallPath.lineTo(x, y);
  wallPath.lineTo(-M, 425);
  wallPath.closePath();
  const sh = g.createLinearGradient(0, 0, 600, 0);
  sh.addColorStop(0, '#140e0b');
  sh.addColorStop(0.7, '#2a1e17');
  sh.addColorStop(1, '#3e2a1e');
  g.fillStyle = sh;
  g.fill(wallPath);
  g.save();
  g.clip(wallPath);
  for (let k = -10; k < 26; k++) {
    const y0 = k * 26;
    const pts = [];
    for (let x = -M; x < 620; x += 30) pts.push([x, y0 + x * 0.32 + Math.sin(x * 0.03 + k) * 5]);
    stroke(g, 'rgba(0,0,0,.26)', 1.4, pts);
    stroke(g, 'rgba(255,180,110,.05)', 1, pts.map(([x, y]) => [x, y + 2]));
  }
  for (let i = 0; i < 16; i++) {
    let x = 40 + r() * 520;
    let y = -40 + r() * 400;
    const pts = [[x, y]];
    for (let k = 0; k < 5; k++) pts.push([(x += (r() - 0.5) * 16), (y += 10 + r() * 14)]);
    stroke(g, 'rgba(0,0,0,.45)', 1.1, pts);
  }
  g.restore();
  stroke(g, 'rgba(255,170,100,.5)', 1.6, face);
  for (const [x, y] of face.filter((_, i) => i % 3 === 1)) {
    for (let k = 0; k < 4; k++) stroke(g, k % 2 ? '#4a4424' : '#3a3a1e', 1, [[x - 4 + k * 2, y + 1], [x - 6 + k * 3, y - 5 - r() * 4]]);
  }
  // The cave mouth, and the tunnel's own timbers going back into the dark.
  const { x0, x1, top, floor, mid } = CAVE;
  const mouth = new Path2D();
  mouth.moveTo(x0, floor + 1);
  mouth.lineTo(x0 + 2, 300);
  mouth.quadraticCurveTo(x0 + 8, top + 4, mid, top);
  mouth.quadraticCurveTo(x1 - 8, top + 4, x1 - 2, 300);
  mouth.lineTo(x1, floor + 1);
  mouth.closePath();
  const dark = g.createRadialGradient(mid, 380, 10, mid, 350, 210);
  dark.addColorStop(0, '#000');
  dark.addColorStop(0.55, '#040201');
  dark.addColorStop(1, '#140d09');
  g.fillStyle = dark;
  g.fill(mouth);
  g.save();
  g.clip(mouth);
  for (const [k, a] of [[0.36, 0.35], [0.6, 0.6]]) {
    const cx = mid;
    const fy = floor - 4;
    const w = (x1 - x0) * k;
    const h = (floor - top) * k;
    g.fillStyle = `rgba(42,28,18,${a})`;
    g.fillRect(cx - w / 2, fy - h, 9 * k, h);
    g.fillRect(cx + w / 2 - 9 * k, fy - h, 9 * k, h);
    g.fillRect(cx - w / 2 - 6 * k, fy - h, w + 12 * k, 10 * k);
  }
  g.restore();
  g.strokeStyle = 'rgba(255,170,100,.14)';
  g.lineWidth = 1.2;
  g.stroke(mouth);
  // The timber frame at the mouth, his crown painted on the lintel.
  const wood = fadeV(g, 236, 424, '#5a3e26', '#2e1e12');
  for (const px of [194, 408]) {
    outlined(g, wood, () => g.rect(px, 252, 18, 172), 2);
    for (let k = 0; k < 4; k++) stroke(g, 'rgba(0,0,0,.3)', 0.8, [[px + 4 + k * 3.4, 258], [px + 3 + k * 3.4, 420]]);
  }
  outlined(g, fadeV(g, 234, 258, '#6a4a2c', '#3a2616'), () => g.rect(178, 234, 266, 22), 2.2);
  for (let k = 0; k < 3; k++) stroke(g, 'rgba(0,0,0,.3)', 0.8, [[182, 240 + k * 5], [440, 241 + k * 5]]);
  for (const px of [186, 432]) {
    g.fillStyle = '#1a1714';
    g.fillRect(px - 3, 232, 8, 26);
    oval(g, '#6a6460', px + 1, 238, 1.4, 1.4);
    oval(g, '#6a6460', px + 1, 250, 1.4, 1.4);
  }
  crown(g, mid, 246, 3.2, 'rgba(201,154,58,.72)', null);
  for (const dx of [-6, 1, 8]) stroke(g, 'rgba(201,154,58,.45)', 1, [[mid + dx, 250], [mid + dx, 254 + Math.abs(dx) * 0.4]]);
  for (let k = 0; k < 12; k++) stroke(g, k % 2 ? '#3a4424' : '#2a3418', 1.4, [[184 + k * 22, 234], [180 + k * 22 + r() * 6, 228 - r() * 4]]);
  // The lantern's bracket and cage (its flame is live).
  stroke(g, '#15100c', 2, [[426, 262], [LAMP.x + 2, 262], [LAMP.x + 2, LAMP.y - 10]]);
  outlined(g, 'rgba(255,200,120,.32)', () => g.roundRect(LAMP.x - 5, LAMP.y - 9, 14, 20, 2), 1.6);
  stroke(g, '#15100c', 1.4, [[LAMP.x + 2, LAMP.y - 9], [LAMP.x + 2, LAMP.y + 11]]);
  fillPts(g, '#15100c', [[LAMP.x - 6, LAMP.y - 9], [LAMP.x + 2, LAMP.y - 15], [LAMP.x + 10, LAMP.y - 9]]);
  g.fillStyle = '#15100c';
  g.fillRect(LAMP.x - 6, LAMP.y + 10, 16, 3);
  // A crate and a coil of rope by the mouth.
  outlined(g, fadeV(g, 394, 424, '#4a3220', '#2a1c12'), () => g.rect(452, 394, 40, 30), 2);
  for (const y of [404, 414]) stroke(g, 'rgba(0,0,0,.4)', 1, [[453, y], [491, y]]);
  stroke(g, 'rgba(0,0,0,.4)', 1.4, [[452, 394], [492, 424]]);
  for (const rr of [9, 6.5, 4]) {
    g.strokeStyle = '#6a5232';
    g.lineWidth = 2.2;
    g.beginPath();
    g.ellipse(512, 420, rr * 1.4, rr * 0.5, 0, 0, TAU);
    g.stroke();
  }
  // Big dark boulders in the front corners.
  fillPts(g, '#0b0806', [[-M, 476], [30, 462], [96, 470], [138, 500], [150, DH + M], [-M, DH + M]]);
  stroke(g, 'rgba(255,170,100,.2)', 1.2, [[30, 462], [96, 470], [138, 500]]);
  fillPts(g, '#0b0806', [[860, DH + M], [872, 508], [920, 490], [990, 496], [DW + M, 500], [DW + M, DH + M]]);
  stroke(g, 'rgba(255,170,100,.25)', 1.2, [[872, 508], [920, 490], [990, 496]]);
}

// ---------- 9 The File ----------

const FOLDER = { x: 480, y: 300, a: -0.026 };
const PHOTO1 = { x: -160, y: -62, w: 252, h: 196, a: 0.04 };
const PHOTO2 = { x: -158, y: 110, w: 230, h: 104, a: -0.05 };
// Where the lit window falls in the lodge photo, from the frame region it shows.
const SHOT1 = [420, 110, 300, 230];
const SHOT2 = [250, 220, 500, 205];
const intoFolder = (g) => {
  g.translate(FOLDER.x, FOLDER.y);
  g.rotate(FOLDER.a);
};
const intoPhoto = (g, p) => {
  g.translate(p.x, p.y);
  g.rotate(p.a);
};

// A region of the frame from a baked still, drawn into a rectangle.
function crop(g, c, [sx, sy, sw, sh], dx, dy, dw, dh) {
  const k = c.width / (DW + M * 2);
  g.drawImage(c, (sx + M) * k, (sy + M) * k, sw * k, sh * k, dx, dy, dw, dh);
}

function photo(g, p, paint) {
  g.save();
  intoPhoto(g, p);
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(-p.w / 2 + 5, -p.h / 2 + 7, p.w, p.h);
  g.fillStyle = '#ece4cf';
  g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
  const b = 9;
  g.save();
  g.beginPath();
  g.rect(-p.w / 2 + b, -p.h / 2 + b, p.w - b * 2, p.h - b * 2);
  g.clip();
  paint(-p.w / 2 + b, -p.h / 2 + b, p.w - b * 2, p.h - b * 2);
  g.fillStyle = 'rgba(255,226,170,.1)';
  g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
  g.restore();
  g.restore();
}

function paintFile(g, get) {
  // Behind it, the cave at dusk, out of focus: the stills shrunk right down and stretched back up.
  const small = canvas(96, 54);
  const sg = small.getContext('2d');
  for (const n of ['dusk', 'ridges', 'cliff']) sg.drawImage(get(n), 0, 0, 96, 54);
  const mid = canvas(240, 135);
  const mg = mid.getContext('2d');
  mg.imageSmoothingQuality = 'high';
  mg.drawImage(small, 0, 0, 240, 135);
  g.imageSmoothingQuality = 'high';
  g.drawImage(mid, -M, -M, DW + M * 2, DH + M * 2);
  g.fillStyle = 'rgba(8,5,3,.5)';
  g.fillRect(-M, -M, DW + M * 2, DH + M * 2);
  g.save();
  intoFolder(g);
  // The folder: black leather, bronze stitching and corners.
  g.fillStyle = 'rgba(0,0,0,.55)';
  g.beginPath();
  g.roundRect(-318, -182, 646, 390, 14);
  g.fill();
  g.fillStyle = fadeV(g, -190, 194, '#24201b', '#120f0c');
  g.beginPath();
  g.roundRect(-322, -192, 644, 386, 12);
  g.fill();
  g.strokeStyle = '#060708';
  g.lineWidth = 2;
  g.stroke();
  g.setLineDash([5, 4]);
  g.strokeStyle = 'rgba(185,138,62,.5)';
  g.lineWidth = 1;
  g.beginPath();
  g.roundRect(-310, -180, 620, 362, 8);
  g.stroke();
  g.setLineDash([]);
  for (const [cx, cy, sx, sy] of [[-322, -192, 1, 1], [322, -192, -1, 1], [-322, 194, 1, -1], [322, 194, -1, -1]]) {
    fillPts(g, '#7a5a2a', [[cx, cy], [cx + sx * 34, cy], [cx, cy + sy * 34]]);
    stroke(g, 'rgba(255,220,150,.5)', 1, [[cx + sx * 34, cy], [cx, cy + sy * 34]]);
  }
  const crease = g.createLinearGradient(-30, 0, 30, 0);
  crease.addColorStop(0, 'rgba(0,0,0,0)');
  crease.addColorStop(0.5, 'rgba(0,0,0,.55)');
  crease.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = crease;
  g.fillRect(-30, -192, 60, 386);
  // The left page: the two photos, clipped on.
  photo(g, PHOTO1, (x, y, w, h) => {
    for (const n of ['sky', 'range', 'peak']) crop(g, get(n), SHOT1, x, y, w, h);
  });
  photo(g, PHOTO2, (x, y, w, h) => crop(g, get('rifle'), SHOT2, x, y, w, h));
  for (const [p, ox, oy] of [[PHOTO1, -96, -98], [PHOTO2, -84, -52]]) {
    g.save();
    intoPhoto(g, p);
    g.translate(ox, oy);
    for (const [c, w] of [['rgba(0,0,0,.4)', 3.4], ['#c9a14a', 2.2], ['rgba(255,240,200,.6)', 0.7]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.roundRect(-5, -10, 10, 36, 5);
      g.roundRect(-2.6, -6, 5.2, 24, 2.6);
      g.stroke();
    }
    g.restore();
  }
  // The right page: the typed sheet with the agency's seal; its words are typed live.
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(12, -170, 302, 356);
  const paper = g.createLinearGradient(6, 0, 308, 0);
  paper.addColorStop(0, '#d9cfb4');
  paper.addColorStop(0.12, '#efe6cf');
  paper.addColorStop(0.9, '#f2ead6');
  paper.addColorStop(1, '#ddd2b6');
  g.fillStyle = paper;
  g.fillRect(6, -176, 302, 356);
  const r = seeded(4242);
  for (let i = 0; i < 400; i++) {
    g.fillStyle = `rgba(120,100,70,${(r() * 0.08).toFixed(3)})`;
    g.fillRect(6 + r() * 302, -176 + r() * 356, 1, 1);
  }
  g.strokeStyle = 'rgba(169,121,40,.8)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(262, -134, 20, 0, TAU);
  g.stroke();
  g.lineWidth = 0.7;
  g.beginPath();
  g.arc(262, -134, 16.5, 0, TAU);
  g.stroke();
  g.fillStyle = 'rgba(169,121,40,.8)';
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * TAU;
    const rr = i % 2 ? 4.6 : 11;
    g.lineTo(262 + Math.cos(a) * rr, -134 + Math.sin(a) * rr);
  }
  g.closePath();
  g.fill();
  g.restore();
  // Your gloved thumbs on the folder's bottom edge.
  for (const [tx, ty, a] of [[-250, 186, -0.35], [250, 186, 0.35]]) {
    g.save();
    intoFolder(g);
    g.translate(tx, ty);
    g.rotate(a);
    outlined(g, fadeV(g, -20, 30, '#4a3424', '#1e150e'), () => g.roundRect(-16, -14, 32, 60, 14), 2.4);
    stroke(g, 'rgba(255,220,170,.25)', 1.2, [[-10, -8], [6, -11]]);
    g.setLineDash([2, 2]);
    stroke(g, 'rgba(0,0,0,.45)', 0.8, [[-12, 6], [12, 6]]);
    g.setLineDash([]);
    g.restore();
  }
}

// The stills, what each is painted from, how sharp, and the last beat that draws it (then it's let go).
const STILLS = {
  sky: { res: 0.7, paint: paintSky, last: 'peak' },
  range: { res: 0.8, paint: paintRange, last: 'peak' },
  peak: { res: 1, paint: paintPeak, last: 'peak' },
  hall: { res: 1.18, paint: paintHall, last: 'answer' },
  hallFront: { res: 1.18, paint: paintHallFront, last: 'answer' },
  rifle: { res: 1.2, paint: paintRifle, last: 'rifle' },
  ash: { res: 1, paint: paintAsh, last: 'ash' },
  dusk: { res: 0.7, paint: paintDusk, last: 'title' },
  ridges: { res: 0.85, paint: paintRidges, last: 'title' },
  cliff: { res: 1, paint: paintCliff, last: 'title' },
  file: { res: 1, paint: paintFile, last: 'file' },
};
const ORDER = ['sky', 'range', 'peak', 'hall', 'hallFront', 'rifle', 'ash', 'dusk', 'ridges', 'cliff', 'file'];
const BEAT_AT = Object.fromEntries(BEATS.map((b, i) => [b.k, i]));

// ---------- The scene ----------

// onDone runs once, whether it finished or was skipped.
// short (Nov 15, after The Drop): only the lodge, from the peak to the ash, Vic's line about the blown wall, then black (Area 2 next).
export function createIntro(name, onDone, short = false) {
  const beats = short ? BEATS.filter((b) => SHORT.has(b.k)).map((b) => (b.k === 'doors' ? { ...b, line: { ...b.line, text: SHORT_MAN_LINE } } : b)) : BEATS;
  const beatAt = Object.fromEntries(beats.map((b, i) => [b.k, i]));
  const order = short ? ORDER.filter((n) => SHORT_STILLS.has(n)) : ORDER;
  const you = name || 'You';
  document.fonts?.load?.('italic 900 40px Tourney');
  document.fonts?.load?.('600 16px Sora');
  let at = 0;
  let t = 0;
  let clock = 0;
  let last = null;
  let held = 0;
  let started = false;
  let done = false;
  let lineAt = 0;
  let lineDone = false;
  // Pictures baked for this screen size and their sharpness.
  let lay = {};
  let sig = '';
  let px = 1;
  let vignette = null;
  let grain = null;
  let B = null;
  const fired = new Set();
  const once = (k, when, fn) => {
    const key = `${at}:${k}`;
    if (t >= when && !fired.has(key)) {
      fired.add(key);
      fn();
    }
  };
  const parts = [];
  let smokeAt = 0;
  let frameDt = 16;
  let crackleAt = 0;
  let tickN = -1;
  let stepN = -1;
  let typed = 0;
  const finish = () => {
    if (done) return;
    done = true;
    onDone();
  };

  function bake(name) {
    const s = STILLS[name];
    const k = px * s.res;
    const c = canvas((DW + M * 2) * k, (DH + M * 2) * k);
    const g = c.getContext('2d');
    g.scale(k, k);
    g.translate(M, M);
    s.paint(g, get);
    return c;
  }
  function get(name) {
    return (lay[name] ??= bake(name));
  }
  const put = (g, name) => g.drawImage(get(name), -M, -M, DW + M * 2, DH + M * 2);

  // The frame's camera: c.x, c.y is the frame point at the middle of the screen, c.z the zoom. par < 1 moves less, for far layers.
  function camera(g, c, par = 1) {
    const z = 1 + (c.z - 1) * par;
    const cx = DW / 2 + (c.x - DW / 2) * par;
    const cy = DH / 2 + (c.y - DH / 2) * par;
    g.setTransform(B.a * z, 0, 0, B.a * z, B.e + B.a * (DW / 2 - cx * z), B.f + B.a * (DH / 2 - cy * z));
  }
  // A frame point, in the client's world units, for the bubbles.
  const toWorld = (c, x, y) => [B.ox + B.s * (DW / 2 + (x - c.x) * c.z), B.oy + B.s * (DH / 2 + (y - c.y) * c.z)];
  const world = (g) => g.setTransform(B.q, 0, 0, B.q, -B.view.l * B.q, -B.view.t * B.q);

  function advance() {
    const was = beats[at].k;
    at++;
    t = 0;
    lineAt = 0;
    lineDone = false;
    const b = beats[at];
    if (!b) return finish();
    const shot = (k) => (HALL_SHOTS.has(k) ? 'hall' : CAVE_SHOTS.has(k) ? 'cave' : k);
    if (shot(was) !== shot(b.k)) parts.length = 0;
    for (const [n, s] of Object.entries(STILLS)) if (lay[n] && beatAt[s.last] < at) delete lay[n];
  }

  // ---------- Where the camera is in each beat ----------
  function cam(b) {
    const u = clamp01(t / b.ms);
    switch (b.k) {
      case 'peak': {
        const push = ease(clamp01(t / (b.ms - 700)));
        const dive = ease(span(t, b.ms - 1000, b.ms));
        return { x: mix(mix(480, 574, push), WIN.x, dive), y: mix(mix(272, 262, push), WIN.y, dive), z: mix(1, 1.2, push) + dive * dive * 0.6 };
      }
      case 'hall':
        return { x: mix(470, 490, ease(u)), y: 290, z: mix(1.02, 1.07, ease(u)) };
      case 'doors':
        return { x: mix(420, 520, ease(span(t, WALK[0], WALK[1]))), y: 292, z: 1.08 };
      case 'answer': {
        const e = ease(clamp01(t / 3600));
        return { x: mix(540, 646, e), y: mix(292, 310, e), z: mix(1.08, 1.28, e) };
      }
      case 'rifle':
        return { x: mix(350, 612, ease(u)), y: mix(304, 290, u), z: mix(1.26, 1.34, u) };
      case 'ash':
        return { x: mix(490, 470, u), y: mix(276, 270, u), z: mix(1, 1.07, ease(u)) };
      case 'cave':
        return { x: mix(560, 520, ease(u)), y: 280, z: mix(1.07, 1.12, u) };
      case 'reply':
        return { x: 520, y: 280, z: 1.12 };
      case 'walk':
        return { x: mix(520, 404, ease(u)), y: 282, z: mix(1.12, 1.14, u) };
      case 'title':
        return { x: 404, y: 282, z: mix(1.14, 1.16, u) };
      case 'file':
        return { x: 480 + Math.sin(clock / 1300) * 2.4, y: 270 + Math.sin(clock / 1700) * 1.8, z: mix(1, 1.04, u) };
      default:
        return { x: 480, y: 270, z: 1 };
    }
  }

  // ---------- Sounds ----------
  function sounds(b, dt) {
    if (INDOORS.has(b.k)) {
      const n = Math.floor((clock + 500) / 1000);
      if (tickN !== -1 && n !== tickN) play(n % 2 ? 'clocktick' : 'clocktock');
      tickN = n;
    } else tickN = -1;
    if (HALL_SHOTS.has(b.k)) {
      crackleAt -= dt;
      if (crackleAt <= 0) {
        crackleAt = 500 + Math.random() * 900;
        play('crackle');
      }
    }
    switch (b.k) {
      case 'black':
        once('wind', 300, () => play('wind'));
        break;
      case 'peak':
        once('song', 0, () => setSong('intro'));
        once('wind', 0, () => play('wind'));
        once('gust', 2400, () => play('gust'));
        once('light', b.ms - 1300, () => play('intoLight'));
        break;
      case 'rifle':
        once('reveal', 150, () => play('reveal'));
        once('glint', 2500, () => play('glint'));
        break;
      case 'doors':
        once('door', 220, () => play('door'));
        once('creak', 300, () => play('creak'));
        break;
      case 'answer':
        once('cigar', 250, () => play('cigar'));
        once('exhale', 1500, () => play('exhale'));
        break;
      case 'ash':
        once('tap1', 700, () => play('ashtap'));
        once('tap2', 1100, () => play('ashtap'));
        break;
      case 'cave':
        once('gust', 0, () => play('gust'));
        once('wind', 80, () => play('wind'));
        once('creak', 1500, () => play('creak'));
        break;
      case 'file':
        once('paper', 0, () => play('paper'));
        once('stamp', F.STAMP, () => play('thud'));
        once('ring', F.RING[0], () => play('marker'));
        once('on', F.RADIO, () => play('squelch'));
        once('hiss1', F.RADIO + 80, () => play('radiohiss'));
        once('hiss2', F.RADIO + 1800, () => play('radiohiss'));
        once('off', b.ms - 300, () => play('squelch'));
        break;
      case 'reply':
        once('shut', 120, () => play('paper'));
        once('cloth', 320, () => play('cloth'));
        break;
      case 'walk':
        once('gust', 1500, () => play('gust'));
        break;
      case 'title':
        once('sting', 250, () => play('sting'));
        once('wind', 500, () => play('wind'));
        break;
    }
  }

  // ---------- Particles: cigar smoke, his breath, the ash ----------
  function emit(p) {
    if (parts.length < 160) parts.push(p);
  }
  function stepParts(dt) {
    for (const p of parts) {
      p.life -= dt;
      p.vy += (p.g ?? 0) * dt;
      p.x += (p.vx + Math.sin((p.life + p.seed) / 380) * (p.wob ?? 0)) * dt;
      p.y += p.vy * dt;
      p.s += (p.grow ?? 0) * dt;
      p.rot = (p.rot ?? 0) + (p.vr ?? 0) * dt;
    }
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0 || (parts[i].floor && parts[i].y >= parts[i].floor)) {
      const p = parts[i];
      parts.splice(i, 1);
      if (p.floor && p.life > 0) for (let k = 0; k < 8; k++) emit({ k: 'smoke', rgb: '150,145,140', x: p.x + (Math.random() - 0.5) * 20, y: p.floor - 4, vx: (Math.random() - 0.5) * 0.04, vy: -0.01 - Math.random() * 0.02, s: 6, grow: 0.012, life: 900, max: 900, a: 0.35, seed: Math.random() * 999 });
    }
  }
  function drawParts(g) {
    for (const p of parts) {
      const f = clamp01(p.life / p.max);
      if (p.k === 'smoke') puff(g, p.rgb, p.x, p.y, p.s, p.a * f * Math.min(1, (p.max - p.life) / 300));
      else if (p.k === 'ash') {
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        g.fillStyle = '#8f8b85';
        g.fillRect(-13, -10, 26, 20);
        g.fillStyle = 'rgba(235,232,226,.55)';
        g.fillRect(-13, -10, 26, 3);
        g.restore();
      }
    }
  }
  const cigarSmoke = (x, y, big) => emit({ k: 'smoke', rgb: '190,180,170', x, y, vx: 0.004 + Math.random() * 0.006, vy: -0.03 - Math.random() * 0.012, s: big ? 6 : 3, grow: big ? 0.014 : 0.008, life: 2600, max: 2600, a: big ? 0.3 : 0.22, wob: 0.012, seed: Math.random() * 999 });

  // ---------- The shots ----------

  function drawPeak(g, b, c) {
    camera(g, c, 0.25);
    put(g, 'sky');
    const r = seeded(31);
    for (let i = 0; i < 14; i++) {
      const x = r() * DW;
      const y = r() * 240;
      g.fillStyle = '#fff6dc';
      g.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(clock / (700 + i * 90) + i));
      g.fillRect(x - 0.7, y - 0.7, 1.4, 1.4);
    }
    g.globalAlpha = 1;
    // Long thin cloud drifting across the moon.
    for (let i = 0; i < 3; i++) {
      const x = ((clock * 0.006 + i * 470) % 1400) - 220;
      g.globalAlpha = 0.5;
      g.drawImage(glow('34,42,66', true), x - 170, 172 + i * 34, 340, 22);
      g.globalAlpha = 1;
    }
    camera(g, c, 0.55);
    put(g, 'range');
    // No lava under the snow mountain since The Drop (Nov 15).
    if (!short) for (const [x, y, k] of [[90, 524, 0], [330, 544, 1], [610, 516, 2], [860, 538, 3]]) light(g, '255,110,40', x, y, 110, 0.08 + 0.06 * Math.sin(clock / 900 + k * 1.7));
    camera(g, c, 1);
    put(g, 'peak');
    for (let i = 0; i < 12; i++) {
      const a = ((clock + i * 900) % 10800) / 10800;
      puff(g, '110,116,134', CHIMNEY.x + a * 110 + Math.sin(a * 6 + i) * 6, CHIMNEY.y - a * 120, 5 + a * 34, (1 - a) * 0.34 * Math.min(1, a * 6));
    }
    const flick = 0.85 + 0.1 * Math.sin(clock / 130) + 0.05 * Math.sin(clock / 47);
    light(g, '255,190,100', WIN.x, WIN.y, 34, 0.32 * flick);
    guard(g, clock);
    // Into the window: its light opens up until it's all there is.
    const dive = span(t, b.ms - 950, b.ms);
    if (dive > 0) {
      light(g, '255,214,150', WIN.x, WIN.y, 30 + dive * dive * 700, dive);
      world(g);
      g.fillStyle = `rgba(255,226,170,${(dive ** 3).toFixed(3)})`;
      g.fillRect(B.view.l - 40, B.view.t - 40, B.view.w + 80, B.view.h + 80);
    }
  }

  function drawHall(g, b, c) {
    camera(g, c, 1);
    put(g, 'hall');
    // The doors: shut, or swinging open on the lit passage.
    const open = b.k === 'doors' ? ease(span(t, 200, 1100)) : b.k === 'answer' ? 1 : 0;
    const { x0, x1, top } = DOOR;
    const dw = (x1 - x0) / 2;
    if (open > 0) {
      // The passage behind: warm walls going back to a lit far end, a red runner down its floor.
      g.fillStyle = '#b8743a';
      g.fillRect(x0, top, x1 - x0, HF - top);
      g.fillStyle = '#e8a75a';
      g.fillRect(x0 + 22, top + 34, x1 - x0 - 44, HF - top - 70);
      g.fillStyle = '#ffe2a0';
      g.fillRect(x0 + 34, top + 54, x1 - x0 - 68, HF - top - 104);
      fillPts(g, '#7a4422', [[x0, HF], [x1, HF], [x1 - 22, HF - 36], [x0 + 22, HF - 36]]);
      fillPts(g, '#6a1a14', [[x0 + 36, HF], [x1 - 36, HF], [x1 - 44, HF - 36], [x0 + 44, HF - 36]]);
      for (const [a, b2] of [[[x0, top], [x0 + 22, top + 34]], [[x1, top], [x1 - 22, top + 34]], [[x0, HF], [x0 + 22, HF - 36]], [[x1, HF], [x1 - 22, HF - 36]]]) stroke(g, 'rgba(90,50,20,.6)', 1, [a, b2]);
      light(g, '255,214,150', (x0 + x1) / 2, top + 110, 60, 0.5 * open);
      light(g, '255,200,120', (x0 + x1) / 2, HF - 60, 130, 0.35 * open);
      g.globalCompositeOperation = 'lighter';
      fillPts(g, `rgba(255,190,110,${(0.12 * open).toFixed(3)})`, [[x0, HF], [x1, HF], [x1 + 120, DH + M], [x0 - 60, DH + M]]);
      g.globalCompositeOperation = 'source-over';
    }
    // Vic: dark in the doorway's glare, then down the room along the table at a man's pace; he stops, feet together, and takes his hat off.
    // While he's still in the doorway he's drawn behind the door leaves, so the shut doors hide him.
    const m = b.k === 'hall' ? null : manAt(b.k === 'doors' ? t : 1e6);
    const man = () => {
      // A footfall each time a foot comes down.
      const n = Math.floor(m.dist / STEP_PX);
      if (b.k === 'doors' && m.walking && n !== stepN) play('woodstep');
      stepN = n;
      oval(g, 'rgba(0,0,0,.4)', m.x + 2, m.feet, 24 * m.s, 4 * m.s);
      vicAt(g, m, { walkD: m.walking ? m.dist / VIC_S : null, t: clock, hat: b.k === 'doors' ? span(t, ...HAT) : 1 }, m.dark * open, B.a * c.z);
    };
    const inDoor = m && m.dist < DOOR_SEG * 0.6;
    if (inDoor && open > 0.05) man();
    // Each leaf swings in toward us, so it narrows against its hinge.
    for (const d of [-1, 1]) {
      const w = dw * (1 - open * 0.84);
      const hx = d < 0 ? x0 : x1;
      const lx = d < 0 ? hx : hx - w;
      g.fillStyle = '#1a100a';
      g.fillRect(lx, top, w, HF - top);
      g.strokeStyle = 'rgba(255,190,110,.12)';
      g.lineWidth = 1;
      if (w > 10) {
        g.strokeRect(lx + w * 0.16, top + 18, w * 0.68, 90);
        g.strokeRect(lx + w * 0.16, top + 128, w * 0.68, 100);
      }
      g.fillStyle = 'rgba(0,0,0,.5)';
      g.fillRect(d < 0 ? lx + w - 1 : lx, top, 1.2, HF - top);
      oval(g, '#c99a3a', d < 0 ? lx + w - 6 : lx + 6, 330, 2, 2);
    }
    // Flames: the candles, the chandelier, the sconces, the mantel; then the fire.
    for (const f of HALL_FLAMES) {
      const k = 0.86 + 0.1 * Math.sin(clock / 90 + f.i * 2.1) + 0.06 * Math.sin(clock / 37 + f.i * 1.3);
      flame(g, f.x + Math.sin(clock / 160 + f.i) * 0.5, f.y, 3.4, 11 * k, '#ffae42', '#fff1b8');
      light(g, '255,190,100', f.x, f.y - 4, 26, 0.34 * k);
    }
    {
      const { x0: h0, x1: h1 } = HEARTH;
      const base = HF - 14;
      light(g, '255,110,30', (h0 + h1) / 2, base - 6, 46, 0.5, 14);
      // Each tongue of fire has its own rhythm; tall dark ones at the back, the logs, brighter ones in front, white-hot hearts.
      const tongue = (i, n, a0, a1, H, w, outer, inner, ph) => {
        const u = (i + 0.5) / n;
        const s1 = Math.sin(clock / (90 + i * 7) + i * 1.7 + ph);
        const s2 = Math.sin(clock / (37 + i * 3) + i * 2.9 + ph);
        const h = H * (0.62 + 0.24 * s1 + 0.14 * s2) * (1 - Math.abs(u - 0.5) * 1.1);
        flame(g, mix(a0, a1, u) + Math.sin(clock / 140 + i + ph) * 2.2, base, w * (0.85 + 0.15 * s2), h, outer, inner);
      };
      for (let i = 0; i < 5; i++) tongue(i, 5, h0 + 8, h1 - 8, 62, 11, '#c2410f', '#ff7a22', 0);
      g.lineCap = 'round';
      for (const [a, b2] of [[[h0 + 14, base + 2], [h1 - 20, base - 4]], [[h0 + 24, base - 5], [h1 - 12, base + 1]]]) {
        stroke(g, '#140904', 9, [a, b2]);
        stroke(g, 'rgba(255,120,40,.55)', 1.2, [[a[0] + 6, a[1] + 1], [b2[0] - 8, b2[1] + 1]]);
      }
      g.lineCap = 'butt';
      for (let i = 0; i < 6; i++) tongue(i, 6, h0 + 12, h1 - 12, 46, 8, '#ff8a2a', '#ffd35c', 1.3);
      for (let i = 0; i < 4; i++) tongue(i, 4, h0 + 22, h1 - 22, 22, 5, '#ffd35c', '#fff4d0', 2.6);
      for (let i = 0; i < 8; i++) {
        const a = (clock / 1500 + i / 8) % 1;
        g.fillStyle = `rgba(255,${Math.round(190 - a * 90)},60,${(1 - a).toFixed(2)})`;
        g.fillRect(mix(h0 + 12, h1 - 12, (i * 0.37 + 0.2) % 1) + Math.sin(a * 9 + i) * 5, base - 20 - a * 80, 1.4, 1.4);
      }
      const fk = 0.8 + 0.12 * Math.sin(clock / 110) + 0.08 * Math.sin(clock / 41);
      light(g, '255,120,40', (h0 + h1) / 2, HF - 40, 250, 0.17 * fk);
    }
    // The clock's pendulum.
    {
      const a = 0.11 * Math.sin((clock * Math.PI) / 1000);
      const bx = CLOCK.x + Math.sin(a) * 92;
      const by = CLOCK.pivot + Math.cos(a) * 92;
      stroke(g, '#9a7430', 1.2, [[CLOCK.x, CLOCK.pivot], [bx, by]]);
      oval(g, '#c99a3a', bx, by, 6, 6);
      oval(g, 'rgba(255,240,190,.7)', bx - 1.6, by - 1.8, 1.8, 1.5);
    }
    if (m && !inDoor) man();
    if (b.k === 'doors') once('hat', HAT[0] + 120, () => play('cloth'));
    // His arm and cigar, and the smoke.
    const lift = b.k === 'answer' ? span(t, 200, 900) - span(t, 1500, 2200) : 0;
    const draw = b.k === 'answer' ? bump(span(t, 600, 1700)) : 0;
    const tip = bossLive(g, lift, 0.35 + 0.15 * Math.sin(clock / 700) + draw * 0.65);
    smokeAt -= frameDt;
    if (smokeAt <= 0) {
      smokeAt = 110;
      cigarSmoke(tip[0], tip[1], false);
    }
    if (b.k === 'answer' && t > 1550 && t < 2300 && Math.random() < 0.45) {
      emit({ k: 'smoke', rgb: '190,180,170', x: 670 + (Math.random() - 0.5) * 10, y: 336 + Math.random() * 10, vx: -0.03 - Math.random() * 0.04, vy: -0.015 - Math.random() * 0.025, s: 9, grow: 0.02, life: 2600, max: 2600, a: 0.28, wob: 0.01, seed: Math.random() * 999 });
    }
    drawParts(g);
    put(g, 'hallFront');
    if (b.k === 'hall' && t < 900) {
      world(g);
      g.fillStyle = `rgba(255,226,170,${((1 - t / 900) ** 2).toFixed(3)})`;
      g.fillRect(B.view.l - 40, B.view.t - 40, B.view.w + 80, B.view.h + 80);
    }
  }

  function drawRifle(g, b, c) {
    camera(g, c, 1);
    put(g, 'rifle');
    const sx = mix(60, 960, span(t, 250, 3900));
    g.save();
    g.clip(SHEEN);
    light(g, '255,236,190', sx, 272, 110, 0.5, 30);
    g.restore();
    for (let i = 0; i < 40; i++) {
      const fx = (i * 0.618034) % 1;
      const fy = (i * 0.414214 + 0.3) % 1;
      const y = 110 + ((fy * 340 - clock * 0.006 * (1 + (i % 4)) + 3400) % 340);
      const half = mix(108, 300, (y - 100) / 370);
      const x = 500 + (fx - 0.5) * 2 * half + Math.sin(clock / 1100 + i) * 6;
      g.fillStyle = `rgba(255,236,190,${(0.15 + 0.35 * Math.abs(Math.sin(clock / 1300 + i))).toFixed(2)})`;
      g.fillRect(x, y, 1.2, 1.2);
    }
    // The star in the scope's lens, the game's glint.
    const gl = bump(span(t, 2500, 3400));
    if (gl > 0) {
      light(g, '255,241,184', 667, 262, 40 * gl, 0.7 * gl);
      g.fillStyle = '#fff1b8';
      const s = 18 * gl;
      fillPts(g, '#fff1b8', [[667, 262 - s], [668.4, 260.6], [667 + s, 262], [668.4, 263.4], [667, 262 + s], [665.6, 263.4], [667 - s, 262], [665.6, 260.6]]);
    }
  }

  function drawAsh(g, b, c) {
    camera(g, c, 1);
    put(g, 'ash');
    const broke = t >= 720;
    const a = -0.02 + 0.06 * bump(span(t, 600, 820)) + 0.045 * bump(span(t, 1000, 1200));
    oval(g, 'rgba(0,0,0,.35)', 700, 452, 130, 14);
    g.save();
    g.translate(0, HAND_DY);
    g.translate(...WRIST);
    g.rotate(a);
    g.translate(-WRIST[0], -WRIST[1]);
    const tip = bossHand(g, broke, 0.45 + 0.25 * Math.sin(clock / 500) + (broke ? 0.35 : 0));
    g.restore();
    const rot = ([x, y]) => [WRIST[0] + (x - WRIST[0]) * Math.cos(a) - (y - WRIST[1]) * Math.sin(a), HAND_DY + WRIST[1] + (x - WRIST[0]) * Math.sin(a) + (y - WRIST[1]) * Math.cos(a)];
    const [tx, ty] = rot(tip);
    once('ash', 720, () => {
      const [ax, ay] = rot(cigarAt(CIG_LEAF + CIG_ASH / 2));
      emit({ k: 'ash', x: ax, y: ay, vx: -0.015, vy: 0.04, g: 0.0011, life: 2000, max: 2000, s: 1, rot: -CIG.a, vr: 0.0025, floor: ASHTRAY.y + 2, seed: 0 });
    });
    smokeAt -= frameDt;
    if (smokeAt <= 0) {
      smokeAt = 120;
      cigarSmoke(tx, ty - 6, true);
    }
    drawParts(g);
  }

  // Vic, drawn live at screen sharpness; a dark copy over him while he's in the doorway's glare.
  const vicC = [canvas(8, 8), canvas(8, 8)];
  function vicAt(g, m, pose, dark, res) {
    const w = Math.ceil(MAN_BOX[2] * res);
    const h = Math.ceil(MAN_BOX[3] * res);
    const [a, d] = vicC;
    if (a.width !== w || a.height !== h) {
      a.width = d.width = w;
      a.height = d.height = h;
    }
    const ag = a.getContext('2d');
    ag.setTransform(1, 0, 0, 1, 0, 0);
    ag.clearRect(0, 0, w, h);
    ag.setTransform(res, 0, 0, res, -MAN_BOX[0] * res, -MAN_BOX[1] * res);
    ag.scale(VIC_S, VIC_S);
    vicBody(ag, pose);
    const dx = m.x + MAN_BOX[0] * m.s;
    const dy = m.feet + MAN_BOX[1] * m.s;
    g.drawImage(a, dx, dy, MAN_BOX[2] * m.s, MAN_BOX[3] * m.s);
    if (dark <= 0.01) return;
    const dg = d.getContext('2d');
    dg.globalCompositeOperation = 'copy';
    dg.drawImage(a, 0, 0);
    dg.globalCompositeOperation = 'source-in';
    dg.fillStyle = '#0a0604';
    dg.fillRect(0, 0, w, h);
    dg.globalCompositeOperation = 'source-over';
    g.globalAlpha = dark;
    g.drawImage(d, dx, dy, MAN_BOX[2] * m.s, MAN_BOX[3] * m.s);
    g.globalAlpha = 1;
  }

  // You, drawn by the game's own hero art at film size, in the dusk light with the sunset on your back edge.
  const heroC = [canvas(8, 8), canvas(8, 8)];
  function heroAt(g, x, o, file, alpha, res) {
    if (alpha <= 0.01) return;
    const k = YOU_SCALE * res;
    const BX = 56;
    const BY = 92;
    const w = Math.ceil(112 * k);
    const h = Math.ceil(104 * k);
    const [a, rim] = heroC;
    if (a.width !== w || a.height !== h) {
      a.width = rim.width = w;
      a.height = rim.height = h;
    }
    const ag = a.getContext('2d');
    ag.setTransform(1, 0, 0, 1, 0, 0);
    ag.clearRect(0, 0, w, h);
    ag.setTransform(k, 0, 0, k, BX * k, BY * k);
    drawHero(ag, o);
    // The file in your hand: open and read, or shut.
    if (file) {
      // At your hand: a black folder held open with its cream page and crease, or shut with its bronze edge.
      ag.save();
      ag.scale(o.f < 0 ? -1 : 1, 1);
      ag.translate(8.5, -14);
      if (file === 'open') {
        ag.rotate(-0.2);
        outlined(ag, '#1b1814', () => ag.rect(-6, -10, 13, 10), 1);
        ag.fillStyle = '#efe6cf';
        ag.fillRect(-5, -9, 11, 8);
        ag.fillStyle = 'rgba(40,34,28,.7)';
        ag.fillRect(0.2, -9, 0.6, 8);
        for (const k of [-7.5, -5.5, -3.5]) {
          ag.fillRect(-4, k, 3.4, 0.5);
          ag.fillRect(1.6, k, 3.4, 0.5);
        }
      } else {
        outlined(ag, '#1b1814', () => ag.rect(-3, -10, 7, 10), 1);
        ag.fillStyle = '#b98a3e';
        ag.fillRect(-2.4, -9.4, 0.7, 8.8);
      }
      ag.restore();
    }
    ag.setTransform(1, 0, 0, 1, 0, 0);
    ag.globalCompositeOperation = 'source-atop';
    // Darker the further into the cave's shadow you are.
    ag.fillStyle = `rgba(14,9,7,${(0.3 + (1 - alpha) * 0.65).toFixed(3)})`;
    ag.fillRect(0, 0, w, h);
    ag.globalCompositeOperation = 'source-over';
    // The sunset's rim on your back edge, then you over it, as one picture, so a fade never shows the rim through you.
    const rg = rim.getContext('2d');
    rg.globalCompositeOperation = 'copy';
    rg.drawImage(a, 0, 0);
    rg.globalCompositeOperation = 'source-in';
    rg.fillStyle = `rgba(255,176,112,${alpha.toFixed(3)})`;
    rg.fillRect(0, 0, w, h);
    rg.globalCompositeOperation = 'source-over';
    rg.drawImage(a, -1.8 * res, 1 * res);
    const dx = x - BX * YOU_SCALE;
    const dy = CAVE.floor - BY * YOU_SCALE;
    g.globalAlpha = alpha;
    g.drawImage(rim, dx + 1.8, dy - 1, w / res, h / res);
    g.globalAlpha = 1;
  }

  function youAt(b) {
    if (b.k === 'cave' || b.k === 'reply') return { x: YOU_X, walking: false, dist: 0, amt: 0 };
    if (b.k === 'walk') {
      // Easing in and out at a walking pace, the legs tied to the ground covered so the feet don't slide.
      const dist = (YOU_X - YOU_GONE + 20) * glide(t, b.ms - 200, 700, 500);
      return { x: YOU_X - dist, walking: true, dist, amt: clamp01(dist / 20) };
    }
    return null;
  }

  function drawCave(g, b, c) {
    camera(g, c, 0.3);
    put(g, 'dusk');
    light(g, '255,190,90', SPECK.x, SPECK.y, 5 + Math.sin(clock / 300) * 1.2, 0.5);
    {
      const u = ((clock / 16000) % 1);
      g.strokeStyle = 'rgba(30,20,20,.7)';
      g.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const x = -60 + u * 1100 - i * 12;
        const y = 210 + (i % 2) * 6 + Math.sin(clock / 700 + i) * 2;
        const fl = Math.sin(clock / 110 + i) * 2;
        g.beginPath();
        g.moveTo(x - 4, y - fl);
        g.quadraticCurveTo(x - 1.5, y - 1, x, y);
        g.quadraticCurveTo(x + 1.5, y - 1, x + 4, y - fl);
        g.stroke();
      }
    }
    camera(g, c, 0.6);
    put(g, 'ridges');
    camera(g, c, 1);
    put(g, 'cliff');
    // The lantern by the mouth, burning.
    const lk = 0.82 + 0.12 * Math.sin(clock / 90) + 0.06 * Math.sin(clock / 31);
    const sway = Math.sin(clock / 900) * 0.6;
    flame(g, LAMP.x + 2 + sway, LAMP.y + 6, 2.6, 8 * lk, '#ffae42', '#fff1b8');
    light(g, '255,170,80', LAMP.x + 2, LAMP.y + 2, 60, 0.35 * lk);
    light(g, '255,170,80', LAMP.x - 20, CAVE.floor, 60, 0.12 * lk, 10);
    // Grass in the wind.
    g.lineCap = 'round';
    for (const [x, s] of GRASS) {
      const w = Math.sin(clock / 600 + x * 0.05) * 3 + Math.sin(clock / 230 + x) * 1;
      for (let k = -2; k <= 2; k++) {
        const h = (10 + Math.abs(k) * -2 + (k === 0 ? 4 : 0)) * s;
        stroke(g, k % 2 ? '#4a4024' : '#5e5230', 1.2, [[x + k * 2, CAVE.floor + 1], [x + k * 3 + w, CAVE.floor - h]]);
      }
    }
    g.lineCap = 'butt';
    const y = youAt(b);
    if (y) {
      const fade = clamp01((y.x - YOU_GONE) / 110);
      const o = { hero: SNIPER, color: '#ffc94d', x: 0, y: 0, f: -1, vx: y.walking ? 1.5 : 0, ground: true, t: clock, walkD: y.walking && y.amt > 0 ? y.dist / YOU_SCALE : null, noGun: true };
      const file = b.k === 'cave' || (b.k === 'reply' && t < 150) ? 'open' : b.k === 'reply' ? 'shut' : null;
      heroAt(g, y.x, o, file, fade, B.a * c.z);
      if (y.walking) {
        const n = Math.floor(y.dist / ((STRIDE.walk * YOU_SCALE) / 2));
        if (stepN !== n && fade > 0.05) play('step');
        stepN = n;
      }
    }
    // Dust blowing past.
    for (let i = 0; i < 24; i++) {
      const fx = (i * 0.618034) % 1;
      const fy = (i * 0.414214 + 0.3) % 1;
      const x = -M + ((fx * 1100 + clock * (0.05 + (i % 4) * 0.02)) % 1100);
      const yy = 250 + fy * 200 + Math.sin(clock / 700 + i) * 8;
      g.fillStyle = `rgba(255,214,160,${(0.15 + 0.3 * Math.abs(Math.sin(clock / 900 + i))).toFixed(2)})`;
      g.fillRect(x, yy, 1.3, 1.3);
    }
  }

  function drawFile(g, b, c) {
    camera(g, c, 1);
    put(g, 'file');
    g.save();
    intoFolder(g);
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    g.fillStyle = '#1d1915';
    g.font = 'italic 900 32px Tourney, Sora, sans-serif';
    g.fillText('MISSION 1', 30, -112);
    g.fillRect(30, -100, 196, 1.6);
    g.fillStyle = 'rgba(169,121,40,.9)';
    g.fillRect(30, -96, 64, 1);
    g.font = '600 16px Sora, system-ui, sans-serif';
    g.fillStyle = '#2a2520';
    const n1 = clamp01((t - F.L1) / (FILE_LINES[0].length * TYPE_MS)) * FILE_LINES[0].length;
    const n2 = clamp01((t - F.L2) / (FILE_LINES[1].length * TYPE_MS)) * FILE_LINES[1].length;
    const count = Math.floor(n1) + Math.floor(n2);
    if (count > typed) {
      if (count - typed <= 2) play('typekey');
      typed = count;
    }
    g.fillText(FILE_LINES[0].slice(0, Math.floor(n1)), 30, -56);
    g.fillText(FILE_LINES[1].slice(0, Math.floor(n2)), 30, -26);
    if (t > F.L1 && t < F.END + 400 && Math.floor(clock / 260) % 2) {
      const line = t < F.L2 ? 0 : 1;
      const cx = 30 + g.measureText(FILE_LINES[line].slice(0, Math.floor(line ? n2 : n1))).width + 2;
      g.fillRect(cx, line ? -40 : -70, 1.6, 17);
    }
    if (t > F.END + 150) {
      g.globalAlpha = span(t, F.END + 150, F.END + 500);
      g.font = 'italic 900 24px Tourney, Sora, sans-serif';
      g.fillText('— H.', 208, 118);
      g.globalAlpha = 1;
    }
    // The stamp comes down at a tilt.
    if (t >= F.STAMP) {
      const u = easeOut(span(t, F.STAMP, F.STAMP + 120));
      g.save();
      g.translate(150, 150);
      g.rotate(-0.14);
      g.scale(mix(1.35, 1, u), mix(1.35, 1, u));
      g.globalAlpha = u;
      g.strokeStyle = 'rgba(150,30,26,.78)';
      g.lineWidth = 2.4;
      g.strokeRect(-70, -20, 140, 38);
      g.lineWidth = 1;
      g.strokeRect(-65, -15, 130, 28);
      g.fillStyle = 'rgba(150,30,26,.78)';
      g.font = '800 17px Sora, system-ui, sans-serif';
      g.textAlign = 'center';
      if ('letterSpacing' in g) g.letterSpacing = '3px';
      g.fillText('EYES ONLY', 2, 5);
      if ('letterSpacing' in g) g.letterSpacing = '0px';
      g.restore();
    }
    // A grease-pencil ring round the lit window in the photo.
    const ring = span(t, F.RING[0], F.RING[1]);
    if (ring > 0) {
      intoPhoto(g, PHOTO1);
      const iw = PHOTO1.w - 18;
      const ih = PHOTO1.h - 18;
      const rx = -iw / 2 + ((WIN.x - SHOT1[0]) / SHOT1[2]) * iw;
      const ry = -ih / 2 + ((WIN.y - SHOT1[1]) / SHOT1[3]) * ih;
      g.strokeStyle = 'rgba(176,32,26,.85)';
      g.lineWidth = 2.6;
      g.lineCap = 'round';
      g.beginPath();
      const a0 = -2.2;
      const steps = Math.ceil(ring * 30);
      for (let i = 0; i <= steps; i++) {
        const a = a0 + (i / 30) * TAU * 1.1;
        const wob = 1 + 0.06 * Math.sin(a * 3);
        g.lineTo(rx + Math.cos(a) * 24 * wob, ry + Math.sin(a) * 19 * wob);
      }
      g.stroke();
      g.lineCap = 'butt';
    }
    g.restore();
  }

  function drawTitle(g, b) {
    const u = span(t, 300, 1300);
    if (u <= 0) return;
    const c = { x: DW / 2, y: DH / 2, z: 1 + (1 - easeOut(u)) * 0.03 };
    camera(g, c, 1);
    g.globalAlpha = u * (1 - span(t, b.ms - 900, b.ms - 300));
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.font = 'italic 900 96px Tourney, Sora, sans-serif';
    g.lineJoin = 'round';
    if ('letterSpacing' in g) g.letterSpacing = '1px';
    g.fillStyle = INK;
    g.fillText('PARCADE', 480, 262 + 7);
    g.strokeStyle = INK;
    g.lineWidth = 9;
    g.strokeText('PARCADE', 480, 262);
    g.fillStyle = GOLD;
    g.fillText('PARCADE', 480, 262);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    for (let i = 0; i < 12; i++) {
      const d = Math.abs(i - 5.5) / 6;
      g.globalAlpha = u * (1 - d ** 2) * (1 - span(t, b.ms - 900, b.ms - 300));
      g.fillStyle = GOLD;
      g.fillRect(438 + i * 7, 288, 7, 2);
    }
    g.globalAlpha = u * 0.85 * (1 - span(t, b.ms - 900, b.ms - 300));
    g.font = '800 14px Sora, system-ui, sans-serif';
    if ('letterSpacing' in g) g.letterSpacing = '4px';
    g.fillStyle = '#fff1b8';
    g.fillText('MISSION 1 · THE RIFLE', 482, 318);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    g.globalAlpha = 1;
  }

  function bubble(g, b, c) {
    const L = b.line;
    if (!L || t < L.at || lineDone) return;
    let x = 480;
    let y = 200;
    let who = you;
    if (L.who === 'man') {
      [x, y] = [MAN_STOP + 4, LANE - 236];
      who = MAN;
    } else if (L.who === 'boss') {
      [x, y] = [724, 204];
      who = BOSS;
    } else {
      [x, y] = [YOU_X, CAVE.floor - 126];
    }
    const [wx, wy] = toWorld(c, x, y);
    drawBubble(g, L.text, who, wx, wy, B.view, Math.min(1, lineAt / 120), lineAt);
  }

  return {
    // keys: what's held right now, the game's own bits. Returns 'play'; calls onDone at the end.
    frame(g, view, q, keys, now) {
      if (done) return 'play';
      const dt = last === null ? 0 : Math.min(100 * ffRate(), now - last);
      last = now;
      frameDt = dt;
      const pressed = keys & ~held;
      held = keys;
      const s = Math.max(view.w / DW, view.h / DH);
      const ox = view.l + (view.w - DW * s) / 2;
      const oy = view.t + (view.h - DH * s) / 2;
      B = { a: q * s, e: (ox - view.l) * q, f: (oy - view.t) * q, s, ox, oy, view, q };
      const key = `${view.w},${view.h},${q}`;
      if (key !== sig) {
        sig = key;
        lay = {};
        // As sharp as the screen at the closest zoom, but never past ~2000 pixels across, to keep the memory sane.
        px = Math.min(q * s * 1.12, 2000 / (DW + M * 2));
        vignette = null;
      }
      let b = beats[at];
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#000';
      g.fillRect(0, 0, g.canvas.width, g.canvas.height);
      // Opened straight from a link there's been no key yet, so no sound: it waits on black for one.
      if (b.k === 'black' && !started) {
        if (!audioReady() && !pressed) {
          world(g);
          drawBars(g, view, 1);
          g.font = '600 13px Sora, system-ui, sans-serif';
          g.textAlign = 'center';
          g.fillStyle = '#b9ae97';
          g.fillText(PHONE ? 'Tap to begin' : 'Press any key', view.l + view.w / 2, view.t + view.h / 2);
          return 'play';
        }
        started = true;
      }
      t += dt;
      clock += dt;
      // The stills, one a frame while it's black.
      if (b.k === 'black') {
        const n = order.find((name) => !lay[name]);
        if (n) get(n);
      }
      const L = b.line;
      if (L && t >= L.at && !lineDone) {
        lineAt += dt;
        if (lineAt >= READ(L.text) || (pressed & KEY.SHOOT && lineAt > 300)) lineDone = true;
      }
      if (b.k === 'file' && pressed & KEY.SHOOT) {
        if (t < F.RADIO) t = F.RADIO;
        else if (t > F.RADIO + 400) t = Math.max(t, b.ms - 300);
      }
      if (t >= b.ms && (!L || lineDone)) {
        advance();
        b = beats[at];
        if (!b) return 'play';
      }
      sounds(b, dt);
      stepParts(dt);
      const c = cam(b);
      if (b.k === 'peak') drawPeak(g, b, c);
      else if (HALL_SHOTS.has(b.k)) drawHall(g, b, c);
      else if (b.k === 'rifle') drawRifle(g, b, c);
      else if (b.k === 'ash') drawAsh(g, b, c);
      else if (b.k === 'file') drawFile(g, b, c);
      else if (CAVE_SHOTS.has(b.k)) {
        drawCave(g, b, c);
        if (b.k === 'title') drawTitle(g, b);
      }
      world(g);
      if (b.k !== 'black') {
        if (!vignette) {
          vignette = canvas(view.w * q * 0.5, view.h * q * 0.5);
          const vg = vignette.getContext('2d');
          const rr = Math.hypot(vignette.width, vignette.height) / 2;
          const v = vg.createRadialGradient(vignette.width / 2, vignette.height / 2, rr * 0.5, vignette.width / 2, vignette.height / 2, rr);
          v.addColorStop(0, 'rgba(0,0,0,0)');
          v.addColorStop(1, 'rgba(0,0,0,.45)');
          vg.fillStyle = v;
          vg.fillRect(0, 0, vignette.width, vignette.height);
        }
        g.drawImage(vignette, view.l, view.t, view.w, view.h);
        // Film grain, on a computer only.
        if (!PHONE) {
          if (!grain) {
            const n = canvas(160, 160);
            const ng = n.getContext('2d');
            const img = ng.createImageData(160, 160);
            for (let i = 0; i < img.data.length; i += 4) {
              const v = Math.random() * 255;
              img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
              img.data[i + 3] = 255;
            }
            ng.putImageData(img, 0, 0);
            grain = g.createPattern(n, 'repeat');
          }
          g.save();
          g.globalAlpha = 0.035;
          g.translate(Math.floor(Math.random() * 160), Math.floor(Math.random() * 160));
          g.fillStyle = grain;
          g.fillRect(view.l - 160, view.t - 160, view.w + 160, view.h + 160);
          g.restore();
        }
      }
      // Fades: up from black on the first picture, to black at the very end.
      const fade = b.k === 'black' ? 1 : b.k === 'peak' ? 1 - clamp01(t / 1500) : b.k === 'title' || (short && b.k === 'ash') ? span(t, b.ms - 700, b.ms) : 0;
      if (fade > 0) {
        g.fillStyle = `rgba(0,0,0,${fade.toFixed(3)})`;
        g.fillRect(view.l - 40, view.t - 40, view.w + 80, view.h + 80);
      }
      drawBars(g, view, at === 0 ? ease(clamp01(t / 700)) : 1);
      bubble(g, b, c);
      if (b.k === 'file' && t >= F.RADIO) drawRadio(g, view, q, { who: HARROW, text: RADIO_LINE }, t - F.RADIO, b.ms - t, now);
      return 'play';
    },
    skip: finish,
    close() {},
  };
}
