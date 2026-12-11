// Mech William's explosions in the long bay (Dec 9, Adrian: "after they exploded, it should be epic, real graphics triple a game"; his
// picks: the blast lights the room, scorch that stays). The shells, rockets, barrels, a shot shell and the lens's backfire all go off
// through `blast`. Two layers, because the hall's light map is multiplied over everything (longbay.js drawBayOver):
//  - under the light (mech.js drawMechBack, behind the fighters): the scorch on the floor's top face, the dust skirt thrown along it, the
//    cooled smoke rising, torn plate chunks. The lamps light them where they hang, the blast's own light lights them while it burns.
//  - over the light (mech.js drawMechGlow): what burns: the flash, the fireball (flat painted puffs, hottest last), the air's shock arc,
//    shrapnel and sparks, the embers, the scorch's glowing rim and its smouldering licks, and the light itself flooding the hall.
// Its light also joins the lamps for his shadow on the wall (longbay.js lampSpots). Everything here (looks, numbers, timings) is mine.
import { glow } from './paint.js';
import { MAPS } from './sim.js';
import { DZ, FOC, VY } from './depth.js';

const PL = MAPS[MAPS.findIndex((m) => m.name === 'The Mech Bay')].platforms;
const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const ease = (t, k) => 1 - Math.exp(-t / k);

// The fire's flat bands, hottest first (Areas 1-4's flat painted style: hard steps, no ramps).
const HEAT = [
  [0.86, '#fffbea', '#ffffff'],
  [0.7, '#ffe79a', '#fff6d0'],
  [0.54, '#ffbe45', '#ffe08a'],
  [0.38, '#f47a22', '#ffa847'],
  [0.24, '#b8421a', '#e0642a'],
  [0.12, '#5c2418', '#86361c'],
  [0, '#2c1a16', '#43271e'],
];
const DUST = ['92,84,74', '120,110,96', '70,64,56'];
const SCORCH_LIFE = 8000;
// The blast's light: a falloff with no rim (paint.js glow's linear fade left a visible disc edge this bright). One sprite per colour.
const softs = new Map();
function soft(g, rgb, x, y, r, a, ry = r) {
  if (a <= 0.004) return;
  let c = softs.get(rgb);
  if (!c) {
    c = document.createElement('canvas');
    c.width = c.height = 128;
    const t = c.getContext('2d');
    const gr = t.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let k = 0; k <= 10; k++) gr.addColorStop(k / 10, `rgba(${rgb},${(Math.exp(-4.2 * (k / 10) ** 2) * (1 - k / 10) ** 0.5).toFixed(3)})`);
    t.fillStyle = gr;
    t.fillRect(0, 0, 128, 128);
    softs.set(rgb, c);
  }
  const was = g.globalAlpha;
  g.globalAlpha = was * Math.min(1, a);
  g.drawImage(c, x - r, y - ry, r * 2, ry * 2);
  g.globalAlpha = was;
}

let blasts = [];
let scorches = [];

// The top a blast sits on: a floor whose top is at or just under y with x over it (null: in the air or over a hole).
export function topAt(x, y) {
  let best = null;
  for (const p of PL) if (x >= p.x && x <= p.x + p.w && p.y >= y - 6 && p.y <= y + 34 && (!best || p.y < best.y)) best = p;
  return best;
}
// Lays a drawing on a top face at (x, y): local u along the floor, v the depth (-DZ the front edge, DZ the back, + up the screen).
// Linearised from depth.js's projection (z is only 16 deep), so it agrees with the baked tops to a fraction of a pixel.
export function onTop(g, vx, x, y, fn) {
  g.save();
  g.transform(1, 0, -(x - vx) / FOC, -(y - VY) / FOC, x, y);
  fn(g);
  g.restore();
}
// Clips the current top-face drawing to the floors at height y (so a mark on an edge doesn't hang over a hole). Local to x.
export function clipTops(g, x, y, half) {
  g.beginPath();
  let any = false;
  for (const p of PL) {
    if (Math.abs(p.y - y) > 1 || p.x > x + half || p.x + p.w < x - half) continue;
    g.rect(p.x - x, -DZ, p.w, DZ * 2);
    any = true;
  }
  if (any) g.clip();
  return any;
}

// ---------- A blast ----------
// x, y: where it goes off (a floor's top for shells and rockets); r its reach (sim.js); kind sizes it: 'shell', 'rocket', 'barrel',
// 'pop' (a shell shot in the air), 'backfire' (the lens in his face).
export function blast(x, y, r, kind = 'shell', now = performance.now()) {
  const top = topAt(x, y);
  const ground = !!top && kind !== 'pop';
  const gy = ground ? top.y : y;
  const big = kind === 'barrel' ? 1.35 : kind === 'rocket' ? 1.1 : kind === 'pop' ? 0.7 : kind === 'backfire' ? 0.8 : 1;
  const R = r * 0.62 * big;
  const cy = ground ? gy - R * 0.32 : y;
  const n = Math.round(20 * big + 4);
  const puffs = Array.from({ length: n }, (_, i) => {
    // On the ground the fire goes up and out (a dome), with a few low ones hugging the floor; in the air, every way. The further out a
    // puff goes, the sooner it cools (a white core inside red and soot, never one even orange).
    const low = ground && i < 4;
    const a = !ground ? rand(0, TAU) : low ? (i % 2 ? rand(-0.2, -0.05) : Math.PI + rand(0.05, 0.2)) : rand(-Math.PI + 0.2, -0.2);
    const df = low ? rand(0.9, 1.4) : Math.pow(Math.random(), 0.8) * 0.95;
    return {
      a,
      d: R * df,
      r0: R * rand(0.1, 0.18),
      r1: R * (low ? rand(0.2, 0.3) : rand(0.24, 0.46) * (1.15 - df * 0.4)),
      life: (low ? rand(0.18, 0.28) : rand(0.3, 0.42) + 0.5 * (1 - Math.min(1, df))) * (0.85 + big * 0.2),
      rise: low ? rand(4, 14) : (rand(18, 40) + 60 * (1 - Math.min(1, df))) * big,
      ox: rand(-0.35, 0.35),
      oy: rand(-0.45, -0.25),
    };
  });
  // The soot hull: dark masses billowing round the fire from the start, then rising (under the light).
  const soot = Array.from({ length: Math.round(9 * big) }, () => {
    const a = ground ? rand(-Math.PI + 0.1, -0.1) : rand(0, TAU);
    return { a, d: R * rand(0.55, 1.15), r: R * rand(0.38, 0.7), at: rand(0.04, 0.16), rise: rand(14, 34), life: rand(2.2, 3.4), c: Math.random() < 0.5 ? 0 : 1 };
  });
  // The hottest burn longest, so they're drawn last (on top) as the rest cool round them.
  puffs.sort((p, q) => p.life - q.life);
  const shards = Array.from({ length: Math.round(9 * big) }, () => ({ vx: rand(-340, 340), vy: rand(-460, -120) * (ground ? 1 : rand(-0.6, 1)), life: rand(0.6, 1.25), hot: rand(0.35, 0.6) }));
  const sparks = Array.from({ length: Math.round(20 * big) }, () => {
    const a = ground ? rand(-Math.PI + 0.1, -0.1) : rand(0, TAU);
    const v = rand(260, 620);
    return { vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.18, 0.42) };
  });
  const embers = Array.from({ length: Math.round(12 * big) }, () => ({ x: rand(-R, R), y: rand(-R * 0.8, 0), vx: rand(-18, 18), vy: rand(-70, -26), life: rand(1.2, 2.4), ph: rand(0, TAU), s: rand(1, 2) }));
  const chunks = ground
    ? Array.from({ length: kind === 'barrel' ? 7 : 4 }, () => ({ vx: rand(-200, 200), vy: rand(-380, -180), a: rand(0, TAU), va: rand(-9, 9), s: rand(3, 6), life: rand(1.1, 1.7) }))
    : [];
  const dust = ground ? Array.from({ length: 12 }, (_, i) => ({ side: i % 2 ? 1 : -1, k: rand(0.45, 1.15), s: rand(5, 11), lift: rand(2, 9), c: i % 3 })) : [];
  blasts.push({ x, y: cy, gy, ground, R, big, at: now, puffs, soot, shards, sparks, embers, chunks, dust, top });
  if (blasts.length > 10) blasts.shift();
  // The scorch it leaves on a floor that stays (not on boards that break).
  if (ground && !top.brk) {
    scorches.push({ x, y: gy, r: R * 1.05, at: now, seed: Math.random() * 1000, top, licks: Array.from({ length: 2 + Math.round(big * 2) }, () => ({ u: rand(-0.75, 0.75), v: rand(-0.6, 0.6), h: rand(3, 8), ph: rand(0, TAU), f: rand(0.7, 1.4), life: rand(2400, 5200) })) });
    if (scorches.length > 22) scorches.shift();
  }
}
export function resetBlasts() {
  blasts = [];
  scorches = [];
}
const ageOf = (b, now) => (now - b.at) / 1000;
// How bright each blast's light is now (0-1+): a hard flash, then the fire's glow, flickering.
function lightOf(b, t) {
  if (t < 0) return 0;
  return (1.15 * Math.exp(-t / 0.16) + 0.4 * Math.exp(-t / 0.8)) * (0.9 + 0.1 * Math.sin(t * 61)) * b.big;
}
// The blasts as lights for his wall shadow (longbay.js lampSpots): [x, y, strength].
export function blastLights(now = performance.now()) {
  const out = [];
  for (const b of blasts) {
    const L = lightOf(b, ageOf(b, now));
    if (L > 0.05) out.push([b.x, b.y, Math.min(1.5, L)]);
  }
  return out;
}

// Where a puff is, how big and how hot at age t.
function puffAt(b, p, t) {
  const e = ease(t, 0.085);
  const x = b.x + Math.cos(p.a) * p.d * e;
  let y = b.y + Math.sin(p.a) * p.d * e * 0.85 - p.rise * t - 14 * t * t;
  if (b.ground) y = Math.min(y, b.gy - p.r0);
  const r = p.r0 + (p.r1 - p.r0) * ease(t, 0.13) + t * 9;
  return [x, y, r, 1 - t / p.life];
}
// A ballistic bit from the blast's middle at age t, bounced once off the floor it went off on.
function flyAt(b, o, t) {
  const g = 900;
  let x = b.x + o.vx * t;
  let y = b.y + o.vy * t + 0.5 * g * t * t;
  if (b.ground && y > b.gy - 1) {
    // Find when it reached the floor and bounce from there, low and slow.
    const A = 0.5 * g;
    const B = o.vy;
    const C = b.y - (b.gy - 1);
    const t0 = (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A);
    const vy1 = -(o.vy + g * t0) * 0.3;
    const dt = t - t0;
    x = b.x + o.vx * t0 + o.vx * 0.5 * dt;
    y = Math.min(b.gy - 1, b.gy - 1 + vy1 * dt + 0.5 * g * dt * dt);
  }
  return [x, y];
}

// ---------- Under the light: scorch, dust, smoke, chunks ----------
export function drawBlastUnder(g, now, vx) {
  for (const s of scorches) {
    onTop(g, vx, s.x, s.y, (c) => {
      if (!clipTops(c, s.x, s.y, s.r * 1.4)) return;
      // A blackened patch of a few overlapping lobes, darkest in the middle, soot rays out along the plate.
      for (let k = 0; k < 4; k++) {
        const h = Math.sin(s.seed + k * 12.9898) * 43758.5453;
        const f = h - Math.floor(h);
        c.fillStyle = `rgba(14,10,8,${0.32 + k * 0.08})`;
        c.beginPath();
        c.ellipse((f - 0.5) * s.r * 0.5, (f - 0.5) * DZ * 0.4, s.r * (1 - k * 0.2), DZ * (1.05 - k * 0.2), 0, 0, TAU);
        c.fill();
      }
      c.strokeStyle = 'rgba(14,10,8,.45)';
      c.lineWidth = 1.4;
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * TAU + s.seed;
        const L = s.r * (1.05 + 0.3 * Math.abs(Math.sin(s.seed * 3 + k)));
        c.beginPath();
        c.moveTo(Math.cos(a) * s.r * 0.5, Math.sin(a) * DZ * 0.5);
        c.lineTo(Math.cos(a) * L, Math.sin(a) * DZ * 1.05);
        c.stroke();
      }
    });
  }
  const keep = [];
  for (const b of blasts) {
    const t = ageOf(b, now);
    if (t > 4) continue;
    keep.push(b);
    // The dust skirt: thrown out both ways along the top, low, settling.
    for (const d of b.dust) {
      if (t > 1.6) break;
      const x = b.x + d.side * (b.R * 0.3 + b.R * 1.9 * d.k * ease(t, 0.22));
      const r = d.s * (1.2 + t * 2.2);
      glow(g, DUST[d.c], x, b.gy - d.lift * 0.5 - r * 0.3 - t * 5, r * 1.4, 0.7 * (1 - t / 1.6), r * 0.75);
    }
    // Smoke: the soot hull billowing round the fire, then every cooled puff, rising and spreading; soft masses (glow sprites), a lighter
    // lobe on top where the lamps catch it.
    for (const o of b.soot) {
      const age = t - o.at;
      if (age < 0 || age > o.life) continue;
      const e = ease(age, 0.35);
      const x = b.x + Math.cos(o.a) * o.d * (0.6 + 0.6 * e);
      const y = Math.min(b.gy - o.r * 0.4, b.y + Math.sin(o.a) * o.d * 0.7 * (0.6 + 0.6 * e)) - o.rise * age - 6 * age * age;
      const r = o.r * (0.55 + 0.6 * e + 0.25 * age);
      const a = Math.min(1, age * 8) * (1 - age / o.life);
      glow(g, o.c ? '38,32,30' : '26,22,21', x, y, r * 1.25, 0.95 * a);
      glow(g, '70,62,56', x - r * 0.15, y - r * 0.3, r * 0.7, 0.45 * a);
    }
    for (const p of b.puffs) {
      const [x, y, r, h] = puffAt(b, p, t);
      if (h > 0.22) continue;
      const age = Math.max(0, t - p.life * 0.78);
      const a = Math.min(1, (0.22 - h) * 6) * Math.max(0, 1 - age / 2.6);
      if (a < 0.01) continue;
      const rr = r * (1.1 + age * 0.5);
      glow(g, '30,26,24', x, y - age * 18, rr * 1.3, 0.85 * a);
    }
    // Torn plate chunks: dark iron, a lit top edge, turning.
    for (const o of b.chunks) {
      if (t > o.life) continue;
      const [x, y] = flyAt(b, o, t);
      g.globalAlpha = Math.min(1, (o.life - t) * 4);
      g.save();
      g.translate(x, y);
      g.rotate(o.a + o.va * Math.min(t, 0.6));
      g.fillStyle = '#16171a';
      g.fillRect(-o.s - 0.8, -o.s * 0.5 - 0.8, o.s * 2 + 1.6, o.s + 1.6);
      g.fillStyle = '#4a4e55';
      g.fillRect(-o.s, -o.s * 0.5, o.s * 2, o.s);
      g.fillStyle = '#8a9099';
      g.fillRect(-o.s, -o.s * 0.5, o.s * 2, 1.2);
      g.restore();
    }
  }
  g.globalAlpha = 1;
  blasts = keep;
}

// ---------- Over the light: what burns, and the light it throws ----------
export function drawBlastOver(g, now, vx) {
  // The scorch cooling: a hot rim fading over 8 s, its licks of flame for a few.
  for (const s of scorches) {
    const age = now - s.at;
    if (age > SCORCH_LIFE) continue;
    const k = 1 - age / SCORCH_LIFE;
    g.globalCompositeOperation = 'lighter';
    onTop(g, vx, s.x, s.y, (c) => {
      if (!clipTops(c, s.x, s.y, s.r * 1.4)) return;
      glow(c, '255,110,40', 0, 0, s.r * 1.05, 0.55 * k * k, DZ * 1.1);
      glow(c, '255,180,90', 0, 0, s.r * 0.45, 0.6 * k * k * k, DZ * 0.6);
    });
    g.globalCompositeOperation = 'source-over';
    for (const l of s.licks) {
      if (age > l.life) continue;
      const lk = 1 - age / l.life;
      // Where the lick sits on the top face, in world terms.
      const z = l.v * DZ;
      const x = s.x + l.u * s.r * 0.85 - ((s.x - vx) * z) / FOC;
      const y = s.y - ((s.y - VY) * z) / FOC;
      const h = l.h * Math.sqrt(lk) * (0.7 + 0.2 * Math.sin(now / (60 * l.f) + l.ph) + 0.1 * Math.sin(now / 23 + l.ph * 3));
      const w = 1.4 + h * 0.2;
      const sway = Math.sin(now / 140 + l.ph) * h * 0.18;
      g.globalAlpha = Math.min(1, lk * 3) * 0.9;
      g.fillStyle = '#c8461a';
      flame(g, x, y, w, h, sway);
      g.fillStyle = '#ffb347';
      flame(g, x, y, w * 0.5, h * 0.55, sway * 0.6);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'lighter';
      glow(g, '255,120,50', x, y - h * 0.4, 10 + h * 1.4, 0.22 * lk);
      g.globalCompositeOperation = 'source-over';
    }
  }
  for (const b of blasts) {
    const t = ageOf(b, now);
    if (t < 0 || t > 2.6) continue;
    const L = lightOf(b, t);
    // The light: a wide warm flood over the hall round it (walls, floors, fighters, him), a hot core, a bounce along the top it hit.
    g.globalCompositeOperation = 'lighter';
    soft(g, '255,140,64', b.x, b.y - b.R * 0.3, b.R * 7, 0.7 * L, b.R * 5);
    soft(g, '255,206,150', b.x, b.y, b.R * 2.6, 0.7 * L, b.R * 2.1);
    if (b.ground) onTop(g, vx, b.x, b.gy, (c) => soft(c, '255,190,110', 0, 0, b.R * 4, 0.9 * L, DZ * 1.3));
    // The flash: a white-hot disc for a few frames, a hard edge.
    if (t < 0.075) {
      const u = t / 0.075;
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1 - u * 0.6;
      g.fillStyle = '#fffdf2';
      g.beginPath();
      const rr = b.R * (0.5 + 0.5 * u);
      for (let k = 0; k < 18; k++) {
        const a = (k / 18) * TAU + b.at;
        const d = rr * (k % 2 ? 0.86 : 0.98 + 0.12 * Math.sin(b.at + k * 2.7));
        g.lineTo(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d * (b.ground ? 0.8 : 1));
      }
      g.closePath();
      g.fill();
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'lighter';
      soft(g, '255,250,235', b.x, b.y, b.R * 3.2, 1 - u);
    }
    g.globalCompositeOperation = 'source-over';
    // The fireball: each puff in flat bands, a lighter lobe toward its top, hottest drawn last.
    for (const p of b.puffs) {
      const [x, y, r, h] = puffAt(b, p, t);
      if (h <= 0.2) continue;
      // Three flat tones: the next cooler band underneath (its shadowed belly, never darker than ember red: the soot is the smoke's),
      // its own band, the next hotter band lit on top. Fades into the smoke as it cools.
      const i = HEAT.findIndex(([k]) => h >= k);
      g.globalAlpha = Math.min(1, (h - 0.2) * 8);
      g.fillStyle = HEAT[Math.min(4, i + 1)][1];
      g.beginPath();
      g.arc(x, y + r * 0.1, r, 0, TAU);
      g.fill();
      g.fillStyle = HEAT[i][1];
      g.beginPath();
      g.arc(x + r * p.ox * 0.2, y - r * 0.06, r * 0.86, 0, TAU);
      g.fill();
      g.fillStyle = HEAT[i][2];
      g.beginPath();
      g.arc(x + r * p.ox * 0.5, y + r * p.oy, r * 0.5, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
    // Its glow round the fire while it's hot.
    if (t < 0.7) {
      g.globalCompositeOperation = 'lighter';
      soft(g, '255,170,80', b.x, b.y - b.R * 0.25, b.R * 1.7, 0.6 * (1 - t / 0.7));
      g.globalCompositeOperation = 'source-over';
    }
    // Shrapnel: hot streaks along their flight, cooling white to dull red, then dark bits on the floor.
    for (const o of b.shards) {
      // Out of the fire first (white quills through its core read as sticks), then cooling orange to dull red to dark.
      if (t > o.life || t < 0.07) continue;
      const [x, y] = flyAt(b, o, t);
      const [px, py] = flyAt(b, o, Math.max(0, t - 0.035));
      const hot = 1 - t / o.hot;
      g.strokeStyle = hot > 0.55 ? '#ffd27a' : hot > 0.25 ? '#ff9a3a' : hot > 0 ? '#c8461a' : '#2a2320';
      g.lineWidth = hot > 0 ? 1.8 : 2.2;
      g.globalAlpha = Math.min(1, (o.life - t) * 5);
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(x + (x === px ? 0.5 : 0), y);
      g.stroke();
    }
    // Sparks: fast and short.
    g.strokeStyle = '#fff1c4';
    g.lineWidth = 1.2;
    for (const o of b.sparks) {
      if (t > o.life) continue;
      const k = t / o.life;
      const x = b.x + o.vx * t;
      const y = b.y + o.vy * t + 300 * t * t;
      g.globalAlpha = 1 - k;
      g.beginPath();
      g.moveTo(x - o.vx * 0.025, y - (o.vy + 600 * t) * 0.025);
      g.lineTo(x, y);
      g.stroke();
    }
    // Embers drifting up out of it.
    for (const e of b.embers) {
      if (t < 0.15 || t > e.life) continue;
      const k = (t - 0.15) / (e.life - 0.15);
      g.globalAlpha = Math.sin(Math.PI * Math.min(1, k * 1.3)) * 0.95;
      g.fillStyle = k < 0.45 ? '#ffd27a' : '#ff7a2a';
      g.fillRect(b.x + e.x + e.vx * t + Math.sin(t * 3 + e.ph) * 6, b.y + e.y + e.vy * t, e.s, e.s);
    }
    g.globalAlpha = 1;
  }
  g.globalCompositeOperation = 'source-over';
}
// A lick of flame standing on (x, y): a teardrop w wide, h tall.
function flame(g, x, y, w, h, sway = 0) {
  g.beginPath();
  g.moveTo(x - w, y);
  g.quadraticCurveTo(x - w, y - h * 0.55, x + sway, y - h);
  g.quadraticCurveTo(x + w, y - h * 0.55, x + w, y);
  g.closePath();
  g.fill();
}
