// Area 7, The Sunken Steps (Nov 15, Adrian picked A, "The Drains of the Drowned Town"): Bourbon "let the jungle eat a town". The ruins
// you cross are that town, sunk under his cave; the cave half is its old storm drains, which broke through into Rods' caves at the end.
//   The town (to `road.cave.from`): a drowned town in the green haze behind (`drownedTownBackdrop`), ruins on its slabs (props here).
//   The drain mouth (`road.sewer.mouth`): a stone headwall where the roof comes down, its grate torn open by his roots (`drawDrainWorld`).
//   The drains: a brick hall behind (`drainBackdrop`), a brick vault overhead with street grates letting light in, brick walkways with
//   piers into the water, pipes pouring into the gaps.
//   The breakthrough (`road.sewer.wild`): the brick gives out into raw wet rock; Rods' net on a pipe, his lamp out in the dark.
// Live: pours behind the floors (`drawDrainWorld`); drips, rats, spores, mist, lamp glow and the foreground over everyone (`drawDrainsOver`).
// Everything static is baked once. Every shape, colour, spot and count here is mine, unconfirmed.
import { CREAM, GOLD, INK, outlined, sprite, stamp } from './heroes.js';
import { LAVA_Y, MC_GLOW, drawFootShadow, hangingVine, mcBeard, mcCaps, mcClump, mcColumn, mcGlowworm, mcRoot, mcSpike } from './art.js';

// Nothing at the top level may use art.js's names: art.js imports this file, so they aren't set yet when it runs.
const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function seeded(n) {
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}
const pick = (r, list) => list[Math.floor(r() * list.length) % list.length];

// The town's stone, its bricks, the drains' iron.
const BRICKS = ['#4d3a2f', '#57422f', '#433328', '#5e4734', '#3b2e26', '#4f3d33'];
const MORTAR = '#171411';
const IRON = '#2c3132';
const RUST = '#8a5228';
const SLIME = '44,78,36';
const WET = '#e4eedc';

// ---------- Shared painters ----------

// Bricks in running bond over a box, each its own shade, with a lit top edge. Darker toward the bottom by `fall`.
function brickRows(g, x, y, w, h, r, opts = {}) {
  const bw = opts.bw ?? 16;
  const bh = opts.bh ?? 7;
  const list = opts.bricks ?? BRICKS;
  g.fillStyle = opts.mortar ?? MORTAR;
  g.fillRect(x, y, w, h);
  for (let row = 0, py = y; py < y + h; row++, py += bh) {
    const shift = row % 2 ? bw / 2 : 0;
    for (let px = x - bw + shift + (opts.jog ?? 0); px < x + w; px += bw) {
      const gone = r() < (opts.gone ?? 0.025);
      g.fillStyle = gone ? '#070605' : pick(r, list);
      g.fillRect(px + 1, py + 1, bw - 1.6, bh - 1.6);
      if (gone) continue;
      g.fillStyle = 'rgba(230,200,160,.09)';
      g.fillRect(px + 1, py + 1, bw - 1.6, 1);
      if (r() < 0.12) {
        g.fillStyle = 'rgba(0,0,0,.25)';
        g.fillRect(px + 1 + r() * (bw - 6), py + 2, 3, bh - 3);
      }
    }
  }
}

// White lime bleeding down out of the joints, and dark wet streaks.
function bleed(g, x, y, w, h, r, n) {
  for (let i = 0; i < n; i++) {
    const px = x + r() * w;
    const py = y + r() * h * 0.6;
    const long = 6 + r() * 18;
    g.fillStyle = r() < 0.5 ? 'rgba(226,232,212,.16)' : 'rgba(0,0,0,.22)';
    g.beginPath();
    g.moveTo(px - 1.2, py);
    g.lineTo(px + 1.2, py);
    g.lineTo(px + 0.4, py + long);
    g.lineTo(px - 0.4, py + long);
    g.closePath();
    g.fill();
  }
}

// Slime hanging off an edge in drips, thin strands with a bead each.
function slimeDrips(g, x, y, w, r, n) {
  for (let i = 0; i < n; i++) {
    const px = x + r() * w;
    const long = 3 + r() * (r() < 0.2 ? 16 : 7);
    g.fillStyle = `rgba(${SLIME},.85)`;
    g.beginPath();
    g.moveTo(px - 2.2, y - 1);
    g.quadraticCurveTo(px - 0.6, y + long * 0.6, px, y + long);
    g.quadraticCurveTo(px + 0.6, y + long * 0.6, px + 2.2, y - 1);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(170,220,140,.5)';
    g.fillRect(px - 0.5, y + long - 1.4, 1, 1.4);
  }
}

// Little pale stalactites (lime straws) under old masonry.
function straws(g, x, y, w, r, n) {
  g.strokeStyle = 'rgba(214,220,200,.55)';
  g.lineWidth = 1.1;
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const px = x + r() * w;
    g.moveTo(px, y);
    g.lineTo(px + (r() - 0.5), y + 3 + r() * 9);
  }
  g.stroke();
}

// A soft glow, baked once per colour: stamped live, faded with globalAlpha.
const glowSprite = (rgb, rad) =>
  sprite(`drainglow${rgb}${rad}`, [-rad, -rad, rad * 2, rad * 2], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, rad);
    f.addColorStop(0, `rgba(${rgb},.6)`);
    f.addColorStop(0.45, `rgba(${rgb},.2)`);
    f.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = f;
    g.fillRect(-rad, -rad, rad * 2, rad * 2);
  });

// ---------- The drowned town, far behind the ruins ----------

// A house of the town: wall, gable roof, rows of arched windows (a few lit by moss growing inside), a chimney. Drawn round its base.
function townHouse(g, x, base, w, h, fill, roofFill, win, r, opts = {}) {
  const lean = opts.lean ?? (r() - 0.5) * 0.08;
  const pitch = w * (0.32 + r() * 0.22);
  const broke = r() < 0.3;
  g.save();
  g.translate(x + w / 2, base);
  g.rotate(lean);
  const L = -w / 2;
  const top = -h;
  g.fillStyle = fill;
  g.fillRect(L, top, w, h + 40);
  // Rim along the side the moss light comes from.
  if (opts.rim) {
    g.fillStyle = opts.rim;
    g.fillRect(L, top, 2, h + 40);
  }
  // The roof, its eaves past the wall; a broken one has a bite out of it.
  g.fillStyle = roofFill;
  g.beginPath();
  g.moveTo(L - 5, top + 3);
  g.lineTo(0, top - pitch);
  if (broke) {
    g.lineTo(w * 0.16, top - pitch * 0.62);
    g.lineTo(w * 0.24, top - pitch * 0.8);
  }
  g.lineTo(-L + 5, top + 3);
  g.closePath();
  g.fill();
  if (opts.tiles) {
    g.strokeStyle = opts.tiles;
    g.lineWidth = 1;
    g.beginPath();
    for (let k = 1; k < 4; k++) {
      const u = k / 4;
      g.moveTo(L - 5 + (w / 2 + 5) * u, top + 3 - (pitch + 3) * u);
      g.lineTo(-L + 5 - (w / 2 + 5) * u, top + 3 - (pitch + 3) * u);
    }
    g.stroke();
  }
  if (r() < 0.6) {
    const cx = (r() - 0.5) * w * 0.5;
    g.fillStyle = roofFill;
    g.fillRect(cx - 5, top - pitch * 0.9, 10, pitch * 0.6 + 4);
    g.fillRect(cx - 7, top - pitch * 0.9 - 4, 14, 5);
  }
  // Windows: arched, in storeys of 44.
  const cols = Math.max(1, Math.round(w / 34));
  for (let sy = top + 16; sy < -14; sy += 44) {
    for (let c = 0; c < cols; c++) {
      if (r() < 0.18) continue;
      const wx = L + ((c + 0.5) * w) / cols;
      const lit = r() < (opts.lit ?? 0.08);
      g.fillStyle = lit ? `rgba(${MC_GLOW},.3)` : win;
      g.beginPath();
      g.moveTo(wx - 5, sy + 18);
      g.lineTo(wx - 5, sy + 5);
      g.arc(wx, sy + 5, 5, Math.PI, 0);
      g.lineTo(wx + 5, sy + 18);
      g.closePath();
      g.fill();
    }
  }
  g.restore();
  return { x: x + w / 2 + Math.sin(lean) * h, y: base - h - pitch };
}

// The town's bell tower, leaning: a shaft, an open belfry with its bell still in it, a pointed roof.
function bellTower(g, x, base, fill, roofFill, win, r) {
  const w = 40 + r() * 14;
  const h = 210 + r() * 70;
  g.save();
  g.translate(x, base);
  g.rotate((r() - 0.5) * 0.12);
  g.fillStyle = fill;
  g.fillRect(-w / 2, -h, w, h + 40);
  g.fillRect(-w / 2 - 4, -h, w + 8, 6);
  g.fillRect(-w / 2 - 3, -h * 0.55, w + 6, 4);
  g.fillStyle = win;
  g.beginPath();
  g.moveTo(-w * 0.3, -h + 44);
  g.lineTo(-w * 0.3, -h + 22);
  g.arc(0, -h + 22, w * 0.3, Math.PI, 0);
  g.lineTo(w * 0.3, -h + 44);
  g.closePath();
  g.fill();
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(-8, -h + 38);
  g.quadraticCurveTo(-8, -h + 22, 0, -h + 21);
  g.quadraticCurveTo(8, -h + 22, 8, -h + 38);
  g.closePath();
  g.fill();
  // Slit windows down the shaft.
  g.fillStyle = win;
  for (let sy = -h + 70; sy < -30; sy += 50) g.fillRect(-3, sy, 6, 14);
  g.fillStyle = roofFill;
  g.beginPath();
  g.moveTo(-w / 2 - 6, -h);
  g.lineTo(0, -h - w * 1.3);
  g.lineTo(w / 2 + 6, -h);
  g.closePath();
  g.fill();
  g.fillRect(-1, -h - w * 1.3 - 10, 2, 10);
  g.restore();
}

// A domed hall: a drum of columns under a dome with a little lantern on top.
function domeHall(g, x, base, fill, roofFill, win, r) {
  const w = 110 + r() * 60;
  const h = 70 + r() * 40;
  g.fillStyle = fill;
  g.fillRect(x - w / 2, base - h, w, h + 40);
  g.fillStyle = win;
  for (let cx = x - w / 2 + 12; cx < x + w / 2 - 8; cx += 16) g.fillRect(cx, base - h + 14, 7, h - 20);
  g.fillStyle = roofFill;
  g.fillRect(x - w / 2 - 6, base - h - 6, w + 12, 8);
  g.beginPath();
  g.ellipse(x, base - h - 6, w * 0.36, w * 0.3, 0, Math.PI, 0);
  g.fill();
  g.fillRect(x - 6, base - h - 6 - w * 0.3 - 14, 12, 16);
  g.beginPath();
  g.moveTo(x - 7, base - h - w * 0.3 - 20);
  g.lineTo(x, base - h - w * 0.3 - 30);
  g.lineTo(x + 7, base - h - w * 0.3 - 20);
  g.closePath();
  g.fill();
}

// An aqueduct's arcade, sunk to the springing of its arches.
function arcade(g, x, base, n, span, h, fill, r) {
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(x, base + 40);
  g.lineTo(x, base - h);
  g.lineTo(x + n * span, base - h);
  g.lineTo(x + n * span, base + 40);
  for (let i = n - 1; i >= 0; i--) {
    const cx = x + i * span + span / 2;
    g.lineTo(cx + span * 0.36, base + 40);
    g.lineTo(cx + span * 0.36, base - h * 0.42);
    g.arc(cx, base - h * 0.42, span * 0.36, 0, Math.PI, true);
    g.lineTo(cx - span * 0.36, base + 40);
  }
  g.closePath();
  g.fill();
}

// The cave roof over the town: the grove's own, nearly black, teeth and moss hanging off it.
function groveRoof(g, r, left, right, top, roof) {
  const near = '#0a1a12';
  g.fillStyle = near;
  g.beginPath();
  g.moveTo(left - 10, top - 10);
  for (let x = left - 10; x <= right + 30; x += 30) g.lineTo(x, roof + 6 + r() * 16);
  g.lineTo(right + 30, top - 10);
  g.closePath();
  g.fill();
  for (let x = left - 20; x < right + 20; x += 34 + r() * 50) {
    const long = 24 + r() * 80;
    mcSpike(g, x, 9 + r() * 16, roof + 10, roof + 10 + long, near, r);
    if (r() < 0.55) mcBeard(g, x, roof + 14 + long * 0.4, 14 + r() * 34, r);
  }
  for (let x = left; x < right; x += 30 + r() * 40) mcClump(g, x, roof + 16 + r() * 6, 12 + r() * 10, '#1b4a22', r);
}

// The long picture behind the ruins (it slides at a fifth of the camera's speed): his cave, and in its green haze the town he sank,
// roofs and towers far off, nearer houses with his roots poured through them, chimneys and lamp heads just out of the water.
export function drownedTownBackdrop(g, view, r, left, top, wide, tall) {
  const right = left + wide;
  const roof = view.t;
  const water = LAVA_Y + 24;
  const air = g.createLinearGradient(0, top, 0, top + tall);
  air.addColorStop(0, '#020a07');
  air.addColorStop(0.28, '#0a2318');
  air.addColorStop(0.58, '#23563c');
  air.addColorStop(0.8, '#2c6646');
  air.addColorStop(1, '#0a2016');
  g.fillStyle = air;
  g.fillRect(left, top, wide, tall);
  for (let x = left + r() * 160; x < right + 100; x += 360 + r() * 240) {
    const y = 300 + r() * 110;
    const rad = 240 + r() * 160;
    const pool = g.createRadialGradient(x, y, 0, x, y, rad);
    pool.addColorStop(0, 'rgba(150,236,170,.2)');
    pool.addColorStop(1, 'rgba(150,236,170,0)');
    g.fillStyle = pool;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // The far cave: hazy columns and teeth, as in his grove.
  const haze = '#2f6249';
  for (let x = left + 40 + r() * 120; x < right; x += 320 + r() * 260) mcColumn(g, x, 26 + r() * 22, top, water, haze, r);
  for (let x = left - 40; x < right + 40; x += 40 + r() * 60) mcSpike(g, x, 12 + r() * 20, top, roof + 40 + r() * 120, haze, r);

  // The far town: a roofline sunk to the first floor, towers and domes over it.
  const far = '#2a5a43';
  const farRoof = '#25523d';
  const farWin = 'rgba(18,48,34,.7)';
  for (let x = left + 200 + r() * 300; x < right; x += 640 + r() * 520) (r() < 0.55 ? bellTower : domeHall)(g, x, water - 60 - r() * 30, far, farRoof, farWin, r);
  for (let x = left - 40; x < right; ) {
    const w = 46 + r() * 64;
    townHouse(g, x, water - 40 - r() * 30, w, 50 + r() * 90, far, farRoof, farWin, r, { lit: 0.12 });
    x += w + r() * 22 - 4;
  }
  for (let x = left + r() * 500; x < right; x += 900 + r() * 700) arcade(g, x, water - 30, 3 + Math.floor(r() * 3), 60 + r() * 20, 70 + r() * 30, far, r);
  // Haze over the far town, and mist on the water before it.
  g.fillStyle = 'rgba(96,170,124,.14)';
  g.fillRect(left, top, wide, tall);
  g.fillStyle = 'rgba(190,245,205,.07)';
  for (let x = left - 60; x < right; x += 150 + r() * 120) {
    g.beginPath();
    g.ellipse(x, 420 + r() * 50, 170 + r() * 90, 18 + r() * 12, 0, 0, TAU);
    g.fill();
  }

  // Nearer: houses in twos and threes, darker, a lit window here and there, moss on the eaves, his roots down through them.
  const mid = '#143426';
  const midRoof = '#0f2a1e';
  const midWin = 'rgba(4,14,10,.85)';
  for (let x = left + r() * 200; x < right; x += 300 + r() * 320) {
    const n = 1 + Math.floor(r() * 3);
    let hx = x;
    for (let k = 0; k < n; k++) {
      const w = 56 + r() * 50;
      const h = 70 + r() * 110;
      const base = water - r() * 20;
      const peak = townHouse(g, hx, base, w, h, mid, midRoof, midWin, r, { lit: 0.14, rim: 'rgba(150,230,170,.12)', tiles: 'rgba(0,0,0,.35)' });
      // Moss along the eaves, hanging off.
      for (let mx = hx; mx < hx + w; mx += 14 + r() * 12) mcClump(g, mx, base - h + 2, 7 + r() * 5, '#1d4c25', r);
      if (r() < 0.6) mcBeard(g, hx + r() * w, base - h + 6, 16 + r() * 30, r, '#163f20', '#3f8a32');
      // His roots, from the cave roof down over the house and on into the water.
      if (r() < 0.45) mcRoot(g, peak.x + (r() - 0.5) * 30, roof - 10, peak.y - roof + 20 + r() * 80, 8 + r() * 6, r);
      hx += w + 4 + r() * 10;
    }
  }
  for (let x = left - 40; x < right + 40; x += 70 + r() * 90) mcSpike(g, x, 18 + r() * 26, top, roof + 50 + r() * 90, mid, r);
  for (let x = left + r() * 40; x < right; x += 28 + r() * 56) mcGlowworm(g, x, roof + 20 + r() * 50, 30 + r() * 150, r);
  for (let x = left + 60 + r() * 140; x < right; x += 300 + r() * 320) mcRoot(g, x, roof - 10, 120 + r() * 160, 9 + r() * 7, r);

  // Out of the water: chimney stacks, roof ridges and the heads of street lamps, the town's tops.
  const near = '#0a1a12';
  for (let x = left - 20 + r() * 60; x < right + 20; x += 80 + r() * 110) {
    const kind = r();
    const wl = LAVA_Y + 2;
    g.fillStyle = near;
    if (kind < 0.4) {
      const w = 16 + r() * 10;
      const h = 26 + r() * 40;
      g.fillRect(x - w / 2, wl - h, w, h + 30);
      g.fillRect(x - w / 2 - 3, wl - h - 5, w + 6, 6);
      g.fillStyle = '#25602c';
      g.beginPath();
      g.ellipse(x, wl - h - 4, w * 0.55, 4, 0, Math.PI, 0);
      g.fill();
    } else if (kind < 0.75) {
      const w = 60 + r() * 50;
      g.beginPath();
      g.moveTo(x - w / 2, wl + 20);
      g.lineTo(x, wl - w * 0.32);
      g.lineTo(x + w / 2, wl + 20);
      g.closePath();
      g.fill();
      for (let mx = x - w * 0.3; mx < x + w * 0.3; mx += 12) mcClump(g, mx, wl - w * 0.32 + Math.abs(mx - x) * 0.64 + 3, 6, '#1d4c25', r);
    } else {
      const h = 40 + r() * 30;
      g.fillRect(x - 2, wl - h, 4, h + 20);
      g.fillRect(x - 8, wl - h - 14, 16, 14);
      g.fillStyle = `rgba(${MC_GLOW},.35)`;
      g.fillRect(x - 5, wl - h - 11, 10, 8);
      if (r() < 0.6) mcCaps(g, x, wl - h - 14, 2, r, 0.8);
    }
  }
  groveRoof(g, r, left, right, top, roof);
}

// ---------- The drains, behind the brick walkways ----------

// The long picture of the drain hall, sliding past from `road.cave.from`: a brick back wall with arched tunnel mouths running off into
// the dark, round outfalls, piers holding up a vault, and past `wild` (a picture x) the wall broken off and raw cave beyond it.
export function drainBackdrop(g, view, r, left, top, wide, tall, wild) {
  const right = left + wide;
  const roof = view.t;
  const water = LAVA_Y + 26;
  const air = g.createLinearGradient(0, top, 0, top + tall);
  air.addColorStop(0, '#030605');
  air.addColorStop(0.4, '#0a1311');
  air.addColorStop(0.74, '#13221d');
  air.addColorStop(1, '#050b09');
  g.fillStyle = air;
  g.fillRect(left, top, wide, tall);

  // The raw cave past the break: its own glow, columns, teeth and glow-worms, in Rods' teal.
  const cave = '#10221f';
  const caveNear = '#081311';
  const cx0 = wild - 160;
  for (let x = cx0 + r() * 100; x < right; x += 240 + r() * 200) mcColumn(g, x, 24 + r() * 26, top, water, '#0d1c1a', r);
  for (let x = cx0; x < right + 40; x += 40 + r() * 60) mcSpike(g, x, 12 + r() * 22, top, roof + 50 + r() * 140, cave, r);
  for (let x = cx0; x < right + 40; x += 50 + r() * 70) mcSpike(g, x, 16 + r() * 28, water, 320 + r() * 120, cave, r);
  for (let i = 0; i < (right - cx0) / 22; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(170,246,222,.7)' : 'rgba(120,214,196,.5)';
    g.fillRect(cx0 + r() * (right - cx0), roof + 20 + r() * 120, 1.6, 1.6);
  }
  for (let x = cx0 + 60; x < right + 40; x += 70 + r() * 90) mcSpike(g, x, 20 + r() * 26, water, 380 + r() * 80, caveNear, r);

  // The back wall, cut off past `wild` along a broken edge.
  const edge = [];
  for (let y = top - 10; y <= water + 10; y += 30) edge.push([wild + (r() - 0.5) * 70 - (y > 380 ? (y - 380) * 0.5 : 0), y]);
  g.save();
  g.beginPath();
  g.moveTo(left - 10, top - 10);
  for (const [ex, ey] of edge) g.lineTo(ex, ey);
  g.lineTo(left - 10, water + 10);
  g.closePath();
  g.clip();
  const wall = '#1a2622';
  g.fillStyle = wall;
  g.fillRect(left, top, Math.min(wide, wild - left + 60), tall);
  // Brick courses, faint at this distance.
  for (let py = roof + 20, row = 0; py < water; py += 9, row++) {
    g.fillStyle = 'rgba(0,0,0,.28)';
    g.fillRect(left, py, wild - left + 60, 1);
    g.fillStyle = 'rgba(160,190,170,.035)';
    g.fillRect(left, py + 1, wild - left + 60, 1);
    for (let px = left + (row % 2 ? 10 : 0); px < wild + 60; px += 20) {
      if (r() < 0.06) {
        g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.22)' : 'rgba(150,180,160,.05)';
        g.fillRect(px + 1, py + 1, 18, 8);
      }
    }
  }
  // Arched tunnel mouths running back into the dark, water in them, a faint glow deep inside.
  for (let x = left + 60 + r() * 120; x < wild - 60; x += 260 + r() * 160) {
    const w = 70 + r() * 70;
    const sp = 300 + r() * 60;
    const deep = g.createLinearGradient(0, sp - w * 0.5, 0, water);
    deep.addColorStop(0, '#020403');
    deep.addColorStop(0.75, '#08110e');
    deep.addColorStop(1, 'rgba(70,110,90,.5)');
    g.fillStyle = deep;
    g.beginPath();
    g.moveTo(x - w / 2, water);
    g.lineTo(x - w / 2, sp);
    g.arc(x, sp, w / 2, Math.PI, 0);
    g.lineTo(x + w / 2, water);
    g.closePath();
    g.fill();
    // The arch ring of headers, then a smaller arch beyond it, further in.
    g.strokeStyle = 'rgba(150,170,150,.1)';
    g.lineWidth = 6;
    g.beginPath();
    g.arc(x, sp, w / 2 + 3, Math.PI, 0);
    g.stroke();
    g.strokeStyle = 'rgba(120,150,130,.06)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x, sp + w * 0.12, w * 0.3, Math.PI, 0);
    g.moveTo(x - w * 0.3, sp + w * 0.12);
    g.lineTo(x - w * 0.3, water);
    g.moveTo(x + w * 0.3, sp + w * 0.12);
    g.lineTo(x + w * 0.3, water);
    g.stroke();
    // Grime run down from the arch.
    g.fillStyle = 'rgba(0,0,0,.2)';
    for (let k = 0; k < 4; k++) g.fillRect(x - w / 2 + r() * w, sp - w / 2 - 30 - r() * 30, 3 + r() * 4, 30 + r() * 30);
  }
  // Round outfalls high in the wall, rust run under each, a dribble from some.
  for (let x = left + 140 + r() * 200; x < wild - 40; x += 210 + r() * 220) {
    const y = 160 + r() * 110;
    const rad = 10 + r() * 12;
    g.fillStyle = 'rgba(120,70,30,.18)';
    g.fillRect(x - rad * 0.6, y, rad * 1.2, 50 + r() * 60);
    g.fillStyle = '#26302c';
    g.beginPath();
    g.arc(x, y, rad + 4, 0, TAU);
    g.fill();
    g.fillStyle = '#030505';
    g.beginPath();
    g.arc(x, y, rad, 0, TAU);
    g.fill();
    if (r() < 0.55) {
      g.strokeStyle = 'rgba(150,190,170,.22)';
      g.lineWidth = 1.6 + r() * 2;
      g.beginPath();
      g.moveTo(x, y + rad - 2);
      g.quadraticCurveTo(x + 3, y + rad + 10, x + 4, water);
      g.stroke();
    }
  }
  // The slime line where the water has stood, and a darker band under it.
  const tide = g.createLinearGradient(0, 400, 0, water);
  tide.addColorStop(0, 'rgba(0,0,0,0)');
  tide.addColorStop(0.35, `rgba(${SLIME},.22)`);
  tide.addColorStop(1, 'rgba(0,0,0,.4)');
  g.fillStyle = tide;
  g.fillRect(left, 400, wild - left + 60, water - 400);
  // Rubble heaped against the break.
  g.restore();
  g.fillStyle = '#0d1614';
  g.beginPath();
  g.moveTo(wild - 200, water);
  for (let x = wild - 200; x < wild + 180; x += 14) g.lineTo(x, water - 30 - Math.sin(((x - wild + 200) / 380) * Math.PI) * 60 - r() * 10);
  g.lineTo(wild + 180, water);
  g.closePath();
  g.fill();

  // Nearer: big brick piers holding the vault, stone bands round them, the vault's arches springing off them.
  const pier = '#0d1513';
  let last = null;
  for (let x = left + 80 + r() * 60; x < wild + 40; x += 360 + r() * 80) {
    const w = 46 + r() * 12;
    g.fillStyle = pier;
    g.fillRect(x - w / 2, roof, w, water - roof + 30);
    g.fillStyle = 'rgba(150,170,150,.06)';
    for (const by of [roof + 90, 260, 380]) g.fillRect(x - w / 2 - 4, by, w + 8, 7);
    g.fillStyle = 'rgba(170,200,180,.05)';
    g.fillRect(x - w / 2, roof, 3, water - roof);
    g.fillStyle = `rgba(${SLIME},.5)`;
    g.fillRect(x - w / 2, 430, w, 14);
    if (last !== null) {
      // The vault between this pier and the last.
      const a = last;
      const b = x - w / 2;
      g.fillStyle = pier;
      g.beginPath();
      g.moveTo(a, roof - 10);
      g.lineTo(a, roof + 110);
      g.quadraticCurveTo((a + b) / 2, roof + 10, b, roof + 110);
      g.lineTo(b, roof - 10);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(150,170,150,.08)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(a, roof + 110);
      g.quadraticCurveTo((a + b) / 2, roof + 10, b, roof + 110);
      g.stroke();
    }
    last = x + w / 2;
    // Chains hanging down from the vault.
    if (r() < 0.6) {
      const cx = x + 80 + r() * 140;
      const long = 60 + r() * 120;
      g.strokeStyle = 'rgba(30,36,34,.9)';
      g.lineWidth = 2;
      g.setLineDash([3, 2]);
      g.beginPath();
      g.moveTo(cx, roof + 30);
      g.lineTo(cx + (r() - 0.5) * 8, roof + 30 + long);
      g.stroke();
      g.setLineDash([]);
    }
  }
  // The roof: a near-black band, low teeth of lime under it, and rock teeth once it's the cave's.
  g.fillStyle = '#050908';
  g.beginPath();
  g.moveTo(left - 10, top - 10);
  for (let x = left - 10; x <= right + 30; x += 30) g.lineTo(x, roof + 8 + (x > wild ? r() * 20 : r() * 4));
  g.lineTo(right + 30, top - 10);
  g.closePath();
  g.fill();
  straws(g, left, roof + 10, wild - left, r, (wild - left) / 9);
  for (let x = wild - 40; x < right; x += 30 + r() * 40) mcSpike(g, x, 8 + r() * 14, roof + 12, roof + 30 + r() * 70, '#050908', r);
}

// ---------- The world over the drains: the headwall, the vault, the grates' light, the pours ----------

// Where the drains' roof starts: a stone headwall with the town's arms on its keystone and its grate torn open by his roots.
const mouthSprite = () =>
  sprite('drainmouth', [-150, -330, 330, 460], (g) => {
    const r = seeded(7419);
    // The face: big dressed stones, rough on the left where it meets the cave, an arch ring along its underside.
    // The underside: an arch ring along the vault, rising steeply on the left into the cave's roof, so the wall grows out of it.
    const under = (px) => (px < -60 ? 74 - ((-60 - px) / 60) ** 2 * 140 : 74 - ((px + 60) / 210) * 26);
    const face = () => {
      g.moveTo(-104, -330);
      g.lineTo(180, -330);
      g.lineTo(180, under(180) - 6);
      for (let px = 180; px >= -120; px -= 6) g.lineTo(px, under(px));
      for (let py = under(-120) - 20; py > -330; py -= 26) g.lineTo(-124 + Math.sin(py * 0.05) * 10 + r() * 8, py);
      g.closePath();
    };
    const stone = g.createLinearGradient(-120, 0, 180, 0);
    stone.addColorStop(0, '#2f3832');
    stone.addColorStop(0.35, '#4b544a');
    stone.addColorStop(1, '#1c221f');
    outlined(g, stone, face, 3);
    g.save();
    g.beginPath();
    face();
    g.clip();
    // Courses of big blocks, each a little different, lit on top.
    for (let py = -330, row = 0; py < 80; py += 26, row++) {
      for (let px = -130 + (row % 2 ? 22 : 0); px < 190; px += 40 + r() * 16) {
        const w = 40 + r() * 12;
        g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.14)' : 'rgba(200,220,190,.05)';
        g.fillRect(px + 1, py + 1, w - 3, 23);
        g.fillStyle = 'rgba(210,225,200,.12)';
        g.fillRect(px + 1, py + 1, w - 3, 1.4);
        g.fillStyle = 'rgba(0,0,0,.55)';
        g.fillRect(px - 1, py, 2, 26);
      }
      g.fillStyle = 'rgba(0,0,0,.55)';
      g.fillRect(-130, py + 24, 320, 2);
    }
    // The arch ring: wedge stones along the underside, the keystone in the middle with the town's arms.
    for (let px = -60; px < 180; px += 22) {
      const y0 = under(px);
      g.fillStyle = 'rgba(214,226,206,.08)';
      g.fillRect(px + 1, y0 - 22, 20, 20);
      g.fillStyle = 'rgba(0,0,0,.6)';
      g.fillRect(px - 1, y0 - 24, 2, 24);
    }
    g.fillStyle = 'rgba(0,0,0,.5)';
    g.fillRect(-120, under(-96) - 24, 320, 2);
    // Grime and lime run down the face, moss along the top of the ring.
    bleed(g, -120, -300, 300, 340, r, 40);
    g.restore();
    const kx = 30;
    const ky = under(kx) - 6;
    outlined(g, '#6a7266', () => {
      g.moveTo(kx - 16, ky - 48);
      g.lineTo(kx + 16, ky - 48);
      g.lineTo(kx + 12, ky + 4);
      g.lineTo(kx - 12, ky + 4);
      g.closePath();
    }, 2);
    // The arms: a fish over three waves, worn.
    g.strokeStyle = 'rgba(16,20,18,.8)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse(kx, ky - 30, 7, 3.4, 0, 0, TAU);
    g.moveTo(kx + 7, ky - 30);
    g.lineTo(kx + 11, ky - 34);
    g.lineTo(kx + 11, ky - 26);
    g.closePath();
    for (let k = 0; k < 3; k++) {
      g.moveTo(kx - 9, ky - 18 + k * 5);
      g.quadraticCurveTo(kx - 4, ky - 21 + k * 5, kx, ky - 18 + k * 5);
      g.quadraticCurveTo(kx + 4, ky - 15 + k * 5, kx + 9, ky - 18 + k * 5);
    }
    g.stroke();
    // The grate: a frame of bars hanging off one hinge, bent where his roots tore through.
    g.save();
    g.translate(-60, under(-60) - 2);
    g.rotate(0.5);
    g.strokeStyle = INK;
    g.lineWidth = 4.4;
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const bend = k > 2 ? (k - 2) * 3 : 0;
      g.moveTo(k * 12, 0);
      g.quadraticCurveTo(k * 12 + bend, 26, k * 12 - bend * 0.5, 44 - k * 3);
    }
    g.moveTo(-2, 4);
    g.lineTo(64, 4);
    g.moveTo(-2, 24);
    g.lineTo(40, 26);
    g.stroke();
    g.strokeStyle = '#4a4f4c';
    g.lineWidth = 2;
    g.stroke();
    g.strokeStyle = RUST;
    g.lineWidth = 1;
    g.beginPath();
    for (let k = 0; k < 6; k++) g.moveTo(k * 12 + 1, 8 + k * 2), g.lineTo(k * 12 + 1, 14 + k * 2);
    g.stroke();
    g.restore();
    // His roots: over the top, down the face, one through the grate and hanging below.
    for (const [rx, long, w] of [[-80, 360, 14], [-20, 300, 10], [120, 330, 12]]) mcRoot(g, rx, -330, long, w, r);
    for (let px = -60; px < 180; px += 20 + r() * 20) mcClump(g, px, under(px) - 26 + r() * 4, 9 + r() * 6, '#1f5226', r);
    // Moss thick along the rising edge, where it meets the cave.
    for (let px = -118; px < -60; px += 9) mcClump(g, px, under(px) + 2, 8 + r() * 5, '#245c2c', r);
    for (let k = 0; k < 7; k++) {
      const px = -116 + r() * 290;
      mcBeard(g, px, under(px) + 2, 16 + r() * 40, r);
    }
    hangingVine(g, -100, under(-100), 90, r);
    hangingVine(g, 160, under(160), 50, r);
  });

// The drains' vault overhead, in pieces: brick, stone ribs with keystones, a pipe on brackets under it, street grates where the light
// comes in, and past the break, wet rock.
const VAULT = 800;
const vaultSprite = (road, k) =>
  sprite(`drainvault${k}`, [k * VAULT - 30, -300, VAULT + 60, 420], (g) => {
    const r = seeded(8123 + k * 41);
    const left = k * VAULT;
    const end = left + VAULT;
    const wild = road.sewer.wild;
    const soffit = (px) => 36 + Math.sin(px * 0.011) * 4;
    // The cave's rock past the break: a dark roof with teeth.
    if (end > wild - 120) {
      g.fillStyle = '#040808';
      g.beginPath();
      g.moveTo(Math.max(left - 30, wild - 140), -300);
      g.lineTo(end + 30, -300);
      for (let px = end + 30; px >= Math.max(left - 30, wild - 140); px -= 16 + r() * 14) {
        g.lineTo(px, 30 + Math.sin(px * 0.017) * 12 + r() * 12);
        if (r() < 0.35) g.lineTo(px - 5, 44 + r() * 40), g.lineTo(px - 10, 34);
      }
      g.closePath();
      g.fill();
      for (let i = 0; i < 40; i++) {
        g.fillStyle = r() < 0.5 ? 'rgba(170,246,222,.8)' : 'rgba(120,214,196,.55)';
        g.fillRect(Math.max(left, wild - 100) + r() * (end - Math.max(left, wild - 100)), -10 + r() * 40, 1.6, 1.6);
      }
    }
    if (left >= wild) return;
    const bEnd = Math.min(end + 30, wild);
    // Brick, out to a broken end at the break.
    const band = () => {
      g.moveTo(left - 30, -300);
      g.lineTo(bEnd, -300);
      if (bEnd === wild) for (let py = -300; py < 40; py += 24) g.lineTo(wild + (r() - 0.5) * 30 - (py > 0 ? py * 0.6 : 0), py);
      for (let px = bEnd; px >= left - 30; px -= 10) g.lineTo(px, soffit(px));
      g.closePath();
    };
    outlined(g, '#1d1714', band, 2.4);
    g.save();
    g.beginPath();
    band();
    g.clip();
    // Darker than the walkways: the roof stays out of the way of the play plane.
    brickRows(g, left - 30, -40, bEnd - left + 30, 90, r, { bricks: ['#211913', '#261c16', '#1c1511', '#2a1f18'], mortar: '#080605', gone: 0.04 });
    const fade = g.createLinearGradient(0, -40, 0, 44);
    fade.addColorStop(0, 'rgba(0,0,0,.85)');
    fade.addColorStop(0.7, 'rgba(0,0,0,.35)');
    fade.addColorStop(1, 'rgba(0,0,0,.1)');
    g.fillStyle = fade;
    g.fillRect(left - 30, -300, bEnd - left + 30, 350);
    g.restore();
    straws(g, left, soffit(left) + 1, bEnd - left, r, (bEnd - left) / 14);
    slimeDrips(g, left, soffit(left) + 1, bEnd - left, r, (bEnd - left) / 40);
    // Stone ribs every 200, hanging a little lower, a keystone in each.
    for (let px = left + 100; px < bEnd - 20; px += 200) {
      outlined(g, '#3a4139', () => g.rect(px - 12, -40, 24, soffit(px) + 52), 2);
      g.fillStyle = 'rgba(220,230,210,.08)';
      g.fillRect(px - 10, -38, 3, soffit(px) + 48);
      g.fillStyle = 'rgba(0,0,0,.4)';
      for (let py = -30; py < soffit(px) + 10; py += 18) g.fillRect(px - 12, py, 24, 1.6);
      outlined(g, '#4c5449', () => {
        g.moveTo(px - 15, soffit(px) + 4);
        g.lineTo(px + 15, soffit(px) + 4);
        g.lineTo(px + 10, soffit(px) + 20);
        g.lineTo(px - 10, soffit(px) + 20);
        g.closePath();
      }, 2);
      mcBeard(g, px - 6, soffit(px) + 18, 10 + r() * 22, r, '#1a3a1c', '#3c6a30');
    }
    // A pipe along under the vault on brackets, flanged every so often, rust under the joints.
    const py = 56;
    for (let px = left + 40; px < bEnd - 10; px += 120) {
      g.strokeStyle = INK;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(px, soffit(px));
      g.lineTo(px, py - 4);
      g.stroke();
    }
    outlined(g, '#3a3f3e', () => g.rect(left - 30, py - 5, bEnd - left + 30, 10), 2);
    g.fillStyle = 'rgba(220,230,220,.2)';
    g.fillRect(left - 30, py - 3.5, bEnd - left + 30, 1.6);
    for (let px = left + 10 + r() * 60; px < bEnd; px += 90 + r() * 80) {
      outlined(g, '#4a504e', () => g.rect(px - 3, py - 8, 6, 16), 1.6);
      g.fillStyle = 'rgba(138,82,40,.5)';
      g.fillRect(px - 2, py + 6, 4, 6 + r() * 14);
    }
    // Where it pours: a branch down and a broken end.
    for (const px of road.sewer.pours) {
      if (px < left - 10 || px > bEnd + 10) continue;
      outlined(g, '#3a3f3e', () => g.rect(px - 6, py, 12, 30), 2);
      outlined(g, '#4a504e', () => g.rect(px - 8, py + 26, 16, 6), 1.8);
      g.fillStyle = '#050707';
      g.beginPath();
      g.ellipse(px, py + 32, 6, 2, 0, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(138,82,40,.6)';
      g.fillRect(px - 5, py + 6, 3, 18);
    }
    // Street grates: daylight through bars from the town above, the light itself drawn apart (grateLight).
    for (const b of road.light ?? []) {
      if (b.x < left - 40 || b.x > bEnd + 40) continue;
      const s = soffit(b.x);
      g.fillStyle = '#050606';
      g.fillRect(b.x - 22, s - 30, 44, 30);
      g.fillStyle = 'rgba(255,236,190,.55)';
      g.fillRect(b.x - 18, s - 26, 36, 6);
      g.fillStyle = INK;
      for (let gx = b.x - 18; gx <= b.x + 18; gx += 6) g.fillRect(gx - 1.2, s - 28, 2.4, 30);
      outlined(g, '#565e54', () => g.rect(b.x - 24, s - 2, 48, 6), 1.8);
    }
  });

// Light through a grate: faint, behind the floors, striped by the bars, a soft pool where it lands. Through rock past the break (`wild`),
// a ragged hole and no stripes.
const grateLight = (x, floor, wild) =>
  sprite(`drainlight${x},${floor},${wild ? 1 : 0}`, [x - 70, 20, 190, floor + 20 - 20], (g) => {
    const top = 38;
    const lean = 30;
    const w = 40;
    const fall = g.createLinearGradient(0, top, 0, floor);
    fall.addColorStop(0, 'rgba(255,236,190,.14)');
    fall.addColorStop(0.6, 'rgba(255,226,170,.06)');
    fall.addColorStop(1, 'rgba(255,220,160,.025)');
    g.fillStyle = fall;
    // Feathered: three passes, each narrower.
    for (let k = 0; k < 3; k++) {
      const pad = (2 - k) * 6;
      g.beginPath();
      g.moveTo(x - w / 2 - pad, top);
      g.lineTo(x + w / 2 + pad, top);
      g.lineTo(x + w / 2 + pad * 1.6 + lean + 14, floor);
      g.lineTo(x - w / 2 - pad * 1.6 + lean - 14, floor);
      g.closePath();
      g.fill();
    }
    if (!wild) {
      // The bars' shadows run down the beam.
      g.globalCompositeOperation = 'destination-out';
      g.strokeStyle = 'rgba(0,0,0,.55)';
      g.lineWidth = 2.6;
      g.beginPath();
      for (let gx = -18; gx <= 18; gx += 6) {
        g.moveTo(x + gx, top);
        g.lineTo(x + gx * 1.7 + lean, floor);
      }
      g.stroke();
      g.globalCompositeOperation = 'source-over';
    }
    g.fillStyle = 'rgba(255,226,160,.09)';
    g.beginPath();
    g.ellipse(x + lean, floor, w * 0.95, 5, 0, 0, TAU);
    g.fill();
  });

// Behind the floors: the headwall, the vault, the light, and water pouring out of the pipes into the gaps.
export function drawDrainWorld(g, road, l, right, now) {
  const sw = road.sewer;
  for (const b of road.light ?? []) if (b.x + 140 > l && b.x - 80 < right) stamp(g, grateLight(b.x, b.y, b.x > sw.wild));
  const first = Math.floor((sw.mouth + 60) / VAULT);
  for (let k = Math.max(first, Math.floor(l / VAULT)); k * VAULT < right && k * VAULT < road.end; k++) {
    if (k === first) {
      // The first piece starts at the headwall.
      g.save();
      g.beginPath();
      g.rect(sw.mouth + 20, -400, VAULT * 2, 600);
      g.clip();
      stamp(g, vaultSprite(road, k));
      g.restore();
    } else stamp(g, vaultSprite(road, k));
  }
  if (sw.mouth + 200 > l && sw.mouth - 160 < right) stamp(g, mouthSprite(), sw.mouth, 0);
  // Pours: a ribbon of water from each pipe down to the pool, broken into running streaks, white where it lands.
  const t = now / 1000;
  for (const px of sw.pours) {
    if (px + 30 < l || px - 30 > right) continue;
    const top = 90;
    const bottom = LAVA_Y + 4;
    g.fillStyle = 'rgba(150,180,150,.3)';
    g.beginPath();
    g.moveTo(px - 4, top);
    g.quadraticCurveTo(px - 3, (top + bottom) / 2, px - 5, bottom);
    g.lineTo(px + 5, bottom);
    g.quadraticCurveTo(px + 3, (top + bottom) / 2, px + 4, top);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(214,232,206,.6)';
    g.lineWidth = 1.6;
    g.setLineDash([22, 9]);
    g.lineDashOffset = -t * 260;
    g.beginPath();
    g.moveTo(px - 1.5, top);
    g.lineTo(px - 2, bottom);
    g.moveTo(px + 2, top + 8);
    g.lineTo(px + 2.5, bottom);
    g.stroke();
    g.setLineDash([]);
    for (let k = 0; k < 5; k++) {
      const u = (t * 1.6 + k / 5) % 1;
      g.fillStyle = `rgba(226,240,220,${(0.5 * (1 - u)).toFixed(2)})`;
      g.beginPath();
      g.ellipse(px + (k - 2) * 4 * u * 2, bottom - 2 - u * 8, 3 + u * 6, 1.6 + u * 2, 0, 0, TAU);
      g.fill();
    }
  }
}

// ---------- Floors ----------

// A brick pier from a walkway down into the water: slime where the water stands, a tide line, lime under its cap.
function brickPier(g, cx, top, bottom, w, r) {
  const body = () => g.rect(cx - w / 2, top, w, bottom - top);
  outlined(g, MORTAR, body, 2);
  g.save();
  g.beginPath();
  body();
  g.clip();
  brickRows(g, cx - w / 2, top, w, bottom - top, r, { bw: 15, jog: r() * 8, gone: 0.04 });
  const shade = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  shade.addColorStop(0, 'rgba(0,0,0,.45)');
  shade.addColorStop(0.4, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,.35)');
  g.fillStyle = shade;
  g.fillRect(cx - w / 2, top, w, bottom - top);
  const damp = g.createLinearGradient(0, LAVA_Y - 90, 0, bottom);
  damp.addColorStop(0, 'rgba(20,34,18,0)');
  damp.addColorStop(0.45, `rgba(${SLIME},.6)`);
  damp.addColorStop(1, 'rgba(6,12,6,.85)');
  g.fillStyle = damp;
  g.fillRect(cx - w / 2, LAVA_Y - 90, w, bottom - LAVA_Y + 90);
  g.fillStyle = 'rgba(220,230,200,.22)';
  g.fillRect(cx - w / 2, LAVA_Y - 48, w, 1.4);
  bleed(g, cx - w / 2, top, w, 120, r, 4);
  g.restore();
  // Weed trailing at the water.
  for (let k = 0; k < 3; k++) mcBeard(g, cx - w / 2 + 4 + r() * (w - 8), LAVA_Y - 40 - r() * 20, 10 + r() * 20, r, '#1a3a1c', '#3c6a30');
}

// A walkway of the drains: a stone coping to stand on (its top the brightest line), brick under it stepping in on two corbel courses,
// slime on the bottom course, lime and wet streaks, a grate and a ring on the wide ones, a pier down to the water under them.
// `cracked` ones give way: a web of pale cracks, bricks out of line, a bite out of the coping.
function drainFloor(g, pl, r, cracked = false) {
  const { x, y, w } = pl;
  const wide = w >= 200;
  if (wide) brickPier(g, x + w * (0.45 + r() * 0.1), y + 34, LAVA_Y + 24, 32 + r() * 8, r);
  const body = () => {
    g.moveTo(x + 1, y + 6);
    g.lineTo(x + w - 1, y + 6);
    g.lineTo(x + w - 1, y + 24);
    g.lineTo(x + w - 7, y + 24);
    g.lineTo(x + w - 7, y + 31);
    g.lineTo(x + w - 14, y + 31);
    g.lineTo(x + w - 14, y + 38);
    g.lineTo(x + 14, y + 38);
    g.lineTo(x + 14, y + 31);
    g.lineTo(x + 7, y + 31);
    g.lineTo(x + 7, y + 24);
    g.lineTo(x + 1, y + 24);
    g.closePath();
  };
  outlined(g, MORTAR, body, 2.2);
  g.save();
  g.beginPath();
  body();
  g.clip();
  brickRows(g, x, y + 6, w, 34, r, { jog: cracked ? 4 : r() * 8, gone: cracked ? 0.08 : 0.03 });
  if (cracked) {
    // Bricks slipped out of line.
    for (let i = 0; i < w / 30; i++) {
      g.fillStyle = pick(r, BRICKS);
      g.fillRect(x + r() * w, y + 10 + r() * 20 + 2, 14, 5);
    }
  }
  const fall = g.createLinearGradient(0, y + 6, 0, y + 38);
  fall.addColorStop(0, 'rgba(0,0,0,.4)');
  fall.addColorStop(0.2, 'rgba(0,0,0,0)');
  fall.addColorStop(1, 'rgba(0,0,0,.5)');
  g.fillStyle = fall;
  g.fillRect(x, y + 6, w, 34);
  // The bottom course slimed over, its top edge wavy.
  g.fillStyle = `rgba(${SLIME},.7)`;
  g.beginPath();
  g.moveTo(x, y + 40);
  for (let px = x; px <= x + w; px += 8) g.lineTo(px, y + 30 + Math.sin(px * 0.13) * 1.5 + r() * 2);
  g.lineTo(x + w, y + 40);
  g.closePath();
  g.fill();
  bleed(g, x, y + 8, w, 26, r, w / 18);
  if (wide && !cracked) {
    // A storm grate in the face, dark behind its bars, rust run under it.
    const gx = x + w * (0.2 + r() * 0.15);
    g.fillStyle = '#040505';
    g.fillRect(gx, y + 11, 22, 9);
    g.fillStyle = 'rgba(138,82,40,.5)';
    g.fillRect(gx + 3, y + 20, 16, 12);
    g.fillStyle = '#3c4240';
    for (let bx = gx + 2; bx < gx + 22; bx += 5) g.fillRect(bx, y + 11, 1.8, 9);
  }
  g.restore();
  if (wide && !cracked) {
    // An iron ring for a boat that hasn't come in years.
    const rx = x + w * (0.66 + r() * 0.2);
    g.fillStyle = 'rgba(138,82,40,.45)';
    g.fillRect(rx - 1.5, y + 18, 3, 14);
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(rx, y + 19, 5, 0, TAU);
    g.stroke();
    g.strokeStyle = RUST;
    g.lineWidth = 1.4;
    g.stroke();
  }
  straws(g, x + 16, y + 39, w - 32, r, w / 16);
  slimeDrips(g, x + 14, y + 38, w - 28, r, w / 28);

  // The coping.
  const cap = () => {
    if (cracked) {
      // A bite out of its far end.
      g.moveTo(x - 3, y);
      g.lineTo(x + w - 14, y);
      g.lineTo(x + w - 8, y + 4);
      g.lineTo(x + w + 3, y + 3);
      g.lineTo(x + w + 3, y + 9);
      g.lineTo(x - 3, y + 9);
      g.closePath();
    } else g.roundRect(x - 3, y, w + 6, 9, 2);
  };
  const stone = g.createLinearGradient(0, y, 0, y + 9);
  stone.addColorStop(0, '#959b8a');
  stone.addColorStop(1, '#575e52');
  outlined(g, stone, cap, 2);
  g.save();
  g.beginPath();
  cap();
  g.clip();
  g.fillStyle = 'rgba(0,0,0,.5)';
  for (let px = x + 20 + r() * 20; px < x + w - 8; px += 34 + r() * 18) g.fillRect(px, y, 1.6, 9);
  for (let i = 0; i < w / 7; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.18)' : 'rgba(230,236,220,.16)';
    g.fillRect(x + r() * w, y + 2 + r() * 6, 1 + r() * 2, 1);
  }
  g.restore();
  if (cracked) {
    for (const [c, lw, off] of [['rgba(8,10,8,.8)', 1.8, 0], ['rgba(226,232,218,.7)', 1, -1.2]]) {
      g.strokeStyle = c;
      g.lineWidth = lw;
      g.beginPath();
      const cr = seeded(Math.round(x * 3 + y));
      for (let px = x + 14 + cr() * 10; px < x + w - 10; px += 22 + cr() * 16) {
        g.moveTo(px + off, y + 1);
        g.lineTo(px + 4 - cr() * 8 + off, y + 7);
        g.lineTo(px + 6 - cr() * 12 + off, y + 18);
        g.lineTo(px + 2 - cr() * 10 + off, y + 32);
      }
      g.stroke();
    }
    // Grit trickling out of the cracks.
    g.fillStyle = 'rgba(200,196,180,.5)';
    for (let i = 0; i < w / 12; i++) g.fillRect(x + r() * w, y + 39 + r() * 10, 1.2, 1.2);
  }
  // Moss in the coping's joints, a little lime crust, and the wet top line.
  for (let px = x + 10 + r() * 30; px < x + w - 6; px += 40 + r() * 50) {
    g.fillStyle = '#2f5a26';
    g.beginPath();
    g.ellipse(px, y + 1, 4 + r() * 4, 2.2, 0, Math.PI, 0);
    g.fill();
    g.fillStyle = 'rgba(170,220,120,.5)';
    g.fillRect(px - 2, y - 1, 2, 1);
  }
  g.fillStyle = WET;
  g.fillRect(x - 1, y - 0.4, w + 2, 2);
  g.fillStyle = 'rgba(228,238,220,.28)';
  g.fillRect(x + 2, y + 3, w - 4, 1);
}

// Raw wet rock of the cave the drains broke into: a rounded shelf, columns lit on the left by the teal water light, dark under the lip,
// beads of water off it, glow in its cracks. `bottom` takes it down to the water.
function wildRock(g, x, y, w, r, bottom = 0) {
  const n = Math.max(3, Math.round(w / 26));
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    return [x + 2 + (w - 4) * u + (i && i < n ? (r() - 0.5) * 8 : 0), bottom || y + 20 + Math.sin(u * Math.PI) * (14 + w * 0.06) + r() * 10];
  });
  const body = () => {
    g.moveTo(x, y + 4);
    g.lineTo(x + w, y + 4);
    g.quadraticCurveTo(x + w + 4, pts[n][1] - 10, pts[n][0], pts[n][1]);
    for (let i = n - 1; i >= 0; i--) g.quadraticCurveTo(pts[i][0], pts[i][1] + 4, (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    g.quadraticCurveTo(x - 4, pts[0][1] - 10, x, y + 4);
    g.closePath();
  };
  const deep = Math.max(...pts.map((p) => p[1])) - y;
  const fill = g.createLinearGradient(0, y, 0, y + deep);
  fill.addColorStop(0, '#46585a');
  fill.addColorStop(0.3, '#2a3838');
  fill.addColorStop(1, '#0b1213');
  outlined(g, fill, body, 2.2);
  g.save();
  g.beginPath();
  body();
  g.clip();
  // Columns: lit on the left, shadowed on the right, broken tops.
  // Blocks of rock, each lit on its left and dark on its right, stacked in uneven tiers with broken joints between.
  for (let ty = y + 8, tier = 0; ty < y + deep; tier++) {
    const th = 18 + r() * (bottom ? 40 : 14);
    for (let px = x - 6 + r() * 12; px < x + w; ) {
      const cw = 10 + r() * 40;
      const face = g.createLinearGradient(px, 0, px + cw, 0);
      face.addColorStop(0, `rgba(150,210,200,${(0.1 + r() * 0.08).toFixed(2)})`);
      face.addColorStop(0.45, 'rgba(150,210,200,0)');
      face.addColorStop(1, 'rgba(0,0,0,.32)');
      g.fillStyle = face;
      g.beginPath();
      // Each block its own height and slant, so the tiers don't line up into masonry.
      const dy = (r() - 0.5) * 14;
      g.moveTo(px, ty + dy + r() * 6);
      g.lineTo(px + cw * 0.5, ty + dy + r() * 6 - 3);
      g.lineTo(px + cw, ty + dy + r() * 6);
      g.lineTo(px + cw - r() * 6, ty + th + (r() - 0.5) * 12);
      g.lineTo(px + r() * 6, ty + th + (r() - 0.5) * 12);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(0,0,0,.26)';
      g.lineWidth = 1.2;
      g.stroke();
      px += cw;
    }
    ty += th;
  }
  if (bottom) {
    const damp = g.createLinearGradient(0, LAVA_Y - 120, 0, bottom);
    damp.addColorStop(0, 'rgba(0,0,0,0)');
    damp.addColorStop(1, 'rgba(0,6,6,.8)');
    g.fillStyle = damp;
    g.fillRect(x - 4, LAVA_Y - 120, w + 8, bottom - LAVA_Y + 124);
  }
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(x - 4, y + 8, w + 8, 6);
  for (let i = 0; i < w / 5; i++) {
    g.fillStyle = r() < 0.6 ? 'rgba(0,0,0,.3)' : 'rgba(170,220,210,.16)';
    g.fillRect(x + r() * w, y + 12 + r() * (deep - 12), 1 + r() * 1.5, 1 + r() * 1.5);
  }
  for (let i = 0; i < w / 40; i++) {
    g.fillStyle = 'rgba(120,230,200,.45)';
    g.fillRect(x + r() * w, y + 14 + r() * (deep - 20), 2 + r() * 3, 1.2);
  }
  g.restore();
  // Water beading off the lip, a tooth of rock or two under it.
  if (!bottom) for (let i = 1; i < n; i++) if (r() < 0.3) mcSpike(g, pts[i][0], 4 + r() * 3, pts[i][1] - 2, pts[i][1] + 6 + r() * 12, '#121b1b', r);
  g.fillStyle = 'rgba(170,220,210,.5)';
  for (let px = x + 8 + r() * 14; px < x + w - 4; px += 22 + r() * 30) g.fillRect(px, y + 13 + r() * 6, 1.4, 2.6);
  // The top: wet stone, a pale line to stand on.
  const top = g.createLinearGradient(0, y, 0, y + 9);
  top.addColorStop(0, '#7e9692');
  top.addColorStop(1, '#3b4b4a');
  outlined(g, top, () => g.roundRect(x - 2, y, w + 4, 9, 4), 2);
  g.fillStyle = '#e2f0ea';
  g.fillRect(x + 1, y - 0.2, w - 2, 1.8);
  g.fillStyle = 'rgba(190,240,225,.35)';
  for (let i = 0; i < w / 26; i++) g.fillRect(x + r() * w, y + 4 + r() * 3, 2 + r() * 4, 1);
}

export const drainFloorSprite = (pl) => sprite(`drain${pl.x},${pl.y},${pl.w}`, [pl.x - 10, pl.y - 6, pl.w + 20, (pl.w >= 200 ? LAVA_Y + 30 : pl.y + 64) - pl.y + 6], (g) => drainFloor(g, pl, seeded((pl.x + 1000) * 31 + pl.y)));
export const drainCrackedSprite = (pl) => sprite(`draincr${pl.x},${pl.y},${pl.w}`, [pl.x - 10, pl.y - 6, pl.w + 20, 70], (g) => drainFloor(g, pl, seeded((pl.x + 1000) * 37 + pl.y), true));
export const wildRockSprite = (pl) => sprite(`drainwild${pl.x},${pl.y},${pl.w}`, [pl.x - 10, pl.y - 6, pl.w + 20, 100], (g) => wildRock(g, pl.x, pl.y, pl.w, seeded((pl.x + 1000) * 41 + pl.y)));

// The way down: a quay wall of brick to the water that gives out at `wild` into the cave's raw rock, the drain's last stone end
// broken off over it.
export const drainWaySprite = (pl, wild) =>
  sprite(`drainway${pl.x},${pl.y},${pl.w}`, [pl.x - 10, pl.y - 6, pl.w + 20, LAVA_Y + 36 - pl.y], (g) => {
    const r = seeded((pl.x + 1000) * 43 + pl.y);
    const { x, y, w } = pl;
    wildRock(g, x, y, w, r, LAVA_Y + 26);
    // The brick part, out to a broken edge.
    const edge = [];
    for (let py = y - 2; py <= LAVA_Y + 30; py += 14) edge.push([wild + (r() - 0.5) * 24 - (py - y) * 0.35, py]);
    const part = () => {
      g.moveTo(x - 3, y - 2);
      for (const [ex, ey] of edge) g.lineTo(ex, ey);
      g.lineTo(x - 3, LAVA_Y + 30);
      g.closePath();
    };
    g.save();
    g.beginPath();
    part();
    g.clip();
    brickRows(g, x, y + 8, w, LAVA_Y + 30 - y, r, { gone: 0.03 });
    // String courses of stone every so often.
    for (let py = y + 50; py < LAVA_Y; py += 70) {
      g.fillStyle = '#545b50';
      g.fillRect(x, py, w, 6);
      g.fillStyle = 'rgba(220,230,210,.18)';
      g.fillRect(x, py, w, 1.2);
    }
    const fall = g.createLinearGradient(0, y + 8, 0, LAVA_Y + 30);
    fall.addColorStop(0, 'rgba(0,0,0,.35)');
    fall.addColorStop(0.15, 'rgba(0,0,0,.05)');
    fall.addColorStop(0.7, `rgba(${SLIME},.3)`);
    fall.addColorStop(1, 'rgba(4,10,4,.85)');
    g.fillStyle = fall;
    g.fillRect(x, y + 8, w, LAVA_Y + 30 - y);
    g.fillStyle = 'rgba(220,230,200,.2)';
    g.fillRect(x, LAVA_Y - 46, w, 1.4);
    bleed(g, x, y + 10, w, LAVA_Y - y - 60, r, w / 10);
    // The coping, its joints, the wet line.
    const stone = g.createLinearGradient(0, y, 0, y + 9);
    stone.addColorStop(0, '#959b8a');
    stone.addColorStop(1, '#575e52');
    g.fillStyle = stone;
    g.fillRect(x - 3, y, w + 6, 9);
    g.fillStyle = 'rgba(0,0,0,.5)';
    for (let px = x + 20; px < x + w; px += 40) g.fillRect(px, y, 1.6, 9);
    g.fillStyle = 'rgba(0,0,0,.6)';
    g.fillRect(x - 3, y + 8, w + 6, 2);
    g.fillStyle = WET;
    g.fillRect(x - 1, y - 0.4, w + 2, 2);
    g.restore();
    // The broken edge itself, ink, with loose bricks hanging off it and lime straws.
    g.strokeStyle = INK;
    g.lineWidth = 2.4;
    g.beginPath();
    edge.forEach(([ex, ey], i) => (i ? g.lineTo(ex, ey) : g.moveTo(ex, ey)));
    g.stroke();
    for (let k = 0; k < 6; k++) {
      const [ex, ey] = edge[1 + Math.floor(r() * (edge.length - 3))];
      outlined(g, pick(r, BRICKS), () => g.rect(ex - 4 + r() * 4, ey + r() * 6, 12, 6), 1.4);
    }
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x - 1, y);
    g.lineTo(x - 1, LAVA_Y + 28);
    g.stroke();
  });

// ---------- The ruins' columns, under the town's slabs ----------

// A column of the town: round, fluted, a capital under the slab it holds, drums with chipped joints, his root wound round it, moss,
// standing in the water.
export function ruinPillar(g, x, top, bottom, r) {
  const w = 30;
  const shaft = () => g.rect(x - w / 2, top + 14, w, bottom - top - 14);
  const stone = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  stone.addColorStop(0, '#2a3229');
  stone.addColorStop(0.3, '#6b7564');
  stone.addColorStop(0.55, '#4b5446');
  stone.addColorStop(1, '#1b211b');
  outlined(g, stone, shaft, 2);
  g.save();
  g.beginPath();
  shaft();
  g.clip();
  // Flutes.
  for (const dx of [-9, -3, 3, 9]) {
    g.fillStyle = 'rgba(0,0,0,.22)';
    g.fillRect(x + dx - 1.2, top + 14, 2.2, bottom - top);
    g.fillStyle = 'rgba(220,232,200,.1)';
    g.fillRect(x + dx - 2.4, top + 14, 1, bottom - top);
  }
  // Drums, each joint chipped somewhere.
  for (let y = top + 50 + r() * 16; y < bottom - 30; y += 44 + r() * 14) {
    g.fillStyle = 'rgba(6,10,6,.7)';
    g.fillRect(x - w / 2, y, w, 1.8);
    g.fillStyle = 'rgba(220,232,200,.14)';
    g.fillRect(x - w / 2, y + 1.8, w, 1);
    const cx = x - w / 2 + r() * (w - 8);
    g.fillStyle = '#20271f';
    g.beginPath();
    g.moveTo(cx, y - 1);
    g.lineTo(cx + 7, y - 1);
    g.lineTo(cx + 3, y + 4);
    g.closePath();
    g.fill();
  }
  // Damp from the water up, slime at the line.
  const damp = g.createLinearGradient(0, LAVA_Y - 110, 0, bottom);
  damp.addColorStop(0, 'rgba(10,30,14,0)');
  damp.addColorStop(0.6, 'rgba(24,60,26,.6)');
  damp.addColorStop(1, 'rgba(4,14,6,.9)');
  g.fillStyle = damp;
  g.fillRect(x - w / 2, LAVA_Y - 110, w, bottom - LAVA_Y + 110);
  g.restore();
  // The capital: a block (abacus) over a rounded cushion, a little wider than the shaft.
  outlined(g, '#5e6858', () => {
    g.moveTo(x - w / 2 - 1, top + 16);
    g.quadraticCurveTo(x - w / 2 - 6, top + 10, x - w / 2 - 8, top + 7);
    g.lineTo(x + w / 2 + 8, top + 7);
    g.quadraticCurveTo(x + w / 2 + 6, top + 10, x + w / 2 + 1, top + 16);
    g.closePath();
  }, 2);
  outlined(g, '#727c6a', () => g.rect(x - w / 2 - 10, top, w + 20, 8), 2);
  g.fillStyle = 'rgba(228,238,210,.25)';
  g.fillRect(x - w / 2 - 9, top + 1, w + 18, 1.2);
  // His root, wound round the shaft: behind on one turn, over it on the next.
  const rt = top + 30 + r() * 60;
  g.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const y0 = rt + k * 46;
    if (y0 > bottom - 40) break;
    for (const [c, lw] of [[INK, 6], ['#3a2c1c', 3.4], ['#5a4428', 1.2]]) {
      g.strokeStyle = c;
      g.lineWidth = lw;
      g.beginPath();
      g.moveTo(x - w / 2 - 3, y0);
      g.quadraticCurveTo(x, y0 + 30, x + w / 2 + 3, y0 + 18);
      g.stroke();
    }
  }
  g.lineCap = 'butt';
  for (let i = 0; i < 6; i++) {
    g.fillStyle = r() < 0.5 ? '#2f6b2a' : '#3f8a32';
    g.beginPath();
    g.ellipse(x + (r() - 0.5) * w * 0.9, bottom - 30 - r() * 70, 4 + r() * 6, 2.6 + r() * 3, 0, 0, TAU);
    g.fill();
  }
  mcBeard(g, x - 8 + r() * 16, top + 8, 18 + r() * 26, r);
  hangingVine(g, x - w * 0.3, top + 8, 30 + r() * 50, r);
}

// The slab's face: a broken cornice of the town under the moss (a dentil row and a moulding), cut through where the stone cracked.
export function townCornice(g, x, y, w, r) {
  const gaps = [];
  for (let k = 0; k < 1 + Math.floor(w / 220); k++) gaps.push(x + r() * w);
  const open = (px) => gaps.some((gx) => Math.abs(px - gx) < 12);
  g.fillStyle = 'rgba(200,214,180,.12)';
  g.fillRect(x + 4, y + 21, w - 8, 1.4);
  for (let px = x + 8; px < x + w - 8; px += 7) {
    if (open(px)) continue;
    g.fillStyle = 'rgba(4,8,4,.45)';
    g.fillRect(px, y + 23, 3, 4);
    g.fillStyle = 'rgba(200,214,180,.1)';
    g.fillRect(px + 3, y + 23, 1, 4);
  }
  g.fillStyle = 'rgba(4,8,4,.4)';
  g.fillRect(x + 6, y + 30, w - 12, 1.6);
  g.fillStyle = 'rgba(200,214,180,.1)';
  g.fillRect(x + 6, y + 31.6, w - 12, 1);
}

// ---------- Props ----------

// A street lamp of the drowned town, leaning: an iron post wound with vine, a lantern with broken panes and his moss glowing in it.
function paintDrownedLamp(g) {
  const r = seeded(5121);
  g.save();
  g.rotate(0.06);
  outlined(g, IRON, () => {
    g.moveTo(-10, 0);
    g.lineTo(-6, -14);
    g.lineTo(-3, -16);
    g.lineTo(-2.4, -112);
    g.lineTo(2.4, -112);
    g.lineTo(3, -16);
    g.lineTo(6, -14);
    g.lineTo(10, 0);
    g.closePath();
  }, 2);
  g.fillStyle = 'rgba(220,230,220,.2)';
  g.fillRect(-1.6, -110, 1, 94);
  // The arm and the lantern.
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(0, -104);
  g.quadraticCurveTo(10, -116, 0, -124);
  g.stroke();
  const glow = g.createRadialGradient(0, -128, 1, 0, -128, 22);
  glow.addColorStop(0, `rgba(${MC_GLOW},.5)`);
  glow.addColorStop(1, `rgba(${MC_GLOW},0)`);
  g.fillStyle = glow;
  g.fillRect(-22, -150, 44, 44);
  outlined(g, 'rgba(120,200,150,.35)', () => {
    g.moveTo(-8, -118);
    g.lineTo(-10, -136);
    g.lineTo(10, -136);
    g.lineTo(8, -118);
    g.closePath();
  }, 2);
  g.fillStyle = '#9cf3c8';
  g.beginPath();
  g.ellipse(-2, -120, 5, 3, 0, Math.PI, 0);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(0, -136);
  g.lineTo(0, -118);
  g.moveTo(-6, -130);
  g.lineTo(4, -124);
  g.stroke();
  outlined(g, IRON, () => {
    g.moveTo(-13, -136);
    g.lineTo(0, -146);
    g.lineTo(13, -136);
    g.closePath();
  }, 2);
  g.restore();
  // Vine wound up the post.
  g.strokeStyle = '#2f6a26';
  g.lineWidth = 1.8;
  g.beginPath();
  for (let y = -6; y > -104; y -= 4) g.lineTo(Math.sin(y * 0.18) * 4 + y * -0.06, y);
  g.stroke();
  g.fillStyle = '#5fae3e';
  for (let y = -12; y > -100; y -= 9 + r() * 6) {
    g.beginPath();
    g.ellipse(Math.sin(y * 0.18) * 5 + y * -0.06, y, 3, 1.7, r() - 0.5, 0, TAU);
    g.fill();
  }
  mcClump(g, 7, -137, 8, '#2a6a2e', r);
  mcBeard(g, 4, -132, 18, r);
}

// A statue's head, fallen and half sunk in the slab's moss: eyes shut, a crack through it, a fern out of the crack.
function paintStatueHead(g) {
  const r = seeded(5303);
  g.save();
  g.rotate(-0.22);
  const stone = g.createLinearGradient(-40, -70, 40, 0);
  stone.addColorStop(0, '#8a9282');
  stone.addColorStop(0.55, '#5d6658');
  stone.addColorStop(1, '#2c332b');
  outlined(g, stone, () => {
    g.moveTo(-34, 6);
    g.bezierCurveTo(-46, -30, -30, -70, 2, -70);
    g.bezierCurveTo(34, -70, 46, -36, 38, -8);
    g.lineTo(30, 8);
    g.closePath();
  }, 2.6);
  // Hair: carved waves over the brow.
  g.strokeStyle = 'rgba(20,26,20,.6)';
  g.lineWidth = 1.6;
  g.beginPath();
  for (let k = 0; k < 4; k++) {
    g.moveTo(-28 + k * 14, -54);
    g.quadraticCurveTo(-22 + k * 14, -64, -14 + k * 14, -56);
  }
  // Shut eyes, the nose's ridge, a straight mouth.
  g.moveTo(-18, -34);
  g.quadraticCurveTo(-11, -30, -4, -34);
  g.moveTo(10, -34);
  g.quadraticCurveTo(17, -30, 24, -34);
  g.moveTo(3, -36);
  g.lineTo(1, -20);
  g.lineTo(6, -18);
  g.moveTo(-6, -10);
  g.lineTo(12, -10);
  g.stroke();
  // The crack.
  g.strokeStyle = 'rgba(8,10,8,.85)';
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(22, -66);
  g.lineTo(16, -48);
  g.lineTo(24, -36);
  g.lineTo(18, -18);
  g.lineTo(26, 0);
  g.stroke();
  g.restore();
  // Moss on its crown, a fern out of the crack, the slab's moss over its chin.
  mcClump(g, -18, -64, 16, '#3f8a32', r);
  mcClump(g, 6, -70, 12, '#2a6a2e', r);
  for (let k = -2; k <= 2; k++) {
    g.strokeStyle = '#2f7a2c';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(32, -44);
    g.quadraticCurveTo(32 + k * 6, -60, 36 + k * 10, -64 + Math.abs(k) * 6);
    g.stroke();
  }
  for (let px = -38; px < 34; px += 10) mcClump(g, px, -2, 7, '#47902f', r);
}

// The town well: a ring of stone, two posts and a broken little roof, a rope and its bucket, moss over all of it.
function paintWell(g) {
  const r = seeded(5407);
  for (const px of [-26, 26]) {
    outlined(g, '#5a3c22', () => g.rect(px - 3.5, -92, 7, 92), 2);
    g.fillStyle = 'rgba(240,210,160,.2)';
    g.fillRect(px - 2.5, -90, 1.4, 88);
  }
  outlined(g, '#6a4628', () => g.rect(-32, -88, 64, 6), 2);
  // The roof, one side gone.
  outlined(g, '#3a2a1a', () => {
    g.moveTo(-36, -86);
    g.lineTo(-2, -104);
    g.lineTo(4, -100);
    g.lineTo(-30, -82);
    g.closePath();
  }, 2);
  g.strokeStyle = '#c8b48a';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(8, -84);
  g.lineTo(8, -46);
  g.stroke();
  outlined(g, '#5a4430', () => {
    g.moveTo(2, -46);
    g.lineTo(14, -46);
    g.lineTo(12, -34);
    g.lineTo(4, -34);
    g.closePath();
  }, 1.8);
  // The ring.
  const stone = g.createLinearGradient(-34, 0, 34, 0);
  stone.addColorStop(0, '#2f382e');
  stone.addColorStop(0.4, '#6c7664');
  stone.addColorStop(1, '#262d25');
  outlined(g, stone, () => g.roundRect(-34, -34, 68, 34, 4), 2.4);
  g.fillStyle = '#070b08';
  g.beginPath();
  g.ellipse(0, -34, 30, 5, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(0,0,0,.5)';
  for (let row = 0; row < 3; row++) for (let px = -34 + (row % 2 ? 9 : 0); px < 34; px += 18) g.fillRect(px, -32 + row * 11, 1.6, 10);
  for (let row = 1; row < 3; row++) g.fillRect(-34, -34 + row * 11, 68, 1.4);
  g.fillStyle = 'rgba(230,236,220,.2)';
  g.fillRect(-32, -33, 64, 1.2);
  for (let px = -30; px < 32; px += 12) mcClump(g, px, -36, 7, '#3f8a32', r);
  mcBeard(g, -24, -32, 18, r);
  hangingVine(g, 24, -88, 54, r);
}

// A market arch, broken on one side: two piers with capitals, wedge stones, half the ring fallen, vines over it.
function paintArch(g) {
  const r = seeded(5501);
  const stone = g.createLinearGradient(-60, 0, 60, 0);
  stone.addColorStop(0, '#2c342b');
  stone.addColorStop(0.35, '#6a7462');
  stone.addColorStop(1, '#232a22');
  for (const px of [-48, 48]) {
    outlined(g, stone, () => g.rect(px - 10, -120, 20, 120), 2.2);
    g.fillStyle = 'rgba(0,0,0,.4)';
    for (let py = -100; py < 0; py += 24) g.fillRect(px - 10, py, 20, 1.6);
    outlined(g, '#727c6a', () => g.rect(px - 14, -128, 28, 9), 2);
  }
  // The ring: whole on the left, broken off past the top.
  for (let k = 0; k < 9; k++) {
    const a0 = Math.PI + (k / 12) * Math.PI;
    const a1 = Math.PI + ((k + 1) / 12) * Math.PI - 0.02;
    outlined(g, k === 6 ? '#7c8674' : '#5e6858', () => {
      g.arc(0, -128, 62, a0, a1);
      g.arc(0, -128, 40, a1, a0, true);
      g.closePath();
    }, 2);
  }
  // The fallen pieces at the right pier's foot.
  for (const [px, py, rot] of [[38, -8, 0.4], [58, -6, -0.3]]) {
    g.save();
    g.translate(px, py);
    g.rotate(rot);
    outlined(g, '#5e6858', () => g.rect(-8, -6, 16, 10), 2);
    g.restore();
  }
  for (let k = 0; k < 7; k++) {
    const a = Math.PI + (k / 10) * Math.PI;
    mcClump(g, Math.cos(a) * 62, -128 + Math.sin(a) * 62 - 2, 8, '#3f8a32', r);
  }
  hangingVine(g, -30, -176, 90, r);
  hangingVine(g, 10, -188, 70, r);
  mcBeard(g, -48, -120, 30, r);
  mcRoot(g, -60, -182, 70, 7, r);
}

// A piece of a house front: plaster flaking off the stone, a door with moss pouring out, a window with a shutter hanging by one hinge,
// a bracket with a fishmonger's sign.
function paintHouseFront(g) {
  const r = seeded(5603);
  const wall = () => {
    g.moveTo(-72, 0);
    g.lineTo(-72, -130);
    g.lineTo(-50, -150);
    g.lineTo(-30, -136);
    g.lineTo(-6, -160);
    g.lineTo(20, -142);
    g.lineTo(40, -150);
    g.lineTo(72, -118);
    g.lineTo(72, 0);
    g.closePath();
  };
  const plaster = g.createLinearGradient(-72, 0, 72, 0);
  plaster.addColorStop(0, '#3b4236');
  plaster.addColorStop(0.4, '#7c7e66');
  plaster.addColorStop(1, '#353a30');
  outlined(g, plaster, wall, 2.6);
  g.save();
  g.beginPath();
  wall();
  g.clip();
  // Patches where the plaster fell and the stone shows.
  for (let k = 0; k < 6; k++) {
    const px = -66 + r() * 120;
    const py = -140 + r() * 120;
    g.fillStyle = '#3e4538';
    g.beginPath();
    g.ellipse(px, py, 10 + r() * 14, 7 + r() * 8, r(), 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(0,0,0,.4)';
    for (let i = 0; i < 3; i++) g.fillRect(px - 8 + i * 6, py - 4 + (i % 2) * 5, 6, 1.2);
  }
  bleed(g, -72, -150, 144, 150, r, 18);
  const damp = g.createLinearGradient(0, -50, 0, 0);
  damp.addColorStop(0, 'rgba(30,60,26,0)');
  damp.addColorStop(1, 'rgba(30,60,26,.6)');
  g.fillStyle = damp;
  g.fillRect(-72, -50, 144, 50);
  g.restore();
  // The door, dark inside, moss pouring out over its step.
  outlined(g, '#050806', () => {
    g.moveTo(-50, 0);
    g.lineTo(-50, -62);
    g.arc(-32, -62, 18, Math.PI, 0);
    g.lineTo(-14, 0);
    g.closePath();
  }, 2.4);
  outlined(g, '#6c7664', () => {
    g.arc(-32, -62, 22, Math.PI, 0);
    g.arc(-32, -62, 18, 0, Math.PI, true);
    g.closePath();
  }, 1.8);
  for (let px = -48; px < -14; px += 8) mcBeard(g, px, -78, 20 + r() * 50, r);
  for (let px = -54; px < -8; px += 9) mcClump(g, px, -2, 7, '#3f8a32', r);
  // The window, its shutter hanging, a root out of it.
  outlined(g, '#050806', () => g.rect(16, -110, 30, 36), 2.2);
  outlined(g, '#7a7e6c', () => g.rect(12, -76, 38, 5), 1.8);
  g.save();
  g.translate(46, -110);
  g.rotate(0.5);
  outlined(g, '#3a2a1c', () => g.rect(0, 0, 14, 36), 2);
  g.strokeStyle = 'rgba(0,0,0,.5)';
  g.lineWidth = 1;
  g.beginPath();
  for (let py = 6; py < 36; py += 6) g.moveTo(1, py), g.lineTo(13, py);
  g.stroke();
  g.restore();
  mcRoot(g, 30, -104, 100, 7, r);
  // The sign: an iron bracket, a board on two rings, a fish on it.
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-72, -128);
  g.lineTo(-96, -128);
  g.moveTo(-72, -118);
  g.lineTo(-90, -128);
  g.stroke();
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-92, -128);
  g.lineTo(-92, -120);
  g.stroke();
  g.save();
  g.translate(-92, -120);
  g.rotate(0.18);
  outlined(g, '#4a3420', () => g.rect(-12, 0, 24, 16), 2);
  g.fillStyle = '#c9a65a';
  g.beginPath();
  g.ellipse(-1, 8, 6, 3, 0, 0, TAU);
  g.moveTo(5, 8);
  g.lineTo(9, 5);
  g.lineTo(9, 11);
  g.closePath();
  g.fill();
  g.restore();
}

// The town's bell, down off its tower and half in the moss: bronze gone green, cracked at the lip.
function paintBell(g) {
  const r = seeded(5711);
  g.save();
  g.translate(0, -24);
  g.rotate(-1.15);
  const bronze = g.createLinearGradient(-30, 0, 30, 0);
  bronze.addColorStop(0, '#4a3a1a');
  bronze.addColorStop(0.35, '#a68a44');
  bronze.addColorStop(0.6, '#6f5a28');
  bronze.addColorStop(1, '#2e2410');
  outlined(g, bronze, () => {
    g.moveTo(-14, -30);
    g.quadraticCurveTo(-16, -6, -28, 22);
    g.quadraticCurveTo(0, 30, 28, 22);
    g.quadraticCurveTo(16, -6, 14, -30);
    g.quadraticCurveTo(0, -38, -14, -30);
    g.closePath();
  }, 2.4);
  // Green on it where the water stood.
  g.fillStyle = 'rgba(90,170,130,.45)';
  for (let k = 0; k < 9; k++) {
    g.beginPath();
    g.ellipse(-16 + r() * 32, -20 + r() * 40, 3 + r() * 5, 2 + r() * 3, r(), 0, TAU);
    g.fill();
  }
  g.strokeStyle = 'rgba(30,22,8,.7)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-22, 12);
  g.quadraticCurveTo(0, 18, 22, 12);
  g.moveTo(-18, 4);
  g.quadraticCurveTo(0, 9, 18, 4);
  g.stroke();
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(10, 26);
  g.lineTo(8, 16);
  g.lineTo(12, 8);
  g.stroke();
  outlined(g, '#3a2e14', () => g.roundRect(-6, -42, 12, 9, 3), 2);
  g.restore();
  for (let px = -36; px < 30; px += 9) mcClump(g, px, -1, 7, '#47902f', r);
}

// Steps that go nowhere now: a short flight with a broken balustrade post, moss on the treads.
function paintSteps(g) {
  const r = seeded(5809);
  for (let k = 0; k < 4; k++) {
    const x0 = -52 + k * 16;
    const stone = g.createLinearGradient(0, -14 * (k + 1), 0, 0);
    stone.addColorStop(0, '#727c6a');
    stone.addColorStop(1, '#353c32');
    outlined(g, stone, () => g.rect(x0, -14 * (k + 1), 104 - k * 16 - (k === 3 ? 20 : 0), 14 * (k + 1)), 2);
    g.fillStyle = 'rgba(232,240,220,.2)';
    g.fillRect(x0 + 1, -14 * (k + 1) + 1, 12, 1.2);
    mcClump(g, x0 + 6 + r() * 6, -14 * (k + 1), 6, '#3f8a32', r);
  }
  outlined(g, '#5e6858', () => {
    g.moveTo(36, -56);
    g.lineTo(36, -76);
    g.lineTo(42, -80);
    g.lineTo(46, -72);
    g.lineTo(46, -56);
    g.closePath();
  }, 2);
  hangingVine(g, 40, -76, 30, r);
}

// A little one's home: a hollow log, a round door and a window, moss on its back, caps by the door.
function paintLogHome(g) {
  const r = seeded(5903);
  const wood = g.createLinearGradient(0, -44, 0, 0);
  wood.addColorStop(0, '#7a5530');
  wood.addColorStop(1, '#3a2614');
  outlined(g, wood, () => g.roundRect(-44, -40, 82, 40, 18), 2.4);
  outlined(g, '#c8a070', () => g.ellipse(38, -20, 9, 20, 0, 0, TAU), 2);
  g.strokeStyle = 'rgba(80,50,20,.8)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.ellipse(38, -20, 5, 13, 0, 0, TAU);
  g.ellipse(38, -20, 2, 6, 0, 0, TAU);
  g.stroke();
  g.strokeStyle = 'rgba(20,10,4,.5)';
  g.beginPath();
  for (let k = 0; k < 4; k++) g.moveTo(-36 + k * 18, -34 + (k % 2) * 4), g.lineTo(-24 + k * 18, -32 + (k % 2) * 4);
  g.stroke();
  // The door: round, a tiny stone knob, light in the crack.
  outlined(g, '#4a3018', () => {
    g.moveTo(-14, 0);
    g.lineTo(-14, -14);
    g.arc(-4, -14, 10, Math.PI, 0);
    g.lineTo(6, 0);
    g.closePath();
  }, 2);
  g.fillStyle = `rgba(${MC_GLOW},.55)`;
  g.fillRect(-4.6, -23, 1.2, 23);
  g.fillStyle = '#aab2a0';
  g.beginPath();
  g.arc(2, -10, 1.6, 0, TAU);
  g.fill();
  outlined(g, `rgba(${MC_GLOW},.6)`, () => g.arc(-28, -22, 5, 0, TAU), 1.8);
  for (let px = -40; px < 34; px += 10) mcClump(g, px, -38, 8, '#47902f', r);
  mcCaps(g, 14, 0, 3, r, 0.9);
  // A pebble path out of the door.
  g.fillStyle = '#8a927e';
  for (const px of [-22, -30, -38]) {
    g.beginPath();
    g.ellipse(px, -1, 3, 1.4, 0, 0, TAU);
    g.fill();
  }
}

// A valve on a pipe stub up out of the walkway: a flange, a rusty wheel with spokes, a drip.
function paintValve(g) {
  outlined(g, '#3a3f3e', () => g.rect(-7, -46, 14, 46), 2);
  outlined(g, '#4a504e', () => g.rect(-11, -8, 22, 7), 1.8);
  outlined(g, '#4a504e', () => g.rect(-10, -50, 20, 7), 1.8);
  g.fillStyle = 'rgba(220,230,220,.2)';
  g.fillRect(-5, -44, 1.4, 36);
  g.fillStyle = 'rgba(138,82,40,.6)';
  g.fillRect(-4, -42, 3, 22);
  outlined(g, IRON, () => g.rect(-3, -64, 6, 16), 1.6);
  g.strokeStyle = INK;
  g.lineWidth = 4.6;
  g.beginPath();
  g.arc(0, -62, 15, 0, TAU);
  g.stroke();
  g.strokeStyle = '#8a3e1e';
  g.lineWidth = 2.6;
  g.stroke();
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.beginPath();
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU + 0.3;
    g.moveTo(0, -62);
    g.lineTo(Math.cos(a) * 14, -62 + Math.sin(a) * 14);
  }
  g.stroke();
  g.strokeStyle = 'rgba(230,180,130,.4)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(0, -62, 15, Math.PI * 1.1, Math.PI * 1.6);
  g.stroke();
  outlined(g, '#6a6e6a', () => g.arc(0, -62, 3.4, 0, TAU), 1.4);
}

// Two pipes up from the walkway into the vault: flanges, brackets, rust run, a gauge with a gold rim, a cobweb in the angle.
function paintPipes(g) {
  const r = seeded(6007);
  for (const [px, w] of [[-14, 16], [12, 11]]) {
    outlined(g, '#343a39', () => g.rect(px - w / 2, -310, w, 310), 2.2);
    g.fillStyle = 'rgba(220,230,220,.2)';
    g.fillRect(px - w / 2 + 2, -310, 1.6, 310);
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(px + w / 2 - 4, -310, 3, 310);
    for (let py = -280; py < -10; py += 64 + r() * 20) {
      outlined(g, '#4a504e', () => g.rect(px - w / 2 - 3, py, w + 6, 7), 1.8);
      g.fillStyle = 'rgba(138,82,40,.55)';
      g.fillRect(px - w / 2 + 2, py + 7, w - 4, 10 + r() * 22);
    }
  }
  outlined(g, '#4a504e', () => g.rect(-26, -8, 50, 8), 1.8);
  // The gauge.
  outlined(g, GOLD, () => g.arc(-14, -140, 11, 0, TAU), 2);
  g.fillStyle = CREAM;
  g.beginPath();
  g.arc(-14, -140, 8, 0, TAU);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(-14, -140);
  g.lineTo(-19, -134);
  g.stroke();
  g.strokeStyle = 'rgba(30,30,30,.6)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (let k = 0; k < 7; k++) {
    const a = Math.PI * 0.8 + (k / 6) * Math.PI * 1.4;
    g.moveTo(-14 + Math.cos(a) * 6, -140 + Math.sin(a) * 6);
    g.lineTo(-14 + Math.cos(a) * 7.6, -140 + Math.sin(a) * 7.6);
  }
  g.stroke();
  // A cobweb between them, high up.
  g.strokeStyle = 'rgba(220,226,214,.3)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (let k = 0; k < 5; k++) {
    g.moveTo(-6, -230);
    g.lineTo(-6 + 12 * Math.cos((k / 4) * (Math.PI / 2)), -230 + 26 * Math.sin((k / 4) * (Math.PI / 2)));
  }
  for (let k = 1; k < 4; k++) {
    g.moveTo(-6, -230 + k * 7);
    g.quadraticCurveTo(-6 + k * 2, -230 + k * 5, -6 + k * 3.4, -230);
  }
  g.stroke();
}

// An iron ladder bolted up to a manhole in the vault, where the light comes down.
function paintLadder(g) {
  const r = seeded(6101);
  for (const px of [-11, 11]) {
    outlined(g, '#3a3f3e', () => g.rect(px - 2.5, -236, 5, 236), 1.8);
    g.fillStyle = 'rgba(138,82,40,.5)';
    for (let k = 0; k < 6; k++) g.fillRect(px - 1.5, -220 + r() * 210, 3, 6 + r() * 14);
  }
  g.strokeStyle = INK;
  g.lineWidth = 3.4;
  g.beginPath();
  for (let py = -14; py > -232; py -= 18) g.moveTo(-11, py), g.lineTo(11, py);
  g.stroke();
  g.strokeStyle = '#5a605e';
  g.lineWidth = 1.6;
  g.stroke();
  // One rung gone, one bent.
  g.strokeStyle = 'rgba(20,24,22,1)';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(-8, -122);
  g.lineTo(8, -122);
  g.stroke();
}

// Junk the water left: a stove-in crate, a bottle, an old boot, a cracked pot, a bucket on its side, rags.
function paintJunk(g) {
  const r = seeded(6203);
  g.save();
  g.translate(-18, 0);
  g.rotate(-0.12);
  outlined(g, '#5a4026', () => g.rect(-16, -26, 32, 26), 2);
  g.strokeStyle = 'rgba(20,12,4,.6)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-16, -13);
  g.lineTo(16, -13);
  g.moveTo(-16, -26);
  g.lineTo(16, 0);
  g.stroke();
  g.fillStyle = '#0a0806';
  g.beginPath();
  g.moveTo(2, -26);
  g.lineTo(12, -26);
  g.lineTo(8, -16);
  g.closePath();
  g.fill();
  g.restore();
  // The bucket on its side.
  outlined(g, '#4a504e', () => {
    g.moveTo(10, -2);
    g.lineTo(10, -18);
    g.lineTo(30, -21);
    g.lineTo(30, 1);
    g.closePath();
  }, 2);
  g.fillStyle = '#050706';
  g.beginPath();
  g.ellipse(30, -10, 3, 11, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(138,82,40,.6)';
  g.fillRect(14, -14, 10, 3);
  // The bottle.
  outlined(g, 'rgba(90,140,100,.85)', () => {
    g.moveTo(-40, -2);
    g.lineTo(-40, -8);
    g.lineTo(-30, -9);
    g.lineTo(-24, -7);
    g.lineTo(-24, -3);
    g.lineTo(-30, -1);
    g.closePath();
  }, 1.6);
  // The boot.
  outlined(g, '#2a2018', () => {
    g.moveTo(32, 0);
    g.lineTo(34, -14);
    g.lineTo(41, -14);
    g.lineTo(41, -6);
    g.lineTo(48, -4);
    g.lineTo(48, 0);
    g.closePath();
  }, 1.8);
  // Rags and slime over the lot.
  g.fillStyle = '#4a4438';
  g.beginPath();
  g.ellipse(-2, -3, 12, 4, 0.1, 0, TAU);
  g.fill();
  g.fillStyle = `rgba(${SLIME},.8)`;
  for (let k = 0; k < 5; k++) {
    g.beginPath();
    g.ellipse(-36 + r() * 80, -1, 5 + r() * 6, 2, 0, Math.PI, 0);
    g.fill();
  }
}

// A sluice: two stone posts, an iron gate raised on chains, a wheel on the beam. Standing open, so you walk by it.
function paintSluice(g) {
  const r = seeded(6301);
  const stone = g.createLinearGradient(-50, 0, 50, 0);
  stone.addColorStop(0, '#2a3229');
  stone.addColorStop(0.4, '#666f60');
  stone.addColorStop(1, '#20271f');
  for (const px of [-38, 38]) {
    outlined(g, stone, () => g.rect(px - 9, -132, 18, 132), 2.2);
    g.fillStyle = 'rgba(0,0,0,.4)';
    for (let py = -110; py < 0; py += 22) g.fillRect(px - 9, py, 18, 1.6);
    g.fillStyle = 'rgba(0,0,0,.6)';
    g.fillRect(px + (px < 0 ? 6 : -9), -120, 3, 120);
  }
  outlined(g, '#5a3c22', () => g.rect(-50, -142, 100, 12), 2.2);
  g.fillStyle = 'rgba(240,210,160,.18)';
  g.fillRect(-48, -140, 96, 1.4);
  // The gate, raised: riveted plate, weed on its foot.
  outlined(g, '#3c4240', () => g.rect(-29, -122, 58, 52), 2.2);
  g.fillStyle = '#c8b48a';
  for (let px = -24; px <= 24; px += 12) for (const py of [-118, -96, -74]) g.fillRect(px - 1, py - 1, 2, 2);
  g.fillStyle = 'rgba(138,82,40,.55)';
  for (let k = 0; k < 5; k++) g.fillRect(-26 + r() * 50, -116 + r() * 30, 2.4, 10 + r() * 20);
  for (let px = -26; px < 28; px += 9) mcBeard(g, px, -72, 6 + r() * 14, r, '#1a3a1c', '#3c6a30');
  g.strokeStyle = 'rgba(40,44,42,.95)';
  g.lineWidth = 2;
  g.setLineDash([3, 2]);
  g.beginPath();
  g.moveTo(-20, -130);
  g.lineTo(-20, -122);
  g.moveTo(20, -130);
  g.lineTo(20, -122);
  g.stroke();
  g.setLineDash([]);
  // The wheel on top.
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.beginPath();
  g.arc(0, -152, 10, 0, TAU);
  g.stroke();
  g.strokeStyle = '#8a3e1e';
  g.lineWidth = 2.2;
  g.stroke();
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.beginPath();
  for (let k = 0; k < 4; k++) g.moveTo(0, -152), g.lineTo(Math.cos((k / 4) * TAU) * 9, -152 + Math.sin((k / 4) * TAU) * 9);
  g.stroke();
}

// A lamp on an iron bracket post, its flame somehow still going: the one warm light in the drains (its glow is live).
function paintDrainLamp(g) {
  outlined(g, IRON, () => g.rect(-3, -104, 6, 104), 2);
  outlined(g, '#3a3f3e', () => g.rect(-8, -6, 16, 6), 1.8);
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(0, -98);
  g.lineTo(14, -98);
  g.lineTo(14, -92);
  g.stroke();
  outlined(g, 'rgba(255,214,140,.55)', () => g.roundRect(7, -92, 14, 18, 3), 2);
  g.fillStyle = '#fff2c6';
  g.beginPath();
  g.ellipse(14, -82, 2, 4, 0, 0, TAU);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(10, -92);
  g.lineTo(10, -74);
  g.moveTo(18, -92);
  g.lineTo(18, -74);
  g.stroke();
  outlined(g, IRON, () => {
    g.moveTo(5, -92);
    g.lineTo(14, -100);
    g.lineTo(23, -92);
    g.closePath();
  }, 1.8);
  outlined(g, IRON, () => g.rect(8, -75, 12, 3), 1.4);
}

// Rods' sign before you meet him: a broken pipe end with a fishing net snagged on it, corks along its edge and his yellow float.
function paintNetSnag(g) {
  outlined(g, '#343a39', () => {
    g.moveTo(-8, 0);
    g.lineTo(-8, -56);
    g.lineTo(-3, -62);
    g.lineTo(2, -54);
    g.lineTo(8, -60);
    g.lineTo(8, 0);
    g.closePath();
  }, 2.2);
  g.fillStyle = 'rgba(138,82,40,.55)';
  g.fillRect(-5, -50, 4, 30);
  g.strokeStyle = 'rgba(226,207,159,.75)';
  g.lineWidth = 1;
  g.beginPath();
  for (let k = 0; k < 7; k++) {
    g.moveTo(-4 + k * 1.2, -58);
    g.quadraticCurveTo(-14 + k * 6, -30, -30 + k * 10, -2);
  }
  for (let k = 0; k < 5; k++) {
    g.moveTo(-6 - k * 4, -50 + k * 10);
    g.quadraticCurveTo(4 + k * 2, -46 + k * 10, 12 + k * 6, -52 + k * 12);
  }
  g.stroke();
  for (let k = 0; k < 5; k++) outlined(g, '#a07a44', () => g.ellipse(-28 + k * 11, -2, 3.4, 2.4, 0, 0, TAU), 1.2);
  outlined(g, '#f2c230', () => {
    g.ellipse(26, -12, 5, 7, 0.3, 0, TAU);
  }, 1.6);
  g.fillStyle = '#f6efe2';
  g.beginPath();
  g.ellipse(25, -16, 3.6, 2.6, 0.3, 0, TAU);
  g.fill();
}

// Rods himself, far off, before the floor gives: a figure in the dark on a ledge, sou'wester, rod out over the water, his lamp by him.
// Only ever seen at the edge of the screen. The lamp's glow is live.
function paintAngler(g) {
  const dark = '#04090a';
  const rim = 'rgba(150,210,200,.45)';
  g.fillStyle = dark;
  // Sitting on the edge, legs over it, hunched.
  g.beginPath();
  g.moveTo(-18, 0);
  g.lineTo(-16, -26);
  g.quadraticCurveTo(-14, -44, -2, -46);
  g.quadraticCurveTo(12, -44, 14, -24);
  g.lineTo(18, 0);
  g.closePath();
  g.fill();
  g.fillRect(8, -2, 8, 22);
  g.fillRect(14, 16, 10, 5);
  // The hat, long at the back.
  g.beginPath();
  g.ellipse(-2, -54, 10, 10, 0, 0, TAU);
  g.fill();
  g.beginPath();
  g.moveTo(-22, -50);
  g.quadraticCurveTo(-4, -70, 16, -54);
  g.quadraticCurveTo(4, -52, -22, -42);
  g.closePath();
  g.fill();
  g.strokeStyle = rim;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-20, -48);
  g.quadraticCurveTo(-4, -68, 14, -55);
  g.moveTo(-16, -24);
  g.quadraticCurveTo(-14, -42, -4, -45);
  g.stroke();
  // The rod and the line down to the water.
  g.strokeStyle = dark;
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(8, -26);
  g.lineTo(124, -84);
  g.stroke();
  g.strokeStyle = 'rgba(200,220,210,.35)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(124, -84);
  g.quadraticCurveTo(130, 60, 128, 226);
  g.stroke();
  // The lamp beside him.
  g.fillStyle = dark;
  g.fillRect(-32, -18, 12, 18);
  g.fillStyle = 'rgba(255,214,140,.8)';
  g.fillRect(-29, -14, 6, 9);
}

export const DRAIN_PROPS = {
  dlamp: [[-26, -156, 52, 160], paintDrownedLamp],
  dhead: [[-60, -84, 120, 90], paintStatueHead],
  dwell: [[-42, -110, 84, 114], paintWell],
  darch: [[-76, -196, 150, 200], paintArch],
  dfront: [[-104, -166, 182, 170], paintHouseFront],
  dbell: [[-44, -64, 88, 68], paintBell],
  dsteps: [[-58, -86, 112, 90], paintSteps],
  dhome: [[-50, -52, 104, 56], paintLogHome],
  dvalve: [[-22, -82, 44, 86], paintValve],
  dpipes: [[-30, -316, 60, 320], paintPipes],
  dladder: [[-16, -242, 32, 246], paintLadder],
  djunk: [[-46, -32, 98, 36], paintJunk],
  dsluice: [[-54, -168, 108, 172], paintSluice],
  dlampw: [[-10, -106, 40, 110], paintDrainLamp],
  dnet: [[-38, -68, 74, 72], paintNetSnag],
  dangler: [[-36, -94, 168, 324], paintAngler],
};
export const DRAIN_SHADOWS = { dlamp: [30, 0], dhead: [110, 0], dwell: [84, 0], darch: [150, 0], dfront: [150, 0], dbell: [80, 0], dsteps: [110, 0], dhome: [96, 0], dvalve: [30, 0], dpipes: [56, -2], djunk: [96, 0], dsluice: [104, 0], dlampw: [20, 0], dnet: [50, 0] };
// Live light on props: [x, y, rgb, radius, strength].
// (His moss light is art.js's MC_GLOW, written out here: this runs before art.js has set it.)
const DRAIN_SPOTS = {
  dlamp: [[2, -128, '170,255,190', 34, 0.5]],
  dlampw: [[14, -82, '255,200,120', 56, 0.8]],
  dangler: [[-26, -10, '255,200,120', 40, 0.7]],
  dhome: [[-28, -22, '170,255,190', 16, 0.5]],
};

// ---------- Live, over everyone ----------

// Fronts: dark silhouettes along the bottom of the screen, a third faster than the world. The town's is rubble, column stumps and moss;
// the drains' is pipes, a valve, grate bars and broken brick. Each rim-lit on top.
const FRONT_W = 1300;
const townFront = () =>
  sprite('drainfront0', [0, -96, FRONT_W, 100], (g) => {
    const r = seeded(7751);
    const dark = '#030b07';
    const rim = 'rgba(150,240,180,.3)';
    g.fillStyle = dark;
    g.beginPath();
    g.moveTo(0, 4);
    for (let x = 0; x <= FRONT_W; x += 36) g.lineTo(x, -6 - Math.sin(x * 0.013) * 5 - r() * 5);
    g.lineTo(FRONT_W, 4);
    g.closePath();
    g.fill();
    for (let x = 50 + r() * 60; x < FRONT_W - 40; x += 130 + r() * 170) {
      const kind = r();
      if (kind < 0.35) {
        // A broken column stump, its top snapped.
        const w = 13 + r() * 6;
        const h = 40 + r() * 40;
        g.fillStyle = dark;
        g.beginPath();
        g.moveTo(x - w, 4);
        g.lineTo(x - w, -h + 6);
        g.lineTo(x - w * 0.3, -h);
        g.lineTo(x + w * 0.2, -h + 8);
        g.lineTo(x + w, -h + 2);
        g.lineTo(x + w, 4);
        g.closePath();
        g.fill();
        g.strokeStyle = rim;
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(x - w, -h + 6);
        g.lineTo(x - w * 0.3, -h);
        g.lineTo(x + w * 0.2, -h + 8);
        g.stroke();
        mcBeard(g, x - w * 0.5, -h + 6, 14 + r() * 16, r, dark, 'rgba(120,200,140,.4)');
      } else if (kind < 0.7) {
        // Moss over rubble: round clumps, lit on top.
        const n = 4 + Math.floor(r() * 4);
        for (let k = 0; k < n; k++) {
          const bx = x + (k - n / 2) * 13 + (r() - 0.5) * 6;
          const s = 10 + r() * 10 - Math.abs(k - n / 2) * 1.5;
          const by = -s * 0.6 - r() * 8;
          g.fillStyle = dark;
          g.beginPath();
          g.arc(bx, by, s, 0, TAU);
          g.fill();
          g.strokeStyle = rim;
          g.lineWidth = 1.1;
          g.beginPath();
          g.arc(bx, by, s - 1, Math.PI * 1.15, Math.PI * 1.75);
          g.stroke();
        }
      } else {
        // A fallen block, tilted.
        g.save();
        g.translate(x, -8);
        g.rotate((r() - 0.5) * 0.5);
        g.fillStyle = dark;
        g.fillRect(-20, -18, 40, 26);
        g.strokeStyle = rim;
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(-20, -18);
        g.lineTo(20, -18);
        g.stroke();
        g.restore();
      }
    }
  });
const drainFront = () =>
  sprite('drainfront1', [0, -110, FRONT_W, 114], (g) => {
    const r = seeded(7757);
    const dark = '#040706';
    const rim = 'rgba(200,214,190,.24)';
    g.fillStyle = dark;
    g.beginPath();
    g.moveTo(0, 4);
    for (let x = 0; x <= FRONT_W; x += 30) g.lineTo(x, -8 - r() * 8);
    g.lineTo(FRONT_W, 4);
    g.closePath();
    g.fill();
    for (let x = 40 + r() * 60; x < FRONT_W - 40; x += 120 + r() * 160) {
      const kind = r();
      g.fillStyle = dark;
      g.strokeStyle = rim;
      g.lineWidth = 1.2;
      if (kind < 0.3) {
        // A pipe stub with a flange and a valve wheel.
        const h = 50 + r() * 50;
        g.fillRect(x - 7, -h, 14, h + 4);
        g.fillRect(x - 10, -h * 0.6, 20, 6);
        g.beginPath();
        g.moveTo(x - 7, -h);
        g.lineTo(x - 7, 0);
        g.stroke();
        g.lineWidth = 3.4;
        g.strokeStyle = dark;
        g.beginPath();
        g.arc(x, -h - 10, 12, 0, TAU);
        g.stroke();
        g.lineWidth = 1;
        g.strokeStyle = rim;
        g.beginPath();
        g.arc(x, -h - 10, 13.5, Math.PI * 1.1, Math.PI * 1.8);
        g.stroke();
      } else if (kind < 0.55) {
        // Grate bars standing up out of a broken frame.
        for (let k = 0; k < 5; k++) {
          const h = 40 + r() * 46;
          g.fillRect(x + k * 9 - 2, -h, 4, h + 4);
          g.beginPath();
          g.moveTo(x + k * 9 - 2, -h);
          g.lineTo(x + k * 9 - 2, -h + 14);
          g.stroke();
        }
        g.fillRect(x - 6, -30, 50, 5);
      } else if (kind < 0.8) {
        // Broken brick in a heap.
        for (let k = 0; k < 9; k++) {
          const bx = x + (r() - 0.5) * 60;
          const by = -6 - r() * 26 + Math.abs(bx - x) * 0.4;
          g.save();
          g.translate(bx, by);
          g.rotate((r() - 0.5) * 0.8);
          g.fillRect(-8, -4, 16, 8);
          g.beginPath();
          g.moveTo(-8, -4);
          g.lineTo(8, -4);
          g.stroke();
          g.restore();
        }
      } else {
        // A big pipe lying along the bottom, its open end toward you.
        const w = 70 + r() * 50;
        g.fillRect(x, -26, w, 26);
        g.beginPath();
        g.arc(x, -13, 13, 0, TAU);
        g.fill();
        g.beginPath();
        g.moveTo(x, -26);
        g.lineTo(x + w, -26);
        g.stroke();
        g.beginPath();
        g.arc(x, -13, 12, Math.PI * 1.1, Math.PI * 1.8);
        g.stroke();
      }
    }
  });

// Drip points along the vault, and where each lands: the first floor under it, or the water.
const dripsOf = new WeakMap();
function drips(road) {
  let list = dripsOf.get(road);
  if (list) return list;
  const r = seeded(9001);
  list = [];
  for (let x = road.sewer.mouth + 120; x < road.end; x += 60 + r() * 90) {
    const under = road.platforms.filter((p) => !p.ledge && x > p.x + 4 && x < p.x + p.w - 4).map((p) => p.y);
    list.push({ x, land: under.length ? Math.min(...under) : LAVA_Y + 2, every: 1.6 + r() * 2.4, off: r() * 10, water: !under.length });
  }
  dripsOf.set(road, list);
  return list;
}

// A rat: grey-brown, ink outlined, legs ticking, tail curling behind.
function drawRat(g, x, y, dir, now) {
  const step = Math.floor(now / 60) % 2;
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(-8, -3);
  g.quadraticCurveTo(-16, -2 + Math.sin(now / 90) * 2, -22, -6);
  g.stroke();
  g.strokeStyle = '#8a7a6c';
  g.lineWidth = 0.7;
  g.stroke();
  g.fillStyle = INK;
  g.fillRect(-5 + step * 2, -2, 1.6, 2.4);
  g.fillRect(3 - step * 2, -2, 1.6, 2.4);
  outlined(g, '#4c4238', () => {
    g.moveTo(-9, -3);
    g.quadraticCurveTo(-8, -10, 0, -9);
    g.quadraticCurveTo(6, -8.6, 10, -4);
    g.lineTo(9, -2);
    g.quadraticCurveTo(0, -1, -9, -3);
    g.closePath();
  }, 1.4);
  g.fillStyle = '#8a6a5a';
  g.beginPath();
  g.arc(3, -9, 2, 0, TAU);
  g.fill();
  g.fillStyle = INK;
  g.fillRect(6, -6.5, 1.4, 1.4);
  g.restore();
}

// Over everyone, per frame: spores in the town (fading past the mouth), drips and their splashes, rats on the walkways, mist on the
// water, the lamps' glow, the fronts. About 40 rects, a dozen arcs, two rats and two to four stamps.
export function drawDrainsOver(g, road, view, now) {
  const t = now / 1000;
  const sw = road.sewer;
  const mid = view.l + view.w * 0.5;
  const town = clamp(1 - (mid - (sw.mouth - 300)) / 600, 0, 1);
  if (town > 0) {
    for (let i = 0; i < 30; i++) {
      const a = (i * 0.618) % 1;
      const b = (i * 0.377) % 1;
      const px = view.l + ((a * (view.w + 40) + Math.sin(t * 0.4 + i * 1.7) * 18) % (view.w + 40)) - 20;
      const py = view.t + ((((b * view.h - t * (5 + a * 7)) % view.h) + view.h) % view.h);
      const glow = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.3);
      g.fillStyle = `rgba(${MC_GLOW},${((0.15 + glow * 0.4) * town).toFixed(2)})`;
      g.fillRect(px, py, 1 + b * 1.6, 1 + b * 1.6);
    }
  }
  if (town < 1) {
    // Drips: a bead falling, a ring where it lands.
    for (const d of drips(road)) {
      if (d.x < view.l - 10 || d.x > view.l + view.w + 10) continue;
      const u = ((t + d.off) % d.every) / d.every;
      const fall = Math.min(1, u * 2.2);
      const top = 60;
      if (fall < 1) {
        g.fillStyle = 'rgba(214,236,220,.7)';
        g.fillRect(d.x - 0.8, top + (d.land - top) * fall * fall, 1.6, 3.4);
      } else {
        const s = (u - 1 / 2.2) / (1 - 1 / 2.2);
        g.strokeStyle = `rgba(214,236,220,${(0.5 * (1 - s)).toFixed(2)})`;
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(d.x, d.land + (d.water ? 1 : -1), 2 + s * (d.water ? 14 : 6), 0.8 + s * (d.water ? 2.4 : 1), 0, d.water ? 0 : Math.PI, TAU);
        g.stroke();
      }
    }
    // Rats along the walkways, now and then: out of one end, across, gone.
    let n = 0;
    for (const pl of road.platforms) {
      if (n >= 2 || pl.x < sw.mouth || pl.w < 200 || pl.x + pl.w < view.l || pl.x > view.l + view.w) continue;
      const cycle = 7 + (pl.x % 5);
      const u = ((t + pl.x * 0.013) % cycle) / 2.4;
      if (u > 1) continue;
      const dir = Math.floor((t + pl.x * 0.013) / cycle) % 2 ? 1 : -1;
      const x = dir > 0 ? pl.x + 6 + u * (pl.w - 12) : pl.x + pl.w - 6 - u * (pl.w - 12);
      drawRat(g, x, pl.y, dir, now);
      n++;
    }
    // Mist lying on the water.
    for (let i = 0; i < 7; i++) {
      const a = (i * 0.618) % 1;
      const span = view.w + 400;
      const px = view.l - 200 + ((((a * span + t * (8 + i * 2)) % span) + span) % span);
      g.fillStyle = `rgba(200,220,200,${(0.05 * (1 - town)).toFixed(3)})`;
      g.beginPath();
      g.ellipse(px, LAVA_Y - 6 + Math.sin(t * 0.3 + i) * 4, 150 + a * 80, 12, 0, 0, TAU);
      g.fill();
    }
  }
  // The lamps' glow, flickering.
  g.globalCompositeOperation = 'lighter';
  for (const p of road.props) {
    const spots = DRAIN_SPOTS[p.k];
    if (!spots || p.x < view.l - 100 || p.x > view.l + view.w + 100) continue;
    spots.forEach(([sx, sy, rgb, rad, a], i) => {
      g.globalAlpha = a * (0.42 + 0.06 * Math.sin(t * 7 + i * 2.1 + p.x) + 0.04 * Math.sin(t * 13.3 + i));
      stamp(g, glowSprite(rgb, rad), p.x + sx, p.y + sy);
    });
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  // The fronts, crossfading at the mouth.
  for (const [fg, a] of [[townFront(), town], [drainFront(), 1 - town]]) {
    if (a <= 0) continue;
    g.globalAlpha = a;
    const off = (((view.l * 1.35) % FRONT_W) + FRONT_W) % FRONT_W;
    for (let fx = view.l - off; fx < view.l + view.w + 20; fx += FRONT_W) stamp(g, fg, fx, view.t + view.h);
  }
  g.globalAlpha = 1;
}

// Shadows under the props on the slabs and walkways.
export function drawDrainShadows(g, road, l, right) {
  for (const p of road.props) {
    const s = DRAIN_SHADOWS[p.k];
    if (s && p.x + s[0] > l && p.x - s[0] < right) drawFootShadow(g, p.x + s[1], p.y, s[0]);
  }
}
