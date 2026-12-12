// Poster stances for the Area end (Dec 9, Adrian: "like a poster, just them standing, with their specialty"; he asked for the Sniper and
// Ken first). Each hero in a signature pose with one beat of their kit frozen, drawn once when the screen opens. Poses and props mine, unseen.
// Feet at (0, 0), facing right, hero units; `top` is the highest point drawn, so the frame can make room.
import { ANGLER, BOURBON, POACHER, SHADE, SNIPER, SNIPER_GUN, TRAPPER } from './sim.js';
import { INK, drawHero } from './heroes.js';
import { O, slingSag, stand } from './sniper.js';
import { drawHook, paintBear, stoneBit } from './fx.js';

const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const GRIP_IN_GUN = [7.4, 0.4]; // sniper.js: where the hand sits on any gun
// A point along a held gun, given the near hand and the gun's angle (sniper.js gunAt, run forward).
const onGun = (hand, a, [x, y]) => {
  const o = rot(GRIP_IN_GUN, a);
  const p = rot([x, y], a);
  return [hand[0] - o[0] + p[0], hand[1] - o[1] + p[1]];
};
// The pose's hands, feet and lean on the shared body (sniper.js stand()).
const pose = (set) => Object.assign(stand(), set);
// Paint in the hero's own units (feet at 0,0), over or under drawHero.
const into = (g, o, paint) => {
  g.save();
  g.translate(o.x, o.y);
  g.scale(o.scale, o.scale);
  paint();
  g.restore();
};


// Bourbon: The Last Stone (Dec 10, Adrian's pick of three; B The Little Ones and C The Pound dropped). Mine: the pose and the
// stones. His body is drawn BUFF times the shared one, so reach points are in its own units.
// The Last Stone: both palms turned up out in front of him, lifting, stones of his ultimate lifting round him (fx.js stoneBit, bigger and fewer than the
// fight's aura: its specks, dust ovals and green runes read as noise at this size), the ones behind him drawn first.
const BOURBON_POSTER = {
  top: -76,
  draw(g, o) {
    const P = pose({
      feet: [{ x: 8, y: 0, ang: 0, st: true }, { x: -7, y: 0, ang: 0.05, st: true }],
      hy: -15.4,
      lean: -0.06,
      face: 'cold',
      hands: ['open', 'open'],
      nearHand: 'open',
    });
    // [x, y, r, look, in front]
    const stones = [[-26, -12, 4.6, 0, 0], [-31, -40, 3.4, 1, 0], [-20, -62, 2.6, 2, 0], [27, -18, 5, 3, 1], [33, -46, 3.6, 4, 1], [22, -66, 2.4, 5, 1], [-12, -4, 3, 6, 1], [16, -3, 3.4, 7, 1]];
    const lift = (front) => into(g, o, () => stones.forEach(([x, y, r, i, f]) => f === front && stoneBit(g, x, y, r, i)));
    lift(0);
    drawHero(g, { ...o, pose: P, noGun: true, reach: [[13, -22], [17, -21]] });
    lift(1);
  },
};
// Harry (Dec 10, Adrian: "let's do Harry", his poster; then no shark, the lamp lit behind him, a pose; then A's stance, "but i dont want
// him holding a gun, try something different"). Square on, the near arm out to you, the far fist on his hip, the rod on his back with its
// lantern hanging lit (rods.js draws it whenever the pose has no `rod`). Three things in the hand; all mine, unseen. Reach points in his own
// units, props in world units (HX). Dev: posters.html?h=10 shows all three; elsewhere `?harry=b` or `c` (A by default).
const HX = 1.1;
const harryAt = (o) => ({ ...o, x: o.x + 3 * o.scale, noGun: true });
const harryStance = (face, nearHand) =>
  pose({ feet: [{ x: 8, y: 0, ang: 0, st: true }, { x: -7, y: 0, ang: 0.05, st: true }], hy: -15.6, lean: -0.02, face, hands: [nearHand, 'fist'], nearHand });
// A pale cave fish, head up at x, y, its tail's stem 21 below: blind white eye, a blue-grey back, the tail fin. In world units.
function caveFish(g, x, y, tail = true) {
  g.save();
  g.translate(x, y);
  g.rotate(0.12);
  const ink = (fill, path, w = 1.1) => {
    g.beginPath();
    path();
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = w;
    g.lineJoin = 'round';
    g.stroke();
  };
  // Tail (left off when a fist holds it: the poster draws its own fanned out of the fist), then the body over it.
  if (tail) ink('#b9c2bd', () => {
    g.moveTo(-0.6, 21);
    g.lineTo(-4.6, 27.5);
    g.quadraticCurveTo(-0.2, 25.6, 0.4, 24.4);
    g.quadraticCurveTo(1.4, 25.8, 4.8, 27);
    g.lineTo(1.2, 21);
    g.closePath();
  });
  ink('#dfe3d8', () => {
    g.moveTo(0, -1);
    g.bezierCurveTo(4.6, 2, 5, 13, 1.4, 21.6);
    g.lineTo(-1, 21.6);
    g.bezierCurveTo(-4.6, 13, -4.2, 2, 0, -1);
    g.closePath();
  }, 1.3);
  // Its back down one side, a fin, the gill line, the eye.
  g.fillStyle = 'rgba(96,118,124,.55)';
  g.beginPath();
  g.moveTo(-0.4, 0);
  g.bezierCurveTo(-3.8, 3, -4, 13, -1, 21);
  g.bezierCurveTo(-2.2, 13, -2, 4, -0.4, 0);
  g.fill();
  ink('#c6cec8', () => {
    g.moveTo(3.6, 9);
    g.lineTo(6.6, 12.6);
    g.lineTo(3.8, 13);
    g.closePath();
  }, 0.8);
  g.strokeStyle = 'rgba(40,40,40,.6)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(-2.6, 5.4);
  g.quadraticCurveTo(0.4, 7, 3, 5);
  g.stroke();
  ink('#f4f6ee', () => g.arc(0.8, 2.6, 1.1, 0, Math.PI * 2), 0.6);
  g.restore();
}
const HARRY_TRIES = {
  // A, The Catch: a big pale cave fish held out by the tail, hanging head down, for you to see.
  a: {
    top: -72,
    draw(g, o) {
      o = harryAt(o);
      const near = [16.5, -26];
      drawHero(g, { ...o, pose: harryStance('cold', 'fist'), reach: [[-7, -17], near] });
      into(g, o, () => {
        const [hx, hy] = [near[0] * HX, near[1] * HX];
        // Held by the tail (Adrian): turned head down, the tail's narrow stem in his fist, the fin fanned up out of the top of it.
        g.save();
        g.translate(hx, hy);
        g.rotate(Math.PI - 0.08);
        g.scale(0.95, 0.95);
        g.translate(-0.1, -22.4);
        caveFish(g, 0, 0, false);
        g.restore();
        // Water still running off its nose.
        g.fillStyle = 'rgba(200,226,236,.8)';
        for (const [dx, dy, r] of [[2.6, 26, 0.9], [3.1, 29.8, 0.65]]) {
          g.beginPath();
          g.ellipse(hx + dx, hy + dy, r * 0.8, r, 0, 0, Math.PI * 2);
          g.fill();
        }
        // His fist closed round the stem, over the fish: the fingers' creases across its front, the thumb over the top.
        const R = 4.15 * HX;
        g.fillStyle = '#1d1b1a';
        g.strokeStyle = INK;
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(hx, hy, R, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        // The tail fin fanned up out of the top of his fist, then the thumb over its root.
        g.fillStyle = '#b9c2bd';
        g.strokeStyle = INK;
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(hx - 1.4, hy - R * 0.7);
        g.quadraticCurveTo(hx - 3.4, hy - R - 3, hx - 6.2, hy - R - 6.4);
        g.quadraticCurveTo(hx - 1.6, hy - R - 3.6, hx + 0.2, hy - R - 2.4);
        g.quadraticCurveTo(hx + 2.2, hy - R - 3.8, hx + 6, hy - R - 6.8);
        g.quadraticCurveTo(hx + 3.6, hy - R - 2.6, hx + 1.8, hy - R * 0.7);
        g.closePath();
        g.fill();
        g.stroke();
        g.strokeStyle = 'rgba(70,84,88,.5)';
        g.lineWidth = 0.5;
        g.beginPath();
        for (const [ex, ey] of [[-4.6, -5.4], [-2.2, -3.4], [2.6, -3.6], [4.6, -5.6]]) {
          g.moveTo(hx + 0.2, hy - R * 0.8);
          g.lineTo(hx + ex, hy - R + ey);
        }
        g.stroke();
        g.fillStyle = '#1d1b1a';
        g.strokeStyle = INK;
        g.lineWidth = 1.3;
        g.beginPath();
        g.ellipse(hx - 0.4, hy - R * 0.72, R * 0.6, R * 0.32, -0.2, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.2)';
        g.lineWidth = 0.55;
        g.beginPath();
        for (const k of [-0.15, 0.32]) {
          g.moveTo(hx + R * 0.15, hy + R * k);
          g.quadraticCurveTo(hx + R * 0.75, hy + R * (k + 0.06), hx + R * 0.92, hy + R * (k + 0.2));
        }
        g.stroke();
        g.fillStyle = 'rgba(255,255,255,.12)';
        g.beginPath();
        g.ellipse(hx - R * 0.2, hy - R * 0.85, R * 0.32, R * 0.14, -0.25, 0, Math.PI * 2);
        g.fill();
      });
    },
  },
  // B, The Bait: his barbed hook dangling on a short length of line from his fist, turning.
  b: {
    top: -72,
    draw(g, o) {
      o = harryAt(o);
      const near = [16.5, -26];
      drawHero(g, { ...o, pose: harryStance('menace', 'fist'), reach: [[-7, -17], near] });
      into(g, o, () => {
        const [x, y] = [near[0] * HX + 0.5, near[1] * HX + 2];
        const hook = [x + 1, y + 16];
        for (const [color, width] of [[INK, 2.4], ['#dfe6ee', 0.9]]) {
          g.strokeStyle = color;
          g.lineWidth = width;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(hook[0], hook[1]);
          g.stroke();
        }
        g.translate(hook[0] - 1.6, hook[1] + 0.6);
        g.scale(0.6, 0.6);
        drawHook(g, { f: 1 }, 0, 0, null);
      });
    },
  },
  // C, You're Next: the near arm straight out, one finger pointed at you.
  c: {
    top: -72,
    draw(g, o) {
      o = harryAt(o);
      const near = [17, -28];
      drawHero(g, { ...o, pose: harryStance('menace', 'fist'), reach: [[-7, -17], near] });
      into(g, o, () => {
        // The finger out of the front of the fist, level, a knuckle crease on it (the mitten hands have none of their own).
        const [x, y] = [near[0] * HX, near[1] * HX];
        g.fillStyle = '#1d1b1a';
        g.strokeStyle = INK;
        g.lineWidth = 1.2;
        g.beginPath();
        g.ellipse(x + 6.6, y - 0.6, 4, 1.5, 0.04, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.18)';
        g.lineWidth = 0.5;
        g.beginPath();
        g.moveTo(x + 4.4, y - 1.6);
        g.lineTo(x + 9, y - 1.4);
        g.stroke();
      });
    },
  },
};
const harryPick = () => HARRY_TRIES[(globalThis.location && new URLSearchParams(location.search).get('harry')) || 'a'] ?? HARRY_TRIES.a;


// Shade (Dec 10, Adrian: "lets do shade next!"). Two sets of three tries; he took C of the second ("lets do C, but make that sword a lil
// longer"). Mine, unseen: the pose and the crescent. Her body is drawn BUFF (1.08) times the shared one: reach points in its units.
// C, The Cut: the blade swept up out ahead of her, the near arm over her hood, a pale crescent left in the air behind the edge (the
// stroke that brings the veils down); the far fist back at her hip, her weight driving forward.
const SHADE_POSTER = {
  top: -74,
  draw(g, o) {
    o = { ...o, x: o.x - 6 * o.scale };
    // The crescent: an outer and an inner arc round her near shoulder, meeting at both ends, faint at the tail and bright at the blade.
    into(g, o, () => {
      const c = [6, -27];
      const a0 = 0.92;
      const a1 = -0.95;
      const R = 32;
      const trail = g.createLinearGradient(c[0] + R * Math.cos(a0), c[1] + R * Math.sin(a0), c[0] + R * Math.cos(a1), c[1] + R * Math.sin(a1));
      trail.addColorStop(0, 'rgba(215,244,255,0)');
      trail.addColorStop(0.7, 'rgba(215,244,255,.35)');
      trail.addColorStop(1, 'rgba(235,250,255,.8)');
      g.fillStyle = trail;
      g.beginPath();
      g.arc(c[0], c[1], R, a0, a1, true);
      g.arc(c[0] - 5, c[1] + 0.5, R - 5.5, a1 + 0.08, a0 - 0.08, false);
      g.closePath();
      g.fill();
    });
    const P = pose({
      feet: [{ x: 10, y: 0, ang: 0, st: true }, { x: -9, y: 0, ang: 0.16, st: true }],
      hy: -14.2,
      lean: 0.14,
      face: 'angry',
      hands: ['fist', 'fist'],
      nearHand: 'fist',
      blade: -2.55,
      over: true,
    });
    drawHero(g, { ...o, pose: P, noGun: true, reach: [[-7, -16], [19, -27]] });
  },
};


const POSTER = {
  // Kneeling shot (Adrian's pick, Dec 9, of four): one knee down, the rifle level at the shoulder, the scope at his eye, the far hand
  // under the forend. Mine: the numbers.
  [SNIPER]: {
    top: -60,
    draw(g, o) {
      const aim = -0.04;
      const near = [9, -22];
      const P = pose({
        hy: -O.hipH * 0.6,
        lean: 0.06,
        // The back knee down, its boot lying behind on its toe, above the floor.
        feet: [{ x: 9, y: 0, ang: 0, st: true }, { x: -11, y: -4, ang: 0.45, st: false }],
        face: 'focus',
        hands: ['grip', 'grip'],
      });
      slingSag(1);
      drawHero(g, { ...o, gun: SNIPER_GUN, pose: P, aim, reach: [onGun(near, aim, [13.5, 2.5]), near] });
      slingSag();
    },
  },
  // Big Throw, his way: a western stance, the near fist up by his cheek swinging a rope loop round over his hat, the far fist on his
  // hip; his face clear. Dec 10, Adrian: the flat net web looked bad ("I don't want it"); a braided lasso now, mine, unseen.
  [TRAPPER]: {
    top: -82,
    draw(g, o) {
      const fist = [17.1, -33.7];
      const P = pose({
        feet: [{ x: 8, y: 0, ang: 0, st: true }, { x: -8, y: 0, ang: 0.08, st: true }],
        hy: -15.2,
        lean: -0.02,
        face: 'focus',
        hands: ['fist', 'fist'],
      });
      const c = [9, -71];
      const r = 18;
      const spin = 0.5;
      const tip = 0.16;
      const flat = 0.46;
      const rimAt = (q) => {
        const p = rot([Math.cos(q) * r, Math.sin(q) * r * flat], tip);
        return [c[0] + p[0], c[1] + p[1]];
      };
      // A braided rope: ink edge, tan body, a lit line, then slanted dark twists laid along it every 1.6 units.
      const rope = (pts, w = 1) => {
        const line = (color, width) => {
          g.strokeStyle = color;
          g.lineWidth = width * w;
          g.beginPath();
          pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.stroke();
        };
        g.lineCap = g.lineJoin = 'round';
        line(INK, 4.2);
        line('#b98a4e', 2.4);
        line('#e2c189', 0.8);
        g.strokeStyle = '#6e4a26';
        g.lineWidth = 0.55 * w;
        g.beginPath();
        let left = 0;
        for (let i = 1; i < pts.length; i++) {
          const [x0, y0] = pts[i - 1];
          const dx = pts[i][0] - x0;
          const dy = pts[i][1] - y0;
          const len = Math.hypot(dx, dy) || 1;
          const [tx, ty] = [dx / len, dy / len];
          for (let d = left; d < len; d += 1.6 * w) {
            const [x, y] = [x0 + tx * d, y0 + ty * d];
            const h = 1.1 * w;
            g.moveTo(x - ty * h - tx * 0.7 * w, y + tx * h - ty * 0.7 * w);
            g.lineTo(x + ty * h + tx * 0.7 * w, y - tx * h + ty * 0.7 * w);
            left = d + 1.6 * w - len;
          }
        }
        g.stroke();
      };
      const loop = (a0, a1) => {
        const pts = [];
        for (let i = 0; i <= 40; i++) pts.push(rimAt(a0 + ((a1 - a0) * i) / 40));
        return pts;
      };
      drawHero(g, { ...o, pose: P, noGun: true, skin: true, reach: [[-6, -18], fist] });
      into(g, o, () => {
        rope(loop(0, Math.PI * 2));
        // The honda knot where the spoke meets the loop, and the spoke down to his fist.
        const knot = rimAt(0.25);
        const spoke = [];
        for (let i = 0; i <= 20; i++) {
          const s = i / 20;
          const mx = fist[0] + 7;
          const my = (fist[1] + knot[1]) / 2;
          spoke.push([(1 - s) ** 2 * knot[0] + 2 * (1 - s) * s * mx + s * s * fist[0], (1 - s) ** 2 * knot[1] + 2 * (1 - s) * s * my + s * s * (fist[1] - 2)]);
        }
        rope(spoke, 0.9);
        g.fillStyle = INK;
        g.beginPath();
        g.ellipse(knot[0], knot[1], 3.2, 2.4, tip + 0.6, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#b98a4e';
        g.beginPath();
        g.ellipse(knot[0], knot[1], 1.9, 1.2, tip + 0.6, 0, Math.PI * 2);
        g.fill();
      });
    },
  },
  // Big Game (Adrian's pick, Dec 9, of six): his bear reared up behind him roaring (fx.js paintBear, its fight pose r3, 0.8 the size, buffed),
  // Emman in front, the hatchet hanging loose in his near fist, the far fist on his hip, a hard stare. Mine: the numbers. Faces right
  // here; the end screen mirrors the boss's side (tape.css .end-them canvas), so both look at you.
  [POACHER]: {
    top: -98,
    draw(g, o) {
      // The pair sits right of the frame's middle so the bear's back stays in it.
      o = { ...o, x: o.x + 11 * o.scale };
      into(g, o, () => {
        g.translate(-6, 0);
        g.scale(0.8, 0.8);
        paintBear(g, { rear: 1, still: 1, mouth: 1, buff: 1, bare: 1 });
      });
      const P = pose({
        feet: [{ x: 7, y: 0, ang: 0, st: true }, { x: -7, y: 0, ang: 0.06, st: true }],
        hy: -15.6,
        lean: 0.02,
        face: 'menace',
        hands: ['fist', 'fist'],
        nearHand: 'fist',
        holdAxe: 0.15,
        axeOut: true,
      });
      // skin: no spare trap at the belt (a scribble at this size).
      drawHero(g, { ...o, pose: P, noGun: true, skin: true, reach: [[-7, -17], [10, -14]] });
    },
  },
  [BOURBON]: BOURBON_POSTER,
  get [ANGLER]() {
    return harryPick();
  },
  [SHADE]: SHADE_POSTER,
};

export const HARRY_POSTERS = HARRY_TRIES;

// entry: a poster other than the hero's own (posters.html, to show Bourbon's three tries).
export const posterTop = (hero, entry = POSTER[hero]) => entry?.top;

// You on the player card and the Lobby's plinth (Dec 12, Adrian's pick "Grounded" of three, idle: blink + glance, rifle fidget): the
// rifle's butt down by his front boot, leaning out, his near hand loose on the barrel like a staff, his weight on the back leg, the pistol
// holstered. Every 7 s he glances back and forth, then rocks the rifle and his hand slides down it and back; he blinks on the body's own
// clock. Numbers mine, unseen. `groundedState(ms)` is what changes, rounded so a caller redraws only when it moves.
export const GROUNDED = { top: -57, left: -15, right: 31 };
const bump = (s, a, b, e) => {
  const k = Math.max(0, Math.min(1, (s - a) / e, (b - s) / e));
  return k * k * (3 - 2 * k);
};
export function groundedState(ms) {
  const s = (ms % 7000) / 1000;
  const look = bump(s, 1.4, 2.0, 0.15) - bump(s, 2.1, 2.9, 0.15) * 0.5;
  return { look: Math.round(look * 4) / 4, fid: Math.round(bump(s, 4.3, 5.7, 0.4) * 12) / 12, blink: ms % 3100 > 2970 };
}
export function drawGrounded(g, o, { look = 0, fid = 0, blink = false } = {}) {
  // The rifle: its butt on the floor at bx, leaning out by `lean` from upright; the hand `at` along it from the butt.
  const bx = 20.5;
  const lean = 0.15 - fid * 0.06;
  const a = -Math.PI / 2 + lean;
  const dir = [Math.cos(a), Math.sin(a)];
  const butt = [bx, -0.6];
  // A size down from the fight's (Adrian: "too big"), the scope toward him.
  const size = 0.8;
  const origin = [butt[0] + 7 * size * dir[0], butt[1] + 7 * size * dir[1]];
  const at = 20 - fid * 3.5;
  const near = [origin[0] + at * dir[0], origin[1] + at * dir[1]];
  const P = pose({
    hx: 3.4,
    hy: -O.hipH + 0.9,
    lean: 0.09,
    // Weight on the back leg, the front boot turned out by the rifle.
    feet: [{ x: 9, y: 0, ang: -0.06, st: true }, { x: -4, y: 0, ang: 0.04, st: true }],
    face: 'calm',
    tilt: -look * 0.06,
    look: -look,
    hands: ['fist', 'grip'],
    gunAt: [origin[0], origin[1], a, size],
  });
  slingSag(1);
  drawHero(g, { f: 1, vx: 0, ground: true, preview: true, ...o, t: blink ? 3000 : 0, gun: SNIPER_GUN, pose: P, reach: [[-6, -14.5], near] });
  slingSag();
}
// o as drawHero takes it (hero, color, x, y, scale, t); false when the hero has no poster yet.
export function drawPoster(g, o, entry = POSTER[o.hero]) {
  const p = entry;
  if (!p) return false;
  p.draw(g, { f: 1, vx: 0, ground: true, preview: true, t: 0, ...o });
  return true;
}
