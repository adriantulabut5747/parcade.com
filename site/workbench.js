// Area 17, William's fight: The Workbench in 2.5D (Dec 5). Adrian's calls: his door at Area 16's end opens high on the left wall of his
// foundry hall, which sits under the factory at the mountain's face (pick B); a 2.5D pass by docs/2.5d.md's brief and /rate; his turret
// and lasers kept, restyled as old machines (fx.js); no movie bars in the fight. Every shape, number, colour and light below is mine,
// unseen by him.
//
// The hall: his bench runs along its outer wall (soot-dark brick, iron columns, the runway beam his hoist and lamps hang from), his door
// high on the left, the shutter out to the canyon behind the bench. Past the wall's end pier the hall opens deep onto the mountain's
// face and a loading arch through it (Dec 5); under every floor the grinder bed, live (`drawGrindBack`, `drawGrindFront`, `grindKo`). The floors are blocks: the bench and the
// shelf in oak on cast knee brackets, the landing and catwalks in tread plate on struts, the crane walkway hung from the runway beam,
// and the old crate stacks now his moulding flasks on brick piers out of the pit. Then the War Room's light: one baked map multiplied
// over the world and everyone in it (`drawWorkbenchOver`), his four work lamps (the ones "The Lights" switches on), the bed's lamps, the moon.
import { TAU, canvas, glow, hgrad, seeded, vgrad } from './paint.js';
import { DZ, VY, onPlane, pr, sOf } from './depth.js';
import { JUNGLE as J } from './rootwater.js';
import { h2, vn } from './mossart.js';
import { MAPS, W } from './sim.js';
import { LAVA_Y, WORK_SHUTTER } from './art.js';
import { BANK_LAMPS } from './entrance.js';
import { cone, lampBeam } from './hotel.js';
import { CAR, liftShaft } from './worklift.js';
import { play } from './audio.js';
import { drawGrain, drawVignette } from './filmfx.js';

const { rgb, blend, ell, seg, fillPts } = J;
export const WORK_MAP = MAPS.findIndex((m) => m.name === 'The Workbench');
const PL = MAPS[WORK_MAP].platforms;
const [BENCH, SHELF, FLASK_LO, LANDING, CATWALK, HIGH, WALKWAY] = PL;
const VX = W / 2;
const P = (x, y, z) => pr(VX, x, y, z);
// The outer wall right behind the floors; the hall's far wall, the pit's far curb, the right wall's inner face; the wall's end pier.
const WZ = DZ + 2;
// The trench's back edge (Dec 5: the grinder bed; it was the molten pit's curb at 120).
const CURB = 60;
const RW = 1105;
const PIER = [655, 699];
// The runway beam along the wall top (his hoist rides it, his lamps hang from it), and his arc posts.
const RUN_Y = 6;
const RUN_Z = 10;
const POSTS = [8, 952];
// Where the arc terminals' tips are, both sides: fx.js draws the arc between them.
export const ARC_TIP = [20, W - 20];
// His hoist's trolley: the entrance's hook comes down from it.
export const TROLLEY = { x: 641, y: RUN_Y + 18 };
const FH = 22;
// His lift (Dec 6, Adrian: the door is a lift now): the car's left edge and its plane, just behind the landing's back edge. Its shaft is
// cut in the near wall from the beam to the trench (worklift.js); "The Smoke" brings the car up it and drops it away again.
export const LIFT = { x: LANDING.x + 12, z: DZ + 1 };

// ---------- Colours (Area 16's: steel, brass, his warm oak; cast iron and sand for the foundry) ----------
const ST = [[14, 15, 18], [28, 30, 35], [46, 49, 55], [72, 76, 82], [118, 122, 128]];
const BRS = [[66, 46, 18], [116, 84, 34], [168, 128, 60], [214, 176, 100]];
const OAK = [[42, 26, 15], [76, 49, 28], [112, 74, 43], [152, 106, 64]];
const CI = [[16, 16, 18], [30, 30, 33], [46, 45, 47], [70, 68, 68], [100, 96, 92]];
const SAND = [[26, 23, 20], [42, 38, 33], [58, 52, 45], [80, 72, 61]];
const LIT = [255, 240, 214];

// ---------- Laying flat textures on planes in depth ----------
// A texture painted flat in (u, v), then laid on a plane a depth slice at a time: each slice of one depth is an exact scale, so the
// perspective holds without stretching anything.
function tex(u0, v0, wu, hv, paint, k = 2) {
  const c = canvas(Math.ceil(wu * k), Math.ceil(hv * k));
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-u0, -v0);
  paint(g);
  c.u0 = u0;
  c.v0 = v0;
  c.wu = wu;
  c.hv = hv;
  return c;
}
// A plane x = X: the texture's u is depth z (from c.u0), its v is height y.
function layX(g, c, X, n) {
  for (let j = 0; j < n; j++) {
    const za = c.u0 + (c.wu * j) / n;
    const zb = c.u0 + (c.wu * (j + 1)) / n;
    const s = sOf((za + zb) / 2);
    const xa = VX + (X - VX) * sOf(za);
    const xb = VX + (X - VX) * sOf(zb);
    g.drawImage(c, (j * c.width) / n, 0, c.width / n, c.height, Math.min(xa, xb) - 0.25, VY + (c.v0 - VY) * s, Math.abs(xb - xa) + 0.5, c.hv * s);
  }
}
// A plane y = Y: the texture's u is x, its v is depth z (from c.v0, the nearest row first).
function layY(g, c, Y, n) {
  for (let j = 0; j < n; j++) {
    const za = c.v0 + (c.hv * j) / n;
    const zb = c.v0 + (c.hv * (j + 1)) / n;
    const s = sOf((za + zb) / 2);
    const ya = VY + (Y - VY) * sOf(za);
    const yb = VY + (Y - VY) * sOf(zb);
    g.drawImage(c, 0, (j * c.height) / n, c.width, c.height / n, VX + (c.u0 - VX) * s, Math.min(ya, yb) - 0.25, c.wu * s, Math.abs(yb - ya) + 0.5);
  }
}
// A block's end facing the middle, painted as its front carried round the corner (docs/2.5d.md "Making a platform"): the front's own
// painter run on past the corner by 2 DZ, laid on the end, darker going back.
function endFace(g, X, dir, y0, y1, front, dz = DZ, shade = [0.22, 0.55]) {
  if (dir > 0 ? VX <= X : VX >= X) return;
  const c = tex(-dz, y0, 2 * dz, y1 - y0, (t) => {
    t.save();
    // u = depth from the front corner, so painter x = X + dir * (u + dz).
    t.transform(dir, 0, 0, 1, -dir * X - dz, 0);
    front(t, dir > 0 ? X : X - 2 * dz, dir > 0 ? X + 2 * dz : X);
    t.restore();
    // shade: its dark at the front corner and at the back.
    t.fillStyle = hgrad(t, -dz, dz, [[0, `rgba(6,5,5,${shade[0]})`], [1, `rgba(6,5,5,${shade[1]})`]]);
    t.fillRect(-dz, y0, 2 * dz, y1 - y0);
    // A soft bevel where it turns, never a ruled corner.
    t.fillStyle = hgrad(t, -dz, -dz + 3, [[0, 'rgba(255,240,214,.12)'], [1, 'rgba(255,240,214,0)']]);
    t.fillRect(-dz, y0, 3, y1 - y0);
  }, 3);
  layX(g, c, X, Math.ceil(2 * dz));
}
const quad = (g, pts, fill) => fillPts(g, fill, pts);

// ---------- Small painters (world units, on whatever plane they're put) ----------
// A rounded nosing: lit crest to dark underside in four bands, its crest dulling and brightening along it as it's worn.
function crest(g, x0, x1, y, h, C, seed, lit = 0.35) {
  const at = [0, 0.22, 0.5, 0.78, 1];
  const cols = [blend(C[3], LIT, lit), C[3], C[2], C[1]];
  for (let i = 0; i < 4; i++) {
    g.fillStyle = rgb(cols[i]);
    g.fillRect(x0, y + h * at[i], x1 - x0, h * (at[i + 1] - at[i]) + 0.3);
  }
  for (let x = Math.floor(x0 / 5) * 5; x < x1; x += 5) {
    const k = vn(x / 47, seed) * 0.8 + vn(x / 13, seed + 3) * 0.2;
    g.fillStyle = `rgba(255,244,222,${(k * k * 0.5).toFixed(3)})`;
    g.fillRect(Math.max(x0, x), y, Math.min(5.4, x1 - x), h * 0.24);
  }
}
function rivets(g, x0, x1, y, step = 14, a = 0.24) {
  for (let x = Math.ceil((x0 + 4) / step) * step; x < x1 - 3; x += step) {
    ell(g, 'rgba(0,0,0,.45)', x + 0.5, y + 0.7, 1.4, 1.2);
    ell(g, `rgba(206,196,178,${a})`, x, y, 1.2, 1);
  }
}
// Oak: grain in long faint waves, a knot now and then, his scorch marks, darker to the foot.
function oakBody(g, x0, x1, y0, y1, seed) {
  g.fillStyle = vgrad(g, y0, y1, [[0, rgb(OAK[2])], [0.5, rgb(OAK[1])], [1, rgb(blend(OAK[0], OAK[1], 0.4))]]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const r = seeded(seed);
  g.lineWidth = 0.7;
  for (let k = 0; k < Math.max(2, (y1 - y0) / 3); k++) {
    const yy = y0 + 1.5 + r() * (y1 - y0 - 3);
    g.strokeStyle = `rgba(26,14,6,${(0.12 + r() * 0.14).toFixed(2)})`;
    g.beginPath();
    for (let x = x0; x <= x1; x += 8) {
      const v = yy + (vn(x / 70 + k * 3.1, seed + k) - 0.5) * 2.2;
      x === x0 ? g.moveTo(x, v) : g.lineTo(x, v);
    }
    g.stroke();
  }
  for (let x = x0 + 30 + r() * 80; x < x1 - 10; x += 120 + r() * 160) ell(g, 'rgba(30,16,8,.35)', x, y0 + (y1 - y0) * (0.3 + r() * 0.4), 3.2, 1.4);
}
// The bench's and the shelf's front: the oak top's thick edge over a riveted steel apron.
function oakFront(th, apron) {
  return (g, x0, x1) => {
    const y = 0;
    crest(g, x0, x1, y, 4.5, OAK, 11);
    oakBody(g, x0, x1, y + 4.5, y + th, 17);
    if (!apron) return;
    g.fillStyle = vgrad(g, y + th, y + th + apron, [[0, rgb(ST[3])], [0.15, rgb(ST[2])], [1, rgb(ST[0])]]);
    g.fillRect(x0, y + th, x1 - x0, apron);
    rivets(g, x0, x1, y + th + apron / 2, 22);
  };
}
// Tread plate: the deck plate's edge with a worn crest, then the channel stringer under it.
function steelFront(g, x0, x1) {
  crest(g, x0, x1, 0, 4, ST, 5, 0.75);
  g.fillStyle = rgb(ST[2]);
  g.fillRect(x0, 4, x1 - x0, 5);
  rivets(g, x0, x1, 6.5, 16);
  g.fillStyle = rgb(ST[3]);
  g.fillRect(x0, 9, x1 - x0, 1.6);
  g.fillStyle = vgrad(g, 10.6, 16, [[0, rgb(ST[1])], [1, rgb(ST[0])]]);
  g.fillRect(x0, 10.6, x1 - x0, 4.8);
  g.fillStyle = rgb(ST[2]);
  g.fillRect(x0, 15.4, x1 - x0, 1.6);
  // Rust run down from the bolts, few and faint.
  for (let x = Math.ceil(x0 / 37) * 37; x < x1; x += 37) if (h2(x, 4) < 0.35) {
    g.fillStyle = vgrad(g, 7, 17, [[0, 'rgba(120,62,30,.3)'], [1, 'rgba(120,62,30,0)']]);
    g.fillRect(x + h2(x, 5) * 20, 7, 2.2, 10);
  }
}
// His moulding flasks, stacked: iron frames with ribs and lifting lugs, the sand squeezed out between, a stone cap, then the brick pier
// down into the pit.
function flaskFront(n) {
  return (g, x0, x1) => {
    for (let k = 0; k < n; k++) {
      const y = k * FH;
      g.fillStyle = vgrad(g, y, y + FH, [[0, rgb(CI[3])], [0.12, rgb(CI[2])], [0.85, rgb(CI[1])], [1, rgb(CI[0])]]);
      g.fillRect(x0, y, x1 - x0, FH);
      if (k === 0) crest(g, x0, x1, 0, 3.5, CI, 23, 0.5);
      else {
        g.fillStyle = rgb(blend(CI[3], LIT, 0.12));
        g.fillRect(x0, y, x1 - x0, 1.6);
      }
      g.fillStyle = rgb(CI[3]);
      g.fillRect(x0, y + FH - 4, x1 - x0, 1.2);
      // Ribs: each lit on its left edge.
      const step = 26 + (k % 2) * 4;
      for (let x = Math.ceil((x0 - k * 7) / step) * step + k * 7; x < x1; x += step) {
        g.fillStyle = rgb(CI[2]);
        g.fillRect(x, y + 3.5, 4, FH - 8);
        g.fillStyle = 'rgba(255,236,206,.14)';
        g.fillRect(x, y + 3.5, 1, FH - 8);
        g.fillStyle = 'rgba(0,0,0,.35)';
        g.fillRect(x + 4, y + 3.5, 1.2, FH - 8);
      }
      // Lugs on each flask, near its ends.
      for (const x of [x0 + 11, x1 - 11]) {
        if (x < x0 || x > x1) continue;
        ell(g, rgb(CI[0]), x + 0.6, y + FH / 2 + 0.8, 3.6, 3.2);
        ell(g, rgb(CI[3]), x, y + FH / 2, 3.3, 2.9);
        ell(g, 'rgba(255,236,206,.2)', x - 1, y + FH / 2 - 1, 1.4, 1);
      }
      // The sand line where two flasks meet, squeezed out in a few places.
      if (k > 0) {
        g.fillStyle = rgb(SAND[0]);
        g.fillRect(x0, y - 0.8, x1 - x0, 1.6);
        for (let x = x0 + h2(k, 3) * 30; x < x1; x += 40 + h2(x, k) * 50) ell(g, rgb(SAND[2]), x, y + 0.6, 5 + h2(x, 2) * 6, 1.4);
      }
    }
    const cap = n * FH;
    g.fillStyle = vgrad(g, cap, cap + 7, [[0, '#8a8072'], [0.3, '#6e655a'], [1, '#3a342e']]);
    g.fillRect(x0, cap, x1 - x0, 7);
    // Dec 5 (Adrian: no brick): a steel post of Area 16's plate under the stack, not a brick pier.
    plateWall(g, x0, x1, cap + 7, LAVA_Y + 60, PLATE, 301, 46);
    // Its edge toward the view caught by the moon.
    g.fillStyle = hgrad(g, x1 - 5, x1, [[0, 'rgba(170,186,222,0)'], [1, 'rgba(170,186,222,.4)']]);
    g.fillRect(x1 - 5, cap + 7, 5, LAVA_Y + 53 - cap);
    g.fillStyle = vgrad(g, cap + 7, LAVA_Y + 30, [[0, 'rgba(0,0,0,.4)'], [0.25, 'rgba(0,0,0,.15)'], [1, 'rgba(0,0,0,.2)']]);
    g.fillRect(x0, cap + 7, x1 - x0, LAVA_Y + 53 - cap);
  };
}

// ---------- Tops, flat in (x, z) ----------
const topTex = (pl, paint, over = 0) => tex(pl.x - over, -DZ, pl.w + 2 * over, 2 * DZ, paint, 3);
// clean (Area 18's store room, Dec 7: Adrian, no stains there): no worn patch, scorch or smears.
function oakTop(pl, seed, wornAt, clean = false) {
  return topTex(pl, (g) => {
    const r = seeded(seed);
    const { x, w } = pl;
    // Boards running his way, four across, each its own tone, the joints staggered.
    for (let b = 0; b < 4; b++) {
      const z0 = -DZ + b * 8;
      let bx = x - 4 - r() * 60;
      while (bx < x + w + 4) {
        const bw = 90 + r() * 140;
        const c = blend(OAK[2], b % 2 ? OAK[3] : OAK[1], 0.25 + r() * 0.3);
        g.fillStyle = rgb(c);
        g.fillRect(bx, z0, bw, 8);
        g.fillStyle = 'rgba(24,12,6,.5)';
        g.fillRect(bx, z0, 0.8, 8);
        bx += bw;
      }
      g.fillStyle = 'rgba(24,12,6,.4)';
      g.fillRect(x - 4, z0 + 7.4, w + 8, 0.6);
    }
    g.lineWidth = 0.5;
    for (let k = 0; k < 14; k++) {
      const z = -DZ + 1 + r() * (2 * DZ - 2);
      g.strokeStyle = 'rgba(30,16,8,.16)';
      g.beginPath();
      for (let px = x - 4; px <= x + w + 4; px += 10) g.lineTo(px, z + (vn(px / 60 + k, seed) - 0.5) * 1.4);
      g.stroke();
    }
    // Worn pale where he works, a long scorch from the torch, one oil smear.
    if (!clean) {
      g.fillStyle = hgrad(g, wornAt - 120, wornAt + 120, [[0, 'rgba(255,232,190,0)'], [0.5, 'rgba(255,232,190,.12)'], [1, 'rgba(255,232,190,0)']]);
      g.fillRect(wornAt - 120, -10, 240, 20);
    }
    if (w > 300 && !clean) {
      g.fillStyle = 'rgba(16,8,4,.4)';
      g.beginPath();
      g.ellipse(wornAt - 40, 2, 34, 3.4, -0.02, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(16,8,4,.22)';
      g.beginPath();
      g.ellipse(x + 90, -6, 22, 2.4, 0.03, 0, TAU);
      g.fill();
    }
    // The back edge in the wall's shadow, the front a little lit.
    g.fillStyle = vgrad(g, -DZ, DZ, [[0, 'rgba(255,236,200,.1)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(6,4,2,.4)']]);
    g.fillRect(x - 4, -DZ, w + 8, 2 * DZ);
  }, 3);
}
function steelTop(pl, seed) {
  return topTex(pl, (g) => {
    const { x, w } = pl;
    g.fillStyle = rgb(blend(ST[3], ST[4], 0.5));
    g.fillRect(x - 4, -DZ, w + 8, 2 * DZ);
    // Raised lozenges, alternating, faint; worn bright along the middle where everyone walks.
    for (let z = -DZ + 2, row = 0; z < DZ; z += 4, row++) {
      for (let px = x - 4 + (row % 2) * 4; px < x + w + 4; px += 8) {
        const lean = (row + Math.round(px / 8)) % 2 ? 1 : -1;
        seg(g, 'rgba(14,15,18,.35)', 1, [[px - 1.6, z + lean * 0.9 + 0.4], [px + 1.6, z - lean * 0.9 + 0.4]]);
        seg(g, 'rgba(170,176,180,.22)', 0.8, [[px - 1.6, z + lean * 0.9], [px + 1.6, z - lean * 0.9]]);
      }
    }
    g.fillStyle = vgrad(g, -DZ, DZ, [[0, 'rgba(255,240,214,0)'], [0.4, 'rgba(255,240,214,.16)'], [0.6, 'rgba(255,240,214,.16)'], [1, 'rgba(255,240,214,0)']]);
    g.fillRect(x - 4, -DZ, w + 8, 2 * DZ);
    // Soot and rust toward the back, in long soft smears.
    const r = seeded(seed);
    for (let k = 0; k < 3; k++) {
      g.fillStyle = `rgba(${k ? '90,48,24' : '10,9,8'},.18)`;
      g.beginPath();
      g.ellipse(x + r() * w, DZ - 4 - r() * 6, 20 + r() * 40, 2.4, 0, 0, TAU);
      g.fill();
    }
    g.fillStyle = vgrad(g, -DZ, DZ, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
    g.fillRect(x - 4, -DZ, w + 8, 2 * DZ);
  });
}
// The top flask: its iron rim round the rammed black sand, struck off flat, a pouring cup's mound and two vents.
function sandTop(pl, seed) {
  return topTex(pl, (g) => {
    const { x, w } = pl;
    g.fillStyle = rgb(CI[3]);
    g.fillRect(x - 4, -DZ, w + 8, 2 * DZ);
    g.fillStyle = vgrad(g, -DZ + 3, DZ - 3, [[0, rgb(SAND[2])], [1, rgb(SAND[1])]]);
    g.fillRect(x + 3, -DZ + 3.5, w - 6, 2 * DZ - 7);
    const r = seeded(seed);
    // Struck off flat: long faint strokes across.
    for (let k = 0; k < 6; k++) seg(g, 'rgba(110,100,86,.14)', 0.8, [[x + 4, -DZ + 5 + k * 4.6 + r()], [x + w - 4, -DZ + 5 + k * 4.6 + r()]]);
    const cx = x + w * (0.35 + r() * 0.3);
    ell(g, rgb(SAND[3]), cx, 2, 7, 3.2);
    ell(g, rgb(SAND[0]), cx, 1.6, 2.6, 1.3);
    for (const vx of [x + 14 + r() * 10, x + w - 18 - r() * 10]) ell(g, 'rgba(10,8,6,.6)', vx, -4 + r() * 8, 1.1, 0.6);
    // Its rim lit at the front, its corners bolted.
    g.fillStyle = 'rgba(255,240,214,.22)';
    g.fillRect(x, -DZ, w, 1);
    for (const [bx, bz] of [[x + 3, -DZ + 2], [x + w - 3, -DZ + 2], [x + 3, DZ - 2], [x + w - 3, DZ - 2]]) ell(g, rgb(CI[4]), bx, bz, 1.5, 1.1);
  });
}

// ---------- Supports ----------
// A flat-bar strut from under a catwalk's front down to the wall.
function strut(g, x, y, drop) {
  const a = P(x, y + 14, -DZ + 3);
  const b = P(x, y + drop, WZ);
  for (const [w, c] of [[4.2, rgb(ST[0])], [2.6, rgb(ST[2])]]) seg(g, c, w, [a, b]);
  seg(g, 'rgba(200,206,210,.18)', 0.8, [[a[0] - 1, a[1]], [b[0] - 1, b[1]]]);
  const [wx, wy] = b;
  quad(g, [[wx - 3, wy - 5], [wx + 3, wy - 5], [wx + 3, wy + 3], [wx - 3, wy + 3]], rgb(ST[1]));
  ell(g, rgb(ST[3]), wx, wy - 1, 1.1, 1);
}
// A chain from the runway beam's underside down to a deck's corner: oval links face on, then edge on, a shackle at the foot.
function chain(g, x, y, z) {
  const [ax, ay] = P(x, RUN_Y + 18, RUN_Z);
  const [bx, by] = P(x, y + 2, z);
  const len = Math.hypot(bx - ax, by - ay);
  const n = Math.max(2, Math.round(len / 4.6));
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) / n;
    const x0 = ax + (bx - ax) * t;
    const y0 = ay + (by - ay) * t;
    if (k % 2 === 0) {
      g.strokeStyle = rgb(ST[0]);
      g.lineWidth = 1.5;
      g.beginPath();
      g.ellipse(x0 + 0.4, y0 + 0.4, 1.7, 2.9, 0, 0, TAU);
      g.stroke();
      g.strokeStyle = rgb(ST[3]);
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(x0, y0, 1.7, 2.9, 0, 0, TAU);
      g.stroke();
    } else {
      g.fillStyle = rgb(ST[2]);
      g.fillRect(x0 - 0.7, y0 - 2.8, 1.4, 5.6);
      g.fillStyle = 'rgba(206,210,214,.25)';
      g.fillRect(x0 - 0.7, y0 - 2.8, 0.5, 5.6);
    }
  }
  quad(g, [[bx - 3, by - 4], [bx + 3, by - 4], [bx + 3, by + 2], [bx - 3, by + 2]], rgb(ST[1]));
  ell(g, rgb(ST[3]), bx, by - 1, 1.1, 1);
}
// A deck hung from the beam: back chains, the deck (draw), then the front chains in front of it.
function hung(g, pl, draw) {
  const ends = [pl.x + 10, pl.x + pl.w - 10];
  for (const x of ends) chain(g, x, pl.y, DZ - 4);
  draw();
  for (const x of ends) chain(g, x, pl.y, -DZ + 3);
}
// A rail along a floor's back edge (docs/2.5d.md's numbers: posts 6 wide and 31 tall, rails at 33 and 17 up).
function backRail(g, pl) {
  onPlane(g, VX, DZ - 2, () => {
    for (let x = pl.x + 7; x <= pl.x + pl.w - 7; x += (pl.w - 14) / Math.max(1, Math.round((pl.w - 14) / 64))) {
      g.fillStyle = hgrad(g, x - 3, x + 3, [[0, rgb(ST[0])], [0.4, rgb(ST[3])], [1, rgb(ST[1])]]);
      g.fillRect(x - 3, pl.y - 33, 6, 33);
    }
    for (const [yy, h] of [[pl.y - 33, 4.5], [pl.y - 17, 3]]) {
      g.fillStyle = vgrad(g, yy - h / 2, yy + h / 2, [[0, rgb(ST[4])], [0.4, rgb(ST[3])], [1, rgb(ST[1])]]);
      g.fillRect(pl.x + 4, yy - h / 2, pl.w - 8, h);
    }
  });
}

// ---------- Props at the back of their floor (sized to the player, about 52 tall) ----------
const PROP_Z = DZ - 5;
function foot(g, x, y, w) {
  glow(g, '0,0,0', x, y, w * 0.7, 0.5, 3.5);
}
function vise(g, x, y) {
  foot(g, x, y, 24);
  quad(g, [[x - 11, y], [x + 9, y], [x + 9, y - 4], [x - 11, y - 4]], rgb(ST[1]));
  g.fillStyle = vgrad(g, y - 15, y - 4, [[0, rgb(ST[3])], [1, rgb(ST[1])]]);
  g.fillRect(x - 9, y - 15, 7, 11);
  g.fillRect(x + 1, y - 13, 8, 9);
  g.fillStyle = rgb(ST[4]);
  g.fillRect(x - 9, y - 15, 7, 1);
  seg(g, rgb(ST[3]), 1.6, [[x + 9, y - 9], [x + 20, y - 9]]);
  seg(g, rgb(BRS[2]), 1.2, [[x + 19, y - 14], [x + 19, y - 4]]);
}
function toolbox(g, x, y) {
  foot(g, x, y, 28);
  g.fillStyle = vgrad(g, y - 13, y, [[0, rgb(OAK[3])], [1, rgb(OAK[1])]]);
  g.fillRect(x - 13, y - 13, 26, 13);
  g.fillStyle = rgb(OAK[0]);
  g.fillRect(x - 13, y - 7, 26, 1);
  for (const cx of [x - 13, x + 11]) {
    g.fillStyle = rgb(BRS[2]);
    g.fillRect(cx, y - 13, 2.4, 3);
    g.fillRect(cx, y - 3, 2.4, 3);
  }
  g.strokeStyle = rgb(ST[3]);
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x - 7, y - 13);
  g.quadraticCurveTo(x, y - 21, x + 7, y - 13);
  g.stroke();
}
function coil(g, x, y) {
  foot(g, x, y, 18);
  for (let k = 0; k < 4; k++) {
    g.strokeStyle = k % 2 ? rgb(BRS[1]) : rgb([170, 96, 52]);
    g.lineWidth = 1.5;
    g.beginPath();
    g.ellipse(x, y - 6, 9 - k * 0.6, 5.6 - k * 0.3, 0, 0, TAU);
    g.stroke();
  }
  g.strokeStyle = 'rgba(255,214,170,.35)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.ellipse(x - 1, y - 8, 7, 3, 0, Math.PI * 1.1, Math.PI * 1.7);
  g.stroke();
}
function gear(g, x, y, rad, teeth, c) {
  g.fillStyle = rgb(c);
  g.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * TAU;
    const rr = i % 2 ? rad : rad + 2;
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  g.closePath();
  g.fill();
  ell(g, rgb(blend(c, [0, 0, 0], 0.5)), x, y, rad * 0.3, rad * 0.3);
  ell(g, 'rgba(255,236,206,.18)', x - rad * 0.3, y - rad * 0.4, rad * 0.4, rad * 0.2);
}
function oilCan(g, x, y) {
  foot(g, x, y, 12);
  g.fillStyle = vgrad(g, y - 10, y, [[0, rgb(BRS[3])], [1, rgb(BRS[1])]]);
  g.beginPath();
  g.moveTo(x - 5, y);
  g.lineTo(x + 5, y);
  g.lineTo(x + 3, y - 8);
  g.lineTo(x - 3, y - 8);
  g.closePath();
  g.fill();
  seg(g, rgb(BRS[2]), 1.2, [[x + 1, y - 8], [x + 9, y - 17]]);
}
function tin(g, x, y, h, c) {
  foot(g, x, y, 9);
  g.fillStyle = hgrad(g, x - 4, x + 4, [[0, rgb(blend(c, [0, 0, 0], 0.4))], [0.35, rgb(blend(c, LIT, 0.2))], [1, rgb(blend(c, [0, 0, 0], 0.5))]]);
  g.fillRect(x - 4, y - h, 8, h);
  ell(g, rgb(blend(c, LIT, 0.3)), x, y - h, 4, 1.3);
}
function bucket(g, x, y) {
  foot(g, x, y, 14);
  g.fillStyle = hgrad(g, x - 7, x + 7, [[0, rgb(ST[1])], [0.35, rgb(ST[3])], [1, rgb(ST[0])]]);
  g.beginPath();
  g.moveTo(x - 7, y - 12);
  g.lineTo(x + 7, y - 12);
  g.lineTo(x + 5, y);
  g.lineTo(x - 5, y);
  g.closePath();
  g.fill();
  ell(g, rgb(SAND[1]), x, y - 12, 7, 1.6);
  g.strokeStyle = rgb(ST[3]);
  g.lineWidth = 0.8;
  g.beginPath();
  g.arc(x, y - 12, 7, Math.PI, TAU);
  g.stroke();
}

// ---------- The view outside, live (Dec 6, Adrian: the clouds move, look real, shading, fog, film grain) ----------
// Past the pier the hall is open to the night (Dec 5: no far wall, no floor). The bake leaves that side clear (`SKY_L` on, above the
// trench) and this draws behind it every frame: the far sky baked once per view (navy, the moon and its halo, stars, a far range touched
// with snow and a nearer one, haze in the valley, the ridge the hangar's behind), high wisps drifting over the moon, the hangar's smoke
// (Area 18: Parker's fight there has just ended; nobody says so), then the cloud sea in four banks drifting left, each nearer one bigger,
// lighter and quicker, every billow lit on top and in its own shade below, fog drifting between them, the moon's sheen on the tops, and
// grain. World units, flat (it's all far off). Shapes, speeds and colours mine.
const SKY_L = 630;
const HORIZON = 238;
const MOON = [772, 104];
// Where the smoke's foot sits behind the ridge.
const SMOKE = [924, 216];
// One repeat of a drifting layer, in world units; each sprite carries a little more than that, so tiles overlap instead of meeting.
const TILE = 1024;
const OVERLAP = 12;
const BANKS = [
  { y: 252, sz: 0.55, body: [30, 40, 64], lit: [86, 100, 134], low: [22, 29, 48], v: 2.2, seed: 3 },
  { y: 296, sz: 0.8, body: [36, 47, 72], lit: [106, 120, 154], low: [25, 33, 53], v: 3.6, seed: 8 },
  { y: 352, sz: 1.1, body: [42, 54, 80], lit: [128, 142, 176], low: [28, 37, 58], v: 5.6, seed: 13 },
  { y: 422, sz: 1.5, body: [50, 62, 90], lit: [150, 164, 198], low: [32, 42, 64], v: 8.5, seed: 21 },
];
// Fog: [height, thickness, strength, speed].
const FOGS = [[286, 26, 0.7, 6], [392, 34, 0.75, 11], [438, 30, 0.85, 15]];
const skyBox = (view) => {
  const l = SKY_L - 40;
  const t = Math.floor(view.t) - 40;
  return [l, t, Math.ceil(view.l + view.w) + 40 - l, LAVA_Y + 12 - t];
};
// The sky, the moon, the stars, the ranges and the ridge: they never move, so one picture per view.
function bakeFar(box) {
  const [l, t, w, h] = box;
  const k = 2;
  const c = canvas(w * k, h * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-l, -t);
  g.fillStyle = vgrad(g, t, HORIZON + 70, [[0, '#03070f'], [0.5, '#091327'], [0.82, '#182644'], [1, '#243458']]);
  g.fillRect(l, t, w, h);
  // The moon: a wide faint halo, a closer ring, the disc with two soft grey seas, never a hard ring round it.
  const [mx, my] = MOON;
  glow(g, '96,116,170', mx, my, 300, 0.32);
  glow(g, '150,168,214', mx, my, 110, 0.32);
  glow(g, '206,216,244', mx, my, 34, 0.55);
  ell(g, '#e6e9f0', mx, my, 9, 9);
  ell(g, 'rgba(150,160,182,.4)', mx - 2.6, my - 2, 3.6, 2.8);
  ell(g, 'rgba(150,160,182,.28)', mx + 3, my + 2.6, 2.6, 2.1);
  ell(g, 'rgba(255,255,255,.35)', mx - 3, my - 4.2, 3.4, 1.6);
  // Stars, fading toward the moon and down into the haze.
  const r = seeded(611);
  const n = Math.round((w * Math.max(0, HORIZON - t)) / 650);
  for (let i = 0; i < n; i++) {
    const x = l + r() * w;
    const y = t + r() * (HORIZON - t);
    const a = (0.18 + r() * 0.6) * Math.min(1, Math.hypot(x - mx, y - my) / 230) * Math.min(1, (HORIZON - y) / 110);
    const s = 0.55 + r() * 0.9;
    g.fillStyle = `rgba(236,234,222,${a.toFixed(2)})`;
    g.fillRect(x, y, s, s);
  }
  // The ranges across the valley: the far one's snow caught by the moon on the slopes that face it, the nearer one darker.
  const range = (base, amp, step, seed, fill, snow) => {
    const top = [];
    for (let x = l - 10; x <= l + w + 10; x += step) top.push([x, base - amp * (0.35 + 0.65 * Math.abs(Math.sin(x / 47 + seed)) * vn(x / 70, seed))]);
    fillPts(g, vgrad(g, base - amp, base, [[0, `rgb(${snow})`], [1, fill]]), [...top, [l + w + 10, LAVA_Y + 20], [l - 10, LAVA_Y + 20]]);
  };
  range(HORIZON + 8, 115, 14, 3, '#151e34', '40,52,80');
  range(HORIZON + 28, 65, 11, 7, '#0f1729', '28,38,60');
  // Haze lying in the valley over the ranges' feet.
  g.fillStyle = vgrad(g, HORIZON - 50, HORIZON + 40, [[0, 'rgba(38,52,84,0)'], [1, 'rgba(38,52,84,.85)']]);
  g.fillRect(l, HORIZON - 50, w, 90);
  // The ridge on the right, rising out of the clouds: the hangar is behind it. Its crest caught by the moon.
  // Its anchors broken up every few units, so no stretch of crest runs straight (a ruled crest reads as a roof).
  const knots = [[850, 290], [872, 261], [908, 232], [924, 220], [946, 223], [972, 214], [1011, 226], [1080, 217], [1188, 238], [1280, 269], [1341, 300]];
  const ridge = [];
  for (let i = 1; i < knots.length; i++) {
    const [[x0, y0], [x1, y1]] = [knots[i - 1], knots[i]];
    for (let x = x0; x < x1; x += 5) ridge.push([x, y0 + ((y1 - y0) * (x - x0)) / (x1 - x0) + (vn(x / 9, 5) - 0.5) * 7]);
  }
  fillPts(g, '#0b1120', [[850, LAVA_Y], ...ridge, [1341, LAVA_Y]]);
  // The moon on the crest: soft, strongest near the top.
  for (const [x, y] of ridge) if (y < 236) glow(g, '150,162,190', x, y + 1.5, 4, 0.18 * (1 - (y - 210) / 30), 1.6);
  // Under the horizon, the cloud sea's own far colour, so nothing between the banks is ever a hole.
  g.fillStyle = vgrad(g, HORIZON + 20, LAVA_Y, [[0, '#1e2a46'], [1, '#2a3858']]);
  g.fillRect(l, HORIZON + 20, w, LAVA_Y + 12 - HORIZON - 20);
  return c;
}
// One bank of the cloud sea, drawn once as a strip that repeats every TILE: billows along its top, each lit on its crown and falling into
// its own shade below, the nearer (lower) ones over the farther, then the body under them darkening down to where the next bank covers it.
const BANK_C = new Map();
function bankSprite(b, bottom) {
  let c = BANK_C.get(b);
  if (c) return c;
  const top = b.y - 64 * b.sz;
  const k = 2;
  c = canvas((TILE + OVERLAP) * k, (bottom - top) * k);
  c.top = top;
  c.tall = bottom - top;
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(0, -top);
  g.fillStyle = vgrad(g, b.y, bottom, [[0, `rgb(${b.body})`], [1, `rgb(${b.low})`]]);
  g.fillRect(0, b.y, TILE + OVERLAP, bottom - b.y);
  const r = seeded(b.seed * 131);
  const lobes = [];
  for (let x = 0; x < TILE; x += (18 + r() * 46) * b.sz) {
    const rx = (24 + r() * 58) * b.sz * (r() < 0.12 ? 1.6 : 1);
    const ry = rx * (0.42 + r() * 0.22);
    const y = b.y + (r() - 0.7) * 18 * b.sz;
    lobes.push({ x, y, rx, ry, up: 0.25 + r() * 0.55, hi: r() < 0.3 ? 0 : 0.12 + r() * 0.34 });
    // A crown of smaller bumps on its shoulders, so no billow is one smooth dome.
    for (let j = Math.floor(r() * 3); j > 0; j--) {
      const bx = rx * (r() - 0.5) * 1.1;
      const br = rx * (0.28 + r() * 0.25);
      lobes.push({ x: x + bx, y: y - ry * (0.35 + r() * 0.3), rx: br, ry: br * (0.55 + r() * 0.25), up: 0.4 + r() * 0.5, hi: r() < 0.4 ? 0 : 0.1 + r() * 0.3 });
    }
  }
  // A few billows lower down the face too, so the body isn't one flat band.
  for (let x = r() * 60; x < TILE; x += (60 + r() * 120) * b.sz) {
    const rx = (30 + r() * 50) * b.sz;
    lobes.push({ x, y: b.y + (14 + r() * 26) * b.sz, rx, ry: rx * 0.4, up: 0.12 + r() * 0.25, hi: 0 });
  }
  lobes.sort((m, n) => m.y - n.y);
  const mixc = (a, m, u) => a.map((v, i) => Math.round(v + (m[i] - v) * u));
  for (const o of lobes) {
    for (const dx of [0, -TILE, TILE]) {
      const x = o.x + dx;
      if (x + o.rx < 0 || x - o.rx > TILE + OVERLAP) continue;
      // Its shade on whatever's behind it, then the billow, lit crown to shaded foot.
      glow(g, b.low.join(','), x, o.y + o.ry * 0.5, o.rx * 1.05, 0.35, o.ry * 0.9);
      g.fillStyle = vgrad(g, o.y - o.ry, o.y + o.ry, [[0, `rgb(${mixc(b.body, b.lit, o.up)})`], [0.55, `rgb(${b.body})`], [1, `rgb(${mixc(b.body, b.low, 0.45)})`]]);
      g.beginPath();
      g.ellipse(x, o.y, o.rx, o.ry, 0, 0, TAU);
      g.fill();
      // The moon on its crown: a soft patch, its own size and strength, none on some.
      if (o.hi) glow(g, b.lit.join(','), x, o.y - o.ry * 0.55, o.rx * 0.62, o.hi, o.ry * 0.45);
    }
  }
  // Softened once (a bake, never per frame): a hard ellipse edge on every billow reads as scales.
  const soft = canvas(c.width, c.height);
  const sg = soft.getContext('2d');
  sg.filter = 'blur(1.6px)';
  sg.drawImage(c, 0, 0);
  Object.assign(soft, { top: c.top, tall: c.tall });
  BANK_C.set(b, soft);
  return soft;
}
// A fog band: many long soft puffs, repeating every TILE.
const FOG_C = new Map();
function fogSprite(f) {
  let c = FOG_C.get(f);
  if (c) return c;
  const [, th] = f;
  const k = 1;
  c = canvas(TILE + OVERLAP, th * 4 * k);
  const g = c.getContext('2d');
  const r = seeded(th * 7 + 5);
  for (let x = 0; x < TILE; x += 22 + r() * 40) {
    const rx = 60 + r() * 120;
    const ry = th * (0.4 + r() * 0.5);
    const y = th * 2 + (r() - 0.5) * th * 1.2;
    for (const dx of [0, -TILE, TILE]) glow(g, '120,136,170', x + dx, y, rx, 0.16 + r() * 0.2, ry);
  }
  FOG_C.set(f, c);
  return c;
}
// High thin wisps that cross the moon.
let WISP_C = null;
function wispSprite() {
  if (WISP_C) return WISP_C;
  WISP_C = canvas(TILE + OVERLAP, 90);
  const g = WISP_C.getContext('2d');
  const r = seeded(77);
  for (let i = 0; i < 9; i++) {
    const x = r() * TILE;
    const y = 20 + r() * 50;
    const len = 90 + r() * 200;
    for (let j = 0; j < 8; j++) {
      const u = j / 7;
      for (const dx of [0, -TILE, TILE]) glow(g, '130,146,184', x + dx + u * len, y + Math.sin(u * 3 + i) * 4, 26 + r() * 20, 0.12 + r() * 0.1, 3 + r() * 4);
    }
  }
  return WISP_C;
}
// Grain: a tile of light and dark specks, moved about every other frame; one device pixel each.
let GRAIN = null;
function grainTile() {
  if (GRAIN) return GRAIN;
  GRAIN = canvas(160, 160);
  const g = GRAIN.getContext('2d');
  const img = g.createImageData(160, 160);
  const r = seeded(4041);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = r() < 0.5 ? 0 : 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = Math.round(r() * r() * 32);
  }
  g.putImageData(img, 0, 0);
  return GRAIN;
}
// A layer that repeats every TILE, scrolled by `off`, from height y, over the box.
function tiled(g, c, box, off, y, h) {
  const o = ((off % TILE) + TILE) % TILE;
  for (let x = box[0] - ((box[0] - o) % TILE + TILE) % TILE; x < box[0] + box[2]; x += TILE) g.drawImage(c, x, y, TILE + OVERLAP, h);
}
let FAR_C = null;
let FAR_KEY = '';
let grainPat = null;
let grainAt = 0;
let grainOff = [0, 0];
// Behind the hall's bake (client.js), in world units.
export function drawBenchSky(g, view, now) {
  const box = skyBox(view);
  const key = box.join();
  if (key !== FAR_KEY) {
    FAR_C = bakeFar(box);
    FAR_KEY = key;
  }
  g.drawImage(FAR_C, box[0], box[1], box[2], box[3]);
  g.save();
  g.beginPath();
  g.rect(box[0], box[1], box[2], box[3]);
  g.clip();
  const s = now / 1000;
  const w = wispSprite();
  g.globalAlpha = 0.8 + 0.2 * Math.sin(s / 7);
  tiled(g, w, box, -s * 4, MOON[1] - 50, 90);
  g.globalAlpha = 1;
  smoke(g, now);
  BANKS.forEach((b, i) => {
    const c = bankSprite(b, BANKS[i + 1] ? BANKS[i + 1].y + 30 : LAVA_Y + 14);
    tiled(g, c, box, -s * b.v, c.top + Math.sin(s / 5 + b.seed) * 1.4 * b.sz, c.tall);
    // Fog drifting over the bank it lies on, quicker than the cloud, breathing.
    for (const f of FOGS) {
      if (f[0] < b.y - 10 || (BANKS[i + 1] && f[0] >= BANKS[i + 1].y - 10)) continue;
      g.globalAlpha = f[2] * (0.75 + 0.25 * Math.sin(s / 6 + f[0]));
      tiled(g, fogSprite(f), box, -s * f[3], f[0] - f[1] * 2 + Math.sin(s / 9 + f[0]) * 3, f[1] * 4);
    }
    g.globalAlpha = 1;
  });
  // The moon's sheen on the cloud tops under it; it stays while they drift through it.
  g.globalCompositeOperation = 'lighter';
  glow(g, '120,140,190', MOON[0] + 20, 330, 300, 0.16, 110);
  glow(g, '150,170,215', MOON[0] + 10, 300, 140, 0.12, 40);
  g.globalCompositeOperation = 'source-over';
  // Grain, one device pixel a speck, a new place about 24 times a second.
  if (now - grainAt > 42) {
    grainAt = now;
    grainOff = [Math.random() * 160, Math.random() * 160];
  }
  grainPat ??= g.createPattern(grainTile(), 'repeat');
  const m = g.getTransform();
  grainPat.setTransform(new DOMMatrix([1 / m.a, 0, 0, 1 / m.d, grainOff[0] / m.a, grainOff[1] / m.d]));
  g.fillStyle = grainPat;
  g.fillRect(box[0], box[1], box[2], box[3]);
  g.restore();
}
// The trench under the floors, from you to its back edge: dark, the machines in it are live (drawGrindBack).
function trench(g) {
  const pit = tex(-700, 0, 2600, CURB, (t) => {
    t.fillStyle = vgrad(t, 0, CURB, [[0, '#060505'], [0.7, '#0e0c0b'], [1, '#16130f']]);
    t.fillRect(-700, 0, 2600, CURB);
  }, 1);
  layY(g, pit, LAVA_Y, 30);
  // Its back edge: a steel kerb, lit along its crest.
  onPlane(g, VX, CURB, () => crest(g, -700, 1900, LAVA_Y - 8, 10, ST, 61, 0.3));
}

// ---------- The near wall: Area 16's riveted plate (Dec 5, Adrian: drop the brick, use Area 16's wall so the two agree) ----------
// homeart.js's `plates`, `column`, `pipe`, `cables` and `wallWash`, copied (homeart.js imports this file, so not imported back). Darker
// and cooler than his rooms' plate, so the tread-plate floors and the oak stand off it.
// A mid blue-grey, between the floors' dark fronts and their lit tops, so both read against it (Adrian, Dec 5: contrast).
const PLATE = [[20, 24, 29], [44, 50, 58], [58, 65, 74], [90, 99, 110], [136, 145, 156]];
function plateWall(g, x0, x1, y0, y1, P, seed, pw = 110) {
  const r = seeded(seed);
  // Panels are laid whole, so clip to the piece or the last one runs past its end (docs/2.5d.md rule 9).
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, y1 - y0);
  g.clip();
  g.fillStyle = rgb(P[1]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let x = x0 - r() * pw; x < x1; ) {
    const w = pw * (0.8 + r() * 0.5);
    g.fillStyle = rgb(blend(P[1], P[2], 0.15 + r() * 0.45));
    g.fillRect(x + 1.5, y0, w - 3, y1 - y0);
    seg(g, rgb(P[0], 0.6), 1.2, [[x, y0], [x, y1]]);
    seg(g, rgb(P[3], 0.25), 0.8, [[x + 1.6, y0], [x + 1.6, y1]]);
    x += w;
  }
  // A wall this tall is plated in courses: a riveted strap every course, lit along its top, so the panels never run as one stripe.
  for (let y = y0 + 60 + r() * 40; y < y1; y += 150 + r() * 50) {
    g.fillStyle = rgb(P[0]);
    g.fillRect(x0, y, x1 - x0, 7);
    seg(g, rgb(P[3], 0.35), 1, [[x0, y + 0.6], [x1, y + 0.6]]);
    rivets(g, x0, x1, y + 3.6, 14, 0.26);
  }
  g.fillStyle = vgrad(g, y0, y1, [[0, 'rgba(0,0,0,.35)'], [0.5, 'rgba(255,236,200,.03)'], [1, 'rgba(0,0,0,.25)']]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.restore();
}
function hColumn(g, x, y0, y1) {
  g.fillStyle = hgrad(g, x - 9, x + 9, [[0, rgb(ST[0])], [0.35, rgb(ST[3])], [0.6, rgb(ST[2])], [1, rgb(ST[0])]]);
  g.fillRect(x - 9, y0, 18, y1 - y0);
  seg(g, rgb(ST[4], 0.3), 1, [[x - 3, y0], [x - 3, y1]]);
  g.fillStyle = rgb(BRS[2]);
  g.fillRect(x - 11, y0 + 2, 22, 4);
  g.fillStyle = rgb(BRS[1]);
  g.fillRect(x - 11, y1 - 6, 22, 5);
}
function pipeRun(g, x0, x1, y, rad, col, seed) {
  const r = seeded(seed);
  g.fillStyle = vgrad(g, y - rad, y + rad, [[0, rgb(blend(col, [255, 240, 210], 0.35))], [0.4, rgb(col)], [1, rgb(blend(col, [0, 0, 0], 0.6))]]);
  g.fillRect(x0, y - rad, x1 - x0, rad * 2);
  for (let x = x0 + 40 + r() * 60; x < x1; x += 120 + r() * 80) {
    g.fillStyle = rgb(ST[0]);
    g.fillRect(x - 3, y - rad - 2, 6, rad * 2 + 10);
    if (r() < 0.35) {
      g.strokeStyle = 'rgb(118,34,26)';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x + 20, y - rad - 7, 6, 0, TAU);
      g.stroke();
      seg(g, 'rgb(118,34,26)', 1.4, [[x + 14, y - rad - 7], [x + 26, y - rad - 7]]);
    }
  }
}
function cableRun(g, x0, x1, y, n, seed) {
  const r = seeded(seed);
  for (let k = 0; k < n; k++) {
    const yy = y + k * 3;
    g.strokeStyle = k % 2 ? '#0b0b0c' : '#141416';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x0, yy);
    for (let x = x0; x < x1; x += 70) g.quadraticCurveTo(x + 35, yy + 4 + r() * 3, Math.min(x1, x + 70), yy);
    g.stroke();
  }
  for (let x = x0 + 35; x < x1; x += 140) {
    g.fillStyle = rgb(BRS[1]);
    g.fillRect(x - 2, y - 2, 4, n * 3 + 3);
  }
}
function nearWall(g, left) {
  onPlane(g, VX, WZ, () => {
    const x0 = left - 200;
    const x1 = PIER[0];
    plateWall(g, x0, x1, -700, LAVA_Y + 60, PLATE, 211);
    // Water stains down from the runway's seams, grime rising from the foot (Area 16's), then a bolted kick plate along the foot.
    const r = seeded(212);
    for (let x = x0 + r() * 120; x < x1; x += 90 + r() * 160) {
      const len = 60 + r() * 200;
      g.fillStyle = vgrad(g, RUN_Y + 20, RUN_Y + 20 + len, [[0, 'rgba(6,8,8,.4)'], [1, 'rgba(6,8,8,0)']]);
      g.fillRect(x, RUN_Y + 20, 4 + r() * 10, len);
    }
    g.fillStyle = vgrad(g, LAVA_Y - 140, LAVA_Y, [[0, 'rgba(8,7,6,0)'], [1, 'rgba(8,7,6,.5)']]);
    g.fillRect(x0, LAVA_Y - 140, x1 - x0, 140);
    g.fillStyle = vgrad(g, LAVA_Y - 26, LAVA_Y + 30, [[0, rgb(ST[3])], [0.06, rgb(ST[2])], [0.5, rgb(ST[1])], [1, rgb(ST[0])]]);
    g.fillRect(x0, LAVA_Y - 26, x1 - x0, 56);
    seg(g, 'rgba(240,236,226,.22)', 1, [[x0, LAVA_Y - 25.4], [x1, LAVA_Y - 25.4]]);
    rivets(g, x0, x1, LAVA_Y - 18, 22, 0.24);
    // His lamps' own light on the plate behind them, warm, so the wall isn't one cold grey.
    for (const [lx, ly] of BANK_LAMPS) if (lx < x1) {
      glow(g, '255,214,160', lx, ly + 60, 150, 0.12, 140);
      glow(g, '255,214,160', lx, ly + 10, 46, 0.22, 26);
    }
    // H-columns carrying the runway beam, a copper pipe run and his camera cables under it (Area 16's works).
    // Dec 6: the middle-left column stepped right of the lift's shaft.
    for (const cx of [-85, 268, 515]) hColumn(g, cx, RUN_Y + 16, LAVA_Y + 60);
    pipeRun(g, x0, x1, RUN_Y + 66, 4, [120, 84, 46], 213);
    cableRun(g, x0, x1, RUN_Y + 80, 3, 214);
    lineShaft(g, Math.max(x0, -530), x1 - 14, RUN_Y + 42);
    // The wall's end: its plate turned round a slim H-column (Area 16's post), its open side caught by the moon off the view; past it
    // nothing but the view (Adrian, Dec 5: a full view outside).
    const [pa] = PIER;
    g.fillStyle = hgrad(g, pa - 6, pa + 2, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]);
    g.fillRect(pa - 6, -700, 8, LAVA_Y + 760);
    hColumn(g, pa + 11, -700, LAVA_Y + 60);
    g.fillStyle = hgrad(g, pa + 17, pa + 20, [[0, 'rgba(170,186,222,0)'], [1, 'rgba(170,186,222,.5)']]);
    g.fillRect(pa + 17, -700, 3, LAVA_Y + 760);
    // His cloth cable on porcelain knobs: the arcs' feed, from his switchboard to both posts.
    cable(g, x0, pa, 118);
    switchboard(g, 565, 96);
    toolBoard(g, 479, 352);
    blueprint(g, 40, 330);
    // Dec 6: his lift's shaft where his door was, open from the lintel over the landing down past the trench's edge (the wall closed
    // over it, so the lintel is a doorway's head, never a ledge across a void).
    liftShaft(g, LIFT.x, LANDING.y - CAR.h - 27, LAVA_Y + 60, LANDING.y);
    // Each floor's shadow on the wall under it, soft at both ends.
    for (const pl of [BENCH, SHELF, LANDING, CATWALK, HIGH]) glow(g, '0,0,0', pl.x + pl.w / 2, pl.y + 24, pl.w / 2 + 26, 0.62, 34);
  });
}
// Dec 7 (pitch A: the upper wall given structure): his line shaft under the runway, on hangers from the beam and brackets on the columns,
// stopped with the lights; flat belts off its pulleys down behind the floors to the machines under them, one snapped and hanging
// (left of the fight, Area 18's). Places mine.
const SHAFT_BELTS = [[330, 300], [470, 230]];
const SHAFT_SNAP = -150;
const HOIST_X = -42;
function lineShaft(g, x0, x1, y) {
  // Hangers: a cast yoke down from the beam's flange; on a column, a bracket bolted to its face.
  const r = seeded(215);
  for (let x = x0 + 60; x < x1 - 20; x += 170 + r() * 40) {
    fillPts(g, rgb(CI[1]), [[x - 7, RUN_Y + 18], [x + 7, RUN_Y + 18], [x + 3, y - 4], [x - 3, y - 4]]);
    seg(g, rgb(CI[4], 0.35), 1, [[x - 5, RUN_Y + 19], [x - 2, y - 5]]);
    g.fillStyle = rgb(CI[2]);
    g.fillRect(x - 8, y - 7, 16, 14);
    rivets(g, x - 6, x + 7, y - 4, 10, 0.3);
  }
  // The shaft: a turned bar, lit along its top, its couplings' flanges every so often.
  g.fillStyle = vgrad(g, y - 3, y + 3, [[0, rgb(blend(ST[4], LIT, 0.2))], [0.35, rgb(ST[3])], [1, rgb(ST[0])]]);
  g.fillRect(x0, y - 3, x1 - x0, 6);
  for (let x = x0 + 120; x < x1; x += 260) {
    g.fillStyle = hgrad(g, x - 4, x + 4, [[0, rgb(ST[1])], [0.4, rgb(ST[3])], [1, rgb(ST[0])]]);
    g.fillRect(x - 4, y - 7, 8, 14);
    ell(g, 'rgba(206,196,178,.3)', x - 1.5, y - 4, 1, 0.9);
    ell(g, 'rgba(206,196,178,.3)', x - 1.5, y + 4, 1, 0.9);
  }
  // A pulley nearly edge on: its rim, then its face turned a little toward the eye (VX), spokes to the hub on the shaft.
  const pulley = (x, rad) => {
    const sd = x < VX ? 1 : -1;
    g.fillStyle = hgrad(g, x - 6, x + 6, [[0, rgb(CI[0])], [0.35, rgb(CI[3])], [0.6, rgb(CI[2])], [1, rgb(CI[0])]]);
    g.beginPath();
    g.roundRect(x - 6, y - rad, 12, rad * 2, 5);
    g.fill();
    const fx = x + sd * 5;
    ell(g, rgb(CI[1]), fx, y, 5, rad - 1);
    ell(g, rgb(CI[0]), fx, y, 3.6, rad - 4);
    g.strokeStyle = rgb(CI[3]);
    g.lineWidth = 1.6;
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + 0.3;
      g.moveTo(fx, y);
      g.lineTo(fx + Math.cos(a) * 3.4, y + Math.sin(a) * (rad - 4));
    }
    g.stroke();
    ell(g, rgb(CI[4]), fx, y, 2.4, 3.6);
    // The rim's lit edge on the moon's side.
    seg(g, rgb(LIT, 0.28), 1, [[fx + sd * 4.4, y - rad + 5], [fx + sd * 4.4, y + rad - 5]]);
  };
  // A flat leather belt off it, down behind a floor to the machine it drives: its far run peeks out beside the near one (it loops round
  // the drum, so the two runs sit the drum's width apart in depth); worn lighter down the middle, a laced joint now and then.
  const belt = (x, y0, y1) => {
    const sd = x < VX ? 1 : -1;
    g.fillStyle = '#120b06';
    g.fillRect(x + sd * 3 - 5, y0, 10, y1 - y0);
    g.fillStyle = hgrad(g, x - 6, x + 5, [[0, '#24170c'], [0.35, '#55381e'], [0.7, '#402a16'], [1, '#1c1209']]);
    g.fillRect(x - 6, y0, 11, y1 - y0);
    seg(g, 'rgba(176,134,90,.25)', 1, [[x - 3, y0], [x - 3, y1]]);
    for (let k = y0 + 52; k < y1 - 10; k += 104) {
      g.fillStyle = 'rgba(0,0,0,.5)';
      g.fillRect(x - 6, k, 11, 2);
      for (let l = -4.5; l <= 4; l += 2.2) ell(g, 'rgba(222,198,156,.45)', x + l, k + 5, 0.8, 0.8);
    }
  };
  for (const [bx, len] of SHAFT_BELTS) {
    belt(bx, y, y + len);
    pulley(bx, 22);
  }
  // The snapped one: a short end off the pulley, the rest hanging in a loose curl, its torn end ragged.
  if (SHAFT_SNAP > x0) {
    const bx = SHAFT_SNAP;
    const curl = (w, col, dx) => {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.lineCap = 'butt';
      g.beginPath();
      g.moveTo(bx + dx, y + 10);
      g.bezierCurveTo(bx + 2 + dx, y + 70, bx - 10 + dx, y + 120, bx - 2 + dx, y + 150);
      g.bezierCurveTo(bx + 4 + dx, y + 170, bx + 18 + dx, y + 166, bx + 13 + dx, y + 148);
      g.stroke();
    };
    curl(11, '#1a1008', 1.5);
    curl(9, '#4e341c', 0);
    curl(1.2, 'rgba(190,148,100,.35)', -2.5);
    fillPts(g, '#1a1008', [[bx + 8, y + 148], [bx + 18, y + 147], [bx + 16, y + 142], [bx + 13, y + 145], [bx + 10, y + 141]]);
    pulley(bx, 20);
  }
  // A chain hoist parked on the runway over the dock's end: its trolley on the beam's flange, the block, the load chain to its hook,
  // and the hand chain's loop hanging beside it (out of reach from any floor).
  if (HOIST_X > x0) {
    const hx = HOIST_X;
    const links = (x, ya, yb) => {
      for (let k = 0, yy = ya; yy < yb; k++, yy += 4.4) {
        if (k % 2) {
          g.fillStyle = rgb(ST[2]);
          g.fillRect(x - 0.7, yy - 2.6, 1.4, 5.2);
        } else {
          g.strokeStyle = rgb(ST[3]);
          g.lineWidth = 1.1;
          g.beginPath();
          g.ellipse(x, yy, 1.8, 2.8, 0, 0, TAU);
          g.stroke();
        }
      }
    };
    g.fillStyle = rgb(CI[2]);
    g.fillRect(hx - 16, RUN_Y + 16, 32, 8);
    for (const wx of [hx - 10, hx + 10]) ell(g, rgb(CI[3]), wx, RUN_Y + 17, 4, 4);
    seg(g, rgb(ST[1]), 3, [[hx, RUN_Y + 24], [hx, RUN_Y + 36]]);
    // The block: a cast housing, its gear cover round on the eye's side.
    g.fillStyle = vgrad(g, RUN_Y + 36, RUN_Y + 72, [[0, rgb(CI[3])], [0.5, rgb(CI[2])], [1, rgb(CI[0])]]);
    g.beginPath();
    g.roundRect(hx - 13, RUN_Y + 36, 26, 36, 7);
    g.fill();
    ell(g, rgb(CI[1]), hx + 3, RUN_Y + 52, 9, 10);
    ell(g, rgb(CI[3]), hx + 2, RUN_Y + 51, 6, 7);
    seg(g, rgb(LIT, 0.25), 1, [[hx - 10, RUN_Y + 40], [hx - 10, RUN_Y + 66]]);
    links(hx - 4, RUN_Y + 74, 232);
    // The hook block and its hook.
    g.fillStyle = vgrad(g, 230, 250, [[0, rgb(CI[3])], [1, rgb(CI[0])]]);
    g.beginPath();
    g.roundRect(hx - 11, 230, 16, 20, 4);
    g.fill();
    g.strokeStyle = rgb(ST[3]);
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(hx - 3, 250);
    g.lineTo(hx - 3, 258);
    g.arc(hx + 4, 258, 7, Math.PI, Math.PI * 0.15, true);
    g.stroke();
    // The hand chain's loop, both runs, its bottom bight.
    links(hx + 9, RUN_Y + 60, 318);
    links(hx + 15, RUN_Y + 60, 318);
    g.strokeStyle = rgb(ST[2]);
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(hx + 12, 318, 3, 0, Math.PI);
    g.stroke();
  }
}
function cable(g, x0, x1, y) {
  g.strokeStyle = '#141210';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(x0, y);
  for (let x = x0; x < x1; x += 90) g.quadraticCurveTo(x + 45, y + 7, Math.min(x1, x + 90), y);
  g.stroke();
  // Porcelain knobs it's tied to.
  for (let x = Math.ceil(x0 / 90) * 90; x < x1; x += 90) {
    ell(g, '#8a8476', x, y - 1, 2.2, 1.9);
    ell(g, 'rgba(0,0,0,.3)', x + 0.6, y + 0.6, 1.4, 1.2);
  }
}
// His switchboard for the arcs: a slate panel with three knife switches, a brass plate.
function switchboard(g, x, y) {
  g.fillStyle = '#0e0e10';
  g.fillRect(x - 32, y - 4, 64, 52);
  g.fillStyle = vgrad(g, y, y + 44, [[0, '#2a2c30'], [1, '#16171a']]);
  g.fillRect(x - 28, y, 56, 44);
  for (let k = 0; k < 3; k++) {
    const sx = x - 18 + k * 18;
    g.fillStyle = rgb(BRS[1]);
    g.fillRect(sx - 3, y + 26, 6, 10);
    seg(g, rgb(BRS[3]), 2, [[sx, y + 26], [sx + (k === 1 ? 0 : 2), y + 8]]);
    ell(g, '#1a1410', sx + (k === 1 ? 0 : 2), y + 7, 2.4, 2.2);
  }
  g.fillStyle = rgb(BRS[2]);
  g.fillRect(x - 12, y + 39, 24, 3);
  seg(g, '#141210', 2.2, [[x, y - 4], [x, 118]]);
}
// His tools on a board, each hung over its own painted outline.
function toolBoard(g, x, y) {
  g.fillStyle = '#0e0b08';
  g.fillRect(x - 2, y - 2, 88, 46);
  g.fillStyle = vgrad(g, y, y + 42, [[0, rgb(OAK[2])], [1, rgb(OAK[1])]]);
  g.fillRect(x, y, 84, 42);
  const tools = [[10, 'span'], [22, 'ham'], [36, 'file'], [48, 'span'], [60, 'pliers'], [72, 'saw']];
  for (const [dx, k] of tools) {
    const tx = x + dx;
    g.fillStyle = 'rgba(232,220,190,.18)';
    g.fillRect(tx - 3, y + 6, 6, 30);
    g.fillStyle = k === 'ham' ? rgb(OAK[3]) : rgb(ST[3]);
    if (k === 'ham') {
      g.fillRect(tx - 1, y + 10, 2.4, 26);
      g.fillStyle = rgb(ST[2]);
      g.fillRect(tx - 5, y + 7, 10, 5);
    } else if (k === 'saw') {
      g.fillStyle = rgb(ST[4]);
      g.fillRect(tx - 4, y + 8, 6, 26);
      g.fillStyle = rgb(OAK[3]);
      g.fillRect(tx - 4, y + 5, 8, 5);
    } else if (k === 'pliers') {
      seg(g, rgb(ST[3]), 1.8, [[tx - 2, y + 8], [tx + 1, y + 34]]);
      seg(g, rgb(ST[3]), 1.8, [[tx + 2, y + 8], [tx - 1, y + 34]]);
    } else g.fillRect(tx - 1.4, y + 7, 2.8, 28);
    ell(g, '#0c0908', tx, y + 5, 1, 1);
  }
}
// A drawing pinned up: the folded turret, in white lines on blue, curled at a corner.
function blueprint(g, x, y) {
  g.fillStyle = '#1e3450';
  g.fillRect(x, y, 46, 34);
  g.strokeStyle = 'rgba(220,232,240,.55)';
  g.lineWidth = 0.7;
  g.strokeRect(x + 3, y + 3, 40, 28);
  g.beginPath();
  g.arc(x + 22, y + 15, 7, 0, TAU);
  g.moveTo(x + 22, y + 15);
  g.lineTo(x + 36, y + 13);
  for (const d of [-9, 0, 9]) {
    g.moveTo(x + 22, y + 19);
    g.lineTo(x + 22 + d, y + 28);
  }
  g.stroke();
  fillPts(g, '#2c4a6a', [[x + 46, y], [x + 38, y], [x + 46, y + 7]]);
  ell(g, rgb(BRS[3]), x + 3, y + 3, 1.4, 1.4);
}

// ---------- His door, the shutter, the runway, the lamps, the arc posts ----------
// His door (Area 16's last, the same leaf both sides): a riveted iron leaf in a heavy frame, two strap hinges, a brass wheel.
export function ironDoor(g, x, y, w, h) {
  const l = x - w / 2;
  g.fillStyle = '#0a0909';
  g.fillRect(l - 9, y - h - 11, w + 18, h + 11);
  g.fillStyle = vgrad(g, y - h - 9, y, [[0, rgb(ST[3])], [0.1, rgb(ST[2])], [1, rgb(ST[0])]]);
  g.fillRect(l - 7, y - h - 9, w + 14, h + 9);
  g.fillStyle = 'rgba(255,240,214,.18)';
  g.fillRect(l - 7, y - h - 9, w + 14, 1.2);
  rivets(g, l - 7, l + w + 7, y - h - 5, 9);
  doorLeaf(g, x, y, w, h);
}
export function doorLeaf(g, x, y, w, h) {
  const l = x - w / 2;
  g.fillStyle = vgrad(g, y - h, y, [[0, rgb(ST[3])], [0.5, rgb(ST[2])], [1, rgb(ST[1])]]);
  g.fillRect(l, y - h, w, h);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(l, y - h * 0.52, w, 2);
  g.fillStyle = 'rgba(255,240,214,.12)';
  g.fillRect(l, y - h * 0.52 + 2, w, 1);
  rivets(g, l, l + w, y - h + 3, 7, 0.3);
  rivets(g, l, l + w, y - 3, 7, 0.3);
  for (const hy of [y - h * 0.78, y - h * 0.24]) {
    g.fillStyle = rgb(ST[0]);
    g.fillRect(l - 2, hy - 2.5, w * 0.55, 5);
    g.fillStyle = 'rgba(255,240,214,.14)';
    g.fillRect(l - 2, hy - 2.5, w * 0.55, 1);
  }
  // The wheel: rim, three spokes, the boss.
  const wx = l + w * 0.72;
  const wy = y - h * 0.52;
  g.strokeStyle = rgb(BRS[2]);
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(wx, wy, 5.5, 0, TAU);
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * TAU + 0.3;
    g.moveTo(wx, wy);
    g.lineTo(wx + Math.cos(a) * 5.5, wy + Math.sin(a) * 5.5);
  }
  g.stroke();
  ell(g, rgb(BRS[3]), wx, wy, 1.6, 1.6);
  // A small barred spy hole.
  g.fillStyle = '#060506';
  g.fillRect(x - 5, y - h + 10, 10, 5);
  seg(g, rgb(ST[3]), 0.8, [[x, y - h + 10], [x, y - h + 15]]);
}
function shutter(g) {
  const { x, y, w, h } = WORK_SHUTTER;
  const l = x - w / 2;
  g.fillStyle = '#0a0909';
  g.fillRect(l - 8, y - h - 22, w + 16, h + 22);
  g.fillStyle = vgrad(g, y - h, y, [[0, '#5a5c60'], [1, '#26282b']]);
  g.fillRect(l, y - h, w, h);
  for (let sy = y - h + 6; sy < y; sy += 6) {
    g.fillStyle = 'rgba(0,0,0,.42)';
    g.fillRect(l + 1, sy, w - 2, 1.4);
    g.fillStyle = 'rgba(255,240,210,.07)';
    g.fillRect(l + 1, sy + 1.5, w - 2, 1);
  }
  // Its drum housing, rivets, the guides each side.
  g.fillStyle = vgrad(g, y - h - 20, y - h - 2, [[0, rgb(ST[3])], [1, rgb(ST[0])]]);
  g.fillRect(l - 10, y - h - 20, w + 20, 18);
  rivets(g, l - 10, l + w + 10, y - h - 11, 10);
  for (const gx of [l - 5, l + w + 1]) {
    g.fillStyle = rgb(ST[1]);
    g.fillRect(gx, y - h - 2, 4, h + 2);
  }
  g.fillStyle = '#0c1424';
  g.fillRect(x - 10, y - h + 14, 20, 9);
  for (const bx of [x - 5, x, x + 5]) {
    g.fillStyle = rgb(ST[0]);
    g.fillRect(bx - 0.8, y - h + 14, 1.6, 9);
  }
  // The pull chain down its right side.
  g.strokeStyle = '#1c1916';
  g.lineWidth = 1.4;
  for (let cy = y - h - 6; cy < y - 18; cy += 5) {
    g.beginPath();
    g.ellipse(l + w + 9, cy, 1.4, 2.4, 0, 0, TAU);
    g.stroke();
  }
}
function runway(g, left, right) {
  onPlane(g, VX, RUN_Z, () => {
    const y = RUN_Y;
    g.fillStyle = vgrad(g, y, y + 18, [[0, rgb(ST[3])], [0.15, rgb(ST[2])], [0.55, rgb(ST[1])], [1, rgb(ST[0])]]);
    g.fillRect(left, y, right - left, 18);
    g.fillStyle = 'rgba(255,240,214,.22)';
    g.fillRect(left, y, right - left, 1.2);
    g.fillStyle = rgb(ST[3]);
    g.fillRect(left, y + 14, right - left, 4);
    rivets(g, left, right, y + 8, 16);
    // His hoist's trolley: wheels on the flange, a geared block, the hook's chain wound up.
    const tx = TROLLEY.x;
    for (const d of [-9, 9]) ell(g, rgb(ST[0]), tx + d, y + 15, 4.5, 4.5);
    g.fillStyle = vgrad(g, y + 16, y + 34, [[0, rgb(BRS[2])], [1, rgb(BRS[0])]]);
    g.fillRect(tx - 12, y + 16, 24, 16);
    gear(g, tx - 4, y + 24, 5, 8, BRS[1]);
    seg(g, '#1c1916', 2, [[tx + 6, y + 32], [tx + 6, y + 40]]);
  });
}
// The exit's lamps (Dec 6, Adrian: when William kills the lights only the night and "some lights on the left, our exit" stay): two
// caged bulkheads on their own circuit, over the shutter and on the left wall. Places and look mine.
export const EXIT_LAMPS = [[WORK_SHUTTER.x, WORK_SHUTTER.y - WORK_SHUTTER.h - 34], [46, 262]];
// Warm pools on the floor in the dark, [x, y, radius] (Area 18's store bay adds its own, storeroom.js).
export const FLOOR_POOLS = [];
// A room's own light in the dark map (Area 18's store room, Dec 7, later: the War Room's way): painters run last on the dark map, in
// world units, `fn(m)`.
export const DARK_PAINTERS = [];
function bulkheads(g) {
  for (const [x, y] of EXIT_LAMPS) {
    g.fillStyle = rgb(CI[1]);
    g.beginPath();
    g.roundRect(x - 8, y - 10, 16, 20, 3);
    g.fill();
    rivets(g, x - 6, x + 7, y - 7, 12, 0.3);
    ell(g, '#2c261e', x, y + 2, 7, 8);
    ell(g, '#ffe2ae', x, y + 2, 5, 6);
    ell(g, '#fff6e2', x - 1.2, y + 0.6, 2.2, 2.6);
    seg(g, '#2a2620', 1.1, [[x - 7, y + 2], [x + 7, y + 2]]);
    seg(g, '#2a2620', 1.1, [[x, y - 6], [x, y + 10]]);
    glow(g, '255,214,150', x, y + 2, 26, 0.45, 12);
  }
}
// His work lamps: an enamel shade on a rod from the beam (the fourth on a long one, behind the walkway: Dec 6, it moves), the bulb in it.
function lamps(g) {
  BANK_LAMPS.forEach(([x, y]) => {
    seg(g, '#16130f', 1.6, [[x, RUN_Y + 18], [x, y - 8]]);
    g.fillStyle = '#1e3a2c';
    g.beginPath();
    g.moveTo(x - 4, y - 8);
    g.lineTo(x + 4, y - 8);
    g.lineTo(x + 20, y + 5);
    g.lineTo(x - 20, y + 5);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.08)';
    g.fillRect(x - 8, y - 5, 4, 3);
    // The shade's white enamel inside, and the bulb, seen from a little below.
    fillPts(g, '#ddd2bc', [[x - 20, y + 5], [x + 20, y + 5], [x + 14, y + 8], [x - 14, y + 8]]);
    ell(g, '#fff3dc', x, y + 7, 6, 3.4);
    glow(g, '255,226,178', x, y + 8, 23, 0.58, 12);
  });
}
// An arc post: a cast column up from a brick footing in the pit to the beam, an arc rod on porcelain on every row, its tip pointing in.
function arcPost(g, x, rows) {
  const dir = x < W / 2 ? 1 : -1;
  const z = dir > 0 ? 12 : 4;
  onPlane(g, VX, z, () => {
    plateWall(g, x - 16, x + 16, LAVA_Y - 14, LAVA_Y + 60, PLATE, 91 + x, 32);
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(x - 16, LAVA_Y - 14, 32, 74);
    g.fillStyle = hgrad(g, x - 7, x + 7, [[0, rgb(CI[0])], [0.35, rgb(CI[3])], [0.6, rgb(CI[2])], [1, rgb(CI[0])]]);
    g.fillRect(x - 7, RUN_Y, 14, LAVA_Y - 14 - RUN_Y);
    for (const row of rows) {
      const y = row - 18;
      // The insulator: a cast collar round the column, one glazed porcelain bobbin on it, dull in the dark.
      g.fillStyle = vgrad(g, y - 5, y + 5, [[0, rgb(CI[3])], [0.5, rgb(CI[2])], [1, rgb(CI[0])]]);
      g.fillRect(x - 9, y - 5, 18, 10);
      ell(g, '#3a3630', x + dir * 9.6, y + 0.6, 3.4, 3.4);
      ell(g, '#7a7264', x + dir * 9, y, 3.2, 3.2);
      ell(g, 'rgba(255,244,222,.35)', x + dir * 8.2, y - 1.2, 1.2, 0.9);
      // The copper rod, its tip burnt dark.
      const tip = ARC_TIP[dir > 0 ? 0 : 1];
      g.fillStyle = vgrad(g, y - 2, y + 2, [[0, '#e0a070'], [0.5, '#b06a3a'], [1, '#5a3018']]);
      g.fillRect(Math.min(x + dir * 14, tip), y - 1.8, Math.abs(tip - x - dir * 14), 3.6);
      ell(g, '#2a1a10', tip, y, 2.6, 2.6);
    }
  });
}

// ---------- The whole picture ----------
// Its open side is left clear for the live sky (art.js bakes it on a canvas that keeps alpha).
bakeWorkbench.clear = true;
export function bakeWorkbench(g, view, left, top, wide, tall) {
  g.fillStyle = '#060505';
  g.fillRect(left, top, wide, tall);
  // Dec 6: the open side left clear down to the trench's back edge; the sky behind it is live (drawBenchSky, client.js draws it first).
  g.globalCompositeOperation = 'destination-out';
  g.fillRect(SKY_L, top, left + wide - SKY_L, LAVA_Y - 37 - top);
  g.globalCompositeOperation = 'source-over';
  trench(g);
  arcPost(g, POSTS[1], laserRows());
  nearWall(g, left);
  grindBed(g);
  // Out past the arena too: the walkway rides it off the screen (drawWalkway).
  runway(g, left - 200, Math.max(RW + 40, left + wide + 40));
  lamps(g);
  shutter(g);
  bulkheads(g);
  arcPost(g, POSTS[0], laserRows());
  // The crane walkway hung from the beam; the flasks on their piers; the catwalks and landing on struts; the shelf and bench on knees.
  // Adrian, Dec 5: the two high floors hang from the beam on chains, a pair at each end (back pair behind the deck, front pair over it).
  // Dec 6: the walkway rides the beam, so it's drawn live (drawWalkway).
  hung(g, HIGH, () => floor(g, HIGH, steelFront, steelTop(HIGH, 73), 17));
  for (const x of [LANDING.x + 30, LANDING.x + LANDING.w - 18]) strut(g, x, LANDING.y, 60);
  floor(g, LANDING, steelFront, steelTop(LANDING, 79), 17);
  for (const x of [CATWALK.x + 20, CATWALK.x + CATWALK.w - 20]) strut(g, x, CATWALK.y, 60);
  floor(g, CATWALK, steelFront, steelTop(CATWALK, 83), 17);
  props(g, CATWALK, [[583, (gg, x, y) => tin(gg, x, y, 9, [86, 60, 40])]]);
  flasks(g, FLASK_LO, 3);
  for (const x of [SHELF.x + 16, SHELF.x + SHELF.w - 16]) strut(g, x, SHELF.y, 56);
  floor(g, SHELF, oakFront(12), oakTop(SHELF, 89, SHELF.x + 60), 12);
  props(g, SHELF, [[273, (gg, x, y) => tin(gg, x, y, 10, [120, 96, 60])], [291, (gg, x, y) => tin(gg, x, y, 7, [70, 80, 86])], [347, (gg, x, y) => tin(gg, x, y, 12, [104, 70, 44])]]);
  for (const x of [BENCH.x + 110, BENCH.x + 240, BENCH.x + BENCH.w - 24]) strut(g, x, BENCH.y + 8, 64);
  floor(g, BENCH, oakFront(14, 8), oakTop(BENCH, 97, BENCH.x + BENCH.w - 90), 22);
  props(g, BENCH, [[245, toolbox], [309, coil], [467, (gg, x, y) => (gear(gg, x - 6, y - 5, 5, 9, BRS[1]), gear(gg, x + 5, y - 4, 4, 7, ST[3]), foot(gg, x, y, 16))], [513, oilCan], [641, vise]]);
}
const laserRows = () => [...new Set(PL.map((p) => p.y))].sort((a, b) => a - b);
// A floor: its end facing the middle, then its front, then its top.
function floor(g, pl, front, top, th) {
  // An oak top overhangs its ends by 3 (docs/2.5d.md's deck); its front and end go with it.
  const o = (top.wu - pl.w) / 2;
  const x0 = pl.x - o;
  const x1 = pl.x + pl.w + o;
  endFace(g, x1, 1, pl.y, pl.y + th, (t, a, b) => (t.save(), t.translate(0, pl.y), front(t, a, b), t.restore()));
  endFace(g, x0, -1, pl.y, pl.y + th, (t, a, b) => (t.save(), t.translate(0, pl.y), front(t, a, b), t.restore()));
  onPlane(g, VX, -DZ, () => {
    g.save();
    g.translate(0, pl.y);
    front(g, x0, x1);
    g.restore();
  });
  layY(g, top, pl.y, 32);
}
function flasks(g, pl, n) {
  const draw = flaskFront(n);
  const bot = LAVA_Y + 50 - pl.y;
  endFace(g, pl.x, -1, pl.y, pl.y + bot, (t, a, b) => (t.save(), t.translate(0, pl.y), draw(t, a, b), t.restore()));
  onPlane(g, VX, -DZ, () => {
    g.save();
    g.translate(0, pl.y);
    draw(g, pl.x, pl.x + pl.w);
    g.restore();
  });
  layY(g, sandTop(pl, pl.x), pl.y, 32);
}
function props(g, pl, list) {
  onPlane(g, VX, PROP_Z, () => {
    for (const [x, fn] of list) fn(g, x, pl.y);
  });
}
// A beer: his bottle (`bottle`, from Adrian's photo) a little smaller, lying when `lie` (radians it's turned).
function beer(g, x, y, lie = 0) {
  bottle(g, x, y, 0.84, lie);
}
// His six-bottle carrier: a little wooden crate with a handle, three left in it.
function carrier(g, x, y) {
  g.save();
  g.translate(x, y);
  g.scale(1.2, 1.2);
  g.translate(-x, -y);
  g.fillStyle = '#2a1a0c';
  g.fillRect(x - 8, y - 6, 16, 6);
  for (const bx of [-5, -1, 3]) bottle(g, x + bx + 1, y - 2, 0.7);
  g.fillStyle = '#5e3c1e';
  g.fillRect(x - 8.5, y - 6.5, 17, 4.5);
  g.fillStyle = 'rgba(255,220,170,.22)';
  g.fillRect(x - 8.5, y - 6.5, 17, 0.8);
  g.fillStyle = '#3a2410';
  g.fillRect(x - 0.8, y - 15, 1.6, 9);
  g.fillRect(x - 5, y - 15.5, 10, 1.6);
  g.restore();
}
// The spyglass (Dec 6, Adrian: upgrade it), in body units, the eye end at (ex, ey), pointing `a`: a dark horn eyecup, three brass draws
// that slide out (`ext` 1) or shut into the barrel (0), the barrel wrapped in stitched leather between brass rims, the objective's flared
// brass end with its lens catching the light. Flat bands only (it's drawn live).
const BR_ = { base: '#b08a2c', lit: '#f0d27a', shade: '#6a4c12', rim: '#d8b24a' };
function tube(g, x0, x1, r, base, lit, shade) {
  g.fillStyle = '#140d04';
  g.fillRect(x0 - 0.35, -r - 0.45, x1 - x0 + 0.7, r * 2 + 0.9);
  g.fillStyle = base;
  g.fillRect(x0, -r, x1 - x0, r * 2);
  g.fillStyle = shade;
  g.fillRect(x0, r * 0.35, x1 - x0, r * 0.65);
  g.fillStyle = lit;
  g.fillRect(x0, -r * 0.78, x1 - x0, r * 0.42);
}
export function spyglass(g, ex, ey, a, ext = 1) {
  g.save();
  g.translate(ex, ey);
  g.rotate(a);
  const d = 0.7 + 3.4 * ext;
  let x = 0;
  // The eyecup, horn, rounded at the eye.
  g.fillStyle = '#140d04';
  g.beginPath();
  g.ellipse(0.9, 0, 1.4, 1.95, 0, 0, Math.PI * 2);
  g.fill();
  tube(g, 0.6, 2, 1.6, '#3a2a1a', '#6a5038', '#20160c');
  x = 2;
  // The draws, thinnest at the eye; each ends in a rim.
  for (const r of [1.45, 1.85, 2.25]) {
    tube(g, x, x + d, r, BR_.base, BR_.lit, BR_.shade);
    g.fillStyle = BR_.rim;
    g.fillRect(x + d - 0.55, -r - 0.25, 0.55, r * 2 + 0.5);
    x += d;
  }
  // The barrel: brass rims round stitched leather.
  tube(g, x, x + 1, 2.95, BR_.rim, BR_.lit, BR_.shade);
  tube(g, x + 1, x + 8.4, 2.7, '#3c2414', '#62402a', '#22140a');
  g.fillStyle = 'rgba(240,226,190,.55)';
  for (let k = x + 1.6; k < x + 8; k += 1.1) g.fillRect(k, -1.95, 0.55, 0.32);
  tube(g, x + 8.4, x + 9.4, 2.95, BR_.rim, BR_.lit, BR_.shade);
  x += 9.4;
  // The objective: a flared brass end, the lens's glint.
  g.fillStyle = '#140d04';
  g.beginPath();
  g.moveTo(x - 0.3, -3.3);
  g.lineTo(x + 2.2, -3.75);
  g.lineTo(x + 2.2, 3.75);
  g.lineTo(x - 0.3, 3.3);
  g.closePath();
  g.fill();
  g.fillStyle = BR_.base;
  g.beginPath();
  g.moveTo(x, -2.95);
  g.lineTo(x + 1.9, -3.35);
  g.lineTo(x + 1.9, 3.35);
  g.lineTo(x, 2.95);
  g.closePath();
  g.fill();
  g.fillStyle = BR_.lit;
  g.fillRect(x, -2.6, 1.9, 0.9);
  g.fillStyle = '#9fc0d4';
  g.fillRect(x + 1.9, -2.9, 0.6, 5.8);
  g.fillStyle = 'rgba(255,255,255,.9)';
  g.fillRect(x + 1.95, -2.2, 0.45, 1.2);
  g.restore();
}
// His things on the walkway (Dec 6, "The Smoke": he sits drinking there and watching the ridge): the carrier, an empty, the bottle his
// boot knocks over when he stands, the glass he puts down. Drawn with the walkway, so they ride it in his fight. The film sets the glass
// and the bottle as they are at its moment (`setWalkProps`); after it, put down and tipped over.
// Dec 6, later (Adrian): the tall one right behind his back, at the walkway's front.
// Dec 6, later (Adrian: the beer glitched): the tall one 9 further left, clear of his hip and belt; the glass where his hand sets it down.
const WALK_PROPS = { empty: 756, carrier: 768, glass: 793, knocked: 829, red: 782 };
// Dec 6 (Adrian, from his photo; its colours and shape, no words or mark): one tall bottle standing behind him. Amber glass with a
// long neck, a gold cap, a gold band on the shoulder, a red oval label in a cream rim with a gold ring. Baked once at 4x.
const RED_BOX = [-5, -20, 10, 21];
let RED_C = null;
function bottle(g, x, y, sc = 1, rot = 0) {
  if (!RED_C) {
    const k = 4;
    RED_C = canvas(RED_BOX[2] * k, RED_BOX[3] * k);
    const c = RED_C.getContext('2d');
    c.scale(k, k);
    c.translate(-RED_BOX[0], -RED_BOX[1]);
    // The glass: straight body, a round shoulder, the long neck, a lip; outlined dark like his other props.
    const shape = () => {
      c.beginPath();
      c.moveTo(-2.9, -0.6);
      c.quadraticCurveTo(-2.9, 0, -2.3, 0);
      c.lineTo(2.3, 0);
      c.quadraticCurveTo(2.9, 0, 2.9, -0.6);
      c.lineTo(2.9, -9.6);
      c.bezierCurveTo(2.9, -11.6, 1.2, -12.2, 1.15, -13.6);
      c.lineTo(1.15, -17.2);
      c.lineTo(-1.15, -17.2);
      c.lineTo(-1.15, -13.6);
      c.bezierCurveTo(-1.2, -12.2, -2.9, -11.6, -2.9, -9.6);
      c.closePath();
    };
    c.fillStyle = '#1a0c03';
    c.save();
    c.translate(0, 0.35);
    c.scale(1.12, 1.03);
    shape();
    c.fill();
    c.restore();
    shape();
    c.fillStyle = hgrad(c, -2.9, 2.9, [[0, '#6e3306'], [0.22, '#c8701a'], [0.36, '#f0a446'], [0.5, '#d27c1e'], [0.85, '#a4520e'], [1, '#6a3005']]);
    c.fill();
    // The beer's level glows a touch brighter below it, the empty neck darker.
    c.save();
    shape();
    c.clip();
    c.fillStyle = 'rgba(60,24,2,.35)';
    c.fillRect(-3, -17.2, 6, 3.6);
    c.fillStyle = 'rgba(255,200,110,.18)';
    c.fillRect(-3, -9.4, 6, 9.4);
    c.restore();
    // Lip and gold crown cap.
    c.fillStyle = '#8a4a10';
    c.fillRect(-1.4, -17.6, 2.8, 0.6);
    c.fillStyle = vgrad(c, -18.9, -17.4, [[0, '#f4d27a'], [0.5, '#c9962e'], [1, '#7a5414']]);
    c.fillRect(-1.45, -18.9, 2.9, 1.5);
    c.fillStyle = 'rgba(40,24,4,.5)';
    for (let i = -1; i <= 1; i++) c.fillRect(i * 0.9 - 0.12, -18.9, 0.24, 1.5);
    // The gold band round the shoulder, following its curve.
    c.save();
    shape();
    c.clip();
    c.fillStyle = vgrad(c, -11.9, -10.1, [[0, '#f2cf72'], [0.5, '#d4a23c'], [1, '#8e6418']]);
    c.beginPath();
    c.moveTo(-3, -10.4);
    c.quadraticCurveTo(0, -9.7, 3, -10.4);
    c.lineTo(3, -12.1);
    c.quadraticCurveTo(0, -11.4, -3, -12.1);
    c.closePath();
    c.fill();
    c.restore();
    // The label: cream rim, red oval, a gold ring inside it, a gold bar along its foot.
    const ly = -4.9;
    c.fillStyle = '#f1e8d2';
    c.beginPath();
    c.ellipse(0, ly, 2.55, 3.6, 0, 0, TAU);
    c.fill();
    c.fillStyle = vgrad(c, ly - 3.3, ly + 3.3, [[0, '#d8323a'], [0.6, '#c0202a'], [1, '#8e1219']]);
    c.beginPath();
    c.ellipse(0, ly, 2.2, 3.25, 0, 0, TAU);
    c.fill();
    c.strokeStyle = '#e6b63e';
    c.lineWidth = 0.42;
    c.beginPath();
    c.ellipse(0, ly - 0.2, 1.55, 2.4, 0, Math.PI * 0.82, Math.PI * 2.18);
    c.stroke();
    c.fillStyle = '#e6b63e';
    c.fillRect(-1.5, ly + 1.7, 3, 0.55);
    c.fillStyle = 'rgba(255,250,236,.55)';
    c.fillRect(-0.9, ly - 1.6, 1.8, 0.35);
    // A bright streak down the glass, left of the label, and up the neck.
    c.fillStyle = 'rgba(255,236,190,.7)';
    c.fillRect(-2.1, -9, 0.45, 7.6);
    c.fillRect(-0.75, -16.6, 0.3, 3);
  }
  g.save();
  g.translate(x, y);
  if (rot) g.rotate(rot);
  g.scale(sc, sc);
  g.drawImage(RED_C, RED_BOX[0], RED_BOX[1], RED_BOX[2], RED_BOX[3]);
  g.restore();
}
let glassDown = true;
let tipped = 1;
// tip: 0 standing, 1 lying where it rolled to (linear in time; the film runs it over TIP_MS).
export const setWalkProps = (glass, tip) => ((glassDown = glass), (tipped = tip));
// Dec 6, later (Adrian: keep the knock, make it real). Mine: it stands right of his boots near the walkway's end; his foot clips it
// coming up onto the board, it pivots on its base's right edge (falling faster as it goes), and with its weight past the end it keeps
// turning and slides off, gone below; so it isn't there in the fight. 2.4 is the small bottle's half width (beer's 0.84 of 2.9).
// It slides 20 on its side first: the walkway's end on its front face shows further right than on the props' plane (depth.js), so a
// shorter slide drops it through the board.
function knocked(g, x, y, u) {
  if (u >= 1) return;
  const k = Math.min(1, u / 0.22);
  const s = Math.min(1, Math.max(0, (u - 0.22) / 0.23)) ** 2;
  const f = Math.max(0, (u - 0.45) / 0.55);
  g.save();
  g.translate(x + 2.4 + 20 * s + 6 * f, y + 320 * f * f);
  g.rotate((Math.PI / 2) * k * k + 0.3 * s + 3.5 * f);
  g.translate(-2.4, 0);
  beer(g, 0, 0);
  g.restore();
}
function walkProps(g, dx) {
  const y = WALKWAY.y;
  const P = WALK_PROPS;
  onPlane(g, VX, PROP_Z, () => {
    carrier(g, P.carrier + dx, y);
    beer(g, P.empty + dx, y);
    if (glassDown) spyglass(g, P.glass + dx, y - 2.4, 0, 0);
    knocked(g, P.knocked + dx, y, tipped);
  });
  // The tall one at the front of the walkway, right behind his back.
  onPlane(g, VX, -DZ * 0.45, () => bottle(g, P.red + dx, y, 0.92));
}
// The crane walkway (Dec 6, Adrian: it stands about 5 s, then leaves and you can't see it): baked once on its own with its rail, its
// bucket, its chains and a trolley at the top of each pair, and drawn `dx` along the beam from home (campaign.js `walkX`).
const WALK_BOX = [WALKWAY.x - 30, RUN_Y, WALKWAY.w + 60, WALKWAY.y + 42 - RUN_Y];
let WALK_C = null;
export function drawWalkway(g, dx) {
  if (!WALK_C) {
    const [bx, by, bw, bh] = WALK_BOX;
    WALK_C = canvas(bw * 2, bh * 2);
    const c = WALK_C.getContext('2d');
    c.scale(2, 2);
    c.translate(-bx, -by);
    hung(c, WALKWAY, () => {
      backRail(c, WALKWAY);
      floor(c, WALKWAY, steelFront, steelTop(WALKWAY, 71), 17);
      // Dec 6: the bucket at the left end; William sits at the right end in "The Smoke".
      props(c, WALKWAY, [[690, bucket]]);
    });
    // A trolley over each pair of chains: two wheels on the beam's lower flange, a hanger plate down to the shackles.
    onPlane(c, VX, RUN_Z, () => {
      for (const x of [WALKWAY.x + 10, WALKWAY.x + WALKWAY.w - 10]) {
        for (const d of [-6, 6]) ell(c, rgb(ST[0]), x + d, RUN_Y + 15, 3.6, 3.6);
        c.fillStyle = vgrad(c, RUN_Y + 14, RUN_Y + 24, [[0, rgb(ST[3])], [1, rgb(ST[1])]]);
        c.fillRect(x - 9, RUN_Y + 14, 18, 8);
        c.fillStyle = rgb(ST[2]);
        c.fillRect(x - 2.5, RUN_Y + 20, 5, 6);
        rivets(c, x - 7, x + 8, RUN_Y + 17, 7, 0.3);
      }
    });
  }
  g.drawImage(WALK_C, WALK_BOX[0] + dx, WALK_BOX[1], WALK_BOX[2], WALK_BOX[3]);
  walkProps(g, dx);
}

// ---------- The grinder bed (Dec 5, Adrian: "a grinder!": machines rolling and rotating, and falling means death) ----------
// In the trench under every floor: a spiked feed belt, a roll crusher, a gear train, a hammer mill, a jaw crusher, three rolls, and a
// belt running out toward the arch, all turning. Each wheel is painted once and turned as a stamp (phones). A fall into it in his fight
// (Adrian: C, both; his fight only, not on roads): the nearest machine catches you and jams, sparks, steam; Dec 6 (Adrian): no pistol
// or cloth bits, a big headless body flung up and back down into the teeth, and a lot of blood. Shapes, numbers, timings and sounds mine.
// The front guard's top: below it a falling body is gone.
const GUARD_Y = 512;
// The biggest and highest stand in the two open drops, where falls happen; under the bench they sit lower. Nothing under the flask pier.
// Dec 5 (Adrian: the gear circles covered them): on a PC the gear row sits over x 390-610, so the mill and the gears stand left of it and
// only a plain feed belt runs under it.
const MACH = [
  { k: 'belt', x0: -520, x1: 18, y: 498, v: -70 },
  { k: 'rolls', xs: [62, 142], y: 500, r: 40, w: 2.4 },
  { k: 'mill', x: 244, y: 510, r: 40, w: 6.5 },
  // [x, y, r, turn]: the big gear drives, the next turns the other way, faster by the ratio.
  { k: 'gears', parts: [[326, 518, 38, 0.9], [381, 505, 22, -1.55]] },
  { k: 'belt', x0: 412, x1: 640, y: 500, v: 60 },
  { k: 'rolls', xs: [690], y: 498, r: 34, w: 2.8 },
  { k: 'jaw', x: 872, y: 486, fly: [926, 500, 24], w: 3.2 },
  { k: 'rolls', xs: [1000, 1060, 1120], y: 504, r: 30, w: 3 },
  { k: 'belt', x0: 1160, x1: 1800, y: 498, v: 70 },
];
for (const m of MACH) {
  m.span = m.k === 'belt' ? [m.x0, m.x1] : m.k === 'rolls' ? [m.xs[0] - m.r, m.xs[m.xs.length - 1] + m.r] : m.k === 'gears' ? [288, 403] : m.k === 'mill' ? [m.x - m.r, m.x + m.r] : [m.x - 40, m.fly[0] + m.fly[2]];
  m.t = 0;
  m.jam = 0;
}
// Inspection lamps caged on the guard, so the machines read (the light map lights round them).
const BED_LAMPS = [-160, 100, 244, 350, 520, 690, 900, 1060, 1300];

// Wheels painted once, centred, 2 pixels a unit.
const SPR = new Map();
function wheel(key, R, paint) {
  let c = SPR.get(key);
  if (!c) {
    c = canvas((R * 2 + 6) * 2, (R * 2 + 6) * 2);
    const t = c.getContext('2d');
    t.scale(2, 2);
    t.translate(R + 3, R + 3);
    paint(t, R);
    c.R = R + 3;
    SPR.set(key, c);
  }
  return c;
}
function turn(g, c, x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.drawImage(c, -c.R, -c.R, c.R * 2, c.R * 2);
  g.restore();
}
const toothed = (t, r, n, depth, shape) => {
  t.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const d = TAU / n;
    for (const [u, k] of shape) t.lineTo(Math.cos(a + d * u) * (r - depth * k), Math.sin(a + d * u) * (r - depth * k));
  }
  t.closePath();
  t.fillStyle = rgb(CI[3]);
  t.fill();
  t.strokeStyle = 'rgba(0,0,0,.6)';
  t.lineWidth = 1.2;
  t.stroke();
};
// A crusher roll end on: hooked teeth, the drum, the hub and its bolts, one scuffed bright patch so the turning reads.
const rollArt = (t, r) => {
  toothed(t, r, Math.round(r / 3), 7, [[0, 1], [0.55, 0], [0.7, 0.2], [1, 1]]);
  ell(t, rgb(CI[2]), 0, 0, r - 7, r - 7);
  ell(t, rgb(CI[1]), 0, 0, r * 0.42, r * 0.42);
  ell(t, rgb(CI[3]), 0, 0, r * 0.2, r * 0.2);
  for (let i = 0; i < 5; i++) ell(t, 'rgba(206,196,178,.5)', Math.cos((i / 5) * TAU) * r * 0.31, Math.sin((i / 5) * TAU) * r * 0.31, 1.5, 1.5);
  t.fillStyle = 'rgba(206,196,178,.22)';
  t.fillRect(r * 0.48, -2.5, r * 0.3, 5);
};
// A spur gear: square teeth, spoke holes in the bigger ones, the boss.
const gearArt = (t, r) => {
  toothed(t, r, Math.max(8, Math.round(r / 4.2)), 5, [[0, 1], [0.15, 0], [0.45, 0], [0.6, 1]]);
  ell(t, rgb(CI[2]), 0, 0, r - 6, r - 6);
  if (r > 26) for (let i = 0; i < 5; i++) ell(t, rgb(CI[0]), Math.cos((i / 5) * TAU + 0.6) * r * 0.55, Math.sin((i / 5) * TAU + 0.6) * r * 0.55, r * 0.16, r * 0.16);
  ell(t, rgb(CI[3]), 0, 0, r * 0.24, r * 0.24);
  ell(t, rgb(CI[0]), 0, 0, r * 0.09, r * 0.09);
};
// The hammer mill's rotor: four swing hammers on pins round a disc.
const rotorArt = (t, r) => {
  for (let i = 0; i < 4; i++) {
    t.save();
    t.rotate((i * TAU) / 4);
    t.fillStyle = rgb(ST[3]);
    t.fillRect(r * 0.38, -5, r * 0.62, 10);
    t.fillStyle = rgb(ST[4]);
    t.fillRect(r * 0.86, -5, r * 0.14, 10);
    t.strokeStyle = 'rgba(0,0,0,.6)';
    t.lineWidth = 1;
    t.strokeRect(r * 0.38, -5, r * 0.62, 10);
    ell(t, rgb(ST[1]), r * 0.45, 0, 3, 3);
    t.restore();
  }
  ell(t, rgb(ST[2]), 0, 0, r * 0.5, r * 0.5);
  ell(t, rgb(ST[1]), 0, 0, r * 0.2, r * 0.2);
  for (let i = 0; i < 4; i++) ell(t, 'rgba(206,196,178,.5)', Math.cos((i / 4) * TAU + 0.8) * r * 0.33, Math.sin((i / 4) * TAU + 0.8) * r * 0.33, 1.6, 1.6);
};
// The jaw crusher's flywheel: a heavy rim, six spokes, the crank pin.
const flyArt = (t, r) => {
  t.strokeStyle = rgb(CI[3]);
  t.lineWidth = 6;
  t.beginPath();
  t.arc(0, 0, r - 3, 0, TAU);
  t.stroke();
  t.lineWidth = 3.4;
  for (let i = 0; i < 6; i++) seg(t, rgb(CI[3]), 3.4, [[0, 0], [Math.cos((i / 6) * TAU) * (r - 4), Math.sin((i / 6) * TAU) * (r - 4)]]);
  ell(t, rgb(CI[2]), 0, 0, r * 0.26, r * 0.26);
  ell(t, 'rgba(206,196,178,.55)', r * 0.62, 0, 2.6, 2.6);
};
// Light from above on a wheel, never turning with it.
const shadeArt = (t, r) => {
  t.fillStyle = vgrad(t, -r, r, [[0, 'rgba(255,240,214,.18)'], [0.45, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]);
  t.beginPath();
  t.arc(0, 0, r, 0, TAU);
  t.fill();
};
const shade = (g, x, y, r) => {
  const c = wheel('shade' + r, r, shadeArt);
  g.drawImage(c, x - c.R, y - c.R, c.R * 2, c.R * 2);
};

// Behind the machines, baked with the hall: their frames, bearing blocks and the mill's casing.
function grindBed(g) {
  // A cast frame: chamfered corners, a lit flange along the top, ribs (gussets) down it every so often with their lit edge, bolt heads,
  // darker toward its foot.
  const frame = (x0, x1, y0) => {
    const c = 6;
    fillPts(g, rgb(CI[1]), [[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y0 + 90], [x0, y0 + 90], [x0, y0 + c]]);
    g.fillStyle = vgrad(g, y0, y0 + 80, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]);
    g.fillRect(x0, y0 + c, x1 - x0, 84);
    crest(g, x0 + c, x1 - c, y0 - 3, 6, ST, Math.round(x0), 0.25);
    const n = Math.max(2, Math.round((x1 - x0) / 46));
    for (let i = 0; i <= n; i++) {
      const x = x0 + 8 + ((x1 - x0 - 16) * i) / n;
      fillPts(g, rgb(CI[2]), [[x - 3, y0 + 4], [x + 3, y0 + 4], [x + 6, y0 + 60], [x - 6, y0 + 60]]);
      seg(g, 'rgba(206,196,178,.2)', 1, [[x - 3, y0 + 4], [x - 6, y0 + 60]]);
      for (const by of [y0 + 10, y0 + 30]) {
        ell(g, 'rgba(0,0,0,.5)', x + 0.6, by + 0.8, 2, 1.7);
        ell(g, 'rgba(206,196,178,.3)', x, by, 1.7, 1.4);
      }
    }
  };
  // A pillow block under a shaft: a cast base, a rounded cap with two bolts, lit on top.
  const pillow = (x, y, r) => {
    fillPts(g, rgb(CI[2]), [[x - r - 6, y + r + 6], [x + r + 6, y + r + 6], [x + r + 2, y - 2], [x - r - 2, y - 2]]);
    g.fillStyle = rgb(CI[3]);
    g.beginPath();
    g.arc(x, y, r + 2, Math.PI, TAU);
    g.fill();
    seg(g, 'rgba(206,196,178,.28)', 1.2, [[x - r, y - r * 0.6], [x, y - r - 2], [x + r, y - r * 0.6]]);
    for (const d of [-r - 1, r + 1]) ell(g, 'rgba(206,196,178,.35)', x + d, y + 1, 1.6, 1.6);
  };
  for (const m of MACH) {
    if (m.k === 'belt') {
      // The belt's bed: a channel on legs with cross braces.
      g.fillStyle = rgb(CI[1]);
      g.fillRect(m.x0, m.y + 12, m.x1 - m.x0, 10);
      crest(g, m.x0, m.x1, m.y + 11, 4, ST, Math.round(m.x0) + 9, 0.18);
      for (let x = m.x0 + 30; x < m.x1; x += 90) {
        fillPts(g, rgb(CI[2]), [[x - 4, m.y + 20], [x + 4, m.y + 20], [x + 6, m.y + 60], [x - 6, m.y + 60]]);
        if (x + 90 < m.x1) seg(g, rgb(CI[1]), 2, [[x + 4, m.y + 24], [x + 86, m.y + 50]]);
      }
    } else if (m.k === 'rolls') {
      frame(m.span[0] - 10, m.span[1] + 10, m.y - m.r * 0.6);
      for (const x of m.xs) pillow(x, m.y, 10);
    } else if (m.k === 'gears') {
      frame(m.span[0], m.span[1], 488);
      for (const [x, y] of m.parts) pillow(x, y, 7);
    } else if (m.k === 'mill') {
      frame(m.x - m.r - 16, m.x + m.r + 16, m.y - 20);
      pillow(m.x, m.y, 9);
      // Its casing over the top half, open where it bites.
      g.strokeStyle = rgb(CI[2]);
      g.lineWidth = 10;
      g.beginPath();
      g.arc(m.x, m.y, m.r + 9, Math.PI + 0.35, TAU - 0.35);
      g.stroke();
      g.strokeStyle = 'rgba(206,196,178,.18)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.arc(m.x, m.y, m.r + 13.5, Math.PI + 0.4, TAU - 0.4);
      g.stroke();
    } else frame(m.span[0] - 8, m.span[1] + 8, m.y - 8);
  }
}

// The guard along the trench's near side, over everyone: riveted iron with a lit rail on top, the lamps' cages.
let GUARD = null;
function bakeGuard() {
  const x0 = -800;
  GUARD = canvas(2700, 240);
  const t = GUARD.getContext('2d');
  t.translate(-x0, -(GUARD_Y - 26));
  t.fillStyle = vgrad(t, GUARD_Y, GUARD_Y + 120, [[0, rgb(CI[2])], [0.3, rgb(CI[1])], [1, rgb(CI[0])]]);
  t.fillRect(x0, GUARD_Y, 2700, 214);
  crest(t, x0, x0 + 2700, GUARD_Y - 4, 9, ST, 77, 0.32);
  rivets(t, x0, x0 + 2700, GUARD_Y + 13, 15, 0.22);
  rivets(t, x0, x0 + 2700, GUARD_Y + 25, 30, 0.14);
  for (const x of BED_LAMPS) {
    ell(t, 'rgba(255,214,150,.9)', x, GUARD_Y - 9, 3.4, 3);
    seg(t, rgb(CI[3]), 1, [[x - 5, GUARD_Y - 4], [x - 4, GUARD_Y - 13], [x + 4, GUARD_Y - 13], [x + 5, GUARD_Y - 4]]);
    seg(t, rgb(CI[3]), 1, [[x, GUARD_Y - 13], [x, GUARD_Y - 4]]);
  }
}

// What a fall throws back up (Dec 6, Adrian: no pistol, the body, big and obvious, no head, tons of blood): a headless body, arms
// and legs flung out, the torn neck red. One per team colour, baked once. Its middle at (0, 0), the neck at (0, -32).
const BODY = new Map();
// Dec 6 (Adrian: too big, smaller): drawn at 0.55 of the baked size, about a fighter's own.
export const BODY_S = 0.55;
export const BLOOD = ['#d8222a', '#b0121a', '#7a0a10'];
function limb(t, list, w, c) {
  seg(t, '#0b0a0a', w + 3, list);
  seg(t, c, w, list);
}
export function bodySprite(col) {
  let c = BODY.get(col);
  if (c) return c;
  c = canvas(280, 280);
  const t = c.getContext('2d');
  t.scale(2, 2);
  t.translate(70, 70);
  t.lineCap = 'round';
  t.lineJoin = 'round';
  // Legs splayed, boots on.
  limb(t, [[-8, 14], [-16, 36], [-24, 54]], 12, '#3c3a36');
  limb(t, [[8, 14], [14, 38], [26, 52]], 12, '#3c3a36');
  limb(t, [[-24, 54], [-33, 58]], 10, '#16140f');
  limb(t, [[26, 52], [35, 54]], 10, '#16140f');
  // Arms flung wide, gloved.
  limb(t, [[-14, -22], [-34, -12], [-46, -26]], 10, '#2a2c30');
  limb(t, [[14, -22], [36, -30], [50, -16]], 10, '#2a2c30');
  for (const [x, y] of [[-46, -26], [50, -16]]) {
    ell(t, '#0b0a0a', x, y, 6.5, 6.5);
    ell(t, '#1c1a18', x, y, 5, 5);
  }
  // The torso, a light fold down one side, his one thing in team colour across it, the belt.
  t.fillStyle = '#2a2c30';
  t.strokeStyle = '#0b0a0a';
  t.lineWidth = 3;
  t.beginPath();
  t.roundRect(-18, -30, 36, 48, 10);
  t.fill();
  t.stroke();
  seg(t, 'rgba(255,244,222,.25)', 2, [[-12, -24], [-13, 8]]);
  limb(t, [[-13, -24], [13, 8]], 6, col);
  t.fillStyle = '#16140f';
  t.fillRect(-17, 11, 34, 5);
  // The torn neck: dark round a red wound, the bone in it, blood run down the chest.
  ell(t, '#0b0a0a', 0, -31, 12, 6);
  ell(t, '#5a0408', 0, -31, 10, 4.6);
  ell(t, BLOOD[1], 0, -32, 7.5, 3.2);
  ell(t, '#efe4cf', 0.5, -32, 2.4, 1.8);
  for (const [x, len] of [[-7, 22], [-1, 34], [5, 16], [10, 26]]) {
    seg(t, BLOOD[2], 3.4, [[x, -28], [x + 1, -28 + len]]);
    ell(t, BLOOD[2], x + 1, -28 + len, 2.4, 2.8);
  }
  BODY.set(col, c);
  return c;
}

// The hangar's smoke behind the ridge: slow puffs and an orange flicker at its foot (Dec 6: in the live sky, behind the hall).
function smoke(g, now) {
  for (let i = 0; i < 9; i++) {
    const u = (now / 11000 + i / 9) % 1;
    glow(g, '70,70,78', SMOKE[0] - u * 23 + Math.sin(u * 6 + i) * 4, SMOKE[1] - u * 130, 9 + u * 17, 0.42 * (1 - u) * Math.min(1, u * 6));
  }
}

let lastNow = 0;
export function drawGrindBack(g, view, now) {
  const dt = lastNow ? Math.min(100, Math.max(0, now - lastNow)) : 0;
  lastNow = now;
  const l = view.l - 80;
  const r = view.l + view.w + 80;
  for (const m of MACH) {
    const jam = now < m.jam;
    if (!jam) m.t += dt;
    if (m.span[1] < l || m.span[0] > r) continue;
    const sh = jam ? Math.sin(now * 0.09) * 1.8 : 0;
    const tt = m.t / 1000;
    if (m.k === 'belt') {
      const a = Math.max(m.x0, l);
      const b = Math.min(m.x1, r);
      g.fillStyle = '#121214';
      g.fillRect(a, m.y, b - a, 12);
      g.fillStyle = 'rgba(206,196,178,.2)';
      g.fillRect(a, m.y, b - a, 1.5);
      const off = (((tt * m.v) % 24) + 24) % 24;
      g.fillStyle = rgb(ST[3]);
      g.beginPath();
      for (let x = m.x0 + off + Math.max(0, Math.floor((a - m.x0) / 24) - 1) * 24; x < b; x += 24) {
        if (x < a) continue;
        g.moveTo(x - 4 + sh, m.y);
        g.lineTo(x + 1.5 + sh, m.y - 9);
        g.lineTo(x + 4 + sh, m.y);
      }
      g.fill();
      for (const x of [m.x0, m.x1]) if (x > l && x < r) turn(g, wheel('g11', 11, gearArt), x, m.y + 6, (tt * m.v) / 11);
    } else if (m.k === 'rolls') {
      m.xs.forEach((x, i) => {
        turn(g, wheel('roll' + m.r, m.r, rollArt), x + sh, m.y, (i % 2 ? -1 : 1) * m.w * tt);
        shade(g, x + sh, m.y, m.r);
      });
    } else if (m.k === 'gears') {
      for (const [x, y, gr, w] of m.parts) {
        turn(g, wheel('gear' + gr, gr, gearArt), x + sh, y, w * tt);
        shade(g, x + sh, y, gr);
      }
    } else if (m.k === 'mill') {
      turn(g, wheel('rotor' + m.r, m.r, rotorArt), m.x + sh, m.y, m.w * tt);
      shade(g, m.x + sh, m.y, m.r);
    } else {
      // The jaw crusher: a cast frame round a V-shaped mouth, the fixed jaw on the left, the swing jaw rocking on its pivot, both with
      // toothed faces; the pitman from the flywheel's crank pushes the swing jaw's foot.
      const [fx, fy, fr] = m.fly;
      const a = m.w * tt;
      const x = m.x + sh;
      const y = m.y;
      turn(g, wheel('fly' + fr, fr, flyArt), fx + sh, fy, a);
      g.fillStyle = rgb(CI[1]);
      g.beginPath();
      g.roundRect(x - 48, y - 36, 92, 66, 7);
      g.fill();
      seg(g, 'rgba(206,196,178,.2)', 1.4, [[x - 42, y - 35], [x + 38, y - 35]]);
      rivets(g, x - 48, x + 44, y - 30, 12, 0.22);
      fillPts(g, '#050405', [[x - 30, y - 30], [x + 22, y - 30], [x + 2, y + 26], [x - 8, y + 26]]);
      const sw = 0.09 * Math.sin(a);
      jawPlate(g, [x - 30, y - 30], [x - 8, y + 26], -1);
      g.save();
      g.translate(x + 22, y - 30);
      g.rotate(sw);
      jawPlate(g, [0, 0], [-20, 56], 1);
      g.restore();
      // The swing jaw's back near its foot (local (-6, 50), turned with it).
      const foot = [x + 22 - 6 * Math.cos(sw) - 50 * Math.sin(sw), y - 30 - 6 * Math.sin(sw) + 50 * Math.cos(sw)];
      seg(g, rgb(CI[3]), 4, [[fx + Math.cos(a) * fr * 0.62 + sh, fy + Math.sin(a) * fr * 0.62], foot]);
      ell(g, rgb(CI[4]), x + 22, y - 30, 3.2, 3.2);
      shade(g, fx + sh, fy, fr);
    }
  }
}

// A jaw plate from p0 down to p1: its back a thick cast plate, its face (toward the mouth, `side`) toothed.
function jawPlate(g, p0, p1, side) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const L = Math.hypot(dx, dy);
  const nx = (-dy / L) * side;
  const ny = (dx / L) * side;
  const face = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    const o = i % 2 ? 3 : 0;
    face.push([p0[0] + dx * u + nx * o, p0[1] + dy * u + ny * o]);
  }
  const back = [[p1[0] - nx * 10, p1[1] - ny * 10], [p0[0] - nx * 10, p0[1] - ny * 10]];
  fillPts(g, rgb(CI[3]), [...face, ...back]);
  seg(g, 'rgba(206,196,178,.3)', 1.1, face);
  seg(g, 'rgba(0,0,0,.5)', 1.2, back);
}

const takes = [];
// A fall into the bed in his fight (client.js calls it on a knockout at the bottom): the nearest machine jams, and the rest plays over
// the guard (drawGrindFront).
// `tag`: which copy of the bed it fell into (Area 18's Drive Room draws it in three places, Dec 8); each copy draws only its own takes.
export function grindKo(f, now, col = '#c9a06a', tag = 0) {
  const x = Math.max(-500, Math.min(1780, f.x));
  let best = MACH[0];
  let bd = Infinity;
  for (const m of MACH) {
    const d = x < m.span[0] ? m.span[0] - x : x > m.span[1] ? x - m.span[1] : 0;
    if (d < bd) [bd, best] = [d, m];
  }
  best.jam = now + 700;
  const r = seeded((Math.floor(now) % 99991) + 7);
  const list = (n) => Array.from({ length: n }, () => [r() * 2 - 1, r(), r()]);
  takes.push({ tag, x, at: now, col, spin: r() < 0.5 ? -1 : 1, bits: list(28), gush: list(90), stain: list(14), said: 0 });
  play('gore');
}
const SPARK = ['#fff1c8', '#ffd35c', '#ff9a3a'];
const once = (k, bit, t, at, sound) => {
  if (t >= at && !(k.said & bit)) {
    k.said |= bit;
    play(sound);
  }
};
// `clipY` (Dec 9, Area 18's Sorting Line): [top, bottom] of the guard to draw, so a copy hung mid-air shows only its lip, not a slab.
export function drawGrindFront(g, view, now, tag = 0, clipY = null) {
  if (!GUARD) bakeGuard();
  if (clipY) {
    g.save();
    g.beginPath();
    g.rect(-1e4, clipY[0], 2e4, clipY[1] - clipY[0]);
    g.clip();
  }
  g.drawImage(GUARD, -800, GUARD_Y - 26);
  if (clipY) g.restore();
  for (let i = takes.length - 1; i >= 0; i--) {
    const k = takes[i];
    if (k.tag !== tag) continue;
    const t = now - k.at;
    if (t > 5200) {
      takes.splice(i, 1);
      continue;
    }
    if (t < 0) continue;
    once(k, 1, t, 160, 'tear');
    once(k, 2, t, 380, 'steam');
    once(k, 4, t, 700, 'clank');
    // Sparks off the teeth.
    if (t < 520) {
      const u = t / 520;
      g.globalAlpha = 1 - u;
      for (const [dx, a, b] of k.bits) {
        g.fillStyle = SPARK[Math.floor(a * 3)];
        g.fillRect(k.x + dx * 110 * u, GUARD_Y - 6 - (60 + b * 110) * u + 170 * u * u, 2.8, 2.8);
      }
    }
    g.globalAlpha = 1;
    // Steam out of the jammed machine.
    if (t > 300 && t < 1600) {
      const u = (t - 300) / 1300;
      for (let j = 0; j < 5; j++) glow(g, '206,206,200', k.x + (j - 2) * 14 + u * (j - 2) * 6, GUARD_Y - 8 - u * (70 + j * 12), 14 + u * 30, 0.5 * (1 - u));
    }
    // Blood thrown up in a long gush out of the teeth, falling back.
    if (t > 100 && t < 2200) {
      for (let j = 0; j < k.gush.length; j++) {
        const [dx, a, b] = k.gush[j];
        const s = (t - 100 - a * 700) / 1000;
        if (s <= 0) continue;
        const y = GUARD_Y - 10 - (350 + b * 550) * s + 900 * s * s;
        if (y > GUARD_Y - 4) continue;
        ell(g, BLOOD[j % 3], k.x + dx * 240 * s, y, 1.6 + b * 2.6, 2 + b * 3.4);
      }
    }
    // Red spray bursting off the bed.
    if (t < 700) {
      const u = t / 700;
      g.globalAlpha = 0.8 * (1 - u);
      for (let j = 0; j < 5; j++) ell(g, BLOOD[j % 3], k.x + (j - 2) * 22 * (0.4 + u), GUARD_Y - 12 - u * (40 + j * 9), 10 + u * 26, 8 + u * 20);
      g.globalAlpha = 1;
    }
    // Blood over the guard where it went in, gone before the next fall.
    if (t > 250) {
      const u = Math.min(1, (t - 250) / 500);
      g.globalAlpha = t > 4600 ? Math.max(0, 1 - (t - 4600) / 600) : 1;
      for (let j = 0; j < k.stain.length; j++) {
        const [dx, a, b] = k.stain[j];
        ell(g, BLOOD[(j + 1) % 3], k.x + dx * 75, GUARD_Y - 5 + a * 4, (6 + b * 16) * u, (2 + a * 3) * u);
        if (b > 0.5) seg(g, BLOOD[2], 2.4, [[k.x + dx * 75, GUARD_Y - 4], [k.x + dx * 75, GUARD_Y - 4 + (8 + a * 22) * u]]);
      }
      g.globalAlpha = 1;
    }
    // The body, flung up out of the bed, turning, a red trail off the neck, then down again into the teeth.
    if (t > 160 && t < 2100) {
      const at = (s) => [k.x + k.spin * 70 * s, GUARD_Y - 30 - 640 * s + 450 * s * s, k.spin * s * 6];
      const s = (t - 160) / 1000;
      g.save();
      g.beginPath();
      g.rect(k.x - 600, GUARD_Y - 1200, 1200, 1196);
      g.clip();
      for (let j = 1; j < 26; j++) {
        const sj = s - j * 0.03;
        if (sj < 0) break;
        const [bx, by, a] = at(sj);
        const d = s - sj;
        ell(g, BLOOD[j % 3], bx + 32 * BODY_S * Math.sin(a) + Math.sin(j * 2.3) * 3, by - 32 * BODY_S * Math.cos(a) + 450 * d * d, 2.6 - j * 0.06, 3.2 - j * 0.07);
      }
      const [bx, by, a] = at(s);
      g.translate(bx, by);
      g.rotate(a);
      g.scale(k.spin, 1);
      g.drawImage(bodySprite(k.col), -70 * BODY_S, -70 * BODY_S, 140 * BODY_S, 140 * BODY_S);
      g.restore();
    }
  }
}

// ---------- The light (the War Room's: one map multiplied over the world and everyone, the warm light added) ----------
// Dec 6 (Adrian: the only lights are his lamps and the night on the right, everything darker, the War Room's shading): the hall near
// black; under each lamp a warm cone, a wash on the plate round it and a pool on every floor it reaches; each floor's shadow cast down
// away from every lamp over it; the night through the open side, cool, spilling a little way in; the grinder bed's caged lamps. Live over
// it: each lamp's beam with dust turning in it (hotel.js `lampBeam`). The walkway moves, so it casts nothing. Numbers mine.
const LK = 0.25;
// Out to Area 18's store bay at the hall's left end (Dec 7).
// Dec 7, latest: from -2000, Area 18's store room moved left with its wall out of the fight's view.
// Dec 9: from -2500, the store room runs on 800 left behind its blockade (storeroom.js).
const BOX = [-2500, -800, 4560, 1700];
// Each floor's depth under its top, for where its shadow starts (the flasks reach the pit).
const THICK = [22, 12, 140, 17, 17, 17, 17];
// A lamp's cone: its half width d below the shade.
const coneHalf = (d) => 18 + (157 * d) / 324;
let LM = null;
let LA = null;
function bakeLight() {
  const w = Math.ceil(BOX[2] * LK);
  const h = Math.ceil(BOX[3] * LK);
  LM = canvas(w, h);
  LA = canvas(w, h);
  const m = LM.getContext('2d');
  const a = LA.getContext('2d');
  for (const c of [m, a]) {
    c.scale(LK, LK);
    c.translate(-BOX[0], -BOX[1]);
  }
  // The hall in the dark: a little more at floor height than up in the roof, black down in the trench.
  m.fillStyle = vgrad(m, BOX[1], BOX[1] + BOX[3], [[0, '#201d1b'], [0.45, '#322d29'], [0.6, '#423c36'], [0.74, '#48413a'], [0.79, '#24201c'], [1, '#110f0e']]);
  m.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
  // The night through the open side: cool, on whatever stands in it, spilling a little way into the hall; dark down in the trench.
  const night = '168,182,214';
  const low = LAVA_Y - 10;
  // One fill (the gradient runs on at its last colour), or the seam between two shows as a ruled line down the sky.
  m.fillStyle = hgrad(m, 540, 770, [[0, `rgba(${night},0)`], [0.6, `rgba(${night},.6)`], [1, `rgba(${night},1)`]]);
  m.fillRect(540, BOX[1], BOX[0] + BOX[2] - 540, low - BOX[1]);
  m.fillStyle = vgrad(m, low - 70, low, [[0, 'rgba(14,14,17,0)'], [1, 'rgba(14,14,17,1)']]);
  m.fillRect(540, low - 70, BOX[0] + BOX[2] - 540, 70);
  // The moon keeps its own light.
  glow(m, '255,255,255', MOON[0], MOON[1], 46, 0.9);
  m.globalCompositeOperation = 'lighter';
  for (const [x, y] of BANK_LAMPS) {
    glow(m, '255,200,146', x, y + 40, 210, 0.5, 170);
    glow(m, '255,230,192', x, y + 8, 50, 0.95, 34);
    // Out over the open side a cone is straight-edged stripes down the clouds: only those inside the hall throw one.
    if (x < SKY_L) cone(m, '255,212,160', x, y + 6, 18, LAVA_Y, coneHalf(LAVA_Y - y - 6), 0.95);
  }
  // A pool on every floor a lamp reaches, where its cone meets the top.
  PL.slice(0, 6).forEach((pl) => {
    for (const [x, y] of BANK_LAMPS) {
      const d = pl.y - y;
      if (d < 30) continue;
      const half = coneHalf(d);
      const a0 = Math.max(pl.x, x - half);
      const a1 = Math.min(pl.x + pl.w, x + half);
      if (a1 > a0) glow(m, '255,220,174', (a0 + a1) / 2, pl.y - 2, (a1 - a0) / 2 + 24, 0.62 * Math.max(0.4, 1 - d / 460), 26);
    }
    // A little bounce off every top, so whoever stands there never goes black.
    glow(m, '140,130,118', pl.x + pl.w / 2, pl.y - 22, pl.w / 2 + 30, 0.6, 34);
  });
  for (const x of BED_LAMPS) glow(m, '220,186,146', x, GUARD_Y - 26, 160, 0.95, 64);
  // Shadows: each floor blocks every lamp over it, so under it a wedge falls away from that lamp, soft at its edges (three passes).
  m.globalCompositeOperation = 'source-over';
  PL.slice(0, 6).forEach((pl, i) => {
    const top = pl.y + THICK[i];
    for (const [x, y] of BANK_LAMPS) {
      const d = pl.y - y;
      if (d < 20) continue;
      const half = coneHalf(d);
      if (pl.x > x + half + 30 || pl.x + pl.w < x - half - 30) continue;
      const len = 160;
      const k0 = (pl.x - x) / (top - y);
      const k1 = (pl.x + pl.w - x) / (top - y);
      for (const [grow, al] of [[0, 0.22], [8, 0.12], [18, 0.07]]) {
        const fill = vgrad(m, top - 4, top + len, [[0, `rgba(8,8,11,${al})`], [1, 'rgba(8,8,11,0)']]);
        quad(m, [[pl.x - grow, top - 4], [pl.x + pl.w + grow, top - 4], [pl.x + pl.w + grow + k1 * len, top + len], [pl.x - grow + k0 * len, top + len]], fill);
      }
    }
  });
  a.fillStyle = '#000';
  a.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
  a.globalCompositeOperation = 'lighter';
  for (const [x, y] of BANK_LAMPS) {
    glow(a, '255,206,150', x, y + 6, 66, 0.34, 44);
    glow(a, '255,190,130', x, y + 140, 200, 0.05, 190);
  }
  // Warm haze hanging in the air of the hall, thickest round the lamps: the room reads as lit, not lamps in a void.
  glow(a, '255,196,140', 300, 150, 420, 0.04, 260);
  glow(a, '255,196,140', 560, 260, 360, 0.03, 220);
  for (const x of BED_LAMPS) glow(a, '255,200,140', x, GUARD_Y - 9, 28, 0.32, 21);
}

// ---------- Lights out (Dec 6, Adrian: William kills the lights and they never come back, Area 18 too) ----------
// 0 his lamps on, 1 off: the hall in deep night blue, still readable; the moon through the open side the one real light, cool on the
// floor tops nearest it; the exit's two bulkheads warm on the left. escape.js turns it off (flickering); startStop turns it back on for
// a replay of his fight; Area 18 sets 1. Numbers mine.
// Dec 7 (Adrian, "the moonlit hall", pitch A): with his lamps dead the moon lights the hall. It comes in through the open side in
// parallel rays falling down and left; the beam and the girts across the opening split it into bands, laid on the wall, the floors and
// whoever crosses them; the floors throw long shadows down-left through it. Never past the store room's wall (Area 18's separator).
// Slope, bands and strengths mine.
const MOON_X = 680;
const MOON_S = 0.55;
const MOON_BANDS = [[-250, -12], [30, 138], [150, 258], [272, 398]];
const MOON_END = LAVA_Y - 30;
const MOON_WALL = -540;
// Band k's corners, [top at the opening, bottom at the opening, bottom down at y, top down at y].
function moonBand([ya, yb], y = MOON_END, grow = 0) {
  return [[MOON_X, ya - grow], [MOON_X, yb + grow], [MOON_X - (y - yb - grow) / MOON_S, y], [MOON_X - (y - ya + grow) / MOON_S, y]];
}
function moonLight(c, col, a, reach) {
  c.save();
  c.beginPath();
  c.rect(MOON_WALL, -2000, 4000, 4000);
  c.clip();
  for (const band of MOON_BANDS) {
    for (const [grow, k] of [[22, 0.22], [12, 0.3], [5, 0.4], [0, 0.9]]) {
      c.fillStyle = hgrad(c, MOON_X, MOON_X - reach, [[0, `rgba(${col},${a * k})`], [0.45, `rgba(${col},${a * k * 0.55})`], [1, `rgba(${col},0)`]]);
      fillPts(c, c.fillStyle, moonBand(band, MOON_END, grow));
    }
  }
  c.restore();
}
let DARK = 0;
export const setBenchDark = (k) => (DARK = Math.max(0, Math.min(1, k)));
export const benchDark = () => DARK;
let LMD = null;
let LAD = null;
function bakeDark() {
  const w = Math.ceil(BOX[2] * LK);
  const h = Math.ceil(BOX[3] * LK);
  LMD = canvas(w, h);
  LAD = canvas(w, h);
  const m = LMD.getContext('2d');
  const a = LAD.getContext('2d');
  for (const c of [m, a]) {
    c.scale(LK, LK);
    c.translate(-BOX[0], -BOX[1]);
  }
  m.fillStyle = vgrad(m, BOX[1], BOX[1] + BOX[3], [[0, '#0c0f16'], [0.45, '#171c27'], [0.6, '#212734'], [0.74, '#262d3b'], [0.79, '#12151d'], [1, '#07080b']]);
  m.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
  // The night through the open side, reaching a little further in now nothing fights it.
  const night = '168,182,214';
  const low = LAVA_Y - 10;
  m.fillStyle = hgrad(m, 470, 770, [[0, `rgba(${night},0)`], [0.55, `rgba(${night},.55)`], [1, `rgba(${night},1)`]]);
  m.fillRect(470, BOX[1], BOX[0] + BOX[2] - 470, low - BOX[1]);
  m.fillStyle = vgrad(m, low - 70, low, [[0, 'rgba(10,11,15,0)'], [1, 'rgba(10,11,15,1)']]);
  m.fillRect(470, low - 70, BOX[0] + BOX[2] - 470, 70);
  glow(m, '255,255,255', MOON[0], MOON[1], 46, 0.9);
  m.globalCompositeOperation = 'lighter';
  moonLight(m, '96,112,150', 0.5, 1400);
  // Moonlight on every top, stronger the nearer the open side: the floors read as pale edges in the dark.
  PL.slice(0, 6).forEach((pl) => {
    const near = Math.max(0.25, Math.min(1, (pl.x + pl.w - 250) / 500));
    glow(m, '96,108,136', pl.x + pl.w / 2, pl.y - 18, pl.w / 2 + 26, 0.5 * near, 30);
  });
  // The exit's bulkheads: a warm pool each, the bench top under the shutter's.
  for (const [x, y] of EXIT_LAMPS) {
    glow(m, '255,196,136', x, y + 30, 150, 0.55, 110);
    glow(m, '255,226,186', x, y + 2, 34, 0.95, 20);
  }
  glow(m, '255,206,150', WORK_SHUTTER.x, BENCH.y - 4, 130, 0.5, 60);
  for (const [x, y, r] of FLOOR_POOLS) glow(m, '255,200,146', x, y, r, 0.45, r * 0.4);
  m.globalCompositeOperation = 'source-over';
  // Each floor's shadow out of the moon: long, down and left from its underside, soft at its edges.
  PL.slice(0, 6).forEach((pl, i) => {
    const top = pl.y + THICK[i];
    const len = 240;
    for (const [grow, al] of [[0, 0.34], [7, 0.16], [16, 0.08]]) {
      const fill = hgrad(m, pl.x + pl.w, pl.x - len, [[0, `rgba(6,7,10,${al})`], [1, 'rgba(6,7,10,0)']]);
      quad(m, [[pl.x - grow, pl.y + 2], [pl.x + pl.w + grow, pl.y + 2], [pl.x + pl.w + grow - len, top + len * MOON_S], [pl.x - grow - len, top + len * MOON_S]], fill);
    }
  });
  for (const fn of DARK_PAINTERS) {
    m.save();
    fn(m);
    m.restore();
  }
  m.globalCompositeOperation = 'lighter';
  a.fillStyle = '#000';
  a.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
  a.globalCompositeOperation = 'lighter';
  for (const [x, y] of EXIT_LAMPS) {
    glow(a, '255,200,140', x, y + 2, 40, 0.3, 26);
    glow(a, '255,190,130', x, y + 60, 150, 0.04, 120);
  }
  // The moon's bands in the air, faint, over everyone.
  moonLight(a, '150,170,214', 0.04, 850);
}
// Dust turning in the moon's bands (live, over everyone): each mote rides one band down and left, slow, fading as it goes in.
const MOTES = Array.from({ length: 46 }, (_, i) => {
  const r = seeded(4100 + i);
  return { b: MOON_BANDS[i % MOON_BANDS.length], u: r(), t: r() * 900, v: 4 + r() * 8, ph: r() * TAU };
});
function moonDust(g, now) {
  g.fillStyle = 'rgb(200,214,240)';
  for (const d of MOTES) {
    const t = (d.t + (now / 1000) * d.v) % 900;
    const x = MOON_X - t + Math.sin(now / 1700 + d.ph) * 6;
    if (x < MOON_WALL + 20) continue;
    const y = d.b[0] + (d.b[1] - d.b[0]) * d.u + t * MOON_S + Math.sin(now / 1300 + d.ph * 2) * 4;
    const a = DARK * (1 - t / 900) * (0.35 + 0.3 * Math.sin(now / 700 + d.ph));
    if (a <= 0.02) continue;
    g.globalAlpha = a;
    g.fillRect(x, y, 1.4, 1.4);
  }
  g.globalAlpha = 1;
}
// Mid-flicker the two maps are mixed in a small buffer the size of the view's piece of them.
let MIXB = null;
function lightMix(lit, dark, sx, sy, sw, sh) {
  const w = Math.ceil(sw) + 2;
  const h = Math.ceil(sh) + 2;
  if (!MIXB || MIXB.width < w || MIXB.height < h) MIXB = canvas(Math.max(w, MIXB?.width ?? 0), Math.max(h, MIXB?.height ?? 0));
  const b = MIXB.getContext('2d');
  b.globalAlpha = 1;
  b.globalCompositeOperation = 'copy';
  b.drawImage(lit, sx, sy, sw, sh, 0, 0, sw, sh);
  b.globalCompositeOperation = 'source-over';
  b.globalAlpha = DARK;
  b.drawImage(dark, sx, sy, sw, sh, 0, 0, sw, sh);
  b.globalAlpha = 1;
  return MIXB;
}
// Lights out: the bulbs baked lit drawn as dead glass, over the hall's bake and under everyone (client.js, storeroom.js drawWorks).
export function drawDeadBulbs(g) {
  if (DARK <= 0) return;
  g.globalAlpha = DARK;
  for (const [x, y] of BANK_LAMPS) {
    glow(g, '14,15,18', x, y + 8, 26, 0.9, 10);
    ell(g, '#4a4840', x, y + 7, 6, 3.4);
  }
  for (const x of BED_LAMPS) {
    glow(g, '14,15,18', x, GUARD_Y - 9, 12, 0.9, 5);
    ell(g, '#3a3832', x, GUARD_Y - 9, 3.4, 3);
  }
  g.globalAlpha = 1;
}
// Over everything in the fight (client.js), in world units: `eye` is what the camera shows.
export function drawWorkbenchOver(g, eye, now, lens = true) {
  if (!LM) bakeLight();
  if (DARK > 0 && !LMD) bakeDark();
  const sx = (eye.l - BOX[0]) * LK;
  const sy = (eye.t - BOX[1]) * LK;
  const sw = eye.w * LK;
  const sh = eye.h * LK;
  // Lights out: the bulbs baked lit are dead glass now (out under the night their glow would still show).
  // In the world, under the fighters (drawDeadBulbs), not here: here they covered anyone under a lamp (Dec 7).
  g.globalCompositeOperation = 'multiply';
  if (DARK <= 0) g.drawImage(LM, sx, sy, sw, sh, eye.l, eye.t, eye.w, eye.h);
  else if (DARK >= 1) g.drawImage(LMD, sx, sy, sw, sh, eye.l, eye.t, eye.w, eye.h);
  else g.drawImage(lightMix(LM, LMD, sx, sy, sw, sh), 0, 0, sw, sh, eye.l, eye.t, eye.w, eye.h);
  g.globalCompositeOperation = 'lighter';
  if (DARK < 1) {
    g.globalAlpha = 1 - DARK;
    g.drawImage(LA, sx, sy, sw, sh, eye.l, eye.t, eye.w, eye.h);
  }
  if (DARK > 0) {
    g.globalAlpha = DARK;
    g.drawImage(LAD, sx, sy, sw, sh, eye.l, eye.t, eye.w, eye.h);
  }
  g.globalAlpha = 1;
  // The orange flicker at the hangar smoke's foot, behind the ridge.
  glow(g, '255,130,50', SMOKE[0], SMOKE[1] + 3, 17, 0.2 + 0.12 * Math.sin(now / 170) * Math.sin(now / 530), 9);
  g.globalCompositeOperation = 'source-over';
  if (DARK > 0) moonDust(g, now);
  // His lamps' beams, dust turning in them.
  if (DARK < 1) for (const [x, y] of BANK_LAMPS) if (x < SKY_L) lampBeam(g, x, y + 6, LAVA_Y - y - 6, 0.11 * (1 - DARK), now, 0, 1.1);
  // The lens (Dec 7, Adrian: Area 18's grain on Area 17 too, one look): his fight, "Lights Out" and Area 18 all under the store room's.
  if (lens) benchLens(g, eye, now);
}
export function benchLens(g, eye, now) {
  drawVignette(g, eye, 0.75);
  drawGrain(g, eye, now, 0.06);
}

// Area 18's store bay (storeroom.js, Dec 7) is the same hall's left end, painted with these.
export { VX, P, WZ, RUN_Y, RUN_Z, FH, PROP_Z, ST, BRS, OAK, CI, SAND, PLATE, LIT, tex, layY, endFace, crest, rivets, oakBody, oakTop, oakFront, steelTop, steelFront, sandTop, floor, foot, toolbox, coil, gear, oilCan, tin, plateWall, hColumn, pipeRun, cableRun, quad };
