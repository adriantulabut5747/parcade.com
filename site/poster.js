// Poster stances for the Area end (Dec 9, Adrian: "like a poster, just them standing, with their specialty"; he asked for the Sniper and
// Ken first). Each hero in a signature pose with one beat of their kit frozen, drawn once when the screen opens. Poses and props mine, unseen.
// Feet at (0, 0), facing right, hero units; `top` is the highest point drawn, so the frame can make room.
import { ANGLER, BOURBON, DRUM, MAE, MAFIA, NINJA, POACHER, SHADE, SNIPER, SNIPER_GUN, TRAPPER } from './sim.js';
import { bossPoster } from './boss.js';
import { INK, drawBrolly, drawHero, star, warFan } from './heroes.js';
import { O, SCARF, STATES, slingSag, stand } from './sniper.js';
import { addRodsStates, lureLantern, posterRod } from './rods.js';
import { capeWind } from './wardrobe.js';
import { ROCK, carve, lichen, spiral, tuft } from './moss.js';
import { crow } from './ironcrow.js';
import { bladeGlint, bladeTip } from './kalpe.js';
import { paintDisc, paintRobot, partAt } from './mechbody.js';

const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const GRIP_IN_GUN = [7.4, 0.4]; // sniper.js: where the hand sits on any gun
// A point along a held gun, given the near hand and the gun's angle (sniper.js gunAt, run forward).
const onGun = (hand, a, [x, y]) => {
  const o = rot(GRIP_IN_GUN, a);
  const p = rot([x, y], a);
  return [hand[0] - o[0] + p[0], hand[1] - o[1] + p[1]];
};
// The live idle (Dec 17, Adrian's pick B of three: "they look bad and cheap" frozen): the card's clock in ms (bosscard.js runs it with the
// air), 0 for a still. Every stance breathes on it, and each boss adds a beat of his own (`beat`). Numbers mine, unseen.
let NOW = 0;
const PI = Math.PI;
// The pose's hands, feet and lean on the shared body (sniper.js stand()), breathing: the hips sink a little on the out-breath, the chest
// rolls forward with it, the head drifts on a slower clock. The hands stay where `reach` puts them, so whatever they hold stays put.
const pose = (set) => breathe(Object.assign(stand(), set));
function breathe(P) {
  const b = Math.sin((NOW / 3400) * PI * 2);
  P.hy += b * 1.0;
  P.lean += b * 0.025;
  P.hx = (P.hx || 0) + Math.sin(NOW / 2900) * 0.5;
  P.tilt = (P.tilt || 0) + Math.sin(NOW / 2300) * 0.03;
  return P;
}
// Where his moving parts are this frame, for the air drawn round him (posterfx.js), in poster units; set by each draw.
export const LIVE = { lure: null, tip: null, flash: 0, glow: 0, lift: 0, hover: 0, rim: null, roll: 0 };
// How far the breath has moved his head at t (poster units): the hips' sink, the lean and the weight shift, as `breathe` does it.
export const breathAt = (t) => {
  const b = Math.sin((t / 3400) * PI * 2);
  return [Math.sin(t / 2900) * 0.5 + b * 0.5, b];
};
// A boss's own beat: 0, easing up to 1 from a to b ms into every `every`, and back.
const beat = (every, a, b, ease = 180) => bump(NOW % every, a, b, ease);
// The air round him, gusting, 0-1: every cape drawn (wardrobe.js `capeWind`) lifts and falls on it, its folds rippling on the clock.
const gust = () => 0.5 + 0.35 * Math.sin(NOW / 1700) + 0.15 * Math.sin(NOW / 530);
// [how far out his cape is thrown at rest, how much more the gust throws it]: the poster's own look at the top of the gust.
const CAPE_AIR = { [POACHER]: [0.5, 0.45], [MAFIA]: [0.5, 0.5] };
// Paint in the hero's own units (feet at 0,0), over or under drawHero.
const into = (g, o, paint) => {
  g.save();
  g.translate(o.x, o.y);
  g.scale(o.scale, o.scale);
  paint();
  g.restore();
};


// Bourbon, again (Dec 16, Adrian: "now its time for mossback", after Harry, Emman, Ken and the Boss). He took C The Old Stone of three
// tries ("C"). Dropped, never committed: A Fault Line (Stone Spike's shards bursting up), B The Throw (a boulder cocked behind his head);
// his Dec 10 pick The Last Stone (palms up, stones lifting) is in git before this. Body reach points in his own units, props in world units (BUFF times bigger).
// A worn block of his stone: its outline broken into short uneven runs (no ruled side, chamfered corners), lit top left, a shade band
// down its right and foot, worn spirals, lichen, a moss cap. cx, cy its middle, w, h, a its tilt.
const stoneBlock = (g, cx, cy, w, h, a, seed, glow = 0) => {
  const r = (j) => {
    const s = Math.sin(seed * 12.9898 + j * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
  const pts = [];
  const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let c = 0; c < 4; c++) {
    const [x0, y0] = C[c];
    const [x1, y1] = C[(c + 1) % 4];
    for (let i = 0; i < 5; i++) {
      const t = 0.08 + (i / 4) * 0.84;
      const out = (Math.sin(t * PI) * 0.9 + (r(c * 10 + i) - 0.5) * 1.3) * (c % 2 ? 1 : 0.8);
      pts.push([((x0 + (x1 - x0) * t) * w) / 2 + ((y1 - y0) / 2) * out, ((y0 + (y1 - y0) * t) * h) / 2 - ((x1 - x0) / 2) * out]);
    }
  }
  const path = () => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  };
  g.save();
  g.translate(cx, cy);
  g.rotate(a);
  g.lineJoin = 'round';
  path();
  const f = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  f.addColorStop(0, ROCK.lit);
  f.addColorStop(0.5, ROCK.mid);
  f.addColorStop(1, ROCK.dark);
  g.fillStyle = f;
  g.fill();
  g.save();
  path();
  g.clip();
  // The shade round the far side and foot, a lit lip along the top.
  g.fillStyle = 'rgba(30,26,20,.32)';
  g.fillRect(w / 2 - w * 0.22, -h, w, h * 2);
  g.fillRect(-w, h / 2 - Math.min(3, h * 0.14), w * 2, h);
  g.fillStyle = 'rgba(255,240,210,.18)';
  g.beginPath();
  g.ellipse(-w * 0.12, -h / 2 + 1.4, w * 0.32, 1.2, 0, 0, PI * 2);
  g.fill();
  // Cracks and worn carvings, lichen.
  g.strokeStyle = ROCK.crack;
  g.lineWidth = 0.7;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(w * (0.18 + r(50) * 0.1), -h / 2);
  g.lineTo(w * (0.12 + r(51) * 0.08), -h * 0.15);
  g.lineTo(w * (0.22 + r(52) * 0.08), h * 0.05);
  g.stroke();
  carve(g, spiral(-w * 0.16, h * 0.02, Math.min(w, h) * 0.16, 1.7), 0.9);
  // His beat: the old spiral lit from inside, green, as his hand presses on the stone.
  if (glow > 0.01) {
    const pts = spiral(-w * 0.16, h * 0.02, Math.min(w, h) * 0.16, 1.7);
    g.lineCap = g.lineJoin = 'round';
    for (const [c, lw] of [[`rgba(90,220,130,${(0.22 * glow).toFixed(3)})`, 3.2], [`rgba(190,255,200,${(0.9 * glow).toFixed(3)})`, 0.9]]) {
      g.strokeStyle = c;
      g.lineWidth = lw;
      g.beginPath();
      pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
      g.stroke();
    }
  }
  carve(g, [[-w * 0.36, -h * 0.3], [-w * 0.3, -h * 0.36], [-w * 0.24, -h * 0.3], null, [w * 0.04, h * 0.26], [w * 0.1, h * 0.32], [w * 0.16, h * 0.26]], 0.7);
  lichen(g, -w * 0.3, h * 0.28, 1.6, 0);
  lichen(g, w * 0.26, -h * 0.26, 1.2, 1);
  g.restore();
  path();
  g.lineWidth = 1.5;
  g.strokeStyle = INK;
  g.stroke();
  tuft(g, -w * 0.06, -h / 2 + 1.2, w * 0.3, 3);
  g.restore();
};
// The Old Stone: square on beside a standing stone carved with his spirals, his near hand laid flat on its top, the far fist
// hanging; still, cold, looking at you. He doesn't need to move.
const BOURBON_POSTER = {
  top: -76,
  wide: [67, 7], // the stone to his cape's edge (Dec 17: his cape was cut)
  draw(g, o) {
    const P = pose({
      feet: [{ x: 7, y: 0, ang: 0, st: true }, { x: -9, y: 0, ang: 0.04, st: true }],
      hy: -15.6,
      lean: 0.06,
      face: 'cold',
      hands: ['open', 'fist'],
      nearHand: 'open',
      look: beat(8000, 4600, 5600, 200) * 0.6,
    });
    // His beat, every 8 s: his hand bears down on the stone and its spiral lights, then dies; after, his eyes go to it.
    const glow = beat(8000, 1800, 3800, 700);
    LIVE.glow = glow;
    into(g, o, () => stoneBlock(g, 27, -24, 21, 48, 0.04, 9, glow));
    drawHero(g, { ...o, pose: P, noGun: true, reach: [[-7, -15], [17, -40 + glow * 0.8]] });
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
  return breathe({ ...STATES[state][1](i), face: 'menace', ...set });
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
    // His beat, every 7.5 s: he lifts the rod a hand and lets it down, the lantern swinging out on its line; it never quite stops.
    const lift = beat(7500, 1800, 2900, 380);
    const fist = [18, -22 - lift * 1.2];
    const a = -1.9 - lift * 0.12 + Math.sin(NOW / 1300) * 0.025;
    const swing = Math.sin(NOW / 480) * (0.08 + 0.22 * beat(7500, 2300, 4600, 900));
    into(g, o, () => bollard(g, 10 * HX, -9 * HX));
    drawHero(g, { ...o, pose: { ...P, look: beat(7500, 5200, 6000, 160) * -0.8 }, reach: [[-4, -17], fist] });
    let tip;
    into(g, { ...o, scale: o.scale * HX }, () => (tip = posterRod(g, fist, a, 1.6, 1.55)));
    into(g, o, () => lureLantern(g, tip[0] * HX, tip[1] * HX, swing));
    // The lantern's heart: 8 down its cord, then 7 down its body (rods.js hangLantern), swung with it.
    LIVE.lure = [tip[0] * HX + Math.sin(swing) * 15, tip[1] * HX + Math.cos(swing) * 15];
    LIVE.lift = lift;
  },
};

// Emman, again (Dec 16, Adrian: "i dont like rods and emmans, so were buffing them"; the Boss's card set the bar). He took A The
// Woodsman of three tries ("go A on emman"; B The Swing and C Beast at Heel are in git before this), none of them the ones he turned
// down on Dec 9 (the trap held up, the hatchet thrown or flipped, the horn, the crouch over a trap). emman.js `P.axeIn` puts the felling
// axe in his hands. Dec 16, Adrian: "rotate his axe, it should be facing down": its head hangs low and forward, the haft up across him,
// the far fist by the knob at his chest and the near one down the haft. Numbers mine.
const EMMAN_POSTER = {
  top: -60,
  wide: [67, 5.7], // the axe to the bearskin's edge (Dec 17: it was cut)
  draw(g, o) {
    // His beat, every 6.5 s: he rolls the axe in his hands, its head coming up and round, and lets it hang again.
    const roll = beat(6500, 1600, 2700, 320);
    // The hands come up with it, so the head never swings below his boots.
    const a = 2.45 + roll * 0.55;
    LIVE.roll = roll;
    const top = [7 - roll * 1, -24 - roll * 4];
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
      look: beat(6500, 4000, 4900, 160) * -0.8,
    });
    drawHero(g, { ...o, pose: P, noGun: true, reach: [top, [top[0] + Math.sin(a) * 9, top[1] - Math.cos(a) * 9]] });
  },
};

// Shade as The Iron Crow (Dec 16, Adrian: "revamp the poster by alot, give me 3 best poses"; of three he took A, The Murder: "lets do A").
// Every pose, prop and number mine. Dropped, never committed: B Out of the Dark (low, blade to the ground, crows off a shadow pool), C Snuff
// (her fist on a candlestand's flame). Her Dec 10 poster (The Cut) is in git before this. Body reach points in her units, props in world
// units (BUFF 1.08 times bigger); feet at 0,0, facing right.
const tau = PI * 2;
// A pool of shadow on the ground at cx, w wide: a soft black spill, darker at its heart, tongues of dark curling up off it.
export function shadowPool(g, cx, w, rise, n = 7, seed = 1) {
  const f = g.createRadialGradient(cx, 0, 0, cx, 0, w);
  f.addColorStop(0, 'rgba(0,0,0,.85)');
  f.addColorStop(0.55, 'rgba(0,0,0,.5)');
  f.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = f;
  g.beginPath();
  g.ellipse(cx, 0, w, w * 0.2, 0, 0, tau);
  g.fill();
  // Soft tongues of dark rising off it, each fading out as it climbs, a slow S in it.
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const x = cx + (u - 0.5) * w * 1.4;
    const h = rise * (0.45 + 0.55 * Math.sin(u * PI)) * (0.7 + 0.3 * Math.sin(i * 2.3 + seed));
    const bend = Math.sin(i * 1.7 + seed) * h * 0.3;
    const wd = 3.4 + Math.sin(u * PI) * 2.4;
    const f2 = g.createLinearGradient(0, 0, 0, -h);
    f2.addColorStop(0, 'rgba(4,6,10,.75)');
    f2.addColorStop(1, 'rgba(4,6,10,0)');
    g.fillStyle = f2;
    g.beginPath();
    g.moveTo(x - wd, 0.6);
    g.bezierCurveTo(x - wd * 0.4 - bend * 0.3, -h * 0.35, x + bend - wd * 0.5, -h * 0.7, x + bend, -h);
    g.bezierCurveTo(x + bend + wd * 0.6, -h * 0.65, x + wd * 0.5 + bend * 0.3, -h * 0.3, x + wd, 0.6);
    g.closePath();
    g.fill();
  }
}
// A, The Murder: standing tall and still, the near arm raised, a crow coming down onto her forearm with its wings thrown up;
// the blade down in the far hand's shadow. The rest of the murder and the dark off the floor are live since Dec 17 (posterfx.js).
const SHADE_POSTER = {
  top: -76,
  wide: [64, 4],
  draw(g, o) {
    const P = pose({
      feet: [{ x: 6, y: 0, ang: 0, st: true }, { x: -7, y: 0, ang: 0.1, st: true }],
      hy: -14.8,
      lean: -0.05,
      face: 'angry',
      look: beat(7000, 5000, 5900, 160) * -0.7,
      hands: ['fist', 'fist'],
      nearHand: 'fist',
    });
    drawHero(g, { ...o, pose: P, noGun: true, reach: [[-6, -13], [19, -25]] });
    // The crow coming down onto her fist, facing her, beating its wings to hold there; every 7 s it settles a moment, wings high.
    const hold = beat(7000, 3000, 4400, 260);
    const ph = Math.sin((NOW / 620) * PI * 2);
    into(g, o, () => {
      g.save();
      g.translate(22, -31.4 - (1 - hold) * (ph * 1.2 + 0.6));
      g.scale(-1, 1);
      g.rotate(-0.2 + (1 - hold) * ph * 0.05);
      crow(g, 1.35, 0.9 * hold + (1 - hold) * (0.25 + 0.7 * ph));
      g.restore();
    });
  },
};

// ---------- Mae and Kalpe (Dec 16, Adrian: "give me mae and kalpe, and then together") ----------
// His picks of three each (below); every pose, prop and number mine. Body reach points in their own units (Mae BUFF 1.06, Kalpe 1.1),
// props in world units; feet at 0,0, facing right.
const MB = 1.06;
const KB = 1.1;
// A paper lantern, lit: its glow, a red paper body with a cream heart, black caps, a short cord up. s: its half width.
// lit false: no glow, for a lantern near its canvas's edge, which would cut the light straight (posterfx.js lights Kalpe's).
export function paperLamp(g, x, y, s, tilt = 0, a = 1, lit = true) {
  g.save();
  g.globalAlpha *= a;
  g.translate(x, y);
  if (lit) {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, s * 4);
    f.addColorStop(0, 'rgba(255,190,90,.38)');
    f.addColorStop(1, 'rgba(255,150,60,0)');
    g.fillStyle = f;
    g.beginPath();
    g.arc(0, 0, s * 4, 0, tau);
    g.fill();
  }
  g.rotate(tilt);
  g.strokeStyle = INK;
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(0, -s * 1.3);
  g.lineTo(0, -s * 2.2);
  g.stroke();
  g.beginPath();
  g.ellipse(0, 0, s, s * 1.2, 0, 0, tau);
  g.fillStyle = '#c22e36';
  g.fill();
  g.lineWidth = 1.2;
  g.stroke();
  g.fillStyle = '#ffd58a';
  g.beginPath();
  g.ellipse(0, 0, s * 0.62, s * 1.05, 0, 0, tau);
  g.fill();
  g.fillStyle = '#fff4d6';
  g.beginPath();
  g.ellipse(0, 0, s * 0.3, s * 0.7, 0, 0, tau);
  g.fill();
  g.strokeStyle = 'rgba(122,20,24,.5)';
  g.lineWidth = 0.5;
  g.beginPath();
  for (const k of [-0.55, 0, 0.55]) {
    const h = s * Math.sqrt(1 - k * k);
    g.moveTo(-h, k * s * 1.2);
    g.lineTo(h, k * s * 1.2);
  }
  g.stroke();
  g.fillStyle = INK;
  g.fillRect(-s * 0.55, -s * 1.32, s * 1.1, s * 0.3);
  g.fillRect(-s * 0.55, s * 1.02, s * 1.1, s * 0.3);
  g.restore();
}
// What drifts round Mae and Kalpe (posterfx.js: live since Dec 17).
export const PETALS = ['#f6c6cf', '#e99aa8', '#fbe3e6'];
// The pale crescent of a cut, round c, from angle a0 to a1, r out.
function cutArc(g, c, r, a0, a1, w = 2.4, alpha = 0.75) {
  const m = (a0 + a1) / 2;
  g.save();
  g.globalAlpha *= alpha;
  g.fillStyle = '#f4f1ea';
  g.beginPath();
  g.arc(c[0], c[1], r, a0, a1);
  g.arc(c[0] + Math.cos(m) * w, c[1] + Math.sin(m) * w, r - w * 0.6, a1, a0, true);
  g.closePath();
  g.fill();
  g.globalAlpha *= 0.5;
  g.strokeStyle = '#f4f1ea';
  g.lineWidth = 0.6;
  g.beginPath();
  g.arc(c[0], c[1], r - 5, a0 + 0.25, a1 - 0.1);
  g.stroke();
  g.restore();
}
// Her pick (Dec 16, "B for mae"): The Wagasa, her umbrella open over her near shoulder, the canopy behind her head, the far fist on her
// hip, petals falling. Dropped, never committed: A Paper Rain, C The Fan.
const MAE_POSTER = {
  top: -80,
  wide: [76, 0],
  draw(g, o) {
    // Her beat, every 7 s: she tips the wagasa back off her shoulder and looks out from under it, then lets it settle.
    const tip = beat(7000, 2000, 3600, 420);
    const hand = [9, -24 - tip * 1.4];
    into(g, o, () => {
      g.save();
      g.translate(hand[0] * MB, hand[1] * MB + 4);
      g.rotate(-0.62 - tip * 0.42 + Math.sin(NOW / 1500) * 0.035);
      g.scale(0.66, 0.66);
      drawBrolly(g, SCARF, true);
      g.restore();
    });
    const P = pose({
      feet: [{ x: 6, y: 0, ang: 0, st: true }, { x: -7, y: 0, ang: 0.1, st: true }],
      hy: -15.2,
      lean: -0.03,
      tilt: 0.06 - tip * 0.12,
      face: 'calm',
      look: tip * 0.5,
      hands: ['fist', 'fist'],
      nearHand: 'fist',
    });
    drawHero(g, { ...o, pose: P, noGun: true, skin: true, reach: [[-6, -16], hand] });
  },
};
export const LEAVES = ['#4f6b3a', '#7a8a3c', '#a06a2c'];
// His pick (Dec 16, "A for kalpe but i like the particles background too"): The Cut, low and wide after the stroke, the blade out ahead
// and down, the cut's pale arc above it, a lantern falling off its cut cord; leaves and petals drifting round him. Dropped: B The Seal, C
// Falling Hawk.
const KALPE_POSTER = {
  top: -64,
  wide: [86, 4],
  draw(g, o) {
    // His beat, every 7 s (Dec 17): he turns the blade up a touch so a glint runs down its edge, then glances back over his shoulder and
    // settles. The cut lantern rocks on what's left of its cord.
    const turn = beat(7000, 1200, 2300, 260);
    const glance = beat(7000, 2500, 3300, 140);
    bladeGlint(NOW % 7000 > 1350 && NOW % 7000 < 2050 ? (NOW % 7000 - 1350) / 700 : -1);
    const tilt = -0.36 + Math.sin(NOW / 950) * 0.07;
    into(g, o, () => {
      cutArc(g, [6, -30], 34, -1.2, 0.5);
      // The lantern, whole, its cord cut where the stroke crosses it (Dec 17, Adrian: the two halves looked cropped); the spark at the cord's end.
      paperLamp(g, 38.8, -37.6, 5.2, tilt, 1, false);
      star(g, 38.8 + Math.sin(tilt) * 11.4, -37.6 - Math.cos(tilt) * 11.4, 2.4 * (0.85 + 0.15 * Math.sin(NOW / 140)), '#ffe6a6');
    });
    const P = pose({
      feet: [{ x: 13, y: 0, ang: -0.05, st: true }, { x: -12, y: 0, ang: 0.2, st: true }],
      hy: -12.4,
      lean: 0.2,
      tilt: 0.12,
      face: 'angry',
      hands: ['fist', 'fist'],
      blade: true,
      free: true,
      look: -glance,
    });
    drawHero(g, { ...o, pose: P, noGun: true, reach: [[-10, -14], [21, -18 - turn * 1.6]] });
    bladeGlint(-1);
    // The glint ends in a flash off the tip, drawn in his air (posterfx.js), whose canvas runs past his box so the star is never cut.
    LIVE.flash = bump(NOW % 7000, 1950, 2150, 90);
    LIVE.tip = bladeTip && [bladeTip[0] * KB, bladeTip[1] * KB];
  },
};
// Mae and Kalpe together, for their joint fight's card (Dec 16, his: "we're doing B for kalpe and mae and add those particles too"):
// Back to Back, her war fan open one side, his blade out the other, lanterns over both, leaves and petals. Dropped: A One Wagasa, C The Vow.
function beside(g, o, dx, flip, paint) {
  g.save();
  g.translate(o.x + dx * o.scale, o.y);
  if (flip) g.scale(-1, 1);
  paint({ ...o, x: 0, y: 0 });
  g.restore();
}
export const DUO_POSTER = {
  top: -72,
  wide: [124, 0],
  draw(g, o) {
    into(g, o, () => [[-34, -64, 4, 0.1, 0.8], [0, -72, 3, -0.1, 0.6], [36, -60, 4.4, -0.15, 0.85]].forEach(([x, y, s, t, a], i) => paperLamp(g, x, y + Math.sin(NOW / 1300 + i * 2.1) * 1.2, s, t + Math.sin(NOW / 1000 + i * 1.3) * 0.06, a)));
    // Their beat, every 7 s: she snaps her fan shut and open again; he glances back past her.
    const shut = beat(7000, 2000, 2700, 140);
    beside(g, o, -16, true, (k) => {
      const P = pose({ feet: [{ x: 10, y: 0, ang: 0, st: true }, { x: -7, y: 0, ang: 0.1, st: true }], hy: -14, lean: 0.1, face: 'angry', hands: ['fist', 'fist'], blade: true, free: true, look: -beat(7000, 3300, 4200, 160) });
      drawHero(g, { ...k, hero: NINJA, pose: P, noGun: true, reach: [[-7, -14], [20, -24]] });
    });
    const hand = [17, -26];
    beside(g, o, 16, false, (k) => {
      const P = pose({ feet: [{ x: 9, y: 0, ang: 0, st: true }, { x: -6, y: 0, ang: 0.08, st: true }], hy: -15, lean: 0.06, face: 'focus', hands: ['open', 'fist'], nearHand: 'fist' });
      drawHero(g, { ...k, hero: MAE, pose: P, noGun: true, reach: [[-6, -14], hand] });
      into(g, k, () => warFan(g, hand[0] * MB + 1, hand[1] * MB - 1, -0.9 + Math.sin(NOW / 1200) * 0.04 + shut * 0.5, 15, 1.0 - shut * 0.82));
    });
  },
};

const POSTER = {
  // Kneeling shot (Adrian's pick, Dec 9, of four): one knee down, the rifle level at the shoulder, the scope at his eye, the far hand
  // under the forend. Mine: the numbers.
  [SNIPER]: {
    top: -60,
    draw(g, o) {
      // Live: the muzzle drifts on his breath and settles.
      const aim = -0.04 + Math.sin(NOW / 1700) * 0.012;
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
      const fist = [17.1 + Math.cos((NOW / 1000) * PI * 2 * 0.85) * 0.7, -33.7 + Math.sin((NOW / 1000) * PI * 2 * 0.85) * 0.5];
      const P = pose({
        feet: [{ x: 8, y: 0, ang: 0, st: true }, { x: -8, y: 0, ang: 0.08, st: true }],
        hy: -15.2,
        lean: -0.02,
        face: 'focus',
        hands: ['fist', 'fist'],
      });
      const c = [9, -71];
      // The loop whirls (Dec 17, live): its knot and twists run round it; every 6 s he pays out rope and it opens wider, then draws in.
      const spin = (NOW / 1000) * PI * 2 * 0.85;
      const r = 18 + beat(6000, 2000, 3600, 500) * 2.6;
      const tip = 0.16 + Math.sin(spin) * 0.035;
      const flat = 0.46 + Math.cos(spin) * 0.03;
      const rimAt = (q, dr = 0) => {
        const p = rot([Math.cos(q) * (r + dr), Math.sin(q) * (r + dr) * flat], tip);
        return [c[0] + p[0], c[1] + p[1]];
      };
      LIVE.rim = rimAt;
      LIVE.spin = spin;
      // A braided rope: ink edge, tan body, a lit line, then slanted dark twists laid along it every 1.6 units.
      const rope = (pts, w = 1, off = 0, cap = 'round') => {
        const line = (color, width) => {
          g.strokeStyle = color;
          g.lineWidth = width * w;
          g.beginPath();
          pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.stroke();
        };
        g.lineCap = cap;
        g.lineJoin = 'round';
        line(INK, 4.2);
        line('#b98a4e', 2.4);
        line('#e2c189', 0.8);
        g.strokeStyle = '#6e4a26';
        g.lineWidth = 0.55 * w;
        g.beginPath();
        let left = off;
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
        // The loop's far half, then the spoke and knot, then its near half over them: a knot gone round the back never drags the spoke
        // across the front. The twists run round with the spin.
        const run = (spin * r) % 1.6;
        // Square ends where the halves meet, so neither's ink cap ticks across the other.
        rope(loop(PI, PI * 2), 1, run, 'butt');
        // The honda knot where the spoke meets the loop, and the spoke down to his fist.
        const q = 0.25 + spin;
        const knot = rimAt(q);
        const spoke = [];
        for (let i = 0; i <= 20; i++) {
          const s = i / 20;
          const mx = fist[0] + 7;
          const my = (fist[1] + knot[1]) / 2;
          spoke.push([(1 - s) ** 2 * knot[0] + 2 * (1 - s) * s * mx + s * s * fist[0], (1 - s) ** 2 * knot[1] + 2 * (1 - s) * s * my + s * s * (fist[1] - 2)]);
        }
        rope(spoke, 0.9);
        const honda = () => {
          g.fillStyle = INK;
          g.beginPath();
          g.ellipse(knot[0], knot[1], 3.2, 2.4, tip + 0.6, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = '#b98a4e';
          g.beginPath();
          g.ellipse(knot[0], knot[1], 1.9, 1.2, tip + 0.6, 0, Math.PI * 2);
          g.fill();
        };
        honda();
        rope(loop(0, PI), 1, run, 'butt');
        if (Math.sin(q) > 0) honda();
      });
    },
  },
  [POACHER]: EMMAN_POSTER,
  [BOURBON]: BOURBON_POSTER,
  [ANGLER]: HARRY_POSTER,
  [SHADE]: SHADE_POSTER,
  [MAE]: MAE_POSTER,
  [NINJA]: KALPE_POSTER,
  // The Boss: The Typewriter (Dec 16, Adrian: "the coolest pose card", in the Don's clothes with a cape). Mine, unseen: square on and
  // planted, the drum gun held up by its grip in front of his near shoulder, the muzzle at the sky beside his brim; the far fist on his hip; a lit cigar under the
  // mustache, chin down so his eyes sit in the brim's shade; the long cape thrown out behind him, its oxblood lining showing.
  [MAFIA]: {
    top: -62,
    wide: [62, -2],
    draw(g, o) {
      // His beat, every 8 s: the chin comes up out of the brim's shade, eyes on you, the muzzle tipping toward you, then back down.
      const lift = beat(8000, 2400, 4200, 450);
      LIVE.lift = lift;
      const P = pose({
        feet: [{ x: 9, y: 0, ang: 0, st: true }, { x: -9, y: 0, ang: 0.06, st: true }],
        hy: -15.2,
        lean: -0.04,
        tilt: 0.1 - lift * 0.09,
        face: 'menace',
        hands: ['grip', 'fist'],
        nearHand: 'grip',
      });
      // Thrown out, but not all the way: the gust (drawPoster) lifts and drops the rest.
      bossPoster(NOW ? 0.01 : true);
      drawHero(g, { ...o, boss: true, gun: DRUM, pose: P, aim: -1.1 + lift * 0.18, reach: [[-7.5, -16.5], [7, -22]] });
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
  NOW = o.t ?? 0;
  const [rest, more] = CAPE_AIR[o.hero] ?? [0, 0.35];
  if (!NOW) capeWind(o.hero === POACHER ? 0.8 : 0);
  else capeWind(Math.min(1, rest + gust() * more), (NOW / 1000) * 6);
  try {
    // The same gust in the loose parts that hang on springs (Mae's hair, Kalpe's coat tail and sash ends), as a headwind.
    p.draw(g, { f: 1, vx: 0, ground: true, preview: true, t: 0, ...o, breeze: NOW ? 30 + gust() * 110 : 0 });
  } finally {
    capeWind();
  }
  return true;
}

// ---------- Mech William (Dec 16, Adrian: "finish mech william's pose") ----------
// His card showed the old Nov suit (mech.js mechPortrait); these stand his fight body (mechbody.js paintRobot) in a pose of its own, drawn
// as vectors at the card's size. His pick of three: A Spin Up (the grinder raised by his cockpit, sparks raining off it); pose and sparks
// mine. Then (his) "make it like he is flying": up on his boot and back jets over a lit wash of dust and grit; every number mine. Dropped: B Touchdown (the deep jet landing), C Lead Rain (the minigun on you).
const HOTC = ['#fffbe8', '#ffe28a', '#ffb83a', '#c8560c'];
const mpose = (set) => Object.assign({ bob: 0, lean: 0.06, feet: [[0, 0], [0, 0]], disc: [56, -50], gun: 0, stacks: 0, pod: 0, chest: 0, sq: 1, knee: 0 }, set);
// A fixed spray of small things, the same every draw.
const seeded = (n, seed) => Array.from({ length: n }, (_, i) => (k) => Math.abs((Math.sin((i + 1) * 12.9898 + (seed + k) * 78.233) * 43758.5453) % 1));
function mechCore(g, [x, y]) {
  g.fillStyle = 'rgba(255,150,40,.24)';
  g.beginPath();
  g.arc(x, y, 12, 0, PI * 2);
  g.fill();
  g.fillStyle = '#f08a24';
  g.beginPath();
  g.arc(x, y, 8, 0, PI * 2);
  g.fill();
  g.fillStyle = '#ffc45a';
  g.beginPath();
  g.arc(x - 1, y - 1, 4.5, 0, PI * 2);
  g.fill();
  g.save();
  g.beginPath();
  g.arc(x, y, 8, 0, PI * 2);
  g.clip();
  g.fillStyle = 'rgba(40,16,4,.7)';
  for (let k = -2; k <= 2; k++) g.fillRect(x + k * 3.6 - 0.8, y - 9, 1.6, 18);
  g.restore();
}
// The lamp bar across the cockpit's front, lit.
function mechVisor(g, P) {
  const [ax, ay] = partAt(P, 26, -100.5);
  const [bx, by] = partAt(P, 44, -100.5);
  g.lineCap = 'round';
  for (const [c, w] of [[INK, 7], [HOTC[2], 3.4], [HOTC[0], 1.6]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(bx, by);
    g.stroke();
  }
}
function mechDisc(g, P, fast, spin = 0.4) {
  const [x, y] = partAt(P, P.disc[0], P.disc[1]);
  g.save();
  g.translate(x, y);
  g.rotate(spin);
  paintDisc(g, fast ? 1 : 0);
  g.restore();
  return [x, y];
}
// A short hot streak: sparks, tracers.
function streak(g, x, y, dx, dy, w, color) {
  g.lineCap = 'round';
  g.strokeStyle = color;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + dx, y + dy);
  g.stroke();
}
const MECH_POSTER = {
  top: -200,
  wide: [236, 16],
  // Dec 16, Adrian: "make it like he is flying": up on his jets, lift off the floor, leaning into it, the legs hanging loose.
  lift: 46,
  // Dec 17, his: not the disc up high: it's driven out ahead of him at chest height instead.
  P: mpose({ sq: 1.02, lean: 0.12, bob: -1, knee: 3, feet: [[-7, 8], [8, 3]], disc: [94, -66], gun: -0.1 }),
  draw(g, P) {
    const [x, y] = mechDisc(g, P, true, SPIN);
    // Its sparks rain live (posterfx.js, Dec 17).
    g.fillStyle = 'rgba(255,226,138,.35)';
    g.beginPath();
    g.arc(x + 14, y + 8, 7, 0, PI * 2);
    g.fill();
    star(g, x + 15, y + 9, 6, HOTC[0]);
  },
};
// One jet flame along +y from 0,0: three layered flat fills (mech.js flame), w its width.
let FLICK = 1;
let SPIN = 0.4;
function jetFlame(g, L, w) {
  L *= FLICK;
  for (let k = 0; k < 3; k++) {
    const r = [11, 7.5, 4][k] * w;
    const l = L * [1, 0.72, 0.42][k];
    g.fillStyle = ['rgba(240,80,15,.55)', 'rgba(255,179,33,.8)', 'rgba(255,241,200,.95)'][k];
    g.beginPath();
    g.moveTo(-r, 0);
    g.quadraticCurveTo(-r * 0.8, l * 0.55, 0, l);
    g.quadraticCurveTo(r * 0.8, l * 0.55, r, 0);
    g.closePath();
    g.fill();
  }
}
// On the floor under him: the jets' wash, a hot glow where they hit, his shadow, dust thrown flat, grit and bolts kicked up. x his middle.
function jetWash(g, x, lift) {
  const f = g.createRadialGradient(x, 0, 0, x, 0, 70);
  f.addColorStop(0, 'rgba(255,170,70,.42)');
  f.addColorStop(0.45, 'rgba(240,100,30,.14)');
  f.addColorStop(1, 'rgba(240,100,30,0)');
  g.fillStyle = f;
  g.beginPath();
  g.ellipse(x, 0, 70, 16, 0, 0, PI * 2);
  g.fill();
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.beginPath();
  g.ellipse(x, -1, 34 * (1 - lift / 200), 4, 0, 0, PI * 2);
  g.fill();
  for (const r of seeded(10, 31)) {
    const s = r(1) < 0.5 ? -1 : 1;
    const d = 18 + r(2) * 52;
    g.fillStyle = `rgba(190,180,160,${0.08 + r(3) * 0.1})`;
    g.beginPath();
    g.ellipse(x + s * d, -3 - r(4) * 5, 8 + r(5) * 10, 3 + r(6) * 3, 0, 0, PI * 2);
    g.fill();
  }
  for (const r of seeded(12, 37)) {
    const s = r(1) < 0.5 ? -1 : 1;
    const z = 1.2 + r(4) * 1.8;
    g.save();
    g.translate(x + s * (16 + r(2) * 54), -2 - r(3) * 22);
    g.rotate(r(5) * 6);
    g.fillStyle = INK;
    g.fillRect(-z / 2 - 0.5, -z / 2 - 0.5, z + 1, z + 1);
    g.fillStyle = r(6) < 0.35 ? '#9aa0a8' : '#6a6660';
    g.fillRect(-z / 2, -z / 2, z, z);
    g.restore();
  }
}
// His back thrusters (mech.js backJets): two flared bells under the tank, mouths hot, flames pouring down and back.
function backThrust(g, P) {
  for (const [bx, by] of [[-58, -90], [-53, -80]]) {
    const [nx, ny] = partAt(P, bx, by);
    g.save();
    g.translate(nx, ny);
    g.rotate(0.55);
    g.save();
    g.translate(0, 4);
    jetFlame(g, 44, 0.62);
    g.restore();
    g.fillStyle = '#3e4146';
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(-3.5, -6);
    g.lineTo(3.5, -6);
    g.lineTo(6, 4);
    g.lineTo(-6, 4);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = HOTC[1];
    g.beginPath();
    g.ellipse(0, 4, 5.4, 1.6, 0, 0, PI * 2);
    g.fill();
    g.restore();
  }
}
// The boot jets: a long flame out of each sole, reaching for the floor, sparks shed off their tips.
function bootJets(g, P, L) {
  const feet = [[-14 + P.feet[0][0] + 5, -P.feet[0][1] * P.sq], [8 + P.feet[1][0] + 5, -P.feet[1][1] * P.sq]];
  for (const [fx, fy] of feet) {
    g.save();
    g.translate(fx, fy - 2);
    g.rotate(0.08);
    jetFlame(g, L, 1);
    g.restore();
  }
  for (const r of seeded(14, 43)) {
    const [fx, fy] = feet[r(1) < 0.5 ? 0 : 1];
    streak(g, fx + (r(2) - 0.5) * 22, fy + L * (0.6 + r(3) * 0.5), (r(4) - 0.5) * 3, 3 + r(5) * 5, 0.7 + r(6) * 0.8, r(6) < 0.5 ? HOTC[0] : HOTC[1]);
  }
}
// Two small soot puffs off the stack tops.
function stackPuffs(g, P) {
  for (const [sx, sy, k] of [[-47, -152, 1], [-34, -147, 0.8]]) {
    const [x, y] = partAt(P, sx, sy);
    for (const [dx, dy, r, a] of [[-2, -5, 4.5, 0.32], [-6, -12, 6, 0.22], [-12, -20, 7.5, 0.12]]) {
      g.fillStyle = `rgba(70,66,62,${a * k})`;
      g.beginPath();
      g.arc(x + dx, y + dy, r * k, 0, PI * 2);
      g.fill();
    }
  }
}
export const MECH_POSTER_TOP = MECH_POSTER.top;
export const MECH_POSTER_WIDE = MECH_POSTER.wide;
// o: { x, y, scale, color }.
export function drawMechPoster(g, o) {
  const t = MECH_POSTER;
  g.save();
  g.translate(o.x, o.y);
  g.scale(o.scale, o.scale);
  // Nothing under his floor (the deep landing's knees and fist go through it).
  g.beginPath();
  g.rect(-400, -400, 800, 400.5);
  g.clip();
  // He hangs on his jets (Dec 17, live): a slow bob, the legs trailing it, the wash under him breathing with the height.
  const hover = Math.sin((o.t ?? 0) / 620) * 3.5;
  LIVE.hover = hover;
  FLICK = 1 + 0.07 * Math.sin((o.t ?? 0) / 41) + 0.05 * Math.sin((o.t ?? 0) / 23);
  SPIN = 0.4 + ((o.t ?? 0) / 1000) * 11;
  const lift = t.lift + hover;
  const P = { ...t.P, bob: t.P.bob + hover * 0.3 };
  jetWash(g, 0, lift);
  g.translate(0, -lift);
  stackPuffs(g, P);
  backThrust(g, P);
  bootJets(g, P, lift + 6);
  paintRobot(g, { stage: 1, wear: 0, P, team: o.color });
  mechCore(g, partAt(P, 16, -51));
  mechVisor(g, P);
  t.draw(g, P);
  g.restore();
}
