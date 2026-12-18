// Area 14's cave half, what moves along the way (Dec 18; Adrian: "add more along the way"): frogs that go in as you come, a heron on the wreck
// that takes off under the roof, spores off the glowing caps, two eyes in the hollow log, lily pads and a turtle's log on the still water.
// Drawn only, nothing here touches you. Spots, timings and looks mine, unseen. Called by drownway.js `drawLife`.
import { INKY, h2 } from './caveprops.js';
import { onPlane } from './depth.js';
import { sprite, stamp } from './heroes.js';
import { frogSprite, heronSprite } from './mosslife.js';
import { CAVE_MOSS, cushion } from './mossart.js';
import { TAU, clamp01, hgrad, vgrad } from './paint.js';
import { JUNGLE as J } from './rootwater.js';

const { ell, fillPts, curve } = J;
// Frogs at the water's edge: [x, floor y, which way the water is].
const FROGS = [[586, 345, 1], [704, 345, -1], [1168, 345, -1], [1440, 345, 1], [1552, 345, -1], [2430, 345, 1], [2534, 300, -1], [2856, 300, 1], [3716, 420, -1], [4716, 420, -1]];
const gone = new Map();
// On the wreck's rail (campaign.js `wrecks`).
const HERON = [3196, 461];
let flew = null;
function spores(g, x, y, now) {
  for (let i = 0; i < 9; i++) {
    const u = (now / (3600 + i * 420) + h2(i, x)) % 1;
    ell(g, `rgba(196,244,190,${(0.7 * Math.sin(u * Math.PI)).toFixed(2)})`, x + (h2(i, 3) - 0.5) * 84 + Math.sin(now / 900 + i * 2) * 8, y - 12 - u * 92, 1.1, 1.1);
  }
}
function ring(g, x, y, u) {
  if (u <= 0 || u >= 1) return;
  g.strokeStyle = `rgba(206,228,212,${(0.6 * (1 - u)).toFixed(3)})`;
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(x, y, 3 + u * 26, 1 + u * 4, 0, 0, TAU);
  g.stroke();
}
// A leap: up at HOP, pulled down by FALL (world px a second).
const HOP = 90;
const FALL = 420;
function frog(g, x, y, d, t, i, now, water) {
  if (t < 0) {
    g.save();
    g.translate(x, y + 1);
    g.scale(d, 1 + Math.max(0, Math.sin(now / 420 + i * 2)) * 0.06);
    stamp(g, frogSprite(0));
    return g.restore();
  }
  const drop = water - y;
  const in_ = (HOP + Math.sqrt(HOP * HOP + 2 * FALL * drop)) / FALL;
  if (t < in_) {
    g.save();
    g.translate(x + d * 62 * t, y - HOP * t + (FALL / 2) * t * t);
    g.rotate(d * (t - 0.3) * 1.2);
    g.scale(d, 1);
    stamp(g, frogSprite(1));
    return g.restore();
  }
  const u = (t - in_) / 0.9;
  ring(g, x + d * 62 * in_, water + 2, u);
  ring(g, x + d * 62 * in_, water + 2, u - 0.3);
}
function heron(g, t, now) {
  const [x, y] = HERON;
  g.save();
  if (t < 0.25) {
    g.translate(x, y + Math.sin(now / 1300 + 3260) * 1.4 + Math.max(0, t) * 12);
    g.scale(1.1, 1.1 - Math.max(0, t) * 0.3);
    stamp(g, heronSprite(0));
  } else if (t < 5) {
    const u = t - 0.25;
    g.translate(x + u * 150 + u * u * 26, y - 14 - u * 92 + u * u * 6);
    g.rotate(-0.3 + Math.min(0.24, u * 0.12));
    g.scale(1.2, 1.2);
    // Its wings, broad and slow: the far one first, then the body, then the near one.
    const beat = Math.sin(now / 150);
    for (const near of [0, 1]) {
      if (near) stamp(g, heronSprite(1, 3));
      const lift = -30 * beat - (near ? 0 : 4);
      const pts = [[8, -23], [2, -25 + lift * 0.6], [-14, -24 + lift], [-30, -18 + lift * 1.1], [-22, -17 + lift * 0.8], [-25, -13 + lift * 0.7], [-14, -15 + lift * 0.45], [-12, -18]];
      g.fillStyle = near ? '#7f9496' : '#566a6e';
      g.strokeStyle = INKY;
      g.lineWidth = 1.6;
      g.lineJoin = 'round';
      g.beginPath();
      pts.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q));
      g.closePath();
      g.stroke();
      g.fill();
      fillPts(g, near ? '#3c4c50' : '#2e3b3f', [pts[2], pts[3], pts[4], pts[5], [-16, -19 + lift * 0.8]]);
    }
  }
  g.restore();
}

// lights: drownart.js LIVE, what glows this frame.
export function drawCaveLife(g, road, vx, l, right, now, water, lights) {
  for (const p of road.props) {
    if (p.x < l - 130 || p.x > right + 130) continue;
    if (p.k === 'cv_caps') {
      lights.push([p.x, p.y - 54, 130, '120,226,178', 0.34 * (0.85 + 0.15 * Math.sin(now / 1300 + p.x))]);
      onPlane(g, vx, 10, () => spores(g, p.x, p.y, now));
    }
  }
  for (const [i, [x, y, d]] of FROGS.entries()) {
    if (x < l - 60 || x > right + 60) {
      if (Math.abs(x - vx) > 1500) gone.delete(i);
      continue;
    }
    if (!gone.has(i) && Math.abs(x - vx) < 190) gone.set(i, now + h2(i, 2) * 260);
    onPlane(g, vx, -8, () => frog(g, x, y, d, gone.has(i) ? (now - gone.get(i)) / 1000 : -1, i, now, water));
  }
  if (vx < 1500) flew = null;
  if (HERON[0] > l - 900 && HERON[0] < right + 900) {
    if (flew === null && vx > HERON[0] - 190) flew = now;
    onPlane(g, vx, 24, () => heron(g, flew === null ? -1 : (now - flew) / 1000, now));
  }
}
// Two eyes in the hollow log: they follow you, blink, and shut when you're close. Over the log, so drawn after the props.
export function drawLogEyes(g, road, vx, l, right, now) {
  const p = road.props.find((q) => q.k === 'cv_log');
  if (!p || p.x < l - 130 || p.x > right + 130) return;
  const open = (now + 400) % 3700 < 130 ? 0.1 : clamp01((Math.abs(vx - p.x) - 60) / 90);
  onPlane(g, vx, 13, () => {
    for (const d of [-3.6, 3.6]) {
      ell(g, '#e9c85a', p.x - 48 + d, p.y - 21, 2.3, 2.5 * open + 0.1);
      if (open > 0.4) ell(g, '#0b0a06', p.x - 48 + d + clamp01((vx - p.x) / 200 + 0.5) * 1.6 - 0.8, p.y - 21, 0.9, 1.7 * open);
    }
  });
}

// What rides on the still water between the floors.
const lily = (k) =>
  sprite(`cv-lily${k}`, [-26, -14, 52, 22], (g) => {
    for (const [x, y, w, f] of k ? [[-10, 0, 11, 0], [8, 1, 13, 1]] : [[0, 0, 15, 1], [17, 2, 7, 0], [-17, 2, 6, 0]]) {
      ell(g, 'rgba(3,10,8,.5)', x, y + 1.6, w + 1, 3.4);
      ell(g, '#3a6a34', x, y, w, 3);
      ell(g, '#6b9c48', x - 1, y - 0.7, w * 0.84, 1.8);
      fillPts(g, '#14251c', [[x, y], [x + w, y + 0.2], [x + w * 0.94, y + 1.6]]);
      if (!f) continue;
      for (let p = -3; p <= 3; p++) fillPts(g, p % 2 ? '#f6e6dc' : '#e8b9b0', [[x - 2, y - 1.4], [x - 2 + p * 2.6 - 1.4, y - 5], [x - 2 + p * 2.9, y - 8.6 + Math.abs(p) * 1.3], [x - 2 + p * 2.6 + 1.4, y - 5]]);
      ell(g, '#eebf4c', x - 2, y - 3.4, 2, 1.4);
    }
  });
const turtleLog = () =>
  sprite('cv-turtlelog', [-34, -22, 68, 28], (g) => {
    fillPts(g, INKY, [[-31, -4], [-27, -8], [26, -7], [31, -3], [29, 3], [-29, 3]]);
    fillPts(g, vgrad(g, -7, 3, [[0, '#7d6440'], [1, '#2a2015']]), [[-29, -4], [-26, -7], [25, -6], [29, -3], [27, 2], [-27, 2]]);
    ell(g, '#a98c5c', 27, -2, 2.8, 3.8);
    ell(g, '#5c4528', 27, -2, 1.4, 2);
    cushion(g, [[-25, -6], [-14, -7], [-4, -6]], 5, CAVE_MOSS, 0.7);
    // The turtle, its neck up at the light.
    for (const x of [3, 15]) ell(g, '#4c5a30', x, -6, 2.6, 1.8);
    curve(g, INKY, 4.4, 15, -9, 20, -11, 22, -15);
    curve(g, '#71823f', 2.8, 15, -9, 20, -11, 22, -15);
    ell(g, INKY, 23, -16, 3.6, 2.9);
    ell(g, '#71823f', 23, -16, 2.7, 2);
    ell(g, '#0b0a06', 24, -16.6, 0.7, 0.7);
    g.beginPath();
    g.ellipse(9, -7, 10.4, 8.4, 0, Math.PI, TAU);
    g.closePath();
    g.strokeStyle = INKY;
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = hgrad(g, -1, 19, [[0, '#a38f52'], [0.5, '#6a5c34'], [1, '#33301e']]);
    g.fill();
    for (const x of [4, 9, 14]) fillPts(g, 'rgba(30,26,14,.55)', [[x - 2, -12.4 + Math.abs(x - 9) * 0.4], [x + 2, -12.4 + Math.abs(x - 9) * 0.4], [x + 2.6, -9.4], [x, -7.8], [x - 2.6, -9.4]]);
  });
export function drawFloater(g, kind, x, y, rot) {
  g.save();
  g.translate(x, y);
  g.rotate(rot * (kind ? 0.3 : 0.7));
  stamp(g, kind ? lily(kind - 1) : turtleLog());
  g.restore();
}
