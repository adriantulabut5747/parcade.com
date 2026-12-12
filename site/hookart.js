// Mech William's crane hooks, drawn (Dec 10, later; Adrian: "chain is just a straight line, no animations, no physics, looks cheap").
// Mine: each chain a run of real links on a Verlet rope (Jakobsen relaxation: integrate, then pull every link back to its length a few
// times), pinned to its trolley, pulled to where the room says its hook is (mechhook.js), held at your hands while you hang, so it lags,
// bows and whips; links alternate face-on and edge-on, lit from above; a trolley on the runway; a forged crane hook on a brass swivel
// with its latch; the chain's shadow on the wall behind. Your body hangs from your hands along the chain and trails it on a spring, so
// the legs swing through at each turn. The room's angles are eased between its steps.
import { HAND, HOOKS } from './mechhook.js';

// The bay's steel and brass (workbench.js ST, BRS).
const ST = ['#0e0f12', '#1c1e23', '#2e3137', '#484c52', '#767a80'];
const BRS = ['#422e12', '#745422', '#a8803c', '#d6b064'];
const INK = '#0b0a0a';
// Links along the chain; the hook from its shackle down to where your hands go (its bend).
const N = 14;
const HK = 50;
const LINK = 7;
// Gravity per 120th of a second (the game's 1.6 px a step at 30 steps a second), how much speed a link keeps, relaxation passes, the
// pull toward where the room has the hook, the slack in the chain.
const SUB = 1000 / 120;
const GRAV = 1440 / (120 * 120);
const KEEP = 0.988;
const PASSES = 24;
const PULL = 0.22;
// How hard a chain is drawn back to the straight line between its ends each 120th: a loaded chain is taut, a free one only nearly.
const TAUT = { held: 0.3, free: 0.06 };
const SLACK = 1.004;

let chains = null;
// The hooks drawn: Mech William's, or the Garage's (Area 13, Dec 10: the same chains and hooks there, its own trolleys baked in its art).
let hooks = HOOKS;
let lastNow = 0;
let held = null;
// The body's hang: its angle and turn speed (rad, rad/s).
const body = { a: 0, v: 0 };

const lerp = (a, b, t) => a + (b - a) * t;

// A rope of N points hanging straight down C from (x, top).
export const newRope = (x, top, C) =>
  Array.from({ length: N }, (_, i) => {
    const y = top + (C * i) / (N - 1);
    return { x, y, px: x, py: y };
  });
function reset() {
  chains = hooks.map(([x, top, L]) => newRope(x, top, L - HK));
}
// One rope's 120ths (Dec 12: the Garage's cables hang on it too, garage.js): its end pulled toward `pull` (null: held by `pins`), the
// links relaxed to C, then drawn toward the straight line from (x, top) to its end, taut when held.
export function ropeStep(pts, x, top, C, pins, pull, subs) {
  const k0 = pull ? TAUT.free : TAUT.held;
  for (let s = 0; s < subs; s++) {
    if (pull) {
      const e = pts[N - 1];
      e.x += (pull[0] - e.x) * PULL;
      e.y += (pull[1] - e.y) * PULL;
    }
    relax(pts, (C / (N - 1)) * SLACK, pins);
    const e = pts[N - 1];
    for (let i = 1; i < N - 1; i++) {
      const u = i / (N - 1);
      const p = pts[i];
      p.x += (x + (e.x - x) * u - p.x) * k0;
      p.y += (top + (e.y - top) * u - p.y) * k0;
    }
  }
}
// The pins for a rope held at r down it (hands at its end once r reaches C, less `hook` for a hook under the hands).
export function ropePins(x, top, C, th, r, hook = 0) {
  const sx = Math.sin(th);
  const sy = Math.cos(th);
  const hx = x + sx * r;
  const hy = top + sy * r;
  const pins = new Map([[0, [x, top]]]);
  if (r >= C + hook - 3) pins.set(N - 1, [hx - sx * hook, hy - sy * hook]);
  else pins.set(Math.max(1, Math.min(N - 1, Math.round(((N - 1) * r) / C))), [hx, hy]);
  return pins;
}
export const ROPE_SUB = SUB;

// One 120th of a second: links fall and coast, then are pulled back to length; pins hold their spots.
function relax(pts, rest, pins) {
  for (let i = 1; i < N; i++) {
    const p = pts[i];
    if (pins.has(i)) continue;
    const vx = (p.x - p.px) * KEEP;
    const vy = (p.y - p.py) * KEEP;
    p.px = p.x;
    p.py = p.y;
    p.x += vx;
    p.y += vy + GRAV;
  }
  for (let k = 0; k < PASSES; k++) {
    for (const [i, [x, y]] of pins) Object.assign(pts[i], { x, y });
    for (let i = 0; i < N - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      const f = (d - rest) / d;
      const fa = i === 0 || pins.has(i) ? 0 : pins.has(i + 1) ? 1 : 0.5;
      const fb = pins.has(i + 1) ? 0 : 1 - fa;
      a.x += dx * f * fa;
      a.y += dy * f * fa;
      b.x -= dx * f * fb;
      b.y -= dy * f * fb;
    }
  }
  for (const [i, [x, y]] of pins) Object.assign(pts[i], { x, y });
}

// hk: the room's hooks now; was: a step before; mix: how far between them.
function stepChains(hk, was, mix, now, off) {
  if (!chains) reset();
  let dt = now - lastNow;
  lastNow = now;
  if (!(dt > 0) || dt > 250) {
    reset();
    dt = SUB;
  }
  const same = was && was.on === hk.on;
  held = null;
  const subs = Math.min(4, Math.max(1, Math.round(dt / SUB)));
  hooks.forEach(([x, top, L], k) => {
    const th = (was?.th ? lerp(was.th[k], hk.th[k], mix) : hk.th[k]) / 1000;
    const C = L - HK;
    const sx = Math.sin(th);
    const sy = Math.cos(th);
    const pts = chains[k];
    let pins = new Map([[0, [x, top]]]);
    let pull = [x + sx * C, top + sy * C];
    if (hk.on === k) {
      const r = (same ? lerp(was.r, hk.r, mix) : hk.r) / 10;
      held = { k, x: x + sx * r + off[0], y: top + sy * r + off[1], th };
      // On the hook: its shackle just over your hands. Still sliding down: your hands on the chain, the hook hanging below them.
      pins = ropePins(x, top, C, th, r, HK);
      pull = null;
    }
    ropeStep(pts, x, top, C, pins, pull, subs);
  });
  // The body trails the chain at your hands on a spring: a little behind on the way, swinging through at each turn.
  if (held) {
    const want = -held.th;
    const t = Math.min(dt, 50) / 1000;
    body.v += (70 * (want - body.a) - 7 * body.v) * t;
    body.a += body.v * t;
    // Never more than a little off the chain: the arms are straight up it.
    if (Math.abs(body.a - want) > 0.22) {
      body.a = want + Math.sign(body.a - want) * 0.22;
      body.v *= 0.5;
    }
    held.rot = body.a;
  } else {
    body.a = 0;
    body.v = 0;
  }
}

// Where your hands are on the hook you hang from this frame and how your body hangs (client.js draws you there), or null.
export const heldAt = () => held;

// ---------- The pieces, baked once ----------
const sprites = {};
function bake(key, w, h, ox, oy, paint) {
  if (sprites[key]) return sprites[key];
  const S = 3;
  const c = document.createElement('canvas');
  c.width = w * S;
  c.height = h * S;
  const g = c.getContext('2d');
  g.scale(S, S);
  g.translate(ox, oy);
  paint(g);
  return (sprites[key] = { c, w, h, ox, oy });
}
const put = (g, s, x, y, a) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.drawImage(s.c, -s.ox, -s.oy, s.w, s.h);
  g.restore();
};

// A link face on: an oval ring along the chain, lit on its upper left, its hole dark. Edge on: a short thick bar with a lit edge.
const ringLink = () =>
  bake('ring', 12, 8, 6, 4, (g) => {
    g.lineWidth = 3.4;
    g.strokeStyle = INK;
    g.beginPath();
    g.ellipse(0, 0, 4.6, 2.5, 0, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 1.7;
    g.strokeStyle = ST[3];
    g.stroke();
    g.strokeStyle = ST[4];
    g.lineWidth = 0.8;
    g.beginPath();
    g.ellipse(0, 0, 4.6, 2.5, 0, Math.PI * 1.05, Math.PI * 1.7);
    g.stroke();
  });
const barLink = () =>
  bake('bar', 12, 6, 6, 3, (g) => {
    g.lineCap = 'round';
    g.lineWidth = 3.2;
    g.strokeStyle = INK;
    g.beginPath();
    g.moveTo(-4.4, 0);
    g.lineTo(4.4, 0);
    g.stroke();
    g.lineWidth = 1.5;
    g.strokeStyle = ST[2];
    g.stroke();
    g.lineWidth = 0.7;
    g.strokeStyle = ST[4];
    g.beginPath();
    g.moveTo(-3.6, -0.5);
    g.lineTo(3.2, -0.5);
    g.stroke();
  });
// The hook, its shackle at the origin, hanging down +y, the bay's wall hooks' make (longbay.js drawHooks) on the play line: a shackle, a
// sheave block of two cheek plates round a brass pin, a brass swivel collar, the shank, a forged C turning up on the left with a tapered
// point and its latch. Your hands go in its bend, HK down.
const hookPiece = () =>
  bake('hook', 44, 64, 22, 5, (g) => {
    const stroke = (w, c, path) => {
      g.lineWidth = w;
      g.strokeStyle = c;
      g.beginPath();
      path();
      g.stroke();
    };
    stroke(3.4, INK, () => g.ellipse(0, 0.5, 3, 3.6, 0, 0, Math.PI * 2));
    stroke(1.6, ST[3], () => g.ellipse(0, 0.5, 3, 3.6, 0, 0, Math.PI * 2));
    // The block: dark cheek plates, lit from above, the pin brass with a glint.
    g.fillStyle = INK;
    g.beginPath();
    g.roundRect(-12, 3, 24, 26, 6);
    g.fill();
    // Safety yellow, as real crane blocks are, worn: the hooks you can take apart from the wall's grey ones.
    const lg = g.createLinearGradient(0, 4, 0, 28);
    lg.addColorStop(0, '#c9a13e');
    lg.addColorStop(0.4, '#a88228');
    lg.addColorStop(1, '#6e5418');
    g.fillStyle = lg;
    g.beginPath();
    g.roundRect(-10.4, 4.6, 20.8, 22.8, 4.6);
    g.fill();
    g.fillStyle = 'rgba(255,236,190,.3)';
    g.fillRect(-8.6, 5.4, 17.2, 1.2);
    // Two black hazard bars across its foot, and the paint worn off its corners.
    g.save();
    g.beginPath();
    g.roundRect(-10.4, 19.5, 20.8, 7.9, [0, 0, 4.6, 4.6]);
    g.clip();
    g.fillStyle = INK;
    for (let x = -14; x < 12; x += 6.2) {
      g.beginPath();
      g.moveTo(x, 27.4);
      g.lineTo(x + 3.1, 27.4);
      g.lineTo(x + 8.1, 19.5);
      g.lineTo(x + 5, 19.5);
      g.fill();
    }
    g.restore();
    g.fillStyle = ST[2];
    g.fillRect(-10.4, 4.6, 2.4, 2.4);
    g.fillRect(8, 25, 2.4, 2.4);
    for (const [x, y] of [[-7, 8], [7, 8], [-7, 24], [7, 24]]) {
      g.fillStyle = ST[0];
      g.beginPath();
      g.arc(x, y, 1.2, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = INK;
    g.beginPath();
    g.arc(0, 16, 4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = BRS[2];
    g.beginPath();
    g.arc(0, 16, 2.8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(255,236,206,.45)';
    g.beginPath();
    g.arc(-0.9, 15.1, 1.1, 0, Math.PI * 2);
    g.fill();
    // Swivel collar.
    g.fillStyle = INK;
    g.beginPath();
    g.roundRect(-5, 28, 10, 6, 2);
    g.fill();
    g.fillStyle = BRS[1];
    g.fillRect(-3.8, 29, 7.6, 4);
    g.fillStyle = BRS[3];
    g.fillRect(-3, 29.4, 1.6, 3.2);
    // Shank and C.
    const C = [-5, HK - 7];
    const R = 8;
    const hook = () => {
      g.moveTo(0, 33);
      g.lineTo(0, C[1] - 1);
      g.arc(C[0], C[1], R - 2.5, 0, Math.PI * 0.98, false);
      g.lineTo(C[0] - R + 2.6, C[1] - 7);
    };
    g.lineCap = 'round';
    g.lineJoin = 'round';
    stroke(9, INK, hook);
    stroke(5.6, ST[2], hook);
    stroke(1.4, ST[4], () => {
      g.moveTo(-1.4, 35);
      g.lineTo(-1.4, C[1] - 2);
    });
    stroke(1.8, ST[1], () => g.arc(C[0], C[1], R - 0.3, Math.PI * 0.15, Math.PI * 0.85, false));
    g.fillStyle = INK;
    g.beginPath();
    g.moveTo(C[0] - R - 2, C[1] - 7);
    g.lineTo(C[0] - R + 2.4, C[1] - 13);
    g.lineTo(C[0] - R + 6.2, C[1] - 7);
    g.fill();
    g.fillStyle = ST[2];
    g.beginPath();
    g.moveTo(C[0] - R + 0.4, C[1] - 7.5);
    g.lineTo(C[0] - R + 2.4, C[1] - 10.6);
    g.lineTo(C[0] - R + 4.2, C[1] - 7.5);
    g.fill();
    stroke(1.8, INK, () => {
      g.moveTo(-0.5, 36);
      g.lineTo(C[0] - R + 2.6, C[1] - 9);
    });
    stroke(0.8, BRS[2], () => {
      g.moveTo(-0.5, 36);
      g.lineTo(C[0] - R + 2.6, C[1] - 9);
    });
  });
// The near side of the hook's bend, laid over your fists while you hang so they're seen to close round it (same origin as hookPiece).
const hookFront = () =>
  bake('hookfront', 44, 64, 22, 5, (g) => {
    const C = [-5, HK - 7];
    const R = 8;
    g.lineCap = 'round';
    for (const [w, c] of [[9, INK], [5.6, ST[2]]]) {
      g.lineWidth = w;
      g.strokeStyle = c;
      g.beginPath();
      g.arc(C[0], C[1], R - 2.5, Math.PI * 0.2, Math.PI * 0.8, false);
      g.stroke();
    }
    g.lineWidth = 1.6;
    g.strokeStyle = ST[1];
    g.beginPath();
    g.arc(C[0], C[1], R - 0.3, Math.PI * 0.3, Math.PI * 0.7, false);
    g.stroke();
  });

// The trolley on the runway: a dark carriage on two wheels, a brass sheave pin.
const trolley = () =>
  bake('trolley', 40, 22, 20, 14, (g) => {
    g.fillStyle = INK;
    g.beginPath();
    g.roundRect(-15, -9, 30, 13, 3);
    g.fill();
    g.fillStyle = ST[2];
    g.beginPath();
    g.roundRect(-13.5, -7.6, 27, 10.2, 2);
    g.fill();
    g.fillStyle = ST[3];
    g.fillRect(-13, -7.2, 26, 1.4);
    for (const x of [-9, 9]) {
      g.fillStyle = INK;
      g.beginPath();
      g.arc(x, -10, 4.2, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = ST[3];
      g.beginPath();
      g.arc(x, -10, 2.7, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = INK;
    g.beginPath();
    g.arc(0, 1, 3.4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = BRS[2];
    g.beginPath();
    g.arc(0, 1, 2, 0, Math.PI * 2);
    g.fill();
  });

// The hoist under William's cab (hook 2): a short drum bolted to its underside, the chain off its middle.
const hoist = () =>
  bake('hoist', 36, 16, 18, 10, (g) => {
    g.fillStyle = INK;
    g.beginPath();
    g.roundRect(-14, -10, 28, 12, 3);
    g.fill();
    g.fillStyle = ST[2];
    g.beginPath();
    g.roundRect(-12.6, -8.8, 25.2, 9.6, 2);
    g.fill();
    g.fillStyle = ST[3];
    g.fillRect(-12, -8.4, 24, 1.3);
    for (const x of [-9, 9]) {
      g.fillStyle = BRS[1];
      g.fillRect(x - 1.4, -9.6, 2.8, 11);
    }
    g.fillStyle = ST[1];
    for (let x = -6; x <= 6; x += 3) g.fillRect(x - 0.5, -7, 1, 7);
    g.fillStyle = INK;
    g.fillRect(-2.5, 0, 5, 3);
  });

// The links along a chain's points, each turned along its own stretch.
function links(g, pts) {
  const ring = ringLink();
  const bar = barLink();
  let n = 0;
  let s = 0;
  let next = LINK / 2;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 0.001;
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    for (; next <= s + len; next += LINK) {
      const t = (next - s) / len;
      put(g, n++ % 2 ? bar : ring, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, ang);
    }
    s += len;
  }
}

// Behind everyone (mechfx.js drawRigBack): every hook's shadow on the wall, trolley, chain and hook. hk the room's, was a step before.
// Mech William's entrance (hoistfilm.js, Dec 10) swings hook 3 and hangs you on it itself: while it says so, its state stands in for the room's.
let filmHk = null;
export const setFilmHook = (h) => (filmHk = h);
// list: whose hooks (the Garage draws its own in its room's frame; off is that frame's origin in the world, so heldAt() stays in the
// world's).
export function drawCraneHooks(g, hk, was, mix, now, list = HOOKS, off = [0, 0]) {
  if (filmHk) [hk, was] = [filmHk, null];
  if (list !== hooks) [hooks, chains] = [list, null];
  stepChains(hk, was, mix, now, off);
  chains.forEach((pts, k) => {
    // Its shadow on the wall behind: soft, off to the right and down, as the bay's lamps throw it.
    g.strokeStyle = 'rgba(0,0,0,.16)';
    g.lineWidth = 4;
    g.lineJoin = 'round';
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p.x + 9 + i * 0.5, p.y + 7) : g.moveTo(p.x + 9, p.y + 7)));
    g.stroke();
    links(g, pts);
    const e = pts[N - 1];
    const d = pts[N - 3];
    // Held, the hook hangs straight from its shackle to your hands; free, along the chain's last links.
    put(g, hookPiece(), e.x, e.y, held?.k === k ? -held.th : -Math.atan2(e.x - d.x, e.y - d.y));
    if (list === HOOKS) put(g, HOOKS[k][1] > 0 ? hoist() : trolley(), HOOKS[k][0], HOOKS[k][1], 0);
  });
}

// Over the fighters: the hook's bend over your fists while you hang.
export function drawHookFront(g) {
  if (!held || !chains) return;
  const e = chains[held.k][N - 1];
  put(g, hookFront(), e.x, e.y, -held.th);
}

// Over the fighters: the J over the hook in your reach.
export function drawHookPrompt(g, hk, now, keycap) {
  if (!chains || !(hk?.nr >= 0) || hk.on >= 0) return;
  const e = chains[hk.nr][N - 1];
  keycap(g, e.x, e.y - 18 + Math.sin(now / 260) * 1.5, 'J');
}

// You hanging from it (client.js): hands on the hook, the body turned along the chain.
export function drawHanging(g, o, stamp) {
  const h = held;
  g.save();
  g.translate(h.x, h.y);
  g.rotate(h.rot ?? 0);
  g.translate(-h.x, -h.y);
  o.x = h.x;
  o.y = h.y + HAND;
  stamp(g, o);
  g.restore();
}
