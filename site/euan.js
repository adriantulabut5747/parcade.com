// The Illusionist (Euan), reworked (Adrian, Nov 15: a man, quiet but deadly, intimidating, a black-magic card magician, not a clown; he sent
// pictures of a card-throwing gambler to copy, which I can't (another game's character), so this is an original take on the same feel; no
// sheet, built straight into the game): the Sniper's body (sniper.js), BUFF 1.12. A pale round head under a tall black top hat tipped low,
// its wide brim throwing his eyes into shadow; a bone-white half mask over the front of his face with one cold gold eye in its hole; black
// hair slicked back to the nape. A long black frock coat with a high collar, its split tails fraying into black smoke at the hem; a charcoal
// waistcoat with bone buttons and a silver watch chain; a cravat in team colour with a bone pin; white cuffs on black hands; white spats.
// Three black cards with bone edges hang in the air behind him. During Double Trouble (`skin`: him and his copies) the hat is gone and the
// slicked hair shows. Every colour, size and detail here is mine, unconfirmed.
// Dec 12 (Adrian: keep "the old intimidating mask and dark one"; a faceless redesign the same day was rejected): the same look, with
// worked bone on the mask (a shadow under the brim's edge, the carved cheek deeper), folds and light on the coat, a crease down the
// trousers, and the coat's split tails and the three cards on springs (springs.js): the tails trail on a run, lift in the air and slap down
// on a landing, smoke curling off them; the cards lag and swing past when he stops. Live in a fight (`euanUnder`); portraits and films draw
// them still (`STAMP`).
import { O, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, clamp, lerp, add, inked, limb, hand, shoe, tube, headPath, drawFace, torsoPath, angOf, stampSniper, sniperBody } from './sniper.js';
import { swayer } from './springs.js';

export const BUFF = 1.12;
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
const COAT = ['#34333b', '#19181e', '#09080b'];
const FAR = '#141318';
const VEST = ['#46454c', '#24232a'];
const BONE = '#ece6d6';
const BONE_DARK = '#b9b19c';
const SILVER = '#c9ccd2';
const EYE = '#ffd35c';
const SKIN = ['#f2e6dc', '#dccbbf', '#a8938a'];
const HAIR = ['#2c2a30', '#0c0b0e'];
// Set on first draw: O isn't there yet when this file loads (the import cycle).
let ARM_W, LEG_W, HAND;
const init = () => {
  if (ARM_W) return;
  ARM_W = O.limbW + 0.4;
  LEG_W = O.limbW + 0.4;
  HAND = O.handR * 1.04;
};
let STAMP = false;

// ---------- Head ----------
// The half mask over the front of the face, from the brow to the cheek, with the front eye's hole; in the hole a cold gold slit.
function mask(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  const lx = look * rx * 0.1;
  const ex = rx * 0.46 + lx;
  const ey = ry * 0.42;
  g.save();
  g.beginPath();
  headPath(g, rx + 0.4, ry + 0.4);
  g.clip();
  inked(g, grad(g, rx * 0.2, -ry * 0.3, rx, ry * 0.8, '#fbf7ee', BONE, BONE_DARK), () => {
    g.moveTo(rx * 0.18 + lx, -ry * 0.4);
    g.lineTo(rx * 1.3, -ry * 0.4);
    g.lineTo(rx * 1.3, ry * 0.62);
    g.quadraticCurveTo(rx * 0.86, ry * 0.95, rx * 0.5 + lx, ry * 0.78);
    g.quadraticCurveTo(rx * 0.22 + lx, ry * 0.62, rx * 0.2 + lx, ry * 0.36);
    g.closePath();
  }, 1.2);
  // A thin crack down from the eyehole, and a carved line along the cheek.
  line(g, 'rgba(60,50,40,.55)', 0.5, ex + rx * 0.08, ey + 2.2, ex + rx * 0.02, ey + 4.6);
  line(g, 'rgba(60,50,40,.3)', 0.5, rx * 0.36 + lx, ry * 0.66, rx * 0.86, ry * 0.8);
  // Worked bone: the cheek hollowed under the carved line, a hard light along the brow, a hairline crack across the far edge.
  ell(g, 'rgba(120,104,84,.22)', rx * 0.7 + lx, ry * 0.74, rx * 0.26, ry * 0.08, -0.2);
  line(g, 'rgba(255,252,240,.7)', 0.7, rx * 0.3 + lx, -ry * 0.3, rx * 0.9, -ry * 0.32);
  g.strokeStyle = 'rgba(60,50,40,.35)';
  g.lineWidth = 0.4;
  g.beginPath();
  g.moveTo(rx * 0.22 + lx, ry * 0.1);
  g.lineTo(rx * 0.3 + lx, ry * 0.2);
  g.lineTo(rx * 0.26 + lx, ry * 0.32);
  g.stroke();
  g.restore();
  // The hole: dark, slanting down to the nose.
  g.fillStyle = '#0c0a0e';
  g.beginPath();
  g.moveTo(ex - 2.6, ey - 1.9);
  g.lineTo(ex + 2.6, ey - 1.2);
  g.quadraticCurveTo(ex + 2.4, ey + 1.8, ex, ey + 1.7);
  g.quadraticCurveTo(ex - 2.4, ey + 1.4, ex - 2.6, ey - 1.9);
  g.closePath();
  g.fill();
  if (blink || face === 'shut' || face === 'ko') return;
  // The eye: a narrow gold slit, narrower when he aims.
  const h = face === 'focus' || face === 'angry' ? 0.45 : 0.75;
  ell(g, 'rgba(255,211,92,.22)', ex, ey, 2.6, 1.6);
  ell(g, EYE, ex + 0.2, ey + 0.1, 1.3, h, -0.12);
  ell(g, '#fff6d8', ex + 0.5, ey - 0.05, 0.4, Math.min(0.35, h * 0.6));
}
function euanHead(g, face, blink, look, skin) {
  const rx = O.headRx;
  const ry = O.headRy;
  g.beginPath();
  headPath(g, rx, ry);
  const sk = g.createRadialGradient(rx * 0.28, -ry * 0.1, 0, rx * 0.1, 0, rx * 1.35);
  SKIN.forEach((c, i) => sk.addColorStop(i / 2, c));
  g.fillStyle = sk;
  g.fill();
  g.save();
  g.clip();
  // Slicked hair at the back of the head, down to the nape.
  inked(g, grad(g, -rx, -ry, -rx * 0.2, ry, ...HAIR), () => {
    g.moveTo(-rx * 0.2, -ry * 1.2);
    g.quadraticCurveTo(-rx * 0.35, ry * 0.1, -rx * 0.62, ry * 0.86);
    g.lineTo(-rx * 1.3, ry * 1.1);
    g.lineTo(-rx * 1.3, -ry * 1.2);
    g.closePath();
  }, 1);
  if (!skin) {
    // The brim's shadow over his eyes, deep, lower toward the back.
    g.fillStyle = 'rgba(8,6,10,.66)';
    g.beginPath();
    g.moveTo(-rx * 1.2, -ry * 0.4);
    g.lineTo(rx * 1.2, -ry * 0.4);
    g.lineTo(rx * 1.2, ry * 0.2);
    g.quadraticCurveTo(rx * 0.2, ry * 0.46, -rx * 1.2, ry * 0.3);
    g.closePath();
    g.fill();
  }
  if (WARM) ell(g, WARMC + '.28)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  drawFace(g, face, blink, look);
  mask(g, face, blink, look);
  if (skin) {
    // No hat: the hair slicked straight back over the crown, a sharp peak at the brow.
    inked(g, grad(g, 0, -ry * 1.2, 0, 0, ...HAIR), () => {
      g.moveTo(rx * 0.96, -ry * 0.3);
      g.bezierCurveTo(rx * 0.9, -ry * 1.1, -rx * 0.6, -ry * 1.3, -rx * 1.06, -ry * 0.2);
      g.quadraticCurveTo(-rx * 1.0, ry * 0.4, -rx * 0.7, ry * 0.8);
      g.quadraticCurveTo(-rx * 0.5, ry * 0.1, -rx * 0.2, -ry * 0.36);
      g.lineTo(rx * 0.28, -ry * 0.1);
      g.lineTo(rx * 0.5, -ry * 0.42);
      g.closePath();
    }, 1.5);
    g.strokeStyle = 'rgba(200,205,220,.35)';
    g.lineWidth = 0.7;
    g.beginPath();
    for (const k of [0.1, 0.4, 0.7]) {
      g.moveTo(rx * (0.7 - k * 0.3), -ry * (0.5 + k * 0.3));
      g.quadraticCurveTo(-rx * 0.2, -ry * (1.0 + k * 0.05), -rx * (0.7 + k * 0.2), -ry * (0.1 - k * 0.6));
    }
    g.stroke();
    return;
  }
  // The top hat, tipped forward and low: a wide flat brim, a tall crown flaring a little at the top, a dark band.
  g.save();
  g.translate(rx * 0.06, -ry * 0.36);
  g.rotate(0.1);
  const cw = rx * 0.82;
  const top = -ry * 1.6;
  inked(g, grad(g, -cw, 0, cw, 0, '#2a2930', '#121116', '#050407'), () => {
    g.moveTo(-cw, -0.5);
    g.lineTo(-cw * 1.08, top);
    g.quadraticCurveTo(0, top - 1.6, cw * 1.08, top);
    g.lineTo(cw, -0.5);
    g.closePath();
  }, 1.7);
  ell(g, '#1c1b21', 0, top, cw * 1.08, 1.6);
  g.strokeStyle = INK;
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(0, top, cw * 1.08, 1.6, 0, 0, TAU);
  g.stroke();
  // The band, oxblood silk, a thin silver line along it.
  inked(g, '#3a1216', () => g.rect(-cw * 1.01, -4.6, cw * 2.02, 3.6), 1);
  line(g, 'rgba(201,204,210,.55)', 0.5, -cw, -4, cw, -4);
  // The sheen down the crown.
  line(g, 'rgba(255,255,255,.14)', 1.6, cw * 0.4, top + 2, cw * 0.36, -6);
  // The brim, wide and flat, curling up a touch at both ends.
  inked(g, grad(g, 0, -1.6, 0, 2, '#2a2930', '#08070a'), () => {
    g.moveTo(-rx * 1.62, -1.6);
    g.quadraticCurveTo(-rx * 1.2, 0, -cw, -0.6);
    g.lineTo(cw, -0.6);
    g.quadraticCurveTo(rx * 1.2, 0, rx * 1.66, -1.4);
    g.quadraticCurveTo(rx * 1.3, 2.4, 0, 2.2);
    g.quadraticCurveTo(-rx * 1.3, 2.4, -rx * 1.62, -1.6);
    g.closePath();
  }, 1.6);
  line(g, 'rgba(255,255,255,.12)', 0.8, -rx * 1.2, 0.2, rx * 1.2, 0.2);
  g.restore();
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
// A card in the air: black back, bone edge, a silver eye-sigil; a, rotation.
function card(g, x, y, a, s) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(s, s);
  inked(g, BONE, () => g.roundRect(-2.6, -3.8, 5.2, 7.6, 0.7), 0.8);
  inked(g, '#141218', () => g.roundRect(-1.9, -3.1, 3.8, 6.2, 0.5), 0.4);
  g.strokeStyle = SILVER;
  g.lineWidth = 0.4;
  g.beginPath();
  g.ellipse(0, 0, 1.2, 0.7, 0, 0, TAU);
  g.stroke();
  ell(g, SILVER, 0, 0, 0.35, 0.35);
  g.restore();
}
// The frock coat's split tails behind the legs, blown back with speed, fraying into black smoke at the hem.
function coatTails(g, P, r, s = clamp((P.vx || 0) * 0.035, 0, 8), lift = P.air ? 4 : 0) {
  const B = add(r.hip, r.R(-O.bot - 0.5, -2));
  const A = add(r.hip, r.R(O.bot - 0.5, -2));
  const len = O.hipH + 1;
  const back = [B[0] - 5 - s * 1.8, B[1] + len - s * 0.7 - lift];
  const front = [A[0] + 3 - s * 0.6, A[1] + len - 2 - s * 0.3 - lift * 0.5];
  const mid = [lerp(back[0], front[0], 0.5) - 1, lerp(back[1], front[1], 0.5) - 5];
  inked(g, grad(g, 0, B[1], 0, back[1], COAT[1], COAT[2]), () => {
    g.moveTo(A[0], A[1]);
    g.lineTo(B[0], B[1]);
    g.quadraticCurveTo(B[0] - 3 - s * 0.7, B[1] + len * 0.5, back[0], back[1]);
    g.lineTo(lerp(back[0], mid[0], 0.5), lerp(back[1], mid[1], 0.5) + 1.5);
    g.lineTo(mid[0], mid[1]);
    g.lineTo(lerp(mid[0], front[0], 0.5), lerp(mid[1], front[1], 0.5) + 1.5);
    g.lineTo(front[0], front[1]);
    g.closePath();
  }, 1.6);
  // The split between the tails.
  line(g, 'rgba(0,0,0,.55)', 0.9, lerp(B[0], A[0], 0.45), B[1] + 3, mid[0], mid[1]);
  // Smoke off the hem.
  for (const [p, k] of [[back, 1], [mid, 0.7], [front, 0.8]]) {
    ell(g, 'rgba(10,8,14,.55)', p[0] - 1.5 - s * 0.3, p[1] + 1.5, 2.6 * k, 1.8 * k);
    ell(g, 'rgba(10,8,14,.3)', p[0] - 4 - s * 0.6, p[1] + 3, 2 * k, 1.4 * k);
  }
}
function euanTorso(g, P, r, look) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The coat.
  g.beginPath();
  torsoPath(g);
  g.fillStyle = grad(g, 0, -T - 1, 0, 1, COAT[0], COAT[1]);
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(0,0,0,.35)', -O.bot, -T * 0.45, 3.5, T * 0.8);
  // Folds pulled toward the belt at the back, a cold rim of light down the shoulder.
  g.strokeStyle = 'rgba(0,0,0,.45)';
  g.lineWidth = 0.6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-3, -T + 3);
  g.quadraticCurveTo(-2, -T * 0.5, -2.8, -2.6);
  g.moveTo(-5.2, -T * 0.6);
  g.quadraticCurveTo(-4, -T * 0.32, -4.4, -2.8);
  g.stroke();
  line(g, 'rgba(190,195,215,.16)', 0.9, -O.top + 0.4, -T + 0.6, -O.bot + 0.8, -T * 0.4);
  // The waistcoat showing down the open front.
  inked(g, grad(g, 0, -T, 0, 0, ...VEST), () => {
    g.moveTo(0.6, -T - 1);
    g.lineTo(O.top + 2, -T - 1);
    g.lineTo(O.bot + 1, 0);
    g.lineTo(1.6, 0);
    g.closePath();
  }, 1);
  for (const y of [-T + 6, -T + 8.6, -T + 11.2]) ell(g, BONE, 3.8 + (y + T) * 0.08, y, 0.6, 0.6);
  // The watch chain, a silver loop from the button to the pocket.
  g.strokeStyle = SILVER;
  g.lineWidth = 0.5;
  g.beginPath();
  g.moveTo(4.6, -T + 8.6);
  g.quadraticCurveTo(5.4, -T + 11, 7, -T + 10);
  g.stroke();
  if (WARM) ell(g, WARMC + '.24)', 0, 1.5, 8, 2.5);
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The lapel edge.
  line(g, 'rgba(0,0,0,.6)', 0.9, 1.2, -T + 1, 1.6, -0.5);
  // The belt under the coat.
  inked(g, '#0f0e12', () => g.roundRect(-O.bot - 0.6, -3, O.bot * 2 + 1.2, 2.4, 0.9), 1.1);
  inked(g, SILVER, () => g.roundRect(2, -3.3, 2.4, 3, 0.5), 0.6);
  // The pistol rides at the hip when it isn't in his hand.
  if (look.holster) {
    g.save();
    g.translate(1, -0.6);
    g.rotate(0.25);
    inked(g, '#0f0d10', () => g.roundRect(-1.4, -1, 3, 5.6, 1), 0.9);
    g.restore();
  }
  // The high collar standing up behind his jaw, its points flared.
  inked(g, COAT[2], () => {
    g.moveTo(-O.top - 1.6, -T + 2);
    g.lineTo(-O.top - 2.6, -T - 6);
    g.lineTo(-O.top + 1.4, -T - 3.6);
    g.lineTo(O.top - 1, -T - 3.4);
    g.lineTo(O.top + 1.6, -T + 0.6);
    g.closePath();
  }, 1.3);
  // The cravat in team colour, folded under the chin, a bone pin through it.
  inked(g, SCARF, () => {
    g.moveTo(-0.4, -T - 1.2);
    g.quadraticCurveTo(2.2, -T - 2, 4, -T - 0.8);
    g.quadraticCurveTo(3.6, -T + 3.2, 2.2, -T + 6);
    g.quadraticCurveTo(0.8, -T + 3, -0.4, -T - 1.2);
    g.closePath();
  }, 0.9);
  line(g, SCARF_DARK, 0.6, 1.8, -T - 0.6, 2.2, -T + 4);
  ell(g, BONE, 2.1, -T + 1.4, 0.65, 0.65);
  g.restore();
}
function euanLeg(g, P, r, i) {
  const L = r.legs[i];
  const near = i === 0;
  limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
  tube(g, r.hips[i], L.j, 4.5, near ? '#1a191e' : FAR, 2.2);
  if (near) line(g, 'rgba(200,205,220,.16)', 0.55, lerp(r.hips[i][0], L.j[0], 0.1) + 0.8, lerp(r.hips[i][1], L.j[1], 0.1), lerp(L.j[0], L.e[0], 0.7) + 0.8, lerp(L.j[1], L.e[1], 0.7));
  shoe(g, L.e, P.feet[i].ang || 0, near);
  // White spats over the shoe tops.
  band(g, L, 0.8, 0.95, LEG_W - 0.2, near ? BONE : BONE_DARK);
}
function euanBack(g, P, r, t, look) {
  if (!STAMP) {
    cards(g, r, t, [0, 0]);
    coatTails(g, P, r);
  }
  const hs = P.hands || [];
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  tube(g, r.fS, r.farArm.j, 5, FAR, 2.4);
  band(g, r.farArm, 0.5, 0.86, ARM_W, FAR);
  band(g, r.farArm, 0.86, 0.95, ARM_W, BONE_DARK);
  hand(g, r.farArm.e, HAND * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  euanLeg(g, P, r, 1);
  euanLeg(g, P, r, 0);
  euanTorso(g, P, r, look);
}
// The near arm: the coat sleeve to the wrist and a white cuff.
function euanFront(g, r, shape) {
  limb(g, ARM_W, [r.nS, r.nearArm.j, r.nearArm.e], true);
  tube(g, r.nS, r.nearArm.j, 5, COAT[1], 2.4);
  band(g, r.nearArm, 0.5, 0.86, ARM_W, COAT[1]);
  band(g, r.nearArm, 0.86, 0.95, ARM_W, BONE);
  hand(g, r.nearArm.e, HAND, shape, angOf(r.nearArm.j, r.nearArm.e), true);
}

// Three black cards hanging in the air behind him, each lagging by its share of lag (springs).
function cards(g, r, t, lag) {
  const w = Math.sin(t * 1.8) * 1.4;
  card(g, r.sh[0] - 14 + lag[0] * 0.8, r.sh[1] - 6 + w + lag[1] * 0.8, -0.35 + lag[0] * 0.02, 1);
  card(g, r.sh[0] - 18 + lag[0] * 1.2, r.sh[1] + 7 - w + lag[1] * 1.2, 0.25 + lag[0] * 0.03, 0.85);
  card(g, r.sh[0] - 9 + lag[0], r.sh[1] + 16 + w * 0.6 + lag[1], -0.1 + lag[0] * 0.025, 0.75);
}
// The tails' swing (back with his speed, up when falling, slapped down on a landing) and the cards' lag (two springs).
const sway = swayer([], [
  [140, 9.5, (vx, vy, ax, ay, f) => clamp(vx * f * 0.03 + ax * f * 0.0015, -1.5, 8), -2, 9],
  [100, 7, (vx, vy) => clamp(vy * 0.012, -2, 6), -3, 7],
  [40, 4.2, (vx) => -vx * 0.035, -12, 12],
  [40, 4.2, (vx, vy) => -vy * 0.02, -9, 9],
]);
// Behind his baked back (sniper.js C.under): the cards and the tails, live. Each copy has its own (client.js gives each its own id).
function euanUnder(g, P, r, o, dx) {
  const S = sway(o);
  const f = o.f || 1;
  g.save();
  g.translate(dx, 0);
  cards(g, r, (o.t ?? 0) / 1000, [(S.s[2] * f) / BUFF, S.s[3] / BUFF]);
  coatTails(g, P, r, S.s[0], S.s[1]);
  g.restore();
}

const EUAN_C = { id: 'eu', back: euanBack, front: euanFront, head: euanHead, under: euanUnder };
// In a fight, stamped from sprites like the Sniper, BUFF times his size. look: { color, warm }.
export function stampEuan(g, o, look, gun) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  STAMP = true;
  try {
    stampSniper(g, o, { ...look, cape: 'none' }, gun, EUAN_C);
  } finally {
    STAMP = false;
    g.restore();
  }
}
// Portraits and films. A film's reach points are world points, so they're scaled back to land where the film put them (his cup at tea).
export function euanBody(g, o, bob, swing, air, look, reach, gun, draw) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach && reach.map(([x, y]) => [x / BUFF, y / BUFF]), gun, draw, EUAN_C);
  g.restore();
}
