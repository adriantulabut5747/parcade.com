// Rime, redrawn (Dec 12, Adrian: "keep her, redrawn", his pick of three; the springs like Harry's lamp). On the Sniper's body (sniper.js): a
// round face with the shared ink eyes (drawFace) and a dark fringe, framed by a thick shaggy fur ruff on a frost-blue parka hood, snow goggles
// pushed up on it and a crystal on its crown (gone while her storm rolls). A long dark braid tied with ice beads hangs down her back on springs,
// a bigger bead at its end. A long frost-blue parka (white while her storm rolls, `skin`), fur down its front and round its hem, a snowflake
// stitched on the chest, a gold compass on a cord, a belt in her team's colour (her one team thing); dark leggings, fur-topped mukluks. The
// parka's back hem swings on its own spring: it trails on a run, lifts in the air, slaps down on a landing. While the storm rolls, frost
// glints round her. Live in a fight (`rimeUnder`, `rimeOver`); portraits and films draw them still (`STAMP`). Every shape, colour and number
// here is mine, unseen.
import { O, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, GOLD, clamp, lerp, add, inked, limb, hand, shoe, tube, headPath, drawFace, angOf, stampSniper, sniperBody } from './sniper.js';
import { swayer, downIn, bend, chain } from './springs.js';

export const BUFF = 1.06;
const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
const line = (g, c, w, x0, y0, x1, y1) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
};
const grad = (g, x0, y0, x1, y1, ...cs) => {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  cs.forEach((c, i) => f.addColorStop(i / (cs.length - 1), c));
  return f;
};
// Normal and storm (`skin`) parka.
const PARKA = { false: ['#86d8ee', '#44a6c8', '#1f6e8c'], true: ['#ffffff', '#d4eef6', '#94c8da'] };
const PARKA_FAR = { false: '#2c7e9c', true: '#a8d4e2' };
const FUR = ['#ffffff', '#e6eef4', '#b4c6d4'];
const SKIN = ['#fff0e4', '#f4d0b6', '#cc9a80'];
const HAIR = ['#36606c', '#1a3a44', '#0a1c22'];
const LEGGING = '#1c3444';
const ICE = ['#effcff', '#9fe4f2', '#4aa8c8'];
let ARM_W, LEG_W, HAND;
const init = () => {
  if (ARM_W) return;
  ARM_W = O.limbW + 0.4;
  LEG_W = O.limbW + 0.5;
  HAND = O.handR * 1.02;
};
let STAMP = false;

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
  g.lineWidth = w + 0.4;
  g.stroke();
}
// A shaggy ring: n tufts round an ellipse.
function shag(g, cx, cy, rx, ry, n, deep) {
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU;
    const k = i % 2 ? 1 : 1 + deep;
    const x = cx + Math.cos(a) * rx * k;
    const y = cy + Math.sin(a) * ry * k;
    if (i) g.quadraticCurveTo(cx + Math.cos(a - Math.PI / n) * rx * (1 + deep * 1.4), cy + Math.sin(a - Math.PI / n) * ry * (1 + deep * 1.4), x, y);
    else g.moveTo(x, y);
  }
  g.closePath();
}

// ---------- Head ----------
function rimeHead(g, face, blink, look, skin) {
  const rx = O.headRx;
  const ry = O.headRy;
  const P = PARKA[!!skin];
  if (!STAMP) braid(g, [[-0.2, 0.98], [-0.1, 0.99], [-0.04, 1]]);
  // The hood behind the face, a little bigger than the head.
  inked(g, grad(g, 0, -ry * 1.3, 0, ry * 1.1, P[0], P[1], P[2]), () => g.ellipse(-rx * 0.08, -ry * 0.04, rx * 1.2, ry * 1.18, 0, 0, TAU), 1.6);
  line(g, 'rgba(0,0,0,.22)', 1, -rx * 0.9, -ry * 0.6, -rx * 1.0, ry * 0.5);
  // The fur ruff round the face.
  inked(g, grad(g, 0, -ry, 0, ry, ...FUR), () => shag(g, rx * 0.08, ry * 0.02, rx * 0.98, ry * 0.98, 22, 0.09), 1.4);
  // The face inside it.
  const fx = rx * 0.12;
  g.save();
  g.translate(fx, ry * 0.06);
  g.beginPath();
  headPath(g, rx * 0.8, ry * 0.8);
  const sk = g.createRadialGradient(rx * 0.22, -ry * 0.1, 0, rx * 0.08, 0, rx * 1.1);
  SKIN.forEach((c, i) => sk.addColorStop(i / 2, c));
  g.fillStyle = sk;
  g.fill();
  g.save();
  g.clip();
  // Cold-pink cheeks and nose tip, the ruff's shadow round the edge.
  ell(g, 'rgba(236,110,120,.36)', rx * 0.5, ry * 0.42, rx * 0.2, ry * 0.12);
  ell(g, 'rgba(236,110,120,.26)', -rx * 0.24, ry * 0.42, rx * 0.16, ry * 0.11);
  if (WARM) ell(g, WARMC + '.28)', 0, ry * 0.8, rx * 0.6, ry * 0.2);
  g.restore();
  g.beginPath();
  headPath(g, rx * 0.8, ry * 0.8);
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = 0.8;
  g.stroke();
  g.restore();
  g.save();
  g.translate(fx * 0.5, ry * 0.04);
  drawFace(g, face, blink, look);
  g.restore();
  // The dark fringe across the brow, inside the ruff: swept to the front in soft scallops, longer at the temple.
  inked(g, grad(g, 0, -ry * 0.8, 0, -ry * 0.1, ...HAIR), () => {
    g.moveTo(-rx * 0.66, ry * 0.12);
    g.quadraticCurveTo(-rx * 0.6, -ry * 0.72, rx * 0.2, -ry * 0.76);
    g.quadraticCurveTo(rx * 0.82, -ry * 0.7, rx * 0.86, -ry * 0.12);
    g.quadraticCurveTo(rx * 0.72, -ry * 0.34, rx * 0.54, -ry * 0.24);
    g.quadraticCurveTo(rx * 0.38, -ry * 0.42, rx * 0.16, -ry * 0.3);
    g.quadraticCurveTo(-rx * 0.08, -ry * 0.44, -rx * 0.3, -ry * 0.28);
    g.quadraticCurveTo(-rx * 0.46, -ry * 0.1, -rx * 0.66, ry * 0.12);
    g.closePath();
  }, 1.1);
  line(g, 'rgba(160,210,225,.55)', 0.9, -rx * 0.2, -ry * 0.62, rx * 0.3, -ry * 0.66);
  // The snow goggles pushed up on the hood: a strap, two lenses.
  line(g, INK, 2.8, -rx * 1.08, -ry * 0.72, rx * 0.98, -ry * 0.94);
  line(g, '#2a3a46', 1.4, -rx * 1.08, -ry * 0.72, rx * 0.98, -ry * 0.94);
  for (const [x, w] of [[-rx * 0.1, 3.4], [rx * 0.56, 3]]) {
    inked(g, grad(g, 0, -ry * 1.08, 0, -ry * 0.66, '#b4f4ff', '#2fb0d8', '#145a78'), () => g.ellipse(x, -ry * 0.86, w, 2.4, -0.1, 0, TAU), 1.1);
    line(g, 'rgba(255,255,255,.9)', 0.8, x - w * 0.4, -ry * 0.92, x + w * 0.1, -ry * 1.0);
  }
  // The crystal on the hood's crown; it goes when the storm starts.
  if (!skin) {
    inked(g, grad(g, -3, -ry * 1.7, 3, -ry * 1.1, ...ICE), () => {
      g.moveTo(-rx * 0.1, -ry * 1.12);
      g.lineTo(-rx * 0.28, -ry * 1.34);
      g.lineTo(-rx * 0.08, -ry * 1.72);
      g.lineTo(rx * 0.12, -ry * 1.34);
      g.closePath();
    }, 1.1);
    line(g, 'rgba(255,255,255,.95)', 0.7, -rx * 0.12, -ry * 1.62, -rx * 0.18, -ry * 1.36);
  }
}
// The braid down her back from under the hood (head frame): three links, an ice bead at each tie, a big one at the end.
function braid(g, dirs) {
  const rx = O.headRx;
  const ry = O.headRy;
  const p = chain([-rx * 0.86, ry * 0.5], dirs, [8, 8, 7]);
  // Plaits: overlapping ovals along the line, thinning down.
  for (let i = 0; i < 3; i++) {
    const a = p[i];
    const b = p[i + 1];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const w = 3.6 - i * 0.7;
    for (const u of [0.25, 0.75]) {
      inked(g, HAIR[1], () => g.ellipse(lerp(a[0], b[0], u), lerp(a[1], b[1], u), 3, w, ang, 0, TAU), 1.1);
      line(g, 'rgba(120,180,195,.4)', 0.6, lerp(a[0], b[0], u) - 1, lerp(a[1], b[1], u) - w * 0.4, lerp(a[0], b[0], u) + 1, lerp(a[1], b[1], u) - w * 0.4);
    }
  }
  for (let i = 1; i <= 3; i++) {
    const [x, y] = p[i];
    const k = i === 3 ? 2.8 : 1.6;
    inked(g, ICE[1], () => g.arc(x, y + (i === 3 ? 1.6 : 0), k, 0, TAU), 1);
    ell(g, ICE[0], x - k * 0.3, y + (i === 3 ? 1.6 : 0) - k * 0.35, k * 0.35, k * 0.3);
  }
}

// ---------- Body ----------
// The parka's back hem: a flap from the hip to mid-thigh, swung back by sw (radians).
function hem(g, P, r, sw, skin) {
  const C = PARKA[!!skin];
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.translate(-O.bot + 0.6, -1);
  g.rotate(sw);
  inked(g, C[2], () => {
    g.moveTo(0, 0);
    g.lineTo(-1.6, 9.6);
    g.quadraticCurveTo(3, 10.8, 7, 9.8);
    g.lineTo(7, 0);
    g.closePath();
  }, 1.4);
  line(g, INK, 4.4, -1.6, 9.6, 7, 9.8);
  line(g, FUR[1], 2.8, -1.6, 9.6, 7, 9.8);
  g.restore();
}
function rimeTorso(g, P, r, look) {
  const T = O.torso;
  const C = PARKA[!!look.skin];
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The parka's front skirt to mid-thigh, its fur hem.
  inked(g, grad(g, 0, -1, 0, 9, C[1], C[2]), () => {
    g.moveTo(-O.bot, -1);
    g.lineTo(-O.bot + 1, 8.6);
    g.quadraticCurveTo(2, 9.6, O.bot + 1.6, 8.4);
    g.quadraticCurveTo(O.bot + 1.2, 3, O.bot, -1);
    g.closePath();
  }, 1.5);
  line(g, INK, 4.6, -O.bot + 1, 8.6, O.bot + 1.6, 8.4);
  line(g, FUR[1], 3, -O.bot + 1, 8.6, O.bot + 1.6, 8.4);
  // The parka.
  inked(g, grad(g, 0, -T - 1, 0, 2, C[0], C[1], C[2]), () => {
    g.moveTo(-O.bot - 0.6, 1);
    g.quadraticCurveTo(-O.bot - 1, -T * 0.5, -O.top - 0.6, -T);
    g.quadraticCurveTo(0, -T - 1.8, O.top + 0.6, -T);
    g.quadraticCurveTo(O.bot + 1.2, -T * 0.5, O.bot + 0.8, 1);
    g.quadraticCurveTo(0, 2.4, -O.bot - 0.6, 1);
    g.closePath();
  }, 1.6);
  ell(g, 'rgba(255,255,255,.18)', 2.4, -T * 0.6, 2, 3.4, 0.3);
  ell(g, 'rgba(0,0,0,.2)', -O.bot + 0.6, -T * 0.45, 2.4, T * 0.6);
  if (WARM) ell(g, WARMC + '.24)', 0, 1, 7, 2.3);
  // Quilted seams.
  g.strokeStyle = 'rgba(10,50,70,.35)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (const y of [-T + 4.5, -T + 8.5]) {
    g.moveTo(-O.bot + 0.4, y);
    g.quadraticCurveTo(0, y + 1, O.bot + 0.2, y - 0.4);
  }
  g.stroke();
  // Fur down the front.
  line(g, INK, 4.4, O.top - 0.4, -T + 0.6, O.bot - 0.2, 0.6);
  line(g, FUR[1], 2.8, O.top - 0.4, -T + 0.6, O.bot - 0.2, 0.6);
  // The snowflake stitched on the chest.
  g.strokeStyle = look.skin ? '#4aa8c8' : '#ffffff';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    g.moveTo(-1.4 + Math.cos(a) * 2.2, -T + 5 + Math.sin(a) * 2.2);
    g.lineTo(-1.4 - Math.cos(a) * 2.2, -T + 5 - Math.sin(a) * 2.2);
  }
  g.stroke();
  // The belt in her team's colour.
  inked(g, grad(g, 0, -3.4, 0, 0.4, SCARF, SCARF_DARK), () => g.roundRect(-O.bot - 0.6, -3, O.bot * 2 + 1.4, 2.6, 0.9), 1.1);
  inked(g, '#c8d8e4', () => g.roundRect(1.4, -3.3, 2.6, 3.2, 0.5), 0.7);
  // The gold compass on its cord.
  line(g, '#3a2a1a', 0.6, O.top - 2.4, -T - 0.4, 3.6, -T + 7);
  inked(g, grad(g, 0, -T + 6, 0, -T + 10, '#fff1b8', '#b67c1e'), () => g.arc(3.6, -T + 8.2, 1.9, 0, TAU), 0.8);
  line(g, '#d8261c', 0.6, 3.6, -T + 7.2, 3.6, -T + 8.6);
  if (look.holster) {
    g.save();
    g.translate(-1.4, 0.6);
    g.rotate(0.25);
    inked(g, '#141a20', () => g.roundRect(-1.3, -1, 2.8, 5.2, 1), 0.9);
    g.restore();
  }
  g.restore();
}
function rimeLeg(g, P, r, i) {
  const L = r.legs[i];
  const near = i === 0;
  limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
  tube(g, r.hips[i], L.j, Math.hypot(L.j[0] - r.hips[i][0], L.j[1] - r.hips[i][1]), near ? LEGGING : '#101e28', 1.4);
  // The mukluk: soft hide up the shin, a fur top.
  band(g, L, 0.45, 1, LEG_W + 1.2, near ? '#6a5040' : '#4a382c');
  shoe(g, L.e, P.feet[i].ang || 0, near);
  band(g, L, 0.4, 0.56, LEG_W + 2.2, FUR[1]);
}
function rimeBack(g, P, r, t, look) {
  if (!STAMP) hem(g, P, r, 0.08, look.skin);
  const hs = P.hands || [];
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  tube(g, r.fS, r.farArm.j, 5, PARKA_FAR[!!look.skin], 3);
  band(g, r.farArm, 0, 0.72, ARM_W + 1.2, PARKA_FAR[!!look.skin]);
  band(g, r.farArm, 0.72, 0.86, ARM_W + 1.8, FUR[1]);
  hand(g, r.farArm.e, HAND * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  rimeLeg(g, P, r, 1);
  rimeLeg(g, P, r, 0);
  rimeTorso(g, P, r, look);
  // The hood's fur at the back of the collar.
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  inked(g, FUR[1], () => shag(g, 0, -O.torso - 0.6, O.top + 2.4, 2.4, 10, 0.12), 1.1);
  g.restore();
}
// The near arm: the parka's sleeve, a fur cuff (the front sprite isn't told about `skin`, so its sleeve is the blue one).
function rimeFront(g, r, shape) {
  limb(g, ARM_W, [r.nS, r.nearArm.j, r.nearArm.e], true);
  tube(g, r.nS, r.nearArm.j, 5, PARKA.false[1], 3);
  band(g, r.nearArm, 0, 0.72, ARM_W + 1.2, PARKA.false[1]);
  band(g, r.nearArm, 0.72, 0.86, ARM_W + 1.8, FUR[1]);
  hand(g, r.nearArm.e, HAND, shape, angOf(r.nearArm.j, r.nearArm.e), true);
}

// ---------- On springs ----------
// The braid's three links, then the back hem's swing: back and up with her speed and a lift in the air, slapped down on a landing.
const sway = swayer([[8, 1.0, 2.7, 1.3, 0], [8, 1.1, 2.4, 1.4, 60], [7, 1.2, 2.2, 1.5, 50]], [
  [200, 11, (vx, vy, ax, ay, f) => 0.08 + 0.0016 * vx * f + 0.0001 * ax * f + 0.00025 * ay, -0.2, 0.75],
]);
// Frost glinting round her while her storm rolls: little four-point stars at fixed spots, each winking on its own beat.
const GLINT = [[-16, -40, 0], [14, -52, 1.7], [-20, -18, 3.1], [18, -26, 4.4], [-6, -60, 5.6]];
function glints(g, t) {
  for (const [x, y, ph] of GLINT) {
    const k = Math.max(0, Math.sin(t * 3 + ph));
    if (k < 0.05) continue;
    const s = 3.4 * k;
    g.fillStyle = `rgba(230,250,255,${0.9 * k})`;
    g.beginPath();
    g.moveTo(x, y - s);
    g.lineTo(x + s * 0.25, y - s * 0.25);
    g.lineTo(x + s, y);
    g.lineTo(x + s * 0.25, y + s * 0.25);
    g.lineTo(x, y + s);
    g.lineTo(x - s * 0.25, y + s * 0.25);
    g.lineTo(x - s, y);
    g.lineTo(x - s * 0.25, y - s * 0.25);
    g.closePath();
    g.fill();
  }
}
// Behind her baked back (sniper.js C.under): the back hem, the braid off the head.
function rimeUnder(g, P, r, o, dx, head) {
  const S = sway(o);
  g.save();
  g.translate(dx, 0);
  hem(g, P, r, S.s[0], o.skin);
  g.restore();
  if (!head) return;
  g.save();
  g.translate(head[0], head[1]);
  g.rotate(head[2]);
  braid(g, S.th.map((th, i) => bend(downIn(g, th), [-1, 0], [0.18, 0.1, 0.05][i])));
  g.restore();
}
// Over her baked back (C.over): the storm's frost round her.
function rimeOver(g, P, r, o, dx) {
  if (!o.skin) return;
  g.save();
  g.translate(dx, 0);
  glints(g, (o.t ?? 0) / 1000);
  g.restore();
}

const RIME_C = { id: 'ri', back: rimeBack, front: rimeFront, head: rimeHead, under: rimeUnder, over: rimeOver };
export function stampRime(g, o, look, gun) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  STAMP = true;
  try {
    stampSniper(g, o, { ...look, cape: 'none' }, gun, RIME_C);
  } finally {
    STAMP = false;
    g.restore();
  }
}
export function rimeBody(g, o, bob, swing, air, look, reach, gun, draw) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach && reach.map(([x, y]) => [x / BUFF, y / BUFF]), gun, draw, RIME_C);
  g.restore();
}
