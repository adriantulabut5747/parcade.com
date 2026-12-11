// Otto, the Foreman (Dec 8, Adrian: his pick of my three, Nov 30; one of Parcademy's Numbers 10-1, Parker's fight in Chapter 2 in Area
// 13's base, the man who dug it). In Chapter 1 he's the giant on the armoury's lip who throws you down the shaft with his hammer (Adrian's
// pick, Dec 8: his Ground Strike), then walks off west after William and Shade to his furnace hall.
// His look (docs/story.md, Nov 30): a slow, quiet giant; a riveted iron apron; scorched gloves; a welding visor pushed up on a bald head;
// a sledgehammer with a furnace-hot head. Every colour, size and detail of it here is mine, unseen by Adrian: a broad barrel body on the
// Sniper's (sniper.js), drawn OTTO_K times everyone's size by whoever stamps him (clockart.js); a smaller head for it, so he reads as a
// giant, not a big child; a dark canvas work shirt, sleeves rolled to the elbow; the apron two plates of iron on leather straps, riveted
// round, a seam at the waist, heat-stained at the hem, the Parcademy laurel stamped in gold on the bib (his one thing in the team's gold);
// leather gauntlets to mid-forearm, their fingers burnt black; steel-toed boots; the visor a green glass plate in a black frame on a band
// round the head, hinged up over the brow. Eyes only, heavy brows (`menace`), as the rule wants.
import { O, TAU, INK, lerp, add, inked, limb, shoe, tube, headPath, drawFace, angOf, sniperBody } from './sniper.js';

export const OTTO_K = 1.55;
// The hammer: the haft's length from the near hand (the knob end) to the head's middle; the far hand holds it FAR_ON up from the near.
export const HAFT = 26;
export const FAR_ON = 5;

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
const rivet = (g, x, y, r = 0.55) => {
  ell(g, '#1c1d1f', x + 0.15, y + 0.2, r + 0.2, r + 0.2);
  ell(g, '#8c9094', x, y, r, r);
  ell(g, 'rgba(255,255,255,.45)', x - r * 0.3, y - r * 0.35, r * 0.35, r * 0.3);
};
const SKIN = ['#dca88a', '#b47a5e'];
const SHIRT = ['#3a3834', '#201f1c'];
const SHIRT_FAR = '#171614';
const PANTS = '#2e2b27';
const PANTS_FAR = '#1d1b18';
const IRON = ['#73777b', '#4b4f53', '#2e3134'];
const STRAP = '#5c3b22';
const BRASS = '#b8913a';
const GLOVE = '#7c5434';
const GLOVE_D = '#5a3c24';
const SCORCH = '#22160e';
const LAUREL = '#c9a24a';
let ARM_W, LEG_W, GLOVE_R;
const init = () => {
  if (ARM_W) return;
  ARM_W = O.limbW + 1.7;
  LEG_W = O.limbW + 1.9;
  GLOVE_R = O.handR * 1.32;
};
// A stroke along a limb from u0 to u1 of the way (soldier.js's).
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

// ---------- Head: bald, the visor up ----------
const HEAD_S = 0.74;
function ottoHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  g.save();
  // A smaller head on the big body, sat down onto the neck by what it lost.
  g.translate(0, ry * (1 - HEAD_S));
  g.scale(HEAD_S, HEAD_S);
  g.beginPath();
  headPath(g, rx, ry);
  g.fillStyle = grad(g, rx * 0.5, -ry, -rx * 0.4, ry, ...SKIN);
  g.fill();
  g.save();
  g.beginPath();
  headPath(g, rx + 0.3, ry + 0.3);
  g.clip();
  // The brow's shade over the eyes, the jaw's under, the shine on the crown, a crease at the back of the skull.
  ell(g, 'rgba(90,40,24,.22)', rx * 0.25, ry * 0.2, rx * 0.95, ry * 0.16);
  ell(g, 'rgba(70,30,18,.22)', rx * 0.1, ry * 1.0, rx * 0.95, ry * 0.3);
  ell(g, 'rgba(255,240,226,.3)', -rx * 0.12, -ry * 0.62, rx * 0.38, ry * 0.16, -0.25);
  line(g, 'rgba(90,40,24,.35)', 0.7, -rx * 0.86, ry * 0.42, -rx * 0.6, ry * 0.56);
  g.restore();
  drawFace(g, face, blink, look);
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The visor's band round the head, over the crown.
  g.save();
  g.beginPath();
  headPath(g, rx + 0.6, ry + 0.6);
  g.clip();
  g.strokeStyle = INK;
  g.lineWidth = 3.2;
  g.beginPath();
  g.moveTo(-rx * 1.1, -ry * 0.02);
  g.quadraticCurveTo(0, -ry * 0.62, rx * 1.1, -ry * 0.34);
  g.stroke();
  g.strokeStyle = '#2c2a28';
  g.lineWidth = 1.8;
  g.stroke();
  g.restore();
  // The hinge, a brass bolt at the temple; the visor swung up on it over the brow, its glass to the sky.
  g.save();
  g.translate(rx * 0.42, -ry * 0.56);
  g.rotate(-0.42);
  inked(g, '#1b1c1e', () => g.roundRect(-6.6, -4.4, 14, 7.2, 1.8), 1.3);
  inked(g, grad(g, 0, -3, 0, 2, '#3f5a50', '#1a2622'), () => g.roundRect(-4.6, -2.8, 10, 4, 1), 0.7);
  line(g, 'rgba(220,255,240,.5)', 0.7, -2.8, -2.2, 0.4, -2.4);
  line(g, 'rgba(255,255,255,.12)', 0.5, -4.2, 0.6, 4.6, 0.4);
  g.restore();
  ell(g, INK, -rx * 0.34, -ry * 0.14, 1.9, 1.9);
  ell(g, BRASS, -rx * 0.34, -ry * 0.14, 1.2, 1.2);
  g.restore();
}

// ---------- Body ----------
// The barrel under the shirt: broader than everyone's at the shoulders and the hips.
function barrel(g) {
  const T = O.torso;
  g.moveTo(-O.bot - 1.6, 1.2);
  g.quadraticCurveTo(-O.bot - 3.4, -T * 0.55, -O.top - 2.8, -T + 0.2);
  g.quadraticCurveTo(0, -T - 2.6, O.top + 2.8, -T + 0.2);
  g.quadraticCurveTo(O.bot + 3.8, -T * 0.5, O.bot + 2.2, 1.2);
  g.quadraticCurveTo(0, 3.4, -O.bot - 1.6, 1.2);
  g.closePath();
}
// The apron: two iron plates, riveted round, from the chest to over the knees, on leather straps. y below 0 is the hip down.
const APRON_TOP = -O.torso + 3.2;
const APRON_BOT = O.hipH * 0.66;
function apronPath(g) {
  g.moveTo(-3.6, APRON_TOP);
  g.lineTo(6.2, APRON_TOP);
  g.quadraticCurveTo(7.4, APRON_TOP + 5, O.bot + 2.8, -3);
  g.lineTo(O.bot + 3.4, APRON_BOT);
  g.quadraticCurveTo(1, APRON_BOT + 1.8, -O.bot - 1.8, APRON_BOT - 0.6);
  g.lineTo(-O.bot - 2.2, -3);
  g.quadraticCurveTo(-5.4, APRON_TOP + 5, -3.6, APRON_TOP);
  g.closePath();
}
function apron(g) {
  const T = O.torso;
  // The straps over the shoulders, up from the bib's corners.
  for (const [x0, x1] of [[-3, -4.6], [5.6, 4.2]]) {
    g.lineCap = 'butt';
    line(g, INK, 3.4, x0, APRON_TOP + 1, x1, -T - 1.4);
    line(g, STRAP, 2, x0, APRON_TOP + 1, x1, -T - 1.4);
  }
  inked(g, grad(g, -4, APRON_TOP, 6, APRON_BOT, ...IRON), () => apronPath(g), 1.5);
  g.save();
  g.beginPath();
  apronPath(g);
  g.clip();
  // Light down the near edge, dark round the far; the seam at the waist where the two plates lap; heat stain at the hem.
  ell(g, 'rgba(255,255,255,.12)', O.bot + 1.6, (APRON_TOP + APRON_BOT) / 2, 1.6, 14);
  ell(g, 'rgba(0,0,0,.32)', -O.bot - 1.6, 0, 2.4, 16);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(-10, -3.6, 22, 1.1);
  g.fillStyle = 'rgba(255,255,255,.14)';
  g.fillRect(-10, -2.5, 22, 0.5);
  const hem = g.createRadialGradient(1, APRON_BOT + 2, 1, 1, APRON_BOT + 2, 9);
  hem.addColorStop(0, 'rgba(40,22,10,.6)');
  hem.addColorStop(0.6, 'rgba(120,96,56,.22)');
  hem.addColorStop(1, 'rgba(120,96,56,0)');
  g.fillStyle = hem;
  g.fillRect(-10, APRON_BOT - 8, 22, 12);
  ell(g, 'rgba(30,18,10,.35)', 4.4, APRON_BOT - 3.4, 2.2, 1.2, 0.3);
  ell(g, 'rgba(30,18,10,.3)', -3.2, APRON_BOT - 1.8, 1.6, 0.9, -0.2);
  // Scuffs on the bib.
  line(g, 'rgba(255,255,255,.18)', 0.5, -1.4, APRON_TOP + 10, 1.8, APRON_TOP + 9.2);
  line(g, 'rgba(0,0,0,.3)', 0.5, 2.6, APRON_TOP + 3.4, 4.6, APRON_TOP + 4.2);
  g.restore();
  // Rivets round the edge and along the seam.
  for (let k = 0; k <= 3; k++) rivet(g, lerp(-2.6, 5.2, k / 3), APRON_TOP + 1.3);
  for (let k = 0; k <= 4; k++) rivet(g, lerp(-O.bot - 0.8, O.bot + 2, k / 4), -2.2);
  for (let k = 0; k <= 4; k++) rivet(g, lerp(-O.bot - 0.6, O.bot + 2.2, k / 4), APRON_BOT - 1.2 + Math.sin((k / 4) * Math.PI) * 0.8);
  for (const y of [APRON_TOP + 5.5, -6.6, 3, 7.2]) {
    rivet(g, y < -3 ? 6.6 - (y - APRON_TOP) * 0.06 : O.bot + 2.2, y);
    rivet(g, y < -3 ? -3.8 - (y - APRON_TOP) * 0.3 : -O.bot - 1, y);
  }
  // Parcademy's laurel stamped in gold on the bib: two sprays round a cream point.
  const bx = 1.3;
  const by = APRON_TOP + 6.4;
  g.strokeStyle = LAUREL;
  g.lineWidth = 0.9;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.arc(bx, by, 2.6, Math.PI / 2 + s * 0.25, Math.PI / 2 + s * 2.3, s < 0);
    g.stroke();
    for (let k = 0; k < 3; k++) {
      const a = Math.PI / 2 + s * (0.7 + k * 0.6);
      ell(g, LAUREL, bx + Math.cos(a) * 2.6, by + Math.sin(a) * 2.6, 0.9, 0.45, a + s * 0.9);
    }
  }
  ell(g, '#efe2c0', bx, by - 0.3, 0.8, 0.8);
  // The belt behind it, showing at both sides, its buckle off to the near hip.
  inked(g, '#1a1410', () => g.roundRect(-O.bot - 2.6, -3.8, 2.2, 2.8, 0.6), 0.8);
  inked(g, '#1a1410', () => g.roundRect(O.bot + 2.6, -3.8, 1.6, 2.8, 0.6), 0.8);
}
function ottoTorso(g, P, r) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The neck, thick, out of the collar.
  inked(g, grad(g, 0, -T - 5, 0, -T, SKIN[1], '#9a654c'), () => g.roundRect(-3.4, -T - 5.2, 8, 6.4, 2), 1.4);
  g.beginPath();
  barrel(g);
  g.fillStyle = grad(g, 0, -T - 2, 0, 2, ...SHIRT);
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(0,0,0,.35)', -O.bot - 1, -T * 0.45, 3.6, T * 0.8);
  ell(g, 'rgba(255,255,255,.06)', O.bot + 1, -T * 0.55, 2.2, T * 0.6);
  // The shirt's open collar under the straps.
  line(g, 'rgba(0,0,0,.6)', 0.8, 0.8, -T - 1.6, 2.2, -T + 2.4);
  line(g, 'rgba(0,0,0,.6)', 0.8, 3.6, -T - 1.4, 2.2, -T + 2.4);
  g.restore();
  g.beginPath();
  barrel(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The bib with his chest; below the waist's seam the plates hang from it, swung back by most of his lean (Dec 8, /rate: bent over the
  // strike the whole apron stuck out behind him like a box).
  g.save();
  g.beginPath();
  g.rect(-24, -40, 48, 37);
  g.clip();
  apron(g);
  g.restore();
  g.save();
  g.translate(0.5, -3);
  g.rotate(-P.lean * 0.7);
  g.translate(-0.5, 3);
  g.beginPath();
  g.rect(-24, -3.05, 48, 30);
  g.clip();
  apron(g);
  g.restore();
  g.restore();
}
function ottoLeg(g, P, r, i) {
  const L = r.legs[i];
  const near = i === 0;
  limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
  tube(g, r.hips[i], L.j, 6, near ? PANTS : PANTS_FAR, 3.4);
  band(g, L, 0, 0.72, LEG_W - 0.2, near ? PANTS : PANTS_FAR);
  // Heavy boots: the shoe a size up, a steel toe cap.
  const ang = P.feet[i].ang || 0;
  g.save();
  g.translate(L.e[0], L.e[1]);
  g.scale(1.18, 1.18);
  shoe(g, [0, 0], ang, near);
  g.rotate(ang);
  const [bl, bh] = O.boot;
  ell(g, near ? '#4c5054' : '#2c2e31', bl * 0.5, bh * 0.02, bl * 0.17, bh * 0.36);
  ell(g, 'rgba(255,255,255,.3)', bl * 0.48, -bh * 0.14, bl * 0.06, bh * 0.1);
  g.restore();
}
// A forearm: the sleeve rolled to the elbow, bare skin, then the gauntlet's cuff flaring to mid-forearm; the glove its fingers burnt black.
function ottoArm(g, s, A, near, shape) {
  limb(g, ARM_W, [s, A.j, A.e], near);
  tube(g, s, A.j, 6, near ? SHIRT[1] : SHIRT_FAR, 2.8);
  const U = { j: s, e: A.j };
  band(g, U, 0.15, 0.82, ARM_W, near ? SHIRT[1] : SHIRT_FAR);
  // The roll at the elbow.
  band(g, U, 0.8, 1.02, ARM_W + 1.4, near ? '#4a4741' : '#26241f');
  band(g, A, 0.08, 0.44, ARM_W - 0.6, near ? SKIN[1] : '#8a5a44');
  // The cuff.
  const a = angOf(A.j, A.e);
  const at = (u) => [lerp(A.j[0], A.e[0], u), lerp(A.j[1], A.e[1], u)];
  const c0 = at(0.42);
  const c1 = at(0.92);
  const n = [-Math.sin(a), Math.cos(a)];
  const w0 = ARM_W * 0.7;
  const w1 = ARM_W * 0.95;
  inked(g, near ? GLOVE_D : '#3c2818', () => {
    g.moveTo(c0[0] + n[0] * w0, c0[1] + n[1] * w0);
    g.lineTo(c1[0] + n[0] * w1, c1[1] + n[1] * w1);
    g.lineTo(c1[0] - n[0] * w1, c1[1] - n[1] * w1);
    g.lineTo(c0[0] - n[0] * w0, c0[1] - n[1] * w0);
    g.closePath();
  }, 1.2);
  if (near) line(g, 'rgba(255,230,200,.18)', 0.6, c0[0] + n[0] * (w0 - 0.8), c0[1] + n[1] * (w0 - 0.8), c1[0] + n[0] * (w1 - 0.8), c1[1] + n[1] * (w1 - 0.8));
  // The glove: a big mitt round the grip, a stitched back, the fingers' end burnt.
  g.save();
  g.translate(A.e[0], A.e[1]);
  g.rotate(a);
  const R = GLOVE_R * (near ? 1 : 0.94);
  inked(g, near ? GLOVE : GLOVE_D, () => g.ellipse(0.3, 0, R * 1.08, R * (shape === 'open' ? 0.86 : 0.96), 0, 0, TAU), 1.4);
  g.save();
  g.beginPath();
  g.ellipse(0.3, 0, R * 1.08, R * 0.96, 0, 0, TAU);
  g.clip();
  ell(g, SCORCH, R * 0.95, 0.2, R * 0.7, R * 1.1);
  ell(g, 'rgba(34,22,14,.5)', R * 0.35, R * 0.4, R * 0.5, R * 0.5);
  if (near) ell(g, 'rgba(255,236,210,.22)', -R * 0.3, -R * 0.42, R * 0.45, R * 0.2, -0.3);
  g.restore();
  // A thumb over the grip and the knuckles' creases, so it reads as a glove, not a ball (Dec 8, /rate).
  inked(g, near ? GLOVE : GLOVE_D, () => g.ellipse(-R * 0.15, -R * 0.82, R * 0.42, R * 0.3, -0.5, 0, TAU), 1);
  line(g, 'rgba(20,12,6,.55)', 0.6, R * 0.45, -R * 0.55, R * 0.62, R * 0.45);
  line(g, 'rgba(20,12,6,.45)', 0.5, R * 0.1, -R * 0.62, R * 0.24, R * 0.55);
  if (near) {
    g.setLineDash([0.6, 0.8]);
    line(g, 'rgba(20,12,6,.6)', 0.45, -R * 0.5, -R * 0.2, R * 0.2, -R * 0.55);
    g.setLineDash([]);
  }
  g.restore();
}
function ottoBack(g, P, r) {
  ottoArm(g, r.fS, r.farArm, false, (P.hands || [])[1] || 'grip');
  ottoLeg(g, P, r, 1);
  ottoLeg(g, P, r, 0);
  ottoTorso(g, P, r);
}
const OTTO_C = { id: 'ot', back: ottoBack, front: (g, r, shape) => ottoArm(g, r.nS, r.nearArm, true, shape), head: ottoHead };

// The sledgehammer, laid along x from its knob behind the near hand (the gun's grip, sniper.js GRIP_IN_GUN, at 7.4) to the head HAFT on:
// a hickory haft, leather-wrapped at the grip, an iron collar; the head a short iron block, its two faces furnace-hot.
export function drawSledge(g) {
  const g0 = 7.4;
  const hx = g0 + HAFT;
  inked(g, grad(g, 0, -1.6, 0, 1.6, '#8a6038', '#5a3a1e'), () => g.roundRect(g0 - 5, -1.4, HAFT + 2, 2.8, 1.2), 1.2);
  line(g, 'rgba(255,230,190,.3)', 0.5, g0 + 8, -0.7, hx - 6, -0.7);
  // The leather wrap, criss-crossed.
  inked(g, '#2c1c10', () => g.roundRect(g0 - 4.6, -1.7, 12, 3.4, 1), 0.9);
  for (let x = g0 - 3.8; x < g0 + 6.6; x += 2.2) line(g, 'rgba(120,80,40,.6)', 0.5, x, -1.5, x + 1.4, 1.5);
  ell(g, '#2c1c10', g0 - 5, 0, 1.4, 2);
  // The collar, the head.
  inked(g, '#3a3c40', () => g.roundRect(hx - 5.4, -2.2, 2.4, 4.4, 0.6), 0.9);
  inked(g, grad(g, hx - 3, 0, hx + 4, 0, '#4a4b4e', '#2a2b2e'), () => g.roundRect(hx - 3.2, -6.8, 6.6, 13.6, 1.2), 1.4);
  // The faces glowing: white-gold at the strike, through orange, to dull red up the cheeks.
  for (const s of [-1, 1]) {
    const y0 = s * 6.8;
    const y1 = s * 2.6;
    g.fillStyle = grad(g, 0, y0, 0, y1, '#fff0b8', '#ffa23c', '#c4441a', 'rgba(110,30,14,0)');
    g.fillRect(hx - 3.2, Math.min(y0, y1), 6.6, Math.abs(y1 - y0));
    line(g, '#fff6d6', 0.8, hx - 2.4, y0 - s * 0.4, hx + 2.6, y0 - s * 0.4);
  }
  line(g, 'rgba(255,255,255,.2)', 0.6, hx - 2.4, -4.4, hx - 2.4, 4.4);
  ell(g, '#d9a24a', hx + 0.2, 0, 0.7, 0.7);
}

// His pose with the hammer: `grip` the near hand (the knob end), `a` the haft's angle. The far hand holds it FAR_ON up the haft.
export const sledgeReach = (grip, a, on = FAR_ON) => [[grip[0] + Math.cos(a) * on, grip[1] + Math.sin(a) * on], grip];
// Where the head's middle is, in his own frame.
export const sledgeHead = (grip, a) => [grip[0] + Math.cos(a) * HAFT, grip[1] + Math.sin(a) * HAFT];

// Facing right, feet at 0, his own size (the caller scales him by OTTO_K).
export function ottoBody(g, o, reach, aim) {
  init();
  sniperBody(g, { ...o, aim }, 0, 0, false, { color: '#8a1c1c', warm: false, cape: 'none' }, reach, 'sledge', drawSledge, OTTO_C);
}
