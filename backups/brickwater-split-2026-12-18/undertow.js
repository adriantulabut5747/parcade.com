// Harry's turtle in the water (Dec 18, Area 14; Adrian's pick "It Takes You Under"): how it swims, fast in the gate, free, and back for you;
// its broken chain, with you on the end of it. canalrun.js says where it is and what it does, beastart.js paints it, canal.js and beast.js
// (the way in) draw with this. Every pose and time here mine, unseen by Adrian.
import { drawBeast, drawCollar, drawRing, EYE, legsAt, link, neckAt, ringAt } from './beastart.js';
import { BEAK, FREE, K, SNAP, THROE, WALLS, throe } from './canalrun.js';
import { mix } from './film.js';

const LINKS = 20;
const LONG = 17;

export function createTurtle() {
  // Its head's, body's and eye's numbers, each eased to what it wants; x, y where its shell's top middle is, k its size.
  const b = { x: 0, y: 0, k: K, a: 0, hx: 336, hy: 78, tilt: 0.05, jaw: 0.1, lid: 0, wide: 0.8, look: [1, 0], ringUp: 1, pull: 0, tug: 0, up: 1, lift: 0, swim: 1, row: 1, t: 0, tuck: 0, head: [336, 78], legs: [], tail: [], bare: false };
  let jolt = 0;
  const to = (key, v, rate, dt) => (b[key] += (v - b[key]) * (1 - Math.exp(-dt * rate)));
  const chain = Array.from({ length: LINKS }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
  let hung = false;
  // The collar as it comes off, the ring in your hand.
  let off = null;

  const at = (u, v) => {
    const c = Math.cos(b.a);
    const n = Math.sin(b.a);
    return [b.x + (u * c - (v - 96) * n) * b.k, b.y + (96 + u * n + (v - 96) * c) * b.k];
  };
  const foot = () => {
    const [x, y] = neckAt(b, 0.3);
    return at(x - 3, y + 44);
  };
  function shape() {
    const beat = b.t * 4.4;
    b.head = [b.hx + Math.sin(beat + 0.6) * 5 * b.row, b.hy + Math.sin(beat - 0.5) * 4 * b.row];
    b.tail = Array.from({ length: 9 }, (_, i) => [-206 - i * 18 + i * i * 0.4, 104 + i * 1.5 + Math.sin(i * 0.6 - b.t * 3.4) * (2 + i * 1.8)]);
    const q = { a: b.a, lift: b.lift };
    b.legs = legsAt(q, b.d ?? 0, b.go ?? 0, 1, b.swim, b.t);
    // Drawn in under the shell.
    if (b.tuck > 0.01) b.legs = b.legs.map(([hx, hy, fx, fy, an], i) => [hx, hy, mix(fx, hx + (i % 2 ? -16 : 22), b.tuck), mix(fy, hy + 44, b.tuck), an]);
  }
  // What it does, by the rules' own state (canalrun.js).
  function pose(s, dt) {
    const t = s.pt;
    b.x = s.b.x;
    b.y = s.b.y;
    b.t += dt * (b.tuck > 0.5 ? 0.2 : s.at === 'jam' && s.ph === 'swim' ? 1.7 : s.ph === 'free' && t > 0.4 && t < FREE.GO ? 0.35 : 1);
    jolt = Math.max(0, jolt - dt * 3.4);
    b.bare = s.at === 'alone' || (s.ph === 'free' && t > 0.12);
    const w = { head: [340, 78], rate: 6, tilt: 0.05, jaw: 0.16, lid: 0, wide: 0.8, look: [1.3, 0.2], a: 0, row: 1, tuck: 0 };
    if (s.ph === 'free') {
      // It stops; it turns its eye on you and shuts it, slowly, once; then it goes.
      Object.assign(w, t < FREE.LOOK ? { head: [330, 80], rate: 2.4, jaw: 0.3, wide: 1, look: [-1.2, -0.6] } : t < FREE.GO ? { head: [320, 72], rate: 1.8, tilt: -0.1, jaw: 0.02, wide: 0.45, look: [-2.2, -1.5], lid: t > 1.55 && t < 1.95 ? 1 : 0, row: 0.3 } : t < FREE.BURST ? { head: [300, 90], rate: 11, tilt: 0.2, jaw: 0, lid: 0.35, look: [1.6, 0.2] } : { head: [352, 78], rate: 14, tilt: 0.06, jaw: 0.1, a: 0.03 });
    } else if (s.at === 'jam') {
      const c = throe(s);
      if (c > THROE.calm + THROE.gather && c < THROE.calm + THROE.gather + THROE.toss) Object.assign(w, { head: [296, 26], rate: 24, tilt: -0.62, jaw: 1, wide: 1, look: [-1.4, -1.4], a: -0.07 });
      else if (c > THROE.calm) Object.assign(w, { head: [316, 108], rate: 5, tilt: 0.34, jaw: 0.3, wide: 1, look: [-1.8, -1.2], a: 0.04 });
      else Object.assign(w, { head: [330, 80], rate: 5, jaw: 0.24 + 0.1 * Math.sin(b.t * 2), wide: 0.9, look: [-1.5, -0.6], a: 0.012 * Math.sin(b.t * 2.4) });
    } else if (s.shark.t >= 0 && s.shark.t < 90) {
      const k = s.shark;
      // Over you, it draws in its head and lets the shark have the shell; then out.
      if (k.bt < 0 ? k.x < s.x + 560 : k.bt < SNAP) Object.assign(w, { head: [232, 92], rate: 13, tilt: 0.1, jaw: 0, lid: 1, tuck: 1, row: 0 });
      else if (k.bt >= SNAP) Object.assign(w, { head: [k.bt < SNAP + 0.16 ? 368 : 344, 74], rate: 30, tilt: 0.02, jaw: k.bt < SNAP + 0.11 ? 1 : 0.34, lid: 0.3, look: [1.8, 0], a: -0.02 });
    } else if (s.at === 'tow') {
      // Down goes its head, shut goes its eye, at each wall.
      const next = WALLS.find((q, i) => !s.rams[i]);
      const near = next ? next.x - b.x - BEAK : 999;
      w.a = 0.05 * Math.sin(b.x / 190);
      if (near < 150) Object.assign(w, { head: [350, 92], rate: 9, tilt: 0.3, jaw: 0, lid: near < 50 ? 1 : 0.4 });
    }
    const e = 1 - Math.exp(-dt * w.rate);
    b.hx += (w.head[0] - 20 * jolt - b.hx) * e;
    b.hy += (w.head[1] - b.hy) * e;
    to('tilt', w.tilt, w.rate, dt);
    to('jaw', w.jaw, 14, dt);
    to('lid', w.lid, s.ph === 'free' ? 7 : 20, dt);
    to('wide', w.wide, 6, dt);
    for (const i of [0, 1]) b.look[i] += (w.look[i] - b.look[i]) * (1 - Math.exp(-dt * (s.ph === 'free' ? 4 : 8)));
    to('a', w.a, 6, dt);
    to('row', w.row, 4, dt);
    to('tuck', w.tuck, w.tuck ? 14 : 9, dt);
    to('tug', 0, 10, dt);
    to('pull', Math.sin(b.t * 2.2) * 0.2, 6, dt);
    shape();
  }
  // Its broken chain, n links off its collar. hand: where you hold the end, or null and it streams back on the current.
  function moveChain(dt, hand, flow = -330, floor = 1e9) {
    const [cx, cy] = foot();
    if (!hung || Math.hypot(chain[0].x - cx, chain[0].y - cy) > 200) {
      hung = true;
      chain.forEach((p, i) => ((p.x = p.px = hand ? mix(cx, hand[0], i / (LINKS - 1)) : cx - i * 15), (p.y = p.py = hand ? mix(cy, hand[1], i / (LINKS - 1)) : Math.min(floor, cy + i * 8))));
    }
    for (const p of chain) {
      const vx = (p.x - p.px) * 0.94 + flow * dt * 0.06;
      const vy = (p.y - p.py) * 0.94;
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y = Math.min(floor, p.y + vy + 260 * dt * dt);
    }
    const long = hand ? Math.max(LONG, Math.hypot(cx - hand[0], cy - hand[1]) / (LINKS - 1)) : LONG;
    for (let k = 0; k < 8; k++) {
      Object.assign(chain[0], { x: cx, y: cy });
      if (hand) Object.assign(chain[LINKS - 1], { x: hand[0], y: hand[1] });
      for (let i = 0; i < LINKS - 1; i++) {
        const [p, q] = [chain[i], chain[i + 1]];
        const [dx, dy] = [q.x - p.x, q.y - p.y];
        const d = Math.hypot(dx, dy) || 1;
        const e = (d - long) / d / 2;
        if (i) (p.x += dx * e), (p.y += dy * e);
        q.x -= dx * e * (i ? 1 : 2);
        q.y -= dy * e * (i ? 1 : 2);
      }
    }
  }
  function drawChain(g) {
    if (!hung) return;
    for (let i = 0; i < LINKS - 1; i++) {
      const [p, q] = [chain[i], chain[i + 1]];
      const a = Math.atan2(q.y - p.y, q.x - p.x);
      for (let k = 0; k < 2; k++) {
        g.save();
        g.translate(mix(p.x, q.x, 0.25 + k * 0.5), mix(p.y, q.y, 0.25 + k * 0.5));
        g.rotate(a);
        const e = link(k);
        g.drawImage(e.c, ...e.box);
        g.restore();
      }
    }
  }
  return {
    b,
    at,
    pose,
    shape,
    moveChain,
    drawChain,
    // From the ride's own body (beast.js), so nothing changes as it goes under.
    take(o, t) {
      Object.assign(b, { hx: o.hx, hy: o.hy, tilt: o.tilt, jaw: o.jaw, lid: o.lid, wide: o.wide, look: [...o.look], a: o.a, pull: o.pull, t });
    },
    jolt: (v) => (jolt = v),
    tugRing: () => (b.tug = 9),
    eye() {
      const c = Math.cos(b.tilt);
      const n = Math.sin(b.tilt);
      return at(b.head[0] + EYE[0] * c - EYE[1] * n, b.head[1] + EYE[0] * n + EYE[1] * c);
    },
    ring: () => at(...ringAt(b)),
    throat: foot,
    draw(g) {
      g.save();
      g.translate(b.x, b.y);
      g.scale(b.k, b.k);
      drawBeast(g, { ...b, x: 0, y: 0 });
      g.restore();
    },
    // The collar, off: it turns over and goes down, its chain after it.
    unclasp() {
      const [x, y] = neckAt(b, 0.3);
      const [wx, wy] = at(x, y);
      off = { x: wx, y: wy, a: 0.1, t: 0 };
    },
    moveCollar(dt, bed) {
      if (!off) return;
      off.t += dt;
      off.x += 14 * dt;
      off.y = Math.min(bed - 10, off.y + Math.min(120, 40 + off.t * 130) * dt);
      if (off.y < bed - 11) off.a += dt * 1.1;
      else off.a += (1.5 - off.a) * Math.min(1, dt * 5);
      // Its chain goes with it.
      if (hung) for (const p of chain) (p.y = Math.min(bed - 4, p.y + 95 * dt)), (p.py = p.y), (p.px = p.x);
    },
    drawCollar(g) {
      if (!off) return;
      drawChain(g);
      g.save();
      g.translate(off.x, off.y);
      g.rotate(off.a);
      g.scale(b.k * (0.5 + 0.5 * Math.abs(Math.cos(off.t * 1.4))), b.k);
      drawCollar(g);
      g.restore();
    },
    drawRingAt(g, x, y, a) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.scale(b.k, b.k);
      drawRing(g);
      g.restore();
    },
    reset() {
      off = null;
      hung = false;
      jolt = 0;
    },
  };
}
