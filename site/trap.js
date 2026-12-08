// Emman's trap, one design everywhere (Adrian, Nov 24: Area 7's trap replaces every old one, redesign only). Area 7's drawing at its
// own size: the jaws a steel ring with white teeth standing in toward the rusty pan, a flat spring out to each side ending in an eye,
// inked like the game's bodies. Shut: the jaws standing closed, the teeth meeting. Everything else is drawn from `paintTrap`, scaled.
// No imports: campaign-test and sniper-test load this in Node through emman.js, and paint.js needs a page.
const INK = '#0b0a0a';
const TAU = Math.PI * 2;

const STEEL = '#a2acb4';
const LITE = '#e6ecf0';
const DARK = '#3a4046';
const TOOTH = '#eef2f2';

function ell(g, c, x, y, a, b) {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, a, b, 0, 0, TAU);
  g.fill();
}
function seg(g, c, w, list) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  list.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
}

// Lying on a floor (`ground`: its shadow, the chain to its stake, a leaf or two) or bare (in a hand, in the air, hung up).
export function paintTrap(g, shut, ground = true) {
  if (ground) {
    ell(g, 'rgba(6,8,6,.45)', 1, 3, 36, 9);
    for (let k = 0; k < 5; k++) {
      ell(g, INK, 23 + k * 3.2, 4 + (k % 2) * 0.6, 2.2, 1.4);
      ell(g, DARK, 23 + k * 3.2, 4 + (k % 2) * 0.6, 1.3, 0.7);
    }
    g.fillStyle = INK;
    g.fillRect(38, -7, 4, 13);
    g.fillStyle = '#6a5236';
    g.fillRect(39, -6, 2, 11);
  }
  const spring = (d, out) => {
    seg(g, INK, 4.8, [[d * 12, 0], [d * out, 0]]);
    seg(g, STEEL, 2.8, [[d * 12, 0], [d * out, 0]]);
    seg(g, LITE, 0.9, [[d * 13, -0.8], [d * (out - 1), -0.8]]);
    ell(g, INK, d * (out + 1), 0, 3.4, 2.6);
    ell(g, STEEL, d * (out + 1), 0, 2, 1.5);
  };
  if (!shut) {
    spring(-1, 30);
    spring(1, 30);
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.beginPath();
    g.ellipse(0, 0, 19, 7.5, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = STEEL;
    g.lineWidth = 3;
    g.stroke();
    g.strokeStyle = LITE;
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(0, -0.6, 19, 7.5, 0, Math.PI * 1.1, Math.PI * 1.9);
    g.stroke();
    g.lineWidth = 0.7;
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU;
      g.fillStyle = TOOTH;
      g.strokeStyle = INK;
      g.beginPath();
      g.moveTo(Math.cos(a - 0.13) * 17.5, Math.sin(a - 0.13) * 6.8);
      g.lineTo(Math.cos(a) * 12.5, Math.sin(a) * 4.4 - 2.6);
      g.lineTo(Math.cos(a + 0.13) * 17.5, Math.sin(a + 0.13) * 6.8);
      g.closePath();
      g.fill();
      g.stroke();
    }
    ell(g, INK, 0, 0.6, 7.4, 3.2);
    ell(g, '#8a4a26', 0, 0, 6.2, 2.6);
    ell(g, '#c07a40', -1.2, -0.7, 3, 1.1);
  } else {
    spring(-1, 24);
    spring(1, 24);
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.beginPath();
    g.arc(0, -1, 14, Math.PI, 0);
    g.stroke();
    g.strokeStyle = STEEL;
    g.lineWidth = 3;
    g.stroke();
    g.strokeStyle = LITE;
    g.lineWidth = 1;
    g.beginPath();
    g.arc(0, -1.6, 14, Math.PI * 1.15, Math.PI * 1.6);
    g.stroke();
    const zig = [];
    for (let k = 0; k <= 8; k++) zig.push([-12 + k * 3, -1 + (k % 2 ? -5 : 0)]);
    seg(g, INK, 2.6, zig);
    seg(g, TOOTH, 1.2, zig);
    seg(g, INK, 4, [[-16, 0.5], [16, 0.5]]);
  }
  if (ground) for (const [lx, c] of [[-26, '#8a6630'], [14, '#a07a3a']]) ell(g, c, lx, 6, 5, 2);
}

// The old side-on call (his hand, his belt, Ken's boys): open 1 set flat, under 0.5 shut; s scales it as the old one did (its ring was 7
// wide, Area 7's is 19).
export function jawTrap(g, x, y, open, s = 1, ang = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  g.scale(s * 0.37, s * 0.37);
  paintTrap(g, open < 0.5, false);
  g.restore();
}

// Hung by a chain from a peg at (x, top): the chain `drop` long, the trap shut and hanging from one spring's eye. s 1 matches the old
// hung traps (ring about 9).
export function hungTrap(g, x, top, drop, s = 1) {
  g.strokeStyle = '#8a8f96';
  g.lineWidth = 1.6;
  g.setLineDash([2.5, 2]);
  g.beginPath();
  g.moveTo(x, top);
  g.lineTo(x, top + drop);
  g.stroke();
  g.setLineDash([]);
  const k = 0.47 * s;
  g.save();
  g.translate(x, top + drop + 25 * k);
  g.rotate(Math.PI / 2);
  g.scale(k, k);
  paintTrap(g, true, false);
  g.restore();
}
