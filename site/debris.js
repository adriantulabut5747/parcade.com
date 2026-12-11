// Loose pieces that fall the way things fall (Dec 10, later, Adrian: Area 13's Garage, the racks "like Area 1's snow, bit by bit", the
// junk the forklift smashes flying, every one animated). Each piece is a rigid box (or a wheel, `round`) under the game's gravity: it
// turns as it flies, and where a corner meets the floor an impulse at that corner bounces it (a little, `e`), drags it (`mu`) and turns
// it, so a plank lands on an end and slaps down flat, a carton cartwheels, a tyre rolls on. Settled pieces sleep where they lie.
// Visual only: the page steps it at the frame rate (fixed 1/120 s steps), the rules never see it. Mine, every number.
const G = 1440;
const H = 1 / 120;
const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

// A piece: x, y its middle; vx, vy (px a second); a, va its turn; w, h its box (`round`: a wheel of radius w / 2); `img` its picture
// ({ c, w, h } drawn centred, turned with it); `z` how far back or forward it lies on the floor (the room's depth); e, mu; `tag` whose
// it is (cleared together); `layer` 'back' or 'front' of the forklift; `life` ms then it fades (sparks, splinters), or forever.
// `onLand(p, speed, x, y)`: a hard landing (dust, a sound), at most one a piece every 250 ms.
export function createDebris(onLand = null) {
  const list = [];
  // The heap (Dec 10, later: settled pieces lay in one flat row): each piece that comes to rest becomes floor for what falls after it,
  // its top along x in 6 px columns (up negative, over the floor's own).
  const COL = 6;
  const HEAP_MAX = 34;
  const heap = new Map();
  const heapAt = (x) => heap.get(Math.floor(x / COL)) ?? 0;
  function settle(p) {
    const c = Math.cos(p.a);
    const s = Math.sin(p.a);
    const pts = p.round ? null : CORNERS.map(([sx, sy]) => [p.x + ((sx * p.w) / 2) * c - ((sy * p.h) / 2) * s, p.y + ((sx * p.w) / 2) * s + ((sy * p.h) / 2) * c]);
    const x0 = p.round ? p.x - p.w / 2 : Math.min(...pts.map((q) => q[0]));
    const x1 = p.round ? p.x + p.w / 2 : Math.max(...pts.map((q) => q[0]));
    for (let k = Math.floor(x0 / COL); k <= Math.floor(x1 / COL); k++) {
      const x = (k + 0.5) * COL;
      // Its top at x: the highest of its edges there (a wheel: its circle).
      let top = Infinity;
      if (p.round) top = p.y - Math.sqrt(Math.max(0, (p.w / 2) ** 2 - (x - p.x) ** 2));
      else
        for (let e = 0; e < 4; e++) {
          const [ax, ay] = pts[e];
          const [bx, by] = pts[(e + 1) % 4];
          if ((x - ax) * (x - bx) > 0 || ax === bx) continue;
          top = Math.min(top, ay + ((by - ay) * (x - ax)) / (bx - ax));
        }
      // (Over the floor, in the piece's own depth: the heap is kept as a height over the floor.)
      // (A heap stays low: pieces slide off and spread, they don't stack to the roof.)
      if (top < Infinity) heap.set(k, Math.max(-HEAP_MAX * (0.45 + 0.55 * Math.abs(Math.sin(k * 1.7) * Math.cos(k * 0.61))), Math.min(heap.get(k) ?? 0, top - p.floorY)));
    }
  }
  const add = (p) => {
    const q = { vx: 0, vy: 0, a: 0, va: 0, z: 0, e: 0.22, mu: 0.55, sleep: 0, age: 0, layer: 'front', ...p };
    q.I = q.round ? (q.w * q.w) / 8 : (q.w * q.w + q.h * q.h) / 12;
    list.push(q);
    return q;
  };
  // A corner (rx, ry from the middle) pressed into its floor by d: the impulse that stops it going in, and the drag along the floor.
  function hit(p, rx, ry, d, svx, grip = 1) {
    const vcx = p.vx - p.va * ry;
    const vcy = p.vy + p.va * rx;
    p.y -= d;
    if (vcy <= 0) return;
    const e = vcy > 140 ? p.e : 0;
    if (onLand && vcy > 260 && p.age - (p.landAt ?? -1e9) > 250) {
      p.landAt = p.age;
      onLand(p, vcy, p.x + rx, p.y + ry);
    }
    const j = ((1 + e) * vcy) / (1 + (rx * rx) / p.I);
    p.vy -= j;
    p.va -= (rx * j) / p.I;
    const vt = vcx - svx;
    const lim = p.mu * grip * j;
    const jt = Math.max(-lim, Math.min(lim, -vt / (1 + (ry * ry) / p.I)));
    p.vx += jt;
    p.va -= (ry * jt) / p.I;
  }
  // The floor under x for this piece: its own (`floor(x)` plus its depth), or a moving top it falls onto (`solids`: x0, x1, y, vx).
  function under(p, x, y, floor, solids) {
    const base = floor(x) + p.z;
    let fy = base + heapAt(x);
    let vx = null;
    // Only a piece marked `rides` lands on a moving top (the forklift's guard): the rest fall past it in their own depth.
    if (p.rides) for (const s of solids) {
      const top = s.y + p.z;
      if (x > s.x0 && x < s.x1 && top < fy && y > top - 1 && y - top < 26 && p.vy >= -10) [fy, vx] = [top, s.vx];
    }
    return [fy, vx];
  }
  function sub(p, floor, solids) {
    p.lastFloor = floor(p.x) + p.z;
    p.vy += G * H;
    p.x += p.vx * H;
    p.y += p.vy * H;
    p.a += p.va * H;
    let touch = false;
    if (p.round) {
      const r = p.w / 2;
      const [fy, svx] = under(p, p.x, p.y + r, floor, solids);
      const d = p.y + r - fy;
      if (d > 0) {
        touch = true;
        hit(p, 0, r, d, svx ?? 0, svx === null ? 1 : 0.15);
      }
    } else {
      const c = Math.cos(p.a);
      const s = Math.sin(p.a);
      // The corners in the floor; two at once (a face down) push at the middle between them, so it lies still instead of rocking.
      const ins = [];
      let flat = 0;
      for (const [sx, sy] of CORNERS) {
        const lx = (sx * p.w) / 2;
        const ly = (sy * p.h) / 2;
        const rx = lx * c - ly * s;
        const ry = lx * s + ly * c;
        const [fy, svx] = under(p, p.x + rx, p.y + ry, floor, solids);
        const d = p.y + ry - fy;
        if (d > -1) flat++;
        if (d > 0) ins.push([rx, ry, d, svx]);
      }
      if (ins.length) {
        touch = flat > 1 ? 2 : 1;
        const n = ins.length;
        const mid = ins.reduce((m, q) => [m[0] + q[0] / n, m[1] + q[1] / n, Math.max(m[2], q[2]), m[3] + (q[3] ?? 0) / n], [0, 0, 0, 0]);
        // A moving top (svx set) is smooth steel: it slips out from under.
        const moving = ins.some((q) => q[3] !== null);
        if (moving) touch = -1;
        hit(p, n > 1 ? mid[0] : ins[0][0], n > 1 ? mid[1] : ins[0][1], mid[2], moving ? mid[3] : 0, moving ? 0.15 : 1);
      }
    }
    // Air takes a little spin off; on the floor it rolls out.
    p.va *= touch ? 1 - 3 * H : 1 - 0.15 * H;
    // A wheel's rolling drag; anything barely moving on the floor stops (two corners trading pushes would creep it along).
    if (touch && p.round) p.vx *= 1 - 0.9 * H;
    const slow = Math.abs(p.vx) < 14 && Math.abs(p.vy) < 40 && Math.abs(p.va) < 0.5;
    if (touch && slow && !p.round) p.vx *= 1 - 8 * H;
    // At rest only lying on a face (two corners down) or a wheel: a rod on one end still has to fall.
    // (Never on the forklift: it drives out from under.)
    if (touch > 0 && slow && (p.round || touch === 2)) p.sleep += H;
    else p.sleep = 0;
    if (p.sleep >= 0.35 && !p.laid && !p.life) {
      p.laid = true;
      p.floorY = floor(p.x) + p.z;
      settle(p);
    }
  }
  return {
    add,
    list,
    // Forward `ms` (capped, so a hitch doesn't throw everything through the floor).
    step(ms, floor, solids = []) {
      const n = Math.round(Math.min(ms, 50) / (1000 * H));
      for (let k = 0; k < n; k++)
        for (const p of list) {
          if (p.sleep < 0.35) sub(p, floor, solids);
        }
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.age += Math.min(ms, 50);
        if (p.life && p.age > p.life) list.splice(i, 1);
      }
    },
    clear(tag) {
      for (let i = list.length - 1; i >= 0; i--) if (tag === undefined || list[i].tag === tag) list.splice(i, 1);
      if (tag === undefined) heap.clear();
    },
    has: (tag) => list.some((p) => p.tag === tag),
    draw(g, layer) {
      // A soft shadow under each piece lying on the floor (or near it), so nothing floats.
      g.fillStyle = 'rgba(4,3,2,.32)';
      for (const p of list) {
        if (p.layer !== layer || p.life) continue;
        const ext = p.round ? p.w / 2 : Math.abs(Math.cos(p.a)) * (p.h / 2) + Math.abs(Math.sin(p.a)) * (p.w / 2);
        const gap = (p.floorY ?? p.lastFloor ?? Infinity) - (p.y + ext);
        if (!(gap < 30)) continue;
        const span = p.round ? p.w * 0.5 : Math.abs(Math.cos(p.a)) * (p.w / 2) + Math.abs(Math.sin(p.a)) * (p.h / 2);
        const k = 1 - Math.max(0, gap) / 30;
        g.beginPath();
        g.ellipse(p.x, (p.floorY ?? p.lastFloor) - 1, span * (0.7 + 0.3 * k) + 3, 3.2 * k, 0, 0, Math.PI * 2);
        g.fill();
      }
      for (const p of list) {
        if (p.layer !== layer) continue;
        const fade = p.life ? Math.max(0, 1 - Math.max(0, p.age - p.life * 0.6) / (p.life * 0.4)) : 1;
        if (fade <= 0) continue;
        g.save();
        if (fade < 1) g.globalAlpha = fade;
        g.translate(p.x, p.y);
        g.rotate(p.a);
        if (p.img) g.drawImage(p.img.c, -p.img.w / 2, -p.img.h / 2, p.img.w, p.img.h);
        else if (p.paint) p.paint(g, p);
        g.restore();
      }
    },
  };
}
