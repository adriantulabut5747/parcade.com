// Lantern Row's townsfolk on the reworked body (sniper.js), Nov 15 (Adrian: everyone in the new anatomy). Each keeps its robe colours, sash,
// apron, hair and what it holds (folkItem in heroes.js, passed in); the hand that holds it is placed on it. Robe to the knee or the shin,
// wide sleeves, round head with ink eyes, hair or headgear drawn on it. Poses: stand, walk, sit (on the square's bench), cower (crouched,
// arms round the knees, eyes shut). Every shape, pose and hand spot here is mine, unconfirmed.
import { O, TAU, INK, GOLD, lerp, stand, inked, limb, hand, shoe, tube, headPath, drawFace, torsoPath, angOf, sniperBody, STRIDE, walkPose } from './sniper.js';

const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
const SKIN = '#f0c8a0';
const HAIR = '#1c1916';

// Where the hands go for what each one holds: [far, near] (old item spots, the near hand was about 8, -17). up: the item's second frame.
const FAR = [-2.5, -14.5];
const HANDS = {
  noodle: (u) => [FAR, [8, -17 + u]],
  fish: (u) => [FAR, [9, -18 + u]],
  lantern: () => [[-11, -21.6], [8, -17]],
  tea: () => [FAR, [10, -20]],
  dye: () => [FAR, [8, -19]],
  sweets: () => [FAR, [8, -17]],
  griller: () => [FAR, [8, -17]],
  pottery: (u) => [[0, -22 + u], [12, -22 + u]],
  blade: () => [[-3, -16.5], [10, -18.4]],
  bath: (u) => [FAR, [8.2 + 0.6 * u, -18]],
  sweeper: (u) => [FAR, [8.2 + 0.6 * u, -18]],
  kid: (u) => [FAR, [13, -38 + u * 1.5]],
  fruit: (u) => [FAR, [10, -16 + u]],
  toyman: () => [FAR, [8, -17]],
  kid2: () => [FAR, [8, -17]],
  scoop: () => [FAR, [8, -17]],
  masker: (u) => [FAR, [7, -20 + u]],
  fortune: () => [FAR, [9.5, -18]],
  porter: (u) => [[-8, -31 + u * 0.6 * 0.3], [10, -31 - u * 0.6 * 0.35]],
  elder: () => [FAR, [9, -17]],
  monk: () => [FAR, [9, -24]],
  musician: (u) => [[-9, -31], [10 + u, -20 + u]],
  fisher: () => [FAR, [8, -17]],
  lady: () => [FAR, [10, -21]],
  kid3: () => [FAR, [8.5, -19]],
  drunk: (u) => [FAR, [9, -18 + u]],
  guest: (u) => [FAR, [11, -14.5 + u]],
};

// Sitting on the bench: hips up on the board, thighs out level, feet hanging. Drawn 6 higher (folkBody), so the hands keep their spots.
function sitPose() {
  const P = stand();
  P.feet = [{ x: 11, y: -7, ang: 0.1, st: false }, { x: 8, y: -7.5, ang: 0.1, st: false }];
  P.lean = -0.04;
  return P;
}
// Shot near: crouched low, arms round the knees, eyes shut.
function cowerPose() {
  const P = stand();
  P.hy = -O.hipH * 0.55;
  P.feet = [{ x: 5, y: 0, ang: 0, st: true }, { x: -4, y: 0, ang: 0, st: true }];
  P.lean = 0.42;
  P.pist = [1.25, 0.78, 0];
  P.arms[1] = [1.05, 0.8];
  P.face = 'shut';
  P.tilt = 0.18;
  return P;
}

// Hair or headgear on the round head (0,0 its middle, facing right). inside: drawn clipped to the head; outside: over it.
function hairCap(g, rx, ry, fill, front = -0.42, back = 0.1) {
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(-rx * 1.2, ry * back);
  g.quadraticCurveTo(-rx * 0.4, -ry * 0.25, rx * 0.15, -ry * 0.35);
  g.quadraticCurveTo(rx * 0.7, ry * front - ry * 0.05, rx * 1.2, ry * front);
  g.lineTo(rx * 1.2, -ry * 1.3);
  g.lineTo(-rx * 1.2, -ry * 1.3);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,.12)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.arc(rx * 0.1, -ry * 0.2, rx * 0.75, -2.3, -1.2);
  g.stroke();
}
function hairIn(g, kind, rx, ry) {
  if (kind === 'band' || kind === 'bun' || kind === 'pin' || kind === 'knot') hairCap(g, rx, ry, HAIR);
  else if (kind === 'kid') hairCap(g, rx, ry, HAIR, -0.2, 0.2);
  else if (kind === 'cloth') hairCap(g, rx, ry, '#c9c0aa', -0.48, 0);
  else if (kind === 'bald') {
    ell(g, '#8c8478', -rx * 0.95, ry * 0.05, rx * 0.25, ry * 0.32);
    ell(g, 'rgba(255,255,255,.2)', rx * 0.05, -ry * 0.7, rx * 0.3, ry * 0.12, -0.2);
  } else if (kind === 'shaved') ell(g, 'rgba(60,50,40,.14)', 0, -ry * 0.6, rx * 0.9, ry * 0.4);
}
function hairOut(g, kind, rx, ry) {
  if (kind === 'band') {
    // A white cloth band tied at the back, its ends sticking out.
    g.save();
    g.beginPath();
    headPath(g, rx + 0.4, ry + 0.4);
    g.clip();
    g.fillStyle = '#f2ece0';
    g.beginPath();
    g.moveTo(-rx * 1.2, -ry * 0.2);
    g.quadraticCurveTo(0, -ry * 0.62, rx * 1.2, -ry * 0.48);
    g.lineTo(rx * 1.2, -ry * 0.24);
    g.quadraticCurveTo(0, -ry * 0.38, -rx * 1.2, ry * 0.06);
    g.closePath();
    g.fill();
    g.restore();
    inked(g, '#f2ece0', () => {
      g.moveTo(-rx * 0.9, -ry * 0.12);
      g.lineTo(-rx * 1.38, -ry * 0.02);
      g.lineTo(-rx * 1.3, ry * 0.2);
      g.closePath();
    }, 1);
  } else if (kind === 'cloth') {
    // The cloth's knot at the back.
    inked(g, '#d8d0bc', () => g.ellipse(-rx * 1.0, -ry * 0.05, 2.6, 2, 0.5, 0, TAU), 1);
    g.strokeStyle = 'rgba(0,0,0,.3)';
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(-rx * 0.8, -ry * 0.55);
    g.quadraticCurveTo(0, -ry * 0.9, rx * 0.7, -ry * 0.62);
    g.stroke();
  } else if (kind === 'bun' || kind === 'pin') {
    inked(g, HAIR, () => g.arc(-rx * 0.6, -ry * 0.9, 4.6, 0, TAU), 1.3);
    ell(g, 'rgba(255,255,255,.14)', -rx * 0.5, -ry * 1.0, 1.8, 1);
    if (kind === 'pin') {
      g.strokeStyle = INK;
      g.lineWidth = 2.2;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-rx * 1.15, -ry * 1.25);
      g.lineTo(-rx * 0.05, -ry * 0.62);
      g.stroke();
      g.strokeStyle = GOLD;
      g.lineWidth = 1.1;
      g.stroke();
    }
  } else if (kind === 'knot') {
    inked(g, HAIR, () => g.roundRect(-2.2, -ry - 5.5, 4.4, 6.5, 1.6), 1.2);
    inked(g, '#f2ece0', () => g.roundRect(-2.6, -ry - 1.4, 5.2, 1.6, 0.6), 0.8);
  } else if (kind === 'straw') {
    // A wide straw hat.
    inked(g, '#c4ab76', () => {
      g.moveTo(-rx * 1.5, -ry * 0.42);
      g.quadraticCurveTo(0, -ry * 2.0, rx * 0.1, -ry * 1.95);
      g.quadraticCurveTo(rx * 0.2, -ry * 2.0, rx * 1.65, -ry * 0.42);
      g.quadraticCurveTo(0, -ry * 0.62, -rx * 1.5, -ry * 0.42);
      g.closePath();
    }, 1.5);
    g.strokeStyle = 'rgba(80,56,24,.45)';
    g.lineWidth = 0.6;
    g.beginPath();
    for (const k of [0.35, 0.65]) {
      g.moveTo(lerp(-rx * 1.5, 0, k), lerp(-ry * 0.42, -ry * 1.95, k));
      g.lineTo(lerp(rx * 1.65, rx * 0.1, k), lerp(-ry * 0.42, -ry * 1.95, k));
    }
    g.stroke();
  }
}

function folkHead(look) {
  return (g, face, blink, lk) => {
    const rx = O.headRx;
    const ry = O.headRy;
    g.beginPath();
    headPath(g, rx, ry);
    g.fillStyle = SKIN;
    g.fill();
    g.save();
    g.clip();
    ell(g, 'rgba(160,100,60,.2)', -rx * 1.0, ry * 0.25, rx * 0.55, ry * 1.1);
    ell(g, 'rgba(160,100,60,.16)', 0, ry * 1.05, rx * 0.9, ry * 0.3);
    ell(g, 'rgba(255,240,220,.3)', rx * 0.35, -ry * 0.3, rx * 0.35, ry * 0.25);
    hairIn(g, look.hair, rx, ry);
    g.restore();
    g.beginPath();
    headPath(g, rx, ry);
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.stroke();
    drawFace(g, face, blink, lk);
    // Round wire glasses over the eyes (Larchfall's chess player, Nov 21, Adrian).
    if (look.glasses) {
      const lx = (lk ?? 0) * rx * 0.1;
      g.strokeStyle = '#2a2420';
      g.lineWidth = 0.9;
      g.beginPath();
      for (const ex of [-rx * 0.06 + lx, rx * 0.46 + lx]) {
        g.moveTo(ex + ry * 0.21, ry * 0.42);
        g.arc(ex, ry * 0.42, ry * 0.21, 0, TAU);
      }
      g.moveTo(-rx * 0.06 + lx + ry * 0.21, ry * 0.38);
      g.lineTo(rx * 0.46 + lx - ry * 0.21, ry * 0.38);
      g.moveTo(-rx * 0.06 + lx - ry * 0.21, ry * 0.38);
      g.lineTo(-rx * 0.7, ry * 0.28);
      g.stroke();
      g.fillStyle = 'rgba(255,250,236,.55)';
      for (const ex of [-rx * 0.06 + lx, rx * 0.46 + lx]) g.fillRect(ex + ry * 0.04, ry * 0.3, ry * 0.08, ry * 0.08);
    }
    hairOut(g, look.hair, rx, ry);
  };
}

// The robe below the waist: from the hips to a hem across both legs (knee, or mid shin when it's long).
function skirt(g, r, look) {
  const u = look.long ? 0.55 : 0.12;
  const hem = r.legs.map((L) => [lerp(L.j[0], L.e[0], u), lerp(L.j[1], L.e[1], u) + 1]);
  const [a, b] = hem[0][0] > hem[1][0] ? [hem[0], hem[1]] : [hem[1], hem[0]];
  const hl = add2(r.hip, r.R(-O.bot - 0.3, -1));
  const hr = add2(r.hip, r.R(O.bot + 0.3, -1));
  inked(g, look.robe[1], () => {
    g.moveTo(hl[0], hl[1]);
    g.lineTo(hr[0], hr[1]);
    g.quadraticCurveTo(a[0] + 2.5, lerp(hr[1], a[1], 0.6), a[0] + 3, a[1]);
    g.lineTo(b[0] - 3, b[1]);
    g.quadraticCurveTo(b[0] - 2.5, lerp(hl[1], b[1], 0.6), hl[0], hl[1]);
    g.closePath();
  }, 1.5);
  // A fold down the front.
  g.strokeStyle = 'rgba(0,0,0,.25)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(r.hip[0] + 1, r.hip[1]);
  g.lineTo((a[0] + b[0]) / 2 + 1, (a[1] + b[1]) / 2 - 1);
  g.stroke();
}
const add2 = (p, q) => [p[0] + q[0], p[1] + q[1]];

function folkTorso(g, P, r, look) {
  const T = O.torso;
  const [light, dark] = look.robe;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.beginPath();
  torsoPath(g);
  g.fillStyle = light;
  g.fill();
  g.save();
  g.clip();
  ell(g, dark, -O.bot * 1.2, -T * 0.4, O.bot * 0.8, T * 0.9);
  ell(g, 'rgba(255,255,255,.14)', O.top * 0.5, -T * 0.75, 2.2, 3.2, 0.3);
  if (look.apron) {
    g.fillStyle = look.apron;
    g.fillRect(-O.bot * 0.2, -T * 0.55, O.bot * 1.4, T * 0.6);
  }
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The crossed collar: left over right, a pale under-collar showing.
  g.lineCap = 'round';
  g.strokeStyle = '#f2ece0';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(-O.top * 0.5, -T + 0.4);
  g.lineTo(O.top * 0.6, -T * 0.5);
  g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.4)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(O.top * 0.7, -T + 0.2);
  g.lineTo(-O.bot * 0.1, -T * 0.35);
  g.stroke();
  inked(g, look.sash, () => g.roundRect(-O.bot - 0.4, -4.2, O.bot * 2 + 0.8, 3.6, 1), 1.2);
  g.restore();
}

// One costume per kind (its look and what it holds), made once.
const costumes = new Map();
function costumeOf(k, look, item, fr, pose) {
  const key = `${k}|${fr}|${pose}`;
  let C = costumes.get(key);
  if (C) return C;
  const holds = pose !== 'cower';
  C = {
    id: 'fk',
    back: (g, P, r) => {
      const dark = look.robe[1];
      limb(g, O.limbW, [r.fS, r.farArm.j, r.farArm.e], false);
      tube(g, r.fS, r.farArm.j, O.upper, dark, 2.4);
      tube(g, r.farArm.j, r.farArm.e, O.fore * 0.55, dark, 2.8);
      hand(g, r.farArm.e, O.handR * 0.94, 'fist', angOf(r.farArm.j, r.farArm.e), false);
      for (const i of [1, 0]) {
        const L = r.legs[i];
        limb(g, O.limbW, [r.hips[i], L.j, L.e], i === 0);
        shoe(g, L.e, P.feet[i].ang || 0, i === 0);
      }
      skirt(g, r, look);
      folkTorso(g, P, r, look);
    },
    front: (g, r) => {
      const [light] = look.robe;
      limb(g, O.limbW, [r.nS, r.nearArm.j, r.nearArm.e], true);
      tube(g, r.nS, r.nearArm.j, O.upper, light, 2.4);
      tube(g, r.nearArm.j, r.nearArm.e, O.fore * 0.55, light, 2.8);
      if (holds) item(g, k, fr);
      hand(g, r.nearArm.e, O.handR, k === 'kid' ? 'open' : 'fist', angOf(r.nearArm.j, r.nearArm.e), true);
    },
    head: folkHead(look),
  };
  costumes.set(key, C);
  return C;
}

// Draws one townsperson facing right, feet at 0. item(g, k, fr) draws what they hold, in the old spots.
// opt (Larchfall's villagers, larchfolk.js): hands [far, near] instead of HANDS, walk (0-1 through a stride), face, lean; pose (a pose of
// the caller's own), gun, draw and aim (a gun in the near hand: Ken's boys in descent.js).
export function folkBody(g, k, look, fr, pose, item, opt = {}) {
  const up = fr ? -3 : 0;
  const o = { t: 0 };
  let reach = null;
  if (pose === 'cower') o.pose = cowerPose();
  else {
    if (pose === 'sit') o.pose = sitPose();
    if (pose === 'walk') o.walkD = (opt.walk ?? (fr ? 0.75 : 0.25)) * STRIDE.walk;
    reach = opt.hands ?? HANDS[k]?.(up) ?? null;
  }
  if (opt.pose) o.pose = opt.pose;
  if (opt.aim != null) o.aim = opt.aim;
  if (opt.face || opt.lean != null) {
    o.pose ??= o.walkD != null ? walkPose(o.walkD) : stand();
    if (opt.face) o.pose.face = opt.face;
    if (opt.lean != null) o.pose.lean = opt.lean;
  }
  g.save();
  if (look.small) g.scale(0.72, 0.72);
  if (pose === 'sit') g.translate(0, -6);
  sniperBody(g, o, 0, 0, false, { color: look.sash, warm: false, cape: 'none' }, reach, opt.gun ?? null, opt.draw ?? null, costumeOf(k, look, item, fr, pose));
  g.restore();
}
