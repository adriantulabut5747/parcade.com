// Area 1, The Mine (Adrian, Nov 15; docs/mine.md): The Boss's gold mine behind a front business. Adrian picked "The front business" (Nov
// 15, after rejecting a stock cave with lava): from the mouth it's the CROWN OLIVE OIL CO., a warm warehouse built over the old workings
// (cream plaster, olive-green boards, a sunny olive-grove mural inside a mountain, shelves of tins, pendant lamps), standing on stilts
// over the dark; behind a shelf that swings open, the real business: black, lit only in pools, gold. No lava: a fall goes down into the
// dark under the floors. Built to docs/art-upgrade.md: floors darkest with the brightest line along every top, light behind the play
// plane, contact shadows, small things moving. The wall is baked in pieces and only a few are kept (`wallChunk`), the rest are sprites.
// Every shape, colour, spot, sign and gag here is mine, unconfirmed (Adrian's: the front business, funny, lots of details that make
// sense, the accident board, the barrels/cart, no lava, no common cave).
import { INK, sprite, stamp } from './heroes.js';
import { play } from './audio.js';
import { ROOF_GAP, TOWER } from './campaign.js';
import { drawTowerLive, drawTowerWorld, towerFloorSprite } from './factory.js';

const TAU = Math.PI * 2;
// art.js's (not imported, art.js imports this file).
const LAVA_Y = 492;
const ROOF_RISE = 290;
const BOTTOM = LAVA_Y + 40;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
function seeded(n) {
  let s = Math.max(1, Math.floor(Math.abs(n)) % 2147483646);
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const FONT = (px, w = 800) => `${w} ${px}px Sora, system-ui, sans-serif`;
// The warehouse's front wall (its loading door), and where the shelf swings open into the real business.
const MOUTH = -40;
// Nov 16: the hall starts at the hoist tower's glass wall (factory.js draws the tower); MOUTH is only the old storefront's doorway now.
// Called lazily: campaign.js imports this file, so TOWER isn't there yet while this one loads.
// Nov 16 (docs/club.md): the warehouse is gone, the club and its wine cellar stand in front of the mine now; the mine starts at SECRET.
const hall = () => SECRET;
const SECRET = 3470;

// ---------- Palette ----------
const ROCK_TOP = '#33261b';
const ROCK = '#1c1510';
const ROCK_DEEP = '#0f0b08';
const CRACK = '#070504';
const WOOD_LIT = '#9a6c3c';
const WOOD = '#6a4a2c';
const WOOD_DARK = '#3e2a18';
const IRON = '#45423e';
const IRON_LIT = '#8a857c';
const RUST = '#7a4626';
const TOPLINE = '#f2dcaa';
const GILT = '#e6b53e';

// ---------- Small painters ----------
function path(g, pts) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
}
function inkFill(g, fill, draw, w = 1.4, edge = INK) {
  g.beginPath();
  draw();
  g.fillStyle = fill;
  g.fill();
  if (w) {
    g.strokeStyle = edge;
    g.lineWidth = w;
    g.lineJoin = 'round';
    g.stroke();
  }
}
const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
const vfade = (g, y0, y1, stops) => {
  const f = g.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([u, c]) => f.addColorStop(clamp(u, 0, 1), c));
  return f;
};
// A soft flattened shadow on the ground under a prop (art-upgrade: nothing floats).
function contact(g, x, y, w, a = 0.55) {
  g.save();
  g.translate(x, y + 1);
  g.scale(1, 0.16);
  const f = g.createRadialGradient(0, 0, 0, 0, 0, w);
  f.addColorStop(0, `rgba(0,0,0,${a})`);
  f.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = f;
  g.beginPath();
  g.arc(0, 0, w, 0, TAU);
  g.fill();
  g.restore();
}
// A squared timber: lit on its left, grain, an iron band or two. Vertical from top to bot.
function post(g, x, top, bot, w = 10, r = Math.random, bands = true) {
  inkFill(g, WOOD, () => g.rect(x - w / 2, top, w, bot - top), 1.3);
  g.fillStyle = WOOD_LIT;
  g.fillRect(x - w / 2 + 0.8, top + 0.8, w * 0.28, bot - top - 1.6);
  g.fillStyle = 'rgba(0,0,0,.28)';
  g.fillRect(x + w * 0.22, top + 0.8, w * 0.26, bot - top - 1.6);
  g.strokeStyle = 'rgba(30,18,8,.45)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let k = 0; k < 3; k++) {
    const gx = x - w / 2 + 2 + r() * (w - 4);
    g.moveTo(gx, top + 4 + r() * 10);
    g.lineTo(gx + (r() - 0.5) * 2, bot - 4 - r() * 10);
  }
  g.stroke();
  if (bands) {
    for (const by of [top + 8, bot - 12]) {
      inkFill(g, IRON, () => g.rect(x - w / 2 - 0.6, by, w + 1.2, 3.2), 0.8);
      ell(g, IRON_LIT, x - w * 0.25, by + 1.6, 0.8, 0.8);
      ell(g, IRON_LIT, x + w * 0.25, by + 1.6, 0.8, 0.8);
    }
  }
}
// A horizontal beam (or plank), lit on top.
function beam(g, x0, y, x1, h = 9, color = WOOD) {
  inkFill(g, color, () => g.rect(x0, y, x1 - x0, h), 1.3);
  g.fillStyle = 'rgba(255,220,170,.28)';
  g.fillRect(x0 + 1, y + 0.8, x1 - x0 - 2, 1.4);
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.fillRect(x0 + 1, y + h - 2.4, x1 - x0 - 2, 1.6);
}
// A weathered board with painted letters and nails. lines: one or two lines of text.
function board(g, cx, y, w, h, lines, { fill = '#b8945e', ink = '#2a1a0e', tilt = 0, size = 9 } = {}) {
  g.save();
  g.translate(cx, y + h / 2);
  g.rotate(tilt);
  inkFill(g, fill, () => g.rect(-w / 2, -h / 2, w, h), 1.4);
  g.fillStyle = 'rgba(255,240,210,.25)';
  g.fillRect(-w / 2 + 1, -h / 2 + 1, w - 2, 1.4);
  g.strokeStyle = 'rgba(60,36,16,.35)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let k = 1; k < 3; k++) {
    g.moveTo(-w / 2 + 2, -h / 2 + (h * k) / 3);
    g.lineTo(w / 2 - 2, -h / 2 + (h * k) / 3 + 0.6);
  }
  g.stroke();
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = FONT(size);
  lines.forEach((t, i) => g.fillText(t, 0, (i - (lines.length - 1) / 2) * (size + 2)));
  for (const nx of [-w / 2 + 3, w / 2 - 3]) ell(g, '#2a2420', nx, -h / 2 + 3, 0.9, 0.9);
  g.restore();
}
// A crate with a stencil.
function crate(g, x, y, w, h, stencil, r = Math.random) {
  inkFill(g, '#8a6a42', () => g.rect(x, y - h, w, h), 1.4);
  g.fillStyle = 'rgba(255,230,190,.22)';
  g.fillRect(x + 1, y - h + 1, w - 2, 1.4);
  g.fillStyle = 'rgba(0,0,0,.18)';
  g.fillRect(x + w - 5, y - h + 1, 4, h - 2);
  g.strokeStyle = 'rgba(40,24,10,.6)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x + 3, y - h + 3);
  g.lineTo(x + w - 3, y - 3);
  for (let k = 1; k < 3; k++) {
    g.moveTo(x + 1, y - h + (h * k) / 3);
    g.lineTo(x + w - 1, y - h + (h * k) / 3 + (r() - 0.5));
  }
  g.stroke();
  if (stencil) {
    g.fillStyle = 'rgba(30,18,8,.82)';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const lines = stencil.split('\n');
    const size = Math.min(8, (w - 6) / Math.max(...lines.map((l) => l.length)) * 1.7);
    g.font = FONT(size);
    lines.forEach((t, i) => g.fillText(t, x + w / 2, y - h / 2 + (i - (lines.length - 1) / 2) * (size + 1.5)));
  }
}
// A mine lantern: a glass with a cage and a flame, hung from its bail. Its glow is live (LAMPS).
function lantern(g, x, y) {
  g.strokeStyle = INK;
  g.lineWidth = 1;
  g.beginPath();
  g.arc(x, y - 9, 4, Math.PI, 0);
  g.stroke();
  inkFill(g, IRON, () => g.rect(x - 4.5, y - 8, 9, 2.5), 0.9);
  inkFill(g, '#ffe7a6', () => g.roundRect(x - 3.6, y - 5.8, 7.2, 9, 2), 0.9);
  ell(g, '#fff8dc', x, y - 1.6, 1.5, 2.6);
  g.strokeStyle = 'rgba(40,36,30,.8)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(x, y - 6);
  g.lineTo(x, y + 3);
  g.moveTo(x - 3.6, y - 1);
  g.lineTo(x + 3.6, y - 1);
  g.stroke();
  inkFill(g, IRON, () => g.rect(x - 4.5, y + 3, 9, 2.4), 0.9);
}



// Rock packed with lumps over a box (the caller clips to its shape): each lit underneath by the bulbs (or on top, `lit: 'top'`), dark on
// the other side, its edge faint. For the fallen roofs and the shaft's walls.
function lumpsIn(g, r, x0, y0, x1, y1, tones, lit = 'under', scale = 1) {
  for (const size of [34 * scale, 20 * scale, 11 * scale]) {
    for (let y = y0 + r() * size; y < y1 + size; y += size * 1.3) {
      for (let x = x0 - size + r() * size; x < x1 + size; x += size * (1.4 + r() * 0.8)) {
        const w = size * (0.8 + r() * 0.5);
        const h = w * (0.55 + r() * 0.25);
        const a = (r() - 0.5) * 0.6;
        ell(g, tones[Math.floor(r() * tones.length)], x, y, w, h, a);
        const up = lit === 'top' ? -1 : 1;
        ell(g, 'rgba(160,120,80,.14)', x - w * 0.15, y + up * h * 0.5, w * 0.7, h * 0.28, a);
        ell(g, 'rgba(0,0,0,.3)', x + w * 0.1, y - up * h * 0.5, w * 0.8, h * 0.3, a);
        g.strokeStyle = 'rgba(8,6,4,.45)';
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(x, y, w, h, a, 0, TAU);
        g.stroke();
      }
    }
  }
}


// Olive oil, as sold: a green tin with a gold crown label, a green glass bottle.
function tin(g, x, y, s = 1) {
  inkFill(g, '#56632f', () => g.rect(x - 4 * s, y - 10 * s, 8 * s, 10 * s), 0.8);
  g.fillStyle = '#e6c25a';
  g.fillRect(x - 4 * s + 0.6, y - 7 * s, 8 * s - 1.2, 3.6 * s);
  g.fillStyle = 'rgba(255,255,255,.22)';
  g.fillRect(x - 3 * s, y - 9.4 * s, 1.2 * s, 8.6 * s);
}
function bottle(g, x, y, s = 1) {
  inkFill(g, '#3e5a2a', () => {
    g.moveTo(x - 3 * s, y);
    g.lineTo(x - 3 * s, y - 9 * s);
    g.quadraticCurveTo(x - 3 * s, y - 12 * s, x - 1.2 * s, y - 13 * s);
    g.lineTo(x - 1.2 * s, y - 16 * s);
    g.lineTo(x + 1.2 * s, y - 16 * s);
    g.lineTo(x + 1.2 * s, y - 13 * s);
    g.quadraticCurveTo(x + 3 * s, y - 12 * s, x + 3 * s, y - 9 * s);
    g.lineTo(x + 3 * s, y);
    g.closePath();
  }, 0.7);
  g.fillStyle = '#efe2b8';
  g.fillRect(x - 2.4 * s, y - 7 * s, 4.8 * s, 3 * s);
  g.fillStyle = 'rgba(255,255,255,.3)';
  g.fillRect(x - 2.2 * s, y - 11 * s, 0.9 * s, 10 * s);
}
// A shelving rack against the wall, full: tins and bottles on every shelf, a few gaps.
function rack(g, x0, x1, top, bot, r) {
  const shelves = [];
  for (let y = bot - 4; y > top + 10; y -= 34) shelves.push(y);
  for (const px of [x0, x1]) {
    g.fillStyle = '#4a3420';
    g.fillRect(px - 3, top, 6, bot - top);
  }
  for (const sy of shelves) {
    for (let px = x0 + 8; px < x1 - 6; px += 10) {
      if (r() < 0.12) continue;
      if (r() < 0.5) tin(g, px, sy, 1);
      else bottle(g, px, sy, 0.9);
    }
    g.fillStyle = '#6a4a2c';
    g.fillRect(x0 - 3, sy, x1 - x0 + 6, 4);
    g.fillStyle = 'rgba(255,230,180,.3)';
    g.fillRect(x0 - 3, sy, x1 - x0 + 6, 1);
  }
}

// ---------- The backdrop: only dark, a faint warm haze high up (the walls carry the picture) ----------
export function mineBackdrop(g, view, left, top, wide, tall) {
  g.fillStyle = vfade(g, top, top + tall, [
    [0, '#0a0706'],
    [0.5, '#120d0a'],
    [1, '#030202'],
  ]);
  g.fillRect(left, top, wide, tall);
}

// ---------- The back wall, in baked pieces ----------
const CHUNK = 640;
const WALL_TOP = -240;
const WALL_BOT = 480;
// Pendant lamps in the warehouse (green enamel shades on the truss chords) and the pools of light in the real business.
const PENDANTS = [];
for (let x = 60; x < SECRET - 60; x += 260) if (x < 840 || x > 1520) PENDANTS.push(x);
const POOLS = [3600, 3812, 4110, 4450, 4720, 5010, 5330, 5650, 5900, 6200, 6520, 6820];
const TRUSS = 70;

// The warehouse wall between x0 and x1: trusses and plank roof above, cream plaster with timber, a rail, olive-green boards below, the
// wall fading into the dark under the floors; pendant lamps throwing a soft cone; and what hangs on it (WALL_DECOR).
function paintWarehouse(g, x0, x1) {
  const r = seeded(x0 * 7 + 31);
  // Roof: dark planks; truss chords; king posts and struts.
  g.fillStyle = '#20160e';
  g.fillRect(x0, WALL_TOP, x1 - x0, TRUSS - WALL_TOP);
  g.strokeStyle = 'rgba(0,0,0,.4)';
  g.lineWidth = 1;
  g.beginPath();
  for (let y = WALL_TOP + 8; y < TRUSS - 6; y += 13) {
    g.moveTo(x0, y);
    g.lineTo(x1, y);
  }
  g.stroke();
  // Plaster.
  g.fillStyle = vfade(g, TRUSS, 440, [
    [0, '#b8a07a'],
    [0.35, '#d2bd94'],
    [0.75, '#c7b089'],
    [1, '#8a7656'],
  ]);
  g.fillRect(x0, TRUSS, x1 - x0, 300 - TRUSS);
  // Stains, cracks and patches in it.
  for (let k = 0; k < (x1 - x0) / 40; k++) {
    const sx = x0 + r() * (x1 - x0);
    const sy = TRUSS + 20 + r() * 200;
    ell(g, r() < 0.5 ? 'rgba(120,90,50,.12)' : 'rgba(255,240,210,.12)', sx, sy, 8 + r() * 30, 5 + r() * 16, r());
  }
  g.strokeStyle = 'rgba(90,64,36,.35)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (let k = 0; k < (x1 - x0) / 120; k++) {
    let cx = x0 + r() * (x1 - x0);
    let cy = TRUSS + 30 + r() * 180;
    g.moveTo(cx, cy);
    for (let s = 0; s < 4; s++) {
      cx += (r() - 0.5) * 14;
      cy += 6 + r() * 10;
      g.lineTo(cx, cy);
    }
  }
  g.stroke();
  // Boards below the rail, olive green, worn pale along the top.
  g.fillStyle = '#5b6638';
  g.fillRect(x0, 300, x1 - x0, 150);
  g.strokeStyle = 'rgba(20,24,10,.55)';
  g.lineWidth = 1;
  g.beginPath();
  for (let px = x0 - (x0 % 18); px < x1; px += 18) {
    g.moveTo(px, 304);
    g.lineTo(px, 450);
  }
  g.stroke();
  g.fillStyle = 'rgba(230,220,170,.16)';
  for (let px = x0 - (x0 % 18); px < x1; px += 18) g.fillRect(px + 2, 304, 3, 140);
  beam(g, x0 - 2, 296, x1 + 2, 8, '#5a3e24');
  // Timber posts aligned with the trusses.
  for (let px = Math.ceil((x0 - 130) / 260) * 260 + 130 - 260; px < x1 + 20; px += 260) {
    if (px < hall()) continue;
    post(g, px, TRUSS, 450, 14, r, false);
  }
  // Trusses: bottom chord, king post, two struts, the ridge above.
  for (let px = Math.ceil(x0 / 260) * 260 - 260; px < x1 + 260; px += 260) {
    const cx = px + 130;
    g.strokeStyle = '#3a2816';
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(px, TRUSS);
    g.lineTo(cx, TRUSS - 70);
    g.lineTo(px + 260, TRUSS);
    g.moveTo(cx, TRUSS);
    g.lineTo(cx, TRUSS - 70);
    g.moveTo(cx, TRUSS);
    g.lineTo(cx - 60, TRUSS - 38);
    g.moveTo(cx, TRUSS);
    g.lineTo(cx + 60, TRUSS - 38);
    g.stroke();
    g.strokeStyle = 'rgba(200,150,90,.25)';
    g.lineWidth = 1.2;
    g.stroke();
  }
  beam(g, x0 - 2, TRUSS - 6, x1 + 2, 12, '#4a3420');
  // What hangs on the wall here.
  for (const d of WALL_DECOR) if (d.x + 420 > x0 && d.x - 420 < x1) paintDecor(g, d, r);
  // The pendant lamps: cord, enamel shade, bulb, and a soft cone of light down the wall (faint, behind the floors).
  for (const px of PENDANTS) {
    if (px < x0 - 160 || px > x1 + 160) continue;
    const cone = g.createLinearGradient(0, 130, 0, 420);
    cone.addColorStop(0, 'rgba(255,226,160,.22)');
    cone.addColorStop(1, 'rgba(255,226,160,0)');
    g.fillStyle = cone;
    g.beginPath();
    g.moveTo(px - 12, 130);
    g.lineTo(px + 12, 130);
    g.lineTo(px + 120, 420);
    g.lineTo(px - 120, 420);
    g.closePath();
    g.fill();
    g.strokeStyle = '#1a1410';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(px, TRUSS + 6);
    g.lineTo(px, 116);
    g.stroke();
    inkFill(g, '#3e5a34', () => {
      g.moveTo(px - 4, 116);
      g.lineTo(px + 4, 116);
      g.lineTo(px + 15, 129);
      g.lineTo(px - 15, 129);
      g.closePath();
    }, 1.1);
    g.fillStyle = 'rgba(255,255,255,.2)';
    g.fillRect(px - 2, 118, 2, 9);
    ell(g, '#fff4d0', px, 131, 4.2, 3);
  }
  // The wall goes on down past the floors into the dark under them.
  g.fillStyle = vfade(g, 400, WALL_BOT, [
    [0, 'rgba(6,4,3,0)'],
    [1, 'rgba(6,4,3,1)'],
  ]);
  g.fillRect(x0, 400, x1 - x0, WALL_BOT - 400);
}

// What hangs on the warehouse wall, by x.
const WALL_DECOR = [
  { k: 'portrait', x: 150 },
  { k: 'lettering', x: 430 },
  { k: 'clock', x: 640 },
  { k: 'mural', x: 1180 },
  { k: 'employee', x: 1890 },
  { k: 'chalk', x: 2230 },
  { k: 'racks', x: 2400 },
  { k: 'pinboard', x: 2740 },
  { k: 'racks', x: 3080 },
  { k: 'racks', x: 3300 },
];
function paintDecor(g, d, r0) {
  const r = seeded(d.x * 3 + 7);
  const { x } = d;
  if (d.k === 'portrait') {
    // OUR FOUNDER: The Boss in a gold frame, fedora and mustache, an olive branch in his hand.
    inkFill(g, '#c99a3a', () => g.rect(x - 34, 150, 68, 84), 1.6);
    inkFill(g, '#3a2e22', () => g.rect(x - 27, 157, 54, 62), 1);
    ell(g, '#dfae86', x, 196, 15, 14);
    inkFill(g, '#25262c', () => g.roundRect(x - 13, 172, 26, 12, 4), 1);
    inkFill(g, '#1c1d23', () => g.ellipse(x, 184, 21, 3, 0, 0, TAU), 1);
    g.fillStyle = '#7a1616';
    g.fillRect(x - 12, 179, 24, 3);
    ell(g, INK, x - 4, 196, 1.2, 1.8);
    ell(g, INK, x + 4, 196, 1.2, 1.8);
    inkFill(g, '#2b2622', () => g.ellipse(x, 203, 7, 2, 0, 0, TAU), 0.6);
    inkFill(g, '#26272e', () => g.rect(x - 16, 210, 32, 9), 0.8);
    g.strokeStyle = '#4a5a2a';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x + 16, 214);
    g.lineTo(x + 26, 198);
    g.stroke();
    for (let k = 0; k < 5; k++) ell(g, '#6a7a3a', x + 18 + k * 2, 210 - k * 3.4, 2.6, 1.2, -0.8);
    inkFill(g, '#e6d4a0', () => g.rect(x - 22, 224, 44, 8), 0.8);
    g.fillStyle = '#3a2a16';
    g.font = FONT(4.6);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('OUR FOUNDER', x, 228.2);
  } else if (d.k === 'lettering') {
    // Painted straight on the plaster.
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = 'rgba(70,82,40,.85)';
    g.font = FONT(22, 900);
    g.fillText('WE SELL OLIVE OIL', x, 176);
    g.font = FONT(10);
    g.fillText('ONLY OLIVE OIL', x, 204);
    g.fillStyle = 'rgba(200,180,140,.35)';
    g.fillRect(x - 130, 190, 260, 1);
  } else if (d.k === 'clock') {
    // A wall clock, stopped at a quarter past three.
    inkFill(g, '#5a3e24', () => g.arc(x, 190, 19, 0, TAU), 1.6);
    inkFill(g, '#efe6cf', () => g.arc(x, 190, 15, 0, TAU), 1);
    g.strokeStyle = '#2a1a0e';
    g.lineWidth = 0.8;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * 12, 190 + Math.sin(a) * 12);
      g.lineTo(x + Math.cos(a) * 14, 190 + Math.sin(a) * 14);
      g.stroke();
    }
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x, 190);
    g.lineTo(x + 10, 190);
    g.moveTo(x, 190);
    g.lineTo(x + 1, 182);
    g.stroke();
  } else if (d.k === 'mural') {
    // A sunny olive grove painted on the wall of a warehouse inside a mountain. Faded, cracked, a corner peeling.
    const w = 640;
    const top = 104;
    const h = 176;
    const L = x - w / 2;
    inkFill(g, '#5a3e24', () => g.rect(L - 8, top - 8, w + 16, h + 16), 1.6);
    g.save();
    g.beginPath();
    g.rect(L, top, w, h);
    g.clip();
    g.fillStyle = vfade(g, top, top + h, [
      [0, '#8ec0d0'],
      [0.55, '#e8d9a6'],
      [0.56, '#a8a65a'],
      [1, '#7a7a3e'],
    ]);
    g.fillRect(L, top, w, h);
    ell(g, '#f6dc7a', L + w * 0.78, top + 40, 26, 26);
    g.strokeStyle = 'rgba(246,220,122,.6)';
    g.lineWidth = 2;
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU;
      g.moveTo(L + w * 0.78 + Math.cos(a) * 32, top + 40 + Math.sin(a) * 32);
      g.lineTo(L + w * 0.78 + Math.cos(a) * 42, top + 40 + Math.sin(a) * 42);
    }
    g.stroke();
    g.fillStyle = '#9aa860';
    g.beginPath();
    g.moveTo(L, top + 104);
    g.quadraticCurveTo(L + w * 0.3, top + 70, L + w * 0.55, top + 98);
    g.quadraticCurveTo(L + w * 0.8, top + 80, L + w, top + 100);
    g.lineTo(L + w, top + h);
    g.lineTo(L, top + h);
    g.closePath();
    g.fill();
    // Rows of olive trees: twisted trunks, silver-green crowns.
    for (const [row, s, base] of [[0, 0.6, top + 108], [1, 0.85, top + 136], [2, 1.15, top + 172]]) {
      for (let tx = L + 20 + row * 24; tx < L + w; tx += 70 * s + r() * 20) {
        g.strokeStyle = '#5a4a2e';
        g.lineWidth = 4 * s;
        g.beginPath();
        g.moveTo(tx, base);
        g.quadraticCurveTo(tx - 6 * s, base - 14 * s, tx + 2 * s, base - 26 * s);
        g.stroke();
        for (let k = 0; k < 5; k++) ell(g, k % 2 ? '#8a9a5a' : '#a4b072', tx + (k - 2) * 9 * s, base - 30 * s - (k % 2) * 7 * s, 11 * s, 8 * s);
      }
    }
    // The faded paint and cracks.
    g.fillStyle = 'rgba(220,200,160,.32)';
    g.fillRect(L, top, w, h);
    g.strokeStyle = 'rgba(70,50,30,.4)';
    g.lineWidth = 0.8;
    g.beginPath();
    for (let k = 0; k < 9; k++) {
      let cx = L + r() * w;
      let cy = top + r() * h;
      g.moveTo(cx, cy);
      for (let s = 0; s < 4; s++) {
        cx += (r() - 0.5) * 24;
        cy += (r() - 0.5) * 18;
        g.lineTo(cx, cy);
      }
    }
    g.stroke();
    g.restore();
    inkFill(g, '#d2bd94', () => {
      g.moveTo(L + w, top + h);
      g.lineTo(L + w - 34, top + h);
      g.lineTo(L + w, top + h - 26);
      g.closePath();
    }, 0.8);
    // Its banner across the top.
    inkFill(g, '#56632f', () => g.rect(x - 170, top + 8, 340, 26), 1.2);
    g.fillStyle = '#f0d27a';
    g.font = FONT(13, 900);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('CROWN OLIVE OIL · PURE AS GOLD', x, top + 21.5);
  } else if (d.k === 'employee') {
    // EMPLOYEE OF THE MONTH, four months running: Ron, in every one a rock with a bow tie.
    g.fillStyle = 'rgba(60,40,20,.85)';
    g.font = FONT(9);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('EMPLOYEE OF THE MONTH', x, 150);
    for (let k = 0; k < 4; k++) {
      const fx = x - 108 + k * 72;
      inkFill(g, '#8a6a42', () => g.rect(fx - 26, 162, 52, 62), 1.4);
      inkFill(g, '#d8cba8', () => g.rect(fx - 21, 167, 42, 44), 0.8);
      inkFill(g, '#7a7468', () => g.ellipse(fx, 195, 13, 10, 0, 0, TAU), 1);
      ell(g, 'rgba(255,255,255,.2)', fx - 4, 191, 5, 3);
      inkFill(g, '#7a1616', () => {
        g.moveTo(fx - 5, 203);
        g.lineTo(fx, 205);
        g.lineTo(fx + 5, 203);
        g.lineTo(fx + 5, 208);
        g.lineTo(fx, 206);
        g.lineTo(fx - 5, 208);
        g.closePath();
      }, 0.5);
      g.fillStyle = '#2a1a0e';
      g.font = FONT(5.4);
      g.fillText('RON', fx, 217);
    }
  } else if (d.k === 'chalk') {
    // The price board.
    inkFill(g, '#5a3e24', () => g.rect(x - 52, 150, 104, 74), 1.6);
    inkFill(g, '#24302a', () => g.rect(x - 46, 156, 92, 62), 0.8);
    g.fillStyle = 'rgba(240,236,220,.85)';
    g.font = FONT(7, 700);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('TODAY:', x, 168);
    g.fillText('OLIVE OIL', x, 179);
    g.fillText('TOMORROW:', x, 195);
    g.fillText('OLIVE OIL', x, 206);
  } else if (d.k === 'pinboard') {
    // The staff room's notices.
    inkFill(g, '#a8784a', () => g.rect(x - 48, 140, 96, 76), 1.6);
    const notes = [
      [-26, 158, -0.06, ['STAFF', 'ROOM']],
      [18, 162, 0.05, ['DO NOT SAY', 'GOLD ON', 'THE PHONE']],
      [-20, 196, 0.04, ['CARDS', 'AFTER 5']],
      [22, 198, -0.08, ['WHO TOOK', 'MY HAT']],
    ];
    for (const [ox, oy, a, lines] of notes) {
      g.save();
      g.translate(x + ox, oy);
      g.rotate(a);
      inkFill(g, '#f2ead4', () => g.rect(-17, -12, 34, 24), 0.7);
      ell(g, '#b02a1a', 0, -10, 1.6, 1.6);
      g.fillStyle = '#2a1a0e';
      g.font = FONT(4.2);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      lines.forEach((t, i) => g.fillText(t, 0, (i - (lines.length - 1) / 2) * 5.4 + 1));
      g.restore();
    }
  } else if (d.k === 'racks') {
    rack(g, x - 90, x + 90, 120, 300, r);
  }
  void r0;
}

// The real business's wall: hewn rock and timber sets the whole way, then one sheet of dark over it with a soft hole cut for each caged
// bulb (one sheet, so neighbouring pools never cut hard edges into each other); the seam's pool warmer. Then the bulbs themselves.
function paintSecret(g, x0, x1) {
  const r = seeded(x0 * 5 + 77);
  g.fillStyle = '#0c0907';
  g.fillRect(x0, WALL_TOP, x1 - x0, WALL_BOT - WALL_TOP);
  lumpsIn(g, seeded(x0 + 3), x0 - 40, 40, x1 + 40, 470, ['#3a2c20', '#33271c', '#2c2118', '#40301f'], 'top', 2.2);
  for (const px of POOLS) {
    if (px < x0 - 260 || px > x1 + 260) continue;
    const sx = px + (r() - 0.5) * 60;
    post(g, sx - 80, 110, 470, 14, r);
    post(g, sx + 80, 110, 470, 14, r);
    beam(g, sx - 100, 98, sx + 100, 14, '#4a3420');
    g.strokeStyle = 'rgba(210,170,110,.3)';
    g.lineWidth = 1;
    g.beginPath();
    for (let k = 0; k < 14; k++) {
      const mx = px + (r() - 0.5) * 300;
      const my = 230 + (r() - 0.5) * 260;
      g.moveTo(mx, my);
      g.lineTo(mx + 6, my + 3);
    }
    g.stroke();
    for (let k = 0; k < 10; k++) ell(g, GILT, px + (r() - 0.5) * 280, 230 + (r() - 0.5) * 220, 1.4, 1.1);
  }
  // The dark, with the pools cut out of it.
  const c = document.createElement('canvas');
  c.width = g.canvas.width;
  c.height = g.canvas.height;
  const m = c.getContext('2d');
  m.setTransform(g.getTransform());
  m.fillStyle = '#050403';
  m.fillRect(x0 - 40, WALL_TOP, x1 - x0 + 80, WALL_BOT - WALL_TOP);
  m.globalCompositeOperation = 'destination-out';
  for (const px of POOLS) {
    if (px < x0 - 300 || px > x1 + 300) continue;
    const rad = px === 4110 ? 250 : 210;
    const f = m.createRadialGradient(px, 200, 0, px, 230, rad);
    f.addColorStop(0, 'rgba(0,0,0,1)');
    f.addColorStop(0.45, 'rgba(0,0,0,.8)');
    f.addColorStop(1, 'rgba(0,0,0,0)');
    m.fillStyle = f;
    m.fillRect(px - rad, 230 - rad, rad * 2, rad * 2);
  }
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(c, 0, 0);
  g.restore();
  // Warm light under each bulb, the bulbs and their cages.
  for (const px of POOLS) {
    if (px < x0 - 260 || px > x1 + 260) continue;
    const f = g.createRadialGradient(px, 110, 0, px, 180, px === 4110 ? 220 : 160);
    f.addColorStop(0, `rgba(255,200,120,${px === 4110 ? 0.2 : 0.12})`);
    f.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = f;
    g.fillRect(px - 240, 0, 480, 420);
    g.strokeStyle = '#1a1410';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(px, WALL_TOP);
    g.lineTo(px, 96);
    g.stroke();
    inkFill(g, '#2a2420', () => g.rect(px - 5, 94, 10, 4), 0.8);
    ell(g, '#fff0c4', px, 103, 4, 5);
    g.strokeStyle = '#2a2420';
    g.lineWidth = 0.8;
    g.beginPath();
    g.ellipse(px, 103, 5.4, 6.4, 0, 0, TAU);
    g.moveTo(px - 5.4, 103);
    g.lineTo(px + 5.4, 103);
    g.stroke();
  }
}

// The wall where the warehouse ends: the plaster broken open round the secret way in, the warehouse's last post.
function paintBreak(g) {
  const x = SECRET;
  const r = seeded(424);
  g.fillStyle = '#c7b089';
  g.beginPath();
  g.moveTo(x - 30, TRUSS);
  for (let y = TRUSS; y < 440; y += 16) g.lineTo(x - 2 + r() * 14, y);
  g.lineTo(x - 30, 440);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(40,28,16,.7)';
  g.lineWidth = 1.4;
  g.beginPath();
  for (let y = TRUSS; y < 440; y += 16) g.lineTo(x - 2 + r() * 14, y);
  g.stroke();
  post(g, x - 22, TRUSS, 450, 14, r, false);
}

// Own small cache: a piece is big, so only the last few stay (the shared sprites keep everything).
const chunks = new Map();
function wallChunk(i, k) {
  const key = `${i}|${k}`;
  let c = chunks.get(key);
  if (c) {
    chunks.delete(key);
    chunks.set(key, c);
    return c;
  }
  const x0 = i * CHUNK;
  c = document.createElement('canvas');
  c.width = Math.ceil(CHUNK * k);
  c.height = Math.ceil((WALL_BOT - WALL_TOP) * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-x0, -WALL_TOP);
  g.save();
  g.beginPath();
  g.rect(x0, WALL_TOP, CHUNK, WALL_BOT - WALL_TOP);
  g.clip();
  // (No warehouse since Nov 16: hall() is SECRET, so this only runs if it ever comes back.)
  if (x0 < SECRET && hall() < Math.min(SECRET, x0 + CHUNK)) {
    g.save();
    g.beginPath();
    g.rect(Math.max(x0, hall()), WALL_TOP, Math.min(SECRET, x0 + CHUNK) - Math.max(x0, hall()), WALL_BOT - WALL_TOP);
    g.clip();
    paintWarehouse(g, x0 - 40, x0 + CHUNK + 40);
    g.restore();
  }
  if (x0 + CHUNK > SECRET) {
    g.save();
    g.beginPath();
    g.rect(Math.max(x0, SECRET), WALL_TOP, x0 + CHUNK - Math.max(x0, SECRET), WALL_BOT - WALL_TOP);
    g.clip();
    paintSecret(g, Math.max(x0, SECRET) - 40, x0 + CHUNK + 40);
    g.restore();
    // The shelf's broken plaster belonged to the warehouse; the club's cellar wall is blown open there now (crown.js draws the hole).
    if (x0 < SECRET + 40 && hall() < SECRET) paintBreak(g);
  }
  g.restore();
  chunks.set(key, c);
  if (chunks.size > 4) chunks.delete(chunks.keys().next().value);
  return c;
}
function drawWall(g, l, right) {
  const m = g.getTransform();
  const k = clamp(Math.round(Math.hypot(m.a, m.b || 0) * 2) / 2 || 1, 1, 2);
  for (let i = Math.floor(Math.max(hall(), l) / CHUNK); i * CHUNK < Math.min(right, 6950); i++) {
    g.drawImage(wallChunk(i, k), i * CHUNK, WALL_TOP, CHUNK, WALL_BOT - WALL_TOP);
  }
}

// ---------- Floors ----------
// Plank decks on stilts over the dark: boards with the brightest line along the top, a rim joist with bolts, posts and cross braces going
// down into black, splintered boards at a broken end. Warm honey boards in the warehouse, dark old timber past the shelf. `scaffold`: the
// gold seam's trestle. `cage`: the lift. Outside the door, the road up to it: earth and grass.
export function mineFloorSprite(pl) {
  if (pl.tower) return towerFloorSprite(pl);
  const key = `minefl2${pl.x},${pl.y},${pl.w}${pl.cage ? 'c' : ''}`;
  if (pl.cage) return sprite(key, [pl.x - 30, pl.y - 470, pl.w + 60, 520], (g) => paintCage(g, pl));
  return sprite(key, [pl.x - 40, pl.y - 44, pl.w + 80, BOTTOM - pl.y + 44], (g) => (pl.scaffold ? paintScaffold(g, pl) : paintDeck(g, pl)));
}

function paintDeck(g, pl) {
  const r = seeded(pl.x * 31 + pl.y * 7 + 5000);
  const y = pl.y;
  const x1 = pl.x + pl.w;
  const secret = pl.x >= SECRET;
  const x0 = pl.x;
  const w = x1 - x0;
  // Stilts and braces into the dark.
  const legs = [];
  for (let px = x0 + 14; px < x1 - 6; px += 70 + r() * 40) legs.push(px);
  legs.push(x1 - 12);
  for (let i = 0; i + 1 < legs.length; i++) {
    for (const by of [y + 40, y + 110]) {
      g.strokeStyle = secret ? '#24180e' : '#3a2818';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(legs[i], by);
      g.lineTo(legs[i + 1], by + 55);
      g.moveTo(legs[i + 1], by);
      g.lineTo(legs[i], by + 55);
      g.stroke();
    }
  }
  for (const lx of legs) post(g, lx, y + 14, BOTTOM, 10, r, false);
  // Dark coming up the stilts from below.
  g.fillStyle = vfade(g, y + 20, y + 170, [
    [0, 'rgba(4,3,2,.2)'],
    [1, 'rgba(4,3,2,.95)'],
  ]);
  g.fillRect(x0 - 20, y + 20, w + 40, BOTTOM - y);
  // The rim joist, bolted.
  beam(g, x0 - 4, y + 7, x1 + 4, 12, secret ? '#3e2a18' : '#5a3e24');
  for (let px = x0 + 10; px < x1; px += 40) {
    ell(g, '#1a1410', px, y + 13, 1.6, 1.6);
    ell(g, 'rgba(255,230,180,.4)', px - 0.4, y + 12.6, 0.6, 0.6);
  }
  // Broken ends: splintered boards sticking out, one hanging off a nail.
  for (const [ex, dir] of [[x0, -1], [x1, 1]]) {
    // Floor 2's end in the hoist tower is cut clean at the shaft.
    if (ex < hall()) continue;
    for (let k = 0; k < 2; k++) {
      const len = 10 + r() * 16;
      const yy = y + 1 + k * 3;
      g.fillStyle = secret ? '#4a3420' : '#7a5634';
      g.beginPath();
      g.moveTo(ex, yy);
      g.lineTo(ex + dir * len, yy + 1);
      g.lineTo(ex + dir * (len - 4), yy + 3);
      g.lineTo(ex + dir * (len - 2), yy + 4);
      g.lineTo(ex, yy + 5);
      g.closePath();
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 0.8;
      g.stroke();
    }
    if (r() < 0.6) {
      g.save();
      g.translate(ex + dir * 6, y + 10);
      g.rotate(dir * (0.25 + r() * 0.3));
      inkFill(g, secret ? '#4a3420' : '#7a5634', () => g.rect(-3, 0, 6, 40 + r() * 20), 1);
      ell(g, '#1a1410', 0, 3, 1, 1);
      g.restore();
    }
  }
  topOf(g, { ...pl, x: x0, w, boards: true }, r, secret);
}

function topOf(g, pl, r, dark = false) {
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  const y = pl.y;
  if (pl.boards || pl.scaffold) {
    // Planks a hand thick, seams, nails; a joist end showing at each side.
    inkFill(g, '#5a3e24', () => g.rect(x0 - 4, y - 1, pl.w + 8, 9), 1.4);
    let px = x0 - 4;
    while (px < x1 + 4) {
      const len = 34 + r() * 40;
      const tone = (dark ? ['#4a3420', '#42301e', '#523a24'] : ['#8a6038', '#7e5632', '#946840'])[Math.floor(r() * 3)];
      g.fillStyle = tone;
      g.fillRect(px + 0.6, y, Math.min(len, x1 + 4 - px) - 1.2, 7);
      g.fillStyle = 'rgba(20,12,6,.8)';
      g.fillRect(px + len - 0.6, y, 1.2, 8);
      ell(g, '#2a2420', px + 3, y + 3.5, 0.8, 0.8);
      ell(g, '#2a2420', px + len - 3, y + 3.5, 0.8, 0.8);
      px += len;
    }
    for (const ex of [x0 - 4, x1 + 4]) {
      inkFill(g, WOOD, () => g.rect(ex - 5, y + 8, 10, 9), 1.2);
      ell(g, '#a07444', ex, y + 12.5, 3, 3);
      g.strokeStyle = 'rgba(60,36,16,.6)';
      g.lineWidth = 0.6;
      g.beginPath();
      g.arc(ex, y + 12.5, 1.6, 0, TAU);
      g.stroke();
    }
    g.fillStyle = TOPLINE;
    g.fillRect(x0 - 4, y - 1, pl.w + 8, 1.6);
    return;
  }
  // Gravel along the top, with a few nuggets.
  g.fillStyle = '#3e3022';
  g.fillRect(x0, y - 1, pl.w, 6);
  for (let px = x0 + 2; px < x1 - 2; px += 3 + r() * 5) {
    const s = 0.8 + r() * 1.6;
    ell(g, r() < 0.5 ? '#6a5640' : '#2a1f16', px, y + 1 + r() * 3, s * 1.3, s);
    if (r() < 0.03) ell(g, GILT, px, y + 1, 1.4, 1.1);
  }
  if (pl.rails) {
    // Sleepers, then the rail with its bright top.
    for (let px = x0 + 4; px < x1 - 4; px += 15) inkFill(g, '#3a2818', () => g.rect(px, y - 2, 10, 5), 0.8);
    inkFill(g, '#4a4642', () => g.rect(x0, y - 5, pl.w, 3.4), 1);
    g.fillStyle = '#ece4d4';
    g.fillRect(x0, y - 5, pl.w, 1.2);
    for (let px = x0 + 9; px < x1 - 4; px += 15) ell(g, '#1a1816', px, y - 1.5, 0.7, 0.7);
    return;
  }
  g.fillStyle = TOPLINE;
  g.fillRect(x0, y - 1, pl.w, 1.6);
}

// The scaffold up at the gold seam: a plank deck on trestles going down into the dark, cross-braced.
function paintScaffold(g, pl) {
  const r = seeded(pl.x * 13 + 77);
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  const y = pl.y;
  const legs = [x0 + 10, x0 + pl.w / 2, x1 - 10];
  for (let i = 0; i + 1 < legs.length; i++) {
    for (let by = y + 30; by < BOTTOM - 40; by += 70) {
      g.strokeStyle = WOOD_DARK;
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(legs[i], by);
      g.lineTo(legs[i + 1], by + 60);
      g.moveTo(legs[i + 1], by);
      g.lineTo(legs[i], by + 60);
      g.stroke();
      g.strokeStyle = INK;
      g.lineWidth = 0.8;
      g.stroke();
      beam(g, legs[i], by - 4, legs[i + 1], 6, WOOD_DARK);
    }
  }
  for (const lx of legs) post(g, lx, y + 6, BOTTOM, 10, r);
  // A rope coil and a bucket hanging off the side.
  g.strokeStyle = '#6a5236';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(x1 - 4, y + 8);
  g.lineTo(x1 + 8, y + 70);
  g.stroke();
  inkFill(g, '#5a5650', () => {
    g.moveTo(x1 + 2, y + 70);
    g.lineTo(x1 + 15, y + 70);
    g.lineTo(x1 + 13, y + 82);
    g.lineTo(x1 + 4, y + 82);
    g.closePath();
  }, 1);
  // Railing on the far side.
  g.fillStyle = WOOD_DARK;
  g.fillRect(x0, y - 22, pl.w, 2.4);
  for (let px = x0 + 4; px < x1; px += 26) g.fillRect(px, y - 22, 2.4, 22);
  topOf(g, pl, r);
}

// The lift's cage: a riveted steel floor, posts and a back mesh, its crosshead and pulley, the cable up the shaft, a brass plate.
function paintCage(g, pl) {
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  const y = pl.y;
  const top = y - 120;
  g.strokeStyle = 'rgba(160,150,130,.28)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (let k = -12; k < 30; k++) {
    g.moveTo(x0 + 8 + k * 10, top + 10);
    g.lineTo(x0 + 8 + k * 10 + 110, y);
    g.moveTo(x0 + 8 + k * 10 + 110, top + 10);
    g.lineTo(x0 + 8 + k * 10, y);
  }
  g.save();
  g.rect(x0 + 8, top + 10, pl.w - 16, y - top - 10);
  g.clip();
  g.stroke();
  g.restore();
  g.strokeStyle = '#1a1816';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo((x0 + x1) / 2, top - 14);
  g.lineTo((x0 + x1) / 2, top - 460);
  g.stroke();
  for (const px of [x0 + 6, x1 - 6]) {
    inkFill(g, IRON, () => g.rect(px - 3.5, top, 7, y - top), 1.2);
    g.fillStyle = IRON_LIT;
    g.fillRect(px - 2.8, top + 1, 1.4, y - top - 2);
  }
  inkFill(g, IRON, () => g.rect(x0, top - 6, pl.w, 10), 1.3);
  g.fillStyle = IRON_LIT;
  g.fillRect(x0 + 1, top - 5, pl.w - 2, 1.4);
  inkFill(g, '#2e2c2a', () => g.arc((x0 + x1) / 2, top - 14, 11, 0, TAU), 1.3);
  g.strokeStyle = IRON_LIT;
  g.lineWidth = 1;
  g.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU;
    g.moveTo((x0 + x1) / 2, top - 14);
    g.lineTo((x0 + x1) / 2 + Math.cos(a) * 9, top - 14 + Math.sin(a) * 9);
  }
  g.stroke();
  inkFill(g, '#c99a3a', () => g.rect((x0 + x1) / 2 - 30, top + 12, 60, 12), 1);
  g.fillStyle = '#2a1a0a';
  g.font = FONT(6.5);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('MANAGEMENT ONLY', (x0 + x1) / 2, top + 18.4);
  // The floor plate, riveted, and its frame underneath with a chain hanging.
  inkFill(g, '#5a5650', () => g.rect(x0 - 2, y - 1, pl.w + 4, 10), 1.4);
  for (let px = x0 + 4; px < x1; px += 12) ell(g, '#2a2826', px, y + 4, 0.9, 0.9);
  g.fillStyle = TOPLINE;
  g.fillRect(x0 - 2, y - 1, pl.w + 4, 1.6);
  inkFill(g, IRON, () => {
    g.moveTo(x0 + 6, y + 9);
    g.lineTo(x1 - 6, y + 9);
    g.lineTo((x0 + x1) / 2 + 10, y + 30);
    g.lineTo((x0 + x1) / 2 - 10, y + 30);
    g.closePath();
  }, 1.2);
  g.strokeStyle = '#1a1816';
  g.lineWidth = 1.2;
  for (let k = 0; k < 4; k++) {
    g.beginPath();
    g.ellipse((x0 + x1) / 2, y + 34 + k * 6, 2, 3.2, 0, 0, TAU);
    g.stroke();
  }
}

// ---------- The dash roofs: where the roof came down ----------
// Rock from high up down to the walls' underside (ROOF_GAP over the floor), the timber that failed, and in each a thing it caught: the
// drill rig (first), a cart wedged upside down (second). Inside, the low tunnel's dark back wall.
export const mineRoofSprite = (roof, i) =>
  sprite(`mineroof${roof.x},${roof.y},${roof.w},${i}`, [roof.x - 62, roof.y - ROOF_RISE - 52, roof.w + 124, ROOF_RISE + 56], (g) => paintRoof(g, roof, i));

function paintRoof(g, roof, i) {
  const r = seeded(roof.x * 3 + 911);
  const { x, w } = roof;
  const floor = roof.y;
  const low = floor - ROOF_GAP;
  const top = floor - ROOF_RISE - 30;
  g.fillStyle = vfade(g, low, floor, [
    [0, '#0a0706'],
    [1, '#1a120c'],
  ]);
  g.fillRect(x, low - 4, w, floor - low + 4);
  g.strokeStyle = 'rgba(0,0,0,.4)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let py = low + 6; py < floor - 4; py += 9 + r() * 5) {
    g.moveTo(x + r() * 20, py);
    g.lineTo(x + w - r() * 20, py + (r() - 0.5) * 3);
  }
  g.stroke();
  // The fallen mass, hanging from the roof like a fist of rock: a broken top lost in the roof, lumpy sides that narrow toward the
  // underside, the underside sagging a little but never below the walls.
  const under = [];
  for (let px = x - 14; px <= x + w + 14; px += 14) under.push([px, low - 2 - r() * 6 - (px < x || px > x + w ? 10 : 0)]);
  const sideL = [];
  const sideR = [];
  for (let k = 0; k <= 6; k++) {
    const py = lerp(top + 6, low - 12, k / 6);
    sideL.push([x - 14 - (1 - k / 6) * 26 + (r() - 0.5) * 12, py]);
    sideR.push([x + w + 14 + (1 - k / 6) * 26 + (r() - 0.5) * 12, py]);
  }
  const crest = [];
  for (let px = x - 44; px <= x + w + 44; px += 16) crest.push([px, top - r() * 14]);
  const mass = () => {
    g.moveTo(crest[0][0], crest[0][1]);
    for (const p of crest) g.lineTo(p[0], p[1]);
    for (const p of sideR) g.lineTo(p[0], p[1]);
    for (let k = under.length - 1; k >= 0; k--) g.lineTo(under[k][0], under[k][1]);
    for (let k = sideL.length - 1; k >= 0; k--) g.lineTo(sideL[k][0], sideL[k][1]);
    g.closePath();
  };
  g.beginPath();
  mass();
  g.fillStyle = vfade(g, top, low, [
    [0, '#0e0a08'],
    [0.7, ROCK],
    [1, ROCK_TOP],
  ]);
  g.fill();
  g.save();
  g.beginPath();
  mass();
  g.clip();
  lumpsIn(g, r, x - 50, top - 10, x + w + 50, low, ['#231a12', '#1c150f', '#2a1f16', '#18120d']);
  g.fillStyle = vfade(g, top, top + 60, [
    [0, 'rgba(8,6,4,.85)'],
    [1, 'rgba(8,6,4,0)'],
  ]);
  g.fillRect(x - 60, top - 20, w + 120, 80);
  g.restore();
  g.beginPath();
  for (let k = under.length - 1; k >= 0; k--) (k === under.length - 1 ? g.moveTo : g.lineTo).call(g, under[k][0], under[k][1]);
  g.strokeStyle = 'rgba(230,190,140,.3)';
  g.lineWidth = 1.2;
  g.stroke();
  // The set that failed: two posts splintered, the cap snapped in a V.
  const mid = x + w / 2;
  for (const [px, a] of [[x + 10, -0.08], [x + w - 10, 0.1]]) {
    g.save();
    g.translate(px, low + 1);
    g.rotate(a);
    post(g, 0, -60, 0, 11, r);
    g.fillStyle = WOOD_LIT;
    g.beginPath();
    g.moveTo(-5.5, 0);
    g.lineTo(-2, 6);
    g.lineTo(0.5, 1);
    g.lineTo(3, 7);
    g.lineTo(5.5, 0);
    g.closePath();
    g.fill();
    g.restore();
  }
  for (const s of [-1, 1]) {
    g.save();
    g.translate(mid + s * 4, low - 14);
    g.rotate(s * 0.22);
    beam(g, s < 0 ? -w / 2 + 6 : 0, 0, s < 0 ? 0 : w / 2 - 6, 11);
    g.restore();
  }
  if (i === 0) {
    // The drill rig, jammed: an iron body with a gauge and a wheel, its bit driven up into the rock, hung on chains, with a tag.
    const dx = mid - 28;
    const dy = low - 8;
    g.strokeStyle = '#1a1816';
    g.lineWidth = 1.4;
    for (const cx of [dx + 6, dx + 50]) {
      g.beginPath();
      for (let k = 0; k < 5; k++) g.ellipse(cx, dy - 34 - k * 6, 1.8, 3, 0, 0, TAU);
      g.stroke();
    }
    inkFill(g, '#7a3a22', () => g.roundRect(dx, dy - 26, 56, 22, 4), 1.6);
    g.fillStyle = 'rgba(255,200,150,.25)';
    g.fillRect(dx + 2, dy - 25, 52, 2);
    inkFill(g, '#d9cfbc', () => g.arc(dx + 14, dy - 15, 6, 0, TAU), 1.2);
    g.strokeStyle = '#a02a1a';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(dx + 14, dy - 15);
    g.lineTo(dx + 18, dy - 19);
    g.stroke();
    inkFill(g, IRON, () => g.arc(dx + 40, dy - 15, 7, 0, TAU), 1.2);
    g.strokeStyle = IRON_LIT;
    g.beginPath();
    g.moveTo(dx + 33, dy - 15);
    g.lineTo(dx + 47, dy - 15);
    g.moveTo(dx + 40, dy - 22);
    g.lineTo(dx + 40, dy - 8);
    g.stroke();
    inkFill(g, IRON, () => g.rect(dx + 25, dy - 50, 6, 24), 1.2);
    g.strokeStyle = IRON_LIT;
    g.lineWidth = 0.8;
    g.beginPath();
    for (let k = 0; k < 5; k++) {
      g.moveTo(dx + 25, dy - 48 + k * 5);
      g.lineTo(dx + 31, dy - 46 + k * 5);
    }
    g.stroke();
    g.strokeStyle = '#3a2a1a';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(dx + 50, dy - 6);
    g.lineTo(dx + 58, dy + 4);
    g.stroke();
    board(g, dx + 62, dy + 3, 34, 14, ['OUT OF', 'ORDER'], { fill: '#e8dcc0', size: 5.5, tilt: 0.18 });
  } else {
    // A cart caught upside down in the fall, wheels in the air, and a sign that says the obvious.
    g.save();
    g.translate(mid, low - 10);
    g.rotate(Math.PI + 0.12);
    cartBody(g);
    for (const wx of [-13, 13]) wheel(g, wx, -4, 0.3);
    g.restore();
    board(g, x + w - 40, low - 2, 46, 14, ['TRACK', 'CLOSED'], { fill: '#d8b46a', size: 5.5, tilt: -0.1 });
  }
}

// ---------- The carts (the road's rollers) ----------
function cartBody(g) {
  inkFill(g, RUST, () => {
    g.moveTo(-21, -30);
    g.lineTo(21, -30);
    g.lineTo(17, -7);
    g.lineTo(-17, -7);
    g.closePath();
  }, 1.6);
  g.fillStyle = 'rgba(255,190,140,.25)';
  g.fillRect(-20, -29, 40, 2);
  g.fillStyle = 'rgba(0,0,0,.25)';
  g.fillRect(-17, -16, 34, 9);
  inkFill(g, '#5a3420', () => g.rect(-22.5, -32.5, 45, 4), 1.2);
  for (const rx of [-15, -5, 5, 15]) ell(g, '#2a1a10', rx, -26, 0.9, 0.9);
  // Its load: ore with gold in it.
  inkFill(g, '#3a3028', () => {
    g.moveTo(-20, -32);
    g.quadraticCurveTo(-10, -44, 0, -40);
    g.quadraticCurveTo(10, -46, 20, -32);
    g.closePath();
  }, 1.2);
  for (const [ox, oy] of [[-8, -37], [4, -39], [10, -35], [-2, -34]]) ell(g, GILT, ox, oy, 1.6, 1.2);
}
function wheel(g, x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  inkFill(g, '#2a2826', () => g.arc(0, 0, 5.5, 0, TAU), 1.2);
  g.strokeStyle = IRON_LIT;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(-4, 0);
  g.lineTo(4, 0);
  g.moveTo(0, -4);
  g.lineTo(0, 4);
  g.stroke();
  g.restore();
}

// ---------- The barrels (the road's rollers): olive oil drums, end on, rolling. Shot, they burst into gold (drawMineLive). ----------
const drumSprite = () =>
  sprite('minedrum', [-18, -18, 36, 36], (g) => {
    inkFill(g, '#56632f', () => g.arc(0, 0, 16, 0, TAU), 1.8);
    g.strokeStyle = '#3a4420';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 0, 12.5, 0, TAU);
    g.stroke();
    ell(g, 'rgba(255,255,255,.16)', -5, -6, 6, 4, -0.6);
    // The gold crown on the lid, and the bung.
    inkFill(g, '#e6c25a', () => {
      g.moveTo(-7, 3);
      g.lineTo(-7, -3);
      g.lineTo(-3.5, 0);
      g.lineTo(0, -5);
      g.lineTo(3.5, 0);
      g.lineTo(7, -3);
      g.lineTo(7, 3);
      g.closePath();
    }, 0.8);
    inkFill(g, '#2a2420', () => g.arc(7, 8, 2, 0, TAU), 0.6);
  });
export function drawMineCart(g, b, mix) {
  const x = b.x + b.vx * mix;
  g.save();
  g.translate(x, b.y - 16);
  g.rotate(x / 16);
  stamp(g, drumSprite());
  g.restore();
}

// ---------- Outside: the road up to the door at dusk ----------
const outsideSprite = () =>
  sprite('mineout', [-1200, -320, MOUTH + 1250, 900], (g) => {
    const r = seeded(4401);
    // Night on the mountain (Nov 15, The Drop: he lands in the snow at night and blows his way in), the peak with his lodge's one lit window.
    g.fillStyle = vfade(g, -320, 520, [
      [0, '#03060f'],
      [0.5, '#0c1730'],
      [0.8, '#1b2a48'],
      [1, '#0a0f1c'],
    ]);
    g.fillRect(-1200, -320, MOUTH + 1200, 840);
    for (let k = 0; k < 140; k++) {
      g.fillStyle = `rgba(220,232,255,${(0.2 + r() * 0.6).toFixed(2)})`;
      g.fillRect(-1200 + r() * (MOUTH + 1200), -320 + r() * 520, 1, 1);
    }
    g.fillStyle = '#1b263f';
    g.beginPath();
    g.moveTo(-1200, 380);
    g.lineTo(-900, 250);
    g.lineTo(-640, 60);
    g.lineTo(-560, 110);
    g.lineTo(-420, 200);
    g.lineTo(-200, 300);
    g.lineTo(MOUTH, 330);
    g.lineTo(MOUTH, 520);
    g.lineTo(-1200, 520);
    g.closePath();
    g.fill();
    // Snow down the moonlit faces.
    g.fillStyle = 'rgba(200,214,236,.55)';
    g.beginPath();
    g.moveTo(-640, 60);
    g.lineTo(-560, 110);
    g.lineTo(-500, 150);
    g.lineTo(-560, 130);
    g.lineTo(-610, 104);
    g.closePath();
    g.fill();
    ell(g, '#ffd27a', -640, 78, 2, 2.4);
    paintStorefront(g, r, 'blown');
  });
// The CROWN OLIVE OIL CO.'s front as seen from the road (MOUTH is its doorway): the cliff it's built into, its plaster wall and eave, the
// hanging sign, the lamp, the delivery truck and its crates, a street lamp. The Drop (snow.js) draws it at the end of Area 1 with the
// loading door shut (`shut`); The Mine shows it after he blew it in (`blown`). Snow on everything since Nov 15. All mine, unconfirmed.
export function paintStorefront(g, r, door) {
    // The cliff the warehouse is built into, high over its roof: the mountain's slate (Nov 15, The Drop).
    g.fillStyle = '#1d2436';
    g.beginPath();
    g.moveTo(MOUTH - 60, -320);
    g.lineTo(MOUTH + 50, -320);
    g.lineTo(MOUTH + 50, 60);
    g.lineTo(MOUTH - 40, 30);
    for (let y = 30; y > -320; y -= 30) g.lineTo(MOUTH - 50 - r() * 30, y);
    g.closePath();
    g.fill();
    // The front wall over the loading door: plaster, a timber lintel, a tiled eave.
    inkFill(g, '#b8a07a', () => g.rect(MOUTH - 12, 40, 30, 300), 1.6);
    g.fillStyle = 'rgba(0,0,0,.18)';
    g.fillRect(MOUTH + 8, 40, 10, 300);
    beam(g, MOUTH - 20, 328, MOUTH + 24, 12, '#5a3e24');
    inkFill(g, '#7a3a22', () => {
      g.moveTo(MOUTH - 70, 52);
      g.lineTo(MOUTH + 20, 30);
      g.lineTo(MOUTH + 20, 44);
      g.lineTo(MOUTH - 70, 62);
      g.closePath();
    }, 1.4);
    g.strokeStyle = 'rgba(0,0,0,.35)';
    g.lineWidth = 1;
    g.beginPath();
    for (let k = 1; k < 9; k++) {
      g.moveTo(MOUTH - 70 + k * 10, 60 - k * 2.4);
      g.lineTo(MOUTH - 70 + k * 10, 50 - k * 2.4);
    }
    g.stroke();
    // The hanging sign on its iron bracket, out over the road.
    g.strokeStyle = '#1a1410';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(MOUTH - 10, 180);
    g.lineTo(MOUTH - 150, 180);
    g.moveTo(MOUTH - 10, 210);
    g.lineTo(MOUTH - 60, 180);
    g.stroke();
    g.lineWidth = 1;
    for (const sx of [MOUTH - 140, MOUTH - 30]) {
      g.beginPath();
      g.moveTo(sx, 180);
      g.lineTo(sx, 192);
      g.stroke();
    }
    inkFill(g, '#56632f', () => g.roundRect(MOUTH - 150, 192, 130, 56, 4), 1.8);
    g.strokeStyle = '#e6c25a';
    g.lineWidth = 1.2;
    g.strokeRect(MOUTH - 145, 197, 120, 46);
    g.fillStyle = '#f0d27a';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = FONT(11, 900);
    g.fillText('CROWN', MOUTH - 85, 211);
    g.font = FONT(7);
    g.fillText('OLIVE OIL CO.', MOUTH - 85, 225);
    g.font = FONT(4.6, 600);
    g.fillText('EST. 1922 · FAMILY OWNED', MOUTH - 85, 236);
    // A lamp over the door.
    lantern(g, MOUTH - 26, 300);
    // The delivery truck, side on, nose to the left: CROWN OLIVE OIL on its box, its back end sitting low and the tyres squashed flat
    // under what it's really carrying, one back door open on a crate with gold showing.
    const tx = -250;
    const ty = 420;
    g.save();
    g.translate(tx, ty);
    contact(g, 0, 0, 110, 0.6);
    g.rotate(0.035);
    inkFill(g, '#3e4a26', () => g.roundRect(-80, -78, 22, 56, 4), 1.6);
    inkFill(g, '#56632f', () => {
      g.moveTo(-125, -24);
      g.lineTo(-125, -50);
      g.quadraticCurveTo(-122, -60, -110, -62);
      g.lineTo(-84, -62);
      g.lineTo(-74, -84);
      g.lineTo(-58, -84);
      g.lineTo(-58, -24);
      g.closePath();
    }, 1.8);
    inkFill(g, '#9ab8c0', () => {
      g.moveTo(-82, -60);
      g.lineTo(-74, -78);
      g.lineTo(-62, -78);
      g.lineTo(-62, -60);
      g.closePath();
    }, 1);
    g.fillStyle = 'rgba(255,255,255,.35)';
    g.fillRect(-72, -76, 2, 14);
    inkFill(g, '#e6c25a', () => g.arc(-121, -40, 3.4, 0, TAU), 0.8);
    inkFill(g, '#2a2420', () => g.rect(-128, -30, 8, 5), 0.8);
    inkFill(g, '#56632f', () => g.rect(-58, -96, 140, 72), 1.8);
    g.fillStyle = 'rgba(255,255,255,.1)';
    g.fillRect(-56, -94, 136, 3);
    g.fillStyle = '#f0d27a';
    g.font = FONT(10, 900);
    g.fillText('CROWN', 12, -70);
    g.font = FONT(7.4);
    g.fillText('OLIVE OIL', 12, -57);
    g.font = FONT(4.6, 600);
    g.fillText('HONEST GOODS', 12, -46);
    inkFill(g, '#3e4a26', () => g.rect(80, -96, 16, 72), 1.4);
    crate(g, 84, -26, 20, 18, '', r);
    ell(g, '#e6c25a', 92, -34, 3, 2);
    ell(g, '#fff4c8', 91, -35, 1, 0.8);
    inkFill(g, '#2a2420', () => g.rect(-128, -26, 226, 6), 1.2);
    g.restore();
    for (const [wx, sq] of [[-98, 0.9], [36, 0.62], [68, 0.6]]) {
      inkFill(g, '#1a1816', () => g.ellipse(tx + wx, ty - 11 * sq, 12, 11 * sq, 0, 0, TAU), 1.4);
      inkFill(g, '#7a7468', () => g.ellipse(tx + wx, ty - 11 * sq, 5, 5 * sq, 0, 0, TAU), 0.8);
    }
    // Crates by the tailgate: OLIVE OIL, and one that isn't.
    crate(g, -128, 420, 26, 22, 'OLIVE\nOIL', r);
    crate(g, -100, 420, 26, 22, 'OLIVE\nOIL', r);
    crate(g, -116, 398, 26, 20, 'ALSO\nOIL', r);
    // A street lamp.
    post(g, -420, 300, 420, 6, r, false);
    beam(g, -420, 300, -404, 4, '#2a2420');
    lantern(g, -406, 318);
    // Snow on the eave, the sign and the truck's roof.
    for (const [x0, x1, y] of [[MOUTH - 72, MOUTH + 22, 52], [MOUTH - 152, MOUTH - 18, 191], [-308, -168, 324]]) {
      g.fillStyle = '#e9f0fa';
      g.beginPath();
      g.moveTo(x0, y);
      g.quadraticCurveTo((x0 + x1) / 2, y - 7, x1, y - 1);
      g.lineTo(x1, y + 2);
      g.lineTo(x0, y + 2);
      g.closePath();
      g.fill();
    }
    if (door === 'shut') {
      // The loading door: planks, a brace, a padlock, a notice.
      inkFill(g, '#6a4a2c', () => g.rect(MOUTH - 12, 336, 30, 84), 1.6);
      g.fillStyle = 'rgba(0,0,0,.3)';
      for (let x = MOUTH - 8; x < MOUTH + 18; x += 6) g.fillRect(x, 338, 1, 80);
      g.strokeStyle = '#3e2a18';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(MOUTH - 10, 418);
      g.lineTo(MOUTH + 16, 340);
      g.stroke();
      inkFill(g, '#8a857c', () => g.rect(MOUTH - 14, 372, 6, 7), 0.8);
      board(g, MOUTH - 50, 352, 40, 18, ['DELIVERIES', 'AT THE BACK'], { size: 4.6 });
    } else {
      // Blown in: the plaster torn round the doorway, the laths showing, the lintel cracked and hanging, scorch, and the door in pieces on the snow.
      g.fillStyle = '#0d0907';
      g.beginPath();
      g.moveTo(MOUTH - 12, 420);
      g.lineTo(MOUTH - 12, 312);
      g.lineTo(MOUTH - 4, 296);
      g.lineTo(MOUTH - 9, 280);
      g.lineTo(MOUTH + 2, 268);
      g.lineTo(MOUTH + 18, 262);
      g.lineTo(MOUTH + 18, 420);
      g.closePath();
      g.fill();
      g.strokeStyle = '#7a5634';
      g.lineWidth = 1;
      for (let y = 272; y < 336; y += 6) {
        g.beginPath();
        g.moveTo(MOUTH - 10 + r() * 4, y);
        g.lineTo(MOUTH + 6 + r() * 10, y + 1);
        g.stroke();
      }
      g.save();
      g.translate(MOUTH - 20, 328);
      g.rotate(0.32);
      beam(g, 0, 0, 30, 10, '#2a1e14');
      g.restore();
      const f = g.createRadialGradient(MOUTH - 14, 340, 4, MOUTH - 14, 340, 70);
      f.addColorStop(0, 'rgba(10,6,4,.75)');
      f.addColorStop(1, 'rgba(10,6,4,0)');
      g.fillStyle = f;
      g.fillRect(MOUTH - 90, 270, 90, 150);
      for (let k = 0; k < 9; k++) {
        const x = MOUTH - 30 - r() * 90;
        g.save();
        g.translate(x, 418 - r() * 3);
        g.rotate((r() - 0.5) * 0.8);
        inkFill(g, k % 3 ? '#6a4a2c' : '#b8a07a', () => g.rect(-6 - r() * 6, -3, 12 + r() * 10, 3 + r() * 2), 1);
        g.restore();
      }
    }
}

// Lamplight spilling out of the blown doorway: faint wedges so it feathers, behind the floors.
const doorLightSprite = () =>
  sprite('minedoorlight', [MOUTH, 300, 420, 140], (g) => {
    const f = g.createLinearGradient(MOUTH, 0, MOUTH + 420, 0);
    f.addColorStop(0, 'rgba(255,150,90,.05)');
    f.addColorStop(1, 'rgba(255,150,90,0)');
    g.fillStyle = f;
    for (let k = 0; k < 5; k++) {
      g.beginPath();
      g.moveTo(MOUTH, 330 + k * 6);
      g.lineTo(MOUTH + 420, 330 - 30 + k * 20);
      g.lineTo(MOUTH + 420, 430);
      g.lineTo(MOUTH, 422);
      g.closePath();
      g.fill();
    }
  });

// ---------- Props: where they stand (floor tops), baked once each with their shadows ----------
// k names the painter; t is a sign's text.
const PROPS = [
  // The front office.
  { k: 'counter', x: 110, y: 420, half: 70 },
  { k: 'olivetree', x: 252, y: 420 },
  { k: 'phonepost', x: 372, y: 420 },
  { k: 'display', x: 520, y: 420 },
  { k: 'sign', x: 606, y: 420, t: ['MIND', 'THE FLOOR'], small: true },
  // The bottling hall, its floor broken through.
  { k: 'conveyor', x: 865, y: 420, half: 140 },
  { k: 'pallet', x: 1196, y: 420 },
  { k: 'sign', x: 1568, y: 420, t: ['CAUTION', 'BARRELS'], red: true },
  // The loading bay, where the barrels come down.
  { k: 'handtruck', x: 1790, y: 420 },
  { k: 'pallet', x: 2040, y: 420 },
  { k: 'chute', x: 2318, y: 420, half: 90 },
  // The staff room.
  { k: 'boardpost', x: 2486, y: 345 },
  { k: 'stove', x: 2566, y: 345 },
  { k: 'wanted', x: 2622, y: 345 },
  { k: 'sacks', x: 2700, y: 345 },
  { k: 'cardtable', x: 2800, y: 345 },
  { k: 'wallphone', x: 2900, y: 345 },
  { k: 'dartboard', x: 2958, y: 345 },
  // The stock room, and the shelf that swings open.
  { k: 'coatrack', x: 3110, y: 345 },
  { k: 'hatbox', x: 3236, y: 345 },
  { k: 'safety', x: 3360, y: 345 },
  { k: 'secretshelf', x: 3436, y: 345, half: 60 },
  // The real business.
  { k: 'lantern', x: 3610, y: 215, post: true },
  { k: 'seam', x: 4110, y: 345 },
  { k: 'barrow', x: 4012, y: 345 },
  { k: 'scale', x: 4196, y: 345 },
  { k: 'crates', x: 4258, y: 345 },
  { k: 'lantern', x: 4536, y: 270, post: true },
  { k: 'toolrack', x: 4706, y: 345 },
  { k: 'goldbars', x: 5160, y: 345 },
  { k: 'lantern', x: 5330, y: 345, post: true },
  { k: 'casks', x: 5820, y: 345 },
  { k: 'bellpost', x: 6020, y: 345 },
  { k: 'calendar', x: 6176, y: 345 },
  { k: 'cellardoor', x: 6400, y: 345 },
  { k: 'winerack', x: 6620, y: 345 },
  { k: 'sign', x: 6882, y: 345, t: ['LIFT', 'MANAGEMENT ONLY'], brass: true },
];
// Lamps that glow live: [x, y of the flame].
const LAMPS = PROPS.filter((p) => p.k === 'lantern').map((p) => [p.x, p.y - 64]);

function paintProp(g, p) {
  const r = seeded(p.x * 17 + 3);
  const { x, y } = p;
  switch (p.k) {
    case 'lantern': {
      contact(g, x, y, 12);
      post(g, x, y - 76, y, 7, r, false);
      beam(g, x - 2, y - 76, x + 12, 4, WOOD_DARK);
      lantern(g, x + 9, y - 58);
      break;
    }
    case 'sign': {
      contact(g, x, y, p.small ? 10 : 16);
      post(g, x, y - (p.small ? 44 : 58), y, 6, r, false);
      const w = p.brass ? 84 : p.small ? 36 : 62;
      board(g, x, y - (p.small ? 50 : 66), w, p.small ? 14 : 24, p.t, {
        fill: p.brass ? '#c99a3a' : p.red ? '#c8b088' : '#b8945e',
        ink: p.red ? '#8a1a10' : '#2a1a0e',
        size: p.small ? 7 : p.brass ? 6.5 : 7,
        tilt: p.brass ? 0 : (r() - 0.5) * 0.12,
      });
      if (p.arrow) {
        g.strokeStyle = '#2a1a0e';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(x + 12, y - 46);
        g.lineTo(x + 12, y - 38);
        g.moveTo(x + 9, y - 41);
        g.lineTo(x + 12, y - 38);
        g.lineTo(x + 15, y - 41);
        g.stroke();
      }
      break;
    }
    case 'mailbox': {
      contact(g, x, y, 14);
      post(g, x, y - 40, y, 5, r, false);
      inkFill(g, '#3e5a4a', () => {
        g.moveTo(x - 12, y - 40);
        g.lineTo(x - 12, y - 52);
        g.quadraticCurveTo(x, y - 62, x + 12, y - 52);
        g.lineTo(x + 12, y - 40);
        g.closePath();
      }, 1.4);
      // Stuffed: envelopes jammed out of its mouth, one on the ground. Unpaid.
      for (const [ox, a] of [[-2, -0.4], [3, -0.1], [7, 0.3]]) {
        g.save();
        g.translate(x + 12 + ox * 0.3, y - 48 + ox * 0.6);
        g.rotate(a);
        inkFill(g, '#efe6d2', () => g.rect(0, -4, 11, 7), 0.8);
        g.restore();
      }
      g.save();
      g.translate(x + 22, y - 2);
      g.rotate(0.12);
      inkFill(g, '#efe6d2', () => g.rect(-6, -3.5, 12, 7), 0.8);
      g.fillStyle = '#b02a1a';
      g.font = FONT(3.4);
      g.textAlign = 'center';
      g.fillText('UNPAID', 0, 1.6);
      g.restore();
      inkFill(g, '#c23a2a', () => g.rect(x + 11, y - 60, 2, 9), 0.6);
      break;
    }
    case 'phonepost': {
      contact(g, x, y, 12);
      post(g, x, y - 74, y, 8, r, false);
      // The phone's box is drawn live (it shakes when it rings).
      break;
    }
    case 'pick': {
      g.save();
      g.translate(x, y + 2);
      g.rotate(-0.5);
      inkFill(g, WOOD, () => g.rect(-2, -38, 4, 38), 1);
      inkFill(g, IRON, () => {
        g.moveTo(-14, -36);
        g.quadraticCurveTo(0, -44, 14, -36);
        g.lineTo(0, -38);
        g.closePath();
      }, 1.1);
      g.restore();
      break;
    }
    case 'tipped': {
      contact(g, x, y, 26);
      g.save();
      g.translate(x, y - 14);
      g.rotate(1.35);
      cartBody(g);
      g.restore();
      for (let k = 0; k < 9; k++) ell(g, k % 4 ? '#3a3028' : GILT, x + 18 + k * 4 + r() * 3, y - 1.5 - r() * 2, 2.2, 1.6);
      break;
    }
    case 'counter': {
      // The front counter: a bell, a cash register, a guest book nobody signed, and the card.
      contact(g, x, y, 64);
      inkFill(g, '#6a4a2c', () => g.rect(x - 60, y - 42, 120, 42), 1.6);
      for (let k = 0; k < 4; k++) inkFill(g, '#5a3e24', () => g.rect(x - 54 + k * 28, y - 36, 24, 30), 0.8);
      inkFill(g, '#8a6038', () => g.rect(x - 66, y - 48, 132, 7), 1.4);
      g.fillStyle = 'rgba(255,230,180,.35)';
      g.fillRect(x - 65, y - 47, 130, 1.4);
      inkFill(g, '#4a4642', () => g.roundRect(x + 18, y - 70, 34, 22, 3), 1.3);
      inkFill(g, '#c99a3a', () => g.rect(x + 22, y - 66, 26, 7), 0.8);
      for (let k = 0; k < 6; k++) ell(g, '#efe6d0', x + 24 + (k % 3) * 8, y - 56 + Math.floor(k / 3) * 4, 1.6, 1.2);
      inkFill(g, '#c99a3a', () => {
        g.moveTo(x - 46, y - 48);
        g.quadraticCurveTo(x - 46, y - 58, x - 40, y - 58);
        g.quadraticCurveTo(x - 34, y - 58, x - 34, y - 48);
        g.closePath();
      }, 1);
      ell(g, '#2a2420', x - 40, y - 60, 1.4, 1.4);
      inkFill(g, '#7a1616', () => g.rect(x - 24, y - 52, 22, 4), 0.8);
      g.save();
      g.translate(x - 4, y - 48);
      g.rotate(-0.12);
      board(g, 0, -18, 34, 16, ['BACK IN', '5 MINUTES'], { fill: '#efe6d0', size: 5, tilt: 0 });
      g.restore();
      // Dust and a cobweb on the card.
      g.strokeStyle = 'rgba(230,230,220,.4)';
      g.lineWidth = 0.5;
      g.beginPath();
      for (let k = 0; k < 4; k++) {
        g.moveTo(x - 20, y - 74);
        g.lineTo(x - 20 + Math.cos(k * 0.5) * 12, y - 74 + Math.sin(k * 0.5) * 12);
      }
      g.stroke();
      break;
    }
    case 'olivetree': {
      // A potted olive tree, plastic, with a tag on it.
      contact(g, x, y, 18);
      inkFill(g, '#b0582a', () => {
        g.moveTo(x - 14, y - 24);
        g.lineTo(x + 14, y - 24);
        g.lineTo(x + 10, y);
        g.lineTo(x - 10, y);
        g.closePath();
      }, 1.4);
      g.strokeStyle = '#5a4a2e';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x, y - 24);
      g.quadraticCurveTo(x - 8, y - 50, x + 2, y - 74);
      g.stroke();
      for (let k = 0; k < 9; k++) ell(g, k % 2 ? '#8a9a5a' : '#a4b072', x - 22 + (k % 5) * 11, y - 84 - Math.floor(k / 5) * 14 + (k % 2) * 4, 12, 8);
      for (let k = 0; k < 6; k++) ell(g, '#3a4420', x - 14 + k * 6, y - 78 + (k % 2) * 6, 1.6, 2);
      g.strokeStyle = '#2a2420';
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(x + 8, y - 70);
      g.lineTo(x + 16, y - 60);
      g.stroke();
      g.save();
      g.translate(x + 18, y - 56);
      g.rotate(0.2);
      inkFill(g, '#efe6d0', () => g.rect(-9, -4, 18, 8), 0.6);
      g.fillStyle = '#2a1a0e';
      g.font = FONT(3.2);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('DO NOT', 0, -1.4);
      g.fillText('WATER', 0, 2);
      g.restore();
      break;
    }
    case 'display': {
      // A pyramid of tins on a little table, SPECIAL OFFER.
      contact(g, x, y, 34);
      inkFill(g, '#6a4a2c', () => g.rect(x - 32, y - 28, 64, 5), 1.2);
      for (const lx of [-28, 28]) inkFill(g, '#5a3e24', () => g.rect(x + lx - 2, y - 24, 4, 24), 0.8);
      for (let row = 0; row < 4; row++) for (let k = 0; k <= 3 - row; k++) tin(g, x - 15 + row * 5 + k * 10, y - 28 - row * 10, 1);
      board(g, x, y - 90, 50, 14, ['SPECIAL OFFER'], { fill: '#e6c25a', ink: '#7a1616', size: 5, tilt: -0.05 });
      break;
    }
    case 'conveyor': {
      // The bottling line: a belt on legs with rollers, a filler hood; the bottles ride it live.
      contact(g, x, y, 140, 0.45);
      for (let lx = x - 120; lx <= x + 120; lx += 60) inkFill(g, IRON, () => g.rect(lx - 2.5, y - 40, 5, 40), 0.9);
      inkFill(g, '#2a2826', () => g.roundRect(x - 130, y - 48, 260, 10, 5), 1.4);
      for (let rx = x - 124; rx <= x + 124; rx += 12) ell(g, '#5a5650', rx, y - 43, 2.6, 2.6);
      g.fillStyle = 'rgba(255,255,255,.15)';
      g.fillRect(x - 128, y - 48, 256, 1.4);
      // The filler: a tank on a frame, a nozzle down to the belt.
      inkFill(g, IRON, () => g.rect(x - 46, y - 110, 4, 62), 0.9);
      inkFill(g, IRON, () => g.rect(x + 2, y - 110, 4, 62), 0.9);
      inkFill(g, '#8a8478', () => g.roundRect(x - 52, y - 132, 64, 26, 8), 1.4);
      g.fillStyle = '#56632f';
      g.fillRect(x - 46, y - 124, 52, 9);
      g.fillStyle = '#f0d27a';
      g.font = FONT(5);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('OIL', x - 20, y - 119.5);
      inkFill(g, IRON, () => g.rect(x - 22, y - 106, 4, 40), 0.9);
      break;
    }
    case 'pallet': {
      // A pallet stacked with crates of OLIVE OIL, strapped.
      contact(g, x, y, 40);
      inkFill(g, '#7a5634', () => g.rect(x - 36, y - 7, 72, 7), 1.1);
      for (const bx of [-30, -2, 26]) inkFill(g, '#5a3e24', () => g.rect(x + bx - 3, y - 7, 8, 7), 0.6);
      crate(g, x - 34, y - 7, 34, 26, 'OLIVE\nOIL', r);
      crate(g, x + 0, y - 7, 34, 26, 'OLIVE\nOIL', r);
      crate(g, x - 18, y - 33, 34, 24, 'OLIVE\nOIL', r);
      g.strokeStyle = '#2a2420';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x - 30, y - 7);
      g.lineTo(x - 30, y - 33);
      g.lineTo(x - 12, y - 57);
      g.moveTo(x + 30, y - 7);
      g.lineTo(x + 30, y - 33);
      g.lineTo(x + 12, y - 57);
      g.stroke();
      break;
    }
    case 'handtruck': {
      contact(g, x, y, 18);
      g.save();
      g.translate(x, y);
      g.rotate(-0.28);
      g.strokeStyle = '#7a1616';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(-4, -2);
      g.lineTo(-4, -64);
      g.lineTo(-12, -70);
      g.moveTo(6, -2);
      g.lineTo(6, -64);
      g.stroke();
      g.restore();
      crate(g, x - 10, y - 4, 24, 22, 'OIL', r);
      wheel(g, x - 6, y - 6, 0.4);
      break;
    }
    case 'chute': {
      // Where the barrels come down: a stack of drums up the wall and a chute ramping down onto the floor.
      contact(g, x, y, 80, 0.5);
      for (const [ox, oy] of [[30, -16], [62, -16], [46, -44], [78, -44], [62, -72]]) {
        g.save();
        g.translate(x + ox, y + oy);
        stamp(g, drumSprite());
        g.restore();
      }
      inkFill(g, '#5a3e24', () => {
        g.moveTo(x - 70, y - 2);
        g.lineTo(x + 20, y - 76);
        g.lineTo(x + 26, y - 70);
        g.lineTo(x - 64, y + 2);
        g.closePath();
      }, 1.4);
      post(g, x + 14, y - 74, y, 7, r, false);
      board(g, x + 14, y - 92, 46, 13, ['LOADING'], { fill: '#e6c25a', size: 6 });
      break;
    }
    case 'secretshelf': {
      // The stock room's last shelf, swung out on its hinges: its back toward you, tins rattled loose on the floor, a dark way through
      // behind it and a gold light in there.
      const f = g.createRadialGradient(x + 40, y - 70, 4, x + 40, y - 70, 70);
      f.addColorStop(0, 'rgba(255,200,110,.45)');
      f.addColorStop(1, 'rgba(255,200,110,0)');
      g.fillStyle = f;
      g.fillRect(x - 30, y - 140, 140, 140);
      inkFill(g, '#4a3420', () => {
        g.moveTo(x - 50, y);
        g.lineTo(x - 50, y - 128);
        g.lineTo(x - 4, y - 140);
        g.lineTo(x - 4, y + 4);
        g.closePath();
      }, 1.6);
      g.strokeStyle = 'rgba(0,0,0,.4)';
      g.lineWidth = 1;
      g.beginPath();
      for (let k = 1; k < 6; k++) {
        g.moveTo(x - 50, y - k * 22);
        g.lineTo(x - 4, y - k * 22 - 4);
      }
      g.stroke();
      for (const hy of [-110, -30]) inkFill(g, IRON, () => g.rect(x - 7, y + hy, 6, 10), 0.8);
      for (let k = 0; k < 5; k++) {
        g.save();
        g.translate(x - 40 + k * 9, y - 1);
        g.rotate((r() - 0.5) * 1.6);
        tin(g, 0, 4, 1);
        g.restore();
      }
      board(g, x - 28, y - 152, 50, 14, ['STAFF ONLY'], { fill: '#efe6d0', ink: '#7a1616', size: 6, tilt: 0.12 });
      break;
    }
    case 'goldbars': {
      // Stacked bars on a cart, a tarpaulin pulled back, a stencil.
      contact(g, x, y, 36);
      inkFill(g, '#3a2a1a', () => g.rect(x - 34, y - 14, 68, 8), 1.2);
      wheel(g, x - 24, y - 5, 0);
      wheel(g, x + 24, y - 5, 0.6);
      for (let row = 0; row < 3; row++) {
        for (let k = 0; k < 4 - row; k++) {
          const bx = x - 28 + row * 7 + k * 14;
          const by = y - 14 - row * 8;
          inkFill(g, '#e6b53e', () => {
            g.moveTo(bx, by);
            g.lineTo(bx + 13, by);
            g.lineTo(bx + 11, by - 7);
            g.lineTo(bx + 2, by - 7);
            g.closePath();
          }, 0.8);
          g.fillStyle = 'rgba(255,250,220,.6)';
          g.fillRect(bx + 3, by - 6, 7, 1);
        }
      }
      inkFill(g, '#56632f', () => {
        g.moveTo(x + 8, y - 40);
        g.quadraticCurveTo(x + 34, y - 38, x + 36, y - 14);
        g.lineTo(x + 26, y - 14);
        g.quadraticCurveTo(x + 24, y - 30, x + 8, y - 40);
        g.closePath();
      }, 1);
      board(g, x - 4, y - 64, 52, 12, ['OLIVE OIL'], { fill: '#d8c8a0', size: 5.4, tilt: -0.06 });
      break;
    }
    case 'boardpost': {
      // The accident board on its two posts; the number is live.
      contact(g, x, y, 34);
      post(g, x - 30, y - 104, y, 8, r, false);
      post(g, x + 30, y - 104, y, 8, r, false);
      inkFill(g, '#2e3a2e', () => g.rect(x - 38, y - 112, 76, 50), 1.6);
      g.strokeStyle = '#c9b48a';
      g.lineWidth = 1;
      g.strokeRect(x - 35, y - 109, 70, 44);
      g.fillStyle = '#efe6d0';
      g.font = FONT(5.6);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('DAYS WITHOUT', x, y - 102);
      g.fillText('AN ACCIDENT', x, y - 95);
      inkFill(g, '#141412', () => g.rect(x - 22, y - 89, 44, 21), 1);
      break;
    }
    case 'stove': {
      // A pot-bellied stove with the coffee pot on it, and a toaster on a crate beside it.
      contact(g, x, y, 22);
      inkFill(g, '#2a2826', () => g.roundRect(x - 12, y - 40, 24, 34, 8), 1.6);
      ell(g, 'rgba(255,140,60,.8)', x, y - 20, 5, 3);
      for (const lx of [-9, 9]) inkFill(g, '#2a2826', () => g.rect(x + lx - 1.5, y - 7, 3, 7), 0.8);
      inkFill(g, '#2a2826', () => g.rect(x - 3, y - 70, 6, 30), 1);
      inkFill(g, '#9a948a', () => {
        g.moveTo(x - 7, y - 40);
        g.lineTo(x - 5, y - 54);
        g.lineTo(x + 5, y - 54);
        g.lineTo(x + 7, y - 40);
        g.closePath();
      }, 1.2);
      g.strokeStyle = INK;
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(x - 6, y - 52);
      g.lineTo(x - 12, y - 56);
      g.stroke();
      crate(g, x + 14, y, 18, 16, '', r);
      inkFill(g, '#b8b2a6', () => g.roundRect(x + 15, y - 27, 15, 11, 3), 1.1);
      inkFill(g, '#c89a5e', () => g.rect(x + 18, y - 31, 3.4, 5), 0.7);
      inkFill(g, '#c89a5e', () => g.rect(x + 23, y - 30, 3.4, 4), 0.7);
      break;
    }
    case 'wanted': {
      // Nailed to a post: you, badly drawn.
      post(g, x, y - 96, y, 8, r, false);
      contact(g, x, y, 8);
      g.save();
      g.translate(x, y - 70);
      g.rotate(0.06);
      inkFill(g, '#efe2c4', () => g.rect(-17, -22, 34, 44), 1.2);
      g.fillStyle = '#2a1a0e';
      g.font = FONT(4.6);
      g.textAlign = 'center';
      g.fillText('CAVE GUY', 0, -15);
      g.strokeStyle = '#2a1a0e';
      g.lineWidth = 1;
      g.beginPath();
      g.arc(0, -3, 6, 0, TAU);
      g.moveTo(-3, -4);
      g.lineTo(-1.5, -4);
      g.moveTo(1.5, -4);
      g.lineTo(3, -4);
      g.moveTo(-6, -7);
      g.lineTo(6, -10);
      g.moveTo(0, 3);
      g.lineTo(0, 9);
      g.moveTo(-5, 6);
      g.lineTo(5, 6);
      g.stroke();
      g.font = FONT(3.6);
      g.fillText('ALIVE.', 0, 14);
      g.fillStyle = '#9a1a10';
      g.fillText('ONLY ALIVE.', 0, 19);
      g.restore();
      ell(g, '#3a3028', x, y - 91, 1, 1);
      break;
    }
    case 'sacks': {
      // Ore sacks in a heap, a pillow-shaped dent where somebody sleeps, a blanket.
      contact(g, x, y, 36);
      for (const [ox, oy, w] of [[-24, 0, 18], [-6, 0, 20], [14, 0, 18], [-14, -14, 18], [6, -15, 18]]) {
        inkFill(g, ['#a08a64', '#94805c', '#8a7454'][Math.floor(r() * 3)], () => g.ellipse(x + ox, y + oy - 8, w, 9, (r() - 0.5) * 0.2, 0, TAU), 1.3);
        g.strokeStyle = 'rgba(40,26,12,.5)';
        g.lineWidth = 0.7;
        g.beginPath();
        g.moveTo(x + ox - w * 0.6, y + oy - 8);
        g.lineTo(x + ox + w * 0.6, y + oy - 7);
        g.stroke();
      }
      inkFill(g, '#6a2a24', () => {
        g.moveTo(x - 34, y - 2);
        g.quadraticCurveTo(x - 30, y - 18, x - 10, y - 16);
        g.lineTo(x - 18, y - 2);
        g.closePath();
      }, 1.1);
      break;
    }
    case 'cardtable': {
      // An upturned crate for a table: cards mid-hand, chips, two mugs, an ashtray; a stool kicked over.
      contact(g, x, y, 32);
      crate(g, x - 18, y, 36, 22, '', r);
      inkFill(g, '#6a4a2c', () => g.rect(x - 26, y - 25, 52, 4), 1.2);
      for (let k = 0; k < 5; k++) {
        g.save();
        g.translate(x - 16 + k * 6, y - 26);
        g.rotate((r() - 0.5) * 0.6);
        inkFill(g, '#f4eee0', () => g.rect(-2, -1.2, 5, 2.4), 0.6);
        g.restore();
      }
      for (let k = 0; k < 4; k++) inkFill(g, ['#b02a1a', '#e8e0cc', '#2a4a7a'][k % 3], () => g.rect(x + 8 + (k % 2) * 4, y - 27 - Math.floor(k / 2) * 2, 4, 1.8), 0.4);
      for (const mx of [x - 22, x + 20]) {
        inkFill(g, '#d8d0c0', () => g.rect(mx - 2.5, y - 32, 5, 6), 0.7);
        g.strokeStyle = INK;
        g.lineWidth = 0.7;
        g.beginPath();
        g.arc(mx + 3.2, y - 29, 1.6, -1.2, 1.2);
        g.stroke();
      }
      g.save();
      g.translate(x + 36, y - 6);
      g.rotate(1.4);
      inkFill(g, WOOD, () => g.rect(-8, -2, 16, 4), 1);
      for (const lx of [-6, 6]) inkFill(g, WOOD, () => g.rect(lx - 1, 2, 2, 10), 0.8);
      g.restore();
      break;
    }
    case 'wallphone': {
      // The break room's phone on a post: a box, its receiver hanging off the hook on its cord.
      post(g, x, y - 92, y, 8, r, false);
      contact(g, x, y, 8);
      inkFill(g, '#4a3220', () => g.roundRect(x - 8, y - 82, 16, 24, 3), 1.3);
      ell(g, '#c9a050', x - 3, y - 76, 2.2, 2.2);
      ell(g, '#c9a050', x + 3, y - 76, 2.2, 2.2);
      g.strokeStyle = '#1a1410';
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(x - 6, y - 64);
      for (let k = 0; k < 8; k++) g.lineTo(x - 7 + (k % 2) * 3, y - 60 + k * 3.2);
      g.stroke();
      inkFill(g, '#1a1410', () => g.roundRect(x - 11, y - 36, 8, 4, 2), 0.8);
      break;
    }
    case 'dartboard': {
      // A dartboard with a photo pinned in the middle (a man in a fedora; whoever it is, nobody hit him).
      post(g, x, y - 96, y, 8, r, false);
      contact(g, x, y, 8);
      for (const [rad, c] of [[12, '#2a2420'], [9, '#d8cfb8'], [6, '#2a2420'], [3, '#b02a1a']]) inkFill(g, c, () => g.arc(x, y - 70, rad, 0, TAU), rad === 12 ? 1.3 : 0);
      for (const [dx, dy] of [[14, 8], [16, -10], [-15, 12], [-4, 18]]) {
        g.strokeStyle = '#3a2a1a';
        g.lineWidth = 0.9;
        g.beginPath();
        g.moveTo(x + dx, y - 70 + dy);
        g.lineTo(x + dx + 4, y - 70 + dy - 1);
        g.stroke();
        ell(g, '#c23a2a', x + dx + 4.5, y - 71 + dy, 1, 1.4);
      }
      break;
    }
    case 'coatrack': {
      // A coat rack of pinstripe overalls and fedoras.
      contact(g, x, y, 22);
      post(g, x, y - 92, y, 5, r, false);
      inkFill(g, WOOD_DARK, () => g.rect(x - 14, y - 3, 28, 3), 0.8);
      for (const [s, h] of [[-1, 0], [1, 1]]) {
        g.save();
        g.translate(x + s * 9, y - 80);
        inkFill(g, '#2e2f37', () => {
          g.moveTo(-6, 0);
          g.lineTo(6, 0);
          g.lineTo(8, 40);
          g.lineTo(-8, 40);
          g.closePath();
        }, 1.1);
        g.fillStyle = 'rgba(255,255,255,.12)';
        for (let k = -6; k < 8; k += 2.6) g.fillRect(k, 1, 0.4, 38);
        if (h) {
          inkFill(g, '#2e2f37', () => g.roundRect(-6, -10, 12, 8, 3), 1);
          inkFill(g, '#1b1c22', () => g.ellipse(0, -2, 10, 1.8, 0, 0, TAU), 0.9);
        }
        g.restore();
      }
      inkFill(g, '#3c3d45', () => g.roundRect(x - 6, y - 102, 12, 8, 3), 1);
      inkFill(g, '#24252b', () => g.ellipse(x, y - 94, 10, 1.8, 0, 0, TAU), 0.9);
      break;
    }
    case 'hatbox': {
      // Lost and found: a crate overflowing with hats.
      contact(g, x, y, 24);
      crate(g, x - 20, y, 40, 22, 'LOST + FOUND', r);
      for (let k = 0; k < 7; k++) {
        const hx = x - 16 + k * 5.4 + (r() - 0.5) * 3;
        const hy = y - 24 - (k % 3) * 4 - r() * 3;
        g.save();
        g.translate(hx, hy);
        g.rotate((r() - 0.5) * 0.8);
        inkFill(g, ['#2e2f37', '#4a4038', '#3c3d45'][k % 3], () => g.roundRect(-4.5, -6, 9, 6, 2), 0.9);
        inkFill(g, '#1b1c22', () => g.ellipse(0, 0, 7, 1.4, 0, 0, TAU), 0.7);
        g.restore();
      }
      break;
    }
    case 'safety': {
      // SAFETY FIRST: a man in a fedora, no helmet, thumbs up.
      post(g, x, y - 100, y, 8, r, false);
      contact(g, x, y, 8);
      inkFill(g, '#e8c84a', () => g.rect(x - 20, y - 98, 40, 48), 1.3);
      g.fillStyle = '#1a1410';
      g.font = FONT(5.6);
      g.textAlign = 'center';
      g.fillText('SAFETY FIRST', x, y - 90);
      ell(g, '#ecc29c', x, y - 72, 7, 7);
      inkFill(g, '#2e2f37', () => g.roundRect(x - 6, y - 85, 12, 7, 3), 0.9);
      inkFill(g, '#1b1c22', () => g.ellipse(x, y - 78, 10, 1.6, 0, 0, TAU), 0.8);
      ell(g, INK, x + 2, y - 72, 0.9, 1.4);
      ell(g, INK, x + 5, y - 72, 0.8, 1.3);
      inkFill(g, '#2e2f37', () => g.rect(x - 7, y - 65, 14, 12), 0.9);
      inkFill(g, '#1d1b1a', () => g.arc(x + 11, y - 64, 2.6, 0, TAU), 0.7);
      inkFill(g, '#1d1b1a', () => g.ellipse(x + 11.5, y - 68, 1, 2, 0, 0, TAU), 0.6);
      break;
    }
    case 'seam': {
      // The gold seam that pays for all this: a rock outcrop studded with nuggets, pick marks round them, his crown carved over it.
      contact(g, x, y, 70, 0.5);
      const pts = [];
      for (let k = 0; k <= 12; k++) {
        const a = Math.PI + (k / 12) * Math.PI;
        const d = 1 + (r() - 0.5) * 0.18;
        pts.push([x + Math.cos(a) * 72 * d, y + Math.sin(a) * 124 * d]);
      }
      const rockShape = () => {
        g.moveTo(x - 72, y);
        for (const [px, py] of pts) g.lineTo(px, Math.min(y, py));
        g.lineTo(x + 72, y);
        g.closePath();
      };
      inkFill(g, '#3a2b1e', rockShape, 2);
      g.save();
      g.beginPath();
      rockShape();
      g.clip();
      ell(g, 'rgba(170,130,90,.2)', x - 26, y - 92, 50, 30, -0.3);
      ell(g, 'rgba(0,0,0,.3)', x + 40, y - 20, 60, 40, -0.3);
      g.strokeStyle = 'rgba(12,8,6,.6)';
      g.lineWidth = 1.2;
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const sx = x - 60 + r() * 120;
        const sy = y - 110 + r() * 100;
        g.moveTo(sx, sy);
        g.lineTo(sx + (r() - 0.5) * 20, sy + 14 + r() * 16);
      }
      g.stroke();
      // Nuggets, in a band across its middle, each with a dark socket, a gold body and a bright glint.
      for (let k = 0; k < 26; k++) {
        const u = r();
        const nx = x - 56 + u * 112;
        const ny = y - 40 - Math.sin(u * Math.PI) * 40 + (r() - 0.5) * 22;
        const s2 = 2.4 + r() * 3.4;
        ell(g, '#1a1008', nx + 0.6, ny + 1, s2 * 1.25, s2);
        inkFill(g, r() < 0.3 ? '#f2c64a' : '#d9a438', () => g.ellipse(nx, ny, s2, s2 * 0.8, r(), 0, TAU), 0.8);
        ell(g, 'rgba(255,250,220,.9)', nx - s2 * 0.3, ny - s2 * 0.3, s2 * 0.32, s2 * 0.22);
      }
      // Pick marks.
      g.strokeStyle = 'rgba(200,160,110,.35)';
      g.lineWidth = 1;
      g.beginPath();
      for (let k = 0; k < 8; k++) {
        const px = x - 50 + r() * 100;
        const py = y - 70 + r() * 50;
        g.moveTo(px, py);
        g.lineTo(px + 5, py + 3);
      }
      g.stroke();
      g.restore();
      for (const [sx, sy] of [[x - 30, y - 62], [x + 18, y - 78], [x + 40, y - 44]]) {
        g.fillStyle = 'rgba(255,246,206,.95)';
        g.fillRect(sx - 4, sy - 0.5, 8, 1);
        g.fillRect(sx - 0.5, sy - 4, 1, 8);
      }
      // His crown, cut into the rock over it: a recess with a lit lower edge.
      const cy = y - 104;
      const crownPath = () => {
        g.moveTo(x - 16, cy + 7);
        g.lineTo(x - 16, cy - 5);
        g.lineTo(x - 8, cy + 1);
        g.lineTo(x, cy - 9);
        g.lineTo(x + 8, cy + 1);
        g.lineTo(x + 16, cy - 5);
        g.lineTo(x + 16, cy + 7);
        g.closePath();
      };
      inkFill(g, '#1e150e', crownPath, 1.2);
      g.save();
      g.translate(0, 1.5);
      g.beginPath();
      crownPath();
      g.strokeStyle = 'rgba(220,180,120,.45)';
      g.lineWidth = 1;
      g.stroke();
      g.restore();
      for (const cx2 of [x - 8, x, x + 8]) ell(g, GILT, cx2, cy + 3.5, 1.4, 1.4);
      break;
    }
    case 'barrow': {
      contact(g, x, y, 22);
      inkFill(g, '#5a5650', () => {
        g.moveTo(x - 18, y - 22);
        g.lineTo(x + 12, y - 22);
        g.lineTo(x + 6, y - 8);
        g.lineTo(x - 14, y - 8);
        g.closePath();
      }, 1.3);
      for (let k = 0; k < 8; k++) ell(g, GILT, x - 14 + k * 3.4, y - 24 - (k % 3) * 2, 2.4, 1.8);
      ell(g, 'rgba(255,250,210,.9)', x - 4, y - 27, 1, 0.8);
      wheel(g, x + 10, y - 5, 0.4);
      g.strokeStyle = WOOD;
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(x - 16, y - 16);
      g.lineTo(x - 30, y - 6);
      g.stroke();
      break;
    }
    case 'scale': {
      // A brass scale and the ledger on a crate, the pen still in it.
      contact(g, x, y, 18);
      crate(g, x - 16, y, 32, 20, '', r);
      inkFill(g, '#c99a3a', () => g.rect(x - 1, y - 40, 2, 20), 0.8);
      inkFill(g, '#c99a3a', () => g.rect(x - 12, y - 40, 24, 2), 0.8);
      for (const px of [x - 10, x + 10]) inkFill(g, '#c99a3a', () => g.ellipse(px, y - 30, 5, 1.6, 0, 0, TAU), 0.8);
      ell(g, GILT, x - 10, y - 32, 1.8, 1.3);
      inkFill(g, '#6a2a24', () => g.rect(x + 2, y - 23, 14, 3), 0.8);
      break;
    }
    case 'crates': {
      // Stacked and stencilled, honestly.
      contact(g, x, y, 30);
      crate(g, x - 30, y, 30, 26, 'NOT\nGUNS', r);
      crate(g, x, y, 32, 26, 'DEFINITELY\nOLIVE OIL', r);
      crate(g, x - 18, y - 26, 34, 24, 'NOT GUNS\nEITHER', r);
      break;
    }
    case 'toolrack': {
      contact(g, x, y, 20);
      post(g, x - 16, y - 70, y, 6, r, false);
      post(g, x + 16, y - 70, y, 6, r, false);
      beam(g, x - 20, y - 66, x + 20, 5, WOOD_DARK);
      for (const [tx, a] of [[-9, 0.05], [0, -0.04], [9, 0.08]]) {
        g.save();
        g.translate(x + tx, y - 62);
        g.rotate(a);
        inkFill(g, WOOD, () => g.rect(-1.4, 0, 2.8, 40), 0.8);
        inkFill(g, IRON, () => g.rect(-4, 36, 8, 6), 0.8);
        g.restore();
      }
      break;
    }
    case 'barrels': {
      contact(g, x, y, 30);
      for (const [ox, oy] of [[-14, 0], [14, 0], [0, -26]]) {
        inkFill(g, '#6a4a2c', () => g.roundRect(x + ox - 11, y + oy - 26, 22, 26, 6), 1.3);
        for (const by of [-21, -6]) inkFill(g, IRON, () => g.rect(x + ox - 11, y + oy + by, 22, 2.2), 0.6);
      }
      board(g, x + 4, y - 66, 34, 12, ['NOT GUNS'], { fill: '#d8c8a0', size: 5.4, tilt: 0.1 });
      break;
    }
    case 'casks': {
      // The bottom of the cellar: wine casks on a cradle, stencilled with his crown.
      contact(g, x, y, 44);
      inkFill(g, WOOD_DARK, () => g.rect(x - 44, y - 8, 88, 8), 1.2);
      for (const [ox, oy] of [[-22, -8], [22, -8], [0, -44]]) {
        inkFill(g, '#5a3a20', () => g.ellipse(x + ox, y + oy - 18, 20, 18, 0, 0, TAU), 1.4);
        inkFill(g, '#7a5432', () => g.ellipse(x + ox, y + oy - 18, 13, 12, 0, 0, TAU), 1);
        g.strokeStyle = IRON;
        g.lineWidth = 1.6;
        g.beginPath();
        g.ellipse(x + ox, y + oy - 18, 17, 15, 0, 0, TAU);
        g.stroke();
        ell(g, '#c99a3a', x + ox, y + oy - 18, 3, 2);
      }
      break;
    }
    case 'bellpost': {
      // The lift's call bell: a brass bell and a button on a steel plate. The light over it is live.
      contact(g, x, y, 12);
      inkFill(g, IRON, () => g.rect(x - 4, y - 70, 8, 70), 1.2);
      inkFill(g, '#3a3836', () => g.roundRect(x - 13, y - 92, 26, 30, 3), 1.4);
      inkFill(g, '#c99a3a', () => {
        g.moveTo(x - 7, y - 70);
        g.quadraticCurveTo(x - 6, y - 84, x, y - 85);
        g.quadraticCurveTo(x + 6, y - 84, x + 7, y - 70);
        g.closePath();
      }, 1.1);
      inkFill(g, '#b02a1a', () => g.arc(x, y - 66, 3, 0, TAU), 1);
      g.fillStyle = '#efe6d0';
      g.font = FONT(4);
      g.textAlign = 'center';
      g.fillText('RING FOR LIFT', x, y - 95);
      break;
    }
    case 'calendar': {
      post(g, x, y - 96, y, 8, r, false);
      contact(g, x, y, 8);
      inkFill(g, '#efe6d0', () => g.rect(x - 15, y - 92, 30, 34), 1.2);
      inkFill(g, '#b02a1a', () => g.rect(x - 15, y - 92, 30, 7), 1);
      g.strokeStyle = '#b02a1a';
      g.lineWidth = 0.7;
      for (let k = 0; k < 20; k++) {
        const cx = x - 12 + (k % 5) * 6;
        const cy = y - 81 + Math.floor(k / 5) * 5.5;
        g.beginPath();
        g.moveTo(cx - 1.6, cy - 1.6);
        g.lineTo(cx + 1.6, cy + 1.6);
        g.moveTo(cx + 1.6, cy - 1.6);
        g.lineTo(cx - 1.6, cy + 1.6);
        g.stroke();
      }
      g.fillStyle = '#2a1a0e';
      g.font = FONT(3.4);
      g.textAlign = 'center';
      g.fillText('PAYDAY', x + 9, y - 59.5);
      g.strokeStyle = '#2a7a2a';
      g.beginPath();
      g.arc(x + 9, y - 60.5, 6, 0, TAU);
      g.stroke();
      break;
    }
    case 'cellardoor': {
      // The cellar door the five come out of: an arched door ajar, warm light spilling, stairs up behind.
      contact(g, x, y, 34);
      inkFill(g, '#2a1e15', () => g.roundRect(x - 34, y - 118, 68, 118, [34, 34, 0, 0]), 2);
      inkFill(g, '#ffc874', () => g.roundRect(x - 26, y - 108, 52, 108, [26, 26, 0, 0]), 1);
      g.fillStyle = 'rgba(160,96,40,.55)';
      for (let k = 0; k < 6; k++) g.fillRect(x - 26 + k * 6, y - 6 - k * 14, 52 - k * 6, 3);
      inkFill(g, '#5a3a20', () => {
        g.moveTo(x - 26, y);
        g.lineTo(x - 26, y - 82);
        g.quadraticCurveTo(x - 24, y - 104, x - 6, y - 108);
        g.lineTo(x - 2, y - 4);
        g.closePath();
      }, 1.4);
      for (const by of [-90, -30]) inkFill(g, IRON, () => g.rect(x - 24, y + by, 20, 3), 0.7);
      ell(g, '#c99a3a', x - 8, y - 54, 1.6, 1.6);
      break;
    }
    case 'winerack': {
      contact(g, x, y, 40);
      inkFill(g, WOOD_DARK, () => g.rect(x - 40, y - 90, 80, 90), 1.6);
      for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 7; col++) {
          const bx = x - 34 + col * 11;
          const by = y - 82 + row * 14;
          ell(g, '#0c0806', bx, by, 4.6, 4.6);
          if (r() < 0.75) {
            ell(g, ['#2a3a24', '#3a1a1a', '#1e2a1a'][Math.floor(r() * 3)], bx, by, 3.4, 3.4);
            ell(g, 'rgba(255,240,200,.35)', bx - 1, by - 1, 0.9, 0.9);
          }
        }
      }
      break;
    }
  }
}
const propSprite = (p) => sprite(`mineprop2${p.k}${p.x}`, [p.x - (p.half ?? 80), p.y - 160, (p.half ?? 80) * 2, 168], (g) => paintProp(g, p));

// ---------- The world: outside, the wall, the shaft, props behind the floors ----------
const SHAFT = { x0: 6940, x1: 7190 };
// The lift shaft: its steel headframe and guide rails, the end wall of the mine past it.
const shaftSprite = () =>
  sprite('mineshaft', [SHAFT.x0 - 20, -320, 900, 860], (g) => {
    const r = seeded(9020);
    g.fillStyle = vfade(g, -320, BOTTOM, [
      [0, '#0a0706'],
      [0.8, '#140e0a'],
      [1, '#3a1608'],
    ]);
    g.fillRect(SHAFT.x0, -320, SHAFT.x1 - SHAFT.x0, BOTTOM + 320);
    for (const gx of [SHAFT.x0 + 70, SHAFT.x1 - 10]) {
      inkFill(g, IRON, () => g.rect(gx - 3, -320, 6, BOTTOM + 320), 1);
      for (let by = -300; by < BOTTOM; by += 40) ell(g, IRON_LIT, gx, by, 1, 1);
    }
    // The shaft's back: dark rock behind the guides. The end wall past it: rock, high to the roof, lit on its face by the bulbs.
    g.save();
    g.beginPath();
    g.rect(SHAFT.x0, -320, SHAFT.x1 - SHAFT.x0, BOTTOM + 320);
    g.clip();
    lumpsIn(g, r, SHAFT.x0, -320, SHAFT.x1, BOTTOM, ['#120d0a', '#16100c', '#0e0a08'], 'under', 2.2);
    g.restore();
    const wall = [];
    for (let py = BOTTOM; py > -320; py -= 30) wall.push([SHAFT.x1 + r() * 10, py]);
    const wallPath = () => {
      g.moveTo(SHAFT.x1 + 900, -320);
      g.lineTo(SHAFT.x1 + 900, BOTTOM);
      for (const p of wall) g.lineTo(p[0], p[1]);
      g.closePath();
    };
    g.beginPath();
    wallPath();
    g.fillStyle = vfade(g, -320, BOTTOM, [
      [0, '#0e0a08'],
      [0.6, ROCK],
      [1, '#2a1208'],
    ]);
    g.fill();
    g.save();
    g.beginPath();
    wallPath();
    g.clip();
    lumpsIn(g, r, SHAFT.x1, -320, SHAFT.x1 + 900, BOTTOM, ['#1a130e', '#16100c', '#1e1610'], 'under', 2.2);
    g.restore();
    g.strokeStyle = 'rgba(230,180,120,.22)';
    g.lineWidth = 1.4;
    path(g, wall);
    g.stroke();
    // A ladder up the shaft's side, for whoever fixes the lift.
    g.fillStyle = '#3a2a1a';
    g.fillRect(SHAFT.x1 - 34, -320, 2.4, BOTTOM + 320);
    g.fillRect(SHAFT.x1 - 22, -320, 2.4, BOTTOM + 320);
    for (let py = -316; py < BOTTOM; py += 11) g.fillRect(SHAFT.x1 - 34, py, 14.4, 2);
    // The headframe over the shaft: a steel A-frame, the sheave wheel, a red lamp.
    g.strokeStyle = IRON;
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(SHAFT.x0 + 10, 160);
    g.lineTo(SHAFT.x0 + 135, 40);
    g.lineTo(SHAFT.x1 + 2, 160);
    g.stroke();
    g.strokeStyle = INK;
    g.lineWidth = 1;
    g.stroke();
    inkFill(g, '#2e2c2a', () => g.arc(SHAFT.x0 + 135, 44, 16, 0, TAU), 1.4);
    g.strokeStyle = IRON_LIT;
    g.lineWidth = 1;
    g.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      g.moveTo(SHAFT.x0 + 135, 44);
      g.lineTo(SHAFT.x0 + 135 + Math.cos(a) * 14, 44 + Math.sin(a) * 14);
    }
    g.stroke();
    beam(g, SHAFT.x0, 160, SHAFT.x1 + 4, 8, IRON);
  });

// Behind the floors (drawRoad, before the platforms).
export function drawMineWorld(g, road, camp, l, right, now) {
  // Nov 16: nothing of the old warehouse; the cellar's in crown.js.
  if (road.club) l = Math.max(l, SECRET - 40);
  if (right < l) return;
  // Nov 16: the hoist tower where the mouth was.
  if (road.rope && l < road.rope.glass + 40) drawTowerWorld(g, road.rope, l, right);
  drawWall(g, l, right);
  if (right > SHAFT.x0 - 20) stamp(g, shaftSprite());
  for (const p of PROPS) if (!(road.club && p.x < SECRET) && p.x + (p.half ?? 80) > l && p.x - (p.half ?? 80) < right) stamp(g, propSprite(p));
  // Lamps, flickering.
  for (const [x, y] of LAMPS) {
    if (x < l - 60 || x > right + 60) continue;
    const k = 0.75 + 0.12 * Math.sin(now / 90 + x) + 0.08 * Math.sin(now / 37 + x * 0.3);
    g.globalAlpha = k * 0.7;
    stamp(g, glowSprite(), x + 9, y + 6);
  }
  g.globalAlpha = 1;
  // The call bell's light: dark until you ring, then blinking while the lift comes.
  if (6020 > l - 40 && 6020 < right + 40 && camp?.bx) {
    const on = camp.op || Math.floor(now / 400) % 2 === 0;
    ell(g, on ? '#ffb040' : '#4a2a1a', 6020, 345 - 98, 2.4, 2.4);
    if (on) {
      g.globalAlpha = 0.5;
      g.save();
      g.translate(6020, 345 - 98);
      g.scale(0.25, 0.25);
      stamp(g, glowSprite());
      g.restore();
      g.globalAlpha = 1;
    }
  }
}

// ---------- Live, after the floors (still behind the players) ----------
const glowSprite = () =>
  sprite('mineglow', [-60, -60, 120, 120], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 60);
    f.addColorStop(0, 'rgba(255,196,110,.5)');
    f.addColorStop(0.4, 'rgba(255,170,80,.16)');
    f.addColorStop(1, 'rgba(255,170,80,0)');
    g.fillStyle = f;
    g.fillRect(-60, -60, 120, 120);
  });
const puffSprite = () =>
  sprite('minepuff', [-10, -10, 20, 20], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 10);
    f.addColorStop(0, 'rgba(235,228,214,.5)');
    f.addColorStop(1, 'rgba(235,228,214,0)');
    g.fillStyle = f;
    g.fillRect(-10, -10, 20, 20);
  });
// The front of the mouth: grass outside, over the floor's top.
const grassSprite = () =>
  sprite('minegrass', [-1200, 380, MOUTH + 1180, 50], (g) => {
    const r = seeded(611);
    g.lineCap = 'round';
    for (let x = -1190; x < MOUTH - 6; x += 3 + r() * 4) {
      const h = 6 + r() * 12;
      g.strokeStyle = r() < 0.5 ? '#6f6c58' : '#a3a596';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x, 421);
      g.quadraticCurveTo(x + 1, 421 - h * 0.6, x + (r() - 0.3) * 6, 421 - h);
      g.stroke();
    }
  });
// The accident board's number and when it last went back to 0.
let downsSeen = 0;
// The barrels on the last frame, so one shot to bits can burst where it was.
let lastBr = [];
let rkSeen = 0;
let bursts = [];
let flipAt = -1e9;
let resetAt = 0;
export function drawMineLive(g, road, camp, l, right, now, you) {
  if (road.club) {
    l = Math.max(l, SECRET - 40);
    if (right < l) return;
  }
  if (road.rope && l < road.rope.glass + 40) drawTowerLive(g, road.rope, camp, l, right, now);
  // The mouth's phone, ringing for nobody until you're past.
  if (372 > l - 40 && 372 < right + 40) {
    const ring = you < 640 && now % 3000 < 1200;
    const s = ring ? Math.sin(now / 22) * 1.4 : 0;
    g.save();
    g.translate(372 + s, 420 - 62);
    // A wall crank phone: a tall wooden box, two brass bell domes on its top, the mouthpiece horn on its front, the receiver on its
    // hook at the side on a cord, the crank on the other side, a little shelf at the bottom.
    inkFill(g, '#5a3c22', () => g.roundRect(-8, -14, 16, 30, 2.5), 1.3);
    g.fillStyle = 'rgba(255,220,170,.2)';
    g.fillRect(-7, -13, 2, 28);
    for (const bx of [-4, 4]) inkFill(g, '#d9a441', () => g.arc(bx, -14, 3.2, Math.PI, 0), 0.9);
    inkFill(g, '#1a1410', () => {
      g.moveTo(0, -2);
      g.lineTo(8, -5);
      g.lineTo(8, 3);
      g.closePath();
    }, 0.8);
    inkFill(g, '#4a3220', () => g.rect(-9, 14, 18, 3), 0.9);
    inkFill(g, '#1a1410', () => g.roundRect(-14, -12, 4, 13, 2), 0.9);
    g.strokeStyle = '#1a1410';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(-12, 1);
    g.quadraticCurveTo(-12, 10, -8, 8);
    g.stroke();
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(8, 6);
    g.lineTo(12, 6);
    g.lineTo(12, 10);
    g.stroke();
    if (ring) {
      g.strokeStyle = 'rgba(255,236,190,.8)';
      g.lineWidth = 1.2;
      for (const d of [-1, 1]) {
        g.beginPath();
        g.arc(0, -16, 10 + (now % 300) / 60, d < 0 ? Math.PI * 0.8 : -Math.PI * 0.2, d < 0 ? Math.PI * 1.2 : Math.PI * 0.2);
        g.stroke();
      }
    }
    g.restore();
  }
  // The bottling line: bottles riding the belt out from under the filler.
  if (865 > l - 160 && 865 < right + 160) {
    const off = (now / 50) % 22;
    for (let bx = 845 + off; bx < 990; bx += 22) bottle(g, bx, 372, 1);
  }
  // A barrel shot to bits: gold, not oil, spraying out and bouncing on the boards.
  const rk = camp?.rk ?? 0;
  if (!road.club && rk > rkSeen && lastBr.length) {
    const now2 = camp?.br ?? [];
    const gone = lastBr.find((b) => !now2.some((n) => Math.abs(n.x - b.x) < 40)) ?? lastBr[0];
    bursts.push({ x: gone.x, y: gone.y, at: now });
    play('chime');
  }
  rkSeen = rk;
  lastBr = camp?.br ?? [];
  for (const b of bursts) {
    const e = (now - b.at) / 1000;
    if (e > 3) continue;
    const r = seeded(b.at % 9973);
    for (let k = 0; k < 22; k++) {
      const vx = (r() - 0.5) * 220;
      const vy = 160 + r() * 200;
      const t = Math.min(e, (2 * vy) / 900);
      const x = b.x + vx * t;
      const y = Math.min(b.y, b.y - 16 - vy * t + 450 * t * t);
      g.globalAlpha = clamp(3 - e, 0, 1);
      inkFill(g, k % 3 ? '#e6b53e' : '#f6d46a', () => g.ellipse(x, y - 2, 3.2, 2.2, 0, 0, TAU), 0.8);
      ell(g, 'rgba(255,250,220,.9)', x - 1, y - 3, 1, 0.6);
    }
    g.globalAlpha = 1;
  }
  bursts = bursts.filter((b) => now - b.at < 3000);
  // The coffee, steaming.
  if (2566 > l - 40 && 2566 < right + 40) {
    for (let k = 0; k < 5; k++) {
      const u = ((now / 2400 + k / 5) % 1);
      g.globalAlpha = (1 - u) * 0.8;
      stamp(g, puffSprite(), 2560 + Math.sin(u * 6 + k) * 3 - u * 6, 345 - 58 - u * 34);
    }
    g.globalAlpha = 1;
  }
  // The accident board: 214 days until someone gets knocked off, then 0, and it counts up again until the next.
  const downs = camp?.kd ?? 0;
  if (downs !== downsSeen) {
    if (downs > downsSeen) {
      flipAt = now;
      resetAt = now;
      play('clocktick');
    }
    downsSeen = downs;
  }
  if (2486 > l - 60 && 2486 < right + 60) {
    const days = downs === 0 ? 214 : Math.min(99, Math.floor((now - resetAt) / 7000));
    const flip = clamp((now - flipAt) / 260, 0, 1);
    g.save();
    g.translate(2486, 345 - 78.5);
    g.scale(1, flip < 1 ? Math.abs(Math.cos(flip * Math.PI)) : 1);
    g.fillStyle = '#f2e6c8';
    g.font = FONT(15);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(String(days), 0, 1);
    g.restore();
  }
  // The canary, in its cage under a roof beam: asleep, until the board goes back to 0, then singing a while.
  if (3812 > l - 60 && 3812 < right + 60) {
    const cx = 3812;
    const cy = 140;
    g.strokeStyle = '#1a1410';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(cx, cy - 26);
    g.lineTo(cx, -200);
    g.stroke();
    const sway = Math.sin(now / 900) * 0.04;
    g.save();
    g.translate(cx, cy - 26);
    g.rotate(sway);
    g.translate(0, 26);
    g.scale(1.5, 1.5);
    g.strokeStyle = '#c99a3a';
    g.lineWidth = 0.9;
    g.beginPath();
    for (let k = -2; k <= 2; k++) {
      g.moveTo(k * 4.2, -18);
      g.lineTo(k * 5, 6);
    }
    g.arc(0, -18, 9, Math.PI, 0);
    g.stroke();
    inkFill(g, '#8a6a2a', () => g.ellipse(0, 6, 12, 2.6, 0, 0, TAU), 1);
    const awake = now - flipAt < 4000;
    const hop = awake ? Math.abs(Math.sin(now / 160)) * 2 : 0;
    inkFill(g, '#ffd84a', () => g.ellipse(0, -2 - hop, 4.6, 3.8, 0, 0, TAU), 1);
    inkFill(g, '#ffd84a', () => g.arc(2.6, -6 - hop, 2.8, 0, TAU), 1);
    inkFill(g, '#e88a2a', () => {
      g.moveTo(5, -6.4 - hop);
      g.lineTo(7.6, -5.6 - hop);
      g.lineTo(5, -4.8 - hop);
      g.closePath();
    }, 0.5);
    // His tiny gold crown.
    inkFill(g, '#e6b53e', () => {
      g.moveTo(0.8, -8.4 - hop);
      g.lineTo(0.8, -10.6 - hop);
      g.lineTo(1.9, -9.6 - hop);
      g.lineTo(2.8, -11.2 - hop);
      g.lineTo(3.7, -9.6 - hop);
      g.lineTo(4.6, -10.6 - hop);
      g.lineTo(4.6, -8.4 - hop);
      g.closePath();
    }, 0.4);
    if (awake) ell(g, INK, 3.4, -6.4 - hop, 0.6, 0.8);
    else {
      g.strokeStyle = INK;
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(2.6, -6.2);
      g.lineTo(4.2, -6.2);
      g.stroke();
    }
    g.restore();
    g.fillStyle = 'rgba(255,240,200,.85)';
    g.textAlign = 'center';
    if (awake) {
      g.font = FONT(9, 600);
      for (let k = 0; k < 3; k++) {
        const u = ((now / 1100 + k / 3) % 1);
        g.globalAlpha = 1 - u;
        g.fillText('♪', cx + 10 + u * 16 + Math.sin(u * 8) * 2, cy - 10 - u * 26);
      }
    } else {
      g.font = FONT(6, 600);
      const u = (now / 2200) % 1;
      g.globalAlpha = 1 - u;
      g.fillText('z', cx + 8 + u * 8, cy - 12 - u * 14);
    }
    g.globalAlpha = 1;
  }
  // The half ladder on the shaft top's face, and its sign.
  if (3520 > l - 40 && 3520 < right + 40) {
    g.fillStyle = WOOD;
    g.fillRect(3516, 280, 2.6, 66);
    g.fillRect(3528, 280, 2.6, 66);
    for (let y = 286; y < 344; y += 9) g.fillRect(3516, y, 14.6, 2);
    g.strokeStyle = INK;
    g.lineWidth = 0.8;
    g.strokeRect(3516, 280, 14.6, 66);
    board(g, 3523, 262, 40, 14, ['LADDER UNDER', 'REPAIR'], { fill: '#d8c8a0', size: 4.6, tilt: -0.08 });
  }
  // A rat on the rafter, back and forth, with a cigar stub.
  if (5240 > l - 120 && 5240 < right + 120) {
    const t = now / 1000;
    const u = (Math.sin(t * 0.5) + 1) / 2;
    const rx = 5150 + u * 180;
    const f = Math.cos(t * 0.5) >= 0 ? 1 : -1;
    g.fillStyle = '#2a2018';
    g.fillRect(5120, 132, 240, 7);
    g.fillStyle = 'rgba(180,130,80,.3)';
    g.fillRect(5120, 132, 240, 1.2);
    g.save();
    g.translate(rx, 132);
    g.scale(f, 1);
    const step = Math.sin(t * 14) * 0.8;
    inkFill(g, '#5a5048', () => g.ellipse(0, -4, 7, 4, 0, 0, TAU), 1);
    inkFill(g, '#5a5048', () => g.ellipse(6, -5, 3.6, 3, 0.2, 0, TAU), 1);
    ell(g, '#c88a8a', 5, -8, 1.6, 1.6);
    ell(g, INK, 8, -5.4, 0.6, 0.6);
    g.strokeStyle = '#8a6a6a';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(-7, -3);
    g.quadraticCurveTo(-14, -4 + step, -17, 0);
    g.stroke();
    g.fillStyle = '#5a3a1e';
    g.fillRect(9, -4.4, 5, 1.6);
    ell(g, `rgba(255,${130 + Math.round(60 * Math.sin(now / 200))},40,1)`, 14.2, -3.6, 0.9, 0.9);
    g.restore();
  }
}

// ---------- Over everyone: dust, a shower when someone goes off, the dark foreground strip ----------
const FRONT_W = 1600;
// Jagged rock and broken timber only: round shapes over the lava read as holes or bubbles. Tops caught by the lava's warm light.
const frontSprite = () =>
  sprite('minefront', [0, -100, FRONT_W, 104], (g) => {
    const r = seeded(8127);
    const rims = [];
    // Low rubble the whole way, then taller crags here and there.
    const ridge = [];
    for (let x = 0; x <= FRONT_W; x += 14) ridge.push([x, -8 - r() * 12]);
    for (let x = 80 + r() * 100; x < FRONT_W - 80; x += 200 + r() * 180) {
      const h = 40 + r() * 46;
      const w = 30 + r() * 40;
      for (const p of ridge) {
        const d = Math.abs(p[0] - x) / w;
        if (d < 1) p[1] = Math.min(p[1], -h * (1 - d) ** 1.4 - r() * 6);
      }
    }
    g.fillStyle = '#080504';
    g.beginPath();
    g.moveTo(0, 4);
    for (const p of ridge) g.lineTo(p[0], p[1]);
    g.lineTo(FRONT_W, 4);
    g.closePath();
    g.fill();
    rims.push(ridge);
    // Broken timbers leaning out of the rubble.
    for (let x = 160 + r() * 200; x < FRONT_W - 60; x += 380 + r() * 260) {
      const a = (r() - 0.5) * 0.7;
      const len = 50 + r() * 30;
      g.save();
      g.translate(x, 0);
      g.rotate(a);
      g.fillStyle = '#0a0705';
      g.beginPath();
      g.moveTo(-5, 0);
      g.lineTo(-5, -len);
      g.lineTo(-1, -len - 6);
      g.lineTo(1, -len + 2);
      g.lineTo(5, -len - 3);
      g.lineTo(5, 0);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(255,170,100,.3)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(-5, -len);
      g.lineTo(-1, -len - 6);
      g.lineTo(1, -len + 2);
      g.lineTo(5, -len - 3);
      g.stroke();
      g.restore();
    }
    g.strokeStyle = 'rgba(255,170,100,.32)';
    g.lineWidth = 1.2;
    path(g, ridge);
    g.stroke();
  });
const voidSprite = () =>
  sprite('minevoid', [0, 0, 4, 100], (g) => {
    g.fillStyle = vfade(g, 0, 100, [
      [0, 'rgba(3,2,2,0)'],
      [1, 'rgba(3,2,2,1)'],
    ]);
    g.fillRect(0, 0, 4, 100);
  });
let showerAt = -1e9;
let showerSeen = 0;
export function drawMineOver(g, road, view, now, camp) {
  const downs = camp?.kd ?? 0;
  if (downs > showerSeen) showerAt = now;
  showerSeen = downs;
  // Dust in the lamplight, slow.
  g.fillStyle = 'rgba(255,226,170,.55)';
  for (let k = 0; k < 40; k++) {
    const fx = (k * 0.618034) % 1;
    const fy = (k * 0.414214 + 0.17) % 1;
    const x = view.l + ((fx * view.w + now * 0.006 * (1 + (k % 3)) + Math.sin(now / 2000 + k) * 20) % view.w);
    const y = view.t + ((fy * view.h + now * 0.004 * (1 + (k % 2))) % view.h);
    g.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(now / 1500 + k));
    g.fillRect(x, y, 1.3, 1.3);
  }
  g.globalAlpha = 1;
  // When a man goes off, the roof sheds a little: grains falling across the top of the screen.
  const e = now - showerAt;
  if (e < 1600) {
    g.fillStyle = 'rgba(190,160,120,.8)';
    for (let k = 0; k < 30; k++) {
      const x = view.l + ((k * 97.13) % view.w);
      const y = view.t + 20 + (e / 1000) * (180 + (k % 5) * 40) + ((e / 1000) ** 2) * 200 - (k % 7) * 12;
      g.globalAlpha = 1 - e / 1600;
      g.fillRect(x, y, 1.4, 2.2);
    }
    g.globalAlpha = 1;
  }
  // Nothing under the floors but the dark: everything below the lowest floor fades to black (a fall goes down into it).
  g.drawImage(voidSprite(), view.l, 440, view.w, 100);
  g.fillStyle = '#030202';
  g.fillRect(view.l, 539, view.w, view.t + view.h - 539);
  // The foreground strip, at 1.35x the world, along the bottom edge.
  const bottom = view.t + view.h;
  const off = (((view.l * 1.35) % FRONT_W) + FRONT_W) % FRONT_W;
  void off;
  void bottom;
}

