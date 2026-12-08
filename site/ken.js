// Ken the Trapper, reworked (Adrian picked look A "Trapper", Nov 15; sheet https://claude.ai/artifact/BuNte4qJxQfNztGSEebZFP): the Sniper's body
// (sniper.js) in a wide leather hat with a dented crown, a white feather and a band in team colour; a fringed buckskin jacket, laced front, a coil
// of rope and a powder horn; brown trousers, cream fur cuffs; the net rolled on his back (gone while his net's out, `skin`).
// His own poses: the Snare Net fling, and his boss kit's casts (the trip line he heaves for the rockslide, the bear net whirled overhead and
// heaved). Head pale and size the Sniper's (my defaults, his questions still open). Every pose, colour and timing here is mine, unconfirmed.
// Dec 5 detail pass (Adrian: "do the same" as Harry's Dec 4 pass: same clothes and styling, more decoration, better textures, physics; every
// detail and number mine, unseen): the feather and the net roll ride on springs, drawn live under his baked sprites (`kenUnder`); the net roll
// trails a loose corner with two lead sinkers that always hangs down. Elbow-length fringed sleeves, full trousers, moccasins.
import { O, STATES, SCARF, SCARF_DARK, WARM, WARMC, TAU, PI, INK, GOLD, clamp, lerp, smooth, win, add, stand, inked, limb, hand, tube, headPath, drawFace, torsoPath, angOf, stampSniper, sniperBody } from './sniper.js';
import { jawTrap } from './emman.js';

const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
const ramp = (t, a, e) => smooth(clamp((t - a) / e, 0, 1));
const KEN0 = { shirt: '#c88c50', sleeve: '#c88c50', sleeveFar: '#9e6a36', pants: '#5a3a20', pantsFar: '#42291a', shade: 'rgba(60,30,8,.3)' };
let KEN = KEN0;

// ---------- His poses ----------
// Snare Net: the net flung with the free hand, cocked behind the shoulder then whipped forward. k 0-1 through the 0.26 s throw.
function flingPose(k) {
  const P = stand();
  const cock = 1 - smooth(clamp(k / 0.35, 0, 1));
  const out = smooth(clamp((k - 0.2) / 0.4, 0, 1));
  P.arms[1] = [lerp(3.7, 1.5, out), 0.95];
  P.lean = 0.02 - 0.12 * cock + 0.26 * out;
  P.hy += 1.5 * out;
  P.feet[0] = { x: 4 + 5 * out, y: 0, ang: 0, st: out < 0.05 || out > 0.95 };
  P.hands = ['fist', out > 0.4 ? 'open' : 'fist'];
  P.face = 'effort';
  return P;
}
// Rockslide: both hands on the trip line, two heaves and a yank over the warning. u 0-1 through SLIDE_WARN.
function tugPose(u) {
  const t = 0.4 + u * 1.5;
  const P = stand(Math.sin(t * 2.6));
  const grab = ramp(t, 0.35, 0.25);
  const pull = Math.max(win(t, 0.82, 0.98, 0.1), win(t, 1.3, 1.46, 0.1));
  const yank = win(t, 1.66, 2.1, 0.1);
  const a = lerp(0.14, 2.15, grab) - 0.4 * pull - 0.5 * yank;
  const rch = lerp(0.84, 0.95, grab) - 0.22 * pull - 0.28 * yank;
  P.pist = [a, rch, -0.4];
  P.arms[1] = [a - 0.12, rch];
  P.lean = 0.02 + 0.06 * grab - 0.28 * pull - 0.42 * yank;
  P.hy += 1.5 * grab + 2 * pull + 3.5 * yank;
  P.feet[0] = { x: 4 + 5 * grab, y: 0, ang: 0, st: true };
  P.feet[1] = { x: -3 - 7 * yank, y: 0, ang: 0.3 * yank, st: yank < 0.05 };
  P.hands = ['fist', 'fist'];
  P.face = pull > 0.3 || yank > 0.3 ? 'effort' : 'focus';
  P.tilt = -0.08 * pull - 0.12 * yank;
  P.free = true;
  P.over = grab > 0.5;
  return P;
}
// The line goes slack all at once: he rocks back, arms flung up, then settles. u 0-1 over 0.6 s.
function slackPose(u) {
  const s = u * 0.6;
  const P = stand();
  const k = ramp(s, 0.15, 0.45);
  P.pist = [lerp(2.5, 0.32, k), 0.92, lerp(-0.6, 0.85, k)];
  P.arms[1] = [lerp(2.2, -0.04, k), 0.92];
  P.lean = lerp(-0.45, 0.02, ramp(s, 0, 0.35));
  P.hy += 3 * Math.exp(-s / 0.15);
  P.hands = k < 0.6 ? ['open', 'open'] : ['fist', 'fist'];
  P.face = 'grit';
  P.free = true;
  return P;
}
// Big Throw: the bear net whirled over his head on its rope, both fists up in front of his face (straight up they'd hide behind the
// big head), circling, knees bent, weight rocking. ph 0-1 round one turn.
function whirlPose(ph) {
  const a = ph * TAU;
  const P = stand();
  P.pist = [2.05 + 0.25 * Math.sin(a), 1, -0.5];
  P.arms[1] = [1.95 + 0.25 * Math.sin(a + 0.6), 1];
  P.lean = -0.03 + 0.06 * Math.sin(a);
  P.hy += 2;
  P.feet[1] = { x: -6, y: 0, ang: 0, st: true };
  P.hands = ['fist', 'fist'];
  P.face = 'effort';
  P.free = true;
  P.over = true;
  return P;
}
// The heave: cocked back, then both arms thrown up and forward, a step in. k 0-1 over 0.5 s.
function heavePose(k) {
  const P = stand();
  const out = smooth(clamp(k / 0.3, 0, 1));
  const back = smooth(clamp((k - 0.5) / 0.5, 0, 1));
  P.pist = [lerp(lerp(3.6, 2.05, out), 0.32, back), 0.95, lerp(-1, 0.85, back)];
  P.arms[1] = [lerp(lerp(3.5, 1.9, out), -0.04, back), 0.95];
  P.lean = lerp(-0.12 + 0.47 * out, 0.02, back);
  P.hy += 3 * out * (1 - back);
  P.feet[0] = { x: 4 + 7 * out * (1 - back), y: 0, ang: 0, st: false };
  P.hands = out > 0.3 && back < 0.6 ? ['open', 'open'] : ['fist', 'fist'];
  P.face = 'grit';
  P.free = true;
  P.over = out > 0.5 && back < 0.5;
  return P;
}
// Added to the shared body's states on first use: ken.js, sniper.js and heroes.js import each other, so not at load.
let added = false;
export function addKenStates() {
  if (added) return;
  added = true;
  Object.assign(STATES, {
  fling: [4, (i) => flingPose(i / 3)],
  tug: [12, (i) => tugPose(i / 12)],
  slack: [6, (i) => slackPose(i / 6)],
  whirl: [8, (i) => whirlPose(i / 8)],
  heave: [5, (i) => heavePose(i / 4)],
  });
}
// Which of his own poses now: his kit's casts first (o.kit from the room: { k, u }), then his Snare Net throw (o.netAgo in ms).
function kenState(o, L, n) {
  const kit = o.kit;
  if (kit) {
    if (kit.k === 'tug') return ['tug', Math.min(11, Math.floor(kit.u * 12))];
    if (kit.k === 'slack') return ['slack', Math.min(5, Math.floor(kit.u * 6))];
    if (kit.k === 'whirl') return n('whirl', (o.t ?? 0) / 420);
    if (kit.k === 'heave') return ['heave', Math.min(4, Math.floor(kit.u * 5))];
  }
  if ((o.netAgo ?? 1e9) < 260) return ['fling', Math.min(3, Math.floor(o.netAgo / 65))];
  return null;
}

// ---------- His things ----------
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
const HIDE0 = { lit: '#e0a868', dark: '#94622f', thread: 'rgba(255,232,190,.55)', seam: 'rgba(70,40,14,.55)', fringe: '#b07a42' };
let HIDE = HIDE0;
const BRASS = '#c9a24a';

// The white feather, its quill at 0,0 pointing up: split twice, barbed, a red-and-dark tip, a leather thong and a gold bead at the base.
function featherPaint(g) {
  const vane = () => {
    g.moveTo(0, 0);
    g.quadraticCurveTo(-2.7, -6, 0.4, -12.5);
    g.quadraticCurveTo(2.7, -6, 0, 0);
  };
  inked(g, '#f5f1e4', vane, 0.9);
  g.save();
  g.beginPath();
  vane();
  g.clip();
  g.strokeStyle = 'rgba(150,140,118,.45)';
  g.lineWidth = 0.3;
  g.beginPath();
  for (let y = -1.6; y > -11; y -= 1.05) {
    g.moveTo(0.1, y);
    g.lineTo(-2.2, y - 1.3);
    g.moveTo(0.2, y);
    g.lineTo(2.3, y - 1.1);
  }
  g.stroke();
  ell(g, 'rgba(120,110,90,.22)', 1.1, -6, 0.9, 5);
  line(g, 'rgba(255,255,255,.75)', 0.5, -1.3, -3, -1.5, -8);
  line(g, '#3a2418', 1.1, -2, -9.6, 2, -9.3);
  line(g, '#b9412a', 2.2, -2, -11.3, 2, -11);
  g.restore();
  // The splits in the vane.
  line(g, INK, 0.6, -1.9, -5.4, -0.5, -6.3);
  line(g, INK, 0.5, 1.9, -7.8, 0.6, -8.7);
  line(g, '#d8ccb0', 0.45, 0, 0.6, 0.3, -11.5);
  for (const [c, w] of [[INK, 1.6], ['#6e4622', 0.8]]) line(g, c, w, -0.9, -0.6, 0.9, -0.9);
  inked(g, GOLD, () => g.arc(0.1, -1.7, 0.75, 0, TAU), 0.5);
}
// Baked once for fights: the feather and the net roll (no gradients or long paths per frame).
const FS = 4;
const NR = 7.5;
const NW = NR * 2 + 4;
let FEATHER = null;
let NET = null;
function kenSprites() {
  if (FEATHER) return;
  FEATHER = document.createElement('canvas');
  FEATHER.width = 8 * FS;
  FEATHER.height = 16 * FS;
  const f = FEATHER.getContext('2d');
  f.scale(FS, FS);
  f.translate(4, 14.5);
  featherPaint(f);
  NET = document.createElement('canvas');
  NET.width = NET.height = NW * FS;
  const n = NET.getContext('2d');
  n.scale(FS, FS);
  n.translate(NW / 2, NW / 2);
  netPaint(n, NR);
}
// The feather where the hat holds it (head at 0,0), bent by `bend` (+ toward the front). live: from the sprite.
function featherAt(g, bend, live) {
  g.save();
  g.translate(-O.headRx * 0.6, -O.headRy * 0.32);
  g.rotate(-0.95 + bend);
  if (live) {
    kenSprites();
    g.drawImage(FEATHER, -4, -14.5, 8, 16);
  } else featherPaint(g);
  g.restore();
}
// The net rolled up, at 0,0, radius r: the rolled layers, the mesh with its knots, lead sinkers on the rim, a strap with a brass buckle.
function netPaint(g, r) {
  const roll = () => g.ellipse(0, 0, r, r * 0.9, 0, 0, TAU);
  inked(g, '#ddc48c', roll, 1.5);
  g.save();
  g.beginPath();
  roll();
  g.clip();
  ell(g, 'rgba(60,40,10,.22)', -r * 0.35, r * 0.3, r * 0.8, r * 0.6);
  ell(g, 'rgba(255,246,214,.3)', r * 0.35, -r * 0.4, r * 0.45, r * 0.25, -0.5);
  const sp = r * 0.55;
  g.strokeStyle = '#7a5f2e';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let k = -r * 2; k <= r * 2; k += sp) {
    g.moveTo(k - r, -r);
    g.lineTo(k + r, r);
    g.moveTo(k - r, r);
    g.lineTo(k + r, -r);
  }
  g.stroke();
  g.strokeStyle = 'rgba(255,240,200,.35)';
  g.lineWidth = 0.3;
  g.beginPath();
  for (let k = -r * 2; k <= r * 2; k += sp) {
    g.moveTo(k - r - 0.3, -r);
    g.lineTo(k + r - 0.3, r);
  }
  g.stroke();
  // A knot where each pair of cords crosses.
  g.fillStyle = 'rgba(90,64,26,.85)';
  for (let a = -r * 2; a <= r * 2; a += sp) {
    for (let b = -r * 2; b <= r * 2; b += sp) {
      const x = (a + b) / 2;
      const y = (b - a) / 2;
      if (Math.abs(x) < r && Math.abs(y) < r) g.fillRect(x - 0.35, y - 0.35, 0.7, 0.7);
    }
  }
  // The rolled layers, seen at the end.
  g.strokeStyle = 'rgba(90,66,30,.55)';
  g.lineWidth = 0.7;
  for (const [k, a0, a1] of [[0.66, 0.4, 4.4], [0.38, 2, 6.2], [0.15, 0, 4]]) {
    g.beginPath();
    g.ellipse(r * 0.05, 0, r * k, r * k * 0.9, 0, a0, a1);
    g.stroke();
  }
  g.restore();
  for (const a of [0.4, 2.3, 4.2]) {
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r * 0.9;
    inked(g, '#55585f', () => g.arc(x, y, Math.max(0.9, r * 0.17), 0, TAU), 0.6);
    ell(g, 'rgba(255,255,255,.35)', x - 0.3, y - 0.35, 0.4, 0.3);
  }
  // The strap round it, its brass buckle, a stitched edge.
  for (const [c, w] of [[INK, 2.6], ['#7a4c22', 1.6]]) line(g, c, w, -1.2, -r * 0.9, 1.2, r * 0.9);
  dash(g, 'rgba(255,220,170,.5)', 0.3, [0.6, 0.5], () => {
    g.moveTo(-1.5, -r * 0.8);
    g.lineTo(0.8, r * 0.8);
  });
  g.save();
  g.translate(-0.2, -r * 0.15);
  g.rotate(0.15);
  inked(g, BRASS, () => g.roundRect(-1.3, -1.1, 2.6, 2.2, 0.4), 0.6);
  inked(g, '#4a2e16', () => g.roundRect(-0.6, -0.5, 1.2, 1, 0.2), 0.3);
  g.restore();
}
// Where the roll sits on his back.
const netAt = (r) => add(r.sh, r.R(-O.top - 2.5, 4));
// The loose corner of net hung off the roll's low back edge (roll at x, y turned by ang), along d: a draped fold of mesh, a lead sinker
// at its point. (Rate round 1: the first one, two cords with rungs, read as a ladder or a cage.)
function netTail(g, x, y, ang, d) {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const A = [x + (-4.5 * c - 5 * s), y + (-4.5 * s + 5 * c)];
  const q = [-d[1], d[0]];
  const P = (u, w) => [A[0] + d[0] * 8 * u + q[0] * w, A[1] + d[1] * 8 * u + q[1] * w];
  const a = P(0, 2.8);
  const b = P(0, -2.8);
  const m1 = P(0.75, 2.8);
  const m2 = P(0.8, -2);
  const tip = P(1.15, 0.4);
  const lobe = () => {
    g.moveTo(a[0], a[1]);
    g.quadraticCurveTo(m1[0], m1[1], tip[0], tip[1]);
    g.quadraticCurveTo(m2[0], m2[1], b[0], b[1]);
    g.closePath();
  };
  g.beginPath();
  lobe();
  g.fillStyle = 'rgba(205,178,122,.9)';
  g.fill();
  g.save();
  g.clip();
  g.strokeStyle = 'rgba(110,85,40,.7)';
  g.lineWidth = 0.35;
  g.beginPath();
  for (let k = -3; k <= 3; k++) {
    for (const [w0, w1] of [[k * 1.6 - 4, k * 1.6 + 4], [k * 1.6 + 4, k * 1.6 - 4]]) {
      const p0 = P(0, w0);
      const p1 = P(1.2, w1);
      g.moveTo(p0[0], p0[1]);
      g.lineTo(p1[0], p1[1]);
    }
  }
  g.stroke();
  const sh = P(0.6, -1.4);
  ell(g, 'rgba(60,40,10,.25)', sh[0], sh[1], 1.6, 1.6);
  g.restore();
  g.beginPath();
  lobe();
  g.strokeStyle = INK;
  g.lineWidth = 0.8;
  g.lineJoin = 'round';
  g.stroke();
  for (const p of [tip]) {
    inked(g, '#55585f', () => g.arc(p[0], p[1], 0.95, 0, TAU), 0.6);
    ell(g, 'rgba(255,255,255,.35)', p[0] - 0.3, p[1] - 0.3, 0.35, 0.25);
  }
}
// The roll and its loose corner. live: the roll from its sprite.
function drawNet(g, x, y, ang, d, live) {
  netTail(g, x, y, ang, d);
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  if (live) {
    kenSprites();
    g.drawImage(NET, -NW / 2, -NW / 2, NW, NW);
  } else netPaint(g, NR);
  g.restore();
}

// ---------- The feather and the net roll on springs (Dec 5, Adrian: the same physics as Harry's rod; the numbers are mine) ----------
// Per player: the feather's bend (a light, springy damped spring: flat back on a sprint, flopped by a jump or a landing, standing up in free
// fall), the roll's give on his back (sinks as he's thrown up or lands, rides up in free fall, trails on the run), and the loose corner's
// swing (a pendulum in the world, so it keeps hanging down through flips and rolls).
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
    S = { t, x, y, vx: 0, vy: 0, fb: 0, fv: 0, nx: 0, nxv: 0, ny: 0, nyv: 0, th: 0, tv: 0 };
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
  const fq = clamp(0.00025 * (ay - GRAV) + 0.22 - 0.0013 * vx * f - 0.00012 * ax * f, -1.1, 0.45);
  const nyq = clamp(-0.0006 * ay, -1.5, 2.6);
  const nxq = clamp(-0.005 * vx * f - 0.0003 * ax * f, -1.8, 1.8);
  const n = Math.ceil(dt / (1 / 240));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    S.fv += (420 * (fq - S.fb) - 7 * S.fv) * h;
    S.fb += S.fv * h;
    S.nyv += (300 * (nyq - S.ny) - 11 * S.nyv) * h;
    S.ny += S.nyv * h;
    S.nxv += (300 * (nxq - S.nx) - 11 * S.nxv) * h;
    S.nx += S.nxv * h;
    S.tv += ((-(GRAV - ay) * Math.sin(S.th) - (ax + 1.2 * vx) * Math.cos(S.th)) / 11 - 1.6 * S.tv) * h;
    S.th = clamp(S.th + S.tv * h, -2.6, 2.6);
  }
  S.fb = clamp(S.fb, -1.3, 0.6);
  S.ny = clamp(S.ny, -2.5, 3.5);
  S.nx = clamp(S.nx, -2.5, 2.5);
  return S;
}
// Drawn live under his baked sprites each frame (sniper.js stampSniper, C.under), the frame already mirrored, flipped or rolled; head is
// where the head sprite goes ([x, y, tilt]), so the feather sits in the hat and the head covers its base.
function kenUnder(g, P, r, o, dx, head, boy) {
  const S = swayOf(o, r);
  if (!o.skin && !boy) {
    // The world's down, swung by the pendulum, carried into this frame.
    const m = g.getTransform();
    const det = m.a * m.d - m.b * m.c || 1;
    const wx = Math.sin(S.th);
    const wy = Math.cos(S.th);
    const lx = (m.d * wx - m.c * wy) / det;
    const ly = (-m.b * wx + m.a * wy) / det;
    const l = Math.hypot(lx, ly) || 1;
    const p = add(netAt(r), r.R(S.nx, S.ny));
    drawNet(g, p[0] + dx, p[1], P.lean + S.ny * 0.05, [lx / l, ly / l], true);
  }
  if (head && HAT.feather) {
    g.save();
    g.translate(head[0], head[1]);
    g.rotate(head[2]);
    featherAt(g, S.fb, true);
    g.restore();
  }
}

// ---------- His look ----------
// While stamping a fight's sprites the feather and the net roll are left out of the bake: kenUnder draws them live on their springs.
let STAMP = false;
// The hat (Dec 5, Adrian: the band red only, never team colour; more like a cowboy's): a tall crown pinched at the front with a crease down
// the top, sweat-darkened above the band; a red band stitched and knotted at the back; a wide brim curled up at the front and back, its
// curl's underside showing, stitched round, nicked at the front. The feather is drawn first, behind the crown (films; in a fight kenUnder
// draws it). Shapes and shades mine.
const BAND = '#b9412a';
const BAND_DARK = '#7a2418';
// His boys' looks (Dec 6, Adrian: "add variations, like the trappers; do well on each one's appearance"): five men, each his own hat,
// coat, skin, hair, neck and boots; which one by the man's id (`boyOf`). The first is the look they all had (Ken's buckskin without the
// net and horn). Hats: Ken's tall cowboy, a low flat-crowned black one, a fur cap with its flaps tied up, a knit watch cap. Coats: the
// fringed buckskin, a grey wool coat with toggles, a dark leather coat with a fur collar, a red check coat with a cartridge belt across,
// a sheepskin-collared suede. Every colour and shape mine, unseen.
const HAT0 = { kind: 'cowboy', crown: '#8a5c2c', brim: '#6e4622', band: BAND, bandDark: BAND_DARK, feather: true };
const HEAD0 = { skin: ['#f8d6b6', '#f0c4a0', '#bf8c66'], hair: '#5a3a1e', beard: 'rgba(120,80,50,.24)' };
const LEGS0 = { moc: ['#4a2f18', '#2e1d10'], fur: ['#e3d3b0', '#c6b590'] };
let HAT = HAT0;
let HEAD = HEAD0;
let LEGS = LEGS0;
// null: Ken's fringed, laced buckskin. Otherwise { kind: wool | leather | check | fleece, collar, scarf, belt }.
let COAT = null;
const BOYS = [
  { ken: KEN0, hide: HIDE0, hat: HAT0, head: HEAD0, legs: LEGS0, coat: null },
  {
    ken: { shirt: '#5e6a5a', sleeve: '#5e6a5a', sleeveFar: '#46503f', pants: '#3a3a40', pantsFar: '#2a2a30', shade: 'rgba(10,16,10,.34)' },
    hide: { lit: '#808c76', dark: '#3a4434', thread: 'rgba(220,222,200,.4)', seam: 'rgba(10,16,10,.5)', fringe: '#5e6a5a' },
    hat: { kind: 'flat', crown: '#2e2a28', brim: '#24201e', band: '#8e8a80', bandDark: '#55524c', feather: false },
    head: { skin: ['#e6b892', '#d2a078', '#966640'], hair: '#1e1610', beard: 'rgba(40,24,14,.3)' },
    legs: { moc: ['#2c2624', '#1a1614'], fur: ['#5e5852', '#46423e'] },
    coat: { kind: 'wool', collar: '#46503f', scarf: '#a03024' },
  },
  {
    ken: { shirt: '#6a4428', sleeve: '#6a4428', sleeveFar: '#4e301a', pants: '#4a4e5a', pantsFar: '#353844', shade: 'rgba(30,14,4,.36)' },
    hide: { lit: '#9a6a42', dark: '#3a2312', thread: 'rgba(240,210,170,.45)', seam: 'rgba(30,14,4,.5)', fringe: '#5a3a20' },
    hat: { kind: 'fur', crown: '#7a5a3a', brim: '#4a3420', band: '#a8845c', bandDark: '#3a2816', feather: false },
    head: { skin: ['#fadcc4', '#f2c8aa', '#c49274'], hair: '#a8582a', beard: 'rgba(176,92,40,.42)' },
    legs: LEGS0,
    coat: { kind: 'leather', collar: '#8a6a48' },
  },
  {
    ken: { shirt: '#7a2e26', sleeve: '#7a2e26', sleeveFar: '#5a2018', pants: '#4a3a2a', pantsFar: '#34281c', shade: 'rgba(30,6,4,.34)' },
    hide: { lit: '#a24a3a', dark: '#4a1a14', thread: 'rgba(240,200,180,.4)', seam: 'rgba(30,6,4,.5)', fringe: '#7a2e26' },
    hat: { kind: 'knit', crown: '#3e4a44', brim: '#2c3632', band: '#3e4a44', bandDark: '#222a26', feather: false },
    head: { skin: ['#eac29c', '#d8a87e', '#a2724c'], hair: '#3a2616', beard: 'rgba(60,36,20,.3)' },
    legs: { moc: ['#3a2a1c', '#241a10'], fur: ['#8a7a62', '#6a5c48'] },
    coat: { kind: 'check', collar: '#4a1a14', belt: true },
  },
  {
    ken: { shirt: '#a87a4c', sleeve: '#a87a4c', sleeveFar: '#7e5630', pants: '#3e3428', pantsFar: '#2c241c', shade: 'rgba(40,20,6,.32)' },
    hide: { lit: '#c8986a', dark: '#6e4a2a', thread: 'rgba(255,236,200,.5)', seam: 'rgba(60,34,12,.5)', fringe: '#8e6438' },
    hat: { kind: 'cowboy', crown: '#b8a27a', brim: '#9a8462', band: '#3a2a1e', bandDark: '#22180e', feather: false },
    head: { skin: ['#f2ceac', '#e2b490', '#b0805c'], hair: '#9a9690', beard: 'rgba(150,146,140,.55)' },
    legs: { moc: ['#3a2616', '#24180c'], fur: ['#ece2ca', '#cfc3a6'] },
    coat: { kind: 'fleece', collar: '#ece2ca' },
  },
];
// The range's three are ids 1-3, the Way Down's five hunters 4-8 (the camp's two side by side): neighbours never share a look.
const boyOf = (o) => (Math.abs(o.id ?? 0) + BOYS.length - 1) % BOYS.length;
function withBoy(k, fn) {
  const B = BOYS[k];
  [KEN, HIDE, HAT, HEAD, LEGS, COAT] = [B.ken, B.hide, B.hat, B.head, B.legs, B.coat];
  try {
    return fn();
  } finally {
    [KEN, HIDE, HAT, HEAD, LEGS, COAT] = [KEN0, HIDE0, HAT0, HEAD0, LEGS0, null];
  }
}
// The fur cap: a round crown of fur, a thick rolled band round it, an ear flap down at the back with its tie.
function furCap(g, rx, ry) {
  const dome = () => {
    g.moveTo(-rx * 1.08, -ry * 0.22);
    g.bezierCurveTo(-rx * 1.1, -ry * 1.45, rx * 1.05, -ry * 1.5, rx * 1.06, -ry * 0.22);
    g.closePath();
  };
  inked(g, HAT.crown, dome, 1.6);
  g.save();
  g.beginPath();
  dome();
  g.clip();
  ell(g, 'rgba(30,16,6,.35)', -rx * 0.8, -ry * 0.6, rx * 0.5, ry * 0.9);
  ell(g, 'rgba(255,230,190,.18)', rx * 0.35, -ry * 1.05, rx * 0.4, ry * 0.18, -0.2);
  g.strokeStyle = 'rgba(30,16,6,.4)';
  g.lineWidth = 0.4;
  g.beginPath();
  for (let k = 0; k < 9; k++) {
    const x = -rx * 0.9 + k * rx * 0.22;
    g.moveTo(x, -ry * 0.5);
    g.quadraticCurveTo(x + 0.6, -ry * 0.9, x + 0.2, -ry * 1.2);
  }
  g.stroke();
  g.restore();
  // The ear flap down at the back of the head, fur side out, tufted at its edge (the near one is up under the band, unseen).
  const flap = () => {
    g.moveTo(-rx * 1.16, -ry * 0.3);
    g.quadraticCurveTo(-rx * 1.34, ry * 0.2, -rx * 1.08, ry * 0.62);
    g.quadraticCurveTo(-rx * 0.78, ry * 0.7, -rx * 0.62, ry * 0.3);
    g.quadraticCurveTo(-rx * 0.6, -ry * 0.1, -rx * 0.7, -ry * 0.3);
    g.closePath();
  };
  inked(g, HAT.band, flap, 1.4);
  ell(g, 'rgba(40,24,10,.3)', -rx * 1.05, ry * 0.2, rx * 0.16, ry * 0.4);
  ell(g, 'rgba(255,240,210,.25)', -rx * 0.76, ry * 0.1, rx * 0.06, ry * 0.3);
  line(g, '#3a2414', 0.6, -rx * 0.95, ry * 0.62, -rx * 0.98, ry * 0.95);
  // The rolled fur band: tufted along both edges, lit on top.
  const band = () => g.roundRect(-rx * 1.18, -ry * 0.48, rx * 2.36, ry * 0.4, ry * 0.2);
  inked(g, HAT.band, band, 1.5);
  g.save();
  g.beginPath();
  band();
  g.clip();
  ell(g, 'rgba(255,240,210,.3)', rx * 0.2, -ry * 0.44, rx * 0.9, ry * 0.06);
  ell(g, 'rgba(40,24,10,.35)', 0, -ry * 0.08, rx * 1.2, ry * 0.08);
  g.strokeStyle = 'rgba(60,36,16,.55)';
  g.lineWidth = 0.4;
  g.beginPath();
  for (let x = -rx * 1.1; x < rx * 1.1; x += 1.3) {
    g.moveTo(x, -ry * 0.44);
    g.lineTo(x + 0.6, -ry * 0.12);
  }
  g.stroke();
  g.restore();
  g.strokeStyle = INK;
  g.lineWidth = 1.1;
  g.lineCap = 'round';
  g.beginPath();
  for (let x = -rx * 1.1; x <= rx * 1.1; x += 2) {
    g.moveTo(x, -ry * 0.1);
    g.lineTo(x + 0.4, -ry * 0.02);
  }
  g.stroke();
  g.strokeStyle = HAT.band;
  g.lineWidth = 0.6;
  g.stroke();
}
// The knit watch cap: a soft dome, its top creased over, a deep turned cuff ribbed up and down.
function knitCap(g, rx, ry) {
  const dome = () => {
    g.moveTo(-rx * 1.06, -ry * 0.2);
    g.bezierCurveTo(-rx * 1.1, -ry * 1.3, -rx * 0.2, -ry * 1.72, rx * 0.35, -ry * 1.5);
    g.quadraticCurveTo(rx * 1.1, -ry * 1.2, rx * 1.06, -ry * 0.2);
    g.closePath();
  };
  inked(g, HAT.crown, dome, 1.6);
  g.save();
  g.beginPath();
  dome();
  g.clip();
  ell(g, 'rgba(6,10,8,.32)', -rx * 0.85, -ry * 0.7, rx * 0.5, ry * 1);
  ell(g, 'rgba(230,240,230,.14)', rx * 0.3, -ry * 1.15, rx * 0.4, ry * 0.16, -0.3);
  g.strokeStyle = 'rgba(6,10,8,.28)';
  g.lineWidth = 0.35;
  g.beginPath();
  for (let k = 0; k < 8; k++) {
    const x = -rx * 0.85 + k * rx * 0.24;
    g.moveTo(x, -ry * 0.55);
    g.quadraticCurveTo(x * 0.7 + rx * 0.08, -ry * 1.1, rx * 0.2, -ry * 1.5);
  }
  g.stroke();
  g.restore();
  line(g, 'rgba(6,10,8,.5)', 0.6, -rx * 0.3, -ry * 1.48, rx * 0.5, -ry * 1.28);
  const cuff = () => g.roundRect(-rx * 1.12, -ry * 0.62, rx * 2.24, ry * 0.5, ry * 0.12);
  inked(g, HAT.brim, cuff, 1.5);
  g.save();
  g.beginPath();
  cuff();
  g.clip();
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = 0.45;
  g.beginPath();
  for (let x = -rx * 1.1; x < rx * 1.1; x += 1.1) {
    g.moveTo(x, -ry * 0.6);
    g.lineTo(x, -ry * 0.12);
  }
  g.stroke();
  ell(g, 'rgba(230,240,230,.16)', rx * 0.3, -ry * 0.56, rx * 0.7, ry * 0.05);
  g.restore();
}
// The low flat-crowned hat: straight sides, a flat top, a wide flat brim with a slight droop, a pale band.
function flatHat(g, rx, ry) {
  const crown = () => {
    g.moveTo(-rx * 0.86, -ry * 0.2);
    g.lineTo(-rx * 0.8, -ry * 1.22);
    g.quadraticCurveTo(0, -ry * 1.3, rx * 0.8, -ry * 1.22);
    g.lineTo(rx * 0.86, -ry * 0.2);
    g.closePath();
  };
  inked(g, HAT.crown, crown, 1.7);
  g.save();
  g.beginPath();
  crown();
  g.clip();
  ell(g, 'rgba(0,0,0,.35)', -rx * 0.8, -ry * 0.7, rx * 0.35, ry * 0.8);
  line(g, 'rgba(255,255,255,.16)', 0.7, -rx * 0.6, -ry * 1.18, rx * 0.7, -ry * 1.16);
  ell(g, 'rgba(255,255,255,.08)', rx * 0.45, -ry * 0.8, rx * 0.2, ry * 0.3);
  g.fillStyle = HAT.band;
  g.fillRect(-rx, -ry * 0.48, rx * 2, ry * 0.22);
  g.fillStyle = HAT.bandDark;
  g.fillRect(-rx, -ry * 0.3, rx * 2, ry * 0.05);
  g.restore();
  // Silver conchos on the band.
  for (const x of [-0.45, 0.15, 0.7]) inked(g, '#c8c6be', () => g.arc(rx * x, -ry * 0.37, 0.7, 0, TAU), 0.4);
  const brim = () => {
    g.moveTo(-rx * 1.85, -ry * 0.02);
    g.quadraticCurveTo(-rx * 1.2, -ry * 0.26, 0, -ry * 0.26);
    g.quadraticCurveTo(rx * 1.3, -ry * 0.26, rx * 1.95, -ry * 0.02);
    g.quadraticCurveTo(rx * 1.3, -ry * 0.08, 0, -ry * 0.08);
    g.quadraticCurveTo(-rx * 1.2, -ry * 0.08, -rx * 1.85, -ry * 0.02);
    g.closePath();
  };
  inked(g, HAT.brim, brim, 1.6);
  line(g, 'rgba(255,255,255,.14)', 0.5, -rx * 1.2, -ry * 0.22, rx * 1.4, -ry * 0.21);
}
function hat(g, rx, ry) {
  if (HAT.kind === 'fur') return furCap(g, rx, ry);
  if (HAT.kind === 'knit') return knitCap(g, rx, ry);
  if (HAT.kind === 'flat') return flatHat(g, rx, ry);
  if (!STAMP && HAT.feather) featherAt(g, 0, false);
  const crown = () => {
    g.moveTo(-rx * 0.9, -ry * 0.2);
    g.bezierCurveTo(-rx * 0.98, -ry * 0.9, -rx * 0.88, -ry * 1.5, -rx * 0.5, -ry * 1.6);
    g.quadraticCurveTo(-rx * 0.2, -ry * 1.66, 0, -ry * 1.46);
    g.quadraticCurveTo(rx * 0.18, -ry * 1.64, rx * 0.45, -ry * 1.58);
    g.bezierCurveTo(rx * 0.72, -ry * 1.52, rx * 0.66, -ry * 1.0, rx * 0.9, -ry * 0.2);
    g.closePath();
  };
  g.beginPath();
  crown();
  g.fillStyle = HAT.crown;
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(40,20,5,.3)', -rx * 0.92, -ry * 0.8, rx * 0.4, ry * 0.95);
  ell(g, 'rgba(255,230,180,.16)', rx * 0.3, -ry * 1.2, rx * 0.28, ry * 0.14, -0.2);
  // The crease down the top and the pinch at the front, each a dark crease with a lit edge.
  for (const [x0, y0, cx, cy, x1, y1] of [[0, -1.47, 0.04, -1.2, 0.02, -0.95], [0.55, -1.52, 0.5, -1.2, 0.62, -0.85], [-0.55, -1.58, -0.62, -1.3, -0.6, -1.05]]) {
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(40,20,5,.28)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(rx * x0, ry * y0);
    g.quadraticCurveTo(rx * cx, ry * cy, rx * x1, ry * y1);
    g.stroke();
    g.strokeStyle = 'rgba(255,226,170,.1)';
    g.lineWidth = 0.4;
    g.beginPath();
    g.moveTo(rx * x0 + 0.6, ry * y0);
    g.quadraticCurveTo(rx * cx + 0.6, ry * cy, rx * x1 + 0.6, ry * y1);
    g.stroke();
  }
  // The front face of the pinch in shadow; sweat darkening the leather above the band; scuffs.
  ell(g, 'rgba(40,20,5,.2)', rx * 0.82, -ry * 0.95, rx * 0.16, ry * 0.6);
  g.fillStyle = 'rgba(50,26,8,.25)';
  g.beginPath();
  g.moveTo(-rx * 1.1, -ry * 0.5);
  g.quadraticCurveTo(-rx * 0.5, -ry * 0.7, 0, -ry * 0.6);
  g.quadraticCurveTo(rx * 0.5, -ry * 0.74, rx * 1.1, -ry * 0.56);
  g.lineTo(rx * 1.1, -ry * 0.3);
  g.lineTo(-rx * 1.1, -ry * 0.3);
  g.closePath();
  g.fill();
  for (const [x, y, a] of [[0.6, -1.1, 0.4], [-0.35, -1.25, -0.3], [0.2, -0.85, 0.2]]) ell(g, 'rgba(255,230,190,.14)', rx * x, ry * y, 1.1, 0.5, a);
  // The band, red, stitched along both edges.
  g.fillStyle = HAT.band;
  g.fillRect(-rx * 1.1, -ry * 0.5, rx * 2.2, ry * 0.3);
  g.fillStyle = HAT.bandDark;
  g.fillRect(-rx * 1.1, -ry * 0.25, rx * 2.2, ry * 0.05);
  line(g, 'rgba(255,255,255,.2)', 0.4, -rx * 1.1, -ry * 0.48, rx * 1.1, -ry * 0.48);
  dash(g, 'rgba(255,230,210,.45)', 0.3, [0.7, 0.6], () => {
    g.moveTo(-rx * 1.1, -ry * 0.43);
    g.lineTo(rx * 1.1, -ry * 0.43);
    g.moveTo(-rx * 1.1, -ry * 0.29);
    g.lineTo(rx * 1.1, -ry * 0.29);
  });
  g.restore();
  g.beginPath();
  crown();
  g.strokeStyle = INK;
  g.lineWidth = 1.7;
  g.stroke();
  // The band's knot at the back, its two short tails just under the brim.
  // Short (rate round 3: long, they hung beside his face like a red strip).
  for (const [x1, y1] of [[-1.12, 0.12], [-1.0, 0.18]]) {
    for (const [c, w] of [[INK, 1.9], [HAT.band, 0.9]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-rx * 0.88, -ry * 0.34);
      g.quadraticCurveTo(-rx * 1.04, -ry * 0.1, rx * x1, ry * y1);
      g.stroke();
    }
  }
  inked(g, HAT.bandDark, () => g.ellipse(-rx * 0.9, -ry * 0.34, 1.3, 1, 0, 0, TAU), 0.7);
  // The brim: dipped at the middle, curled up at the front and the back.
  const brim = () => {
    g.moveTo(-rx * 1.78, -ry * 0.5);
    g.quadraticCurveTo(-rx * 1.45, -ry * 0.05, -rx * 0.8, -ry * 0.14);
    g.quadraticCurveTo(rx * 0.2, -ry * 0.26, rx * 1.2, -ry * 0.14);
    g.quadraticCurveTo(rx * 1.72, -ry * 0.06, rx * 1.85, -ry * 0.46);
    g.quadraticCurveTo(rx * 1.82, ry * 0.1, rx * 1.2, ry * 0.06);
    g.quadraticCurveTo(rx * 0.2, -ry * 0.04, -rx * 0.8, ry * 0.08);
    g.quadraticCurveTo(-rx * 1.75, ry * 0.14, -rx * 1.78, -ry * 0.5);
    g.closePath();
  };
  inked(g, HAT.brim, brim, 1.7);
  g.save();
  g.beginPath();
  brim();
  g.clip();
  // The underside of each curl, the underside along the lower edge, a stitched edge, the lit top.
  ell(g, 'rgba(30,14,4,.42)', rx * 1.72, -ry * 0.12, rx * 0.16, ry * 0.3, 0.3);
  ell(g, 'rgba(30,14,4,.42)', -rx * 1.64, -ry * 0.1, rx * 0.16, ry * 0.32, -0.3);
  g.fillStyle = 'rgba(30,14,4,.3)';
  g.beginPath();
  g.moveTo(-rx * 1.8, ry * 0.04);
  g.quadraticCurveTo(rx * 0.2, -ry * 0.12, rx * 1.9, ry * 0.0);
  g.lineTo(rx * 1.9, ry * 0.2);
  g.lineTo(-rx * 1.8, ry * 0.2);
  g.closePath();
  g.fill();
  dash(g, 'rgba(255,226,170,.45)', 0.3, [0.7, 0.6], () => {
    g.moveTo(-rx * 1.7, -ry * 0.42);
    g.quadraticCurveTo(-rx * 1.42, -ry * 0.04, -rx * 0.8, -ry * 0.1);
    g.quadraticCurveTo(rx * 0.2, -ry * 0.22, rx * 1.2, -ry * 0.1);
    g.quadraticCurveTo(rx * 1.68, -ry * 0.03, rx * 1.78, -ry * 0.38);
  });
  g.restore();
  line(g, 'rgba(255,230,180,.25)', 0.5, -rx * 0.5, -ry * 0.16, rx * 0.9, -ry * 0.17);
  // A nick out of the brim's front edge.
  line(g, INK, 0.9, rx * 1.4, ry * 0.04, rx * 1.36, -ry * 0.04);
}
// His jaw (Dec 5, /rate round 1): a faint stubble shade, no outline. Adrian turned down a short mustache (sad), thin tufts and a boxed beard;
// a rendered sheet of eight more showed every shaped beard on this head reads as a strap or a mask (the eyes sit close to the brim), so
// the stubble is my pick, unseen by him.
function beard(g, rx, ry) {
  g.save();
  g.beginPath();
  headPath(g, rx, ry);
  g.clip();
  g.fillStyle = HEAD.beard;
  g.beginPath();
  g.moveTo(-rx * 0.9, ry * 0.4);
  g.quadraticCurveTo(-rx * 0.3, ry * 0.95, rx * 0.15, ry * 0.86);
  g.quadraticCurveTo(rx * 0.6, ry * 0.78, rx * 0.95, ry * 0.55);
  g.lineTo(rx * 1.2, ry * 1.3);
  g.lineTo(-rx * 1.2, ry * 1.3);
  g.closePath();
  g.fill();
  g.restore();
}
// The head at 0,0: pale, shaded toward the chin and under the brim, brown hair at the nape, a short beard, eyes only (brows and mouth when he
// reacts), the hat.
function kenHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  inked(g, HEAD.hair, () => {
    g.moveTo(-rx * 0.2, -ry * 0.3);
    g.quadraticCurveTo(-rx * 1.18, -ry * 0.28, -rx * 1.1, ry * 0.55);
    g.lineTo(-rx * 0.95, ry * 0.36);
    g.lineTo(-rx * 0.88, ry * 0.64);
    g.lineTo(-rx * 0.72, ry * 0.4);
    g.quadraticCurveTo(-rx * 0.5, ry * 0.1, -rx * 0.2, -ry * 0.3);
    g.closePath();
  }, 1.3);
  line(g, 'rgba(255,220,170,.3)', 0.5, -rx * 0.9, -ry * 0.1, -rx * 1.02, ry * 0.4);
  g.beginPath();
  headPath(g, rx, ry);
  const sh = g.createRadialGradient(rx * 0.28, -ry * 0.2, 0, rx * 0.1, -ry * 0.05, rx * 1.35);
  sh.addColorStop(0, HEAD.skin[0]);
  sh.addColorStop(0.5, HEAD.skin[1]);
  sh.addColorStop(1, HEAD.skin[2]);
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
  // The hair showing at the back under the brim (no sideburn: Adrian, Dec 5, it sat over his back eye and read as a mark).
  g.fillStyle = HEAD.hair;
  g.fillRect(-rx * 1.1, -ry * 0.1, rx * 0.35, ry * 0.4);
  // Weathered: a tan across the cheek.
  ell(g, 'rgba(190,100,60,.14)', rx * 0.55, ry * 0.42, rx * 0.3, ry * 0.12);
  if (WARM) ell(g, WARMC + '.32)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  beard(g, rx, ry);
  drawFace(g, face, blink, look);
  hat(g, rx, ry);
}

function kenTorso(g, P, r, t, holster, boy) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.beginPath();
  torsoPath(g);
  const fill = g.createLinearGradient(-6, -T - 2, 6, 3);
  fill.addColorStop(0, HIDE.lit);
  fill.addColorStop(0.5, KEN.shirt);
  fill.addColorStop(1, HIDE.dark);
  g.fillStyle = fill;
  g.fill();
  g.save();
  g.clip();
  ell(g, KEN.shade, -O.bot * 1.15, -T * 0.45, O.bot * 0.85, T * 0.85);
  ell(g, 'rgba(255,250,215,.13)', O.top * 0.55, -T * 0.72, 2.2, 3.4, 0.3);
  ell(g, 'rgba(10,12,8,.34)', 0.6, -T - 0.5, O.top * 1.7, 3.4);
  // The check coat's weave: broad dark bands both ways, a thin pale line between.
  if (COAT?.kind === 'check') {
    g.fillStyle = 'rgba(16,8,8,.36)';
    for (let x = -O.bot - 3; x < O.top + 4; x += 3.6) g.fillRect(x, -T - 3, 1.8, T + 8);
    for (let y = -T - 2; y < 4; y += 3.6) g.fillRect(-O.bot - 4, y, O.top + O.bot + 8, 1.8);
    g.fillStyle = 'rgba(240,200,170,.12)';
    for (let x = -O.bot - 1.2; x < O.top + 4; x += 3.6) g.fillRect(x, -T - 3, 0.35, T + 8);
  }
  // The yoke, a darker panel of hide over the shoulders, stitched along its edge.
  g.fillStyle = 'rgba(120,70,30,.3)';
  g.beginPath();
  g.moveTo(-O.top - 2, -T - 2);
  g.lineTo(O.top + 2, -T - 2);
  g.lineTo(O.top + 2, -T * 0.72);
  g.quadraticCurveTo(0, -T * 0.6, -O.top - 2, -T * 0.66);
  g.closePath();
  g.fill();
  dash(g, HIDE.thread, 0.35, [0.8, 0.7], () => {
    g.moveTo(-O.top - 1, -T * 0.7);
    g.quadraticCurveTo(0, -T * 0.66, O.top + 1, -T * 0.77);
  });
  // The side seam, stitched; folds at the belt and under the arm, each a crease and a lit edge.
  dash(g, HIDE.thread, 0.35, [0.8, 0.7], () => {
    g.moveTo(-O.top + 1.2, -T * 0.6);
    g.quadraticCurveTo(-O.bot + 1.4, -T * 0.3, -O.bot + 1.6, 0.2);
  });
  const bend = clamp(P.lean, -0.6, 0.6) * 4;
  g.lineCap = 'round';
  for (const [x0, y0, cx, cy, x1, y1] of [[-O.bot * 0.55, -4.4, -O.bot * 0.3, -3.4 + bend * 0.3, -O.bot * 0.05, -3.6 - bend * 0.2], [O.top * 0.8, -T * 0.68, O.top * 0.45, -T * 0.58 + bend * 0.2, O.top * 0.15, -T * 0.52], [O.bot * 0.75, -5, O.bot * 0.95, -4 + bend * 0.2, O.bot * 1.05, -4.6]]) {
    g.strokeStyle = 'rgba(20,14,6,.4)';
    g.lineWidth = 0.55;
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo(cx, cy, x1, y1);
    g.stroke();
    g.strokeStyle = 'rgba(255,232,190,.2)';
    g.lineWidth = 0.4;
    g.beginPath();
    g.moveTo(x0, y0 - 0.6);
    g.quadraticCurveTo(cx, cy - 0.6, x1, y1 - 0.6);
    g.stroke();
  }
  // Worn pale where it rubs, grimed at the belly, the hem turned and stitched.
  for (const [x, y, a, b] of [[3.6, -9.5, 1.2, 0.7], [-3, -6, 1, 1.4], [5.2, -3.6, 0.8, 0.6]]) ell(g, 'rgba(255,236,200,.15)', x, y, a, b, 0.3);
  ell(g, 'rgba(60,34,10,.18)', 1, -1.6, 5, 1.6);
  g.fillStyle = 'rgba(90,52,20,.32)';
  g.fillRect(-O.bot - 1, -0.3, O.bot * 2 + 2, 3);
  dash(g, HIDE.thread, 0.35, [0.8, 0.7], () => {
    g.moveTo(-O.bot, 0.3);
    g.quadraticCurveTo(0, 1.5, O.bot, 0.3);
  });
  if (WARM) ell(g, WARMC + '.26)', 0, 1.5, O.bot * 1.3, 3);
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // Laced front: the placket, grommets either side, the thong crossed between them.
  const a = [O.top * 0.45, -T + 1.2];
  const b = [O.bot * 0.5, -3];
  const plain = COAT && COAT.kind !== 'fleece';
  if (plain) coatFront(g, P, a, b, T);
  else {
  for (const [c, w] of [['rgba(70,40,14,.6)', 1.6], ['#a8743c', 0.7]]) line(g, c, w, a[0], a[1], b[0], b[1]);
  for (let k = 1; k < 5; k++) {
    const p = [lerp(a[0], b[0], k / 5), lerp(a[1], b[1], k / 5)];
    for (const dx of [-1.1, 1.1]) ell(g, 'rgba(30,18,8,.8)', p[0] + dx, p[1], 0.35, 0.35);
  }
  for (const [c, w] of [['#2a180a', 0.75], ['rgba(240,214,170,.7)', 0.3]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    for (let k = 1; k < 5; k++) {
      const p = [lerp(a[0], b[0], k / 5), lerp(a[1], b[1], k / 5)];
      g.moveTo(p[0] - 1, p[1] - 0.6);
      g.lineTo(p[0] + 1, p[1] + 0.6);
      g.moveTo(p[0] - 1, p[1] + 0.6);
      g.lineTo(p[0] + 1, p[1] - 0.6);
    }
    g.stroke();
  }
  }
  // Yoke seam with its fringe, and fringe along the hem, both swaying with him: inked, each strand a little different, knotted at the tip.
  const sway = Math.sin(t * (P.vx ? 11 : 2)) * (P.vx ? 0.5 : 0.15) - (P.vx || 0) * 0.006;
  if (!plain) {
  g.strokeStyle = '#7a4c22';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(-O.top - 0.6, -T * 0.66);
  g.quadraticCurveTo(0, -T * 0.6, O.top + 0.4, -T * 0.72);
  g.stroke();
  for (const [c, w] of [['rgba(40,22,8,.7)', 1], [HIDE.fringe, 0.55]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    let i = 0;
    for (let x = -O.top; x <= O.top; x += 1.2) {
      const y = -T * 0.64 + (x / O.top) * -0.6;
      const l = 1.6 + (i++ % 3) * 0.3;
      g.moveTo(x, y);
      g.lineTo(x + sway, y + l);
    }
    g.stroke();
  }
  for (const [c, w] of [[INK, 1.5], [HIDE.fringe, 0.7]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    let i = 0;
    for (let x = -O.bot + 0.4; x <= O.bot - 0.4; x += 1.25) {
      const l = 2.6 + [0, 0.5, 0.2, 0.7][i++ % 4];
      g.moveTo(x, 1.4);
      g.lineTo(x + sway * 1.6, 1.4 + l);
    }
    g.stroke();
  }
  g.fillStyle = '#5a3818';
  {
    let i = 0;
    for (let x = -O.bot + 0.4; x <= O.bot - 0.4; x += 1.25) {
      const l = 2.6 + [0, 0.5, 0.2, 0.7][i % 4];
      if (i++ % 2 === 0) g.fillRect(x + sway * 1.6 * (l - 0.6) / l - 0.3, 1.4 + l - 0.9, 0.6, 0.6);
    }
  }
  }
  if (COAT) coatCollar(g, T);
  // The belt in team colour: stitched edges, holes, a keeper, the buckle (gold for him, plain iron for his boys) with its prong.
  inked(g, SCARF, () => g.roundRect(-O.bot - 0.3, -2.8, O.bot * 2 + 0.6, 2.5, 0.8), 1.1);
  line(g, SCARF_DARK, 0.5, -O.bot, -0.9, O.bot, -0.9);
  line(g, 'rgba(255,255,255,.18)', 0.4, -O.bot, -2.45, O.bot, -2.45);
  for (const x of [0.2, 1.1]) ell(g, 'rgba(0,0,0,.55)', x, -1.6, 0.35, 0.35);
  inked(g, SCARF_DARK, () => g.roundRect(O.bot * 0.3 + 2.5, -3.1, 1, 3.1, 0.3), 0.5);
  inked(g, boy ? '#7c7a74' : GOLD, () => g.roundRect(O.bot * 0.3, -3.1, 2.2, 3.1, 0.5), 0.8);
  inked(g, SCARF_DARK, () => g.roundRect(O.bot * 0.3 + 0.55, -2.45, 1.1, 1.8, 0.3), 0.4);
  line(g, boy ? '#4a4844' : '#8a5a14', 0.45, O.bot * 0.3 + 0.3, -1.55, O.bot * 0.3 + 1.6, -1.55);
  ell(g, 'rgba(255,255,240,.45)', O.bot * 0.3 + 0.5, -2.6, 0.5, 0.3);
  // The lace's bow over the belt, its two ends hanging.
  if (!plain) for (const [c, w] of [['#3a2412', 0.6], ['rgba(230,200,150,.55)', 0.25]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.ellipse(b[0] - 0.9, b[1], 0.9, 0.5, 0.3, 0, TAU);
    g.moveTo(b[0], b[1]);
    g.lineTo(b[0] - 0.5, b[1] + 2.4);
    g.moveTo(b[0], b[1]);
    g.lineTo(b[0] + 0.6, b[1] + 2.1);
    g.stroke();
  }
  // A coil of rope at the back hip, tied to the belt by a thong: laid strands, lit along its top (no hanging end: rate round 1, it read as a letter P).
  line(g, '#4a2e16', 0.6, -O.bot * 0.75, -1.4, -O.bot * 0.75, 0.2);
  for (let i = 0; i < 3; i++) {
    const cy = 0.4 + i * 0.8;
    g.strokeStyle = INK;
    g.lineWidth = 2.2;
    g.beginPath();
    g.ellipse(-O.bot * 0.75, cy, 2.1, 1.3, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = '#d8c08a';
    g.lineWidth = 1;
    g.stroke();
    g.strokeStyle = 'rgba(110,80,40,.75)';
    g.lineWidth = 0.3;
    g.beginPath();
    for (let k = 0; k < 7; k++) {
      const an = (k / 7) * TAU;
      const x = -O.bot * 0.75 + Math.cos(an) * 2.1;
      const y = cy + Math.sin(an) * 1.3;
      g.moveTo(x - 0.35, y - 0.35);
      g.lineTo(x + 0.35, y + 0.35);
    }
    g.stroke();
  }
  line(g, 'rgba(255,248,220,.5)', 0.35, -O.bot * 0.75 - 1.4, -0.5, -O.bot * 0.75 + 0.8, -0.8);
  // His boys hang a small jaw trap off the belt where his horn is (Adrian, Nov 6).
  if (COAT?.belt) cartridgeBelt(g, T);
  if (boy) jawTrap(g, O.bot * 0.6, 2.2, 0, 0.36, 0.15);
  else {
    // The powder horn on its cord: shaded toward the tip, two carved rings, a brass cap at the mouth, a wooden stopper.
    const horn = () => {
      g.moveTo(O.bot * 0.62, -1.4);
      g.quadraticCurveTo(O.bot * 1.15, -0.6, O.bot * 0.85, 3.6);
      g.quadraticCurveTo(O.bot * 0.7, 0.6, O.bot * 0.3, 0);
      g.closePath();
    };
    line(g, '#4a2e16', 0.5, O.bot * 0.32, -0.2, O.bot * 0.4, -2.6);
    inked(g, '#efe2c4', horn, 0.9);
    g.save();
    g.beginPath();
    horn();
    g.clip();
    ell(g, 'rgba(120,90,50,.4)', O.bot * 0.9, 3, 1.4, 1.8);
    ell(g, 'rgba(60,40,20,.6)', O.bot * 0.85, 3.6, 0.8, 0.9);
    line(g, 'rgba(255,255,255,.55)', 0.4, O.bot * 0.75, -0.7, O.bot * 0.92, 1.4);
    line(g, 'rgba(90,60,30,.7)', 0.5, 4.4, 1.3, 6.5, 1.1);
    line(g, 'rgba(90,60,30,.7)', 0.5, 5.1, 2.7, 6.2, 2.6);
    g.restore();
    for (const [c, w] of [[INK, 2.2], [BRASS, 1.1]]) line(g, c, w, O.bot * 0.62, -1.4, O.bot * 0.3, 0);
    inked(g, '#6a4524', () => g.arc(O.bot * 0.85, 3.8, 0.6, 0, TAU), 0.5);
  }
  // The pistol rides in a holster on the hip when it isn't in his hand.
  if (holster) {
    g.save();
    g.translate(-O.bot * 0.15, -0.6);
    g.rotate(0.25);
    inked(g, '#e8dcbc', () => g.roundRect(-0.9, -3.4, 2.2, 3, 0.6), 0.8);
    inked(g, '#4a2e16', () => g.roundRect(-1.6, -1, 3.4, 6, 1), 1);
    dash(g, 'rgba(255,220,170,.5)', 0.3, [0.6, 0.5], () => g.roundRect(-1.1, -0.5, 2.4, 5, 0.7));
    g.restore();
  }
  g.restore();
}
// A coat's front (his boys' coats, Dec 6): the overlap down the front, and toggles (wool), buttons (check) or brass studs (leather).
function coatFront(g, P, a, b, T) {
  for (const [c, w] of [['rgba(0,0,0,.4)', 1.2], ['rgba(255,240,220,.14)', 0.4]]) line(g, c, w, a[0] - 0.3, a[1], b[0] - 0.3, b[1] + 3);
  for (let k = 1; k < 5; k++) {
    const p = [lerp(a[0], b[0], k / 5), lerp(a[1], b[1], k / 5)];
    if (COAT.kind === 'wool') {
      inked(g, '#d8ccb0', () => g.roundRect(p[0] - 1.4, p[1] - 0.45, 2.8, 0.9, 0.45), 0.5);
      line(g, '#2a2018', 0.4, p[0] - 1.8, p[1], p[0] - 1.2, p[1]);
    } else inked(g, COAT.kind === 'leather' ? BRASS : '#2a1c14', () => g.arc(p[0] + 0.6, p[1], 0.6, 0, TAU), 0.4);
  }
  // A pocket flap low on the front.
  inked(g, HIDE.dark, () => g.roundRect(-O.bot * 0.65, -6.2, 4, 1.6, 0.4), 0.6);
  line(g, 'rgba(255,240,220,.18)', 0.35, -O.bot * 0.6, -6, -O.bot * 0.6 + 3.4, -6);
}
// The collar: wool turned down with a neckerchief knotted over it, a fur collar, or a fleece one, round the top of the torso.
function coatCollar(g, T) {
  const k = COAT.kind;
  const thick = k === 'fleece' || k === 'leather' ? 2.4 : 1.6;
  const col = () => g.ellipse(O.top * 0.1, -T - 0.2, O.top * 1.02, thick, 0.04, 0, TAU);
  inked(g, COAT.collar, col, 1.2);
  if (k === 'fleece' || k === 'leather') {
    g.strokeStyle = k === 'fleece' ? 'rgba(150,130,100,.6)' : 'rgba(40,24,10,.55)';
    g.lineWidth = 0.4;
    g.beginPath();
    for (let x = -O.top * 0.85; x < O.top * 1.05; x += 1.2) {
      g.moveTo(x, -T - thick * 0.6);
      g.quadraticCurveTo(x + 0.5, -T, x + 0.2, -T + thick * 0.6);
    }
    g.stroke();
    ell(g, 'rgba(255,250,235,.3)', O.top * 0.4, -T - thick * 0.6, O.top * 0.5, 0.5);
  } else line(g, 'rgba(255,255,255,.14)', 0.4, -O.top * 0.7, -T - 1, O.top * 0.9, -T - 1.1);
  if (COAT.scarf) {
    // The neckerchief's knot at the front and its point hanging.
    inked(g, COAT.scarf, () => {
      g.moveTo(O.top * 0.1, -T + 0.4);
      g.lineTo(O.top * 0.95, -T + 0.6);
      g.lineTo(O.top * 0.55, -T + 4.6);
      g.closePath();
    }, 0.8);
    inked(g, COAT.scarf, () => g.ellipse(O.top * 0.6, -T, 1.2, 1, 0, 0, TAU), 0.6);
    line(g, 'rgba(255,220,200,.3)', 0.35, O.top * 0.3, -T + 0.9, O.top * 0.85, -T + 1);
  }
}
// A cartridge belt slung from the shoulder to the hip, a loop of brass rounds along it.
function cartridgeBelt(g, T) {
  const a = [-O.top * 0.9, -T + 0.5];
  const b = [O.bot * 0.95, -2.6];
  for (const [c, w] of [[INK, 3.2], ['#4a3018', 2.2]]) line(g, c, w, a[0], a[1], b[0], b[1]);
  line(g, 'rgba(255,230,190,.2)', 0.4, a[0], a[1] - 0.8, b[0], b[1] - 0.8);
  for (let k = 1; k < 7; k++) {
    const p = [lerp(a[0], b[0], k / 7), lerp(a[1], b[1], k / 7)];
    g.fillStyle = '#c9a24a';
    g.fillRect(p[0] - 0.35, p[1] - 1.5, 0.7, 1.4);
    g.fillStyle = 'rgba(255,250,220,.6)';
    g.fillRect(p[0] - 0.35, p[1] - 1.5, 0.3, 0.5);
  }
}
// A buckskin sleeve from shoulder s to elbow j: lit along its top, fringe hanging off its underside, a darker turned cuff at the elbow.
function kenSleeve(g, s, j, fill, near) {
  const len = Math.hypot(j[0] - s[0], j[1] - s[1]);
  tube(g, s, j, len, fill, 2.4);
  const a = angOf(s, j);
  const n = [-Math.sin(a), Math.cos(a)];
  const dn = n[1] >= 0 ? n : [-n[0], -n[1]];
  const w = (O.limbW + 2.4) / 2;
  line(g, near ? 'rgba(255,240,205,.32)' : 'rgba(255,240,205,.12)', 0.7, s[0] - dn[0] * w * 0.5, s[1] - dn[1] * w * 0.5, j[0] - dn[0] * w * 0.5 - Math.cos(a) * 1.5, j[1] - dn[1] * w * 0.5 - Math.sin(a) * 1.5);
  if (!COAT || COAT.kind === 'fleece') for (const [c, lw] of [[INK, 1.2], [near ? HIDE.fringe : '#8a5a2c', 0.55]]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.lineCap = 'round';
    g.beginPath();
    for (let k = 0.25; k < 0.95; k += 0.17) {
      const p = [lerp(s[0], j[0], k) + dn[0] * w, lerp(s[1], j[1], k) + dn[1] * w];
      g.moveTo(p[0], p[1]);
      g.lineTo(p[0] + dn[0] * 0.8, p[1] + dn[1] * 0.8 + 1.4);
    }
    g.stroke();
  }
  g.save();
  g.translate(j[0], j[1]);
  g.rotate(a);
  inked(g, near ? HIDE.dark : '#7a4e24', () => g.roundRect(-1.6, -w - 0.3, 2.4, w * 2 + 0.6, 0.8), 0.7);
  g.restore();
}
// A soft moccasin boot: a puckered seam over the toe, a thin sole (its light ankle thong read as a slash: rate round 2).
function moc(g, a, ang, near) {
  const [L, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  inked(g, near ? LEGS.moc[0] : LEGS.moc[1], () => {
    g.moveTo(-L * 0.3, h * 0.55);
    g.lineTo(L * 0.5, h * 0.55);
    g.quadraticCurveTo(L * 0.72, h * 0.55, L * 0.72, h * 0.05);
    g.quadraticCurveTo(L * 0.7, -h * 0.5, L * 0.2, -h * 0.5);
    g.lineTo(-L * 0.1, -h * 0.5);
    g.quadraticCurveTo(-L * 0.32, -h * 0.5, -L * 0.32, h * 0.05);
    g.closePath();
  }, 1.4);
  g.fillStyle = '#24160a';
  g.fillRect(-L * 0.26, h * 0.34, L * 0.9, h * 0.18);
  g.strokeStyle = near ? 'rgba(30,16,6,.65)' : 'rgba(0,0,0,.4)';
  g.lineWidth = 0.45;
  g.beginPath();
  g.moveTo(L * 0.05, -h * 0.32);
  g.quadraticCurveTo(L * 0.62, -h * 0.42, L * 0.6, h * 0.28);
  g.stroke();
  g.beginPath();
  for (let k = 1; k < 6; k++) {
    const u = k / 6;
    const x = (1 - u) * (1 - u) * L * 0.05 + 2 * u * (1 - u) * L * 0.62 + u * u * L * 0.6;
    const y = (1 - u) * (1 - u) * -h * 0.32 + 2 * u * (1 - u) * -h * 0.42 + u * u * h * 0.28;
    g.moveTo(x - 0.5, y - 0.4);
    g.lineTo(x + 0.5, y + 0.4);
  }
  g.stroke();
  if (near) ell(g, 'rgba(255,230,190,.16)', L * 0.42, -h * 0.12, L * 0.15, h * 0.14, -0.3);
  if (WARM) {
    g.fillStyle = WARMC + '.5)';
    g.fillRect(-L * 0.2, h * 0.44, L * 0.8, h * 0.08);
  }
  g.restore();
}
// A cream fur cuff over the top of each boot: tufted along its top edge, combed, a thong tied round it.
function cuff(g, L, near) {
  const at = (u) => [lerp(L.j[0], L.e[0], u), lerp(L.j[1], L.e[1], u)];
  const a = at(0.72);
  const b = at(0.92);
  const an = angOf(L.j, L.e);
  const d = [Math.cos(an), Math.sin(an)];
  const n = [-d[1], d[0]];
  const fur = near ? LEGS.fur[0] : LEGS.fur[1];
  g.lineCap = 'round';
  for (const [c, w] of [[INK, 1.5], [fur, 0.7]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    for (let i = -2; i <= 2; i++) {
      const p = [a[0] + n[0] * i * 1.3, a[1] + n[1] * i * 1.3];
      g.moveTo(p[0], p[1]);
      g.lineTo(p[0] - d[0] * (1.4 + (i & 1) * 0.5) + n[0] * 0.4, p[1] - d[1] * (1.4 + (i & 1) * 0.5) + n[1] * 0.4);
    }
    g.stroke();
  }
  g.strokeStyle = INK;
  g.lineWidth = O.limbW + 4.2;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.strokeStyle = fur;
  g.lineWidth = O.limbW + 2.4;
  g.stroke();
  g.strokeStyle = 'rgba(140,120,85,.55)';
  g.lineWidth = 0.35;
  g.beginPath();
  for (const i of [-1.6, -0.5, 0.6, 1.7]) {
    g.moveTo(a[0] + n[0] * i, a[1] + n[1] * i);
    g.lineTo(b[0] + n[0] * (i + 0.3), b[1] + n[1] * (i + 0.3));
  }
  g.stroke();
  const m = at(0.84);
  const hw = (O.limbW + 2.6) / 2;
  line(g, '#6e4622', 0.6, m[0] - n[0] * hw, m[1] - n[1] * hw, m[0] + n[0] * hw, m[1] + n[1] * hw);
  ell(g, 'rgba(255,255,255,.25)', at(0.78)[0] + 0.6, at(0.78)[1] - 0.4, 1.2, 0.6);
}
// A leg in his trousers down to the cuff: lit down the front, a stitched side seam, a leather patch on the near knee, the moccasin.
function kenLeg(g, hip, L, ang, near) {
  limb(g, O.limbW + 0.4, [hip, L.j, L.e], near);
  const k = [lerp(L.j[0], L.e[0], 0.74), lerp(L.j[1], L.e[1], 0.74)];
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [c, w] of [[INK, O.limbW + 4], [near ? KEN.pants : KEN.pantsFar, O.limbW + 2.2]]) {
    g.beginPath();
    g.moveTo(hip[0], hip[1]);
    g.lineTo(L.j[0], L.j[1]);
    g.lineTo(k[0], k[1]);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  }
  const lit = near ? 'rgba(255,220,170,.2)' : 'rgba(255,220,170,.08)';
  line(g, lit, 0.8, hip[0] + 1.6, hip[1] + 1, L.j[0] + 1.6, L.j[1] - 1);
  line(g, lit, 0.7, L.j[0] + 1.4, L.j[1] + 1.2, k[0] + 1.3, k[1] - 1);
  dash(g, near ? 'rgba(20,10,2,.4)' : 'rgba(0,0,0,.3)', 0.35, [0.8, 0.7], () => {
    g.moveTo(hip[0] - 1.8, hip[1] + 1);
    g.lineTo(L.j[0] - 1.8, L.j[1]);
    g.lineTo(k[0] - 1.6, k[1]);
  });
  if (near) {
    g.save();
    g.translate(L.j[0], L.j[1]);
    g.rotate(angOf(L.j, L.e));
    inked(g, '#4e3218', () => g.roundRect(-1.8, -2.5, 3.6, 5, 1.2), 0.6);
    dash(g, HIDE.thread, 0.3, [0.6, 0.5], () => g.roundRect(-1.3, -2, 2.6, 4, 0.9));
    g.restore();
    // A crease behind the knee.
    line(g, 'rgba(20,10,2,.45)', 0.5, L.j[0] - 1.6, L.j[1] + 0.6, L.j[0] - 0.4, L.j[1] + 1.6);
  }
  cuff(g, L, near);
  moc(g, L.e, ang, near);
}

// Films and portraits (drawn whole, no frame-to-frame state): the roll still, its loose corner swaying slowly, swung back by the walk.
function filmNet(g, P, r, t) {
  const sw = clamp(-(P.vx || 0) * 0.03 + (P.air ? 0.25 : 0), -0.5, 0.5) + 0.08 * Math.sin(t * 1.9);
  const p = netAt(r);
  drawNet(g, p[0], p[1], P.lean, [Math.sin(sw), Math.cos(sw)], false);
}
function kenBack(g, P, r, t, look, boy) {
  if (!STAMP && !look.skin && !boy) filmNet(g, P, r, t);
  const hs = P.hands || [];
  limb(g, O.limbW, [r.fS, r.farArm.j, r.farArm.e], false);
  kenSleeve(g, r.fS, r.farArm.j, KEN.sleeveFar, false);
  hand(g, r.farArm.e, O.handR * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  for (const i of [1, 0]) kenLeg(g, r.hips[i], r.legs[i], P.feet[i].ang || 0, i === 0);
  kenTorso(g, P, r, t, look.holster, boy);
}
function kenFront(g, r, shape) {
  limb(g, O.limbW, [r.nS, r.nearArm.j, r.nearArm.e], true);
  kenSleeve(g, r.nS, r.nearArm.j, KEN.sleeve, true);
  hand(g, r.nearArm.e, O.handR, shape, angOf(r.nearArm.j, r.nearArm.e), true);
}

const KEN_C = { id: 'kn', back: kenBack, front: kenFront, head: kenHead, state: kenState, under: (g, P, r, o, dx, head) => kenUnder(g, P, r, o, dx, head, false) };
// His boys (KEN_BOY, Nov 15): his hat, jacket and rope, but no net, no horn and no gold buckle, so nobody takes one for the real thing.
// One config per look (Dec 6), so each look's sprites are cached under its own id.
const BOY_CS = BOYS.map((_, k) => ({ id: k ? `kb${k}` : 'kb', back: (g, P, r, t, look) => kenBack(g, P, r, t, look, true), front: kenFront, head: kenHead, under: (g, P, r, o, dx, head) => kenUnder(g, P, r, o, dx, head, true) }));
// In a fight, stamped from sprites like the Sniper (the feather and the net roll live, on springs). look: { color, warm }.
export function stampKen(g, o, look, gun, boy) {
  addKenStates();
  STAMP = true;
  try {
    if (!boy) stampSniper(g, o, { ...look, cape: 'none' }, gun, KEN_C);
    else {
      const k = boyOf(o);
      withBoy(k, () => stampSniper(g, o, { ...look, cape: 'none' }, gun, BOY_CS[k]));
    }
  } finally {
    STAMP = false;
  }
}
// Portraits and films.
export function kenBody(g, o, bob, swing, air, look, reach, gun, draw, boy) {
  addKenStates();
  if (!boy) return sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach, gun, draw, KEN_C);
  const k = boyOf(o);
  withBoy(k, () => sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach, gun, draw, BOY_CS[k]));
}
