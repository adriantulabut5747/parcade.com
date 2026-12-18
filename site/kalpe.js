// Kalpe, reworked (Adrian, Nov 15: keep his look, the new body, buff him): look B "The Wanderer" on the Sniper's body (sniper.js). The big round
// head under a wide black straw hat, his ink eyes in the brim's shadow over a dark cloth mask; during Smoke Step (`skin`) the hat is off and a
// close hood shows with an eye slit. A long torn navy coat open at the front, black under it, his sash in team colour with a gold cord, a long
// blade in a black scabbard across his back (hilt over the back shoulder), a chain wound round the near forearm with its iron weight, cream shin
// wraps. Drawn BUFF times the Sniper's size, thicker limbs, bigger hands (the room's body box is unchanged).
// Dec 10 detail pass (Adrian: "the same" as Emman's, Ken's and Harry's: textures, physics, animation, effects, more on him to look cooler;
// every detail and number mine, unseen): live on springs like theirs, drawn round his baked sprites each frame: the coat's back tail (trails on
// the run, lifts in free fall, slaps down on a landing, its torn hem waving with speed), the sash knot's two tails and the mask's two ties
// (pendulums dragged back by the air), the chain's iron weight off the near wrist (a short heavy pendulum). The hat woven in rings, its brim's
// underside, a cut in the front brim, loose straws at the back, a lacquer finial; the mask folded, knotted at the back; a lacquered shoulder
// guard of three laced plates on the near shoulder; a grey under-collar crossed at the neck; sashiko stitching on the coat; the sash wider,
// folded, its gold cord knotted; a steel-plated bracer on the far forearm; wide trousers to the knee, cream wraps cross-tied, split-toe tabi on
// straw sandals; the long blade moved out behind his head so it shows: a tsuba, a wrapped hilt, the scabbard's mouth; the cut's blade longer
// with a guard, and a slash's arc through it. His casts drop the pistol (it goes in the sash) so the sign and the cut show.
// His men (MASKED) on the same body at the Sniper's size: charcoal, the whole head wrapped with an eye slit, a lacquered plate with a gold edge
// over the lower face, the hood's tail streaming (live since Dec 10, with the sash's tails), a jacket crossed at the chest, the sash and its knot
// in team colour, a short blade at the hip.
// His kit's casts (Area 19): the near hand cutting the log's rope (`cut`), the far hand up on his grapple line, blade out (`line`: the Zipline
// and the Falling Hawk's haul), the hand sign before Substitution and Shadow Step (`seal`). Every pose, colour, size and timing here is mine.
import { O, STATES, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, GOLD, clamp, lerp, smooth, add, stand, inked, limb, hand, tube, headPath, drawFace, angOf, stampSniper, sniperBody, bodyArm } from './sniper.js';
import { downIn } from './emman.js';

export const BUFF = 1.1;
const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
const grad = (g, x0, y0, x1, y1, a, b) => {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  f.addColorStop(0, a);
  f.addColorStop(1, b);
  return f;
};
const line = (g, c, w, x0, y0, x1, y1) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
};
// A stitched line (sashiko): short cream dashes.
const stitch = (g, path, c = 'rgba(232,222,196,.5)', w = 0.5) => {
  g.save();
  g.setLineDash([1.1, 0.9]);
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'butt';
  g.beginPath();
  path();
  g.stroke();
  g.restore();
};
// Set in addKalpeStates: O isn't there yet when this file loads (the import cycle).
let ARM_W, LEG_W, HAND;
const NAVY = { lit: '#4a5476', mid: '#343c5a', dark: '#1b2036', far: '#262c44', under: '#25232c', underDark: '#0c0b0e', tail: '#262d48', tailDark: '#151a2c' };
// His masked men's cloth. Dec 12 (mine): persimmon-tanned (kakishibu), the old night cloth, rust brown instead of charcoal, so they never
// read as the player's black at a glance and stand off the navy sky; the shin wraps a pale hemp.
const CHAR = { lit: '#8a5434', mid: '#6a3e26', dark: '#2e1a10', far: '#4c2c1c', wrap: '#b8a684' };
const SKIN = ['#f2cba4', '#e2b48c', '#a8784e'];
const WRAP = '#cfc6b0';
const STEEL = ['#e2e7ee', '#8e97a4', '#3c434e'];
const LACQ = ['#3a353c', '#0c0a0e'];

// ---------- His men, each his own (Dec 17, Adrian: "all detailed, variated ... each one should have different personalities ... research
// what ninja normally have ... but still uniformed, like they belong to the same group") ----------
// The uniform, on every one: the persimmon-tanned cloth (CHAR), the hood and its tail, the team-colour sash and its knot, hemp shin wraps
// and split-toe tabi, the short blade at the hip, and the clan's crest in gold on the hood's brow (new). Each man: his skin, his lids
// (the temper in his eyes), the slit, what covers his lower face, his headgear, and the kit of his trade, from what shinobi carried:
// a hachigane (steel brow plate), kusari-katabira (mail under the jacket), tekko (plated hand guards), a kaginawa (rope and grapple),
// a kunai on the thigh, hira-shuriken on a bandolier, a fukiya (blowgun) and poison vials, a kusarigama (sickle and chain), metsubushi
// (blinding-powder eggs), a tanto, two short blades on the back, a kitsune mask from the festival. Every man, colour and number mine.
// Dec 17, later (Adrian: "they still look all the same ... all different but same theme"), then again (Adrian: "so bad, some are bald,
// some have makeup and whites ... I want them to be just ninjas, not that intimidating but cool, detailed and realistic", and no
// eyebrows): every man a hooded, masked shinobi in the dark dyes of the trade, no two alike in cloth, hood, face cover, brow and kit.
// What ties them: the cut of the jacket, the team sash, the hemp wraps and tabi, the hip blade, the clan crest on the back shoulder.
// cloth: lit, mid, dark, far, edge (the jacket's crossed edge). face: cloth (the hood's own), cover (a separate face cloth, its own
// dye, tied behind), lacquer or iron (a dark half mask). brow: a steel hachigane on a band. mail: a chain-mail hood. big: drawn that
// much bigger. tail: the hood tail's length (0: none); tails2: a second one.
const CLOTH = {
  indigo: { lit: '#3c4a6c', mid: '#28324c', dark: '#0e1222', far: '#1e2538', edge: '#5c6a8c' },
  soot: { lit: '#46423f', mid: '#302c2a', dark: '#0c0a0a', far: '#221f1d', edge: '#6a625c' },
  slate: { lit: '#465260', mid: '#303944', dark: '#0e1218', far: '#242b34', edge: '#62707e' },
  wine: { lit: '#5e2a24', mid: '#431c18', dark: '#170807', far: '#331512', edge: '#7c4a40' },
  olive: { lit: '#545a38', mid: '#3c4028', dark: '#14160b', far: '#2c301c', edge: '#767a54' },
  tea: { lit: '#66523a', mid: '#4a3b28', dark: '#18120a', far: '#36291b', edge: '#887258' },
  rust: { lit: '#764a30', mid: '#563521', dark: '#24150c', far: '#40271a', edge: '#906448' },
  night: { lit: '#30343f', mid: '#20232c', dark: '#07080c', far: '#161820', edge: '#4c5262' },
};
export const MEN = [
  { name: 'The Shade', cloth: CLOTH.night, face: 'cloth', skin: ['#dcc0a0', '#bea284'], slit: 0.5, tail: 21, tails2: true, kit: ['blowgun', 'vials'] },
  { name: 'The Hound', cloth: CLOTH.indigo, face: 'cover', cover: CLOTH.night, brow: true, skin: ['#e8bc92', '#cc9c72'], tail: 13, kit: ['rope', 'kunai'] },
  { name: 'The Chain', cloth: CLOTH.soot, mail: true, face: 'iron', skin: ['#d2a27a', '#b0825c'], big: 1.05, tail: 0, kit: ['chain', 'sickle', 'mail', 'tekko'] },
  { name: 'The Thorn', cloth: CLOTH.olive, face: 'cover', cover: CLOTH.soot, skin: ['#f2cba4', '#e2b48c'], tail: 11, kit: ['stars', 'tanto'] },
  { name: 'The Blade', cloth: CLOTH.rust, face: 'lacquer', brow: true, skin: ['#e2b48c', '#c69a72'], slit: 0.52, tail: 15, kit: ['twin', 'tekko'] },
  { name: 'The Smoke', cloth: CLOTH.slate, face: 'cloth', skin: ['#e8c4a0', '#cca482'], slit: 0.46, tail: 17, kit: ['eggs', 'stars'] },
  { name: 'The Veteran', cloth: CLOTH.tea, face: 'iron', brow: true, skin: ['#c8966c', '#a87a52'], big: 1.03, tail: 9, kit: ['mail', 'patch', 'tekko', 'tanto'] },
  { name: 'The Reed', cloth: CLOTH.wine, face: 'cover', cover: CLOTH.night, skin: ['#f2cba4', '#e2b48c'], slit: 0.54, tail: 19, kit: ['kunai', 'vials'] },
];
const MN = MEN.length;
// Shuffled once per page load like the soldiers (soldier.js), so who is who is new every visit; a man keeps his look through a scene.
const PERM = Array.from({ length: MN }, (_, k) => k);
for (let k = MN - 1; k > 0; k--) {
  const j = Math.floor(Math.random() * (k + 1));
  [PERM[k], PERM[j]] = [PERM[j], PERM[k]];
}
// v: a film's own number for the man (one per man in the scene), else his id in a fight.
// The number that gives look k on this page load (herosheet.html's `men`).
export const vOfMan = (k) => PERM.indexOf(k);
export const manOf = (o) => PERM[((Math.floor(Math.abs(o?.v ?? o?.id ?? 0)) % MN) + MN) % MN];
let M = MEN[0];
// The cloth of the man being drawn (Kalpe's men only).
let CL = MEN[0].cloth;
const has = (k) => M.kit.includes(k);
// The clan's crest on every hood (Dec 17): Mae's fan over Kalpe's grapple in a ring, as on their banners (art.js `clanCrest`), drawn
// small on a dark disc. (A plain ring with a cross read as a close button.)
function crest(g, x, y, r) {
  ell(g, INK, x, y, r + 0.7, r + 0.7);
  ell(g, '#24160c', x, y, r + 0.2, r + 0.2);
  g.strokeStyle = GOLD;
  g.lineWidth = r * 0.16;
  g.beginPath();
  g.arc(x, y, r * 0.86, 0, TAU);
  g.stroke();
  g.fillStyle = GOLD;
  g.beginPath();
  g.moveTo(x, y + r * 0.18);
  g.arc(x, y + r * 0.18, r * 0.6, Math.PI * 1.13, Math.PI * 1.87);
  g.closePath();
  g.fill();
  line(g, GOLD, r * 0.14, x, y + r * 0.18, x, y + r * 0.62);
  line(g, GOLD, r * 0.12, x - r * 0.22, y + r * 0.5, x + r * 0.22, y + r * 0.62);
}
// A four-pointed throwing star, steel, a hole in the middle.
function star4(g, x, y, r, a = 0.3) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  inked(g, STEEL[1], () => {
    for (let i = 0; i < 8; i++) {
      const rr = i % 2 ? r * 0.36 : r;
      const t = (i * Math.PI) / 4;
      g.lineTo(Math.cos(t) * rr, Math.sin(t) * rr);
    }
    g.closePath();
  }, 0.7);
  line(g, STEEL[0], 0.4, -r * 0.7, -0.2, r * 0.1, -0.2);
  ell(g, STEEL[2], 0, 0, r * 0.2, r * 0.2);
  g.restore();
}

// ---------- His poses ----------
// Swing Log: the near hand cuts the rope, a short blade from high behind down across in front. u 0-1 through TLOG_CUT.
function cutPose(u) {
  const P = stand();
  const k = smooth(clamp((u - 0.1) / 0.6, 0, 1));
  P.feet = [{ x: 8, y: 0, ang: 0, st: true }, { x: -6, y: 0, ang: 0, st: true }];
  P.hy += 1.5;
  P.pist = [lerp(2.7, 0.9, k), 0.95, 0];
  P.arms[1] = [lerp(0.6, -0.5, k), 0.85];
  P.lean = lerp(-0.08, 0.2, k);
  P.hands = ['fist', 'open'];
  P.blade = true;
  P.face = 'angry';
  P.free = true;
  P.over = k < 0.4;
  return P;
}
// On his grapple line: the far hand up on it, the near one holding his blade out ahead, knees drawn up. u unused (one frame).
function linePose() {
  const P = stand();
  P.hy -= 1;
  P.feet = [{ x: 7, y: -6, ang: 0.3, st: false }, { x: -4, y: -3, ang: 0.5, st: false }];
  P.arms[1] = [3.0, 0.98];
  P.pist = [1.35, 0.9, 0];
  P.lean = 0.12;
  P.hands = ['fist', 'fist'];
  P.blade = true;
  P.face = 'focus';
  P.free = true;
  return P;
}
// The sign: both hands brought together before his chest, sinking a little lower. u 0-1 through SUB_SEAL / SINK_DOWN.
function sealPose(u) {
  const P = stand();
  const k = smooth(clamp(u / 0.4, 0, 1));
  P.feet = [{ x: 7, y: 0, ang: 0, st: true }, { x: -6, y: 0, ang: 0, st: true }];
  P.hy += 3 * k;
  P.pist = [lerp(0.3, 1.25, k), lerp(0.84, 0.5, k), 0];
  P.arms[1] = [lerp(0.1, 1.45, k), lerp(0.84, 0.62, k)];
  P.lean = 0.06;
  P.hands = ['fist', 'fist'];
  P.face = k > 0.6 ? 'shut' : 'focus';
  P.free = true;
  P.over = k > 0.5;
  return P;
}
let added = false;
export function addKalpeStates() {
  if (added) return;
  added = true;
  ARM_W = O.limbW + 0.7;
  LEG_W = O.limbW + 1;
  HAND = O.handR * 1.1;
  Object.assign(STATES, {
    kacut: [6, (i) => cutPose(i / 5)],
    kaline: [1, linePose],
    kaseal: [6, (i) => sealPose(i / 5)],
  });
}
// o.kit from the room: { k, u }.
function kalpeState(o) {
  const kit = o.kit;
  if (!kit) return null;
  if (kit.k === 'cut') return ['kacut', Math.min(5, Math.floor(kit.u * 6))];
  if (kit.k === 'line') return ['kaline', 0];
  if (kit.k === 'seal') return ['kaseal', Math.min(5, Math.floor(kit.u * 6))];
  return null;
}

// ---------- Shared pieces ----------
// A band round a limb, from u0 to u1 of the way from j to e. ties: a cord cross-tied down it; studs: steel plates riveted on it.
function band(g, L, u0, u1, w, fill, { ties, studs } = {}) {
  const at = (u) => [lerp(L.j[0], L.e[0], u), lerp(L.j[1], L.e[1], u)];
  const a = at(u0);
  const b = at(u1);
  g.lineCap = 'butt';
  g.strokeStyle = INK;
  g.lineWidth = w + 2;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.strokeStyle = fill;
  g.lineWidth = w + 0.6;
  g.stroke();
  const n = [-(b[1] - a[1]), b[0] - a[0]];
  const nl = Math.hypot(n[0], n[1]) || 1;
  const side = (u, s) => {
    const c = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    return [c[0] + (n[0] / nl) * w * 0.55 * s, c[1] + (n[1] / nl) * w * 0.55 * s];
  };
  // The lit side of the cloth.
  g.strokeStyle = 'rgba(255,255,255,.16)';
  g.lineWidth = w * 0.25;
  g.beginPath();
  g.moveTo(...side(0.04, -0.6));
  g.lineTo(...side(0.96, -0.6));
  g.stroke();
  if (ties) {
    // The cord zigzag down the wrap, crossing at each turn.
    g.strokeStyle = 'rgba(52,36,22,.7)';
    g.lineWidth = 0.6;
    g.beginPath();
    for (let i = 0; i <= 4; i++) g.lineTo(...side(0.08 + i * 0.21, i % 2 ? 1 : -1));
    for (let i = 4; i >= 0; i--) g.lineTo(...side(0.08 + i * 0.21, i % 2 ? -1 : 1));
    g.stroke();
  } else if (studs) {
    // Three steel plates down the bracer, each with a rivet.
    for (const u of [0.2, 0.5, 0.8]) {
      const c = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
      inked(g, STEEL[1], () => g.ellipse(c[0], c[1], 1.5, w * 0.42, Math.atan2(n[1], n[0]), 0, TAU), 0.6);
      ell(g, STEEL[0], c[0] - 0.3, c[1] - 0.3, 0.45, 0.45);
    }
  } else {
    g.strokeStyle = 'rgba(0,0,0,.35)';
    g.lineWidth = 0.6;
    for (const u of [0.35, 0.7]) {
      g.beginPath();
      g.moveTo(...side(u, -1.1));
      g.lineTo(...side(u + 0.03, 1.1));
      g.stroke();
    }
  }
}
// The cut's blade from the hand, along the forearm and past it: a wrapped hilt behind the fist, a gold guard, a long steel edge.
function heldBlade(g, L) {
  const a = angOf(L.j, L.e);
  const e = L.e;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const p = (d, k = 0) => [e[0] + c * d - s * k, e[1] + s * d + c * k];
  line(g, INK, 3, ...p(-5), ...p(-1));
  line(g, '#26222a', 1.6, ...p(-5), ...p(-1));
  const tip = p(22, -1.2);
  bladeTip = tip;
  inked(g, '#d6dae0', () => {
    g.moveTo(...p(2.2, -0.9));
    g.quadraticCurveTo(...p(13, -1.4), ...tip);
    g.quadraticCurveTo(...p(13, 0.4), ...p(2.2, 0.9));
    g.closePath();
  }, 1);
  line(g, 'rgba(255,255,255,.85)', 0.5, ...p(4, -0.5), ...p(19, -1.1));
  // His poster's beat (poster.js): a bright sheen running from the guard to the tip, inside the blade so the outline doesn't ring it.
  if (GLINT >= 0) {
    const d = 4 + GLINT * 15;
    const k = Math.sin(GLINT * Math.PI);
    line(g, `rgba(255,251,232,${(0.55 * k).toFixed(2)})`, 1.7, ...p(d - 4.5, -0.45), ...p(d + 4.5, -0.75));
    line(g, `rgba(255,255,255,${k.toFixed(2)})`, 0.9, ...p(d - 2.2, -0.55), ...p(d + 2.2, -0.7));
  }
  inked(g, GOLD, () => g.ellipse(...p(2), 0.9, 2.4, a, 0, TAU), 0.7);
}
// 0-1 along the blade while his poster's glint runs, -1 off.
let GLINT = -1;
export const bladeGlint = (k) => (GLINT = k);
// The last held blade's tip, in the body's own units (the poster's flash off it).
export let bladeTip = null;
// Split-toe tabi on a straw sandal: the sole, the boot with its split, the sandal's thong over the instep.
function tabi(g, a, ang, near) {
  const [L, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  inked(g, near ? '#bda574' : '#8e7a54', () => g.roundRect(-L * 0.36, h * 0.32, L * 1.1, h * 0.32, h * 0.16), 1.1);
  inked(g, near ? '#2c2c34' : '#17171c', () => {
    g.moveTo(-L * 0.3, h * 0.42);
    g.lineTo(L * 0.52, h * 0.42);
    g.quadraticCurveTo(L * 0.72, h * 0.42, L * 0.72, h * 0.02);
    g.quadraticCurveTo(L * 0.71, -h * 0.4, L * 0.48, -h * 0.38);
    g.lineTo(L * 0.4, -h * 0.02);
    g.lineTo(L * 0.32, -h * 0.44);
    g.lineTo(-L * 0.1, -h * 0.5);
    g.quadraticCurveTo(-L * 0.32, -h * 0.5, -L * 0.32, h * 0.05);
    g.closePath();
  }, 1.3);
  // The sandal's thong: from the toe split, back over the instep to the heel.
  g.strokeStyle = 'rgba(190,176,140,.75)';
  g.lineWidth = 0.5;
  g.beginPath();
  g.moveTo(L * 0.4, h * 0.36);
  g.lineTo(L * 0.4, 0);
  g.quadraticCurveTo(L * 0.1, -h * 0.2, -L * 0.2, h * 0.3);
  g.stroke();
  if (near) ell(g, 'rgba(255,255,255,.1)', L * 0.55, -h * 0.12, L * 0.12, h * 0.12);
  if (WARM) {
    g.fillStyle = WARMC + '.5)';
    g.fillRect(-L * 0.3, h * 0.56, L * 0.96, h * 0.08);
  }
  g.restore();
}
// Legs: wide trousers to the knee over black limbs, cross-tied wraps down the shin, tabi on sandals.
function legs(g, P, r, cloth, far, wrap) {
  for (const i of [1, 0]) {
    const L = r.legs[i];
    const near = i === 0;
    limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
    tube(g, r.hips[i], L.j, O.thigh + 0.6, near ? cloth : far, 3.2);
    band(g, L, 0.08, 0.86, LEG_W - 0.4, near ? wrap : '#8d8676', { ties: true });
    tabi(g, L.e, P.feet[i].ang || 0, near);
  }
}
// A sash in the team's colour at the waist: two folds, a gold cord round it knotted at the front.
function sash(g) {
  inked(g, SCARF, () => g.roundRect(-O.bot - 1, -5, O.bot * 2 + 2, 5, 1.5), 1.3);
  g.strokeStyle = SCARF_DARK;
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(-O.bot, -3.4);
  g.quadraticCurveTo(0, -2.9, O.bot, -3.5);
  g.moveTo(-O.bot, -1.4);
  g.quadraticCurveTo(0, -1, O.bot, -1.6);
  g.stroke();
  line(g, 'rgba(255,255,255,.22)', 0.6, -O.bot + 0.4, -4.3, O.bot - 0.4, -4.4);
  line(g, GOLD, 0.8, -O.bot, -2.3, O.bot, -2.5);
  inked(g, GOLD, () => g.ellipse(3, -2.4, 1.2, 1, 0, 0, TAU), 0.6);
  line(g, GOLD, 0.6, 3.2, -1.6, 2.4, 1.6);
  line(g, GOLD, 0.6, 3.6, -1.6, 4.4, 1.2);
}
// A cloth tail from 0,0 along d (unit), len long, w wide at the root, bent sideways by bend, its end torn in two.
function clothTail(g, d, len, w, fill, bend = 0.8) {
  const q = [-d[1], d[0]];
  const at = (u, s) => [d[0] * len * u + q[0] * (s + bend * Math.sin(u * Math.PI)), d[1] * len * u + q[1] * (s + bend * Math.sin(u * Math.PI))];
  inked(g, fill, () => {
    g.moveTo(...at(0, -w / 2));
    g.quadraticCurveTo(...at(0.5, -w * 0.42), ...at(1, -w * 0.36));
    g.lineTo(...at(0.9, 0));
    g.lineTo(...at(1.02, w * 0.3));
    g.quadraticCurveTo(...at(0.5, w * 0.42), ...at(0, w / 2));
    g.closePath();
  }, 1);
  g.strokeStyle = 'rgba(0,0,0,.3)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(...at(0.15, 0.1));
  g.quadraticCurveTo(...at(0.5, 0.2), ...at(0.82, 0));
  g.stroke();
}

// ---------- Kalpe ----------
// The long blade on his back, out behind his head so it shows: the hilt up and back past the head (wrapped, a pommel cap), a gold-rimmed
// tsuba, the scabbard's lacquered mouth and its top running down behind the shoulder. empty: the blade is out in his hand (a film).
function backBlade(g, r, P, empty) {
  const at = add(r.sh, r.R(-7.5, -2));
  g.save();
  g.translate(at[0], at[1]);
  // Local +y runs down the scabbard, -y up the hilt.
  g.rotate(P.lean - 0.72);
  inked(g, grad(g, -2.4, 0, 2.4, 0, '#4a4452', '#0a090c'), () => g.roundRect(-2.2, 0.5, 4.4, 26, 2), 1.4);
  line(g, 'rgba(255,255,255,.2)', 0.7, -1.1, 3, -1.1, 24);
  // The cord bound round the scabbard below its mouth.
  for (const y of [4.2, 5.6]) line(g, '#8a2a24', 1, -2.3, y, 2.3, y + 0.5);
  inked(g, GOLD, () => g.roundRect(-2.6, 0, 5.2, 2, 0.8), 0.7);
  if (empty) {
    g.restore();
    return;
  }
  inked(g, grad(g, 0, -1.6, 0, 0.6, '#5a5048', '#16120e'), () => g.ellipse(0, -0.6, 4.8, 1.5, 0, 0, TAU), 1);
  line(g, GOLD, 0.6, -4.4, -0.4, 4.4, -0.4);
  inked(g, '#17141a', () => g.roundRect(-1.9, -14.5, 3.8, 13.2, 1.3), 1.2);
  // The wrap: dull diamonds down the grip (bright crosses read as letters).
  for (const y of [-12.2, -9, -5.8]) {
    g.fillStyle = '#6e665a';
    g.beginPath();
    g.moveTo(0, y - 1.3);
    g.lineTo(1.1, y);
    g.lineTo(0, y + 1.3);
    g.lineTo(-1.1, y);
    g.closePath();
    g.fill();
  }
  inked(g, grad(g, -2, 0, 2, 0, STEEL[0], STEEL[2]), () => g.roundRect(-2.2, -16.4, 4.4, 2.4, 1), 0.9);
  g.restore();
}
// The coat from the shoulders down the back to the hips (the tail below is live, coatTail): its back seam stitched, a fold.
function coatUpper(g, P, r) {
  const B = add(r.sh, r.R(-O.top - 1.6, -0.6));
  const A = add(r.sh, r.R(O.top * 0.5, -0.4));
  const H = add(r.hip, r.R(-O.bot - 2.4, 2));
  const F = add(r.hip, r.R(2, 2.4));
  inked(g, grad(g, B[0], B[1], H[0], H[1], NAVY.mid, NAVY.dark), () => {
    g.moveTo(A[0], A[1]);
    g.quadraticCurveTo((A[0] + B[0]) / 2, B[1] - 2.6, B[0], B[1]);
    g.quadraticCurveTo(B[0] - 1.8, lerp(B[1], H[1], 0.55), H[0], H[1]);
    g.lineTo(F[0], F[1]);
    g.closePath();
  }, 1.6);
  const m = add(r.sh, r.R(-O.top + 0.4, 2));
  stitch(g, () => {
    g.moveTo(m[0], m[1]);
    g.quadraticCurveTo(m[0] - 1.6, lerp(m[1], H[1], 0.5), H[0] + 2.2, H[1] - 1);
  });
}
// The coat's back tail from the back of his hips, pivot at 0,0 (+y down, -x back): past the knees, the hem torn unevenly with loose threads.
// wave: the hem's flutter (0 still); t in ms.
const HEM = [[0.12, -1.4], [0.24, 0.5], [0.33, -0.6], [0.47, 0.8], [0.58, -1.7], [0.7, 0.3], [0.86, -0.9]];
const TAIL_LEN = 15;
function coatTail(g, wave, t) {
  const L = TAIL_LEN;
  const back = [-4.2 - wave * 0.6, L];
  const front = [6, L - 2];
  const hem = HEM.map(([u, dy], i) => [lerp(back[0], front[0], u), lerp(back[1], front[1], u) + dy + Math.sin(t * 0.019 + i * 1.9) * wave]);
  g.beginPath();
  g.moveTo(-1.2, -4);
  g.quadraticCurveTo(-3.4 - wave * 0.4, L * 0.5, back[0], back[1]);
  for (const p of hem) g.lineTo(p[0], p[1]);
  g.lineTo(front[0], front[1]);
  g.lineTo(6.5, -4);
  g.closePath();
  g.fillStyle = NAVY.tail;
  g.fill();
  // The inside of the back pleat, darker, and two folds.
  g.fillStyle = NAVY.tailDark;
  g.beginPath();
  g.moveTo(1.5, -2);
  g.quadraticCurveTo(0, L * 0.5, -0.6, hem[3][1] - 0.4);
  g.lineTo(2.4, hem[4][1] - 0.4);
  g.quadraticCurveTo(2.4, L * 0.5, 3, -2);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.5;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(6.5, -4);
  g.lineTo(-1.2, -4);
  g.quadraticCurveTo(-3.4 - wave * 0.4, L * 0.5, back[0], back[1]);
  for (const p of hem) g.lineTo(p[0], p[1]);
  g.lineTo(front[0], front[1]);
  g.stroke();
  // Sashiko along the hem, a hand's width up.
  stitch(g, () => {
    g.moveTo(back[0] + 1.4, back[1] - 3.4);
    g.lineTo(front[0] - 0.6, front[1] - 3.6);
  });
  if (WARM) ell(g, WARMC + '.2)', 0, L - 1, 6, 1.6);
}
function kalpeTorso(g, P, r, t, look) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.beginPath();
  // Black under the coat, a little longer than the shared torso: down over the hips.
  g.moveTo(-O.bot - 0.6, 4);
  g.quadraticCurveTo(-O.bot - 0.6, -T * 0.5, -O.top, -T);
  g.quadraticCurveTo(0, -T - 1.6, O.top, -T);
  g.quadraticCurveTo(O.bot + 0.6, -T * 0.5, O.bot + 0.6, 4);
  g.quadraticCurveTo(0, 5.4, -O.bot - 0.6, 4);
  g.closePath();
  g.fillStyle = grad(g, 0, -T - 1, 0, 4, NAVY.under, NAVY.underDark);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The grey under-collar crossed at the neck, left over right.
  g.lineCap = 'round';
  for (const [x0, w] of [[O.top - 0.6, 2.2], [-O.top + 1, 1.8]]) {
    g.strokeStyle = INK;
    g.lineWidth = w + 1.2;
    g.beginPath();
    g.moveTo(x0, -T + 0.2);
    g.lineTo(1, -T * 0.42);
    g.stroke();
    g.strokeStyle = '#a9a49a';
    g.lineWidth = w;
    g.stroke();
  }
  if (WARM) ell(g, WARMC + '.22)', 0, 3, 8, 2.4);
  sash(g);
  // The coat's open front: its two edges falling from the shoulders past the hips, stitched down the edge.
  const sw = clamp(Math.abs(P.vx || 0) * 0.02, 0, 3);
  for (const [x0, x1, x2] of [[-O.top - 0.4, -O.top + 3, -O.bot - 2 - sw], [O.top + 0.6, O.top - 2.4, O.bot + 2.4 - sw * 0.5]]) {
    const s = x0 < 0 ? 1 : -1;
    inked(g, grad(g, 0, -T, 0, 10, NAVY.lit, NAVY.dark), () => {
      g.moveTo(x0, -T - 0.6);
      g.lineTo(x1, -T);
      g.quadraticCurveTo(x1 - s, -T * 0.4, x1 + (x0 < 0 ? 0.4 : 1.2), 9);
      g.lineTo(x2, 8);
      g.quadraticCurveTo(x0 - s * 1.6, -T * 0.4, x0, -T - 0.6);
      g.closePath();
    }, 1.4);
    stitch(g, () => {
      g.moveTo(x1 + s * 0.9, -T + 1);
      g.quadraticCurveTo(x1 - s * 0.1, -T * 0.4, x1 + (x0 < 0 ? 0.4 : 1.2) + s * 0.9, 7.6);
    });
  }
  line(g, 'rgba(255,255,255,.14)', 1.2, -O.top + 1.6, -T + 1.5, -O.top + 1.8, 6);
  // The pistol in his sash when it isn't in his hand.
  if (look.holster) {
    g.save();
    g.translate(1.5, -2);
    g.rotate(0.25);
    inked(g, '#1c1a1e', () => g.roundRect(-1.4, -1, 3, 5.6, 1), 0.9);
    g.restore();
  }
  // A high collar, stitched.
  inked(g, NAVY.mid, () => g.roundRect(-O.top - 1.2, -T - 2.2, O.top * 2 + 2.6, 3.6, 1.6), 1.3);
  stitch(g, () => {
    g.moveTo(-O.top - 0.2, -T - 0.4);
    g.lineTo(O.top + 0.4, -T - 0.4);
  });
  g.restore();
}
const SASH_AT = (r) => add(r.hip, r.R(-O.bot - 2.8, -2.4));
const TAIL_AT = (r) => add(r.hip, r.R(-O.bot - 1.4, -1));
// Films: the live parts drawn still in the bake (in a fight kalpeUnder/kalpeOver draw them on springs).
let STAMP = false;
function kalpeBack(g, P, r, t, look) {
  if (!STAMP) {
    const p = TAIL_AT(r);
    g.save();
    g.translate(p[0], p[1]);
    g.rotate(P.lean + 0.08);
    coatTail(g, 0, 0);
    g.restore();
    sashTails(g, SASH_AT(r), [-0.5, 0.87], [-0.3, 0.95]);
  }
  coatUpper(g, P, r);
  backBlade(g, r, P, look?.drawn || P.drawn);
  const hs = P.hands || [];
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  tube(g, r.fS, r.farArm.j, 5.4, NAVY.far, 2.6);
  band(g, r.farArm, 0.42, 0.88, ARM_W - 0.4, '#2c2a30', { studs: true });
  hand(g, r.farArm.e, HAND * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  legs(g, P, r, NAVY.mid, NAVY.far, WRAP);
  kalpeTorso(g, P, r, t, look);
}
// The sash knot's two tails at p, hanging along d0 and d1.
function sashTails(g, p, d0, d1) {
  g.save();
  g.translate(p[0], p[1]);
  clothTail(g, d1, 10, 3.4, SCARF_DARK, -0.6);
  clothTail(g, d0, 13, 4, SCARF, 0.8);
  inked(g, SCARF, () => g.ellipse(0, 0, 2, 1.6, 0, 0, TAU), 1);
  g.restore();
}
// The near shoulder's guard: three lacquered plates laced together, the last edged in gold. Hip frame turned with the lean.
function shoulderGuard(g, r, P) {
  g.save();
  g.translate(r.nS[0], r.nS[1]);
  g.rotate(P.lean);
  for (let i = 2; i >= 0; i--) {
    const y = -1.6 + i * 2.7;
    const w = 4.6 + i * 0.4;
    inked(g, grad(g, 0, y, 0, y + 3.4, LACQ[0], LACQ[1]), () => {
      g.moveTo(-w, y);
      g.quadraticCurveTo(0, y - 1.4, w, y + 0.2);
      g.lineTo(w - 0.2, y + 3);
      g.quadraticCurveTo(0, y + 1.8, -w + 0.3, y + 2.8);
      g.closePath();
    }, 1);
    if (i === 2) {
      g.strokeStyle = GOLD;
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(-w + 0.6, y + 2.4);
      g.quadraticCurveTo(0, y + 1.4, w - 0.6, y + 2.6);
      g.stroke();
    }
    g.strokeStyle = 'rgba(255,255,255,.2)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(-w + 1, y + 0.2);
    g.quadraticCurveTo(0, y - 0.9, w - 1, y + 0.4);
    g.stroke();
  }
  // The lacing: a dark red cord knot on each plate.
  for (let i = 0; i < 3; i++) ell(g, '#7a2622', 0.4, -0.4 + i * 2.7, 0.7, 0.55);
  g.restore();
}
// The near arm: a navy sleeve under the shoulder guard, the chain wound round the forearm; the weight hangs off the wrist (live in a fight);
// his blade when a cast holds it.
function kalpeFront(g, r, shape, P) {
  const L = r.nearArm;
  limb(g, ARM_W, [r.nS, L.j, L.e], true);
  tube(g, r.nS, L.j, 5.4, NAVY.mid, 2.6);
  const at = (u) => [lerp(L.j[0], L.e[0], u), lerp(L.j[1], L.e[1], u)];
  const a = angOf(L.j, L.e);
  // The chain: links turned across and along the arm in turn, steel lit on top.
  for (let i = 0; i < 4; i++) {
    const c = at(0.22 + i * 0.15);
    if (i % 2) inked(g, STEEL[2], () => g.ellipse(c[0], c[1], 1.6, 0.8, a, 0, TAU), 0.6);
    else inked(g, STEEL[1], () => g.ellipse(c[0], c[1], 1, ARM_W * 0.58, a, 0, TAU), 0.7);
  }
  if (!P?.blade && !STAMP) chainWeight(g, at(0.42), [0.1, 1]);
  shoulderGuard(g, r, P || { lean: 0 });
  hand(g, L.e, HAND, P?.blade ? 'fist' : shape, a, true);
  if (P?.blade) heldBlade(g, L);
}
// The chain's weight at p on two links, hanging along d: a six-sided iron bob, one face lit.
function chainWeight(g, p, d) {
  g.save();
  g.translate(p[0], p[1]);
  for (const k of [1.4, 3, 4.6]) {
    g.strokeStyle = INK;
    g.lineWidth = 1.3;
    g.beginPath();
    g.ellipse(d[0] * k, d[1] * k, 1, 0.6, Math.atan2(d[1], d[0]) + (k > 2 ? 1.2 : 0), 0, TAU);
    g.stroke();
    g.strokeStyle = STEEL[1];
    g.lineWidth = 0.5;
    g.stroke();
  }
  g.translate(d[0] * 7.2, d[1] * 7.2);
  g.rotate(Math.atan2(-d[0], d[1]));
  const hex = () => {
    for (let i = 0; i < 6; i++) g.lineTo(Math.cos((i * TAU) / 6) * 2.1, Math.sin((i * TAU) / 6) * 2.6);
    g.closePath();
  };
  inked(g, '#4a505a', hex, 1);
  g.fillStyle = STEEL[1];
  g.globalAlpha = 0.45;
  g.beginPath();
  g.moveTo(0, -2.4);
  g.lineTo(1.9, -1.2);
  g.lineTo(0.4, 0);
  g.closePath();
  g.fill();
  g.globalAlpha = 1;
  g.restore();
}
// Stiff cloth: a hang d bent out toward the back (-x) by k.
const back = (d, k) => {
  const x = d[0] - k;
  const l = Math.hypot(x, d[1]) || 1;
  return [x / l, d[1] / l];
};
// The mask's knot at the back of the head and, in films, its two ties hanging still (in a fight kalpeUnder swings them).
const KNOT = () => [-O.headRx * 1.02, O.headRy * 0.5];
function maskTies(g, d0, d1) {
  const [x, y] = KNOT();
  g.save();
  g.translate(x, y);
  clothTail(g, back(d1, 0.7), 9, 2.6, NAVY.underDark, -0.5);
  clothTail(g, back(d0, 0.9), 12, 3, NAVY.under, 0.7);
  g.restore();
}
// The head: pale, the cloth mask over everything under the eyes, the hat's shadow cut down over their tops, then the wide hat.
function kalpeHead(g, face, blink, look, skin) {
  const rx = O.headRx;
  const ry = O.headRy;
  if (!STAMP) maskTies(g, [-0.42, 0.9], [-0.2, 0.98]);
  if (skin) return hoodHead(g, face, blink, look, NAVY, 1);
  g.beginPath();
  headPath(g, rx, ry);
  const sk = g.createRadialGradient(rx * 0.28, -ry * 0.1, 0, rx * 0.1, 0, rx * 1.35);
  sk.addColorStop(0, SKIN[0]);
  sk.addColorStop(0.55, SKIN[1]);
  sk.addColorStop(1, SKIN[2]);
  g.fillStyle = sk;
  g.fill();
  g.save();
  g.clip();
  // Black hair at the back, under the hat.
  ell(g, '#141216', -rx * 0.95, -ry * 0.1, rx * 0.5, ry * 0.95);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  drawFace(g, face, blink, look);
  // The mask: dark cloth from the nose down, over the bridge of the nose, wrapped round to a knot at the back; its folds.
  g.save();
  g.beginPath();
  headPath(g, rx + 0.6, ry + 0.6);
  g.clip();
  inked(g, grad(g, 0, ry * 0.5, 0, ry * 1.2, NAVY.under, NAVY.underDark), () => {
    g.moveTo(-rx * 1.2, ry * 0.5);
    g.quadraticCurveTo(rx * 0.3, ry * 0.7, rx * 0.72, ry * 0.5);
    g.quadraticCurveTo(rx * 0.86, ry * 0.42, rx * 1.2, ry * 0.58);
    g.lineTo(rx * 1.2, ry * 1.3);
    g.lineTo(-rx * 1.2, ry * 1.3);
    g.closePath();
  }, 1.3);
  line(g, 'rgba(255,255,255,.16)', 0.8, -rx * 0.3, ry * 0.7, rx * 0.66, ry * 0.58);
  g.strokeStyle = 'rgba(0,0,0,.45)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(rx * 0.05, ry * 0.82);
  g.quadraticCurveTo(rx * 0.4, ry * 0.9, rx * 0.7, ry * 0.82);
  g.moveTo(-rx * 0.4, ry * 0.86);
  g.quadraticCurveTo(-rx * 0.05, ry * 1.02, rx * 0.34, ry * 1.04);
  g.stroke();
  // The brim's shadow over the tops of his eyes, low in the middle.
  g.fillStyle = 'rgba(10,8,12,.62)';
  g.beginPath();
  g.moveTo(-rx * 1.2, -ry * 0.2);
  g.lineTo(rx * 1.2, -ry * 0.2);
  g.lineTo(rx * 1.2, ry * 0.14);
  g.quadraticCurveTo(rx * 0.2, ry * 0.36, -rx * 1.2, ry * 0.16);
  g.closePath();
  g.fill();
  if (WARM) ell(g, WARMC + '.3)', 0, ry * 1.05, rx * 0.8, ry * 0.24);
  g.restore();
  // The knot.
  const [kx, ky] = KNOT();
  inked(g, NAVY.under, () => g.ellipse(kx + 0.6, ky - 0.4, 2, 1.7, 0.3, 0, TAU), 1);
  hat(g, rx, ry);
}
// The hat: a wide shallow cone of blackened straw, tipped a little toward the way he looks. Woven in rings, the brim's underside showing,
// a cut in the front brim, loose straws at the back, a lacquered finial with a gold ring.
function hat(g, rx, ry) {
  g.save();
  g.translate(rx * 0.1, -ry * 0.2);
  const apex = [0, -ry * 1.45];
  const L = [-rx * 1.8, ry * 0.12];
  const R = [rx * 1.84, ry * 0.12];
  const C = [0, -ry * 0.16];
  // The underside: a dark band under the front of the brim.
  inked(g, '#0d0a08', () => {
    g.moveTo(L[0] + 1, L[1]);
    g.quadraticCurveTo(0, ry * 0.08, R[0], R[1]);
    g.quadraticCurveTo(0, ry * 0.5, L[0] + 1, L[1]);
    g.closePath();
  }, 1.4);
  const cone = () => {
    g.moveTo(L[0], L[1]);
    g.quadraticCurveTo(-rx * 0.8, -ry * 0.6, apex[0], apex[1]);
    g.quadraticCurveTo(rx * 0.9, -ry * 0.6, R[0], R[1]);
    // The cut: a nick in the front brim.
    g.lineTo(rx * 1.36, ry * 0.02);
    g.lineTo(rx * 1.24, -ry * 0.22);
    g.lineTo(rx * 1.14, -ry * 0.06);
    g.quadraticCurveTo(0, C[1] - ry * 0.05, L[0], L[1]);
    g.closePath();
  };
  inked(g, grad(g, -rx, -ry * 1.4, rx * 0.6, 0, '#655640', '#1a140e'), cone, 1.8);
  g.save();
  g.beginPath();
  cone();
  g.clip();
  // The weave: rings round the cone, each a dark groove with a lit straw edge above it.
  for (const k of [0.3, 0.5, 0.7, 0.88]) {
    const a = [lerp(apex[0], L[0], k), lerp(apex[1], L[1], k)];
    const b = [lerp(apex[0], R[0], k), lerp(apex[1], R[1], k)];
    const c = [lerp(apex[0], C[0], k), lerp(apex[1], C[1], k) - 0.2];
    for (const [col, dy, w] of [['rgba(0,0,0,.42)', 0, 0.7], ['rgba(236,208,150,.22)', -0.7, 0.5]]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(a[0], a[1] + dy);
      g.quadraticCurveTo(c[0], c[1] + dy, b[0], b[1] + dy);
      g.stroke();
    }
  }
  // The ribs from the top down to the brim.
  g.strokeStyle = 'rgba(220,190,140,.12)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let i = 1; i < 9; i++) {
    const x = L[0] + i * ((R[0] - L[0]) / 9);
    g.moveTo(0, -ry * 1.36);
    g.lineTo(x, -ry * 0.04 + Math.abs(x) * 0.012);
  }
  g.stroke();
  // The sun side lit, the far slope in shade.
  line(g, 'rgba(255,240,200,.2)', 1.6, -rx * 1.2, -ry * 0.18, -rx * 0.18, -ry * 1.12);
  g.restore();
  // Loose straws off the back of the brim.
  g.strokeStyle = '#8c7754';
  g.lineWidth = 0.55;
  g.beginPath();
  for (const [x, y, dx, dy] of [[-rx * 1.7, ry * 0.08, -2.2, 0.8], [-rx * 1.52, ry * 0.02, -1.6, 1.6], [-rx * 1.3, -ry * 0.04, -0.8, 1.9]]) {
    g.moveTo(x, y);
    g.lineTo(x + dx, y + dy);
  }
  g.stroke();
  // The finial: lacquer, a gold ring at its foot.
  inked(g, grad(g, -1.8, 0, 1.8, 0, LACQ[0], LACQ[1]), () => g.roundRect(-1.7, -ry * 1.66, 3.4, 3.2, 1.2), 1);
  line(g, GOLD, 0.8, -1.9, -ry * 1.45, 1.9, -ry * 1.45);
  g.restore();
}
// A close hood over the whole head, an eye slit of skin across it. Kalpe's when his hat is off (a steel brow plate), and every masked man's
// (with the face plate).
function hoodHead(g, face, blink, look, C, kalpe) {
  const rx = O.headRx;
  const ry = O.headRy;
  g.beginPath();
  headPath(g, rx + 0.4, ry + 0.4);
  g.fillStyle = grad(g, -rx, -ry, rx, ry, C.lit, C.dark);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.7;
  g.stroke();
  g.save();
  g.beginPath();
  headPath(g, rx, ry);
  g.clip();
  ell(g, 'rgba(0,0,0,.28)', -rx * 1.0, ry * 0.15, rx * 0.5, ry * 1.1);
  if (WARM) ell(g, WARMC + '.28)', 0, ry * 1.05, rx * 0.8, ry * 0.24);
  g.restore();
  // A hood of chain mail: rows of rings over the whole head.
  if (!kalpe && M.mail) {
    g.save();
    g.beginPath();
    headPath(g, rx, ry);
    g.clip();
    g.strokeStyle = 'rgba(20,22,28,.55)';
    g.lineWidth = 0.45;
    for (let y = -ry * 1.1; y < ry * 1.2; y += 1.5) {
      g.beginPath();
      for (let x = -rx * 1.1 + ((y / 1.5) % 2 ? 0.75 : 0); x < rx * 1.1; x += 1.5) g.arc(x, y, 0.7, Math.PI * 0.1, Math.PI * 0.9);
      g.stroke();
    }
    g.restore();
  }
  // The slit (a man's own height of it: the watchful ones narrower).
  const sh = kalpe ? 0.6 : M.slit ?? 0.6;
  const sy0 = ry * (0.42 - sh / 2);
  const slit = () => g.roundRect(-rx * 0.5, sy0, rx * 1.48, ry * sh, ry * sh * 0.46);
  const skin = kalpe ? [SKIN[1], SKIN[0]] : [M.skin[1], M.skin[0]];
  g.save();
  g.beginPath();
  slit();
  g.fillStyle = grad(g, 0, sy0, 0, sy0 + ry * sh, ...skin);
  g.fill();
  g.clip();
  drawFace(g, face, blink, look, kalpe);
  g.fillStyle = 'rgba(10,8,12,.35)';
  g.fillRect(-rx, ry * 0.08, rx * 2, ry * 0.12);
  g.restore();
  inked(g, 'rgba(0,0,0,0)', slit, 1.2);
  // His men: the wrap's edge round the face opening, a fold over the slit, its seam back over the crown.
  if (!kalpe) {
    line(g, 'rgba(0,0,0,.4)', 1.1, -rx * 0.56, sy0 - 1.6, rx * 1.02, sy0 - 2.2);
    line(g, 'rgba(255,255,255,.1)', 0.7, -rx * 0.56, sy0 - 2.6, rx * 1.0, sy0 - 3.2);
    line(g, 'rgba(0,0,0,.3)', 0.7, -rx * 0.2, -ry * 1.08, -rx * 0.62, sy0 - 2);
  }
  // The wrap's folds over the crown.
  g.strokeStyle = 'rgba(255,255,255,.14)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(-rx * 0.7, -ry * 0.6);
  g.quadraticCurveTo(-rx * 0.1, -ry * 1.0, rx * 0.6, -ry * 0.75);
  g.moveTo(-rx * 0.85, -ry * 0.1);
  g.quadraticCurveTo(-rx * 0.2, -ry * 0.45, rx * 0.8, -ry * 0.25);
  g.stroke();
  if (kalpe) {
    // The brow plate: steel on a cloth band round the hood, two rivets, a cut line across it.
    inked(g, NAVY.under, () => g.roundRect(-rx * 1.02, -ry * 0.3, rx * 2.04, ry * 0.32, ry * 0.12), 1);
    inked(g, grad(g, 0, -ry * 0.36, 0, ry * 0.06, STEEL[0], STEEL[2]), () => g.roundRect(-rx * 0.1, -ry * 0.38, rx * 1.02, ry * 0.42, ry * 0.12), 1);
    for (const x of [0.02, 0.8]) ell(g, STEEL[2], rx * x, -ry * 0.17, 0.6, 0.6);
    line(g, 'rgba(20,24,30,.8)', 0.6, rx * 0.3, -ry * 0.32, rx * 0.5, -ry * 0.02);
    return;
  }
  menHead(g, rx, ry, sy0, sh);
}
// The rest of a man's head: the scar's mended cut on the cloth, what covers his face, and his hat or helmet.
function menHead(g, rx, ry, sy0, sh) {
  const lower = ry * Math.max(0.74, 0.42 + sh / 2 + 0.02);
  const plate = () => {
    g.moveTo(-rx * 0.4, lower + ry * 0.02);
    g.lineTo(rx * 1.0, lower);
    g.quadraticCurveTo(rx * 0.9, ry * 1.12, rx * 0.25, ry * 1.18);
    g.quadraticCurveTo(-rx * 0.3, ry * 1.12, -rx * 0.4, lower + ry * 0.02);
    g.closePath();
  };
  const F = M.face;
  if (F === 'lacquer') {
    inked(g, grad(g, 0, ry * 0.72, 0, ry * 1.2, '#2a2622', '#0c0b0a'), plate, 1.2);
    line(g, 'rgba(255,211,92,.5)', 0.5, -rx * 0.34, lower + ry * 0.06, rx * 0.94, lower + ry * 0.04);
    for (const x of [0.12, 0.34, 0.56]) line(g, 'rgba(255,255,255,.14)', 0.5, rx * x, ry * 0.92, rx * x + 0.4, ry * 1.06);
  } else if (F === 'iron') {
    // A dark iron half mask: a nose guard, two rivets, rust in its seams.
    inked(g, grad(g, 0, ry * 0.72, 0, ry * 1.2, '#565c66', '#1c1f24'), plate, 1.2);
    inked(g, grad(g, rx * 0.7, lower, rx * 1.1, lower, '#6c727c', '#2c3036'), () => {
      g.moveTo(rx * 0.66, lower - 0.4);
      g.lineTo(rx * 1.12, lower + ry * 0.12);
      g.lineTo(rx * 0.78, lower + ry * 0.2);
      g.closePath();
    }, 0.9);
    for (const x of [-0.18, 0.5]) ell(g, '#8a9098', rx * x, ry * 0.92, 0.55, 0.55);
    ell(g, 'rgba(112,58,28,.3)', rx * 0.1, ry * 1.06, 2.2, 1);
    line(g, 'rgba(255,255,255,.12)', 0.6, rx * 0.2, lower + ry * 0.1, rx * 0.9, lower + ry * 0.06);
  } else if (F === 'cover') {
    // A separate face cloth in its own dye over the nose, tied behind: its top edge folded, a crease down from the nose, the knot.
    const K = M.cover;
    inked(g, grad(g, 0, lower, 0, ry * 1.2, K.lit, K.dark), () => {
      g.moveTo(-rx * 1.0, lower + ry * 0.06);
      g.lineTo(rx * 1.04, lower - ry * 0.02);
      g.quadraticCurveTo(rx * 0.96, ry * 1.14, rx * 0.25, ry * 1.2);
      g.quadraticCurveTo(-rx * 0.62, ry * 1.12, -rx * 1.0, lower + ry * 0.06);
      g.closePath();
    }, 1.1);
    line(g, K.edge, 0.7, -rx * 0.9, lower + ry * 0.1, rx * 0.98, lower + ry * 0.03);
    line(g, 'rgba(0,0,0,.35)', 0.7, rx * 0.78, lower + ry * 0.12, rx * 0.6, ry * 1.12);
    line(g, 'rgba(0,0,0,.3)', 0.6, rx * 0.2, lower + ry * 0.16, rx * 0.06, ry * 1.12);
    inked(g, K.mid, () => g.ellipse(-rx * 0.96, lower + ry * 0.12, 1.6, 1.3, 0, 0, TAU), 0.8);
  } else {
    // Cloth: the hood's own cloth over his nose, a fold under the slit and a stitched hem.
    line(g, 'rgba(0,0,0,.4)', 0.9, -rx * 0.34, lower + ry * 0.05, rx * 0.96, lower + ry * 0.02);
    line(g, 'rgba(255,255,255,.12)', 0.7, -rx * 0.3, lower + ry * 0.12, rx * 0.9, lower + ry * 0.1);
  }
  // A hachigane: a dark steel plate on a cloth band round the hood, two rivets, a nick in it.
  if (M.brow) {
    inked(g, CL.far, () => g.roundRect(-rx * 1.02, -ry * 0.3, rx * 2.04, ry * 0.3, ry * 0.12), 0.9);
    inked(g, grad(g, 0, -ry * 0.36, 0, ry * 0.04, '#8a9098', '#30343a'), () => g.roundRect(-rx * 0.06, -ry * 0.36, rx * 0.98, ry * 0.38, ry * 0.12), 1);
    for (const x of [0.04, 0.78]) ell(g, '#22262c', rx * x, -ry * 0.17, 0.55, 0.55);
    line(g, 'rgba(14,16,20,.7)', 0.5, rx * 0.36, -ry * 0.3, rx * 0.5, -ry * 0.04);
  }
  if (M.mail) {
    // A cloth brow band over the mail.
    inked(g, CL.mid, () => g.roundRect(-rx * 1.02, -ry * 0.26, rx * 2.04, ry * 0.24, ry * 0.1), 0.8);
  }
}

// ---------- On springs (Dec 10, the same physics as Emman's, Juno's and Harry's; the numbers are mine) ----------
// Per player: the coat tail's swing about the back of his hips (a damped spring: hangs a touch back, trails on the run, lifts in free fall,
// slaps down on a landing) and pendulums in the world, so they keep hanging down through flips and rolls: the sash's two tails and the mask's
// two ties (light cloth: dragged back by the air, two lengths so they never swing as one), and the chain's weight (iron: short, quick).
const SWAY = new Map();
const GRAV = 900;
function swayOf(o, r) {
  const id = o.id ?? -1;
  const t = o.t ?? 0;
  const f = o.f || 1;
  const x = (o.x ?? 0) + r.hip[0] * f;
  const y = (o.y ?? 0) + r.hip[1];
  let S = SWAY.get(id);
  const dt0 = S ? (t - S.t) / 1000 : 0;
  // New, or back after a gap or a respawn: start at rest.
  if (!S || dt0 < 0 || dt0 > 0.5 || Math.hypot(x - S.x, y - S.y) > 120) {
    S = { t, x, y, vx: 0, vy: 0, sk: 0.08, skv: 0, wave: 0, th: [0, 0, 0, 0, 0], w: [0, 0, 0, 0, 0] };
    SWAY.set(id, S);
    if (SWAY.size > 32) SWAY.delete(SWAY.keys().next().value);
    return S;
  }
  if (dt0 === 0) return S;
  const dt = Math.min(dt0, 0.05);
  const k = 1 - Math.exp(-dt / 0.03);
  const vx = S.vx + ((x - S.x) / dt0 - S.vx) * k;
  const vy = S.vy + ((y - S.y) / dt0 - S.vy) * k;
  const ax = clamp((vx - S.vx) / dt, -4000, 4000);
  const ay = clamp((vy - S.vy) / dt, -4000, 4000);
  Object.assign(S, { t, x, y, vx, vy });
  // o.breeze: a headwind in px/s while he stands (his live poster, poster.js), felt as if he ran into it.
  const vxa = vx + (o.breeze ?? 0) * f;
  const skq = clamp(0.08 + 0.0026 * vxa * f + 0.00018 * ax * f + 0.00045 * ay, -0.3, 1.25);
  const pend = (th, w, len, drag, damp) => (-(GRAV - ay) * Math.sin(th) - (ax + drag * vxa) * Math.cos(th)) / len - damp * w;
  const n = Math.ceil(dt / (1 / 240));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    S.skv += (150 * (skq - S.sk) - 8 * S.skv) * h;
    S.sk += S.skv * h;
    for (let j = 0; j < 5; j++) {
      const [len, drag, damp, lim] = PEND[j];
      S.w[j] += pend(S.th[j], S.w[j], len, drag, damp) * h;
      S.th[j] = clamp(S.th[j] + S.w[j] * h, -lim, lim);
    }
  }
  S.sk = clamp(S.sk, -0.4, 1.4);
  // The hem's flutter: with speed, and a little while airborne.
  S.wave = clamp(Math.abs(vx) / 200, 0, 1) * 1.6 + (o.ground === false ? 0.6 : 0);
  return S;
}
// [length, air drag, damping, limit]: sash tail long and short, mask tie long and short, the chain's weight.
const PEND = [[9, 1.5, 2.4, 2.6], [7, 1.5, 2.6, 2.6], [10, 1.8, 2.4, 2.7], [7.5, 1.8, 2.6, 2.7], [6, 0.2, 3.2, 1.5]];
// Drawn live under his baked sprites each frame (sniper.js stampSniper, C.under), the frame already mirrored, flipped or rolled; head is
// where the head sprite goes ([x, y, tilt]), so the mask's ties hang off its knot.
function kalpeUnder(g, P, r, o, dx, head) {
  const S = swayOf(o, r);
  const p = TAIL_AT(r);
  g.save();
  g.translate(p[0] + dx, p[1]);
  g.rotate(P.lean + S.sk);
  coatTail(g, S.wave, o.t ?? 0);
  g.restore();
  const q = SASH_AT(r);
  g.save();
  g.translate(q[0] + dx, q[1]);
  sashTails(g, [0, 0], downIn(g, S.th[0]), downIn(g, S.th[1] + 0.12));
  g.restore();
  if (head) {
    g.save();
    g.translate(head[0], head[1]);
    g.rotate(head[2]);
    maskTies(g, downIn(g, S.th[2]), downIn(g, S.th[3] + 0.1));
    g.restore();
  }
}
// Drawn live over his baked back (sniper.js C.over), under the arm and gun: the chain's weight off the near wrist, unless a cast holds the
// blade; the cut's slash through the air.
function kalpeOver(g, P, r, o, dx) {
  const S = swayOf(o, r);
  const L = r.nearArm;
  if (!P.blade) {
    const w = [lerp(L.j[0], L.e[0], 0.42) + dx, lerp(L.j[1], L.e[1], 0.42)];
    g.save();
    g.translate(w[0], w[1]);
    chainWeight(g, [0, 0], downIn(g, S.th[4]));
    g.restore();
  }
  if (o.kit?.k === 'cut') slash(g, r, o.kit.u, dx);
}
// The cut's arc: a pale crescent swept round the near shoulder behind the blade's tip, from high to low in front, fading as it ends.
function slash(g, r, u, dx) {
  const k = smooth(clamp((u - 0.1) / 0.6, 0, 1));
  const fade = 1 - smooth(clamp((u - 0.7) / 0.3, 0, 1));
  if (k < 0.15 || fade <= 0) return;
  const c = [r.nS[0] + dx, r.nS[1]];
  const a0 = -1.25;
  const a1 = lerp(a0, 0.75, k);
  const a = Math.max(a0, a1 - 1.3);
  g.save();
  g.globalAlpha *= 0.7 * fade;
  g.fillStyle = '#f4f1ea';
  const m = (a + a1) / 2;
  g.beginPath();
  g.arc(c[0], c[1], 37, a, a1);
  g.arc(c[0] + Math.cos(m) * 3, c[1] + Math.sin(m) * 3, 35.5, a1, a, true);
  g.closePath();
  g.fill();
  if (a1 - a > 0.5) {
    g.globalAlpha *= 0.5;
    g.strokeStyle = '#f4f1ea';
    g.lineWidth = 0.7;
    g.beginPath();
    g.arc(c[0], c[1], 31, a + 0.3, a1 - 0.1);
    g.stroke();
  }
  g.restore();
}

// ---------- His masked men ----------
// The hood's tail from the back of the wrapped head, along d (live in a fight, streaming back with speed; still in films).
const HOOD_AT = () => [-O.headRx * 0.78, -O.headRy * 0.18];
function hoodTail(g, d) {
  const [x, y] = HOOD_AT();
  g.save();
  g.translate(x, y);
  if ((M.tail ?? 13) <= 0) return g.restore();
  clothTail(g, d, M.tail ?? 13, 5, CL.mid, 1.2);
  if (M.tails2) clothTail(g, [d[0] * 0.9 - 0.2, d[1] + 0.35], (M.tail ?? 13) * 0.8, 4, CL.far, 0.6);
  g.restore();
}
function maskedTorso(g, P, r, t, look) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The short blade at the hip, behind him: black scabbard, gold cap.
  g.save();
  g.translate(-O.bot + 1, -2);
  g.rotate(-2.1);
  inked(g, '#121110', () => g.roundRect(-1.4, 0, 2.8, 12, 1), 1.1);
  inked(g, GOLD, () => g.roundRect(-1.8, 10.6, 3.6, 2, 0.8), 0.7);
  inked(g, '#2a2826', () => g.roundRect(-1.2, -5.5, 2.4, 5.8, 0.8), 0.9);
  g.restore();
  // Behind him: the blowgun, the two short blades, the rope's coil. Out past the back of the big head, or the head hides them.
  // A long thing along the back, from its low end a to its high end b.
  const along = (a, b, fn) => {
    g.save();
    g.translate(...a);
    g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
    fn(Math.hypot(b[0] - a[0], b[1] - a[1]));
    g.restore();
  };
  if (has('blowgun')) {
    along([-2, 6], [-17, -31], (L) => {
      inked(g, grad(g, 0, -1.1, 0, 1.1, '#cdb978', '#7a6a36'), () => g.roundRect(0, -1.1, L, 2.2, 1), 1);
      for (const u of [0.18, 0.42, 0.66, 0.9]) line(g, '#5a4c26', 0.7, L * u, -1.1, L * u, 1.1);
      ell(g, INK, L, 0, 0.6, 0.8);
    });
  }
  if (has('twin')) {
    for (const [a, b] of [[[1, 3], [-15, -25]], [[-3, 5], [-19, -15]]]) {
      along(a, b, (L) => {
        inked(g, '#121110', () => g.roundRect(0, -1.3, L - 6, 2.6, 1), 1);
        inked(g, GOLD, () => g.roundRect(L - 6.6, -1.9, 1.3, 3.8, 0.5), 0.6);
        inked(g, '#2a2826', () => g.roundRect(L - 5.3, -1.1, 5.3, 2.2, 0.8), 0.9);
        for (const x of [L - 4.4, L - 2.8, L - 1.2]) line(g, 'rgba(232,222,196,.45)', 0.4, x, -1, x + 0.8, 1);
      });
    }
  }
  if (has('rope')) {
    for (let i = 0; i < 3; i++) inked(g, i % 2 ? '#a68a5c' : '#b89a6a', () => g.ellipse(-O.bot - 1.6 + i * 0.4, -6 + i * 0.5, 3.6, 2.4, 0.2, 0, TAU), 0.8);
    // The grapple's iron hook under the coil.
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-O.bot - 2, -3.6);
    g.lineTo(-O.bot - 2.2, 0.6);
    for (const s of [-1, 1]) {
      g.moveTo(-O.bot - 2.2, 0.6);
      g.quadraticCurveTo(-O.bot - 2.2 + s * 2.4, 1.4, -O.bot - 2.2 + s * 2.2, -0.6);
    }
    g.stroke();
    g.strokeStyle = STEEL[1];
    g.lineWidth = 0.7;
    g.stroke();
  }
  g.beginPath();
  // The wrapped jacket, crossed at the chest.
  g.moveTo(-O.bot - 0.4, 2);
  g.quadraticCurveTo(-O.bot - 0.6, -T * 0.5, -O.top, -T);
  g.quadraticCurveTo(0, -T - 1.6, O.top, -T);
  g.quadraticCurveTo(O.bot + 0.6, -T * 0.5, O.bot + 0.4, 2);
  g.quadraticCurveTo(0, 3.4, -O.bot - 0.4, 2);
  g.closePath();
  g.fillStyle = grad(g, 0, -T - 1, 0, 2, CL.lit, CL.dark);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  if (WARM) ell(g, WARMC + '.22)', 0, 1.5, 8, 2.4);
  // Mail under the jacket, showing at the collar (kusari-katabira).
  if (has('mail')) {
    inked(g, '#4a4e56', () => g.ellipse(2.6, -T + 2.6, 2.8, 2.4, 0, 0, TAU), 0.7);
    for (let y = -T + 1.2; y < -T + 4.6; y += 1.1) for (let x = 0.6 + ((y * 7) % 1); x < 4.8; x += 1.1) ell(g, 'rgba(200,206,214,.55)', x, y, 0.34, 0.34);
  }
  // A mended patch on an old jacket.
  if (has('patch')) {
    inked(g, CL.far, () => g.roundRect(-4.6, -10, 4, 3.6, 0.4), 0.7);
    stitch(g, () => g.roundRect(-4.2, -9.6, 3.2, 2.8, 0.3), 'rgba(232,222,196,.55)', 0.45);
  }
  line(g, CL.edge, 1.4, -O.top + 0.4, -T + 0.5, O.bot - 1.2, -4.6);
  line(g, CL.edge, 1, O.top, -T + 0.5, 0.6, -T * 0.45);
  // The clan crest on the back shoulder, on every man.
  crest(g, -O.top + 1.2, -T + 3.6, 1.9);
  sash(g);
  // His trade, on the front.
  const strap = (c, w) => {
    line(g, INK, w + 1.4, -O.top + 0.4, -T + 0.6, O.bot - 0.6, -4.6);
    line(g, c, w, -O.top + 0.4, -T + 0.6, O.bot - 0.6, -4.6);
  };
  const onStrap = (u) => [lerp(-O.top + 0.4, O.bot - 0.6, u), lerp(-T + 0.6, -4.6, u)];
  if (has('stars')) {
    strap('#2a1c12', 2.2);
    for (const u of [0.3, 0.56, 0.82]) star4(g, ...onStrap(u), 2.4, u * 2);
    // And one in the hand-ready pouch at the hip.
    star4(g, -O.bot + 2.2, 1.6, 2.2, 0.7);
  }
  if (has('rope')) {
    strap('#b89a6a', 1.6);
    g.strokeStyle = 'rgba(60,40,20,.55)';
    g.lineWidth = 0.5;
    g.beginPath();
    for (let u = 0.06; u < 1; u += 0.09) {
      const [x, y] = onStrap(u);
      g.moveTo(x - 0.6, y - 0.6);
      g.lineTo(x + 0.6, y + 0.6);
    }
    g.stroke();
  }
  if (has('chain')) {
    // A heavy iron chain over his shoulder, link by link, to the far hip.
    for (let u = 0.04; u < 1; u += 0.085) {
      const [x, y] = onStrap(u);
      inked(g, STEEL[1], () => g.ellipse(x, y, 1.5, 0.9, Math.round(u * 12) % 2 ? 0.6 : -0.9, 0, TAU), 0.6);
    }
  }
  if (has('vials')) {
    for (const [x, c] of [[1.2, '#5e8a4c'], [3.2, '#8a7a3a'], [5.1, '#4c6e7a']]) {
      inked(g, c, () => g.roundRect(x - 0.8, -0.4, 1.6, 3.4, 0.7), 0.6);
      ell(g, '#c8a878', x, -0.5, 0.7, 0.45);
      line(g, 'rgba(255,255,255,.45)', 0.35, x - 0.3, 0.3, x - 0.3, 2.2);
    }
  }
  if (has('tanto')) {
    g.save();
    g.translate(4.6, -3);
    g.rotate(-0.55);
    inked(g, '#1a1414', () => g.roundRect(-5, -0.9, 7, 1.8, 0.8), 0.8);
    inked(g, GOLD, () => g.roundRect(1.8, -1.2, 0.8, 2.4, 0.3), 0.5);
    inked(g, '#7a1e16', () => g.roundRect(2.6, -0.8, 4, 1.6, 0.6), 0.8);
    g.restore();
  }
  if (has('sickle')) {
    // A kusarigama tucked in the sash at the back: the haft, the hooked blade, a few links of its chain.
    g.save();
    g.translate(-O.bot + 0.6, -2.6);
    g.rotate(0.5);
    inked(g, '#5a3a22', () => g.roundRect(-0.9, -2, 1.8, 11, 0.8), 0.9);
    inked(g, grad(g, 0, -6, 0, -1, STEEL[0], STEEL[2]), () => {
      g.moveTo(-0.6, -2);
      g.quadraticCurveTo(-6.4, -3.6, -7.4, 0.6);
      g.quadraticCurveTo(-5.6, -1.8, -0.6, -0.6);
      g.closePath();
    }, 0.8);
    for (let i = 0; i < 4; i++) inked(g, STEEL[2], () => g.ellipse(0.6 + i * 0.5, 9.4 + i * 1.5, 0.8, 0.5, 1.2, 0, TAU), 0.4);
    g.restore();
  }
  if (has('eggs')) {
    // Metsubushi: blinding-powder eggs in a net at the hip, fuses up.
    for (const [x, y] of [[-O.bot + 1.2, 1.8], [-O.bot + 3.6, 2.4], [-O.bot + 2.4, 4]]) {
      inked(g, '#2a2826', () => g.arc(x, y, 1.6, 0, TAU), 0.7);
      ell(g, 'rgba(255,255,255,.25)', x - 0.5, y - 0.6, 0.5, 0.4);
      line(g, '#c8a878', 0.5, x + 0.4, y - 1.4, x + 1, y - 2.4);
    }
    g.strokeStyle = 'rgba(184,166,132,.6)';
    g.lineWidth = 0.4;
    g.beginPath();
    g.moveTo(-O.bot, 0.4);
    g.lineTo(-O.bot + 4.6, 5);
    g.moveTo(-O.bot + 5, 0.6);
    g.lineTo(-O.bot + 0.4, 5);
    g.stroke();
  }
  if (look.holster) {
    g.save();
    g.translate(1.5, -1.5);
    g.rotate(0.25);
    inked(g, '#1c1a18', () => g.roundRect(-1.4, -1, 3, 5.6, 1), 0.9);
    g.restore();
  }
  g.restore();
}
function maskedBack(g, P, r, t, look) {
  if (!STAMP) sashTails(g, SASH_AT(r), [-0.5, 0.87], [-0.3, 0.95]);
  const hs = P.hands || [];
  limb(g, O.limbW + 0.3, [r.fS, r.farArm.j, r.farArm.e], false);
  tube(g, r.fS, r.farArm.j, 4.6, CL.far, 2.2);
  hand(g, r.farArm.e, O.handR, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  legs(g, P, r, CL.mid, CL.far, CHAR.wrap);
  if (has('kunai')) {
    const a = r.hips[0];
    const b = r.legs[0].j;
    const m = [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)];
    g.save();
    g.translate(m[0], m[1]);
    g.rotate(angOf(a, b));
    line(g, INK, 2.4, -1.4, -2.6, -1.4, 2.6);
    line(g, '#2a1c12', 1.4, -1.4, -2.6, -1.4, 2.6);
    inked(g, grad(g, -3, 0, 4, 0, STEEL[0], STEEL[2]), () => {
      g.moveTo(-1, -1.2);
      g.lineTo(4.6, 0);
      g.lineTo(-1, 1.2);
      g.closePath();
    }, 0.6);
    inked(g, '#2a2826', () => g.roundRect(-4.4, -0.6, 3.4, 1.2, 0.4), 0.5);
    inked(g, 'rgba(0,0,0,0)', () => g.arc(-5.2, 0, 0.9, 0, TAU), 0.6);
    g.restore();
  }
  maskedTorso(g, P, r, t, look);
}
function maskedFront(g, r, shape) {
  limb(g, O.limbW + 0.3, [r.nS, r.nearArm.j, r.nearArm.e], true);
  tube(g, r.nS, r.nearArm.j, 4.6, CL.mid, 2.2);
  // Tekko (steel-plated guards to the knuckles), mail on the forearm, or the plain wrap.
  if (has('tekko')) band(g, r.nearArm, 0.45, 0.95, O.limbW, STEEL[1], { studs: true });
  else if (has('mail')) band(g, r.nearArm, 0.5, 0.85, O.limbW, '#5a5e66');
  else band(g, r.nearArm, 0.5, 0.8, O.limbW, CHAR.wrap);
  hand(g, r.nearArm.e, O.handR, shape, angOf(r.nearArm.j, r.nearArm.e), true);
}
const MAIL = { lit: '#5c626c', mid: '#3e434b', dark: '#121418', far: '#2c3036' };
const maskedHead = (g, face, blink, look) => {
  if (!STAMP) hoodTail(g, [-0.9, 0.44]);
  hoodHead(g, face, blink, look, M.mail ? MAIL : CL, 0);
};
function maskedUnder(g, P, r, o, dx, head) {
  const S = swayOf(o, r);
  const q = SASH_AT(r);
  g.save();
  g.translate(q[0] + dx, q[1]);
  sashTails(g, [0, 0], downIn(g, S.th[0]), downIn(g, S.th[1] + 0.12));
  g.restore();
  if (head) {
    g.save();
    g.translate(head[0], head[1]);
    g.rotate(head[2]);
    // Stiffer than a tie: the hood's tail stands out back a little even at rest.
    hoodTail(g, downIn(g, S.th[2] - 0.9));
    g.restore();
  }
}

const KALPE_C = { id: 'ka', back: kalpeBack, front: kalpeFront, head: kalpeHead, state: kalpeState, under: kalpeUnder, over: kalpeOver, headBox: [-28, -26, 58, 44] };
// One config per man, so each man's sprites are cached under his own id.
const MASKED_CS = MEN.map((_, k) => ({ id: `mk${k}`, back: maskedBack, front: maskedFront, head: maskedHead, under: maskedUnder }));
function asMan(o, masked, fn) {
  if (!masked) return fn(KALPE_C);
  const k = manOf(o);
  M = MEN[k];
  CL = M.cloth;
  try {
    return fn(MASKED_CS[k]);
  } finally {
    M = MEN[0];
    CL = M.cloth;
  }
}
// In a fight, stamped from sprites like the Sniper (Kalpe BUFF times his size), the live parts on springs. look: { color, warm }.
// His casts put the pistol away so the hands show.
export function stampKalpe(g, o, look, gun, masked) {
  addKalpeStates();
  g.save();
  if (!masked) g.scale(BUFF, BUFF);
  else if (MEN[manOf(o)].big) g.scale(MEN[manOf(o)].big, MEN[manOf(o)].big);
  STAMP = true;
  try {
    asMan(o, masked, (C) => stampSniper(g, !masked && o.kit ? { ...o, noGun: true } : o, { ...look, cape: 'none' }, gun, C));
  } finally {
    STAMP = false;
    g.restore();
  }
}
// Portraits and films.
export function kalpeBody(g, o, bob, swing, air, look, reach, gun, draw, masked) {
  addKalpeStates();
  g.save();
  if (!masked) g.scale(BUFF, BUFF);
  else if (MEN[manOf(o)].big) g.scale(MEN[manOf(o)].big, MEN[manOf(o)].big);
  asMan(o, masked, (C) => sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach, gun, draw, C));
  g.restore();
}
// Kalpe's near arm alone, its hand at `at`, over whoever he carries (rescue.js `drawCarry`; the body is drawn with `armOut`). P: the same pose.
export function kalpeArm(g, P, at, bob = 0) {
  g.save();
  g.scale(BUFF, BUFF);
  bodyArm(g, { ...P, hy: P.hy + bob }, [at[0] / BUFF, at[1] / BUFF + bob], kalpeFront);
  g.restore();
}
