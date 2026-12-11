// Area 1 (Nov 16, Adrian: "the back of the shop, no one watches there"; he climbs its wall on a rope, blows the roof, goes down a rope
// inside, swings onto floor 2; "make it look like a real building, good textures and details"). The CROWN OLIVE OIL CO.'s factory from
// the back: five storeys, brick below and old cream render above, olive-green bands, a faded painted sign, barred windows with stone
// sills, one lit; downpipes, a bulkhead lamp over a chained steel door (STAFF ENTRANCE AT FRONT), a skip, drums and pallets under snow;
// on the roof a water tank on legs, a brick chimney, skylights and the hoist's housing over the hole he blows.
// Inside, the hoist tower in section: its outer wall cut through on the left (windows onto the snow), its wired-glass wall into the
// bottling hall on the right, landings on every floor, the hoist's rails and wheel, caged lamps swinging on their cords, the dark
// ground floor far below; the rope live, moonlight and snow coming down the hole.
// Built to docs/art-upgrade.md: the floors darkest with the brightest line along every top, light behind the play plane, contact
// shadows, small things moving. Shared by snow.js (the road's end), climb.js (the films) and mine.js (the tower). Every shape, colour,
// sign and gag here is mine, unconfirmed.
import { INK, sprite, stamp } from './heroes.js';
import { ropeHand } from './sniper.js';

const TAU = Math.PI * 2;
const mix = (a, b, u) => a + (b - a) * u;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function seeded(n) {
  let s = Math.max(1, Math.floor(Math.abs(n)) % 2147483646);
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const FONT = (px, w = 800) => `${w} ${px}px Sora, system-ui, sans-serif`;
const vfade = (g, y0, y1, stops) => {
  const f = g.createLinearGradient(0, y0, 0, y1);
  for (const [u, c] of stops) f.addColorStop(clamp(u, 0, 1), c);
  return f;
};
const hfade = (g, x0, x1, stops) => {
  const f = g.createLinearGradient(x0, 0, x1, 0);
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
function ink(g, fill, draw, w = 1.4) {
  g.beginPath();
  draw();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = w;
  g.lineJoin = 'round';
  g.stroke();
}
function line(g, c, w, list) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(list[0][0], list[0][1]);
  for (let i = 1; i < list.length; i++) g.lineTo(list[i][0], list[i][1]);
  g.stroke();
}
const ell = (g, c, x, y, a, b, r = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.01, a), Math.max(0.01, b), r, 0, TAU);
  g.fill();
};
const soft = (rgb) =>
  sprite(`facsoft${rgb}`, [-64, -64, 128, 128], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 64);
    f.addColorStop(0, `rgba(${rgb},1)`);
    f.addColorStop(0.45, `rgba(${rgb},.4)`);
    f.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = f;
    g.fillRect(-64, -64, 128, 128);
  });
export function glow(g, rgb, x, y, r, a, ry = r) {
  if (a <= 0.004) return;
  g.globalAlpha = Math.min(1, a);
  g.drawImage(soft(rgb), x - r, y - ry, r * 2, ry * 2);
  g.globalAlpha = 1;
}

// ---------- Sizes (road units: the hero is about 48 tall) ----------
export const STOREY = 110;
export const FLOORS = 5;
export const ROOF = -STOREY * FLOORS;
export const FACADE_W = 1180;
// The parapet's top, the hoist's hatch on the roof over the shaft (what he blows), the tank, the chimney.
export const PARAPET = ROOF - 18;
// The War Room's glass sits in the roof's middle (Adrian, Nov 16: the hotel's film drops you through the middle of it).
export const HOLE = { x: 500, w: 86 };
export const TANK = { x: 96, w: 92 };
export const CHIMNEY = { x: 1000, w: 46, h: 150 };
// Windows: four bays a storey; the third and fourth storeys leave a blank pier for the painted sign. The lit one is the film's (storey 4,
// first bay, by the corner he climbs).
const BAYS = [96, 268, 440, 612, 784, 956];
const WIN = { w: 50, h: 66 };
export const LIT = { storey: 4, bay: 0 };
// The top storey is the War Room (Nov 17, Adrian: its windows and look should match the room inside, hotel.js): the room's steel
// windows, bigger, lit warm.
export const winAt = (storey, bay) => {
  const w = WIN;
  return { x: BAYS[bay] - w.w / 2, y: -STOREY * (storey - 1) - 22 - w.h, w: w.w, h: w.h };
};
export const DOOR = { x: 120, w: 56, h: 84 };
// Beside the door, under the canopy's end, so it lights the plate without covering it.
export const LAMP = { x: 200, y: -104 };

// ---------- Textures ----------
// Brick in running bond: courses 7 tall, bricks 16 long, each its own tone; mortar sunk dark; soot and frost.
export function brick(g, x0, y0, x1, y1, r, k = 1) {
  // Nov 30 (Adrian: "unfinished bricks"): the staggered courses ran half a brick past both ends; clipped to the wall now.
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, y1 - y0);
  g.clip();
  g.fillStyle = '#231718';
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const H = 7;
  const L = 16;
  for (let y = y0, row = 0; y < y1; y += H, row++) {
    for (let x = x0 - (row % 2 ? L / 2 : 0); x < x1; x += L) {
      const t = r();
      const c = t < 0.12 ? '#5a3a33' : t < 0.3 ? '#3e2723' : t < 0.55 ? '#4a2f2a' : t < 0.8 ? '#45302c' : '#523532';
      g.fillStyle = c;
      g.fillRect(x + 0.7, y + 0.7, L - 1.4, H - 1.4);
      // Moonlight catches the top edge of each brick; the bottom sits in shade.
      g.fillStyle = `rgba(150,170,210,${(0.06 + r() * 0.08) * k})`;
      g.fillRect(x + 0.7, y + 0.7, L - 1.4, 0.9);
      g.fillStyle = 'rgba(0,0,0,.22)';
      g.fillRect(x + 0.7, y + H - 1.6, L - 1.4, 0.9);
      if (r() < 0.05) {
        g.fillStyle = 'rgba(0,0,0,.35)';
        g.fillRect(x + 2 + r() * 8, y + 1.5, 2 + r() * 3, 2);
      }
    }
  }
  g.restore();
}
// Snow lying along a ledge's top (y: its front edge). Nov 30 (Adrian: the flat slabs with a ruled white line and a row of icicles made no
// sense; /rate): soft pillows that round over the front and hang a little past it, each lit on its shoulder, dimpled where two meet, blue
// in their lee; dx, dy: the top seen from above, its back edge set in and up, the snow lying back over it; icicles only under the pillows
// that hang furthest. Seeded from its own place (r unused) so the rest of the wall's random stays put.
// taper: a drift that thins to nothing at both ends (snow caught on a grating), not a pillow with rounded ends.
function snowLedge(g, x0, x1, y, r, depth = 4, ice = true, dx = 0, dy = 0, taper = false) {
  if (taper) return snowDrift(g, x0, x1, y, depth, ice, dx, dy);
  void r;
  const q = seeded(Math.abs(Math.round(x0 * 31 + y * 17 + x1 * 7)) + 11);
  const w = x1 - x0;
  const n = Math.max(1, Math.round(w / (20 + q() * 18)));
  const xs = [x0 - 1.5];
  for (let k = 1; k < n; k++) xs.push(x0 + (w * k) / n + (q() - 0.5) * (w / n) * 0.6);
  xs.push(x1 + 1.5);
  // Most pillows barely round the edge; now and then one hangs.
  const hang = xs.slice(1).map(() => 0.25 + q() ** 2 * 2.8);
  const back = y - dy - depth;
  const low = y + Math.max(...hang);
  // The back edge: soft heaps of different sizes, never a ruled line.
  const bk = [];
  const steps = Math.max(3, Math.round(w / 7));
  const ph = q() * 9;
  for (let k = 1; k < steps; k++) {
    const u = k / steps;
    bk.push([x0 + dx + w * u + (q() - 0.5) * 2, back + 0.4 - depth * 0.3 * (Math.sin(u * 7.3 + ph) * 0.6 + Math.sin(u * 17.9 + ph * 2) * 0.4) - q() * 0.5]);
  }
  const shape = () => {
    g.beginPath();
    g.moveTo(x0 - 2, y + 0.4);
    g.quadraticCurveTo(x0 - 3.2, y - depth * 0.9, x0 - 1 + dx, back + 0.6);
    for (let k = 0; k < bk.length; k++) {
      const nx = k + 1 < bk.length ? (bk[k][0] + bk[k + 1][0]) / 2 : x1 + 1 + dx;
      const ny = k + 1 < bk.length ? (bk[k][1] + bk[k + 1][1]) / 2 : back + 0.6;
      g.quadraticCurveTo(bk[k][0], bk[k][1], nx, ny);
    }
    g.quadraticCurveTo(x1 + 3.2 + dx * 0.3, y - depth * 0.7, x1 + 2, y + 0.4);
    for (let k = n - 1; k >= 0; k--) g.quadraticCurveTo((xs[k] + xs[k + 1]) / 2, y + hang[k] * 2, xs[k], y + 0.3);
    g.closePath();
  };
  const sh = (y - depth * 0.55 - back) / Math.max(1, low - back);
  shape();
  g.fillStyle = vfade(g, back, low, [[0, dy > 0 ? '#aebfda' : '#e4ebf5'], [sh, '#f5f8fc'], [Math.min(1, sh + 0.35), '#dbe4f1'], [1, '#9db1cf']]);
  g.fill();
  g.strokeStyle = 'rgba(60,80,120,.42)';
  g.lineWidth = 0.6;
  g.stroke();
  // Each pillow's shoulder catching the moon, off centre and its own length.
  for (let k = 0; k < n; k++) {
    const a = xs[k];
    const b = xs[k + 1];
    ell(g, 'rgba(255,255,255,.55)', a + (b - a) * (0.3 + q() * 0.25), y - depth * 0.55, (b - a) * (0.18 + q() * 0.16), 0.5);
  }
  if (!ice) return;
  for (let k = 0; k < n; k++) {
    if (hang[k] < 1.7) continue;
    const m = (xs[k] + xs[k + 1]) / 2;
    const c = 1 + Math.floor(q() * 2.4);
    for (let i = 0; i < c; i++) {
      const ix = m + (q() - 0.5) * (xs[k + 1] - xs[k]) * 0.5;
      const iy = y + hang[k] * 1.5 - 0.6;
      const len = 2 + q() * (q() < 0.25 ? 9 : 4);
      fillPts(g, 'rgba(205,222,245,.88)', [[ix - 0.9, iy], [ix + 0.9, iy], [ix + 0.1, iy + len]]);
    }
  }
}

// Snow caught on a top in a thin drift (Nov 30, Adrian: the catwalk's patches were loaves): it rises from nothing at each end, lies back
// over the top (dx, dy), its crest off centre, its front edge only just rounding the lip.
function snowDrift(g, x0, x1, y, depth, ice, dx, dy) {
  const q = seeded(Math.abs(Math.round(x0 * 29 + y * 13 + x1 * 5)) + 7);
  const w = x1 - x0;
  const peak = 0.3 + q() * 0.4;
  const env = (u) => Math.sin(Math.PI * Math.min(1, u < peak ? (u / peak) * 0.5 : 0.5 + ((u - peak) / (1 - peak)) * 0.5)) ** 0.8;
  const N = Math.max(4, Math.round(w / 6));
  const ph = q() * 9;
  const backs = [];
  const fronts = [];
  for (let k = 0; k <= N; k++) {
    const u = k / N;
    const e = env(u);
    backs.push([x0 + w * u + dx * e, y - (dy + depth) * e * (0.85 + 0.15 * Math.sin(u * 11 + ph))]);
    fronts.push([x0 + w * u, y + 0.3 + e * (0.4 + 0.8 * Math.max(0, Math.sin(u * 9 + ph * 2)))]);
  }
  const shape = () => {
    g.beginPath();
    g.moveTo(backs[0][0], backs[0][1]);
    for (let k = 1; k < backs.length; k++) g.quadraticCurveTo(backs[k - 1][0], backs[k - 1][1], (backs[k - 1][0] + backs[k][0]) / 2, (backs[k - 1][1] + backs[k][1]) / 2);
    g.lineTo(backs[N][0], backs[N][1]);
    for (let k = N - 1; k >= 0; k--) g.quadraticCurveTo(fronts[k + 1][0], fronts[k + 1][1], (fronts[k + 1][0] + fronts[k][0]) / 2, (fronts[k + 1][1] + fronts[k][1]) / 2);
    g.closePath();
  };
  const top = y - dy - depth;
  shape();
  g.fillStyle = vfade(g, top, y + 1.5, [[0, '#b2c2db'], [0.55, '#eaf0f8'], [0.8, '#f5f8fc'], [1, '#a9bcd6']]);
  g.fill();
  g.strokeStyle = 'rgba(60,80,120,.35)';
  g.lineWidth = 0.5;
  g.stroke();
  ell(g, 'rgba(255,255,255,.5)', x0 + w * peak, y - depth * 0.4, w * 0.18, 0.45);
  if (!ice) return;
  const ix = x0 + w * (peak + (q() - 0.5) * 0.2);
  const len = 2.5 + q() * 6;
  fillPts(g, 'rgba(205,222,245,.88)', [[ix - 0.8, y + 1], [ix + 0.8, y + 1], [ix + 0.1, y + 1 + len]]);
}
// A concrete cap's front (Nov 30, Adrian: they were ruled rectangles): rounded corners, a slightly wandering lower arris, lit along the
// top under the snow and darker to the drip, weather stains and chips, a soft shadow cast on the wall under it.
function capSlab(g, x0, x1, y0, y1, c, seed) {
  const q = seeded(seed);
  const h = y1 - y0;
  g.fillStyle = vfade(g, y1, y1 + 7, [[0, 'rgba(0,0,0,.42)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x0 + 3, y1, x1 - x0 - 6, 7);
  const path = () => {
    g.beginPath();
    g.moveTo(x0 + 1.5, y0);
    g.lineTo(x1 - 1.5, y0);
    g.quadraticCurveTo(x1, y0, x1, y0 + 1.5);
    g.lineTo(x1, y1 - 1.5);
    g.quadraticCurveTo(x1, y1, x1 - 1.5, y1);
    for (let x = x1 - 6; x > x0 + 2; x -= 5 + q() * 6) g.lineTo(x, y1 + (q() - 0.5) * 0.8);
    g.lineTo(x0 + 1.5, y1);
    g.quadraticCurveTo(x0, y1, x0, y1 - 1.5);
    g.lineTo(x0, y0 + 1.5);
    g.quadraticCurveTo(x0, y0, x0 + 1.5, y0);
    g.closePath();
  };
  path();
  g.fillStyle = c;
  g.fill();
  g.save();
  path();
  g.clip();
  g.fillStyle = vfade(g, y0, y1, [[0, 'rgba(215,225,240,.28)'], [0.35, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
  g.fillRect(x0, y0, x1 - x0, h);
  g.fillStyle = hfade(g, x0, x1, [[0, 'rgba(160,180,215,.12)'], [0.75, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.25)']]);
  g.fillRect(x0, y0, x1 - x0, h);
  // Weather: streaks down from the snow, a chip or two off the arris.
  for (let k = 0; k < (x1 - x0) / 14; k++) {
    const sx = x0 + 3 + q() * (x1 - x0 - 6);
    g.fillStyle = `rgba(20,18,16,${(0.12 + q() * 0.14).toFixed(2)})`;
    g.fillRect(sx, y0 + 1, 0.8 + q() * 1.6, h * (0.4 + q() * 0.6));
  }
  for (let k = 0; k < 2; k++) ell(g, 'rgba(0,0,0,.3)', x0 + 6 + q() * (x1 - x0 - 12), y1 - 0.8, 1.4 + q() * 1.6, 0.8);
  g.restore();
  path();
  g.strokeStyle = 'rgba(12,12,16,.6)';
  g.lineWidth = 0.8;
  g.stroke();
}

// ---------- The back wall ----------
// The lit window looks into the climb film's corner room (climb.js `bakeRoom`, its far wall seen through the glass, Adrian Nov 17): the
// same oxblood damask in gold diamonds, the picture rail, the walnut wainscot's top and its gold rail, the door's frame at the right edge
// (the room's door stands just past this window), lit warm from the chandelier further in, dark up under the ceiling; the window's
// reveal throws a shadow in on the top and left. Room y in facade units: ceiling -436, floor -330.
const ROOM_CEIL = -STOREY * 4 + 4;
const ROOM_FLOOR = -STOREY * 3;
function litRoom(g, x, y, w, h) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = '#2c1513';
  g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(201,162,74,.16)';
  for (let n = 0, yy = ROOM_CEIL + 14; yy < ROOM_FLOOR - 36; yy += 13, n++) {
    if (yy < y - 8 || yy > y + h + 8) continue;
    for (let xx = 14 + (n % 2) * 8 - 32; xx < x + w + 8; xx += 16) {
      if (xx < x - 8) continue;
      g.beginPath();
      g.moveTo(xx, yy - 4);
      g.quadraticCurveTo(xx + 3, yy, xx, yy + 4);
      g.quadraticCurveTo(xx - 3, yy, xx, yy - 4);
      g.fill();
      g.fillRect(xx - 0.4, yy - 6, 0.8, 1.4);
    }
  }
  // Picture rail and the cornice's foot, the wainscot below with its gold rail and panel tops.
  g.fillStyle = '#1a0f0b';
  g.fillRect(x, ROOM_CEIL, w, 22);
  g.fillStyle = '#c9a24a';
  g.fillRect(x, ROOM_CEIL + 10, w, 1.2);
  g.fillStyle = '#5a3c22';
  g.fillRect(x, ROOM_CEIL + 22, w, 1.4);
  g.fillStyle = '#3a2216';
  g.fillRect(x, ROOM_FLOOR - 36, w, 36);
  g.fillStyle = '#41281a';
  g.fillRect(x + 3, ROOM_FLOOR - 29.5, w * 0.6, 20);
  g.fillStyle = 'rgba(255,220,170,.1)';
  g.fillRect(x + 3, ROOM_FLOOR - 29.5, w * 0.6, 1);
  g.fillStyle = '#c9a24a';
  g.fillRect(x, ROOM_FLOOR - 37, w, 1.4);
  // The door's dark frame and moulding at the right edge.
  g.fillStyle = '#120a06';
  g.fillRect(x + w - 3, ROOM_FLOOR - 92, 6, 92);
  g.fillStyle = 'rgba(201,162,74,.6)';
  g.fillRect(x + w - 3.5, ROOM_FLOOR - 92, 0.8, 92);
  // The light: warm from the right, where the chandelier hangs; the corner by the window darker; the ceiling's shadow.
  g.fillStyle = hfade(g, x, x + w, [[0, 'rgba(6,2,1,.45)'], [0.6, 'rgba(255,190,110,0)'], [1, 'rgba(255,196,120,.18)']]);
  g.fillRect(x, y, w, h);
  g.fillStyle = vfade(g, y, y + h, [[0, 'rgba(4,2,1,.55)'], [0.35, 'rgba(4,2,1,0)'], [0.8, 'rgba(255,180,100,.08)'], [1, 'rgba(4,2,1,.25)']]);
  g.fillRect(x, y, w, h);
  // A sconce's pool on the damask beyond, just in sight.
  const sp = g.createRadialGradient(x + w * 0.78, y + h * 0.42, 1, x + w * 0.78, y + h * 0.42, w * 0.55);
  sp.addColorStop(0, 'rgba(255,214,150,.3)');
  sp.addColorStop(1, 'rgba(255,190,110,0)');
  g.fillStyle = sp;
  g.fillRect(x, y, w, h);
  // The reveal's shadow inside the frame, top and left (the light is in the room, past the right).
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(x, y, w, 3);
  g.fillRect(x, y, 3, h);
  // The glass: a faint warm haze, the cold moon streak across it, the room's lamp caught in it.
  g.fillStyle = 'rgba(255,214,160,.05)';
  g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(200,215,240,.1)';
  g.beginPath();
  g.moveTo(x + 4, y + h);
  g.lineTo(x + 10, y + h);
  g.lineTo(x + w - 8, y);
  g.lineTo(x + w - 14, y);
  g.closePath();
  g.fill();
  g.restore();
}
function windowAt(g, w, r, lit, barred) {
  const { x, y, w: ww, h } = w;
  // Stone lintel and sill.
  ink(g, '#6e6a62', () => g.rect(x - 6, y - 7, ww + 12, 7), 1.1);
  ink(g, '#7a766c', () => g.rect(x - 7, y + h, ww + 14, 6), 1.1);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(x - 6, y + h + 6, ww + 12, 3);
  // The reveal (the wall's thickness), then the frame and glass.
  g.fillStyle = '#1a1414';
  g.fillRect(x, y, ww, h);
  const glass = lit
    ? vfade(g, y, y + h, [[0, '#ffd88a'], [0.6, '#f0a858'], [1, '#c87a3a']])
    : vfade(g, y, y + h, [[0, '#2a3a58'], [0.5, '#16223a'], [1, '#0e1628']]);
  g.fillStyle = glass;
  g.fillRect(x + 4, y + 4, ww - 8, h - 8);
  if (lit) litRoom(g, x + 4, y + 4, ww - 8, h - 8);
  else {
    // The moon in the glass: a long cool streak, and the far ridge faintly.
    g.fillStyle = 'rgba(160,185,225,.28)';
    g.beginPath();
    g.moveTo(x + 8, y + h - 6);
    g.lineTo(x + 14, y + h - 6);
    g.lineTo(x + ww - 10, y + 8);
    g.lineTo(x + ww - 16, y + 8);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(8,12,22,.6)';
    g.beginPath();
    g.moveTo(x + 4, y + h * 0.7);
    for (let k = 0; k <= 6; k++) g.lineTo(x + 4 + (k / 6) * (ww - 8), y + h * 0.7 - Math.sin(k * 1.7 + x) * 4 - 3);
    g.lineTo(x + ww - 4, y + h - 4);
    g.lineTo(x + 4, y + h - 4);
    g.closePath();
    g.fill();
  }
  // Frost creeping in from the corners.
  for (const [cx, cy, a] of [[x + 4, y + h - 4, -1], [x + ww - 4, y + 4, 1]]) {
    g.fillStyle = lit ? 'rgba(255,245,225,.35)' : 'rgba(220,234,250,.4)';
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + a * -10, cy);
    g.quadraticCurveTo(cx + a * -3, cy + a * 3, cx, cy + a * 10);
    g.closePath();
    g.fill();
  }
  // Frame and glazing bars: olive paint, flaking.
  g.strokeStyle = INK;
  g.lineWidth = 3.2;
  g.strokeRect(x + 2, y + 2, ww - 4, h - 4);
  g.strokeStyle = '#4c5a34';
  g.lineWidth = 2;
  g.strokeRect(x + 2, y + 2, ww - 4, h - 4);
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x + ww / 2, y + 3);
  g.lineTo(x + ww / 2, y + h - 3);
  for (const u of [1 / 3, 2 / 3]) {
    g.moveTo(x + 3, y + h * u);
    g.lineTo(x + ww - 3, y + h * u);
  }
  g.stroke();
  for (let k = 0; k < 6; k++) {
    g.fillStyle = 'rgba(160,140,110,.5)';
    g.fillRect(x + 2 + r() * (ww - 4), y + 2 + r() * (h - 4), 1.2, 1.2);
  }
  // Bars on the lower floors.
  if (barred) {
    for (let k = 1; k < 5; k++) {
      line(g, INK, 2.6, [[x + (k / 5) * ww, y - 2], [x + (k / 5) * ww, y + h + 2]]);
      line(g, '#3c4048', 1.2, [[x + (k / 5) * ww, y - 2], [x + (k / 5) * ww, y + h + 2]]);
    }
    line(g, INK, 2.4, [[x - 2, y + h * 0.5], [x + ww + 2, y + h * 0.5]]);
    line(g, '#3c4048', 1, [[x - 2, y + h * 0.5], [x + ww + 2, y + h * 0.5]]);
    // Rust running down from the fixings.
    for (let k = 1; k < 5; k++) {
      g.fillStyle = vfade(g, y + h + 6, y + h + 26, [[0, 'rgba(120,60,30,.4)'], [1, 'rgba(120,60,30,0)']]);
      g.fillRect(x + (k / 5) * ww - 1, y + h + 6, 2, 20);
    }
  }
  snowLedge(g, x - 7, x + ww + 7, y + h, r, 3.5);
  snowLedge(g, x - 6, x + ww + 6, y - 7, r, 2, false);
}
// The War Room through its windows (Nov 17, Adrian: the top storey is the War Room, so it should look like you'll enter there): the
// bare warm brick, an olive column, the lamps' glow, his oxblood drapes tied back, on one the board of numbered cards, on another the
// long table's end and a fedora on it. Dec 6 (Adrian: the top storey "doesnt fit well with the rest"): its steel storey and steel windows
// gone; it's the same sooty brick, string course, stone surrounds and bronze frames as the floors under it (stoneWin 'war'), lit.
function warGlass(g, x, y, ww, h, r, bay) {
  const bot = y + h;
  g.save();
  g.beginPath();
  g.rect(x, y, ww, h);
  g.clip();
  // The far wall: the room's warm brick, soot up top, lit low.
  g.fillStyle = '#2a140c';
  g.fillRect(x, y, ww, h);
  for (let yy = y, row = 0; yy < bot; yy += 5, row++) {
    for (let xx = x - (row % 2 ? 6 : 0); xx < x + ww; xx += 12) {
      const t = r();
      g.fillStyle = t < 0.2 ? '#6e3f2b' : t < 0.55 ? '#5a3220' : '#4a291c';
      g.fillRect(xx + 0.5, yy + 0.5, 11, 4);
    }
  }
  g.fillStyle = vfade(g, y, bot, [[0, 'rgba(4,2,1,.75)'], [0.45, 'rgba(255,170,90,.06)'], [1, 'rgba(255,190,110,.28)']]);
  g.fillRect(x, y, ww, h);
  // Walnut wainscot along the bottom, its brass rail.
  g.fillStyle = '#2c1a10';
  g.fillRect(x, bot - 16, ww, 16);
  g.fillStyle = '#c9a24a';
  g.fillRect(x, bot - 16.5, ww, 1);
  // What's in this window.
  if (bay === 1) {
    // The board: cork in a walnut frame, numbered cards pinned in rows, red string.
    ink(g, '#4a2e1a', () => g.rect(x + 8, y + 10, ww - 16, 34), 1);
    g.fillStyle = '#7a5a36';
    g.fillRect(x + 10, y + 12, ww - 20, 30);
    for (let k = 0; k < 6; k++) {
      const cx = x + 11 + (k % 3) * 8;
      const cy = y + 15 + Math.floor(k / 3) * 13;
      g.fillStyle = '#e8dcc0';
      g.fillRect(cx, cy, 7, 9);
      g.fillStyle = '#b8261c';
      g.fillRect(cx + 2, cy + 2, 3, 3);
    }
    line(g, 'rgba(184,38,28,.8)', 0.6, [[x + 14, y + 18], [x + 22, y + 31], [x + 30, y + 18]]);
  } else if (bay === 3) {
    // The long table's end, a fedora left on it, a glass.
    ink(g, '#3a2214', () => g.rect(x - 2, bot - 26, ww * 0.7, 4), 1);
    line(g, '#2a160c', 2, [[x + ww * 0.55, bot - 22], [x + ww * 0.55, bot - 16]]);
    ink(g, '#1e1f25', () => g.ellipse(x + 18, bot - 27, 10, 2, 0, 0, TAU), 0.8);
    ink(g, '#1e1f25', () => g.roundRect(x + 12, bot - 35, 12, 8, [4, 4, 0, 0]), 0.8);
    ink(g, 'rgba(220,200,160,.5)', () => g.rect(x + 32, bot - 32, 3, 6), 0.5);
  } else {
    // An olive column of the room's steel, rivets down its flange.
    const cx = x + (bay % 2 ? ww * 0.72 : ww * 0.3);
    g.fillStyle = hfade(g, cx - 5, cx + 5, [[0, '#20271a'], [0.35, '#5c6c40'], [1, '#161b10']]);
    g.fillRect(cx - 5, y, 10, h - 16);
    for (let yy = y + 4; yy < bot - 18; yy += 7) ell(g, '#7e8c5c', cx - 3.6, yy, 0.6, 0.6);
  }
  // A caged bulkhead lamp's glow high on the far wall.
  const lx = x + (bay % 2 ? ww * 0.28 : ww * 0.7);
  const lamp = g.createRadialGradient(lx, y + 14, 1, lx, y + 14, 34);
  lamp.addColorStop(0, 'rgba(255,214,160,.55)');
  lamp.addColorStop(1, 'rgba(255,190,110,0)');
  g.fillStyle = lamp;
  g.fillRect(x, y, ww, h);
  ell(g, '#f2ddb0', lx, y + 14, 2.6, 3);
  // His drapes, oxblood velvet, tied back at both sides.
  for (const s of [-1, 1]) {
    const ex = s < 0 ? x : x + ww;
    g.fillStyle = '#5a1410';
    g.beginPath();
    g.moveTo(ex, y);
    g.lineTo(ex - s * 13, y);
    g.quadraticCurveTo(ex - s * 4, y + h * 0.5, ex - s * 9, bot);
    g.lineTo(ex, bot);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,170,130,.14)';
    g.fillRect(ex - s * 9 - (s < 0 ? 1 : 0), y, 1, h * 0.45);
    g.fillStyle = '#c9a24a';
    g.fillRect(ex - s * 7 - 2, y + h * 0.5, 4, 1.4);
  }
  // Wired glass: a sheen, a cold streak of moon, the snow's light.
  g.fillStyle = 'rgba(170,190,220,.08)';
  g.fillRect(x, y, ww, h);
  g.fillStyle = 'rgba(220,235,255,.1)';
  g.beginPath();
  g.moveTo(x + 6, bot);
  g.lineTo(x + 16, bot);
  g.lineTo(x + 38, y);
  g.lineTo(x + 28, y);
  g.fill();
  g.restore();
}
// A cast-iron downpipe: a hopper at the top, brackets, a frozen spill at the foot.
function downpipe(g, x, top, r) {
  ink(g, '#22262c', () => {
    g.moveTo(x - 9, top);
    g.lineTo(x + 9, top);
    g.lineTo(x + 5, top + 14);
    g.lineTo(x - 5, top + 14);
    g.closePath();
  }, 1.2);
  ink(g, '#2a2e34', () => g.rect(x - 3.4, top + 14, 6.8, -top - 14 - 6), 1.1);
  g.fillStyle = 'rgba(140,160,190,.25)';
  g.fillRect(x - 2.6, top + 14, 1.4, -top - 20);
  for (let y = top + 34; y < -10; y += 46) {
    ink(g, '#3a3e44', () => g.rect(x - 5, y, 10, 3.4), 0.9);
    g.fillStyle = 'rgba(120,60,30,.35)';
    g.fillRect(x - 1, y + 3.4, 2, 8 + r() * 8);
  }
  ink(g, '#2a2e34', () => {
    g.moveTo(x - 3.4, -8);
    g.quadraticCurveTo(x - 3.4, -2, x + 6, -2);
    g.lineTo(x + 6, -6);
    g.quadraticCurveTo(x + 2, -6, x + 3.4, -8);
    g.closePath();
  }, 1.1);
  // The spill frozen into a fan of ice on the snow.
  fillPts(g, 'rgba(200,220,245,.85)', [[x + 5, -3], [x + 24, 0], [x + 26, 1.5], [x + 4, 1]]);
  for (let k = 0; k < 4; k++) fillPts(g, 'rgba(205,222,245,.9)', [[x - 3 + k * 2, top + 14], [x - 2 + k * 2, top + 14], [x - 2.5 + k * 2, top + 18 + r() * 8]]);
}
// The back door: steel, olive paint over rust, a chain through the handle and a padlock, the plate over it, a bulkhead lamp.
function backDoor(g, r) {
  const { x, w, h } = DOOR;
  ink(g, '#4a463e', () => g.rect(x - 8, -h - 10, w + 16, h + 10), 1.4);
  g.fillStyle = '#141212';
  g.fillRect(x, -h, w, h);
  g.fillStyle = vfade(g, -h, 0, [[0, '#3a4630'], [1, '#2c3424']]);
  g.fillRect(x + 3, -h + 3, w - 6, h - 3);
  g.strokeStyle = 'rgba(0,0,0,.4)';
  g.lineWidth = 1;
  g.strokeRect(x + 8, -h + 10, w - 16, h * 0.36);
  g.strokeRect(x + 8, -h * 0.5, w - 16, h * 0.4);
  for (let k = 0; k < 30; k++) {
    g.fillStyle = r() < 0.6 ? 'rgba(130,70,34,.45)' : 'rgba(170,150,110,.25)';
    g.fillRect(x + 3 + r() * (w - 6), -h + 3 + r() * (h - 6), 1 + r() * 3, 1 + r() * 2);
  }
  g.fillStyle = vfade(g, -18, 0, [[0, 'rgba(120,60,30,0)'], [1, 'rgba(120,60,30,.5)']]);
  g.fillRect(x + 3, -18, w - 6, 18);
  // The bar handle and the chain wrapped through it to an eye in the wall; the padlock hanging.
  ink(g, '#8a8a84', () => g.roundRect(x + w - 16, -h * 0.52, 5, 18, 2), 1);
  ink(g, '#5a5a56', () => g.arc(x + w + 14, -h * 0.46, 3, 0, TAU), 1);
  for (let k = 0; k < 9; k++) {
    const u = k / 8;
    const cx = mix(x + w - 13, x + w + 14, u);
    const cy = -h * 0.46 + Math.sin(u * Math.PI) * 9;
    g.strokeStyle = INK;
    g.lineWidth = 2.2;
    g.beginPath();
    g.ellipse(cx, cy, 2.4, 1.6, u * 0.6, 0, TAU);
    g.stroke();
    g.strokeStyle = k % 2 ? '#b8b4a8' : '#8e8a80';
    g.lineWidth = 1;
    g.stroke();
  }
  ink(g, '#c9a24a', () => g.roundRect(x + w - 6, -h * 0.46 + 12, 10, 9, 1.5), 1.1);
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(x + w - 1, -h * 0.46 + 12, 3.2, Math.PI, 0);
  g.stroke();
  g.strokeStyle = '#d8d0b8';
  g.lineWidth = 0.9;
  g.stroke();
  // The plate over the door.
  ink(g, '#d8ccaa', () => g.rect(x - 4, -h - 34, w + 8, 18), 1.3);
  g.fillStyle = '#2a2018';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = FONT(5.2, 900);
  g.fillText('STAFF ENTRANCE', x + w / 2, -h - 28.5);
  g.font = FONT(5.2, 900);
  g.fillText('AT FRONT', x + w / 2, -h - 21.5);
  g.fillStyle = 'rgba(120,60,30,.4)';
  g.fillRect(x + 2, -h - 16, 2, 9);
  // A no-smoking sign, hung crooked.
  g.save();
  g.translate(x - 26, -h + 30);
  g.rotate(-0.08);
  ink(g, '#e8e2d2', () => g.rect(-9, -9, 18, 18), 1);
  g.strokeStyle = '#b8261c';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(0, 0, 6, 0, TAU);
  g.moveTo(-4.2, -4.2);
  g.lineTo(4.2, 4.2);
  g.stroke();
  g.fillStyle = '#2a2018';
  g.fillRect(-4, -0.6, 6, 1.6);
  g.restore();
  // Snow drifted against the door, nobody's footprints in it.
  g.fillStyle = '#e6edf8';
  g.beginPath();
  g.moveTo(x - 10, 1);
  g.quadraticCurveTo(x + 6, -14, x + w * 0.6, -6);
  g.quadraticCurveTo(x + w + 6, -2, x + w + 16, 1);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(147,167,198,.8)';
  g.lineWidth = 1;
  g.stroke();
  // The canopy over the door, snow on it.
  ink(g, '#2e3238', () => pts(g, [[x - 14, -h - 40], [x + w + 14, -h - 40], [x + w + 18, -h - 46], [x - 18, -h - 46]]), 1.2);
  snowLedge(g, x - 18, x + w + 18, -h - 46, r, 5);
  // The bulkhead lamp: a cage over a glass dome.
  ink(g, '#2a2e34', () => g.roundRect(LAMP.x - 9, LAMP.y - 6, 18, 6, 2), 1.2);
  ink(g, '#ffe2a2', () => g.ellipse(LAMP.x, LAMP.y + 3, 7, 6, 0, 0, Math.PI), 1);
  g.strokeStyle = INK;
  g.lineWidth = 1;
  g.beginPath();
  for (const dx of [-4, 0, 4]) {
    g.moveTo(LAMP.x + dx, LAMP.y);
    g.lineTo(LAMP.x + dx * 0.8, LAMP.y + 8.6);
  }
  g.stroke();
}
// The skip: green steel, its lid half up on a heap of empty tins, bottles and flattened boxes, snow on all of it.
function skip(g, x, r) {
  const w = 120;
  ink(g, '#2c3a26', () => pts(g, [[x, -4], [x + w, -4], [x + w + 8, -52], [x - 8, -52]]), 1.6);
  g.fillStyle = 'rgba(255,255,255,.06)';
  g.fillRect(x - 4, -50, w + 8, 3);
  for (const u of [0.25, 0.5, 0.75]) line(g, 'rgba(0,0,0,.4)', 1.4, [[x + u * w, -6], [x + u * w + (u - 0.5) * 12, -50]]);
  for (let k = 0; k < 24; k++) {
    g.fillStyle = 'rgba(120,64,30,.5)';
    g.fillRect(x + r() * w, -50 + r() * 44, 2 + r() * 4, 1 + r() * 2);
  }
  g.fillStyle = '#d8ccaa';
  g.font = FONT(6, 900);
  g.textAlign = 'center';
  g.fillText('CROWN · WASTE ONLY', x + w / 2, -26);
  for (const wx of [x + 10, x + w - 10]) ink(g, '#1a1c1e', () => g.arc(wx, -3, 4, 0, TAU), 1);
  // The heap: tins, two bottles, boxes.
  for (let k = 0; k < 9; k++) {
    const tx = x + 6 + k * 12 + r() * 4;
    const ty = -54 - r() * 6;
    g.save();
    g.translate(tx, ty);
    g.rotate((r() - 0.5) * 1.2);
    ink(g, k % 3 ? '#a8a294' : '#6e7a44', () => g.rect(-4, -6, 8, 10), 0.9);
    g.fillStyle = '#c9a24a';
    g.fillRect(-4, -3, 8, 2);
    g.restore();
  }
  ink(g, '#8a6a42', () => pts(g, [[x + 70, -54], [x + 104, -60], [x + 108, -54], [x + 74, -50]]), 1);
  for (const bx of [x + 30, x + 92]) {
    g.save();
    g.translate(bx, -62);
    g.rotate(bx > x + 50 ? 0.5 : -0.3);
    ink(g, '#2e4a24', () => g.roundRect(-3, -14, 6, 16, 2), 1);
    g.restore();
  }
  // The lid, propped open on the heap.
  ink(g, '#24301e', () => pts(g, [[x - 10, -54], [x + w * 0.55, -54], [x + w * 0.5, -74], [x - 14, -66]]), 1.4);
  snowLedge(g, x - 14, x + w * 0.5, -70, r, 6);
  snowLedge(g, x + w * 0.5, x + w + 8, -58, r, 4, false);
}
// Drums on a pallet: CROWN on their bands, snow on the tops; one on its side.
function drums(g, x, r) {
  ink(g, '#6a4a2c', () => g.rect(x - 6, -8, 104, 8), 1.2);
  for (let k = 0; k < 4; k++) g.fillRect(x - 4 + k * 26, -2, 14, 2);
  for (let k = 0; k < 3; k++) {
    const dx = x + 8 + k * 30;
    ink(g, k === 1 ? '#3f5030' : '#4a5a36', () => g.rect(dx - 13, -48, 26, 40), 1.4);
    g.fillStyle = 'rgba(255,255,255,.08)';
    g.fillRect(dx - 11, -46, 3, 36);
    for (const by of [-40, -18]) {
      g.fillStyle = 'rgba(0,0,0,.35)';
      g.fillRect(dx - 13, by, 26, 2);
    }
    g.fillStyle = '#c9a24a';
    g.font = FONT(4.6, 900);
    g.textAlign = 'center';
    g.fillText('CROWN', dx, -27);
    snowLedge(g, dx - 13, dx + 13, -48, r, 4);
  }
  // One on its side in the snow, its lid off.
  ink(g, '#4a5a36', () => g.roundRect(x + 108, -24, 42, 24, 3), 1.4);
  ink(g, '#1a1c16', () => g.ellipse(x + 150, -12, 4, 12, 0, 0, TAU), 1.2);
  snowLedge(g, x + 108, x + 150, -24, r, 5);
}

// ---------- The back of house (Nov 27, Adrian picked it over "the press" and "the new wing"; the rope film climbs its left corner) ----------
// The Grand Hotel's service side at night: a rusticated limestone ground floor gone grey with soot, three storeys of dark sooty brick
// over it, pale cut-stone string courses at every floor and stone surrounds on every window, bronze frames, the War Room's steel
// storey on top, a heavy cornice. On it: the fire escape's catwalk along the third floor, its stair up to a landing on the fourth (the
// flight above rusted off), the corner room's stone ledge, a galvanised extract duct up to the roof, the cradle's track on the parapet.
// Past the yard's end the wall goes on down past the yard's line into the rock it stands on. Every piece, colour and number mine.
const PALE = ['#9a9486', '#8a8577', '#77725f'];
// Sill lines of the catwalk and the fourth floor, and where the iron runs (Nov 27: dressing now; the climb is the rope film again).
const CAT = { x0: 150, x1: 860, y: -242 };
const STAIR = { x0: 860, x1: 1000, y0: -242, y1: -352 };
const LAND = { x0: 1000, x1: 1130, y: -352 };
const LEDGE = { x0: 40, x1: 210, y: -352 };
export const YARD_END = 880;
export const DUCT_X = 1108;
// Lit warm through the night: [storey, bay]. The guard windows are dark with their blinds down until a guard puts the light on.
export const WARM = [[2, 1], [2, 3], [3, 4], [4, 4]];
const isWarm = (s, b) => WARM.some(([ws, wb]) => ws === s && wb === b);

// Rusticated limestone: tall courses of long blocks, each a hair different, chamfered joints that sink dark with a lit lip under every
// top edge, soot gathered toward the top of the band (under the string course), frost in the joints low down.
function ashlar(g, x0, y0, x1, y1, r, seedX = 0) {
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, y1 - y0);
  g.clip();
  g.fillStyle = vfade(g, y0, y1, [[0, '#4e4b44'], [0.35, '#615d53'], [1, '#6b675c']]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const H = 22;
  for (let y = y1, row = 0; y > y0 - H; y -= H, row++) {
    let x = x0 - ((row * 37 + seedX) % 60);
    while (x < x1) {
      const L = 46 + Math.floor(r() * 30);
      const t = r();
      g.fillStyle = `rgba(${t < 0.5 ? '255,250,235' : '20,18,14'},${(0.03 + r() * 0.05).toFixed(3)})`;
      g.fillRect(x + 1.5, y - H + 1.5, L - 3, H - 3);
      // The chamfer: a dark groove, the moon on the block's top lip, the block's foot a touch darker.
      g.fillStyle = 'rgba(16,14,12,.55)';
      g.fillRect(x, y - 1.6, L, 1.6);
      g.fillRect(x, y - H, 1.4, H);
      g.fillStyle = 'rgba(190,204,228,.16)';
      g.fillRect(x + 1.4, y - H + 0.4, L - 2, 1);
      g.fillStyle = 'rgba(0,0,0,.12)';
      g.fillRect(x + 1.4, y - 4.5, L - 2, 3);
      x += L;
    }
  }
  // Soot under the course over it, in one soft band; a few long runs down from it.
  g.fillStyle = vfade(g, y0, y0 + 40, [[0, 'rgba(10,9,8,.5)'], [1, 'rgba(10,9,8,0)']]);
  g.fillRect(x0, y0, x1 - x0, 40);
  for (let x = x0 + 30 + r() * 40; x < x1; x += 90 + r() * 120) {
    const w = 10 + r() * 22;
    const len = 30 + r() * 50;
    g.fillStyle = vfade(g, y0, y0 + len, [[0, 'rgba(10,9,8,.3)'], [1, 'rgba(10,9,8,0)']]);
    g.beginPath();
    g.moveTo(x, y0);
    g.quadraticCurveTo(x + w * 0.1, y0 + len * 0.7, x + w * 0.5, y0 + len);
    g.quadraticCurveTo(x + w * 0.9, y0 + len * 0.7, x + w, y0);
    g.fill();
  }
  g.restore();
}

// Brick for a hotel's back: big patches of tone first (soot, damp, newer repairs), each brick barely different over it, mortar sunk
// a little, the moon on the top edges only. Laid on one grid from the corner, so every patch of it joins.
function sootBrick(g, x0, y0, x1, y1, r) {
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, y1 - y0);
  g.clip();
  g.fillStyle = '#3b2622';
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  // The big shapes: soft blobs of soot and of warmer brick.
  for (let k = 0; k < ((x1 - x0) * (y1 - y0)) / 9000; k++) {
    const cx = x0 + r() * (x1 - x0);
    const cy = y0 + r() * (y1 - y0);
    const rad = 40 + r() * 90;
    const dark = r() < 0.6;
    const f = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
    f.addColorStop(0, dark ? 'rgba(14,10,10,.32)' : 'rgba(112,66,52,.22)');
    f.addColorStop(1, dark ? 'rgba(14,10,10,0)' : 'rgba(112,66,52,0)');
    g.fillStyle = f;
    g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }
  const H = 7;
  const L = 16;
  const gy = Math.floor(y0 / H) * H;
  for (let y = gy, row = Math.floor(y0 / H); y < y1; y += H, row++) {
    for (let x = -L - (row & 1 ? L / 2 : 0); x < x1; x += L) {
      if (x + L < x0) continue;
      const t = r();
      if (t < 0.18) {
        g.fillStyle = t < 0.08 ? 'rgba(120,74,58,.18)' : 'rgba(10,8,8,.18)';
        g.fillRect(x + 0.7, y + 0.7, L - 1.4, H - 1.4);
      }
      g.fillStyle = 'rgba(14,10,10,.42)';
      g.fillRect(x, y + H - 0.9, L, 0.9);
      g.fillRect(x, y, 0.8, H);
      g.fillStyle = 'rgba(170,184,214,.07)';
      g.fillRect(x + 0.8, y + 0.2, L - 1.6, 0.8);
    }
  }
  g.restore();
}

// A cut-stone string course right across the wall: its top seen from above, the front, the drip's shadow on the wall under it, joints.
function course(g, y, r, h = 9, x0 = -6, x1 = FACADE_W + 6) {
  g.fillStyle = vfade(g, y - 3, y + h, [[0, '#b7b1a1'], [0.28, '#a29c8c'], [0.32, PALE[1]], [1, PALE[2]]]);
  g.fillRect(x0, y - 3, x1 - x0, h + 3);
  // Kept quiet: a bright top on the wall reads as a ledge to stand on next to the iron you really can (docs/2.5d.md).
  g.fillStyle = 'rgba(205,216,236,.16)';
  g.fillRect(x0, y - 3, x1 - x0, 0.8);
  g.fillStyle = 'rgba(20,18,14,.5)';
  g.fillRect(x0, y + h - 1.2, x1 - x0, 1.2);
  for (let x = x0 + 40 + r() * 30; x < x1; x += 70 + r() * 40) {
    g.fillStyle = 'rgba(30,26,20,.45)';
    g.fillRect(x, y, 0.9, h - 1);
  }
  g.fillStyle = vfade(g, y + h, y + h + 9, [[0, 'rgba(6,6,10,.45)'], [1, 'rgba(6,6,10,0)']]);
  g.fillRect(x0, y + h, x1 - x0, 9);
  // Frost along it, not a bank of snow; icicles off its drip here and there.
  g.fillStyle = 'rgba(200,214,236,.22)';
  g.fillRect(x0, y - 3.6, x1 - x0, 1.2);
  for (let x = x0 + 4; x < x1; x += 6 + r() * 16) {
    if (r() < 0.6) continue;
    const len = 2 + r() * 6;
    fillPts(g, 'rgba(190,206,230,.5)', [[x - 0.8, y + h], [x + 0.8, y + h], [x, y + h + len]]);
  }
}

// A window in a stone surround: architrave, a lintel with a keystone, a sill you see the top of; bronze frame and bars. kind: 'warm'
// (lit, a blind part down), 'dark' (the moon in it), 'blind' (dark, the blind right down: the guard windows, lit live).
function stoneWin(g, w, r, kind, bay = 0) {
  const { x, y, w: ww, h } = w;
  // The surround.
  g.fillStyle = vfade(g, y - 12, y + h + 8, [[0, PALE[0]], [1, PALE[2]]]);
  g.fillRect(x - 8, y - 12, ww + 16, h + 18);
  for (let yy = y + 8; yy < y + h; yy += 16) {
    g.fillStyle = 'rgba(30,26,20,.4)';
    g.fillRect(x - 8, yy, 7, 0.9);
    g.fillRect(x + ww + 1, yy + 8, 7, 0.9);
  }
  g.fillStyle = 'rgba(205,216,236,.25)';
  g.fillRect(x - 8, y - 12, 1, h + 18);
  // The lintel's keystone, proud of it.
  fillPts(g, '#a8a292', [[x + ww / 2 - 6, y - 13], [x + ww / 2 + 6, y - 13], [x + ww / 2 + 4, y - 2], [x + ww / 2 - 4, y - 2]]);
  g.fillStyle = 'rgba(205,216,236,.4)';
  g.fillRect(x + ww / 2 - 6, y - 13, 12, 0.9);
  g.fillStyle = 'rgba(30,26,20,.5)';
  g.fillRect(x - 8, y - 2, ww + 16, 1);
  // The reveal and glass.
  g.fillStyle = '#120e0c';
  g.fillRect(x, y, ww, h);
  if (kind === 'warm') {
    g.fillStyle = vfade(g, y, y + h, [[0, '#7a4a22'], [0.35, '#e8a85a'], [1, '#c27838']]);
    g.fillRect(x + 4, y + 4, ww - 8, h - 8);
    // Something in the room: a shelf of linen or pans, a lamp's pool, the blind part down.
    g.fillStyle = 'rgba(60,34,16,.55)';
    g.fillRect(x + 4, y + h * 0.62, ww - 8, 2.4);
    for (let k = 0; k < 4; k++) {
      g.fillStyle = k % 2 ? 'rgba(250,236,210,.55)' : 'rgba(150,90,50,.5)';
      g.fillRect(x + 7 + k * ((ww - 14) / 4), y + h * 0.62 - 6, (ww - 14) / 4 - 2, 6);
    }
    g.fillStyle = vfade(g, y + 4, y + 4 + h * 0.3, [[0, '#5a3c22'], [1, '#7a5430']]);
    g.fillRect(x + 4, y + 4, ww - 8, h * 0.3);
    g.fillStyle = 'rgba(255,240,210,.35)';
    g.fillRect(x + 4, y + 4 + h * 0.3 - 1.2, ww - 8, 1.2);
    // Steam on the lower panes.
    g.fillStyle = vfade(g, y + h * 0.55, y + h - 4, [[0, 'rgba(255,246,230,0)'], [1, 'rgba(255,246,230,.3)']]);
    g.fillRect(x + 4, y + h * 0.55, ww - 8, h * 0.45 - 4);
  } else if (kind === 'room') {
    litRoom(g, x + 4, y + 4, ww - 8, h - 8);
  } else if (kind === 'war') {
    warGlass(g, x + 4, y + 4, ww - 8, h - 8, r, bay);
  } else {
    g.fillStyle = vfade(g, y, y + h, [[0, '#1e2a42'], [0.6, '#111a2c'], [1, '#0a1020']]);
    g.fillRect(x + 4, y + 4, ww - 8, h - 8);
    if (kind === 'blind') {
      // The blind right down: dark slats, a thread of light at its foot where it doesn't quite meet the sill.
      for (let yy = y + 6; yy < y + h - 6; yy += 3.2) {
        g.fillStyle = 'rgba(70,58,44,.5)';
        g.fillRect(x + 5, yy, ww - 10, 1.2);
      }
      g.fillStyle = 'rgba(255,190,110,.35)';
      g.fillRect(x + 5, y + h - 5.5, ww - 10, 1);
    } else {
      g.fillStyle = 'rgba(160,185,225,.22)';
      pts(g, [[x + 6, y + h - 6], [x + 12, y + h - 6], [x + ww - 8, y + 7], [x + ww - 14, y + 7]]);
      g.fill();
    }
  }
  // Bronze frame and glazing bars.
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.strokeRect(x + 2, y + 2, ww - 4, h - 4);
  g.strokeStyle = '#7a5a30';
  g.lineWidth = 1.8;
  g.strokeRect(x + 2, y + 2, ww - 4, h - 4);
  g.strokeStyle = 'rgba(214,170,96,.55)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(x + 1.6, y + h - 2);
  g.lineTo(x + 1.6, y + 1.6);
  g.lineTo(x + ww - 2, y + 1.6);
  g.stroke();
  g.strokeStyle = '#6a4c28';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(x + ww / 2, y + 3);
  g.lineTo(x + ww / 2, y + h - 3);
  g.moveTo(x + 3, y + h * 0.5);
  g.lineTo(x + ww - 3, y + h * 0.5);
  g.stroke();
  // The sill: its top seen, its front, its shadow, and a stain run down under it.
  g.fillStyle = '#b4ae9e';
  g.fillRect(x - 10, y + h + 1, ww + 20, 3);
  g.fillStyle = PALE[1];
  g.fillRect(x - 10, y + h + 4, ww + 20, 5);
  g.fillStyle = 'rgba(20,18,14,.55)';
  g.fillRect(x - 10, y + h + 8, ww + 20, 1);
  g.fillStyle = vfade(g, y + h + 9, y + h + 34, [[0, 'rgba(8,8,10,.4)'], [1, 'rgba(8,8,10,0)']]);
  g.beginPath();
  g.moveTo(x - 4, y + h + 9);
  g.lineTo(x + ww + 4, y + h + 9);
  g.quadraticCurveTo(x + ww * 0.7, y + h + 22, x + ww * 0.5, y + h + 34);
  g.quadraticCurveTo(x + ww * 0.3, y + h + 22, x - 4, y + h + 9);
  g.fill();
  // A dusting on the sill, dimmed: the iron is what you stand on, not the sills.
  g.save();
  g.globalAlpha = 0.55;
  snowLedge(g, x - 10, x + ww + 10, y + h + 1, r, 2.2, true);
  g.restore();
}

// The fire escape's grating, thin (docs/2.5d.md DUCT_DZ): its top seen from above between y-4.3 and y+4.3, the angle iron along its
// front with the brightest line on its lip, knee brackets back to the wall, the shade it throws on the wall, snow lying in its corners.
function grate(g, x0, x1, y, r) {
  // Shade on the wall under it, deepest at its foot.
  g.fillStyle = vfade(g, y + 6, y + 34, [[0, 'rgba(4,5,10,.5)'], [1, 'rgba(4,5,10,0)']]);
  g.beginPath();
  g.moveTo(x0 - 4, y + 6);
  g.lineTo(x1 + 4, y + 6);
  g.lineTo(x1 - 6, y + 34);
  g.lineTo(x0 + 6, y + 34);
  g.closePath();
  g.fill();
  // Knee brackets every 90 or so: a strut from the front's foot to the wall, a plate bolted to the wall.
  const n = Math.max(2, Math.round((x1 - x0) / 90));
  for (let k = 0; k <= n; k++) {
    const bx = x0 + 8 + ((x1 - x0 - 16) * k) / n;
    line(g, INK, 3.2, [[bx, y + 7], [bx, y + 28]]);
    line(g, '#2c3138', 1.8, [[bx, y + 7], [bx, y + 28]]);
    line(g, INK, 2.6, [[bx, y + 26], [bx + 12, y + 8]]);
    line(g, '#2c3138', 1.3, [[bx, y + 26], [bx + 12, y + 8]]);
    ink(g, '#363b43', () => g.rect(bx - 3, y + 24, 6, 7), 0.8);
    g.fillStyle = vfade(g, y + 31, y + 50, [[0, 'rgba(110,56,26,.45)'], [1, 'rgba(110,56,26,0)']]);
    g.fillRect(bx - 1, y + 31, 2, 19);
  }
  // The top: dark bars running along it, cross bars, the far edge in shade against the wall.
  g.fillStyle = '#15181d';
  g.fillRect(x0, y - 4.3, x1 - x0, 8.6);
  for (const dy of [-3, -1, 1, 3]) {
    g.fillStyle = dy < 0 ? 'rgba(80,92,108,.5)' : 'rgba(100,114,132,.65)';
    g.fillRect(x0, y + dy - 0.3, x1 - x0, 0.7);
  }
  for (let x = x0 + 3; x < x1; x += 5) {
    g.fillStyle = 'rgba(8,9,12,.6)';
    g.fillRect(x, y - 4.3, 0.8, 8.6);
  }
  // Snow caught on it: soft drifts in from the ends and against the wall, never a full sheet.
  for (let x = x0 + 6 + r() * 20; x < x1 - 10; x += 30 + r() * 60) {
    const w = 10 + r() * 26;
    g.fillStyle = '#c8d4e6';
    g.beginPath();
    g.ellipse(x + w / 2, y - 1.5, w / 2, 2.4, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#eef3fa';
    g.beginPath();
    g.ellipse(x + w / 2 - 1, y - 2.2, w / 2 - 2, 1.3, 0, 0, TAU);
    g.fill();
  }
  // The front: angle iron, its lit lip the brightest line here, rivets, icicles off it.
  g.fillStyle = vfade(g, y + 4.3, y + 9, [[0, '#3c434d'], [1, '#1c2026']]);
  g.fillRect(x0 - 1, y + 4.3, x1 - x0 + 2, 4.7);
  // The play line's lip: the brightest line on the wall.
  g.fillStyle = '#f2f6fc';
  g.fillRect(x0 - 1, y + 3.9, x1 - x0 + 2, 1.3);
  g.fillStyle = INK;
  g.fillRect(x0 - 1, y + 9, x1 - x0 + 2, 1);
  for (let x = x0 + 4; x < x1; x += 11) ell(g, '#5a636e', x, y + 6.8, 0.7, 0.7);
  for (let x = x0 + 2; x < x1; x += 4 + r() * 10) {
    if (r() < 0.5) continue;
    const len = 2 + r() * (r() < 0.2 ? 10 : 4);
    fillPts(g, 'rgba(205,222,245,.85)', [[x - 0.8, y + 10], [x + 0.8, y + 10], [x + 0.1, y + 10 + len]]);
  }
}
// The handrail fixed to the wall over a run of iron (the rail stays at the back, docs/2.5d.md): a pipe on stand-offs, its ends bent down.
function wallRail(g, pts2, r) {
  void r;
  const [a, b] = pts2;
  for (let k = 0; k <= 1; k += 1 / Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 60))) {
    const x = a[0] + (b[0] - a[0]) * k;
    const y = a[1] + (b[1] - a[1]) * k;
    ink(g, '#2a2f36', () => g.rect(x - 1.5, y, 3, 5), 0.7);
  }
  line(g, INK, 3.4, [a, b]);
  line(g, '#30363e', 2, [a, b]);
  line(g, 'rgba(170,186,212,.5)', 0.7, [[a[0], a[1] - 0.8], [b[0], b[1] - 0.8]]);
  for (const [x, y] of [a, b]) {
    line(g, INK, 3.4, [[x, y], [x, y + 30]]);
    line(g, '#30363e', 2, [[x, y], [x, y + 30]]);
  }
}

// The stair up from the catwalk's end to the landing: a channel stringer along its front (its lit lip the play line), the treads seen
// from above, the shade under it, the wall rail over it.
function stair(g, r) {
  const { x0, x1, y0, y1 } = STAIR;
  const at = (x) => y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  g.fillStyle = 'rgba(4,5,10,.42)';
  g.beginPath();
  g.moveTo(x0, y0 + 8);
  g.lineTo(x1, y1 + 8);
  g.lineTo(x1 - 12, y1 + 36);
  g.lineTo(x0 + 10, y0 + 30);
  g.closePath();
  g.fill();
  // Treads: little steel plates, their noses lit.
  for (let x = x0 + 4; x < x1 - 2; x += 10) {
    const y = at(x + 5);
    g.fillStyle = '#1a1e24';
    g.fillRect(x, y - 4.3, 9, 8.6);
    g.fillStyle = 'rgba(120,134,154,.7)';
    g.fillRect(x, y - 4.3, 9, 1);
    if (r() < 0.5) {
      g.fillStyle = '#e4ecf6';
      g.fillRect(x + 1, y - 3.6, 4 + r() * 4, 1.4);
    }
  }
  // The front stringer.
  g.fillStyle = '#272c33';
  pts(g, [[x0 - 2, y0 + 4.3], [x1 + 2, y1 + 4.3], [x1 + 2, y1 + 12], [x0 - 2, y0 + 12]]);
  g.fill();
  line(g, '#d8e2f0', 0.9, [[x0 - 2, y0 + 4.2], [x1 + 2, y1 + 4.2]]);
  line(g, INK, 1, [[x0 - 2, y0 + 12], [x1 + 2, y1 + 12]]);
  wallRail(g, [[x0 + 4, at(x0 + 4) - 30], [x1 - 4, at(x1 - 4) - 30]], r);
}

// The corner room's ledge: a slab of the same pale stone, its top seen, a moulded front, two carved consoles under it.
function ledge(g, r) {
  const { x0, x1, y } = LEDGE;
  for (const cx of [x0 + 26, x1 - 26]) {
    g.fillStyle = vfade(g, y + 8, y + 34, [[0, PALE[0]], [1, PALE[2]]]);
    g.beginPath();
    g.moveTo(cx - 8, y + 8);
    g.lineTo(cx + 8, y + 8);
    g.bezierCurveTo(cx + 8, y + 18, cx + 2, y + 20, cx + 3, y + 34);
    g.lineTo(cx - 3, y + 34);
    g.bezierCurveTo(cx - 2, y + 20, cx - 8, y + 18, cx - 8, y + 8);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1;
    g.stroke();
    g.fillStyle = 'rgba(205,216,236,.3)';
    g.fillRect(cx - 7.4, y + 9, 1, 10);
    g.fillStyle = vfade(g, y + 34, y + 56, [[0, 'rgba(6,6,10,.4)'], [1, 'rgba(6,6,10,0)']]);
    g.fillRect(cx - 6, y + 34, 12, 22);
  }
  g.fillStyle = vfade(g, y - 4.3, y + 4.3, [[0, '#bdb7a7'], [1, '#a59f8f']]);
  g.fillRect(x0, y - 4.3, x1 - x0, 8.6);
  g.fillStyle = vfade(g, y + 4.3, y + 11, [[0, PALE[0]], [0.5, PALE[1]], [1, PALE[2]]]);
  g.fillRect(x0 - 2, y + 4.3, x1 - x0 + 4, 6.7);
  g.fillStyle = '#e6edf6';
  g.fillRect(x0 - 2, y + 4.1, x1 - x0 + 4, 0.9);
  g.fillStyle = INK;
  g.fillRect(x0 - 2, y + 11, x1 - x0 + 4, 1);
  g.fillStyle = vfade(g, y + 12, y + 26, [[0, 'rgba(6,6,10,.45)'], [1, 'rgba(6,6,10,0)']]);
  g.fillRect(x0 + 4, y + 12, x1 - x0 - 8, 14);
  snowLedge(g, x0 + 4, x1 - 4, y - 1, r, 3, true);
}

// The landing on the fourth floor, and over it the stub of the flight that went on up, rusted through and bent: why the cradle.
function landing(g, r) {
  const { x0, x1, y } = LAND;
  grate(g, x0, x1, y, r);
  wallRail(g, [[x0 + 6, y - 30], [x1 - 6, y - 30]], r);
  const sx = x0 + 20;
  const top = [sx - 46, y - 52];
  g.fillStyle = '#262a31';
  pts(g, [[sx, y - 4], [top[0] + 6, top[1] - 2], [top[0] - 2, top[1] + 6], [sx - 4, y + 4]]);
  g.fill();
  line(g, INK, 1, [[sx, y - 4], [top[0] + 6, top[1] - 2]]);
  line(g, 'rgba(180,196,220,.5)', 0.7, [[sx, y - 4.6], [top[0] + 6, top[1] - 2.6]]);
  // The rail's bent end hanging off it, rust bleeding down the brick.
  line(g, INK, 2.6, [[top[0] + 4, top[1] - 26], [top[0] - 6, top[1] - 18], [top[0] - 10, top[1] - 4]]);
  line(g, '#4a3424', 1.4, [[top[0] + 4, top[1] - 26], [top[0] - 6, top[1] - 18], [top[0] - 10, top[1] - 4]]);
  for (let k = 0; k < 4; k++) {
    g.fillStyle = vfade(g, top[1], top[1] + 60, [[0, 'rgba(110,52,22,.35)'], [1, 'rgba(110,52,22,0)']]);
    g.fillRect(top[0] - 6 + k * 9 + r() * 4, top[1] + 4, 2.4, 50 + r() * 30);
  }
}

// The drop ladder, pulled up and chained to the catwalk out of reach.
function dropLadder(g, x, r) {
  void r;
  const y0 = CAT.y + 9;
  const y1 = CAT.y + 70;
  for (const dx of [-8, 8]) {
    line(g, INK, 3, [[x + dx, y0], [x + dx, y1]]);
    line(g, '#30363e', 1.6, [[x + dx, y0], [x + dx, y1]]);
  }
  for (let y = y0 + 8; y < y1; y += 9) {
    line(g, INK, 2.2, [[x - 8, y], [x + 8, y]]);
    line(g, '#3a4048', 1, [[x - 8, y], [x + 8, y]]);
  }
  for (let k = 0; k < 6; k++) ell(g, '#5a5e64', x + 12, y0 + 6 + k * 4, 1.3, 1.8);
}

// The galvanised extract duct up the wall from the kitchen to the roof: bands, brackets, a grey sheen, soot round its joints.
function duct(g, r) {
  const x = DUCT_X;
  const w = 26;
  g.fillStyle = 'rgba(4,5,10,.35)';
  g.fillRect(x + w / 2, PARAPET + 4, 8, -PARAPET - 30);
  g.fillStyle = hfade(g, x - w / 2, x + w / 2, [[0, '#4a5058'], [0.25, '#8e96a0'], [0.45, '#6a717a'], [1, '#2c3036']]);
  g.fillRect(x - w / 2, PARAPET + 4, w, -PARAPET - 34);
  g.strokeStyle = INK;
  g.lineWidth = 1.2;
  g.strokeRect(x - w / 2, PARAPET + 4, w, -PARAPET - 34);
  for (let y = -40; y > PARAPET + 10; y -= 38) {
    g.fillStyle = '#3a3f46';
    g.fillRect(x - w / 2 - 1.5, y, w + 3, 3.4);
    g.fillStyle = 'rgba(200,210,226,.4)';
    g.fillRect(x - w / 2 - 1.5, y, w + 3, 0.8);
    g.fillStyle = 'rgba(14,12,10,.35)';
    g.fillRect(x - w / 2, y + 3.4, w, 4 + r() * 4);
  }
  // Where it leaves the kitchen: a boxed elbow into the wall.
  ink(g, '#5a6068', () => g.rect(x - w / 2 - 4, -34, w + 8, 26), 1.2);
  g.fillStyle = 'rgba(200,210,226,.3)';
  g.fillRect(x - w / 2 - 4, -34, w + 8, 1);
}

// Below the yard's line past its end: the basement storey in the same stone, two small lit windows, then the rock under the hotel,
// grey and snow-ledged, into the mist.
function foundation(g, r) {
  const x0 = YARD_END - 10;
  ashlar(g, x0, 0, FACADE_W, 120, r, 17);
  for (const wx of [960, 1070]) {
    g.fillStyle = '#120e0c';
    g.fillRect(wx, 34, 34, 22);
    g.fillStyle = vfade(g, 36, 54, [[0, '#d89a50'], [1, '#a86a30']]);
    g.fillRect(wx + 3, 37, 28, 16);
    for (let k = 1; k < 4; k++) line(g, INK, 1.4, [[wx + k * 8.5, 35], [wx + k * 8.5, 55]]);
    g.fillStyle = PALE[1];
    g.fillRect(wx - 5, 56, 44, 4);
    snowLedge(g, wx - 5, wx + 39, 56, r, 2.5);
  }
  // The rock under it: one dark mass, cooler and darker than any floor and nothing lit on top (a lit shelf reads as a place to stand,
  // docs/2.5d.md), its top line wandering up into the stone's foot, gullies down it, fading into the mist.
  g.fillStyle = vfade(g, 70, 300, [[0, '#262a35'], [0.5, '#1c202a'], [1, 'rgba(24,28,40,0)']]);
  g.beginPath();
  g.moveTo(x0 - 30, 300);
  g.lineTo(x0 - 30, 128);
  for (let x = x0 - 30; x <= FACADE_W + 30; x += 14) g.lineTo(x, 104 + Math.sin(x * 0.045) * 7 + Math.sin(x * 0.13) * 3 + r() * 3);
  g.lineTo(FACADE_W + 30, 300);
  g.closePath();
  g.fill();
  for (let k = 0; k < 14; k++) {
    const cx = x0 + r() * (FACADE_W - x0 + 20);
    const cy = 120 + r() * 110;
    g.fillStyle = 'rgba(8,10,16,.35)';
    g.beginPath();
    g.moveTo(cx, cy);
    g.quadraticCurveTo(cx + 4 + r() * 6, cy + 20, cx + 2 + r() * 8, cy + 40 + r() * 30);
    g.lineTo(cx - 3, cy + 30);
    g.closePath();
    g.fill();
  }
  // The yard's end stands in front of it: its shade thrown along the wall, fading out, never cut.
  g.fillStyle = hfade(g, x0, x0 + 110, [[0, 'rgba(6,7,12,.7)'], [1, 'rgba(6,7,12,0)']]);
  g.fillRect(x0, -4, 110, 128);
  // A drain out of the wall with its frozen spill, the duct's foot, soot over each window: what's built into a wall breaks its courses.
  ink(g, '#2a2e34', () => g.roundRect(1010, 70, 22, 10, 3), 1);
  fillPts(g, 'rgba(200,220,245,.6)', [[1014, 80], [1028, 80], [1034, 112], [1008, 112]]);
  for (let k = 0; k < 5; k++) fillPts(g, 'rgba(205,222,245,.8)', [[1013 + k * 4, 80], [1015 + k * 4, 80], [1014 + k * 4, 88 + (k % 3) * 5]]);
  for (const wx of [960, 1070]) {
    g.fillStyle = vfade(g, 4, 34, [[0, 'rgba(10,9,8,0)'], [1, 'rgba(10,9,8,.35)']]);
    g.fillRect(wx - 4, 4, 42, 30);
  }
  // The stone storey sinks into the dark: its foot shaded, so it meets the rock with no line.
  g.fillStyle = vfade(g, 60, 124, [[0, 'rgba(10,12,18,0)'], [1, 'rgba(10,12,18,.75)']]);
  g.fillRect(x0, 60, FACADE_W - x0, 64);
}

// The whole back, its corner (where he climbs) at 0, the ground at 0. roof: the roof's things over the parapet (the films see them).
// hole: the hoist housing blown open. Painted in road units.
export function paintBack(g, { roof = true, hole = false } = {}) {
  const r = seeded(8301);
  const S2 = -STOREY;
  // The ground floor in rusticated stone up to the first course, brick from there to the War Room's storey.
  if (YARD_END < FACADE_W) foundation(g, r);
  ashlar(g, 0, S2, FACADE_W, 0, r);
  // Brick right up under the cornice.
  sootBrick(g, 0, ROOF, FACADE_W, S2, r);
  // The corners: quoins of dressed stone up both edges, the side of the wall in shadow past the left one.
  // The side past the left corner (it faces the screen's middle as you come up the yard): the quoins carried round it, every course
  // stone on this face too, in the side's shade, the brick past them going back into the dark.
  for (let y = S2, k = 0; y > ROOF - 10; y -= 20, k++) {
    g.fillStyle = vfade(g, y - 20, y, [[0, '#4a4740'], [1, '#3a3832']]);
    g.fillRect(-16, y - 20, 16, 20);
    g.fillStyle = 'rgba(10,9,8,.6)';
    g.fillRect(-16, y - 1.2, 16, 1.2);
    g.fillStyle = 'rgba(205,216,236,.1)';
    g.fillRect(-16, y - 20, 16, 0.8);
  }
  g.fillStyle = hfade(g, -16, 0, [[0, 'rgba(6,7,12,.55)'], [1, 'rgba(6,7,12,.15)']]);
  g.fillRect(-16, ROOF - 10, 16, -ROOF + 10);
  ashlar(g, -16, S2, 0, 0, r, 31);
  g.fillStyle = 'rgba(6,7,12,.5)';
  g.fillRect(-16, S2, 16, -S2);
  for (const [cx, dir] of [[0, 1], [FACADE_W, -1]]) {
    for (let y = S2, k = 0; y > ROOF + 4; y -= 20, k++) {
      const w = k % 2 ? 18 : 28;
      const x = dir > 0 ? cx : cx - w;
      g.fillStyle = vfade(g, y - 20, y, [[0, PALE[0]], [1, PALE[1]]]);
      g.fillRect(x, y - 20, w, 20);
      g.fillStyle = 'rgba(20,18,14,.5)';
      g.fillRect(x, y - 1.2, w, 1.2);
      g.fillRect(dir > 0 ? x + w - 1 : x, y - 20, 1, 20);
      g.fillStyle = 'rgba(205,216,236,.25)';
      g.fillRect(x, y - 20, w, 0.9);
    }
  }
  // Courses at every floor; the plinth along the ground.
  for (let s = 2; s <= FLOORS; s++) course(g, -STOREY * (s - 1) - 4, r, s === 2 ? 11 : 8);
  g.fillStyle = vfade(g, -30, 0, [[0, '#57534a'], [1, '#3e3b35']]);
  g.fillRect(-4, -30, FACADE_W + 8, 30);
  g.fillStyle = 'rgba(205,216,236,.3)';
  g.fillRect(-4, -30, FACADE_W + 8, 1);
  // Windows; the top storey is the War Room's.
  for (let s = 2; s <= FLOORS; s++) {
    for (let b = 0; b < BAYS.length; b++) {
      if (s === FLOORS) stoneWin(g, winAt(s, b), r, 'war', b);
      else if (s === LIT.storey && b === LIT.bay) stoneWin(g, winAt(s, b), r, 'room');
      else stoneWin(g, winAt(s, b), r, isWarm(s, b) ? 'warm' : 'dark');
    }
  }
  // Ground floor: the kitchen door (the old back door), a vent high up, the fire bell, cable runs.
  ink(g, '#1e2024', () => g.rect(330, -96, 60, 20), 1.2);
  for (let k = 0; k < 6; k++) line(g, '#4a4e56', 1.4, [[334 + k * 10, -94], [334 + k * 10, -78]]);
  backDoor(g, r);
  ink(g, '#b8261c', () => g.arc(250, -STOREY - 30, 8, 0, TAU), 1.4);
  ink(g, '#e0c060', () => g.arc(250, -STOREY - 30, 2.6, 0, TAU), 0.8);
  line(g, '#15171a', 1.6, [[0, -STOREY + 16], [FACADE_W, -STOREY + 20]]);
  downpipe(g, 46, ROOF + 2, r);
  duct(g, r);
  // The iron: the catwalk with its wall rail and the pulled-up ladder, the stair, the landing; the stone ledge by the corner room.
  wallRail(g, [[CAT.x0 + 6, CAT.y - 30], [CAT.x1 - 6, CAT.y - 30]], r);
  grate(g, CAT.x0, CAT.x1, CAT.y, r);
  dropLadder(g, CAT.x0 + 26, r);
  stair(g, r);
  landing(g, r);
  ledge(g, r);
  if (roof) paintRoof(g, r, hole);
  cornice(g, r);
  // At the base: the skip, the drums, a snowbank along the wall, the contact shadow.
  skip(g, 520, r);
  drums(g, 690, r);
  g.fillStyle = vfade(g, -40, 0, [[0, 'rgba(6,8,14,0)'], [1, 'rgba(6,8,14,.45)']]);
  g.fillRect(-10, -40, Math.min(FACADE_W, YARD_END) + 20, 40);
  g.fillStyle = '#e6edf8';
  g.beginPath();
  g.moveTo(-20, 1);
  for (let x = -20; x <= YARD_END; x += 12) g.lineTo(x, -4 - Math.abs(Math.sin(x * 0.013)) * 9 - r() * 2);
  g.lineTo(YARD_END, 1);
  g.closePath();
  g.fill();
  // Cool moonlight from the upper left over the whole wall, deeper night to the right and low down; one sheet each, faded at the ends.
  g.fillStyle = hfade(g, 0, FACADE_W, [[0, 'rgba(120,150,200,.08)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(4,6,14,.3)']]);
  g.fillRect(-16, PARAPET - 8, FACADE_W + 16, -PARAPET + 8);
  g.fillStyle = vfade(g, PARAPET, 0, [[0, 'rgba(4,6,14,0)'], [0.7, 'rgba(4,6,14,.12)'], [1, 'rgba(4,6,14,.3)']]);
  g.fillRect(-16, PARAPET, FACADE_W + 16, -PARAPET);
  const pool = g.createRadialGradient(LAMP.x, LAMP.y + 20, 4, LAMP.x, LAMP.y + 40, 130);
  pool.addColorStop(0, 'rgba(255,196,120,.28)');
  pool.addColorStop(1, 'rgba(255,196,120,0)');
  g.fillStyle = pool;
  g.fillRect(LAMP.x - 140, LAMP.y - 90, 280, 220);
  nightGrade(g, roof, hole);
}
function cornice(g, r) {
  // The cornice: a frieze, a row of dentils, the corona with its drip, the parapet's coping, snow over all of it, icicles.
  g.fillStyle = vfade(g, ROOF - 10, ROOF, [[0, PALE[2]], [1, '#5e594d']]);
  g.fillRect(-8, ROOF - 10, FACADE_W + 16, 10);
  for (let x = -6; x < FACADE_W + 6; x += 9) {
    g.fillStyle = PALE[1];
    g.fillRect(x, ROOF - 9, 5, 6);
    g.fillStyle = 'rgba(20,18,14,.55)';
    g.fillRect(x + 5, ROOF - 9, 4, 6);
  }
  g.fillStyle = vfade(g, PARAPET, ROOF - 10, [[0, '#c0baa9'], [0.2, PALE[0]], [1, PALE[2]]]);
  g.fillRect(-8, PARAPET, FACADE_W + 16, ROOF - 10 - PARAPET);
  g.fillStyle = 'rgba(205,216,236,.5)';
  g.fillRect(-8, PARAPET, FACADE_W + 16, 1);
  g.fillStyle = INK;
  g.fillRect(-8, ROOF - 10.6, FACADE_W + 16, 1);
  // Its ends turn the corner: each return in the side's shade, the left one longer (that side shows), rounding into the wall below.
  for (const [ex, dir, len] of [[-8, -1, 10], [FACADE_W + 8, 1, 2]]) {
    g.fillStyle = vfade(g, PARAPET, ROOF, [[0, '#6a665c'], [1, '#3e3b35']]);
    pts(g, [[ex, PARAPET], [ex + dir * len, PARAPET + 2], [ex + dir * len, ROOF - 4], [ex - dir * 6, ROOF + 6], [ex, ROOF]]);
    g.fill();
  }
  g.fillStyle = vfade(g, ROOF, ROOF + 12, [[0, 'rgba(6,6,10,.5)'], [1, 'rgba(6,6,10,0)']]);
  g.fillRect(-8, ROOF, FACADE_W + 16, 12);
  // The snow on the coping stops short of its ends and rounds off over them (square ends read as a slab sticking out).
  snowLedge(g, -2, FACADE_W + 2, PARAPET, r, 6);
  for (const ex of [-4, FACADE_W + 4]) ell(g, '#dfe7f3', ex, PARAPET - 2.6, 5, 3.4);
}
// Nov 18 (Adrian: Areas 2 and 3's lighting outside too): the night laid over everything painted here (`source-atop`, so never the sky),
// deeper low down and to the right; the lit windows, the War Room's glass and the skylight cut out of it so they keep their glow; then a
// warm pool round every light. The road multiplies its light map over this too (snow.js `drawSnowLight`). Numbers mine.
function nightGrade(g, roof, hole) {
  const top = PARAPET - 280;
  const box = [-40, top, FACADE_W + 80, 30 - top];
  const lit = [winAt(LIT.storey, LIT.bay), ...WARM.map(([ws, wb]) => winAt(ws, wb)), ...BAYS.map((_, b) => winAt(FLOORS, b))];
  g.save();
  g.beginPath();
  g.rect(...box);
  for (const w of lit) g.rect(w.x, w.y, w.w, w.h);
  // Cut on the glass's own edges (Nov 18, Adrian: a box round the lantern left a hard line).
  if (roof && !hole) {
    const { foot, ridge, inset } = LANTERN;
    const x0 = HOLE.x;
    const x1 = HOLE.x + HOLE.w;
    g.moveTo(x0, foot);
    g.lineTo(x1, foot);
    g.lineTo(x1 - inset, ridge);
    g.lineTo(x0 + inset, ridge);
    g.closePath();
  }
  if (roof) g.rect(SKY.x + 12, ON - 16, SKY.w - 24, 16);
  g.clip('evenodd');
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = vfade(g, top, 0, [[0, 'rgba(10,14,34,.42)'], [0.45, 'rgba(10,14,34,.42)'], [1, 'rgba(6,9,24,.5)']]);
  g.fillRect(...box);
  g.fillStyle = hfade(g, 0, FACADE_W, [[0, 'rgba(6,9,24,0)'], [1, 'rgba(6,9,24,.22)']]);
  g.fillRect(...box);
  g.restore();
  g.save();
  g.globalCompositeOperation = 'source-atop';
  const pool = (x, y, rad, a) => {
    const f = g.createRadialGradient(x, y, 0, x, y, rad);
    f.addColorStop(0, `rgba(255,192,120,${a})`);
    f.addColorStop(0.5, `rgba(255,180,110,${a * 0.4})`);
    f.addColorStop(1, 'rgba(255,180,110,0)');
    g.fillStyle = f;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  };
  pool(LAMP.x, LAMP.y + 24, 160, 0.3);
  for (const w of lit) pool(w.x + w.w / 2, w.y + w.h * 0.7, 80, 0.22);
  if (roof) {
    if (!hole) pool(HOLE.x + HOLE.w / 2, ON - 8, 120, 0.28);
    pool(SKY.x + SKY.w / 2, ON - 6, 90, 0.22);
    pool(MOTOR.x + 21, ON - 45, 60, 0.3);
    if (!signDown) pool(NEON.x + NEON.w / 2, NEON.y, NEON.w * 0.55, 0.16);
  }
  g.restore();
}
// What's on the roof, behind the parapet. The deck is drawn as a shallow band going back (DECK_D deep); things stand at its middle (`ON`).
// Nov 16 (Adrian picked "the working roof" from three, and the climb's roof is now played on): the hotel's machinery up top. From the
// corner he climbs: the War Room's glass lantern (what he blows), the lift's motor house with its sheave wheel, two steam cowls, the water
// tank, a tarped stack of crates, the GRAND HOTEL neon on its frame with a skylight under it, a radio mast with a red light, the chimney,
// an extractor (the corner crown finials removed, Adrian, Nov 16). Things you can stand on are in `ROOF_TOPS`. Every piece, place and colour
// mine, unconfirmed.
export const DECK_D = 30;
export const ON = PARAPET - 14;
// Nov 30 (Adrian: the door too small for a man): 120 x 76, its door 30 x 64 (the Sniper stands ~58).
export const MOTOR = { x: 222, w: 120, h: 76 };
const COWLS = [[372, 34], [398, 48]];
export const CRATES = { x: 430, w: 46, h: 30 };
// No mast now (Nov 27): the aircraft light sits on the sign's frame, top right.
export const MAST = { x: 1012, h: 156 };
export const BOX = { x: 1074, w: 74, h: 32 };
const SKY = { x: 690, w: 100 };
// [x0, x1, top] from the corner, the yard's line at 0: the tops of things you can jump onto.
export const ROOF_TOPS = [[MOTOR.x + 2, MOTOR.x + MOTOR.w - 2, ON - MOTOR.h - 6], [CRATES.x, CRATES.x + CRATES.w, ON - CRATES.h - 2], [BOX.x, BOX.x + BOX.w, ON - BOX.h - 3]];
// The lantern's glass, front face: its foot, its ridge, how far the ridge is set in from each end.
export const LANTERN = { foot: ON - 1, ridge: ON - 34, inset: 14 };
function deckBand(g, r) {
  const top = PARAPET;
  pts(g, [[-2, top], [FACADE_W + 2, top], [FACADE_W - 16, top - DECK_D], [16, top - DECK_D]]);
  g.fillStyle = vfade(g, top - DECK_D, top, [[0, '#8fa2c0'], [0.55, '#bccbe0'], [1, '#d9e3f0']]);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.2;
  g.stroke();
  // Dec 11 (Adrian: floating snow off the roof's left end): the marks stay on the deck, inside its slanted ends.
  g.save();
  g.clip();
  // Nov 30 (rate: the seams ran the whole roof as ruled lines): the snow's wind ripples instead, short soft crescents, each lit on its
  // crest and blue in its lee, smaller toward the back; a few scoured patches where the tar shows through, long and faint.
  for (let k = 0; k < 140; k++) {
    const d = r();
    const x = 20 + r() * (FACADE_W - 40);
    const y = top - 3 - d * (DECK_D - 6);
    const len = (10 + r() * 22) * (1 - d * 0.45);
    g.strokeStyle = 'rgba(110,130,170,.32)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(x - len / 2, y + 0.6);
    g.quadraticCurveTo(x, y - 1.6, x + len / 2, y + 0.6);
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.55)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(x - len / 2, y - 0.4);
    g.quadraticCurveTo(x, y - 2.6, x + len / 2, y - 0.4);
    g.stroke();
  }
  for (let k = 0; k < 14; k++) {
    const x = 40 + r() * (FACADE_W - 80);
    const y = top - 6 - r() * (DECK_D - 12);
    ell(g, 'rgba(40,46,60,.22)', x, y, 10 + r() * 18, 0.9 + r() * 0.8);
    ell(g, 'rgba(255,255,255,.35)', x - 2, y - 1.4, 8 + r() * 10, 0.5);
  }
  for (let x = 10; x < FACADE_W; x += 22 + r() * 30) ell(g, 'rgba(255,255,255,.5)', x, top - 6 - r() * 18, 8 + r() * 14, 0.9);
  for (let x = 10; x < FACADE_W; x += 60 + r() * 40) ell(g, 'rgba(255,255,255,.6)', x, top - 3, 14 + r() * 20, 1.4);
  g.restore();
}
// A drift banked against the foot of something standing on the deck.
function drift(g, x0, x1, r) {
  const peak = ON - 7 - r() * 3;
  const path = () => {
    g.beginPath();
    g.moveTo(x0 - 10, ON + 1.5);
    g.quadraticCurveTo(x0 - 3, peak, x0 + (x1 - x0) * 0.3, ON - 4);
    g.quadraticCurveTo(x0 + (x1 - x0) * 0.7, ON - 1.5, x1 + 8, ON + 1.5);
    g.closePath();
  };
  path();
  g.fillStyle = vfade(g, peak, ON + 1.5, [[0, '#f4f7fc'], [0.55, '#dfe7f3'], [1, '#c3d0e4']]);
  g.fill();
  // The hollow where the wind scoured it from the wall: a blue shade along the foot of what it's banked against.
  g.save();
  path();
  g.clip();
  g.fillStyle = hfade(g, x0 - 10, x0 + (x1 - x0) * 0.3, [[0, 'rgba(120,145,190,0)'], [0.4, 'rgba(120,145,190,.26)'], [1, 'rgba(120,145,190,0)']]);
  g.fillRect(x0 - 10, peak, (x1 - x0) * 0.3 + 10, ON - peak + 2);
  g.restore();
  // Only the crest catches a line: white along the top, nothing along the foot.
  g.strokeStyle = 'rgba(255,255,255,.9)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(x0 - 6, ON - 1);
  g.quadraticCurveTo(x0 - 3, peak, x0 + (x1 - x0) * 0.3, ON - 4);
  g.stroke();
}
// The War Room's glass roof, what he blows: a hipped lantern of wired glass in steel bars on a lead-capped curb, the room's warm light
// under it, snow on the ridge and on each bar's foot, a moon streak, a small gold crown on the ridge.
function lantern(g, r) {
  const x0 = HOLE.x;
  const x1 = HOLE.x + HOLE.w;
  const { foot, ridge, inset } = LANTERN;
  // The warm light it throws on the snow round it.
  // Squashed to 70 high so it's gone before the rect's top (a round 120 left a hard line there; Adrian, Nov 16).
  const sy = 70 / 120;
  g.save();
  g.translate((x0 + x1) / 2, foot);
  g.scale(1, sy);
  const pool = g.createRadialGradient(0, 0, 4, 0, 0, 120);
  pool.addColorStop(0, 'rgba(255,196,120,.32)');
  pool.addColorStop(1, 'rgba(255,196,120,0)');
  g.fillStyle = pool;
  g.fillRect(-HOLE.w / 2 - 120, -120, HOLE.w + 240, 120 + 20 / sy);
  g.restore();
  ink(g, '#3a3e46', () => g.rect(x0 - 6, foot, HOLE.w + 12, 8), 1.3);
  g.fillStyle = 'rgba(180,190,210,.3)';
  g.fillRect(x0 - 5, foot + 0.6, HOLE.w + 10, 1.2);
  const face = [[x0, foot], [x1, foot], [x1 - inset, ridge], [x0 + inset, ridge]];
  pts(g, face);
  g.fillStyle = vfade(g, ridge, foot, [[0, '#f6cf86'], [0.55, '#e9a658'], [1, '#c77a38']]);
  g.fill();
  g.save();
  pts(g, face);
  g.clip();
  // Wire in the glass, the room's ceiling lamps showing through as two soft blobs, the moon's streak.
  g.strokeStyle = 'rgba(120,70,30,.18)';
  g.lineWidth = 0.5;
  for (let x = x0 - 40; x < x1 + 40; x += 4) line(g, 'rgba(120,70,30,.18)', 0.5, [[x, foot], [x + 30, ridge]]);
  for (let x = x0 - 40; x < x1 + 40; x += 4) line(g, 'rgba(120,70,30,.14)', 0.5, [[x, foot], [x - 30, ridge]]);
  ell(g, 'rgba(255,240,200,.55)', x0 + HOLE.w * 0.3, foot - 12, 9, 5);
  ell(g, 'rgba(255,240,200,.45)', x0 + HOLE.w * 0.72, foot - 14, 8, 4);
  fillPts(g, 'rgba(225,235,255,.32)', [[x0 + 18, foot], [x0 + 26, foot], [x0 + 46, ridge], [x0 + 40, ridge]]);
  g.restore();
  // Steel glazing bars from the curb to the ridge, a transom across.
  for (let k = 0; k <= 6; k++) {
    const u = k / 6;
    const a = [x0 + HOLE.w * u, foot];
    const b = [x0 + inset + (HOLE.w - inset * 2) * u, ridge];
    line(g, INK, 2.4, [a, b]);
    line(g, '#4a505a', 1.2, [a, b]);
    // Snow caught on each bar's foot.
    ell(g, '#eef3fa', a[0], foot - 1.5, 3.2, 1.6);
  }
  const mid = (foot + ridge) / 2;
  line(g, INK, 2.2, [[x0 + inset / 2, mid], [x1 - inset / 2, mid]]);
  line(g, '#4a505a', 1, [[x0 + inset / 2, mid], [x1 - inset / 2, mid]]);
  pts(g, face);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The ridge: lead roll, snow on it, the crown.
  ink(g, '#3a3e46', () => g.rect(x0 + inset - 3, ridge - 3, HOLE.w - inset * 2 + 6, 4), 1);
  snowLedge(g, x0 + inset - 2, x1 - inset + 2, ridge - 3, r, 3, false);
  const cx = (x0 + x1) / 2;
  const cy = ridge - 8;
  ink(g, '#c9a24a', () => {
    g.moveTo(cx - 6, cy + 2);
    g.lineTo(cx - 6, cy - 4);
    g.lineTo(cx - 3, cy - 1);
    g.lineTo(cx, cy - 7);
    g.lineTo(cx + 3, cy - 1);
    g.lineTo(cx + 6, cy - 4);
    g.lineTo(cx + 6, cy + 2);
    g.closePath();
  }, 0.9);
  g.fillStyle = 'rgba(255,240,190,.6)';
  g.fillRect(cx - 5, cy, 10, 0.9);
}
// The lift's motor house: a brick hut with a concrete cap, a steel door with a caged lamp over it, a louvred vent; on its roof the sheave
// wheel in its frame (the spokes turn live) and the cables going down through a slot.
export const WHEEL = { x: MOTOR.x + 80, y: ON - MOTOR.h - 26, r: 17 };
function motorHouse(g, r) {
  const { x, w, h } = MOTOR;
  const top = ON - h;
  // Nov 30 (Adrian: unfinished bricks, a door too small, bad drawing; /rate): a block in 2.5D. Its right side carried round the corner
  // toward the roof's middle (brick in the side's shade), its cap's top seen from above under a mound of snow, a concrete plinth, the
  // corners rounded by the light instead of a ruled edge.
  const DX = 7;
  const DY = 11;
  // The side face: the front's brick carried round the corner (Nov 30, Adrian: it looked flat, not 3D): its courses run back and up with
  // the top's slant and the bricks foreshortened, the same courses as the front's so they meet at the corner; in shade, darker going back.
  const SIDE = [[x + w, ON], [x + w, top], [x + w + DX, top - DY], [x + w + DX, ON - DY]];
  const DEEP = 30;
  g.save();
  pts(g, SIDE);
  g.clip();
  g.transform(DX / DEEP, -DY / DEEP, 0, 1, x + w, 0);
  brick(g, 0, top, DEEP, ON, r, 0.35);
  g.restore();
  pts(g, SIDE);
  g.fillStyle = hfade(g, x + w, x + w + DX, [[0, 'rgba(6,8,18,.4)'], [1, 'rgba(6,8,18,.62)']]);
  g.fill();
  // The front, brick, lit from the moon's side, darker toward the turn of the corner.
  brick(g, x, top, x + w, ON, r, 0.8);
  g.fillStyle = hfade(g, x, x + w, [[0, 'rgba(150,170,215,.16)'], [0.08, 'rgba(150,170,215,.04)'], [0.6, 'rgba(0,0,0,0)'], [0.94, 'rgba(4,6,14,.28)'], [1, 'rgba(4,6,14,.45)']]);
  g.fillRect(x, top, w, h);
  // Soot and frost: darker up under the cap, a frosted band low down.
  g.fillStyle = vfade(g, top, top + 18, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x, top, w, 18);
  g.fillStyle = vfade(g, ON - 20, ON, [[0, 'rgba(200,214,240,0)'], [1, 'rgba(200,214,240,.16)']]);
  g.fillRect(x, ON - 20, w, 20);
  // The outline only where it meets the night (left and top); the corner turns in light, not a line.
  line(g, INK, 1.4, [[x, ON], [x, top]]);
  line(g, INK, 1.2, [[x + w + DX, top - DY], [x + w + DX, ON - DY]]);
  // The plinth: a course of concrete along the foot, its top lit.
  // Round 2 (rate: a dark band along the foot): light concrete, dusted with snow, half buried.
  g.fillStyle = '#6e737c';
  g.fillRect(x - 1, ON - 7, w + 2, 7);
  g.fillStyle = 'rgba(200,214,236,.4)';
  g.fillRect(x - 1, ON - 7, w + 2, 0.9);
  for (let px = x + 2; px < x + w; px += 9 + r() * 10) ell(g, 'rgba(238,243,250,.8)', px, ON - 6.4, 3 + r() * 4, 0.8);
  // The door: a steel leaf in an angle-iron frame, a step up to it, rivets, a push bar, a grille low down, the number plate.
  const dx = x + 16;
  const dw = 30;
  const dh = 64;
  const dt = ON - 4 - dh;
  ink(g, '#1c1f24', () => g.rect(dx - 3, dt - 3, dw + 6, dh + 3), 1.2);
  g.fillStyle = 'rgba(200,214,236,.25)';
  g.fillRect(dx - 3, dt - 3, dw + 6, 0.9);
  g.fillStyle = vfade(g, dt, ON - 4, [[0, '#33433c'], [0.5, '#2c3a34'], [1, '#24302b']]);
  g.fillRect(dx, dt, dw, dh);
  g.fillStyle = hfade(g, dx, dx + dw, [[0, 'rgba(190,214,204,.14)'], [0.3, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.3)']]);
  g.fillRect(dx, dt, dw, dh);
  // Two pressed panels, each a lit top-left and a dark bottom-right.
  for (const [py, ph] of [[dt + 5, 24], [dt + 34, 24]]) {
    g.fillStyle = 'rgba(0,0,0,.28)';
    g.fillRect(dx + 4, py, dw - 8, ph);
    g.fillStyle = 'rgba(190,214,204,.14)';
    g.fillRect(dx + 4, py, dw - 8, 0.9);
    g.fillRect(dx + 4, py, 0.9, ph);
    g.fillStyle = '#2e3c36';
    g.fillRect(dx + 5.4, py + 1.4, dw - 10.8, ph - 2.8);
  }
  for (let k = 0; k < 6; k++) for (const ex of [dx + 2, dx + dw - 2]) ell(g, '#64746c', ex, dt + 4 + k * 11.5, 0.8, 0.8);
  // The hinges on the left, the push bar and the lock on the right.
  for (const hy of [dt + 8, dt + dh - 12]) ink(g, '#1a1d22', () => g.rect(dx - 2, hy, 4, 5), 0.6);
  ink(g, '#8a8070', () => g.roundRect(dx + dw - 6, dt + 30, 3, 12, 1.2), 0.6);
  g.fillStyle = 'rgba(255,240,210,.35)';
  g.fillRect(dx + dw - 5.6, dt + 30.6, 0.8, 10.6);
  ell(g, '#1a1a1e', dx + dw - 4.5, dt + 46, 0.9, 1.3);
  for (let k = 0; k < 4; k++) line(g, '#141619', 1, [[dx + 7, dt + dh - 9 + k * 1.8], [dx + dw - 7, dt + dh - 9 + k * 1.8]]);
  ink(g, '#14161a', () => g.rect(dx + dw / 2 - 5, dt + 1.6, 10, 3), 0.4);
  g.fillStyle = '#c9a24a';
  g.fillRect(dx + dw / 2 - 1, dt + 2.3, 2, 1.6);
  // The step: a concrete block with its top seen, snow on its end.
  fillPts(g, '#585c64', [[dx - 4, ON], [dx + dw + 4, ON], [dx + dw + 4, ON - 4], [dx - 4, ON - 4]]);
  fillPts(g, '#70757e', [[dx - 4, ON - 4], [dx + dw + 4, ON - 4], [dx + dw + 6, ON - 7], [dx - 2, ON - 7]]);
  ell(g, '#eef3fa', dx + dw + 2, ON - 5, 5, 1.6);
  // Snow on the lintel and the lamp's cage over the door, its pool on the brick.
  snowLedge(g, dx - 3, dx + dw + 3, dt - 3, r, 2.2, true);
  g.save();
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,206,140', dx + dw / 2, dt - 4, 34, 0.22, 26);
  glow(g, '255,206,140', dx + dw / 2, ON - 6, 30, 0.12, 6);
  g.restore();
  ink(g, '#2a2e34', () => g.rect(dx + dw / 2 - 4, dt - 13, 8, 4), 0.8);
  ink(g, '#ffd890', () => g.arc(dx + dw / 2, dt - 9, 3.4, 0, Math.PI), 0.7);
  for (const k of [-2, 0, 2]) line(g, '#2a2e34', 0.6, [[dx + dw / 2 + k, dt - 9], [dx + dw / 2 + k * 1.3, dt - 6]]);
  // The louvred vent, in a steel frame, a bird's nest of snow on its sill.
  const vx = x + 72;
  const vy = ON - 52;
  ink(g, '#2e3238', () => g.rect(vx, vy, 34, 24), 1.1);
  for (let k = 0; k < 6; k++) {
    line(g, '#15171a', 1.8, [[vx + 2, vy + 3 + k * 3.8], [vx + 32, vy + 3 + k * 3.8]]);
    line(g, 'rgba(190,200,220,.22)', 0.5, [[vx + 2, vy + 1.6 + k * 3.8], [vx + 32, vy + 1.6 + k * 3.8]]);
  }
  snowLedge(g, vx - 1, vx + 35, vy + 24, r, 2, true);
  // The cap: a concrete slab overhanging, its front lit, its top seen from above under a mound of snow; its side round the corner.
  capSlab(g, x - 4, x + w + 4, top - 6, top, '#6a6f78', 8411);
  fillPts(g, '#4e525a', [[x + w + 4, top], [x + w + 4, top - 6], [x + w + 4 + DX, top - 6 - DY], [x + w + 4 + DX, top - DY]]);
  // The snow on top, lying back over the cap seen from above, pillowed over its front.
  snowLedge(g, x - 4, x + w + 4, top - 6, r, 4, true, DX, DY);
  // The sheave's frame and wheel on the cap, the cables down a slot.
  const { x: wx, y: wy, r: wr } = WHEEL;
  const ft = top - 6 - DY * 0.5;
  for (const lx of [wx - 14, wx + 14]) line(g, INK, 3, [[lx, ft], [wx, wy]]);
  for (const lx of [wx - 14, wx + 14]) line(g, '#3a3e46', 1.6, [[lx, ft], [wx, wy]]);
  ink(g, '#1a1c20', () => g.rect(wx - 3, ft - 2, 10, 3), 0.8);
  for (const dd of [-1, 2, 5]) line(g, '#8a8a84', 0.8, [[wx + wr - 1, wy], [wx + dd, ft - 1]]);
  g.strokeStyle = INK;
  g.lineWidth = 4.6;
  g.beginPath();
  g.arc(wx, wy, wr, 0, TAU);
  g.stroke();
  g.strokeStyle = '#5a5248';
  g.lineWidth = 2.6;
  g.stroke();
  g.strokeStyle = 'rgba(220,200,160,.35)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.arc(wx, wy, wr + 0.8, Math.PI * 1.1, Math.PI * 1.6);
  g.stroke();
  drift(g, x - 8, x + w + DX + 16, r);
  // The rest of the foot banked low along the front, so no line runs under it.
  g.beginPath();
  const b0 = x + 4;
  const b1 = x + w + DX + 16;
  g.moveTo(b0, ON + 1.5);
  // Rising from nothing at both ends (round 2: it started on a step).
  for (let px = b0; px <= b1; px += 4) {
    const fade = Math.min(1, (px - b0) / 30, (b1 - px) / 30);
    g.lineTo(px, ON + 1.5 - fade * (3.9 + Math.sin(px * 0.21) * 1.2));
  }
  g.lineTo(b1, ON + 1.5);
  g.closePath();
  g.fillStyle = '#dfe7f3';
  g.fill();
}
// Two steam cowls: pipes up out of the deck, mushroom caps, frost on them (the steam is live).
// Nov 30 (Adrian: flat boxes; /rate): round pipes now, lit down the moon's side and dark round the far side, collars bent round them,
// a flange ring on the deck, a domed cap over a dark vent gap, snow mounded on the dome.
function cowls(g, r) {
  const R = 4;
  for (const [x, h] of COWLS) {
    const t = ON - h;
    ell(g, '#24272d', x, ON - 0.4, R + 3.2, 1.9);
    ell(g, '#464b54', x, ON - 1.1, R + 2.6, 1.4);
    g.fillStyle = hfade(g, x - R, x + R, [[0, '#3c4149'], [0.25, '#6c727c'], [0.55, '#474c55'], [1, '#202329']]);
    g.fillRect(x - R, t, R * 2, h - 1);
    line(g, 'rgba(10,10,14,.75)', 0.7, [[x - R, t], [x - R, ON - 1.2]]);
    line(g, 'rgba(10,10,14,.75)', 0.7, [[x + R, t], [x + R, ON - 1.2]]);
    for (const y of [ON - h * 0.4, ON - h * 0.8]) {
      g.beginPath();
      g.moveTo(x - R - 1, y);
      g.ellipse(x, y, R + 1, 1, 0, Math.PI, 0, true);
      g.lineTo(x + R + 1, y + 2.4);
      g.ellipse(x, y + 2.4, R + 1, 1, 0, 0, Math.PI);
      g.closePath();
      g.fillStyle = hfade(g, x - R - 1, x + R + 1, [[0, '#30343b'], [0.3, '#5c626c'], [1, '#1b1e23']]);
      g.fill();
      g.strokeStyle = 'rgba(10,10,14,.6)';
      g.lineWidth = 0.5;
      g.stroke();
    }
    // The vent gap under the cap, then the dome and its brim.
    g.fillStyle = '#101216';
    g.fillRect(x - R - 0.5, t - 3.2, R * 2 + 1, 3.4);
    g.beginPath();
    g.moveTo(x - 10, t - 3);
    g.ellipse(x, t - 3, 10, 5, 0, Math.PI, 0);
    g.ellipse(x, t - 3, 10, 1.6, 0, 0, Math.PI);
    g.closePath();
    g.fillStyle = hfade(g, x - 10, x + 10, [[0, '#4a4f58'], [0.3, '#6a707a'], [0.7, '#3a3e46'], [1, '#24272d']]);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.9;
    g.stroke();
    // Snow mounded on the dome, off to the lee a little.
    g.beginPath();
    g.moveTo(x - 8.4, t - 5.2);
    g.quadraticCurveTo(x - 6, t - 10.6, x + 0.6, t - 10.4);
    g.quadraticCurveTo(x + 6.4, t - 10, x + 8, t - 5.6);
    g.quadraticCurveTo(x + 1, t - 4.2, x - 8.4, t - 5.2);
    g.closePath();
    g.fillStyle = vfade(g, t - 10.6, t - 4.4, [[0, '#f5f8fc'], [0.7, '#dbe4f1'], [1, '#a9bcd6']]);
    g.fill();
    g.strokeStyle = 'rgba(60,80,120,.4)';
    g.lineWidth = 0.5;
    g.stroke();
    drift(g, x - 6, x + 6, r);
  }
}
// A timber crate in 2.5D (Nov 30, Adrian: flat boxes; /rate): planks across its front each their own tone with a lit top edge, a frame
// board round it and a brace corner to corner, nails; its top's boards running back; its side the front's planks carried round the corner
// in shade. y: its foot.
function crateBox(g, x, y, w, h, DX, DY, q) {
  const t = y - h;
  const rows = Math.max(2, Math.round(h / 5.5));
  const ph = h / rows;
  const tone = () => {
    const v = q();
    return v < 0.3 ? '#5e4630' : v < 0.65 ? '#684e36' : v < 0.9 ? '#71553a' : '#553f2b';
  };
  // The side: the front's planks round the corner, in shade, darker going back.
  const side = [[x + w, y], [x + w, t], [x + w + DX, t - DY], [x + w + DX, y - DY]];
  fillPts(g, '#3e2e20', side);
  for (let k = 1; k < rows; k++) line(g, 'rgba(0,0,0,.4)', 0.6, [[x + w, t + k * ph], [x + w + DX, t + k * ph - DY]]);
  pts(g, side);
  g.fillStyle = hfade(g, x + w, x + w + DX, [[0, 'rgba(0,0,0,.15)'], [1, 'rgba(0,0,0,.4)']]);
  g.fill();
  // The top: boards running back, lit by the moon.
  fillPts(g, '#7e6044', [[x, t], [x + w, t], [x + w + DX, t - DY], [x + DX, t - DY]]);
  for (let px = x + 5.5; px < x + w - 1; px += 5.5) line(g, 'rgba(30,18,8,.35)', 0.5, [[px, t], [px + DX, t - DY]]);
  // The front: planks, then the frame and the brace over them.
  for (let k = 0; k < rows; k++) {
    const py = t + k * ph;
    g.fillStyle = tone();
    g.fillRect(x, py, w, ph);
    g.fillStyle = 'rgba(255,228,190,.14)';
    g.fillRect(x, py + 0.3, w, 0.6);
    g.fillStyle = 'rgba(20,10,4,.45)';
    g.fillRect(x, py + ph - 0.6, w, 0.6);
  }
  const fb = 2.6;
  g.fillStyle = '#4e3a28';
  for (const [bx, by, bw, bh] of [[x, t, fb, h], [x + w - fb, t, fb, h], [x, t, w, fb], [x, y - fb, w, fb]]) g.fillRect(bx, by, bw, bh);
  g.fillStyle = 'rgba(255,228,190,.12)';
  g.fillRect(x, t, w, 0.6);
  g.fillRect(x, t, 0.6, h);
  g.beginPath();
  g.moveTo(x + fb, y - fb);
  g.lineTo(x + fb + 2.4, y - fb);
  g.lineTo(x + w - fb, t + fb + 2.4);
  g.lineTo(x + w - fb, t + fb);
  g.lineTo(x + w - fb - 2.4, t + fb);
  g.lineTo(x + fb, y - fb - 2.4);
  g.closePath();
  g.fillStyle = '#5a4430';
  g.fill();
  g.strokeStyle = 'rgba(20,10,4,.5)';
  g.lineWidth = 0.5;
  g.stroke();
  for (const [nx, ny] of [[x + 1.3, t + 1.3], [x + w - 1.3, t + 1.3], [x + 1.3, y - 1.3], [x + w - 1.3, y - 1.3]]) ell(g, 'rgba(190,190,180,.5)', nx, ny, 0.45, 0.45);
  g.fillStyle = hfade(g, x, x + w, [[0, 'rgba(160,180,215,.08)'], [0.7, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.2)']]);
  g.fillRect(x, t, w, h);
  // Only the silhouette against the night gets a line.
  g.strokeStyle = 'rgba(12,8,6,.75)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, t);
  g.lineTo(x + DX, t - DY);
  g.lineTo(x + w + DX, t - DY);
  g.lineTo(x + w + DX, y - DY);
  g.stroke();
}
function crates(g, r) {
  const { x, w, h } = CRATES;
  const q = seeded(8421);
  const lo = h * 0.55;
  crateBox(g, x, ON, w, lo, 7, 5, q);
  snowLedge(g, x + w - 7, x + w, ON - lo, r, 1.6, false, 7, 5);
  crateBox(g, x + 6, ON - lo, w - 14, h - lo, 6, 4, q);
  // A tarp over the back, roped, its hem hanging in folds, snow on top.
  // Thrown over the top crate's left end: along its top, down its end and front to a hem lying on the crate below.
  const tarp = () => {
    g.beginPath();
    g.moveTo(x + 4, ON - h - 1.5);
    g.lineTo(x + w * 0.46, ON - h - 2);
    g.quadraticCurveTo(x + w * 0.5, ON - h * 0.8, x + w * 0.45, ON - lo - 0.4);
    g.quadraticCurveTo(x + w * 0.36, ON - lo + 1.2, x + w * 0.28, ON - lo - 0.2);
    g.quadraticCurveTo(x + w * 0.16, ON - lo + 1.6, x + 3, ON - lo + 0.4);
    g.quadraticCurveTo(x + 1.5, ON - h * 0.78, x + 4, ON - h - 1.5);
    g.closePath();
  };
  tarp();
  g.fillStyle = hfade(g, x + 2, x + w * 0.5, [[0, '#2c3426'], [0.35, '#4e5a42'], [1, '#3a4432']]);
  g.fill();
  g.strokeStyle = 'rgba(10,12,8,.7)';
  g.lineWidth = 0.9;
  g.stroke();
  // Folds hanging from the top edge, and the rope across.
  for (const [a, b] of [[x + 9, x + 10], [x + 16, x + 15]]) {
    g.strokeStyle = 'rgba(10,14,8,.45)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(b, ON - h - 1);
    g.quadraticCurveTo(a + 1.5, ON - h * 0.8, a, ON - lo);
    g.stroke();
  }
  line(g, '#c8b88a', 0.8, [[x + 3.5, ON - h * 0.72], [x + w * 0.47, ON - h * 0.68]]);
  snowLedge(g, x + 6, x + w - 8, ON - h, r, 2.6, false, 6, 4);
  drift(g, x - 4, x + w + 2, r);
}
// The radio mast: a lattice tower on guy wires, crossbars, the red light at the top (live).
// The extractor: a steel box with a round fan grille (its blades turn live), louvres, a duct into the deck.
export const FAN = { x: BOX.x + 24, y: ON - BOX.h / 2 - 1, r: 11 };
function extractor(g, r) {
  // Nov 30 (Adrian: the snow on it made no sense; /rate): a box in 2.5D, its top seen from above under the snow, its side round the
  // corner in shade with its ribs running back, the fan in a lipped housing, louvre slats each lit on their upper lip.
  const { x, w, h } = BOX;
  const t = ON - h;
  const DX = 8;
  const DY = 6;
  fillPts(g, '#2a2e35', [[x + w, ON], [x + w, t], [x + w + DX, t - DY], [x + w + DX, ON - DY]]);
  for (const u of [0.33, 0.66]) line(g, 'rgba(0,0,0,.38)', 0.8, [[x + w + DX * u, t - DY * u + 2], [x + w + DX * u, ON - DY * u - 1]]);
  line(g, INK, 1.2, [[x + w + DX, t - DY], [x + w + DX, ON - DY]]);
  fillPts(g, '#5c636d', [[x, t], [x + w, t], [x + w + DX, t - DY], [x + DX, t - DY]]);
  ink(g, '#4a5058', () => g.roundRect(x, t, w, h, 1.6), 1.4);
  g.fillStyle = hfade(g, x, x + w, [[0, 'rgba(180,200,230,.16)'], [0.7, 'rgba(0,0,0,.08)'], [1, 'rgba(0,0,0,.3)']]);
  g.fillRect(x + 0.7, t + 0.7, w - 1.4, h - 1.4);
  for (const [ex, ey] of [[x + 3, t + 3], [x + w - 3, t + 3], [x + 3, ON - 3], [x + w - 3, ON - 3]]) ell(g, 'rgba(200,210,226,.45)', ex, ey, 0.7, 0.7);
  // The fan's housing: a dark well, a steel lip lit on its upper left.
  ink(g, '#121418', () => g.arc(FAN.x, FAN.y, FAN.r, 0, TAU), 1.2);
  g.strokeStyle = '#2e333b';
  g.lineWidth = 1.8;
  g.beginPath();
  g.arc(FAN.x, FAN.y, FAN.r + 0.9, 0, TAU);
  g.stroke();
  g.strokeStyle = 'rgba(200,214,236,.4)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.arc(FAN.x, FAN.y, FAN.r + 1.4, Math.PI * 0.95, Math.PI * 1.6);
  g.stroke();
  for (let k = 0; k < 4; k++) {
    const ly = t + 6 + k * 5.5;
    g.fillStyle = 'rgba(10,12,16,.85)';
    g.fillRect(x + 42, ly, w - 48, 2.4);
    g.fillStyle = 'rgba(200,214,236,.3)';
    g.fillRect(x + 42, ly - 0.7, w - 48, 0.6);
  }
  ink(g, '#3a3e46', () => g.roundRect(x + w - 10, ON - 6, 12, 6, 1), 0.8);
  snowLedge(g, x - 1, x + w + 1, t, r, 3, true, DX, DY);
  drift(g, x - 4, x + w + 4, r);
}
// The roof sign (Nov 27, Adrian: "the giant roof sign's steel back with bulbs"): GRAND, five letters each as tall as a man is wide twice,
// seen from behind (so they read D N A R G, mirrored): sheet-metal boxes on a steel lattice with a service catwalk, conduit and junction
// boxes, the bulbs on the far side throwing a halo round every letter into the night. NEON is where the letters sit (their middle).
// Dec 5 (Adrian: the sign is GRAND over HOTEL, the same from the front (hotelfront.js) and on the roof): two rows on one lattice, HOTEL's
// baseline at base, GRAND's at ROW_UP over it, both smaller so the halo stays in every picture's box.
export const NEON = { x: 600, y: ON - 118, w: 420 };
export const SIGN = { base: ON - 46, top: ON - 202, row: 80, font: 90 };
export const SIGN_ROWS = ['GRAND', 'HOTEL'];
// The climb's blast drops it (Nov 27, Adrian): once it's down the wall is baked without it and the film draws it live (paintSign), its
// letters going out one by one (lit: 0-1 for each, G first).
let signDown = false;
export const setSignDown = (on) => (signDown = !!on);
export const paintSign = (g, lit) => bigSign(g, seeded(8302), lit);
function bigSign(g, r, lit = null) {
  const on = (i) => (lit ? lit[i] : 1);
  const all = lit ? lit.reduce((a, b) => a + b, 0) / lit.length : 1;
  const { x, w } = NEON;
  const { base, top } = SIGN;
  const deck = ON - 4;
  // The halo behind: the bulbs light the air past the letters, warm, fading up and out.
  // Filled over its whole circle: a gradient cut by a box shows the box against the sky.
  const HR = w * 0.62;
  const hy = (base + top) / 2;
  // Squashed to an ellipse so its top stays inside the picture (backSprite starts 260 over the parapet).
  g.save();
  g.translate(x + w / 2, hy);
  g.scale(1, 0.45);
  const hal = g.createRadialGradient(0, 0, 10, 0, 0, HR);
  hal.addColorStop(0, `rgba(255,196,110,${(0.34 * all).toFixed(3)})`);
  hal.addColorStop(0.5, `rgba(255,170,90,${(0.12 * all).toFixed(3)})`);
  hal.addColorStop(1, 'rgba(255,170,90,0)');
  g.fillStyle = hal;
  g.fillRect(-HR, -HR, HR * 2, HR * 2);
  g.restore();
  // The lattice: two chords, posts, diagonals; its back plane first, darker.
  const posts = [];
  for (let k = 0; k <= 10; k++) posts.push(x + (w * k) / 10);
  for (const [dx, dy, c] of [[5, -4, '#15171b'], [0, 0, '#2b2f36']]) {
    for (const px of posts) line(g, c, dx ? 2 : 3, [[px + dx, deck + dy], [px + dx, base + dy]]);
    line(g, c, dx ? 2 : 3.4, [[x + dx, base + 2 + dy], [x + w + dx, base + 2 + dy]]);
    line(g, c, dx ? 1.6 : 2.6, [[x + dx, deck - 12 + dy], [x + w + dx, deck - 12 + dy]]);
    for (let k = 0; k < 10; k++) line(g, c, dx ? 1.2 : 1.8, [[posts[k] + dx, deck - 12 + dy], [posts[k + 1] + dx, base + 2 + dy]]);
  }
  // The catwalk along its foot, a steel grating seen from above (Nov 30, Adrian: the bar of snow along it made no sense): its channel
  // front, the grating's top going back, and a ladder up the left post. Its snow is in patches further down (the rest falls through).
  const CW = [3, 5];
  fillPts(g, '#1b1e23', [[x - 6, base + 2], [x + w + 6, base + 2], [x + w + 6 + CW[0], base + 2 - CW[1]], [x - 6 + CW[0], base + 2 - CW[1]]]);
  for (let gx = x - 4; gx < x + w + 6; gx += 3.2) line(g, 'rgba(150,162,184,.2)', 0.5, [[gx, base + 1.6], [gx + CW[0], base + 2.4 - CW[1]]]);
  ink(g, '#22262c', () => g.rect(x - 6, base + 2, w + 12, 4), 1);
  g.fillStyle = 'rgba(190,204,228,.3)';
  g.fillRect(x - 6, base + 2.6, w + 12, 0.7);
  for (let y = deck - 4; y > base + 6; y -= 7) line(g, '#3a3f46', 1.2, [[x - 14, y], [x - 4, y]]);
  line(g, '#3a3f46', 1.4, [[x - 14, deck], [x - 14, base + 2]]);
  // The letters from behind: each a box, its back panel dark, its return (the box's depth) lit by the halo on the far edge, the moon on
  // its top, conduit across the backs. Mirrored, right to left; a letter's lit state is its column's (G and H go first).
  g.save();
  g.font = FONT(SIGN.font, 900);
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  const step = w / 5;
  SIGN_ROWS.forEach((letters, row) => {
    const by = base - (1 - row) * SIGN.row;
    for (let i = 0; i < letters.length; i++) {
      const cx = x + w - step * (i + 0.5);
      g.save();
      g.translate(cx, by);
      g.scale(-1, 1);
      // The halo's rim on the far side of the return.
      const li = on(i);
      g.fillStyle = li > 0.02 ? `rgba(255,204,120,${(0.85 * li).toFixed(3)})` : 'rgba(60,64,72,.6)';
      g.fillText(letters[i], -2.4, -1.6);
      // Snow on the boxes' tops (Nov 30, Adrian: the discs over the letters made no sense): the glyph lifted, so only the tops of its
      // strokes, bars and curves show over the return; every upward face and nothing else.
      g.fillStyle = '#c9d4e4';
      g.fillText(letters[i], -1.2, -3);
      g.fillStyle = '#3a3226';
      g.fillText(letters[i], -1.2, -0.6);
      g.fillStyle = '#17191d';
      g.fillText(letters[i], 0, 0);
      g.restore();
    }
  });
  g.restore();
  // The lattice carried up behind both rows (in front of their backs from here): posts to the top chord, a chord between the rows that
  // GRAND stands on, braces between.
  const midY = base - SIGN.row + 2;
  const topY = SIGN.top + 4;
  for (const px of posts) line(g, '#24272d', 1.7, [[px, base], [px, topY]]);
  line(g, '#2b2f36', 2.4, [[x, midY], [x + w, midY]]);
  line(g, '#24272d', 1.6, [[x, topY], [x + w, topY]]);
  for (let k = 0; k < 10; k += 2) line(g, '#202328', 1.1, [[posts[k], midY], [posts[k + 1], topY]]);
  g.fillStyle = 'rgba(190,204,228,.28)';
  g.fillRect(x, midY - 1.6, w, 0.7);
  line(g, '#3a3f46', 1.4, [[x + 10, midY - 24], [x + w - 10, midY - 24]]);
  // Conduit along the backs, junction boxes, cables down to the deck.
  line(g, '#3a3f46', 1.6, [[x + 10, base - 24], [x + w - 10, base - 24]]);
  for (let k = 0; k < 5; k++) ink(g, '#2c3036', () => g.rect(x + step * (k + 0.5) - 6, base - 30, 12, 10), 0.8);
  for (let k = 0; k < 5; k += 2) ink(g, '#2c3036', () => g.rect(x + step * (k + 0.5) - 6, midY - 30, 12, 10), 0.8);
  ink(g, '#2c3036', () => g.rect(x + 18, deck - 30, 26, 22), 1);
  g.fillStyle = '#c9a24a';
  g.fillRect(x + 22, deck - 26, 6, 1.4);
  for (let k = 0; k < 3; k++) {
    g.strokeStyle = '#1a1c20';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x + 30 + k * 4, deck - 8);
    g.quadraticCurveTo(x + 40 + k * 10, deck + 2, x + 60 + k * 18, deck - 2);
    g.stroke();
  }
  // Snow on the grating in drifts and gaps, never one bar: where it's caught against a post, thin where the wind cleared it.
  const q = seeded(8317);
  for (let sx = x - 4 + q() * 20; sx < x + w - 10; ) {
    const len = 16 + q() * 50;
    const s1 = Math.min(x + w + 4, sx + len);
    snowLedge(g, sx, s1, base + 2, r, 0.8 + q() * 1.1, len > 40, CW[0], CW[1], true);
    sx = s1 + 10 + q() * 36;
  }
}
function paintRoof(g, r, hole, sky = true) {
  const top = ON;
  deckBand(g, r);
  if (!signDown) bigSign(g, r);
  // The skylight under the sign: a low glass ridge, a faint warm light.
  if (sky) {
    const { x, w } = SKY;
    ink(g, '#2a2e34', () => pts(g, [[x, top + 4], [x + 10, top - 18], [x + w - 10, top - 18], [x + w, top + 4]]), 1.3);
    g.fillStyle = 'rgba(255,190,110,.35)';
    g.fillRect(x + 12, top - 16, w - 24, 16);
    for (let k = 1; k < 6; k++) line(g, '#1a1c20', 1, [[x + 10 + (k / 6) * (w - 20), top - 18], [x + 6 + (k / 6) * (w - 12), top + 4]]);
    snowLedge(g, x + 10, x + w - 10, top - 18, r, 5, false);
  }
  if (!hole) lantern(g, r);
  motorHouse(g, r);
  cowls(g, r);
  // The tank: timber staves in iron hoops on a steel trestle, a ladder, snow on its cone roof. Nov 30 (Adrian: bad textures; /rate):
  // round now: each stave its own tone and turned with the light (lit left, dark right), the hoops bent round its belly with rivets,
  // the bottom's curve, the cone in a lit and a shaded face, four legs (the back two darker), braces and foot plates.
  {
    const { x, w } = TANK;
    const legTop = top - 54;
    const t0 = legTop - 70;
    const cx = x + w / 2;
    const ry = 5;
    // The back legs, in shade, and their braces.
    for (const lx of [x + 18, x + w - 18]) ink(g, '#1c1f24', () => g.rect(lx - 2.4, legTop - 2, 4.8, top - 6 - legTop), 0.8);
    line(g, '#1c1f24', 1.4, [[x + 18, legTop + 8], [x + w - 18, top - 10]]);
    line(g, '#1c1f24', 1.4, [[x + w - 18, legTop + 8], [x + 18, top - 10]]);
    // The front legs, lit on their left edge, a girt across, cross rods with a turnbuckle, plates on the deck.
    for (const lx of [x + 6, x + w - 6]) {
      ink(g, '#2a2e34', () => g.rect(lx - 3, legTop, 6, top - legTop), 1);
      g.fillStyle = 'rgba(190,205,230,.3)';
      g.fillRect(lx - 2.4, legTop, 1, top - legTop);
      ink(g, '#3a3e46', () => g.rect(lx - 6, top - 3, 12, 3), 0.7);
    }
    ink(g, '#2a2e34', () => g.rect(x + 6, legTop + 22, w - 12, 3), 0.8);
    line(g, INK, 2.2, [[x + 6, legTop + 4], [x + w - 6, top - 6]]);
    line(g, INK, 2.2, [[x + w - 6, legTop + 4], [x + 6, top - 6]]);
    line(g, '#4a4e56', 1, [[x + 6, legTop + 4], [x + w - 6, top - 6]]);
    line(g, '#4a4e56', 1, [[x + w - 6, legTop + 4], [x + 6, top - 6]]);
    ink(g, '#3a3e46', () => g.rect(cx - 2.6, (legTop + top) / 2 - 2.4, 5.2, 3.4), 0.5);
    // The deck under it: a timber grillage the tank sits on, its front lit.
    ink(g, '#3a2c22', () => g.rect(x - 4, legTop - 4, w + 8, 5), 1);
    g.fillStyle = 'rgba(255,230,200,.2)';
    g.fillRect(x - 3, legTop - 3.6, w + 6, 0.8);
    // The barrel: its bottom curve, staves, the light across them.
    g.save();
    g.beginPath();
    g.moveTo(x, t0);
    g.lineTo(x + w, t0);
    g.lineTo(x + w, legTop - 4);
    g.ellipse(cx, legTop - 4, w / 2, ry, 0, 0, Math.PI);
    g.closePath();
    g.clip();
    const n = 12;
    for (let k = 0; k < n; k++) {
      const a0 = Math.PI - (k / n) * Math.PI;
      const a1 = Math.PI - ((k + 1) / n) * Math.PI;
      const sx0 = cx + Math.cos(a0) * (w / 2);
      const sx1 = cx + Math.cos(a1) * (w / 2);
      // Light from the upper left: bright on the left staves, falling off round the belly.
      const lit = Math.max(0, Math.cos(((k + 0.5) / n) * Math.PI - 0.6));
      const tone = 0.55 + 0.45 * lit;
      const v = r() * 0.08;
      g.fillStyle = `rgb(${Math.round((80 + 52 * tone) * (1 - v))},${Math.round((56 + 34 * tone) * (1 - v))},${Math.round((40 + 20 * tone) * (1 - v))})`;
      g.fillRect(sx0, t0, sx1 - sx0 + 0.3, legTop - t0 + ry);
      g.fillStyle = 'rgba(14,8,4,.55)';
      g.fillRect(sx1 - 0.3, t0, 0.6, legTop - t0 + ry);
      // A knot or a weathered streak here and there.
      if (r() < 0.5) ell(g, 'rgba(20,12,6,.35)', (sx0 + sx1) / 2, t0 + 12 + r() * 50, 0.8, 1.6);
      g.fillStyle = 'rgba(160,180,210,.06)';
      g.fillRect(sx0 + 0.6, t0 + 6 + r() * 20, 0.8, 20 + r() * 30);
    }
    g.fillStyle = hfade(g, x, x + w, [[0, 'rgba(170,190,230,.22)'], [0.3, 'rgba(0,0,0,0)'], [0.8, 'rgba(0,0,0,.22)'], [1, 'rgba(0,0,0,.45)']]);
    g.fillRect(x, t0, w, legTop - t0 + ry);
    g.restore();
    // The outline round the barrel's sides and bottom curve.
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x, t0);
    g.lineTo(x, legTop - 4);
    g.ellipse(cx, legTop - 4, w / 2, ry, 0, Math.PI, 0, true);
    g.lineTo(x + w, t0);
    g.stroke();
    // The hoops, bent round its belly: dark iron, a lit top edge, rivets on the lit side.
    for (const hy of [t0 + 12, t0 + 36, t0 + 60]) {
      g.strokeStyle = INK;
      g.lineWidth = 4.2;
      g.beginPath();
      g.ellipse(cx, hy, w / 2 + 1.5, ry, 0, 0, Math.PI);
      g.stroke();
      g.strokeStyle = '#2e3238';
      g.lineWidth = 2.4;
      g.stroke();
      g.strokeStyle = 'rgba(200,214,236,.35)';
      g.lineWidth = 0.6;
      g.beginPath();
      g.ellipse(cx, hy - 1, w / 2 + 1.5, ry, 0, Math.PI * 0.45, Math.PI * 0.95);
      g.stroke();
      for (let k = 0; k < 5; k++) {
        const a = Math.PI * (0.55 + k * 0.09);
        ell(g, 'rgba(200,210,226,.5)', cx + Math.cos(a) * (w / 2 + 1), hy + Math.sin(a) * ry, 0.6, 0.6);
      }
    }
    // The name, painted on and following the belly a little.
    g.save();
    g.fillStyle = 'rgba(216,204,170,.82)';
    g.font = FONT(8, 900);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.translate(cx - 2, t0 + 24);
    g.scale(1, 1.05);
    // Painted on this side only: drawn mirrored (hotelfront.js sees the tank from the front) it has no name.
    if (g.getTransform().a > 0) g.fillText('CROWN', 0, 0);
    g.restore();
    // The cone: a lit face and a shaded face, the drip edge, a finial; snow loaded on it, thicker on the lit side.
    fillPts(g, '#3e434c', [[x - 6, t0], [cx, t0 - 26], [cx, t0 + 2]]);
    fillPts(g, '#24272e', [[cx, t0 - 26], [x + w + 6, t0], [cx, t0 + 2]]);
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x - 6, t0);
    g.lineTo(cx, t0 - 26);
    g.lineTo(x + w + 6, t0);
    g.quadraticCurveTo(cx, t0 + 5, x - 6, t0);
    g.stroke();
    g.beginPath();
    g.moveTo(x - 8, t0 + 1);
    g.quadraticCurveTo(x + w * 0.15, t0 - 9, x + w * 0.3, t0 - 14);
    g.quadraticCurveTo(x + w * 0.42, t0 - 22, cx, t0 - 27);
    g.quadraticCurveTo(x + w * 0.6, t0 - 21, x + w * 0.66, t0 - 16);
    g.quadraticCurveTo(x + w * 0.8, t0 - 10, x + w + 7, t0 + 1);
    g.quadraticCurveTo(cx + 10, t0 - 3, x + w * 0.62, t0 - 6);
    g.quadraticCurveTo(cx - 6, t0 - 2, x + w * 0.25, t0 - 1);
    g.closePath();
    g.fillStyle = vfade(g, t0 - 27, t0 + 1, [[0, '#f6f9fd'], [1, '#c9d5e8']]);
    g.fill();
    fillPts(g, 'rgba(120,140,180,.35)', [[cx + 2, t0 - 24], [x + w * 0.66, t0 - 16], [x + w + 7, t0 + 1], [x + w * 0.62, t0 - 6]]);
    ink(g, '#2a2e34', () => g.rect(cx - 1, t0 - 34, 2, 8), 0.6);
    ell(g, '#3a3e46', cx, t0 - 34, 2, 2);
    // Icicles off the drip edge, longer on the shaded side.
    for (let k = 0; k < 8; k++) {
      const ix = x + 2 + k * (w / 8) + r() * 4;
      const len = 4 + r() * 7 + (ix > cx ? 3 : 0);
      fillPts(g, 'rgba(210,226,246,.9)', [[ix - 1.2, t0 + 1], [ix + 1.2, t0 + 1], [ix + 0.1, t0 + 1 + len]]);
    }
    // The ladder up its side.
    for (let k = 0; k < 13; k++) {
      const yy = t0 + 4 + k * 8.5;
      if (yy > top - 2) break;
      line(g, '#2a2e34', 1.4, [[x + w + 10, yy], [x + w + 20, yy]]);
      line(g, 'rgba(190,205,230,.3)', 0.4, [[x + w + 10, yy - 0.7], [x + w + 20, yy - 0.7]]);
    }
    for (const lx of [x + w + 10, x + w + 20]) {
      line(g, INK, 2.6, [[lx, t0 - 4], [lx, top]]);
      line(g, '#3a3e44', 1.2, [[lx, t0 - 4], [lx, top]]);
    }
    for (let k = 0; k < 4; k++) fillPts(g, 'rgba(210,226,246,.9)', [[x + 10 + k * 22, legTop - 1], [x + 12 + k * 22, legTop - 1], [x + 11 + k * 22, legTop + 4 + r() * 5]]);
    drift(g, x - 4, x + w + 24, r);
  }
  crates(g, r);
  // The chimney: brick, a cap of stone, soot at the top.
  {
    // Nov 30 (rate: a flat box beside the motor house's 2.5D): its side carried round the corner like the motor house's, the cap's top
    // seen from above under its snow.
    const { x, w, h } = CHIMNEY;
    const DX = 7;
    const DY = 11;
    const side = [[x + w, top], [x + w, top - h], [x + w + DX, top - h - DY], [x + w + DX, top - DY]];
    g.save();
    pts(g, side);
    g.clip();
    g.transform(DX / 30, -DY / 30, 0, 1, x + w, 0);
    brick(g, 0, top - h, 30, top, r, 0.35);
    g.restore();
    pts(g, side);
    g.fillStyle = hfade(g, x + w, x + w + DX, [[0, 'rgba(6,8,18,.4)'], [1, 'rgba(6,8,18,.62)']]);
    g.fill();
    line(g, INK, 1.2, [[x + w + DX, top - h - DY], [x + w + DX, top - DY]]);
    brick(g, x, top - h, x + w, top, r, 0.7);
    line(g, INK, 1.6, [[x, top], [x, top - h]]);
    capSlab(g, x - 5, x + w + 5, top - h - 8, top - h, '#4e4a44', 8413);
    fillPts(g, '#38352f', [[x + w + 5, top - h], [x + w + 5, top - h - 8], [x + w + 5 + DX, top - h - 8 - DY], [x + w + 5 + DX, top - h - DY]]);
    g.fillStyle = vfade(g, top - h, top - h + 50, [[0, 'rgba(8,6,6,.7)'], [1, 'rgba(8,6,6,0)']]);
    g.fillRect(x, top - h, w, 50);
    snowLedge(g, x - 6, x + w + 6, top - h - 8, r, 4, false, DX, DY);
    // A clay pot standing in the middle of the cap, its warmth melting a ring round it, soot on the snow, the flue open and black.
    const cx = x + w / 2 + DX / 2;
    const cy = top - h - 8 - DY / 2 - 2.5;
    ell(g, 'rgba(120,140,175,.55)', cx, cy, 9, 2.8);
    ell(g, 'rgba(30,24,20,.28)', cx + 2, cy - 0.6, 11, 3.2);
    g.beginPath();
    g.moveTo(cx - 5, cy - 12);
    g.lineTo(cx - 5.8, cy);
    g.ellipse(cx, cy, 5.8, 1.6, 0, Math.PI, 0, true);
    g.lineTo(cx + 5, cy - 12);
    g.closePath();
    g.fillStyle = hfade(g, cx - 6, cx + 6, [[0, '#6a4434'], [0.3, '#8a5a44'], [0.7, '#5a3a2c'], [1, '#38241a']]);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.9;
    g.stroke();
    g.fillStyle = vfade(g, cy - 12, cy - 6, [[0, 'rgba(10,8,6,.6)'], [1, 'rgba(10,8,6,0)']]);
    g.fillRect(cx - 5.4, cy - 12, 10.8, 6);
    ell(g, '#4a3024', cx, cy - 12, 5.6, 1.7);
    ell(g, '#0b0908', cx, cy - 12, 4.2, 1.1);
    line(g, 'rgba(255,220,190,.25)', 0.6, [[cx - 3.6, cy - 11], [cx - 4.2, cy - 1]]);
    drift(g, x - 4, x + w + 4, r);
  }
  extractor(g, r);
}
// The roof alone for the War Room's wide shots (Nov 30, Adrian: Area 2's card showed a roof unlike Area 1's): the same deck, tank, motor
// house, cowls, crates, chimney and extractor over the cornice; no skylight (it sat by the room's lantern), no lantern (the room draws its own, blown), no sign (the blast
// took it). Things stand on ON, the cornice's foot is ROOF.
export function paintRoofOnly(g) {
  const r = seeded(8301);
  const was = signDown;
  signDown = true;
  paintRoof(g, r, true, false);
  signDown = was;
  cornice(g, r);
}
// Down to 310 under the yard's line (Nov 27): past the yard's end the wall and its rock go on down.
export const backSprite = () => sprite('facback5', [-30, PARAPET - 260, FACADE_W + 60, -PARAPET + 570], (g) => paintBack(g, { roof: true }));

// The War Room's lamps breathing behind its windows (Nov 17, Adrian: no shadows of people in them).
function warLive(g, x0, y0, now) {
  for (let b = 0; b < BAYS.length; b++) {
    const w = winAt(FLOORS, b);
    glow(g, '255,190,110', x0 + w.x + w.w / 2, y0 + w.y + w.h + 8, 46, 0.12 + 0.03 * Math.sin(now / 900 + b), 18);
  }
}
// Live on the back wall: the lamp buzzing (and now and then catching), the lit window, steam from the extractor.
export function drawBackLive(g, x0, y0, now) {
  roofLive(g, x0, y0, now);
  const buzz = Math.sin(now / 47) * 0.04 + (now % 5300 < 140 ? -0.4 * ((now % 140) < 70 ? 1 : 0) : 0);
  const k = 0.9 + 0.06 * Math.sin(now / 130) + buzz;
  glow(g, '255,200,130', x0 + LAMP.x, y0 + LAMP.y + 4, 42, 0.5 * k);
  glow(g, '255,190,110', x0 + LAMP.x, y0 + 2, 90, 0.16 * k, 14);
  const w = winAt(LIT.storey, LIT.bay);
  glow(g, '255,186,120', x0 + w.x + w.w / 2, y0 + w.y + w.h / 2, 60, 0.1);
  warLive(g, x0, y0, now);
  // The sign's halo breathing over the roof, a run of bulbs catching now and then (they face away; only their light shows).
  if (!signDown) {
    const { x, y, w } = NEON;
    const sput = now % 6100 < 700 && Math.floor(now / 70) % 3 === 0 ? 0.7 : 1;
    glow(g, '255,190,100', x0 + x + w / 2, y0 + y - 10, w * 0.7, 0.13 * k * sput, 90);
    glow(g, '255,214,150', x0 + x + w / 2, y0 + SIGN.top - 6, w * 0.55, 0.08 * k, 24);
  }
  // The lamp's moths are long dead; a few flakes drift through its light instead.
  for (let i = 0; i < 8; i++) {
    const a = ((now / 2600 + i / 8) % 1);
    const fx = x0 + LAMP.x - 30 + ((i * 37) % 60) + Math.sin(a * 6 + i) * 6;
    const fy = y0 + LAMP.y - 10 + a * 110;
    g.fillStyle = `rgba(255,236,200,${(Math.sin(a * Math.PI) * 0.8).toFixed(2)})`;
    g.fillRect(fx, fy, 1.4, 1.4);
  }
}
// The roof's machinery, live (Nov 16): the sheave wheel's spokes creeping round, steam off the cowls, the extractor's fan, the mast's red
// light, the lamp over the motor house door, and shadows of the men in the War Room passing under the glass. Mine.
// Once the glass is blown (the climb), nothing moves under it.
let glassOut = false;
export const setGlassOut = (on) => (glassOut = on);
function roofLive(g, x0, y0, now) {
  const W = [x0 + WHEEL.x, y0 + WHEEL.y];
  g.save();
  g.translate(W[0], W[1]);
  g.rotate(now / 2400);
  for (let k = 0; k < 6; k++) {
    g.rotate(TAU / 6);
    line(g, '#2a2620', 1.6, [[0, 0], [WHEEL.r - 2, 0]]);
  }
  g.restore();
  ell(g, '#1a1814', W[0], W[1], 3, 3);
  ell(g, '#8a7a5a', W[0], W[1], 1.2, 1.2);
  glow(g, '255,200,130', x0 + MOTOR.x + 21, y0 + ON - 45, 22, 0.4 + Math.sin(now / 90) * 0.03);
  for (const [cx, h] of COWLS) {
    for (let i = 0; i < 5; i++) {
      const a = ((now + i * 640 + cx * 13) % 3200) / 3200;
      glow(g, '220,226,236', x0 + cx + a * 26 + Math.sin(a * 5 + i) * 3, y0 + ON - h - 6 - a * 50, 4 + a * 16, (1 - a) * 0.3 * Math.min(1, a * 8));
    }
  }
  g.save();
  g.beginPath();
  g.arc(x0 + FAN.x, y0 + FAN.y, FAN.r - 1, 0, TAU);
  g.clip();
  g.translate(x0 + FAN.x, y0 + FAN.y);
  g.rotate(now / 160);
  g.fillStyle = '#3a3e46';
  for (let k = 0; k < 4; k++) {
    g.rotate(TAU / 4);
    g.beginPath();
    g.ellipse(5, 0, 5, 2.2, 0.3, 0, TAU);
    g.fill();
  }
  g.restore();
  for (let k = -1; k <= 1; k++) line(g, 'rgba(90,96,106,.8)', 0.6, [[x0 + FAN.x - FAN.r, y0 + FAN.y + k * 4], [x0 + FAN.x + FAN.r, y0 + FAN.y + k * 4]]);
  if (now % 1600 < 520) {
    const mx = x0 + MAST.x;
    const my = y0 + ON - MAST.h - 3;
    ell(g, '#ff4a30', mx, my, 2, 2);
    glow(g, '255,60,40', mx, my, 18, 0.5);
  } else ell(g, '#4a1410', x0 + MAST.x, y0 + ON - MAST.h - 3, 1.6, 1.6);
  // Under the glass: the room's light breathing, men's shadows crossing it now and then.
  if (glassOut) return;
  const { foot, ridge, inset } = LANTERN;
  const gx0 = x0 + HOLE.x;
  const gx1 = gx0 + HOLE.w;
  glow(g, '255,200,130', (gx0 + gx1) / 2, y0 + foot - 14, 70, 0.22 + Math.sin(now / 700) * 0.03, 40);
  g.save();
  g.beginPath();
  g.moveTo(gx0, y0 + foot);
  g.lineTo(gx1, y0 + foot);
  g.lineTo(gx1 - inset, y0 + ridge);
  g.lineTo(gx0 + inset, y0 + ridge);
  g.closePath();
  g.clip();
  for (let i = 0; i < 2; i++) {
    const a = ((now / (9000 + i * 3700) + i * 0.45) % 1);
    if (a > 0.6) continue;
    const sx = gx0 - 20 + (a / 0.6) * (HOLE.w + 40) * (i ? -1 : 1) + (i ? HOLE.w + 40 : 0);
    glow(g, '40,20,8', sx, y0 + foot - 10, 16, 0.45, 22);
  }
  g.restore();
}
// Smoke from the chimney, for the films (world points, so they can scale it).
export function chimneySmoke(g, x0, y0, now, k = 1) {
  const cx = x0 + CHIMNEY.x + CHIMNEY.w / 2;
  const cy = y0 + ON - CHIMNEY.h - 8;
  for (let i = 0; i < 12; i++) {
    const a = ((now + i * 700) % 8400) / 8400;
    glow(g, '120,130,150', cx + a * 120 + Math.sin(a * 4 + i) * 10, cy - a * 160, (8 + a * 50) * k, (1 - a) * 0.28 * Math.min(1, a * 5));
  }
}

// ---------- The hoist tower, inside (Area 1's second half) ----------
// Its landings: grey steel chequer plate on joists, a toe board, a handrail post with a chain across the shaft side, the floor's slab
// end showing under it; floor numbers on the wall behind.
export const towerFloorSprite = (pl) =>
  sprite(`towerfl${pl.x},${pl.y},${pl.w}`, [pl.x - 30, pl.y - 70, pl.w + 60, 120], (g) => {
    const r = seeded(pl.x * 7 + pl.y * 3 + 611);
    const y = pl.y;
    const x0 = pl.x;
    const x1 = pl.x + pl.w;
    const well = pl.tower === 'L' ? x1 : x0;
    // The slab under the plate, cut through: concrete with a steel edge.
    g.fillStyle = vfade(g, y, y + 30, [[0, '#2a2c30'], [1, '#121316']]);
    g.fillRect(x0, y, pl.w, 30);
    for (let k = 0; k < pl.w / 7; k++) {
      g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.25)';
      g.fillRect(x0 + r() * pl.w, y + 6 + r() * 22, 1 + r() * 3, 1 + r() * 2);
    }
    ink(g, '#3e434a', () => g.rect(x0, y + 1, pl.w, 6), 1.2);
    // A joist end and a bracket under the shaft side.
    ink(g, '#2a2e34', () => pts(g, [[well, y + 7], [well + (pl.tower === 'L' ? -26 : 26), y + 7], [well, y + 34]]), 1.2);
    // The chequer plate on top, the brightest line along its edge.
    g.fillStyle = '#5a6068';
    g.fillRect(x0, y - 2, pl.w, 4);
    for (let x = x0 + 3; x < x1 - 2; x += 6) {
      g.fillStyle = 'rgba(200,210,225,.3)';
      g.fillRect(x, y - 1.4, 2.4, 0.8);
    }
    g.fillStyle = '#d8e0ea';
    g.fillRect(x0, y - 2.4, pl.w, 1.2);
    // Toe board and the post with its chain across the open side; a yellow-black edge stripe.
    for (let x = x0; x < x1; x += 10) {
      g.fillStyle = Math.floor((x - x0) / 10) % 2 ? '#d9a441' : '#1a1a18';
      g.fillRect(x, y + 1.5, Math.min(10, x1 - x), 3);
    }
    const px = pl.tower === 'L' ? x1 - 5 : x0 + 5;
    ink(g, '#c9a24a', () => g.rect(px - 2, y - 40, 4, 38), 1.1);
    ink(g, '#c9a24a', () => g.rect(px - 3.5, y - 43, 7, 4), 1);
    const far = pl.tower === 'L' ? px - 60 : px + 60;
    g.strokeStyle = INK;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(px, y - 32);
    g.quadraticCurveTo((px + far) / 2, y - 22, far, y - 32);
    g.stroke();
    g.strokeStyle = '#b8b4a8';
    g.lineWidth = 1;
    g.setLineDash([2, 1.4]);
    g.stroke();
    g.setLineDash([]);
    ink(g, '#c9a24a', () => g.rect(far - 2, y - 40, 4, 38), 1.1);
    // What's stacked on it: crates of tins against the wall, a sack trolley.
    const wx = pl.tower === 'L' ? x0 + 30 : x1 - 70;
    for (let k = 0; k < 2; k++) {
      ink(g, '#6a4a2c', () => g.rect(wx + k * 4, y - 22 - k * 20, 36, 20), 1.1);
      g.fillStyle = '#2a1a0e';
      g.font = FONT(4, 900);
      g.textAlign = 'center';
      g.fillText('CROWN', wx + 18 + k * 4, y - 10 - k * 20);
    }
  });

// The tower in section, from its outer wall to the hall's glass, the roof to the ground floor far below. Baked in three pieces.
const TW_TOP = -330;
const TW_BOT = 560;
function paintTower(g, T, x0, x1) {
  const r = seeded(x0 * 3 + 5551);
  const W = T.wall;
  const G = T.glass;
  // Outside, past the outer wall: the night, the forest, snow.
  if (x0 < W) {
    g.fillStyle = vfade(g, TW_TOP, TW_BOT, [[0, '#050a16'], [0.5, '#0e1a30'], [0.8, '#16243e'], [1, '#0a1220']]);
    g.fillRect(x0, TW_TOP, W - x0, TW_BOT - TW_TOP);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = 'rgba(220,232,255,.5)';
      g.fillRect(x0 + r() * (W - x0), TW_TOP + r() * 300, 1, 1);
    }
    for (let k = 0; k < 9; k++) {
      const px = x0 + k * 40 + r() * 20;
      const h = 120 + r() * 160;
      fillPts(g, '#0a1222', [[px - h * 0.18, 470], [px, 470 - h], [px + h * 0.18, 470]]);
      for (let t = 1; t < 5; t++) fillPts(g, 'rgba(220,232,250,.55)', [[px - h * 0.16 * (t / 5), 470 - h * (1 - t / 5) + 2], [px, 470 - h * (1 - t / 5) - 6], [px + h * 0.1 * (t / 5), 470 - h * (1 - t / 5) + 1]]);
    }
  }
  // The shaft's back wall: sooty brick, the floors' slab ends as bands, steel stanchions.
  const bx0 = Math.max(x0, W);
  const bx1 = Math.min(x1, G);
  if (bx1 > bx0) {
    brick(g, bx0, TW_TOP, bx1, TW_BOT, r, 0.5);
    g.fillStyle = vfade(g, TW_TOP, TW_BOT, [[0, 'rgba(6,6,10,.55)'], [0.35, 'rgba(6,6,10,.25)'], [0.75, 'rgba(6,6,10,.5)'], [1, 'rgba(0,0,0,.92)']]);
    g.fillRect(bx0, TW_TOP, bx1 - bx0, TW_BOT - TW_TOP);
    for (const y of [...T.floors, 420]) {
      g.fillStyle = '#1c1d22';
      g.fillRect(bx0, y + 4, bx1 - bx0, 16);
      g.fillStyle = 'rgba(160,170,190,.12)';
      g.fillRect(bx0, y + 4, bx1 - bx0, 1.2);
    }
    // The roof's underside: timber joists, the hole at the top.
    g.fillStyle = '#0c0b0c';
    g.fillRect(bx0, TW_TOP, bx1 - bx0, T.top - TW_TOP);
    for (let x = bx0 - (bx0 % 30); x < bx1; x += 30) ink(g, '#2a1e16', () => g.rect(x, T.top - 16, 12, 16), 0.8);
    ink(g, '#2a2e34', () => g.rect(bx0, T.top - 4, bx1 - bx0, 6), 1);
  }
  // The hoist: two guide rails down the shaft, its wheel and motor under the roof, the cage stuck at the bottom in the dark.
  for (const rx of [T.x - 120, T.x + 120]) {
    if (rx < x0 - 10 || rx > x1 + 10) continue;
    ink(g, '#2c3036', () => g.rect(rx - 4, T.top, 8, TW_BOT - T.top), 1.1);
    for (let y = T.top + 20; y < TW_BOT; y += 36) ell(g, '#5a606a', rx, y, 1.4, 1.4);
    g.fillStyle = 'rgba(140,160,190,.18)';
    g.fillRect(rx - 3, T.top, 1.4, TW_BOT - T.top);
  }
  if (T.x + 170 > x0 && T.x - 170 < x1) {
    // The wheel and its motor, off to the side of the hole the rope comes down.
    const wx = T.x + 70;
    const wy = T.top + 34;
    ink(g, '#22262c', () => g.rect(wx - 26, T.top + 2, 52, 14), 1.2);
    ink(g, '#2e3238', () => g.arc(wx, wy, 22, 0, TAU), 1.6);
    ink(g, '#16181c', () => g.arc(wx, wy, 6, 0, TAU), 1);
    g.strokeStyle = '#5a606a';
    g.lineWidth = 1.6;
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + 0.3;
      g.moveTo(wx + Math.cos(a) * 6, wy + Math.sin(a) * 6);
      g.lineTo(wx + Math.cos(a) * 20, wy + Math.sin(a) * 20);
    }
    g.stroke();
    // Its cables, slack now, hanging down into the dark.
    line(g, '#15171a', 1.6, [[wx + 20, wy], [wx + 22, TW_BOT]]);
    line(g, '#15171a', 1.6, [[wx - 20, wy], [wx - 24, 520]]);
    // The cage at the bottom: a steel frame with mesh, faintly lit by a red lamp.
    ink(g, '#1a1c20', () => g.rect(T.x - 90, 470, 180, 90), 1.4);
    g.strokeStyle = 'rgba(80,86,96,.5)';
    g.lineWidth = 0.8;
    for (let k = 0; k < 18; k++) {
      g.beginPath();
      g.moveTo(T.x - 90 + k * 10, 470);
      g.lineTo(T.x - 90 + k * 10, 560);
      g.stroke();
    }
    glow(g, '200,40,30', T.x + 80, 480, 40, 0.25);
    ell(g, '#ff3a2a', T.x + 80, 480, 2, 2);
  }
  // Floor numbers and signs on the back wall, by each landing.
  const signs = [
    [90, '5', 'OFFICE'],
    [200, '4', 'BOTTLES'],
    [310, '3', 'STORES'],
    [420, '2', 'BOTTLING'],
  ];
  for (const [y, n, word] of signs) {
    for (const sx of [W + 140, G - 160]) {
      if (sx < x0 - 40 || sx > x1 + 40) continue;
      if (n === '2' && sx < T.x) continue;
      g.fillStyle = 'rgba(230,220,190,.55)';
      g.font = FONT(26, 900);
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      g.fillText(n, sx, y - 54);
      g.font = FONT(6, 900);
      g.fillText(word, sx, y - 44);
    }
  }
  if (T.x > x0 - 80 && T.x < x1 + 80) {
    ink(g, '#d8ccaa', () => g.rect(T.x - 52, T.floors[1] - 70, 104, 22), 1.2);
    g.fillStyle = '#2a2018';
    g.font = FONT(6.4, 900);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('GOODS HOIST · 2000 KG', T.x, T.floors[1] - 63);
    g.fillText('NO RIDING ON THE HOIST', T.x, T.floors[1] - 55);
  }
  // Fire buckets on hooks and a hose reel, the one splash of red.
  if (W + 200 > x0 && W + 200 < x1) {
    const fy = T.floors[2] - 30;
    for (let k = 0; k < 3; k++) {
      ink(g, '#b8261c', () => pts(g, [[W + 180 + k * 16, fy], [W + 192 + k * 16, fy], [W + 190 + k * 16, fy + 14], [W + 182 + k * 16, fy + 14]]), 1);
    }
    g.fillStyle = '#e8e2d2';
    g.font = FONT(5, 900);
    g.textAlign = 'center';
    g.fillText('FIRE', W + 202, fy - 4);
  }
  // The outer wall, cut through: brick in section (hatched), a window gap on every floor above the second, a sill and a lintel.
  if (W + 40 > x0 && W - 40 < x1) {
    g.fillStyle = '#2a1c18';
    g.fillRect(W - 40, TW_TOP, 40, TW_BOT - TW_TOP);
    g.strokeStyle = 'rgba(0,0,0,.45)';
    g.lineWidth = 1;
    for (let k = TW_TOP; k < TW_BOT + 40; k += 7) {
      g.beginPath();
      g.moveTo(W - 40, k);
      g.lineTo(W, k - 40);
      g.stroke();
    }
    for (const y of T.floors) {
      const top = y - 88;
      g.fillStyle = vfade(g, top, y - 6, [[0, '#0e1a30'], [1, '#18263e']]);
      g.fillRect(W - 40, top, 40, y - 6 - top);
      ink(g, '#6e6a62', () => g.rect(W - 44, y - 8, 48, 6), 1);
      ink(g, '#6e6a62', () => g.rect(W - 44, top - 6, 48, 6), 1);
    }
    line(g, INK, 2, [[W, TW_TOP], [W, TW_BOT]]);
    line(g, INK, 2, [[W - 40, TW_TOP], [W - 40, TW_BOT]]);
  }
  // The glass wall into the hall: a steel frame in section; wired glass on 3, 4 and 5; open on 2.
  if (G + 20 > x0 && G - 20 < x1) {
    ink(g, '#2a2e34', () => g.rect(G - 6, TW_TOP, 12, 420 - 96 - TW_TOP), 1.4);
    for (const y of T.floors) ink(g, '#2a2e34', () => g.rect(G - 8, y - 6, 16, 10), 1.2);
    ink(g, '#2a2e34', () => g.rect(G - 8, 420 - 104, 16, 12), 1.2);
  }
}
export const towerSprite = (T, i) => {
  const x0 = T.wall - 400 + i * 400;
  return sprite(`tower${i}`, [x0, TW_TOP, 400, TW_BOT - TW_TOP], (g) => {
    g.save();
    g.beginPath();
    g.rect(x0, TW_TOP, 400, TW_BOT - TW_TOP);
    g.clip();
    paintTower(g, T, x0 - 10, x0 + 410);
    g.restore();
  });
};
// Behind the floors (mine.js calls it where the old mouth was).
export function drawTowerWorld(g, T, l, right) {
  for (let i = 0; i < 4; i++) {
    const x0 = T.wall - 400 + i * 400;
    if (x0 + 400 < l || x0 > right) continue;
    stamp(g, towerSprite(T, i));
  }
}

// ---------- Live in the tower ----------
// The panes: whole until a man goes through (factory remembers which, by the side and the floor).
const broken = new Set();
export const resetTower = () => broken.clear();
// A pane of glass in a gap, whole or in shards. side 'L' (the outer wall) or 'R' (the hall's).
function pane(g, x, y, h, gone, now, side) {
  if (!gone) {
    g.fillStyle = side === 'L' ? 'rgba(150,180,220,.18)' : 'rgba(150,180,200,.22)';
    g.fillRect(x - 2, y, 4, h);
    g.fillStyle = 'rgba(230,240,255,.5)';
    g.fillRect(x - 0.6, y + h * 0.15, 1.2, h * 0.5);
    if (side === 'R') {
      g.strokeStyle = 'rgba(40,44,50,.6)';
      g.lineWidth = 0.6;
      for (let k = y + 4; k < y + h; k += 6) {
        g.beginPath();
        g.moveTo(x - 2, k);
        g.lineTo(x + 2, k + 3);
        g.stroke();
      }
    }
    return;
  }
  // What's left in the frame: jagged teeth top and bottom.
  g.fillStyle = 'rgba(190,210,235,.55)';
  for (const [y0, d] of [[y, 1], [y + h, -1]]) {
    g.beginPath();
    g.moveTo(x - 2, y0);
    g.lineTo(x + 2, y0);
    g.lineTo(x + 1, y0 + d * (8 + Math.sin(x + y0) * 4));
    g.lineTo(x - 1, y0 + d * 4);
    g.closePath();
    g.fill();
  }
  void now;
}
// Lamps: caged bulbs on cords from each landing's ceiling, swinging a little; the one by the hole swings hard after the blast.
const LAMPS = [
  [-1080, 0], [-430, 0], [-1060, 110], [-450, 110], [-1090, 220], [-420, 220], [-560, 330],
];
export function drawTowerLive(g, T, camp, l, right, now) {
  // Through the outer wall's gaps: falling snow outside, and the panes.
  for (const y of T.floors) {
    const top = y - 88;
    pane(g, T.wall - 20, top, y - 6 - top, broken.has('L' + y), now, 'L');
    pane(g, T.glass, top + 2, y - 8 - top, broken.has('R' + y), now, 'R');
  }
  for (let i = 0; i < 26; i++) {
    const fx = T.wall - 40 + ((i * 0.618) % 1) * 36;
    const fy = ((i * 0.41 + now / 4200) % 1) * 600 - 60;
    g.fillStyle = 'rgba(235,242,252,.7)';
    g.fillRect(fx + Math.sin(now / 700 + i) * 3, fy, 1.4, 1.4);
  }
  // The lamps.
  for (const [lx, ly] of LAMPS) {
    if (lx < l - 60 || lx > right + 60) continue;
    const sw = Math.sin(now / 900 + lx) * 0.06;
    const len = 34;
    const bx = lx + Math.sin(sw) * len;
    const by = ly + Math.cos(sw) * len - 10;
    line(g, '#111214', 1, [[lx, ly - 10], [bx, by]]);
    const flick = 0.85 + 0.1 * Math.sin(now / 70 + lx) * (Math.sin(now / 1900 + lx) > 0.92 ? 3 : 0.3);
    glow(g, '255,200,120', bx, by + 6, 70, 0.22 * flick, 54);
    ink(g, '#ffe0a0', () => g.arc(bx, by + 4, 3.4, 0, TAU), 0.8);
    g.strokeStyle = INK;
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(bx - 4, by + 1);
    g.lineTo(bx - 4, by + 8);
    g.moveTo(bx + 4, by + 1);
    g.lineTo(bx + 4, by + 8);
    g.arc(bx, by + 8, 4, 0, Math.PI);
    g.stroke();
  }
  // The alarm's red beacon turning on the hall's wall, sweeping over the shaft, once the blast has woken everyone.
  const a = now / 260;
  const bx = T.glass - 26;
  const by = T.floors[0] - 70;
  ink(g, '#2a2e34', () => g.rect(bx - 6, by + 4, 12, 6), 1);
  ink(g, '#c8261c', () => g.arc(bx, by + 2, 6, Math.PI, 0), 1);
  const beam = (Math.cos(a) + 1) / 2;
  glow(g, '255,60,40', bx, by, 26, 0.35 + beam * 0.3);
  glow(g, '255,60,40', bx + Math.cos(a) * 160, by + 40 + Math.abs(Math.sin(a)) * 60, 120, 0.05 + beam * 0.05);
  void camp;
}
// Over everyone: moonlight down the hole, snow falling through it, smoke still curling under the roof, dust in the lamps' light.
// Marks the panes a man went through from the room's flyers (a tower man's flyer has his scream, `s`).
export function drawTowerOver(g, T, view, now, camp) {
  for (const f of camp?.fy ?? []) {
    if (!f.s || f.t > 2) continue;
    const y = T.floors.find((v) => Math.abs(f.y - v) < 30);
    if (y !== undefined && (f.x <= T.wall + 2 || f.x >= T.glass - 2)) broken.add((f.d < 0 ? 'L' : 'R') + y);
  }
  if (view.t > T.bottom + 60) return;
  const hx = T.x;
  // The shaft of moonlight: a soft column widening down, drawn as a stack of faint glows.
  for (let k = 0; k < 9; k++) {
    const y = T.top + k * 50;
    glow(g, '170,190,230', hx + k * 3, y, 40 + k * 8, 0.06 * (1 - k / 10), 30);
  }
  for (let i = 0; i < 40; i++) {
    const u = (i * 0.618) % 1;
    const sp = 0.6 + ((i * 0.37) % 1) * 0.8;
    const y = T.top + (((now / 1000) * 46 * sp + i * 37) % 460);
    const spread = (y - T.top) * 0.18 + 16;
    const x = hx + (u - 0.5) * spread * 2 + Math.sin(now / 800 + i) * 5;
    g.fillStyle = `rgba(240,246,255,${(0.75 * (1 - (y - T.top) / 520)).toFixed(2)})`;
    g.fillRect(x, y, 1.6, 1.6);
  }
  for (let i = 0; i < 8; i++) {
    const a = ((now + i * 1100) % 8800) / 8800;
    glow(g, '110,104,98', hx - 120 + i * 34 + Math.sin(a * 5 + i) * 14, T.top + 14 + Math.sin(a * 3 + i) * 8, 30 + a * 30, 0.18 * Math.sin(a * Math.PI));
  }
}

// ---------- The rope ----------
// hw: the room's [mode, len, th*1000, floor] (mode 1 on it, 2 at its end, 0 let go). you: your drawn feet. Let go, the rope swings
// back under its hole and settles.
let lastMode = 1;
let letGoAt = 0;
let letGoTh = 0;
export function drawRope(g, T, hw, you, f, now) {
  if (!hw) return;
  const ax = T.x;
  const ay = T.top - 6;
  // The anchor: the rope over a bent beam at the hole's lip, a sling and a shackle.
  ink(g, '#3a3e44', () => g.rect(ax - 18, ay - 4, 36, 6), 1.1);
  ink(g, '#c9a24a', () => g.arc(ax, ay + 4, 3.4, 0, TAU), 1);
  const ropeC = '#c8b88a';
  const draw = (pts) => {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const [c, w] of [[INK, 3.4], [ropeC, 1.8]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.stroke();
    }
    // Twist marks.
    g.strokeStyle = 'rgba(90,70,40,.6)';
    g.lineWidth = 0.8;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      const n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 6);
      for (let k = 0; k < n; k++) {
        const u = k / n;
        const x = mix(x0, x1, u);
        const y = mix(y0, y1, u);
        g.beginPath();
        g.moveTo(x - 1, y - 1);
        g.lineTo(x + 1, y + 1);
        g.stroke();
      }
    }
    g.lineCap = 'butt';
  };
  const mode = hw[0];
  if (mode && you) {
    lastMode = mode;
    const hand = ropeHand();
    const hx = you[0] + hand[0] * f;
    const hy = you[1] + hand[1];
    // From the anchor to his hand, then on through the harness at his hip and the tail hanging under him, swinging behind.
    const th = (hw[2] ?? 0) / 1000;
    const tail = 36 + Math.sin(now / 600) * 2;
    draw([[ax, ay + 4], [hx, hy]]);
    draw([[you[0] - f * 2, you[1] - 18], [you[0] - f * 6 - Math.sin(th) * tail, you[1] - 18 + Math.cos(th) * tail], [you[0] - f * 8 - Math.sin(th) * tail * 1.4 + Math.sin(now / 500) * 3, you[1] - 18 + tail * 1.5]]);
    return;
  }
  // Let go: it swings back under the hole and dies away.
  if (lastMode) {
    lastMode = 0;
    letGoAt = now;
    letGoTh = you ? Math.atan2(you[0] - ax, Math.max(1, you[1] - ay)) : 0;
  }
  const len = T.bottom - T.top + 30;
  const e = (now - letGoAt) / 1000;
  const th = letGoTh * Math.exp(-e * 0.5) * Math.cos(e * 2.2);
  const ex = ax + Math.sin(th) * len;
  const ey = ay + Math.cos(th) * len;
  const mx = ax + Math.sin(th * 0.7) * len * 0.55;
  const my = ay + len * 0.55;
  const pts = [];
  for (let k = 0; k <= 12; k++) {
    const u = k / 12;
    const a = mix(ax, mx, u * 2 > 1 ? 1 : u * 2);
    const b = mix(ay + 4, my, u * 2 > 1 ? 1 : u * 2);
    pts.push(u <= 0.5 ? [a, b] : [mix(mx, ex, (u - 0.5) * 2), mix(my, ey, (u - 0.5) * 2)]);
  }
  draw(pts);
  // The frayed end.
  for (let k = -1; k <= 1; k++) line(g, ropeC, 0.8, [[ex, ey], [ex + k * 2.4, ey + 5]]);
}
export const resetRope = () => {
  lastMode = 1;
  letGoAt = 0;
};
