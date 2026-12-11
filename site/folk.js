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
  // Lantern Row's cast (Dec 11, townfolk.js TOWN_ITEMS).
  parasol: () => [FAR, [8, -21]],
  cage: () => [FAR, [10, -18]],
  book: () => [[2, -23], [11, -24]],
  pipe: () => [FAR, [12, -31]],
  tray: () => [[-1, -22], [12, -22]],
  basket: () => [FAR, [9, -20]],
  abacus: () => [[0, -23], [12, -23]],
  pole: () => [FAR, [9, -21]],
  flute: () => [[7, -31], [11, -25]],
  ball: (u) => [[2, -22 + u * 0.3], [11, -22 + u * 0.3]],
  netH: () => [FAR, [9, -19]],
  sack: () => [[-2, -15], [5, -37]],
  kite: (u) => [FAR, [11, -27 + u]],
  brush: () => [[3, -22], [11, -25]],
  none: () => null,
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
function hairIn(g, kind, rx, ry, hc = HAIR) {
  if (kind === 'band' || kind === 'bun' || kind === 'pin' || kind === 'knot') hairCap(g, rx, ry, hc);
  else if (kind === 'kid' || kind === 'wild') hairCap(g, rx, ry, hc, -0.2, 0.2);
  else if (kind === 'crop' || kind === 'hachi' || kind === 'kasa') hairCap(g, rx, ry, hc, -0.3, 0.15);
  else if (kind === 'side') {
    hairCap(g, rx, ry, hc, -0.12, 0.12);
    // The fringe swept down over the brow, front side.
    g.fillStyle = hc;
    g.beginPath();
    g.moveTo(-rx * 0.1, -ry * 1.1);
    g.quadraticCurveTo(rx * 0.9, -ry * 0.75, rx * 1.15, -ry * 0.02);
    g.quadraticCurveTo(rx * 0.6, -ry * 0.3, rx * 0.2, -ry * 0.25);
    g.closePath();
    g.fill();
  } else if (kind === 'long' || kind === 'tail' || kind === 'twin' || kind === 'braid') hairCap(g, rx, ry, hc, -0.38, 0.15);
  else if (kind === 'cloth') hairCap(g, rx, ry, '#c9c0aa', -0.48, 0);
  else if (kind === 'bald') {
    ell(g, hc === HAIR ? '#8c8478' : hc, -rx * 0.95, ry * 0.05, rx * 0.25, ry * 0.32);
    ell(g, 'rgba(255,255,255,.2)', rx * 0.05, -ry * 0.7, rx * 0.3, ry * 0.12, -0.2);
  } else if (kind === 'shaved') ell(g, 'rgba(60,50,40,.14)', 0, -ry * 0.6, rx * 0.9, ry * 0.4);
}
function hairOut(g, kind, rx, ry, hc = HAIR) {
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
    inked(g, hc, () => g.arc(-rx * 0.6, -ry * 0.9, 4.6, 0, TAU), 1.3);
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
    inked(g, hc, () => g.roundRect(-2.2, -ry - 5.5, 4.4, 6.5, 1.6), 1.2);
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

// ---------- Lantern Row's cast (Dec 11, Adrian: everyone unique, detailed, their own clothes and things) ----------
// Every field here is opt-in on a look (townfolk.js CAST sets them; Larchfall's and the films' looks set none): skin, hc (hair colour),
// bc (beard colour), pat + pc (a woven pattern on the robe), coat [light, dark] (+ coatLen, crest), tasuki (sleeve cord), bow (obi bow),
// obiCord, wrap (leg wraps), apronL (the apron to the hem), brow, beard, lines, freck, blush, mole, scar, hat colours, gear (list).
// Every shape, colour and spot mine, unseen.

// A woven pattern as a canvas pattern (baked once per pattern and colour, drawn at 4x and scaled down so a sprite's 2-4x stays crisp).
// base: a solid ground under it (for sleeves, stroked).
const pats = new Map();
export function patOf(g, pat, pc, base) {
  const key = `${pat}|${pc}|${base ?? ''}`;
  let c = pats.get(key);
  if (!c) {
    const S = pat === 'leaf' || pat === 'flower' ? 12 : pat === 'wave' ? 8 : 6;
    c = document.createElement('canvas');
    c.width = c.height = S * 4;
    const h = c.getContext('2d');
    h.scale(4, 4);
    if (base) {
      h.fillStyle = base;
      h.fillRect(0, 0, S, S);
    }
    h.fillStyle = h.strokeStyle = pc;
    h.lineCap = 'round';
    h.lineWidth = 0.7;
    if (pat === 'stripe') {
      h.fillRect(0, 0, 1.3, S);
      h.globalAlpha = 0.45;
      h.fillRect(3.2, 0, 0.6, S);
    } else if (pat === 'check') {
      h.globalAlpha = 0.45;
      h.fillRect(0, 0, S, 2);
      h.fillRect(0, 0, 2, S);
      h.globalAlpha = 0.85;
      h.fillRect(0, 0, 2, 2);
    } else if (pat === 'dots') {
      h.beginPath();
      h.arc(1.5, 1.5, 0.85, 0, TAU);
      h.moveTo(5.35, 4.5);
      h.arc(4.5, 4.5, 0.85, 0, TAU);
      h.fill();
    } else if (pat === 'kasuri') {
      // Little blurred crosses, the way ikat dyes them.
      h.globalAlpha = 0.7;
      h.fillRect(0.6, 1, 1.8, 0.6);
      h.fillRect(3.6, 4, 1.8, 0.6);
      h.globalAlpha = 0.35;
      h.fillRect(2.4, 1, 0.6, 0.6);
      h.fillRect(5.4, 4, 0.6, 0.6);
    } else if (pat === 'wave') {
      for (const [x, y] of [[0, 8], [8, 8], [4, 4], [0, 0], [8, 0]])
        for (const r of [3.7, 2.3, 0.9]) {
          h.beginPath();
          h.arc(x, y, r, Math.PI, 0);
          h.stroke();
        }
    } else if (pat === 'leaf') {
      for (const [x, y, a] of [[3, 3, 0.6], [9, 9, -0.5], [9, 2.5, 2]]) {
        h.beginPath();
        h.ellipse(x, y, 1.9, 0.8, a, 0, TAU);
        h.fill();
      }
    } else if (pat === 'flower') {
      for (const [x, y] of [[3, 3], [9, 9]]) {
        h.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU;
          h.moveTo(x + Math.cos(a) * 1.3 + 0.75, y + Math.sin(a) * 1.3);
          h.arc(x + Math.cos(a) * 1.3, y + Math.sin(a) * 1.3, 0.75, 0, TAU);
        }
        h.fill();
        h.fillStyle = 'rgba(255,230,140,.9)';
        h.fillRect(x - 0.4, y - 0.4, 0.8, 0.8);
        h.fillStyle = pc;
      }
    }
    pats.set(key, c);
  }
  const P = g.createPattern(c, 'repeat');
  P.setTransform?.(new DOMMatrix([0.25, 0, 0, 0.25, 0, 0]));
  return P;
}

// One outline round a union of shapes: the ink stroked fat first, the fill over it, so no line shows inside.
function blob(g, fill, path, w = 1.3) {
  g.beginPath();
  path();
  g.strokeStyle = INK;
  g.lineWidth = w * 2;
  g.lineJoin = 'round';
  g.stroke();
  g.fillStyle = fill;
  g.fill();
}
const shine = (g, x, y, a, b) => ell(g, 'rgba(255,255,255,.16)', x, y, a, b, -0.3);

// Hair that falls behind the head, drawn before it.
function backHair(g, look, rx, ry, hc) {
  const k = look.hair;
  if (k === 'long') {
    inked(g, hc, () => {
      g.moveTo(-rx * 0.3, -ry * 0.98);
      g.bezierCurveTo(-rx * 1.3, -ry * 0.9, -rx * 1.35, ry * 0.6, -rx * 1.25, ry * 1.75);
      g.quadraticCurveTo(-rx * 0.85, ry * 1.95, -rx * 0.35, ry * 1.6);
      g.quadraticCurveTo(-rx * 0.5, ry * 0.8, -rx * 0.1, 0);
      g.closePath();
    }, 1.3);
    g.strokeStyle = 'rgba(255,255,255,.14)';
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(-rx * 1.05, -ry * 0.2);
    g.quadraticCurveTo(-rx * 1.1, ry * 0.8, -rx * 0.95, ry * 1.6);
    g.stroke();
  } else if (k === 'tail') {
    inked(g, hc, () => {
      g.moveTo(-rx * 0.85, -ry * 0.7);
      g.bezierCurveTo(-rx * 1.6, -ry * 0.6, -rx * 1.7, ry * 0.5, -rx * 1.45, ry * 1.25);
      g.quadraticCurveTo(-rx * 1.25, ry * 0.4, -rx * 0.8, -ry * 0.25);
      g.closePath();
    }, 1.2);
    inked(g, look.rib ?? '#c4442e', () => g.ellipse(-rx * 1.0, -ry * 0.55, 1.6, 2.4, 0.4, 0, TAU), 0.9);
  } else if (k === 'twin') {
    for (const [x, y, a] of [[-rx * 1.05, -ry * 0.1, 0.5], [-rx * 0.55, -ry * 0.95, -0.4]]) {
      inked(g, hc, () => g.ellipse(x - 2.5, y + 3.2, 2.6, 4.6, a, 0, TAU), 1.1);
      inked(g, look.rib ?? '#c4442e', () => g.ellipse(x, y, 2.2, 1.5, a, 0, TAU), 0.8);
    }
  } else if (k === 'braid') {
    for (let i = 0; i < 6; i++) {
      const u = i / 5;
      inked(g, hc, () => g.ellipse(-rx * (0.95 + u * 0.18), ry * (0.1 + u * 1.9), 2.6 - u * 0.5, 2.4, 0.3, 0, TAU), 1);
    }
    inked(g, look.rib ?? '#c4442e', () => g.roundRect(-rx * 1.18 - 1.6, ry * 2.05, 3.2, 1.6, 0.6), 0.8);
  }
}

// Marks under the hair, inside the head: freckles, blush, lines, a mole, a scar, stubble. Eyes sit at (-.06rx, .42ry) and (.46rx, .42ry).
function marksIn(g, look, rx, ry, lk, hc) {
  const lx = (lk ?? 0) * rx * 0.1;
  if (look.blush) {
    ell(g, 'rgba(226,110,92,.3)', rx * 0.7 + lx, ry * 0.68, 2.4, 1.4);
    ell(g, 'rgba(226,110,92,.24)', -rx * 0.3 + lx, ry * 0.68, 2.2, 1.3);
  }
  if (look.freck) {
    g.fillStyle = 'rgba(150,82,40,.55)';
    for (const [x, y] of [[0.6, 0.64], [0.72, 0.7], [0.62, 0.76], [-0.24, 0.66], [-0.34, 0.72], [-0.2, 0.75]]) g.fillRect(rx * x + lx - 0.4, ry * y - 0.4, 0.8, 0.8);
  }
  if (look.lines) {
    // Crow's feet at the outer eye, a fold by the mouth, a line across the brow.
    g.strokeStyle = 'rgba(110,60,34,.36)';
    g.lineWidth = 0.55;
    g.beginPath();
    for (const ex of [-rx * 0.06 + lx, rx * 0.46 + lx]) {
      g.moveTo(ex - 1.4, ry * 0.42 + 3);
      g.quadraticCurveTo(ex, ry * 0.42 + 3.9, ex + 1.4, ry * 0.42 + 3);
    }
    g.moveTo(rx * 0.7 + lx, ry * 0.34);
    g.lineTo(rx * 0.8 + lx, ry * 0.28);
    g.moveTo(-rx * 0.05 + lx, ry * 0.0);
    g.quadraticCurveTo(rx * 0.2 + lx, -ry * 0.07, rx * 0.5 + lx, ry * 0.0);
    g.stroke();
  }
  if (look.beard === 'stub') {
    // A day's growth along the jaw and chin only, under the mouth, flecked.
    const c = look.bc ?? hc;
    g.fillStyle = hcA(c, 0.2);
    g.beginPath();
    g.moveTo(-rx * 0.55, ry * 0.55);
    g.quadraticCurveTo(-rx * 0.2, ry * 1.08, rx * 0.35, ry * 1.04);
    g.quadraticCurveTo(rx * 0.85, ry * 0.92, rx * 0.95, ry * 0.68);
    g.quadraticCurveTo(rx * 0.55, ry * 0.9, rx * 0.3, ry * 0.9);
    g.quadraticCurveTo(-rx * 0.15, ry * 0.88, -rx * 0.55, ry * 0.55);
    g.fill();
    g.fillStyle = hcA(c, 0.45);
    for (const [x, y] of [[-0.3, 0.8], [-0.05, 0.94], [0.2, 0.97], [0.45, 0.95], [0.7, 0.86], [0.08, 1.0], [-0.18, 0.88], [0.58, 0.92]]) g.fillRect(rx * x - 0.3, ry * y - 0.3, 0.6, 0.6);
  }
  if (look.mole) ell(g, '#3a2418', rx * 0.62 + lx, ry * 0.86, 0.6, 0.6);
  if (look.scar) {
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(150,64,48,.75)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(-rx * 0.42 + lx, ry * 0.05);
    g.lineTo(-rx * 0.12 + lx, ry * 0.7);
    g.stroke();
    g.lineWidth = 0.5;
    g.beginPath();
    for (const u of [0.3, 0.6]) {
      const x = lerp(-rx * 0.42, -rx * 0.12, u) + lx;
      const y = lerp(ry * 0.05, ry * 0.7, u);
      g.moveTo(x - 1.1, y + 0.4);
      g.lineTo(x + 1.1, y - 0.4);
    }
    g.stroke();
  }
}
// '#rrggbb' at alpha a.
const hcA = (c, a) => `rgba(${parseInt(c.slice(1, 3), 16)},${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},${a})`;

// Beards and moustaches, over the jaw (the eyes and any mouth go on top).
function beard(g, look, rx, ry, c) {
  const k = look.beard;
  if (k === 'moust' || k === 'goatee' || k === 'full') {
    // The moustache, under the nose's place, its ends drooping.
    inked(g, c, () => {
      g.moveTo(rx * 0.0, ry * 0.74);
      g.quadraticCurveTo(rx * 0.2, ry * 0.6, rx * 0.5, ry * 0.68);
      g.quadraticCurveTo(rx * 0.62, ry * 0.8, rx * 0.56, ry * 0.9);
      g.quadraticCurveTo(rx * 0.4, ry * 0.76, rx * 0.2, ry * 0.76);
      g.quadraticCurveTo(rx * 0.05, ry * 0.8, -rx * 0.08, ry * 0.9);
      g.quadraticCurveTo(-rx * 0.12, ry * 0.8, rx * 0.0, ry * 0.74);
      g.closePath();
    }, 0.9);
  }
  if (k === 'goatee') {
    inked(g, c, () => {
      g.moveTo(rx * 0.05, ry * 0.94);
      g.quadraticCurveTo(rx * 0.25, ry * 0.9, rx * 0.45, ry * 0.94);
      g.quadraticCurveTo(rx * 0.4, ry * 1.2, rx * 0.22, ry * 1.42);
      g.quadraticCurveTo(rx * 0.06, ry * 1.2, rx * 0.05, ry * 0.94);
      g.closePath();
    }, 1);
  } else if (k === 'full' || k === 'long') {
    const low = k === 'long' ? 2.1 : 1.3;
    inked(g, c, () => {
      g.moveTo(-rx * 0.72, ry * 0.15);
      g.quadraticCurveTo(-rx * 0.6, ry * 0.95, -rx * 0.1, ry * (low - 0.15));
      g.quadraticCurveTo(rx * 0.25, ry * low + 1, rx * 0.5, ry * (low - 0.25));
      g.quadraticCurveTo(rx * 0.95, ry * 0.95, rx * 0.92, ry * 0.5);
      // The mouth's gap.
      g.quadraticCurveTo(rx * 0.55, ry * 0.92, rx * 0.2, ry * 0.9);
      g.quadraticCurveTo(-rx * 0.25, ry * 0.75, -rx * 0.4, ry * 0.15);
      g.closePath();
    }, 1.2);
    g.strokeStyle = 'rgba(255,255,255,.18)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(-rx * 0.35, ry * 1.0);
    g.quadraticCurveTo(-rx * 0.1, ry * (low - 0.3), rx * 0.15, ry * (low - 0.1));
    g.moveTo(rx * 0.55, ry * 1.0);
    g.quadraticCurveTo(rx * 0.5, ry * (low - 0.5), rx * 0.35, ry * (low - 0.2));
    g.stroke();
    if (k === 'long') {
      // Its moustache too, long and white.
      inked(g, c, () => {
        g.moveTo(rx * 0.0, ry * 0.74);
        g.quadraticCurveTo(rx * 0.25, ry * 0.58, rx * 0.55, ry * 0.7);
        g.quadraticCurveTo(rx * 0.75, ry * 0.9, rx * 0.7, ry * 1.15);
        g.quadraticCurveTo(rx * 0.45, ry * 0.8, rx * 0.15, ry * 0.8);
        g.closePath();
      }, 0.9);
    }
  }
}

// Brows that show at rest (the shared face draws them only when it reacts): heavy, grey and bushy, or fine.
function restBrows(g, look, face, rx, ry, lk, hc) {
  if (!look.brow || (face && face !== 'calm')) return;
  const lx = (lk ?? 0) * rx * 0.1;
  for (const [i, [x, w]] of [[-rx * 0.06 + lx, 1], [rx * 0.46 + lx, 0.86]].entries()) {
    const y = ry * 0.42 - 3.7;
    g.save();
    g.translate(x, y);
    g.rotate(i === 0 ? 0.08 : -0.08);
    if (look.brow === 'thick') {
      g.fillStyle = INK;
      g.beginPath();
      g.moveTo(-2.3 * w, 0.5);
      g.quadraticCurveTo(0, -1.6, 2.3 * w, 0);
      g.quadraticCurveTo(0, 0.9, -2.3 * w, 0.5);
      g.fill();
    } else if (look.brow === 'grey') {
      inked(g, look.bc ?? '#e6e2d8', () => {
        g.moveTo(-2.6 * w, 0.8);
        g.quadraticCurveTo(-0.5, -1.8, 2.4 * w, -0.4);
        g.lineTo(2.9 * w, 0.6);
        g.quadraticCurveTo(0, -0.1, -2.6 * w, 0.8);
        g.closePath();
      }, 0.6);
    } else {
      g.strokeStyle = hc === HAIR ? INK : hc;
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(-1.8 * w, 1.2);
      g.quadraticCurveTo(0, 0.4, 1.8 * w, 1.0);
      g.stroke();
    }
    g.restore();
  }
}

// Hats and cloths on top: a conical kasa, a towel twisted round the brow, a kerchief tied under the chin; tufts on wild hair.
function hatOn(g, look, rx, ry, hc) {
  const k = look.hair;
  if (k === 'wild') {
    blob(g, hc, () => {
      for (const [a, r] of [[-2.9, 3.4], [-2.45, 3.8], [-2.0, 3.6], [-1.55, 3.9], [-1.1, 3.3], [-0.7, 2.6]]) {
        const x = Math.cos(a) * rx * 0.92;
        const y = Math.sin(a) * ry * 0.92;
        g.moveTo(x + r, y);
        g.arc(x, y, r, 0, TAU);
      }
    }, 0.8);
    g.strokeStyle = 'rgba(255,255,255,.14)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.arc(0, -ry * 0.55, rx * 0.6, -2.4, -1.3);
    g.stroke();
  } else if (k === 'hachi') {
    // A towel twisted round the brow, knotted at the front corner.
    const c = look.band ?? '#f2ece0';
    g.save();
    g.beginPath();
    headPath(g, rx + 0.6, ry + 0.6);
    g.clip();
    inked(g, c, () => {
      g.moveTo(-rx * 1.2, -ry * 0.1);
      g.quadraticCurveTo(0, -ry * 0.55, rx * 1.2, -ry * 0.3);
      g.lineTo(rx * 1.2, -ry * 0.05);
      g.quadraticCurveTo(0, -ry * 0.28, -rx * 1.2, ry * 0.18);
      g.closePath();
    }, 0.9);
    g.strokeStyle = 'rgba(0,0,0,.22)';
    g.lineWidth = 0.6;
    g.beginPath();
    for (let x = -rx; x < rx; x += 3) {
      g.moveTo(x, -ry * 0.3 + (x / rx) * -ry * 0.05 + 2);
      g.lineTo(x + 1.6, -ry * 0.3 + (x / rx) * -ry * 0.05 - 1.2);
    }
    g.stroke();
    g.restore();
    inked(g, c, () => {
      g.ellipse(rx * 0.85, -ry * 0.22, 2, 1.6, 0.3, 0, TAU);
    }, 0.9);
    inked(g, c, () => {
      g.moveTo(rx * 0.95, -ry * 0.3);
      g.lineTo(rx * 1.35, -ry * 0.62);
      g.lineTo(rx * 1.3, -ry * 0.32);
      g.closePath();
    }, 0.8);
  } else if (k === 'hood') {
    // A kerchief over the head and down the back, tied under the chin.
    const c = look.hood ?? '#3d5d86';
    const fill = look.hoodPat ? patOf(g, look.hoodPat, look.hoodPc ?? '#f2ece0', c) : c;
    inked(g, fill, () => {
      g.moveTo(rx * 1.05, -ry * 0.2);
      g.bezierCurveTo(rx * 1.05, -ry * 1.35, -rx * 1.4, -ry * 1.4, -rx * 1.25, ry * 0.4);
      g.quadraticCurveTo(-rx * 1.1, ry * 0.85, -rx * 0.7, ry * 0.75);
      g.quadraticCurveTo(-rx * 0.85, ry * 0.2, -rx * 0.45, -ry * 0.25);
      g.quadraticCurveTo(rx * 0.3, -ry * 0.6, rx * 1.05, -ry * 0.2);
      g.closePath();
    }, 1.3);
    shine(g, -rx * 0.2, -ry * 0.85, rx * 0.5, ry * 0.18);
    // The folded hem round the face, and a crease down the back.
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(255,255,255,.28)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(rx * 0.95, -ry * 0.24);
    g.quadraticCurveTo(rx * 0.25, -ry * 0.55, -rx * 0.42, -ry * 0.18);
    g.quadraticCurveTo(-rx * 0.78, ry * 0.2, -rx * 0.68, ry * 0.68);
    g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.28)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(-rx * 0.2, -ry * 1.05);
    g.quadraticCurveTo(-rx * 1.0, -ry * 0.6, -rx * 1.05, ry * 0.5);
    g.stroke();
    // Its ends under the chin.
    g.strokeStyle = INK;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(-rx * 0.7, ry * 0.7);
    g.quadraticCurveTo(-rx * 0.2, ry * 1.12, rx * 0.25, ry * 1.06);
    g.stroke();
    g.strokeStyle = c;
    g.lineWidth = 1.1;
    g.stroke();
    inked(g, c, () => {
      g.moveTo(rx * 0.2, ry * 1.0);
      g.lineTo(rx * 0.55, ry * 1.4);
      g.lineTo(rx * 0.1, ry * 1.3);
      g.closePath();
    }, 0.8);
  } else if (k === 'kasa') {
    // A wide conical hat of split bamboo, a cord under the chin.
    const c = look.hat ?? '#b89a5e';
    inked(g, c, () => {
      g.moveTo(-rx * 1.85, -ry * 0.38);
      g.quadraticCurveTo(-rx * 0.9, -ry * 1.1, rx * 0.05, -ry * 1.62);
      g.quadraticCurveTo(rx * 1.0, -ry * 1.1, rx * 1.95, -ry * 0.38);
      g.quadraticCurveTo(0, -ry * 0.62, -rx * 1.85, -ry * 0.38);
      g.closePath();
    }, 1.4);
    g.strokeStyle = 'rgba(70,46,18,.45)';
    g.lineWidth = 0.55;
    g.beginPath();
    for (let i = 1; i < 8; i++) {
      const u = i / 8;
      g.moveTo(rx * 0.05, -ry * 1.6);
      g.lineTo(lerp(-rx * 1.8, rx * 1.9, u), -ry * 0.4 - Math.sin(u * Math.PI) * ry * 0.12);
    }
    g.stroke();
    ell(g, 'rgba(255,240,200,.22)', rx * 0.55, -ry * 0.95, rx * 0.5, ry * 0.12, -0.45);
    ell(g, 'rgba(40,24,10,.35)', 0, -ry * 0.47, rx * 1.6, ry * 0.07);
  }
}

function flower(g, x, y, c) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU - 0.3;
    inked(g, c, () => g.arc(x + Math.cos(a) * 1.9, y + Math.sin(a) * 1.9, 1.5, 0, TAU), 0.6);
  }
  ell(g, '#f2d26a', x, y, 1.1, 1.1);
}

// A jacket (haori) over the robe: all of the torso but a strip down the front where the robe and its collar show. Inside the torso's clip.
function coatTop(g, look, T) {
  const [cl, cd] = look.coat;
  g.fillStyle = cl;
  g.beginPath();
  g.moveTo(-O.bot - 2, 3);
  g.lineTo(-O.top - 2, -T - 3);
  g.lineTo(O.top * 0.05, -T - 2);
  g.lineTo(O.bot * 0.35, 3);
  g.closePath();
  g.fill();
  ell(g, cd, -O.bot * 1.2, -T * 0.4, O.bot * 0.75, T * 0.9);
  // The lapel down the open front.
  g.lineCap = 'round';
  g.strokeStyle = look.coatTrim ?? cd;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(O.top * 0.15, -T - 1);
  g.lineTo(O.bot * 0.42, 2);
  g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.45)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(O.top * 0.15 - 0.9, -T - 1);
  g.lineTo(O.bot * 0.42 - 0.9, 2);
  g.stroke();
  if (look.crest) {
    // The house's crest on the back, a ring with a mark.
    ell(g, '#f2ece0', -O.bot * 0.42, -T * 0.72, 1.7, 1.7);
    ell(g, cl, -O.bot * 0.42, -T * 0.72, 1, 1);
    ell(g, '#f2ece0', -O.bot * 0.42, -T * 0.72, 0.45, 0.45);
  }
  // Its tie, two small cords at the chest.
  if (look.coatTie) {
    ell(g, look.coatTie, O.bot * 0.2, -T * 0.5, 1.1, 0.9);
    ell(g, look.coatTie, O.bot * 0.5, -T * 0.42, 0.9, 0.8);
  }
}

// The obi tied in a bow at the back; 'big' for the women's wide bow.
function obiBow(g, look) {
  const c = typeof look.bow === 'string' && look.bow !== 'big' ? look.bow : look.sash;
  const s = look.bow === 'big' ? 1.45 : 1;
  const x = -O.bot - 0.6;
  inked(g, c, () => {
    g.moveTo(x, -2.4);
    g.quadraticCurveTo(x - 6 * s, -7.5 * s, x - 6.5 * s, -2.6);
    g.quadraticCurveTo(x - 6 * s, 2.2 * s, x, -2.4);
    g.closePath();
  }, 1);
  g.strokeStyle = 'rgba(0,0,0,.3)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(x - 1.5, -2.4);
  g.lineTo(x - 5.2 * s, -2.5);
  g.stroke();
  inked(g, c, () => g.roundRect(x - 2.4, -4.4, 3, 4, 1), 0.9);
}

// Draws fn in the torso's frame: the hip at 0, up the spine is -y, the back is -x.
function torsoAt(g, P, r, fn) {
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  fn();
  g.restore();
}

// What's carried on the back, behind everything (the torso's frame). T 14 tall, the back at -O.bot.
function gearBack(g, look) {
  const T = O.torso;
  const B = -O.bot;
  for (const k of look.gear) {
    if (k === 'basket') {
      // A woven back basket, wider at the mouth, with what's in it.
      const got = look.got ?? 'leek';
      if (got === 'leek') {
        for (const [x, a] of [[-4, -0.3], [-7, -0.1], [-10, 0.2]]) {
          g.save();
          g.translate(B + x, -T - 4);
          g.rotate(a);
          inked(g, '#5e8a3a', () => g.ellipse(0, -5, 1.5, 6, 0, 0, TAU), 0.9);
          g.restore();
        }
      } else if (got === 'wood') for (const [x, y] of [[-3, -6], [-7, -7], [-10, -5.5]]) inked(g, '#8a6a44', () => g.roundRect(B + x - 1.6, -T + y - 4, 3.2, 9, 1), 0.9);
      else if (got === 'cloth') for (const [x, y, c] of [[-3.5, -4.5, '#f2ece0'], [-8, -5.5, '#3d5d86'], [-10.5, -3.8, '#e6dfcc'], [-6, -7, '#c4442e']]) inked(g, c, () => g.ellipse(B + x, -T + y, 3.4, 2, -0.2, 0, TAU), 0.8);
      else if (got === 'fish') for (const x of [-4, -8.5]) inked(g, '#9aa8b4', () => g.ellipse(B + x, -T - 6, 2, 4.5, 0.2, 0, TAU), 0.9);
      else if (got === 'fruit') for (const [x, y] of [[-3.5, -4.5], [-7.5, -5.5], [-10.5, -4.2], [-5.5, -7.5]]) inked(g, '#e08a3a', () => g.arc(B + x, -T + y, 2.3, 0, TAU), 0.9);
      inked(g, '#b48c52', () => {
        g.moveTo(B + 1, -T - 3);
        g.lineTo(B - 12.5, -T - 4.5);
        g.lineTo(B - 10, 4);
        g.lineTo(B + 0.5, 3);
        g.closePath();
      }, 1.4);
      g.save();
      g.beginPath();
      g.moveTo(B + 1, -T - 3);
      g.lineTo(B - 12.5, -T - 4.5);
      g.lineTo(B - 10, 4);
      g.lineTo(B + 0.5, 3);
      g.closePath();
      g.clip();
      g.strokeStyle = 'rgba(80,50,20,.5)';
      g.lineWidth = 0.6;
      g.beginPath();
      for (let y = -T - 2; y < 4; y += 2.4) {
        g.moveTo(B - 13, y - 1);
        g.lineTo(B + 1, y);
      }
      for (let x = -12; x < 1; x += 2.6) {
        g.moveTo(B + x, -T - 5);
        g.lineTo(B + x * 0.82, 5);
      }
      g.stroke();
      ell(g, 'rgba(40,24,10,.25)', B - 3, -T * 0.4, 3, T);
      g.restore();
      for (const [c, w] of [[INK, 3.4], ['#8a6234', 2]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(B + 1, -T - 3);
        g.lineTo(B - 12.5, -T - 4.5);
        g.stroke();
      }
    } else if (k === 'net') {
      // A fishing net bundled over the back, its corks along the edge.
      const path = () => {
        g.moveTo(-1, -T - 1.5);
        g.bezierCurveTo(B - 6, -T - 3, B - 9, -T * 0.4, B - 7, 1);
        g.quadraticCurveTo(B - 4, 6, B - 1, 2);
        g.quadraticCurveTo(B - 3, -T * 0.5, -1, -T - 1.5);
        g.closePath();
      };
      inked(g, '#7a7a5e', path, 1.3);
      g.save();
      g.beginPath();
      path();
      g.clip();
      g.strokeStyle = 'rgba(30,30,20,.55)';
      g.lineWidth = 0.5;
      g.beginPath();
      for (let d = -30; d < 20; d += 2.4) {
        g.moveTo(B - 12, d);
        g.lineTo(B + 6, d + 12);
        g.moveTo(B - 12, d + 12);
        g.lineTo(B + 6, d);
      }
      g.stroke();
      ell(g, 'rgba(255,250,220,.18)', B - 3, -T * 0.7, 2, 4, 0.3);
      g.restore();
      for (const [x, y] of [[B - 7.6, -T * 0.55], [B - 8, -T * 0.15], [B - 6.5, 1.5]]) inked(g, '#e8d8a8', () => g.ellipse(x, y, 1.5, 2.1, 0.2, 0, TAU), 0.8);
    } else if (k === 'bundle') {
      // A cloth bundle (furoshiki) on the back, its ears knotted at the top.
      const c = look.bundleC ?? '#3d5d86';
      const fill = patOf(g, 'dots', '#f2ece0', c);
      inked(g, fill, () => g.ellipse(B - 4.5, -T * 0.58, 6.5, 7.2, 0.15, 0, TAU), 1.3);
      ell(g, 'rgba(0,0,0,.25)', B - 6.5, -T * 0.45, 3.5, 5.5);
      for (const a of [-0.5, 0.4]) inked(g, c, () => g.ellipse(B - 3 + a * 4, -T - 1.5, 1.5, 2.4, a, 0, TAU), 0.8);
    } else if (k === 'wood') {
      // Firewood tied in a bundle on the back.
      for (const [x, a] of [[-3, 0.12], [-6, 0.02], [-9, -0.08], [-4.5, -0.05]]) {
        g.save();
        g.translate(B + x, -T * 0.4);
        g.rotate(a);
        inked(g, '#7a5a38', () => g.roundRect(-1.6, -12, 3.2, 21, 1.2), 1);
        inked(g, '#d8b88a', () => g.ellipse(0, -12, 1.6, 0.9, 0, 0, TAU), 0.6);
        g.restore();
      }
      for (const y of [-T * 0.75, -T * 0.05]) {
        g.strokeStyle = '#c8b078';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(B + 0.5, y);
        g.lineTo(B - 11, y - 0.6);
        g.stroke();
      }
    } else if (k === 'scroll') {
      g.lineCap = 'round';
      for (const [c, w] of [[INK, 4.6], ['#6a4a30', 3.2]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(B - 3, 3);
        g.lineTo(B + 4, -T - 8);
        g.stroke();
      }
      inked(g, GOLD, () => g.arc(B + 4, -T - 8, 1.7, 0, TAU), 0.7);
    } else if (k === 'satchel') {
      // A leather bag at the back hip (its strap is in front).
      const c = look.bagC ?? '#7a5234';
      inked(g, c, () => g.roundRect(B - 5.5, -6, 8, 8, 2), 1.2);
      inked(g, c, () => {
        g.moveTo(B - 5.5, -6);
        g.lineTo(B + 2.5, -6);
        g.lineTo(B + 2.5, -2);
        g.quadraticCurveTo(B - 1.5, 0, B - 5.5, -2);
        g.closePath();
      }, 1);
      inked(g, GOLD, () => g.roundRect(B - 2.4, -1.6, 1.8, 1.6, 0.4), 0.6);
      ell(g, 'rgba(0,0,0,.25)', B - 3, 0.5, 3, 1.2);
    } else if (k === 'katana') {
      // A sword through the sash at the far hip: the handle out front, the scabbard behind.
      g.save();
      g.rotate(-0.28);
      inked(g, '#1e1a18', () => g.roundRect(B - 18, -4.8, 26, 2.6, 1.2), 1);
      inked(g, '#3a3430', () => g.roundRect(O.bot + 2, -5.2, 9, 3.2, 1), 1);
      g.strokeStyle = 'rgba(230,220,200,.5)';
      g.lineWidth = 0.5;
      g.beginPath();
      for (let x = O.bot + 3; x < O.bot + 11; x += 1.6) {
        g.moveTo(x, -5);
        g.lineTo(x + 1, -2.2);
      }
      g.stroke();
      inked(g, GOLD, () => g.ellipse(O.bot + 1.6, -3.6, 0.9, 2.4, 0, 0, TAU), 0.6);
      g.restore();
    }
  }
}

// What's worn over the front of the torso: straps, ties, beads, a towel, things in the sash.
function gearFront(g, look) {
  const T = O.torso;
  const B = -O.bot;
  for (const k of look.gear) {
    if (k === 'basket' || k === 'satchel' || k === 'net') {
      // The strap over the near shoulder.
      const c = k === 'basket' ? '#8a6234' : k === 'net' ? '#a89870' : look.bagC ?? '#5a3a22';
      g.lineCap = 'round';
      for (const [cc, w] of [[INK, 2.6], [c, 1.4]]) {
        g.strokeStyle = cc;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(O.top * 0.5, -T - 0.5);
        g.quadraticCurveTo(O.bot * 0.75, -T * 0.55, k === 'satchel' ? B + 1 : O.bot * 0.2, k === 'satchel' ? -3 : -T * 0.15);
        g.stroke();
      }
    } else if (k === 'bundle') {
      inked(g, look.bundleC ?? '#3d5d86', () => g.ellipse(O.top * 0.7, -T * 0.6, 1.7, 1.4, 0, 0, TAU), 0.8);
      for (const a of [0.6, 2]) {
        g.strokeStyle = look.bundleC ?? '#3d5d86';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(O.top * 0.7, -T * 0.6);
        g.lineTo(O.top * 0.7 + Math.cos(a) * 3, -T * 0.6 + Math.sin(a) * 3);
        g.stroke();
      }
    } else if (k === 'beads') {
      // Prayer beads round the neck, a tassel.
      for (let i = 0; i <= 7; i++) {
        const u = i / 7;
        const x = lerp(O.top * 0.1, O.bot * 0.65, u);
        const y = lerp(-T + 0.2, -T * 0.3, u) + Math.sin(u * Math.PI) * 1.2;
        inked(g, i === 7 ? GOLD : '#6a3e22', () => g.arc(x, y, i === 7 ? 1.2 : 0.95, 0, TAU), 0.5);
      }
      g.strokeStyle = '#c4442e';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(O.bot * 0.65, -T * 0.3);
      g.lineTo(O.bot * 0.7, -T * 0.1);
      g.stroke();
    } else if (k === 'towel') {
      // A towel over the near shoulder.
      inked(g, look.towelC ?? '#f2ece0', () => {
        g.moveTo(-O.top - 0.5, -T * 0.55);
        g.quadraticCurveTo(-O.top * 0.4, -T - 2.5, O.top * 0.7, -T - 0.8);
        g.lineTo(O.top * 0.95, -T * 0.55);
        g.lineTo(O.top * 0.1, -T * 0.6);
        g.quadraticCurveTo(-O.top * 0.3, -T * 0.9, -O.top + 1.5, -T * 0.5);
        g.closePath();
      }, 1);
      g.strokeStyle = 'rgba(60,90,140,.6)';
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(O.top * 0.15, -T * 0.65);
      g.lineTo(O.top * 0.85, -T * 0.62);
      g.stroke();
    } else if (k === 'pouch') {
      const c = look.pouchC ?? '#7a3328';
      inked(g, c, () => {
        g.moveTo(O.bot * 0.35, -1.5);
        g.quadraticCurveTo(O.bot * 1.0, -1.8, O.bot * 0.95, 2);
        g.quadraticCurveTo(O.bot * 0.65, 4.2, O.bot * 0.3, 2);
        g.quadraticCurveTo(O.bot * 0.2, -0.8, O.bot * 0.35, -1.5);
        g.closePath();
      }, 0.9);
      g.strokeStyle = GOLD;
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(O.bot * 0.32, -0.6);
      g.lineTo(O.bot * 0.95, -0.6);
      g.stroke();
    } else if (k === 'gourd') {
      inked(g, '#c08a4a', () => {
        g.ellipse(B + 1.5, 3.5, 2.5, 2.9, 0, 0, TAU);
        g.moveTo(B + 3.3, 0);
        g.ellipse(B + 1.5, 0, 1.8, 1.9, 0, 0, TAU);
      }, 0.9);
      ell(g, 'rgba(255,240,200,.3)', B + 2.3, 2.6, 0.8, 1.3);
      inked(g, '#c4442e', () => g.roundRect(B, -1.6, 3, 1, 0.3), 0.5);
    } else if (k === 'pipe') {
      // A long pipe tucked in the sash.
      g.lineCap = 'round';
      for (const [c, w] of [[INK, 1.9], ['#4a3020', 1]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(B - 3, -9);
        g.lineTo(O.bot * 0.4, 0.5);
        g.stroke();
      }
      inked(g, '#c9a25e', () => g.roundRect(B - 4.4, -10.4, 2.4, 2, 0.5), 0.6);
    } else if (k === 'fan') {
      inked(g, '#e8d8a8', () => g.roundRect(O.bot * 0.3, -7.8, 1.8, 7, 0.6), 0.7);
      g.fillStyle = '#c4442e';
      g.fillRect(O.bot * 0.3 + 0.3, -7.4, 1.2, 1.2);
    } else if (k === 'charm') {
      inked(g, '#c4442e', () => g.roundRect(O.bot * 0.15, 0, 2.6, 3.8, 0.6), 0.6);
      g.fillStyle = GOLD;
      g.fillRect(O.bot * 0.15 + 0.6, 0.9, 1.4, 0.6);
    } else if (k === 'keys') {
      g.strokeStyle = '#8a7a5a';
      g.lineWidth = 0.7;
      g.beginPath();
      g.arc(O.bot * 0.85, 1, 1.4, 0, TAU);
      g.stroke();
      inked(g, '#a89870', () => {
        g.rect(O.bot * 0.85 - 0.4, 2.2, 0.8, 3);
        g.rect(O.bot * 0.85 + 0.8, 1.8, 0.8, 2.6);
      }, 0.4);
    } else if (k === 'bell') {
      inked(g, GOLD, () => g.arc(O.bot * 0.5, 0.6, 1.5, 0, TAU), 0.6);
      g.fillStyle = INK;
      g.fillRect(O.bot * 0.5 - 0.7, 1, 1.4, 0.4);
    }
  }
}

function folkHead(look) {
  const hc = look.hc ?? HAIR;
  return (g, face, blink, lk) => {
    const rx = O.headRx;
    const ry = O.headRy;
    backHair(g, look, rx, ry, hc);
    g.beginPath();
    headPath(g, rx, ry);
    g.fillStyle = look.skin ?? SKIN;
    g.fill();
    g.save();
    g.clip();
    ell(g, 'rgba(160,100,60,.2)', -rx * 1.0, ry * 0.25, rx * 0.55, ry * 1.1);
    ell(g, 'rgba(160,100,60,.16)', 0, ry * 1.05, rx * 0.9, ry * 0.3);
    ell(g, 'rgba(255,240,220,.3)', rx * 0.35, -ry * 0.3, rx * 0.35, ry * 0.25);
    marksIn(g, look, rx, ry, lk, hc);
    hairIn(g, look.hair, rx, ry, hc);
    g.restore();
    g.beginPath();
    headPath(g, rx, ry);
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.stroke();
    if (look.beard) beard(g, look, rx, ry, look.bc ?? hc);
    drawFace(g, face, blink, lk);
    restBrows(g, look, face, rx, ry, lk, hc);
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
    hairOut(g, look.hair, rx, ry, hc);
    hatOn(g, look, rx, ry, hc);
    if (look.gear?.includes('flower')) flower(g, -rx * 0.62, -ry * 0.72, look.flowerC ?? '#e8a0a8');
  };
}

// The robe below the waist: from the hips to a hem across both legs (knee, or mid shin when it's long).
function skirt(g, r, look) {
  const u = look.long ? 0.55 : 0.12;
  // short: a working man's robe tucked up to mid thigh, his leggings showing.
  const hem = look.short ? r.legs.map((L, i) => [lerp(r.hips[i][0], L.j[0], 0.7), lerp(r.hips[i][1], L.j[1], 0.7) + 1]) : r.legs.map((L) => [lerp(L.j[0], L.e[0], u), lerp(L.j[1], L.e[1], u) + 1]);
  const [a, b] = hem[0][0] > hem[1][0] ? [hem[0], hem[1]] : [hem[1], hem[0]];
  const hl = add2(r.hip, r.R(-O.bot - 0.3, -1));
  const hr = add2(r.hip, r.R(O.bot + 0.3, -1));
  const skirtPath = () => {
    g.moveTo(hl[0], hl[1]);
    g.lineTo(hr[0], hr[1]);
    g.quadraticCurveTo(a[0] + 2.5, lerp(hr[1], a[1], 0.6), a[0] + 3, a[1]);
    g.lineTo(b[0] - 3, b[1]);
    g.quadraticCurveTo(b[0] - 2.5, lerp(hl[1], b[1], 0.6), hl[0], hl[1]);
    g.closePath();
  };
  inked(g, look.robe[1], skirtPath, 1.5);
  if (look.pat) {
    g.save();
    g.beginPath();
    skirtPath();
    g.clip();
    g.globalAlpha = 0.7;
    g.fillStyle = patOf(g, look.pat, look.pc);
    g.fillRect(-20, hl[1] - 4, 40, 30);
    g.restore();
  }
  if (look.apron && look.apronL) {
    inked(g, look.apron, () => {
      const p = add2(r.hip, r.R(-0.5, -1));
      const q = add2(r.hip, r.R(O.bot + 0.4, -1));
      g.moveTo(p[0], p[1]);
      g.lineTo(q[0], q[1]);
      g.lineTo(a[0] + 2.4, a[1] - 1);
      g.lineTo(a[0] - 4.5, a[1] - 0.6);
      g.closePath();
    }, 1.1);
  }
  if (look.coat) {
    // The jacket's hem, open down the front.
    const [cl, cd] = look.coat;
    g.save();
    g.translate(r.hip[0], r.hip[1]);
    g.rotate(Math.atan2(r.R(1, 0)[1], r.R(1, 0)[0]));
    const len = look.coatLen ?? 8;
    inked(g, cl, () => {
      g.moveTo(-O.bot - 0.6, -1.5);
      g.lineTo(O.bot * 0.35 + 0.6, -1.5);
      g.lineTo(O.bot * 0.5 + 1, len);
      g.quadraticCurveTo(-O.bot * 0.4, len + 1.2, -O.bot - 1.8, len - 0.4);
      g.closePath();
    }, 1.3);
    ell(g, cd, -O.bot * 0.8, len * 0.5, 2.6, len * 0.55);
    g.restore();
  }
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
  if (look.pat) {
    g.fillStyle = patOf(g, look.pat, look.pc);
    g.fillRect(-12, -T - 4, 24, T + 8);
    g.globalAlpha = 0.62;
  }
  ell(g, dark, -O.bot * 1.2, -T * 0.4, O.bot * 0.8, T * 0.9);
  g.globalAlpha = 1;
  ell(g, 'rgba(255,255,255,.14)', O.top * 0.5, -T * 0.75, 2.2, 3.2, 0.3);
  if (look.coat) coatTop(g, look, T);
  if (look.apron) {
    g.fillStyle = look.apron;
    g.fillRect(-O.bot * 0.2, -T * 0.55, O.bot * 1.4, T * 0.6);
    if (look.apronL) {
      // Its neck string.
      g.strokeStyle = look.apron;
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(O.top * 0.1, -T - 1);
      g.lineTo(O.bot * 0.2, -T * 0.55);
      g.stroke();
    }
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
  if (look.obiCord) {
    g.strokeStyle = look.obiCord;
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(-O.bot - 0.2, -2.4);
    g.lineTo(O.bot + 0.2, -2.4);
    g.stroke();
  }
  if (look.tasuki) {
    // The cord that ties the sleeves back, over the near shoulder and down to the back of the sash.
    g.lineCap = 'round';
    for (const [c, w] of [[INK, 2.3], [look.tasuki, 1.2]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(O.top * 0.75, -T + 0.6);
      g.quadraticCurveTo(-O.bot * 0.1, -T * 0.55, -O.bot + 0.2, -3.6);
      g.stroke();
    }
  }
  if (look.bow) obiBow(g, look);
  g.restore();
}

// One costume per kind (its look and what it holds), made once.
const costumes = new Map();
function costumeOf(k, look, item, fr, pose) {
  const key = `${k}|${fr}|${pose}`;
  let C = costumes.get(key);
  if (C) return C;
  const holds = pose !== 'cower';
  const ik = look.item ?? k;
  // Sleeves: the jacket's when there is one, patterned with the robe when it's not; tied back (tasuki) they stop above the elbow.
  const sleeve = (g, i) => (look.coat ? look.coat[i] : look.pat ? patOf(g, look.pat, look.pc, look.robe[i]) : look.robe[i]);
  C = {
    id: 'fk',
    back: (g, P, r) => {
      if (look.gear) torsoAt(g, P, r, () => gearBack(g, look));
      limb(g, O.limbW, [r.fS, r.farArm.j, r.farArm.e], false);
      tube(g, r.fS, r.farArm.j, look.tasuki ? O.upper * 0.7 : O.upper, sleeve(g, 1), 2.4);
      if (!look.tasuki) tube(g, r.farArm.j, r.farArm.e, O.fore * 0.55, sleeve(g, 1), 2.8);
      hand(g, r.farArm.e, O.handR * 0.94, 'fist', angOf(r.farArm.j, r.farArm.e), false);
      for (const i of [1, 0]) {
        const L = r.legs[i];
        limb(g, O.limbW, [r.hips[i], L.j, L.e], i === 0);
        // Close-fitting leggings (momohiki) under a short robe.
        if (look.legs) {
          tube(g, r.hips[i], L.j, O.thigh, look.legs, 0.9);
          tube(g, L.j, L.e, O.shin * 0.8, look.legs, 0.5);
        }
        // Leg wraps from below the knee to the ankle.
        if (look.wrap) tube(g, [lerp(L.j[0], L.e[0], 0.18), lerp(L.j[1], L.e[1], 0.18)], L.e, O.shin * 0.62, look.wrap, 0.5);
        shoe(g, L.e, P.feet[i].ang || 0, i === 0);
      }
      skirt(g, r, look);
      folkTorso(g, P, r, look);
      if (look.gear) torsoAt(g, P, r, () => gearFront(g, look));
    },
    front: (g, r) => {
      limb(g, O.limbW, [r.nS, r.nearArm.j, r.nearArm.e], true);
      tube(g, r.nS, r.nearArm.j, look.tasuki ? O.upper * 0.7 : O.upper, sleeve(g, 0), 2.4);
      if (!look.tasuki) tube(g, r.nearArm.j, r.nearArm.e, O.fore * 0.55, sleeve(g, 0), 2.8);
      if (holds) item(g, ik, fr);
      hand(g, r.nearArm.e, O.handR, ik === 'kid' ? 'open' : 'fist', angOf(r.nearArm.j, r.nearArm.e), true);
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
    reach = opt.hands ?? HANDS[look.item ?? k]?.(up) ?? null;
  }
  if (opt.pose) o.pose = opt.pose;
  if (opt.aim != null) o.aim = opt.aim;
  if (opt.face || opt.lean != null) {
    o.pose ??= o.walkD != null ? walkPose(o.walkD) : stand();
    if (opt.face) o.pose.face = opt.face;
    if (opt.lean != null) o.pose.lean = opt.lean;
  } else if (pose !== 'cower' && !opt.pose && (look.face || look.lean || look.tilt)) {
    // Their own manner (Lantern Row's cast): a resting face, a stoop or a straight back, the head cocked.
    o.pose = { ...(o.pose ?? (o.walkD != null ? walkPose(o.walkD) : stand())) };
    if (look.face) o.pose.face = look.face;
    o.pose.lean = (o.pose.lean ?? 0) + (look.lean ?? 0);
    o.pose.tilt = (o.pose.tilt ?? 0) + (look.tilt ?? 0);
  }
  g.save();
  if (look.small) g.scale(0.72, 0.72);
  if (look.h || look.w) g.scale(look.w ?? 1, look.h ?? 1);
  if (pose === 'sit') g.translate(0, -6);
  sniperBody(g, o, 0, 0, false, { color: look.sash, warm: false, cape: 'none' }, reach, opt.gun ?? null, opt.draw ?? null, costumeOf(k, look, item, fr, pose));
  g.restore();
}
