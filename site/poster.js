// Poster stances for the Area end (Dec 9, Adrian: "like a poster, just them standing, with their specialty"; he asked for the Sniper and
// Ken first). Each hero in a signature pose with one beat of their kit frozen, drawn once when the screen opens. Poses and props mine, unseen.
// Feet at (0, 0), facing right, hero units; `top` is the highest point drawn, so the frame can make room.
import { ANGLER, BOURBON, DRUM, MAFIA, POACHER, SHADE, SNIPER, SNIPER_GUN, TRAPPER } from './sim.js';
import { bossPoster } from './boss.js';
import { INK, drawHero } from './heroes.js';
import { O, STATES, slingSag, stand } from './sniper.js';
import { addRodsStates, lureLantern, posterRod } from './rods.js';
import { capeWind } from './wardrobe.js';
import { stoneBit } from './fx.js';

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
const PI = Math.PI;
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
// Harry: his body is drawn BUFF (HX) times the shared one, so reach points are in its own units, props in world units.
const HX = 1.1;
const harryAt = (o) => ({ ...o, x: o.x + 3 * o.scale, noGun: true });
// Harry, again (Dec 16, Adrian: "i dont like rods and emmans, so were buffing them"). He turned down three tries that day (The Heave, Gill
// Net, The Boot: "redo harry, give me something better"; they're in git before this) and on Dec 10 the lantern in hand, the hook, the
// shark, the pistol and the fish held up. His own poses come from rods.js STATES.
const harryPose = (state, i, set) => {
  addRodsStates();
  return { ...STATES[state][1](i), face: 'menace', ...set };
};
// An iron mooring bollard standing on the floor, its cap's top at y: a dark post, a wider mushroom cap, a lit edge, a rust streak.
const bollard = (g, x, y) => {
  const ink = (fill, path) => {
    g.beginPath();
    path();
    g.fillStyle = fill;
    g.fill();
    g.lineWidth = 1.4;
    g.strokeStyle = INK;
    g.stroke();
  };
  g.lineJoin = 'round';
  ink('#2c3034', () => g.roundRect(x - 7.5, -2.4, 15, 2.6, 0.8));
  ink('#3a3f44', () => {
    g.moveTo(x - 4.6, -2.2);
    g.lineTo(x - 4, y + 3);
    g.lineTo(x + 4, y + 3);
    g.lineTo(x + 4.6, -2.2);
    g.closePath();
  });
  ink('#454b51', () => g.ellipse(x, y + 1.8, 7, 2.6, 0, 0, PI * 2));
  g.fillStyle = 'rgba(220,228,236,.35)';
  g.beginPath();
  g.ellipse(x - 1, y + 1.1, 5, 1.1, 0, PI, PI * 2);
  g.fill();
  g.fillStyle = 'rgba(150,80,40,.45)';
  g.fillRect(x + 1.5, y + 4.5, 1, y * -0.55);
  g.fillStyle = 'rgba(255,255,255,.12)';
  g.fillRect(x - 3.2, y + 4, 1.1, -y - 6.5);
};
const HARRY_POSTER = {
  top: -72,
  wide: [78, 12],
  draw(g, o) {
    o = harryAt(o);
    const P = harryPose('rorest', 0, {
      feet: [{ x: 10, y: -9, ang: -0.05, st: true }, { x: -8, y: 0, ang: 0.06, st: true }],
      lean: 0.06,
      tilt: 0.06,
      over: false,
      rodOut: true,
      hands: ['fist', 'fist'],
    });
    delete P.rod;
    const fist = [18, -22];
    into(g, o, () => bollard(g, 10 * HX, -9 * HX));
    drawHero(g, { ...o, pose: P, reach: [[-4, -17], fist] });
    let tip;
    into(g, { ...o, scale: o.scale * HX }, () => (tip = posterRod(g, fist, -1.9, 1.6, 1.55)));
    into(g, o, () => lureLantern(g, tip[0] * HX, tip[1] * HX));
  },
};

// Emman, again (Dec 16, Adrian: "i dont like rods and emmans, so were buffing them"; the Boss's card set the bar). He took A The
// Woodsman of three tries ("go A on emman"; B The Swing and C Beast at Heel are in git before this), none of them the ones he turned
// down on Dec 9 (the trap held up, the hatchet thrown or flipped, the horn, the crouch over a trap). emman.js `P.axeIn` puts the felling
// axe in his hands. Dec 16, Adrian: "rotate his axe, it should be facing down": its head hangs low and forward, the haft up across him,
// the far fist by the knob at his chest and the near one down the haft. Numbers mine.
const EMMAN_POSTER = {
  top: -60,
  wide: [64, 8],
  draw(g, o) {
    const a = 2.45;
    const top = [7, -24];
    const P = pose({
      feet: [{ x: 9, y: 0, ang: 0, st: true }, { x: -9, y: 0, ang: 0.06, st: true }],
      hy: -15.4,
      lean: -0.03,
      tilt: 0.05,
      face: 'menace',
      hands: ['fist', 'fist'],
      nearHand: 'fist',
      axeIn: [top, a],
      axeOut: false,
    });
    drawHero(g, { ...o, pose: P, noGun: true, reach: [top, [top[0] + Math.sin(a) * 9, top[1] - Math.cos(a) * 9]] });
  },
};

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
  [POACHER]: EMMAN_POSTER,
  [BOURBON]: BOURBON_POSTER,
  [ANGLER]: HARRY_POSTER,
  [SHADE]: SHADE_POSTER,
  // The Boss: The Typewriter (Dec 16, Adrian: "the coolest pose card", in the Don's clothes with a cape). Mine, unseen: square on and
  // planted, the drum gun held up by its grip in front of his near shoulder, the muzzle at the sky beside his brim; the far fist on his hip; a lit cigar under the
  // mustache, chin down so his eyes sit in the brim's shade; the long cape thrown out behind him, its oxblood lining showing.
  [MAFIA]: {
    top: -62,
    wide: [62, -2],
    draw(g, o) {
      const P = pose({
        feet: [{ x: 9, y: 0, ang: 0, st: true }, { x: -9, y: 0, ang: 0.06, st: true }],
        hy: -15.2,
        lean: -0.04,
        tilt: 0.1,
        face: 'menace',
        hands: ['grip', 'fist'],
        nearHand: 'grip',
      });
      bossPoster(true);
      drawHero(g, { ...o, boss: true, gun: DRUM, pose: P, aim: -1.1, reach: [[-7.5, -16.5], [7, -22]] });
      bossPoster(false);
    },
  },
};


// entry: a poster other than the hero's own (posters.html, to show Bourbon's three tries).
export const posterTop = (hero, entry = POSTER[hero]) => entry?.top;
// [width in units the card must fit, how far right of the middle he stands] for a stance wider than a body (a gun out, a cape).
export const posterWide = (hero, entry = POSTER[hero]) => entry?.wide;

// You on the player card and the Lobby's plinth (Dec 12, Adrian's pick "Grounded" of three, idle: blink + glance, rifle fidget): the
// rifle's butt down by his front boot, leaning out, his near hand loose on the barrel like a staff, his weight on the back leg, the pistol
// holstered. Every 7 s he glances back and forth, then rocks the rifle and his hand slides down it and back; he blinks on the body's own
// clock. Numbers mine, unseen. `groundedState(ms)` is what changes, rounded so a caller redraws only when it moves.
// Dec 14, Adrian: no rifle pose here any more; he stands as in a fight, the pistol in hand (the glance and rifle fidget went with it).
// Measured ink box; mid is where the canvas centres him (his body, not the box, so the pistol doesn't push him left).
export const GROUNDED = { top: -56, left: -19, right: 33, mid: 2 };
const bump = (s, a, b, e) => {
  const k = Math.max(0, Math.min(1, (s - a) / e, (b - s) / e));
  return k * k * (3 - 2 * k);
};
export function groundedState(ms) {
  const s = (ms % 7000) / 1000;
  const look = bump(s, 1.4, 2.0, 0.15) - bump(s, 2.1, 2.9, 0.15) * 0.5;
  return { look: Math.round(look * 4) / 4, fid: Math.round(bump(s, 4.3, 5.7, 0.4) * 12) / 12, blink: ms % 3100 > 2970 };
}
export function drawGrounded(g, o, { blink = false } = {}) {
  drawHero(g, { f: 1, vx: 0, ground: true, preview: true, ...o, t: blink ? 3000 : 0 });
}
// o as drawHero takes it (hero, color, x, y, scale, t); false when the hero has no poster yet.
export function drawPoster(g, o, entry = POSTER[o.hero]) {
  const p = entry;
  if (!p) return false;
  // Emman's bearskin thrown out behind him on the wind, as the Boss's cape (Dec 16).
  if (o.hero === POACHER) capeWind(0.8);
  try {
    p.draw(g, { f: 1, vx: 0, ground: true, preview: true, t: 0, ...o });
  } finally {
    capeWind();
  }
  return true;
}
