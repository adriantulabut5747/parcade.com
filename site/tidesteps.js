// Seedea's arena, The Tide Steps (Dec 13, redrawn Dec 14). Adrian's calls: a new arena for a hero who had none, unique, no floating
// floors, wide open sides where people fall (William's, Emman's, Ken's widths), "epic cuz she the ocean princess", the side arches' feet
// taken out ("too much platform"). Dec 14 (Adrian: "doesn't feel like it fits the game, the overall art is bad, doesn't look natural",
// look at Ken's Rise, Bourbon's and Rods' arenas): redrawn the way those are (docs/2.5d.md). The first version was flat shapes with ink
// outlines on a night sky: no 2.5D blocks, no baked light, no materials, one empty sky. Now:
//  - every floor is a block seen a little from above (its top, its front, the side facing the middle), higher floors further back;
//  - the two outer stacks are real sea stacks of layered sandstone, turf and sea pinks on their tops, wet and weedy at the sea;
//  - the rest is her palace in weathered limestone on the stacks' reef: the causeway on arches, the two pool bastions under the maidens'
//    towers, the stack in the middle, the throne bridge on the gate's posts and brackets, the coral grown over the gate's arch;
//  - the sun is setting low on the right (Ken's Rise's light, the War Room's way): a light map multiplied over the world (sun warm, shade
//    violet, darker deep in the stone, occlusion under every lip) and a warm one added (the sun's gold, the lanterns), real cast shadows
//    toward the low sun (`sunCell`);
//  - painted sky, cloud banks lit from under, far islands in haze, the sea with the sun's path. Dec 15 (Adrian: the background looked
//    cheap): repainted with Ken's Rise's sunrise methods, and its cloud, mist, rays and gulls move (see The backdrop).
// Style: the flat painted look of Areas 1-6 (shapes, bands, lit edges, no noise, no outlines). The floors (sim.js `TIDE_STEPS`) are
// Adrian's approved layout; every shape, colour and number drawn here is mine.
//
// Live (drawTideLive): the moving sky with the palace laid back over it, the urns' water, the lanterns' flames, the sun's glints on the sea. Her kit, live and flat (no per-frame gradients):
// Undertow's chevrons then its streaks; the Blowholes' rings then their jets; the Breaker's wave down the causeway; Spring Tide's crest
// line and its sea.
import { TAU, PHONE, canvas, clamp01, glow, mix, seeded, vgrad, hgrad } from './paint.js';
import { DZ, onPlane as onPlaneV, pr as prV } from './depth.js';
import { groundTop, groundLip, rockFace } from './larchground.js';
import { RISE_DX, RISE_DY } from './larchmap.js';
import { MAPS, TIDE_STEPS, H, UNDER_WARN, UNDER_LIVE, BLOW_HOLES, JET_W, JET_LIVE, jetMark, jetFire, BREAK_WARN, BREAK_RUN, BREAK_AFTER, BREAK_H, BREAK_ROW, breakFront, tidePhase, tideLevel, TIDE_LINES, TIDE_OUT, TIDE_THRONE } from './sim.js';

// The kit's colours (below).
const INK = '#1e2430';
const CREAM = '#f1e6c8';
const WHITE = '#f6fbfb';
const MOON = '#ffe7b8';
const SEA = 492;
const PL = () => MAPS[TIDE_STEPS].platforms;

// ---------- The scene's numbers ----------
const PI = Math.PI;
const VXC = 480;
const pr = (x, y, z) => prV(VXC, x, y, z);
const onPlane = (g, z, fn) => onPlaneV(g, VXC, z, fn);
const HORIZON = 384;
const BOT = 540;
// The sun, low over the sea on the right; light comes from it a little above level (the march's rise per unit, as Ken's Rise).
const SUN = { x: 872, y: 318 };
const SUN_K = 0.3;
// Dec 15 (Adrian: the floors looked random, the top "a half terrace with no meaning", the gate's posts not standing on anything): one
// building now. The maidens' towers stand on the two terraces (P1, P3) and carry the throne bridge (P6) between them on one stone arch;
// the gate stands on the bridge round the throne as its canopy; the dais (P2) sits under the arch. x of each tower's middle, which
// terrace it stands on (0 left, 1 right). Its inner face is the bridge's end.
const TOWERS = [
  [299, 0],
  [661, 1],
];
// On the terrace, just inside its back edge, so its foot is on the stone.
const TOWER_Z = DZ - 4;
const TOWER_TOP = 150;
// The urn's mouth: the maiden stands 6 out from the tower's middle on its dome, her urn tipped outward over the terrace, its mouth 25 out
// and 73 over the tower's top.
const URN_IN = 25;
const URN_Y = 77;
// The gate: two posts standing on the bridge's deck either side of the throne, the arch over it.
const POST_X = [424, 536];
const POST_W = 20;
const GATE_Z = DZ - 4;
const GATE_TOP = 130;
const ARCH_R = 56;
// The bridge's arch: its underside, a shallow curve from the towers (252) to its crown (226).
const SOFFIT = (x) => 226 + 26 * ((x - 480) / 160) ** 2;
// Lanterns: two on posts at the back of the causeway between the terraces and the dais, two hung under the bridge's arch over the dais.
const LANTERNS = [
  [367, 420],
  [593, 420],
  [428, 254],
  [532, 254],
];
const LAMP_Z = DZ - 5;

// ---------- Palette ----------
// The palace's limestone: four tones from lit to deep, the mortar.
const LIME = ['#b9a587', '#9c8a71', '#83735f', '#67594b'];
const MORTAR = '#52473c';
const COPPER = ['#6fb3a2', '#4f9486', '#33706a', '#22504e'];
const TURF = { top: '#68813b', back: '#536b31', crest: '#c2d478', mid: '#7f9a45', dark: '#3e5326', earth: '#4b3527', earthLit: '#6b4c35' };
const PINKS = ['#ec8fae', '#f6bccb', '#d66d91'];
const CORAL = ['#d9826e', '#b9594e', '#ebb59c', '#8a3c3c', '#b98aa8', '#e9dccf'];
const WEED = ['#3d5a37', '#5a7a41', '#2b4230'];
const WET = 'rgba(30,38,44,.55)';
const SHELL = ['#f6e6d8', '#eecfc0', '#d9a99a', '#b8857a'];

// ---------- Helpers ----------
const hash = (x, k) => {
  const v = Math.sin(x * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const path = (g, pts) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
const fillPts = (g, pts, c) => {
  path(g, pts);
  g.fillStyle = c;
  g.fill();
};
const seg = (g, c, w, pts) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};
const ell = (g, c, x, y, rx, ry, rot = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU);
  g.fill();
};
const box = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
const flip = (pts) => pts.map(([x, y]) => [960 - x, y]).reverse();
const clipTo = (g, pts, fn) => {
  g.save();
  path(g, pts);
  g.clip();
  fn();
  g.restore();
};

// ---------- Blocks (as Ken's Rise) ----------
// An outline pushed back from z0 to z1: its front (the outline at z0) and the sides the camera sees, farthest first.
function prism(pts, z0, z1) {
  const sides = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (b[1] - a[1]) / len;
    const ny = (a[0] - b[0]) / len;
    const quad = [pr(a[0], a[1], z1), pr(b[0], b[1], z1), pr(b[0], b[1], z0), pr(a[0], a[1], z0)];
    const seen = (VXC - a[0]) * nx + (-300 - a[1]) * ny > 0;
    sides.push({ a, b, nx, ny, quad, seen, d: Math.hypot((a[0] + b[0]) / 2 - VXC, (a[1] + b[1]) / 2 + 300) });
  }
  sides.sort((p, q) => q.d - p.d);
  return { sides, cap: pts.map(([x, y]) => pr(x, y, z0)) };
}
// How much the low sun on the right lights a face looking along (nx, ny, nz) (nz toward you is -1).
const sunOn = (nx, ny, nz) => clamp01(nx * 0.72 - ny * 0.5 - nz * 0.38);
// The outline's steep edges: lit where they look right (toward the sun), dark where they look left.
function faces(g, pts) {
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    if (Math.abs(dy) < Math.abs(dx) * 0.6) continue;
    if (dy > 0) seg(g, 'rgba(255,214,170,.4)', 1.3, [[a[0] - 0.8, a[1]], [b[0] - 0.8, b[1]]]);
    else seg(g, 'rgba(14,8,20,.5)', 1.5, [[a[0] + 0.8, a[1]], [b[0] + 0.8, b[1]]]);
  }
}

// ---------- Sky, far sea ----------
// ---------- The backdrop ----------
// Dec 15 (Adrian: "focus on the background, it looks so so cheap"): repainted the way Ken's Rise's sunrise is (sunrise.js): a deep sky
// from navy to gold with stars still out overhead, soft printed rays, high streaks and two cumulus banks lit from under, all soft-edged
// (glows, not flat ellipses); a far archipelago of crag-lined peaks, each split along its spine into a sun face and a shade face with
// ribs and a lit rim, their feet lost in haze; a near headland of layered rock with turf and a ruined lighthouse; a sea arch and a
// stack against the sun; the sea with swells, the sun's path and mist. Cloud, mist, rays and gulls move (drawTideSky). Every shape,
// colour and number mine; the methods are Ken's Rise's.
const poly = fillPts;
// A line between control points, broken up (midpoint displacement), as sunrise.js `crag`.
function crag(r, ctrl, rough, n) {
  let pts = ctrl;
  for (let k = 0; k < n; k++, rough *= 0.52) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      out.push([(ax + bx) / 2 + (r() - 0.5) * rough * 0.4, (ay + by) / 2 + (r() - 0.5) * rough], pts[i]);
    }
    pts = out;
  }
  return pts;
}
// A soft ray: tiny, so stretched it has no edge anywhere (sunrise.js `raySprite`).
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
      g.fillStyle = `rgba(255,${Math.round(184 - v * 40)},${Math.round(110 - v * 30)},${a.toFixed(3)})`;
      g.fillRect(x, y, 1, 1);
    }
  }
  return ray;
}
// A cumulus bank: a heap of lobes, a warm rim showing round its bottom, the body cool and violet over it, wisps torn off its ends.
function cumulus(g, x, y, w, h, r, warm = 1) {
  const lobes = [];
  const n = 11 + Math.floor(w / 22);
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const round = Math.sin(u * PI);
    const rr = h * (0.18 + 0.5 * round * (0.4 + r() * 0.6));
    lobes.push([x - w / 2 + u * w + (r() - 0.5) * 18, y - rr * 0.5 + (r() - 0.5) * h * 0.3 - (i % 3 === 0 ? round * h * 0.25 : 0), rr]);
  }
  const heap = (dx, dy, k) => {
    g.beginPath();
    for (const [cx, cy, rr] of lobes) {
      g.moveTo(cx + dx + rr * k * 1.5, cy + dy);
      g.ellipse(cx + dx, cy + dy, rr * k * 1.5, rr * k, 0, 0, TAU);
    }
  };
  const was = g.globalAlpha;
  g.globalAlpha = was * warm;
  heap(0, 0, 1);
  g.fillStyle = vgrad(g, y - h, y + h * 0.2, [
    [0, 'rgba(255,170,120,.5)'],
    [0.7, '#ff9e6a'],
    [1, '#f6a476'],
  ]);
  g.fill();
  heap(-2, -h * 0.1, 0.97);
  g.fillStyle = vgrad(g, y - h * 1.2, y, [
    [0, '#4a5c8c'],
    [0.5, '#6e6c8e'],
    [0.8, '#b87e80'],
    [1, '#e48c6a'],
  ]);
  g.fill();
  glow(g, '60,80,128', x - w * 0.12, y - h * 0.65, w * 0.42, 0.42, h * 0.3);
  g.globalAlpha = was;
  for (let i = 0; i < 5; i++) {
    const s = r() < 0.5 ? -1 : 1;
    glow(g, '236,160,130', x + s * (w * 0.4 + r() * w * 0.3), y - r() * h * 0.4, 26 + r() * 44, 0.5 * warm, 2 + r() * 3);
  }
  glow(g, '255,184,120', x, y + 2, w * 0.6, 0.3 * warm, h * 0.3);
}
function paintSky(g, left, top, wide) {
  const r = seeded(4411);
  const b = HORIZON + 2;
  // Navy overhead, steel blue, a pale band, gold, then rose and fire on the sea's rim.
  g.fillStyle = '#0c1736';
  g.fillRect(left, top, wide, b - top);
  g.fillStyle = vgrad(g, -40, b, [
    [0, '#0c1736'],
    [0.22, '#1a3262'],
    [0.42, '#30598a'],
    [0.56, '#7c9cb4'],
    [0.67, '#e2d0aa'],
    [0.79, '#ffbe72'],
    [0.9, '#ff9258'],
    [1, '#f47a5a'],
  ]);
  g.fillRect(left, -40, wide, b + 40);
  // The first stars, overhead only.
  for (let i = 0; i < 260; i++) {
    const x = -600 + r() * 2200;
    const y = -60 + r() * 200;
    const s = 0.6 + r() * 0.9;
    g.fillStyle = `rgba(236,242,255,${((0.25 + r() * 0.5) * clamp01((70 - y) / 110)).toFixed(3)})`;
    g.fillRect(x, y, s, s);
  }
  // The sun's light in the sky: a wide warm fan over the sea's rim, then its heart.
  glow(g, '255,140,80', SUN.x, SUN.y + 50, 820, 0.5, 170);
  glow(g, '255,180,100', SUN.x, SUN.y + 10, 380, 0.7, 200);
  glow(g, '255,224,160', SUN.x, SUN.y, 170, 0.85, 140);
  // Long rays printed faintly into the sky (the moving ones are live).
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 15; i++) {
    const a = -PI * 1.02 + (i / 14) * PI * 0.62 + (r() - 0.5) * 0.1;
    const wd = 26 + r() * 70;
    g.save();
    g.translate(SUN.x, SUN.y);
    g.rotate(a - PI / 2);
    g.globalAlpha = 0.08;
    g.drawImage(raySprite(), -wd / 2, 0, wd, 420 + r() * 480);
    g.restore();
  }
  g.restore();
  // High streaks, lit underneath, long and thin, most of them toward the sun.
  for (let i = 0; i < 70; i++) {
    const x = -600 + r() * 2200;
    const y = -20 + r() * 230;
    const len = 50 + r() * 130;
    const near = clamp01(1 - Math.abs(x - SUN.x) / 700);
    g.save();
    g.translate(x, y);
    g.rotate((x - SUN.x) * 0.00012 + (r() - 0.5) * 0.09);
    for (let k = 0; k < 3; k++) {
      const dx = (r() - 0.5) * len;
      const dy = (r() - 0.5) * 9;
      const part = len * (0.35 + r() * 0.35);
      glow(g, '50,64,110', dx, dy - 2.4, part, 0.3, 5 + r() * 5);
      glow(g, y > 90 ? '255,170,120' : '255,146,132', dx + 6, dy + 2, part * 0.8, 0.2 + near * 0.45, 3 + r() * 3);
    }
    g.restore();
  }
  // Three great banks standing off over the sea.
  cumulus(g, -150, 250, 320, 46, r, 0.85);
  cumulus(g, 1080, 236, 360, 56, r, 1);
  cumulus(g, 360, 300, 260, 30, r, 0.75);
  // The sun, low, its foot nearly on the sea's rim.
  glow(g, '255,246,214', SUN.x, SUN.y, SUN_R * 2.8, 0.9);
  g.fillStyle = vgrad(g, SUN.y - SUN_R, SUN.y + SUN_R, [
    [0, '#fffdf0'],
    [0.6, '#fff0b8'],
    [1, '#ffcc74'],
  ]);
  g.beginPath();
  g.arc(SUN.x, SUN.y, SUN_R, 0, TAU);
  g.fill();
}
const SUN_R = 26;

// One far peak of the archipelago, out of the sea: the face toward the sun warm rose-gold, the other in blue shade, ribs down both, a
// lit rim on the edge facing the light; far ones paler. As sunrise.js `peak`, without the snow.
function seaPeak(g, [x, y, hw], r, far) {
  const foot = HORIZON + 2;
  const left = crag(r, [[x - hw * 1.3, foot], [x - hw * 0.64, mix(y, foot, 0.6)], [x - hw * 0.24, mix(y, foot, 0.2)], [x, y]], 26, 4);
  const right = crag(r, [[x, y], [x + hw * 0.2, mix(y, foot, 0.22)], [x + hw * 0.66, mix(y, foot, 0.62)], [x + hw * 1.3, foot]], 26, 4);
  const sunRight = x < SUN.x;
  const all = [...left, ...right];
  poly(g, all, vgrad(g, y, foot, far ? [[0, '#7a7ea6'], [0.6, '#9a8ea6'], [1, '#d6a698']] : [[0, '#4a5a86'], [0.55, '#5c6688'], [1, '#a88890']]));
  clipTo(g, all, () => {
    const spine = crag(r, [[x, y], [x - (sunRight ? 1 : -1) * hw * 0.12, mix(y, foot, 0.45)], [x + (sunRight ? -1 : 1) * hw * 0.02, foot]], 18, 4);
    const lit = sunRight ? right : left;
    const dark = sunRight ? left : right;
    poly(g, [...spine, ...(sunRight ? [...lit].reverse() : lit)], vgrad(g, y, foot, [[0, `rgba(255,150,96,${far ? 0.45 : 0.6})`], [1, 'rgba(255,170,110,.25)']]));
    poly(g, [...spine, ...(sunRight ? dark : [...dark].reverse())], `rgba(18,32,74,${far ? 0.2 : 0.32})`);
    for (let k = 0; k < 5; k++) {
      const end = x + (k - 2) * hw * 0.34 + (r() - 0.5) * hw * 0.2;
      const from = mix(y, foot, 0.06 + Math.abs(k - 2) * 0.1 + r() * 0.08);
      const rib = crag(r, [[mix(x, end, 0.25), from], [mix(x, end, 0.65), mix(from, foot, 0.5)], [end, foot]], 10, 3);
      const wide = 10 + r() * hw * 0.1;
      for (const [side, fill] of [
        [sunRight ? 1 : -1, 'rgba(255,170,110,.18)'],
        [sunRight ? -1 : 1, 'rgba(16,34,74,.22)'],
      ])
        poly(g, [...rib, ...rib.map(([px, py], i) => [px + side * wide * (i / (rib.length - 1)), py]).reverse()], fill);
    }
    // Green on the lower slopes, in the evening's haze.
    const green = crag(r, [[x - hw * 1.4, mix(y, foot, 0.55)], [x, mix(y, foot, 0.62)], [x + hw * 1.4, mix(y, foot, 0.5)]], 16, 4);
    poly(g, [...green, [x + hw * 1.4, foot + 2], [x - hw * 1.4, foot + 2]], far ? 'rgba(96,112,110,.25)' : 'rgba(58,84,82,.35)');
  });
  seg(g, 'rgba(255,214,150,.6)', 1.1, sunRight ? right : left);
}
const haze = (g, l, w, y0, y1, a, rgb = '255,206,170') => {
  g.fillStyle = vgrad(g, y0, y1, [
    [0, `rgba(${rgb},0)`],
    [0.6, `rgba(${rgb},${a})`],
    [1, `rgba(${rgb},0)`],
  ]);
  g.fillRect(l, y0, w, y1 - y0);
};
function paintFar(g, left, wide) {
  // A low far line of land nearly the sky's own colour, then the archipelago's peaks, far ones first.
  const rr = seeded(311);
  const back = [];
  for (let x = -700; x <= 1700; x += 120) {
    const s = seeded((x / 120 + 900) * 53);
    s();
    back.push([x, Math.abs(x - SUN.x) < 200 ? HORIZON - 4 - s() * 6 : HORIZON - 14 - s() * 34]);
  }
  poly(g, [[back[0][0], HORIZON + 3], ...crag(rr, back, 22, 4), [back.at(-1)[0], HORIZON + 3]], vgrad(g, HORIZON - 50, HORIZON, [[0, '#d69a86'], [1, '#e8b494']]));
  for (const [p, far] of [
    [[-430, 282, 150], 1],
    [[1290, 292, 170], 1],
    [[-220, 244, 200], 0],
    [[70, 296, 120], 1],
    [[1120, 268, 140], 0],
  ])
    seaPeak(g, p, seeded(Math.round(p[0]) + 5000), far);
  // A lighthouse on the far point left of the near isle, its lamp lit.
  const lx = -46;
  poly(g, [[lx - 4, HORIZON - 30], [lx - 2.6, HORIZON - 58], [lx + 2.6, HORIZON - 58], [lx + 4, HORIZON - 30]], '#e2cfc0');
  poly(g, [[lx - 2.6, HORIZON - 58], [lx + 2.6, HORIZON - 58], [lx + 4, HORIZON - 30], [lx + 1, HORIZON - 30]], '#b89aa0');
  poly(g, [[lx - 3.4, HORIZON - 58], [lx, HORIZON - 64], [lx + 3.4, HORIZON - 58]], '#5a4a66');
  glow(g, '255,226,160', lx, HORIZON - 60, 22, 0.9);
  // The feet in gold haze; the sun's spill along the rim.
  haze(g, left, wide, HORIZON - 70, HORIZON + 8, 0.7);
  glow(g, '255,220,150', SUN.x, HORIZON - 4, 260, 0.6, 26);
}
function paintSea(g, left, wide, bottom) {
  const r = seeded(5197);
  g.fillStyle = vgrad(g, HORIZON, bottom, [
    [0, '#f0a87e'],
    [0.04, '#c4919a'],
    [0.16, '#7a7c9c'],
    [0.34, '#4d6a86'],
    [0.6, '#46686f'],
    [1, '#2c474c'],
  ]);
  g.fillRect(left, HORIZON, wide, bottom - HORIZON);
  // Swells: soft long troughs and lit faces, closer together toward the horizon; lit faces warmer toward the sun.
  for (let y = HORIZON + 3; y < bottom; y += 3 + (y - HORIZON) * 0.08) {
    const k = clamp01((y - HORIZON) / 120);
    for (let x = left + r() * 80; x < left + wide; x += 50 + r() * (70 + k * 120)) {
      const w = 26 + r() * (30 + k * 100);
      const toward = clamp01(1 - Math.abs(x - SUN.x) / 520);
      if (r() < 0.55) glow(g, '22,36,64', x, y + 1, w, 0.12 + k * 0.1, 0.8 + k * 1.2);
      else glow(g, toward > 0.2 ? '255,196,150' : '214,190,206', x, y, w * 0.8, 0.1 + toward * 0.25, 0.6 + k * 0.8);
    }
  }
  // The sun's path: gold, broken, wider nearer.
  g.save();
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,200,130', SUN.x, HORIZON + 30, 90, 0.35, 34);
  for (let y = HORIZON + 1; y < bottom; y += 2 + (y - HORIZON) * 0.05) {
    const k = (y - HORIZON) / (bottom - HORIZON);
    const half = 14 + k * 110;
    for (let i = 0; i < 3 + k * 4; i++) {
      const x = SUN.x + (r() - 0.5) * 2 * half * (0.3 + r() * 0.7);
      glow(g, `255,${Math.round(204 + r() * 36)},150`, x, y, 3 + r() * (6 + k * 20), 0.55 * (1 - k * 0.7) * (0.4 + r() * 0.6), 0.8 + k * 1.2);
    }
  }
  g.restore();
}

// The near sea out past the open sides: on the left a headland of layered rock, turf on its back and a ruined lighthouse; on the right a
// sea arch and a stack against the sun; mist on the water. They stand well back (nobody can reach them).
const MID_SEA = 414;
// The headland's line: its back running off left, its face dropping to the sea toward the middle.
const HEAD = [
  [-470, MID_SEA],
  [-470, 262],
  [-400, 254],
  [-330, 258],
  [-250, 250],
  [-176, 256],
  [-120, 262],
  [-84, 272],
  [-64, 290],
  [-50, 318],
  [-36, 340],
  [-30, 366],
  [-14, 384],
  [8, 400],
  [40, MID_SEA],
];
// A layered rock mass: its body, beds across it, a sun face on the edges that face the light, a shade under each bed.
function rockMass(g, pts, r, body, litSide) {
  poly(g, pts, body);
  clipTo(g, pts, () => {
    const [x0, , x1] = [Math.min(...pts.map((p) => p[0])), 0, Math.max(...pts.map((p) => p[0]))];
    const top = Math.min(...pts.map((p) => p[1]));
    // Blocks broken out of the face: each a facet turned toward the sun or away from it, with a lit edge on its sun side.
    for (let i = 0; i < Math.round((x1 - x0) / 9); i++) {
      const cx = x0 + r() * (x1 - x0);
      const cy = top + 10 + r() * (MID_SEA - top - 10);
      const bw = 10 + r() * 26;
      const bh = 8 + r() * 18;
      const toward = r() < 0.5;
      const f = crag(r, [[cx - bw / 2, cy], [cx + bw / 2, cy - bh * 0.15], [cx + bw / 2 + 3, cy + bh], [cx - bw / 2 - 2, cy + bh * 0.9], [cx - bw / 2, cy]], 3, 2);
      poly(g, f, toward === litSide > 0 ? 'rgba(255,160,110,.12)' : 'rgba(18,24,58,.18)');
      seg(g, toward === litSide > 0 ? 'rgba(255,196,150,.22)' : 'rgba(20,22,52,.3)', 0.9, f.slice(0, Math.ceil(f.length / 2)));
    }
    // A few long beds, not the whole way across.
    for (let y = top + 14; y < MID_SEA - 8; y += 16 + r() * 18) {
      const tilt = (r() - 0.5) * 4;
      const a = x0 + r() * (x1 - x0) * 0.5;
      const b = a + (x1 - x0) * (0.3 + r() * 0.5);
      const bed = crag(r, [[a, y], [(a + b) / 2, y + tilt], [b, y + tilt * 2]], 4, 3);
      poly(g, [...bed, ...bed.map(([px, py]) => [px, py + 2 + r() * 2]).reverse()], 'rgba(20,24,52,.2)');
      seg(g, 'rgba(255,190,150,.16)', 0.9, bed);
    }
    // The light: warm across the face toward the sun, cool off the shoulder away from it.
    g.fillStyle = hgrad(g, x0, x1, litSide > 0 ? [[0, 'rgba(18,28,64,.3)'], [0.6, 'rgba(18,28,64,0)'], [1, 'rgba(255,150,96,.32)']] : [[0, 'rgba(255,150,96,.36)'], [0.5, 'rgba(255,150,96,0)'], [1, 'rgba(18,28,64,.3)']]);
    g.fillRect(x0, top, x1 - x0, MID_SEA - top);
    // Darker and wetter at the sea.
    g.fillStyle = vgrad(g, MID_SEA - 26, MID_SEA, [
      [0, 'rgba(16,24,44,0)'],
      [1, 'rgba(16,24,44,.45)'],
    ]);
    g.fillRect(x0, MID_SEA - 26, x1 - x0, 26);
  });
}
function paintMid(g, left, wide) {
  const r = seeded(6607);
  // The headland: its back crag line, body, beds, turf on top running down its back.
  const head = HEAD.map(([x, y], i) => [x, y]);
  rockMass(g, head, r, vgrad(g, 250, MID_SEA, [[0, '#6c6488'], [0.5, '#5a5478'], [1, '#3c3c5c']]), 1);
  // The face toward the sun, its edge lit.
  seg(g, 'rgba(255,196,150,.7)', 1.4, HEAD.slice(7, 14));
  // Turf: a cap on its back with a lip hanging over the rock, sea pinks in it.
  const turf = crag(r, HEAD.slice(1, 9), 3, 3);
  const under = turf.map(([x, y], i) => [x, y + 6 + Math.sin(i * 1.7) * 2.6 + (i % 4 === 0 ? 4 : 0)]);
  poly(g, [...turf, ...under.reverse()], '#4e6a4c');
  seg(g, 'rgba(160,176,110,.7)', 1.6, turf.map(([x, y]) => [x, y + 0.5]));
  seg(g, 'rgba(255,200,140,.45)', 1, turf.slice(Math.floor(turf.length * 0.6)).map(([x, y]) => [x, y + 0.2]));
  for (let i = 0; i < 26; i++) {
    const x = -460 + r() * 360;
    const [, y] = turf.reduce((a, p) => (Math.abs(p[0] - x) < Math.abs(a[0] - x) ? p : a));
    ell(g, r() < 0.5 ? 'rgba(236,150,176,.7)' : 'rgba(196,206,140,.6)', x, y + 2 + r() * 2, 1.4, 1);
  }
  // The ruined lighthouse on its crown: a round tower lit on the side toward the sun, its top broken, a window catching the light.
  const tx = -230;
  const ty = 252;
  const tw = 13;
  const shaft = [[tx - tw, ty + 4], [tx - tw + 2.5, ty - 70], [tx - 4, ty - 74], [tx + 1, ty - 68], [tx + 5, ty - 78], [tx + tw - 2.5, ty - 72], [tx + tw, ty + 4]];
  poly(g, shaft, hgrad(g, tx - tw, tx + tw, [[0, '#4c4866'], [0.45, '#6e6684'], [0.8, '#b8949a'], [1, '#d8a890']]));
  clipTo(g, shaft, () => {
    for (let y = ty - 70; y < ty + 4; y += 7) seg(g, 'rgba(30,28,56,.25)', 0.8, [[tx - tw, y], [tx + tw, y + 0.6]]);
    poly(g, box(tx - tw - 2, ty - 50, tx + tw + 2, ty - 46), 'rgba(40,36,64,.35)');
  });
  seg(g, 'rgba(255,206,160,.75)', 1.1, [[tx + tw - 2.5, ty - 72], [tx + tw, ty + 4]]);
  poly(g, [[tx + 2, ty - 40], [tx + 2, ty - 30], [tx + 7, ty - 30], [tx + 7, ty - 40]], '#ffd598');
  glow(g, '255,210,150', tx + 4.5, ty - 35, 10, 0.7);
  // Its fallen stones on the turf.
  for (const [dx, s] of [[-26, 4], [20, 3], [28, 2.4]]) ell(g, '#5e5878', tx + dx, ty + 3 - s * 0.4, s * 1.3, s * 0.8);
  // The sea arch on the right: two legs and a lintel of the same rock, the sun's gold round its left edges, the sky through it.
  const arch = [
    [928, MID_SEA],
    [932, 360],
    [928, 330],
    [936, 304],
    [954, 290],
    [990, 284],
    [1032, 290],
    [1060, 300],
    [1078, 322],
    [1082, 360],
    [1090, MID_SEA],
    [1052, MID_SEA],
    [1050, 372],
    [1040, 346],
    [1022, 336],
    [996, 334],
    [976, 342],
    [966, 362],
    [962, MID_SEA],
  ];
  rockMass(g, arch, r, vgrad(g, 284, MID_SEA, [[0, '#5a5478'], [1, '#34344e']]), -1);
  seg(g, 'rgba(255,200,140,.8)', 1.3, arch.slice(0, 6));
  seg(g, 'rgba(255,200,140,.4)', 1, arch.slice(13, 18).reverse());
  poly(g, crag(r, [[940, 300], [960, 287], [996, 281], [1036, 288], [1058, 298], [1036, 292], [996, 286], [960, 291]], 2, 2), '#4c6248');
  // A lone stack off its foot.
  const st = [[1104, MID_SEA], [1108, 384], [1106, 360], [1114, 346], [1124, 342], [1132, 352], [1130, 380], [1136, MID_SEA]];
  rockMass(g, st, r, '#3a3a56', -1);
  seg(g, 'rgba(255,200,140,.7)', 1.1, st.slice(0, 5));
  // Foam at the feet, lapping round each.
  for (const [x0, x1] of [
    [-470, 44],
    [926, 966],
    [1048, 1094],
    [1102, 1140],
  ])
    for (let x = x0; x < x1; x += 5) glow(g, '255,240,228', x, MID_SEA + r() * 1.5, 4 + r() * 5, 0.5, 1.2);
  // Mist lying on the water between them and the palace.
  haze(g, left, wide, 392, 440, 0.3, '244,196,176');
}

// ---------- The backdrop, live ----------
// The drifting banks, baked once as a strip that repeats (as sunrise.js `strip`); a soft fog sprite; gulls.
const STRIP = { W: 1800, H: 170 };
const strips = new Map();
function strip(k) {
  if (strips.has(k)) return strips.get(k);
  const q = PHONE ? 0.4 : 0.55;
  const c = canvas(STRIP.W * q, STRIP.H * q);
  const g = c.getContext('2d');
  g.scale(q, q);
  const r = seeded(7101 + k * 77);
  for (let i = 0; i < (k ? 5 : 4); i++) {
    const w = k ? 110 + r() * 120 : 190 + r() * 170;
    const x = (i + 0.2 + r() * 0.6) * (STRIP.W / (k ? 5 : 4));
    const cx = Math.max(w, Math.min(STRIP.W - w, x));
    cumulus(g, cx, 110 + r() * 40, w, k ? 16 + r() * 12 : 30 + r() * 22, r, k ? 0.8 : 0.95);
  }
  strips.set(k, c);
  return c;
}
let fog = null;
function fogSprite() {
  if (fog) return fog;
  fog = canvas(384, 64);
  const g = fog.getContext('2d');
  const r = seeded(4404);
  for (let i = 0; i < 16; i++) glow(g, '255,226,214', 60 + r() * 264, 30 + (r() - 0.5) * 16, 34 + r() * 26, 0.5, 9 + r() * 9);
  return fog;
}
const wrap = (v, m) => ((v % m) + m) % m;
function gull(g, x, y, s, flap) {
  g.moveTo(x - s, y - flap * s * 0.7);
  g.quadraticCurveTo(x - s * 0.4, y - s * 0.3 - flap * s * 0.15, x, y + s * 0.14);
  g.quadraticCurveTo(x + s * 0.4, y - s * 0.3 - flap * s * 0.15, x + s, y - flap * s * 0.7);
}
// Over the baked sky and sea, under the palace (drawTideLive lays the palace back over it): the sun breathing with its rays turning, two
// layers of cloud crossing, mist on the far sea, gulls. l, w: what to cover across.
function drawTideSky(g, now, l, w) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,200,130', SUN.x, SUN.y, 96 + Math.sin(now / 1900) * 7, 0.2 + Math.sin(now / 2600) * 0.04);
  for (let i = 0; i < 9; i++) {
    const a = -1.9 + (i / 8) * 2.4 + Math.sin(now / 9000 + i * 1.9) * 0.09;
    g.save();
    g.translate(SUN.x, SUN.y);
    g.rotate(PI + a);
    g.globalAlpha = 0.08 + 0.07 * Math.max(0, Math.sin(now / (2300 + i * 170) + i * 2.7));
    g.drawImage(raySprite(), -24 - (i % 3) * 12, 26, 48 + (i % 3) * 24, 320 + ((i * 137) % 240));
    g.restore();
  }
  g.restore();
  for (const [k, y, sp, a] of [
    [1, 40, 0.0035, 0.8],
    [0, -100, 0.0065, 0.95],
  ]) {
    const off = wrap(now * sp + k * 700, STRIP.W);
    g.globalAlpha = a;
    for (let x = l - STRIP.W + wrap(off - l, STRIP.W); x < l + w; x += STRIP.W) g.drawImage(strip(k), x, y, STRIP.W, STRIP.H);
  }
  for (const [y, hh, ww, sp, a, n] of [
    [356, 30, 430, 0.006, 0.45, 4],
    [392, 40, 560, -0.009, 0.5, 4],
  ]) {
    const span = w + ww * 2;
    g.globalAlpha = a;
    for (let i = 0; i < n; i++) {
      const x = l - ww + wrap(now * sp + (i * span) / n + y * 7, span);
      g.drawImage(fogSprite(), x, y + Math.sin(now / 4100 + i * 2.3 + y) * 5, ww, hh);
    }
  }
  g.globalAlpha = 1;
  g.strokeStyle = 'rgba(24,28,56,.8)';
  g.lineCap = 'round';
  for (const [cycle, delay, y, s, n] of [
    [26000, 0, 118, 6, 7],
    [34000, 15000, 210, 4, 5],
  ]) {
    const u = wrap(now + delay, cycle) / cycle;
    const bx = l + w + 140 - u * (w + 300);
    g.lineWidth = s * 0.24;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const rank = Math.ceil(i / 2);
      const side = i % 2 ? 1 : -1;
      gull(g, bx + rank * s * 2.8, y + side * rank * s * 1.3 + Math.sin(u * 6 + i) * 3 + Math.sin(now / 900 + i) * 1.5, s, Math.sin(now / 150 + i * 1.3));
    }
    g.stroke();
  }
}

// ---------- The world's shapes ----------
const P0 = () => PL()[0];
// The left sea stack under its ledge (P4): the rock, wider at the sea, up to the stone terrace built on its top (CAP_H under the floor).
// Dec 15: its right foot leans on the left terrace's block.
const CAP_H = 18;
const STACK_L = [
  [127, 270 + CAP_H],
  [233, 270 + CAP_H],
  [239, 300],
  [236, 318],
  [243, 340],
  [239, 368],
  [246, 404],
  [243, 452],
  [250, BOT],
  [108, BOT],
  [114, 480],
  [109, 440],
  [117, 398],
  [111, 356],
  [121, 322],
  [116, 302],
];
const STACK_R = flip(STACK_L);
// The two pool bastions (P1, P3): squared limestone, battered out a little to the sea.
const bastion = (pl) => [
  [pl.x, pl.y],
  [pl.x + pl.w, pl.y],
  [pl.x + pl.w + 2, pl.y + 60],
  [pl.x + pl.w + 6, BOT],
  [pl.x - 6, BOT],
  [pl.x - 2, pl.y + 60],
];
// The middle stack (P2) on the causeway.
const plinth = (pl) => box(pl.x, pl.y, pl.x + pl.w, 420);
// The causeway (P0) down to the sea, its arches cut through it.
const causewayPts = (pl) => [
  [pl.x, pl.y],
  [pl.x + pl.w, pl.y],
  [pl.x + pl.w + 3, pl.y + 30],
  [pl.x + pl.w + 6, BOT],
  [pl.x - 6, BOT],
  [pl.x - 3, pl.y + 30],
];
const ARCHES = [-190, -64, 64, 190].map((dx) => ({ x: 480 + dx, r: 34, spring: 470 }));
// The bridge (P6): its deck 15 deep, then the arch's spandrels down to its underside, from tower to tower.
const DECK_D = 15;
const bridgePts = (pl, top = pl.y) => {
  const pts = [
    [pl.x, top],
    [pl.x + pl.w, top],
  ];
  for (let i = 0; i <= 24; i++) {
    const x = pl.x + pl.w - (i / 24) * pl.w;
    pts.push([x, SOFFIT(x)]);
  }
  return pts;
};

// ---------- Rock: the sea stacks ----------
// Dec 14 (Adrian: Ken's Rise is one of his best): the stacks are painted by the same hands as Ken's Rise's crags, Larchfall's ground
// painters (larchground.js: the rock in beds with its big rounded stones, the turf top, the rounded shoulder over its earth), at the same
// place in Larchfall as the Rise (`RISE_DX`, `RISE_DY`), so the rock and the turf are the game's own. What the sea adds is mine: the
// tide's wet band, weed and barnacles, the gulls' streaks, sea pinks.
const STACK_TONE = '#4f4b4b';
const LROCK = '#4a494e';
function inLarch(g, fn) {
  g.save();
  g.translate(-RISE_DX, RISE_DY);
  fn();
  g.restore();
}
// A flat top as Larchfall's run, run on 12 past each end (as Ken's Rise's `lineRun`).
function flatRun(x0, x1, y) {
  const a = x0 - 12 + RISE_DX;
  const b = x1 + 12 + RISE_DX;
  const prof = [];
  for (let x = a; x < b; x += 2) prof.push([x, y - RISE_DY]);
  prof.push([b, y - RISE_DY]);
  return { a, b, top: y - RISE_DY, prof, segs: [[a, b, y - RISE_DY, y - RISE_DY]] };
}
// Several outlines as one path, all wound the same way, so a clip to it is their union.
function outline(g, polys) {
  const area = (P) => P.reduce((a, p, i) => a + p[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * p[1], 0);
  const w = Math.sign(area(polys[0]));
  g.beginPath();
  for (const P of polys) {
    const Q = Math.sign(area(P)) === w ? P : [...P].reverse();
    Q.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  }
}
// A side of rock turned toward the middle (Ken's Rise's): its tone, lit or in shade, beds running back, a crack or two, darker deep in.
function rockSide(g, f, tone, z0, z1) {
  const lit = sunOn(f.nx, f.ny, 0);
  g.save();
  path(g, f.quad);
  g.fillStyle = tone;
  g.fill();
  g.fillStyle = lit > 0.35 ? `rgba(255,206,160,${(0.08 + lit * 0.2).toFixed(3)})` : `rgba(8,10,26,${(0.42 - lit * 0.5).toFixed(3)})`;
  g.fill();
  g.clip();
  const [a, b] = [f.a, f.b];
  const ya = Math.min(a[1], b[1]);
  const yb = Math.max(a[1], b[1]);
  const xAt = (y) => mix(a[0], b[0], (y - a[1]) / (b[1] - a[1] || 1));
  for (let y = Math.ceil(ya / 15) * 15; y < yb; y += 15) {
    const w = (hash(y, 3) - 0.5) * 5;
    const x = xAt(y);
    seg(g, 'rgba(4,3,10,.42)', 1.1, [pr(x, y + w, z1), pr(x, y - w * 0.2, (z0 + z1) / 2), pr(x, y - w, z0)]);
    seg(g, `rgba(255,226,194,${(0.06 + lit * 0.18).toFixed(3)})`, 0.8, [pr(x, y + w + 1.6, z1), pr(x, y - w + 1.6, z0)]);
  }
  for (let k = 0; k < 2; k++) {
    const z = mix(z0, z1, 0.3 + hash(a[0] + a[1], k + 5) * 0.4);
    const y0 = mix(ya, yb, hash(a[1], k + 7) * 0.5);
    seg(g, 'rgba(4,3,10,.3)', 0.8, [pr(xAt(y0), y0, z), pr(xAt(y0 + 14), y0 + 14, z + 3), pr(xAt(y0 + 30), y0 + 30, z - 2)]);
  }
  const p0 = f.quad[0];
  const p3 = f.quad[3];
  g.fillStyle = hgrad(g, p0[0], p3[0], [
    [0, 'rgba(4,4,14,.35)'],
    [1, 'rgba(4,4,14,0)'],
  ]);
  g.fillRect(Math.min(p0[0], p3[0]) - 40, ya - 40, Math.abs(p3[0] - p0[0]) + 80, yb - ya + 80);
  if (yb > 440) {
    fillPts(g, [pr(xAt(436), 436, z0), pr(xAt(436), 436, z1), pr(xAt(BOT), BOT, z1), pr(xAt(BOT), BOT, z0)], 'rgba(20,26,30,.45)');
    fillPts(g, [pr(xAt(SEA), SEA, z0), pr(xAt(SEA), SEA, z1), pr(xAt(BOT), BOT, z1), pr(xAt(BOT), BOT, z0)], 'rgba(24,62,70,.8)');
  }
  g.restore();
}
// Down a top's end turned toward the middle (Ken's Rise's `endBand`): the turf's rounded shoulder, its shade, a band of earth with a
// ragged foot, the bright line where top and end meet, a few blades over the corner.
function endBand(g, pts, i, dir, y, z0, z1, lit) {
  const line = [pts[i]];
  for (let k = i; line[line.length - 1][1] < y + 26 && line.length < 9; ) {
    k = (k + dir + pts.length) % pts.length;
    line.push(pts[k]);
  }
  const xAt = (yy) => {
    for (let j = 0; j + 1 < line.length; j++) {
      const [ax, ay] = line[j];
      const [bx, by] = line[j + 1];
      if (yy <= by) return mix(ax, bx, (yy - ay) / (by - ay || 1));
    }
    return line[line.length - 1][0];
  };
  const at = (d, z) => pr(xAt(y + d), y + d, z);
  const N = 8;
  const zs = Array.from({ length: N + 1 }, (_, n) => mix(z0, z1, n / N));
  const strip = (d0, d1, fill) => fillPts(g, [...zs.map((z) => at(d0, z)), ...[...zs].reverse().map((z) => at(d1(z), z))], fill);
  const sd = pts[i][0] * 0.37;
  const foot = (z) => 11 + 3.5 * Math.sin(z * 0.33 + sd) + 1.6 * Math.sin(z * 1.1 + sd * 2);
  const sh = (z) => 4.6 + 1.3 * Math.sin(z * 0.7 + sd);
  strip(0, foot, lit ? '#6e5236' : '#4a3828');
  strip(0, (z) => sh(z) + (foot(z) - sh(z)) * 0.4, 'rgba(18,10,4,.42)');
  seg(g, 'rgba(8,6,10,.55)', 1.3, zs.map((z) => at(foot(z), z)));
  strip(0, sh, lit ? '#6c853a' : '#4e6236');
  strip(0, (z) => sh(z) * 0.4, lit ? 'rgba(206,214,122,.35)' : 'rgba(150,170,100,.18)');
  seg(g, lit ? 'rgba(236,240,180,.7)' : 'rgba(200,220,150,.35)', 1, [pr(pts[i][0], y - 0.3, z0), pr(pts[i][0], y - 0.3, z1)]);
  g.lineWidth = 0.8;
  g.strokeStyle = lit ? '#7aa448' : '#4f7a34';
  g.beginPath();
  for (let n = 0; n < 9; n++) {
    const z = mix(z0, z1, (n + 0.5) / 9);
    const [bx, by] = at(sh(z) - 0.5, z);
    const out = (pr(xAt(y + 2) + dir * 4, y, z)[0] - pr(xAt(y + 2), y, z)[0]) * 0.6;
    g.moveTo(bx, by);
    g.quadraticCurveTo(bx + out, by + 2, bx + out * 1.3, by + 3 + hash(n + sd, 3) * 3);
  }
  g.stroke();
}
// What hangs off a sea stack's shoulder (groundLip's trailing plant): sea campion, grey-green, white flowers.
function campion(g, x, y, len, r) {
  const pts = [];
  for (let k = 0; k <= len * 0.6; k += 5) pts.push([x + Math.sin(k / 8 + x) * 2.4 + (r() - 0.5) * 2, y + k]);
  seg(g, 'rgba(58,74,50,.9)', 1, pts);
  for (const [px, py] of pts) {
    if (r() < 0.3) continue;
    const side = r() < 0.5 ? -1 : 1;
    ell(g, '#4b6640', px + side * 2.2, py + 1, 2.4, 1.6, side * 0.6);
    ell(g, '#6d8a58', px + side * 2, py + 0.4, 1.5, 1, side * 0.6);
    if (r() < 0.3) ell(g, r() < 0.5 ? '#f2ece2' : PINKS[1], px - side, py + 2, 1.3, 1.2);
  }
}
// A clump of sea pinks: a cushion of thin grass, the pink heads on stems over it.
function tuft(g, x, y, s, seed) {
  ell(g, TURF.dark, x, y - s * 0.2, s, s * 0.45);
  ell(g, TURF.mid, x - s * 0.2, y - s * 0.35, s * 0.7, s * 0.3);
  for (let i = 0; i < 4; i++) {
    const fx = x + (hash(seed, i) - 0.5) * s * 1.6;
    const fy = y - s * (0.7 + hash(seed, i + 4) * 0.6);
    seg(g, TURF.dark, 0.7, [[fx, y - s * 0.3], [fx, fy]]);
    ell(g, PINKS[i % 3], fx, fy, 1.8, 1.6);
    ell(g, PINKS[1], fx - 0.5, fy - 0.5, 0.8, 0.7);
  }
}
// The tide's band on anything standing in the sea: darker from about 436, weed hanging at the weed line, barnacles near the sea, and
// under the sea everything sinks into its green.
function wetBand(g, x0, x1, seed) {
  g.fillStyle = vgrad(g, 426, SEA, [
    [0, 'rgba(20,26,32,0)'],
    [0.4, 'rgba(20,26,32,.32)'],
    [1, 'rgba(14,20,24,.62)'],
  ]);
  g.fillRect(x0, 426, x1 - x0, SEA - 426);
  g.fillStyle = vgrad(g, 458, SEA, [
    [0, 'rgba(50,84,50,0)'],
    [1, 'rgba(46,80,46,.55)'],
  ]);
  g.fillRect(x0, 458, x1 - x0, SEA - 458);
  for (let x = x0 + 4; x < x1; x += 4 + hash(x, seed) * 6) {
    const y0 = 462 + hash(x, seed + 1) * 10;
    const len = 10 + hash(x, seed + 2) * 18;
    const c = WEED[Math.floor(hash(x, seed + 3) * 3)];
    seg(g, c, 2.2, [[x, y0], [x + 1.5, y0 + len * 0.5], [x - 0.5, y0 + len]]);
  }
  for (let i = 0; i < (x1 - x0) / 5; i++) {
    const x = x0 + hash(i, seed + 5) * (x1 - x0);
    const y = 476 + hash(i, seed + 6) * 13;
    ell(g, 'rgba(214,208,190,.7)', x, y, 1.3, 1);
    ell(g, 'rgba(40,40,40,.5)', x + 0.3, y + 0.2, 0.5, 0.4);
  }
  g.fillStyle = 'rgba(24,62,70,.8)';
  g.fillRect(x0, SEA, x1 - x0, BOT - SEA + 40);
}
// The sea's marks on a stack's front, over its rock: the gulls' white running down from the ledges, sea pinks in a few crevices, the
// tide's band at the foot.
function seaWear(g, x0, x1, top, seed) {
  for (let i = 0; i < 0; i++) {
    const sx = mix(x0 + 10, x1 - 10, hash(seed, 40 + i));
    const sy = top + 14 + hash(seed, 45 + i) * 120;
    const len = 24 + hash(seed, 50 + i) * 60;
    g.fillStyle = vgrad(g, sy, sy + len, [
      [0, 'rgba(236,232,220,.42)'],
      [1, 'rgba(236,232,220,0)'],
    ]);
    g.fillRect(sx - 1.5, sy, 2 + hash(seed, 60 + i) * 3, len);
  }
  for (let i = 0; i < 2; i++) tuft(g, mix(x0 + 14, x1 - 14, hash(seed, 70 + i)), top + 40 + hash(seed, 75 + i) * 120, 5 + hash(seed, 80 + i) * 2, seed + i);
  wetBand(g, x0 - 20, x1 + 20, seed);
}
// A sea stack: its sides, its front in the game's rock, the sea's marks, then (Dec 15, Adrian: the grass top didn't join the palace) a
// terrace of the palace's own stone built on its top: a course of blocks bedded on the rock, flagged like every floor, thrift growing in
// the joint between stone and rock.
function seaStack(g, pts, pl, seed) {
  const { sides, cap } = prism(pts, -DZ, DZ);
  for (const f of sides) if (f.seen && f.ny > -0.6) rockSide(g, f, STACK_TONE, -DZ, DZ);
  const xs = cap.map(([x]) => x);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y0 = Math.min(...cap.map(([, y]) => y));
  clipTo(g, cap, () => {
    g.fillStyle = LROCK;
    g.fill();
    inLarch(g, () => rockFace(g, { a: x0 + RISE_DX, b: x1 + RISE_DX, top: y0 - RISE_DY }, x0 + RISE_DX, x1 + RISE_DX, y0 - RISE_DY));
    seaWear(g, x0, x1, y0, seed);
    // The terrace's shade on the rock under it.
    g.fillStyle = vgrad(g, y0, y0 + 16, [
      [0, 'rgba(30,18,36,.5)'],
      [1, 'rgba(30,18,36,0)'],
    ]);
    g.fillRect(x0 - 4, y0, x1 - x0 + 8, 16);
  });
  faces(g, cap);
  const t = { x: pl.x - 3, y: pl.y, w: pl.w + 6 };
  limeBlock(g, box(t.x, t.y, t.x + t.w, t.y + CAP_H), t, seed + 7, {
    course: 9,
    front: (c) => {
      const [fx0, fy] = c[0];
      const [fx1] = c[1];
      g.fillStyle = '#c8954a';
      g.fillRect(fx0, fy + 5.4, fx1 - fx0, 0.9);
    },
  });
  // Thrift in the joint under the terrace, a little more on the side out of the wind.
  for (let i = 0; i < pl.w / 18; i++) {
    const [px, py] = pr(mix(pl.x + 6, pl.x + pl.w - 6, hash(seed, i + 90)), pl.y + CAP_H + 1, -DZ);
    tuft(g, px, py, 4 + hash(seed, i + 92) * 3, seed + i);
  }
}

// ---------- Limestone: the palace ----------
// Ashlar: courses of cut blocks, each its own tone, a lit top edge, a dark joint under and to its left; weathered darker down from the
// coping, the tide's band at the sea. In world units on a front.
function ashlar(g, pts, x0, x1, y0, y1, seed, o = {}) {
  clipTo(g, pts, () => {
    g.fillStyle = LIME[1];
    g.fillRect(x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20);
    let y = y0;
    let k = 0;
    while (y < y1) {
      const h = o.course ?? 11 + hash(seed, k) * 3;
      let x = x0 - 6 - hash(seed + k, 1) * 24;
      let j = 0;
      while (x < x1 + 6) {
        const w = (o.course ? o.course * 1.8 : 20) + hash(seed + k, j + 2) * 22;
        const t = hash(seed + k * 13, j);
        g.fillStyle = t < 0.3 ? LIME[0] : t < 0.75 ? LIME[1] : LIME[2];
        g.fillRect(x + 0.6, y + 0.6, w - 1.2, h - 1.2);
        // Each block's face: lit top, a softer lower half, a chip at a corner now and then.
        g.fillStyle = 'rgba(255,240,214,.22)';
        g.fillRect(x + 0.6, y + 0.6, w - 1.2, 1.1);
        g.fillStyle = 'rgba(70,56,44,.12)';
        g.fillRect(x + 0.6, y + h * 0.55, w - 1.2, h * 0.45 - 0.6);
        if (hash(seed + k, j + 40) < 0.18) fillPts(g, [[x + w - 1, y + 1], [x + w - 5, y + 1], [x + w - 1, y + 5]], LIME[3]);
        // The joint: dark under and to the right (the light comes from the right, so the left lip of each block is lit).
        g.fillStyle = MORTAR;
        g.fillRect(x + w - 0.8, y, 1.2, h);
        g.fillRect(x, y + h - 0.8, w, 1.2);
        g.fillStyle = 'rgba(255,236,206,.3)';
        g.fillRect(x + 0.6, y + 0.6, 0.9, h - 1.2);
        x += w;
        j++;
      }
      y += h;
      k++;
    }
    // Weathering: darker streaks run down from the top, longest under the joints of the coping.
    for (let i = 0; i < (x1 - x0) / 45; i++) {
      const sx = mix(x0, x1, hash(seed, i + 200));
      const len = 14 + hash(seed, i + 220) * 40;
      g.fillStyle = vgrad(g, y0, y0 + len, [
        [0, 'rgba(80,66,56,.16)'],
        [1, 'rgba(80,66,56,0)'],
      ]);
      g.fillRect(sx, y0, 3 + hash(seed, i + 240) * 7, len);
    }
    // Lichen: little patches of gold and grey.
    for (let i = 0; i < (x1 - x0) / 30; i++) {
      const lx = mix(x0, x1, hash(seed, i + 300));
      const ly = mix(y0, Math.min(y1, 450), hash(seed, i + 320));
      ell(g, hash(seed, i + 340) < 0.5 ? 'rgba(206,170,84,.35)' : 'rgba(150,160,140,.3)', lx, ly, 3 + hash(seed, i) * 4, 1.6 + hash(seed, i + 1) * 2);
    }
    if (y1 > 440) wetBand(g, x0 - 10, x1 + 10, seed);
  });
}
// A limestone side, turned toward the middle: its courses running back to it.
function limeSide(g, f, z0, z1, seed) {
  const lit = sunOn(f.nx, f.ny, 0);
  fillPts(g, f.quad, LIME[2]);
  clipTo(g, f.quad, () => {
    fillPts(g, f.quad, lit > 0.35 ? `rgba(255,214,170,${(0.1 + lit * 0.2).toFixed(3)})` : `rgba(40,24,50,${(0.38 - lit * 0.4).toFixed(3)})`);
    const [a, b] = [f.a, f.b];
    const ya = Math.min(a[1], b[1]);
    const yb = Math.max(a[1], b[1]);
    const xAt = (y) => mix(a[0], b[0], (y - a[1]) / (b[1] - a[1] || 1));
    for (let y = ya + 12; y < yb; y += 12) {
      const x = xAt(y);
      seg(g, MORTAR, 1, [pr(x, y, z0), pr(x, y, z1)]);
      // A vertical joint or two between them, staggered.
      for (let j = 0; j < 2; j++) {
        const z = mix(z0, z1, ((hash(y, j + seed) + j) / 2) % 1);
        seg(g, MORTAR, 0.9, [pr(x, y - 12, z), pr(x, y, z)]);
      }
    }
    if (yb > 440) {
      const p = [pr(xAt(430), 430, z0), pr(xAt(430), 430, z1), pr(xAt(BOT), BOT, z1), pr(xAt(BOT), BOT, z0)];
      fillPts(g, p, 'rgba(28,34,38,.4)');
      const s = [pr(xAt(SEA), SEA, z0), pr(xAt(SEA), SEA, z1), pr(xAt(BOT), BOT, z1), pr(xAt(BOT), BOT, z0)];
      fillPts(g, s, 'rgba(24,62,70,.78)');
    }
  });
}
// A floor's limestone top seen from above: flags in rows back to front, each its own tone, worn paler where everyone stands, weed in
// the joints near the sea.
function flagTop(g, x0, x1, y, seed, o = {}) {
  const q = [pr(x0, y, DZ), pr(x1, y, DZ), pr(x1, y, -DZ), pr(x0, y, -DZ)];
  fillPts(g, q, LIME[1]);
  clipTo(g, q, () => {
    const rows = 4;
    for (let i = 0; i < rows; i++) {
      const zb = DZ - (i * 2 * DZ) / rows;
      const zf = DZ - ((i + 1) * 2 * DZ) / rows;
      let x = x0 - hash(seed, i) * 26;
      let j = 0;
      while (x < x1) {
        const w = 22 + hash(seed + i, j) * 24;
        const t = hash(seed * 7 + i, j);
        const c = t < 0.3 ? LIME[0] : t < 0.8 ? LIME[1] : LIME[2];
        const pts = [pr(x + 0.7, y, zb - 0.4), pr(x + w - 0.7, y, zb - 0.4), pr(x + w - 0.7, y, zf + 0.4), pr(x + 0.7, y, zf + 0.4)];
        fillPts(g, pts, c);
        // A soft sheen toward the front, where the sun lies along it.
        fillPts(g, [pts[3], pts[2], [pts[2][0], pts[2][1] - 1.2], [pts[3][0], pts[3][1] - 1.2]], 'rgba(255,240,212,.35)');
        if (hash(seed + i, j + 50) < 0.12) seg(g, 'rgba(90,74,60,.45)', 0.7, [pr(x + w * 0.3, y, zb - 1), pr(x + w * 0.45, y, (zb + zf) / 2), pr(x + w * 0.35, y, zf + 1)]);
        x += w;
        j++;
      }
    }
    // Worn paler along the play line.
    g.fillStyle = 'rgba(255,244,224,.16)';
    g.fillRect(x0, y - 3, x1 - x0, 6);
    if (o.puddles) for (let i = 0; i < 3; i++) ell(g, 'rgba(150,170,190,.45)', mix(x0 + 20, x1 - 20, hash(seed, i + 80)), y + (hash(seed, i + 81) - 0.5) * 8, 6 + hash(seed, i + 82) * 8, 1.4);
  });
  // The coping's front edge: a rounded nose, lit along its crest (the floor's brightest line), its shade under it.
  const fL = pr(x0, y, -DZ);
  const fR = pr(x1, y, -DZ);
  fillPts(g, [[fL[0] - 1.5, fL[1] - 0.6], [fR[0] + 1.5, fR[1] - 0.6], [fR[0] + 1.5, fR[1] + 4.4], [fL[0] - 1.5, fL[1] + 4.4]], LIME[1]);
  fillPts(g, [[fL[0] - 1.5, fL[1] + 2.6], [fR[0] + 1.5, fR[1] + 2.6], [fR[0] + 1.5, fR[1] + 4.6], [fL[0] - 1.5, fL[1] + 4.6]], LIME[3]);
  seg(g, '#fff1d6', 1.2, [[fL[0] - 1, fL[1] - 0.3], [fR[0] + 1, fR[1] - 0.3]]);
  g.fillStyle = vgrad(g, fL[1] + 4.6, fL[1] + 11, [
    [0, 'rgba(40,24,36,.42)'],
    [1, 'rgba(40,24,36,0)'],
  ]);
  g.fillRect(fL[0] - 1.5, fL[1] + 4.6, fR[0] - fL[0] + 3, 6.4);
}
// A limestone block standing on something: sides toward the middle, its front in ashlar, its floor's top.
function limeBlock(g, pts, pl, seed, o = {}) {
  const { sides, cap } = prism(pts, -DZ, o.z1 ?? DZ);
  for (const f of sides) if (f.seen && f.ny > -0.6) limeSide(g, f, -DZ, o.z1 ?? DZ, seed);
  const xs = cap.map(([x]) => x);
  const ys = cap.map(([, y]) => y);
  ashlar(g, cap, Math.min(...xs), Math.max(...xs), Math.min(...ys) + 4.6, Math.max(...ys), seed, o);
  o.front?.(cap, g);
  faces(g, cap);
  if (pl) flagTop(g, pl.x, pl.x + pl.w, pl.y, seed, o);
}

// ---------- The palace's pieces ----------
// A carved band under a coping: the wave scroll running along it, cut in relief (its lit edge on the right of each curl).
function waveFrieze(g, x0, x1, y, h, seed) {
  g.fillStyle = LIME[2];
  g.fillRect(x0, y, x1 - x0, h);
  g.fillStyle = 'rgba(255,236,206,.35)';
  g.fillRect(x0, y, x1 - x0, 0.9);
  g.fillStyle = 'rgba(60,44,40,.35)';
  g.fillRect(x0, y + h - 1, x1 - x0, 1);
  const step = h * 1.6;
  for (let x = x0 + 2; x < x1 - step * 0.6; x += step) {
    const cx = x + step * 0.5;
    const cy = y + h * 0.55;
    const R = h * 0.32;
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(70,52,44,.5)';
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(x, y + h * 0.85);
    g.quadraticCurveTo(cx - R, y + h * 0.85, cx - R, cy);
    g.arc(cx, cy, R, PI, PI * 2.6);
    g.stroke();
    g.strokeStyle = 'rgba(255,236,206,.45)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.arc(cx + 0.7, cy - 0.3, R, PI * 1.4, PI * 2.2);
    g.stroke();
  }
}
// The causeway's arches: the opening dark, the sea glimpsed through it, the inner side toward the middle in shade, a ring of voussoirs.
function arches(g, cap) {
  for (const { x, r, spring } of ARCHES) {
    const opening = [];
    for (let i = 0; i <= 16; i++) {
      const a = PI + (i / 16) * PI;
      opening.push(pr(x + Math.cos(a) * r, spring + Math.sin(a) * r, -DZ));
    }
    opening.push(pr(x + r, BOT, -DZ), pr(x - r, BOT, -DZ));
    clipTo(g, opening, () => {
      g.fillStyle = vgrad(g, spring - r, BOT, [
        [0, '#1c1c28'],
        [0.5, '#24323e'],
        [1, '#1a3440'],
      ]);
      g.fillRect(x - r - 10, spring - r - 10, r * 2 + 20, BOT - spring + r + 20);
      // The far side's glow: the sunset seen through it, low.
      g.fillStyle = vgrad(g, SEA - 24, SEA, [
        [0, 'rgba(220,150,120,0)'],
        [1, 'rgba(230,160,120,.45)'],
      ]);
      g.fillRect(x - r, SEA - 24, r * 2, 24);
      // The inner side toward the middle: the side wall going back, in shade.
      const side = x < 480 ? 1 : -1;
      const ex = x + side * r;
      const back = pr(ex, spring - 6, DZ + 6);
      fillPts(g, [pr(ex, spring - 2, -DZ), back, pr(ex, BOT, DZ + 6), pr(ex, BOT, -DZ)], 'rgba(120,100,90,.55)');
      // The water inside, lit by the far side.
      g.fillStyle = 'rgba(30,70,80,.9)';
      g.fillRect(x - r - 10, SEA, r * 2 + 20, 60);
      for (let i = 0; i < 4; i++) g.fillRect(x - r * 0.6 + i * 12, SEA + 2 + i * 3, 10, 0.8);
    });
    // The ring of voussoirs round the opening, the keystone proud, the lit side on the right.
    for (let i = 0; i < 9; i++) {
      const a0 = PI + (i / 9) * PI;
      const a1 = PI + ((i + 1) / 9) * PI;
      const R1 = r + (i === 4 ? 9 : 6.5);
      const q = [
        pr(x + Math.cos(a0) * r, spring + Math.sin(a0) * r, -DZ),
        pr(x + Math.cos(a0) * R1, spring + Math.sin(a0) * R1, -DZ),
        pr(x + Math.cos(a1) * R1, spring + Math.sin(a1) * R1, -DZ),
        pr(x + Math.cos(a1) * r, spring + Math.sin(a1) * r, -DZ),
      ];
      fillPts(g, q, i === 4 ? LIME[0] : i % 2 ? LIME[1] : LIME[2]);
      seg(g, MORTAR, 0.9, [q[0], q[1]]);
    }
    const ring = [];
    for (let i = 0; i <= 16; i++) {
      const a = PI * 1.5 + (i / 16) * PI * 0.5;
      ring.push(pr(x + Math.cos(a) * (r + 0.6), spring + Math.sin(a) * (r + 0.6), -DZ));
    }
    seg(g, 'rgba(255,230,196,.45)', 1, ring);
  }
}
// The pool bastions' front: the frieze under the coping, a carved shell in the middle, the overflow's wet streak down from it.
function bastionFront(pl) {
  return (cap, g) => {
    const [fx0, fy] = pr(pl.x, pl.y, -DZ);
    const [fx1] = pr(pl.x + pl.w, pl.y, -DZ);
    waveFrieze(g, fx0, fx1, fy + 4.6, 9, pl.x);
    const cx = (fx0 + fx1) / 2;
    shellRelief(g, cx, fy + 40, 14);
    // The overflow: a wet dark streak from a spout under the shell, weed in it lower down.
    g.fillStyle = vgrad(g, fy + 50, SEA, [
      [0, 'rgba(40,50,56,.45)'],
      [1, 'rgba(40,70,60,.6)'],
    ]);
    g.fillRect(cx - 3, fy + 52, 6, SEA - fy - 52);
    fillPts(g, [[cx - 4, fy + 50], [cx + 4, fy + 50], [cx + 3, fy + 54], [cx - 3, fy + 54]], LIME[3]);
  };
}
// A scallop carved in relief: ribs fanning from its hinge, each lit on the right.
function shellRelief(g, cx, cy, R) {
  const fan = [];
  for (let i = 0; i <= 14; i++) {
    const a = PI + (i / 14) * PI;
    const rr = R * (1 + 0.06 * Math.cos(i * PI));
    fan.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9 + R * 0.3]);
  }
  fan.push([cx + R * 0.22, cy + R * 0.42], [cx - R * 0.22, cy + R * 0.42]);
  fillPts(g, fan, LIME[0]);
  for (let i = 1; i < 7; i++) {
    const a = PI + (i / 7) * PI;
    seg(g, 'rgba(90,70,60,.5)', 1, [[cx, cy + R * 0.38], [cx + Math.cos(a) * R * 0.95, cy + Math.sin(a) * R * 0.86 + R * 0.3]]);
    seg(g, 'rgba(255,244,224,.6)', 0.7, [[cx + 0.8, cy + R * 0.38], [cx + Math.cos(a) * R * 0.95 + 0.9, cy + Math.sin(a) * R * 0.86 + R * 0.3]]);
  }
  fillPts(g, [[cx - R * 0.42, cy + R * 0.3], [cx - R * 0.2, cy + R * 0.3], [cx - R * 0.22, cy + R * 0.48], [cx - R * 0.42, cy + R * 0.46]], LIME[1]);
  fillPts(g, [[cx + R * 0.2, cy + R * 0.3], [cx + R * 0.42, cy + R * 0.3], [cx + R * 0.42, cy + R * 0.46], [cx + R * 0.22, cy + R * 0.48]], LIME[1]);
  seg(g, 'rgba(70,50,44,.55)', 1.1, fan.slice(0, 15));
}
// A maiden's tower behind its bastion: a round limestone shaft (lit on the right), a cornice, a copper dome gone green, a banner, and
// the maiden on top in pale stone with her urn on her shoulder tipped toward the middle (the water is live).
function maidenTower(g, x, pl, side) {
  onPlane(g, TOWER_Z, () => {
    const R = 21;
    const top = TOWER_TOP;
    const foot = pl.y + 2;
    // The shaft: courses of curved blocks, shaded as a cylinder.
    g.save();
    path(g, box(x - R, top, x + R, foot));
    g.clip();
    g.fillStyle = hgrad(g, x - R, x + R, [
      [0, '#7d6e62'],
      [0.35, LIME[2]],
      [0.75, LIME[1]],
      [0.92, LIME[0]],
      [1, '#e6d6b8'],
    ]);
    g.fillRect(x - R, top, R * 2, foot - top);
    for (let y = top + 10, k = 0; y < foot; y += 11, k++) {
      g.strokeStyle = 'rgba(90,76,62,.55)';
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(x, y, R, 2.4, 0, 0, PI);
      g.stroke();
      for (let j = 0; j < 3; j++) {
        const u = ((j + (k % 2) * 0.5) / 3) * 2 - 1 + 0.15;
        const bx = x + Math.sin(u * PI * 0.5) * R;
        seg(g, 'rgba(90,76,62,.45)', 0.9, [[bx, y - 11 + 2.4 * Math.cos(u * PI * 0.5)], [bx, y + 2.4 * Math.cos(u * PI * 0.5)]]);
      }
    }
    // A string course where the bridge meets it, a slit window above and below it, dark, lit sills.
    fillPts(g, box(x - R, 189, x + R, 195), LIME[2]);
    seg(g, 'rgba(255,240,214,.55)', 1, [[x - R, 189], [x + R, 189]]);
    for (const wy of [236, 290]) {
      fillPts(g, [[x - side * 3 - 3, wy], [x - side * 3 + 3, wy], [x - side * 3 + 3, wy + 20], [x - side * 3 - 3, wy + 20]], '#1e1a24');
      seg(g, 'rgba(255,234,200,.6)', 1, [[x - side * 3 - 4, wy + 21], [x - side * 3 + 4, wy + 21]]);
    }
    g.restore();
    // The cornice: a lip stepping out, lit on top.
    for (const [dy, dr, c] of [
      [0, 4, LIME[2]],
      [-4, 6, LIME[1]],
    ]) {
      g.fillStyle = hgrad(g, x - R - dr, x + R + dr, [
        [0, '#7a6b5e'],
        [0.7, c],
        [1, LIME[0]],
      ]);
      g.beginPath();
      g.ellipse(x, top + dy, R + dr, 3.4, 0, 0, TAU);
      g.fill();
      g.fillRect(x - R - dr, top + dy, (R + dr) * 2, 4);
    }
    ell(g, 'rgba(255,240,210,.5)', x + 6, top - 5, R * 0.7, 1.2);
    // The dome: copper gone green, ribs, a lit flank toward the sun, a pale streak where rain ran off it.
    const dome = [];
    for (let i = 0; i <= 20; i++) {
      const a = PI + (i / 20) * PI;
      dome.push([x + Math.cos(a) * (R + 2), top - 5 + Math.sin(a) * 26]);
    }
    fillPts(g, dome, COPPER[2]);
    clipTo(g, dome, () => {
      ell(g, COPPER[1], x + 5, top - 12, R * 0.9, 20);
      ell(g, COPPER[0], x + 11, top - 16, R * 0.45, 12);
      for (let i = 1; i < 6; i++) {
        const u = i / 6;
        seg(g, 'rgba(20,50,50,.45)', 0.9, [[x + (u * 2 - 1) * (R + 2), top - 5], [x + (u * 2 - 1) * 4, top - 30]]);
      }
      g.fillStyle = 'rgba(210,240,226,.25)';
      g.fillRect(x - 12, top - 26, 3, 22);
    });
    ell(g, COPPER[3], x, top - 4, R + 2, 2.4);
    // The maiden on top, then the banner down the front.
    maiden(g, x + side * 6, top - 30, side);
    banner(g, x - 9, top + 4, 18, 30, x);
  });
}
// The maiden: a robed figure in pale stone on a small plinth, one hand on the urn on her shoulder, the urn tipped toward the middle. f is
// the way she faces (toward the middle).
function maiden(g, x, y, f) {
  fillPts(g, [[x - 9, y + 4], [x + 9, y + 4], [x + 8, y], [x - 8, y]], LIME[1]);
  seg(g, 'rgba(255,240,214,.5)', 0.8, [[x - 8, y], [x + 8, y]]);
  // The robe falling in folds.
  const robe = [[x - 7, y], [x + 7, y], [x + 5, y - 18], [x + 4, y - 30], [x - 4, y - 30], [x - 5, y - 18]];
  fillPts(g, robe, '#e2d6c0');
  clipTo(g, robe, () => {
    g.fillStyle = hgrad(g, x - 7, x + 7, [
      [0, 'rgba(80,64,60,.45)'],
      [0.6, 'rgba(80,64,60,0)'],
      [1, 'rgba(255,246,226,.4)'],
    ]);
    g.fillRect(x - 8, y - 31, 16, 32);
    for (const dx of [-3, 0.5, 3.5]) seg(g, 'rgba(110,90,80,.45)', 0.8, [[x + dx, y - 22], [x + dx * 1.2, y]]);
  });
  // Head and veil, the arm up to the urn.
  ell(g, '#e6dac6', x, y - 34, 3.6, 4.2);
  fillPts(g, [[x - 4.4, y - 35], [x + 4.2, y - 36], [x + 5, y - 26], [x - 5, y - 26]], 'rgba(220,206,186,.95)');
  ell(g, 'rgba(255,246,226,.45)', x + 1.4, y - 35, 1.4, 2);
  seg(g, '#d8ccb6', 2.4, [[x + f * 3, y - 26], [x + f * 8, y - 30], [x + f * 12, y - 33]]);
  // The urn on her shoulder, tipped: gold-bronze, its mouth toward the middle.
  g.save();
  g.translate(x + f * 15, y - 36);
  g.rotate(f * 0.55);
  ell(g, '#8a6532', 0, 0, 5.6, 6.6);
  ell(g, '#c4924a', f * 1.6, -1.2, 3.4, 4.6);
  ell(g, '#ecc478', f * 2.6, -2.4, 1.2, 2);
  fillPts(g, [[-3, -6], [3, -6], [4, -9], [-4, -9]], '#7a5628');
  g.restore();
}
// A banner: teal cloth with a gold wave, hanging in folds, the swallow-tailed foot lifting a little in the wind.
function banner(g, x, y, w, h, seed) {
  const cloth = [[x, y], [x + w, y], [x + w + 1, y + h], [x + w / 2 + 1, y + h - 7], [x + 1, y + h + 2]];
  fillPts(g, cloth, '#2f6f78');
  clipTo(g, cloth, () => {
    for (let i = 0; i < 3; i++) {
      const fx = x + (i + 0.5) * (w / 3);
      g.fillStyle = hgrad(g, fx - w / 6, fx + w / 6, [
        [0, 'rgba(16,40,48,.35)'],
        [0.6, 'rgba(120,200,200,.12)'],
        [1, 'rgba(16,40,48,.1)'],
      ]);
      g.fillRect(fx - w / 6, y, w / 3, h + 4);
    }
    seg(g, '#d9a650', 1.6, [[x + 3, y + h * 0.45], [x + w * 0.35, y + h * 0.38], [x + w * 0.55, y + h * 0.48], [x + w - 3, y + h * 0.4]]);
    seg(g, '#f2cf86', 0.6, [[x + 3, y + h * 0.44], [x + w * 0.35, y + h * 0.37]]);
    g.fillStyle = '#c8954a';
    g.fillRect(x, y + 3, w, 1.4);
    g.fillRect(x, y + h - 14, w, 1.2);
  });
  // The rod it hangs from.
  seg(g, '#5a4024', 2.2, [[x - 3, y + 1], [x + w + 3, y + 1]]);
  ell(g, '#c8954a', x - 3, y + 1, 1.6, 1.6);
  ell(g, '#c8954a', x + w + 3, y + 1, 1.6, 1.6);
}
// The gate: two posts from the causeway behind the bridge, capitals, the arch of voussoirs over the throne, coral grown over it (orange
// and pink fans and branches, as a reef that has stood a long time), kelp hanging from its crown.
// The gate's outline at one depth: its two posts with their capitals, and the arch's band over them.
function gateShape(g, foot = DECK_Y) {
  const cx = 480;
  const cy = GATE_TOP - 8;
  const r0 = ARCH_R - POST_W / 2 - 2;
  const r1 = ARCH_R + POST_W / 2 + 2;
  const band = [];
  for (let i = 0; i <= 30; i++) {
    const a = PI + (i / 30) * PI;
    band.push([cx + Math.cos(a) * r1, cy + 0.8 * Math.sin(a) * r1]);
  }
  for (let i = 30; i >= 0; i--) {
    const a = PI + (i / 30) * PI;
    band.push([cx + Math.cos(a) * r0, cy + 0.8 * Math.sin(a) * r0]);
  }
  return [band, ...POST_X.map((px) => box(px - POST_W / 2 - 5, GATE_TOP - 8, px + POST_W / 2 + 5, foot))];
}
// The deck the gate stands on (P6's top).
const DECK_Y = 195;
function gate(g) {
  // The niche it frames (Dec 15): a back wall of sea-blue tiles behind the throne, a gold wave across it, the arch's shade at its head,
  // so the top floor is the throne's own room and not a ledge.
  onPlane(g, DZ, () => {
    const cx = 480;
    const cy = GATE_TOP - 8;
    const r0 = ARCH_R - POST_W / 2 - 2;
    const niche = [[POST_X[0], DECK_Y], [POST_X[0], cy]];
    for (let i = 0; i <= 24; i++) {
      const a = PI + (i / 24) * PI;
      niche.push([cx + Math.cos(a) * (r0 + 2), cy + 0.8 * Math.sin(a) * (r0 + 2)]);
    }
    niche.push([POST_X[1], cy], [POST_X[1], DECK_Y]);
    fillPts(g, niche, '#1f4f5c');
    clipTo(g, niche, () => {
      for (let y = DECK_Y - 6, k = 0; y > cy - r0; y -= 6, k++) {
        for (let x = POST_X[0] - (k % 2) * 3; x < POST_X[1]; x += 6) {
          const t = hash(x * 3 + y, 7);
          g.fillStyle = t < 0.3 ? '#2a6672' : t < 0.75 ? '#23596a' : '#1a4656';
          g.fillRect(x + 0.4, y + 0.4, 5.2, 5.2);
        }
      }
      seg(g, '#d9a650', 1.4, [[POST_X[0], 160], [452, 154], [470, 162], [490, 154], [510, 162], [POST_X[1], 156]]);
      g.fillStyle = vgrad(g, cy - r0, cy + 30, [
        [0, 'rgba(14,10,30,.6)'],
        [1, 'rgba(14,10,30,0)'],
      ]);
      g.fillRect(POST_X[0], cy - r0 - 4, POST_X[1] - POST_X[0], r0 + 34);
      for (const px of POST_X) {
        const side = px < 480 ? 1 : -1;
        g.fillStyle = hgrad(g, px, px + side * 12, [
          [0, 'rgba(14,10,30,.45)'],
          [1, 'rgba(14,10,30,0)'],
        ]);
        g.fillRect(Math.min(px, px + side * 12), cy - r0, 12, DECK_Y - cy + r0);
      }
    });
  });
  // Its thickness: the gate's outline set further back, the strip of it showing above and inside the front being the arch's top and
  // the posts' sides toward the middle (lit on the left post, in shade on the right).
  onPlane(g, GATE_Z + 16, () => {
    const [band, pl, pr2] = gateShape(g, DECK_Y + 10);
    fillPts(g, band, LIME[0]);
    fillPts(g, pl, LIME[1]);
    fillPts(g, pr2, LIME[3]);
    seg(g, 'rgba(255,240,214,.6)', 1, band.slice(0, 31));
  });
  onPlane(g, GATE_Z, () => {
    for (const px of POST_X) {
      const x0 = px - POST_W / 2;
      const x1 = px + POST_W / 2;
      const post = box(x0, GATE_TOP, x1, DECK_Y);
      ashlar(g, post, x0, x1, GATE_TOP, DECK_Y, px, { course: 11 });
      // A cylinder's light across it: shade on the left, lit on the right.
      g.fillStyle = hgrad(g, x0, x1, [
        [0, 'rgba(50,30,50,.4)'],
        [0.5, 'rgba(50,30,50,0)'],
        [0.85, 'rgba(255,220,180,.15)'],
        [1, 'rgba(255,220,180,.3)'],
      ]);
      g.fillRect(x0, GATE_TOP, x1 - x0, DECK_Y - GATE_TOP);
      // The capital: two steps out, lit.
      fillPts(g, box(x0 - 5, GATE_TOP - 8, x1 + 5, GATE_TOP - 2), LIME[1]);
      fillPts(g, box(x0 - 3, GATE_TOP - 2, x1 + 3, GATE_TOP + 3), LIME[2]);
      seg(g, '#fff0d4', 1, [[x0 - 5, GATE_TOP - 8], [x1 + 5, GATE_TOP - 8]]);
      // The base on the deck: two steps out.
      fillPts(g, box(x0 - 3, DECK_Y - 12, x1 + 3, DECK_Y - 6), LIME[1]);
      fillPts(g, box(x0 - 5, DECK_Y - 6, x1 + 5, DECK_Y), LIME[2]);
      seg(g, 'rgba(255,236,206,.55)', 1, [[x0 - 3, DECK_Y - 12], [x1 + 3, DECK_Y - 12]]);
      seg(g, 'rgba(255,236,206,.45)', 1, [[x0 - 5, DECK_Y - 6], [x1 + 5, DECK_Y - 6]]);
    }
    // The arch.
    const cx = 480;
    const cy = GATE_TOP - 8;
    const r0 = ARCH_R - POST_W / 2 - 2;
    const r1 = ARCH_R + POST_W / 2 + 2;
    // A little flatter than a half circle, so its crown keeps clear of the top of the screen.
    const SY = 0.8;
    const n = 15;
    for (let i = 0; i < n; i++) {
      const a0 = PI + (i / n) * PI;
      const a1 = PI + ((i + 1) / n) * PI;
      const R1 = r1 + (i === 7 ? 6 : 0);
      const q = [
        [cx + Math.cos(a0) * r0, cy + SY * Math.sin(a0) * r0],
        [cx + Math.cos(a0) * R1, cy + SY * Math.sin(a0) * R1],
        [cx + Math.cos(a1) * R1, cy + SY * Math.sin(a1) * R1],
        [cx + Math.cos(a1) * r0, cy + SY * Math.sin(a1) * r0],
      ];
      // Lit where the stone faces right and up.
      const mid = (a0 + a1) / 2;
      const lit = clamp01(Math.cos(mid) * 0.5 + 0.5);
      fillPts(g, q, i === 7 ? LIME[0] : lit > 0.6 ? LIME[0] : lit > 0.3 ? LIME[1] : LIME[2]);
      seg(g, MORTAR, 1, [q[0], q[1]]);
    }
    const outer = [];
    const inner = [];
    for (let i = 0; i <= 30; i++) {
      const a = PI + (i / 30) * PI;
      outer.push([cx + Math.cos(a) * r1, cy + SY * Math.sin(a) * r1]);
      inner.push([cx + Math.cos(a) * r0, cy + SY * Math.sin(a) * r0]);
    }
    seg(g, 'rgba(255,236,206,.5)', 1.1, outer.slice(15));
    seg(g, 'rgba(40,24,40,.45)', 1.4, inner);
    // A pearl set in the keystone.
    ell(g, '#efe6e0', cx, cy - r1 * SY + 2, 3.6, 3.6);
    ell(g, '#fffaf4', cx + 1, cy - r1 * SY + 1, 1.4, 1.4);
    // The coral: fans and branching clumps along the arch's crown and down its shoulders, more on the side out of the wind.
    const r = seeded(2213);
    // Clumps of it on the shoulders and the crown (more on the shoulders, where the spray reaches), one on each capital.
    for (const [u, s] of [
      [1.1, 1.15],
      [1.24, 0.8],
      [1.42, 0.6],
      [1.5, 0.9],
      [1.62, 0.55],
      [1.77, 0.85],
      [1.9, 1.2],
    ]) {
      const a = PI * u;
      coralClump(g, cx + Math.cos(a) * (r1 - 3), cy + SY * Math.sin(a) * (r1 - 3), 8 * s, a, r);
    }
    for (const px of POST_X) coralClump(g, px + (px < 480 ? -6 : 6), GATE_TOP - 9, 8, -PI / 2 + (px < 480 ? -0.3 : 0.3), r);
  });
}
// A clump of coral grown on stone: an encrusting mound of lumps (lit on the sun's side, dark under), branching coral and a fan out of it,
// pointing out along `a`, `s` its size.
function coralClump(g, x, y, s, a, r) {
  // Branching coral and a fan growing out of it, then the crust it grows from, flat on the stone.
  coralFan(g, x - Math.sin(a) * s * 0.35, y + Math.cos(a) * s * 0.35, s * (1 + r() * 0.4), a + (r() - 0.5) * 0.4, r);
  for (let i = 0; i < 4; i++) coralBranch(g, x + (r() - 0.5) * s, y + (r() - 0.5) * s * 0.3, s * (1.3 + r() * 0.9), a + (r() - 0.5) * 1.1, r);
  const lumps = [];
  for (let i = 0; i < 4; i++) lumps.push([x + (r() - 0.5) * s * 1.4, y + (r() - 0.5) * s * 0.3, s * (0.2 + r() * 0.14)]);
  for (const [lx, ly, lr] of lumps) ell(g, CORAL[3], lx, ly + lr * 0.2, lr * 1.1, lr * 0.6);
  for (const [lx, ly, lr] of lumps) ell(g, r() < 0.6 ? CORAL[0] : CORAL[5], lx, ly, lr, lr * 0.52);
  for (const [lx, ly, lr] of lumps) ell(g, 'rgba(255,236,220,.45)', lx + lr * 0.3, ly - lr * 0.2, lr * 0.4, lr * 0.18);
}
function coralBranch(g, x, y, s, a, r) {
  const k = r();
  const c = k < 0.45 ? CORAL[0] : k < 0.75 ? CORAL[1] : k < 0.9 ? CORAL[4] : CORAL[5];
  const grow = (x0, y0, len, ang, d) => {
    const x1 = x0 + Math.cos(ang) * len;
    const y1 = y0 + Math.sin(ang) * len;
    seg(g, c, Math.max(1, 3.2 - d * 0.7), [[x0, y0], [x1, y1]]);
    seg(g, 'rgba(255,230,210,.35)', 0.7, [[x0 + 0.8, y0], [x1 + 0.8, y1]]);
    if (d < 3) {
      grow(x1, y1, len * 0.7, ang - 0.4 - r() * 0.3, d + 1);
      if (r() < 0.8) grow(x1, y1, len * 0.68, ang + 0.4 + r() * 0.3, d + 1);
    } else ell(g, CORAL[2], x1, y1, 1.1, 1.1);
  };
  grow(x, y, s * 0.4, a, 0);
}
// A sea fan: a flat net of fine branches spread from one foot, its lit edge on the sun's side.
function coralFan(g, x, y, s, a, r) {
  const fan = [[x, y]];
  for (let i = 0; i <= 10; i++) {
    const u = -0.85 + (i / 10) * 1.7;
    const d = s * (0.85 + r() * 0.25);
    fan.push([x + Math.cos(a + u) * d, y + Math.sin(a + u) * d]);
  }
  fillPts(g, fan, r() < 0.5 ? 'rgba(170,70,96,.85)' : 'rgba(150,92,140,.85)');
  for (let i = 0; i < 7; i++) {
    const u = -0.75 + (i / 6) * 1.5;
    seg(g, '#8e2f48', 0.7, [[x, y], [x + Math.cos(a + u) * s * 0.9, y + Math.sin(a + u) * s * 0.9]]);
  }
  seg(g, 'rgba(255,170,170,.6)', 0.9, fan.slice(6));
}
// The throne bridge (P6): one stone arch from tower to tower, its deck flagged like every floor, the wave frieze under its coping, a
// ring of voussoirs along its underside with a carved shell for its keystone; the balustrade along its back from each tower to the gate.
function bridge(g, pl) {
  onPlane(g, DZ - 2, () => {
    const y = pl.y;
    for (const [a, b] of [
      [pl.x + 2, POST_X[0] - POST_W / 2 - 6],
      [POST_X[1] + POST_W / 2 + 6, pl.x + pl.w - 2],
    ]) {
      fillPts(g, box(a, y - 26, b, y - 21), LIME[1]);
      seg(g, '#fff0d4', 1, [[a, y - 26], [b, y - 26]]);
      for (let x = a + 7; x < b - 4; x += 10) {
        const q = [[x - 2, y], [x + 2, y], [x + 3, y - 6], [x + 1.6, y - 12], [x + 3, y - 18], [x + 2, y - 21], [x - 2, y - 21], [x - 3, y - 18], [x - 1.6, y - 12], [x - 3, y - 6]];
        fillPts(g, q, LIME[2]);
        seg(g, 'rgba(255,236,206,.6)', 0.8, [[x + 2.6, y - 6], [x + 1.4, y - 12], [x + 2.6, y - 18]]);
      }
      // A newel at each end.
      for (const x of [a + 2, b - 2]) {
        fillPts(g, box(x - 4, y - 30, x + 4, y), LIME[1]);
        fillPts(g, box(x - 5, y - 33, x + 5, y - 29), LIME[0]);
        g.fillStyle = 'rgba(255,240,214,.4)';
        g.fillRect(x + 2, y - 29, 2, 29);
      }
    }
  });
  limeBlock(g, bridgePts(pl), pl, 6151, {
    course: 9,
    front: (cap) => {
      const [x0, y0] = cap[0];
      const [x1] = cap[1];
      waveFrieze(g, x0, x1, y0 + 4.6, 8, 61);
      g.fillStyle = '#c8954a';
      g.fillRect(x0, y0 + 12.4, x1 - x0, 1);
      // The voussoirs along the underside, lit where they face right, the keystone proud.
      const N = 17;
      for (let i = 0; i < N; i++) {
        const xa = pl.x + (i / N) * pl.w;
        const xb = pl.x + ((i + 1) / N) * pl.w;
        const key = i === (N - 1) / 2;
        const up = key ? 16 : 10;
        const q = [pr(xa, SOFFIT(xa), -DZ), pr(xa, SOFFIT(xa) - up, -DZ), pr(xb, SOFFIT(xb) - up, -DZ), pr(xb, SOFFIT(xb), -DZ)];
        fillPts(g, q, key ? LIME[0] : i % 2 ? LIME[1] : LIME[2]);
        seg(g, MORTAR, 0.9, [q[0], q[1]]);
      }
      const ring = [];
      for (let i = 0; i <= 32; i++) {
        const x = pl.x + (i / 32) * pl.w;
        ring.push(pr(x, SOFFIT(x) + 0.4, -DZ));
      }
      seg(g, 'rgba(40,24,40,.5)', 1.4, ring);
      seg(g, 'rgba(255,230,196,.4)', 1, ring.slice(16));
      const [kx, ky] = pr(480, SOFFIT(480) - 7, -DZ);
      shellRelief(g, kx, ky, 7);
    },
  });
}
// The throne: a great scallop shell standing open at the back of the bridge, its ribs fanning from the hinge, each rib ending in a round
// lobe, pearl-pink inside with its ribs lit on the sun's side, the two ears at the hinge; in front of it a stone seat with a sea-green
// cushion and the pearl.
function throne(g, x, y) {
  onPlane(g, DZ - 5, () => {
    const R = 40;
    const hy = y - 10;
    const RIBS = 11;
    const edge = [];
    for (let i = 0; i <= RIBS * 4; i++) {
      const u = i / (RIBS * 4);
      const a = PI * (1.06 + u * 0.88);
      const lobe = Math.abs(Math.sin(u * RIBS * PI)) * 3.2;
      edge.push([x + Math.cos(a) * (R + lobe), hy + Math.sin(a) * (R + lobe) * 1.08]);
    }
    const shell = [[x - 11, hy + 2], ...edge, [x + 11, hy + 2]];
    // Its back seen past the rim: a darker band, as the shell is a bowl.
    onPlane(g, 6, () => fillPts(g, shell.map(([px, py]) => [px, py - 1]), SHELL[3]));
    fillPts(g, shell, SHELL[1]);
    clipTo(g, shell, () => {
      for (let i = 0; i < RIBS; i++) {
        const a0 = PI * (1.06 + (i / RIBS) * 0.88);
        const a1 = PI * (1.06 + ((i + 1) / RIBS) * 0.88);
        const am = (a0 + a1) / 2;
        // Each rib: its lit half toward the sun, its shaded half away.
        fillPts(g, [[x, hy], [x + Math.cos(a0) * R * 1.2, hy + Math.sin(a0) * R * 1.3], [x + Math.cos(am) * R * 1.2, hy + Math.sin(am) * R * 1.3]], SHELL[2]);
        fillPts(g, [[x, hy], [x + Math.cos(am) * R * 1.2, hy + Math.sin(am) * R * 1.3], [x + Math.cos(a1) * R * 1.2, hy + Math.sin(a1) * R * 1.3]], SHELL[0]);
      }
      // The bowl: darker toward the hinge and the left edge, a soft sheen up the right.
      g.fillStyle = vgrad(g, hy - R, hy + 2, [
        [0, 'rgba(255,210,200,0)'],
        [1, 'rgba(150,80,90,.45)'],
      ]);
      g.fillRect(x - R - 6, hy - R * 1.2, R * 2 + 12, R * 1.25);
      ell(g, 'rgba(255,250,240,.3)', x + R * 0.38, hy - R * 0.55, R * 0.22, R * 0.45, 0.5);
      for (const k of [0.42, 0.66, 0.86]) {
        g.strokeStyle = 'rgba(140,84,84,.35)';
        g.lineWidth = 0.8;
        g.beginPath();
        g.ellipse(x, hy, R * k, R * 1.08 * k, 0, PI * 1.05, PI * 1.95);
        g.stroke();
      }
    });
    seg(g, 'rgba(255,248,236,.75)', 1.2, edge.slice(RIBS * 2));
    seg(g, 'rgba(110,60,66,.55)', 1.2, edge.slice(0, RIBS * 2 - 4));
    // The ears at its hinge.
    fillPts(g, [[x - 10, hy + 2], [x - 23, hy + 2], [x - 21, hy - 8], [x - 9, hy - 7]], SHELL[2]);
    fillPts(g, [[x + 10, hy + 2], [x + 23, hy + 2], [x + 21, hy - 8], [x + 9, hy - 7]], SHELL[0]);
    // The seat, its cushion, the pearl.
    fillPts(g, box(x - 24, y - 8, x + 24, y), LIME[1]);
    seg(g, 'rgba(255,240,214,.7)', 1, [[x - 24, y - 8], [x + 24, y - 8]]);
    g.fillStyle = 'rgba(50,30,40,.35)';
    g.fillRect(x - 24, y - 3, 48, 3);
    ell(g, '#2f6f78', x, y - 10, 19, 4.4);
    ell(g, '#4a949a', x + 3, y - 11.4, 13, 2.4);
    ell(g, '#d9a650', x - 17, y - 9, 2, 2);
    ell(g, '#d9a650', x + 17, y - 9, 2, 2);
    ell(g, '#efe4e4', x, hy - 6, 4.6, 4.6);
    ell(g, '#fffaf6', x + 1.4, hy - 7.4, 1.6, 1.6);
  });
}
// A blowhole in a floor's top: a round grate of bronze bars over the dark, a wet ring round it, salt crust.
function blowhole(g, x, y) {
  ell(g, 'rgba(60,70,74,.4)', x, y + 0.5, 22, 4.4);
  ell(g, LIME[3], x, y + 0.6, 15, 3.2);
  ell(g, '#101a20', x, y + 0.8, 12.5, 2.5);
  g.save();
  g.beginPath();
  g.ellipse(x, y + 0.8, 12.5, 2.5, 0, 0, TAU);
  g.clip();
  for (let i = -3; i <= 3; i++) seg(g, '#8a6a3c', 1.1, [[x + i * 3.4, y - 3], [x + i * 3.4, y + 4]]);
  g.restore();
  ell(g, 'rgba(255,240,214,.4)', x + 6, y + 2.6, 5, 0.6);
}
// A lantern post at the back of the causeway: bronze, a scroll arm, the lantern hung from it (its flame live).
function lanternPost(g, x, y) {
  onPlane(g, LAMP_Z, () => {
    fillPts(g, box(x - 5, y - 4, x + 5, y), '#4a3a2a');
    fillPts(g, box(x - 1.8, y - 50, x + 1.8, y - 4), '#5c452c');
    seg(g, '#c08d4a', 0.8, [[x + 1.2, y - 50], [x + 1.2, y - 4]]);
    seg(g, '#5c452c', 1.6, [[x, y - 48], [x + 6, y - 52], [x + 10, y - 49]]);
    lanternBody(g, x + 9, y - 38);
  });
}
function lanternHung(g, x, y) {
  onPlane(g, GATE_Z - 2, () => {
    seg(g, '#3a2c20', 1, [[x, y - 22], [x, y - 10]]);
    lanternBody(g, x, y);
  });
}
function lanternBody(g, x, y) {
  fillPts(g, [[x - 6, y - 8], [x + 6, y - 8], [x + 3, y - 12], [x - 3, y - 12]], '#6a4c28');
  fillPts(g, box(x - 5, y - 8, x + 5, y + 8), '#f6dc9a');
  g.fillStyle = 'rgba(255,250,220,.6)';
  g.fillRect(x - 2.5, y - 6, 5, 12);
  for (const dx of [-5, 0, 4.2]) seg(g, '#6a4c28', 0.9, [[x + dx, y - 8], [x + dx, y + 8]]);
  fillPts(g, box(x - 6, y + 8, x + 6, y + 10.5), '#6a4c28');
  seg(g, '#c89a58', 0.8, [[x - 6, y + 8], [x + 6, y + 8]]);
}
// Things on the causeway, at the back: amphorae, a coil of rope, shells, a clump of weed dragged up, all on the back half of the top.
function dressCauseway(g, pl) {
  const r = seeded(3301);
  for (const [x, k] of [
    [346, 0],
    [356, 1],
    [614, 0],
  ]) {
    onPlane(g, DZ - 4 - k * 4, () => amphora(g, x, pl.y, r, k));
  }
  onPlane(g, DZ - 6, () => {
    // A coil of rope.
    for (let i = 0; i < 3; i++) {
      g.strokeStyle = i % 2 ? '#8d6e48' : '#a7865a';
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(728, pl.y - 2 - i * 1.6, 9 - i, 2.6, 0, 0, TAU);
      g.stroke();
    }
    // Shells and a starfish near the bastions.
    for (const [sx, c] of [
      [384, SHELL[1]],
      [391, SHELL[2]],
      [572, SHELL[0]],
    ]) {
      ell(g, c, sx, pl.y - 1.6, 3.4, 2);
      ell(g, 'rgba(255,255,255,.4)', sx + 0.8, pl.y - 2.4, 1.4, 0.6);
    }
    star(g, 581, pl.y - 1.2);
  });
}
function amphora(g, x, y, r, k) {
  const tall = 16 + r() * 6;
  const body = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12;
    const w = Math.sin(u * PI) ** 0.8 * 7 + (u > 0.85 ? 1.5 : 0);
    body.push([x + w, y - u * tall]);
  }
  for (let i = 12; i >= 0; i--) {
    const u = i / 12;
    const w = Math.sin(u * PI) ** 0.8 * 7 + (u > 0.85 ? 1.5 : 0);
    body.push([x - w, y - u * tall]);
  }
  fillPts(g, body, k ? '#a4553c' : '#b9664a');
  clipTo(g, body, () => {
    g.fillStyle = hgrad(g, x - 7, x + 7, [
      [0, 'rgba(40,14,20,.4)'],
      [0.6, 'rgba(40,14,20,0)'],
      [1, 'rgba(255,200,150,.35)'],
    ]);
    g.fillRect(x - 8, y - tall, 16, tall);
    g.fillStyle = 'rgba(40,20,16,.35)';
    g.fillRect(x - 8, y - tall * 0.55, 16, 1.2);
  });
  seg(g, k ? '#8a4632' : '#9a543c', 1.4, [[x - 3, y - tall + 2], [x - 6, y - tall * 0.8], [x - 4, y - tall * 0.66]]);
  ell(g, 'rgba(30,14,10,.35)', x + 2, y, 8, 1.4);
}
function star(g, x, y) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -PI / 2 + (i / 10) * TAU;
    const rr = i % 2 ? 1.6 : 4.4;
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.4]);
  }
  fillPts(g, pts, '#e8875a');
  ell(g, '#f6b08a', x + 0.4, y - 0.3, 1.2, 0.5);
}
// Foam where the sea meets anything standing in it, and the spray at the stacks' feet.
function foamAt(g, x0, x1, seed) {
  for (let x = x0; x < x1; x += 8 + hash(x, seed) * 14) {
    if (hash(x, seed + 4) < 0.35) continue;
    const w = 3 + hash(x, seed + 1) * 8;
    ell(g, 'rgba(240,246,244,.55)', x, SEA - 2 + hash(x, seed + 2) * 2, w, 1.2 + hash(x, seed + 3));
  }
}
// The reef at the stacks' feet: boulders half in the sea, lit on the sun's side, wet and dark below, weed on the ones nearest the sea.
const BOULDER = [
  ['#2f3139', '#4c4f58', '#6c6f78'],
  ['#36322f', '#55504a', '#767068'],
  ['#383c40', '#565b5a', '#787d78'],
];
function boulder(g, x, y, R, sd) {
  const h = (k) => hash(sd, k);
  const [dark, mid, lit] = BOULDER[Math.floor(h(1) * 3)];
  const rx = R * (1 + h(2) * 0.3);
  const ry = R * (0.7 + h(3) * 0.2);
  const pts = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const d = 1 + Math.sin(i * 2.7 + sd) * 0.07 + (h(10 + i) - 0.5) * 0.12;
    pts.push([x + Math.cos(a) * rx * d, y - ry * 0.5 + Math.sin(a) * ry * d]);
  }
  fillPts(g, pts, dark);
  clipTo(g, pts, () => {
    ell(g, mid, x + rx * 0.12, y - ry * 0.66, rx * 0.9, ry * 0.75);
    ell(g, lit, x + rx * 0.36, y - ry * 1.0, rx * 0.45, ry * 0.28, 0.4);
    ell(g, 'rgba(14,12,20,.35)', x - rx * 0.45, y - ry * 0.1, rx * 0.7, ry * 0.5);
    g.fillStyle = 'rgba(20,30,30,.5)';
    g.fillRect(x - rx * 2, y - ry * 0.25, rx * 4, ry * 2);
    if (h(5) < 0.6) ell(g, 'rgba(60,96,56,.7)', x, y - ry * 0.18, rx * 0.95, ry * 0.18);
  });
  seg(g, 'rgba(255,230,196,.35)', 1, pts.slice(8, 12));
}
function reef(g, x0, x1, seed) {
  for (let x = x0; x < x1; x += 12 + hash(x, seed) * 16) boulder(g, x, SEA - 3 + hash(x, seed + 1) * 4, 8 + hash(x, seed + 2) * 9, x * 7 + seed);
  foamAt(g, x0 - 6, x1 + 6, seed + 9);
}

// ---------- The light ----------
const LQ = 4;
const GX0 = -260;
const GX1 = 1220;
const GY0 = -120;
const GW = Math.ceil((GX1 - GX0) / LQ);
const GH = Math.ceil((BOT + 20 - GY0) / LQ);
let OCC = null;
let SUNG = null;
// How much each darkens deep inside it: the sea stacks' rock a lot (as Ken's crags), cut stone a little.
const DEEP = [0, 1, 1, 0.3, 0.3, 0.3, 0.3, 0.1, 0.1, 0.1, 0.15, 0.15];
// The solids by id, each its outline on screen (fronts and what stands behind), so a shape never shades itself.
function solids() {
  const P = PL();
  const out = [];
  const add = (id, pts) => out.push([id, pts]);
  // Back to front, so where two overlap on screen the nearer owns the cell.
  for (const [i, [x]] of TOWERS.entries()) add(10 + i, box(x - 22, TOWER_TOP - 30, x + 22, P[1].y));
  for (const [i, px] of POST_X.entries()) add(8 + i, box(px - POST_W / 2, GATE_TOP - 8, px + POST_W / 2, DECK_Y));
  add(1, prism([[P[4].x - 3, P[4].y], [P[4].x + P[4].w + 3, P[4].y], ...STACK_L.slice(1)], -DZ, DZ).cap);
  add(2, prism([...STACK_R.slice(0, -1), [P[5].x - 3, P[5].y], [P[5].x + P[5].w + 3, P[5].y]], -DZ, DZ).cap);
  add(7, prism(bridgePts(P[6], P[6].y - 34), -DZ, DZ).cap);
  add(3, prism(bastion(P[1]), -DZ, DZ).cap);
  add(4, prism(bastion(P[3]), -DZ, DZ).cap);
  add(5, prism(plinth(P[2]), -DZ, DZ).cap);
  add(6, prism(causewayPts(P[0]), -DZ, DZ).cap);
  return out;
}
function occ() {
  if (OCC) return OCC;
  const c = canvas(GW, GH);
  const g = c.getContext('2d');
  g.setTransform(1 / LQ, 0, 0, 1 / LQ, -GX0 / LQ, -GY0 / LQ);
  for (const [id, pts] of solids()) fillPts(g, pts, `rgb(${id * 20},0,0)`);
  const d = g.getImageData(0, 0, GW, GH).data;
  OCC = new Uint8Array(GW * GH);
  for (let i = 0; i < GW * GH; i++) if (d[i * 4 + 3] > 140) OCC[i] = Math.round(d[i * 4] / 20);
  SUNG = new Float32Array(GW * GH).fill(-1);
  return OCC;
}
// Sun at a cell (0 shade, 1 sun): march toward the low sun on the right; anything solid but the cell's own shape shades it.
function sunCell(i, j) {
  const O = occ();
  const k = j * GW + i;
  if (SUNG[k] >= 0) return SUNG[k];
  const own = O[k];
  let s = 1;
  for (let n = 1; n < 360; n++) {
    const x = i + n;
    const y = Math.round(j - n * SUN_K);
    if (x >= GW || y < 0) break;
    const id = O[y * GW + x];
    if (id && id !== own) {
      s = clamp01((n - 3) / 110) * 0.3;
      break;
    }
  }
  SUNG[k] = s;
  return s;
}
const AO = '70,52,96';
// The light over the world layer W (q pixels a unit, its top left at the world point l, t): multiplied (warm sun, violet shade, darker deep
// in the stone) and added (the sun's gold on what it reaches, the lanterns), each masked to the world.
function lightWorld(W, q, l, t) {
  const O = occ();
  const lw = Math.ceil(W.width / q / LQ) + 1;
  const lh = Math.ceil(W.height / q / LQ) + 1;
  const M = canvas(lw, lh);
  const A = canvas(lw, lh);
  const mg = M.getContext('2d');
  const ag = A.getContext('2d');
  const md = mg.createImageData(lw, lh);
  const ad = ag.createImageData(lw, lh);
  for (let px = 0; px < lw; px++) {
    const i = Math.round((l + (px + 0.5) * LQ - GX0) / LQ);
    let depth = 0;
    let was = 0;
    for (let py = 0; py < lh; py++) {
      const j = Math.round((t + (py + 0.5) * LQ - GY0) / LQ);
      const inside = i >= 0 && i < GW && j >= 0 && j < GH;
      const id = inside ? O[j * GW + i] : 0;
      depth = id && id === was ? depth + 1 : 0;
      was = id;
      // How far in from its right edge (the face toward the sun).
      let hd = 0;
      if (id) while (hd < 60 && i + hd + 1 < GW && O[j * GW + i + hd + 1] === id) hd++;
      const s = inside && id ? sunCell(i, j) : 1;
      const y = t + (py + 0.5) * LQ;
      const dp = clamp01((Math.min(depth, hd * 1.4) * LQ - 20) / 240) * DEEP[id];
      const dk = 1 - 0.4 * dp;
      const k = (py * lw + px) * 4;
      md.data[k] = (132 + 98 * s) * dk;
      md.data[k + 1] = (124 + 90 * s) * dk;
      md.data[k + 2] = (184 + 8 * s) * (1 - 0.25 * dp);
      md.data[k + 3] = 255;
      const face = depth > 4 ? 0.55 : 1;
      const wv = s * face * (1 - dp) * (0.75 + 0.25 * clamp01((470 - y) / 400));
      ad.data[k] = 70 * wv;
      ad.data[k + 1] = 36 * wv;
      ad.data[k + 2] = 10 * wv;
      ad.data[k + 3] = 255;
    }
  }
  mg.putImageData(md, 0, 0);
  ag.putImageData(ad, 0, 0);
  const soft = (c) => {
    const h = canvas(Math.ceil(c.width / 2), Math.ceil(c.height / 2));
    h.getContext('2d').drawImage(c, 0, 0, h.width, h.height);
    const cg = c.getContext('2d');
    cg.clearRect(0, 0, c.width, c.height);
    cg.drawImage(h, 0, 0, c.width, c.height);
  };
  soft(M);
  soft(A);
  for (const g2 of [mg, ag]) g2.setTransform(1 / LQ, 0, 0, 1 / LQ, -l / LQ, -t / LQ);
  // Occlusion: under every floor's front lip, under the bridge on the stack and causeway, at the feet of the posts and towers.
  const P = PL();
  mg.globalCompositeOperation = 'multiply';
  for (const pl of [P[0], P[1], P[2], P[3], P[4], P[5]]) glow(mg, AO, ...pr(pl.x + pl.w / 2, pl.y + 26, -DZ), pl.w * 0.55, 0.32, 12);
  glow(mg, AO, ...pr(480, SOFFIT(480) + 4, -DZ), 150, 0.3, 14);
  glow(mg, AO, ...pr(480, P[2].y, 0), 70, 0.4, 8);
  for (const px of POST_X) glow(mg, AO, ...pr(px, DECK_Y, GATE_Z), 20, 0.5, 8);
  for (const [x] of TOWERS) for (const e of [P[6].x, P[6].x + P[6].w]) glow(mg, AO, ...pr(e, P[6].y + 30, -DZ), 30, 0.35 * (Math.abs(x - e) < 30), 8);
  for (const [x, k] of TOWERS) glow(mg, AO, ...pr(x, P[1 + k * 2].y, DZ), 40, 0.5, 8);
  for (const a of ARCHES) glow(mg, AO, ...pr(a.x, a.spring - a.r - 6, -DZ), a.r * 1.4, 0.25, 10);
  // Warmth: each lantern's pool, the sun's bounce off the sea up the stones' feet.
  ag.globalCompositeOperation = 'lighter';
  for (const [i, [x, y]] of LANTERNS.entries()) {
    const [lx, ly] = i < 2 ? pr(x + 9, y - 38, LAMP_Z) : pr(x, y, GATE_Z - 2);
    glow(ag, '255,170,80', lx, ly, 70, 0.55, 56);
    glow(ag, '255,150,60', lx, ly + 36, 50, 0.25, 26);
  }
  glow(ag, '255,170,110', SUN.x - 120, SEA - 10, 520, 0.28, 50);
  // Laid over the world layer, each masked to its own pixels so the sky behind stays clean.
  const tmp = canvas(W.width, W.height);
  const tg = tmp.getContext('2d');
  const wg = W.getContext('2d');
  wg.setTransform(1, 0, 0, 1, 0, 0);
  for (const [L, op] of [
    [M, 'multiply'],
    [A, 'lighter'],
  ]) {
    tg.globalCompositeOperation = 'copy';
    tg.drawImage(L, 0, 0, lw * LQ * q, lh * LQ * q);
    tg.globalCompositeOperation = 'destination-in';
    tg.drawImage(W, 0, 0);
    wg.globalCompositeOperation = op;
    wg.drawImage(tmp, 0, 0);
  }
  wg.globalCompositeOperation = 'source-over';
}

// ---------- The world ----------
function paintWorld(g) {
  const P = PL();
  // Back to front: the sea stacks with their terraces, the two terraces, the towers standing on them, the lanterns hung under the
  // bridge, the bridge, the gate and the throne on its deck, the dais, the causeway in front of all.
  seaStack(g, STACK_L, P[4], 911);
  seaStack(g, STACK_R, P[5], 977);
  limeBlock(g, bastion(P[1]), P[1], 1301, { front: bastionFront(P[1]) });
  limeBlock(g, bastion(P[3]), P[3], 1367, { front: bastionFront(P[3]) });
  for (const [x, k] of TOWERS) maidenTower(g, x, P[1 + k * 2], k ? 1 : -1);
  for (const [x, y] of LANTERNS.slice(2)) lanternHung(g, x, y);
  bridge(g, P[6]);
  gate(g);
  throne(g, TIDE_THRONE[0], TIDE_THRONE[1]);
  limeBlock(g, plinth(P[2]), P[2], 1543, {
    front: (cap) => {
      const [x0, y0] = cap[0];
      const [x1] = cap[1];
      waveFrieze(g, x0, x1, y0 + 4.6, 9, 77);
      shellRelief(g, (x0 + x1) / 2, y0 + 44, 20);
      // Pilasters at its corners.
      for (const x of [x0 + 2, x1 - 10]) {
        fillPts(g, box(x, y0 + 14, x + 8, y0 + 76), LIME[0]);
        g.fillStyle = 'rgba(70,52,44,.25)';
        g.fillRect(x, y0 + 14, 2, 62);
      }
    },
  });
  limeBlock(g, causewayPts(P[0]), P[0], 1409, {
    puddles: true,
    front: (cap) => {
      const [x0, y0] = cap[0];
      const [x1] = cap[1];
      waveFrieze(g, x0, x1, y0 + 4.6, 10, 91);
      arches(g, cap);
    },
  });
  for (const [x, y] of BLOW_HOLES) blowhole(g, x, y);
  dressCauseway(g, P[0]);
  for (const [x, y] of LANTERNS.slice(0, 2)) lanternPost(g, x, y);
  // The sea at every foot.
  reef(g, 92, 200, 11);
  reef(g, 762, 872, 13);
  foamAt(g, 206, 754, 17);
}

// ---------- The bake ----------
// art.js bakeArena: g is the arena canvas, already scaled and moved to the world; left, top, wide, tall the area it covers.
export function bakeTideSteps(g, view, left, top, wide, tall) {
  const q = g.getTransform().a;
  const bottom = top + tall;
  paintSky(g, left, top, wide);
  paintFar(g, left, wide);
  paintSea(g, left, wide, bottom);
  paintMid(g, left, wide);
  // The world on its own layer at the bake's resolution, lit, then laid over the sky and sea.
  const W = canvas(wide * q, tall * q);
  const wg = W.getContext('2d');
  wg.setTransform(q, 0, 0, q, -left * q, -top * q);
  paintWorld(wg);
  lightWorld(W, q, left, top);
  g.drawImage(W, left, top, wide, tall);
  // Dec 15 (backdrop): the palace's part of the world layer, laid again each frame over the moving sky (drawTideLive), as Ken's Rise does.
  const y0 = Math.max(top, 30);
  WORLD = { c: W, q, left, top, x: 80, y: y0, w: 800, h: top + tall - y0 };
  // Dec 15 (Adrian: "reuse the water design and death effect we have on Ken's Rise"): the sea at the arena's foot is Ken's river now,
  // laid over everything each frame (drawTideOver), with the world's reflection in it. This bakes that reflection exactly as Ken's Rise
  // does (kenrise.js bakeKenRise): the world over the waterline flipped under it, half size and smeared, tinted the water's colour,
  // fading with depth. Mine.
  const rh = Math.min(220, bottom - SEA, SEA - top);
  REFL = null;
  if (rh > 4) {
    const R = canvas(Math.max(1, Math.round((wide * q) / 2)), Math.max(1, Math.round((rh * q) / 3)));
    const rg = R.getContext('2d');
    rg.setTransform(1, 0, 0, -1, 0, R.height);
    rg.drawImage(W, 0, (SEA - rh - top) * q, W.width, rh * q, 0, 0, R.width, R.height);
    rg.setTransform(1, 0, 0, 1, 0, 0);
    rg.globalCompositeOperation = 'source-atop';
    rg.fillStyle = 'rgba(30,58,60,.45)';
    rg.fillRect(0, 0, R.width, R.height);
    rg.globalCompositeOperation = 'destination-in';
    rg.fillStyle = vgrad(rg, 0, R.height, [
      [0, 'rgba(0,0,0,.8)'],
      [0.5, 'rgba(0,0,0,.35)'],
      [1, 'rgba(0,0,0,0)'],
    ]);
    rg.fillRect(0, 0, R.width, R.height);
    REFL = { c: R, x: left, w: wide, h: rh };
  }
}
let REFL = null;
let WORLD = null;

// ---------- Over the fight ----------
// Dec 15: Ken's Rise's water at Seedea's feet (kenrise.js drawRiseOver, its river, reflection, glints, rim, foam and mist, with his colours,
// so a fall here looks and splashes as it does there: fx.js gives this map his splash too), then the sun's motes and the corners down.
// Ken's near ground is left out: there is only sea in front of her palace. Mine, ported from Ken's.
let waterFill = null;
let vig = null;
let vigKey = '';
function vigSprite(w, h) {
  const key = `${Math.round(w)}x${Math.round(h)}`;
  if (vig && key === vigKey) return vig;
  vigKey = key;
  vig = canvas(256, 144);
  const g = vig.getContext('2d');
  const f = g.createRadialGradient(128, 70, 40, 128, 72, 150);
  f.addColorStop(0, 'rgba(10,12,24,0)');
  f.addColorStop(0.7, 'rgba(10,12,24,.16)');
  f.addColorStop(1, 'rgba(10,12,24,.5)');
  g.fillStyle = f;
  g.fillRect(0, 0, 256, 144);
  return vig;
}
// Where the sea meets stone: the two stacks' feet and the causeway's ends.
const WET_FEET = [110, 126, 236, 250, 710, 724, 834, 850];
// seen: the world on screen ({ l, t, w, h }).
export function drawTideOver(g, seen, now) {
  const { l, t, w, h } = seen;
  if (!waterFill) {
    waterFill = g.createLinearGradient(0, SEA, 0, SEA + 150);
    waterFill.addColorStop(0, '#4e7074');
    waterFill.addColorStop(0.22, '#2c474c');
    waterFill.addColorStop(1, '#0c1a1e');
  }
  const bottom = t + h + 30;
  if (bottom > SEA) {
    g.fillStyle = waterFill;
    g.beginPath();
    g.moveTo(l - 30, bottom);
    for (let x = l - 30; x <= l + w + 30; x += 16) g.lineTo(x, SEA + Math.sin(x / 31 + now / 600) * 1.2 + Math.sin(x / 13 - now / 380) * 0.6);
    g.lineTo(l + w + 30, bottom);
    g.fill();
    // The palace's reflection, in thin slices that sway against each other.
    if (REFL) {
      const { c, x, w: rw, h: rh } = REFL;
      const n = 14;
      for (let i = 0; i < n; i++) {
        const sy = (c.height * i) / n;
        const dy = rh / n;
        const sway = Math.sin(now / 520 + i * 1.3) * (0.6 + i * 0.25);
        g.drawImage(c, 0, sy, c.width, c.height / n, x + sway, SEA + 1 + dy * i, rw, dy + 0.5);
      }
    }
    // Glints toward the sun, drifting.
    for (let i = 0; i < 26; i++) {
      const u = ((i * 0.618 + now / 26000) % 1 + 1) % 1;
      const x = SUN.x - 260 + u * 520;
      const y = SEA + 4 + ((i * 0.37) % 1) * 30;
      const a = (1 - Math.abs(x - SUN.x) / 260) * (0.4 + 0.4 * Math.sin(now / 300 + i * 2.1));
      if (a <= 0.02) continue;
      g.fillStyle = `rgba(255,214,150,${a.toFixed(2)})`;
      g.fillRect(x, y, 6 + (i % 4) * 3, 1);
    }
    g.strokeStyle = 'rgba(220,236,236,.6)';
    g.lineWidth = 1.2;
    g.beginPath();
    for (let x = l - 30; x <= l + w + 30; x += 10) g.lineTo(x, SEA - 0.5 + Math.sin(x / 31 + now / 600) * 1.2);
    g.stroke();
    // Foam where the sea meets the stone, lapping.
    for (const fx of WET_FEET) for (let k = 0; k < 3; k++) glow(g, '236,244,246', fx + Math.sin(now / 500 + k * 2 + fx) * 6, SEA + 2 + k * 4, 20 - k * 4, 0.35, 4);
    // Mist off the sea, drifting.
    for (let i = 0; i < 6; i++) {
      const u = ((now / 30000 + i / 6) % 1 + 1) % 1;
      glow(g, '236,236,240', l - 200 + u * (w + 400), SEA - 14 - Math.sin(i * 1.7) * 8, 140, 0.18, 26);
    }
  }
  // Motes drifting in the low sun, brighter toward it.
  for (let i = 0; i < 40; i++) {
    const fx = (i * 0.618034) % 1;
    const fy = (i * 0.414214 + 0.17) % 1;
    const x = l + ((((fx * w + now * 0.01 * (1 + (i % 3)) + Math.sin(now / 1700 + i) * 20) % w) + w) % w);
    const y = t + ((((fy * h - now * 0.004) % h) + h) % h);
    const s = clamp01(1.2 - Math.hypot(x - SUN.x, (y - SUN.y) * 1.4) / 520);
    if (s < 0.15) continue;
    g.fillStyle = `rgba(255,232,184,${(0.45 * s * (0.5 + 0.5 * Math.sin(now / 600 + i))).toFixed(2)})`;
    g.fillRect(x, y, 1.4, 1.4);
  }
  g.drawImage(vigSprite(w, h), l, t, w, h);
}

// ---------- Live ----------
// The urns' water falling into the pools, the lanterns' flames, the sun's glints. Over the bake, under the fighters.
export function drawTideLive(g, now) {
  // The sky moving behind the palace, then the palace laid back over it.
  drawTideSky(g, now, -220, 1400);
  if (WORLD) {
    const { c, q, left, top, x, y, w, h } = WORLD;
    g.drawImage(c, (x - left) * q, (y - top) * q, w * q, h * q, x, y, w, h);
  }
  const P = PL();
  for (const [x, k] of TOWERS) {
    const pl = P[1 + k * 2];
    const side = k ? 1 : -1;
    // The urn's mouth (maidenTower: the maiden at x + side * 6, her urn 15 further out), on the towers' plane.
    const [ux, uy] = pr(x + side * URN_IN, URN_Y, TOWER_Z);
    const [, fy] = pr(0, pl.y, DZ - 3);
    const len = fy - uy;
    // The stream: out of the mouth toward the middle, then falling, widening as it goes; pale, its lit edge toward the sun, streaks
    // running down it.
    const at = (u) => [ux + side * 7 * Math.sqrt(u), uy + len * u * u * 0.85 + len * u * 0.15];
    const N = 14;
    const L = [];
    const R = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const [px, py] = at(u);
      const w = 1.4 + u * 2.4;
      L.push([px - w, py]);
      R.push([px + w, py]);
    }
    g.fillStyle = 'rgba(196,226,230,.5)';
    g.beginPath();
    [...L, ...R.reverse()].forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
    g.fill();
    R.reverse();
    g.strokeStyle = 'rgba(255,236,206,.7)';
    g.lineWidth = 1;
    g.beginPath();
    R.forEach(([px, py], i) => (i ? g.lineTo(px - 0.6, py) : g.moveTo(px - 0.6, py)));
    g.stroke();
    g.fillStyle = WHITE;
    for (let i = 0; i < 6; i++) {
      const u = (now / 650 + i / 6) % 1;
      const [px, py] = at(u);
      g.globalAlpha = 0.55 * Math.sin(u * Math.PI);
      g.fillRect(px - 1 + ((i * 3) % 3) - 1, py, 1.4, 6 + u * 6);
    }
    const sx = at(1)[0];
    // The splash at its foot.
    for (let i = 0; i < 4; i++) {
      const u = (now / 480 + i / 4) % 1;
      g.globalAlpha = 0.65 * (1 - u);
      g.fillRect(sx - 3 - u * 7, fy - 1 - u * 6 + u * u * 6, 1.8, 1.8);
      g.fillRect(sx + 2 + u * 7, fy - 1 - u * 5 + u * u * 5, 1.8, 1.8);
    }
    g.globalAlpha = 0.5;
    g.beginPath();
    g.ellipse(sx, fy, 6, 1.4, 0, 0, TAU);
    g.fill();
    g.globalAlpha = 1;
  }
  // Flames: a gold body, a cream core, flickering, a soft glow round each.
  for (const [i, [x0, y0]] of LANTERNS.entries()) {
    const [x, y] = i < 2 ? pr(x0 + 9, y0 - 38, LAMP_Z) : pr(x0, y0, GATE_Z - 2);
    const f = 0.8 + 0.2 * Math.sin(now / 90 + i * 1.7) + 0.1 * Math.sin(now / 37 + i);
    g.globalAlpha = 0.35 + 0.1 * f;
    glow(g, '255,200,120', x, y, 16 * f, 1);
    g.globalAlpha = 1;
    g.fillStyle = '#f0b050';
    g.beginPath();
    g.ellipse(x, y + 1, 2.4 * f, 4.2 * f, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#fff8e2';
    g.beginPath();
    g.ellipse(x, y + 2, 1.1, 2.2 * f, 0, 0, TAU);
    g.fill();
  }
  // The sun's glints on the sea, twinkling in its path.
  g.fillStyle = MOON;
  for (let i = 0; i < 14; i++) {
    const y = HORIZON + 6 + i * 7.5;
    const u = (now / 1100 + i * 0.37) % 1;
    g.globalAlpha = 0.6 * Math.sin(u * Math.PI);
    const half = 18 + i * 8;
    g.fillRect(SUN.x - half + ((i * 37) % (half * 2)) + Math.sin(now / 700 + i) * 6, y, 5 + i * 0.8, 1.2);
  }
  g.globalAlpha = 1;
}

// ---------- Her kit ----------
const LIMIT = { l: -700, r: 1660 };
// A chevron pointing `f`, ink under cream.
function chevron(g, x, y, f, a, s = 1) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [col, w] of [
    [INK, 4.5 * s],
    [CREAM, 2 * s],
  ]) {
    g.globalAlpha = a;
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x - f * 5 * s, y - 7 * s);
    g.lineTo(x + f * 3 * s, y);
    g.lineTo(x - f * 5 * s, y + 7 * s);
    g.stroke();
  }
  g.globalAlpha = 1;
}

// The rows Undertow takes: every floor with its top at the pool steps' height or lower.
const lowRows = () => PL().filter((pl) => pl.y >= 344);

// Undertow: chevrons running outward on the low rows while it's called; then white streaks pulled out over the sides, the water sheeting
// off each floor's end.
export function drawUndertow(g, u, now, mix0) {
  const t = u.t - 1 + mix0;
  const live = t >= UNDER_WARN;
  const fade = live ? Math.min(1, (UNDER_WARN + UNDER_LIVE - t) / 12) : clamp01(t / 12);
  for (const pl of lowRows()) {
    const y = pl.y - 9;
    if (!live) {
      for (let x = pl.x + 14; x < pl.x + pl.w - 8; x += 34) {
        const f = Math.sign(x - 480) || 1;
        const run = (((now / 500 - (Math.abs(x - 480) / 200) * f) % 1) + 1) % 1;
        chevron(g, x, y, f, fade * (0.35 + 0.5 * run), 0.8);
      }
      continue;
    }
    g.fillStyle = WHITE;
    for (let i = 0; i < Math.ceil(pl.w / 18); i++) {
      const base = pl.x + ((i * 37) % pl.w);
      const f = Math.sign(base - 480) || 1;
      const u2 = (now / 380 + i * 0.29) % 1;
      const x = base + f * u2 * 60;
      if (x < pl.x - 2 || x > pl.x + pl.w + 2) continue;
      g.globalAlpha = fade * 0.75 * Math.sin(u2 * Math.PI);
      g.fillRect(x - 6 - f * 6, pl.y - 2 - ((i * 7) % 4), 16, 1.6);
    }
    // The wash over each end, falling.
    g.globalAlpha = fade * 0.5;
    for (const [x, f] of [
      [pl.x, -1],
      [pl.x + pl.w, 1],
    ]) {
      if ((x - 480) * f < 0) continue;
      for (let k = 0; k < 4; k++) {
        const v = (now / 300 + k / 4) % 1;
        g.fillRect(x + f * (2 + v * 10), pl.y + v * 30, 2, 6);
      }
    }
  }
  g.globalAlpha = 1;
}

// Blowholes: a ring at each hole as it's marked, tightening, spray coughing out of it; the jet when it fires, white water up the screen.
export function drawBlows(g, b, now, mix0) {
  const t = b.t - 1 + mix0;
  b.holes.forEach((i, k) => {
    const [x, y] = BLOW_HOLES[i];
    const m = jetMark(k);
    const f0 = jetFire(k);
    if (t < m) return;
    if (t < f0) {
      const u = clamp01((t - m) / (f0 - m));
      const pulse = 0.5 + 0.5 * Math.sin(now / 70);
      g.lineWidth = 4;
      g.strokeStyle = INK;
      g.globalAlpha = 0.7;
      g.beginPath();
      g.ellipse(x, y, JET_W / 2 + 10 * (1 - u), 6 + 2 * (1 - u), 0, 0, TAU);
      g.stroke();
      g.lineWidth = 2;
      g.strokeStyle = CREAM;
      g.globalAlpha = 0.6 + 0.4 * pulse;
      g.stroke();
      // Spray coughing up, higher as it comes.
      g.fillStyle = WHITE;
      for (let j = 0; j < 5; j++) {
        const v = (now / 260 + j / 5) % 1;
        g.globalAlpha = (1 - v) * (0.3 + 0.6 * u);
        g.fillRect(x - 10 + j * 5, y - v * (8 + 30 * u), 2.4, 2.4);
      }
      g.globalAlpha = 1;
      return;
    }
    const k2 = t - f0;
    if (k2 > JET_LIVE + 10) return;
    // Up fast, then it falls back as rain.
    const up = clamp01(k2 / 4);
    const out = clamp01((k2 - JET_LIVE) / 10);
    const top = mix(y, -40, up);
    const w = JET_W * (0.75 + 0.25 * Math.sin(now / 50));
    g.globalAlpha = 0.85 * (1 - out);
    g.fillStyle = '#cfe6e8';
    g.beginPath();
    g.moveTo(x - w / 2, y);
    for (let yy = y; yy > top; yy -= 16) g.lineTo(x - w / 2 + Math.sin(yy / 9 + now / 60) * 3, yy);
    g.lineTo(x - w * 0.3, top);
    g.quadraticCurveTo(x, top - 18, x + w * 0.3, top);
    for (let yy = top; yy < y; yy += 16) g.lineTo(x + w / 2 + Math.sin(yy / 8 - now / 55) * 3, yy);
    g.lineTo(x + w / 2, y);
    g.closePath();
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.stroke();
    // White streaks running up it.
    g.fillStyle = WHITE;
    for (let j = 0; j < 9; j++) {
      const v = (now / 160 + j / 9) % 1;
      const yy = mix(y, top, v);
      g.fillRect(x - w / 2 + 5 + ((j * 13) % (w - 10)), yy, 3, 14);
    }
    // Its foot: foam rings on the floor.
    g.globalAlpha = 0.8 * (1 - out);
    g.beginPath();
    g.ellipse(x, y, w * 0.7, 5, 0, 0, TAU);
    g.fill();
    g.strokeStyle = INK;
    g.stroke();
    g.globalAlpha = 1;
  });
}

// Breaker: chevrons down the causeway the way it will run and the sea heaving at its far end; then the wave, a curl of white water BREAK_H
// tall at its front with the wash flat behind it; then the wash draining off.
export function drawBreaker(g, b, now, mix0) {
  const t = b.t - 1 + mix0;
  const cw = PL().find((pl) => pl.y === BREAK_ROW);
  const x0 = cw.x;
  const x1 = cw.x + cw.w;
  const start = b.d > 0 ? x0 : x1;
  if (t < BREAK_WARN) {
    const u = clamp01(t / BREAK_WARN);
    for (let x = x0 + 20; x < x1 - 10; x += 44) {
      const cx = b.d > 0 ? x : x0 + x1 - x;
      const run = (((now / 450 - ((cx - start) * b.d) / 300) % 1) + 1) % 1;
      chevron(g, cx, BREAK_ROW - 14, b.d, (0.3 + 0.5 * u) * (0.5 + 0.5 * run));
    }
    // The sea heaving up at its end.
    g.fillStyle = '#cfe6e8';
    g.globalAlpha = 0.8;
    g.beginPath();
    g.ellipse(start - b.d * 14, BREAK_ROW + 2, 26, 6 + 22 * u + 3 * Math.sin(now / 80), 0, Math.PI, 0);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.stroke();
    g.globalAlpha = 1;
    return;
  }
  const front = breakFront(b, Math.min(t, BREAK_WARN + BREAK_RUN));
  const out = clamp01((t - BREAK_WARN - BREAK_RUN) / BREAK_AFTER);
  const lo = Math.min(start, front);
  const hi = Math.max(start, front);
  // The wash behind it, thin, draining as it goes.
  g.globalAlpha = 0.6 * (1 - out);
  g.fillStyle = '#9fd3d6';
  g.fillRect(lo, BREAK_ROW - 5 * (1 - out), hi - lo, 5 * (1 - out));
  g.fillStyle = WHITE;
  for (let x = lo; x < hi; x += 14) g.fillRect(x + ((now / 20) % 14), BREAK_ROW - 5, 6, 1.4);
  if (out > 0.99) {
    g.globalAlpha = 1;
    return;
  }
  // The curl at the front.
  const h = BREAK_H * (1 - out);
  const f = b.d;
  g.globalAlpha = 0.95 * (1 - out);
  g.beginPath();
  g.moveTo(front - f * 60, BREAK_ROW);
  g.quadraticCurveTo(front - f * 30, BREAK_ROW - h * 0.9, front - f * 4, BREAK_ROW - h);
  g.quadraticCurveTo(front + f * 14, BREAK_ROW - h * 1.05, front + f * 12, BREAK_ROW - h * 0.6);
  g.quadraticCurveTo(front + f * 4, BREAK_ROW - h * 0.7, front + f * 2, BREAK_ROW - h * 0.35);
  g.quadraticCurveTo(front + f * 10, BREAK_ROW - h * 0.1, front + f * 8, BREAK_ROW);
  g.closePath();
  g.fillStyle = '#5fa7ad';
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.8;
  g.stroke();
  // Its white lip and the spray off it.
  g.strokeStyle = WHITE;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(front - f * 26, BREAK_ROW - h * 0.85);
  g.quadraticCurveTo(front + f * 6, BREAK_ROW - h * 1.15, front + f * 11, BREAK_ROW - h * 0.62);
  g.stroke();
  g.fillStyle = WHITE;
  for (let j = 0; j < 6; j++) {
    const v = (now / 180 + j / 6) % 1;
    g.globalAlpha = (1 - v) * (1 - out);
    g.fillRect(front + f * (4 + v * 18), BREAK_ROW - h - v * 14 + j * 2, 2.4, 2.4);
  }
  g.globalAlpha = 1;
}

// Spring Tide: while the sea is out, the next crest line marked right across, dashed cream on ink; while a wave is in, the sea itself up
// to its level, flat, with a white crest that rolls.
export function drawTide(g, tx, mix0, now) {
  const t = tx.t - 1 + mix0;
  const q = tidePhase(t);
  if (q.ph === 'rise' || q.ph === 'done') return;
  const line = TIDE_LINES[q.n];
  if (q.ph === 'low') {
    const a = clamp01(q.k / 10) * (0.55 + 0.35 * Math.sin(now / 160));
    const shift = (now / 30) % 28;
    g.lineCap = 'butt';
    for (const [col, w] of [
      [INK, 5],
      [CREAM, 2.4],
    ]) {
      g.globalAlpha = a;
      g.strokeStyle = col;
      g.lineWidth = w;
      g.setLineDash([16, 12]);
      g.lineDashOffset = -shift;
      g.beginPath();
      g.moveTo(LIMIT.l, line);
      g.lineTo(LIMIT.r, line);
      g.stroke();
    }
    g.setLineDash([]);
    // Chevrons up toward it from the sea, on the open sides.
    for (const x of [60, 160, 800, 900]) chevron(g, x, mix(SEA - 10, line + 20, ((now / 700 + x / 300) % 1)), 1, a * 0.7, 0.8);
    g.globalAlpha = 1;
    return;
  }
  const level = tideLevel(t);
  if (level >= TIDE_OUT - 1) return;
  // The water, flat, from its surface down past the screen. Dec 15: in Ken's Rise's water colours, as the sea under the palace now is.
  g.globalAlpha = 0.62;
  g.fillStyle = '#4e7074';
  g.fillRect(LIMIT.l, level, LIMIT.r - LIMIT.l, H + 200 - level);
  g.globalAlpha = 0.35;
  g.fillStyle = '#2c474c';
  g.fillRect(LIMIT.l, level + 22, LIMIT.r - LIMIT.l, H + 200 - level);
  // Its crest: a rolling white line, and the low sun's glints on it.
  g.globalAlpha = 0.95;
  g.strokeStyle = INK;
  g.lineWidth = 4;
  const crest = () => {
    g.beginPath();
    for (let x = LIMIT.l; x <= LIMIT.r; x += 20) {
      const y = level + Math.sin(x / 38 + now / 140) * 3 + Math.sin(x / 13 - now / 90) * 1.2;
      x === LIMIT.l ? g.moveTo(x, y) : g.lineTo(x, y);
    }
  };
  crest();
  g.stroke();
  g.strokeStyle = WHITE;
  g.lineWidth = 2.4;
  crest();
  g.stroke();
  g.fillStyle = MOON;
  for (let i = 0; i < 6; i++) {
    g.globalAlpha = 0.5 * Math.abs(Math.sin(now / 300 + i));
    g.fillRect(470 + ((i * 17) % 30) - 10, level + 6 + i * 6, 14 - i, 1.4);
  }
  g.globalAlpha = 1;
}
