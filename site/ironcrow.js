// Shade's look, The Iron Crow (Dec 16, Adrian: "lets revamp shade next, same rules", the Sniper's sets the bar; of four tries he took D
// after "those hoods are bad, lets make it more scarier and more intimidating, like doctor doom hood, but like same black and powers are
// shadow and dark maybe some crows too", then "that hood is too big"). Dropped, never committed: A The Veil, B The Raven, C The Candle
// Thief; her Dec 10 look is in git before this. Every shape, colour and number here is mine: a black cowl close round the head (drawn
// 0.9 the body's head) over a black iron mask, a brow cut down in a V, her pale eyes burning through two slanted slits, a ridge to a point
// at the chin; a crow on her back shoulder; long crow feathers from the cowl's foot; dark quilted armour, her belt in team colour, her
// vials and blade; an iron vambrace on the near arm; her pale scarf; a cloak whose hem is a row of long feathers that fan out when she
// runs (on springs); while hidden, crows wheel round her in the shadow wisps. Original: no green hood, no rivets, no mouth grille.
import { O, TAU, PI, INK, WARM, WARMC, lerp, add, rot, poly, limb, hand, tube, inked, torsoPath, angOf, tailAt } from './sniper.js';
import { SCARF, SCARF_DARK } from './sniper.js';
import { clipTo, clothCols, drawCloth, fillP, hungMany, mid, strokeP, toAnkle, withSprings } from './wardrobe.js';
import { PALE, SILVER, grad, ell, line, paleEyes, softBoot, vial, band, shortBlade, scarfTail, SCARF_AT, SCARF_REST, swayOf, backOf, STIFF, wisps, sizes, stamping, shadeState } from './shade.js';
import { downIn } from './emman.js';

const hipPt = (P, r, x, y) => add(r.hip, rot(x, y, P.lean));
const T = () => O.torso;
// The silver crescent clasp (hers, kept by every look) at x, y.
function crescent(g, x, y, k = 1) {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  inked(g, grad(g, -2, -2, 2, 2, SILVER[0], SILVER[1]), () => {
    g.arc(0, 0, 2.3, -2.2, 2.2);
    g.arc(0.9, 0, 1.7, 2, -2, true);
    g.closePath();
  }, 0.9);
  ell(g, '#7fd8ff', -0.9, 0, 0.6, 0.6);
  g.restore();
}
// Legs: a slim legging to the knee, the shin bound or wrapped, a soft boot. wrapCol, x: the binding.
function legs(g, P, r, legCol, wrapCol, x, boot = softBoot) {
  const { LEG_W } = sizes();
  for (const i of [1, 0]) {
    const L = r.legs[i];
    const near = i === 0;
    limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
    tube(g, r.hips[i], L.j, 6.4, near ? legCol[0] : legCol[1], 2.6);
    band(g, L, 0.4, 0.9, LEG_W, near ? wrapCol[0] : wrapCol[1], x);
    boot(g, L.e, P.feet[i].ang || 0, near);
  }
}
// P.blade (her poster): the blade drawn in her fist, as shade.js does.
function bladeInHand(g, r, P) {
  if (P?.blade == null) return;
  g.save();
  g.translate(r.nearArm.e[0], r.nearArm.e[1]);
  g.rotate(P.blade);
  g.scale(1.4, 1.4);
  g.translate(0, 3);
  shortBlade(g, 13);
  g.restore();
}
function scarfLive(g, r, o, S, dx) {
  if (o.skin) return;
  const q = SCARF_AT(r);
  g.save();
  g.translate(q[0] + dx, q[1]);
  scarfTail(g, [0, 0], S.th.slice(0, 4).map((th, i) => backOf(downIn(g, th), STIFF[i])));
  g.restore();
}
// The feathers' colours: blue-black, a cool sheen on the vanes.
const FEATHER = { black: '#1f2531', blackL: '#3d475a', sheen: 'rgba(150,186,214,.34)', vane: 'rgba(120,150,176,.4)', shaft: 'rgba(170,190,210,.5)', armour: '#2d3441', armourD: '#161b23', beak: '#262b33', beakL: '#59606c' };
// One feather at 0,0 pointing along +x, len long, w wide: a pointed vane, its shaft, a sheen down one side.
export function feather(g, len, w, col = FEATHER.black, ink = 0.8) {
  inked(g, col, () => {
    g.moveTo(0, 0);
    g.quadraticCurveTo(len * 0.35, -w, len * 0.8, -w * 0.55);
    g.quadraticCurveTo(len * 1.02, -w * 0.12, len, 0.2);
    g.quadraticCurveTo(len * 0.7, w * 0.8, len * 0.3, w * 0.7);
    g.quadraticCurveTo(len * 0.08, w * 0.4, 0, 0);
    g.closePath();
  }, ink);
  strokeP(g, FEATHER.shaft, 0.35, () => {
    g.moveTo(len * 0.06, 0);
    g.quadraticCurveTo(len * 0.5, -w * 0.05, len * 0.92, 0.05);
  });
  strokeP(g, FEATHER.sheen, 0.5, () => {
    g.moveTo(len * 0.25, -w * 0.4);
    g.quadraticCurveTo(len * 0.55, -w * 0.62, len * 0.8, -w * 0.38);
  });
}
// The feather mantle over her shoulders: overlapping rows of black feathers pointing down and back, the crescent at the throat.
function crowMantle(g) {
  const t = T();
  const rows = [
    [-t - 1.6, [-O.top - 2.6, -O.top + 0.4, 0, 2.4, O.top + 1.4], 5.4],
    [-t + 1.4, [-O.top - 3, -O.top - 0.6, 1.6, O.top + 1.8], 5.8],
  ];
  for (const [y, xs, len] of rows)
    for (const [k, x] of xs.entries()) {
      g.save();
      g.translate(x, y + (k % 2) * 0.6);
      g.rotate(PI / 2 + 0.35 - k * 0.08);
      feather(g, len, 2, k % 2 ? FEATHER.blackL : FEATHER.black, 0.8);
      g.restore();
    }
  crescent(g, O.top - 0.2, -t + 0.8);
}
function crowTorso(g, P, r, look) {
  const t = T();
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  if (P.blade == null) {
    g.save();
    g.translate(-O.bot + 1, -t * 0.45);
    g.rotate(-0.75);
    shortBlade(g);
    g.restore();
  }
  g.beginPath();
  torsoPath(g);
  g.fillStyle = grad(g, 0, -t - 1, 0, 1, FEATHER.armour, FEATHER.armourD);
  g.fill();
  clipTo(g, () => torsoPath(g), () => {
    ell(g, 'rgba(6,8,12,.34)', -O.bot, -t * 0.45, 3.5, t * 0.8);
    // A quilted front: a diamond of stitched seams, a cool glint.
    strokeP(g, 'rgba(6,8,12,.6)', 0.7, () => {
      for (let k = -2; k <= 2; k++) {
        g.moveTo(-O.bot + k * 3.4, 0);
        g.lineTo(-O.bot + k * 3.4 + 9, -t);
        g.moveTo(O.bot + k * 3.4, 0);
        g.lineTo(O.bot + k * 3.4 - 9, -t);
      }
    });
    ell(g, 'rgba(170,200,226,.1)', O.top * 0.4, -t * 0.6, 2.4, 3.4, 0.3);
    if (WARM) ell(g, WARMC + '.24)', 0, 1.5, 8, 2.5);
  });
  strokeP(g, INK, 1.6, () => torsoPath(g));
  // Belt in her team colour, a silver buckle, her vials.
  inked(g, SCARF, () => g.roundRect(-O.bot - 1, -3.4, O.bot * 2 + 2, 3, 1.2), 1.2);
  line(g, SCARF_DARK, 0.7, -O.bot, -1.4, O.bot, -1.4);
  inked(g, SILVER[0], () => g.roundRect(O.bot - 3.6, -3.8, 2.8, 3.8, 0.7), 0.8);
  vial(g, -5.6, 'rgba(150,162,180,.5)');
  vial(g, 3.2, '#7fd8ff');
  // The scarf at her neck, two black feathers tied at its knot.
  inked(g, grad(g, 0, -t - 3, 0, -t + 3, PALE.lit, PALE.dark), () => g.roundRect(-O.top - 1.6, -t - 2.4, O.top * 2 + 3.4, 4.6, 2.2), 1.4);
  crowMantle(g);
  for (const [a, len] of [[PI / 2 - 0.2, 6], [PI / 2 + 0.25, 5]]) {
    g.save();
    g.translate(-O.top - 0.6, -t + 1.4);
    g.rotate(a);
    feather(g, len, 1.4, FEATHER.blackL, 0.6);
    g.restore();
  }
  g.restore();
}
// The cloak: dark cloth from the shoulders, its hem a row of long feathers that fan out like a wing when she runs.
function crowCloak(g, P, r, at) {
  const t = T();
  const top = [hipPt(P, r, -O.top - 3.6, -t + 1), hipPt(P, r, -O.top - 1.6, -t - 1.6), hipPt(P, r, 0, -t - 2.2), hipPt(P, r, O.top * 0.8, -t - 1.8)];
  withSprings(at, () => hungMany(g, 'crowcloak', top, 200, (h, ks, a, st, u) => {
    const amp = 0.08 + 0.2 * st.sp;
    const flare = 0.18 + 0.48 * st.sp;
    const cols = toAnkle(clothCols(ks, [17, 18.4, 17.6, 15].map((v) => v * u), (j) => a + (1 - j * 0.3) * flare, 6, st.ph, amp), -(O.ankleH + 9) * u);
    // The hem's feathers first, under the cloth: one per column and one between, fanning wider with speed.
    for (let j = 0; j < cols.length; j++) {
      for (const k of j < cols.length - 1 ? [0, 0.5] : [0]) {
        const e = k ? mid(cols[j][cols[j].length - 1], cols[j + 1][cols[j + 1].length - 1]) : cols[j][cols[j].length - 1];
        const d = angOf(cols[j][cols[j].length - 2], cols[j][cols[j].length - 1]) - (j - 1.5) * (0.08 + 0.12 * st.sp);
        h.save();
        h.translate(e[0] - Math.cos(d) * 2.4 * u, e[1] - Math.sin(d) * 2.4 * u);
        h.rotate(d);
        h.scale(u, u);
        feather(h, 9 - k * 2, 2.3, (j + k * 2) % 2 ? FEATHER.blackL : FEATHER.black, 0.9);
        h.restore();
      }
    }
    drawCloth(h, cols, FEATHER.black, { u, lining: '#0d1016', liningW: 1.6 * u, rim: 'rgba(160,190,214,.4)' });
  }, 54, 6.5));
}
function crowBack(g, P, r, t, look) {
  if (!stamping()) {
    crowCloak(g, P, r, null);
    if (!look.skin) scarfTail(g, SCARF_AT(r), SCARF_REST);
  }
  const { ARM_W, HAND } = sizes();
  const hs = P.hands || [];
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  tube(g, r.fS, r.farArm.j, 5, '#1d222b', 2.2);
  band(g, r.farArm, 0.48, 0.82, ARM_W, '#2e3540', 0);
  hand(g, r.farArm.e, HAND * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  legs(g, P, r, ['#262c37', '#1a1f28'], ['#353c48', '#272d37'], 0);
  crowTorso(g, P, r, look);
}
const IRON = { lit: '#4a525e', mid: '#262b33', dark: '#0e1014', edge: 'rgba(190,206,224,.42)', cowl: '#171a20', cowlL: '#2f3541' };
// A crow at 0,0 facing +x, s its size; flap -1..1 lifts the wings (0 folded, perched).
export function crow(g, s, flap = null) {
  g.save();
  g.scale(s, s);
  // A wing beating up (lift 1) or down (-1): a covert from the shoulder to the wrist, then four long primaries fanned back from it like
  // fingers, the trailing edge toward the tail.
  const wing = (lift, far) => {
    const col = far ? '#14171c' : '#1d2129';
    const a = Math.atan2(-lift * 9, -3 - 4.5 * (1 - Math.abs(lift)));
    const sg = lift >= 0 ? -1 : 1;
    g.save();
    g.translate(-0.6, -0.8);
    g.rotate(a);
    for (let k = 3; k >= 0; k--) {
      g.save();
      g.translate(3.6 - k * 0.5, sg * k * 0.5);
      g.rotate(sg * (k * 0.26 - 0.05));
      feather(g, 6.4 - k * 0.5, 1.5, k % 2 ? FEATHER.blackL : col, 0.6);
      g.restore();
    }
    inked(g, col, () => g.ellipse(2.4, sg * 0.3, 3.4, 2, 0, 0, TAU), 0.7);
    strokeP(g, 'rgba(150,186,214,.3)', 0.4, () => g.ellipse(2.4, sg * 0.3, 2.6, 1.3, 0, PI * 1.1, PI * 1.8));
    g.restore();
  };
  if (flap != null) wing(flap, true);
  // Tail, body, head and beak.
  inked(g, '#15181e', () => poly(g, [[-3.6, 0.4], [-8.4, 2.6], [-8, 0.2], [-4, -0.8]]), 0.7);
  inked(g, '#1e222a', () => g.ellipse(-1, 0, 4.2, 2.6, -0.15, 0, TAU), 0.8);
  inked(g, '#1e222a', () => g.arc(2.8, -2, 2.1, 0, TAU), 0.8);
  inked(g, '#3a3f48', () => poly(g, [[4.4, -2.8], [7.6, -1.6], [4.4, -1.0]]), 0.6);
  fillP(g, 'rgba(150,186,214,.35)', () => g.ellipse(-1.4, -1.4, 2.4, 0.7, -0.2, 0, TAU));
  strokeP(g, 'rgba(170,200,226,.55)', 0.5, () => {
    g.arc(2.8, -2, 1.7, -2.6, -0.6);
    g.moveTo(-4.2, -0.6);
    g.quadraticCurveTo(-1.6, -2.8, 1.2, -1.9);
  });
  ell(g, EYE_PALE, 3.4, -2.4, 0.5, 0.5);
  if (flap == null) {
    // Folded wing and two thin legs.
    inked(g, '#262b34', () => g.ellipse(-1.6, -0.2, 3.2, 1.5, -0.12, 0, TAU), 0.6);
    strokeP(g, '#3a3f48', 0.5, () => {
      g.moveTo(-0.6, 2.4);
      g.lineTo(-0.8, 4.2);
      g.moveTo(0.8, 2.3);
      g.lineTo(0.9, 4.2);
    });
  } else wing(-flap * 0.6, false);
  g.restore();
}
const EYE_PALE = '#d7f4ff';
// Drawn 0.9 the body's head, from the neck (Adrian, Dec 16: "head looks so big").
function ironHead(g, face, blink, look) {
  const ry = O.headRy;
  g.save();
  g.translate(0, ry);
  g.scale(0.9, 0.9);
  g.translate(0, -ry);
  ironFace(g, face, blink, look);
  g.restore();
}
function ironFace(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  const fx = rx * 0.28 + look * rx * 0.06;
  // The cowl: heavy, close round the head (Adrian, Dec 16: the first one too big), its crown a blunt point, its foot resting on the shoulders.
  const cowl = () => {
    g.moveTo(-rx * 1.16, ry * 1.02);
    g.bezierCurveTo(-rx * 1.24, ry * 0.1, -rx * 1.06, -ry * 0.92, -rx * 0.36, -ry * 1.14);
    g.quadraticCurveTo(-rx * 0.06, -ry * 1.3, rx * 0.22, -ry * 1.18);
    g.bezierCurveTo(rx * 0.94, -ry * 1.0, rx * 1.2, -ry * 0.4, rx * 1.16, ry * 0.42);
    g.quadraticCurveTo(rx * 1.18, ry * 0.9, rx * 0.92, ry * 1.1);
    g.quadraticCurveTo(0, ry * 1.22, -rx * 1.16, ry * 1.02);
    g.closePath();
  };
  // A few long crow feathers hanging from the cowl's foot at the back and side, ragged, each its own length, under it.
  for (const [x, y, a, len, c] of [[-rx * 1.08, ry * 0.8, PI / 2 + 0.55, 10, FEATHER.black], [-rx * 0.82, ry * 0.98, PI / 2 + 0.4, 8, FEATHER.blackL], [-rx * 0.5, ry * 1.08, PI / 2 + 0.3, 6, FEATHER.black], [rx * 0.76, ry * 1.0, PI / 2 + 0.15, 5, FEATHER.black]]) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    feather(g, len, 2.8, c, 1.1);
    g.restore();
  }
  inked(g, grad(g, -rx, -ry * 1.4, rx * 0.4, ry * 1.4, IRON.cowlL, IRON.cowl), cowl, 1.9);
  clipTo(g, cowl, () => {
    ell(g, 'rgba(0,0,0,.4)', -rx * 1.06, ry * 0.36, rx * 0.4, ry * 1.1);
    // Heavy folds down the back and side, a cold sheen on the crown.
    strokeP(g, 'rgba(0,0,0,.55)', 1.2, () => {
      g.moveTo(-rx * 0.32, -ry * 1.1);
      g.quadraticCurveTo(-rx * 0.72, -ry * 0.3, -rx * 0.76, ry * 1.1);
    });
    strokeP(g, 'rgba(150,180,210,.3)', 1.1, () => {
      g.moveTo(-rx * 0.7, -ry * 0.7);
      g.quadraticCurveTo(-rx * 0.16, -ry * 1.1, rx * 0.62, -ry * 0.9);
    });
    if (WARM) ell(g, WARMC + '.24)', 0, ry * 1.15, rx, ry * 0.25);
  });
  // The crow on the cowl's back shoulder, looking the way she looks.
  g.save();
  g.translate(-rx * 1.22, ry * 0.74);
  g.scale(-1, 1);
  g.rotate(0.1);
  crow(g, 1.25);
  g.restore();
  // The opening: deep black, the rim hanging low over the brow.
  const open = () => g.ellipse(fx, ry * 0.34, rx * 0.8, ry * 0.86, 0, 0, TAU);
  inked(g, '#050608', open, 1.3);
  // Her eyes first, so they burn through the mask's slits; then the mask with the slits cut out of it.
  paleEyes(g, face, blink, look);
  const lx = look * rx * 0.1;
  const eyes = [[rx * 0.02 + lx, ry * 0.3, 1], [rx * 0.48 + lx, ry * 0.3, -1]];
  const slits = () => {
    for (const [ex, ey, d] of eyes) {
      g.moveTo(ex - d * 2.6, ey - 2.4);
      g.lineTo(ex + d * 2.2, ey - 0.5);
      g.lineTo(ex + d * 2.0, ey + 1.3);
      g.lineTo(ex - d * 2.4, ey + 0.9);
      g.closePath();
    }
  };
  const mask = () => {
    g.moveTo(fx - rx * 0.7, -ry * 0.3);
    g.quadraticCurveTo(fx, -ry * 0.42, fx + rx * 0.7, -ry * 0.3);
    g.quadraticCurveTo(fx + rx * 0.8, ry * 0.6, fx + rx * 0.44, ry * 1.06);
    g.quadraticCurveTo(fx + rx * 0.06, ry * 1.3, fx - rx * 0.36, ry * 1.04);
    g.quadraticCurveTo(fx - rx * 0.76, ry * 0.56, fx - rx * 0.7, -ry * 0.3);
    g.closePath();
  };
  g.save();
  g.beginPath();
  mask();
  slits();
  g.fillStyle = grad(g, fx - rx * 0.6, -ry * 0.3, fx + rx * 0.5, ry * 1.3, IRON.lit, IRON.dark);
  g.fill('evenodd');
  g.clip('evenodd');
  // The planes of the mask (Adrian, Dec 16: the beak cleaned off): plain rounded iron, the far cheek turned away in shade, a soft lit
  // plane on the near one, the brow cut down in a V over the slits.
  const mx = (eyes[0][0] + eyes[1][0]) / 2;
  fillP(g, 'rgba(0,0,0,.32)', () => g.ellipse(fx - rx * 0.62, ry * 0.56, rx * 0.3, ry * 0.8, 0, 0, TAU));
  fillP(g, 'rgba(0,0,0,.28)', () => g.ellipse(fx + rx * 0.1, ry * 1.2, rx * 0.6, ry * 0.2, 0, 0, TAU));
  fillP(g, 'rgba(190,206,224,.08)', () => g.ellipse(fx + rx * 0.36, ry * 0.7, rx * 0.22, ry * 0.36, -0.3, 0, TAU));
  // The brow: a heavy V of iron, lit along its edge.
  const brow = () => {
    g.moveTo(fx - rx * 0.76, -ry * 0.1);
    g.lineTo(mx, ry * 0.16);
    g.lineTo(fx + rx * 0.78, -ry * 0.12);
    g.lineTo(fx + rx * 0.78, -ry * 0.4);
    g.lineTo(fx - rx * 0.76, -ry * 0.4);
    g.closePath();
  };
  fillP(g, IRON.mid, brow);
  strokeP(g, IRON.edge, 0.7, () => {
    g.moveTo(fx - rx * 0.7, -ry * 0.07);
    g.lineTo(mx, ry * 0.19);
    g.lineTo(fx + rx * 0.72, -ry * 0.09);
  });
  g.restore();
  strokeP(g, INK, 1.1, () => {
    mask();
    slits();
  });
  // The cowl's rim over the mask's top: heavy, rolled, its shadow on the iron.
  fillP(g, 'rgba(0,0,0,.5)', () => g.ellipse(fx, -ry * 0.28, rx * 0.86, ry * 0.3, 0, 0, TAU));
  strokeP(g, IRON.cowl, 2.6, () => g.ellipse(fx, ry * 0.34, rx * 0.8, ry * 0.86, 0, -3.5, 0.4));
  strokeP(g, 'rgba(150,180,210,.38)', 0.7, () => g.ellipse(fx, ry * 0.34, rx * 0.87, ry * 0.93, 0, -2.8, -0.6));
  strokeP(g, INK, 1, () => g.ellipse(fx, ry * 0.34, rx * 0.72, ry * 0.78, 0, -3.4, 0.5));
}
// The near arm: a dark sleeve, then a black iron vambrace from elbow to wrist, lit along its edge like the mask, two ridges across it.
function ironFront(g, r, shape, P) {
  const { ARM_W, HAND } = sizes();
  const A = r.nearArm;
  limb(g, ARM_W, [r.nS, A.j, A.e], true);
  tube(g, r.nS, A.j, 5, '#262c37', 2.2);
  const p0 = lerp2(A.j, A.e, 0.2);
  const p1 = lerp2(A.j, A.e, 0.86);
  const d = angOf(p0, p1);
  const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  g.save();
  g.translate(p0[0], p0[1]);
  g.rotate(d);
  const w = ARM_W * 0.62;
  const guard = () => {
    g.moveTo(-0.6, -w - 0.4);
    g.lineTo(L, -w + 0.4);
    g.lineTo(L + 0.6, w - 0.2);
    g.lineTo(0, w + 0.6);
    g.closePath();
  };
  inked(g, grad(g, 0, -w, 0, w, IRON.lit, IRON.dark), guard, 1.1);
  strokeP(g, IRON.edge, 0.6, () => {
    g.moveTo(0.4, -w + 0.3);
    g.lineTo(L - 0.4, -w + 0.9);
  });
  for (const u of [0.34, 0.68]) strokeP(g, 'rgba(0,0,0,.6)', 0.7, () => {
    g.moveTo(L * u, -w + 0.2);
    g.lineTo(L * u - 0.4, w);
  });
  g.restore();
  bladeInHand(g, r, P);
  hand(g, A.e, HAND, P?.nearHand ?? shape, angOf(A.j, A.e), true);
}
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// Hidden: crows wheel round her in the dark, wings beating, fading in and out; the shadow wisps with them.
function crowsAround(g, r, t, dx) {
  for (let i = 0; i < 3; i++) {
    const a = t / 900 + i * 2.1;
    const x = r.hip[0] + dx + Math.cos(a) * 24;
    const y = r.hip[1] - 22 + Math.sin(a) * 9 + Math.sin(t / 300 + i) * 2;
    g.save();
    g.globalAlpha *= 0.55 + 0.35 * Math.sin(a * 0.5 + i);
    g.translate(x, y);
    g.scale(-Math.sin(a) >= 0 ? 1 : -1, 1);
    crow(g, 0.8, Math.sin(t / 70 + i * 1.3));
    g.restore();
  }
}
function ironUnder(g, P, r, o, dx) {
  const S = swayOf(o, r);
  const t = o.t ?? 0;
  if (o.skin) {
    wisps(g, r, t, dx);
    crowsAround(g, r, t, dx);
  }
  g.save();
  g.translate(dx, 0);
  crowCloak(g, P, r, tailAt());
  g.restore();
  scarfLive(g, r, o, S, dx);
}

// Her body costume on sniper.js (shade.js stampShade / shadeBody).
export const IRON_C = { id: 'sh', back: crowBack, front: ironFront, head: ironHead, state: shadeState, under: ironUnder, headBox: [-30, -26, 58, 52] };
