// Emman the Poacher, reworked (Adrian picked look A "Poacher", Nov 15; sheet https://claude.ai/artifact/Cq8WZSJpUNX13r3TPzyEpg): the Sniper's body
// (sniper.js) in a flat cap with the ear flaps tied up and a short peak; a patched canvas vest open over a worn shirt, a ragged fur collar, the belt
// in team colour, a knife at the back hip, the spare trap hanging at the front (gone while his skill shows, `skin`); a fox pelt over the back,
// patches on the knees. His own poses: the Bear Trap lobbed underarm, and his boss kit's casts: the whistle and the thrown hatchet for Loose the
// Catch (the bear and cage stay the old ones, Adrian, Nov 15), the sidearm fling of the nooses for Snare Line, the horn for The Drive.
// Dark green clothes, green band and flap on the cap, a big felling axe on his back (Adrian, Nov 15). Head pale and size the Sniper's, like Ken (my defaults). Every pose, colour and timing here is mine, unconfirmed.
// Dec 5 detail pass (Adrian: "do the same" as Ken's and Harry's passes: textures, animation, physics, fixes; every detail and number mine, unseen):
// the fox pelt rides on a spring with its tail a pendulum, the felling axe gives in its sling, the cap's loose ties swing, and the spare trap
// swings on a short chain at the belt, all drawn live around his baked sprites (`emmanUnder`, `emmanOver`). Sleeves now reach the elbow, rolled;
// trousers run down into laced hobnail boots (the shins were bare); the hatchet he throws hangs at the back of his belt until he draws it.
import { jawTrap } from './trap.js';
import { brimShade, capeAtRest } from './wardrobe.js';
import { O, STATES, SCARF, SCARF_DARK, WARM, WARMC, TAU, PI, INK, GOLD, clamp, lerp, smooth, win, add, rot, stand, inked, limb, hand, tube, headPath, drawFace, torsoPath, angOf, stampSniper, sniperBody } from './sniper.js';

const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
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
const dash = (g, c, w, d, path) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.setLineDash(d);
  g.beginPath();
  path();
  g.stroke();
  g.setLineDash([]);
};
// A crease: a dark line with a lit edge just above it.
const crease = (g, x0, y0, cx, cy, x1, y1, dark = 'rgba(8,16,4,.45)', lit = 'rgba(230,240,200,.16)') => {
  g.lineCap = 'round';
  for (const [c, w, o] of [[dark, 0.55, 0], [lit, 0.4, -0.6]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x0, y0 + o);
    g.quadraticCurveTo(cx, cy + o, x1, y1 + o);
    g.stroke();
  }
};
const ramp = (t, a, e) => smooth(clamp((t - a) / e, 0, 1));
// Dark woodland green so he doesn't read as Ken's buckskin (Adrian, Nov 15).
const LOOK0 = { shirt: '#3d5530', sleeve: '#6f7d4e', sleeveFar: '#55613b', pants: '#46503a', pantsFar: '#343b2a', shade: 'rgba(8,20,6,.36)', open: '#a59a64', skin: ['#f8d6b6', '#f0c4a0', '#bf8c66'], hat: 'flat', collar: 'fur' };
const VEST0 = { lit: '#506b3d', dark: '#2a3b21', thread: 'rgba(225,215,170,.5)' };
let LOOK = LOOK0;
let VEST = VEST0;
// His trappers (Dec 6, Adrian: "they all look the same; different clothes, caps and overall appearance"): five men, each his own hat,
// skin, face paint, vest, shirt, trousers and collar; which one by the man's id (`boyOf`). The first is the look they all had. Mine, unseen.
const SKIN = [['#f8d6b6', '#f0c4a0', '#bf8c66'], ['#e8c09a', '#d6a47a', '#a2714c'], ['#c99066', '#b07850', '#7a4a30'], ['#f4cdb0', '#e8b08e', '#b47a5a']];
const BOYS = [
  { look: LOOK0, vest: VEST0 },
  {
    look: { shirt: '#5d6a3a', sleeve: '#6a7444', sleeveFar: '#4f5733', pants: '#5a4a32', pantsFar: '#3f3322', shade: 'rgba(20,12,4,.34)', open: '#4e5a30', skin: SKIN[1], hat: 'boonie', hatC: '#8a7a4a', bandC: '#4a3e22', collar: 'none', paint: 0 },
    vest: { lit: '#7a5a36', dark: '#47331d', thread: 'rgba(240,220,170,.5)' },
  },
  {
    look: { shirt: '#5a5434', sleeve: '#7a4630', sleeveFar: '#5c3424', pants: '#3e4434', pantsFar: '#2c3024', shade: 'rgba(14,10,4,.34)', open: '#8a4a2e', check: true, skin: SKIN[2], hat: 'beanie', hatC: '#3c4234', bandC: '#2c3026', collar: 'scarf', scarfC: '#6e5a3a', paint: 1 },
    vest: { lit: '#8f8656', dark: '#5a5434', thread: 'rgba(240,230,190,.45)' },
  },
  {
    look: { shirt: '#4a3e2a', sleeve: '#5d6450', sleeveFar: '#464c3c', pants: '#4a5040', pantsFar: '#34382c', shade: 'rgba(10,8,4,.38)', open: '#7d8470', skin: SKIN[3], hat: 'wrap', hatC: '#4a5a32', bandC: '#1f2218', collar: 'furDark', paint: 3 },
    vest: { lit: '#5a4630', dark: '#2e2418', thread: 'rgba(230,210,170,.45)' },
  },
  {
    look: { shirt: '#5b6a3c', sleeve: '#8a8256', sleeveFar: '#6a643f', pants: '#6a5c3c', pantsFar: '#4c4228', shade: 'rgba(16,14,4,.34)', open: '#b6a878', skin: SKIN[1], hat: 'peak', hatC: '#9a8a5c', bandC: '#5c6a3a', collar: 'none', paint: 5 },
    vest: { lit: '#5b6a3c', dark: '#36401f', thread: 'rgba(230,225,180,.45)', camo: true },
  },
];
// Rootwater's men are ids 1-6 in road order (lodge, the camp stand's three, the swingman, cliff 3): the one repeat falls on the two furthest apart.
const BY_ID = [0, 1, 2, 3, 4, 1, 0];
const boyOf = (o) => {
  const id = Math.abs(o.id ?? 0);
  return id < BY_ID.length ? BY_ID[id] : id % BOYS.length;
};
// True while one of his trappers is drawn (the first wears LOOK0 too): they keep the flat cap and get no bearskin.
let BOYNOW = false;
function withBoy(k, fn) {
  BOYNOW = true;
  LOOK = BOYS[k].look;
  VEST = BOYS[k].vest;
  try {
    return fn();
  } finally {
    LOOK = LOOK0;
    VEST = VEST0;
    BOYNOW = false;
  }
}
const ROPE = '#cdb98a';
const THONG = '#6e5530';
const BOOT = { near: '#3e2c1a', far: '#2a1e12', lit: 'rgba(255,225,180,.18)' };
const FUR = { base: '#b77f45', dark: '#7e4f22', lit: '#d9a466', cream: '#f4ead4' };
const STEEL = '#9aa2ac';

// ---------- His poses ----------
// Bear Trap (K): the spare trap swung back low in the free hand and lobbed underarm, a step in. k 0-1 through the 0.3 s throw.
function lobPose(k) {
  const P = stand();
  const back = win(k, 0, 0.3, 0.15);
  const lob = smooth(clamp((k - 0.3) / 0.4, 0, 1));
  P.arms[1] = [lerp(lerp(-0.04, -0.85, back), 1.5, lob), 0.95];
  P.lean = 0.02 + 0.12 * back + 0.24 * lob;
  P.hy += 2.5 * back + 1.5 * lob;
  P.feet[0] = { x: 4 + 6 * lob, y: 0, ang: 0, st: lob < 0.05 || lob > 0.95 };
  P.hands = ['fist', lob > 0.4 ? 'open' : 'fist'];
  P.face = lob > 0.3 ? 'focus' : 'effort';
  if (lob < 0.5) P.holdTrap = 1;
  return P;
}
// Loose the Catch, through CAGE_WARN (u 0-1): two fingers to his mouth and a whistle, the hatchet off his belt, up over his shoulder, and thrown
// at u 0.8 (sim.js sends the hatchet CAGE_WARN - 9 steps in, from his near hand).
function bearPose(u) {
  const t = u * 1.5;
  const P = stand(Math.sin(t * 2.6));
  const wh = win(t, 0.02, 0.45, 0.1);
  const grab = win(t, 0.6, 1.2, 0.1);
  const cock = win(t, 0.9, 1.2, 0.08);
  const thr = t < 1.2 ? 0 : ramp(t, 1.2, 0.08);
  let a = lerp(0.14, 2.7, wh);
  let r = lerp(0.84, 0.42, wh);
  a = lerp(a, -0.3, grab * (1 - cock));
  a = lerp(a, 3.5, cock);
  r = lerp(r, 0.8, grab);
  a = lerp(a, 1.25, thr);
  r = lerp(r, 0.95, thr);
  P.pist = [a, r, 0];
  P.arms[1] = [lerp(-0.04, 0.9, cock) - 0.6 * thr, 0.86];
  P.lean = 0.02 - 0.05 * wh - 0.18 * cock + 0.34 * thr;
  P.hy += 1.5 * cock + 2.5 * thr;
  P.feet[0] = { x: 4 + 7 * thr, y: 0, ang: 0, st: thr < 0.05 || thr > 0.95 };
  P.hands = [wh > 0.4 ? 'open' : 'fist', 'fist'];
  P.face = wh > 0.4 ? 'effort' : cock > 0.3 || thr > 0.3 ? 'grit' : 'focus';
  if (t > 0.66 && t < 1.2) P.holdAxe = 0.4 + 2.2 * cock;
  // Off the belt from the grab on (it's thrown, then flying): the belt's hatchet is gone till the cast ends.
  if (t > 0.66) P.axeOut = true;
  P.free = true;
  return P;
}
// Snare Line: three coiled nooses swung back sidearm and flung in the free hand. k 0-1 over FLING steps; the nooses leave his hand at 0.35.
function flingPose(k) {
  const P = stand();
  const back = win(k, 0, 0.3, 0.15);
  const fl = smooth(clamp((k - 0.3) / 0.35, 0, 1));
  P.arms[1] = [lerp(lerp(-0.04, -1.1, back), 1.7, fl), 0.95];
  P.lean = 0.02 - 0.12 * back + 0.28 * fl;
  P.tilt = -0.05 * back;
  P.hy += 1.5 * back + 2 * fl;
  P.feet[0] = { x: 4 + 6 * fl, y: 0, ang: 0, st: fl < 0.05 || fl > 0.95 };
  P.hands = ['fist', fl > 0.3 ? 'open' : 'fist'];
  P.face = back > 0.3 ? 'focus' : 'grit';
  if (k < 0.35) P.holdLoops = 3;
  return P;
}
// The Drive's horn, through DRIVE_WARN (u 0-1): raised to his mouth in the free hand and blown, leaning back.
function hornPose(u) {
  const t = u * 1.5;
  const P = stand(Math.sin(t * 2.6));
  const up = ramp(t, 0.05, 0.3) * (1 - ramp(t, 1.4, 0.1));
  const blow = win(t, 0.4, 1.45, 0.15);
  P.arms[1] = [lerp(-0.04, 2.55, up), lerp(0.84, 0.5, up)];
  P.pist = [lerp(0.32, 0.5, blow), 0.84, 0.85];
  P.lean = 0.02 - 0.16 * blow;
  P.tilt = -0.12 * blow;
  P.face = blow > 0.3 ? 'effort' : 'calm';
  P.hands = ['fist', 'fist'];
  if (up > 0.2) P.horn = up;
  P.free = true;
  return P;
}
// Added to the shared body's states on first use: emman.js, sniper.js and heroes.js import each other, so not at load.
let added = false;
export function addEmmanStates() {
  if (added) return;
  added = true;
  Object.assign(STATES, {
    lob: [4, (i) => lobPose(i / 3)],
    whistle: [12, (i) => bearPose(i / 12)],
    emfling: [5, (i) => flingPose(i / 4)],
    horn: [8, (i) => hornPose(i / 8)],
  });
}
// Which of his own poses now: his kit's casts first (o.kit from the room: { k, u }), then his trap lob (o.netAgo in ms).
function emmanState(o) {
  const kit = o.kit;
  if (kit) {
    if (kit.k === 'whistle') return ['whistle', Math.min(11, Math.floor(kit.u * 12))];
    if (kit.k === 'fling') return ['emfling', Math.min(4, Math.floor(kit.u * 5))];
    if (kit.k === 'horn') return ['horn', Math.min(7, Math.floor(kit.u * 8))];
  }
  if ((o.netAgo ?? 1e9) < 300) return ['lob', Math.min(3, Math.floor(o.netAgo / 75))];
  return null;
}

// ---------- His things ----------
// His jaw trap: one design everywhere (trap.js, Area 7's), re-exported for ken.js.
export { jawTrap };
// His hatchet, held by the end of the haft (its head along +y from the hand): grain, a cord grip, a bevelled steel head with a lit edge.
function hatchet(g) {
  inked(g, '#6b4424', () => g.roundRect(-1, -2, 2, 13, 0.9), 0.9);
  line(g, 'rgba(30,16,6,.45)', 0.3, 0.3, -1, 0.2, 8);
  for (let y = -1.2; y < 2.6; y += 0.9) line(g, '#c9b383', 0.45, -0.9, y, 0.9, y + 0.5);
  inked(g, '#c4ccd8', () => {
    g.moveTo(-1, 8.5);
    g.lineTo(-6, 7);
    g.quadraticCurveTo(-7, 10, -6, 13.5);
    g.lineTo(-1, 11.5);
    g.closePath();
  }, 0.9);
  ell(g, 'rgba(60,70,84,.3)', -2.6, 10, 1.6, 1.5);
  g.fillStyle = 'rgba(255,255,255,.45)';
  g.fillRect(-6.2, 8, 0.6, 5);
  inked(g, '#3a3f46', () => g.roundRect(-1.3, 8.2, 2.6, 3.6, 0.5), 0.5);
}
// Coiled nooses hanging from a fist.
function loops(g, h, n) {
  for (let i = 0; i < n; i++) {
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(h[0] + 1 + i * 1.2, h[1] + 5 + i * 0.6, 3 + i * 0.4, 4.5, 0.2, 0, TAU);
    g.stroke();
    g.strokeStyle = ROPE;
    g.lineWidth = 0.9;
    g.stroke();
  }
}
// A curled hunting horn, mouthpiece at the hand.
function horn(g, h) {
  g.save();
  g.translate(h[0], h[1]);
  g.rotate(-0.3);
  inked(g, '#e9dcc0', () => {
    g.moveTo(0, -1);
    g.quadraticCurveTo(8, -6, 15, -2);
    g.lineTo(16, 4);
    g.quadraticCurveTo(8, 2, 0, 1);
    g.closePath();
  }, 1.1);
  g.fillStyle = '#b98a3e';
  g.fillRect(13.6, -2.6, 1.6, 7.2);
  ell(g, 'rgba(60,40,10,.25)', 8, 1, 6, 1.2);
  line(g, 'rgba(255,255,255,.5)', 0.4, 3, -1.4, 11, -3.4);
  for (const x of [5, 9]) line(g, 'rgba(110,80,40,.6)', 0.5, x, -3 + x * 0.05, x + 0.6, 1.6);
  g.restore();
}

// The felling axe in its own frame (the haft's sling point at 0,0, the head up and out behind): grain down the haft, a swelled knob, a cord
// grip, a wedge in the eye; the head bevelled, darker at the cheek, a rust bloom, a lit edge with a nick out of it, the poll.
function axePaint(g) {
  inked(g, '#6b4424', () => {
    g.moveTo(-1.4, -24);
    g.lineTo(1.4, -24);
    g.lineTo(1.3, 5.5);
    g.quadraticCurveTo(2.2, 7, 1.6, 8.4);
    g.lineTo(-1.6, 8.4);
    g.quadraticCurveTo(-2.2, 7, -1.3, 5.5);
    g.closePath();
  }, 1.1);
  g.fillStyle = 'rgba(255,230,190,.18)';
  g.fillRect(-0.6, -22, 0.7, 28);
  for (const [x, y0, y1] of [[0.7, -21, -9], [-0.9, -14, 0], [0.5, -6, 4]]) line(g, 'rgba(30,16,6,.4)', 0.3, x, y0, x + 0.15, y1);
  inked(g, '#3a2614', () => g.roundRect(-1.8, 0.6, 3.6, 5, 1), 0.8);
  for (let y = 1; y < 5.4; y += 0.9) line(g, '#a88a5a', 0.4, -1.6, y, 1.6, y + 0.5);
  inked(g, STEEL, () => {
    g.moveTo(-1.4, -23);
    g.lineTo(-7, -26);
    g.quadraticCurveTo(-11, -27.5, -12.5, -31);
    g.quadraticCurveTo(-15, -22, -12.5, -13);
    g.quadraticCurveTo(-11, -16.5, -7, -18);
    g.lineTo(-1.4, -19.5);
    g.closePath();
  }, 1.4);
  g.save();
  g.beginPath();
  g.moveTo(-1.4, -23);
  g.lineTo(-7, -26);
  g.quadraticCurveTo(-11, -27.5, -12.5, -31);
  g.quadraticCurveTo(-15, -22, -12.5, -13);
  g.quadraticCurveTo(-11, -16.5, -7, -18);
  g.lineTo(-1.4, -19.5);
  g.closePath();
  g.clip();
  ell(g, 'rgba(40,46,56,.35)', -4.5, -21.5, 3.6, 2.4);
  // The bevel: a lighter band along the edge, its inner line.
  g.fillStyle = 'rgba(214,220,228,.55)';
  g.beginPath();
  g.moveTo(-12.4, -31);
  g.quadraticCurveTo(-14.8, -22, -12.4, -13);
  g.quadraticCurveTo(-12.4, -22, -10.6, -28);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(60,66,76,.5)';
  g.lineWidth = 0.4;
  g.beginPath();
  g.moveTo(-10.6, -28.4);
  g.quadraticCurveTo(-12.6, -22, -11, -15);
  g.stroke();
  ell(g, 'rgba(140,80,40,.35)', -7.6, -20.4, 1.3, 0.8, 0.4);
  ell(g, 'rgba(140,80,40,.25)', -5.6, -24.2, 0.8, 0.5);
  g.restore();
  g.strokeStyle = '#eef1f5';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(-12.4, -30);
  g.quadraticCurveTo(-14.4, -22, -12.4, -14);
  g.stroke();
  line(g, INK, 0.9, -13.9, -20.6, -13.2, -20.2);
  inked(g, '#7c838d', () => g.roundRect(1.2, -23.4, 2.6, 4.2, 0.8), 1);
  line(g, 'rgba(255,255,255,.3)', 0.4, 1.8, -22.8, 3.2, -22.8);
  line(g, '#2a1a0c', 0.6, -1, -24, 1, -24);
}
// The fox pelt's body in its own frame (the shoulder pin at 0,0): draped down the back, a dark stripe along the spine, a cream belly edge,
// combed fur, two hind paws dangling. The tail is its own piece (tailPaint), swinging from TAIL_ROOT.
const TAIL_ROOT = [-5.6, 10.8];
function peltPath(g) {
  g.moveTo(1.5, -1.5);
  g.quadraticCurveTo(-5, -1, -7, 6);
  g.quadraticCurveTo(-7.8, 10, -5.5, 11.6);
  g.quadraticCurveTo(-2, 9.4, -1, 6);
  g.quadraticCurveTo(1, 2.4, 2.4, 1.4);
  g.closePath();
}
function peltPaint(g) {
  for (const x of [-6.6, -4.4]) {
    for (const [c, w] of [[INK, 2.1], ['#2a1a10', 1.1]]) line(g, c, w, x, 9.6, x - 0.4, 13.2);
  }
  g.beginPath();
  peltPath(g);
  g.fillStyle = FUR.base;
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = FUR.dark;
  g.beginPath();
  g.moveTo(-1, -2);
  g.quadraticCurveTo(-5.6, 0, -7.2, 6);
  g.quadraticCurveTo(-7.8, 9.6, -5.8, 11.6);
  g.quadraticCurveTo(-6.4, 6, -2.6, -0.4);
  g.closePath();
  g.fill();
  g.fillStyle = FUR.cream;
  g.beginPath();
  g.moveTo(2.6, 1.2);
  g.quadraticCurveTo(0.4, 3, -0.6, 6.4);
  g.quadraticCurveTo(-1.6, 9.4, -3.4, 10.8);
  g.lineTo(-1, 11);
  g.quadraticCurveTo(1.6, 4, 3, 1.6);
  g.closePath();
  g.fill();
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(70,40,12,.45)';
  g.lineWidth = 0.35;
  g.beginPath();
  for (const [x, y] of [[-1, 0.6], [-3.4, 2.4], [-2, 4], [-4.6, 5], [-3, 7], [-5.2, 8.4], [-3.8, 9.8], [0, 2.8], [-1.6, 6.2]]) {
    g.moveTo(x, y);
    g.lineTo(x - 0.9, y + 1.6);
  }
  g.stroke();
  g.strokeStyle = 'rgba(255,214,160,.4)';
  g.beginPath();
  for (const [x, y] of [[-2.2, 1.4], [-3.8, 3.6], [-2.6, 6], [-4.4, 7.2], [-1, 4.8]]) {
    g.moveTo(x, y);
    g.lineTo(x - 0.7, y + 1.4);
  }
  g.stroke();
  g.restore();
  g.beginPath();
  peltPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.3;
  g.lineJoin = 'round';
  g.stroke();
  // Ragged fur breaking the outline along the spine.
  g.strokeStyle = INK;
  g.lineWidth = 0.7;
  g.beginPath();
  for (const [x, y] of [[-4.6, 0.6], [-6.4, 3.4], [-7.4, 7], [-7.2, 9.6]]) {
    g.moveTo(x, y);
    g.lineTo(x - 0.9, y + 0.7);
  }
  g.stroke();
}
// The tail, its root at 0,0 hanging down +y: bushy, dark-ringed above a white tip.
function tailShape(g) {
  g.moveTo(-1.7, 0);
  g.quadraticCurveTo(-3.6, 4, -2.7, 7.6);
  g.quadraticCurveTo(-1.6, 10.6, 0.6, 10.1);
  g.quadraticCurveTo(2.7, 8, 2.1, 4.5);
  g.quadraticCurveTo(1.7, 1.5, 1.6, 0);
  g.closePath();
}
function tailPaint(g) {
  g.beginPath();
  tailShape(g);
  g.fillStyle = FUR.base;
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(70,40,12,.35)', -2, 4.5, 1.4, 4.5);
  ell(g, 'rgba(255,214,160,.3)', 1, 3.5, 0.8, 3);
  g.fillStyle = FUR.dark;
  g.fillRect(-4, 6.6, 8, 1.2);
  g.fillStyle = FUR.cream;
  g.fillRect(-4, 7.8, 8, 4);
  g.strokeStyle = 'rgba(70,40,12,.4)';
  g.lineWidth = 0.35;
  g.beginPath();
  for (const [x, y] of [[-1.6, 1], [0.6, 2.4], [-1.2, 4.2], [0.8, 5.2]]) {
    g.moveTo(x, y);
    g.lineTo(x + 0.2, y + 1.6);
  }
  g.stroke();
  g.restore();
  g.beginPath();
  tailShape(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.2;
  g.stroke();
  g.strokeStyle = INK;
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(-2.8, 5.6);
  g.lineTo(-3.6, 6.4);
  g.moveTo(2.3, 6.8);
  g.lineTo(3.1, 7.6);
  g.moveTo(-0.6, 10.2);
  g.lineTo(-0.4, 11.1);
  g.stroke();
}
// Baked once for fights (no long paths per frame): [w, h, anchor x, anchor y, paint].
const FS = 4;
const ART = {
  axe: [21, 41, 16, 32, axePaint],
  pelt: [14, 18, 10, 3.5, peltPaint],
  tail: [8, 13, 4.3, 1.2, tailPaint],
  trap: [16, 10, 8, 5, (k) => jawTrap(k, 0, 0, 0, 0.42, 0)],
};
const BAKED = {};
function art(g, name, live) {
  const [w, h, ax, ay, paint] = ART[name];
  if (!live) return paint(g);
  let c = BAKED[name];
  if (!c) {
    c = BAKED[name] = document.createElement('canvas');
    c.width = w * FS;
    c.height = h * FS;
    const k = c.getContext('2d');
    k.scale(FS, FS);
    k.translate(ax, ay);
    paint(k);
  }
  g.drawImage(c, -ax, -ay, w, h);
}
// The angle that turns this frame's +y onto a direction d in it.
const turnTo = (d) => Math.atan2(-d[0], d[1]);
// The world's down swung by th, carried into the frame g draws in now (mirrored, flipped or rolled).
export function downIn(g, th) {
  const m = g.getTransform();
  const det = m.a * m.d - m.b * m.c || 1;
  const wx = Math.sin(th);
  const wy = Math.cos(th);
  const lx = (m.d * wx - m.c * wy) / det;
  const ly = (-m.b * wx + m.a * wy) / det;
  const l = Math.hypot(lx, ly) || 1;
  return [lx / l, ly / l];
}

const axeAt = (r) => add(r.sh, r.R(4, 8));
const peltAt = (r) => add(r.sh, r.R(-O.top + 0.5, 1));
function drawAxe(g, p, ang, live) {
  g.save();
  g.translate(p[0], p[1]);
  g.rotate(ang);
  art(g, 'axe', live);
  g.restore();
}
// The pelt turned by ang about its pin, the tail turned by tail (a number, or a function of the frame at its root for the live pendulum).
function drawPelt(g, p, ang, tail, live) {
  g.save();
  g.translate(p[0], p[1]);
  g.rotate(ang);
  g.save();
  g.translate(TAIL_ROOT[0], TAIL_ROOT[1]);
  g.rotate(typeof tail === 'function' ? tail(g) : tail);
  art(g, 'tail', live);
  g.restore();
  art(g, 'pelt', live);
  g.restore();
}
// The spare trap on its chain from the belt ring at 0,0, hanging along d: a ring, two links, the trap shut.
function hangTrap(g, d, live) {
  ell(g, INK, 0, 0, 1.1, 0.9);
  ell(g, '#8a8f96', 0, 0, 0.6, 0.45);
  // Two links along the chain, the second turned a little against the first.
  for (const [k, tw] of [[1.1, 0], [2.5, 0.4]]) {
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(d[0] * k, d[1] * k, 0.9, 0.5, Math.atan2(d[1], d[0]) + tw, 0, TAU);
    g.stroke();
    g.strokeStyle = '#a8adb4';
    g.lineWidth = 0.5;
    g.stroke();
  }
  g.save();
  g.translate(d[0] * 4.6, d[1] * 4.6);
  g.rotate(turnTo(d));
  art(g, 'trap', live);
  g.restore();
}
// Two loose thong ends off the cap's back edge (the tied flap's laces), hanging along d.
const TIE_AT = () => [-O.headRx * 1.03, -O.headRy * 0.08];
function ties(g, d) {
  const [x, y] = TIE_AT();
  const q = [-d[1], d[0]];
  g.lineCap = 'round';
  for (const [len, bend, turn] of [[5.6, 0.7, 0], [4.4, -0.5, 0.22]]) {
    const c = Math.cos(turn);
    const s = Math.sin(turn);
    const e = [d[0] * c - d[1] * s, d[0] * s + d[1] * c];
    for (const [col, w] of [[INK, 1.4], [THONG, 0.6]]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + e[0] * len * 0.5 + q[0] * bend, y + e[1] * len * 0.5 + q[1] * bend, x + e[0] * len, y + e[1] * len);
      g.stroke();
    }
  }
  ell(g, INK, x, y, 1, 0.9);
  ell(g, THONG, x, y, 0.55, 0.5);
}

// ---------- The pelt, axe, ties and trap on springs (Dec 5, the same physics as Ken's and Harry's; the numbers are mine) ----------
// Per player: the axe's give in its sling (sinks as he's thrown up or lands, rides up in free fall, trails on the run) and the pelt's swing
// about his shoulder (floppier, lagging), and three pendulums in the world, so they keep hanging down through flips and rolls: the pelt's
// tail, the trap on its short chain (heavy steel: quick, little drag), the cap's ties (light, dragged back by the air).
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
    S = { t, x, y, vx: 0, vy: 0, nx: 0, nxv: 0, ny: 0, nyv: 0, pb: 0, pbv: 0, tl: 0, tlv: 0, ch: 0, chv: 0, ti: 0, tiv: 0 };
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
  const nyq = clamp(-0.0005 * ay, -1.3, 2.2);
  const nxq = clamp(-0.004 * vx * f - 0.0003 * ax * f, -1.6, 1.6);
  const pbq = clamp(0.0016 * vx * f + 0.00018 * ax * f + 0.00012 * ay, -0.45, 0.65);
  // A pendulum's angular acceleration: gravity less the pin's acceleration, and air drag on the run.
  const pend = (th, w, len, drag, damp) => (-(GRAV - ay) * Math.sin(th) - (ax + drag * vx) * Math.cos(th)) / len - damp * w;
  const n = Math.ceil(dt / (1 / 240));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    S.nyv += (340 * (nyq - S.ny) - 13 * S.nyv) * h;
    S.ny += S.nyv * h;
    S.nxv += (340 * (nxq - S.nx) - 13 * S.nxv) * h;
    S.nx += S.nxv * h;
    S.pbv += (200 * (pbq - S.pb) - 8 * S.pbv) * h;
    S.pb += S.pbv * h;
    S.tlv += pend(S.tl, S.tlv, 9, 1.4, 2.2) * h;
    S.tl = clamp(S.tl + S.tlv * h, -2.4, 2.4);
    S.chv += pend(S.ch, S.chv, 6, 0.25, 3.5) * h;
    S.ch = clamp(S.ch + S.chv * h, -1.6, 1.6);
    S.tiv += pend(S.ti, S.tiv, 5, 1.6, 2.6) * h;
    S.ti = clamp(S.ti + S.tiv * h, -2.6, 2.6);
  }
  S.ny = clamp(S.ny, -2, 3);
  S.nx = clamp(S.nx, -2.2, 2.2);
  S.pb = clamp(S.pb, -0.6, 0.85);
  return S;
}
// Drawn live under his baked sprites each frame (sniper.js stampSniper, C.under), the frame already mirrored, flipped or rolled; head is
// where the head sprite goes ([x, y, tilt]), so the ties hang off the cap's back edge.
function emmanUnder(g, P, r, o, dx, head, boy) {
  const S = swayOf(o, r);
  if (!boy) {
    g.save();
    g.translate(dx, 0);
    capeAtRest(g, P, r, CAPE);
    g.restore();
    const a = add(axeAt(r), r.R(S.nx * 0.5, S.ny));
    if (!P.axeIn) drawAxe(g, [a[0] + dx, a[1]], P.lean - 1.0 + S.ny * 0.03 - S.nx * 0.04, true);
    const p = peltAt(r);
    drawPelt(g, [p[0] + dx, p[1]], P.lean + S.pb, (h) => turnTo(downIn(h, S.tl)), true);
  }
  if (head) {
    g.save();
    g.translate(head[0], head[1]);
    g.rotate(head[2]);
    ties(g, downIn(g, S.ti));
    g.restore();
  }
}
// Drawn live over his baked back (sniper.js C.over): the spare trap on its chain at the belt, unless it's out or in his hand.
const TRAP_PIN = () => [O.bot * 0.15, -0.6];
function emmanOver(g, P, r, o, dx) {
  if (o.skin || P.holdTrap) return;
  const S = swayOf(o, r);
  const p = add(r.hip, r.R(...TRAP_PIN()));
  g.save();
  g.translate(p[0] + dx, p[1]);
  hangTrap(g, downIn(g, S.ch), true);
  g.restore();
}

// ---------- His look ----------
// While stamping a fight's sprites the pelt, axe, ties and trap are left out of the bake: emmanUnder/emmanOver draw them live on their springs.
let STAMP = false;
// The flat cap pulled forward, ear flap folded up the side and tied over the crown, the short stiff peak: tweed in a herringbone, the panel
// seams stitched, a button on top, the flap's edge stitched and its thong knotted on the crown, the peak's stitched rows and its shadowed
// underside. Ties drawn here in films (in a fight emmanUnder draws them).
function cap(g, rx, ry, s) {
  if (!STAMP) ties(g, [0.14, 0.99]);
  const crown = () => {
    g.moveTo(-rx * 1.06, -ry * 0.02);
    g.bezierCurveTo(-rx * 1.14, -ry * 0.95, -rx * 0.55, -ry * 1.32, rx * 0.25, -ry * 1.24);
    g.bezierCurveTo(rx * 0.95, -ry * 1.16, rx * 1.18, -ry * 0.7, rx * 1.06, -ry * 0.12);
    g.quadraticCurveTo(0, -ry * 0.22, -rx * 1.06, -ry * 0.02);
    g.closePath();
  };
  g.beginPath();
  crown();
  g.fillStyle = '#6f5a32';
  g.fill();
  g.save();
  g.clip();
  // Herringbone: short slanted strokes in columns, each column the other way.
  g.lineWidth = 0.35;
  for (let c = 0, x = -rx * 1.2; x < rx * 1.2; x += 1.3, c++) {
    g.strokeStyle = c % 2 ? 'rgba(40,28,10,.22)' : 'rgba(255,236,190,.1)';
    g.beginPath();
    for (let y = -ry * 1.4; y < 0; y += 1.1) {
      g.moveTo(x, y);
      g.lineTo(x + 1.1, y + (c % 2 ? 0.6 : -0.6));
    }
    g.stroke();
  }
  ell(g, 'rgba(30,20,6,.32)', -rx * 0.95, -ry * 0.55, rx * 0.42, ry * 0.85);
  ell(g, 'rgba(255,236,190,.15)', rx * 0.3, -ry * 1.0, rx * 0.35, ry * 0.14, -0.15);
  ell(g, 'rgba(30,20,6,.2)', rx * 0.85, -ry * 0.5, rx * 0.25, ry * 0.5);
  g.fillStyle = '#3f5a2e';
  g.beginPath();
  g.moveTo(-rx * 1.2, -ry * 0.02);
  g.quadraticCurveTo(0, -ry * 0.22, rx * 1.2, -ry * 0.12);
  g.lineTo(rx * 1.2, -ry * 0.34);
  g.quadraticCurveTo(0, -ry * 0.46, -rx * 1.2, -ry * 0.26);
  g.fill();
  dash(g, VEST.thread, 0.3, [0.7, 0.6], () => {
    g.moveTo(-rx * 1.2, -ry * 0.24);
    g.quadraticCurveTo(0, -ry * 0.42, rx * 1.2, -ry * 0.31);
  });
  for (const [x0, cx, x1, top] of [[0.2, 0.35, 0.5, -1.22], [-0.35, -0.4, -0.35, -1.22]]) {
    g.strokeStyle = 'rgba(30,20,6,.45)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(rx * x0, ry * top);
    g.quadraticCurveTo(rx * cx, -ry * 0.7, rx * x1, -ry * 0.3);
    g.stroke();
    dash(g, 'rgba(255,236,190,.35)', 0.25, [0.6, 0.5], () => {
      g.moveTo(rx * x0 + 0.7, ry * top + 0.4);
      g.quadraticCurveTo(rx * cx + 0.7, -ry * 0.7, rx * x1 + 0.7, -ry * 0.34);
    });
  }
  // Worn shiny on the crown where he grabs it.
  ell(g, 'rgba(255,240,200,.12)', rx * 0.55, -ry * 0.75, 1.6, 0.9, 0.3);
  g.restore();
  g.beginPath();
  crown();
  g.strokeStyle = INK;
  g.lineWidth = 1.7;
  g.stroke();
  // The button on top.
  inked(g, '#5c4a28', () => g.ellipse(-rx * 0.08, -ry * 1.27, 1.4, 0.8, 0, 0, TAU), 0.6);
  ell(g, 'rgba(255,236,190,.35)', -rx * 0.12, -ry * 1.3, 0.6, 0.3);
  // The flap, folded up: flannel lining green, stitched round, its thong up over the crown to a knot.
  inked(g, '#3f5a2e', () => g.roundRect(-rx * 0.82, -ry * 0.72, rx * 0.52, ry * 0.62, 2.2 * s), 1.3);
  ell(g, 'rgba(10,22,6,.3)', -rx * 0.72, -ry * 0.3, rx * 0.16, ry * 0.18);
  ell(g, 'rgba(230,240,200,.14)', -rx * 0.5, -ry * 0.6, rx * 0.14, ry * 0.08);
  dash(g, VEST.thread, 0.3, [0.6, 0.5], () => g.roundRect(-rx * 0.78, -ry * 0.68, rx * 0.44, ry * 0.54, 1.8 * s));
  for (const [c, w] of [[INK, 1.2], [THONG, 0.55]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(-rx * 0.56, -ry * 0.72);
    g.quadraticCurveTo(-rx * 0.5, -ry * 1.15, -rx * 0.15, -ry * 1.22);
    g.stroke();
  }
  ell(g, INK, -rx * 0.15, -ry * 1.22, 1.1, 0.8);
  ell(g, THONG, -rx * 0.15, -ry * 1.22, 0.6, 0.4);
  // The peak: stitched rows, its underside in shadow, lit along the top.
  inked(g, '#54431f', () => {
    g.moveTo(rx * 0.35, -ry * 0.2);
    g.quadraticCurveTo(rx * 1.35, -ry * 0.24, rx * 1.68, -ry * 0.02);
    g.quadraticCurveTo(rx * 1.2, ry * 0.06, rx * 0.4, -ry * 0.02);
    g.closePath();
  }, 1.6);
  g.fillStyle = 'rgba(20,12,2,.4)';
  g.beginPath();
  g.moveTo(rx * 0.45, -ry * 0.04);
  g.quadraticCurveTo(rx * 1.2, ry * 0.03, rx * 1.6, -ry * 0.02);
  g.quadraticCurveTo(rx * 1.2, -ry * 0.04, rx * 0.45, -ry * 0.1);
  g.closePath();
  g.fill();
  for (const k of [0.13, 0.08]) {
    dash(g, 'rgba(255,236,190,.4)', 0.25, [0.6, 0.5], () => {
      g.moveTo(rx * 0.5, -ry * (k + 0.06));
      g.quadraticCurveTo(rx * 1.25, -ry * (k + 0.08), rx * 1.55, -ry * (k - 0.07));
    });
  }
  ell(g, 'rgba(255,236,190,.16)', rx * 1.0, -ry * 0.13, rx * 0.45, ry * 0.03, -0.05);
}
// Camouflage face paint (Adrian, Dec 5: "like he is trying to camouflage"; the first try, swipes everywhere, was bad, so seven placements to pick
// from; every shape and colour mine). Flat fills in woodland green, olive and near black, drawn on the skin under the eyes (the eyes stay
// ink on top). Eyes sit at (-0.06, 0.42) and (0.46, 0.42) in head units; the cap's edge at about -0.05.
const PG = '#3f5a2e';
const PK = '#1f2218';
const PO = '#7d8a52';
// A flat shape through points [x, y] in head units, its corners rounded off.
function blob(g, c, rx, ry, pts) {
  const P = pts.map(([x, y]) => [x * rx, y * ry]);
  g.fillStyle = c;
  g.beginPath();
  const m = (i) => [(P[i][0] + P[(i + 1) % P.length][0]) / 2, (P[i][1] + P[(i + 1) % P.length][1]) / 2];
  g.moveTo(...m(P.length - 1));
  for (let i = 0; i < P.length; i++) g.quadraticCurveTo(P[i][0], P[i][1], ...m(i));
  g.fill();
}
// A round-ended bar from a to b, w wide, in head units (w in pixels).
function bar(g, c, rx, ry, a, b, w) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(a[0] * rx, a[1] * ry);
  g.lineTo(b[0] * rx, b[1] * ry);
  g.stroke();
}
const PAINTS = [
  // 1 Cheek bars: two short bars under each eye, green over black.
  (g, rx, ry) => {
    for (const [x0, x1] of [[0.22, 0.78], [-0.34, 0.06]]) {
      bar(g, PG, rx, ry, [x0, 0.64], [x1, 0.62], 2);
      bar(g, PK, rx, ry, [x0 + 0.04, 0.8], [x1 - 0.02, 0.78], 1.6);
    }
  },
  // 2 Eye band: one olive band straight across the eyes, edge to edge, ragged at top and bottom.
  (g, rx, ry) => blob(g, PO, rx, ry, [[-1.2, 0.26], [-0.6, 0.22], [-0.1, 0.27], [0.4, 0.21], [1.2, 0.25], [1.2, 0.6], [0.6, 0.62], [0.15, 0.56], [-0.4, 0.63], [-1.2, 0.58]]),
  // 3 Forehead: two slanted stripes across the brow, between the cap and the eyes.
  (g, rx, ry) => {
    bar(g, PG, rx, ry, [-0.55, 0.06], [0.9, 0.0], 2);
    bar(g, PK, rx, ry, [-0.35, 0.2], [0.8, 0.16], 1.3);
  },
  // 4 Jaw: the lower face greened like a beard, a black wavy edge along its top.
  (g, rx, ry) => {
    blob(g, PG, rx, ry, [[-1.2, 0.72], [-0.6, 0.66], [-0.2, 0.74], [0.3, 0.64], [0.75, 0.72], [1.2, 0.62], [1.2, 1.3], [-1.2, 1.3]]);
    bar(g, PK, rx, ry, [-0.75, 0.7], [-0.3, 0.76], 1.2);
    bar(g, PK, rx, ry, [0.2, 0.68], [0.8, 0.74], 1.2);
  },
  // 5 One slash: a single bold stripe from the front of the brow, down between the eyes, across to the back of the jaw.
  (g, rx, ry) => {
    bar(g, PK, rx, ry, [0.75, 0.0], [0.2, 0.42], 2.6);
    bar(g, PK, rx, ry, [0.2, 0.42], [-0.6, 1.0], 2.6);
  },
  // 6 Claw lines: three finger lines down the front cheek, under the front eye to the jaw.
  (g, rx, ry) => {
    for (const [x, c] of [[0.3, PK], [0.55, PG], [0.8, PK]]) bar(g, c, rx, ry, [x, 0.58], [x - 0.06, 0.95], 1.4);
  },
  // 7 Blotches: an irregular two-tone camo pattern over the cheeks, nose and jaw, round the eyes.
  (g, rx, ry) => {
    // The front cheek's patch low and faint, clear of the front eye (Adrian, Dec 5).
    blob(g, 'rgba(63,90,46,.72)', rx, ry, [[0.24, 0.62], [0.5, 0.6], [0.78, 0.57], [0.88, 0.7], [0.6, 0.79], [0.3, 0.76]]);
    blob(g, 'rgba(31,34,24,.6)', rx, ry, [[0.54, 0.68], [0.68, 0.66], [0.72, 0.74], [0.57, 0.76]]);
    blob(g, PG, rx, ry, [[-0.9, 0.3], [-0.55, 0.22], [-0.4, 0.5], [-0.7, 0.7], [-1.0, 0.6]]);
    blob(g, PK, rx, ry, [[-0.45, 0.78], [-0.05, 0.74], [0.0, 0.98], [-0.4, 1.02]]);
    blob(g, PO, rx, ry, [[0.6, 0.08], [0.95, 0.04], [1.05, 0.22], [0.7, 0.24]]);
  },
];
// Adrian picked 7, the blotches (Dec 5).
let PAINT = 6;
// Picks the face paint (0-6): the head sprites are keyed without it, so set it before the first fight draws him.
export function setEmmanPaint(n) {
  PAINT = clamp(n | 0, 0, PAINTS.length - 1);
}
// The head at 0,0: pale, shaded toward the chin and under the peak, dark hair at the nape and a sideburn, a day's stubble on the jaw, eyes only
// (brows and mouth when he reacts), the cap.
function emmanHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  inked(g, '#3a2a1a', () => {
    g.moveTo(-rx * 0.3, -ry * 0.2);
    g.quadraticCurveTo(-rx * 1.16, -ry * 0.2, -rx * 1.08, ry * 0.42);
    g.lineTo(-rx * 0.92, ry * 0.3);
    g.lineTo(-rx * 0.82, ry * 0.5);
    g.quadraticCurveTo(-rx * 0.56, ry * 0.1, -rx * 0.3, -ry * 0.2);
    g.closePath();
  }, 1.2);
  g.beginPath();
  headPath(g, rx, ry);
  const sh = g.createRadialGradient(rx * 0.28, -ry * 0.2, 0, rx * 0.1, -ry * 0.05, rx * 1.35);
  sh.addColorStop(0, LOOK.skin[0]);
  sh.addColorStop(0.5, LOOK.skin[1]);
  sh.addColorStop(1, LOOK.skin[2]);
  g.fillStyle = sh;
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = 'rgba(70,60,50,.18)';
  g.beginPath();
  g.moveTo(-rx * 1.1, ry * 0.1);
  g.quadraticCurveTo(0, -ry * 0.1, rx * 1.1, ry * 0.02);
  g.lineTo(rx * 1.1, ry * 0.26);
  g.quadraticCurveTo(0, ry * 0.14, -rx * 1.1, ry * 0.4);
  g.closePath();
  g.fill();
  ell(g, 'rgba(90,80,70,.16)', -rx * 1.05, ry * 0.2, rx * 0.5, ry * 1.1);
  // Stubble: a grey-brown shadow round the jaw, flecked.
  g.fillStyle = 'rgba(70,56,44,.16)';
  g.beginPath();
  g.moveTo(-rx * 0.3, ry * 0.5);
  g.quadraticCurveTo(rx * 0.4, ry * 0.42, rx * 1.05, ry * 0.32);
  g.lineTo(rx * 1.1, ry * 1.2);
  g.lineTo(-rx * 0.4, ry * 1.2);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(50,38,28,.35)';
  for (let i = 0; i < 22; i++) {
    const u = ((i * 37) % 22) / 22;
    const v = ((i * 13) % 7) / 7;
    g.fillRect(lerp(-rx * 0.2, rx * 0.95, u), lerp(ry * 0.56, ry * 0.95, v) - u * ry * 0.12, 0.35, 0.35);
  }
  // No sideburn and no hair block on the face (Adrian, Dec 5: they read as a mark under the cap); his hair shows only past the head's back edge.
  // Weathered: a tan across the cheek.
  ell(g, 'rgba(190,100,60,.14)', rx * 0.55, ry * 0.36, rx * 0.3, ry * 0.12);
  // Camouflage face paint (Adrian, Dec 5): one of seven placements while he picks (`setEmmanPaint`).
  PAINTS[LOOK.paint ?? PAINT](g, rx, ry);
  if (WARM) ell(g, WARMC + '.32)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  brimShade(g, rx, ry);
  drawFace(g, face, blink, look);
  if (BOYNOW) (HATS[LOOK.hat] ?? cap)(g, rx, ry, ry / 12);
  else bearHead(g, rx, ry, ry / 12);
}
// The bear's head worn as a hat, head frame (front +x): its scalp over his skull and down the back of his head into the cape, two round
// ears, the upper muzzle out over his brow with its canines hanging just above his eyes, the black nose, the bear's own small eye. The fur
// is one soft mass (Adrian, Dec 5: no spiky fur), shaded, never tufted.
function bearHead(g, rx, ry, s) {
  const B = BEAR;
  // Ears first, behind the scalp's edge.
  for (const [x, y, k] of [[-0.5, -1.0, 0.95], [0.22, -1.12, 1]]) {
    inked(g, B.coat, () => g.ellipse(rx * x, ry * y, rx * 0.25 * k, ry * 0.23 * k, 0, 0, TAU), 1.4);
    ell(g, B.inner, rx * (x + 0.02), ry * (y + 0.03), rx * 0.13 * k, ry * 0.12 * k);
  }
  const scalp = () => {
    g.moveTo(-rx * 1.14, ry * 0.95);
    g.quadraticCurveTo(-rx * 1.28, -ry * 0.25, -rx * 0.72, -ry * 0.9);
    g.quadraticCurveTo(-rx * 0.1, -ry * 1.3, rx * 0.52, -ry * 1.0);
    g.quadraticCurveTo(rx * 0.95, -ry * 0.72, rx * 0.9, -ry * 0.12);
    g.lineTo(rx * 0.2, ry * 0.0);
    g.quadraticCurveTo(-rx * 0.6, -ry * 0.04, -rx * 0.78, ry * 0.4);
    g.quadraticCurveTo(-rx * 0.86, ry * 0.7, -rx * 0.82, ry * 1.0);
    g.closePath();
  };
  inked(g, B.coat, scalp, 1.7);
  g.save();
  g.beginPath();
  scalp();
  g.clip();
  // The far side and the nape in shade, a soft light over the crown, a few long smooth strokes of fur laid back.
  ell(g, 'rgba(20,10,4,.45)', -rx * 1.0, ry * 0.1, rx * 0.42, ry * 1.0);
  ell(g, 'rgba(255,225,180,.12)', rx * 0.1, -ry * 0.82, rx * 0.5, ry * 0.18, -0.15);
  g.strokeStyle = 'rgba(20,10,4,.35)';
  g.lineWidth = 0.6 * s;
  g.lineCap = 'round';
  for (const [x0, y0, x1, y1] of [[0.4, -0.86, -0.3, -0.7], [0.2, -0.6, -0.55, -0.3], [-0.2, -0.95, -0.8, -0.55], [-0.6, 0.0, -0.95, 0.6]]) {
    g.beginPath();
    g.moveTo(rx * x0, ry * y0);
    g.quadraticCurveTo(rx * ((x0 + x1) / 2), ry * ((y0 + y1) / 2 - 0.08), rx * x1, ry * y1);
    g.stroke();
  }
  g.restore();
  // Canines and incisors under the muzzle, over the eye line.
  for (const [x, len] of [[0.5, 4], [0.78, 1.6], [0.98, 1.6], [1.2, 3.6]]) {
    inked(g, B.claw, () => {
      g.moveTo(rx * x - 0.9 * s, ry * 0.08);
      g.lineTo(rx * x + 0.1 * s, ry * 0.08 + len * s);
      g.lineTo(rx * x + 0.9 * s, ry * 0.08);
      g.closePath();
    }, 0.6);
  }
  // The upper muzzle out over his brow: a blunt rounded snout, pale at its end.
  const muzzle = () => {
    g.moveTo(-rx * 0.05, -ry * 0.7);
    g.quadraticCurveTo(rx * 0.8, -ry * 0.78, rx * 1.38, -ry * 0.38);
    g.quadraticCurveTo(rx * 1.66, -ry * 0.18, rx * 1.52, ry * 0.08);
    g.quadraticCurveTo(rx * 0.9, ry * 0.16, rx * 0.25, ry * 0.12);
    g.quadraticCurveTo(-rx * 0.2, -ry * 0.12, -rx * 0.05, -ry * 0.7);
    g.closePath();
  };
  inked(g, B.coat, muzzle, 1.7);
  g.save();
  g.beginPath();
  muzzle();
  g.clip();
  ell(g, B.muzzle, rx * 1.28, -ry * 0.1, rx * 0.42, ry * 0.3, -0.2);
  ell(g, 'rgba(20,10,4,.4)', rx * 0.6, ry * 0.1, rx * 0.9, ry * 0.14);
  ell(g, 'rgba(255,225,180,.14)', rx * 0.7, -ry * 0.6, rx * 0.5, ry * 0.08, 0.1);
  g.restore();
  // The nose at the tip, lit; the mouth's line back from it.
  inked(g, B.nose, () => g.ellipse(rx * 1.52, -ry * 0.26, rx * 0.16, ry * 0.12, 0.3, 0, TAU), 0.8);
  ell(g, 'rgba(255,255,255,.35)', rx * 1.5, -ry * 0.3, rx * 0.05, ry * 0.03);
  line(g, 'rgba(20,10,4,.6)', 0.6 * s, rx * 1.5, -ry * 0.12, rx * 1.1, ry * 0.02);
  // The bear's eye under a heavy brow, small and dark, a glint.
  inked(g, B.coat, () => g.ellipse(rx * 0.42, -ry * 0.68, rx * 0.22, ry * 0.14, -0.15, 0, TAU), 1.1);
  ell(g, B.nose, rx * 0.46, -ry * 0.66, rx * 0.08, ry * 0.07);
  ell(g, 'rgba(255,255,255,.7)', rx * 0.49, -ry * 0.69, 0.4 * s, 0.4 * s);
}
// The bear's near foreleg over his near shoulder and down his chest to a paw with four cream claws. Hip frame drawn here (torso's).
function bearPaw(g, P, r) {
  const T = O.torso;
  const B = BEAR;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  const leg = () => {
    g.moveTo(-O.top * 0.4, -T - 2.4);
    g.quadraticCurveTo(O.top * 0.9, -T - 2.6, O.top * 1.2, -T * 0.72);
    g.quadraticCurveTo(O.top * 1.3, -T * 0.5, O.top * 1.05, -T * 0.42);
    g.lineTo(O.top * 0.2, -T * 0.46);
    g.quadraticCurveTo(O.top * 0.35, -T * 0.78, -O.top * 0.2, -T - 0.4);
    g.closePath();
  };
  inked(g, B.coat, leg, 1.4);
  g.save();
  g.beginPath();
  leg();
  g.clip();
  ell(g, 'rgba(255,225,180,.12)', O.top * 0.6, -T - 1.4, O.top * 0.7, 0.9, 0.2);
  ell(g, 'rgba(20,10,4,.35)', O.top * 0.4, -T * 0.5, O.top * 0.9, 1.2);
  g.restore();
  // Four claws curling out of the paw's foot.
  for (let k = 0; k < 4; k++) {
    const x = O.top * (0.3 + k * 0.24);
    inked(g, B.claw, () => {
      g.moveTo(x - 0.5, -T * 0.45);
      g.quadraticCurveTo(x + 0.3, -T * 0.45 + 2.2, x - 0.2, -T * 0.45 + 2.8);
      g.quadraticCurveTo(x + 0.9, -T * 0.45 + 1.6, x + 0.55, -T * 0.45);
      g.closePath();
    }, 0.5);
  }
  g.restore();
}
// The trappers' other hats (Dec 6), in head units like `cap`: the front is +x.
const HATS = {
  // A bush hat: a soft dome with a stitched band and a wide brim, drooping a little at back and front.
  boonie(g, rx, ry) {
    const c = LOOK.hatC;
    inked(g, c, () => {
      g.moveTo(-rx * 1.0, -ry * 0.2);
      g.bezierCurveTo(-rx * 1.04, -ry * 1.0, -rx * 0.4, -ry * 1.3, rx * 0.2, -ry * 1.26);
      g.bezierCurveTo(rx * 0.86, -ry * 1.22, rx * 1.04, -ry * 0.82, rx * 1.0, -ry * 0.26);
      g.quadraticCurveTo(0, -ry * 0.38, -rx * 1.0, -ry * 0.2);
      g.closePath();
    }, 1.6);
    ell(g, 'rgba(30,22,6,.28)', -rx * 0.7, -ry * 0.7, rx * 0.32, ry * 0.5);
    ell(g, 'rgba(255,240,200,.16)', rx * 0.35, -ry * 1.0, rx * 0.4, ry * 0.12, -0.1);
    // The dent along the top.
    g.strokeStyle = 'rgba(30,22,6,.45)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(-rx * 0.55, -ry * 1.12);
    g.quadraticCurveTo(0, -ry * 1.0, rx * 0.5, -ry * 1.12);
    g.stroke();
    inked(g, LOOK.bandC, () => {
      g.moveTo(-rx * 1.0, -ry * 0.22);
      g.quadraticCurveTo(0, -ry * 0.4, rx * 1.0, -ry * 0.28);
      g.lineTo(rx * 0.98, -ry * 0.48);
      g.quadraticCurveTo(0, -ry * 0.6, -rx * 0.99, -ry * 0.42);
      g.closePath();
    }, 0.9);
    // Two eyelets on the side.
    for (const x of [-0.1, 0.18]) ell(g, '#2a2418', rx * x, -ry * 0.72, 0.6, 0.6);
    inked(g, c, () => {
      g.moveTo(-rx * 1.6, ry * 0.06);
      g.quadraticCurveTo(-rx * 1.2, -ry * 0.34, 0, -ry * 0.36);
      g.quadraticCurveTo(rx * 1.3, -ry * 0.36, rx * 1.75, -ry * 0.02);
      g.quadraticCurveTo(rx * 1.6, ry * 0.12, rx * 1.3, ry * 0.02);
      g.quadraticCurveTo(0, -ry * 0.16, -rx * 1.3, ry * 0.1);
      g.quadraticCurveTo(-rx * 1.6, ry * 0.16, -rx * 1.6, ry * 0.06);
      g.closePath();
    }, 1.4);
    // Stitched rings round the brim, its underside dark.
    dash(g, 'rgba(255,240,200,.4)', 0.3, [0.6, 0.5], () => {
      g.moveTo(-rx * 1.45, ry * 0.02);
      g.quadraticCurveTo(0, -ry * 0.32, rx * 1.6, -ry * 0.04);
    });
    g.fillStyle = 'rgba(20,14,4,.35)';
    g.beginPath();
    g.moveTo(-rx * 1.3, ry * 0.1);
    g.quadraticCurveTo(0, -ry * 0.16, rx * 1.3, ry * 0.02);
    g.quadraticCurveTo(0, -ry * 0.04, -rx * 1.3, ry * 0.14);
    g.fill();
  },
  // A knit watch cap: a dome of ribbed wool and a rolled cuff.
  beanie(g, rx, ry) {
    const dome = () => {
      g.moveTo(-rx * 1.1, -ry * 0.08);
      g.bezierCurveTo(-rx * 1.16, -ry * 1.0, -rx * 0.5, -ry * 1.4, rx * 0.15, -ry * 1.34);
      g.bezierCurveTo(rx * 0.9, -ry * 1.26, rx * 1.14, -ry * 0.7, rx * 1.08, -ry * 0.14);
      g.quadraticCurveTo(0, -ry * 0.26, -rx * 1.1, -ry * 0.08);
      g.closePath();
    };
    inked(g, LOOK.hatC, dome, 1.6);
    g.save();
    g.beginPath();
    dome();
    g.clip();
    // Ribs: soft curved lines from the cuff to the crown.
    g.lineWidth = 0.45;
    for (let k = -5; k <= 5; k++) {
      g.strokeStyle = k % 2 ? 'rgba(0,0,0,.22)' : 'rgba(255,250,220,.08)';
      g.beginPath();
      g.moveTo(rx * k * 0.2, -ry * 0.3);
      g.quadraticCurveTo(rx * k * 0.2, -ry * 0.95, rx * 0.1, -ry * 1.34);
      g.stroke();
    }
    ell(g, 'rgba(0,0,0,.25)', -rx * 0.8, -ry * 0.6, rx * 0.4, ry * 0.7);
    ell(g, 'rgba(255,250,220,.12)', rx * 0.3, -ry * 1.05, rx * 0.4, ry * 0.14);
    g.restore();
    inked(g, LOOK.bandC, () => {
      g.moveTo(-rx * 1.12, -ry * 0.04);
      g.quadraticCurveTo(0, -ry * 0.22, rx * 1.1, -ry * 0.1);
      g.lineTo(rx * 1.06, -ry * 0.5);
      g.quadraticCurveTo(0, -ry * 0.64, -rx * 1.1, -ry * 0.46);
      g.closePath();
    }, 1.1);
    g.strokeStyle = 'rgba(0,0,0,.3)';
    g.lineWidth = 0.4;
    g.beginPath();
    for (let x = -rx; x < rx; x += 1.1) {
      g.moveTo(x, -ry * 0.12 + (x / rx) * ry * -0.03);
      g.lineTo(x, -ry * 0.5 + (x / rx) * ry * -0.03);
    }
    g.stroke();
  },
  // A camo head wrap pulled tight, knotted at the back, two tails hanging.
  wrap(g, rx, ry) {
    for (const [dx, len, w] of [[0, 1.1, 2.2], [0.25, 0.85, 1.8]]) {
      inked(g, LOOK.hatC, () => {
        g.moveTo(-rx * 1.05, -ry * 0.45);
        g.quadraticCurveTo(-rx * (1.45 + dx), ry * 0.0, -rx * (1.35 + dx), ry * len);
        g.lineTo(-rx * (1.35 + dx) + w, ry * len - 0.6);
        g.quadraticCurveTo(-rx * (1.2 + dx), -ry * 0.05, -rx * 0.92, -ry * 0.32);
        g.closePath();
      }, 1.1);
    }
    const dome = () => {
      g.moveTo(-rx * 1.1, ry * 0.05);
      g.bezierCurveTo(-rx * 1.14, -ry * 0.92, -rx * 0.5, -ry * 1.26, rx * 0.15, -ry * 1.2);
      g.bezierCurveTo(rx * 0.86, -ry * 1.14, rx * 1.08, -ry * 0.66, rx * 1.04, -ry * 0.14);
      g.quadraticCurveTo(0, -ry * 0.18, -rx * 1.1, ry * 0.05);
      g.closePath();
    };
    inked(g, LOOK.hatC, dome, 1.6);
    g.save();
    g.beginPath();
    dome();
    g.clip();
    for (const [x, y, a, b, c] of [[-0.6, -0.8, 0.35, 0.22, '#2c3a1e'], [0.3, -0.95, 0.3, 0.18, '#1f2218'], [0.65, -0.45, 0.25, 0.2, '#6e7a48'], [-0.2, -0.4, 0.3, 0.15, '#2c3a1e'], [-0.85, -0.25, 0.2, 0.2, '#6e7a48']]) ell(g, c, rx * x, ry * y, rx * a, ry * b, 0.4);
    // Folds where it's pulled tight.
    for (const k of [0.3, 0.55]) crease(g, -rx * 0.9, -ry * k, -rx * 0.3, -ry * (k + 0.2), rx * 0.6, -ry * (k + 0.1));
    g.restore();
    inked(g, LOOK.bandC, () => g.ellipse(-rx * 1.0, -ry * 0.42, rx * 0.22, ry * 0.18, 0.3, 0, TAU), 1);
  },
  // A patrol cap: a tall flat-topped crown in camo and a long bill.
  peak(g, rx, ry) {
    const crown = () => {
      g.moveTo(-rx * 1.06, -ry * 0.06);
      g.lineTo(-rx * 1.0, -ry * 1.24);
      g.quadraticCurveTo(-rx * 0.96, -ry * 1.4, -rx * 0.7, -ry * 1.4);
      g.lineTo(rx * 0.7, -ry * 1.36);
      g.quadraticCurveTo(rx * 0.95, -ry * 1.34, rx * 0.98, -ry * 1.16);
      g.lineTo(rx * 1.06, -ry * 0.14);
      g.quadraticCurveTo(0, -ry * 0.24, -rx * 1.06, -ry * 0.06);
      g.closePath();
    };
    inked(g, LOOK.hatC, crown, 1.6);
    g.save();
    g.beginPath();
    crown();
    g.clip();
    for (const [x, y, a, b, c] of [[-0.55, -1.0, 0.4, 0.2, LOOK.bandC], [0.4, -0.7, 0.35, 0.22, '#6a5a36'], [-0.2, -0.45, 0.3, 0.14, '#4a3e26'], [0.6, -1.2, 0.3, 0.14, LOOK.bandC], [-0.85, -0.5, 0.2, 0.25, '#6a5a36']]) ell(g, c, rx * x, ry * y, rx * a, ry * b, -0.3);
    ell(g, 'rgba(20,14,4,.25)', -rx * 0.85, -ry * 0.7, rx * 0.3, ry * 0.8);
    g.restore();
    dash(g, 'rgba(255,240,200,.35)', 0.3, [0.6, 0.5], () => {
      g.moveTo(-rx * 0.98, -ry * 1.18);
      g.lineTo(rx * 0.95, -ry * 1.14);
    });
    inked(g, '#5e5236', () => {
      g.moveTo(rx * 0.3, -ry * 0.18);
      g.quadraticCurveTo(rx * 1.5, -ry * 0.24, rx * 1.9, -ry * 0.0);
      g.quadraticCurveTo(rx * 1.3, ry * 0.08, rx * 0.35, -ry * 0.02);
      g.closePath();
    }, 1.6);
    ell(g, 'rgba(255,236,190,.16)', rx * 1.1, -ry * 0.13, rx * 0.5, ry * 0.03, -0.05);
  },
};

// The vest open over the shirt: canvas weave, a stitched side seam, folds, wear, a frayed hem; pockets with buttoned flaps, a cross-stitched
// patch; the axe's sling strap across the chest; the belt with its holes, keeper and prong; the knife in a stitched sheath; the spare trap on
// its chain (films; in a fight emmanOver draws it); the fur collar, two-toned and combed.
function emmanTorso(g, P, r, look, boy) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.beginPath();
  torsoPath(g);
  const fill = g.createLinearGradient(-6, -T - 2, 6, 3);
  fill.addColorStop(0, VEST.lit);
  fill.addColorStop(0.5, LOOK.shirt);
  fill.addColorStop(1, VEST.dark);
  g.fillStyle = fill;
  g.fill();
  g.save();
  g.clip();
  // Canvas weave.
  g.lineWidth = 0.25;
  g.strokeStyle = 'rgba(230,240,200,.07)';
  g.beginPath();
  for (let y = -T - 2; y < 3; y += 0.9) {
    g.moveTo(-O.bot - 1, y);
    g.lineTo(O.bot + 1, y + 0.3);
  }
  g.stroke();
  g.strokeStyle = 'rgba(0,10,0,.1)';
  g.beginPath();
  for (let x = -O.bot - 1; x < O.bot + 1; x += 0.9) {
    g.moveTo(x, -T - 2);
    g.lineTo(x - 0.3, 3);
  }
  g.stroke();
  if (VEST.camo) for (const [x, y, a, b, c] of [[-3, -9, 2.4, 1.4, '#36401f'], [1.5, -6, 2, 1.2, '#7a7048'], [-1.5, -3.5, 2.6, 1.1, '#2a3018'], [2.5, -11, 1.6, 1, '#7a7048'], [-4.5, -5, 1.4, 1.6, '#4a3a22']]) ell(g, c, x, y, a, b, 0.4);
  ell(g, LOOK.shade, -O.bot * 1.15, -T * 0.45, O.bot * 0.85, T * 0.85);
  ell(g, 'rgba(255,250,215,.13)', O.top * 0.55, -T * 0.72, 2.2, 3.4, 0.3);
  ell(g, 'rgba(10,12,8,.34)', 0.6, -T - 0.5, O.top * 1.7, 3.4);
  if (WARM) ell(g, WARMC + '.26)', 0, 1.5, O.bot * 1.3, 3);
  // The side seam, stitched.
  dash(g, VEST.thread, 0.35, [0.8, 0.7], () => {
    g.moveTo(-O.top + 1.2, -T * 0.6);
    g.quadraticCurveTo(-O.bot + 1.4, -T * 0.3, -O.bot + 1.6, 0.2);
  });
  // The shirt in the opening: worn khaki, lit down one side, a fold, three buttons.
  const shirt = () => {
    g.moveTo(O.top * 0.15, -T - 1);
    g.lineTo(O.top * 0.85, -T - 1);
    g.lineTo(O.bot * 0.85, 2);
    g.lineTo(O.bot * 0.2, 2);
    g.closePath();
  };
  g.fillStyle = LOOK.open;
  g.beginPath();
  shirt();
  g.fill();
  g.save();
  g.beginPath();
  shirt();
  g.clip();
  if (LOOK.check) {
    // A checked flannel.
    g.strokeStyle = 'rgba(20,10,6,.35)';
    g.lineWidth = 0.6;
    g.beginPath();
    for (let y = -T - 1; y < 3; y += 1.8) (g.moveTo(-1, y), g.lineTo(O.bot + 1, y));
    for (let x = -1; x < O.bot + 1; x += 1.8) (g.moveTo(x, -T - 1), g.lineTo(x, 3));
    g.stroke();
  }
  ell(g, 'rgba(60,50,20,.3)', O.top * 0.2, -T * 0.4, 1.4, T * 0.7);
  line(g, 'rgba(255,250,215,.35)', 0.5, O.top * 0.75, -T, O.bot * 0.75, 1);
  crease(g, O.top * 0.45, -T * 0.55, O.top * 0.6, -T * 0.45, O.bot * 0.55, -T * 0.3, 'rgba(60,50,20,.45)', 'rgba(255,250,215,.25)');
  g.restore();
  for (let k = 0; k < 3; k++) {
    const u = 0.22 + k * 0.26;
    ell(g, '#4a4126', lerp(O.top * 0.52, O.bot * 0.55, u), lerp(-T, 1.5, u), 0.45, 0.45);
  }
  g.strokeStyle = INK;
  g.lineWidth = 0.9;
  g.beginPath();
  shirt();
  g.stroke();
  // Folds at the belt and under the arm.
  const bend = clamp(P.lean, -0.6, 0.6) * 4;
  crease(g, -O.bot * 0.55, -4.4, -O.bot * 0.3, -3.4 + bend * 0.3, -O.bot * 0.05, -3.6 - bend * 0.2);
  crease(g, -O.top * 0.9, -T * 0.7, -O.top * 0.6, -T * 0.6 + bend * 0.2, -O.top * 0.3, -T * 0.55);
  // Wear: rubbed pale at the shoulder and hip, grimed at the belly, the hem darker and frayed.
  for (const [x, y, a, b] of [[-3.8, -10.5, 1.3, 0.7], [-5.2, -4, 0.9, 1.2]]) ell(g, 'rgba(230,240,200,.12)', x, y, a, b, 0.3);
  ell(g, 'rgba(20,24,8,.2)', -1, -1.6, 4, 1.4);
  g.fillStyle = 'rgba(10,18,6,.3)';
  g.fillRect(-O.bot - 1, -0.2, O.bot * 2 + 2, 3);
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // Frayed threads off the hem.
  g.lineCap = 'round';
  for (const [c, w] of [[INK, 0.9], ['#5a6a44', 0.4]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    let i = 0;
    for (let x = -O.bot + 0.6; x < O.bot * 0.1; x += 1.4) {
      const l = 0.8 + [0, 0.6, 0.2, 0.9][i++ % 4];
      g.moveTo(x, 1.2);
      g.lineTo(x - 0.2, 1.2 + l);
    }
    g.stroke();
  }
  // Pockets with buttoned flaps.
  for (const [x, y, w, h] of [[-O.bot * 0.75, -T * 0.42, 4.2, 4], [-O.top * 0.55, -T * 0.8, 3.4, 3]]) {
    inked(g, '#2c3f22', () => g.roundRect(x, y, w, h, 0.7), 0.8);
    dash(g, VEST.thread, 0.25, [0.5, 0.45], () => g.roundRect(x + 0.4, y + 0.4, w - 0.8, h - 0.8, 0.4));
    inked(g, '#33482a', () => {
      g.moveTo(x - 0.2, y);
      g.lineTo(x + w + 0.2, y);
      g.lineTo(x + w + 0.2, y + 1.4);
      g.quadraticCurveTo(x + w / 2, y + 2, x - 0.2, y + 1.4);
      g.closePath();
    }, 0.6);
    ell(g, '#c9b383', x + w / 2, y + 1.3, 0.45, 0.45);
  }
  // The patch, stitched round and crossed.
  const px = -O.bot * 0.1;
  const py = -T * 0.5;
  inked(g, '#8a5c2c', () => g.roundRect(px, py, 2.8, 3, 0.4), 0.7);
  dash(g, '#f0e0b0', 0.25, [0.4, 0.35], () => g.roundRect(px + 0.3, py + 0.3, 2.2, 2.4, 0.3));
  g.strokeStyle = '#f0e0b0';
  g.lineWidth = 0.4;
  g.beginPath();
  g.moveTo(px + 0.5, py + 0.5);
  g.lineTo(px + 2.3, py + 2.5);
  g.moveTo(px + 2.3, py + 0.5);
  g.lineTo(px + 0.5, py + 2.5);
  g.stroke();
  // The axe's sling strap, near shoulder to back hip, stitched, a brass ring at the chest (his trappers carry no axe).
  if (!boy) {
    for (const [c, w] of [[INK, 2.6], ['#5c3a1c', 1.7]]) line(g, c, w, O.top * 0.9, -T + 0.4, -O.bot * 0.9, -2.2);
    dash(g, 'rgba(255,220,170,.45)', 0.25, [0.6, 0.5], () => {
      g.moveTo(O.top * 0.9 - 0.4, -T + 0.2);
      g.lineTo(-O.bot * 0.9 - 0.3, -2.6);
    });
    g.strokeStyle = INK;
    g.lineWidth = 1.3;
    g.beginPath();
    g.arc(O.top * 0.25, -T * 0.7, 1, 0, TAU);
    g.stroke();
    g.strokeStyle = GOLD;
    g.lineWidth = 0.6;
    g.stroke();
  }
  // The belt in team colour: stitched edges, holes, a keeper, the buckle and its prong.
  inked(g, SCARF, () => g.roundRect(-O.bot - 0.3, -2.8, O.bot * 2 + 0.6, 2.5, 0.8), 1.1);
  line(g, SCARF_DARK, 0.5, -O.bot, -0.9, O.bot, -0.9);
  line(g, 'rgba(255,255,255,.18)', 0.4, -O.bot, -2.45, O.bot, -2.45);
  for (const x of [-1.6, -0.7]) ell(g, 'rgba(0,0,0,.55)', x, -1.6, 0.35, 0.35);
  inked(g, SCARF_DARK, () => g.roundRect(O.bot * 0.3 + 2.5, -3.1, 1, 3.1, 0.3), 0.5);
  inked(g, GOLD, () => g.roundRect(O.bot * 0.3, -3.1, 2.2, 3.1, 0.5), 0.8);
  inked(g, SCARF_DARK, () => g.roundRect(O.bot * 0.3 + 0.55, -2.45, 1.1, 1.8, 0.3), 0.4);
  line(g, '#8a5a14', 0.45, O.bot * 0.3 + 0.3, -1.55, O.bot * 0.3 + 1.6, -1.55);
  ell(g, 'rgba(255,255,240,.45)', O.bot * 0.3 + 0.5, -2.6, 0.5, 0.3);
  // The knife: a stitched sheath, a cord-wrapped handle, a brass guard and pommel.
  const kx = -O.bot * 0.85;
  inked(g, '#5c3417', () => g.roundRect(kx, -2.4, 2.2, 5.4, 0.7), 0.8);
  dash(g, 'rgba(255,220,170,.45)', 0.25, [0.5, 0.45], () => {
    g.moveTo(kx + 0.5, -2);
    g.lineTo(kx + 0.5, 2.6);
  });
  ell(g, 'rgba(255,230,190,.2)', kx + 1.5, 0.4, 0.4, 1.8);
  line(g, '#c9a24a', 0.9, kx + 0.2, -2.6, kx + 2, -2.6);
  for (const [c, w] of [[INK, 1.6], ['#3a2614', 0.9]]) line(g, c, w, kx + 1.1, -2.8, kx + 1.1, -4.6);
  for (const y of [-3.3, -4]) line(g, '#c9b383', 0.3, kx + 0.6, y, kx + 1.6, y - 0.3);
  ell(g, '#c9a24a', kx + 1.1, -4.9, 0.55, 0.45);
  if (!STAMP && !look.skin && !P.holdTrap) {
    // Films: the trap on its chain hanging toward the world's down, swung back by the walk.
    const a = P.lean - clamp((P.vx || 0) * 0.01, 0, 0.35);
    g.save();
    g.translate(...TRAP_PIN());
    hangTrap(g, [Math.sin(a), Math.cos(a)], false);
    g.restore();
  }
  if (look.holster) {
    g.save();
    g.translate(-O.bot * 0.15, -0.6);
    g.rotate(0.25);
    inked(g, '#e8dcbc', () => g.roundRect(-0.9, -3.4, 2.2, 3, 0.6), 0.8);
    inked(g, '#4a2e16', () => g.roundRect(-1.6, -1, 3.4, 6, 1), 1);
    dash(g, 'rgba(255,220,170,.5)', 0.3, [0.6, 0.5], () => g.roundRect(-1.1, -0.5, 2.4, 5, 0.7));
    g.restore();
  }
  // The fur collar: a dark underfur, lighter tips, combed strands.
  const collar = (lift) => {
    const n = 7;
    g.moveTo(-O.top - 1.8, -T + 1.6);
    for (let i = 0; i <= n; i++) {
      const x = lerp(-O.top - 1.8, O.top + 1.8, i / n);
      g.lineTo(x - 0.6, -T - 3.4 + (i % 2) * 1.2 + lift);
      g.lineTo(x + 0.4, -T - 1.2 + lift);
    }
    g.lineTo(O.top + 1.8, -T + 1.6);
    g.quadraticCurveTo(0, -T + 0.4, -O.top - 1.8, -T + 1.6);
    g.closePath();
  };
  if (LOOK.collar === 'none') {
    g.restore();
    return;
  }
  if (LOOK.collar === 'scarf') {
    // A cloth scarf wound round the neck, its end tucked in.
    inked(g, LOOK.scarfC, () => {
      g.moveTo(-O.top - 1.4, -T + 1.2);
      g.quadraticCurveTo(0, -T - 3.2, O.top + 1.4, -T + 0.8);
      g.quadraticCurveTo(O.top + 1.2, -T + 2.4, O.top * 0.4, -T + 3.4);
      g.quadraticCurveTo(-O.top * 0.4, -T + 2.2, -O.top - 1.4, -T + 1.2);
      g.closePath();
    }, 1.2);
    crease(g, -O.top, -T + 0.6, 0, -T - 1.4, O.top, -T + 0.2, 'rgba(20,10,4,.45)', 'rgba(255,240,210,.2)');
    g.restore();
    return;
  }
  const dk = LOOK.collar === 'furDark';
  inked(g, dk ? '#4a3c2e' : '#9a7240', () => collar(0), 1.2);
  g.fillStyle = dk ? '#7a6852' : '#d3aa70';
  g.beginPath();
  collar(0.9);
  g.fill();
  g.strokeStyle = 'rgba(80,52,20,.55)';
  g.lineWidth = 0.3;
  g.beginPath();
  for (let i = 0; i < 9; i++) {
    const x = lerp(-O.top - 1, O.top + 1, i / 8);
    g.moveTo(x, -T + 0.6);
    g.lineTo(x - 0.4, -T - 1.6 - (i % 2) * 0.6);
  }
  g.stroke();
  ell(g, 'rgba(255,240,210,.25)', O.top * 0.2, -T - 1.6, O.top * 0.8, 0.5);
  g.restore();
}
// Films and portraits (drawn whole, no frame-to-frame state): the axe still, the pelt swung back by the walk, its tail swaying slowly.
// Dec 16 (Adrian: "revamp both charaters similar to what we did on boss, just a small revamp, characteristics should stay"; then "give me
// a different more unique cape for emman ... the croc head thingy ... actually, do a bear instead"): a bearskin, his own bear's colours
// (fx.js BEAR_C). The hide down his back to mid-calf as his cape, its suede underside showing at the hem, behind the axe and fox pelt; the
// head worn as his hat (`bearHead`); a foreleg over his near shoulder, its paw on his chest (`bearPaw`). His trappers keep their hats and
// get none of it. Shapes, colours and length mine.
const BEAR = { coat: '#4b3121', dark: '#2a1a10', light: '#7d5a3c', muzzle: '#b39270', nose: '#17100b', claw: '#efe4c8', suede: '#8c6a48', suedeD: '#6a4c30', inner: '#6e4a34' };
const CAPE = { len: 8, flare: 0.35, col: { near: BEAR.coat, lining: BEAR.suede, liningD: BEAR.suedeD } };
function filmBack(g, P, r, t) {
  capeAtRest(g, P, r, CAPE);
  if (!P.axeIn) drawAxe(g, axeAt(r), P.lean - 1.0, false);
  const sw = clamp((P.vx || 0) * 0.002, 0, 0.3);
  const tail = clamp(-(P.vx || 0) * 0.03 + (P.air ? 0.3 : 0), -0.6, 0.6) + 0.1 * Math.sin(t * 1.7);
  drawPelt(g, peltAt(r), P.lean + sw, tail - P.lean - sw, false);
}
// A patch over each knee, stitched round and cross stitched.
function kneePatch(g, k, near) {
  inked(g, near ? '#8a7a4a' : '#6e623b', () => g.ellipse(k[0], k[1], 2.4, 2.2, 0, 0, TAU), 0.8);
  dash(g, 'rgba(240,224,176,.6)', 0.25, [0.45, 0.4], () => g.ellipse(k[0], k[1], 1.8, 1.6, 0, 0, TAU));
  g.strokeStyle = '#f0e0b0';
  g.lineWidth = 0.35;
  g.beginPath();
  g.moveTo(k[0] - 1, k[1] - 1);
  g.lineTo(k[0] + 1, k[1] + 1);
  g.moveTo(k[0] + 1, k[1] - 1);
  g.lineTo(k[0] - 1, k[1] + 1);
  g.stroke();
}
// A shirt sleeve from shoulder s to elbow j, rolled at the elbow: lit along the top, a crease at the inside, the roll a lighter band.
function sleeve(g, s, j, fill, near) {
  const len = Math.hypot(j[0] - s[0], j[1] - s[1]);
  tube(g, s, j, len, fill, 1.8);
  const a = angOf(s, j);
  const n = [-Math.sin(a), Math.cos(a)];
  const up = n[1] >= 0 ? [-n[0], -n[1]] : n;
  const w = (O.limbW + 1.8) / 2;
  line(g, near ? 'rgba(240,248,210,.28)' : 'rgba(240,248,210,.1)', 0.6, s[0] + up[0] * w * 0.5, s[1] + up[1] * w * 0.5, j[0] + up[0] * w * 0.5 - Math.cos(a) * 2, j[1] + up[1] * w * 0.5 - Math.sin(a) * 2);
  const m = [lerp(s[0], j[0], 0.55), lerp(s[1], j[1], 0.55)];
  line(g, 'rgba(8,16,4,.45)', 0.45, m[0] - up[0] * w * 0.8, m[1] - up[1] * w * 0.8, m[0] + Math.cos(a) * 1.2 - up[0] * w * 0.1, m[1] + Math.sin(a) * 1.2 - up[1] * w * 0.1);
  g.save();
  g.translate(j[0], j[1]);
  g.rotate(a);
  inked(g, near ? '#8a9764' : '#6a7549', () => g.roundRect(-2, -w - 0.4, 2.6, w * 2 + 0.8, 0.9), 0.7);
  line(g, 'rgba(20,30,10,.5)', 0.35, -0.7, -w, -0.7, w);
  g.restore();
}
// A laced hobnail boot: leather, a toe cap, a heel block, the laces crossed up the instep, nails along the sole.
function boot(g, a, ang, near) {
  const [L, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  inked(g, near ? BOOT.near : BOOT.far, () => {
    g.moveTo(-L * 0.3, h * 0.55);
    g.lineTo(L * 0.52, h * 0.55);
    g.quadraticCurveTo(L * 0.74, h * 0.55, L * 0.72, h * 0.02);
    g.quadraticCurveTo(L * 0.66, -h * 0.4, L * 0.22, -h * 0.5);
    g.lineTo(-L * 0.12, -h * 0.75);
    g.quadraticCurveTo(-L * 0.34, -h * 0.7, -L * 0.32, h * 0.05);
    g.closePath();
  }, 1.4);
  g.fillStyle = '#1a1009';
  g.fillRect(-L * 0.28, h * 0.32, L * 0.95, h * 0.22);
  g.fillStyle = '#22160c';
  g.fillRect(-L * 0.3, h * 0.2, L * 0.24, h * 0.34);
  g.fillStyle = 'rgba(200,205,212,.55)';
  for (let x = -L * 0.18; x < L * 0.62; x += L * 0.13) g.fillRect(x, h * 0.48, 0.4, 0.3);
  g.strokeStyle = near ? 'rgba(10,6,2,.6)' : 'rgba(0,0,0,.4)';
  g.lineWidth = 0.45;
  g.beginPath();
  g.moveTo(L * 0.42, -h * 0.34);
  g.quadraticCurveTo(L * 0.38, h * 0.1, L * 0.46, h * 0.3);
  g.stroke();
  for (const [c, w] of [['#1a1009', 0.5], ['#c9b383', 0.25]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    for (let k = 0; k < 3; k++) {
      const x = L * (0.02 + k * 0.1);
      const y = -h * (0.55 - k * 0.12);
      g.moveTo(x - 0.6, y - 0.5);
      g.lineTo(x + 0.6, y + 0.5);
      g.moveTo(x - 0.6, y + 0.5);
      g.lineTo(x + 0.6, y - 0.5);
    }
    g.stroke();
  }
  if (near) ell(g, BOOT.lit, L * 0.5, -h * 0.12, L * 0.14, h * 0.12, -0.3);
  if (WARM) {
    g.fillStyle = WARMC + '.5)';
    g.fillRect(-L * 0.2, h * 0.44, L * 0.8, h * 0.08);
  }
  g.restore();
}
// A leg in his trousers, bloused into the boot's laced shaft: lit down the front, a stitched side seam, the knee patch, a crease behind the knee.
function emmanLeg(g, hip, L, ang, near) {
  limb(g, O.limbW + 0.4, [hip, L.j, L.e], near);
  const at = (u) => [lerp(L.j[0], L.e[0], u), lerp(L.j[1], L.e[1], u)];
  const k = at(0.6);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // The boot's shaft first, so the trousers blouse over its top.
  const b0 = at(0.5);
  const an = angOf(L.j, L.e);
  const d = [Math.cos(an), Math.sin(an)];
  const n = [-d[1], d[0]];
  for (const [c, w] of [[INK, O.limbW + 3.6], [near ? BOOT.near : BOOT.far, O.limbW + 1.9]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(b0[0], b0[1]);
    g.lineTo(L.e[0], L.e[1]);
    g.stroke();
  }
  line(g, near ? BOOT.lit : 'rgba(255,225,180,.06)', 0.6, b0[0] + n[0] * 1.6 + d[0], b0[1] + n[1] * 1.6 + d[1], L.e[0] + n[0] * 1.4 - d[0], L.e[1] + n[1] * 1.4 - d[1]);
  if (near) {
    for (const [c, w] of [['#1a1009', 0.5], ['#c9b383', 0.25]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      for (let u = 0.66; u < 0.96; u += 0.1) {
        const p = at(u);
        const q = [p[0] - n[0] * 1.8, p[1] - n[1] * 1.8];
        g.moveTo(q[0] - d[0] * 0.6 - n[0] * 0.5, q[1] - d[1] * 0.6 - n[1] * 0.5);
        g.lineTo(q[0] + d[0] * 0.6 + n[0] * 0.5, q[1] + d[1] * 0.6 + n[1] * 0.5);
        g.moveTo(q[0] + d[0] * 0.6 - n[0] * 0.5, q[1] + d[1] * 0.6 - n[1] * 0.5);
        g.lineTo(q[0] - d[0] * 0.6 + n[0] * 0.5, q[1] - d[1] * 0.6 + n[1] * 0.5);
      }
      g.stroke();
    }
  }
  for (const [c, w] of [[INK, O.limbW + 4], [near ? LOOK.pants : LOOK.pantsFar, O.limbW + 2.2]]) {
    g.beginPath();
    g.moveTo(hip[0], hip[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(k[0], k[1]);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  }
  // Bloused over the boot top.
  const bl = at(0.6);
  inked(g, near ? LOOK.pants : LOOK.pantsFar, () => g.ellipse(bl[0], bl[1], (O.limbW + 3.4) / 2, 1.4, an + PI / 2, 0, TAU), 0.8);
  const lit = near ? 'rgba(230,240,200,.18)' : 'rgba(230,240,200,.07)';
  line(g, lit, 0.8, hip[0] + 1.6, hip[1] + 1, L.j[0] + 1.6, L.j[1] - 1);
  line(g, lit, 0.7, L.j[0] + 1.4, L.j[1] + 1.2, k[0] + 1.3, k[1] - 1.4);
  dash(g, near ? 'rgba(8,14,4,.45)' : 'rgba(0,0,0,.3)', 0.35, [0.8, 0.7], () => {
    g.moveTo(hip[0] - 1.8, hip[1] + 1);
    g.lineTo(L.j[0] - 1.8, L.j[1]);
    g.lineTo(k[0] - 1.6, k[1] - 0.6);
  });
  if (near) line(g, 'rgba(8,14,4,.5)', 0.5, L.j[0] - 1.6, L.j[1] + 0.6, L.j[0] - 0.4, L.j[1] + 1.6);
  kneePatch(g, L.j, near);
  boot(g, L.e, ang, near);
}
// The thrower's hatchet hung through a loop at the back of his belt, head up, mostly behind him: the blade pokes out behind the hip.
function beltHatchet(g, P, r) {
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.translate(-O.bot - 0.6, 9.2);
  g.rotate(PI + 0.18);
  g.scale(-1, 1);
  hatchet(g);
  g.restore();
}

function emmanBack(g, P, r, t, look, boy) {
  if (!boy && !STAMP) filmBack(g, P, r, t);
  const hs = P.hands || [];
  limb(g, O.limbW, [r.fS, r.farArm.j, r.farArm.e], false);
  sleeve(g, r.fS, r.farArm.j, LOOK.sleeveFar, false);
  const fa = angOf(r.farArm.j, r.farArm.e);
  if (P.horn) horn(g, r.farArm.e);
  // The trap or the nooses in his free hand.
  if (P.holdTrap) {
    const d = rot(0, 4.6, -fa + PI / 2);
    jawTrap(g, r.farArm.e[0] + d[0] * 0.4, r.farArm.e[1] + d[1] * 0.4 + 2.5, 0.2, 0.62, fa - PI / 2);
  }
  if (P.holdLoops) loops(g, r.farArm.e, P.holdLoops);
  hand(g, r.farArm.e, O.handR * 0.94, hs[1] || 'fist', fa, false);
  for (const i of [1, 0]) emmanLeg(g, r.hips[i], r.legs[i], P.feet[i].ang || 0, i === 0);
  if (!boy && !P.axeOut) beltHatchet(g, P, r);
  emmanTorso(g, P, r, look, boy);
  if (!boy) bearPaw(g, P, r);
}
// The near arm, and the hatchet in its fist while he winds up to throw it.
function emmanFront(g, r, shape, P) {
  limb(g, O.limbW, [r.nS, r.nearArm.j, r.nearArm.e], true);
  sleeve(g, r.nS, r.nearArm.j, LOOK.sleeve, true);
  const na = angOf(r.nearArm.j, r.nearArm.e);
  if (P?.holdAxe) {
    g.save();
    g.translate(r.nearArm.e[0], r.nearArm.e[1]);
    g.rotate(na - PI / 2 + P.holdAxe);
    hatchet(g);
    g.restore();
  }
  // A poster's felling axe in his hands (poster.js `axeIn`: [sling point, angle] in the body frame), off his back, under the near fist.
  if (P?.axeIn) drawAxe(g, P.axeIn[0], P.axeIn[1], false);
  // nearHand: a poster's own shape for the empty near hand (poster.js: a fist round the hatchet's haft).
  hand(g, r.nearArm.e, O.handR, P?.nearHand ?? shape, na, true);
}

const EMMAN_C = { id: 'em', back: emmanBack, front: emmanFront, head: emmanHead, state: emmanState, under: (g, P, r, o, dx, head) => emmanUnder(g, P, r, o, dx, head, false), over: emmanOver };
// His trappers (EMMAN_BOY, Nov 15): his cap, vest and trap, but no pelt, no felling axe and no belt hatchet, so on Area 5, where you're him, they
// never look like you.
// One config per trapper look (Dec 6), so each look's sprites are cached under its own id.
const BOY_CS = BOYS.map((_, k) => ({ id: k ? `eb${k}` : 'eb', back: (g, P, r, t, look) => emmanBack(g, P, r, t, look, true), front: emmanFront, head: emmanHead, under: (g, P, r, o, dx, head) => emmanUnder(g, P, r, o, dx, head, true), over: emmanOver }));
// In a fight, stamped from sprites like the Sniper (the pelt, axe, ties and trap live, on springs). look: { color, warm }.
export function stampEmman(g, o, look, gun, boy) {
  addEmmanStates();
  STAMP = true;
  try {
    if (!boy) stampSniper(g, o, { ...look, cape: 'none' }, gun, EMMAN_C);
    else {
      const k = boyOf(o);
      withBoy(k, () => stampSniper(g, o, { ...look, cape: 'none' }, gun, BOY_CS[k]));
    }
  } finally {
    STAMP = false;
  }
}
// Portraits and films.
export function emmanBody(g, o, bob, swing, air, look, reach, gun, draw, boy) {
  addEmmanStates();
  if (!boy) return sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach, gun, draw, EMMAN_C);
  const k = boyOf(o);
  withBoy(k, () => sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach, gun, draw, BOY_CS[k]));
}
