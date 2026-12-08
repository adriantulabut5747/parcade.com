// Area 4's chase: the things he uses, drawn live (chase.js owns their rules, basement.js the room around them). Each is in the room from
// the start and only changes because he (or you) did something to it: bottles in their rack cells, the cask on its wedge, the jar shelf,
// the kitchen's swinging doors, the pans on their rail, the cold store's strip curtain and its carcasses, the hall's runner and coat stand,
// the poker table, the laundry's lines, sheets, cash and cart, the long-case clock, the boiler's valve, gauge and steam, the gate and its
// lever, the coal chute and its heap, the lantern, the fire, the washroom door, the card room's green lamp, his door out. No gradient is made
// here (they run every frame). Every shape, colour and number mine, unseen by Adrian.
import { glow, light, ink, line, oval, seeded, mix, TAU } from './paint.js';
import { BM, WC, GREEN_LAMP } from './basement.js';

const BRASS = '#b88a3e';
const GILT = '#c9a24a';
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// ---------- Glass ----------
// A bottle's end in its rack cell.
export function drawRackBottle(g, x, y) {
  oval(g, '#16301a', x, y, 3.4, 3.4);
  oval(g, '#0a160c', x, y, 1.8, 1.8);
  oval(g, 'rgba(170,220,150,.5)', x - 1.2, y - 1.3, 0.9, 0.7);
}
// A wine bottle side on (in his hand, or in the air turning): green glass, cream label, foil, a glint. s scales it.
export function drawBottle(g, x, y, a, s = 1.5) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(s, s);
  ink(g, '#1c4a2a', () => g.roundRect(-3, -7, 6, 11, 1.8), 0.7);
  ink(g, '#1c4a2a', () => g.rect(-1.2, -11, 2.4, 4.4), 0.6);
  g.fillStyle = '#8a1c1c';
  g.fillRect(-1.3, -11.6, 2.6, 2.4);
  g.fillStyle = '#e8d8b0';
  g.fillRect(-3, -3, 6, 3.4);
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.fillRect(-2, -6, 1, 9);
  g.restore();
}
// What's left on the floor: a stain (wine, jam, oil) with glass in it, or spilt coal.
export function drawDecal(g, d) {
  if (d.k === 'coal') {
    const r = seeded(d.seed);
    for (let i = 0; i < 14; i++) oval(g, i % 3 ? '#121214' : '#1e1e22', d.x + (r() - 0.5) * d.w, 4 - r() * 9, 1.4 + r() * 1.6, 1 + r());
    return;
  }
  oval(g, d.c, d.x, 1, d.w, 3.6);
  oval(g, d.c, d.x + d.w * 0.5, -3, d.w * 0.4, 1.8);
  const r = seeded(d.seed);
  for (let i = 0; i < 6; i++) {
    const x = d.x + (r() - 0.5) * d.w * 1.6;
    line(g, 'rgba(220,235,245,.7)', 0.6, [[x, 4 - r() * 9], [x + 1.6, 3 - r() * 9]]);
  }
}

// ---------- The tunnel's cask ----------
// A cask lying, its head toward us, turned by a as it rolls; on its wedge until he kicks it out.
export function drawCask(g, x, y, a, wedged) {
  oval(g, 'rgba(0,0,0,.35)', x, -1, 15, 2.2);
  g.save();
  g.translate(x, y);
  g.rotate(a);
  ink(g, '#4a2c14', () => g.ellipse(0, 0, 13, 14, 0, 0, TAU), 1.4);
  for (let k = -3; k <= 3; k++) line(g, 'rgba(0,0,0,.35)', 0.6, [[k * 3.2, -13], [k * 3.2, 13]]);
  g.strokeStyle = '#1e1e22';
  g.lineWidth = 1.8;
  g.beginPath();
  g.ellipse(0, 0, 11.6, 12.6, 0, 0, TAU);
  g.stroke();
  g.strokeStyle = 'rgba(255,214,150,.3)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.ellipse(0, 0, 12, 13, 0, 3.6, 5.2);
  g.stroke();
  oval(g, '#1a0e06', 0, 7, 1.6, 1.6);
  g.fillStyle = 'rgba(236,232,220,.55)';
  g.fillRect(-4, -3, 8, 1.2);
  g.restore();
  if (wedged) {
    ink(g, '#6a4a2a', () => {
      g.moveTo(x + 9, 0);
      g.lineTo(x + 22, 0);
      g.lineTo(x + 9, -7);
      g.closePath();
    }, 0.8);
    ink(g, '#6a4a2a', () => {
      g.moveTo(x - 9, 0);
      g.lineTo(x - 20, 0);
      g.lineTo(x - 9, -6);
      g.closePath();
    }, 0.8);
  }
}
// The wedge he kicked out, lying where it went.
export function drawWedge(g, x, a) {
  g.save();
  g.translate(x, -3);
  g.rotate(a);
  ink(g, '#6a4a2a', () => {
    g.moveTo(-6, 3);
    g.lineTo(7, 3);
    g.lineTo(-6, -4);
    g.closePath();
  }, 0.8);
  g.restore();
}

// ---------- The pantry's tall shelf ----------
// Pivot on its bottom left corner (px, 0): ang 0 standing (34 x 96), -PI/2 on its side across the way. jars: still on it.
export const SHELF_W = 34;
export const SHELF_H = 96;
export function drawShelf(g, px, ang, jars) {
  g.save();
  g.translate(px, 0);
  g.rotate(ang);
  // Upright it stands a little back against the wall, darker.
  ink(g, '#5a3a20', () => g.rect(0, -SHELF_H, 4, SHELF_H), 0.8);
  ink(g, '#5a3a20', () => g.rect(SHELF_W - 4, -SHELF_H, 4, SHELF_H), 0.8);
  g.fillStyle = '#2a1a10';
  g.fillRect(4, -SHELF_H, SHELF_W - 8, SHELF_H);
  const r = seeded(1046);
  for (const y of [-4, -34, -64, -94]) {
    ink(g, '#6a4a2a', () => g.rect(0, y, SHELF_W, 3), 0.6);
    if (!jars || y === -94) continue;
    for (let x = 7; x < SHELF_W - 4; x += 7.5) {
      const c = ['#a83a24', '#c86a2a', '#6a8a2a', '#8a2a48', '#c8a03a'][Math.floor(r() * 5)];
      const h = 12 + r() * 6;
      g.fillStyle = 'rgba(200,220,210,.3)';
      g.fillRect(x - 3, y - h, 6, h);
      g.fillStyle = c;
      g.fillRect(x - 2.4, y - h * 0.8, 4.8, h * 0.78);
      g.fillStyle = '#e8dcc0';
      g.fillRect(x - 3.2, y - h - 1.4, 6.4, 1.8);
      g.fillStyle = 'rgba(255,255,255,.35)';
      g.fillRect(x - 2, y - h + 1, 0.7, h - 2);
    }
  }
  g.strokeStyle = '#0b0a0a';
  g.lineWidth = 1;
  g.strokeRect(0, -SHELF_H, SHELF_W, SHELF_H);
  g.restore();
}

// ---------- The kitchen's swinging doors ----------
// Hung in the doorway at x, side on: th 0 shut (edge on), +PI/2 swung right into the kitchen, -PI/2 left at you. Two leaves, one behind
// the other, swinging together; louvres below a round window, a brass push plate.
export const DOOR_W = 30;
export function drawSwingDoors(g, x, th) {
  for (const back of [1, 0]) {
    const w = DOOR_W * Math.sin(th) * (back ? 0.96 : 1);
    const face = Math.abs(Math.cos(th));
    const y0 = -98 + back * 3;
    const y1 = -6;
    const a = Math.min(x, x + w);
    const ww = Math.max(2.4, Math.abs(w));
    const k = back ? 0.6 : 1;
    g.fillStyle = `rgb(${Math.round((150 - face * 40) * k)},${Math.round((150 - face * 44) * k)},${Math.round((132 - face * 40) * k)})`;
    g.fillRect(a, y0, ww, y1 - y0);
    if (ww > 8) {
      for (let y = -46; y < -14; y += 4) line(g, `rgba(0,0,0,${0.3 * k})`, 0.6, [[a + 2, y], [a + ww - 2, y]]);
      g.fillStyle = back ? '#1c2a30' : '#3a5058';
      g.beginPath();
      g.ellipse(a + ww / 2, -76, ww * 0.24, 8, 0, 0, TAU);
      g.fill();
      if (!back) {
        g.fillStyle = 'rgba(255,240,210,.35)';
        g.fillRect(a + ww / 2 - ww * 0.1, -82, ww * 0.06, 6);
        g.fillStyle = BRASS;
        g.fillRect(a + ww * 0.15, -58, ww * 0.7, 4);
      }
    }
    g.strokeStyle = '#0b0a0a';
    g.lineWidth = 1;
    g.strokeRect(a, y0, ww, y1 - y0);
  }
  // The hinge post.
  ink(g, '#2a2a2e', () => g.rect(x - 1.5, -100, 3, 96), 0.5);
}

// ---------- The kitchen's pans ----------
// Six pans on the rail over the sink, their round bottoms to us; taken: the one he grabs is gone; sw their sway.
export const PANS = [1952, 1968, 1986, 2004, 2020, 2034];
export const PAN_TAKEN = 3;
export function drawPans(g, taken, sw) {
  PANS.forEach((x, i) => {
    if (taken && i === PAN_TAKEN) return;
    const r = 5 + ((i * 7) % 4);
    const a = sw * (1 + (i % 3) * 0.3) * (i % 2 ? 1 : -1);
    const hx = x + Math.sin(a) * 14;
    const hy = -96 + 4 + 14;
    line(g, '#2a2a2c', 1, [[x, -93], [x, -89]]);
    line(g, '#3a3a3e', 1.8, [[x, -89], [hx, hy - r]]);
    ink(g, i % 2 ? '#b8743a' : '#3a3a3e', () => g.ellipse(hx, hy, r, r, 0, 0, TAU), 0.9);
    oval(g, i % 2 ? 'rgba(255,220,170,.35)' : 'rgba(255,255,255,.18)', hx - r * 0.35, hy - r * 0.35, r * 0.35, r * 0.2, -0.6);
  });
}
// A frying pan spinning through the air (or lying on the floor: a 0 and flat).
export function drawPan(g, x, y, a, flat) {
  g.save();
  g.translate(x, y);
  if (flat) {
    ink(g, '#3a3a3e', () => g.ellipse(0, -2, 8, 2.4, 0, 0, TAU), 0.8);
    line(g, '#2a2a2c', 2, [[7, -2], [17, -3]]);
  } else {
    g.rotate(a);
    const sx = Math.max(0.2, Math.abs(Math.cos(a * 1.7)));
    ink(g, '#3a3a3e', () => g.ellipse(0, 0, 8 * sx, 8, 0, 0, TAU), 0.9);
    oval(g, 'rgba(255,255,255,.2)', -2 * sx, -3, 3 * sx, 1.6, -0.6);
    line(g, '#2a2a2c', 2.2, [[7 * sx, 0], [18, 0]]);
  }
  g.restore();
}

// ---------- The cold store ----------
// The strip curtain in the doorway at x: each strip bent by d (-1 to 1) toward where it was pushed.
export function drawStrips(g, x, strips) {
  strips.forEach((s, i) => {
    const top = BM.HEAD + 4;
    const x0 = x - 7 + i * 2.6;
    const x1 = x0 + s.d * 34;
    g.fillStyle = 'rgba(200,222,236,.24)';
    g.beginPath();
    g.moveTo(x0 - 2.4, top);
    g.lineTo(x0 + 2.4, top);
    g.quadraticCurveTo(x0 + s.d * 10 + 2.4, -60, x1 + 3, -2);
    g.lineTo(x1 - 3, -2);
    g.quadraticCurveTo(x0 + s.d * 10 - 2.4, -60, x0 - 2.4, top);
    g.fill();
    line(g, 'rgba(230,244,255,.35)', 0.5, [[x0 + 2.4, top], [x1 + 3, -2]]);
  });
  ink(g, '#5a6066', () => g.rect(x - 10, BM.HEAD, 20, 5), 0.6);
}
// A side of beef on its hook: the trolley on the rail at x, the drop chain, the hook, the meat, swinging by sw.
export const RAIL_Y = -206;
export const CHAIN = 88;
export function drawCarcass(g, x, sw) {
  ink(g, '#3a3e44', () => g.rect(x - 5, RAIL_Y - 4, 10, 6), 0.6);
  oval(g, '#2a2c30', x, RAIL_Y - 2, 2.6, 2.6);
  g.save();
  g.translate(x, RAIL_Y);
  g.rotate(-sw);
  for (let y = 2; y < CHAIN - 6; y += 5) oval(g, '#4a5056', 0, y, 1.2, 2.2);
  g.strokeStyle = '#6a7076';
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(2.5, CHAIN - 2, 3.5, Math.PI, Math.PI * 2.4);
  g.stroke();
  // The side: fat white along its back, red meat, the bone's line, frost on it.
  ink(g, '#9a2a24', () => {
    g.moveTo(0, CHAIN);
    g.quadraticCurveTo(12, CHAIN + 8, 13, CHAIN + 30);
    g.quadraticCurveTo(15, CHAIN + 54, 6, CHAIN + 74);
    g.quadraticCurveTo(-2, CHAIN + 78, -7, CHAIN + 70);
    g.quadraticCurveTo(-13, CHAIN + 44, -9, CHAIN + 18);
    g.quadraticCurveTo(-6, CHAIN + 6, 0, CHAIN);
    g.closePath();
  }, 1.1);
  g.fillStyle = '#e8dcc8';
  g.beginPath();
  g.moveTo(8, CHAIN + 6);
  g.quadraticCurveTo(15, CHAIN + 34, 9, CHAIN + 66);
  g.lineTo(5, CHAIN + 64);
  g.quadraticCurveTo(10, CHAIN + 34, 4, CHAIN + 8);
  g.closePath();
  g.fill();
  line(g, '#d8c8b0', 1.6, [[-2, CHAIN + 10], [-4, CHAIN + 40], [-1, CHAIN + 66]]);
  for (let k = 0; k < 5; k++) line(g, 'rgba(240,220,210,.35)', 0.7, [[-8 + k, CHAIN + 24 + k * 9], [6, CHAIN + 22 + k * 9]]);
  oval(g, 'rgba(235,245,255,.3)', -4, CHAIN + 30, 3, 10);
  g.restore();
}

// ---------- The hall ----------
// The runner along the floor from x0 to x1 (red, a gold border, fringe); bump: a ruck travelling at bx; bunch: folds piled at its right end.
export function drawRug(g, x0, x1, bump, bx, bunch) {
  // Lies on the floor's top round the middle line (2.5D, Nov 22).
  const y0 = -8;
  const y1 = 8;
  const lift = (x) => bump * 9 * Math.exp(-(((x - bx) / 26) ** 2));
  g.fillStyle = '#6a1c16';
  g.beginPath();
  for (let x = x0; x <= x1; x += 6) g.lineTo(x, y0 - lift(x));
  for (let x = x1; x >= x0; x -= 6) g.lineTo(x, y1 - lift(x) * 0.8);
  g.closePath();
  g.fill();
  g.strokeStyle = GILT;
  g.lineWidth = 0.8;
  g.beginPath();
  for (let x = x0 + 3; x <= x1 - 3; x += 6) g.lineTo(x, y0 + 2 - lift(x));
  g.stroke();
  g.beginPath();
  for (let x = x0 + 3; x <= x1 - 3; x += 6) g.lineTo(x, y1 - 2 - lift(x) * 0.8);
  g.stroke();
  for (let x = x0 + 14; x < x1 - 10; x += 22) oval(g, 'rgba(200,160,80,.45)', x, (y0 + y1) / 2 - lift(x) * 0.9, 3.4, 2.2);
  for (const ex of [x0, x1]) for (let y = y0; y < y1; y += 2) line(g, '#d8c8a0', 0.5, [[ex, y - lift(ex)], [ex + (ex === x0 ? -3 : 3), y - lift(ex)]]);
  if (bunch > 0) {
    for (let k = 0; k < 3; k++) {
      const x = x1 - 6 - k * 9;
      ink(g, '#6a1c16', () => g.ellipse(x, 4, 7, 6 + bunch * 5, 0, Math.PI, 0), 0.8);
    }
  }
  g.strokeStyle = '#0b0a0a';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let x = x0; x <= x1; x += 6) g.lineTo(x, y0 - lift(x));
  g.stroke();
}
// The coat stand, pivot at its foot (x, 0); ang 0 standing, toward -PI/2 fallen across the way. A hat and a coat on it.
export const COAT_H = 72;
export function drawCoatStand(g, x, ang) {
  g.save();
  g.translate(x, 0);
  g.rotate(ang);
  line(g, '#2a1a10', 1.8, [[-7, 0], [0, -6], [7, 0]]);
  line(g, '#3a2414', 2.4, [[0, 0], [0, -COAT_H]]);
  for (const s of [-1, 1]) line(g, '#3a2414', 1.4, [[0, -COAT_H + 6], [s * 7, -COAT_H + 2]]);
  ink(g, '#2a2620', () => {
    g.moveTo(-2, -COAT_H + 4);
    g.lineTo(-10, -COAT_H + 50);
    g.lineTo(4, -COAT_H + 52);
    g.lineTo(4, -COAT_H + 4);
    g.closePath();
  }, 0.8);
  g.restore();
}

// ---------- The card room ----------
// The poker table, pivot on its left foot (px, 0): ang 0 standing (72 wide, 34 high), toward -PI/2 flipped on its edge at you, the felt
// facing you. chips: the chips and cards still on it.
export const TABLE_W = 72;
export const TABLE_H = 34;
export function drawTable(g, px, ang, chips) {
  g.save();
  g.translate(px, 0);
  g.rotate(ang);
  for (const x of [6, TABLE_W - 9]) ink(g, '#3a1c10', () => g.rect(x, -TABLE_H + 4, 3, TABLE_H - 4), 0.7);
  ink(g, '#3a1c10', () => g.rect(3, -TABLE_H + 4, TABLE_W - 6, 6), 0.8);
  ink(g, '#2a5a34', () => g.rect(0, -TABLE_H, TABLE_W, 4.6), 1);
  g.fillStyle = '#4a2a18';
  g.fillRect(0, -TABLE_H, 3, 4.6);
  g.fillRect(TABLE_W - 3, -TABLE_H, 3, 4.6);
  g.fillStyle = 'rgba(255,255,255,.12)';
  g.fillRect(3, -TABLE_H, TABLE_W - 6, 0.8);
  if (chips) {
    for (const [x, n, c] of [[16, 5, '#c8423a'], [22, 3, '#e8e0d0'], [50, 6, '#1a1a1e'], [56, 4, '#c8423a']]) {
      for (let k = 0; k < n; k++) ink(g, c, () => g.ellipse(x, -TABLE_H - 1 - k * 1.4, 3, 1, 0, 0, TAU), 0.3);
    }
    for (const x of [30, 36, 42]) {
      g.fillStyle = '#f0e8d8';
      g.fillRect(x, -TABLE_H - 0.8, 4.6, 0.8);
    }
    ink(g, 'rgba(220,235,245,.5)', () => g.rect(62, -TABLE_H - 7, 4, 7), 0.4);
  }
  g.restore();
}
// The card room's green lamp on its cord from the ceiling, swinging by sw; drawn after the light (it's the light).
export function greenLampAt(sw) {
  const [x, top, len] = GREEN_LAMP;
  return [x + Math.sin(sw) * len, top + Math.cos(sw) * len];
}
export function drawGreenLamp(g, sw, t) {
  const [x, top] = GREEN_LAMP;
  const [lx, ly] = greenLampAt(sw);
  line(g, '#141416', 1.2, [[x, top], [lx, ly - 6]]);
  g.save();
  g.translate(lx, ly);
  g.rotate(-sw);
  ink(g, '#1e4a2a', () => {
    g.moveTo(-22, 6);
    g.quadraticCurveTo(-18, -4, -5, -6);
    g.lineTo(5, -6);
    g.quadraticCurveTo(18, -4, 22, 6);
    g.closePath();
  }, 1.1);
  g.fillStyle = 'rgba(255,255,255,.18)';
  g.fillRect(-14, -3, 10, 1);
  oval(g, 'rgba(255,246,210,.95)', 0, 6.5, 17, 2.2);
  g.restore();
  const f = 0.95 + 0.05 * Math.sin(t / 97);
  light(g, '240,250,200', lx, ly + 8, 30, 0.5 * f);
}

// ---------- The laundry ----------
// The lines across the room (y), the sheets on them (each { x, w, sw }), the cash on the high line, flapping.
export const LINE_Y = -112;
export const CASH_Y = -136;
export function drawLines(g, a, b, t) {
  line(g, '#d8d0b8', 0.7, [[a, LINE_Y], [b, LINE_Y + 2]]);
  line(g, '#d8d0b8', 0.7, [[a, CASH_Y], [b, CASH_Y + 2]]);
  for (let x = a + 20; x < b - 10; x += 13) {
    const f = Math.sin(t / 260 + x * 0.7) * 0.25;
    g.save();
    g.translate(x, CASH_Y + 1);
    g.rotate(f * 0.5);
    g.fillStyle = '#9cb07a';
    g.fillRect(-4, 1, 8, 4.6 * (0.8 + Math.abs(Math.cos(f * 4)) * 0.2));
    g.fillStyle = 'rgba(40,60,30,.4)';
    g.fillRect(-2.4, 2.4, 4.8, 1.6);
    g.fillStyle = '#c8b48a';
    g.fillRect(-0.8, -1.4, 1.6, 3.4);
    g.restore();
  }
}
export function drawSheet(g, s, t) {
  const h = 70;
  const sw = s.sw + Math.sin(t / 900 + s.x) * 0.04;
  const bx = sw * 18;
  g.fillStyle = 'rgba(232,228,216,.94)';
  g.beginPath();
  g.moveTo(s.x - s.w / 2, LINE_Y);
  g.lineTo(s.x + s.w / 2, LINE_Y);
  g.quadraticCurveTo(s.x + s.w / 2 + bx * 0.4, LINE_Y + h * 0.6, s.x + s.w / 2 + bx, LINE_Y + h);
  for (let k = 4; k >= 0; k--) g.lineTo(s.x - s.w / 2 + bx + (k / 4) * s.w, LINE_Y + h + Math.sin(k * 2.3 + t / 400) * 2);
  g.quadraticCurveTo(s.x - s.w / 2 + bx * 0.4, LINE_Y + h * 0.6, s.x - s.w / 2, LINE_Y);
  g.closePath();
  g.fill();
  for (let k = 1; k < 5; k++) {
    const x = s.x - s.w / 2 + (k / 5) * s.w;
    line(g, 'rgba(120,110,95,.28)', 1.2, [[x, LINE_Y + 2], [x + bx * 0.6, LINE_Y + h * 0.6], [x + bx, LINE_Y + h - 2]]);
  }
  g.strokeStyle = 'rgba(0,0,0,.45)';
  g.lineWidth = 0.7;
  g.stroke();
  for (const dx of [-s.w / 2 + 3, s.w / 2 - 3]) {
    g.fillStyle = '#c8b48a';
    g.fillRect(s.x + dx - 0.8, LINE_Y - 2, 1.6, 4);
  }
  // Drips off the hem.
  const p = ((t + s.x * 13) % 1400) / 1400;
  g.fillStyle = 'rgba(200,220,230,.6)';
  g.fillRect(s.x + bx + (s.w / 5) * ((s.x / 7) % 3 | 0), LINE_Y + h + p * (-LINE_Y - h), 0.8, 1.8);
}
// The laundry cart: a wicker basket on an iron frame, castors, washing piled in it. roll turns the castors.
export const CART_W = 54;
export const CART_H = 42;
export function drawCart(g, x, roll) {
  oval(g, 'rgba(0,0,0,.35)', x, -1, 30, 2.4);
  for (const dx of [-21, 21]) {
    oval(g, '#1a1a1c', x + dx, -4, 4, 4);
    line(g, '#6a6a70', 0.8, [[x + dx, -4], [x + dx + Math.cos(roll) * 3.4, -4 + Math.sin(roll) * 3.4]]);
  }
  line(g, '#2a2a2e', 1.8, [[x - 26, -9], [x + 26, -9]]);
  ink(g, '#a8844a', () => g.roundRect(x - 26, -CART_H + 4, CART_W - 2, CART_H - 14, 3), 1);
  for (let k = -24; k < 26; k += 4) line(g, 'rgba(60,40,20,.4)', 0.6, [[x + k, -CART_H + 5], [x + k, -11]]);
  for (let y = -CART_H + 8; y < -10; y += 4) line(g, 'rgba(255,230,180,.15)', 0.5, [[x - 25, y], [x + 25, y]]);
  for (const [dx, r] of [[-14, 9], [0, 11], [14, 8]]) ink(g, '#e8e2d4', () => g.ellipse(x + dx, -CART_H + 4, r, 6, 0, Math.PI, 0), 0.6);
  line(g, '#2a2a2e', 1.6, [[x + 26, -CART_H + 6], [x + 34, -CART_H - 2]]);
}

// ---------- The junk room's clock ----------
// Pivot on its bottom left corner (px, 0): ang 0 standing (22 x 80), toward -PI/2 fallen across the way. broken: its glass gone.
export const CLOCK_W = 22;
export const CLOCK_H = 80;
export function drawClock(g, px, ang, t, broken) {
  g.save();
  g.translate(px, 0);
  g.rotate(ang);
  ink(g, '#3a2010', () => g.rect(0, -14, CLOCK_W, 14), 1);
  ink(g, '#4a2a14', () => g.rect(2, -60, CLOCK_W - 4, 46), 1.1);
  ink(g, '#5a3418', () => g.roundRect(-1, -CLOCK_H, CLOCK_W + 2, 22, [7, 7, 0, 0]), 1.1);
  oval(g, '#d8ccb0', CLOCK_W / 2, -70, 7, 7);
  g.strokeStyle = '#1a1410';
  g.lineWidth = 0.6;
  g.beginPath();
  g.arc(CLOCK_W / 2, -70, 7, 0, TAU);
  g.stroke();
  const hm = (t / 60000) * TAU;
  line(g, '#1a1410', 0.7, [[CLOCK_W / 2, -70], [CLOCK_W / 2 + Math.sin(hm) * 5.4, -70 - Math.cos(hm) * 5.4]]);
  line(g, '#1a1410', 0.9, [[CLOCK_W / 2, -70], [CLOCK_W / 2 + Math.sin(2.1) * 3.6, -70 - Math.cos(2.1) * 3.6]]);
  ink(g, '#0e0806', () => g.roundRect(6, -54, CLOCK_W - 12, 34, 4), 0.7);
  if (ang > -0.05) {
    const a = Math.sin(t / 318) * 0.22;
    line(g, '#8a7040', 0.7, [[CLOCK_W / 2, -52], [CLOCK_W / 2 + Math.sin(a) * 24, -52 + Math.cos(a) * 24]]);
    oval(g, BRASS, CLOCK_W / 2 + Math.sin(a) * 24, -52 + Math.cos(a) * 24, 2.4, 2.4);
  }
  if (!broken) {
    g.fillStyle = 'rgba(160,190,200,.14)';
    g.fillRect(7, -53, 2, 32);
  }
  g.restore();
}

// ---------- The boiler room ----------
// The handwheel on its stem (x, y), turned a.
export const VALVE = [6620, -46];
export function drawValve(g, a) {
  const [x, y] = VALVE;
  g.strokeStyle = '#7a1c16';
  g.lineWidth = 2.2;
  g.beginPath();
  g.arc(x, y, 8, 0, TAU);
  g.stroke();
  for (let k = 0; k < 4; k++) line(g, '#7a1c16', 1.4, [[x, y], [x + Math.cos(a + (k * Math.PI) / 2) * 8, y + Math.sin(a + (k * Math.PI) / 2) * 8]]);
  oval(g, '#3a3a40', x, y, 2, 2);
  oval(g, 'rgba(255,200,170,.3)', x - 4, y - 5, 2, 1);
}
// The big gauge's needle (u 0 low, 1 in the red), trembling as it climbs.
export const GAUGE = [6560, -150];
export function drawGauge(g, u, t) {
  const [x, y] = GAUGE;
  const a = Math.PI * 0.8 + Math.PI * 1.4 * clamp01(u) + (u > 0.05 ? Math.sin(t / 37) * 0.04 * u : 0);
  line(g, '#1a1a1c', 1, [[x, y], [x + Math.cos(a) * 11, y + Math.sin(a) * 11]]);
  oval(g, '#1a1a1c', x, y, 1.6, 1.6);
}
// The steam blasting down out of the broken flange at x and rolling out over the floor; on 0-1.
export const JET = [6490, -86];
export function drawSteam(g, on, t) {
  if (on <= 0.01) return;
  const [x, y0] = JET;
  for (let k = 0; k < 22; k++) {
    const v = (t / 380 + k / 22) % 1;
    const sp = 4 + v * 40;
    const px = x + Math.sin(k * 2.39 + t / 300) * sp;
    const py = y0 + 4 + v * (-y0 - 8);
    const r = 5 + v * 14;
    oval(g, `rgba(236,236,232,${(0.42 * on * (1 - v * 0.55)).toFixed(3)})`, px, py, r, r * 0.8);
  }
  for (let k = 0; k < 8; k++) {
    const v = (t / 900 + k / 8) % 1;
    const dir = k % 2 ? 1 : -1;
    oval(g, `rgba(230,230,226,${(0.3 * on * (1 - v)).toFixed(3)})`, x + dir * (20 + v * 70), -10 - v * 10, 14 + v * 20, 7 + v * 6);
  }
  oval(g, `rgba(255,255,255,${(0.55 * on).toFixed(3)})`, x, y0 + 6, 5, 4);
}
// The gate down out of its slot over the doorway at x (u 0 up, 1 shut), its lever on the wall past it (lu 0 up, 1 pulled), the chain.
export const LEVER = [7100, -40];
export function drawGate(g, x, u) {
  const foot = mix(BM.HEAD + 6, 0, u);
  const top = Math.max(BM.HEAD - 22, foot - 140);
  for (const dx of [-8, -4, 0, 4, 8]) line(g, '#2a2a30', 2, [[x + dx, top], [x + dx, foot]]);
  for (let y = foot - 10; y > top; y -= 16) line(g, '#3a3a42', 2.2, [[x - 10, y], [x + 10, y]]);
  for (const dx of [-8, -4, 0, 4, 8]) {
    g.fillStyle = '#4a4a52';
    g.beginPath();
    g.moveTo(x + dx - 1.6, foot);
    g.lineTo(x + dx, foot + 5);
    g.lineTo(x + dx + 1.6, foot);
    g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,.12)';
  g.fillRect(x - 10, foot - 10, 20, 0.7);
}
export function drawLever(g, lu) {
  const [x, y] = LEVER;
  ink(g, '#2a2a2e', () => g.rect(x - 5, y - 6, 10, 14), 0.8);
  const a = mix(-2.2, -0.5, lu);
  const hx = x + Math.cos(a) * 18;
  const hy = y + Math.sin(a) * 18;
  line(g, '#3a3a40', 2.4, [[x, y], [hx, hy]]);
  ink(g, '#1a1a1c', () => g.roundRect(hx - 2.5, hy - 4, 5, 8, 2), 0.6);
  // Its chain up the wall and across to the gate's slot.
  line(g, '#4a4a52', 1, [[x, y - 6], [x, BM.HEAD - 26], [x - 40 + 8, BM.HEAD - 26]]);
}
// The coal chute's gate at its mouth (open 0-1 slides it back), its chain hanging to a ring at a man's reach (pull 0-1).
export const CHUTE = [7300, -150];
export function drawChute(g, open, pull) {
  const [x, y] = CHUTE;
  ink(g, '#3a3a40', () => g.rect(x - 18 - open * 30, y - 3, 36, 5), 0.8);
  const cy = -48 + pull * 10;
  for (let yy = y + 4; yy < cy; yy += 5) oval(g, '#5a5a62', x + 22, yy, 1.2, 2.2);
  g.strokeStyle = '#5a5a62';
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(x + 22, cy + 3, 3, 0, TAU);
  g.stroke();
}
// The coal coming down (pour 0-1) and the heap it makes (h, 0 to its full height), around x.
export function drawCoal(g, h, pour, t) {
  const [x, y] = CHUTE;
  if (pour > 0) {
    for (let k = 0; k < 26; k++) {
      const v = (t / 260 + k / 26) % 1;
      const py = y + v * (-y - h);
      oval(g, k % 3 ? '#141416' : '#26262a', x + Math.sin(k * 3.1) * 8, py, 2 + (k % 3), 1.6 + (k % 2));
    }
    for (let k = 0; k < 6; k++) {
      const v = (t / 700 + k / 6) % 1;
      oval(g, `rgba(60,60,64,${(0.25 * (1 - v) * pour).toFixed(3)})`, x + Math.sin(k) * 20, -h - v * 30, 10 + v * 16, 6 + v * 8);
    }
  }
  if (h <= 1) return;
  const w = h * 1.35;
  g.fillStyle = '#0e0e10';
  g.beginPath();
  g.moveTo(x - w, 0);
  g.quadraticCurveTo(x - w * 0.3, -h * 1.25, x, -h);
  g.quadraticCurveTo(x + w * 0.3, -h * 1.25, x + w, 0);
  g.fill();
  const r = seeded(7300);
  for (let i = 0; i < 70; i++) {
    const u = r() - 0.5;
    const top = -h * (1 - Math.abs(u) * 2) ** 0.8;
    const yy = top + r() * -top;
    oval(g, r() < 0.5 ? '#18181c' : '#26262a', x + u * w * 1.9, yy, 1.6 + r() * 2.2, 1.2 + r() * 1.6, r());
    if (r() < 0.2) oval(g, 'rgba(200,210,230,.4)', x + u * w * 1.9 - 0.6, yy - 0.8, 0.6, 0.5);
  }
}
// The coal store's lantern (a hurricane lamp: bail, cap, globe, flame, tank) at x, y (its globe's middle); lit adds its glow.
export function drawLantern(g, x, y, t, lit = true) {
  g.strokeStyle = '#2a2a2e';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(x, y - 7, 6, Math.PI, 0);
  g.stroke();
  ink(g, '#3a3a40', () => g.rect(x - 4, y - 9, 8, 3), 0.6);
  g.fillStyle = 'rgba(255,220,150,.55)';
  g.beginPath();
  g.ellipse(x, y, 4.5, 6, 0, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(0,0,0,.6)';
  g.lineWidth = 0.6;
  g.stroke();
  if (lit) {
    const f = 0.85 + 0.15 * Math.sin(t / 61) * Math.sin(t / 23);
    oval(g, '#fff4c8', x, y + 1, 1.4, 3 * f);
    light(g, '255,200,120', x, y, 16, 0.55 * f);
  }
  ink(g, '#3a3a40', () => g.roundRect(x - 5, y + 5, 10, 4, 1.2), 0.6);
}
// Fire on the floor at x, w wide; a its strength 0-1. Tongues licking up, a core, embers; its light goes on in the glow pass.
export function drawFire(g, x, w, t, a) {
  if (a <= 0.01) return;
  for (let k = 0; k < 9; k++) {
    const u = k / 8 - 0.5;
    const fx = x + u * w;
    const hh = (16 + 22 * Math.abs(Math.sin(t / (90 + k * 13) + k))) * a * (1 - Math.abs(u) * 0.9);
    g.fillStyle = k % 2 ? 'rgba(255,120,40,.85)' : 'rgba(255,170,60,.85)';
    g.beginPath();
    g.moveTo(fx - 6, 0);
    g.quadraticCurveTo(fx - 4, -hh * 0.6, fx + Math.sin(t / 70 + k) * 3, -hh);
    g.quadraticCurveTo(fx + 4, -hh * 0.5, fx + 6, 0);
    g.fill();
    g.fillStyle = 'rgba(255,236,170,.9)';
    g.beginPath();
    g.moveTo(fx - 2.6, 0);
    g.quadraticCurveTo(fx - 1.6, -hh * 0.4, fx + Math.sin(t / 60 + k) * 1.6, -hh * 0.55);
    g.quadraticCurveTo(fx + 1.6, -hh * 0.3, fx + 2.6, 0);
    g.fill();
  }
  for (let k = 0; k < 10; k++) {
    const v = (t / 1100 + k / 10) % 1;
    g.fillStyle = `rgba(255,190,90,${(0.9 * (1 - v) * a).toFixed(3)})`;
    g.fillRect(x + Math.sin(k * 2.7 + t / 400) * w * 0.5, -10 - v * 70, 1.2, 1.2);
  }
  for (let k = 0; k < 5; k++) {
    const v = (t / 1600 + k / 5) % 1;
    oval(g, `rgba(30,24,22,${(0.3 * (1 - v) * a).toFixed(3)})`, x + Math.sin(k * 1.7) * 10, -40 - v * 80, 10 + v * 18, 7 + v * 10);
  }
}

// ---------- Doors ----------
// The washroom door in the hall's back wall (u 0 shut, 1 open in): the lit little room behind it, the leaf turning on its left hinge.
export function drawWCDoor(g, u) {
  const [a, b] = WC;
  const top = -106;
  if (u > 0) {
    g.fillStyle = '#7a6040';
    g.fillRect(a, top, b - a, -top + BM.BACK);
    g.fillStyle = '#d8d0b8';
    g.fillRect(a + 2, BM.BACK - 26, b - a - 4, 3);
    ink(g, '#e8e4d8', () => g.roundRect(a + 18, BM.BACK - 18, 14, 16, 3), 0.6);
    line(g, '#3a3a40', 0.7, [[a + 30, top + 6], [a + 30, -60]]);
    ink(g, '#e8e4d8', () => g.rect(a + 18, top + 4, 18, 8), 0.5);
    glow(g, '255,210,140', (a + b) / 2, -60, 30, 0.5 * u, 40);
  }
  const w = (b - a) * Math.cos(u * 1.35);
  ink(g, '#5a3a22', () => g.rect(a, top, Math.max(2, w), -top + BM.BACK), 1);
  if (w > 10) {
    g.strokeStyle = 'rgba(0,0,0,.4)';
    g.strokeRect(a + w * 0.14, top + 6, w * 0.72, 34);
    g.strokeRect(a + w * 0.14, top + 48, w * 0.72, 28);
    oval(g, BRASS, a + w * 0.84, -56, 2, 2);
    g.fillStyle = '#e8dcc0';
    g.fillRect(a + w * 0.3, top + 12, w * 0.4, 6);
  }
}
// His door out in the end wall at x, side on like the kitchen's: u 0 shut, 1 thrown open into the night.
export function drawEndDoor(g, x, u) {
  const th = u * 1.45;
  const w = 40 * Math.sin(th);
  const ww = Math.max(3, w);
  g.fillStyle = `rgb(${Math.round(84 - Math.cos(th) * 30)},${Math.round(58 - Math.cos(th) * 22)},${Math.round(36 - Math.cos(th) * 14)})`;
  g.fillRect(x, -104, ww, 104);
  if (ww > 8) for (const y of [-92, -50, -14]) {
    g.fillStyle = '#1c1c20';
    g.fillRect(x, y, ww, 4);
    oval(g, '#5a5a62', x + ww - 3, y + 2, 0.8, 0.8);
  }
  g.strokeStyle = '#0b0a0a';
  g.lineWidth = 1;
  g.strokeRect(x, -104, ww, 104);
  if (u < 0.05) {
    // Shut: the night's blue round its edges.
    g.fillStyle = 'rgba(160,190,235,.8)';
    g.fillRect(x - 1, -104, 1.2, 104);
  }
}
