// Dusk, reworked (Adrian, Nov 15: a girl, short hair, the glasses from his reference, more intimidating; a librarian with dark ink magic; no
// sheet, built straight into the game): the Sniper's body (sniper.js). A pale round head under a short black bob cut blunt at the jaw, spiky
// side-swept bangs with one lock down between the eyes, thin dark-red oval glasses; heavy lids over cold ink eyes, and when she aims (focus,
// angry) the lenses glare white over them. A high-collared ink-navy long coat open over a dark skirt and black stockings, its tails dripping
// ink at the hem; a cream shirt collar with a ribbon tie in team colour, gold buttons, a chained grimoire on the back hip, a big calligraphy
// brush slung across her back, ink drops hanging in the air round her. After her ink connects (`skin`) she's a shadow: the whole of her goes
// black and only the lenses glow. Every colour, size and detail here is mine, unconfirmed.
import { O, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, clamp, lerp, add, inked, limb, hand, shoe, tube, headPath, drawFace, torsoPath, angOf, stampSniper, sniperBody } from './sniper.js';

export const BUFF = 1.08;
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
// Normal and shadow (`skin`) colours.
const LOOK = {
  false: { coat: ['#3a4766', '#1c2338', '#0c101c'], far: '#161c2c', skirt: '#1e2334', hair: ['#3e4558', '#16191f', '#050608'], shine: 'rgba(170,190,220,.6)', skin: ['#f8f0ea', '#e8dad4', '#b9a3a0'], collar: '#ece4d4', trim: '#ffd35c', book: '#4a2a1c' },
  true: { coat: ['#191c26', '#0b0d13', '#030407'], far: '#08090e', skirt: '#08090e', hair: ['#14161c', '#08090c', '#020203'], shine: 'rgba(120,140,170,.25)', skin: ['#3a3f4c', '#2a2e38', '#171a21'], collar: '#20232c', trim: '#3a3f4c', book: '#14100e' },
};
const FRAME = '#4a1f1c';
const GLOW = '#d7f4ff';
const INKY = '#0a0d1a';
// Set on first draw: O isn't there yet when this file loads (the import cycle).
let ARM_W, LEG_W, HAND;
const init = () => {
  if (ARM_W) return;
  ARM_W = O.limbW + 0.5;
  LEG_W = O.limbW + 0.6;
  HAND = O.handR * 1.04;
};

// ---------- Head ----------
// Heavy lids over drawFace's eyes: skin over their tops and a lid line slanting down toward the nose, a lash flick at the outer end.
function lids(g, face, look, skin) {
  if (!['calm', 'focus', 'angry', 'grit', 'effort', 'worried'].includes(face)) return;
  const rx = O.headRx;
  const ry = O.headRy;
  const s = ry / 12;
  const lx = look * rx * 0.1;
  const drop = face === 'angry' ? 0.5 : face === 'focus' ? 0.4 : 0.3;
  for (const [i, [x, y, w]] of [[-rx * 0.06 + lx, ry * 0.42, 1], [rx * 0.46 + lx, ry * 0.42, 0.86]].entries()) {
    const inn = i === 0 ? 1 : -1;
    const top = y - 2.3 * s * 0.55;
    g.fillStyle = skin;
    g.beginPath();
    g.moveTo(x - 2 * s * w, y - 3 * s);
    g.lineTo(x + 2 * s * w, y - 3 * s);
    g.lineTo(x + 2 * s * w, top + inn * drop * s);
    g.lineTo(x - 2 * s * w, top - inn * drop * s);
    g.closePath();
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.15 * s;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - inn * 1.7 * s * w, top - drop * s);
    g.lineTo(x + inn * 1.5 * s * w, top + drop * s);
    // The lash flick at the outer corner.
    g.moveTo(x - inn * 1.7 * s * w, top - drop * s);
    g.lineTo(x - inn * 2.5 * s * w, top - drop * s - 0.9 * s);
    g.stroke();
  }
}
// Thin dark-red oval glasses on both eyes; the glare over the lenses when she aims; in shadow the lenses glow.
function glasses(g, face, look, dark) {
  const rx = O.headRx;
  const ry = O.headRy;
  const lx = look * rx * 0.1;
  const cy = ry * 0.42 + 0.3;
  const L = [[-rx * 0.06 + lx, 2.9], [rx * 0.46 + lx, 2.35]];
  const h = 2.05;
  const lens = (x, w) => g.roundRect(x - w, cy - h, w * 2, h * 2, h * 0.95);
  // The temples, back into the hair.
  line(g, FRAME, 0.55, L[0][0] - L[0][1], cy - 0.8, -rx * 0.6, ry * 0.26);
  line(g, FRAME, 0.55, L[1][0] + L[1][1], cy - 0.8, rx * 0.86, ry * 0.3);
  const glare = !dark && (face === 'focus' || face === 'angry');
  for (const [x, w] of L) {
    g.beginPath();
    lens(x, w);
    g.fillStyle = dark ? GLOW : 'rgba(205,225,245,.14)';
    g.fill();
    if (dark) ell(g, 'rgba(215,244,255,.14)', x, cy, w + 1, h + 0.8);
    if (glare) {
      g.save();
      g.beginPath();
      lens(x, w);
      g.clip();
      g.fillStyle = 'rgba(238,246,255,.9)';
      g.beginPath();
      g.moveTo(x - w - 1, cy - h - 1);
      g.lineTo(x + w + 1, cy - h - 1);
      g.lineTo(x + w + 1, cy + (face === 'angry' ? 1.2 : 0.2));
      g.lineTo(x - w - 1, cy - 0.6);
      g.closePath();
      g.fill();
      g.restore();
    }
    g.beginPath();
    lens(x, w);
    g.strokeStyle = FRAME;
    g.lineWidth = 0.6;
    g.stroke();
    if (!glare && !dark) line(g, 'rgba(255,255,255,.75)', 0.6, x + w * 0.2, cy - h * 0.7, x + w * 0.65, cy - h * 0.15);
  }
  // The bridge.
  g.strokeStyle = FRAME;
  g.lineWidth = 0.55;
  g.beginPath();
  g.moveTo(L[0][0] + L[0][1], cy - 0.7);
  g.quadraticCurveTo((L[0][0] + L[0][1] + L[1][0] - L[1][1]) / 2, cy - 1.8, L[1][0] - L[1][1], cy - 0.7);
  g.stroke();
}
// The bob in rx/ry units: the far strand by the face, over the crown, down the back, cut blunt and jagged at the jaw, up the cheek, then the
// bangs swept across the brow (the long lock between the eyes), into the far strand's inner edge.
const BOB = [
  ['M', 0.88, 0.92], ['Q', 1.08, 0.3, 1.0, -0.45], ['C', 0.8, -1.06, -0.4, -1.18, -0.86, -0.84], ['Q', -1.14, -0.42, -1.1, 0.5],
  ['L', -1.06, 0.95], ['L', -0.92, 0.85], ['L', -0.78, 0.97], ['L', -0.66, 0.85], ['L', -0.56, 0.94], ['Q', -0.5, 0.5, -0.52, 0.0],
  ['L', -0.34, 0.12], ['L', -0.2, -0.16], ['L', 0.14, 0.34], ['L', 0.26, -0.14], ['L', 0.44, 0.1], ['L', 0.58, -0.16], ['L', 0.74, 0.08],
  ['Q', 0.8, 0.55, 0.74, 0.96],
];
function bob(g, rx, ry) {
  for (const [k, ...v] of BOB) {
    const p = v.map((n, i) => n * (i % 2 ? ry : rx));
    if (k === 'M') g.moveTo(...p);
    else if (k === 'L') g.lineTo(...p);
    else if (k === 'Q') g.quadraticCurveTo(...p);
    else g.bezierCurveTo(...p);
  }
  g.closePath();
}
function duskHead(g, face, blink, look, skin) {
  const C = LOOK[!!skin];
  const rx = O.headRx;
  const ry = O.headRy;
  g.beginPath();
  headPath(g, rx, ry);
  const sk = g.createRadialGradient(rx * 0.28, -ry * 0.1, 0, rx * 0.1, 0, rx * 1.35);
  C.skin.forEach((c, i) => sk.addColorStop(i / 2, c));
  g.fillStyle = sk;
  g.fill();
  g.save();
  g.clip();
  // The hair's shadow down the face under the bangs.
  ell(g, skin ? 'rgba(0,0,0,.3)' : 'rgba(40,44,70,.16)', rx * 0.3, ry * 0.05, rx * 0.8, ry * 0.3);
  if (WARM) ell(g, WARMC + '.28)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  if (!skin) {
    drawFace(g, face, blink, look);
    if (!blink) lids(g, face, look, C.skin[1]);
  }
  inked(g, grad(g, -rx * 0.4, -ry * 1.4, rx * 0.5, ry * 0.9, ...C.hair), () => bob(g, rx, ry), 1.6);
  // Strands and the gloss band over the crown.
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(0,0,0,.45)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (const [x0, y0, cx, cy, x1, y1] of [[-0.6, -0.78, -0.98, -0.3, -0.9, 0.82], [-0.2, -0.95, -0.66, -0.4, -0.7, 0.8], [0.4, -0.9, 0.3, -0.5, 0.18, 0.28], [0.8, -0.55, 0.9, 0.0, 0.84, 0.8]]) {
    g.moveTo(x0 * rx, y0 * ry);
    g.quadraticCurveTo(cx * rx, cy * ry, x1 * rx, y1 * ry);
  }
  g.stroke();
  for (const [x0, y0, x1, y1] of [[-0.66, -0.66, -0.46, -0.82], [-0.32, -0.9, -0.12, -0.95], [0.04, -0.96, 0.18, -0.95], [0.34, -0.9, 0.4, -0.88]]) line(g, C.shine, 1.3, x0 * rx, y0 * ry, x1 * rx, y1 * ry);
  glasses(g, face, look, skin);
}

// ---------- Body ----------
// A band round a limb, from u0 to u1 of the way from j to e.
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
// A drop of ink: a teardrop point up.
function drop(g, x, y, r, fill) {
  inked(g, fill, () => {
    g.moveTo(x, y - r * 2.2);
    g.quadraticCurveTo(x + r * 1.3, y, x, y + r);
    g.quadraticCurveTo(x - r * 1.3, y, x, y - r * 2.2);
    g.closePath();
  }, 0.9);
  if (fill !== '#000') ell(g, 'rgba(160,190,255,.45)', x - r * 0.35, y - r * 0.2, r * 0.25, r * 0.45);
}
// The long coat's tails from the waist, behind the legs, blown back with speed, the hem ragged and dripping ink.
function coatTails(g, P, r, C) {
  const s = clamp((P.vx || 0) * 0.035, 0, 8);
  const lift = P.air ? 4 : 0;
  const B = add(r.hip, r.R(-O.bot - 0.5, -2));
  const A = add(r.hip, r.R(O.bot - 0.5, -2));
  const len = O.hipH - 4;
  const back = [B[0] - 5 - s * 1.7, B[1] + len - s * 0.7 - lift];
  const front = [A[0] + 4 - s * 0.6, A[1] + len - 1 - s * 0.3 - lift * 0.5];
  const at = (k) => [lerp(back[0], front[0], k / 6), lerp(back[1], front[1], k / 6) + (k % 2 ? -2.5 : 0.8)];
  inked(g, grad(g, 0, B[1], 0, back[1], C.coat[1], C.coat[2]), () => {
    g.moveTo(A[0], A[1]);
    g.lineTo(B[0], B[1]);
    g.quadraticCurveTo(B[0] - 3 - s * 0.7, B[1] + len * 0.5, back[0], back[1]);
    for (let k = 1; k < 6; k++) g.lineTo(...at(k));
    g.lineTo(front[0], front[1]);
    g.closePath();
  }, 1.6);
  // Ink running off the hem's points.
  for (const k of [0, 2, 4]) {
    const [x, y] = at(k);
    inked(g, INKY, () => g.roundRect(x - 0.9, y - 1, 1.8, 2.6 + k * 0.5, 0.9), 0.7);
    if (k === 2) drop(g, x - 0.4, y + 6, 0.9, INKY);
  }
  g.strokeStyle = 'rgba(0,0,0,.4)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(B[0] + 3, B[1] + 2);
  g.quadraticCurveTo(B[0] - s * 0.4, B[1] + len * 0.5, ...at(2));
  g.stroke();
}
function duskTorso(g, P, r, look, C) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The calligraphy brush slung across her back: the tuft below her back hip, the handle up past the far shoulder with a gold cord.
  g.save();
  g.translate(-O.bot + 0.5, -T * 0.4);
  g.rotate(-0.55);
  inked(g, grad(g, -1.2, 0, 1.2, 0, '#d9bb7c', '#8a6a34'), () => g.roundRect(-1.2, -16, 2.4, 22, 1), 0.9);
  for (const y of [-11, -4]) line(g, 'rgba(70,46,20,.7)', 0.7, -1.1, y, 1.1, y);
  inked(g, C.trim, () => g.roundRect(-1.6, 5, 3.2, 1.6, 0.5), 0.7);
  inked(g, INKY, () => {
    g.moveTo(-2, 6.6);
    g.quadraticCurveTo(-2.6, 11, 0, 15);
    g.quadraticCurveTo(2.6, 11, 2, 6.6);
    g.closePath();
  }, 0.9);
  line(g, 'rgba(160,190,255,.35)', 0.6, -0.8, 8, -0.4, 12);
  line(g, C.trim, 0.9, 0, -16, -2.4, -18.5);
  g.restore();
  // The coat.
  g.beginPath();
  torsoPath(g);
  g.fillStyle = grad(g, 0, -T - 1, 0, 1, C.coat[0], C.coat[1]);
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(0,0,0,.3)', -O.bot, -T * 0.45, 3.5, T * 0.8);
  ell(g, 'rgba(255,255,255,.08)', O.top * 0.5, -T * 0.75, 2.2, 3.4, 0.3);
  if (WARM) ell(g, WARMC + '.24)', 0, 1.5, 8, 2.5);
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The open front: the lapel edge down to the waist, gold buttons beside it.
  line(g, 'rgba(0,0,0,.55)', 0.9, 3.4, -T + 2, 2.2, -1);
  for (const y of [-T + 6.5, -T + 9.5]) inked(g, C.trim, () => g.arc(4.6, y, 0.75, 0, TAU), 0.5);
  // The belt, a gold buckle, the grimoire chained at the back hip.
  inked(g, '#1a1410', () => g.roundRect(-O.bot - 0.6, -3.2, O.bot * 2 + 1.2, 2.6, 0.9), 1.1);
  inked(g, C.trim, () => g.roundRect(1.8, -3.5, 2.8, 3.2, 0.6), 0.7);
  g.fillStyle = C.trim;
  for (let k = 0; k < 4; k++) {
    g.beginPath();
    g.arc(-3 - k * 0.9, -1 + k * 1.1, 0.45, 0, TAU);
    g.fill();
  }
  g.save();
  g.translate(-O.bot + 0.2, 3.6);
  g.rotate(0.18);
  inked(g, C.book, () => g.roundRect(-3, -2.6, 6, 7, 0.8), 1);
  inked(g, '#e6dcc4', () => g.rect(2.2, -2, 0.9, 5.8), 0.5);
  for (const [x, y] of [[-3, -2.6], [3, -2.6], [-3, 4.4], [3, 4.4]]) ell(g, C.trim, x, y, 0.8, 0.8);
  ell(g, C.trim, 0, 0.9, 1.1, 1.1);
  g.restore();
  // The pistol rides in a holster on the hip when it isn't in her hand.
  if (look.holster) {
    g.save();
    g.translate(1, -0.6);
    g.rotate(0.25);
    inked(g, '#1a1612', () => g.roundRect(-1.4, -1, 3, 5.6, 1), 0.9);
    g.restore();
  }
  // The high coat collar standing behind her neck, the shirt collar's points, the ribbon tie in team colour.
  inked(g, C.coat[2], () => {
    g.moveTo(-O.top - 1.4, -T + 1.5);
    g.lineTo(-O.top - 0.6, -T - 4.5);
    g.lineTo(O.top - 0.5, -T - 3.5);
    g.lineTo(O.top + 0.6, -T + 0.6);
    g.closePath();
  }, 1.3);
  inked(g, C.collar, () => {
    g.moveTo(-1.2, -T - 1);
    g.lineTo(1.2, -T + 2.6);
    g.lineTo(4.4, -T - 1.2);
    g.closePath();
  }, 0.9);
  inked(g, SCARF, () => {
    g.moveTo(1.2, -T + 1.4);
    g.lineTo(-1, -T - 0.4);
    g.lineTo(-0.8, -T + 2.8);
    g.closePath();
    g.moveTo(1.2, -T + 1.4);
    g.lineTo(3.6, -T + 0.2);
    g.lineTo(3.4, -T + 3);
    g.closePath();
  }, 0.8);
  inked(g, SCARF, () => {
    g.moveTo(0.6, -T + 1.8);
    g.lineTo(-0.6, -T + 9);
    g.lineTo(1.3, -T + 7.8);
    g.lineTo(2.8, -T + 9.2);
    g.lineTo(1.8, -T + 1.8);
    g.closePath();
  }, 0.8);
  line(g, SCARF_DARK, 0.6, 1.2, -T + 2, 1.2, -T + 5);
  g.restore();
}
function duskLeg(g, P, r, i, C) {
  const L = r.legs[i];
  const near = i === 0;
  limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
  // The dark skirt to just over the knee.
  tube(g, r.hips[i], L.j, 6.2, near ? C.skirt : C.far, 2.8);
  shoe(g, L.e, P.feet[i].ang || 0, near);
}
function duskBack(g, P, r, t, look) {
  const C = LOOK[!!look.skin];
  // Ink drops hanging in the air beside her.
  const w = Math.sin(t * 2.2) * 1.5;
  for (const [x, y, s] of [[-13, -4, 1.5], [-10, 10 + w, 1.1], [12, 2 - w, 1.2]]) drop(g, r.sh[0] + x, r.sh[1] + y, s, look.skin ? '#000' : INKY);
  coatTails(g, P, r, C);
  const hs = P.hands || [];
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  tube(g, r.fS, r.farArm.j, 5, C.far, 2.4);
  band(g, r.farArm, 0.6, 0.86, ARM_W, C.far);
  band(g, r.farArm, 0.86, 0.95, ARM_W, look.skin ? C.far : '#b8ad98');
  hand(g, r.farArm.e, HAND * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  duskLeg(g, P, r, 1, C);
  duskLeg(g, P, r, 0, C);
  duskTorso(g, P, r, look, C);
}
// The near arm: the coat sleeve to the wrist and a cream cuff (the front sprite isn't told about `skin`, so its sleeve is the dark one).
function duskFront(g, r, shape) {
  limb(g, ARM_W, [r.nS, r.nearArm.j, r.nearArm.e], true);
  tube(g, r.nS, r.nearArm.j, 5, '#232b42', 2.4);
  band(g, r.nearArm, 0.5, 0.86, ARM_W, '#232b42');
  band(g, r.nearArm, 0.86, 0.95, ARM_W, '#d8ccb4');
  hand(g, r.nearArm.e, HAND, shape, angOf(r.nearArm.j, r.nearArm.e), true);
}

const DUSK_C = { id: 'du', back: duskBack, front: duskFront, head: duskHead };
// In a fight, stamped from sprites like the Sniper, BUFF times his size. look: { color, warm }.
export function stampDusk(g, o, look, gun) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  stampSniper(g, o, { ...look, cape: 'none' }, gun, DUSK_C);
  g.restore();
}
// Portraits and films. A film's reach points are world points, so they're scaled back to land where the film put them (her cup at tea).
export function duskBody(g, o, bob, swing, air, look, reach, gun, draw) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach && reach.map(([x, y]) => [x / BUFF, y / BUFF]), gun, draw, DUSK_C);
  g.restore();
}
