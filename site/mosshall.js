// Area 10, Bourbon's Hall (Nov 26). Adrian's: the same background as Area 9's last hall; the floor you stood on rises and splits, its rock
// falls away and its top (the moss, the turf, the earth under it) stays up as the Grove's floors, floating over a dark drop; the gate gone;
// the lamps kept, one on the left and one on the right, the whole fight; the War Room's light. Map `MOSS_HALL` in sim.js (the Grove's
// numbers, its three layouts still shift). Mine, unseen: everything drawn here, every number.
//
// The hall is Area 9's at `HALL_DX` (11120): its backdrop, pillars, roof and the lamps on the pillars are mossart.js's, drawn shifted. Each
// floor is a slab of torn turf: the hall floor's own moss top and lip, the earth under them, ragged underneath where it tore off the rock,
// stones and rock teeth caught in it, roots hanging off it; its sides are its front carried round the corner (docs/2.5d.md). One picture
// per slot of the Grove, so the film's last frame and the fight's first are the same slabs.
import { sprite, stamp } from './heroes.js';
import { TAU, canvas, clamp01, glow, mix, seeded, vgrad, hgrad } from './paint.js';
import { DZ, VY, onPlane, pr, sOf } from './depth.js';
import { JUNGLE as J } from './rootwater.js';
import { GROVE_FORMS, GROVE_END, GROVE_MOVE, GROVE_WARN, SLAB_WARN, slabAt, slabY } from './sim.js';
import { D, CAVE_MOSS, RC, RIB_LAMPS, RIB_Z, boulder, cushion, drawMossNear, drawMossWorld, h2, lip, mushroom, openHall, paintTop, slabs, smooth, stalagmite, trimTop, vn, worldMotes } from './mossart.js';

const { rgb, blend, ell, seg, fillPts, curve, puff } = J;
export const HALL_DX = 11120;
export { openHall };
// The Grove's first layout, slot by slot.
export const SLOTS = GROVE_FORMS[0];
const CREAM = '#fff1b8';

// What of Area 9 the open hall doesn't have: every floor from the cave gate's on, the last two gates and their rock, the lamp posts and the
// plate on those floors (they all fall in the film, mossrise.js).
export const OPEN_FROM = 10380;
export const hideOpen = (k, a, b) => {
  if (k === 'gate') return a > 10700;
  if (k === 'piece' || k === 'deck' || k === 'plate' || k === 'post' || k === 'note') return b > OPEN_FROM && a < 12700;
  return false;
};
// Nov 27, later (Adrian): once he's absorbed, Area 9's flat floor is back (the hall's own and the one past the gate); the floors left of the
// hall, its plate (lastplate.js draws it with your trap), posts and notes stay gone, and so does the gate (drawn raised).
export const hideFlat = (k, a, b) => ((k === 'piece' || k === 'deck') && a >= HALL_DX - 10 ? false : hideOpen(k, a, b));
// The flat floor's light ([x, y, w] for drawHallOver).
export const FLAT = [[0, 420, 960]];

// ---------- A floating slab: moss over stone ----------
// Nov 26, Adrian: Area 9's floors are grass then stone, so these are too (no earth); naturally random, real floating islands, each its own.
// Mine, unseen: how each varies. Its belly hangs in one to three lumps; how much grows on it runs from bare stone with moss only in its
// cracks, through thin grass with the rock showing, to thick moss hanging over its front; at its back a boulder, mushrooms, ferns, a stone
// spire or an old stump. All of it baked once per slab.
const WRAP = D + 10;
const CACHE = new Map();
// How green each is, by seed (the fight's slots are seeds 1-10, so no two neighbours match).
const GREEN = [0.2, 0.6, 1, 0.8, 0.35, 0.95, 0.55, 0.1, 0.7];
const THEMES = ['shroom', 'boulder', 'fern', 'spire', 'stump', 'boulder', 'shroom', 'fern', 'spire'];
// Its picture is painted at a place of its own far past the road (`V`), so its noise is its own and the painters treat it as cave.
function plateArt(key, w, seed, q) {
  const k = `${key}@${q}`;
  let P = CACHE.get(k);
  if (P) return P;
  const V = 30000 + seed * 500;
  const p = { x0: V, x1: V + w, y: 0, rp: 0, w, jl: null, jr: null, top: 'mossy', k: 'cave' };
  const s = seed * 7 + 3;
  const r = seeded(seed * 131 + 17);
  const green = GREEN[seed % GREEN.length];
  const theme = THEMES[seed % THEMES.length];
  // The belly: a few lumps hanging, small drips of stone between, thin at the ends.
  const deep = 20 + w * 0.2;
  const nl = w < 100 ? 1 : w < 180 ? 1 + (r() < 0.6 ? 1 : 0) : 2 + (r() < 0.5 ? 1 : 0);
  const lobes = Array.from({ length: nl }, (_, n) => ({ c: V + w * ((n + 0.25 + r() * 0.5) / nl), h: deep * (0.45 + r() * 0.9), hw: w * (0.1 + r() * 0.2) + 8 }));
  const drips = Array.from({ length: 1 + Math.floor(w / 60) }, () => [V + w * (0.12 + r() * 0.76), 4 + r() * 9, 3 + r() * 4]);
  // Each end thins over its own length: one may stay thick nearly to its end, like a shelf.
  const ek = [14 + r() * w * 0.32, 14 + r() * w * 0.32];
  const endK = (x) => smooth(clamp01(Math.min((x - V) / ek[0], (V + w - x) / ek[1])));
  // Each end leans in its own way: straight down the shoulder, then in, wandering (never a ruled cut).
  const lean = [0.28 + r() * 0.4, 0.28 + r() * 0.4];
  const inE = (d, side) => (d < 4 ? 0.2 * (d / 4) ** 2 : 0.2 + (d - 4) * lean[side] + 2.4 * vn(d / 6, s + 20 + side) * clamp01((d - 4) / 6));
  const U = (x) => {
    const e = endK(x);
    let u = 11 + 3 * vn(x / 7, s + 2) + e * (deep * 0.3 + 5 * vn(x / 19, s));
    for (const l of lobes) u += Math.max(0, l.h - deep * 0.3) * Math.max(0, 1 - ((x - l.c) / l.hw) ** 2) ** 1.4 * e;
    for (const [tx, h, hw] of drips) u += h * Math.max(0, 1 - ((x - tx) / hw) ** 2) * e;
    return u + 2 * vn(x / 4, s + 5);
  };
  let foot = 0;
  for (let x = V; x <= V + w; x += 2) foot = Math.max(foot, U(x));
  foot = Math.ceil(foot + 4);
  const xa = V - WRAP;
  const xb = V + w + WRAP;
  const yt = -16;
  // Where the turf is worn through to the rock at the front, for the face's rim and the top's front rows alike.
  const gaps = [];
  if (green < 0.75) for (let x = V + 8 + r() * 30; x < V + w - 14; x += 30 + r() * 60 * (0.4 + green)) if (r() > green * 0.9) gaps.push([x, Math.min(V + w - 6, x + 10 + r() * 30 * (1.1 - green))]);
  // The face, painted on past both ends so the sides can carry it round: Area 9's stone in small beds, moss on its ledges.
  const face = canvas((xb - xa) * q, (foot + 2 - yt) * q);
  {
    const g = face.getContext('2d');
    g.setTransform(q, 0, 0, q, -xa * q, -yt * q);
    // The rim wanders: low swells and dips of turf, never one ruled line (Nov 26, /rate).
    const at = (x) => -2.6 * Math.max(0, vn(x / 19, s + 60) - 0.3) * (0.5 + green) - 1.1 * (vn(x / 6, s + 61) - 0.5);
    slabs(g, xa, xb, -4, foot + 4, RC, 211 + seed * 17, { moss: 0.12 + green * 0.4, mossC: CAVE_MOSS, cw: 38 + r() * 20, bh: 22 + r() * 12 });
    // Warm off the top, dark toward the belly.
    g.fillStyle = vgrad(g, 0, 34, [[0, 'rgba(255,236,190,.1)'], [1, 'rgba(255,236,190,0)']]);
    g.fillRect(xa, 0, xb - xa, 34);
    g.fillStyle = vgrad(g, 12, foot, [[0, 'rgba(3,7,8,0)'], [1, 'rgba(3,7,8,.72)']]);
    g.fillRect(xa, 12, xb - xa, foot - 10);
    trimTop(g, at, xa, xb, 50 + seed);
    lip(g, at, xa, xb, 'mossy', V, { k: 0.6 + green * 0.75, salt: 50 + seed });
    // Rock through the turf at the rim where it's worn thin (none on the greenest): a lump of the stone, lit along its top.
    for (const [a, b] of gaps) {
      const m = (a + b) / 2;
      const hw = (b - a) / 2;
      const prof = (x) => Math.sqrt(Math.max(0, 1 - ((x - m) / hw) ** 2));
      const top = [];
      const bot = [];
      for (let x = a; x <= b; x += 2) {
        const p = prof(x);
        top.push([x, at(x) - 1.5 * p - 0.8 * vn(x / 4, s + 70) * p]);
        bot.push([x, at(x) + (3 + 6 * p) + vn(x / 5, s + 71) * 1.5]);
      }
      fillPts(g, 'rgba(4,6,6,.4)', [...top.map(([x, y]) => [x + 1, y + 2]), ...bot.reverse().map(([x, y]) => [x + 1, y + 2])]);
      bot.reverse();
      fillPts(g, vgrad(g, -3, 9, [[0, rgb(blend(RC.mid, RC.lit, 0.55))], [1, rgb(RC.dark)]]), [...top, ...bot.slice().reverse()]);
      seg(g, rgb(RC.sun, 0.5), 1.1, top.slice(1, -1));
      cushion(g, [[a - 5, at(a) + 1], [a + 2, at(a) - 1], [a + 6, at(a) + 2]], a, CAVE_MOSS, 0.6);
      cushion(g, [[b - 6, at(b) + 2], [b - 2, at(b) - 1], [b + 5, at(b) + 1]], b, CAVE_MOSS, 0.6);
    }
    // Moss hanging over the front in clumps, each a mat with a ragged foot of strands, more and longer the greener it is.
    const clump = (cx, cw, maxLen) => {
      const n = Math.max(3, Math.round(cw / 2.2));
      const topL = [];
      const footL = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const x = cx - cw / 2 + cw * u;
        topL.push([x, at(x) + 1.5]);
        footL.push([x + (r() - 0.5) * 1.5, at(x) + 3 + maxLen * Math.sqrt(1 - (2 * u - 1) ** 2) * (0.55 + 0.3 * Math.sin(u * 7 + cx) + 0.15 * r())]);
      }
      fillPts(g, 'rgba(4,8,6,.38)', [...topL, ...footL.slice().reverse()].map(([x, y]) => [x + 1, y + 1.6]));
      fillPts(g, rgb(blend(CAVE_MOSS[0], [14, 26, 18], 0.2 + r() * 0.25)), [...topL, ...footL.slice().reverse()]);
      for (let i = 1; i < n; i += 2 + Math.floor(r() * 3)) {
        const [fx, fy] = footL[i];
        if (r() < 0.4) continue;
        curve(g, rgb(CAVE_MOSS[1], 0.75), 0.9, fx, topL[i][1] + 1, fx + (r() - 0.5) * 2, mix(topL[i][1], fy, 0.6), fx + (r() - 0.5) * 2.5, fy - 1);
        if (r() < 0.35) curve(g, rgb(CAVE_MOSS[0], 0.8), 0.6, fx, fy - 1, fx + (r() - 0.5) * 3, fy + 3, fx + (r() - 0.5) * 4, fy + 5 + r() * 6);
      }
    };
    const nc = Math.round((w / 40) * (0.15 + green));
    for (let c = 0; c < nc; c++) {
      const cx = V + 6 + r() * (w - 12);
      if (gaps.some(([a, b]) => cx > a - 6 && cx < b + 6)) continue;
      clump(cx, 6 + r() * 14 * (0.5 + green), (6 + r() * 16) * (0.35 + green));
    }
    // Over a corner, so it rounds off and carries round onto the side.
    if (green > 0.5) for (const cx of [V + 2, V + w - 2]) if (r() < green) clump(cx, 10 + r() * 6, (8 + r() * 10) * green);
  }
  // The front: the face cut to its outline (the top's line, each end down the shoulder, the belly between), roots and moss off the belly.
  const uR = U(V + w - 4);
  const uL = U(V + 4);
  const out = [[V - 1, yt], [V + w + 1, yt]];
  for (let y = 0; y <= uR; y += 2) out.push([V + w - inE(y, 1), y]);
  for (let x = V + w - inE(uR, 1); x >= V + inE(uL, 0); x -= 3) out.push([x, U(x)]);
  for (let y = uL; y >= 0; y -= 2) out.push([V + inE(y, 0), y]);
  const H = foot + 34;
  const front = canvas((w + 4) * q, (H - yt) * q);
  {
    const g = front.getContext('2d');
    g.setTransform(q, 0, 0, q, -(V - 2) * q, -yt * q);
    g.save();
    g.beginPath();
    out.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.clip();
    g.drawImage(face, xa, yt, xb - xa, foot + 2 - yt);
    // The belly rounds away from the light: a dark rim along it.
    g.strokeStyle = 'rgba(3,6,8,.45)';
    g.lineWidth = 7;
    g.beginPath();
    for (let x = V; x <= V + w; x += 3) g.lineTo(x, U(x) + 1);
    g.stroke();
    // A soft bevel down each end, so the front turns into the side.
    for (const [x, d] of [[V, 1], [V + w, -1]]) {
      g.fillStyle = hgrad(g, x, x + d * 12, [[0, d > 0 ? 'rgba(6,8,14,.26)' : 'rgba(255,230,184,.16)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(Math.min(x, x + d * 12), 3, 12, foot);
    }
    g.restore();
    // Roots off the lumps' points; strands of moss where it's green.
    for (const l of lobes) {
      for (let n = 0; n < 1 + Math.floor(r() * 3); n++) {
        const x = l.c + (r() - 0.5) * l.hw * 0.8;
        const y = U(x) - 2;
        const len = 8 + r() * 22;
        curve(g, 'rgba(6,4,2,.4)', 1.8, x + 0.8, y, x + (r() - 0.5) * 6 + 0.8, y + len * 0.6, x + (r() - 0.5) * 10 + 0.8, y + len);
        curve(g, rgb(r() < 0.6 ? [86, 64, 42] : CAVE_MOSS[0]), 0.9 + r() * 1.1, x, y, x + (r() - 0.5) * 6, y + len * 0.6, x + (r() - 0.5) * 10, y + len);
      }
    }
    for (let i = 0; i < (w / 9) * green; i++) {
      const x = V + 4 + r() * (w - 8);
      if (endK(x) < 0.3) continue;
      const y = U(x) - 2;
      const len = 4 + r() * 12;
      curve(g, rgb(CAVE_MOSS[r() < 0.5 ? 0 : 1], 0.8), 0.8, x, y, x + (r() - 0.5) * 4, y + len * 0.6, x + (r() - 0.5) * 6, y + len);
    }
  }
  const strip = (right) => {
    const sx = right ? V + w - 28 : V - D - 2;
    const c = canvas((D + 30) * q, (foot + 2 - yt) * q);
    const g = c.getContext('2d');
    g.setTransform(q, 0, 0, q, -sx * q, -yt * q);
    g.drawImage(face, xa, yt, xb - xa, foot + 2 - yt);
    return { c, sx };
  };
  const top = canvas((w + 4) * q, D * q);
  {
    const g = top.getContext('2d');
    g.setTransform(q, 0, 0, q, -(V - 2) * q, 0);
    paintTop(g, p);
    // The rock showing through where it's thin: irregular patches, a lit edge each; small stones lying on the rocky ones.
    const bare = 1 - green;
    for (let i = 0; i < (w / 16) * bare * (1 + 2 * bare); i++) {
      const x = V + 6 + r() * (w - 12);
      const y = 2 + r() * (D - 4);
      const rw = 3 + r() * (4 + 12 * bare);
      const rh = 1.4 + r() * 2.4;
      const pts = Array.from({ length: 7 }, (_, n) => {
        const a = (n / 7) * TAU;
        const kk = 0.7 + 0.5 * h2(n, x);
        return [x + Math.cos(a) * rw * kk, y + Math.sin(a) * rh * kk];
      });
      fillPts(g, 'rgba(10,14,10,.45)', pts.map(([a, b]) => [a + 0.6, b + 0.7]));
      fillPts(g, rgb(blend(RC.dark, RC.lit, 0.3 + r() * 0.5)), pts);
      ell(g, rgb(RC.sun, 0.22), x + rw * 0.15, y - rh * 0.3, rw * 0.5, rh * 0.3);
    }
    for (const [a, b] of gaps) {
      const m = (a + b) / 2;
      const hw = (b - a) / 2 + 2;
      const pts = Array.from({ length: 9 }, (_, n) => {
        const t2 = (n / 9) * TAU;
        return [m + Math.cos(t2) * hw * (0.85 + 0.25 * h2(n, a)), D - 2.5 + Math.sin(t2) * (3 + 1.6 * h2(n + 3, a))];
      });
      fillPts(g, 'rgba(10,14,10,.45)', pts.map(([x, y]) => [x + 0.6, y + 0.8]));
      fillPts(g, rgb(blend(RC.mid, RC.lit, 0.45)), pts);
      ell(g, rgb(RC.sun, 0.25), m, D - 4, hw * 0.55, 1);
    }
    if (theme === 'boulder' || theme === 'spire') {
      for (let i = 0; i < w / 30; i++) {
        const x = V + 6 + r() * (w - 12);
        const y = 2 + r() * (D * 0.45);
        const sw = 1.6 + r() * 3;
        ell(g, 'rgba(8,12,8,.42)', x - 0.8, y + 0.9, sw * 1.2, sw * 0.5);
        ell(g, rgb(blend(RC.dark, RC.lit, r())), x, y, sw, sw * 0.55);
      }
    }
    // Its corners rounded off, so its ends aren't ruled.
    g.globalCompositeOperation = 'destination-out';
    for (const [cx, cy, sx, sy, rr] of [[V, 0, 1, 1, 7], [V + w, 0, -1, 1, 7], [V, D, 1, -1, 4], [V + w, D, -1, -1, 4]]) {
      g.beginPath();
      g.moveTo(cx - sx * 3, cy - sy * 3);
      g.lineTo(cx + sx * rr, cy - sy * 3);
      g.lineTo(cx + sx * rr, cy);
      g.quadraticCurveTo(cx, cy, cx, cy + sy * rr);
      g.lineTo(cx - sx * 3, cy + sy * rr);
      g.closePath();
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';
  }
  // A soft dark halo of the whole slab, so it stands off the wall behind it.
  const hq = 0.25;
  const halo = canvas((w + 90) * hq, (foot + 90) * hq);
  {
    const g = halo.getContext('2d');
    g.setTransform(hq, 0, 0, hq, -(V - 45) * hq, -(yt - 30) * hq);
    g.filter = 'blur(4px)';
    g.fillStyle = 'rgba(3,6,8,.62)';
    g.beginPath();
    out.forEach(([x, y], i) => g.lineTo(x, (i < 2 ? y + 22 : y) + 6));
    g.fill();
  }
  // What stands at its back, never on its front half: a moss bank (so the top never meets the wall behind on a line), then its own things.
  const tuft = canvas((w + 20) * q, 40 * q);
  {
    const g = tuft.getContext('2d');
    g.setTransform(q, 0, 0, q, -(V - 10) * q, -(-36) * q);
    const bk = 0.45 + green * 0.7;
    const bank = (x) => bk * (2.5 + 7 * vn((x - V) / 26, s + 30) ** 1.5 + 2 * vn((x - V) / 7, s + 31)) * Math.min(clamp01((x - V - 4) / 14), clamp01((V + w - 4 - x) / 14));
    g.fillStyle = '#1c2b1c';
    g.beginPath();
    g.moveTo(V + 2, 3);
    for (let x = V + 2; x <= V + w - 2; x += 3) g.lineTo(x, 2.5 - bank(x));
    g.lineTo(V + w - 2, 3);
    g.fill();
    for (const [f, kk] of [[1, 0.75], [0.5, 0.9]]) {
      const line = [];
      for (let x = V + 6; x <= V + w - 6; x += 6) line.push([x, 2.5 - bank(x) * f]);
      if (line.length > 2) cushion(g, line, V + f * 9, CAVE_MOSS.map((c) => blend(c, [14, 26, 18], f * 0.3)), kk);
    }
    // Its own things: one big one, then smaller ones, spaced so none sit on another.
    const n = 1 + Math.floor(w / 90);
    const xs = Array.from({ length: n }, (_, i) => V + w * ((i + 0.2 + r() * 0.6) / n));
    xs.forEach((x, i) => {
      const kind = i === 0 ? theme : ['shroom', 'fern', 'pebbles'][Math.floor(r() * 3)];
      if (kind === 'boulder') boulder(g, x, 2.5, 7 + r() * 6, r);
      else if (kind === 'spire') stalagmite(g, x, 2.5, 3 + r() * 2.5, 12 + r() * 16, r);
      else if (kind === 'fern') for (let m = 0; m < 2; m++) J.fern(g, x + (m - 0.5) * 9, 2, 7 + r() * 9, r);
      else if (kind === 'stump') stump(g, x, 2.5, 5 + r() * 3, r);
      else if (kind === 'shroom') for (let m = 0; m < 3 + r() * 3; m++) mushroom(g, x + (r() - 0.5) * 14, 2 + r(), 3 + r() * 4.5, r);
      else
        for (let m = 0; m < 4; m++) {
          const px = x + (r() - 0.5) * 16;
          const sw = 1.6 + r() * 2.6;
          ell(g, 'rgba(6,8,6,.45)', px - 0.7, 3, sw * 1.2, sw * 0.4);
          ell(g, rgb(blend(RC.dark, RC.lit, r())), px, 2 - sw * 0.3, sw, sw * 0.6);
        }
    });
  }
  P = { w, V, q, yt, H, U, uL, uR, inE, foot, front, top, halo, tuft, L: strip(false), R: strip(true) };
  CACHE.set(k, P);
  return P;
}
// An old stump, sawn long ago: a short trunk, its rings pale on top, roots gripping the moss.
function stump(g, x, y, rw, r) {
  const h = rw * (1.1 + r() * 0.6);
  ell(g, 'rgba(4,8,6,.5)', x, y + 0.5, rw * 1.6, 2);
  for (const d of [-1, 1]) curve(g, '#3d2c1c', 1.6, x + d * rw * 0.7, y - 1, x + d * rw * 1.2, y, x + d * rw * 1.7, y + 1);
  fillPts(g, hgrad(g, x - rw, x + rw, [[0, '#2e2117'], [0.6, '#5a4430'], [1, '#43321f']]), [[x - rw, y], [x - rw * 0.92, y - h], [x + rw * 0.95, y - h - 0.6], [x + rw, y]]);
  for (let i = 0; i < 3; i++) curve(g, 'rgba(20,12,6,.5)', 0.7, x - rw * 0.6 + i * rw * 0.55, y - h + 1, x - rw * 0.5 + i * rw * 0.55, y - h * 0.5, x - rw * 0.62 + i * rw * 0.55, y - 0.5);
  ell(g, '#8c7556', x, y - h, rw * 0.95, rw * 0.32);
  ell(g, 'rgba(60,42,26,.7)', x, y - h, rw * 0.6, rw * 0.2);
  ell(g, 'rgba(160,138,100,.6)', x, y - h, rw * 0.3, rw * 0.1);
  cushion(g, [[x - rw * 1.1, y - h * 0.3], [x - rw * 0.4, y - h - 0.5], [x + rw * 0.1, y - h * 0.7]], x, CAVE_MOSS, 0.6);
}
// The sharpness slabs are baked at for a canvas scaled by a (the arena bake's is the client's quality).
export const hallQFor = (a) => Math.max(0.75, Math.min(2, Math.round((a || 1) * 4) / 4));
const sharpOf = (g) => hallQFor(g.getTransform().a);
export const slotArt = (i, q) => plateArt(`s${i}`, SLOTS[i].w, i + 1, q);
// A loose piece of turf (the film's rubble): its own seed.
export const bitArt = (n, w, q) => plateArt(`b${n},${w}`, w, 40 + n, q);

// One end, from its baked strip, in bands down it fitted to the perspective.
function plateSide(g, vx, P, x, y, right) {
  const s = right ? P.R : P.L;
  const ex = right ? x + P.w : x;
  const deep = right ? P.uR : P.uL;
  if (right ? vx <= ex : vx >= ex) return;
  const dx = x - P.V;
  const k = P.q;
  const step = 6;
  const tops = [];
  const bots = [];
  const at = (d) => (d <= 0 ? ex : right ? ex - P.inE(d, 1) : ex + P.inE(d, 0));
  for (let d = -10; d < deep; d += step) {
    const d1 = Math.min(d + step, deep);
    const ya = y + d;
    const yb = y + d1;
    const xa0 = at(d);
    const xb0 = at(d1);
    const O = pr(vx, xa0, ya, -DZ);
    const E = pr(vx, xa0, ya, DZ);
    const F = pr(vx, xb0, yb, -DZ);
    const av = xa0 - dx;
    const sx = ((right ? av : av - D) - s.sx) * k;
    const sy = (d - P.yt) * k;
    g.save();
    const a = (E[0] - O[0]) / D;
    const b = (E[1] - O[1]) / D;
    const c = (F[0] - O[0]) / (yb - ya);
    const dd = (F[1] - O[1]) / (yb - ya);
    if (right) g.transform(a, b, c, dd, O[0], O[1]);
    else g.transform(-a, -b, c, dd, O[0], O[1]);
    g.drawImage(s.c, Math.max(0, sx), Math.max(0, sy), D * k, (d1 - d) * k + 0.5, right ? 0 : -D, 0, D, d1 - d + 0.7);
    g.restore();
    if (d >= 0) {
      tops.push(O);
      bots.push(E);
    }
  }
  if (tops.length < 2) return;
  const poly = (f0, f1) => {
    g.beginPath();
    tops.forEach(([px, py], i) => {
      const [bx, by] = bots[i];
      i ? g.lineTo(mix(px, bx, f0), mix(py, by, f0)) : g.moveTo(mix(px, bx, f0), mix(py, by, f0));
    });
    for (let i = tops.length - 1; i >= 0; i--) g.lineTo(mix(tops[i][0], bots[i][0], f1), mix(tops[i][1], bots[i][1], f1));
    g.fill();
  };
  g.fillStyle = right ? 'rgba(8,12,18,.14)' : 'rgba(6,8,16,.4)';
  poly(0, 1);
  g.fillStyle = 'rgba(6,8,14,.2)';
  poly(0.5, 1);
  g.fillStyle = right ? 'rgba(255,228,182,.14)' : 'rgba(255,228,182,.05)';
  poly(0, 0.2);
}
// A slab with its top's middle line at (x .. x + w, y), seen from vx. o: { rot, alpha }.
export function drawPlate(g, vx, P, x, y, o = {}) {
  const w = P.w;
  g.save();
  if (o.alpha !== undefined) g.globalAlpha *= clamp01(o.alpha);
  if (o.rot) {
    g.translate(x + w / 2, y + 14);
    g.rotate(o.rot);
    g.translate(-x - w / 2, -y - 14);
  }
  // sx: stretched across from its left end (Area 10's end, lastplate.js); the vanishing point moved to match, so its sides stay true.
  if (o.sx && o.sx !== 1) {
    g.translate(x, 0);
    g.scale(o.sx, 1);
    g.translate(-x, 0);
    vx = x + (vx - x) / o.sx;
  }
  if (!o.noHalo) onPlane(g, vx, -DZ, () => g.drawImage(P.halo, x - 45 - 3, y + P.yt - 30 + 3, w + 90, P.foot + 90));
  if (vx > x + w) plateSide(g, vx, P, x, y, true);
  else if (vx < x) plateSide(g, vx, P, x, y, false);
  const n = 16;
  const kk = P.top.height / D;
  for (let j = 0; j < n; j++) {
    const t0 = (j * D) / n;
    const t1 = ((j + 1) * D) / n;
    const s = sOf(DZ - (t0 + t1) / 2);
    const y0 = VY + (y - VY) * sOf(DZ - t0);
    const y1 = VY + (y - VY) * sOf(DZ - t1);
    g.drawImage(P.top, 0, t0 * kk, P.top.width, (t1 - t0) * kk, vx + (x - 2 - vx) * s, y0, (w + 4) * s, y1 - y0 + 0.6);
  }
  onPlane(g, vx, DZ - 3, () => g.drawImage(P.tuft, x - 10, y - 36, w + 20, 40));
  onPlane(g, vx, -DZ, () => g.drawImage(P.front, x - 2, y + P.yt, w + 4, P.H - P.yt));
  g.restore();
}

// ---------- The backdrop ----------
// Area 9's hall behind, its floors gone (`hide`), drawn from what the camera shows (eye, in the fight's numbers).
export function drawHallBack(g, eye, now, hide = hideOpen) {
  g.save();
  g.translate(-HALL_DX, 0);
  drawMossWorld(g, { l: eye.l + HALL_DX, t: eye.t, w: eye.w, h: eye.h }, null, now, null, hide);
  g.restore();
}
// The roof, over everyone; until: nothing starting right of it (Area 11's gate).
export function drawHallNear(g, eye, until = Infinity) {
  g.save();
  g.translate(-HALL_DX, 0);
  drawMossNear(g, { l: eye.l + HALL_DX, t: eye.t, w: eye.w, h: eye.h }, until + HALL_DX);
  g.restore();
}
// The drop: the wall and the pillars going down into the dark, a far floor of spires deep under it, a cold mist low in it.
const ABYSS = [-800, 300, 2560, 520];
const abyssSprite = () =>
  sprite('hallabyss', ABYSS, (g) => {
    const [ax, ay, aw, ah] = ABYSS;
    const r = seeded(1010);
    // Spires far down, barely lighter than the dark round them.
    for (const [row, tone, base] of [[0, [26, 34, 34], 640], [1, [16, 22, 22], 700]]) {
      for (let x = ax + r() * 80; x < ax + aw; x += 60 + r() * 120) {
        const w = 12 + r() * 26 + row * 8;
        const h = 70 + r() * 150;
        const lean = (r() - 0.5) * 16;
        g.fillStyle = rgb(tone);
        g.beginPath();
        g.moveTo(x - w, base + 90);
        g.quadraticCurveTo(x - w * 0.4, base - h * 0.5, x + lean, base - h);
        g.quadraticCurveTo(x + w * 0.5, base - h * 0.45, x + w, base + 90);
        g.fill();
        curve(g, rgb(blend(tone, [120, 130, 110], 0.18)), 1.2, x + lean, base - h + 3, x + w * 0.3, base - h * 0.5, x + w * 0.6, base);
      }
    }
    // The dark itself: from nothing at the hall's old floor down to near black.
    g.fillStyle = vgrad(g, ay, ay + ah, [[0, 'rgba(3,6,6,0)'], [0.2, 'rgba(3,6,6,.32)'], [0.42, 'rgba(3,6,6,.74)'], [0.62, 'rgba(2,4,4,.93)'], [1, 'rgba(1,2,2,1)']]);
    g.fillRect(ax, ay, aw, ah);
    // A cold mist lying low in it, in long soft banks.
    for (let k = 0; k < 18; k++) puff(g, '120,140,132', ax + r() * aw, 470 + r() * 40, 160 + r() * 200, 0.07 + r() * 0.05, 14 + r() * 10);
  });
export const drawAbyss = (g) => stamp(g, abyssSprite());
// Banks of mist drifting through it (films; the fight keeps the baked banks).
export function drawAbyssMist(g, eye, now) {
  for (let i = 0; i < 7; i++) {
    const span = eye.w + 600;
    const x = eye.l - 300 + ((((i * 0.37 * span + now * (0.006 + (i % 3) * 0.003)) % span) + span) % span);
    puff(g, '132,152,142', x, 452 + (i % 3) * 18 + Math.sin(now / 2300 + i) * 6, 170 + (i % 2) * 70, 0.06, 13);
  }
}

// ---------- Light (the War Room's way) ----------
// The cave's own light where the fight is (Area 9's colours), dark low in the drop; lamps, the light that finds each slab and the shade
// under it laid over that each frame on a small map, which is multiplied over the world and everyone in it; warm light added over that.
const LK = 0.25;
const AMB = [-800, -500, 2560, 1300];
let amb = null;
function ambient() {
  if (amb) return amb;
  const [bx, by, bw, bh] = AMB;
  const c = canvas(bw * LK, bh * LK);
  const m = c.getContext('2d');
  m.scale(LK, LK);
  m.translate(-bx, -by);
  const stop = (y, col) => [clamp01((y - by) / bh), rgb(col)];
  m.fillStyle = vgrad(m, by, by + bh, [stop(by, [70, 82, 84]), stop(-40, [86, 100, 100]), stop(80, [132, 146, 138]), stop(250, [150, 162, 152]), stop(400, [128, 140, 132]), stop(470, [62, 72, 72]), stop(560, [30, 36, 38]), stop(by + bh, [16, 20, 22])]);
  m.fillRect(bx, by, bw, bh);
  // The far cavern's glow through the opening behind the middle; darker out to either side.
  glow(m, '196,214,190', 470, 170, 420, 0.35, 320);
  glow(m, '40,48,50', -420, 200, 420, 0.5, 560);
  glow(m, '40,48,50', 1380, 200, 420, 0.5, 560);
  const s = canvas(c.width, c.height);
  const sg = s.getContext('2d');
  sg.filter = 'blur(6px)';
  sg.drawImage(c, 0, 0);
  return (amb = s);
}
let M = null;
let A = null;
// lamps: [x, y, k] (k its strength, flickering); slabs: [x, y, w].
export function drawHallLight(g, eye, lamps, slabs) {
  const w = Math.ceil(eye.w * LK) + 2;
  const h = Math.ceil(eye.h * LK) + 2;
  if (!M || M.width !== w || M.height !== h) {
    M = canvas(w, h);
    A = canvas(w, h);
  }
  const m = M.getContext('2d');
  const a = A.getContext('2d');
  const [bx, by] = AMB;
  for (const c of [m, a]) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
  }
  m.drawImage(ambient(), (eye.l - bx) * LK, (eye.t - by) * LK, w, h, 0, 0, w, h);
  a.fillStyle = '#000';
  a.fillRect(0, 0, w, h);
  for (const c of [m, a]) {
    c.scale(LK, LK);
    c.translate(-eye.l, -eye.t);
  }
  // Each slab: the shade it throws on the wall and the dark under it, then enough light on it to see a fighter by.
  for (const [x, y, sw] of slabs) {
    glow(m, '40,48,56', x + sw / 2, y + 34, sw * 0.66, 0.5, 22);
    glow(m, '34,40,46', x + sw / 2 - 14, y + 90, sw * 0.8, 0.3, 50);
  }
  for (const [x, y, sw] of slabs) glow(m, '214,222,206', x + sw / 2, y - 22, sw * 0.62 + 30, 0.6, 46);
  a.globalCompositeOperation = 'lighter';
  for (const [x, y, k] of lamps) {
    glow(m, '236,214,176', x, y + 40, 250 * k, 0.66, 230 * k);
    glow(m, '246,232,204', x, y, 100 * k, 0.72, 90 * k);
    glow(a, '255,138,52', x, y + 30, 220 * k, 0.2 * k, 200 * k);
    glow(a, '255,170,84', x, y, 84 * k, 0.24 * k, 74 * k);
    // A warm pool on every slab near it.
    for (const [sx, sy, sw] of slabs) {
      const d = Math.hypot(sx + sw / 2 - x, sy - y);
      if (d < 330) glow(a, '255,170,90', sx + sw / 2, sy, sw * 0.7, 0.2 * k * (1 - d / 330), 10);
    }
  }
  for (const c of [m, a]) c.setTransform(1, 0, 0, 1, 0, 0);
  // The corners down, in the same small map (one full-screen pass fewer than drawing it over the top).
  m.drawImage(vig(), 0, 0, eye.w * LK, eye.h * LK);
  g.globalCompositeOperation = 'multiply';
  g.drawImage(M, 0, 0, w, h, eye.l, eye.t, w / LK, h / LK);
  // The warm light is black away from the lamps: only the boxes round them are added (a screen of pixels saved a frame).
  g.globalCompositeOperation = 'lighter';
  // Boxes that overlap are split at the middle of the overlap, so no pixel is added twice (it would show as a band).
  const boxes = lamps.map(([x, y, k]) => [x - 340 * k, Math.min(y - 260 * k), x + 340 * k, y + 300 * k]).sort((p, q) => p[0] - q[0]);
  for (let i = 1; i < boxes.length; i++) {
    const p = boxes[i - 1];
    const q = boxes[i];
    if (q[0] < p[2] && q[1] < p[3] && p[1] < q[3]) {
      // Overlapping in y too: one box from both's top to both's bottom over the overlap's width, then each keeps its own side.
      const top = Math.min(p[1], q[1]);
      const bot = Math.max(p[3], q[3]);
      const mid = (q[0] + p[2]) / 2;
      p[1] = q[1] = top;
      p[3] = q[3] = bot;
      p[2] = mid;
      q[0] = mid;
    }
  }
  for (const [l0, t0, r0, b0] of boxes) {
    const l = Math.max(eye.l, l0);
    const t = Math.max(eye.t, t0);
    const r = Math.min(eye.l + eye.w, r0);
    const b = Math.min(eye.t + eye.h, b0);
    if (r > l && b > t) g.drawImage(A, (l - eye.l) * LK, (t - eye.t) * LK, (r - l) * LK, (b - t) * LK, l, t, r - l, b - t);
  }
  g.globalCompositeOperation = 'source-over';
}
// Where the pillars' lamps are seen from vx (they're on the pillars' plane), and how bright they burn now.
export const ribLamps = (vx, now, k = 1) =>
  RIB_LAMPS.map(([x, y]) => {
    const fx = x - HALL_DX;
    const s = sOf(RIB_Z);
    return [vx + (fx - vx) * s, VY + (y - 2 - VY) * s, k * (0.84 + 0.1 * Math.sin(now / 83 + x) * Math.sin(now / 31 + y) + 0.06 * Math.sin(now / 410 + x))];
  });
// Their flames and tight halos, behind the living.
export function drawLampCores(g, lamps) {
  g.globalCompositeOperation = 'lighter';
  for (const [x, y, k] of lamps) {
    puff(g, '255,178,90', x, y, 44 * k, 0.32);
    puff(g, '255,226,160', x, y, 14 * k, 0.66);
    puff(g, '255,246,220', x, y, 5 * k, 0.9);
  }
  g.globalCompositeOperation = 'source-over';
}

// ---------- The fight ----------
// The arena's picture (art.js bakeArena): the backdrop, the drop, and unless `bare` the slabs where the first layout has them.
// The sharpness the arena's slabs were baked at; its film draws them at the same, so its last frame is the fight's first.
let HQ = 1.5;
export const hallQ = () => HQ;
export function bakeMossHall(g, view, left, top, wide, tall, bare) {
  openHall(true);
  HQ = sharpOf(g);
  const eye = { l: left, t: top, w: wide, h: tall };
  const vx = view.l + view.w / 2;
  g.fillStyle = '#0a1111';
  g.fillRect(left, top, wide, tall);
  g.save();
  g.translate(-HALL_DX, 0);
  // Its own vanishing point: the view's middle, not the bake's (it carries extra for the shake).
  drawMossWorld(g, { l: vx + HALL_DX - wide / 2, t: top, w: wide, h: tall }, null, 0, null, hideOpen);
  g.restore();
  drawAbyss(g);
  void eye;
  if (!bare) drawSlabs(g, vx, SLOTS.map((p, i) => [i, p.x, p.y]), sharpOf(g));
}
// [slot, x, y, o] each, higher (further back) first.
export function drawSlabs(g, vx, list, q) {
  for (const [i, x, y, o] of [...list].sort((a, b) => a[2] - b[2])) drawPlate(g, vx, slotArt(i, q), x, y, o);
}
let liveQ = 1;
// What moves over the baked arena: the lamps' flames, the drop's mist.
export function drawHallLive(g, view, now) {
  liveQ = sharpOf(g);
  drawLampCores(g, ribLamps(view.l + view.w / 2, now));
}
// The grove shifting (`gv` from the room, t its clock with the half step): the slabs drawn live where the room has them, shuddering in
// the wind-up, sinking into the dark or rising out of it; the marks of where each will lock.
export function drawHallSlabs(g, view, gv, t, now) {
  const vx = view.l + view.w / 2;
  const warn = t < GROVE_WARN ? t / GROVE_WARN : 0;
  const u = clamp01((t - GROVE_WARN) / GROVE_MOVE);
  const flying = u > 0 && u < 1;
  const list = [];
  // Sinking Slab and The Last Stone (Dec 9): a slab sinking on its own clock, half a step behind the room like the rest.
  const half = t - gv.t;
  const marked = [];
  for (let i = 0; i < SLOTS.length; i++) {
    let at = slabAt(gv.f, gv.to, i, t);
    if (!at) continue;
    const sk = gv.sk?.find((k) => k[0] === i);
    if (sk) {
      const st = Math.max(0, sk[1] + half);
      const y = slabY(st, sk[2], at.y);
      if (st < SLAB_WARN) marked.push([at, st / SLAB_WARN]);
      // Shuddering in the warning, the grit off its underside thickening.
      const shake = st < SLAB_WARN ? Math.sin(now / 16 + i * 1.7) * 2.2 * Math.min(1, (st / SLAB_WARN) * 1.5) : 0;
      if (st < SLAB_WARN + 10 || y !== at.y) {
        for (let k = 0; k < 4; k++) {
          const v = ((now / 600 + k / 4 + i * 0.37) % 1 + 1) % 1;
          g.fillStyle = `rgba(150,136,104,${(0.6 * (1 - v)).toFixed(3)})`;
          g.fillRect(at.x + 10 + h2(k, i) * (at.w - 20), y + 24 + v * 70, 1.6, 1.6);
        }
      }
      at = { ...at, x: at.x + shake, y };
      list.push([i, at.x, y, { rot: 0, alpha: 1 - clamp01((y - 440) / 150) }]);
      continue;
    }
    const from = GROVE_FORMS[gv.f][i];
    const to = GROVE_FORMS[gv.to][i];
    const goes = t < GROVE_END && from && (!to || to.x !== from.x || to.y !== from.y);
    const shake = goes && warn ? Math.sin(now / (to ? 26 : 16) + i * 1.7) * (to ? 1.1 : 2.2) * Math.min(1, warn * 1.5) : 0;
    const rot = flying && from && to ? Math.sin(Math.PI * u) * Math.sign(to.x - from.x) * 0.03 : 0;
    // Sinking it goes into the dark; rising it comes out of it.
    const alpha = 1 - clamp01((at.y - 440) / 150);
    list.push([i, at.x + shake, at.y, { rot, alpha }]);
    // Grit off the underside of whatever moves.
    if ((goes && warn > 0.2) || (flying && from && to)) {
      for (let k = 0; k < 3; k++) {
        const v = ((now / 700 + k / 3 + i * 0.37) % 1 + 1) % 1;
        g.fillStyle = `rgba(150,136,104,${(0.6 * (1 - v)).toFixed(3)})`;
        g.fillRect(at.x + 10 + h2(k, i) * (at.w - 20), at.y + 24 + v * 70, 1.6, 1.6);
      }
    }
  }
  drawSlabs(g, vx, list, liveQ);
  // Its mark: the slab outlined in cream, pulsing faster as it comes.
  if (marked.length) {
    g.save();
    g.strokeStyle = CREAM;
    g.lineWidth = 2;
    for (const [at, w] of marked) {
      g.globalAlpha = (0.5 + 0.4 * Math.sin(now / (120 - w * 70))) * Math.min(1, w * 4);
      g.beginPath();
      g.roundRect(at.x - 3, at.y - 2, at.w + 6, 26, 5);
      g.stroke();
    }
    g.restore();
  }
  if (t >= GROVE_END) return list;
  const show = warn ? Math.min(1, warn * 3) : 1 - u;
  g.save();
  g.strokeStyle = CREAM;
  g.lineWidth = 1.4;
  g.setLineDash([6, 5]);
  for (let i = 0; i < SLOTS.length; i++) {
    const from = GROVE_FORMS[gv.f][i];
    const to = GROVE_FORMS[gv.to][i];
    if (!to || (from && from.x === to.x && from.y === to.y)) continue;
    g.globalAlpha = show * (0.45 + 0.25 * Math.sin(now / 140 + i));
    g.beginPath();
    g.roundRect(to.x, to.y + 1, to.w, 20, 4);
    g.stroke();
  }
  g.restore();
  return list;
}
// Over everyone: the roof, the light, the lamps' halos, spores, the corners down. slabs: where they are now ([x, y, w]); lamps: as ribLamps.
const vig = () =>
  sprite('hallvig', [0, 0, 256, 144], (g) => {
    const f = g.createRadialGradient(128, 70, 40, 128, 70, 166);
    f.addColorStop(0, 'rgba(2,5,5,0)');
    f.addColorStop(0.55, 'rgba(2,5,5,.24)');
    f.addColorStop(1, 'rgba(2,5,5,.72)');
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 144);
  });
export function drawHallOver(g, eye, now, slabs, lamps, until) {
  drawHallNear(g, eye, until);
  drawHallLight(g, eye, lamps, slabs);
  g.globalCompositeOperation = 'lighter';
  for (const [x, y, k] of lamps) puff(g, '255,140,60', x, y + 8, 120 * k, 0.1);
  // Spores drifting, each its own way.
  worldMotes(g, eye.l, eye.t, eye.w, eye.h, now, 130, 0.00002, (k) => `rgba(196,206,120,${(0.36 * k).toFixed(3)})`);
  g.globalCompositeOperation = 'source-over';
}
export const formSlabs = () => SLOTS.map((p) => [p.x, p.y, p.w]);
