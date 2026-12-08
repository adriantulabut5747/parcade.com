// Area 1, The Drop (Adrian, Nov 15): the snow on the mountain's shoulder where the Sniper lands at night (drop.js), down to the back of
// The Boss's factory, whose wall he climbs (climb.js). Nov 16 (Adrian): a forest, not plain snow ("junglified": pines with jungle touches,
// trees, saplings, ice spikes, frozen grass, all in snow), the trappers' tent from Area 4 for the guard, the factory's back (factory.js). Built to docs/art-upgrade.md: the floors are the darkest
// thing on screen with the brightest line along every top; light stays behind the play plane and faint; contact shadows; small things move.
// Backdrop: the night sky, the moon, the range, far off the academy's castle as a black outline (Adrian: a shadow, nothing more) and The
// Boss's peak with his lodge's one lit window. Floors: dark slate islands over the cloud sea, a snow cap with blue undersides and cornices
// hanging off the ends, icicles, frozen grass through the snow. Props: the canopy stuffed under a rock, the forest (thick or open by
// stretch, `woods`; no signs, Adrian Nov 16), William's works far off as a shadow, rocks, the guard's tent
// (lit window, stovepipe, crank phone, firewood, skis), the campfire (stones, kettle, crates with a card game), the warehouse's front from
// mine.js. Live: the fire, the window, smoke, footprints behind you, falling snow, powder blown off the edges, a dark foreground strip.
// Adrian's: snow, night, a mountain top, the castle as a shadow. Every shape, colour, spot, sign and gag here is mine, unconfirmed.
import { INK, sprite, stamp } from './heroes.js';
import { FACADE_W, FLOORS, LAMP, LIT, NEON, WARM, backSprite, brick, drawBackLive, winAt } from './factory.js';
import { canvas } from './paint.js';
import { DZ, VY, drawTop, onPlane, pr, quad, sOf, sides } from './depth.js';
import { BRIDGE_Y, cutSteps, cutsOf } from './sim.js';
import { play } from './audio.js';
// art.js imports this file; its tent painter is a function, there by the time anything is drawn.
import { paintTent } from './art.js';
// Area 1's power line, its tower and the arena's things (Nov 27).
import { ARENA_BOX, ARENA_FOOT, MAST_ARMS, MAST_H, POLE_Z, armsOf, drawArenaLive, drawTower, drawWires, mastSprite, paintArena, towerPoint, TOWER_ARMS } from './wires.js';
export { setTower } from './wires.js';
// Area 1's life on the way down and its beats' props (Nov 27).
import { LIFE_BOX, LIFE_FOOT, LIFE_ROOM, LIFE_Z, catLamp, drawLife, drawPropsLive, noteMe, paintLife } from './snowlife.js';
// Area 1's start since Nov 27: The Boss's half-built tower you land on (its slabs, frame, crane, light and the plane's end).
import { drawSiteBack, drawSiteLive, drawSiteOver, drawSlab, siteGlow, siteOf, siteShade } from './girders.js';
import { depotAt, depotGlow, depotShade, drawDepot, drawDepotBack, drawDepotLive, depotFeed, drawDepotOver, inDepot, noteDepot } from './depot.js';
export { startleCat } from './depot.js';
// Area 1's run (Nov 30): the Boss's man's rockets, their smoke, blasts and fire.
import { BLAST_MS, FIRE_MS, TRAIL_LIFE, drawBlast, drawFire, drawRocket, drawTrail } from './rocket.js';

const TAU = Math.PI * 2;
// art.js's (not imported, art.js imports this file).
const LAVA_Y = 492;
const BOTTOM = LAVA_Y + 60;
const H = 540;
const MOUTH = -40;
const mix = (a, b, u) => a + (b - a) * u;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function seeded(n) {
  let s = Math.max(1, Math.floor(Math.abs(n)) % 2147483646);
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const vfade = (g, y0, y1, stops) => {
  const f = g.createLinearGradient(0, y0, 0, y1);
  for (const [u, c] of stops) f.addColorStop(clamp(u, 0, 1), c);
  return f;
};
function pts(g, list) {
  g.beginPath();
  g.moveTo(list[0][0], list[0][1]);
  for (let i = 1; i < list.length; i++) g.lineTo(list[i][0], list[i][1]);
  g.closePath();
}
function fillPts(g, c, list) {
  pts(g, list);
  g.fillStyle = c;
  g.fill();
}
function ink(g, fill, draw, w = 1.6) {
  g.beginPath();
  draw();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = w;
  g.lineJoin = 'round';
  g.stroke();
}
const ell = (g, c, x, y, a, b, r = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.01, a), Math.max(0.01, b), r, 0, TAU);
  g.fill();
};
function line(g, c, w, list) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(list[0][0], list[0][1]);
  for (let i = 1; i < list.length; i++) g.lineTo(list[i][0], list[i][1]);
  g.stroke();
}
// A soft round light or puff, made once per colour, stamped.
const soft = (rgb) =>
  sprite(`snowsoft${rgb}`, [-64, -64, 128, 128], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 64);
    f.addColorStop(0, `rgba(${rgb},1)`);
    f.addColorStop(0.45, `rgba(${rgb},.4)`);
    f.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = f;
    g.fillRect(-64, -64, 128, 128);
  });
function glow(g, rgb, x, y, r, a, ry = r) {
  if (a <= 0.004) return;
  g.globalAlpha = Math.min(1, a);
  g.drawImage(soft(rgb), x - r, y - ry, r * 2, ry * 2);
  g.globalAlpha = 1;
}
// A soft contact shadow on the snow under a prop (art-upgrade: nothing floats).
function contact(g, x, y, w, a = 0.45) {
  g.save();
  g.translate(x, y + 1);
  g.scale(1, 0.16);
  const f = g.createRadialGradient(0, 0, 0, 0, 0, w);
  f.addColorStop(0, `rgba(10,16,32,${a})`);
  f.addColorStop(1, 'rgba(10,16,32,0)');
  g.fillStyle = f;
  g.beginPath();
  g.arc(0, 0, w, 0, TAU);
  g.fill();
  g.restore();
}

// ---------- The backdrop: one long night picture, scrolling slowly ----------
// A ridge with real breaks in it (sum of sines, never plain triangles) and a snow cap that follows it down, the faces away from the moon in
// shadow as whole runs, rock ribs through the snow. Also the opening film's ranges (drop.js).
export function range(g, seed, x0, x1, base, peaks, rock, snow, shadow, rough = 8) {
  const r = seeded(seed);
  const ph = [r() * 9, r() * 9, r() * 9];
  const top = [];
  for (let x = x0; x <= x1; x += 5) {
    let h = 0;
    for (const [px, pk, pw] of peaks) h = Math.max(h, pk * Math.max(0, 1 - Math.abs(x - px) / pw) ** 1.25);
    const n = Math.sin(x * 0.045 + ph[0]) * 0.55 + Math.sin(x * 0.12 + ph[1]) * 0.3 + Math.sin(x * 0.29 + ph[2]) * 0.15;
    top.push([x, base - h - n * rough * Math.min(1, h / 30 + 0.25)]);
  }
  const body = [...top, [x1, H + 200], [x0, H + 200]];
  fillPts(g, rock, body);
  g.save();
  pts(g, body);
  g.clip();
  const low = top.map(([x, y], i) => [x, y + (base - y) * (0.34 + 0.14 * Math.sin(i * 0.37 + seed) + 0.06 * Math.sin(i * 1.3))]);
  fillPts(g, snow, [...top, ...low.slice().reverse()]);
  const n = top.length;
  const away = top.map((_, i) => top[Math.min(n - 1, i + 3)][1] < top[Math.max(0, i - 4)][1] - 1);
  for (let i = 0; i < n; ) {
    if (!away[i]) {
      i++;
      continue;
    }
    let j = i;
    while (j + 1 < n && away[j + 1]) j++;
    // A run climbs from a valley to a peak: the shadow is a wedge, nothing in the valley, the whole face under the peak, its edge slanting
    // down and left from the peak (Adrian, Nov 16: the old boxes with straight up-and-down ends looked wrong). Tiny runs stay lit.
    const run = top.slice(Math.max(0, i - 1), j + 1);
    if (run.length > 4) {
      const under = run.map(([x, y], k) => {
        const u = k / (run.length - 1);
        const v = clamp(u * 1.6, 0, 1);
        const d = (base - y + 10) * v * v * (3 - 2 * v);
        return [x - d * 0.3 * u, y + d];
      });
      fillPts(g, shadow, [...run, ...under.reverse()]);
    }
    i = j + 1;
  }
  // Rock ribs: thin streaks down the fall line, faint, never straight down.
  g.globalAlpha = 0.5;
  for (let k = 0; k < (x1 - x0) / 40; k++) {
    const i = 2 + Math.floor(r() * (n - 4));
    const [x, y] = top[i];
    if (base - y < 26) continue;
    const len = (low[i][1] - y) * (0.5 + r() * 0.6);
    const w = 1.5 + r() * 2.5;
    const lean = Math.sign(top[i + 2][1] - top[i - 2][1] || 1) * len * (0.35 + r() * 0.3);
    fillPts(g, rock, [[x, y + 3], [x + w * 0.6 + lean * 0.5, y + len * 0.5], [x + lean, y + len], [x - w * 0.6 + lean * 0.5, y + len * 0.5]]);
  }
  g.globalAlpha = 1;
  g.restore();
  return top;
}
export function snowBackdrop(g, view, left, top, wide, tall) {
  const r = seeded(8812);
  g.fillStyle = vfade(g, top, top + tall, [[0, '#02050c'], [0.4, '#081325'], [0.62, '#132240'], [0.78, '#1f2f4e'], [1, '#101a2e']]);
  g.fillRect(left, top, wide, tall);
  // Stars, a few bright, and a faint pale band (blue-grey, never purple).
  for (let i = 0; i < wide / 6; i++) {
    const u = r();
    const x = left + r() * wide;
    const y = top + r() ** 1.4 * tall * 0.6;
    g.fillStyle = `rgba(${u > 0.92 ? '255,236,200' : '220,232,255'},${(0.2 + u * 0.6).toFixed(2)})`;
    const s = u > 0.97 ? 1.6 : 1;
    g.fillRect(x, y, s, s);
  }
  for (let i = 0; i < wide / 90; i++) glow(g, '150,170,205', left + i * 90 + r() * 40, top + 60 + Math.sin(i * 0.3) * 30 + r() * 40, 50 + r() * 40, 0.04);
  // The moon, small and high, left of the start.
  const mx = left + view.w * 0.22;
  const my = top + 90;
  glow(g, '150,175,220', mx, my, 200, 0.2);
  glow(g, '210,220,240', mx, my, 70, 0.35);
  ell(g, '#efe7d3', mx, my, 24, 24);
  for (const [dx, dy, a, b] of [[-7, -5, 7, 5], [6, 4, 8, 6], [-4, 9, 4, 3]]) ell(g, 'rgba(120,118,112,.15)', mx + dx, my + dy, a, b);
  // The far range across the whole picture; the academy far off; The Boss's peak toward the end.
  // Nov 16, second pass (Adrian: the academy and the works looked like they floated on their peaks): each stands in the saddle between two
  // mountains and is drawn first, so both slopes cover its foot and the sides and only the tops peek over. `saddle`: the V's lowest point
  // for two peaks `apart` either side of x, as `range` builds them (its noise is a few units; the foot is sunk past that).
  const saddle = (base, pk, pw, apart) => base - pk * Math.max(0, 1 - apart / pw) ** 1.25;
  const far = top + tall * 0.6;
  const cx = left + wide * 0.38;
  const c = '#0c1122';
  // The academy (Parcademy's castle): towers and spires, black, no lights; a cold band of sky behind it so the outline reads, a little haze.
  const cy = saddle(far, 160, 200, 110) + 12;
  glow(g, '70,92,134', cx, cy - 60, 150, 0.55, 90);
  g.save();
  g.translate(cx, cy);
  g.scale(1.35, 1.35);
  g.fillStyle = c;
  fillPts(g, c, [[-50, 8], [-40, -4], [40, -4], [50, 8]]);
  g.fillRect(-38, -14, 76, 16);
  for (let k = -38; k < 38; k += 5) g.fillRect(k, -17, 2.5, 3);
  for (const [tx, w, h, sp] of [[-32, 6, 26, 11], [-14, 8, 40, 16], [4, 13, 58, 26], [22, 7, 34, 13], [36, 6, 22, 10]]) {
    g.fillRect(tx - w / 2, -h, w, h);
    fillPts(g, c, [[tx - w / 2 - 2, -h], [tx, -h - sp], [tx + w / 2 + 2, -h]]);
  }
  g.restore();
  for (const [dx, dy, rr] of [[-20, -60, 50], [20, -80, 60]]) glow(g, '84,102,132', cx + dx, cy + dy, rr, 0.12);
  range(g, 31, left, left + wide, far, [...Array.from({ length: Math.ceil(wide / 260) }, (_, i) => [left + i * 260 + r() * 120, 60 + r() * 90, 150 + r() * 80]).filter(([x]) => Math.abs(x - cx) > 260), [cx - 110, 160, 200], [cx + 110, 160, 200]], '#24314c', '#8d9fbd', 'rgba(18,28,48,.45)', 7);
  // His peak: the tallest thing in the sky, his lodge's one window lit near the top.
  const px = left + wide * 0.86;
  range(g, 57, px - 420, px + 420, far + 30, [[px, 260, 330], [px - 200, 120, 160], [px + 210, 140, 170]], '#1b2640', '#9fb1cd', 'rgba(16,24,42,.5)', 9);
  ell(g, '#ffd27a', px + 6, far + 30 - 236, 2, 2.4);
  glow(g, '255,200,120', px + 6, far + 30 - 236, 14, 0.5);
  // William's works (Nov 16, Adrian: on the open stretches a touch of Area 15's factory far off, a shadow like the academy), in the
  // saddle between two mountains of its own: sheds with saw-tooth roofs, the tall bay, stacks, a gantry, the faintest smoke. No lights.
  // Shapes and spot mine.
  const wx = left + wide * 0.62;
  const wy = saddle(far + 8, 100, 160, 80) + 16;
  glow(g, '70,92,134', wx, wy - 50, 120, 0.4, 70);
  for (const [dx, dy, rr] of [[-26, -86, 26], [-14, -104, 34], [4, -120, 40]]) glow(g, '84,102,132', wx + dx, wy + dy, rr, 0.1);
  g.save();
  g.translate(wx, wy);
  g.scale(1.1, 1.1);
  fillPts(g, c, [[-58, 10], [-50, 0], [52, 0], [60, 10]]);
  // Sheds with saw-tooth roofs, the bay behind them, a lower hall.
  for (let k = 0; k < 4; k++) fillPts(g, c, [[-50 + k * 11, 0], [-50 + k * 11, -24], [-39 + k * 11, -16], [-39 + k * 11, 0]]);
  g.fillStyle = c;
  g.fillRect(-6, -40, 30, 40);
  fillPts(g, c, [[-8, -40], [9, -48], [26, -40]]);
  g.fillRect(24, -18, 26, 18);
  // Stacks, the tallest with a band; a gantry off the bay.
  for (const [sx, sw, sh] of [[-30, 4, 46], [-22, 5, 56], [36, 4, 38]]) g.fillRect(sx, -sh, sw, sh);
  g.fillRect(-23, -46, 7, 2.5);
  g.strokeStyle = c;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(24, -34);
  g.lineTo(50, -34);
  g.moveTo(46, -34);
  g.lineTo(46, -18);
  g.moveTo(30, -34);
  g.lineTo(36, -40);
  g.lineTo(42, -34);
  g.stroke();
  g.restore();
  range(g, 44, wx - 280, wx + 280, far + 8, [[wx - 80, 100, 160], [wx + 80, 100, 160], [wx - 210, 50, 110]], '#212d47', '#8798b7', 'rgba(18,28,48,.45)', 6);
  // Nov 22 (2.5D pass): haze over the range so the sharp play floors stand off it, thicker toward the mountains' feet.
  g.fillStyle = vfade(g, far - 280, far + 40, [[0, 'rgba(18,28,50,0)'], [0.5, 'rgba(18,28,50,.22)'], [1, 'rgba(18,28,50,.45)']]);
  g.fillRect(left, far - 280, wide, 320);
  // Forest on the far shoulders: two hazy bands of snowy treetops along the ridges, the nearer darker. Rounded tops (Nov 16, Adrian: the
  // old ones were too sharp), a crumb of snow on some.
  for (const [base, h0, col, cap, step] of [[top + tall * 0.66, 22, '#1d2c46', 'rgba(150,170,200,.55)', 7], [top + tall * 0.71, 30, '#141f34', 'rgba(170,190,220,.6)', 9]]) {
    const tops = [];
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(left, base + 40);
    g.lineTo(left, base);
    for (let x = left; x <= left + wide; x += step) {
      const h = h0 * (0.5 + r() * 0.7) * (0.7 + 0.3 * Math.sin(x * 0.004));
      g.quadraticCurveTo(x + step * 0.5, base - h * 1.5, x + step, base - h * 0.15);
      tops.push([x + step * 0.5, base - h * 0.8]);
    }
    g.lineTo(left + wide, base + 40);
    g.closePath();
    g.fill();
    for (let i = 0; i < tops.length; i += 3) ell(g, cap, tops[i][0], tops[i][1] + 1.5, step * 0.3, 1.4);
  }
  // The cloud sea far below, the moon's light on its tops.
  for (let x = left - 60; x < left + wide + 60; x += 46 + r() * 30) {
    const y = top + tall * 0.74 + (r() - 0.5) * 16;
    const w = 60 + r() * 50;
    glow(g, '30,42,70', x, y + w * 0.3, w * 1.1, 0.9);
    glow(g, '110,128,162', x, y, w * 0.8, 0.7);
    glow(g, '200,214,238', x - w * 0.2, y - w * 0.2, w * 0.4, 0.3);
  }
}

// ---------- The floors: slate blocks out of the clouds, snow on top, in 2.5D (docs/2.5d.md) ----------
// Nov 22 (Adrian: Area 1 in 2.5D like Ken's Rise, live perspective; "triple A, good texture, good 3D that blends"): every floor is a
// slate pillar rising out of the cloud sea with a slab of snow on it. You see the snow's top (drifts, the trampled path down its middle,
// stones through it, a drift and a blue shadow round everything standing on it), its front (the cornice hanging in lobes over the rock,
// the brightest line on screen) and the end facing the middle of the screen (depth.js `sides`, drawn live: lit on the moon's side, the
// bedding running back). The rock's front is a few big slate columns, each with a moonlit bevel, broken by fractures at one tilt with snow
// caught on them. No ink. Top and front are baked; only the ends are drawn each frame. Every shape, colour and number mine, unseen.
const FOOT = BOTTOM + 40;
const shapes = new Map();
function shapeOf(pl) {
  let s = shapes.get(pl);
  if (s) return s;
  const r = seeded(pl.x * 13 + pl.y * 7 + 77);
  const y = pl.y;
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  // The rock: straight under the snow at first, then narrowing into the clouds in rough steps.
  const left = [];
  const right = [];
  // The brute's rock (Nov 26): a spire the other way up, flaring out down into the clouds in broken ledges, never a straight side.
  const spire = !!pl.perch;
  for (let yy = y + 5; yy < FOOT; yy += spire ? 18 : 26) {
    const d = (yy - y) / (FOOT - y);
    const j = () => (yy > y + 20 ? (r() - 0.5) * (spire ? 16 : 12) : 0);
    if (spire) {
      const ledge = r() < 0.25 ? 9 : 0;
      left.push([x0 + 1 - d ** 0.8 * 74 - 6 * Math.sqrt(d) - ledge + j(), yy]);
      right.push([x1 - 1 + d ** 0.8 * 62 + 5 * Math.sqrt(d) + ledge * 0.7 + j(), yy]);
      continue;
    }
    // Nov 26 (rating Area 1): leaning in from just under the shoulder, so no end drops straight down under the snow.
    left.push([x0 + 3 + 16 * Math.sqrt(d) + d * d * 34 + j(), yy]);
    right.push([x1 - 3 - 16 * Math.sqrt(d) - d * d * 34 + j(), yy]);
  }
  left.push(spire ? [x0 - 76, FOOT] : [x0 + 48, FOOT]);
  right.push(spire ? [x1 + 64, FOOT] : [x1 - 48, FOOT]);
  s = {
    x0,
    x1,
    y,
    rock: [...left, ...right.reverse()],
    snow: [[x0 - 3, y], [x1 + 3, y], [x1 + 3, y + 5], [x1, y + 8], [x0, y + 8], [x0 - 3, y + 5]],
  };
  shapes.set(pl, s);
  return s;
}

// The top, seen from straight above (depth.js `drawTop`): row 0 is the back edge, row 2 * DZ the front. `props` stand on it.
// `shade`: x past which a building stands on the floor's back half (the hotel on the yard): its shadow lies on the snow there.
// `feather`: [left, right] widths over which a cornice's top fades into the rock it grows from (Nov 28).
const topSprite = (pl, props, shade = null, feather = null) =>
  sprite(`snowtop${pl.x},${pl.y},${pl.w},${shade},${feather}`, [pl.x - 3, 0, pl.w + 6, 2 * DZ], (g) => {
    const r = seeded(pl.x * 7 + pl.y * 11 + 3);
    const x0 = pl.x - 3;
    const x1 = pl.x + pl.w + 3;
    const T = 2 * DZ;
    // Rounded ends, so the corners aren't cut square.
    g.beginPath();
    g.moveTo(x0 + 6, 0);
    g.lineTo(x1 - 6, 0);
    g.quadraticCurveTo(x1, 0, x1, 6);
    g.lineTo(x1, T - 4);
    g.quadraticCurveTo(x1, T, x1 - 4, T);
    g.lineTo(x0 + 4, T);
    g.quadraticCurveTo(x0, T, x0, T - 4);
    g.lineTo(x0, 6);
    g.quadraticCurveTo(x0, 0, x0 + 6, 0);
    g.closePath();
    g.fillStyle = vfade(g, 0, T, [[0, '#b9c8df'], [0.15, '#cfdbed'], [0.6, '#dfe8f5'], [1, '#ebf1fa']]);
    g.fill();
    g.save();
    g.clip();
    // Big shapes first: wind drifts, long lenses lit on the moon's side, blue where they fall away.
    for (let x = x0 + r() * 40; x < x1; x += 36 + r() * 80) {
      const w = 28 + r() * 80;
      const t = 3 + r() * (T - 8);
      const h = 1.6 + r() * 2.4;
      ell(g, 'rgba(112,136,184,.5)', x + w * 0.14, t + h * 0.7, w, h);
      ell(g, 'rgba(252,253,255,.92)', x, t, w * 0.9, h * 0.75);
    }
    // The middle line, where everyone walks: trampled patches, packed and grey-blue, with gaps (never a stripe), and prints.
    for (let x = x0 + 10 + r() * 30; x < x1 - 10; x += 36 + r() * 80) ell(g, 'rgba(150,168,202,.42)', x, DZ + (r() - 0.5) * 4, 16 + r() * 46, 2.6 + r() * 2);
    for (let x = x0 + 8; x < x1 - 8; x += 7 + r() * 15) {
      if (r() < 0.35) continue;
      const t = DZ + (r() - 0.5) * 9;
      ell(g, 'rgba(112,132,172,.5)', x, t + 0.5, 2.2, 1.4);
      ell(g, 'rgba(255,255,255,.65)', x - 0.4, t - 0.9, 2, 0.6);
    }
    // Small: stones through the snow, capped white, off the path; glints.
    for (let x = x0 + 20 + r() * 40; x < x1 - 20; x += 60 + r() * 140) {
      const t = r() < 0.5 ? 3 + r() * 6 : T - 3 - r() * 6;
      const w = 2.5 + r() * 4;
      ell(g, 'rgba(60,72,98,.35)', x + w * 0.5, t + 1, w * 1.3, w * 0.5);
      ell(g, '#3a4459', x, t, w, w * 0.62);
      ell(g, '#f3f7fc', x - w * 0.2, t - w * 0.3, w * 0.78, w * 0.36);
    }
    for (let x = x0; x < x1; x += 3 + r() * 9) {
      if (r() < 0.5) continue;
      g.fillStyle = `rgba(255,255,255,${(0.5 + r() * 0.5).toFixed(2)})`;
      g.fillRect(x, r() * T, 0.8, 0.8);
    }
    if (shade !== null) {
      g.fillStyle = vfade(g, 0, DZ + 2, [[0, 'rgba(52,66,108,.55)'], [0.6, 'rgba(52,66,108,.25)'], [1, 'rgba(52,66,108,0)']]);
      g.fillRect(shade - 30, 0, x1 - shade + 30, DZ + 2);
    }
    // Round everything standing on it: its shadow thrown to the right (the moon's on the left), a drift banked against its foot.
    for (const p of props) {
      const t = DZ - p.z;
      const w = FOOT_W[p.k] ?? 6;
      ell(g, 'rgba(66,84,128,.45)', p.x + w * 0.6, t + 0.8, w * 1.3, 2.2);
      ell(g, 'rgba(250,252,255,.9)', p.x - w * 0.15, t - 0.4, w * 0.8, 1.5);
    }
    // The back edge catches the moon; the front edge is the brightest line (the front's band carries it on down).
    g.fillStyle = 'rgba(236,243,252,.9)';
    g.fillRect(x0, 0, x1 - x0, 1.1);
    g.fillStyle = '#ffffff';
    g.fillRect(x0, T - 1.3, x1 - x0, 1.3);
    g.restore();
    if (feather) featherEnds(g, x0, x1, 0, T, feather);
  });
// Fades a sprite's ends out (destination-out) over [left, right] widths: how a cornice runs into its rock without a seam.
function featherEnds(g, x0, x1, y0, h, [fl, fr]) {
  g.save();
  g.globalCompositeOperation = 'destination-out';
  for (const [a, w, d] of [[x0, fl, 1], [x1, fr, -1]]) {
    if (!w) continue;
    const f = g.createLinearGradient(a, 0, a + d * w, 0);
    f.addColorStop(0, 'rgba(0,0,0,1)');
    f.addColorStop(0.25, 'rgba(0,0,0,.85)');
    f.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = f;
    g.fillRect(Math.min(a, a + d * w) - (d > 0 ? 4 : 0), y0, w + 4, h);
  }
  g.restore();
}
const FOOT_W = { ...ARENA_FOOT, ...LIFE_FOOT, brazier: 11, fir: 12, slim: 9, pine: 11, birch: 6, sapling: 7, rock: 12, tent: 0, camp: 0, chute: 16, ice: 8, bush: 10, fern: 7, leaf: 7, grass: 4, bank: 0, fence: 32, stump: 9, pile: 12 };

// The front, on the plane z = -DZ: the slate, then the snow's front hanging over it.
// `built`: the hotel's yard, held up by a dressed stone retaining wall on the rock instead of bare slate.
// Big Juno's stack's face (Nov 29): rounded buttresses leaning down into the clouds, each its own tone, lit down its left flank and dark
// in the gully on its right, every line a curve; a few broken ledges across one buttress at a time (never a band across the face), some
// holding snow with icicles off it.
function stackFace(g, x0, x1, y, r) {
  const H = FOOT - y;
  const curve = (c, w, a, b, cpa, cpb) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.bezierCurveTo(cpa[0], cpa[1], cpb[0], cpb[1], b[0], b[1]);
    g.stroke();
  };
  for (let xa = x0 - 8; xa < x1; ) {
    // Dec 5 (/rate: narrow upright buttresses read as columns in the strip between the bridge and the top): wider, leaning more.
    const xb = Math.min(x1 + 8, xa + 120 + r() * 90);
    const lean = (r() < 0.5 ? -1 : 1) * (22 + r() * 26);
    const k = r();
    const L = [[xa, y], [xa + lean + 10, FOOT], [xa - 5, y + H * 0.3], [xa + lean - 6, y + H * 0.62]];
    const R = [[xb, y], [xb + lean - 10, FOOT], [xb + 5, y + H * 0.3], [xb + lean + 6, y + H * 0.62]];
    g.beginPath();
    g.moveTo(...L[0]);
    g.bezierCurveTo(...L[2], ...L[3], ...L[1]);
    g.lineTo(...R[1]);
    g.bezierCurveTo(...R[3], ...R[2], ...R[0]);
    g.closePath();
    // Dec 5, later (/rate: the strip over the bridge read as one flat dark box): stronger tones, flanks and gullies.
    g.fillStyle = k < 0.5 ? `rgba(150,170,210,${(0.1 + k * 0.24).toFixed(3)})` : `rgba(0,0,0,${(0.08 + (k - 0.5) * 0.3).toFixed(3)})`;
    g.fill();
    // The lit flank (wide and soft, then a fine crest that fades out down the face) and the gully's dark.
    curve('rgba(170,190,232,.32)', 12, [L[0][0] + 6, y + 4], [L[1][0] + 6, FOOT], [L[2][0] + 6, L[2][1]], [L[3][0] + 6, L[3][1]]);
    curve('rgba(196,212,242,.55)', 1.4, [L[0][0] + 2, y + 6], [L[0][0] + 5, y + H * 0.16], [L[0][0] - 1, y + H * 0.06], [L[0][0] + 1, y + H * 0.12]);
    curve('rgba(4,6,12,.5)', 9, [R[0][0] - 3, y + 8], [R[1][0] - 3, FOOT], [R[2][0] - 3, R[2][1]], [R[3][0] - 3, R[3][1]]);
    // Ledges: a broken lip across part of this buttress, lit on top, its shade under it.
    for (let n = 0, ly = y + 30 + r() * 40; n < 3 && ly < y + H * 0.62; n++, ly += 45 + r() * 70) {
      // None in the strip that shows over the bridge (Dec 5: one there showed as a white plank floating over it; later the same day, /rate:
      // one at y + 35 still did, a white sliver with two icicles in the middle of the face). Below the bridge's top only.
      if (ly < y + 100) continue;
      const u0 = 0.08 + r() * 0.3;
      const u1 = u0 + 0.3 + r() * 0.4;
      const at = (u) => xa + (xb - xa) * u + lean * ((ly - y) / H);
      const ax = at(u0);
      const bx = at(Math.min(0.94, u1));
      const dip = (r() - 0.5) * 8;
      // Its shade a crescent tapering to nothing at both ends (a stroke with round caps read as a dark lid), its lit lip fine.
      const lip = (u) => [ax + (bx - ax) * u, ly + dip * u - Math.sin(Math.PI * u) * 2];
      g.beginPath();
      for (let i = 0; i <= 10; i++) g.lineTo(...lip(i / 10));
      for (let i = 10; i >= 0; i--) {
        const [px, py] = lip(i / 10);
        g.lineTo(px, py + 0.5 + Math.sin(Math.PI * (i / 10)) * 4);
      }
      g.closePath();
      g.fillStyle = 'rgba(4,6,12,.3)';
      g.fill();
      g.lineCap = 'butt';
      g.strokeStyle = 'rgba(170,190,232,.38)';
      g.lineWidth = 1.1;
      g.beginPath();
      for (let i = 1; i <= 9; i++) g.lineTo(...lip(i / 10));
      g.stroke();
      if (r() < 0.55) {
        const mx = (ax + bx) / 2;
        g.fillStyle = 'rgba(226,236,250,.85)';
        g.beginPath();
        g.moveTo(ax + 4, ly + 0.5);
        g.quadraticCurveTo(mx, ly - 4 + dip / 2, bx - 4, ly + dip + 0.5);
        g.quadraticCurveTo(mx, ly + 1.5 + dip / 2, ax + 4, ly + 0.5);
        g.fill();
        for (let i = 0; i < 3; i++) {
          const ix = ax + 6 + (bx - ax - 12) * (0.15 + r() * 0.7);
          const iy = ly + 1 + dip * ((ix - ax) / Math.max(1, bx - ax));
          const len = 4 + r() * 9;
          fillPts(g, 'rgba(196,216,244,.8)', [[ix - 1.2, iy], [ix + 1.2, iy], [ix, iy + len]]);
        }
      }
    }
    xa = xb;
  }
}
const frontSprite = (pl, built = false) => {
  const sh = shapeOf(pl);
  // A spire flares wider than its top: the picture spans its whole outline.
  const lo = Math.min(pl.x - 8, ...sh.rock.map(([px]) => px - 4));
  const hi = Math.max(pl.x + pl.w + 8, ...sh.rock.map(([px]) => px + 4));
  return sprite(`snowface${pl.x},${pl.y},${pl.w},${built}`, [lo, pl.y - 2, hi - lo, FOOT - pl.y + 4], (g) => {
    const r = seeded(pl.x * 31 + pl.y * 3 + 5);
    const { y } = sh;
    // The columns run across the whole rock (a spire's foot is wider than its top); the snow's edge stays the top's width.
    const x0 = Math.min(sh.x0, lo + 8);
    const x1 = Math.max(sh.x1, hi - 8);
    g.fillStyle = vfade(g, y, FOOT, [[0, '#46536f'], [0.18, '#333d59'], [0.55, '#1d2438'], [1, '#080b14']]);
    pts(g, sh.rock);
    g.fill();
    g.save();
    pts(g, sh.rock);
    g.clip();
    // Big: slate columns, each its own tone, a moonlit bevel down its left side, a dark seam between.
    const tilt = (r() < 0.5 ? -1 : 1) * (0.16 + r() * 0.12);
    // Big Juno's stack (Nov 29, /rate: the columns' long seams read as a ruled panel on a face this tall): buttresses and ledges instead.
    if (pl.stack) stackFace(g, x0, x1, y, r);
    else for (let xa = x0 - 10; xa < x1; ) {
      const xb = xa + 44 + r() * 90;
      // Nov 26 (rated): the columns lean with the rock's tilt and their seams wander, never a straight drop.
      const da = (r() - 0.5) * 18 + tilt * 90;
      const db = (r() - 0.5) * 18 + tilt * 90;
      const k = r();
      fillPts(g, k < 0.5 ? `rgba(150,170,210,${(0.04 + k * 0.2).toFixed(3)})` : `rgba(0,0,0,${(0.04 + (k - 0.5) * 0.24).toFixed(3)})`, [[xa, y], [xb, y], [xb + db, FOOT], [xa + da, FOOT]]);
      const bw = 8 + r() * 10;
      fillPts(g, 'rgba(160,182,224,.26)', [[xa, y], [xa + bw, y], [xa + da + bw * 0.4, FOOT], [xa + da, FOOT]]);
      line(g, 'rgba(186,204,238,.55)', 1.2, [[xa + 1.2, y + 6], [xa + da * 0.5 + 1.2, (y + FOOT) / 2]]);
      line(g, 'rgba(4,6,12,.7)', 1.6, [0, 0.22, 0.45, 0.7, 1].map((u, k) => [xa + da * u + (k % 4 ? (r() - 0.5) * 7 : 0), y + (FOOT - y) * u]));
      // Medium: a fracture or two across it at the rock's one tilt, a lit lip under it, snow caught on some, icicles off those.
      for (let yy = y + 28 + r() * 40; yy < y + 150; yy += 40 + r() * 60) {
        const yb = yy + (xb - xa) * tilt;
        line(g, 'rgba(4,6,12,.6)', 1.3, [[xa, yy], [xb, yb]]);
        line(g, 'rgba(160,182,224,.4)', 1.2, [[xa, yy + 1.6], [xb, yb + 1.6]]);
        if (r() < 0.45) {
          const u0 = r() * 0.4;
          const u1 = u0 + 0.25 + r() * 0.35;
          const p = (u) => [xa + (xb - xa) * u, yy + (yb - yy) * u];
          const [ax, ay] = p(u0);
          const [bx, by] = p(u1);
          fillPts(g, 'rgba(226,236,250,.85)', [[ax, ay + 0.6], [ax + 3, ay - 2.2], [bx - 3, by - 2.2], [bx, by + 0.6]]);
          for (let n = 0; n < 3; n++) {
            const [ix, iy] = p(u0 + (u1 - u0) * (0.2 + r() * 0.6));
            const len = 4 + r() * 9;
            fillPts(g, 'rgba(196,216,244,.8)', [[ix - 1.2, iy + 1], [ix + 1.2, iy + 1], [ix, iy + 1 + len]]);
          }
        }
      }
      xa = xb;
    }
    if (built) retainingWall(g, x0, x1, y, r);
    // A few frozen beards out of the cracks under the snow (not on Juno's stack: on its short strip one read as a stray green wire).
    for (let x = x0 + 30 + r() * 60; x < x1 - 20 && !pl.stack; x += 150 + r() * 160) {
      const len = 20 + r() * 40;
      const sway = (r() - 0.5) * 10;
      g.strokeStyle = '#152a26';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x, y + 8);
      g.quadraticCurveTo(x + sway, y + 8 + len * 0.5, x + sway * 0.4, y + 8 + len);
      g.stroke();
      g.strokeStyle = 'rgba(210,226,246,.55)';
      g.lineWidth = 0.7;
      g.stroke();
    }
    // Dark under the snow, the moon on the left edge, and the foot lost in the dark over the clouds.
    // Juno's stack (Dec 5, /rate): only its top 75 shows over the bridge, and this band made it a flat dark box; lighter and shorter there.
    g.fillStyle = vfade(g, y + 5, y + (pl.stack ? 22 : 36), [[0, `rgba(4,6,14,${pl.stack ? 0.5 : 0.78})`], [1, 'rgba(4,6,14,0)']]);
    g.fillRect(x0 - 10, y + 5, x1 - x0 + 20, 31);
    g.fillStyle = vfade(g, y + 70, FOOT, [[0, 'rgba(7,10,18,0)'], [1, 'rgba(7,10,18,.92)']]);
    g.fillRect(x0 - 10, y + 70, x1 - x0 + 20, FOOT - y - 70);
    g.restore();
    line(g, 'rgba(160,182,222,.4)', 1.4, sh.rock.filter(([px, py]) => px < (x0 + x1) / 2 && py < y + 120));
    snowEdge(g, sh.x0, sh.x1, y, r, built, !!pl.stack);
  });
};

// Nov 23 (Adrian liked Larchfall's earth edge, his pick "C", and wants it everywhere, Area 1 first; docs/2.5d.md "The edge"): the snow
// curls over a rounded shoulder, lit crest to blue under, swelling into pillows that hang out with their shadow on the rock; under it a
// crust of frozen scree, dark in the shoulder's shade, gone where the snow has slumped onto bare slate; slate knuckling up into the crust,
// snow packed down the joints, spindrift down the face, icicles off the shoulder's foot. On the hotel's yard (`built`) the shoulder sits
// straight on the wall. Shapes mine.
const SNOW_BANDS = [[250, 252, 255], [226, 235, 248], [184, 200, 228], [126, 142, 180]];
const BAND_AT = [0, 0.22, 0.5, 0.78, 1];
// noJoints: no snow packed down the joints (Juno's stack, Dec 5 /rate: on its short dark strip they read as loose white triangles).
function snowEdge(g, x0, x1, y, r, built, noJoints = false) {
  const ph = [r(), r(), r(), r(), r(), r()].map((v) => v * TAU);
  const pillows = [];
  for (let x = x0 + 20 + r() * 40; x < x1 - 20; x += 50 + r() * 110) pillows.push([x, 3 + r() * 6, 8 + r() * 14]);
  // The shoulder rounds off at both ends.
  const end = (x) => Math.sqrt(clamp(Math.min(x - x0 + 3, x1 + 3 - x) / 8, 0, 1));
  const SH = (x) => (5.5 + 1.8 * Math.sin(x / 37 + ph[0]) + Math.sin(x / 13 + ph[1]) + 0.5 * Math.sin(x / 5.3 + ph[2]) + pillows.reduce((a, [c, h, s]) => a + h * Math.exp(-(((x - c) / s) ** 2)), 0)) * end(x);
  const CD = (x) => (built ? 0 : Math.max(0, 3 + 7 * Math.sin(x / 71 + ph[3]) + 4 * Math.sin(x / 23 + ph[4])));
  const foot = (x) => y + Math.max(SH(x) + 1, SH(x) * 0.6 + CD(x)) + 1.2 * Math.sin(x / 4.1 + ph[5]) + 0.8 * Math.sin(x / 2.3);
  const XS = [];
  for (let x = x0 + 1; x < x1 - 1; x += 2) XS.push(x);
  XS.push(x1 - 1);
  const band = (f0, f1, c) => {
    g.beginPath();
    XS.forEach((x, i) => (i ? g.lineTo(x, f0(x)) : g.moveTo(x, f0(x))));
    for (let i = XS.length - 1; i >= 0; i--) g.lineTo(XS[i], f1(XS[i]));
    g.closePath();
    g.fillStyle = c;
    g.fill();
  };
  const bt = (u) => (x) => mix(y + SH(x) * 0.6, foot(x), u);
  const inner = (x, m) => x > x0 + m && x < x1 - m;
  // The pillows' shadow on what's under them.
  for (const [c, h, s] of pillows) ell(g, 'rgba(4,6,14,.35)', c + 2, y + SH(c) + 4, s * 1.1, h * 0.7);
  if (!built) {
    // 1. The crust: frozen scree, dark under the shoulder, a frost seam, lit lower down, a dark undercut at its foot; snow packed in it.
    band((x) => y + 1, foot, '#2b3246');
    band(bt(0), bt(0.4), 'rgba(4,6,14,.55)');
    band(bt(0.4), bt(0.6), 'rgba(4,6,14,.22)');
    band(bt(0.5), (x) => bt(0.5)(x) + 0.8, 'rgba(200,214,240,.25)');
    band(bt(0.66), bt(0.86), 'rgba(140,160,200,.14)');
    band((x) => foot(x) - 2.2, foot, 'rgba(2,4,10,.5)');
    for (let x = x0 + 4; x < x1 - 4; x += 4 + r() * 6) {
      const room = foot(x) - y - SH(x);
      if (room > 3 && r() < 0.5) ell(g, 'rgba(226,236,250,.5)', x, y + SH(x) + room * (0.3 + r() * 0.6), 0.6 + r() * 0.8, 0.4 + r() * 0.4);
    }
    // 2. Below the foot: snow packed down the joints, spindrift washed down the face, frost crumbs.
    for (let x = x0 + 8 + r() * 6; x < x1 - 8; x += 9 + r() * 8) {
      const k = r();
      const fy = foot(x) - 1;
      if (k < 0.22 && !noJoints) {
        const w = 1.6 + r() * 3.4;
        const len = 4 + r() * 10;
        fillPts(g, 'rgba(222,232,248,.85)', [[x - w, fy], [x + w, fy], [x + w * 0.4, fy + len * 0.6], [x + 0.3, fy + len], [x - w * 0.5, fy + len * 0.55]]);
        line(g, 'rgba(110,130,172,.6)', 0.7, [[x + w, fy + 0.5], [x + w * 0.4, fy + len * 0.6], [x + 0.3, fy + len]]);
      } else if (k < 0.5) {
        const w = 2 + r() * 5;
        const len = 10 + r() * 30;
        g.fillStyle = vfade(g, fy, fy + len, [[0, 'rgba(210,224,248,.22)'], [1, 'rgba(210,224,248,0)']]);
        g.fillRect(x - w / 2, fy, w, len);
      }
      if (r() < 0.45) for (let q = 0; q < 3; q++) ell(g, 'rgba(226,236,250,.7)', x + (r() - 0.5) * 10, fy + 2 + r() * 7, 0.5 + r() * 0.8, 0.4 + r() * 0.5);
    }
    // 3. Slate knuckling up into the crust's foot, a moonlit edge on the left, a frost cap.
    for (let x = x0 + 10 + r() * 10; x < x1 - 10; x += 12 + r() * 14) {
      const room = foot(x) - y - SH(x);
      if (room < 7 || r() < 0.45 || !inner(x, 10)) continue;
      const w = 5 + r() * 8;
      const h = Math.min(room * 0.6, 2.5 + r() * 4);
      const fy = foot(x) + 1;
      const c = r() * 18;
      g.beginPath();
      g.ellipse(x, fy, w / 2, h, 0, Math.PI, TAU);
      g.fillStyle = `rgb(${(58 + c) | 0},${(68 + c) | 0},${(94 + c) | 0})`;
      g.fill();
      g.strokeStyle = 'rgba(2,4,10,.6)';
      g.lineWidth = 0.9;
      g.stroke();
      g.beginPath();
      g.ellipse(x + 0.5, fy + 0.6, w / 2 - 1.2, h - 1, 0, Math.PI * 1.1, Math.PI * 1.55);
      g.strokeStyle = 'rgba(180,200,236,.4)';
      g.lineWidth = 0.8;
      g.stroke();
      if (r() < 0.5) ell(g, 'rgba(232,240,252,.75)', x - w * 0.1, fy - h + 0.4, w * 0.3, 0.7);
    }
    // 4. Slate pebbles at every depth, some half out of the foot, frosted.
    for (let x = x0 + 8 + r() * 10; x < x1 - 8; x += 14 + r() * 16) {
      const room = foot(x) - y - SH(x);
      if (room < 4 || r() < 0.4) continue;
      const f = r();
      const w = 2.5 + r() * (f > 0.7 ? 6 : 3.5);
      const py = y + SH(x) + room * (0.35 + f * 0.7);
      ell(g, 'rgba(2,4,10,.45)', x + 0.8, py + 0.8, w * 0.6, w * 0.3);
      ell(g, '#4a5674', x, py, w * 0.55, w * 0.32);
      ell(g, 'rgba(232,240,252,.7)', x - w * 0.12, py - w * 0.16, w * 0.3, w * 0.12);
    }
  }
  // 5. The shoulder, its shade on what's under it first.
  band((x) => y + SH(x) - 1, (x) => y + SH(x) + 3.5, 'rgba(2,4,12,.45)');
  band((x) => y + SH(x) - 1, (x) => y + SH(x) + 7, 'rgba(2,4,12,.2)');
  for (let x = x0 - 3; x < x1 + 3; x += 3) {
    // Each column overlaps the next a little, so no seams show.
    const xb = Math.min(x1 + 3, x + 3.6);
    for (let i = 0; i < 4; i++) {
      const ya = (u) => y + SH(u) * BAND_AT[i] - (i ? 0.3 : 0.5);
      const yb = (u) => y + SH(u) * BAND_AT[i + 1];
      const c = SNOW_BANDS[i];
      fillPts(g, `rgb(${c[0]},${c[1]},${c[2]})`, [[x, ya(x)], [xb, ya(xb)], [xb, yb(xb)], [x, yb(x)]]);
    }
  }
  // Wind ripples across it, then the crest: the brightest line on screen.
  for (let x = x0 + 4 + r() * 10; x < x1 - 6; x += 10 + r() * 22) {
    const sh = SH(x);
    if (sh < 5) continue;
    const yy = y + sh * (0.3 + r() * 0.3);
    const w = 4 + r() * 8;
    line(g, 'rgba(150,170,210,.4)', 0.7, [[x, yy], [x + w * 0.5, yy + 0.7], [x + w, yy]]);
  }
  g.fillStyle = '#ffffff';
  g.fillRect(x0 - 3, y - 0.6, x1 - x0 + 6, 1.4);
  // 6. Icicles off the shoulder's foot: clusters under the pillows, a few elsewhere.
  const icicles = (lx, n) => {
    for (let k = 0; k < n; k++) {
      const ix = lx + (k - (n - 1) / 2) * 3 + (r() - 0.5) * 2;
      const iy = y + SH(ix) - 1.5;
      const len = 3 + r() * 12;
      fillPts(g, 'rgba(205,222,245,.88)', [[ix - 1.4, iy], [ix + 1.4, iy], [ix, iy + len]]);
      line(g, 'rgba(255,255,255,.7)', 0.6, [[ix - 0.5, iy + 1], [ix - 0.2, iy + len * 0.7]]);
    }
  };
  for (const [c] of pillows) icicles(c, 4);
  for (let x = x0 + 12; x < x1 - 12; x += 14) if (r() < 0.12) icicles(x + r() * 8, 2);
}

// Nov 22 (Adrian: the yard under the hotel felt flat): the hotel's yard stands on a retaining wall of big dressed granite blocks in
// courses, each block its own tone with a lit top edge and dark joints, frost on a few; a drain outlet with icicles and a rust stain; a
// plinth where the wall meets the rock. Shapes mine.
function retainingWall(g, x0, x1, y, r) {
  const RW = 86;
  g.fillStyle = vfade(g, y, y + RW, [[0, '#5b6070'], [1, '#3b3f4c']]);
  g.fillRect(x0 - 10, y, x1 - x0 + 20, RW);
  for (let row = 0, yy = y + 7; yy < y + RW - 6; row++) {
    const h = Math.min(17 + (row % 2) * 4, y + RW - 6 - yy);
    for (let x = x0 - 10 - (row % 2) * 26; x < x1 + 10; ) {
      const w = 38 + r() * 34;
      const k = r();
      g.fillStyle = k < 0.55 ? `rgba(190,200,222,${(0.03 + k * 0.12).toFixed(3)})` : `rgba(0,0,0,${(0.05 + (k - 0.55) * 0.3).toFixed(3)})`;
      g.fillRect(x + 1, yy + 1, w - 2, h - 2);
      g.fillStyle = 'rgba(205,216,236,.32)';
      g.fillRect(x + 1.5, yy + 1.4, w - 3, 1);
      g.fillStyle = 'rgba(205,216,236,.16)';
      g.fillRect(x + 1.4, yy + 1.4, 1, h - 3);
      g.fillStyle = 'rgba(8,10,16,.8)';
      g.fillRect(x - 0.7, yy, 1.4, h);
      g.fillRect(x, yy + h - 0.8, w, 1.6);
      if (r() < 0.12) fillPts(g, 'rgba(226,236,250,.8)', [[x + 4, yy + 1.6], [x + w - 6, yy + 1.6], [x + w - 9, yy + 3.4], [x + 7, yy + 3.6]]);
      x += w;
    }
    yy += h;
  }
  // The plinth: the wall's foot steps out over the rock.
  g.fillStyle = '#2c303b';
  g.fillRect(x0 - 10, y + RW - 6, x1 - x0 + 20, 8);
  g.fillStyle = 'rgba(205,216,236,.3)';
  g.fillRect(x0 - 10, y + RW - 6, x1 - x0 + 20, 1.2);
  g.fillStyle = 'rgba(4,6,12,.6)';
  g.fillRect(x0 - 10, y + RW + 2, x1 - x0 + 20, 2);
  // Drain outlets: an iron mouth, a frozen trickle, a rust stain under it.
  for (let x = x0 + 140 + r() * 80; x < x1 - 60; x += 300 + r() * 200) {
    const yy = y + 30 + r() * 20;
    g.fillStyle = 'rgba(120,60,30,.22)';
    g.fillRect(x - 3, yy + 3, 6, 40);
    g.fillStyle = '#1b1d24';
    g.fillRect(x - 5, yy - 3, 10, 6);
    g.fillStyle = 'rgba(205,216,236,.35)';
    g.fillRect(x - 5, yy - 3, 10, 1);
    for (let n = 0; n < 4; n++) {
      const ix = x - 3 + n * 2;
      const len = 5 + r() * 14;
      fillPts(g, 'rgba(205,222,245,.88)', [[ix - 1, yy + 3], [ix + 1, yy + 3], [ix, yy + 3 + len]]);
    }
  }
}
// A long drift along a wall's foot: lumpy, lit along its crest, blue where it falls toward you, a cold dark line where it meets the wall.
function snowBank(g, x, y, w, r) {
  // Round heaps here and there (against the bins and the door), never spikes.
  const heaps = [];
  for (let u = 30 + r() * 60; u < w - 20; u += 70 + r() * 110) heaps.push([u, 2 + r() * 5, 10 + r() * 16]);
  const top = [];
  for (let u = 0; u <= w; u += 4) top.push([x + u, y - 4 - 2 * Math.sin(u * 0.031 + 1) - 1.2 * Math.sin(u * 0.083) - heaps.reduce((a, [c, h, s]) => a + h * Math.exp(-(((u - c) / s) ** 2)), 0)]);
  g.beginPath();
  g.moveTo(x - 10, y + 3);
  g.quadraticCurveTo(x - 6, top[0][1], top[0][0], top[0][1]);
  for (const [px, py] of top) g.lineTo(px, py);
  g.quadraticCurveTo(x + w + 6, top[top.length - 1][1], x + w + 10, y + 3);
  g.closePath();
  g.fillStyle = vfade(g, y - 12, y + 3, [[0, '#eef3fb'], [0.55, '#d3deef'], [1, '#a6b6d2']]);
  g.fill();
  line(g, 'rgba(255,255,255,.95)', 1.2, top.map(([px, py]) => [px, py + 0.7]));
  for (let u = 20 + r() * 40; u < w - 10; u += 30 + r() * 70) ell(g, 'rgba(255,255,255,.8)', x + u, y - 3 - r() * 4, 6 + r() * 10, 1.1);
}

// The ends, live: rock lit on the moon's side and dark going down, a seam of the bedding running back along each face; the snow's end
// over it, white on the lit side, blue on the shaded.
const ROCK_SH = [30, 37, 54];
const ROCK_LIT = [84, 100, 136];
const ROCK_DEEP = [8, 11, 19];
const SNOW_SH = [138, 156, 190];
const SNOW_LIT = [228, 236, 248];
const rgb = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
function drawBlock(g, pl, vx, props, shade, join = null) {
  const sh = shapeOf(pl);
  const joined = (f) => (join?.l && Math.max(f.a[0], f.b[0]) <= pl.x) || (join?.r && Math.min(f.a[0], f.b[0]) >= pl.x + pl.w);
  for (const f of sides(vx, sh.rock)) {
    const lit = clamp(-f.n[0] * 0.85 - f.n[1] * 0.5, 0, 1);
    const d = clamp(((f.a[1] + f.b[1]) / 2 - sh.y) / (FOOT - sh.y), 0, 1) ** 0.7;
    quad(g, f.q, rgb(ROCK_SH.map((v, i) => mix(mix(v, ROCK_LIT[i], lit), ROCK_DEEP[i], d))));
    if (d < 0.75 && !pl.stack) {
      const m = (u) => [(f.q[0][0] + f.q[1][0]) / 2 * (1 - u) + (f.q[3][0] + f.q[2][0]) / 2 * u, (f.q[0][1] + f.q[1][1]) / 2 * (1 - u) + (f.q[3][1] + f.q[2][1]) / 2 * u];
      line(g, 'rgba(5,8,15,.45)', 1, [m(0), m(1)]);
    }
  }
  for (const f of sides(vx, sh.snow)) if (!joined(f)) quad(g, f.q, rgb(SNOW_SH.map((v, i) => mix(v, SNOW_LIT[i], clamp(-f.n[0] * 0.8 - f.n[1] * 0.6 + 0.2, 0, 1)))));
  // 48 strips (docs/2.5d.md rule 8): 8 left a staircase down the top's slanted ends (Nov 26, rating Area 1).
  drawTop(g, vx, topSprite(pl, props, shade), pl.y, 48);
  onPlane(g, vx, -DZ, () => stamp(g, frontSprite(pl, shade !== null)));
}
// The hotel's yard: the floor the hotel stands on (Nov 26: since the double jump's ledge, not the only floor at the yard's height).
const isYard = (pl, s) => pl.y === s.yard && pl.x < s.wall && pl.x + pl.w > s.wall;

// ---------- Cornices (Nov 27, Adrian: the floors that fall must look like they can; "cornices" his pick) ----------
// A cornice is wind-packed snow built out over the ridge's edge with nothing under it. Drawn so it reads fragile against the rock floors:
// its top the same trampled snow, its front the snow's wind layers (white over blue, each a wavy band), blue ice deeper in, hairline
// cracks already showing, a ragged icy underside that curves up into its ends, long icicles under it, and the curled lip of the snow's
// shoulder along its top (`snowEdge`). No rock pillar: air and cloud under it. Its ends are its own snow carried round (`sides`).
// Nov 28 (Adrian: realistic): no snow floats. Every cornice grows off a rock (`root`: 'l', 'r' or both): it runs ROOT_IN into its rock,
// deepest where it leaves the rock and thinning to its free end, its underside curving up into the rock's face so the snow reads as built
// out from the ridge, not stuck on. No end face where it meets its rock.
const CORNICE_D = 62;
const ROOT_IN = 56;
// A slanted overhang's shear would lift a long overlap off its rock's top: short there.
const rootIn = (pl) => (pl.ramp ? 14 : ROOT_IN);
const rootL = (pl) => !!pl.root?.includes('l');
const rootR = (pl) => !!pl.root?.includes('r');
// Its drawn extent: into its rock at a rooted end.
const reachOf = (pl) => [pl.x - (rootL(pl) ? rootIn(pl) : 0), pl.x + pl.w + (rootR(pl) ? rootIn(pl) : 0)];
const corniceShapes = new Map();
function corniceShape(pl) {
  let c = corniceShapes.get(pl);
  if (c) return c;
  const r = seeded(pl.x * 11 + pl.y * 3 + 9);
  const [x0, x1] = reachOf(pl);
  const y = pl.y;
  const under = [];
  // A free end thins over 90; a rooted one is full where it leaves the rock and curves up into the rock over rootIn(pl).
  const fromL = (x) => (rootL(pl) ? Infinity : x - x0);
  const fromR = (x) => (rootR(pl) ? Infinity : x1 - x);
  const into = (x) => Math.min(rootL(pl) ? clamp((x - x0) / rootIn(pl), 0, 1) : 1, rootR(pl) ? clamp((x1 - x) / rootIn(pl), 0, 1) : 1);
  for (let x = x1; x >= x0 - 0.1; x -= 6) {
    const end = clamp(Math.min(fromL(x), fromR(x)) / 90, 0, 1);
    const k = into(x);
    const d0 = (14 + (CORNICE_D - 14) * Math.sqrt(end)) * (0.86 + 0.14 * Math.sin(x * 0.031 + r() * 0.6)) + (r() - 0.5) * 6 * end * k;
    under.push([x, y + 8 + (d0 - 8) * k * k * (3 - 2 * k)]);
  }
  const top = [[x0 - (rootL(pl) ? 0 : 3), y], [x1 + (rootR(pl) ? 0 : 3), y]];
  const ends = [rootR(pl) ? [x1, y + 8] : [x1 + 4, y + 6], rootL(pl) ? [x0, y + 8] : [x0 - 4, y + 6]];
  c = { under, x0, x1, outline: [...top, ends[0], ...under, ends[1]] };
  corniceShapes.set(pl, c);
  return c;
}
const corniceFront = (pl) =>
  sprite(`cornice${pl.x},${pl.y},${pl.w},${pl.root ?? ''}`, [reachOf(pl)[0] - 10, pl.y - 4, reachOf(pl)[1] - reachOf(pl)[0] + 20, CORNICE_D + 50], (g) => {
    const r = seeded(pl.x * 7 + pl.y + 41);
    const { outline, under, x0, x1 } = corniceShape(pl);
    const y = pl.y;
    pts(g, outline);
    // Dec 5, later (/rate, Juno's bridge: its belly glowed nearly as bright as the floor's top, a pasted-on bowl): darker toward the shade
    // underneath, so the top stays the brightest line.
    g.fillStyle = vfade(g, y, y + CORNICE_D, [[0, '#dbe4f2'], [0.25, '#b9c8e2'], [0.6, '#8496bc'], [1, '#56688f']]);
    g.fill();
    g.save();
    pts(g, outline);
    g.clip();
    // The wind's layers: wavy bands following the top, sagging a little toward the ends. Dec 5, later (/rate: five full-length lines read
    // as ruled stripes): each layer in pieces that come and go, fainter deeper down.
    for (let i = 1; i <= 5; i++) {
      const t = 6 + i * 9.5;
      const ph = r() * TAU;
      const fade = 1 - i * 0.13;
      const at = (x) => y + t + 1.6 * Math.sin(x / 23 + ph) + 1.1 * Math.sin(x / 9 + ph * 2) + (1 - clamp(Math.min(x - x0, x1 - x) / 80, 0, 1)) * 3;
      for (let xa = x0 - 4 + r() * 30; xa < x1 + 4; ) {
        const xb = Math.min(x1 + 4, xa + 40 + r() * 110);
        const XS = [];
        for (let x = xa; x <= xb; x += 4) XS.push(x);
        if (XS.length > 1) {
          line(g, `rgba(255,255,255,${(0.24 * fade).toFixed(3)})`, 1.6, XS.map((x) => [x, at(x) - 1.2]));
          line(g, `rgba(70,92,140,${(0.3 * fade).toFixed(3)})`, 0.9, XS.map((x) => [x, at(x)]));
        }
        xa = xb + 12 + r() * 40;
      }
    }
    // Blue ice deeper in, glints on it.
    for (let x = x0 + 14 + r() * 20; x < x1 - 14; x += 34 + r() * 50) {
      const yy = y + CORNICE_D * (0.55 + r() * 0.25);
      ell(g, 'rgba(112,150,212,.38)', x, yy, 10 + r() * 16, 4 + r() * 3);
      ell(g, 'rgba(235,245,255,.5)', x - 4, yy - 2, 3, 1);
    }
    // The moon down its free left end, the night on a free right end; where it leaves its rock, the rock's shade over it.
    if (!rootL(pl)) {
      g.fillStyle = vfade(g, y, y + CORNICE_D, [[0, 'rgba(255,255,255,.1)'], [1, 'rgba(255,255,255,0)']]);
      g.fillRect(x0 - 6, y, 40, CORNICE_D + 4);
    }
    if (!rootR(pl)) {
      g.fillStyle = 'rgba(30,44,86,.16)';
      g.fillRect(x1 - 40, y, 46, CORNICE_D + 4);
    }
    for (const [rx, d] of [[rootL(pl) && x0, 1], [rootR(pl) && x1, -1]]) {
      if (rx === false) continue;
      const sh = g.createLinearGradient(rx, 0, rx + d * (rootIn(pl) + 30), 0);
      sh.addColorStop(0, 'rgba(40,52,84,.5)');
      sh.addColorStop(1, 'rgba(40,52,84,0)');
      g.fillStyle = sh;
      g.fillRect(Math.min(rx, rx + d * (rootIn(pl) + 30)), y + 8, rootIn(pl) + 30, CORNICE_D);
    }
    // Hairline cracks already showing: short, wandering down from under the lip, a lit edge on each.
    for (let x = x0 + 40 + r() * 60; x < x1 - 30; x += 90 + r() * 110) {
      const c = [[x, y + 7]];
      for (let k = 1; k <= 4; k++) c.push([x + (r() - 0.5) * 5 + k * 0.8, y + 7 + k * (4 + r() * 4)]);
      line(g, 'rgba(30,44,80,.55)', 0.9, c);
      line(g, 'rgba(255,255,255,.4)', 0.6, c.map(([a, b]) => [a + 0.9, b]));
    }
    g.restore();
    // The underside's ragged rim, dark under it, lit on its lip.
    line(g, 'rgba(24,36,70,.7)', 1.6, under);
    line(g, 'rgba(210,226,248,.5)', 0.8, under.map(([a, b]) => [a, b - 1.6]));
    // Icicles: clusters, some long, off the underside.
    for (let i = 1; i < under.length - 1; i++) {
      const [ux, uy] = under[i];
      if (r() < 0.35) continue;
      const n = 1 + Math.floor(r() * 3);
      for (let k = 0; k < n; k++) {
        const ix = ux + (k - n / 2) * 3 + (r() - 0.5) * 3;
        const len = 5 + r() * (r() < 0.25 ? 30 : 14);
        fillPts(g, 'rgba(205,222,245,.9)', [[ix - 1.5, uy - 1], [ix + 1.5, uy - 1], [ix, uy + len]]);
        line(g, 'rgba(255,255,255,.7)', 0.6, [[ix - 0.5, uy], [ix - 0.2, uy + len * 0.7]]);
      }
    }
    // The curled lip of its top.
    snowEdge(g, x0, x1, y, r, true);
    // Into its rock: faded over the overlap, so it reads as the rock's own snow built out.
    featherEnds(g, x0 - 10, x1 + 10, y - 4, CORNICE_D + 50, [rootL(pl) ? rootIn(pl) + 4 : 0, rootR(pl) ? rootIn(pl) + 4 : 0]);
  });
function drawCornice(g, pl, vx, props, shade) {
  const { outline, x0, x1 } = corniceShape(pl);
  // No faces inside its rock.
  const inRock = (f) => (rootL(pl) && Math.min(f.a[0], f.b[0]) < pl.x) || (rootR(pl) && Math.max(f.a[0], f.b[0]) > pl.x + pl.w);
  for (const f of sides(vx, outline)) {
    if (inRock(f)) continue;
    const deep = clamp(((f.a[1] + f.b[1]) / 2 - pl.y) / CORNICE_D, 0, 1);
    const lit = clamp(-f.n[0] * 0.8 - f.n[1] * 0.6 + 0.2, 0, 1);
    quad(g, f.q, rgb(SNOW_SH.map((v, i) => mix(mix(v, SNOW_LIT[i], lit), [96, 120, 168][i], deep * 0.7))));
    // The front's wind layers carried round onto the end (docs/2.5d.md: a side is its front carried round the corner).
    const [fa, fb, bb, ba] = f.q;
    const tall = Math.abs(f.b[1] - f.a[1]);
    if (tall < 6) continue;
    for (let u = 0.2; u < 1; u += 0.22) {
      const p = [fa[0] + (fb[0] - fa[0]) * u, fa[1] + (fb[1] - fa[1]) * u];
      const q = [ba[0] + (bb[0] - ba[0]) * u, ba[1] + (bb[1] - ba[1]) * u];
      line(g, 'rgba(70,92,140,.3)', 0.9, [p, q]);
      line(g, 'rgba(255,255,255,.2)', 1.2, [[p[0], p[1] - 1.2], [q[0], q[1] - 1.2]]);
    }
  }
  drawTop(g, vx, topSprite({ x: x0, y: pl.y, w: x1 - x0 }, props, shade, pl.root ? [rootL(pl) ? rootIn(pl) : 0, rootR(pl) ? rootIn(pl) : 0] : null), pl.y, 48);
  onPlane(g, vx, -DZ, () => stamp(g, corniceFront(pl)));
}
// A floor's body: a cornice, or slate under snow. join: { l, r } a rock's ends where a standing cornice grows out of it.
const drawBody = (g, pl, vx, props, shade, join = null) => (pl.cornice ? drawCornice(g, pl, vx, props, shade) : drawBlock(g, pl, vx, props, shade, join));
// Which of a rock's ends have a cornice growing out of them right now (one that's broken away leaves the rock's own end).
function joinsOf(road, camp, now) {
  const out = new Map();
  for (const q of road.platforms) {
    if (!q.cornice || !q.root) continue;
    const C = tipClock(road, camp, q, now);
    if (C && C.ph === 'cut') continue;
    for (const pl of road.platforms) {
      if (pl.cornice || pl.y !== q.y) continue;
      const j = out.get(pl) ?? {};
      if (rootL(q) && pl.x + pl.w === q.x) j.r = true;
      if (rootR(q) && q.x + q.w === pl.x) j.l = true;
      if (j.l || j.r) out.set(pl, j);
    }
  }
  return out;
}
// A slanted floor (`ramp`): its body sheared to the slope; props stand up on it, moved, never sheared.
const slope = (g, pl) => pl.ramp && g.transform(1, pl.ramp / pl.w, 0, 1, 0, (-pl.x * pl.ramp) / pl.w);
const yOn = (pl, x) => (pl.ramp ? pl.y + pl.ramp * clamp((x - pl.x) / pl.w, 0, 1) : pl.y);
// The bottom of a floor's body (its cracks run down to it).
const bottomOf = (pl) => (pl.cornice ? pl.y + CORNICE_D + 8 : FOOT);

// Area 1's brute (Nov 26, Adrian: his landing breaks the bridge's middle out). `setBridge(ms)`: null, the bridge whole (the first half of the
// road); a number, ms since the break: its two halves stay (`snow.split`), the middle drops into the clouds, turning a little, and is gone.
let bridgeAt = null;
export const setBridge = (ms) => (bridgeAt = ms);
// Nov 28: a snow bridge between two rock knobs (`snow.halves`): rock, the snow span, rock; once broken, rock, stub, rock, stub, the middle
// falling between.
const partsOf = new Map();
function bridgeParts(pl, s) {
  let p = partsOf.get(pl);
  if (p) return p;
  const [[ra, sa], [rb, sb]] = s.halves;
  const y = pl.y;
  p = {
    ra: { x: ra.x, y, w: ra.w },
    rb: { x: rb.x, y, w: rb.w },
    sa: { x: sa.x, y, w: sa.w, cornice: true, root: 'l' },
    sb: { x: sb.x, y, w: sb.w, cornice: true, root: 'r' },
    mid: { x: sa.x + sa.w, y, w: sb.x - sa.x - sa.w, cornice: true },
    span: { x: sa.x, y, w: sb.x + sb.w - sa.x, cornice: true, root: 'lr' },
  };
  partsOf.set(pl, p);
  return p;
}
const BREAK_FALL = 2200;
export const breakDrop = (ms) => 0.00018 * ms * ms;
// Nov 29 (Big Juno's grenades): what's left of each stub, [left w, right w], and the bites falling off them, [x, w, steps ago] (the fight
// room's `bb`); null, whole. A stub's leftover keeps one object per size, so its baked shape is made once.
let bites = null;
export const setBites = (b) => {
  // A fight over again, or nothing falling any more: the bites' clocks start fresh.
  if (!b?.bf?.length) biteAt.clear();
  bites = b;
};
// Nov 30 (Adrian, "The Rocket", brutefilm.js): ms since the rocket broke Juno's stack, or null standing. The crate of shells and the
// collapse's front are gone (his call).
let stackMs = null;
export const setStack = (ms) => (stackMs = ms);
// A lantern or its light only where its floor still is (the stack is gone on the run).
const onFloor = (road, x, y) => road.platforms.some((p) => p.y === y && x >= p.x && x <= p.x + p.w);
const stubs = new Map();
const stubOf = (q, x, w, root = q.root) => {
  const k = `${x},${w},${root}`;
  let p = stubs.get(k);
  if (!p) stubs.set(k, (p = { ...q, x, w, root }));
  return p;
};
const biteAt = new Map();
// A piece breaking off, falling and turning, `ms` since it went.
function dropPiece(g, m, vx, ms, turn) {
  if (ms >= BREAK_FALL) return;
  const cx = m.x + m.w / 2;
  g.save();
  g.globalAlpha = 1 - clamp((ms - 1400) / 800, 0, 1);
  g.translate(cx, m.y + 40 + breakDrop(ms));
  g.rotate(turn * ms);
  g.translate(-cx, -m.y - 40);
  drawCornice(g, m, vx, [], null);
  g.restore();
}
function drawBridge(g, road, pl, vx, list, now = 0) {
  const P = bridgeParts(pl, road.snow);
  const on = (q) => list.filter((p) => p.x >= q.x - 10 && p.x <= q.x + q.w + 10);
  const sa = bites && bridgeAt !== null ? stubOf(P.sa, P.sa.x, bites.sw[0]) : P.sa;
  const sb = bites && bridgeAt !== null ? stubOf(P.sb, P.sb.x + P.sb.w - bites.sw[1], bites.sw[1]) : P.sb;
  drawBlock(g, P.ra, vx, on(P.ra), null, { r: bridgeAt === null || sa.w > 0 });
  drawBlock(g, P.rb, vx, on(P.rb), null, { l: bridgeAt === null || sb.w > 0 });
  if (bridgeAt === null) drawCornice(g, P.span, vx, on(P.span), null);
  else {
    if (sa.w > 0) drawCornice(g, sa, vx, on(sa), null);
    for (const [x, w, k] of bites?.bf ?? []) {
      const key = `${x},${w}`;
      if (!biteAt.has(key)) biteAt.set(key, now - k * STEP_MS);
      dropPiece(g, stubOf(P.mid, x, w, undefined), vx, now - biteAt.get(key), x < P.mid.x ? -0.0006 : 0.0006);
    }
    if (bridgeAt < BREAK_FALL) {
      const m = P.mid;
      const cx = m.x + m.w / 2;
      g.save();
      g.globalAlpha = 1 - clamp((bridgeAt - 1400) / 800, 0, 1);
      g.translate(cx, m.y + 40 + breakDrop(bridgeAt));
      g.rotate(-0.00028 * bridgeAt);
      g.translate(-cx, -m.y - 40);
      drawCornice(g, m, vx, [], null);
      g.restore();
    }
    if (sb.w > 0) drawCornice(g, sb, vx, on(sb), null);
  }
  for (const p of list) onPlane(g, vx, p.z, () => stamp(g, propSprite(p, p.i)));
}

// Area 1's second half (Nov 27, Adrian's sketch; later the same day: "looks so bad and unrealistic... small cuts"). A `tip` floor's
// clock (`camp.cr`, campaign.js moveCrumbles): counting up while it creaks, then counting down once it breaks. Nov 28 (Adrian: realistic):
// a cornice fails the way cornices do. While it creaks it sags about its root (the rock it grows from; a snow bridge sags in the middle,
// each half about its own rock), a crack opening across its root and short ones through it, snow sifting out. When it goes, it goes whole
// at the root (sim.js `cutSteps`; a snow bridge its middle first, its stubs after), and breaks into its chunks as it falls: each tumbling
// on its own, turning on outward from its rock, its broken faces dark, snow bursting off. Clocks run on the page, at the frame rate.
// Numbers mine.
const NO_TIP = { px: 0, py: 0, a: 0, dx: 0, dy: 0, alpha: 1 };
const STEP_MS = 1000 / 30;
const FALL_G = 900;
// The sag at the break, radians about the root (a tip 200 out drops ~7).
const SAG = 0.035;
const tipIndex = new Map();
const clocks = new Map();
// A clock kept on the page from a count the room sends (steps), smoothed so it runs at the frame rate.
function clockOf(key, ph, steps, now) {
  const est = now - steps * STEP_MS;
  let c = clocks.get(key);
  if (!c || c.ph !== ph || Math.abs(c.at - est) > 150) clocks.set(key, (c = { ph, at: est }));
  return Math.max(0, now - c.at);
}
// The floor's clock: null standing whole; { ph: 'creak', u } cracking; { ph: 'cut', ms } since it broke.
function tipClock(road, camp, pl, now) {
  if (pl.stack && stackMs !== null) return { ph: 'cut', ms: stackMs, u: 1 };
  if (!pl.tip || !camp?.cr) return null;
  let ix = tipIndex.get(road.platforms);
  if (!ix) tipIndex.set(road.platforms, (ix = new Map(road.platforms.filter((p) => p.crumble).map((p, i) => [p, i]))));
  const st = camp.cr[ix.get(pl)] ?? 0;
  if (st === 0) {
    clocks.delete(pl);
    return null;
  }
  const ph = st > 0 ? 'creak' : 'cut';
  const ms = clockOf(pl, ph, st > 0 ? st : -st - 1, now);
  return { ph, ms, u: ph === 'creak' ? clamp(ms / ((pl.wait ?? 30) * STEP_MS), 0, 1) : 1 };
}
// What chunk k turns about: { x, s } its rock's edge and which way it drops (+1 clockwise: a rock on its left), or null (a snow bridge's
// middle chunk, which just sinks; a floor with no root).
function hingeOf(pl, P, k) {
  const n = P.parts.length;
  const mid = (n - 1) / 2;
  if (pl.split) return Math.abs(k - mid) < 1 ? null : k < mid ? { x: pl.x, s: 1 } : { x: pl.x + pl.w, s: -1 };
  if (rootL(pl)) return { x: pl.x, s: 1 };
  if (rootR(pl)) return { x: pl.x + pl.w, s: -1 };
  return null;
}
// A crack line through the floor at x: leaning, zigzagging, across the top and down the face.
function crackPath(pl, x, r, foot) {
  const lean = (r() < 0.5 ? -1 : 1) * (0.12 + r() * 0.22);
  const list = [[x, pl.y - 400], [x, pl.y - 16]];
  for (let y = pl.y - 10, d = 0; y < foot; y += (y < pl.y + 10 ? 4 : 9) + r() * (y < pl.y + 10 ? 3 : 8), d++) {
    const wob = (d % 2 ? 1 : -1) * (y < pl.y + 10 ? 0.6 + r() * 0.9 : (2 + Math.min(9, (y - pl.y) * 0.05)) * (0.6 + r() * 0.6));
    list.push([x + wob + Math.max(0, y - pl.y) * lean, y]);
  }
  return list;
}
// Its chunks: the cut lines (shared by the chunks either side, so nothing shows between them until they part; at a rooted end the crack
// where it leaves the rock, and `far`, beyond its reach, while it still holds), and each chunk's tumble, drift and moment to go.
const piecesOf = new Map();
function piecesFor(pl) {
  let P = piecesOf.get(pl);
  if (P) return P;
  const xs = cutsOf(pl);
  const at = cutSteps(pl);
  const r = seeded(pl.x * 5 + 17);
  const foot = bottomOf(pl) + 60;
  const farL = [[pl.x - 320, pl.y - 400], [pl.x - 320, foot]];
  const farR = [[pl.x + pl.w + 320, pl.y - 400], [pl.x + pl.w + 320, foot]];
  const jag = xs.map((x, k) => {
    if (k === 0) return rootL(pl) ? crackPath(pl, x + 2, r, foot) : farL;
    if (k === xs.length - 1) return rootR(pl) ? crackPath(pl, x - 2, r, foot) : farR;
    return crackPath(pl, x, r, foot);
  });
  const n = xs.length - 1;
  const P0 = { parts: Array(n) };
  const parts = xs.slice(0, -1).map((x0, k) => {
    const h = hingeOf(pl, P0, k);
    const away = h ? h.s : r() < 0.5 ? 1 : -1;
    // Off a rock, the chunk nearest the free end goes a moment first (it's turning fastest), the rest within ~0.1 s.
    const fromRoot = h ? Math.abs((x0 + xs[k + 1]) / 2 - h.x) / Math.max(1, pl.w) : 0.5;
    return {
      x0,
      x1: xs[k + 1],
      spin: away * (0.3 + r() * 0.4),
      drift: away * (10 + r() * 24),
      delay: at[k] * STEP_MS + (1 - fromRoot) * 90,
    };
  });
  piecesOf.set(pl, (P = { xs, jag, parts, farL, farR }));
  return P;
}
// Where chunk k is: NO_TIP still standing (a shiver while it creaks or just before it goes), a transform once it's falling, null once
// it's gone under the mist.
// The sag, u 0-1: turned about its rock's edge, or a bridge's middle sunk.
function sagT(pl, P, k, u, now) {
  const h = hingeOf(pl, P, k);
  const shiver = Math.sin(now / 23 + k) * 0.5 * u;
  if (h) return { ...NO_TIP, px: h.x, py: pl.y, a: h.s * SAG * u * u, dx: shiver };
  if (pl.split) return { ...NO_TIP, dx: shiver, dy: SAG * (pl.w / 2) * u * u };
  return { ...NO_TIP, dx: shiver, dy: 1.5 * u * u };
}
function pieceT(pl, P, k, C, now) {
  if (C.ph === 'creak') return sagT(pl, P, k, C.u, now);
  const part = P.parts[k];
  const e = (C.ms - part.delay) / 1000;
  // Still holding (a bridge's stubs after its middle): sagged right down, shivering.
  if (e < 0) return sagT(pl, P, k, 1, now);
  const dy = 2 + 0.5 * FALL_G * e * e;
  if (dy > 640) return null;
  const mx = (part.x0 + part.x1) / 2;
  // Carried on from the sag: already dropped by its distance from the rock, already turned.
  const h = hingeOf(pl, P, k);
  const was = h ? Math.abs(mx - h.x) * SAG : pl.split ? SAG * (pl.w / 2) : 0;
  return { px: mx, py: yOn(pl, mx) + (bottomOf(pl) - pl.y) * 0.35, a: (h ? h.s * SAG : 0) + part.spin * e * (0.6 + e), dx: part.drift * e, dy: dy + was, alpha: 1 };
}
// What's at x on a floor this frame (its chunk's transform): for props, poles, wires and the brazier.
export function tipAt(road, camp, pl, x, now = 0) {
  const C = tipClock(road, camp, pl, now);
  if (!C) return NO_TIP;
  const P = piecesFor(pl);
  let k = 0;
  while (k < P.parts.length - 1 && x >= P.xs[k + 1]) k++;
  return pieceT(pl, P, k, C, now);
}
// A crack, or a broken face, along a cut line: from the top down `len` of the way to the floor's bottom.
function crackLine(g, list, pl, len, broken) {
  const y0 = pl.y;
  const yMax = y0 + (bottomOf(pl) - y0) * len;
  const on = list.filter(([, y]) => y >= y0 - (broken ? 14 : 9) && y <= yMax);
  if (on.length < 2) return;
  line(g, broken ? 'rgba(6,8,16,.9)' : 'rgba(30,40,70,.75)', broken ? 3.2 : 1.1, on);
  line(g, 'rgba(196,212,240,.45)', 0.8, on.map(([x, y]) => [x + 1.2, y + 0.6]));
  if (!broken) return;
  // The cornice's snow crumbled along a break: lumps hanging over it, blue under, lit on top.
  for (const [x, y] of on.filter(([, py]) => py > y0 - 8 && py < y0 + 12)) {
    ell(g, 'rgba(120,138,178,.9)', x, y + 1.6, 3.2, 2);
    ell(g, '#eef3fb', x - 0.4, y, 2.8, 1.7);
  }
}
// Its props, each stood up on its spot of the slope (never sheared). Boulders that have rolled off aren't drawn.
function drawProps(g, vx, pl, list, keep) {
  for (const p of list) {
    if (!keep(p)) continue;
    const dy = pl.ramp ? yOn(pl, p.x) - pl.y : 0;
    if (dy) {
      g.save();
      g.translate(0, dy);
    }
    onPlane(g, vx, p.z, () => stamp(g, propSprite(p, p.i)));
    if (dy) g.restore();
  }
}
function drawBreaking(g, pl, vx, list, C, now, shade) {
  const P = piecesFor(pl);
  const n = P.parts.length;
  // Its whole reach (into its rocks) while it holds; once it's gone at a root, only what broke off.
  const holds = (k) => C.ph === 'creak' || C.ms < P.parts[k].delay;
  const clipPart = (a, b) => {
    g.beginPath();
    const L = a === 0 && holds(0) ? P.farL : P.jag[a];
    const R = b === n && holds(n - 1) ? P.farR : P.jag[b];
    g.moveTo(L[0][0], L[0][1]);
    for (const [x, y] of L) g.lineTo(x, y);
    for (let i = R.length - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
    g.closePath();
    g.clip();
  };
  const ofProp = (p) => {
    let k = 0;
    while (k < n - 1 && p.x >= P.xs[k + 1]) k++;
    return k;
  };
  // The chunks still standing go as runs (one draw each); each falling chunk on its own.
  const falling = (k) => C.ph === 'cut' && C.ms >= P.parts[k].delay;
  // A run of standing chunks shares one transform, so it can't cross from one hinge to another (a snow bridge's two halves).
  const side = (k) => {
    const h = hingeOf(pl, P, k);
    return h ? h.s : 0;
  };
  const groups = [];
  for (let a = 0; a < n; a++) {
    if (falling(a)) {
      groups.push([a, a + 1, pieceT(pl, P, a, C, now)]);
      continue;
    }
    let b = a;
    while (b + 1 < n && !falling(b + 1) && side(b + 1) === side(a)) b++;
    let T = pieceT(pl, P, a, C, now);
    for (let k = a + 1; k <= b && T === NO_TIP; k++) T = pieceT(pl, P, k, C, now);
    groups.push([a, b + 1, T]);
    a = b;
  }
  for (const [a, b, T] of groups) {
    if (!T) continue;
    g.save();
    tipIn(g, T);
    g.save();
    slope(g, pl);
    clipPart(a, b);
    drawBody(g, pl, vx, list, shade);
    // The cracks inside it, growing while it creaks (the one across its root the deepest); its broken faces once it's parted.
    const grow = C.ph === 'creak' ? 0.15 + 0.85 * C.u * C.u : 1;
    for (let k = a + 1; k < b; k++) crackLine(g, P.jag[k], pl, grow * 0.7, false);
    if (holds(a) && a === 0 && rootL(pl)) crackLine(g, P.jag[0], pl, grow, false);
    if (holds(b - 1) && b === n && rootR(pl)) crackLine(g, P.jag[n], pl, grow, false);
    if (C.ph === 'cut') {
      if ((a > 0 || rootL(pl)) && !holds(a)) crackLine(g, P.jag[a], pl, 1, true);
      if ((b < n || rootR(pl)) && !holds(b - 1)) crackLine(g, P.jag[b], pl, 1, true);
      if (a > 0 && holds(a)) crackLine(g, P.jag[a], pl, 1, true);
      if (b < n && holds(b - 1)) crackLine(g, P.jag[b], pl, 1, true);
    }
    g.restore();
    drawProps(g, vx, pl, list, (p) => p.k !== 'boulder' && ofProp(p) >= a && ofProp(p) < b);
    g.restore();
  }
  // Snow sifting out of the cracks while it creaks; snow and slate bursting off each break as its chunk goes.
  if (C.ph === 'creak') {
    for (let k = rootL(pl) ? 0 : 1; k < (rootR(pl) ? n + 1 : n); k++) {
      const x = P.xs[k];
      const y = yOn(pl, x);
      for (let i = 0; i < 3; i++) {
        const t = ((now + i * 230 + k * 97) % 700) / 700;
        g.globalAlpha = (1 - t) * 0.8 * C.u;
        g.fillStyle = i % 2 ? '#e6edf8' : '#c8d4e8';
        g.fillRect(x + (i - 1) * 2, y + 10 + t * 70, 1.6, 1.6);
      }
    }
    g.globalAlpha = 1;
    return;
  }
  for (let k = 0; k < n; k++) {
    const e = (C.ms - P.parts[k].delay) / 1000;
    if (e < 0 || e > 1.3) continue;
    const part = P.parts[k];
    const x = (part.x0 + part.x1) / 2;
    const y = yOn(pl, x);
    const r = seeded(pl.x + k * 31);
    glow(g, '230,238,250', x, y + 6 + e * 30, 12 + e * 46, 0.45 * (1 - e / 1.3), 8 + e * 26);
    for (let i = 0; i < 12; i++) {
      const sx = x + (r() - 0.5) * (part.x1 - part.x0 + 10) + part.drift * e * (0.5 + r());
      const sy = y + r() * 40 + 0.5 * FALL_G * e * e * (0.7 + r() * 0.5) - r() * 20 * e;
      const sz = 1.4 + r() * 2.6;
      g.globalAlpha = Math.max(0, 1 - e / 1.3);
      // Clumps, not square flecks (rate, Nov 28): a rounded lump, lit on top.
      g.fillStyle = i % 3 ? '#e6edf8' : '#8ea0c0';
      g.beginPath();
      g.ellipse(sx, sy, sz * 0.75, sz * 0.6, i, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
  }
}
// Area 1's run (Nov 30, Adrian): the straight road the Boss's man shoots holes in (campaign.js RUN_ROAD, moveBlasts; `camp.bl` steps since
// each rocket was fired). Each rocket: { x0, x1 } its crater, t ms since he fired, fly its flight, hit ms since it landed (< 0 flying).
// camp.bl: one list per blasted rock, in the road's order.
const blastIx = new Map();
function blastState(road, pl, camp, now) {
  let ix = blastIx.get(road.platforms);
  if (!ix) blastIx.set(road.platforms, (ix = new Map(road.platforms.filter((p) => p.blast).map((p, i) => [p, i]))));
  const bl = camp?.bl?.[ix.get(pl)];
  return pl.blast.map(([, , x0, x1, fly], i) => {
    const steps = bl?.[i] ?? -1;
    const key = `blast${pl.x},${i}`;
    if (steps < 0) {
      clocks.delete(key);
      return null;
    }
    const t = clockOf(key, 'b', steps, now);
    return { x0, x1, t, fly: fly * STEP_MS, hit: t - fly * STEP_MS };
  });
}
// Each chunk's middle (the room takes a chunk whose middle is in a crater), and a crater's real edges, the cuts either side of it.
const blastMids = (P) => P.xs.slice(0, -1).map((x, k) => (x + P.xs[k + 1]) / 2);
function craterEdges(pl, x0, x1) {
  const P = piecesFor(pl);
  const ks = blastMids(P).flatMap((m, k) => (m > x0 && m < x1 ? [k] : []));
  return [P.xs[ks[0]], P.xs[ks[ks.length - 1] + 1]];
}
// Whole until a rocket lands (false: drawn as any floor). Then what's left as runs of the one body (no seams), clipped along the cuts with
// their broken faces, and each crater's chunks thrown up and out, turning, falling away.
function drawBlasted(g, road, pl, vx, list, camp, now) {
  const R = blastState(road, pl, camp, now);
  if (!R.some((r) => r && r.hit >= 0)) return false;
  const P = piecesFor(pl);
  const n = P.parts.length;
  const mids = blastMids(P);
  const crater = (k) => R.find((r) => r && r.hit >= 0 && mids[k] > r.x0 && mids[k] < r.x1);
  const clipRun = (a, b) => {
    const L = a === 0 ? P.farL : P.jag[a];
    const Rt = b === n ? P.farR : P.jag[b];
    g.beginPath();
    g.moveTo(L[0][0], L[0][1]);
    for (const [x, y] of L) g.lineTo(x, y);
    for (let i = Rt.length - 1; i >= 0; i--) g.lineTo(Rt[i][0], Rt[i][1]);
    g.closePath();
    g.clip();
  };
  const ofProp = (p) => {
    let k = 0;
    while (k < n - 1 && p.x >= P.xs[k + 1]) k++;
    return k;
  };
  for (let a = 0; a < n; a++) {
    const c = crater(a);
    if (c) {
      const e = c.hit / 1000;
      if (e > 1.6) continue;
      const r = seeded(pl.x + a * 31 + 7);
      const away = Math.sign(mids[a] - (c.x0 + c.x1) / 2) || 1;
      const T = { px: mids[a], py: pl.y + 20, a: away * (1.5 + r() * 3) * e, dx: away * (40 + r() * 120) * e, dy: -(140 + r() * 220) * e + 0.5 * FALL_G * e * e, alpha: clamp(1 - (e - 1) / 0.6, 0, 1) };
      g.save();
      tipIn(g, T);
      clipRun(a, a + 1);
      drawBody(g, pl, vx, list, null);
      g.restore();
      continue;
    }
    let b = a;
    while (b + 1 < n && !crater(b + 1)) b++;
    g.save();
    clipRun(a, b + 1);
    drawBody(g, pl, vx, list, null);
    if (a > 0) crackLine(g, P.jag[a], pl, 1, true);
    if (b + 1 < n) crackLine(g, P.jag[b + 1], pl, 1, true);
    g.restore();
    drawProps(g, vx, pl, list, (p) => ofProp(p) >= a && ofProp(p) <= b);
    a = b;
  }
  return true;
}
// A crater's broken edge at x burning, the rock on side d (-1 its left, 1 its right). Nov 30, later (Adrian: they floated over the hole):
// every flame on the rock, clear of the cut. Three patches across the top (back, middle, front: higher on screen is further back), two
// small ones on bits thrown further out, and embers glowing down the broken face.
function burnEdge(g, x, y, d, ms, now, seed) {
  if (ms < 0) return;
  const hot = clamp(1 - (ms - 14000) / 6000, 0, 1) * Math.min(1, ms / 250);
  for (let k = 0; k < 3; k++) glow(g, '255,110,40', x + d * (3 + k * 2), y + 12 + k * 15, 9, 0.4 * hot * (0.8 + 0.2 * Math.sin(now / 90 + k + seed)), 6);
  drawFire(g, x + d * 30, y - 5, ms - 160, now, seed + 1, 22, 0.8);
  drawFire(g, x + d * 18, y, ms, now, seed + 2, 24, 1.1);
  drawFire(g, x + d * 44, y + 4, ms - 60, now, seed + 3, 26, 1);
  drawFire(g, x + d * 92, y + 1, ms - 380, now, seed + 4, 12, 0.55);
  drawFire(g, x + d * 140, y - 3, ms - 620, now, seed + 5, 10, 0.45);
}
// Live: each rocket from the hut roof (`snow.gun`) to its crater, faster than his first, its smoke hanging along the way; the blast; the
// fire on both broken edges.
function drawRockets(g, road, pl, camp, l, right, now) {
  const [gx, gy] = road.snow.gun;
  blastState(road, pl, camp, now).forEach((r, i) => {
    if (!r) return;
    const cx = (r.x0 + r.x1) / 2;
    const ty = pl.y - 4;
    const a = Math.atan2(ty - gy, cx - gx);
    const path = (ms) => {
      const u = clamp(ms / r.fly, 0, 1) ** 1.15;
      return [mix(gx, cx, u), mix(gy, ty, u)];
    };
    const tail = (ms) => {
      const [x, y] = path(ms);
      return [x - Math.cos(a) * 15, y - Math.sin(a) * 15];
    };
    if (r.t < r.fly + TRAIL_LIFE) drawTrail(g, tail, r.t, r.fly);
    if (r.hit < 0) {
      const [x, y] = path(r.t);
      if (x > l - 60 && x < right + 60) drawRocket(g, x, y, a, now);
      return;
    }
    if (cx < l - 500 || cx > right + 500 || r.hit > Math.max(BLAST_MS, FIRE_MS)) return;
    const [e0, e1] = craterEdges(pl, r.x0, r.x1);
    const seed = (pl.x % 97) + i * 13;
    burnEdge(g, e0, pl.y, -1, r.hit, now, seed);
    burnEdge(g, e1, pl.y, 1, r.hit - 90, now, seed + 40);
    drawBlast(g, cx, pl.y, r.hit, (pl.x % 89) + i * 17 + 3);
  });
}
const tipIn = (g, T) => {
  g.translate(T.px + T.dx, T.py + T.dy);
  g.rotate(T.a);
  g.translate(-T.px, -T.py);
  if (T.alpha < 1) g.globalAlpha = T.alpha;
};
// A point drawn on the plane z, through a floor's tip.
const tipPoint = (T, vx, z, x, y) => {
  const s = sOf(z);
  const X = vx * (1 - s) + x * s - T.px;
  const Y = VY * (1 - s) + y * s - T.py;
  const c = Math.cos(T.a);
  const n = Math.sin(T.a);
  return [T.px + T.dx + X * c - Y * n, T.py + T.dy + X * n + Y * c];
};

// The brute's rock (Nov 26, rated): a crag, not a block. A narrow snowy shelf where he stands, two broken tips of rock rising behind it,
// the body flaring down in leaning facets (lit on the moon's side, dark on the other, never a ruled side), snow lying on its ledges with
// icicles, frost down its cracks, the foot lost in the cloud sea's haze. One baked picture on the play plane, drawn behind the floors.
const spireSprite = (pl) =>
  sprite(`snowspire${pl.x},${pl.y}`, [pl.x - 120, pl.y - 90, pl.w + 240, FOOT - pl.y + 92], (g) => {
    const r = seeded(pl.x * 17 + 3);
    const x0 = pl.x;
    const x1 = pl.x + pl.w;
    const y = pl.y;
    const mx = (x0 + x1) / 2;
    // The outline: crown (shelf, tips behind), then down each side in wandering steps.
    const out = [];
    out.push([x0 - 10, y + 6], [x0 - 4, y - 2], [x0 + 6, y - 8], [x0 + 20, y - 46], [x0 + 26, y - 74], [x0 + 34, y - 52], [x0 + 40, y - 30], [mx + 6, y - 58], [mx + 14, y - 82], [mx + 22, y - 60], [x1 - 8, y - 22], [x1 + 4, y - 6], [x1 + 12, y + 2], [x1 + 14, y + 8]);
    const sideR = [];
    const sideL = [];
    for (let yy = y + 14; yy < FOOT; yy += 16 + r() * 10) {
      const d = (yy - y) / (FOOT - y);
      sideR.push([x1 + 2 + d ** 0.8 * 70 + (r() - 0.5) * 14 + (r() < 0.2 ? 10 : 0), yy]);
      sideL.push([x0 - 2 - d ** 0.8 * 82 - (r() - 0.5) * 14 - (r() < 0.2 ? 10 : 0), yy]);
    }
    out.push(...sideR, [x1 + 74, FOOT + 2], [x0 - 86, FOOT + 2], ...sideL.reverse());
    g.save();
    pts(g, out);
    g.fillStyle = vfade(g, y - 80, FOOT, [[0, '#66769a'], [0.22, '#55638a'], [0.55, '#3a4562'], [1, '#141a2a']]);
    g.fill();
    g.clip();
    // Facets: leaning planes, each its own tone, lit on the left (the moon), dark on the right, no straight up-and-down edges.
    for (let k = 0; k < 16; k++) {
      const fx = x0 - 70 + r() * (pl.w + 140);
      const fy = y - 70 + r() * (FOOT - y + 40);
      const w = 18 + r() * 40;
      const h = 30 + r() * 70;
      const lean = (fx < mx ? -1 : 1) * (6 + r() * 12);
      const lit = fx < mx - 10;
      fillPts(g, lit ? `rgba(160,182,224,${(0.08 + r() * 0.14).toFixed(3)})` : `rgba(2,4,10,${(0.1 + r() * 0.2).toFixed(3)})`, [[fx, fy], [fx + w, fy + lean * 0.4], [fx + w + lean, fy + h], [fx + lean * 0.6, fy + h * 0.9]]);
      line(g, lit ? 'rgba(190,206,236,.35)' : 'rgba(2,4,10,.45)', 1, [[fx, fy], [fx + lean * 0.6, fy + h * 0.9]]);
    }
    // The moon down its left flank, the night down its right, both soft.
    g.fillStyle = 'rgba(176,196,236,.16)';
    pts(g, [[x0 - 120, y - 90], [mx - 16, y - 90], [mx - 40, FOOT], [x0 - 120, FOOT]]);
    g.fill();
    g.fillStyle = 'rgba(2,4,12,.28)';
    pts(g, [[mx + 30, y - 90], [x1 + 140, y - 90], [x1 + 140, FOOT], [mx + 10, FOOT]]);
    g.fill();
    // Cracks with frost, and snow lying on the ledges they make, icicles off them.
    for (let k = 0; k < 6; k++) {
      const cx = x0 + 6 + r() * (pl.w - 12);
      const cy = y + 30 + r() * 110;
      const len = 30 + r() * 40;
      const c = [[cx, cy]];
      for (let s = 1; s <= 4; s++) c.push([cx + (r() - 0.5) * 10 + s * 3, cy + (len * s) / 4]);
      line(g, 'rgba(4,6,12,.35)', 0.9, c);
      line(g, 'rgba(200,214,240,.18)', 0.6, c.map(([a, b]) => [a + 1, b]));

    }
    // The foot lost in the haze over the clouds.
    g.fillStyle = vfade(g, y + 90, FOOT, [[0, 'rgba(36,46,74,0)'], [1, 'rgba(36,46,74,.9)']]);
    g.fillRect(x0 - 130, y + 90, pl.w + 260, FOOT - y - 90);
    g.restore();
    // Its silhouette: moonlit down the left flank, a dark edge down the right, both wandering with the rock.
    // (sideL runs bottom to top by now: `reverse` above turned it.)
    const crown = out.slice(0, 13);
    line(g, 'rgba(196,212,242,.55)', 1.3, [crown[3], crown[2], crown[1], crown[0], ...[...sideL].reverse()].filter(([, py]) => py < y + 200));
    line(g, 'rgba(4,6,14,.32)', 1, [...crown.slice(8), ...sideR].filter(([, py]) => py < y + 200));
    // Snow on the tips, the brightest at their crowns.
    for (const [tx, ty, w] of [[x0 + 26, y - 74, 9], [mx + 14, y - 82, 10]]) {
      g.beginPath();
      g.moveTo(tx - w, ty + 12);
      g.quadraticCurveTo(tx - w * 0.5, ty - 2, tx, ty - 1);
      g.quadraticCurveTo(tx + w * 0.6, ty, tx + w * 0.9, ty + 10);
      g.quadraticCurveTo(tx, ty + 6, tx - w, ty + 12);
      g.fillStyle = '#e4ecf7';
      g.fill();
      line(g, 'rgba(255,255,255,.9)', 1, [[tx - w * 0.6, ty + 4], [tx, ty - 0.5], [tx + w * 0.5, ty + 2]]);
    }
    // The shelf he stands on: the snow's rounded shoulder over the rock with its pillows and icicles (the floors' own edge).
    // `built`: the shoulder straight on the rock, no dark crust band under it (that read as a gap, the shelf floating).
    snowEdge(g, x0 - 2, x1 + 2, y, r, true);
    // Its top seen from above, in front of the tips: a strip of snow that swells and dips, its ends rounding down into the rock.
    g.beginPath();
    g.moveTo(x0 - 12, y + 4);
    g.quadraticCurveTo(x0 - 8, y - 8, x0, y - 9);
    for (let x = x0; x <= x1; x += 4) g.lineTo(x, y - 9 - 2.5 * Math.sin((x - x0) * 0.09) - (x > mx - 20 && x < mx + 10 ? 2 : 0));
    g.quadraticCurveTo(x1 + 10, y - 8, x1 + 14, y + 5);
    g.closePath();
    g.fillStyle = vfade(g, y - 13, y + 1, [[0, '#c3d0e4'], [0.6, '#dfe8f5'], [1, '#eef3fa']]);
    g.fill();
  });

// Every floor and what stands on it, higher floors first (further back), each floor's props after it, the farthest first.
export function drawSnowFloors(g, road, l, right, camp = null, now = 0) {
  const vx = (l + right) / 2;
  const { floors } = dressing(road);
  const joins = joinsOf(road, camp, now);
  // The line's tower and its deck (Nov 27), behind the floors: its legs go down past them into the clouds.
  const s = road.snow;
  if (s.tower && s.tower + 200 > l && s.tower - 200 < right) drawTower(g, vx, s.tower, road.platforms.find((p) => p.deck) ?? null);
  for (const [pl, list] of floors) {
    // The hotel back's iron and roof (Nov 27) are in its picture (factory.js).
    if (pl.x + pl.w + 120 < l || pl.x - 120 > right || pl.deck || pl.esc || pl.roof || pl.depot) continue;
    if (pl.perch) {
      stamp(g, spireSprite(pl));
      continue;
    }
    if (pl.bridge) {
      drawBridge(g, road, pl, vx, list, now);
      continue;
    }
    if (pl.site) {
      drawSlab(g, pl, vx, road);
      drawProps(g, vx, pl, list, (p) => !(p.k === 'chute' && road.snow.hideChute));
      continue;
    }
    if (pl.blast && drawBlasted(g, road, pl, vx, list, camp, now)) continue;
    const C = tipClock(road, camp, pl, now);
    if (C) {
      drawBreaking(g, pl, vx, list, C, now, null, joins.get(pl));
      continue;
    }
    g.save();
    slope(g, pl);
    drawBody(g, pl, vx, list, isYard(pl, road.snow) ? road.snow.wall : null, joins.get(pl));
    g.restore();
    drawProps(g, vx, pl, list, (p) => !(p.x + (p.w ?? 0) + 140 < l || p.x - 140 > right || (p.k === 'chute' && road.snow.hideChute) || (p.of && tipClock(road, camp, p.of, now))));
    for (const p of list) if (p.k === 'fence') pierSides(g, vx, p);
  }
  // Nov 28: the truck depot after the sewer (depot.js).
  drawDepot(g, road, l, right, vx, now);
}

// ---------- The forest ----------
// Nov 16, second pass (Adrian: the pines were too sharp, too dense and all alike): soft rounded tiers like loaded skirts with a scalloped
// hem and a rounded top; the snow lies on each tier's shoulders, thicker on the moon's side (left), over a blue shadow. Snow, shadow and
// needles are the tier's own outline shifted down and right inside it, so the snow always follows the bough. `narrow`: a tall slim fir.
// `far`: flat haze colours, no outline, for the rows behind.
function tierPath(g, cx, yy, w, th, drops) {
  const n = drops.length;
  g.beginPath();
  g.moveTo(cx - w, yy - th * 0.12);
  g.bezierCurveTo(cx - w * 0.82, yy - th * 0.6, cx - w * 0.32, yy - th, cx, yy - th);
  g.bezierCurveTo(cx + w * 0.32, yy - th, cx + w * 0.82, yy - th * 0.6, cx + w, yy - th * 0.12);
  for (let j = 1; j <= n; j++) {
    const a = cx + w - (2 * w * (j - 1)) / n;
    const b = cx + w - (2 * w * j) / n;
    g.quadraticCurveTo((a + b) / 2, yy + th * drops[j - 1], b, j === n ? yy - th * 0.12 : yy);
  }
  g.closePath();
}
// Fill a shape with snow on its top: snow, then its blue shadow, then the green body, each shifted down and right inside the shape.
function snowLoaded(g, path, green, snow, shade, sx, sy) {
  g.save();
  path(0, 0);
  g.clip();
  g.fillStyle = snow;
  g.fill();
  path(sx * 0.55, sy * 0.7);
  g.fillStyle = shade;
  g.fill();
  path(sx, sy);
  g.fillStyle = green;
  g.fill();
  g.restore();
}
function fir(g, x, y, h, r, far = 0, narrow = 0) {
  if (!far) contact(g, x, y, h * 0.3, 0.42);
  const lean = (r() - 0.5) * 0.04;
  const greens = far ? ['#1b2b40', '#1f3149'] : ['#0c1a22', '#11242b'];
  const snow = far ? '#8a9fbf' : '#e8f0fa';
  const shade = far ? '#4f6283' : '#8ea3c4';
  g.fillStyle = far ? '#151d2b' : '#1c140e';
  g.fillRect(x - 2.6, y - h * 0.2, 5.2, h * 0.21);
  const tiers = (narrow ? 5 : 4) + Math.floor(h / (narrow ? 55 : 70));
  const th = h * (narrow ? 0.2 : 0.26);
  const spread = narrow ? 0.2 : 0.32;
  for (let k = 0; k < tiers; k++) {
    const u = k / (tiers - 1);
    const yy = mix(y - h * 0.12, y - h + th, u);
    const w = h * spread * (1 - u * 0.72) * (0.9 + r() * 0.2) + 4;
    const cx = x + lean * (y - yy);
    // Random values first, then the path (art-upgrade: a seeded call inside a path draws a new shape each time).
    const drops = Array.from({ length: Math.max(3, Math.round(w / 10)) }, () => 0.1 + r() * 0.12);
    const path = (dx, dy) => tierPath(g, cx + dx, yy + dy, w, th, drops);
    snowLoaded(g, path, greens[k % 2], snow, shade, w * 0.09, th * 0.36);
    if (far) continue;
    path(0, 0);
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.lineJoin = 'round';
    g.stroke();
    // The odd icicle off a lobe.
    if (r() < 0.35) {
      const ix = cx + (r() - 0.5) * w * 1.4;
      fillPts(g, 'rgba(210,226,246,.9)', [[ix - 1, yy + th * 0.06], [ix + 1, yy + th * 0.06], [ix, yy + th * 0.06 + 3 + r() * 4]]);
    }
  }
}
// A lone pine for the open stretches: a tall kinked trunk, branches out to flat rounded pads, each pad's top under snow.
function pine(g, x, y, h, r) {
  contact(g, x, y, 40, 0.4);
  const kink = (r() - 0.5) * h * 0.14;
  const ty = y - h * 0.8;
  const trunkAt = (by) => x + kink * 1.6 * ((y - by) / (y - ty));
  const tx = trunkAt(ty);
  ink(g, '#2a1e16', () => {
    g.moveTo(x - 4.5, y);
    g.quadraticCurveTo(x + kink - 3, y - h * 0.42, tx - 1.8, ty);
    g.lineTo(tx + 1.8, ty);
    g.quadraticCurveTo(x + kink + 3, y - h * 0.42, x + 4.5, y);
    g.closePath();
  }, 1.3);
  const pads = [];
  const sides = 2 + Math.floor(r() * 2);
  for (let k = 0; k < sides; k++) {
    const by = y - h * (0.5 + k * 0.1);
    const side = k % 2 ? 1 : -1;
    pads.push({ bx: trunkAt(by), by, px: trunkAt(by) + side * h * (0.15 + r() * 0.08), py: by - h * (0.06 + r() * 0.05), pw: h * (0.12 + r() * 0.05) });
  }
  pads.push({ bx: tx, by: ty + 6, px: tx + (r() - 0.5) * 8, py: ty - h * 0.04, pw: h * (0.2 + r() * 0.05) });
  for (const p of pads) {
    line(g, INK, 3.4, [[p.bx, p.by], [p.px, p.py + 2]]);
    line(g, '#2a1e16', 1.8, [[p.bx, p.by], [p.px, p.py + 2]]);
    const n = 3 + Math.floor(r() * 2);
    p.blobs = Array.from({ length: n }, (_, j) => [p.px + (j / (n - 1) - 0.5) * p.pw * 1.3, p.py + (r() - 0.5) * p.pw * 0.2, p.pw * (0.42 + r() * 0.14)]);
  }
  for (const p of pads) {
    const path = (dx, dy) => {
      g.beginPath();
      for (const [bx, by, br] of p.blobs) {
        g.moveTo(bx + dx + br, by + dy);
        g.ellipse(bx + dx, by + dy, br, br * 0.62, 0, 0, TAU);
      }
    };
    // Outline at twice the width, then the fills cover its inner half and every seam between the blobs.
    path(0, 0);
    g.strokeStyle = INK;
    g.lineWidth = 2.4;
    g.stroke();
    snowLoaded(g, path, '#0f2026', '#e8f0fa', '#8ea3c4', p.pw * 0.08, p.pw * 0.22);
  }
}
// A dead birch, pale with black marks, its top snapped off, two bare limbs with a line of snow along each.
function birch(g, x, y, h, r) {
  contact(g, x, y, 18, 0.35);
  const top = y - h;
  ink(g, '#c8ccd2', () => pts(g, [[x - 4, y], [x - 2.6, top + 8], [x - 1, top], [x + 1.6, top + 6], [x + 2.6, top + 4], [x + 4, y]]), 1.2);
  g.fillStyle = 'rgba(90,110,140,.35)';
  g.fillRect(x + 0.6, top + 6, 3, h - 6);
  for (let k = 0; k < h / 9; k++) {
    g.fillStyle = '#1a1c20';
    g.fillRect(x - 3.5 + r() * 2, top + 8 + r() * (h - 12), 2 + r() * 4, 1 + r() * 1.4);
  }
  for (const [u, s, len] of [[0.35, -1, 26], [0.55, 1, 20], [0.72, -1, 14]]) {
    const by = top + h * u;
    const ex = x + s * len;
    const ey = by - len * 0.5;
    line(g, INK, 2.6, [[x, by], [ex, ey]]);
    line(g, '#b8bcc4', 1.4, [[x, by], [ex, ey]]);
    line(g, '#f2f7fe', 1.2, [[x + s * 2, by - 1.4], [ex, ey - 1.2]]);
    line(g, INK, 1.2, [[x + s * len * 0.6, by - len * 0.3], [x + s * len * 0.8, by - len * 0.65]]);
  }
}
// A shrub buried in snow: a white mound, black twigs through it, a few red berries.
function bush(g, x, y, w, r) {
  contact(g, x, y, w * 0.6, 0.3);
  g.strokeStyle = '#141414';
  g.lineWidth = 1.1;
  g.beginPath();
  for (let k = 0; k < 9; k++) {
    const bx = x - w * 0.4 + r() * w * 0.8;
    g.moveTo(bx, y - 4);
    g.lineTo(bx + (r() - 0.5) * 10, y - w * 0.45 - r() * 10);
  }
  g.stroke();
  ink(g, '#e8f0fa', () => {
    g.moveTo(x - w / 2, y + 1);
    g.quadraticCurveTo(x - w * 0.5, y - w * 0.35, x - w * 0.1, y - w * 0.36);
    g.quadraticCurveTo(x + w * 0.3, y - w * 0.46, x + w * 0.5, y + 1);
    g.closePath();
  }, 1.1);
  fillPts(g, 'rgba(140,162,196,.6)', [[x - w / 2, y + 1], [x + w * 0.5, y + 1], [x + w * 0.3, y - w * 0.12], [x - w * 0.3, y - w * 0.1]]);
  for (let k = 0; k < 5; k++) ell(g, '#b8261c', x - w * 0.3 + r() * w * 0.6, y - w * 0.2 - r() * w * 0.2, 1.3, 1.3);
}
// A frosted fern: arched fronds, each a stem with rime-white leaflets (the jungle touch).
function fern(g, x, y, s, r) {
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k - 2) * 0.42 + (r() - 0.5) * 0.15;
    const len = s * (0.8 + r() * 0.4);
    const ex = x + Math.cos(a) * len;
    const ey = y + Math.sin(a) * len * 0.8;
    const cx = x + Math.cos(a) * len * 0.5;
    const cy = y + Math.sin(a) * len * 0.8 - len * 0.2;
    g.strokeStyle = '#2a4a46';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(cx, cy, ex, ey + len * 0.25);
    g.stroke();
    for (let j = 1; j < 9; j++) {
      const u = j / 9;
      const px = (1 - u) * (1 - u) * x + 2 * (1 - u) * u * cx + u * u * ex;
      const py = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * cy + u * u * (ey + len * 0.25);
      const l = (1 - u) * s * 0.22 + 2;
      for (const side of [-1, 1]) fillPts(g, j % 2 ? '#dfeaf6' : '#b8cce4', [[px, py], [px + side * l * 0.9, py - l * 0.4], [px + side * l * 0.3, py + 1]]);
    }
  }
}
// A broad leaf plant gone stiff with frost, its big leaves drooping under snow (the other jungle touch).
function broadleaf(g, x, y, s, r) {
  for (let k = 0; k < 4; k++) {
    const a = -Math.PI / 2 + (k - 1.5) * 0.55;
    const len = s * (0.8 + r() * 0.3);
    const tx = x + Math.cos(a) * len;
    const ty = y + Math.sin(a) * len * 0.7 + len * 0.3;
    line(g, '#24403a', 1.4, [[x, y], [x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.6]]);
    const mx = x + Math.cos(a) * len * 0.5;
    const my = y + Math.sin(a) * len * 0.6;
    ink(g, '#1c3a34', () => {
      g.moveTo(mx, my);
      g.quadraticCurveTo(mx + Math.cos(a - 0.9) * len * 0.5, my + Math.sin(a - 0.9) * len * 0.5, tx, ty);
      g.quadraticCurveTo(mx + Math.cos(a + 0.9) * len * 0.5, my + Math.sin(a + 0.9) * len * 0.5, mx, my);
    }, 1.1);
    line(g, 'rgba(160,190,200,.5)', 0.8, [[mx, my], [tx, ty]]);
    // Snow on its upper face, rime on the rim.
    fillPts(g, 'rgba(236,243,252,.9)', [[mx, my], [mx + Math.cos(a - 0.6) * len * 0.35, my + Math.sin(a - 0.6) * len * 0.35 - 2], [tx, ty - 1], [mx + Math.cos(a) * len * 0.2, my + Math.sin(a) * len * 0.2]]);
  }
}
// Ice spikes: a cluster of long clear crystals out of the ground, one face lit, one dark, a cold glint.
function iceSpikes(g, x, y, s, r) {
  contact(g, x, y, s * 0.6, 0.3);
  const n = 3 + Math.floor(r() * 4);
  for (let k = 0; k < n; k++) {
    const a = -Math.PI / 2 + (k - (n - 1) / 2) * 0.32 + (r() - 0.5) * 0.2;
    const len = s * (0.5 + r() * 0.7) * (k === Math.floor(n / 2) ? 1.3 : 1);
    const w = s * 0.09 + r() * s * 0.05;
    const bx = x + (k - (n - 1) / 2) * w * 1.1;
    const tx = bx + Math.cos(a) * len;
    const ty = y + Math.sin(a) * len;
    const nx = Math.cos(a + Math.PI / 2) * w;
    const ny = Math.sin(a + Math.PI / 2) * w;
    const mx = bx + Math.cos(a) * len * 0.82;
    const my = y + Math.sin(a) * len * 0.82;
    ink(g, '#9fc4e6', () => pts(g, [[bx - nx, y - ny], [mx - nx, my - ny], [tx, ty], [mx + nx, my + ny], [bx + nx, y + ny]]), 1.1);
    fillPts(g, 'rgba(235,246,255,.85)', [[bx - nx, y - ny], [mx - nx, my - ny], [tx, ty], [mx - nx * 0.1, my - ny * 0.1], [bx - nx * 0.1, y - ny * 0.1]]);
    fillPts(g, 'rgba(60,100,150,.45)', [[bx + nx * 0.2, y + ny * 0.2], [mx + nx * 0.2, my + ny * 0.2], [tx, ty], [mx + nx, my + ny], [bx + nx, y + ny]]);
    line(g, 'rgba(255,255,255,.9)', 0.7, [[bx - nx * 0.5, y - ny * 0.5 - 2], [mx - nx * 0.5, my - ny * 0.5]]);
  }
  ell(g, '#eef3fa', x, y - 1, s * 0.5, 2.4);
}
// Frozen grass through the snow, rime-white at the tips.
function grassTuft(g, x, y, r) {
  g.lineCap = 'round';
  for (let k = 0; k < 7; k++) {
    const h = 5 + r() * 9;
    const lx = x + (k - 3) * 1.8;
    const tx = lx + (r() - 0.4) * 5;
    line(g, k % 2 ? '#7d7a62' : '#9e9a7c', 1, [[lx, y + 1], [tx, y - h]]);
    line(g, '#f2f7fe', 1, [[tx + (lx - tx) * 0.3, y - h * 0.7], [tx, y - h]]);
  }
  g.lineCap = 'butt';
}

// ---------- Props (behind the floors, so posts and trunks go down into the snow) ----------
function rock(g, x, y, w, r) {
  contact(g, x, y, w * 0.7);
  const h = w * (0.45 + r() * 0.25);
  ink(g, '#28324a', () => pts(g, [[x - w / 2, y + 2], [x - w * 0.42, y - h * 0.6], [x - w * 0.1, y - h], [x + w * 0.3, y - h * 0.88], [x + w / 2, y - h * 0.3], [x + w * 0.48, y + 2]]), 1.6);
  fillPts(g, 'rgba(120,140,175,.35)', [[x + w * 0.3, y - h * 0.88], [x + w / 2, y - h * 0.3], [x + w * 0.4, y - h * 0.2], [x + w * 0.2, y - h * 0.7]]);
  ink(g, '#e8f0fa', () => pts(g, [[x - w * 0.44, y - h * 0.58], [x - w * 0.1, y - h * 1.04], [x + w * 0.32, y - h * 0.92], [x + w * 0.2, y - h * 0.74], [x - w * 0.1, y - h * 0.82], [x - w * 0.36, y - h * 0.5]]), 1.2);
}
// The guard's tent (Nov 16, Adrian: Area 4's trappers' tent instead of the hut): art.js's tent, cooled to the night, a load of snow
// along its ridge and down the side, a drift banked against it, a lantern lit inside.
function tent(g, x, y) {
  contact(g, x + 10, y, 120, 0.5);
  g.save();
  g.translate(x, y);
  paintTent(g);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = 'rgba(18,28,58,.5)';
  g.fillRect(-120, -140, 240, 150);
  g.globalCompositeOperation = 'source-over';
  // Snow on the ridge and the side running back, a cornice off the front.
  ink(g, '#eef3fa', () => {
    g.moveTo(-14, -100);
    g.lineTo(-6, -108);
    g.lineTo(36, -116);
    g.quadraticCurveTo(70, -70, 102, -8);
    g.lineTo(92, -10);
    g.quadraticCurveTo(62, -60, 30, -104);
    g.lineTo(-4, -98);
    g.closePath();
  }, 1.2);
  fillPts(g, 'rgba(140,162,196,.7)', [[30, -104], [92, -10], [80, -14], [28, -98]]);
  for (let k = 0; k < 6; k++) fillPts(g, 'rgba(210,226,246,.9)', [[-40 + k * 8, -104 + k * 13 + 30], [-38 + k * 8, -104 + k * 13 + 30], [-39 + k * 8, -96 + k * 13 + 34]]);
  // The drift along its foot.
  ink(g, '#e6edf8', () => {
    g.moveTo(-96, 2);
    g.quadraticCurveTo(-60, -14, -20, -4);
    g.quadraticCurveTo(40, -10, 108, 2);
    g.closePath();
  }, 1);
  g.restore();
}
// The fire's circle: stones, crates to sit on, a card game, a kettle on its tripod. The flames are live.
function camp(g, x, y, r) {
  contact(g, x, y, 90, 0.5);
  ell(g, 'rgba(30,20,14,.5)', x, y - 1, 34, 5);
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI;
    ink(g, '#3a4258', () => g.ellipse(x - Math.cos(a) * 30, y - 2 - Math.sin(a) * 3, 6, 4.5, 0, 0, TAU), 1.2);
    ell(g, '#e8f0fa', x - Math.cos(a) * 30, y - 6 - Math.sin(a) * 3, 4, 1.4);
  }
  for (const [dx, a] of [[-12, -0.3], [10, 0.35]]) {
    g.save();
    g.translate(x + dx, y - 6);
    g.rotate(a);
    ink(g, '#3e2a18', () => g.roundRect(-16, -3, 32, 6, 3), 1.2);
    g.restore();
  }
  // The tripod and kettle.
  line(g, '#1a1410', 2.4, [[x - 22, y - 2], [x, y - 54]]);
  line(g, '#1a1410', 2.4, [[x + 22, y - 2], [x, y - 54]]);
  line(g, '#1a1410', 1, [[x, y - 54], [x, y - 36]]);
  ink(g, '#2a2e36', () => {
    g.moveTo(x - 8, y - 22);
    g.quadraticCurveTo(x - 10, y - 36, x, y - 36);
    g.quadraticCurveTo(x + 10, y - 36, x + 8, y - 22);
    g.closePath();
  }, 1.4);
  // Crates, one with a hand of cards and a bottle, the other with a hat left on it.
  for (const [cx, w, h] of [[x - 74, 30, 24], [x + 66, 34, 22]]) {
    ink(g, '#6a4a2c', () => g.rect(cx - w / 2, y - h, w, h), 1.4);
    g.fillStyle = 'rgba(0,0,0,.25)';
    g.fillRect(cx - w / 2 + 2, y - h + 7, w - 4, 1);
    g.fillRect(cx - w / 2 + 2, y - h + 15, w - 4, 1);
    ell(g, '#eef3fa', cx, y - h, w * 0.4, 1.6);
  }
  for (let k = 0; k < 4; k++) {
    g.save();
    g.translate(x + 56 + k * 5, y - 23);
    g.rotate((k - 1.5) * 0.25);
    ink(g, '#f2ece0', () => g.rect(-2, -3.5, 4, 6), 0.6);
    g.restore();
  }
  ink(g, '#2a4a2a', () => g.roundRect(x + 76, y - 38, 6, 16, 2), 1);
  ink(g, '#2e2f37', () => {
    g.ellipse(x - 74, y - 26, 12, 2.4, 0, 0, TAU);
  }, 1);
  ink(g, '#2e2f37', () => g.rect(x - 80, y - 34, 12, 8), 1);
  void r;
}
// The canopy he landed with, stuffed under a rock and half covered.
// On the tower's roof (Nov 27) a sandbag holds it down where a rock did in the snow.
function chute(g, x, y, r, roof = false) {
  ink(g, '#1f2620', () => {
    g.moveTo(x - 34, y + 1);
    g.quadraticCurveTo(x - 30, y - 16, x - 6, y - 14);
    g.quadraticCurveTo(x + 4, y - 22, x + 18, y - 10);
    g.lineTo(x + 26, y + 1);
    g.closePath();
  }, 1.4);
  line(g, 'rgba(160,180,140,.4)', 1, [[x - 26, y - 8], [x + 10, y - 12]]);
  for (let k = 0; k < 4; k++) line(g, '#c9c4b0', 0.5, [[x - 30 + k * 4, y], [x - 46 - k * 6, y - 2 + k]]);
  if (roof) {
    ink(g, '#6b6450', () => g.roundRect(x - 8, y - 11, 26, 11, 4), 1.3);
    line(g, 'rgba(40,36,28,.5)', 0.8, [[x - 2, y - 10], [x - 1, y - 1]]);
    ell(g, '#eef3fa', x + 5, y - 11, 11, 1.6);
  } else rock(g, x + 4, y, 46, r);
  ell(g, '#eef3fa', x - 14, y - 12, 10, 2);
}
// The yard's wall (Adrian, Nov 16: just right for a double jump, says the yard is private, looks like a wall that wraps round the
// building): a corner pier over the road's `risers` (60 wide, 130 up), its plate reading THE / CROWN (Adrian's words), and the wall's run
// behind the yard from the pier back to the factory's corner, a little lower and in shade, so the two read as one wall round the yard.
// Brick on a dressed stone plinth, stone quoins, a stepped cap with a small gold crown, coping, snow, icicles. Look mine.
const STONE = '#5d6270';
function wallBody(g, x0, x1, top, y, r, shade) {
  g.save();
  g.beginPath();
  g.rect(x0, top, x1 - x0, y - top);
  g.clip();
  brick(g, x0, top, x1, y, r);
  // The plinth: a course of dressed stone at the foot.
  for (let x = x0 - r() * 14; x < x1; x += 18 + r() * 8) {
    ink(g, r() < 0.5 ? '#4b505b' : '#545966', () => g.rect(x, y - 14, 22, 14), 0.8);
    g.fillStyle = 'rgba(190,205,230,.18)';
    g.fillRect(x + 1, y - 13.4, 20, 1);
  }
  g.fillStyle = vfade(g, top, y, [[0, `rgba(10,14,24,${shade})`], [0.7, `rgba(10,14,24,${shade + 0.15})`], [1, `rgba(10,14,24,${shade + 0.4})`]]);
  g.fillRect(x0, top, x1 - x0, y - top);
  g.restore();
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.strokeRect(x0, top, x1 - x0, y - top);
}
// Snow along a top edge, in soft heaps, hanging a little over each end; icicles under it.
function snowTop(g, x0, x1, y, r, over = 6) {
  ink(g, '#eef3fa', () => {
    let x = x0 - over;
    g.moveTo(x, y + 1);
    g.quadraticCurveTo(x - 1, y - 7, x + 8, y - 7);
    for (x += 8; x < x1 + over - 14; x += 14 + r() * 10) g.quadraticCurveTo(x + 6, y - 10 - r() * 3, Math.min(x + 14, x1 + over - 8), y - 7 - r() * 2);
    g.quadraticCurveTo(x1 + over + 1, y - 7, x1 + over, y + 1);
    g.closePath();
  }, 1.2);
  g.fillStyle = 'rgba(150,175,215,.35)';
  g.fillRect(x0 - over + 2, y - 1, x1 - x0 + over * 2 - 4, 1.2);
  for (let ix = x0 + 4 + r() * 6; ix < x1 - 2; ix += 9 + r() * 12) fillPts(g, '#cfe0f5', [[ix - 1.4, y + 1], [ix + 1.4, y + 1], [ix, y + 4 + r() * 8]]);
}
// Stone quoins up a corner: long and short blocks in turn.
function quoins(g, x, top, y, dir, r) {
  for (let yy = y - 14, k = 0; yy > top + 4; yy -= 12, k++) {
    const w = k % 2 ? 9 : 15;
    const bx = dir > 0 ? x : x - w;
    ink(g, r() < 0.5 ? '#666b76' : '#5f6470', () => g.rect(bx, yy - 12, w, 12), 0.8);
    g.fillStyle = 'rgba(190,205,230,.22)';
    g.fillRect(bx + 0.8, yy - 11.4, w - 1.6, 1);
  }
}
// Nov 26 (Adrian: "make the wall better and enhance it"): the yard's wall is a pier with depth now. Its front (here) on the plane PIER_DZ
// in front of the play line, its side carried round the corner live (`pierSides`), its cap's top seen from above with the snow on it.
// No ruled outline: the brick's own shade and a moonlit edge give its shape; a frost bloom where it meets the snow, cracks with snow caught
// in them, an iron lantern on a bracket burning warm, drifts banked against its foot both sides, icicles off the cap. Shapes mine.
const PIER_TOP = 130;
function fence(g, x, y, r) {
  const x0 = x - 30;
  const x1 = x + 30;
  const top = y - PIER_TOP;
  g.save();
  g.beginPath();
  g.rect(x0, top, x1 - x0, y - top);
  g.clip();
  brick(g, x0, top, x1, y, r);
  // The moon on its left edge, the night down its right, darker at the foot.
  g.fillStyle = vfade(g, top, y, [[0, 'rgba(10,14,24,.05)'], [0.75, 'rgba(10,14,24,.2)'], [1, 'rgba(10,14,24,.5)']]);
  g.fillRect(x0, top, x1 - x0, y - top);
  g.fillStyle = 'rgba(180,198,232,.22)';
  g.fillRect(x0, top, 5, y - top);
  g.fillStyle = 'rgba(6,8,14,.3)';
  g.fillRect(x1 - 7, top, 7, y - top);
  // Two cracks down through the courses, snow caught on their ledges.
  for (const [cx, cy, len] of [[x0 + 14 + r() * 8, top + 26, 36], [x1 - 18 - r() * 6, top + 70, 28]]) {
    const pts = [[cx, cy]];
    for (let k = 1; k <= 4; k++) pts.push([cx + (r() - 0.5) * 7, cy + (len * k) / 4]);
    line(g, 'rgba(6,8,14,.75)', 1.1, pts);
    line(g, 'rgba(190,206,236,.3)', 0.7, pts.map(([px, py]) => [px + 0.9, py]));
    ell(g, 'rgba(236,242,252,.8)', pts[2][0] + 1, pts[2][1] - 0.6, 2.4, 0.7);
  }
  // Frost blooming up from the snow.
  for (let k = 0; k < 16; k++) ell(g, `rgba(226,236,250,${(0.25 + r() * 0.35).toFixed(2)})`, x0 + r() * 60, y - r() * 26 * r(), 2 + r() * 4, 1 + r() * 2);
  g.restore();
  // The plinth: a course of dressed stone at the foot, its top lit.
  for (let bx = x0 - 2, k = 0; bx < x1 + 2; bx += 15, k++) {
    g.fillStyle = k % 2 ? '#4b505b' : '#545966';
    g.fillRect(bx, y - 14, 15, 14);
    g.fillStyle = 'rgba(190,205,230,.22)';
    g.fillRect(bx, y - 14, 15, 1.2);
    g.fillStyle = 'rgba(6,8,14,.55)';
    g.fillRect(bx, y - 14, 0.9, 14);
  }
  quoins(g, x0, top, y, 1, r);
  quoins(g, x1, top, y, -1, r);
  // The stepped cap: a stone slab overhanging, a second step on it, snow pillowed over both with icicles.
  g.fillStyle = STONE;
  g.fillRect(x0 - 5, top - 6, 70, 7);
  g.fillStyle = 'rgba(205,216,236,.35)';
  g.fillRect(x0 - 5, top - 6, 70, 1.2);
  g.fillStyle = 'rgba(6,8,14,.45)';
  g.fillRect(x0 - 5, top, 70, 2.2);
  g.fillStyle = '#6a6f7a';
  g.fillRect(x0 - 1, top - 12, 62, 6);
  snowTop(g, x0 - 1, x1 + 1, top - 12, r, 4);
  // The lantern on its bracket off the cap's right end, warm, a cap of snow on its roof.
  const lx = x1 + 12;
  const ly = top + 18;
  line(g, '#15161a', 2.2, [[x1 - 1, top + 6], [lx + 2, top + 6], [lx + 2, ly - 9]]);
  line(g, '#15161a', 1.2, [[x1 - 1, top + 16], [lx - 2, top + 7]]);
  g.fillStyle = '#1b1c21';
  g.beginPath();
  g.moveTo(lx - 5, ly - 8);
  g.lineTo(lx + 9, ly - 8);
  g.lineTo(lx + 2, ly - 13);
  g.closePath();
  g.fill();
  ell(g, '#eef3fa', lx + 2, ly - 12, 5.5, 1.6);
  g.fillStyle = '#ffd890';
  g.fillRect(lx - 3.5, ly - 7.5, 11, 12);
  g.fillStyle = 'rgba(255,170,80,.9)';
  g.fillRect(lx - 1, ly - 4, 6, 7);
  g.fillStyle = '#1b1c21';
  for (const bx of [lx - 4, lx + 1.5, lx + 7]) g.fillRect(bx, ly - 8, 1.2, 13);
  g.fillRect(lx - 5, ly + 4.5, 14, 2);
  const cy = top - 17;
  ink(g, '#c9a24a', () => {
    g.moveTo(x - 8, cy + 2);
    g.lineTo(x - 8, cy - 6);
    g.lineTo(x - 4, cy - 2);
    g.lineTo(x, cy - 9);
    g.lineTo(x + 4, cy - 2);
    g.lineTo(x + 8, cy - 6);
    g.lineTo(x + 8, cy + 2);
    g.closePath();
  }, 1.1);
  g.fillStyle = 'rgba(255,240,190,.5)';
  g.fillRect(x - 7, cy, 14, 1);
  ell(g, '#eef3fa', x, cy + 2.4, 10, 2.2);
  // The plate.
  ink(g, '#1c2230', () => g.rect(x - 19, y - 97, 38, 22), 1.2);
  g.strokeStyle = 'rgba(201,162,74,.6)';
  g.lineWidth = 0.7;
  g.strokeRect(x - 17, y - 95, 34, 18);
  g.fillStyle = '#d9b45a';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '900 6px Sora, sans-serif';
  g.fillText('THE', x, y - 90.5);
  g.font = '900 8px Sora, sans-serif';
  g.fillText('CROWN', x, y - 82);
  // Drifts banked against its foot both sides, lit along their crests.
  for (const [dx, w, h] of [[x0 - 10, 26, 9], [x1 + 12, 22, 7]]) {
    g.beginPath();
    g.moveTo(dx - w, y + 1);
    g.quadraticCurveTo(dx - w * 0.4, y - h * 1.2, dx + (dx < x ? 10 : -10), y - h * 1.6);
    g.lineTo(dx + (dx < x ? 10 : -10), y + 1);
    g.closePath();
    g.fillStyle = '#dbe5f3';
    g.fill();
    line(g, 'rgba(255,255,255,.95)', 1, [[dx - w * 0.8, y - h * 0.4], [dx - w * 0.3, y - h * 1.15], [dx + (dx < x ? 9 : -9), y - h * 1.55]]);
  }
}
// The pier's side and its cap's top, live (they turn with the camera): the side the brick's own colour carried round the corner in the
// night's shade with its courses, the cap's side stone, the top snow. Drawn over the front's sprite's edge, so no seam shows.
function pierSides(g, vx, p) {
  const x0 = p.x - 30;
  const x1 = p.x + 30;
  const y = p.y;
  const top = y - PIER_TOP;
  const at = (x, yy, z) => pr(vx, x, yy, z);
  const side = vx > x1 ? x1 : vx < x0 ? x0 : null;
  if (side !== null) {
    const f = [at(side, top, -PIER_DZ), at(side, top, PIER_DZ), at(side, y, PIER_DZ), at(side, y, -PIER_DZ)];
    quad(g, [f[0], f[1], f[2], f[3]], side === x1 ? '#3a2a26' : '#5a443c');
    for (let yy = top + 8; yy < y - 14; yy += 8) line(g, 'rgba(8,8,12,.5)', 0.7, [at(side, yy, -PIER_DZ), at(side, yy, PIER_DZ)]);
    const c = [at(side, y - 14, -PIER_DZ), at(side, y - 14, PIER_DZ), at(side, y, PIER_DZ), at(side, y, -PIER_DZ)];
    quad(g, c, '#3c4049');
    const cs = side === x1 ? x1 + 5 : x0 - 5;
    quad(g, [at(cs, top - 6, -PIER_DZ - 3), at(cs, top - 6, PIER_DZ + 3), at(cs, top + 1, PIER_DZ + 3), at(cs, top + 1, -PIER_DZ - 3)], '#4a4e58');
  }
  // The cap's top, seen from above: snow, with a lit back edge.
  const ty = top - 19;
  const q = [at(x0 - 3, ty, -PIER_DZ - 2), at(x1 + 3, ty, -PIER_DZ - 2), at(x1 + 3, ty, PIER_DZ + 2), at(x0 - 3, ty, PIER_DZ + 2)];
  quad(g, q, '#e3ebf7');
  line(g, 'rgba(255,255,255,.9)', 1, [q[3], q[2]]);
  // Its glow, faint on the brick under it.
  glow(g, '255,190,110', x1 + 13, top + 20, 26, 0.35, 20);
}
// The brute's brazier (Nov 26): an oil drum on three short legs, holes punched round it glowing, a grate on top; the flames are live.
function brazier(g, x, y, r) {
  for (const dx of [-8, 0, 8]) line(g, '#141519', 2, [[x + dx * 0.7, y - 10], [x + dx, y]]);
  g.beginPath();
  g.roundRect(x - 10, y - 32, 20, 23, 2);
  g.fillStyle = '#2a2b31';
  g.fill();
  g.fillStyle = 'rgba(180,196,226,.25)';
  g.fillRect(x - 10, y - 32, 3, 23);
  g.fillStyle = 'rgba(120,58,30,.5)';
  g.fillRect(x - 6, y - 22, 9, 10);
  for (const ry of [y - 29, y - 15]) {
    g.fillStyle = '#3a3b42';
    g.fillRect(x - 10.5, ry, 21, 1.6);
  }
  for (let k = 0; k < 9; k++) ell(g, k % 3 ? '#ff9a3c' : '#ffd36a', x - 7 + (k % 3) * 7 + (r() - 0.5), y - 26 + Math.floor(k / 3) * 5, 1.1, 1.1);
  ell(g, '#120c08', x, y - 32, 10, 2.4);
  ell(g, '#ff8a2a', x, y - 32.5, 7.5, 1.4);
  ell(g, '#eef3fa', x - 13, y - 0.5, 6, 1.6);
}
// The wall's run behind the yard. Nov 16 (Adrian: it looked joined to the building; it's behind, so it should look far away): drawn at
// 0.7 size, lower, its foot sunk behind a drift, in the night's blue haze, ending at its own pier well short of the corner, so the sky
// shows between it and the building. Look mine.
const RUN_K = 0.7;
const RUN_H = 62;
const RUN_GAP = 90;
const runSprite = (s) =>
  sprite(`snowrun2${s.fence},${s.wall},${s.yard}`, [s.fence + 40, s.yard - RUN_H - 30, s.wall - s.fence, RUN_H + 34], (g) => {
    const r = seeded(s.fence * 7 + 3);
    const x0 = s.fence + 56;
    const x1 = s.wall - RUN_GAP;
    const foot = s.yard - 6;
    // Drawn at full size in a shrunk space, so its bricks and stones are smaller too.
    g.save();
    g.translate(x0, foot);
    g.scale(RUN_K, RUN_K);
    const w = (x1 - x0) / RUN_K;
    const h = RUN_H / RUN_K;
    wallBody(g, 0, w, -h, 0, r, 0.1);
    const mx = Math.round(w * 0.45);
    ink(g, 'rgba(70,46,40,.6)', () => g.rect(mx - 8, -h, 16, h), 1.2);
    quoins(g, mx - 8, -h, 0, 1, r);
    // Its own end pier, a step taller, with a cap.
    ink(g, 'rgba(70,46,40,.85)', () => g.rect(w - 18, -h - 8, 22, h + 8), 1.2);
    quoins(g, w - 18, -h - 8, 0, 1, r);
    ink(g, STONE, () => g.rect(w - 22, -h - 14, 30, 6), 1.2);
    ink(g, STONE, () => g.rect(-2, -h - 5, w - 18, 6), 1.3);
    snowTop(g, 0, w - 20, -h - 5, r, 2);
    snowTop(g, w - 22, w + 8, -h - 14, r, 2);
    g.restore();
    // The haze: the night's blue laid over it, thicker at its foot, so it sits back behind the yard.
    g.save();
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = vfade(g, foot - RUN_H - 14, foot, [[0, 'rgba(70,90,130,.42)'], [1, 'rgba(70,90,130,.62)']]);
    g.fillRect(x0 - 10, foot - RUN_H - 20, x1 - x0 + 20, RUN_H + 26);
    g.restore();
    // A drift along its foot, hazed too.
    g.fillStyle = '#b9c7dc';
    g.beginPath();
    g.moveTo(x0 - 6, foot + 6);
    for (let x = x0 - 6; x <= x1 + 10; x += 10) g.lineTo(x, foot - 3 - Math.abs(Math.sin(x * 0.05)) * 4 - r() * 2);
    g.lineTo(x1 + 10, foot + 6);
    g.closePath();
    g.fill();
  });
// Area 1's firewood (Nov 16): the chopping stump (the chopper's `x` + 28, clubfolk.js WOOD_STUMP) with split halves by it, and the pile
// the carrier stacks by the fire. Shapes mine.
function stump(g, x, y, r) {
  ink(g, '#4a3424', () => {
    g.moveTo(x - 9, y);
    g.lineTo(x - 8, y - 8);
    g.lineTo(x + 8, y - 8);
    g.lineTo(x + 9, y);
    g.closePath();
  }, 1.2);
  ell(g, '#b8946a', x, y - 8, 8, 2.2);
  g.strokeStyle = 'rgba(90,60,36,.7)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.ellipse(x, y - 8, 4.5, 1.2, 0, 0, TAU);
  g.stroke();
  for (const [dx, a] of [[14, 1.4], [19, 1.5], [-15, -1.45]]) {
    g.save();
    g.translate(x + dx, y - 1.5);
    g.rotate(a);
    ink(g, '#6b4a2e', () => g.rect(-1.5, -6, 3, 11), 0.8);
    g.restore();
  }
  ell(g, '#eef3fa', x - 12, y - 0.5, 7, 1.6);
  void r;
}
function woodpile(g, x, y, r) {
  for (let row = 0; row < 4; row++) {
    const n = 5 - row;
    for (let k = 0; k < n; k++) {
      const cx = x - (n - 1) * 4.6 + k * 9.2 + (r() - 0.5);
      const cy = y - 4 - row * 7.4;
      ink(g, '#5c4029', () => g.ellipse(cx, cy, 4.4, 3.8, 0, 0, TAU), 0.9);
      ell(g, r() < 0.5 ? '#c9a676' : '#b8946a', cx, cy, 3.2, 2.6);
    }
  }
  // Snow lying in the cracks between the logs and a thin crust on the top row (Nov 26, rated: a dome of snow over it read as a cap).
  for (let row = 0; row < 4; row++) {
    const n = 5 - row;
    for (let k = 0; k < n - 1; k++) ell(g, 'rgba(236,242,252,.85)', x - (n - 2) * 4.6 + k * 9.2, y - 7.6 - row * 7.4, 2.4, 1.1);
  }
  ell(g, '#eef3fa', x, y - 33.4, 5.5, 1.6);
  ell(g, 'rgba(238,243,250,.9)', x - 4.6, y - 26.4, 3, 1.1);
}
// What stands on the road, by x (the road's own numbers in `road.snow`). No signs (Adrian, Nov 16), but the yard wall's THE CROWN plate.
// How far back on its floor each of these stands (2.5D): the men stand at 0, in front of the tent and the fire.
const CHUTE_Z = 10;
const TENT_Z = 8;
const CAMP_Z = 6;
// The brute's brazier (Nov 26) stands at the back of his half, his woodpile by it.
const BRAZIER_Z = 7;
// The yard's wall (Nov 26, Adrian: make it better): a pier with a real depth, its front on the plane PIER_DZ in front of the play line.
const PIER_DZ = 9;
const KIT_Z = { ...LIFE_Z, shed: 13, sled: 6, ladder: 4, lantern: 7, toolbox: 3, cairn: 9, spool: 5, sandbags: 6, ammo: 10, bench: 4, nook: 3, swing: 2, crateopen: 3, shelter: 2 };
const propsOf = (road) => {
  const s = road.snow;
  const yard = road.platforms.find((pl) => isYard(pl, s));
  return [
    { k: 'chute', x: s.chute, y: s.chuteY ?? 420, z: CHUTE_Z, roof: s.chuteY != null },
    { k: 'tent', x: s.tent, y: 420, z: TENT_Z },
    { k: 'camp', x: s.fire, y: 420, z: CAMP_Z },
    { k: 'fence', x: s.fence + 30, y: s.yard, z: -PIER_DZ },
    // A drift banked along the hotel's foot on the yard, at the back of the floor (2.5D, Nov 22).
    { k: 'bank', x: s.wall, y: s.yard, z: DZ - 1.5, w: Math.min(760, (yard?.x ?? s.wall) + (yard?.w ?? 0) - s.wall) },
    ...(s.brazier ? [{ k: 'brazier', x: s.brazier, y: BRIDGE_Y, z: BRAZIER_Z }, { k: 'pile', x: s.brazier + 38, y: BRIDGE_Y, z: BRAZIER_Z + 3 }] : []),
    ...road.foes.filter((f) => f.busy === 'chop').map((f) => ({ k: 'stump', x: f.x + f.f * 28, y: f.y, z: 0 })),
    ...road.foes.filter((f) => f.busy === 'carry').map((f) => ({ k: 'pile', x: f.to + 17, y: f.y, z: 0 })),
    // The power line's poles (Nov 27), each on the floor under it; none where the tower stands.
    ...(s.line ?? []).flatMap((x) => {
      const pl = x !== s.tower && x !== s.mast && road.platforms.find((q) => !q.deck && x > q.x && x < q.x + q.w);
      return pl ? [{ k: 'pole', x, y: pl.y, z: POLE_Z }] : [];
    }),
    // Area 1's loose boulders (Nov 28), resting up the rock ramp until the overhang below them goes (`of`; the room's `barrels` then).
    ...road.platforms.flatMap((pl) =>
      (pl.rocks ?? []).map(([x]) => {
        const q = road.platforms.find((f) => x > f.x && x < f.x + f.w);
        return { k: 'boulder', x, y: q?.y ?? pl.y, z: 0, of: pl };
      }),
    ),
    // The line crew's leavings on the run's floors (Nov 27, Adrian: not boring), each at its own depth on its floor.
    // Nov 27: a third number puts it on the floor at that height (the tower's storeys stand over each other).
    ...[...(s.kit ?? []), ...(s.powder ?? [])].flatMap(([k, x, y]) => {
      const pl = road.platforms.find((q) => !q.deck && (y == null || q.y === y) && x > q.x && x < q.x + q.w);
      return pl ? [{ k, x, y: pl.y, z: KIT_Z[k] ?? 6, sl: pl.ramp ? pl.ramp / pl.w : 0 }] : [];
    }),
    // The arena dressed for the fight (Nov 27, Adrian: as much as possible, epic): floodlights at both ends aimed in, the generator on the
    // left rock, the card game's leavings on the right stub (they played on the bridge), a cable drum on the right rock. Nov 28: the heavy
    // things on rock; the junction box gone (no room on rock for it). Spots mine.
    ...(s.tower
      ? (([[ax], [bx]]) => [
          { k: 'flood', x: ax + 18, y: BRIDGE_Y, z: 8, f: 1 },
          { k: 'gen', x: ax + 92, y: BRIDGE_Y, z: 13 },
          { k: 'cards', x: bx + 120, y: BRIDGE_Y, z: 2 },
          { k: 'drum', x: bx + 186, y: BRIDGE_Y, z: 5 },
          { k: 'flood', x: bx + 265, y: BRIDGE_Y, z: 8, f: -1 },
        ])(s.split)
      : []),
  ];
};
// How thick the woods are along the road, 0-1 (Nov 16, Adrian: too dense and all alike; open stretches and thick ones): open snow where
// you land, thick woods over the hops, open round the guard's tent (the far view: the castle, William's works), woods again, thinning
// toward the factory. Spots mine.
// Nov 27 (Area 1's beats): thick over the crevasse and the creek, opening on the slope so the goats' crag shows, open round the stag and
// the tent, and the logging yard a clearing (stumps, a few trees left standing).
const WOODS = [[-400, 0.08], [700, 0.08], [880, 1], [1600, 1], [1700, 0.25], [1950, 0.25], [2150, 0.05], [2850, 0.05], [2950, 0.15], [3500, 0.15], [3650, 0.3], [6000, 0.3]];
const woods = (x) => {
  for (let i = 1; i < WOODS.length; i++) {
    if (x > WOODS[i][0]) continue;
    const [a, u] = WOODS[i - 1];
    const [b, v] = WOODS[i];
    return mix(u, v, clamp((x - a) / (b - a), 0, 1));
  }
  return WOODS[WOODS.length - 1][1];
};
// The forest on the floors, away from what's already there: a back row of firs, slim firs, pines and birches as thick as `woods`, a lone
// pine or a young fir in the open; ferns, broad leaves, bushes, ice spikes and grass along the front. Placement mine.
// Nov 26: seeded per floor, so a floor shared by both halves of the road (and the films) carries the same forest whatever else is listed;
// nothing grows on the bridge (`snow.bare`), which breaks.
const dressOf = (road) => {
  const busy = propsOf(road).map((p) => [p.x, p.k === 'pole' ? 24 : p.k === 'tent' ? 150 : p.k === 'camp' ? 120 : p.k === 'fence' ? 70 : p.k === 'stump' || p.k === 'pile' ? 30 : p.k === 'brazier' ? 40 : LIFE_ROOM[p.k] ?? 60]);
  const bare = road.snow.bare;
  const site = siteOf(road);
  const inSite = (x) => site && x > site.x0 - 30 && x < site.x1 + 30;
  const free = (x, room) => !inSite(x) && !inDepot(road, x) && !busy.some(([b, w]) => Math.abs(b - x) < w + room) && x < road.snow.wall - 60 && !(x > road.snow.fence - 40 && x < road.snow.wall) && !(bare && x > bare[0] && x < bare[1]);
  const back = [];
  const front = [];
  for (const pl of road.platforms) {
    if (pl.site || pl.depot) continue;
    const r = seeded(9091 + Math.abs(pl.x) * 3 + pl.y);
    const x1 = Math.min(pl.x + pl.w, road.snow.wall - 60);
    // A cornice (Nov 27) is overhanging snow: nothing grows on it, only ice along its ends.
    if (pl.cornice) {
      for (const x of [!rootL(pl) && pl.x + 16, !rootR(pl) && pl.x + pl.w - 16]) if (x !== false && free(x, -30) && r() < 0.7) front.push({ k: 'ice', x, y: pl.y, s: 22 + r() * 18 });
      continue;
    }
    for (let x = pl.x + 24; x < x1 - 20; x += 50 + r() * 60) {
      if (!free(x, 10)) continue;
      const t = r();
      const h = r();
      if (r() < woods(x)) {
        if (t < 0.48) back.push({ k: 'fir', x, y: pl.y, h: 120 + h * 120 });
        else if (t < 0.7) back.push({ k: 'slim', x, y: pl.y, h: 150 + h * 100 });
        else if (t < 0.85) back.push({ k: 'pine', x, y: pl.y, h: 150 + h * 80 });
        else back.push({ k: 'birch', x, y: pl.y, h: 70 + h * 60 });
      } else if (t < 0.2) back.push({ k: 'sapling', x, y: pl.y, h: 34 + h * 30 });
      else if (t < 0.27) back.push({ k: 'pine', x, y: pl.y, h: 130 + h * 70 });
    }
    for (let x = pl.x + 14; x < x1 - 10; x += 26 + r() * 46) {
      if (!free(x, -30)) continue;
      const t = r();
      const edge = x < pl.x + 50 || x > pl.x + pl.w - 50;
      if (edge && t < 0.5) front.push({ k: 'ice', x, y: pl.y, s: 26 + r() * 22 });
      else if (t < 0.25) front.push({ k: 'fern', x, y: pl.y, s: 14 + r() * 10 });
      else if (t < 0.4) front.push({ k: 'leaf', x, y: pl.y, s: 16 + r() * 10 });
      else if (t < 0.55) front.push({ k: 'bush', x, y: pl.y, w: 22 + r() * 18 });
      else if (t < 0.66) front.push({ k: 'rock', x, y: pl.y, w: 22 + r() * 24 });
      else front.push({ k: 'grass', x, y: pl.y });
    }
  }
  return [...back, ...front];
};
const BOX = { ...ARENA_BOX, ...LIFE_BOX, fir: [-100, -250, 200, 270], slim: [-70, -260, 140, 280], pine: [-110, -250, 220, 270], birch: [-50, -150, 100, 170], sapling: [-40, -80, 80, 90], ice: [-50, -70, 100, 80], fern: [-30, -36, 60, 44], leaf: [-34, -38, 68, 46], bush: [-30, -36, 60, 44], grass: [-14, -18, 28, 24], rock: [-40, -40, 80, 50], tent: [-130, -150, 260, 170], fence: [-70, -168, 140, 176], brazier: [-22, -40, 44, 44], stump: [-24, -14, 48, 18], pile: [-28, -42, 56, 46], bank: [-12, -24, 800, 30] };
const propSprite = (p, i) => {
  const b = BOX[p.k] ?? [-180, -260, 360, 280];
  return sprite(`snowprop3${p.k}${p.x},${p.y}${p.f ?? ''}`, [p.x + b[0], p.y + b[1], b[2], b[3]], (g) => {
    const r = seeded(p.x * 3 + i + 5);
    if (p.k === 'fir' || p.k === 'sapling') fir(g, p.x, p.y, p.h, r);
    else if (p.k === 'slim') fir(g, p.x, p.y, p.h, r, 0, 1);
    else if (p.k === 'pine') pine(g, p.x, p.y, p.h, r);
    else if (p.k === 'birch') birch(g, p.x, p.y, p.h, r);
    else if (p.k === 'ice') iceSpikes(g, p.x, p.y, p.s, r);
    else if (p.k === 'fern') fern(g, p.x, p.y, p.s, r);
    else if (p.k === 'leaf') broadleaf(g, p.x, p.y, p.s, r);
    else if (p.k === 'bush') bush(g, p.x, p.y, p.w, r);
    else if (p.k === 'grass') grassTuft(g, p.x, p.y, r);
    else if (p.k === 'rock') rock(g, p.x, p.y, p.w, r);
    else if (p.k === 'tent') tent(g, p.x, p.y);
    else if (p.k === 'camp') camp(g, p.x, p.y, r);
    else if (p.k === 'chute') chute(g, p.x, p.y, r, p.roof);
    else if (p.k === 'fence') fence(g, p.x, p.y, r);
    else if (p.k === 'stump') stump(g, p.x, p.y, r);
    else if (p.k === 'pile') woodpile(g, p.x, p.y, r);
    else if (p.k === 'brazier') brazier(g, p.x, p.y, r);
    else if (p.k === 'bank') snowBank(g, p.x, p.y, p.w, r);
    else if (ARENA_BOX[p.k]) paintArena(g, p, r);
    else if (LIFE_BOX[p.k]) paintLife(g, p, r);
    if (p.k === 'sapling') ell(g, '#eef3fa', p.x, p.y - 2, p.h * 0.34, 3);
  });
};
// Behind the play plane, one sprite a stretch: a far rise of snow (so the open stretches have ground going away, its foot lost in the
// mist), then a row of far firs as thick as `woods`, hazy with the cold. Trees root only inside their own stretch, so none is cut at a
// seam; the haze lands only on what's drawn (`source-atop`), never on the sky.
const ROW_W = 900;
const ROW_PAD = 100;
const rise = (x) => 400 - 12 * Math.sin(x * 0.0021 + 1) - 7 * Math.sin(x * 0.0057 + 2) - 3 * Math.sin(x * 0.013);
const rowSprite = (i) =>
  sprite(`snowrow3${i}`, [i * ROW_W - ROW_PAD, 140, ROW_W + ROW_PAD * 2, 310], (g) => {
    const r = seeded(i * 71 + 13);
    const x0 = i * ROW_W;
    const x1 = x0 + ROW_W;
    g.beginPath();
    g.moveTo(x0, 450);
    for (let x = x0; x <= x1; x += 10) g.lineTo(x, rise(x));
    g.lineTo(x1, 450);
    g.closePath();
    g.fillStyle = vfade(g, 380, 450, [[0, '#5a6d92'], [0.45, 'rgba(48,62,90,.95)'], [0.75, 'rgba(36,48,72,.6)'], [1, 'rgba(36,48,72,0)']]);
    g.fill();
    g.strokeStyle = 'rgba(190,206,232,.35)';
    g.lineWidth = 1;
    g.beginPath();
    for (let x = x0; x <= x1; x += 10) g.lineTo(x, rise(x) + 0.5);
    g.stroke();
    for (let x = x0 + r() * 20; x < x1; x += 20 + r() * 34) {
      const d = woods(x);
      const t = r();
      const h = r();
      const dy = r();
      if (r() > d * 0.95 + 0.02) continue;
      fir(g, x, rise(x) + 14 + dy * 16, (110 + h * 140) * (0.55 + d * 0.45), r, 1, t < 0.35 ? 1 : 0);
    }
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = vfade(g, 140, 450, [[0, 'rgba(20,32,56,.24)'], [0.6, 'rgba(20,32,56,.42)'], [1, 'rgba(20,32,56,.62)']]);
    g.fillRect(x0 - ROW_PAD, 140, ROW_W + ROW_PAD * 2, 310);
    // Their feet thin out into the mist (Adrian, Nov 16: seen through the gaps they floated).
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = vfade(g, 392, 446, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]);
    g.fillRect(x0 - ROW_PAD, 392, ROW_W + ROW_PAD * 2, 58);
    g.globalCompositeOperation = 'source-over';
  });
// Keyed by the floors, so the film's copy of the road (drop.js, chute hidden) gets the very same forest as play. Each prop gets its depth
// on its floor (Nov 22, 2.5D): trees and the small things at the back, ice at the ends a little nearer, all behind the play line; what
// the men use (stump, pile) and the yard's wall on it. Grouped by floor, higher floors first.
const hash = (x) => {
  const v = Math.sin(x * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
const zOf = (p) => (TREES.has(p.k) ? 9 + hash(p.x) * 4 : p.k === 'ice' ? 4 + hash(p.x) * 4 : 11 + hash(p.x) * 4);
const TREES = new Set(['fir', 'slim', 'pine', 'birch', 'sapling']);
// The rock the brute waits on (Nov 26): a tall slate pillar behind his half of the bridge, drawn as a floor nobody stands on in play.
const perches = new Map();
const perchOf = (s) => {
  if (!s.perch) return [];
  let p = perches.get(s);
  if (!p) perches.set(s, (p = { x: s.perch.x - 44, y: s.perch.y, w: 88, perch: true }));
  return [p];
};
// One per floor list (Nov 30: the fight's and the run's both, so warming the run never throws the fight's away).
const dressedOf = new WeakMap();
function dressing(road) {
  let dressed = dressedOf.get(road.platforms);
  if (dressed) return dressed;
  const list = [...dressOf(road), ...propsOf(road)].map((p, i) => ({ ...p, i, z: p.z ?? zOf(p) }));
  const floors = [...road.platforms, ...perchOf(road.snow)]
    .slice()
    .sort((a, b) => a.y - b.y || !!a.cornice - !!b.cornice)
    .map((pl) => [pl, list.filter((p) => p.y === pl.y && p.x >= pl.x - 10 && p.x <= pl.x + pl.w + 10).sort((a, b) => b.z - a.z)]);
  dressed = { key: road.platforms, floors };
  dressedOf.set(road.platforms, dressed);
  return dressed;
}
export function drawSnowWorld(g, road, camp, l, right, now) {
  const s = road.snow;
  for (let i = Math.max(0, Math.floor((l - ROW_PAD) / ROW_W)); i * ROW_W - ROW_PAD < Math.min(right, s.wall); i++) stamp(g, rowSprite(i));
  drawBeams(g, l, right, now);
  // The factory's back, its corner at the road's wall, its foot on the yard.
  if (right > s.fence && l < s.wall) stamp(g, runSprite(s));
  if (right > s.wall - 40) stamp(g, backSprite(), s.wall, s.yard);
  drawSiteBack(g, road, l, right, (l + right) / 2, now);
  drawDepotBack(g, road, l, right, (l + right) / 2, now);
  void camp;
}

// ---------- Live, after the floors ----------
// Footprints behind you (`stepPrints` from the page), fading.
const prints = [];
let lastPrint = null;
export function stepPrints(me, now) {
  if (!me || !me.g || me.y > LAVA_Y) return;
  if (lastPrint && Math.abs(me.x - lastPrint.x) < 13 && lastPrint.y === me.y) return;
  lastPrint = { x: me.x, y: me.y };
  prints.push({ x: me.x + (prints.length % 2 ? 2 : -2), y: me.y, at: now, f: me.f || 1 });
  if (prints.length > 80) prints.shift();
}
export function drawSnowLive(g, road, camp, l, right, now) {
  const s = road.snow;
  // Area 1's run (Nov 30): the rockets, their smoke, the blasts, the fire.
  if (camp?.bl && s.gun) for (const bp of road.platforms) if (bp.blast) drawRockets(g, road, bp, camp, l, right, now);
  for (const p of prints) {
    if (p.x < l - 20 || p.x > right + 20) continue;
    const a = 1 - (now - p.at) / 30000;
    if (a <= 0) continue;
    g.globalAlpha = a * 0.6;
    ell(g, '#8295b6', p.x, p.y + 1.6, 3.6, 1.1, 0);
    ell(g, '#ffffff', p.x + p.f * 0.8, p.y + 0.8, 2.2, 0.5);
  }
  g.globalAlpha = 1;
  // The tent's lantern through its open flap, breathing. Tent and fire stand back on their floor (2.5D).
  const vx = (l + right) / 2;
  if (s.tent > l - 200 && s.tent < right + 200) {
    const k = 0.85 + 0.1 * Math.sin(now / 90) + 0.05 * Math.sin(now / 31);
    onPlane(g, vx, TENT_Z, () => {
      glow(g, '255,190,110', s.tent + 2, 420 - 16, 40, 0.4 * k, 26);
      glow(g, '255,190,110', s.tent - 10, 420 - 2, 70, 0.14 * k, 9);
    });
  }
  // The fire: tongues of flame, sparks, its glow on the snow, the kettle's steam.
  if (s.fire > l - 200 && s.fire < right + 200) onPlane(g, vx, CAMP_Z, () => {
    const x = s.fire;
    const y = 418;
    const k = 0.85 + 0.12 * Math.sin(now / 110) + 0.06 * Math.sin(now / 41);
    glow(g, '255,140,60', x, y - 20, 120 * k, 0.22);
    glow(g, '255,150,70', x, y, 90, 0.18, 12);
    for (let i = 0; i < 7; i++) {
      const u = (i + 0.5) / 7;
      const s1 = Math.sin(now / (90 + i * 9) + i * 1.7);
      const s2 = Math.sin(now / (37 + i * 3) + i * 2.9);
      const h = 26 * (0.6 + 0.25 * s1 + 0.15 * s2) * (1 - Math.abs(u - 0.5) * 1.2);
      const fx = x - 14 + u * 28 + Math.sin(now / 140 + i) * 1.6;
      for (const [w, c, hh] of [[5, '#c2410f', 1], [3.6, '#ff8a2a', 0.75], [2, '#ffd35c', 0.45]]) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(fx - w, y - 4);
        g.quadraticCurveTo(fx - w, y - 4 - h * hh * 0.6, fx, y - 4 - h * hh);
        g.quadraticCurveTo(fx + w, y - 4 - h * hh * 0.6, fx + w, y - 4);
        g.closePath();
        g.fill();
      }
    }
    for (let i = 0; i < 10; i++) {
      const a = ((now / 1300 + i / 10) % 1);
      g.fillStyle = `rgba(255,${Math.round(200 - a * 90)},80,${(1 - a).toFixed(2)})`;
      g.fillRect(x - 16 + ((i * 0.37) % 1) * 32 + Math.sin(a * 9 + i) * 6, y - 20 - a * 90, 1.4, 1.4);
    }
    for (let i = 0; i < 5; i++) {
      const a = ((now + i * 700) % 3500) / 3500;
      glow(g, '220,226,236', x + 4 + a * 12, y - 40 - a * 40, 2 + a * 8, (1 - a) * 0.25);
    }
  });
  // The factory's back: its lamp, its lit window, the extractor's steam.
  if (s.wall + 1200 > l && s.wall < right + 40) drawBackLive(g, s.wall, s.yard, now);
  // The brute's brazier (Nov 26): flames out of the drum, sparks, a shimmer; it goes over with its floor (Nov 27).
  brazierGone = false;
  if (s.brazier && s.brazier > l - 200 && s.brazier < right + 200) {
    const under = road.platforms.find((pl) => pl.y === BRIDGE_Y && !pl.bridge && s.brazier > pl.x && s.brazier < pl.x + pl.w) ?? road.platforms.find((pl) => pl.bridge);
    const T = under ? tipAt(road, camp, under, s.brazier, now) : null;
    brazierGone = !T || T.dy > 30;
    if (!brazierGone) {
      g.save();
      tipIn(g, T);
      onPlane(g, vx, BRAZIER_Z, () => flames(g, s.brazier, BRIDGE_Y - 33, now, 5, 34));
      g.restore();
    }
  }
  if (s.line) drawLine(g, road, camp, l, right, vx, now);
  // Area 1's life (Nov 27): snow letting go of the boughs, the props' live bits, the animals.
  const ground = (x) => {
    const pl = road.platforms.find((q) => !q.deck && x > q.x && x < q.x + q.w);
    return pl ? yOn(pl, x) : 420;
  };
  drawDumps(g, road, l, right, vx, now);
  drawSiteLive(g, road, camp, l, right, vx, now);
  drawDepotLive(g, road, l, right, vx, now);
  drawPropsLive(g, road, l, right, vx, now, ground);
  drawLife(g, road, l, right, vx, now, ground);
}
// Now and then a bough lets its snow go (Nov 27): a clump drops through the tree, a puff where it lands. Each tall tree on its own slow
// clock, so it never looks timed.
function drawDumps(g, road, l, right, vx, now) {
  for (const [pl, list] of dressing(road).floors) {
    if (pl.x > right + 100 || pl.x + pl.w < l - 100) continue;
    for (const p of list) {
      if (!TREES.has(p.k) || p.h < 110 || p.x < l - 40 || p.x > right + 40) continue;
      const per = 9000 + hash(p.x) * 11000;
      const a = (((now + hash(p.x + 7) * per) % per) + per) % per / 1000;
      if (a > 1.4) continue;
      const gy = yOn(pl, p.x);
      const x = p.x + (hash(p.x + 3) - 0.5) * p.h * 0.3;
      const y0 = gy - p.h * (0.4 + hash(p.x + 5) * 0.3);
      const tf = Math.sqrt((2 * (gy - y0)) / 700);
      onPlane(g, vx, p.z - 0.5, () => {
        if (a < tf) {
          const y = y0 + 350 * a * a;
          glow(g, '236,242,252', x, y - 8, 5, 0.35, 12);
          ell(g, 'rgba(240,245,252,.95)', x, y, 4.2, 3.2);
          ell(g, 'rgba(240,245,252,.8)', x + 3, y - 3, 2.2, 1.8);
          if (a < 0.25) glow(g, '236,242,252', x, y0, 10 + a * 30, (0.25 - a) * 1.6);
        } else {
          const b = (a - tf) / Math.max(0.2, 1.4 - tf);
          glow(g, '236,242,252', x, gy - 4 - b * 6, 8 + b * 20, (1 - b) * 0.45, 5 + b * 9);
        }
      });
    }
  }
}
// ---------- The power line, live (Nov 27) ----------
// Every pole's arms where they are this frame (through its chunk of floor; the tower's, which never falls); a pole whose chunk has gone is
// null. A pole with no floor in this road's list (the fight's copy, the first half's far end) stands where it would. The wires run from
// far off to the left to the hotel's back wall. A wire whose pole goes snaps: sparks off the end left hanging and a blue-white flash on
// the snow (Nov 27, Adrian's pick). Floodlights, lamps, lanterns and the generator after.
const floorUnder = (road, x) => road.platforms.find((pl) => !pl.deck && x > pl.x && x < pl.x + pl.w);
const MAST_FALL_MS = 14 * STEP_MS;
// Nov 28 (realistic): it leans out over the gap, held back by a guy wire to an anchor in the overhang behind it; when the overhang goes it
// takes the anchor, and the mast goes over the way it leans, lands across the gap and stays (campaign.js moveMast).
const MAST_LEAN = 0.06;
const GUY_AT = 0.62;
// The crossing mast (Nov 27, mine): on the last knob; once its anchor goes it falls over (`camp.ms`) and lands across the gap, its top on
// the next floor. A pose: angle a from upright (clockwise), dy dropped, down once it's landed.
function mastPose(road, camp, now) {
  const s = road.snow;
  const pl = road.platforms.find((p) => p.mast);
  const foot = [s.mast, pl?.y ?? 430];
  if (!pl) return { foot, a: 0, dy: 0, h: MAST_H };
  const b = pl.mast.bridge;
  const tip = [b.x + b.w, b.y + b.ramp];
  const h = Math.hypot(tip[0] - foot[0], tip[1] - foot[1]);
  const A = Math.atan2(tip[0] - foot[0], foot[1] - tip[1]);
  const steps = camp?.ms ?? -1;
  if (steps < 0) {
    clocks.delete('mast');
    return { foot, a: MAST_LEAN, dy: 0, h };
  }
  const t = clockOf('mast', 'm', steps, now);
  if (t < MAST_FALL_MS) return { foot, a: MAST_LEAN + (A - MAST_LEAN) * (t / MAST_FALL_MS) ** 2, dy: 0, h };
  // Landed: one small bounce, then still.
  return { foot, a: A - 0.035 * Math.max(0, Math.sin(((t - MAST_FALL_MS) / 220) * Math.PI)) * (t < MAST_FALL_MS + 220 ? 1 : 0), dy: 0, h, down: true };
}
const mastPoint = (M, x, y) => {
  const c = Math.cos(M.a);
  const n = Math.sin(M.a);
  return [M.foot[0] + x * c - y * n, M.foot[1] + M.dy + x * n + y * c];
};
const snaps = new Map();
const wasUp = new Map();
function drawSnaps(g, now) {
  g.globalCompositeOperation = 'lighter';
  for (const [key, sp] of snaps) {
    const u = (now - sp.at) / 520;
    if (u >= 1) {
      snaps.delete(key);
      continue;
    }
    for (const p of sp.at2) {
      glow(g, '205,228,255', p[0], p[1], 10 + 24 * (1 - u), 0.9 * (1 - u));
      // The flash on the snow under it.
      glow(g, '205,228,255', p[0], sp.floor, 120, 0.5 * (1 - u), 22);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU + key * 0.7;
        const v = 60 + ((i * 37) % 50);
        const x = p[0] + Math.cos(a) * v * u * 0.9;
        const y = p[1] + Math.sin(a) * v * u * 0.9 + 140 * u * u;
        g.strokeStyle = i % 3 ? 'rgba(220,236,255,.95)' : 'rgba(255,226,140,.95)';
        g.globalAlpha = 1 - u;
        g.lineWidth = 1.3;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - Math.cos(a) * 4, y - Math.sin(a) * 4);
        g.stroke();
      }
    }
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}
function drawLine(g, road, camp, l, right, vx, now) {
  const s = road.snow;
  const M = s.mast ? mastPose(road, camp, now) : null;
  // The mast itself, in the play plane: it's what you run along once it's down. Its guy wire to the anchor in the overhang behind it,
  // taut while the anchor holds, hanging slack off the mast once it's gone.
  if (M) {
    const pl = road.platforms.find((p) => p.mast);
    const top = mastPoint(M, 0, -M.h * GUY_AT);
    const ax = pl?.mast.anchor;
    const T = ax ? tipAt(road, camp, pl, ax, now) : null;
    if (T && T.dy < 24 && Math.abs(M.a - MAST_LEAN) < 0.01) {
      const [px, py] = tipPoint(T, vx, 0, ax, pl.y);
      line(g, INK, 1.8, [top, [px, py - 2]]);
      line(g, 'rgba(150,164,196,.8)', 0.7, [top, [px, py - 2]]);
      // The anchor: a timber deadman's stake in the snow, a shackle.
      g.save();
      tipIn(g, T);
      fillPts(g, '#3a2c20', [[ax - 3, pl.y + 1], [ax + 3, pl.y + 1], [ax + 5, pl.y - 7], [ax - 1, pl.y - 8]]);
      ell(g, '#9aa3b4', ax + 2, pl.y - 8, 2.2, 1.6);
      ell(g, 'rgba(250,252,255,.9)', ax, pl.y + 1, 7, 1.6);
      g.restore();
    } else if (ax) {
      const [tx, ty] = top;
      g.strokeStyle = INK;
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(tx, ty);
      g.quadraticCurveTo(tx - 16, ty + 40, tx - 10, ty + 78);
      g.stroke();
      g.strokeStyle = 'rgba(150,164,196,.7)';
      g.lineWidth = 0.6;
      g.stroke();
    }
    g.save();
    g.translate(M.foot[0], M.foot[1] + M.dy);
    g.rotate(M.a);
    stamp(g, mastSprite());
    g.restore();
  }
  // Since Nov 27 the line starts at the tower's site, its feed run into the building's last column under the second storey.
  const site = siteOf(road);
  // Nov 28: with the tower gone it starts at the depot, on the bracket over the hut's far end (depot.js `depotFeed`).
  const list = [site ? [[site.x1 - 9, 344], [site.x1 - 9, 352]] : depotFeed(road) ?? [[-760, 250], [-760, 262]]];
  for (const x of s.line) {
    let at = null;
    if (x === s.tower) {
      at = [towerPoint(x, vx, TOWER_ARMS[0]), towerPoint(x, vx, TOWER_ARMS[1])];
      if (!at[0] || !at[1]) at = null;
    }
    // Once it's down its spans hang (no wire stretched to it across the gap).
    else if (x === s.mast) at = M && !M.down ? MAST_ARMS.map(([ax, ay]) => mastPoint(M, ax, -M.h + ay)) : null;
    else {
      const pl = floorUnder(road, x);
      const T = pl ? tipAt(road, camp, pl, x, now) : NO_TIP;
      const y = pl ? yOn(pl, x) : BRIDGE_Y;
      at = T ? armsOf(x).map(([dx, dy]) => tipPoint(T, vx, POLE_Z, x + dx, y + dy)) : null;
    }
    list.push(at);
  }
  list.push([[s.wall + 36, s.yard - 178], [s.wall + 44, s.yard - 170]]);
  // A pole just gone: its neighbours' wires snap.
  for (let i = 1; i < list.length - 1; i++) {
    const x = s.line[i - 1];
    const up = !!list[i];
    if (wasUp.get(x) && !up) {
      const at2 = [list[i - 1]?.[1], list[i + 1]?.[0], ...(x === s.mast && M ? [mastPoint(M, 0, -M.h)] : [])].filter(Boolean);
      const pl = floorUnder(road, x);
      snaps.set(x, { at: now, at2, floor: pl ? pl.y - 4 : 420 });
      play('zap');
    }
    wasUp.set(x, up);
  }
  // Some 25 spans, two strokes each: cheap enough to draw them all (the canvas clips what's off screen).
  drawWires(g, list, now);
  drawSnaps(g, now);
  const lit = [];
  for (const [pl, props] of dressing(road).floors) {
    if (pl.x > right + 100 || pl.x + pl.w < l - 100) continue;
    for (const p of props) {
      if (p.k !== 'flood' && p.k !== 'gen' && p.k !== 'pole' && p.k !== 'lantern' && p.k !== 'bench' && p.k !== 'swing') continue;
      const T = tipAt(road, camp, pl, p.x, now);
      lit.push({ ...p, y: yOn(pl, p.x), gone: !T || T.dy > 30, dy: T ? T.dy : 0 });
    }
  }
  drawArenaLive(g, vx, lit, now, s.tower ?? null);
}
let brazierGone = false;
// Tongues of flame out of a fire's mouth at (x, y): n tongues, h tall, and sparks.
export function flames(g, x, y, now, n, h0) {
  const k = 0.85 + 0.12 * Math.sin(now / 110) + 0.06 * Math.sin(now / 41);
  glow(g, '255,140,60', x, y - 10, 60 * k, 0.25);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const h = h0 * (0.6 + 0.25 * Math.sin(now / (80 + i * 11) + i * 1.7) + 0.15 * Math.sin(now / (33 + i * 3) + i * 2.9)) * (1 - Math.abs(u - 0.5) * 1.1);
    const fx = x - 7 + u * 14 + Math.sin(now / 130 + i) * 1.4;
    for (const [w, c, hh] of [[3.6, '#c2410f', 1], [2.6, '#ff8a2a', 0.72], [1.4, '#ffd35c', 0.42]]) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(fx - w, y);
      g.quadraticCurveTo(fx - w, y - h * hh * 0.6, fx, y - h * hh);
      g.quadraticCurveTo(fx + w, y - h * hh * 0.6, fx + w, y);
      g.closePath();
      g.fill();
    }
  }
  for (let i = 0; i < 8; i++) {
    const a = (now / 1100 + i / 8) % 1;
    g.fillStyle = `rgba(255,${Math.round(200 - a * 90)},80,${(1 - a).toFixed(2)})`;
    g.fillRect(x - 8 + ((i * 0.37) % 1) * 16 + Math.sin(a * 9 + i) * 5, y - 12 - a * 80, 1.3, 1.3);
  }
}

// ---------- The night's light (Nov 18, Adrian: Areas 2 and 3's lighting outside too, "triple A shaders") ----------
// The War Room's way (hotel.js `bakeWarLight`): one low-res light map in world space, multiplied over the world and everyone in it. A cool
// moonlit ambient that darkens toward the clouds, deeper under the woods and under every floor's lip, the hotel's back in the night's
// shade; warm pools round the fire, the tent's lantern, the hotel's door lamp, its lit windows and its neon. Numbers mine.
const LIGHT_K = 0.25;
// One per floor list, like `dressing`.
const lightsOf = new WeakMap();
function lightMap(road) {
  const s = road.snow;
  const had = lightsOf.get(road.platforms);
  if (had) return had;
  const box = [-900, -900, s.wall + FACADE_W + 1100 + 900, 1800];
  const c = canvas(Math.ceil(box[2] * LIGHT_K), Math.ceil(box[3] * LIGHT_K));
  const g = c.getContext('2d');
  g.scale(LIGHT_K, LIGHT_K);
  g.translate(-box[0], -box[1]);
  const [x0, y0, w, h] = box;
  const at = (y) => (y - y0) / h;
  g.fillStyle = vfade(g, y0, y0 + h, [[0, '#ffffff'], [at(-200), '#eef1fb'], [at(150), '#d2d9f0'], [at(330), '#bcc5e3'], [at(430), '#a6b0d4'], [at(520), '#6d7398'], [1, '#464c6c']]);
  g.fillRect(x0, y0, w, h);
  g.globalCompositeOperation = 'multiply';
  // The woods hold the dark under their boughs; the open snow stays moonlit.
  for (let x = x0; x < x0 + w; x += 40) {
    const d = woods(x + 20);
    if (d < 0.08) continue;
    const v = Math.round(255 - 62 * d);
    const cv = `rgb(${v},${Math.round(255 - 52 * d)},${Math.round(255 - 30 * d)})`;
    g.fillStyle = vfade(g, 140, 440, [[0, '#ffffff'], [0.55, cv], [0.92, cv], [1, '#ffffff']]);
    g.fillRect(x, 140, 40, 300);
  }
  // Under each floor's lip the rock falls into shadow (below the snow's front, which sits 12 under the play line in 2.5D).
  // Nov 26 (rating Area 1): it starts lower and softer, or the fronts drowned and the floors read as thin planks.
  for (const pl of road.platforms) {
    // Not Juno's stack (Dec 5): it stands behind the bridge, and its box darkened the bridge in a band with hard ends.
    if (pl.cornice || pl.esc || pl.roof || pl.site || pl.stack || (pl.depot && pl.depot !== 'yard')) continue;
    g.fillStyle = vfade(g, pl.y + 34, pl.y + 170, [[0, '#ffffff'], [0.3, '#c4cae2'], [1, '#9097b8']]);
    g.fillRect(pl.x - 24, pl.y + 34, pl.w + 48, BOTTOM + 200 - pl.y);
  }
  siteShade(g, road);
  depotShade(g, road);
  // The hotel's back carries its own night (factory.js `nightGrade`). The lights, added.
  const fx = s.wall;
  g.globalCompositeOperation = 'lighter';
  siteGlow(g, road);
  depotGlow(g, road);
  const fy = 418;
  if (s.fire) {
    glow(g, '255,140,60', s.fire, fy - 40, 330, 0.55, 230);
    glow(g, '255,170,90', s.fire, fy - 14, 150, 0.6, 110);
    glow(g, '255,170,90', s.fire, fy, 240, 0.45, 34);
  }
  if (s.tent) {
    glow(g, '255,176,100', s.tent + 2, fy - 18, 170, 0.5, 120);
    glow(g, '255,176,100', s.tent - 10, fy, 160, 0.35, 26);
  }
  glow(g, '255,190,120', fx + LAMP.x, s.yard + LAMP.y, 200, 0.6, 170);
  glow(g, '255,190,120', fx + LAMP.x, s.yard, 170, 0.45, 30);
  const lit = winAt(LIT.storey, LIT.bay);
  glow(g, '255,180,110', fx + lit.x + lit.w / 2, s.yard + lit.y + lit.h / 2, 110, 0.45, 90);
  for (let b = 0; b < 6; b++) {
    const ww = winAt(FLOORS, b);
    glow(g, '255,180,110', fx + ww.x + ww.w / 2, s.yard + ww.y + ww.h, 100, 0.35, 70);
  }
  glow(g, '255,196,110', fx + NEON.x + NEON.w / 2, s.yard + NEON.y, NEON.w * 0.8, 0.4, 130);
  // Nov 27: the back-of-house windows lit through the night throw their light on the wall and the iron under them.
  for (const [ws, wb] of WARM) {
    const ww = winAt(ws, wb);
    glow(g, '255,180,110', fx + ww.x + ww.w / 2, s.yard + ww.y + ww.h * 0.8, 90, 0.35, 70);
  }
  // The brute's brazier (Nov 26) and the yard wall's lantern.
  const by = BRIDGE_Y - 2;
  if (s.brazier) {
    glow(g, '255,140,60', s.brazier, by - 40, 210, 0.5, 170);
    glow(g, '255,160,80', s.brazier, by, 150, 0.4, 28);
  }
  glow(g, '255,190,120', s.fence + 30 + 43, s.yard - PIER_TOP + 18, 90, 0.45, 80);
  // The logging yard's hauler (Nov 27): its headlights thrown up the road, a cold pool on the snow ahead of it.
  for (const [k, x] of s.kit ?? []) {
    if (k !== 'cat') continue;
    const pl = road.platforms.find((q) => x > q.x && x < q.x + q.w);
    const [lx, ly] = catLamp(x, pl?.y ?? 420);
    glow(g, '255,236,196', lx - 6, ly - 4, 60, 0.5, 40);
    glow(g, '255,236,196', lx - 110, ly + 6, 150, 0.4, 26);
  }
  // The Powder Bridge (Nov 29): each lantern's warm pool. Dec 5: the one under his shelter's roof.
  for (const [k, x, y] of s.powder ?? []) {
    if (k === 'shelter' && onFloor(road, x, y)) {
      glow(g, '255,184,108', x + 6, y - 50, 170, 0.75, 110);
      // Dec 5, later (Adrian: cozy): the lantern's warmth down over the table, the bed and the snow under the roof, the radio's dial.
      glow(g, '255,170,96', x + 4, y - 14, 150, 0.9, 90);
      glow(g, '255,196,128', x - 4, y - 30, 26, 0.6, 10);
    }
    if (k === 'lantern' && onFloor(road, x, y)) {
      glow(g, '255,184,108', x + 7, y - 36, 190, 0.75, 130);
      glow(g, '255,190,118', x + 7, y, 190, 0.7, 30);
      glow(g, '255,176,96', x + 7, y + 40, 150, 0.35, 70);
    }
  }
  // The arena's floodlights (Nov 27): a cold white pool over each half and on the deck, the tower's top in the dark.
  if (s.tower) {
    const [[ax], [bx]] = s.split;
    for (const x of [ax + 150, bx + 120]) {
      glow(g, '255,246,226', x, by - 50, 230, 0.55, 150);
      glow(g, '255,246,226', x, by, 200, 0.45, 26);
    }
    glow(g, '255,246,226', s.tower, by - 90, 190, 0.4, 90);
  }
  const made = { of: road.platforms, c, box };
  lightsOf.set(road.platforms, made);
  return made;
}
// The warm light that falls on whoever stands near it, over the multiply (it brightens, which a multiply can't). Faint (art-upgrade).
function liveLight(g, s, l, r, now, road) {
  g.globalCompositeOperation = 'lighter';
  if (s.fire > l - 300 && s.fire < r + 300) {
    const k = 0.85 + 0.12 * Math.sin(now / 110) + 0.06 * Math.sin(now / 41);
    glow(g, '255,120,40', s.fire, 390, 150 * k, 0.12, 110 * k);
    glow(g, '255,150,60', s.fire, 412, 70, 0.14 * k, 22);
  }
  if (s.tent > l - 200 && s.tent < r + 200) glow(g, '255,160,80', s.tent + 2, 404, 80, 0.07 * (0.9 + 0.1 * Math.sin(now / 90)), 60);
  // The Powder Bridge's lanterns (Nov 29): their warmth on whoever stands by them.
  for (const [k, x, y] of s.powder ?? []) if (k === 'shelter' && x > l - 200 && x < r + 200 && onFloor(road, x, y) && stackMs === null) glow(g, '255,170,90', x + 6, y - 40, 120, 0.14 * (0.9 + 0.1 * Math.sin(now / 130 + x)), 80);
  for (const [k, x, y] of s.powder ?? []) if (k === 'lantern' && x > l - 200 && x < r + 200 && onFloor(road, x, y) && stackMs === null) glow(g, '255,170,90', x + 7, y - 30, 110, 0.09 * (0.9 + 0.1 * Math.sin(now / 130 + x)), 80);
  if (s.brazier && s.brazier > l - 300 && s.brazier < r + 300 && !brazierGone) {
    const k = 0.85 + 0.12 * Math.sin(now / 97) + 0.06 * Math.sin(now / 37);
    glow(g, '255,120,40', s.brazier, BRIDGE_Y - 40, 120 * k, 0.11, 90 * k);
  }
  if (s.wall + LAMP.x > l - 200 && s.wall < r + 200) {
    const buzz = now % 5300 < 140 ? 0.5 : 1;
    glow(g, '255,190,120', s.wall + LAMP.x, s.yard + LAMP.y + 30, 110, 0.08 * buzz, 100);
  }
  g.globalCompositeOperation = 'source-over';
}
export function drawSnowLight(g, road, view) {
  const L = lightMap(road);
  const [bx, by, bw, bh] = L.box;
  const l = Math.max(bx, view.l - 20);
  const t = Math.max(by, view.t - 20);
  // A page's view has w/h, a film's (climb.js `seen`) r/b.
  const r = Math.min(bx + bw, (view.r ?? view.l + view.w) + 20);
  const b = Math.min(by + bh, (view.b ?? view.t + view.h) + 20);
  if (r <= l || b <= t) return;
  g.globalCompositeOperation = 'multiply';
  g.drawImage(L.c, (l - bx) * LIGHT_K, (t - by) * LIGHT_K, (r - l) * LIGHT_K, (b - t) * LIGHT_K, l, t, r - l, b - t);
  g.globalCompositeOperation = 'source-over';
}
// Moonbeams behind the play plane on the open stretches, slanting down from the moon's side (left). Faint: they're behind the floors and
// under the light map too (art-upgrade: light effects never over floors or people).
const BEAMS = [[120, 0.9], [420, 0.6], [1780, 0.7], [2300, 0.8], [2620, 0.55], [3150, 0.6], [4000, 0.5]];
const beamSprite = () =>
  sprite('snowbeam', [-120, -440, 360, 440], (g) => {
    for (const [s, a] of [[1, 0.25], [0.66, 0.3], [0.36, 0.35]]) {
      const f = g.createLinearGradient(0, -440, 0, 0);
      f.addColorStop(0, 'rgba(200,214,245,0)');
      f.addColorStop(0.35, `rgba(200,214,245,${a})`);
      f.addColorStop(0.8, `rgba(200,214,245,${a * 0.6})`);
      f.addColorStop(1, 'rgba(200,214,245,0)');
      g.fillStyle = f;
      g.beginPath();
      g.moveTo(-40 * s - 60, -440);
      g.lineTo(40 * s - 60, -440);
      g.lineTo(90 * s + 120, 0);
      g.lineTo(-90 * s + 120, 0);
      g.closePath();
      g.fill();
    }
  });
function drawBeams(g, l, r, now) {
  g.globalCompositeOperation = 'lighter';
  for (const [x, a] of BEAMS) {
    if (x + 260 < l || x - 140 > r) continue;
    g.globalAlpha = 0.09 * a * (0.85 + 0.15 * Math.sin(now / 5200 + x));
    stamp(g, beamSprite(), x, 420);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}
// Corners down, in screen space (the Counting House's).
const vigSprite = () =>
  sprite('snowvig', [0, 0, 256, 144], (g) => {
    const f = g.createRadialGradient(128, 70, 50, 128, 70, 165);
    f.addColorStop(0, 'rgba(4,8,20,0)');
    f.addColorStop(0.55, 'rgba(4,8,20,.16)');
    f.addColorStop(1, 'rgba(4,8,20,.62)');
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 144);
  });

// ---------- Over everyone: snow falling, powder off the edges, breath, the foreground ----------
// Nov 16 (Adrian: no black humps; grass and land, but like a shadow so it doesn't fight the real floors): a low slow roll of land, frozen
// grass along its top, seed stalks and a few low rounded shrubs, one flat night-blue, drawn see-through (`FRONT_A`). Its waves repeat
// exactly every FRONT_W so the tiles meet.
const FRONT_W = 1400;
const FRONT_A = 0.62;
const frontTop = (x) => {
  const u = (x / FRONT_W) * TAU;
  return 86 - 9 * Math.sin(u * 2 + 0.6) - 5 * Math.sin(u * 5 + 1.9) - 2.5 * Math.sin(u * 11 + 0.3);
};
const frontStrip = () =>
  sprite('snowfront3', [0, 0, FRONT_W, 110], (g) => {
    const r = seeded(7781);
    const c = '#0f1829';
    g.fillStyle = c;
    g.strokeStyle = c;
    g.beginPath();
    g.moveTo(0, 110);
    for (let x = 0; x <= FRONT_W; x += 8) g.lineTo(x, frontTop(x));
    g.lineTo(FRONT_W, 110);
    g.closePath();
    g.fill();
    // Frozen grass, in clumps, taller here and there.
    g.lineCap = 'round';
    for (let x = 4; x < FRONT_W - 4; x += 1.5 + r() * 4) {
      const tall = Math.sin(x * 0.017) > 0.55 ? 1 : 0;
      const h = 3 + r() * 8 + tall * r() * 12;
      const lean = (r() - 0.4) * 7;
      const y = frontTop(x) + 2;
      g.lineWidth = 0.9 + r() * 0.9;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + lean * 0.2, y - h * 0.6, x + lean, y - h);
      g.stroke();
    }
    // Seed stalks with a head.
    for (let x = 30 + r() * 40; x < FRONT_W - 20; x += 60 + r() * 110) {
      const y = frontTop(x) + 2;
      const h = 18 + r() * 14;
      const lean = (r() - 0.5) * 8;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x, y - h * 0.6, x + lean, y - h);
      g.stroke();
      ell(g, c, x + lean, y - h - 2, 1.6, 3.6, lean * 0.05);
    }
    g.lineCap = 'butt';
    // A faint cold edge along the land, so it reads as ground and not a hole.
    g.strokeStyle = 'rgba(150,172,212,.22)';
    g.lineWidth = 1;
    g.beginPath();
    for (let x = 0; x <= FRONT_W; x += 8) g.lineTo(x, frontTop(x) - 0.5);
    g.stroke();
  });
const mistSprite = () =>
  sprite('snowmist', [0, 0, 8, 160], (g) => {
    g.fillStyle = vfade(g, 0, 160, [[0, 'rgba(96,114,156,0)'], [0.4, 'rgba(96,114,156,.32)'], [0.55, 'rgba(104,122,164,.6)'], [0.8, 'rgba(70,86,124,.55)'], [1, 'rgba(40,52,82,.5)']]);
    g.fillRect(0, 0, 8, 160);
  });
export function drawSnowOver(g, road, view, now, me) {
  if (me) stepPrints(me, now);
  // The animals watch for you (snowlife.js); a film passes no one.
  noteMe(me);
  noteDepot(me);
  // The night's light over the world and everyone in it, then the warm light that falls on them.
  drawSnowLight(g, road, view);
  liveLight(g, road.snow, view.l, view.l + view.w, now, road);
  drawSiteOver(g, road, view, now);
  drawDepotOver(g, road, view, now);
  // Nov 22: moonlit mist lying on the cloud sea, so its puffs read as cloud and the pillars' feet are lost in it, not cut off.
  // Its top below the floors' line (Nov 26, rating: from LAVA_Y - 80 it washed over the fronts).
  // Dec 5: at the depot it lies below the yard wall's foot (it hazed the wall's lower courses away), easing back up as you leave.
  g.drawImage(mistSprite(), view.l, LAVA_Y - 48 + 44 * depotAt(road, view.l + view.w / 2), view.w, 140);
  drawSnowfall(g, view, now);
  // Now and then a gust lifts powder off the floors' edges.
  const gust = Math.max(0, Math.sin(now / 2600) * Math.sin(now / 1700));
  if (gust > 0.2) {
    for (const pl of road.platforms) {
      for (const ex of [pl.x + pl.w]) {
        if (ex < view.l - 60 || ex > view.l + view.w + 60) continue;
        for (let i = 0; i < 6; i++) {
          const a = ((now / 900 + i / 6) % 1);
          glow(g, '235,242,252', ex + a * 70, pl.y - 2 - a * 14 + Math.sin(i + now / 300) * 3, 4 + a * 10, (gust - 0.2) * (1 - a) * 0.35);
        }
      }
    }
  }
  // Breath: a small cloud at your face now and then.
  if (me && me.lives > 0) {
    const a = (now % 2600) / 1100;
    if (a < 1) glow(g, '235,240,248', me.x + (me.f || 1) * (12 + a * 10), me.y - 38 - a * 6, 3 + a * 7, (1 - a) * 0.4);
  }
  // The dark foreground strip along the bottom, a little faster than the world.
  const k = 1.35;
  const ox = -(((view.l * (k - 1)) % FRONT_W) + FRONT_W) % FRONT_W;
  g.globalAlpha = FRONT_A;
  for (let x = view.l + ox; x < view.l + view.w; x += FRONT_W) stamp(g, frontStrip(), x, view.t + view.h - 96);
  g.globalAlpha = 1;
  g.drawImage(vigSprite(), view.l, view.t, view.w, view.h);
  drawGrain(g, now);
}
// Dec 5 (Adrian: "i dont like ... the physics of the snow"): the flakes were squares pinned to the screen, so they slid with the camera
// and fell in one straight slant. Now each lives in the world at its own depth (far ones slide less as you move, near ones more), falls at
// its own speed, sways on its own slow swing with a quick flutter, and all of them ride one wind that gusts and eases (its drift worked out
// in closed form, so it never jumps). A few big soft flakes pass close to the lens. Round soft dots, baked once.
const flakeSprite = (soft) =>
  sprite(`snowflake${soft}`, [-4, -4, 8, 8], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 4);
    f.addColorStop(0, 'rgba(246,250,255,1)');
    f.addColorStop(soft ? 0.25 : 0.45, `rgba(240,246,255,${soft ? 0.6 : 0.9})`);
    f.addColorStop(1, 'rgba(240,246,255,0)');
    g.fillStyle = f;
    g.fillRect(-4, -4, 8, 8);
  });
// The wind's drift in world units at time t (ms): a steady push left, a slow surge and a quicker gust on top.
const windAt = (t) => -(0.016 * t + 110 * Math.sin(t / 5200) + 34 * Math.sin(t / 1900 + 1));
// [count per 1400 wide, parallax, size, alpha, fall per ms, wind share, soft]
const FLAKES = [
  [120, 0.72, 0.9, 0.42, 0.02, 0.6, 0],
  [64, 1, 1.5, 0.75, 0.036, 1, 0],
  [9, 1.4, 4.6, 0.2, 0.075, 1.5, 1],
];
function drawSnowfall(g, view, now) {
  const W = view.w + 160;
  const H = view.h + 120;
  for (const [base, p, size, alpha, fall, wk, soft] of FLAKES) {
    const c = flakeSprite(soft);
    const n = Math.round((base * view.w) / 1400);
    const wind = windAt(now) * wk;
    g.globalAlpha = alpha;
    for (let i = 0; i < n; i++) {
      const h1 = (i * 0.618034 + p * 0.31) % 1;
      const h2 = (i * 0.414214 + 0.17 + p * 0.13) % 1;
      const h3 = (i * 0.732051 + p * 0.57) % 1;
      const k = 0.65 + h3 * 0.7;
      const sway = Math.sin(now / (1100 + h1 * 1400) + i * 2.3) * (3 + h2 * 8) * k + Math.sin(now / (260 + h3 * 200) + i) * 0.8;
      const wx = h1 * W + wind * k + sway - view.l * p;
      const wy = h2 * H + now * fall * k - view.t * p;
      const x = view.l - 80 + (((wx % W) + W) % W);
      const y = view.t - 60 + (((wy % H) + H) % H);
      const s = size * k;
      g.drawImage(c, x - s, y - s, s * 2, s * 2);
    }
  }
  g.globalAlpha = 1;
}
// Dec 5 (Adrian: the film grain): a fine grain over the picture, in screen pixels, its pattern jumping every other frame. One baked tile
// of light and dark specks, drawn see-through over the whole screen once a frame (no buffer).
let grainTile = null;
const grains = new WeakMap();
function drawGrain(g, now) {
  if (!grainTile) {
    grainTile = document.createElement('canvas');
    grainTile.width = grainTile.height = 128;
    const t = grainTile.getContext('2d');
    const img = t.createImageData(128, 128);
    const r = seeded(9001);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = (r() + r() + r()) / 3 - 0.5;
      const c = v > 0 ? 255 : 0;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = c;
      img.data[i + 3] = Math.min(255, Math.abs(v) * 2 * 255);
    }
    t.putImageData(img, 0, 0);
  }
  let pat = grains.get(g);
  if (!pat) grains.set(g, (pat = g.createPattern(grainTile, 'repeat')));
  const cw = g.canvas.width;
  const ch = g.canvas.height;
  const k = Math.max(1, Math.round(cw / 1700));
  const f = Math.floor(now / 42);
  g.save();
  g.setTransform(k, 0, 0, k, -((f * 37) % 128) * k, -((f * 61) % 128) * k);
  g.globalAlpha = 0.07;
  g.fillStyle = pat;
  g.fillRect(((f * 37) % 128), ((f * 61) % 128), cw / k + 1, ch / k + 1);
  g.restore();
}
