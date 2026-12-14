// Area 20's entrance, "The Tea's Hot" (docs/tea.md). Adrian picked pitch B on Nov 15 and added a teaser: Mae has Dusk and the Illusionist,
// the next two bosses, at her table under the cherry, and they leave before you get there. Two halves round the walk in:
//  Part 1, `createTeaOpen`, when Area 20 starts, over the frozen walk (~74 s):
//   1 The run: out of black, Kalpe comes down out of the double jump he left Area 19 on and runs the way you're about to walk.
//   2 The fall: he lands on their court and his knees go. Low at his knee, then the camera pulls back and up: Mae's table under the
//     cherry, the Illusionist kneeling across from her, Dusk standing; all three turned to him.
//   3-11 The talk: "You told me to run." / "You didn't."; Number One's order to fall back; "Not from here."; "This one is ours. Go."
//   12 Dusk goes: she paints one stroke in the air with her brush, it grows and parts like a door onto the dark, her glasses catch the
//      light, she steps in; her lenses last in the dark; it shuts and runs down into the stones.
//   13 The Illusionist goes: he stands and bows, there are three of him bowing, two go up in smoke, the last flicks a card into the cherry's
//      trunk (insert: the card in the bark, quivering) and bursts into cards. He was never there.
//   14 The two of them alone: she binds his arm with red thread, turns a cup over and pours it for you; "He walked a long way." is the
//      last line, and the camera climbs the trunk through the blossom into the sun.
//   19 Hard cut to you on the rig, standing idle; one of his cards comes down on the wind and lands at your boots. Then you play the walk,
//      while the two of them sit at their tea ahead of you.
//  Part 2, `teaEntrance`, when you land on the stair head (~39 s): they stand; the card in the trunk, the ink; "Mae. Kalpe."; she walks out
//   to the lantern, hooks its bail with her umbrella and throws it over your head into their hall (slow motion, a hit-stop on the smash);
//   the fire; "We married here. No one else gets it."; "Who does?", and nobody answers; the draw: his blade, her umbrella open; the card.
//   A rematch: the draw and the card, the hall already burning.
// Follows docs/cutscenes.md: a different kind of shot for each beat, cuts on action, hand-held only in action, hit-stop and a speed ramp
// on the smash, close-ups inside the live scene (everyone drawn shape by shape, so they stay sharp up close), no stretched arms (every hand
// within ARM of its shoulder; bodies move instead), subtitles in the bottom bar, only the `now` it's given, K asks before a skip. The film
// look is its own: a warm dawn grade and vignette (cool on the rig), grain on a computer, the sun's flare and rays, out-of-focus petals in
// front in the close-ups. Everything soft is baked once into a sprite; nothing makes a gradient per frame.
// Adrian's: pitch B and its lines (approved Nov 15 with the guests), Dusk and the Illusionist at a meeting with Mae, leaving before you
// arrive because of Number One's order (my reason, which he OK'd). Mine, unconfirmed: every shot, timing, position, prop, effect and sound,
// the song, the card at your boots, the lantern thrown with the umbrella.
import { CREAM, GOLD, INK, KALPE_RED, brollySprite, drawHero, drawPose, outlined, sprite, stamp } from './heroes.js';
import { DUSK, ILLUSIONIST, MAE, NINJA, PISTOL, SNIPER, VOW_CLIMB } from './sim.js';
import { POT_GRIP, POT_SPOUT, TEA, cardSprite, cupSprite, drawAndon, drawTea, lightVow, potSprite, setVowTea } from './vow.js';
import { handheld, drawSubtitle } from './rescue.js';
import * as Fx from './fx.js';
import { play, setSong } from './audio.js';

const ease = (u) => u * u * (3 - 2 * u);
const easeOut = (u) => 1 - (1 - u) ** 3;
const easeIn = (u) => u * u * u;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const bump = (t, a, b) => Math.sin(Math.PI * span(t, a, b));
const rand = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
const PHONE = 'ontouchstart' in globalThis;
// Subtitles get full reading time, like every film here.
const READ = (s) => 1100 + s.length * 65;

// ---------- Where everything is (the arena's numbers; the court's floor is y 420) ----------
const FLOOR = 420;
// Parcademy's side colour (client.js COLORS[1]): her tassel, his cummerbund, the trim on Dusk.
const SIDE = '#4da3ff';
const ANDON_X = TEA.andon;
const DUSK_X = 336;
const ILLU_X = 372;
const MAE_X = 466;
const KAL_X = 498;
// Where Mae kneels to pour, and sits from then on.
const MAE_POUR = 450;
const CUSHIONS = [ILLU_X, 458, KAL_X];
const ILLU_CUP = 398;
const DUSK_CUP = 410;
const SPARE = 428;
const POT_X = 436;
const SUN = { x: 480, y: 190 };
// Where runoff.js's second jump leaves him (its JUMP2), in this world: the rig sits VOW_CLIMB.dx to the left.
const K_FROM = { x: -394, y: 270 };
// A fighter's middle is this far above the feet; the shoulder, in their own units (facing right); no hand ever further from it than ARM.
const BODY = 18;
const SHOULDER = [2, -30];
const ARM = 15;
// Kneeling: how far the body sits down onto the heels.
// How far the body drops onto the heels: the hips end up a folded leg's height over the floor, not sunk into it.
const SEAT = 3;
const LEGS = { [MAE]: '#2a2630', [NINJA]: '#2b3046', [ILLUSIONIST]: '#1d1a24', [DUSK]: '#121018' };
const NAMES = { k: 'Kalpe', m: 'Mae', d: 'Calli', i: 'Illusionist' };

// Timings in one table each. A name used twice throws (docs/cutscenes.md: two moments with one name once froze Area 17's camera).
function times(list) {
  const T = {};
  for (const [k, v] of list) {
    if (k in T) throw new Error(`tea.js: ${k} twice`);
    T[k] = v;
  }
  return T;
}

// Story time against real time: slow stretches [from, to, rate] in story time.
function warp(slows) {
  const realAt = (tau) => {
    let r = tau;
    for (const [a, b, k] of slows) if (tau > a) r += (Math.min(tau, b) - a) * (1 / k - 1);
    return r;
  };
  const storyAt = (real) => {
    let tau = real;
    for (const [a, b, k] of slows) {
      const ra = realAt(a);
      if (real <= ra) return tau;
      const rb = realAt(b);
      if (real < rb) return a + (real - ra) * k;
      tau = b + (real - rb);
    }
    return tau;
  };
  return { realAt, storyAt };
}

// ---------- People ----------

const look = (hero, color, extra) => ({ hero, color, x: 0, y: 0, f: 1, vx: 0, ground: true, t: 0, gun: PISTOL, noGun: true, alpha: 1, label: '', skin: false, small: false, giant: false, spin: 0, flash: 0, flashGun: PISTOL, throwing: 0, swing: 0, ...extra });
const KALPE = look(NINJA, KALPE_RED);
// skin: her wagasa isn't on her back here; it leans on the cherry, then she holds it (one umbrella, not two).
const MAE_O = look(MAE, SIDE, { skin: true });
const DUSK_O = look(DUSK, SIDE);
const ILLU_O = look(ILLUSIONIST, SIDE);

function arm([x, y]) {
  const dx = x - SHOULDER[0];
  const dy = y - SHOULDER[1];
  const d = Math.hypot(dx, dy);
  return d <= ARM ? [x, y] : [SHOULDER[0] + (dx / d) * ARM, SHOULDER[1] + (dy / d) * ARM];
}
// A walk cycle from the distance walked, so a planted foot never slides (duel.js's).
function walk(dist, stride, lift = 2.6) {
  const p = dist / stride + 0.5;
  const w = ((p % 2) + 2) % 2;
  const fr = ((p % 1) + 1) % 1;
  const s = w < 1 ? 1 - 2 * w : 2 * w - 3;
  const up = Math.sin(Math.PI * fr) * lift;
  return { swing: (s * stride) / 1.5, lift: w < 1 ? [0, up] : [up, 0], bob: -Math.sin(Math.PI * fr) * 1.1, arms: [[-2 - s * 4.5, -18], [5 + s * 4.5, -18]] };
}
const fit = (d, s0) => Math.abs(d) / Math.max(1, Math.round(Math.abs(d) / s0));
// A turn on the spot, always quick (Adrian, Nov 15: a slow one looks like a sheet of paper flipping).
function turnOf(t, at, f0, f1) {
  if (t < at) return { f: f0, sx: 1 };
  if (t >= at + 90) return { f: f1, sx: 1 };
  const u = (t - at) / 90;
  return { f: u < 0.5 ? f0 : f1, sx: Math.max(0.25, Math.abs(1 - 2 * u)) };
}
// A walk from a to b over [t0, t1], easing in and out, the feet from the distance covered.
function stroll(t, a, b, t0, t1, stride = 15) {
  const u = ease(span(t, t0, t1));
  const x = mix(a, b, u);
  const moving = t > t0 && t < t1;
  return { x, f: Math.sign(b - a) || 1, gait: moving ? walk((x - a) * Math.sign(b - a), fit(b - a, stride)) : null, vx: moving ? 2 : 0 };
}
// A hop from a to b, h high, u 0-1.
const hop = (a, b, u, h) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) - h * 4 * u * (1 - u) });

// A point in a figure's own units (facing right, feet at 0) in the world, given its state (the same transforms `person` draws with).
function worldOf(s, pt) {
  const [px, py] = arm(pt);
  const { x, y, f = 1, rot = 0, seat = 0, lean = 0 } = s;
  let qx = px * f;
  let qy = py;
  if (seat) {
    const c = Math.cos(lean * f);
    const n = Math.sin(lean * f);
    const dx = qx;
    const dy = qy + 12;
    qx = dx * c - dy * n;
    qy = dx * n + dy * c - 12 + SEAT * seat;
  }
  if (rot) {
    const c = Math.cos(rot);
    const n = Math.sin(rot);
    const dx = qx;
    const dy = qy + BODY;
    qx = dx * c - dy * n;
    qy = dx * n + dy * c - BODY;
  }
  return { x: x + qx, y: y + qy };
}
// A world point in a figure's own units (no turn, no lean): where to put a hand to touch it.
function unitsOf(s, w) {
  const f = s.f ?? 1;
  const seat = s.seat ?? 0;
  const lean = seat ? (s.lean ?? 0) : 0;
  // worldOf backwards, lean included, so a leaning hand still lands on what it reaches for.
  const dx = w.x - s.x;
  const dy = w.y - s.y - SEAT * seat + 12;
  const c = Math.cos(lean * f);
  const n = Math.sin(lean * f);
  return [(dx * c + dy * n) / f, -dx * n + dy * c - 12];
}

// A figure in state s: x, y (feet), f, sx (turning), rot, sy, pose/pose2/pu (stock poses eased), reach (hands), gait, air, alpha, seat
// (0 standing, 1 kneeling on the heels), lean (forward, while kneeling). Always shape by shape: the camera gets close.
function person(g, o, s, now) {
  const { x, y, f = 1, sx = 1, rot = 0, sy = 1, pose = null, pose2 = null, pu = 0, reach = null, gait = null, air = false, alpha = 1, seat = 0, lean = 0, vx = 0, shadow = true, aim = null } = s;
  if (alpha <= 0.01) return;
  g.save();
  if (shadow && !air) {
    g.globalAlpha = alpha * 0.9;
    g.fillStyle = 'rgba(4,6,10,.36)';
    g.beginPath();
    g.ellipse(x, y + 0.5, 12 + seat * 5, 2.4, 0, 0, TAU);
    g.fill();
    g.globalAlpha = 1;
  }
  if (!air) {
    g.translate(x, y);
    if (sy !== 1) g.scale(1 + (1 - sy) * 0.5, sy);
    if (sx !== 1) g.scale(sx, 1);
    if (rot) {
      g.translate(0, -BODY);
      g.rotate(rot);
      g.translate(0, BODY);
    }
  } else {
    g.translate(x, y - BODY);
    if (rot) g.rotate(rot);
    g.scale(sx, sy);
    g.translate(0, BODY);
  }
  const legs = LEGS[o.hero] ?? '#22202a';
  if (seat > 0) {
    // On the heels (Adrian, Nov 15: really sitting, not cropped): the far leg, then the near shin along the floor with its foot tucked
    // behind; the body sits on them, cut just under the hips; the near thigh is drawn last, across the lap, over the cut.
    g.save();
    g.scale(f, 1);
    g.globalAlpha = alpha * Math.min(1, seat * 1.6);
    foldedLeg(g, legs, -2.6, seat);
    foldedShin(g, legs, 0, seat);
    g.restore();
    g.save();
    g.translate(0, SEAT * seat);
    if (lean) {
      g.translate(0, -12);
      g.rotate(lean * f);
      g.translate(0, 12);
    }
    g.beginPath();
    g.rect(-80, -140, 160, 140 - HIP_CUT + (1 - seat) * 40);
    g.clip();
  }
  const p = { ...o, x: 0, y: 0, f, vx, ground: !air, air, swing: gait ? gait.swing : 0, lift: gait?.lift ?? null, bob: gait?.bob ?? 0, t: now, alpha, aim };
  if (pose || pose2) drawPose(g, p, pose, pose2 ?? pose, pose2 ? clamp01(pu) : 0);
  else drawHero(g, { ...p, reach: reach && reach.map(arm) });
  if (seat > 0) {
    g.restore();
    g.scale(f, 1);
    g.globalAlpha = alpha * Math.min(1, seat * 1.6);
    foldedThigh(g, legs, 0, seat);
  }
  g.restore();
}
// Kneeling legs, in the figure's own units (x forward), drawn like every limb: a dark edge, the leg's colour, a soft light on top.
// k: how far down (0 standing, 1 on the heels). The knee comes forward and down, the shin lies along the floor, the foot tucks behind.
const HIP_CUT = 9.6;
// A thick rounded stroke with a dark edge, like heroes.js's limbs.
function leg(g, c, w, x0, y0, x1, y1) {
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.strokeStyle = INK;
  g.lineWidth = w + 2.6;
  g.stroke();
  g.strokeStyle = c;
  g.lineWidth = w;
  g.stroke();
  g.lineCap = 'butt';
}
function foldedShin(g, c, dx, k) {
  const kx = dx + 10 * k;
  leg(g, c, 4.6, kx, -2.6, dx - 5.4, -2.4);
  // The foot behind, toes tucked under, the pale sole showing.
  outlined(g, '#121014', () => g.ellipse(dx - 7.6, -2.8, 3.2, 2.3, -0.35, 0, TAU), 1.1);
  g.fillStyle = 'rgba(200,190,170,.5)';
  g.beginPath();
  g.ellipse(dx - 9.2, -3.2, 1, 1.8, -0.35, 0, TAU);
  g.fill();
}
function foldedThigh(g, c, dx, k) {
  const hy = -12 + SEAT * k;
  const kx = dx + 10.5 * k;
  const ky = -6 * k + hy * (1 - k);
  leg(g, c, 5.8, dx - 6, hy + 2.2, kx, ky);
  outlined(g, c, () => g.ellipse(kx + 0.4, ky + 0.8, 3.8, 3.4, 0, 0, TAU), 1.3);
  // Light along the top of the thigh and on the knee, a crease where it folds over the shin.
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(255,255,255,.14)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(dx - 4, hy + 0.2);
  g.lineTo(kx - 1, ky - 2.4);
  g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(kx - 1.6, ky + 2.6);
  g.lineTo(dx - 3, ky + 2.6);
  g.stroke();
  g.lineCap = 'butt';
}
// The far leg, a little behind and in shade.
function foldedLeg(g, c, dx, k) {
  const dark = `#${[1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.7).toString(16).padStart(2, '0')).join('')}`;
  foldedShin(g, dark, dx, k);
  foldedThigh(g, dark, dx, k);
}

// ---------- Soft things, baked once ----------

const puffSprite = (rgb) =>
  sprite(`tea-puff${rgb}`, [-20, -20, 40, 40], (g) => {
    const f = g.createRadialGradient(0, 0, 2, 0, 0, 20);
    f.addColorStop(0, `rgba(${rgb},.6)`);
    f.addColorStop(0.55, `rgba(${rgb},.25)`);
    f.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = f;
    g.fillRect(-20, -20, 40, 40);
  });
const glow = (r, rgb) =>
  sprite(`tea-glow${r}${rgb}`, [-r, -r, r * 2, r * 2], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, r);
    f.addColorStop(0, `rgba(${rgb},.6)`);
    f.addColorStop(0.35, `rgba(${rgb},.2)`);
    f.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = f;
    g.fillRect(-r, -r, r * 2, r * 2);
  });
// Light through the canopy: long soft wedges round the sun.
const raysSprite = () =>
  sprite('tea-rays', [-520, -520, 1040, 1040], (g) => {
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU + ((i * 37) % 7) * 0.03;
      const w = 0.035 + ((i * 13) % 5) * 0.012;
      const len = 380 + ((i * 71) % 140);
      const f = g.createRadialGradient(0, 0, 30, 0, 0, len);
      f.addColorStop(0, 'rgba(255,214,150,.5)');
      f.addColorStop(1, 'rgba(255,214,150,0)');
      g.fillStyle = f;
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, len, a - w, a + w);
      g.closePath();
      g.fill();
    }
  });
// The lens: a long thin streak through the sun, a halo, and soft ghosts.
const streakSprite = () =>
  sprite('tea-streak', [-300, -5, 600, 10], (g) => {
    const f = g.createLinearGradient(-300, 0, 300, 0);
    f.addColorStop(0, 'rgba(255,190,120,0)');
    f.addColorStop(0.5, 'rgba(255,236,200,.75)');
    f.addColorStop(1, 'rgba(255,190,120,0)');
    g.fillStyle = f;
    g.fillRect(-300, -1.2, 600, 2.4);
    g.globalAlpha = 0.35;
    g.fillRect(-300, -4, 600, 8);
  });
const haloSprite = () =>
  sprite('tea-halo', [-90, -90, 180, 180], (g) => {
    const f = g.createRadialGradient(0, 0, 58, 0, 0, 90);
    f.addColorStop(0, 'rgba(255,200,140,0)');
    f.addColorStop(0.45, 'rgba(255,200,140,.18)');
    f.addColorStop(1, 'rgba(255,200,140,0)');
    g.fillStyle = f;
    g.fillRect(-90, -90, 180, 180);
  });
const bokehSprite = (rgb) =>
  sprite(`tea-bokeh${rgb}`, [-30, -30, 60, 60], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 30);
    f.addColorStop(0, `rgba(${rgb},.55)`);
    f.addColorStop(0.75, `rgba(${rgb},.45)`);
    f.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = f;
    g.fillRect(-30, -30, 60, 60);
  });
// Flame tongues, six frames, cream at the heart (vow.js's look).
const flameSprite = (i) =>
  sprite(`tea-flame${i}`, [-16, -52, 32, 54], (g) => {
    const lean = Math.sin((i / 6) * TAU) * 5;
    const tall = 40 + Math.cos((i / 6) * TAU + 1) * 6;
    for (const [w, h, c] of [[12, tall, '#c8401a'], [9, tall * 0.78, '#ff8a26'], [5, tall * 0.5, '#ffe0a0']]) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(-w, 0);
      g.quadraticCurveTo(-w * 1.1, -h * 0.45, lean, -h);
      g.quadraticCurveTo(w * 1.1, -h * 0.45, w, 0);
      g.quadraticCurveTo(0, w * 0.4, -w, 0);
      g.fill();
    }
  });

// The grade over the whole frame, baked per screen size: dawn (warm from above, dark corners) or the rig's night (cool).
const grades = new Map();
function grade(v, kind) {
  const key = `${kind}|${v.w}|${v.h}`;
  if (grades.has(key)) return grades.get(key);
  const c = document.createElement('canvas');
  const w = 320;
  const h = Math.max(1, Math.round((w * v.h) / v.w));
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  const top = g.createLinearGradient(0, 0, 0, h);
  if (kind === 'dawn') {
    top.addColorStop(0, 'rgba(255,170,100,.16)');
    top.addColorStop(0.5, 'rgba(255,170,100,0)');
    top.addColorStop(1, 'rgba(40,20,30,.18)');
  } else {
    top.addColorStop(0, 'rgba(40,70,140,.2)');
    top.addColorStop(1, 'rgba(10,20,50,.28)');
  }
  g.fillStyle = top;
  g.fillRect(0, 0, w, h);
  const vig = g.createRadialGradient(w / 2, h / 2, h * 0.36, w / 2, h / 2, w * 0.62);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, `rgba(0,0,0,${kind === 'dawn' ? 0.46 : 0.55})`);
  g.fillStyle = vig;
  g.fillRect(0, 0, w, h);
  grades.set(key, c);
  return c;
}
let grainPat = null;
function grain(g, v) {
  if (PHONE) return;
  if (!grainPat) {
    const n = document.createElement('canvas');
    n.width = n.height = 160;
    const ng = n.getContext('2d');
    const img = ng.createImageData(160, 160);
    for (let i = 0; i < img.data.length; i += 4) {
      const k = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = k;
      img.data[i + 3] = 255;
    }
    ng.putImageData(img, 0, 0);
    grainPat = g.createPattern(n, 'repeat');
  }
  g.save();
  g.globalAlpha = 0.04;
  g.translate(v.l - Math.floor(Math.random() * 160), v.t - Math.floor(Math.random() * 160));
  g.fillStyle = grainPat;
  g.fillRect(0, 0, v.w + 320, v.h + 320);
  g.restore();
}

// The sun through the lens, in screen space: the streak, the halo and ghosts toward the frame's middle. a: how strong.
function flare(g, v, at, a) {
  if (a <= 0.01) return;
  const [sx, sy] = at(SUN.x, SUN.y);
  const inside = clamp01(1 - Math.max(v.l - sx, sx - (v.l + v.w), v.t - sy, sy - (v.t + v.h), 0) / 300);
  const k = a * inside;
  if (k <= 0.01) return;
  const cx = v.l + v.w / 2;
  const cy = v.t + v.h / 2;
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = k * 0.55;
  g.save();
  g.translate(sx, sy);
  g.scale(v.w / 520, 1);
  stamp(g, streakSprite(), 0, 0);
  g.restore();
  g.globalAlpha = k * 0.7;
  stamp(g, haloSprite(), sx, sy);
  for (const [d, r, al] of [[0.45, 0.28, 0.16], [0.8, 0.12, 0.22], [1.3, 0.4, 0.1], [1.65, 0.2, 0.14]]) {
    g.globalAlpha = k * al;
    g.save();
    g.translate(mix(sx, cx, d), mix(sy, cy, d));
    g.scale(r, r);
    stamp(g, bokehSprite('255,214,160'), 0, 0);
    g.restore();
  }
  g.restore();
}
// Out-of-focus petals right in front of the lens, for the close-ups.
function bokeh(g, v, t, a) {
  if (a <= 0.01) return;
  for (let i = 0; i < 7; i++) {
    const speed = 0.01 + (i % 3) * 0.006;
    const x = v.l - 80 + ((i * 197 + t * speed) % (v.w + 160));
    const y = v.t + v.h * (0.12 + ((i * 0.137) % 0.76)) + Math.sin(t / 1500 + i * 1.7) * 18;
    const r = 0.5 + (i % 4) * 0.35;
    g.globalAlpha = a * (0.1 + (i % 2) * 0.05);
    g.save();
    g.translate(x, y);
    g.scale(r * 1.2, r);
    stamp(g, bokehSprite(i % 3 ? '246,190,205' : '255,226,232'), 0, 0);
    g.restore();
  }
  g.globalAlpha = 1;
}

// ---------- Bits that fly: smoke, dust, ink, cards, paper, embers, splinters, flame; and rings ----------
function makeParts() {
  const list = [];
  const rings = [];
  const add = (p) => list.length < 800 && list.push({ g: 0, drag: 1, rot: 0, vr: 0, s: 1, grow: 0, a: 1, fl: 0, vf: 0, wind: 0, ...p, max: p.life });
  function tick(dt) {
    if (!dt) return;
    for (const p of list) {
      p.vy += p.g * dt;
      p.vx += p.wind * dt;
      if (p.drag !== 1) {
        const k = p.drag ** dt;
        p.vx *= k;
        p.vy *= k;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.fl += p.vf * dt;
      p.s += p.grow * dt;
      p.life -= dt;
      // Things that land stop on the court (cards, paper, drops); smoke and embers don't land.
      if (p.floor && p.y > p.floor) {
        p.y = p.floor;
        p.vy = 0;
        p.vx *= 0.8;
        p.vr *= 0.7;
        p.vf = 0;
        p.fl = Math.round(p.fl / Math.PI) * Math.PI + 1.45;
      }
    }
    for (let i = list.length - 1; i >= 0; i--) if (list[i].life <= 0) list.splice(i, 1);
    for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].age += dt) > rings[i].dur) rings.splice(i, 1);
  }
  function draw(g) {
    for (const p of list) {
      const u = 1 - p.life / p.max;
      const fade = Math.min(1, p.life / Math.min(400, p.max * 0.5));
      g.globalAlpha = clamp01(p.a * fade);
      if (p.k === 'puff') {
        g.save();
        g.translate(p.x, p.y);
        g.scale(p.s, p.s);
        stamp(g, puffSprite(p.c), 0, 0);
        g.restore();
      } else if (p.k === 'dot') {
        g.fillStyle = p.c;
        g.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      } else if (p.k === 'petal') {
        g.fillStyle = p.c;
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        g.scale(Math.cos(p.fl), 1);
        g.fillRect(-p.s, -p.s * 0.45, p.s * 2, p.s * 0.9);
        g.restore();
      } else if (p.k === 'card') {
        const c = Math.cos(p.fl);
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        g.scale(Math.max(0.08, Math.abs(c)) * p.s, p.s);
        stamp(g, cardSprite(c < 0), 0, 0);
        g.restore();
      } else if (p.k === 'paper') {
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        g.scale(Math.cos(p.fl), 1);
        g.fillStyle = u < 0.4 ? '#f6e2b0' : u < 0.7 ? '#e08a3a' : '#2a1a10';
        g.fillRect(-p.s, -p.s * 0.7, p.s * 2, p.s * 1.4);
        g.fillStyle = '#ff9a3a';
        g.fillRect(-p.s, p.s * 0.5, p.s * 2, p.s * 0.3);
        g.restore();
      } else if (p.k === 'stick') {
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        g.fillStyle = '#2a140a';
        g.fillRect(-p.s, -0.7, p.s * 2, 1.4);
        g.restore();
      } else if (p.k === 'drop') {
        g.fillStyle = '#05060c';
        g.beginPath();
        g.arc(p.x, p.y, p.s, 0, TAU);
        g.fill();
        g.fillStyle = 'rgba(120,150,210,.5)';
        g.fillRect(p.x - p.s * 0.4, p.y - p.s * 0.6, p.s * 0.5, p.s * 0.4);
      } else if (p.k === 'flame') {
        const sc = p.s * Math.sin(Math.PI * Math.min(1, u * 1.4 + 0.15));
        if (sc > 0.02) {
          g.save();
          g.translate(p.x, p.y);
          g.rotate(p.rot);
          g.scale(sc, sc);
          stamp(g, flameSprite(Math.floor(p.life / 70) % 6), 0, 0);
          g.restore();
        }
      }
    }
    g.globalAlpha = 1;
    for (const r of rings) {
      const u = r.age / r.dur;
      const rad = mix(r.r0, r.r1, easeOut(u));
      g.globalAlpha = (1 - u) * (r.a ?? 0.8);
      g.strokeStyle = `rgb(${r.c ?? '255,240,210'})`;
      g.lineWidth = r.w * (1 - u * 0.6);
      g.beginPath();
      g.ellipse(r.x, r.y, Math.max(0.1, rad), Math.max(0.1, rad * (r.sq ?? 1)), 0, 0, TAU);
      g.stroke();
    }
    g.globalAlpha = 1;
  }
  const ring = (x, y, o) => rings.push({ x, y, age: 0, dur: 500, r0: 4, r1: 60, w: 2, ...o });
  const clear = () => {
    list.length = 0;
    rings.length = 0;
  };
  // Ready-made bursts.
  const dust = (x, y, n, s = 1) => {
    for (let i = 0; i < n; i++) add({ k: 'puff', c: '190,176,156', x: x + rand(-8, 8), y: y - 2, vx: rand(-0.05, 0.05) * s, vy: -rand(0.005, 0.03), drag: 0.998, s: rand(0.25, 0.45) * s, grow: 0.0006, life: rand(600, 1000), a: 0.5 });
  };
  const smoke = (x, y, n, c = '214,206,196', s = 1) => {
    for (let i = 0; i < n; i++) add({ k: 'puff', c, x: x + rand(-10, 10) * s, y: y + rand(-14, 6) * s, vx: rand(-0.04, 0.04), vy: -rand(0.01, 0.04), drag: 0.998, s: rand(0.45, 0.8) * s, grow: 0.0007, life: rand(700, 1300), a: 0.75 });
  };
  const petals = (x, y, n, power = 1) => {
    for (let i = 0; i < n; i++) add({ k: 'petal', c: i % 3 ? '#f6d6dc' : '#e8aebd', x: x + rand(-20, 20), y: y - rand(0, 30), vx: rand(-0.12, 0.12) * power, vy: -rand(0.02, 0.12) * power, g: 0.00012, drag: 0.997, s: rand(1.3, 2.2), vr: rand(-0.01, 0.01), vf: rand(0.004, 0.012), life: rand(1600, 2600), wind: 0.000012, floor: FLOOR });
  };
  const sparks = (x, y, n, c = '#ffb24a') => {
    for (let i = 0; i < n; i++) add({ k: 'dot', c: i % 3 ? c : '#ffe2a0', x, y, vx: rand(-0.12, 0.12), vy: -rand(0.05, 0.2), g: -0.00002, drag: 0.996, s: rand(1.2, 2.2), life: rand(700, 1400) });
  };
  return { list, rings, add, tick, draw, ring, clear, dust, smoke, petals, sparks };
}

// ---------- Small pictures drawn live ----------

function line(g, c, w, x0, y0, x1, y1) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
}
// The red thread round his upper arm, its end lifting in the wind.
function band(g, at, t) {
  outlined(g, '#c43a3a', () => g.roundRect(at.x - 2.6, at.y - 1.2, 5.2, 2.4, 0.8), 0.8);
  line(g, '#c43a3a', 0.9, at.x + 2, at.y, at.x + 6 + Math.sin(t / 260) * 1.5, at.y + 3 + Math.sin(t / 340) * 1.2);
}
// Where her umbrella leans, shut, against the cherry behind her while she sits: handle up, tip on the stones.
const LEANING = { foot: { x: 458, y: 362 }, a: Math.PI + 0.2 };
// Her umbrella, shut, from its foot (the handle end) at `foot`, pointing at angle a (0 points straight up).
function shutBrolly(g, foot, a) {
  g.save();
  g.translate(foot.x, foot.y);
  g.rotate(a);
  stamp(g, brollySprite(SIDE, false), 0, 0);
  g.restore();
}
// The deck in the Illusionist's hands: a block, and while he riffles, cards arcing from one hand to the other.
function deck(g, a, b, t, riffling) {
  g.save();
  g.translate(a.x, a.y);
  g.rotate(-0.2);
  stamp(g, cardSprite(false), 0, 0);
  g.restore();
  if (!riffling) return;
  const n = 5;
  for (let i = 0; i < n; i++) {
    const u = (t / 420 + i / n) % 1;
    const x = mix(a.x, b.x, u);
    const y = mix(a.y, b.y, u) - Math.sin(Math.PI * u) * 5;
    g.save();
    g.translate(x, y);
    g.rotate(-0.6 + u * 1.2);
    g.scale(Math.max(0.2, Math.abs(Math.cos(u * Math.PI))), 1);
    stamp(g, cardSprite(u > 0.5), 0, 0);
    g.restore();
  }
}
// Dusk's way out (Adrian, Nov 15: redo it to suit her): she draws the brush off her back and paints one stroke in the air; the ink writes
// itself on, up past her and down to the stones; the stroke parts like a door onto the dark; her glasses catch the light, she steps in;
// only her lenses are left in the dark, then it shuts and the ink runs down into the stones. Hands in her own units, then the world.
const PAINT_FROM = [11, -40];
const PAINT_TO = [12, -21];
// The brush in her hand: tip forward and down of the hand, handle back and up.
const BRUSH_TIP = [7, 3];
const BRUSH_END = [-5, -7];
// The door's line: where the brush tip runs (she faces left), then grown to its full height.
const INK_X = DUSK_X - (PAINT_FROM[0] + BRUSH_TIP[0]);
const INK_TOP = FLOOR - 104;
const inkX = (y) => INK_X - 1 + (y - INK_TOP) * -0.012;

// The brush, from her hand.
function brush(g, hand, f) {
  const end = { x: hand.x + BRUSH_END[0] * f, y: hand.y + BRUSH_END[1] };
  const tip = { x: hand.x + BRUSH_TIP[0] * f, y: hand.y + BRUSH_TIP[1] };
  g.lineCap = 'round';
  line(g, INK, 2.2, end.x, end.y, tip.x, tip.y);
  line(g, '#4a2a1c', 1.2, end.x, end.y, mix(end.x, tip.x, 0.72), mix(end.y, tip.y, 0.72));
  line(g, GOLD, 1.3, mix(end.x, tip.x, 0.7), mix(end.y, tip.y, 0.7), mix(end.x, tip.x, 0.78), mix(end.y, tip.y, 0.78));
  line(g, '#05060c', 1.6, mix(end.x, tip.x, 0.8), mix(end.y, tip.y, 0.8), tip.x, tip.y);
  g.lineCap = 'butt';
}

// The ink between y0 (top) and y1 (bottom), parted by `open` (0 a single stroke, 1 a door): part 'in' is the dark, 'lips' the ink.
function inkDoor(g, y0, y1, open, part, t) {
  if (y1 - y0 < 0.5) return;
  const N = 18;
  const gap = (s) => 11 * open * Math.sin(Math.PI * s) ** 0.7;
  const at = (s) => mix(y0, y1, s);
  if (part === 'in') {
    if (open <= 0.01) return;
    g.beginPath();
    for (let i = 0; i <= N; i++) g.lineTo(inkX(at(i / N)) - gap(i / N), at(i / N));
    for (let i = N; i >= 0; i--) g.lineTo(inkX(at(i / N)) + gap(i / N), at(i / N));
    g.fillStyle = '#010206';
    g.fill();
    // A deep blue breath inside it, never purple.
    g.globalAlpha = 0.25 * open;
    g.fillStyle = '#1a2a52';
    g.beginPath();
    g.ellipse(inkX((y0 + y1) / 2), (y0 + y1) / 2, Math.max(0.1, 4 * open), Math.max(0.1, (y1 - y0) * 0.32), 0, 0, TAU);
    g.fill();
    g.globalAlpha = 1;
    return;
  }
  // Brush weight: a heavy press at the top, the body, a dry tail at the bottom; a slight waver so it reads as painted.
  const hw = (s) => (s < 0.12 ? mix(2.2, 4.4, s / 0.12) : mix(4.4, 1.2, ((s - 0.12) / 0.88) ** 1.6)) + Math.sin(s * 9 + 1) * 0.35;
  for (const side of open > 0.01 ? [-1, 1] : [0]) {
    const cx = (s) => inkX(at(s)) + side * gap(s);
    const w = (s) => hw(s) * (side ? 0.75 : 1);
    g.beginPath();
    for (let i = 0; i <= N; i++) g.lineTo(cx(i / N) - w(i / N), at(i / N));
    for (let i = N; i >= 0; i--) g.lineTo(cx(i / N) + w(i / N), at(i / N));
    g.closePath();
    g.fillStyle = '#05060c';
    g.fill();
    // Wet sheen down the stroke, and the dry brush's split hairs near its tail.
    g.lineCap = 'round';
    g.globalAlpha = 0.55;
    g.strokeStyle = '#2b3a66';
    g.lineWidth = 0.9;
    g.beginPath();
    for (let i = 1; i < N * 0.7; i++) g.lineTo(cx(i / N) - w(i / N) * 0.35, at(i / N));
    g.stroke();
    g.globalAlpha = 0.6;
    g.strokeStyle = '#0c1020';
    g.lineWidth = 0.5;
    for (const o of [-0.5, 0.5]) {
      g.beginPath();
      for (let i = Math.round(N * 0.72); i <= N; i++) g.lineTo(cx(i / N) + w(i / N) * o * 1.8 + Math.sin(t / 400 + o) * 0.2, at(i / N) + 1.5);
      g.stroke();
    }
    g.globalAlpha = 1;
    g.lineCap = 'butt';
  }
}

// Her glasses catching the light: a small four-point star and a soft glow.
function glint(g, x, y, a) {
  if (a <= 0.01) return;
  g.globalAlpha = a;
  stamp(g, glow(8, '230,238,255'), x, y);
  g.fillStyle = '#ffffff';
  g.fillRect(x - 4 * a, y - 0.35, 8 * a, 0.7);
  g.fillRect(x - 0.35, y - 3 * a, 0.7, 6 * a);
  g.globalAlpha = 1;
}

// ---------- The props in a state, and the film's own extras on top ----------

// The cups and pot as Part 1 leaves them (and Part 2 starts with): who drank, the spare turned over and poured, Mae's own set down.
function laterCups(maeCup, spareHot = 1) {
  return [{ x: ILLU_CUP }, { x: DUSK_CUP, steam: 0.25 }, { x: SPARE, up: true, steam: spareHot }, { x: maeCup, steam: 0.45 }];
}

// ======================================================================================================================================
// Part 1: when Area 20 starts.
// ======================================================================================================================================

const A = times([
  ['BLACK', [300, 1300]],
  ['AIR', [600, 1000]],
  ['BOULDER', [1000, 1180]],
  ['HOP1', [1180, 1450]],
  ['RUN2', [1450, 1560]],
  ['J1', [1560, 1860]],
  ['J2', [1860, 2300]],
  ['RUN3', [2300, 2470]],
  ['HOP2', [2470, 2760]],
  ['FALL', 2760],
  ['BUCKLE', [2760, 3100]],
  ['TURN_D', 3000],
  ['TURN_I', 3150],
  ['CUPDOWN', [3300, 3700]],
  ['REVEAL', [3400, 6000]],
  ['S3', 6000],
  ['M1', 6300],
  ['S4', 8900],
  ['RISE', [8900, 9700]],
  ['K1', 9200],
  ['TURN_D2', 11150],
  ['TURN_I2', 11250],
  ['S5', 11300],
  ['D1', 11500],
  ['S6', 15400],
  ['M2', 15600],
  ['S7', 17700],
  ['I1', 17900],
  ['S8', 20300],
  ['WALK', [20300, 22900]],
  ['K2', 20600],
  ['S9', 22900],
  ['SIT', [23000, 23700]],
  ['M3', 23200],
  ['S10', 26100],
  ['D2', 26300],
  ['S11', 30100],
  ['I2', 30300],
  ['SNAP', 33000],
  ['S12', 33100],
  ['D_TURN', 33300],
  ['BRUSH', [33450, 33900]],
  ['PAINT', [33950, 34300]],
  ['GROW', [34300, 34800]],
  ['OPEN', [34850, 35350]],
  ['GLINT', 35050],
  ['STEP', [35500, 36100]],
  ['CLOSE', [36250, 36500]],
  ['FALL_INK', [36500, 36850]],
  ['S13', 36900],
  ['I_STAND', [36900, 37500]],
  ['BOW1', [37600, 38300]],
  ['SPLIT', [38100, 38600]],
  ['BOW3', [38700, 39400]],
  ['POP1', 39700],
  ['POP2', 39880],
  ['FLICK', 40250],
  ['THUNK', 40420],
  ['S13C', 41400],
  ['BURST', 41550],
  ['S14', 43000],
  ['M_TURN', 43200],
  ['SCOOT', [43200, 43600]],
  ['TIE', [43700, 45000]],
  ['M_BACK', 45100],
  ['SCOOT2', [45100, 45500]],
  ['CUP_UP', 45700],
  ['LIFT', [45900, 46200]],
  ['POUR', [46200, 47200]],
  ['SETPOT', [47200, 47600]],
  ['S14B', 46000],
  ['S14C', 47500],
  ['K3', 47600],
  ['M4', 49400],
  // The last word is hers; the camera climbs into the sun as it fades (Adrian, Nov 15: cut the talk there).
  ['CLIMB', [51900, 54700]],
  ['BLOOM', [53700, 54900]],
  ['S19', 54900],
  ['CARDFALL', [55200, 57500]],
  ['PULL', [58400, 61200]],
  ['BARS_OUT', [60700, 61700]],
  ['END', 61700],
]);
const TALK_A = [
  ['m', 'You told me to run.', A.M1],
  ['k', 'You didn’t.', A.K1],
  ['d', 'Number One says fall back. Both of you.', A.D1],
  ['m', 'Not from here.', A.M2],
  ['i', 'He’s close, then.', A.I1],
  ['k', 'Close enough.', A.K2],
  ['m', 'This one is ours. Go.', A.M3],
  ['d', 'If he walks off this mountain, he’s ours.', A.D2],
  ['i', 'Then he comes to the Academy.', A.I2],
  ['k', 'For him?', A.K3],
  ['m', 'He walked a long way.', A.M4],
].map(([who, text, at]) => ({ who, text, at, show: READ(text) + 250 }));

// His road in: out of runoff.js's jump, onto the boulder, down to the last ledge, over the gap with the cut bridge, across the stair head,
// over the cleft onto the court, where his knees go. Then up, across to her side, down onto the cushion beside her.
function kalA(t) {
  if (t < A.AIR[1]) {
    const u = span(t, ...A.AIR);
    return { x: mix(K_FROM.x, -330, u), y: mix(K_FROM.y, 360, u * u), f: 1, air: true, rot: -0.15 * (1 - u), vx: 9 };
  }
  if (t < A.BOULDER[1]) {
    const x = mix(-330, -272, span(t, ...A.BOULDER));
    return { x, y: 360, f: 1, gait: walk(x + 330, 28, 6), vx: 9 };
  }
  if (t < A.HOP1[1]) return { ...hop({ x: -272, y: 360 }, { x: -188, y: FLOOR }, span(t, ...A.HOP1), 26), f: 1, air: true, vx: 9 };
  if (t < A.RUN2[1]) {
    const x = mix(-188, -126, span(t, ...A.RUN2));
    return { x, y: FLOOR, f: 1, gait: walk(x + 188, 28, 6), vx: 9 };
  }
  if (t < A.J1[1]) return { ...hop({ x: -126, y: FLOOR }, { x: -46, y: 350 }, easeOut(span(t, ...A.J1)), 30), f: 1, air: true, vx: 9 };
  if (t < A.J2[1]) {
    const u = span(t, ...A.J2);
    return { ...hop({ x: -46, y: 350 }, { x: 84, y: FLOOR }, u, 70), f: 1, air: true, rot: ease(u) * TAU, vx: 9 };
  }
  if (t < A.RUN3[1]) {
    const x = mix(84, 182, span(t, ...A.RUN3));
    return { x, y: FLOOR, f: 1, gait: walk(x - 84, 28, 6), vx: 9 };
  }
  if (t < A.HOP2[1]) return { ...hop({ x: 182, y: FLOOR }, { x: 268, y: FLOOR }, span(t, ...A.HOP2), 34), f: 1, air: true, vx: 9 };
  // His knees go: down onto one, a hand on the stones, a short skid.
  if (t < A.RISE[0]) {
    const u = span(t, ...A.BUCKLE);
    return { x: 268 + 9 * easeOut(u), y: FLOOR, f: 1, pose: null, pose2: 'crouch', pu: easeOut(u), sy: 1 - 0.08 * bump(t, A.FALL, A.FALL + 160) };
  }
  if (t < A.WALK[0]) return { x: 277, y: FLOOR, f: 1, pose: 'crouch', pose2: null, pu: ease(span(t, ...A.RISE)) };
  if (t < A.SIT[0]) return { ...stroll(t, 277, KAL_X, ...A.WALK), y: FLOOR };
  // Turns to face the way you'll come, and kneels.
  const tr = turnOf(t, A.SIT[0], 1, -1);
  return { x: KAL_X, y: FLOOR, ...tr, seat: ease(span(t, A.SIT[0] + 120, A.SIT[1])) };
}
const kalSeated = (t) => ({ x: KAL_X, y: FLOOR, f: -1, seat: 1, t });
// The red thread's place on his near arm.
const BAND = [4, -24];

// Her hands at rest in her lap, where the plain drawing puts them (heroes.js farArm / nearArm), so every move starts and ends there.
const REST = { far: [-10, -13.6], near: [7.4, -16.6] };
// Mae: kneeling across the table from the Illusionist, her cup in her hand; she sets it down when he falls. Then she binds his arm,
// turns the spare cup over, and pours.
function maeA(t) {
  let x = MAE_X;
  let f = -1;
  let sx = 1;
  let lean = 0;
  let reach = null;
  if (t < A.CUPDOWN[1]) {
    // The cup at her lips, then down to the table's edge.
    const u = ease(span(t, ...A.CUPDOWN));
    reach = [[-4, -20], [mix(7, 20, u), mix(-36, -27, u)]];
    lean = 0.18 * u;
  } else if (t < A.M_TURN) {
    // Back from the cup to her lap, sitting up, instead of snapping there.
    const u = ease(span(t, A.CUPDOWN[1], A.CUPDOWN[1] + 450));
    if (u < 1) {
      reach = [[mix(-4, REST.far[0], u), mix(-20, REST.far[1], u)], [mix(20, REST.near[0], u), mix(-27, REST.near[1], u)]];
      lean = 0.18 * (1 - u);
    }
  } else if (t < A.M_BACK) {
    const tr = turnOf(t, A.M_TURN, -1, 1);
    f = tr.f;
    sx = tr.sx;
    x = mix(MAE_X, 478, ease(span(t, ...A.SCOOT)));
    const k = worldOf(kalSeated(t), BAND);
    const at = unitsOf({ x, y: FLOOR, f, seat: 1 }, k);
    const go = ease(span(t, A.TIE[0] - 300, A.TIE[0])) * (1 - ease(span(t, A.TIE[1] - 100, A.M_BACK)));
    // Winding the thread: the near hand goes round and round his arm, the far one holds the end.
    const wind = t > A.TIE[0] && t < A.TIE[1] - 200 ? [Math.cos(t / 90) * 2.5, Math.sin(t / 90) * 2.5] : [0, 0];
    reach = [[mix(REST.far[0], at[0] - 3, go), mix(REST.far[1], at[1], go)], [mix(REST.near[0], at[0] + wind[0], go), mix(REST.near[1], at[1] + wind[1], go)]];
    lean = 0.12 * go;
  } else {
    const tr = turnOf(t, A.M_BACK, 1, -1);
    f = tr.f;
    sx = tr.sx;
    x = mix(478, MAE_POUR, ease(span(t, ...A.SCOOT2)));
    // Turn the spare cup over, take the pot by its handle, pour, put it back: one path for the hand, lap to cup to pot to lap.
    const atCup = ease(span(t, A.CUP_UP - 300, A.CUP_UP));
    const atPot = ease(span(t, A.CUP_UP + 50, A.LIFT[0]));
    const home = ease(span(t, A.SETPOT[1], A.SETPOT[1] + 300));
    // She leans in for the cup, less with the pot so it stays at her chest, clear of her face.
    lean = mix(mix(0.26 * atCup, 0.1, atPot), 0, home);
    const me = { x, y: FLOOR, f, seat: 1, lean };
    const cup = unitsOf(me, { x: SPARE + 1, y: TEA.top - 3 });
    const pot = unitsOf(me, potGripAt(POT_X));
    const lift = ease(span(t, ...A.LIFT)) * (1 - ease(span(t, ...A.SETPOT)));
    const pourAt = unitsOf(me, POUR_GRIP);
    const withPot = [mix(pot[0], pourAt[0], lift), mix(pot[1], pourAt[1], lift)];
    const toCup = [mix(REST.near[0], cup[0], atCup), mix(REST.near[1], cup[1], atCup)];
    const toPot = [mix(toCup[0], withPot[0], atPot), mix(toCup[1], withPot[1], atPot)];
    reach = [REST.far, [mix(toPot[0], REST.near[0], home), mix(toPot[1], REST.near[1], home)]];
  }
  return { x, y: FLOOR, f, sx, seat: 1, lean, reach };
}
// Where her hand holds the pot: on the table, and over the spare cup while she pours (spout over the cup).
const potGripAt = (potX) => ({ x: potX + POT_GRIP[0], y: TEA.top + POT_GRIP[1] });
const POUR_TILT = -0.35;
// The spout held just above and right of the cup's mouth, so the tea arcs out of it and falls into the middle (Adrian, Nov 15: aimed).
const POUR_TIP = { x: SPARE + 3, y: TEA.top - 8 };
const CUP_MOUTH = { x: SPARE, y: TEA.top - 5.4 };
const POUR_GRIP = (() => {
  const c = Math.cos(POUR_TILT);
  const n = Math.sin(POUR_TILT);
  // The spout's tip relative to the grip, turned with the pot; the grip goes where that puts the tip over the cup.
  const dx = POT_SPOUT[0] - POT_GRIP[0];
  const dy = POT_SPOUT[1] - POT_GRIP[1];
  const tip = { x: dx * c - dy * n, y: dx * n + dy * c };
  return { x: POUR_TIP.x - tip.x, y: POUR_TIP.y - tip.y };
})();
// Her own cup goes down where her hand is when she lets it go.
const MAE_CUP = (() => worldOf({ ...maeA(A.CUPDOWN[1] - 1), y: FLOOR }, [20, -27]).x)();

// Dusk: standing by the table, hands folded; she turns to him, back to Mae, then away: the brush, the stroke, the door, in.
const DUSK_REST = [[8, -20], [9, -21]];
const lerp2 = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
function duskA(t) {
  let tr = turnOf(t, A.TURN_D, 1, -1);
  if (t >= A.TURN_D2) tr = turnOf(t, A.TURN_D2, -1, 1);
  if (t >= A.D_TURN) tr = turnOf(t, A.D_TURN, 1, -1);
  const s = { x: DUSK_X, y: FLOOR, ...tr, reach: DUSK_REST, alpha: 1 };
  if (t < A.BRUSH[0]) return s;
  // Up over her shoulder for the brush, out to where the stroke starts, down through it, lowered while the ink grows.
  const back = [-3, -42];
  let near;
  if (t < A.PAINT[0]) {
    const u = span(t, ...A.BRUSH);
    near = u < 0.5 ? lerp2(DUSK_REST[1], back, ease(u * 2)) : lerp2(back, PAINT_FROM, ease(u * 2 - 1));
  } else if (t < A.PAINT[1]) near = lerp2(PAINT_FROM, PAINT_TO, easeOut(span(t, ...A.PAINT)));
  else near = lerp2(PAINT_TO, [10, -22], ease(span(t, A.GROW[0], A.OPEN[0])));
  s.reach = [DUSK_REST[0], near];
  s.brush = true;
  // Into the door: a few steps, fading as she passes inside.
  if (t >= A.STEP[0]) {
    Object.assign(s, stroll(t, DUSK_X, INK_X + 2, ...A.STEP, 12));
    s.f = -1;
    s.alpha = 1 - ease(span(t, A.STEP[0] + 300, A.STEP[1]));
  }
  return s;
}
// The Illusionist: kneeling, riffling his deck; he snaps it shut, stands, bows; three of him bow; two go; the last flicks a card.
function illuA(t, copy = 0) {
  let tr = turnOf(t, A.TURN_I, 1, -1);
  if (t >= A.TURN_I2) tr = turnOf(t, A.TURN_I2, -1, 1);
  const seat = 1 - ease(span(t, ...A.I_STAND));
  const bow = bump(t, ...A.BOW1) * (copy ? 0 : 1) + bump(t, ...A.BOW3);
  const x = ILLU_X + copy * 40 * ease(span(t, ...A.SPLIT));
  if (t >= A.I_STAND[0]) {
    const flick = t >= A.FLICK - 160 ? bump(t, A.FLICK - 160, A.FLICK + 260) : 0;
    // The flick grows out of wherever his hands are, so they don't jump to it.
    const far = [mix(-6, -12, bow), mix(-18, -20, bow)];
    const near = [mix(8, 6, bow), mix(-21, -31, bow)];
    const up = [[mix(far[0], -8, flick), mix(far[1], -20, flick)], [mix(near[0], 15, flick), mix(near[1], -30, flick)]];
    // While he rises his hands come away from the shut deck in his lap.
    const reach = up.map((h, i) => [mix(h[0], KNEEL_HANDS[i][0], seat), mix(h[1], KNEEL_HANDS[i][1], seat)]);
    return { x, y: FLOOR, f: 1, sx: 1, seat, rot: 0.42 * bow, reach };
  }
  return { x, y: FLOOR, ...tr, seat: 1, reach: [KNEEL_HANDS[0], [KNEEL_HANDS[1][0] - 4 * riffle(t), KNEEL_HANDS[1][1] - 3 * riffle(t)]] };
}
const KNEEL_HANDS = [[10, -22], [12, -21]];
// While he riffles, his near hand works back and forth.
const riffle = (t) => (t < A.SNAP ? Math.max(0, Math.sin(t / 260)) : 0);
// The card he flicks into the trunk: from his hand at the flick to the bark.
const CARD_FROM = (() => worldOf(illuA(A.FLICK), [15, -30]))();

const CARD_REST = { x: VOW_CLIMB.start.x + 20, y: VOW_CLIMB.start.y };

function propsA(t) {
  return {
    stain: t >= A.FALL_INK[0] ? 0.6 * ease(span(t, A.FALL_INK[0], A.FALL_INK[1] + 400)) : 0,
    cushions: CUSHIONS,
    cups: [{ x: ILLU_CUP }, { x: DUSK_CUP, steam: 0.3 }, { x: SPARE, up: t >= A.CUP_UP, steam: t >= A.POUR[0] + 300 ? 1 : 0 }, ...(t >= A.CUPDOWN[1] ? [{ x: MAE_CUP, steam: 0.45 }] : [])],
    pot: t >= A.LIFT[0] && t < A.SETPOT[1] ? null : POT_X,
    card: t >= A.THUNK ? 1 : 0,
    wob: t >= A.THUNK ? Math.sin((t - A.THUNK) / 28) * 0.3 * Math.exp(-(t - A.THUNK) / 260) : 0,
    andon: { x: ANDON_X, lit: 1, rot: Math.sin((t - A.FALL) / 70) * 0.12 * Math.exp(-Math.max(0, t - A.FALL) / 300) * (t >= A.FALL ? 1 : 0) },
  };
}
// The way they sit through the walk, and how Part 2 finds them.
const WALK_PROPS = { stain: 0.6, cushions: CUSHIONS, cups: laterCups(MAE_CUP), pot: POT_X, card: 1, wob: 0, andon: { x: ANDON_X, lit: 1, rot: 0 } };

// The two of them at their tea as you walk in (his thread on, her umbrella against the tree), baked once. Origin: x 0, the court's floor.
const seatedSprite = () =>
  sprite('tea-seated', [MAE_POUR - 40, -80, KAL_X - MAE_POUR + 80, 84], (g) => {
    g.translate(0, -FLOOR);
    const k = { x: KAL_X, y: FLOOR, f: -1, seat: 1 };
    person(g, KALPE, k, 0);
    band(g, worldOf(k, BAND), 0);
    shutBrolly(g, LEANING.foot, LEANING.a);
    person(g, MAE_O, { x: MAE_POUR, y: FLOOR, f: -1, seat: 1 }, 200);
  });

export function createTeaOpen(you, name, met, hooks = {}) {
  let start = null;
  let lastT = null;
  let skipped = false;
  let walking = false;
  let youO = null;
  let youAt = { ...VOW_CLIMB.start };
  let cam = { x: 0, y: 0, z: 1, view: null };
  const parts = makeParts();
  const fired = new Set();
  const once = (k, at, t, fn) => {
    if (t >= at && !fired.has(k)) {
      fired.add(k);
      if (!skipped) fn();
    }
  };
  const tOf = (now) => (start === null ? 0 : now - start);
  setVowTea(null);

  function toWalk() {
    if (walking) return;
    walking = true;
    parts.clear();
    setSong('vow');
    hooks.walk?.();
  }

  function events(t) {
    once('open', 0, t, () => (setSong('none'), play('wind')));
    once('toll', 400, t, () => play('toll'));
    once('land1', A.AIR[1], t, () => (play('step'), parts.dust(-330, 360, 4, 0.8)));
    [A.BOULDER[0] + 90, A.HOP1[1], A.RUN2[0] + 60, A.RUN3[0], A.RUN3[0] + 90].forEach((at, i) => once(`fs${i}`, at, t, () => play('step')));
    once('hop1', A.HOP1[0], t, () => play('hop'));
    once('j1', A.J1[0], t, () => (play('hop'), parts.dust(-126, FLOOR, 3)));
    once('j2', A.J2[0], t, () => (play('hop2'), play('swoosh')));
    once('land2', A.J2[1], t, () => (play('step'), parts.dust(84, FLOOR, 5)));
    once('hop2', A.HOP2[0], t, () => play('hop'));
    once('fall', A.FALL, t, () => {
      play('thud');
      play('skid');
      play('creak');
      Fx.addShake(3);
      parts.dust(268, FLOOR, 9, 1.2);
      parts.petals(300, FLOOR - 40, 24, 1.4);
      parts.ring(270, FLOOR, { r1: 50, dur: 600, sq: 0.25, w: 1.6, c: '230,220,200' });
    });
    once('turnd', A.TURN_D, t, () => play('cloth'));
    once('turni', A.TURN_I, t, () => play('cloth'));
    once('cupdown', A.CUPDOWN[1], t, () => play('cup'));
    once('reveal', A.REVEAL[0] + 200, t, () => play('reveal'));
    once('song', A.REVEAL[0] + 900, t, () => setSong('vow'));
    once('rise', A.RISE[0], t, () => play('cloth'));
    once('turnback', A.TURN_D2, t, () => play('cloth'));
    // Number One: the music drops out under it.
    once('tense', A.D1 - 200, t, () => (setSong('none'), play('drone')));
    for (let i = 0; i < 18; i++) {
      const at = A.S5 + i * 1640;
      if (at < A.SNAP) once(`rf${i}`, at, t, () => play('riffle'));
    }
    once('walk', A.WALK[0], t, () => play('cloth'));
    [0.2, 0.42, 0.64, 0.86].forEach((u, i) => once(`ks${i}`, mix(...A.WALK, u), t, () => play('step')));
    once('sit', A.SIT[0] + 200, t, () => play('cloth'));
    once('beat', A.D2 - 300, t, () => play('heartbeat'));
    once('snap', A.SNAP, t, () => (play('snap'), play('cardflick')));
    once('dturn', A.D_TURN, t, () => play('cloth'));
    once('brush', A.BRUSH[0] + 150, t, () => play('cloth'));
    once('paint', A.PAINT[0], t, () => play('swoosh'));
    once('spatter', A.PAINT[1] - 60, t, () => {
      for (let i = 0; i < 7; i++) parts.add({ k: 'drop', x: INK_X + rand(-2, 2), y: FLOOR - rand(20, 30), vx: -rand(0.02, 0.1), vy: -rand(0.02, 0.08), g: 0.0007, s: rand(0.5, 1.1), life: rand(600, 900), floor: FLOOR });
    });
    once('grow', A.GROW[0], t, () => (play('inkrise'), play('drip')));
    once('open', A.OPEN[0], t, () => play('whisper'));
    once('glint', A.GLINT, t, () => play('glint'));
    once('step', A.STEP[0], t, () => play('cloth'));
    once('shut', A.CLOSE[1] - 80, t, () => play('blink'));
    once('runs', A.FALL_INK[0], t, () => {
      play('drip');
      for (let i = 0; i < 16; i++) parts.add({ k: 'drop', x: INK_X + rand(-3, 3), y: FLOOR - rand(10, 100), vx: rand(-0.03, 0.03), vy: rand(0, 0.05), g: 0.0009, s: rand(0.6, 1.5), life: rand(500, 900), floor: FLOOR });
      parts.ring(INK_X, FLOOR, { r1: 34, dur: 600, sq: 0.22, w: 1.4, c: '60,80,140' });
    });
    once('istand', A.I_STAND[0], t, () => play('cloth'));
    once('bow1', A.BOW1[0] + 100, t, () => play('cloth'));
    once('split', A.SPLIT[0], t, () => {
      play('smokebomb');
      play('blink');
      parts.smoke(ILLU_X - 20, FLOOR - 24, 6, '226,220,210', 0.8);
      parts.smoke(ILLU_X + 20, FLOOR - 24, 6, '226,220,210', 0.8);
    });
    once('pop1', A.POP1, t, () => (play('vanish'), parts.smoke(ILLU_X - 40, FLOOR - 26, 9), parts.sparks(ILLU_X - 40, FLOOR - 30, 8, GOLD)));
    once('pop2', A.POP2, t, () => (play('vanish'), parts.smoke(ILLU_X + 40, FLOOR - 26, 9), parts.sparks(ILLU_X + 40, FLOOR - 30, 8, GOLD)));
    once('flick', A.FLICK, t, () => play('cardflick'));
    once('thunk', A.THUNK, t, () => (play('thunk'), Fx.addShake(1), parts.add({ k: 'dot', c: '#3a2a20', x: TEA.card.x, y: TEA.card.y, vx: -0.05, vy: -0.05, g: 0.0005, s: 1.4, life: 400 })));
    once('burst', A.BURST, t, () => {
      play('cardburst');
      play('flap');
      for (let i = 0; i < 64; i++) {
        const a = rand(0, TAU);
        const sp = rand(0.04, 0.2);
        parts.add({ k: 'card', x: ILLU_X + rand(-8, 8), y: FLOOR - rand(8, 52), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.06, g: 0.00016, drag: 0.996, rot: rand(-1, 1), vr: rand(-0.008, 0.008), fl: rand(0, TAU), vf: rand(0.008, 0.02), s: rand(0.9, 1.2), life: rand(2200, 3200), wind: 0.000014, floor: FLOOR });
      }
      parts.smoke(ILLU_X, FLOOR - 26, 8, '230,224,214', 1);
      parts.ring(ILLU_X, FLOOR - 26, { r1: 70, dur: 500, w: 1.6, c: '255,230,170' });
    });
    once('quiet', A.S14, t, () => setSong('vow'));
    once('mturn', A.M_TURN, t, () => play('cloth'));
    once('tie', A.TIE[0] + 200, t, () => play('cloth'));
    once('cupup', A.CUP_UP, t, () => play('cup'));
    once('lift', A.LIFT[0], t, () => play('cup'));
    once('pour', A.POUR[0] + 100, t, () => play('pour'));
    once('setpot', A.SETPOT[1] - 100, t, () => play('cup'));
    once('bloom', A.CLIMB[0] + 600, t, () => play('reveal'));
    // Hard cut to the rig: the night's wind, the bell behind you.
    once('rig', A.S19, t, () => (setSong('none'), play('wind'), play('gust')));
    once('cardland', A.CARDFALL[1], t, () => play('paper'));
    once('walkon', A.BARS_OUT[0], t, () => setSong('vow'));
  }

  // ---------- The camera, shot by shot (each beat its own kind of shot; cuts on action) ----------
  function shotAt(t) {
    const at = (x, y, z, roll = 0) => ({ x, y, z, roll });
    const blend = (a, b, u) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u), roll: mix(a.roll ?? 0, b.roll ?? 0, u) });
    const dolly = (a, b, t0, t1) => blend(a, b, ease(span(t, t0, t1)));
    const held = (c, a) => {
      const h = handheld(t, a);
      return { ...c, x: c.x + h.x, y: c.y + h.y };
    };
    // A little life in a still frame: the slowest drift.
    const breathe = (c) => held(c, 0.35);
    const v = cam.view ?? { l: -70, t: -79, w: 1100, h: 619 };
    // 1 The run: tracking him, a step ahead, the ledges rushing past underneath.
    if (t < A.FALL) {
      const ahead = (dt) => kalA(Math.min(A.FALL - 1, t + dt));
      const kx = (ahead(-60).x + ahead(0).x + ahead(80).x + ahead(160).x) / 4;
      const ky = (ahead(-80).y + ahead(0).y + ahead(80).y) / 3;
      return held(at(kx + 40, 372 + (ky - FLOOR) * 0.4, 2.15), 1.2);
    }
    // 2 Cut on the fall: low at his knee, still; then pulling back and up off him to all of them under the cherry.
    if (t < A.S3) return dolly(at(282, 404, 3.4), at(392, 356, 1.95), A.REVEAL[0], A.REVEAL[1]);
    // 3 Mae, close and still: she doesn't startle.
    if (t < A.S4) return breathe(at(MAE_X - 6, 393, 3.7));
    // 4 Cut on his rise: him, the camera tilting up with him as he stands.
    if (t < A.S5) return dolly(at(278, 400, 3.1), at(278, 384, 3.1), A.RISE[0], A.RISE[1]);
    // 5 The guests together: Dusk standing, the Illusionist kneeling, his deck going; a slow sideways dolly.
    if (t < A.S6) return dolly(at(344, 380, 2.6), at(360, 378, 2.6), A.S5, A.S6);
    // 6 A push in on Mae.
    if (t < A.S7) return dolly(at(MAE_X - 4, 392, 2.8), at(MAE_X - 6, 393, 3.8), A.S6, A.S7);
    // 7 From his hands up to his mask.
    if (t < A.S8) return dolly(at(ILLU_X + 14, 404, 4.6), at(ILLU_X + 6, 392, 3.6), A.S7 + 200, A.S7 + 1600);
    // 8 Tracking alongside Kalpe as he walks round to her side, everyone passing behind him.
    if (t < A.S9) return at(kalA(t).x - 36, 384, 2.3);
    // 9 Over Mae's shoulder: her at the right edge, the two of them across the table.
    if (t < A.S10) {
      const z = 2.35;
      return breathe(at(MAE_X - (v.w / z) * 0.36, 382, z));
    }
    // 10 Dusk, low and still, looking down at the table.
    if (t < A.S11) return breathe(at(DUSK_X + 6, 396, 3.0));
    // 11 The Illusionist, a slow push, until the deck snaps shut.
    if (t < A.S12) return dolly(at(ILLU_X + 4, 392, 3.0), at(ILLU_X + 4, 391, 3.4), A.S11, A.SNAP);
    // 12 Cut on the snap: on Dusk, steady, a slow push in as she paints her door and goes through it.
    if (t < A.S13) return breathe(dolly(at(DUSK_X - 2, 384, 2.5), at(INK_X + 4, 378, 3.0), A.S12, A.CLOSE[1]));
    // 13 The bow, the three of him, the two going; steady.
    if (t < A.THUNK) return breathe(at(ILLU_X + 6, 378, 2.45));
    // 13b Insert: the card in the bark, quivering.
    if (t < A.S13C) return at(TEA.card.x - 3, TEA.card.y, 4.8);
    // 13c Wide: he bursts into cards.
    if (t < A.S14) return dolly(at(388, 362, 2.0), at(392, 360, 1.85), A.S13C, A.S14);
    // 14 The two of them alone: still, a two-shot.
    if (t < A.S14B) return breathe(at(482, 390, 2.8));
    // 14b Insert: the pour.
    if (t < A.S14C) return dolly(at(SPARE + 4, 398, 4.4), at(SPARE + 2, 397, 4.7), A.S14B, A.S14C);
    // 14c Two-shot again, wider, from a little behind them, through her last line; then the camera climbs the trunk, through the
    // blossom, into the sun.
    if (t < A.S19) {
      const still = at(472, 384, 2.4);
      if (t < A.CLIMB[0]) return breathe(still);
      const u = ease(span(t, ...A.CLIMB));
      return { x: mix(still.x, SUN.x, u), y: mix(still.y, SUN.y + 20, u), z: mix(2.4, 2.3, u), roll: 0 };
    }
    // 19 Hard cut: you on the rig, standing as you'll play; then out to the walk's own framing.
    const home = v.l + v.w / 2;
    const walkCam = at(Math.max(VOW_CLIMB.dx + home, Math.min(home, youAt.x)), v.t + v.h / 2, 1);
    const close = held(at(youAt.x + 14, youAt.y - 30, 3.2), 0.5);
    return blend(close, walkCam, ease(span(t, ...A.PULL)));
  }

  function drawPeople(g, t, now) {
    const at = t >= A.S19 ? null : t;
    if (at === null) return;
    // Dusk and her ink door: the dark behind her, the ink over her once she steps in.
    const d = duskA(t);
    let y0 = 0;
    let y1 = 0;
    if (t >= A.PAINT[0]) {
      const stand = { x: DUSK_X, y: FLOOR, f: -1 };
      const from = worldOf(stand, PAINT_FROM).y + BRUSH_TIP[1];
      const to = worldOf(stand, PAINT_TO).y + BRUSH_TIP[1];
      const grow = easeOut(span(t, ...A.GROW));
      y0 = mix(from, INK_TOP, grow);
      y1 = t < A.PAINT[1] ? mix(from, to, easeOut(span(t, ...A.PAINT))) : mix(to, FLOOR, grow);
      // Shut, it runs down into the stones.
      y0 = mix(y0, FLOOR, easeIn(span(t, ...A.FALL_INK)));
    }
    const open = ease(span(t, ...A.OPEN)) * (1 - easeIn(span(t, ...A.CLOSE)));
    const inFront = t >= A.STEP[0];
    inkDoor(g, y0, y1, open, 'in', t);
    if (!inFront) inkDoor(g, y0, y1, open, 'lips', t);
    person(g, DUSK_O, d, now + 400);
    if (d.brush && d.alpha > 0.01) {
      g.globalAlpha = d.alpha;
      brush(g, worldOf(d, d.reach[1]), d.f);
      g.globalAlpha = 1;
    }
    if (inFront) inkDoor(g, y0, y1, open, 'lips', t);
    // Her glasses catch the light as the door opens; once she's in, her lenses are the last of her in the dark.
    glint(g, DUSK_X - 4, FLOOR - 50, bump(t, A.GLINT, A.GLINT + 380));
    const lenses = span(t, A.STEP[1] - 150, A.STEP[1] + 100) * (1 - span(t, A.CLOSE[0], A.CLOSE[0] + 180));
    if (lenses > 0) {
      g.globalAlpha = lenses * 0.9;
      stamp(g, glow(6, '200,215,255'), INK_X, FLOOR - 51);
      g.fillStyle = '#e6eeff';
      for (const ox of [-2.6, 1.4]) g.fillRect(INK_X + ox, FLOOR - 51.5, 1.4, 1);
      g.globalAlpha = 1;
    }
    // The Illusionist, and the two copies once he splits.
    if (t < A.BURST) {
      const real = illuA(t);
      person(g, ILLU_O, real, now + 900);
      if (t >= A.SPLIT[0]) {
        for (const [copy, gone] of [[-1, A.POP1], [1, A.POP2]]) {
          if (t >= gone) continue;
          const s = illuA(t, copy);
          person(g, ILLU_O, { ...s, alpha: ease(span(t, A.SPLIT[0], A.SPLIT[0] + 200)) }, now + 900);
        }
      }
      // His deck: riffling in his hands, then shut; gone when he stands.
      if (t < A.I_STAND[0]) {
        const a = worldOf(real, real.reach[0]);
        const b = worldOf(real, real.reach[1]);
        deck(g, a, b, t, t < A.SNAP);
      }
    }
    // The card in flight.
    if (t >= A.FLICK && t < A.THUNK) {
      const u = span(t, A.FLICK, A.THUNK);
      g.save();
      g.translate(mix(CARD_FROM.x, TEA.card.x, u), mix(CARD_FROM.y, TEA.card.y, u) - Math.sin(Math.PI * u) * 6);
      g.rotate(u * 12);
      stamp(g, cardSprite(false), 0, 0);
      g.restore();
    }
    // Mae, and him; his thread once it's tied.
    const m = maeA(t);
    const k = t < A.SIT[0] ? kalA(t) : { ...kalA(t) };
    const bandOn = t >= A.TIE[1] - 200;
    // He walks in front of everyone; seated, he's beside her.
    const drawK = () => {
      person(g, KALPE, k, now);
      if (bandOn) band(g, worldOf(k, BAND), t);
    };
    if (t >= A.SIT[0]) drawK();
    shutBrolly(g, LEANING.foot, LEANING.a);
    person(g, MAE_O, m, now + 200);
    // Her cup in her hand until she sets it down.
    if (t < A.CUPDOWN[1]) {
      const hand = worldOf(m, m.reach[1]);
      stamp(g, cupSprite(true), hand.x, hand.y + 3);
    }
    // The pot in her hand while she pours, and the stream (Adrian, Nov 15: smoother, aimed). The tilt starts as the lift ends, in one move.
    if (t >= A.LIFT[0] && t < A.SETPOT[1]) {
      const hand = worldOf(m, m.reach[1]);
      const tilt = POUR_TILT * ease(span(t, A.POUR[0] - 120, A.POUR[0] + 260)) * (1 - ease(span(t, A.POUR[1] - 220, A.POUR[1] + 160)));
      g.save();
      g.translate(hand.x, hand.y);
      g.rotate(tilt);
      stamp(g, potSprite(), -POT_GRIP[0], -POT_GRIP[1]);
      g.restore();
      // The stream's head runs down to the cup, then its tail leaves the spout and follows it in.
      const head = ease(span(t, A.POUR[0] + 200, A.POUR[0] + 360));
      const tail = ease(span(t, A.POUR[1] - 260, A.POUR[1] - 80));
      if (head > tail) {
        const c = Math.cos(tilt);
        const n = Math.sin(tilt);
        const dx = POT_SPOUT[0] - POT_GRIP[0];
        const dy = POT_SPOUT[1] - POT_GRIP[1];
        const tip = { x: hand.x + dx * c - dy * n, y: hand.y + dx * n + dy * c };
        // Out along the spout, then down: a quadratic from the tip to the cup's mouth.
        const ctl = { x: tip.x - 2.4 + Math.sin(t / 70) * 0.3, y: tip.y + 2.4 };
        const pt = (u) => ({ x: (1 - u) * (1 - u) * tip.x + 2 * (1 - u) * u * ctl.x + u * u * CUP_MOUTH.x, y: (1 - u) * (1 - u) * tip.y + 2 * (1 - u) * u * ctl.y + u * u * CUP_MOUTH.y });
        g.lineCap = 'round';
        g.lineJoin = 'round';
        for (const [color, width] of [['rgba(70,30,8,.55)', 2.6], ['#c9852e', 1.7], ['rgba(255,226,160,.85)', 0.55]]) {
          g.strokeStyle = color;
          g.lineWidth = width;
          g.beginPath();
          for (let i = 0; i <= 10; i++) {
            const q = pt(tail + ((head - tail) * i) / 10);
            i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y);
          }
          g.stroke();
        }
        g.lineCap = 'butt';
        g.lineJoin = 'miter';
      }
      // Drops jumping at the mouth while it runs, and the tea rising to the rim.
      if (head >= 1 && tail <= 0) {
        g.fillStyle = 'rgba(232,180,110,.8)';
        for (const [ox, ph] of [[-1.8, 0], [1.6, 1.7], [0.2, 3.1]]) {
          const up = Math.abs(Math.sin(t / 55 + ph)) * 1.8;
          g.fillRect(CUP_MOUTH.x + ox - 0.35, CUP_MOUTH.y - 0.8 - up, 0.7, 0.7);
        }
      }
      const fill = ease(span(t, A.POUR[0] + 360, A.POUR[1] - 120));
      if (fill > 0) {
        g.fillStyle = '#a8662a';
        g.beginPath();
        g.ellipse(CUP_MOUTH.x, CUP_MOUTH.y + 1.4 - fill * 1, 2.4 + fill * 0.4, 0.6, 0, 0, TAU);
        g.fill();
      }
    }
    if (t < A.SIT[0]) drawK();
  }

  return {
    get escape() {
      return !walking;
    },
    tick(now) {
      start ??= now;
      const t = tOf(now);
      const dt = lastT === null ? 0 : Math.max(0, Math.min(50, t - lastT));
      lastT = t;
      if (met) return toWalk();
      if (walking) return;
      events(t);
      parts.tick(dt);
      if (t >= A.END) toWalk();
    },
    done: () => walking,
    skip(now) {
      if (walking) return;
      skipped = true;
      start = now - A.END;
      toWalk();
    },
    back(g, now) {
      if (walking || start === null) return;
      const t = tOf(now);
      if (t >= A.S19 || t < A.FALL) return;
      // Light through the canopy, turning slowly round the sun.
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.12 + 0.1 * span(t, ...A.CLIMB);
      g.translate(SUN.x, SUN.y);
      g.rotate(t * 0.00002);
      stamp(g, raysSprite(), 0, 0);
      g.restore();
    },
    hero(g, o, id, now) {
      if (id === you) {
        youO = { ...o };
        youAt = { x: o.x, y: o.y };
        return !walking;
      }
      // Mae and Kalpe are this film's (and sit at their tea through the walk); nobody else is in the room.
      return true;
    },
    front(g, now) {
      if (start === null) return;
      const t = walking ? A.END : tOf(now);
      // Their tea, and the two of them at it.
      if (t < A.S19 || walking) {
        drawTea(g, now, walking ? WALK_PROPS : propsA(t));
        if (walking) {
          // They sit still through the walk, so they're stamped (this is play, not film; see "Keeping it fast").
          stamp(g, seatedSprite(), 0, FLOOR);
        } else drawPeople(g, t, now);
      }
      // His card on the rig at your boots: falling, then lying there.
      if (t >= A.CARDFALL[0]) {
        const u = span(t, ...A.CARDFALL);
        const from = { x: CARD_REST.x + 70, y: CARD_REST.y - 250 };
        const x = mix(from.x, CARD_REST.x, u) + Math.sin(u * Math.PI * 3) * 16 * (1 - u);
        const y = mix(from.y, CARD_REST.y - 0.6, u);
        g.save();
        g.translate(x, y);
        if (u < 1) {
          g.rotate(Math.sin(u * 9) * 0.6);
          g.scale(Math.max(0.1, Math.abs(Math.cos(u * 11))), 1);
          stamp(g, cardSprite(Math.cos(u * 11) < 0), 0, 0);
        } else {
          g.rotate(Math.PI / 2 - 0.08);
          g.scale(0.3, 1);
          stamp(g, cardSprite(false), 0, 0);
        }
        g.restore();
      }
      if (walking) return;
      // You on the rig, standing idle as the walk starts (Adrian, Nov 15: no kneel, so the hand-over to play isn't a cut).
      if (t >= A.S19 && youO) person(g, youO, { x: youAt.x, y: youAt.y, f: 1 }, now);
      parts.draw(g);
    },
    camera(now, view) {
      cam.view = view;
      const west = -VOW_CLIMB.dx;
      if (walking) return null;
      const c = shotAt(tOf(now));
      cam = { ...c, view };
      return { ...c, west };
    },
    bars(now) {
      if (walking || start === null) return 0;
      return 1 - ease(span(tOf(now), ...A.BARS_OUT));
    },
    over(g, now, v, at) {
      if (walking || start === null) return;
      const t = tOf(now);
      const rig = t >= A.S19;
      const out = span(t, ...A.BARS_OUT);
      g.globalAlpha = 1 - out;
      g.drawImage(grade(v, rig ? 'night' : 'dawn'), v.l, v.t, v.w, v.h);
      g.globalAlpha = 1;
      if (!rig && t >= A.FALL) {
        bokeh(g, v, t, clamp01((cam.z - 2.4) / 0.8));
        const glare = 0.3 + 0.35 * bump(t, A.REVEAL[0], A.S3 + 600) + 0.7 * span(t, ...A.CLIMB);
        flare(g, v, at, glare);
      }
      grain(g, v);
      // The climb into the sun ends in light; the cut to the rig comes out of it.
      const bloom = rig ? 0.85 * (1 - span(t, A.S19, A.S19 + 450)) : 0.9 * easeIn(span(t, ...A.BLOOM));
      if (bloom > 0) {
        g.globalAlpha = bloom;
        g.fillStyle = '#fff1d6';
        g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
        g.globalAlpha = 1;
      }
      const black = 1 - span(t, ...A.BLACK);
      if (black > 0) {
        g.globalAlpha = black;
        g.fillStyle = '#000';
        g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
        g.globalAlpha = 1;
      }
      subtitles(g, v, t, TALK_A, name);
    },
    leave() {},
    gone: () => false,
  };
}

function subtitles(g, v, t, list, name) {
  for (const l of list) {
    const age = t - l.at;
    if (age < 0 || age >= l.show) continue;
    drawSubtitle(g, v, l.who === 'you' ? name : NAMES[l.who], l.text, age, l.show);
  }
}

// ======================================================================================================================================
// Part 2: when you land on the stair head.
// ======================================================================================================================================

const B = times([
  ['BARS', [0, 500]],
  ['RISE_K', [700, 1400]],
  ['RISE_M', [900, 1600]],
  ['SB1', 2600],
  ['SB2', 3800],
  ['Y1', 3900],
  ['SC', 5900],
  ['M1', 6100],
  ['SD', 9700],
  ['K1', 9800],
  ['SE', 12300],
  ['Y2', 12400],
  ['SF', 14700],
  ['MWALK', [14700, 17300]],
  ['SG', 17300],
  ['AIM', [17300, 18000]],
  ['SHOT', 18300],
  ['BULLET', [18300, 18420]],
  ['HIT', 18420],
  ['SI1', 21400],
  ['Y3', 21600],
  ['SI2', 23300],
  ['M2', 23600],
  ['SJ', 27200],
  ['MBACK', [27200, 29300]],
  ['K2', 27500],
  ['KSTEP', [27600, 28600]],
  ['SK', 31000],
  ['Y4', 31200],
  ['DRAW', 34200],
  ['CARD', 34900],
  ['BACK', [37000, 38600]],
  ['DONE', 38700],
]);
const TALK_B = [
  ['you', 'Who was here?', B.Y1],
  ['m', 'Friends. They had somewhere to be.', B.M1],
  ['k', 'You’ll meet them.', B.K1],
  ['you', 'Mae. Kalpe.', B.Y2],
  ['you', 'Your own hall.', B.Y3],
  ['m', 'We married here. No one else gets it.', B.M2],
  ['k', 'He keeps what he wins. Not this.', B.K2],
  ['you', 'Who does?', B.Y4],
].map(([who, text, at]) => ({ who, text, at, show: READ(text) + 250 }));
// Time slows as she aims and the round crawls to the lantern, and stops for a breath on the hit.
const SLOW_B = warp([[B.SHOT - 300, B.HIT, 0.3], [B.HIT, B.HIT + 5, 0.035]]);
// Where she stands to shoot (Adrian, Nov 15: her pistol, not the umbrella; she shoots a lantern on the hall and the fire starts there).
const MAE_AIM = 344;
// The paper lantern on the hall's left eave (vow.js LANTERNS[0], hung at 22, 246): its middle. vow.js stops drawing it once the hall is lit.
const LAMP = { x: 22, y: 262 };
// How far lit the hall is from the shot on: past vow.js's FIRES[1], the flame where that lantern hung.
const LIT = 0.85;
// Her near hand and the pistol's angle (own units, facing you, up is negative) when she aims at it, and when she aims level at you.
const AIM_A = Math.atan2(LAMP.y - (FLOOR + SHOULDER[1]), MAE_AIM - SHOULDER[0] - LAMP.x);
const AIM_HAND = [SHOULDER[0] + 14 * Math.cos(AIM_A), SHOULDER[1] + 14 * Math.sin(AIM_A)];
// Carried between shots (Dec 14: not level at the waist): her arm down, the muzzle at the floor.
const CARRY_A = 1;
const CARRY_HAND = [SHOULDER[0] + 13 * Math.cos(CARRY_A), SHOULDER[1] + 13 * Math.sin(CARRY_A)];
const LEVEL_HAND = [SHOULDER[0] + 14, SHOULDER[1]];
const MAE_ARMED = { ...MAE_O, sniperGun: PISTOL };
// The rematch starts just before the draw: the rest happened off screen.
const MET_FROM = B.DRAW - 900;

export function teaEntrance(stop, you, boss, card, met, name = 'You') {
  const ALSO = boss + 1;
  const [MAE_END] = stop.start.boss;
  const [KAL_END] = stop.start.also;
  let start = null;
  let lastT = null;
  let barsOut = null;
  let skipped = false;
  let youO = null;
  let youAt = { x: 100, y: FLOOR };
  let cam = { x: 0, y: 0, z: 1, view: null };
  const parts = makeParts();
  const off = met ? SLOW_B.realAt(MET_FROM) : 0;
  const fired = new Set();
  const once = (k, at, t, fn) => {
    if (t >= at && !fired.has(k)) {
      fired.add(k);
      if (!skipped && at >= (met ? MET_FROM : 0)) fn();
    }
  };
  const tOf = (now) => SLOW_B.storyAt(now - start + off);
  setVowTea(null);
  // A rematch: the hall's been burning since before.
  if (met) lightVow(LIT);

  // Kalpe: up off his cushion; later a step out to his side; then the draw.
  function kalB(t) {
    const seat = 1 - ease(span(t, ...B.RISE_K));
    if (t < B.KSTEP[0]) return { x: KAL_X, y: FLOOR, f: -1, seat };
    if (t < B.KSTEP[1]) return { ...stroll(t, KAL_X, KAL_END, ...B.KSTEP), y: FLOOR };
    const tr = turnOf(t, B.KSTEP[1], 1, -1);
    // Into his guard on the draw; out of it again as the camera pulls out, so the fight's own Kalpe takes over standing.
    return { x: KAL_END, y: FLOOR, ...tr, pose: null, pose2: 'stance', pu: ease(span(t, B.DRAW, B.DRAW + 280)) * (1 - ease(span(t, B.BACK[0] + 200, B.BACK[1]))) };
  }
  // Mae: up (her umbrella stays against the cherry); out toward you; her pistol up at the lantern on the eave; the shot, its kick; held
  // on the fire, lowered; back to his side; at the draw, up again, level at you.
  function maeB(t) {
    const seat = 1 - ease(span(t, ...B.RISE_M));
    const side = [-4, -18];
    if (t < B.MWALK[0]) return { x: MAE_POUR, y: FLOOR, f: -1, seat, reach: [[-4, -19], [8, -20]] };
    if (t < B.AIM[0]) {
      const w = stroll(t, MAE_POUR, MAE_AIM, ...B.MWALK);
      return { x: w.x, y: FLOOR, f: -1, gait: w.gait, vx: w.vx, reach: [[w.gait ? w.gait.arms[0][0] : -4, -18], [9, -20]] };
    }
    if (t < B.MBACK[0]) {
      const up = ease(span(t, ...B.AIM)) * (1 - ease(span(t, B.M2 - 700, B.M2 - 200)));
      const kick = bump(t, B.SHOT, B.SHOT + 200);
      const hand = lerp2(CARRY_HAND, AIM_HAND, up);
      return { x: MAE_AIM, y: FLOOR, f: -1, gun: true, aim: CARRY_A + (AIM_A - CARRY_A) * up - 0.3 * kick, reach: [side, [hand[0] - 2.5 * kick, hand[1] - 1.5 * kick]] };
    }
    if (t < B.MBACK[1]) {
      const w = stroll(t, MAE_AIM, MAE_END, ...B.MBACK);
      // A real turn back to him, not a flip.
      return { x: w.x, y: FLOOR, ...turnOf(t, B.MBACK[0], -1, 1), gait: w.gait, vx: w.vx, gun: true, aim: CARRY_A, reach: [[w.gait ? w.gait.arms[0][0] : -4, -18], CARRY_HAND] };
    }
    const tr = turnOf(t, B.MBACK[1], 1, -1);
    // Up at the draw, and it stays up: the fight holds it there too.
    const up = ease(span(t, B.DRAW, B.DRAW + 220));
    return { x: MAE_END, y: FLOOR, ...tr, gun: true, aim: CARRY_A * (1 - up), reach: [side, lerp2(CARRY_HAND, LEVEL_HAND, up)] };
  }
  // The pistol's muzzle in the world.
  function muzzle(m) {
    const h = worldOf(m, m.reach[1]);
    return { x: h.x + m.f * Math.cos(m.aim) * 11, y: h.y + Math.sin(m.aim) * 11 - 1 };
  }
  function youB(t) {
    const flinch = bump(t, B.HIT - 300, B.HIT + 500);
    return { x: youAt.x, y: youAt.y, f: 1, sy: 1 - 0.06 * flinch, rot: -0.1 * flinch };
  }
  function propsB(t) {
    return { stain: 0.6, cushions: CUSHIONS, cups: laterCups(MAE_CUP), pot: POT_X, card: 1, wob: 0, andon: { x: ANDON_X, lit: 1, rot: 0 } };
  }

  function events(t) {
    once('rise', B.RISE_K[0], t, () => play('cloth'));
    once('rise2', B.RISE_M[0] + 100, t, () => play('cloth'));
    once('step', B.MWALK[0], t, () => play('cloth'));
    [0.15, 0.35, 0.55, 0.75, 0.92].forEach((u, i) => once(`ms${i}`, mix(...B.MWALK, u), t, () => play('step')));
    once('aim', B.AIM[0], t, () => play('cloth'));
    once('cock', B.AIM[1] - 120, t, () => (setSong('none'), play('tick'), play('drone'), play('heartbeat')));
    once('shot', B.SHOT, t, () => {
      const mz = muzzle(maeB(B.SHOT));
      play('shot');
      Fx.addShake(2);
      parts.sparks(mz.x, mz.y, 8, '#ffe2a0');
      parts.smoke(mz.x, mz.y, 3, '200,196,190', 0.35);
      parts.ring(mz.x, mz.y, { r1: 14, dur: 200, w: 1.4, c: '255,226,170' });
    });
    once('hit', B.HIT, t, () => {
      play('whoomph');
      play('paperburn');
      play('crash');
      Fx.addShake(7);
      lightVow(LIT);
      const at = LAMP;
      for (let i = 0; i < 16; i++) parts.add({ k: 'flame', x: at.x + rand(-10, 10), y: at.y + rand(-8, 8), vx: rand(-0.03, 0.03), vy: -rand(0.02, 0.06), s: rand(0.5, 1), rot: rand(-0.3, 0.3), life: rand(500, 900) });
      for (let i = 0; i < 22; i++) parts.add({ k: 'paper', x: at.x, y: at.y, vx: rand(-0.16, 0.18), vy: -rand(0.05, 0.2), g: 0.00028, drag: 0.996, s: rand(1.2, 2.6), rot: rand(0, TAU), vr: rand(-0.01, 0.01), vf: rand(0.008, 0.02), life: rand(1000, 1800), floor: 345 });
      for (let i = 0; i < 8; i++) parts.add({ k: 'stick', x: at.x, y: at.y, vx: rand(-0.2, 0.2), vy: -rand(0.05, 0.2), g: 0.0006, s: rand(2, 4), rot: rand(0, TAU), vr: rand(-0.02, 0.02), life: rand(800, 1200), floor: 345 });
      parts.sparks(at.x, at.y, 34);
      parts.smoke(at.x, at.y - 10, 10, '60,50,48', 1.2);
      parts.ring(at.x, at.y, { r1: 80, dur: 420, w: 2.6, c: '255,200,130' });
    });
    for (let i = 0; i < 8; i++) once(`crk${i}`, B.HIT + 900 + i * 1700, t, () => play('crackle'));
    once('draw', B.DRAW, t, () => {
      play('knife');
      play('unfold');
      play('gust');
      Fx.addShake(3);
      parts.petals(MAE_END, FLOOR - 50, 30, 1.6);
      parts.ring(MAE_END, FLOOR - 40, { r1: 90, dur: 520, w: 1.8 });
      parts.ring(KAL_END, FLOOR - 24, { r1: 50, dur: 400, w: 1.6, c: '255,140,120' });
    });
    once('card', B.CARD, t, () => {
      setSong(stop.song ?? 'fight');
      card(true);
    });
    once('cardOff', B.DONE - 250, t, () => card(false));
    once('tea', B.DONE, t, () => setVowTea(propsB(B.DONE)));
  }

  function shotAt(t) {
    const at = (x, y, z, roll = 0) => ({ x, y, z, roll });
    const dolly = (a, b, t0, t1) => {
      const u = ease(span(t, t0, t1));
      return { x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u), roll: mix(a.roll, b.roll, u) };
    };
    const held = (c, a) => {
      const h = handheld(t, a);
      return { ...c, x: c.x + h.x, y: c.y + h.y };
    };
    const breathe = (c) => held(c, 0.35);
    // A: from behind them, you across the court on the stair head; they get up.
    if (t < B.SB1) return dolly(at(300, 374, 1.75), at(290, 370, 1.85), 0, B.SB1);
    // B1 Insert: the card in the bark.
    if (t < B.SB2) return dolly(at(TEA.card.x - 2, TEA.card.y, 4.3), at(TEA.card.x - 3, TEA.card.y, 4.7), B.SB1, B.SB2);
    // B2 Insert: the ink in the stones, the camera drifting along it.
    if (t < B.SC) return dolly(at(TEA.stain.l + 10, 412, 3.6), at(TEA.stain.r - 10, 412, 3.6), B.SB2, B.SC);
    // C Mae, close, still.
    if (t < B.SD) return breathe(at(MAE_POUR - 6, 384, 3.3));
    // D A push in on him.
    if (t < B.SE) return dolly(at(KAL_X, 386, 2.6), at(KAL_X, 384, 3.4), B.SD, B.SE);
    // E Him, still, as you say their names. He doesn't move.
    if (t < B.SF) return at(KAL_X - 2, 382, 3.8);
    // F Tracking alongside her, low, as she walks out toward you.
    if (t < B.SG) return at(maeB(t).x - 30, 396, 2.5);
    // G On her as she draws and aims up past you, a slow push.
    if (t < B.SHOT) return dolly(at(MAE_AIM - 16, 380, 2.9), at(MAE_AIM - 24, 374, 3.4), B.SG, B.SHOT);
    // H Cut on the shot: wide and low, hand-held: the round crawling to the lantern on the eave. A punch in on the hit.
    if (t < B.SI1) {
      const punch = 0.14 * bump(t, B.HIT, B.HIT + 600);
      return held(at(196, 352, 1.5 + punch, 0.018 * bump(t, B.HIT, B.HIT + 900)), t >= B.HIT ? 2.2 : 0.9);
    }
    // I1 The fire climbing the screen. I2 Her face in its light.
    if (t < B.SI2) return held(at(58, 296, 2.7), 0.7);
    if (t < B.SJ) return breathe(at(MAE_AIM - 4, 384, 3.5));
    // J Two-shot, tracking as she goes back to his side.
    if (t < B.SK) {
      const m = maeB(t);
      const k = kalB(t);
      return at((m.x + k.x) / 2, 380, 2.1);
    }
    // K A push in on you.
    if (t < B.DRAW) return dolly(at(youAt.x + 8, 386, 2.6), at(youAt.x + 6, 384, 3.5), B.SK, B.DRAW);
    // L Cut on the draw: on them, then a long slow move out and up to the whole shrine.
    return dolly(at((MAE_END + KAL_END) / 2, 378, 2.5), at(470, 300, 1.25), B.DRAW + 150, B.BACK[0] + 400);
  }

  return {
    tick(now) {
      start ??= now;
      const t = tOf(now);
      const dt = lastT === null ? 0 : Math.max(0, Math.min(50, t - lastT));
      lastT = t;
      events(t);
      parts.tick(dt);
    },
    done: (now) => start !== null && tOf(now) >= B.DONE,
    skip(now) {
      skipped = true;
      start = now - (SLOW_B.realAt(B.DONE) - off);
      parts.clear();
      lightVow(LIT);
      setVowTea(propsB(B.DONE));
      setSong(stop.song ?? 'fight');
      card(false, true);
    },
    back(g, now) {
      if (start === null) return;
      const t = tOf(now);
      if (t >= B.DONE) return;
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.1 + 0.08 * span(t, B.DRAW, B.CARD);
      g.translate(SUN.x, SUN.y);
      g.rotate(t * 0.00002);
      stamp(g, raysSprite(), 0, 0);
      g.restore();
    },
    hero(g, o, id, now) {
      if (id === you) {
        youO = { ...o };
        youAt = { x: o.x, y: o.y };
      }
      if (start === null) return id === you || id === boss || id === ALSO;
      return tOf(now) < B.DONE && (id === you || id === boss || id === ALSO);
    },
    front(g, now) {
      if (start === null) return;
      const t = tOf(now);
      if (t >= B.DONE) return;
      drawTea(g, now, propsB(t));
      const k = kalB(t);
      const m = maeB(t);
      person(g, KALPE, k, now);
      band(g, worldOf(k, BAND), now);
      shutBrolly(g, LEANING.foot, LEANING.a);
      person(g, m.gun ? MAE_ARMED : MAE_O, m, now + 200);
      // The round, crawling in the slow motion: a short bright streak.
      if (t >= B.SHOT && t < B.HIT) {
        const mz = muzzle(maeB(B.SHOT));
        const u = span(t, ...B.BULLET);
        const head = { x: mix(mz.x, LAMP.x, u), y: mix(mz.y, LAMP.y, u) };
        const tail = { x: mix(mz.x, LAMP.x, Math.max(0, u - 0.12)), y: mix(mz.y, LAMP.y, Math.max(0, u - 0.12)) };
        g.globalAlpha = 0.7;
        stamp(g, glow(8, '255,220,150'), head.x, head.y);
        g.globalAlpha = 1;
        g.lineCap = 'round';
        line(g, 'rgba(255,214,140,.55)', 2.2, tail.x, tail.y, head.x, head.y);
        line(g, '#fff4dc', 1, tail.x, tail.y, head.x, head.y);
        g.lineCap = 'butt';
      }
      if (youO) person(g, youO, youB(t), now);
      parts.draw(g);
      // The fire's light on everything near the hall, flickering.
      if (t >= B.HIT) {
        const fl = 0.7 + Math.sin(now * 0.017) * 0.15 + Math.sin(now * 0.041) * 0.1;
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 0.3 * fl * Math.min(1, span(t, B.HIT, B.HIT + 200) * 2);
        g.translate(70, 300);
        g.scale(5, 3.6);
        stamp(g, glow(60, '255,140,60'), 0, 0);
        g.restore();
      }
    },
    camera(now, view) {
      cam.view = view;
      if (start === null) return { ...shotAt(met ? MET_FROM : 0) };
      const t = tOf(now);
      const home = { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1, roll: 0 };
      if (t >= B.BACK[1]) return (cam = { ...home, view }), null;
      let c = shotAt(t);
      if (t >= B.BACK[0]) {
        const u = ease(span(t, ...B.BACK));
        c = { x: mix(c.x, home.x, u), y: mix(c.y, home.y, u), z: mix(c.z, 1, u), roll: 0 };
      }
      cam = { ...c, view };
      return c;
    },
    bars(now) {
      if (start === null) return 0;
      const inn = met ? 1 : ease(span(now - start, ...B.BARS));
      return barsOut === null ? inn : inn * (1 - ease(clamp01((now - barsOut) / 420)));
    },
    over(g, now, v, at) {
      if (start === null) return;
      const t = tOf(now);
      const gr = 1 - span(t, ...B.BACK);
      if (gr > 0) {
        g.globalAlpha = gr;
        g.drawImage(grade(v, 'dawn'), v.l, v.t, v.w, v.h);
        g.globalAlpha = 1;
        bokeh(g, v, t, clamp01((cam.z - 2.4) / 0.8) * gr);
        flare(g, v, at, (0.3 + 0.5 * bump(t, B.DRAW, B.BACK[1])) * gr);
        grain(g, v);
      }
      const flash = t >= B.HIT ? 0.5 * (1 - span(t, B.HIT, B.HIT + 260)) : 0;
      if (flash > 0) {
        g.globalAlpha = flash;
        g.fillStyle = '#fff3dc';
        g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
        g.globalAlpha = 1;
      }
      if (t < B.DONE) subtitles(g, v, t, TALK_B, name);
    },
    leave(now) {
      barsOut ??= now;
    },
    gone: (now) => barsOut !== null && now - barsOut > 420,
  };
}
