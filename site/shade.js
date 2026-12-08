// Shade, reworked (Adrian, Nov 15: keep her look, put her on the new body, buff her): the Sniper's body (sniper.js) as the cloaked scout. The big
// round head lives inside a deep slate hood with a peak, the face is darkness with her pale eyes in it (no mouth); a pale scarf at the neck whose
// long tail trails behind her (the first thing she loses when she vanishes, `skin`); a ragged slate cloak to the shins; close armour with a
// leather strap and two rivets; the belt in team colour with her smoke vials; a short blade across the small of her back; slate sleeves and
// trousers, grey bracers. Buffed: drawn BUFF times the Sniper's size, thicker limbs, bigger hands (the room's body box is unchanged).
// Her boss kit's casts (Area 11): coiled low and still while her curl waits (Behind You), an arm swept up cutting the veils down, a hand
// pinching shut before her hood as the candles gutter (Snuff). Every pose, colour, size and timing here is mine, unconfirmed.
import { O, STATES, SCARF, SCARF_DARK, WARM, WARMC, TAU, PI, INK, clamp, lerp, smooth, add, stand, inked, limb, hand, shoe, tube, headPath, torsoPath, angOf, stampSniper, sniperBody } from './sniper.js';

export const BUFF = 1.08;
const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
// Set in addShadeStates: O isn't there yet when this file loads (the import cycle).
let ARM_W, LEG_W, HAND;
const SLATE = { lit: '#4a586c', mid: '#3a4556', dark: '#222b38', far: '#2a3342', armour: '#58657a', armourDark: '#2a3442' };
const PALE = { lit: '#b4bdca', dark: '#6d7786', line: 'rgba(50,60,74,.5)' };
const EYE = '#d7f4ff';
const grad = (g, x0, y0, x1, y1, a, b) => {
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
  });
}
// Which of her own poses now: her kit's casts (o.kit from the room: { k, u }).
function shadeState(o) {
  const kit = o.kit;
  if (!kit) return null;
  if (kit.k === 'lurk') return ['shlurk', Math.min(5, Math.floor(kit.u * 6))];
  if (kit.k === 'cut') return ['shcut', Math.min(7, Math.floor(kit.u * 8))];
  if (kit.k === 'snuff') return ['shsnuff', Math.min(7, Math.floor(kit.u * 8))];
  return null;
}

// ---------- Her look ----------
// Her pale eyes in the hood's dark, where drawFace's ink ones would be: blink and shut a line, stun the spiral, hurt the chevrons, squints squashed.
function paleEyes(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  const s = ry / 12;
  const lx = look * rx * 0.1;
  const pts = [[rx * 0.02 + lx, ry * 0.3, 1], [rx * 0.48 + lx, ry * 0.3, 0.86]];
  const sq = { effort: 0.5, grit: 0.6, angry: 0.7, focus: 0.8 }[face] ?? 1;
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
  // A soft cold glint round them, so they read from across the arena.
  if (face !== 'ko' && !blink && face !== 'shut') for (const [x, y] of pts) ell(g, 'rgba(215,244,255,.16)', x, y, 3 * s, 2.6 * s);
}
// The head at 0,0: a deep hood with a peak drawn over the whole round head, darkness inside, and her eyes.
function shadeHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  const hood = () => {
    g.moveTo(-rx * 1.12, ry * 0.95);
    g.bezierCurveTo(-rx * 1.32, -ry * 0.2, -rx * 1.05, -ry * 1.05, -rx * 0.35, -ry * 1.3);
    // The peak, pulled up and back.
    g.quadraticCurveTo(-rx * 0.15, -ry * 1.72, rx * 0.12, -ry * 1.36);
    g.bezierCurveTo(rx * 0.95, -ry * 1.2, rx * 1.24, -ry * 0.5, rx * 1.18, ry * 0.4);
    g.quadraticCurveTo(rx * 1.12, ry * 1.0, rx * 0.7, ry * 1.12);
    g.quadraticCurveTo(0, ry * 1.25, -rx * 1.12, ry * 0.95);
    g.closePath();
  };
  inked(g, grad(g, -rx, -ry * 1.4, rx * 0.6, ry, SLATE.lit, SLATE.dark), hood, 1.7);
  g.save();
  g.beginPath();
  hood();
  g.clip();
  ell(g, 'rgba(10,14,20,.35)', -rx * 1.05, ry * 0.2, rx * 0.45, ry * 1.2);
  if (WARM) ell(g, WARMC + '.28)', 0, ry * 1.15, rx * 0.8, ry * 0.25);
  g.restore();
  // Folds: a lit edge up the back of the hood, a crease from the peak.
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(160,175,195,.55)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-rx * 0.85, -ry * 0.55);
  g.quadraticCurveTo(-rx * 0.65, -ry * 1.05, -rx * 0.3, -ry * 1.22);
  g.stroke();
  g.strokeStyle = 'rgba(10,14,20,.5)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(-rx * 0.1, -ry * 1.3);
  g.quadraticCurveTo(-rx * 0.45, -ry * 0.4, -rx * 0.6, ry * 0.6);
  g.stroke();
  // The opening, toward the way she faces, and the dark inside it.
  const fx = rx * 0.28 + look * rx * 0.06;
  inked(g, '#0a0e14', () => g.ellipse(fx, ry * 0.3, rx * 0.74, ry * 0.8, 0, 0, TAU), 1.3);
  g.strokeStyle = 'rgba(160,175,195,.35)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.ellipse(fx, ry * 0.3, rx * 0.74, ry * 0.8, 0, -2.6, -0.5);
  g.stroke();
  paleEyes(g, face, blink, look);
}

// The cloak behind her: from the shoulders to the shins, torn at the hem, blown back with speed and lifted in the air.
function cloak(g, P, r) {
  const s = clamp((P.vx || 0) * 0.035, 0, 8);
  const lift = P.air ? 4 : 0;
  const B = add(r.sh, r.R(-O.top - 1, 0));
  const A = add(r.sh, r.R(O.top * 0.6, 0));
  const len = O.torso + O.hipH - 5;
  const back = [B[0] - 4 - s * 1.7, B[1] + len - s * 0.8 - lift];
  const front = [A[0] + 3 - s * 0.6, A[1] + len - 2 - s * 0.3 - lift * 0.5];
  inked(g, grad(g, 0, B[1], 0, back[1], SLATE.mid, '#1a212d'), () => {
    g.moveTo(A[0], A[1]);
    g.quadraticCurveTo((A[0] + B[0]) / 2, B[1] - 2.5, B[0], B[1]);
    g.quadraticCurveTo(B[0] - 4 - s * 0.7, B[1] + len * 0.5, back[0], back[1]);
    for (let k = 1; k < 7; k++) g.lineTo(lerp(back[0], front[0], k / 7), lerp(back[1], front[1], k / 7) + (k % 2 ? -3.5 : 0.5));
    g.lineTo(front[0], front[1]);
    g.closePath();
  }, 1.6);
  g.strokeStyle = 'rgba(10,14,20,.45)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(B[0] + 2, B[1] + 3);
  g.quadraticCurveTo(B[0] - 1 - s * 0.5, B[1] + len * 0.5, lerp(back[0], front[0], 0.3), lerp(back[1], front[1], 0.3) - 3);
  g.stroke();
}
// The scarf's long tail from the back of her neck, streaming back with speed; t gives it a slow wave.
function scarfTail(g, P, r, t) {
  const s = clamp((P.vx || 0) * 0.05, 0, 11);
  const w = Math.sin(t * 2.4) * 2.5;
  const a = add(r.sh, r.R(-O.top * 0.6, -2.5));
  const end = [a[0] - 14 - s, a[1] + 7 - s * 0.35 - w - (P.air ? 3 : 0)];
  const mid = [lerp(a[0], end[0], 0.5), lerp(a[1], end[1], 0.5) - 2 + w * 0.6];
  inked(g, grad(g, a[0], a[1], end[0], end[1], PALE.lit, PALE.dark), () => {
    g.moveTo(a[0], a[1] - 2);
    g.quadraticCurveTo(mid[0], mid[1] - 2, end[0], end[1] - 1.5);
    g.lineTo(end[0] + 2, end[1] + 2);
    g.lineTo(end[0] - 0.5, end[1] + 4);
    g.quadraticCurveTo(mid[0] + 1, mid[1] + 3.5, a[0] + 1, a[1] + 3);
    g.closePath();
  }, 1.5);
  g.strokeStyle = PALE.line;
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(a[0] - 2, a[1] + 0.5);
  g.quadraticCurveTo(mid[0], mid[1] + 0.8, end[0] + 1, end[1] + 1);
  g.stroke();
}
// A grey band round a limb, from u0 to u1 of the way from j to e.
function band(g, L, u0, u1, w, fill) {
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
}
function shadeTorso(g, P, r, look) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The short blade across the small of her back, hilt up behind her.
  g.save();
  g.translate(-O.bot + 1, -T * 0.45);
  g.rotate(-0.75);
  inked(g, '#9aa6b6', () => g.roundRect(-1, 0, 2, 9, 0.8), 0.9);
  inked(g, '#2c1f14', () => g.roundRect(-1.3, -6, 2.6, 6, 0.8), 0.9);
  inked(g, '#58657a', () => g.roundRect(-2.6, -0.6, 5.2, 1.4, 0.6), 0.8);
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.fillStyle = grad(g, 0, -T - 1, 0, 1, SLATE.armour, SLATE.armourDark);
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(10,14,20,.3)', -O.bot, -T * 0.45, 3.5, T * 0.8);
  ell(g, 'rgba(255,255,255,.1)', O.top * 0.5, -T * 0.75, 2.2, 3.4, 0.3);
  if (WARM) ell(g, WARMC + '.24)', 0, 1.5, 8, 2.5);
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The strap across her chest, two rivets.
  for (const [c, w] of [[INK, 2.2], ['#8a5c34', 1.3]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-O.top, -T + 1);
    g.lineTo(O.bot - 0.5, -3.5);
    g.stroke();
  }
  for (const [x, y] of [[-2.6, -T + 3.6], [1.8, -T + 7.4]]) inked(g, '#d8dde6', () => g.arc(x, y, 0.8, 0, TAU), 0.5);
  // The belt in her team's colour, the smoke vials hanging off it.
  inked(g, SCARF, () => g.roundRect(-O.bot - 1, -3.4, O.bot * 2 + 2, 3.2, 1.2), 1.2);
  g.strokeStyle = SCARF_DARK;
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(-O.bot, -1.2);
  g.lineTo(O.bot, -1.2);
  g.stroke();
  for (const [x, c] of [[-5.6, '#a7b1bf'], [-2.6, '#a7b1bf'], [4.2, '#7fd8ff']]) {
    inked(g, c, () => g.roundRect(x, -0.6, 2.4, 4.4, 1), 0.9);
    ell(g, 'rgba(255,255,255,.7)', x + 0.8, 0.6, 0.45, 0.6);
  }
  // The pistol rides in a holster on the hip when it isn't in her hand.
  if (look.holster) {
    g.save();
    g.translate(1, -0.6);
    g.rotate(0.25);
    inked(g, '#2c2620', () => g.roundRect(-1.4, -1, 3, 5.6, 1), 0.9);
    g.restore();
  }
  // The scarf wrapped at her neck.
  inked(g, grad(g, 0, -T - 3, 0, -T + 3, PALE.lit, PALE.dark), () => g.roundRect(-O.top - 1.6, -T - 2.6, O.top * 2 + 3.4, 5, 2.4), 1.5);
  g.strokeStyle = PALE.line;
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(-O.top, -T);
  g.lineTo(O.top + 1, -T - 0.6);
  g.stroke();
  g.restore();
}

function shadeBack(g, P, r, t, look) {
  cloak(g, P, r);
  if (!look.skin) scarfTail(g, P, r, t);
  const hs = P.hands || [];
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  tube(g, r.fS, r.farArm.j, 5, SLATE.far, 2.4);
  band(g, r.farArm, 0.5, 0.78, ARM_W, '#6a7484');
  hand(g, r.farArm.e, HAND * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  for (const i of [1, 0]) {
    const L = r.legs[i];
    const near = i === 0;
    limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
    tube(g, r.hips[i], L.j, 6.4, near ? SLATE.mid : SLATE.far, 2.6);
    band(g, L, 0.55, 0.85, LEG_W, near ? '#4e5a6c' : '#3a4454');
    shoe(g, L.e, P.feet[i].ang || 0, near);
  }
  shadeTorso(g, P, r, look);
}
// The near arm: a slate sleeve over the upper arm, a grey bracer on the forearm.
function shadeFront(g, r, shape) {
  limb(g, ARM_W, [r.nS, r.nearArm.j, r.nearArm.e], true);
  tube(g, r.nS, r.nearArm.j, 5, SLATE.mid, 2.4);
  band(g, r.nearArm, 0.5, 0.78, ARM_W, '#8a97a8');
  hand(g, r.nearArm.e, HAND, shape, angOf(r.nearArm.j, r.nearArm.e), true);
}

const SHADE_C = { id: 'sh', back: shadeBack, front: shadeFront, head: shadeHead, state: shadeState };
// In a fight, stamped from sprites like the Sniper, BUFF times his size. look: { color, warm }.
export function stampShade(g, o, look, gun) {
  addShadeStates();
  g.save();
  g.scale(BUFF, BUFF);
  stampSniper(g, o, { ...look, cape: 'none' }, gun, SHADE_C);
  g.restore();
}
// Portraits and films.
export function shadeBody(g, o, bob, swing, air, look, reach, gun, draw) {
  addShadeStates();
  g.save();
  g.scale(BUFF, BUFF);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach, gun, draw, SHADE_C);
  g.restore();
}
