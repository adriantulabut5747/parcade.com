// The Sniper's sets (Dec 15, for wg003: "more intimidating"; looks, names and lines mine, unseen by Adrian in play). Every piece is
// drawn here on sniper.js's own body, through a few hooks there (`drawHead`, `drawTorso`, `paintBack`, `paintFront`, `backpack`, and the
// live `under` layer that already swings his bandanna's tail). heroes.js `setWear` passes the save's `wear` (sniper.js `setWearing`).
//   The Don:     cap 1 Undertaker Fedora, mask 1 Black Silk, top 2 Pallbearer Double, bot 1 Wake Pinstripes, back 2 Widow's Cape
//   The Ronin:   cap 2 Split Kasa, mask 2 Oni Menpo, top 3 Ash Haori, bot 2 Ash Hakama, back 3 Nodachi
//   The Outlaw:  cap 3 Dead Man's Brim, mask 3 Dust Rag, top 4 Long Ride Duster, bot 3 Rattler Chaps, back 4 Trail Roll
//   The Stalker: cap 4 Croc Jaw, mask 4 Mud Veil, top 5 Ghillie Mantle, bot 4 Swamp Wraps, back 5 Croc Hide Pack
// and three more the same day (Dec 15, for wg003: "generate me another 3"):
//   The Plague Doctor: cap 5 Physician's Hat, mask 5 Bone Beak, top 6 Waxed Gown, bot 5 Tarred Boots, back 6 Censer Bag
//   The Berserker:     cap 6 Horned Helm, mask 6 Mail Veil, top 7 Wolf Pelt, bot 6 Bound Wraps, back 7 Bearded Axe
//   The Raider:        cap 7 Sun Wrap, mask 7 Grin Veil, top 8 Sand Robe, bot 7 Dune Wraps, back 8 Sun Lance
// and two more (Dec 15, for wg003: "a robotic vibe techy one and a monster looking one"):
//   The Machine:   cap 8 Dead Signal Helm, mask 8 Vent Jaw, top 9 Reactor Cuirass, bot 8 Servo Greaves, back 9 Grasp Rig
//   The Leviathan: cap 9 Angler Hood, mask 9 Needle Maw, top 10 Barnacle Hide, bot 9 Reef Talons, back 10 Abyss Spine
// and one in Shade's cloth (Dec 15, for wg003: "something that will look similar to shade"):
//   The Wraith:    cap 10 Hollow Hood, mask 10 Pale Veil, top 11 Night Lames, bot 10 Hush Wraps, back 11 Ragged Pall
// and two of Parker's own for beating Rods and Mossback (Dec 16, for wg003: "it should be different!!", not copies of the bosses):
//   The Breacher: cap 11 Boarding Helm, mask 11 Breach Mask, top 12 Boarding Smock, bot 11 Hobnail Puttees, back 12 Grapnel
//   The Warden:   cap 12 Warden's Sallet, mask 12 Warden's Bevor, top 13 Fluted Plate, bot 12 Warden's Greaves, back 13 Stone Flail
// and one of Parker's own for beating William (Dec 16, for wg003: "william ... a handler vibe"; the Machine is Mech William's):
//   The Handler:  cap 16 K9 Cap, mask 16 Handler's Mask, top 17 Bite Coat, bot 16 Kennel Cargos, back 17 Tug Pack
// Long parts (coat hems, the duster, tassels, strips) hang on springs in a fight and a film that says where he is (sniper.js TAIL_AT);
// portraits draw them at rest. Nothing here touches the module's imports at load: sniper.js imports this file and this file imports
// sniper.js, so they're only read when something is drawn.
import { O, INK, GOLD, TAU, PI, lerp, clamp, angOf, inked, poly, headPath, rot, add, limb, SCARF, SCARF_DARK } from './sniper.js';

// ---------- What he wears ----------
const W = { cap: 0, mask: 0, top: 0, bot: 0, back: 0 };
export const setWardrobe = (w) => {
  for (const k of Object.keys(W)) W[k] = w?.[k] ?? 0;
};
// The pieces drawn here, by slot (anything else is sniper.js's own: cap 0, mask 0, top 0-1, bot 0, back 0-1).
const MINE = { cap: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], mask: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], top: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17], bot: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], back: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17] };
const SET_OF = {
  cap: { 1: 'don', 2: 'ronin', 3: 'outlaw', 4: 'stalker', 5: 'plague', 6: 'berserker', 7: 'raider', 8: 'machine', 9: 'leviathan', 10: 'wraith', 11: 'breach', 12: 'warden', 13: 'mourner', 14: 'barrow', 15: 'diver', 16: 'handler' },
  mask: { 1: 'don', 2: 'ronin', 3: 'outlaw', 4: 'stalker', 5: 'plague', 6: 'berserker', 7: 'raider', 8: 'machine', 9: 'leviathan', 10: 'wraith', 11: 'breach', 12: 'warden', 13: 'mourner', 14: 'barrow', 15: 'diver', 16: 'handler' },
  top: { 2: 'don', 3: 'ronin', 4: 'outlaw', 5: 'stalker', 6: 'plague', 7: 'berserker', 8: 'raider', 9: 'machine', 10: 'leviathan', 11: 'wraith', 12: 'breach', 13: 'warden', 14: 'mourner', 15: 'barrow', 16: 'diver', 17: 'handler' },
  bot: { 1: 'don', 2: 'ronin', 3: 'outlaw', 4: 'stalker', 5: 'plague', 6: 'berserker', 7: 'raider', 8: 'machine', 9: 'leviathan', 10: 'wraith', 11: 'breach', 12: 'warden', 13: 'mourner', 14: 'barrow', 15: 'diver', 16: 'handler' },
  back: { 2: 'don', 3: 'ronin', 4: 'outlaw', 5: 'stalker', 6: 'plague', 7: 'berserker', 8: 'raider', 9: 'machine', 10: 'leviathan', 11: 'wraith', 12: 'breach', 13: 'warden', 14: 'mourner', 15: 'barrow', 16: 'diver', 17: 'handler' },
};
const on = (slot) => SET_OF[slot][W[slot]] ?? null;
// Dotted: with two-digit pieces, cap 1 and top 10 would read the same as cap 10 and top 1.
export const wardrobeKey = () => `${W.cap}.${W.mask}.${W.top}.${W.bot}.${W.back}`;
// The Boss in the Don's pieces (Dec 16, Adrian: "use our mafia clothes as reference ... wear him a cape too"): boss.js runs f with W set to
// his pieces, then puts yours back. cape: { len, flare } longer and thrown wider than yours. He never wears your red scarf (keepsScarf).
let CAPE = { len: 0, flare: 0 };
let DRESSED = false;
export function dressed(w, cape, f) {
  const keep = { ...W };
  const was = [CAPE, DRESSED];
  Object.assign(W, w);
  CAPE = cape;
  DRESSED = true;
  try {
    return f();
  } finally {
    Object.assign(W, keep);
    [CAPE, DRESSED] = was;
  }
}
export const keepsScarf = () => !DRESSED;
// Emman and Harry (Dec 16, Adrian: "revamp both charaters similar to what we did on boss, just a small revamp"): the Widow's Cape in their
// own colours (cape.col: near, lining, liningD), hanging at rest behind their own bodies; and a hat's shade over the eyes under their own hats.
export const capeAtRest = (g, P, r, cape) => dressed({ back: 2 }, cape, () => overcoatLive(g, P, r));
export const brimShade = (g, rx, ry) => dressed({ cap: 1 }, CAPE, () => hatShade(g, rx, ry));
// A poster throws every cape drawn while it's set out behind on the wind (0-1).
let WIND = 0;
export const capeWind = (k = 0) => (WIND = k);
// All five of one set: its small extra (the Don's gold signet, the Stalker's croc-tooth necklace).
const fullSet = () => {
  const s = on('cap');
  return !!s && ['mask', 'top', 'bot', 'back'].every((k) => on(k) === s) ? s : null;
};
// The head's picture box (sniper.js HEAD): a beak or horns reach past it, so those pieces widen it.
// The Machine's and the Leviathan's pieces widen whatever box the rest chose, so they mix with any cap. Measured over a run (drawn edge,
// then 3 for the ink): the Vent Jaw and Needle Maw hang to 21 and 25 below, the Angler Hood's rod reaches 27 in front.
const grow = (b, e) => {
  const x = Math.min(b[0], e[0]);
  const y = Math.min(b[1], e[1]);
  return [x, y, Math.max(b[0] + b[2], e[0] + e[2]) - x, Math.max(b[1] + b[3], e[1] + e[3]) - y];
};
export const headBox = (B) => {
  let b = baseBox(B);
  if (on('cap') === 'machine') b = grow(b, [-21, -25, 42, 42]);
  if (on('mask') === 'machine') b = grow(b, [-18, -17, 38, 41]);
  if (on('cap') === 'leviathan') b = grow(b, [-23, -27, 53, 43]);
  if (on('mask') === 'leviathan') b = grow(b, [-18, -17, 41, 45]);
  // The Breach Mask's cans hang to 19.3 below, the Warden's Bevor to 18.3 (Dec 16, measured over every cap and face).
  if (on('mask') === 'breach') b = grow(b, [-18, -17, 40, 39]);
  // The Sallet's tail reaches 26.3 behind whatever box a mask chose.
  if (on('cap') === 'warden') b = grow(b, [-30, -20, 30, 20]);
  if (on('mask') === 'warden') b = grow(b, [-18, -17, 40, 38]);
  // The Mourner's Snuffer Cowl points back to 23.5 behind, and with the whole set on its smoke rises to 28.5 behind and 30.5 up; the
  // Barrow King's Tusk Jaw hangs to 18.8 below (Dec 16, measured over every cap and face).
  // Either hat worn with the Ronin's or the Stalker's mask: those hang to 18.8 below too (their own hats' boxes allow for it).
  if (on('cap') === 'mourner') b = grow(b, fullSet() === 'mourner' ? [-32, -34, 32, 56] : [-27, -26, 27, 48]);
  if (on('cap') === 'barrow') b = grow(b, [-24, -26, 48, 48]);
  if (on('mask') === 'barrow') b = grow(b, [-18, -17, 40, 39]);
  // The full Deep Diver's bubbles rise to 26.8 above the Drowned Helm; the helm with the Ronin's or Stalker's mask, as above.
  if (on('cap') === 'diver') b = grow(b, fullSet() === 'diver' ? [-24, -30, 48, 52] : [-24, -26, 48, 48]);
  // The K9 Cap's brim reaches 24 in front, the Handler's Mask 17; the cap with the Ronin's or Stalker's mask, as above.
  if (on('cap') === 'handler') b = grow(b, [-23, -26, 50, 48]);
  if (on('mask') === 'handler') b = grow(b, [-19, -18, 41, 38]);
  return b;
};
const baseBox = (B) => {
  const c = on('cap');
  const m = on('mask');
  if (c === 'berserker') return [-32, -32, 62, 52];
  if (m === 'plague' || c === 'plague') return [-26, -30, 62, 50];
  // The Grin Veil's point reaches 17 below the head's middle, a unit off the plain box's foot (18): room so it's never cut flat.
  if (m === 'raider' || c === 'raider') return [-26, -28, 52, 50];
  // The kasa's brim runs past the plain head box on both sides (about -27 to 28), the croc jaw's snout past its front (25) and both
  // cords below its foot (19); a box that small cut them flat while he ran. The Don's and Outlaw's brims sit close to it too.
  if (c === 'ronin' || c === 'stalker' || c === 'don' || c === 'outlaw') return [-30, -28, 62, 50];
  // The Boarding Helm's skirt and rag strips reach 22 behind the head; the Warden's Sallet's tail 28 behind.
  if (c === 'breach') return [-30, -30, 62, 52];
  if (c === 'warden') return [-34, -30, 66, 52];
  return B;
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
    // A film's id is a name ('film'): its wave starts at 0, not NaN, so a chain hung off it stays where it hangs.
    T = { t, ax, ay, vx: 0, vy: 0, a: Math.atan2(heavy, -A.f * breeze), av: 0, ph: ((Number(A.id) || 0) * 1.7) % TAU };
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
// A hem that stops at his boots: a column that would fall past lim (y in the frame it's drawn in, the ground at 0, down positive) is drawn
// up about its root, shorter, so a long coat hangs to the ankle and never lies along the floor or through it. Swung back, nothing changes.
function toAnkle(cols, lim) {
  return cols.map((c) => {
    const [x0, y0] = c[0];
    let lo = y0;
    for (const p of c) lo = Math.max(lo, p[1]);
    if (lo <= lim) return c;
    const k = Math.max(0.25, (lim - y0) / (lo - y0));
    return c.map(([x, y]) => [x0 + (x - x0) * k, y0 + (y - y0) * k]);
  });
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
  // Under the Hollow Hood the mask goes on over the hood's dark, so the hood draws it (hollowHood).
  if (m && on('cap') !== 'wraith') maskOf(g, m, rx, ry, s);
  return !!m;
}
function maskOf(g, m, rx, ry, s) {
  if (m === 'don') blackSilk(g, rx, ry, s);
  else if (m === 'ronin') oniMenpo(g, rx, ry, s);
  else if (m === 'outlaw') dustRag(g, rx, ry, s);
  else if (m === 'stalker') mudVeil(g, rx, ry, s);
  else if (m === 'plague') boneBeak(g, rx, ry, s);
  else if (m === 'berserker') mailVeil(g, rx, ry, s);
  else if (m === 'raider') grinVeil(g, rx, ry, s);
  else if (m === 'machine') ventJaw(g, rx, ry, s);
  else if (m === 'leviathan') needleMaw(g, rx, ry, s);
  else if (m === 'wraith') paleVeil(g, rx, ry, s);
  else if (m === 'breach') breachMask(g, rx, ry, s);
  else if (m === 'warden') wardenBevor(g, rx, ry, s);
  else if (m === 'mourner') moSewnHush(g, rx, ry, s);
  else if (m === 'barrow') tuskJaw(g, rx, ry, s);
  else if (m === 'diver') breather(g, rx, ry, s);
  else if (m === 'handler') handlerMask(g, rx, ry, s);
}
// The hat's shadow over the brow and eyes (drawn under the eyepiece ring, so only the gold catches light).
export function hatShade(g, rx, ry) {
  const c = on('cap');
  // The Hollow Hood's dark is its own (hollowHood).
  if (!c || c === 'wraith') return;
  const deep = { don: 0.62, ronin: 0.7, outlaw: 0.62, stalker: 0.66, plague: 0.68, berserker: 0.62, raider: 0.62, machine: 0.68, leviathan: 0.6, breach: 0.62, warden: 0.6, mourner: 0.9, barrow: 0.7, diver: 0.36, handler: 0.6 }[c];
  const low = { don: 0.55, ronin: 0.62, outlaw: 0.55, stalker: 0.5, plague: 0.55, berserker: 0.5, raider: 0.4, machine: 0.56, leviathan: 0.42, breach: 0.4, warden: 0.36, mourner: 0.66, barrow: 0.5, diver: 0.5, handler: 0.34 }[c];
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
  else if (c === 'plague') physicianHat(g, rx, ry, s);
  else if (c === 'berserker') hornedHelm(g, rx, ry, s);
  else if (c === 'raider') sunWrap(g, rx, ry, s);
  else if (c === 'machine') signalHelm(g, rx, ry, s);
  else if (c === 'leviathan') anglerHood(g, rx, ry, s);
  else if (c === 'wraith') hollowHood(g, rx, ry, s);
  else if (c === 'breach') boardingHelm(g, rx, ry, s);
  else if (c === 'warden') wardenSallet(g, rx, ry, s);
  else if (c === 'mourner') moSnufferCowl(g, rx, ry, s);
  else if (c === 'barrow') hengeCrown(g, rx, ry, s);
  else if (c === 'diver') drownedHelm(g, rx, ry, s);
  else if (c === 'handler') k9Cap(g, rx, ry, s);
  return !!c;
}
// The bandanna's tail behind the head, as each mask ties it: fill, edge, width at the knot, links, what's drawn at its end, and its length
// (len, a share of his own; the Grin Veil's knot is short).
export function tailStyle() {
  const m = on('mask');
  // The Hollow Hood is closed behind: his own band's tail and any mask's ends are tucked in.
  if (on('cap') === 'wraith') return { none: true };
  if (m === 'don') return { fill: '#141418', edge: 'rgba(150,150,170,.35)', w: 2.4, n: 6, end: 'fringe' };
  if (m === 'ronin') return { fill: '#8e1b1f', edge: '#c33a32', w: 1.3, n: 6, end: 'tassel' };
  if (m === 'outlaw') return { fill: '#5e1a17', edge: 'rgba(232,220,196,.55)', w: 2.8, n: 4, end: 'point' };
  if (m === 'stalker') return { fill: '#1f2418', edge: 'rgba(120,130,80,.5)', w: 2.2, n: 5, end: 'rag' };
  // The Physician's Hat has no knot: the hood is closed behind (Dec 15, wg003: the strip behind his head read as hair).
  if (m === 'plague') return { none: true };
  if (m === 'berserker') return { fill: '#3c2a1e', edge: 'rgba(183,187,194,.5)', w: 1.1, n: 4, end: 'point' };
  if (m === 'raider') return { fill: '#1d2430', edge: 'rgba(120,140,170,.45)', w: 1.6, n: 3, end: 'rag', len: 0.5 };
  if (m === 'machine') return { fill: '#2a2c31', edge: 'rgba(170,182,204,.4)', w: 1.2, n: 4, end: 'point', len: 0.7 };
  if (m === 'leviathan') return { fill: '#1d2b30', edge: 'rgba(159,245,216,.45)', w: 2.2, n: 4, end: 'rag', len: 0.8 };
  // Without the hood, a short muted tail, never the pale of the veil itself, which read as a blade at fight size.
  if (m === 'wraith') return { fill: '#7d8797', edge: 'rgba(30,36,46,.7)', w: 3, n: 4, end: 'rag', len: 0.75 };
  // The Breach Mask's rubber straps close behind: only a short strap end hangs off the buckle.
  if (m === 'breach') return { fill: '#1e2125', edge: 'rgba(160,170,182,.45)', w: 1.2, n: 3, end: 'point', len: 0.45 };
  // The bevor's leather strap, buckled behind the neck.
  if (m === 'warden') return { fill: '#2a2018', edge: 'rgba(216,169,94,.45)', w: 1.2, n: 3, end: 'point', len: 0.45 };
  if (m === 'mourner' || m === 'barrow' || m === 'diver') return { none: true };
  // The muzzle's leather strap, buckled behind the head.
  if (m === 'handler') return { fill: '#281b11', edge: 'rgba(232,200,120,.4)', w: 1.2, n: 3, end: 'point', len: 0.45 };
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
  else if (c === 'plague') gownUnder(g, P);
  else if (c === 'berserker') peltUnder(g, P);
  else if (c === 'raider') robeUnder(g, P);
  else if (c === 'machine') cuirassUnder(g, P);
  else if (c === 'leviathan') hideUnder(g, P);
  else if (c === 'wraith') lamesUnder(g, P);
  else if (c === 'breach') smockUnder(g, P);
  else if (c === 'warden') faulds(g, P);
  else if (c === 'mourner') moLamesUnder(g, P);
  else if (c === 'barrow') cairnUnder(g, P);
  else if (c === 'diver') dressUnder(g, P);
  else if (c === 'handler') biteCoatUnder(g, P);
}
export const torsoFill = () => ({ don: DOUBLE.near, ronin: HAORI.near, outlaw: DUSTER.shirt, stalker: MANTLE.near, plague: WAX.coat, berserker: WOOL.near, raider: ROBE.near, machine: STEEL.suit, leviathan: ABYSS.hide, wraith: WR8.plate, breach: BRC.smock, warden: WDN.coat, mourner: MOURN.cloth, barrow: BARROW.hide, diver: DIVER.canvas, handler: HND.coat })[on('top')] ?? null;
export function torsoIn(g, P, t) {
  const c = on('top');
  if (c === 'don') doubleIn(g, P);
  else if (c === 'ronin') haoriIn(g, P);
  else if (c === 'outlaw') dusterIn(g, P);
  else if (c === 'stalker') mantleIn(g, P);
  else if (c === 'plague') gownIn(g, P);
  else if (c === 'berserker') peltIn(g, P);
  else if (c === 'raider') robeIn(g, P);
  else if (c === 'machine') cuirassIn(g, P);
  else if (c === 'leviathan') hideIn(g, P);
  else if (c === 'wraith') lamesIn(g, P);
  else if (c === 'breach') smockIn(g, P);
  else if (c === 'warden') coatIn(g, P);
  else if (c === 'mourner') moLamesIn(g, P);
  else if (c === 'barrow') cairnIn(g, P);
  else if (c === 'diver') dressIn(g, P);
  else if (c === 'handler') biteCoatIn(g, P);
}
export function torsoFront(g, P, t, holster) {
  const c = on('top');
  if (c === 'don') doubleFront(g, P);
  else if (c === 'ronin') haoriFront(g, P, t);
  else if (c === 'outlaw') dusterFront(g, P, holster);
  else if (c === 'stalker') mantleFront(g, P, t);
  else if (c === 'plague') gownFront(g, P);
  else if (c === 'berserker') peltFront(g, P);
  else if (c === 'raider') robeFront(g, P);
  else if (c === 'machine') cuirassFront(g, P);
  else if (c === 'leviathan') hideFront(g, P);
  else if (c === 'wraith') lamesFront(g, P);
  else if (c === 'breach') rigFront(g, P);
  else if (c === 'warden') flutedFront(g, P);
  else if (c === 'mourner') moLamesFront(g, P);
  else if (c === 'barrow') cairnFront(g, P);
  else if (c === 'diver') dressFront(g, P);
  else if (c === 'handler') biteCoatFront(g, P);
}
// After the scarf: what sits over it (the Don's coat collar, the duster's cape, the mantle's strips).
export function torsoTop(g, P, t) {
  const c = on('top');
  if (c === 'outlaw') dusterCape(g, P);
  else if (c === 'stalker') mantleTop(g, P, t);
  else if (c === 'plague') gownCape(g, P);
  else if (c === 'berserker') peltTop(g, P);
  else if (c === 'wraith') lamesClasp(g, P);
  else if (c === 'mourner') moLamesTop(g, P);
  else if (c === 'barrow') cairnTop(g, P, t);
  else if (c === 'diver') dressTop(g, P);
  if (on('back') === 'don') overcoatCollar(g, P);
}
// A sleeve over the whole arm, its cuff, and what's on it. True when ours.
export function sleeve(g, S, Ar, near) {
  const c = on('top');
  if (c === 'don') doubleSleeve(g, S, Ar, near);
  else if (c === 'ronin') haoriSleeve(g, S, Ar, near);
  else if (c === 'outlaw') dusterSleeve(g, S, Ar, near);
  else if (c === 'stalker') mantleSleeve(g, S, Ar, near);
  else if (c === 'plague') gownSleeve(g, S, Ar, near);
  else if (c === 'berserker') peltSleeve(g, S, Ar, near);
  else if (c === 'raider') robeSleeve(g, S, Ar, near);
  else if (c === 'machine') cuirassSleeve(g, S, Ar, near);
  else if (c === 'leviathan') hideSleeve(g, S, Ar, near);
  else if (c === 'wraith') lamesSleeve(g, S, Ar, near);
  else if (c === 'breach') smockSleeve(g, S, Ar, near);
  else if (c === 'warden') plateSleeve(g, S, Ar, near);
  else if (c === 'mourner') moLamesSleeve(g, S, Ar, near);
  else if (c === 'barrow') cairnSleeve(g, S, Ar, near);
  else if (c === 'diver') dressSleeve(g, S, Ar, near);
  else if (c === 'handler') biteSleeve(g, S, Ar, near);
  return !!c;
}
// After the hand: rings, gloves.
export function handOver(g, Ar, near) {
  if (near && fullSet() === 'don') signet(g, Ar);
  if (on('top') === 'outlaw') gauntlet(g, Ar, near);
  if (on('top') === 'ronin' && near) kote(g, Ar);
  if (on('top') === 'plague') physGlove(g, Ar, near);
  if (on('top') === 'machine') machineHand(g, Ar, near);
  if (on('top') === 'leviathan') webClaw(g, Ar, near);
  if (on('top') === 'wraith') wraithCuff(g, Ar, near);
  if (on('top') === 'breach') breachGlove(g, Ar, near);
  if (on('top') === 'warden') wardenGauntlet(g, Ar, near);
  if (on('top') === 'mourner') moWraithGlove(g, Ar, near);
  if (on('top') === 'diver') diverMitt(g, Ar, near);
  if (on('top') === 'handler') handlerGlove(g, Ar, near);
}
// A leg: trousers and boot. True when ours.
export function leg(g, hip, L, ang, near, P, t) {
  const c = on('bot');
  if (c === 'don') pinLeg(g, hip, L, ang, near);
  else if (c === 'ronin') hakamaLeg(g, hip, L, ang, near, P);
  else if (c === 'outlaw') chapLeg(g, hip, L, ang, near, P, t);
  else if (c === 'stalker') wrapLeg(g, hip, L, ang, near, P);
  else if (c === 'plague') tarLeg(g, hip, L, ang, near);
  else if (c === 'berserker') boundLeg(g, hip, L, ang, near);
  else if (c === 'raider') duneLeg(g, hip, L, ang, near);
  else if (c === 'machine') greaveLeg(g, hip, L, ang, near);
  else if (c === 'leviathan') reefLeg(g, hip, L, ang, near);
  else if (c === 'wraith') hushLeg(g, hip, L, ang, near);
  else if (c === 'breach') puttLeg(g, hip, L, ang, near);
  else if (c === 'warden') plateLeg(g, hip, L, ang, near);
  else if (c === 'mourner') moHushLeg(g, hip, L, ang, near);
  else if (c === 'barrow') greaveLegB(g, hip, L, ang, near);
  else if (c === 'diver') leadLeg(g, hip, L, ang, near);
  else if (c === 'handler') kennelLeg(g, hip, L, ang, near);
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
  else if (c === 'plague') censerBag(g, P, r);
  else if (c === 'berserker') axeBack(g, P, r);
  else if (c === 'raider') lanceBack(g, P, r);
  else if (c === 'machine') rigBack(g, P, r);
  else if (c === 'leviathan') spineBack(g, P, r);
  else if (c === 'wraith') pallBack(g, P, r);
  else if (c === 'breach') grapnelBack(g, P, r);
  else if (c === 'warden') flailBack(g, P, r);
  else if (c === 'mourner') moShroudBack(g, P, r);
  else if (c === 'barrow') standingStone(g, P, r);
  else if (c === 'diver') tankBack(g, P, r);
  else if (c === 'handler') tugPack(g, P, r);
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
  if (on('top') === 'plague') gownLive(g, P, r, null);
  if (on('back') === 'plague') censerLive(g, P, r, null);
  if (on('top') === 'berserker') peltLive(g, P, r, null);
  if (on('top') === 'raider') cloakLive(g, P, r, null);
  if (on('back') === 'raider') lanceLive(g, P, r, null);
  if (on('back') === 'machine') armLive(g, P, r, null);
  if (on('top') === 'leviathan') finLive(g, P, r, null);
  if (on('back') === 'leviathan') tentacleLive(g, P, r, null);
  if (on('back') === 'wraith') pallLive(g, P, r, null);
  if (on('back') === 'breach' || on('top') === 'breach') breachLive(g, P, r);
  if (on('back') === 'warden') flailHead(g, P, r);
  if (on('back') === 'mourner') moShroudLive(g, P, r, null);
  if (on('back') === 'barrow') stoneLive(g, P, r, null);
  if (on('back') === 'diver') gutLive(g, P, r, null);
  if (on('back') === 'handler' || on('top') === 'handler') handlerLive(g, P, r);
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
    if (on('top') === 'plague') gownLive(g, P, r, at);
    if (on('back') === 'plague') censerLive(g, P, r, at);
    if (on('top') === 'berserker') peltLive(g, P, r, at);
    if (on('top') === 'raider') cloakLive(g, P, r, at);
    if (on('back') === 'raider') lanceLive(g, P, r, at);
    if (on('back') === 'machine') armLive(g, P, r, at);
    if (on('top') === 'leviathan') finLive(g, P, r, at);
    if (on('back') === 'leviathan') tentacleLive(g, P, r, at);
    if (on('back') === 'wraith') pallLive(g, P, r, at);
    if (on('back') === 'breach' || on('top') === 'breach') breachLive(g, P, r);
    if (on('back') === 'warden') flailHead(g, P, r);
    if (on('back') === 'mourner') moShroudLive(g, P, r, at);
    if (on('back') === 'barrow') stoneLive(g, P, r, at);
    if (on('back') === 'diver') gutLive(g, P, r, at);
    if (on('back') === 'handler' || on('top') === 'handler') handlerLive(g, P, r);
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
    const lens = [T + 6, T + 5.4, T + 3].map((v) => (v + CAPE.len) * u);
    const sp = Math.min(1, st.sp + CAPE.flare + WIND);
    const K = CAPE.col ?? COAT;
    const amp = 0.06 + 0.2 * sp;
    // The back edge flares out more than the front, and more the faster he goes.
    const cols = clothCols(ks, lens, (j) => a + (1 - j) * (0.2 + 0.3 * sp), CAPE.len ? 8 : 5, st.ph, amp);
    drawCloth(h, cols, K.near, { u, lining: K.lining, liningW: 3.2 * u, rim: 'rgba(196,200,222,.5)' });
    // Where it lifts, the lining shows: a red wedge along the back edge, growing with speed.
    if (sp > 0.08) {
      const c = cols[0];
      const d = cols[1];
      const k = clamp(sp * 1.4, 0, 1);
      inked(h, K.liningD, () => {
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
const DUSTER = { coat: '#5c4a37', far: '#443629', dust: 'rgba(210,184,140,.2)', shirt: '#4a3a2c', vest: '#201b1d', button: '#c4c7ce', belt: '#5c3e25', brass: '#d4a444', bone: '#e6dcc2', lining: 'rgba(196,170,128,.35)', rim: 'rgba(228,204,156,.42)' };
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
function dusterLive(g, P, r, _at, C = DUSTER) {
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
      drawCloth(h, cols, cols === back ? C.coat : C.far, { u, lining: C.lining, liningW: 2 * u, rim: cols === back ? C.rim : null });
    }
  }, 58, 6.5);
}
// Ken's long hide coat (ken.js, Dec 15): the duster's split tails in his colours. at: sniper.js tailAt() in a fight, null at rest.
export function coatTails(g, P, r, at, C) {
  A = at;
  try {
    dusterLive(g, P, r, at, C);
  } finally {
    A = null;
  }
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

// ==================================================================================================================================
// THE PLAGUE DOCTOR. The man who walks in when everyone else is carried out: a tall black hat over a waxed hood, a bone-white beak with a
// brass ring at the root, a waxed coat to the ankles whose oiled black catches every light, and a censer on a chain from the bag on his
// back, trailing smoke. Black, bone, brass and one amber. References: the 17th-century physician's costume (the beak stuffed with herbs,
// the waxed overgown, the hood under a wide hat, the cane) and its engravings; dark-fantasy takes on it (the beak as the whole silhouette).
// ==================================================================================================================================
const WAX = { coat: '#262429', far: '#1a191d', sheen: 'rgba(205,214,232,.38)', hood: '#2c292d', hoodD: '#1e1c1f', fold: 'rgba(0,0,0,.5)', belt: '#4a3424', brass: '#cfa448', vial: '#d98a24', vialL: 'rgba(255,220,150,.85)', glass: 'rgba(214,226,220,.45)', glove: '#2e2218', gloveL: 'rgba(240,210,170,.22)' };
const BEAK = { bone: '#d9cdb1', boneD: '#a2937a', boneS: 'rgba(120,100,76,.55)', seam: '#5e4c38', face: '#2a272b', vent: '#231d1a' };
const TOPHAT = { crown: '#1f1d21', brim: '#19171b', band: '#4a3424', buckle: '#cfa448' };
const TAR = { leg: '#222026', far: '#17161a', boot: '#1c1816', bootL: 'rgba(230,220,210,.22)', strap: '#4a3424' };
const CENSER = { bag: '#3b2a1f', bagD: '#2a1e16', clasp: '#cfa448', brass: '#c79a3e', brassD: '#7c5d24', ember: '#ffb347', smoke: 'rgba(196,192,184,' };

// The Physician's Hat: a waxed hood round the whole head and neck, the face cut out, and over it a tall black hat with a wide flat brim,
// a leather band and a brass buckle. Tall where the others are low: the silhouette is the hat and the beak.
function physicianHat(g, rx, ry, s) {
  // The hood: fitted close round the back of the head and down to the collar, one smooth shape, nothing loose behind (Dec 15, wg003: the
  // old one's bulge and the strip behind it read as hair).
  const hood = () => {
    g.moveTo(rx * 1.0, -ry * 0.12);
    g.quadraticCurveTo(rx * 0.2, -ry * 0.02, -rx * 0.34, ry * 0.04);
    g.quadraticCurveTo(-rx * 0.6, ry * 0.4, -rx * 0.46, ry * 0.92);
    g.quadraticCurveTo(-rx * 0.3, ry * 1.12, rx * 0.06, ry * 1.18);
    g.lineTo(-rx * 0.2, ry * 1.34);
    g.quadraticCurveTo(-rx * 0.96, ry * 1.3, -rx * 1.08, ry * 0.56);
    g.quadraticCurveTo(-rx * 1.14, -ry * 0.84, -rx * 0.1, -ry * 1.06);
    g.quadraticCurveTo(rx * 0.9, -ry * 0.98, rx * 1.0, -ry * 0.12);
    g.closePath();
  };
  inked(g, WAX.hood, hood, 1.6);
  clipTo(g, hood, () => {
    // The back of the hood turned from the light, and one waxed shine round its curve.
    fillP(g, 'rgba(0,0,0,.34)', () => g.ellipse(-rx * 0.98, ry * 0.4, rx * 0.3, ry * 0.9, 0.1, 0, TAU));
    strokeP(g, WAX.sheen, 0.8 * s, () => {
      g.moveTo(-rx * 0.86, ry * 0.0);
      g.quadraticCurveTo(-rx * 0.9, ry * 0.7, -rx * 0.56, ry * 1.12);
    });
  });
  // The edge round the face, stitched.
  strokeP(g, 'rgba(220,200,170,.3)', 0.45 * s, () => {
    g.moveTo(-rx * 0.4, ry * 0.1);
    g.quadraticCurveTo(-rx * 0.56, ry * 0.42, -rx * 0.44, ry * 0.9);
  });
  g.save();
  g.translate(rx * 0.05, -ry * 0.04);
  g.rotate(0.05);
  // The brim: wide, flat, both ends dipping a little.
  const brim = () => {
    g.moveTo(-rx * 1.62, -ry * 0.0);
    g.quadraticCurveTo(-rx * 1.0, -ry * 0.3, 0, -ry * 0.3);
    g.quadraticCurveTo(rx * 1.22, -ry * 0.3, rx * 1.84, -ry * 0.04);
    g.quadraticCurveTo(rx * 1.9, ry * 0.06, rx * 1.72, ry * 0.04);
    g.quadraticCurveTo(rx * 1.0, -ry * 0.12, 0, -ry * 0.12);
    g.quadraticCurveTo(-rx * 1.0, -ry * 0.12, -rx * 1.56, ry * 0.1);
    g.quadraticCurveTo(-rx * 1.7, ry * 0.06, -rx * 1.62, -ry * 0.0);
    g.closePath();
  };
  inked(g, TOPHAT.brim, brim, 1.7);
  strokeP(g, RIM, 0.65 * s, () => {
    g.moveTo(-rx * 1.5, -ry * 0.06);
    g.quadraticCurveTo(-rx * 1.0, -ry * 0.28, 0, -ry * 0.28);
    g.quadraticCurveTo(rx * 1.2, -ry * 0.28, rx * 1.78, -ry * 0.06);
  });
  // The crown: tall, a little tapered, flat on top.
  const crown = () => {
    g.moveTo(-rx * 0.84, -ry * 0.2);
    g.lineTo(-rx * 0.7, -ry * 1.48);
    g.quadraticCurveTo(0, -ry * 1.62, rx * 0.72, -ry * 1.5);
    g.lineTo(rx * 0.88, -ry * 0.22);
    g.quadraticCurveTo(0, -ry * 0.32, -rx * 0.84, -ry * 0.2);
    g.closePath();
  };
  inked(g, TOPHAT.crown, crown, 1.8);
  clipTo(g, crown, () => {
    fillP(g, 'rgba(0,0,0,.45)', () => g.rect(-rx * 1, -ry * 1.7, rx * 0.5, ry * 1.6));
    // The waxed leather: one hard vertical shine down the near front and a dent above the band.
    strokeP(g, WAX.sheen, 1.4 * s, () => {
      g.moveTo(rx * 0.42, -ry * 1.42);
      g.lineTo(rx * 0.52, -ry * 0.62);
    });
    strokeP(g, 'rgba(205,214,232,.14)', 2.6 * s, () => {
      g.moveTo(rx * 0.28, -ry * 1.42);
      g.lineTo(rx * 0.36, -ry * 0.62);
    });
    fillP(g, 'rgba(0,0,0,.35)', () => g.ellipse(-rx * 0.1, -ry * 0.72, rx * 0.24, ry * 0.1, 0.2, 0, TAU));
  });
  strokeP(g, RIM, 0.6 * s, () => {
    g.moveTo(-rx * 0.66, -ry * 1.5);
    g.quadraticCurveTo(0, -ry * 1.64, rx * 0.68, -ry * 1.52);
  });
  // The band and its brass buckle at the front.
  const band = () => {
    g.moveTo(-rx * 0.8, -ry * 0.5);
    g.quadraticCurveTo(0, -ry * 0.6, rx * 0.82, -ry * 0.5);
    g.lineTo(rx * 0.87, -ry * 0.24);
    g.quadraticCurveTo(0, -ry * 0.34, -rx * 0.84, -ry * 0.22);
    g.closePath();
  };
  inked(g, TOPHAT.band, band, 1);
  g.save();
  g.translate(rx * 0.56, -ry * 0.4);
  inked(g, TOPHAT.buckle, () => g.rect(-1.5 * s, -1.6 * s, 3 * s, 3.2 * s), 0.7);
  fillP(g, TOPHAT.band, () => g.rect(-0.7 * s, -0.8 * s, 1.4 * s, 1.6 * s));
  g.restore();
  g.restore();
}
// The Bone Beak: a waxed leather face piece to just under the eyes, and out of it a long curved beak of bone-white leather, stitched down
// its ridge, two breathing holes, a brass ring at the root. Herbs inside, the line says.
// Dec 15 (wg003: the beak sat wrong): its root now sits on the nose, under and between the eyes, so both eyes show over it; it reaches
// out and down past the face, shorter, the curve of a bird's bill.
function boneBeak(g, rx, ry, s) {
  // The face piece, from under the eyes to the chin.
  clipTo(g, () => headPath(g, rx, ry), () => {
    fillP(g, BEAK.face, () => {
      g.moveTo(-rx * 1.2, ry * 0.6);
      g.quadraticCurveTo(0, ry * 0.8, rx * 1.2, ry * 0.66);
      g.lineTo(rx * 1.2, ry * 1.2);
      g.lineTo(-rx * 1.2, ry * 1.2);
      g.closePath();
    });
    fillP(g, 'rgba(0,0,0,.4)', () => g.ellipse(-rx * 0.8, ry * 0.98, rx * 0.5, ry * 0.36, 0, 0, TAU));
  });
  strokeP(g, INK, 1.1 * s, () => {
    g.moveTo(-rx * 1.0, ry * 0.62);
    g.quadraticCurveTo(0, ry * 0.8, rx * 1.0, ry * 0.68);
  });
  const beak = () => {
    g.moveTo(rx * 0.12, ry * 0.7);
    g.quadraticCurveTo(rx * 1.1, ry * 0.6, rx * 1.7, ry * 0.98);
    g.quadraticCurveTo(rx * 1.96, ry * 1.18, rx * 1.92, ry * 1.4);
    g.quadraticCurveTo(rx * 1.78, ry * 1.26, rx * 1.5, ry * 1.2);
    g.quadraticCurveTo(rx * 0.9, ry * 1.12, rx * 0.26, ry * 1.06);
    g.quadraticCurveTo(rx * 0.02, ry * 0.88, rx * 0.12, ry * 0.7);
    g.closePath();
  };
  inked(g, BEAK.bone, beak, 1.6);
  clipTo(g, beak, () => {
    // Rounded: dark underneath, a shine along the ridge.
    fillP(g, BEAK.boneS, () => {
      g.moveTo(rx * 0.1, ry * 0.94);
      g.quadraticCurveTo(rx * 1.0, ry * 0.92, rx * 1.86, ry * 1.18);
      g.lineTo(rx * 1.9, ry * 1.5);
      g.lineTo(rx * 0.1, ry * 1.5);
      g.closePath();
    });
    strokeP(g, 'rgba(255,250,235,.55)', 0.8 * s, () => {
      g.moveTo(rx * 0.4, ry * 0.72);
      g.quadraticCurveTo(rx * 1.1, ry * 0.66, rx * 1.66, ry * 1.04);
    });
    // The stitched seam down the middle.
    g.setLineDash([0.9 * s, 0.8 * s]);
    strokeP(g, BEAK.seam, 0.45 * s, () => {
      g.moveTo(rx * 0.32, ry * 0.86);
      g.quadraticCurveTo(rx * 1.1, ry * 0.8, rx * 1.84, ry * 1.26);
    });
    g.setLineDash([]);
  });
  // The breathing holes near the root.
  for (const [x, y] of [[0.5, 0.8], [0.66, 0.8]]) fillP(g, BEAK.vent, () => g.ellipse(rx * x, ry * y, 0.5 * s, 0.36 * s, 0.2, 0, TAU));
  // The brass ring round the root.
  inked(g, WAX.brass, () => {
    g.moveTo(rx * 0.08, ry * 0.68);
    g.quadraticCurveTo(rx * 0.3, ry * 0.64, rx * 0.36, ry * 0.7);
    g.quadraticCurveTo(rx * 0.26, ry * 0.9, rx * 0.38, ry * 1.06);
    g.quadraticCurveTo(rx * 0.24, ry * 1.1, rx * 0.14, ry * 1.08);
    g.quadraticCurveTo(-rx * 0.02, ry * 0.88, rx * 0.08, ry * 0.68);
    g.closePath();
  }, 0.8);
  strokeP(g, 'rgba(255,240,200,.6)', 0.4 * s, () => {
    g.moveTo(rx * 0.26, ry * 0.72);
    g.quadraticCurveTo(rx * 0.18, ry * 0.88, rx * 0.28, ry * 1.02);
  });
}
// The Waxed Gown: black and oiled so nothing sticks, closed to the throat with a row of brass buttons, a short skirt over the thighs here
// and long tails behind (gownLive); a leather belt with three amber vials; the hood's cape over the shoulders.
function gownUnder(g, P) {
  const B = O.bot;
  const skirt = () => {
    g.moveTo(-B - 1.4, -3);
    g.lineTo(B + 1, -3);
    g.lineTo(B + 2.2, 10);
    g.quadraticCurveTo(B * 0.6, 10.8, B * 0.3, 10.2);
    g.lineTo(B * 0.12, 4.6);
    g.lineTo(-B * 0.1, 10.4);
    g.quadraticCurveTo(-B - 0.6, 11, -B - 2.4, 10);
    g.closePath();
  };
  inked(g, WAX.coat, skirt, 1.3);
  clipTo(g, skirt, () => {
    strokeP(g, WAX.fold, 0.8, () => {
      g.moveTo(-B * 0.5, -2);
      g.lineTo(-B * 0.9, 10.4);
      g.moveTo(B * 0.6, -2);
      g.lineTo(B * 1.1, 10);
    });
    strokeP(g, WAX.sheen, 0.7, () => {
      g.moveTo(B * 0.32, -1);
      g.lineTo(B * 0.56, 9.6);
    });
    // The hem catching the light.
    strokeP(g, 'rgba(214,222,240,.4)', 0.8, () => {
      g.moveTo(B * 0.32, 10.2);
      g.quadraticCurveTo(B * 0.6, 10.7, B + 2, 9.9);
    });
    fillP(g, 'rgba(0,0,0,.3)', () => g.rect(-B - 4, -3, 4, 13));
  });
  void P;
}
function gownIn(g, P) {
  const T = O.torso;
  fillP(g, 'rgba(0,0,0,.25)', () => g.rect(-O.bot - 1, -T, O.bot * 0.9, T + 1));
  // The front closing, buttoned in brass up to the throat.
  strokeP(g, 'rgba(0,0,0,.6)', 0.7, () => {
    g.moveTo(O.top * 0.9, -T - 1);
    g.lineTo(O.bot * 0.75, 0);
  });
  for (let k = 0; k < 4; k++) inked(g, WAX.brass, () => g.arc(O.top * 0.9 + k * 0.32, -T * 0.82 + k * 2.6, 0.55, 0, TAU), 0.35);
  // The oiled shine: a hard streak down the chest.
  strokeP(g, WAX.sheen, 0.9, () => {
    g.moveTo(O.top * 0.2, -T * 0.92);
    g.quadraticCurveTo(O.top * 0.5, -T * 0.5, O.top * 0.3, -T * 0.12);
  });
  void P;
}
function gownFront(g, P) {
  // The belt, worn high, a brass buckle and three vials in loops.
  inked(g, WAX.belt, () => g.roundRect(-O.bot - 0.6, -3.4, O.bot * 2 + 1.2, 2.6, 0.6), 1.1);
  inked(g, WAX.brass, () => g.roundRect(O.bot * 0.45, -3.8, 2.4, 3.4, 0.4), 0.7);
  fillP(g, WAX.belt, () => g.rect(O.bot * 0.45 + 0.6, -3.1, 1.2, 2));
  for (let k = 0; k < 3; k++) {
    const x = -O.bot * 0.55 + k * 2.2;
    inked(g, WAX.vial, () => g.roundRect(x - 0.7, -4.6 + (k % 2) * 0.3, 1.4, 4.4, 0.6), 0.6);
    fillP(g, WAX.vialL, () => g.rect(x - 0.3, -2.4 + (k % 2) * 0.3, 0.4, 1.6));
    inked(g, '#3a2c20', () => g.rect(x - 0.6, -5.4 + (k % 2) * 0.3, 1.2, 1), 0.4);
    strokeP(g, WAX.belt, 0.8, () => {
      g.moveTo(x - 1, -2.4);
      g.lineTo(x + 1, -2.4);
    });
  }
  void P;
}
// The hood's cape over the shoulders, rounded, to the middle of the chest.
function gownCape(g, P) {
  const T = O.torso;
  const cape = () => {
    g.moveTo(-O.top - 3.6, -T - 2.4);
    g.quadraticCurveTo(-O.top * 0.2, -T - 4.2, O.top + 2.6, -T - 1.2);
    g.quadraticCurveTo(O.top + 3.6, -T + 3.6, O.top + 1.2, -T + 6.4);
    g.quadraticCurveTo(-O.top * 0.6, -T + 8.2, -O.top - 4.4, -T + 5.4);
    g.closePath();
  };
  inked(g, WAX.hood, cape, 1.3);
  clipTo(g, cape, () => {
    fillP(g, 'rgba(0,0,0,.4)', () => g.ellipse(-O.top - 2.4, -T + 2.4, 3.2, 5.4, 0, 0, TAU));
    strokeP(g, WAX.fold, 0.7, () => {
      g.moveTo(-O.top * 0.3, -T - 1.4);
      g.quadraticCurveTo(-O.top * 0.1, -T + 3, -O.top * 0.6, -T + 7);
      g.moveTo(O.top * 0.9, -T - 0.8);
      g.quadraticCurveTo(O.top * 1.3, -T + 3, O.top * 0.9, -T + 6.6);
    });
    strokeP(g, WAX.sheen, 0.7, () => {
      g.moveTo(O.top * 0.3, -T - 1.6);
      g.quadraticCurveTo(O.top * 0.7, -T + 2, O.top * 0.4, -T + 6);
    });
  });
  strokeP(g, RIM, 0.6, () => {
    g.moveTo(-O.top - 3, -T - 2.6);
    g.quadraticCurveTo(-O.top * 0.2, -T - 4.2, O.top + 2.2, -T - 1.4);
  });
  // With the whole set a sprig of dried herbs tucked at the throat, the beak's own stuffing.
  if (fullSet() === 'plague') {
    for (const [a, c] of [[-0.5, '#6f7a3a'], [-0.1, '#8a6a3a'], [0.3, '#5d6a32']]) strokeP(g, c, 0.7, () => {
      g.moveTo(O.top * 0.9, -T + 1.6);
      g.lineTo(O.top * 0.9 + Math.cos(a - 1.2) * 3.4, -T + 1.6 + Math.sin(a - 1.2) * 3.4);
    });
    inked(g, WAX.belt, () => g.roundRect(O.top * 0.6, -T + 1, 1.4, 1.6, 0.3), 0.4);
  }
}
function gownSleeve(g, S, Ar, near) {
  const c = near ? WAX.coat : WAX.far;
  const w = mid(Ar.j, Ar.e, 0.8);
  for (const [col, lw] of [[INK, 6.6], [c, 5]]) strokeP(g, col, lw, () => {
    g.moveTo(S[0], S[1]);
    g.lineTo(Ar.j[0], Ar.j[1]);
    g.lineTo(w[0], w[1]);
  });
  if (near) strokeP(g, WAX.sheen, 0.8, () => {
    g.moveTo(S[0] + 0.8, S[1] - 1.4);
    g.lineTo(Ar.j[0] + 0.8, Ar.j[1] - 1.6);
  });
  // A wide cuff turned back.
  along(g, Ar.j, Ar.e, (l) => inked(g, near ? '#302d33' : '#201e23', () => g.roundRect(l * 0.64, -3.2, 2.4, 6.4, 0.7), 0.8));
}
// Long leather gloves, brown, over the cuff.
function physGlove(g, Ar, near) {
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, near ? WAX.glove : '#1e1610', () => g.roundRect(l - 3.4, -2.5, 2.4, 5, 0.6), 0.7);
    if (near) strokeP(g, WAX.gloveL, 0.4, () => {
      g.moveTo(l - 3, -2);
      g.lineTo(l - 1.4, -2);
    });
  });
}
// The tails: one panel from the hips to the boot tops behind, split up the back, the oiled black lit down its edge. Cut to his size (Dec 15,
// wg003: the coat was too big and lay along the floor): narrower, a little flare, and the hem never past the ankle (toAnkle).
function gownLive(g, P, r) {
  const B = O.bot;
  const top = [hipPt(P, r, -B - 2.2, 1.8), hipPt(P, r, -B * 0.7, 2.4), hipPt(P, r, B * 0.1, 2.6), hipPt(P, r, B * 0.8, 2.6)];
  hungMany(g, 'gown', top, 260, (h, ks, a, st, u) => {
    const lens = [12.2, 12.4, 11.8, 11].map((v) => v * u);
    const amp = 0.05 + 0.16 * st.sp;
    const flare = 0.14 + 0.5 * st.sp;
    const lim = -(O.ankleH + 1.4) * u;
    const back = toAnkle(clothCols(ks.slice(0, 3), lens.slice(0, 3), (j) => a + (1 - j * 0.45) * flare, 6, st.ph, amp), lim);
    const front = toAnkle(clothCols(ks.slice(2), lens.slice(2), (j) => a + (0.3 - j * 0.2) * flare, 6, st.ph + 0.6, amp * 0.8), lim);
    drawCloth(h, front, WAX.far, { u });
    drawCloth(h, back, WAX.coat, { u, rim: 'rgba(214,222,240,.55)', ridge: 'rgba(205,214,232,.22)' });
  }, 56, 6.5);
}
// The Tarred Boots: black trousers into tall riding boots to the knee, two buckled straps each, oiled like the coat.
function tarLeg(g, hip, L, ang, near) {
  const c = near ? TAR.leg : TAR.far;
  for (const [col, lw] of [[INK, 7], [c, 5.2]]) strokeP(g, col, lw, () => {
    g.moveTo(hip[0], hip[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(L.e[0], L.e[1]);
  }, 'butt');
  fillP(g, c, () => g.arc(L.j[0], L.j[1], 2.6, 0, TAU));
  // The boot shaft from just over the knee down to the ankle.
  const top = mid(L.j, hip, 0.16);
  const bc = near ? TAR.boot : '#100e0d';
  for (const [col, lw] of [[INK, 7.6], [bc, 6]]) strokeP(g, col, lw, () => {
    g.moveTo(top[0], top[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(L.e[0], L.e[1]);
  }, 'butt');
  fillP(g, bc, () => g.arc(L.j[0], L.j[1], 3, 0, TAU));
  if (near) strokeP(g, TAR.bootL, 0.8, () => {
    const a = mid(L.j, L.e, 0.15);
    g.moveTo(a[0] + 1.6, a[1]);
    g.lineTo(L.e[0] + 1.6, L.e[1] - 1);
  });
  along(g, L.j, L.e, (l) => {
    for (const k of [0.25, 0.65]) {
      inked(g, TAR.strap, () => g.rect(l * k - 0.7, -3.2, 1.4, 6.4), 0.5);
      inked(g, WAX.brass, () => g.rect(l * k - 0.6, 1.2, 1.2, 1.4), 0.3);
    }
  });
  // The cuff at the top, turned down.
  along(g, top, L.j, () => inked(g, near ? '#2a2420' : '#15120f', () => g.roundRect(-0.8, -3.6, 2, 7.2, 0.6), 0.7));
  tarBoot(g, L.e, ang, near);
}
function tarBoot(g, a, ang, near) {
  const [Lb, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  inked(g, near ? TAR.boot : '#100e0d', () => {
    g.moveTo(-Lb * 0.32, -h * 0.9);
    g.lineTo(Lb * 0.14, -h * 0.9);
    g.quadraticCurveTo(Lb * 0.24, -h * 0.2, Lb * 0.6, -h * 0.12);
    g.quadraticCurveTo(Lb * 0.86, -h * 0.02, Lb * 0.84, h * 0.42);
    g.lineTo(-Lb * 0.34, h * 0.42);
    g.closePath();
  }, 1.4);
  inked(g, '#0b0a09', () => g.rect(-Lb * 0.36, h * 0.38, Lb * 1.2, h * 0.2), 0.7);
  if (near) fillP(g, TAR.bootL, () => g.ellipse(Lb * 0.5, -h * 0.02, Lb * 0.16, h * 0.08, 0.25, 0, TAU));
  g.restore();
}
// The Censer Bag: a physician's bag of dark leather high on the back with a brass frame clasp, and from its lower corner a brass censer on a
// short chain (censerLive) that swings as he moves and leaves a trail of smoke.
function censerBag(g, P, r) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  const bag = () => {
    g.moveTo(-O.bot - 6.4, -T * 0.32);
    g.lineTo(-O.bot - 6, -T + 1.6);
    g.quadraticCurveTo(-O.bot - 3.6, -T - 1.6, -O.bot + 0.2, -T + 1.6);
    g.lineTo(-O.bot + 0.6, -T * 0.32);
    g.quadraticCurveTo(-O.bot - 3, -T * 0.2, -O.bot - 6.4, -T * 0.32);
    g.closePath();
  };
  inked(g, CENSER.bag, bag, 1.4);
  clipTo(g, bag, () => {
    fillP(g, 'rgba(0,0,0,.35)', () => g.rect(-O.bot - 7, -T, 3, T));
    strokeP(g, 'rgba(240,210,170,.2)', 0.6, () => {
      g.moveTo(-O.bot - 5, -T * 0.4);
      g.lineTo(-O.bot - 0.6, -T * 0.4);
    });
  });
  // The brass frame along its mouth and the clasp.
  strokeP(g, INK, 1.6, () => {
    g.moveTo(-O.bot - 6.2, -T + 1.8);
    g.quadraticCurveTo(-O.bot - 3.6, -T - 1.4, -O.bot + 0.1, -T + 1.8);
  });
  strokeP(g, CENSER.clasp, 0.8, () => {
    g.moveTo(-O.bot - 6.2, -T + 1.8);
    g.quadraticCurveTo(-O.bot - 3.6, -T - 1.4, -O.bot + 0.1, -T + 1.8);
  });
  inked(g, CENSER.clasp, () => g.arc(-O.bot - 3.2, -T - 0.2, 0.9, 0, TAU), 0.5);
  // The strap over the shoulder.
  strokeP(g, INK, 2.2, () => {
    g.moveTo(-O.bot - 1, -T + 0.8);
    g.lineTo(1.4, -T - 0.4);
  });
  strokeP(g, WAX.belt, 1.1, () => {
    g.moveTo(-O.bot - 1, -T + 0.8);
    g.lineTo(1.4, -T - 0.4);
  });
  g.restore();
}
// The censer: a pierced brass ball on a chain, embers glowing through its holes, smoke trailing back off it.
function censerLive(g, P, r) {
  const T = O.torso;
  const full = fullSet() === 'plague';
  hung(g, 'censer', hipPt(P, r, -O.bot - 6, -T * 0.36), 200, (h, p, a, st, u) => {
    const L = chainPts(p, a, 3, 2.2 * u, st.ph, 0.18 + 0.25 * st.sp);
    h.setLineDash([0.9 * u, 0.5 * u]);
    strokeP(h, INK, 1.2 * u, () => poly(h, L));
    strokeP(h, CENSER.brass, 0.6 * u, () => poly(h, L));
    h.setLineDash([]);
    const e = L[L.length - 1];
    const c = [e[0] + Math.cos(a) * 3 * u, e[1] + Math.sin(a) * 3 * u];
    // Smoke first, behind it: soft puffs drifting up and back, older ones bigger and fainter.
    const ph = st.ph;
    const back = -0.35 - 1.1 * st.sp;
    for (let i = 0; i < (full ? 5 : 4); i++) {
      const k = ((ph * 0.35 + i / 4) % 1);
      const x = c[0] + (back * 8 * k + Math.sin(ph + i * 2) * 1.6 * k) * u;
      const y = c[1] - (2 + 12 * k) * u;
      const rad = (1.4 + 3 * k) * u;
      const o = (full ? 0.42 : 0.32) * (1 - k);
      // A grey shade under each puff, so it reads on pale ground too.
      fillP(h, `rgba(74,70,66,${(o * 0.7).toFixed(3)})`, () => h.arc(x + 0.4 * u, y + 0.5 * u, rad * 1.04, 0, TAU));
      fillP(h, `${CENSER.smoke}${o.toFixed(3)})`, () => h.arc(x, y, rad, 0, TAU));
    }
    // The bowl and its lid.
    inked(h, CENSER.brass, () => h.arc(c[0], c[1], 2.6 * u, 0, TAU), 1 * u);
    inked(h, CENSER.brassD, () => h.ellipse(c[0], c[1] - 2.2 * u, 1.6 * u, 0.9 * u, 0, 0, TAU), 0.6 * u);
    for (const [dx, dy] of [[-1, -0.2], [0.3, 0.4], [1.2, -0.4], [-0.3, 1.2]]) fillP(h, full ? '#ffd27a' : CENSER.ember, () => h.arc(c[0] + dx * u, c[1] + dy * u, 0.42 * u, 0, TAU));
    fillP(h, 'rgba(255,250,220,.4)', () => h.ellipse(c[0] - 0.9 * u, c[1] - 1 * u, 0.9 * u, 0.5 * u, -0.6, 0, TAU));
  }, 80, 5);
}

// ==================================================================================================================================
// THE BERSERKER. What comes over the wall first: an iron helm with a nasal and a goat's horns swept back off it, a mail veil from the eyes
// down, a grey wolf's pelt over the shoulders with the wolf's head still on it, a round shield and a bearded axe on his back. Iron, grey
// fur, black and bone, the gold only on the shield's boss and rim. References: Vendel and Viking-age helms (the spectacle brow and the
// nasal, the mail aventail at the back), the úlfheðnar of the sagas (warriors in wolf skins), Norse round shields; horns are the game's,
// never history's.
// ==================================================================================================================================
const HELM = { iron: '#5a5d64', ironD: '#3a3c42', ironL: 'rgba(230,236,246,.55)', rivet: '#a9adb6', band: '#2e3036', horn: '#c2b496', hornD: '#7a6c54', hornT: '#3c3428', ridge: 'rgba(60,50,36,.55)' };
const MAIL = { ring: '#6c6f77', ringL: 'rgba(225,230,240,.5)', dark: '#26282d', edge: '#3a2c20' };
const PELT = { fur: '#6e685f', furD: '#48443e', tip: '#b2ab9e', dark: '#2a2825', nose: '#141313', fang: '#ece4d0', eye: '#0e0d0c', glint: '#f2c14e' };
const WOOL = { near: '#2c2825', far: '#1e1b19', belt: '#3c2a1e', stud: '#b7bbc2', bracer: '#3a2a1f' };
const WRAPS = { leg: '#2a2622', far: '#1c1a17', strap: '#5a4330', strapD: '#3a2b1f', boot: '#2a1f18', fur: '#6a645b', furT: '#a39c8f' };
const SHIELD = { wood: '#1d1c1e', paint: '#d8ccb0', boss: '#cfa448', rim: '#8a6a2e', haft: '#4b3526', axe: '#70737b', axeL: 'rgba(240,244,250,.6)' };

// A horn as a tapering ribbon along a curve, ridged across.
function hornAlong(g, pts, w0, w1, col, s) {
  inked(g, col, () => poly(g, ribbonPts(pts, w0, w1)), 1.2 * s);
  clipTo(g, () => poly(g, ribbonPts(pts, w0, w1)), () => {
    // Shade along its under side, a light along its top.
    const lo = ribbonPts(pts, w0, w1).slice(pts.length);
    strokeP(g, 'rgba(0,0,0,.35)', w0 * 0.5, () => poly(g, lo.slice().reverse()));
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1];
      const b = pts[i + 1];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / d;
      const ny = (b[0] - a[0]) / d;
      const w = lerp(w0, w1, i / (pts.length - 1));
      strokeP(g, HELM.ridge, 0.5 * s, () => {
        g.moveTo(pts[i][0] + nx * w, pts[i][1] + ny * w);
        g.lineTo(pts[i][0] - nx * w, pts[i][1] - ny * w);
      });
    }
  });
}
// Points along a smooth curve through control points (Catmull-Rom).
function curvePts(cs, n = 6) {
  const out = [];
  for (let i = 0; i < cs.length - 1; i++) {
    const p0 = cs[Math.max(0, i - 1)];
    const p1 = cs[i];
    const p2 = cs[i + 1];
    const p3 = cs[Math.min(cs.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(cs[cs.length - 1]);
  return out;
}
// Mail: rows of small rings, offset row to row, inside whatever clip is set.
function mailRings(g, x0, y0, x1, y1, d, s) {
  for (let y = y0, row = 0; y < y1; y += d * 0.78, row++) {
    for (let x = x0 + (row % 2) * d * 0.5; x < x1; x += d) {
      strokeP(g, MAIL.ring, 0.55 * s, () => g.ellipse(x, y, d * 0.42, d * 0.34, 0, 0, TAU));
      strokeP(g, MAIL.ringL, 0.3 * s, () => g.ellipse(x, y, d * 0.42, d * 0.34, 0, PI * 1.1, PI * 1.6));
    }
  }
}
// The Horned Helm: an iron cap with a raised ridge front to back, a riveted brow band with a nasal down the front, a mail curtain over the
// back of the neck, and two long horns swept back off the sides and hooked at their tips.
function hornedHelm(g, rx, ry, s) {
  // The mail curtain first, under the helm.
  const aven = () => {
    g.moveTo(-rx * 0.2, -ry * 0.1);
    g.lineTo(-rx * 0.5, ry * 0.1);
    g.quadraticCurveTo(-rx * 0.62, ry * 0.6, -rx * 0.36, ry * 1.12);
    g.lineTo(-rx * 0.6, ry * 1.32);
    g.quadraticCurveTo(-rx * 1.2, ry * 1.2, -rx * 1.26, ry * 0.4);
    g.quadraticCurveTo(-rx * 1.24, -ry * 0.2, -rx * 0.9, -ry * 0.3);
    g.closePath();
  };
  inked(g, MAIL.dark, aven, 1.4);
  clipTo(g, aven, () => {
    mailRings(g, -rx * 1.3, -ry * 0.3, -rx * 0.2, ry * 1.4, 2.6 * s, s);
    fillP(g, 'rgba(0,0,0,.42)', () => g.rect(-rx * 1.4, -ry * 0.4, rx * 1.4, ry * 2));
    fillP(g, 'rgba(0,0,0,.3)', () => g.ellipse(-rx * 1.1, ry * 0.6, rx * 0.3, ry * 0.8, 0, 0, TAU));
  });
  // The far horn, darker, a little higher and behind.
  const far = curvePts([[-rx * 0.1, -ry * 0.78], [-rx * 0.8, -ry * 1.0], [-rx * 1.36, -ry * 1.46], [-rx * 1.28, -ry * 1.98], [-rx * 0.8, -ry * 2.2]]);
  hornAlong(g, far.map(([x, y]) => [x + rx * 0.78, y - ry * 0.1]), 7 * s, 0.9 * s, HELM.hornD, s);
  // The dome.
  const dome = () => {
    g.moveTo(-rx * 1.08, -ry * 0.06);
    g.quadraticCurveTo(-rx * 1.16, -ry * 1.02, -rx * 0.1, -ry * 1.16);
    g.quadraticCurveTo(rx * 0.98, -ry * 1.06, rx * 1.1, -ry * 0.1);
    g.quadraticCurveTo(0, -ry * 0.26, -rx * 1.08, -ry * 0.06);
    g.closePath();
  };
  inked(g, HELM.iron, dome, 1.8);
  clipTo(g, dome, () => {
    fillP(g, 'rgba(0,0,0,.4)', () => g.ellipse(-rx * 1.0, -ry * 0.4, rx * 0.5, ry * 0.8, 0.2, 0, TAU));
    // Hammer marks and a hard light on the near front.
    fillP(g, HELM.ironL, () => g.ellipse(rx * 0.46, -ry * 0.74, rx * 0.2, ry * 0.12, -0.5, 0, TAU));
    for (const [x, y] of [[-0.4, -0.6], [0.1, -0.4], [-0.1, -0.9], [0.6, -0.4]]) fillP(g, 'rgba(0,0,0,.18)', () => g.ellipse(rx * x, ry * y, rx * 0.1, ry * 0.07, 0, 0, TAU));
  });
  // The ridge over the top.
  strokeP(g, INK, 2.8 * s, () => {
    g.moveTo(-rx * 0.96, -ry * 0.5);
    g.quadraticCurveTo(-rx * 0.6, -ry * 1.2, rx * 0.4, -ry * 1.12);
    g.quadraticCurveTo(rx * 0.9, -ry * 0.9, rx * 1.02, -ry * 0.3);
  });
  strokeP(g, HELM.ironD, 1.4 * s, () => {
    g.moveTo(-rx * 0.96, -ry * 0.5);
    g.quadraticCurveTo(-rx * 0.6, -ry * 1.2, rx * 0.4, -ry * 1.12);
    g.quadraticCurveTo(rx * 0.9, -ry * 0.9, rx * 1.02, -ry * 0.3);
  });
  strokeP(g, HELM.ironL, 0.5 * s, () => {
    g.moveTo(-rx * 0.5, -ry * 1.08);
    g.quadraticCurveTo(0, -ry * 1.18, rx * 0.5, -ry * 1.06);
  });
  // The brow band, riveted, and the nasal down the front.
  const band = () => {
    g.moveTo(-rx * 1.1, -ry * 0.24);
    g.quadraticCurveTo(0, -ry * 0.42, rx * 1.12, -ry * 0.3);
    g.lineTo(rx * 1.14, -ry * 0.02);
    g.quadraticCurveTo(0, -ry * 0.12, -rx * 1.1, ry * 0.06);
    g.closePath();
  };
  inked(g, HELM.band, band, 1.2);
  for (let k = 0; k < 6; k++) {
    const x = -0.9 + k * 0.38;
    inked(g, HELM.rivet, () => g.arc(rx * x, -ry * (0.17 - 0.03 * Math.sin(k)), 0.7 * s, 0, TAU), 0.4);
  }
  inked(g, HELM.iron, () => {
    g.moveTo(rx * 0.94, -ry * 0.16);
    g.lineTo(rx * 1.2, -ry * 0.18);
    g.lineTo(rx * 1.18, ry * 0.5);
    g.quadraticCurveTo(rx * 1.08, ry * 0.6, rx * 0.98, ry * 0.5);
    g.closePath();
  }, 1.1);
  strokeP(g, HELM.ironL, 0.5 * s, () => {
    g.moveTo(rx * 1.13, -ry * 0.1);
    g.lineTo(rx * 1.12, ry * 0.44);
  });
  // The brow guard: an iron plate angled down over the eyes into the nasal, so the helm scowls.
  const brow = () => {
    g.moveTo(-rx * 0.3, -ry * 0.02);
    g.lineTo(rx * 1.04, ry * 0.1);
    g.lineTo(rx * 1.02, ry * 0.26);
    g.quadraticCurveTo(rx * 0.6, ry * 0.16, -rx * 0.2, ry * 0.1);
    g.closePath();
  };
  inked(g, HELM.iron, brow, 1.1);
  strokeP(g, HELM.ironL, 0.5 * s, () => {
    g.moveTo(-rx * 0.2, ry * 0.0);
    g.lineTo(rx * 0.98, ry * 0.11);
  });
  // The near horn: out of a riveted iron socket at the temple, swept back, then up and forward to a point over his brow.
  const near = curvePts([[rx * 0.02, -ry * 0.6], [-rx * 0.74, -ry * 0.86], [-rx * 1.34, -ry * 1.34], [-rx * 1.3, -ry * 1.96], [-rx * 0.74, -ry * 2.26]]);
  hornAlong(g, near, 8.6 * s, 1 * s, HELM.horn, s);
  // Its dark tip.
  strokeP(g, HELM.hornT, 1.4 * s, () => poly(g, near.slice(-4)));
  inked(g, HELM.ironD, () => g.ellipse(rx * 0.04, -ry * 0.56, rx * 0.26, ry * 0.22, -0.5, 0, TAU), 1);
  inked(g, HELM.rivet, () => g.arc(rx * 0.04, -ry * 0.56, 0.8 * s, 0, TAU), 0.4);
}
// The Mail Veil: iron rings from just under the eyes to the chest, edged in leather.
function mailVeil(g, rx, ry, s) {
  const veil = () => {
    g.moveTo(-rx * 0.56, ry * 0.5);
    g.quadraticCurveTo(rx * 0.4, ry * 0.66, rx * 1.12, ry * 0.5);
    g.quadraticCurveTo(rx * 1.24, ry * 0.96, rx * 1.04, ry * 1.32);
    g.quadraticCurveTo(rx * 0.3, ry * 1.48, -rx * 0.46, ry * 1.26);
    g.closePath();
  };
  inked(g, MAIL.dark, veil, 1.4);
  clipTo(g, veil, () => {
    mailRings(g, -rx * 0.7, ry * 0.46, rx * 1.3, ry * 1.6, 2.4 * s, s);
    fillP(g, 'rgba(0,0,0,.4)', () => g.ellipse(-rx * 0.5, ry * 1.0, rx * 0.4, ry * 0.6, 0, 0, TAU));
  });
  // The leather edge along its top.
  strokeP(g, INK, 1.8 * s, () => {
    g.moveTo(-rx * 0.54, ry * 0.51);
    g.quadraticCurveTo(rx * 0.4, ry * 0.66, rx * 1.1, ry * 0.51);
  });
  strokeP(g, MAIL.edge, 1 * s, () => {
    g.moveTo(-rx * 0.54, ry * 0.51);
    g.quadraticCurveTo(rx * 0.4, ry * 0.66, rx * 1.1, ry * 0.51);
  });
  // Ragged ring ends along the hem.
  strokeP(g, MAIL.ringL, 0.5 * s, () => {
    g.moveTo(rx * 1.0, ry * 1.32);
    g.quadraticCurveTo(rx * 0.3, ry * 1.46, -rx * 0.4, ry * 1.28);
  });
}
// The Wolf Pelt: a dark wool tunic, a studded belt, and a grey wolf's skin over the shoulders, its head on the near shoulder, jaws open.
function peltUnder(g, P) {
  const B = O.bot;
  // A mail shirt's skirt below the belt to the middle of the thigh, split at the front, a ragged hem.
  const skirt = () => {
    g.moveTo(-B - 1.4, -3);
    g.lineTo(B + 1, -3);
    g.lineTo(B + 2.6, 7.4);
    g.lineTo(B * 0.3, 7.8);
    g.lineTo(B * 0.14, 3.6);
    g.lineTo(-B * 0.1, 8);
    g.lineTo(-B - 2.8, 7.4);
    g.closePath();
  };
  inked(g, MAIL.dark, skirt, 1.3);
  clipTo(g, skirt, () => {
    mailRings(g, -B - 3, -3, B + 3, 9, 1.9, 1);
    fillP(g, 'rgba(0,0,0,.35)', () => g.rect(-B - 3, -3, 4.4, 12));
  });
  strokeP(g, MAIL.ringL, 0.6, () => {
    g.moveTo(B * 0.3, 7.7);
    g.lineTo(B + 2.5, 7.3);
  });
  void P;
}
function peltIn(g, P) {
  const T = O.torso;
  fillP(g, 'rgba(0,0,0,.25)', () => g.rect(-O.bot - 1, -T, O.bot * 0.9, T + 1));
  // The tunic's neck opening and a cross-stitched seam.
  strokeP(g, 'rgba(0,0,0,.5)', 0.7, () => {
    g.moveTo(O.top * 0.8, -T);
    g.lineTo(O.bot * 0.6, 0);
  });
  void P;
}
function peltFront(g, P) {
  // A wide leather belt studded in iron, a plain iron buckle.
  inked(g, WOOL.belt, () => g.roundRect(-O.bot - 0.8, -3.6, O.bot * 2 + 1.6, 3, 0.5), 1.1);
  for (let k = 0; k < 7; k++) fillP(g, WOOL.stud, () => g.arc(-O.bot + 0.2 + k * 2, -2.1, 0.45, 0, TAU));
  inked(g, MAIL.ring, () => g.roundRect(O.bot * 0.42, -4, 2.8, 3.8, 0.5), 0.7);
  fillP(g, WOOL.belt, () => g.rect(O.bot * 0.42 + 0.7, -3.2, 1.4, 2.2));
  void P;
}
// Fur: a jagged edge of strands along a path of points, each strand a short stroke out of the line.
function furEdge(g, pts, len, col, s, seed = 0) {
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    const a = PI / 2 + Math.sin(i * 2.3 + seed) * 0.5;
    const l = len * (0.6 + 0.4 * Math.abs(Math.sin(i * 1.7 + seed)));
    strokeP(g, col, 1.1 * s, () => {
      g.moveTo(x, y - 1);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    });
  }
}
function peltTop(g, P) {
  const T = O.torso;
  // The pelt over the shoulders: a heavy rounded mass, ragged along its lower edge.
  const hem = [];
  for (let k = 0; k <= 10; k++) hem.push([-O.top - 4.6 + k * 1.16, -T + 6.2 + Math.sin(k * 1.9) * 1.1 - (k > 7 ? (k - 7) * 1.2 : 0)]);
  const mass = () => {
    g.moveTo(-O.top - 4.6, -T + 6);
    g.quadraticCurveTo(-O.top - 5.6, -T - 3.4, -O.top * 0.4, -T - 4.2);
    g.quadraticCurveTo(O.top + 3, -T - 3.6, O.top + 3.4, -T + 1.6);
    for (let k = hem.length - 1; k >= 0; k--) g.lineTo(hem[k][0], hem[k][1]);
    g.closePath();
  };
  inked(g, PELT.fur, mass, 1.4);
  clipTo(g, mass, () => {
    fillP(g, PELT.furD, () => g.ellipse(-O.top - 2.6, -T + 2, 3.8, 5.6, 0, 0, TAU));
    // Strands of fur, light tips over dark roots.
    for (let k = 0; k < 16; k++) {
      const x = -O.top - 4 + (k % 8) * 1.5 + (k > 7 ? 0.7 : 0);
      const y = -T - 2.4 + (k > 7 ? 3.6 : 0);
      strokeP(g, k % 3 ? PELT.tip : PELT.furD, 0.6, () => {
        g.moveTo(x, y);
        g.quadraticCurveTo(x - 0.6, y + 1.4, x - 0.2, y + 2.8);
      });
    }
  });
  furEdge(g, hem, 2.2, PELT.furD, 1, 0.4);
  furEdge(g, hem.map(([x, y]) => [x + 0.5, y - 0.4]), 1.6, PELT.tip, 0.8, 1.3);
  strokeP(g, RIM, 0.6, () => {
    g.moveTo(-O.top - 5, -T - 1);
    g.quadraticCurveTo(-O.top * 0.4, -T - 4.6, O.top + 2.6, -T - 3);
  });
}
// A wolf's head (the pelt's own), snout toward +x, jaws open: at x, y, scale k, angle a; full set: a gold glint in its eye.
function wolfHead(g, x, y, k, a, full) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(k, k);
  const head = () => {
    g.moveTo(-4.4, -1.6);
    g.quadraticCurveTo(-2.8, -4.4, 0.4, -3.8);
    g.lineTo(5.6, -2.4);
    g.quadraticCurveTo(6.6, -1.8, 6.2, -0.8);
    g.lineTo(1.6, 0.2);
    g.quadraticCurveTo(-1.6, 2.6, -4.4, 1.6);
    g.closePath();
  };
  // The ear, laid back.
  inked(g, PELT.furD, () => {
    g.moveTo(-3.2, -3);
    g.lineTo(-5.4, -5.6);
    g.lineTo(-1.4, -3.8);
    g.closePath();
  }, 0.8);
  inked(g, PELT.fur, head, 1.2);
  clipTo(g, head, () => {
    fillP(g, PELT.tip, () => g.ellipse(1.4, -3.4, 3.6, 0.9, 0.18, 0, TAU));
    fillP(g, PELT.furD, () => g.ellipse(-1.6, 0.6, 3, 1.6, 0, 0, TAU));
  });
  // The lower jaw, hung open, and the fangs.
  inked(g, PELT.furD, () => {
    g.moveTo(1.4, 0.4);
    g.lineTo(5.4, 0.2);
    g.quadraticCurveTo(5.2, 1.6, 4, 1.8);
    g.lineTo(0.6, 1.8);
    g.closePath();
  }, 0.9);
  fillP(g, '#3a1414', () => g.rect(1.6, 0.1, 3.6, 0.6));
  for (const [x, y, d] of [[5.2, -0.8, 1], [3.6, -0.6, 1], [4.8, 0.7, -1]]) fillP(g, PELT.fang, () => {
    g.moveTo(x - 0.4, y);
    g.lineTo(x + 0.4, y);
    g.lineTo(x, y + d * 1.4);
    g.closePath();
  });
  fillP(g, PELT.nose, () => g.ellipse(6, -1.8, 0.8, 0.6, 0, 0, TAU));
  // The empty eye, and with the whole set a glint of gold in it.
  fillP(g, PELT.eye, () => g.ellipse(1.2, -2.4, 0.9, 0.5, 0.2, 0, TAU));
  if (full) fillP(g, PELT.glint, () => g.arc(1.4, -2.5, 0.38, 0, TAU));
  g.restore();
}
function peltSleeve(g, S, Ar, near) {
  const c = near ? WOOL.near : WOOL.far;
  for (const [col, lw] of [[INK, 6.4], [c, 4.8]]) strokeP(g, col, lw, () => {
    g.moveTo(S[0], S[1]);
    g.lineTo(Ar.j[0], Ar.j[1]);
    g.lineTo(Ar.e[0], Ar.e[1]);
  });
  // Studded leather bracers on the forearm.
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, near ? WOOL.bracer : '#251a13', () => g.roundRect(l * 0.18, -3, l * 0.6, 6, 0.8), 0.8);
    if (near) for (let k = 0; k < 3; k++) for (const y of [-1.4, 1.4]) fillP(g, WOOL.stud, () => g.arc(l * (0.26 + k * 0.2), y, 0.45, 0, TAU));
    strokeP(g, '#20160f', 0.6, () => {
      g.moveTo(l * 0.3, -3);
      g.lineTo(l * 0.3, 3);
      g.moveTo(l * 0.66, -3);
      g.lineTo(l * 0.66, 3);
    });
  });
}
// The pelt's long back, from the shoulders to the knees, swinging; a ragged fur hem.
function peltLive(g, P, r) {
  const T = O.torso;
  const top = [hipPt(P, r, -O.top - 6, -T + 2), hipPt(P, r, -O.top - 3.2, -T - 1.2), hipPt(P, r, -O.top * 0.4, -T - 2.6), hipPt(P, r, O.top * 0.6, -T - 2.4)];
  hungMany(g, 'pelt', top, 300, (h, ks, a, st, u) => {
    const lens = [21, 23, 22.6, 19].map((v) => v * u);
    const amp = 0.05 + 0.15 * st.sp;
    const flare = 0.22 + 0.28 * st.sp;
    const cols = clothCols(ks, lens, (j) => a + (1 - j * 0.33) * flare, 6, st.ph, amp);
    drawCloth(h, cols, PELT.fur, { u, ridge: 'rgba(200,192,176,.22)', rim: 'rgba(214,206,190,.5)' });
    // The hem: fur strands off each column end and between.
    const hem = [];
    for (let j = 0; j < cols.length - 1; j++) {
      const e = cols[j][cols[j].length - 1];
      const f = cols[j + 1][cols[j + 1].length - 1];
      for (let k = 0; k < 3; k++) hem.push(mid(e, f, k / 3));
    }
    hem.push(cols[cols.length - 1][cols[0].length - 1]);
    furEdge(h, hem, 2.6 * u, PELT.furD, u, 0.2);
    furEdge(h, hem.map(([x, y]) => [x + 0.4 * u, y - 0.6 * u]), 1.8 * u, PELT.tip, 0.8 * u, 2.1);
    // A paw hanging off the back corner.
    const p = cols[0][cols[0].length - 2];
    const q = [p[0] + Math.cos(a + 0.2) * 5 * u, p[1] + Math.sin(a + 0.2) * 5 * u];
    for (const [col, lw] of [[INK, 3 * u], [PELT.furD, 1.8 * u]]) strokeP(h, col, lw, () => {
      h.moveTo(p[0], p[1]);
      h.lineTo(q[0], q[1]);
    });
    for (let k = -1; k <= 1; k++) fillP(h, PELT.fang, () => h.arc(q[0] + k * 0.6 * u, q[1] + 0.9 * u, 0.3 * u, 0, TAU));
    // The ruff where it gathers behind the neck, and the wolf's head on top of it looking back the way he came.
    const t0 = cols[0][1];
    inked(h, PELT.fur, () => h.ellipse(t0[0] - 0.6 * u, t0[1] + 1.4 * u, 4.6 * u, 4 * u, 0, 0, TAU), 1.2 * u);
    furEdge(h, [-3.6, -2.4, -1.2, 0, 1.2].map((dx, i) => [t0[0] + dx * u, t0[1] + (4.6 + (i % 2) * 0.6) * u]), 1.8 * u, PELT.tip, 0.8 * u, 0.9);
    h.save();
    h.translate(t0[0] + 0.6 * u, t0[1] - 0.6 * u);
    h.scale(-1, 1);
    wolfHead(h, 0, 0, 1.25 * u, -0.38 + Math.sin(st.ph) * 0.04 * st.sp, fullSet() === 'berserker');
    h.restore();
  }, 52, 6.5);
}
// The Bound Wraps: wool trousers, leather straps crossed from knee to ankle, boots with a fur cuff.
function boundLeg(g, hip, L, ang, near) {
  const c = near ? WRAPS.leg : WRAPS.far;
  for (const [col, lw] of [[INK, 7.2], [c, 5.4]]) strokeP(g, col, lw, () => {
    g.moveTo(hip[0], hip[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(L.e[0], L.e[1]);
  }, 'butt');
  fillP(g, c, () => g.arc(L.j[0], L.j[1], 2.7, 0, TAU));
  along(g, L.j, L.e, (l) => {
    const st = near ? WRAPS.strap : WRAPS.strapD;
    for (let k = 0; k < 4; k++) {
      const x = l * (0.08 + k * 0.2);
      strokeP(g, INK, 1.6, () => {
        g.moveTo(x, -2.7);
        g.lineTo(x + l * 0.16, 2.7);
        g.moveTo(x + l * 0.16, -2.7);
        g.lineTo(x, 2.7);
      });
      strokeP(g, st, 0.8, () => {
        g.moveTo(x, -2.7);
        g.lineTo(x + l * 0.16, 2.7);
        g.moveTo(x + l * 0.16, -2.7);
        g.lineTo(x, 2.7);
      });
    }
  });
  furBoot(g, L.e, ang, near);
}
function furBoot(g, a, ang, near) {
  const [Lb, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  inked(g, near ? WRAPS.boot : '#1a130e', () => {
    g.moveTo(-Lb * 0.34, -h * 0.7);
    g.lineTo(Lb * 0.2, -h * 0.7);
    g.quadraticCurveTo(Lb * 0.3, -h * 0.1, Lb * 0.66, -h * 0.02);
    g.quadraticCurveTo(Lb * 0.9, h * 0.08, Lb * 0.86, h * 0.44);
    g.lineTo(-Lb * 0.36, h * 0.44);
    g.closePath();
  }, 1.4);
  // The fur cuff round the top.
  inked(g, near ? WRAPS.fur : '#3e3b36', () => g.ellipse(-Lb * 0.06, -h * 0.72, Lb * 0.36, h * 0.3, 0, 0, TAU), 1);
  if (near) furEdge(g, [[-Lb * 0.34, -h * 0.6], [-Lb * 0.16, -h * 0.56], [Lb * 0.04, -h * 0.58], [Lb * 0.22, -h * 0.6]], 1.2, WRAPS.furT, 0.8, 0.7);
  g.restore();
}
// The Bearded Axe: a long Dane axe across his back, its haft wrapped in leather, a hooked iron head with a long beard over his far shoulder,
// a bone charm on a thong under it. With the whole set the edge is lit like it has just been ground.
function axeBack(g, P, r) {
  const T = O.torso;
  const full = fullSet() === 'berserker';
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // Carried head down: the grip up behind the near shoulder, the head low behind the far thigh, its edge facing back.
  g.translate(1.6, -T - 1.6);
  g.rotate(1.98);
  const Lh = T * 1.92;
  strokeP(g, INK, 3.2, () => {
    g.moveTo(-4, 0);
    g.lineTo(Lh, 0);
  });
  strokeP(g, SHIELD.haft, 1.8, () => {
    g.moveTo(-4, 0);
    g.lineTo(Lh, 0);
  });
  // The leather grip wrapping and the iron butt cap.
  for (let k = 0; k < 5; k++) strokeP(g, '#20160f', 0.6, () => {
    g.moveTo(1 + k * 1.3, -1);
    g.lineTo(1.8 + k * 1.3, 1);
  });
  inked(g, HELM.ironD, () => g.rect(-5, -1.4, 2.2, 2.8), 0.7);
  // The head: socket round the haft, a long bearded blade hooking down toward his back.
  g.translate(Lh - 3, 0);
  inked(g, HELM.ironD, () => g.rect(-1.8, -1.8, 3.6, 3.6), 0.9);
  const blade = () => {
    g.moveTo(-1.4, 1.6);
    g.lineTo(1.4, 1.6);
    g.lineTo(2, 4);
    g.quadraticCurveTo(4.2, 6.4, 5.2, 10.6);
    g.quadraticCurveTo(0.6, 11.4, -6.4, 9.8);
    g.quadraticCurveTo(-3.6, 7.6, -3.2, 5.2);
    g.quadraticCurveTo(-2, 3.4, -1.4, 1.6);
    g.closePath();
  };
  inked(g, SHIELD.axe, blade, 1.3);
  clipTo(g, blade, () => {
    fillP(g, 'rgba(0,0,0,.3)', () => g.rect(-7, 1, 4, 11));
    // Pattern-welding down the blade.
    strokeP(g, 'rgba(0,0,0,.25)', 0.4, () => {
      for (let k = 0; k < 4; k++) {
        g.moveTo(-1 + k * 0.4, 3 + k * 0.4);
        g.quadraticCurveTo(0 + k, 6, -2 + k * 1.6, 9.6);
      }
    });
  });
  strokeP(g, full ? 'rgba(255,248,230,.95)' : SHIELD.axeL, full ? 1.1 : 0.8, () => {
    g.moveTo(5, 10.4);
    g.quadraticCurveTo(0.6, 11.2, -6, 9.8);
  });
  g.restore();
  // The strap across the chest.
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  strokeP(g, INK, 2.2, () => {
    g.moveTo(-O.bot - 1.4, -T * 0.2);
    g.lineTo(O.top + 0.4, -T - 0.4);
  });
  strokeP(g, WOOL.belt, 1.1, () => {
    g.moveTo(-O.bot - 1.4, -T * 0.2);
    g.lineTo(O.top + 0.4, -T - 0.4);
  });
  g.restore();
}

// ==================================================================================================================================
// THE RAIDER. The one you see on the ridge at noon and never on the road: a sun-bleached head wrap with brass goggles pushed up on it, a
// blue-black veil painted with a bone-white grin, a sand robe with a rust sash and a brass bandolier, a long frayed cloak behind, and a
// lance across his back flying a black pennant with a gold sun. Sand, rust, blue-black and brass. References: the Tuareg tagelmust (the
// indigo veil and wrap), Bedouin and desert-caravan dress, 1920s desert-war goggles; the painted grin is his own.
// ==================================================================================================================================
const WRAP = { sand: '#bda782', sandD: '#8f7a58', sandL: 'rgba(255,246,222,.5)', fold: 'rgba(80,60,36,.45)', brass: '#cfa448', brassD: '#7c5d24', lens: '#2a3438', lensL: 'rgba(200,232,240,.7)', strap: '#3a2a1e' };
const GRIN = { cloth: '#1d2430', clothL: 'rgba(170,190,220,.28)', fold: 'rgba(0,0,0,.45)', bone: '#e6dcc4', boneD: '#9d927a' };
const ROBE = { near: '#b29c76', far: '#86734f', fold: 'rgba(80,58,34,.42)', light: 'rgba(255,246,224,.35)', sash: '#8e3b22', sashD: '#5e2414', brass: '#cfa448', strap: '#4a3424', cloak: '#7d6b4c', cloakD: '#5e5038', fray: '#a8946e', band: '#8e3b22' };
const DUNE = { leg: '#6e5f48', far: '#524634', wrap: '#bda782', wrapD: '#8f7a58', boot: '#7a3a22', bootD: '#4e2414', bootL: 'rgba(255,220,190,.25)' };
const LANCE = { haft: '#3e3024', iron: '#70737b', ironL: 'rgba(240,244,250,.65)', flag: '#141418', flagL: 'rgba(200,200,215,.22)', sun: '#d4a548' };

// The Sun Wrap: long bands of bleached cloth wound round the head and over the crown, the loose end down the back (tailStyle), brass
// goggles pushed up on the front of it: never over his eyes.
function sunWrap(g, rx, ry, s) {
  const wrap = () => {
    g.moveTo(-rx * 1.12, ry * 0.2);
    g.quadraticCurveTo(-rx * 1.26, -ry * 0.9, -rx * 0.2, -ry * 1.16);
    g.quadraticCurveTo(rx * 0.86, -ry * 1.12, rx * 1.12, -ry * 0.16);
    g.quadraticCurveTo(rx * 0.4, -ry * 0.02, -rx * 0.46, ry * 0.08);
    g.quadraticCurveTo(-rx * 0.62, ry * 0.5, -rx * 0.5, ry * 1.0);
    g.lineTo(-rx * 0.86, ry * 1.12);
    g.quadraticCurveTo(-rx * 1.16, ry * 0.7, -rx * 1.12, ry * 0.2);
    g.closePath();
  };
  inked(g, WRAP.sand, wrap, 1.7);
  clipTo(g, wrap, () => {
    fillP(g, 'rgba(60,44,26,.3)', () => g.ellipse(-rx * 1.0, ry * 0.1, rx * 0.4, ry * 0.9, 0.2, 0, TAU));
    // The wound bands: diagonal folds crossing the crown, each lit along its top edge.
    for (let k = 0; k < 6; k++) {
      const y = -ry * 1.1 + k * ry * 0.22;
      strokeP(g, WRAP.fold, 1.1 * s, () => {
        g.moveTo(-rx * 1.3, y + ry * 0.36);
        g.quadraticCurveTo(0, y - ry * 0.12, rx * 1.3, y + ry * 0.26 - k * ry * 0.04);
      });
      strokeP(g, WRAP.sandL, 0.5 * s, () => {
        g.moveTo(-rx * 1.1, y + ry * 0.26);
        g.quadraticCurveTo(0, y - ry * 0.2, rx * 1.1, y + ry * 0.16 - k * ry * 0.04);
      });
    }
    // Dust on the lower bands.
    fillP(g, 'rgba(120,96,60,.25)', () => g.rect(-rx * 1.3, -ry * 0.3, rx * 2.6, ry * 0.3));
  });
  // The front edge, a rolled brim of cloth over the brow.
  strokeP(g, INK, 3 * s, () => {
    g.moveTo(-rx * 0.5, ry * 0.06);
    g.quadraticCurveTo(rx * 0.4, -ry * 0.04, rx * 1.12, -ry * 0.18);
  });
  strokeP(g, WRAP.sandD, 1.6 * s, () => {
    g.moveTo(-rx * 0.5, ry * 0.06);
    g.quadraticCurveTo(rx * 0.4, -ry * 0.04, rx * 1.12, -ry * 0.18);
  });
  // The goggles, pushed up: a strap round the wrap and two brass cups, the near one forward.
  strokeP(g, INK, 2.2 * s, () => {
    g.moveTo(-rx * 1.1, -ry * 0.3);
    g.quadraticCurveTo(-rx * 0.2, -ry * 0.62, rx * 0.5, -ry * 0.62);
  });
  strokeP(g, WRAP.strap, 1.2 * s, () => {
    g.moveTo(-rx * 1.1, -ry * 0.3);
    g.quadraticCurveTo(-rx * 0.2, -ry * 0.62, rx * 0.5, -ry * 0.62);
  });
  for (const [x, y, k] of [[0.96, -0.56, 0.82], [0.46, -0.66, 1]]) {
    g.save();
    g.translate(rx * x, ry * y);
    g.rotate(-0.25);
    inked(g, WRAP.brass, () => g.ellipse(0, 0, 2.8 * s * k, 2.4 * s * k, 0, 0, TAU), 1);
    inked(g, WRAP.lens, () => g.ellipse(0.2 * s, 0, 1.8 * s * k, 1.5 * s * k, 0, 0, TAU), 0.6);
    fillP(g, WRAP.lensL, () => g.ellipse(-0.4 * s, -0.5 * s, 0.7 * s * k, 0.4 * s * k, -0.5, 0, TAU));
    strokeP(g, 'rgba(255,240,200,.6)', 0.4 * s, () => g.ellipse(0, 0, 2.8 * s * k, 2.4 * s * k, 0, PI * 1.1, PI * 1.6));
    g.restore();
  }
  strokeP(g, WRAP.brassD, 0.9 * s, () => {
    g.moveTo(rx * 0.68, -ry * 0.64);
    g.lineTo(rx * 0.76, -ry * 0.6);
  });
}
// The Grin Veil: blue-black cloth from just under the eyes to a point on his chest, a grin of long bone-white teeth painted across it.
// Dec 15 (wg003: the mask was badly drawn and set, the teeth came out past it): a cloth veil fitted to the face like a scarf, from under
// the eyes to the chin and tucked into the collar, a short point under the chin. On it a painted grin: a dark mouth slit, the teeth inside
// it and clipped to it, so nothing leaves the cloth.
function grinVeil(g, rx, ry, s) {
  const edge = () => {
    g.moveTo(-rx * 1.0, ry * 0.5);
    g.quadraticCurveTo(rx * 0.1, ry * 0.82, rx * 1.02, ry * 0.66);
  };
  const veil = () => {
    edge();
    g.quadraticCurveTo(rx * 1.04, ry * 0.94, rx * 0.84, ry * 1.12);
    g.quadraticCurveTo(rx * 0.62, ry * 1.28, rx * 0.4, ry * 1.4);
    g.quadraticCurveTo(rx * 0.2, ry * 1.18, -rx * 0.1, ry * 1.06);
    g.quadraticCurveTo(-rx * 0.8, ry * 1.0, -rx * 1.0, ry * 0.5);
    g.closePath();
  };
  inked(g, GRIN.cloth, veil, 1.4);
  clipTo(g, veil, () => {
    fillP(g, 'rgba(0,0,0,.42)', () => g.ellipse(-rx * 0.7, ry * 0.9, rx * 0.5, ry * 0.4, 0, 0, TAU));
    strokeP(g, GRIN.fold, 0.8 * s, () => {
      g.moveTo(rx * 0.24, ry * 1.02);
      g.quadraticCurveTo(rx * 0.32, ry * 1.2, rx * 0.4, ry * 1.36);
    });
    strokeP(g, GRIN.clothL, 0.7 * s, () => {
      g.moveTo(rx * 0.86, ry * 0.74);
      g.quadraticCurveTo(rx * 0.94, ry * 0.92, rx * 0.78, ry * 1.08);
    });
  });
  // The hem along the top, a lighter line under the eyes.
  strokeP(g, GRIN.clothL, 0.6 * s, () => {
    g.moveTo(-rx * 0.5, ry * 0.68);
    g.quadraticCurveTo(rx * 0.1, ry * 0.84, rx * 0.96, ry * 0.7);
  });
  // The painted mouth: a slit wider at the near corner, inside the veil with a margin all round.
  const mouth = () => {
    g.moveTo(rx * 0.0, ry * 0.88);
    g.quadraticCurveTo(rx * 0.44, ry * 0.92, rx * 0.88, ry * 0.8);
    g.quadraticCurveTo(rx * 0.86, ry * 0.98, rx * 0.74, ry * 1.06);
    g.quadraticCurveTo(rx * 0.36, ry * 1.12, rx * 0.04, ry * 1.0);
    g.closePath();
  };
  fillP(g, '#0d1016', mouth);
  clipTo(g, mouth, () => {
    // Narrow teeth top and bottom, meeting in the middle, every third one aged.
    const T = 8;
    for (let i = 0; i < T; i++) {
      const k = i / (T - 1);
      const x = lerp(rx * 0.08, rx * 0.8, k);
      const top = ry * (0.88 - k * 0.04 - Math.sin(k * PI) * 0.02);
      const bot = ry * (1.0 + Math.sin(k * PI) * 0.06 - k * 0.04);
      const half = (bot - top) * 0.55;
      const w = rx * 0.045;
      for (const [y, d] of [[top - ry * 0.02, 1], [bot + ry * 0.02, -1]]) fillP(g, i % 3 === 2 ? GRIN.boneD : GRIN.bone, () => {
        g.moveTo(x - w, y);
        g.lineTo(x + w, y);
        g.lineTo(x, y + d * half);
        g.closePath();
      });
    }
  });
  strokeP(g, 'rgba(230,220,196,.5)', 0.45 * s, mouth);
}
// The Sand Robe: a long bleached robe, a rust sash wound at the waist, a brass bandolier across the chest, robe skirts over the thighs.
function robeUnder(g, P) {
  const B = O.bot;
  const skirt = () => {
    g.moveTo(-B - 1.4, -3);
    g.lineTo(B + 1, -3);
    g.lineTo(B + 3, 9.2);
    g.quadraticCurveTo(B * 0.6, 10, B * 0.26, 9.4);
    g.lineTo(B * 0.1, 4);
    g.lineTo(-B * 0.12, 9.6);
    g.quadraticCurveTo(-B - 1, 10.2, -B - 3, 9.2);
    g.closePath();
  };
  inked(g, ROBE.near, skirt, 1.3);
  clipTo(g, skirt, () => {
    strokeP(g, ROBE.fold, 0.8, () => {
      g.moveTo(-B * 0.5, -2);
      g.lineTo(-B * 0.9, 9.4);
      g.moveTo(B * 0.6, -2);
      g.lineTo(B * 1.1, 9);
    });
    fillP(g, 'rgba(60,40,20,.3)', () => g.rect(-B - 4, -3, 4.4, 14));
    // Dust darkening the hem.
    fillP(g, 'rgba(110,84,50,.35)', () => g.rect(-B - 4, 7.4, B * 2 + 8, 3));
  });
  // A frayed hem.
  strokeP(g, ROBE.fray, 0.5, () => {
    for (let x = B * 0.4; x < B + 3; x += 1.1) {
      g.moveTo(x, 9.4);
      g.lineTo(x + 0.2, 10.6);
    }
  });
  void P;
}
function robeIn(g, P) {
  const T = O.torso;
  fillP(g, 'rgba(60,40,20,.28)', () => g.rect(-O.bot - 1, -T, O.bot * 0.9, T + 1));
  strokeP(g, ROBE.fold, 0.7, () => {
    g.moveTo(O.top * 0.9, -T);
    g.quadraticCurveTo(O.top * 0.4, -T * 0.5, O.bot * 0.5, 0);
  });
  strokeP(g, ROBE.light, 0.8, () => {
    g.moveTo(O.top * 0.5, -T * 0.9);
    g.quadraticCurveTo(O.top * 0.9, -T * 0.5, O.top * 0.7, -T * 0.2);
  });
  void P;
}
function robeFront(g, P) {
  const T = O.torso;
  const full = fullSet() === 'raider';
  // The bandolier from the near shoulder to the far hip, a row of brass rounds.
  const a = [O.top + 0.6, -T + 0.4];
  const b = [-O.bot - 0.6, -2.4];
  corded(g, ROBE.strap, 2.4, () => {
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
  });
  along(g, a, b, (l) => {
    for (let k = 0; k < 6; k++) {
      const x = l * (0.12 + k * 0.14);
      inked(g, ROBE.brass, () => g.roundRect(x - 0.5, -1.6, 1, 2.2, 0.4), 0.35);
      fillP(g, '#7c5d24', () => g.rect(x - 0.5, 0.2, 1, 0.5));
    }
  });
  // The sash: rust cloth wound twice, its knot and hanging end at the near hip.
  inked(g, ROBE.sash, () => g.roundRect(-O.bot - 0.8, -4, O.bot * 2 + 1.6, 3.6, 0.6), 1.1);
  strokeP(g, ROBE.sashD, 0.7, () => {
    g.moveTo(-O.bot, -2.2);
    g.lineTo(O.bot, -2);
  });
  inked(g, ROBE.sash, () => {
    g.moveTo(O.bot * 0.5, -2);
    g.lineTo(O.bot * 0.9, -1.6);
    g.lineTo(O.bot * 1.0, 4.4);
    g.lineTo(O.bot * 0.66, 3.6);
    g.lineTo(O.bot * 0.4, 4.6);
    g.closePath();
  }, 0.9);
  // With the whole set, a curved dagger thrust through the sash, its hilt up.
  if (full) {
    g.save();
    g.translate(-O.bot * 0.1, -2.4);
    g.rotate(-0.5);
    inked(g, '#2a1e16', () => g.roundRect(-0.7, -4.6, 1.4, 4, 0.5), 0.6);
    inked(g, ROBE.brass, () => g.roundRect(-1.4, -0.8, 2.8, 1, 0.4), 0.5);
    inked(g, ROBE.brass, () => {
      g.moveTo(-0.8, 0.2);
      g.quadraticCurveTo(-1, 3, 1.6, 5.6);
      g.quadraticCurveTo(0.8, 2.6, 0.8, 0.2);
      g.closePath();
    }, 0.6);
    g.restore();
  }
}
function robeSleeve(g, S, Ar, near) {
  const c = near ? ROBE.near : ROBE.far;
  const w = mid(Ar.j, Ar.e, 0.4);
  for (const [col, lw] of [[INK, 7], [c, 5.4]]) strokeP(g, col, lw, () => {
    g.moveTo(S[0], S[1]);
    g.lineTo(Ar.j[0], Ar.j[1]);
    g.lineTo(w[0], w[1]);
  });
  if (near) strokeP(g, ROBE.light, 0.8, () => {
    g.moveTo(S[0] + 0.6, S[1] - 1.6);
    g.lineTo(Ar.j[0] + 0.6, Ar.j[1] - 1.8);
  });
  // The forearm bound in cloth strips to the wrist.
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, near ? WRAP.sand : WRAP.sandD, () => g.roundRect(l * 0.3, -2.4, l * 0.6, 4.8, 0.6), 0.8);
    strokeP(g, WRAP.fold, 0.6, () => {
      for (let k = 0; k < 4; k++) {
        g.moveTo(l * (0.36 + k * 0.13), -2.4);
        g.lineTo(l * (0.32 + k * 0.13), 2.4);
      }
    });
  });
}
// The long cloak behind: earth-brown with a rust band near the hem, shredded at the bottom, streaming out behind at a run.
function cloakLive(g, P, r) {
  const T = O.torso;
  const top = [hipPt(P, r, -O.top - 3.6, -T + 0.6), hipPt(P, r, -O.top - 1.6, -T - 1.6), hipPt(P, r, 0, -T - 2.2), hipPt(P, r, O.top * 0.8, -T - 1.8)];
  hungMany(g, 'cloak', top, 200, (h, ks, a, st, u) => {
    const lens = [24, 25.4, 24.6, 22].map((v) => v * u);
    const amp = 0.08 + 0.22 * st.sp;
    const flare = 0.2 + 0.4 * st.sp;
    // The hem stops at the boot tops and its strips at the ankle (Dec 15, wg003: the cape dragged along the floor).
    const lim = -(O.ankleH + 3.2) * u;
    const cols = toAnkle(clothCols(ks, lens, (j) => a + (1 - j * 0.3) * flare, 7, st.ph, amp), lim);
    drawCloth(h, cols, ROBE.cloak, { u, lining: ROBE.band, liningW: 2.4 * u, ridge: 'rgba(255,236,200,.18)', rim: 'rgba(240,220,180,.5)' });
    // The shredded hem: strips of cloth off the bottom, each its own length, fluttering.
    for (let j = 0; j < cols.length - 1; j++) {
      const e = cols[j][cols[j].length - 1];
      const f = cols[j + 1][cols[j + 1].length - 1];
      for (let k = 0; k < 3; k++) {
        const p = mid(e, f, (k + 0.5) / 3);
        const L = toAnkle([chainPts(p, a + (1 - j * 0.3) * flare, 2, (1.2 + ((j * 3 + k) % 4) * 0.5) * u, st.ph + j + k, 0.3 + 0.3 * st.sp)], -O.ankleH * u)[0];
        inked(h, ROBE.fray, () => poly(h, ribbonPts(L, 1.4 * u, 0.5 * u)), 0.6 * u);
      }
    }
  }, 50, 6);
}
// The Dune Wraps: loose trousers bound in sand cloth from the shin down, soft rust boots with a turned toe.
function duneLeg(g, hip, L, ang, near) {
  const c = near ? DUNE.leg : DUNE.far;
  for (const [col, lw] of [[INK, 7.8], [c, 6]]) strokeP(g, col, lw, () => {
    g.moveTo(hip[0], hip[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(L.e[0], L.e[1]);
  }, 'butt');
  fillP(g, c, () => g.arc(L.j[0], L.j[1], 3, 0, TAU));
  // Bagging at the knee.
  if (near) strokeP(g, 'rgba(0,0,0,.35)', 0.7, () => {
    const p = mid(hip, L.j, 0.6);
    g.moveTo(p[0] - 1.6, p[1]);
    g.quadraticCurveTo(L.j[0], L.j[1] + 1.4, L.j[0] + 1.6, L.j[1] + 2);
  });
  along(g, L.j, L.e, (l) => {
    inked(g, near ? DUNE.wrap : DUNE.wrapD, () => g.roundRect(l * 0.3, -2.9, l * 0.66, 5.8, 0.6), 0.8);
    strokeP(g, WRAP.fold, 0.6, () => {
      for (let k = 0; k < 4; k++) {
        g.moveTo(l * (0.36 + k * 0.14), -2.9);
        g.lineTo(l * (0.3 + k * 0.14), 2.9);
      }
    });
  });
  duneBoot(g, L.e, ang, near);
}
function duneBoot(g, a, ang, near) {
  const [Lb, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  inked(g, near ? DUNE.boot : DUNE.bootD, () => {
    g.moveTo(-Lb * 0.34, -h * 0.5);
    g.lineTo(Lb * 0.16, -h * 0.5);
    g.quadraticCurveTo(Lb * 0.36, -h * 0.06, Lb * 0.72, -h * 0.02);
    g.quadraticCurveTo(Lb * 0.98, -h * 0.1, Lb * 0.96, h * 0.12);
    g.quadraticCurveTo(Lb * 0.9, h * 0.44, Lb * 0.6, h * 0.44);
    g.lineTo(-Lb * 0.36, h * 0.44);
    g.closePath();
  }, 1.4);
  if (near) fillP(g, DUNE.bootL, () => g.ellipse(Lb * 0.5, -h * 0.02, Lb * 0.16, h * 0.08, 0.2, 0, TAU));
  g.restore();
}
// The Sun Lance: a long lance across his back, butt low at the near hip, the leaf blade high over his far shoulder, a black pennant with a gold
// sun under the blade (lanceLive).
const LANCE_A = -2.06;
const LANCE_L = 54;
function lanceBack(g, P, r) {
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.translate(6, 3);
  g.rotate(LANCE_A);
  strokeP(g, INK, 2.8, () => {
    g.moveTo(0, 0);
    g.lineTo(LANCE_L, 0);
  });
  strokeP(g, LANCE.haft, 1.5, () => {
    g.moveTo(0, 0);
    g.lineTo(LANCE_L, 0);
  });
  // Bindings, and the iron shoe at the butt.
  for (const x of [LANCE_L * 0.3, LANCE_L * 0.62, LANCE_L - 2]) strokeP(g, ROBE.sash, 1.6, () => {
    g.moveTo(x, 0);
    g.lineTo(x + 1.6, 0);
  });
  inked(g, LANCE.iron, () => g.rect(-2, -1.1, 3, 2.2), 0.7);
  // The blade: a long leaf, a socket and a raised spine.
  g.translate(LANCE_L, 0);
  inked(g, LANCE.iron, () => {
    g.moveTo(-1, -1.2);
    g.lineTo(2, -1);
    g.quadraticCurveTo(7, -2.6, 13, 0);
    g.quadraticCurveTo(7, 2.6, 2, 1);
    g.lineTo(-1, 1.2);
    g.closePath();
  }, 1.1);
  strokeP(g, LANCE.ironL, 0.6, () => {
    g.moveTo(2.4, -0.2);
    g.lineTo(12, 0);
  });
  g.restore();
}
function lanceLive(g, P, r) {
  const ca = Math.cos(LANCE_A + P.lean);
  const sa = Math.sin(LANCE_A + P.lean);
  const at = (d) => {
    const p = add(r.hip, rot(6, 3, P.lean));
    return [p[0] + ca * d, p[1] + sa * d];
  };
  const full = fullSet() === 'raider';
  hungMany(g, 'pennant', [at(LANCE_L - 1.4), at(LANCE_L - 8.4)], 70, (h, ks, a, st, u) => {
    // The pennant: a long black swallowtail from two points on the haft, streaming with the wind he makes.
    const fly = a + 0.95 + 0.35 * st.sp;
    const n = 6;
    const top = chainPts(ks[0], fly - 0.08, n, 2.6 * u, st.ph, 0.22 + 0.3 * st.sp);
    const bot = chainPts(ks[1], fly + 0.18, n, 2.2 * u, st.ph + 0.6, 0.22 + 0.3 * st.sp);
    const tip = [lerp(top[n][0], bot[n][0], 0.5), lerp(top[n][1], bot[n][1], 0.5)];
    const notch = [lerp(top[n - 2][0], bot[n - 2][0], 0.5), lerp(top[n - 2][1], bot[n - 2][1], 0.5)];
    const path = () => {
      poly(h, top);
      h.lineTo(notch[0], notch[1]);
      for (let i = n; i >= 0; i--) h.lineTo(bot[i][0], bot[i][1]);
      h.closePath();
    };
    void tip;
    inked(h, LANCE.flag, path, 1 * u);
    clipTo(h, path, () => {
      strokeP(h, LANCE.flagL, 0.8 * u, () => poly(h, top.map(([x, y]) => [x, y + 0.6 * u])));
      // The gold sun near the haft: a disc and its rays.
      const c = mid(top[2], bot[2]);
      fillP(h, LANCE.sun, () => h.arc(c[0], c[1], 1.5 * u, 0, TAU));
      for (let k = 0; k < 8; k++) strokeP(h, LANCE.sun, 0.5 * u, () => {
        const b = (k / 8) * TAU;
        h.moveTo(c[0] + Math.cos(b) * 2 * u, c[1] + Math.sin(b) * 2 * u);
        h.lineTo(c[0] + Math.cos(b) * 3 * u, c[1] + Math.sin(b) * 3 * u);
      });
      if (full) fillP(h, '#141418', () => h.arc(c[0] + 0.4 * u, c[1] - 0.2 * u, 0.8 * u, 0, TAU));
    });
  }, 40, 5);
}

// ==================================================================================================================================
// THE MACHINE. What the foundry sends when it stops sending men: a gunmetal helm with a brow plate over the eyes and one red sensor
// line, a vented steel jaw, a cuirass round a red reactor core, servo greaves on pistons, and a rig on his back whose servo arm rides up
// over his head like a sting, its claw open. Gunmetal and black, the gold only as hazard marks, and one colour of light: red.
// References: industrial exoskeletons and EOD suits (segmented plates over a black flex suit, hydraulic rams at knee and elbow), welding
// and foundry robots (the jointed arm, the three-finger gripper), radio masts (the whip antenna). Original: no face visor over the eyes.
// ==================================================================================================================================
const STEEL = { plate: '#5b616c', plateD: '#3c414a', plateL: 'rgba(226,234,248,.6)', dark: '#2a2e35', suit: '#202227', suitD: '#16171b', rib: 'rgba(0,0,0,.5)', ribL: 'rgba(170,182,204,.22)', seam: 'rgba(0,0,0,.55)', bolt: '#9aa1ad', gold: '#d4a548', goldD: '#8a6a2e', rod: '#c9ced8', cable: '#2a2c31' };
const RED = { core: '#ff4a32', hot: '#ffd9c8', deep: '#9e1a12', halo: 'rgba(255,70,46,' };
// A red light: a soft halo, then the hot line or dot. Full set: brighter.
function redGlow(g, f, w, s, full) {
  const k = full ? 1.35 : 1;
  strokeP(g, RED.halo + (0.16 * k).toFixed(2) + ')', w * 3.2, f);
  strokeP(g, RED.halo + (0.3 * k).toFixed(2) + ')', w * 1.9, f);
  strokeP(g, RED.core, w, f);
  strokeP(g, RED.hot, w * 0.4, f);
  void s;
}
function redDot(g, x, y, r, full) {
  const k = full ? 1.5 : 1;
  fillP(g, RED.halo + (0.18 * k).toFixed(2) + ')', () => g.arc(x, y, r * 2.6 * k, 0, TAU));
  fillP(g, RED.halo + '.38)', () => g.arc(x, y, r * 1.6, 0, TAU));
  fillP(g, RED.core, () => g.arc(x, y, r, 0, TAU));
  fillP(g, RED.hot, () => g.arc(x - r * 0.2, y - r * 0.2, r * 0.45, 0, TAU));
}
// A hex bolt.
const bolt = (g, x, y, r) => inked(g, STEEL.bolt, () => {
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + 0.3;
    if (k) g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    else g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  g.closePath();
}, 0.35);
// Gold hazard chevrons inside whatever clip is set, running along x.
function hazard(g, x0, x1, y0, y1, w) {
  for (let x = x0 - (y1 - y0); x < x1; x += w * 2) fillP(g, STEEL.gold, () => {
    g.moveTo(x, y1);
    g.lineTo(x + w, y1);
    g.lineTo(x + w + (y1 - y0), y0);
    g.lineTo(x + (y1 - y0), y0);
    g.closePath();
  });
}

// The Dead Signal Helm: angular gunmetal plates over the head and the back of the neck, a heavy brow plate jutting over the eyes, an
// audio pod at the temple, one red sensor line along the side, two heat fins swept back.
function signalHelm(g, rx, ry, s) {
  const full = fullSet() === 'machine';
  // The far fin and the antenna, behind.
  inked(g, STEEL.plateD, () => {
    g.moveTo(-rx * 0.1, -ry * 1.02);
    g.lineTo(-rx * 1.12, -ry * 1.56);
    g.lineTo(-rx * 0.86, -ry * 0.98);
    g.closePath();
  }, 1.1);
  // The neck guard: overlapping plates down the back of the neck.
  for (let k = 2; k >= 0; k--) {
    const y = ry * (0.28 + k * 0.28);
    inked(g, k % 2 ? STEEL.plateD : STEEL.plate, () => {
      g.moveTo(-rx * 0.5, y - ry * 0.1);
      g.lineTo(-rx * 1.14, y - ry * 0.16);
      g.lineTo(-rx * (1.08 - k * 0.06), y + ry * 0.24);
      g.lineTo(-rx * 0.44, y + ry * 0.2);
      g.closePath();
    }, 1.1);
    strokeP(g, STEEL.plateL, 0.5 * s, () => {
      g.moveTo(-rx * 0.52, y - ry * 0.08);
      g.lineTo(-rx * 1.1, y - ry * 0.14);
    });
  }
  // The shell: faceted, a crest down the middle.
  const shell = () => {
    g.moveTo(-rx * 1.16, ry * 0.18);
    g.lineTo(-rx * 1.12, -ry * 0.62);
    g.lineTo(-rx * 0.6, -ry * 1.12);
    g.lineTo(rx * 0.3, -ry * 1.2);
    g.lineTo(rx * 0.96, -ry * 0.8);
    g.lineTo(rx * 1.18, -ry * 0.16);
    g.lineTo(rx * 1.1, ry * 0.02);
    g.lineTo(-rx * 0.36, ry * 0.06);
    g.lineTo(-rx * 0.72, ry * 0.3);
    g.closePath();
  };
  inked(g, STEEL.plate, shell, 1.8);
  clipTo(g, shell, () => {
    // Facets: the back face in shade, the top lit, a panel seam, the crest.
    fillP(g, 'rgba(0,0,0,.32)', () => {
      g.moveTo(-rx * 1.3, ry * 0.3);
      g.lineTo(-rx * 1.3, -ry * 0.7);
      g.lineTo(-rx * 0.6, -ry * 1.3);
      g.lineTo(-rx * 0.5, -ry * 0.6);
      g.lineTo(-rx * 0.62, ry * 0.3);
      g.closePath();
    });
    fillP(g, 'rgba(255,255,255,.07)', () => {
      g.moveTo(-rx * 0.5, -ry * 1.2);
      g.lineTo(rx * 0.3, -ry * 1.24);
      g.lineTo(rx * 0.9, -ry * 0.76);
      g.lineTo(rx * 0.2, -ry * 0.7);
      g.closePath();
    });
    strokeP(g, STEEL.seam, 0.7 * s, () => {
      g.moveTo(-rx * 0.5, -ry * 0.62);
      g.lineTo(-rx * 0.6, -ry * 1.2);
      g.moveTo(-rx * 0.5, -ry * 0.62);
      g.lineTo(rx * 0.24, -ry * 0.68);
      g.lineTo(rx * 0.96, -ry * 0.78);
    });
    strokeP(g, STEEL.plateL, 0.6 * s, () => {
      g.moveTo(-rx * 0.4, -ry * 1.08);
      g.lineTo(rx * 0.28, -ry * 1.12);
      g.lineTo(rx * 0.86, -ry * 0.76);
    });
    // Wear: bright scratches where the plates take knocks, and louvers at the back of the skull.
    strokeP(g, 'rgba(225,232,245,.32)', 0.45 * s, () => {
      for (const [x, y, dx, dy] of [[0.5, -0.86, 0.22, 0.06], [0.62, -0.8, 0.12, 0.08], [-0.2, -0.24, 0.26, -0.04], [0.86, -0.28, 0.14, 0.1]]) {
        g.moveTo(rx * x, ry * y);
        g.lineTo(rx * (x + dx), ry * (y + dy));
      }
    });
    for (let k = 0; k < 4; k++) fillP(g, STEEL.suitD, () => g.roundRect(-rx * 1.02 + k * rx * 0.13, -ry * 0.92 + k * ry * 0.05, rx * 0.07, ry * 0.42, rx * 0.03));
    // The sensor line: a slot cut along the side, lit red from inside.
    fillP(g, STEEL.suitD, () => g.roundRect(rx * 0.0, -ry * 0.5, rx * 1.1, ry * 0.15, ry * 0.07));
  });
  redGlow(g, () => {
    g.moveTo(rx * 0.06, -ry * 0.43);
    g.lineTo(rx * 1.06, -ry * 0.43);
  }, 1.05 * s, s, full);
  // The near fin: a heat sink swept back off the crown, ribbed.
  const fin = () => {
    g.moveTo(rx * 0.1, -ry * 1.12);
    g.lineTo(-rx * 1.04, -ry * 1.76);
    g.lineTo(-rx * 0.66, -ry * 1.0);
    g.closePath();
  };
  inked(g, STEEL.plate, fin, 1.2);
  clipTo(g, fin, () => {
    for (let k = 0; k < 4; k++) strokeP(g, STEEL.seam, 0.5 * s, () => {
      g.moveTo(-rx * (0.2 + k * 0.2), -ry * (1.04 + k * 0.1));
      g.lineTo(-rx * (0.24 + k * 0.2), -ry * (1.2 + k * 0.12));
    });
  });
  strokeP(g, STEEL.plateL, 0.5 * s, () => {
    g.moveTo(rx * 0.02, -ry * 1.13);
    g.lineTo(-rx * 0.98, -ry * 1.72);
  });
  // The audio pod at the temple: a round housing, its grille, a red pin.
  inked(g, STEEL.dark, () => g.ellipse(-rx * 0.62, -ry * 0.12, rx * 0.34, ry * 0.36, 0, 0, TAU), 1.2);
  inked(g, STEEL.plateD, () => g.ellipse(-rx * 0.62, -ry * 0.12, rx * 0.22, ry * 0.24, 0, 0, TAU), 0.7);
  for (let k = -1; k <= 1; k++) strokeP(g, INK, 0.6 * s, () => {
    g.moveTo(-rx * 0.74, -ry * (0.12 + k * 0.1));
    g.lineTo(-rx * 0.5, -ry * (0.12 + k * 0.1));
  });
  // The brow plate: heavy, jutting past the face and angled down, so the eyes sit under it.
  const brow = () => {
    g.moveTo(-rx * 0.38, ry * 0.02);
    g.lineTo(rx * 1.12, -ry * 0.12);
    g.lineTo(rx * 1.36, ry * 0.08);
    g.lineTo(rx * 1.14, ry * 0.24);
    g.lineTo(-rx * 0.22, ry * 0.22);
    g.closePath();
  };
  inked(g, STEEL.plateD, brow, 1.4);
  clipTo(g, brow, () => fillP(g, 'rgba(255,255,255,.1)', () => g.rect(-rx * 0.4, -ry * 0.2, rx * 1.8, ry * 0.2)));
  strokeP(g, STEEL.plateL, 0.7 * s, () => {
    g.moveTo(-rx * 0.3, ry * 0.04);
    g.lineTo(rx * 1.12, -ry * 0.09);
    g.lineTo(rx * 1.32, ry * 0.08);
  });
  bolt(g, rx * 0.16, ry * 0.12, 0.75 * s);
  bolt(g, rx * 0.84, ry * 0.07, 0.75 * s);
}
// The Vent Jaw: a steel jaw from under the eyes to under the chin, three slits at the front lit red, a hose from the cheek back to
// the neck.
function ventJaw(g, rx, ry, s) {
  const full = fullSet() === 'machine';
  const jaw = () => {
    g.moveTo(-rx * 0.56, ry * 0.62);
    g.lineTo(rx * 0.2, ry * 0.58);
    g.lineTo(rx * 1.16, ry * 0.56);
    g.lineTo(rx * 1.24, ry * 0.92);
    g.lineTo(rx * 1.02, ry * 1.26);
    g.lineTo(rx * 0.2, ry * 1.36);
    g.lineTo(-rx * 0.44, ry * 1.2);
    g.closePath();
  };
  // The hose, behind the jaw, down to the neck.
  for (const [c, w] of [[INK, 3.2], [STEEL.cable, 2]]) strokeP(g, c, w * s, () => {
    g.moveTo(-rx * 0.2, ry * 1.0);
    g.quadraticCurveTo(-rx * 0.7, ry * 1.3, -rx * 0.8, ry * 1.6);
  });
  for (let k = 0; k < 4; k++) strokeP(g, STEEL.ribL, 0.5 * s, () => {
    const t = k / 4;
    const x = lerp(-rx * 0.3, -rx * 0.78, t);
    const y = lerp(ry * 1.06, ry * 1.52, t);
    g.moveTo(x - 1 * s, y - 0.6 * s);
    g.lineTo(x + 1 * s, y + 0.6 * s);
  });
  inked(g, STEEL.plate, jaw, 1.5);
  clipTo(g, jaw, () => {
    fillP(g, 'rgba(0,0,0,.3)', () => g.rect(-rx * 0.6, ry * 0.9, rx * 2, ry * 0.6));
    fillP(g, 'rgba(0,0,0,.28)', () => g.rect(-rx * 0.6, ry * 0.5, rx * 0.5, ry));
    strokeP(g, STEEL.seam, 0.6 * s, () => {
      g.moveTo(rx * 0.3, ry * 0.58);
      g.lineTo(rx * 0.22, ry * 1.36);
    });
    // The slits.
    for (let k = 0; k < 3; k++) fillP(g, STEEL.suitD, () => g.roundRect(rx * 0.5, ry * (0.72 + k * 0.17), rx * 0.62, ry * 0.08, ry * 0.04));
  });
  for (let k = 0; k < 3; k++) redGlow(g, () => {
    g.moveTo(rx * 0.56, ry * (0.76 + k * 0.17));
    g.lineTo(rx * 1.06, ry * (0.76 + k * 0.17));
  }, 0.55 * s, s, full);
  strokeP(g, STEEL.plateL, 0.6 * s, () => {
    g.moveTo(-rx * 0.5, ry * 0.63);
    g.lineTo(rx * 1.14, ry * 0.58);
  });
  // The port where the hose goes in.
  inked(g, STEEL.dark, () => g.ellipse(-rx * 0.16, ry * 0.98, rx * 0.17, ry * 0.17, 0, 0, TAU), 0.9);
  bolt(g, -rx * 0.16, ry * 0.98, 0.55 * s);
  bolt(g, rx * 0.36, ry * 1.18, 0.5 * s);
  // A unit mark stencilled in gold on the cheek: four bars and a slash.
  for (let k = 0; k < 4; k++) fillP(g, STEEL.gold, () => g.rect(rx * (0.02 + k * 0.07), ry * 0.72, rx * 0.035, ry * 0.2));
  strokeP(g, STEEL.gold, 0.45 * s, () => {
    g.moveTo(-rx * 0.02, ry * 0.9);
    g.lineTo(rx * 0.28, ry * 0.72);
  });
}
// The Reactor Cuirass: a black flex suit under gunmetal plates, a chest plate round a red reactor core, ribbed belly plates, a heavy
// belt with cells, tasset plates at the hips; segmented forearms on hydraulic rams; on the near shoulder a great plate marked in gold.
function cuirassUnder(g, P) {
  const B = O.bot;
  // Tassets: two hinged plates over the hips, the back one in shade.
  for (const [x0, col] of [[-B - 1.6, STEEL.plateD], [-B * 0.1, STEEL.plate]]) {
    const t = () => {
      g.moveTo(x0, -2.6);
      g.lineTo(x0 + B * 1.05, -2.6);
      g.lineTo(x0 + B * 1.12, 5.2);
      g.lineTo(x0 + 0.6, 5.8);
      g.closePath();
    };
    inked(g, col, t, 1.2);
    strokeP(g, STEEL.plateL, 0.45, () => {
      g.moveTo(x0 + 0.4, -1.8);
      g.lineTo(x0 + B * 1.02, -1.8);
    });
    strokeP(g, STEEL.seam, 0.5, () => {
      g.moveTo(x0 + 0.5, 1.8);
      g.lineTo(x0 + B * 1.08, 1.6);
    });
  }
  void P;
}
function cuirassIn(g, P) {
  const T = O.torso;
  const B = O.bot;
  const full = fullSet() === 'machine';
  // The suit's ribbing down the side.
  for (let k = 0; k < 6; k++) strokeP(g, STEEL.rib, 0.5, () => {
    g.moveTo(-B - 1, -T + 2 + k * 2.2);
    g.lineTo(-B * 0.2, -T + 2.4 + k * 2.2);
  });
  // The chest plate: from the collar to under the ribs, wrapping the front.
  const chest = () => {
    g.moveTo(-B * 0.5, -T - 0.5);
    g.lineTo(O.top + 2, -T - 0.5);
    g.lineTo(B + 2, -T * 0.42);
    g.lineTo(B * 0.2, -T * 0.36);
    g.lineTo(-B * 0.62, -T * 0.5);
    g.closePath();
  };
  inked(g, STEEL.plate, chest, 1.2);
  clipTo(g, chest, () => {
    fillP(g, 'rgba(0,0,0,.3)', () => g.rect(-B, -T - 1, B * 0.6, T));
    strokeP(g, STEEL.plateL, 0.6, () => {
      g.moveTo(-B * 0.3, -T + 0.2);
      g.lineTo(O.top + 1.6, -T + 0.2);
    });
  });
  // Belly plates: three ribbed bands over the suit.
  for (let k = 0; k < 3; k++) {
    const y = -T * 0.36 + k * 2.6;
    inked(g, k % 2 ? STEEL.plateD : STEEL.plate, () => g.roundRect(-B * 0.3, y, B * 1.4, 2.1, 0.6), 0.9);
    strokeP(g, STEEL.plateL, 0.35, () => {
      g.moveTo(-B * 0.2, y + 0.4);
      g.lineTo(B * 1.0, y + 0.4);
    });
  }
  // Between the belly plates the core's heat shows: two red seams.
  for (let k = 1; k < 3; k++) redGlow(g, () => {
    g.moveTo(B * 0.1, -T * 0.36 + k * 2.6 - 0.25);
    g.lineTo(B * 0.95, -T * 0.36 + k * 2.6 - 0.25);
  }, 0.35, 1, full);
  // The reactor core: a hex housing, a ring, the red light.
  const cx = B * 0.36;
  const cy = -T * 0.68;
  inked(g, STEEL.dark, () => {
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + PI / 6;
      if (k) g.lineTo(cx + Math.cos(a) * 3.1, cy + Math.sin(a) * 3.1);
      else g.moveTo(cx + Math.cos(a) * 3.1, cy + Math.sin(a) * 3.1);
    }
    g.closePath();
  }, 0.8);
  fillP(g, RED.deep, () => g.arc(cx, cy, 2.1, 0, TAU));
  redDot(g, cx, cy, 1.35, full);
  strokeP(g, 'rgba(0,0,0,.6)', 0.4, () => {
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU;
      g.moveTo(cx + Math.cos(a) * 1.0, cy + Math.sin(a) * 1.0);
      g.lineTo(cx + Math.cos(a) * 2.1, cy + Math.sin(a) * 2.1);
    }
  });
  bolt(g, -B * 0.2, -T + 1.6, 0.45);
  bolt(g, O.top + 0.6, -T * 0.5, 0.45);
  void P;
}
function cuirassFront(g, P) {
  const B = O.bot;
  // The belt: heavy webbing, a gold-edged buckle plate, two power cells.
  inked(g, STEEL.suitD, () => g.roundRect(-B - 0.8, -3.8, B * 2 + 1.8, 3.2, 0.5), 1.1);
  inked(g, STEEL.plateD, () => g.roundRect(B * 0.3, -4.6, 4, 4.8, 0.6), 0.8);
  strokeP(g, STEEL.gold, 0.5, () => g.roundRect(B * 0.3 + 0.5, -4.1, 3, 3.8, 0.4));
  // The buckle is a cell off the reactor: its light through a round port.
  fillP(g, RED.deep, () => g.arc(B * 0.3 + 2, -2.2, 1.1, 0, TAU));
  redDot(g, B * 0.3 + 2, -2.2, 0.7, fullSet() === 'machine');
  for (const x of [-B * 0.5, -B * 0.05]) {
    inked(g, STEEL.dark, () => g.roundRect(x, -5, 2.2, 4.4, 0.5), 0.7);
    fillP(g, RED.core, () => g.rect(x + 0.6, -4.4, 1, 0.6));
  }
  void P;
}
// The servo arm's upper and lower bones in a sleeve: black flex suit, a ram along the outside, segmented plate on the forearm.
function cuirassSleeve(g, S, Ar, near) {
  const c = near ? STEEL.suit : STEEL.suitD;
  for (const [col, lw] of [[INK, 6.2], [c, 4.6]]) strokeP(g, col, lw, () => {
    g.moveTo(S[0], S[1]);
    g.lineTo(Ar.j[0], Ar.j[1]);
    g.lineTo(Ar.e[0], Ar.e[1]);
  });
  // Ribbing on the upper arm.
  along(g, S, Ar.j, (l) => {
    for (let k = 1; k < 4; k++) strokeP(g, STEEL.rib, 0.5, () => {
      g.moveTo(l * k * 0.22 + 1, -2.3);
      g.lineTo(l * k * 0.22 + 1, 2.3);
    });
  });
  // The forearm: two plates, the near one lit along its top.
  along(g, Ar.j, Ar.e, (l) => {
    const col = near ? STEEL.plate : STEEL.plateD;
    inked(g, col, () => g.roundRect(l * 0.12, -3.1, l * 0.42, 6.2, 1), 0.9);
    inked(g, col, () => g.roundRect(l * 0.5, -2.9, l * 0.36, 5.8, 1), 0.9);
    if (near) {
      strokeP(g, STEEL.plateL, 0.45, () => {
        g.moveTo(l * 0.16, -2.4);
        g.lineTo(l * 0.82, -2.2);
      });
      fillP(g, STEEL.gold, () => g.rect(l * 0.58, 0.8, l * 0.2, 0.9));
    }
  });
  // The ram: a cylinder on the upper arm, its rod into the forearm.
  const a = mid(S, Ar.j, 0.28);
  const b = mid(Ar.j, Ar.e, 0.5);
  const m = mid(a, b, 0.5);
  for (const [col, lw] of [[INK, 2.2], [near ? STEEL.rod : '#8e939c', 1]]) strokeP(g, col, lw, () => {
    g.moveTo(m[0], m[1]);
    g.lineTo(b[0], b[1]);
  });
  for (const [col, lw] of [[INK, 3], [near ? STEEL.plateD : STEEL.dark, 1.8]]) strokeP(g, col, lw, () => {
    g.moveTo(a[0], a[1]);
    g.lineTo(m[0], m[1]);
  });
  // The elbow joint.
  inked(g, near ? STEEL.plateD : STEEL.dark, () => g.arc(Ar.j[0], Ar.j[1], 2.3, 0, TAU), 0.8);
  fillP(g, STEEL.bolt, () => g.arc(Ar.j[0], Ar.j[1], 0.7, 0, TAU));
  if (near) pauldron(g, S, Ar);
}
// The great shoulder plate on the near side: three lames, the top one marked with gold hazard stripes and a red running light.
function pauldron(g, S, Ar) {
  const full = fullSet() === 'machine';
  g.save();
  // Down the upper arm a little and turned with it, so the jaw never hides it.
  const q = mid(S, Ar.j, 0.18);
  g.translate(q[0], q[1]);
  g.rotate(angOf(S, Ar.j) - PI / 2);
  g.scale(1.15, 1.15);
  for (let k = 2; k >= 0; k--) {
    const lame = () => {
      g.moveTo(-4.6 + k * 0.4, -1.6 + k * 2.2);
      g.lineTo(4.8 - k * 0.3, -2 + k * 2.2);
      g.lineTo(5.4 - k * 0.4, 1.4 + k * 2.2);
      g.lineTo(-4.2 + k * 0.5, 2 + k * 2.2);
      g.closePath();
    };
    inked(g, k ? STEEL.plateD : STEEL.plate, lame, 1);
  }
  const top = () => {
    g.moveTo(-5.4, 0.4);
    g.lineTo(-3.4, -4.2);
    g.lineTo(4.4, -4.6);
    g.lineTo(6.2, -0.4);
    g.lineTo(5.4, 1.4);
    g.lineTo(-4.6, 2);
    g.closePath();
  };
  inked(g, STEEL.plate, top, 1.2);
  clipTo(g, top, () => {
    hazard(g, -6, 7, -4.6, -2.6, 1.1);
    fillP(g, 'rgba(0,0,0,.25)', () => g.rect(-6, 0.2, 13, 3));
  });
  strokeP(g, STEEL.plateL, 0.55, () => {
    g.moveTo(-3.2, -4.0);
    g.lineTo(4.3, -4.4);
  });
  redDot(g, 4.2, 0.2, 0.5, full);
  bolt(g, -3.2, 0.4, 0.5);
  g.restore();
}
// Armoured knuckles over each hand.
function machineHand(g, Ar, near) {
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, near ? STEEL.plateD : STEEL.dark, () => g.roundRect(l - 3.4, -2.8, 3.4, 5.6, 0.8), 0.8);
    if (near) strokeP(g, STEEL.plateL, 0.4, () => {
      g.moveTo(l - 3, -2.2);
      g.lineTo(l - 0.6, -2.2);
    });
  });
}
// The Servo Greaves: the flex suit's thigh with a plate on it, a knee cap with a red light, a shin greave, a ram down the back of the
// calf, mag boots with a thick sole.
function greaveLeg(g, hip, L, ang, near) {
  const full = fullSet() === 'machine';
  const c = near ? STEEL.suit : STEEL.suitD;
  for (const [col, lw] of [[INK, 7.4], [c, 5.6]]) strokeP(g, col, lw, () => {
    g.moveTo(hip[0], hip[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(L.e[0], L.e[1]);
  }, 'butt');
  fillP(g, c, () => g.arc(L.j[0], L.j[1], 2.8, 0, TAU));
  const pl = near ? STEEL.plate : STEEL.plateD;
  // The thigh plate.
  along(g, hip, L.j, (l) => {
    inked(g, pl, () => g.roundRect(l * 0.16, 0.2, l * 0.6, 3.2, 0.8), 0.8);
    for (let k = 0; k < 3; k++) strokeP(g, STEEL.rib, 0.45, () => {
      g.moveTo(l * (0.2 + k * 0.18), -2.6);
      g.lineTo(l * (0.2 + k * 0.18), 0);
    });
  });
  // The shin: the greave on the front, the ram behind.
  along(g, L.j, L.e, (l) => {
    for (const [col, lw] of [[INK, 2], [near ? STEEL.rod : '#8e939c', 0.9]]) strokeP(g, col, lw, () => {
      g.moveTo(l * 0.1, -2.8);
      g.lineTo(l * 0.9, -2.6);
    });
    inked(g, near ? STEEL.plateD : STEEL.dark, () => g.roundRect(l * 0.08, -3.6, l * 0.36, 1.8, 0.4), 0.6);
    const gr = () => {
      g.moveTo(l * 0.12, -0.6);
      g.lineTo(l * 0.92, -0.2);
      g.lineTo(l * 0.92, 3.4);
      g.lineTo(l * 0.1, 3.8);
      g.closePath();
    };
    inked(g, pl, gr, 0.9);
    if (near) {
      strokeP(g, STEEL.plateL, 0.45, () => {
        g.moveTo(l * 0.18, 3.1);
        g.lineTo(l * 0.88, 2.9);
      });
      strokeP(g, STEEL.seam, 0.45, () => {
        g.moveTo(l * 0.5, -0.4);
        g.lineTo(l * 0.5, 3.6);
      });
    }
  });
  // The knee cap.
  inked(g, pl, () => g.arc(L.j[0], L.j[1], 2.6, 0, TAU), 0.9);
  if (near) redDot(g, L.j[0] + 0.4, L.j[1] - 0.2, 0.6, full);
  else fillP(g, RED.deep, () => g.arc(L.j[0], L.j[1], 0.5, 0, TAU));
  magBoot(g, L.e, ang, near);
}
function magBoot(g, a, ang, near) {
  const [Lb, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  const col = near ? STEEL.plateD : STEEL.dark;
  inked(g, col, () => {
    g.moveTo(-Lb * 0.38, -h * 0.74);
    g.lineTo(Lb * 0.22, -h * 0.74);
    g.lineTo(Lb * 0.34, -h * 0.2);
    g.lineTo(Lb * 0.86, -h * 0.08);
    g.lineTo(Lb * 0.96, h * 0.3);
    g.lineTo(-Lb * 0.42, h * 0.3);
    g.closePath();
  }, 1.4);
  // The thick sole, ribbed, and the toe cap.
  inked(g, STEEL.suitD, () => g.roundRect(-Lb * 0.46, h * 0.22, Lb * 1.46, h * 0.36, 0.6), 1);
  if (near) {
    for (let k = 0; k < 5; k++) strokeP(g, STEEL.ribL, 0.4, () => {
      g.moveTo(-Lb * 0.36 + k * Lb * 0.28, h * 0.28);
      g.lineTo(-Lb * 0.36 + k * Lb * 0.28, h * 0.52);
    });
    strokeP(g, STEEL.plateL, 0.5, () => {
      g.moveTo(Lb * 0.36, -h * 0.16);
      g.lineTo(Lb * 0.84, -h * 0.04);
    });
    // The ankle actuator.
    inked(g, STEEL.plate, () => g.arc(-Lb * 0.08, -h * 0.42, h * 0.26, 0, TAU), 0.7);
    fillP(g, STEEL.bolt, () => g.arc(-Lb * 0.08, -h * 0.42, h * 0.09, 0, TAU));
  }
  g.restore();
}
// The Grasp Rig: a reactor pack between the shoulders with two exhaust stacks over them, coolant fins, a gold hazard band; its servo arm
// (raLive) rides up out of the pack, over his head, and holds its claw open above his brow.
function rigBack(g, P, r) {
  const T = O.torso;
  const B = O.bot;
  const full = fullSet() === 'machine';
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The stacks, behind the pack, up past the shoulders.
  for (const [x, h, col] of [[-B - 1.2, 9, STEEL.plateD], [-B - 4.6, 7, STEEL.dark]]) {
    inked(g, col, () => g.roundRect(x, -T - h, 2.8, h + 4, 0.6), 1);
    inked(g, STEEL.suitD, () => g.ellipse(x + 1.4, -T - h, 1.6, 0.7, 0, 0, TAU), 0.6);
    fillP(g, RED.halo + (full ? '.6)' : '.4)'), () => g.ellipse(x + 1.4, -T - h, 1.0, 0.4, 0, 0, TAU));
    for (let k = 1; k < 3; k++) strokeP(g, STEEL.seam, 0.4, () => {
      g.moveTo(x, -T - h + k * 2.6);
      g.lineTo(x + 2.8, -T - h + k * 2.6);
    });
  }
  // The pack.
  const box = () => {
    g.moveTo(-B - 0.4, -T - 1.4);
    g.lineTo(-B - 7.4, -T + 0.2);
    g.lineTo(-B - 8.2, -T * 0.34);
    g.lineTo(-B - 1.2, -T * 0.24);
    g.closePath();
  };
  inked(g, STEEL.plate, box, 1.4);
  clipTo(g, box, () => {
    fillP(g, 'rgba(0,0,0,.34)', () => g.rect(-B - 9, -T, 4, T));
    // Coolant fins.
    for (let k = 0; k < 4; k++) strokeP(g, STEEL.seam, 0.6, () => {
      g.moveTo(-B - 7.8, -T * 0.86 + k * 1.8);
      g.lineTo(-B - 4.2, -T * 0.88 + k * 1.8);
    });
    hazard(g, -B - 9, -B, -T * 0.4, -T * 0.28, 0.9);
  });
  strokeP(g, STEEL.plateL, 0.55, () => {
    g.moveTo(-B - 1, -T - 1);
    g.lineTo(-B - 7, -T + 0.4);
  });
  // The arm's root on the pack's top: a turret.
  inked(g, STEEL.dark, () => g.ellipse(-B - 3.6, -T - 0.6, 2.6, 1.6, 0, 0, TAU), 1);
  g.restore();
  // The harness straps over the chest.
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  corded(g, STEEL.suitD, 1.2, () => {
    g.moveTo(-B - 1, -T * 0.3);
    g.lineTo(O.top + 0.6, -T - 0.2);
  });
  g.restore();
}
// The servo arm: three segments from the turret, up behind his head, over it, the claw open and pointing down past his brow. Drawn in his
// own frame (rebuilt from three points mapped to the spring's frame, so it faces where he faces), on a stiff spring: it sways back as he
// runs and settles when he stops.
// Points in the body frame mapped wherever the spring draws: the anchor, one unit forward, one unit down. paint gets them back and draws
// in the body frame (x forward, y down) at the anchor; `sway` is how far the spring leans from straight down, in that frame.
function rigid(g, key, p0, heavy, paint, kk, dd) {
  hungMany(g, key, [p0, [p0[0] + 1, p0[1]], [p0[0], p0[1] + 1]], heavy, (h, ks, a, st) => {
    const fx = [ks[1][0] - ks[0][0], ks[1][1] - ks[0][1]];
    const dy = [ks[2][0] - ks[0][0], ks[2][1] - ks[0][1]];
    const det = fx[0] * dy[1] - fx[1] * dy[0];
    let sw = a - Math.atan2(dy[1], dy[0]);
    sw = Math.atan2(Math.sin(sw), Math.cos(sw)) * Math.sign(det || 1);
    h.save();
    h.translate(ks[0][0], ks[0][1]);
    h.transform(fx[0], fx[1], dy[0], dy[1], 0, 0);
    // A film's spring has a string id, so its phase can come back NaN: start it at 0.
    paint(h, sw, Number.isFinite(st.ph) ? st : { ...st, ph: 0 });
    h.restore();
  }, kk, dd);
}
// Joints of the servo arm in the body frame from the turret: up and a little back, then forward over the crown, then the wrist down.
const ARM = [[-0.22, 36], [-0.35, 25], [1.25, 8]];
function armLive(g, P, r) {
  const T = O.torso;
  const B = O.bot;
  const full = fullSet() === 'machine';
  rigid(g, 'servo', hipPt(P, r, -B - 3.6, -T - 0.8), 520, (h, sw, st) => {
    h.rotate(P.lean);
    // Back with the wind, never far; a slow idle hunt when he stands still.
    const k = clamp(sw - 0.12, -0.6, 0.6) * 0.32 + Math.sin(st.ph * 0.5) * 0.025;
    const pts = [[0, 0]];
    let ang = -PI / 2 + ARM[0][0] - k;
    let q = [0, 0];
    for (let i = 0; i < ARM.length; i++) {
      if (i) ang = ARM[i][0] + k * (1 + i * 0.6);
      q = [q[0] + Math.cos(ang) * ARM[i][1], q[1] + Math.sin(ang) * ARM[i][1]];
      pts.push(q);
    }
    const [p, j1, j2, j3] = pts;
    const bone = (q0, q1, w, col) => {
      for (const [c, lw] of [[INK, w + 1.6], [col, w]]) strokeP(h, c, lw, () => {
        h.moveTo(q0[0], q0[1]);
        h.lineTo(q1[0], q1[1]);
      }, 'butt');
    };
    // The cable along the arm, slack under each joint.
    const cable = () => {
      h.moveTo(p[0] - 1.2, p[1]);
      h.quadraticCurveTo(j1[0] - 5, lerp(p[1], j1[1], 0.5), j1[0] - 1.6, j1[1] + 1);
      h.quadraticCurveTo(lerp(j1[0], j2[0], 0.5), lerp(j1[1], j2[1], 0.5) + 4, j2[0], j2[1] + 1.4);
    };
    strokeP(h, INK, 2.2, cable);
    strokeP(h, STEEL.cable, 1.1, cable);
    // Upper bone: a box girder, lit along its top, a gold band. Fore bone: a ram.
    bone(p, j1, 4.4, STEEL.plateD);
    along(h, p, j1, (l) => {
      strokeP(h, STEEL.plateL, 0.5, () => {
        h.moveTo(2, -1.2);
        h.lineTo(l - 2, -1.2);
      });
      for (let x = 4; x < l - 3; x += 3.2) strokeP(h, STEEL.seam, 0.45, () => {
        h.moveTo(x, -1.4);
        h.lineTo(x + 1.6, 1.4);
      });
    });
    // The ram from the root up to the fore bone, its rod bright.
    const rA = mid(p, j1, 0.3);
    const rB = mid(j1, j2, 0.32);
    const rM = mid(rA, rB, 0.55);
    bone(rA, rM, 2.2, STEEL.dark);
    bone(rM, rB, 0.9, STEEL.rod);
    bone(j1, j2, 3.6, STEEL.plate);
    along(h, j1, j2, (l) => {
      strokeP(h, STEEL.plateL, 0.5, () => {
        h.moveTo(2, -1);
        h.lineTo(l - 2, -1);
      });
      clipTo(h, () => h.rect(l * 0.36, -1.4, l * 0.2, 2.8), () => hazard(h, l * 0.3, l * 0.6, -1.4, 1.4, 0.7));
      fillP(h, STEEL.rod, () => h.rect(l * 0.62, -0.5, l * 0.3, 1));
    });
    bone(j2, j3, 2.8, STEEL.plateD);
    // The joints: hubs with a red pip on the elbow.
    for (const [q, rr] of [[p, 3.2], [j1, 3], [j2, 2.6]]) {
      inked(h, STEEL.dark, () => h.arc(q[0], q[1], rr, 0, TAU), 0.9);
      fillP(h, STEEL.bolt, () => h.arc(q[0], q[1], rr * 0.32, 0, TAU));
    }
    // The claw: a palm and three hooked fingers spread, each tipped red.
    h.save();
    h.translate(j3[0], j3[1]);
    h.rotate(angOf(j2, j3));
    inked(h, STEEL.dark, () => h.roundRect(-1.6, -3.2, 5.2, 6.4, 1.2), 1);
    strokeP(h, STEEL.plateL, 0.5, () => {
      h.moveTo(-0.8, -2.6);
      h.lineTo(3, -2.6);
    });
    const open = 0.15 + 0.1 * Math.sin(st.ph * 0.7);
    for (const [fa, fl, curl] of [[-0.7 - open, 8.4, 1], [0.02, 9.4, 0.5], [0.74 + open, 7.8, -1]]) {
      const b0 = [3.2, Math.sin(fa) * 2.4];
      const b1 = [b0[0] + Math.cos(fa) * fl * 0.55, b0[1] + Math.sin(fa) * fl * 0.55];
      const ca = fa + curl * 0.95;
      const b2 = [b1[0] + Math.cos(ca) * fl * 0.5, b1[1] + Math.sin(ca) * fl * 0.5];
      for (const [c, lw] of [[INK, 3.4], [STEEL.plate, 1.8]]) strokeP(h, c, lw, () => {
        h.moveTo(b0[0], b0[1]);
        h.lineTo(b1[0], b1[1]);
        h.lineTo(b2[0], b2[1]);
      });
      fillP(h, STEEL.bolt, () => h.arc(b1[0], b1[1], 0.7, 0, TAU));
      redDot(h, b2[0], b2[1], 0.65, full);
    }
    h.restore();
  }, 70, 9);
}

// ==================================================================================================================================
// THE LEVIATHAN. What the deep sends up: a hood of black fish-hide with a crest of spines and a lure on a jointed rod hanging its cold light
// over his brow, a maw of needle teeth closed round his face, barnacled hide with a line of lights down the flank, talons webbed like a
// fin's, and three tentacles that drift behind him as if he were still under water. Black-green and bone, one cold light: sea-glass green.
// References: deep-sea anglerfish (the lure on its rod, needle teeth that fold inward, the frosted eye, the glowing caruncles and filaments),
// gulper and viperfish jaws, barnacle crust on whale hide, the lateral line of a fish. Original: no squid face, no named sea god.
// ==================================================================================================================================
const ABYSS = { hide: '#25363b', hideD: '#172327', hideL: 'rgba(150,215,205,.24)', scale: 'rgba(0,0,0,.34)', belly: '#5d6b63', bellyD: '#434f49', tooth: '#ece5cf', toothD: '#9f957d', gum: '#3e1519', web: '#1b2a2e', webL: 'rgba(140,200,190,.28)', spine: '#cfc6ad', spineD: '#7f7762', barn: '#b7b2a1', barnD: '#77736a', kelp: '#3a4628', kelpL: 'rgba(190,200,140,.3)', gold: '#d4a548', goldD: '#8a6a2e' };
const LUME = { core: '#e9ffd2', light: '#9ff5d8', halo: 'rgba(120,255,214,' };
// A cold light: halo, then the bead.
function lume(g, x, y, r, full, k = 1) {
  const b = full ? 1.45 : 1;
  fillP(g, LUME.halo + (0.14 * b * k).toFixed(2) + ')', () => g.arc(x, y, r * 3 * b, 0, TAU));
  fillP(g, LUME.halo + (0.32 * k).toFixed(2) + ')', () => g.arc(x, y, r * 1.7, 0, TAU));
  fillP(g, LUME.light, () => g.arc(x, y, r, 0, TAU));
  fillP(g, LUME.core, () => g.arc(x - r * 0.25, y - r * 0.25, r * 0.45, 0, TAU));
}
// Scales inside the current clip: rows of small arcs.
function scales(g, x0, y0, x1, y1, d, col, w) {
  for (let y = y0, row = 0; y < y1; y += d * 0.62, row++) strokeP(g, col, w, () => {
    for (let x = x0 + (row % 2) * d * 0.5; x < x1; x += d) {
      g.moveTo(x - d * 0.5, y);
      g.quadraticCurveTo(x, y + d * 0.55, x + d * 0.5, y);
    }
  });
}
// A barnacle: a cone of plates with a dark slit on top.
function barnacle(g, x, y, r, lw = 0.6) {
  inked(g, ABYSS.barn, () => {
    g.moveTo(x - r, y + r * 0.5);
    g.lineTo(x - r * 0.55, y - r * 0.5);
    g.lineTo(x + r * 0.55, y - r * 0.5);
    g.lineTo(x + r, y + r * 0.5);
    g.closePath();
  }, lw);
  fillP(g, ABYSS.barnD, () => g.ellipse(x, y - r * 0.45, r * 0.42, r * 0.16, 0, 0, TAU));
  strokeP(g, 'rgba(0,0,0,.35)', lw * 0.6, () => {
    g.moveTo(x - r * 0.2, y - r * 0.3);
    g.lineTo(x - r * 0.35, y + r * 0.45);
    g.moveTo(x + r * 0.25, y - r * 0.3);
    g.lineTo(x + r * 0.4, y + r * 0.45);
  });
}
// A spine: a tapered bone from p along angle a, bent by `bend`, its tip pale.
function spineAt(g, p, a, len, w, bend, lw = 1) {
  const q = [p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len];
  const c = [lerp(p[0], q[0], 0.5) + Math.cos(a + PI / 2) * len * bend, lerp(p[1], q[1], 0.5) + Math.sin(a + PI / 2) * len * bend];
  const n = [Math.cos(a + PI / 2) * w, Math.sin(a + PI / 2) * w];
  inked(g, ABYSS.spine, () => {
    g.moveTo(p[0] + n[0], p[1] + n[1]);
    g.quadraticCurveTo(c[0] + n[0] * 0.5, c[1] + n[1] * 0.5, q[0], q[1]);
    g.quadraticCurveTo(c[0] - n[0] * 0.5, c[1] - n[1] * 0.5, p[0] - n[0], p[1] - n[1]);
    g.closePath();
  }, lw);
  strokeP(g, ABYSS.spineD, w * 0.5, () => {
    g.moveTo(p[0], p[1]);
    g.quadraticCurveTo(lerp(p[0], c[0], 0.8), lerp(p[1], c[1], 0.8), lerp(p[0], q[0], 0.45), lerp(p[1], q[1], 0.45));
  });
  return { q, c };
}

// The Angler Hood: the head of a deep fish worn as a hood. A crest of spines down the crown with torn webbing between, a dead frosted eye
// with a gold ring at the temple, gill slits behind it, a knobbed brow ridge whose fangs hang down in front of his face, and from the crown
// the rod: jointed, arched forward, its lure glowing over his brow.
function anglerHood(g, rx, ry, s) {
  const full = fullSet() === 'leviathan';
  // The crest: webbing first, then the spines over it.
  const base = [[-rx * 0.98, -ry * 0.46], [-rx * 0.78, -ry * 0.86], [-rx * 0.38, -ry * 1.08], [rx * 0.06, -ry * 1.14], [rx * 0.46, -ry * 1.02]];
  const tips = [];
  base.forEach(([x, y], i) => {
    const a = -PI / 2 - 0.95 + i * 0.12;
    const len = ry * (0.62 + (i === 2 ? 0.34 : i === 1 || i === 3 ? 0.2 : 0.02));
    tips.push([x + Math.cos(a) * len, y + Math.sin(a) * len]);
  });
  inked(g, ABYSS.web, () => {
    g.moveTo(base[0][0], base[0][1]);
    for (let i = 0; i < tips.length; i++) {
      g.lineTo(tips[i][0], tips[i][1]);
      if (i < tips.length - 1) {
        // A tear between each pair of spines.
        const m = mid(tips[i], tips[i + 1]);
        const b = mid(base[i], base[i + 1]);
        g.lineTo(lerp(m[0], b[0], 0.45 + (i % 2) * 0.15), lerp(m[1], b[1], 0.45 + (i % 2) * 0.15));
      }
    }
    g.lineTo(base[base.length - 1][0], base[base.length - 1][1]);
    g.closePath();
  }, 1);
  base.forEach((p, i) => {
    const a = Math.atan2(tips[i][1] - p[1], tips[i][0] - p[0]);
    spineAt(g, p, a, Math.hypot(tips[i][0] - p[0], tips[i][1] - p[1]) + ry * 0.08, 0.95 * s, -0.08, 0.8);
  });
  // The rod, behind the hood where it roots: three bone joints arched forward, a filament from the tip down to the lure.
  const r0 = [rx * 0.28, -ry * 0.94];
  const r1 = [rx * 0.86, -ry * 1.72];
  const r2 = [rx * 1.62, -ry * 1.6];
  const r3 = [rx * 1.86, -ry * 1.02];
  for (const [c, w] of [[INK, 2.1], [ABYSS.spineD, 1.1]]) strokeP(g, c, w * s, () => {
    g.moveTo(r0[0], r0[1]);
    g.quadraticCurveTo(rx * 0.42, -ry * 1.5, r1[0], r1[1]);
    g.quadraticCurveTo(rx * 1.3, -ry * 1.92, r2[0], r2[1]);
    g.lineTo(r3[0], r3[1] - ry * 0.18);
  });
  strokeP(g, ABYSS.spine, 0.6 * s, () => {
    g.moveTo(r0[0] + 0.4 * s, r0[1] - 0.4 * s);
    g.quadraticCurveTo(rx * 0.44, -ry * 1.52, r1[0], r1[1] - 0.5 * s);
    g.quadraticCurveTo(rx * 1.3, -ry * 1.96, r2[0], r2[1] - 0.4 * s);
  });
  for (const q of [r1, r2, [rx * 0.5, -ry * 1.46], [rx * 1.24, -ry * 1.84]]) inked(g, ABYSS.spine, () => g.arc(q[0], q[1], 0.85 * s, 0, TAU), 0.6);
  // The shell: the fish's skull and cheeks over his head and the back of his neck.
  const shell = () => {
    g.moveTo(-rx * 1.14, ry * 0.62);
    g.quadraticCurveTo(-rx * 1.26, -ry * 0.4, -rx * 0.78, -ry * 0.98);
    g.quadraticCurveTo(-rx * 0.1, -ry * 1.34, rx * 0.66, -ry * 1.0);
    g.quadraticCurveTo(rx * 1.12, -ry * 0.62, rx * 1.2, -ry * 0.06);
    g.lineTo(rx * 0.3, ry * 0.02);
    g.quadraticCurveTo(-rx * 0.42, ry * 0.0, -rx * 0.52, ry * 0.58);
    g.closePath();
  };
  inked(g, ABYSS.hide, shell, 1.8);
  clipTo(g, shell, () => {
    scales(g, -rx * 1.3, -ry * 1.3, rx * 1.3, ry * 0.7, rx * 0.28, ABYSS.scale, 0.55 * s);
    fillP(g, 'rgba(0,0,0,.36)', () => g.ellipse(-rx * 1.1, ry * 0.1, rx * 0.5, ry * 0.9, 0, 0, TAU));
    fillP(g, 'rgba(160,230,215,.07)', () => g.ellipse(rx * 0.2, -ry * 0.9, rx * 0.7, ry * 0.22, -0.2, 0, TAU));
    // Gill slits behind the eye.
    for (let k = 0; k < 3; k++) {
      const x = -rx * (0.62 + k * 0.17);
      const gill = () => {
        g.moveTo(x, -ry * 0.18);
        g.quadraticCurveTo(x - rx * 0.12, ry * 0.12, x + rx * 0.02, ry * 0.44);
      };
      strokeP(g, INK, 1.3 * s, gill);
      strokeP(g, 'rgba(120,30,36,.8)', 0.5 * s, gill);
    }
  });
  strokeP(g, ABYSS.hideL, 0.7 * s, () => {
    g.moveTo(-rx * 0.7, -ry * 0.98);
    g.quadraticCurveTo(-rx * 0.1, -ry * 1.3, rx * 0.62, -ry * 0.98);
  });
  // Wet: hard little glints where the hide curves to the light.
  for (const [x, y, w] of [[0.1, -1.06, 0.16], [0.7, -0.76, 0.1], [-0.62, -0.86, 0.08]]) fillP(g, 'rgba(235,255,250,.5)', () => g.ellipse(rx * x, ry * y, rx * w, ry * 0.035, -0.3, 0, TAU));
  // The dead eye: frosted, ringed in gold.
  inked(g, ABYSS.gold, () => g.arc(-rx * 0.26, -ry * 0.48, rx * 0.21, 0, TAU), 1);
  fillP(g, '#c9d3cf', () => g.arc(-rx * 0.26, -ry * 0.48, rx * 0.15, 0, TAU));
  fillP(g, 'rgba(90,110,110,.55)', () => g.arc(-rx * 0.24, -ry * 0.46, rx * 0.08, 0, TAU));
  fillP(g, 'rgba(255,255,255,.8)', () => g.arc(-rx * 0.31, -ry * 0.54, rx * 0.04, 0, TAU));
  // The brow ridge: knobbed bone over his eyes, a barnacle on it, and the upper fangs hanging from its front in front of his face.
  const ridge = () => {
    g.moveTo(rx * 0.0, -ry * 0.1);
    g.quadraticCurveTo(rx * 0.6, -ry * 0.3, rx * 1.3, -ry * 0.14);
    g.lineTo(rx * 1.24, ry * 0.12);
    g.quadraticCurveTo(rx * 0.6, ry * 0.0, rx * 0.04, ry * 0.12);
    g.closePath();
  };
  inked(g, ABYSS.hideD, ridge, 1.3);
  for (const [x, y] of [[rx * 0.36, -ry * 0.12], [rx * 0.74, -ry * 0.16], [rx * 1.08, -ry * 0.1]]) fillP(g, ABYSS.hideL, () => g.ellipse(x, y, rx * 0.09, ry * 0.05, 0, 0, TAU));
  barnacle(g, rx * 0.5, -ry * 0.26, rx * 0.11, 0.5);
  for (const [x, len, tilt] of [[0.86, 0.36, -0.08], [1.0, 0.5, -0.12], [1.15, 0.4, -0.18]]) fang(g, rx * x, ry * 0.08, ry * len, tilt, 0.85 * s, 1);
  // The lure: a filament down from the rod's tip to the bulb, three short feelers off it, the cold light.
  strokeP(g, 'rgba(200,255,235,.55)', 0.5 * s, () => {
    g.moveTo(r3[0], r3[1] - ry * 0.18);
    g.lineTo(r3[0], r3[1]);
  });
  const e = [r3[0], r3[1] + ry * 0.12];
  // Its glow: a soft falloff, wider and brighter on the full set.
  const R = ry * (full ? 0.62 : 0.46);
  const gl = g.createRadialGradient(e[0], e[1], 0, e[0], e[1], R);
  gl.addColorStop(0, LUME.halo + (full ? '.42)' : '.3)'));
  gl.addColorStop(0.45, LUME.halo + (full ? '.16)' : '.1)'));
  gl.addColorStop(1, LUME.halo + '0)');
  fillP(g, gl, () => g.arc(e[0], e[1], R, 0, TAU));
  inked(g, '#2b4a44', () => g.ellipse(e[0], e[1], rx * 0.17, ry * 0.2, 0, 0, TAU), 0.9);
  lume(g, e[0], e[1] + ry * 0.03, rx * 0.1, full, 1.2);
  for (const da of [-0.5, 0, 0.5]) strokeP(g, 'rgba(160,255,225,.6)', 0.4 * s, () => {
    g.moveTo(e[0], e[1] + ry * 0.18);
    g.quadraticCurveTo(e[0] + da * rx * 0.2, e[1] + ry * 0.36, e[0] + da * rx * 0.34, e[1] + ry * 0.44);
  });
}
// A needle fang from a base point: up (dir -1) or down (dir 1) by len, curved inward (back, -x) by tilt.
function fang(g, x, y, len, tilt, w, dir) {
  const tip = [x + len * tilt * 2, y + len * dir];
  inked(g, ABYSS.tooth, () => {
    g.moveTo(x - w, y);
    g.quadraticCurveTo(x - w * 0.3 + len * tilt, y + len * dir * 0.6, tip[0], tip[1]);
    g.quadraticCurveTo(x + w * 0.5 + len * tilt, y + len * dir * 0.5, x + w, y);
    g.closePath();
  }, 0.55);
  strokeP(g, 'rgba(255,255,255,.55)', w * 0.35, () => {
    g.moveTo(x - w * 0.3, y + len * dir * 0.1);
    g.lineTo(lerp(x, tip[0], 0.6) - w * 0.2, lerp(y, tip[1], 0.6));
  });
}
// The Needle Maw: the fish's lower jaw slung under his face, jutting past it, its needle teeth standing up in front of his mouth, barbels
// trailing from the chin with cold lights at their ends.
function needleMaw(g, rx, ry, s) {
  const full = fullSet() === 'leviathan';
  // Barbels first, behind the jaw.
  for (const [x0, bx, by, k] of [[0.5, -0.1, 1.9, 1], [0.9, 0.35, 2.0, 0.8]]) {
    const b = () => {
      g.moveTo(rx * x0, ry * 1.2);
      g.quadraticCurveTo(rx * (x0 - 0.2), ry * 1.7, rx * bx, ry * by);
    };
    strokeP(g, INK, 1.6 * s, b);
    strokeP(g, ABYSS.hide, 0.7 * s, b);
    lume(g, rx * bx, ry * by, 0.45 * s * k, full);
  }
  const jaw = () => {
    g.moveTo(-rx * 0.62, ry * 0.56);
    g.quadraticCurveTo(rx * 0.3, ry * 0.7, rx * 1.52, ry * 0.42);
    g.lineTo(rx * 1.5, ry * 0.7);
    g.lineTo(rx * 1.3, ry * 1.06);
    g.lineTo(rx * 1.04, ry * 1.18);
    g.lineTo(rx * 0.3, ry * 1.3);
    g.quadraticCurveTo(-rx * 0.4, ry * 1.28, -rx * 0.62, ry * 0.56);
    g.closePath();
  };
  // The gum along the lip, then the lower fangs standing up from it (behind the lip), then the jaw itself.
  strokeP(g, ABYSS.gum, 1.6 * s, () => {
    g.moveTo(-rx * 0.2, ry * 0.64);
    g.quadraticCurveTo(rx * 0.4, ry * 0.72, rx * 1.48, ry * 0.46);
  });
  for (const [x, len, tilt] of [[0.62, 0.3, -0.1], [0.82, 0.46, -0.14], [0.98, 0.36, -0.1], [1.14, 0.6, -0.2], [1.32, 0.42, -0.16], [1.46, 0.3, -0.12]]) fang(g, rx * x, ry * (0.66 - (x - 0.6) * 0.22), ry * len, tilt, 0.85 * s, -1);
  inked(g, ABYSS.hide, jaw, 1.6);
  clipTo(g, jaw, () => {
    scales(g, -rx, ry * 0.5, rx * 1.6, ry * 1.5, rx * 0.24, ABYSS.scale, 0.5 * s);
    fillP(g, ABYSS.bellyD, () => g.ellipse(rx * 0.5, ry * 1.42, rx * 1.1, ry * 0.3, -0.05, 0, TAU));
    fillP(g, 'rgba(0,0,0,.35)', () => g.rect(-rx, ry * 0.4, rx * 0.6, ry));
  });
  strokeP(g, ABYSS.hideL, 0.6 * s, () => {
    g.moveTo(-rx * 0.4, ry * 0.62);
    g.quadraticCurveTo(rx * 0.3, ry * 0.74, rx * 1.48, ry * 0.46);
  });
  // The jaw's hinge ridge and a seam of bone along its lower edge.
  strokeP(g, 'rgba(0,0,0,.5)', 0.8 * s, () => {
    g.moveTo(-rx * 0.3, ry * 0.8);
    g.quadraticCurveTo(-rx * 0.1, ry * 1.06, rx * 0.2, ry * 1.18);
  });
  strokeP(g, ABYSS.spineD, 0.7 * s, () => {
    g.moveTo(rx * 0.3, ry * 1.24);
    g.lineTo(rx * 1.02, ry * 1.12);
    g.lineTo(rx * 1.26, ry * 1.0);
  });
}
// The Barnacle Hide: black-green fish-hide with a pale belly in plates, a line of lights down the flank, barnacles crusted on the near
// shoulder, a kelp rope round the waist tied with a bone toggle capped in gold; a torn fin trails from the small of his back (finLive).
function hideUnder(g, P) {
  const B = O.bot;
  // Short torn fin strips over the hips, the back ones darker.
  for (let k = 0; k < 5; k++) {
    const x = -B - 0.6 + k * B * 0.42;
    inked(g, k % 2 ? ABYSS.hideD : ABYSS.web, () => {
      g.moveTo(x, -2);
      g.lineTo(x + B * 0.46, -2);
      g.lineTo(x + B * 0.34, 4.6 + (k % 3));
      g.lineTo(x + B * 0.18, 3.2 + (k % 2) * 1.6);
      g.lineTo(x + 0.2, 5 - (k % 2));
      g.closePath();
    }, 0.9);
  }
  void P;
}
function hideIn(g, P) {
  const T = O.torso;
  const B = O.bot;
  const full = fullSet() === 'leviathan';
  clipTo(g, () => g.rect(-B - 4, -T - 4, B * 2 + 10, T + 6), () => scales(g, -B - 3, -T, B + 4, 0, 2.2, ABYSS.scale, 0.45));
  // The belly: pale plates down the front.
  for (let k = 0; k < 5; k++) {
    const y = -T + 1.2 + k * 2.5;
    inked(g, k % 2 ? ABYSS.bellyD : ABYSS.belly, () => g.roundRect(B * 0.18 - k * 0.1, y, B * 1.2 + 1, 2.2, 1), 0.7);
  }
  // The lateral line: lights from the shoulder down to the hip.
  for (let k = 0; k < 6; k++) lume(g, -B * 0.42 + k * 0.6, -T + 2 + k * 2.2, 0.42, full, 0.9);
  void P;
}
function hideFront(g, P) {
  const B = O.bot;
  // The kelp rope: two twisted strands, the toggle.
  for (let k = 0; k < 2; k++) corded(g, ABYSS.kelp, 1, () => {
    g.moveTo(-B - 0.6, -2.4 + k * 1.2);
    g.quadraticCurveTo(0, -1.6 + k * 1.2, B + 1.4, -2.6 + k * 1.2);
  });
  for (let x = -B; x < B + 1; x += 1.6) strokeP(g, ABYSS.kelpL, 0.4, () => {
    g.moveTo(x, -2.6);
    g.lineTo(x + 0.6, -0.8);
  });
  inked(g, ABYSS.spine, () => g.roundRect(B * 0.4, -3.4, 1.6, 4.6, 0.7), 0.7);
  fillP(g, ABYSS.gold, () => g.rect(B * 0.4, -3.4, 1.6, 0.9));
  fillP(g, ABYSS.gold, () => g.rect(B * 0.4, 0.3, 1.6, 0.9));
  void P;
}
function hideSleeve(g, S, Ar, near) {
  const full = fullSet() === 'leviathan';
  const c = near ? ABYSS.hide : ABYSS.hideD;
  // The fin frill along the back of the forearm, under the sleeve.
  along(g, Ar.j, Ar.e, (l) => {
    const pts = [];
    for (let k = 0; k <= 4; k++) pts.push([l * (0.1 + k * 0.18), 3 + (k % 2 ? 2.6 : 3.6) - k * 0.2]);
    inked(g, ABYSS.web, () => {
      g.moveTo(l * 0.06, 1.6);
      for (const q of pts) g.lineTo(q[0], q[1]);
      g.lineTo(l * 0.86, 1.6);
      g.closePath();
    }, 0.8);
    for (const q of pts) strokeP(g, near ? ABYSS.spine : ABYSS.spineD, 0.45, () => {
      g.moveTo(q[0] - 0.6, 1.4);
      g.lineTo(q[0], q[1]);
    });
  });
  for (const [col, lw] of [[INK, 6.2], [c, 4.6]]) strokeP(g, col, lw, () => {
    g.moveTo(S[0], S[1]);
    g.lineTo(Ar.j[0], Ar.j[1]);
    g.lineTo(Ar.e[0], Ar.e[1]);
  });
  along(g, S, Ar.e, (l) => {
    for (let x = 1.4; x < l - 1; x += 1.8) strokeP(g, ABYSS.scale, 0.45, () => {
      g.moveTo(x - 0.9, -1.4);
      g.quadraticCurveTo(x, -0.2, x + 0.9, -1.4);
    });
    if (near) strokeP(g, ABYSS.hideL, 0.45, () => {
      g.moveTo(1, -2);
      g.lineTo(l - 1, -2);
    });
  });
  if (near) {
    // Barnacles crusting the shoulder, one light among them.
    const q = mid(S, Ar.j, 0.22);
    barnacle(g, q[0] - 1.4, q[1] - 1.2, 1.3, 0.5);
    barnacle(g, q[0] + 1, q[1] - 0.4, 1.0, 0.5);
    barnacle(g, q[0] - 0.2, q[1] + 1.2, 0.8, 0.45);
    lume(g, q[0] + 0.6, q[1] + 0.8, 0.35, full, 0.8);
  }
}
// Webbed claw gloves: three hooked claws past the knuckles.
function webClaw(g, Ar, near) {
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, near ? ABYSS.hideD : ABYSS.web, () => g.roundRect(l - 3.2, -2.6, 3.2, 5.2, 1), 0.7);
    for (const y of [-1.6, 0, 1.6]) {
      inked(g, ABYSS.tooth, () => {
        g.moveTo(l - 0.4, y - 0.5);
        g.quadraticCurveTo(l + 2, y - 0.6, l + 2.6, y + 0.9);
        g.quadraticCurveTo(l + 1.4, y + 0.2, l - 0.4, y + 0.5);
        g.closePath();
      }, 0.4);
    }
  });
}
// The Reef Talons: hide legs scaled down the shin, barnacles at the knee, a fin frill down the calf, and feet like a fish's claws: three
// talons webbed together.
function reefLeg(g, hip, L, ang, near) {
  const full = fullSet() === 'leviathan';
  const c = near ? ABYSS.hide : ABYSS.hideD;
  // The calf frill, behind the leg.
  along(g, L.j, L.e, (l) => {
    const pts = [];
    for (let k = 0; k <= 4; k++) pts.push([l * (0.08 + k * 0.2), -(3.2 + (k % 2 ? 2.2 : 3.2) - k * 0.3)]);
    inked(g, ABYSS.web, () => {
      g.moveTo(l * 0.04, -1.8);
      for (const q of pts) g.lineTo(q[0], q[1]);
      g.lineTo(l * 0.9, -1.8);
      g.closePath();
    }, 0.8);
    for (const q of pts) strokeP(g, ABYSS.spine, 0.45, () => {
      g.moveTo(q[0] - 0.4, -1.6);
      g.lineTo(q[0], q[1]);
    });
  });
  for (const [col, lw] of [[INK, 7.4], [c, 5.6]]) strokeP(g, col, lw, () => {
    g.moveTo(hip[0], hip[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(L.e[0], L.e[1]);
  }, 'butt');
  fillP(g, c, () => g.arc(L.j[0], L.j[1], 2.8, 0, TAU));
  along(g, hip, L.e, (l) => {
    for (let x = 2; x < l - 1; x += 2.2) strokeP(g, ABYSS.scale, 0.5, () => {
      g.moveTo(x - 1.1, -1.8);
      g.quadraticCurveTo(x, -0.2, x + 1.1, -1.8);
      g.moveTo(x, 0.6);
      g.quadraticCurveTo(x + 1.1, 2.2, x + 2.2, 0.6);
    });
  });
  if (near) {
    barnacle(g, L.j[0] + 1.2, L.j[1] - 0.6, 1.2, 0.5);
    barnacle(g, L.j[0] + 0.2, L.j[1] + 1.4, 0.8, 0.45);
    lume(g, L.j[0] - 0.8, L.j[1] + 0.2, 0.38, full, 0.8);
  }
  talonFoot(g, L.e, ang, near);
}
function talonFoot(g, a, ang, near) {
  const [Lb, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  const col = near ? ABYSS.hide : ABYSS.hideD;
  // The web between the talons, then the foot, then the talons.
  inked(g, ABYSS.web, () => {
    g.moveTo(Lb * 0.3, -h * 0.3);
    g.lineTo(Lb * 1.12, h * 0.1);
    g.lineTo(Lb * 1.02, h * 0.46);
    g.lineTo(Lb * 0.3, h * 0.44);
    g.closePath();
  }, 0.9);
  inked(g, col, () => {
    g.moveTo(-Lb * 0.36, -h * 0.66);
    g.lineTo(Lb * 0.16, -h * 0.66);
    g.quadraticCurveTo(Lb * 0.4, -h * 0.2, Lb * 0.66, -h * 0.1);
    g.lineTo(Lb * 0.7, h * 0.4);
    g.lineTo(-Lb * 0.4, h * 0.4);
    g.closePath();
  }, 1.4);
  if (near) strokeP(g, ABYSS.hideL, 0.5, () => {
    g.moveTo(-Lb * 0.2, -h * 0.5);
    g.lineTo(Lb * 0.14, -h * 0.5);
  });
  for (const [y, k] of [[-h * 0.18, 0.9], [h * 0.12, 1.05], [h * 0.38, 0.85]]) inked(g, ABYSS.tooth, () => {
    g.moveTo(Lb * 0.6, y - 0.7);
    g.quadraticCurveTo(Lb * (0.6 + 0.36 * k), y - 0.8, Lb * (0.64 + 0.44 * k), y + 1.2);
    g.quadraticCurveTo(Lb * (0.6 + 0.26 * k), y + 0.4, Lb * 0.6, y + 0.7);
    g.closePath();
  }, 0.5);
  // A spur at the heel.
  inked(g, ABYSS.tooth, () => {
    g.moveTo(-Lb * 0.36, -h * 0.1);
    g.lineTo(-Lb * 0.64, h * 0.1);
    g.lineTo(-Lb * 0.36, h * 0.24);
    g.closePath();
  }, 0.5);
  g.restore();
}
// The Abyss Spine: a ridge of tall spines up the back above his shoulders, webbed, and bone plates down the spine (baked here); three
// tentacles drift from the small of his back (tentacleLive).
function spineBack(g, P, r) {
  const T = O.torso;
  const B = O.bot;
  const full = fullSet() === 'leviathan';
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  const roots = [[-B - 0.6, -T * 0.3], [-B - 0.2, -T * 0.6], [-O.top - 0.8, -T * 0.86], [-O.top + 0.6, -T - 0.6]];
  const ang = [-2.5, -2.3, -2.05, -1.85];
  const len = [10, 15, 19, 14];
  const tipsAt = roots.map((p, i) => [p[0] + Math.cos(ang[i]) * len[i], p[1] + Math.sin(ang[i]) * len[i]]);
  inked(g, ABYSS.web, () => {
    g.moveTo(roots[0][0], roots[0][1]);
    for (let i = 0; i < roots.length; i++) {
      g.lineTo(tipsAt[i][0], tipsAt[i][1]);
      if (i < roots.length - 1) {
        const m = mid(tipsAt[i], tipsAt[i + 1]);
        const b = mid(roots[i], roots[i + 1]);
        g.lineTo(lerp(m[0], b[0], 0.5), lerp(m[1], b[1], 0.5));
      }
    }
    g.lineTo(roots[roots.length - 1][0], roots[roots.length - 1][1]);
    g.closePath();
  }, 1.1);
  clipTo(g, () => {
    g.moveTo(roots[0][0], roots[0][1]);
    for (const q of tipsAt) g.lineTo(q[0], q[1]);
    g.lineTo(roots[roots.length - 1][0], roots[roots.length - 1][1]);
    g.closePath();
  }, () => {
    for (let i = 0; i < roots.length - 1; i++) strokeP(g, ABYSS.webL, 0.4, () => {
      g.moveTo(mid(roots[i], roots[i + 1])[0], mid(roots[i], roots[i + 1])[1]);
      g.lineTo(mid(tipsAt[i], tipsAt[i + 1])[0], mid(tipsAt[i], tipsAt[i + 1])[1]);
    });
  });
  roots.forEach((p, i) => spineAt(g, p, ang[i], len[i] + 1, 1.3, -0.06, 1));
  // Bone plates down the back.
  for (let k = 0; k < 4; k++) {
    const y = -T + 1 + k * 3.2;
    inked(g, ABYSS.spine, () => g.ellipse(-B - 0.6 + k * 0.2, y, 1.6, 1.2, 0.3, 0, TAU), 0.7);
  }
  lume(g, roots[2][0] + 1, roots[2][1] + 1.6, 0.45, full, 0.8);
  g.restore();
}
// The tentacles: three from the small of his back, drifting behind him and curling at their tips, a row of lights under each.
function tentacleLive(g, P, r) {
  const B = O.bot;
  const full = fullSet() === 'leviathan';
  rigid(g, 'tentacle', hipPt(P, r, -B - 1.2, -3), 160, (h, sw, st) => {
    h.rotate(P.lean);
    const back = clamp(sw, -0.8, 1.2);
    for (const [a0, n, len, w, k] of [[PI * 0.7, 8, 2.1, 3.6, 0], [PI * 0.84, 9, 2.3, 4.2, 1.3], [PI * 0.58, 7, 2, 3, 2.6]]) {
      // Drift: rest angle eased back by the run, a slow wave down the length, the last links curling up.
      const L = [[0, 0]];
      let [x, y] = [0, 0];
      for (let i = 1; i <= n; i++) {
        const t = i / n;
        const b = a0 + back * 0.4 * t + Math.sin(st.ph * 0.6 - i * 0.7 - k) * (0.2 + 0.24 * t) + (t > 0.5 ? (t - 0.5) * 3.4 : 0);
        x += Math.cos(b) * len;
        y += Math.sin(b) * len;
        L.push([x, y]);
      }
      const rib = ribbonPts(L, w, 0.6);
      inked(h, ABYSS.hide, () => poly(h, rib), 1.1);
      strokeP(h, ABYSS.hideL, 0.4, () => poly(h, ribbonPts(L, w * 0.5, 0.2).slice(0, n + 1)));
      for (let i = 2; i < n - 1; i += 2) lume(h, L[i][0], L[i][1] + w * 0.22 * (1 - i / n), 0.32 * (1 - i / n * 0.5), full, 0.75);
    }
  }, 40, 5);
}
// The torn fin from the small of his back: a membrane on bone rays, trailing.
function finLive(g, P, r) {
  const B = O.bot;
  rigid(g, 'fin', hipPt(P, r, -B - 0.4, -1), 200, (h, sw, st) => {
    h.rotate(P.lean);
    const back = clamp(sw, -0.6, 1);
    const rays = [];
    for (let k = 0; k < 3; k++) {
      const a0 = PI * (0.54 + k * 0.08) + back * 0.5;
      rays.push(chainPts([k * -0.5, k * 0.8], a0, 4, 2.2 + k * 0.3, st.ph * 0.8 - k * 0.5, 0.16));
    }
    const path = () => {
      h.moveTo(rays[0][0][0], rays[0][0][1]);
      for (const p of rays[0]) h.lineTo(p[0], p[1]);
      for (let k = 1; k < rays.length; k++) {
        const e = rays[k][rays[k].length - 1];
        const pe = rays[k - 1][rays[k - 1].length - 1];
        // The torn edge: a notch between ray ends.
        h.lineTo(lerp(pe[0], e[0], 0.5) + (k % 2 ? 1 : -0.6), lerp(pe[1], e[1], 0.5) - 1.4);
        h.lineTo(e[0], e[1]);
      }
      const last = rays[rays.length - 1];
      for (let i = last.length - 1; i >= 0; i--) h.lineTo(last[i][0], last[i][1]);
      h.closePath();
    };
    inked(h, ABYSS.web, path, 1);
    for (const ray of rays) strokeP(h, ABYSS.spineD, 0.5, () => poly(h, ray));
  }, 60, 7);
}

// ==================================================================================================================================
// THE WRAITH (Dec 15, for wg003: "something that will look similar to shade"; earned by beating Shade on Legend). Shade's own cloth worn
// his way: the deep slate hood with its peak pulled up and back and nothing inside it but two pale eyes and his gold eyepiece, a pale veil
// wound over the mouth, a cuirass of lames with throwing knives on the chest strap and dark vials on the belt, a plated near shoulder,
// cross-bound bracers and shins, soft strapped boots, and a ragged pall to the boot tops with her short blade across the small of his back.
// Her slate and pale; his metal is gold where hers is silver. All five: the eyes burn brighter and shadow curls off the pall's hem.
// References: Shade (shade.js: shadeHead, cloak, pauldron, softBoot, vial, knife, shortBlade). Original: looks, names and lines mine.
// ==================================================================================================================================
const WR8 = { cloth: '#3a4556', clothL: '#55647a', clothD: '#222b38', far: '#2a3342', deep: '#151b25', void: '#05070b', plate: '#566175', plateD: '#2a3442', plateL: 'rgba(190,204,222,.3)', pale: '#c2cad6', paleD: '#727c8b', paleLine: 'rgba(50,60,74,.5)', wrap: '#8a95a6', wrapD: '#5c6676', leather: '#3b2c21', leatherL: '#6a4e36', steel: '#c9d1dc', steelD: '#8e99a8', gold: '#d4a548', goldL: '#f0cf7a', goldD: '#8a6a2e', eye: '#d7f4ff', rim: 'rgba(178,192,212,.55)' };
const lin = (g, x0, y0, x1, y1, a, b) => {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, a);
  gr.addColorStop(1, b);
  return gr;
};
// What his face is doing, for the eyes inside the hood (sniper.js drawHead tells us before it draws).
let FACE = ['calm', false, 0];
export const seeFace = (f, blink, look) => (FACE = [f, !!blink, look || 0]);
// The hood's opening, toward the way he faces: centre and radii.
const opening = (rx, ry) => [rx * 0.24 + FACE[2] * rx * 0.06, ry * 0.36, rx * 0.8, ry * 0.86];
// Pale eyes in the dark at his own eyes' places, a soft cold glint round them; squinting, blinking, out cold or hurt as his face is.
function wraithEyes(g, rx, ry, s) {
  const [f, blink, look] = FACE;
  const full = fullSet() === 'wraith';
  const lx = look * rx * 0.1;
  const pts = [[-rx * 0.06 + lx, ry * 0.42, 1], [rx * 0.46 + lx, ry * 0.42, 0.86]];
  const ko = f === 'ko' || f === 'coldKo';
  const shut = blink || f === 'shut';
  const sq = { effort: 0.5, grit: 0.6, angry: 0.62, cold: 0.62, focus: 0.8 }[f] ?? 1;
  if (!ko && !shut) for (const [x, y] of pts) {
    const R = (full ? 4.6 : 3.6) * s;
    const gl = g.createRadialGradient(x, y, 0, x, y, R);
    gl.addColorStop(0, `rgba(215,244,255,${full ? 0.34 : 0.22})`);
    gl.addColorStop(1, 'rgba(215,244,255,0)');
    fillP(g, gl, () => g.arc(x, y, R, 0, TAU));
  }
  g.fillStyle = WR8.eye;
  g.strokeStyle = WR8.eye;
  g.lineCap = 'round';
  for (const [i, [x, y, w]] of pts.entries()) {
    g.beginPath();
    if (ko) {
      g.lineWidth = 0.7 * s;
      for (let a = 0; a < 3.2 * PI; a += 0.25) g.lineTo(x + Math.cos(a) * a * 0.21 * s, y + Math.sin(a) * a * 0.21 * s);
      g.stroke();
    } else if (f === 'hurt') {
      const d = i === 0 ? 1 : -1;
      g.lineWidth = 1 * s;
      g.moveTo(x - d * 1.2 * s, y - 1.4 * s);
      g.lineTo(x + d * 1 * s, y);
      g.lineTo(x - d * 1.2 * s, y + 1.4 * s);
      g.stroke();
    } else if (shut) {
      g.lineWidth = 0.9 * s;
      g.moveTo(x - 1.4 * s * w, y);
      g.quadraticCurveTo(x, y + 1 * s, x + 1.4 * s * w, y);
      g.stroke();
    } else {
      // An angry squint slants down toward the middle; the rest only squash.
      const tilt = f === 'angry' || f === 'cold' || f === 'grit' ? (i === 0 ? 0.35 : -0.35) : 0;
      g.ellipse(x, y, 1.15 * s * w, 2 * s * sq, tilt, 0, TAU);
      g.fill();
    }
  }
}
// The Hollow Hood: Shade's hood cut to his head. Deep slate cloth, the peak pulled up and back with its tip gone limp, the crown seam
// stitched in gold, a rolled rim round an opening with nothing in it: the dark, his two pale eyes, and the gold of his eyepiece.
function hollowHood(g, rx, ry, s) {
  const look = FACE[2];
  const hood = () => {
    g.moveTo(-rx * 1.12, ry * 0.95);
    g.bezierCurveTo(-rx * 1.32, -ry * 0.2, -rx * 1.05, -ry * 1.05, -rx * 0.35, -ry * 1.3);
    g.quadraticCurveTo(-rx * 0.3, -ry * 1.62, -rx * 0.52, -ry * 1.78);
    g.quadraticCurveTo(-rx * 0.05, -ry * 1.66, rx * 0.12, -ry * 1.36);
    g.bezierCurveTo(rx * 0.95, -ry * 1.2, rx * 1.26, -ry * 0.5, rx * 1.2, ry * 0.4);
    g.quadraticCurveTo(rx * 1.14, ry * 1.02, rx * 0.7, ry * 1.14);
    g.quadraticCurveTo(0, ry * 1.27, -rx * 1.12, ry * 0.95);
    g.closePath();
  };
  inked(g, lin(g, -rx, -ry * 1.4, rx * 0.6, ry, WR8.clothL, WR8.clothD), hood, 1.7);
  clipTo(g, hood, () => {
    fillP(g, 'rgba(10,14,20,.38)', () => g.ellipse(-rx * 1.05, ry * 0.2, rx * 0.45, ry * 1.2, 0, 0, TAU));
    fillP(g, 'rgba(150,168,192,.16)', () => g.ellipse(-rx * 0.55, -ry * 0.72, rx * 0.4, ry * 0.5, -0.5, 0, TAU));
    fillP(g, 'rgba(10,14,20,.3)', () => g.ellipse(rx * 0.3, ry * 1.12, rx * 0.9, ry * 0.25, 0, 0, TAU));
  });
  // The seam up the crown to the peak, stitched in gold; a fold from the peak down the side.
  strokeP(g, 'rgba(12,16,24,.55)', 0.9, () => {
    g.moveTo(-rx * 0.98, ry * 0.3);
    g.quadraticCurveTo(-rx * 0.95, -ry * 0.95, -rx * 0.42, -ry * 1.4);
  });
  g.setLineDash([1.1 * s, 1.3 * s]);
  strokeP(g, 'rgba(222,178,86,.75)', 0.55 * s, () => {
    g.moveTo(-rx * 0.9, ry * 0.25);
    g.quadraticCurveTo(-rx * 0.86, -ry * 0.88, -rx * 0.36, -ry * 1.32);
  });
  g.setLineDash([]);
  strokeP(g, 'rgba(10,14,20,.45)', 1, () => {
    g.moveTo(-rx * 0.05, -ry * 1.28);
    g.quadraticCurveTo(-rx * 0.4, -ry * 0.5, -rx * 0.55, ry * 0.55);
  });
  strokeP(g, WR8.rim, 0.7 * s, () => {
    g.moveTo(-rx * 0.9, -ry * 0.95);
    g.quadraticCurveTo(-rx * 0.5, -ry * 1.3, -rx * 0.36, -ry * 1.36);
  });
  // The opening: the lining, the dark inside it, the rolled rim round it.
  const [fx, fy, ex, ey] = opening(rx, ry);
  inked(g, WR8.deep, () => g.ellipse(fx, fy, ex, ey, 0, 0, TAU), 1.2);
  fillP(g, WR8.void, () => g.ellipse(fx + rx * 0.06, fy + ry * 0.02, ex * 0.85, ey * 0.87, 0, 0, TAU));
  wraithEyes(g, rx, ry, s);
  // A mask of the set's sits over the dark (any other mask too, its ties and knot cut off behind the opening, where the hood hides them),
  // then his eyepiece: the gold is the one warm thing in there.
  const m = on('mask');
  if (m) clipTo(g, () => g.rect(fx - ex * 0.92, -ry * 4, rx * 6, ry * 8), () => maskOf(g, m, rx, ry, s));
  const mx0 = -rx * 0.06 + look * rx * 0.1;
  const my0 = ry * 0.42;
  const mr = 4.3 * s;
  fillP(g, 'rgba(150,215,255,.16)', () => g.arc(mx0, my0, mr, 0, TAU));
  strokeP(g, INK, 1.4 * s, () => g.arc(mx0, my0, mr, 0, TAU));
  strokeP(g, '#d9a440', 0.7 * s, () => g.arc(mx0, my0, mr, 0, TAU));
  fillP(g, 'rgba(255,255,255,.75)', () => g.ellipse(mx0 + mr * 0.45, my0 - mr * 0.5, 0.9 * s, 0.45 * s, -0.6, 0, TAU));
  // The rolled rim over all of it.
  strokeP(g, WR8.cloth, 2.4 * s, () => g.ellipse(fx, fy, ex, ey, 0, -3.3, 0.6));
  strokeP(g, WR8.rim, 0.8 * s, () => g.ellipse(fx, fy, ex * 1.07, ey * 1.07, 0, -2.7, -0.7));
  strokeP(g, INK, 0.9 * s, () => g.ellipse(fx, fy, ex * 0.86, ey * 0.87, 0, -3.3, 0.6));
}
// The Pale Veil: Shade's pale scarf wound up over his nose and mouth, three turns of it, knotted behind; under the hood it fills the
// bottom of the dark, so the eyes are all that's left.
function paleVeil(g, rx, ry, s) {
  const top = () => {
    g.moveTo(-rx * 1.1, ry * 0.32);
    g.quadraticCurveTo(rx * 0.1, ry * 0.88, rx * 1.16, ry * 0.64);
  };
  const body = () => {
    top();
    g.lineTo(rx * 1.3, ry * 1.4);
    g.lineTo(-rx * 1.3, ry * 1.4);
    g.closePath();
  };
  const paint = () => {
    fillP(g, lin(g, 0, ry * 0.45, 0, ry * 1.25, WR8.pale, WR8.paleD), body);
    // The turns: a line under each, lit along its top edge.
    for (const k of [0.26, 0.5]) {
      strokeP(g, WR8.paleLine, 0.9 * s, () => {
        g.moveTo(-rx * 1.1, ry * (0.32 + k));
        g.quadraticCurveTo(rx * 0.1, ry * (0.88 + k), rx * 1.2, ry * (0.64 + k * 0.9));
      });
      strokeP(g, 'rgba(240,244,250,.35)', 0.5 * s, () => {
        g.moveTo(-rx * 1.0, ry * (0.38 + k));
        g.quadraticCurveTo(rx * 0.1, ry * (0.94 + k), rx * 1.2, ry * (0.7 + k * 0.9));
      });
    }
    // A fold pulled toward the knot, and the far side in shade.
    strokeP(g, WR8.paleLine, 0.7 * s, () => {
      g.moveTo(-rx * 0.9, ry * 0.45);
      g.quadraticCurveTo(-rx * 0.3, ry * 0.9, rx * 0.1, ry * 1.25);
    });
    fillP(g, 'rgba(20,26,36,.32)', () => g.ellipse(-rx * 0.85, ry * 0.95, rx * 0.5, ry * 0.5, 0, 0, TAU));
  };
  clipTo(g, () => headPath(g, rx, ry), paint);
  if (on('cap') === 'wraith') {
    const [fx, fy, ex, ey] = opening(rx, ry);
    clipTo(g, () => g.ellipse(fx, fy, ex, ey, 0, 0, TAU), paint);
  }
  strokeP(g, INK, 1.1 * s, top);
  strokeP(g, 'rgba(244,247,251,.75)', 0.5 * s, () => {
    g.moveTo(-rx * 0.95, ry * 0.42);
    g.quadraticCurveTo(rx * 0.1, ry * 0.97, rx * 1.1, ry * 0.73);
  });
  inked(g, WR8.paleD, () => g.ellipse(-rx * 0.98, ry * 0.42, 1.7 * s, 1.4 * s, 0, 0, TAU), 0.8);
}
// The cuirass's tattered skirt: short slate strips over the hips, torn to points.
function lamesUnder(g, P) {
  const B = O.bot;
  for (let k = 0; k < 6; k++) {
    const x = -B - 1 + k * B * 0.36;
    const L = 4.2 + ((k * 7) % 4) * 0.9;
    inked(g, k % 2 ? WR8.clothD : WR8.cloth, () => {
      g.moveTo(x, -2);
      g.lineTo(x + B * 0.44, -2);
      g.lineTo(x + B * 0.36, L - 1.2);
      g.lineTo(x + B * 0.24, L - 2.4 + (k % 2));
      g.lineTo(x + B * 0.1, L);
      g.closePath();
    }, 0.9);
  }
  void P;
}
function lamesIn(g, P) {
  const T = O.torso;
  const B = O.bot;
  fillP(g, lin(g, 0, -T - 1, 0, 1, WR8.plate, WR8.plateD), () => g.rect(-B - 4, -T - 4, B * 2 + 10, T + 8));
  fillP(g, 'rgba(10,14,20,.3)', () => g.ellipse(-B, -T * 0.45, 3.5, T * 0.8, 0, 0, TAU));
  fillP(g, 'rgba(255,255,255,.09)', () => g.ellipse(O.top * 0.5, -T * 0.75, 2.2, 3.4, 0.3, 0, TAU));
  // The lames below the chest, each lapping the one under it.
  for (const y of [-T * 0.42, -T * 0.26, -T * 0.1]) {
    strokeP(g, 'rgba(12,16,24,.6)', 0.9, () => {
      g.moveTo(-B - 1, y + 0.8);
      g.lineTo(B + 1, y - 0.2);
    });
    strokeP(g, 'rgba(160,176,198,.24)', 0.5, () => {
      g.moveTo(-B - 1, y + 1.6);
      g.lineTo(B + 1, y + 0.6);
    });
  }
  void P;
}
// A throwing knife standing in its loop on the strap at 0,0: a leaf blade up, the loop below.
function throwKnife(g) {
  inked(g, WR8.steel, () => {
    g.moveTo(-0.9, 0);
    g.quadraticCurveTo(-1, -3, 0, -4.8);
    g.quadraticCurveTo(1, -3, 0.9, 0);
    g.closePath();
  }, 0.8);
  strokeP(g, 'rgba(90,100,116,.8)', 0.4, () => {
    g.moveTo(0, -0.6);
    g.lineTo(0, -4);
  });
  inked(g, WR8.leather, () => g.roundRect(-1.5, 0, 3, 1.8, 0.5), 0.8);
}
// A dark glass vial hanging off the belt at x, smoke curling in it.
function darkVial(g, x, c) {
  inked(g, '#232c38', () => {
    g.moveTo(x + 0.5, -0.4);
    g.lineTo(x + 1.9, -0.4);
    g.lineTo(x + 1.9, 0.6);
    g.quadraticCurveTo(x + 2.8, 1.2, x + 2.7, 3.2);
    g.quadraticCurveTo(x + 2.6, 4.6, x + 1.2, 4.6);
    g.quadraticCurveTo(x - 0.2, 4.6, x - 0.3, 3.2);
    g.quadraticCurveTo(x - 0.4, 1.2, x + 0.5, 0.6);
    g.closePath();
  }, 0.9);
  strokeP(g, c, 0.6, () => {
    g.moveTo(x + 0.3, 3.6);
    g.quadraticCurveTo(x + 1.3, 2, x + 2.2, 3.4);
    g.quadraticCurveTo(x + 1.6, 4.2, x + 0.8, 3.2);
  });
  inked(g, WR8.goldD, () => g.roundRect(x + 0.3, -1.4, 1.8, 1.3, 0.4), 0.7);
  fillP(g, 'rgba(255,255,255,.28)', () => g.ellipse(x + 0.4, 2.2, 0.35, 0.7, 0, 0, TAU));
}
// The chest strap with two knives and a gold buckle; the belt, dark leather and gold, three vials off it.
function lamesFront(g, P) {
  const T = O.torso;
  const B = O.bot;
  corded(g, WR8.leather, 1.5, () => {
    g.moveTo(-O.top, -T + 1);
    g.lineTo(B - 0.5, -3.5);
  });
  const sa = Math.atan2(-3.5 - (-T + 1), B - 0.5 + O.top);
  for (const u of [0.22, 0.44]) {
    g.save();
    g.translate(lerp(-O.top, B - 0.5, u), lerp(-T + 1, -3.5, u));
    g.rotate(sa - 0.9);
    throwKnife(g);
    g.restore();
  }
  g.save();
  g.translate(lerp(-O.top, B - 0.5, 0.74), lerp(-T + 1, -3.5, 0.74));
  g.rotate(sa);
  inked(g, WR8.gold, () => g.roundRect(-1.3, -1.3, 2.6, 2.6, 0.5), 0.8);
  inked(g, WR8.leather, () => g.roundRect(-0.5, -0.5, 1, 1, 0.2), 0.4);
  g.restore();
  inked(g, WR8.leather, () => g.roundRect(-B - 1, -3.4, B * 2 + 2, 3.2, 1.2), 1.2);
  strokeP(g, WR8.leatherL, 0.5, () => {
    g.moveTo(-B, -3);
    g.lineTo(B, -3);
  });
  inked(g, WR8.gold, () => g.roundRect(B - 3.6, -3.8, 2.8, 4, 0.7), 0.8);
  fillP(g, WR8.goldD, () => g.ellipse(B - 2.2, -1.8, 0.6, 1, 0, 0, TAU));
  darkVial(g, -6.2, 'rgba(150,162,180,.55)');
  darkVial(g, -3, 'rgba(150,162,180,.55)');
  darkVial(g, 3.2, 'rgba(215,244,255,.9)');
  void P;
}
// After the scarf: the gold crescent clasp pinned at his throat.
function lamesClasp(g, P) {
  const T = O.torso;
  g.save();
  g.translate(O.top - 0.4, -T + 1.4);
  inked(g, lin(g, -2, -2, 2, 2, WR8.goldL, WR8.goldD), () => {
    g.arc(0, 0, 2.3, -2.2, 2.2);
    g.arc(0.9, 0, 1.7, 2, -2, true);
    g.closePath();
  }, 0.9);
  fillP(g, WR8.eye, () => g.arc(-0.9, 0, 0.55, 0, TAU));
  g.restore();
  void P;
}
// The near pauldron: three slate plates lapping down the arm, gold rivets.
function wraithPauldron(g, S, Ar) {
  g.save();
  const q = mid(S, Ar.j, 0.08);
  g.translate(q[0], q[1]);
  g.rotate(angOf(S, Ar.j) - PI / 2);
  for (let i = 2; i >= 0; i--) {
    const y = -2.4 + i * 2.5;
    const w = 4.5 + i * 0.3;
    inked(g, lin(g, 0, y, 0, y + 3.2, WR8.plate, WR8.plateD), () => {
      g.moveTo(-w, y + 0.4);
      g.quadraticCurveTo(0, y - 1.4, w, y + 0.4);
      g.lineTo(w - 0.3, y + 2.9);
      g.quadraticCurveTo(0, y + 1.7, -w + 0.3, y + 2.9);
      g.closePath();
    }, 1);
    strokeP(g, WR8.plateL, 0.5, () => {
      g.moveTo(-w + 1, y + 0.3);
      g.lineTo(w - 1.4, y + 0.1);
    });
    fillP(g, WR8.gold, () => g.arc(w - 1.4, y + 1.4, 0.5, 0, TAU));
  }
  g.restore();
}
// A cross-bound band along a bone from u0 to u1 of its length: the wrap, its ink, the X of the binding.
function crossBand(g, p, q, u0, u1, w, fill, x) {
  along(g, p, q, (l) => {
    inked(g, fill, () => g.roundRect(l * u0, -w / 2, l * (u1 - u0), w, 0.6), 0.9);
    strokeP(g, 'rgba(20,26,36,.6)', 0.55, () => {
      for (let k = 0; k < x; k++) {
        const a = l * lerp(u0, u1, k / x);
        const b = l * lerp(u0, u1, (k + 1) / x);
        g.moveTo(a, -w / 2);
        g.lineTo(b, w / 2);
        g.moveTo(a, w / 2);
        g.lineTo(b, -w / 2);
      }
    });
  });
}
function lamesSleeve(g, S, Ar, near) {
  const c = near ? WR8.cloth : WR8.far;
  for (const [col, lw] of [[INK, 6.2], [c, 4.6]]) strokeP(g, col, lw, () => {
    g.moveTo(S[0], S[1]);
    g.lineTo(Ar.j[0], Ar.j[1]);
    g.lineTo(Ar.e[0], Ar.e[1]);
  });
  if (near) along(g, S, Ar.j, (l) => strokeP(g, 'rgba(150,168,192,.2)', 0.6, () => {
    g.moveTo(1, -1.8);
    g.lineTo(l - 0.5, -1.8);
  }));
  crossBand(g, Ar.j, Ar.e, 0.44, 0.86, 5, near ? WR8.wrap : WR8.wrapD, 2);
  if (near) wraithPauldron(g, S, Ar);
}
// A leather cuff at the wrist, a gold stud.
function wraithCuff(g, Ar, near) {
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, near ? WR8.leather : '#2a1f17', () => g.roundRect(l * 0.82, -2.7, l * 0.14, 5.4, 0.6), 0.8);
    if (near) fillP(g, WR8.gold, () => g.arc(l * 0.89, 0, 0.55, 0, TAU));
  });
}
// The Hush Wraps: slate trousers, the shins cross-bound in pale wraps, a knife strapped to the near thigh, soft strapped boots.
function hushLeg(g, hip, L, ang, near) {
  const c = near ? WR8.cloth : WR8.far;
  for (const [col, lw] of [[INK, 7.4], [c, 5.6]]) strokeP(g, col, lw, () => {
    g.moveTo(hip[0], hip[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(L.e[0], L.e[1]);
  }, 'butt');
  fillP(g, c, () => g.arc(L.j[0], L.j[1], 2.8, 0, TAU));
  if (near) {
    strokeP(g, 'rgba(0,0,0,.35)', 0.7, () => {
      const p = mid(hip, L.j, 0.6);
      g.moveTo(p[0] - 1.4, p[1]);
      g.quadraticCurveTo(L.j[0], L.j[1] + 1.2, L.j[0] + 1.4, L.j[1] + 1.8);
    });
    // The thigh knife: a sheath on two straps, its hilt up.
    along(g, hip, L.j, (l) => {
      for (const x of [l * 0.3, l * 0.62]) strokeP(g, WR8.leather, 1.1, () => {
        g.moveTo(x, -3);
        g.lineTo(x, 3);
      });
      inked(g, '#2a221c', () => g.roundRect(l * 0.22, 0.6, l * 0.5, 1.9, 0.6), 0.7);
      inked(g, WR8.gold, () => g.roundRect(l * 0.14, 0.4, 1, 2.3, 0.3), 0.5);
    });
  }
  crossBand(g, L.j, L.e, 0.42, 0.88, 5.8, near ? WR8.wrap : WR8.wrapD, 3);
  hushBoot(g, L.e, ang, near);
}
function hushBoot(g, a, ang, near) {
  const [Lb, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  inked(g, near ? '#262d39' : '#1a1f29', () => {
    g.moveTo(-Lb * 0.32, h * 0.46);
    g.lineTo(Lb * 0.52, h * 0.46);
    g.quadraticCurveTo(Lb * 0.76, h * 0.42, Lb * 0.72, h * 0.0);
    g.quadraticCurveTo(Lb * 0.6, -h * 0.42, Lb * 0.16, -h * 0.52);
    g.lineTo(-Lb * 0.14, -h * 0.58);
    g.quadraticCurveTo(-Lb * 0.36, -h * 0.4, -Lb * 0.32, h * 0.46);
    g.closePath();
  }, 1.4);
  strokeP(g, '#10141b', 0.9, () => {
    g.moveTo(-Lb * 0.28, h * 0.38);
    g.lineTo(Lb * 0.6, h * 0.38);
  });
  strokeP(g, near ? '#4a5466' : '#343c4a', 1.1, () => {
    g.moveTo(Lb * 0.08, -h * 0.46);
    g.lineTo(Lb * 0.2, h * 0.34);
  });
  if (near) {
    fillP(g, WR8.gold, () => g.arc(Lb * 0.14, -h * 0.04, 0.55, 0, TAU));
    strokeP(g, 'rgba(255,255,255,.14)', 0.6, () => {
      g.moveTo(Lb * 0.3, -h * 0.3);
      g.lineTo(Lb * 0.56, -h * 0.02);
    });
  }
  g.restore();
}
// Her short blade (shade.js shortBlade) in his colours: steel, a wrapped hilt, a gold ring pommel and guard. Hilt up from 0,0.
function hushBlade(g, len = 8.6) {
  inked(g, lin(g, -1, 0, 1, 0, WR8.steel, WR8.steelD), () => {
    g.moveTo(-1.1, 0);
    g.lineTo(-1.1, len);
    g.lineTo(0, len + 1.6);
    g.lineTo(1.1, len);
    g.lineTo(1.1, 0);
    g.closePath();
  }, 0.9);
  inked(g, '#2a221c', () => g.roundRect(-1.3, -6, 2.6, 6, 0.8), 0.9);
  strokeP(g, WR8.wrap, 0.5, () => {
    for (let y = -5.4; y < -0.6; y += 1.3) {
      g.moveTo(-1.2, y);
      g.lineTo(1.2, y + 0.9);
    }
  });
  strokeP(g, INK, 1.6, () => g.arc(0, -7.3, 1.3, 0, TAU));
  strokeP(g, WR8.gold, 0.8, () => g.arc(0, -7.3, 1.3, 0, TAU));
  inked(g, WR8.gold, () => g.roundRect(-2.6, -0.6, 5.2, 1.4, 0.6), 0.8);
}
// The Ragged Pall's baked part: her short blade across the small of his back, hilt up behind, and the pall's collar at his shoulders.
function pallBack(g, P, r) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.save();
  g.translate(-O.bot + 0.6, -T * 0.42);
  g.rotate(-0.75);
  hushBlade(g);
  g.restore();
  // The gathered collar behind his neck, where the pall hangs from.
  inked(g, WR8.cloth, () => {
    g.moveTo(-O.top - 3.4, -T + 1.2);
    g.quadraticCurveTo(-O.top - 2.4, -T - 3.4, O.top * 0.4, -T - 2.6);
    g.lineTo(O.top * 0.2, -T + 0.4);
    g.quadraticCurveTo(-O.top, -T - 0.6, -O.top - 3.4, -T + 1.2);
    g.closePath();
  }, 1);
  strokeP(g, WR8.rim, 0.6, () => {
    g.moveTo(-O.top - 2.6, -T - 1.2);
    g.quadraticCurveTo(-O.top - 1.6, -T - 3, O.top * 0.3, -T - 2.4);
  });
  g.restore();
}
// The pall itself: slate to the boot tops from the back of his shoulders, its hem torn into long points that flutter; all five, shadow
// curls off the hem and rises.
function pallLive(g, P, r) {
  const T = O.torso;
  const full = fullSet() === 'wraith';
  const top = [hipPt(P, r, -O.top - 4.4, -T + 1.2), hipPt(P, r, -O.top - 2.2, -T - 1.8), hipPt(P, r, 0, -T - 2.4), hipPt(P, r, O.top * 0.7, -T - 2)];
  hungMany(g, 'pall', top, 230, (h, ks, a, st, u) => {
    // A film's spring has a string id, so its phase can come back NaN (see rigid): start it at 0.
    const ph = Number.isFinite(st.ph) ? st.ph : 0;
    const lens = [26, 27.4, 26.4, 23].map((v) => v * u);
    const amp = 0.07 + 0.22 * st.sp + WIND * 0.2;
    // Its back edge stands off him even at rest, so the pall reads as a shape behind him and not only as a hem under him.
    const flare = 0.3 + 0.38 * Math.min(1, st.sp + WIND);
    // The hem stops at the boot tops and the points at the ankle (the Raider's rule: nothing drags on the floor).
    const lim = -(O.ankleH + 3.2) * u;
    const cols = toAnkle(clothCols(ks, lens, (j) => a + (1 - j * 0.3) * flare, 7, ph, amp), lim);
    // The torn points first, so the hem's ink sits over their roots.
    const pts = [];
    for (let j = 0; j < cols.length - 1; j++) {
      const e = cols[j][cols[j].length - 1];
      const f = cols[j + 1][cols[j + 1].length - 1];
      for (let k = 0; k < 2; k++) {
        const p = mid(e, f, (k + 0.35) / 2);
        const L = toAnkle([chainPts(p, a + (1 - j * 0.3) * flare, 3, (1.1 + ((j * 2 + k) % 3) * 0.55) * u, ph + j * 1.3 + k, 0.28 + 0.3 * st.sp)], -O.ankleH * u)[0];
        pts.push(L);
        inked(h, (j + k) % 2 ? WR8.clothD : WR8.cloth, () => poly(h, ribbonPts(L, 2.6 * u, 0.3 * u)), 0.7 * u);
      }
    }
    drawCloth(h, cols, lin(h, cols[1][0][0], cols[1][0][1], cols[1][cols[1].length - 1][0], cols[1][cols[1].length - 1][1], WR8.clothL, WR8.clothD), { u, lining: WR8.deep, liningW: 2.6 * u, ridge: 'rgba(150,168,192,.2)', rim: WR8.rim });
    if (full && A) {
      // Shadow off the hem: dark tongues rising behind him and fading (Shade's wisps, on the pall's own clock).
      const t = ph;
      for (let i = 0; i < 5; i++) {
        const k = (((t / 9 + i * 0.21) % 1) + 1) % 1;
        const c = cols[Math.min(cols.length - 1, i % cols.length)];
        const e = c[c.length - 1];
        const s0 = ((1 - k) * 2.6 + 0.8) * u;
        const x = e[0] + Math.sin(t * 0.7 + i * 2.3) * 1.6 * u - k * 3 * u * Math.sign(A ? A.mx : 1);
        const y = e[1] - k * 14 * u;
        const gw = h.createRadialGradient(x, y, 0, x, y, s0 * 1.5);
        gw.addColorStop(0, `rgba(6,8,12,${(0.55 * Math.sin(k * PI)).toFixed(3)})`);
        gw.addColorStop(1, 'rgba(6,8,12,0)');
        fillP(h, gw, () => h.ellipse(x, y, s0, s0 * 1.5, Math.sin(t + i) * 0.5, 0, TAU));
      }
    }
    void pts;
  }, 52, 6);
}

// ==================================================================================================================================
// THE BREACHER (Dec 16, for wg003: "it should be different!!"; earned by beating Rods on Legend). Not Harry's oilskins: Parker's own
// boarding gear for taking a boat. A steel helmet with a flared skirt under a rag cover tied down with cord, rivets, tally marks scratched
// on its side and one of Harry's shark teeth tied on; a black rubber respirator, a round brass grille at the front and two filter cans
// angled down; a short charcoal smock, quilted, under a leather chest rig with three pouches and a trench knife up the front; dark
// trousers, puttees wound to the knee, a leather knee pad and hobnail boots; and an iron grapnel slung up his back, its four prongs over
// his shoulder, rope wound round its shaft and a knotted end swinging. The one thing taken from Harry: his gaff, hanging off the back of
// the belt on a short chain. His red stays in the scarf. All five: three teeth on the helmet, and the grille breathes out.
// Original: looks, names and lines mine.
// ==================================================================================================================================
const BRC = { steel: '#46525c', steelL: '#93a1ad', steelD: '#252c33', steelF: '#323b43', rag: '#5f6b58', ragL: '#7d8a72', ragD: '#3b4436', cord: '#a8925e', cordD: '#6e5d36', leather: '#5e4128', leatherL: '#8a6440', leatherD: '#382617', brass: '#b8913e', brassL: '#e6c472', brassD: '#6e5218', rubber: '#1e2125', rubberL: '#4c535c', can: '#4f5a44', canD: '#323a2c', smock: '#4f564c', smockL: '#737b6b', smockD: '#2b3029', smockF: '#384035', trouser: '#2e3236', trouserF: '#1f2225', putt: '#6d6754', puttL: '#8c8570', puttD: '#48443a', boot: '#2a1e15', bootF: '#1a130d', nail: '#a9b0b6', iron: '#3a3f44', ironL: '#8a939c', ironD: '#1c1f22', rope: '#b49c66', ropeD: '#8a7448', ropeLine: 'rgba(60,44,20,.8)', tooth: '#f3eedf', toothD: '#b8ae94', chalk: 'rgba(235,232,220,.8)', haft: '#6a4a2c' };
const oval = (g, fill, x, y, a, b, r = 0) => fillP(g, fill, () => g.ellipse(x, y, a, b, r, 0, TAU));
const seg = (g, c, w, x0, y0, x1, y1) => strokeP(g, c, w, () => {
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
});
const dashed = (g, c, w, d, f) => {
  g.setLineDash(d);
  strokeP(g, c, w, f);
  g.setLineDash([]);
};
const breachFull = () => fullSet() === 'breach';
// A shark tooth hanging point down from x, y (its root at the top), k its size.
function sharkTooth(g, x, y, k, a = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  inked(g, lin(g, -k, 0, k, 0, BRC.tooth, BRC.toothD), () => {
    g.moveTo(-k * 0.7, 0);
    g.quadraticCurveTo(-k * 0.5, k * 1.2, k * 0.12, k * 2.2);
    g.quadraticCurveTo(k * 0.3, k * 1.1, k * 0.7, 0);
    g.closePath();
  }, 0.7);
  for (let i = 0; i < 3; i++) seg(g, 'rgba(120,110,90,.6)', 0.3, -k * 0.5 + i * 0.1, k * (0.4 + i * 0.5), -k * 0.3 + i * 0.1, k * (0.5 + i * 0.5));
  fillP(g, BRC.cordD, () => g.rect(-k * 0.75, -k * 0.35, k * 1.5, k * 0.45));
  g.restore();
}
// The Boarding Helm: a steel helmet whose skirt flares out over the ears and the back of the neck, a short peak over the brow; a rag
// cover over the dome, strips loose at the back, tied down with cord; two lugs, rivets round the rim, tally marks scratched on the side
// and Harry's tooth on a cord off the band. All five: three teeth.
function boardingHelm(g, rx, ry, s) {
  const shell = () => {
    g.moveTo(rx * 1.3, -ry * 0.02);
    g.quadraticCurveTo(rx * 1.24, -ry * 0.2, rx * 1.04, -ry * 0.28);
    g.quadraticCurveTo(rx * 1.02, -ry * 1.14, -rx * 0.04, -ry * 1.22);
    g.quadraticCurveTo(-rx * 1.12, -ry * 1.16, -rx * 1.16, -ry * 0.3);
    g.quadraticCurveTo(-rx * 1.3, ry * 0.2, -rx * 1.46, ry * 0.6);
    g.quadraticCurveTo(-rx * 1.1, ry * 0.66, -rx * 0.74, ry * 0.42);
    g.quadraticCurveTo(-rx * 0.6, ry * 0.08, -rx * 0.34, -ry * 0.06);
    g.quadraticCurveTo(rx * 0.4, -ry * 0.16, rx * 1.3, -ry * 0.02);
    g.closePath();
  };
  // The loose strips of the cover behind, under the shell.
  for (const [x, y, ln, a, c] of [[-0.9, -0.5, 0.9, 0.5, BRC.ragD], [-0.7, -0.75, 1.1, 0.3, BRC.rag], [-1.02, -0.2, 0.7, 0.7, BRC.ragD]]) {
    const p0 = [rx * x, ry * y];
    const p1 = [p0[0] - rx * 0.5 - Math.sin(a) * 2, p0[1] + ry * ln];
    inked(g, c, () => {
      g.moveTo(p0[0] + 1.3 * s, p0[1]);
      g.quadraticCurveTo(p0[0] - rx * 0.5, p0[1] + ry * ln * 0.5, p1[0] + 0.6 * s, p1[1]);
      g.lineTo(p1[0] - 1.2 * s, p1[1] - 0.6 * s);
      g.quadraticCurveTo(p0[0] - rx * 0.7, p0[1] + ry * ln * 0.4, p0[0] - 1.3 * s, p0[1]);
      g.closePath();
    }, 0.8);
  }
  inked(g, lin(g, rx, -ry, -rx, ry * 0.4, BRC.steelL, BRC.steelD), shell, 1.8);
  clipTo(g, shell, () => {
    fillP(g, 'rgba(0,0,0,.42)', () => g.ellipse(-rx * 1.1, ry * 0.1, rx * 0.5, ry * 0.9, 0.3, 0, TAU));
    // The flare: the skirt turned out, its underside dark.
    fillP(g, 'rgba(0,0,0,.35)', () => {
      g.moveTo(-rx * 1.5, ry * 0.62);
      g.quadraticCurveTo(-rx * 1.1, ry * 0.5, -rx * 0.7, ry * 0.36);
      g.lineTo(-rx * 0.7, ry * 0.7);
      g.closePath();
    });
    strokeP(g, 'rgba(210,222,232,.45)', 0.7 * s, () => {
      g.moveTo(-rx * 1.36, ry * 0.42);
      g.quadraticCurveTo(-rx * 1.12, ry * 0.0, -rx * 0.5, -ry * 0.24);
      g.quadraticCurveTo(rx * 0.4, -ry * 0.36, rx * 1.1, -ry * 0.14);
    });
    // The rag cover over the dome, tied down with cord round the band.
    const rag = () => {
      g.moveTo(-rx * 1.2, -ry * 0.46);
      g.quadraticCurveTo(-rx * 1.1, -ry * 1.3, 0, -ry * 1.3);
      g.quadraticCurveTo(rx * 1.1, -ry * 1.24, rx * 1.08, -ry * 0.44);
      g.quadraticCurveTo(rx * 0.5, -ry * 0.62, 0, -ry * 0.52);
      g.quadraticCurveTo(-rx * 0.6, -ry * 0.62, -rx * 1.2, -ry * 0.46);
      g.closePath();
    };
    inked(g, lin(g, rx * 0.5, -ry * 1.3, -rx * 0.5, -ry * 0.4, BRC.ragL, BRC.ragD), rag, 1);
    clipTo(g, rag, () => {
      for (const [x, y, a, b] of [[0.4, -1.0, 0.3, 0.12], [-0.5, -0.8, 0.26, 0.1], [0.1, -0.7, 0.2, 0.08]]) oval(g, 'rgba(30,36,26,.4)', rx * x, ry * y, rx * a, ry * b, 0.3);
      for (const [x0, x1] of [[-0.6, -0.3], [0.1, 0.4], [0.6, 0.8]]) strokeP(g, 'rgba(30,36,26,.5)', 0.6 * s, () => {
        g.moveTo(rx * x0, -ry * 1.24);
        g.quadraticCurveTo(rx * (x0 + 0.1), -ry * 0.9, rx * x1, -ry * 0.58);
      });
      oval(g, 'rgba(220,230,200,.22)', rx * 0.4, -ry * 1.08, rx * 0.28, ry * 0.08, -0.2);
    });
  });
  // The cord round the band, its knot at the side.
  corded(g, BRC.cord, 1.1 * s, () => {
    g.moveTo(-rx * 1.16, -ry * 0.44);
    g.quadraticCurveTo(-rx * 0.5, -ry * 0.6, 0, -ry * 0.52);
    g.quadraticCurveTo(rx * 0.5, -ry * 0.62, rx * 1.08, -ry * 0.44);
  });
  inked(g, BRC.cordD, () => g.ellipse(rx * 0.08, -ry * 0.53, 1.3 * s, 1 * s, 0, 0, TAU), 0.5);
  // The lug and rivets along the rim.
  inked(g, BRC.steelD, () => g.ellipse(-rx * 0.46, -ry * 0.3, 1.6 * s, 1.3 * s, 0, 0, TAU), 0.7);
  oval(g, BRC.steelL, -rx * 0.5, -ry * 0.34, 0.5 * s, 0.4 * s);
  for (const [x, y] of [[0.62, -0.2], [0.2, -0.16], [-0.86, 0.06], [-1.08, 0.38]]) {
    oval(g, INK, rx * x, ry * y, 0.75 * s, 0.75 * s);
    oval(g, BRC.steelL, rx * x - 0.15 * s, ry * y - 0.15 * s, 0.45 * s, 0.45 * s);
  }
  // Tally marks scratched on the side, between the band and the rim: five, struck through.
  strokeP(g, BRC.chalk, 0.5 * s, () => {
    for (let i = 0; i < 4; i++) {
      g.moveTo(-rx * (1.0 - i * 0.09), -ry * 0.36);
      g.lineTo(-rx * (1.03 - i * 0.09), -ry * 0.12);
    }
    g.moveTo(-rx * 1.08, -ry * 0.16);
    g.lineTo(-rx * 0.7, -ry * 0.32);
  });
  // The peak's lit edge.
  strokeP(g, 'rgba(230,238,246,.6)', 0.6 * s, () => {
    g.moveTo(rx * 0.7, -ry * 0.12);
    g.lineTo(rx * 1.26, -ry * 0.04);
  });
  // The tooth (or three) on a cord off the band.
  // Off the lug, over the side of the skirt behind the ear, clear of his eyes.
  const teeth = breachFull() ? [[-0.86, 0.85, 0.25], [-0.66, 1.1, 0.1], [-0.46, 0.85, -0.05]] : [[-0.62, 1.1, 0.1]];
  corded(g, BRC.cordD, 0.5 * s, () => {
    g.moveTo(-rx * 0.46, -ry * 0.3);
    g.quadraticCurveTo(-rx * 0.66, -ry * 0.02, -rx * 0.92, -ry * 0.08);
  });
  for (const [x, k, a] of teeth) sharkTooth(g, rx * x, -ry * (0.1 - Math.abs(x + 0.66) * 0.2), k * 2 * s, a);
}
// The Breach Mask: black rubber over the lower face, moulded to it, strapped behind the head; a round brass-rimmed grille out in front
// and two olive filter cans angled down and forward off the cheeks (the far one behind). All five: the grille breathes out.
function breachMask(g, rx, ry, s) {
  // The straps round the back of the head.
  for (const [y0, y1] of [[0.62, 0.3], [1.02, 1.0]]) corded(g, BRC.rubber, 1.4 * s, () => {
    g.moveTo(rx * 0.1, ry * y0);
    g.quadraticCurveTo(-rx * 0.5, ry * (y0 + y1) * 0.5, -rx * 1.02, ry * y1);
  });
  inked(g, BRC.brass, () => g.roundRect(-rx * 0.5, ry * 0.4, 2 * s, 1.6 * s, 0.4 * s), 0.5);
  // The far can, behind the face.
  canAt(g, rx * 0.66, ry * 0.98, 0.55, s, false);
  const face = () => {
    g.moveTo(-rx * 0.1, ry * 0.5);
    g.quadraticCurveTo(rx * 0.5, ry * 0.34, rx * 1.12, ry * 0.5);
    g.quadraticCurveTo(rx * 1.42, ry * 0.8, rx * 1.3, ry * 1.12);
    g.quadraticCurveTo(rx * 1.0, ry * 1.42, rx * 0.4, ry * 1.38);
    g.quadraticCurveTo(-rx * 0.1, ry * 1.3, -rx * 0.2, ry * 0.98);
    g.quadraticCurveTo(-rx * 0.26, ry * 0.7, -rx * 0.1, ry * 0.5);
    g.closePath();
  };
  inked(g, lin(g, rx, ry * 0.4, -rx * 0.2, ry * 1.3, BRC.rubberL, BRC.rubber), face, 1.6);
  clipTo(g, face, () => {
    fillP(g, 'rgba(0,0,0,.4)', () => g.rect(-rx * 0.3, ry * 1.06, rx * 1.8, ry * 0.4));
    strokeP(g, 'rgba(200,210,222,.35)', 0.7 * s, () => {
      g.moveTo(rx * 0.1, ry * 0.52);
      g.quadraticCurveTo(rx * 0.7, ry * 0.42, rx * 1.16, ry * 0.58);
    });
    // The moulded ridge over the cheek and the seam down the jaw.
    strokeP(g, 'rgba(0,0,0,.55)', 0.7 * s, () => {
      g.moveTo(rx * 0.2, ry * 0.56);
      g.quadraticCurveTo(rx * 0.1, ry * 0.96, rx * 0.36, ry * 1.3);
    });
    strokeP(g, 'rgba(170,180,190,.25)', 0.5 * s, () => {
      g.moveTo(rx * 0.28, ry * 0.58);
      g.quadraticCurveTo(rx * 0.18, ry * 0.96, rx * 0.44, ry * 1.28);
    });
  });
  // The near can, off the cheek, angled down and forward.
  canAt(g, rx * 0.42, ry * 1.06, 0.62, s, true);
  // The grille: a brass ring out in front, a dark mesh inside it.
  const gx = rx * 1.16;
  const gy = ry * 0.92;
  inked(g, lin(g, gx - 3, gy - 3, gx + 3, gy + 3, BRC.brassL, BRC.brassD), () => g.ellipse(gx, gy, 3.2 * s, 3.6 * s, 0, 0, TAU), 1.1);
  inked(g, '#141618', () => g.ellipse(gx + 0.3 * s, gy, 2.1 * s, 2.5 * s, 0, 0, TAU), 0.5);
  strokeP(g, 'rgba(150,160,170,.6)', 0.35 * s, () => {
    for (let i = -2; i <= 2; i++) {
      g.moveTo(gx - 1.8 * s, gy + i * 0.9 * s);
      g.lineTo(gx + 2.3 * s, gy + i * 0.9 * s);
    }
  });
  oval(g, 'rgba(255,248,220,.7)', gx - 1.2 * s, gy - 2.4 * s, 0.9 * s, 0.4 * s, -0.4);
  if (breachFull()) for (const [dx, dy, r, a] of [[4.2, -0.6, 1.6, 0.3], [6.4, -1.6, 2.2, 0.2], [8.8, -2.8, 2.8, 0.12]]) oval(g, `rgba(220,228,232,${a})`, gx + dx * s, gy + dy * s, r * s, r * 0.8 * s);
}
// A filter can at x, y off the mask, tipped down and forward: an olive drum with a brass band and a ribbed brass cap at its end.
function canAt(g, x, y, k, s, near) {
  g.save();
  g.translate(x, y);
  g.rotate(0.95);
  const L = 9 * k * s;
  const R = 3.2 * k * s * (near ? 1 : 0.9);
  inked(g, near ? BRC.rubber : '#141618', () => g.roundRect(-R * 0.7, -R * 0.7, R * 1.2, R * 1.4, R * 0.3), 0.8);
  inked(g, lin(g, 0, -R, 0, R, near ? '#748062' : BRC.canD, near ? BRC.canD : '#20261c'), () => g.roundRect(R * 0.2, -R, L, R * 2, R * 0.4), 1.1);
  if (near) {
    seg(g, 'rgba(230,240,210,.3)', 0.6 * s, R * 0.6, -R * 0.6, L - R * 0.2, -R * 0.6);
    inked(g, BRC.brass, () => g.rect(R * 0.2 + L * 0.36, -R, L * 0.12, R * 2), 0.6);
  }
  inked(g, near ? BRC.brass : BRC.brassD, () => g.ellipse(R * 0.2 + L, 0, R * 0.45, R, 0, 0, TAU), 0.9);
  if (near) strokeP(g, BRC.brassD, 0.4 * s, () => {
    for (const d of [-0.5, 0, 0.5]) {
      g.moveTo(R * 0.2 + L, R * d - R * 0.2);
      g.lineTo(R * 0.2 + L, R * d + R * 0.2);
    }
  });
  g.restore();
}
// The Boarding Smock's skirt below the belt: short, quilted, split at the side.
function smockUnder(g, P) {
  const B = O.bot;
  const skirt = () => {
    g.moveTo(-B - 1.2, -3);
    g.lineTo(B + 1.2, -3);
    g.lineTo(B + 1.8, 3.4);
    g.quadraticCurveTo(0, 4.4, -B - 2, 3.6);
    g.closePath();
  };
  inked(g, lin(g, 0, -3, 0, 4, BRC.smock, BRC.smockD), skirt, 1.3);
  clipTo(g, skirt, () => {
    oval(g, 'rgba(0,0,0,.3)', -B - 1, 0.4, 3, 5);
    dashed(g, 'rgba(160,170,180,.35)', 0.45, [0.9, 0.8], () => {
      for (const x of [-4, 0, 4]) {
        g.moveTo(x, -2.6);
        g.lineTo(x + 0.4, 3.6);
      }
    });
    seg(g, 'rgba(0,0,0,.55)', 0.8, 2.8, -3, 3.2, 4.2);
  });
  void P;
}
function smockIn(g, P) {
  const T = O.torso;
  const B = O.bot;
  fillP(g, lin(g, 6, -T - 3, -6, 3, BRC.smockL, BRC.smockD), () => g.rect(-B - 4, -T - 4, B * 2 + 10, T + 8));
  oval(g, 'rgba(0,0,0,.3)', -B - 1, -T * 0.45, 4.2, T * 0.9);
  // Quilting: diamonds stitched over it.
  dashed(g, 'rgba(150,160,172,.3)', 0.45, [0.8, 0.7], () => {
    for (let i = -4; i < 5; i++) {
      g.moveTo(-B - 4 + i * 3.4, -T - 4);
      g.lineTo(-B - 4 + i * 3.4 + T + 8, 4);
      g.moveTo(-B - 4 + i * 3.4 + T + 8, -T - 4);
      g.lineTo(-B - 4 + i * 3.4, 4);
    }
  });
  // The collar stood up round the neck.
  inked(g, BRC.smockD, () => g.roundRect(-3.6, -T - 3.6, 8, 3.4, 1.2), 0.9);
  void P;
}
// The Chest Rig: two leather straps over the shoulders crossing to the belt, three pouches across the chest with brass snaps, a trench
// knife up the front in its sheath, the belt and its brass frame buckle.
function rigFront(g, P) {
  const T = O.torso;
  const B = O.bot;
  for (const [x0, y0, x1, y1] of [[-O.top - 0.6, -T + 0.4, B - 0.6, -2.6], [O.top - 0.2, -T + 0.2, -B + 1, -2.6]]) {
    for (const [c, w] of [[INK, 3], [BRC.leather, 1.8]]) seg(g, c, w, x0, y0, x1, y1);
    seg(g, 'rgba(255,220,170,.25)', 0.4, x0 + 0.4, y0 - 0.5, x1 + 0.4, y1 - 0.5);
  }
  // Three pouches.
  for (const [i, x] of [-4.6, -1, 2.6].entries()) {
    const y = -9.2 + (i === 1 ? -0.3 : 0);
    inked(g, lin(g, 0, y, 0, y + 4.6, BRC.leatherL, BRC.leatherD), () => g.roundRect(x, y, 3.2, 4.6, 0.8), 0.9);
    inked(g, BRC.leatherD, () => {
      g.moveTo(x - 0.2, y + 0.2);
      g.lineTo(x + 3.4, y + 0.2);
      g.lineTo(x + 3.2, y + 2);
      g.quadraticCurveTo(x + 1.6, y + 2.6, x, y + 2);
      g.closePath();
    }, 0.6);
    oval(g, BRC.brassL, x + 1.6, y + 1.7, 0.55, 0.55);
    seg(g, 'rgba(255,220,170,.3)', 0.4, x + 0.5, y + 3, x + 0.5, y + 4.1);
  }
  // The trench knife: its sheath down the front strap, the brass knuckle guard up at the chest.
  const kx = 4.6;
  inked(g, BRC.leatherD, () => g.roundRect(kx - 1, -6.4, 2, 6, 0.8), 0.7);
  inked(g, BRC.haft, () => g.roundRect(kx - 0.8, -10.6, 1.6, 3.8, 0.6), 0.6);
  for (const [c, w] of [[INK, 1.6], [BRC.brass, 0.8]]) strokeP(g, c, w, () => {
    g.moveTo(kx + 0.6, -6.6);
    g.quadraticCurveTo(kx + 2.6, -8.6, kx + 0.8, -10.8);
  });
  inked(g, BRC.brassL, () => g.roundRect(kx - 1.4, -7, 2.8, 0.9, 0.3), 0.5);
  // The belt, webbing, and its brass frame buckle.
  inked(g, BRC.leatherD, () => g.roundRect(-B - 1, -3.4, B * 2 + 2, 3.2, 0.8), 1.1);
  seg(g, 'rgba(255,220,170,.2)', 0.5, -B, -2.9, B, -2.9);
  inked(g, lin(g, 0, -4, 0, 0.2, BRC.brassL, BRC.brassD), () => g.roundRect(-0.4, -3.9, 3.8, 4.2, 0.4), 0.9);
  inked(g, BRC.leatherD, () => g.rect(0.5, -3, 2, 2.4), 0.5);
  for (const x of [-B + 0.8, B - 1.6]) inked(g, BRC.leather, () => g.roundRect(x, -4.4, 1.6, 4.4, 0.4), 0.6);
  void P;
}
// A quilted smock sleeve: lit along its top, a leather patch at the elbow, a strapped cuff.
function smockSleeve(g, S, Ar, near) {
  const c = near ? BRC.smock : BRC.smockF;
  for (const [col, lw] of [[INK, 7], [c, 5.4]]) strokeP(g, col, lw, () => {
    g.moveTo(S[0], S[1]);
    g.lineTo(Ar.j[0], Ar.j[1]);
    g.lineTo(Ar.e[0], Ar.e[1]);
  });
  along(g, S, Ar.j, (l) => {
    seg(g, near ? 'rgba(190,200,212,.35)' : 'rgba(190,200,212,.12)', 0.8, 0.8, -1.7, l - 0.6, -1.7);
    dashed(g, 'rgba(150,160,172,.3)', 0.4, [0.8, 0.7], () => {
      for (const k of [0.3, 0.6]) {
        g.moveTo(l * k, -2.4);
        g.lineTo(l * k + 1, 2.4);
      }
    });
  });
  inked(g, near ? BRC.leather : BRC.leatherD, () => g.ellipse(Ar.j[0], Ar.j[1], 3, 2.6, 0, 0, TAU), 0.8);
  if (near) oval(g, 'rgba(255,220,170,.25)', Ar.j[0] + 0.4, Ar.j[1] - 1, 1.3, 0.6);
  along(g, Ar.j, Ar.e, (l) => {
    seg(g, near ? 'rgba(190,200,212,.3)' : 'rgba(190,200,212,.1)', 0.7, 2, -1.6, l * 0.6, -1.6);
    inked(g, near ? BRC.leatherD : '#22180f', () => g.roundRect(l * 0.64, -3.2, 2.8, 6.4, 0.8), 0.8);
    if (near) inked(g, BRC.brass, () => g.roundRect(l * 0.64 + 0.9, -1, 1, 1.6, 0.2), 0.4);
  });
}
// Leather knuckles on the near glove, brass studs on them.
function breachGlove(g, Ar, near) {
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, near ? BRC.leatherD : '#20150c', () => g.roundRect(l - 2.2, -2.6, 3, 5.2, 0.8), 0.7);
    if (near) for (const y of [-1.4, 0, 1.4]) oval(g, BRC.brassL, l + 0.2, y, 0.45, 0.45);
  });
}
// The Breaching Trousers: dark, a leather pad strapped on the knee, puttees wound from ankle to below the knee, hobnail boots.
function puttLeg(g, hip, L, ang, near) {
  const c = near ? BRC.trouser : BRC.trouserF;
  for (const [col, lw] of [[INK, 7.4], [c, 5.6]]) strokeP(g, col, lw, () => {
    g.moveTo(hip[0], hip[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(L.e[0], L.e[1]);
  }, 'butt');
  fillP(g, c, () => g.arc(L.j[0], L.j[1], 2.8, 0, TAU));
  along(g, hip, L.j, (l) => {
    seg(g, near ? 'rgba(180,190,200,.22)' : 'rgba(180,190,200,.08)', 0.8, l * 0.2, -1.8, l * 0.8, -1.8);
    if (near) {
      // A cargo pocket on the thigh.
      inked(g, '#34393e', () => g.roundRect(l * 0.34, -0.6, l * 0.34, 3.2, 0.6), 0.6);
      seg(g, 'rgba(0,0,0,.5)', 0.5, l * 0.34, 0.6, l * 0.68, 0.6);
    }
  });
  along(g, L.j, L.e, (l) => {
    // The puttees: a wound band, each turn lit at its top edge.
    const pc = near ? BRC.putt : BRC.puttD;
    inked(g, pc, () => g.roundRect(l * 0.16, -3.2, l * 0.8, 6.4, 1.4), 1);
    for (let k = 0; k < 6; k++) {
      const x = l * (0.2 + k * 0.13);
      strokeP(g, 'rgba(40,36,26,.6)', 0.6, () => {
        g.moveTo(x, -3);
        g.lineTo(x + 1.6, 3);
      });
      if (near) strokeP(g, 'rgba(220,214,190,.3)', 0.4, () => {
        g.moveTo(x + 0.5, -3);
        g.lineTo(x + 2.1, 3);
      });
    }
    if (near) inked(g, BRC.cordD, () => g.roundRect(l * 0.16, -3.2, 1, 6.4, 0.3), 0.4);
  });
  // The knee pad, strapped.
  inked(g, lin(g, 0, -3, 0, 3, near ? BRC.leatherL : BRC.leather, BRC.leatherD), () => g.ellipse(L.j[0], L.j[1], 3.3, 3, 0, 0, TAU), 1);
  if (near) oval(g, 'rgba(255,220,170,.3)', L.j[0] + 0.6, L.j[1] - 1, 1.3, 0.7);
  hobBoot(g, L.e, ang, near);
}
function hobBoot(g, a, ang, near) {
  const Lb = O.boot[0] * 1.04;
  const h = O.boot[1] * 1.06;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  inked(g, near ? BRC.boot : BRC.bootF, () => {
    g.moveTo(-Lb * 0.34, -h * 0.6);
    g.lineTo(Lb * 0.16, -h * 0.6);
    g.quadraticCurveTo(Lb * 0.3, -h * 0.1, Lb * 0.6, -h * 0.08);
    g.quadraticCurveTo(Lb * 0.86, -h * 0.02, Lb * 0.84, h * 0.3);
    g.lineTo(-Lb * 0.36, h * 0.3);
    g.closePath();
  }, 1.4);
  inked(g, '#120c08', () => g.roundRect(-Lb * 0.4, h * 0.22, Lb * 1.28, h * 0.34, 0.5), 0.9);
  if (near) {
    for (let k = 0; k < 6; k++) oval(g, BRC.nail, -Lb * 0.28 + k * Lb * 0.2, h * 0.5, 0.45, 0.35);
    oval(g, 'rgba(255,230,200,.2)', Lb * 0.5, -h * 0.02, Lb * 0.14, h * 0.12, -0.3);
    strokeP(g, BRC.leatherL, 0.4, () => {
      for (const y of [-0.44, -0.24]) {
        g.moveTo(-Lb * 0.1, h * y);
        g.lineTo(Lb * 0.14, h * y);
      }
    });
  }
  g.restore();
}
// The Grapnel: an iron shaft slung up his back from behind the hip, rope wound round it, its four prongs opened over his shoulder (the far
// two darker); its ring at the foot, where the rope's knotted end hangs live (grapnelRope).
// Up and back (-PI/2 - 0.5; PI isn't ready while sniper.js loads this file).
const GRAP_A = -1.96;
const GRAP_L = 32;
function grapFrame(P, r) {
  const p = hipPt(P, r, -6.2, 1.4);
  const a = GRAP_A + P.lean;
  return { p, a, at: (u, v = 0) => [p[0] + Math.cos(a) * u - Math.sin(a) * v, p[1] + Math.sin(a) * u + Math.cos(a) * v] };
}
function grapnelBack(g, P, r) {
  const F = grapFrame(P, r);
  g.save();
  g.translate(F.p[0], F.p[1]);
  g.rotate(F.a);
  // Now +x runs up the shaft, +y across it.
  const L = GRAP_L;
  // The far prongs, darker, behind.
  for (const sgn of [1, -1]) prong(g, L, sgn * 0.55, 0.95, true);
  for (const [c, w] of [[INK, 3.6], [BRC.iron, 2.2]]) seg(g, c, w, 0, 0, L, 0);
  seg(g, 'rgba(200,210,220,.35)', 0.5, 2, -0.6, L - 1, -0.6);
  // The rope wound round the shaft.
  for (let k = 0; k < 7; k++) {
    const x = L * 0.2 + k * 1.6;
    for (const [c, w] of [[INK, 1.7], [k % 2 ? BRC.ropeD : BRC.rope, 1]]) seg(g, c, w, x, -1.9, x + 1.2, 1.9);
  }
  // The ring at the foot.
  for (const [c, w] of [[INK, 2], [BRC.iron, 1]]) strokeP(g, c, w, () => g.arc(-1.8, 0, 1.8, 0, TAU));
  // The crown where the prongs meet, and the near prongs.
  inked(g, '#6c767f', () => g.ellipse(L, 0, 2.4, 2.8, 0, 0, TAU), 1);
  for (const sgn of [1, -1]) prong(g, L, sgn * 1.05, 1.25, false);
  oval(g, 'rgba(220,228,236,.4)', L + 0.4, -1, 0.8, 0.6);
  g.restore();
}
// One prong out of the crown at L along the shaft, bent back down like a fish hook, side the angle it opens at.
function prong(g, L, side, k, far) {
  const pts = [[L, 0], [L + 4.2 * k, side * 3.2], [L + 5.6 * k, side * 6.4], [L + 3.4 * k, side * 8.4], [L + 1 * k, side * 7.6]];
  const P2 = curvePts(pts, 4);
  for (const [c, w] of [[INK, far ? 2.6 : 3.2], [far ? BRC.iron : '#6c767f', far ? 1.3 : 1.8]]) strokeP(g, c, w, () => poly(g, P2));
  if (!far) strokeP(g, 'rgba(225,232,240,.7)', 0.5, () => poly(g, P2.slice(1, 10)));
  // The barbed point.
  const t = P2[P2.length - 1];
  inked(g, far ? BRC.ironD : BRC.ironL, () => {
    g.moveTo(t[0] - 1.4 * k, t[1] - side * 0.4);
    g.lineTo(t[0] + 0.6, t[1] + side * 0.8);
    g.lineTo(t[0] + 0.8, t[1] - side * 1.2);
    g.closePath();
  }, 0.6);
}
// The rope's knotted end off the grapnel's ring, and Harry's gaff on its chain off the back of the belt: both swing.
function breachLive(g, P, r) {
  if (on('back') === 'breach') {
    const F = grapFrame(P, r);
    const ring = F.at(-3.4);
    hung(g, 'grapRope', ring, 120, (h, p, a, st, u) => {
      const L = chainPts(p, a + 0.2, 5, (2.6 * u), st.ph, 0.35);
      for (const [c, w] of [[INK, 2.6], [BRC.rope, 1.4]]) strokeP(h, c, w * u, () => poly(h, L));
      strokeP(h, BRC.ropeLine, 0.4 * u, () => {
        for (let i = 1; i < L.length; i++) {
          const q = mid(L[i - 1], L[i]);
          h.moveTo(q[0] - 0.6 * u, q[1] - 0.6 * u);
          h.lineTo(q[0] + 0.6 * u, q[1] + 0.6 * u);
        }
      });
      const e = L[L.length - 1];
      inked(h, BRC.rope, () => h.arc(e[0], e[1], 1.5 * u, 0, TAU), 0.8 * u);
      for (const d of [-0.6, 0, 0.6]) seg(h, BRC.ropeD, 0.4 * u, e[0] + d * u, e[1] + 1 * u, e[0] + d * 1.6 * u, e[1] + 2.6 * u);
    }, 55, 5);
  }
  if (on('top') === 'breach') {
    const B = O.bot;
    const at = hipPt(P, r, -B - 0.6, -1.6);
    hung(g, 'gaff', at, 190, (h, p, a, st, u) => {
      const c = chainPts(p, a, 3, 1.6 * u, st.ph, 0.2);
      for (let i = 1; i < c.length; i++) strokeP(h, BRC.ironL, 0.6 * u, () => h.ellipse(...mid(c[i - 1], c[i]), 0.9 * u, 0.5 * u, angOf(c[i - 1], c[i]), 0, TAU));
      const e = c[c.length - 1];
      h.save();
      h.translate(e[0], e[1]);
      h.rotate(a - PI / 2 + Math.sin(st.ph) * 0.1 * st.sp);
      h.scale(u, u);
      // Down +y: a short ash handle bound in cord, then the steel hook curving back up to its point.
      inked(h, BRC.haft, () => h.roundRect(-0.9, 0, 1.8, 6.4, 0.6), 0.8);
      for (const y of [1.2, 2.2, 3.2]) seg(h, BRC.cordD, 0.5, -0.9, y, 0.9, y + 0.4);
      inked(h, BRC.brass, () => h.roundRect(-1.1, 6, 2.2, 1, 0.3), 0.5);
      const hook = () => {
        h.moveTo(0, 7);
        h.lineTo(0, 10.6);
        h.quadraticCurveTo(0, 13.8, 2.8, 13.6);
        h.quadraticCurveTo(5, 13.2, 4.6, 10.4);
      };
      strokeP(h, INK, 2.2, hook);
      strokeP(h, BRC.steelL, 1.1, hook);
      inked(h, BRC.steelL, () => {
        h.moveTo(4, 10.8);
        h.lineTo(4.7, 8.6);
        h.lineTo(5.4, 10.8);
        h.closePath();
      }, 0.5);
      h.restore();
    }, 60, 5);
  }
}

// ==================================================================================================================================
// THE WARDEN (Dec 16, for wg003: "it should be different!!"; earned by beating Mossback on Legend). Not Bourbon's moss and stone: Parker in
// blackened plate. A sallet with a long tail down the back of the neck, a keel along its top and its visor raised off the eyes, a red
// lining under its tail; a steel bevor over the mouth up to the nose, punched with breath holes; a fluted breastplate in blackened steel
// over a black arming coat, bronze along its edges and a gorget at the throat, lames over the hips; layered plate on the shoulders,
// couters at the elbows; cuisses, knee cops with a fan, greaves and pointed sabatons; and a flail slung across his back. The one thing
// taken from Bourbon: the flail's head is a broken corner of his carved stone, spiked with iron, on its chain. All five: the carving
// on it wakes, a pale green light in its cuts.
// Original: looks, names and lines mine.
// ==================================================================================================================================
const WDN = { steel: '#4a515e', steelL: '#9ca6b4', steelH: '#c2cad4', steelD: '#1d2026', steelF: '#2a2e34', coat: '#1f1d22', coatL: '#3b3840', coatF: '#151418', bronze: '#a87a3a', bronzeL: '#d8a95e', bronzeD: '#5e4019', red: '#7e1c1c', redD: '#4a0f10', stone: '#958b7a', stoneL: '#c0b7a4', stoneD: '#544c40', crack: '#29251f', haft: '#4a3424', haftL: '#76563a', glow: 'rgba(150,240,190,.95)' };
const wardenFull = () => fullSet() === 'warden';
// A plate's lit edge along a path.
const rimLine = (g, w, f) => strokeP(g, 'rgba(214,222,232,.55)', w, f);
// The Warden's Sallet: a rounded bowl, a keel along its top, the tail sweeping long down behind the neck with a red lining under it, a
// riveted band, and the visor raised up on its pivot so the eye slit sits on the brow.
function wardenSallet(g, rx, ry, s) {
  const bowl = () => {
    g.moveTo(rx * 1.18, ry * 0.02);
    g.quadraticCurveTo(rx * 1.2, -ry * 1.04, rx * 0.06, -ry * 1.24);
    g.quadraticCurveTo(-rx * 0.96, -ry * 1.24, -rx * 1.2, -ry * 0.5);
    g.quadraticCurveTo(-rx * 1.5, ry * 0.1, -rx * 2.0, ry * 0.5);
    g.quadraticCurveTo(-rx * 1.5, ry * 0.58, -rx * 1.0, ry * 0.42);
    g.quadraticCurveTo(-rx * 0.62, ry * 0.3, -rx * 0.5, ry * 0.0);
    g.quadraticCurveTo(rx * 0.3, -ry * 0.1, rx * 1.18, ry * 0.02);
    g.closePath();
  };
  // The red lining under the tail.
  inked(g, WDN.red, () => {
    g.moveTo(-rx * 1.96, ry * 0.52);
    g.quadraticCurveTo(-rx * 1.5, ry * 0.76, -rx * 0.9, ry * 0.5);
    g.lineTo(-rx * 1.0, ry * 0.36);
    g.closePath();
  }, 1);
  inked(g, lin(g, rx * 0.8, -ry, -rx * 1.2, ry * 0.4, WDN.steelL, WDN.steelD), bowl, 1.8);
  clipTo(g, bowl, () => {
    fillP(g, 'rgba(0,0,0,.45)', () => g.ellipse(-rx * 1.3, ry * 0.2, rx * 0.8, ry * 0.5, 0.3, 0, TAU));
    oval(g, 'rgba(230,238,246,.4)', rx * 0.4, -ry * 0.86, rx * 0.34, ry * 0.12, -0.3);
    // Flutes running back down the tail.
    for (const k of [0.2, 0.36]) strokeP(g, 'rgba(0,0,0,.45)', 0.7 * s, () => {
      g.moveTo(-rx * 0.6, -ry * (0.4 - k));
      g.quadraticCurveTo(-rx * 1.3, ry * (0.1 + k * 0.4), -rx * 1.9, ry * (0.46 + k * 0.1));
    });
    rimLine(g, 0.5 * s, () => {
      g.moveTo(-rx * 0.62, -ry * 0.14);
      g.quadraticCurveTo(-rx * 1.3, ry * 0.24, -rx * 1.88, ry * 0.46);
    });
  });
  // The keel along the top.
  for (const [c, w] of [[INK, 2.6], [WDN.steelL, 1.2]]) strokeP(g, c, w * s, () => {
    g.moveTo(rx * 0.9, -ry * 0.74);
    g.quadraticCurveTo(rx * 0.3, -ry * 1.32, -rx * 0.6, -ry * 1.1);
    g.quadraticCurveTo(-rx * 1.1, -ry * 0.8, -rx * 1.3, -ry * 0.3);
  });
  rimLine(g, 0.4 * s, () => {
    g.moveTo(rx * 0.6, -ry * 1.06);
    g.quadraticCurveTo(rx * 0.1, -ry * 1.3, -rx * 0.5, -ry * 1.16);
  });
  // The band round the bowl, bronze, riveted.
  const band = () => {
    g.moveTo(-rx * 1.2, -ry * 0.3);
    g.quadraticCurveTo(0, -ry * 0.46, rx * 1.18, -ry * 0.3);
    g.lineTo(rx * 1.18, -ry * 0.16);
    g.quadraticCurveTo(0, -ry * 0.3, -rx * 1.2, -ry * 0.12);
    g.closePath();
  };
  inked(g, lin(g, 0, -ry * 0.46, 0, -ry * 0.12, WDN.bronzeL, WDN.bronzeD), band, 0.9);
  for (let k = 0; k < 5; k++) oval(g, WDN.bronzeL, rx * (-0.9 + k * 0.48), -ry * (0.26 - 0.02 * Math.cos(k)), 0.55 * s, 0.55 * s);
  // The raised visor: a plate up over the brow on its pivot, its eye slit dark, its lower edge lit.
  const vis = () => {
    g.moveTo(-rx * 0.1, -ry * 0.46);
    g.quadraticCurveTo(rx * 0.7, -ry * 0.72, rx * 1.3, -ry * 0.5);
    g.lineTo(rx * 1.34, -ry * 0.22);
    g.quadraticCurveTo(rx * 0.7, -ry * 0.3, -rx * 0.06, -ry * 0.1);
    g.closePath();
  };
  inked(g, lin(g, 0, -ry * 0.7, 0, -ry * 0.1, WDN.steelL, WDN.steel), vis, 1.2);
  fillP(g, '#08090b', () => {
    g.moveTo(rx * 0.36, -ry * 0.42);
    g.quadraticCurveTo(rx * 0.9, -ry * 0.52, rx * 1.3, -ry * 0.4);
    g.lineTo(rx * 1.3, -ry * 0.33);
    g.quadraticCurveTo(rx * 0.9, -ry * 0.42, rx * 0.38, -ry * 0.33);
    g.closePath();
  });
  rimLine(g, 0.6 * s, () => {
    g.moveTo(rx * 0.1, -ry * 0.12);
    g.quadraticCurveTo(rx * 0.7, -ry * 0.3, rx * 1.3, -ry * 0.24);
  });
  inked(g, WDN.bronze, () => g.arc(-rx * 0.08, -ry * 0.3, 1.5 * s, 0, TAU), 0.8);
  oval(g, WDN.bronzeL, -rx * 0.12, -ry * 0.34, 0.5 * s, 0.5 * s);
}
// The Warden's Bevor: a steel plate cupping the chin and mouth up to the nose, a keel down its front, a row of breath holes, a bronze rim
// at the top and a strap round the back of the neck.
function wardenBevor(g, rx, ry, s) {
  corded(g, '#2a2018', 1.4 * s, () => {
    g.moveTo(-rx * 0.2, ry * 0.92);
    g.quadraticCurveTo(-rx * 0.7, ry * 0.84, -rx * 1.04, ry * 0.7);
  });
  const plate = () => {
    g.moveTo(-rx * 0.26, ry * 0.56);
    g.quadraticCurveTo(rx * 0.5, ry * 0.4, rx * 1.2, ry * 0.5);
    g.lineTo(rx * 1.34, ry * 0.86);
    g.quadraticCurveTo(rx * 1.3, ry * 1.32, rx * 0.6, ry * 1.46);
    g.quadraticCurveTo(-rx * 0.1, ry * 1.48, -rx * 0.36, ry * 1.12);
    g.closePath();
  };
  inked(g, lin(g, rx, ry * 0.4, -rx * 0.3, ry * 1.4, WDN.steelL, WDN.steelD), plate, 1.6);
  clipTo(g, plate, () => {
    fillP(g, 'rgba(0,0,0,.42)', () => g.rect(-rx * 0.4, ry * 1.12, rx * 1.9, ry * 0.4));
    fillP(g, 'rgba(0,0,0,.3)', () => g.rect(-rx * 0.4, ry * 0.4, rx * 0.4, ry * 1.2));
    // The keel down its front.
    strokeP(g, 'rgba(0,0,0,.6)', 0.8 * s, () => {
      g.moveTo(rx * 1.24, ry * 0.6);
      g.quadraticCurveTo(rx * 1.2, ry * 1.1, rx * 0.86, ry * 1.42);
    });
    rimLine(g, 0.6 * s, () => {
      g.moveTo(rx * 1.16, ry * 0.58);
      g.quadraticCurveTo(rx * 1.1, ry * 1.08, rx * 0.78, ry * 1.38);
    });
    // The breath holes.
    for (let k = 0; k < 4; k++) oval(g, '#08090b', rx * (0.5 + k * 0.17), ry * (0.86 + k * 0.03), 0.6 * s, 0.6 * s);
  });
  // A bronze rim along its top.
  for (const [c, w] of [[INK, 2], [WDN.bronze, 1]]) strokeP(g, c, w * s, () => {
    g.moveTo(-rx * 0.24, ry * 0.58);
    g.quadraticCurveTo(rx * 0.5, ry * 0.42, rx * 1.2, ry * 0.52);
  });
  oval(g, WDN.bronzeL, -rx * 0.1, ry * 0.98, 0.7 * s, 0.7 * s);
}
// Below the belt: three steel lames over the hips, a red cloth hanging under them at the back.
function faulds(g, P) {
  const B = O.bot;
  inked(g, WDN.redD, () => g.roundRect(-B - 2, -2, 4, 7, 1), 1);
  for (let i = 2; i >= 0; i--) {
    const y = -3 + i * 2.2;
    const w = B + 1.4 + i * 0.5;
    const lame = () => {
      g.moveTo(-w, y);
      g.lineTo(w, y);
      g.quadraticCurveTo(w + 0.6, y + 1.4, w + 0.4, y + 2.8);
      g.quadraticCurveTo(0, y + 3.4, -w - 0.4, y + 2.8);
      g.quadraticCurveTo(-w - 0.6, y + 1.4, -w, y);
      g.closePath();
    };
    inked(g, lin(g, 0, y, 0, y + 3, WDN.steelL, WDN.steelD), lame, 1);
    rimLine(g, 0.4, () => {
      g.moveTo(-w + 1, y + 0.6);
      g.lineTo(w - 1, y + 0.6);
    });
    if (i === 2) for (const x of [-w + 1.2, w - 1.4]) oval(g, WDN.bronzeL, x, y + 1.6, 0.45, 0.45);
  }
  void P;
}
function coatIn(g, P) {
  const T = O.torso;
  const B = O.bot;
  fillP(g, lin(g, 6, -T - 3, -6, 3, WDN.coatL, WDN.coat), () => g.rect(-B - 4, -T - 4, B * 2 + 10, T + 8));
  oval(g, 'rgba(0,0,0,.35)', -B - 1, -T * 0.45, 4.2, T * 0.9);
  void P;
}
// The Fluted Plate: a blackened breastplate over the chest and belly, its flutes fanning up from the waist, bronze along its edges, a lit
// keel; a gorget round the throat; the belt with a bronze buckle.
function flutedFront(g, P) {
  const T = O.torso;
  const B = O.bot;
  const brest = () => {
    g.moveTo(-B + 0.4, -T + 1.6);
    g.quadraticCurveTo(0, -T + 0.4, B + 1.2, -T + 2.4);
    g.quadraticCurveTo(B + 2.4, -T * 0.5, B + 0.8, -3);
    g.lineTo(-B + 0.2, -3);
    g.quadraticCurveTo(-B - 0.8, -T * 0.5, -B + 0.4, -T + 1.6);
    g.closePath();
  };
  inked(g, lin(g, B, -T, -B, -2, WDN.steelL, WDN.steelD), brest, 1.3);
  clipTo(g, brest, () => {
    oval(g, 'rgba(0,0,0,.45)', -B, -T * 0.5, 3.4, T * 0.6);
    // The flutes fanning up from the waist.
    for (const dx of [-5.4, -3, 3.2, 5.8]) {
      strokeP(g, 'rgba(0,0,0,.5)', 0.8, () => {
        g.moveTo(dx * 0.3 + 1, -3.4);
        g.quadraticCurveTo(dx * 0.7 + 1, -T * 0.5, dx + 1, -T + 1.4);
      });
      rimLine(g, 0.4, () => {
        g.moveTo(dx * 0.3 + 1.6, -3.4);
        g.quadraticCurveTo(dx * 0.7 + 1.6, -T * 0.5, dx + 1.6, -T + 1.4);
      });
    }
    // The keel down the middle, its hard light.
    seg(g, 'rgba(0,0,0,.5)', 1, 1.6, -T + 1, 1.2, -3);
    oval(g, 'rgba(230,238,246,.45)', 3.4, -T * 0.62, 1.2, 3.2, 0.15);
  });
  // Bronze along the arm holes and neck.
  for (const [c, w] of [[INK, 1.8], [WDN.bronze, 0.9]]) strokeP(g, c, w, () => {
    g.moveTo(-B + 0.4, -T + 1.6);
    g.quadraticCurveTo(0, -T + 0.4, B + 1.2, -T + 2.4);
  });
  // The gorget: two lames round the throat.
  for (const [y, w] of [[-T - 1.2, 4.8], [-T + 0.2, 5.6]]) {
    inked(g, lin(g, 0, y - 1, 0, y + 1.6, WDN.steelL, WDN.steelD), () => g.roundRect(-w + 1, y - 1, w * 2 - 0.4, 2.2, 1), 0.9);
    rimLine(g, 0.4, () => {
      g.moveTo(-w + 2, y - 0.5);
      g.lineTo(w - 0.4, y - 0.5);
    });
  }
  // The belt and its bronze buckle.
  inked(g, '#1a1410', () => g.roundRect(-B - 1, -3.6, B * 2 + 2, 2.8, 0.8), 1.1);
  inked(g, lin(g, 0, -4, 0, -0.4, WDN.bronzeL, WDN.bronzeD), () => g.roundRect(0, -4.2, 3.4, 3.8, 0.6), 0.9);
  inked(g, '#1a1410', () => g.rect(0.9, -3.3, 1.6, 2), 0.5);
  void P;
}
// A plated arm: the black coat sleeve, layered lames over the shoulder (bigger on the near arm), a couter with its fan at the elbow, a
// vambrace with bronze at the wrist.
function plateSleeve(g, S, Ar, near) {
  const c = near ? WDN.coat : WDN.coatF;
  for (const [col, lw] of [[INK, 7], [c, 5.4]]) strokeP(g, col, lw, () => {
    g.moveTo(S[0], S[1]);
    g.lineTo(Ar.j[0], Ar.j[1]);
    g.lineTo(Ar.e[0], Ar.e[1]);
  });
  const pl = near ? WDN.steel : WDN.steelF;
  along(g, S, Ar.j, (l) => {
    inked(g, lin(g, 0, -3.6, 0, 3.6, near ? WDN.steelL : WDN.steel, WDN.steelD), () => g.roundRect(l * 0.3, -3.4, l * 0.62, 6.8, 2), 1);
    if (near) rimLine(g, 0.5, () => {
      g.moveTo(l * 0.36, -2.6);
      g.lineTo(l * 0.86, -2.6);
    });
  });
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, lin(g, 0, -3.2, 0, 3.2, near ? WDN.steelL : WDN.steel, WDN.steelD), () => g.roundRect(l * 0.24, -3.1, l * 0.6, 6.2, 1.8), 1);
    inked(g, near ? WDN.bronze : WDN.bronzeD, () => g.roundRect(l * 0.8, -3.2, 1.4, 6.4, 0.5), 0.7);
    if (near) rimLine(g, 0.45, () => {
      g.moveTo(l * 0.3, -2.4);
      g.lineTo(l * 0.78, -2.4);
    });
  });
  // The couter and its fan.
  inked(g, pl, () => g.arc(Ar.j[0], Ar.j[1], 2.9, 0, TAU), 1);
  const a = angOf(Ar.j, Ar.e) + PI / 2;
  inked(g, pl, () => g.ellipse(Ar.j[0] + Math.cos(a) * 2.4, Ar.j[1] + Math.sin(a) * 2.4, 2.4, 1.4, a, 0, TAU), 0.8);
  if (near) oval(g, 'rgba(230,238,246,.5)', Ar.j[0] + 0.6, Ar.j[1] - 1, 1, 0.6);
  // The pauldron: three lames over the shoulder.
  const sa = angOf(S, Ar.j);
  g.save();
  g.translate(S[0], S[1]);
  g.rotate(sa - PI / 2);
  const k = near ? 1 : 0.82;
  for (let i = 2; i >= 0; i--) {
    const y = -1 + i * 2.2 * k;
    inked(g, lin(g, 0, y - 3, 0, y + 3, near ? WDN.steelL : WDN.steel, WDN.steelD), () => g.ellipse(0, y, (5.4 - i * 0.6) * k, 3 * k, 0, PI * 1.02, PI * 1.98 + 0.001, true), 1);
  }
  inked(g, lin(g, 0, -5, 0, 2, near ? WDN.steelL : WDN.steel, WDN.steelD), () => g.ellipse(0, -1.4, 5.6 * k, 4.2 * k, 0, 0, TAU), 1.2);
  if (near) {
    rimLine(g, 0.5, () => g.ellipse(0, -1.6, 4.4, 3.2, 0, PI * 1.15, PI * 1.85));
    for (const x of [-3, 3]) oval(g, WDN.bronzeL, x, -0.2, 0.5, 0.5);
  }
  g.restore();
}
function wardenGauntlet(g, Ar, near) {
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, lin(g, 0, -2.6, 0, 2.6, near ? WDN.steelL : WDN.steel, WDN.steelD), () => g.roundRect(l - 2.4, -2.7, 3.2, 5.4, 1), 0.7);
    if (near) seg(g, 'rgba(0,0,0,.5)', 0.4, l - 1, -2.4, l - 1, 2.4);
  });
}
// The Warden's Greaves: cuisses fluted over the black hose, a knee cop with its fan, a greave down the shin, pointed sabatons in lames.
function plateLeg(g, hip, L, ang, near) {
  const c = near ? WDN.coat : WDN.coatF;
  for (const [col, lw] of [[INK, 7.4], [c, 5.6]]) strokeP(g, col, lw, () => {
    g.moveTo(hip[0], hip[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(L.e[0], L.e[1]);
  }, 'butt');
  fillP(g, c, () => g.arc(L.j[0], L.j[1], 2.8, 0, TAU));
  const hi = near ? WDN.steelL : WDN.steel;
  along(g, hip, L.j, (l) => {
    inked(g, lin(g, 0, -3.8, 0, 3.8, hi, WDN.steelD), () => g.roundRect(l * 0.14, -3.8, l * 0.76, 6.4, 2), 1.1);
    strokeP(g, 'rgba(0,0,0,.5)', 0.6, () => {
      g.moveTo(l * 0.2, -1.2);
      g.lineTo(l * 0.86, -1.2);
    });
    if (near) rimLine(g, 0.5, () => {
      g.moveTo(l * 0.2, -2.8);
      g.lineTo(l * 0.84, -2.8);
    });
  });
  along(g, L.j, L.e, (l) => {
    inked(g, lin(g, 0, -3.4, 0, 3.4, hi, WDN.steelD), () => g.roundRect(l * 0.12, -3.3, l * 0.78, 6.4, 2), 1.1);
    if (near) {
      rimLine(g, 0.5, () => {
        g.moveTo(l * 0.18, -2.3);
        g.lineTo(l * 0.84, -2.3);
      });
      seg(g, 'rgba(0,0,0,.45)', 0.5, l * 0.2, 0.6, l * 0.86, 0.6);
    }
  });
  // The knee cop and its side fan.
  const kc = near ? WDN.steel : WDN.steelF;
  const a = angOf(hip, L.j) + PI / 2;
  inked(g, lin(g, 0, -3, 0, 3, hi, WDN.steelD), () => g.ellipse(L.j[0] + Math.cos(a) * 1.6, L.j[1] + Math.sin(a) * 1.6, 2.6, 2.2, a, 0, TAU), 0.9);
  inked(g, lin(g, 0, -3, 0, 3, hi, kc), () => g.arc(L.j[0], L.j[1], 3, 0, TAU), 1);
  if (near) {
    oval(g, 'rgba(230,238,246,.5)', L.j[0] + 0.8, L.j[1] - 1.1, 1, 0.6);
    oval(g, WDN.bronzeL, L.j[0], L.j[1], 0.55, 0.55);
  }
  sabaton(g, L.e, ang, near);
}
function sabaton(g, a, ang, near) {
  const Lb = O.boot[0] * 1.1;
  const h = O.boot[1];
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  const hi = near ? WDN.steelL : WDN.steel;
  inked(g, lin(g, 0, -h, 0, h, hi, WDN.steelD), () => {
    g.moveTo(-Lb * 0.34, -h * 0.6);
    g.lineTo(Lb * 0.1, -h * 0.6);
    g.quadraticCurveTo(Lb * 0.4, -h * 0.3, Lb * 0.7, -h * 0.02);
    g.lineTo(Lb * 1.02, h * 0.2);
    g.lineTo(Lb * 0.7, h * 0.36);
    g.lineTo(-Lb * 0.36, h * 0.36);
    g.closePath();
  }, 1.4);
  fillP(g, '#0c0d10', () => g.rect(-Lb * 0.34, h * 0.2, Lb * 1.04, h * 0.18));
  strokeP(g, 'rgba(0,0,0,.6)', 0.5, () => {
    for (const x of [0.22, 0.38, 0.54]) {
      g.moveTo(Lb * x, -h * (0.46 - x * 0.6));
      g.lineTo(Lb * (x - 0.06), h * 0.2);
    }
  });
  if (near) rimLine(g, 0.5, () => {
    g.moveTo(Lb * 0.12, -h * 0.5);
    g.quadraticCurveTo(Lb * 0.44, -h * 0.24, Lb * 0.96, h * 0.16);
  });
  g.restore();
}
// The Stone Flail: an ash haft banded in steel across his back, foot behind the hip, head up past the far shoulder; off its head, a
// chain, and on the chain (flailHead) the broken corner of Bourbon's carved stone, spiked with iron.
const FLAIL_A = -2.3;
const FLAIL_L = 30;
function flailFrame(P, r) {
  const p = hipPt(P, r, -2.4, 1.6);
  const a = FLAIL_A + P.lean;
  return { p, a, at: (u, v = 0) => [p[0] + Math.cos(a) * u - Math.sin(a) * v, p[1] + Math.sin(a) * u + Math.cos(a) * v] };
}
function flailBack(g, P, r) {
  const F = flailFrame(P, r);
  g.save();
  g.translate(F.p[0], F.p[1]);
  g.rotate(F.a);
  const L = FLAIL_L;
  for (const [c, w] of [[INK, 3.8], [WDN.haft, 2.4]]) seg(g, c, w, 0, 0, L, 0);
  seg(g, 'rgba(255,220,180,.25)', 0.5, 1, -0.7, L - 2, -0.7);
  // Grip wrapped in leather, steel bands, the iron cap where the chain's ring sits.
  for (let k = 0; k < 4; k++) seg(g, '#1a1410', 0.8, 1 + k * 1.4, -1.2, 1.8 + k * 1.4, 1.2);
  for (const x of [L * 0.45, L * 0.75]) inked(g, WDN.steel, () => g.rect(x, -1.5, 1.2, 3), 0.6);
  inked(g, lin(g, 0, -2, 0, 2, WDN.steelL, WDN.steelD), () => g.roundRect(L - 1, -1.8, 3.4, 3.6, 0.8), 0.9);
  for (const [c, w] of [[INK, 1.8], [WDN.steelL, 0.8]]) strokeP(g, c, w, () => g.arc(L + 3.2, 0, 1.3, 0, TAU));
  g.restore();
}
function flailHead(g, P, r) {
  const F = flailFrame(P, r);
  const top = F.at(FLAIL_L + 4.4);
  const glow = wardenFull();
  hung(g, 'flail', top, 260, (h, p, a, st, u) => {
    const c = chainPts(p, a, 4, 1.9 * u, st.ph, 0.15);
    for (let i = 1; i < c.length; i++) {
      const m = mid(c[i - 1], c[i]);
      const an = angOf(c[i - 1], c[i]);
      for (const [col, w] of [[INK, 1.4], [WDN.steelL, 0.6]]) strokeP(h, col, w * u, () => h.ellipse(m[0], m[1], 1.2 * u, (i % 2 ? 0.7 : 0.35) * u, an, 0, TAU));
    }
    const e = c[c.length - 1];
    h.save();
    h.translate(e[0], e[1]);
    h.rotate(a - PI / 2 + Math.sin(st.ph * 0.7) * 0.2 * st.sp);
    h.scale(u, u);
    // Down +y: an iron collar, then the stone: a broken wedge, its old face carved with a spiral, iron spikes driven through it.
    for (const [sx, sy, ln, an] of [[-4.6, 5.4, 3, -2.6], [4.8, 4.6, 3, -0.5], [-3.4, 10.6, 3.2, 2.4], [4.2, 10, 3.2, 0.7], [0.4, 12.6, 3.2, PI / 2], [0.2, 2.8, 2, -PI / 2 + 0.6]]) {
      inked(h, WDN.steelL, () => {
        h.moveTo(sx + Math.cos(an + PI / 2) * 1, sy + Math.sin(an + PI / 2) * 1);
        h.lineTo(sx + Math.cos(an) * ln, sy + Math.sin(an) * ln);
        h.lineTo(sx + Math.cos(an - PI / 2) * 1, sy + Math.sin(an - PI / 2) * 1);
        h.closePath();
      }, 0.7);
    }
    const rock = () => {
      h.moveTo(-1.8, 2.4);
      h.lineTo(3.6, 2.8);
      h.lineTo(5.6, 6.4);
      h.lineTo(4.8, 10.8);
      h.lineTo(1.2, 12.8);
      h.lineTo(-3.4, 11.4);
      h.lineTo(-5.4, 6.8);
      h.closePath();
    };
    inked(h, lin(h, 4, 2, -4, 12, WDN.stoneL, WDN.stoneD), rock, 1.4);
    clipTo(h, rock, () => {
      fillP(h, 'rgba(30,24,16,.35)', () => h.ellipse(-4, 8, 2.6, 5, 0, 0, TAU));
      // The broken side, darker and rough.
      fillP(h, 'rgba(40,34,26,.5)', () => {
        h.moveTo(3.6, 2.8);
        h.lineTo(5.6, 6.4);
        h.lineTo(4.8, 10.8);
        h.lineTo(2.4, 8);
        h.closePath();
      });
      strokeP(h, WDN.crack, 0.6, () => {
        h.moveTo(-1, 3);
        h.lineTo(0, 5.4);
        h.lineTo(-1.6, 7.4);
      });
      // The carving: a spiral, like the stone it came from.
      const sp = [];
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const an = t * TAU * 1.5;
        sp.push([-0.6 + Math.cos(an) * t * 2.6, 7.8 + Math.sin(an) * t * 2.4]);
      }
      strokeP(h, glow ? WDN.glow : 'rgba(30,24,16,.8)', glow ? 0.8 : 0.7, () => poly(h, sp));
      if (glow) {
        const gl = h.createRadialGradient(-0.6, 7.8, 0, -0.6, 7.8, 6);
        gl.addColorStop(0, 'rgba(150,240,190,.35)');
        gl.addColorStop(1, 'rgba(150,240,190,0)');
        fillP(h, gl, () => h.arc(-0.6, 7.8, 6, 0, TAU));
      }
      oval(h, 'rgba(255,245,220,.25)', 2, 4, 1.6, 0.8, 0.3);
    });
    inked(h, lin(h, -3, 0, 3, 0, WDN.steelL, WDN.steelD), () => h.roundRect(-2.6, 0.6, 5.2, 2.4, 0.8), 0.9);
    h.restore();
  }, 48, 5);
}

// ==================================================================================================================================
// THE MOURNER (built as "The Wraith" in the other version; renamed here, since this build has a Wraith). In the style of Shade (wg003, Dec 16: "a new set in the style of the boss Shade"): her slate, her pale and her silver, but
// worn by a mourner who came back. A hood drawn up into a snuffer's cone with a silver ring at its point, the face inside it dark; a
// porcelain mask from the eyes down with the mouth sewn shut; black lames under a pale shroud wound at the throat and pinned with a silver
// crescent; a slate cloak to the boots, torn at the hem, that trails smoke. References: the pleurants (the hooded mourners round the tombs
// of the Dukes of Burgundy, their faces lost in the cowl), laminar armour (lames riveted on leather), a church candle snuffer (the cone
// and its ring), the stitched mouths of folk-tale revenants. Original: no named character's mask, hood or blade. Unlocked by beating Shade
// on Legend (campaign.js `BOSS_SETS`).
// ==================================================================================================================================
const MOURN = { lit: '#5d6b82', cloth: '#3f4a5c', clothD: '#283141', deep: '#111620', far: '#232b38', clothL: 'rgba(178,194,216,.5)', lame: '#2a303d', lameD: '#1b2029', lameL: 'rgba(200,212,232,.45)', pale: '#cfd5de', paleD: '#8b94a3', paleS: '#f1f4f8', silver: '#e8edf4', silverD: '#8f9bad', strap: '#38312c', strapD: '#211c19', ash: 'rgba(30,33,40,', thread: '#15171c', smoke: 'rgba(150,162,182,' };
// A silver highlight dot (rivets, the ring's catch of light).
const moSilverDot = (g, x, y, r) => {
  inked(g, MOURN.silver, () => g.arc(x, y, r, 0, TAU), Math.max(0.3, r * 0.5));
  fillP(g, 'rgba(255,255,255,.85)', () => g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, TAU));
};
// The crescent: a silver moon on its back, horns up.
function moCrescent(g, x, y, r, glow) {
  if (glow) {
    const gl = g.createRadialGradient(x, y, 0, x, y, r * 3);
    gl.addColorStop(0, 'rgba(220,232,255,.45)');
    gl.addColorStop(1, 'rgba(220,232,255,0)');
    fillP(g, gl, () => g.arc(x, y, r * 3, 0, TAU));
  }
  inked(g, MOURN.silver, () => {
    g.arc(x, y, r, 0.15 * PI, 0.85 * PI);
    g.arc(x, y - r * 0.42, r * 0.78, 0.92 * PI, 0.08 * PI, true);
    g.closePath();
  }, Math.max(0.4, r * 0.32));
  strokeP(g, 'rgba(255,255,255,.9)', r * 0.18, () => g.arc(x, y, r * 0.72, 0.35 * PI, 0.65 * PI));
}
// Smoke puffs drifting up and back from x, y (cheap: three to five soft discs, a grey under each so it reads on pale ground).
function moWisp(g, x, y, ph, back, n, u, o0) {
  for (let i = 0; i < n; i++) {
    const k = (ph * 0.3 + i / n) % 1;
    const px = x + (back * 7 * k + Math.sin(ph + i * 2.3) * 1.4 * k) * u;
    const py = y - (1 + 9 * k) * u;
    const rad = (0.9 + 2.4 * k) * u;
    const o = o0 * (1 - k);
    fillP(g, `rgba(30,34,42,${(o * 0.6).toFixed(3)})`, () => g.arc(px + 0.3 * u, py + 0.4 * u, rad * 1.05, 0, TAU));
    fillP(g, `${MOURN.smoke}${o.toFixed(3)})`, () => g.arc(px, py, rad, 0, TAU));
  }
}

// The Snuffer Cowl: slate wool over the back and crown of his head, drawn up behind into a stiff point swept back, a silver snuffer ring
// round it and its tip capped in silver like the snuffer's bell; the front falls deep over the brow and a heavy rolled rim rounds the
// opening, the face inside it in deep shade (hatShade). Its seam is stitched up the back, as Shade's is. Swept back and stiff, never
// flopped forward: a soft cone that falls forward reads as a nightcap.
const moCOWL_TIP = (rx, ry) => [-rx * 1.78, -ry * 1.5];
// A point on a quadratic curve.
const moQpt = (a, c, b, t) => [(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]];
function moSnufferCowl(g, rx, ry, s) {
  const full = fullSet() === 'mourner';
  const tip = moCOWL_TIP(rx, ry);
  // The point's two edges: up the back from the skull, and down its front to the crown.
  const back = [[-rx * 0.98, -ry * 1.08], [-rx * 1.3, -ry * 1.22], tip];
  const front = [tip, [-rx * 0.92, -ry * 1.56], [-rx * 0.1, -ry * 1.3]];
  const opening = () => {
    g.quadraticCurveTo(rx * 0.6, -ry * 0.14, -rx * 0.38, -ry * 0.02);
    g.quadraticCurveTo(-rx * 0.7, ry * 0.5, -rx * 0.42, ry * 1.08);
  };
  const hood = () => {
    g.moveTo(-rx * 1.04, ry * 1.06);
    g.bezierCurveTo(-rx * 1.36, ry * 0.12, -rx * 1.26, -ry * 0.7, -rx * 0.98, -ry * 1.08);
    // The point: up and back to the tip, then its front edge down to the crown.
    g.quadraticCurveTo(back[1][0], back[1][1], tip[0], tip[1]);
    g.quadraticCurveTo(front[1][0], front[1][1], front[2][0], front[2][1]);
    // Over the brow, the front drawn down to a point past it, the way a cowl's edge falls.
    g.bezierCurveTo(rx * 0.7, -ry * 1.24, rx * 1.2, -ry * 0.7, rx * 1.34, ry * 0.12);
    opening();
    g.quadraticCurveTo(-rx * 0.8, ry * 1.16, -rx * 1.04, ry * 1.06);
    g.closePath();
  };
  const grad = g.createLinearGradient(-rx, -ry * 1.8, rx * 0.6, ry);
  grad.addColorStop(0, MOURN.lit);
  grad.addColorStop(0.55, MOURN.cloth);
  grad.addColorStop(1, MOURN.clothD);
  inked(g, grad, hood, 1.8);
  clipTo(g, hood, () => {
    // Wool light: the back of the skull in shade, a soft light down the point, shade inside the fall of the brow.
    fillP(g, 'rgba(8,11,17,.38)', () => g.ellipse(-rx * 1.1, ry * 0.3, rx * 0.46, ry * 1.1, 0, 0, TAU));
    fillP(g, 'rgba(170,188,214,.16)', () => g.ellipse(-rx * 0.74, -ry * 1.5, rx * 0.16, ry * 0.42, 0.35, 0, TAU));
    fillP(g, 'rgba(8,11,17,.42)', () => g.ellipse(rx * 0.9, -ry * 0.06, rx * 0.5, ry * 0.18, 0.1, 0, TAU));
    // Folds gathering into the point.
    strokeP(g, 'rgba(8,11,17,.5)', 0.9 * s, () => {
      g.moveTo(-rx * 1.24, -ry * 1.72);
      g.quadraticCurveTo(-rx * 0.86, -ry * 1.2, -rx * 0.5, -ry * 0.7);
      g.moveTo(-rx * 0.96, -ry * 1.6);
      g.quadraticCurveTo(-rx * 0.4, -ry * 1.14, rx * 0.1, -ry * 0.8);
    });
    strokeP(g, 'rgba(190,204,226,.22)', 0.6 * s, () => {
      g.moveTo(-rx * 1.1, -ry * 1.7);
      g.quadraticCurveTo(-rx * 0.7, -ry * 1.24, -rx * 0.3, -ry * 0.86);
    });
  });
  // The seam up the back to the point, stitched in pale thread.
  strokeP(g, 'rgba(8,11,17,.6)', 0.9 * s, () => {
    g.moveTo(-rx * 1.0, ry * 0.4);
    g.quadraticCurveTo(-rx * 1.1, -ry * 1.0, -rx * 1.22, -ry * 1.62);
  });
  g.setLineDash([1.1 * s, 1.2 * s]);
  strokeP(g, 'rgba(190,204,226,.55)', 0.5 * s, () => {
    g.moveTo(-rx * 0.92, ry * 0.34);
    g.quadraticCurveTo(-rx * 1.02, -ry * 0.96, -rx * 1.14, -ry * 1.58);
  });
  g.setLineDash([]);
  strokeP(g, MOURN.clothL, 0.7 * s, () => {
    g.moveTo(tip[0] + rx * 0.1, tip[1] + ry * 0.06);
    g.quadraticCurveTo(-rx * 0.7, -ry * 1.66, -rx * 0.1, -ry * 1.38);
    g.bezierCurveTo(rx * 0.66, -ry * 1.3, rx * 1.14, -ry * 0.76, rx * 1.26, -ry * 0.06);
  });
  // The snuffer ring round the point: a silver band, a fine line of light.
  const ra = moQpt(...back, 0.72);
  const rb = moQpt(...front, 0.38);
  for (const [c, w] of [[INK, 2.9], [MOURN.silverD, 2.1], [MOURN.silver, 1.1]]) strokeP(g, c, w * s, () => {
    g.moveTo(ra[0], ra[1]);
    g.quadraticCurveTo(lerp(ra[0], rb[0], 0.5) + rx * 0.06, lerp(ra[1], rb[1], 0.5) + ry * 0.08, rb[0], rb[1]);
  }, 'butt');
  strokeP(g, 'rgba(255,255,255,.85)', 0.4 * s, () => {
    g.moveTo(ra[0] + rx * 0.05, ra[1] - ry * 0.02);
    g.quadraticCurveTo(lerp(ra[0], rb[0], 0.5) + rx * 0.06, lerp(ra[1], rb[1], 0.5) + ry * 0.02, rb[0] - rx * 0.03, rb[1] - ry * 0.05);
  });
  // The tip capped in silver, the snuffer's bell.
  const cb = moQpt(...back, 0.88);
  const cf = moQpt(...front, 0.14);
  inked(g, MOURN.silver, () => {
    g.moveTo(tip[0], tip[1]);
    g.lineTo(cf[0], cf[1]);
    g.quadraticCurveTo(lerp(cb[0], cf[0], 0.5) + 0.4 * s, lerp(cb[1], cf[1], 0.5) + 0.6 * s, cb[0], cb[1]);
    g.closePath();
  }, 0.6);
  // The rolled rim round the opening and the fallen front: thick wool, a cold light along it, ink inside it.
  const rim = () => {
    g.moveTo(rx * 1.34, ry * 0.12);
    opening();
  };
  strokeP(g, INK, 3.4 * s, rim);
  strokeP(g, MOURN.cloth, 2.4 * s, rim);
  strokeP(g, 'rgba(196,210,230,.5)', 0.7 * s, () => {
    g.moveTo(rx * 1.24, ry * 0.02);
    g.quadraticCurveTo(rx * 0.6, -ry * 0.26, -rx * 0.34, -ry * 0.12);
    g.quadraticCurveTo(-rx * 0.62, ry * 0.2, -rx * 0.68, ry * 0.5);
  });
  strokeP(g, 'rgba(6,8,12,.75)', 0.9 * s, () => {
    g.moveTo(rx * 1.2, ry * 0.22);
    g.quadraticCurveTo(rx * 0.6, -ry * 0.02, -rx * 0.3, ry * 0.1);
  });
  // Unworn by the wind (portraits, the wardrobe), the full set's smoke rises from the point; live, overHead draws it on its spring.
  if (full) moWisp(g, tip[0], tip[1] - 0.6 * s, 1.3, -0.4, 4, s, 0.5);
}
// The Sewn Hush: a porcelain plate from under the eyes to the chin, standing a little proud of the face. Its mouth is sewn shut with black
// thread; ash runs down from both eyes; a hairline crack from the cheek. Bound behind by the cowl (no knot of its own).
function moSewnHush(g, rx, ry, s) {
  const full = fullSet() === 'mourner';
  const plate = () => {
    g.moveTo(-rx * 0.56, ry * 0.7);
    g.quadraticCurveTo(-rx * 0.1, ry * 0.6, rx * 0.3, ry * 0.68);
    g.quadraticCurveTo(rx * 0.62, ry * 0.7, rx * 0.86, ry * 0.5);
    // The nose's ridge, then down the front past the sewn mouth to the chin.
    g.quadraticCurveTo(rx * 1.08, ry * 0.42, rx * 1.2, ry * 0.66);
    g.lineTo(rx * 1.12, ry * 0.78);
    g.quadraticCurveTo(rx * 1.18, ry * 0.9, rx * 1.12, ry * 1.02);
    g.quadraticCurveTo(rx * 1.04, ry * 1.2, rx * 0.68, ry * 1.24);
    g.quadraticCurveTo(rx * 0.0, ry * 1.26, -rx * 0.5, ry * 1.04);
    g.closePath();
  };
  const gr = g.createLinearGradient(rx * 0.9, ry * 0.5, -rx * 0.4, ry * 1.2);
  gr.addColorStop(0, MOURN.paleS);
  gr.addColorStop(0.45, MOURN.pale);
  gr.addColorStop(1, MOURN.paleD);
  inked(g, gr, plate, 1.4);
  clipTo(g, plate, () => {
    // Shade under the cheekbone and along the jaw's turn.
    fillP(g, 'rgba(40,48,62,.3)', () => g.ellipse(rx * 0.3, ry * 1.12, rx * 0.7, ry * 0.16, -0.05, 0, TAU));
    fillP(g, 'rgba(40,48,62,.28)', () => g.ellipse(-rx * 0.4, ry * 0.9, rx * 0.3, ry * 0.4, 0, 0, TAU));
    // Ash run from each eye: from under the eyepiece and the bare eye, dark at the top, thinning.
    for (const [x, len, w] of [[rx * 0.46, ry * 0.46, 1.3], [-rx * 0.1, ry * 0.36, 1.1]]) {
      const ash = g.createLinearGradient(0, ry * 0.62, 0, ry * 0.62 + len);
      ash.addColorStop(0, MOURN.ash + '.85)');
      ash.addColorStop(1, MOURN.ash + '0)');
      fillP(g, ash, () => {
        g.moveTo(x - w * s, ry * 0.6);
        g.quadraticCurveTo(x - w * 0.2 * s, ry * 0.62 + len * 0.6, x + 0.2 * s, ry * 0.62 + len);
        g.quadraticCurveTo(x + w * 0.4 * s, ry * 0.62 + len * 0.5, x + w * s, ry * 0.6);
        g.closePath();
      });
    }
    // The crack, from the top edge down across the cheek.
    strokeP(g, 'rgba(30,34,42,.75)', 0.45 * s, () => {
      g.moveTo(rx * 0.08, ry * 0.62);
      g.lineTo(rx * 0.16, ry * 0.76);
      g.lineTo(rx * 0.1, ry * 0.84);
      g.lineTo(rx * 0.22, ry * 0.98);
      g.moveTo(rx * 0.16, ry * 0.76);
      g.lineTo(rx * 0.26, ry * 0.8);
    });
    // A hard glaze down the front, the porcelain's own shine.
    strokeP(g, 'rgba(255,255,255,.8)', 0.6 * s, () => {
      g.moveTo(rx * 1.02, ry * 0.56);
      g.quadraticCurveTo(rx * 1.08, ry * 0.7, rx * 1.02, ry * 0.8);
    });
  });
  // The mouth: a hard seam, sewn across with black thread, each stitch pulled tight.
  const m0 = [rx * 0.6, ry * 0.95];
  const m1 = [rx * 1.14, ry * 0.92];
  strokeP(g, 'rgba(20,22,28,.9)', 0.8 * s, () => {
    g.moveTo(m0[0], m0[1]);
    g.quadraticCurveTo(rx * 0.88, ry * 0.97, m1[0], m1[1]);
  });
  for (let k = 0; k < 5; k++) {
    const x = lerp(m0[0] + rx * 0.04, m1[0] - rx * 0.06, k / 4);
    const y = lerp(m0[1], m1[1], k / 4) + 0.15 * s;
    strokeP(g, MOURN.thread, 0.55 * s, () => {
      g.moveTo(x - 0.35 * s, y - 1.1 * s);
      g.lineTo(x + 0.35 * s, y + 1.1 * s);
    });
    fillP(g, 'rgba(20,22,28,.8)', () => {
      g.arc(x - 0.35 * s, y - 1.1 * s, 0.22 * s, 0, TAU);
      g.arc(x + 0.35 * s, y + 1.1 * s, 0.22 * s, 0, TAU);
    });
  }
  // A light along the plate's top edge, so it holds its shape against the shade above it.
  strokeP(g, 'rgba(255,255,255,.55)', 0.5 * s, () => {
    g.moveTo(-rx * 0.4, ry * 0.7);
    g.quadraticCurveTo(-rx * 0.1, ry * 0.63, rx * 0.3, ry * 0.7);
    g.quadraticCurveTo(rx * 0.62, ry * 0.72, rx * 0.84, ry * 0.54);
  });
  // With the whole set the bare eye catches a cold light in the cowl's dark.
  if (full) {
    const gl = g.createRadialGradient(5.8, 5, 0, 5.8, 5, 3.2 * s);
    gl.addColorStop(0, 'rgba(214,228,255,.55)');
    gl.addColorStop(1, 'rgba(214,228,255,0)');
    fillP(g, gl, () => g.arc(5.8, 5, 3.2 * s, 0, TAU));
    fillP(g, 'rgba(240,246,255,.95)', () => g.arc(6.3, 4.3, 0.55 * s, 0, TAU));
  }
}

// The Grave Lames: rows of black lames riveted over slate wool, a short skirt of torn slate strips over the hips, a pale shroud wound
// round the throat and over the near shoulder pinned with the silver crescent, a strap across the chest with three throwing knives, smoke
// vials on the belt. The near sleeve carries the set when the rifle is up: a plated pauldron edged in silver and the forearm cross-bound
// in pale wraps, both drawn over the gun.
function moLamesUnder(g, P) {
  const B = O.bot;
  // Torn strips over the hips, alternately slate and deep.
  for (let k = 0; k < 6; k++) {
    const x = -B - 1.2 + k * B * 0.4;
    const L = 5.4 + ((k * 7) % 3) * 0.9;
    inked(g, k % 2 ? MOURN.far : MOURN.cloth, () => {
      g.moveTo(x, -2.2);
      g.lineTo(x + B * 0.46, -2.2);
      g.lineTo(x + B * 0.42, L - 1.2);
      g.lineTo(x + B * 0.3, L - 0.2);
      g.lineTo(x + B * 0.22, L - 1.6);
      g.lineTo(x + B * 0.08, L + 0.4);
      g.lineTo(x + 0.1, L - 1);
      g.closePath();
    }, 0.9);
  }
  // The light along the front strips' edge.
  strokeP(g, MOURN.clothL, 0.5, () => {
    g.moveTo(B * 0.9, -1.8);
    g.lineTo(B * 1.0, 4.4);
  });
  void P;
}
function moLamesIn(g, P) {
  const T = O.torso;
  const B = O.bot;
  // Slate wool at the shoulders, the back in shade.
  fillP(g, 'rgba(0,0,0,.28)', () => g.rect(-B - 2, -T - 1, B * 0.8, T + 2));
  // The lames: six bands down the chest and belly, each overlapping the one below, lit along the top, a rivet at the front.
  for (let k = 0; k < 6; k++) {
    const y = -T * 0.7 + k * 1.95;
    const lame = () => g.roundRect(-B - 1.6, y, B * 2 + 3.6, 2.3, 0.6);
    inked(g, k % 2 ? MOURN.lameD : MOURN.lame, lame, 0.7);
    strokeP(g, MOURN.lameL, 0.4, () => {
      g.moveTo(-B * 0.4, y + 0.45);
      g.lineTo(B + 1.4, y + 0.45);
    });
    moSilverDot(g, B * 0.72 - k * 0.12, y + 1.15, 0.38);
  }
  // The leather they're laced to, showing at the side.
  strokeP(g, MOURN.strapD, 0.7, () => {
    g.moveTo(-B * 0.5, -T * 0.7);
    g.lineTo(-B * 0.56, -0.6);
  });
  void P;
}
function moLamesFront(g, P) {
  const T = O.torso;
  const B = O.bot;
  // The belt: black leather, a plain iron buckle, three smoke vials in loops.
  inked(g, MOURN.strapD, () => g.roundRect(-B - 0.6, -3.2, B * 2 + 1.4, 2.4, 0.5), 1);
  inked(g, MOURN.silverD, () => g.roundRect(B * 0.5, -3.6, 2.2, 3.1, 0.4), 0.6);
  fillP(g, MOURN.strapD, () => g.rect(B * 0.5 + 0.6, -3, 1, 1.9));
  for (let k = 0; k < 3; k++) {
    const x = -B * 0.62 + k * 2.1;
    const dy = (k % 2) * 0.3;
    inked(g, '#1e2430', () => g.roundRect(x - 0.7, -4.4 + dy, 1.4, 4.2, 0.6), 0.55);
    fillP(g, 'rgba(160,172,192,.55)', () => g.roundRect(x - 0.42, -3.2 + dy, 0.84, 2.4, 0.4));
    inked(g, '#4a3a2c', () => g.rect(x - 0.55, -5.1 + dy, 1.1, 0.9), 0.35);
  }
  // The knife strap, shoulder to hip, and three knives in it, blades up.
  corded(g, MOURN.strap, 1.4, () => {
    g.moveTo(O.top + 1.2, -T + 0.6);
    g.lineTo(-B * 0.2, -2.8);
  });
  for (let k = 0; k < 3; k++) {
    const p = [lerp(O.top + 0.8, -B * 0.1, 0.22 + k * 0.2), lerp(-T + 0.6, -2.8, 0.22 + k * 0.2)];
    // The blade, leaf-shaped, standing up out of its loop; then the grip below.
    inked(g, MOURN.silver, () => {
      g.moveTo(p[0] - 0.55, p[1]);
      g.quadraticCurveTo(p[0] - 0.7, p[1] - 2.2, p[0] + 0.3, p[1] - 3.6);
      g.quadraticCurveTo(p[0] + 0.75, p[1] - 2, p[0] + 0.55, p[1]);
      g.closePath();
    }, 0.45);
    strokeP(g, MOURN.silverD, 0.3, () => {
      g.moveTo(p[0], p[1] - 0.2);
      g.lineTo(p[0] + 0.2, p[1] - 3);
    });
    inked(g, MOURN.strapD, () => g.rect(p[0] - 0.45, p[1], 0.9, 1.6), 0.35);
  }
}
// After the scarf: the shroud round the throat and over the near shoulder, its end hanging down the chest, the crescent pinning it.
function moLamesTop(g, P) {
  const T = O.torso;
  const full = fullSet() === 'mourner';
  const wrap = () => {
    g.moveTo(-O.top - 2.6, -T - 1.6);
    g.quadraticCurveTo(-O.top * 0.2, -T - 3.4, O.top + 2.4, -T - 1.2);
    g.quadraticCurveTo(O.top + 3.4, -T + 1.6, O.top + 1.6, -T + 3);
    g.quadraticCurveTo(-O.top * 0.2, -T + 2.4, -O.top - 2.4, -T + 1.6);
    g.closePath();
  };
  // The hanging end, from the knot down over the chest to a torn point.
  const end = () => {
    g.moveTo(O.top + 0.6, -T + 1.2);
    g.quadraticCurveTo(O.top + 2.6, -T + 4.6, O.top + 1.6, -T + 8.6);
    g.lineTo(O.top + 0.9, -T + 7.6);
    g.lineTo(O.top + 0.2, -T + 9.2);
    g.quadraticCurveTo(-O.top * 0.1, -T + 5, O.top - 1.4, -T + 1.8);
    g.closePath();
  };
  inked(g, MOURN.paleD, end, 1.1);
  clipTo(g, end, () => strokeP(g, MOURN.pale, 0.9, () => {
    g.moveTo(O.top + 1.4, -T + 2);
    g.quadraticCurveTo(O.top + 2.2, -T + 5, O.top + 1.4, -T + 8);
  }));
  inked(g, MOURN.pale, wrap, 1.2);
  clipTo(g, wrap, () => {
    // The wound folds round the throat.
    strokeP(g, 'rgba(70,80,96,.55)', 0.6, () => {
      g.moveTo(-O.top - 1.6, -T - 0.4);
      g.quadraticCurveTo(-O.top * 0.1, -T - 2.2, O.top + 1.6, -T - 0.2);
      g.moveTo(-O.top - 1.2, -T + 0.8);
      g.quadraticCurveTo(0, -T - 0.6, O.top + 2.2, -T + 1.4);
    });
    fillP(g, 'rgba(60,70,86,.4)', () => g.ellipse(-O.top - 1.6, -T, 2, 2.4, 0, 0, TAU));
  });
  strokeP(g, 'rgba(255,255,255,.6)', 0.5, () => {
    g.moveTo(-O.top - 1.4, -T - 2);
    g.quadraticCurveTo(-O.top * 0.2, -T - 3.2, O.top + 1.8, -T - 1.3);
  });
  moCrescent(g, O.top + 1.2, -T + 0.8, 1.5, full);
}
function moLamesSleeve(g, S, Ar, near) {
  const c = near ? MOURN.cloth : MOURN.far;
  for (const [col, lw] of [[INK, 6.2], [c, 4.6]]) strokeP(g, col, lw, () => {
    g.moveTo(S[0], S[1]);
    g.lineTo(Ar.j[0], Ar.j[1]);
    g.lineTo(Ar.e[0], Ar.e[1]);
  });
  // The forearm: a black bracer cross-bound in pale wraps (on both arms; brighter on the near one).
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, near ? MOURN.lame : MOURN.lameD, () => g.roundRect(l * 0.2, -2.5, l * 0.74, 5, 1), 0.8);
    const wrapC = near ? MOURN.pale : MOURN.paleD;
    for (let k = 0; k < 3; k++) {
      const x = l * (0.26 + k * 0.22);
      strokeP(g, INK, 1.4, () => {
        g.moveTo(x, -2.4);
        g.lineTo(x + l * 0.16, 2.4);
        g.moveTo(x + l * 0.16, -2.4);
        g.lineTo(x, 2.4);
      });
      strokeP(g, wrapC, 0.7, () => {
        g.moveTo(x, -2.4);
        g.lineTo(x + l * 0.16, 2.4);
        g.moveTo(x + l * 0.16, -2.4);
        g.lineTo(x, 2.4);
      });
    }
  });
  if (!near) return;
  // The pauldron: three lames over the shoulder, a size up so it reads at fight size, slate lit from above and every lame edged in silver,
  // the top one with a pale crescent struck in it and a silver rivet; drawn over the gun with the near arm.
  along(g, S, Ar.j, (l) => {
    g.save();
    g.scale(1.22, 1.22);
    for (let k = 2; k >= 0; k--) {
      const x = -1.4 + k * 1.9;
      const pl = () => {
        g.moveTo(x, -3.8 + k * 0.3);
        g.quadraticCurveTo(x + 2.6, -4.4 + k * 0.3, x + 3.4, -1.2);
        g.lineTo(x + 3.2, 3.6 - k * 0.3);
        g.quadraticCurveTo(x + 1.2, 4.4 - k * 0.3, x - 0.4, 3.4 - k * 0.3);
        g.closePath();
      };
      inked(g, k ? MOURN.cloth : MOURN.lit, pl, 0.9);
      strokeP(g, MOURN.silver, k ? 0.5 : 0.75, () => {
        g.moveTo(x + 0.2, -3.5 + k * 0.3);
        g.quadraticCurveTo(x + 2.4, -4 + k * 0.3, x + 3.1, -1.2);
        g.lineTo(x + 2.9, 3.2 - k * 0.3);
      });
    }
    moCrescent(g, 0.6, 0.6, 1.2, false);
    moSilverDot(g, 0.9, -2.2, 0.5);
    g.restore();
    void l;
  });
}
// Black gloves, a silver ring of knuckle plate.
function moWraithGlove(g, Ar, near) {
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, near ? '#1c2029' : '#14171d', () => g.roundRect(l - 3, -2.4, 2.6, 4.8, 0.7), 0.6);
    if (near) strokeP(g, MOURN.silverD, 0.5, () => {
      g.moveTo(l - 0.7, -1.8);
      g.lineTo(l - 0.7, 1.8);
    });
  });
}
// The Hush Wraps: slate trousers, a pale wrap crossed from knee to ankle, soft black boots strapped at the instep (no heel to ring).
function moHushLeg(g, hip, L, ang, near) {
  const c = near ? MOURN.cloth : MOURN.far;
  for (const [col, lw] of [[INK, 7.2], [c, 5.4]]) strokeP(g, col, lw, () => {
    g.moveTo(hip[0], hip[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(L.e[0], L.e[1]);
  }, 'butt');
  fillP(g, c, () => g.arc(L.j[0], L.j[1], 2.7, 0, TAU));
  if (near) strokeP(g, MOURN.clothL, 0.5, () => {
    const a = mid(hip, L.j, 0.15);
    g.moveTo(a[0] + 1.8, a[1]);
    g.lineTo(L.j[0] + 1.8, L.j[1]);
  });
  // The shin: the wrap crossed four times down to the boot.
  along(g, L.j, L.e, (l) => {
    const wc = near ? MOURN.pale : MOURN.paleD;
    for (let k = 0; k < 4; k++) {
      const x = l * (0.08 + k * 0.22);
      const d = l * 0.2;
      for (const [col, w] of [[INK, 1.5], [wc, 0.8]]) strokeP(g, col, w, () => {
        g.moveTo(x, -2.9);
        g.lineTo(x + d, 2.9);
        g.moveTo(x + d, -2.9);
        g.lineTo(x, 2.9);
      });
    }
  });
  moHushBoot(g, L.e, ang, near);
}
function moHushBoot(g, a, ang, near) {
  const [Lb, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  const col = near ? '#1d222c' : '#13161d';
  inked(g, col, () => {
    g.moveTo(-Lb * 0.3, -h * 0.86);
    g.lineTo(Lb * 0.12, -h * 0.86);
    g.quadraticCurveTo(Lb * 0.26, -h * 0.24, Lb * 0.62, -h * 0.16);
    g.quadraticCurveTo(Lb * 0.92, -h * 0.06, Lb * 0.86, h * 0.4);
    g.lineTo(-Lb * 0.32, h * 0.4);
    g.closePath();
  }, 1.4);
  // The strap over the instep and its silver catch; a soft sole, no heel.
  for (const [cc, w] of [[INK, 1.6], [MOURN.strap, 0.9]]) strokeP(g, cc, w, () => {
    g.moveTo(Lb * 0.1, -h * 0.76);
    g.lineTo(Lb * 0.36, h * 0.34);
  });
  fillP(g, MOURN.silver, () => g.arc(Lb * 0.22, -h * 0.26, 0.4, 0, TAU));
  inked(g, '#0c0e12', () => g.rect(-Lb * 0.34, h * 0.34, Lb * 1.22, h * 0.14), 0.5);
  if (near) fillP(g, 'rgba(180,196,220,.3)', () => g.ellipse(Lb * 0.52, -h * 0.06, Lb * 0.14, h * 0.07, 0.25, 0, TAU));
  g.restore();
}
// The Tattered Shroud: the cloak's yoke across the back of his shoulders and a short blade across the small of his back (baked); the
// cloak itself hangs from the shoulders to the boots on a spring, its hem torn into tongues (shroudLive). With the whole set, smoke trails
// off the hem as he moves.
function moShroudBack(g, P, r) {
  const T = O.torso;
  const B = O.bot;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  inked(g, MOURN.cloth, () => {
    g.moveTo(-O.top - 3.8, -T - 2.2);
    g.quadraticCurveTo(-O.top, -T - 3.8, O.top + 1, -T - 1.6);
    g.lineTo(O.top, -T + 3);
    g.lineTo(-O.bot - 3.2, -T + 5);
    g.closePath();
  }, 1.3);
  strokeP(g, MOURN.clothL, 0.6, () => {
    g.moveTo(-O.top - 3, -T - 2.4);
    g.quadraticCurveTo(-O.top, -T - 3.6, O.top + 0.6, -T - 1.8);
  });
  // The blade across the small of the back, grip toward the near hand: dark scabbard, silver chape, a ring pommel.
  g.save();
  g.translate(-B - 1, -3.6);
  g.rotate(-0.22);
  inked(g, '#171b23', () => g.roundRect(-9, -1, 10, 2, 0.8), 0.9);
  fillP(g, MOURN.silverD, () => g.rect(-9, -1, 1.6, 2));
  inked(g, MOURN.silverD, () => g.rect(1, -1.6, 0.9, 3.2), 0.5);
  inked(g, MOURN.strap, () => g.roundRect(1.9, -0.7, 3.4, 1.4, 0.4), 0.5);
  for (let x = 2.3; x < 5.2; x += 0.8) strokeP(g, MOURN.strapD, 0.35, () => {
    g.moveTo(x, -0.7);
    g.lineTo(x + 0.4, 0.7);
  });
  strokeP(g, INK, 1.3, () => g.arc(6.2, 0, 0.9, 0, TAU));
  strokeP(g, MOURN.silver, 0.6, () => g.arc(6.2, 0, 0.9, 0, TAU));
  g.restore();
  g.restore();
}
function moShroudLive(g, P, r) {
  const T = O.torso;
  const full = fullSet() === 'mourner';
  const top = [hipPt(P, r, -O.top - 3.8, -T - 2), hipPt(P, r, -O.top - 1.4, -T - 2.8), hipPt(P, r, O.top * 0.5, -T - 2.2)];
  hungMany(g, 'shroud', top, 250, (h, ks, a, st, u) => {
    const sp = Math.min(1, st.sp + WIND);
    const amp = 0.06 + 0.2 * sp;
    // To the boots and no further: the tongues of the hem hang below the cloth, so the cloth stops short of the ankle by their length.
    const tongue = 3.2 * u;
    const lim = -(O.ankleH + 1.4) * u - tongue;
    const lens = [T + 22, T + 21, T + 18].map((v) => v * u);
    // Heavy wet wool: it trails at a run but never lifts into a wing (capped at about 30 degrees off the hang, the fan kept narrow).
    const ah = PI / 2 + clamp(a - PI / 2, -0.52, 0.52);
    const cols = toAnkle(clothCols(ks, lens, (j) => ah + (1 - j) * (0.1 + 0.16 * sp), 7, st.ph, amp), lim);
    // The torn hem: tongues of cloth down from each column end and between them, alternately long and short, swinging a little. Drawn first,
    // so the cloth covers their roots.
    const ends = cols.map((c) => c[c.length - 1]);
    const pre = cols.map((c) => c[c.length - 2]);
    for (let j = 0; j < ends.length; j++) {
      const e = ends[j];
      const dx = e[0] - pre[j][0];
      const dy = e[1] - pre[j][1];
      const dl = Math.hypot(dx, dy) || 1;
      const [ux, uy, nx, ny] = [dx / dl, dy / dl, -dy / dl, dx / dl];
      for (const [k, len, w] of j < ends.length - 1 ? [[0, 1, 1.6], [0.5, 0.62, 1.3]] : [[0, 0.8, 1.4]]) {
        const b0 = k ? mid(e, ends[j + 1]) : e;
        const b = [b0[0] - ux * 1.2 * u, b0[1] - uy * 1.2 * u];
        const L = tongue * len * (j % 2 ? 0.78 : 1) + 1.2 * u;
        const wob = Math.sin(st.ph * 1.3 + j * 1.9 + k * 3) * (0.15 + 0.35 * sp);
        const tx = b[0] + ux * L + nx * wob * L * 0.5;
        const ty = b[1] + uy * L + ny * wob * L * 0.5;
        inked(h, j % 2 || k ? MOURN.clothD : MOURN.cloth, () => {
          h.moveTo(b[0] + nx * w * u, b[1] + ny * w * u);
          h.lineTo(tx, ty);
          h.lineTo(b[0] - nx * w * u, b[1] - ny * w * u);
          h.closePath();
        }, 0.9 * u);
      }
    }
    drawCloth(h, cols, MOURN.cloth, { u, rim: 'rgba(196,210,230,.55)', ridge: 'rgba(190,204,226,.18)' });
    // With the whole set, smoke off the hem: more of it the faster he goes.
    if (full) {
      const back = -0.4 - 1.2 * sp;
      for (let j = 0; j < 2; j++) moWisp(h, ends[j][0], ends[j][1], st.ph + j * 1.7, back, 3, u, 0.22 + 0.25 * sp);
    }
  }, 55, 6.5);
}

// ==================================================================================================================================
// THE BARROW KING. Mossback's set (wg003, Dec 15: "continue building bourbon or mossbacks clothes, give me creative unique one similar to
// the rest"; in the game he is Bourbon): what was buried under the hill with his stones and got up again. A crown of five standing stones
// on a stone circlet over a mane of old grey moss; a stone jaw with two yellowed tusks and a moss beard; a hide jerkin laced with flat
// stones, a carved stone pauldron and bronze cuffs; stone-shod greaves bound with roots; and on his back a standing stone of his own,
// carved with a spiral, grey moss hanging off its bronze band. Bourbon's own bleached stone, grey moss, lichen, bronze and one red cap of
// mushroom; with the whole set the carvings glow like coals under the moss. References: Neolithic stone circles and their menhirs, Bronze
// Age barrows and their grave goods (bronze cuffs and torcs), cup-and-ring and spiral carvings on Scottish and Irish stones, Pictish
// warrior stelae; old stone golems for the tusks. Original: no named film's or game's warden. Unlocked by beating Bourbon on Legend.
// ==================================================================================================================================
const BARROW = { stoneL: '#c4beaf', stone: '#99927f', stoneD: '#615b4f', stoneDD: '#3d3933', crack: '#26221c', moss: '#8e927c', mossL: '#b9bca6', mossD: '#5f6453', mossDD: '#3c4035', hide: '#68583f', hideD: '#45392b', hideL: 'rgba(230,206,170,.2)', thong: '#6a4a30', bronze: '#94703a', bronzeL: '#d9b06a', bronzeD: '#4d3a1c', verd: 'rgba(110,156,124,', tusk: '#e2d6b6', tuskD: '#9c8d6c', tuskT: '#4a3f2c', cap: '#b2362a', capL: '#efe2cc', stalk: '#d8cdb5', ember: '#ffb44c', emberC: '#fff0c8', halo: 'rgba(255,150,50,' };
const BARROW_LICHEN = ['rgba(214,210,164,.8)', 'rgba(190,150,70,.75)', 'rgba(156,176,124,.65)'];
// Lichen: a crust of small pale and ochre spots.
function barrowLichen(g, x, y, r, k = 0) {
  for (const [dx, dy, q, c] of [[0, 0, 1, k], [r * 0.9, -r * 0.3, 0.6, k + 1], [-r * 0.7, r * 0.5, 0.5, k + 2], [r * 0.3, r * 0.7, 0.4, k]])
    fillP(g, BARROW_LICHEN[c % 3], () => g.ellipse(x + dx, y + dy, r * q, r * q * 0.8, 0, 0, TAU));
}
// A carved line in stone: a dark cut and a pale lower lip; on the full set lit from inside like a coal.
function barrowCut(g, path, w, lit) {
  if (lit) {
    strokeP(g, BARROW.halo + '.32)', w * 3.4, path);
    strokeP(g, BARROW.ember, w * 1.1, path);
    strokeP(g, BARROW.emberC, w * 0.4, path);
    return;
  }
  strokeP(g, 'rgba(28,22,14,.7)', w, path);
  g.save();
  g.translate(0, w * 0.55);
  strokeP(g, 'rgba(255,244,214,.2)', w * 0.55, path);
  g.restore();
}
// A spiral of n turns at x, y out to radius r, as a path.
const spiralPath = (g, x, y, r, n = 2.2) => {
  for (let i = 0; i <= 40; i++) {
    const k = i / 40;
    const a = k * n * TAU;
    const q = r * k;
    if (i) g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    else g.moveTo(x, y);
  }
};
// A rough stone outline: a polygon through pts with each corner pushed a little in or out (fixed per seed), drawn with soft corners.
function roughPath(g, pts, seed = 0) {
  const n = pts.length;
  const p = pts.map(([x, y], i) => [x + Math.sin(seed * 3.1 + i * 2.3) * 0.25, y + Math.cos(seed * 1.7 + i * 1.9) * 0.25]);
  const m = (i) => mid(p[i % n], p[(i + 1) % n]);
  g.moveTo(...m(n - 1));
  for (let i = 0; i < n; i++) g.quadraticCurveTo(p[i][0], p[i][1], ...m(i));
  g.closePath();
}
// Moss: a shaggy hanging edge. Strands down from the points of a line, each its own length and bend, inked as one mass first so the edge
// reads against a dark ground, then lit strands over dark ones.
function mossFringe(g, pts, len, s, seed = 0, cols = [BARROW.mossDD, BARROW.moss, BARROW.mossL]) {
  const strands = [];
  const rnd = (k) => {
    const v = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
  for (let i = 0; i < pts.length; i++) {
    for (let j = 0; j < 3; j++) {
      const k = i * 3 + j;
      const [x, y] = pts[i];
      const l = len * (0.35 + 0.65 * rnd(k));
      const ox = (j - 1) * 0.6 * s + (rnd(k + 50) - 0.5) * 0.4 * s;
      const bend = (rnd(k + 100) - 0.5) * 2.4 * s;
      strands.push([x + ox, y, l, bend, j]);
    }
  }
  // Each strand a thin curl, wider at the root: two strokes, the root's half heavier.
  const path = ([x, y, l, bend], k0, k1) => () => {
    const p = (t) => [x + bend * 2 * t * (1 - t) * 1.2 + bend * 0.4 * t * t, y + l * t];
    const a = p(k0);
    g.moveTo(a[0], a[1]);
    for (let t = k0 + 0.1; t <= k1 + 0.001; t += 0.1) g.lineTo(...p(t));
  };
  for (const st of strands) strokeP(g, INK, 2.1 * s, path(st, 0, 0.55));
  for (const st of strands) strokeP(g, INK, 1.5 * s, path(st, 0.45, 1));
  for (const st of strands) {
    const c = cols[st[4] === 1 ? 0 : 1];
    strokeP(g, c, 1.2 * s, path(st, 0, 0.55));
    strokeP(g, c, 0.65 * s, path(st, 0.45, 1));
  }
  for (const st of strands) if (st[4] === 2) strokeP(g, cols[2], 0.45 * s, path(st, 0, 0.7));
}
// The red mushroom on Bourbon's crown: two caps on pale stalks, white flecks.
function barrowShroom(g, x, y, k) {
  for (const [dx, h, r] of [[0, 2.4, 1.6], [1.9, 1.5, 1.05]]) {
    inked(g, BARROW.stalk, () => g.rect(x + dx * k - 0.35 * k, y - h * k, 0.7 * k, h * k), 0.3 * k);
    inked(g, BARROW.cap, () => {
      g.ellipse(x + dx * k, y - h * k, r * k, r * 0.62 * k, 0, PI, TAU);
      g.closePath();
    }, 0.45 * k);
    for (const [fx, fy] of [[-0.4, -0.3], [0.35, -0.45], [0.05, -0.15]]) fillP(g, BARROW.capL, () => g.arc(x + (dx + fx * r) * k, y - (h - fy * r) * k - 0.4 * r * k, 0.18 * k, 0, TAU));
  }
}

// The Henge Crown: a cap of dark old moss over the skull and the back of the head, long grey strands off it behind; round it a thick stone
// circlet, and up off the circlet four standing stones, broken-topped and leaning out, the tallest over the brow, carved and crusted with
// lichen; Bourbon's red mushroom at the foot of the back stone. With the whole set the spiral on the tall stone glows and two coals show
// for eyes under the brow.
// Each stone: [where along the ring (-1 back, 1 front), height (share of ry), lean, width (share of rx)].
const HENGE = [[-0.92, 0.5, -0.22, 0.2], [-0.4, 0.78, -0.1, 0.25], [0.22, 0.96, 0.06, 0.27], [0.76, 0.54, 0.2, 0.21]];
const ringTop = (rx, ry, x) => [rx * x, -ry * (0.6 - 0.14 * x - 0.08 * (1 - x * x))];
const hengeStone = (rx, ry, i) => {
  const [x, h, lean, wk] = HENGE[i];
  const [bx, by] = ringTop(rx, ry, x);
  const w = rx * wk;
  const top = by - ry * h;
  const L = lean * ry * h;
  // A broken top: one shoulder higher than the other.
  return [[bx - w, by + ry * 0.06], [bx - w * 1.08 + L * 0.5, by - ry * h * 0.5], [bx - w * 0.82 + L, top + ry * 0.12], [bx - w * 0.1 + L, top], [bx + w * 0.7 + L, top + ry * 0.2], [bx + w * 1.04 + L * 0.5, by - ry * h * 0.45], [bx + w, by + ry * 0.06]];
};
function jagPath(g, pts) {
  g.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
  g.closePath();
}
function hengeCrown(g, rx, ry, s) {
  const full = fullSet() === 'barrow';
  // The moss cap: over the skull and the back of the head to the ear, its front edge on the brow.
  const hood = () => {
    g.moveTo(rx * 1.0, -ry * 0.12);
    g.bezierCurveTo(rx * 1.04, -ry * 0.8, rx * 0.4, -ry * 1.1, -rx * 0.3, -ry * 1.06);
    g.bezierCurveTo(-rx * 1.06, -ry * 0.98, -rx * 1.22, -ry * 0.3, -rx * 1.12, ry * 0.34);
    g.quadraticCurveTo(-rx * 0.8, ry * 0.42, -rx * 0.52, ry * 0.26);
    g.quadraticCurveTo(-rx * 0.3, -ry * 0.04, rx * 0.1, -ry * 0.08);
    g.quadraticCurveTo(rx * 0.5, -ry * 0.14, rx * 1.0, -ry * 0.12);
    g.closePath();
  };
  const hg = g.createLinearGradient(rx * 0.6, -ry, -rx, ry * 0.4);
  hg.addColorStop(0, BARROW.moss);
  hg.addColorStop(0.5, BARROW.mossD);
  hg.addColorStop(1, BARROW.mossDD);
  // The long strands off the back of the cap, behind it.
  mossFringe(g, [[-rx * 1.1, ry * 0.2], [-rx * 0.94, ry * 0.3], [-rx * 0.76, ry * 0.34], [-rx * 0.6, ry * 0.28]], ry * 0.62, s, 1);
  inked(g, hg, hood, 1.6);
  clipTo(g, hood, () => {
    for (let k = 0; k < 14; k++) {
      const x = -rx * 1.1 + ((k * 37) % 20) * rx * 0.11;
      const y = -ry * 0.9 + ((k * 23) % 17) * ry * 0.08;
      strokeP(g, k % 3 ? 'rgba(20,22,14,.45)' : 'rgba(200,206,180,.3)', 0.5 * s, () => {
        g.moveTo(x, y);
        g.quadraticCurveTo(x - rx * 0.06, y + ry * 0.14, x - rx * 0.12, y + ry * 0.3);
      });
    }
  });
  // The circlet: a band of stone round the head over the moss.
  const band = () => {
    const a = ringTop(rx, ry, -1.12);
    const b = ringTop(rx, ry, 1.1);
    g.moveTo(a[0], a[1]);
    g.quadraticCurveTo(0, -ry * 0.78, b[0], b[1]);
    g.lineTo(rx * 1.14, -ry * 0.12);
    g.quadraticCurveTo(0, -ry * 0.26, -rx * 1.16, -ry * 0.22);
    g.closePath();
  };
  const drawStone = (i) => {
    const pts = hengeStone(rx, ry, i);
    const far = i === 0 || i === 1;
    const sg = g.createLinearGradient(pts[4][0], pts[3][1], pts[0][0], pts[0][1]);
    sg.addColorStop(0, far ? BARROW.stone : BARROW.stoneL);
    sg.addColorStop(1, far ? BARROW.stoneDD : BARROW.stoneD);
    inked(g, sg, () => jagPath(g, pts), 1.4);
    clipTo(g, () => jagPath(g, pts), () => {
      // The shaded back face, the lit broken top, a crack, lichen.
      fillP(g, 'rgba(20,16,10,.34)', () => jagPath(g, [pts[0], pts[1], pts[2], [lerp(pts[2][0], pts[3][0], 0.4), pts[3][1] + ry * 0.04], [lerp(pts[0][0], pts[6][0], 0.34), pts[0][1]]]));
      fillP(g, 'rgba(255,248,226,.4)', () => jagPath(g, [pts[3], pts[4], [pts[4][0] - rx * 0.06, pts[4][1] + ry * 0.07], [pts[3][0], pts[3][1] + ry * 0.07]]));
      strokeP(g, BARROW.crack, 0.5 * s, () => {
        g.moveTo(pts[3][0] + rx * 0.02, pts[3][1] + ry * 0.06);
        g.lineTo(pts[3][0] - rx * 0.05, pts[3][1] + ry * 0.24);
        g.lineTo(pts[3][0] + rx * 0.01, pts[3][1] + ry * 0.38);
      });
      barrowLichen(g, pts[5][0] - rx * 0.07, pts[5][1] + ry * 0.04, 0.8 * s, i);
    });
  };
  for (const i of [0, 1]) drawStone(i);
  // Bourbon's red mushroom at the foot of the back stone.
  barrowShroom(g, -rx * 0.66, ringTop(rx, ry, -0.66)[1] + ry * 0.02, 0.8 * s);
  // The band, over the stones' feet.
  const bg = g.createLinearGradient(0, -ry * 0.72, 0, -ry * 0.12);
  bg.addColorStop(0, BARROW.stoneL);
  bg.addColorStop(0.5, BARROW.stone);
  bg.addColorStop(1, BARROW.stoneD);
  inked(g, bg, band, 1.7);
  clipTo(g, band, () => {
    // Joints between the band's blocks, a worn zigzag carved round it, lichen, its lower half in shade.
    for (const x of [-0.7, -0.15, 0.4, 0.88]) strokeP(g, BARROW.crack, 0.55 * s, () => {
      g.moveTo(rx * x, -ry * 0.8);
      g.lineTo(rx * x + rx * 0.03, ry * 0.1);
    });
    fillP(g, 'rgba(20,16,10,.32)', () => g.rect(-rx * 1.3, -ry * 0.24, rx * 2.6, ry * 0.3));
    barrowCut(g, () => {
      for (let k = 0; k <= 10; k++) {
        const x = -rx * 1.0 + k * rx * 0.21;
        const y = -ry * (0.38 - 0.07 * (x / rx)) + (k % 2 ? -ry * 0.06 : ry * 0.04);
        if (k) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
    }, 0.5 * s, false);
    barrowLichen(g, -rx * 0.5, -ry * 0.3, 0.9 * s, 1);
    barrowLichen(g, rx * 0.62, -ry * 0.24, 0.7 * s, 2);
  });
  for (const i of [2, 3]) drawStone(i);
  // The tall stone's spiral: worn in; on the full set lit.
  const t2 = hengeStone(rx, ry, 2);
  barrowCut(g, () => spiralPath(g, lerp(t2[0][0], t2[6][0], 0.5) + rx * 0.02, lerp(t2[0][1], t2[3][1], 0.55), rx * 0.13, 2.2), 0.45 * s, full);
  // Under the brow, on the full set: two coals for eyes.
  if (full) for (const ex of [-0.76, 5.8]) {
    fillP(g, BARROW.halo + '.4)', () => g.ellipse(ex, 4.9, 1.9, 1.1, 0, 0, TAU));
    fillP(g, BARROW.ember, () => g.ellipse(ex, 4.95, 0.95, 0.42, 0, 0, TAU));
    fillP(g, BARROW.emberC, () => g.ellipse(ex + 0.2, 4.9, 0.36, 0.16, 0, 0, TAU));
  }
}
// The Tusk Jaw: a stone jaw-guard from under the nose to under the chin, a grimace carved across it, two yellowed tusks up off its corners
// (the near one long, past the cheek; the far one short, behind it), a beard of grey moss hanging off its chin, a hide thong round the head.
function tuskJaw(g, rx, ry, s) {
  // The thong round the back of the head.
  clipTo(g, () => headPath(g, rx, ry), () => {
    for (const [c, w] of [[INK, 2.2], [BARROW.thong, 1.3]]) strokeP(g, c, w * s, () => {
      g.moveTo(rx * 0.3, ry * 0.74);
      g.quadraticCurveTo(-rx * 0.4, ry * 0.5, -rx * 1.1, ry * 0.46);
    });
  });
  // The far tusk, behind the plate.
  const tusk = (x0, y0, x1, y1, cx, cy, w, near) => {
    const path = () => {
      g.moveTo(x0 - w, y0);
      g.quadraticCurveTo(cx - w * 0.4, cy, x1, y1);
      g.quadraticCurveTo(cx + w * 0.7, cy + w * 0.4, x0 + w, y0);
      g.closePath();
    };
    const tg = g.createLinearGradient(x0, y0, x1, y1);
    tg.addColorStop(0, near ? '#c9b88e' : BARROW.tuskD);
    tg.addColorStop(0.45, near ? BARROW.tusk : '#bfae88');
    tg.addColorStop(1, near ? '#fbf5e6' : BARROW.tusk);
    inked(g, tg, path, 1.1);
    clipTo(g, path, () => {
      for (let k = 1; k < 4; k++) {
        const q = moQpt([x0, y0], [cx, cy], [x1, y1], k * 0.22);
        strokeP(g, 'rgba(90,70,40,.45)', 0.35 * s, () => {
          g.moveTo(q[0] - w, q[1] + w * 0.3);
          g.lineTo(q[0] + w, q[1] - w * 0.3);
        });
      }
    });
  };
  tusk(rx * 0.84, ry * 0.72, rx * 1.06, ry * 0.3, rx * 1.12, ry * 0.56, 1.6 * s, false);
  // The moss beard, under the plate.
  mossFringe(g, [[rx * 0.34, ry * 1.06], [rx * 0.62, ry * 1.14], [rx * 0.9, ry * 1.12]], ry * 0.4, s, 7, [BARROW.mossD, BARROW.mossL, '#d6d8c6']);
  // The plate.
  const plate = () => roughPath(g, [[rx * 0.18, ry * 0.68], [rx * 0.7, ry * 0.6], [rx * 1.14, ry * 0.62], [rx * 1.22, ry * 0.86], [rx * 1.06, ry * 1.1], [rx * 0.66, ry * 1.2], [rx * 0.2, ry * 1.08]], 4);
  const pg = g.createLinearGradient(rx * 1.1, ry * 0.6, rx * 0.2, ry * 1.2);
  pg.addColorStop(0, BARROW.stoneL);
  pg.addColorStop(0.5, BARROW.stone);
  pg.addColorStop(1, BARROW.stoneD);
  inked(g, pg, plate, 1.4);
  clipTo(g, plate, () => {
    fillP(g, 'rgba(20,16,10,.3)', () => g.ellipse(rx * 0.3, ry * 0.94, rx * 0.3, ry * 0.3, 0, 0, TAU));
    // The carved grimace: a jagged mouth cut across, fangs of stone.
    barrowCut(g, () => {
      g.moveTo(rx * 0.5, ry * 0.86);
      for (let k = 1; k <= 8; k++) g.lineTo(rx * (0.5 + k * 0.08), ry * (0.86 + (k % 2 ? -0.07 : 0.05) + 0.01 * k));
    }, 0.6 * s, false);
    barrowLichen(g, rx * 0.4, ry * 0.74, 0.7 * s, 2);
    strokeP(g, 'rgba(255,246,220,.35)', 0.6 * s, () => {
      g.moveTo(rx * 0.5, ry * 0.65);
      g.quadraticCurveTo(rx * 0.86, ry * 0.6, rx * 1.12, ry * 0.66);
    });
  });
  // The near tusk: up and out from the plate's front corner, over the gun, like a boar's; the far one shorter behind it.
  tusk(rx * 1.02, ry * 0.74, rx * 1.3, ry * 0.18, rx * 1.42, ry * 0.52, 2.3 * s, true);
}
// The Cairn Mail: a dark hide jerkin, flat stones laced onto it over the chest and belly, a hide belt with a bronze disc carved in a
// spiral, a mantle of grey moss over the shoulders; on the near shoulder a carved stone pauldron, bronze cuffs on both forearms.
function cairnUnder(g, P) {
  const B = O.bot;
  // The jerkin's skirt over the hips, cut in three tabs.
  inked(g, BARROW.hideD, () => {
    g.moveTo(-B - 1.4, -2.6);
    g.lineTo(B + 1.4, -2.6);
    g.lineTo(B + 1.8, 3.8);
    g.lineTo(B * 0.4, 3.2);
    g.lineTo(0, 4.4);
    g.lineTo(-B * 0.5, 3.4);
    g.lineTo(-B - 1.8, 4);
    g.closePath();
  }, 1.1);
  void P;
}
function cairnIn(g, P) {
  const T = O.torso;
  const B = O.bot;
  // Hide: scuffs and a seam, the back in shade.
  fillP(g, 'rgba(0,0,0,.32)', () => g.rect(-B - 2, -T - 1, B * 0.8, T + 2));
  for (const [x, y] of [[-B * 0.4, -T * 0.7], [B * 0.3, -T * 0.4], [-B * 0.1, -T * 0.2]]) fillP(g, BARROW.hideL, () => g.ellipse(x, y, 1.2, 0.5, 0.3, 0, TAU));
  // The laced stones: three flat plates over the chest and belly, each tied on with two thongs.
  const plates = [[[-B * 0.5, -T * 0.66], [B * 0.4, -T * 0.7], [B * 0.6, -T * 0.42], [-B * 0.3, -T * 0.38]], [[-B * 0.6, -T * 0.34], [B * 0.2, -T * 0.36], [B * 0.4, -T * 0.08], [-B * 0.5, -T * 0.06]], [[B * 0.26, -T * 0.34], [B * 1.1, -T * 0.32], [B * 1.2, -T * 0.06], [B * 0.44, -T * 0.06]]];
  plates.forEach((pts, i) => {
    const sg = g.createLinearGradient(pts[1][0], pts[1][1], pts[3][0], pts[3][1]);
    sg.addColorStop(0, BARROW.stoneL);
    sg.addColorStop(1, BARROW.stoneD);
    inked(g, sg, () => roughPath(g, pts, i + 9), 0.9);
    clipTo(g, () => roughPath(g, pts, i + 9), () => barrowLichen(g, pts[2][0] - 1.4, pts[2][1] - 1, 0.7, i));
    for (const k of [0.25, 0.75]) {
      const a = mid(pts[0], pts[1], k);
      corded(g, BARROW.thong, 0.6, () => {
        g.moveTo(a[0], a[1] - 0.9);
        g.lineTo(a[0] + 0.2, a[1] + 0.9);
      });
    }
  });
  void P;
}
function cairnFront(g, P) {
  const B = O.bot;
  const full = fullSet() === 'barrow';
  inked(g, BARROW.hide, () => g.roundRect(-B - 0.8, -3.4, B * 2 + 1.8, 2.6, 0.5), 1);
  // The bronze disc buckle, a spiral cut in it.
  const c = [B * 0.5, -2.1];
  const dg = g.createRadialGradient(c[0] + 0.6, c[1] - 0.7, 0.2, c[0], c[1], 2.4);
  dg.addColorStop(0, BARROW.bronzeL);
  dg.addColorStop(1, BARROW.bronzeD);
  inked(g, dg, () => g.arc(c[0], c[1], 2.2, 0, TAU), 0.8);
  fillP(g, BARROW.verd + '.45)', () => g.ellipse(c[0] - 0.8, c[1] + 0.8, 0.9, 0.6, 0, 0, TAU));
  barrowCut(g, () => spiralPath(g, c[0], c[1], 1.5, 1.8), 0.3, full);
  void P;
}
// After the scarf: the moss mantle over the shoulders, shaggy, its strands over the chest.
function cairnTop(g, P, t) {
  const T = O.torso;
  const sway = Math.sin(t * (P.vx ? 9 : 2.2)) * (P.vx ? 0.45 : 0.2);
  const base = () => {
    g.moveTo(-O.top - 3.8, -T - 2.2);
    g.quadraticCurveTo(-O.top * 0.2, -T - 4.2, O.top + 2.6, -T - 1.2);
    g.lineTo(O.top + 2.2, -T + 2.4);
    g.quadraticCurveTo(-O.top * 0.4, -T + 1.4, -O.top - 4, -T + 2.2);
    g.closePath();
  };
  const mg = g.createLinearGradient(0, -T - 4, 0, -T + 3);
  mg.addColorStop(0, BARROW.mossL);
  mg.addColorStop(1, BARROW.mossD);
  inked(g, mg, base, 1.2);
  const pts = [];
  for (let k = 0; k < 9; k++) pts.push([-O.top - 3.4 + k * 1.45 + sway * 0.3, -T + 1.2 - Math.abs(k - 4) * 0.12]);
  mossFringe(g, pts.filter((_, k) => k % 2 === 0), 3.2, 1, 11);
  strokeP(g, 'rgba(230,232,210,.3)', 0.5, () => {
    g.moveTo(-O.top - 3.2, -T - 2.5);
    g.quadraticCurveTo(-O.top * 0.2, -T - 4.2, O.top + 2.2, -T - 1.4);
  });
}
function cairnSleeve(g, S, Ar, near) {
  const c = near ? BARROW.hide : BARROW.hideD;
  for (const [col, lw] of [[INK, 6.2], [c, 4.6]]) strokeP(g, col, lw, () => {
    g.moveTo(S[0], S[1]);
    g.lineTo(Ar.j[0], Ar.j[1]);
    g.lineTo(Ar.e[0], Ar.e[1]);
  });
  // The bronze cuff on the forearm: wide, three ribs, green where it's old.
  along(g, Ar.j, Ar.e, (l) => {
    const cg = g.createLinearGradient(0, -3.2, 0, 3.2);
    cg.addColorStop(0, near ? BARROW.bronzeL : '#6e5330');
    cg.addColorStop(1, near ? BARROW.bronzeD : '#33270f');
    inked(g, cg, () => g.roundRect(l * 0.34, -3.1, l * 0.46, 6.2, 0.9), 0.9);
    for (const k of near ? [0.46, 0.57, 0.68] : [0.57]) strokeP(g, 'rgba(50,34,14,.5)', 0.4, () => {
      g.moveTo(l * k, -2.8);
      g.lineTo(l * k, 2.8);
    });
    if (near) fillP(g, BARROW.verd + '.5)', () => g.ellipse(l * 0.62, 1.6, 1.2, 0.7, 0, 0, TAU));
  });
  if (!near) return;
  // The stone pauldron: a carved slab over the shoulder, two tiers, laced on, lichen and a cut spiral; on the full set the spiral glows.
  along(g, S, Ar.j, () => {
    const tiers = [[[-3.6, -4.6], [3.4, -4.4], [4.6, 0.6], [2.6, 2.4], [-3.0, 2.2], [-4.4, -0.4]], [[-2.2, 0.6], [4.4, 0.8], [5.4, 4.0], [-1.6, 4.0]]];
    tiers.forEach((pts, i) => {
      const sg = g.createLinearGradient(0, -5, 0, 4);
      sg.addColorStop(0, BARROW.stoneL);
      sg.addColorStop(1, BARROW.stoneD);
      inked(g, sg, () => roughPath(g, pts, 20 + i), 1.1);
      clipTo(g, () => roughPath(g, pts, 20 + i), () => {
        fillP(g, 'rgba(20,16,10,.3)', () => g.rect(-6, i ? 2.6 : 0.6, 12, 4));
        strokeP(g, 'rgba(255,248,226,.35)', 0.5, () => {
          g.moveTo(pts[0][0] + 0.6, pts[0][1] + 0.6);
          g.lineTo(pts[1][0] - 0.6, pts[1][1] + 0.6);
        });
        barrowLichen(g, pts[2][0] - 1.6, pts[2][1] - 1.2, 0.7, i + 1);
      });
    });
    barrowCut(g, () => spiralPath(g, 0, -1.4, 1.9, 2), 0.42, fullSet() === 'barrow');
    corded(g, BARROW.thong, 0.6, () => {
      g.moveTo(-3.8, -1.6);
      g.lineTo(-5.4, -2.6);
    });
  });
}
// The Barrow Greaves: dark hide leggings; a stone plate down the shin bound on with roots, moss at the knee; hide boots shod in stone.
function greaveLegB(g, hip, L, ang, near) {
  const c = near ? BARROW.hide : BARROW.hideD;
  for (const [col, lw] of [[INK, 7], [c, 5.2]]) strokeP(g, col, lw, () => {
    g.moveTo(hip[0], hip[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(L.e[0], L.e[1]);
  }, 'butt');
  fillP(g, c, () => g.arc(L.j[0], L.j[1], 2.6, 0, TAU));
  // The shin stone, front of the shin, knee to ankle; roots wound round it.
  along(g, L.j, L.e, (l) => {
    const pts = [[l * 0.04, -0.6], [l * 0.02, 3.9], [l * 0.86, 3.8], [l * 0.94, -0.2], [l * 0.5, -1.2]];
    const sg = g.createLinearGradient(0, 3.6, 0, 0);
    sg.addColorStop(0, near ? BARROW.stoneL : BARROW.stone);
    sg.addColorStop(1, near ? BARROW.stoneD : BARROW.stoneDD);
    inked(g, sg, () => roughPath(g, pts, near ? 30 : 31), 0.9);
    if (near) clipTo(g, () => roughPath(g, pts, 30), () => barrowLichen(g, l * 0.6, 2.6, 0.6, 2));
    for (const k of [0.3, 0.66]) {
      for (const [col, w] of [[INK, 1.4], ['#4a3a26', 0.8]]) strokeP(g, col, w, () => {
        g.moveTo(l * k - 0.6, -3.4);
        g.quadraticCurveTo(l * k + 0.6, 0, l * k - 0.2, 3.8);
      });
    }
  });
  // Moss over the knee.
  if (near) mossFringe(g, [[L.j[0] - 0.6, L.j[1] - 1.6], [L.j[0] + 1.2, L.j[1] - 1.4]], 2.6, 1, 13);
  barrowBoot(g, L.e, ang, near);
}
function barrowBoot(g, a, ang, near) {
  const [Lb, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  // Hide upper, wrapped.
  inked(g, near ? BARROW.hide : BARROW.hideD, () => {
    g.moveTo(-Lb * 0.32, -h * 1.0);
    g.lineTo(Lb * 0.18, -h * 1.0);
    g.quadraticCurveTo(Lb * 0.32, -h * 0.3, Lb * 0.7, -h * 0.16);
    g.lineTo(Lb * 0.84, h * 0.16);
    g.lineTo(-Lb * 0.34, h * 0.16);
    g.closePath();
  }, 1.2);
  for (const y of [-h * 0.7, -h * 0.36]) corded(g, BARROW.thong, 0.6, () => {
    g.moveTo(-Lb * 0.32, y);
    g.lineTo(Lb * 0.2, y + h * 0.08);
  });
  // The stone toe and sole: a flat slab under the foot, its toe capped.
  inked(g, near ? BARROW.stone : BARROW.stoneD, () => roughPath(g, [[-Lb * 0.42, h * 0.12], [Lb * 0.5, h * 0.06], [Lb * 0.66, -h * 0.3], [Lb * 0.96, h * 0.02], [Lb * 0.96, h * 0.46], [-Lb * 0.42, h * 0.46]], near ? 40 : 41), 1);
  if (near) {
    strokeP(g, 'rgba(255,248,226,.4)', 0.4, () => {
      g.moveTo(Lb * 0.56, -h * 0.18);
      g.lineTo(Lb * 0.86, h * 0.04);
    });
    barrowLichen(g, Lb * 0.1, h * 0.3, 0.5, 1);
  }
  g.restore();
}
// The Standing Stone: a menhir of his own on his back, from the small of the back to over his shoulder, held by a bronze band and two hide
// straps; a spiral and cup-and-ring marks carved on it (lit on the full set), lichen, moss on its top. Grey moss hangs off the band and
// swings (stoneLive).
const STONE_X = (B) => -B - 8.4;
function standingStone(g, P, r) {
  const T = O.torso;
  const B = O.bot;
  const full = fullSet() === 'barrow';
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  const x0 = STONE_X(B);
  // Leaning back off his shoulders, broken across the top.
  const pts = [[x0, 2], [x0 - 1.4, -T * 0.5], [x0 - 2.4, -T - 8.6], [x0 + 0.8, -T - 13.6], [x0 + 5.4, -T - 10.6], [x0 + 6.8, -T * 0.4], [x0 + 6.4, 2.4]];
  const sg = g.createLinearGradient(x0 + 6, -T - 12, x0 - 1, 2);
  sg.addColorStop(0, BARROW.stoneL);
  sg.addColorStop(0.5, BARROW.stone);
  sg.addColorStop(1, BARROW.stoneD);
  inked(g, sg, () => jagPath(g, pts), 1.6);
  clipTo(g, () => jagPath(g, pts), () => {
    fillP(g, 'rgba(20,16,10,.34)', () => jagPath(g, [pts[0], pts[1], pts[2], [x0 - 0.6, -T - 9.6], [x0 + 0.8, -T * 0.5], [x0 + 1.4, 2.4]]));
    fillP(g, 'rgba(255,248,226,.36)', () => jagPath(g, [pts[3], pts[4], [x0 + 5, -T - 9.4], [x0 + 0.9, -T - 12.4]]));
    strokeP(g, BARROW.crack, 0.55, () => {
      g.moveTo(x0 + 4.4, -T - 10.4);
      g.lineTo(x0 + 3.4, -T - 6.4);
      g.lineTo(x0 + 4.2, -T - 2);
      g.lineTo(x0 + 3.6, -T + 2);
    });
    barrowLichen(g, x0 + 4.6, -T * 0.3, 1, 0);
    barrowLichen(g, x0 + 0.6, -T - 6, 0.8, 2);
    fillP(g, 'rgba(255,248,226,.3)', () => g.rect(x0 + 5.8, -T - 8, 0.6, T + 6));
    // Moss on its top.
    fillP(g, BARROW.moss, () => g.ellipse(x0 + 1.6, -T - 12.6, 3, 1.5, -0.5, 0, TAU));
    fillP(g, BARROW.mossL, () => g.ellipse(x0 + 2, -T - 13.2, 1.6, 0.6, -0.5, 0, TAU));
  });
  mossFringe(g, [[x0 - 1.8, -T - 9.6], [x0 - 0.4, -T - 11.6]], 4, 0.8, 19);
  // The carvings: a spiral high up, a cup-and-ring lower down.
  barrowCut(g, () => spiralPath(g, x0 + 2.2, -T - 5, 2.2, 2.2), 0.45, full);
  barrowCut(g, () => {
    g.arc(x0 + 2.8, -T * 0.38, 1.6, 0, TAU);
    g.moveTo(x0 + 2.8 + 0.5, -T * 0.38);
    g.arc(x0 + 2.8, -T * 0.38, 0.5, 0, TAU);
  }, 0.4, full);
  // The bronze band round it, and the two straps from it over the shoulder and round the waist.
  const bb = () => g.roundRect(x0 - 1.6, -T * 0.72, 8.8, 2.2, 0.5);
  const bg = g.createLinearGradient(0, -T * 0.72, 0, -T * 0.72 + 2.2);
  bg.addColorStop(0, '#b08a4c');
  bg.addColorStop(1, BARROW.bronzeD);
  inked(g, bg, bb, 0.9);
  fillP(g, BARROW.verd + '.5)', () => g.ellipse(x0 + 1.4, -T * 0.72 + 1.4, 1.6, 0.6, 0, 0, TAU));
  for (const [x, y, x1, y1, w] of [[x0 + 6.8, -T * 0.68, -O.top + 1, -T - 1.4, 1.3], [x0 + 6.4, -1.6, -B + 0.6, -2.6, 1.2]]) {
    strokeP(g, INK, w + 0.8, () => {
      g.moveTo(x, y);
      g.lineTo(x1, y1);
    });
    strokeP(g, BARROW.thong, w, () => {
      g.moveTo(x, y);
      g.lineTo(x1, y1);
    });
  }
  // Bourbon's mushroom at its foot.
  barrowShroom(g, x0 + 5, 1.8, 0.8);
  g.restore();
}
// The moss hanging off the band: five shaggy strands on one spring, cut to different lengths, all above the knee.
function stoneLive(g, P, r) {
  const T = O.torso;
  const B = O.bot;
  const tops = [];
  for (let k = 0; k < 5; k++) tops.push(hipPt(P, r, STONE_X(B) - 1 + k * 1.9, -T * 0.72 + 2));
  hungMany(g, 'barrow', tops, 200, (h, ks, a, st, u) => {
    const lens = [9, 13, 7, 11, 6];
    const cols = [BARROW.mossD, BARROW.moss, BARROW.mossDD, BARROW.mossL, BARROW.moss];
    for (let k = 0; k < ks.length; k++) {
      const L = chainPts(ks[k], a + (2 - k) * (0.03 + 0.08 * st.sp), 4, (lens[k] / 4) * u, st.ph + k * 0.8, 0.12 + 0.3 * st.sp);
      inked(h, cols[k], () => poly(h, ribbonPts(L, 1.8 * u, 0.5 * u)), 0.6 * u);
    }
  }, 60, 6);
}

// ==================================================================================================================================
// THE DEEP DIVER. Harry's set (wg003 calls him Rods; Dec 16: "brass diving helmet with a cracked, green-glowing porthole, lead boots, an air
// hose to a back tank and a gutting hook"): what walks up out of the lake after the line went slack. A brass helmet gone green, its front
// glass cracked and something lit behind the crack; a rubber breather over the mouth; a canvas diving dress under a brass corselet with a
// lead weight on the chest and a depth gauge on the wrist; lead boots with brass toes; a riveted tank on the back with a hose up to the
// helm and a gutting hook swinging off the strap. References: the standard diving dress (the copper-and-brass helmet bolted to its
// corselet, the faceplate and side lights with their guard bars, weighted boots, the air hose at the back of the helmet), rebreather
// mouthpieces, a fish-gutting gaff. Original: no named film's or game's diver. Unlocked by beating Harry on Legend (campaign.js).
// ==================================================================================================================================
const DIVER = { brass: '#9a7634', brassL: '#d8b86e', brassD: '#4f3a18', verd: 'rgba(95,150,122,', copper: '#8a5a34', canvas: '#575141', canvasD: '#3b372d', canvasL: 'rgba(226,214,172,.28)', rubber: '#1d1e21', rubberL: 'rgba(200,206,216,.3)', lead: '#555a62', leadD: '#363a40', leadL: 'rgba(226,232,242,.45)', strap: '#4a3322', strapD: '#2e2016', glow: '#8dff9a', glowC: '#eaffd8', halo: 'rgba(120,255,150,', steel: '#8d939c', steelD: '#4d525a', wood: '#5a3e26' };
// A brass bolt head.
const bolt6 = (g, x, y, r) => {
  inked(g, DIVER.brass, () => g.arc(x, y, r, 0, TAU), Math.max(0.3, r * 0.45));
  fillP(g, 'rgba(255,240,200,.7)', () => g.arc(x - r * 0.3, y - r * 0.3, r * 0.38, 0, TAU));
};
// Green light: a soft halo and a hot line (the crack, the gauge's needle).
function greenLine(g, path, w, full) {
  strokeP(g, DIVER.halo + (full ? '.4)' : '.26)'), w * (full ? 4.2 : 3.2), path);
  strokeP(g, DIVER.glow, w * 1.1, path);
  strokeP(g, DIVER.glowC, w * 0.45, path);
}
// Bubbles rising from x, y: small rings drifting up, wobbling.
function bubbles(g, x, y, ph, back, n, u, o0) {
  for (let i = 0; i < n; i++) {
    const k = (ph * 0.25 + i / n) % 1;
    const px = x + (back * 5 * k + Math.sin(ph * 2 + i * 2.1) * 0.9) * u;
    const py = y - (1 + 11 * k) * u;
    const r = (0.45 + 0.5 * ((i * 7) % 3) / 2) * u;
    const o = o0 * (1 - k * 0.8);
    strokeP(g, `rgba(10,30,24,${(o * 0.7).toFixed(3)})`, 0.7 * u, () => g.arc(px, py, r + 0.25 * u, 0, TAU));
    strokeP(g, `rgba(200,255,220,${o.toFixed(3)})`, 0.45 * u, () => g.arc(px, py, r, 0, TAU));
    fillP(g, `rgba(255,255,255,${(o * 0.9).toFixed(3)})`, () => g.arc(px - r * 0.35, py - r * 0.35, r * 0.28, 0, TAU));
  }
}

// The Drowned Helm: a brass dome close round his head, bolted at the neck; a big front glass with a guard ring of bolts, cracked across and
// glowing green from behind the crack (his face dim behind it); a barred side light; the air inlet at the back where the hose goes on; green
// bloom where the brass has sat in the lake. Fitted tight: no wider than the head's own outline by more than a rim.
const HELM_TOP = (rx, ry) => [rx * 0.05, -ry * 1.24];
function drownedHelm(g, rx, ry, s) {
  const full = fullSet() === 'diver';
  const pc = [rx * 0.14, ry * 0.42];
  const pr = rx * 0.6;
  const dome = () => g.ellipse(0, -ry * 0.04, rx * 1.16, ry * 1.14, 0, 0, TAU);
  // The air inlet: a bent brass pipe at the back of the helmet.
  for (const [c, w] of [[INK, 4.2], [DIVER.brassD, 2.9], [DIVER.brass, 1.6]]) strokeP(g, c, w * s, () => {
    g.moveTo(-rx * 0.9, -ry * 0.5);
    g.quadraticCurveTo(-rx * 1.36, -ry * 0.56, -rx * 1.38, -ry * 0.1);
  });
  inked(g, DIVER.brass, () => g.roundRect(-rx * 1.48, -ry * 0.12, rx * 0.22, ry * 0.18, 0.6 * s), 0.7);
  // The dome, with the front glass cut out of it.
  const gr = g.createLinearGradient(rx * 0.6, -ry * 1.1, -rx * 0.8, ry * 0.9);
  gr.addColorStop(0, DIVER.brassL);
  gr.addColorStop(0.35, DIVER.brass);
  gr.addColorStop(1, DIVER.brassD);
  g.save();
  g.beginPath();
  g.rect(-rx * 3, -ry * 3, rx * 6, ry * 6);
  g.arc(pc[0], pc[1], pr, 0, TAU, true);
  g.clip();
  inked(g, gr, dome, 1.8);
  clipTo(g, dome, () => {
    // Copper showing where the brass has worn, green bloom from the lake, the back in shade.
    fillP(g, 'rgba(138,90,52,.35)', () => g.ellipse(-rx * 0.2, -ry * 0.9, rx * 0.5, ry * 0.2, -0.3, 0, TAU));
    for (const [x, y, a, b] of [[-0.9, 0.5, 0.36, 0.5], [-0.3, -0.7, 0.24, 0.16], [0.7, -0.6, 0.18, 0.12], [-0.6, 1.0, 0.5, 0.18], [0.9, 0.9, 0.2, 0.24]])
      fillP(g, DIVER.verd + '.55)', () => g.ellipse(rx * x, ry * y, rx * a, ry * b, 0.4, 0, TAU));
    fillP(g, 'rgba(20,14,6,.35)', () => g.ellipse(-rx * 1.1, ry * 0.2, rx * 0.5, ry * 1.2, 0, 0, TAU));
    // A riveted seam over the crown.
    strokeP(g, 'rgba(60,42,16,.7)', 0.8 * s, () => {
      g.moveTo(-rx * 0.6, ry * 0.95);
      g.quadraticCurveTo(-rx * 0.95, -ry * 0.6, -rx * 0.1, -ry * 1.1);
    });
    for (let k = 0; k < 5; k++) {
      const q = moQpt([-rx * 0.6, ry * 0.95], [-rx * 0.95, -ry * 0.6], [-rx * 0.1, -ry * 1.1], 0.12 + k * 0.2);
      fillP(g, DIVER.brassL, () => g.arc(q[0] + 0.5 * s, q[1], 0.42 * s, 0, TAU));
    }
    // The hard shine on the dome's top.
    fillP(g, 'rgba(255,248,220,.4)', () => g.ellipse(rx * 0.2, -ry * 0.86, rx * 0.4, ry * 0.09, -0.25, 0, TAU));
    // Silt and rust run down from the seams.
    for (const [x, y, l] of [[0.5, -0.5, 0.5], [0.85, -0.1, 0.7], [-0.2, 0.2, 0.6]]) strokeP(g, 'rgba(60,34,14,.45)', 0.9 * s, () => {
      g.moveTo(rx * x, ry * y);
      g.lineTo(rx * x + 0.3 * s, ry * (y + l));
    });
  });
  g.restore();
  // The side light: a small round window behind the face with three guard bars.
  const sc = [-rx * 0.66, ry * 0.12];
  inked(g, '#0f1714', () => g.arc(sc[0], sc[1], rx * 0.22, 0, TAU), 0.6);
  fillP(g, DIVER.halo + (full ? '.32)' : '.18)'), () => g.arc(sc[0], sc[1], rx * 0.18, 0, TAU));
  strokeP(g, INK, 2.2 * s, () => g.arc(sc[0], sc[1], rx * 0.24, 0, TAU));
  strokeP(g, DIVER.brass, 1.2 * s, () => g.arc(sc[0], sc[1], rx * 0.24, 0, TAU));
  for (const dy of [-0.11, 0, 0.11]) strokeP(g, DIVER.brassD, 0.7 * s, () => {
    g.moveTo(sc[0] - rx * 0.2, sc[1] + ry * dy);
    g.lineTo(sc[0] + rx * 0.2, sc[1] + ry * dy);
  });
  // The front glass: dark green water over his face, the light from the crack, a reflection.
  clipTo(g, () => g.arc(pc[0], pc[1], pr, 0, TAU), () => {
    // Black water inside: the face is gone, only two eyes lit from the crack.
    fillP(g, 'rgba(4,16,12,.88)', () => g.arc(pc[0], pc[1], pr, 0, TAU));
    const gl = g.createRadialGradient(pc[0] + pr * 0.3, pc[1] + pr * 0.1, 0, pc[0] + pr * 0.3, pc[1] + pr * 0.1, pr * 1.2);
    gl.addColorStop(0, DIVER.halo + (full ? '.3)' : '.18)'));
    gl.addColorStop(1, DIVER.halo + '0)');
    fillP(g, gl, () => g.arc(pc[0], pc[1], pr, 0, TAU));
    for (const ex of [-0.76, 5.8]) {
      fillP(g, DIVER.halo + (full ? '.45)' : '.3)'), () => g.ellipse(ex, 5.2, 2.1, 1.3, 0, 0, TAU));
      fillP(g, DIVER.glow, () => g.ellipse(ex, 5.2, 1.05, 0.55, 0, 0, TAU));
      fillP(g, DIVER.glowC, () => g.ellipse(ex + 0.2, 5.1, 0.4, 0.22, 0, 0, TAU));
    }
    strokeP(g, 'rgba(230,255,240,.55)', 0.9 * s, () => g.arc(pc[0], pc[1], pr * 0.78, -2.5, -1.7));
    strokeP(g, 'rgba(230,255,240,.3)', 0.5 * s, () => g.arc(pc[0], pc[1], pr * 0.66, -2.4, -1.9));
  });
  // The crack: from the rim in, splitting, lit from behind.
  const crack = () => {
    const c = (x, y) => [pc[0] + pr * x, pc[1] + pr * y];
    const P0 = [c(0.96, 0.16), c(0.64, 0.32), c(0.4, 0.56), c(0.04, 0.64)];
    g.moveTo(...P0[0]);
    for (const q of P0.slice(1)) g.lineTo(...q);
    const b0 = c(0.64, 0.32);
    g.moveTo(b0[0], b0[1]);
    g.lineTo(...c(0.92, 0.02));
    const b1 = c(0.4, 0.56);
    g.moveTo(b1[0], b1[1]);
    g.lineTo(...c(0.5, 0.8));
    // A second split off the top of the rim.
    g.moveTo(...c(0.42, -0.92));
    for (const q of [c(0.3, -0.56), c(0.02, -0.44), c(-0.3, -0.56)]) g.lineTo(...q);
    const b2 = c(0.3, -0.56);
    g.moveTo(b2[0], b2[1]);
    g.lineTo(...c(0.52, -0.36));
  };
  greenLine(g, crack, 0.45 * s, full);
  // The guard ring: thick brass, six bolts.
  strokeP(g, INK, 3.6 * s, () => g.arc(pc[0], pc[1], pr + 0.6 * s, 0, TAU));
  strokeP(g, DIVER.brassD, 2.6 * s, () => g.arc(pc[0], pc[1], pr + 0.6 * s, 0, TAU));
  strokeP(g, DIVER.brassL, 0.8 * s, () => g.arc(pc[0], pc[1], pr + 0.9 * s, -2.8, -0.6));
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + 0.3;
    bolt6(g, pc[0] + Math.cos(a) * (pr + 0.6 * s), pc[1] + Math.sin(a) * (pr + 0.6 * s), 0.75 * s);
  }
  // The neck ring: the bolted flange where the helm meets the corselet.
  const nk = () => g.roundRect(-rx * 0.92, ry * 0.98, rx * 1.84, ry * 0.24, ry * 0.08);
  inked(g, DIVER.brassD, nk, 1.2);
  strokeP(g, DIVER.brassL, 0.5 * s, () => {
    g.moveTo(-rx * 0.84, ry * 1.02);
    g.lineTo(rx * 0.84, ry * 1.02);
  });
  for (let k = 0; k < 5; k++) bolt6(g, -rx * 0.7 + k * rx * 0.35, ry * 1.1, 0.6 * s);
  // The top valve: a little brass wheel on the crown.
  const t0 = HELM_TOP(rx, ry);
  inked(g, DIVER.brassD, () => g.rect(t0[0] - 0.5 * s, t0[1], 1 * s, ry * 0.16), 0.5);
  inked(g, DIVER.brass, () => g.ellipse(t0[0], t0[1], 1.7 * s, 0.6 * s, 0, 0, TAU), 0.6);
  // Unworn by the wind, the full set's bubbles rise from the valve; live, overHead draws them.
  if (full) bubbles(g, t0[0], t0[1] - 0.6 * s, 1.1, -0.3, 4, s, 0.85);
}
// The Breather: a black rubber muzzle over mouth and nose, a brass valve drum on the cheek, a ribbed hose from it back under the jaw, a strap
// round the head. Under the Drowned Helm it shows through the glass.
function breather(g, rx, ry, s) {
  // The strap round the back of the head.
  clipTo(g, () => headPath(g, rx, ry), () => {
    for (const [c, w] of [[INK, 2.6], [DIVER.rubber, 1.6]]) strokeP(g, c, w * s, () => {
      g.moveTo(rx * 0.4, ry * 0.62);
      g.quadraticCurveTo(-rx * 0.3, ry * 0.36, -rx * 1.1, ry * 0.3);
    });
  });
  // The hose: from the drum back and down under the jaw, ribbed.
  const hose = () => {
    g.moveTo(rx * 0.36, ry * 0.98);
    g.quadraticCurveTo(rx * 0.1, ry * 1.42, -rx * 0.56, ry * 1.18);
  };
  strokeP(g, INK, 3.4 * s, hose);
  strokeP(g, DIVER.rubber, 2.4 * s, hose);
  g.setLineDash([0.5 * s, 0.7 * s]);
  strokeP(g, DIVER.rubberL, 2.2 * s, hose, 'butt');
  g.setLineDash([]);
  const muz = () => {
    g.moveTo(rx * 0.3, ry * 0.66);
    g.quadraticCurveTo(rx * 0.8, ry * 0.5, rx * 1.16, ry * 0.62);
    g.quadraticCurveTo(rx * 1.3, ry * 0.86, rx * 1.12, ry * 1.08);
    g.quadraticCurveTo(rx * 0.7, ry * 1.22, rx * 0.3, ry * 1.06);
    g.closePath();
  };
  inked(g, DIVER.rubber, muz, 1.3);
  clipTo(g, muz, () => {
    strokeP(g, DIVER.rubberL, 0.6 * s, () => {
      g.moveTo(rx * 0.5, ry * 0.66);
      g.quadraticCurveTo(rx * 0.9, ry * 0.56, rx * 1.14, ry * 0.7);
    });
    fillP(g, 'rgba(0,0,0,.4)', () => g.ellipse(rx * 0.7, ry * 1.14, rx * 0.5, ry * 0.12, 0, 0, TAU));
  });
  // The exhale valve at the front: a short brass can with slots.
  inked(g, DIVER.brass, () => g.roundRect(rx * 1.16, ry * 0.78, rx * 0.22, ry * 0.22, 0.6 * s), 0.8);
  for (const dy of [0.84, 0.92]) strokeP(g, DIVER.brassD, 0.45 * s, () => {
    g.moveTo(rx * 1.2, ry * dy);
    g.lineTo(rx * 1.34, ry * dy);
  });
  // The valve drum on the cheek.
  inked(g, DIVER.brass, () => g.arc(rx * 0.42, ry * 0.88, rx * 0.2, 0, TAU), 0.9);
  strokeP(g, DIVER.brassD, 0.6 * s, () => g.arc(rx * 0.42, ry * 0.88, rx * 0.12, 0, TAU));
  fillP(g, 'rgba(255,240,200,.65)', () => g.arc(rx * 0.37, ry * 0.83, rx * 0.05, 0, TAU));
}

// The Diving Dress: tan canvas, a brass corselet over the shoulders bolted at its rim, a lead weight hung on the chest, a leather belt with
// a brass buckle; on the near wrist a brass depth gauge, its needle lit green, and both cuffs in black rubber; heavy rubber mitts.
function dressUnder(g, P) {
  const B = O.bot;
  // The dress's seat and a canvas flap over the hips.
  inked(g, DIVER.canvas, () => {
    g.moveTo(-B - 1.2, -2.4);
    g.lineTo(B + 1.2, -2.4);
    g.lineTo(B + 1.6, 3.4);
    g.quadraticCurveTo(0, 4.6, -B - 1.6, 3.4);
    g.closePath();
  }, 1.1);
  strokeP(g, 'rgba(0,0,0,.4)', 0.6, () => {
    g.moveTo(-B * 0.2, -2);
    g.lineTo(-B * 0.3, 3.8);
  });
  void P;
}
function dressIn(g, P) {
  const T = O.torso;
  const B = O.bot;
  // Canvas weave: faint crossing lines, the back in shade.
  for (let k = -4; k < 6; k++) strokeP(g, DIVER.canvasL, 0.3, () => {
    g.moveTo(-B - 2 + k * 2.4, -T - 1);
    g.lineTo(-B - 2 + k * 2.4 + 6, 1);
  });
  fillP(g, 'rgba(0,0,0,.3)', () => g.rect(-B - 2, -T - 1, B * 0.8, T + 2));
  // A patch sewn over a tear, low on the belly.
  inked(g, DIVER.canvasD, () => g.rect(-B * 0.1, -T * 0.34, 3.2, 2.6), 0.5);
  g.setLineDash([0.5, 0.5]);
  strokeP(g, DIVER.canvasL, 0.35, () => g.rect(-B * 0.1 + 0.4, -T * 0.34 + 0.4, 2.4, 1.8));
  g.setLineDash([]);
  void P;
}
function dressFront(g, P) {
  const B = O.bot;
  // The belt: wide leather, a brass buckle, a coil of line hanging off it.
  inked(g, DIVER.strap, () => g.roundRect(-B - 0.8, -3.6, B * 2 + 1.8, 2.8, 0.5), 1);
  inked(g, DIVER.brass, () => g.roundRect(B * 0.4, -4, 2.6, 3.6, 0.5), 0.7);
  fillP(g, DIVER.strap, () => g.rect(B * 0.4 + 0.7, -3.3, 1.2, 2.2));
  strokeP(g, INK, 1.4, () => g.ellipse(-B * 0.4, -0.4, 1.7, 2.2, 0.2, 0, TAU));
  strokeP(g, '#8a7a56', 0.7, () => g.ellipse(-B * 0.4, -0.4, 1.7, 2.2, 0.2, 0, TAU));
  strokeP(g, '#8a7a56', 0.5, () => g.ellipse(-B * 0.4, -0.4, 1.1, 1.6, 0.2, 0, TAU));
  void P;
}
// After the scarf: the corselet over both shoulders, bolted, and the lead weight strapped on the chest below it.
function dressTop(g, P) {
  const T = O.torso;
  const full = fullSet() === 'diver';
  // The lead weight: a heavy plate hung from the corselet's front bolts.
  for (const x of [O.top - 1.2, O.top + 1.6]) strokeP(g, DIVER.strapD, 0.7, () => {
    g.moveTo(x, -T + 4);
    g.lineTo(x - 0.4, -T + 6.2);
  });
  const wt = () => {
    g.moveTo(O.top - 2.6, -T + 6);
    g.lineTo(O.top + 3, -T + 6);
    g.lineTo(O.top + 2.4, -T + 10.6);
    g.quadraticCurveTo(O.top + 0.2, -T + 11.6, O.top - 2, -T + 10.6);
    g.closePath();
  };
  inked(g, DIVER.lead, wt, 1.1);
  clipTo(g, wt, () => {
    fillP(g, 'rgba(0,0,0,.3)', () => g.rect(O.top - 3, -T + 6, 1.6, 6));
    strokeP(g, DIVER.leadL, 0.5, () => {
      g.moveTo(O.top - 2, -T + 6.6);
      g.lineTo(O.top + 2.4, -T + 6.6);
    });
  });
  for (const [x, y] of [[O.top - 1.4, -T + 7.4], [O.top + 1.8, -T + 7.4]]) fillP(g, DIVER.leadD, () => g.arc(x, y, 0.45, 0, TAU));
  // The corselet: brass over the shoulders and down the top of the chest and back, its rim bolted.
  const cors = () => {
    g.moveTo(-O.top - 3.8, -T - 1.6);
    g.quadraticCurveTo(-O.top * 0.2, -T - 4, O.top + 2.8, -T - 1.2);
    g.quadraticCurveTo(O.top + 3.8, -T + 2.4, O.top + 2.4, -T + 5);
    g.quadraticCurveTo(-O.top * 0.2, -T + 5.8, -O.top - 3.6, -T + 3.8);
    g.closePath();
  };
  const gr = g.createLinearGradient(O.top + 2, -T - 3, -O.top - 3, -T + 5);
  gr.addColorStop(0, DIVER.brassL);
  gr.addColorStop(0.4, DIVER.brass);
  gr.addColorStop(1, DIVER.brassD);
  inked(g, gr, cors, 1.3);
  clipTo(g, cors, () => {
    for (const [x, y, a, b] of [[-O.top - 1, -T + 2.4, 1.8, 1.2], [O.top * 0.4, -T + 3.6, 1.4, 0.8], [-O.top * 0.4, -T - 1.4, 1, 0.7]])
      fillP(g, DIVER.verd + '.55)', () => g.ellipse(x, y, a, b, 0.3, 0, TAU));
    fillP(g, 'rgba(255,246,210,.5)', () => g.ellipse(O.top * 0.6, -T - 1.2, 2.4, 0.5, -0.2, 0, TAU));
  });
  // The rim bolts, with wing nuts on the front two.
  for (let k = 0; k < 6; k++) {
    const q = moQpt([-O.top - 3.4, -T + 3.4], [-O.top * 0.2, -T + 5.4], [O.top + 2.2, -T + 4.6], k / 5);
    bolt6(g, q[0], q[1] - 0.2, 0.55);
  }
  for (const x of [O.top - 1.2, O.top + 1.6]) {
    inked(g, DIVER.brass, () => {
      g.ellipse(x - 0.9, -T + 4.1, 0.8, 0.4, -0.4, 0, TAU);
      g.ellipse(x + 0.9, -T + 4.1, 0.8, 0.4, 0.4, 0, TAU);
    }, 0.4);
  }
  // A green glint off the corselet from the helm's glass (full set).
  if (full) fillP(g, DIVER.halo + '.22)', () => g.ellipse(O.top + 1.6, -T - 0.6, 2.6, 1.6, 0, 0, TAU));
}
function dressSleeve(g, S, Ar, near) {
  const c = near ? DIVER.canvas : DIVER.canvasD;
  for (const [col, lw] of [[INK, 6.6], [c, 5]]) strokeP(g, col, lw, () => {
    g.moveTo(S[0], S[1]);
    g.lineTo(Ar.j[0], Ar.j[1]);
    g.lineTo(Ar.e[0], Ar.e[1]);
  });
  if (near) strokeP(g, DIVER.canvasL, 0.6, () => {
    g.moveTo(S[0] + 0.6, S[1] - 1.8);
    g.lineTo(Ar.j[0] + 0.6, Ar.j[1] - 1.8);
  });
  // The rubber cuff at the wrist.
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, near ? DIVER.rubber : '#141517', () => g.roundRect(l * 0.66, -3, l * 0.3, 6, 0.8), 0.8);
    if (!near) return;
    // The depth gauge strapped on the forearm, over the gun: a brass case, a pale face, the needle lit green.
    const cx = l * 0.4;
    inked(g, DIVER.strapD, () => g.rect(cx - 1.2, -3, 2.4, 6), 0.5);
    inked(g, DIVER.brass, () => g.arc(cx, 0, 2.2, 0, TAU), 0.8);
    fillP(g, '#d9dccf', () => g.arc(cx, 0, 1.55, 0, TAU));
    for (let k = 0; k < 5; k++) {
      const a = -PI * 0.9 + k * PI * 0.45;
      strokeP(g, '#2a2a2a', 0.25, () => {
        g.moveTo(cx + Math.cos(a) * 1.1, Math.sin(a) * 1.1);
        g.lineTo(cx + Math.cos(a) * 1.45, Math.sin(a) * 1.45);
      });
    }
    greenLine(g, () => {
      g.moveTo(cx, 0);
      g.lineTo(cx + 1.15, 0.65);
    }, 0.3, fullSet() === 'diver');
    fillP(g, 'rgba(255,255,255,.6)', () => g.ellipse(cx - 0.5, -0.6, 0.6, 0.3, -0.5, 0, TAU));
  });
  // A patch at the elbow.
  if (near) inked(g, DIVER.canvasD, () => g.arc(Ar.j[0], Ar.j[1], 1.6, 0, TAU), 0.5);
}
// Heavy rubber mitts, three fingers.
function diverMitt(g, Ar, near) {
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, near ? DIVER.rubber : '#121315', () => g.roundRect(l - 3.4, -2.9, 3.4, 5.8, 1.2), 0.8);
    if (near) strokeP(g, DIVER.rubberL, 0.45, () => {
      g.moveTo(l - 2.8, -2.4);
      g.lineTo(l - 0.8, -2.4);
    });
  });
}
// The Lead Boots: canvas legs padded at the knee with strapped leather, and the boots: lead soles a hand thick, brass toe caps, leather
// uppers strapped at the instep and the ankle. Heavy: the sole is drawn deeper than any other boot.
function leadLeg(g, hip, L, ang, near) {
  const c = near ? DIVER.canvas : DIVER.canvasD;
  for (const [col, lw] of [[INK, 7.6], [c, 5.8]]) strokeP(g, col, lw, () => {
    g.moveTo(hip[0], hip[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(L.e[0], L.e[1]);
  }, 'butt');
  fillP(g, c, () => g.arc(L.j[0], L.j[1], 2.9, 0, TAU));
  if (near) strokeP(g, DIVER.canvasL, 0.6, () => {
    const a = mid(hip, L.j, 0.12);
    g.moveTo(a[0] + 1.8, a[1]);
    g.lineTo(L.j[0] + 1.8, L.j[1]);
  });
  // The knee pad, strapped.
  inked(g, near ? DIVER.strap : DIVER.strapD, () => g.ellipse(L.j[0] + 0.6, L.j[1], 2.4, 2.8, angOf(hip, L.j), 0, TAU), 0.8);
  if (near) fillP(g, 'rgba(255,220,180,.25)', () => g.ellipse(L.j[0] + 1, L.j[1] - 0.8, 1, 0.6, 0, 0, TAU));
  leadBoot(g, L.e, ang, near);
}
function leadBoot(g, a, ang, near) {
  const [Lb, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  // The leather upper, high and wide.
  inked(g, near ? DIVER.strap : DIVER.strapD, () => {
    g.moveTo(-Lb * 0.34, -h * 1.1);
    g.lineTo(Lb * 0.16, -h * 1.1);
    g.quadraticCurveTo(Lb * 0.3, -h * 0.3, Lb * 0.66, -h * 0.2);
    g.lineTo(Lb * 0.86, h * 0.24);
    g.lineTo(-Lb * 0.36, h * 0.24);
    g.closePath();
  }, 1.3);
  // Straps at the ankle and the instep, brass buckles.
  for (const [x0, y0, x1, y1] of [[-Lb * 0.34, -h * 0.62, Lb * 0.18, -h * 0.62], [Lb * 0.12, -h * 0.5, Lb * 0.4, h * 0.2]]) {
    corded(g, DIVER.strapD, 0.8, () => {
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
    });
    fillP(g, DIVER.brass, () => g.rect(lerp(x0, x1, 0.5) - 0.4, lerp(y0, y1, 0.5) - 0.4, 0.8, 0.8));
  }
  // The brass toe cap.
  inked(g, DIVER.brass, () => {
    g.moveTo(Lb * 0.48, -h * 0.24);
    g.quadraticCurveTo(Lb * 0.86, -h * 0.26, Lb * 0.92, h * 0.24);
    g.lineTo(Lb * 0.48, h * 0.24);
    g.closePath();
  }, 0.8);
  fillP(g, 'rgba(255,246,210,.6)', () => g.ellipse(Lb * 0.68, -h * 0.06, Lb * 0.1, h * 0.06, 0.3, 0, TAU));
  // The lead sole: thick, grey, three bolts along it.
  inked(g, near ? DIVER.lead : DIVER.leadD, () => g.roundRect(-Lb * 0.4, h * 0.2, Lb * 1.36, h * 0.36, 0.5), 1);
  if (near) strokeP(g, DIVER.leadL, 0.4, () => {
    g.moveTo(-Lb * 0.3, h * 0.27);
    g.lineTo(Lb * 0.86, h * 0.27);
  });
  for (let k = 0; k < 3; k++) fillP(g, DIVER.leadD, () => g.arc(-Lb * 0.18 + k * Lb * 0.42, h * 0.4, 0.4, 0, TAU));
  g.restore();
}
// The Air Tank: a riveted steel tank high on the back with a brass valve, a hose from it up to the helm's inlet (the head covers its end),
// the harness; the gutting hook hangs off the harness at the hip and swings (gutLive).
function tankBack(g, P, r) {
  const T = O.torso;
  const B = O.bot;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  const x0 = -B - 7.2;
  const w = 5.4;
  const tank = () => g.roundRect(x0, -T - 0.6, w, T - 1.2, w / 2);
  const gr = g.createLinearGradient(x0, 0, x0 + w, 0);
  gr.addColorStop(0, DIVER.steelD);
  gr.addColorStop(0.6, DIVER.steel);
  gr.addColorStop(1, DIVER.steelD);
  inked(g, gr, tank, 1.3);
  clipTo(g, tank, () => {
    for (const y of [-T + 3, -T * 0.4]) {
      fillP(g, 'rgba(0,0,0,.35)', () => g.rect(x0, y, w, 0.9));
      for (let k = 0; k < 3; k++) fillP(g, '#c3c8cf', () => g.arc(x0 + 1 + k * 1.7, y + 0.45, 0.3, 0, TAU));
    }
    fillP(g, 'rgba(255,255,255,.35)', () => g.rect(x0 + w * 0.62, -T, 0.7, T));
    // Rust run and lake green on the steel.
    fillP(g, 'rgba(140,70,30,.35)', () => g.ellipse(x0 + 1.4, -T * 0.25, 1, 2.4, 0, 0, TAU));
    fillP(g, DIVER.verd + '.4)', () => g.ellipse(x0 + 3.6, -3, 1.6, 1.2, 0, 0, TAU));
  });
  // The valve on top and the hose from it up toward the back of the helm.
  inked(g, DIVER.brass, () => g.roundRect(x0 + w / 2 - 1, -T - 2.6, 2, 2.2, 0.4), 0.7);
  inked(g, DIVER.brass, () => g.ellipse(x0 + w / 2, -T - 2.8, 1.6, 0.55, 0, 0, TAU), 0.5);
  const hose = () => {
    g.moveTo(x0 + w / 2 + 0.6, -T - 2);
    g.bezierCurveTo(x0 - 1, -T - 6, x0 + 1, -T - 11, -O.top * 0.6, -T - 9);
  };
  strokeP(g, INK, 3.2, hose);
  strokeP(g, DIVER.rubber, 2.2, hose);
  g.setLineDash([0.5, 0.7]);
  strokeP(g, DIVER.rubberL, 2, hose, 'butt');
  g.setLineDash([]);
  // The harness strap over the shoulder.
  corded(g, DIVER.strap, 1.4, () => {
    g.moveTo(x0 + w, -T + 1);
    g.lineTo(-O.top + 1, -T - 1.2);
  });
  g.restore();
}
// The gutting hook: a wooden grip on a cord from the harness at the hip, a long curved steel hook below it, on a spring.
function gutLive(g, P, r) {
  const full = fullSet() === 'diver';
  hung(g, 'gut', hipPt(P, r, -O.bot - 2.2, -1.4), 180, (h, p, a, st, u) => {
    const L = chainPts(p, a, 2, 1.6 * u, st.ph, 0.16 + 0.24 * st.sp);
    corded(h, '#8a7a56', 0.5 * u, () => poly(h, L));
    const e = L[L.length - 1];
    const d = [Math.cos(a), Math.sin(a)];
    const n = [-d[1], d[0]];
    const at = (l, w) => [e[0] + (d[0] * l + n[0] * w) * u, e[1] + (d[1] * l + n[1] * w) * u];
    // The grip.
    const g0 = at(0, 0);
    const g1 = at(3.4, 0);
    for (const [c, w] of [[INK, 2.2], [DIVER.wood, 1.4]]) strokeP(h, c, w * u, () => {
      h.moveTo(g0[0], g0[1]);
      h.lineTo(g1[0], g1[1]);
    });
    // The hook: a steel shank on, then curling forward and back up to a point.
    const q0 = at(3.4, 0);
    const q1 = at(7.6, 0.3);
    const q2 = at(9.6, -2.6);
    const q3 = at(7, -3.2);
    const hook = () => {
      h.moveTo(q0[0], q0[1]);
      h.lineTo(q1[0], q1[1]);
      h.quadraticCurveTo(q2[0], q2[1], q3[0], q3[1]);
    };
    strokeP(h, INK, 1.9 * u, hook);
    strokeP(h, DIVER.steel, 1 * u, hook);
    strokeP(h, 'rgba(255,255,255,.6)', 0.35 * u, () => {
      h.moveTo(q0[0], q0[1]);
      h.lineTo(q1[0], q1[1]);
    });
    // Rust at the bend; on the full set, a drop of the lake's green on the point.
    fillP(h, 'rgba(140,60,30,.7)', () => h.arc(q2[0], q2[1], 0.5 * u, 0, TAU));
    if (full) fillP(h, DIVER.glow, () => h.arc(q3[0], q3[1], 0.4 * u, 0, TAU));
  }, 60, 4.5);
}

// ==================================================================================================================================
// THE HANDLER (Dec 16, for wg003: "lets do william next, which is a handler vibe"; earned by beating William on Legend; the Machine is
// Mech William's. Reworked the same day on "Doenst look like a dog handler, fix that more"). Not William's coveralls and goggles: Parker
// as the man who runs the dogs. A black ball cap, brim low, K9 big on the crown and a paw patch on the front, a headset cup over the ear
// with its red light; a plain black half mask over the nose and mouth, a round vent at the mouth (wg003 asked for a simpler human one); a
// dark olive padded coat with a paw patch on the shoulder, a webbing strap across it with a brass whistle, a tan treat pouch on the hip,
// a brown leather lead coiled on the belt with its loose end swinging, and the near forearm in a jute bite sleeve, scored with teeth;
// black cargo trousers, hard knee caps, laced boots; and an olive pack on his back, a K9 patch on its flap, a leather long line coiled on
// top, a choke chain over its side and a jute bite tug swinging off its foot. The one thing taken from William: his remote, clipped to
// the strap, its red light on. All five: both red lights burn brighter.
// Original: looks, names and lines mine.
// ==================================================================================================================================
const HND = { shellD: '#131519', rail: '#1a1c20', olive: '#3f4434', oliveL: '#646a52', oliveD: '#262a1f', coat: '#33372b', coatL: '#5c634b', coatD: '#181a14', coatF: '#24271e', juteL: '#d0b27c', juteD: '#6c5533', leather: '#4a3424', leatherD: '#281b11', steelL: '#b4bcc6', steelD: '#2c3036', brassL: '#e8c878', brassD: '#6e5218', cargo: '#2b2e33', cargoF: '#1d1f23', pad: '#17181c', boot: '#18181b', web: '#1d1f23', webL: 'rgba(170,180,196,.35)', chain: '#8b939c', remote: '#22262a', cap: '#1c1d21', capL: '#4a4d55', capD: '#0e0f12', k9: '#ece4d2', patch: '#b89a66', mask: '#26292d', maskL: '#4a4f57', maskD: '#101114', lead: '#7a4a26', leadL: '#a8703e' };
const handlerFull = () => fullSet() === 'handler';
// A red light that burns brighter with all five (the Machine's redDot, warmed up).
const hRed = (g, x, y, r) => redDot(g, x, y, r, handlerFull());
// Lettering (the K9 on the Handler's cap and pack) has to be drawn back to front when the hero faces left: his sprites are painted facing
// right and turned when they're stamped. sniper.js says which way he faces while it paints, and keys the sprites that carry letters by it.
let LEFT = false;
export function facingLeft(v) {
  LEFT = !!v;
}
export const lettered = () => on('cap') === 'handler' || on('back') === 'handler';
// A paw print: the pad and four toes, r across.
function pawPrint(g, x, y, r, col) {
  fillP(g, col, () => {
    g.ellipse(x, y + r * 0.28, r * 0.5, r * 0.4, 0, 0, TAU);
    for (const [dx, dy, k] of [[-0.62, -0.16, 0.2], [-0.24, -0.56, 0.22], [0.24, -0.56, 0.22], [0.62, -0.16, 0.2]]) {
      g.moveTo(x + dx * r + k * r, y + dy * r);
      g.ellipse(x + dx * r, y + dy * r, k * r, k * r * 1.25, dx * 0.5, 0, TAU);
    }
  });
}
// "K9" in stencil strokes, h tall, its left foot at x, centred on y.
function k9Text(g, x, y, h, col, w) {
  const K = () => {
    g.moveTo(x, y - h / 2);
    g.lineTo(x, y + h / 2);
    g.moveTo(x + h * 0.52, y - h / 2);
    g.lineTo(x + h * 0.04, y + h * 0.02);
    g.lineTo(x + h * 0.54, y + h / 2);
  };
  const N = () => {
    g.moveTo(x + h * 1.18, y - h * 0.2);
    g.arc(x + h * 0.94, y - h * 0.2, h * 0.24, 0, TAU);
    g.moveTo(x + h * 1.18, y - h * 0.2);
    g.quadraticCurveTo(x + h * 1.2, y + h * 0.36, x + h * 0.78, y + h / 2);
  };
  // When the hero faces left his body is drawn mirrored: turn the letters back so they still read K9. Drawn straight onto a mirrored
  // canvas the transform says so; baked into a sprite (or a film's layer), sniper.js says so (`facingLeft`).
  const m = g.getTransform ? g.getTransform() : null;
  const flip = LEFT !== !!(m && m.a * m.d - m.b * m.c < 0);
  g.save();
  if (flip) {
    const cx = x + h * 0.6;
    g.translate(cx, 0);
    g.scale(-1, 1);
    g.translate(-cx, 0);
  }
  for (const [c, lw] of [[INK, w + 1.1], [col, w]]) {
    strokeP(g, c, lw, K, 'butt');
    strokeP(g, c, lw, N);
  }
  g.restore();
}
// The K9 Cap: a black six-panel cap, the stiff brim pulled low so the eyes sit under it, K9 stitched big on the side, a paw on the
// front panel; a headset cup over the ear on a band across the crown, its red light on, the cable down behind the jaw.
function k9Cap(g, rx, ry, s) {
  // The headset's cable, under everything.
  corded(g, HND.rail, 0.8 * s, () => {
    g.moveTo(-rx * 0.7, ry * 0.42);
    g.quadraticCurveTo(-rx * 0.86, ry * 0.8, -rx * 0.66, ry * 1.06);
  });
  // The cap sits low and close: the crown hugs the top of the head, the brim just over the brow (wg003: "Lower the cap, i dont like
  // that biggy forehead"). The ear cup below stays on the ear.
  g.save();
  g.translate(0, ry * 0.12);
  g.scale(1, 0.86);
  const crown = () => {
    g.moveTo(-rx * 1.1, -ry * 0.18);
    g.bezierCurveTo(-rx * 1.24, -ry * 0.9, -rx * 0.62, -ry * 1.32, rx * 0.06, -ry * 1.28);
    g.quadraticCurveTo(rx * 0.98, -ry * 1.2, rx * 1.08, -ry * 0.34);
    g.quadraticCurveTo(0, -ry * 0.5, -rx * 1.1, -ry * 0.18);
    g.closePath();
  };
  inked(g, lin(g, rx * 0.4, -ry * 1.3, -rx * 0.6, -ry * 0.2, HND.capL, HND.cap), crown, 1.8);
  clipTo(g, crown, () => {
    fillP(g, 'rgba(0,0,0,.42)', () => g.ellipse(-rx * 1.0, -ry * 0.5, rx * 0.42, ry * 0.8, 0.1, 0, TAU));
    // The panel seams down from the button, the sweatband's edge lit along the bottom.
    for (const [x1, y1] of [[-rx * 0.62, -ry * 0.3], [rx * 0.36, -ry * 0.42]]) {
      strokeP(g, 'rgba(0,0,0,.6)', 0.6 * s, () => {
        g.moveTo(rx * 0.02, -ry * 1.26);
        g.quadraticCurveTo(lerp(rx * 0.02, x1, 0.4) - rx * 0.12, lerp(-ry * 1.26, y1, 0.4), x1, y1);
      });
    }
    oval(g, 'rgba(220,228,238,.16)', rx * 0.32, -ry * 1.02, rx * 0.42, ry * 0.12, -0.25);
    // K9 on the side panel, big.
    k9Text(g, -rx * 0.14, -ry * 0.8, ry * 0.42, HND.k9, 0.95 * s);
  });
  oval(g, HND.cap, rx * 0.03, -ry * 1.27, 1.1 * s, 0.7 * s);
  // The paw on the front panel, on a round tan patch.
  inked(g, HND.patch, () => g.ellipse(rx * 0.74, -ry * 0.74, rx * 0.2, ry * 0.22, -0.3, 0, TAU), 0.8);
  pawPrint(g, rx * 0.74, -ry * 0.75, rx * 0.17, '#1a1714');
  // The brim: stiff, curved, pulled low over the brow; its underside dark, its edge lit.
  const brim = () => {
    g.moveTo(rx * 0.5, -ry * 0.46);
    g.quadraticCurveTo(rx * 1.36, -ry * 0.56, rx * 1.84, -ry * 0.2);
    g.quadraticCurveTo(rx * 1.9, -ry * 0.06, rx * 1.72, -ry * 0.02);
    g.quadraticCurveTo(rx * 1.16, -ry * 0.1, rx * 0.52, -ry * 0.22);
    g.closePath();
  };
  inked(g, lin(g, 0, -ry * 0.56, 0, 0, HND.capL, HND.capD), brim, 1.6);
  clipTo(g, brim, () => fillP(g, 'rgba(0,0,0,.45)', () => g.rect(rx * 0.4, -ry * 0.2, rx * 1.6, ry * 0.3)));
  strokeP(g, 'rgba(220,228,238,.45)', 0.5 * s, () => {
    g.moveTo(rx * 0.62, -ry * 0.44);
    g.quadraticCurveTo(rx * 1.34, -ry * 0.52, rx * 1.78, -ry * 0.2);
  });
  // Two rows of stitching round the brim.
  dashed(g, 'rgba(210,214,220,.35)', 0.35 * s, [0.8, 0.7], () => {
    g.moveTo(rx * 0.7, -ry * 0.36);
    g.quadraticCurveTo(rx * 1.3, -ry * 0.42, rx * 1.66, -ry * 0.16);
  });
  // The headset: its band over the crown, the padded cup over the ear, the red light on its face.
  strokeP(g, INK, 2.4 * s, () => {
    g.moveTo(-rx * 0.56, -ry * 0.16);
    g.quadraticCurveTo(-rx * 0.5, -ry * 1.0, rx * 0.06, -ry * 1.32);
  });
  strokeP(g, HND.rail, 1.2 * s, () => {
    g.moveTo(-rx * 0.56, -ry * 0.16);
    g.quadraticCurveTo(-rx * 0.5, -ry * 1.0, rx * 0.06, -ry * 1.32);
  });
  g.restore();
  inked(g, lin(g, 0, -ry * 0.2, 0, ry * 0.5, '#3c4048', HND.shellD), () => g.roundRect(-rx * 0.84, -ry * 0.2, rx * 0.54, ry * 0.66, 3 * s), 1.4);
  inked(g, HND.olive, () => g.roundRect(-rx * 0.75, -ry * 0.1, rx * 0.36, ry * 0.46, 2 * s), 0.6);
  hRed(g, -rx * 0.48, ry * 0.28, 0.7 * s);
}
// The Handler's Mask: a plain fitted half mask, black, from below the eyes to the chin, shaped over the nose; a round vent at the mouth, a
// seam down the middle, a strap back to the ear.
function handlerMask(g, rx, ry, s) {
  const top = () => {
    g.moveTo(-rx * 1.1, ry * 0.5);
    g.quadraticCurveTo(-rx * 0.1, ry * 0.68, rx * 0.66, ry * 0.5);
  };
  clipTo(g, () => headPath(g, rx, ry), () => {
    fillP(g, lin(g, 0, ry * 0.5, 0, ry * 1.2, HND.mask, HND.maskD), () => {
      top();
      g.lineTo(rx * 1.2, ry * 0.5);
      g.lineTo(rx * 1.2, ry * 1.3);
      g.lineTo(-rx * 1.2, ry * 1.3);
      g.closePath();
    });
    fillP(g, 'rgba(0,0,0,.4)', () => g.ellipse(-rx * 0.8, ry * 0.9, rx * 0.5, ry * 0.5, 0, 0, TAU));
  });
  strokeP(g, INK, 1.1 * s, top);
  // Below the eyes, the front shifted down with it (wg003: "lower the mask too cus eyes are blocked").
  g.save();
  g.translate(0, ry * 0.2);
  g.scale(1, 0.9);
  // Over the nose and mouth it stands off the face a little.
  const front = () => {
    g.moveTo(rx * 0.56, ry * 0.32);
    g.quadraticCurveTo(rx * 1.06, ry * 0.22, rx * 1.2, ry * 0.5);
    g.quadraticCurveTo(rx * 1.26, ry * 0.78, rx * 1.04, ry * 1.0);
    g.quadraticCurveTo(rx * 0.8, ry * 1.14, rx * 0.5, ry * 1.1);
    g.closePath();
  };
  inked(g, lin(g, 0, ry * 0.24, 0, ry * 1.1, HND.maskL, HND.maskD), front, 1.3);
  // The lit edge over the bridge of the nose, the seam down the middle.
  strokeP(g, 'rgba(220,228,238,.42)', 0.5 * s, () => {
    g.moveTo(rx * 0.66, ry * 0.32);
    g.quadraticCurveTo(rx * 1.04, ry * 0.28, rx * 1.16, ry * 0.5);
  });
  dashed(g, 'rgba(200,206,214,.3)', 0.35 * s, [0.8, 0.7], () => {
    g.moveTo(rx * 1.0, ry * 0.32);
    g.quadraticCurveTo(rx * 1.16, ry * 0.62, rx * 1.02, ry * 0.96);
  });
  // The vent: a round grille over the mouth.
  inked(g, '#141518', () => g.ellipse(rx * 0.86, ry * 0.8, rx * 0.17, ry * 0.18, 0, 0, TAU), 0.8);
  for (const [x, y] of [[0.8, 0.74], [0.92, 0.74], [0.8, 0.86], [0.92, 0.86], [0.86, 0.8]]) oval(g, '#4a4e55', rx * x, ry * y, 0.35 * s, 0.35 * s);
  // The strap back to the ear.
  strokeP(g, INK, 1.6 * s, () => {
    g.moveTo(rx * 0.5, ry * 0.62);
    g.quadraticCurveTo(-rx * 0.1, ry * 0.56, -rx * 0.7, ry * 0.46);
  });
  strokeP(g, HND.web, 0.8 * s, () => {
    g.moveTo(rx * 0.5, ry * 0.62);
    g.quadraticCurveTo(-rx * 0.1, ry * 0.56, -rx * 0.7, ry * 0.46);
  });
  g.restore();
}
// The Bite Coat's skirt below the belt: short, padded, dark olive.
function biteCoatUnder(g, P) {
  const B = O.bot;
  const skirt = () => {
    g.moveTo(-B - 1.4, -3);
    g.lineTo(B + 1.4, -3);
    g.lineTo(B + 1.8, 3.8);
    g.quadraticCurveTo(0, 4.8, -B - 2.2, 4);
    g.closePath();
  };
  inked(g, lin(g, 0, -3, 0, 4, HND.coat, HND.coatD), skirt, 1.3);
  clipTo(g, skirt, () => {
    oval(g, 'rgba(0,0,0,.35)', -B - 1, 0.4, 3, 5);
    for (const x of [-4.2, -0.6, 3]) seg(g, 'rgba(0,0,0,.5)', 0.7, x, -2.8, x + 0.3, 4.2);
    seg(g, RIM, 0.5, -B, 3.4, B + 1, 3.2);
  });
  void P;
}
// The coat inside the torso: padded channels down it, a stand collar up round the neck.
function biteCoatIn(g, P) {
  const T = O.torso;
  const B = O.bot;
  fillP(g, lin(g, 6, -T - 3, -6, 3, HND.coatL, HND.coatD), () => g.rect(-B - 4, -T - 4, B * 2 + 10, T + 8));
  oval(g, 'rgba(0,0,0,.34)', -B - 1, -T * 0.45, 4.4, T * 0.9);
  // The padding: channels sewn across, each lit along its top.
  for (let k = 0; k < 4; k++) {
    const y = -T + 2 + k * 3.2;
    seg(g, 'rgba(0,0,0,.55)', 0.7, -B - 4, y + 0.6, B + 6, y - 0.2);
    seg(g, 'rgba(190,200,216,.16)', 0.6, -B - 4, y + 1.4, B + 6, y + 0.6);
  }
  // The stand collar.
  inked(g, lin(g, 0, -T - 4, 0, -T, HND.coatL, HND.coatD), () => g.roundRect(-3.8, -T - 4.2, 8.4, 4, 1.4), 1);
  seg(g, RIM, 0.5, -3, -T - 3.6, 3.8, -T - 3.6);
  void P;
}
// The front: a webbing strap from the near shoulder across to the far hip, William's remote clipped on it, a brass whistle on a cord,
// a zip down the front, and the belt with its buckle and the coiled lead.
function biteCoatFront(g, P) {
  const T = O.torso;
  const B = O.bot;
  // The zip down the front edge.
  seg(g, 'rgba(0,0,0,.6)', 0.8, B - 0.6, -T + 0.4, B - 0.2, -3.2);
  seg(g, 'rgba(200,206,216,.3)', 0.4, B - 1.1, -T + 0.6, B - 0.7, -3.2);
  // The strap.
  const s0 = [O.top + 0.2, -T + 0.4];
  const s1 = [-B + 0.6, -3];
  for (const [c, w] of [[INK, 3.4], [HND.web, 2.2]]) seg(g, c, w, s0[0], s0[1], s1[0], s1[1]);
  seg(g, HND.webL, 0.4, s0[0] + 0.3, s0[1] - 0.8, s1[0] + 0.3, s1[1] - 0.8);
  // The whistle's cord from the collar, the brass whistle at the chest.
  strokeP(g, '#1a1a1d', 0.5, () => {
    g.moveTo(2.4, -T - 0.6);
    g.quadraticCurveTo(3.4, -T * 0.66, 4.2, -T * 0.54);
  });
  g.save();
  g.translate(4.4, -T * 0.52);
  g.rotate(0.5);
  inked(g, lin(g, 0, -1, 0, 1, HND.brassL, HND.brassD), () => g.roundRect(-0.6, -0.9, 3.4, 1.8, 0.8), 0.6);
  oval(g, HND.brassD, 2.4, 0.9, 1, 0.8);
  g.restore();
  // William's remote on the strap: his black box, the short aerial, two grey keys and the red light.
  const m = mid(s0, s1, 0.34);
  g.save();
  g.translate(m[0], m[1]);
  g.rotate(angOf(s0, s1) - PI / 2);
  seg(g, INK, 1.1, 0.8, -2.6, 1.6, -5.4);
  seg(g, '#5a6068', 0.45, 0.8, -2.6, 1.6, -5.4);
  inked(g, HND.remote, () => g.roundRect(-1.8, -2.6, 3.8, 5.4, 0.8), 0.9);
  inked(g, HND.leatherD, () => g.roundRect(-0.9, 0.6, 1.8, 2.2, 0.3), 0.4);
  fillP(g, '#3a3f44', () => {
    g.rect(-1.2, 1.6, 1.1, 0.9);
    g.rect(0.2, 1.6, 1.1, 0.9);
  });
  hRed(g, 0.6, -1.2, 0.65);
  g.restore();
  // The belt: black webbing, a steel cobra buckle, a carabiner on the hip and the coiled lead hung from it.
  inked(g, HND.web, () => g.roundRect(-B - 1, -3.4, B * 2 + 2, 3.2, 0.8), 1.1);
  seg(g, 'rgba(170,180,196,.25)', 0.5, -B, -2.9, B, -2.9);
  inked(g, lin(g, 0, -4, 0, 0.2, HND.steelL, HND.steelD), () => g.roundRect(0.4, -4, 3.4, 4.4, 0.6), 0.9);
  fillP(g, HND.steelD, () => g.rect(1.2, -3, 1.8, 2.4));
  // The treat pouch on the front hip: tan canvas, a drawstring mouth, a paw on its face.
  inked(g, lin(g, 0, -4, 0, 3, HND.juteL, HND.juteD), () => g.roundRect(B - 4.6, -3.2, 4.6, 5.6, 1.6), 1);
  fillP(g, 'rgba(0,0,0,.3)', () => g.rect(B - 4.2, -3, 3.8, 1));
  pawPrint(g, B - 2.3, 0.4, 2, '#3a2614');
  const cx = -1.8;
  for (const [c, w] of [[INK, 1.6], [HND.steelL, 0.7]]) strokeP(g, c, w, () => g.ellipse(cx, -0.6, 1.1, 1.8, 0, 0, TAU));
  // The lead: three long loops of brown leather hung off the carabiner, down over the thigh.
  for (const i of [0, 1, 2]) {
    const f = () => g.ellipse(cx - 0.6 + i * 0.4, 3.4 + i * 0.7, 2.4 - i * 0.2, 4 + i * 0.7, 0.18, 0, TAU);
    strokeP(g, INK, 2.3, f);
    strokeP(g, i % 2 ? HND.lead : HND.leadL, 1.3, f);
  }
  void P;
}
// A padded sleeve. The near forearm wears the bite sleeve: a fat jute roll from the elbow to the wrist, leather-bound, scored with teeth.
function biteSleeve(g, S, Ar, near) {
  const c = near ? HND.coat : HND.coatF;
  for (const [col, lw] of [[INK, 7.2], [c, 5.6]]) strokeP(g, col, lw, () => {
    g.moveTo(S[0], S[1]);
    g.lineTo(Ar.j[0], Ar.j[1]);
    g.lineTo(Ar.e[0], Ar.e[1]);
  });
  along(g, S, Ar.j, (l) => {
    seg(g, near ? 'rgba(190,200,216,.3)' : 'rgba(190,200,216,.1)', 0.8, 0.8, -1.8, l - 0.6, -1.8);
    for (const k of [0.35, 0.65]) seg(g, 'rgba(0,0,0,.55)', 0.6, l * k, -2.6, l * k + 0.6, 2.6);
  });
  if (near) {
    // The K9 patch on the near shoulder: tan, a black paw on it.
    along(g, S, Ar.j, (l) => {
      inked(g, HND.patch, () => g.roundRect(l * 0.2, -3, 4.2, 5.4, 1), 0.8);
      pawPrint(g, l * 0.2 + 2.1, -0.2, 2.6, '#1a1714');
    });
  }
  if (!near) {
    // The far sleeve: a hard elbow cap and a strapped cuff.
    inked(g, HND.pad, () => g.ellipse(Ar.j[0], Ar.j[1], 2.8, 2.5, 0, 0, TAU), 0.8);
    along(g, Ar.j, Ar.e, (l) => inked(g, '#141418', () => g.roundRect(l * 0.66, -3.1, 2.6, 6.2, 0.8), 0.7));
    return;
  }
  along(g, Ar.j, Ar.e, (l) => {
    const x0 = -0.8;
    const x1 = l + 0.4;
    const roll = () => g.roundRect(x0, -4.6, x1 - x0, 9.2, 3.4);
    inked(g, lin(g, 0, -4.6, 0, 4.6, HND.juteL, HND.juteD), roll, 1.5);
    clipTo(g, roll, () => {
      // The weave: fine crossing lines.
      for (let x = x0; x < x1 + 6; x += 1.3) seg(g, 'rgba(90,66,36,.35)', 0.35, x, -4.6, x - 3, 4.6);
      fillP(g, 'rgba(60,40,20,.35)', () => g.rect(x0, 1.6, x1 - x0, 3.2));
      seg(g, 'rgba(255,236,196,.5)', 0.7, x0 + 1, -3.4, x1 - 1, -3.4);
      // Teeth: two arcs of punctures and a torn scuff.
      for (const [cx2, cy, a] of [[l * 0.42, -1.2, 0.2], [l * 0.7, 1.2, -0.3]]) {
        for (let i = 0; i < 5; i++) {
          const t = (i - 2) * 0.32 + a;
          oval(g, '#3a2614', cx2 + Math.sin(t) * 2.4, cy - Math.cos(t) * 1.4 + 1.2, 0.42, 0.32);
        }
      }
      fillP(g, 'rgba(250,232,196,.45)', () => g.ellipse(l * 0.22, 0.6, 1.4, 0.5, 0.4, 0, TAU));
    });
    // Leather bands at both ends and one round the middle.
    for (const [x, w] of [[x0, 1.8], [l * 0.5 - 0.8, 1.6], [x1 - 1.8, 1.8]]) {
      inked(g, HND.leather, () => g.roundRect(x, -4.8, w, 9.6, 0.6), 0.8);
      seg(g, 'rgba(255,220,170,.3)', 0.4, x + 0.4, -4.2, x + 0.4, 4.2);
    }
  });
}
// Black glove backs with a hard knuckle.
function handlerGlove(g, Ar, near) {
  along(g, Ar.j, Ar.e, (l) => {
    inked(g, near ? '#1a1b1f' : '#111214', () => g.roundRect(l - 1.4, -2.4, 2.6, 4.8, 0.9), 0.7);
    if (near) seg(g, 'rgba(190,200,216,.35)', 0.5, l - 0.6, -1.8, l - 0.6, 1.8);
  });
}
// The Kennel Cargos: black, a pocket on the thigh and an olive pouch strapped below it, hard knee caps, laced boots to the shin.
function kennelLeg(g, hip, L, ang, near) {
  const c = near ? HND.cargo : HND.cargoF;
  for (const [col, lw] of [[INK, 7.4], [c, 5.6]]) strokeP(g, col, lw, () => {
    g.moveTo(hip[0], hip[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(L.e[0], L.e[1]);
  }, 'butt');
  fillP(g, c, () => g.arc(L.j[0], L.j[1], 2.8, 0, TAU));
  along(g, hip, L.j, (l) => {
    seg(g, near ? 'rgba(180,190,204,.26)' : 'rgba(180,190,204,.08)', 0.8, l * 0.15, -1.8, l * 0.85, -1.8);
    if (near) {
      inked(g, '#33373c', () => g.roundRect(l * 0.2, -0.8, l * 0.36, 3.2, 0.6), 0.6);
      inked(g, lin(g, 0, -1, 0, 3, HND.oliveL, HND.oliveD), () => g.roundRect(l * 0.58, -0.4, l * 0.3, 3.4, 0.8), 0.7);
      seg(g, '#16171a', 0.7, l * 0.56, 1.2, l * 0.9, 1.2);
    }
  });
  along(g, L.j, L.e, (l) => {
    seg(g, near ? 'rgba(180,190,204,.22)' : 'rgba(180,190,204,.06)', 0.7, l * 0.2, -1.6, l * 0.5, -1.6);
  });
  // The hard knee cap on its strap.
  inked(g, lin(g, 0, -3, 0, 3, near ? '#3a3d44' : '#24262a', HND.pad), () => g.ellipse(L.j[0] + 0.4, L.j[1], 3.2, 3.4, 0, 0, TAU), 1);
  if (near) oval(g, 'rgba(220,228,238,.3)', L.j[0] + 1, L.j[1] - 1.2, 1.3, 0.7, -0.4);
  kennelBoot(g, L, ang, near);
}
function kennelBoot(g, L, ang, near) {
  const a = L.e;
  const Lb = O.boot[0] * 1.04;
  const h = O.boot[1] * 1.08;
  // The shaft laced up the shin.
  along(g, L.j, L.e, (l) => {
    inked(g, near ? HND.boot : '#0f0f11', () => g.roundRect(l * 0.52, -3.4, l * 0.5, 6.8, 1.2), 1);
    if (near) for (let k = 0; k < 3; k++) seg(g, 'rgba(200,206,216,.4)', 0.45, l * (0.58 + k * 0.13), 2.2, l * (0.64 + k * 0.13), 3.2);
  });
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  inked(g, near ? HND.boot : '#0f0f11', () => {
    g.moveTo(-Lb * 0.34, -h * 0.6);
    g.lineTo(Lb * 0.16, -h * 0.6);
    g.quadraticCurveTo(Lb * 0.3, -h * 0.1, Lb * 0.6, -h * 0.08);
    g.quadraticCurveTo(Lb * 0.9, -h * 0.02, Lb * 0.86, h * 0.3);
    g.lineTo(-Lb * 0.36, h * 0.3);
    g.closePath();
  }, 1.4);
  // The lug sole.
  inked(g, '#0b0b0c', () => g.roundRect(-Lb * 0.4, h * 0.22, Lb * 1.3, h * 0.36, 0.5), 0.9);
  if (near) {
    for (let k = 0; k < 5; k++) fillP(g, '#2a2b30', () => g.rect(-Lb * 0.3 + k * Lb * 0.24, h * 0.44, Lb * 0.1, h * 0.14));
    oval(g, 'rgba(220,228,238,.22)', Lb * 0.5, -h * 0.02, Lb * 0.14, h * 0.12, -0.3);
  }
  g.restore();
}
// The Tug Pack: an olive pack between the shoulders, K9 in white on a black patch on its flap, a leather long line coiled and strapped on
// its top, a choke chain draped over its side; the bite tug hangs off its foot (live, handlerLive).
function tugPack(g, P, r) {
  const T = O.torso;
  const B = O.bot;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  const box = () => g.roundRect(-B - 8.4, -T - 1.2, 8, T * 0.74, 1.8);
  inked(g, lin(g, -B, -T, -B - 8, -T * 0.3, HND.oliveL, HND.oliveD), box, 1.4);
  clipTo(g, box, () => {
    fillP(g, 'rgba(0,0,0,.34)', () => g.rect(-B - 9, -T - 2, 3.2, T));
    seg(g, 'rgba(220,226,206,.35)', 0.5, -B - 8, -T - 0.7, -B - 1, -T - 0.7);
    // The flap's edge, stitched.
    seg(g, 'rgba(0,0,0,.5)', 0.6, -B - 8.4, -T + 2.4, -B - 0.4, -T + 2.4);
  });
  // The K9 patch on the flap.
  inked(g, '#141416', () => g.roundRect(-B - 7.6, -T + 3.2, 6.4, 4.4, 0.8), 0.8);
  k9Text(g, -B - 6.7, -T + 5.4, 3, HND.k9, 0.75);
  // The chain draped over its side.
  const links = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    links.push([-B - 8.6 + t * 7.2, -T * 0.34 + Math.sin(t * PI) * 2.2]);
  }
  for (let i = 1; i < links.length; i++) {
    const m = mid(links[i - 1], links[i]);
    const an = angOf(links[i - 1], links[i]);
    for (const [c, w] of [[INK, 1.4], [HND.chain, 0.6]]) strokeP(g, c, w, () => g.ellipse(m[0], m[1], 1.1, i % 2 ? 0.65 : 0.3, an, 0, TAU));
  }
  // The long line, coiled on top, two straps round it.
  for (const [i, dy] of [0, 0.7, 1.4].entries()) {
    const f = () => g.ellipse(-B - 4.4 + i * 0.2, -T - 2.6 - dy * 0.4, 5.4 - i * 0.3, 1.9, -0.05, 0, TAU);
    strokeP(g, INK, 2.1, f);
    strokeP(g, i % 2 ? HND.lead : HND.leadL, 1.1, f);
  }
  for (const x of [-B - 7, -B - 2.2]) inked(g, HND.web, () => g.roundRect(x, -T - 5, 1.3, 4.6, 0.4), 0.6);
  g.restore();
  // The shoulder strap over the chest.
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  corded(g, HND.web, 1.2, () => {
    g.moveTo(-B - 1, -T * 0.34);
    g.lineTo(O.top + 0.6, -T - 0.2);
  });
  g.restore();
}
// Live: the bite tug off the pack's foot, a jute roll on a short strap, swinging as he runs; and the lead's loose end off the belt,
// leather, its snap at the end. Both hang straight when nothing swings them.
function handlerLive(g, P, r) {
  if (on('back') === 'handler') {
    const foot = hipPt(P, r, -O.bot - 4.6, -O.torso * 0.28);
    hung(g, 'tug', foot, 260, (h, p, a, st, u) => {
      const c = chainPts(p, a, 2, 1.8 * u, st.ph, 0.12);
      strokeP(h, INK, 1.9 * u, () => poly(h, c));
      strokeP(h, HND.leather, 1 * u, () => poly(h, c));
      const e = c[c.length - 1];
      h.save();
      h.translate(e[0], e[1]);
      h.rotate(a);
      h.scale(u, u);
      // The roll: across the strap's end, its handles out at both ends.
      for (const sx of [-1, 1]) for (const [col, w] of [[INK, 1.6], [HND.leather, 0.8]]) strokeP(h, col, w, () => h.ellipse(2.4, sx * 4.4, 1.6, 1.2, 0, 0, TAU));
      const roll = () => h.roundRect(0.4, -4.2, 4.2, 8.4, 2);
      inked(h, lin(h, 0, 0, 4.6, 0, HND.juteL, HND.juteD), roll, 1.2);
      clipTo(h, roll, () => {
        for (let y = -5; y < 5; y += 1.2) seg(h, 'rgba(90,66,36,.4)', 0.35, 0.4, y, 4.6, y + 2.4);
        for (const y of [-2.2, 2.2]) fillP(h, HND.leather, () => h.rect(0.4, y - 0.6, 4.2, 1.2));
        for (const [x, y] of [[1.6, -0.6], [3, 0.4], [2, 3.2]]) oval(h, '#3a2614', x, y, 0.35, 0.3);
      });
      h.restore();
    }, 50, 5);
  }
  if (on('top') === 'handler') {
    // The lead's loose end, off the carabiner on the hip.
    const at = hipPt(P, r, -1.8, 2.2);
    hung(g, 'leadSnap', at, 160, (h, p, a, st, u) => {
      const c = chainPts(p, a, 5, 1.9 * u, st.ph, 0.3);
      strokeP(h, INK, 2 * u, () => poly(h, c));
      strokeP(h, HND.lead, 1.1 * u, () => poly(h, c));
      strokeP(h, 'rgba(255,214,170,.35)', 0.4 * u, () => poly(h, c.slice(0, 4)));
      const e = c[c.length - 1];
      h.save();
      h.translate(e[0], e[1]);
      h.rotate(a - PI / 2);
      h.scale(u, u);
      inked(h, lin(h, -1, 0, 1, 0, HND.steelL, HND.steelD), () => h.roundRect(-0.9, 0, 1.8, 3.4, 0.7), 0.6);
      for (const [col, w] of [[INK, 1.4], [HND.steelL, 0.6]]) strokeP(h, col, w, () => h.arc(0, 4.2, 1, 0, PI));
      h.restore();
    }, 60, 6);
  }
}
