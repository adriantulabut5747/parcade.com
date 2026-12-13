// Seedea's arena, The Tide Steps (Dec 13). Adrian's calls: a new arena for a hero who had none, unique, no floating floors, wide open sides
// where people fall (William's, Emman's, Ken's widths), "epic cuz she the ocean princess", the side arches' feet taken out ("too much
// platform"). Mine, from the design page he approved: the sea palace at moonrise, its seven floors (sim.js `TIDE_STEPS`) and every shape,
// colour and number drawn here.
//
// The floors, bottom up: the causeway between the two sea spires; the two pool steps (basins the maidens' urns pour into) and the stack in
// the middle; the two cliff ledges on the spires' tops; the throne bridge under the coral gate, with the shell throne at its middle. The
// moon rises behind the gate. Nothing floats: every floor stands on stone down to the sea (the stack on the causeway, the pool steps on
// the towers' feet, the ledges on the spires, the bridge on the gate's posts).
//
// Baked once (bakeTideSteps): sky, moon, stars, the far sea, the spires, towers, gate and floors. Live (drawTideLive): the urns' water, the
// lanterns' flames, the glints on the moon's path. Her kit, live and flat (no per-frame gradients, no glows): Undertow's chevrons then its
// streaks; the Blowholes' rings then their jets; the Breaker's wave down the causeway; Spring Tide's crest line and its sea.
import { TAU, clamp01, mix, seeded, vgrad, hgrad } from './paint.js';
import { MAPS, TIDE_STEPS, H, UNDER_WARN, UNDER_LIVE, BLOW_HOLES, JET_W, JET_LIVE, jetMark, jetFire, BREAK_WARN, BREAK_RUN, BREAK_AFTER, BREAK_H, BREAK_ROW, breakFront, tidePhase, tideLevel, TIDE_LINES, TIDE_OUT, TIDE_THRONE } from './sim.js';

const INK = '#1e2430';
const CREAM = '#f1e6c8';
const FOAM = '#e8f1f5';
const WHITE = '#f6fbfb';
const MOON = '#f4ecc8';
const STONE = ['#d8cfbb', '#b4ab98', '#8a8478', '#5a5a58'];
const ROCK = ['#4a5e66', '#34464e', '#22323a', '#141f26'];
const CORAL = ['#e58c74', '#c46c58', '#8e4a3e'];
const GOLD = ['#e2b062', '#a9732f'];
const TEAL = ['#2b7480', '#1f5f6e', '#3e9aa3'];
const SEA = 492;
const PL = () => MAPS[TIDE_STEPS].platforms;
// The maidens' towers: x of the tower's middle, the pool step it pours into.
const TOWERS = [
  [255, 0],
  [705, 1],
];
const URN_Y = 172;
const LANTERNS = [
  [318, 420],
  [642, 420],
  [402, 116],
  [558, 116],
];

// ---------- The bake ----------
export function bakeTideSteps(g, view, left, top, wide, tall) {
  const r = seeded(9137);
  const right = left + wide;
  // Night over the sea, lighter toward the horizon under the moon.
  g.fillStyle = vgrad(g, top, 400, [
    [0, '#060d20'],
    [0.45, '#0f2442'],
    [0.8, '#1e4660'],
    [1, '#3c6e7e'],
  ]);
  g.fillRect(left, top, wide, 400 - top);
  // Stars, fewer toward the moon.
  for (let i = 0; i < 260; i++) {
    const x = left + r() * wide;
    const y = top + r() * (360 - top);
    const near = Math.hypot(x - 480, y - 128) < 150;
    if (near && r() < 0.8) continue;
    g.globalAlpha = 0.25 + r() * 0.6;
    g.fillStyle = r() < 0.15 ? CREAM : '#dfe8ee';
    const s = r() < 0.08 ? 2 : 1.2;
    g.fillRect(x, y, s, s);
  }
  g.globalAlpha = 1;
  moon(g, 480, 128, 64);
  // The far sea: the horizon, swells, the moon's path down to the causeway.
  g.fillStyle = vgrad(g, 380, SEA + 20, [
    [0, '#2f5e70'],
    [0.35, '#1d4456'],
    [1, '#0c2633'],
  ]);
  g.fillRect(left, 380, wide, SEA + 20 - 380);
  for (let y = 386; y < SEA; y += 6 + (y - 380) * 0.08) {
    g.globalAlpha = 0.18;
    g.fillStyle = '#5f97a2';
    for (let x = left + r() * 40; x < right; x += 30 + r() * 60) g.fillRect(x, y, 8 + r() * 26, 1);
  }
  for (let y = 382; y < SEA; y += 3 + (y - 380) * 0.05) {
    const w = 8 + (y - 380) * 0.5;
    g.globalAlpha = 0.25 + 0.4 * r();
    g.fillStyle = MOON;
    g.fillRect(480 - w / 2 + (r() - 0.5) * w * 0.6, y, w * (0.3 + r() * 0.4), 1.2);
  }
  g.globalAlpha = 1;
  // Far sea stacks and a far palace on the horizon, dark against the sky.
  for (const [x, w, h] of [
    [left + 40, 50, 46],
    [-120, 70, 70],
    [60, 30, 30],
    [880, 40, 36],
    [1060, 80, 64],
    [right - 90, 54, 40],
  ])
    farStack(g, x, w, h);
  farPalace(g, -260, 380);
  farPalace(g, 1180, 380);
  // The two sea spires carrying the cliff ledges, standing in the sea; the open water either side of them.
  const P = PL();
  spire(g, P[4], -1, r);
  spire(g, P[5], 1, r);
  // The gate's posts down to the stack, and the coral arch over the throne bridge, framing the moon.
  gate(g, P[6], r);
  // The maidens' towers behind the pool steps, their banners, the urns.
  for (const [x, k] of TOWERS) tower(g, x, P[1 + k * 2], k ? 1 : -1, r);
  // The causeway, its arches over the sea, the stack on it, the pool steps, the bridge.
  causeway(g, P[0], r);
  stack(g, P[2], r);
  pool(g, P[1]);
  pool(g, P[3]);
  ledge(g, P[4], r);
  ledge(g, P[5], r);
  bridge(g, P[6]);
  throne(g, TIDE_THRONE[0], TIDE_THRONE[1]);
  for (const [x, y] of BLOW_HOLES) blowhole(g, x, y);
  for (const [x, y] of LANTERNS.slice(0, 2)) lanternPost(g, x, y);
  for (const [x, y] of LANTERNS.slice(2)) lanternHung(g, x, y);
}

function moon(g, x, y, rad) {
  // Halo rings in the sky's own blue, flat: no coloured glow.
  for (const [k, a] of [
    [2.1, 0.06],
    [1.6, 0.08],
    [1.25, 0.1],
  ]) {
    g.globalAlpha = a;
    g.fillStyle = '#9fc0cc';
    g.beginPath();
    g.arc(x, y, rad * k, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
  g.fillStyle = MOON;
  g.beginPath();
  g.arc(x, y, rad, 0, TAU);
  g.fill();
  g.fillStyle = '#e4d8b2';
  for (const [dx, dy, s] of [
    [-20, -14, 14],
    [16, 10, 18],
    [-8, 26, 9],
    [26, -22, 7],
    [-34, 12, 6],
  ]) {
    g.beginPath();
    g.arc(x + dx, y + dy, s, 0, TAU);
    g.fill();
  }
}

function farStack(g, x, w, h) {
  g.fillStyle = '#1a3442';
  g.beginPath();
  g.moveTo(x - w / 2, 384);
  g.lineTo(x - w * 0.3, 384 - h * 0.7);
  g.lineTo(x - w * 0.1, 384 - h);
  g.lineTo(x + w * 0.2, 384 - h * 0.85);
  g.lineTo(x + w / 2, 384);
  g.closePath();
  g.fill();
}

// A palace far out on the water: towers and domes, one lit window each.
function farPalace(g, x, y) {
  g.fillStyle = '#183242';
  for (const [dx, w, h, dome] of [
    [-60, 22, 60, 1],
    [-30, 40, 34, 0],
    [0, 26, 90, 1],
    [30, 40, 40, 0],
    [62, 20, 54, 1],
  ]) {
    g.fillRect(x + dx - w / 2, y - h, w, h);
    if (dome) {
      g.beginPath();
      g.arc(x + dx, y - h, w / 2, Math.PI, 0);
      g.fill();
      g.fillRect(x + dx - 1, y - h - w / 2 - 10, 2, 10);
    }
  }
  g.fillStyle = CREAM;
  g.globalAlpha = 0.55;
  for (const dx of [-60, 0, 62]) g.fillRect(x + dx - 2, y - 30, 4, 6);
  g.globalAlpha = 1;
}

// A sea spire: dark rock from the sea up to the ledge's underside, wider at its foot, ribbed, with coral and wet streaks.
function spire(g, pl, side, r) {
  const x0 = pl.x + 14;
  const x1 = pl.x + pl.w - 14;
  const y0 = pl.y + 8;
  const foot = SEA + 30;
  const pts = [[x0, y0]];
  for (let y = y0 + 20; y < foot; y += 22) pts.push([x0 - 6 - (y - y0) * 0.05 + (r() - 0.5) * 8, y]);
  pts.push([x0 - 22, foot]);
  pts.push([x1 + 22, foot]);
  for (let y = foot - 22; y > y0; y -= 22) pts.push([x1 + 6 + (y - y0) * 0.05 + (r() - 0.5) * 8, y]);
  pts.push([x1, y0]);
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = hgrad(g, x0 - 20, x1 + 20, side < 0 ? [[0, ROCK[2]], [0.45, ROCK[1]], [1, ROCK[3]]] : [[0, ROCK[3]], [0.55, ROCK[1]], [1, ROCK[2]]]);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.stroke();
  // Ribs of strata, and the moon's light down the side that faces it.
  g.strokeStyle = 'rgba(10,18,24,.5)';
  g.lineWidth = 1.2;
  for (let y = y0 + 18; y < foot; y += 16 + r() * 10) {
    g.beginPath();
    g.moveTo(x0 - 4, y);
    g.quadraticCurveTo((x0 + x1) / 2, y + 4 + r() * 4, x1 + 4, y + (r() - 0.5) * 4);
    g.stroke();
  }
  g.fillStyle = 'rgba(200,226,228,.18)';
  const lit = side < 0 ? x1 - 4 : x0 + 4;
  g.fillRect(lit - 3, y0 + 6, 6, foot - y0 - 30);
  // Coral and weed where the sea reaches, white wash at the foot.
  for (let i = 0; i < 6; i++) coralSprig(g, x0 + r() * (x1 - x0), SEA - 6 - r() * 40, 6 + r() * 8, r() < 0.5 ? CORAL[0] : CORAL[1]);
  foamLine(g, x0 - 24, x1 + 24, SEA - 2, r);
}

function coralSprig(g, x, y, s, col) {
  g.strokeStyle = INK;
  g.lineWidth = 3.6;
  g.lineCap = 'round';
  const arms = [
    [0, -s],
    [-s * 0.6, -s * 0.7],
    [s * 0.55, -s * 0.8],
  ];
  for (const pass of [0, 1]) {
    if (pass) {
      g.strokeStyle = col;
      g.lineWidth = 2;
    }
    g.beginPath();
    for (const [dx, dy] of arms) {
      g.moveTo(x, y);
      g.quadraticCurveTo(x + dx * 0.3, y + dy * 0.6, x + dx, y + dy);
    }
    g.stroke();
  }
}

function foamLine(g, x0, x1, y, r) {
  g.fillStyle = FOAM;
  for (let x = x0; x < x1; x += 5 + r() * 6) {
    g.globalAlpha = 0.5 + r() * 0.4;
    g.beginPath();
    g.ellipse(x, y + r() * 3, 3 + r() * 4, 1.6 + r() * 1.2, 0, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}

// The gate: two posts from beside the stack up past the throne bridge, a coral arch between them over the moon, gold bands, coral growing on it.
function gate(g, br, r) {
  // The posts stand at the stack's shoulders; the bridge runs on through them to the ledges.
  const xs = [br.x + br.w / 2 - 84, br.x + br.w / 2 + 84];
  const topY = 44;
  for (const x of xs) {
    g.fillStyle = hgrad(g, x - 12, x + 12, [[0, STONE[2]], [0.4, STONE[1]], [1, STONE[3]]]);
    g.fillRect(x - 11, topY, 22, 345 - topY);
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.strokeRect(x - 11, topY, 22, 345 - topY);
    for (const y of [topY + 10, 150, 260, 330]) {
      g.fillStyle = GOLD[0];
      g.fillRect(x - 12, y, 24, 4);
      g.fillStyle = GOLD[1];
      g.fillRect(x - 12, y + 4, 24, 1.5);
    }
    // A pearl cap on each post.
    g.fillStyle = CREAM;
    g.beginPath();
    g.arc(x, topY - 6, 8, 0, TAU);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.stroke();
  }
  // The arch: a thick band of stone grown over with coral, from post to post.
  const cx = (xs[0] + xs[1]) / 2;
  const rad = (xs[1] - xs[0]) / 2;
  for (const [w, col] of [
    [20, INK],
    [16, STONE[1]],
    [6, STONE[0]],
  ]) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.arc(cx, topY, rad, Math.PI, 0);
    g.stroke();
  }
  for (let a = Math.PI + 0.15; a < TAU - 0.1; a += 0.22 + r() * 0.1) {
    const x = cx + Math.cos(a) * rad;
    const y = topY + Math.sin(a) * rad;
    coralSprig(g, x, y - 4, 7 + r() * 6, r() < 0.6 ? CORAL[0] : CORAL[1]);
  }
  // A scallop at the keystone.
  scallop(g, cx, topY - rad - 2, 14, CREAM);
  // Banners hung from the arch either side of the moon.
  for (const x of [cx - rad * 0.62, cx + rad * 0.62]) banner(g, x, topY - Math.sqrt(rad * rad - (x - cx) ** 2) + 6, 18, 46);
}

function scallop(g, x, y, s, col) {
  g.beginPath();
  g.moveTo(x, y + s * 0.6);
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
  }
  g.closePath();
  g.fillStyle = col;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  g.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    g.beginPath();
    g.moveTo(x, y + s * 0.6);
    g.lineTo(x + Math.cos(a) * s * 0.92, y + Math.sin(a) * s * 0.92);
    g.stroke();
  }
}

// A teal banner with a gold border and a cream wave on it, a swallowtail at its foot.
function banner(g, x, y, w, h) {
  g.beginPath();
  g.moveTo(x - w / 2, y);
  g.lineTo(x + w / 2, y);
  g.lineTo(x + w / 2, y + h);
  g.lineTo(x, y + h - 8);
  g.lineTo(x - w / 2, y + h);
  g.closePath();
  g.fillStyle = TEAL[1];
  g.fill();
  g.strokeStyle = GOLD[0];
  g.lineWidth = 2;
  g.stroke();
  g.strokeStyle = INK;
  g.lineWidth = 0.8;
  g.stroke();
  g.strokeStyle = CREAM;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x - w * 0.32, y + h * 0.45);
  g.quadraticCurveTo(x - w * 0.1, y + h * 0.25, x + w * 0.05, y + h * 0.42);
  g.quadraticCurveTo(x + w * 0.2, y + h * 0.55, x + w * 0.32, y + h * 0.38);
  g.stroke();
  g.fillStyle = GOLD[0];
  g.fillRect(x - w / 2 - 2, y - 2, w + 4, 3);
}

// A maiden's tower behind a pool step: a slim round tower on the causeway, a dome, a stone maiden on it tipping her urn into the pool.
function tower(g, x, pool, side, r) {
  const w = 34;
  const t0 = URN_Y + 30;
  g.fillStyle = hgrad(g, x - w / 2, x + w / 2, [[0, STONE[2]], [0.35, STONE[1]], [0.75, STONE[2]], [1, STONE[3]]]);
  g.fillRect(x - w / 2, t0, w, 420 - t0);
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.strokeRect(x - w / 2, t0, w, 420 - t0);
  // Courses of stone, a slit window, gold bands.
  g.strokeStyle = 'rgba(30,36,48,.35)';
  g.lineWidth = 1;
  for (let y = t0 + 12; y < 420; y += 12) {
    g.beginPath();
    g.moveTo(x - w / 2, y);
    g.lineTo(x + w / 2, y);
    g.stroke();
  }
  g.fillStyle = '#1a2a36';
  g.fillRect(x - 3, t0 + 40, 6, 18);
  g.fillStyle = CREAM;
  g.globalAlpha = 0.7;
  g.fillRect(x - 2, t0 + 46, 4, 8);
  g.globalAlpha = 1;
  g.fillStyle = GOLD[0];
  g.fillRect(x - w / 2 - 2, t0 - 2, w + 4, 5);
  // The dome.
  g.beginPath();
  g.arc(x, t0, w / 2 + 2, Math.PI, 0);
  g.closePath();
  g.fillStyle = TEAL[0];
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.stroke();
  g.strokeStyle = 'rgba(232,241,245,.35)';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(x, t0, w / 2 - 4, Math.PI * 1.15, Math.PI * 1.45);
  g.stroke();
  maiden(g, x, t0 - w / 2 + 2, -side);
  banner(g, x - side * (w / 2 + 8), t0 + 70, 16, 60);
  // The water from the urn, pale and still in the bake (drawTideLive runs it); the splash ring on the pool.
  const ux = x - side * 22;
  g.fillStyle = 'rgba(210,236,238,.35)';
  g.fillRect(ux - 3, URN_Y + 6, 6, pool.y - URN_Y - 6);
  foamLine(g, ux - 12, ux + 12, pool.y - 1, r);
}

// A stone maiden standing on the dome, her urn held out to `f`'s side and tipped.
function maiden(g, x, y, f) {
  g.fillStyle = STONE[0];
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  // Gown, body, head, hair down her back.
  g.beginPath();
  g.moveTo(x - 9, y);
  g.lineTo(x - 5, y - 30);
  g.lineTo(x + 5, y - 30);
  g.lineTo(x + 9, y);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.arc(x, y - 36, 5.5, 0, TAU);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(x - f * 3, y - 40);
  g.quadraticCurveTo(x - f * 10, y - 26, x - f * 8, y - 12);
  g.lineTo(x - f * 4, y - 14);
  g.closePath();
  g.fillStyle = STONE[1];
  g.fill();
  g.stroke();
  // Arms out to the urn.
  g.lineWidth = 3.4;
  g.strokeStyle = INK;
  g.beginPath();
  g.moveTo(x, y - 27);
  g.lineTo(x + f * 16, y - 26);
  g.stroke();
  g.lineWidth = 2;
  g.strokeStyle = STONE[0];
  g.stroke();
  // The urn, tipped toward the pool.
  g.save();
  g.translate(x + f * 20, URN_Y);
  g.rotate(f * 0.8);
  g.beginPath();
  g.moveTo(-6, -8);
  g.quadraticCurveTo(-9, 2, -4, 8);
  g.lineTo(4, 8);
  g.quadraticCurveTo(9, 2, 6, -8);
  g.closePath();
  g.fillStyle = GOLD[0];
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.stroke();
  g.fillStyle = GOLD[1];
  g.fillRect(-6, -2, 12, 2);
  g.restore();
}

// A floor's top: a light lip, the face under it, ink round both.
function slab(g, x, y, w, th, top, face, lip = STONE[0]) {
  g.fillStyle = face;
  g.fillRect(x, y + 5, w, th - 5);
  g.fillStyle = top;
  g.fillRect(x - 2, y, w + 4, 6);
  g.fillStyle = lip;
  g.fillRect(x - 2, y, w + 4, 2);
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.strokeRect(x - 2, y, w + 4, 6);
  g.strokeRect(x, y + 6, w, th - 6);
}

// The causeway: dressed stone over three arches that the sea runs through, a foam line where the swell meets it.
function causeway(g, pl, r) {
  const y = pl.y;
  const th = SEA + 24 - y;
  g.fillStyle = vgrad(g, y, SEA + 24, [[0, STONE[1]], [1, STONE[3]]]);
  g.fillRect(pl.x, y + 5, pl.w, th - 5);
  // Arches: the sea through them.
  const n = 4;
  const aw = 64;
  for (let i = 0; i < n; i++) {
    const cx = pl.x + (pl.w * (i + 0.5)) / n;
    g.beginPath();
    g.moveTo(cx - aw / 2, SEA + 24);
    g.lineTo(cx - aw / 2, y + 44);
    g.arc(cx, y + 44, aw / 2, Math.PI, 0);
    g.lineTo(cx + aw / 2, SEA + 24);
    g.closePath();
    g.fillStyle = '#123444';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.stroke();
    // The arch's voussoirs.
    g.strokeStyle = 'rgba(30,36,48,.45)';
    g.lineWidth = 1;
    for (let a = Math.PI; a <= TAU + 0.01; a += Math.PI / 7) {
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * aw * 0.5, y + 44 + Math.sin(a) * aw * 0.5);
      g.lineTo(cx + Math.cos(a) * (aw * 0.5 + 8), y + 44 + Math.sin(a) * (aw * 0.5 + 8));
      g.stroke();
    }
    // Moonlight on the water under it.
    g.fillStyle = MOON;
    g.globalAlpha = 0.3;
    for (let k = 0; k < 4; k++) g.fillRect(cx - 14 + r() * 20, SEA + 2 + k * 5, 6 + r() * 10, 1);
    g.globalAlpha = 1;
  }
  // Courses of stone on the face.
  g.strokeStyle = 'rgba(30,36,48,.3)';
  g.lineWidth = 1;
  for (let yy = y + 18; yy < SEA; yy += 14) {
    g.beginPath();
    g.moveTo(pl.x, yy);
    g.lineTo(pl.x + pl.w, yy);
    g.stroke();
  }
  // A gold rail along the top's front edge, a teal frieze of waves under it.
  slab(g, pl.x, y, pl.w, 18, STONE[1], STONE[2]);
  g.fillStyle = TEAL[1];
  g.fillRect(pl.x, y + 8, pl.w, 8);
  g.strokeStyle = CREAM;
  g.lineWidth = 1.4;
  g.beginPath();
  for (let x = pl.x + 6; x < pl.x + pl.w - 10; x += 16) {
    g.moveTo(x, y + 14);
    g.quadraticCurveTo(x + 4, y + 8, x + 8, y + 12);
    g.quadraticCurveTo(x + 11, y + 15, x + 14, y + 11);
  }
  g.stroke();
  g.fillStyle = GOLD[0];
  g.fillRect(pl.x, y + 16, pl.w, 2);
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.strokeRect(pl.x, y + 6, pl.w, th - 6);
  // Its ends: rounded bastions with coral, standing in the wash.
  for (const [x, f] of [
    [pl.x, -1],
    [pl.x + pl.w, 1],
  ]) {
    coralSprig(g, x + f * 2, SEA - 4, 12, CORAL[0]);
    coralSprig(g, x - f * 12, SEA - 2, 8, CORAL[1]);
  }
  foamLine(g, pl.x - 10, pl.x + pl.w + 10, SEA - 1, r);
}

// The stack: a block of carved stone on the causeway, a great shell carved in its face.
function stack(g, pl, r) {
  g.fillStyle = hgrad(g, pl.x, pl.x + pl.w, [[0, STONE[2]], [0.5, STONE[1]], [1, STONE[2]]]);
  g.fillRect(pl.x, pl.y + 5, pl.w, 420 - pl.y - 5);
  slab(g, pl.x, pl.y, pl.w, 420 - pl.y, STONE[1], 'rgba(0,0,0,0)');
  g.globalAlpha = 0.55;
  scallop(g, pl.x + pl.w / 2, 398, 24, STONE[1]);
  g.globalAlpha = 1;
  for (const x of [pl.x + 10, pl.x + pl.w - 10]) {
    g.fillStyle = GOLD[0];
    g.fillRect(x - 3, pl.y + 8, 6, 420 - pl.y - 8);
    g.strokeStyle = INK;
    g.lineWidth = 1;
    g.strokeRect(x - 3, pl.y + 8, 6, 420 - pl.y - 8);
  }
  coralSprig(g, pl.x + 18, 418, 9, CORAL[1]);
  coralSprig(g, pl.x + pl.w - 20, 418, 7, CORAL[0]);
  void r;
}

// A pool step: a basin on a pier down to the causeway, brimming, its water flush with its rims.
function pool(g, pl) {
  const cx = pl.x + pl.w / 2;
  g.fillStyle = hgrad(g, cx - 18, cx + 18, [[0, STONE[2]], [0.5, STONE[1]], [1, STONE[3]]]);
  g.fillRect(cx - 16, pl.y + 24, 32, 420 - pl.y - 24);
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.strokeRect(cx - 16, pl.y + 24, 32, 420 - pl.y - 24);
  // The bowl.
  g.beginPath();
  g.moveTo(pl.x - 2, pl.y);
  g.lineTo(pl.x + pl.w + 2, pl.y);
  g.quadraticCurveTo(pl.x + pl.w - 4, pl.y + 26, cx + 16, pl.y + 26);
  g.lineTo(cx - 16, pl.y + 26);
  g.quadraticCurveTo(pl.x + 4, pl.y + 26, pl.x - 2, pl.y);
  g.closePath();
  g.fillStyle = vgrad(g, pl.y, pl.y + 26, [[0, STONE[1]], [1, STONE[3]]]);
  g.fill();
  g.stroke();
  g.fillStyle = GOLD[0];
  g.fillRect(pl.x + 6, pl.y + 9, pl.w - 12, 2);
  // Water to the brim, rims at each end.
  g.fillStyle = TEAL[2];
  g.fillRect(pl.x + 6, pl.y + 1, pl.w - 12, 4);
  g.fillStyle = FOAM;
  g.globalAlpha = 0.7;
  g.fillRect(pl.x + 10, pl.y + 1, pl.w - 20, 1);
  g.globalAlpha = 1;
  g.fillStyle = STONE[0];
  g.fillRect(pl.x - 2, pl.y, 8, 5);
  g.fillRect(pl.x + pl.w - 6, pl.y, 8, 5);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.strokeRect(pl.x - 2, pl.y, pl.w + 4, 5);
}

// A cliff ledge on a spire's top: rough rock with a dressed lip, weed down its edges.
function ledge(g, pl, r) {
  g.beginPath();
  g.moveTo(pl.x - 2, pl.y);
  g.lineTo(pl.x + pl.w + 2, pl.y);
  g.lineTo(pl.x + pl.w - 4, pl.y + 12);
  for (let x = pl.x + pl.w - 10; x > pl.x + 10; x -= 14) g.lineTo(x, pl.y + 14 + r() * 8);
  g.lineTo(pl.x + 4, pl.y + 12);
  g.closePath();
  g.fillStyle = ROCK[1];
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.stroke();
  slab(g, pl.x, pl.y, pl.w, 8, STONE[1], STONE[2]);
  g.strokeStyle = '#3e6a52';
  g.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const x = pl.x + 8 + r() * (pl.w - 16);
    g.beginPath();
    g.moveTo(x, pl.y + 8);
    g.quadraticCurveTo(x + 3, pl.y + 16, x - 1, pl.y + 24 + r() * 10);
    g.stroke();
  }
}

// The throne bridge: carved stone with gold trim, hung between the gate's posts.
function bridge(g, pl) {
  slab(g, pl.x, pl.y, pl.w, 16, STONE[1], STONE[2]);
  g.fillStyle = GOLD[0];
  g.fillRect(pl.x, pl.y + 8, pl.w, 3);
  g.fillStyle = GOLD[1];
  g.fillRect(pl.x, pl.y + 11, pl.w, 1.5);
  g.fillStyle = CREAM;
  for (let x = pl.x + 12; x < pl.x + pl.w - 6; x += 16) {
    g.beginPath();
    g.arc(x, pl.y + 14, 1.8, 0, TAU);
    g.fill();
  }
  // Its underside, arched between the posts.
  g.beginPath();
  g.moveTo(pl.x, pl.y + 16);
  g.quadraticCurveTo(pl.x + pl.w / 2, pl.y + 34, pl.x + pl.w, pl.y + 16);
  g.closePath();
  g.fillStyle = STONE[3];
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
}

// The shell throne: a great scallop standing on the bridge behind where she stands, pearl at its hinge, coral at its foot.
function throne(g, x, y) {
  const s = 40;
  g.beginPath();
  g.moveTo(x - 10, y);
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    const k = i % 2 ? 0.92 : 1;
    g.lineTo(x + Math.cos(a) * s * k, y - 6 + Math.sin(a) * s * 1.15 * k);
  }
  g.lineTo(x + 10, y);
  g.closePath();
  g.fillStyle = vgrad(g, y - 52, y, [[0, '#fbf3dc'], [1, '#d8c69c']]);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.stroke();
  g.lineWidth = 1;
  g.strokeStyle = 'rgba(30,36,48,.55)';
  for (let i = 1; i < 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    g.beginPath();
    g.moveTo(x, y - 4);
    g.lineTo(x + Math.cos(a) * s * 0.88, y - 6 + Math.sin(a) * s * 1.0);
    g.stroke();
  }
  g.fillStyle = CORAL[0];
  g.beginPath();
  g.ellipse(x, y - 2, 14, 4, 0, 0, TAU);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.stroke();
  g.fillStyle = '#fbf7ee';
  g.beginPath();
  g.arc(x, y - 6, 4, 0, TAU);
  g.fill();
  g.stroke();
}

function blowhole(g, x, y) {
  g.fillStyle = 'rgba(40,70,80,.5)';
  g.beginPath();
  g.ellipse(x, y + 1.5, 20, 3.6, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#0a141a';
  g.beginPath();
  g.ellipse(x, y + 1.5, 13, 2.6, 0, 0, TAU);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.2;
  g.stroke();
}

function lanternPost(g, x, y) {
  g.fillStyle = '#2a2f36';
  g.fillRect(x - 2, y - 46, 4, 46);
  g.fillRect(x - 6, y - 4, 12, 4);
  g.fillRect(x - 2, y - 48, 12, 3);
  lanternBody(g, x + 9, y - 36);
}
function lanternHung(g, x, y) {
  g.strokeStyle = INK;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(x, y - 30);
  g.lineTo(x, y - 9);
  g.stroke();
  lanternBody(g, x, y);
}
function lanternBody(g, x, y) {
  g.fillStyle = GOLD[1];
  g.fillRect(x - 6, y - 10, 12, 3);
  g.fillRect(x - 5, y + 8, 10, 3);
  g.fillStyle = '#f3dca0';
  g.fillRect(x - 5, y - 7, 10, 15);
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.strokeRect(x - 5, y - 7, 10, 15);
  g.beginPath();
  g.moveTo(x, y - 7);
  g.lineTo(x, y + 8);
  g.stroke();
}

// ---------- Live ----------
// The urns' water falling, the lanterns' flames, glints on the moon's path. Over the bake, under the fighters.
export function drawTideLive(g, now) {
  const P = PL();
  for (const [x, k] of TOWERS) {
    const pl = P[1 + k * 2];
    const side = k ? 1 : -1;
    const ux = x - side * 22;
    const len = pl.y - URN_Y - 6;
    g.fillStyle = WHITE;
    for (let i = 0; i < 7; i++) {
      const u = (now / 700 + i / 7) % 1;
      g.globalAlpha = 0.35 + 0.3 * Math.sin(u * Math.PI);
      g.fillRect(ux - 2 + ((i * 3) % 4) - 1.5, URN_Y + 6 + u * len, 2, 10);
    }
    // The splash at its foot.
    for (let i = 0; i < 3; i++) {
      const u = (now / 500 + i / 3) % 1;
      g.globalAlpha = 0.6 * (1 - u);
      g.fillRect(ux - 4 - u * 8, pl.y - 2 - u * 6, 2, 2);
      g.fillRect(ux + 3 + u * 8, pl.y - 2 - u * 6, 2, 2);
    }
  }
  // Flames: a cream core, a gold body, flickering.
  for (const [i, [x0, y0]] of LANTERNS.entries()) {
    const x = i < 2 ? x0 + 9 : x0;
    const y = i < 2 ? y0 - 36 : y0;
    const f = 0.8 + 0.2 * Math.sin(now / 90 + i * 1.7) + 0.1 * Math.sin(now / 37 + i);
    g.globalAlpha = 1;
    g.fillStyle = GOLD[0];
    g.beginPath();
    g.ellipse(x, y + 1, 2.6 * f, 4.6 * f, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#fff8e2';
    g.beginPath();
    g.ellipse(x, y + 2, 1.2, 2.4 * f, 0, 0, TAU);
    g.fill();
  }
  // The moon's path on the far sea.
  g.fillStyle = MOON;
  for (let i = 0; i < 9; i++) {
    const y = 388 + i * 11;
    const u = (now / 1300 + i * 0.37) % 1;
    g.globalAlpha = 0.5 * Math.sin(u * Math.PI);
    g.fillRect(480 - 30 + ((i * 23) % 50) + Math.sin(now / 800 + i) * 6, y, 8 + i, 1.4);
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
  // The water, flat, from its surface down past the screen.
  g.globalAlpha = 0.62;
  g.fillStyle = '#2f7f8a';
  g.fillRect(LIMIT.l, level, LIMIT.r - LIMIT.l, H + 200 - level);
  g.globalAlpha = 0.35;
  g.fillStyle = '#1a5562';
  g.fillRect(LIMIT.l, level + 22, LIMIT.r - LIMIT.l, H + 200 - level);
  // Its crest: a rolling white line, and the moon's path on it.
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
