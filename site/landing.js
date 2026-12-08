// Area 4's lower landing (Nov 18, Adrian: "theres more lower ground beneath the cliff": the player thinks it's a drop, it isn't). Under the
// cable house's platform, hidden in the gorge's mist: the old freight landing the first line came up to before the station moved up.
// Drawn for standoff.js (his rifle against your pistol, cover to cover). Same world as cablehouse.js: the ledge's snow is y 0, this
// landing's is LD.Y, the platform's end CH.EDGE is over it.
//  - `landingWorld`: the world baked in one piece (the rock under the ledge carried down, the landing's rock and snow, the old winch house
//    against the face, the rail, the festoon's poles, the haul rope, the beacon's mast, a bent pine), lit by the light map.
//  - `landingCovers`: each cover a sprite of its own, drawn over the bodies (they crouch behind them): the wreck of his cable car (spot 1),
//    the gin crates (spot 2), the winch house's low wall (spot 3), the rail's buffer stop (yours).
//  - `landingLight`: the War Room's light (hotel.js `bakeWarLight`, cablehouse.js `cableLight`): one low map multiplied over the world and
//    everyone on the landing; dark under the platform, warm pools at the brazier, the wreck, the bulkhead lamp, the bulbs, the lantern,
//    the low sun from the right. `landingOver` puts it over a body's layer.
//  - live: `drawLandingLive` (the festoon's wire, the wreck's door, bullet pocks), `drawLandingLamps` after the light, untouched (bulbs,
//    bulkhead, brazier fire, the wreck's lamp, the lantern, the beacon), `drawLandingMist`, `drawLandingRays`, `drawLandingFront`.
// Every shape, colour, spot and number mine, unseen by Adrian.
import { TAU, canvas, seeded, mix, vgrad, hgrad, glow, light, line, oval, ink, INK } from './paint.js';
import { TB, TF } from './cablehouse.js';

const Y = 232;
export const LD = {
  Y,
  R: 992,
  HOUSE: [266, 352],
  // Taller and its door a man's height and more (Adrian, Nov 20: he walks in at the end; the old one came up to his chin).
  HOUSE_TOP: Y - 88,
  DOOR: [285, 315],
  DOOR_H: 62,
  BULK: [300, Y - 72],
  // Nov 22 (Adrian: taller than a ducked head, so his laser ends on them): every cover 38 high (were 28-30).
  WALL: [362, 396, 38],
  BRAZIER: 404,
  CRATES: [438, 478, 38],
  // Where Parker's rifle comes to rest after the standoff's last hit, in front of the crates (Nov 20, Adrian: farther from the Boss).
  RIFLE: 457,
  CAR: [520, 606, 38],
  POLES: [[704, 112], [950, 128]],
  // The festoon's first end: the winch house's roof corner (Nov 22, Adrian: hung off the platform it gave the landing away from above).
  HANG: [350, 148],
  STOP: [832, 866, 38],
  LAMP: [914, Y - 48],
  BEACON: [972, Y - 82],
  // His three spots (feet, crouched behind each cover's left end) and yours.
  SPOTS: [514, 430, 356],
  YOU: 872,
};
const MIST = '150,118,124';
const hsh = (i, s = 0) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
// The rock face under the ledge (cablehouse.js `ledgeAndRock`'s edge), carried down to the landing.
// (2.5D, Nov 22: the ledge's rock hangs from its near edge now, TF lower.)
export const faceX = (y) => 300 - (y - TF - 46) * 0.2 - Math.sin((y - TF) / 23) * 6;
// The landing's snow from x alone, where people stand: the middle line of its top (2.5D, Nov 22: the top runs from landTop + TB at the
// rock to landTop + TF at the lip); past R it breaks down in steps into the mist.
export function landTop(x) {
  const base = Y - 0.5 * Math.sin(x / 29) - 0.3 * Math.sin(x / 11 + 1);
  if (x <= LD.R) return base;
  const k = x - LD.R;
  return base + (k < 22 ? k * 0.5 : k < 40 ? 11 + (k - 22) * 2.2 : 50 + (k - 40) * 1.4);
}
// Bulbs on the festoon, at rest: [x, y] where each hangs. Shared by the light map and the live wire.
const sagAt = (a, b, u, sag) => [mix(a[0], b[0], u), mix(a[1], b[1], u) + Math.sin(Math.PI * u) * sag];
const SPANS = [
  [LD.HANG, LD.POLES[0], 14],
  [LD.POLES[0], LD.POLES[1], 26],
];
export const BULBS = (() => {
  const out = [];
  for (const [a, b, sag] of SPANS) {
    const n = Math.round((b[0] - a[0]) / 30);
    for (let i = 1; i < n; i++) out.push({ a, b, sag, u: i / n, dead: hsh(out.length, 3) < 0.14, flick: out.length === 5 });
  }
  return out;
})();

// ---------- Painting helpers ----------
// Rock in leaning columns broken into stacked blocks of mixed size and slant (Nov 20: full-height stripes read as posts and corrugated
// metal, docs/art-upgrade.md), the low sun on some right edges, dark joints, cracks, snow on the small shelves, frozen seeps.
// top(x): where it starts.
function rockColumns(g, x0, x1, top, bottom, seed, dark = 0) {
  let x = x0 - 30;
  let n = 0;
  while (x < x1) {
    // Nov 22 (Adrian: the square stones didn't fit): taller slabs, each column's joints sloping with its own bedding.
    const w = 20 + hsh(n, seed) * 40;
    const lean = (hsh(n, seed + 1) - 0.5) * 7;
    const sl = (hsh(n, seed + 5) - 0.5) * w * 0.3;
    let y = top(x) + hsh(n, seed + 2) * 6;
    let ox = 0;
    let b = 0;
    while (y < bottom) {
      const h = 30 + hsh(n * 7 + b, seed + 3) * 80;
      const s = 22 + Math.round(hsh(n * 7 + b, seed + 4) * 12) - dark;
      const dx = (lean * h) / 120;
      g.fillStyle = `rgb(${s},${s + 2},${s + 12})`;
      g.beginPath();
      g.moveTo(x + ox, y + sl);
      g.lineTo(x + ox + w, y - sl);
      g.lineTo(x + ox + w + dx, y + h - sl);
      g.lineTo(x + ox + dx, y + h + sl);
      g.closePath();
      g.fill();
      // A fracture: a facet turned to the sun or away.
      if (hsh(n * 7 + b, seed + 10) < 0.45) {
        const u = 0.3 + hsh(n * 7 + b, seed + 11) * 0.4;
        g.fillStyle = hsh(n * 7 + b, seed + 12) < 0.5 ? 'rgba(220,170,150,.07)' : 'rgba(0,0,10,.18)';
        g.beginPath();
        g.moveTo(x + ox + w * u, y + sl - 2 * sl * u);
        g.lineTo(x + ox + w, y - sl);
        g.lineTo(x + ox + w + dx, y + h - sl);
        g.lineTo(x + ox + dx + w * (u + 0.15), y + h + sl - 2 * sl * (u + 0.15));
        g.closePath();
        g.fill();
      }
      line(g, 'rgba(0,0,0,.45)', 0.8, [[x + ox, y + sl], [x + ox + w, y - sl]]);
      if (hsh(n * 7 + b, seed + 6) < 0.45) line(g, 'rgba(210,150,120,.26)', 1, [[x + ox + w - 0.6, y - sl + 1], [x + ox + w + dx * 0.7 - 0.6, y + h * 0.7]]);
      if (hsh(n * 7 + b, seed + 7) < 0.4) line(g, 'rgba(0,0,0,.4)', 0.7, [[x + ox + w * 0.4, y + 3], [x + ox + w * 0.45 + 2, y + h * 0.5], [x + ox + w * 0.38, y + h * 0.8]]);
      if (hsh(n * 7 + b, seed + 8) < 0.35) {
        g.fillStyle = 'rgba(222,230,244,.6)';
        g.beginPath();
        g.ellipse(x + ox + w * 0.5, y + sl * 0.2 - 0.4, w * 0.3, 1.1, 0, Math.PI, 0);
        g.fill();
      }
      y += h;
      ox += dx + (hsh(n * 7 + b, seed + 9) - 0.5) * 3;
      b++;
    }
    if (hsh(n, seed + 50) < 0.2) {
      g.fillStyle = 'rgba(170,190,220,.14)';
      g.fillRect(x + w * 0.4, top(x) + 4, 2.2, 30 + hsh(n, seed + 51) * 60);
    }
    x += w;
    n++;
  }
}
// Fieldstone (Nov 22, Adrian: the squared stones didn't fit): courses that wander, stones of every size as irregular shapes with a lit
// top facet and a dark underside, now and then one standing two courses tall, chinking stones in the gaps, dark joints, frost in some.
function rubble(g, x0, x1, y0, y1, seed, base = 46) {
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, y1 - y0);
  g.clip();
  g.fillStyle = '#121318';
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const r = seeded(seed);
  const stone = (sx, sy, w, h) => {
    const pts = [];
    const n = 7;
    for (let k = 0; k < n; k++) {
      const t = (k / n) * TAU + r() * 0.4;
      const ex = Math.cos(t) * (w / 2) * (0.82 + r() * 0.18);
      const ey = Math.sin(t) * (h / 2) * (0.8 + r() * 0.2);
      // Flatter top and bottom (they lie on their beds), rounder ends.
      pts.push([sx + ex, sy + Math.sign(ey) * Math.min(Math.abs(ey), h * 0.44)]);
    }
    const s0 = base - 12 + Math.round(r() * 24);
    const warm = Math.round(r() * 8);
    const path = () => {
      g.beginPath();
      pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
      g.closePath();
    };
    path();
    g.fillStyle = `rgb(${s0 + warm},${s0 + 1},${s0 + 9})`;
    g.fill();
    g.save();
    path();
    g.clip();
    // The underside in shade, the top facet lit by the low sun.
    g.fillStyle = 'rgba(0,0,0,.32)';
    g.fillRect(sx - w, sy + h * 0.12, w * 2, h);
    g.fillStyle = 'rgba(236,206,186,.16)';
    g.fillRect(sx - w, sy - h, w * 2, h * 0.62);
    if (r() < 0.3) oval(g, 'rgba(120,130,90,.28)', sx - w * 0.2, sy - h * 0.2, w * 0.25, h * 0.15);
    if (r() < 0.25) line(g, 'rgba(0,0,0,.4)', 0.5, [[sx - w * 0.1, sy - h * 0.4], [sx + w * 0.05, sy + h * 0.1]]);
    g.restore();
    g.strokeStyle = 'rgba(6,6,10,.7)';
    g.lineWidth = 0.6;
    path();
    g.stroke();
  };
  for (let y = y1, row = 0; y > y0 - 6; row++) {
    const h = 6 + r() * 5;
    let x = x0 - r() * 8;
    while (x < x1 + 6) {
      const tall = r() < 0.12 && y - h * 2 > y0;
      const w = 7 + r() * 13;
      const hh = tall ? h * 1.9 : h * (0.85 + r() * 0.2);
      stone(x + w / 2, y - hh / 2 + (r() - 0.5) * 1.2, w + 0.6, hh);
      // Chinking: a small flat stone wedged in the joint.
      if (r() < 0.35) stone(x + w + 0.6, y - h * (0.3 + r() * 0.4), 3 + r() * 2.5, 1.8 + r());
      x += w + 0.8;
    }
    y -= h;
  }
  // Frost in some joints.
  for (let i = 0; i < (x1 - x0) / 5; i++) oval(g, 'rgba(220,230,246,.35)', x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 0.9 + r(), 0.4);
  g.restore();
}
// Planks with grain and nail heads. dir 'h' or 'v'.
function planks(g, x0, y0, w, h, dir, seed, c = [70, 48, 30]) {
  const r = seeded(seed);
  const n = dir === 'h' ? Math.max(1, Math.round(h / 4.5)) : Math.max(1, Math.round(w / 5));
  for (let i = 0; i < n; i++) {
    const k = r() * 16 - 8;
    g.fillStyle = `rgb(${c[0] + k},${c[1] + k * 0.7},${c[2] + k * 0.5})`;
    if (dir === 'h') {
      const yy = y0 + (i * h) / n;
      g.fillRect(x0, yy, w, h / n - 0.5);
      for (let q = 0; q < 3; q++) line(g, 'rgba(20,12,6,.3)', 0.35, [[x0 + r() * w * 0.3, yy + 1 + r() * (h / n - 2)], [x0 + w * (0.5 + r() * 0.5), yy + 1 + r() * (h / n - 2)]]);
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.fillRect(x0, yy + h / n - 0.6, w, 0.6);
    } else {
      const xx = x0 + (i * w) / n;
      g.fillRect(xx, y0, w / n - 0.5, h);
      for (let q = 0; q < 3; q++) line(g, 'rgba(20,12,6,.3)', 0.35, [[xx + 1 + r() * (w / n - 2), y0 + r() * h * 0.3], [xx + 1 + r() * (w / n - 2), y0 + h * (0.5 + r() * 0.5)]]);
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.fillRect(xx + w / n - 0.6, y0, 0.6, h);
    }
  }
}
// A cap of snow along a top edge from x0 to x1 at y, mounded, its front lit; drip icicles under it if ice.
function snowCap(g, x0, x1, y, depth = 3, ice = false, seed = 1) {
  g.fillStyle = '#dfe7f2';
  g.beginPath();
  g.moveTo(x0 - 1, y + 0.6);
  const n = Math.max(2, Math.round((x1 - x0) / 5));
  for (let i = 0; i <= n; i++) {
    const x = mix(x0 - 1, x1 + 1, i / n);
    g.lineTo(x, y - depth * (0.55 + 0.45 * Math.sin((i / n) * Math.PI)) - hsh(i, seed) * 0.8);
  }
  g.lineTo(x1 + 1.5, y + 1);
  g.closePath();
  g.fill();
  line(g, 'rgba(255,255,255,.85)', 0.6, [[x0, y - depth * 0.7], [x1, y - depth * 0.7]]);
  g.fillStyle = 'rgba(120,130,170,.35)';
  g.fillRect(x0, y, x1 - x0, 0.9);
  if (!ice) return;
  for (let x = x0 + 2; x < x1 - 1; x += 3.2) {
    const h = hsh(Math.floor(x * 3), seed + 7);
    if (h < 0.45) continue;
    const len = 1.5 + (h - 0.45) * 12;
    g.fillStyle = 'rgba(210,226,244,.82)';
    g.beginPath();
    g.moveTo(x - 0.8, y + 0.6);
    g.lineTo(x, y + 0.6 + len);
    g.lineTo(x + 0.8, y + 0.6);
    g.closePath();
    g.fill();
  }
}
// Rust: streaks down from a point.
function rustRun(g, x, y, len, r) {
  g.fillStyle = 'rgba(130,60,24,.35)';
  g.fillRect(x, y, 1 + r() * 1.2, len);
  g.fillStyle = 'rgba(90,40,16,.25)';
  g.fillRect(x + 0.4, y + len * 0.3, 0.8, len * 0.7);
}

// ---------- The world ----------
const BOX = [170, 92, 920, 348];
function paintRock(g) {
  const [L, T, W, H] = BOX;
  // The ledge's rock carried down under the platform to the landing: fades in from the cable house's own over its first 60.
  g.save();
  g.beginPath();
  g.moveTo(L - 10, T);
  for (let y = T; y <= T + H; y += 8) g.lineTo(faceX(y), y);
  g.lineTo(L - 10, T + H);
  g.closePath();
  g.clip();
  rockColumns(g, L - 10, faceX(T) + 10, () => T, T + H, 11, 4);
  // Deep under the platform: the face in its shadow.
  g.fillStyle = hgrad(g, 220, 300, [[0, 'rgba(6,6,14,.35)'], [1, 'rgba(6,6,14,.6)']]);
  g.fillRect(L - 10, T, 140, H);
  g.restore();
  // The landing's rock: from the face out to the break, down into the mist.
  const fy = Y + 4;
  g.save();
  g.beginPath();
  g.moveTo(faceX(fy) - 6, fy);
  for (let x = faceX(fy); x <= LD.R + 90; x += 4) g.lineTo(x, landTop(x) + TF + 3);
  g.lineTo(LD.R + 70, T + H);
  g.lineTo(faceX(T + H) - 20, T + H);
  g.closePath();
  g.clip();
  g.fillStyle = '#141720';
  g.fillRect(L, Y - 10, W, H);
  rockColumns(g, faceX(fy) - 10, LD.R + 100, (x) => landTop(x) + TF + 5, T + H, 23);
  // The break at the right: the face steps down in blocks, lit by the sun on their tops.
  for (let k = 0; k < 4; k++) {
    const x = LD.R + 6 + k * 18;
    const y = landTop(x) + TF + 2;
    line(g, 'rgba(230,170,130,.45)', 1.4, [[x - 6, y], [x + 8, y + 1]]);
  }
  // Down into the gorge's mist.
  g.fillStyle = vgrad(g, Y + TF + 16, T + H, [[0, `rgba(${MIST},0)`], [0.35, `rgba(${MIST},.45)`], [0.75, `rgba(${MIST},.85)`], [1, `rgba(${MIST},1)`]]);
  g.fillRect(L, Y + TF + 16, W, T + H - Y - TF - 16);
  g.restore();
  // The cliff under the ledge fades in over the cable house's rock (its mist baked from 150 down): drawn over it, so blend the top.
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = vgrad(g, T, T + 60, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(L - 10, T, faceX(T) - L + 30, 60);
  g.restore();
}
// The snow on the landing, seen from above (2.5D, Nov 22): from the rock's foot (TB) to the lip (TF) along landTop, blue in the face's
// shade at the back and warmer toward the sun on the right, drifts banked against the rock in big lobes, the trodden middle, the narrow
// gauge rail running along it (two rails at their depths, sleepers across, snow drifted over them in places), his car's scrape, the
// lip curling over with icicles, the lip the brightest line. Mine.
function paintSnow(g) {
  const x0 = faceX(Y + TB) - 4;
  const x1 = LD.R + 80;
  const d = TF - TB;
  const strip = (off, step = 4) => {
    g.beginPath();
    g.moveTo(x0, landTop(x0) + TB);
    for (let x = x0; x <= x1; x += step) g.lineTo(x, landTop(x) + TB);
    for (let x = x1; x >= x0; x -= step) g.lineTo(x, landTop(x) + off(x));
    g.closePath();
  };
  // The body: back to front, each band its own tone.
  const bands = [[0, '#7c88a6'], [0.2, '#a2aec8'], [0.5, '#bcc8dc'], [0.8, '#cbd6e8'], [1, '#d8e2f0']];
  for (let i = bands.length - 1; i >= 0; i--) {
    g.fillStyle = bands[i][1];
    strip(() => TB + d * Math.max(0.04, bands[i][0]) + (i === bands.length - 1 ? 0.6 : 0));
    g.fill();
  }
  // The sun from the right lays a warm wash over the top's far end, the platform's shadow a cool band where it hangs over.
  g.fillStyle = hgrad(g, 560, 1000, [[0, 'rgba(255,190,150,0)'], [1, 'rgba(255,190,150,.16)']]);
  strip(() => TF);
  g.fill();
  // Drifts against the rock and the house's wall: long lobes at the back, lit on top, a blue shadow in front.
  for (const [cx, w, h] of [[faceX(Y) + 10, 26, 6], [370, 16, 3], [640, 44, 4], [780, 38, 5], [905, 26, 4], [985, 20, 4]]) {
    const y = landTop(cx) + TB + 2.5;
    oval(g, 'rgba(70,82,124,.28)', cx - 2, y + 1.6, w, 2.4);
    g.fillStyle = '#d6dfee';
    g.beginPath();
    g.ellipse(cx, y, w, h, 0, Math.PI, 0);
    g.ellipse(cx, y, w, 1.6, 0, 0, Math.PI);
    g.fill();
    line(g, 'rgba(255,255,255,.75)', 0.5, [[cx - w * 0.6, y - h * 0.75], [cx + w * 0.5, y - h * 0.8]]);
  }
  // The trodden middle, in patches; prints.
  for (let i = Math.floor(x0 / 21); i < x1 / 21; i++) {
    if (hsh(i, 110) < 0.45) continue;
    const x = i * 21 + hsh(i, 111) * 8;
    oval(g, 'rgba(96,108,140,.18)', x, landTop(x) + (hsh(i, 112) - 0.5) * 4, 8 + hsh(i, 113) * 10, 2);
  }
  for (let i = Math.floor(x0 / 10); i < x1 / 10; i++) {
    if (hsh(i, 120) < 0.6) continue;
    const x = i * 10 + hsh(i, 121) * 4;
    const y = landTop(x) + (i % 2 ? -5 : 5) + (hsh(i, 122) - 0.5);
    oval(g, 'rgba(70,82,116,.38)', x, y, 2.2, 0.7);
  }
  // Sparkle.
  for (let i = Math.floor(x0 / 6); i < x1 / 6; i++) {
    if (hsh(i, 61) > 0.3) continue;
    g.fillStyle = 'rgba(255,255,255,.85)';
    g.fillRect(i * 6 + hsh(i, 62) * 5, landTop(i * 6) + TB + 1 + hsh(i, 63) * (d - 2), 0.6, 0.45);
  }
  // The rail: two rails along the top at z +3.5 and -3.5, sleepers across them, from the house's door to the buffer stop.
  const r0 = LD.DOOR[1] + 6;
  const r1 = LD.STOP[1] + 4;
  const zb = -2.6;
  const zf = 2.6;
  for (let x = r0; x < r1; x += 9) {
    // About a third lie under the snow.
    if (hsh(x, 140) < 0.32) continue;
    const y = landTop(x);
    g.fillStyle = 'rgba(70,52,40,.75)';
    g.beginPath();
    g.moveTo(x, y + zb - 1.6);
    g.lineTo(x + 3.4, y + zb - 1.6);
    g.lineTo(x + 3.7, y + zf + 1.8);
    g.lineTo(x - 0.3, y + zf + 1.8);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,220,180,.14)';
    g.fillRect(x, y + zb - 1.6, 3.4, 0.5);
  }
  for (const [dy, c] of [[zb, '#34343c'], [zf, '#3a3a44']]) {
    g.strokeStyle = '#141418';
    g.lineWidth = 1.5;
    g.beginPath();
    for (let x = r0; x <= r1; x += 4) (x === r0 ? g.moveTo : g.lineTo).call(g, x, landTop(x) + dy + 0.5);
    g.stroke();
    g.strokeStyle = c;
    g.lineWidth = 0.9;
    g.stroke();
    g.strokeStyle = 'rgba(255,220,190,.5)';
    g.lineWidth = 0.35;
    g.beginPath();
    for (let x = r0; x <= r1; x += 4) (x === r0 ? g.moveTo : g.lineTo).call(g, x, landTop(x) + dy);
    g.stroke();
  }
  // Snow drifted over the rail in places.
  for (let x = r0 + 20; x < r1; x += 47 + hsh(x, 5) * 40) {
    g.fillStyle = '#d2dcec';
    g.beginPath();
    g.ellipse(x, landTop(x) + 0.5, 7 + hsh(x, 6) * 8, 4.6, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.6)';
    g.fillRect(x - 5, landTop(x) - 3.2, 9, 0.5);
  }
  // A scrape where his car came down: a long furrow left of the wreck, clods thrown up.
  g.fillStyle = 'rgba(70,74,100,.42)';
  g.beginPath();
  g.ellipse(LD.CAR[0] + 30, landTop(LD.CAR[0]) + 3, 46, 3.4, -0.03, 0, TAU);
  g.fill();
  const r = seeded(831);
  for (let i = 0; i < 14; i++) oval(g, '#e6edf6', LD.CAR[0] + 70 + r() * 60, landTop(LD.CAR[0] + 80) + (r() - 0.5) * 12, 1.4 + r() * 2, 1 + r());
  // The back in the face's shade.
  g.fillStyle = 'rgba(30,36,64,.3)';
  strip(() => TB + 4);
  g.fill();
  // The lip: rounds over in lobes, shaded under, its top the brightest line, icicles under it.
  g.fillStyle = '#c0cce0';
  g.beginPath();
  g.moveTo(x0, landTop(x0) + TF - 1);
  for (let x = x0; x <= x1; x += 4) g.lineTo(x, landTop(x) + TF + 2 + 2.2 * Math.max(0, Math.sin(x / 8.5)) + 1.4 * hsh(Math.floor(x / 4), 9));
  for (let x = x1; x >= x0; x -= 4) g.lineTo(x, landTop(x) + TF - 1);
  g.closePath();
  g.fill();
  g.fillStyle = vgrad(g, Y + TF, Y + TF + 5, [[0, 'rgba(110,126,170,0)'], [1, 'rgba(100,116,164,.6)']]);
  g.fill();
  g.strokeStyle = '#f6f9fd';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let x = x0; x <= x1; x += 3) (x === x0 ? g.moveTo : g.lineTo).call(g, x, landTop(x) + TF - 0.5);
  g.stroke();
  for (let i = Math.floor(x0 / 5); i < x1 / 5; i++) {
    const h = hsh(i, 70);
    // In clusters where it drips, not a row of teeth.
    if (h < 0.5 || Math.sin(i * 0.31) + Math.sin(i * 0.11 + 2) < 0.5) continue;
    const ix = i * 5 + hsh(i, 71) * 3;
    const top = landTop(ix) + TF + 2.4;
    const len = 2 + (h - 0.5) * 22;
    g.fillStyle = 'rgba(200,218,240,.8)';
    g.beginPath();
    g.moveTo(ix - 1.1, top);
    g.lineTo(ix, top + len);
    g.lineTo(ix + 1.1, top);
    g.closePath();
    g.fill();
  }
}
// Snow banked over a foot from a to b (the house's wall), so it stands in the snow, not on it.
function footDrift(g, a, b, seed) {
  g.fillStyle = '#ccd6e8';
  g.beginPath();
  g.moveTo(a, Y + 1.5);
  for (let x = a; x <= b; x += 4) g.lineTo(x, Y - 2 - 2.5 * Math.sin(((x - a) / (b - a)) * Math.PI) - hsh(Math.floor(x), seed) * 1.2);
  g.lineTo(b, Y + 1.5);
  g.closePath();
  g.fill();
  line(g, 'rgba(255,255,255,.7)', 0.5, [[a + 3, Y - 3], [b - 3, Y - 3.5]]);
}
// The old winch house: rubble walls against the face, a lean-to of rusted tin from the rock down to the front, its plank door shut on a
// warm dark inside, a boarded window, the sheave wheel the old line ran over, the sign, a fuel can, a coil of rope on a peg.
function paintHouse(g) {
  const [h0, h1] = LD.HOUSE;
  const top = LD.HOUSE_TOP;
  const r = seeded(4410);
  // Its back against the rock: a dark recess.
  g.fillStyle = '#07080d';
  g.fillRect(h0 - 4, top - 18, 14, Y - top + 18);
  rubble(g, h0, h1, top + 4, Y + 1, 77, 44);
  // Dressed quoins up the right corner.
  for (let y = Y, i = 0; y > top + 6; y -= 9, i++) {
    const w = i % 2 ? 7 : 11;
    ink(g, '#4a4a54', () => g.rect(h1 - w, y - 8.5, w, 8.5), 0.5);
    g.fillStyle = 'rgba(240,200,170,.16)';
    g.fillRect(h1 - w + 0.5, y - 8.2, w - 1, 0.8);
  }
  // The roof: tin sheets from high on the rock down to the front eave, rust, a timber fascia, snow, icicles.
  const ry0 = top - 16;
  const ry1 = top + 4;
  g.fillStyle = '#2a2622';
  g.beginPath();
  g.moveTo(h0 - 8, ry0);
  g.lineTo(h1 + 8, ry1);
  g.lineTo(h1 + 8, ry1 + 4);
  g.lineTo(h0 - 8, ry0 + 4);
  g.closePath();
  g.fill();
  for (let x = h0 - 6; x < h1 + 8; x += 3.2) {
    const u = (x - h0 + 8) / (h1 - h0 + 16);
    const y = mix(ry0, ry1, u);
    line(g, 'rgba(0,0,0,.4)', 0.5, [[x, y + 0.3], [x, y + 3.7]]);
    if (r() < 0.3) rustRun(g, x - 0.5, y + 0.4, 3.2, r);
  }
  ink(g, '#3a2a1c', () => g.rect(h0 - 8, ry1 + 3.6, h1 - h0 + 16, 2.4), 0.4);
  g.fillStyle = '#dfe7f2';
  g.beginPath();
  g.moveTo(h0 - 10, ry0 + 0.5);
  for (let x = h0 - 10; x <= h1 + 10; x += 4) g.lineTo(x, mix(ry0, ry1, (x - h0 + 10) / (h1 - h0 + 20)) - 4.5 - Math.sin(x / 7) * 0.8 - hsh(x, 3));
  g.lineTo(h1 + 11, ry1 + 0.5);
  g.closePath();
  g.fill();
  for (let x = h1 - 4; x < h1 + 8; x += 2.3) {
    if (hsh(x, 8) < 0.4) continue;
    const y = ry1 + 6;
    const len = 3 + hsh(x, 9) * 9;
    g.fillStyle = 'rgba(206,222,242,.85)';
    g.beginPath();
    g.moveTo(x - 1, y);
    g.lineTo(x, y + len);
    g.lineTo(x + 1, y);
    g.closePath();
    g.fill();
  }
  // The doorway: a timber frame and the door shut in it (Nov 22, Adrian: shut; you kick it in at the raid's end, raid.js KICK): planks,
  // a Z brace, strap hinges on the left, a ring latch, a line of the lamp's warmth under it.
  const [d0, d1] = LD.DOOR;
  const dt = Y - LD.DOOR_H;
  ink(g, '#2a1c12', () => g.rect(d0 - 3, dt - 3, d1 - d0 + 6, Y - dt + 3), 0.6);
  planks(g, d0, dt, d1 - d0, Y - dt, 'v', 91, [62, 42, 26]);
  const dw = d1 - d0;
  line(g, '#3a2614', 3, [[d0 + 2, dt + 9], [d1 - 2, dt + 9]]);
  line(g, '#3a2614', 3, [[d0 + 2, Y - 9], [d1 - 2, Y - 9]]);
  line(g, '#3a2614', 3, [[d0 + 3, Y - 10], [d1 - 3, dt + 10]]);
  line(g, '#1a1008', 0.6, [[d0 + 2, dt + 7.5], [d1 - 2, dt + 7.5]]);
  line(g, '#1a1008', 0.6, [[d0 + 2, Y - 10.5], [d1 - 2, Y - 10.5]]);
  for (const hy of [dt + 9, Y - 9]) {
    line(g, '#16161a', 1.6, [[d0 - 1, hy], [d0 + dw * 0.55, hy]]);
    for (const nx of [d0 + 2, d0 + dw * 0.3, d0 + dw * 0.5]) oval(g, '#2c2c30', nx, hy, 0.5, 0.5);
  }
  g.strokeStyle = '#16161a';
  g.lineWidth = 0.8;
  g.beginPath();
  g.arc(d1 - 5, Y - LD.DOOR_H * 0.48, 2, 0, TAU);
  g.stroke();
  g.fillStyle = 'rgba(255,176,96,.55)';
  g.fillRect(d0 + 1, Y - 1.2, dw - 2, 1.2);
  // The sign over the door: LOWER LANDING, faded on a green board with a gold edge.
  ink(g, '#16241c', () => g.rect(d0 - 4, dt - 13, d1 - d0 + 26, 8), 0.6);
  g.strokeStyle = 'rgba(168,132,58,.8)';
  g.lineWidth = 0.4;
  g.strokeRect(d0 - 3.2, dt - 12.2, d1 - d0 + 24.4, 6.4);
  g.fillStyle = 'rgba(232,220,184,.75)';
  g.font = '600 3.4px Sora, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('LOWER LANDING', (d0 + d1) / 2 + 11, dt - 8.8);
  // The bulkhead lamp's bracket (the lamp is live).
  const [bx, by] = LD.BULK;
  line(g, '#0e0e12', 1.2, [[bx, by - 7], [bx, by - 11], [bx - 6, by - 11]]);
  // A boarded window with light through its slits.
  const wx = 324;
  const wy = Y - 50;
  g.fillStyle = '#ffb860';
  g.fillRect(wx, wy, 16, 13);
  glow(g, '255,170,90', wx + 8, wy + 6, 14, 0.35);
  for (const [yy, a] of [[wy + 0.5, 0.1], [wy + 4.6, -0.08], [wy + 8.8, 0.06]]) {
    g.save();
    g.translate(wx + 8, yy + 1.8);
    g.rotate(a);
    planks(g, -10, -1.9, 20, 3.8, 'h', Math.floor(yy * 7), [66, 46, 28]);
    oval(g, '#1a1a1e', -8, 0, 0.6, 0.6);
    oval(g, '#1a1a1e', 8, 0, 0.6, 0.6);
    g.restore();
  }
  ink(g, null, () => g.rect(wx - 1, wy - 1, 18, 15), 0.7);
  snowCap(g, wx - 2, wx + 18, wy - 1.2, 1.6, true, 3);
  // The sheave the old line ran over, on an iron frame against the corner, its rim rusted, a cable off it into the snow.
  const sx = h1 - 4;
  const sy = top + 2;
  line(g, '#141418', 3, [[sx - 6, Y - 22], [sx, sy]]);
  line(g, '#141418', 3, [[sx + 9, Y - 22], [sx, sy]]);
  g.lineWidth = 3.6;
  g.strokeStyle = '#0d0d10';
  g.beginPath();
  g.arc(sx, sy, 13, 0, TAU);
  g.stroke();
  g.lineWidth = 2.2;
  g.strokeStyle = '#4a2c1a';
  g.stroke();
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + 0.4;
    line(g, '#1e1c1e', 1.3, [[sx, sy], [sx + Math.cos(a) * 12, sy + Math.sin(a) * 12]]);
  }
  oval(g, '#0d0d10', sx, sy, 3, 3);
  oval(g, '#8a6a32', sx, sy, 1.8, 1.8);
  line(g, 'rgba(240,170,120,.4)', 0.7, [[sx + 6, sy - 11], [sx + 12, sy - 5]]);
  g.strokeStyle = '#0d0d10';
  g.lineWidth = 1.3;
  g.beginPath();
  g.moveTo(sx + 13, sy);
  g.quadraticCurveTo(sx + 18, Y - 8, sx + 30, Y - 1);
  g.stroke();
  snowCap(g, sx - 12, sx + 12, sy - 13, 1.6, false, 5);
  // A rope coil on a peg, a fuel can, a shovel stood in the drift.
  g.strokeStyle = '#6a5636';
  g.lineWidth = 0.9;
  for (let k = 0; k < 4; k++) {
    g.beginPath();
    g.ellipse(h0 + 13, Y - 30 + k * 0.6, 4.2, 6 - k * 0.3, 0.1, 0, TAU);
    g.stroke();
  }
  ink(g, '#5a1e16', () => g.roundRect(h0 + 6, Y - 9, 7, 9, 1), 0.5);
  line(g, '#c9a24a', 0.5, [[h0 + 7, Y - 6], [h0 + 12, Y - 6]]);
  line(g, '#3a2a1c', 1.2, [[d1 + 12, Y], [d1 + 7, Y - 30]]);
  ink(g, '#22262e', () => g.rect(d1 + 9, Y - 7, 6, 7), 0.5);
  // Frost along the wall's foot.
  g.fillStyle = 'rgba(214,224,240,.6)';
  g.fillRect(h0, Y - 2, h1 - h0, 2);
}
// The brazier: an oil drum cut down, rusted through in patches, punched with a few ragged holes that glow from the coals in it, a lip
// round its top, on two bricks, split logs stacked by it; the fire and its glow are live (Nov 20: it read as a box of lights).
function paintBrazier(g) {
  const x = LD.BRAZIER;
  const r = seeded(5150);
  const top = Y - 24;
  const bot = Y - 3.6;
  // Nov 20 (Adrian: it didn't look like the rest of the game): the game's way, a thick ink edge, flat cel bands for the round of it, raised
  // hoops, punched holes with an ink rim, on two red bricks.
  for (const dx of [-7.8, 2.2]) {
    ink(g, '#7a3a26', () => g.roundRect(x + dx, Y - 3.8, 5.6, 3.8, 0.8), 0.8);
    line(g, 'rgba(255,190,150,.35)', 0.5, [[x + dx + 0.9, Y - 3], [x + dx + 4.7, Y - 3]]);
  }
  // Nov 22 (Adrian: it read as a chest of drawers): wider and round, its open top seen from above, hoops that curve round it, the
  // round's cel bands, holes punched where they fell, rust run down from them, the bottom's curve.
  const R = 10.5;
  const ry = 2.6;
  const drum = () => {
    g.moveTo(x - R, top);
    g.lineTo(x - R + 0.6, bot - ry * 0.6);
    g.ellipse(x, bot - ry * 0.6, R - 0.6, ry, 0, Math.PI, 0, true);
    g.lineTo(x + R, top);
    g.ellipse(x, top, R, ry, 0, 0, Math.PI, true);
    g.closePath();
  };
  g.save();
  g.beginPath();
  drum();
  g.clip();
  g.fillStyle = '#5e3620';
  g.fillRect(x - R, top - ry, R * 2, bot - top + ry * 2);
  // Cel bands for the round: shade on both flanks, the sun's band right of centre.
  g.fillStyle = '#3a2214';
  g.fillRect(x - R, top - ry, R * 0.42, bot - top + ry * 2);
  g.fillStyle = '#26160c';
  g.fillRect(x + R * 0.66, top - ry, R * 0.4, bot - top + ry * 2);
  g.fillStyle = '#7e4c2a';
  g.fillRect(x + R * 0.12, top - ry, R * 0.26, bot - top + ry * 2);
  for (let k = 0; k < 6; k++) {
    const rx = x - 7 + r() * 14;
    const ryy = top + 4 + r() * 10;
    g.fillStyle = 'rgba(140,66,26,.5)';
    g.fillRect(rx, ryy, 0.9 + r(), 4 + r() * 8);
  }
  g.fillStyle = 'rgba(14,8,4,.7)';
  g.fillRect(x - R, top - ry, R * 2, 3.4);
  // Hoops curving round the drum.
  for (const yy of [top + 6, top + 14]) {
    g.strokeStyle = '#2e1a0e';
    g.lineWidth = 1.8;
    g.beginPath();
    g.ellipse(x, yy, R, ry * 0.9, 0, 0, Math.PI);
    g.stroke();
    g.strokeStyle = 'rgba(255,190,130,.4)';
    g.lineWidth = 0.45;
    g.beginPath();
    g.ellipse(x, yy - 0.6, R - 0.4, ry * 0.9, 0, 0.35, 1.25);
    g.stroke();
  }
  g.restore();
  ink(g, null, drum, 1.2);
  // Holes punched where the iron gave, glowing from the coals.
  for (const [hx, hy, s2] of [[-5.6, 9.5, 1.1], [3.4, 3.8, 0.9], [6.6, 10.8, 0.8], [-1.2, 11.2, 1.25], [1.6, 18.6, 0.85]]) {
    ink(g, '#ff8a2a', () => g.ellipse(x + hx, top + hy, s2 * (1 - Math.abs(hx) / 14), s2, 0, 0, TAU), 0.5);
    oval(g, '#ffe6a0', x + hx - 0.2, top + hy - 0.2, s2 * 0.4, s2 * 0.4);
  }
  // The opening, seen from above: its rim, the coals lying in it (the front lip goes over the flames, drawBrazierFire).
  ink(g, '#3a2214', () => g.ellipse(x, top, R, ry, 0, 0, TAU), 1);
  oval(g, '#1a0804', x, top + 0.2, R - 1.6, ry - 0.9);
  for (const [cx, cs] of [[-5, 1], [-2, 1.2], [1.4, 1], [4.4, 0.9], [-0.4, 0.7]]) oval(g, '#ff7a24', x + cx, top + 0.4, cs, cs * 0.5);
  // Split logs stacked by it, their cut ends pale.
  for (const [lx, ly, a, len] of [[x + 15, Y - 2.4, 0.06, 14], [x + 19, Y - 6.6, -0.08, 12], [x + 13, Y - 6.4, 0.1, 10], [x - 17, Y - 2.4, -0.05, 13]]) {
    g.save();
    g.translate(lx, ly);
    g.rotate(a);
    ink(g, '#5a3e26', () => g.roundRect(-len / 2, -2.2, len, 4.4, 2), 0.8);
    line(g, 'rgba(0,0,0,.35)', 0.35, [[-len / 2 + 1, -0.4], [len / 2 - 2, 0.3]]);
    oval(g, '#9a7650', len / 2 - 0.4, 0, 1.5, 2);
    oval(g, '#6a4e32', len / 2 - 0.4, 0, 0.7, 1);
    g.restore();
  }
}
// The festoon's poles: timber with a crossarm, insulators, a cleat, a junction box on the near one, a guy wire.
function paintPoles(g) {
  for (const [i, [px, top]] of LD.POLES.entries()) {
    const base = landTop(px);
    line(g, '#0f0c0a', 4.4, [[px, base], [px + 1, top]]);
    line(g, '#3a2a1c', 3, [[px, base], [px + 1, top]]);
    line(g, 'rgba(240,180,140,.3)', 0.7, [[px + 1.2, base], [px + 2, top]]);
    for (let y = top + 10; y < base; y += 9) line(g, 'rgba(0,0,0,.4)', 0.4, [[px - 1, y], [px + 2, y + 0.5]]);
    ink(g, '#3a2a1c', () => g.rect(px - 10, top + 5, 21, 2.6), 0.6);
    for (const dx of [-8, 8]) {
      line(g, '#0f0c0a', 0.8, [[px + dx, top + 5], [px + dx, top + 2]]);
      oval(g, '#cfd2da', px + dx, top + 1.6, 1.3, 1.6);
    }
    snowCap(g, px - 11, px + 12, top + 5, 1.4, true, 9 + i);
    g.fillStyle = '#dfe7f2';
    g.beginPath();
    g.ellipse(px + 1, top, 2.4, 1.6, 0, Math.PI, 0);
    g.fill();
    if (i === 0) {
      ink(g, '#2a2e34', () => g.rect(px + 2, top + 36, 9, 12), 0.6);
      line(g, '#0d0d10', 0.8, [[px + 6.5, top + 48], [px + 6.5, base - 2], [px + 14, base - 1]]);
      oval(g, '#c9a24a', px + 6.5, top + 42, 0.9, 0.9);
    }
    // A guy wire down to a stake in the drift.
    line(g, 'rgba(14,14,18,.85)', 0.5, [[px + 1, top + 14], [px + (i ? 34 : -30), landTop(px + (i ? 34 : -30)) - 0.5]]);
  }
}
// The haul rope off the wreck's grip, lying in loose loops along the snow to the right, half buried.
function paintHaulRope(g) {
  const r = seeded(2207);
  g.strokeStyle = '#0e0e12';
  g.lineWidth = 1.6;
  g.beginPath();
  let x = LD.CAR[1] + 18;
  let y = landTop(x) - 22;
  g.moveTo(x, y);
  g.quadraticCurveTo(x + 10, landTop(x + 10) - 4, x + 18, landTop(x + 18) - 0.8);
  x += 18;
  while (x < 790) {
    const nx = x + 18 + r() * 22;
    const lift = r() < 0.35 ? 4 + r() * 5 : 0.4;
    g.quadraticCurveTo((x + nx) / 2, landTop((x + nx) / 2) - lift, nx, landTop(nx) - 0.6);
    x = nx;
  }
  g.stroke();
  g.strokeStyle = 'rgba(220,170,140,.3)';
  g.lineWidth = 0.4;
  g.stroke();
  // Frayed end.
  for (let k = -1; k <= 1; k++) line(g, '#1a1a1e', 0.5, [[x, landTop(x) - 0.6], [x + 3 + k, landTop(x) - 1.2 + k]]);
}
// The middle: a stone bollard with a broken chain, the rail's switch lever with its target disc, dead grass through the snow, a bent sign
// post, spent oil cans.
function paintField(g) {
  const bx = 664;
  const by = landTop(bx);
  ink(g, '#3a3c46', () => (g.moveTo(bx - 5, by), g.lineTo(bx - 4, by - 13), g.quadraticCurveTo(bx, by - 17, bx + 4, by - 13), g.lineTo(bx + 5, by), g.closePath()), 0.7);
  line(g, 'rgba(240,190,160,.3)', 0.7, [[bx + 3, by - 12], [bx + 4, by - 1]]);
  g.strokeStyle = '#1a1a1e';
  g.lineWidth = 0.9;
  g.setLineDash([1.6, 0.9]);
  g.beginPath();
  g.moveTo(bx + 4, by - 9);
  g.quadraticCurveTo(bx + 10, by - 1, bx + 18, by - 0.5);
  g.stroke();
  g.setLineDash([]);
  snowCap(g, bx - 4, bx + 4, by - 15, 1.6, false, 13);
  // The switch lever.
  const sx = 748;
  const sy = landTop(sx);
  ink(g, '#1e2027', () => g.rect(sx - 5, sy - 4, 10, 4), 0.6);
  line(g, '#0d0d10', 1.3, [[sx, sy - 3], [sx - 4, sy - 22]]);
  oval(g, '#0d0d10', sx - 4, sy - 22, 1.5, 1.5);
  line(g, '#0d0d10', 0.9, [[sx + 1, sy - 4], [sx + 1, sy - 16]]);
  ink(g, '#b02a1e', () => g.arc(sx + 1, sy - 19, 3.6, 0, TAU), 0.6);
  line(g, '#e9dcb8', 1.2, [[sx - 2.2, sy - 19], [sx + 4.2, sy - 19]]);
  // Dead grass and reeds through the drifts.
  const r = seeded(3301);
  for (let i = 0; i < 70; i++) {
    const x = 380 + r() * 600;
    if (x > LD.CAR[0] - 6 && x < LD.CAR[1] + 4) continue;
    const y = landTop(x) + 0.5;
    const h = 3 + r() * 7;
    const lean = (r() - 0.3) * 4;
    line(g, `rgba(${110 + Math.floor(r() * 50)},${90 + Math.floor(r() * 30)},${60 + Math.floor(r() * 20)},.8)`, 0.45, [[x, y], [x + lean * 0.5, y - h * 0.6], [x + lean, y - h]]);
  }
  // A bent sign post near the break, its board gone but for a corner.
  const px = 1004;
  line(g, '#1a1a1e', 1.2, [[px, landTop(px)], [px + 3, landTop(px) - 26], [px + 9, landTop(px) - 31]]);
  ink(g, '#5a1e16', () => (g.moveTo(px + 7, landTop(px) - 34), g.lineTo(px + 15, landTop(px) - 33), g.lineTo(px + 12, landTop(px) - 28), g.closePath()), 0.5);
  // Oil cans in the snow by the field's middle.
  for (const [cx, a] of [[690, 0.2], [726, -1.4]]) {
    g.save();
    g.translate(cx, landTop(cx) - 2);
    g.rotate(a);
    ink(g, '#2a3a2e', () => g.roundRect(-2.5, -3.5, 5, 7, 0.8), 0.4);
    g.restore();
  }
}
// The beacon's mast at the break: a steel lattice, its lamp cage (the red light is live), a guy wire; a pine bent out over the drop.
function paintMast(g) {
  const [mx, my] = LD.BEACON;
  const base = landTop(mx);
  for (const dx of [-3, 3]) line(g, '#121216', 1.1, [[mx + dx * 1.6, base], [mx + dx * 0.5, my + 6]]);
  for (let y = base - 6; y > my + 8; y -= 7) {
    const k = (base - y) / (base - my);
    const w = mix(4.8, 1.6, k);
    line(g, '#121216', 0.5, [[mx - w, y], [mx + w, y - 7]]);
    line(g, '#121216', 0.5, [[mx + w, y], [mx - w, y - 7]]);
  }
  ink(g, '#1a1a1e', () => g.rect(mx - 3, my + 1, 6, 6), 0.5);
  line(g, 'rgba(14,14,18,.8)', 0.5, [[mx, my + 10], [mx - 40, landTop(mx - 40) - 0.5]]);
  // The lamp post by your stop: iron, a hook arm; the lantern is live.
  const [lx, ly] = LD.LAMP;
  const lb = landTop(lx);
  line(g, '#0e0e12', 2.4, [[lx - 6, lb], [lx - 6, ly - 10], [lx, ly - 10]]);
  line(g, 'rgba(240,180,140,.3)', 0.5, [[lx - 5.2, lb], [lx - 5.2, ly - 9]]);
  line(g, '#0e0e12', 0.8, [[lx - 6, ly - 4], [lx - 1, ly - 10]]);
  // The pine bent out over the drop.
  const pxx = 1032;
  const pyy = landTop(pxx) + 2;
  const r = seeded(7781);
  const trunk = [[pxx, pyy], [pxx + 8, pyy - 16], [pxx + 22, pyy - 30], [pxx + 40, pyy - 38]];
  line(g, '#0c0a0a', 3.2, trunk);
  line(g, '#2a1e16', 1.8, trunk);
  for (let k = 0; k < 11; k++) {
    const u = k / 10;
    const tx = mix(pxx + 4, pxx + 42, u);
    const ty = mix(pyy - 10, pyy - 39, u) + Math.sin(u * 3) * 3;
    const len = 18 * (1 - u * 0.6) * (0.7 + r() * 0.5);
    g.fillStyle = '#0d1418';
    g.beginPath();
    g.moveTo(tx - len * 0.5, ty + 3);
    g.lineTo(tx + len * 0.3, ty - 4);
    g.lineTo(tx + len * 0.7, ty + 3);
    g.closePath();
    g.fill();
    line(g, 'rgba(224,232,244,.7)', 1, [[tx - len * 0.4, ty + 0.5], [tx + len * 0.25, ty - 3.5]]);
  }
}

let world = null;
export function landingWorld(px) {
  const k = Math.min(px, 2.2);
  if (world?.k === k) return world;
  const c = canvas(BOX[2] * k, BOX[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-BOX[0], -BOX[1]);
  paintRock(g);
  // 2.5D: the top first, then what stands on its middle line (the house, the poles), each stood in a drift.
  paintSnow(g);
  paintHouse(g);
  footDrift(g, LD.HOUSE[0] - 8, LD.DOOR[0] - 2, 3);
  footDrift(g, LD.DOOR[1] + 2, LD.HOUSE[1] + 6, 4);
  paintPoles(g);
  paintBrazier(g);
  paintHaulRope(g);
  paintField(g);
  paintMast(g);
  lit(c, g, k, BOX);
  return (world = { k, c });
}
export function drawLandingWorld(g, px) {
  g.drawImage(landingWorld(px).c, BOX[0], BOX[1], BOX[2], BOX[3]);
}
// The light map multiplied over a baked piece, its own shape kept.
function lit(c, g, k, box) {
  const keep = canvas(c.width, c.height);
  keep.getContext('2d').drawImage(c, 0, 0);
  g.setTransform(k, 0, 0, k, -box[0] * k, -box[1] * k);
  landingOver(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(keep, 0, 0);
  g.globalCompositeOperation = 'source-over';
}

// ---------- The covers, each on its own sprite (drawn over the bodies) ----------
// The wreck of his car: the cabin down on its side, roof to the right, its lacquer green-black with a gold line and the crown, the
// windows smashed, the door torn half off, the hanger arm bent up out of its roof with the grip's two wheels, snow drifted on it.
function paintCar(g) {
  const [c0, c1] = LD.CAR;
  const base = Y + 1;
  const r = seeded(6060);
  // Glass in the snow round it.
  for (let i = 0; i < 26; i++) {
    const gx = c0 - 14 + r() * (c1 - c0 + 40);
    g.fillStyle = r() < 0.5 ? 'rgba(220,236,250,.75)' : 'rgba(150,180,210,.6)';
    g.fillRect(gx, landTop(gx) - 0.6 - r() * 1.2, 0.9 + r(), 0.5);
  }
  g.save();
  g.translate((c0 + c1) / 2, base);
  g.rotate(-0.06);
  const W = c1 - c0;
  const H = LD.CAR[2];
  // The body: floor (left, now upright) to roof (right).
  ink(g, '#18221d', () => g.roundRect(-W / 2, -H, W, H, [3, 7, 7, 3]), 1.1);
  g.fillStyle = vgrad(g, -H, 0, [[0, 'rgba(120,150,130,.25)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
  g.beginPath();
  g.roundRect(-W / 2, -H, W, H, [3, 7, 7, 3]);
  g.fill();
  // Dents: dark creases across the panels.
  for (const [x, y, a] of [[-12, -22, 0.6], [14, -8, -0.5], [26, -24, 0.3]]) {
    line(g, 'rgba(0,0,0,.45)', 0.8, [[x - 5 * Math.cos(a), y - 5 * Math.sin(a)], [x + 5 * Math.cos(a), y + 5 * Math.sin(a)]]);
    line(g, 'rgba(180,210,190,.2)', 0.5, [[x - 5 * Math.cos(a), y - 5 * Math.sin(a) - 0.8], [x + 5 * Math.cos(a), y + 5 * Math.sin(a) - 0.8]]);
  }
  // Gold pinstripe all round, broken where it's crumpled.
  g.strokeStyle = '#a8843a';
  g.lineWidth = 0.6;
  g.setLineDash([14, 1.2, 22, 2, 30, 1]);
  g.beginPath();
  g.roundRect(-W / 2 + 2.2, -H + 2.2, W - 4.4, H - 4.4, [2, 5, 5, 2]);
  g.stroke();
  g.setLineDash([]);
  // The windows (along it now): smashed, dark inside, a velvet seat back showing through one, shards in the frames.
  for (const [wx0, wx1] of [[-W / 2 + 7, -W / 2 + 25], [-W / 2 + 29, -W / 2 + 47], [-W / 2 + 51, -W / 2 + 69]]) {
    g.fillStyle = '#05070a';
    g.beginPath();
    g.roundRect(wx0, -H + 6, wx1 - wx0, 13, 1.5);
    g.fill();
    ink(g, null, () => g.roundRect(wx0, -H + 6, wx1 - wx0, 13, 1.5), 0.7);
    // What's left of the glass: a sliver in a corner, a crack line, the frame's lit edge.
    g.fillStyle = 'rgba(190,212,236,.3)';
    const cx0 = r() < 0.5 ? wx0 : wx1;
    const sgn = cx0 === wx0 ? 1 : -1;
    g.beginPath();
    g.moveTo(cx0, -H + 6.3);
    g.lineTo(cx0 + sgn * (4 + r() * 4), -H + 6.3);
    g.lineTo(cx0, -H + 9 + r() * 5);
    g.closePath();
    g.fill();
    line(g, 'rgba(220,236,250,.45)', 0.35, [[cx0 + sgn * 1.5, -H + 7], [cx0 + sgn * (2 + r() * 5), -H + 11 + r() * 5]]);
    line(g, 'rgba(240,200,170,.35)', 0.4, [[wx0 + 1, -H + 6.2], [wx1 - 1, -H + 6.2]]);
  }
  ink(g, '#5a1418', () => g.roundRect(-W / 2 + 31, -H + 13, 12, 6, 2), 0.4);
  // The crown on its side, gold, over the middle window.
  const cx = 2;
  const cy = -H + 24;
  line(g, '#d9b45a', 0.8, [[cx - 4, cy + 1.6], [cx - 4, cy - 1.6], [cx - 2, cy], [cx, cy - 2.4], [cx + 2, cy], [cx + 4, cy - 1.6], [cx + 4, cy + 1.6], [cx - 4, cy + 1.6]]);
  // The door torn half off at the floor end, hanging open toward us.
  g.save();
  g.translate(-W / 2 + 2, -6);
  g.rotate(0.5);
  ink(g, '#1c2822', () => g.rect(-3, -18, 6, 18), 0.6);
  g.fillStyle = '#05070a';
  g.fillRect(-1.6, -15, 3.2, 8);
  g.restore();
  // Rivets along the floor end.
  for (let y = -H + 3; y < -2; y += 3.4) oval(g, '#2e3a32', -W / 2 + 1.6, y, 0.5, 0.5);
  // Snow drifted along its top edge and on the roof end, lit.
  snowCap(g, -W / 2 + 4, W / 2 - 6, -H + 0.4, 2.6, true, 21);
  g.restore();
  // The hanger arm out of the roof, bent up; the grip with its two wheels at the top, the cut haul rope off it.
  const rx = c1 - 2;
  const ry = Y - 16;
  const arm = [[rx, ry], [rx + 9, ry - 4], [rx + 15, ry - 15], [rx + 15, ry - 26]];
  line(g, '#0d0d10', 4, arm);
  line(g, '#3a3e48', 2.2, arm);
  line(g, 'rgba(240,180,140,.35)', 0.6, [[rx + 10, ry - 5], [rx + 16, ry - 15], [rx + 16, ry - 25]]);
  ink(g, '#2a2d36', () => g.rect(rx + 8, ry - 34, 15, 8), 0.7);
  for (const wx of [rx + 11, rx + 20]) {
    ink(g, '#1a1c22', () => g.arc(wx, ry - 34, 3.6, 0, TAU), 0.6);
    oval(g, '#a8843a', wx, ry - 34, 1, 1);
  }
  snowCap(g, rx + 8, rx + 23, ry - 37.6, 1.6, false, 22);
  g.strokeStyle = '#0e0e12';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(rx + 23, ry - 30);
  g.quadraticCurveTo(rx + 30, ry - 20, rx + 36, Y - 1);
  g.stroke();
  // Drift banked up against its far side.
  g.fillStyle = '#d4dded';
  g.beginPath();
  g.ellipse(c1 + 4, Y + 1, 12, 6, 0, Math.PI, 0);
  g.fill();
}
// The gin: two crates, one on top skewed, a tarp half over them roped down, THE CROWN · GIN stencilled, one split with bottles showing.
function paintCrates(g) {
  const [a0, a1] = LD.CRATES;
  const mid = (a0 + a1) / 2;
  const crate = (x, y, w, h, a, seed, split) => {
    g.save();
    g.translate(x + w / 2, y);
    g.rotate(a);
    planks(g, -w / 2, -h, w, h, 'h', seed, [96, 68, 40]);
    ink(g, null, () => g.rect(-w / 2, -h, w, h), 0.8);
    for (const bx of [-w / 2 + 1.2, w / 2 - 1.2]) line(g, '#3e2814', 2.2, [[bx, -h + 0.6], [bx, -0.6]]);
    line(g, 'rgba(40,24,10,.6)', 1.2, [[-w / 2 + 2.4, -1.4], [w / 2 - 2.4, -h + 1.4]]);
    g.fillStyle = 'rgba(20,14,8,.55)';
    g.font = '700 3px Sora, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('THE CROWN', 0, -h * 0.62);
    g.font = '600 2.6px Sora, sans-serif';
    g.fillText('GIN · 12', 0, -h * 0.36);
    if (split) {
      g.fillStyle = '#0a0806';
      g.beginPath();
      g.moveTo(w / 2 - 9, -h + 2);
      g.lineTo(w / 2 - 2, -h + 4);
      g.lineTo(w / 2 - 4, -h + 10);
      g.lineTo(w / 2 - 10, -h + 7);
      g.closePath();
      g.fill();
      for (const bx of [w / 2 - 8, w / 2 - 5.5]) {
        oval(g, '#1e3a2a', bx, -h + 7, 1.2, 2.4);
        line(g, 'rgba(180,230,200,.6)', 0.4, [[bx - 0.5, -h + 5.5], [bx - 0.5, -h + 8.5]]);
      }
    }
    g.restore();
  };
  crate(a0, Y + 0.5, 20, 15, 0, 41, false);
  crate(a0 + 20, Y + 0.5, 20, 16, 0.02, 42, true);
  crate(a0 + 6, Y - 14.8, 21, 12, -0.07, 43, false);
  // The tarp: olive canvas over the top crate and down one side, folds, a rope lashing.
  g.fillStyle = '#3c3e2a';
  g.beginPath();
  g.moveTo(a0 + 3, Y - 27);
  g.quadraticCurveTo(mid - 4, Y - 31, a0 + 29, Y - 27);
  g.lineTo(a0 + 31, Y - 15);
  g.quadraticCurveTo(a0 + 34, Y - 9, a0 + 31, Y - 4);
  g.lineTo(a0 + 25, Y - 14);
  g.lineTo(a0 + 5, Y - 15.5);
  g.closePath();
  g.fill();
  g.strokeStyle = INK_;
  g.lineWidth = 0.6;
  g.stroke();
  for (const [x0, y0, x1, y1] of [[a0 + 10, Y - 28, a0 + 13, Y - 16], [a0 + 20, Y - 28.5, a0 + 22, Y - 16], [a0 + 29, Y - 24, a0 + 31, Y - 8]]) line(g, 'rgba(0,0,0,.35)', 0.5, [[x0, y0], [x1, y1]]);
  line(g, '#8a7450', 0.6, [[a0 + 3, Y - 20], [a0 + 30, Y - 22]]);
  snowCap(g, a0 + 26, a1 - 1, Y - 15.5, 1.4, true, 32);
  // Nov 22: a fourth crate up on the tarp, so the stack stands LD.CRATES[2] tall.
  crate(a0 + 8, Y - 27.5, 19, LD.CRATES[2] - 27.5, 0.04, 44, false);
  snowCap(g, a0 + 8, a0 + 27, Y - LD.CRATES[2] - 0.4, 2, false, 31);
}
const INK_ = '#0b0a0a';
// The low wall in front of the house: rubble with a coping of flat stones, snow on top, two stones fallen off.
function paintWall(g) {
  const [w0, w1, h] = LD.WALL;
  // A dry-stone wall: battered (wider at the foot), its top broken and uneven, flat capstones laid on edge, snow lying in the dips.
  const topAt = (x) => Y - h + 1.5 + 1.6 * Math.sin((x - w0) / 5.3) + hsh(Math.floor(x / 3), 44) * 0.8;
  g.save();
  g.beginPath();
  g.moveTo(w0 - 2.5, Y + 0.5);
  for (let x = w0; x <= w1; x += 3) g.lineTo(x - (x === w0 ? 0 : 0), topAt(x));
  g.lineTo(w1 + 2.5, Y + 0.5);
  g.closePath();
  g.clip();
  rubble(g, w0 - 3, w1 + 3, Y - h - 2, Y + 0.5, 99, 48);
  g.restore();
  const rr = seeded(4411);
  for (let x = w0 - 1; x < w1; ) {
    const w = 4 + rr() * 3.5;
    const y = topAt(x + w / 2);
    g.save();
    g.translate(x + w / 2, y);
    g.rotate((rr() - 0.5) * 0.5);
    ink(g, `rgb(${50 + Math.round(rr() * 16)},${52 + Math.round(rr() * 12)},${62 + Math.round(rr() * 10)})`, () => g.roundRect(-w / 2, -5, w, 6, 1), 0.6);
    g.fillStyle = 'rgba(240,206,180,.22)';
    g.fillRect(-w / 2 + 0.5, -4.6, w - 1, 0.8);
    g.restore();
    x += w + 0.3;
  }
  snowCap(g, w0 - 1, w1 + 1, Y - h - 2.4, 2.6, true, 41);
  // Nov 20 (Adrian: they didn't match the game, and sat under the brazier): off the wall's far end, rounded, shaded, a thick ink edge.
  for (const [x, a, s] of [[w0 - 7, 0.25, 1], [w0 - 13, -0.15, 0.8]]) {
    g.save();
    g.translate(x, Y - 2.2 * s);
    g.rotate(a);
    g.scale(s, s);
    const stone = () => g.roundRect(-4, -2.6, 8, 5.2, 2);
    g.save();
    g.beginPath();
    stone();
    g.clip();
    g.fillStyle = '#4e4e5a';
    g.fillRect(-4, -2.6, 8, 5.2);
    g.fillStyle = '#383842';
    g.fillRect(-4, 0.6, 8, 2);
    g.fillStyle = '#6a6a78';
    g.fillRect(-3, -2.6, 5, 1.1);
    g.restore();
    ink(g, null, stone, 0.9);
    snowCap(g, -3.6, 3.2, -2.6, 1, false, 43 + Math.round(x));
    g.restore();
  }
}
// The buffer stop at the rail's end: the beam painted red with cream chevrons, chipped to the wood; two iron buffers facing his way; the
// steel frame bolted down, braced back; sleepers stacked by it.
function paintStop(g) {
  const [s0, s1, h] = LD.STOP;
  // Sleepers stacked to its right.
  for (let row = 0; row < 3; row++) {
    const x = s1 + 6 + row * 2;
    const w = 26 - row * 3;
    const y = Y - row * 4.2;
    planks(g, x, y - 4, w, 4, 'h', 61 + row, [58, 40, 26]);
    ink(g, null, () => g.rect(x, y - 4, w, 4), 0.5);
  }
  snowCap(g, s1 + 10, s1 + 31, Y - 12.6, 1.6, false, 51);
  // The frame: two posts, braces back to the rail.
  for (const x of [s0 + 6, s1 - 6]) {
    line(g, '#0c0c10', 3.6, [[x, Y], [x, Y - h + 5]]);
    line(g, '#2a2d36', 2, [[x, Y], [x, Y - h + 5]]);
    line(g, '#0c0c10', 2.2, [[x, Y - h + 9], [x + 14, Y]]);
  }
  // The beam.
  ink(g, '#8a2a1c', () => g.rect(s0, Y - h, s1 - s0, 11), 0.9);
  g.save();
  g.beginPath();
  g.rect(s0, Y - h, s1 - s0, 11);
  g.clip();
  for (let x = s0 - 10; x < s1 + 10; x += 9) {
    g.fillStyle = 'rgba(232,220,190,.85)';
    g.beginPath();
    g.moveTo(x, Y - h + 11);
    g.lineTo(x + 4, Y - h + 11);
    g.lineTo(x + 9, Y - h);
    g.lineTo(x + 5, Y - h);
    g.closePath();
    g.fill();
  }
  // Chipped to the wood.
  const r = seeded(7123);
  for (let i = 0; i < 16; i++) {
    g.fillStyle = r() < 0.5 ? '#5a3a20' : '#3a2410';
    g.beginPath();
    g.ellipse(s0 + r() * (s1 - s0), Y - h + r() * 11, 0.8 + r() * 2.2, 0.5 + r() * 1.2, r() * 3, 0, TAU);
    g.fill();
  }
  g.fillStyle = 'rgba(255,220,190,.18)';
  g.fillRect(s0, Y - h, s1 - s0, 1.2);
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.fillRect(s0, Y - h + 8.6, s1 - s0, 2.4);
  g.restore();
  for (const x of [s0 + 4, s0 + 16, s1 - 4]) oval(g, '#1a1a1e', x, Y - h + 5.5, 0.8, 0.8);
  // The two buffers on its left face.
  for (const dy of [3, 8]) {
    ink(g, '#1e2027', () => g.rect(s0 - 4, Y - h + dy - 1.2, 4, 2.4), 0.5);
    ink(g, '#2a2d36', () => g.ellipse(s0 - 5, Y - h + dy, 1.4, 2.6, 0, 0, TAU), 0.5);
    line(g, 'rgba(240,190,160,.4)', 0.4, [[s0 - 5.4, Y - h + dy - 2], [s0 - 5.4, Y - h + dy + 0.6]]);
  }
  snowCap(g, s0, s1, Y - h, 2.6, true, 52);
}
const COVERS = {
  car: { box: [LD.CAR[0] - 24, Y - LD.CAR[2] - 18, LD.CAR[1] - LD.CAR[0] + 70, LD.CAR[2] + 22], paint: paintCar },
  crates: { box: [LD.CRATES[0] - 6, Y - LD.CRATES[2] - 8, LD.CRATES[1] - LD.CRATES[0] + 14, LD.CRATES[2] + 12], paint: paintCrates },
  wall: { box: [LD.WALL[0] - 20, Y - LD.WALL[2] - 8, LD.WALL[1] - LD.WALL[0] + 40, LD.WALL[2] + 12], paint: paintWall },
  stop: { box: [LD.STOP[0] - 10, Y - LD.STOP[2] - 6, LD.STOP[1] - LD.STOP[0] + 50, LD.STOP[2] + 10], paint: paintStop },
};
const coverPics = new Map();
function coverPic(key, px) {
  const k = Math.min(px * 1.5, 4);
  const was = coverPics.get(key);
  if (was?.k === k) return was;
  const { box, paint } = COVERS[key];
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  paint(g);
  lit(c, g, k, box);
  const p = { k, c, box };
  coverPics.set(key, p);
  return p;
}
// Every cover, then the bullet pocks on them (pocks: [{ x, y, k: 'wood' | 'steel' | 'stone', at }]).
export function drawLandingCovers(g, px, pocks = []) {
  for (const key of Object.keys(COVERS)) {
    const p = coverPic(key, px);
    g.drawImage(p.c, p.box[0], p.box[1], p.box[2], p.box[3]);
  }
  for (const p of pocks) {
    if (p.k === 'steel') {
      oval(g, 'rgba(10,10,12,.9)', p.x, p.y, 1, 1);
      oval(g, 'rgba(220,200,170,.55)', p.x - 0.3, p.y - 0.4, 0.5, 0.4);
    } else if (p.k === 'stone') {
      oval(g, 'rgba(120,120,130,.8)', p.x, p.y, 1.8, 1.4);
      oval(g, 'rgba(14,14,18,.9)', p.x, p.y, 0.8, 0.8);
    } else {
      oval(g, 'rgba(200,160,110,.85)', p.x, p.y, 1.7, 1.3);
      oval(g, 'rgba(14,8,4,.95)', p.x, p.y, 0.8, 0.8);
      line(g, 'rgba(200,160,110,.8)', 0.4, [[p.x + 0.6, p.y - 0.6], [p.x + 2.4, p.y - 1.8]]);
    }
  }
}
// Each cover's top edge at x (for where a round strikes it), and what it's made of.
export function coverTop(key) {
  if (key === 'car') return { x0: LD.CAR[0], x1: LD.CAR[1], y: Y - LD.CAR[2], k: 'steel' };
  if (key === 'crates') return { x0: LD.CRATES[0], x1: LD.CRATES[1], y: Y - LD.CRATES[2], k: 'wood' };
  if (key === 'wall') return { x0: LD.WALL[0], x1: LD.WALL[1], y: Y - LD.WALL[2], k: 'stone' };
  return { x0: LD.STOP[0], x1: LD.STOP[1], y: Y - LD.STOP[2], k: 'wood' };
}

// ---------- The light ----------
const LB = [140, -40, 960, 480];
const LK = 0.25;
let lightMap = null;
export function landingLight() {
  if (lightMap) return lightMap;
  const c = canvas(LB[2] * LK, LB[3] * LK);
  const g = c.getContext('2d');
  g.scale(LK, LK);
  g.translate(-LB[0], -LB[1]);
  const [x0, y0, w, h] = LB;
  // Before dawn, lower and colder than up on the ledge (Nov 20, Adrian: the War Room's light): a cool blue dark everywhere the lamps don't
  // reach, so the warm pools carry the picture.
  g.fillStyle = vgrad(g, y0, y0 + h, [[0, '#807e9e'], [0.4, '#626084'], [0.58, '#4c4a70'], [0.75, '#3c3a58'], [1, '#26243a']]);
  g.fillRect(x0, y0, w, h);
  g.globalCompositeOperation = 'multiply';
  // Under the platform: its shadow, deepest by the rock; the house in it.
  glow(g, '78,76,116', 370, 130, 200, 1, 135);
  glow(g, '56,54,90', 290, 170, 100, 1, 100);
  g.fillStyle = hgrad(g, LB[0], 300, [[0, 'rgb(80,78,112)'], [1, 'rgb(255,255,255)']]);
  g.fillRect(LB[0], y0, 300 - LB[0], h);
  // Each cover's foot and the house's wall foot sink into their own shade.
  for (const [x0c, x1c] of [LD.WALL, LD.CRATES, LD.CAR, LD.STOP, LD.HOUSE]) glow(g, '120,118,150', (x0c + x1c) / 2, Y - 2, (x1c - x0c) * 0.75, 1, 12);
  g.globalCompositeOperation = 'lighter';
  // The low sun from the right, over the gorge; the brazier, big and warm; the wreck's lamp; the bulkhead lamp; the bulbs; your lantern;
  // the beacon.
  glow(g, '210,120,70', 1160, 80, 520, 0.5, 300);
  glow(g, '255,130,50', LD.BRAZIER, Y - 26, 210, 0.95, 140);
  glow(g, '255,170,90', LD.BRAZIER, Y - 22, 90, 0.85, 64);
  glow(g, '255,220,160', LD.BRAZIER, Y - 26, 30, 0.6, 26);
  glow(g, '255,196,130', 562, Y - 18, 84, 0.5, 50);
  glow(g, '255,186,120', LD.BULK[0] + 4, LD.BULK[1] + 18, 105, 0.85, 80);
  glow(g, '255,180,110', (LD.DOOR[0] + LD.DOOR[1]) / 2, Y - 2, 22, 0.3, 10);
  for (const b of BULBS) {
    if (b.dead) continue;
    const [bx, by] = sagAt(b.a, b.b, b.u, b.sag);
    glow(g, '255,190,120', bx, by + 26, 58, 0.36, 56);
  }
  glow(g, '255,180,110', LD.LAMP[0], LD.LAMP[1] + 8, 115, 0.8, 90);
  // The sun's rim along the snow's lit top on the right, out over the gorge.
  glow(g, '230,150,100', 1000, Y - 10, 260, 0.35, 40);
  glow(g, '220,60,40', LD.BEACON[0], LD.BEACON[1] + 4, 60, 0.2, 50);
  g.globalCompositeOperation = 'source-over';
  return (lightMap = { c, box: LB });
}
export function landingOver(g) {
  const L = landingLight();
  g.globalCompositeOperation = 'multiply';
  g.drawImage(L.c, L.box[0], L.box[1], L.box[2], L.box[3]);
  g.globalCompositeOperation = 'source-over';
}

// ---------- Live ----------
const flickOf = (now, seed = 0) => 0.86 + 0.08 * Math.sin(now / 83 + seed) + 0.06 * Math.sin(now / 31 + seed * 2);
// The bulkhead lamp's bad wire: on mostly, out in short stutters.
const stutter = (now) => {
  const u = (now / 1000) % 7.3;
  return (u > 2.1 && u < 2.18) || (u > 2.3 && u < 2.42) || (u > 5.6 && u < 5.66) ? 0.1 : 1;
};
// The festoon's sway at now (wind 0-1).
const swayOf = (now, wind, i) => (0.6 + wind) * (1.4 * Math.sin(now / 900 + i * 0.7) + 0.6 * Math.sin(now / 370 + i));
function bulbAt(b, now, wind, i) {
  const [x, y] = sagAt(b.a, b.b, b.u, b.sag + Math.sin(now / 1300) * 1.2 * (0.5 + wind));
  return [x + swayOf(now, wind, i) * 0.4, y + 3.6];
}
// o: { wind, pocks, door } at now. Drawn before the bodies (it's lit by the map: the wire and the lantern's frame are dark things).
export function drawLandingLive(g, now, o = {}) {
  const wind = o.wind ?? 0.3;
  g.strokeStyle = '#0c0c10';
  g.lineWidth = 0.7;
  for (const [a, b, sag] of SPANS) {
    g.beginPath();
    g.moveTo(a[0], a[1]);
    const s = sag + Math.sin(now / 1300) * 1.2 * (0.5 + wind);
    g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + s * 2, b[0], b[1]);
    g.stroke();
  }
  BULBS.forEach((b, i) => {
    const [x, y] = bulbAt(b, now, wind, i);
    line(g, '#0c0c10', 0.4, [[x, y - 3.6], [x, y - 1.6]]);
    ink(g, '#1a1a1e', () => g.rect(x - 0.9, y - 2, 1.8, 1.6), 0.3);
  });
}
// The lamps, after the light map, untouched; each with its light added round it. o: { wind, fire (0-1 how big), carLamp (0-1) }.
export function drawLandingLamps(g, now, o = {}) {
  const wind = o.wind ?? 0.3;
  // The bulbs.
  BULBS.forEach((b, i) => {
    const [x, y] = bulbAt(b, now, wind, i);
    const on = b.dead ? 0 : b.flick ? ((now / 1000) % 3.1 < 0.12 || (now / 1000) % 3.1 > 1.6 && (now / 1000) % 3.1 < 1.66 ? 0.15 : 1) : 1;
    oval(g, on > 0.5 ? '#fff2cc' : '#3a3428', x, y + 0.6, 1.5, 1.9);
    if (on > 0.5) {
      const f = flickOf(now, i);
      light(g, '255,214,150', x, y + 0.6, 9, 0.5 * f);
      light(g, '255,186,120', x, y + 14, 34, 0.05 * f, 26);
    }
  });
  // The bulkhead lamp over the door: a caged bulb under a tin hood.
  const [bx, by] = LD.BULK;
  const on = stutter(now);
  ink(g, '#16161a', () => (g.moveTo(bx - 7, by - 6), g.lineTo(bx + 1, by - 6), g.lineTo(bx - 1, by - 9), g.lineTo(bx - 5, by - 9), g.closePath()), 0.5);
  oval(g, on > 0.5 ? '#fff0c4' : '#4a4030', bx - 3, by - 3.6, 2, 2.4);
  for (const dx of [-4.6, -3, -1.4]) line(g, '#16161a', 0.4, [[bx + dx * 0.9 - 0.2, by - 6], [bx + dx, by - 1.4]]);
  if (on > 0.5) {
    light(g, '255,214,160', bx - 3, by - 3.6, 12, 0.55 * flickOf(now, 3));
    light(g, '255,186,120', bx - 3, by + 16, 46, 0.08, 34);
  }
  if (!o.noFire) drawBrazierFire(g, now, o);
  // The wreck's lamp, still on in there: its light through the smashed windows, stuttering.
  const cl = (o.carLamp ?? 1) * ((now / 1000) % 4.7 < 0.1 ? 0.3 : 1) * flickOf(now, 5);
  for (const wx of [LD.CAR[0] + 23, LD.CAR[0] + 45, LD.CAR[0] + 67]) light(g, '255,200,140', wx - 6, Y - LD.CAR[2] + 12.5, 9, 0.22 * cl, 6);
  light(g, '255,200,140', LD.CAR[0] + 40, Y - 8, 50, 0.07 * cl, 18);
  if (!o.noLantern) drawLandingLantern(g, now, o);
  // The beacon: a slow red pulse.
  const p = Math.max(0, Math.sin((now / 2000) * TAU)) ** 6;
  const [mx, my] = LD.BEACON;
  oval(g, p > 0.2 ? '#ff5a3a' : '#5a1a14', mx, my - 1.2, 1.8, 2);
  light(g, '255,70,40', mx, my - 1.2, 16, 0.6 * p);
  light(g, '255,60,40', mx, my + 30, 60, 0.06 * p);
}
// Your lantern by the stop: a hurricane lamp on its hook, swinging a little. On its own so a film can draw it behind people walking past
// it (raid.js, Adrian, Nov 20); drawLandingLamps draws it unless o.noLantern.
export function drawLandingLantern(g, now, o = {}) {
  const wind = o.wind ?? 0.3;
  const [lx, ly] = LD.LAMP;
  const a = Math.sin(now / 1100) * 0.12 * (0.6 + wind);
  const hx = lx + Math.sin(a) * 6;
  const hy = ly - 10 + Math.cos(a) * 6;
  line(g, '#0e0e12', 0.5, [[lx, ly - 10], [hx, hy]]);
  g.save();
  g.translate(hx, hy);
  g.rotate(-a);
  ink(g, '#1a1a1e', () => (g.moveTo(-2.6, 2), g.lineTo(2.6, 2), g.lineTo(0, -0.6), g.closePath()), 0.4);
  oval(g, 'rgba(255,226,170,.95)', 0, 5.4, 2.2, 3.2);
  ink(g, null, () => g.ellipse(0, 5.4, 2.6, 3.6, 0, 0, TAU), 0.5);
  ink(g, '#1a1a1e', () => g.rect(-2.8, 8.8, 5.6, 1.6), 0.4);
  g.restore();
  const lf = flickOf(now, 11);
  light(g, '255,210,150', hx, hy + 5, 12, 0.5 * lf);
  light(g, '255,180,110', hx, Y - 10, 60, 0.07 * lf, 30);
}
// The brazier's fire: tongues licking up out of the drum, its glow on everything round, embers come from the film. On its own so a film
// can draw it behind people (raid.js); drawLandingLamps draws it unless o.noFire.
export function drawBrazierFire(g, now, o = {}) {
  const wind = o.wind ?? 0.3;
  const fx = LD.BRAZIER;
  const fy = Y - 23.4;
  const big = o.fire ?? 1;
  // Nov 20 (Adrian: match the game): the campfire's flames (art.js `drawCampFlames`), smaller: ink-edged tongues, then orange, amber, cream.
  const t = now / 1000;
  const tongue = (dx, h, wd, sway) => {
    g.beginPath();
    g.moveTo(fx + dx - wd, fy);
    g.quadraticCurveTo(fx + dx - wd * 1.1, fy - h * 0.5, fx + dx + sway, fy - h);
    g.quadraticCurveTo(fx + dx + wd * 1.1, fy - h * 0.45, fx + dx + wd, fy);
    g.closePath();
  };
  const layer = (color, s, inked) => {
    for (let i = 0; i < 5; i++) {
      const h = (9 + (2 - Math.abs(i - 2)) * 4) * s * big * (0.8 + 0.22 * Math.sin(t * (7 + i * 1.9) + i * 2.3) + 0.08 * Math.sin(t * 17 + i));
      tongue((i - 2) * 2.9 * s, h, 2.9 * s, (Math.sin(t * (3.1 + i) + i) * 1.8 + wind * 2.4) * s);
      g.fillStyle = color;
      g.fill();
      if (inked) {
        g.strokeStyle = INK;
        g.lineWidth = 0.8;
        g.stroke();
      }
    }
  };
  layer('#e8561c', 1, true);
  layer('#e8561c', 1, false);
  layer('#ffa53a', 0.72, false);
  layer('#fff0b0', 0.42, false);
  // The drum's front lip over the flames' feet, so they come up out of it.
  g.beginPath();
  g.ellipse(fx, fy - 0.6, 10.5, 2.6, 0, 0, Math.PI);
  g.lineTo(fx - 9, fy + 1.4);
  g.ellipse(fx, fy + 1.4, 10.5, 1.6, 0, Math.PI, 0, true);
  g.closePath();
  g.fillStyle = '#4a2a18';
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1;
  g.stroke();
  line(g, 'rgba(255,170,90,.55)', 0.5, [[fx - 6, fy + 1.2], [fx + 6, fy + 1.2]]);
  const ff = flickOf(now, 9) * big;
  light(g, '255,170,80', fx, fy - 6, 22, 0.55 * ff);
  light(g, '255,140,60', fx, Y - 20, 90, 0.12 * ff, 70);
}
// God rays: the low sun's light through the mist from the upper right, slanting down across the landing. Baked once, drawn added.
let ray = null;
function raySprite() {
  if (ray) return ray;
  ray = canvas(64, 512);
  const g = ray.getContext('2d');
  const f = g.createLinearGradient(0, 0, 64, 0);
  f.addColorStop(0, 'rgba(255,200,150,0)');
  f.addColorStop(0.5, 'rgba(255,200,150,1)');
  f.addColorStop(1, 'rgba(255,200,150,0)');
  g.fillStyle = f;
  g.fillRect(0, 0, 64, 512);
  g.globalCompositeOperation = 'destination-in';
  const v = g.createLinearGradient(0, 0, 0, 512);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(0.2, 'rgba(0,0,0,1)');
  v.addColorStop(0.7, 'rgba(0,0,0,.6)');
  v.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = v;
  g.fillRect(0, 0, 64, 512);
  return ray;
}
export function drawLandingRays(g, now, a = 1) {
  if (a <= 0.01) return;
  const R = raySprite();
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const x = 560 + i * 110 + Math.sin(now / 5000 + i) * 20;
    const w = 26 + (i % 3) * 18;
    g.save();
    g.translate(x, -40);
    g.rotate(0.62);
    g.globalAlpha = a * (0.065 + 0.04 * Math.sin(now / (2300 + i * 400) + i * 2));
    g.drawImage(R, -w / 2, 0, w, 420);
    g.restore();
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = op;
}
// The mist: the band between the ledge and the landing (thick until it parts: part 0-1), low ground mist along the snow, and the gorge's
// deep under the landing. l, r: what the camera sees.
export function drawLandingMist(g, now, l, r, part = 1) {
  for (let i = 0; i < 16; i++) {
    const s = (i * 0.618034) % 1;
    const span = 1500;
    const x = ((((s * span + now * (0.005 + s * 0.007)) % span) + span) % span) - 300;
    if (x < l - 300 || x > r + 300) continue;
    const y = 60 + ((i * 0.414) % 1) * 150;
    glow(g, MIST, x, y, 170 + s * 140, (0.14 + s * 0.12) * mix(2.4, 0.7, part), 26 + s * 26);
  }
  // A thick wall of it, under the lip, until it parts.
  if (part < 1) glow(g, MIST, (l + r) / 2, 160, (r - l) * 0.9, 0.97 * (1 - part) ** 1.5, 100);
  for (let i = 0; i < 9; i++) {
    const s = (i * 0.7548) % 1;
    const x = ((((s * 1300 - now * (0.004 + s * 0.004)) % 1300) + 1300) % 1300) + 150;
    if (x < l - 200 || x > r + 200) continue;
    glow(g, '200,186,200', x, Y + 2, 90 + s * 70, 0.12 + s * 0.06, 9 + s * 5);
  }
  for (let i = 0; i < 8; i++) {
    const s = (i * 0.5698) % 1;
    const x = ((((s * 1400 + now * 0.006) % 1400) + 1400) % 1400) + 100;
    glow(g, MIST, x, Y + 90 + s * 80, 220, 0.3, 50);
  }
}
// Near the camera along the bottom, faster than the world: a dark ridge of rock and drifts with snow on its tops (their lip caught faintly by
// the low sun), boulders, dead brush and grass blown one way. Silhouettes only, so it frames without saying anything (Nov 20: the old iron
// fence posts read as stilts holding the landing up). Baked once, stamped.
let front = null;
function frontSprite() {
  if (front) return front;
  const W = 1800;
  const H = 150;
  const k = 1.6;
  front = canvas(W * k, H * k);
  const g = front.getContext('2d');
  g.scale(k, k);
  const top = (x) => 52 - Math.max(0, Math.sin(x / 70)) * 20 - Math.sin(x / 23) * 4 - Math.max(0, Math.sin(x / 190 + 1)) * 14;
  g.fillStyle = '#06070b';
  g.beginPath();
  g.moveTo(0, H);
  for (let x = 0; x <= W; x += 8) g.lineTo(x, top(x));
  g.lineTo(W, H);
  g.closePath();
  g.fill();
  // Boulders shouldering up out of it.
  const r = seeded(919);
  const rocks = [];
  for (let x = 60; x < W; x += 150 + r() * 220) rocks.push([x, 10 + r() * 16, 18 + r() * 26]);
  for (const [x, h, w] of rocks) {
    const y = top(x) + 4;
    g.fillStyle = '#07080c';
    g.beginPath();
    g.moveTo(x - w, y + 6);
    g.quadraticCurveTo(x - w * 0.8, y - h, x - w * 0.1, y - h - 2);
    g.quadraticCurveTo(x + w * 0.7, y - h + 2, x + w, y + 6);
    g.closePath();
    g.fill();
    // Snow lying on its top, rimmed (dark: it's in the foreground's shade).
    g.fillStyle = 'rgba(30,32,46,.95)';
    g.beginPath();
    g.moveTo(x - w * 0.75, y - h * 0.55);
    g.quadraticCurveTo(x - w * 0.2, y - h - 4.5, x + w * 0.55, y - h * 0.5);
    g.quadraticCurveTo(x, y - h * 0.62, x - w * 0.75, y - h * 0.55);
    g.fill();
    line(g, 'rgba(240,180,150,.32)', 0.9, [[x - w * 0.45, y - h - 0.8], [x + w * 0.35, y - h - 0.6]]);
  }
  // Snow along the ridge's tops, and its rim.
  g.strokeStyle = 'rgba(28,30,44,.95)';
  g.lineWidth = 3;
  g.beginPath();
  for (let x = 0; x <= W; x += 8) (x ? g.lineTo : g.moveTo).call(g, x, top(x) + 1.5);
  g.stroke();
  g.strokeStyle = 'rgba(240,176,140,.3)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (let x = 0; x <= W; x += 8) (x ? g.lineTo : g.moveTo).call(g, x, top(x));
  g.stroke();
  // Dead brush: forked twigs; grass blown to the left.
  g.strokeStyle = '#06070b';
  g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = r() * W;
    const y = top(x) + 2;
    const h = 14 + r() * 22;
    const lean = -2 - r() * 4;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + lean * 0.5, y - h * 0.5, x + lean, y - h);
    for (let b = 0; b < 4; b++) {
      const u = 0.35 + b * 0.16;
      const bx = x + lean * u;
      const by = y - h * u;
      g.moveTo(bx, by);
      g.lineTo(bx + (b % 2 ? 5 : -5) * (1 - u), by - 5 * (1 - u) - 2);
    }
    g.lineWidth = 0.8;
    g.stroke();
  }
  g.lineWidth = 0.9;
  for (let i = 0; i < 90; i++) {
    const x = r() * W;
    const h = 7 + r() * 14;
    const l = -2 - r() * 7;
    g.beginPath();
    g.moveTo(x, top(x) + 2);
    g.quadraticCurveTo(x + l * 0.3, top(x) - h * 0.6, x + l, top(x) - h);
    g.stroke();
  }
  return front;
}
export function drawLandingFront(g, cx, cy, a = 1) {
  if (a <= 0.01) return;
  const k = 0.45;
  g.save();
  g.globalAlpha = a;
  g.translate(-(cx - 600) * k, -(cy - 170) * k * 0.4);
  g.drawImage(frontSprite(), -200, Y + 40, 1800, 150);
  g.restore();
}
// A soft contact shadow on the landing's snow; lift: how far above it.
export function landShade(g, x, w = 16, lift = 0) {
  glow(g, '10,12,30', x, landTop(x) + 0.5, w * (1 + lift / 80), 0.55 * Math.max(0, 1 - lift / 90), 3);
}
