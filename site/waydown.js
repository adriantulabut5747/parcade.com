// Area 4's last stretch, The Way Down (Nov 30, Adrian: a playable road down the mountain that teaches the rifle; larchmap.js `WAY`,
// painted with Larchfall in larchfall.js). This file draws what lives on it: the ice you shoot. Each fall is a stack of one-shot walls
// (campaign.js `ice`, sim.js `pierced`), painted whole once and stamped from its foot piece (Dec 6: one column, faceted spires).
import { canvas, seeded } from './paint.js';
import { WALL_H } from './sim.js';
import { WAY } from './larchmap.js';

const Q = 2;
// Dec 6 (Adrian: the ice spikes bad, fewer): one column now, drawn whole from its foot piece: a spring frozen as it welled up, rounded
// lobes on a spill of ice over the floor, the tallest the column's height; each lit on the sun's side (right), shaded on the left, bulge
// lines where it ran, a snow cap on each crown, frost banked at the foot. Mine, unseen.
const COL = new Map();
function column(n, seed) {
  const key = `${n},${seed}`;
  let c = COL.get(key);
  if (c) return c;
  const H = n * WALL_H;
  const W = 90;
  c = canvas(W * Q, (H + 30) * Q);
  const g = c.getContext('2d');
  g.scale(Q, Q);
  g.translate(W / 2, H + 18);
  const r = seeded(seed * 131 + 7);
  const poly = (pts, fill) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  };
  // The spill: frozen water spread over the floor round its foot.
  poly([[-36, 2], [-28, -5], [-12, -8], [10, -9], [26, -6], [37, 1], [24, 5], [-22, 5]], '#a9c4e0');
  poly([[-30, 0], [-18, -5], [6, -6.5], [24, -4], [31, 0], [12, 2.5], [-14, 2.5]], '#d8e8f6');
  // Lobes back to front, a spring frozen as it welled up and ran down itself: [foot x, half width, height, lean]. Blunt rounded crowns,
  // bulges where it ran, no points (Dec 6, Adrian: the spikes bad).
  const lobes = [[-2, 17, H, 3], [-17, 11, H * 0.56, -6], [15, 10, H * 0.42, 5], [4, 8, H * 0.24, 2]];
  for (const [fx, hw, h, lean] of lobes) {
    const side = (d) => {
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const u = k / 10;
        const w = hw * (1 - 0.35 * u) * (1 + 0.12 * Math.sin(u * 9 + fx + d)) ;
        pts.push([fx + lean * u + d * w, -u * (h - hw * 0.6)]);
      }
      return pts;
    };
    const L = side(-1);
    const R = side(1);
    const top = -(h - hw * 0.6);
    const cx = fx + lean;
    const cw = hw * 0.65;
    const outline = () => {
      g.beginPath();
      g.moveTo(L[0][0], L[0][1]);
      for (const [x, y] of L) g.lineTo(x, y);
      g.quadraticCurveTo(cx - cw, top - cw * 1.1, cx, top - cw * 1.05);
      g.quadraticCurveTo(cx + cw, top - cw * 1.1, R[R.length - 1][0], R[R.length - 1][1]);
      for (let k = R.length - 1; k >= 0; k--) g.lineTo(R[k][0], R[k][1]);
      g.closePath();
    };
    outline();
    g.fillStyle = '#b4cde6';
    g.fill();
    g.save();
    outline();
    g.clip();
    // Shade on the left, away from the low sun; the lit right; a blue depth low inside; bulge lines where it ran.
    g.fillStyle = '#7f9ec4';
    g.beginPath();
    g.moveTo(fx - hw * 2, 4);
    g.lineTo(fx - hw * 0.1, 4);
    g.quadraticCurveTo(cx - hw * 0.5, top * 0.5, cx - cw * 0.3, top - cw * 1.2);
    g.lineTo(fx - hw * 2, top - cw * 2);
    g.closePath();
    g.fill();
    g.fillStyle = '#e2eef9';
    g.beginPath();
    g.moveTo(fx + hw * 2, 4);
    g.lineTo(fx + hw * 0.45, 4);
    g.quadraticCurveTo(cx + hw * 0.2, top * 0.5, cx + cw * 0.35, top - cw * 1.2);
    g.lineTo(fx + hw * 2, top - cw * 2);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(60,96,150,.25)';
    g.beginPath();
    g.ellipse(fx - hw * 0.15, -h * 0.18, hw * 0.6, h * 0.14, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,.45)';
    g.lineWidth = 0.8;
    for (let k = 1; k < 4; k++) {
      const y = -h * (0.18 + k * 0.2) + (r() - 0.5) * 4;
      g.beginPath();
      g.moveTo(fx - hw, y + 2);
      g.quadraticCurveTo(fx + lean * 0.5, y - 3, fx + hw, y + 1);
      g.stroke();
    }
    g.restore();
    // Its outline, the lit edge up the right and over the crown.
    outline();
    g.strokeStyle = 'rgba(30,48,84,.55)';
    g.lineWidth = 0.8;
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(cx, top - cw * 1.05);
    g.quadraticCurveTo(cx + cw, top - cw * 1.1, R[R.length - 1][0] - 0.8, R[R.length - 1][1]);
    for (let k = R.length - 1; k >= 3; k--) g.lineTo(R[k][0] - 0.8, R[k][1]);
    g.stroke();
    // A few short drips off its sides.
    for (let k = 0; k < 2; k++) {
      const d = k ? 1 : -1;
      const [x, y] = (d < 0 ? L : R)[3 + Math.floor(r() * 5)];
      g.fillStyle = 'rgba(226,240,252,.9)';
      g.beginPath();
      g.moveTo(x - 1.6, y);
      g.lineTo(x + 1.6, y);
      g.lineTo(x + d * 0.4, y + 5 + r() * 5);
      g.closePath();
      g.fill();
    }
    // A snow cap on the crown.
    g.fillStyle = '#f2f6fb';
    g.beginPath();
    g.ellipse(cx + 1, top - cw * 0.85, cw * 0.8, cw * 0.32, 0, Math.PI, Math.PI * 2);
    g.fill();
  }
  // Frost and a little snow banked round the foot, over the spires' bases.
  for (let k = 0; k < 7; k++) {
    g.fillStyle = k % 2 ? 'rgba(244,248,252,.95)' : 'rgba(214,226,242,.95)';
    g.beginPath();
    g.ellipse(-24 + k * 8 + (r() - 0.5) * 3, -1 - r() * 2, 6 + r() * 4, 2.6 + r() * 1.4, 0, Math.PI, Math.PI * 2);
    g.fill();
  }
  COL.set(key, c);
  return c;
}
// One piece of the column: `all` is the room's walls. The foot piece draws the whole column; the others draw nothing.
export function drawIce(g, w, now, all = []) {
  const mine = all.filter((o) => o.ice === w.ice);
  if (mine.some((o) => o.y > w.y + 1)) return;
  const n = WAY.ICE[w.ice - 1]?.[2] ?? mine.length;
  const c = column(n, w.ice);
  const W = c.width / Q;
  const Hh = c.height / Q;
  // The sprite's foot line is 18 above its bottom edge.
  g.drawImage(c, w.x - W / 2, w.y - (Hh - 12), W, Hh);
  // A glint sliding up the tall spire now and then (a plain soft dot, no gradient per frame).
  const u = ((now / 3400 + w.x * 0.013) % 1 + 1) % 1;
  if (u < 0.3) {
    const H = n * WALL_H;
    g.fillStyle = `rgba(255,255,255,${(0.6 * Math.sin((u / 0.3) * Math.PI)).toFixed(3)})`;
    g.fillRect(w.x + 6 - (u / 0.3) * 6, w.y - 10 - (u / 0.3) * (H - 30), 1.6, 9);
  }
}
