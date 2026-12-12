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


// ---------- The rig (Dec 9, Adrian: "you should see my character really walking on the cage and try to rock it, use physics; the chain
// physics looks bad, unreal"): one system, not a rigid pendulum with a chain drawn after it. The chain's links, the cage (a rigid box on
// its ring, free to tip on it) and you (a weight on its floor, walking against it with your feet's friction) are particles under one
// gravity, solved together (position based dynamics, Müller et al. 2007). What makes a loaded chain read as real: it can't stretch (a
// long range limit from the pulley to the ring, so the heavy cage never pulls the light links apart), it goes taut under the load and
// only waves when the load lets it go slack, and it bends only at its links. Small fixed steps (1/240 s) rather than many passes keep a
// heavy cage on light links steady; the picture is drawn between the last two steps, so it never judders at any frame rate. Rocking it
// is your own weight: walking pushes the cage the other way, the cage tips toward the side you stand on, and running into its bars
// hands it your momentum; done in time with the swing, that pumps it. Every number mine.
const H = 1 / 240;
const GRAV = 900;
// Masses (kept within ten times of each other: the solver's weak spot is a heavy body on light links).
const M_LINK = 0.6;
const M_RING = 1.5;
// Dec 13 (Adrian: "it looks weightless because swinging is so easy"): the cage three times heavier (2 was), so your weight moves it
// less; with PUMP 110 (240 was) and DRAG 0.1 (0.06) good timing gets 4 hits in about 15 s, the first in about 7; holding D about 22.
const M_CORNER = 6;
const M_YOU = 5;
// Your feet: how fast you walk across the floor, how hard they can push (friction), how far your middle stays off the bars.
const WALK = 92;
const MU = 0.95;
const BODY = 11;
// The leg drive (px/s²): walking with the swing pushes it on. Walking alone inside a hung box barely pumps it (under 5° in a minute, the
// self-check), so the push your legs give counts for more than the bare physics would: the game's one assist. Dec 9 (Adrian: "so hard
// to swing"): it pumps up against the bars too (it did nothing while you were pinned there, so holding one key never got there), and the
// cage no longer tumbles on its ring (`tipLimit`), which ate the swing: any pressing that goes with it, even holding D, gets the three
// hits in about 9 s, a swing apart, the first in about 4 (self-check in the scratch notes: with the swing, late, hold D, mashing, wall to wall).
const PUMP = 110;
// Air and the pulley's friction, a second.
const DRAG = 0.1;
// The tank's iron and the floor: how much of an impact comes back.
const BOUNCE = 0.32;
// How far the cage may tip off the chain's line (rad).
const TIP = 0.3;
const FLOOR_BOUNCE = 0.18;

export function makeRig({ pulley, len, w, h, ring, n = 14 }) {
  // The cage's own frame: x along its floor from its front face's middle, y down from its foot. Its corners stand round the ring's x (the
  // ring sits at the box's middle depth), so it hangs level when empty.
  const rx = ring[0];
  const ry = ring[1];
  const P = (x, y, m) => ({ x, y, px: x, py: y, vx: 0, vy: 0, w: m ? 1 / m : 0, lx: x, ly: y });
  const top = { x: pulley.x, y: pulley.y };
  const ringAt = { x: pulley.x, y: pulley.y + len };
  const ox = ringAt.x - rx;
  const oy = ringAt.y - ry;
  const links = Array.from({ length: n }, (_, i) => P(pulley.x, pulley.y + (len * i) / (n - 1), i === 0 ? 0 : i === n - 1 ? M_RING : M_LINK));
  const R = links[n - 1];
  const BL = P(ox + rx - w / 2, oy, M_CORNER);
  const BR = P(ox + rx + w / 2, oy, M_CORNER);
  const TR = P(ox + rx + w / 2, oy - h, M_CORNER);
  const TL = P(ox + rx - w / 2, oy - h, M_CORNER);
  const body = [BL, BR, TR, TL, R];
  const you = P(ox, oy - 4, M_YOU);
  const all = [...links, BL, BR, TR, TL, you];
  const seg = len / (n - 1);
  // Every pair of the body's points held at its length: a box that can't fold, the ring a fixed part of it.
  const rigid = [];
  for (let i = 0; i < body.length; i++) for (let j = i + 1; j < body.length; j++) rigid.push([body[i], body[j], Math.hypot(body[j].x - body[i].x, body[j].y - body[i].y)]);
  let hung = true;
  let onFloor = true;
  let wall = null;
  let floor = null;
  let acc = 0;
  let dir = 0;
  const events = [];
  // Your foot's place on the floor, in the cage's frame, and how fast you're going across it.
  let s = 0;
  let sv = 0;
  let pressing = 0;

  // The cage's frame from its two feet: origin (its front face's foot middle), along (u), down (v).
  const frame = (bl = BL, br = BR) => {
    const dx = br.x - bl.x;
    const dy = br.y - bl.y;
    const d = Math.hypot(dx, dy) || 1;
    const u = [dx / d, dy / d];
    const o = [(bl.x + br.x) / 2 - u[0] * rx, (bl.y + br.y) / 2 - u[1] * rx];
    return { o, u, v: [-u[1], u[0]] };
  };
  // Pull a pair of points to a length (`max`: only if they're further apart, a chain link).
  function dist(a, b, L, max) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.hypot(dx, dy) || 1e-6;
    if (max && d <= L) return;
    const W = a.w + b.w;
    if (!W) return;
    const k = (d - L) / d / W;
    a.x += dx * k * a.w;
    a.y += dy * k * a.w;
    b.x -= dx * k * b.w;
    b.y -= dy * k * b.w;
  }
  // Your feet held on the floor between the bars; the cage takes the push back, shared between its two feet by where you stand.
  function feet() {
    const f = frame();
    const lo = -w / 2 + BODY;
    const hi = w / 2 - BODY;
    const ds = (you.x - f.o[0]) * f.u[0] + (you.y - f.o[1]) * f.u[1];
    const sc = Math.max(lo, Math.min(hi, ds));
    const tx = f.o[0] + f.u[0] * sc - f.v[0] * 4;
    const ty = f.o[1] + f.u[1] * sc - f.v[1] * 4;
    const t = (sc - (rx - w / 2)) / w;
    const W = you.w + (1 - t) * (1 - t) * BL.w + t * t * BR.w;
    const ex = tx - you.x;
    const ey = ty - you.y;
    you.x += (ex * you.w) / W;
    you.y += (ey * you.w) / W;
    BL.x -= (ex * (1 - t) * BL.w) / W;
    BL.y -= (ey * (1 - t) * BL.w) / W;
    BR.x -= (ex * t * BR.w) / W;
    BR.y -= (ey * t * BR.w) / W;
    return t;
  }
  // Dec 9 (Adrian: "cage bugging"): the box tumbled on its ring, up to 85° (on its side). It hangs from the ring now and tips with the
  // chain, never more than TIP off the chain's line: turned back about the ring, you with it.
  function tipLimit() {
    // The chain's line from the pulley (its last link flips about when the chain goes slack); a little at a time, never a jump.
    const chain = Math.atan2(R.x - top.x, R.y - top.y);
    const rot = Math.atan2(BR.y - BL.y, BR.x - BL.x);
    const dev = Math.atan2(Math.sin(rot + chain), Math.cos(rot + chain));
    const over = Math.max(-0.02, Math.min(0.02, dev - Math.max(-TIP, Math.min(TIP, dev))));
    if (Math.abs(over) < 1e-5) return;
    const c = Math.cos(-over);
    const sn = Math.sin(-over);
    for (const p of [BL, BR, TR, TL, ...(onFloor ? [you] : [])]) {
      const dx = p.x - R.x;
      const dy = p.y - R.y;
      p.x = R.x + dx * c - dy * sn;
      p.y = R.y + dx * sn + dy * c;
    }
  }
  function substep() {
    for (const p of all) {
      p.lx = p.x;
      p.ly = p.y;
      if (!p.w) continue;
      p.vy += GRAV * H;
      const d = 1 - DRAG * H;
      p.vx *= d;
      p.vy *= d;
      p.px = p.x;
      p.py = p.y;
      // Its speed going in, for how hard it hits what stops it.
      p.ivx = p.vx;
      p.ivy = p.vy;
      p.x += p.vx * H;
      p.y += p.vy * H;
    }
    links[0].x = links[0].px = top.x;
    links[0].y = links[0].py = top.y;
    // Only while you're walking (pinned on the bars, holding a key does nothing), and only the way the chain is already swinging.
    if (hung && onFloor && dir && Math.abs(R.x - top.x) < len * 0.72 && (Math.sign(R.vx) === dir || Math.abs(R.vx) < 12)) for (const p of [...body, you]) p.x += dir * PUMP * H * H;
    let t = 0.5;
    const hitWall = new Set();
    const hitFloor = new Set();
    for (let it = 0; it < 4; it++) {
      if (hung) {
        for (let i = 1; i < n; i++) dist(links[i - 1], links[i], seg, true);
        // The long range limit: the ring never further from the pulley than the chain is long.
        const dx = R.x - top.x;
        const dy = R.y - top.y;
        const d = Math.hypot(dx, dy);
        if (d > len) (R.x = top.x + (dx / d) * len), (R.y = top.y + (dy / d) * len);
      } else for (let i = 1; i < n - 1; i++) dist(links[i - 1], links[i], seg, true);
      for (const [a, b, L] of rigid) dist(a, b, L, false);
      if (hung) tipLimit();
      if (onFloor) t = feet();
      // The tank's face: nothing of the cage goes into it.
      if (wall)
        for (const p of body)
          if (p.x > wall.x && p.y > wall.top && p.y < wall.bot) (p.x = wall.x), hitWall.add(p);
      if (floor !== null) {
        for (const p of [...body, ...links.slice(1)])
          if (p.y > floor) (p.y = floor), hitFloor.add(p);
        if (!onFloor && you.y > floor) (you.y = floor), hitFloor.add(you);
      }
    }
    for (const p of all) {
      if (!p.w) continue;
      p.vx = (p.x - p.px) / H;
      p.vy = (p.y - p.py) / H;
    }
    // The bounce off the tank, and how hard it was hit (the fastest corner going in).
    let hit = 0;
    let hy = 0;
    for (const p of hitWall) {
      if (p.ivx > hit) (hit = p.ivx), (hy = p.y);
      p.vx = -Math.max(0, p.ivx) * BOUNCE;
    }
    if (hit > 0) events.push({ k: 'wall', v: hit, y: hy });
    // On the floor: a little bounce, and it scrapes to a stop.
    let thud = 0;
    for (const p of hitFloor) {
      if (p.ivy > thud) thud = p.ivy;
      p.vy = -Math.max(0, p.ivy) * FLOOR_BOUNCE;
      p.vx *= 0.55;
    }
    if (thud > 120) events.push({ k: 'floor', v: thud, you: hitFloor.has(you) });
    // Your feet against the floor, a velocity pass: walking is friction pushing you one way and the cage the other.
    if (onFloor) {
      const f = frame();
      const fvx = (1 - t) * BL.vx + t * BR.vx;
      const fvy = (1 - t) * BL.vy + t * BR.vy;
      const rel = (you.vx - fvx) * f.u[0] + (you.vy - fvy) * f.u[1];
      const ds = (you.x - f.o[0]) * f.u[0] + (you.y - f.o[1]) * f.u[1];
      // Up against the bars, still pushing that way: a shove, not a walk.
      const atBars = (dir > 0 && ds >= w / 2 - BODY - 0.5) || (dir < 0 && ds <= -w / 2 + BODY + 0.5);
      const want = atBars ? rel : dir * WALK;
      const most = MU * GRAV * H;
      const dv = Math.max(-most, Math.min(most, want - rel));
      const W = you.w + (1 - t) * (1 - t) * BL.w + t * t * BR.w;
      const J = dv / W;
      you.vx += f.u[0] * J * you.w;
      you.vy += f.u[1] * J * you.w;
      BL.vx -= f.u[0] * J * BL.w * (1 - t);
      BL.vy -= f.u[1] * J * BL.w * (1 - t);
      BR.vx -= f.u[0] * J * BR.w * t;
      BR.vy -= f.u[1] * J * BR.w * t;
      // How hard you met the bars this step (for the brace and the sound).
      if (Math.abs(ds) >= w / 2 - BODY - 0.5 && Math.abs(sv) > 40 && Math.sign(sv) === Math.sign(ds)) events.push({ k: 'bars', v: Math.abs(sv), side: Math.sign(ds) });
      s = ds;
      sv = rel;
      pressing = atBars ? dir : 0;
    }
  }
  // A pose between the last two steps.
  const at = (p, a) => [p.lx + (p.x - p.lx) * a, p.ly + (p.y - p.ly) * a];

  return {
    // dt in ms; walk -1, 0 or 1. Returns what happened in it (hits on the tank and the floor, you meeting the bars).
    step(dt, walk) {
      dir = walk;
      events.length = 0;
      acc += Math.min(0.1, dt / 1000);
      while (acc >= H) {
        substep();
        acc -= H;
      }
      return events;
    },
    setWall(x, top, bot) {
      wall = { x, top, bot };
    },
    setFloor(y) {
      floor = y;
    },
    // The shackle gives: the cage and you fall; the chain swings on free.
    snap() {
      hung = false;
      R.w = 1 / M_RING;
      const kink = links[n - 2];
      kink.vx -= 60;
    },
    // You, off the floor (out of the burst cage): a free weight from here, going this fast (the cage has just stopped dead under you).
    release(vx, vy) {
      onFloor = false;
      you.vx = vx;
      you.vy = vy;
    },
    // An impact that eats the motion: the cage's and yours times k.
    damp(k) {
      for (const p of [...body, you]) (p.vx *= k), (p.vy *= k);
    },
    // A turn on the cage about its middle, rad/s (clockwise on screen positive).
    spin(w) {
      const cx = (BL.x + BR.x + TR.x + TL.x) / 4;
      const cy = (BL.y + BR.y + TR.y + TL.y) / 4;
      for (const p of onFloor ? [...body, you] : body) (p.vx += -(p.y - cy) * w), (p.vy += (p.x - cx) * w);
    },
    // A push on the whole cage (the water out of the split), px/s.
    shove(vx, vy) {
      for (const p of body) (p.vx += vx), (p.vy += vy);
      if (onFloor) (you.vx += vx), (you.vy += vy);
    },
    // Where it all is, between steps: the cage's frame (foot middle, turn), its ring, you (feet, how far across, how fast, pushing).
    pose() {
      const a = acc / H;
      const bl = at(BL, a);
      const br = at(BR, a);
      const f = frame({ x: bl[0], y: bl[1] }, { x: br[0], y: br[1] });
      const yp = at(you, a);
      return {
        x: f.o[0],
        y: f.o[1],
        rot: Math.atan2(f.u[1], f.u[0]),
        ring: at(R, a),
        you: { x: yp[0], y: yp[1], s, v: sv, push: pressing, down: !onFloor },
        vx: (BL.vx + BR.vx) / 2,
        vy: (BL.vy + BR.vy) / 2,
        rvx: R.vx,
        swing: Math.atan2(R.x - top.x, R.y - top.y),
      };
    },
    // Straight to a pose: the cage hung at this chain angle, still (the run's dev link).
    setSwing(th) {
      const dx = Math.sin(th) * len;
      const dy = Math.cos(th) * len - len;
      links.forEach((p, i) => {
        const u = i / (n - 1);
        p.x = p.px = p.lx = pulley.x + Math.sin(th) * len * u;
        p.y = p.py = p.ly = pulley.y + Math.cos(th) * len * u;
        p.vx = p.vy = 0;
      });
      for (const p of [BL, BR, TR, TL, you]) {
        p.x = p.px = p.lx = p.x + dx;
        p.y = p.py = p.ly = p.y + dy;
        p.vx = p.vy = 0;
      }
    },
    // Iron links between the last two steps, every other one turned edge on; each link a rigid piece, bending only where they join.
    draw(g) {
      const a = acc / H;
      const last = hung ? n : n - 1;
      let q = at(links[0], a);
      for (let i = 1; i < last; i++) {
        const b = at(links[i], a);
        const ang = Math.atan2(b[1] - q[1], b[0] - q[0]);
        const L = Math.hypot(b[0] - q[0], b[1] - q[1]);
        g.save();
        g.translate((q[0] + b[0]) / 2, (q[1] + b[1]) / 2);
        g.rotate(ang);
        const flat = i % 2;
        // Its shadow side under, the iron, a lit edge along the top.
        g.strokeStyle = '#0c0b0a';
        g.lineWidth = flat ? 4.4 : 5.4;
        g.beginPath();
        g.ellipse(0, 0, L * 0.66, flat ? 3.4 : 0.9, 0, 0, TAU);
        g.stroke();
        g.strokeStyle = flat ? '#7d776c' : '#9a9286';
        g.lineWidth = flat ? 1.8 : 2.4;
        g.stroke();
        if (flat) {
          g.strokeStyle = 'rgba(255,236,206,.35)';
          g.lineWidth = 0.8;
          g.beginPath();
          g.ellipse(0, -0.6, L * 0.6, 2.6, 0, Math.PI * 1.1, Math.PI * 1.9);
          g.stroke();
        }
        g.restore();
        q = b;
      }
    },
    // For the self-check.
    _: { links, body, you, top },
  };
}
