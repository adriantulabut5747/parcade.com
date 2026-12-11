// Area 9 past the Kill Pit (Nov 25): everything that moves and the air over it (mossart.js draws the world, mossrun.js runs the rules). His
// picks: the fox that follows you and stops at the cave; the monkeys (one takes your trap, one rides the lift); swiftlets bursting out of
// the iron gate; a little one falling off a bobbing stone and paddling back; the man ahead on the wall, the moss closing over him; the
// drips stopping at your last trap; everything noticing you (ferns, birds, butterflies, frogs, bats, the little ones). All of it is the
// page's only: none of it touches the room. Every shape, number and timing mine, unseen.
import { sprite, stamp } from './heroes.js';
import { TAU, clamp01, hgrad, mix, seeded, vgrad } from './paint.js';
import { DZ, onPlane, sOf, yAt } from './depth.js';
import { JUNGLE as J } from './rootwater.js';
import { babySprite } from './art.js';
import { play, setBeds, setSongLevel } from './audio.js';
import { trapSprite } from './fx.js';
import { CLIMB_FR, CLIMB_STRIDE, MK, WALK_FR, WALK_STRIDE, monkeySprite } from './monkeys.js';
import { BOBS, CAVE_X, DECK, FLOORS, FOX, GATES, GOLD, LIFTS, TORTOISE, MONKEY, TROOP, PEB, PEBBLES, PLATES, SLAB, WATERS, bobY } from './mossmap.js';
import { backFoot, fishSprite, keepMoss, lockSharp, warmMoss, cushion, slabs, CAVE_MOSS, HOLE, LAMPS, RIB_LAMPS, RIB_Z, MOSS_LIGHTS, PIECES, SHAFTS, SLOPE, Y, boulder, caveAt, ceilAt, drawLight, drawLiftPost, drawMossNear, drawMossWorld, h2, ramp, smooth, vn, worldMotes } from './mossart.js';

const { rgb, blend, ell, seg, fillPts, curve, puff, MOSS, BARK, LEAF } = J;
const INK = '#140f0b';
function inked(g, fill, draw, w = 1.5) {
  g.beginPath();
  draw();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = w;
  g.lineJoin = 'round';
  g.stroke();
}
// The highest ground at x not above `from` (what something at height `from` would land on).
const groundUnder = (x, from = -1e9) => {
  let best = null;
  for (const p of PIECES) if (!p.float && p.x0 <= x && p.x1 >= x && Y(p, x) >= from - 6) best = best === null ? Y(p, x) : Math.min(best, Y(p, x));
  return best;
};

// ---------- What it remembers ----------
let S = null;
export function resetMoss() {
  S = { tort: null, t0: performance.now(), last: 0, shots: 0, shotAt: -1e9, shotX: 0, fox: null, birds: [], bits: [], bats: -1e9, swifts: -1e9, frogs: [0, 0, 0], heron: 0, manAt: 0, babyAt: 0, babySt: 0, fruit: 0, ride: null, next: 0, rings: [], gate: [1, 1, 1, 1, 1], slabWas: 0, mkWas: 0, dropped: -1e9, level: 1, flies: null, drift: 0 };
}
resetMoss();
let me = null;

// ---------- The fox ----------
// Redrawn Nov 26 (Adrian: real fox anatomy, walking, running, jumping, cuter). A slim body on four thin legs in black socks, the hind ones
// with a hock, a big brush with a white tip, a big round head with a short snout, tall ears and one large eye. Legs set by a two-bone
// reach from hip and shoulder to the paw; the walk is a four-beat, the run a bound with the back gathering and stretching; frames are
// picked by the ground covered, so the paws never slide. Every shape and number mine, unseen.
const FUR = '#d2692a';
const FUR_D = '#a84e1e';
const FUR_F = '#8a3c17';
const FUR_L = '#ec9a52';
const CREAM = '#f6ecd8';
const SOCK = '#2a1912';
// Knee from hip a to paw b, segments l1 and l2, bent toward side s (+1 forward, -1 back, facing +x).
function knee(a, b, l1, l2, s) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const d = Math.min(l1 + l2 - 0.01, Math.max(0.01, Math.hypot(dx, dy)));
  const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  const ux = dx / d;
  const uy = dy / d;
  return [a[0] + ux * k - uy * h * s, a[1] + uy * k + ux * h * s];
}
function stroke(g, c, w, pts) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.stroke();
}
// A leg: a rounded haunch or shoulder that belongs to the body, a slim thigh, the lower leg in its sock, a small paw. far: the darker pair
// behind the body. bandage: Area 9's cage left one on the near hind shin.
function foxLeg(g, hip, paw, hind, far, bandage = false) {
  const fur = far ? FUR_D : FUR;
  const low = far ? FUR_F : FUR_D;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (hind) {
    // Hip, stifle (forward), hock (back, above the paw), paw.
    const hock = [paw[0] - 2.4, paw[1] - 5.8];
    const st = knee(hip, hock, 7.2, 7, 1);
    stroke(g, INK, 5.6, [hip, st]);
    stroke(g, INK, 3.6, [st, hock, paw]);
    stroke(g, fur, 3.8, [hip, st]);
    stroke(g, low, 2, [st, hock]);
    stroke(g, SOCK, 2, [[mix(st[0], hock[0], 0.6), mix(st[1], hock[1], 0.6)], hock, paw]);
    // The haunch: a round muscle over the hip, leaning toward the knee.
    const a = Math.atan2(st[1] - hip[1], st[0] - hip[0]);
    inked(g, fur, () => g.ellipse(hip[0] + Math.cos(a) * 2, hip[1] + Math.sin(a) * 2 - 1, 6.4, 5, a, 0, TAU), 1.2);
    if (!far) ell(g, FUR_L, hip[0] - 1, hip[1] - 3.4, 3, 1.2);
    if (bandage) {
      const bx = mix(st[0], hock[0], 0.42);
      const by = mix(st[1], hock[1], 0.42);
      const ang = Math.atan2(hock[1] - st[1], hock[0] - st[0]);
      g.save();
      g.translate(bx, by);
      g.rotate(ang);
      g.fillStyle = INK;
      g.fillRect(-2.4, -2.2, 4.8, 4.4);
      g.fillStyle = '#efe5cc';
      g.fillRect(-1.8, -1.7, 3.6, 3.4);
      seg(g, 'rgba(120,96,64,.7)', 0.5, [[-0.2, -1.7], [0.4, 1.7]]);
      g.restore();
    }
  } else {
    // Shoulder, elbow (back), wrist, paw.
    const wrist = [paw[0] + 0.4, paw[1] - 3.2];
    const el = knee(hip, wrist, 6.8, 6.6, -1);
    stroke(g, INK, 4.8, [hip, el]);
    stroke(g, INK, 3.4, [el, wrist, paw]);
    stroke(g, fur, 3.1, [hip, el]);
    stroke(g, low, 1.9, [el, wrist]);
    stroke(g, SOCK, 1.9, [[mix(el[0], wrist[0], 0.35), mix(el[1], wrist[1], 0.35)], wrist, paw]);
    inked(g, fur, () => g.ellipse(hip[0], hip[1] - 1.4, 3.6, 4.6, -0.2, 0, TAU), 1.1);
  }
  ell(g, INK, paw[0] + 1, paw[1] - 0.9, 2.5, 1.7);
  ell(g, SOCK, paw[0] + 1, paw[1] - 1, 1.8, 1.1);
}
// The brush from the rump at (x, y): angle a (0 straight back), droop, sway; fat at a third, a white tip.
function foxTail(g, x, y, a, droop, sw, len = 25) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  const L = len;
  const path = () => {
    g.beginPath();
    g.moveTo(0, -2.6);
    g.bezierCurveTo(-L * 0.3, -6 - sw, -L * 0.75, -6.4 + droop - sw, -L, droop - sw * 0.5);
    g.bezierCurveTo(-L * 0.8, 6 + droop, -L * 0.35, 6.4, 0, 2.8);
    g.closePath();
  };
  path();
  g.fillStyle = FUR;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.5;
  g.stroke();
  g.save();
  path();
  g.clip();
  ell(g, FUR_L, -L * 0.45, -3.6 - sw * 0.7 + droop * 0.4, L * 0.32, 1.8);
  ell(g, FUR_D, -L * 0.4, 4.6 + droop * 0.3, L * 0.4, 2.2);
  // The white tip, and a few hairs at the join.
  g.fillStyle = CREAM;
  g.beginPath();
  g.ellipse(-L * 0.97, droop - sw * 0.5, L * 0.2, 6.4, 0, 0, TAU);
  g.fill();
  g.restore();
  path();
  g.strokeStyle = INK;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
}
// The head at (hx, hy), turned by tilt: a round crown, a short snout, white cheeks, tall ears, one big eye. ear: 0 up, 1 flicked back.
function foxHead(g, hx, hy, tilt, eye, ear = 0, down = 0) {
  g.save();
  g.translate(hx, hy);
  g.rotate(tilt);
  // Ears, far then near: tall, dark backs, black tips, cream inside.
  for (const [ex, far] of [[-4.2, 1], [0.6, 0]]) {
    const lean = ear ? -0.5 : -0.12;
    g.save();
    g.translate(ex, -5);
    g.rotate(lean + (far ? -0.14 : 0));
    inked(g, far ? FUR_D : FUR, () => {
      g.moveTo(-3.6, 1.4);
      g.quadraticCurveTo(-2.6, -6.5, 0.2, -10.4);
      g.quadraticCurveTo(2.8, -6, 3.8, 1.2);
    }, 1.3);
    fillPts(g, SOCK, [[-1.4, -6.6], [0.2, -10.4], [1.8, -6.6]]);
    if (!far) fillPts(g, CREAM, [[-1.8, 0.6], [0.1, -6.2], [1.9, 0.6]]);
    g.restore();
  }
  // Crown and snout in one outline.
  inked(g, FUR, () => {
    g.moveTo(-7, 1);
    g.bezierCurveTo(-7.6, -6.4, 3.4, -9, 6.2, -3.4);
    g.quadraticCurveTo(10, -1.6, 12.6, 1.4 + down);
    g.quadraticCurveTo(12.4, 3.2 + down, 10, 3.8 + down);
    g.quadraticCurveTo(4, 6.6, -1, 6.8);
    g.quadraticCurveTo(-6.6, 5.6, -7, 1);
  });
  ell(g, FUR_L, -1, -4.4, 4.4, 1.6);
  // The white cheek ruff and jaw, fluffed at the back.
  g.fillStyle = CREAM;
  g.beginPath();
  g.moveTo(12.2, 2.4 + down);
  g.quadraticCurveTo(8, 3.4, 4, 2.2);
  g.quadraticCurveTo(0, 1, -3.4, 1.8);
  g.lineTo(-6.2, 4.6);
  g.lineTo(-3.4, 4.4);
  g.lineTo(-4.4, 7.4);
  g.lineTo(-1.2, 6.4);
  g.quadraticCurveTo(5, 7, 10, 3.8 + down);
  g.closePath();
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(-3.4, 4.4);
  g.lineTo(-4.4, 7.4);
  g.lineTo(-1.2, 6.4);
  g.stroke();
  // A black nose, the mouth's little line.
  ell(g, INK, 12.3, 1.6 + down, 1.7, 1.35);
  ell(g, '#5a4a40', 12, 1.1 + down, 0.55, 0.35);
  seg(g, 'rgba(20,15,11,.6)', 0.8, [[11.4, 3.2 + down], [8.6, 3.8 + down]]);
  // The eye: big and dark, two lights, a lid's line over it; shut, a soft curve.
  if (eye === 'shut') curve(g, INK, 1.3, 1.4, -1.4, 3.4, -0.2, 5.4, -1.4);
  else {
    ell(g, INK, 3.4, -1.6, 2.5, 2.9);
    ell(g, '#3a2414', 3.6, -1.2, 1.7, 2);
    ell(g, '#fff', 4.3, -2.6, 0.95, 1.05);
    ell(g, 'rgba(255,255,255,.75)', 2.6, -0.2, 0.45, 0.45);
    curve(g, INK, 1.1, 0.8, -3.6, 3.4, -5.4, 6, -3.2);
  }
  g.restore();
}
// The body from hip H to shoulder S (both on the back line's ends): a slim barrel, a cream bib and belly.
function foxBody(g, H, Sh, deep = 7.2) {
  const mx = (H[0] + Sh[0]) / 2;
  const my = (H[1] + Sh[1]) / 2;
  inked(g, FUR, () => {
    g.moveTo(H[0] - 4, H[1] + 1);
    g.bezierCurveTo(H[0] - 3, H[1] - 5.6, mx, my - 6.2, Sh[0] + 1, Sh[1] - 4.4);
    g.quadraticCurveTo(Sh[0] + 6.6, Sh[1] - 1, Sh[0] + 4.6, Sh[1] + deep * 0.8);
    g.quadraticCurveTo(Sh[0] + 1.6, Sh[1] + deep + 0.6, mx + 1, my + deep * 0.62);
    g.quadraticCurveTo(H[0] + 1, H[1] + deep * 0.7, H[0] - 4, H[1] + 1);
  });
  ell(g, FUR_L, mx, my - 3.6, Math.abs(Sh[0] - H[0]) * 0.36, 1.6);
  g.fillStyle = CREAM;
  g.beginPath();
  g.moveTo(Sh[0] + 5.6, Sh[1] - 0.4);
  g.quadraticCurveTo(Sh[0] + 5.4, Sh[1] + deep * 0.9, Sh[0] + 0.6, Sh[1] + deep - 0.2);
  g.quadraticCurveTo(mx + 2, my + deep * 0.5, mx - 3, my + deep * 0.55);
  g.quadraticCurveTo(mx + 3, my + deep * 0.15, Sh[0] + 1.2, Sh[1] + deep * 0.4);
  g.quadraticCurveTo(Sh[0] + 3, Sh[1] + 1, Sh[0] + 5.6, Sh[1] - 0.4);
  g.fill();
}
// The neck from the shoulder to the head's back.
function foxNeck(g, Sh, hx, hy) {
  inked(g, FUR, () => {
    g.moveTo(Sh[0] - 3, Sh[1] - 3);
    g.quadraticCurveTo(hx - 6, hy - 1, hx - 3, hy - 4);
    g.lineTo(hx + 4, hy + 4);
    g.quadraticCurveTo(Sh[0] + 6, Sh[1] + 1, Sh[0] + 5, Sh[1] + 3);
  }, 1.3);
  g.fillStyle = CREAM;
  g.beginPath();
  g.moveTo(hx + 4.6, hy + 4);
  g.quadraticCurveTo(Sh[0] + 6.4, Sh[1] + 0.6, Sh[0] + 5, Sh[1] + 2.6);
  g.lineTo(Sh[0] + 2, Sh[1] + 1);
  g.quadraticCurveTo(hx - 1, hy + 4, hx + 4.6, hy + 4);
  g.fill();
}
// A paw's place in a gait: phase u (0-1) of its cycle, stance share st, stride A: [forward offset, lift].
function gait(u, st, A, lift) {
  u = ((u % 1) + 1) % 1;
  if (u < st) return [A - (2 * A * u) / st, 0];
  const v = (u - st) / (1 - st);
  return [-A + 2 * A * (0.5 - 0.5 * Math.cos(v * Math.PI)), Math.sin(v * Math.PI) * lift];
}
const FOX_WALK = 8;
const FOX_RUN = 6;
const foxSprite = (pose, fr) =>
  sprite(`msfox2${pose}${fr}`, [-46, -44, 96, 50], (g) => {
    const blink = fr === 9;
    if (pose === 'walk' || pose === 'run' || pose === 'stop') {
      const run = pose === 'run';
      const u = run ? fr / FOX_RUN : fr / FOX_WALK;
      // The back gathers and stretches in the run; a little rise and fall in the walk.
      const flex = run ? Math.cos(u * TAU) : 0;
      const bob = run ? -Math.abs(Math.sin(u * TAU)) * 2.2 : pose === 'walk' ? -Math.abs(Math.sin(u * TAU * 2)) * 0.8 : 0;
      const H = [-12 + flex * 1.6, -15.6 + bob - (run ? 0.6 * flex : 0)];
      const Sh = [9 - flex * 1.6, -16.4 + bob + (run ? 0.6 * flex : 0)];
      const tilt = run ? -0.04 * flex : 0;
      const legs = run
        ? [[0, 0.4, 9, 6, true], [0.07, 0.4, 9, 6, true], [0.5, 0.38, 8.5, 6.5, false], [0.57, 0.38, 8.5, 6.5, false]]
        : [[0, 0.62, 5.2, 3, true], [0.5, 0.62, 5.2, 3, true], [0.25, 0.62, 5, 3.2, false], [0.75, 0.62, 5, 3.2, false]];
      const paws = legs.map(([off, st, A, lf, hind]) => {
        if (pose === 'stop') return [hind ? 0 : 0, 0];
        return gait(u + off, st, A, lf);
      });
      const hip = (far) => [H[0] + 1 + (far ? 1.2 : 0), H[1] + 2.4];
      const sho = (far) => [Sh[0] - 0.4 + (far ? 1.2 : 0), Sh[1] + 2.4];
      const pawAt = (i, hind, far) => {
        const [dx, lf] = paws[i];
        const base = hind ? H[0] - 0.4 : Sh[0] + 1.2;
        return [base + dx + (far ? 1.4 : 0), -lf];
      };
      // The near front paw lifts when it stops to look.
      const stopLift = pose === 'stop' ? [[0, 0], [0, 0], [0, 0], [3.2, 6.4]] : null;
      // Far legs.
      foxLeg(g, hip(1), pawAt(1, true, 1), true, true);
      foxLeg(g, sho(1), pawAt(3, false, 1), false, true);
      const sway = run ? Math.sin(u * TAU) * 1.6 : pose === 'walk' ? Math.sin(u * TAU) * 1.2 : 0;
      foxTail(g, H[0] - 3, H[1] - 1, run ? -0.05 : pose === 'stop' ? -0.22 : 0.18, run ? 1 : 3.6, sway, run ? 27 : 25);
      foxBody(g, H, Sh, run ? 6.6 : 7.2);
      foxLeg(g, hip(0), pawAt(0, true, 0), true, false, true);
      const fp = pawAt(2, false, 0);
      foxLeg(g, sho(0), stopLift ? [fp[0] + stopLift[3][0], -stopLift[3][1]] : fp, false, false);
      const hx = Sh[0] + 9 + (run ? 2 : 0);
      const hy = Sh[1] - 8 + (run ? 3 : 0) + (pose === 'stop' ? -2 : 0) + (pose === 'walk' ? Math.sin(u * TAU * 2) * 0.5 : 0);
      foxNeck(g, Sh, hx, hy);
      foxHead(g, hx, hy, tilt + (run ? 0.12 : pose === 'stop' ? -0.08 : 0.04), blink ? 'shut' : 'open', run ? 1 : 0);
      return;
    }
    if (pose === 'up' || pose === 'down') {
      // The leap: rising, forelegs folded up, hind legs pushed out behind; coming down, forelegs reaching for the ground.
      const up = pose === 'up';
      g.save();
      g.translate(0, -8);
      g.rotate(up ? -0.24 : 0.2);
      const H = [-13, -8];
      const Sh = [10, -9];
      foxLeg(g, [H[0] + 2, H[1] + 2.4], up ? [-25, 0] : [-6, -1], true, true);
      foxLeg(g, [Sh[0] + 0.8, Sh[1] + 2.4], up ? [11, 1] : [20, 6], false, true);
      foxTail(g, H[0] - 3, H[1] - 1, up ? 0.15 : -0.3, 1, 0, 27);
      foxBody(g, H, Sh, 6.6);
      foxLeg(g, [H[0] + 1, H[1] + 2.4], up ? [-23, 2] : [-4, 1], true, false, true);
      foxLeg(g, [Sh[0] - 0.4, Sh[1] + 2.4], up ? [13, 2.4] : [18, 8], false, false);
      const hx = Sh[0] + 10;
      const hy = Sh[1] - 6;
      foxNeck(g, Sh, hx, hy);
      foxHead(g, hx, hy, up ? 0.1 : 0.22, 'open', 1);
      g.restore();
      return;
    }
    if (pose === 'sit') {
      // Sat up: the brush round its front paws, the haunch folded, the chest up; fr 1 the head tilted, 2 an ear flicked.
      foxTail(g, -9, -3.4, Math.PI + 0.06, -2, 0, 25);
      foxLeg(g, [7.4, -15], [8.6, 0], false, true);
      inked(g, FUR, () => {
        g.moveTo(-12, -1);
        g.bezierCurveTo(-15, -12, -6, -21, 3, -24);
        g.bezierCurveTo(10, -22, 11, -10, 9.6, -2);
        g.quadraticCurveTo(0, 1, -12, -1);
      });
      ell(g, FUR_D, -6.2, -6, 7.4, 5.8);
      inked(g, FUR, () => g.ellipse(-6, -6.6, 7, 5.4, -0.2, 0, TAU), 1.3);
      ell(g, FUR_L, -7, -9.4, 4, 1.4);
      ell(g, SOCK, 0.6, -1.2, 3.2, 1.6);
      inked(g, CREAM, () => g.ellipse(6.2, -13, 3.8, 8.4, -0.12, 0, TAU), 1);
      foxLeg(g, [5.4, -15.6], [6.4, 0], false, false);
      // The brush's white tip lies in front of the paws.
      inked(g, CREAM, () => g.ellipse(13.6, -2.2, 5, 2.6, 0.1, 0, TAU), 1.1);
      foxHead(g, 8.4, -29, fr === 1 ? -0.28 : 0.02, blink ? 'shut' : 'open', fr === 2 ? 1 : 0);
      return;
    }
    // Lying curled: the brush over its paws, the chin down on them; fr 3 asleep.
    foxTail(g, -12, -5, Math.PI - 0.05, -2.6, 0, 28);
    inked(g, FUR, () => g.ellipse(-1, -7.2, 15.6, 7.2, 0, 0, TAU));
    ell(g, FUR_L, -3, -11.6, 9, 1.8);
    ell(g, CREAM, 6, -2.6, 7, 2);
    inked(g, FUR_D, () => g.ellipse(-9, -6.4, 6.4, 5.4, -0.1, 0, TAU), 1.2);
    for (const x of [10, 15]) {
      inked(g, FUR_D, () => g.ellipse(x, -2, 5, 2.1, 0, 0, TAU), 1.1);
      ell(g, SOCK, x + 4, -1.8, 2.1, 1.6);
    }
    inked(g, CREAM, () => g.ellipse(17, -4, 5.2, 2.8, 0.2, 0, TAU), 1.1);
    foxHead(g, 13, -9.6, 0.32, blink || fr === 3 ? 'shut' : 'open', fr === 3 ? 1 : 0, 0.6);
  });
function stepFox(camp, now, dt) {
  const fed = !!camp?.fd;
  const f = (S.fox ??= { x: FOX.x, y: FOX.y, d: -1, path: [], air: false, mode: 'wait', since: now, v: 0 });
  if (!me) return f;
  const ground = (x, y) => groundUnder(x, y - 40) ?? y;
  const go = (tx, sp) => {
    const dx = tx - f.x;
    const st = Math.min(Math.abs(dx), sp * dt);
    f.x += Math.sign(dx) * st;
    if (Math.abs(dx) > 1) f.d = Math.sign(dx);
    f.y = mix(f.y, ground(f.x, f.y), 0.35);
    f.v = st / Math.max(0.001, dt);
    f.air = false;
    return Math.abs(dx) < 3;
  };
  f.v *= 0.8;
  if (!fed) {
    f.d = me.x > f.x ? 1 : -1;
    return f;
  }
  if (f.mode === 'wait') Object.assign(f, { mode: 'eat', since: now });
  if (f.mode === 'eat' && now - f.since > 2600) Object.assign(f, { mode: 'follow', path: [] });
  // At gate 1 it runs onto the plate before you.
  if (camp.fp && !f.plate && f.mode === 'follow') Object.assign(f, { mode: 'plate', plate: true, since: now });
  const raft = camp?.pz?.l?.[0];
  if (f.jump) return foxLeap(f, camp, raft, now, dt);
  // It runs onto the plate once it's down on the plate's floor (until then it follows your way down).
  if (f.mode === 'plate' && Math.abs(f.y - PLATES[0].y) < 6) {
    go(FOX.plate, 300);
    if (Math.abs(f.x - FOX.plate) < 4 && me.x > f.x) f.d = 1;
    if (Math.abs(f.x - FOX.plate) < 4 && me.x < f.x) f.d = -1;
    if (now - f.since > 3600 || Math.abs(me.x - FOX.plate) < 26) Object.assign(f, { mode: 'follow', path: [] });
    return f;
  }
  if (camp.fo && f.mode !== 'stay') Object.assign(f, { mode: 'stay', since: now, path: [], ride: false });
  if (f.mode === 'stay') {
    if (Math.abs(f.x - FOX.stop) > 900) Object.assign(f, { x: FOX.stop, y: 270 });
    if (go(FOX.stop, 150)) f.d = 1;
    return f;
  }
  const L = LIFTS[0];
  const onRaft = raft !== undefined && me.g && me.x > L.x - 4 && me.x < L.x + L.w + 4 && Math.abs(me.y - raft) < 4;
  // The lift (Dec 10, Adrian: it was left below, or rode the raft back down, then popped up by you): it runs and hops on with you, rides
  // it, and steps off at the top the moment you have; left below, it waits at the foot for the raft's next trip up.
  if (f.mode === 'follow' && raft !== undefined) {
    const inR = (x) => Math.max(L.x + 12, Math.min(L.x + L.w - 12, x));
    const atEnd = (y) => Math.abs(raft - y) < 2;
    if (f.ride) {
      Object.assign(f, { x: inR(f.x), y: raft, path: [], v: 0 });
      if (!onRaft && atEnd(L.high) && me.y <= L.high + 4) foxHop(f, L.x + L.w + 26, L.high, false);
      else if (!onRaft && atEnd(L.low) && me.y > L.high + 40) foxHop(f, me.x < f.x ? L.x - 26 : L.x + L.w + 26, L.low, false);
      return f;
    }
    const up = onRaft || (me.g && me.y <= L.high + 4 && me.x > L.x - 4 && me.x < DECK[1]);
    if (up && f.y > L.high + 40 && Math.abs(f.x - (L.x + L.w / 2)) < 420) {
      f.path = [];
      const left = f.x < L.x + L.w / 2;
      // Near the bottom it hops on (the hop follows the raft); further up it waits for the next trip.
      if (raft > L.low - 50 && go(left ? L.x - 8 : L.x + L.w + 8, 420)) foxHop(f, inR(left ? L.x + 22 : L.x + L.w - 22), raft, true);
      else if (raft <= L.low - 50) go(left ? L.x - 30 : L.x + L.w + 30, 260) && (f.d = left ? 1 : -1);
      return f;
    }
  }
  // Behind you, over the ground you walked, a moment later (Nov 26, third pass, Adrian: it floated up the lift's shaft and fell slowly
  // along your jumps). Where you jumped it leaps to where you landed at the game's own gravity; the raft is ground: it hops on and rides,
  // or leaps up to it however high it is.
  if (Math.abs(me.x - f.x) > 620 || Math.abs(me.y - f.y) > 420) Object.assign(f, { x: me.x - 150, y: ground(me.x - 150, me.y) ?? me.y, path: [], ride: false });
  const last = f.path.at(-1);
  if (!last || Math.hypot(me.x - last[0], me.y - last[1]) > 5) f.path.push([me.x, me.y, me.g, onRaft]);
  if (f.mode !== 'follow' && f.mode !== 'plate') return f;
  const rs = (S.foxRaft ??= { y: raft, t: now });
  if (raft !== rs.y) Object.assign(rs, { y: raft, t: now });
  const inRaft = (x) => Math.max(L.x + 12, Math.min(L.x + L.w - 12, x));
  let budget = (me.ds ? 480 : 235) * dt * (f.path.length > 26 ? 1.5 : 1);
  while (f.path.length > 11 && budget > 0) {
    const [px, py, g, lift] = f.path[0];
    let tx = px;
    let ty = py;
    if (f.ride) {
      if (raft === undefined) f.ride = false;
      else if (lift) [tx, ty] = [inRaft(px), raft];
      else if (g && Math.abs(py - raft) < 8) f.ride = false;
      else {
        // You left the raft short of where it stops: once it stands still, a leap to where you landed.
        const k = f.path.findIndex((p) => p[2]);
        if (k >= 0 && now - rs.t > 500) {
          f.path.splice(0, k);
          f.ride = false;
          continue;
        }
        break;
      }
    }
    if (!f.ride) ty = foxSurface(camp, px, py);
    if (!f.ride && !(g && !lift && Math.abs(ty - f.y) < 12)) {
      // You jumped or stepped onto the raft: a leap to the first place you stood after.
      const k = f.path.findIndex((p) => p[2]);
      if (k < 0) break;
      const [lx, ly, , ll] = f.path[k];
      f.path.splice(0, k + 1);
      if (ll && raft !== undefined) foxHop(f, inRaft(lx), raft, true);
      else foxHop(f, lx, foxSurface(camp, lx, ly), false);
      return f;
    }
    const d = Math.hypot(tx - f.x, ty - f.y);
    if (Math.abs(tx - f.x) > 0.5) f.d = Math.sign(tx - f.x);
    f.v = 200;
    if (d <= budget) {
      Object.assign(f, { x: tx, y: ty });
      f.path.shift();
      budget -= Math.max(d, 0.5);
    } else {
      f.x += ((tx - f.x) / d) * budget;
      f.y += ((ty - f.y) / d) * budget;
      budget = 0;
    }
  }
  f.air = false;
  f.y = f.ride && raft !== undefined ? raft : foxSurface(camp, f.x, f.y);
  return f;
}
// What the fox stands on at x near height y: the raft, a bobbing stone where it is now, the shelf; y if nothing's near.
const FOX_G = 1440;
function foxSurface(camp, x, y) {
  const L = LIFTS[0];
  const raft = camp?.pz?.l?.[0];
  if (raft !== undefined && x > L.x - 4 && x < L.x + L.w + 4 && Math.abs(raft - y) < 40) return raft;
  for (const b of BOBS) if (x > b[0] - 4 && x < b[1] + 4 && Math.abs(y - b[2]) < 36) return bobY(b, camp?.ms?.tk ?? 0);
  const gr = groundUnder(x, y - 12);
  return gr !== null && Math.abs(gr - y) < 24 ? gr : y;
}
// A leap from where it is to (tx, ty) at the game's gravity (1.6 a step squared, 1440 px/s²), cresting a little over the higher end; a
// short crouch first. raft: the landing follows the raft if it moves.
function foxHop(f, tx, ty, raft) {
  const top = Math.min(f.y, ty) - 22 - Math.min(50, Math.abs(tx - f.x) * 0.12);
  const vy = -Math.sqrt(2 * FOX_G * (f.y - top));
  const T = -vy / FOX_G + Math.sqrt((2 * (ty - top)) / FOX_G);
  if (Math.abs(tx - f.x) > 0.5) f.d = Math.sign(tx - f.x);
  f.jump = { x0: f.x, y0: f.y, x1: tx, y1: ty, vy, T, t: -0.08, raft };
  f.ride = false;
}
function foxLeap(f, camp, raft, now, dt) {
  const jp = f.jump;
  jp.t += dt;
  f.crouch = jp.t < 0;
  if (f.crouch) return f;
  const t = Math.min(jp.t, jp.T);
  const u = t / jp.T;
  const y1 = jp.raft && raft !== undefined ? raft : jp.y1;
  f.x = mix(jp.x0, jp.x1, u);
  f.y = jp.y0 + jp.vy * t + 0.5 * FOX_G * t * t + (y1 - jp.y1) * u;
  f.vy = jp.vy + FOX_G * t;
  f.air = true;
  f.v = 200;
  if (jp.t >= jp.T) Object.assign(f, { x: jp.x1, y: y1, air: false, jump: null, ride: jp.raft && raft !== undefined, landAt: now });
  return f;
}
// For browser-tests/mosscall-run.mjs.
export const foxNow = () => S.fox;
function drawFoxLive(g, camp, now, dt) {
  const f = S.fox;
  if (!f) return;
  // How fast it really goes (from where it was last frame), and which way up in the air.
  const k = S.foxK ?? (S.foxK = { x: f.x, y: f.y, sp: 0, vy: 0, ph: 0, idle: now });
  const dx = f.x - k.x;
  const dy = f.y - k.y;
  const h = Math.max(dt, 0.008);
  k.sp = mix(k.sp, Math.abs(dx) / h, Math.abs(dx) / h > k.sp ? 0.5 : 0.15);
  k.vy = mix(k.vy, dy / h, 0.5);
  k.x = f.x;
  k.y = f.y;
  if (k.sp > 20) k.idle = now;
  const idle = k.sp < 20;
  let pose = f.air ? ((f.vy ?? k.vy) < 0 ? 'up' : 'down') : idle ? 'sit' : k.sp < 170 ? 'walk' : 'run';
  if (f.crouch) pose = 'stop';
  if (f.mode === 'eat') pose = 'lie';
  if (f.mode === 'stay' && idle) pose = now - f.since > 4200 ? 'lie' : 'stop';
  if (f.mode === 'plate' && idle) pose = 'sit';
  // A moment standing before it sits.
  if (pose === 'sit' && f.mode === 'follow' && now - k.idle < 380) pose = 'stop';
  // Frames by the ground covered: a walk's stride 24, a run's 52.
  if (pose === 'walk' || pose === 'run') k.ph += Math.abs(dx) / (pose === 'run' ? 52 : 24);
  const blink = now % 3700 < 130;
  let fr = 0;
  if (pose === 'walk') fr = Math.floor(k.ph * FOX_WALK) % FOX_WALK;
  else if (pose === 'run') fr = Math.floor(k.ph * FOX_RUN) % FOX_RUN;
  else if (pose === 'sit') fr = blink ? 9 : now % 9000 > 6200 && now % 9000 < 7600 ? 1 : now % 5300 < 260 ? 2 : 0;
  else if (pose === 'lie') fr = f.mode === 'stay' && now - f.since > 9000 ? 3 : blink ? 9 : 0;
  else if (pose === 'stop') fr = blink ? 9 : 0;
  ell(g, 'rgba(4,8,6,.35)', f.x, (f.ride || !f.air ? f.y : groundUnder(f.x, f.y - 8) ?? f.y) + 1, pose === 'sit' ? 12 : 17, 2.6);
  g.save();
  g.translate(f.x, f.y);
  // In the leap the body follows its arc (nose up rising, down falling), a little long at speed; it gathers before and gives on landing.
  const vy = f.air ? f.vy ?? 0 : 0;
  if (f.air) g.rotate(f.d * Math.max(-0.22, Math.min(0.22, vy / 2600)));
  const land = f.landAt ? clamp01((now - f.landAt) / 160) : 1;
  const give = f.crouch ? 0.16 : (1 - land) * 0.14 * Math.sin(land * Math.PI + 0.6);
  const reach = f.air ? Math.min(0.07, Math.abs(vy) / 9000) : 0;
  g.scale(f.d * 0.92 * (1 + give * 0.5 - reach * 0.5), 0.92 * (1 - give + reach));
  const breathe = idle ? 1 + Math.sin(now / 430) * 0.02 : 1;
  g.scale(1, breathe);
  stamp(g, foxSprite(pose, fr));
  g.restore();
  if (f.mode === 'eat' || (camp?.fd && f.mode === 'wait')) {
    g.save();
    g.translate(f.x + f.d * 27, f.y - 2);
    inked(g, '#9a8c6a', () => g.ellipse(0, -1, 7, 2.6, 0, 0, TAU), 1.1);
    g.restore();
  }
}

// ---------- Monkeys ----------
// Nov 26, second pass (Adrian: trees that don't belong, some floating; monkeys spread-eagled, vanishing, bad climbing; big and small, other
// coats). The bodies are monkeys.js. Each lives in its own tree on the near woods' plane, painted the way those woods paint theirs
// (rootwater.js `trunkBark`, buttresses, moss, climbers, leaf clusters, the plane's haze), standing on that plane's own ground
// (mossart.js `backFoot`), so none floats. Branches taper from the trunk to a leafy tip. Every number mine, unseen.
const TROOP_Z = 66;
const LIANA = [46, 60, 34];
const HAZE = 'rgba(74,108,86,.32)';
// A branch from the trunk at p0 out to p1, its middle at the halfway x (so x runs straight along it): thick at the trunk, thin at the tip,
// lit along the top, shaded under, moss on top, a twig and leaves at the end.
function bough(g, p0, p1, sag, w0, r) {
  const c = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + sag];
  const at = (t) => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1]];
  const up = [];
  const dn = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const [x, y] = at(t);
    const w = (w0 * (1 - t) + 2.2 * t) / 2;
    up.push([x, y - w]);
    dn.push([x, y + w]);
  }
  fillPts(g, rgb(BARK[1]), [...up, ...dn.reverse()]);
  dn.reverse();
  g.lineCap = 'round';
  g.strokeStyle = rgb(BARK[2]);
  g.lineWidth = 1.6;
  g.beginPath();
  up.forEach(([x, y], i) => (i ? g.lineTo(x, y + 0.8) : g.moveTo(x, y + 0.8)));
  g.stroke();
  g.strokeStyle = rgb(BARK[0], 0.8);
  g.lineWidth = 1.8;
  g.beginPath();
  dn.forEach(([x, y], i) => (i ? g.lineTo(x, y - 0.6) : g.moveTo(x, y - 0.6)));
  g.stroke();
  // Where it leaves the trunk, a collar.
  ell(g, rgb(BARK[1]), p0[0], p0[1], w0 * 0.42, w0 * 0.7);
  cushion(g, up.slice(1, 12).map(([x, y]) => [x, y + 0.6]), Math.round(p0[0]), MOSS, 0.55, 0.1);
  const dir = Math.sign(p1[0] - p0[0]) || 1;
  curve(g, rgb(BARK[1]), 2, p1[0] - dir * 10, p1[1], p1[0] + dir * 6, p1[1] - 10, p1[0] + dir * 14, p1[1] - 22);
  J.leafCluster(g, p1[0] + dir * 10, p1[1] - 16, 26, r);
  J.leafCluster(g, p1[0] + dir * 2, p1[1] - 4, 20, r);
  return (x) => at(clamp01((x - p0[0]) / (p1[0] - p0[0])))[1] - (w0 * (1 - clamp01((x - p0[0]) / (p1[0] - p0[0]))) + 2.2 * clamp01((x - p0[0]) / (p1[0] - p0[0]))) / 2;
}
// A tree of the near woods at x, foot at its ground, w wide: buttresses on the big ones, moss, a climber, leaves up the trunk.
function woodTree(g, x, foot, w, r, lean = 0) {
  J.trunkBark(g, x, -560, foot, w, r, lean);
  if (w > 30) for (const d of [-1, 1]) {
    fillPts(g, rgb(BARK[1]), [[x + d * w * 0.3, foot - 70], [x + d * w * 0.62, foot - 30], [x + d * w * 1.3, foot - 6], [x + d * w * 1.6, foot + 6], [x + d * w * 0.2, foot + 14]]);
    curve(g, rgb(BARK[3], 0.45), 1.4, x + d * w * 0.34, foot - 66, x + d * w * 0.7, foot - 22, x + d * w * 1.5, foot + 2);
  }
  J.mossOn(g, x, foot - 220, foot, w, r);
  if (r() < 0.6) J.climber(g, x, foot - 300, foot, w, r);
  J.leafCluster(g, x + (r() - 0.5) * w, foot - 260 - r() * 120, 16 + r() * 8, r);
}
// Each monkey's tree (and a neighbour or two, so it stands in woods), baked once, with the plane's haze over it.
const trunkW = (m) => (m.k === 'climb' ? 30 : 26 + m.s * 6);
// A climb frame for height climbed: one cycle per CLIMB_STRIDE, so hands and feet hold the bark (Dec 5).
const climbFr = (m, d) => Math.floor((Math.max(0, d) / (CLIMB_STRIDE * m.s)) * CLIMB_FR) % CLIMB_FR;
function homeOf(m) {
  const foot = backFoot(m.x, TROOP_Z);
  const hy = foot - m.up;
  const w = trunkW(m);
  // Where its trunk stands: right of a sitter, at the climber's hands, at the bough's root for a walker; the lianas hang from the canopy.
  const tx = m.k === 'sit' ? m.x + 34 : m.k === 'climb' ? m.x + 9 * MK * m.s + w / 2 : m.k === 'walk' ? m.x - (m.w ?? 120) / 2 - w / 2 - 6 : null;
  return { foot, hy, w, tx };
}
const perchSprite = (i, m) =>
  sprite(`msperch2${i}`, [m.x - 200, -580, 400, backFoot(m.x, TROOP_Z) + 40 + 580], (g) => {
    const r = seeded(300 + i);
    const { foot, hy, w, tx } = homeOf(m);
    // Neighbours behind it, thinner, so it isn't the only trunk.
    for (const d of [-1, 1]) if (r() < 0.75) {
      const nx = m.x + d * (110 + r() * 60);
      woodTree(g, nx, backFoot(nx, TROOP_Z), 16 + r() * 10, r, (r() - 0.5) * 8);
    }
    if (tx !== null) {
      woodTree(g, tx, foot, w, r, (r() - 0.5) * 6);
      if (m.k === 'sit') m.branch = bough(g, [tx - w * 0.4, hy + 4], [m.x - 46, hy - 2], 5, w * 0.5, r);
      if (m.k === 'walk') m.branch = bough(g, [tx + w * 0.4, hy + 4], [m.x + (m.w ?? 120) / 2 + 40, hy - 4], 6, w * 0.5, r);
    }
    if (m.k === 'feet') {
      // A liana looped low between two hangs in the canopy.
      const a = [m.x - 80, hy - 380];
      const b = [m.x + 70, hy - 400];
      for (const [c, lw] of [[rgb(blend(LIANA, [20, 28, 16], 0.5)), 3.4], [rgb(LIANA), 2.2]]) {
        curve(g, c, lw, a[0], a[1], m.x - 66, hy + 36, m.x, hy);
        curve(g, c, lw, m.x, hy, m.x + 62, hy + 36, b[0], b[1]);
        curve(g, c, lw, a[0], a[1], a[0] - 10, a[1] - 100, a[0] + 4, -580);
        curve(g, c, lw, b[0], b[1], b[0] + 12, b[1] - 100, b[0] - 4, -580);
      }
      for (let k = 0; k < 8; k++) {
        const u = k / 7;
        const lx = mix(a[0], b[0], u);
        const ly = hy - 260 + Math.abs(u - 0.5) * 300 - 40;
        ell(g, rgb(blend(LEAF.leaf, LEAF.lite, r())), lx + (r() - 0.5) * 16, ly, 4.4, 2.2, r() * 3);
      }
    }
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = HAZE;
    g.fillRect(m.x - 200, -580, 400, 2000);
    g.globalCompositeOperation = 'source-over';
  });
// Where it is and what it's doing at `now`. scared: 0-1, from a shot near it.
function troopAt(m, i, now, scared) {
  const { hy, tx, w } = homeOf(m);
  const ph = i * 1.7;
  const blink = (now + i * 977) % 4100 < 120;
  if (m.k === 'swing') {
    // A long liana from the canopy: a slow pendulum, harder when scared; the legs trail the swing.
    const top = [m.x, hy - 500];
    const L = 500 + m.len;
    const amp = 0.11 + 0.07 * scared;
    const a = Math.sin(now / 1500 + ph) * amp;
    const v = Math.cos(now / 1500 + ph);
    return { x: top[0] + Math.sin(a) * L, y: top[1] + Math.cos(a) * L, pose: 'hang', fr: blink ? 9 : v > 0.4 ? 0 : v < -0.4 ? 2 : 1, rot: -a, top, face: v > 0 ? 1 : -1, dy: 40 * MK * m.s };
  }
  if (m.k === 'feet') {
    const a = Math.sin(now / 1300 + ph) * (0.08 + 0.06 * scared);
    return { x: m.x, y: hy, pose: 'feet', fr: blink ? 9 : Math.floor(now / 380 + i) % 4, rot: a, face: 1 };
  }
  // Up its trunk when scared, a little way, then back.
  const climbUp = (x0, y0) => {
    const side = tx > x0 ? 1 : -1;
    const cx = tx - side * (w / 2 + 9 * MK * m.s);
    return { x: mix(x0, cx, clamp01(scared * 3)), y: y0 - 70 * scared, pose: scared > 0.12 ? 'climb' : null, fr: climbFr(m, 70 * scared), face: side };
  };
  if (m.k === 'sit') {
    const y = m.branch ? m.branch(m.x) : hy;
    const t = (now / 1000 + i * 3) % 14;
    const pose = t < 6 ? 'eat' : 'sit';
    const fr = blink ? 9 : pose === 'eat' ? Math.floor(now / 640) % 2 : t > 9 && t < 10.4 ? 1 : t > 11.5 && t < 13 ? 2 : 0;
    const c = climbUp(m.x, y);
    return { x: c.x, y: c.y, pose: c.pose ?? pose, fr: c.pose ? c.fr : fr, face: c.pose ? c.face : me && me.x > m.x ? 1 : -1 };
  }
  if (m.k === 'climb') {
    // Up a little, a rest, back down, a rest; climbing frames only while it moves.
    const c = (now / 1000 + i * 2.3) % 10;
    const u = c < 2.5 ? smooth(c / 2.5) : c < 5 ? 1 : c < 7.5 ? 1 - smooth((c - 5) / 2.5) : 0;
    const moving = c < 2.5 || (c > 5 && c < 7.5);
    return { x: m.x, y: hy - u * 50 - scared * 80, pose: 'climb', fr: moving || scared > 0.1 ? climbFr(m, u * 50 + scared * 80) : blink ? 9 : 0, face: 1 };
  }
  // Along its bough and back, a sit at each end; frames by the distance walked.
  const len = m.w ?? 120;
  const c = (now / 1000 + i * 1.3) % 13;
  const u = c < 4 ? smooth(c / 4) : c < 6.5 ? 1 : c < 10.5 ? 1 - smooth((c - 6.5) / 4) : 0;
  const moving = c < 4 || (c > 6.5 && c < 10.5);
  const x = m.x - len / 2 + u * len;
  const y = m.branch ? m.branch(x) : hy;
  const cl = climbUp(x, y);
  if (cl.pose) return { x: cl.x, y: cl.y, pose: 'climb', fr: cl.fr, face: cl.face };
  return { x, y, pose: moving ? 'walk' : 'sit', fr: moving ? Math.floor(((u * len) / (WALK_STRIDE * m.s)) * WALK_FR) % WALK_FR : blink ? 9 : 0, face: moving ? (c < 4 ? 1 : -1) : me && me.x > x ? 1 : -1 };
}
function drawTroop(g, vx, now, l, right) {
  if (!me) return;
  const s = sOf(TROOP_Z);
  const a = vx + (l - vx) / s - 260;
  const b = vx + (right - vx) / s + 260;
  const scared = (x) => (Math.abs(S.shotX - x) < 900 ? smooth(clamp01((now - S.shotAt) / 600)) * (1 - smooth(clamp01((now - S.shotAt - 3500) / 2500))) : 0);
  onPlane(g, vx, TROOP_Z, () => {
    TROOP.forEach((m, i) => {
      if (m.x < a || m.x > b) return;
      stamp(g, perchSprite(i, m));
      const o = troopAt(m, i, now, scared(m.x));
      if (o.top) {
        // Its liana, bowed a little by the swing.
        const mx2 = (o.top[0] + o.x) / 2 + (o.x - o.top[0]) * 0.1;
        for (const [c, w] of [[rgb(blend(LIANA, [20, 28, 16], 0.5)), 3], [rgb(LIANA), 1.8]]) curve(g, c, w, o.top[0], o.top[1], mx2, (o.top[1] + o.y) / 2, o.x, o.y);
      }
      g.save();
      g.translate(o.x, o.y);
      if (o.rot) g.rotate(o.rot);
      if (o.dy) g.translate(0, o.dy);
      // Sat ones breathe.
      const br = o.pose === 'sit' || o.pose === 'eat' ? 1 + Math.sin(now / 520 + i) * 0.014 : 1;
      g.scale(o.face * m.s, m.s * br);
      stamp(g, monkeySprite(o.pose, o.fr, m.c));
      g.restore();
      // The upside-down one by the fruit's spot has the fruit; where its hands are, for the throw.
      if (m.k === 'feet' && m.x < 2600) S.fruitAt = [vx + (o.x - vx) * s, VY_ + (o.y + 52 * MK * m.s - VY_) * s];
    });
  });
  // It drops a fruit on your head, once.
  if (!S.fruit && me.x > 2420 && me.x < 2540 && me.g && S.fruitAt) S.fruit = now;
}
const VY_ = -300;
function drawFruit(g, now) {
  const ft = S.fruit ? now - S.fruit : -1;
  if (ft < 0 || ft >= 1700 || !me) return;
  S.fx ??= S.fruitAt ? [...S.fruitAt] : [me.x, me.y - 220];
  const fall = 640;
  const u = clamp01(ft / fall);
  const hit = me.y - 52;
  if (u >= 1 && !S.bonked) {
    S.bonked = true;
    play('bonk');
    play('monkey');
  }
  const k = clamp01((ft - fall) / 700);
  const x = u < 1 ? mix(S.fx[0], me.x, u) : me.x + k * 44;
  const y = u < 1 ? mix(S.fx[1], hit, u * u) : hit - 60 * k * (1 - k) * 2 + k * k * 52;
  g.save();
  g.translate(x, y);
  g.rotate(ft / 160);
  inked(g, '#c9772c', () => g.ellipse(0, 0, 5.6, 5, 0, 0, TAU));
  ell(g, '#e8ac58', 1.6, -1.6, 1.8, 1.4);
  seg(g, '#3b5a26', 2, [[0, -4], [2, -8]]);
  g.restore();
}
// The one at gate 1 (Adrian, Nov 26, second pass): up on a low branch over the plate's left side; your trap lands, he drops onto its left
// side and has it in 0.4 s, and stays sat there with it. A shot near him and he throws it down and hops back up to his branch.
const THIEF_C = 0;
const THIEF_S = 0.95;
const stemTree = () => {
  const [sx, sy] = MONKEY.stem;
  const gy = PLATES[MONKEY.plate].y;
  return sprite('msstem2', [sx - 140, -520, 260, gy + 40 + 520], (g) => {
    const r = seeded(77);
    const tx = sx - 46;
    J.trunkBark(g, tx, -500, gy + 4, 18, r, -4);
    J.mossOn(g, tx, gy - 160, gy + 4, 18, r);
    S.stemAt = bough(g, [tx + 6, sy + 6], [sx + 30, sy - 2], 4, 9, r);
    J.leafCluster(g, tx - 6, sy - 150, 22, r);
    J.leafCluster(g, tx + 10, sy - 260, 20, r);
    cushion(g, [[tx - 22, gy + 2], [tx, gy - 1], [tx + 20, gy + 2]], 9, MOSS, 0.9);
  });
};
const STEP_MS = 1000 / 30;
function drawThief(g, vx, camp, now, l, right) {
  const [st, t] = camp?.ms?.mk ?? [0, 0];
  const plate = PLATES[MONKEY.plate];
  const [sx] = MONKEY.stem;
  const gy = plate.y;
  if (sx + 300 < l || sx - 400 > right) return;
  onPlane(g, vx, DZ - 6, () => stamp(g, stemTree()));
  const branchY = S.stemAt ? S.stemAt(sx) : MONKEY.stem[1];
  if (st !== S.mkWas) {
    if (S.mkWas !== undefined && st > S.mkWas) play(st === 4 ? 'squawk' : 'monkey');
    S.mkWas = st;
    S.mkAt = now - t * STEP_MS;
  }
  if (S.mkAt === undefined || Math.abs((now - S.mkAt) / STEP_MS - t) > 4) S.mkAt = now - t * STEP_MS;
  const tt = Math.max(0, (now - S.mkAt) / STEP_MS);
  const blink = now % 3900 < 120;
  let x = sx;
  let y = branchY;
  let z = DZ - 6;
  let pose = 'sit';
  let fr = blink ? 9 : now % 7000 < 900 ? 1 : now % 7000 > 4200 && now % 7000 < 5400 ? 2 : 0;
  let d = me && me.x > x ? 1 : -1;
  let sq = 1;
  let trap = false;
  if (st === 2) {
    if (tt < MONKEY.fall) {
      // Straight down off the branch at the game's gravity.
      const a = tt;
      y = Math.min(gy, branchY + 0.8 * a * a);
      z = mix(DZ - 6, 4, a / MONKEY.fall);
      pose = 'drop';
      d = 1;
    } else {
      y = gy;
      z = 4;
      pose = 'crouch';
      d = 1;
      sq = 0.92;
    }
  } else if (st === 3) {
    // Back up to its branch with your trap in one hop (Adrian, Nov 26, third pass), then sat up there with it, pleased with itself.
    trap = true;
    if (tt < MONKEY.up) {
      const u = tt / MONKEY.up;
      y = mix(gy, branchY, smooth(u)) - Math.sin(u * Math.PI) * 26;
      z = mix(4, DZ - 6, u);
      pose = u < 0.15 ? 'crouch' : 'drop';
      d = -1;
    } else {
      pose = 'hold';
      fr = 0;
      sq = 1 + Math.sin(now / 300) * 0.015;
    }
  }
  onPlane(g, vx, z, () => {
    if (y >= gy - 1) ell(g, 'rgba(4,8,6,.3)', x, gy + 1, 8, 1.8);
    g.save();
    g.translate(x, y);
    g.scale(d * THIEF_S, sq * THIEF_S);
    stamp(g, monkeySprite(pose, fr, THIEF_C));
    if (trap) {
      g.save();
      g.translate(10 * MK, -15 * MK);
      g.scale(0.5, 0.5);
      stamp(g, trapSprite(false));
      g.restore();
    }
    g.restore();
  });
}
// The lift's monkey (Adrian, Nov 27): sat on the ground by the lift's foot; once your trap is on the lift's plate he hops onto the raft
// while it's down, rides it (up and down with the shuttle) until it's up with you there, then hops onto the ridge by the top and stays.
function drawRider(g, camp, now) {
  const L = LIFTS[0];
  const y = camp?.pz?.l?.[0];
  if (y === undefined || !me) return;
  const hx = L.x + L.w + 44;
  const rx = L.x + L.w - 16;
  const held = camp?.pz?.p?.[PLATES.findIndex((p) => p.opens === L.id)];
  if (!S.ride && held && y >= L.low - 2) S.ride = { at: now, off: 0 };
  const R = S.ride;
  if (R && !R.off && now - R.at > 600 && y <= L.high + 2 && me.y < L.high + 40) R.off = now;
  const hy = R?.off ? L.high : L.low;
  let x = hx;
  let yy = hy;
  let pose = 'gsit';
  let fr = now % 6000 < 800 ? 1 : (now + 400) % 4300 < 120 ? 9 : now % 9000 > 6000 && now % 9000 < 7400 ? 2 : 0;
  let d = me.x > x ? 1 : -1;
  if (R && !R.off) {
    // A hop down and left onto the raft as it comes up, then sat on it.
    const u = clamp01((now - R.at) / 560);
    if (u < 1) {
      x = mix(hx, rx, u);
      yy = mix(hy, y, u) - Math.sin(u * Math.PI) * 22;
      pose = 'drop';
      d = -1;
    } else {
      x = rx;
      yy = y;
      fr = Math.floor(now / 900) % 2 ? 2 : 0;
    }
    if (u > 0 && !R.played) {
      R.played = true;
      play('monkey');
    }
  } else if (R && R.off) {
    const u = clamp01((now - R.off) / 520);
    if (u < 1) {
      x = mix(rx, hx, u);
      yy = mix(y, hy, u) - Math.sin(u * Math.PI) * 22;
      pose = 'drop';
      d = 1;
    }
  }
  g.save();
  g.translate(x, yy);
  g.scale(d * 0.8, 0.8);
  stamp(g, monkeySprite(pose, fr, 3));
  g.restore();
}
// Walking up to the lookout: the stretch the radio film swings over is baked ahead, one window every few frames, and kept, so the film never
// waits on a bake (Adrian, Nov 26: no stutters). `fast` while the film's first shot holds still.
export function warmFilm(g, eye, camp, now, fast) {
  const w = (S.warm ??= { x: 4200, n: 0, i: 0 });
  keepMoss([3800, 7700]);
  // One picture a call (a whole window at once hitched 20-200 ms, Nov 26); the next window once this one is done.
  if (++w.n % (fast ? 1 : 3)) return;
  if (w.x < 7400) {
    if (warmMoss({ l: w.x, t: -640, w: 640, h: 1360 }, camp, now, 0, 1)) w.x += 420;
    return;
  }
  const list = TROOP.map((m, i) => [m, i]).filter(([m]) => m.x > 4100 && m.x < 7500);
  if (w.i < list.length) {
    const [m, i] = list[w.i++];
    perchSprite(i, m);
  }
}
export { lockSharp, birdSprite, flap };

// ---------- Birds, bats, small things ----------
const birdSprite = (k, fr) =>
  sprite(`msbird${k}${fr}`, [-30, -22, 60, 44], (g) => {
    const w = [-12, -4, 7, 1][fr];
    if (k === 'horn') {
      // A hornbill: long neck, big curved bill, broad black wings with white tips.
      inked(g, '#1a1c1a', () => {
        g.moveTo(-4, 0);
        g.quadraticCurveTo(-12, w * 1.4, -26, w * 1.1);
        g.quadraticCurveTo(-12, w * 0.4 + 4, 4, 3);
      }, 1);
      ell(g, '#efe6d2', -23, w * 1.1 + 0.6, 4, 1.6);
      inked(g, '#22261f', () => g.ellipse(2, 1, 12, 3.6, 0, 0, TAU), 1);
      inked(g, '#f0e7d0', () => g.ellipse(-12, 2, 6, 1.8, 0, 0, TAU), 0.8);
      inked(g, '#1a1c1a', () => g.ellipse(15, -1, 4, 3, 0, 0, TAU), 1);
      inked(g, '#e0a83a', () => {
        g.moveTo(17, -3.4);
        g.quadraticCurveTo(27, -3, 28, 3);
        g.quadraticCurveTo(22, 1, 17, 1);
      }, 1);
      inked(g, '#1a1c1a', () => {
        g.moveTo(4, 0);
        g.quadraticCurveTo(0, w * 1.6, -14, w * 1.5 - 1);
        g.quadraticCurveTo(-4, w * 0.5 + 3, 8, 2);
      }, 1);
    } else if (k === 'bat') {
      g.fillStyle = '#0d0b0a';
      g.beginPath();
      g.moveTo(0, 1);
      g.quadraticCurveTo(-5, w * 0.7 - 3, -14, w * 0.7);
      g.quadraticCurveTo(-9, w * 0.3 + 2, -4, 4);
      g.lineTo(4, 4);
      g.quadraticCurveTo(9, w * 0.3 + 2, 14, w * 0.7);
      g.quadraticCurveTo(5, w * 0.7 - 3, 0, 1);
      g.fill();
      ell(g, '#1c1612', 0, 1, 2.6, 4);
      for (const x of [-1.6, 1.6]) fillPts(g, '#1c1612', [[x - 1, -2], [x, -6], [x + 1.2, -2]]);
    } else if (k === 'swift') {
      g.fillStyle = '#12110e';
      g.beginPath();
      g.moveTo(8, 0);
      g.quadraticCurveTo(2, -1, -1, w * 0.6);
      g.quadraticCurveTo(-5, w * 0.9, -10, w * 0.8 - 2);
      g.quadraticCurveTo(-4, w * 0.3 + 2, -3, 1.4);
      g.lineTo(-10, 2.6);
      g.lineTo(-2, 2.4);
      g.quadraticCurveTo(4, 2.2, 8, 0);
      g.fill();
    } else {
      // A small green-gold bird.
      inked(g, '#6f8f34', () => g.ellipse(0, 0, 6, 3, 0, 0, TAU), 0.9);
      inked(g, '#d6a63a', () => g.ellipse(5, -1.4, 2.6, 2.4, 0, 0, TAU), 0.9);
      inked(g, '#3f5a26', () => {
        g.moveTo(1, 0);
        g.quadraticCurveTo(-3, w * 1.1, -8, w);
        g.quadraticCurveTo(-4, w * 0.3 + 2, -2, 1);
      }, 0.9);
    }
  });
const flap = (now, i, sp = 90) => Math.floor(now / sp + i * 1.7) % 4;
function flush(x, y, n, k = 'small') {
  for (let i = 0; i < n; i++) S.birds.push({ k, x: x + (h2(i, x) - 0.5) * 160, y: y + (h2(i, y) - 0.5) * 60, vx: (h2(i, 3 + x) - 0.5) * 420, vy: -110 - h2(i, 4) * 150, t: performance.now(), life: 2600, i });
}
function drawBirds(g, now, dt, l, right) {
  S.birds = S.birds.filter((b) => now - b.t < b.life);
  for (const b of S.birds) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < l - 40 || b.x > right + 40) continue;
    const a = 1 - smooth(clamp01((now - b.t - b.life + 500) / 500));
    g.globalAlpha = a;
    g.save();
    g.translate(b.x, b.y);
    g.scale((b.vx < 0 ? -1 : 1) * (b.s ?? 1), b.s ?? 1);
    stamp(g, birdSprite(b.k, flap(now, b.i, b.k === 'swift' ? 45 : 60)));
    g.restore();
    g.globalAlpha = 1;
  }
}
// Butterflies over the shelf's sunny spots, up out of your way as you come.
function drawFlies(g, now, l, right) {
  S.flies ??= SHAFTS.flatMap(([x], i) => [0, 1, 2].map((k) => ({ x: x + (h2(i, k) - 0.5) * 150, k, p: h2(i, k + 5) * 6, up: 0 })));
  for (const f of S.flies) {
    if (f.x < l - 40 || f.x > right + 40) continue;
    const gy = groundUnder(f.x) ?? 300;
    const near = me && Math.abs(me.x - f.x) < 70 && Math.abs(me.y - gy) < 90;
    f.up = mix(f.up, near ? 1 : 0, near ? 0.12 : 0.012);
    const x = f.x + Math.sin(now / 900 + f.p) * 26 + f.up * Math.sin(now / 160 + f.p) * 16;
    const y = gy - 22 - 14 * Math.sin(now / 700 + f.p * 2) - f.up * 74;
    const w = Math.abs(Math.sin(now / (f.up > 0.2 ? 45 : 85) + f.p));
    const c = ['#e8c65a', '#f0e2ac', '#d98a34'][f.k];
    for (const s of [-1, 1]) {
      ell(g, INK, x + s * 2.6 * w, y - 1.4, 2.9 * w + 0.5, 3.4);
      ell(g, c, x + s * 2.6 * w, y - 1.4, 2.2 * w + 0.2, 2.6);
      ell(g, c, x + s * 1.9 * w, y + 1.8, 1.6 * w + 0.2, 1.8);
    }
    seg(g, INK, 1.1, [[x, y - 3], [x, y + 3]]);
  }
}
// Ferns and long grass along the back of each floor, bending from you as you pass and in the wind.
const bladeSprite = (k) =>
  sprite(`msblade${k}`, [-24, -34, 48, 38], (g) => {
    const r = seeded(k * 13 + 5);
    if (k < 3) J.fern(g, 0, 1, 17 + k * 4, r);
    else for (let i = 0; i < 11; i++) curve(g, rgb(blend([46, 82, 36], [150, 178, 78], r())), 1.2, (i - 5) * 1.6, 1, (i - 5) * 2, -10, (i - 5) * 2.6 + (r() - 0.5) * 8, -13 - r() * 14);
  });
function drawBlades(g, vx, p, now) {
  if (p.float || !['pod', 'fern', 'moss', 'mouth'].includes(p.k)) return;
  onPlane(g, vx, 9, () => {
    for (let x = p.x0 + 14; x < p.x1 - 10; x += 33) {
      const n = h2(x, 401);
      if (n < 0.3 || (p.k === 'mouth' && n < 0.6)) continue;
      if (Math.abs(x - vx) > 900) continue;
      if (PLATES.some((q) => Math.abs(q.x - x) < q.w / 2 + 16) || GATES.some((q) => Math.abs(q.x - x) < 44)) continue;
      const y = Y(p, x) + 1;
      let a = Math.sin(now / 1100 + x / 70) * 0.05 + Math.sin(now / 430 + x / 31) * 0.02;
      if (me && Math.abs(me.y - y) < 40) {
        const d = me.x - x;
        if (Math.abs(d) < 44) a += (1 - Math.abs(d) / 44) * (d > 0 ? -0.5 : 0.5) * (me.ds ? 1.5 : Math.abs(me.vx) > 3 ? 1 : 0.5);
      }
      g.save();
      g.translate(x, y);
      g.rotate(a);
      stamp(g, bladeSprite(Math.floor(n * 37) % 5));
      g.restore();
    }
  });
}
const heronSprite = (fly, fr = 0) =>
  sprite(`msheron${fly}${fr}`, [-34, -56, 68, 62], (g) => {
    if (!fly) {
      for (const x of [-2, 3]) seg(g, INK, 1.8, [[x, -16], [x - 1, 0]]);
      inked(g, '#8fa0a0', () => g.ellipse(0, -21, 12, 6.4, -0.3, 0, TAU));
      inked(g, '#5f7276', () => g.ellipse(-5, -20, 10, 4, -0.36, 0, TAU), 1);
      curve(g, INK, 5.6, 8, -25, 16, -34, 9, -44);
      curve(g, '#d8d8ca', 3.2, 8, -25, 16, -34, 9, -44);
      inked(g, '#e6e4d4', () => g.ellipse(10, -46, 4.4, 3.4, 0, 0, TAU), 1.1);
      fillPts(g, INK, [[6, -48], [-4, -50], [7, -46]]);
      inked(g, '#d9a53c', () => {
        g.moveTo(13, -47.4);
        g.lineTo(26, -44);
        g.lineTo(13, -44);
      }, 1);
      ell(g, INK, 11, -46.6, 0.9, 0.9);
      return;
    }
    const w = [-20, -6, 12, 2][fr];
    inked(g, '#8fa0a0', () => g.ellipse(0, -20, 14, 5, 0, 0, TAU));
    for (const y of [-19, -17]) seg(g, INK, 1.6, [[-12, y], [-32, y + 3]]);
    curve(g, INK, 5, 12, -22, 20, -26, 18, -30);
    inked(g, '#e6e4d4', () => g.ellipse(21, -27, 4.4, 3.2, 0, 0, TAU), 1);
    inked(g, '#d9a53c', () => {
      g.moveTo(24, -28);
      g.lineTo(33, -25);
      g.lineTo(24, -25);
    }, 1);
    inked(g, '#6c8084', () => {
      g.moveTo(6, -22);
      g.quadraticCurveTo(-4, -22 + w, -20, -24 + w * 1.2);
      g.quadraticCurveTo(-10, -20 + w * 0.4, -6, -18);
    }, 1.2);
  });
const frogSprite = (j) =>
  sprite(`msfrog${j}`, [-12, -14, 24, 18], (g) => {
    if (j) {
      for (const s of [-1, 1]) curve(g, INK, 2.6, -2, -4, -9, s * 3 - 2, -11, s * 5);
      inked(g, '#6a9a3c', () => g.ellipse(1, -5, 7, 3.4, -0.3, 0, TAU), 1.1);
    } else {
      inked(g, '#55802f', () => g.ellipse(-4, -2, 4, 3, 0, 0, TAU), 1);
      inked(g, '#6a9a3c', () => g.ellipse(0, -4, 6.4, 4.4, -0.2, 0, TAU), 1.1);
    }
    inked(g, '#86b44c', () => g.ellipse(4, -8, 2.4, 2.4, 0, 0, TAU), 1);
    ell(g, INK, 4.6, -8, 1.1, 1.4);
  });
const ring = (x, y, a = 1) => S.rings.push({ x, y, t: performance.now(), a });
function drawRings(g, now) {
  S.rings = S.rings.filter((q) => now - q.t < 1100);
  for (const q of S.rings) {
    const u = clamp01((now - q.t) / 1100);
    g.strokeStyle = `rgba(220,236,214,${((1 - u) * 0.6 * q.a).toFixed(3)})`;
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(q.x, q.y, 3 + u * 22 * q.a, 1 + u * 4 * q.a, 0, 0, TAU);
    g.stroke();
  }
}
function drawPool(g, vx, now, dt, l, right) {
  if (right < 4860 || l > 5360) return;
  const [a, b, y] = WATERS[0];
  const wy = yAt(y, 20);
  // The falls: down a cut in the bank behind, spray where they land.
  onPlane(g, vx, 60, () => {
    stamp(g, cutSprite());
    const top = 100;
    const M = g.getTransform();
    const snap = (v) => (Math.round(v * M.d + M.f) - M.f) / M.d;
    const foot = y + 4;
    const pic = fallSprite();
    for (let k = -1; k < 5; k++) {
      const yy = top + k * 90 + ((now * 0.3) % 90);
      const c0 = Math.max(top, yy);
      const c1 = Math.min(foot, yy + 90);
      // On whole pixels, or a line shows where two meet.
      if (c1 > c0) g.drawImage(pic, 0, ((c0 - yy) / 90) * pic.height, pic.width, ((c1 - c0) / 90) * pic.height, 5056, snap(c0), 110, snap(c1) - snap(c0));
    }
    stamp(g, cutFront());
    for (let i = 0; i < 14; i++) {
      const u = (now / 1300 + i / 14) % 1;
      puff(g, '226,240,230', 5050 + i * 9 + Math.sin(i * 7) * 8, foot + 4 - u * 50, 15 + u * 28, (1 - u) * 0.42);
    }
  });
  for (let i = 0; i < 3; i++) if (Math.random() < dt * 5) ring(5060 + Math.random() * 120, wy + Math.random() * 12, 0.8);
  // The heron on the pool's back edge, off as you come.
  if (!S.heron && me && me.x > 4900 && me.x < 5400) {
    S.heron = now;
    play('flap');
  }
  const ht = S.heron ? (now - S.heron) / 1000 : -1;
  const hx = 5152;
  if (ht < 0) onPlane(g, vx, 26, () => stamp(g, heronSprite(0), hx, y + 3));
  else if (ht < 4) {
    g.save();
    g.translate(hx + ht * 150, y - 20 - ht * 110);
    stamp(g, heronSprite(1, flap(now, 0, 110)));
    g.restore();
  }
  // Frogs on the stones, into the pool when you land near.
  [[5020, 270], [5094, 270], [5250, 270]].forEach(([x, fy], i) => {
    if (!S.frogs[i] && me && Math.hypot(me.x - x, me.y - fy) < 78) S.frogs[i] = now;
    const t = S.frogs[i] ? (now - S.frogs[i]) / 620 : -1;
    if (t < 0) stamp(g, frogSprite(0), x, fy - 4);
    else if (t < 1) {
      g.save();
      g.translate(x + t * 34 * (i % 2 ? 1 : -1), mix(fy - 4, wy, t) - Math.sin(t * Math.PI) * 40);
      g.scale(i % 2 ? 1 : -1, 1);
      stamp(g, frogSprite(1));
      g.restore();
    } else if (!S[`frog${i}`]) {
      S[`frog${i}`] = true;
      ring(x + 34 * (i % 2 ? 1 : -1), wy, 1);
      play('splash');
    }
  });
  leap(g, now, 5135, wy, 0);
}
// The cut the falls come down: a notch of rock in the bank, a lip the water curls over, wet slabs either side; its near edges and the rocks
// at its foot go over the water, so no side of it is ruled.
const cutSprite = () =>
  sprite('mscut', [4720, -60, 800, 480], (g) => {
    // A bluff behind the pool, its crest rising and falling, jungle on it; the notch is where the water comes over.
    const crest = (x) => 300 - 226 * smooth(clamp01((x - 4726) / 270)) * (1 - smooth(clamp01((x - 5230) / 290))) - 16 * vn(x / 44, 3) - 7 * vn(x / 13, 4) + (Math.abs(x - 5110) < 60 ? 18 * (1 - Math.abs(x - 5110) / 60) + 10 : 0);
    const r = seeded(91);
    g.save();
    g.beginPath();
    g.moveTo(4720, 420);
    for (let x = 4720; x <= 5520; x += 5) g.lineTo(x, crest(x));
    g.lineTo(5520, 420);
    g.clip();
    slabs(g, 4720, 5520, -60, 420, { seam: [14, 22, 20], dark: [34, 46, 42], mid: [52, 66, 58], lit: [86, 100, 84], sun: [130, 140, 108] }, 77, { cw: 62, bh: 46, moss: 0.5 });
    g.fillStyle = vgrad(g, 60, 400, [[0, 'rgba(10,22,18,.06)'], [1, 'rgba(6,14,12,.66)']]);
    g.fillRect(4720, -60, 800, 480);
    g.fillStyle = 'rgba(10,20,18,.34)';
    g.fillRect(5060, 60, 100, 340);
    g.restore();
    for (let x = 4724; x < 5516; x += 4) if (Math.abs(x - 5110) > 54) ell(g, '#16291c', x, crest(x) + 1, 10, 7 + 5 * vn(x / 20, 8));
    for (let x = 4730; x < 5512; x += 9 + r() * 12) {
      if (Math.abs(x - 5110) < 58) continue;
      const s = 10 + r() * 17;
      const t = r();
      if (t < 0.4) J.bush(g, x, crest(x) + 6, s, r, 1);
      else if (t < 0.75) J.fern(g, x, crest(x) + 5, s, r);
      else J.monstera(g, x, crest(x) + 5, s, r);
    }
    for (let k = 0; k < 34; k++) {
      const x = 4760 + r() * 730;
      const y = crest(x) + 20 + r() * 220;
      if (Math.abs(x - 5110) < 70) continue;
      J.fern(g, x, y, 9 + r() * 12, r, [20, 50, 30], [70, 116, 56]);
    }
  });
const cutFront = () =>
  sprite('mscutf', [4980, 70, 270, 300], (g) => {
    const r = seeded(31);
    // Water curling over the lip.
    for (let x = 5062; x < 5160; x += 5) ell(g, 'rgba(226,240,232,.75)', x, 105 + 2 * Math.sin(x), 5, 4);
    for (const [s, x0] of [[-1, 5060], [1, 5158]]) {
      for (let y = 106; y < 350; y += 9 + r() * 34) {
        const x = x0 + s * (2 + 26 * vn(y / 46, s + 5) - 8);
        const w = 8 + r() * 15;
        cushion(g, [[x - s * w * 0.4, y + 5], [x + s * w * 0.5, y + 1], [x + s * w * 1.6, y + 4]].sort((p, q) => p[0] - q[0]), y, MOSS, 1.5);
        if (r() < 0.5) J.fern(g, x + s * (4 + r() * 14), y + 6, 9 + r() * 12, r);
      }
    }
    for (let k = 0; k < 9; k++) boulder(g, 5050 + k * 14 + r() * 8, 352 + r() * 6, 8 + r() * 10, r, MOSS);
  });
const fallSprite = () =>
  sprite('msfall', [0, 0, 130, 90], (g) => {
    const r = seeded(19);
    for (const [x, w] of [[14, 50], [58, 34], [88, 30]]) {
      for (let k = 0; k < 10; k++) {
        g.fillStyle = `rgba(200,226,216,${(0.1 + 0.1 * Math.sin((k / 9) * Math.PI)).toFixed(3)})`;
        g.fillRect(x + (k / 10) * w * 0.5, 0, w * (1 - (k / 10)), 90);
      }
      for (let i = 0; i < 26; i++) {
        const y = r() * 90;
        const sx = x + r() * w;
        const len = 14 + r() * 34;
        for (const o of [-90, 0, 90]) {
          g.fillStyle = `rgba(${r() < 0.5 ? '246,252,246' : '150,182,172'},${(0.3 + r() * 0.5).toFixed(2)})`;
          g.beginPath();
          g.ellipse(sx, y + o, 0.8 + (i % 4) * 0.7, len / 2, 0, 0, TAU);
          g.fill();
        }
      }
    }
  });
// A fish out of the water and back, now and then.
function leap(g, now, x, y, k) {
  const c = (now + k * 2100) % 5200;
  const u = c / 760;
  if (u >= 1) return;
  const fx = x + (Math.floor((now + k * 2100) / 5200) % 3) * 22 + u * 46;
  g.save();
  g.translate(fx, y - Math.sin(u * Math.PI) * 46);
  g.rotate(mix(-1, 1, u));
  stamp(g, fishSprite());
  g.restore();
  if (u < 0.04 || u > 0.95) if (!S.leapT || now - S.leapT > 300) {
    S.leapT = now;
    ring(fx, y, 0.9);
  }
}

// ---------- The cave ----------
const BATS = [0, 1, 2, 3, 4, 5, 6];
function drawBats(g, now, l, right) {
  if (right < 7400 || l > 7960) return;
  const t = (now - S.bats) / 1000;
  for (const i of BATS) {
    const hx = 7590 + i * 13;
    const hy = ceilAt(hx) + 6;
    if (t > 4.6) {
      g.save();
      g.translate(hx, hy);
      g.rotate(Math.PI + Math.sin(now / 900 + i) * 0.1);
      g.fillStyle = '#0e0b0a';
      g.beginPath();
      g.ellipse(0, -7, 3.4, 7, 0, 0, TAU);
      g.fill();
      ell(g, '#1c1612', 0, -13.4, 2.6, 2.4);
      if ((now + i * 800) % 4200 > 200) for (const x of [-0.9, 1]) ell(g, '#e6d8a0', x, -13.6, 0.6, 0.6);
      g.restore();
      continue;
    }
    const u = clamp01(t / 4.6);
    const r = Math.sin(u * Math.PI) * (120 + i * 14);
    const a = t * (3 + (i % 3)) + i;
    g.save();
    g.translate(mix(hx, hx + Math.cos(a) * r * 1.5, Math.min(1, t * 2)), mix(hy, hy + 70 + Math.sin(a * 1.3) * r * 0.5, Math.sin(u * Math.PI)));
    stamp(g, birdSprite('bat', flap(now, i, 45)));
    g.restore();
  }
}
// The Garden's tortoise (Nov 25, Adrian: something entertaining here, not a person; then: no little one riding it, a gold tortoise).
// Old, slow, a garden on its shell, the middles of its scutes gold under the moss. It plods along the back of the floor; stand by it and it
// stops to look at you; shoot near it and it pulls in. Each hit chips one piece of gold off and a coin rolls out (mossrun.js); after ten
// the scutes are bare, scraped where the gold was.
const SHELL = '#4f5432';
const SKIN = '#7d8456';
const HEAD = '#8a925e';
// [x, y, w, h, rank]: the gold goes from the lowest rank first, the big middle scute last.
const SCUTES = [[-26, -30, 17, 14, 5], [0, -36, 18, 16, 6], [26, -30, 16, 14, 4], [-14, -52, 14, 10, 3], [14, -52, 14, 10, 2], [-40, -16, 10, 8, 1], [40, -16, 10, 8, 0]];
const goldOn = (rank, k) => rank >= SCUTES.length - k;
const shellPath = (g) => {
  g.moveTo(-46, -12);
  g.bezierCurveTo(-46, -52, -20, -62, 0, -62);
  g.bezierCurveTo(22, -62, 46, -50, 46, -12);
  g.closePath();
};
// k: how many scutes still carry gold (0 to 7).
const tortoiseSprite = (pose, fr, k) =>
  sprite(`mstort${pose}${fr}k${k}`, [-66, -82, 146, 90], (g) => {
    const tucked = pose === 'in';
    const r = seeded(919);
    // Legs (four, stumpy, the far pair darker), behind the shell, scaled in rows.
    const legs = [[-26, 1, 1], [20, 1, 1], [-34, 0, 0], [28, 0, 0]];
    for (const [x, ph, far] of legs) {
      const kk = tucked ? 0 : Math.sin(fr * (Math.PI / 2) + ph * Math.PI + x);
      const lift = tucked ? 0 : Math.max(0, kk) * 3;
      const len = tucked ? 4 : 12;
      inked(g, far ? '#5d6340' : SKIN, () => {
        g.moveTo(x - 7, -12);
        g.lineTo(x + 7, -12);
        g.lineTo(x + 6 + kk * 3, -12 + len - lift);
        g.lineTo(x - 7 + kk * 3, -12 + len - lift);
      }, 1.4);
      if (!tucked) {
        for (let row = 0; row < 2; row++) for (let c = 0; c < 3; c++) curve(g, 'rgba(30,34,16,.4)', 0.8, x - 5 + c * 4 + kk * row, -8 + row * 4 - lift * row * 0.5, x - 3 + c * 4 + kk * row, -6.5 + row * 4 - lift * row * 0.5, x - 1 + c * 4 + kk * row, -8 + row * 4 - lift * row * 0.5);
        for (let c = 0; c < 3; c++) ell(g, '#e6dcb6', x - 4 + c * 4 + kk * 3, len - 12.5 - lift, 1.2, 0.9);
      }
    }
    // The neck and head, out front (to the right), or just its eyes in the dark of the shell.
    if (!tucked) {
      const b = Math.sin(fr * (Math.PI / 2)) * 1.4;
      inked(g, SKIN, () => {
        g.moveTo(36, -27);
        g.quadraticCurveTo(46, -30 + b, 53, -33 + b);
        g.lineTo(57, -19 + b);
        g.quadraticCurveTo(47, -12, 36, -12);
      }, 1.4);
      // Its underside in shade, and folds of loose skin round the neck.
      fillPts(g, 'rgba(26,30,12,.3)', [[37, -17], [47, -17 + b * 0.5], [56.5, -21 + b], [57, -19 + b], [47, -12.6], [37, -12.6]]);
      for (const [x, t] of [[41, 0], [46, 0.4], [51, 0.8]]) {
        const top = -28.5 - t * 3 + b * (t * 0.8);
        curve(g, 'rgba(34,38,18,.55)', 1, x, top, x + 3.2, top + 7, x - 0.6, top + 14);
        curve(g, 'rgba(214,222,168,.2)', 0.8, x + 1.2, top + 1, x + 4.4, top + 7.4, x + 0.6, top + 13.6);
      }
      // The head: a blunt wedge, a dome over the eye, a horn beak with a small hook.
      const head = () => {
        g.moveTo(50, -31 + b);
        g.bezierCurveTo(51, -40 + b, 63, -42 + b, 69, -36 + b);
        g.quadraticCurveTo(73.5, -32.5 + b, 73.5, -28.5 + b);
        g.quadraticCurveTo(73, -24.5 + b, 70.5, -22.5 + b);
        g.quadraticCurveTo(62, -18 + b, 55, -18.5 + b);
        g.quadraticCurveTo(50, -21 + b, 50, -31 + b);
      };
      inked(g, HEAD, head, 1.5);
      g.save();
      g.beginPath();
      head();
      g.clip();
      fillPts(g, 'rgba(26,30,12,.3)', [[48, -24 + b], [60, -23 + b], [74, -26 + b], [74, -16 + b], [48, -16 + b]]);
      ell(g, 'rgba(255,240,200,.22)', 59, -38.5 + b, 8, 2.6);
      // Plates on its crown, worn soft.
      for (const [px, py, s] of [[56, -36.5, 3.2], [61.5, -37.6, 2.8], [66.5, -36, 2.4], [58.5, -32.4, 2.2]]) {
        g.beginPath();
        for (let n = 0; n < 6; n++) g.lineTo(px + Math.cos(n * 1.047 + 0.3) * s, py + b + Math.sin(n * 1.047 + 0.3) * s * 0.7);
        g.closePath();
        g.fillStyle = 'rgba(206,212,150,.2)';
        g.fill();
        g.strokeStyle = 'rgba(38,42,20,.5)';
        g.lineWidth = 0.7;
        g.stroke();
      }
      fillPts(g, '#5d5a36', [[70.4, -33 + b], [74, -30 + b], [73.6, -26 + b], [71, -25.6 + b]]);
      g.restore();
      curve(g, INK, 1.1, 73, -25.6 + b, 67, -24.2 + b, 61, -23.6 + b);
      curve(g, 'rgba(230,226,180,.25)', 0.7, 72.4, -24.6 + b, 67, -23.2 + b, 61.5, -22.6 + b);
      ell(g, INK, 71.8, -31.4 + b, 0.7, 0.6);
      // The eye: sunk in a socket, a heavy lid over it.
      ell(g, 'rgba(26,28,12,.35)', 62.6, -31.6 + b, 4.4, 3.8);
      if (pose !== 'blink') {
        ell(g, '#efe6c4', 63, -31.4 + b, 2.6, 2.8);
        ell(g, INK, 63.7, -31 + b, 1.6, 2);
        ell(g, '#fff', 64.2, -32 + b, 0.5, 0.6);
        g.beginPath();
        g.ellipse(63, -32.6 + b, 3.6, 2.2, 0, Math.PI, TAU);
        g.fillStyle = '#7f8755';
        g.fill();
        curve(g, INK, 0.9, 59.6, -32.4 + b, 63, -31.2 + b, 66.6, -32.4 + b);
      } else {
        ell(g, '#7f8755', 63, -31.6 + b, 3.4, 2.8);
        curve(g, INK, 1.1, 59.8, -31.6 + b, 63, -30.2 + b, 66.4, -31.6 + b);
      }
    } else {
      ell(g, '#14130d', 40, -18, 6, 5);
      ell(g, '#d9cf9a', 41, -19, 1.1, 1.3);
    }
    // The shell: a high dome, its scutes worn round, their middles gold (or scraped bare), a pale rim, then its garden on top.
    inked(g, SHELL, () => shellPath(g), 1.8);
    g.save();
    g.beginPath();
    shellPath(g);
    g.clip();
    for (const [x, y, w, h, rank] of SCUTES) {
      ell(g, 'rgba(20,20,10,.5)', x, y + 1, w + 2, h + 2);
      ell(g, '#666b40', x, y, w, h);
      ell(g, 'rgba(255,236,180,.12)', x - w * 0.2, y - h * 0.3, w * 0.6, h * 0.4);
      // The gold is only in its seams and a small boss in each middle, the shell's own colour kept.
      if (goldOn(rank, k)) {
        g.strokeStyle = '#a77c26';
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(x, y, w + 0.6, h + 0.6, 0, 0, TAU);
        g.stroke();
        g.strokeStyle = 'rgba(246,222,140,.8)';
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(x, y, w + 0.6, h + 0.6, 0, Math.PI * 1.08, Math.PI * 1.75);
        g.stroke();
        ell(g, 'rgba(50,36,8,.55)', x, y + 0.7, w * 0.3 + 0.8, h * 0.28 + 0.8);
        g.fillStyle = vgrad(g, y - h * 0.28, y + h * 0.28, [[0, '#f0d27a'], [0.5, '#c39a3c'], [1, '#7a5818']]);
        g.beginPath();
        g.ellipse(x, y, w * 0.3, h * 0.28, 0, 0, TAU);
        g.fill();
        ell(g, 'rgba(255,250,224,.8)', x - w * 0.1, y - h * 0.12, w * 0.09, h * 0.07);
      } else {
        // Scraped: a dull stain and a couple of bright scratches where the boss was; a fleck left in the seam.
        ell(g, 'rgba(150,126,60,.18)', x, y, w * 0.32, h * 0.3);
        for (let n = 0; n < 2; n++) seg(g, 'rgba(222,190,104,.4)', 0.8, [[x - w * 0.22 + n * w * 0.26, y - h * 0.2], [x - w * 0.1 + n * w * 0.26, y + h * 0.16]]);
        ell(g, 'rgba(200,160,70,.5)', x - w * 0.7, y - h * 0.68, 1.2, 0.8);
      }
    }
    g.fillStyle = 'rgba(10,12,6,.4)';
    g.fillRect(-50, -24, 100, 16);
    g.restore();
    // The rim: a band that follows the shell round, its plates fanning out, shaded under.
    g.beginPath();
    g.moveTo(-49, -13);
    g.quadraticCurveTo(0, -19, 49, -13);
    g.lineTo(46, -7);
    g.quadraticCurveTo(0, -11, -46, -7);
    g.closePath();
    g.fillStyle = vgrad(g, -18, -7, [[0, '#d6c696'], [0.6, '#c2b182'], [1, '#8e7f58']]);
    g.fill();
    g.strokeStyle = 'rgba(40,34,18,.6)';
    g.lineWidth = 1;
    g.stroke();
    for (let x = -40; x < 44; x += 9) {
      const yt = -13 - (1 - (x / 49) ** 2) * 3;
      seg(g, 'rgba(60,50,30,.55)', 1, [[x, yt + 0.6], [x * 1.04, yt + 5.6]]);
    }
    cushion(g, [[-38, -36], [-24, -54], [0, -63], [24, -55], [36, -38]], 7, CAVE_MOSS, 1.5, 0.12);
    J.fern(g, -10, -60, 16, r);
    for (const [x, sz] of [[14, 7], [20, 5], [-24, 5]]) {
      seg(g, '#c8bc94', 1, [[x, -57 + (x > 0 ? 0 : 6)], [x, -57 - sz * 0.7 + (x > 0 ? 0 : 6)]]);
      ell(g, '#e6dcb6', x, -57 - sz * 0.75 + (x > 0 ? 0 : 6), sz * 0.55, sz * 0.36);
    }
  });
const coinSprite = (f) =>
  sprite(`mscoin${f}`, [-9, -9, 18, 18], (g) => {
    const w = Math.max(0.9, 6 * Math.abs(Math.cos((f * Math.PI) / 8)));
    ell(g, '#5e420e', 0, 0.5, w + 1, 7);
    ell(g, '#d4a840', 0, 0, w, 6);
    if (w > 2.5) ell(g, 'rgba(120,86,20,.5)', 0, 0.4, w * 0.58, 3.6);
    ell(g, 'rgba(255,240,180,.8)', -w * 0.3, -2, w * 0.36, 1.8);
  });
function drawTortoise(g, vx, camp, now, l, right) {
  const [a, b, y] = TORTOISE;
  const [x, d, gold, st] = camp?.ms?.to ?? [(a + b) / 2, 1, GOLD.hits, 0];
  const tg = camp?.tg ?? 0;
  const T = (S.tort ??= { gold, tg });
  // A hit: gold chips spray off the shell. A coin picked up: a glint off it.
  if (gold < T.gold) {
    play('coinflick');
    for (let n = 0; n < 14; n++) S.bits.push({ x: x + (Math.random() - 0.5) * 40, y: y - 34 - Math.random() * 20, vx: (Math.random() - 0.5) * 260, vy: -80 - Math.random() * 200, t: now, life: 700, c: n % 3 ? '240,200,96' : '255,246,200', s: 1 + Math.random() * 2, g: 520 });
  }
  if (tg > T.tg && me) {
    play('coinglint');
    for (let n = 0; n < 10; n++) S.bits.push({ x: me.x + (Math.random() - 0.5) * 20, y: me.y - 10, vx: (Math.random() - 0.5) * 80, vy: -60 - Math.random() * 120, t: now, life: 600, c: '255,226,130', s: 1 + Math.random() * 1.6, g: 200 });
  }
  Object.assign(T, { gold, tg });
  // Coins on the play line, turning, a shadow under them.
  for (const [cx, cy] of camp?.ms?.co ?? []) {
    if (cx < l - 20 || cx > right + 20) continue;
    const air = cy < y;
    ell(g, 'rgba(4,8,6,.45)', cx, y, 6, 1.6);
    stamp(g, coinSprite(Math.floor(now / 70 + cx) % 8), cx, cy - 7 - (air ? 0 : Math.abs(Math.sin(now / 260 + cx)) * 2));
  }
  if (right < a - 120 || l > b + 120) return;
  const k = Math.ceil(gold * (SCUTES.length / GOLD.hits));
  const walking = st === 1;
  const pose = st === 2 ? 'in' : now % 4200 < 160 ? 'blink' : 'out';
  const fr = walking ? Math.floor(now / 330) % 4 : 0;
  onPlane(g, vx, DZ - 6, () => {
    puff(g, '4,8,6', x, y + 1, 52, 0.55, 7);
    g.save();
    g.translate(x, y + (walking ? -Math.abs(Math.sin(((now / 330) * Math.PI) / 2)) * 0.8 : 0));
    g.scale(d, 1);
    stamp(g, tortoiseSprite(pose, fr, k));
    // Now and then a glint runs over one of the gold scutes.
    const lit = SCUTES.filter(([, , , , rank]) => goldOn(rank, k));
    const u = (now % 1700) / 1700;
    if (lit.length && u < 0.22) {
      const [sx, sy, w, h] = lit[Math.floor(now / 1700) % lit.length];
      const s = Math.sin((u / 0.22) * Math.PI) * 4.5;
      const gx = sx - w * 0.1;
      const gy = sy - h * 0.12;
      fillPts(g, 'rgba(255,250,226,.9)', [[gx - s, gy], [gx - s * 0.18, gy - s * 0.18], [gx, gy - s], [gx + s * 0.18, gy - s * 0.18], [gx + s, gy], [gx + s * 0.18, gy + s * 0.18], [gx, gy + s], [gx - s * 0.18, gy + s * 0.18]]);
    }
    g.restore();
  });
}
// The rock that falls in the Garden (Nov 25, Adrian: it looked unnatural, grass on a rock that fell, a bad drop). A chunk broken off the
// hole's rim: it shudders there under a trickle of grit, tips off, falls at the game's own gravity turning as it goes, lands on its corner
// and slaps down flat, rocks once and settles; chunks break off and roll, the floor cracks, dust rolls out low. Bare stone, its beds
// tilted (it isn't lying the way it grew), one pale fresh face where it snapped off; no grass.
const SLAB_Y0 = -294;
const SLAB_TILT = -0.22;
const SLAB_PIV = 48;
const SLAB_REST = [[-74, 2, 0.4], [80, 4, -0.7]];
function drawSlab(g, camp, now) {
  const [st, t] = camp?.ms?.sl ?? [0, 0];
  if (st === 0) return;
  const x = (SLAB.x0 + SLAB.x1) / 2;
  const fallMs = (SLAB.fall * 1000) / 30;
  const rock = (foot, rot, piv = SLAB_PIV, a = 1) => {
    g.save();
    if (a < 1) g.globalAlpha = a;
    g.translate(x - piv, foot);
    g.rotate(rot);
    stamp(g, slabSprite(), piv, 0);
    g.restore();
  };
  if (st === 1) {
    // Grit off the rim, then the rock itself shudders in the opening.
    if (Math.random() < 0.6) for (let k = 0; k < 2; k++) S.bits.push({ x: SLAB.x0 + Math.random() * (SLAB.x1 - SLAB.x0), y: SLAB_Y0 - 10, vx: (Math.random() - 0.5) * 30, vy: 260 + Math.random() * 160, t: now, life: 1700, c: '188,176,146', s: 1 + Math.random() * 2.4 });
    const u = clamp01(t / SLAB.dust);
    rock(SLAB_Y0 + u * u * 6, 0.06 * u + Math.sin(now / 38) * 0.025 * u, SLAB_PIV);
    S.fallAt = 0;
    return;
  }
  if (st === 2) {
    S.fallAt ||= now;
    const u = clamp01((now - S.fallAt) / fallMs);
    // Faint copies behind it once it's moving fast.
    for (const [lag, a] of [[0.1, 0.12], [0.05, 0.22]]) if (u > 0.35) rock(mix(SLAB_Y0, SLAB.y, (u - lag) ** 2), mix(0.06, SLAB_TILT, u - lag), SLAB_PIV, a);
    rock(mix(SLAB_Y0, SLAB.y, u * u), mix(0.06, SLAB_TILT, u));
    return;
  }
  if (S.slabWas !== 3) {
    S.slabWas = 3;
    S.slabT = now;
    for (let k = 0; k < 30; k++) S.bits.push({ x: x + (Math.random() - 0.5) * 110, y: SLAB.y - 4 - Math.random() * 20, vx: (Math.random() - 0.5) * 380, vy: -Math.random() * 260, t: now, life: 900, c: k % 4 ? '120,118,96' : '196,184,150', s: 1.5 + Math.random() * 3.2, g: 720 });
  }
  const d = (now - S.slabT) / 1000;
  // The floor where it hit: cracks out from its foot and a pale scuff, coming in as the dust clears.
  const ck = clamp01(d / 0.25);
  if (ck > 0) {
    ell(g, `rgba(176,168,140,${(0.2 * ck).toFixed(3)})`, x, SLAB.y + 3, 86, 7);
    for (const [sx, pts] of SLAB_CRACKS) seg(g, `rgba(8,10,10,${(0.55 * ck).toFixed(3)})`, 1.3, pts.map(([px, py]) => [x + sx * px, SLAB.y + py]));
  }
  // Chunks knocked off: thrown out, a bounce, rolling to a stop.
  for (const [rx, ry, spin] of SLAB_REST) {
    const v = clamp01(d / 0.75);
    const e = 1 - (1 - v) ** 2.2;
    const hop = v < 0.6 ? Math.sin((v / 0.6) * Math.PI) * 38 : Math.sin(((v - 0.6) / 0.4) * Math.PI) * 7;
    g.save();
    g.translate(x + rx * mix(0.25, 1, e), SLAB.y + ry * e - hop - (1 - e) * 30);
    g.rotate(spin * e * 9);
    stamp(g, chipSprite(rx > 0 ? 1 : 0));
    g.restore();
  }
  stamp(g, rubbleSprite(), x, SLAB.y);
  // On its corner, then slapped down flat, one small rock back, still.
  if (d < 0.12) rock(SLAB.y, SLAB_TILT * (1 - (d / 0.12) ** 2));
  else {
    const rb = 0.035 * Math.sin((d - 0.12) * 26) * Math.exp(-(d - 0.12) * 8);
    rock(SLAB.y - Math.abs(rb) * 30, rb, 0);
  }
  // Dust: a cloud over it, and a low roll out along the floor both ways.
  const k = d / 1.6;
  if (k < 1) {
    for (let n = 0; n < 8; n++) puff(g, '190,182,156', x + (n - 3.5) * 22 * (1 + k), SLAB.y - 8 - k * 24 - (n % 3) * 6, 26 + k * 46, (1 - k) * 0.42);
    for (const s of [-1, 1]) for (let n = 0; n < 3; n++) puff(g, '176,170,146', x + s * (50 + smooth(k) * (90 + n * 40)), SLAB.y - 4 - n * 3, 18 + k * 30, (1 - k) * 0.3);
  }
}
// [mirror, points]: cracks out from the foot, both sides.
const SLAB_CRACKS = [[1, [[44, 2], [58, 5], [66, 3], [80, 7]]], [1, [[48, 6], [56, 10], [70, 12]]], [-1, [[46, 3], [60, 6], [72, 4], [84, 8]]], [-1, [[40, 8], [52, 12]]]];
const ROCK_P = { seam: [20, 23, 23], dark: [46, 50, 48], mid: [76, 78, 71], lit: [116, 112, 94], sun: [168, 154, 118] };
// A closed shape, its corners eased: straight sides kept, each corner bent over a quarter of its sides.
function roundPath(g, pts) {
  const n = pts.length;
  const at = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const [p, a, b] = [pts[i], pts[(i + n - 1) % n], pts[(i + 1) % n]];
    const s0 = at(p, a, 0.25);
    i ? g.lineTo(...s0) : g.moveTo(...s0);
    g.quadraticCurveTo(...p, ...at(p, b, 0.25));
  }
  g.closePath();
}
// The rock's outline, its foot at 0 and its top's front edge on WALL_H (76) where you stand.
const ROCK_OUT = [[-44, -86], [-30, -93], [-10, -95], [6, -100], [24, -97], [38, -90], [46, -80], [50, -64], [44, -52], [52, -36], [49, -18], [56, -4], [48, 8], [26, 12], [2, 13], [-22, 11], [-46, 8], [-56, -6], [-50, -24], [-55, -44], [-48, -60], [-51, -76]];
const ROCK_EDGE = [[-60, -78], [-50, -77], [-34, -74], [-16, -77], [2, -73], [20, -76], [36, -74], [47, -79], [60, -79]];
const slabSprite = () =>
  sprite('msslab2', [-84, -112, 168, 132], (g) => {
    g.save();
    roundPath(g, ROCK_OUT);
    g.clip();
    // Its beds on a slant: it fell; it isn't lying the way it grew.
    g.rotate(0.5);
    slabs(g, -150, 150, -170, 170, ROCK_P, 909, { cw: 46, bh: 34, moss: 0 });
    g.rotate(-0.5);
    // The face turned away on the left, the right a little less; the middle catches the light from the hole.
    fillPts(g, 'rgba(6,8,12,.42)', [[-60, 10], [-60, -80], [-30, -75], [-36, -52], [-30, -26], [-36, 12]]);
    fillPts(g, 'rgba(6,8,12,.2)', [[60, 10], [60, -80], [32, -76], [28, -50], [35, -22], [30, 12]]);
    // The fresh face where it snapped off the rim: paler, unweathered, a dark lip under it.
    fillPts(g, vgrad(g, -76, -42, [[0, 'rgba(206,192,156,.34)'], [1, 'rgba(206,192,156,.12)']]), [[4, -73], [24, -76], [35, -61], [27, -41], [11, -46], [1, -60]]);
    seg(g, 'rgba(6,8,10,.55)', 1.4, [[1, -60], [11, -46], [27, -41], [35, -61]]);
    seg(g, 'rgba(236,224,190,.3)', 1, [[4, -72], [1, -60], [11, -46.6]]);
    // A step across the lower front where a bed broke away: its lit sill and the shade under it.
    fillPts(g, 'rgba(220,206,170,.12)', [[-56, -27], [-34, -35], [-12, -33], [6, -27], [22, -36], [50, -41], [52, -36], [22, -31], [6, -22], [-12, -28], [-34, -30], [-56, -22]]);
    seg(g, 'rgba(6,8,10,.36)', 2, [[-56, -21], [-34, -29], [-12, -27], [6, -21], [22, -30], [52, -35]]);
    // Darker toward the foot, where the hole's light doesn't reach.
    g.fillStyle = vgrad(g, -76, 14, [[0, 'rgba(0,0,0,0)'], [0.45, 'rgba(4,8,8,.12)'], [1, 'rgba(4,8,8,.62)']]);
    g.fillRect(-60, -80, 120, 100);
    // Cracks down the front.
    for (const pts of [[[-10, -77], [-13, -64], [-8, -55], [-12, -40], [-8, -28]], [[-38, -40], [-30, -30], [-33, -16]], [[38, -20], [33, -8], [37, 4]]]) {
      seg(g, 'rgba(6,8,10,.55)', 1.3, pts);
      seg(g, 'rgba(255,232,196,.16)', 0.7, pts.map(([px, py]) => [px + 1.2, py + 0.4]));
    }
    // The top you stand on, the brightest thing on it: lit from the hole, its beds' ends across it, a few pits.
    const top = [[-60, -112], [60, -112], ...ROCK_EDGE.slice().reverse()];
    fillPts(g, vgrad(g, -100, -73, [[0, '#525147'], [1, '#77725f']]), top);
    // Two planes meeting in a low ridge: the back left turned from the light.
    fillPts(g, 'rgba(10,12,14,.22)', [[-60, -112], [6, -112], [6, -100], [-8, -88], [-40, -82], [-60, -80]]);
    seg(g, 'rgba(214,202,166,.35)', 1, [[6, -100], [-8, -88], [-40, -82]]);
    const r = seeded(77);
    for (let n = 0; n < 5; n++) ell(g, 'rgba(34,34,28,.4)', -30 + r() * 64, -92 + r() * 13, 1.2 + r() * 1.4, 0.6 + r() * 0.5);
    g.strokeStyle = 'rgba(4,6,8,.35)';
    g.lineWidth = 3;
    g.lineJoin = 'round';
    g.beginPath();
    ROCK_EDGE.forEach(([px, py], i) => (i ? g.lineTo(px, py + 2.4) : g.moveTo(px, py + 2.4)));
    g.stroke();
    g.strokeStyle = 'rgba(214,202,166,.6)';
    g.lineWidth = 1.4;
    g.beginPath();
    ROCK_EDGE.forEach(([px, py], i) => (i ? g.lineTo(px, py + 0.6) : g.moveTo(px, py + 0.6)));
    g.stroke();
    g.restore();
    // Its outline soft and dark.
    g.strokeStyle = 'rgba(8,10,10,.5)';
    g.lineWidth = 1.5;
    roundPath(g, ROCK_OUT);
    g.stroke();
  });
// What broke off it when it hit, round its foot: the same stone. Only once it's down.
const rubbleSprite = () =>
  sprite('msrubble', [-84, -16, 168, 32], (g) => {
    ell(g, 'rgba(4,8,8,.6)', 0, 9, 62, 8);
    const rr = seeded(45);
    for (const [cx, s] of [[-58, 8], [56, 9], [-42, 5], [36, 5], [66, 4], [-68, 4], [8, 4]]) chip(g, cx, 12 - s * 0.1, s, rr);
  });
// A broken bit of the rock: angular, its top lit, its lower left in shade, its foot on the ground.
function chip(g, x, y, s, r) {
  const pts = [[x - s, y], [x - s * 0.9, y - s * (0.5 + r() * 0.2)], [x - s * 0.3, y - s * (0.9 + r() * 0.2)], [x + s * 0.4, y - s * (0.8 + r() * 0.2)], [x + s, y - s * (0.3 + r() * 0.2)], [x + s * 0.9, y]];
  ell(g, 'rgba(4,8,8,.5)', x, y + 0.5, s * 1.15, s * 0.22);
  fillPts(g, '#5a5b50', pts);
  fillPts(g, '#9c9480', [pts[1], pts[2], pts[3], [x + s * 0.1, y - s * 0.45], [x - s * 0.5, y - s * 0.35]]);
  fillPts(g, 'rgba(6,8,10,.35)', [pts[0], pts[1], [x - s * 0.5, y - s * 0.35], [x - s * 0.1, y]]);
  g.strokeStyle = 'rgba(8,10,10,.5)';
  g.lineWidth = 1;
  g.beginPath();
  pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
  g.stroke();
}
// The two chunks it throws, their middle at 0 so they can roll.
const chipSprite = (n) => sprite(`msrchip${n}`, [-16, -16, 32, 32], (g) => chip(g, 0, 6, n ? 11 : 9, seeded(60 + n)));
function drawPebbles(g, camp, now) {
  PEBBLES.forEach(([x, y], i) => {
    const t = camp?.ms?.pb?.[i] ?? 0;
    if (!t) return;
    const c = ceilAt(x);
    if (t < PEB.dust) {
      if (Math.random() < 0.5) S.bits.push({ x: x + (Math.random() - 0.5) * 22, y: c + 4, vx: 0, vy: 90 + Math.random() * 130, t: now, life: 1100, c: '176,168,140', s: 1 + Math.random() * 1.4 });
    } else if (t <= PEB.dust + PEB.fall) {
      const u = (t - PEB.dust) / PEB.fall;
      g.save();
      g.translate(x, mix(c + 8, y - 8, u * u));
      g.rotate(u * 4);
      stamp(g, stoneSprite());
      g.restore();
    }
  });
}
const stoneSprite = () => sprite('msstone', [-14, -14, 28, 28], (g) => boulder(g, 0, 6, 10, seeded(12), [[70, 74, 60], [96, 98, 76], [130, 126, 96]]));
// The little one on a bobbing stone: slides off its end, a plop, and paddles back to the pillar.
function drawSwimmer(g, vx, camp, now, l, right) {
  if (right < 9900 || l > 10500) return;
  const b = BOBS[3];
  const y = bobY(b, camp?.ms?.tk ?? 0);
  const wy = yAt(WATERS[2][2], -4);
  if (!S.babySt && me && me.x > 9760) Object.assign(S, { babySt: 1, babyAt: now });
  const t = (now - S.babyAt) / 1000;
  const draw = (x, yy, rot, d) => {
    g.save();
    g.translate(x, yy);
    g.rotate(rot);
    g.scale(d, 1);
    stamp(g, babySprite(Math.floor(now / 160) % 2));
    g.restore();
  };
  if (!S.babySt) return draw((b[0] + b[1]) / 2 + 20, y, Math.sin(now / 300) * 0.05, -1);
  if (t < 1.6) return draw(mix(b[0] + 70, b[1] + 4, t / 1.6), y - Math.abs(Math.sin(t * 9)) * 3, 0, 1);
  if (t < 2.3) {
    const u = (t - 1.6) / 0.7;
    return draw(b[1] + 4 + u * 30, mix(y, wy, u * u), u * 3, 1);
  }
  if (S.babySt === 1) {
    S.babySt = 2;
    ring(b[1] + 36, wy, 1.4);
    play('splash');
  }
  const u = (t - 2.3) / 7;
  if (u >= 1) return;
  // Only its head and back show, bobbing, a wake behind.
  const x = mix(b[1] + 36, 10182, u);
  g.save();
  g.beginPath();
  g.rect(x - 40, wy - 60, 80, 60);
  g.clip();
  draw(x, wy + 13 + Math.sin(now / 150) * 1.6, 0, -1);
  g.restore();
  if (Math.random() < 0.06) ring(x + 8, wy, 0.6);
}
function drawDrips(g, camp, now, l, right) {
  const dry = (camp?.ms?.dn ?? 0) > 0;
  if (right < CAVE_X + 100 || dry) return;
  for (let k = Math.floor(Math.max(l, CAVE_X + 120) / 150); k <= Math.ceil(right / 150); k++) {
    const x = k * 150 + h2(k, 71) * 120;
    if (x > HOLE[0] - 20 && x < HOLE[1] + 20) continue;
    const w = WATERS.find(([a, b]) => x > a && x < b);
    const fy = groundUnder(x) ?? (w ? yAt(w[2], 0) : null);
    if (fy === null) continue;
    const period = 1900 + h2(k, 72) * 2600;
    const u = ((now + h2(k, 73) * 9000) % period) / 620;
    const c = ceilAt(x) + 14;
    if (u < 1) {
      g.fillStyle = 'rgba(220,232,206,.8)';
      g.fillRect(x, mix(c, fy, u * u), 1.4, 5);
    } else if (u < 1.8) {
      const v = (u - 1) / 0.8;
      g.strokeStyle = `rgba(220,232,206,${((1 - v) * 0.5).toFixed(3)})`;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(x, fy + 1, 2 + v * 12, 0.8 + v * 2.2, 0, 0, TAU);
      g.stroke();
    }
  }
}
// Grit off every floating stone, a few pebbles turning round it.
function drawGrit(g, camp, now, l, right) {
  const all = [...FLOORS.filter((f) => f[3] === 'float').map(([a, b, y]) => [a, b, y]), ...BOBS.map((b) => [b[0], b[1], bobY(b, camp?.ms?.tk ?? 0)])];
  for (const [a, b, y] of all) {
    if (b < l - 40 || a > right + 40) continue;
    const cx = (a + b) / 2;
    const h = 46 + (b - a) * 0.34;
    const on = me && me.g && Math.abs(me.y - y) < 3 && me.x > a - 10 && me.x < b + 10;
    for (let i = 0; i < (on ? 7 : 3); i++) {
      const u = (now / (on ? 900 : 1700) + h2(i, a)) % 1;
      g.fillStyle = `rgba(176,170,136,${(0.7 * (1 - u)).toFixed(3)})`;
      g.fillRect(cx + (h2(i, a + 3) - 0.5) * 44, y + h * 0.7 + u * u * 120, 1.6, 3);
    }
    for (let i = 0; i < 4; i++) {
      const t = now / (2600 + i * 400) + i * 1.6 + a;
      const back = Math.sin(t) < 0;
      const px = cx + Math.cos(t) * ((b - a) * 0.56 + i * 5);
      const py = y + 26 + i * 7 + Math.sin(t) * 5;
      ell(g, INK, px, py, (back ? 2 : 3) + (i % 2), (back ? 1.6 : 2.4) + (i % 2) * 0.6);
      ell(g, back ? '#4e5042' : '#8b866a', px + 0.3, py - 0.4, (back ? 1.3 : 2.2) + (i % 2) * 0.8, (back ? 1 : 1.6) + (i % 2) * 0.4);
    }
  }
}
function drawBits(g, now, dt) {
  S.bits = S.bits.filter((b) => now - b.t < b.life);
  for (const b of S.bits) {
    b.vy += (b.g ?? 120) * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    const a = 1 - (now - b.t) / b.life;
    g.fillStyle = `rgba(${b.c},${(a * 0.9).toFixed(3)})`;
    g.fillRect(b.x, b.y, b.s, b.s);
  }
}
// The big still pictures, baked ahead one every few frames once you're within reach, so none is baked the frame it comes in (Dec 5,
// Adrian: the area stuttered; the falls' cut alone took 40 ms the frame it first showed). [x0, x1, name, make].
let PROPS = null;
let propTick = 0;
const propDone = new Set();
function warmProps(l, right) {
  if (++propTick % 4 !== 2) return;
  PROPS ??= [
    ...TROOP.map((m, i) => [m.x - 200, m.x + 200, `perch${i}`, () => perchSprite(i, m)]),
    [MONKEY.stem[0] - 140, MONKEY.stem[0] + 120, 'stem', stemTree],
    [4720, 5520, 'cut', cutSprite],
    [4980, 5250, 'cutf', cutFront],
    ...SHAFTS.map(([x, w]) => [x - 400, x + 400, `ray${w}`, () => raySprite(w)]),
    [HOLE[0] - 180, HOLE[1] + 180, 'hole', holeRay],
  ];
  for (const [a, b, k, make] of PROPS) {
    if (propDone.has(k) || b < l - 1400 || a > right + 1400) continue;
    propDone.add(k);
    make();
    return;
  }
}
// ---------- A frame ----------
// me: {x, y, g, vx, ds}; shots: how many of your shots this road has seen; camp: the room's.
export function drawMoss(g, road, eye, camp, now, m, shots) {
  me = m;
  const dt = Math.min(0.05, Math.max(0, (now - (S.last || now)) / 1000));
  S.last = now;
  const l = eye.l;
  const right = eye.l + eye.w;
  warmProps(l, right);
  if (shots > S.shots) {
    S.shots = shots;
    if (me && now - S.shotAt > 200) {
      const c = caveAt(me.x);
      if (c < 0.5 && now - S.shotAt > 2200) {
        flush(me.x + (Math.random() - 0.5) * 300, me.y - 190, 9);
        play('flock');
        if (me.x > 1900 && me.x < 3800) play('monkey');
      }
      if (c > 0.5) {
        play('caveshot');
        if (me.x > 7200 && me.x < 8000 && now - S.bats > 5200) {
          S.bats = now;
          play('flock');
        }
      }
      S.shotAt = now;
      S.shotX = me.x;
    }
  }
  // The iron gate going up the first time: a cloud of swiftlets out over you, then the cold.
  const gates = camp?.pz?.g ?? [1, 1, 1, 1, 1];
  if (S.gate[2] >= 1 && gates[2] < 0.96 && S.swifts < 0) {
    S.swifts = now;
    play('flock');
    play('gateup');
    for (let i = 0; i < 46; i++) S.birds.push({ k: 'swift', x: 6920 + h2(i, 1) * 90, y: 110 + h2(i, 2) * 130, vx: -260 - h2(i, 3) * 360, vy: -30 - h2(i, 4) * 190 + (h2(i, 5) - 0.5) * 80, t: now + i * 34, life: 3200, i, s: 0.9 + h2(i, 6) * 0.8 });
  }
  S.gate = gates.slice();
  sounds(camp, now);
  const fox = stepFox(camp, now, dt);
  drawMossWorld(g, eye, camp, now, {
    behind(c, z, vx) {
      // The troop in the near trees, each on its own perch (Adrian, Nov 26).
      if (z === TROOP_Z) drawTroop(c, vx, now, l, right);
      if (z < 120) return;
      // Hornbills crossing far back. Nov 26, third pass (Adrian: they followed the camera and looked frozen when you ran back): each flies
      // its own loop over the shelf in world places on this plane, so they drift with the background like the trees; faded at the loop's ends.
      onPlane(c, vx, 120, () => {
        const A = 300;
        const SPAN = CAVE_X - 200 - A;
        const half = eye.w / sOf(120) / 2 + 40;
        for (let i = 0; i < 8; i++) {
          const dir = i % 2 ? -1 : 1;
          const u = ((((i * 0.37 * SPAN + dir * now * (0.03 + (i % 3) * 0.008)) % SPAN) + SPAN) % SPAN);
          const x = A + u;
          if (Math.abs(x - vx) > half) continue;
          const y = (groundUnder(x) ?? 270) - 170 - (i % 3) * 50 + Math.sin(now / 1500 + i) * 14;
          c.save();
          c.globalAlpha = 0.75 * clamp01(Math.min(u, SPAN - u) / 260);
          c.translate(x, y);
          c.scale(0.8 * dir, 0.8);
          stamp(c, birdSprite('horn', (now + i * 900) % 2600 < 1500 ? flap(now, i, 110) : 3));
          c.restore();
        }
      });
    },
    behindCave(c, vx) {
      // Swiftlets round the mouth and circling in the Garden's light.
      for (let i = 0; i < 12; i++) {
        const home = i < 5 ? [7060, 120, 120, 60] : [8360, 60, 120, 150];
        const a = now / (620 + i * 70) + i * 2.1;
        const x = home[0] + Math.cos(a) * home[2] * (0.4 + h2(i, 8) * 0.7);
        const y = home[1] + Math.sin(a * 1.31) * home[3] * 0.6;
        if (x < l - 30 || x > right + 30) continue;
        c.save();
        c.translate(x, y);
        c.scale(-Math.sin(a) > 0 ? 0.9 : -0.9, 0.9);
        stamp(c, birdSprite('swift', flap(now, i, 55)));
        c.restore();
      }
    },
    back(c, vx) {
      drawPool(c, vx, now, dt, l, right);
      if (right > 9500 && l < 10400) {
        leap(c, now, 9840, yAt(330, 10), 1);
        leap(c, now, 10190, yAt(330, 10), 2);
        // Pale fish turning under the surface.
        for (let i = 0; i < 9; i++) {
          const a = now / (2400 + i * 300) + i;
          const x = 9540 + i * 92 + Math.cos(a) * 38;
          const y = yAt(330, 40) + 6 + Math.sin(a) * 5 + (i % 3) * 3;
          c.globalAlpha = 0.34;
          c.save();
          c.translate(x, y);
          c.scale(Math.sin(a) > 0 ? -1 : 1, 0.6);
          stamp(c, fishSprite());
          c.restore();
          c.globalAlpha = 1;
        }
        for (const b of BOBS) {
          const by = bobY(b, camp?.ms?.tk ?? 0);
          const k = 1 - (by - b[2]) / 90;
          puff(c, '2,8,8', (b[0] + b[1]) / 2, yAt(330, 0), (b[1] - b[0]) * 0.75 * k, 0.5, 12);
        }
      }
      drawRings(c, now);
      drawBats(c, now, l, right);
    },
    onFloor(c, vx, p) {
      if (caveAt(p.x0) < 0.7) drawBlades(c, vx, p, now);
    },
    front(c, vx) {
      drawLampCores(c, vx, l, right, now);
      drawThief(c, vx, camp, now, l, right);
      drawRider(c, camp, now);
      drawFlies(c, now, l, right);
      drawTortoise(c, vx, camp, now, l, right);
      drawSlab(c, camp, now);
      drawPebbles(c, camp, now);
      drawSwimmer(c, vx, camp, now, l, right);
      drawGrit(c, camp, now, l, right);
      drawDrips(c, camp, now, l, right);
      if (fox && fox.x > l - 60 && fox.x < right + 60) drawFoxLive(c, camp, now, dt);
      drawFruit(c, now);
      drawBirds(c, now, dt, l, right);
      drawBits(c, now, dt);
    },
  });
  void road;
}
// The lamps' flames and tight halos, on their own planes (the iron gates' on the rock, the posts' at the floor's back), behind everyone.
const IRON_LAMPS = GATES.filter((q) => q.iron).length;
function drawLampCores(g, vx, l, right, now) {
  g.globalCompositeOperation = 'lighter';
  LAMPS.forEach(([x, y], n) => {
    if (x < l - 120 || x > right + 120) return;
    const k = 0.84 + 0.1 * Math.sin(now / 83 + x) * Math.sin(now / 31 + y) + 0.06 * Math.sin(now / 410 + x);
    onPlane(g, vx, n < IRON_LAMPS ? DZ - 2 : DZ - 5, () => {
      puff(g, '255,178,90', x, y, 48 * k, 0.34);
      puff(g, '255,226,160', x, y, 16 * k, 0.7);
      puff(g, '255,246,220', x, y, 6 * k, 0.95);
      for (let i = 0; i < 3; i++) {
        const u = ((now / 1700 + i / 3 + x * 0.01) % 1 + 1) % 1;
        g.fillStyle = `rgba(255,214,150,${(0.7 * (1 - u)).toFixed(3)})`;
        g.fillRect(x + Math.sin(u * 9 + i + x) * 6, y - 6 - u * 40, 1.6, 1.6);
      }
    });
  });
  // The two on the last hall's pillars (Nov 26), on the pillars' plane.
  for (const [x, y] of RIB_LAMPS) {
    if (x < l - 160 || x > right + 160) continue;
    const k = 0.84 + 0.1 * Math.sin(now / 83 + x) * Math.sin(now / 31 + y) + 0.06 * Math.sin(now / 410 + x);
    onPlane(g, vx, RIB_Z, () => {
      puff(g, '255,178,90', x, y - 2, 44 * k, 0.32);
      puff(g, '255,226,160', x, y - 2, 14 * k, 0.66);
      puff(g, '255,246,220', x, y - 2, 5 * k, 0.9);
    });
  }
  g.globalCompositeOperation = 'source-over';
}
function sounds(camp, now) {
  if (!me) return;
  // The falls at the cut (x 5110): William's garden fall bed, at his level, fading out 150-700 off (Adrian, Dec 9: reuse it here).
  setBeds({ fall: 0.4 * (1 - clamp01((Math.abs(me.x - 5110) - 150) / 550)) });
  const c = caveAt(me.x);
  // The song thins in the cave.
  const want = 1 - 0.5 * c;
  if (Math.abs(want - S.level) > 0.02) {
    S.level = mix(S.level, want, 0.06);
    setSongLevel(S.level);
  }
  if (now < S.next) return;
  const dry = (camp?.ms?.dn ?? 0) > 0;
  if (c < 0.5) {
    S.next = now + 1500 + Math.random() * 3200;
    play(Math.random() < 0.62 ? 'chirp' : Math.random() < 0.5 ? 'rustle' : 'squawk');
  } else {
    S.next = now + 700 + Math.random() * 1500;
    if (!dry) play('drip');
  }
}
export const riverAt = (x) => ramp(x, 9380, 9640) * (1 - ramp(x, 10240, 10480));

// ---------- Over everyone ----------
const raySprite = (w) =>
  sprite(`msray${w}`, [-320, 0, 400, 760], (g) => {
    g.filter = 'blur(6px)';
    for (const [k, a] of [[1, 0.13], [0.62, 0.17], [0.3, 0.2]]) {
      g.fillStyle = vgrad(g, 0, 760, [[0, 'rgba(255,240,190,0)'], [0.2, `rgba(255,240,190,${a})`], [0.8, `rgba(255,232,170,${a * 0.6})`], [1, 'rgba(255,232,170,0)']]);
      g.beginPath();
      g.moveTo(40 - (w * k) / 2, 0);
      g.lineTo(40 + (w * k) / 2, 0);
      g.lineTo(40 + (w * k) * 0.6 - 760 * SLOPE, 760);
      g.lineTo(40 - (w * k) * 0.6 - 760 * SLOPE, 760);
      g.fill();
    }
  });
const holeRay = () =>
  sprite('mshole', [8120, -560, 500, 1010], (g) => {
    g.filter = 'blur(14px)';
    for (const [k, a] of [[1, 0.1], [0.66, 0.12], [0.34, 0.14]]) {
      const cx = (HOLE[0] + HOLE[1]) / 2;
      g.fillStyle = vgrad(g, -560, 440, [[0, `rgba(255,244,206,${a})`], [0.7, `rgba(255,236,186,${a * 0.8})`], [1, 'rgba(255,236,186,0)']]);
      g.beginPath();
      g.moveTo(cx - 64 * k, -560);
      g.lineTo(cx + 64 * k, -560);
      g.lineTo(cx + 130 * k - 14, 440);
      g.lineTo(cx - 160 * k - 14, 440);
      g.fill();
    }
  });
const nearStones = () =>
  sprite('msnearst', [0, 0, 1400, 150], (g) => {
    const r = seeded(808);
    for (let k = 0; k < 11; k++) {
      const x = 60 + k * 128 + r() * 60;
      const w = 60 + r() * 90;
      const h = 36 + r() * 60;
      for (const o of [-1400, 0, 1400]) {
        g.fillStyle = '#060a09';
        g.beginPath();
        g.moveTo(x + o - w, 152);
        g.bezierCurveTo(x + o - w * 0.8, 150 - h * 0.9, x + o - w * 0.2, 150 - h * 1.1, x + o + w * 0.1, 150 - h);
        g.bezierCurveTo(x + o + w * 0.6, 150 - h * 0.9, x + o + w * 0.8, 150 - h * 0.3, x + o + w, 152);
        g.fill();
        curve(g, 'rgba(120,140,70,.16)', 3, x + o - w * 0.4, 150 - h * 0.92, x + o, 150 - h * 1.08, x + o + w * 0.5, 150 - h * 0.8);
      }
      for (let q = 0; q < 8; q++) {
        const fx = x - w * 0.6 + r() * w * 1.2;
        const len = 16 + r() * 26;
        curve(g, '#0a120c', 2, fx, 150 - h * 0.7, fx + (r() - 0.5) * 10, 150 - h * 0.7 - len * 0.6, fx + (r() - 0.5) * 26, 150 - h * 0.7 - len);
      }
    }
  });
const caveVig = () =>
  sprite('mscvig', [0, 0, 256, 144], (g) => {
    const f = g.createRadialGradient(128, 74, 46, 128, 72, 160);
    f.addColorStop(0, 'rgba(2,5,5,0)');
    f.addColorStop(0.55, 'rgba(2,5,5,.26)');
    f.addColorStop(1, 'rgba(2,5,5,.74)');
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 144);
  });
export function drawMossOver(g, v, camp, now) {
  const l = v.l;
  const right = v.l + v.w;
  const vx = (l + right) / 2;
  const c = caveAt(vx + 60);
  drawMossNear(g, v);
  drawLiftPost(g, l, right, me);
  drawLight(g, v);
  g.globalCompositeOperation = 'lighter';
  // The sun through the canopy, each shaft breathing; the Garden's.
  if (c < 0.98) SHAFTS.forEach(([x, w], i) => {
    const y = groundUnder(x) ?? 300;
    if (x < l - 400 || x > right + 400) return;
    g.globalAlpha = (0.42 + 0.26 * Math.sin(now / 3900 + i * 1.9)) * (1 - c);
    stamp(g, raySprite(w), x + 760 * SLOPE - 40 - 20 * SLOPE, y - 740);
  });
  if (right > 8100 && l < 8700) {
    g.globalAlpha = 0.72 + 0.16 * Math.sin(now / 4300);
    stamp(g, holeRay());
  }
  g.globalAlpha = 1;
  // Emman's lamps flickering, moss breathing.
  for (const [x, y] of LAMPS) {
    if (x < l - 120 || x > right + 120) continue;
    // A living flame: the halo breathes, the core flickers, a little light rains on what's under it.
    const k = 0.84 + 0.1 * Math.sin(now / 83 + x) * Math.sin(now / 31 + y) + 0.06 * Math.sin(now / 410 + x);
    // The wide glow and the pool stay up here; the flame and its tight halo are drawn behind the living (drawLampCores), so whoever stands
    // in front of a lamp covers it (Nov 26, Adrian: the tortoise was under the light).
    puff(g, '255,140,60', x, y + 8, 130 * k, 0.1);
    const fy = groundUnder(x, y);
    if (fy !== null) puff(g, '255,168,84', x, fy, 90 * k, 0.16, 9 * k);
  }
  for (const [x, y, s] of MOSS_LIGHTS) {
    if (x < l - 90 || x > right + 90) continue;
    const k = 0.5 + 0.5 * Math.sin(now / 1500 + x);
    puff(g, '176,190,86', x, y, 34 * s, 0.08 + 0.1 * k);
    for (let i = 0; i < 5; i++) {
      g.fillStyle = `rgba(206,214,120,${(0.3 + 0.4 * k * h2(i, x)).toFixed(3)})`;
      g.fillRect(x + (h2(i, x + 1) - 0.5) * 50 * s, y + (h2(i, x + 2) - 0.5) * 34 * s, 1.8, 1.8);
    }
  }
  // Motes in the sun, spores in the cave, each drifting its own way.
  worldMotes(g, l, v.t, v.w, v.h, now, 130, c > 0.5 ? 0.00002 : 0.00004, (k) => (c > 0.5 ? `rgba(196,206,120,${(0.4 * k).toFixed(3)})` : `rgba(255,240,190,${(0.48 * k).toFixed(3)})`));
  if (c < 0.6) for (let i = 0; i < 12; i++) {
    const x = l + ((i * 211.3 + Math.sin(now / 1700 + i) * 40) % v.w);
    const y = v.t + v.h * 0.5 + Math.sin(now / 1100 + i * 2) * 56 + (i % 4) * 30;
    const k = Math.max(0, Math.sin(now / 500 + i * 1.7)) * (1 - c / 0.6);
    puff(g, '255,220,120', x, y, 7, 0.4 * k);
    g.fillStyle = `rgba(255,240,170,${k.toFixed(3)})`;
    g.fillRect(x - 0.7, y - 0.7, 1.4, 1.4);
  }
  g.globalCompositeOperation = 'source-over';
  // Mist: in the ravines, over the waters, in the Garden, and rolling out of the iron gate once it's up.
  const mist = (x, y, r, a, ry = 20) => x + r > l && x - r < right && puff(g, caveAt(x) > 0.5 ? '176,196,176' : '214,230,212', x, y, r, a, ry);
  const roll = (k, n, x0, x1, y, a) => {
    for (let i = 0; i < n; i++) mist(x0 + (((i / n) * (x1 - x0) + now * 0.008 * (1 + (i % 3) * 0.4) + k) % (x1 - x0)), y + Math.sin(now / 1900 + i * 2 + k) * 6, 120, a, 18);
  };
  roll(0, 4, 4920, 5290, 322, 0.16);
  roll(50, 6, 9500, 10390, 318, 0.16);
  roll(90, 4, 8120, 8640, 402, 0.12);
  roll(20, 3, 3600, 4220, 430, 0.12);
  roll(70, 2, 5640, 5870, 430, 0.16);
  const open = 1 - (camp?.pz?.g?.[2] ?? 1);
  if (open > 0.02 || S.swifts > 0) for (let i = 0; i < 8; i++) {
    const u = (now / 5200 + i / 8) % 1;
    mist(6940 - u * 330, 258 + Math.sin(i * 3) * 8, 70 + u * 70, 0.26 * Math.sin(u * Math.PI) * Math.max(open, 0.35), 20);
  }
  // Leaves coming down through the shelf's air.
  if (c < 0.9) for (let i = 0; i < 10; i++) {
    const u = (((now / 9400 + i * 0.137) % 1) + 1) % 1;
    const x = l + ((i * 211.7) % v.w) + Math.sin(now / 900 + i) * 26 - u * 60;
    if (x > CAVE_X - 140) continue;
    const a = now / 400 + i;
    ell(g, rgb(blend([140, 100, 40], [196, 160, 66], (i % 3) / 2), 0.9), x, v.t + u * (v.h + 40) - 20, 3.2 * Math.abs(Math.cos(a)) + 0.6, 1.4, a * 0.3);
  }
  // The near canopy and leaves, then the cave's near stones; the corners down.
  const far = clamp01((v.w - 700) / 200);
  // s: drawn at that size (the canopy's tile shrinks with it, so it still repeats seamlessly).
  const strip = (pic, w, k, y, a, s = 1) => {
    if (a < 0.02) return;
    g.globalAlpha = a;
    const ws = w * s;
    const [bx, by, bw, bh] = pic.box;
    const ox = -((((l * (k - 1)) % ws) + ws) % ws);
    for (let x = l + ox; x < right; x += ws) g.drawImage(pic, x + bx * s, y + by * s, bw * s, bh * s);
    g.globalAlpha = 1;
  };
  const gr = (1 - ramp(vx, CAVE_X - 520, CAVE_X - 60)) * far;
  // Nov 26, third pass (Adrian: too big and too much over the screen's top; kept, smaller): 0.6 of its size.
  strip(J.canopyStrip(1), J.STRIP_W, 1.14, v.t - 10, gr, 0.6);
  strip(J.frontStrip(0), J.STRIP_W, 1.32, v.t + v.h - 70, 0.9 * gr);
  strip(nearStones(), 1400, 1.3, v.t + v.h - 74, ramp(vx, CAVE_X + 60, CAVE_X + 460) * far);
  if (c < 1) {
    g.globalAlpha = 1 - c;
    g.drawImage(J.vigSprite(), v.l, v.t, v.w, v.h);
  }
  if (c > 0) {
    g.globalAlpha = c;
    g.drawImage(caveVig(), v.l, v.t, v.w, v.h);
  }
  g.globalAlpha = 1;
}
