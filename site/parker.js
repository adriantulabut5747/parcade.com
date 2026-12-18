// Parker, as a shadow (Dec 17, Adrian: "a girl, basically just sniper but girl version with a pony tail, same clothes"): Chapter 2's locked
// page shows her where Chapter 1 stands its boss. The Sniper's own body and starting clothes (sniper.js), a smaller frame, a high ponytail
// and loose locks, the rifle stood by her, blacked out with a rim of light; only her eyes show. Her name may change, so no text
// uses it. Pose, rim and eyes mine.
import { SNIPER_GUN } from './sim.js';
import { WEAR0, drawGun, getWear, setWear } from './heroes.js';
import { O, SNIPER_C, slingSag, sniperBody, stand } from './sniper.js';

export const PARKER = 'parker';
// How high she stands, and [how wide, how far right of her feet the middle is], in her units: the ponytail out one side, the rifle the other.
export const PARKER_TOP = -58;
export const PARKER_WIDE = [69, -4];
const DARK = '#070605';
const RIM = '#cdb98a';
const layer = document.createElement('canvas');
let joints = null;

const BODY = {
  ...SNIPER_C,
  id: 'pk',
  // No pack on her: its bulk hid the figure in black.
  back: (h, P, r, t, look) => SNIPER_C.back(h, P, r, t, { ...look, noBag: true }),
  front(h, r, shape, P, skin) {
    joints = r;
    SNIPER_C.front(h, r, shape, P, skin);
  },
};

// The ponytail in head units: up and back off the tie, over, and down to her waist, its end flicked out on the wind. Five locks off the one
// root, each a little longer or wider than the last, so the end is split like hair and not cut to one point.
const LOCKS = [[0, 0, 3.4], [2.6, 1.6, 2.6], [-2.2, -2.4, 2.8], [4.4, -1.6, 2], [-4.2, 1.8, 2.1]];
function ponytail(g, t) {
  g.fillStyle = DARK;
  LOCKS.forEach(([out, low, w], i) => {
    const s1 = Math.sin(t / 900 - 0.6 - i * 0.25) * 0.8;
    const s2 = Math.sin(t / 900 - 1.5 - i * 0.35) * 2.2;
    const p = [[0, 0], [-8 - out * 0.3, -6 + s1 * 0.3], [-17 - out * 0.7, 1 + s1], [-17.5 - out * 0.8 + s1, 15 + low], [-16 - out + s1, 23 + low], [-20 - out + s2, 33 + low - s2 * 0.4]];
    const at = (u) => {
      // Two cubics end to end: root, over the top, down the back; then the flick.
      const [A, B, C, D] = u < 0.6 ? [p[0], p[1], p[2], p[3]] : [p[3], [p[3][0] - 0.4, p[3][1] + 5], p[4], p[5]];
      const v = u < 0.6 ? u / 0.6 : (u - 0.6) / 0.4;
      const m = 1 - v;
      return [0, 1].map((k) => m * m * m * A[k] + 3 * m * m * v * B[k] + 3 * m * v * v * C[k] + v * v * v * D[k]);
    };
    const l = [];
    const r = [];
    for (let k = 0; k <= 24; k++) {
      const u = k / 24;
      const [x0, y0] = at(Math.max(0, u - 0.01));
      const [x1, y1] = at(Math.min(1, u + 0.01));
      const d = Math.hypot(x1 - x0, y1 - y0) || 1;
      const h = w * (0.45 + 0.55 * Math.sin(Math.min(1, u / 0.45) * Math.PI * 0.5)) * Math.sqrt(1 - u ** 2.4);
      const [x, y] = at(u);
      l.push([x - ((y1 - y0) / d) * h, y + ((x1 - x0) / d) * h]);
      r.unshift([x + ((y1 - y0) / d) * h, y - ((x1 - x0) / d) * h]);
    }
    g.beginPath();
    for (const q of [...l, ...r]) g.lineTo(...q);
    g.fill();
  });
  // The tie.
  g.beginPath();
  g.ellipse(-1.6, -1, 1.9, 3.1, -0.5, 0, Math.PI * 2);
  g.fill();
}

// A loose lock of hair out from under the cap: from a, out by way of b, to a point at c.
function lock(g, a, b, c, w) {
  g.beginPath();
  g.moveTo(a[0] - w, a[1]);
  g.quadraticCurveTo(b[0] - w, b[1], c[0], c[1]);
  g.quadraticCurveTo(b[0] + w, b[1], a[0] + w, a[1]);
  g.fill();
}

// x, y her feet, scale backing pixels a unit, t ms on the card's clock (bosscard.js `drawStance`).
export function drawParkerShade(g, { x, y, scale, t = 0 }) {
  const { width, height } = g.canvas;
  if (layer.width !== width || layer.height !== height) Object.assign(layer, { width, height });
  const L = layer.getContext('2d');
  L.setTransform(1, 0, 0, 1, 0, 0);
  L.globalCompositeOperation = 'source-over';
  L.clearRect(0, 0, width, height);
  L.setTransform(scale, 0, 0, scale, x, y);
  const b = Math.sin((t / 3400) * Math.PI * 2);
  const P = {
    ...stand(),
    hy: -O.hipH + 0.4 + b * 0.5,
    lean: -0.05 + b * 0.014,
    tilt: 0.05 + Math.sin(t / 2300) * 0.02,
    feet: [{ x: 6.5, y: 0, ang: 0, st: true }, { x: -4.5, y: 0, ang: 0, st: true }],
    gunAt: [20, -1.5, -Math.PI / 2 + 0.06, 1],
    hands: ['fist', 'fist'],
  };
  const wore = getWear();
  const size = { top: O.top, bot: O.bot, limbW: O.limbW };
  Object.assign(O, { top: 4, bot: 5.4, limbW: 3.2 });
  setWear(WEAR0);
  slingSag(1);
  try {
    sniperBody(L, { t: 0, pose: P }, 0, 0, false, { color: '#ffc94d' }, [[14.5, -24], [-5, -17.5]], SNIPER_GUN, drawGun, BODY);
  } finally {
    Object.assign(O, size);
    slingSag();
    setWear(wore);
  }
  const onHead = (c, paint) => {
    c.save();
    c.translate(joints.head[0], joints.head[1]);
    c.rotate(P.lean * 0.25 + P.tilt);
    paint();
    c.restore();
  };
  const sway = Math.sin(t / 1100) * 0.7;
  onHead(L, () => {
    L.fillStyle = DARK;
    lock(L, [9.6, -1], [13.4, 6], [10.6 + sway * 0.6, 14.5], 1.5);
    lock(L, [-8.5, 2], [-12.4, 9], [-11.4 + sway, 17], 1.8);
    L.globalCompositeOperation = 'destination-over';
    L.translate(-O.headRx * 0.78, -O.headRy * 0.66);
    ponytail(L, t);
  });
  // Blacked out, her gear only just there.
  L.setTransform(1, 0, 0, 1, 0, 0);
  L.globalCompositeOperation = 'source-atop';
  L.globalAlpha = 0.93;
  L.fillStyle = DARK;
  L.fillRect(0, 0, width, height);
  L.globalAlpha = 1;
  // The rim: her shape in light, then the dark one over it, set off down and back.
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(layer, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = RIM;
  g.fillRect(0, 0, width, height);
  g.globalCompositeOperation = 'source-atop';
  g.drawImage(layer, -0.5 * scale, 0.45 * scale);
  g.restore();
  // Her eyes, shut for a blink every few seconds, a flick of lash off each.
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  onHead(g, () => {
    const shut = t % 4100 > 3960;
    g.fillStyle = g.strokeStyle = '#f3e7c4';
    g.lineWidth = 0.55;
    g.lineCap = 'round';
    for (const [ex, d] of [[-0.6, -1], [6, 1]]) {
      g.beginPath();
      g.ellipse(ex, 3.3, 0.85, shut ? 0.25 : 2, 0, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.moveTo(ex + d * 0.3, shut ? 3.3 : 1.7);
      g.quadraticCurveTo(ex + d * 1.4, shut ? 3.5 : 2.2, ex + d * 2, shut ? 2.9 : 1.75);
      g.stroke();
    }
  });
  g.restore();
}
