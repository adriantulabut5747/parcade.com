// The Sniper's four sets (Dec 15, for wg003: "more intimidating"; looks, names and lines mine, unseen by Adrian in play). Every piece is
// drawn here on sniper.js's own body, through a few hooks there (`drawHead`, `drawTorso`, `paintBack`, `paintFront`, `backpack`, and the
// live `under` layer that already swings his bandanna's tail). heroes.js `setWear` passes the save's `wear` (sniper.js `setWearing`).
//   The Don:     cap 1 Undertaker Fedora, mask 1 Black Silk, top 2 Pallbearer Double, bot 1 Wake Pinstripes, back 2 Widow's Cape
//   The Ronin:   cap 2 Split Kasa, mask 2 Oni Menpo, top 3 Ash Haori, bot 2 Ash Hakama, back 3 Nodachi
//   The Outlaw:  cap 3 Dead Man's Brim, mask 3 Dust Rag, top 4 Long Ride Duster, bot 3 Rattler Chaps, back 4 Trail Roll
//   The Stalker: cap 4 Croc Jaw, mask 4 Mud Veil, top 5 Ghillie Mantle, bot 4 Swamp Wraps, back 5 Croc Hide Pack
// Long parts (coat hems, the duster, tassels, strips) hang on springs in a fight and a film that says where he is (sniper.js TAIL_AT);
// portraits draw them at rest. Nothing here touches the module's imports at load: sniper.js imports this file and this file imports
// sniper.js, so they're only read when something is drawn.
import { O, INK, GOLD, TAU, PI, lerp, clamp, angOf, inked, poly, headPath, rot, add, limb } from './sniper.js';

// ---------- What he wears ----------
const W = { cap: 0, mask: 0, top: 0, bot: 0, back: 0 };
export const setWardrobe = (w) => {
  for (const k of Object.keys(W)) W[k] = w?.[k] ?? 0;
};
// The pieces drawn here, by slot (anything else is sniper.js's own: cap 0, mask 0, top 0-1, bot 0, back 0-1).
const MINE = { cap: [1, 2, 3, 4], mask: [1, 2, 3, 4], top: [2, 3, 4, 5], bot: [1, 2, 3, 4], back: [2, 3, 4, 5] };
const SET_OF = {
  cap: { 1: 'don', 2: 'ronin', 3: 'outlaw', 4: 'stalker' },
  mask: { 1: 'don', 2: 'ronin', 3: 'outlaw', 4: 'stalker' },
  top: { 2: 'don', 3: 'ronin', 4: 'outlaw', 5: 'stalker' },
  bot: { 1: 'don', 2: 'ronin', 3: 'outlaw', 4: 'stalker' },
  back: { 2: 'don', 3: 'ronin', 4: 'outlaw', 5: 'stalker' },
};
const on = (slot) => SET_OF[slot][W[slot]] ?? null;
export const wardrobeKey = () => `${W.cap}${W.mask}${W.top}${W.bot}${W.back}`;
// All five of one set: its small extra (the Don's gold signet, the Stalker's croc-tooth necklace).
const fullSet = () => {
  const s = on('cap');
  return !!s && ['mask', 'top', 'bot', 'back'].every((k) => on(k) === s) ? s : null;
};
export const ownsTop = () => !!on('top');
export const ownsBot = () => !!on('bot');
export const ownsBack = () => !!on('back');
// Whether the top hides his harness, pouches, medal, bandolier and belt (each set brings its own).
export const hidesKit = () => !!on('top');

// ---------- Small helpers ----------
const rgba = (c, a) => c.replace(')', `,${a})`).replace('rgb(', 'rgba(');
const strokeP = (g, col, w, f, cap = 'round') => {
  g.strokeStyle = col;
  g.lineWidth = w;
  g.lineCap = cap;
  g.lineJoin = 'round';
  g.beginPath();
  f();
  g.stroke();
};
const fillP = (g, col, f) => {
  g.fillStyle = col;
  g.beginPath();
  f();
  g.fill();
};
// A clip to a path while f draws.
const clipTo = (g, path, f) => {
  g.save();
  g.beginPath();
  path();
  g.clip();
  f();
  g.restore();
};
// A stroke with its ink under it (straps, cords).
const corded = (g, col, w, f) => {
  strokeP(g, INK, w + 1.4, f);
  strokeP(g, col, w, f);
};
// Along a bone from p to q: x runs down it, y across.
const along = (g, p, q, f) => {
  g.save();
  g.translate(p[0], p[1]);
  g.rotate(angOf(p, q));
  f(Math.hypot(q[0] - p[0], q[1] - p[1]));
  g.restore();
};
const mid = (a, b, k = 0.5) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
// A cool rim along a top edge, so a black piece reads on a dark map at fight size.
const RIM = 'rgba(176,188,214,.3)';

// ---------- Live parts: springs that point a hanging part into the wind he feels ----------
// A: sniper.js TAIL_AT (M0 the canvas at his feet before he's turned, x, y that spot in the world, mx, my world units per M0 unit, f, s, id,
// t). Set while a fight stamps him or a film draws him with o.tail.
let A = null;
// Body point (in g's current frame) to the feet frame.
function feet(g, p) {
  const M = g.getTransform();
  const M0 = A.M0;
  const X = M.a * p[0] + M.c * p[1] + M.e - M0.e;
  const Y = M.b * p[0] + M.d * p[1] + M.f - M0.f;
  const det = M0.a * M0.d - M0.b * M0.c || 1;
  return [(M0.d * X - M0.c * Y) / det, (-M0.b * X + M0.a * Y) / det];
}
const SW = new Map();
// A spring on an angle (world, y down): rest is straight down pushed back by the breeze; `heavy` how much gravity beats the wind (a
// wool coat 300, a silk cord 90), `k`, `d` its spring. Returns { a, ph, sp, av } for a part anchored at feet-frame point k.
function swing(key, k, heavy = 160, kk = 70, dd = 8) {
  const t = A.t;
  const ax = A.x + k[0] * A.mx;
  const ay = A.y + k[1] * A.my;
  const id = `${A.id}|${key}`;
  let T = SW.get(id);
  const breeze = 34;
  if (!T || t < T.t || t - T.t > 500) {
    T = { t, ax, ay, vx: 0, vy: 0, a: Math.atan2(heavy, -A.f * breeze), av: 0, ph: (A.id * 1.7) % TAU };
    SW.set(id, T);
    if (SW.size > 400) SW.delete(SW.keys().next().value);
  } else if (t > T.t) {
    if (Math.hypot(ax - T.ax, ay - T.ay) > 150) Object.assign(T, { ax, ay, vx: 0, vy: 0 });
    const dt0 = (t - T.t) / 1000;
    const dt = Math.min(dt0, 0.05);
    const e = 1 - Math.exp(-dt / 0.06);
    T.vx += ((ax - T.ax) / dt0 - T.vx) * e;
    T.vy += ((ay - T.ay) / dt0 - T.vy) * e;
    const want = Math.atan2(heavy - T.vy * 0.8, -T.vx * 0.8 - A.f * breeze);
    const n = Math.ceil(dt * 240);
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      const d = Math.atan2(Math.sin(want - T.a), Math.cos(want - T.a));
      T.av += (kk * d - dd * T.av) * h;
      T.a += T.av * h;
    }
    const sp = Math.min(1, Math.hypot(T.vx, T.vy) / 300);
    T.ph = (T.ph + dt * (5 + 10 * sp)) % (TAU * 64);
    Object.assign(T, { t, ax, ay });
  }
  T.sp = Math.min(1, Math.hypot(T.vx, T.vy) / 300);
  return T;
}
// The spring's angle in the feet frame (which faces him right whichever way he looks).
const feetAng = (a) => Math.atan2(Math.sin(a) * Math.sign(A.my), Math.cos(a) * Math.sign(A.mx));
// A chain from p: n links of len along angle a, each bent a little more by the travelling wave. Returns the points.
function chainPts(p, a, n, len, ph, amp, k0 = 0) {
  const out = [p];
  let [x, y] = p;
  for (let i = 1; i <= n; i++) {
    const b = a + Math.sin(ph - i * 0.9 - k0) * amp * (i / n);
    x += Math.cos(b) * len;
    y += Math.sin(b) * len;
    out.push([x, y]);
  }
  return out;
}
// A ribbon along points, w0 wide at its root to w1 at its end.
function ribbonPts(L, w0, w1) {
  const left = [];
  const right = [];
  for (let i = 0; i < L.length; i++) {
    const a = L[Math.max(0, i - 1)];
    const b = L[Math.min(L.length - 1, i + 1)];
    const dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / dl;
    const ny = (b[0] - a[0]) / dl;
    const w = lerp(w0, w1, i / (L.length - 1)) / 2;
    left.push([L[i][0] + nx * w, L[i][1] + ny * w]);
    right.push([L[i][0] - nx * w, L[i][1] - ny * w]);
  }
  return left.concat(right.reverse());
}
// A hanging cloth: its top runs along `tops`, each column falls `lens[j]` along angle a(j) in n rows, bent by the wave. Returns columns.
function clothCols(tops, lens, a, n, ph, amp) {
  return tops.map((t, j) => chainPts(t, a(j), n, lens[j] / n, ph + j * 0.55, amp));
}
function clothPath(g, cols) {
  g.moveTo(cols[0][0][0], cols[0][0][1]);
  for (const c of cols) g.lineTo(c[0][0], c[0][1]);
  const last = cols[cols.length - 1];
  for (let i = 1; i < last.length; i++) g.lineTo(last[i][0], last[i][1]);
  // The hem, as a soft curve through the column ends.
  for (let j = cols.length - 2; j >= 0; j--) {
    const e = cols[j][cols[j].length - 1];
    const f = cols[j + 1][cols[j + 1].length - 1];
    g.quadraticCurveTo(f[0], f[1], (e[0] + f[0]) / 2, (e[1] + f[1]) / 2);
    g.lineTo(e[0], e[1]);
  }
  const first = cols[0];
  for (let i = first.length - 2; i > 0; i--) g.lineTo(first[i][0], first[i][1]);
  g.closePath();
}
// A cloth panel inked, with its folds (lines down the middle columns) and a lining strip along the hem.
function drawCloth(g, cols, fill, opts = {}) {
  const u = opts.u ?? 1;
  inked(g, fill, () => clothPath(g, cols), 1.4 * u);
  clipTo(g, () => clothPath(g, cols), () => {
    if (opts.lining) {
      // The lining where the hem turns: a strip up from the hem.
      g.strokeStyle = opts.lining;
      g.lineWidth = (opts.liningW ?? 2.4) * u;
      g.beginPath();
      for (const c of cols) {
        const e = c[c.length - 1];
        if (c === cols[0]) g.moveTo(e[0], e[1]);
        else g.lineTo(e[0], e[1]);
      }
      g.stroke();
    }
    // Folds: dark down the hollows, a faint light down the ridges.
    for (let j = 1; j < cols.length - 1; j++) {
      const c = cols[j];
      g.strokeStyle = j % 2 ? 'rgba(0,0,0,.45)' : (opts.ridge ?? 'rgba(170,180,205,.12)');
      g.lineWidth = (j % 2 ? 1.1 : 0.7) * u;
      g.beginPath();
      g.moveTo(c[1][0], c[1][1]);
      for (let i = 2; i < c.length; i++) g.lineTo(c[i][0], c[i][1]);
      g.stroke();
    }
    if (opts.shade !== false) {
      // Darker toward the back edge, where it's away from the light.
      const a = cols[0][0];
      const b = cols[cols.length - 1][0];
      g.fillStyle = 'rgba(0,0,0,.28)';
      g.beginPath();
      g.moveTo(a[0], a[1]);
      for (const p of cols[0]) g.lineTo(p[0], p[1]);
      const c1 = cols[1] ?? cols[0];
      for (let i = c1.length - 1; i >= 0; i--) g.lineTo(c1[i][0], c1[i][1]);
      g.fill();
      void b;
    }
    if (opts.rim) {
      // A rim of light down the back edge, so a dark cloth still reads against a dark ground.
      const c = cols[0];
      g.strokeStyle = opts.rim;
      g.lineWidth = 1.3 * u;
      g.beginPath();
      g.moveTo(c[0][0], c[0][1]);
      for (let i = 1; i < c.length; i++) g.lineTo(c[i][0], c[i][1]);
      g.stroke();
    }
  });
}

// ---------- The hooks sniper.js calls ----------
// The head, after the face: the mask over the nose and mouth, and the hat's shade over the eyes. True when a mask of ours is on.
export function wearMask(g, rx, ry, s) {
  const m = on('mask');
  if (m === 'don') blackSilk(g, rx, ry, s);
  else if (m === 'ronin') oniMenpo(g, rx, ry, s);
  else if (m === 'outlaw') dustRag(g, rx, ry, s);
  else if (m === 'stalker') mudVeil(g, rx, ry, s);
  return !!m;
}
// The hat's shadow over the brow and eyes (drawn under the eyepiece ring, so only the gold catches light).
export function hatShade(g, rx, ry) {
  const c = on('cap');
  if (!c) return;
  const deep = { don: 0.62, ronin: 0.7, outlaw: 0.62, stalker: 0.66 }[c];
  const low = { don: 0.55, ronin: 0.62, outlaw: 0.55, stalker: 0.5 }[c];
  g.save();
  g.beginPath();
  headPath(g, rx, ry);
  g.clip();
  const sh = g.createLinearGradient(0, -ry * 0.3, 0, ry * (low + 0.2));
  sh.addColorStop(0, `rgba(14,9,9,${deep})`);
  sh.addColorStop(0.72, `rgba(14,9,9,${deep * 0.78})`);
  sh.addColorStop(1, 'rgba(14,9,9,0)');
  g.fillStyle = sh;
  g.fillRect(-rx * 1.2, -ry * 1.2, rx * 2.4, ry * (1.2 + low));
  // And the back of the head under the brim, deep in shade.
  g.fillStyle = 'rgba(10,8,8,.45)';
  g.beginPath();
  g.ellipse(-rx * 0.95, ry * 0.1, rx * 0.45, ry * 0.55, 0, 0, TAU);
  g.fill();
  g.restore();
}
// The hat itself, in the head frame. True when ours.
export function wearCap(g, rx, ry, s) {
  const c = on('cap');
  if (c === 'don') fedora(g, rx, ry, s);
  else if (c === 'ronin') kasa(g, rx, ry, s);
  else if (c === 'outlaw') deadMansBrim(g, rx, ry, s);
  else if (c === 'stalker') crocJaw(g, rx, ry, s);
  return !!c;
}
// The bandanna's tail behind the head, as each mask ties it: fill, edge, width at the knot, links, and what's drawn at its end.
export function tailStyle() {
  const m = on('mask');
  if (m === 'don') return { fill: '#141418', edge: 'rgba(150,150,170,.35)', w: 2.4, n: 6, end: 'fringe' };
  if (m === 'ronin') return { fill: '#8e1b1f', edge: '#c33a32', w: 1.3, n: 6, end: 'tassel' };
  if (m === 'outlaw') return { fill: '#5e1a17', edge: 'rgba(232,220,196,.55)', w: 2.8, n: 4, end: 'point' };
  if (m === 'stalker') return { fill: '#1f2418', edge: 'rgba(120,130,80,.5)', w: 2.2, n: 5, end: 'rag' };
  return null;
}
// The torso, in the hip frame (sniper.js drawTorso). Under: before the torso's fill (behind it). Fill: its cloth. In: inside its clip.
// Front: after its outline, before the scarf.
export function torsoUnder(g, P, t, live) {
  const c = on('top');
  if (c === 'don') doubleUnder(g, P);
  else if (c === 'ronin') haoriUnder(g, P);
  else if (c === 'outlaw') dusterUnder(g, P, live);
  else if (c === 'stalker') mantleUnder(g, P);
}
export const torsoFill = () => ({ don: DOUBLE.near, ronin: HAORI.near, outlaw: DUSTER.shirt, stalker: MANTLE.near })[on('top')] ?? null;
export function torsoIn(g, P, t) {
  const c = on('top');
  if (c === 'don') doubleIn(g, P);
  else if (c === 'ronin') haoriIn(g, P);
  else if (c === 'outlaw') dusterIn(g, P);
  else if (c === 'stalker') mantleIn(g, P);
}
export function torsoFront(g, P, t, holster) {
  const c = on('top');
  if (c === 'don') doubleFront(g, P);
  else if (c === 'ronin') haoriFront(g, P, t);
  else if (c === 'outlaw') dusterFront(g, P, holster);
  else if (c === 'stalker') mantleFront(g, P, t);
}
// After the scarf: what sits over it (the Don's coat collar, the duster's cape, the mantle's strips).
export function torsoTop(g, P, t) {
  const c = on('top');
  if (c === 'outlaw') dusterCape(g, P);
  else if (c === 'stalker') mantleTop(g, P, t);
  if (on('back') === 'don') overcoatCollar(g, P);
}
// A sleeve over the whole arm, its cuff, and what's on it. True when ours.
export function sleeve(g, S, Ar, near) {
  const c = on('top');
  if (c === 'don') doubleSleeve(g, S, Ar, near);
  else if (c === 'ronin') haoriSleeve(g, S, Ar, near);
  else if (c === 'outlaw') dusterSleeve(g, S, Ar, near);
  else if (c === 'stalker') mantleSleeve(g, S, Ar, near);
  return !!c;
}
// After the hand: rings, gloves.
export function handOver(g, Ar, near) {
  if (near && fullSet() === 'don') signet(g, Ar);
  if (on('top') === 'outlaw') gauntlet(g, Ar, near);
  if (on('top') === 'ronin' && near) kote(g, Ar);
}
// A leg: trousers and boot. True when ours.
export function leg(g, hip, L, ang, near, P, t) {
  const c = on('bot');
  if (c === 'don') pinLeg(g, hip, L, ang, near);
  else if (c === 'ronin') hakamaLeg(g, hip, L, ang, near, P);
  else if (c === 'outlaw') chapLeg(g, hip, L, ang, near, P, t);
  else if (c === 'stalker') wrapLeg(g, hip, L, ang, near, P);
  return !!c;
}
// What's over both legs at the hips (the hakama's front pleats).
export function hipsOver(g, P, r) {
  if (on('bot') === 'ronin') hakamaHips(g, P, r);
}
// The pack slot (sniper.js backpack, in the body frame). True when ours.
export function back(g, P, r, t, live) {
  const c = on('back');
  if (c === 'don') overcoatBack(g, P, r, live);
  else if (c === 'ronin') nodachi(g, P, r, live);
  else if (c === 'outlaw') trailRoll(g, P, r, live);
  else if (c === 'stalker') hidePack(g, P, r, live);
  return !!c;
}
// Behind everything, at rest, when nothing swings them (portraits, films without o.tail): the long parts.
export function behind(g, P, r, t, live) {
  if (live) return;
  if (on('back') === 'don') overcoatLive(g, P, r, null);
  if (on('top') === 'outlaw') dusterLive(g, P, r, null);
  if (on('top') === 'stalker') mantleLive(g, P, r, null);
  if (on('back') === 'ronin') nodachiLive(g, P, r, null);
  if (on('back') === 'outlaw') trailLive(g, P, r, null);
  if (on('mask') === 'stalker') veilLive(g, P, r, null);
}
// Live, behind the stamped body: called from sniper.js `under` with TAIL_AT set. head: [x, y, tilt] where the head goes.
export function under(g, P, r, at, head) {
  if (!at) return;
  A = at;
  try {
    if (on('back') === 'don') overcoatLive(g, P, r, at);
    if (on('top') === 'outlaw') dusterLive(g, P, r, at);
    if (on('top') === 'stalker') mantleLive(g, P, r, at);
    if (on('back') === 'ronin') nodachiLive(g, P, r, at);
    if (on('back') === 'outlaw') trailLive(g, P, r, at);
    if (on('mask') === 'stalker') veilLive(g, P, r, at, head);
  } finally {
    A = null;
  }
}

// A part that swings: in a fight, the spring at its anchor (feet frame, drawn there); at rest, straight down in the body frame.
// paint(g, p, a, st, u): p the anchor and a the angle in the frame drawn in, st the spring (or a still one), u body units per unit.
function hung(g, key, anchor, heavy, paint, kk, dd) {
  if (!A) return paint(g, anchor, PI / 2 + 0.12, { ph: 0, sp: 0, av: 0 }, 1);
  const k = feet(g, anchor);
  const st = swing(key, k, heavy, kk, dd);
  const u = A.s / Math.abs(A.my);
  g.save();
  g.setTransform(A.M0);
  paint(g, k, feetAng(st.a), st, u);
  g.restore();
}
// The same for a part with several anchors (a hem): pts in the body frame, all on one spring at pts[0].
function hungMany(g, key, pts, heavy, paint, kk, dd) {
  if (!A) return paint(g, pts, PI / 2 + 0.1, { ph: 0, sp: 0, av: 0 }, 1);
  const ks = pts.map((p) => feet(g, p));
  const st = swing(key, ks[0], heavy, kk, dd);
  const u = A.s / Math.abs(A.my);
  g.save();
  g.setTransform(A.M0);
  paint(g, ks, feetAng(st.a), st, u);
  g.restore();
}
// Where a body-frame point under the hip frame sits (r.hip, leaned).
const hipPt = (P, r, x, y) => add(r.hip, rot(x, y, P.lean));

// ==================================================================================================================================
// THE DON. Black on black, one oxblood and a little gold; the fedora low enough to put his eyes in its shadow, the overcoat worn over the
// shoulders, sleeves empty. References: 1930s gangster silhouettes (wide snap brim, square padded shoulders, the coat on the shoulders).
// ==================================================================================================================================
const FELT = { crown: '#24242c', brim: '#1d1d24', band: '#6a1824', edge: '#c9a04a' };
const CROW = { vane: '#17181d', sheen: 'rgba(110,150,160,.42)', quill: 'rgba(200,205,220,.5)' };
const SILK = { face: '#202027', fold: 'rgba(190,196,222,.26)', thread: 'rgba(214,170,78,.7)' };
const DOUBLE = { near: '#2b2b34', far: '#1e1e25', pin: 'rgba(180,180,205,.4)', lapel: '#363641', satin: 'rgba(200,206,232,.28)', shirt: '#121214', tie: '#7e1824', gold: '#d4a548' };
const PIN = { near: '#2b2b34', far: '#1e1e25', pin: 'rgba(180,180,205,.4)', spat: '#3c3c45', spatD: '#2b2b32', shoe: '#111113' };
const COAT = { near: '#202027', far: '#16161c', lining: '#7e1824', liningD: '#561019', collar: '#2e2c33', curl: 'rgba(170,160,180,.34)' };

// The Undertaker Fedora: black felt, a deep teardrop crown, a wide brim snapped down at the front so the eyes sit in its shadow, an
// oxblood band edged in gold. Head frame, facing +x.
function fedora(g, rx, ry, s) {
  g.save();
  // Tipped forward a touch: the threat is in the brim.
  g.translate(0, ry * 0.02);
  g.rotate(0.05);
  const brim = () => {
    g.moveTo(-rx * 1.5, -ry * 0.3);
    g.quadraticCurveTo(-rx * 1.2, -ry * 0.02, -rx * 0.4, ry * 0.06);
    g.quadraticCurveTo(rx * 0.8, ry * 0.12, rx * 1.72, ry * 0.42);
    g.quadraticCurveTo(rx * 1.8, ry * 0.3, rx * 1.66, ry * 0.2);
    g.quadraticCurveTo(rx * 0.7, -ry * 0.1, -rx * 0.5, -ry * 0.18);
    g.quadraticCurveTo(-rx * 1.2, -ry * 0.26, -rx * 1.5, -ry * 0.3);
    g.closePath();
  };
  inked(g, FELT.brim, brim, 1.7);
  clipTo(g, brim, () => {
    fillP(g, 'rgba(255,255,255,.07)', () => g.ellipse(rx * 0.6, ry * 0.02, rx * 0.9, ry * 0.08, 0.14, 0, TAU));
  });
  // The brim's bound edge catching the light.
  strokeP(g, RIM, 0.6 * s, () => {
    g.moveTo(-rx * 0.4, ry * 0.07);
    g.quadraticCurveTo(rx * 0.8, ry * 0.15, rx * 1.58, ry * 0.37);
  });
  // A low crown, tapered, the top creased down the middle and pinched at the front: a fedora, never a bowler.
  const crown = () => {
    g.moveTo(-rx * 0.92, -ry * 0.14);
    g.lineTo(-rx * 0.84, -ry * 0.78);
    g.quadraticCurveTo(-rx * 0.8, -ry * 1.0, -rx * 0.5, -ry * 1.02);
    g.quadraticCurveTo(-rx * 0.12, -ry * 0.9, rx * 0.2, -ry * 0.98);
    g.quadraticCurveTo(rx * 0.62, -ry * 1.04, rx * 0.8, -ry * 0.86);
    g.quadraticCurveTo(rx * 0.96, -ry * 0.62, rx * 1.0, ry * 0.02);
    g.quadraticCurveTo(0, -ry * 0.2, -rx * 0.92, -ry * 0.14);
    g.closePath();
  };
  inked(g, FELT.crown, crown, 1.8);
  clipTo(g, crown, () => {
    // The far side in shade, a light down the near front, the pinch as a hollow, the crease as a groove lit along its lip.
    fillP(g, 'rgba(0,0,0,.45)', () => g.ellipse(-rx * 0.9, -ry * 0.5, rx * 0.4, ry * 0.7, 0.1, 0, TAU));
    fillP(g, 'rgba(255,255,255,.06)', () => g.ellipse(rx * 0.35, -ry * 0.62, rx * 0.32, ry * 0.22, -0.3, 0, TAU));
    fillP(g, 'rgba(0,0,0,.5)', () => g.ellipse(rx * 0.72, -ry * 0.6, rx * 0.12, ry * 0.2, -0.3, 0, TAU));
    strokeP(g, 'rgba(0,0,0,.7)', 1.1 * s, () => {
      g.moveTo(-rx * 0.62, -ry * 0.92);
      g.quadraticCurveTo(-rx * 0.1, -ry * 0.78, rx * 0.56, -ry * 0.88);
    });
  });
  strokeP(g, RIM, 0.6 * s, () => {
    g.moveTo(-rx * 0.8, -ry * 0.98);
    g.quadraticCurveTo(-rx * 0.5, -ry * 1.06, -rx * 0.2, -ry * 0.94);
    g.moveTo(rx * 0.05, -ry * 0.96);
    g.quadraticCurveTo(rx * 0.5, -ry * 1.06, rx * 0.78, -ry * 0.88);
  });
  // The band: oxblood silk, a gold edge along its top, the flat bow behind.
  const band = () => {
    g.moveTo(-rx * 0.97, -ry * 0.38);
    g.quadraticCurveTo(0, -ry * 0.5, rx * 1.0, -ry * 0.2);
    g.lineTo(rx * 0.98, ry * 0.02);
    g.quadraticCurveTo(0, -ry * 0.2, -rx * 0.94, -ry * 0.14);
    g.closePath();
  };
  inked(g, FELT.band, band, 1.1);
  strokeP(g, FELT.edge, 0.6 * s, () => {
    g.moveTo(-rx * 0.94, -ry * 0.34);
    g.quadraticCurveTo(0, -ry * 0.46, rx * 0.97, -ry * 0.17);
  });
  g.save();
  g.translate(-rx * 0.9, -ry * 0.25);
  inked(g, FELT.band, () => g.roundRect(-2.2 * s, -1.6 * s, 3 * s, 3.2 * s, 0.6 * s), 0.8);
  g.restore();
  // A crow's feather tucked in the band behind the bow, swept up and back: the undertaker's mark, and it breaks the fedora's outline.
  const vane = () => {
    g.moveTo(-rx * 0.78, -ry * 0.3);
    g.quadraticCurveTo(-rx * 1.02, -ry * 0.86, -rx * 1.52, -ry * 1.22);
    g.quadraticCurveTo(-rx * 1.3, -ry * 0.7, -rx * 0.94, -ry * 0.22);
    g.closePath();
  };
  inked(g, CROW.vane, vane, 1.1);
  clipTo(g, vane, () => {
    strokeP(g, CROW.sheen, 1.2 * s, () => {
      g.moveTo(-rx * 0.86, -ry * 0.36);
      g.quadraticCurveTo(-rx * 1.08, -ry * 0.82, -rx * 1.46, -ry * 1.16);
    });
    // Barbs split at the edge.
    strokeP(g, 'rgba(0,0,0,.8)', 0.5 * s, () => {
      for (const t of [0.35, 0.55, 0.72]) {
        g.moveTo(-rx * (0.86 + t * 0.5), -ry * (0.34 + t * 0.74));
        g.lineTo(-rx * (1.0 + t * 0.56), -ry * (0.3 + t * 0.6));
      }
    });
  });
  strokeP(g, CROW.quill, 0.45 * s, () => {
    g.moveTo(-rx * 0.84, -ry * 0.24);
    g.quadraticCurveTo(-rx * 1.06, -ry * 0.8, -rx * 1.5, -ry * 1.2);
  });
  g.restore();
}
// The Black Silk: pulled up to the eyes, crisp, one gold thread along its top; knotted behind, its fringed tail the live one.
function blackSilk(g, rx, ry, s) {
  const top = () => {
    g.moveTo(-rx * 1.1, ry * 0.24);
    g.quadraticCurveTo(rx * 0.05, ry * 0.8, rx * 1.12, ry * 0.6);
  };
  clipTo(g, () => headPath(g, rx, ry), () => {
    fillP(g, SILK.face, () => {
      top();
      g.lineTo(rx * 1.2, ry * 1.2);
      g.lineTo(-rx * 1.2, ry * 1.2);
      g.closePath();
    });
    // The pull from the knot: one long sheen and two hard folds.
    strokeP(g, SILK.fold, 0.8 * s, () => {
      g.moveTo(-rx * 0.6, ry * 0.5);
      g.quadraticCurveTo(rx * 0.3, ry * 0.86, rx * 1.0, ry * 0.72);
    });
    strokeP(g, 'rgba(0,0,0,.6)', 0.9 * s, () => {
      g.moveTo(-rx * 0.8, ry * 0.5);
      g.quadraticCurveTo(-rx * 0.2, ry * 0.96, rx * 0.6, ry * 1.0);
      g.moveTo(-rx * 0.9, ry * 0.6);
      g.quadraticCurveTo(-rx * 0.5, ry * 1.0, 0, ry * 1.1);
    });
    fillP(g, 'rgba(0,0,0,.4)', () => g.ellipse(-rx * 0.75, ry * 0.95, rx * 0.55, ry * 0.4, 0, 0, TAU));
  });
  strokeP(g, INK, 1.1 * s, top);
  strokeP(g, SILK.thread, 0.45 * s, () => {
    g.moveTo(-rx * 0.95, ry * 0.36);
    g.quadraticCurveTo(rx * 0.05, ry * 0.88, rx * 1.06, ry * 0.7);
  });
  inked(g, SILK.face, () => g.ellipse(-rx * 0.98, ry * 0.36, 1.6 * s, 1.3 * s, 0, 0, TAU), 0.8);
}
// The Pallbearer Double: black, a faint pinstripe, padded square shoulders, wide peaked lapels, a black shirt, an oxblood tie with a gold
// bar, a gold watch chain across the front.
function doubleUnder(g, P) {
  const T = O.torso;
  const B = O.bot;
  // The jacket's skirt over the hips, cut square, the vent behind.
  inked(g, DOUBLE.near, () => {
    g.moveTo(-B - 0.6, -2);
    g.lineTo(B + 0.8, -2);
    g.lineTo(B + 1.2, 4.6);
    g.lineTo(-B - 1.6, 5);
    g.closePath();
  }, 1.3);
  strokeP(g, 'rgba(0,0,0,.5)', 0.7, () => {
    g.moveTo(-B - 0.6, 0.6);
    g.lineTo(-B - 1.2, 4.8);
  });
  // The padded shoulders: a square line over each.
  inked(g, DOUBLE.near, () => g.roundRect(-O.top - 2.6, -T - 2, O.top * 2 + 5.2, 4, [2.4, 2.4, 0.6, 0.6]), 1.3);
}
function doubleIn(g, P) {
  const T = O.torso;
  for (let x = -O.bot; x < O.bot; x += 1.6) strokeP(g, DOUBLE.pin, 0.32, () => {
    g.moveTo(x, -T - 2);
    g.lineTo(x + P.lean * 2, 3);
  });
}
function doubleFront(g, P) {
  const T = O.torso;
  // The shirt's V, the tie with its bar.
  inked(g, DOUBLE.shirt, () => {
    g.moveTo(O.top * 0.05, -T + 0.4);
    g.lineTo(O.top + 0.6, -T + 0.4);
    g.lineTo(O.top * 0.55, -T * 0.42);
    g.closePath();
  }, 0.8);
  inked(g, DOUBLE.tie, () => {
    g.moveTo(O.top * 0.5, -T + 1.2);
    g.lineTo(O.top * 0.86, -T + 1.2);
    g.lineTo(O.top * 0.8, -T * 0.5);
    g.lineTo(O.top * 0.6, -T * 0.42);
    g.closePath();
  }, 0.6);
  fillP(g, DOUBLE.gold, () => g.rect(O.top * 0.42, -T * 0.68, 1.6, 0.45));
  // The near lapel: wide, peaked up toward the shoulder, its satin face lit.
  const lapel = () => {
    g.moveTo(O.top * 0.05, -T + 0.2);
    g.lineTo(-O.top * 0.1, -T - 1.9);
    g.lineTo(O.top * 0.6, -T - 0.4);
    g.lineTo(O.top * 0.4, -T + 1.8);
    g.lineTo(O.top * 0.55, -T * 0.42);
    g.lineTo(O.top * 0.2, -T * 0.34);
    g.closePath();
  };
  inked(g, DOUBLE.lapel, lapel, 0.9);
  clipTo(g, lapel, () => fillP(g, DOUBLE.satin, () => g.ellipse(O.top * 0.3, -T * 0.8, 1.4, 4, -0.2, 0, TAU)));
  // Two rows of buttons, the near one lit; the watch chain looping from a button to the pocket.
  for (const [x, y] of [[O.bot * 0.62, -T * 0.32], [O.bot * 0.62, -T * 0.12], [O.bot * 0.05, -T * 0.34], [O.bot * 0.05, -T * 0.14]])
    inked(g, '#2a2a31', () => g.arc(x, y, 0.75, 0, TAU), 0.5);
  strokeP(g, DOUBLE.gold, 0.55, () => {
    g.moveTo(O.bot * 0.62, -T * 0.22);
    g.quadraticCurveTo(O.bot * 0.1, -T * 0.02, -O.bot * 0.55, -T * 0.2);
  });
  fillP(g, DOUBLE.gold, () => g.arc(-O.bot * 0.55, -T * 0.2, 0.7, 0, TAU));
  // A crimson carnation in the near lapel: the one soft thing on him.
  for (let k = 0; k < 5; k++) inked(g, k % 2 ? '#8e1620' : '#b3202b', () => g.arc(O.top * 0.52 + Math.cos(k * 1.3) * 0.7, -T + 1.6 + Math.sin(k * 1.3) * 0.7, 0.85, 0, TAU), 0.4);
  // The breast pocket with a gold-edged square.
  inked(g, '#2a0b12', () => g.roundRect(-O.bot * 0.2, -T * 0.7, 2.4, 1.2, 0.3), 0.5);
  fillP(g, DOUBLE.gold, () => g.rect(-O.bot * 0.2, -T * 0.7, 2.4, 0.3));
}
function doubleSleeve(g, S, Ar, near) {
  const c = near ? DOUBLE.near : DOUBLE.far;
  const w = mid(Ar.j, Ar.e, 0.74);
  for (const [col, lw] of [[INK, 6.6], [c, 4.9]]) strokeP(g, col, lw, () => {
    g.moveTo(S[0], S[1]);
    g.lineTo(Ar.j[0], Ar.j[1]);
    g.lineTo(w[0], w[1]);
  });
  if (near) strokeP(g, DOUBLE.pin, 0.4, () => {
    g.moveTo(S[0], S[1] - 1);
    g.lineTo(Ar.j[0], Ar.j[1] - 1.2);
    g.lineTo(w[0], w[1] - 1);
  });
  // The shoulder's padded top, and a black shirt cuff with a gold link.
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, DOUBLE.shirt, () => g.roundRect(l * 0.7, -2.2, 1.6, 4.4, 0.5), 0.6);
    if (near) fillP(g, DOUBLE.gold, () => g.arc(l * 0.78, 0.6, 0.55, 0, TAU));
  });
}
// The full set: a gold signet on the gun hand.
function signet(g, Ar) {
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, GOLD, () => g.roundRect(l - 1.2, -1.9, 2, 1.4, 0.4), 0.6);
    fillP(g, '#5c0f19', () => g.rect(l - 0.7, -1.7, 1, 0.9));
  });
}
// The Wake Pinstripes: black, a sharp crease and a faint chalk stripe; grey spats over black shoes.
function pinLeg(g, hip, L, ang, near) {
  const c = near ? PIN.near : PIN.far;
  for (const [col, lw] of [[INK, 7.4], [c, 5.6]]) strokeP(g, col, lw, () => {
    g.moveTo(hip[0], hip[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(L.e[0], L.e[1]);
  }, 'butt');
  // The knee's round join.
  fillP(g, c, () => g.arc(L.j[0], L.j[1], 2.75, 0, TAU));
  for (const dy of [-1.3, 1.3]) strokeP(g, near ? PIN.pin : 'rgba(150,150,172,.12)', 0.35, () => {
    const o = (p) => [p[0] + dy * 0.2, p[1] + dy];
    g.moveTo(...o(hip));
    g.lineTo(...o(L.j));
    g.lineTo(...o(L.e));
  });
  // The crease, lit.
  if (near) strokeP(g, 'rgba(200,206,230,.18)', 0.5, () => {
    g.moveTo(L.j[0] + 1.2, L.j[1] - 0.6);
    g.lineTo(L.e[0] + 1.2, L.e[1] - 1);
  });
  spatShoe(g, L.e, ang, near);
}
function spatShoe(g, a, ang, near) {
  const [Lb, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  // The shoe: long, a pointed toe, polished.
  inked(g, PIN.shoe, () => {
    g.moveTo(-Lb * 0.3, h * 0.55);
    g.lineTo(Lb * 0.7, h * 0.55);
    g.quadraticCurveTo(Lb * 0.92, h * 0.52, Lb * 0.86, h * 0.28);
    g.quadraticCurveTo(Lb * 0.62, h * 0.04, Lb * 0.24, -h * 0.1);
    g.lineTo(-Lb * 0.32, -h * 0.05);
    g.closePath();
  }, 1.4);
  fillP(g, 'rgba(255,255,255,.3)', () => g.ellipse(Lb * 0.6, h * 0.12, Lb * 0.14, h * 0.06, -0.35, 0, TAU));
  // The spat over the instep, buttoned on the outside.
  inked(g, near ? PIN.spat : PIN.spatD, () => {
    g.moveTo(-Lb * 0.32, -h * 0.6);
    g.lineTo(Lb * 0.12, -h * 0.6);
    g.quadraticCurveTo(Lb * 0.34, -h * 0.2, Lb * 0.38, h * 0.12);
    g.lineTo(-Lb * 0.3, h * 0.3);
    g.closePath();
  }, 1);
  if (near) for (let k = 0; k < 3; k++) fillP(g, '#3a3a42', () => g.arc(-Lb * 0.18 + k * Lb * 0.14, -h * 0.25 + k * h * 0.1, 0.36, 0, TAU));
  // The sole's edge, a hair of light on black.
  strokeP(g, 'rgba(200,205,220,.28)', 0.35, () => { g.moveTo(-Lb * 0.2, h * 0.5); g.lineTo(Lb * 0.7, h * 0.5); });
  g.restore();
}
// The Widow's Cape: an opera cape to the hips, black wool over an oxblood lining that shows when it kicks out behind him, an astrakhan
// collar, a gold chain across the chest. The whole cape hangs from the shoulders on its spring (capeLive); the collar and chain are drawn
// over the scarf (capeCollar). Not a long coat: Adrian turned that down on Dec 15 ("i dont like that mafia coat").
function overcoatBack(g, P, r) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The yoke across the back of his shoulders, behind the torso.
  inked(g, COAT.near, () => {
    g.moveTo(-O.top - 3.6, -T - 2.2);
    g.quadraticCurveTo(-O.top, -T - 3.8, O.top + 1, -T - 1.6);
    g.lineTo(O.top, -T + 3);
    g.lineTo(-O.bot - 3, -T + 5);
    g.closePath();
  }, 1.3);
  g.restore();
}
function overcoatCollar(g, P) {
  const T = O.torso;
  // The near side of the cape over the shoulder, cut square.
  inked(g, COAT.near, () => {
    g.moveTo(-O.top - 2.4, -T - 2.4);
    g.quadraticCurveTo(-O.top * 0.2, -T - 3.6, O.top + 1.8, -T - 1.2);
    g.quadraticCurveTo(O.top + 2.6, -T + 2.4, O.top + 1.4, -T + 5.6);
    g.lineTo(O.top - 0.6, -T + 4.4);
    g.quadraticCurveTo(-O.top * 0.4, -T + 1.6, -O.top - 2.4, -T + 1.6);
    g.closePath();
  }, 1.3);
  strokeP(g, COAT.lining, 0.9, () => {
    g.moveTo(O.top + 1.5, -T + 5.4);
    g.lineTo(O.top - 0.4, -T + 4.4);
  });
  strokeP(g, RIM, 0.6, () => {
    g.moveTo(-O.top - 1.6, -T - 2.6);
    g.quadraticCurveTo(-O.top * 0.2, -T - 3.6, O.top + 1.4, -T - 1.4);
  });
  // The astrakhan collar round the back of the neck.
  inked(g, COAT.collar, () => {
    g.moveTo(-O.top - 2.8, -T - 1.2);
    g.quadraticCurveTo(-O.top - 2, -T - 4.8, O.top * 0.1, -T - 3.6);
    g.lineTo(O.top * 0.3, -T - 1.4);
    g.quadraticCurveTo(-O.top, -T - 1.8, -O.top - 2.8, -T - 1.2);
    g.closePath();
  }, 1.1);
  for (let k = 0; k < 6; k++) strokeP(g, COAT.curl, 0.45, () => g.arc(-O.top - 1.8 + k * 1.3, -T - 2.8 + Math.abs(k - 2.5) * 0.2, 0.55, 0.4, 5));
  // The chain clasp, gold, across the chest from the near edge of the cape to the collar.
  strokeP(g, DOUBLE.gold, 0.55, () => {
    g.moveTo(O.top + 1.2, -T + 3.6);
    g.quadraticCurveTo(O.top * 0.5, -T + 3.4, -O.top * 0.2, -T - 1.6);
  });
  for (const [x, y] of [[O.top + 1.2, -T + 3.6], [-O.top * 0.2, -T - 1.6]]) inked(g, DOUBLE.gold, () => g.arc(x, y, 0.85, 0, TAU), 0.5);
}
// The cape from the shoulders to the hips, behind him: a column per fold along the back, all on one spring at the shoulders.
function overcoatLive(g, P, r) {
  const T = O.torso;
  const top = [hipPt(P, r, -O.top - 3.6, -T - 2), hipPt(P, r, -O.top - 1.2, -T - 2.8), hipPt(P, r, O.top * 0.6, -T - 2.2)];
  hungMany(g, 'cape', top, 240, (h, ks, a, st, u) => {
    const lens = [T + 6, T + 5.4, T + 3].map((v) => v * u);
    const amp = 0.06 + 0.2 * st.sp;
    // The back edge flares out more than the front, and more the faster he goes.
    const cols = clothCols(ks, lens, (j) => a + (1 - j) * (0.2 + 0.3 * st.sp), 5, st.ph, amp);
    drawCloth(h, cols, COAT.near, { u, lining: COAT.lining, liningW: 3.2 * u, rim: 'rgba(196,200,222,.5)' });
    // Where it lifts, the lining shows: a red wedge along the back edge, growing with speed.
    if (st.sp > 0.08) {
      const c = cols[0];
      const d = cols[1];
      const k = clamp(st.sp * 1.4, 0, 1);
      inked(h, COAT.liningD, () => {
        h.moveTo(c[1][0], c[1][1]);
        for (let i = 2; i < c.length; i++) h.lineTo(c[i][0], c[i][1]);
        for (let i = d.length - 1; i >= 2; i--) h.lineTo(lerp(c[i][0], d[i][0], 0.35 * k), lerp(c[i][1], d[i][1], 0.35 * k));
        h.closePath();
      }, 0.8 * u);
    }
  }, 55, 6.5);
}

// ==================================================================================================================================
// THE RONIN. Black lacquer, iron and one crimson; the kasa wide and low with a sword's cut in its edge, an oni's iron face below it, one
// great shoulder plate, the long blade across his back with its red cord on the wind. References: samurai armour (kasa, menpo, sode,
// kote, hakama, kyahan, waraji), Ghost of Tsushima's concept art (a dark muted palette, cloth and armour mixed, cords that catch wind).
// ==================================================================================================================================
const HAORI = { near: '#27242a', far: '#1b191d', red: '#8a171c', redL: '#b02a22', under: '#6a1218', plate: '#2e2d34', plateL: '#4c4b53', lace: '#a82222', gold: '#c49a40' };
const KASA = { top: '#25232a', under: '#121114', straw: 'rgba(200,180,130,.24)', cord: '#b02a22' };
const IRON = { face: '#2b2a31', light: '#4c4b53', tooth: '#e8e0c8', mouth: '#6a0e12', bristle: '#c9c3b4', rim: 'rgba(210,215,230,.4)' };
const HAKAMA = { near: '#36353c', far: '#27262c', pleat: 'rgba(0,0,0,.45)', wrap: '#48474f', wrapL: 'rgba(210,210,220,.24)', tabi: '#18171a', straw: '#9c8656' };

// The Split Kasa: a wide flat cone of black-lacquered straw, low over the eyes; a notch cut out of its back edge by a blade, the straw
// frayed there; a crimson cord under the jaw.
function kasa(g, rx, ry, s) {
  g.save();
  g.translate(0, ry * 0.1);
  g.rotate(0.07);
  const ax = rx * 0.15;
  const ay = -ry * 1.12;
  const L = -rx * 2.05;
  const R = rx * 2.15;
  const yb = ry * 0.06;
  const cone = () => {
    g.moveTo(ax, ay);
    g.quadraticCurveTo(rx * 1.2, -ry * 0.5, R, yb + ry * 0.12);
    g.quadraticCurveTo(rx * 0.1, ry * 0.32, -rx * 0.95, yb + ry * 0.06);
    // The cut: a V bitten out of the back edge.
    g.lineTo(-rx * 1.18, -ry * 0.22);
    g.lineTo(-rx * 1.42, yb - ry * 0.02);
    g.quadraticCurveTo(-rx * 1.8, -ry * 0.02, L, yb - ry * 0.1);
    g.quadraticCurveTo(-rx * 1.1, -ry * 0.6, ax, ay);
    g.closePath();
  };
  inked(g, KASA.top, cone, 1.8);
  clipTo(g, cone, () => {
    // Straw ribs fanning from the top, the far side in shade, a lacquer shine across the near slope.
    for (let k = 0; k <= 12; k++) {
      const x = lerp(L, R, k / 12);
      strokeP(g, KASA.straw, 0.5 * s, () => {
        g.moveTo(ax, ay);
        g.lineTo(x, yb + ry * 0.3);
      });
    }
    fillP(g, 'rgba(0,0,0,.42)', () => g.ellipse(-rx * 1.2, -ry * 0.2, rx * 0.9, ry * 0.6, 0.3, 0, TAU));
    fillP(g, 'rgba(255,255,255,.1)', () => g.ellipse(rx * 0.75, -ry * 0.5, rx * 0.55, ry * 0.12, 0.5, 0, TAU));
    // The underside showing along the front lip.
    fillP(g, KASA.under, () => {
      g.moveTo(-rx * 0.95, yb + ry * 0.06);
      g.quadraticCurveTo(rx * 0.1, ry * 0.32, R, yb + ry * 0.12);
      g.quadraticCurveTo(rx * 0.1, ry * 0.18, -rx * 0.95, yb - ry * 0.04);
      g.closePath();
    });
  });
  strokeP(g, RIM, 0.7 * s, () => {
    g.moveTo(ax + rx * 0.05, ay + ry * 0.06);
    g.quadraticCurveTo(rx * 1.2, -ry * 0.46, R - rx * 0.1, yb + ry * 0.08);
  });
  // Frayed straw at the cut.
  for (const [x, y, a] of [[-1.2, -0.18, 2.2], [-1.3, -0.08, 2.6], [-1.38, 0.0, 2.9], [-1.1, -0.05, 1.9]])
    strokeP(g, '#3a3428', 0.5 * s, () => {
      g.moveTo(rx * x, ry * y);
      g.lineTo(rx * x + Math.cos(a) * 2.4 * s, ry * y + Math.sin(a) * 2.4 * s);
    });
  g.restore();
  // The cord: from inside the brim behind the ear, under the jaw, tied at the front of the chin.
  corded(g, KASA.cord, 0.9 * s, () => {
    g.moveTo(-rx * 0.8, ry * 0.32);
    g.quadraticCurveTo(-rx * 0.6, ry * 1.1, rx * 0.4, ry * 1.04);
  });
  inked(g, KASA.cord, () => g.arc(rx * 0.42, ry * 1.02, 1.2 * s, 0, TAU), 0.6);
}
// The Oni Menpo: black iron from the cheekbones down, a hooked nose, a snarl cut into it with bone teeth on a red mouth, a white bristle
// moustache, and three lames hanging at the throat.
function oniMenpo(g, rx, ry, s) {
  // The throat lames first, under the jaw.
  for (let k = 2; k >= 0; k--) {
    const y = ry * (0.9 + k * 0.2);
    inked(g, k % 2 ? IRON.face : '#24232a', () => {
      g.moveTo(-rx * 0.7 + k * 0.6, y);
      g.quadraticCurveTo(0, y + ry * 0.12, rx * 0.66 - k * 0.8, y - ry * 0.04);
      g.lineTo(rx * 0.62 - k * 0.8, y + ry * 0.2);
      g.quadraticCurveTo(0, y + ry * 0.3, -rx * 0.66 + k * 0.6, y + ry * 0.18);
      g.closePath();
    }, 0.9);
    for (let i = 0; i < 4; i++) fillP(g, HAORI.lace, () => g.arc(-rx * 0.4 + i * rx * 0.3, y + ry * 0.12, 0.45 * s, 0, TAU));
  }
  const iron = () => {
    g.moveTo(-rx * 0.92, ry * 0.5);
    g.quadraticCurveTo(-rx * 0.2, ry * 0.62, rx * 0.25, ry * 0.66);
    // The nose, hooked out past the face.
    g.lineTo(rx * 0.82, ry * 0.58);
    g.quadraticCurveTo(rx * 1.14, ry * 0.6, rx * 1.08, ry * 0.8);
    g.lineTo(rx * 0.92, ry * 0.82);
    // The snarl and the jutting chin.
    g.lineTo(rx * 1.02, ry * 0.98);
    g.quadraticCurveTo(rx * 0.96, ry * 1.12, rx * 0.6, ry * 1.06);
    g.quadraticCurveTo(-rx * 0.4, ry * 1.08, -rx * 0.78, ry * 0.86);
    g.closePath();
  };
  inked(g, IRON.face, iron, 1.4);
  clipTo(g, iron, () => {
    fillP(g, 'rgba(0,0,0,.4)', () => g.ellipse(-rx * 0.6, ry * 0.8, rx * 0.45, ry * 0.3, 0, 0, TAU));
    // The cheek ridge, lit.
    strokeP(g, IRON.rim, 0.7 * s, () => {
      g.moveTo(-rx * 0.5, ry * 0.6);
      g.quadraticCurveTo(rx * 0.2, ry * 0.68, rx * 0.8, ry * 0.62);
    });
    strokeP(g, 'rgba(0,0,0,.6)', 0.8 * s, () => {
      g.moveTo(rx * 0.1, ry * 0.7);
      g.quadraticCurveTo(rx * 0.1, ry * 0.92, -rx * 0.3, ry * 1.0);
    });
  });
  // The mouth: a red slot with bone teeth, cut at the front.
  const mouth = () => {
    g.moveTo(rx * 0.5, ry * 0.86);
    g.quadraticCurveTo(rx * 0.78, ry * 0.84, rx * 0.98, ry * 0.88);
    g.lineTo(rx * 0.96, ry * 0.96);
    g.quadraticCurveTo(rx * 0.74, ry * 0.98, rx * 0.52, ry * 0.94);
    g.closePath();
  };
  inked(g, IRON.mouth, mouth, 0.7);
  clipTo(g, mouth, () => {
    for (let i = 0; i < 4; i++) fillP(g, IRON.tooth, () => g.rect(rx * (0.56 + i * 0.1), ry * 0.85, rx * 0.06, ry * 0.05));
    for (let i = 0; i < 3; i++) fillP(g, IRON.tooth, () => g.rect(rx * (0.6 + i * 0.11), ry * 0.92, rx * 0.06, ry * 0.05));
  });
  // Two fangs up from the jaw, and the bristle over the lip.
  for (const x of [0.58, 0.86]) inked(g, IRON.tooth, () => {
    g.moveTo(rx * x, ry * 0.98);
    g.lineTo(rx * (x + 0.05), ry * 0.78);
    g.lineTo(rx * (x + 0.1), ry * 0.98);
    g.closePath();
  }, 0.5);
  for (let i = 0; i < 6; i++) strokeP(g, IRON.bristle, 0.5 * s, () => {
    const x = rx * (0.4 + i * 0.1);
    g.moveTo(x, ry * 0.8);
    g.lineTo(x - rx * 0.06, ry * 0.86);
  });
  inked(g, HAORI.lace, () => g.ellipse(-rx * 0.94, ry * 0.56, 1.3 * s, 1.1 * s, 0, 0, TAU), 0.6);
}
// The Ash Haori: a black kimono crossed over a crimson under-collar, a crimson obi with the short sword's hilt at the front, one great
// lacquered shoulder plate on the near side laced in red, wide sleeves to the elbow, black armoured forearms.
function haoriUnder(g, P) {
  const T = O.torso;
  // The kimono's skirt, longer than the jacket, split at the side.
  inked(g, HAORI.near, () => {
    g.moveTo(-O.bot - 1, -2);
    g.lineTo(O.bot + 1, -2);
    g.lineTo(O.bot + 1.6, 6.4);
    g.lineTo(-O.bot - 2.2, 7);
    g.closePath();
  }, 1.3);
  strokeP(g, 'rgba(0,0,0,.5)', 0.7, () => {
    g.moveTo(0, 0);
    g.lineTo(0.4, 6.6);
  });
  void T;
}
function haoriIn(g, P) {
  const T = O.torso;
  // Faint woven texture: short diagonal hatching.
  for (let y = -T - 2; y < 2; y += 1.4) strokeP(g, 'rgba(120,110,130,.08)', 0.3, () => {
    g.moveTo(-O.bot, y);
    g.lineTo(O.bot, y + 2.4);
  });
  void P;
}
function haoriFront(g, P, t) {
  const T = O.torso;
  // The crossing: crimson under-collar, black over-collar edged lighter, down to the obi.
  inked(g, HAORI.under, () => {
    g.moveTo(-O.top * 0.4, -T - 0.6);
    g.lineTo(O.top * 0.9, -T - 0.2);
    g.lineTo(O.bot * 0.55, -3);
    g.lineTo(O.bot * 0.15, -3);
    g.closePath();
  }, 0.8);
  inked(g, HAORI.near, () => {
    g.moveTo(-O.top * 0.1, -T - 0.8);
    g.lineTo(O.top * 0.4, -T - 0.8);
    g.lineTo(O.bot * 0.9, -3);
    g.lineTo(O.bot * 0.35, -3);
    g.closePath();
  }, 0.8);
  strokeP(g, 'rgba(210,200,200,.2)', 0.5, () => {
    g.moveTo(O.top * 0.38, -T - 0.4);
    g.lineTo(O.bot * 0.86, -3.2);
  });
  // The obi, crimson with a black cord tied round it.
  inked(g, HAORI.red, () => g.roundRect(-O.bot - 0.6, -4, O.bot * 2 + 1.2, 3.8, 0.6), 1.1);
  fillP(g, 'rgba(255,255,255,.1)', () => g.rect(-O.bot, -3.8, O.bot * 2, 0.6));
  strokeP(g, '#120e10', 0.8, () => {
    g.moveTo(-O.bot - 0.4, -2.1);
    g.lineTo(O.bot + 0.4, -2.5);
  });
  // The short sword's hilt out of the obi, angled forward: a gold guard and a wrapped grip.
  g.save();
  g.translate(O.bot * 0.5, -2.4);
  g.rotate(-0.42);
  inked(g, '#0d0c0f', () => g.roundRect(0, -1, 7.2, 2, 0.8), 0.9);
  for (let k = 0; k < 4; k++) strokeP(g, HAORI.redL, 0.5, () => {
    g.moveTo(1.2 + k * 1.5, -0.9);
    g.lineTo(2 + k * 1.5, 0.9);
  });
  inked(g, HAORI.gold, () => g.ellipse(0, 0, 0.7, 1.7, 0, 0, TAU), 0.6);
  inked(g, HAORI.gold, () => g.rect(6.8, -0.9, 0.9, 1.8), 0.5);
  g.restore();
  void P;
  void t;
}
function haoriSleeve(g, S, Ar, near) {
  const c = near ? HAORI.near : HAORI.far;
  // The forearm armour: black plates down to the wrist, gold rivets on the near one.
  const w = mid(Ar.j, Ar.e, 0.8);
  for (const [col, lw] of [[INK, 5.6], [near ? HAORI.plate : '#141317', 4.2]]) strokeP(g, col, lw, () => {
    g.moveTo(Ar.j[0], Ar.j[1]);
    g.lineTo(w[0], w[1]);
  });
  along(g, Ar.j, Ar.e, (l) => {
    for (let k = 1; k < 4; k++) strokeP(g, 'rgba(0,0,0,.6)', 0.5, () => {
      g.moveTo(l * 0.2 * k, -2);
      g.lineTo(l * 0.2 * k, 2);
    });
    if (near) for (let k = 1; k < 4; k++) fillP(g, HAORI.gold, () => g.arc(l * 0.2 * k - 1, -1.2, 0.35, 0, TAU));
  });
  // The wide sleeve to the elbow, hanging open below the arm.
  along(g, S, Ar.j, (l) => {
    inked(g, c, () => {
      g.moveTo(-2, -2.8);
      g.lineTo(l + 1.6, -2.6);
      g.lineTo(l + 2.4, 3.4);
      g.quadraticCurveTo(l * 0.4, 6.4, -1.6, 3);
      g.closePath();
    }, 1.2);
    strokeP(g, 'rgba(0,0,0,.5)', 0.6, () => {
      g.moveTo(l * 0.3, 0);
      g.quadraticCurveTo(l * 0.6, 3, l * 0.9, 3.6);
    });
    strokeP(g, HAORI.under, 0.8, () => {
      g.moveTo(l + 1.6, -2.4);
      g.lineTo(l + 2.3, 3.2);
    });
  });
  // The great shoulder plate on the near side: four lacquered lames laced in crimson.
  if (near) along(g, S, Ar.j, (l) => {
    g.save();
    g.translate(0.6, 0);
    for (let k = 3; k >= 0; k--) {
      const x = -1.6 + k * 2.4;
      inked(g, k % 2 ? HAORI.plate : '#26252b', () => g.roundRect(x, -4.4, 2.8, 8.4, 0.6), 0.9);
      for (let i = 0; i < 4; i++) fillP(g, HAORI.lace, () => g.rect(x + 1, -3.4 + i * 2, 0.8, 0.9));
      strokeP(g, IRON.rim, 0.4, () => {
        g.moveTo(x + 0.2, -4.2);
        g.lineTo(x + 0.2, 3.6);
      });
    }
    g.restore();
    void l;
  });
}
function kote(g, Ar) {
  // A gold-edged plate over the back of the gun hand.
  along(g, Ar.j, Ar.e, (l) => inked(g, HAORI.plate, () => g.roundRect(l - 2.4, -2.6, 2.6, 1.6, 0.4), 0.6));
}
// The Ash Hakama: charcoal, wide and pleated, cut off below the knee; black shin wraps bound in a cross; split-toe tabi on straw sandals.
function hakamaLeg(g, hip, L, ang, near, P) {
  const c = near ? HAKAMA.near : HAKAMA.far;
  // The shin wrap first, to the ankle.
  for (const [col, lw] of [[INK, 5.6], [HAKAMA.wrap, 4.2]]) strokeP(g, col, lw, () => {
    g.moveTo(L.j[0], L.j[1]);
    g.lineTo(L.e[0], L.e[1]);
  });
  along(g, L.j, L.e, (l) => {
    for (let k = 0; k < 4; k++) strokeP(g, HAKAMA.wrapL, 0.45, () => {
      const x = l * (0.35 + k * 0.15);
      g.moveTo(x - 1.4, -1.9);
      g.lineTo(x + 1.4, 1.9);
      g.moveTo(x + 1.4, -1.9);
      g.lineTo(x - 1.4, 1.9);
    });
  });
  sandal(g, L.e, ang, near);
  // The leg of the hakama: wide at the hip, flaring to below the knee, two pleats.
  along(g, hip, L.j, (l) => {
    const e = l + 6;
    inked(g, c, () => {
      g.moveTo(-1.6, -4);
      g.lineTo(e - 0.4, -6.6);
      g.quadraticCurveTo(e + 0.8, 0, e, 6.8);
      g.lineTo(-1.6, 4);
      g.closePath();
    }, 1.3);
    strokeP(g, HAKAMA.pleat, 0.7, () => {
      g.moveTo(1, -1.4);
      g.lineTo(e - 0.4, -2);
      g.moveTo(1, 1.4);
      g.lineTo(e - 0.4, 2.2);
    });
    if (near) strokeP(g, 'rgba(210,210,225,.14)', 0.5, () => {
      g.moveTo(1, -3.2);
      g.lineTo(e - 0.8, -4.4);
    });
  });
  void P;
}
function sandal(g, a, ang, near) {
  const [Lb, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  // The straw sole under a black split-toe sock, the cord over the instep.
  inked(g, HAKAMA.straw, () => g.roundRect(-Lb * 0.32, h * 0.32, Lb * 1.04, h * 0.24, 0.6), 1);
  inked(g, near ? HAKAMA.tabi : '#0a090b', () => {
    g.moveTo(-Lb * 0.3, h * 0.34);
    g.lineTo(Lb * 0.66, h * 0.34);
    g.quadraticCurveTo(Lb * 0.74, -h * 0.05, Lb * 0.5, -h * 0.12);
    g.lineTo(Lb * 0.1, -h * 0.4);
    g.lineTo(-Lb * 0.28, -h * 0.4);
    g.closePath();
  }, 1.2);
  strokeP(g, 'rgba(0,0,0,.7)', 0.5, () => {
    g.moveTo(Lb * 0.55, h * 0.32);
    g.lineTo(Lb * 0.55, h * 0.06);
  });
  strokeP(g, HAORI.redL, 0.7, () => {
    g.moveTo(Lb * 0.05, -h * 0.3);
    g.lineTo(Lb * 0.45, h * 0.3);
  });
  g.restore();
}
// The back of the hakama at the hips: its stiff back plate.
function hakamaHips(g, P, r) {
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  inked(g, HAKAMA.near, () => g.roundRect(-O.bot - 2.2, -3.4, 4.2, 6.4, 1), 1);
  g.restore();
}
// The Nodachi: a long blade across his back, black lacquered scabbard with gold fittings, the hilt over the far shoulder, its crimson cord
// (nodachiLive) swinging from the guard.
// Hilt out behind his back under the kasa's edge, the scabbard down through to a tip by his knees: the shape reads past the hat.
const NODACHI_ = () => ({ a: [-O.bot - 13.5, -O.torso * 1.02], g: [-O.bot - 3, -O.torso * 0.64], tip: [O.bot + 7.5, 8] });
function nodachi(g, P, r) {
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  const { a, g: gd, tip } = NODACHI_();
  // The scabbard.
  for (const [col, lw] of [[INK, 4.4], ['#121115', 3]]) strokeP(g, col, lw, () => {
    g.moveTo(gd[0], gd[1]);
    g.lineTo(tip[0], tip[1]);
  });
  strokeP(g, IRON.rim, 0.5, () => {
    g.moveTo(gd[0] + 0.6, gd[1] - 0.6);
    g.lineTo(tip[0] + 0.5, tip[1] - 0.9);
  });
  for (const k of [0.2, 0.55]) {
    const p = mid(gd, tip, k);
    inked(g, HAORI.gold, () => g.arc(p[0], p[1], 1.4, 0, TAU), 0.6);
  }
  inked(g, HAORI.gold, () => g.arc(tip[0], tip[1], 1.5, 0, TAU), 0.6);
  // The hilt, wrapped in crimson over black, with a gold pommel; the guard.
  for (const [col, lw] of [[INK, 4], ['#0d0c0f', 2.8]]) strokeP(g, col, lw, () => {
    g.moveTo(gd[0], gd[1]);
    g.lineTo(a[0], a[1]);
  });
  along(g, gd, a, (l) => {
    for (let k = 0; k < 5; k++) strokeP(g, HAORI.redL, 0.6, () => {
      g.moveTo(1.2 + k * l * 0.17, -1.3);
      g.lineTo(2.2 + k * l * 0.17, 1.3);
    });
    inked(g, HAORI.gold, () => g.roundRect(l - 0.6, -1.6, 1.6, 3.2, 0.5), 0.6);
    inked(g, '#2a2730', () => g.ellipse(0, 0, 1, 3, 0, 0, TAU), 0.7);
    fillP(g, HAORI.gold, () => g.ellipse(0, 0, 0.4, 2.4, 0, 0, TAU));
  });
  g.restore();
}
function nodachiLive(g, P, r) {
  const N = NODACHI_();
  const p = hipPt(P, r, N.g[0] + 0.6, N.g[1] + 1);
  hung(g, 'cord', p, 110, (h, q, a, st, u) => {
    const L = chainPts(q, a, 5, 2.4 * u, st.ph, 0.35 + 0.3 * st.sp);
    corded(h, HAORI.redL, 1 * u, () => poly(h, L));
    const e = L[L.length - 1];
    // The tassel.
    inked(h, HAORI.lace, () => {
      h.moveTo(e[0] - 1 * u, e[1]);
      h.lineTo(e[0] + 1 * u, e[1]);
      h.lineTo(e[0] + Math.cos(a) * 3.4 * u + 1.2 * u, e[1] + Math.sin(a) * 3.4 * u);
      h.lineTo(e[0] + Math.cos(a) * 3.4 * u - 1.2 * u, e[1] + Math.sin(a) * 3.4 * u);
      h.closePath();
    }, 0.7 * u);
  }, 70, 6);
}

// ==================================================================================================================================
// THE OUTLAW. A man the posters talk about: flat black brim pulled low, a dust rag to the eyes, a long dark duster whose split tails ride
// out behind him, a gun belt, chaps with conchos, spurs that ring. Dust brown on black, bone and silver; no gold but the brass in the belt.
// References: spaghetti-western silhouettes (the duster's cape and split back, the flat-crowned hat), western concept sheets.
// ==================================================================================================================================
const HAT = { felt: '#2b231a', brim: '#231c15', band: '#4c3626', silver: '#d4d7dd', hole: '#d9c9a0', rattle: '#d2c29a', rattleD: '#a8966c' };
const RAG = { cloth: '#5e1a17', dot: 'rgba(232,220,196,.7)', fold: 'rgba(0,0,0,.55)' };
const DUSTER = { coat: '#5c4a37', far: '#443629', dust: 'rgba(210,184,140,.2)', shirt: '#4a3a2c', vest: '#201b1d', button: '#c4c7ce', belt: '#5c3e25', brass: '#d4a444', bone: '#e6dcc2' };
const CHAPS = { leg: '#26242b', far: '#1b191e', leather: '#6e4629', leatherD: '#4e311b', silver: '#d4d7dd', boot: '#30231a', bootL: '#5c4432' };
const ROLL = { a: '#702824', b: '#30231f', strap: '#4c3521', rope: '#a08055', can: '#6e6960', canD: '#4a4640' };

// Dead Man's Brim: a flat-brimmed black hat, the crown creased down the middle, a band of silver conchos, a bullet hole through the crown,
// a rattlesnake's rattle hanging from the back of the brim.
function deadMansBrim(g, rx, ry, s) {
  g.save();
  g.translate(0, ry * 0.04);
  g.rotate(0.06);
  const brim = () => {
    g.moveTo(-rx * 1.66, -ry * 0.34);
    g.quadraticCurveTo(-rx * 1.76, -ry * 0.12, -rx * 1.4, -ry * 0.08);
    g.lineTo(rx * 1.5, ry * 0.18);
    g.quadraticCurveTo(rx * 1.86, ry * 0.2, rx * 1.84, ry * 0.02);
    g.quadraticCurveTo(rx * 0.3, -ry * 0.18, -rx * 1.66, -ry * 0.34);
    g.closePath();
  };
  inked(g, HAT.brim, brim, 1.7);
  strokeP(g, RIM, 0.6 * s, () => {
    g.moveTo(-rx * 1.6, -ry * 0.31);
    g.quadraticCurveTo(rx * 0.3, -ry * 0.15, rx * 1.8, ry * 0.02);
  });
  // A flat-topped crown, a deep crease, dents pinched in each side.
  const crown = () => {
    g.moveTo(-rx * 0.86, -ry * 0.2);
    g.lineTo(-rx * 0.8, -ry * 0.96);
    g.quadraticCurveTo(-rx * 0.6, -ry * 1.08, -rx * 0.2, -ry * 1.0);
    g.quadraticCurveTo(rx * 0.05, -ry * 0.9, rx * 0.3, -ry * 1.0);
    g.quadraticCurveTo(rx * 0.72, -ry * 1.1, rx * 0.84, -ry * 0.92);
    g.lineTo(rx * 0.94, -ry * 0.02);
    g.quadraticCurveTo(0, -ry * 0.16, -rx * 0.86, -ry * 0.2);
    g.closePath();
  };
  inked(g, HAT.felt, crown, 1.8);
  clipTo(g, crown, () => {
    fillP(g, 'rgba(0,0,0,.45)', () => g.ellipse(-rx * 0.85, -ry * 0.6, rx * 0.35, ry * 0.7, 0, 0, TAU));
    fillP(g, 'rgba(0,0,0,.5)', () => g.ellipse(rx * 0.78, -ry * 0.62, rx * 0.12, ry * 0.24, 0, 0, TAU));
    fillP(g, DUSTER.dust, () => g.rect(-rx, -ry * 1.2, rx * 2, ry * 0.3));
    strokeP(g, 'rgba(0,0,0,.7)', 1 * s, () => {
      g.moveTo(-rx * 0.5, -ry * 0.98);
      g.quadraticCurveTo(0, -ry * 0.82, rx * 0.6, -ry * 0.96);
    });
  });
  strokeP(g, RIM, 0.55 * s, () => {
    g.moveTo(-rx * 0.7, -ry * 1.04);
    g.quadraticCurveTo(-rx * 0.4, -ry * 1.08, -rx * 0.2, -ry * 1.0);
  });
  // The band and its conchos.
  inked(g, HAT.band, () => {
    g.moveTo(-rx * 0.85, -ry * 0.4);
    g.quadraticCurveTo(0, -ry * 0.46, rx * 0.92, -ry * 0.22);
    g.lineTo(rx * 0.94, -ry * 0.04);
    g.quadraticCurveTo(0, -ry * 0.2, -rx * 0.86, -ry * 0.22);
    g.closePath();
  }, 1);
  for (const x of [-0.5, 0.05, 0.6]) {
    const y = -ry * (0.32 - 0.12 * (x + 0.5));
    inked(g, HAT.silver, () => g.arc(rx * x, y, 1.15 * s, 0, TAU), 0.6);
    fillP(g, 'rgba(0,0,0,.45)', () => g.arc(rx * x + 0.2 * s, y + 0.2 * s, 0.45 * s, 0, TAU));
  }
  // The bullet hole, torn, light through it.
  fillP(g, INK, () => g.arc(rx * 0.32, -ry * 0.72, 1.3 * s, 0, TAU));
  fillP(g, HAT.hole, () => g.arc(rx * 0.32, -ry * 0.72, 0.6 * s, 0, TAU));
  strokeP(g, 'rgba(0,0,0,.8)', 0.4 * s, () => {
    for (let k = 0; k < 5; k++) {
      const a = (k * TAU) / 5 + 0.4;
      g.moveTo(rx * 0.32 + Math.cos(a) * 1.3 * s, -ry * 0.72 + Math.sin(a) * 1.3 * s);
      g.lineTo(rx * 0.32 + Math.cos(a) * 2.1 * s, -ry * 0.72 + Math.sin(a) * 2.1 * s);
    }
  });
  // A rattlesnake's rattle on a thong from the back of the brim, hanging by his neck: the one thing on him no other cowboy wears.
  strokeP(g, HAT.band, 0.7 * s, () => {
    g.moveTo(-rx * 1.42, -ry * 0.16);
    g.quadraticCurveTo(-rx * 1.5, ry * 0.06, -rx * 1.44, ry * 0.24);
  });
  for (let k = 0; k < 6; k++) {
    const w = (1.7 - k * 0.2) * s, y = ry * 0.3 + k * 1.45 * s;
    inked(g, k % 2 ? HAT.rattleD : HAT.rattle, () => g.ellipse(-rx * 1.44, y, w, 0.92 * s, 0, 0, TAU), 0.55);
  }
  g.restore();
}
// The Dust Rag: a black bandana pulled up over the nose, its point hanging below the chin, a worn bone-white pattern along its edges.
function dustRag(g, rx, ry, s) {
  const rag = () => {
    g.moveTo(-rx * 1.02, ry * 0.26);
    g.quadraticCurveTo(rx * 0.2, ry * 0.72, rx * 1.16, ry * 0.58);
    // Over the nose, then hanging forward to a point under the chin.
    g.quadraticCurveTo(rx * 1.22, ry * 0.86, rx * 0.86, ry * 1.12);
    g.lineTo(rx * 0.36, ry * 1.34);
    g.quadraticCurveTo(-rx * 0.3, ry * 1.04, -rx * 0.92, ry * 0.8);
    g.closePath();
  };
  inked(g, RAG.cloth, rag, 1.4);
  clipTo(g, rag, () => {
    strokeP(g, RAG.fold, 0.9 * s, () => {
      g.moveTo(-rx * 0.6, ry * 0.6);
      g.quadraticCurveTo(rx * 0.1, ry * 0.96, rx * 0.42, ry * 1.28);
      g.moveTo(rx * 0.2, ry * 0.72);
      g.quadraticCurveTo(rx * 0.7, ry * 0.92, rx * 0.72, ry * 1.16);
    });
    strokeP(g, 'rgba(200,190,175,.16)', 0.6 * s, () => {
      g.moveTo(rx * 0.5, ry * 0.7);
      g.quadraticCurveTo(rx * 1.0, ry * 0.84, rx * 0.86, ry * 1.2);
    });
    // The pattern along the edge: a row of small rings and dots.
    g.setLineDash([0.4 * s, 1.1 * s]);
    strokeP(g, RAG.dot, 0.7 * s, () => {
      g.moveTo(-rx * 0.86, ry * 0.88);
      g.quadraticCurveTo(-rx * 0.28, ry * 1.06, rx * 0.36, ry * 1.26);
      g.lineTo(rx * 0.8, ry * 1.08);
    });
    g.setLineDash([]);
  });
  strokeP(g, RAG.dot, 0.5 * s, () => {
    g.moveTo(-rx * 0.95, ry * 0.36);
    g.quadraticCurveTo(rx * 0.2, ry * 0.8, rx * 1.08, ry * 0.66);
  });
  inked(g, RAG.cloth, () => g.ellipse(-rx * 1.0, ry * 0.36, 1.7 * s, 1.4 * s, 0, 0, TAU), 0.8);
}
// The Long Ride Duster: dark dust-brown, a shoulder cape, open over a black vest with silver buttons; a gun belt of brass rounds with
// the revolver at the near hip. The long split tails ride on their spring (dusterLive).
function dusterUnder(g, P) {
  const B = O.bot;
  inked(g, DUSTER.coat, () => {
    g.moveTo(-B - 1.2, -3);
    g.lineTo(B + 1, -3);
    g.lineTo(B + 1.6, 3);
    g.lineTo(-B - 2.2, 3.4);
    g.closePath();
  }, 1.3);
}
function dusterIn(g, P) {
  const T = O.torso;
  fillP(g, DUSTER.dust, () => g.rect(-O.bot - 1, -T * 0.45, O.bot * 2 + 2, T * 0.6));
  // The open front: the vest down the middle.
  fillP(g, DUSTER.vest, () => {
    g.moveTo(O.top * 0.1, -T - 1);
    g.lineTo(O.top * 1.05, -T - 0.6);
    g.lineTo(O.bot * 0.95, 0);
    g.lineTo(O.bot * 0.1, 0);
    g.closePath();
  });
  for (let k = 0; k < 3; k++) fillP(g, DUSTER.button, () => g.arc(O.bot * 0.7, -T * 0.55 + k * 2.6, 0.5, 0, TAU));
  strokeP(g, 'rgba(0,0,0,.55)', 0.7, () => {
    g.moveTo(O.top * 0.1, -T - 1);
    g.lineTo(O.bot * 0.1, 0);
  });
  void P;
}
function dusterFront(g, P, holster) {
  const T = O.torso;
  // The gun belt, worn low, a row of brass rounds; the buckle.
  inked(g, DUSTER.belt, () => g.roundRect(-O.bot - 0.8, -2.6, O.bot * 2 + 1.6, 2.8, 0.6), 1.1);
  for (let k = 0; k < 6; k++) inked(g, DUSTER.brass, () => g.roundRect(-O.bot + 0.4 + k * 1.9, -2.4, 1, 2, 0.3), 0.4);
  inked(g, CHAPS.silver, () => g.roundRect(O.bot * 0.55, -2.9, 2.6, 3.4, 0.5), 0.7);
  fillP(g, DUSTER.belt, () => g.rect(O.bot * 0.55 + 0.7, -2.1, 1.2, 1.8));
  // The holster at the near hip with the revolver's bone grip out of it.
  g.save();
  g.translate(O.bot * 0.05, -0.6);
  g.rotate(0.12);
  inked(g, DUSTER.bone, () => {
    g.moveTo(-0.6, -1);
    g.quadraticCurveTo(-2.6, -2.4, -2.2, -4.2);
    g.lineTo(-0.6, -4.4);
    g.quadraticCurveTo(0.2, -2.4, 1.2, -1.4);
    g.closePath();
  }, 0.8);
  inked(g, '#2a2a30', () => g.roundRect(-0.4, -2.2, 3.6, 1.6, 0.4), 0.6);
  inked(g, CHAPS.leather, () => {
    g.moveTo(-1.4, -1.2);
    g.lineTo(3.2, -1.2);
    g.lineTo(2.6, 7);
    g.quadraticCurveTo(0.6, 8.2, -0.8, 6.6);
    g.closePath();
  }, 1);
  strokeP(g, 'rgba(255,230,190,.25)', 0.4, () => {
    g.moveTo(-0.6, 0);
    g.lineTo(2.2, 0);
  });
  g.restore();
  void P;
  void holster;
}
// The shoulder cape, over the scarf.
function dusterCape(g, P) {
  const T = O.torso;
  const cape = () => {
    g.moveTo(-O.top - 3.4, -T - 2.2);
    g.quadraticCurveTo(-O.top * 0.2, -T - 3.6, O.top + 2.4, -T - 1);
    g.quadraticCurveTo(O.top + 3.2, -T + 3, O.top + 1.6, -T + 6);
    g.quadraticCurveTo(-O.top * 0.4, -T + 7.4, -O.top - 4.2, -T + 5);
    g.closePath();
  };
  inked(g, DUSTER.coat, cape, 1.3);
  clipTo(g, cape, () => {
    fillP(g, 'rgba(0,0,0,.35)', () => g.ellipse(-O.top - 2, -T + 2, 3, 5, 0, 0, TAU));
    fillP(g, DUSTER.dust, () => g.rect(-O.top - 5, -T + 3.4, O.top * 3, 4));
    strokeP(g, 'rgba(0,0,0,.5)', 0.6, () => {
      g.moveTo(-O.top * 0.4, -T - 1);
      g.quadraticCurveTo(-O.top * 0.2, -T + 3, -O.top * 0.6, -T + 6.6);
      g.moveTo(O.top * 0.8, -T - 0.8);
      g.quadraticCurveTo(O.top * 1.2, -T + 3, O.top * 0.8, -T + 6.4);
    });
  });
  strokeP(g, RIM, 0.6, () => {
    g.moveTo(-O.top - 2.8, -T - 2.4);
    g.quadraticCurveTo(-O.top * 0.2, -T - 3.6, O.top + 2, -T - 1.2);
  });
  // A collar turned up at the back of the neck.
  inked(g, DUSTER.far, () => {
    g.moveTo(-O.top - 2.4, -T - 1.6);
    g.lineTo(-O.top - 1.6, -T - 5);
    g.quadraticCurveTo(-O.top * 0.3, -T - 4.4, O.top * 0.2, -T - 2.8);
    g.lineTo(O.top * 0.2, -T - 1.6);
    g.closePath();
  }, 1);
}
function dusterSleeve(g, S, Ar, near) {
  const c = near ? DUSTER.coat : DUSTER.far;
  const w = mid(Ar.j, Ar.e, 0.76);
  for (const [col, lw] of [[INK, 6.4], [c, 4.8]]) strokeP(g, col, lw, () => {
    g.moveTo(S[0], S[1]);
    g.lineTo(Ar.j[0], Ar.j[1]);
    g.lineTo(w[0], w[1]);
  });
  if (near) strokeP(g, DUSTER.dust, 1.4, () => {
    g.moveTo(Ar.j[0], Ar.j[1] + 0.8);
    g.lineTo(w[0], w[1] + 0.8);
  });
  // A wide turned-back cuff.
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, near ? '#3a3029' : '#29221d', () => g.roundRect(l * 0.66, -3, 2.4, 6, 0.6), 0.8);
  });
}
// The gloves: black leather with a stitched gauntlet cuff.
function gauntlet(g, Ar, near) {
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, near ? '#1c1716' : '#141110', () => g.roundRect(l - 3.6, -2.6, 2.6, 5.2, 0.6), 0.7);
    if (near) strokeP(g, 'rgba(220,200,170,.35)', 0.35, () => {
      g.moveTo(l - 3.2, -2.2);
      g.lineTo(l - 3.2, 2.2);
    });
  });
}
// The split tails of the duster from the hips to the shins, swinging, their hems dusty.
function dusterLive(g, P, r) {
  const B = O.bot;
  const top = [hipPt(P, r, -B - 2.2, 2), hipPt(P, r, -B * 0.4, 2.6), hipPt(P, r, B * 0.4, 2.6), hipPt(P, r, B + 1.2, 2.4)];
  hungMany(g, 'duster', top, 230, (h, ks, a, st, u) => {
    const lens = [14.5, 14, 13.6, 12.6].map((v) => v * u);
    const amp = 0.07 + 0.2 * st.sp;
    const flare = 0.12 + 0.34 * st.sp;
    // Two tails: the back one flares further, the slit between them opens with speed.
    const back = clothCols(ks.slice(0, 2), lens.slice(0, 2), (j) => a + (1 - j * 0.5) * flare, 5, st.ph, amp);
    const front = clothCols(ks.slice(2), lens.slice(2), (j) => a + (0.3 - j * 0.2) * flare, 5, st.ph + 0.8, amp * 0.8);
    for (const cols of [front, back]) {
      drawCloth(h, cols, cols === back ? DUSTER.coat : DUSTER.far, { u, lining: 'rgba(196,170,128,.35)', liningW: 2 * u, rim: cols === back ? 'rgba(228,204,156,.42)' : null });
    }
  }, 58, 6.5);
}
// Rattler Chaps: black trousers under dark leather chaps with a row of silver conchos down the outside, pointed boots with star spurs.
function chapLeg(g, hip, L, ang, near, P, t) {
  const c = near ? CHAPS.leg : CHAPS.far;
  for (const [col, lw] of [[INK, 7.2], [c, 5.4]]) strokeP(g, col, lw, () => {
    g.moveTo(hip[0], hip[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(L.e[0], L.e[1]);
  }, 'butt');
  fillP(g, c, () => g.arc(L.j[0], L.j[1], 2.7, 0, TAU));
  // The chaps over the front of the leg, cut wide, conchos down the seam.
  const lt = near ? CHAPS.leather : CHAPS.leatherD;
  for (const [p, q, w0] of [[hip, L.j, 3.4], [L.j, L.e, 3.2]])
    along(g, p, q, (l) => {
      inked(g, lt, () => {
        g.moveTo(-0.6, -w0);
        g.lineTo(l + 0.6, -w0 + 0.2);
        g.lineTo(l + 0.6, 0.6);
        g.lineTo(-0.6, 0.8);
        g.closePath();
      }, 0.9);
      if (near) for (let k = 1; k <= 2; k++) inked(g, CHAPS.silver, () => g.arc((l * k) / 3, -w0 + 1, 0.7, 0, TAU), 0.4);
    });
  boot(g, L.e, ang, near, t);
  void P;
}
function boot(g, a, ang, near, t) {
  const [Lb, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  // The shaft and a long pointed toe, an underslung heel.
  inked(g, near ? CHAPS.boot : '#120e0b', () => {
    g.moveTo(-Lb * 0.3, -h * 0.9);
    g.lineTo(Lb * 0.12, -h * 0.9);
    g.lineTo(Lb * 0.2, -h * 0.2);
    g.quadraticCurveTo(Lb * 0.7, -h * 0.1, Lb * 0.9, h * 0.32);
    g.lineTo(Lb * 0.86, h * 0.5);
    g.lineTo(-Lb * 0.12, h * 0.5);
    g.lineTo(-Lb * 0.18, h * 0.76);
    g.lineTo(-Lb * 0.34, h * 0.76);
    g.closePath();
  }, 1.4);
  if (near) fillP(g, 'rgba(255,230,200,.14)', () => g.ellipse(Lb * 0.55, h * 0.08, Lb * 0.14, h * 0.08, 0.3, 0, TAU));
  strokeP(g, near ? CHAPS.bootL : '#2a1f16', 0.5, () => {
    g.moveTo(-Lb * 0.2, -h * 0.3);
    g.quadraticCurveTo(-Lb * 0.05, -h * 0.55, Lb * 0.08, -h * 0.3);
  });
  // The spur: a shank back from the heel and a star rowel.
  strokeP(g, CHAPS.silver, 0.6, () => {
    g.moveTo(-Lb * 0.3, h * 0.3);
    g.lineTo(-Lb * 0.48, h * 0.28);
  });
  g.save();
  g.translate(-Lb * 0.52, h * 0.28);
  g.rotate((t || 0) * 3);
  inked(g, CHAPS.silver, () => {
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? 0.45 : 1.3;
      g.lineTo(Math.cos((i * PI) / 5) * rr, Math.sin((i * PI) / 5) * rr);
    }
    g.closePath();
  }, 0.4);
  g.restore();
  g.restore();
}
// The Trail Roll: a striped blanket rolled across the top of his back, strapped; a coiled lariat over it; a canteen swinging below.
function trailRoll(g, P, r) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The lariat coil, behind the roll.
  for (let k = 0; k < 4; k++) strokeP(g, k % 2 ? '#5e4a2e' : ROLL.rope, 0.9, () => g.ellipse(-O.bot - 2.4, -T * 0.36, 3 - k * 0.35, 3.8 - k * 0.35, 0.5, 0, TAU));
  strokeP(g, INK, 0.5, () => g.ellipse(-O.bot - 2.4, -T * 0.36, 3.5, 4.3, 0.5, 0, TAU));
  // The roll: a fat cylinder end-on at the back of the shoulders, its stripes showing.
  g.save();
  g.translate(-O.top - 2.6, -T - 0.8);
  g.rotate(-0.15);
  const roll = () => g.roundRect(-4.8, -3.6, 10, 7.2, 3.6);
  inked(g, ROLL.a, roll, 1.4);
  clipTo(g, roll, () => {
    for (let k = -4; k < 6; k += 2.4) fillP(g, ROLL.b, () => g.rect(k, -4, 1.1, 8));
    fillP(g, 'rgba(0,0,0,.35)', () => g.rect(-5, 1.2, 11, 3));
    fillP(g, 'rgba(255,255,255,.1)', () => g.rect(-5, -3.2, 11, 1));
  });
  // The end of the roll: a spiral.
  inked(g, ROLL.a, () => g.ellipse(-4.6, 0, 2.2, 3.6, 0, 0, TAU), 1);
  strokeP(g, ROLL.b, 0.5, () => {
    g.ellipse(-4.6, 0, 1.4, 2.4, 0, 0.4, 5.4);
  });
  for (const x of [-1.6, 2.6]) inked(g, ROLL.strap, () => g.rect(x, -4, 1.4, 8), 0.6);
  g.restore();
  g.restore();
}
function trailLive(g, P, r) {
  const T = O.torso;
  // The canteen on its strap from the roll.
  hung(g, 'canteen', hipPt(P, r, -O.top - 5.8, -T + 1.4), 240, (h, p, a, st, u) => {
    const L = chainPts(p, a, 2, 3 * u, st.ph, 0.2 + 0.2 * st.sp);
    corded(h, ROLL.strap, 0.7 * u, () => poly(h, L));
    const e = L[L.length - 1];
    const c = [e[0] + Math.cos(a) * 2.8 * u, e[1] + Math.sin(a) * 2.8 * u];
    inked(h, ROLL.can, () => h.arc(c[0], c[1], 3 * u, 0, TAU), 1 * u);
    strokeP(h, ROLL.canD, 0.8 * u, () => h.arc(c[0], c[1], 2.2 * u, 0, TAU));
    fillP(h, 'rgba(255,255,255,.18)', () => h.ellipse(c[0] + 1 * u, c[1] - 1 * u, 0.9 * u, 0.6 * u, -0.5, 0, TAU));
    inked(h, '#2a2620', () => h.rect(e[0] - 0.7 * u, e[1] - 0.2 * u, 1.4 * u, 1.2 * u), 0.5 * u);
  }, 75, 5.5);
}

// ==================================================================================================================================
// THE STALKER. Made for the Kill Pit's swamp: the head of one of its crocodiles worn as a helm, the jaw over his eyes and the beast's own
// gold eye above his, a mud veil hanging in strips, a ghillie mantle of shredded burlap that trails behind him, a croc-hide pack with a
// parang. Swamp black, olive and mud, bone and one gold eye. References: jungle hunter and predator concept work (a beast's skull as a
// helm, layered rags breaking the outline).
// ==================================================================================================================================
const CROC = { hide: '#2d3c29', hideD: '#1f2a1d', scale: 'rgba(170,195,120,.2)', tooth: '#e6dcc0', gum: '#5a1c16', eye: '#e8b03a', ridge: '#425638' };
const VEIL = { cloth: '#40382a', mud: 'rgba(100,80,48,.5)', strips: ['#3c4630', '#55503a', '#2c3324', '#64543a', '#424e2c'] };
const MANTLE = { near: '#37422c', far: '#283020', wrap: '#59573c', wrapL: 'rgba(220,210,170,.2)', strips: ['#4e5f3c', '#6e6646', '#3b4631', '#7c6842', '#57693d', '#2f3725'], rope: '#8f7850', bone: '#e2d7bb' };
const SWAMP = { near: '#3b4631', far: '#2b3323', mud: '#5c4832', mudL: 'rgba(140,112,72,.5)', band: '#5c5739', boot: '#261e15' };
const HIDE = { a: '#394b2f', b: '#283623', scale: 'rgba(180,200,130,.26)', blade: '#3a3934', grip: '#6a4628', cord: '#9a7f52' };

// The Croc Jaw: a crocodile's head as a helm. Its hide over his skull, its upper jaw jutting over his brow with a row of teeth hanging
// just above his eyes, the beast's own gold slit eye on top, a ridge of scutes down the back.
function crocJaw(g, rx, ry, s) {
  // The hide over the skull and down the back of the head.
  const cap = () => {
    g.moveTo(-rx * 1.12, ry * 0.95);
    g.quadraticCurveTo(-rx * 1.24, -ry * 0.2, -rx * 0.7, -ry * 0.86);
    g.quadraticCurveTo(-rx * 0.1, -ry * 1.24, rx * 0.5, -ry * 0.96);
    g.quadraticCurveTo(rx * 0.9, -ry * 0.7, rx * 0.86, -ry * 0.1);
    g.lineTo(rx * 0.2, ry * 0.02);
    g.quadraticCurveTo(-rx * 0.6, -ry * 0.02, -rx * 0.78, ry * 0.4);
    g.quadraticCurveTo(-rx * 0.86, ry * 0.7, -rx * 0.82, ry * 1.0);
    g.closePath();
  };
  inked(g, CROC.hide, cap, 1.7);
  clipTo(g, cap, () => {
    // Scales in rows, the far side in shade.
    // Scutes: rounded plates in staggered rows, each lit on its top edge.
    let row = 0;
    for (let y = -ry * 1.1; y < ry * 1; y += 2.6 * s, row++)
      for (let x = -rx * 1.2 + (row % 2) * 1.4 * s; x < rx; x += 2.8 * s)
        strokeP(g, CROC.scale, 0.45 * s, () => g.arc(x, y + 1.4 * s, 1.2 * s, PI * 1.1, PI * 1.9));
    fillP(g, 'rgba(0,0,0,.45)', () => g.ellipse(-rx * 1.0, ry * 0.1, rx * 0.4, ry * 1.0, 0, 0, TAU));
  });
  // The scutes down the back: a row of hard little ridges.
  for (let k = 0; k < 6; k++) {
    const a = -PI * 0.42 - k * 0.32;
    const x = Math.cos(a) * rx * 1.02 - rx * 0.05;
    const y = Math.sin(a) * ry * 1.04 + ry * 0.05;
    inked(g, CROC.ridge, () => {
      g.moveTo(x - Math.sin(a) * 1.3 * s, y + Math.cos(a) * 1.3 * s);
      g.lineTo(x + Math.cos(a) * 2.2 * s, y + Math.sin(a) * 2.2 * s);
      g.lineTo(x + Math.sin(a) * 1.3 * s, y - Math.cos(a) * 1.3 * s);
      g.closePath();
    }, 0.6);
  }
  // The upper jaw, out over the brow to a blunt snout.
  const jaw = () => {
    g.moveTo(-rx * 0.1, -ry * 0.62);
    g.quadraticCurveTo(rx * 0.9, -ry * 0.62, rx * 1.7, -ry * 0.22);
    g.quadraticCurveTo(rx * 2.02, -ry * 0.12, rx * 1.92, ry * 0.08);
    g.quadraticCurveTo(rx * 1.2, ry * 0.12, rx * 0.2, ry * 0.12);
    g.quadraticCurveTo(-rx * 0.2, -ry * 0.1, -rx * 0.1, -ry * 0.62);
    g.closePath();
  };
  // Teeth first, hanging under the jaw over the eye line.
  for (let k = 0; k < 7; k++) {
    const x = rx * (0.32 + k * 0.23);
    const len = (k % 2 ? 2.6 : 3.8) * s * (k === 4 ? 1.3 : 1);
    const y0 = ry * (0.1 - k * 0.006);
    inked(g, CROC.tooth, () => {
      g.moveTo(x - 0.9 * s, y0);
      g.lineTo(x + 0.2 * s, y0 + len);
      g.lineTo(x + 0.9 * s, y0);
      g.closePath();
    }, 0.6);
  }
  inked(g, CROC.hide, jaw, 1.7);
  clipTo(g, jaw, () => {
    for (let x = 0; x < rx * 2; x += 2.6 * s) strokeP(g, CROC.scale, 0.4 * s, () => g.rect(x, -ry * 0.6 + (x / rx) * 2, 2.2 * s, 1.8 * s));
    // The gum line along the underside, and the near-side shine.
    fillP(g, CROC.gum, () => g.rect(rx * 0.1, ry * 0.03, rx * 1.9, ry * 0.1));
    fillP(g, 'rgba(255,255,255,.08)', () => g.ellipse(rx * 1.0, -ry * 0.38, rx * 0.6, ry * 0.08, 0.15, 0, TAU));
  });
  strokeP(g, RIM, 0.6 * s, () => {
    g.moveTo(rx * 0.1, -ry * 0.62);
    g.quadraticCurveTo(rx * 0.9, -ry * 0.62, rx * 1.66, -ry * 0.24);
  });
  // The nostrils' bump at the tip.
  inked(g, CROC.ridge, () => g.ellipse(rx * 1.74, -ry * 0.24, rx * 0.14, ry * 0.08, 0.3, 0, TAU), 0.6);
  // The beast's eye: a raised brow on top of the head and a gold eye with a slit.
  inked(g, CROC.hide, () => g.ellipse(rx * 0.22, -ry * 0.66, rx * 0.26, ry * 0.18, -0.1, 0, TAU), 1.2);
  inked(g, CROC.eye, () => g.ellipse(rx * 0.26, -ry * 0.68, rx * 0.14, ry * 0.09, -0.1, 0, TAU), 0.7);
  fillP(g, INK, () => g.ellipse(rx * 0.27, -ry * 0.68, rx * 0.025, ry * 0.08, 0, 0, TAU));
  fillP(g, 'rgba(255,255,255,.7)', () => g.arc(rx * 0.32, -ry * 0.72, 0.4 * s, 0, TAU));
}
// The Mud Veil: swamp cloth over the lower face, caked in mud, hanging in torn strips below the chin.
function mudVeil(g, rx, ry, s) {
  const strips = [[-0.6, 1.25, 0], [-0.25, 1.45, 1], [0.1, 1.35, 2], [0.45, 1.55, 3], [0.78, 1.3, 4]];
  for (const [x, y, c] of strips)
    inked(g, VEIL.strips[c], () => {
      g.moveTo(rx * (x - 0.12), ry * 0.9);
      g.lineTo(rx * (x + 0.12), ry * 0.9);
      g.lineTo(rx * (x + 0.06), ry * y);
      g.lineTo(rx * (x - 0.02), ry * (y - 0.1));
      g.closePath();
    }, 0.6);
  const veil = () => {
    g.moveTo(-rx * 1.08, ry * 0.3);
    g.quadraticCurveTo(rx * 0.1, ry * 0.74, rx * 1.12, ry * 0.6);
    g.quadraticCurveTo(rx * 1.16, ry * 0.9, rx * 0.9, ry * 1.06);
    // A torn hem.
    for (let k = 0; k <= 8; k++) g.lineTo(rx * (0.9 - k * 0.24), ry * (1.04 + (k % 2 ? 0.08 : -0.02) - k * 0.02));
    g.quadraticCurveTo(-rx * 1.15, ry * 0.8, -rx * 1.08, ry * 0.3);
    g.closePath();
  };
  inked(g, VEIL.cloth, veil, 1.3);
  clipTo(g, veil, () => {
    fillP(g, VEIL.mud, () => g.ellipse(rx * 0.4, ry * 0.95, rx * 0.8, ry * 0.2, 0, 0, TAU));
    fillP(g, VEIL.mud, () => g.ellipse(-rx * 0.5, ry * 0.7, rx * 0.3, ry * 0.12, 0.4, 0, TAU));
    strokeP(g, 'rgba(0,0,0,.5)', 0.8 * s, () => {
      g.moveTo(-rx * 0.5, ry * 0.6);
      g.quadraticCurveTo(0, ry * 0.9, rx * 0.5, ry * 0.92);
    });
  });
  strokeP(g, 'rgba(190,180,140,.2)', 0.5 * s, () => {
    g.moveTo(-rx * 0.95, ry * 0.4);
    g.quadraticCurveTo(rx * 0.1, ry * 0.82, rx * 1.05, ry * 0.68);
  });
}
function veilLive() {}
// The Ghillie Mantle: a dark olive wrap bound with strips of cloth, and over the shoulders a mantle of shredded burlap that hangs down
// his back to the knees in strips (mantleLive) and over his chest and arm in front (mantleTop).
function mantleUnder(g, P) {
  const B = O.bot;
  // A short skirt of strips round the hips.
  for (let k = 0; k < 6; k++) {
    const x = -B - 1 + k * 2.6;
    inked(g, MANTLE.strips[k % 6], () => {
      g.moveTo(x, -2);
      g.lineTo(x + 2.4, -2);
      g.lineTo(x + 1.8, 4 + (k % 3));
      g.lineTo(x + 0.6, 3.4 + (k % 2));
      g.closePath();
    }, 0.7);
  }
  void P;
}
function mantleIn(g, P) {
  const T = O.torso;
  // The wraps: bands of cloth across the body, each lit along its top.
  for (const [y, a] of [[-T * 0.78, 0.25], [-T * 0.45, -0.2], [-T * 0.14, 0.15]]) {
    g.save();
    g.translate(0, y);
    g.rotate(a);
    fillP(g, MANTLE.wrap, () => g.rect(-O.bot - 2, -1.1, O.bot * 2 + 4, 2.2));
    fillP(g, MANTLE.wrapL, () => g.rect(-O.bot - 2, -1.1, O.bot * 2 + 4, 0.5));
    strokeP(g, 'rgba(0,0,0,.45)', 0.4, () => {
      g.moveTo(-O.bot - 2, 1.1);
      g.lineTo(O.bot + 2, 1.1);
    });
    g.restore();
  }
  fillP(g, 'rgba(70,55,30,.35)', () => g.ellipse(O.bot * 0.4, -2, O.bot, 2.6, 0, 0, TAU));
  void P;
}
function mantleFront(g, P, t) {
  // A rope belt with a hide pouch, and with the whole set, a croc's tooth on a cord at his chest.
  inked(g, MANTLE.rope, () => g.roundRect(-O.bot - 0.6, -2.6, O.bot * 2 + 1.2, 2, 1), 0.9);
  strokeP(g, 'rgba(0,0,0,.4)', 0.35, () => {
    for (let x = -O.bot; x < O.bot; x += 1.2) {
      g.moveTo(x, -2.5);
      g.lineTo(x + 0.8, -0.7);
    }
  });
  inked(g, HIDE.a, () => g.roundRect(-O.bot * 0.4, -1.4, 4, 4.6, 1.2), 0.9);
  strokeP(g, HIDE.scale, 0.35, () => g.rect(-O.bot * 0.4 + 0.8, 0, 2.4, 1.6));
  if (fullSet() === 'stalker') {
    const T = O.torso;
    strokeP(g, MANTLE.rope, 0.45, () => {
      g.moveTo(-O.top * 0.4, -T - 0.6);
      g.quadraticCurveTo(O.top * 0.4, -T * 0.6, O.top * 1.1, -T - 0.4);
    });
    inked(g, MANTLE.bone, () => {
      g.moveTo(O.top * 0.16, -T * 0.64);
      g.quadraticCurveTo(O.top * 0.6, -T * 0.52, O.top * 0.3, -T * 0.36);
      g.quadraticCurveTo(O.top * 0.2, -T * 0.5, O.top * 0.16, -T * 0.64);
      g.closePath();
    }, 0.5);
  }
  void P;
  void t;
}
// The mantle over the shoulders: ragged strips falling over the chest and the top of the near arm, layered, ends cut uneven.
function mantleTop(g, P, t) {
  const T = O.torso;
  const sway = Math.sin(t * (P.vx ? 9 : 2.2)) * (P.vx ? 0.5 : 0.25);
  const base = () => {
    g.moveTo(-O.top - 3.8, -T - 2.2);
    g.quadraticCurveTo(-O.top * 0.2, -T - 4, O.top + 2.4, -T - 1.2);
    g.lineTo(O.top + 2, -T + 2.2);
    g.quadraticCurveTo(-O.top * 0.4, -T + 1.2, -O.top - 4, -T + 2);
    g.closePath();
  };
  inked(g, MANTLE.strips[2], base, 1.2);
  for (let k = 0; k < 9; k++) {
    const x = -O.top - 3.6 + k * 1.45;
    const len = 4 + ((k * 7) % 5) * 1.3;
    const c = MANTLE.strips[(k * 5) % 6];
    inked(g, c, () => {
      g.moveTo(x - 0.9, -T - 1.2 - (k % 2) * 0.6);
      g.lineTo(x + 0.9, -T - 1.2);
      g.lineTo(x + 0.6 + sway * (len / 6), -T + len);
      g.lineTo(x - 0.4 + sway * (len / 6), -T + len - 1.2);
      g.closePath();
    }, 0.6);
  }
  strokeP(g, 'rgba(200,190,150,.16)', 0.5, () => {
    g.moveTo(-O.top - 3.2, -T - 2.4);
    g.quadraticCurveTo(-O.top * 0.2, -T - 4, O.top + 2, -T - 1.4);
  });
}
function mantleSleeve(g, S, Ar, near) {
  const c = near ? MANTLE.near : MANTLE.far;
  const w = mid(Ar.j, Ar.e, 0.8);
  for (const [col, lw] of [[INK, 6], [c, 4.4]]) strokeP(g, col, lw, () => {
    g.moveTo(S[0], S[1]);
    g.lineTo(Ar.j[0], Ar.j[1]);
    g.lineTo(w[0], w[1]);
  });
  // Forearm bound in strips.
  along(g, Ar.j, Ar.e, (l) => {
    for (let k = 0; k < 4; k++) {
      const x = l * (0.18 + k * 0.17);
      inked(g, k % 2 ? MANTLE.wrap : '#2e2e20', () => {
        g.moveTo(x, -2.5);
        g.lineTo(x + 1.6, -2.5);
        g.lineTo(x + 2.2, 2.5);
        g.lineTo(x + 0.6, 2.5);
        g.closePath();
      }, 0.5);
    }
    // A loose end hanging off the wrist.
    if (near) inked(g, MANTLE.strips[3], () => {
      g.moveTo(l * 0.74, 2);
      g.lineTo(l * 0.74 + 1.2, 2);
      g.lineTo(l * 0.6, 6);
      g.closePath();
    }, 0.5);
  });
}
// The long strips down his back, each its own ribbon on the shared spring, cut to different lengths so the outline breaks up.
function mantleLive(g, P, r) {
  const T = O.torso;
  const tops = [];
  for (let k = 0; k < 6; k++) tops.push(hipPt(P, r, -O.top - 3.4 + k * 1.3, -T - 1.6 + k * 0.2));
  hungMany(g, 'mantle', tops, 170, (h, ks, a, st, u) => {
    const lens = [21, 16, 23, 14, 19, 12];
    for (let k = 0; k < ks.length; k++) {
      const L = chainPts(ks[k], a + (2.5 - k) * (0.04 + 0.1 * st.sp), 5, (lens[k] / 5) * u, st.ph + k * 0.9, 0.12 + 0.3 * st.sp);
      inked(h, MANTLE.strips[k], () => poly(h, ribbonPts(L, 2.6 * u, 1.2 * u)), 0.8 * u);
    }
  }, 60, 6);
}
// The Swamp Wraps: olive trousers caked with mud from the knee down, bound at the knee and the shin; mud-black jungle boots.
function wrapLeg(g, hip, L, ang, near, P) {
  const c = near ? SWAMP.near : SWAMP.far;
  for (const [col, lw] of [[INK, 7.2], [c, 5.4]]) strokeP(g, col, lw, () => {
    g.moveTo(hip[0], hip[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(L.e[0], L.e[1]);
  }, 'butt');
  fillP(g, c, () => g.arc(L.j[0], L.j[1], 2.7, 0, TAU));
  // The mud, from the knee down.
  strokeP(g, SWAMP.mud, 5.4, () => {
    const m = mid(L.j, L.e, 0.25);
    g.moveTo(m[0], m[1]);
    g.lineTo(L.e[0], L.e[1]);
  }, 'butt');
  strokeP(g, SWAMP.mudL, 1.2, () => {
    const m = mid(L.j, L.e, 0.25);
    g.moveTo(m[0] + 0.8, m[1]);
    g.lineTo(L.e[0] + 0.8, L.e[1]);
  }, 'butt');
  for (const [p, q, k] of [[hip, L.j, 0.85], [L.j, L.e, 0.55]])
    along(g, p, q, (l) => inked(g, SWAMP.band, () => g.roundRect(l * k - 1, -3.2, 2, 6.4, 0.5), 0.7));
  jungleBoot(g, L.e, ang, near);
  void P;
}
function jungleBoot(g, a, ang, near) {
  const [Lb, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  inked(g, near ? SWAMP.boot : '#0e0c09', () => {
    g.moveTo(-Lb * 0.32, -h * 0.8);
    g.lineTo(Lb * 0.16, -h * 0.8);
    g.quadraticCurveTo(Lb * 0.24, -h * 0.2, Lb * 0.56, -h * 0.1);
    g.quadraticCurveTo(Lb * 0.78, h * 0.0, Lb * 0.76, h * 0.4);
    g.lineTo(-Lb * 0.34, h * 0.4);
    g.closePath();
  }, 1.4);
  // A lugged sole and the mud on the toe.
  inked(g, '#0b0a08', () => g.rect(-Lb * 0.34, h * 0.36, Lb * 1.1, h * 0.22), 0.8);
  for (let k = 0; k < 4; k++) fillP(g, '#0b0a08', () => g.rect(-Lb * 0.3 + k * Lb * 0.27, h * 0.56, Lb * 0.12, h * 0.12));
  fillP(g, SWAMP.mudL, () => g.ellipse(Lb * 0.45, h * 0.15, Lb * 0.26, h * 0.18, 0.2, 0, TAU));
  strokeP(g, 'rgba(200,190,150,.2)', 0.4, () => {
    for (let k = 0; k < 3; k++) {
      g.moveTo(-Lb * 0.1 + k * 0.8, -h * 0.6 + k * 0.6);
      g.lineTo(Lb * 0.1 + k * 0.8, -h * 0.6 + k * 0.6);
    }
  });
  g.restore();
}
// The Croc Hide Pack: a pack of scaled hide strapped high on the back, the parang in its sheath down the side, its grip up past the
// shoulder.
function hidePack(g, P, r) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The parang: a broad black blade sheathed in hide, the grip up behind the shoulder.
  g.save();
  g.translate(-O.bot - 4.4, -T * 0.4);
  g.rotate(-0.2);
  inked(g, HIDE.b, () => {
    g.moveTo(-1.6, -2);
    g.lineTo(1.8, -2);
    g.lineTo(2.6, 11);
    g.quadraticCurveTo(0.6, 13.6, -1.4, 11);
    g.closePath();
  }, 1.1);
  inked(g, HIDE.grip, () => g.roundRect(-1.1, -10, 2.4, 8.2, 0.8), 0.9);
  for (let k = 0; k < 4; k++) strokeP(g, HIDE.cord, 0.5, () => {
    g.moveTo(-1, -9 + k * 2);
    g.lineTo(1.2, -8 + k * 2);
  });
  inked(g, '#3a352c', () => g.roundRect(-2.2, -2.6, 4.6, 1.2, 0.4), 0.6);
  g.restore();
  const pack = () => g.roundRect(-O.bot - 6, -T - 0.6, 7.6, T * 0.78, 2.4);
  inked(g, HIDE.a, pack, 1.4);
  clipTo(g, pack, () => {
    for (let y = -T - 0.6; y < 0; y += 1.9)
      for (let x = -O.bot - 6 + ((Math.round(y) % 2) ? 1 : 0); x < 2; x += 2.2) strokeP(g, HIDE.scale, 0.35, () => g.rect(x, y, 1.8, 1.6));
    fillP(g, 'rgba(0,0,0,.35)', () => g.rect(-O.bot - 6, -T * 0.4, 3, T));
    // The scutes down its spine.
    for (let k = 0; k < 4; k++) fillP(g, '#2f3e29', () => g.ellipse(-O.bot - 4.6, -T + 1.6 + k * 2.4, 1, 0.8, 0, 0, TAU));
  });
  // The strap over the shoulder.
  strokeP(g, INK, 2.4, () => {
    g.moveTo(-O.bot - 2, -T + 0.4);
    g.lineTo(1.4, -T - 0.6);
  });
  strokeP(g, MANTLE.rope, 1.2, () => {
    g.moveTo(-O.bot - 2, -T + 0.4);
    g.lineTo(1.4, -T - 0.6);
  });
  g.restore();
}
