// The Rose Window (Dec 14): Vesper's arena for the event below the shop (vesper.js). A cathedral's roof over a sleeping city at sunset,
// going to eclipse across her five lives. The user's pick, "Rose Window", built to the approved design: the two eaves are the nave roofs'
// parapets, the drop between them the crossing well with the chapel candle at its foot, the gargoyle ledges stand on pinnacles off the
// eaves, the sills jut from the facade under its lancets and the hood stone crowns the rose window. Every ledge stands on stone (nothing
// floats); only her light bridges hang in the air, and they're light, not stone.
// Repainted the same day (the user: "It looks so bad, we need to fix this"; the coordinator: redo her, the rooftop, background,
// platforms, bridges, colours and effects to match the other arenas). Now in Ken's Rise's manner: a painted sky by life (a gold sunset
// with lit cumulus and rays at Dusk, through twilight and a moonlit night to the eclipse), a city in hazed rows with trees, warm
// sandstone laid stone by stone (larchfall.js's `masonry`), copper roofs gone green, stained glass lit from inside, moss, ivy, brass
// lanterns, an ink line round every piece. The night comes in as a cool tint by life, not a black cover, so the stone stays readable.
// Layers, the Ken's Rise way (docs/2.5d.md): the sky, moon and city are live behind the bake (they change by life); the cathedral is baked
// once with an alpha (art.js `setArenaBake`, `clear`); the lanterns, bridges and the night's tint are live over it, before the fighters;
// her gust, lure, column, moths and health go over everyone. Floors at DZ 16, the camera at the arena's middle. Geometry unchanged.
// Colours: her own light cream and gold (CLAUDE.md: no purple, no coloured glows; the sky's sunset is the sky's, as at Ken's Rise).
import { canvas, seeded, glow, light, vgrad, hgrad, mix, clamp01, TAU, PHONE } from './paint.js';
import { drawStone, masonry } from './larchfall.js';
import { LANTERN_UP, MAPS, ROSE_WINDOW } from './sim.js';
import { DZ, pr, sOf } from './depth.js';
import { drawVesperDeath, drawVesperStill } from './vesperart.js';
import { BRIDGES, CANDLE, DROP, FALL_SCENE, GUST_CROSS, GUST_REACH, GUST_TALL, LANTERNS, LIFE_NAMES, ROSE, SPOKES, lightFloor } from './vesper.js';

const VX = 480;
const VY = -300;
const P = (x, y, z) => pr(VX, x, y, z, VY);
// Colours. Her light is cream and gold. The stone is a warm sandstone, lit from the low sun on the left, shaded blue on the right.
const LIGHT = '243,223,162';
const CREAM = '#f3e6c4';
const GOLD = '#f3d68a';
const ASH = '#8d8577';
const INKY = '#120d0b';
const LINE = 'rgba(28,17,11,.88)';
const SAND = ['#3c2c24', '#5e4532', '#86643f', '#b08a5c', '#d4b07c', '#f0d8a6'];
const COPPER = ['#13221e', '#1c3129', '#284337', '#385a4a', '#517562', '#8aac96'];
const IRON = '#231b18';
const BRASS = ['#4a2e12', '#8a5c22', '#c89440', '#f2d488'];
// Stained glass: amber, gold, ember red, deep teal, a pale straw. No purple.
const GLASS = ['#e8a838', '#f2cd6a', '#c0522e', '#8e2f22', '#2f7c80', '#24585e', '#f6e2a0'];
// The night over everything by life: a cool navy tint (0 at Dusk), the eclipse the darkest, its ledges kept as outlines.
const TINT = [0, 0.14, 0.3, 0.4, 0.52];
// The city goes dark faster than the stone near her light.
const CITY_TINT = [0, 0.3, 0.55, 0.66, 0.74];
const SKY_TOP = -260;
const SKY_BOT = 760;
const HORIZON = 450;
const SKY_L = -420;
const SKY_W = 1800;
const plats = () => MAPS[ROSE_WINDOW].platforms;
const lifeOf = (vq) => Math.max(1, Math.min(5, vq?.l ?? 1));
const U = (y) => (y - SKY_TOP) / (SKY_BOT - SKY_TOP);

// A few small drawing words.
function path(g, pts) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
}
function face(g, pts, fill, stroke = null, lw = 1.4) {
  path(g, pts);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = lw;
    g.lineJoin = 'round';
    g.stroke();
  }
}
function seg(g, col, w, pts) {
  g.strokeStyle = col;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.stroke();
}
function ell(g, col, x, y, rx, ry, rot = 0) {
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU);
  g.fill();
}
// Draw in a flat plane at depth z, in the arena's own numbers.
function plane(g, z, fn) {
  const s = sOf(z);
  g.save();
  g.translate(VX * (1 - s), VY * (1 - s));
  g.scale(s, s);
  fn(s);
  g.restore();
}
// Sandstone laid in courses over the current path: Larchfall's masonry warmed by a multiply, lit from the left, shaded low and right.
function sandstone(g, x, top, w, h, r, o = {}) {
  g.save();
  g.clip();
  masonry(g, x, top, w, h, r, { tone: o.tone ?? 176, spread: 46, course: o.course ?? 9, vary: o.vary ?? 5, moss: o.moss ?? 0.04, mortar: o.mortar ?? '#4a3326', quoins: o.quoins });
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = o.warm ?? '#f2c088';
  g.fillRect(x - 2, top - 2, w + 4, h + 4);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = hgrad(g, x, x + w, [[0, `rgba(255,196,128,${o.lit ?? 0.2})`], [0.5, 'rgba(255,196,128,0)'], [1, `rgba(24,30,64,${o.shade ?? 0.22})`]]);
  g.fillRect(x - 2, top - 2, w + 4, h + 4);
  if (o.foot !== false) {
    g.fillStyle = vgrad(g, top, top + h, [[0, 'rgba(255,220,170,.08)'], [0.55, 'rgba(0,0,0,0)'], [1, `rgba(20,22,46,${o.foot ?? 0.35})`]]);
    g.fillRect(x - 2, top - 2, w + 4, h + 4);
  }
  g.restore();
}
// A trail of ivy: a wandering stem and leaves in three greens, a few lit by the sun.
function ivy(g, x, y, len, dir, r, droop = 1) {
  let px = x;
  let py = y;
  let a = dir;
  const pts = [[px, py]];
  for (let i = 0; i < len / 6; i++) {
    a += (r() - 0.5) * 0.7;
    px += Math.cos(a) * 6;
    py += Math.sin(a) * 6 * droop;
    pts.push([px, py]);
  }
  seg(g, '#2c3a1e', 1.1, pts);
  for (let i = 1; i < pts.length; i++) {
    for (let k = 0; k < 2; k++) {
      const [lx, ly] = pts[i];
      const ox = (r() - 0.5) * 9;
      const oy = (r() - 0.5) * 7;
      const s = 2.2 + r() * 2.4;
      ell(g, '#1e2a16', lx + ox + 0.6, ly + oy + 0.8, s + 0.7, s * 0.8 + 0.6, r() * 3);
      ell(g, ['#35542a', '#4c7232', '#6a9440'][Math.floor(r() * 3)], lx + ox, ly + oy, s, s * 0.78, r() * 3);
      if (r() < 0.35) ell(g, 'rgba(196,220,120,.55)', lx + ox - s * 0.3, ly + oy - s * 0.3, s * 0.45, s * 0.3, 0.4);
    }
  }
}
// Moss hanging off a lip: clumps along it, strands down.
function mossLip(g, x0, x1, y, r, k = 1) {
  for (let x = x0 + 4 + r() * 20; x < x1 - 4; x += (18 + r() * 40) / k) {
    const w = 6 + r() * 14;
    ell(g, '#25321a', x + 0.6, y + 1.6, w * 0.6 + 0.8, 3.2);
    ell(g, '#4a6a2c', x, y + 1, w * 0.6, 2.6);
    ell(g, 'rgba(168,196,96,.6)', x - w * 0.15, y, w * 0.32, 1.1);
    for (let s = 0; s < 2 + r() * 3; s++) {
      const sx = x + (r() - 0.5) * w;
      const l = 3 + r() * 9;
      seg(g, r() < 0.5 ? '#3c5626' : '#56783a', 1, [[sx, y + 2], [sx + (r() - 0.5) * 2, y + 2 + l]]);
    }
  }
}

// ---------- Sky, moon, city (live, behind the bake) ----------
// The sky by life: a gradient over SKY_TOP..SKY_BOT, its clouds, whether the sun is up, how many stars.
const SKIES = [
  {
    // Dusk: navy overhead, steel blue, a pale band, gold and fire behind the city (Ken's Rise's sunset, lower).
    sky: [[0, '#0e1c40'], [0.22, '#1d3a6e'], [0.42, '#3c6c9a'], [0.55, '#8fb0b4'], [0.62, '#e8d6a6'], [0.67, '#ffc46a'], [0.71, '#ff9a54'], [0.76, '#e9744a'], [1, '#6e3628']],
    sun: 1, stars: 0.15,
    cloud: { lit: ['#ffd49a', '#ffac5e', '#ffe2a8'], body: ['#3f5f8e', '#6a7a90', '#c89270', '#f0a862'], dark: '52,84,120', glow: '255,184,110', haze: '255,190,130' },
    hills: ['#6a7fa0', '#58698c'], hillRim: 'rgba(255,200,140,.55)',
  },
  {
    // Twilight: the sun just gone, a deep blue sky, an amber band low down, the first stars.
    sky: [[0, '#08122e'], [0.25, '#132a58'], [0.45, '#25487a'], [0.58, '#4f6c8e'], [0.65, '#b58a6a'], [0.7, '#e8955a'], [0.75, '#b8603e'], [1, '#4a2a24']],
    sun: 0.45, stars: 0.5,
    cloud: { lit: ['#f2b07c', '#e08856', '#f6c08a'], body: ['#24365e', '#3c4c6a', '#8a6658', '#c27e56'], dark: '30,46,80', glow: '232,140,90', haze: '220,150,110' },
    hills: ['#3e4e70', '#334262'], hillRim: 'rgba(236,160,110,.4)',
  },
  {
    // Nightfall: navy, the moon up and bright, a last thin ember on the horizon.
    sky: [[0, '#050c22'], [0.3, '#0c1c42'], [0.52, '#17305a'], [0.64, '#2a4468'], [0.7, '#6a5a58'], [0.73, '#9a6248'], [0.78, '#3c2e30'], [1, '#1c1820']],
    sun: 0, stars: 0.85,
    cloud: { lit: ['#cfc6ae', '#a8a292', '#d6ccb4'], body: ['#101c38', '#1a2a48', '#2c3a58', '#40506a'], dark: '10,18,40', glow: '200,196,176', haze: '120,130,150' },
    hills: ['#1e2c48', '#18243e'], hillRim: 'rgba(220,214,190,.3)',
  },
  {
    // Midnight: deep navy, stars thick, the moon starting to darken.
    sky: [[0, '#03081a'], [0.35, '#081434'], [0.58, '#10224a'], [0.68, '#1a2c50'], [0.74, '#2a3048'], [1, '#121420']],
    sun: 0, stars: 1,
    cloud: { lit: ['#a8a69a', '#8a8a80', '#b8b4a6'], body: ['#0a1228', '#101a34', '#1a2640', '#243050'], dark: '6,10,26', glow: '170,166,150', haze: '80,90,110' },
    hills: ['#141e36', '#101830'], hillRim: 'rgba(200,196,176,.22)',
  },
  {
    // Eclipse: near black overhead, a dim gold corona low and round the moon.
    sky: [[0, '#02040c'], [0.4, '#050a1a'], [0.62, '#0a1228'], [0.7, '#161a28'], [0.74, '#3a3024'], [0.78, '#1a1614'], [1, '#0a0a0e']],
    sun: 0, stars: 1,
    cloud: { lit: ['#d6b26a', '#9a7a44', '#e6c27a'], body: ['#04060e', '#080c18', '#0e1422', '#141a28'], dark: '2,4,10', glow: '200,160,90', haze: '50,50,60' },
    hills: ['#0a0e1c', '#080c18'], hillRim: 'rgba(214,178,106,.3)',
  },
];
const SUN = { x: 90, y: 430, r: 34 };
const MOON = { x: 790, y: 70, r: 30 };

// A cumulus bank: lobes heaped along a flat, lit underside (sunrise.js's way, in this sky's colours by life).
function cumulus(g, x, y, w, h, r, pal, k = 1) {
  const lobes = [];
  const n = 9 + Math.floor(w / 24);
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const round = Math.sin(u * Math.PI);
    const rr = h * (0.2 + 0.52 * round * (0.4 + r() * 0.6));
    lobes.push([x - w / 2 + u * w + (r() - 0.5) * 16, y - rr * 0.5 + (r() - 0.5) * h * 0.28 - (i % 3 === 0 ? round * h * 0.25 : 0), rr]);
  }
  const heap = (dx, dy, s) => {
    g.beginPath();
    for (const [cx, cy, rr] of lobes) {
      g.moveTo(cx + dx + rr * s * 1.5, cy + dy);
      g.ellipse(cx + dx, cy + dy, rr * s * 1.5, rr * s, 0, 0, TAU);
    }
  };
  const was = g.globalAlpha;
  g.globalAlpha = was * k;
  heap(0, 0, 1);
  g.fillStyle = vgrad(g, y - h, y, [[0, pal.lit[0]], [0.6, pal.lit[1]], [1, pal.lit[2]]]);
  g.fill();
  heap(-4, -h * 0.13, 0.93);
  g.fillStyle = vgrad(g, y - h * 1.2, y, [[0, pal.body[0]], [0.55, pal.body[1]], [0.85, pal.body[2]], [1, pal.body[3]]]);
  g.fill();
  glow(g, pal.dark, x - w * 0.12, y - h * 0.65, w * 0.42, 0.4, h * 0.3);
  g.globalAlpha = was;
  for (let i = 0; i < 4; i++) {
    const s = r() < 0.5 ? -1 : 1;
    glow(g, pal.haze, x + s * (w * 0.4 + r() * w * 0.3), y - r() * h * 0.4, 24 + r() * 40, 0.35 * k, 2 + r() * 3);
  }
  glow(g, pal.glow, x, y + 2, w * 0.6, 0.25 * k, h * 0.3);
}
let ray = null;
function raySprite() {
  if (ray) return ray;
  ray = canvas(12, 48);
  const g = ray.getContext('2d');
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 12; x++) {
      const v = y / 47;
      const half = 0.8 + v * 4.2;
      const a = clamp01(1 - Math.abs(x + 0.5 - 6) / half) * (1 - v);
      g.fillStyle = `rgba(255,${Math.round(196 - v * 40)},${Math.round(120 - v * 30)},${a.toFixed(3)})`;
      g.fillRect(x, y, 1, 1);
    }
  }
  return ray;
}
// A far ridge line, midpoint-displaced, for the hills beyond the city.
function ridge(r, x0, x1, y, amp, n) {
  let pts = [[x0, y + (r() - 0.5) * amp], [x1, y + (r() - 0.5) * amp]];
  let a = amp;
  for (let k = 0; k < n; k++) {
    const next = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      next.push([(ax + bx) / 2, (ay + by) / 2 + (r() - 0.5) * a], pts[i]);
    }
    pts = next;
    a *= 0.55;
  }
  return pts;
}
// The sky for one life, painted once at a reduced size (it's all soft but the cloud edges, which hold at that scale).
const skyArt = [];
function skySprite(i) {
  if (skyArt[i]) return skyArt[i];
  const q = PHONE ? 0.4 : 0.6;
  const c = canvas(Math.ceil(SKY_W * q), Math.ceil((SKY_BOT - SKY_TOP) * q));
  const g = c.getContext('2d');
  g.scale(q, q);
  g.translate(-SKY_L, -SKY_TOP);
  const S = SKIES[i];
  const r = seeded(3301 + i * 19);
  g.fillStyle = vgrad(g, SKY_TOP, SKY_BOT, S.sky);
  g.fillRect(SKY_L, SKY_TOP, SKY_W, SKY_BOT - SKY_TOP);
  // Stars, thicker as the night deepens, none low in the glow.
  for (let k = 0; k < 520; k++) {
    const x = SKY_L + r() * SKY_W;
    const y = SKY_TOP + r() * 560;
    const s = 0.7 + r() * 1.1;
    const a = (0.25 + r() * 0.6) * S.stars * clamp01((330 - y) / 160);
    if (a < 0.03) continue;
    g.fillStyle = `rgba(240,236,220,${a.toFixed(3)})`;
    g.fillRect(x, y, s, s);
  }
  // The sun's light: a wide warm fan low on the left, its heart, and long rays into the sky. After it's set, only the fan.
  if (S.sun > 0) {
    glow(g, '255,150,70', SUN.x, SUN.y + 40, 820, 0.5 * S.sun, 200);
    glow(g, '255,186,96', SUN.x, SUN.y, 420, 0.65 * S.sun, 220);
    if (S.sun === 1) {
      glow(g, '255,224,150', SUN.x, SUN.y, 190, 0.85, 160);
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 16; k++) {
        const a = -Math.PI * 0.98 + (k / 15) * Math.PI * 0.96 + (r() - 0.5) * 0.1;
        const wd = 26 + r() * 64;
        g.save();
        g.translate(SUN.x, SUN.y);
        g.rotate(a - Math.PI / 2);
        g.globalAlpha = 0.1;
        g.drawImage(raySprite(), -wd / 2, 0, wd, 420 + r() * 460);
        g.restore();
      }
      g.restore();
    }
  }
  // High thin streaks, lit underneath.
  for (let k = 0; k < 46; k++) {
    const x = SKY_L + r() * SKY_W;
    const y = -60 + r() * 220;
    const len = 50 + r() * 130;
    g.save();
    g.translate(x, y);
    g.rotate((r() - 0.5) * 0.08);
    for (let p = 0; p < 3; p++) {
      const dx = (r() - 0.5) * len;
      const dy = (r() - 0.5) * 8;
      const part = len * (0.35 + r() * 0.35);
      glow(g, S.cloud.dark, dx, dy - 2.4, part, 0.3, 5 + r() * 4);
      glow(g, S.cloud.haze, dx + 6, dy + 2, part * 0.8, 0.22 + S.sun * 0.3, 3 + r() * 3);
    }
    g.restore();
  }
  // Banks of cumulus where the sky shows: off the facade's left and right, and high over its gable.
  const banks = [[-230, 250, 300, 46], [110, 170, 250, 40], [-20, 40, 200, 30], [860, 210, 280, 44], [1100, 120, 300, 46], [920, 0, 220, 30], [300, -150, 240, 30], [700, -190, 260, 34]];
  for (const [x, y, w, h] of banks) cumulus(g, x, y, w, h, r, S.cloud, i === 4 ? 0.6 : 1);
  // The sun itself, half behind the far hills.
  if (S.sun === 1) {
    glow(g, '255,246,214', SUN.x, SUN.y, SUN.r * 2.8, 0.9);
    g.fillStyle = vgrad(g, SUN.y - SUN.r, SUN.y + SUN.r, [[0, '#fffdf0'], [0.6, '#fff0b8'], [1, '#ffd070']]);
    g.beginPath();
    g.arc(SUN.x, SUN.y, SUN.r, 0, TAU);
    g.fill();
  }
  // Far hills beyond the city: two hazed ridges, rim-lit on top by what light is left.
  const rr = seeded(771);
  [[HORIZON - 34, 46, 0], [HORIZON - 10, 30, 1]].forEach(([y, amp, n]) => {
    const pts = ridge(rr, SKY_L, SKY_L + SKY_W, y, amp, 7);
    g.beginPath();
    g.moveTo(SKY_L, SKY_BOT);
    for (const [x, py] of pts) g.lineTo(x, py);
    g.lineTo(SKY_L + SKY_W, SKY_BOT);
    g.closePath();
    g.fillStyle = S.hills[n];
    g.fill();
    g.strokeStyle = S.hillRim;
    g.lineWidth = 1.4;
    g.beginPath();
    pts.forEach(([x, py], k) => (k ? g.lineTo(x, py) : g.moveTo(x, py)));
    g.stroke();
    // Haze over the ridge's foot.
    g.fillStyle = vgrad(g, y - 20, y + 60, [[0, 'rgba(0,0,0,0)'], [1, `rgba(${S.cloud.haze},.35)`]]);
    g.fillRect(SKY_L, y - 20, SKY_W, 80);
  });
  return (skyArt[i] = c);
}
let moonC = null;
function moonSprite() {
  if (moonC) return moonC;
  const c = canvas(96, 96);
  const g = c.getContext('2d');
  g.translate(48, 48);
  g.fillStyle = vgrad(g, -30, 30, [[0, '#fff8e2'], [1, '#e8d8b0']]);
  g.beginPath();
  g.arc(0, 0, 30, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(190,172,136,.5)';
  for (const [x, y, rr] of [[-9, -6, 9], [7, 4, 7], [-3, 12, 5], [12, -11, 4], [-15, 8, 3]]) ell(g, 'rgba(196,178,140,.5)', x, y, rr, rr * 0.8, 0.4);
  g.strokeStyle = 'rgba(60,44,30,.6)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(0, 0, 30, 0, TAU);
  g.stroke();
  return (moonC = c);
}

// The sleeping city under the hill: rows of houses hazed by distance, roofs of clay, trees between, chimneys, a clock tower and a far
// spire. Its windows by block: one block wakes for every lantern of hers you break.
const CITY_W = 1700;
const CITY_X = -370;
const CITY_Y = 400;
let cityC = null;
const WINDOW_BLOCKS = [];
function citySprite() {
  if (cityC) return cityC;
  const c = canvas(CITY_W, 380);
  const g = c.getContext('2d');
  const r = seeded(5521);
  const rows = [
    { base: 70, h: [36, 80], wall: ['#8a7c78', '#6e6672'], roof: ['#a8786a', '#c99a7a'], haze: 0.42 },
    { base: 140, h: [50, 100], wall: ['#5e5058', '#4a4250'], roof: ['#8a4e3c', '#c27a52'], haze: 0.24 },
    { base: 220, h: [60, 120], wall: ['#3c3036', '#2c242a'], roof: ['#6a3628', '#b2643e'], haze: 0.08 },
  ];
  rows.forEach((row, ri) => {
    let x = -20;
    while (x < CITY_W) {
      const w = 34 + r() * 66;
      const h = row.h[0] + r() * (row.h[1] - row.h[0]);
      const top = row.base - h * 0.3;
      // A tree now and then between the houses.
      if (r() < 0.25) {
        const tw = 20 + r() * 26;
        const ty = top + 10;
        ell(g, '#1c2418', x + tw / 2 + 1, ty + 2, tw * 0.55, tw * 0.5);
        ell(g, ri === 2 ? '#2e4426' : ri === 1 ? '#44583c' : '#6a7a62', x + tw / 2, ty, tw * 0.52, tw * 0.46);
        ell(g, 'rgba(220,190,120,.35)', x + tw * 0.38, ty - tw * 0.18, tw * 0.25, tw * 0.18);
        x += tw * 0.8;
      }
      // The wall, lit on its left.
      g.fillStyle = hgrad(g, x, x + w, [[0, row.wall[0]], [1, row.wall[1]]]);
      g.fillRect(x, top, w, 400);
      g.strokeStyle = 'rgba(28,18,14,.7)';
      g.lineWidth = 1;
      g.strokeRect(x + 0.5, top + 0.5, w - 1, 400);
      const kind = r();
      g.beginPath();
      if (kind < 0.62) {
        const peak = top - 14 - r() * 18;
        g.moveTo(x - 4, top + 1);
        g.lineTo(x + w / 2, peak);
        g.lineTo(x + w + 4, top + 1);
        g.closePath();
        g.fillStyle = hgrad(g, x, x + w, [[0, row.roof[1]], [0.5, row.roof[1]], [0.52, row.roof[0]], [1, row.roof[0]]]);
        g.fill();
        g.stroke();
        // Tile courses.
        g.strokeStyle = 'rgba(40,20,14,.3)';
        for (let k = 1; k < 4; k++) {
          const yy = mix(peak, top, k / 4);
          const hw = (w / 2 + 4) * (k / 4);
          g.beginPath();
          g.moveTo(x + w / 2 - hw, yy);
          g.lineTo(x + w / 2 + hw, yy);
          g.stroke();
        }
      } else if (kind < 0.86) {
        // A stepped gable.
        const st = [[0, 0], [0, -10], [0.25, -10], [0.25, -20], [0.5, -26], [0.75, -20], [0.75, -10], [1, -10], [1, 0]];
        g.moveTo(x, top);
        for (const [u, v] of st) g.lineTo(x + u * w, top + v);
        g.closePath();
        g.fillStyle = row.wall[0];
        g.fill();
        g.stroke();
      } else {
        g.arc(x + w / 2, top, w * 0.32, Math.PI, 0);
        g.closePath();
        g.fillStyle = hgrad(g, x, x + w, [[0, '#7aa08a'], [1, '#3e6a5c']]);
        g.fill();
        g.stroke();
      }
      if (r() < 0.55) {
        const cx = x + w * (0.2 + r() * 0.5);
        g.fillStyle = row.wall[1];
        g.fillRect(cx, top - 30 - r() * 8, 6, 24);
        g.strokeRect(cx + 0.5, top - 30, 5, 24);
      }
      // Its windows, dark tonight; a block is one house's worth.
      if (ri && r() < 0.85) {
        const block = [];
        const cols = Math.max(1, Math.floor((w - 10) / 12));
        const floors = Math.max(1, Math.min(4, Math.floor(h / 22)));
        for (let a = 0; a < cols; a++) for (let b = 0; b < floors; b++) if (r() < 0.6) block.push([CITY_X + x + 6 + a * 12, CITY_Y + top + 8 + b * 20, 5, 8]);
        if (block.length) WINDOW_BLOCKS.push({ w: block, k: r(), row: ri });
        g.fillStyle = 'rgba(22,16,20,.75)';
        for (const [wx, wy, ww, wh] of block) g.fillRect(wx - CITY_X, wy - CITY_Y, ww, wh);
      }
      x += w + 2 + r() * 6;
    }
    // Haze over each row, warm and lighter further away.
    g.fillStyle = `rgba(214,170,140,${row.haze})`;
    g.fillRect(0, row.base - 60, CITY_W, 380);
  });
  // A clock tower on the left and a far spire, so the city reads as a city.
  g.fillStyle = '#5a4a4c';
  g.fillRect(250, 6, 30, 200);
  g.strokeStyle = 'rgba(28,18,14,.7)';
  g.strokeRect(250.5, 6.5, 29, 200);
  g.beginPath();
  g.moveTo(244, 8);
  g.lineTo(265, -36);
  g.lineTo(286, 8);
  g.closePath();
  g.fillStyle = '#4e7a68';
  g.fill();
  g.stroke();
  ell(g, '#f0dcae', 265, 34, 8, 8);
  seg(g, '#3a2a22', 1.2, [[265, 34], [265, 28]]);
  seg(g, '#3a2a22', 1.2, [[265, 34], [270, 35]]);
  g.beginPath();
  g.moveTo(1388, 70);
  g.lineTo(1400, -46);
  g.lineTo(1412, 70);
  g.closePath();
  g.fillStyle = '#7c6e72';
  g.fill();
  g.stroke();
  // Warm haze low over the whole city.
  g.fillStyle = vgrad(g, 120, 380, [[0, 'rgba(240,170,110,0)'], [1, 'rgba(60,40,44,.5)']]);
  g.fillRect(0, 120, CITY_W, 260);
  WINDOW_BLOCKS.sort((a, b) => Math.abs(a.w[0][0] - 480) - Math.abs(b.w[0][0] - 480) + (a.row - b.row) * 200);
  return (cityC = c);
}

// The sky, the moon going to eclipse, the stars, the city and its waking windows. Before the arena's bake.
export function drawRoseSky(g, view, now, c) {
  const vq = c?.vq;
  const life = lifeOf(vq);
  const k = life - 1;
  g.drawImage(skySprite(k), SKY_L, SKY_TOP, SKY_W, SKY_BOT - SKY_TOP);
  // A few stars twinkle from twilight on.
  if (k >= 1) {
    for (let i = 0; i < 24; i++) {
      const x = view.l + ((i * 211.7) % view.w);
      const y = view.t + ((i * 97.3) % 220);
      const a = (0.3 + 0.5 * Math.sin(now / 700 + i * 2.1)) * Math.min(1, k * 0.4);
      if (a > 0.05) {
        g.fillStyle = `rgba(250,244,226,${a.toFixed(3)})`;
        g.fillRect(x - 0.5, y - 2, 1, 5);
        g.fillRect(x - 2, y - 0.5, 5, 1);
      }
    }
  }
  // The moon: a halo while it's whole, then the shadow comes across it; at the eclipse a gold ring is all that's left.
  const shade = [2.4, 2.2, 1.6, 0.6, 0][k];
  glow(g, LIGHT, MOON.x, MOON.y, 120, [0.12, 0.25, 0.42, 0.34, 0.2][k]);
  g.globalAlpha = k === 0 ? 0.55 : 1;
  g.drawImage(moonSprite(), MOON.x - 48, MOON.y - 48);
  g.globalAlpha = 1;
  if (shade < 2.2) {
    g.save();
    g.beginPath();
    g.arc(MOON.x, MOON.y, MOON.r + 0.5, 0, TAU);
    g.clip();
    g.fillStyle = 'rgba(14,18,34,.94)';
    g.beginPath();
    g.arc(MOON.x - shade * MOON.r, MOON.y + shade * 4, MOON.r + 1.5, 0, TAU);
    g.fill();
    g.restore();
  }
  if (life === 5) {
    const p = 0.75 + 0.2 * Math.sin(now / 700);
    glow(g, '230,196,120', MOON.x, MOON.y, 80, 0.4 * p);
    g.strokeStyle = `rgba(246,222,160,${p.toFixed(3)})`;
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(MOON.x, MOON.y, MOON.r + 1, 0, TAU);
    g.stroke();
    // Long thin flares off the ring.
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 8; i++) {
      g.save();
      g.translate(MOON.x, MOON.y);
      g.rotate((i / 8) * TAU + now / 9000);
      g.globalAlpha = 0.1 * p;
      g.drawImage(raySprite(), -6, MOON.r, 12, 70 + (i % 3) * 30);
      g.restore();
    }
    g.restore();
  }
  g.drawImage(citySprite(), CITY_X, CITY_Y);
  // The night over the city, deeper each life (a navy tint, the windows still showing).
  if (CITY_TINT[k] > 0) {
    g.fillStyle = `rgba(8,14,36,${CITY_TINT[k]})`;
    g.fillRect(view.l - 40, CITY_Y - 50, view.w + 80, SKY_BOT - CITY_Y + 50);
  }
  // Every lantern you've broken wakes one house.
  const n = Math.min(WINDOW_BLOCKS.length, vq?.wn ?? 0);
  for (let b = 0; b < n; b++) {
    const blk = WINDOW_BLOCKS[b];
    const fl = 0.85 + 0.15 * Math.sin(now / 1300 + blk.k * 9);
    g.fillStyle = `rgba(255,214,140,${(fl * (blk.row === 1 ? 0.8 : 0.95)).toFixed(3)})`;
    for (const [wx, wy, ww, wh] of blk.w) g.fillRect(wx, wy, ww, wh);
    const [wx, wy] = blk.w[0];
    glow(g, '255,196,120', wx + 8, wy + 8, 40, 0.22 * fl);
  }
}

// ---------- The cathedral (baked once) ----------
// A stone ledge in 2.5D: its top (flags, warm and worn where everyone stands, moss at the back, a bright lip at the front), its front (a
// cornice of big dressed stones over a dark undercut, moss hanging off), the end facing the middle, an ink line round the lot.
function ledge(g, pl, deep, r, o = {}) {
  const { x, y, w } = pl;
  const x1 = x + w;
  const bl = P(x, y, DZ);
  const br = P(x1, y, DZ);
  const fl = P(x, y, -DZ);
  const fr = P(x1, y, -DZ);
  const dz = deep * sOf(-DZ);
  // The end that faces the middle.
  const endX = x1 < VX ? x1 : x > VX ? x : null;
  if (endX !== null) {
    const a = P(endX, y, DZ);
    const b = P(endX, y, -DZ);
    const c = P(endX, y + deep, -DZ);
    const d = P(endX, y + deep, DZ);
    face(g, [a, b, c, d], endX > VX ? SAND[2] : SAND[1], LINE, 1.4);
    seg(g, 'rgba(255,226,170,.4)', 1, [[b[0], b[1] + 1], [c[0], c[1] - 1]]);
  }
  // The top: flags of warm stone.
  face(g, [bl, br, fr, fl], o.top ?? SAND[4]);
  g.save();
  path(g, [bl, br, fr, fl]);
  g.clip();
  // Each flag a little lighter or darker, laid in two rows.
  const step = o.flag ?? 26;
  for (const [z0, z1] of [[DZ, 0], [0, -DZ]]) {
    for (let fx = x - r() * step; fx < x1; ) {
      const fw = step * (0.7 + r() * 0.6);
      const t = r();
      const col = t < 0.33 ? 'rgba(255,236,196,.18)' : t < 0.66 ? 'rgba(90,60,30,.14)' : 'rgba(0,0,0,0)';
      face(g, [P(fx, y, z0), P(fx + fw, y, z0), P(fx + fw, y, z1), P(fx, y, z1)], col, 'rgba(70,46,28,.45)', 0.8);
      fx += fw;
    }
  }
  // Wear where everyone stands, a seam of shade at the back, moss in the back corners and joints.
  face(g, [P(x, y, 5), P(x1, y, 5), P(x1, y, -7), P(x, y, -7)], 'rgba(255,240,206,.14)');
  face(g, [bl, br, P(x1, y, DZ - 4), P(x, y, DZ - 4)], 'rgba(40,24,14,.3)');
  for (let i = 0; i < Math.max(2, w / 40); i++) {
    const [px, py] = P(x + r() * w, y, DZ - 2 - r() * 6);
    ell(g, '#3e5a26', px, py, 6 + r() * 12, 1.8);
    ell(g, 'rgba(150,180,80,.6)', px - 2, py - 0.6, 3 + r() * 5, 0.9);
  }
  g.restore();
  // The front: big dressed stones under a bright lip, then the shade of the undercut.
  const lip = 3.5;
  const fy = fl[1];
  const fx0 = fl[0];
  const fx1 = fr[0];
  g.beginPath();
  g.rect(fx0, fy + lip, fx1 - fx0, dz - lip);
  sandstone(g, fx0, fy + lip, fx1 - fx0, dz - lip, r, { tone: 190, course: deep > 22 ? 6.5 : 6, vary: 2, moss: 0.05, lit: 0.25, foot: 0.4 });
  if (deep > 22) {
    // A corbel table: a row of little arches in shade under the eave's cornice.
    const cy = fy + lip + dz * 0.55;
    g.fillStyle = 'rgba(30,18,14,.55)';
    g.fillRect(fx0, cy - 1, fx1 - fx0, dz * 0.45 - lip + 1);
    for (let ax = fx0 + 4; ax < fx1 - 12; ax += 16) {
      g.beginPath();
      g.moveTo(ax + 1, cy + dz * 0.42);
      g.lineTo(ax + 1, cy + 4);
      g.arc(ax + 7, cy + 4, 6, Math.PI, 0);
      g.lineTo(ax + 13, cy + dz * 0.42);
      g.closePath();
      g.fillStyle = SAND[3];
      g.fill();
      g.strokeStyle = LINE;
      g.lineWidth = 1;
      g.stroke();
      ell(g, 'rgba(255,226,170,.35)', ax + 5, cy + 3, 3, 1.2);
    }
  }
  // The lip, the floor's brightest line.
  g.fillStyle = vgrad(g, fy, fy + lip, [[0, '#fff0c8'], [1, SAND[5]]]);
  g.fillRect(fx0, fy, fx1 - fx0, lip);
  seg(g, 'rgba(40,24,14,.5)', 1, [[fx0, fy + lip + 0.5], [fx1, fy + lip + 0.5]]);
  // The whole floor's ink line.
  face(g, [bl, br, fr, [fr[0], fr[1] + dz], [fl[0], fl[1] + dz], fl], null, LINE, 1.8);
  mossLip(g, fx0, fx1, fy + lip, r, o.moss ?? 1);
  // Shade under it on whatever is below.
  g.fillStyle = vgrad(g, fy + dz, fy + dz + 10, [[0, 'rgba(10,8,20,.45)'], [1, 'rgba(10,8,20,0)']]);
  g.fillRect(fx0, fy + dz, fx1 - fx0, 10);
}

// A pinnacle: a square stone shaft with a gabled cap and a crocketed spire with a gold finial, from `top` down to `foot`.
function pinnacle(g, x, top, foot, w, z, r, spire = 46) {
  plane(g, z, () => {
    path(g, [[x - w / 2, top], [x + w / 2, top], [x + w / 2, foot], [x - w / 2, foot]]);
    sandstone(g, x - w / 2, top, w, foot - top, r, { tone: 184, course: 7, vary: 3, lit: 0.35, shade: 0.4, quoins: w > 20 ? [x - w / 2, x + w / 2] : undefined });
    face(g, [[x - w / 2, top], [x + w / 2, top], [x + w / 2, foot], [x - w / 2, foot]], null, LINE, 1.8);
    seg(g, 'rgba(255,226,170,.45)', 1.4, [[x - w / 2 + 1.5, top + 2], [x - w / 2 + 1.5, foot]]);
    // A blind arch on its face.
    if (w > 20 && foot - top > 60) {
      const ay = top + 18;
      g.beginPath();
      g.moveTo(x - w * 0.25, ay + 46);
      g.lineTo(x - w * 0.25, ay + 8);
      g.quadraticCurveTo(x, ay - 6, x + w * 0.25, ay + 8);
      g.lineTo(x + w * 0.25, ay + 46);
      g.closePath();
      g.fillStyle = 'rgba(30,18,14,.55)';
      g.fill();
      g.strokeStyle = LINE;
      g.lineWidth = 1.2;
      g.stroke();
    }
    // The cap, then the spire with crockets.
    face(g, [[x - w / 2 - 4, top + 1], [x, top - 18], [x + w / 2 + 4, top + 1]], SAND[4], LINE, 1.6);
    face(g, [[x, top - 18], [x + w / 2 + 4, top + 1], [x + 2, top + 1]], 'rgba(30,36,70,.3)');
    if (spire > 0) {
      face(g, [[x - 5, top - 10], [x, top - 10 - spire], [x + 5, top - 10]], SAND[3], LINE, 1.4);
      face(g, [[x, top - 10 - spire], [x + 5, top - 10], [x + 1, top - 10]], 'rgba(30,36,70,.35)');
      for (let v = top - 20; v > top - 4 - spire; v -= 10) {
        const u = (top - 10 - v) / spire;
        for (const d of [-1, 1]) {
          const cx = x + d * (5 * (1 - u) + 2);
          ell(g, LINE, cx, v, 2.6, 2);
          ell(g, d < 0 ? SAND[5] : SAND[3], cx, v - 0.3, 1.9, 1.4);
        }
      }
      ell(g, LINE, x, top - 13 - spire, 3.6, 3.6);
      ell(g, GOLD, x, top - 13 - spire, 2.6, 2.6);
      ell(g, '#fff6d8', x - 0.8, top - 14 - spire, 1, 1);
    }
  });
}

// A gargoyle's head under the outer end of its ledge, mouth open toward the arena's side (moth dust pours from it before a gust).
export const GARGOYLE_MOUTHS = [
  [146, 362],
  [814, 362],
];
function gargoyle(g, x, y, dir) {
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  g.lineJoin = 'round';
  // Wings folded down its back, behind.
  face(g, [[6, -4], [22, -20], [20, -2], [16, 8]], SAND[2], LINE, 1.4);
  // Neck out of the stone, a heavy brow, horns, the open jaw.
  g.beginPath();
  g.moveTo(18, -6);
  g.quadraticCurveTo(4, -12, -10, -8);
  g.quadraticCurveTo(-20, -6, -24, 2);
  g.lineTo(-31, 4);
  g.lineTo(-24, 8);
  g.quadraticCurveTo(-14, 6, -10, 12);
  g.quadraticCurveTo(-2, 20, 18, 16);
  g.closePath();
  g.fillStyle = vgrad(g, -12, 18, [[0, SAND[4]], [0.6, SAND[3]], [1, SAND[1]]]);
  g.fill();
  g.strokeStyle = LINE;
  g.lineWidth = 1.6;
  g.stroke();
  face(g, [[-6, -10], [-2, -22], [7, -25], [2, -16], [2, -9]], SAND[3], LINE, 1.3);
  face(g, [[-29, 5], [-16, 3], [-18, 10]], INKY);
  ell(g, 'rgba(250,236,200,.9)', -12, -3, 1.7, 1.7);
  seg(g, SAND[5], 1.4, [[-22, 0], [-12, -8], [4, -8]]);
  seg(g, 'rgba(60,84,40,.9)', 2, [[8, 14], [14, 15]]);
  g.restore();
}

// The facade behind the play floors: the gable, two corner pinnacles, the lancets over the sills, ivy.
const FZ = 70;
function facade(g, r) {
  const L = 226;
  const R = 734;
  plane(g, FZ, () => {
    const wall = [[L, 700], [L, 40], [480, -120], [R, 40], [R, 700]];
    path(g, wall);
    sandstone(g, L, -130, R - L, 830, r, { tone: 176, course: 10, vary: 5, moss: 0.03, lit: 0.22, shade: 0.3, foot: 0.45 });
    face(g, wall, null, LINE, 2.2);
    // The gable's coping: a thick band of dressed stone along each slope, crockets on it, a gold moth on the top.
    for (const [ax, ay, bx, by] of [[L - 8, 46, 480, -126], [R + 8, 46, 480, -126]]) {
      const nx = 0;
      const pts = [[ax, ay], [bx, by], [bx, by + 14], [ax, ay + 14]];
      face(g, pts, ax < 480 ? SAND[5] : SAND[4], LINE, 1.8);
      seg(g, 'rgba(60,40,24,.45)', 1, [[ax, ay + 9 + nx], [bx, by + 9]]);
      for (let u = 0.08; u < 0.94; u += 0.11) {
        const cx = mix(ax, bx, u);
        const cy = mix(ay, by, u);
        ell(g, LINE, cx, cy - 2, 4.2, 3.2, ax < 480 ? -0.6 : 0.6);
        ell(g, ax < 480 ? SAND[5] : SAND[3], cx, cy - 2.4, 3.2, 2.3, ax < 480 ? -0.6 : 0.6);
      }
    }
    // The finial: a stone moth with gold-leafed wings, the cathedral's own sign (it tells you whose roof this is).
    g.save();
    g.translate(480, -132);
    for (const d of [-1, 1]) {
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(d * 14, -22, d * 22, -10);
      g.quadraticCurveTo(d * 18, 0, d * 6, 4);
      g.quadraticCurveTo(d * 16, 10, d * 12, 18);
      g.quadraticCurveTo(d * 4, 14, 0, 6);
      g.closePath();
      g.fillStyle = vgrad(g, -22, 18, [[0, '#fbe3a0'], [1, '#b88834']]);
      g.fill();
      g.strokeStyle = LINE;
      g.lineWidth = 1.5;
      g.stroke();
      ell(g, 'rgba(90,60,24,.7)', d * 12, -8, 3, 3);
    }
    ell(g, LINE, 0, 4, 3.2, 9);
    ell(g, SAND[4], 0, 4, 2.2, 8);
    g.restore();
    // A statue niche high in the gable: the cathedral's own Lady of the Lamp, her lamp dark.
    g.beginPath();
    g.moveTo(462, -6);
    g.lineTo(462, -50);
    g.quadraticCurveTo(480, -74, 498, -50);
    g.lineTo(498, -6);
    g.closePath();
    g.fillStyle = '#2a1c16';
    g.fill();
    g.strokeStyle = SAND[5];
    g.lineWidth = 3;
    g.stroke();
    g.strokeStyle = LINE;
    g.lineWidth = 1.2;
    g.stroke();
    ell(g, SAND[3], 480, -44, 5, 6);
    g.beginPath();
    g.moveTo(474, -38);
    g.quadraticCurveTo(480, -42, 486, -38);
    g.lineTo(489, -8);
    g.lineTo(471, -8);
    g.closePath();
    g.fillStyle = vgrad(g, -40, -8, [[0, SAND[4]], [1, SAND[2]]]);
    g.fill();
    g.strokeStyle = LINE;
    g.lineWidth = 1;
    g.stroke();
    ell(g, '#3a2a22', 489, -30, 2.5, 3);
    // A string course across the wall under the rose window's level and over the lancets.
    for (const v of [96, 286]) {
      face(g, [[L, v], [R, v], [R, v + 8], [L, v + 8]], SAND[4], LINE, 1.2);
      g.fillStyle = 'rgba(30,20,30,.3)';
      g.fillRect(L, v + 8, R - L, 4);
    }
    // The lancets over the sills: tall, pointed, stained glass lit from inside.
    for (const cx of [340, 620]) lancet(g, cx, 120, 262, 32, r);
  });
  // Ivy up the wall's foot and round the lancets.
  plane(g, FZ - 2, () => {
    ivy(g, L + 6, 300, 150, -1.3, r);
    ivy(g, R - 8, 320, 170, -1.9, r);
    ivy(g, 306, 270, 60, -0.4, r, 0.5);
    ivy(g, 656, 268, 70, -2.6, r, 0.5);
  });
  // Pinnacles at its corners.
  pinnacle(g, L - 2, -10, 700, 28, FZ, r, 72);
  pinnacle(g, R + 2, -10, 700, 28, FZ, r, 72);
}
// A lancet: a stone surround, then glass in a diamond lattice of stained panes, a mullion, warm light from inside.
function lancet(g, cx, top, bot, hw, r) {
  const arch = (w, lift) => {
    g.beginPath();
    g.moveTo(cx - w, bot);
    g.lineTo(cx - w, top + 30);
    g.quadraticCurveTo(cx - w, top - 4 - lift, cx, top - 14 - lift);
    g.quadraticCurveTo(cx + w, top - 4 - lift, cx + w, top + 30);
    g.lineTo(cx + w, bot);
    g.closePath();
  };
  arch(hw + 9, 8);
  g.fillStyle = hgrad(g, cx - hw - 9, cx + hw + 9, [[0, SAND[5]], [0.6, SAND[4]], [1, SAND[3]]]);
  g.fill();
  g.strokeStyle = LINE;
  g.lineWidth = 1.8;
  g.stroke();
  arch(hw, 0);
  g.fillStyle = '#2a1810';
  g.fill();
  g.save();
  g.clip();
  // Panes: diamonds, each its own glass colour, brighter toward the middle and the top.
  const d = 11;
  for (let v = top - 20; v < bot + d; v += d) {
    for (let u = cx - hw - d; u < cx + hw + d; u += d) {
      const ox = ((v - top) / d) % 2 ? d / 2 : 0;
      const px = u + ox;
      const col = GLASS[Math.floor(r() * GLASS.length)];
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(px, v - d / 2);
      g.lineTo(px + d / 2, v);
      g.lineTo(px, v + d / 2);
      g.lineTo(px - d / 2, v);
      g.closePath();
      g.fill();
    }
  }
  // Lead between them.
  g.strokeStyle = 'rgba(30,18,12,.85)';
  g.lineWidth = 1.1;
  for (let k = -20; k < 20; k++) {
    g.beginPath();
    g.moveTo(cx - hw + k * d, top - 30);
    g.lineTo(cx - hw + k * d + 200, top + 170);
    g.moveTo(cx + hw - k * d, top - 30);
    g.lineTo(cx + hw - k * d - 200, top + 170);
    g.stroke();
  }
  // Lit from inside: bright in the middle, darker at the foot.
  light(g, '255,226,160', cx, top + 40, hw * 1.6, 0.35, 90);
  g.fillStyle = vgrad(g, top, bot, [[0, 'rgba(0,0,0,0)'], [0.7, 'rgba(20,10,8,.1)'], [1, 'rgba(20,10,8,.45)']]);
  g.fillRect(cx - hw, top - 20, hw * 2, bot - top + 20);
  g.restore();
  // The mullion and a transom of tracery.
  face(g, [[cx - 2.5, top - 12], [cx + 2.5, top - 12], [cx + 2.5, bot], [cx - 2.5, bot]], SAND[4], LINE, 1.1);
  g.strokeStyle = LINE;
  g.lineWidth = 4;
  g.beginPath();
  g.arc(cx, top + 14, hw * 0.45, 0, TAU);
  g.stroke();
  g.strokeStyle = SAND[4];
  g.lineWidth = 2.4;
  g.stroke();
  arch(hw, 0);
  g.strokeStyle = LINE;
  g.lineWidth = 1.4;
  g.stroke();
}

// The rose window: a deep stone ring, twelve petals of stained glass round a gold heart, tracery, lit from behind by her.
function roseWindow(g, r) {
  plane(g, 60, () => {
    const cx = ROSE.x;
    const cy = ROSE.y;
    const R = 112;
    // The deep stone ring, in voussoirs.
    ell(g, LINE, cx, cy, R + 19, R + 19);
    for (let k = 0; k < 36; k++) {
      const a0 = (k / 36) * TAU;
      const a1 = ((k + 1) / 36) * TAU;
      g.beginPath();
      g.arc(cx, cy, R + 17, a0 + 0.01, a1 - 0.01);
      g.arc(cx, cy, R + 4, a1 - 0.01, a0 + 0.01, true);
      g.closePath();
      const lit = clamp01(0.5 - Math.cos(a0 + 0.6) * 0.5);
      g.fillStyle = `rgb(${Math.round(mix(150, 236, lit))},${Math.round(mix(112, 206, lit))},${Math.round(mix(80, 160, lit))})`;
      g.fill();
    }
    ell(g, '#24140e', cx, cy, R + 4, R + 4);
    // Glass: three rings of panes; the heart gold, the petals amber and ember, teal between, straw at the rim.
    const ringCols = [[GLASS[1], GLASS[6], GLASS[0]], [GLASS[0], GLASS[2], GLASS[1], GLASS[4]], [GLASS[2], GLASS[5], GLASS[0], GLASS[3], GLASS[4]]];
    for (let ring = 0; ring < 3; ring++) {
      const r0 = (R * ring) / 3;
      const r1 = (R * (ring + 1)) / 3;
      const n = 12 * (ring + 1);
      for (let k = 0; k < n; k++) {
        const a0 = (k / n) * TAU;
        const a1 = ((k + 1) / n) * TAU;
        g.beginPath();
        g.arc(cx, cy, r1, a0, a1);
        g.arc(cx, cy, r0, a1, a0, true);
        g.closePath();
        g.fillStyle = ringCols[ring][(k + Math.floor(r() * 2)) % ringCols[ring].length];
        g.fill();
      }
    }
    // Her light behind it: a gold heart, warm all through.
    light(g, '255,230,170', cx, cy, R * 0.9, 0.55);
    light(g, '255,214,140', cx, cy, R * 1.2, 0.25);
    // Lead lines.
    g.strokeStyle = 'rgba(30,16,10,.75)';
    g.lineWidth = 1;
    for (let ring = 1; ring < 3; ring++) {
      for (let k = 0; k < 12 * (ring + 1); k++) {
        const a = (k / (12 * (ring + 1))) * TAU;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * (R * ring) / 3, cy + Math.sin(a) * (R * ring) / 3);
        g.lineTo(cx + Math.cos(a) * (R * (ring + 1)) / 3, cy + Math.sin(a) * (R * (ring + 1)) / 3);
        g.stroke();
      }
    }
    // Tracery: twelve spokes, petal rings, the hub, in pale stone over an ink line.
    const trace = (w, col) => {
      g.strokeStyle = col;
      g.lineCap = 'round';
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * TAU - Math.PI / 2;
        g.lineWidth = w + 1.6;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * R * 0.2, cy + Math.sin(a) * R * 0.2);
        g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
        g.stroke();
        const b = a + TAU / 24;
        g.lineWidth = w;
        g.beginPath();
        g.arc(cx + Math.cos(b) * R * 0.66, cy + Math.sin(b) * R * 0.66, R * 0.2, 0, TAU);
        g.stroke();
      }
      g.lineWidth = w + 1;
      for (const k of [0.33, 1]) {
        g.beginPath();
        g.arc(cx, cy, R * k, 0, TAU);
        g.stroke();
      }
    };
    trace(4.6, LINE);
    trace(2.4, SAND[5]);
    ell(g, LINE, cx, cy, R * 0.14, R * 0.14);
    ell(g, GOLD, cx, cy, R * 0.11, R * 0.11);
    // A moth worked in gold into the heart.
    for (const d of [-1, 1]) ell(g, 'rgba(120,80,30,.8)', cx + d * 5, cy - 1, 5, 3.4, d * 0.5);
    g.lineCap = 'butt';
  });
}

// The nave roofs behind the eaves: copper gone green, ribbed, rising toward the facade; under each eave the clerestory wall, lit windows,
// buttresses, down out of sight.
function nave(g, pl, r, left) {
  const { x, y, w } = pl;
  const x1 = x + w;
  const b0 = P(x, y, DZ);
  const b1 = P(x1, y, DZ);
  const t0 = P(x, y - 46, DZ + 120);
  const t1 = P(x1, y - 46, DZ + 120);
  face(g, [t0, t1, b1, b0], null);
  g.fillStyle = vgrad(g, t0[1], b0[1], [[0, COPPER[4]], [0.25, COPPER[3]], [0.7, COPPER[2]], [1, COPPER[0]]]);
  g.fill();
  // Courses of copper sheet across the slope, and the odd darker patched sheet.
  for (let v = 8; v < 46; v += 9) {
    const a = P(x, y - v, DZ + (v / 46) * 120);
    const b = P(x1, y - v, DZ + (v / 46) * 120);
    seg(g, 'rgba(10,22,18,.45)', 1, [a, b]);
  }
  for (let k = 0; k < 5; k++) {
    const u = x + 10 + r() * (w - 40);
    const v = 6 + r() * 30;
    face(g, [P(u, y - v, DZ + (v / 46) * 120), P(u + 20, y - v, DZ + (v / 46) * 120), P(u + 20, y - v - 8, DZ + ((v + 8) / 46) * 120), P(u, y - v - 8, DZ + ((v + 8) / 46) * 120)], 'rgba(12,26,20,.25)');
  }
  // Standing seams, lit on one side.
  for (let u = x + 11; u < x1; u += 20) {
    const a = P(u, y, DZ);
    const b = P(u, y - 46, DZ + 120);
    seg(g, 'rgba(14,30,28,.7)', 1.4, [a, b]);
    seg(g, 'rgba(190,230,200,.45)', 0.8, [[a[0] - 1.2, a[1]], [b[0] - 1.2, b[1]]]);
  }
  // Streaks of verdigris and a sunlit ridge.
  for (let k = 0; k < 6; k++) {
    const u = x + r() * w;
    const a = P(u, y - 40, DZ + 104);
    ell(g, 'rgba(160,210,180,.25)', a[0], a[1] + 6, 4, 10);
  }
  face(g, [t0, t1, P(x1, y - 42, DZ + 108), P(x, y - 42, DZ + 108)], 'rgba(255,214,160,.35)');
  face(g, [t0, t1, b1, b0], null, LINE, 1.8);
  // The clerestory under the eave: sandstone, tall windows lit warm from within, a buttress beside each.
  const f0 = P(x, y + 26, -DZ);
  const f1 = P(x1, y + 26, -DZ);
  g.beginPath();
  g.rect(f0[0], f0[1], f1[0] - f0[0], 480);
  sandstone(g, f0[0], f0[1], f1[0] - f0[0], 480, r, { tone: 150, course: 9, vary: 4, lit: 0.15, shade: 0.3, foot: 0.7 });
  for (let u = x + 30; u < x1 - 20; u += 70) {
    const [wx, wy] = P(u, y + 60, -DZ);
    g.beginPath();
    g.moveTo(wx - 3, wy + 92);
    g.lineTo(wx - 3, wy + 14);
    g.quadraticCurveTo(wx + 12, wy - 10, wx + 27, wy + 14);
    g.lineTo(wx + 27, wy + 92);
    g.closePath();
    g.fillStyle = SAND[4];
    g.fill();
    g.strokeStyle = LINE;
    g.lineWidth = 1.4;
    g.stroke();
    g.beginPath();
    g.moveTo(wx, wy + 90);
    g.lineTo(wx, wy + 14);
    g.quadraticCurveTo(wx + 12, wy - 4, wx + 24, wy + 14);
    g.lineTo(wx + 24, wy + 90);
    g.closePath();
    g.fillStyle = vgrad(g, wy, wy + 90, [[0, '#ffd88a'], [0.5, '#e8a046'], [1, '#7a3a1e']]);
    g.fill();
    seg(g, 'rgba(40,20,10,.8)', 1.4, [[wx + 12, wy + 2], [wx + 12, wy + 90]]);
    for (let v = wy + 24; v < wy + 90; v += 14) seg(g, 'rgba(40,20,10,.6)', 1, [[wx, v], [wx + 24, v]]);
    glow(g, '255,200,120', wx + 12, wy + 40, 34, 0.25, 50);
    // A buttress beside it, lit on its left.
    face(g, [[wx + 40, wy - 10], [wx + 54, wy - 10], [wx + 54, wy + 200], [wx + 40, wy + 200]], SAND[3], LINE, 1.3);
    face(g, [[wx + 40, wy - 10], [wx + 44, wy - 10], [wx + 44, wy + 200], [wx + 40, wy + 200]], 'rgba(255,226,170,.45)');
    face(g, [[wx + 38, wy - 10], [wx + 47, wy - 24], [wx + 56, wy - 10]], SAND[4], LINE, 1.2);
  }
  // The outer corner: a tower's edge into the gap.
  const ex = left ? f0[0] : f1[0] - 18;
  face(g, [[ex, f0[1] - 4], [ex + 18, f0[1] - 4], [ex + 18, f0[1] + 480], [ex, f0[1] + 480]], left ? SAND[4] : SAND[2], LINE, 1.6);
  seg(g, left ? 'rgba(255,226,170,.5)' : 'rgba(20,24,50,.35)', 3, [[ex + (left ? 3 : 15), f0[1]], [ex + (left ? 3 : 15), f0[1] + 480]]);
  // Long shade down the wall from the cornice.
  g.fillStyle = vgrad(g, f0[1], f0[1] + 16, [[0, 'rgba(20,12,20,.45)'], [1, 'rgba(20,12,20,0)']]);
  g.fillRect(f0[0], f0[1], f1[0] - f0[0], 16);
}

// The crossing well between the eaves: its walls going down, warm at the foot where the chapel candle burns on its altar.
function well(g, r) {
  const a = P(DROP.x, 420, -DZ);
  const b = P(DROP.x + DROP.w, 420, -DZ);
  const top = a[1] + 20;
  g.beginPath();
  g.rect(a[0], top, b[0] - a[0], 400);
  sandstone(g, a[0], top, b[0] - a[0], 400, r, { tone: 110, course: 8, vary: 4, lit: 0, shade: 0.4, foot: false, moss: 0.08 });
  g.fillStyle = vgrad(g, top, top + 400, [[0, 'rgba(10,8,18,.85)'], [0.35, 'rgba(14,10,18,.55)'], [1, 'rgba(60,30,14,.1)']]);
  g.fillRect(a[0], top, b[0] - a[0], 400);
  // The side walls in deeper shade.
  g.fillStyle = 'rgba(8,6,14,.5)';
  g.fillRect(a[0], top, 14, 400);
  g.fillRect(b[0] - 14, top, 14, 400);
  // A small altar, and the candle on it (its flame is live).
  const [cx, cy] = P(CANDLE.x, CANDLE.y, 30);
  face(g, [[cx - 26, cy], [cx + 26, cy], [cx + 26, cy + 40], [cx - 26, cy + 40]], SAND[3], LINE, 1.4);
  face(g, [[cx - 31, cy - 4], [cx + 31, cy - 4], [cx + 31, cy + 2], [cx - 31, cy + 2]], SAND[5], LINE, 1.2);
  face(g, [[cx - 8, cy + 10], [cx + 8, cy + 10], [cx + 8, cy + 30], [cx - 8, cy + 30]], 'rgba(120,80,30,.6)');
  face(g, [[cx - 3, cy - 20], [cx + 3, cy - 20], [cx + 3, cy - 4], [cx - 3, cy - 4]], CREAM, LINE, 1);
  light(g, '255,210,140', cx, cy - 20, 90, 0.25);
}

// An ink line round everything baked so far: the cathedral's outline against the sky (art.js's `outlineCanvas` way).
function inkRim(g, wpx) {
  const c = g.canvas;
  const t = canvas(c.width, c.height);
  const tg = t.getContext('2d');
  tg.drawImage(c, 0, 0);
  tg.globalCompositeOperation = 'source-in';
  tg.fillStyle = '#1c110b';
  tg.fillRect(0, 0, c.width, c.height);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'destination-over';
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) g.drawImage(t, dx * wpx, dy * wpx);
  g.restore();
}

// The bake: the cathedral over transparency (the sky and city are drawn live behind it).
export function bakeRoseWindow(g, view, left, top, wide, tall) {
  const r = seeded(7714);
  const pl = plats();
  const [eaveL, eaveR, gargL, gargR, sillL, sillR, hood] = pl;
  facade(g, r);
  roseWindow(g, r);
  well(g, r);
  nave(g, eaveL, r, true);
  nave(g, eaveR, r, false);
  // The pinnacles under the gargoyle ledges, standing on the eaves (a short spire behind each, at the back of its floor).
  for (const gl of [gargL, gargR]) {
    const cx = gl.x + gl.w / 2;
    pinnacle(g, cx, gl.y - 62, gl.y, 16, DZ + 6, r, 34);
    pinnacle(g, cx, gl.y - 2, eaveL.y, 44, 8, r, 0);
  }
  // Corbels under the sills and the hood stone, into the wall: carved brackets with a scroll.
  for (const sl of [sillL, sillR, hood]) {
    for (const u of [sl.x + 14, sl.x + sl.w - 26]) {
      const [cx, cy] = P(u, sl.y + 14, -DZ + 6);
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + 12, cy);
      g.lineTo(cx + 12, cy + 24);
      g.quadraticCurveTo(cx + 4, cy + 22, cx + 2, cy + 14);
      g.quadraticCurveTo(cx, cy + 8, cx, cy + 4);
      g.closePath();
      g.fillStyle = hgrad(g, cx, cx + 12, [[0, SAND[5]], [1, SAND[2]]]);
      g.fill();
      g.strokeStyle = LINE;
      g.lineWidth = 1.3;
      g.stroke();
      ell(g, SAND[2], cx + 6, cy + 18, 2.4, 2.4);
    }
  }
  // Higher floors behind lower ones.
  for (const l of [hood, sillL, sillR]) ledge(g, l, 14, r, { flag: 22, moss: 0.8 });
  for (const l of [gargL, gargR]) ledge(g, l, 16, r, { flag: 22 });
  gargoyle(g, GARGOYLE_MOUTHS[0][0] + 10, GARGOYLE_MOUTHS[0][1] - 2, 1);
  gargoyle(g, GARGOYLE_MOUTHS[1][0] - 10, GARGOYLE_MOUTHS[1][1] - 2, -1);
  ledge(g, eaveL, 30, r, { flag: 30 });
  ledge(g, eaveR, 30, r, { flag: 30 });
  // The lanterns' iron brackets, baked (a scrolled arm into the stone); the lanterns themselves are live.
  for (const l of LANTERNS) {
    const [bx, by] = P(l.x, l.y, DZ - 6);
    seg(g, IRON, 2.6, [[bx, by], [bx, by - 4]]);
    seg(g, IRON, 2, [[bx - 8, by], [bx + 8, by]]);
    g.strokeStyle = IRON;
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(bx - 8, by - 3, 3, Math.PI * 0.5, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(bx + 8, by - 3, 3, Math.PI, Math.PI * 2.5);
    g.stroke();
  }
  inkRim(g, Math.max(1.2, 1.6 * g.getTransform().a));
  // The low sun's warmth across the stone from the left, the rose window's own light round it, and blue shade in the depths below.
  g.save();
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = hgrad(g, left, left + wide, [[0, 'rgba(255,170,90,.18)'], [0.45, 'rgba(255,170,90,0)'], [1, 'rgba(20,30,70,.16)']]);
  g.fillRect(left, top, wide, tall);
  g.fillStyle = vgrad(g, 400, top + tall, [[0, 'rgba(14,16,40,0)'], [0.4, 'rgba(14,16,40,.3)'], [1, 'rgba(10,10,26,.6)']]);
  g.fillRect(left, 400, wide, top + tall - 400);
  g.restore();
  light(g, LIGHT, ROSE.x, ROSE.y, 260, 0.06, 200);
}
bakeRoseWindow.clear = true;

// ---------- Live, over the bake and under the fighters ----------
const BEAM_H = 7;
// A lantern: a brass cage with a pointed cap and a ring; lit, a cream flame and her glow; cracked, flickering; out, dark glass and smoke.
function lanternAt(g, l, hp, now, i) {
  const x = l.x;
  const y = l.y - LANTERN_UP;
  const lit = hp > 0;
  const fl = lit ? (hp < 3 ? 0.55 + 0.45 * Math.abs(Math.sin(now / (hp === 1 ? 45 : 90) + i)) : 0.9 + 0.1 * Math.sin(now / 200 + i)) : 0;
  if (lit) {
    glow(g, LIGHT, x, y, 64, 0.42 * fl);
    glow(g, '255,236,190', x, y, 22, 0.6 * fl);
  }
  g.lineJoin = 'round';
  // The ring and the cap.
  g.strokeStyle = LINE;
  g.lineWidth = 3.2;
  g.beginPath();
  g.arc(x, y - 27, 3.5, 0, TAU);
  g.stroke();
  g.strokeStyle = BRASS[2];
  g.lineWidth = 1.6;
  g.stroke();
  face(g, [[x - 10, y - 12], [x, y - 24], [x + 10, y - 12]], null, LINE, 1.6);
  g.fillStyle = hgrad(g, x - 10, x + 10, [[0, BRASS[3]], [0.5, BRASS[2]], [1, BRASS[1]]]);
  g.fill();
  // The glass.
  g.fillStyle = lit ? `rgba(255,230,160,${(0.55 + 0.4 * fl).toFixed(3)})` : 'rgba(46,44,48,.92)';
  g.fillRect(x - 7, y - 11, 14, 22);
  if (lit) {
    g.fillStyle = `rgba(255,250,232,${fl.toFixed(3)})`;
    g.beginPath();
    g.moveTo(x, y - 7 - 3 * fl);
    g.quadraticCurveTo(x + 3.5, y + 1, x, y + 5);
    g.quadraticCurveTo(x - 3.5, y + 1, x, y - 7 - 3 * fl);
    g.fill();
  }
  // Brass bands and bars.
  for (const bx of [-8, -0.7, 6.6]) {
    g.fillStyle = LINE;
    g.fillRect(x + bx - 0.3, y - 12, 2, 24);
    g.fillStyle = BRASS[1];
    g.fillRect(x + bx, y - 12, 1.4, 24);
  }
  face(g, [[x - 10, y - 13], [x + 10, y - 13], [x + 10, y - 10], [x - 10, y - 10]], BRASS[3], LINE, 1.2);
  face(g, [[x - 10, y + 10], [x + 10, y + 10], [x + 10, y + 14], [x - 10, y + 14]], BRASS[2], LINE, 1.2);
  // Cracks, one per shot taken.
  g.strokeStyle = lit ? 'rgba(255,252,236,.95)' : 'rgba(160,160,160,.75)';
  g.lineWidth = 0.9;
  const cracks = 3 - Math.max(0, hp);
  for (let c = 0; c < cracks; c++) {
    g.beginPath();
    g.moveTo(x - 5 + c * 4, y - 9);
    g.lineTo(x - 2 + c * 3, y - 1);
    g.lineTo(x - 4 + c * 4, y + 9);
    g.stroke();
  }
  if (!lit) {
    for (let k = 0; k < 3; k++) {
      const a = ((now / 2600 + k / 3) % 1 + 1) % 1;
      glow(g, '150,146,138', x + Math.sin(now / 700 + k) * 4 + a * 6, y - 28 - a * 50, 5 + a * 10, (1 - a) * 0.35);
    }
  }
  // Its pips: one per shot left, gold in an ink edge.
  for (let k = 0; k < 3; k++) {
    g.fillStyle = LINE;
    g.fillRect(x - 9 + k * 6.5, y + 17, 5.4, 3.6);
    g.fillStyle = k < hp ? GOLD : 'rgba(110,100,90,.9)';
    g.fillRect(x - 8.4 + k * 6.5, y + 17.6, 4.2, 2.4);
  }
}
// A light bridge or spoke: a slab of her light, a bright cream top and edge, a soft bloom round it, motes rising. st 0 the warning
// outline, 1 solid, 2 flickering out. `a` steps into that state, `of` its length; trap: hairline cracks from the moment it's solid.
function beam(g, i, st, a, trap, of, now) {
  const pl = lightFloor(i);
  const spoke = i >= BRIDGES.length;
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  const y = pl.y;
  const fl = P(x0, y, -DZ * 0.6);
  const fr = P(x1, y, -DZ * 0.6);
  const bl = P(x0, y, DZ * 0.6);
  const br = P(x1, y, DZ * 0.6);
  if (st === 0) {
    const u = clamp01(a / Math.max(1, of));
    const p = 0.6 + 0.4 * Math.sin(now / 60);
    g.lineWidth = 3;
    g.setLineDash([6, 4]);
    g.lineDashOffset = -now / 30;
    g.strokeStyle = `rgba(28,17,11,${(0.4 * u).toFixed(3)})`;
    face(g, [bl, br, fr, fl], null, `rgba(28,17,11,${(0.35 * u).toFixed(3)})`, 3);
    face(g, [bl, br, fr, fl], null, `rgba(255,236,180,${(0.3 + 0.6 * u * p).toFixed(3)})`, 1.4);
    g.setLineDash([]);
    g.lineDashOffset = 0;
    return;
  }
  let k = 1;
  if (st === 2) k = 0.35 + 0.65 * (Math.sin(now / 28) > 0 ? 1 : 0.15) * (1 - a / Math.max(1, of));
  glow(g, LIGHT, (x0 + x1) / 2, y + 2, (x1 - x0) * 0.75, 0.38 * k, 30);
  // The slab: its top, its front face fading down, edged in ink so it reads as a floor.
  face(g, [bl, br, fr, fl], null);
  g.fillStyle = `rgba(255,240,196,${(0.7 * k).toFixed(3)})`;
  g.fill();
  path(g, [fl, fr, [fr[0], fr[1] + BEAM_H], [fl[0], fl[1] + BEAM_H]]);
  g.fillStyle = vgrad(g, fl[1], fl[1] + BEAM_H, [[0, `rgba(250,214,130,${(0.85 * k).toFixed(3)})`], [1, `rgba(220,170,80,${(0.25 * k).toFixed(3)})`]]);
  g.fill();
  face(g, [bl, br, fr, [fr[0], fr[1] + BEAM_H], [fl[0], fl[1] + BEAM_H], fl], null, `rgba(60,36,14,${(0.55 * k).toFixed(3)})`, 1.4);
  g.fillStyle = `rgba(255,252,240,${k.toFixed(3)})`;
  g.fillRect(fl[0] + 1, fl[1] - 0.8, fr[0] - fl[0] - 2, 1.8);
  // A gold filigree under it: little moth-wing scallops, so it reads as hers.
  g.strokeStyle = `rgba(250,214,130,${(0.6 * k).toFixed(3)})`;
  g.lineWidth = 1;
  for (let sx = fl[0] + 6; sx < fr[0] - 8; sx += 14) {
    g.beginPath();
    g.arc(sx + 7, fl[1] + BEAM_H, 6, 0, Math.PI);
    g.stroke();
  }
  // Light motes rising off it.
  for (let m = 0; m < (spoke ? 3 : 6); m++) {
    const u = ((now / 1400 + m * 0.21 + i * 0.13) % 1 + 1) % 1;
    g.fillStyle = `rgba(255,248,226,${((1 - u) * 0.8 * k).toFixed(3)})`;
    g.fillRect(x0 + ((m * 53 + i * 31) % pl.w), y - 3 - u * 26, 2, 2);
  }
  if (trap) {
    g.strokeStyle = `rgba(60,30,14,${(0.85 * k).toFixed(3)})`;
    g.lineWidth = 1.1;
    for (const u of [0.25, 0.55, 0.8]) {
      const cx = x0 + pl.w * u;
      g.beginPath();
      g.moveTo(cx - 6, fl[1] - 3);
      g.lineTo(cx + 1, fl[1] + 1);
      g.lineTo(cx - 3, fl[1] + 6);
      g.stroke();
    }
  }
}

// After the bake, under everyone: the night's tint over the stone (and the eclipse's ledge outlines), the chapel candle, the lanterns,
// the bridges and spokes, the moth dust from the gargoyles before a gust.
export function drawRoseLive(g, view, now, c) {
  const vq = c?.vq;
  const life = lifeOf(vq);
  const tint = TINT[life - 1];
  if (tint > 0) {
    g.fillStyle = `rgba(10,16,40,${tint.toFixed(3)})`;
    g.fillRect(view.l - 40, view.t - 40, view.w + 80, view.h + 80);
    // The moon's cool light on the right-hand stone from nightfall on.
    if (life >= 3 && life < 5) light(g, '150,170,210', 820, 120, 520, 0.06, 420);
  }
  if (life === 5) {
    // The eclipse: the ledges kept as faint gold lines so you can still read where to stand.
    const p = 0.5 + 0.1 * Math.sin(now / 600);
    for (const pl of plats()) {
      const a = P(pl.x, pl.y, -DZ);
      const b = P(pl.x + pl.w, pl.y, -DZ);
      seg(g, `rgba(28,17,11,${p.toFixed(3)})`, 3.4, [a, b]);
      seg(g, `rgba(246,222,160,${p.toFixed(3)})`, 1.5, [a, b]);
    }
  }
  // The chapel candle at the foot of the well; it goes out as she reaches it in her last fall.
  const out = c?.ph === 'done' || (c?.ph === 'fall' && c.t >= FALL_SCENE * 0.85);
  if (!out) {
    const [cx, cy] = P(CANDLE.x, CANDLE.y - 18, 30);
    const k = 0.85 + 0.15 * Math.sin(now / 160) * Math.sin(now / 71);
    glow(g, LIGHT, cx, cy, 80, 0.36 * k);
    ell(g, `rgba(255,214,130,${(0.8 * k).toFixed(3)})`, cx, cy - 3, 4, 8 * k);
    ell(g, `rgba(255,250,232,${k.toFixed(3)})`, cx, cy - 2, 2.2, 5 * k);
  }
  if (!vq) {
    // Before the room's first word (the page building): the lanterns lit.
    LANTERNS.forEach((l, i) => lanternAt(g, l, 3, now, i));
    return;
  }
  vq.la?.forEach((hp, i) => lanternAt(g, LANTERNS[i], hp, now, i));
  if (vq.mp) beam(g, 0, 1, 0, 0, 1, now);
  for (const [i, st, a, trap, of] of vq.br ?? []) beam(g, i, st, a, trap, of, now);
  // Moth dust pouring from both gargoyles' mouths while a gust is coming.
  if (vq.gu && vq.gu[0] === 0) {
    const u = clamp01(vq.gu[1] / Math.max(1, vq.gu[2]));
    for (const [mx, my] of GARGOYLE_MOUTHS) {
      const dir = mx < 480 ? -1 : 1;
      for (let k = 0; k < 16; k++) {
        const a = ((now / 900 + k / 16) % 1 + 1) % 1;
        const px = mx + dir * a * 44 + Math.sin(now / 200 + k) * 3;
        const py = my + a * 30 + Math.cos(now / 260 + k * 2) * 4;
        g.fillStyle = `rgba(246,226,176,${((1 - a) * 0.9 * u).toFixed(3)})`;
        g.fillRect(px, py, 2.4, 1.8);
      }
    }
  }
}

// ---------- Over everyone ----------
let vigC = null;
function vignette() {
  if (vigC) return vigC;
  const c = canvas(256, 144);
  const g = c.getContext('2d');
  const rg = g.createRadialGradient(128, 72, 50, 128, 72, 150);
  rg.addColorStop(0, 'rgba(6,8,20,0)');
  rg.addColorStop(1, 'rgba(6,8,20,.75)');
  g.fillStyle = rg;
  g.fillRect(0, 0, 256, 144);
  return (vigC = c);
}
let barC = null;
let barKey = '';
// Her health over her head, as the house's bars are: a dark plate with a 2px edge, her life's name in cream, a gold bar, five pips for
// her lives (the spent ones dark), and a gold frame while a lantern still shields her.
function healthBar(g, vq, now) {
  const life = lifeOf(vq);
  const key = `${life}`;
  if (key !== barKey) {
    barKey = key;
    barC = canvas(240, 20);
    const bg = barC.getContext('2d');
    bg.font = '800 11px Sora, sans-serif';
    bg.textAlign = 'center';
    bg.lineWidth = 3;
    bg.strokeStyle = '#120d0b';
    bg.strokeText(`VESPER · ${LIFE_NAMES[life - 1].toUpperCase()}`, 120, 13);
    bg.fillStyle = CREAM;
    bg.fillText(`VESPER · ${LIFE_NAMES[life - 1].toUpperCase()}`, 120, 13);
  }
  const w = 116;
  const cx = Math.max(w / 2 + 10, Math.min(950 - w / 2, vq.x));
  const y = Math.max(-60, vq.y - (vq.md === 'ground' ? 150 : 168));
  g.drawImage(barC, cx - 120, y - 18);
  const shield = vq.la?.some((hp) => hp > 0) && vq.md === 'fly';
  g.fillStyle = '#120d0b';
  g.fillRect(cx - w / 2 - 2, y - 2, w + 4, 10);
  g.fillStyle = '#3a2c24';
  g.fillRect(cx - w / 2, y, w, 6);
  g.fillStyle = vgrad(g, y, y + 6, [[0, '#ffe8a8'], [0.5, '#f0c25a'], [1, '#b88a30']]);
  g.fillRect(cx - w / 2, y, w * clamp01(vq.hp ?? 1), 6);
  if (shield) {
    g.strokeStyle = `rgba(250,226,160,${(0.7 + 0.2 * Math.sin(now / 250)).toFixed(3)})`;
    g.lineWidth = 1.4;
    g.strokeRect(cx - w / 2 - 4.5, y - 4.5, w + 9, 15);
  }
  for (let k = 0; k < 5; k++) {
    const px = cx - 24 + k * 10;
    g.fillStyle = '#120d0b';
    g.fillRect(px - 1, y + 10, 8, 5);
    g.fillStyle = k >= life - 1 ? GOLD : '#4a3c32';
    g.fillRect(px, y + 11, 6, 3);
  }
}
// A small cream moth, wings beating, an ink edge.
export function moth(g, x, y, now, k = 1, s = 1) {
  const beat = Math.abs(Math.sin(now / 45 + x * 0.1));
  glow(g, LIGHT, x, y, 14 * s, 0.35 * k);
  for (const [col, grow] of [[`rgba(40,26,16,${(0.8 * k).toFixed(3)})`, 0.9], [`rgba(250,238,206,${(0.95 * k).toFixed(3)})`, 0]]) {
    g.fillStyle = col;
    for (const dir of [-1, 1]) {
      g.beginPath();
      g.ellipse(x + dir * 4 * s * beat, y - 1, 4.5 * s * (0.3 + 0.7 * beat) + grow, 3.2 * s + grow, dir * 0.5, 0, TAU);
      g.fill();
    }
  }
  g.fillStyle = `rgba(42,30,24,${k.toFixed(3)})`;
  g.fillRect(x - 0.8, y - 3, 1.6, 6);
}

export function drawRoseOver(g, view, now, c) {
  const vq = c?.vq;
  if (!vq) return;
  if (c.ph === 'fall' && c.vf) drawVesperDeath(g, c.vf, clamp01(c.t / FALL_SCENE), now);
  // The gust: a pale band of dust and wind sweeping out from her along your row, both ways.
  if (vq.gu && vq.gu[0] === 1) {
    const [, a, , row, gx] = vq.gu;
    const reach = (a / GUST_CROSS) * GUST_REACH;
    const fade = 1 - clamp01((a - GUST_CROSS * 0.7) / (GUST_CROSS * 0.3));
    for (const dir of [-1, 1]) {
      const x0 = gx;
      const x1 = gx + dir * reach;
      g.fillStyle = `rgba(240,224,186,${(0.16 * fade).toFixed(3)})`;
      g.fillRect(Math.min(x0, x1), row - GUST_TALL, Math.abs(x1 - x0), GUST_TALL);
      // Its front: curls of wind, each with an ink edge.
      for (let k = 0; k < 9; k++) {
        const fx = x1 - dir * ((k * 23) % 60);
        const fy = row - 6 - ((k * 17) % (GUST_TALL - 8));
        const al = (0.75 - k * 0.06) * fade;
        seg(g, `rgba(40,26,16,${(al * 0.5).toFixed(3)})`, 3, [[fx, fy], [fx - dir * 26, fy]]);
        seg(g, `rgba(250,238,206,${al.toFixed(3)})`, 1.6, [[fx, fy], [fx - dir * 26, fy]]);
      }
    }
  }
  // The lure: beads of her light drawn in toward her.
  if (vq.lu) {
    const [st, a, warn] = vq.lu;
    const me = vq.me;
    const k = st === 0 ? clamp01(a / Math.max(1, warn)) * 0.5 : 1;
    if (me) {
      for (let n = 0; n < 6; n++) {
        const u = ((now / 600 + n / 6) % 1 + 1) % 1;
        const x = me.x + (vq.x - me.x) * u;
        const y = me.y - 18 + (vq.y - 44 - (me.y - 18)) * u;
        glow(g, LIGHT, x, y, 8, k * (1 - u) * 0.5);
        ell(g, `rgba(255,244,210,${(k * (1 - u) * 0.95).toFixed(3)})`, x, y, 2.4, 2.4);
      }
    }
  }
  // Candle fall's column over the drop, then the burst.
  if (vq.cw) {
    const [ph, a] = vq.cw;
    const x = DROP.x;
    const w = DROP.w;
    if (ph === 0) {
      const k = (0.25 + 0.35 * clamp01(a / 30)) * (0.75 + 0.25 * Math.sin(now / 50));
      g.fillStyle = hgrad(g, x, x + w, [[0, `rgba(250,214,130,${(k * 0.25).toFixed(3)})`], [0.5, `rgba(255,240,200,${(k * 0.6).toFixed(3)})`], [1, `rgba(250,214,130,${(k * 0.25).toFixed(3)})`]]);
      g.fillRect(x, view.t - 40, w, view.h + 80);
      g.strokeStyle = `rgba(255,248,226,${k.toFixed(3)})`;
      g.lineWidth = 2;
      g.strokeRect(x, view.t - 40, w, view.h + 80);
    } else {
      const k = 1 - clamp01(a / 15);
      g.fillStyle = `rgba(255,248,226,${(0.8 * k).toFixed(3)})`;
      g.fillRect(x - 20 * (1 - k), view.t - 40, w + 40 * (1 - k), view.h + 80);
    }
  }
  for (const [x, y, a] of vq.mo ?? []) moth(g, x, y, now + a * 10);
  // Gold dust drifting through the evening.
  for (let i = 0; i < 18; i++) {
    const u = ((now / 11000 + i * 0.173) % 1 + 1) % 1;
    const x = view.l + ((i * 197.3) % view.w) + Math.sin(now / 1100 + i) * 30;
    const y = view.t + u * (view.h + 30) - 15;
    g.fillStyle = `rgba(250,226,170,${(0.45 * Math.sin(u * Math.PI)).toFixed(3)})`;
    g.fillRect(x, y, 1.8, 1.8);
  }
  g.globalAlpha = 0.28 + TINT[lifeOf(vq) - 1] * 0.7;
  g.drawImage(vignette(), view.l, view.t, view.w, view.h);
  g.globalAlpha = 1;
  if (vq.md !== 'dead' && c.ph === 'fight') healthBar(g, vq, now);
}

// The event card's picture (trail.js's lobby, a wide card with its words on the left): the Dusk sky and the city, the facade and its
// rose window on the right, her in front of it, wings wide, the left kept dark enough under the words.
export function paintEventCard(c, now = 0) {
  const g = c.getContext('2d');
  const w = c.width;
  const h = c.height;
  g.setTransform(1, 0, 0, 1, 0, 0);
  const s = h / 300;
  const wx = (u) => 0.73 * w + (u - 480) * s;
  g.save();
  g.translate(wx(0), 0.56 * h - 300 * s);
  g.scale(s, s);
  g.drawImage(skySprite(0), SKY_L - 300, SKY_TOP, SKY_W + 600, SKY_BOT - SKY_TOP);
  g.drawImage(citySprite(), CITY_X - 900, CITY_Y - 40);
  g.drawImage(citySprite(), CITY_X + CITY_W - 900, CITY_Y - 40);
  facade(g, seeded(7714));
  roseWindow(g, seeded(11));
  g.restore();
  // Her, in front of it.
  drawVesperStill(g, wx(480), 0.98 * h, h / 190);
  for (let i = 0; i < 5; i++) moth(g, w * (0.5 + i * 0.11), h * (0.2 + ((i * 37) % 60) / 100), now + i * 300, 0.9, h / 120);
  g.fillStyle = hgrad(g, 0, w * 0.62, [[0, 'rgba(12,10,14,.78)'], [0.6, 'rgba(12,10,14,.45)'], [1, 'rgba(12,10,14,0)']]);
  g.fillRect(0, 0, w * 0.62, h);
  g.fillStyle = vgrad(g, h * 0.65, h, [[0, 'rgba(12,10,14,0)'], [1, 'rgba(12,10,14,.5)']]);
  g.fillRect(0, h * 0.65, w, h * 0.35);
}
