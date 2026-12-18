// Shade on the Sniper's body (sniper.js), buffed: drawn BUFF times his size, thicker limbs, bigger hands (the room's body box is unchanged).
// Her look since Dec 16 is The Iron Crow (ironcrow.js); this file keeps her poses, her kit's casts (Area 11: coiled low and still while her
// curl waits (Behind You), an arm swept up cutting the veils down, a hand pinching shut as the candles gutter (Snuff)), the idle (`shidle`),
// her pale eyes, her scarf's tail (the first thing she loses when she vanishes, `skin`), the small parts the look shares (vials, wraps, boots,
// blade) and the springs (`swayOf`: the cloak's swing and the scarf's four links; shadow wisps while hidden). Her Dec 10 hood is in git.
import { O, STATES, WARM, WARMC, TAU, PI, INK, clamp, lerp, smooth, win, add, stand, inked, limb, hand, angOf, stampSniper, sniperBody } from './sniper.js';
import { IRON_C } from './ironcrow.js';

export const BUFF = 1.08;
export const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
export const line = (g, c, w, x0, y0, x1, y1) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
};
// Set in addShadeStates: O isn't there yet when this file loads (the import cycle).
let ARM_W, LEG_W, HAND;
export const PALE = { lit: '#c2cad6', dark: '#727c8b', line: 'rgba(50,60,74,.5)' };
export const SILVER = ['#eef2f7', '#9aa6b6'];
const WRAP = '#8a95a6';
const EYE = '#d7f4ff';
export const grad = (g, x0, y0, x1, y1, a, b) => {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  f.addColorStop(0, a);
  f.addColorStop(1, b);
  return f;
};

// ---------- Her poses ----------
// Behind You, while her curl waits: down low and still, weight back, the far hand open in front, the near one back at the blade. u 0-1 through LURK_WARN.
function lurkPose(u) {
  const P = stand();
  const d = smooth(clamp(u / 0.25, 0, 1));
  P.feet = [{ x: 8, y: 0, ang: 0, st: true }, { x: -7, y: 0, ang: 0, st: true }];
  P.hy += 4.5 * d;
  P.lean = lerp(0.05, 0.32, d);
  P.arms[1] = [lerp(0.2, 1.35, d), 0.8];
  P.pist = [lerp(0.3, -0.7, d), 0.82, 0.8];
  P.hands = ['fist', 'open'];
  P.face = 'focus';
  P.free = true;
  return P;
}
// The Veils: the far arm swept up and across, cutting them down from the roof. u 0-1 through VEIL_WARN.
function cutPose(u) {
  const P = stand();
  const k = smooth(clamp((u - 0.15) / 0.5, 0, 1));
  P.feet = [{ x: 7, y: 0, ang: 0, st: true }, { x: -5, y: 0, ang: 0, st: true }];
  P.arms[1] = [lerp(0.4, 2.85, k), 0.95];
  P.pist = [lerp(1.0, -0.4, k), 0.85, 0.5];
  P.lean = lerp(0.12, -0.16, k);
  P.hy -= 1.2 * k;
  P.tilt = -0.1 * k;
  P.hands = ['fist', k > 0.5 ? 'open' : 'fist'];
  P.face = k > 0.5 ? 'angry' : 'focus';
  P.free = true;
  P.over = k > 0.6;
  return P;
}
// Snuff: a hand raised before her hood, fingers open, closing to a pinch as the candles go. u 0-1 through SNUFF_WARN.
function snuffPose(u) {
  const P = stand();
  const up = smooth(clamp(u / 0.4, 0, 1));
  P.arms[1] = [lerp(0.2, 2.05, up), lerp(0.84, 0.6, up)];
  P.pist = [-0.3, 0.86, 0.8];
  P.lean = lerp(0.02, 0.1, up);
  P.tilt = 0.12 * up;
  P.hands = ['fist', u > 0.8 ? 'fist' : 'open'];
  P.face = u > 0.8 ? 'shut' : 'focus';
  P.free = true;
  P.over = up > 0.5;
  return P;
}
// Idle, t seconds into an 8 s loop: low and loose, the far arm hanging easy, a slow breath, twice a glance over her shoulder.
function idlePose(t) {
  const P = stand(Math.sin(t * 2.2));
  const back = win(t, 1.6, 3.0, 0.4) + win(t, 5.4, 6.4, 0.35);
  P.hy += 1.2;
  P.lean = 0.1 + Math.sin(t * 0.8) * 0.02;
  P.feet = [{ x: 4.6, y: 0, ang: 0.05, st: true }, { x: -4.4, y: 0, ang: 0, st: true }];
  P.arms[1] = [-0.22, 0.86];
  P.tilt = -back * 0.16 + Math.sin(t * 0.9) * 0.03;
  P.look = -back;
  P.face = 'focus';
  P.hands = ['fist', 'fist'];
  return P;
}
// Added to the shared body's states on first use: shade.js, sniper.js and heroes.js import each other, so not at load.
let added = false;
export function addShadeStates() {
  if (added) return;
  added = true;
  ARM_W = O.limbW + 0.8;
  LEG_W = O.limbW + 1.1;
  HAND = O.handR * 1.12;
  Object.assign(STATES, {
    shlurk: [6, (i) => lurkPose(i / 5)],
    shcut: [8, (i) => cutPose(i / 7)],
    shsnuff: [8, (i) => snuffPose(i / 7)],
    shidle: [24, (i) => idlePose((i / 24) * 8)],
  });
}
// Which of her own poses now: her kit's casts (o.kit from the room: { k, u }), else the idle when she's stood still and nothing else is on.
export function shadeState(o, L) {
  const kit = o.kit;
  if (kit?.k === 'lurk') return ['shlurk', Math.min(5, Math.floor(kit.u * 6))];
  if (kit?.k === 'cut') return ['shcut', Math.min(7, Math.floor(kit.u * 8))];
  if (kit?.k === 'snuff') return ['shsnuff', Math.min(7, Math.floor(kit.u * 8))];
  if (kit) return null;
  const t = o.t ?? 0;
  if (!o.ground || Math.abs(o.vx ?? 0) > 1 || o.dash || o.teeter || (o.hitAgo ?? 1e9) < 480 || o.throwing > 0 || o.cast) return null;
  if (L && (t - L.landAt < 330 || t - L.turnAt < 270 || t - L.brakeAt < 430 || t - L.dashAt < 900)) return null;
  return ['shidle', Math.floor(((((t / 8000) % 1) + 1) % 1) * 24)];
}

// ---------- Her look ----------
// Her pale eyes in the hood's dark, where drawFace's ink ones would be: blink and shut a line, stun the spiral, hurt the chevrons, squints squashed.
export function paleEyes(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  const s = ry / 12;
  const lx = look * rx * 0.1;
  const pts = [[rx * 0.02 + lx, ry * 0.3, 1], [rx * 0.48 + lx, ry * 0.3, 0.86]];
  const sq = { effort: 0.5, grit: 0.6, angry: 0.7, focus: 0.8 }[face] ?? 1;
  // A soft cold glint round them first, so they read from across the arena.
  if (face !== 'ko' && !blink && face !== 'shut') for (const [x, y] of pts) ell(g, 'rgba(215,244,255,.14)', x, y, 3.2 * s, 2.8 * s);
  g.fillStyle = EYE;
  g.strokeStyle = EYE;
  g.lineCap = 'round';
  for (const [i, [x, y, w]] of pts.entries()) {
    g.beginPath();
    if (face === 'ko') {
      g.lineWidth = 0.7 * s;
      for (let a = 0; a < 3.2 * PI; a += 0.25) g.lineTo(x + Math.cos(a) * a * 0.21 * s, y + Math.sin(a) * a * 0.21 * s);
      g.stroke();
    } else if (face === 'hurt') {
      const d = i === 0 ? 1 : -1;
      g.lineWidth = 1 * s;
      g.moveTo(x - d * 1.2 * s, y - 1.4 * s);
      g.lineTo(x + d * 1 * s, y);
      g.lineTo(x - d * 1.2 * s, y + 1.4 * s);
      g.stroke();
    } else if (blink || face === 'shut') {
      g.lineWidth = 0.9 * s;
      g.moveTo(x - 1.4 * s * w, y);
      g.quadraticCurveTo(x, y + 1 * s, x + 1.4 * s * w, y);
      g.stroke();
    } else {
      // An angry squint slants down toward the middle; the rest only squash.
      g.ellipse(x, y, 1.15 * s * w, 1.9 * s * sq, face === 'angry' ? (i === 0 ? 0.35 : -0.35) : 0, 0, TAU);
      g.fill();
    }
  }
}
const SCARF_LEN = [6, 7, 7, 6.5];
const SCARF_W = [4.6, 4.2, 3.8, 3.2, 2.6];
export const SCARF_REST = [[-0.92, 0.4], [-0.8, 0.6], [-0.6, 0.8], [-0.42, 0.91]];
export const SCARF_AT = (r) => add(r.sh, r.R(-O.top * 0.4, -2.4));
// From its root at p along four links, each a direction: a flat strip that twists a little, torn into points and threads at the end.
export function scarfTail(g, p, dirs) {
  const pts = [p];
  for (let i = 0; i < 4; i++) pts.push([pts[i][0] + dirs[i][0] * SCARF_LEN[i], pts[i][1] + dirs[i][1] * SCARF_LEN[i]]);
  const nrm = pts.map((_, i) => {
    const a = dirs[Math.max(0, i - 1)];
    const b = dirs[Math.min(3, i)];
    const x = a[0] + b[0];
    const y = a[1] + b[1];
    const l = Math.hypot(x, y) || 1;
    return [-y / l, x / l];
  });
  // The strip narrows at the second link where it twists.
  const side = (i, k) => {
    const w = SCARF_W[i] * (i === 2 ? 0.7 : 1);
    return [pts[i][0] + nrm[i][0] * w * 0.5 * k, pts[i][1] + nrm[i][1] * w * 0.5 * k];
  };
  const edge = (from, to, k) => {
    const s = Math.sign(to - from);
    for (let i = from; i !== to; i += s) {
      const a = side(i, k);
      const b = side(i + s, k);
      g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
  };
  const d = dirs[3];
  const tp = pts[4];
  const n4 = nrm[4];
  const path = () => {
    g.moveTo(...side(0, 1));
    edge(0, 4, 1);
    g.lineTo(...side(4, 1));
    // The torn end: three ragged points.
    for (const k of [0.5, 0, -0.5]) {
      g.lineTo(tp[0] + d[0] * 2.6 + n4[0] * SCARF_W[4] * k * 0.5, tp[1] + d[1] * 2.6 + n4[1] * SCARF_W[4] * k * 0.5);
      g.lineTo(tp[0] + n4[0] * SCARF_W[4] * (k - 0.25) * 0.5, tp[1] + n4[1] * SCARF_W[4] * (k - 0.25) * 0.5);
    }
    g.lineTo(...side(4, -1));
    edge(4, 0, -1);
    g.lineTo(...side(0, -1));
    g.closePath();
  };
  inked(g, PALE.lit, path, 1.4);
  // The underside showing past the twist, a weave line down it.
  g.save();
  g.beginPath();
  path();
  g.clip();
  g.fillStyle = PALE.dark;
  g.beginPath();
  g.moveTo(...side(2, -1));
  for (let i = 2; i <= 4; i++) g.lineTo(...side(i, -1));
  g.lineTo(tp[0] + d[0] * 3 - n4[0] * 2, tp[1] + d[1] * 3 - n4[1] * 2);
  for (let i = 4; i >= 2; i--) g.lineTo(...side(i, -0.1));
  g.fill();
  g.restore();
  g.strokeStyle = PALE.line;
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(...side(0, 0.2));
  for (let i = 1; i <= 4; i++) g.lineTo(...side(i, 0.2));
  g.stroke();
}

// ---------- The body ----------
// A band round a limb, from u0 to u1 of the way from j to e; x crosses its binding that many times.
export function band(g, L, u0, u1, w, fill, x) {
  const at = (u) => [lerp(L.j[0], L.e[0], u), lerp(L.j[1], L.e[1], u)];
  const a = at(u0);
  const b = at(u1);
  g.lineCap = 'butt';
  g.strokeStyle = INK;
  g.lineWidth = w + 2;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.strokeStyle = fill;
  g.lineWidth = w + 0.6;
  g.stroke();
  if (!x) return;
  const an = angOf(a, b);
  const n = [-Math.sin(an), Math.cos(an)];
  const h = (w + 0.4) * 0.5;
  g.strokeStyle = 'rgba(20,26,36,.6)';
  g.lineWidth = 0.55;
  g.beginPath();
  for (let k = 0; k < x; k++) {
    const p = at(lerp(u0, u1, k / x));
    const q = at(lerp(u0, u1, (k + 1) / x));
    g.moveTo(p[0] + n[0] * h, p[1] + n[1] * h);
    g.lineTo(q[0] - n[0] * h, q[1] - n[1] * h);
    g.moveTo(p[0] - n[0] * h, p[1] - n[1] * h);
    g.lineTo(q[0] + n[0] * h, q[1] + n[1] * h);
  }
  g.stroke();
}
// A soft boot: dark leather close round the foot, a thin sole, a strap over the instep.
export function softBoot(g, a, ang, near) {
  const [L, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  inked(g, near ? '#262d39' : '#1a1f29', () => {
    g.moveTo(-L * 0.3, h * 0.5);
    g.lineTo(L * 0.52, h * 0.5);
    g.quadraticCurveTo(L * 0.74, h * 0.46, L * 0.7, h * 0.02);
    g.quadraticCurveTo(L * 0.6, -h * 0.4, L * 0.16, -h * 0.5);
    g.lineTo(-L * 0.12, -h * 0.55);
    g.quadraticCurveTo(-L * 0.34, -h * 0.4, -L * 0.3, h * 0.5);
    g.closePath();
  }, 1.4);
  line(g, '#10141b', 0.9, -L * 0.26, h * 0.42, L * 0.58, h * 0.42);
  line(g, near ? '#4a5466' : '#343c4a', 1.1, L * 0.08, -h * 0.44, L * 0.2, h * 0.36);
  if (near) {
    ell(g, '#aab4c2', L * 0.14, -h * 0.02, 0.55, 0.55);
    line(g, 'rgba(255,255,255,.14)', 0.6, L * 0.3, -h * 0.3, L * 0.56, -h * 0.02);
  }
  if (WARM) {
    g.fillStyle = WARMC + '.45)';
    g.fillRect(-L * 0.2, h * 0.38, L * 0.8, h * 0.08);
  }
  g.restore();
}
// A glass vial at x on the belt: dark glass, smoke curling in it, a cork; c tints the smoke.
export function vial(g, x, c) {
  inked(g, '#232c38', () => {
    g.moveTo(x + 0.5, -0.4);
    g.lineTo(x + 1.9, -0.4);
    g.lineTo(x + 1.9, 0.6);
    g.quadraticCurveTo(x + 2.8, 1.2, x + 2.7, 3.2);
    g.quadraticCurveTo(x + 2.6, 4.6, x + 1.2, 4.6);
    g.quadraticCurveTo(x - 0.2, 4.6, x - 0.3, 3.2);
    g.quadraticCurveTo(x - 0.4, 1.2, x + 0.5, 0.6);
    g.closePath();
  }, 0.9);
  g.strokeStyle = c;
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(x + 0.3, 3.6);
  g.quadraticCurveTo(x + 1.3, 2, x + 2.2, 3.4);
  g.quadraticCurveTo(x + 1.6, 4.2, x + 0.8, 3.2);
  g.stroke();
  inked(g, '#a07a52', () => g.roundRect(x + 0.3, -1.4, 1.8, 1.3, 0.4), 0.7);
  ell(g, 'rgba(255,255,255,.28)', x + 0.4, 2.2, 0.35, 0.7);
}
// Her short blade at 0,0, hilt up, the blade down +y len long: a wrapped grip, a ring pommel, a small guard.
export function shortBlade(g, len = 8.6) {
  inked(g, grad(g, -1, 0, 1, 0, SILVER[0], SILVER[1]), () => {
    g.moveTo(-1.1, 0);
    g.lineTo(-1.1, len);
    g.lineTo(0, len + 1.6);
    g.lineTo(1.1, len);
    g.lineTo(1.1, 0);
    g.closePath();
  }, 0.9);
  inked(g, '#2a221c', () => g.roundRect(-1.3, -6, 2.6, 6, 0.8), 0.9);
  g.strokeStyle = WRAP;
  g.lineWidth = 0.5;
  g.beginPath();
  for (let y = -5.4; y < -0.6; y += 1.3) {
    g.moveTo(-1.2, y);
    g.lineTo(1.2, y + 0.9);
  }
  g.stroke();
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(0, -7.3, 1.3, 0, TAU);
  g.stroke();
  g.strokeStyle = SILVER[1];
  g.lineWidth = 0.8;
  g.stroke();
  inked(g, '#58657a', () => g.roundRect(-2.6, -0.6, 5.2, 1.4, 0.6), 0.8);
}
// ---------- On springs (Dec 10, the same physics as Emman's, Kalpe's and Mae's; the numbers are mine) ----------
// Per player: the cloak's swing about the shoulders (a damped spring: trails on the run, lifts in free fall, slaps down on a landing), its
// two tatters and the scarf's four links as pendulums, each link pulled toward the one above so a swing runs down it.
const SWAY = new Map();
const GRAV = 900;
// [length, air drag, damping, limit, pull toward the link above]: scarf 1-4, tatters 2.
const PEND = [[6, 1.3, 2.8, 1.5, 0], [7, 1.4, 2.6, 1.6, 55], [7, 1.5, 2.4, 1.7, 45], [6.5, 1.6, 2.2, 1.8, 35], [5, 1.6, 3, 1.4, 0], [4.5, 1.6, 3, 1.4, 0]];
export function swayOf(o, r) {
  const id = o.id ?? -1;
  const t = o.t ?? 0;
  const f = o.f || 1;
  const x = (o.x ?? 0) + r.hip[0] * f;
  const y = (o.y ?? 0) + r.hip[1];
  let S = SWAY.get(id);
  const dt0 = S ? (t - S.t) / 1000 : 0;
  // New, or back after a gap or a respawn: start at rest.
  if (!S || dt0 < 0 || dt0 > 0.5 || Math.hypot(x - S.x, y - S.y) > 120) {
    S = { t, x, y, vx: 0, vy: 0, ck: 0.1, ckv: 0, wave: 0, th: PEND.map(() => 0), w: PEND.map(() => 0) };
    SWAY.set(id, S);
    if (SWAY.size > 32) SWAY.delete(SWAY.keys().next().value);
    return S;
  }
  if (dt0 === 0) return S;
  const dt = Math.min(dt0, 0.05);
  const k = 1 - Math.exp(-dt / 0.03);
  const vx = S.vx + ((x - S.x) / dt0 - S.vx) * k;
  const vy = S.vy + ((y - S.y) / dt0 - S.vy) * k;
  const ax = clamp((vx - S.vx) / dt, -4000, 4000);
  const ay = clamp((vy - S.vy) / dt, -4000, 4000);
  Object.assign(S, { t, x, y, vx, vy });
  const ckq = clamp(0.1 + 0.0022 * vx * f + 0.00015 * ax * f + 0.0003 * ay, -0.3, 0.85);
  const pend = (th, w, len, drag, damp) => (-Math.max(GRAV - ay, GRAV * 0.5) * Math.sin(th) - (ax + drag * vx) * Math.cos(th)) / len - damp * w;
  const n = Math.ceil(dt / (1 / 240));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    S.ckv += (140 * (ckq - S.ck) - 8 * S.ckv) * h;
    S.ck += S.ckv * h;
    for (let j = 0; j < PEND.length; j++) {
      const [len, drag, damp, lim, pull] = PEND[j];
      S.w[j] += (pend(S.th[j], S.w[j], len, drag, damp) + (pull ? pull * (S.th[j - 1] - S.th[j]) : 0)) * h;
      S.th[j] = clamp(S.th[j] + S.w[j] * h, -lim, lim);
    }
  }
  S.ck = clamp(S.ck, -0.4, 1);
  S.wave = clamp(Math.abs(vx) / 200, 0, 1) * 1.5 + (o.ground === false ? 0.7 : 0);
  return S;
}
// A hang d bent toward the back (-x) by k: the scarf has some stiffness near the neck.
export const backOf = (d, k) => {
  const x = d[0] - k;
  const y = d[1] - k * 0.2;
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};
export const STIFF = [1.7, 0.9, 0.45, 0.2];
// Shadow wisps curling up off her while she's hidden: soft dark tongues rising from the cloak and fading, on a loop of t.
export function wisps(g, r, t, dx) {
  for (let i = 0; i < 5; i++) {
    const u = (((t / 1400 + i * 0.21) % 1) + 1) % 1;
    const x = r.hip[0] + dx - 9 + i * 3.4 + Math.sin(t / 380 + i * 2.3) * 2.4 - u * 6;
    const y = r.hip[1] + 14 - u * 34;
    const s = (1 - u) * 4.4 + 1.2;
    ell(g, `rgba(6,8,12,${(0.6 * Math.sin(u * PI)).toFixed(3)})`, x, y, s, s * 1.5, Math.sin(t / 500 + i) * 0.5);
  }
}
// Films: the live parts drawn still in the bake.
let STAMP = false;
export const stamping = () => STAMP;
export const sizes = () => ({ ARM_W, LEG_W, HAND });
// In a fight, stamped from sprites like the Sniper, BUFF times his size, the cloak and scarf on springs. look: { color, warm }.
export function stampShade(g, o, look, gun) {
  addShadeStates();
  g.save();
  g.scale(BUFF, BUFF);
  STAMP = true;
  try {
    stampSniper(g, o, { ...look, cape: 'none' }, gun, IRON_C);
  } finally {
    STAMP = false;
    g.restore();
  }
}
// Portraits and films.
export function shadeBody(g, o, bob, swing, air, look, reach, gun, draw) {
  addShadeStates();
  g.save();
  g.scale(BUFF, BUFF);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach, gun, draw, IRON_C);
  g.restore();
}
