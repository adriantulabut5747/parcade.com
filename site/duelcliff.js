// The cliff top over Kalpe's rig, where Area 19's entrance (duel.js) starts: his overlook. Dec 17, rebuilt in 2.5D with Lantern Row's
// stonework (Adrian: "lantern row platforms as reference"): an earth path in from the trees, two stone steps, a flagged terrace on a
// fitted retaining wall, a pine over the lip, his rock, two stone lanterns and the clan's banners. Painted once per screen size, then lit
// the War Room's way (one light map multiplied over it, the lanterns' and the dawn's warmth added). Layout, shapes and numbers mine.
// Heights are px above `rim`, the play line's floor; the arena's own picture starts below (rigart.js), so its painters are used here too.
import { SHAKE_ROOM, clanCrest } from './art.js';
import { pr, sOf } from './depth.js';
import { sprite, stamp } from './heroes.js';
import { SKY } from './rig.js';
import { SUN, conifer, glow, hgrad, mistBank, mixC, paintSkyLife, poly, rgb, ridge, vgrad, wander } from './rigart.js';
import { H } from './sim.js';

const TAU = Math.PI * 2;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const ease = (u) => u * u * (3 - 2 * u);

// The lip over the gorge, the far left end, the two steps up [x, height below the terrace], the path's height below it.
export const LIP = 60;
export const XL = -1000;
export const STEPS = [[-650, 10], [-575, 0]];
export const PATH_Y = 20;
export function groundY(x) {
  let y = PATH_Y;
  for (const [sx, sy] of STEPS) if (x >= sx) y = x < sx + 6 ? mix(y, sy, ease((x - sx) / 6)) : sy;
  return y;
}
// The arena's vanishing point across, so the cliff and the towers under it agree; the camera as high over this floor as a room's.
const VX = 480;
const P = (rim, x, y, z) => pr(VX, x, rim + y, z, rim - 720);
// The floor runs from just in front of the play line back to its far edge.
const ZF = -13;
const ZB = 50;
// What stands behind the play line: [x, z, height, half width]. Their tops, where a body stands, in world px from the rim.
const ROCKS = { kalpe: [-84, 33, 36, 30], girl: [-212, 34, 26, 24] };
export const spotOn = (rim, who) => {
  const [x, z, h] = ROCKS[who];
  const [px, py] = P(rim, x, -h, z);
  return { x: px, y: py, s: sOf(z) };
};
// Stone lanterns [x, z] and banners [x, z, height].
const LAMPS = [[-548, 34], [-322, 36], [18, 40]];
const BANNERS = [[-470, 40, 104], [-396, 44, 98]];
const PINE = [-26, 38];

// One sunrise for the whole film (Adrian, Nov 15): the rig's own colours, navy high over the cliff top, warming down to the arena's floor.
export function dawnFill(g, rim) {
  const top = rim - 420;
  const f = g.createLinearGradient(0, top, 0, H);
  const at = (y) => clamp01((y - top) / (H - top));
  [[top, 0], [rim - 250, 1], [rim - 130, 2], [rim - 30, 3], [rim + 90, 4], [(rim + 90 + H) / 2, 5], [H, 6]].forEach(([y, i]) => f.addColorStop(at(y), SKY[1][i]));
  return f;
}

const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// ---------- Stone ----------
const STONE = [124, 118, 116];
const STONE_DK = [58, 58, 70];
const COPE = [[0, 1.4, [232, 222, 202]], [1.4, 3, [190, 180, 166]], [3, 4.4, [146, 138, 134]], [4.4, 5.6, [108, 104, 108]]];
// A stone with knocked-off corners: its body, a lit top, a lit side toward the dawn (right), a shaded foot.
function block(g, x, y, w, h, c, r) {
  const j = () => (r() - 0.5) * 1.6;
  const k = Math.min(3, h * 0.25);
  const path = () => {
    g.beginPath();
    g.moveTo(x + k + j(), y + j() * 0.5);
    g.lineTo(x + w - k + j(), y + j() * 0.5);
    g.quadraticCurveTo(x + w, y, x + w + j() * 0.4, y + k);
    g.lineTo(x + w + j() * 0.4, y + h - k);
    g.quadraticCurveTo(x + w, y + h, x + w - k, y + h + j() * 0.4);
    g.lineTo(x + k, y + h + j() * 0.4);
    g.quadraticCurveTo(x, y + h, x + j() * 0.4, y + h - k);
    g.lineTo(x + j() * 0.4, y + k);
    g.quadraticCurveTo(x, y, x + k, y);
    g.closePath();
  };
  g.save();
  path();
  g.fillStyle = rgb(c);
  g.fill();
  g.clip();
  g.fillStyle = rgb(c.map((v) => v + 20));
  g.fillRect(x - 1, y - 1, w + 2, 2.4);
  g.fillStyle = 'rgba(255,214,170,.14)';
  g.fillRect(x + w - 2.6, y, 3, h);
  g.fillStyle = 'rgba(0,0,0,.24)';
  g.fillRect(x - 1, y + h - 2.6, w + 2, 4);
  if (r() > 0.55) {
    g.fillStyle = 'rgba(255,255,255,.05)';
    g.beginPath();
    g.moveTo(x + w * 0.2, y);
    g.lineTo(x + w * 0.8, y);
    g.lineTo(x + w * 0.45, y + h);
    g.lineTo(x, y + h * 0.7);
    g.fill();
  }
  g.restore();
}
// A standing rock on the floor at depth z: front planes, the dawn on its right flank, a worn top you could stand on, moss at its foot.
function standing(g, r, rim, [x, z, h, hw]) {
  const p = (dx, dy, dz = 0) => P(rim, x + dx, dy, z + dz);
  const D = 13;
  const foot = p(0, 0, -D);
  glow(g, '8,10,22', foot[0] + 2, foot[1] + 1, hw * 1.7, 7, 0.6);
  const o = [[-hw - 9, 2], [-hw - 6, -h * 0.34], [-hw - 1, -h * 0.72], [-hw + 5, -h], [hw - 6, -h], [hw + 1, -h * 0.8], [hw + 7, -h * 0.36], [hw + 11, 2]];
  const front = o.map(([dx, dy]) => p(dx + (r() - 0.5) * 2, dy, -D));
  // Its right flank, turned to the dawn, carried round from the front.
  const flank = [...o.slice(4).map(([dx, dy]) => p(dx - 4, dy, D)).reverse()];
  poly(g, [...front.slice(4), ...flank], hgrad(g, front[4][0], front[7][0] + 4, [[0, '#8a7470'], [1, '#b08870']]));
  poly(g, front, vgrad(g, rim - h - 10, rim + 8, [[0, '#86807f'], [0.45, '#5f5c64'], [1, '#34343f']]));
  g.save();
  poly(g, front, 'rgba(0,0,0,0)');
  g.clip();
  const [fx, fy] = foot;
  poly(g, [[fx - hw * 1.2, fy], [fx - hw * 0.9, fy - h * 0.9], [fx - hw * 0.35, fy - h * 0.5], [fx - hw * 0.5, fy + 2]], 'rgba(12,14,28,.28)');
  poly(g, [[fx + hw * 0.1, fy - h], [fx + hw * 0.7, fy - h], [fx + hw * 1.1, fy - h * 0.2], [fx + hw * 0.35, fy - h * 0.35]], 'rgba(255,214,176,.12)');
  g.strokeStyle = 'rgba(14,14,24,.6)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(fx - hw * 0.3, fy - h);
  g.quadraticCurveTo(fx - hw * 0.12, fy - h * 0.7, fx - hw * 0.35, fy - h * 0.45);
  g.quadraticCurveTo(fx - hw * 0.5, fy - h * 0.25, fx - hw * 0.3, fy);
  g.stroke();
  glow(g, '84,104,58', fx - hw * 0.6, fy + 1, hw * 0.9, 8, 0.8);
  glow(g, '84,104,58', fx + hw * 0.8, fy + 2, hw * 0.5, 5, 0.6);
  g.restore();
  // The top: its back edge to its front, lit from behind, the crest the brightest line.
  const tb = [p(-hw + 8, -h, D), p(hw - 10, -h, D)];
  poly(g, [...tb, front[4], front[3]], vgrad(g, tb[0][1], front[3][1], [[0, '#c0aa94'], [1, '#948782']]));
  g.strokeStyle = 'rgba(255,232,196,.75)';
  g.lineWidth = 1;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(front[3][0] + 1, front[3][1]);
  g.quadraticCurveTo((front[3][0] + front[4][0]) / 2, front[3][1] + 0.8, front[4][0] - 1, front[4][1]);
  g.stroke();
}
// The stone lantern, dressed stone, its shelter and a burning window.
function lamp(g, rim, [x, z]) {
  const [cx, cy] = P(rim, x, 0, z);
  const s = sOf(z);
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  glow(g, '8,10,22', 0, 1, 20, 4.5, 0.65);
  const part = (pts, lit = 0.35) => {
    poly(g, pts, hgrad(g, -15, 15, [[0, '#43444f'], [0.5, '#75717a'], [1, '#a08c82']]));
    g.fillStyle = `rgba(255,228,190,${lit})`;
    g.fillRect(pts[0][0] + 0.6, pts[0][1], pts[1][0] - pts[0][0] - 1.2, 0.9);
    g.fillStyle = 'rgba(8,8,16,.35)';
    g.fillRect(pts[3][0] + 0.6, pts[3][1] - 1.1, pts[2][0] - pts[3][0] - 1.2, 1.1);
  };
  part([[-10, -6], [10, -6], [12, 0], [-12, 0]]);
  part([[-3.6, -24], [3.6, -24], [4.4, -6], [-4.4, -6]], 0.1);
  part([[-10, -28.5], [10, -28.5], [8, -24], [-8, -24]]);
  part([[-7, -41], [7, -41], [7, -28.5], [-7, -28.5]], 0.1);
  g.fillStyle = '#2a1608';
  g.fillRect(-4.2, -38.5, 8.4, 8);
  g.fillStyle = '#ffd98e';
  g.fillRect(-3.2, -37.5, 6.4, 6.4);
  g.fillStyle = '#fff3cf';
  g.fillRect(-1.6, -35.6, 3.2, 3.6);
  // The shelter's roof, its eaves turned up.
  poly(g, [[-17, -42.5], [-7, -45.5], [0, -51], [7, -45.5], [17, -42.5], [13, -40.4], [-13, -40.4]], hgrad(g, -17, 17, [[0, '#3c3d48'], [0.55, '#7c767c'], [1, '#b0988a']]));
  g.strokeStyle = 'rgba(255,228,190,.5)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(1, -50);
  g.lineTo(7, -45.5);
  g.lineTo(16, -42.6);
  g.stroke();
  g.fillStyle = '#6c686e';
  g.beginPath();
  g.ellipse(0, -53, 2.6, 3, 0, 0, TAU);
  g.fill();
  g.restore();
}
// The pine over the lip: a bent trunk in plates of bark, boughs reaching out over the drop, flat pads of needles lit from the dawn's side.
function pine(g, r, rim) {
  const [bx, by] = P(rim, PINE[0], 0, PINE[1]);
  glow(g, '8,10,22', bx + 6, by + 2, 42, 7, 0.55);
  // Roots gripping the flags.
  for (const [dx, w] of [[-24, 5], [-12, 6], [16, 6], [28, 4.4]]) {
    poly(g, [[bx + dx * 0.15 - w, by - 10], [bx + dx * 0.15 + w, by - 10], [bx + dx + 2, by + 3], [bx + dx - 2, by + 3.4]], '#3a2a26');
  }
  // A tapering limb along a curve: its dark body, its lit right edge.
  const limb = (pts, w0, w1) => {
    const at = (u) => {
      const i = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1)));
      const k = u * (pts.length - 1) - i;
      const [p0, p1, p2, p3] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
      return [0, 1].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * k + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * k * k + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * k ** 3));
    };
    const L = [];
    const R = [];
    const N = 26;
    for (let i = 0; i <= N; i++) {
      const a = at(i / N);
      const b = at(Math.min(1, i / N + 0.02));
      const c = at(Math.max(0, i / N - 0.02));
      const d = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1;
      const n = [-(b[1] - c[1]) / d, (b[0] - c[0]) / d];
      const w = mix(w0, w1, i / N) * (1 + 0.07 * Math.sin(i * 1.7));
      L.push([a[0] - n[0] * w, a[1] - n[1] * w]);
      R.push([a[0] + n[0] * w, a[1] + n[1] * w]);
    }
    poly(g, [...L, ...R.slice().reverse()], '#33241f');
    g.save();
    poly(g, [...L, ...R.slice().reverse()], 'rgba(0,0,0,0)');
    g.clip();
    g.lineCap = 'round';
    // The side turned to the dawn, then plates of bark up its length.
    for (const [c, lw] of [['rgba(176,116,82,.5)', w0 * 0.9], ['rgba(232,164,112,.55)', w0 * 0.32]]) {
      g.strokeStyle = c;
      g.lineWidth = lw;
      g.beginPath();
      R.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
      g.stroke();
    }
    g.strokeStyle = 'rgba(10,6,8,.5)';
    g.lineWidth = 0.8;
    g.beginPath();
    for (let i = 1; i < N; i++) {
      const u = 0.15 + r() * 0.5;
      const a = [mix(L[i][0], R[i][0], u), mix(L[i][1], R[i][1], u)];
      const b = L[i + 1];
      g.moveTo(...a);
      g.quadraticCurveTo(mix(a[0], b[0], 0.5) + (r() - 0.5) * 3, mix(a[1], b[1], 0.5), mix(b[0], R[i + 1][0], u + 0.18), mix(b[1], R[i + 1][1], u + 0.18));
    }
    g.stroke();
    g.restore();
  };
  // Needle pads: a ragged cloud, flat under, tufted over; dark, then its body, then its tufts lit on the dawn's side.
  const pad = (px, py, w, h) => {
    const tufts = Math.round(w / 3.4);
    // from: where along the pad it starts (the dawn's tone lies on the right-hand tufts only, each on its own, so it has no edge).
    const row = (dy, sw, sh, col, from = 0) => {
      g.fillStyle = col;
      g.beginPath();
      for (let i = 0; i <= tufts; i++) {
        const u = i / tufts;
        if (u < from + r() * 0.3 * Math.sign(from)) continue;
        const x = px + (u - 0.5) * 2 * w * sw;
        const y = py + dy - Math.sin(Math.PI * u) ** 0.65 * h * sh * (0.8 + r() * 0.3);
        // Each tuft a small fan of needles.
        const t = (3.4 + r() * 2.6) * (0.35 + 0.65 * Math.sin(Math.PI * u) ** 0.5);
        g.moveTo(x - t * 1.15, y + t * 0.9);
        for (let k = 0; k <= 6; k++) {
          const an = Math.PI + (k / 6) * Math.PI;
          const rr = k % 2 ? t : t * 0.66;
          g.lineTo(x + Math.cos(an) * rr * 1.25, y + Math.sin(an) * rr);
        }
        g.lineTo(x + t * 1.15, y + t * 0.9);
        g.closePath();
      }
      if (!from) {
        g.moveTo(px - w * sw, py + dy);
        g.quadraticCurveTo(px - w * sw * 0.6, py + dy - h * sh * 0.9, px, py + dy - h * sh * 0.8);
        g.quadraticCurveTo(px + w * sw * 0.6, py + dy - h * sh * 0.9, px + w * sw, py + dy);
        g.quadraticCurveTo(px + w * sw * 0.5, py + dy + 6, px, py + dy + 3.5);
        g.quadraticCurveTo(px - w * sw * 0.5, py + dy + 6, px - w * sw, py + dy);
      }
      g.fill();
    };
    row(2.5, 1, 1, '#0d1718');
    row(-0.5, 0.9, 0.86, '#1b2c27');
    row(-3, 0.72, 0.66, '#2c4334');
    row(-4, 0.8, 0.74, 'rgba(201,138,88,.5)', 0.42);
  };
  limb([[bx - 1, by + 1], [bx - 8, by - 40], [bx + 6, by - 84], [bx + 40, by - 118], [bx + 88, by - 132]], 9.5, 3);
  limb([[bx + 2, by - 76], [bx - 26, by - 104], [bx - 62, by - 114]], 4.6, 1.8);
  limb([[bx - 4, by - 56], [bx + 34, by - 74], [bx + 82, by - 78]], 4.4, 1.6);
  limb([[bx + 26, by - 108], [bx + 22, by - 138], [bx + 4, by - 156]], 3.6, 1.5);
  for (const [dx, dy, w, h] of [[-66, -116, 34, 15], [86, -80, 32, 13], [2, -160, 38, 17], [58, -142, 34, 15], [102, -136, 38, 16], [-28, -130, 26, 12], [40, -96, 22, 9]]) pad(bx + dx, by + dy, w, h);
}

// ---------- The picture ----------
// A far range: long shoulders with a few peaks, one soft body from its crest down, the crest barely lit where the dawn is behind it.
function range(g, r, l, right, base, amp, fill, lit) {
  const big = wander(r, 1, [520, 230, 120]);
  const small = wander(r, 1, [60, 27]);
  const pts = [];
  for (let x = l; x <= right; x += 9) pts.push([x, base - amp * (0.55 + 0.4 * big(x) + 0.05 * small(x))]);
  poly(g, [[l, base + 120], ...pts, [right, base + 120]], fill);
  g.strokeStyle = lit;
  g.lineWidth = 1;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  return pts;
}
function paintFarSide(g, r, rim, l, top, right) {
  const W = right - l;
  const HZ = rim + 70;
  g.save();
  g.translate(0, HZ - 352);
  const T = top - (HZ - 352);
  glow(g, '255,140,76', SUN.x, SUN.y, 860, 330, 0.34);
  glow(g, '255,180,110', SUN.x, SUN.y + 6, 420, 150, 0.4);
  glow(g, '255,214,152', SUN.x, SUN.y + 14, 170, 52, 0.45);
  paintSkyLife(g, r, l, T, W);
  // Ranges behind the terrace, far to near, each sunk in its own mist; they run down to the open valley on the right.
  range(g, r, l, right, 352, 150, vgrad(g, 190, 352, [[0, 'rgb(70,54,84)'], [1, 'rgb(156,104,104)']]), hgrad(g, l, right, [[0, 'rgba(255,180,130,.1)'], [0.8, 'rgba(255,196,140,.55)'], [1, 'rgba(255,196,140,.3)']]));
  mistBank(g, l, W, 318, 60, '226,152,122', 0.34);
  const near = range(g, r, l, right, 366, 92, vgrad(g, 262, 372, [[0, 'rgb(46,38,62)'], [1, 'rgb(126,84,96)']]), hgrad(g, l, right, [[0, 'rgba(255,180,130,.06)'], [0.8, 'rgba(255,190,134,.4)'], [1, 'rgba(255,190,134,.2)']]));
  for (const [x, y] of near) if (r() > 0.5) conifer(g, r, x, y + 3, 7 + r() * 9, '#2c253e');
  mistBank(g, l, W, 352, 44, '226,152,126', 0.42);
  ridge(g, r, l, W, 372, 34, 'rgba(94,66,86,.75)', 0.5);
  mistBank(g, l, W, 384, 26, '226,158,128', 0.4);
  g.restore();
}
function paintWoods(g, r, rim, l) {
  // The rise they stand on, running out to nothing behind the terrace.
  const hump = wander(r, 5, [130, 47, 19]);
  const rise = [];
  for (let x = l - 60; x <= -210; x += 10) rise.push([x, rim - 34 - 46 * ease(clamp01((-240 - x) / 110)) + hump(x) * clamp01((-230 - x) / 120)]);
  poly(g, [[l - 60, rim + 20], ...rise, [-210, rim - 10]], vgrad(g, rim - 70, rim, [[0, '#191b2e'], [1, '#0a0d18']]));
  // The depth of the wood behind them, so no sky shows in chinks between the trunks.
  const deep = [];
  for (let x = l - 60; x <= -455; x += 14) {
    const u = (x - l + 60) / (-455 - l + 60);
    const [px, py] = P(rim, x, groundY(x), 120);
    deep.push([px, py + 12 - 74 * (1.15 - u * 0.65) * Math.min(1, (-440 - x) / 70) - hump(x * 2.3) * 1.4]);
  }
  poly(g, [[l - 60, rim + 20], ...deep, [-440, rim - 10]], '#161a2e');
  // The trees you come out of: three rows, the near ones tallest at the left edge, thinning to nothing by the steps.
  for (const [z, n, c, h0] of [[120, 26, '#161a2e', 130], [84, 20, '#0e1322', 150], [60, 12, '#090c17', 128]]) {
    for (let i = 0; i < n; i++) {
      const u = (i + r() * 0.8) / n;
      const x = mix(l - 60, z > 100 ? -455 : -640, u);
      const [px, py] = P(rim, x, groundY(x), z);
      conifer(g, r, px, py + (z > 100 ? 12 : 5), h0 * (1.15 - u * 0.65) * (0.75 + r() * 0.5), c);
    }
  }
}
// The floor's front edge at x: a hair of wander, so no line is ruled.
const edgeWander = wander(seeded(5521), 1.1, [120, 47, 19]);
const frontY = (x) => groundY(x) + (x > 44 ? 0.8 + (x - 44) * 0.16 : 0) + edgeWander(x) * 0.6;

function paintTerrace(g, r, rim, l, bot) {
  const p = (x, y, z) => P(rim, x, y, z);
  const xs = [];
  for (let x = l - 40; x < LIP; x += 8) xs.push(x);
  xs.push(LIP);
  const back = xs.map((x) => p(x, groundY(x), ZB));
  const front = xs.map((x) => p(x, frontY(x), ZF));
  // The cliff's outline below the lip at z 0: the overhang, then in to the arena's own wall.
  const end = [[LIP, 2], [LIP + 2, 12], [LIP - 3, 26], [LIP - 1, 40], [44, 58], [32, 80], [26, 104], [12, 130], [8, 160]];
  for (let y = 184; rim + y < bot + 30; y += 22) end.push([-2 + (r() - 0.5) * 9, y]);
  const endF = end.map(([x, y]) => p(x, y, ZF));
  const endB = end.map(([x, y]) => p(x - 2, y, ZB));
  // The end over the gorge, turned to the dawn: the same rock carried round the corner, warm, cooler as it drops.
  poly(g, [back.at(-1), ...endB, ...endF.slice().reverse(), front.at(-1)], vgrad(g, rim - 30, rim + 190, [[0, '#94766c'], [0.25, '#6e5658'], [0.6, '#3e3644'], [1, '#141725']]));
  // Its planes, running on from the front's.
  for (let i = 0; i < end.length - 2; i++) {
    const [a, b] = [endF[i], endF[i + 1]];
    const [c, d] = [endB[i + 1], endB[i]];
    const u = 0.3 + r() * 0.4;
    poly(g, [a, b, [mix(b[0], c[0], u), mix(b[1], c[1], u) + 3], [mix(a[0], d[0], u + 0.1), mix(a[1], d[1], u + 0.1)]], i % 2 ? 'rgba(255,206,160,.1)' : 'rgba(10,10,24,.2)');
  }
  // The front of the rock, dark at the foot where the arena's wall takes over.
  const face = [...front, ...endF, p(l - 40, bot - rim + 30, ZF)];
  poly(g, face, vgrad(g, rim, rim + 190, [[0, '#57515a'], [0.4, '#36343f'], [0.75, '#1c1f2e'], [1, '#0e1220']]));
  g.save();
  poly(g, face, 'rgba(0,0,0,0)');
  g.clip();
  const buttresses = () => {
    // Buttresses: broad folds, each with a face to the dawn and a shaded side, running down into the dark.
    for (let x = l; x < LIP - 40; x += 74 + r() * 78) {
      const top = rim + 72 + r() * 30;
      const w = 36 + r() * 34;
      const lean = (r() - 0.6) * 40;
      poly(g, [[x, top + 16], [x + w * 0.5, top], [x + w * 0.8, top + 70], [x + w * 0.7 + lean, bot], [x + lean, bot], [x + w * 0.1, top + 90]], 'rgba(150,128,140,.09)');
      poly(g, [[x + w * 0.5, top], [x + w + 12, top + 34], [x + w + 18 + lean, bot], [x + w * 0.7 + lean, bot], [x + w * 0.8, top + 70]], 'rgba(5,6,16,.3)');
      poly(g, [[x + w * 0.44, top + 3], [x + w * 0.52, top], [x + w * 0.83, top + 70], [x + w * 0.75, top + 74]], 'rgba(255,190,140,.14)');
    }
    // Broken ledges across them, each a lit top and its shade.
    for (let i = 0; i < 46; i++) {
      const x = l + r() * (LIP - l);
      const y = rim + 92 + r() * 92;
      const w = 14 + r() * 34;
      poly(g, [[x, y], [x + w * 0.4, y - 3 - r() * 2], [x + w, y - 1], [x + w * 0.9, y + 4], [x + w * 0.3, y + 5]], `rgba(190,160,156,${(0.07 + r() * 0.07).toFixed(3)})`);
      poly(g, [[x + 2, y + 4], [x + w * 0.9, y + 3.6], [x + w * 0.7, y + 10], [x + w * 0.2, y + 9]], 'rgba(5,6,14,.26)');
    }
  };
  // The retaining wall under the terrace: fitted stones in rough rows, its foot lost unevenly in the rock.
  for (let row = 0, y = 9; row < 6; row++) {
    const h = 11 + r() * 7;
    for (let x = -575 - r() * 20; x < LIP - 8; ) {
      const w = r() < 0.2 ? 11 + r() * 5 : 19 + r() * 22;
      if (x > -584) {
        const [px, py] = p(x, y, ZF);
        const t = r();
        const c = mixC(mixC([112, 104, 106], STONE_DK, clamp01((y - 8) / 84)), t < 0.2 ? [124, 100, 84] : t > 0.84 ? [84, 94, 108] : [100, 96, 100], 0.25);
        block(g, px + 0.6, py + 0.6, w - 1.4, h - 1.2, c.map((v) => v + (r() - 0.5) * 16), r);
      }
      x += w;
    }
    y += h;
  }
  // The living rock has grown up over the wall's foot: broken shoulders of it, each with a worn top to the light and its shade on the stones.
  const crag = [];
  for (let x = l - 20; x < LIP + 10; ) {
    const w = 26 + r() * 46;
    const base = rim + mix(x < -590 ? 34 : 66, 40, clamp01((x - 4) / 40));
    const h = r() * 20;
    crag.push([x, base + 8 - h * 0.3], [x + w * 0.22, base - h * 0.8], [x + w * 0.66, base - h], [x + w * 0.9, base - h * 0.35]);
    x += w;
  }
  crag.push([LIP + 12, rim + 44]);
  const rock = [[l - 20, bot], ...crag, [LIP + 12, bot]];
  g.save();
  g.translate(-2, -5);
  poly(g, rock, 'rgba(6,6,14,.4)');
  g.restore();
  poly(g, rock, vgrad(g, rim + 40, rim + 190, [[0, rgb([84, 78, 88])], [0.4, rgb([52, 50, 64])], [1, '#0e1220']]));
  // Each shoulder's worn top, lit, then its own two planes.
  for (let i = 1; i + 2 < crag.length; i += 4) {
    const [a, b, c] = [crag[i], crag[i + 1], crag[i + 2]];
    poly(g, [a, b, c, [c[0] - 2, c[1] + 4], [b[0] - 3, b[1] + 3.4], [a[0] + 3, a[1] + 3.6]], 'rgba(226,194,172,.34)');
    poly(g, [[a[0] - 8, a[1] + 14], a, [b[0] - 8, b[1] + 3], [mix(a[0], b[0], 0.3), b[1] + 40 + r() * 30]], 'rgba(8,8,18,.26)');
    poly(g, [b, c, [c[0] + 4, c[1] + 26 + r() * 20], [b[0] + 2, b[1] + 34 + r() * 26]], 'rgba(255,200,160,.09)');
  }
  buttresses();
  // Moss and damp in soft patches, no hard edges.
  for (let i = 0; i < 26; i++) glow(g, '78,96,56', l + r() * (LIP - l), rim + 22 + r() * 60, 12 + r() * 22, 5 + r() * 8, 0.3);
  g.restore();

  // ---------- The top ----------
  const floor = [...back, ...front.slice().reverse()];
  poly(g, floor, vgrad(g, rim - 36, rim + 12, [[0, '#a08a7c'], [1, '#6c646a']]));
  g.save();
  poly(g, floor, 'rgba(0,0,0,0)');
  g.clip();
  // The path: trodden earth, pale down its middle, grass closing in at the back and front.
  const earth = xs.filter((x) => x <= -575);
  const strip = (z0, z1, fill) => poly(g, [...earth.map((x) => p(x, groundY(x), z1)), ...earth.map((x) => p(x, groundY(x), z0)).reverse()], fill);
  strip(ZF - 2, ZB + 2, '#4c463c');
  strip(-9 + 0, 24, '#76665a');
  strip(-4, 14, '#8b7868');
  for (let i = 0; i < 90; i++) {
    const x = l + r() * (-575 - l);
    const z = -10 + r() * 40;
    const [px, py] = p(x, groundY(x), z);
    g.fillStyle = r() < 0.5 ? 'rgba(220,196,168,.3)' : 'rgba(30,24,26,.3)';
    g.beginPath();
    g.ellipse(px, py, 1 + r() * 2.2, 0.6 + r() * 0.5, 0, 0, TAU);
    g.fill();
  }
  // Flagstones: rows back to front, broken at their own places, each its own tone and lit along its far edge.
  const rows = [ZB, 37, 25, 14, 4, -5, ZF - 2];
  const wave = wander(r, 1.3, [90, 33]);
  for (let i = 0; i < rows.length - 1; i++) {
    for (let x = -571 - r() * 26; x < LIP; ) {
      const w = 22 + r() * 30;
      const a = Math.max(x, -572);
      const b = Math.min(x + w, LIP + 2);
      if (b > a + 3) {
        const q = [p(a + 0.7, 0, rows[i] + wave(a)), p(b - 0.7, 0, rows[i] + wave(b)), p(b - 0.7 + r() - 0.5, 0, rows[i + 1] + wave(b) + 0.7), p(a + 0.7, 0, rows[i + 1] + wave(a) + 0.7)];
        const c = mixC(STONE, r() < 0.3 ? [142, 122, 106] : [106, 106, 116], 0.4).map((v) => v + (r() - 0.5) * 20 + (i < 2 ? 12 : 0));
        poly(g, q, rgb(c));
        g.strokeStyle = 'rgba(255,236,208,.28)';
        g.lineWidth = 0.7;
        g.beginPath();
        g.moveTo(...q[0]);
        g.lineTo(...q[1]);
        g.stroke();
        g.strokeStyle = 'rgba(20,16,24,.6)';
        g.beginPath();
        g.moveTo(...q[1]);
        g.lineTo(...q[2]);
        g.lineTo(...q[3]);
        g.stroke();
      }
      x += w;
    }
  }
  // Worn and mossed: soft patches at the back where nobody walks, dust in the middle.
  for (let i = 0; i < 18; i++) {
    const [px, py] = p(-560 + r() * 610, 0, 34 + r() * 14);
    glow(g, '84,104,60', px, py, 16 + r() * 26, 3 + r() * 2.6, 0.5);
  }
  g.restore();
  // The back edge: a low broken kerb, catching the dawn.
  for (let x = -568; x < LIP - 8; ) {
    const w = 18 + r() * 26;
    if (r() > 0.14 && x < LIP - 46) {
      const [a, y] = p(x, 0, ZB - 1);
      const [b] = p(x + w - 1.5, 0, ZB - 1);
      block(g, a, y - 5 - r() * 2, b - a, 6.5, mixC(STONE_DK, STONE, 0.45 + r() * 0.3), r);
    }
    x += w;
  }
  // The two steps: broad slabs across the path's whole depth, each a worn top and a riser.
  for (const [sx, sy] of STEPS) {
    const h = 10;
    const riser = [p(sx, sy, ZB - 3), p(sx, sy, ZF), p(sx, sy + h, ZF), p(sx, sy + h, ZB - 3)];
    poly(g, riser, '#3a363e');
    const slab = [p(sx - 1, sy, ZB - 3), p(sx + 17, sy, ZB - 3), p(sx + 17, sy, ZF), p(sx - 1, sy, ZF)];
    poly(g, slab, vgrad(g, rim + sy - 34, rim + sy + 10, [[0, '#c0aa94'], [1, '#948a88']]));
    g.strokeStyle = 'rgba(255,234,202,.7)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(...slab[0]);
    g.lineTo(...slab[3]);
    g.stroke();
    const [fx, fy] = p(sx - 1, sy, ZF);
    block(g, fx, fy, 19, h + 3, [128, 118, 114], r);
  }
  // The coping along the terrace's front, rounded over from a lit crest to a dark underside, broken away at the lip into bare rock.
  for (let x = -557; x < LIP - 22; ) {
    const w = 24 + r() * 20;
    const b = Math.min(x + w, LIP - 18 + r() * 4);
    const [a, y] = p(x, edgeWander(x) * 0.6, ZF);
    const [bx] = p(b, 0, ZF);
    const ww = bx - a - 1;
    const foot = y + 9.5 + r() * 1.4;
    const t = (r() - 0.5) * 16;
    g.fillStyle = 'rgba(4,5,12,.42)';
    g.fillRect(a, foot - 0.5, ww + 1, 4);
    g.save();
    g.beginPath();
    g.roundRect(a, y, ww, foot - y, [2.4, 2.4, 1.6, 1.6]);
    g.clip();
    g.fillStyle = rgb([82 + t, 80 + t, 88 + t]);
    g.fillRect(a, y, ww, foot - y);
    for (const [u, v, c] of COPE) {
      g.fillStyle = rgb(c.map((k) => k + t));
      g.fillRect(a, y + u, ww, v - u + 0.2);
    }
    g.fillStyle = 'rgba(8,8,16,.5)';
    g.fillRect(a, foot - 1.6, ww, 1.6);
    g.restore();
    x = b;
  }
  // The lip's bare rock: its worn crest running down and round the corner.
  const lip = xs.filter((x) => x >= 36).map((x) => p(x, frontY(x), ZF));
  g.lineJoin = 'round';
  g.lineCap = 'round';
  for (const [c, w, dy] of [['rgba(120,104,104,.9)', 5, 3], ['rgba(190,168,150,.9)', 2.4, 1.2], ['rgba(255,236,204,.9)', 1.1, 0]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    lip.forEach(([px, py], i) => (i ? g.lineTo(px, py + dy) : g.moveTo(px - 2, py + dy)));
    const [ex, ey] = endF[1];
    g.lineTo(ex, ey + dy);
    g.stroke();
  }
  // Stones gone from the edge, lying where they stopped.
  for (const [x, z, s] of [[40, 12, 3.4], [31, 22, 2.4], [-506, 26, 4], [-268, 30, 3], [-612, 20, 4.4], [-700, 26, 5], [-640, -6, 3]]) {
    const [px, py] = p(x, groundY(x), z);
    glow(g, '8,8,18', px, py + 0.6, s * 2, s * 0.6, 0.5);
    block(g, px - s, py - s * 1.1, s * 2, s * 1.2, [120, 110, 108], r);
  }
}
// Grass: clumps of curved blades lit at the tips, thick along the path, only in the joints up on the terrace. z: where they stand.
function paintGrass(g, r, rim, l, z, gap, tall) {
  for (let x = l; x < LIP - 8; x += gap * (0.5 + r())) {
    const up = x > -575;
    if (up && (z < 0 ? r() > 0.3 : r() > 0.55)) continue;
    const [px, py] = P(rim, x, frontY(x) + (z < 0 ? 1 : 0), z);
    const n = (up ? 3 : 5) + Math.floor(r() * 4);
    for (let k = 0; k < n; k++) {
      const h = (up ? 0.6 : 1) * tall * (0.55 + r() * 0.75);
      const lean = (k / n - 0.4) * 7 + (r() - 0.5) * 3;
      const bx = px + (k - n / 2) * 1.1;
      g.beginPath();
      g.moveTo(bx - 0.7, py + 1);
      g.quadraticCurveTo(bx - 0.4 + lean * 0.2, py - h * 0.6, bx + lean, py - h);
      g.quadraticCurveTo(bx + 0.9 + lean * 0.3, py - h * 0.55, bx + 0.8, py + 1);
      g.closePath();
      g.fillStyle = vgrad(g, py - h, py, [[0, r() < 0.5 ? '#b09a62' : '#8f9558'], [0.4, '#56653f'], [1, '#22302a']]);
      g.fill();
    }
  }
}

// The light: the dawn low on the right, so it's cool and dim back in the trees and warm at the lip; shade under everything standing; a pool
// round each lantern. Multiplied over the painted cliff, its warmth added, both held to it (rigart.js `lightRig`'s way).
const LQ = 4;
function light(W, q, rim, l, top, w, h) {
  const lw = Math.ceil(w / LQ) + 1;
  const lh = Math.ceil(h / LQ) + 1;
  const M = mk(lw, lh);
  const A = mk(lw, lh);
  const mg = M.getContext('2d');
  const ag = A.getContext('2d');
  for (const c of [mg, ag]) c.setTransform(1 / LQ, 0, 0, 1 / LQ, -l / LQ, -top / LQ);
  mg.fillStyle = vgrad(mg, rim - 60, rim + 170, [[0, 'rgb(250,238,228)'], [0.28, 'rgb(236,222,220)'], [0.5, 'rgb(176,168,196)'], [1, 'rgb(128,130,170)']]);
  mg.fillRect(l, top, w, h);
  mg.globalCompositeOperation = 'multiply';
  mg.fillStyle = hgrad(mg, l, LIP, [[0, 'rgb(104,112,160)'], [0.42, 'rgb(170,166,196)'], [0.78, 'rgb(232,222,222)'], [1, 'rgb(255,250,240)']]);
  mg.fillRect(l, top, w, h);
  const AO = '54,54,96';
  // Under the coping, behind the rocks, under the pine.
  for (let x = -560; x < LIP; x += 60) glow(mg, AO, x, rim + 26, 60, 12, 0.35);
  for (const [x, z, , hw] of Object.values(ROCKS)) glow(mg, AO, ...P(rim, x - 10, 0, z - 14), hw * 1.9, 8, 0.5);
  glow(mg, AO, ...P(rim, PINE[0] - 6, 0, 22), 92, 13, 0.4);
  for (const [x, z] of BANNERS) glow(mg, AO, ...P(rim, x, 0, z - 4), 16, 4, 0.4);
  ag.fillStyle = '#000';
  ag.fillRect(l, top, w, h);
  ag.globalCompositeOperation = 'lighter';
  for (const [x, z] of LAMPS) {
    const [px, py] = P(rim, x, -34, z);
    glow(ag, '255,150,62', px, py, 62, 50, 0.24);
    glow(ag, '255,160,72', px, py + 36, 104, 18, 0.4);
    glow(ag, '255,140,60', px, py + 64, 70, 22, 0.16);
  }
  // The dawn raking along the top and catching the lip.
  glow(ag, '190,112,60', ...P(rim, 20, 0, 10), 210, 20, 0.4);
  glow(ag, '200,110,60', LIP + 10, rim + 22, 44, 70, 0.2);
  glow(ag, '110,70,44', ...P(rim, -250, 0, 10), 330, 16, 0.4);
  const tmp = mk(W.width, W.height);
  const tg = tmp.getContext('2d');
  const wg = W.getContext('2d');
  wg.setTransform(1, 0, 0, 1, 0, 0);
  for (const [L, op] of [[M, 'multiply'], [A, 'lighter']]) {
    tg.globalCompositeOperation = 'copy';
    tg.drawImage(L, 0, 0, lw * LQ * q, lh * LQ * q);
    tg.globalCompositeOperation = 'destination-in';
    tg.drawImage(W, 0, 0);
    wg.globalCompositeOperation = op;
    wg.drawImage(tmp, 0, 0);
  }
}

export function bakeCliff(view, q, rim) {
  const l = XL - 40;
  const top = rim - 420;
  const right = view.l + view.w + SHAKE_ROOM;
  // Down into the arena's own picture, dissolving into its wall and sky over the last stretch.
  const bot = view.t + 70;
  const [w, h] = [right - l, bot - top];
  const r = seeded(7193);
  const at = (c) => {
    const g = c.getContext('2d');
    g.setTransform(q, 0, 0, q, -l * q, -top * q);
    return g;
  };
  // The cliff on its own layer, only as wide as it is, so the light stays on it.
  const cw = LIP + 130 - l;
  const C = mk(cw * q, h * q);
  const cg = at(C);
  paintWoods(cg, r, rim, l);
  paintTerrace(cg, r, rim, l, bot);
  paintGrass(cg, r, rim, l, ZB - 4, 13, 15);
  for (const k of Object.keys(ROCKS)) standing(cg, r, rim, ROCKS[k]);
  pine(cg, r, rim);
  for (const p of LAMPS) lamp(cg, rim, p);
  paintGrass(cg, r, rim, l, ZF, 9, 11);
  light(C, q, rim, l, top, cw, h);
  const c = mk(w * q, h * q);
  const g = at(c);
  g.fillStyle = dawnFill(g, rim);
  g.fillRect(l, top, w, h);
  // The far land sinks into the bare sky at the foot of the picture: the arena's own sky carries on from there, and a hill cut off by it
  // would rule a line across the fall.
  const F = mk(w * q, h * q);
  const fg = at(F);
  paintFarSide(fg, r, rim, l, top, right);
  // The dawn's haze coming up behind the terrace, so its edge and everyone on it stand off the hills.
  mistBank(fg, l, w, rim - 18, 70, '226,154,122', 0.34);
  fg.globalCompositeOperation = 'destination-out';
  fg.fillStyle = vgrad(fg, bot - 190, bot - 80, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,.6)'], [1, '#000']]);
  fg.fillRect(l, bot - 190, w, 210);
  g.drawImage(F, l, top, w, h);
  g.drawImage(C, l, top, cw, h);
  // The lanterns' windows over the light.
  for (const [x, z] of LAMPS) {
    const [px, py] = P(rim, x, -34, z);
    g.save();
    g.globalCompositeOperation = 'lighter';
    glow(g, '255,170,84', px, py, 20, 18, 0.55);
    g.restore();
  }
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = vgrad(g, bot - 84, bot - 2, [[0, 'rgba(0,0,0,0)'], [1, '#000']]);
  g.fillRect(l, bot - 84, w, 90);
  return { c, l, top, w, h };
}

// ---------- What moves ----------
const bannerSprite = () =>
  sprite('duel-nobori', [-15, -2, 30, 84], (g) => {
    g.fillStyle = hgrad(g, -13, 13, [[0, '#3a1512'], [0.5, '#6a241c'], [1, '#8e3a28']]);
    g.beginPath();
    g.moveTo(-13, 0);
    g.lineTo(13, 0);
    g.lineTo(13, 74);
    g.lineTo(0, 80);
    g.lineTo(-13, 74);
    g.closePath();
    g.fill();
    g.strokeStyle = '#1a0a08';
    g.lineWidth = 1.2;
    g.stroke();
    g.strokeStyle = 'rgba(217,178,90,.8)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(-10.5, 2);
    g.lineTo(-10.5, 72);
    g.lineTo(0, 76.6);
    g.lineTo(10.5, 72);
    g.lineTo(10.5, 2);
    g.stroke();
    clanCrest(g, 0, 22, 8);
  });
// The banners on their poles, each a row of slices swaying further the lower they hang; the lanterns' light over whoever stands by them.
export function drawBanners(g, rim, t) {
  const c = bannerSprite();
  const [bx, by, bw, bh] = c.box;
  for (const [i, [x, z, h]] of BANNERS.entries()) {
    const [px, py] = P(rim, x, 0, z);
    const s = sOf(z);
    g.save();
    g.translate(px, py);
    g.scale(s, s);
    for (const [col, w] of [['#140d0c', 4], ['#5a3c2c', 2.2]]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(-15, 1);
      g.lineTo(-15, -h - 4);
      g.moveTo(-17, -h);
      g.lineTo(15, -h);
      g.stroke();
    }
    g.fillStyle = '#d9b25a';
    g.beginPath();
    g.arc(-15, -h - 5, 2.2, 0, TAU);
    g.fill();
    const N = 14;
    for (let k = 0; k < N; k++) {
      const u = k / N;
      const dx = Math.sin(t / 620 + i * 1.9 - u * 2.6) * 5 * u + u * 3;
      g.drawImage(c, 0, (c.height * k) / N, c.width, c.height / N, bx + dx, -h + by + (bh * k) / N, bw, bh / N + 0.4);
    }
    g.restore();
  }
}
const warmSprite = () => sprite('duel-lamplight', [-64, -48, 128, 96], (g) => glow(g, '255,158,74', 0, 0, 62, 46, 0.6));
// Where the lanterns' flames are, for the light on everyone who passes them.
export const lampSpots = (rim) => LAMPS.map(([x, z]) => P(rim, x, -30, z));
// The wood you come out of, close to the camera: black trunks and fern against the lens, sliding past faster than the cliff (`by` how much).
const trunkSprite = (i) =>
  sprite(`duel-trunk${i}`, [-110, -260, 220, 420], (g) => {
    const r = seeded(91 + i * 37);
    const bend = wander(r, 11, [300, 130]);
    const knots = wander(r, 2.2, [67, 31]);
    // Leaning, thicker toward the root, where it spreads.
    const mid = (y) => (y + 60) * [0.07, -0.05, 0.1][i] + bend(y);
    const wide = (y) => 12 + i * 2 + (y + 260) * 0.018 + Math.max(0, y - 70) ** 1.5 * 0.05;
    const side = (s) => Array.from({ length: 71 }, (_, j) => [mid(-260 + j * 6) + s * (wide(-260 + j * 6) + knots(j * 6 * s + 500)), -260 + j * 6]);
    poly(g, [...side(-1), ...side(1).reverse()], '#04060d');
    // Boughs hanging off it, needles drooping along them.
    for (const [y, s, n] of [[-232, 1, 92], [-205, -1, 84], [-150 + i * 22, s2(i), 58]]) {
      const x0 = mid(y);
      for (let u = 0.12; u <= 1; u += 0.045) {
        const [x, yy] = [x0 + s * n * u, y + 30 * u * u - 6 * u];
        const d = 22 * (1.1 - u) + 6;
        poly(g, [[x - 5, yy - 3], [x + s * 5, yy - 2], [x + s * (7 + r() * 4), yy + d * (0.7 + r() * 0.5)], [x - s * 2, yy + d * 0.5]], '#04060d');
      }
    }
    // The lanterns ahead catch its edge: one thin strip, wider where the bark bulges toward them.
    const lit = side(1);
    const band = (j) => 0.8 + 1.6 * Math.max(0, Math.sin(j * 0.37 + i));
    poly(g, [...lit, ...lit.map(([x, y], j) => [x - band(j), y]).reverse()], 'rgba(150,110,92,.26)');
  });
const s2 = (i) => (i % 2 ? -1 : 1);
const fernSprite = () =>
  sprite('duel-fern', [-60, -46, 120, 60], (g) => {
    const r = seeded(17);
    for (let i = 0; i < 17; i++) {
      const a = -Math.PI / 2 + (i - 8) * 0.15 + (r() - 0.5) * 0.1;
      const n = 26 + r() * 20;
      const [x, y] = [Math.cos(a) * n, Math.sin(a) * n];
      poly(g, [[-1.6 + i * 0.2, 12], [x * 0.55 - 2, y * 0.75], [x, y + Math.abs(x) * 0.12], [x * 0.55 + 2, y * 0.75 + 3], [2, 12]], i % 3 ? '#04060d' : '#080b14');
    }
  });
export function drawNear(g, rim, cx, by = 1.7) {
  const put = (c, x, y, s) => {
    const at = cx + (x - cx) * by;
    if (Math.abs(at - cx) > 620) return;
    g.save();
    g.translate(at, rim + y);
    g.scale(s, s);
    stamp(g, c);
    g.restore();
  };
  for (const [i, x] of [-846, -768, -655].entries()) put(trunkSprite(i), x, 30, 1.1);
  for (const [x, s] of [[-812, 1.1], [-735, 0.85], [-690, 1.2]]) put(fernSprite(), x, 62, s);
}
// Eyes opening between the trees, one pair after another, before you've heard a thing. open: each pair's 0 shut to 1.
const EYES = [[-604, -62], [-548, -92], [-512, -54], [-640, -104]];
export function drawEyes(g, rim, open) {
  for (const [i, [x, y]] of EYES.entries()) {
    const u = open(i);
    if (u <= 0) continue;
    g.fillStyle = '#e6dcc0';
    for (const s of [-1, 1]) {
      g.beginPath();
      g.ellipse(x + s * 4.2, rim + y, 2.9, 1.6 * u, s * 0.2, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#0a0d18';
    for (const s of [-1, 1]) g.fillRect(x + s * 4.2 - 0.6, rim + y - 1.6 * u, 1.2, 3.2 * u);
  }
}
export function drawLamplight(g, rim, t) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const [i, [x, z]] of LAMPS.entries()) {
    const [px, py] = P(rim, x, -28, z);
    g.globalAlpha = 0.26 + 0.05 * Math.sin(t / 170 + i * 2) + 0.03 * Math.sin(t / 61 + i);
    g.save();
    g.translate(px, py);
    stamp(g, warmSprite());
    g.restore();
  }
  g.restore();
}
