// Vesper, the Moth Queen (Dec 14): how she looks. The event boss of the Rose Window (vesper.js, rosewindow.js).
// Redrawn (Dec 14, "it looks so bad"): she's one of the cast now, not a paper cut-out. The same chibi body the heroes have (sniper.js `O`:
// the big round head, the short body), drawn in hero units and stamped at K times a hero, so she stands a little under twice their
// height; the same thick ink edge round every part (the heroes' outline, sniper.js `outlineCanvas`, done here for her own sprites).
// Elegant and eerie, the approved look: a long umber gown with a gold hem and cream lace, a fur ruff like a moth's, silver hair under a
// sheer cream veil, gold eyes, feathered antennae through a gold circlet, a coral brooch, and wide moth wings: cream fading to tan, a
// brown band, a dark margin dotted cream, gold eye spots, long trailing tails on the hindwings. Her light is cream and gold (CLAUDE.md:
// no purple, no coloured glows). Painted once into sprites (heroes.js `sprite`), stamped each frame; only the wing beat is a transform.
import { sprite, stamp } from './heroes.js';
import { glow, clamp01, TAU } from './paint.js';
import { headPath, O } from './sniper.js';
import { CANDLE, DROP } from './vesper.js';

// How many heroes tall she's drawn. Her box in the rules stays twice a hero (vesper.js); the art is a touch smaller so the wings fit.
export const K = 1.75;
const LIGHT = '243,223,162';
const INK = '#0b0a0a';
const GOWN = ['#6a5248', '#433330', '#271e1e'];
const GOWN_FOLD = 'rgba(20,14,14,.55)';
const GOWN_SHEEN = 'rgba(214,170,120,.28)';
const TRIM = ['#fbe6a6', '#e0b35e', '#94662a'];
const LACE = '#f6ecd6';
const FUR = ['#fffbf1', '#efe1c4', '#c8b088'];
const SKIN = ['#fcf3ea', '#eedcca', '#c2a492'];
const HAIR = ['#f6f1e6', '#d8cdbb', '#9f907c'];
const VEIL = 'rgba(250,242,222,.5)';
const EYE = ['#fff6c8', '#f3cf6a', '#b9832a'];
const CORAL = ['#ffb08a', '#e8735a', '#9c3f30'];
const WING = ['#fbf3de', '#efdfba', '#d6b886', '#b48d5a'];
const BAND = '#8c6440';
const MARGIN = '#4d3626';
const FEATHER = ['#f0d79a', '#b88a4c', '#6e4c2a'];

const ell = (g, fill, x, y, rx, ry, a = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), a, 0, TAU);
  g.fill();
};
const lin = (g, x0, y0, x1, y1, cols) => {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  cols.forEach((c, i) => f.addColorStop(i / (cols.length - 1), c));
  return f;
};
const rad = (g, x, y, r, cols, fx = x, fy = y) => {
  const f = g.createRadialGradient(fx, fy, 0, x, y, r);
  cols.forEach((c, i) => f.addColorStop(i / (cols.length - 1), c));
  return f;
};
function inked(g, fill, path, w = 1.1) {
  g.beginPath();
  path();
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (w) {
    g.strokeStyle = INK;
    g.lineWidth = w;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.stroke();
  }
}

// The heroes' thick ink edge (sniper.js outlineCanvas): the picture's shape in ink, laid under it eight ways.
let scratch = null;
function inkEdge(c, w) {
  scratch ??= document.createElement('canvas');
  if (scratch.width !== c.width || scratch.height !== c.height) {
    scratch.width = c.width;
    scratch.height = c.height;
  }
  const s = scratch.getContext('2d');
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.globalCompositeOperation = 'source-over';
  s.clearRect(0, 0, c.width, c.height);
  s.drawImage(c, 0, 0);
  s.globalCompositeOperation = 'source-in';
  s.fillStyle = INK;
  s.fillRect(0, 0, c.width, c.height);
  const g = c.getContext('2d');
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'destination-over';
  for (let i = 0; i < 8; i++) g.drawImage(scratch, Math.cos((i * TAU) / 8) * w, Math.sin((i * TAU) / 8) * w);
  g.restore();
}
// A sprite in hero units, drawn K times a hero and inked round. `box` is in screen units around her own origin.
const inkSprite = (key, box, paint) =>
  sprite(key, box, (g) => {
    g.save();
    g.scale(K, K);
    paint(g);
    g.restore();
    inkEdge(g.canvas, Math.max(1.2, 1.25 * g.getTransform().a));
  });

// ---------- Wings ----------
// The right wing from her shoulder (0, 0), hero units: a long forewing up and out, a round hindwing with a tail that trails down and
// curls. Mirrored for the left.
function forePath(g) {
  g.moveTo(0, 0);
  g.bezierCurveTo(10, -16, 30, -34, 50, -40);
  g.bezierCurveTo(57, -42, 60, -37, 57, -31);
  g.bezierCurveTo(54, -20, 50, -10, 44, -3);
  g.bezierCurveTo(32, 2, 16, 4, 2, 5);
  g.closePath();
}
function hindPath(g) {
  g.moveTo(1, 3);
  g.bezierCurveTo(14, 4, 34, 6, 40, 16);
  g.bezierCurveTo(44, 24, 38, 31, 31, 34);
  // The tail: down, out, a curl at its end.
  g.bezierCurveTo(30, 42, 33, 52, 38, 60);
  g.bezierCurveTo(41, 65, 36, 69, 32, 65);
  g.bezierCurveTo(26, 56, 22, 44, 18, 34);
  g.bezierCurveTo(10, 28, 4, 18, 1, 9);
  g.closePath();
}
function eyeSpot(g, x, y, r) {
  ell(g, INK, x, y, r, r * 0.92);
  ell(g, rad(g, x - r * 0.2, y - r * 0.2, r * 0.8, [TRIM[0], TRIM[1], TRIM[2]]), x, y, r * 0.78, r * 0.72);
  ell(g, '#2a1c14', x + r * 0.08, y + r * 0.04, r * 0.42, r * 0.4);
  ell(g, 'rgba(255,250,236,.95)', x - r * 0.12, y - r * 0.14, r * 0.14, r * 0.14);
  // A pale crescent round its top: the "eye" reads from far away.
  g.strokeStyle = 'rgba(255,248,226,.8)';
  g.lineWidth = r * 0.16;
  g.beginPath();
  g.arc(x, y, r * 1.12, Math.PI * 1.1, Math.PI * 1.85);
  g.stroke();
}
function paintWingPart(g, path, spots, tail) {
  g.save();
  g.beginPath();
  path(g);
  g.fillStyle = rad(g, 4, 0, tail ? 62 : 60, WING, 0, 0);
  g.fill();
  g.clip();
  // The brown band across the middle, and the dark margin dotted with cream.
  g.strokeStyle = BAND;
  g.globalAlpha = 0.55;
  g.lineWidth = 4;
  g.beginPath();
  if (tail) g.ellipse(4, 6, 33, 28, 0.35, -0.5, 1.2);
  else g.ellipse(0, 2, 40, 36, -0.62, -1.25, 0.45);
  g.stroke();
  g.globalAlpha = 1;
  g.strokeStyle = MARGIN;
  g.lineWidth = 7;
  g.beginPath();
  path(g);
  g.stroke();
  g.fillStyle = 'rgba(250,240,214,.95)';
  const dots = tail ? [[38, 15], [39, 23], [34, 31], [32, 44], [35, 56]] : [[48, -37], [54, -34], [55, -26], [52, -17], [48, -9], [42, -3]];
  for (const [x, y] of dots) ell(g, 'rgba(250,240,214,.95)', x, y, 1.3, 1.3);
  // Veins from the root.
  g.strokeStyle = 'rgba(120,86,52,.5)';
  g.lineWidth = 0.6;
  const vs = tail ? [[36, 14], [34, 26], [26, 34], [34, 58]] : [[52, -36], [52, -24], [46, -10], [34, 0]];
  for (const [x, y] of vs) {
    g.beginPath();
    g.moveTo(1, 2);
    g.quadraticCurveTo(x * 0.5, y * 0.35, x, y);
    g.stroke();
  }
  // Soft fur at the root, lit.
  ell(g, 'rgba(255,248,232,.55)', 4, 2, 10, 7);
  for (const [x, y, r] of spots) eyeSpot(g, x, y, r);
  g.restore();
  // The ink line round each part (the sprite's own outline goes round the whole wing).
  g.beginPath();
  path(g);
  g.strokeStyle = INK;
  g.lineWidth = 1;
  g.lineJoin = 'round';
  g.stroke();
}
const wing = () =>
  inkSprite('vq2-wing', [-8, -84, 120, 220], (g) => {
    paintWingPart(g, hindPath, [[24, 18, 5]], true);
    paintWingPart(g, forePath, [[32, -19, 7.5]], false);
  });

// ---------- Body ----------
// Her head, the heroes' head (sniper.js headPath, O.headRx by O.headRy), centred at (0, 0), facing right (+x).
function head(g, pose) {
  const rx = O.headRx;
  const ry = O.headRy;
  // Silver hair falling behind her to the shoulders, then the veil over it to her back.
  inked(g, lin(g, -rx, -ry, -rx * 0.2, ry * 1.8, HAIR), () => {
    g.moveTo(-rx * 0.2, -ry * 1.02);
    g.bezierCurveTo(-rx * 1.2, -ry * 1.0, -rx * 1.34, ry * 0.4, -rx * 1.22, ry * 1.5);
    g.bezierCurveTo(-rx * 1.0, ry * 1.85, -rx * 0.5, ry * 1.7, -rx * 0.1, ry * 1.3);
    g.lineTo(rx * 0.4, ry * 0.4);
    g.closePath();
  }, 1.2);
  inked(g, VEIL, () => {
    g.moveTo(-rx * 0.1, -ry * 1.16);
    g.bezierCurveTo(-rx * 1.5, -ry * 1.1, -rx * 1.7, ry * 0.9, -rx * 1.6, ry * 2.3);
    g.bezierCurveTo(-rx * 1.1, ry * 2.6, -rx * 0.6, ry * 2.4, -rx * 0.3, ry * 2.1);
    g.bezierCurveTo(-rx * 0.6, ry * 1.2, -rx * 0.4, 0, rx * 0.2, -ry * 0.9);
    g.closePath();
  }, 0.8);
  // The face.
  g.beginPath();
  headPath(g, rx, ry);
  g.fillStyle = rad(g, rx * 0.1, 0, rx * 1.35, SKIN, rx * 0.3, -ry * 0.1);
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(226,140,130,.2)', rx * 0.68, ry * 0.64, rx * 0.2, ry * 0.12);
  ell(g, 'rgba(90,60,60,.14)', -rx * 0.1, ry * 0.98, rx * 0.9, ry * 0.28);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // Eyes where the heroes' are, but gold almonds, lidded, with a slit: eerie, still one of the cast. Down, they're half shut.
  const shut = pose === 'ground' ? 0.45 : 1;
  for (const [x, y, w] of [[-rx * 0.06, ry * 0.4, 1], [rx * 0.46, ry * 0.4, 0.86]]) {
    const ew = 2.1 * w;
    const eh = 2.5 * shut;
    inked(g, rad(g, x, y, ew * 1.2, EYE, x - 0.4, y - 0.8), () => {
      g.moveTo(x - ew, y);
      g.quadraticCurveTo(x, y - eh * 1.25, x + ew, y - 0.3);
      g.quadraticCurveTo(x, y + eh, x - ew, y);
      g.closePath();
    }, 0.9);
    ell(g, INK, x + 0.2 * w, y - 0.2, 0.55 * w, 1.5 * shut);
    // The lid's dark line and a lash at the outer corner.
    g.strokeStyle = INK;
    g.lineWidth = 1.1;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - ew - 0.2, y + 0.1);
    g.quadraticCurveTo(x, y - eh * 1.3, x + ew + 0.4, y - 0.6);
    g.lineTo(x + ew + 1.4, y - 1.6);
    g.stroke();
  }
  // A small closed mouth.
  g.strokeStyle = 'rgba(90,40,40,.85)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(rx * 0.12, ry * 0.76);
  g.quadraticCurveTo(rx * 0.22, ry * 0.8, rx * 0.32, ry * 0.75);
  g.stroke();
  // The hair over her crown: parted, sweeping back, a fringe across the brow.
  inked(g, lin(g, rx * 0.5, -ry * 1.2, -rx * 0.8, ry * 0.5, HAIR), () => {
    g.moveTo(rx * 0.98, -ry * 0.05);
    g.bezierCurveTo(rx * 1.0, -ry * 0.9, rx * 0.4, -ry * 1.12, -rx * 0.2, -ry * 1.08);
    g.bezierCurveTo(-rx * 0.8, -ry * 1.0, -rx * 1.08, -ry * 0.5, -rx * 1.04, ry * 0.2);
    g.lineTo(-rx * 0.7, ry * 0.1);
    g.quadraticCurveTo(-rx * 0.5, -ry * 0.25, -rx * 0.2, -ry * 0.1);
    g.quadraticCurveTo(rx * 0.05, -ry * 0.35, rx * 0.25, -ry * 0.05);
    g.quadraticCurveTo(rx * 0.5, -ry * 0.3, rx * 0.72, -ry * 0.02);
    g.quadraticCurveTo(rx * 0.85, -ry * 0.12, rx * 0.98, -ry * 0.05);
    g.closePath();
  }, 1.4);
  g.strokeStyle = 'rgba(255,255,255,.55)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(rx * 0.6, -ry * 0.82);
  g.quadraticCurveTo(0, -ry * 1.0, -rx * 0.55, -ry * 0.72);
  g.stroke();
  // The sheer veil over her crown, falling behind.
  inked(g, 'rgba(250,242,222,.32)', () => {
    g.moveTo(rx * 0.7, -ry * 0.78);
    g.bezierCurveTo(rx * 0.3, -ry * 1.3, -rx * 0.8, -ry * 1.25, -rx * 1.25, -ry * 0.4);
    g.lineTo(-rx * 1.0, -ry * 0.2);
    g.bezierCurveTo(-rx * 0.6, -ry * 0.9, rx * 0.2, -ry * 1.05, rx * 0.7, -ry * 0.78);
    g.closePath();
  }, 0.7);
  // The gold circlet and a little gold moth at her brow, a coral bead at its heart.
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(-rx * 0.9, -ry * 0.42);
  g.quadraticCurveTo(0, -ry * 0.86, rx * 0.86, -ry * 0.44);
  g.stroke();
  g.strokeStyle = TRIM[1];
  g.lineWidth = 1.3;
  g.stroke();
  g.save();
  g.translate(rx * 0.12, -ry * 0.66);
  for (const s of [-1, 1]) {
    inked(g, lin(g, 0, -4, 0, 3, TRIM), () => {
      g.moveTo(0, 0);
      g.bezierCurveTo(s * 2, -4, s * 6, -4.5, s * 6, -1);
      g.bezierCurveTo(s * 6, 2, s * 2.5, 2.4, 0, 0.6);
      g.closePath();
    }, 0.8);
  }
  ell(g, INK, 0, 0, 1.4, 1.4);
  ell(g, CORAL[1], 0, -0.1, 0.95, 0.95);
  g.restore();
}
// Her feathered antennae through the circlet, from the top of her head: a stem and a comb of barbs each side.
function antennae(g, droop) {
  const ry = O.headRy;
  for (const [s, x0, len] of [[-1, -3, 17], [1, 5, 18]]) {
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      pts.push([x0 + s * (len * 0.55 * u + 3 * u * u), -ry * 0.95 - len * u + u * u * (5 + droop * 14)]);
    }
    // The comb, lit side first.
    g.strokeStyle = INK;
    g.lineCap = 'round';
    for (const [col, w] of [[INK, 2.2], [FEATHER[1], 1]]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      for (let k = 2; k < 12; k++) {
        const [px, py] = pts[k];
        const fl = 1.6 + 2.2 * Math.sin((k / 12) * Math.PI);
        g.moveTo(px, py);
        g.lineTo(px - s * fl * 0.3 - fl * 0.7, py - fl * 0.6);
        g.moveTo(px, py);
        g.lineTo(px + s * fl * 0.3 + fl * 0.7, py - fl * 0.6);
      }
      g.stroke();
    }
    g.lineWidth = 1.4;
    g.strokeStyle = FEATHER[2];
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
    ell(g, FEATHER[0], pts[12][0], pts[12][1], 1.1, 1.1);
  }
}

// The gown from her waist (0, -24) to the hem at 0, in hero units. `pose`: 'fly' (the hem trails long, torn), 'ground' (pooled, wide),
// 'fall' (flaring).
function gown(g, pose) {
  const w = pose === 'ground' ? 23 : pose === 'fall' ? 21 : 17;
  const hem = pose === 'fly' ? 8 : 0;
  const path = () => {
    g.moveTo(-6, -25);
    g.bezierCurveTo(-9, -14, -w + 2, -6, -w, hem * 0.3);
    // Tatters along the hem in flight; soft folds when she's down.
    const n = 9;
    for (let k = 1; k <= n; k++) {
      const u = k / n;
      const x = -w + 2 * w * u;
      const y = (pose === 'fly' ? hem * Math.sin(u * Math.PI) : 0) + (k % 2 ? (pose === 'fly' ? 4 : 1.6) : 0);
      g.lineTo(x - w / n, y);
      g.lineTo(x, y - (pose === 'fly' ? 2 : 0.6));
    }
    g.bezierCurveTo(w - 2, -6, 9, -14, 6, -25);
    g.closePath();
  };
  inked(g, rad(g, 4, -18, w * 1.5, GOWN, 6, -22), path, 1.4);
  g.save();
  g.beginPath();
  path();
  g.clip();
  // Folds, the light on the front panel, the gold hem and the lace under it.
  g.strokeStyle = GOWN_FOLD;
  g.lineWidth = 1.6;
  for (const x of [-10, -4, 8]) {
    g.beginPath();
    g.moveTo(x * 0.3, -22);
    g.quadraticCurveTo(x * 0.85, -10, x * 1.25, 4 + hem);
    g.stroke();
  }
  g.fillStyle = GOWN_SHEEN;
  g.beginPath();
  g.moveTo(1, -24);
  g.quadraticCurveTo(5, -10, 9, 8 + hem);
  g.lineTo(3, 8 + hem);
  g.quadraticCurveTo(1, -8, -1, -24);
  g.fill();
  g.strokeStyle = TRIM[1];
  g.lineWidth = 2.2;
  g.beginPath();
  for (let k = 0; k <= 30; k++) {
    const u = k / 30;
    const x = -w + 2 * w * u;
    const y = (pose === 'fly' ? hem * Math.sin(u * Math.PI) : 0) - 4.5;
    k ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke();
  g.fillStyle = TRIM[0];
  for (let k = 1; k < 10; k++) {
    const u = k / 10;
    ell(g, TRIM[0], -w + 2 * w * u, (pose === 'fly' ? hem * Math.sin(u * Math.PI) : 0) - 4.5, 0.9, 0.9);
  }
  g.restore();
  // The gold sash at the waist, its knot at the front.
  inked(g, lin(g, 0, -27, 0, -22, TRIM), () => {
    g.moveTo(-7, -26.5);
    g.quadraticCurveTo(0, -25, 7.5, -26.5);
    g.lineTo(7, -22.5);
    g.quadraticCurveTo(0, -21, -6.8, -22.5);
    g.closePath();
  }, 1);
}
// Her bodice, the fur ruff, the brooch.
function bodice(g) {
  inked(g, lin(g, -6, -34, 6, -24, GOWN), () => {
    g.moveTo(-7, -33);
    g.quadraticCurveTo(-8, -28, -6.4, -25);
    g.lineTo(6.6, -25);
    g.quadraticCurveTo(8.4, -28, 7.2, -33);
    g.closePath();
  }, 1.2);
  // Lacing down the front.
  g.strokeStyle = TRIM[1];
  g.lineWidth = 0.6;
  g.beginPath();
  for (let k = 0; k < 4; k++) {
    g.moveTo(2, -31 + k * 1.6);
    g.lineTo(4.4, -30 + k * 1.6);
    g.moveTo(4.4, -31 + k * 1.6);
    g.lineTo(2, -30 + k * 1.6);
  }
  g.stroke();
}
function ruff(g) {
  const puffs = [[-10, -32, 4.2], [-6.5, -34.5, 4.6], [-2, -35.5, 4.8], [3, -35.4, 4.8], [7.4, -34, 4.4], [10.4, -31.6, 3.8], [-8.5, -30, 3.6], [8.8, -29.6, 3.4], [0.6, -32.6, 4.4]];
  g.beginPath();
  for (const [x, y, r] of puffs) {
    g.moveTo(x + r, y);
    g.arc(x, y, r, 0, TAU);
  }
  g.strokeStyle = INK;
  g.lineWidth = 2.2;
  g.stroke();
  g.fillStyle = rad(g, 2, -36, 16, FUR, 3, -38);
  g.fill();
  // Soft tufts.
  g.strokeStyle = 'rgba(180,150,110,.6)';
  g.lineWidth = 0.6;
  for (const [x, y, r] of puffs) {
    g.beginPath();
    g.arc(x + 0.6, y + 0.6, r * 0.55, 0.2, 1.6);
    g.stroke();
  }
  // The coral brooch at her throat.
  ell(g, INK, 2.8, -30.6, 2.6, 2.6);
  ell(g, TRIM[1], 2.8, -30.6, 2.1, 2.1);
  ell(g, rad(g, 2.8, -30.6, 1.6, CORAL, 2.3, -31.2), 2.8, -30.6, 1.5, 1.5);
  ell(g, 'rgba(255,240,220,.9)', 2.3, -31.2, 0.45, 0.45);
}
// An arm from the shoulder to the hand: a dark sleeve widening to a lace cuff, a pale hand.
function arm(g, sx, sy, hx, hy, near) {
  const dx = hx - sx;
  const dy = hy - sy;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  const cx = sx + dx * 0.78;
  const cy = sy + dy * 0.78;
  inked(g, near ? GOWN[1] : GOWN[2], () => {
    g.moveTo(sx + nx * 2.4, sy + ny * 2.4);
    g.lineTo(cx + nx * 3.8, cy + ny * 3.8);
    g.lineTo(cx - nx * 3.8, cy - ny * 3.8);
    g.lineTo(sx - nx * 2.4, sy - ny * 2.4);
    g.closePath();
  }, 1.1);
  inked(g, LACE, () => {
    g.moveTo(cx + nx * 3.8, cy + ny * 3.8);
    g.quadraticCurveTo(cx + dx * 0.12 + nx * 2, cy + dy * 0.12 + ny * 2, cx + dx * 0.1, cy + dy * 0.1);
    g.quadraticCurveTo(cx + dx * 0.12 - nx * 2, cy + dy * 0.12 - ny * 2, cx - nx * 3.8, cy - ny * 3.8);
    g.closePath();
  }, 0.8);
  inked(g, rad(g, hx, hy, 3, SKIN, hx - 0.6, hy - 0.6), () => g.ellipse(hx, hy, 2.3, 2.6, Math.atan2(dy, dx), 0, TAU), 1);
}

function paintBody(pose) {
  return (g) => {
    const low = pose === 'ground' ? 6 : 0;
    g.translate(0, low);
    const hands = pose === 'fall' ? [[-12, -50], [13, -50]] : pose === 'ground' ? [[-16, -8], [14, -18]] : [[-15, -20], [16, -22]];
    // The far arm behind the gown.
    arm(g, -6, -31, hands[0][0], hands[0][1], false);
    gown(g, pose);
    bodice(g);
    arm(g, 6.5, -31, hands[1][0], hands[1][1], true);
    ruff(g);
    g.save();
    g.translate(1, -45 + (pose === 'ground' ? 2 : 0));
    if (pose === 'ground') g.rotate(0.12);
    antennae(g, pose === 'ground' ? 1 : pose === 'fall' ? 0.5 : 0);
    head(g, pose);
    g.restore();
  };
}
const body = (pose) => inkSprite(`vq2-body-${pose}`, [-56, -142, 112, 176], paintBody(pose));

// The two wings at her shoulders (screen units). `open` 0 folded up her back, 1 spread; `beat` 0-1 through a stroke; `droop` drops them.
function wings(g, x, y, open, beat, droop = 0, sy = 1) {
  const c = wing();
  // A moth's beat: the wings narrow a little and tip up and down, never so far that they vanish behind her (a full squash read as no wings).
  const sx = (0.3 + 0.7 * open) * (0.8 + 0.2 * Math.cos(beat * TAU));
  const tip = open * 0.14 * Math.sin(beat * TAU);
  for (const s of [-1, 1]) {
    g.save();
    g.translate(x + s * 2, y);
    g.rotate(s * (droop * 0.8 + (1 - open) * -0.45 - tip));
    g.scale(s * sx, (0.9 + 0.1 * open) * sy);
    stamp(g, c, 0, 0);
    g.restore();
  }
}
// Her shoulders above her feet, screen units.
const SHOULDER = 31 * K;

// Her, in the arena. (x, y) her feet; f the way she faces; `c` the room's camp (vesper.js), for what she's doing.
export function drawVesper(g, x, y, now, f, c) {
  const vq = c?.vq;
  const md = vq?.md ?? 'fly';
  const lit = vq?.la?.some((hp) => hp > 0);
  const flying = md === 'fly' || md === 'rise' || md === 'out';
  const fade = md === 'out' ? 0.35 + 0.35 * Math.abs(Math.sin(now / 70)) : 1;
  const bob = flying ? Math.sin(now / 400) * 2.5 : 0;
  g.save();
  g.globalAlpha *= fade;
  // Her light around her: brighter while her lanterns burn (the shield), barely there when she's down.
  glow(g, LIGHT, x, y - 50, 95, md === 'ground' ? 0.12 : lit ? 0.4 : 0.24, 100);
  if (vq?.lu?.[0] === 1) glow(g, LIGHT, x, y - 70, 34, 0.7);
  // Hovering: a soft shadow on whatever stone is under her isn't known here, so a faint warm pool under her hem instead.
  if (flying) glow(g, '120,90,60', x, y + 18, 34, 0.18, 7);
  const shoulder = y - SHOULDER + bob + (md === 'ground' ? 6 * K : 0);
  // Down: wings half closed and raised behind her like a resting moth's, short, so their tails don't reach the stone like legs.
  if (md === 'ground') wings(g, x, shoulder, 0.55, 0.5, -0.3, 0.6);
  else if (md === 'fall') wings(g, x, shoulder, 0.2, 0, -0.2);
  else wings(g, x, shoulder, 1, ((now / (md === 'out' ? 260 : 620)) % 1 + 1) % 1);
  g.save();
  g.translate(x, y + bob);
  g.scale(f < 0 ? -1 : 1, 1);
  stamp(g, body(md === 'ground' ? 'ground' : md === 'fall' ? 'fall' : 'fly'), 0, 0);
  g.restore();
  // In flight, gold dust sifting off the wings and hem.
  if (flying) {
    for (let k = 0; k < 8; k++) {
      const u = ((now / 1300 + k / 8) % 1 + 1) % 1;
      const sx = x + (k % 2 ? 1 : -1) * (14 + ((k * 23) % 60)) + Math.sin(now / 300 + k) * 4;
      g.fillStyle = `rgba(250,226,160,${((1 - u) * 0.8).toFixed(3)})`;
      g.fillRect(sx, shoulder + 10 + u * 70, 2, 2);
    }
  }
  // Her shield while any lantern burns: a thin gold ring that turns.
  if (lit && md === 'fly') {
    const a = 0.3 + 0.12 * Math.sin(now / 300);
    g.strokeStyle = `rgba(250,226,160,${a.toFixed(3)})`;
    g.lineWidth = 1.6;
    g.setLineDash?.([10, 7]);
    g.lineDashOffset = -now / 40;
    g.beginPath();
    g.ellipse(x, y - 52 + bob, 62, 70, 0, 0, TAU);
    g.stroke();
    g.setLineDash?.([]);
  }
  g.restore();
}

// Her standing still for a card (the end card's stage, bosscard.js): (x, y) her feet, `s` a scale, wings open, no light round her.
export function drawVesperStill(g, x, y, s = 1, dead = false) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  if (dead) wings(g, 0, -SHOULDER + 6 * K, 0.55, 0.5, -0.3, 0.6);
  else wings(g, 0, -SHOULDER, 1, 0.05);
  stamp(g, body(dead ? 'ground' : 'fly'), 0, 0);
  g.restore();
}

// Her last fall (the room's 'fall', 3 s): from where she was, a slow spiral down into the crossing well, wings folding, scales peeling
// off, until the chapel candle at its foot takes her light with it. `u` 0-1 through the scene.
export function drawVesperDeath(g, from, u, now) {
  const tx = DROP.x + DROP.w / 2;
  const ty = CANDLE.y - 10;
  const e = u * u;
  const spin = u * TAU * 1.5;
  const x = from.x + (tx - from.x) * e + Math.sin(spin) * 40 * (1 - u);
  const y = from.y + (ty - from.y) * e;
  const k = 1 - clamp01((u - 0.7) / 0.3);
  g.save();
  g.globalAlpha *= k;
  glow(g, LIGHT, x, y - 50, 80, 0.35 * k);
  g.translate(x, y);
  g.rotate(Math.sin(spin) * 0.4 * (1 - u));
  const s = 1 - 0.4 * u;
  g.scale(s, s);
  wings(g, 0, -SHOULDER, 0.6 * (1 - u), (now / 300) % 1, -0.3);
  stamp(g, body('fall'), 0, 0);
  g.restore();
  // Scales and gold dust peeling off her as she goes.
  for (let n = 0; n < 28; n++) {
    const a = clamp01(u * 1.4 - n / 40);
    if (a <= 0) continue;
    const px = from.x + (tx - from.x) * (n / 28) ** 2 + Math.sin(n * 2.3 + now / 400) * 34 * a;
    const py = from.y + (ty - from.y) * (n / 28) ** 2 - a * 44;
    g.fillStyle = `rgba(${n % 3 ? '250,236,200' : '230,190,110'},${((1 - a) * 0.85).toFixed(3)})`;
    g.fillRect(px, py, 2.2, 2.2);
  }
}
