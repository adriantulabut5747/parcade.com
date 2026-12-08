// Area 13's cage escape (Nov 29, Adrian: a big gear and machinery, A and D to smash through, the chain and cage with real physics, the
// Sniper thrown side to side). The pictures and the physics' little parts; cage.js runs the swing and the hits. Every shape, colour and
// number mine, unseen.
import { canvas } from './paint.js';

const TAU = Math.PI * 2;
const disc = (g, c, x, y, r) => {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
};
const grad = (g, x0, y0, x1, y1, ...cs) => {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  cs.forEach((c, i) => f.addColorStop(i / (cs.length - 1), c));
  return f;
};

// A toothed wheel, baked once: rim, teeth with a lit flank, spokes, hub and bolts. `lit` faces stay upper left in the static shade pass.
const WHEELS = new Map();
function wheel(r, teeth, brass) {
  const key = `${r},${teeth},${brass}`;
  let c = WHEELS.get(key);
  if (c) return c;
  const S = 2;
  const R = r + 16;
  c = canvas(R * 2 * S, R * 2 * S);
  const g = c.getContext('2d');
  g.scale(S, S);
  g.translate(R, R);
  const [lit, mid, dark, edge] = brass ? ['#e7c264', '#a8822f', '#5c431a', '#22170a'] : ['#9b9389', '#605a52', '#35312c', '#100e0c'];
  const path = (grow) => {
    g.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * TAU;
      const w = TAU / teeth;
      for (const [u, rr] of [[0, r - 9], [0.18, r + 6], [0.46, r + 6], [0.64, r - 9]]) g.lineTo(Math.cos(a + u * w) * (rr + grow), Math.sin(a + u * w) * (rr + grow));
    }
    g.closePath();
  };
  path(1.8);
  g.fillStyle = edge;
  g.fill();
  path(0);
  g.fillStyle = mid;
  g.fill();
  // The rim's step down, the web cut out between the spokes.
  disc(g, dark, 0, 0, r - 13);
  disc(g, mid, 0, 0, r - 17);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    g.beginPath();
    g.arc(0, 0, r - 24, a + 0.22, a + TAU / 5 - 0.22);
    g.arc(0, 0, r * 0.36, a + TAU / 5 - 0.34, a + 0.34, true);
    g.closePath();
    g.fillStyle = edge;
    g.fill();
    g.strokeStyle = lit;
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(0, 0, r - 23, a + 0.26, a + TAU / 5 - 0.26);
    g.stroke();
  }
  disc(g, edge, 0, 0, r * 0.27);
  disc(g, dark, 0, 0, r * 0.23);
  disc(g, lit, -r * 0.03, -r * 0.03, r * 0.14);
  disc(g, mid, 0, 0, r * 0.11);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    disc(g, edge, Math.cos(a) * (r - 15), Math.sin(a) * (r - 15), 2.6);
    disc(g, lit, Math.cos(a) * (r - 15) - 0.7, Math.sin(a) * (r - 15) - 0.7, 1.2);
  }
  c.R = R;
  WHEELS.set(key, c);
  return c;
}
// The light on a wheel doesn't turn with it: baked once a size, laid over.
const SHADES = new Map();
function shade(r) {
  let c = SHADES.get(r);
  if (c) return c;
  c = canvas(r * 4, r * 4);
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.fillStyle = grad(g, r * 0.3, r * 0.2, r * 1.7, r * 1.8, 'rgba(255,226,170,.26)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.55)');
  g.beginPath();
  g.arc(r, r, r - 2, 0, TAU);
  g.fill();
  SHADES.set(r, c);
  return c;
}
function spun(g, x, y, r, teeth, brass, a) {
  const c = wheel(r, teeth, brass);
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.drawImage(c, -c.R, -c.R, c.R * 2, c.R * 2);
  g.restore();
  g.drawImage(shade(r), x - r, y - r, r * 2, r * 2);
}

// The machine's frame: an iron A-frame with riveted posts, a motor housing, a piston, the drive chain's guard. Baked once.
let FRAME = null;
function frame(r) {
  if (FRAME) return FRAME;
  const S = 2;
  const box = [-110, -190, 290, 350];
  const c = canvas(box[2] * S, box[3] * S);
  const g = c.getContext('2d');
  g.scale(S, S);
  g.translate(-box[0], -box[1]);
  const plate = (x, y, w, h, base = '#3b3732') => {
    g.fillStyle = '#0d0b09';
    g.fillRect(x - 1.5, y - 1.5, w + 3, h + 3);
    g.fillStyle = base;
    g.fillRect(x, y, w, h);
    g.fillStyle = grad(g, x, y, x + w, y + h, 'rgba(255,228,180,.2)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.45)');
    g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,230,190,.28)';
    g.fillRect(x, y, w, 1.4);
  };
  const rivets = (x, y0, y1, step) => {
    for (let y = y0; y < y1; y += step) {
      disc(g, '#100d0a', x, y, 2.4);
      disc(g, '#8d857a', x - 0.6, y - 0.6, 1.2);
    }
  };
  // Floor is 158 below the axle.
  const foot = 158;
  // Two splayed posts behind the wheel, cross-braced.
  for (const d of [-1, 1]) {
    g.fillStyle = '#0d0b09';
    g.beginPath();
    g.moveTo(d * 14 + 40, -12);
    g.lineTo(d * 30 + 40, -12);
    g.lineTo(d * 96 + 40, foot);
    g.lineTo(d * 70 + 40, foot);
    g.fill();
    g.fillStyle = d < 0 ? '#4a443d' : '#332f2a';
    g.beginPath();
    g.moveTo(d * 16 + 40, -10);
    g.lineTo(d * 28 + 40, -10);
    g.lineTo(d * 93 + 40, foot - 2);
    g.lineTo(d * 73 + 40, foot - 2);
    g.fill();
  }
  g.strokeStyle = '#25211d';
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(-6, 96);
  g.lineTo(94, 132);
  g.moveTo(86, 96);
  g.lineTo(-14, 132);
  g.stroke();
  plate(-70, foot - 14, 220, 14, '#2f2b26');
  rivets(-60, foot - 7, foot, 99);
  for (let x = -50; x < 140; x += 26) disc(g, '#7d756a', x, foot - 7, 1.8);
  // The motor housing on the right, its cooling fins, a pressure gauge, a red warning lamp.
  plate(96, 34, 72, 110);
  for (let y = 48; y < 116; y += 9) {
    g.fillStyle = '#141210';
    g.fillRect(104, y, 56, 3.5);
    g.fillStyle = 'rgba(255,226,180,.2)';
    g.fillRect(104, y + 3.5, 56, 1);
  }
  plate(102, 122, 60, 18, '#7d5a1e');
  rivets(101, 40, 146, 24);
  rivets(163, 40, 146, 24);
  disc(g, '#0d0b09', 132, 14, 17);
  disc(g, '#c39c46', 132, 14, 15);
  disc(g, '#e9e0c8', 132, 14, 11.5);
  g.strokeStyle = '#a32a1e';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(132, 14);
  g.lineTo(140, 7);
  g.stroke();
  // The pipe up out of it into the roof.
  plate(140, -190, 14, 196, '#4c4238');
  for (let y = -170; y < -10; y += 42) plate(137, y, 20, 7, '#6a5a44');
  // The axle's bearing block.
  plate(18, -22, 44, 44, '#2b2723');
  FRAME = { c, box };
  return FRAME;
}

// The whole machine at the gear's axle (x, y): the frame, the small wheel meshing behind, the big one in front, the piston's stroke.
export function drawRig(g, gear, spin, jolt, now) {
  const { x, y, r } = gear;
  const f = frame(r);
  g.drawImage(f.c, x - 40 + f.box[0], y + f.box[1], f.box[2], f.box[3]);
  spun(g, x + 62, y - 82, 38, 12, true, -spin * (r / 38));
  // The piston beside the motor, pumping.
  const s = Math.sin(spin * 6) * 13;
  g.fillStyle = '#0d0b09';
  g.fillRect(x + 92, y - 46 + s, 12, 46 - s);
  g.fillStyle = '#b8b0a2';
  g.fillRect(x + 94, y - 45 + s, 4, 45 - s);
  g.fillStyle = '#6a635a';
  g.fillRect(x + 88, y - 52 + s, 20, 9);
  spun(g, x + jolt, y, r, 18, false, spin);
  disc(g, '#100d0a', x + jolt, y, 12);
  disc(g, '#c39c46', x + jolt, y, 9);
  disc(g, '#f2d27e', x + jolt - 2.5, y - 2.5, 3);
  // Steam off the motor.
  for (let i = 0; i < 4; i++) {
    const u = (now / 1700 + i / 4) % 1;
    disc(g, `rgba(220,214,200,${(0.16 * (1 - u)).toFixed(3)})`, x + 118 + Math.sin(u * 5 + i) * 6, y - 4 - u * 70, 4 + u * 12);
  }
}

// ---------- The chain: points hung between the pulley and the cage, so it sags, jerks and whips ----------
export function makeChain(from, to, n = 16) {
  const pts = Array.from({ length: n }, (_, i) => {
    const x = from.x + ((to.x - from.x) * i) / (n - 1);
    const y = from.y + ((to.y - from.y) * i) / (n - 1);
    return { x, y, px: x, py: y };
  });
  const seg = (Math.hypot(to.x - from.x, to.y - from.y) / (n - 1)) * 1.012;
  // Per 1/120 s substep: gravity (about 900 px/s², the game's feel more than the real 300) and a little air drag.
  const G = 900 / 120 / 120;
  const DAMP = 0.996;
  let last = null;
  // Links can't stretch: pull each pair back to its length, the pulley's end (and the cage's while it holds) never moving.
  function relax(pinEnd) {
    for (let it = 0; it < 16; it++) {
      for (let i = 1; i < n; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d <= seg) continue;
        const off = (d - seg) / d;
        const ap = i === 1 ? 0 : 1;
        const bp = i === n - 1 && pinEnd ? 0 : 1;
        const w = ap + bp;
        if (!w) continue;
        a.x += (dx * off * ap) / w;
        a.y += (dy * off * ap) / w;
        b.x -= (dx * off * bp) / w;
        b.y -= (dy * off * bp) / w;
      }
    }
  }
  return {
    pts,
    // A sideways knock at the middle of the chain.
    whip(v) {
      for (let i = 1; i < n - 1; i++) pts[i].px -= v * Math.sin((i / (n - 1)) * Math.PI);
    },
    // to: the cage's end, or null once it's torn off (the chain swings free). k: steps of 1/60 s, run as fixed 1/120 s Verlet substeps
    // (Dec 3, Adrian: it wasn't realistic; the old step scaled the velocity by k, so it moved as if in syrup). The pinned end is moved
    // through its substeps, so when the cage tears away the end keeps the speed it had and swings on.
    step(to, k) {
      const subs = Math.max(1, Math.min(8, Math.round(k * 2)));
      const was = last ?? to;
      for (let s = 1; s <= subs; s++) {
        for (let i = 1; i < n; i++) {
          const p = pts[i];
          if (i === n - 1 && to) continue;
          const vx = (p.x - p.px) * DAMP;
          const vy = (p.y - p.py) * DAMP;
          p.px = p.x;
          p.py = p.y;
          p.x += vx;
          p.y += vy + G;
        }
        pts[0].x = pts[0].px = from.x;
        pts[0].y = pts[0].py = from.y;
        if (to) {
          const e = pts[n - 1];
          e.px = e.x;
          e.py = e.y;
          e.x = was.x + ((to.x - was.x) * s) / subs;
          e.y = was.y + ((to.y - was.y) * s) / subs;
        }
        relax(!!to);
      }
      last = to ? { x: to.x, y: to.y } : null;
    },
    // Iron links, every other one turned edge on.
    draw(g) {
      for (let i = 1; i < n; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        const len = Math.hypot(b.x - a.x, b.y - a.y);
        g.save();
        g.translate((a.x + b.x) / 2, (a.y + b.y) / 2);
        g.rotate(ang);
        const flat = i % 2;
        g.strokeStyle = '#0c0b0a';
        g.lineWidth = flat ? 4.6 : 5.6;
        g.beginPath();
        g.ellipse(0, 0, len * 0.68, flat ? 3.6 : 0.8, 0, 0, TAU);
        g.stroke();
        g.strokeStyle = flat ? '#8d867a' : '#a8a093';
        g.lineWidth = flat ? 1.8 : 2.4;
        g.stroke();
        g.restore();
      }
    },
  };
}
