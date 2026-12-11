// Mech William's long bay, alive (Dec 9, Adrian: "the map getting manipulated: when he jumps some particles fall and lamps kinda sway,
// or other more stuff that makes the map help"; the War Room's light and shadows). The hall's live parts, apart from its baked pieces
// (longbay.js): the work lamps on their cords (swinging), their beams, halos and the sheen they lay on the floor; two crane hooks on the
// runway; the bow in every chain that hangs a piece; grit and paint flakes shaken off the roof trusses; sparks off a lamp; embers and heat
// rising out of the holes from the metal. One call (`hallShock`) shakes it all from a point, as hard as the blow; mech.js calls it on his
// steps, landings, slams, the Charge's crash, shells, rockets, the gas, Two's shot and a stage break. Everything here is mine, unseen.
import { TAU, glow } from './paint.js';
import { MAPS } from './sim.js';
import { LAVA_Y } from './art.js';
import { lampBeam } from './hotel.js';
import { drawGrain, drawVignette } from './filmfx.js';

const PL = MAPS[MAPS.findIndex((m) => m.name === 'The Mech Bay')].platforms;
const FLOOR_Y = PL[0].y;
const BIGS = PL.filter((p) => p.big).sort((a, b) => a.x - b.x);
// The holes between the bay floor's pieces: [x0, x1].
export const HOLES = BIGS.slice(1).map((p, i) => [BIGS[i].x + BIGS[i].w, p.x]);

// ---------- The lamps ----------
// Where each shade hangs at rest (x, the shade's rim y); their cords come down from the roof's purlins at PIVOT_Y.
export const LAMPS = [[200, 118], [560, 100], [900, 112], [1250, 104], [1560, 116]];
export const PIVOT_Y = -70;
// A pendulum each: angle a (0 straight down, + swung right), its speed w. Period about 2.4 s, slow to settle.
const W0 = TAU / 2.4;
const ZETA = 0.07;
const lamps = LAMPS.map(([x, y], i) => ({ x, y, L: y - PIVOT_Y, a: 0, w: 0, fl: 0, bz: 0, seed: i * 7.31 }));
// Where lamp i's rim is now, and its tilt (the beam turns with it).
export function lampAt(i) {
  const l = lamps[i];
  return [l.x + Math.sin(l.a) * l.L, PIVOT_Y + Math.cos(l.a) * l.L, l.a];
}
export const lampCount = LAMPS.length;
// How bright lamp i burns now (0-1): a hard blow knocks it into a stutter; now and then one buzzes on its own.
// Stage 3 (Dec 9): the lamps on emergency red; on each klaxon beat a short dip runs down the bay lamp to lamp (subtle: never off).
let RED = false;
let BEAT = -1e9;
export const setHallRed = (on) => (RED = on);
export const hallBeat = (now) => (BEAT = now);
const LIT = { bulb: '#ffd99a', core: '#fff6e2', halo: '255,214,160', hot: '255,236,200', beam: '255,206,150', dust: '255,232,190', sheen: '255,224,176' };
const EMERGENCY = { bulb: '#ff8068', core: '#ffd2c6', halo: '255,90,70', hot: '255,170,150', beam: '255,96,76', dust: '255,190,176', sheen: '255,138,118' };
function redDip(i, now) {
  if (!RED) return 1;
  const t = now - BEAT - i * 110;
  return t >= 0 && t < 150 ? 0.62 : 1;
}
export function lampOn(i, now) {
  const l = lamps[i];
  const dip = redDip(i, now);
  if (dip < 1) return dip;
  if (now < l.fl) return Math.floor(now / 55 + l.seed) % 3 === 0 ? 0.15 : 0.7 + 0.3 * Math.sin(now / 17 + l.seed);
  if (now < l.bz) return 0.82 + 0.18 * Math.sin(now / 9 + l.seed);
  return 1;
}

// ---------- Two crane hooks hung from the runway, over two holes (in front of the wall, behind every piece) ----------
export const HOOK_TOP = 14;
const hooks = [
  { x: 520, L: 292, a: 0, w: 0 },
  { x: 1226, L: 262, a: 0, w: 0 },
];
export const hookCount = hooks.length;
export const hookAt = (i) => hooks[i];
// The chains that hang a piece: their middle bows out on a blow and swings back (the piece itself never moves). By piece index.
const bows = new Map();
export const chainBow = (i) => bows.get(i)?.d ?? 0;

// ---------- Grit, flakes, puffs, sparks and embers ----------
// k: 0 a speck of grit, 1 a flake of paint or rust (flutters), 2 a puff of dust (grows and fades), 3 a spark (lit), 4 an ember (lit, rises).
let bits = [];
const CAP = 260;
const add = (b) => {
  if (bits.length >= CAP) bits.shift();
  bits.push(b);
};
const rand = (lo, hi) => lo + Math.random() * (hi - lo);
// What a falling bit lands on at x below y: the nearest top, or the metal.
function floorUnder(x, y) {
  let best = LAVA_Y + 8;
  for (const p of PL) if (p.y >= y - 1 && p.y < best && x > p.x && x < p.x + p.w) best = p.y;
  return best;
}
// The roof's trusses: where grit comes off (wall plane, a little behind the play line, drawn without depth: it's dust).
const ROOF_Y = -78;

// A blow at (x, y), p about 0.2 (his step) to 1.3 (a stage break): lamps and hooks kicked away from it, chains bowed, grit shaken off
// the roof over it (wider and more the harder), sparks off the nearest lamp on a heavy one, embers up a hole if it's near.
let last = { at: 0 };
export function hallShock(x, y, p, now = performance.now()) {
  if (!(p > 0)) return;
  for (const l of lamps) {
    const d = Math.abs(l.x - x);
    const k = p / (1 + d / 380);
    l.w += (Math.sign(l.x - x) || (Math.random() < 0.5 ? -1 : 1)) * 0.55 * k * (0.75 + Math.random() * 0.5);
    if (p >= 0.85 && d < 260) l.fl = Math.max(l.fl, now + 260 + p * 300);
  }
  for (const h of hooks) {
    const d = Math.abs(h.x - x);
    h.w += (Math.sign(h.x - x) || 1) * 0.32 * (p / (1 + d / 420)) * (0.8 + Math.random() * 0.4);
  }
  PL.forEach((pl, i) => {
    if (pl.k !== 'foot' && pl.k !== 'boiler' && !(pl.k === 'plank' && !BIGS.some((b) => pl.x + 10 > b.x && pl.x + 10 < b.x + b.w))) return;
    const d = Math.abs(pl.x + pl.w / 2 - x);
    const o = bows.get(i) ?? { d: 0, v: 0 };
    o.v += (Math.sign(pl.x - x) || 1) * 70 * (p / (1 + d / 300));
    bows.set(i, o);
  });
  // Grit off the trusses: a few on a step, a shower on a slam.
  const n = Math.round(p * p * 26 + (Math.random() < p ? 2 : 0));
  const spread = 120 + p * 260;
  for (let k = 0; k < n; k++) {
    const gx = x + rand(-spread, spread);
    add({ k: Math.random() < 0.22 ? 1 : 0, x: gx, y: ROOF_Y + rand(-20, 40), vx: rand(-6, 6), vy: rand(0, 40), t: 0, life: 6, s: rand(0.8, 1.7), ph: rand(0, TAU), stop: floorUnder(gx, 0) });
  }
  if (p >= 0.55) for (let k = 0; k < Math.round(p * 4); k++) add({ k: 2, x: x + rand(-spread * 0.8, spread * 0.8), y: ROOF_Y + rand(0, 30), vx: rand(-4, 4), vy: rand(6, 16), t: 0, life: 2.6, s: rand(10, 18), ph: 0 });
  // Sparks from the nearest lamp's shade on a heavy blow.
  if (p >= 0.85) {
    let best = 0;
    lamps.forEach((l, i) => (Math.abs(l.x - x) < Math.abs(lamps[best].x - x) ? (best = i) : 0));
    if (Math.abs(lamps[best].x - x) < 420) {
      const [lx, ly] = lampAt(best);
      for (let k = 0; k < 10 + p * 8; k++) add({ k: 3, x: lx + rand(-6, 6), y: ly + 2, vx: rand(-60, 60), vy: rand(-40, 30), t: 0, life: rand(0.5, 1.1), s: rand(0.9, 1.6), ph: 0, stop: floorUnder(lx, ly) });
    }
  }
  // Up a hole near the blow: a gout of embers off the metal.
  if (p >= 0.6) for (const [h0, h1] of HOLES) {
    if (x < h0 - 160 || x > h1 + 160) continue;
    for (let k = 0; k < 8 + p * 10; k++) add({ k: 4, x: rand(h0 + 8, h1 - 8), y: LAVA_Y - 4, vx: rand(-14, 14), vy: rand(-170, -80), t: 0, life: rand(1.2, 2.2), s: rand(0.9, 1.8), ph: rand(0, TAU) });
  }
  last = { at: now, x, p };
}

export function resetHall() {
  RED = false;
  BEAT = -1e9;
  for (const l of lamps) Object.assign(l, { a: 0, w: 0, fl: 0, bz: 0 });
  for (const h of hooks) Object.assign(h, { a: 0, w: 0 });
  bows.clear();
  bits = [];
  clock = 0;
}

// ---------- Every frame: the swings and the bits move ----------
let clock = 0;
let nextSpeck = 0;
let nextBuzz = 4000;
export function stepHall(now, eye) {
  const dt = clock ? Math.min(0.05, (now - clock) / 1000) : 0;
  clock = now;
  if (!dt) return;
  for (const o of [...lamps, ...hooks]) {
    o.w += (-W0 * W0 * Math.sin(o.a) - 2 * ZETA * W0 * o.w) * dt;
    o.a = Math.max(-0.5, Math.min(0.5, o.a + o.w * dt));
  }
  for (const [i, o] of bows) {
    o.v += (-38 * o.d - 2.4 * o.v) * dt;
    o.d += o.v * dt;
    if (Math.abs(o.d) < 0.05 && Math.abs(o.v) < 0.5) bows.delete(i);
  }
  // A quiet hall still moves: a speck now and then, a lamp's buzz, the metal's embers drifting up the holes.
  if (now > nextSpeck && eye) {
    nextSpeck = now + rand(260, 700);
    const gx = eye.l + Math.random() * eye.w;
    add({ k: Math.random() < 0.15 ? 1 : 0, x: gx, y: ROOF_Y + rand(-10, 30), vx: rand(-3, 3), vy: rand(0, 20), t: 0, life: 6, s: rand(0.7, 1.3), ph: rand(0, TAU), stop: floorUnder(gx, 0) });
  }
  if (now > nextBuzz) {
    nextBuzz = now + rand(5000, 11000);
    lamps[Math.floor(Math.random() * lamps.length)].bz = now + rand(500, 1400);
  }
  for (const [h0, h1] of HOLES) if (Math.random() < dt * 2.2) add({ k: 4, x: rand(h0 + 10, h1 - 10), y: LAVA_Y - 2, vx: rand(-6, 6), vy: rand(-60, -30), t: 0, life: rand(1.6, 2.8), s: rand(0.7, 1.4), ph: rand(0, TAU) });
  const keep = [];
  for (const b of bits) {
    b.t += dt;
    if (b.t > b.life) continue;
    if (b.k === 0) {
      b.vy = Math.min(150, b.vy + 260 * dt);
      b.x += (b.vx + Math.sin(b.t * 3 + b.ph) * 4) * dt;
    } else if (b.k === 1) {
      b.vy = Math.min(42, b.vy + 90 * dt);
      b.x += (b.vx + Math.sin(b.t * 4.2 + b.ph) * 22) * dt;
    } else if (b.k === 2) {
      b.s += 10 * dt;
      b.vy *= 1 - dt;
      b.x += b.vx * dt;
    } else if (b.k === 3) {
      b.vy += 420 * dt;
      b.x += b.vx * dt;
    } else {
      b.vy *= 1 - 0.5 * dt;
      b.x += (b.vx + Math.sin(b.t * 2.6 + b.ph) * 10) * dt;
      if (b.y < FLOOR_Y - 140) continue;
    }
    b.y += b.vy * dt;
    if (b.stop != null && b.y >= b.stop) {
      if (b.k === 3 && !b.bounced) {
        b.bounced = true;
        b.vy *= -0.3;
        b.vx *= 0.5;
        b.y = b.stop - 0.5;
      } else continue;
    }
    keep.push(b);
  }
  bits = keep;
}

// ---------- Drawing ----------
// The lamps' bodies (behind everyone, lit by the hall's map): the cord, its grip, the enamel shade, its rim. Called on the play plane.
export function drawLampBodies(g, eye) {
  for (let i = 0; i < lamps.length; i++) {
    const l = lamps[i];
    if (l.x < eye.l - 120 || l.x > eye.l + eye.w + 120) continue;
    g.save();
    g.translate(l.x, PIVOT_Y);
    g.rotate(-l.a);
    const L = l.L;
    g.fillStyle = '#0c0c0e';
    g.fillRect(-0.8, 0, 1.6, L - 12);
    g.fillStyle = '#6a5228';
    g.fillRect(-2.2, L - 15, 4.4, 5);
    // The shade: a shallow enamel dome, dark outside, its top lit, a rolled rim.
    g.fillStyle = '#1b1c20';
    g.beginPath();
    g.moveTo(-15, L + 1);
    g.quadraticCurveTo(-13, L - 9, -4.5, L - 10.5);
    g.lineTo(4.5, L - 10.5);
    g.quadraticCurveTo(13, L - 9, 15, L + 1);
    g.closePath();
    g.fill();
    g.fillStyle = '#3c3f46';
    g.beginPath();
    g.moveTo(-12, L - 3);
    g.quadraticCurveTo(-10.5, L - 9, -4.5, L - 10);
    g.lineTo(2, L - 10);
    g.quadraticCurveTo(-6, L - 8, -8.5, L - 2.5);
    g.closePath();
    g.fill();
    g.fillStyle = '#4a4d54';
    g.fillRect(-15.5, L, 31, 2);
    g.fillStyle = 'rgba(255,240,214,.3)';
    g.fillRect(-15.5, L, 31, 0.7);
    g.restore();
  }
}
// The lit things, over the hall's light (client.js after longbay.js's map): each bulb and the glowing inside of its rim, its halo, its
// beam with dust (hotel.js lampBeam) turned with the swing, the sheen it lays where the beam meets a top; the heat up every hole; sparks
// and embers. lv: the hall's lamps (a stage break puts them all out for a beat).
export function drawHallGlow(g, eye, now, lv) {
  g.globalCompositeOperation = 'lighter';
  // Heat up each hole from the metal: a soft column breathing slowly.
  HOLES.forEach(([h0, h1], i) => {
    if (h1 < eye.l - 60 || h0 > eye.l + eye.w + 60) return;
    const br = 0.24 + 0.06 * Math.sin(now / 900 + i * 2.1) + 0.04 * Math.sin(now / 310 + i);
    glow(g, '255,120,40', (h0 + h1) / 2, LAVA_Y - 30, (h1 - h0) * 0.75, br, 90);
    glow(g, '255,170,80', (h0 + h1) / 2, LAVA_Y - 6, (h1 - h0) * 0.55, br * 0.9, 26);
  });
  for (let i = 0; i < lamps.length; i++) {
    const l = lamps[i];
    if (l.x < eye.l - 260 || l.x > eye.l + eye.w + 260) continue;
    const on = lampOn(i, now) * lv;
    if (on < 0.03) continue;
    const [bx, by, a] = lampAt(i);
    const C = RED ? EMERGENCY : LIT;
    g.globalCompositeOperation = 'source-over';
    lampBeam(g, bx, by + 1, FLOOR_Y + 30 - by, (RED ? 0.1 : 0.12) * on, now, -a, 1.1, C.beam, C.dust);
    g.globalCompositeOperation = 'lighter';
    glow(g, C.halo, bx, by + 3, 46, 0.42 * on, 30);
    glow(g, C.hot, bx, by + 2, 16, 0.85 * on, 8);
    // Where the beam's axis meets a top: a warm sheen that slides with the swing.
    const fx = bx + Math.tan(a) * (FLOOR_Y - by);
    const ty = floorUnder(fx, by + 40);
    if (ty < LAVA_Y) glow(g, C.sheen, fx, ty - 1, 70, 0.1 * on, 7);
    // The bulb and the rim's lit inside.
    g.save();
    g.translate(bx, by);
    g.rotate(-a);
    g.globalAlpha = on;
    g.fillStyle = C.bulb;
    g.fillRect(-14.5, 1.6, 29, 1.2);
    g.fillStyle = C.core;
    g.beginPath();
    g.ellipse(0, 4, 3.4, 3, 0, 0, TAU);
    g.fill();
    g.restore();
  }
  g.globalAlpha = 1;
  // Sparks and embers burn on their own.
  for (const b of bits) {
    if (b.k < 3) continue;
    const u = b.t / b.life;
    if (b.k === 3) {
      g.globalAlpha = 1 - u;
      g.fillStyle = u < 0.4 ? '#fff4d8' : '#ffb24a';
      g.fillRect(b.x - b.s / 2, b.y - b.s / 2, b.s, b.s + Math.min(4, Math.abs(b.vy) / 60));
    } else {
      g.globalAlpha = Math.sin(Math.PI * Math.min(1, u * 1.4)) * 0.9;
      g.fillStyle = u < 0.5 ? '#ffd27a' : '#ff8a30';
      g.fillRect(b.x - b.s / 2, b.y - b.s / 2, b.s, b.s);
    }
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}
// The grit, flakes and puffs (under the hall's light, so they're lit where the lamps are and lost in the dark between).
export function drawHallAir(g, eye) {
  for (const b of bits) {
    if (b.k > 2 || b.x < eye.l - 20 || b.x > eye.l + eye.w + 20) continue;
    const fade = Math.min(1, (b.life - b.t) * 2, b.t * 6);
    if (b.k === 2) {
      glow(g, '150,136,116', b.x, b.y, b.s, 0.22 * (1 - b.t / b.life), b.s * 0.8);
      continue;
    }
    g.globalAlpha = fade * (b.k ? 0.9 : 0.75);
    g.fillStyle = b.k ? '#8a6a48' : '#b4aa98';
    if (b.k) {
      // A flake turns as it flutters: wide, then edge on.
      const w = b.s * 2.2 * Math.abs(Math.cos(b.t * 5 + b.ph)) + 0.5;
      g.fillRect(b.x - w / 2, b.y, w, b.s * 1.1);
    } else g.fillRect(b.x, b.y, b.s, b.s * 1.4);
  }
  g.globalAlpha = 1;
}
// The lens over the fight, Area 17's (Dec 9): one look from his Workbench to his bay.
export function drawHallLens(g, eye, now) {
  drawVignette(g, eye, 0.7);
  drawGrain(g, eye, now, 0.05);
}
