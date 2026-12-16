// Area 13's Garage, what moves (Dec 10, later, Adrian's list; the room itself is garage.js's): everything eased between the rules' steps
// (`smooth`); the forklift on its body (pitch, hop, mast swing, wheels); the racks a bay at a time, every piece falling on its own
// (debris.js); the junk the forklift goes through, every piece flying; the men (working, firing, running for it, thrown, run over); the
// end door; the reward room's chest and grate, and the drop. Drawn in the room's frame (x from its left, y up from
// the sill negative), between the train and the light. Mine, unseen: every look, timing and number.
import { canvas, glow, seeded, keycap } from './paint.js';
import { TAU, INKD, ell, poly, seg, panel, contact, drum, crate, box, rivet, wear, sackPile } from './clockwh.js';
import { folkBody } from './folk.js';
import { stampSoldier } from './clockart.js';
import { STATES } from './sniper.js';
import { ROOM_BACK, ROOM_FRONT } from './depth.js';
import { BAY, BAY_DECKS, BAY_JUNK, GFORK, JUNK, MEN, dockFloor } from './clockmap.js';
const EMPTY = typeof location !== 'undefined' && new URLSearchParams(location.search).has('empty');
import { createDebris } from './debris.js';
// climb.js loads late: a static import here reorders the module graph and rescue.js reads art.js's LAVA_Y before it's set (the same as
// garage.js's mechbody.js). Only the grate's drop needs it, long after the page loads.
let hero = null;
import('./climb.js').then((m) => (hero = m.hero));

const B = ROOM_BACK;
const F = ROOM_FRONT;
const W = BAY.w;
const STEP = 1000 / 30;
const BLOOD = ['#c81e26', '#a0121a', '#6e0a10'];
const h2 = (a, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const ease = (u) => u * u * (3 - 2 * u);
const mix = (a, b, u) => a + (b - a) * u;

// ---------- Between the rules' steps ----------
// The rules send their state 30 times a second; every number drawn is eased from the step before to this one over the step's time (the
// same as you are, client.js `ownPosition`), so nothing jumps on a 60 or 144 Hz screen. Ages ease too (a count of steps since).
let gWas = null;
let gNow = null;
let gAt = 0;
let gMix = null;
let gMixAt = -1;
const lerp = (a, b, u, cap) => (typeof a !== 'number' || typeof b !== 'number' || Math.abs(b - a) > cap ? b : a + (b - a) * u);
const age = (p, q, u) => (q < 0 || p === undefined || p < 0 || q < p ? q : p + (q - p) * u);
export function smooth(gr, now) {
  if (!gr) return null;
  if (gr !== gNow) [gWas, gNow, gAt] = [gNow, gr, now];
  if (gMixAt === now && gMix?.src === gr) return gMix;
  const a = gWas;
  const u = clamp01((now - gAt) / STEP);
  const o = { ...gr, src: gr };
  if (a) {
    // x, lift, speed, floor, pitch, hop, mast (a retry jumps: no easing over a big change).
    o.f = gr.f.map((v, i) => lerp(a.f?.[i], v, u, [80, 60, 99, 40, 300, 99, 400][i]));
    o.j = gr.j.map((v, i) => age(a.j?.[i], v, u));
    o.k = gr.k.map((d, i) => d.map((s, n) => s.map((v, m) => age(a.k?.[i]?.[n]?.[m], v, u))));
    o.m = gr.m.map((m, i) => {
      const p = a.m?.[i];
      if (!p || p[5] !== m[5]) return m;
      return m.map((v, k) => (k === 0 || k === 7 || k === 8 ? lerp(p[k], v, u, 60) : k === 9 ? lerp(p[k], v, u, 300) : k === 6 ? age(p[k], v, u) : v));
    });
    if (gr.e && a.e) o.e = [age(a.e[0], gr.e[0], u), lerp(a.e[1], gr.e[1], u, 99), age(a.e[2], gr.e[2], u), gr.e[3]];
    if (gr.rw && a.rw) o.rw = [gr.rw[0], age(a.rw[1], gr.rw[1], u), gr.rw[2], age(a.rw[3], gr.rw[3], u)];
    if (gr.dn && a.dn) o.dn = [gr.dn[0], age(a.dn[1], gr.dn[1], u), lerp(a.dn[2], gr.dn[2], u, 400)];
    o.bk = lerp(a.bk, gr.bk, u, 99);
  }
  gMix = o;
  gMixAt = now;
  return o;
}

// ---------- Small pictures, baked once ----------
const SPR = new Map();
// A piece's picture, centred on its middle (w by h, `pad` round it for its edge), at twice its size.
function spr(key, w, h, paint, pad = 3) {
  let e = SPR.get(key);
  if (e) return e;
  const pw = w + pad * 2;
  const ph = h + pad * 2;
  const c = canvas(Math.ceil(pw * 2), Math.ceil(ph * 2));
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.translate(pw / 2, ph / 2);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  paint(g, w, h);
  e = { c, w: pw, h: ph };
  SPR.set(key, e);
  return e;
}
const WOOD = ['#a47a48', '#6c4a28', '#865f36', '#7a5530'];
const CARD = ['#b08a58', '#8a6a40', '#c8a46e', '#6e5232'];
// A board: its face in planks' grain, nail heads at its ends, a lit top edge.
const board = (tone, seed) => (g, w, h) => {
  panel(g, -w / 2, -h / 2, w, h, tone, 1, 0.8);
  const r = seeded(seed);
  for (let k = 0; k < 2; k++) seg(g, 'rgba(40,24,10,.35)', 0.8, [[-w / 2 + 3, -h / 2 + h * (0.35 + k * 0.3)], [w / 2 - 3, -h / 2 + h * (0.35 + k * 0.3) + (r() - 0.5) * 2]]);
  for (const x of [-w / 2 + 4, w / 2 - 4]) ell(g, '#2a2420', x, 0, 1.1, 1.1);
  // A split end on a broken board.
  if (r() < 0.6) poly(g, INKD, [[w / 2 - 1, -h / 2], [w / 2 + 2, -h / 4], [w / 2 - 2, 0], [w / 2 + 3, h / 4], [w / 2 - 1, h / 2]]);
};
const carton = (tone) => (g, w, h) => {
  panel(g, -w / 2, -h / 2, w, h, tone, 1, 0.8);
  box(g, 'rgba(230,220,190,.5)', -2, -h / 2, 4, h, 0);
  seg(g, 'rgba(40,26,12,.4)', 1, [[-w / 2 + 3, -h / 2 + 4], [w / 2 - 3, -h / 2 + 4]]);
};
const wholeCrate = (tone, seed) => (g, w, h) => crate(g, -w / 2, -h / 2 + 4, w - 8, h - 6, seed, tone);
const tyre = (g, w) => {
  const r = w / 2;
  ell(g, INKD, 0, 0, r + 1.6, r + 1.6);
  ell(g, '#24211e', 0, 0, r, r);
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * TAU;
    seg(g, '#100e0c', 2.2, [[Math.cos(a) * (r - 4), Math.sin(a) * (r - 4)], [Math.cos(a) * r, Math.sin(a) * r]]);
  }
  ell(g, '#3a3630', 0, 0, r * 0.62, r * 0.62);
  ell(g, '#77726a', 0, 0, r * 0.42, r * 0.42);
  ell(g, '#2a2724', 0, 0, r * 0.14, r * 0.14);
  for (let k = 0; k < 5; k++) rivet(g, Math.cos((k / 5) * TAU) * r * 0.28, Math.sin((k / 5) * TAU) * r * 0.28, 1.2);
  ell(g, 'rgba(255,240,210,.14)', -r * 0.35, -r * 0.45, r * 0.4, r * 0.16, -0.5);
};
const tin = (tone) => (g, w, h) => {
  box(g, INKD, -w / 2 - 1.2, -h / 2 - 1.2, w + 2.4, h + 2.4, 2);
  box(g, '#8a8680', -w / 2, -h / 2, w, h, 1.5);
  box(g, tone, -w / 2, -h / 2 + h * 0.3, w, h * 0.45, 0);
  ell(g, '#b8b2a8', 0, -h / 2, w / 2, 1.6);
  seg(g, 'rgba(255,255,255,.3)', 1, [[-w / 2 + 2, -h / 2 + 2], [-w / 2 + 2, h / 2 - 2]]);
};
const sack = (g, w, h) => {
  g.fillStyle = INKD;
  g.beginPath();
  g.ellipse(0, 0, w / 2 + 1.4, h / 2 + 1.4, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#b8a27a';
  g.beginPath();
  g.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU);
  g.fill();
  ell(g, 'rgba(255,240,210,.22)', -w * 0.12, -h * 0.22, w * 0.3, h * 0.16);
  ell(g, 'rgba(40,26,12,.3)', w * 0.1, h * 0.22, w * 0.34, h * 0.14);
  seg(g, '#6a5a3e', 1.6, [[w / 2 - 3, -2], [w / 2 + 1, 2]]);
  box(g, '#3a2a18', -6, -2, 12, 4, 1);
};
const drawer = (g, w, h) => {
  panel(g, -w / 2, -h / 2, w, h, '#8a2a20', 1.5);
  box(g, '#c8c0b0', -5, -1, 10, 2, 0.8);
};
const spanner = (g, w) => {
  seg(g, INKD, 5, [[-w / 2 + 4, 0], [w / 2 - 4, 0]]);
  seg(g, '#9a9a96', 2.6, [[-w / 2 + 4, 0], [w / 2 - 4, 0]]);
  ell(g, INKD, w / 2 - 3, 0, 4.4, 4.4);
  ell(g, '#9a9a96', w / 2 - 3, 0, 3, 3);
  ell(g, INKD, w / 2 - 1.6, 0, 1.6, 2);
};
const hammer = (g, w) => {
  seg(g, INKD, 4.4, [[-w / 2, 0], [w / 2 - 6, 0]]);
  seg(g, '#8a6438', 2.4, [[-w / 2, 0], [w / 2 - 6, 0]]);
  box(g, INKD, w / 2 - 9, -6, 8, 12, 1.5);
  box(g, '#6a6e72', w / 2 - 8, -5, 6, 10, 1);
};
const shell = (burnt) => (g, w, h) => {
  box(g, INKD, -w / 2 - 1.4, -h / 2 - 1.4, w + 2.8, h + 2.8, 5);
  box(g, burnt ? '#2a1a16' : '#a8322a', -w / 2, -h / 2, w, h, 4);
  for (const k of [-0.2, 0.2]) box(g, INKD, -w / 2 - 1, h * k - 2, w + 2, 4, 2);
  if (burnt) poly(g, '#0c0806', [[w / 2, -h / 2 + 4], [w / 2 - 9, -h / 2 + 12], [w / 2 - 3, -h / 2 + 18], [w / 2 - 10, -h / 2 + 26], [w / 2, -h / 2 + 30]]);
};

// ---------- The debris (debris.js) ----------
// A hard landing raises a puff of the floor's dust, bigger for a bigger piece.
const puff = (g, p) => {
  const u = p.age / p.life;
  g.globalAlpha = 0.5 * (1 - u);
  g.fillStyle = '#8a7a64';
  g.beginPath();
  g.ellipse(0, -u * 6, p.w * (0.4 + u * 0.9), p.w * (0.14 + u * 0.22), 0, 0, TAU);
  g.fill();
  g.globalAlpha = 1;
};
const deb = createDebris((p, v, x, y) => {
  if (p.life || p.w < 16 || deb.list.length > 420) return;
  const s = Math.min(1, v / 700) * Math.min(1.6, p.w / 40);
  for (let k = 0; k < 2; k++) deb.add({ x: x + (k ? 8 : -8), y: y - 2, w: 14 + 16 * s, h: 2, vx: (k ? 30 : -30) * s, vy: -10, e: 0, mu: 1, life: 520 + 200 * s, layer: p.layer, z: p.z, paint: puff, tag: 'dust' });
});
let debAt = null;
// The forklift's tops as floors for what falls on it (its guard, its body, its forks), moving with it.
function forkTops(f) {
  const [x, lift, v10, y, , b10] = f;
  const yy = y + b10 / 10;
  const vx = (v10 / 10) * 30;
  return [{ x0: x - 30, x1: x + 24, y: yy - 108, vx }];
}
// Its forks through what lies in their way: each piece kicked on ahead once, tumbling; the next time, it goes under it.
function plough(f) {
  const [x, , v10] = f;
  const v = (v10 / 10) * 30;
  if (v < 30) return;
  for (const p of deb.list) {
    if (p.life || p.plough || p.x < x + 48 || p.x > x + 120 || p.y < -38 + p.z) continue;
    // Once: kicked on and up off the fork tips; the next time it reaches it, it rolls over it.
    p.plough = 1;
    p.vx = Math.max(p.vx, v * 1.35 + 50);
    p.vy = -120 - h2(p.x, p.w) * 150;
    p.va = p.round ? p.vx / (p.w / 2) : p.va + (h2(p.w, p.x) - 0.5) * 6;
    p.sleep = 0;
  }
  // Long left behind: gone (the room's far back).
  for (let i = deb.list.length - 1; i >= 0; i--) if (deb.list[i].x < x - 2200) deb.list.splice(i, 1);
}

// ---------- The racks (Dec 10, later, Adrian: "like Area 1's snow, bit by bit, one by one"; scary, real) ----------
// Each bay is its own pieces: the planks you run on (split where they were laid), the gold beams front and back, the lower beams, the
// shelf's plate, the stock on it; each post front and back. Standing, a bay that lost its post sags about the one still under it
// (turning about its top), creaking, grit sifting off it, the stock sliding off its low end one by one; when it breaks loose its pieces go
// into the debris as they were, carrying the turn, and fall and land each its own way. A post knocked out goes with the forklift's push,
// its foot kicked on, its top falling back.
const SAG = 0.085;
// (Made on first use: they need what's defined below.)
let BAYS_ = null;
const bays = () => (BAYS_ ??= BAY_DECKS.map((d, i) => d.posts.slice(1).map((b, n) => bayParts(i, n))));
function bayParts(i, n) {
  const d = BAY_DECKS[i];
  const a = d.posts[n];
  const b = d.posts[n + 1];
  const L = b - a;
  const y = d.y;
  const low = Math.round(y * 0.48);
  const r = seeded(700 + i * 31 + n * 7);
  const parts = [];
  const add = (k, w, h, x, cy, layer, z, paint, opt = {}) => parts.push({ k, w, h, x, y: cy, layer, z, img: spr(`${k}${i}.${n}.${parts.length}`, w, h, paint), ...opt });
  // The shelf's plate and the stock on it (behind the forklift: between the frames).
  add('plate', L - 6, F - B - 4, a + L / 2, low + B + (F - B - 4) / 2, 'back', 0, (g, w, h) => {
    poly(g, INKD, [[-w / 2 - 1, -h / 2 - 1], [w / 2 + 1, -h / 2 - 1], [w / 2 + 1, h / 2 + 1], [-w / 2 - 1, h / 2 + 1]]);
    poly(g, '#3a3632', [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]);
    seg(g, 'rgba(255,240,210,.12)', 1, [[-w / 2, -h / 2 + 1], [w / 2, -h / 2 + 1]]);
  });
  for (let x = a + 10 + r() * 8; x < b - 30; ) {
    const bw = Math.round(22 + r() * 18);
    const bh = Math.round(18 + r() * 22);
    if (x + bw > b - 6) break;
    const tone = r() < 0.3 ? WOOD[Math.floor(r() * 4)] : CARD[Math.floor(r() * 4)];
    const seed = Math.floor(r() * 999);
    add('stock', bw, bh, x + bw / 2, low - 2 - bh / 2, 'back', 0, tone === CARD[0] || CARD.includes(tone) ? carton(tone) : wholeCrate(tone, seed), { stock: true, e: 0.15 });
    x += bw + 6 + r() * 12;
  }
  // The beams: the back ones behind the forklift, the front ones before it.
  const beam = (tone, h, k) => (g, w) => {
    panel(g, -w / 2, -h / 2, w, h, tone, 1, 0.8);
    if (k) {
      box(g, '#1a1816', -w / 2, h / 2 - 2, w, 2, 0);
      seg(g, 'rgba(255,240,200,.4)', 1, [[-w / 2 + 2, -h / 2 + 0.5], [w / 2 - 2, -h / 2 + 0.5]]);
    }
  };
  add('beamB', L - 2, 7, a + L / 2, y + B + 4.5, 'back', B, beam('#6e5220', 7, 0), { e: 0.3 });
  add('lowB', L - 2, 7, a + L / 2, low + B - 2, 'back', B, beam('#6e5220', 7, 0), { e: 0.3 });
  add('lowF', L - 2, 9, a + L / 2, low + F - 1.5, 'front', F, beam('#b8862a', 9, 1), { e: 0.3 });
  add('beamF', L - 2, 9, a + L / 2, y + F + 1.5, 'front', F, beam('#b8862a', 9, 1), { e: 0.3 });
  // The tops of its posts: its left one's (the last bay its right one's too), hanging from its beams.
  for (const k of n === d.posts.length - 2 ? [n, n + 1] : [n]) for (const fr of [false, true]) parts.push({ k: 'upper', ...postSeg(i, k, fr, 1), e: 0.3, mu: 0.5 });
  // The planks you run on, their top seen (the room's depth) and their front edge; split where they were laid.
  const sp = Math.round(a + L * (0.36 + r() * 0.28));
  for (const [x0, x1] of [[a, sp], [sp, b]]) {
    const w = x1 - x0;
    const h = F - B + 6;
    const seed = Math.floor(r() * 999);
    add('plank', w, h, x0 + w / 2, y + B + h / 2, 'front', 0, (g) => {
      const t = -h / 2;
      poly(g, INKD, [[-w / 2 - 1, t - 1], [w / 2 + 1, t - 1], [w / 2 + 1, h / 2 + 1], [-w / 2 - 1, h / 2 + 1]]);
      poly(g, '#8a6a44', [[-w / 2, t], [w / 2, t], [w / 2, t + (F - B)], [-w / 2, t + (F - B)]]);
      const q = seeded(seed);
      for (let x = -w / 2 + 14 + q() * 16; x < w / 2 - 6; x += 20 + q() * 22) seg(g, 'rgba(40,26,12,.4)', 1, [[x, t], [x - 2, t + (F - B)]]);
      g.fillStyle = 'rgba(0,0,0,.22)';
      g.fillRect(-w / 2, t, w, (F - B) * 0.4);
      box(g, '#5e4428', -w / 2, t + (F - B), w, 6, 1);
      seg(g, 'rgba(255,236,200,.5)', 1.2, [[-w / 2, t + (F - B) + 0.5], [w / 2, t + (F - B) + 0.5]]);
      wear(g, -w / 2, t, w, F - B, q, w / 18);
    }, { e: 0.18, mu: 0.7, rides: true });
  }
  return parts;
}
// A post, front (`f`) or back, in two lengths (Dec 10, later: a knocked rack upright goes at its foot; what's over the lower beam hangs
// from the beams and comes down with its bay): `seg` 0 its foot, floor to the lower beam; 1 the rest, up to the deck. Punched, a lit edge.
const lowOf = (i) => Math.round(BAY_DECKS[i].y * 0.48);
function postSeg(i, k, f, part) {
  const d = BAY_DECKS[i];
  const z = f ? F : B;
  const top = part ? d.y + z + (f ? 0 : 2) : lowOf(i) + z;
  const bot = part ? lowOf(i) + z : z;
  const h = bot - top;
  const w = f ? 10 : 8;
  const img = spr(`post${i}${f ? 'f' : 'b'}${part}`, w, h, (g, pw, ph) => {
    panel(g, -pw / 2, -ph / 2, pw, ph, f ? '#2e3a44' : '#1c2328', 1, 0.8);
    if (f) {
      for (let y = -ph / 2 + 8; y < ph / 2 - 6; y += 14) box(g, '#141a1e', -1.4, y, 2.8, 5, 1);
      seg(g, 'rgba(220,235,255,.22)', 1, [[-4, -ph / 2 + 2], [-4, ph / 2 - 2]]);
      if (!part) box(g, '#1a1816', -8, ph / 2 - 4, 16, 4, 1);
    }
  });
  return { x: d.posts[k], y: (top + bot) / 2, img, w, h, layer: f ? 'front' : 'back', z };
}
// What's been let go into the debris, per rack: posts, each bay's stock, each bay.
let rackSeen = BAY_DECKS.map((d) => ({ post: d.posts.map(() => false), stock: d.posts.slice(1).map(() => 0), bay: d.posts.slice(1).map(() => false) }));
// A bay's sag (radians, the left end down) from its steps since its post went; a shiver in it.
const sagOf = (s, now, n) => (s < 0 ? 0 : -SAG * (1 - Math.exp(-s / 5)) - Math.sin(now / 23 + n * 1.7) * 0.004 * clamp01(s / 3));
const rot = (x, y, cx, cy, a) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
};
function racks(sm, now, f) {
  const v = Math.max(3, (f[2] / 10) * 30);
  BAY_DECKS.forEach((d, i) => {
    const st = sm.k?.[i] ?? [];
    const seen = rackSeen[i];
    const nb = d.posts.length - 1;
    d.posts.forEach((px, k) => {
      const gone = (k < nb && (st[k]?.[0] ?? -1) >= 0) || (k > 0 && (st[k - 1]?.[1] ?? -1) >= 0);
      if (!gone || seen.post[k]) return;
      seen.post[k] = true;
      // Its foot kicked out by the forks: on with them, turning (a push at its foot: the middle moves on, the top goes back).
      for (const fr of [true, false]) {
        const p = postSeg(i, k, fr, 0);
        const r = h2(i * 9 + k, fr ? 1 : 2);
        deb.add({ ...p, y: p.y - 2, a: -0.05, vx: 90 + v * 0.35 + r * 60, vy: -60 - r * 40, va: -(2.6 + r * 1.6), z: p.z * (0.3 + r * 0.7), e: 0.3, mu: 0.5, tag: 'rack' });
      }
    });
    st.forEach(([sag, cut], n) => {
      const parts = bays()[i][n];
      const hx = d.posts[n + 1];
      const hy = d.y;
      const a = sagOf(sag, now, n);
      // The stock slides off its low end, one at a time, once it's tipped enough.
      const stock = parts.filter((p) => p.stock);
      while (sag >= 0 && seen.stock[n] < stock.length && (sag > 2 + seen.stock[n] * 2.5 || cut >= 0)) {
        const p = stock[seen.stock[n]++];
        const [x, y] = rot(p.x, p.y, hx, hy, a);
        deb.add({ ...p, x, y, a, vx: -40 - h2(n, seen.stock[n]) * 50, vy: 10, va: -1.2 - h2(seen.stock[n], n) * 2, tag: 'rack' });
      }
      // Grit off a sagging bay's edge.
      if (sag >= 0 && cut < 0 && Math.random() < 0.25) deb.add({ x: d.posts[n] + 6 + Math.random() * 30, y: d.y + F + 8, w: 2 + Math.random() * 2, h: 2, vx: (Math.random() - 0.5) * 20, vy: 20, layer: 'front', z: F, life: 1400, e: 0, tag: 'rack', paint: grit });
      if (cut >= 0 && !seen.bay[n]) {
        seen.bay[n] = true;
        // It goes as it was: each piece where the sag had it, moving with the turn about the post (`w` rad a second, the left end down),
        // falling; each its own spin on that.
        const w = -1.6;
        parts.forEach((p, m) => {
          if (p.stock) return;
          const [x, y] = rot(p.x, p.y, hx, hy, a);
          const rx = x - hx;
          const ry = y - hy;
          const r = h2(i * 13 + n, m);
          // The deck comes apart into its boards (its top seen only reads while it's level): three side on, across its depth.
          if (p.k === 'plank') {
            for (let q = 0; q < 3; q++) {
              const bw = Math.round(p.w * (0.8 + h2(m, q + n) * 0.2));
              const img = spr(`dk${i}.${n}.${m}.${q}`, bw, 7, board(WOOD[(q + m + n) % 4], 300 + i * 40 + n * 9 + q));
              const rq = h2(q, m + i);
              deb.add({ img, w: bw, h: 7, x: x + (rq - 0.5) * 16, y: y - 6 + q * 6, a, vx: -w * ry + (rq - 0.5) * 50, vy: w * rx + 30 + rq * 50, va: w + (rq - 0.5) * 6, z: B + ((q + 0.5) / 3) * (F - B), e: 0.2, mu: 0.6, rides: true, layer: 'front', tag: 'rack' });
            }
            return;
          }
          deb.add({ ...p, x, y, a, vx: -w * ry + (r - 0.5) * 30, vy: w * rx + 40 + r * 40, va: w + (r - 0.5) * 1.6, z: p.z * (0.4 + r * 0.6) + (h2(m, n + i) - 0.5) * 8, mu: p.mu ?? 0.6, tag: 'rack' });
        });
        // What's left of its stock goes with it.
        while (seen.stock[n] < stock.length) {
          const p = stock[seen.stock[n]++];
          const [x, y] = rot(p.x, p.y, hx, hy, a);
          deb.add({ ...p, x, y, a, vx: -60, vy: 60, va: -2, tag: 'rack' });
        }
      }
    });
  });
}
function grit(g, p) {
  g.fillStyle = 'rgba(150,120,80,.8)';
  g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
}
// The racks still up: each bay's pieces (sagged), its posts; `layer` back or front of the forklift.
function drawRacks(g, sm, now, layer) {
  BAY_DECKS.forEach((d, i) => {
    const st = sm.k?.[i] ?? [];
    const seen = rackSeen[i];
    d.posts.forEach((px, k) => {
      if (seen.post[k]) return;
      // A foot under a sagging bay shivers with it.
      const sh = (st[k]?.[0] ?? -1) >= 0 || (st[k - 1]?.[0] ?? -1) >= 0 ? Math.sin(now / 19 + k) * 0.8 : 0;
      const p = postSeg(i, k, layer === 'front', 0);
      g.drawImage(p.img.c, p.x - p.img.w / 2 + sh, p.y - p.img.h / 2, p.img.w, p.img.h);
      if (layer === 'front') contact(g, p.x, F, 26, 0.6);
    });
    st.forEach(([sag, cut], n) => {
      if (cut >= 0) return;
      const a = sagOf(sag, now, n);
      const hx = d.posts[n + 1];
      g.save();
      if (a) {
        g.translate(hx, d.y);
        g.rotate(a);
        g.translate(-hx, -d.y);
      }
      bays()[i][n].forEach((p, m) => {
        if (p.layer !== layer) return;
        if (p.stock && bays()[i][n].filter((q) => q.stock).indexOf(p) < seen.stock[n]) return;
        g.drawImage(p.img.c, p.x - p.img.w / 2, p.y - p.img.h / 2, p.img.w, p.img.h);
      });
      g.restore();
    });
  });
}

// ---------- The junk (Dec 9; Dec 10, later: more kinds, every piece flying) ----------
const JUNK_ART = {};
const WORKER = { robe: ['#3e4a58', '#28303a'], sash: '#c9a24a', hair: 'cloth' };
function junkArt(k, i) {
  const key = `${k}${i % 2}`;
  if (JUNK_ART[key]) return JUNK_ART[key];
  const { w, h } = JUNK[k];
  const c = canvas((w + 40) * 2, (h + 40) * 2);
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.translate(20, h + 20);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  contact(g, w / 2, 0, w + 14, 0.8);
  if (k === 'crate') crate(g, 0, -h + 8, w - 11, h - 8, 40 + i, '#7a5530');
  else if (k.startsWith('step')) {
    // Dec 10: the boxes up to the stacks, crates piled a jump higher each, each its own size and wood.
    const tones = ['#7a5530', '#6a4a2a', '#8a6438', '#5e4226'];
    for (let n = 0, y = 0; y < h - 1; n++) {
      const want = 50 + ((n * 3 + i) % 4) * 2;
      const ch = h - y - want < 30 ? h - y : want;
      const q = (n * 5 + i * 3) % 7;
      const cw = w - 11 - (q % 3) * 4;
      const cx = (q % 2) * 4;
      if (q === 6 && y > 0) {
        panel(g, cx, -y - ch + 4, cw, ch - 4, CARD[(n + i) % 4], 1, 0.8);
        box(g, 'rgba(230,220,190,.5)', cx + cw / 2 - 2, -y - ch + 4, 4, ch - 4, 0);
      } else {
        crate(g, cx, -y - ch + 4, cw, ch - 4, 80 + i * 13 + n * 7, tones[(n + i * 2) % 4]);
        if (q % 3 === 1) for (const sx of [0.28, 0.72]) box(g, '#1a1816', cx + cw * sx - 1.5, -y - ch + 4, 3, ch - 4, 0);
      }
      y += ch;
    }
  } else if (k === 'stack') {
    crate(g, 0, -56, w - 11, 56, 50 + i, '#7a5530');
    crate(g, 5, -h + 8, w - 18, h - 64, 60 + i, '#6a4a2a');
  } else if (k === 'boxes') {
    for (const [bx, bw, bh, by] of BOXES) {
      panel(g, bx, by - bh, bw, bh, CARD[(bx + i) % 4], 1, 0.8);
      box(g, 'rgba(230,220,190,.5)', bx + bw / 2 - 2, by - bh, 4, bh, 0);
      seg(g, 'rgba(40,26,12,.4)', 1, [[bx + 3, by - bh + 4], [bx + bw - 3, by - bh + 4]]);
    }
  } else if (k === 'drum' || k === 'drums') {
    for (let n = 0; n < w / 30; n++) {
      const x = 15 + n * 30;
      drum(g, x, 0, 28, h, n % 2 ? '#8a2a20' : '#a8322a', 70 + i + n);
      box(g, '#1a1816', x - 14, -h * 0.5 - 5, 28, 10, 0);
      poly(g, '#c9a24a', [[x, -h * 0.5 - 4], [x + 5, -h * 0.5], [x, -h * 0.5 + 4], [x - 5, -h * 0.5]]);
      poly(g, '#1a1816', [[x, -h * 0.5 - 2], [x + 1.6, -h * 0.5 + 1.6], [x - 1.6, -h * 0.5 + 1.6]]);
    }
  } else if (k === 'tyres') {
    // Three lying stacked, their tread seen side on; one stood against them.
    for (let n = 0; n < 3; n++) {
      const y = -10 - n * 19;
      box(g, INKD, 2 + n, y - 10, 54, 20, 8);
      box(g, '#24211e', 3.4 + n, y - 8.6, 51, 17, 7);
      for (let t = 8 + n; t < 52 + n; t += 5) seg(g, '#100e0c', 1.8, [[t, y - 7], [t - 1, y + 7]]);
      seg(g, 'rgba(255,240,210,.18)', 1.4, [[6 + n, y - 7], [52 + n, y - 7]]);
    }
    g.save();
    g.translate(54, -26);
    tyre(g, 52);
    g.restore();
  } else if (k === 'cans') {
    // Paint tins on a pallet, two tiers, each its own colour.
    panel(g, 0, -8, w, 8, '#7a5a34', 1, 0.8);
    for (const x of [4, w / 2 - 3, w - 10]) box(g, '#4a3420', x, -8, 6, 8, 0);
    const tones = ['#b8862a', '#a8322a', '#2e5a7a', '#c8c0a8', '#3a6a40', '#b8862a'];
    CANS.forEach(([x, y], n) => {
      g.save();
      g.translate(x, y);
      tin(tones[(n + i) % tones.length])(g, TIN[0], TIN[1]);
      g.restore();
    });
  } else if (k === 'chest') {
    // A red tool chest on castors, its drawers, a rag.
    panel(g, 0, -h + 4, w, h - 10, '#8a2a20', 3);
    for (let n = 0; n < 4; n++) {
      seg(g, 'rgba(10,4,3,.6)', 1.2, [[2, -h + 14 + n * 8.5], [w - 2, -h + 14 + n * 8.5]]);
      box(g, '#c8c0b0', w / 2 - 5, -h + 10 + n * 8.5, 10, 1.6, 0.8);
    }
    panel(g, -2, -h, w + 4, 6, '#5a1a14', 2);
    for (const wx of [5, w - 5]) ell(g, INKD, wx, -3, 3, 3);
    poly(g, '#a89a80', [[4, -h], [16, -h - 1], [14, -h + 9], [8, -h + 12], [5, -h + 6]]);
  } else if (k === 'sacks') {
    panel(g, 0, -8, w, 8, '#7a5a34', 1, 0.8);
    g.save();
    g.translate(0, -8);
    g.scale(1.25, 1.35);
    sackPile(g, 2, 0, 4, 30 + i);
    g.restore();
  }
  return (JUNK_ART[key] = { c, w, h });
}
// Cartons [x, w, h, foot]: big ones below, smaller on them (Dec 10, latest: so small they didn't read as in the way).
const BOXES = [[0, 36, 32, 0], [34, 32, 36, 0], [64, 28, 28, 0], [6, 30, 22, -32], [40, 26, 20, -36]];
// Paint tins [x, middle]: three tiers on the pallet, bigger tins.
const CANS = [[9, -18], [25, -18], [41, -18], [57, -18], [17, -36], [33, -36], [49, -36]];
const TIN = [15, 18];
const stampJunk = (g, e, x) => g.drawImage(e.c, x - 20, -e.h - 20, e.w + 40, e.h + 40);

// Each kind's pieces as it breaks (x from its left, y its middle up from the floor): [w, h, x, y, picture, round].
function junkPieces(k, i) {
  const r = seeded(500 + i * 17);
  const { w, h } = JUNK[k];
  const P = [];
  const add = (pw, ph, x, y, key, paint, opt = {}) => P.push({ w: pw, h: ph, x, y, img: spr(key, pw, ph, paint), ...opt });
  const boards = (x0, x1, y0, y1, n, s) => {
    for (let q = 0; q < n; q++) {
      const bw = Math.round(22 + r() * (x1 - x0 - 22));
      const bh = Math.round(7 + r() * 4);
      const tone = WOOD[Math.floor(r() * 4)];
      add(bw, bh, x0 + r() * (x1 - x0 - bw) + bw / 2, mix(y0, y1, (q + 0.5) / n), `bd${s}.${q}`, board(tone, s + q), { e: 0.25 });
    }
  };
  if (k === 'crate') boards(0, w, -6, -h + 6, 7, 900 + i * 10);
  else if (k.startsWith('step')) {
    // The bottom crate breaks into boards, those over it go whole, turning.
    let y = 0;
    for (let n = 0; y < h - 1; n++) {
      const ch = Math.min(52, h - y);
      if (n === 0) boards(0, w, -6, -ch + 4, 6, 1000 + i * 20);
      else add(w - 10, ch - 4, w / 2, -y - ch / 2, `sc${i}.${n}`, wholeCrate(WOOD[(n + i) % 4], 80 + i * 13 + n * 7), { e: 0.15, mu: 0.7 });
      y += ch;
    }
  } else if (k === 'boxes') BOXES.forEach(([bx, bw, bh, by], n) => add(bw, bh, bx + bw / 2, by - bh / 2, `cb${i}.${n}`, carton(CARD[(bx + i) % 4]), { e: 0.12 }));
  else if (k === 'drum' || k === 'drums')
    for (let n = 0; n < w / 30; n++) {
      add(26, 44, 15 + n * 30, -24, `sh${n}`, shell(true), { e: 0.35, mu: 0.4 });
      add(26, 5, 15 + n * 30, -48, `lid${n}`, (g, pw, ph) => panel(g, -pw / 2, -ph / 2, pw, ph, '#3a2a24', 2), { e: 0.4 });
    }
  else if (k === 'tyres') {
    for (let n = 0; n < 3; n++) add(54, 54, 28 + n, -10 - n * 19, 'tyre54', (g, pw) => tyre(g, pw), { round: true, e: 0.45, mu: 0.9 });
    add(52, 52, 54, -26, 'tyre52', (g, pw) => tyre(g, pw), { round: true, e: 0.45, mu: 0.9 });
  } else if (k === 'cans') {
    const tones = ['#b8862a', '#a8322a', '#2e5a7a', '#c8c0a8', '#3a6a40', '#b8862a'];
    CANS.forEach(([x, y], n) => add(TIN[0], TIN[1], x, y, `tin${(n + i) % tones.length}`, tin(tones[(n + i) % tones.length]), { e: 0.3, mu: 0.5 }));
    add(w, 8, w / 2, -4, 'pallet', board('#7a5a34', 77), { e: 0.2 });
  } else if (k === 'chest') {
    add(w, h - 10, w / 2, -h / 2, 'chestb', (g, pw, ph) => {
      panel(g, -pw / 2, -ph / 2, pw, ph, '#8a2a20', 3);
      for (let n = 0; n < 4; n++) seg(g, 'rgba(10,4,3,.6)', 1.2, [[-pw / 2 + 2, -ph / 2 + 8 + n * 8.5], [pw / 2 - 2, -ph / 2 + 8 + n * 8.5]]);
    }, { e: 0.2 });
    for (let n = 0; n < 3; n++) add(26, 7, w / 2, -h + 14 + n * 9, 'drawer', drawer, { e: 0.3 });
    add(22, 9, w / 2, -h + 6, 'spanner', spanner, { e: 0.4 });
    add(20, 12, w / 2, -h + 4, 'hammer', hammer, { e: 0.35 });
    add(18, 9, w / 2 - 4, -h + 8, 'spanner2', spanner, { e: 0.4 });
  } else if (k === 'sacks') {
    for (let n = 0; n < 4; n++) add(32, 17, 16 + (n % 3) * 22, -17 - (n >= 3 ? 19 : 0), 'sack32', sack, { e: 0.02, mu: 0.95 });
    add(w, 8, w / 2, -4, 'pallet', board('#7a5a34', 77), { e: 0.2 });
  }
  return P;
}
let junkSeen = [];
function junk(sm, f) {
  const v = Math.max(4, (f[2] / 10) * 30);
  BAY_JUNK.forEach((o, i) => {
    const a = sm.j?.[i] ?? -1;
    if (a < 0) return;
    if (junkSeen[i]) return;
    junkSeen[i] = true;
    // Thrown on ahead of the forks: faster and higher the higher it stood, each its own turn.
    junkPieces(o.k, i).forEach((p, n) => {
      const r = h2(i * 7 + n, 3);
      const q = h2(n, i * 5 + 1);
      const up = -p.y;
      const vx = v * (1.15 + r * 0.9) + 30;
      // (A wheel goes off already turning at its rolling pace, so it rolls on away instead of skidding to a crawl.)
      deb.add({ ...p, x: o.x + p.x, y: p.y, vx, vy: -(140 + q * 320 + up * 1.4), va: p.round ? vx / (p.w / 2) : (r - 0.35) * 11, z: (q - 0.5) * (F - B) * 0.8, layer: q < 0.3 ? 'back' : 'front', tag: `j${i}` });
    });
  });
}
function drawJunk(g, sm) {
  BAY_JUNK.forEach((o, i) => {
    if ((sm.j?.[i] ?? -1) < 0) stampJunk(g, junkArt(o.k, i), o.x);
  });
  // The drums blown: burning where they went.
  BAY_JUNK.forEach((o, i) => {
    const a = sm.j?.[i] ?? -1;
    if (a < 0 || (o.k !== 'drum' && o.k !== 'drums') || a > 160) return;
    const fl = 1 - a / 160;
    for (let n = 0; n < JUNK[o.k].w / 30; n++) {
      const x = o.x + 20 + n * 26;
      const flick = 0.7 + 0.3 * Math.sin(a * 1.7 + n * 2);
      glow(g, '255,150,50', x, -16, 34 * fl + 10, 0.5 * flick * fl);
      poly(g, `rgba(255,${170 + n * 30},70,${(0.8 * fl).toFixed(2)})`, [[x - 10, -2], [x - 3, -2 - 26 * fl * flick], [x + 2, -8], [x + 6, -2 - 18 * fl], [x + 11, -2]]);
    }
  });
}

// ---------- The forklift ----------
// Parcademy's yard machine: counterweight, overhead guard, a mast that runs up in two stages, its forks; the driver seated. Its body
// from the rules (garagerun.js `body`): pitched about its middle on the floor, hopped, its mast swinging about its foot.
const SEAT = [];
function seated(i) {
  if (SEAT[i]) return SEAT[i];
  const c = canvas(240, 200);
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.translate(52, 86);
  // `&empty` (card stills, Dec 16): an empty frame, no one in it.
  if (!EMPTY) folkBody(g, 'gworker', WORKER, i, 'sit', () => {}, i ? { face: 'grit' } : {});
  return (SEAT[i] = c);
}
function forkArt(g, f, now) {
  const [x, lift, v10, y, p1000, b10, m1000] = f;
  const v = v10 / 10;
  const p = p1000 / 1000;
  const b = b10 / 10;
  const m = m1000 / 1000;
  // Its shadow stays on the floor under it, smaller and fainter off it.
  const floor = dockFloor(x);
  const off = clamp01((floor - y - b) / 80);
  contact(g, x, floor, 120 * (1 - off * 0.4), 0.9 * (1 - off * 0.6));
  g.save();
  g.translate(x, y + b);
  g.rotate(p);
  const m0 = 44;
  const top = -118;
  // The mast, on its own swing about its foot.
  g.save();
  g.translate(m0 + 6, -12);
  g.rotate(m);
  g.translate(-m0 - 6, 12);
  for (const mx of [m0, m0 + 9]) panel(g, mx, top, 6, -top - 4, '#2e2c28', 1);
  if (lift > 70) for (const mx of [m0 + 2, m0 + 7]) panel(g, mx, top - (lift - 70), 4, lift - 70 + 10, '#3e3a34', 1);
  seg(g, INKD, 2.4, [[m0 + 6, top + 6], [m0 + 6, -lift - 30]]);
  panel(g, m0 + 12, -lift - 38, 8, 34, '#4a4640', 1);
  panel(g, m0 + 16, -lift - 8, 50, 6, '#8a8478', 1);
  seg(g, 'rgba(255,240,210,.4)', 1, [[m0 + 18, -lift - 8], [m0 + 64, -lift - 8]]);
  g.restore();
  // The guard over the seat.
  for (const [ax, ay, bx, by] of [[-30, -40, -24, -104], [24, -40, 18, -104], [-26, -104, 22, -104]]) {
    seg(g, INKD, 6.4, [[ax, ay], [bx, by]]);
    seg(g, '#3a3834', 3.6, [[ax, ay], [bx, by]]);
    seg(g, 'rgba(255,226,180,.25)', 1, [[ax - 1, ay], [bx - 1, by]]);
  }
  // The driver, then the body over his legs.
  g.save();
  g.scale(1.05, 1.05);
  g.drawImage(seated(Math.abs(v) > 0.5 ? 1 : 0), -52 - 4, -86 - 38, 120, 100);
  g.restore();
  const body = (grow, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(-58 - grow, -10 + grow);
    g.quadraticCurveTo(-66 - grow, -52 - grow, -38, -54 - grow);
    g.lineTo(-12, -54 - grow);
    g.lineTo(-4, -40 - grow);
    g.lineTo(28 + grow, -40 - grow);
    g.lineTo(40 + grow, -26);
    g.lineTo(40 + grow, -10 + grow);
    g.closePath();
    g.fill();
  };
  body(1.6, INKD);
  body(0, '#b8862a');
  g.fillStyle = BODY_SHADE ?? (BODY_SHADE = (() => {
    const q = g.createLinearGradient(0, -54, 0, -10);
    q.addColorStop(0, 'rgba(255,236,180,.36)');
    q.addColorStop(0.4, 'rgba(0,0,0,0)');
    q.addColorStop(1, 'rgba(20,8,2,.55)');
    return q;
  })());
  g.fillRect(-60, -56, 102, 46);
  // Black and gold: a black counterweight band, hazard chevrons on its back.
  poly(g, '#1a1816', [[-62, -26], [-38, -26], [-38, -12], [-58, -12]]);
  for (let k = 0; k < 3; k++) poly(g, '#c9a24a', [[-60 + k * 8, -24], [-55 + k * 8, -24], [-59 + k * 8, -14], [-64 + k * 8, -14]]);
  seg(g, INKD, 3, [[10, -40], [4, -58]]);
  ell(g, INKD, 3, -59, 7, 2.6);
  wear(g, -56, -52, 92, 40, seeded(77), 24);
  // The beacon on the guard, the headlamp on the mast.
  box(g, INKD, -6, -112, 12, 9, 3);
  const on = Math.sin(now / 90) > 0;
  box(g, on ? '#ffc04a' : '#a8701e', -5, -111, 10, 7, 3);
  ell(g, INKD, m0 + 2, -50, 5, 5);
  ell(g, '#ffe8b0', m0 + 2, -50, 3.4, 3.4);
  // The wheels: they turn with the ground it covers (solid tyres, so they don't squash).
  for (const [wx, wr] of [[GFORK.wheels[0], 15], [GFORK.wheels[1], 13]]) {
    ell(g, INKD, wx, -wr, wr + 1.6, wr + 1.6);
    ell(g, '#24211e', wx, -wr, wr, wr);
    ell(g, '#77726a', wx, -wr, wr * 0.46, wr * 0.46);
    for (let i = 0; i < 4; i++) {
      const a = x / wr + (i * Math.PI) / 2;
      rivet(g, wx + Math.cos(a) * wr * 0.28, -wr + Math.sin(a) * wr * 0.28, 1.2);
    }
  }
  g.restore();
}
// The body's shade, made once (a gradient's position is the shape's own, so one serves every frame).
let BODY_SHADE = null;

// ---------- The men (Dec 10, later, Adrian: they run when it nears, it has them; a satisfying death, not too brutal) ----------
const FOLK = new Map();
function folkSprite(key, pose, face = 'worried') {
  let c = FOLK.get(key);
  if (c) return c;
  c = canvas(240, 200);
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.translate(52, 86);
  folkBody(g, 'gman', WORKER, 1, 'stand', () => {}, { pose: { ...pose, face } });
  FOLK.set(key, c);
  return c;
}
// A man's body down on the floor once it's run over him: when that was (ms), for the blood under him.
const crushAt = new Map();
// `under`: the bodies down on the floor, drawn before the forklift (its wheels go over them); the rest after it.
function drawMen(g, sm, now, under) {
  // Dec 16 (card stills, `&empty`: no people): no men, workers or soldiers in the Garage.
  if (EMPTY) return;
  (sm.m ?? []).forEach((m, i) => {
    const [x, fc, shot, st, turned, state, t, bx, by, ba, crushed, worker] = m;
    const v = (i * 3 + 2) % 6;
    if ((state === 3 && by > -16) !== under) return;
    if (state === 3) {
      // Thrown: turning as he flies, then lying where he came down; run over, pressed flat in a spreading pool.
      if (crushed) {
        if (!crushAt.has(i)) crushAt.set(i, now);
        const u = clamp01((now - crushAt.get(i)) / 1800);
        const r = 10 + 26 * ease(u);
        ell(g, BLOOD[2], bx, -1, r * 1.5, 3.6 * (0.5 + u * 0.5));
        ell(g, BLOOD[1], bx - 4, -1.4, r * 1.1, 2.6 * (0.5 + u * 0.5));
        ell(g, 'rgba(255,200,200,.18)', bx - 10, -2.2, r * 0.4, 0.8);
      }
      g.save();
      g.translate(bx, by);
      if (crushed) g.scale(1, 0.62);
      g.rotate(ba / 100);
      if (worker) g.drawImage(folkSprite('limp', STATES.tumble[1](0), 'hurt'), -52, -86 + 26, 120, 100);
      else stampSoldier(g, 'limp', 0, 0, 26, 1, 1, v);
      g.restore();
      return;
    }
    contact(g, x, -1, 30, 0.8);
    if (state === 1) {
      // Running for it, looking back now and then.
      const fr = Math.floor(t * 0.72) % 12;
      if (worker) {
        g.save();
        g.translate(x, 0);
        g.drawImage(folkSprite(`run${fr}`, STATES.run[1](fr)), -52, -86, 120, 100);
        g.restore();
      } else stampSoldier(g, 'run', fr, x, 0, 1, 1, v);
      return;
    }
    if (worker) {
      // At work: a crate's lid in his hands, his back to the room, till it comes.
      g.save();
      g.translate(x, 0);
      g.scale(fc, 1);
      g.drawImage(folkSprite('stand', { ...STATES.idle[1](Math.floor(now / 120) % 24) }, 'calm'), -52, -86, 120, 100);
      g.restore();
      return;
    }
    if (st) stampSoldier(g, 'run', 2, x, 0, -fc, 1, v);
    else if (!turned) stampSoldier(g, 'aim', 0, x, 0, fc, 1, v);
    else {
      stampSoldier(g, 'fire', +(shot < 3), x, 0, fc, 1, v);
      if (shot < 2) {
        g.fillStyle = 'rgba(255,241,184,.9)';
        g.beginPath();
        g.ellipse(x + fc * 34, -26, 9, 4, 0, 0, TAU);
        g.fill();
      }
    }
  });
}

// ---------- The end door (camp `e` [step, the shutter's bottom, crash age, the room yours]; `z` J here; `w` the wrench's start) ----------
function drawEnd(g, sm, now) {
  const { x: kx, y: ky } = BAY.panel;
  const h = BAY.door.h;
  if (sm.z && !sm.e) keycap(g, kx, ky - 52 + Math.sin(now / 180) * 3, 'J', 1.3);
  const e = sm.e;
  if (!e) return;
  const [t, bot] = e;
  const from = sm.w ?? [kx - 600, -40];
  if (t < 16) {
    const u = t / 16;
    const x = from[0] + (kx - from[0]) * u;
    const y = from[1] + (ky - from[1]) * u - Math.sin(u * Math.PI) * 110;
    g.save();
    g.translate(x, y);
    g.rotate(t * 0.9);
    spanner(g, 30);
    g.restore();
  } else {
    // The wrench stuck in the box, its light flashing.
    seg(g, INKD, 5, [[kx - 2, ky + 4], [kx - 16, ky + 14]]);
    seg(g, '#9a9a96', 2.6, [[kx - 2, ky + 4], [kx - 16, ky + 14]]);
    if (Math.floor(now / 160) % 2) glow(g, '255,150,40', kx, ky - 26, 22, 0.8, 10);
  }
  if (bot > -h + 1) {
    const a = W - 2;
    const b = W + 42;
    // Dented once the forklift's hit it, on the room's side.
    const dent = e[2] >= 0 ? Math.min(1, e[2] / 3) : 0;
    panel(g, a, -h + 14, b - a, bot + h - 14, '#5a5e62', 1, 0.6);
    for (let y = bot - 8; y > -h + 16; y -= 10) {
      const d = dent * Math.max(0, 1 - Math.abs(y + 50) / 40) * 5;
      seg(g, 'rgba(10,10,12,.55)', 1.4, [[a + 1 + d, y], [b - 1, y]]);
      seg(g, 'rgba(255,250,235,.12)', 1, [[a + 1 + d, y + 1.6], [b - 1, y + 1.6]]);
    }
    box(g, '#1a1a1a', a, bot - 7, b - a, 7, 1);
    for (let x = a + 2; x < b - 4; x += 10) poly(g, '#c9a24a', [[x, bot - 6], [x + 5, bot - 6], [x + 2, bot - 1], [x - 3, bot - 1]]);
  }
}

// ---------- The reward room (Dec 10, later, Adrian): the chest, then the grate ----------
// The chest: Parcademy's steel strongbox, gold banded, where your things were kept; its lid swings up on its back hinge with a bounce,
// your bag's glow inside a beat. The grate in the floor: chained shut till the chest's open (the padlock drops), then J, and the drop.
const CH = { w: 64, h: 40 };
function chestArt(g, open, now) {
  const x = BAY.chest;
  contact(g, x, 0, 80, 0.8);
  // The box.
  panel(g, x - CH.w / 2, -CH.h, CH.w, CH.h, '#2a2c30', 3);
  for (const bx of [x - CH.w / 2 + 8, x + CH.w / 2 - 14]) panel(g, bx, -CH.h, 6, CH.h, '#b8862a', 1, 0.8);
  box(g, '#141416', x - CH.w / 2 + 2, -CH.h + 2, CH.w - 4, 3, 1);
  // Inside, once it's open: the warm of your things.
  if (open > 0) glow(g, '255,200,120', x, -CH.h - 4, 40, 0.5 * clamp01(open * 2) * (1 - clamp01((open - 1.2) / 1.5)), 14);
  // The lid, hinged along its back edge: seen from the front its face turns up and away (shorter), its dark underside rising behind
  // the box, a little past upright, then a bounce back.
  const k = clamp01(open / 0.5);
  const over = k >= 1 ? Math.sin(clamp01((open - 0.5) / 0.4) * Math.PI) * 0.1 * (1 - clamp01((open - 0.5) / 0.4)) : 0;
  const a = (Math.PI / 2 + 0.12) * ease(k) - over;
  const face = 12 * Math.cos(a);
  const under = 30 * Math.sin(a);
  if (under > 0.5) {
    // The underside: dark, its gold rim lit by the bulb.
    panel(g, x - CH.w / 2 - 2, -CH.h - under, CH.w + 4, under, '#26282c', 3, 0.6);
    if (under > 12) panel(g, x - CH.w / 2 + 6, -CH.h - under + 5, CH.w - 12, under - 10, '#1c1d20', 2, 0.5);
    seg(g, 'rgba(255,214,140,.45)', 1.2, [[x - CH.w / 2, -CH.h - under + 1], [x + CH.w / 2, -CH.h - under + 1]]);
  }
  if (face > 0.8) {
    panel(g, x - CH.w / 2 - 2, -CH.h - face, CH.w + 4, face, '#34363c', 3);
    for (const bx of [x - CH.w / 2 + 6, x + CH.w / 2 - 16]) panel(g, bx, -CH.h - face, 6, face, '#c9a24a', 1, 0.8);
    box(g, '#c9a24a', x - 5, -CH.h - Math.min(face, 8), 10, Math.min(face, 8), 1.5);
  }
  if (open <= 0) box(g, INKD, x - 3, -CH.h + 2, 6, 9, 1.5);
}
function grateArt(g, looted, now, film) {
  const x = BAY.grate;
  const w = 58;
  // The shaft's mouth: black, the grate over it unless it's been lifted off.
  poly(g, '#050506', [[x - w / 2, B + 1], [x + w / 2, B + 1], [x + w / 2 + 2, F - 1], [x - w / 2 - 2, F - 1]]);
  if (film === null || film < 12) {
    const lift = film === null ? 0 : ease(clamp01((film - 6) / 6));
    g.save();
    g.translate(x - w / 2 - 34 * lift, -lift * 22);
    g.rotate(-lift * 0.6);
    for (let k = 0; k <= 6; k++) seg(g, INKD, 3, [[k * (w / 6), B + 1], [k * (w / 6) + 1.5, F - 1]]);
    for (let k = 0; k <= 6; k++) seg(g, '#5a5e62', 1.6, [[k * (w / 6), B + 1], [k * (w / 6) + 1.5, F - 1]]);
    seg(g, '#7a7e82', 2, [[0, B + 1], [w, B + 1]]);
    seg(g, '#4a4e52', 2, [[-2, F - 1], [w + 2, F - 1]]);
    g.restore();
  } else {
    // Lifted off and dropped beside it, flat.
    g.save();
    g.translate(x - w / 2 - 70, 0);
    for (let k = 0; k <= 6; k++) seg(g, '#4a4e52', 2, [[k * (w / 6) - 4, B + 2], [k * (w / 6), F - 1]]);
    g.restore();
  }
  // The chain across it and its padlock; once your gear's back the lock falls open, the chain slides off.
  const u = looted < 0 ? 0 : clamp01(looted / 14);
  if (u < 1) {
    g.globalAlpha = 1 - u;
    seg(g, INKD, 3, [[x - w / 2 - 4, -2 + u * 6], [x + w / 2 + 4, 2 + u * 10]]);
    seg(g, '#8a8478', 1.6, [[x - w / 2 - 4, -2 + u * 6], [x + w / 2 + 4, 2 + u * 10]]);
    panel(g, x - 6, -4 + u * 14, 12, 10, '#b8862a', 2);
    seg(g, INKD, 2.4, [[x - 3, -4 + u * 14], [x - 3, -9 + u * 8], [x + 3, -9 + u * 8], [x + 3, -4 + u * 14 - u * 6]]);
    g.globalAlpha = 1;
  }
}
// The drop (camp `rw` [3] steps): beside it, down on a knee, the grate up and off, sat on the edge, legs in, gone down it; the slab's front
// hides him as he goes (the hole's in the floor's top).
function grateFilm(g, t, now) {
  const x = BAY.grate;
  const ms = t * STEP;
  let P;
  let y = 0;
  let xx = x - 18;
  let reach = null;
  if (ms < 400) P = { ...STATES.kneel[1](Math.min(5, Math.floor(ms / 70))), face: 'focus' };
  else if (ms < 800) {
    P = { ...STATES.kneel[1](5), face: 'focus' };
    const k = ease(clamp01((ms - 400) / 400));
    reach = [[mix(8, 22, k), mix(-14, -26, k)], [mix(10, 26, k), mix(-12, -30, k)]];
  } else if (ms < 1100) {
    P = { ...STATES.crouch[1](6), face: 'focus' };
    xx = mix(x - 18, x - 4, ease(clamp01((ms - 800) / 300)));
  } else {
    // Down it: feet first, arms up, sinking out of sight.
    const k = clamp01((ms - 1100) / 450);
    P = { ...STATES.air[1](2), face: 'focus' };
    xx = x;
    y = 90 * k * k;
  }
  g.save();
  g.beginPath();
  g.rect(x - 400, -400, 800, 400 + B + 2);
  g.rect(x - 29, B, 58, 400);
  g.clip();
  hero?.(g, xx, y, { f: 1, P, reach }, now);
  g.restore();
  // The slab's lip over him as he goes.
  if (ms >= 1100) poly(g, 'rgba(5,5,6,.9)', [[x - 29, B + 1], [x + 29, B + 1], [x + 31, F - 1], [x - 31, F - 1]]);
}
function drawReward(g, sm, now) {
  const rw = sm.rw;
  const opened = rw ? rw[1] : -1;
  chestArt(g, opened < 0 ? 0 : (opened * STEP) / 1000, now);
  const film = rw && rw[3] >= 0 ? rw[3] : null;
  grateArt(g, opened, now, film);
  if (rw?.[0]) keycap(g, BAY.chest, -CH.h - 40 + Math.sin(now / 180) * 3, 'J', 1.3);
  if (rw?.[2]) keycap(g, BAY.grate, -60 + Math.sin(now / 180) * 3, 'J', 1.3);
  if (film !== null) grateFilm(g, film, now);
}

// ---------- The page's entry ----------
// Everything that moves, in the room's frame. `back` before the forklift, the rest after.
export function drawLive(g, gr, now) {
  const sm = smooth(gr, now);
  if (!sm) return;
  const f = sm.f ?? [GFORK.x, 0, 0, 0, 0, 0, 0];
  // A retry puts the room back: the debris and what's been let go with it.
  if (sm.bk > 0 && deb.list.length) reset();
  if (sm.j?.every((a) => a < 0) && sm.k?.every((d) => d.every(([s]) => s < 0)) && deb.list.length) reset();
  racks(sm, now, f);
  junk(sm, f);
  const dt = debAt === null ? 0 : Math.max(0, now - debAt);
  debAt = now;
  deb.step(dt, (x) => dockFloor(x), forkTops(f));
  plough(f);
  deb.draw(g, 'back');
  drawRacks(g, sm, now, 'back');
  drawMen(g, sm, now, true);
  forkArt(g, f, now);
  drawRacks(g, sm, now, 'front');
  deb.draw(g, 'front');
  drawMen(g, sm, now, false);
  drawJunk(g, sm);
  drawEnd(g, sm, now);
  drawReward(g, sm, now);
}
function reset() {
  deb.clear();
  rackSeen = BAY_DECKS.map((d) => ({ post: d.posts.map(() => false), stock: d.posts.slice(1).map(() => 0), bay: d.posts.slice(1).map(() => false) }));
  junkSeen = [];
  crushAt.clear();
}
// For the light: the forklift eased.
export const forkNow = (gr, now) => smooth(gr, now)?.f ?? null;
