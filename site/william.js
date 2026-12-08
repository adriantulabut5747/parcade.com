// William the Mechanic, reworked (Adrian, Nov 15: keep his look, put him on the new body, buff him; no sheet, built straight into the game): the
// Sniper's body (sniper.js) as Parcademy's techy guy, burlier. Fair face with ink eyes under messy dark hair, the brass goggles pushed up on his
// forehead on their dark strap; steel-grey coveralls zipped to the chest, the collar open, a chest pocket with a cream gear stitched on and a red
// screwdriver clipped in; the leather tool belt with a brass buckle, the grease rag in team colour, Greg's red lead coiled on the belt; leather
// work-glove cuffs; boots with steel toe caps. Greg rides at his back while he's home (gone with `skin`, when Greg is out). Buffed: thicker limbs,
// bigger fists, drawn BUFF times the Sniper's size (the room's body box is unchanged).
// His boss kit's casts (Area 13): the turret tossed underhand at his feet (`o.kit` 'toss' while it flies), the remote held up while a laser warns
// ('remote'). Every pose, colour, size and timing here is mine, unconfirmed.
// Dec 5 detail pass (Adrian: "do the same" as Harry's, Emman's and Ken's passes: textures, physics, equipment, depth; every detail and number
// mine, unseen): Greg rides in a canvas sling pouch at the back hip on a strap over the shoulder, the pouch swinging on a spring, his head
// sinking on a landing and his fold ear a pendulum; the rag tucked in the belt hangs and flutters with speed; a claw hammer hangs in a belt loop
// and swings; all drawn live round his baked sprites (`williamUnder`, `williamOver`). Greg redrawn in dog.js's coat (the old tucked drawing had
// dangling legs and no face). Coveralls stitched in amber thread (yoke, side seam, pocket flap), folds, grease, double knees, sleeves rolled
// below the elbow over flared leather gauntlets (a bare gap showed between sleeve and cuff); lug-soled work boots, steel toes scuffed bare;
// riveted brass goggles on a buckled strap; a curved belt; a leather tool pouch with pliers, a wrench and a screwdriver.
import { O, STATES, SCARF, SCARF_DARK, WARM, WARMC, TAU, PI, INK, CREAM, clamp, lerp, smooth, add, stand, inked, limb, hand, tube, headPath, drawFace, angOf, stampSniper, sniperBody } from './sniper.js';

export const BUFF = 1.1;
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
const grad = (g, x0, y0, x1, y1, a, b) => {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  f.addColorStop(0, a);
  f.addColorStop(1, b);
  return f;
};
const dash = (g, c, w, d, path) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.setLineDash(d);
  g.beginPath();
  path();
  g.stroke();
  g.setLineDash([]);
};
// A fold: a dark line with a lit edge just above it.
const crease = (g, x0, y0, cx, cy, x1, y1, dark = 'rgba(14,20,26,.45)', lit = 'rgba(230,240,250,.16)') => {
  g.lineCap = 'round';
  for (const [c, w, o] of [[dark, 0.55, 0], [lit, 0.4, -0.6]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x0, y0 + o);
    g.quadraticCurveTo(cx, cy + o, x1, y1 + o);
    g.stroke();
  }
};
// A soft irregular smear (grease) round x, y.
function smear(g, c, x, y, s, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(-s, 0);
  g.quadraticCurveTo(-s * 0.8, -s * 0.7, 0, -s * 0.5);
  g.quadraticCurveTo(s * 1.2, -s * 0.6, s * 1.1, 0.1);
  g.quadraticCurveTo(s * 0.6, s * 0.7, -0.1, s * 0.4);
  g.quadraticCurveTo(-s * 0.9, s * 0.6, -s, 0);
  g.fill();
  g.restore();
}
// Set in addWilliamStates: O isn't there yet when this file loads (the import cycle).
let ARM_W, LEG_W, FIST;
const STEEL = { lit: '#7f909d', mid: '#5e6e7a', dark: '#36434d', far: '#46535d', roll: '#8d9ca8', rollFar: '#58656e', pad: '#6c7c88', padFar: '#505d66' };
const THREAD = 'rgba(214,176,96,.6)';
const LEATHER = { lit: '#9a6a3c', mid: '#6e4c2c', dark: '#3e2814', far: '#4e3420' };
const BOOT = { near: '#3a2a1c', far: '#241a10', sole: '#16110c' };
// Greg's coat, as dog.js paints him (DOG_COATS[0]).
const GREG = { coat: '#4a2a15', lit: '#71482a', shade: '#2a170a', light: '#f3ebdc', lightShade: '#cfc3ae', ear: '#2b180b', collar: '#d8261c', eye: '#5a3212' };
const CANVAS = { lit: '#94805a', dark: '#5c4a30', in: '#241c12', web: '#3e3428' };

// ---------- His poses ----------
// The turret tossed underhand: the far arm swung back low, then out in front, a step in. u 0-1 while it flies.
function tossPose(u) {
  const P = stand();
  const k = smooth(clamp(u, 0, 1));
  P.arms[1] = [lerp(-0.9, 1.3, k), 0.92];
  P.pist = [lerp(0.4, -0.3, k), 0.85, 0.8];
  P.lean = lerp(0.05, 0.28, k);
  P.hy += 2 * k;
  P.feet[0] = { x: 4 + 5 * k, y: 0, ang: 0, st: k < 0.05 || k > 0.95 };
  P.hands = ['fist', k > 0.5 ? 'open' : 'fist'];
  P.face = k > 0.5 ? 'focus' : 'effort';
  P.free = true;
  return P;
}
// The remote held up and out at the beams, thumb on it, the far hand back. u 0-1 through LASER_WARN.
function remotePose(u) {
  const P = stand();
  const up = smooth(clamp(u / 0.3, 0, 1));
  P.pist = [lerp(0.4, 1.9, up), 0.95, 0];
  P.arms[1] = [-0.3, 0.84];
  P.lean = lerp(0.02, -0.06, up);
  P.tilt = -0.06 * up;
  P.hands = ['grip', 'fist'];
  P.face = up > 0.5 ? 'focus' : 'calm';
  P.free = true;
  P.remote = true;
  return P;
}
// Added to the shared body's states on first use: william.js, sniper.js and heroes.js import each other, so not at load.
let added = false;
export function addWilliamStates() {
  if (added) return;
  added = true;
  ARM_W = O.limbW + 1.4;
  LEG_W = O.limbW + 1.6;
  FIST = O.handR * 1.18;
  Object.assign(STATES, {
    witoss: [6, (i) => tossPose(i / 5)],
    wiremote: [6, (i) => remotePose(i / 5)],
  });
}
// Which of his own poses now: his kit's casts (o.kit from the room: { k, u }).
function williamState(o) {
  const kit = o.kit;
  if (!kit) return null;
  if (kit.k === 'toss') return ['witoss', Math.min(5, Math.floor(kit.u * 6))];
  if (kit.k === 'remote') return ['wiremote', Math.min(5, Math.floor(kit.u * 6))];
  return null;
}

// ---------- Greg in his sling, the hammer: painted once, stamped live ----------
// Greg's head at 0,0, facing +x (drawPouch turns him to look back): the neck going down into the pouch, the skull, the cream muzzle and blaze, a panting
// tongue, the red collar with its tag. One inked silhouette (ink under everything, then the fills), like dog.js.
function gregHead(g) {
  const neck = () => g.ellipse(-1.4, 3.4, 3.4, 3.2, 0, 0, TAU);
  const skull = () => g.ellipse(0, 0, 4.2, 3.8, 0, 0, TAU);
  const muzzle = () => g.ellipse(4.1, 1.0, 2.7, 1.75, 0.08, 0, TAU);
  g.strokeStyle = INK;
  g.lineWidth = 2.2;
  for (const p of [neck, skull, muzzle]) {
    g.beginPath();
    p();
    g.stroke();
  }
  for (const [p, f] of [[neck, grad(g, 0, 0, 0, 6, GREG.coat, GREG.shade)], [skull, grad(g, 0, -4, 0, 3.8, GREG.lit, GREG.coat)], [muzzle, grad(g, 0, -0.8, 0, 2.8, GREG.light, GREG.lightShade)]]) {
    g.fillStyle = f;
    g.beginPath();
    p();
    g.fill();
  }
  // White chest showing at the neck, the blaze up between the eyes.
  ell(g, GREG.light, 0.6, 4.4, 1.8, 1.4, 0.3);
  g.fillStyle = GREG.light;
  g.beginPath();
  g.moveTo(2.2, -0.2);
  g.quadraticCurveTo(1.4, -2.2, 0.4, -3.7);
  g.quadraticCurveTo(1.1, -3.9, 1.6, -3.6);
  g.quadraticCurveTo(2.4, -2.0, 3.4, -0.4);
  g.closePath();
  g.fill();
  // Combed fur over the crown and down the cheek.
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(255,220,180,.28)';
  g.lineWidth = 0.45;
  g.beginPath();
  g.moveTo(-2.6, -2.6);
  g.quadraticCurveTo(-1, -3.6, 0.4, -3.4);
  g.moveTo(-3.2, -1.2);
  g.quadraticCurveTo(-2.2, -2.4, -0.8, -2.6);
  g.stroke();
  g.strokeStyle = 'rgba(20,10,4,.45)';
  g.beginPath();
  g.moveTo(0.6, 1.6);
  g.quadraticCurveTo(1.2, 2.6, 0.4, 3.2);
  g.stroke();
  // The eye, the nose, the mouth and a panting tongue.
  ell(g, INK, 2.1, -1.3, 0.8, 0.9);
  ell(g, GREG.eye, 2.2, -1.25, 0.45, 0.55);
  ell(g, '#fff', 2.4, -1.6, 0.28, 0.28);
  inked(g, '#d9686a', () => g.ellipse(4.5, 2.7, 0.85, 1.2, 0.3, 0, TAU), 0.6);
  line(g, 'rgba(120,30,40,.6)', 0.3, 4.4, 2.2, 4.6, 3.3);
  g.strokeStyle = INK;
  g.lineWidth = 0.55;
  g.beginPath();
  g.moveTo(6.3, 1.3);
  g.quadraticCurveTo(5.4, 2.3, 3.6, 2.0);
  g.stroke();
  ell(g, INK, 6.5, 0.3, 0.95, 0.8);
  ell(g, 'rgba(255,255,255,.4)', 6.6, 0.0, 0.35, 0.2);
  // The red collar and its gold tag.
  for (const [c, w] of [[INK, 2.2], [GREG.collar, 1.3]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(-3.8, 2.0);
    g.quadraticCurveTo(-1.2, 4.6, 2.0, 3.4);
    g.stroke();
  }
  inked(g, '#e8b84a', () => g.arc(0.2, 4.7, 0.8, 0, TAU), 0.6);
}
// His fold ear from its root at 0,0, hanging along +y.
function gregEar(g) {
  inked(g, grad(g, 0, 0, 0, 6, GREG.ear, '#1a0e06'), () => {
    g.moveTo(-1.2, 0);
    g.quadraticCurveTo(-2.4, 3.4, -1.2, 5.8);
    g.quadraticCurveTo(0.2, 6.8, 1.3, 5.4);
    g.quadraticCurveTo(1.8, 2.6, 1.2, 0);
    g.closePath();
  }, 1);
  line(g, 'rgba(255,210,170,.22)', 0.4, 0.6, 0.8, 0.7, 4.6);
}
// The sling pouch from its strap's ring at 0,0 (William's back edge), hanging down and back.
function pouchPath(g) {
  g.moveTo(0.2, 1.2);
  g.quadraticCurveTo(1.2, 6, 0.2, 8.6);
  g.quadraticCurveTo(-1.4, 10.8, -5, 10.8);
  g.lineTo(-9.4, 10.6);
  g.quadraticCurveTo(-13, 10, -12.8, 6.4);
  g.lineTo(-12.4, 1.6);
  g.quadraticCurveTo(-6, 2.8, 0.2, 1.2);
  g.closePath();
}
// The dark inside showing past his head, drawn before him.
function pouchInside(g) {
  ell(g, CANVAS.in, -6.1, 1.9, 6.4, 1.6, -0.03);
}
// The pouch's canvas front: shaded, a stitched hem and centre seam, a scuff, a leather rim with rivets, the ring and the strap up to the shoulder.
function pouchPaint(g) {
  for (const [c, w] of [[INK, 3.2], [CANVAS.web, 2]]) line(g, c, w, 0.3, 0.4, 2.2, -6.2);
  dash(g, THREAD, 0.3, [0.6, 0.5], () => {
    g.moveTo(0.3, 0.2);
    g.lineTo(2.1, -6);
  });
  g.beginPath();
  pouchPath(g);
  g.fillStyle = grad(g, 0, 1, -12, 11, CANVAS.lit, CANVAS.dark);
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(255,240,200,.2)', -1.6, 5.5, 1.2, 3.6);
  ell(g, 'rgba(30,20,8,.3)', -6, 10.8, 7, 1.8);
  ell(g, 'rgba(30,20,8,.2)', -12.6, 6, 1.6, 5);
  // A sag fold.
  crease(g, -10.4, 4.4, -7, 6.6, -3.2, 5.2, 'rgba(30,20,8,.45)', 'rgba(255,240,200,.2)');
  smear(g, 'rgba(30,26,22,.3)', -3.6, 8.4, 1.4, 0.4);
  g.restore();
  dash(g, THREAD, 0.3, [0.6, 0.5], () => {
    g.moveTo(-11.6, 3);
    g.lineTo(-11.9, 6.4);
    g.quadraticCurveTo(-12, 9.6, -9.2, 9.8);
    g.lineTo(-5, 10);
    g.quadraticCurveTo(-1.2, 10, -0.6, 7.4);
  });
  line(g, 'rgba(30,20,8,.4)', 0.4, -6.3, 3.4, -6.4, 10.4);
  g.beginPath();
  pouchPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.2;
  g.stroke();
  // The leather rim and its rivets.
  for (const [c, w] of [[INK, 2.6], [LEATHER.mid, 1.4]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(-12.4, 1.6);
    g.quadraticCurveTo(-6, 2.8, 0.2, 1.2);
    g.stroke();
  }
  for (const [x, y] of [[-11.8, 1.8], [-0.4, 1.4]]) inked(g, '#e8c060', () => g.arc(x, y, 0.55, 0, TAU), 0.4);
  // The brass ring the strap runs through.
  for (const [c, w] of [[INK, 1.6], ['#d6a640', 0.7]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.arc(0.3, 0.4, 1.1, 0, TAU);
    g.stroke();
  }
}
// The claw hammer from its belt loop at 0,0: the head resting on the loop, the handle hanging along +y.
function hammerPaint(g) {
  for (const [c, w] of [[INK, 2.6], ['#b07c44', 1.3]]) line(g, c, w, 0, -0.8, 0, 8.4);
  line(g, 'rgba(255,230,190,.45)', 0.35, 0.3, -0.2, 0.3, 6);
  for (const [c, w] of [[INK, 2.9], ['#2e241a', 1.7]]) line(g, c, w, 0, 6.2, 0, 8.6);
  line(g, 'rgba(255,255,255,.18)', 0.3, 0.4, 6.4, 0.4, 8.2);
  inked(g, grad(g, 0, -3, 0, 0, '#c8d0d6', '#5e686f'), () => {
    g.moveTo(-0.9, -2.7);
    g.lineTo(2.4, -2.7);
    g.lineTo(3.3, -2.9);
    g.lineTo(3.3, -0.3);
    g.lineTo(2.4, -0.5);
    g.lineTo(-0.9, -0.5);
    g.quadraticCurveTo(-2.6, -0.8, -3.8, 0.4);
    g.lineTo(-3.4, -1.2);
    g.quadraticCurveTo(-2.4, -2.5, -0.9, -2.7);
    g.closePath();
  }, 1);
  // The struck face bright, the claw's split.
  line(g, 'rgba(255,255,255,.7)', 0.45, 3.0, -2.6, 3.0, -0.6);
  line(g, 'rgba(10,12,14,.6)', 0.35, -1.0, -1.6, -3.2, -0.4);
}
const FS = 4;
// name: [w, h, anchor x, anchor y, paint]
const ART = {
  inside: [15, 5, 13, 0.5, pouchInside],
  pouch: [18, 20, 14.5, 7.5, pouchPaint],
  head: [16, 13, 6.2, 6.5, gregHead],
  ear: [6, 9, 3, 1, gregEar],
  hammer: [10, 14, 5, 3.4, hammerPaint],
};
const BAKED = {};
function art(g, name, live) {
  const [w, h, ax, ay, paint] = ART[name];
  if (!live) return paint(g);
  let c = BAKED[name];
  if (!c) {
    c = BAKED[name] = document.createElement('canvas');
    c.width = w * FS;
    c.height = h * FS;
    const k = c.getContext('2d');
    k.scale(FS, FS);
    k.translate(ax, ay);
    paint(k);
  }
  g.drawImage(c, -ax, -ay, w, h);
}
// The angle that turns this frame's +y onto a direction d in it.
const turnTo = (d) => Math.atan2(-d[0], d[1]);
// The world's down swung by th, carried into the frame g draws in now (mirrored, flipped or rolled).
function downIn(g, th) {
  const m = g.getTransform();
  const det = m.a * m.d - m.b * m.c || 1;
  const wx = Math.sin(th);
  const wy = Math.cos(th);
  const lx = (m.d * wx - m.c * wy) / det;
  const ly = (-m.b * wx + m.a * wy) / det;
  const l = Math.hypot(lx, ly) || 1;
  return [lx / l, ly / l];
}
// Where things hang, in the hip frame (leaned): the pouch's ring, the rag, the hammer's loop.
const POUCH_AT = () => [-(O.bot + 1.6) + 0.6, -6.5];
const RAG_AT = () => [-2.6, -3];
const HAMMER_AT = () => [O.bot + 1.6 - 1.2, 1.2];
// Greg in his pouch: ang turns the pouch about its ring, bob lowers his head in it, ear turns his ear (a number, or a function of the frame).
function drawPouch(g, p, ang, bob, ear, live) {
  g.save();
  g.translate(p[0], p[1]);
  g.rotate(ang);
  g.scale(0.8, 0.8);
  art(g, 'inside', live);
  g.save();
  // He looks back past the pouch's far edge, so his face reads clear of William and the tools.
  g.translate(-6.6, -3.6 + bob);
  g.scale(-1.35, 1.35);
  art(g, 'head', live);
  g.translate(-2.6, -2.4);
  g.rotate(typeof ear === 'function' ? ear(g) : ear);
  art(g, 'ear', live);
  g.restore();
  art(g, 'pouch', live);
  // His white forepaws over the rim.
  for (const [x, y] of [[-9.6, 1.9], [-7.7, 2.0]]) inked(g, GREG.light, () => g.ellipse(x, y + bob * 0.5, 1.15, 0.85, 0, 0, TAU), 0.8);
  line(g, 'rgba(120,100,80,.6)', 0.3, -9.6, 1.4 + bob * 0.5, -9.6, 2.4 + bob * 0.5);
  g.restore();
}
// The rag tucked in the belt from 0,0, hanging along +y: the fold over the belt, a ragged hem fluttering by amp at phase ph, a grease smear.
function rag(g, amp, ph) {
  const len = 7.6;
  const off = (y) => amp * Math.sin(ph - y * 0.7) * (y / len);
  const hem = [[2.3, len], [1.2, len - 1.2], [0.2, len + 0.6], [-0.9, len - 0.8], [-2.1, len + 0.2]];
  inked(g, SCARF, () => {
    g.moveTo(-1.8, 0);
    g.lineTo(1.8, 0);
    g.quadraticCurveTo(2.2 + off(len * 0.5), len * 0.5, hem[0][0] + off(len), hem[0][1]);
    for (const [x, y] of hem.slice(1)) g.lineTo(x + off(y), y);
    g.quadraticCurveTo(-2.1 + off(len * 0.5), len * 0.5, -1.8, 0);
    g.closePath();
  }, 0.9);
  g.strokeStyle = SCARF_DARK;
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(0.4, 0.8);
  g.quadraticCurveTo(0.6 + off(len * 0.5), len * 0.5, 0.2 + off(len - 1), len - 1);
  g.stroke();
  smear(g, 'rgba(20,18,18,.32)', -0.6 + off(len * 0.7), len * 0.68, 1.1, 0.5);
  // A loose thread off the hem.
  line(g, SCARF_DARK, 0.35, 0.2 + off(len), len + 0.5, 0.6 + off(len) * 1.3, len + 1.8);
  // The fold over the belt's top.
  inked(g, SCARF_DARK, () => g.roundRect(-2.0, -1.2, 4.0, 1.7, 0.6), 0.8);
}
function drawHammer(g, p, ang, live) {
  g.save();
  g.translate(p[0], p[1]);
  g.rotate(ang);
  art(g, 'hammer', live);
  g.restore();
}

// ---------- Greg's pouch, the rag and the hammer on springs (Dec 5, the same physics as Emman's, Ken's and Harry's; the numbers are mine) ----------
// Per player: the pouch's swing about its ring (heavy, trails on the run, kicked by a landing) and Greg's head bob in it (sinks as William is
// thrown up or lands, rises in free fall), and three pendulums in the world, so they keep hanging down through flips and rolls: Greg's ear
// (light, floppy), the rag (cloth: dragged back by the air, well damped), the hammer (heavy: quick, little drag).
const SWAY = new Map();
const GRAV = 900;
function swayOf(o, r) {
  const id = o.id ?? -1;
  const t = o.t ?? 0;
  const f = o.f || 1;
  const x = (o.x ?? 0) + r.hip[0] * f;
  const y = (o.y ?? 0) + r.hip[1];
  let S = SWAY.get(id);
  const dt0 = S ? (t - S.t) / 1000 : 0;
  // New, or back after a gap or a respawn: start at rest.
  if (!S || dt0 < 0 || dt0 > 0.5 || Math.hypot(x - S.x, y - S.y) > 120) {
    S = { t, x, y, vx: 0, vy: 0, ny: 0, nyv: 0, pb: 0, pbv: 0, ea: 0, eav: 0, rg: 0, rgv: 0, hm: 0, hmv: 0 };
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
  const nyq = clamp(-0.0005 * ay, -1.4, 2);
  const pbq = clamp(0.0014 * vx * f + 0.00016 * ax * f + 0.0001 * ay, -0.4, 0.55);
  // A pendulum's angular acceleration: gravity less the pin's acceleration, and air drag on the run.
  const pend = (th, w, len, drag, damp) => (-(GRAV - ay) * Math.sin(th) - (ax + drag * vx) * Math.cos(th)) / len - damp * w;
  const n = Math.ceil(dt / (1 / 240));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    S.nyv += (300 * (nyq - S.ny) - 11 * S.nyv) * h;
    S.ny += S.nyv * h;
    S.pbv += (160 * (pbq - S.pb) - 7 * S.pbv) * h;
    S.pb += S.pbv * h;
    S.eav += pend(S.ea, S.eav, 4, 1.2, 3) * h;
    S.ea = clamp(S.ea + S.eav * h, -2.2, 2.2);
    S.rgv += pend(S.rg, S.rgv, 6, 1.8, 3.4) * h;
    S.rg = clamp(S.rg + S.rgv * h, -1.9, 1.9);
    S.hmv += pend(S.hm, S.hmv, 7, 0.2, 2.6) * h;
    S.hm = clamp(S.hm + S.hmv * h, -1.5, 1.5);
  }
  S.ny = clamp(S.ny, -1.8, 2.2);
  S.pb = clamp(S.pb, -0.5, 0.7);
  return S;
}
// Drawn live under his baked sprites each frame (sniper.js stampSniper, C.under), the frame already mirrored, flipped or rolled: Greg in his pouch.
function williamUnder(g, P, r, o, dx) {
  if (o.skin) return;
  const S = swayOf(o, r);
  const p = add(r.hip, r.R(...POUCH_AT()));
  drawPouch(g, [p[0] + dx, p[1]], P.lean * 0.5 + S.pb, S.ny * 0.9, (h) => turnTo(downIn(h, S.ea)) + S.ny * 0.12, true);
}
// Drawn live over his baked back, under the arm and gun (sniper.js C.over): the rag and the hammer.
function williamOver(g, P, r, o, dx) {
  const S = swayOf(o, r);
  const rp = add(r.hip, r.R(...RAG_AT()));
  g.save();
  g.translate(rp[0] + dx, rp[1]);
  g.rotate(turnTo(downIn(g, S.rg)));
  rag(g, clamp(Math.abs(S.vx) / 195, 0, 1) * 0.9 + (o.ground === false ? 0.4 : 0), (o.t ?? 0) * 0.012);
  g.restore();
  const hp = add(r.hip, r.R(...HAMMER_AT()));
  g.save();
  g.translate(hp[0] + dx, hp[1]);
  drawHammer(g, [0, 0], turnTo(downIn(g, S.hm)), true);
  g.restore();
}

// ---------- His look ----------
// While stamping a fight's sprites Greg's pouch, the rag and the hammer are left out of the bake: williamUnder/williamOver draw them live.
let STAMP = false;
// The head at 0,0: a fair face with ink eyes, messy dark hair over the top, the goggles pushed up on their strap.
function williamHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  g.beginPath();
  headPath(g, rx, ry);
  const sk = g.createRadialGradient(rx * 0.28, -ry * 0.1, 0, rx * 0.1, 0, rx * 1.35);
  sk.addColorStop(0, '#f8d6b6');
  sk.addColorStop(0.5, '#f0c4a0');
  sk.addColorStop(1, '#bf8c66');
  g.fillStyle = sk;
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(90,50,20,.18)', -rx * 1.05, ry * 0.2, rx * 0.5, ry * 1.1);
  // The hair's shadow along the hairline, a grease smudge on the cheek and a thumb's worth on the jaw.
  ell(g, 'rgba(90,50,20,.16)', 0, -ry * 0.42, rx * 1.1, ry * 0.18);
  ell(g, 'rgba(40,40,44,.28)', rx * 0.62, ry * 0.62, rx * 0.16, ry * 0.07, -0.3);
  smear(g, 'rgba(40,40,44,.16)', -rx * 0.1, ry * 0.86, rx * 0.12, 0.2);
  if (WARM) ell(g, WARMC + '.32)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  drawFace(g, face, blink, look);
  // Messy hair: down the back of the head, spikes over the crown, a short fringe in front.
  inked(g, grad(g, 0, -ry * 1.5, 0, ry * 0.3, '#5a4030', '#22160e'), () => {
    g.moveTo(-rx * 1.04, ry * 0.45);
    g.quadraticCurveTo(-rx * 1.22, -ry * 0.4, -rx * 0.86, -ry * 0.9);
    g.lineTo(-rx * 1.02, -ry * 1.22);
    g.lineTo(-rx * 0.56, -ry * 1.12);
    g.lineTo(-rx * 0.42, -ry * 1.48);
    g.lineTo(-rx * 0.08, -ry * 1.14);
    g.lineTo(rx * 0.18, -ry * 1.52);
    g.lineTo(rx * 0.42, -ry * 1.1);
    g.lineTo(rx * 0.86, -ry * 1.3);
    g.lineTo(rx * 0.86, -ry * 0.86);
    g.quadraticCurveTo(rx * 1.2, -ry * 0.62, rx * 1.08, -ry * 0.28);
    g.quadraticCurveTo(rx * 0.7, -ry * 0.5, rx * 0.4, -ry * 0.36);
    g.lineTo(rx * 0.22, -ry * 0.56);
    g.quadraticCurveTo(-rx * 0.3, -ry * 0.5, -rx * 0.62, -ry * 0.2);
    g.quadraticCurveTo(-rx * 0.74, ry * 0.15, -rx * 0.7, ry * 0.5);
    g.closePath();
  }, 1.6);
  // Strands up into each spike, their tips lit; a dark clump at the nape.
  g.lineCap = 'round';
  for (const [x0, x1, y1] of [[-0.7, -0.98, -1.16], [-0.3, -0.42, -1.4], [0.05, 0.17, -1.44], [0.5, 0.8, -1.24]]) {
    g.strokeStyle = 'rgba(10,6,2,.45)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(rx * x0, -ry * 0.62);
    g.quadraticCurveTo(rx * (x0 + x1) * 0.5, -ry * 1.0, rx * x1, ry * y1);
    g.stroke();
    line(g, 'rgba(255,225,190,.3)', 0.45, rx * lerp(x0, x1, 0.6), ry * lerp(-0.62, y1, 0.6), rx * x1 * 0.98, ry * y1 * 0.97);
  }
  g.strokeStyle = 'rgba(255,230,200,.18)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(-rx * 0.6, -ry * 0.95);
  g.quadraticCurveTo(-rx * 0.2, -ry * 1.15, rx * 0.2, -ry * 1.0);
  g.stroke();
  line(g, 'rgba(10,6,2,.4)', 0.6, -rx * 0.92, ry * 0.1, -rx * 0.86, ry * 0.4);
  // The goggles' strap round the head: dark leather, stitched, a brass buckle at the side.
  const strap = () => {
    g.moveTo(-rx * 1.08, -ry * 0.38);
    g.quadraticCurveTo(-rx * 0.1, -ry * 0.92, rx * 1.02, -ry * 0.74);
  };
  for (const [c, w] of [[INK, 3.6], ['#2e2620', 2.2]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    strap();
    g.stroke();
  }
  dash(g, 'rgba(214,176,96,.45)', 0.3, [0.7, 0.6], strap);
  g.save();
  g.translate(-rx * 0.78, -ry * 0.56);
  g.rotate(-0.42);
  inked(g, grad(g, 0, -1.6, 0, 1.6, '#f0d080', '#8a6420'), () => g.roundRect(-1.1, -1.6, 2.2, 3.2, 0.5), 0.7);
  g.fillStyle = '#2e2620';
  g.fillRect(-0.4, -0.9, 0.8, 1.8);
  g.restore();
  // The two cups, the far one smaller and drawn first: brass rims with rivets, a rubber gasket, amber lenses lit across the top.
  const cups = [[0.24, 0.27, -ry * 0.63], [0.7, 0.31, -ry * 0.69]];
  for (const [[x, s, cy], i] of cups.map((c, i) => [c, i])) {
    const cx = rx * x;
    const R = ry * s;
    if (i === 1) {
      // The bridge between the cups.
      for (const [c, w] of [[INK, 2], ['#b8862c', 0.9]]) line(g, c, w, rx * 0.24 + ry * 0.24, cups[0][2], cx - R * 0.8, cy);
    }
    inked(g, grad(g, 0, cy - R, 0, cy + R, '#f0d080', '#8a6420'), () => g.arc(cx, cy, R, 0, TAU), 1.3);
    for (let k = 0; k < 4; k++) {
      const a = -PI / 4 + (k * PI) / 2;
      ell(g, 'rgba(60,40,10,.7)', cx + Math.cos(a) * R * 0.82, cy + Math.sin(a) * R * 0.82, 0.42, 0.42);
      ell(g, 'rgba(255,240,190,.8)', cx + Math.cos(a) * R * 0.82 - 0.12, cy + Math.sin(a) * R * 0.82 - 0.12, 0.18, 0.18);
    }
    ell(g, '#1e1a16', cx, cy, R * 0.68, R * 0.68);
    const ln = g.createLinearGradient(0, cy - R * 0.6, 0, cy + R * 0.6);
    ln.addColorStop(0, '#ffd88a');
    ln.addColorStop(0.5, '#d8902c');
    ln.addColorStop(1, '#6a3410');
    ell(g, ln, cx, cy, R * 0.56, R * 0.56);
    g.save();
    g.beginPath();
    g.arc(cx, cy, R * 0.56, 0, TAU);
    g.clip();
    g.strokeStyle = 'rgba(255,255,255,.55)';
    g.lineWidth = R * 0.18;
    g.beginPath();
    g.moveTo(cx - R * 0.6, cy + R * 0.1);
    g.lineTo(cx + R * 0.1, cy - R * 0.6);
    g.stroke();
    g.restore();
    ell(g, 'rgba(255,255,255,.85)', cx + R * 0.22, cy + R * 0.2, 0.4, 0.4);
  }
}

// The coveralls' top: wide at the shoulders, a little full at the waist, down to the hips.
function overalls(g) {
  const T = O.torso;
  const t = O.top + 2.4;
  const b = O.bot + 1.6;
  g.moveTo(-t, -T - 0.5);
  g.quadraticCurveTo(0, -T - 2.6, t, -T - 0.5);
  g.quadraticCurveTo(t + 2.2, -T * 0.45, b, 1.6);
  g.quadraticCurveTo(0, 2.6, -b, 1.6);
  g.quadraticCurveTo(-t - 2.2, -T * 0.45, -t, -T - 0.5);
  g.closePath();
}
// The belt round the waist, dipping at the middle as it goes round him.
function beltPath(g, b) {
  g.moveTo(-b - 0.7, -3.7);
  g.quadraticCurveTo(0, -2.9, b + 0.7, -3.7);
  g.lineTo(b + 0.7, -0.5);
  g.quadraticCurveTo(0, 0.3, -b - 0.7, -0.5);
  g.closePath();
}
// A leather tool pouch on the belt at the back hip, x0 its front edge: pliers, a wrench and a screwdriver up out of it, a flap with a snap.
function toolPouch(g, x0) {
  // The tools first, so the pouch sits over their lower ends.
  for (const [c, w] of [[INK, 2.2], ['#c0362c', 1.1]]) {
    line(g, c, w, x0 - 2.4, -1, x0 - 3.2, -4.6);
    line(g, c, w, x0 - 1.6, -1, x0 - 1.4, -4.8);
  }
  line(g, INK, 2.4, x0 - 4.6, -1, x0 - 5.2, -5.2);
  line(g, '#b8c2c8', 1.2, x0 - 4.6, -1, x0 - 5.2, -5.2);
  g.strokeStyle = INK;
  g.lineWidth = 2.4;
  g.beginPath();
  g.arc(x0 - 5.3, -6, 1.3, PI * 0.15, PI * 1.6);
  g.stroke();
  g.strokeStyle = '#b8c2c8';
  g.lineWidth = 1;
  g.stroke();
  for (const [c, w] of [[INK, 2.4], ['#d8a03a', 1.3]]) line(g, c, w, x0 - 3.6, -1, x0 - 4.0, -3.6);
  inked(g, grad(g, 0, -2.6, 0, 4.8, LEATHER.lit, LEATHER.dark), () => {
    g.moveTo(x0, -2.6);
    g.lineTo(x0 + 0.2, 3.6);
    g.quadraticCurveTo(x0 - 0.2, 4.8, x0 - 1.4, 4.8);
    g.lineTo(x0 - 4.6, 4.6);
    g.quadraticCurveTo(x0 - 5.6, 4.4, x0 - 5.4, 3.2);
    g.lineTo(x0 - 5.2, -2.6);
    g.closePath();
  }, 1);
  dash(g, THREAD, 0.28, [0.5, 0.45], () => {
    g.moveTo(x0 - 0.6, -1.6);
    g.lineTo(x0 - 0.5, 3.4);
    g.quadraticCurveTo(x0 - 0.8, 4.1, x0 - 1.6, 4.1);
    g.lineTo(x0 - 4.2, 4);
    g.quadraticCurveTo(x0 - 4.8, 3.8, x0 - 4.7, 3);
    g.lineTo(x0 - 4.6, -1.6);
  });
  line(g, 'rgba(255,220,170,.25)', 0.45, x0 - 0.9, -1, x0 - 0.8, 3);
  // The flap down over the front edge, its snap.
  inked(g, LEATHER.mid, () => {
    g.moveTo(x0 + 0.3, -2.8);
    g.lineTo(x0 + 0.4, 0.6);
    g.quadraticCurveTo(x0 - 0.6, 1.6, x0 - 1.8, 0.8);
    g.lineTo(x0 - 1.9, -2.8);
    g.closePath();
  }, 0.8);
  inked(g, '#e0b85a', () => g.arc(x0 - 0.7, -0.2, 0.55, 0, TAU), 0.5);
}
function williamTorso(g, P, r, look) {
  const T = O.torso;
  const t = O.top + 2.4;
  const b = O.bot + 1.6;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.beginPath();
  overalls(g);
  const fill = g.createLinearGradient(-6, -T - 3, 6, 3);
  fill.addColorStop(0, STEEL.lit);
  fill.addColorStop(0.55, STEEL.mid);
  fill.addColorStop(1, STEEL.dark);
  g.fillStyle = fill;
  g.fill();
  g.save();
  g.clip();
  // Round him out: the back in shade, a cool light down the chest, shade under the collar and over the belt.
  ell(g, 'rgba(20,26,32,.32)', -b - 1, -T * 0.45, 4.4, T * 0.95);
  ell(g, 'rgba(255,255,255,.18)', 4.4, -T * 0.7, 1.3, 4.6, 0.15);
  ell(g, 'rgba(255,255,255,.08)', 2.6, -T * 0.4, 3.2, 6, 0.1);
  ell(g, 'rgba(20,26,32,.28)', 2.4, -T + 0.6, 4, 1.6);
  ell(g, 'rgba(20,26,32,.3)', 0, -3.4, b + 1, 1.6);
  // The yoke across the chest and the side seam, stitched in amber.
  line(g, 'rgba(14,20,26,.5)', 0.5, -t - 1, -T + 3.4, t + 1, -T + 4.4);
  dash(g, THREAD, 0.3, [0.7, 0.55], () => {
    g.moveTo(-t - 1, -T + 4.0);
    g.lineTo(t + 1, -T + 5.0);
  });
  line(g, 'rgba(14,20,26,.45)', 0.5, -3.4, -T + 3.6, -4.6, -2.6);
  dash(g, THREAD, 0.3, [0.7, 0.55], () => {
    g.moveTo(-2.8, -T + 3.8);
    g.lineTo(-4.0, -2.6);
  });
  // Folds from the armpit and where the suit bunches over the belt.
  crease(g, -1.2, -T + 6, 1.4, -T + 9.4, 4.8, -T + 10.2);
  crease(g, -2.4, -6.4, 0.2, -5.0, 3.0, -5.6);
  crease(g, 3.6, -7.2, 5.4, -5.6, 6.8, -5.8);
  crease(g, -6.6, -6.2, -5.8, -4.8, -4.6, -4.4);
  // Grease where he wipes his hands, and a lighter worn patch.
  smear(g, 'rgba(24,28,32,.32)', 5.2, -5.6, 1.6, -0.3);
  smear(g, 'rgba(24,28,32,.2)', -5.6, -T + 8, 1.2, 0.6);
  ell(g, 'rgba(220,230,240,.08)', 1.4, -6.4, 2.6, 1.6, -0.2);
  if (WARM) ell(g, WARMC + '.26)', 0, 2, 10, 3);
  g.restore();
  g.beginPath();
  overalls(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The open collar: the dark undershirt, the zip's top and a point either side.
  inked(g, '#2a333a', () => {
    g.moveTo(-0.6, -T - 1.4);
    g.lineTo(5.4, -T - 1);
    g.lineTo(2.8, -T + 4.4);
    g.closePath();
  }, 1);
  inked(g, STEEL.lit, () => {
    g.moveTo(-1.0, -T - 1.6);
    g.lineTo(2.0, -T + 3.2);
    g.lineTo(-1.8, -T + 1.6);
    g.closePath();
  }, 0.9);
  inked(g, STEEL.mid, () => {
    g.moveTo(5.8, -T - 1.2);
    g.lineTo(3.4, -T + 3.4);
    g.lineTo(6.6, -T + 1.6);
    g.closePath();
  }, 0.9);
  // The zip: a dark track, its teeth, the pull.
  line(g, '#2a333a', 1, 2.8, -T + 4.4, 3.2, -3.6);
  dash(g, '#c8d0d6', 0.6, [0.35, 0.35], () => {
    g.moveTo(2.8, -T + 4.4);
    g.lineTo(3.2, -3.6);
  });
  inked(g, '#c8d0d6', () => g.roundRect(2.2, -T + 4.0, 1.4, 2.2, 0.4), 0.6);
  // The chest pocket: stitched round, a flap with a snap, a cream gear patch, a red screwdriver and a stub pencil clipped in.
  line(g, INK, 2.4, -1.4, -T + 2.2, -1.4, -T + 5.4);
  line(g, '#d8261c', 1.3, -1.4, -T + 2.2, -1.4, -T + 5.4);
  line(g, INK, 2, -3.6, -T + 3.0, -3.8, -T + 5.4);
  line(g, '#e8dcb8', 1, -3.6, -T + 3.0, -3.8, -T + 5.4);
  inked(g, '#53626d', () => g.roundRect(-5.2, -T + 4.6, 5.6, 5.4, 1), 0.9);
  dash(g, THREAD, 0.28, [0.55, 0.45], () => g.roundRect(-4.6, -T + 5.2, 4.4, 4.2, 0.7));
  inked(g, '#61717c', () => g.roundRect(-5.4, -T + 4.2, 6.0, 2.0, 0.8), 0.8);
  inked(g, '#c8d0d6', () => g.arc(-2.2, -T + 5.4, 0.45, 0, TAU), 0.4);
  const gx = -2.8;
  const gy = -T + 8.0;
  g.strokeStyle = CREAM;
  g.lineWidth = 1;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    g.moveTo(gx + Math.cos(a) * 1, gy + Math.sin(a) * 1);
    g.lineTo(gx + Math.cos(a) * 1.9, gy + Math.sin(a) * 1.9);
  }
  g.stroke();
  ell(g, CREAM, gx, gy, 1.35, 1.35);
  ell(g, '#53626d', gx, gy, 0.55, 0.55);
  // Greg's sling strap over the back of the shoulder and down his back edge, a brass slider on it.
  if (!look.skin) {
    const strap = () => {
      g.moveTo(-t + 2.4, -T - 1.6);
      g.quadraticCurveTo(-t - 2.6, -T * 0.5, -b + 0.6, -6.5);
    };
    for (const [c, w] of [[INK, 3.4], [CANVAS.web, 2.1]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineCap = 'round';
      g.beginPath();
      strap();
      g.stroke();
    }
    dash(g, THREAD, 0.28, [0.6, 0.5], strap);
    g.save();
    g.translate(-t - 1.3, -T * 0.66);
    g.rotate(1.25);
    inked(g, grad(g, 0, -1.4, 0, 1.4, '#f0d080', '#8a6420'), () => g.roundRect(-1.4, -1.6, 2.8, 3.2, 0.5), 0.6);
    g.restore();
  }
  // The belt: shaded leather, stitched along both edges, a keeper and the brass buckle with its prong.
  g.beginPath();
  beltPath(g, b);
  g.fillStyle = grad(g, 0, -3.7, 0, 0.3, '#8a6038', '#3e2814');
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.2;
  g.stroke();
  dash(g, THREAD, 0.28, [0.6, 0.45], () => {
    g.moveTo(-b, -3.0);
    g.quadraticCurveTo(0, -2.2, b, -3.0);
    g.moveTo(-b, -1.1);
    g.quadraticCurveTo(0, -0.3, b, -1.1);
  });
  line(g, 'rgba(255,220,170,.22)', 0.4, 1, -3.0, b - 1, -3.3);
  inked(g, LEATHER.dark, () => g.roundRect(-1.9, -3.7, 1.1, 4.0, 0.3), 0.6);
  inked(g, grad(g, 0, -4, 0, 0.4, '#fff1b8', '#b67c1e'), () => g.roundRect(-0.4, -3.9, 4, 4.2, 0.8), 0.9);
  g.fillStyle = '#5a3a1e';
  g.fillRect(0.4, -3.0, 2.4, 2.4);
  line(g, '#d6dde2', 0.6, 0.2, -1.8, 2.8, -1.8);
  ell(g, 'rgba(255,255,255,.6)', 0.4, -3.3, 0.6, 0.3);
  // The tool pouch hung off the belt at the back hip.
  toolPouch(g, -3.6);
  // Greg's red lead coiled on the belt while he's home, its snap hanging.
  if (!look.skin) {
    for (const [ox, oy] of [[0, 0], [0.6, 0.5]]) {
      g.strokeStyle = INK;
      g.lineWidth = 2.6;
      g.beginPath();
      g.ellipse(5.4 + ox, -0.2 + oy, 1.6, 2.2, 0.2, 0, TAU);
      g.stroke();
      g.strokeStyle = '#d8261c';
      g.lineWidth = 1.2;
      g.stroke();
    }
    for (const [c, w] of [[INK, 1.6], ['#c8d0d6', 0.7]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(5.8, 2.4);
      g.lineTo(5.9, 3.4);
      g.arc(5.9, 4.0, 0.6, -PI / 2, PI * 0.9);
      g.stroke();
    }
  }
  // The hammer's leather loop off the belt's front.
  const hx = b - 1.2;
  for (const [c, w] of [[INK, 2], [LEATHER.mid, 1]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(hx - 1, -0.6);
    g.quadraticCurveTo(hx - 1.2, 1.8, hx, 1.8);
    g.quadraticCurveTo(hx + 1.2, 1.8, hx + 1, -0.6);
    g.stroke();
  }
  if (look.holster) {
    g.save();
    g.translate(-1.6, -0.4);
    g.rotate(0.25);
    inked(g, '#2c2620', () => g.roundRect(-1.4, -1, 3, 5.6, 1), 0.9);
    g.restore();
  }
  // Dec 6 (Adrian: on him the whole film and the whole fight): the lasers' remote clipped under the buckle, the fight's box (`P.remote`
  // in williamFront) with its aerial and red light; off the belt while it's in his hand.
  if (!P.remote) {
    g.save();
    g.translate(1.9, 0.2);
    g.rotate(-0.12);
    line(g, INK, 1.1, 1.1, 0, 2.2, -3.2);
    inked(g, '#22262a', () => g.roundRect(-1.6, -0.9, 3.6, 5, 0.8), 0.9);
    inked(g, LEATHER.dark, () => g.roundRect(-0.7, -1.6, 1.6, 1.6, 0.3), 0.5);
    ell(g, '#ff4a3a', 0.9, 1.2, 0.6, 0.6);
    g.fillStyle = '#3a3f44';
    g.fillRect(-0.9, 2.4, 1.2, 0.9);
    g.fillRect(0.6, 2.4, 1.2, 0.9);
    g.restore();
  }
  g.restore();
}
// A leg in the coveralls down to a hem over the boot: lit down the front, a stitched seam behind, a double-knee panel, the hem turned.
function coverallLeg(g, hip, L, ang, near) {
  limb(g, LEG_W, [hip, L.j, L.e], near);
  const c = near ? STEEL.mid : STEEL.far;
  const thigh = Math.hypot(L.j[0] - hip[0], L.j[1] - hip[1]);
  const shin = Math.hypot(L.e[0] - L.j[0], L.e[1] - L.j[1]) - 1.6;
  tube(g, hip, L.j, thigh, c, 3.6);
  tube(g, L.j, L.e, shin, c, 3);
  const a = angOf(L.j, L.e);
  const w = (O.limbW + 3) / 2;
  g.save();
  g.translate(L.j[0], L.j[1]);
  g.rotate(a);
  // In the shin's frame (+x down the shin): the front is -y.
  line(g, near ? 'rgba(230,240,250,.2)' : 'rgba(230,240,250,.08)', 0.7, 1, -w * 0.55, shin - 1, -w * 0.55);
  dash(g, 'rgba(14,20,26,.45)', 0.3, [0.7, 0.6], () => {
    g.moveTo(0.4, w * 0.55);
    g.lineTo(shin - 1, w * 0.55);
  });
  inked(g, near ? STEEL.pad : STEEL.padFar, () => g.roundRect(-1.4, -w - 0.3, 5.2, w + 0.6, 1.3), 0.7);
  dash(g, near ? THREAD : 'rgba(214,176,96,.3)', 0.26, [0.5, 0.45], () => g.roundRect(-0.9, -w + 0.2, 4.2, w - 0.6, 0.9));
  if (near) ell(g, 'rgba(230,240,250,.14)', 1.2, -w * 0.5, 1.2, 0.7);
  inked(g, near ? STEEL.dark : '#2c363e', () => g.roundRect(shin - 1.6, -w - 0.2, 1.8, w * 2 + 0.4, 0.6), 0.7);
  g.restore();
  // A fold behind the knee.
  if (near) {
    const at = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
    const k0 = at(hip, L.j, 0.82);
    const k1 = at(L.j, L.e, 0.18);
    crease(g, k0[0] - 1.6, k0[1], L.j[0] - 2.4, L.j[1] + 0.4, k1[0] - 1.6, k1[1]);
  }
  boot(g, L.e, ang, near);
}
// A work boot: a thick lug sole with tread, the leather upper, the steel toe scuffed bare, crossed laces, a welt stitch, a pull tab.
function boot(g, a, ang, near) {
  const [L, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  inked(g, near ? BOOT.near : BOOT.far, () => {
    g.moveTo(-L * 0.32, h * 0.4);
    g.lineTo(L * 0.62, h * 0.4);
    g.quadraticCurveTo(L * 0.78, h * 0.4, L * 0.76, -h * 0.02);
    g.quadraticCurveTo(L * 0.7, -h * 0.42, L * 0.22, -h * 0.5);
    g.lineTo(-L * 0.12, -h * 0.78);
    g.quadraticCurveTo(-L * 0.36, -h * 0.72, -L * 0.34, h * 0.05);
    g.closePath();
  }, 1.4);
  // The sole, its tread notches and the heel's step.
  inked(g, BOOT.sole, () => g.roundRect(-L * 0.36, h * 0.3, L * 1.14, h * 0.32, 0.8), 1);
  g.fillStyle = 'rgba(255,255,255,.12)';
  for (let x = -L * 0.28; x < L * 0.72; x += L * 0.14) g.fillRect(x, h * 0.52, L * 0.07, h * 0.1);
  dash(g, 'rgba(214,176,96,.5)', 0.26, [0.5, 0.4], () => {
    g.moveTo(-L * 0.3, h * 0.24);
    g.lineTo(L * 0.64, h * 0.24);
  });
  // The toe: leather worn off the steel cap.
  inked(g, grad(g, 0, -h * 0.4, 0, h * 0.3, near ? '#d4dce2' : '#8e989f', near ? '#6a747c' : '#454d53'), () => {
    g.moveTo(L * 0.36, h * 0.28);
    g.lineTo(L * 0.36, -h * 0.3);
    g.quadraticCurveTo(L * 0.7, -h * 0.34, L * 0.74, h * 0.02);
    g.quadraticCurveTo(L * 0.74, h * 0.28, L * 0.6, h * 0.28);
    g.closePath();
  }, 0.9);
  line(g, near ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.3)', 0.4, L * 0.44, -h * 0.18, L * 0.62, -h * 0.16);
  line(g, 'rgba(40,30,20,.6)', 0.3, L * 0.5, h * 0.04, L * 0.58, h * 0.14);
  // Laces crossed up the instep, the pull tab at the back.
  for (const [c, w] of [[BOOT.sole, 0.5], ['#c9b383', 0.25]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    for (let k = 0; k < 3; k++) {
      const x = L * (0.06 + k * 0.09);
      const y = -h * (0.56 - k * 0.11);
      g.moveTo(x - 0.6, y - 0.5);
      g.lineTo(x + 0.6, y + 0.5);
      g.moveTo(x - 0.6, y + 0.5);
      g.lineTo(x + 0.6, y - 0.5);
    }
    g.stroke();
  }
  inked(g, near ? LEATHER.mid : LEATHER.far, () => g.roundRect(-L * 0.38, -h * 0.82, L * 0.12, h * 0.42, 0.4), 0.6);
  if (near) ell(g, 'rgba(255,225,180,.16)', L * 0.12, -h * 0.2, L * 0.14, h * 0.12, -0.3);
  if (WARM) {
    g.fillStyle = WARMC + '.5)';
    g.fillRect(-L * 0.2, h * 0.5, L * 0.8, h * 0.08);
  }
  g.restore();
}
// The coverall sleeve from shoulder s down the arm, rolled just below the elbow: lit along the top, a fold inside the elbow, the roll a lighter band.
function sleeve(g, s, arm, near) {
  const c = near ? STEEL.mid : STEEL.far;
  tube(g, s, arm.j, Math.hypot(arm.j[0] - s[0], arm.j[1] - s[1]), c, near ? 3.4 : 3.2);
  tube(g, arm.j, arm.e, 2.2, c, 2.8);
  const a = angOf(s, arm.j);
  const n = [-Math.sin(a), Math.cos(a)];
  const up = n[1] >= 0 ? [-n[0], -n[1]] : n;
  const w = (O.limbW + 3.4) / 2;
  line(g, near ? 'rgba(230,240,250,.26)' : 'rgba(230,240,250,.1)', 0.6, s[0] + up[0] * w * 0.5, s[1] + up[1] * w * 0.5, arm.j[0] + up[0] * w * 0.5 - Math.cos(a) * 2, arm.j[1] + up[1] * w * 0.5 - Math.sin(a) * 2);
  const m = [lerp(s[0], arm.j[0], 0.7), lerp(s[1], arm.j[1], 0.7)];
  line(g, 'rgba(14,20,26,.45)', 0.45, m[0] - up[0] * w * 0.8, m[1] - up[1] * w * 0.8, m[0] + Math.cos(a) * 1.4 - up[0] * w * 0.1, m[1] + Math.sin(a) * 1.4 - up[1] * w * 0.1);
  const fa = angOf(arm.j, arm.e);
  const rw = (O.limbW + 3) / 2;
  g.save();
  g.translate(arm.j[0], arm.j[1]);
  g.rotate(fa);
  inked(g, near ? STEEL.roll : STEEL.rollFar, () => g.roundRect(0.8, -rw - 0.4, 2.2, rw * 2 + 0.8, 0.9), 0.7);
  line(g, 'rgba(14,20,26,.5)', 0.35, 1.9, -rw, 1.9, rw);
  g.restore();
}
// The leather gauntlet over the forearm, flared at its top: shaded, the turned edge lit, stitched down the back.
function gauntlet(g, arm, near) {
  const a = angOf(arm.j, arm.e);
  const len = Math.hypot(arm.e[0] - arm.j[0], arm.e[1] - arm.j[1]);
  const x0 = len * 0.4;
  const x1 = len * 0.8;
  const w0 = ARM_W / 2 + 1.7;
  const w1 = ARM_W / 2 + 0.9;
  g.save();
  g.translate(arm.j[0], arm.j[1]);
  g.rotate(a);
  inked(g, grad(g, 0, -w0, 0, w0, near ? LEATHER.lit : LEATHER.mid, near ? LEATHER.dark : '#2e1e10'), () => {
    g.moveTo(x0, -w0);
    g.lineTo(x1, -w1);
    g.lineTo(x1, w1);
    g.lineTo(x0, w0);
    g.quadraticCurveTo(x0 - 0.8, 0, x0, -w0);
    g.closePath();
  }, 1);
  line(g, near ? 'rgba(255,220,170,.35)' : 'rgba(255,220,170,.14)', 0.5, x0 + 0.5, -w0 + 0.7, x0 + 0.5, w0 - 0.7);
  dash(g, THREAD, 0.28, [0.55, 0.45], () => {
    g.moveTo(x0 + 1, -w0 * 0.45);
    g.lineTo(x1, -w1 * 0.45);
  });
  g.restore();
}
// A glove: the mitten fist, a leather back over it, stitched, the knuckles lit.
function glove(g, p, r, shape, ang, near) {
  hand(g, p, r, shape, ang, near);
  if (shape === 'open') {
    ell(g, near ? 'rgba(110,76,44,.8)' : 'rgba(78,52,32,.8)', p[0], p[1], r * 0.6, r * 0.56, ang);
    return;
  }
  ell(g, near ? 'rgba(110,76,44,.82)' : 'rgba(78,52,32,.82)', p[0], p[1], r * 0.72, r * 0.66, ang);
  g.save();
  g.translate(p[0], p[1]);
  g.rotate(ang);
  dash(g, THREAD, 0.25, [0.45, 0.4], () => g.arc(0, 0, r * 0.5, -1.2, 1.2));
  if (near) ell(g, 'rgba(255,225,190,.22)', r * 0.3, -r * 0.3, r * 0.26, r * 0.16, 0.4);
  g.restore();
}

// Films (no springs): Greg's pouch, the rag and the hammer hanging still.
function filmPouch(g, P, r) {
  const p = add(r.hip, r.R(...POUCH_AT()));
  drawPouch(g, p, P.lean * 0.5 + clamp((P.vx || 0) * 0.002, 0, 0.25), 0, -P.lean * 0.5, false);
}
function filmOver(g, P, r, t) {
  const rp = add(r.hip, r.R(...RAG_AT()));
  g.save();
  g.translate(rp[0], rp[1]);
  rag(g, clamp(Math.abs(P.vx || 0) / 195, 0, 1) * 0.9, t * 12);
  g.restore();
  drawHammer(g, add(r.hip, r.R(...HAMMER_AT())), 0, false);
}
function williamBack(g, P, r, t, look) {
  if (!STAMP && !look.skin) filmPouch(g, P, r);
  const hs = P.hands || [];
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  sleeve(g, r.fS, r.farArm, false);
  gauntlet(g, r.farArm, false);
  glove(g, r.farArm.e, FIST * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  for (const i of [1, 0]) coverallLeg(g, r.hips[i], r.legs[i], P.feet[i].ang || 0, i === 0);
  williamTorso(g, P, r, look);
  if (!STAMP) filmOver(g, P, r, t);
}
// The near arm in its coverall sleeve, the gauntlet, and the remote while a laser warns.
function williamFront(g, r, shape, P) {
  limb(g, ARM_W, [r.nS, r.nearArm.j, r.nearArm.e], true);
  sleeve(g, r.nS, r.nearArm, true);
  gauntlet(g, r.nearArm, true);
  const a = angOf(r.nearArm.j, r.nearArm.e);
  if (P?.remote) {
    // A black box with a red light and a short aerial, held out past the fist.
    g.save();
    g.translate(r.nearArm.e[0], r.nearArm.e[1]);
    g.rotate(a);
    line(g, INK, 1.2, FIST * 0.6, -2.2, FIST + 6, -5);
    inked(g, '#22262a', () => g.roundRect(FIST * 0.2, -2.6, 7, 5.2, 1.2), 1.1);
    ell(g, '#ff4a3a', FIST * 0.2 + 5.2, -0.4, 1, 1);
    g.restore();
  }
  glove(g, r.nearArm.e, FIST, shape, a, true);
}

const WILLIAM_C = { id: 'wi', back: williamBack, front: williamFront, head: williamHead, state: williamState, under: williamUnder, over: williamOver };
// In a fight, stamped from sprites like the Sniper, BUFF times his size (Greg's pouch, the rag and the hammer live, on springs). look: { color, warm }.
export function stampWilliam(g, o, look, gun) {
  addWilliamStates();
  g.save();
  g.scale(BUFF, BUFF);
  STAMP = true;
  try {
    stampSniper(g, o, { ...look, cape: 'none' }, gun, WILLIAM_C);
  } finally {
    STAMP = false;
    g.restore();
  }
}
// Portraits and films.
export function williamBody(g, o, bob, swing, air, look, reach, gun, draw) {
  addWilliamStates();
  g.save();
  g.scale(BUFF, BUFF);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach, gun, draw, WILLIAM_C);
  g.restore();
}
