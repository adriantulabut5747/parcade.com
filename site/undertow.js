// Harry's turtle in the water (Dec 18, Area 14): how it swims as it takes you under and goes down its tunnel (beast.js's dive poses it, every
// number there), its broken chain streaming off it; beastart.js paints it. Mine, unseen by Adrian.
import { drawBeast, legsAt, link, neckAt } from './beastart.js';
import { mix } from './film.js';

const LINKS = 20;
const LONG = 17;

export function createTurtle() {
  // Its head's, body's and eye's numbers, each eased to what it wants; x, y where its shell's top middle is, k its size (a little less in the
  // tunnel, further off than the cave's near side).
  const b = { x: 0, y: 0, k: 0.86, a: 0, hx: 336, hy: 78, tilt: 0.05, jaw: 0.1, lid: 0, wide: 0.8, look: [1, 0], ringUp: 1, pull: 0, up: 1, lift: 0, swim: 1, row: 1, t: 0, tuck: 0, head: [336, 78], legs: [], tail: [] };
  const chain = Array.from({ length: LINKS }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
  let hung = false;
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
  // Its broken chain, off its collar, streaming back on the current.
  function moveChain(dt, flow) {
    const [cx, cy] = foot();
    if (!hung) {
      hung = true;
      chain.forEach((p, i) => ((p.x = p.px = cx - i * 15), (p.y = p.py = cy + i * 8)));
    }
    for (const p of chain) {
      const vx = (p.x - p.px) * 0.94 + flow * dt * 0.06;
      const vy = (p.y - p.py) * 0.94;
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy + 260 * dt * dt;
    }
    for (let k = 0; k < 8; k++) {
      Object.assign(chain[0], { x: cx, y: cy });
      for (let i = 0; i < LINKS - 1; i++) {
        const [p, q] = [chain[i], chain[i + 1]];
        const [dx, dy] = [q.x - p.x, q.y - p.y];
        const d = Math.hypot(dx, dy) || 1;
        const e = (d - LONG) / d / 2;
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
    shape,
    moveChain,
    drawChain,
    // From the ride's own body (beast.js), so nothing changes as it goes under.
    take(o, t) {
      Object.assign(b, { hx: o.hx, hy: o.hy, tilt: o.tilt, jaw: o.jaw, lid: o.lid, wide: o.wide, look: [...o.look], a: o.a, pull: o.pull, t });
    },
    draw(g) {
      g.save();
      g.translate(b.x, b.y);
      g.scale(b.k, b.k);
      drawBeast(g, { ...b, x: 0, y: 0 });
      g.restore();
    },
  };
}
