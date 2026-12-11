// Ken's net on Mech William (Dec 9, Adrian: "make him netted then he uses his disk weapon to cut the net ... frame by frame ... physics
// real"; held 1 s (1.5 at first, too long), the cut only a look, the pieces flung off into the lava: his picks). The net is a cloth: every knot a point under
// gravity, every cord a rope (it holds against stretching, never against folding), laid out as Rootwater's nets are (netwrap.js
// `netGrid`) over his own outline. On him each knot is sprung to its place on his body, so the net drops on wide, bounces and draws
// tight, and jerks with him as he strains. Then the grinder spins up inside it at his feet and climbs: it shoves the mesh out, and every
// cord its teeth touch parts, fibres flying, the cut ends hanging loose, the brass weights sparking. Then he flings what's left off both
// sides: each piece tumbles towards the nearest drop and burns away into the lava. Mine, unseen: every number and look here.
import { LAVA_Y } from './art.js';
import { play } from './audio.js';
import { fxBit, fxBurst, fxSmoke } from './fx.js';
import { bodyPose, partAt } from './mechbody.js';
import { netGrid } from './netwrap.js';
import { PLATFORMS } from './sim.js';

// The beats, in seconds from the net landing: drawn tight; he fights it; the disc up to speed at his feet; up past his head; the throw.
const LAND = 0.18;
const STRAIN = 0.36;
const SAW0 = 0.48;
const SAW1 = 0.86;
const FLING = 0.92;
const SWING_MS = 260;
const GONE_MS = 7000;
const GRAV = 1500;
const K = 1300;
const H = 1 / 120;
const CUT_R = 21;
const PUSH_R = 25;
const NET = { mode: 'drape', cell: 13, R: 12, Rb: 10, sag: 0.15, cap: 8, ground: 1, lift: 2.5 };
const LINE_D = 'rgba(36,24,10,.82)';
// The cords' hemp: lit over his top, in his shade low down, and glowing where they hang over the lava.
const LIT = ['#e6d6a6', '#cdbb8c', '#9c8a62', '#e0782a'];
const FIBRE = ['#e8dcb8', '#cdb27a', '#9a8a68'];
const MOLTEN = ['#fff8e0', '#ffe08a', '#ffc44a', '#d9761a'];
const STEAM = ['#ece8e0', '#bdb8ae'];
const IDLE = bodyPose('idle', 0);

const rand = (lo, hi) => lo + Math.random() * (hi - lo);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const kOf = (P) => 1 + (1 - P.sq) * 0.4;
// partAt's inverse: where on his unposed body a point of the idle frame is.
function unPart(P, X, Y) {
  const rx = X / kOf(P);
  const ry = Y / P.sq + 50 - P.bob;
  const c = Math.cos(P.lean);
  const s = Math.sin(P.lean);
  return [rx * c + ry * s, -rx * s + ry * c - 50];
}
// A knot's place on him in pose P: high up it rides his torso (which leans and bobs), low down his legs (which only squash).
function placeOf(m, P) {
  const [hx, hy] = partAt(P, m.q[0], m.q[1]);
  const lx = (m.lx * kOf(P)) / kOf(IDLE);
  const ly = (m.ly * P.sq) / IDLE.sq;
  return [lx + (hx - lx) * m.up, ly + (hy - ly) * m.up];
}

let nets = [];
let lastN = 0;

// Every frame, before his pose: starts a net when one lands on him (his hold set afresh), and says what pose it puts him in (null: none).
export function netPose(p, mc, now) {
  let n = nets.at(-1);
  const fresh = p.n > 0 && (lastN <= 0 || p.n > lastN);
  lastN = p.n ?? 0;
  if (fresh && (!n || n.freed)) nets.push((n = { at: now, last: now, acc: 0, nodes: null, freed: 0 }));
  // On his feet and nothing else holding his body: in the air, the beam, the hoist, Meltdown and Two keep their own poses.
  if (!n || !p.g || mc?.beam || ['hoist', 'melt', 'two'].includes(mc?.mv)) return null;
  if (n.freed) return now - n.freed < SWING_MS ? ['swing', 0] : null;
  const a = (now - n.at) / 1000;
  if (a < LAND) return ['crouch', 0];
  if (a < STRAIN) return [Math.floor(a / 0.09) % 2 ? 'brace' : 'crouch', 0];
  if (a < SAW0) return ['saw', 0];
  return ['saw', Math.min(5, 1 + Math.floor(((a - SAW0) / (SAW1 - SAW0)) * 5))];
}

// After his body: moves every net (on him or flying) and draws it. P: his pose now; disc: the grinder's hub in the world; key and
// frame(): his idle frame, the outline a new net is laid over.
export function drawMechNets(g, p, x, y, now, P, disc, key, frame) {
  for (const n of nets) {
    if (!n.nodes) build(n, key, frame(), p, x, y, P);
    step(n, p, x, y, now, P, disc);
  }
  nets = nets.filter((n) => n.alive > 0 && !(n.freed && now - n.freed > GONE_MS));
  for (const n of nets) paint(g, n, now);
}

function build(n, key, body, p, x, y, P) {
  const G = netGrid(key, body, NET);
  const at = new Map();
  const id = (i, j) => at.get(i * 1000 + j);
  n.nodes = [];
  for (let j = 0; j <= 2 * G.nv; j++) {
    for (let i = (j % 2); i <= 2 * G.nu; i += 2) {
      const [lx, ly] = G.at(i / 2, j / 2);
      const m = { lx, ly, q: unPart(IDLE, lx, ly), up: clamp((-ly - 20) / 60, 0, 1), v: j / (2 * G.nv), w: 1, att: 1, deg: 0, dead: false };
      // Thrown on: it comes down over him wide and high, falling.
      const [px, py] = placeOf(m, P);
      m.x = x + px * p.f * 1.3;
      m.y = y - 95 + (py + 95) * 1.3 - 34;
      m.px = m.x;
      m.py = m.y - 260 * H;
      at.set(i * 1000 + j, m);
      n.nodes.push(m);
    }
  }
  // The brass weights on the hem, where netwrap.js hangs them.
  for (let i = Math.max(1, Math.round(G.every / 2)); i < G.nu; i += G.every) {
    const m = id(2 * i, 2 * G.nv);
    if (m) Object.assign(m, { w: 0.3, brass: true });
  }
  n.links = [];
  const link = (a, b, hem = false) => {
    if (!a || !b) return;
    n.links.push({ a, b, hem, cut: false, L: Math.hypot(a.lx - b.lx, a.ly - b.ly) * 1.03 });
    a.deg++;
    b.deg++;
  };
  for (const [k, m] of at) {
    const i = Math.floor(k / 1000);
    const j = k % 1000;
    link(m, id(i + 1, j + 1));
    link(m, id(i + 1, j - 1));
    if (j === 0 || j === 2 * G.nv) link(m, id(i + 2, j), j === 2 * G.nv);
  }
  n.alive = n.nodes.length;
}

function step(n, p, x, y, now, P, disc) {
  const dt = clamp((now - n.last) / 1000, 0, 1 / 30);
  n.last = now;
  const a = (now - n.at) / 1000;
  if (!n.freed && (a >= FLING || (p.n <= 0 && a > 0.2))) fling(n, now, disc, p, y);
  if (!n.freed) {
    for (const m of n.nodes) {
      const [lx, ly] = placeOf(m, P);
      m.tx = x + lx * p.f;
      m.ty = y + ly;
    }
  }
  const saw = !n.freed && a >= STRAIN;
  n.acc += dt;
  while (n.acc >= H) {
    n.acc -= H;
    for (const m of n.nodes) {
      if (m.dead) continue;
      const pull = n.freed ? 0 : K * m.att;
      const damp = pull ? 0.955 : 0.999;
      const vx = (m.x - m.px) * damp;
      const vy = (m.y - m.py) * damp;
      m.px = m.x;
      m.py = m.y;
      m.x += vx + (pull ? pull * (m.tx - m.x) : 0) * H * H;
      m.y += vy + (GRAV + (pull ? pull * (m.ty - m.y) : 0)) * H * H;
      land(m);
      if (m.y > LAVA_Y) burn(n, m, now);
    }
    for (let it = 0; it < 3; it++) {
      for (const l of n.links) {
        const { a: A, b: B } = l;
        if (l.cut || A.dead || B.dead) continue;
        const dx = B.x - A.x;
        const dy = B.y - A.y;
        const d = Math.hypot(dx, dy);
        if (d <= l.L) continue;
        const k = (d - l.L) / d / (A.w + B.w);
        A.x += dx * k * A.w;
        A.y += dy * k * A.w;
        B.x -= dx * k * B.w;
        B.y -= dy * k * B.w;
      }
    }
    // The spinning disc shoves the mesh out of its way before its teeth bite.
    if (saw) {
      for (const m of n.nodes) {
        const dx = m.x - disc[0];
        const dy = m.y - disc[1];
        const d = Math.hypot(dx, dy);
        if (m.dead || d >= PUSH_R || d < 0.01) continue;
        m.x = disc[0] + (dx / d) * PUSH_R;
        m.y = disc[1] + (dy / d) * PUSH_R;
      }
    }
  }
  if (saw) cut(n, now, disc, clamp((a - STRAIN) / (SAW0 - STRAIN), 0, 1) * CUT_R);
  if (saw && !n.whine) {
    n.whine = 1;
    play('discwhine');
  }
}

// On a floor: no bounce (it's rope), dragged to a stop.
function land(m) {
  if (m.y < m.py) return;
  for (const l of PLATFORMS) {
    if (m.py <= l.y + 0.5 && m.y >= l.y && m.x > l.x && m.x < l.x + l.w) {
      m.y = l.y;
      m.py = l.y;
      m.px = m.x - (m.x - m.px) * 0.75;
      return;
    }
  }
}

function kill(n, m) {
  if (m.dead) return;
  m.dead = true;
  n.alive--;
}

function burn(n, m, now) {
  kill(n, m);
  if (now - (n.hiss ?? 0) > 260) {
    n.hiss = now;
    play('sizzle');
    fxBurst(m.x, LAVA_Y, 6, 3, MOLTEN, 2.5, 20, 0.25);
    fxSmoke(m.x, LAVA_Y - 6, 1, 0.8, STEAM);
  } else if (Math.random() < 0.2) fxBit(m.x, LAVA_Y - 2, rand(-1, 1), -rand(1, 2.5), MOLTEN[2], rand(1.2, 2), 18, 0.06);
}

// Every cord the teeth reach parts: its two ends spring loose (the knots there no longer held so hard to him), fibres fly.
function cut(n, now, [cx, cy], r) {
  if (r <= 0) return;
  for (const l of n.links) {
    const { a, b } = l;
    if (l.cut || a.dead || b.dead) continue;
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const t = clamp(((cx - a.x) * ex + (cy - a.y) * ey) / (ex * ex + ey * ey || 1), 0, 1);
    const hx = a.x + ex * t;
    const hy = a.y + ey * t;
    if (Math.hypot(cx - hx, cy - hy) > r) continue;
    part(n, l, hx, hy);
    if (a.brass || b.brass) fxBurst(hx, hy, 6, 4, ['#fff1c8', '#ffb83a'], 2, 12, 0.15);
    if (now - (n.grind ?? 0) > 260) {
      n.grind = now;
      play('discgrind');
    }
  }
}
function part(n, l, hx, hy) {
  l.cut = true;
  for (const m of [l.a, l.b]) {
    m.att *= 0.25;
    if (--m.deg <= 0) kill(n, m);
  }
  for (let k = 0; k < 3; k++) fxBit(hx, hy, rand(-1.8, 1.8), rand(-2.4, -0.3), FIBRE[k], rand(1, 2), rand(14, 26), 0.09);
}

// Torn off and thrown: each piece still held together by its ropes goes to its own side of the cut, aimed to clear the nearest
// edge of the floor he's on (the other side if that's much nearer), turning as it goes.
function fling(n, now, disc, p, y) {
  n.freed = now;
  play('discswing');
  // What the teeth didn't reach (up over his head) he rips with the disc's arm as he throws: the cut runs on through the crest.
  for (const l of n.links) {
    const { a, b } = l;
    if (l.cut || a.dead || b.dead || (a.x - disc[0]) * (b.x - disc[0]) > 0) continue;
    const t = (disc[0] - a.x) / (b.x - a.x || 1);
    part(n, l, disc[0], a.y + (b.y - a.y) * t);
  }
  const root = (m) => (m.r === m ? m : (m.r = root(m.r)));
  for (const m of n.nodes) m.r = m;
  for (const l of n.links) if (!l.cut && !l.a.dead && !l.b.dead) root(l.a).r = root(l.b);
  const pieces = new Map();
  for (const m of n.nodes) if (!m.dead) (pieces.get(root(m)) ?? pieces.set(root(m), []).get(root(m))).push(m);
  for (const ms of pieces.values()) {
    const cx = ms.reduce((s, m) => s + m.x, 0) / ms.length;
    const cy = ms.reduce((s, m) => s + m.y, 0) / ms.length;
    let side = Math.sign(cx - disc[0]) || -p.f;
    const fl = PLATFORMS.find((l) => Math.abs(l.y - y) < 8 && cx > l.x && cx < l.x + l.w);
    const far = (s) => (fl ? Math.abs((s > 0 ? fl.x + fl.w : fl.x) - cx) + 80 : 300);
    if (far(side) > 720 && far(-side) < far(side)) side = -side;
    const vy = -rand(480, 560);
    const drop = Math.max(0, (fl ? fl.y : y) - cy);
    const t = (-vy + Math.sqrt(vy * vy + 2 * GRAV * drop)) / GRAV;
    const vx = side * clamp(far(side) / t, 220, 1150);
    const w = side * rand(3, 5);
    for (const m of ms) {
      m.px = m.x - (vx - w * (m.y - cy)) * H;
      m.py = m.y - (vy + w * (m.x - cx)) * H;
    }
  }
}

function paint(g, n, now) {
  const fade = n.freed ? clamp((GONE_MS - (now - n.freed)) / 600, 0, 1) : 1;
  if (fade <= 0) return;
  const bands = [[], [], [], []];
  const hem = [];
  const ends = [];
  for (const l of n.links) {
    const { a, b } = l;
    if (a.dead || b.dead) continue;
    if (l.cut) {
      // The cut ends: a short frayed length off each knot, drooping.
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const s = Math.min(7, d * 0.4) / d;
      ends.push([a, a.x + (b.x - a.x) * s, a.y + (b.y - a.y) * s + 2], [b, b.x + (a.x - b.x) * s, b.y + (a.y - b.y) * s + 2]);
    } else if (l.hem) hem.push(l);
    else bands[(a.y + b.y) / 2 > LAVA_Y - 26 ? 3 : (a.v + b.v) / 2 < 0.3 ? 0 : (a.v + b.v) / 2 < 0.72 ? 1 : 2].push(l);
  }
  const links = (list) => {
    for (const { a, b } of list) {
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
    }
  };
  const frays = () => {
    for (const [m, x, y] of ends) {
      g.moveTo(m.x, m.y);
      g.lineTo(x, y);
    }
  };
  const all = () => {
    bands.forEach(links);
    links(hem);
    frays();
  };
  g.save();
  g.globalAlpha = fade;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // Its shadow on him while it's on him, the cord's dark edge, the hemp.
  if (!n.freed) {
    g.save();
    g.translate(0.6, 1.4);
    g.strokeStyle = 'rgba(6,4,2,.25)';
    g.lineWidth = 2.8;
    g.beginPath();
    all();
    g.stroke();
    g.restore();
  }
  g.strokeStyle = LINE_D;
  g.lineWidth = 2.3;
  g.beginPath();
  all();
  g.stroke();
  g.lineWidth = 1.1;
  bands.forEach((list, k) => {
    if (!list.length) return;
    g.strokeStyle = LIT[k];
    g.beginPath();
    links(list);
    g.stroke();
  });
  g.strokeStyle = '#d8c799';
  g.beginPath();
  frays();
  g.stroke();
  // The hem: a heavier rope.
  for (const [w, c] of [[3.6, LINE_D], [1.9, '#cdb889']]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    links(hem);
    g.stroke();
  }
  // The knots, and the brass weights.
  for (const [r, c, o] of [[1.5, '#2b1f10', 0], [0.85, '#c8b37e', -0.2]]) {
    g.fillStyle = c;
    g.beginPath();
    for (const m of n.nodes) {
      if (m.dead || m.brass) continue;
      g.moveTo(m.x + o + r, m.y + o);
      g.arc(m.x + o, m.y + o, r, 0, Math.PI * 2);
    }
    g.fill();
  }
  for (const m of n.nodes) {
    if (m.dead || !m.brass) continue;
    for (const [rx, ry, c, o] of [[3.8, 3.1, '#3a2a12', 0], [2.7, 2.1, '#b8913e', -0.3], [0.9, 0.6, 'rgba(255,236,170,.75)', -1.1]]) {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(m.x + o, m.y + o, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}
