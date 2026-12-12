// Area 4's last film, "The Way Down" (Nov 18, Adrian: keep the old opening's cave and stairs, fix its words, triple A, the War Room's
// light; Ken's boys lined up at its foot, the rifle's ultimate piercing all five). Straight on from the lower landing (raid.js):
//  THE TUNNEL: through the winch house's back into the old line's tunnel under the mountain. You lift the house's lantern off its hook
//   and carry it; it is the only light but the day at the far end (one low light map multiplied over the rock and you, the lantern's pool
//   moving with it, the War Room's way). Timber sets, the narrow-gauge rail, a dead cable on insulators, a rusted ore car, a fallen set,
//   puddles, drips, rats, bats bursting for the light. Your lines, Adrian's (Nov 6), the first one fixed for the new story. At the mouth
//   you set the lantern down and walk into the day (the eye's flare).
//  THE STAIRS: cut into the mountainside down into the morning, Ken's valley below, his village's smoke. Adrian's lines, the first fixed.
//  THE BOYS (Nov 22, Adrian, second go: lined up already, guns in hand, not dressed like Ken; funny and satisfying): five of Ken's boys
//   in Larchfall's own clothes (folk.js robes, a red sash, each his own hair) across the path, guns low, some looking out at the valley;
//   "!" as you come off the stairs, "You. Stop right there." / "Ken said you’d come this way." / "Take him!", guns up. It freezes: K raises
//   the rifle, J fires. One round, one boy (no piercing now): he tumbles off to the top right of the frame, spinning, shrinking into the
//   distance, yelling in a small bubble, and goes out in a glint and a ding. Live, the laser takes the nearest still standing (his pick),
//   you stand where you are (his pick); they fire back and always miss (his pick: no fail). Birds up out of the pines, the village's
//   bell far below, Ken's horn from his Rise, black (into Area 5, Larchfall).
// Nov 20, triple-A pass (Adrian: textures, shaders, shadows and light like the War Room, camera, effects, smooth, a movie): sunrise at
//   about 6:00; natural rock in the tunnel; post shadows that swing with the lantern, your shadow up the wall, the flame on the puddles;
//   outside, rock in columns, cut and snowed steps, spruces on a snowy hillside, the valley with Ken's village and its falls, rays and
//   mist behind the world, a near ground in front; every body on a layer of its own under the light map with a rim and a long shadow
//   (raid.js's way); the camera on a spring with fixed framings on talk. All mine, unseen by him.
// Adrian's: the cave and stairs kept; Nov 22 the ambush as above (five, patrolling, ambushing from all sides, nets and grapples, K then J
//  taught, one shot one man, flying to the sky, varied looks, the posts) and his three picks. Every shape, colour, number, shot, timing
//  and the boys' words mine, unseen by him.
import { play, setSong } from './audio.js';
import { ROOM_BACK as TB, ROOM_FRONT as TF } from './depth.js';
import { KEY, SNIPER_GUN, PISTOL, RIFLE, SHOTGUN } from './sim.js';
import { stand, STRIDE, walkPose } from './sniper.js';
import { hero } from './climb.js';
import { folkBody } from './folk.js';
import { drawGun } from './heroes.js';
import { drawBubble } from './art.js';
import { mixPose, aimReach, muzzleOf, timeline, base, rifleHold, boltAt, aimFrom, figLayer, prepFig, putFig, ST, KIT, MUZ_L } from './lastcall.js';
import { laserRay } from './paint.js';
import { DW, DH, PHONE, TAU, canvas, seeded, clamp01, bump, ease, easeIn, easeOut, easeIO, glow, light, line, oval, ink, mix, span, lerpP, vgrad, hgrad, prompt, subtitle, readMs } from './film.js';

const PI = Math.PI;
// ---------- The world's numbers ----------
const TN = { R: 90, L: -1000, MOUTH: -968 };
const ceilAt = (x) => -112 + 5 * Math.sin(x / 37) + 3 * Math.sin(x / 11 + 1) + (x < -900 ? (x + 900) * 0.25 : 0);
const SETS = Array.from({ length: 14 }, (_, i) => 30 - i * 74).filter((x) => x > TN.MOUTH + 20);
const HOOK = [30, -44];
// Where you stand for the lantern and set off from: left of its hook, so it hangs at your right, not over your face (Nov 22, Adrian).
const X0 = 12;
const CART = -444;
const FALLEN = -668;
const PUDDLES = [[-130, 26], [-296, 18], [-520, 30], [-760, 22], [-880, 16]];
const DRIPS = [-96, -210, -336, -470, -590, -742, -818, -905];
// Outside: the stairs down the mountainside, then the path on its shelf to the edge.
const ST0 = [-1000, 0];
const SW = 28;
const SH = 11;
// Dec 6 (Adrian: the tunnel's exit and "that stair" looked bad): no stairs outside now; the mouth opens onto a level sill as the road's
// does (larchfall.js `portal`), and the film hands over before the shelf ends. The stair code below stays for NST > 0.
const NST = 0;
const ST1 = [ST0[0] - SW * NST, SH * NST];
const PATH_Y = ST1[1];
const SHELF_END = -1380;
// Walking down them (Nov 22, Adrian: the stair walk looked unreal; the old line floated up to a step over the treads): the body's line
// runs through each tread's middle, and each foot is set on the tread under it (onStairs).
const stairY = (x) => SH * Math.min(NST, Math.max(0, (ST0[0] + SW / 2 - x) / SW));
const treadTop = (x) => (x >= ST0[0] ? 0 : x <= ST1[0] ? PATH_Y : (Math.floor((ST0[0] - x) / SW) + 1) * SH);
// The tunnel goes down to the mouth in stretches (Nov 20, Adrian: some going down, not a flat walk): [x, floor y] from the house end to the
// mouth. The baked tunnel is drawn sheared to it stretch by stretch (`inTunnel`: posts stay upright); everything live sits at tunnelY(x).
const FLOOR = [[TN.R + 300, -78], [-120, -78], [-420, -42], [-560, -42], [-860, 0], [TN.L - 400, 0]];
function tunnelY(x) {
  if (x >= FLOOR[0][0]) return FLOOR[0][1];
  for (let i = 0; i < FLOOR.length - 1; i++) {
    const [x0, y0] = FLOOR[i];
    const [x1, y1] = FLOOR[i + 1];
    if (x <= x0 && x >= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return 0;
}
// The floor's slope at x (dy/dx), for the car rolling down it.
function tunnelK(x) {
  for (let i = 0; i < FLOOR.length - 1; i++) {
    const [x0, y0] = FLOOR[i];
    const [x1, y1] = FLOOR[i + 1];
    if (x <= x0 && x >= x1) return (y1 - y0) / (x1 - x0);
  }
  return 0;
}
function inTunnel(g, seen, fn) {
  for (let i = 0; i < FLOOR.length - 1; i++) {
    const [x0, y0] = FLOOR[i];
    const [x1, y1] = FLOOR[i + 1];
    if (x1 > seen.r || x0 < seen.l) continue;
    const k = (y1 - y0) / (x1 - x0);
    g.save();
    g.beginPath();
    g.rect(x1 - 0.5, -3000, x0 - x1 + 1, 6000);
    g.clip();
    g.transform(1, k, 0, 1, 0, y0 - k * x0);
    fn();
    g.restore();
  }
}
const groundAt = (x) => (x > ST0[0] + SW / 2 ? (x > TN.MOUTH ? tunnelY(x) : 0) : stairY(x));
// A pose's feet set on the treads under them, the hips let down so the lower foot still reaches (body units are world units here).
function onStairs(P, x, f, y0) {
  if (x > ST0[0] + SW || x < ST1[0] - SW) return P;
  const feet = P.feet.map((ft) => ({ ...ft, y: ft.y + treadTop(x + f * ft.x) - y0 }));
  const low = Math.max(0, ...feet.map((ft) => (ft.st ? ft.y : 0)));
  return { ...P, feet, hy: P.hy + low * 0.9 };
}
// Where the walk's beats happen: the roof coming in behind you (between two sets), your stop at the car, the lantern guttering.
const XS = TN.MOUTH + 40;
const CAVE_AT = -240;
const CAVE_X = -155;
const PUSH_X = -410;
const PUSH_MS = 1700;
const GUTTER_AT = -700;
// ---------- The boys on the shelf (Nov 22, Adrian, second go) ----------
// Where you stop; the five across the path, nearest first, and their guns; the posts carrying Larchfall's line down the mountain
// (larchfall.js drawPole's look).
const STOP_X = -1680;
const LINE_X = [-1772, -1812, -1852, -1894, -1936];
const BOYS_GUN = [RIFLE, SHOTGUN, PISTOL, RIFLE, SHOTGUN];
// Larchfall's own (larchfolk.js's robes and hair), Ken's red at the sash; no two alike, nothing of Ken's.
const BOY_LOOKS = [
  { robe: ['#6a5038', '#45331f'], sash: '#8a1c1c', hair: 'band' },
  { robe: ['#5a6a3a', '#3a4626'], sash: '#8a1c1c', hair: 'straw' },
  { robe: ['#4e5a5a', '#323c3c'], sash: '#8a1c1c', hair: 'shaved' },
  { robe: ['#7a5a3a', '#4e3a24'], sash: '#8a1c1c', hair: 'cloth' },
  { robe: ['#5d6f8a', '#3a4a60'], sash: '#8a1c1c', hair: 'kid' },
];
// What each one yells on his way out (Adrian: a small bubble, funny).
const YELLS = ['Nooooooo!', 'Not like thiiis!', 'Mamaaaa!', 'Tell Ken I tried!', 'I just got these boots!'];
const POSTS = [[-1130, 138, 0.02], [-1360, 142, -0.015], [-1590, 140, 0.01], [-1990, 146, -0.01]].filter(([x]) => x > SHELF_END).map(([x, h, lean]) => ({ x, h, lean, y: groundAt(x) }));
// Your bolt between rounds (real ms); a thrown one's flight to the glint (film ms, so the slow motion stretches it).
const BOLT = 760;
const FLY_MS = 1500;
// Walking: through the tunnel, then down the stairs (slower, so the stairs' lines are said before the boys speak).
const WALK_V = 52;
// Nov 30: how long after stepping out the film hands you the road (the glare settling).
const OUT_END = 1500;
const OUT_V = 40;

const DS = (() => {
  const L = timeline();
  L.beat('OPEN', 0);
  L.beat('LAMP', 1100);
  L.after('WALK', 1100);
  // Dec 6 (Adrian's pick of my drafts): the torn half, no revenge vow.
  L.say('C1', '', 'Twenty names, and the top ten are torn off.', 1600);
  L.say('C2', '', 'Someone else is still holding those.', 1100);
  L.say('C3', '', 'Then I start at the bottom.', 1100);
  // On the way (Nov 20, Adrian: not a boring walk): the roof comes down behind you, a stop to shove the ore car off down the line, the
  // lantern guttering in the dark stretch. Each when you reach its x (the walk's time, the car's stop counted after it).
  const at = (x, after = 0) => 2200 + Math.round(((X0 - x) / WALK_V) * 1000) + after;
  L.T.CAVE = at(CAVE_AT);
  L.T.PUSH = at(PUSH_X);
  L.T.SHOVE = L.T.PUSH + 800;
  L.T.GUTTER = at(GUTTER_AT, PUSH_MS);
  L.beat('SETDOWN', at(XS, PUSH_MS));
  L.after('PUT', 1100);
  L.after('EXIT', 1400);
  L.after('OUT', 900);
  L.say('S1', '', 'Ken is first.', 3400);
  L.say('S2', '', 'He’ll be expecting me.', 900);
  L.say('S3', '', 'He’ll talk, or he’ll fall.', 900);
  L.beat('STOP', L.T.EXIT - 200 + Math.round(((XS - STOP_X) / OUT_V) * 1000));
  // They see you as you come off the stairs.
  L.T.SEE = L.T.STOP - 1500;
  L.say('B1', 'Ken’s boy', 'You. Stop right there.', 500);
  L.say('B2', 'Ken’s boy', 'Ken said you’d come this way.', 400);
  L.say('B3', 'Ken’s boy', 'Take him!', 300);
  L.T.TRAP = L.T.B3;
  L.beat('FREEZE', L.T.B3 + 1000);
  return L;
})();
const T = DS.T;
export const DESCENT_T = T;
// Where you are walking at t, and the walk's distance (for the feet). The stop at the ore car is `push`.
function walkOf(t) {
  if (t < T.WALK) return { x: X0, d: 0 };
  if (t < T.SETDOWN) {
    const e = t - T.WALK - (t > T.PUSH ? Math.min(PUSH_MS, t - T.PUSH) : 0);
    const d = (e / 1000) * WALK_V;
    return { x: X0 - d, d, push: t > T.PUSH && t < T.PUSH + PUSH_MS };
  }
  if (t < T.EXIT - 200) return { x: XS, d: X0 - XS, still: true };
  if (t < T.STOP) {
    const d = ((t - (T.EXIT - 200)) / 1000) * OUT_V;
    const x = Math.max(STOP_X, XS - d);
    return { x, d: X0 - x };
  }
  return { x: STOP_X, d: X0 - STOP_X, still: true };
}

// ---------- Baking ----------
const hsh = (i, s = 0) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
// The tunnel's rock (Nov 20, triple-A pass): strata in bands that wander a little, broken into slabs of uneven width with ragged joints,
// each lit along its top and dark under its lip, some spalled or cracked. Natural rock, not a wall of blocks. Made once from a seed.
const ROCK = (() => {
  const r = seeded(9137);
  const bands = [];
  for (let y = -156; y < 8; y += 8 + r() * 28) bands.push({ y, a: 2 + r() * 7, f: 24 + r() * 80, p: r() * 6 });
  const out = [];
  for (let i = 0; i < bands.length - 1; i++) {
    for (let x = TN.L - 70; x < TN.R + 70; ) {
      const w = 14 + r() * 90;
      // Some slabs run through two layers, so the joints don't stack like boards.
      const two = i < bands.length - 2 && r() < 0.28;
      out.push({ i, n: two ? 2 : 1, x0: x, x1: x + w, tone: r(), cool: r() < 0.3, crack: r(), spall: r(), j: [(r() - 0.5) * 2.4, r() - 0.5, (r() - 0.5) * 2.4, (r() - 0.5) * 2.4] });
      x += w;
    }
  }
  return { bands, out };
})();
const bandY = (b, x) => b.y + Math.sin(x / b.f + b.p) * b.a + Math.sin(x / 9 + b.p * 3) * 0.8;
function rockWall(g) {
  const { bands, out } = ROCK;
  for (const s of out) {
    const t = bands[s.i];
    const u = bands[s.i + s.n];
    const m = (s.x0 + s.x1) / 2;
    // The joints lean (j[0]), so the slabs are wedges and rhombs, not boxes.
    const sl = s.j[0] * 6;
    const pts = [
      [s.x0, bandY(t, s.x0) + 1],
      [m + s.j[3] * 6, bandY(t, m) + 0.5 + s.j[1] * 2],
      [s.x1, bandY(t, s.x1) + 1],
      [s.x1 + sl * 0.5 + s.j[2] * 3, (bandY(t, s.x1) + bandY(u, s.x1)) / 2],
      [s.x1 + sl, bandY(u, s.x1) - 0.6],
      [m + sl + s.j[3] * 6, bandY(u, m) - 0.6],
      [s.x0 + sl, bandY(u, s.x0) - 0.6],
      [s.x0 + sl * 0.5 + s.j[2] * 3, (bandY(t, s.x0) + bandY(u, s.x0)) / 2],
    ];
    const c = 58 + s.tone * 38;
    g.fillStyle = s.cool ? `rgb(${Math.round(c * 0.92)},${Math.round(c * 0.94)},${Math.round(c * 1.0)})` : `rgb(${Math.round(c * 1.06)},${Math.round(c * 0.95)},${Math.round(c * 0.82)})`;
    g.beginPath();
    pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(8,6,6,.55)';
    g.lineWidth = 0.8;
    g.stroke();
    line(g, 'rgba(255,226,190,.2)', 0.9, [[pts[0][0] + 1, pts[0][1] + 0.8], [pts[1][0], pts[1][1] + 0.8], [pts[2][0] - 1, pts[2][1] + 0.8]]);
    line(g, 'rgba(6,4,4,.55)', 1.6, [[pts[6][0] + 1, pts[6][1] - 0.6], [pts[5][0], pts[5][1] - 0.6], [pts[4][0] - 1, pts[4][1] - 0.6]]);
    if (s.spall > 0.8) {
      g.fillStyle = 'rgba(10,8,8,.3)';
      g.beginPath();
      g.ellipse(m + s.j[0] * 4, (pts[1][1] + pts[5][1]) / 2, (s.x1 - s.x0) * 0.22, Math.abs(pts[5][1] - pts[1][1]) * 0.28 + 0.5, s.j[1], 0, TAU);
      g.fill();
    }
    if (s.crack > 0.72) line(g, 'rgba(8,6,6,.6)', 0.5, [[m + s.j[3] * 6, pts[1][1] + 1], [m + s.j[0] * 4, (pts[1][1] + pts[5][1]) / 2], [m + s.j[1] * 8, pts[5][1] - 1]]);
  }
  // Big patches lighter and darker across the layers, a seep of rust here and a crust of white there: rock is never one even tone.
  const r = seeded(5150);
  for (let i = 0; i < 46; i++) glow(g, r() < 0.5 ? '255,226,190' : '0,0,0', TN.L + r() * (TN.R - TN.L), -150 + r() * 140, 30 + r() * 70, 0.12, 20 + r() * 40);
  for (let i = 0; i < 10; i++) glow(g, r() < 0.6 ? '150,80,40' : '210,214,200', TN.L + r() * (TN.R - TN.L), -100 + r() * 70, 10 + r() * 18, 0.18, 30 + r() * 30);
  // Darker toward the roof and the floor, where the lantern reaches least.
  g.fillStyle = vgrad(g, -170, 10, [[0, 'rgba(10,8,10,.55)'], [0.35, 'rgba(10,8,10,0)'], [0.8, 'rgba(10,8,10,0)'], [1, 'rgba(10,8,10,.45)']]);
  g.fillRect(TN.L - 70, -170, TN.R - TN.L + 140, 180);
}
function paintTunnel(g) {
  const r = seeded(4471);
  // The back wall: natural rock in strata and slabs, over a dark body so no light shows between them (Nov 22, Adrian: holes).
  g.fillStyle = '#26211d';
  g.fillRect(TN.L - 70, -200, TN.R - TN.L + 140, 200 + TB + 1);
  rockWall(g);
  // Quartz veins and wet streaks down the rock.
  for (let i = 0; i < 40; i++) {
    const x = TN.L + r() * (TN.R - TN.L);
    const y = -100 + r() * 80;
    line(g, 'rgba(230,220,200,.35)', 0.5, [[x, y], [x + 8 + r() * 14, y + 4 + r() * 6], [x + 20 + r() * 10, y + 2]]);
  }
  for (let i = 0; i < 26; i++) {
    const x = TN.L + r() * (TN.R - TN.L);
    const top = ceilAt(x) + 6;
    g.fillStyle = vgrad(g, top, top + 60 + r() * 50, [[0, 'rgba(20,24,30,.5)'], [1, 'rgba(20,24,30,0)']]);
    g.fillRect(x, top, 4 + r() * 5, 110);
    line(g, 'rgba(200,220,240,.18)', 0.4, [[x + 1.5, top], [x + 1, top + 50]]);
  }
  // The dead cable along the wall on porcelain insulators, a bulb in a cage now and then.
  g.strokeStyle = '#141414';
  g.lineWidth = 0.9;
  g.beginPath();
  for (let i = 0; i < SETS.length - 1; i++) {
    const a = SETS[i] - 4;
    const b = SETS[i + 1] - 4;
    g.moveTo(a, -86);
    g.quadraticCurveTo((a + b) / 2, -78, b, -86);
  }
  g.stroke();
  // The ceiling: rock over the line, teeth hanging; ice at the mouths.
  g.fillStyle = '#1a1716';
  g.beginPath();
  g.moveTo(TN.L - 60, -190);
  for (let x = TN.L - 60; x <= TN.R + 60; x += 6) g.lineTo(x, ceilAt(x));
  g.lineTo(TN.R + 60, -190);
  g.closePath();
  g.fill();
  for (let x = TN.L; x < TN.R; x += 9) {
    const h = hsh(x, 3);
    if (h < 0.55) continue;
    const y = ceilAt(x);
    g.fillStyle = '#1e1a19';
    g.beginPath();
    g.moveTo(x - 4, y - 1);
    g.lineTo(x + 0.5, y + 4 + h * 10);
    g.lineTo(x + 5, y - 1);
    g.closePath();
    g.fill();
  }
  g.strokeStyle = 'rgba(160,130,100,.25)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (let x = TN.L - 60; x <= TN.R + 60; x += 6) g.lineTo(x, ceilAt(x) - 0.5);
  g.stroke();
  for (let x = TN.L; x < TN.R; x += 3) {
    const nearMouth = x < TN.MOUTH + 70 || x > TN.R - 50;
    if (!nearMouth || hsh(x, 9) < 0.5) continue;
    const y = ceilAt(x);
    const len = 3 + hsh(x, 4) * 12;
    g.fillStyle = 'rgba(214,232,250,.85)';
    g.beginPath();
    g.moveTo(x - 1, y);
    g.lineTo(x, y + len);
    g.lineTo(x + 1, y);
    g.closePath();
    g.fill();
  }
  // Timber sets: a post up from the floor to its cap, the cap's end, lagging boards over the roof between.
  for (const x of SETS) {
    const top = ceilAt(x) + 3;
    for (let k = 0; k < 4; k++) {
      const lx = x + 8 + k * 16;
      if (lx > TN.R) break;
      ink(g, k % 2 ? '#3a2a1c' : '#45311f', () => g.rect(lx, top - 2, 15, 4), 0.4);
    }
    const lean = x === SETS[9] ? 0 : 0;
    // (2.5D, Nov 22: the posts stand on the floor's back edge, TB.)
    ink(g, '#4a3520', () => g.rect(x - 3.5 + lean, top, 7, TB - top), 0.8);
    g.fillStyle = 'rgba(255,214,160,.12)';
    g.fillRect(x - 2.5, top + 2, 1.2, TB - top - 4);
    for (let y = top + 6; y < -4; y += 9 + hsh(x + y, 2) * 6) line(g, 'rgba(20,12,6,.45)', 0.4, [[x - 2, y], [x + 1 + hsh(y, x) * 2, y + 3]]);
    ink(g, '#3a2818', () => g.rect(x - 7, top - 2, 14, 9), 0.8);
    g.fillStyle = 'rgba(255,214,160,.14)';
    g.fillRect(x - 6, top - 1, 12, 1.2);
    for (const by of [top + 3, -10]) oval(g, '#1a1a1c', x, by, 0.9, 0.9);
    // The cable's insulator on it.
    oval(g, '#d8d2c4', x - 4, -86, 1.4, 1.8);
    oval(g, 'rgba(255,255,255,.6)', x - 4.4, -86.6, 0.5, 0.6);
    if (hsh(x, 5) > 0.55) {
      line(g, '#141414', 0.6, [[x + 30, -82], [x + 30, -76]]);
      oval(g, '#2a2620', x + 30, -73, 2.4, 3);
      line(g, '#1a1a1a', 0.4, [[x + 28, -75], [x + 32, -71]]);
      line(g, '#1a1a1a', 0.4, [[x + 32, -75], [x + 28, -71]]);
    }
  }
  // The fallen set: its post down across the wall, rubble from the roof where it gave.
  g.save();
  g.translate(FALLEN, -2);
  g.rotate(-0.9);
  ink(g, '#3f2d1b', () => g.rect(0, -3.5, 96, 7), 0.8);
  g.restore();
  for (let i = 0; i < 18; i++) ink(g, i % 2 ? '#4a4440' : '#3a3634', () => g.arc(FALLEN - 14 + r() * 40, -2 - r() * 6, 2 + r() * 4, 0, TAU), 0.5);
  // The floor, seen from above (2.5D, Nov 22: TB to TF, you on its middle line): packed grit darker at the wall's foot, ballast heaped
  // along the line, the narrow gauge down the middle (two rails at their depths, sleepers across), puddles in the low spots with the
  // rock's light on them, the near edge lit; under it the cut rock into the dark.
  const L0 = TN.L - 60;
  const L1 = TN.R + 60;
  g.fillStyle = vgrad(g, TB, TF, [[0, '#2e2822'], [0.3, '#463c33'], [0.7, '#544a3e'], [1, '#5e5244']]);
  g.fillRect(L0, TB, L1 - L0, TF - TB);
  // Big shapes first: darker patches of wet grit, paler trodden ones.
  for (let x = L0 + r() * 40; x < L1; x += 40 + r() * 60) {
    oval(g, r() < 0.5 ? 'rgba(0,0,0,.18)' : 'rgba(255,230,200,.05)', x, TB + 4 + r() * (TF - TB - 8), 14 + r() * 26, 2.2 + r() * 2);
  }
  // Ballast along the line.
  for (let i = 0; i < 520; i++) {
    const x = L0 + r() * (L1 - L0);
    const y = (r() - 0.5) * 11;
    oval(g, `rgba(${Math.round(96 + r() * 50)},${Math.round(86 + r() * 40)},${Math.round(74 + r() * 30)},.55)`, x, y, 0.6 + r() * 1.3, 0.35 + r() * 0.6);
  }
  for (let i = 0; i < 160; i++) oval(g, 'rgba(0,0,0,.35)', L0 + r() * (L1 - L0), TB + r() * (TF - TB), 0.5 + r(), 0.3);
  // Sleepers across, then the rails over them.
  for (let x = TN.L; x < TN.R + 40; x += 11) {
    if (hsh(x, 31) < 0.12) continue;
    g.fillStyle = '#2e2216';
    g.beginPath();
    g.moveTo(x, -4.6);
    g.lineTo(x + 3.6, -4.6);
    g.lineTo(x + 3.9, 4.8);
    g.lineTo(x - 0.3, 4.8);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,214,160,.12)';
    g.fillRect(x, -4.6, 3.6, 0.5);
  }
  for (const [y, c] of [[-2.6, '#2a2a2e'], [2.7, '#36363a']]) {
    line(g, '#0e0e10', 1.6, [[L0, y + 0.4], [L1, y + 0.4]]);
    line(g, c, 1, [[L0, y], [L1, y]]);
    line(g, 'rgba(255,230,200,.4)', 0.35, [[L0, y - 0.4], [L1, y - 0.4]]);
  }
  // Puddles in the low spots: black water with the rock's light lying on them.
  for (const [x, w] of PUDDLES) {
    oval(g, '#0c0e12', x, 5, w, 4.2);
    oval(g, 'rgba(160,180,210,.16)', x - w * 0.2, 4, w * 0.5, 0.8);
  }
  // The wall's foot in shadow, the near edge lit, the cut under it.
  g.fillStyle = vgrad(g, TB, TB + 5, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(L0, TB, L1 - L0, 5);
  g.fillStyle = 'rgba(240,214,176,.6)';
  g.fillRect(L0, TF - 1, L1 - L0, 1);
  g.fillStyle = vgrad(g, TF, TF + 34, [[0, '#2a241f'], [0.25, '#18140f'], [1, '#080706']]);
  g.fillRect(L0, TF, L1 - L0, 34);
  for (let x = L0 + r() * 30; x < L1; x += 22 + r() * 30) line(g, 'rgba(0,0,0,.6)', 0.7, [[x, TF + 1], [x - 2, TF + 12 + r() * 10]]);
  // Ore spilt where the car stood (the car is live: you send it down the line, `drawOreCar`).
  for (let i = 0; i < 120; i++) r();
  for (let i = 0; i < 16; i++) oval(g, '#4a4038', CART + 22 + r() * 30, (r() - 0.5) * 10, 1.4 + r() * 2.4, 1 + r());
  // The house end: the back of the winch house you came through, a door frame, the lantern's hook.
  ink(g, '#2a1c12', () => g.rect(TN.R - 22, -70, 6, 70), 0.6);
  ink(g, '#2a1c12', () => g.rect(TN.R - 34, -74, 30, 6), 0.6);
  line(g, '#141414', 1, [[HOOK[0], HOOK[1] - 8], [HOOK[0], HOOK[1] - 2], [HOOK[0] + 2, HOOK[1]]]);
  // Snow blown in at the mouth, frost on the rock there.
  // (2.5D: lying over the floor's top, thinning into the tunnel.)
  g.fillStyle = hgrad(g, TN.MOUTH, TN.MOUTH + 130, [[0, 'rgba(226,234,246,.92)'], [0.5, 'rgba(226,234,246,.4)'], [1, 'rgba(226,234,246,0)']]);
  g.fillRect(TN.MOUTH - 40, TB, 170, TF - TB);
  for (let i = 0; i < 120; i++) {
    const x = TN.MOUTH - 30 + r() * 160;
    const y = -110 + r() * 106;
    if (r() < (x - TN.MOUTH) / 160) continue;
    oval(g, 'rgba(220,234,250,.4)', x, y, 0.5 + r(), 0.4 + r() * 0.6);
  }
}
// The mouth's own arch, over the day: the rock's edge ragged against the light, drawn after the world (so it frames the bright).
function drawMouth(g) {
  const rag = (y, k) => Math.sin(y / 9 + k) * 3 + Math.sin(y / 3.7 + k * 2) * 1.4;
  g.fillStyle = '#2a2420';
  g.beginPath();
  for (let y = -130; y <= TB; y += 5) g.lineTo(TN.MOUTH + 5 + rag(y, 1), y);
  for (let y = TB; y >= -130; y -= 5) g.lineTo(TN.MOUTH - 3 - rag(y, 0), y);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(220,226,240,.4)';
  g.lineWidth = 1;
  g.beginPath();
  for (let y = -126; y <= TB; y += 5) g.lineTo(TN.MOUTH - 2.4 - rag(y, 0), y);
  g.stroke();
  // The cut under the tunnel's floor broken back into the outside's rock, ragged.
  g.fillStyle = '#2a2c38';
  g.beginPath();
  g.moveTo(TN.MOUTH + 4, TF);
  for (let y = TF; y <= TF + 60; y += 5) g.lineTo(TN.MOUTH + 4 + Math.sin(y / 5) * 3 + (y - TF) * 0.5, y);
  g.lineTo(TN.MOUTH - 10, TF + 60);
  g.lineTo(TN.MOUTH - 10, TF);
  g.closePath();
  g.fill();
  // One drift across the threshold, lying over the seam on the floor's top and thinning into the tunnel.
  g.fillStyle = 'rgba(236,238,246,.85)';
  g.beginPath();
  g.moveTo(TN.MOUTH - 14, TF);
  g.quadraticCurveTo(TN.MOUTH - 10, TB + 2, TN.MOUTH + 4, TB + 1.5);
  g.quadraticCurveTo(TN.MOUTH + 20, TB + 2, TN.MOUTH + 34, (TB + TF) / 2 + 2);
  g.quadraticCurveTo(TN.MOUTH + 16, TF + 0.5, TN.MOUTH - 14, TF);
  g.closePath();
  g.fill();
}

// Larchfall's line coming down the mountain (Nov 22, Adrian: connect it): posts in larchfall.js drawPole's look (a crossarm, braces,
// glass insulators, pegs, a snowed cap) and two wires from the tunnel's mouth, post to post, off the shelf's end down toward the village.
const wireEnds = (p) => {
  const x = p.x + Math.sin(p.lean) * (p.h - 4);
  return [[x - 15, p.y - p.h + 3], [x + 15, p.y - p.h + 3]];
};
function drawPost(g, p) {
  const h = p.h;
  g.save();
  g.translate(p.x, p.y);
  g.rotate(p.lean);
  g.fillStyle = '#3a2c22';
  g.fillRect(-3.5, -h, 7, h + 3);
  g.fillStyle = 'rgba(255,196,150,.35)';
  g.fillRect(-3.5, -h, 1.6, h + 3);
  g.strokeStyle = '#120c08';
  g.lineWidth = 0.8;
  g.strokeRect(-3.5, -h, 7, h + 3);
  for (let k = 0; k < 4; k++) {
    g.fillStyle = '#2a2420';
    g.fillRect(k % 2 ? 3 : -7, -36 - k * 15, 4, 2);
  }
  oval(g, '#2a2420', 0, -h, 4.4, 1.6);
  oval(g, 'rgba(250,246,244,.95)', 0, -h - 0.8, 4, 1.2);
  g.fillStyle = '#5a4030';
  g.fillRect(-19, -h + 9, 38, 4);
  g.strokeRect(-19, -h + 9, 38, 4);
  line(g, '#4a3424', 2, [[-12, -h + 22], [-2, -h + 13]]);
  line(g, '#4a3424', 2, [[12, -h + 22], [2, -h + 13]]);
  for (const ox of [-15, 15]) {
    g.fillStyle = '#2a2624';
    g.fillRect(ox - 0.8, -h + 5, 1.6, 4);
    oval(g, '#5a8a78', ox, -h + 4, 2.4, 3);
    oval(g, 'rgba(255,255,255,.5)', ox + 0.8, -h + 3, 0.7, 1.3);
  }
  g.fillStyle = 'rgba(250,246,244,.9)';
  g.fillRect(-18, -h + 8, 36, 1.2);
  g.restore();
  oval(g, 'rgba(240,238,246,.9)', p.x, p.y + 1, 7, 2);
}
function drawPosts(g, seen, clock) {
  const ends = [[[TN.MOUTH - 4, -86], [TN.MOUTH - 4, -80]], ...POSTS.map(wireEnds), [[-2440, PATH_Y + 150], [-2440, PATH_Y + 158]]];
  g.strokeStyle = '#1a1614';
  g.lineWidth = 0.7;
  for (let i = 0; i + 1 < ends.length; i++) {
    for (let k = 0; k < 2; k++) {
      const a = ends[i][k];
      const b = ends[i + 1][k];
      if (Math.max(a[0], b[0]) < seen.l || Math.min(a[0], b[0]) > seen.r) continue;
      const sag = 6 + Math.abs(b[0] - a[0]) * 0.05 + Math.sin(clock / 1700 + i + k) * 0.6;
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag * 2, b[0], b[1]);
      g.stroke();
    }
  }
  for (const p of POSTS) if (p.x > seen.l - 40 && p.x < seen.r + 40) drawPost(g, p);
}
// ---------- Outside (Nov 20, triple-A pass, Adrian: sunrise, about 6:00) ----------
// The mountain the tunnel went through rises over the stairs; its edge comes down onto a snowy hillside of pines that falls away past the
// shelf's edge, so the valley and Ken's village show beyond it. The sun is low over the valley, on the world's -x side (the film is
// mirrored, so it's on the right of the screen): everything is warm on its -x edges, cool blue on the far side, shadows run to +x.
// The face: a cliff edge from high over the tunnel down onto the hillside, which runs on under it. The hillside drops away fast past the
// stairs' middle, so behind the shelf there's only the valley.
// The mountain (Nov 22, Adrian: the old face was a slab of blocks standing on the snow, floating; make it a mountain with the tunnel in
// it): one rock mass from the tunnel's mouth up and back over it. Its outline: the opening's top lip, a brow jutting out over the ledge,
// the cliff climbing away up and back; then round behind the tunnel and down under its floor. Outside, only the brow shows past the
// mouth; over the tunnel it's the face that closes in as you walk away (coverOf).
const MASS = [
  [TN.MOUTH + 2, -124], [TN.MOUTH - 10, -133], [TN.MOUTH - 24, -146], [TN.MOUTH - 27, -162], [TN.MOUTH - 17, -180], [TN.MOUTH - 31, -206],
  [TN.MOUTH - 24, -238], [TN.MOUTH - 8, -266], [TN.MOUTH + 6, -300], [TN.MOUTH + 26, -338], [TN.MOUTH + 40, -386], [TN.MOUTH + 72, -450],
  [TN.MOUTH + 96, -520], [TN.MOUTH + 120, -620], [TN.R + 600, -700], [TN.R + 600, 420], [TN.MOUTH + 2, 420],
];
function hill(x) {
  const steep = x < -1500 ? (-1500 - x) * 0.5 : 0;
  return 34 + (-1228 - x) * 0.2 + steep + 8 * Math.sin(x / 83) + 5 * Math.sin(x / 31 + 1.3);
}
const PINES = (() => {
  const r = seeded(6221);
  const out = [];
  for (let i = 0; i < 74; i++) {
    const x = -2590 + r() * 1350;
    const d = r();
    out.push({ x, y: hill(x) + 6 + d * (x < -1500 ? 60 : 90), h: (30 + d * 58) * (0.8 + r() * 0.45), d, s: 1 + Math.floor(r() * 1e6) });
  }
  return out.sort((a, b) => a.d - b.d);
})();
// Below the shelf's edge: a nearer bank falling away under the cliff, and its tall spruces, the ones the boys go into.
const below = (x) => PATH_Y + 140 + (SHELF_END - x) * 0.32 + 4 * Math.sin(x / 23);
const DOWN_PINES = (() => {
  const r = seeded(7180);
  return Array.from({ length: 9 }, () => {
    const x = SHELF_END - 24 - r() * 440;
    return { x, y: below(x) + 4, h: 150 + r() * 70, d: 1, s: 1 + Math.floor(r() * 1e6) };
  }).sort((a, b) => a.y - b.y);
})();
// A spruce: drooping boughs in tiers, teeth along their undersides, snow loaded on top (warm on the sun's side, blue on the other), a long
// blue shadow on the snow away from the sun. d: 0 far (paler, hazier) to 1 near.
function pine(g, p) {
  const { x, y, h, d } = p;
  const r = seeded(p.s);
  const haze = (1 - d) * 0.75;
  glow(g, '64,80,124', x + h * 0.6, y + 1, h * 0.8, 0.3 * (0.4 + d * 0.6), 3 + d * 2);
  g.fillStyle = '#2a2018';
  g.fillRect(x - 1.2 - d, y - h * 0.16, 2.4 + 2 * d, h * 0.17);
  const tiers = 6 + Math.round(h / 28);
  const th = (h * 0.9) / tiers;
  for (let k = 0; k < tiers; k++) {
    const u = k / tiers;
    const ty = y - h * 0.1 - h * 0.86 * u;
    const hw = h * 0.33 * (1 - u) ** 0.85 + 1.6;
    const jl = (r() - 0.5) * hw * 0.3;
    const jr = (r() - 0.5) * hw * 0.3;
    const lx = x - hw - jl;
    const rx = x + hw + jr;
    const c = [mix(20, 96, haze) + u * 10, mix(42, 116, haze) + u * 12, mix(44, 132, haze) + u * 8].map(Math.round);
    g.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
    g.beginPath();
    g.moveTo(x, ty - th * 1.6);
    g.quadraticCurveTo(x - hw * 0.4, ty - th * 0.5, lx, ty + th * 0.3);
    const n = 3 + Math.round(hw / 5);
    for (let q = 1; q < n; q++) g.lineTo(lx + ((rx - lx) * q) / n, ty + (q % 2 ? -th * 0.12 : th * 0.16));
    g.lineTo(rx, ty + th * 0.3);
    g.quadraticCurveTo(x + hw * 0.4, ty - th * 0.5, x, ty - th * 1.6);
    g.fill();
    const a = mix(0.95, 0.75, haze);
    g.fillStyle = `rgba(255,240,226,${a})`;
    g.beginPath();
    g.moveTo(lx, ty + th * 0.26);
    g.quadraticCurveTo(x - hw * 0.4, ty - th * 0.54, x, ty - th * 1.6);
    g.lineTo(x, ty - th * 1.1);
    g.quadraticCurveTo(x - hw * 0.36, ty - th * 0.2, lx + hw * 0.22, ty + th * 0.18);
    g.closePath();
    g.fill();
    g.fillStyle = `rgba(190,204,232,${a})`;
    g.beginPath();
    g.moveTo(rx, ty + th * 0.26);
    g.quadraticCurveTo(x + hw * 0.4, ty - th * 0.54, x, ty - th * 1.6);
    g.lineTo(x, ty - th * 1.1);
    g.quadraticCurveTo(x + hw * 0.36, ty - th * 0.2, rx - hw * 0.22, ty + th * 0.18);
    g.closePath();
    g.fill();
  }
  g.fillStyle = `rgba(255,240,226,${mix(0.95, 0.75, haze)})`;
  g.beginPath();
  g.moveTo(x - 1.2, y - h * 0.94);
  g.lineTo(x, y - h * 1.04);
  g.lineTo(x + 1.2, y - h * 0.94);
  g.fill();
}
// Rock in columns: fractures a little off vertical, each lit down its sun-side (-x) edge and shaded down the other, broken by ledges with
// snow on them; darker the lower it goes (the play plane is the darkest thing on screen). Clipped to the path already set.
function rockColumns(g, x0, x1, y0, y1, seed, cols) {
  const r = seeded(seed);
  g.fillStyle = vgrad(g, y0, y1, cols);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  // Whole regions a little lighter or darker, so it never reads as one even tone.
  for (let i = 0; i < ((x1 - x0) * (y1 - y0)) / 9000; i++) glow(g, r() < 0.5 ? '255,240,230' : '0,4,20', x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 40 + r() * 90, 0.1, 30 + r() * 60);
  // Nov 22 (Adrian: the square stones didn't fit): natural rock, not masonry. Tall slabs in leaning columns, each column's joints
  // sloping with its own bedding so nothing lines up in rows, the bigger slabs split by a fracture into a lit facet and a shaded one,
  // a lit bevel on the sun side only, a dark joint under each slab, snow on a lip now and then.
  for (let x = x0 - 10; x < x1; ) {
    const w = 24 + r() * 46;
    const lean = (r() - 0.5) * 0.2;
    const tilt = (r() - 0.5) * 0.55;
    for (let y = y0 - r() * 60; y < y1; ) {
      const h = 34 + r() * 90;
      const bx = x + (y - y0) * lean;
      const dy = w * tilt;
      const p = [[bx, y], [bx + w, y + dy], [bx + w + h * lean, y + dy + h], [bx + h * lean, y + h]];
      const tone = r();
      const fill = (pts, c) => {
        g.fillStyle = c;
        g.beginPath();
        pts.forEach(([a, b2], k) => (k ? g.lineTo(a, b2) : g.moveTo(a, b2)));
        g.closePath();
        g.fill();
      };
      fill(p, tone < 0.5 ? `rgba(255,250,246,${(0.02 + tone * 0.1).toFixed(3)})` : `rgba(0,2,14,${(0.04 + (tone - 0.5) * 0.18).toFixed(3)})`);
      if (r() < 0.5) {
        // A fracture across the slab: the part past it turned toward or away from the sun.
        const u = 0.25 + r() * 0.5;
        const v = 0.25 + r() * 0.5;
        const e0 = [p[0][0] + (p[1][0] - p[0][0]) * u, p[0][1] + (p[1][1] - p[0][1]) * u];
        const e1 = [p[3][0] + (p[2][0] - p[3][0]) * v, p[3][1] + (p[2][1] - p[3][1]) * v];
        fill([e0, p[1], p[2], e1], r() < 0.5 ? 'rgba(255,236,222,.08)' : 'rgba(0,2,16,.16)');
        line(g, 'rgba(6,8,22,.4)', 0.7, [e0, [(e0[0] + e1[0]) / 2 + (r() - 0.5) * 4, (e0[1] + e1[1]) / 2], e1]);
      }
      line(g, 'rgba(255,204,170,.26)', 1, [[p[3][0] + 0.7, p[3][1] - 2], [p[0][0] + 0.7, p[0][1] + 1], [p[0][0] + w * 0.4, p[0][1] + dy * 0.4 + 0.8]]);
      line(g, 'rgba(6,8,22,.5)', 1.2, [p[2], p[3]]);
      if (r() < 0.25) {
        g.fillStyle = 'rgba(244,240,238,.85)';
        g.beginPath();
        g.moveTo(p[0][0], p[0][1]);
        g.quadraticCurveTo((p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2 - 3, p[1][0], p[1][1]);
        g.lineTo(p[1][0], p[1][1] + 1);
        g.lineTo(p[0][0], p[0][1] + 1);
        g.fill();
      }
      y += h;
    }
    x += w;
  }
  for (let i = 0; i < ((x1 - x0) * (y1 - y0)) / 260; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,12,.08)';
    g.fillRect(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 1 + r() * 3, 1 + r() * 2);
  }
}
const stairTop = (i) => (i + 1) * SH;
const treadX = (i) => [ST0[0] - (i + 1) * SW, ST0[0] - i * SW];
// The mass in Areas 1-4's flat painted way (no blocks): a cool body, big lit and shaded facets (the sun low on the -x side), long cracks
// along some facet edges, snow lying on sloping ledges, icicles under the brow, the lit rim along its outline.
function paintMountain(g) {
  const r = seeded(5517);
  const path = () => {
    g.beginPath();
    MASS.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  };
  g.save();
  path();
  g.fillStyle = vgrad(g, -620, 120, [[0, '#626474'], [0.5, '#4c4e5c'], [1, '#2e303a']]);
  g.fill();
  g.clip();
  for (let i = 0; i < 70; i++) {
    const cx = TN.MOUTH - 30 + r() * 240;
    const cy = -620 + r() * 680;
    const w = 26 + r() * 70;
    const h = 30 + r() * 90;
    const sk = (r() - 0.5) * w;
    const pts = [[cx - w / 2, cy - h / 2 + r() * 10], [cx + w / 2 + sk * 0.3, cy - h / 2 - r() * 14], [cx + w / 2 + sk, cy + h / 2], [cx - w / 2 + sk * 0.6, cy + h / 2 + r() * 10]];
    const lit = r() < 0.45;
    g.fillStyle = lit ? `rgba(255,220,196,${(0.06 + r() * 0.1).toFixed(3)})` : `rgba(16,18,30,${(0.1 + r() * 0.18).toFixed(3)})`;
    g.beginPath();
    pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
    if (r() < 0.45) line(g, 'rgba(12,14,22,.45)', 0.8, [pts[0], pts[3]]);
  }
  // Snow on sloping ledges: a lit top, a blue shade under it.
  for (let i = 0; i < 16; i++) {
    const x = TN.MOUTH - 20 + r() * 230;
    const y = -600 + r() * 470;
    const len = 30 + r() * 70;
    const k = 0.15 + r() * 0.35;
    g.fillStyle = 'rgba(120,134,180,.35)';
    g.beginPath();
    g.moveTo(x, y + 1);
    g.lineTo(x + len, y + len * k + 1);
    g.lineTo(x + len * 0.8, y + len * k + 4);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(244,240,244,.92)';
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + len * 0.5, y + len * k * 0.5 - 2.5, x + len, y + len * k);
    g.lineTo(x + len * 0.85, y + len * k + 1.5);
    g.quadraticCurveTo(x + len * 0.4, y + len * k * 0.4 + 1, x, y + 1.6);
    g.closePath();
    g.fill();
  }
  g.restore();
  // The outline: ink, the low sun's rim along the brow and cliff, snow on the brow's top, icicles under its lip.
  g.strokeStyle = 'rgba(10,10,16,.8)';
  g.lineWidth = 1.2;
  g.beginPath();
  MASS.slice(0, 14).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  g.strokeStyle = 'rgba(255,210,176,.55)';
  g.lineWidth = 1.4;
  g.beginPath();
  MASS.slice(1, 14).forEach(([x, y], i) => (i ? g.lineTo(x - 0.8, y) : g.moveTo(x - 0.8, y)));
  g.stroke();
  g.fillStyle = 'rgba(246,242,246,.95)';
  g.beginPath();
  g.moveTo(TN.MOUTH - 27, -162);
  g.quadraticCurveTo(TN.MOUTH - 20, -170, TN.MOUTH - 17, -180);
  g.lineTo(TN.MOUTH - 12, -176);
  g.quadraticCurveTo(TN.MOUTH - 18, -166, TN.MOUTH - 24, -160);
  g.closePath();
  g.fill();
  for (let x = TN.MOUTH - 22; x < TN.MOUTH + 2; x += 3.2) {
    const len = 3 + hsh(x, 12) * 11;
    const y = x < TN.MOUTH - 10 ? -133 - ((TN.MOUTH - 10 - x) / 14) * 13 : -124 - ((TN.MOUTH + 2 - x) / 12) * 9;
    g.fillStyle = 'rgba(214,232,250,.85)';
    g.beginPath();
    g.moveTo(x - 1, y);
    g.lineTo(x, y + len);
    g.lineTo(x + 1, y);
    g.closePath();
    g.fill();
  }
}
function paintOutside(g) {
  const r = seeded(3301);
  // The hillside: snow falling away to the valley, warm on its crest where the sun lies along it, blue lower down; drifts and rocks in it.
  g.fillStyle = vgrad(g, -20, 600, [[0, '#f4e2d6'], [0.12, '#e4d8dc'], [0.4, '#a8b4cc'], [1, '#5c6a8a']]);
  g.beginPath();
  g.moveTo(-2620, 600);
  for (let x = -2620; x <= -830; x += 8) g.lineTo(x, hill(x));
  g.lineTo(-830, 600);
  g.closePath();
  g.fill();
  g.save();
  g.clip();
  // Wind-cut drifts: a lit crest and a blue hollow under it, running along the slope.
  for (let i = 0; i < 40; i++) {
    const x = -2600 + r() * 1700;
    const y = hill(x) + 8 + r() * 160;
    const w = 30 + r() * 70;
    g.fillStyle = 'rgba(110,128,176,.22)';
    g.beginPath();
    g.ellipse(x, y + 2, w, 3 + r() * 3, -0.12, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,240,228,.5)';
    g.beginPath();
    g.ellipse(x - w * 0.1, y - 1, w * 0.8, 1.2, -0.12, 0, TAU);
    g.fill();
  }
  for (let i = 0; i < 18; i++) {
    const x = -2560 + r() * 1600;
    const y = hill(x) + 20 + r() * 150;
    const w = 6 + r() * 12;
    g.fillStyle = '#3a4050';
    g.beginPath();
    g.ellipse(x, y, w, w * 0.5, 0, PI, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,200,170,.35)';
    g.fillRect(x - w, y - w * 0.18, w * 0.5, 1);
    g.fillStyle = 'rgba(246,242,240,.95)';
    g.beginPath();
    g.ellipse(x, y - w * 0.36, w * 0.9, w * 0.22, 0, PI, TAU);
    g.fill();
  }
  g.restore();
  g.strokeStyle = 'rgba(255,226,200,.75)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let x = -2620; x <= -1232; x += 8) g.lineTo(x, hill(x) + 0.5);
  g.stroke();
  for (const p of PINES) if (p.d < 0.45) pine(g, p);
  for (const p of PINES) if (p.d >= 0.45) pine(g, p);
  g.fillStyle = vgrad(g, PATH_Y + 120, 600, [[0, '#ecdcd4'], [0.35, '#a2aec6'], [1, '#56627e']]);
  g.beginPath();
  g.moveTo(SHELF_END + 10, 600);
  g.lineTo(SHELF_END + 10, below(SHELF_END));
  for (let x = SHELF_END; x >= -2640; x -= 8) g.lineTo(x, below(x));
  g.lineTo(-2640, 600);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(255,226,200,.7)';
  g.lineWidth = 1;
  g.beginPath();
  for (let x = SHELF_END; x >= -2640; x -= 8) g.lineTo(x, below(x) + 0.5);
  g.stroke();
  for (const p of DOWN_PINES) pine(g, p);
  paintMountain(g);
  // The stairs and the shelf: one block of the mountain's rock, its steps cut and dressed, the shelf breaking off at its end.
  // (2.5D, Nov 22: the block's face hangs from each tread's near edge, TF under its middle line.)
  const top = [];
  top.push([ST0[0] + 70, TF]);
  for (let i = 0; i < NST; i++) {
    const [a, b] = treadX(i);
    top.push([b, stairTop(i) + TF], [a, stairTop(i) + TF]);
  }
  top.push([SHELF_END, PATH_Y + TF]);
  g.save();
  g.beginPath();
  g.moveTo(top[0][0], top[0][1]);
  for (const p of top) g.lineTo(p[0], p[1]);
  for (let y = PATH_Y + TF; y < 560; y += 12) g.lineTo(SHELF_END - 4 + Math.sin(y / 9) * 3 + (y - PATH_Y) * 0.04, y);
  g.lineTo(ST0[0] + 70, 560);
  g.closePath();
  g.clip();
  rockColumns(g, SHELF_END - 20, ST0[0] + 80, -10, 560, 9902, [[0, '#4e505e'], [0.3, '#383a48'], [1, '#16171f']]);
  // The cut steps: a course of dressed stone under each tread, its joints, its nose lit.
  for (let i = 0; i < NST; i++) {
    const [a, b] = treadX(i);
    const y = stairTop(i) + TF;
    g.fillStyle = i % 2 ? '#5c5d68' : '#545560';
    g.fillRect(a, y, SW, SH + 6);
    g.fillStyle = 'rgba(8,10,24,.35)';
    g.fillRect(a, y + SH + 2, SW, 4);
    line(g, 'rgba(8,10,24,.6)', 0.9, [[b, y], [b, y + SH + 6]]);
    line(g, 'rgba(8,10,24,.4)', 0.6, [[a + SW * (0.35 + hsh(i, 3) * 0.3), y + SH * 0.5], [a + SW * (0.35 + hsh(i, 3) * 0.3), y + SH + 6]]);
    line(g, 'rgba(255,214,186,.5)', 0.8, [[a, y + 0.6], [a, y + SH]]);
    if (hsh(i, 7) > 0.6) line(g, 'rgba(8,10,24,.5)', 0.5, [[a + 6, y + 2], [a + 10, y + 6], [a + 9, y + 10]]);
  }
  // The shelf's dressed edge along the path.
  for (let x = ST1[0]; x > SHELF_END + 10; x -= 34 + hsh(x, 1) * 20) line(g, 'rgba(8,10,24,.35)', 0.8, [[x, PATH_Y + TF + 2], [x - 2, PATH_Y + TF + 14]]);
  g.fillStyle = 'rgba(8,10,24,.3)';
  g.fillRect(SHELF_END, PATH_Y + TF + 10, ST1[0] - SHELF_END, 5);
  g.restore();
  // The flat outside the mouth, before the first step: snow.
  snowTop(g, ST0[0], TN.MOUTH + 10, 0, 7);
  // Each tread's top seen from above (TB to TF; you walk its middle line): snow, warm toward the sun and blue in the riser's shade on
  // its right, a drift banked against the step up, the boys' prints coming up, the nose the brightest line with icicles now and then.
  for (let i = 0; i < NST; i++) {
    const [a, b] = treadX(i);
    const y = stairTop(i);
    snowTop(g, a, b, y, i);
    // The step up on its right: its end face in shade (the rock's), a drift against its foot.
    if (i > 0) {
      g.fillStyle = 'rgba(70,84,130,.32)';
      g.fillRect(b - 7, y + TB, 7, TF - TB);
      g.fillStyle = 'rgba(255,246,238,.9)';
      g.beginPath();
      g.moveTo(b - 9, y + TF - 1);
      g.quadraticCurveTo(b - 3, y - 2, b, y + TB);
      g.lineTo(b, y + TF - 1);
      g.closePath();
      g.fill();
    }
    if (i % 3 === 1) {
      oval(g, 'rgba(110,124,170,.55)', a + 8, y - 2.5, 2.2, 0.7);
      oval(g, 'rgba(110,124,170,.55)', a + 16, y + 2.5, 2.2, 0.7);
    }
    if (hsh(i, 11) > 0.55) {
      for (let k = 0; k < 3; k++) {
        const ix = a + 2 + k * 3 + hsh(i, k) * 2;
        const len = 2.5 + hsh(i + k, 4) * 6;
        g.fillStyle = 'rgba(214,230,250,.85)';
        g.beginPath();
        g.moveTo(ix - 0.8, y + TF + 0.8);
        g.lineTo(ix, y + TF + len);
        g.lineTo(ix + 0.8, y + TF + 0.8);
        g.fill();
      }
    }
  }
  // The shelf: its top in snow, the boys' trodden line down its middle with their prints, boulders capped with snow at the back, dry
  // grass through it, the cornice curling over the edge where it breaks off.
  snowTop(g, SHELF_END - 6, ST1[0] + 1, PATH_Y, 99);
  for (let x = ST1[0] - 20; x > SHELF_END + 20; x -= 13 + hsh(x, 5) * 6) oval(g, 'rgba(110,124,170,.5)', x, PATH_Y + (hsh(x, 6) < 0.5 ? -2 : 2), 2.4, 0.8);
  for (let k = 0; k < 4; k++) {
    const ix = SHELF_END - 12 + k * 4;
    g.fillStyle = 'rgba(214,230,250,.8)';
    g.beginPath();
    g.moveTo(ix - 1, PATH_Y + TF + 1);
    g.lineTo(ix, PATH_Y + TF + 6 + hsh(k, 9) * 8);
    g.lineTo(ix + 1, PATH_Y + TF + 1);
    g.fill();
  }
  for (let i = 0; i < 9; i++) {
    const x = SHELF_END + 30 + r() * (ST1[0] - SHELF_END - 50);
    const w = 5 + r() * 9;
    const by = PATH_Y + TB + 3;
    oval(g, 'rgba(70,84,130,.3)', x + 2, by + 2, w * 1.1, 2);
    g.fillStyle = '#3c3f4c';
    g.beginPath();
    g.ellipse(x, by, w, w * 0.62, 0, PI, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,206,176,.4)';
    g.fillRect(x - w + 0.5, by - w * 0.4, 1.4, w * 0.36);
    g.fillStyle = 'rgba(250,246,244,.97)';
    g.beginPath();
    g.ellipse(x - w * 0.1, by - w * 0.52, w * 0.85, w * 0.24, 0, PI, TAU);
    g.fill();
  }
  for (let i = 0; i < 16; i++) {
    const x = SHELF_END + 20 + r() * (ST1[0] - SHELF_END - 30);
    const gy = PATH_Y + TB + 2 + r() * (TF - TB - 4);
    for (let k = 0; k < 5; k++) {
      const a = -PI / 2 + (r() - 0.5) * 0.9;
      const l = 3 + r() * 5;
      line(g, r() < 0.5 ? 'rgba(176,146,96,.9)' : 'rgba(132,106,70,.9)', 0.5, [[x + k * 0.8, gy], [x + k * 0.8 + Math.cos(a) * l, gy + Math.sin(a) * l]]);
    }
  }
}
// A snow top from a to b at y (a tread, the shelf), seen from above: blue at the back, warmer to the front, a few long drift lobes, the
// near edge a curled lip, its top the brightest line.
function snowTop(g, a, b, y, seed) {
  g.fillStyle = vgrad(g, y + TB, y + TF, [[0, '#a4b0ca'], [0.4, '#d8dae6'], [1, '#f6ece6']]);
  g.fillRect(a, y + TB, b - a, TF - TB);
  for (let x = a + hsh(seed, 1) * 20; x < b; x += 30 + hsh(x, seed) * 40) {
    const cy = y + TB + 3 + hsh(x, seed + 1) * 8;
    oval(g, 'rgba(120,136,180,.22)', x - 2, cy + 1.2, 12 + hsh(x, 3) * 14, 1.8);
    oval(g, 'rgba(255,246,238,.6)', x + 2, cy, 10 + hsh(x, 3) * 10, 1.2);
  }
  g.fillStyle = vgrad(g, y + TB, y + TB + 4, [[0, 'rgba(60,72,120,.4)'], [1, 'rgba(60,72,120,0)']]);
  g.fillRect(a, y + TB, b - a, 4);
  g.fillStyle = 'rgba(250,244,240,.98)';
  g.beginPath();
  g.moveTo(a, y + TF - 1);
  for (let x = a; x <= b; x += 4) g.lineTo(x, y + TF + 1.4 + 1.2 * Math.max(0, Math.sin(x / 7)));
  g.lineTo(b, y + TF - 1);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(140,160,206,.45)';
  g.fillRect(a, y + TF + 0.6, b - a, 1.2);
  g.fillStyle = 'rgba(255,226,200,.9)';
  g.fillRect(a, y + TF - 1.4, b - a, 0.9);
}

// The far layer, in frame space: the sky at about 6:00 (navy overhead, warming to gold low down), the sun just clear of the far range,
// peaks lit on its side and blue on the other, mist in the valley, and Ken's village on its bend with smoke going straight up.
function ridgeOf(r, ctrl, rough, n) {
  let pts = ctrl.map((p) => [...p]);
  let a = rough;
  for (let k = 0; k < n; k++) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      out.push([(ax + bx) / 2, (ay + by) / 2 + (r() - 0.5) * a], pts[i]);
    }
    pts = out;
    a *= 0.55;
  }
  return pts;
}
function range(g, r, ctrl, o) {
  const pts = ridgeOf(r, ctrl, o.rough, 5);
  const path = () => {
    g.beginPath();
    g.moveTo(pts[0][0], o.H);
    for (const [x, y] of pts) g.lineTo(x, y);
    g.lineTo(pts[pts.length - 1][0], o.H);
    g.closePath();
  };
  path();
  g.fillStyle = vgrad(g, o.top, o.H, [[0, o.col[0]], [1, o.col[1]]]);
  g.fill();
  g.save();
  path();
  g.clip();
  if (o.snow) {
    g.fillStyle = o.snow;
    g.beginPath();
    g.moveTo(0, 0);
    for (let x = 0; x <= o.W; x += 8) g.lineTo(x, o.snowline + Math.sin(x / 13) * 8 + (r() - 0.5) * 10);
    g.lineTo(o.W, 0);
    g.closePath();
    g.fill();
  }
  // Faces: each peak's sun side (its left, here) warm, its other side blue, split down a spur from the top.
  for (let i = 1; i < ctrl.length - 1; i++) {
    const [px, py] = ctrl[i];
    if (py > ctrl[i - 1][1] || py > ctrl[i + 1][1]) continue;
    const [lx, ly] = ctrl[i - 1];
    const [rx, ry] = ctrl[i + 1];
    // Triangles from the peak down to its saddles, meeting on the spur (not stripes down through the layers below).
    const sx = px + (r() - 0.3) * 18;
    const sy = Math.min(o.H, py + (Math.max(ly, ry) - py) * 1.05);
    g.fillStyle = o.lit;
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(lx, ly);
    g.lineTo(sx, sy);
    g.closePath();
    g.fill();
    g.fillStyle = o.shade;
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(rx, ry);
    g.lineTo(sx, sy);
    g.closePath();
    g.fill();
    for (let k = 0; k < 5; k++) {
      const u = 0.2 + r() * 0.6;
      line(g, o.shade, 0.8, [[mix(px, sx, u), mix(py, sy, u)], [mix(px, sx, u) + 6 + r() * 14, mix(py, sy, u) + 10 + r() * 18]]);
    }
  }
  g.restore();
  g.strokeStyle = o.rim;
  g.lineWidth = 1;
  g.beginPath();
  for (let i = 0; i < pts.length - 1; i++) {
    if (pts[i + 1][1] < pts[i][1]) {
      g.moveTo(pts[i][0], pts[i][1]);
      g.lineTo(pts[i + 1][0], pts[i + 1][1]);
    }
  }
  g.stroke();
}
// Where the sun sits in the far picture (fractions of its size), for the rays and the lens.
const SUN = [0.2, 0.515];
function paintFar(g, W, H) {
  const r = seeded(77);
  g.fillStyle = vgrad(g, 0, H, [[0, '#121c36'], [0.22, '#22365a'], [0.42, '#4a6286'], [0.55, '#9a9aa6'], [0.62, '#d8a888'], [0.68, '#f0c294'], [0.76, '#f6dcb0'], [1, '#d8c8b6']]);
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) oval(g, `rgba(236,240,255,${(0.2 + r() * 0.5) * (1 - i / 60)})`, r() * W, r() * H * 0.3, 0.6, 0.6);
  const sx = W * SUN[0];
  const sy = H * SUN[1];
  glow(g, '255,200,150', sx, sy, W * 0.55, 0.45, H * 0.32);
  glow(g, '255,224,176', sx, sy, 180, 0.65, 120);
  glow(g, '255,248,232', sx, sy, 34, 1, 34, true);
  // Thin cloud, lit from underneath near the sun, dark on top away from it.
  for (let i = 0; i < 11; i++) {
    const y = H * (0.18 + r() * 0.36);
    const x = r() * W;
    const near = 1 - Math.min(1, Math.abs(x - sx) / (W * 0.6));
    glow(g, '70,80,110', x, y - 3, 90 + r() * 160, 0.35, 4 + r() * 5);
    glow(g, near > 0.4 ? '255,186,140' : '214,190,190', x + 6, y + 2, 80 + r() * 150, 0.25 + near * 0.35, 3 + r() * 3);
  }
  const base = { W, H, rough: 18 };
  range(g, r, [[0, 300], [70, 236], [140, 318], [190, 352], [236, 364], [292, 340], [350, 250], [420, 198], [480, 270], [556, 228], [620, 300], [700, 210], [770, 150], [840, 236], [910, 290], [990, 214], [1060, 260], [W, 300]].map(([x, y]) => [(x / 1120) * W, (y / 660) * H]), {
    ...base, top: H * 0.22, col: ['#8792ac', '#6c7a96'], snow: 'rgba(238,232,236,.9)', snowline: H * 0.43, lit: 'rgba(255,190,156,.36)', shade: 'rgba(40,56,96,.3)', rim: 'rgba(255,214,186,.8)',
  });
  glow(g, '238,226,222', W * 0.5, H * 0.6, W * 0.8, 0.5, 26);
  range(g, r, [[0, 420], [90, 360], [170, 404], [260, 330], [330, 392], [420, 352], [520, 410], [600, 340], [690, 398], [780, 330], [870, 386], [960, 352], [1040, 400], [W, 370]].map(([x, y]) => [(x / 1120) * W, (y / 660) * H]), {
    ...base, rough: 14, top: H * 0.48, col: ['#536a86', '#3e5470'], snow: 'rgba(214,220,234,.8)', snowline: H * 0.55, lit: 'rgba(255,182,150,.26)', shade: 'rgba(24,36,70,.32)', rim: 'rgba(255,206,176,.6)',
  });
  glow(g, '232,224,222', W * 0.45, H * 0.66, W * 0.85, 0.55, 22);
  // Forested foothills, row on row, darker as they come nearer, mist lying between.
  const hills = (y0, amp, col, f, trees) => {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W; x += 6) g.lineTo(x, y0 - Math.abs(Math.sin(x / f + y0)) * amp - Math.sin(x / (f * 0.31)) * amp * 0.2);
    g.lineTo(W, H);
    g.closePath();
    g.fill();
    for (let i = 0; i < trees; i++) {
      const x = r() * W;
      const yy = y0 - Math.abs(Math.sin(x / f + y0)) * amp - Math.sin(x / (f * 0.31)) * amp * 0.2 + 2 + r() * 40;
      const h = 4 + r() * 4;
      g.fillStyle = r() < 0.5 ? 'rgba(10,22,26,.55)' : 'rgba(30,48,56,.55)';
      g.beginPath();
      g.moveTo(x - h * 0.3, yy);
      g.lineTo(x, yy - h);
      g.lineTo(x + h * 0.3, yy);
      g.fill();
      g.fillStyle = 'rgba(255,214,186,.25)';
      g.fillRect(x - h * 0.28, yy - h * 0.5, 0.6, h * 0.45);
    }
  };
  // The valley sits a little higher than it would, so Ken's village shows over the slope in the wide shots.
  g.save();
  g.translate(0, -H * 0.07);
  hills(H * 0.72, H * 0.05, '#36505c', 70, 160);
  glow(g, '240,232,226', W * 0.4, H * 0.74, W * 0.9, 0.45, 14);
  // The valley floor: the river catching the sun, Ken's village on its bend under a cliff, his falls down it, smoke straight up.
  g.fillStyle = '#2c444c';
  g.fillRect(0, H * 0.76, W, H * 0.3);
  g.strokeStyle = 'rgba(255,224,180,.8)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(0, H * 0.86);
  g.bezierCurveTo(W * 0.12, H * 0.82, W * 0.22, H * 0.9, W * 0.33, H * 0.84);
  g.bezierCurveTo(W * 0.5, H * 0.79, W * 0.7, H * 0.9, W, H * 0.83);
  g.stroke();
  g.strokeStyle = 'rgba(40,60,80,.6)';
  g.lineWidth = 0.8;
  g.stroke();
  const vx = W * 0.3;
  const vy = H * 0.805;
  // The cliff behind it with the falls, the Rise on top with the lodge's light.
  g.fillStyle = '#26383e';
  g.beginPath();
  g.moveTo(vx - 70, vy + 6);
  g.lineTo(vx - 60, vy - 34);
  g.lineTo(vx - 10, vy - 40);
  g.lineTo(vx + 40, vy - 30);
  g.lineTo(vx + 70, vy + 6);
  g.fill();
  g.fillStyle = 'rgba(255,200,160,.3)';
  g.beginPath();
  g.moveTo(vx - 60, vy - 34);
  g.lineTo(vx - 10, vy - 40);
  g.lineTo(vx - 30, vy - 20);
  g.fill();
  line(g, 'rgba(236,244,252,.85)', 1.6, [[vx + 8, vy - 34], [vx + 9, vy - 4]]);
  glow(g, '230,240,250', vx + 9, vy - 3, 8, 0.6, 3);
  oval(g, 'rgba(255,200,120,.95)', vx - 18, vy - 42, 0.9, 0.9);
  for (let i = 0; i < 16; i++) {
    const x = vx - 56 + i * 7.5 + (r() - 0.5) * 4;
    const y = vy + Math.sin(i * 1.7) * 3 + (i > 8 ? -8 : 0);
    const w = 4 + r() * 3;
    g.fillStyle = '#3e3028';
    g.fillRect(x - w / 2, y - 3, w, 3.5);
    g.fillStyle = r() < 0.5 ? '#5a4632' : '#4a3a2c';
    g.beginPath();
    g.moveTo(x - w / 2 - 1, y - 3);
    g.lineTo(x, y - 6.5);
    g.lineTo(x + w / 2 + 1, y - 3);
    g.fill();
    g.fillStyle = 'rgba(244,242,246,.8)';
    g.fillRect(x - w / 2, y - 4.5, w * 0.45, 0.8);
    if (r() < 0.5) oval(g, 'rgba(255,196,110,.95)', x + (r() - 0.5) * 2, y - 1.4, 0.55, 0.55);
    if (i % 3 === 0) for (let k = 0; k < 6; k++) glow(g, '220,222,230', x + Math.sin(k * 0.8 + i) * (0.5 + k * 0.5), y - 9 - k * 7, 2 + k * 1.2, 0.2 - k * 0.025, 3 + k);
  }
  hills(H * 0.9, H * 0.04, '#1e3036', 50, 120);
  glow(g, '236,230,226', W * 0.5, H * 0.86, W * 0.9, 0.35, 10);
  g.restore();
  g.fillStyle = '#1e3036';
  g.fillRect(0, H * 0.92, W, H * 0.08);
}

// ---------- Lights ----------
// The tunnel: dark, the day at the far end, the house door's warmth behind; the lantern and its shadows added each frame where it is.
const LB = [TN.L - 60, -200, TN.R - TN.L + 140, 250];
const LK = 0.25;
function tunnelStatic() {
  const c = canvas(Math.ceil(LB[2] * LK), Math.ceil(LB[3] * LK));
  const g = c.getContext('2d');
  g.scale(LK, LK);
  g.translate(-LB[0], -LB[1]);
  g.fillStyle = 'rgb(20,22,34)';
  g.fillRect(LB[0], LB[1], LB[2], LB[3]);
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,236,206', TN.MOUTH - 40, -50, 360, 1, 180);
  glow(g, '200,214,240', TN.MOUTH - 10, -40, 170, 0.9, 120);
  glow(g, '255,200,140', TN.MOUTH + 40, -2, 150, 0.5, 30);
  glow(g, '255,170,100', TN.R - 10, -30, 120, 0.4, 80);
  g.globalCompositeOperation = 'source-over';
  return c;
}
// The lantern's pool, one sprite moved and drawn 'lighter' into the frame's light.
function poolSprite() {
  const c = canvas(128, 128);
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,220,170,1)');
  gr.addColorStop(0.25, 'rgba(255,180,110,.8)');
  gr.addColorStop(0.6, 'rgba(170,96,50,.26)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return c;
}
// Outside: the low sun's warmth over the open snow from the valley's side, cool blue down the rock under the shelf and the stairs, the
// face's own shade by the mouth.
const OB = [-2600, -380, 1780, 940];
const OK_ = 1 / 6;
function outsideLight() {
  const c = canvas(Math.ceil(OB[2] * OK_), Math.ceil(OB[3] * OK_));
  const g = c.getContext('2d');
  g.scale(OK_, OK_);
  g.translate(-OB[0], -OB[1]);
  g.fillStyle = 'rgb(204,204,218)';
  g.fillRect(OB[0], OB[1], OB[2], OB[3]);
  g.globalCompositeOperation = 'lighter';
  glow(g, '56,42,26', -2550, 60, 1500, 1, 700);
  glow(g, '44,32,18', -1800, 200, 700, 0.8, 130);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = vgrad(g, 0, 560, [[0, 'rgb(255,255,255)'], [0.2, 'rgb(214,218,236)'], [1, 'rgb(120,128,170)']]);
  g.beginPath();
  g.moveTo(ST0[0] + 70, 14);
  for (let i = 0; i < NST; i++) g.lineTo(ST0[0] - (i + 1) * SW, stairTop(i) + 14);
  g.lineTo(SHELF_END, PATH_Y + 14);
  g.lineTo(SHELF_END, 560);
  g.lineTo(ST0[0] + 70, 560);
  g.closePath();
  g.fill();
  glow(g, '150,158,198', -940, -170, 430, 1, 330);
  g.globalCompositeOperation = 'source-over';
  return c;
}
// The near ground in front of everything outside: snowy rocks, spruce tips and dead grass in silhouette along the bottom of the frame,
// their tops caught warm by the sun, moving a little faster than the world (depth). Baked once; never over a floor's top.
// Only along the shelf (over the stairs it was a black hill), tapering away into the stairs' foot.
const FRONT = { x0: -2800, x1: -1380, top: 230 };
const frontTop = (x) => PATH_Y + 76 + 8 * Math.sin(x / 47) + 5 * Math.sin(x / 13) + Math.max(0, x - (ST1[0] - 40)) * 0.9;
function frontSprite(px) {
  const W = FRONT.x1 - FRONT.x0;
  const c = canvas(W * px, 380 * px);
  const g = c.getContext('2d');
  g.scale(px, px);
  g.translate(-FRONT.x0, -FRONT.top);
  const r = seeded(4410);
  g.fillStyle = '#0d1220';
  g.beginPath();
  g.moveTo(FRONT.x0, 610);
  for (let x = FRONT.x0; x <= FRONT.x1; x += 6) g.lineTo(x, frontTop(x));
  g.lineTo(FRONT.x1, 610);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(255,214,186,.5)';
  g.lineWidth = 1;
  g.beginPath();
  for (let x = FRONT.x0; x <= FRONT.x1; x += 6) g.lineTo(x, frontTop(x) + 0.5);
  g.stroke();
  for (let i = 0; i < 26; i++) {
    const x = FRONT.x0 + r() * W;
    const y = frontTop(x);
    const h = 18 + r() * 34;
    g.fillStyle = '#0b101c';
    for (let k = 0; k < 5; k++) {
      const ty = y - h * (k / 5);
      const hw = h * 0.28 * (1 - k / 5) + 1;
      g.beginPath();
      g.moveTo(x - hw, ty + 2);
      g.lineTo(x, ty - h * 0.24);
      g.lineTo(x + hw, ty + 2);
      g.fill();
    }
    line(g, 'rgba(255,214,186,.4)', 0.6, [[x - h * 0.26, y - 1], [x, y - h * 1.0]]);
  }
  for (let i = 0; i < 60; i++) {
    const x = FRONT.x0 + r() * W;
    const y = frontTop(x) + 1;
    for (let k = 0; k < 4; k++) {
      const a = -PI / 2 + (r() - 0.5) * 1.1;
      line(g, '#0d1220', 0.7, [[x + k, y], [x + k + Math.cos(a) * (6 + r() * 8), y + Math.sin(a) * (6 + r() * 8)]]);
    }
  }
  return c;
}
// A ray's beam, a long soft wedge, and a bank of mist; both drawn behind the world in frame space.
function raySprite() {
  const c = canvas(64, 256);
  const g = c.getContext('2d');
  g.fillStyle = hgrad(g, 0, 64, [[0, 'rgba(255,230,190,0)'], [0.5, 'rgba(255,230,190,1)'], [1, 'rgba(255,230,190,0)']]);
  g.beginPath();
  g.moveTo(30, 0);
  g.lineTo(34, 0);
  g.lineTo(64, 256);
  g.lineTo(0, 256);
  g.fill();
  g.globalCompositeOperation = 'destination-in';
  g.fillStyle = vgrad(g, 0, 256, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(0, 0, 64, 256);
  return c;
}
function mistSprite() {
  const c = canvas(256, 48);
  const g = c.getContext('2d');
  for (let i = 0; i < 7; i++) glow(g, '246,238,232', 30 + i * 33, 24 + Math.sin(i * 1.9) * 5, 46, 0.55, 16);
  return c;
}
// Light on a body's own layer, after the light map: a rim just inside its ink edge on the side a light comes from (raid.js's way). Cut
// from the body's silhouette (F.C) shifted, at half size.
const rimC = canvas(4, 4);
function rimOn(F, R, dx, dy, rgb, a) {
  if (a <= 0.02 || !F.W) return;
  const w = Math.ceil(F.W / 2);
  const h2 = Math.ceil(F.H / 2);
  if (rimC.width < w || rimC.height < h2) {
    rimC.width = Math.max(rimC.width, w);
    rimC.height = Math.max(rimC.height, h2);
  }
  const c = rimC.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, w, h2);
  c.drawImage(F.C, 0, 0, F.W, F.H, (-dx * 0.55 * R) / 2, (-dy * 0.55 * R) / 2, w, h2);
  c.globalCompositeOperation = 'destination-out';
  c.drawImage(F.C, 0, 0, F.W, F.H, (-dx * 1.15 * R) / 2, (-dy * 1.15 * R) / 2, w, h2);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = `rgba(${rgb},${a.toFixed(3)})`;
  c.fillRect(0, 0, w, h2);
  c.globalCompositeOperation = 'source-over';
  const h = F.L.getContext('2d');
  h.setTransform(1, 0, 0, 1, 0, 0);
  h.globalCompositeOperation = 'source-atop';
  h.drawImage(rimC, 0, 0, w, h2, 0, 0, F.W, F.H);
  h.globalCompositeOperation = 'source-over';
}
// A body's shadow laid long across the snow away from the low sun (to +x), from its feet at (x, y).
function snowShadow(g, F, x, y, a) {
  if (a <= 0 || !F.W) return;
  g.save();
  g.globalAlpha = a;
  g.translate(x, y - 0.5);
  g.transform(1, 0, -2.2, 0.2, 0, 0);
  g.drawImage(F.C, 0, 0, F.W, F.H, F.box[0] - x, F.box[1] - y, F.box[2], F.box[3]);
  g.restore();
}
// A body's shadow thrown up the tunnel's wall behind by the lantern: the same shape grown away from the flame.
function wallShade(g, F, lx, ly, a) {
  if (a <= 0 || !F.W) return;
  g.save();
  g.globalAlpha = a;
  g.translate(lx, ly);
  g.scale(1.32, 1.24);
  g.translate(-lx, -ly);
  g.drawImage(F.C, 0, 0, F.W, F.H, F.box[0], F.box[1], F.box[2], F.box[3]);
  g.restore();
}

// The ore car: a rusted tub on its frame, ribs, ore heaped in it, its wheels (spin turns their spokes). x, y: the rail under its middle.
const ORE = (() => {
  const r = seeded(8812);
  return Array.from({ length: 26 }, (_, i) => [-22 + r() * 44, -26 - r() * 4, 1.5 + r() * 2, 1 + r(), i % 3]);
})();
function drawOreCar(g, x, y, rot, spin) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  for (const [ox, oy, w, h, c] of ORE) oval(g, c ? '#4a4038' : '#6a5a40', ox, oy, w, h);
  ink(g, '#5a3220', () => {
    g.moveTo(-26, -26);
    g.lineTo(26, -26);
    g.lineTo(21, -8);
    g.lineTo(-21, -8);
    g.closePath();
  }, 0.9);
  for (let k = -2; k <= 2; k++) line(g, '#3a1e12', 1, [[k * 10, -25], [k * 8.4, -9]]);
  g.fillStyle = 'rgba(180,90,50,.35)';
  g.fillRect(-24, -25, 48, 2);
  ink(g, '#2a2420', () => g.rect(-24, -9, 48, 4), 0.6);
  for (const dx of [-14, 14]) {
    ink(g, '#1e1c1e', () => g.arc(dx, -2.5, 4.4, 0, TAU), 0.7);
    for (let s = 0; s < 3; s++) {
      const a = spin + (s * TAU) / 3;
      line(g, '#4a443e', 0.5, [[dx, -2.5], [dx + Math.cos(a) * 3.6, -2.5 + Math.sin(a) * 3.6]]);
    }
    oval(g, '#5a5048', dx, -2.5, 1.2, 1.2);
  }
  g.restore();
}
// The roof's rocks where it came in behind you: a heap across the line between two sets, a split cap beam in it. k 0-1 how much is down.
const HEAP = (() => {
  const r = seeded(5521);
  return Array.from({ length: 22 }, () => [(r() - 0.5) * 46, r(), 2 + r() * 4.5, r()]);
})();
function drawHeap(g, k) {
  if (k <= 0) return;
  const y0 = tunnelY(CAVE_X);
  g.save();
  g.translate(CAVE_X, y0);
  g.rotate(Math.atan(tunnelK(CAVE_X)));
  g.save();
  g.translate(6, -6 * k);
  g.rotate(0.35);
  ink(g, '#3a2818', () => g.rect(-20, -2.5, 40, 5), 0.7);
  g.restore();
  for (const [dx, h, s, tone] of HEAP) {
    const hy = -(1 - Math.abs(dx) / 26) * 12 * h * k;
    ink(g, tone < 0.5 ? '#4a4440' : '#3a3634', () => g.arc(dx, hy - s * 0.6, s * Math.min(1, k * 1.4), 0, TAU), 0.5);
  }
  g.restore();
}

// ---------- Bits of life ----------
function bat(g, x, y, flap, s = 1) {
  const w = Math.sin(flap) * 4 * s;
  g.fillStyle = '#0a0a0e';
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x - 4 * s, y - 2 - w, x - 8 * s, y + w * 0.4);
  g.quadraticCurveTo(x - 4 * s, y + 1, x, y + 1.6 * s);
  g.quadraticCurveTo(x + 4 * s, y + 1, x + 8 * s, y + w * 0.4);
  g.quadraticCurveTo(x + 4 * s, y - 2 - w, x, y);
  g.fill();
}
function rat(g, x, y, f, t) {
  const b = Math.sin(t / 40) * 0.6;
  oval(g, '#1a1614', x, y - 2.2 + b * 0.3, 4.4, 2.2);
  oval(g, '#1a1614', x + f * 4, y - 2.6, 2, 1.6);
  oval(g, 'rgba(255,200,150,.6)', x + f * 5, y - 3, 0.4, 0.4);
  line(g, '#1a1614', 0.5, [[x - f * 4, y - 2], [x - f * 9, y - 1 + b], [x - f * 12, y - 2]]);
}
// The house's hurricane lantern: brass cap and bail, a glass globe round the flame, a wire guard, the font. lit 0-1.
function lantern(g, x, y, t, lit = 1) {
  g.save();
  g.translate(x, y);
  line(g, '#141414', 0.6, [[0, -1], [0, -3.4]]);
  g.strokeStyle = '#141414';
  g.lineWidth = 0.6;
  g.beginPath();
  g.arc(0, 0.6, 2.8, PI, TAU);
  g.stroke();
  ink(g, '#8a6a32', () => g.rect(-2.6, 0.4, 5.2, 1.6), 0.5);
  const fl = 0.8 + 0.2 * Math.sin(t / 60) * Math.sin(t / 23);
  g.fillStyle = `rgba(255,214,150,${(0.45 * lit).toFixed(3)})`;
  g.beginPath();
  g.ellipse(0, 4.6, 2.6, 2.8, 0, 0, TAU);
  g.fill();
  if (lit > 0) {
    g.fillStyle = `rgba(255,236,190,${lit.toFixed(3)})`;
    g.beginPath();
    g.ellipse(0, 4.8, 0.8 * fl, 1.6 * fl, 0, 0, TAU);
    g.fill();
  }
  line(g, '#2a2420', 0.4, [[-2.6, 4.6], [2.6, 4.6]]);
  line(g, '#2a2420', 0.4, [[0, 2], [0, 7.4]]);
  ink(g, '#7a5a2a', () => g.rect(-2.8, 7.2, 5.6, 2.2), 0.5);
  g.restore();
}

// The camera moves to each shot on a critically damped spring: it starts gently, travels, settles without overshoot (raid.js's, Nov 20,
// Adrian: camera moves, not cuts; nothing busy on talk). tau about its settle time in ms; 0 jumps.
function follower() {
  let c = null;
  const v = { x: 0, y: 0, z: 0, roll: 0 };
  return (target, tau, dt) => {
    if (!c) c = { roll: 0, ...target };
    const s = Math.min(0.05, dt / 1000);
    // w * s kept under 0.6: past about 0.83 this step blows up (the bullet's fast camera sent it to infinity at 60 fps).
    const w = tau <= 0 ? 0 : Math.min(4.6 / (tau / 1000), 0.6 / Math.max(s, 1e-4));
    for (const key of ['x', 'y', 'z', 'roll']) {
      const goal = target[key] ?? 0;
      if (tau <= 0) {
        c[key] = goal;
        v[key] = 0;
        continue;
      }
      v[key] += (w * w * (goal - c[key]) - 2 * w * v[key]) * s;
      c[key] += v[key] * s;
    }
    return { ...c };
  };
}

// Dev: `?campaign=1&lastcall=descent&at=ms&hold=1` starts at that moment (sounds before it stay quiet) and holds there.
const DEV = (() => {
  try {
    const p = new URLSearchParams(location.search);
    return p.get('lastcall') === 'descent' ? { at: Number(p.get('at')) || 0, hold: p.has('hold') } : { at: 0, hold: false };
  } catch {
    return { at: 0, hold: false };
  }
})();

// ======================================================================================================================================
export function createDescent(name, onDone, diff, how) {
  const S = base(onDone, false);
  const who = name || 'You';
  const subs = DS.subs.map((s) => ({ ...s, who: s.who || who }));
  let speed = 1;
  let ph = 'film';
  let held = 0;
  let quiet = -1;
  let bakeKey = '';
  let chunks = [];
  let outPic = null;
  let frontPic = null;
  let farPic = null;
  let farKey = '';
  let tStatic = null;
  let pool = null;
  let oLight = null;
  let work = null;
  let rays = null;
  let mist = null;
  let flashAt = -1e9;
  let stopMs = 0;
  let punchAt = -1e9;
  const breaths = [];
  let breathT = 0;
  const boys = LINE_X.map((x, i) => ({ i, x, y: PATH_Y, f: 1, P: null, reach: null, aim: 0.7, s: 1, rot: 0, hit: false, gone: false, hitAt: 0, from: null, to: null, spin: 1, vis: false, next: 0, firedAt: -1e9, yell: '' }));
  // The fight: K and J taught on a frozen world, then live. NOW is the frame's now (it stops with the pause menu).
  let NOW = 0;
  let raiseAt = 0;
  let mark = null;
  let aimNow = 1.2;
  let youF = -1;
  let turnAt = -1e9;
  let lastShot = -1e9;
  let kills = 0;
  let endAt = 0;
  let handOver = false;
  let slowUntil = 0;
  let tracer = null;
  let teachUntil = 0;
  let coverPic = null;
  let coverKey = '';
  const flashes = [];
  const twinkles = [];
  const barks = [];
  const bark = (who2, text, force) => {
    const last = barks[barks.length - 1];
    if (!force && last && S.t < last.at + last.dur) return;
    barks.push({ who: who2, text, at: S.t, dur: readMs(text) });
  };
  const figYou = figLayer();
  const figBoy = boys.map(() => figLayer());
  const birds = [];
  const batsOut = [];
  const rats = [{ x: -312, gone: false, v: 0 }, { x: -330, gone: false, v: 0 }];
  const car = { x: CART, v: 0, spin: 0, rot: Math.atan(tunnelK(CART)), done: false, hitAt: 0 };
  let stepN = -1;
  // The tunnel is yours to walk (Nov 20, Adrian): from WALK to SETDOWN ('walk') the film's clock runs only while you hold forward (D, a
  // held finger on a phone), so the walk, its lines and its beats go at your pace; let go and you finish the step and stand. The roof
  // coming in and the shove at the car play out on their own once you reach them.
  let walkOn = false;
  let stopD = 0;
  let idleMs = 0;
  let movedOnce = false;
  const HALF = STRIDE.walk / 2;
  const cue = (k, at, fn) => S.once(k, at, () => at >= quiet && fn());
  // A skip from the landing lands here on the tunnel (the next part you play).
  if (how === 'skip') S.t = quiet = T.WALK;
  if (DEV.at) S.t = quiet = DEV.at;

  // ---------- Bakes, keyed on the frame's quality ----------
  function bakeAll(px) {
    const key = `${px.toFixed(2)}`;
    if (key === bakeKey) return;
    bakeKey = key;
    // The tunnel in chunks (each its own canvas so none is too big for a phone).
    chunks = [];
    const CW = 280;
    const y0 = -200;
    const h = 250;
    for (let x0 = TN.L - 60; x0 < TN.R + 60; x0 += CW) {
      const c = canvas(Math.ceil(CW * px), Math.ceil(h * px));
      const g = c.getContext('2d');
      g.setTransform(px, 0, 0, px, -x0 * px, -y0 * px);
      paintTunnel(g);
      chunks.push({ c, x0, y0, w: CW, h });
    }
    const op = Math.min(px, PHONE ? 1.4 : 2);
    outPic = [];
    for (let x0 = OB[0]; x0 < OB[0] + OB[2]; x0 += 440) {
      const c = canvas(Math.ceil(440 * op), Math.ceil(OB[3] * op));
      const g = c.getContext('2d');
      g.setTransform(op, 0, 0, op, -x0 * op, -OB[1] * op);
      paintOutside(g);
      outPic.push({ c, x0, y0: OB[1], w: 440, h: OB[3] });
    }
    frontPic = frontSprite(Math.min(op, 1.2));
  }
  function farOf(view, q) {
    const key = `${view.w},${view.h},${q}`;
    if (farPic && key === farKey) return farPic;
    farKey = key;
    const W = Math.round(Math.min(1600, view.w * q * 0.75));
    const H = Math.round((W * (DH + 120)) / (DW + 160));
    farPic = canvas(W, H);
    const g = farPic.getContext('2d');
    g.scale(W / (DW + 160), H / (DH + 120));
    paintFar(g, DW + 160, DH + 120);
    return farPic;
  }
  const drawChunks = (g, list, seen) => {
    for (const c of list) if (c.x0 < seen.r && c.x0 + c.w > seen.l) g.drawImage(c.c, c.x0, c.y0, c.w, c.h);
  };

  // ---------- You ----------
  function youAt(t, clock) {
    const br = Math.sin(clock / 800) * 0.5;
    const w = walkOf(t);
    const st = { ...KIT, pistol: false, slung: true };
    const y = groundAt(w.x);
    const o = { x: w.x, y, f: -1, st };
    // The lantern: off its hook, carried low in your near hand, set down at the mouth.
    let lamp = t < T.PUT ? 'hand' : 'down';
    if (t < T.LAMP + 500) lamp = 'hook';
    if (t < T.WALK) {
      // Turned to the hook at your right, up to it, the lantern down off it into your hand; then about, for the way in.
      const up = ease(span(t, T.LAMP - 200, T.LAMP + 400)) * (1 - ease(span(t, T.LAMP + 600, T.LAMP + 1100)));
      const hand = [HOOK[0] - X0 - 3, -40];
      const tu = span(t, T.LAMP + 750, T.LAMP + 1050);
      o.f = tu <= 0 ? 1 : tu >= 1 ? -1 : (tu < 0.5 ? 1 : -1) * Math.max(0.18, Math.abs(Math.cos(Math.PI * tu)));
      o.P = { ...stand(br), face: 'cold', tilt: -0.15 * up };
      o.reach = [[-1, -15], lerpP([4, -15], hand, up)];
      if (t > T.LAMP + 600) o.reach = [[-1, -15], lerpP(hand, [9, -15], ease(span(t, T.LAMP + 600, T.LAMP + 1100)))];
    } else if (w.push) {
      // At the ore car: the free hand on its end, a lean, one shove, and you watch it go.
      const u = ease(span(t, T.PUSH, T.PUSH + 450));
      const back = ease(span(t, T.SHOVE + 450, T.PUSH + PUSH_MS));
      const sh = bump(span(t, T.SHOVE - 140, T.SHOVE + 360));
      const on = u * (1 - back);
      o.P = { ...stand(br), face: 'cold', lean: 0.2 * on + 0.18 * sh, tilt: 0.08 * on };
      o.reach = [lerpP([-1, -15], [11 + 7 * sh, -17], on), lerpP([9, -15], [3, -14], on)];
    } else if (!w.still) {
      if (ph === 'walk' && !walkOn) o.P = { ...stand(br), face: 'cold' };
      else o.walkD = w.d;
      // On the stairs each foot on its tread.
      if (w.x < ST0[0] + SW && w.x > ST1[0] - SW) {
        o.P = { ...onStairs(o.P ?? walkPose(w.d), w.x, -1, y), face: 'cold' };
        o.walkD = undefined;
      }
      // The lantern up to your eye while it gutters.
      const gb = bump(span(t, T.GUTTER, T.GUTTER + 1600));
      o.reach = [[-1, -15], [9 + 2 * gb, -15 - 9 * gb + Math.sin(w.d / 7) * 0.6]];
      if (t > T.EXIT - 200) {
        // Out into the sun: the near hand up to shade your eyes a moment, then down.
        const sh = bump(span(t, T.EXIT + 100, T.OUT + 2600));
        o.reach = sh > 0.02 ? [[-1, -15], lerpP([4, -15], [8, -35], ease(Math.min(1, sh * 1.7)))] : null;
      }
    } else if (t < T.EXIT - 200) {
      // Down on a knee to set it down on the snow at the mouth.
      const k = bump(span(t, T.SETDOWN, T.PUT + 400));
      o.P = { ...mixPose(stand(br), ST('crouch', 0), k), face: 'cold' };
      o.reach = [[-1, -15], lerpP([9, -15], [12, -5], k)];
    } else if (ph === 'film' || ph === 'teachK') {
      o.P = { ...stand(br), face: 'cold' };
    } else {
      // The rifle off your back (K), then on whoever the laser has found; the bolt between rounds.
      const u = ph === 'raise' ? ease(clamp01((NOW - raiseAt) / 900)) : 1;
      o.f = youF;
      const turn = 1 - ease(clamp01((NOW - turnAt) / 280));
      let a = mix(mix(1.2, aimNow, u), 0.7, turn * 0.8);
      const kick = NOW - lastShot;
      if (kick < 260) a -= 0.32 * Math.exp(-kick / 90);
      const bolt = kick < BOLT ? boltAt(NOW, lastShot + 140, BOLT - 220) : null;
      o.P = { ...stand(br), face: 'cold', lean: 0.05 };
      o.st = { ...st, slung: u < 0.35 };
      o.gun = u < 0.35 ? null : SNIPER_GUN;
      o.aim = a;
      o.reach = u < 0.35 ? [[-1, -15], lerpP([4, -15], [-4, -34], u / 0.35)] : rifleHold(a, mix(0.5, 0.78, u), bolt);
    }
    o.lamp = lamp;
    return o;
  }
  // ---------- The boys ----------
  // Lined up, guns low, some looking out at the valley until they see you; guns up on "Take him!", each a beat after the last; the kick
  // when one fires. Thrown, the flight: a pop up and back, then off to the far point, spinning and shrinking (fire sets from and to).
  const noItem = () => {};
  function boyAt(b, t, clock) {
    if (b.hit) {
      const u = clamp01((t - b.hitAt) / FLY_MS);
      const v = 1 - (1 - u) * (1 - u);
      const cx = mix(b.from[0], b.to[0], 0.2);
      const cy = b.from[1] - 150;
      b.x = (1 - v) * (1 - v) * b.from[0] + 2 * v * (1 - v) * cx + v * v * b.to[0];
      b.y = (1 - v) * (1 - v) * b.from[1] + 2 * v * (1 - v) * cy + v * v * b.to[1];
      b.s = mix(1, 0.05, u * 0.6 + 0.4 * easeOut(u));
      b.rot = b.spin * (u * 15 + 2 * v);
      return;
    }
    const br = Math.sin(clock / 700 + b.i * 1.7) * 0.5;
    b.y = PATH_Y;
    b.f = t > T.SEE + 200 + b.i * 90 || b.i % 2 === 0 ? 1 : -1;
    const up = ease(span(t, T.TRAP - 100 + b.i * 70, T.TRAP + 300 + b.i * 70));
    const kick = t >= b.firedAt ? Math.exp(-(t - b.firedAt) / 110) : 0;
    b.aim = mix(0.7, aimFrom(b.x, 1, [STOP_X, -26]) + Math.sin(clock / 400 + b.i) * 0.03, up) - 0.35 * kick;
    b.P = { ...stand(br), face: kills >= 2 ? 'alarm' : up > 0.5 ? 'menace' : 'cold', lean: -0.05 * kick };
    b.reach = BOYS_GUN[b.i] === PISTOL ? aimReach(b.aim, mix(0.3, 0.9, up), 0.8) : rifleHold(b.aim, mix(0.5, 0.75, up));
  }
  // One boy drawn: Larchfall's villager body with his gun; thrown, tumbling, shrunk about his middle.
  function boyBody(h, b, clock) {
    h.save();
    h.translate(b.x, b.y);
    if (b.hit) {
      h.scale(b.s, b.s);
      h.translate(0, -22);
      h.rotate(b.rot);
      h.translate(0, 22);
    }
    h.scale(b.f, 1);
    const P = b.hit ? { ...ST('tumble', 0), face: 'ko' } : b.P;
    folkBody(h, 'kboy' + b.i, BOY_LOOKS[b.i], 0, 'stand', noItem, { pose: P, hands: b.hit ? [[-8, -36], [12, -38]] : b.reach, gun: b.hit ? null : BOYS_GUN[b.i], draw: drawGun, aim: b.hit ? null : b.aim });
    h.restore();
  }
  // Your round: one boy, off into the sky (Nov 22, Adrian: no piercing; one shot and he's gone).
  function fire(b, first) {
    const y = youAt(S.t, S.clock);
    const m = muzzleOf(y.x, y.y, y.f, y.aim, y.reach, MUZ_L);
    tracer = { from: m, to: [b.x, b.y - 26], at: NOW };
    lastShot = NOW;
    flashAt = NOW;
    punchAt = NOW;
    play('snipe');
    play('hitbig');
    S.K.kick(first ? 0.4 : 0.3);
    stopMs = first ? 160 : 90;
    slowUntil = NOW + (first ? 900 : 450);
    S.bits.burst('puff', m[0], m[1], 4, { dir: y.f > 0 ? 0 : PI, spread: 0.8, v: 30, g: -10, life: 1300, s: 0.35, c: '#c8c2bc' });
    // Off to the frame's top right (the film is mirrored: world -x is the screen's right), far away, shrinking, yelling.
    const cm = S.camNow ?? { x: b.x, y: b.y - 60, z: 1.82 };
    const fx = DW * (0.8 + Math.random() * 0.14);
    const fy = DH * (0.12 + Math.random() * 0.1);
    Object.assign(b, { hit: true, hitAt: S.t, from: [b.x, b.y], to: [cm.x - (fx - DW / 2) / cm.z, cm.y + (fy - DH / 2) / cm.z], spin: Math.random() < 0.5 ? -1 : 1, s: 1, yell: YELLS[b.i] });
    S.bits.burst('snow', b.x, b.y - 2, 18, { dir: -PI / 2, spread: 1.6, v: 140, g: 340, life: 1200, floor: b.y, s: 0.9 });
    play('whoosh');
    kills++;
    if (first) {
      ph = 'fight';
      teachUntil = NOW + 2600;
    }
    if (kills === 3) bark('Ken’s boy', 'He doesn’t miss!', true);
    if (kills === 5) {
      ph = 'done';
      endAt = S.t;
    }
  }
  // "!" over a head: pops in big, settles, rises a little, fades (raid.js's).
  const bang = (g, x, y, u) => {
    if (u <= 0 || u >= 1) return;
    const a = Math.min(1, u / 0.06, (1 - u) / 0.25);
    const sc = 1 + 0.5 * Math.max(0, 1 - u / 0.12);
    g.save();
    g.translate(x, y - 6 * u);
    g.scale(sc, sc);
    g.globalAlpha = a;
    g.font = 'italic 900 15px Sora, system-ui, sans-serif';
    g.textAlign = 'center';
    g.lineWidth = 3;
    g.lineJoin = 'round';
    g.strokeStyle = '#050505';
    g.strokeText('!', 0, 0);
    g.fillStyle = '#f2e6c4';
    g.fillText('!', 0, 0);
    g.restore();
    g.globalAlpha = 1;
  };
  // The mountain's outside face over the tunnel's cutaway, baked once (with the morning's light), faded in as you walk away down the
  // stairs; its right edge feathered into the tunnel.
  const CV = [TN.MOUTH - 6, -380, -826 - (TN.MOUTH - 6), 500];
  function coverOf(px) {
    const key = px.toFixed(2);
    if (coverPic && key === coverKey) return coverPic;
    coverKey = key;
    const k = Math.min(px, PHONE ? 1.4 : 2);
    const c = canvas(Math.ceil(CV[2] * k), Math.ceil(CV[3] * k));
    const g = c.getContext('2d');
    g.setTransform(k, 0, 0, k, -CV[0] * k, -CV[1] * k);
    paintOutside(g);
    g.globalCompositeOperation = 'multiply';
    g.drawImage(oLight, OB[0], OB[1], OB[2], OB[3]);
    // The cave's mouth: a window cut through the face into the tunnel (you see its lit inside through it), the rock's thickness dark
    // round its far side and roof, the day's rim on its near lip.
    const hole = () => {
      g.beginPath();
      g.moveTo(TN.MOUTH - 4, TF);
      for (let y = TF; y >= -112; y -= 6) g.lineTo(TN.MOUTH - 3 - Math.sin(y / 9) * 2.5, y);
      g.quadraticCurveTo(TN.MOUTH + 6, -134, TN.MOUTH + 34, -140);
      g.quadraticCurveTo(TN.MOUTH + 66, -138, TN.MOUTH + 76, -104);
      for (let y = -104; y <= TF; y += 6) g.lineTo(TN.MOUTH + 76 + Math.sin(y / 7 + 1) * 3 + Math.sin(y / 3.1) * 1.2, y);
      g.closePath();
    };
    g.globalCompositeOperation = 'source-atop';
    hole();
    g.strokeStyle = 'rgba(8,8,12,.6)';
    g.lineWidth = 14;
    g.stroke();
    g.globalCompositeOperation = 'destination-out';
    hole();
    g.fill();
    g.globalCompositeOperation = 'source-over';
    line(g, 'rgba(255,214,186,.5)', 1.2, [[TN.MOUTH - 4, -100], [TN.MOUTH - 3, -116], [TN.MOUTH + 6, -132]]);
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = hgrad(g, CV[0] + CV[2] - 34, CV[0] + CV[2], [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]);
    g.fillRect(CV[0] + CV[2] - 34, CV[1], 34, CV[3]);
    g.globalCompositeOperation = 'source-over';
    return (coverPic = c);
  }

  // ---------- The camera ----------
  // [target, tau, hand]. Calm and talk: fixed framings (hand 0), changed by a slow spring move; handheld only in action.
  const cam = follower();
  function shot(t, y, now) {
    if (t < T.LAMP + 300) return [{ x: HOOK[0] - 2, y: HOOK[1] + tunnelY(HOOK[0]) + 6, z: 5.0 }, 900, 0.1];
    if (t < T.WALK + 500) return [{ x: 16, y: tunnelY(16) - 54, z: 3.1 }, 2600, 0.15];
    // The roof coming in behind you: the camera hangs back on it while you walk on.
    if (t > T.CAVE + 500 && t < T.CAVE + 2600) return [{ x: (y.x + CAVE_X) / 2, y: y.y - 52, z: 2.5 }, 1500, 0.4];
    // The car rolling off down the line: wide down the slope after it until it hits.
    if (t > T.SHOVE && t < T.SHOVE + 3800) return [{ x: Math.min(y.x - 60, (y.x + car.x) / 2 - 10), y: (y.y + tunnelY(car.x)) / 2 - 48, z: 2.3 }, 1600, 0.35];
    // The lantern guttering: close on your face in its failing light.
    if (t > T.GUTTER - 300 && t < T.GUTTER + 2100) return [{ x: y.x - 10, y: y.y - 34, z: 4.3 }, 1700, 0];
    if (t < T.SETDOWN - 600) return [{ x: y.x - 44, y: y.y - 50, z: 3.0 }, 1800, 0];
    // At the mouth: low, from inside, you dark against the day.
    if (t < T.EXIT - 300) return [{ x: TN.MOUTH + 70, y: -46, z: 2.7 }, 2400, 0];
    // Held to the hand-over (Dec 6: the crane out after it showed the old stairs for its last half second).
    if (t < T.OUT + OUT_END + 100) return [{ x: TN.MOUTH - 46, y: -40, z: 2.55 }, 2200, 0.12];
    // The reveal: a slow crane out over the valley before a word is said, then held for the line.
    if (t < T.S2 - 850) return [{ x: -1400, y: 30, z: 1.25 }, 4800, 0];
    // Down the stairs: fixed framings you walk through.
    if (t < T.S3 - 850) return [{ x: -1370, y: 116, z: 1.95 }, 2200, 0];
    if (t < T.SEE) return [{ x: -1560, y: 168, z: 2.4 }, 2200, 0];
    // The ambush: one wide framing of the whole trap (Nov 22), a punch in on each round; out over the valley at the end.
    const WIDE = { x: -1800, y: PATH_Y - 66, z: 1.82 };
    if (ph === 'done') return S.t - endAt < 2600 ? [WIDE, 1400, 0.1] : [{ x: -2060, y: 70, z: 1.15 }, 6000, 0];
    if (ph !== 'film') return [{ ...WIDE, z: WIDE.z + 0.14 * Math.exp(-(now - punchAt) / 180) }, ph === 'fight' ? 900 : 1400, ph === 'fight' ? 0.15 : 0];
    // "Now!": out wide on the whole trap as it springs.
    if (t > T.B3 - 100) return [WIDE, 1300, 0];
    if (t > T.B2 - 100) return [{ x: (STOP_X + LINE_X[0]) / 2 - 10, y: PATH_Y - 42, z: 2.15 }, 2000, 0];
    if (t > T.B1 - 100) return [{ x: LINE_X[0] + 6, y: PATH_Y - 36, z: 2.9 }, 1800, 0];
    // Coming off the stairs: over your shoulder, the patrol on his beat across the shelf.
    return [{ x: -1790, y: PATH_Y - 44, z: 2.0 }, 2200, 0];
  }

  return {
    frame(g, view, q, keys, now) {
      if (S.done) return 'play';
      // Handed over at the top of a frame, so the road fades up from the last full picture, not a cleared one.
      if (handOver) {
        S.finish();
        return 'play';
      }
      S.talkSkip = ph === 'film';
      const dt = S.begin(g, view, q, keys, now);
      if (dt < 0) return 'play';
      NOW = now;
      const pressed = keys & ~held;
      held = keys;
      // ---- Time ----
      const taught = ph === 'teachK' || ph === 'raise' || ph === 'teachJ';
      let want = taught ? 0 : now < slowUntil ? 0.3 : 1;
      speed += (want - speed) * Math.min(1, dt / (want < speed ? 60 : 300));
      let fdt = dt * speed;
      // A hit-stop on each one the round goes through.
      if (stopMs > 0) {
        stopMs -= dt;
        fdt = 0;
      }
      if (ph === 'film' && S.t >= T.WALK && S.t < T.SETDOWN) ph = 'walk';
      let tdt = fdt;
      if (ph === 'walk') {
        const auto = (S.t >= T.CAVE && S.t < T.CAVE + 1000) || (S.t >= T.PUSH && S.t < T.PUSH + PUSH_MS);
        const go = !!(keys & KEY.RIGHT);
        const d = walkOf(S.t).d;
        if (go || auto) {
          walkOn = true;
          movedOnce ||= go;
          stopD = (Math.floor(d / HALF) + 1) * HALF;
        } else if (walkOn && d >= stopD) walkOn = false;
        tdt = walkOn ? fdt : 0;
        idleMs = walkOn ? 0 : idleMs + dt;
      }
      if (DEV.hold && DEV.at) tdt = 0;
      S.t += tdt;
      if (ph === 'walk' && S.t >= T.SETDOWN) ph = 'film';
      S.clock += taught ? dt * 0.15 : fdt;
      const t = S.t;
      // Nov 30 (Adrian): the stairs and the five boys are gone; The Way Down is a road you play now (Larchfall's left end, larchmap.js
      // `WAY`). The film ends as you step out into the day; the road fades up from this frame. The stairs' code below is no longer reached.
      if (ph === 'film' && t >= T.OUT + OUT_END) handOver = true;
      S.bits.step(fdt);
      S.K.decay(dt);
      // ---- The beats ----
      cue('drip0', 300, () => play('drip'));
      // Dec 6 (Adrian: the tunnel its own music, then on into Larchfall's): The Old Line fades up out of the raid's black with the picture
      // and carries the lantern walk; Larchfall Lament crossfades in over 4 s as you step out into the day, and the road keeps it (it was
      // the Lament from the first step, Nov 22).
      if (t >= T.EXIT - 600) setSong('larch', 0, 4);
      else setSong('tunnel', 0, 3);
      cue('lamp', T.LAMP + 300, () => (play('chain'), play('cloth')));
      cue('put', T.PUT, () => play('clank'));
      cue('exit', T.EXIT - 600, () => (play('intoLight'), play('wind')));
      cue('out', T.OUT, () => play('gale'));
      cue('birds', T.OUT + 2200, () => play('chirp'));
      cue('stop', T.STOP, () => play('snowstep'));
      cue('see', T.SEE, () => play('sting'));
      cue('now', T.B3, () => (play('whistle'), play('rustle')));
      cue('hook', T.TRAP + 250, () => play('hookfly'));
      cue('hookbite', T.TRAP + 600, () => play('grapplebite'));
      // ---- The boys ----
      for (const b of boys) boyAt(b, t, S.clock);
      // Their guns up, the world stops: K raises the rifle; then J fires on the nearest.
      if (ph === 'film' && t >= T.FREEZE) {
        ph = 'teachK';
        play('heartbeat');
      }
      if (ph === 'teachK' && pressed & (PHONE ? KEY.SKILL | KEY.SHOOT : KEY.SKILL)) {
        ph = 'raise';
        raiseAt = now;
        play('cloth');
        play('rack');
      }
      if (ph === 'raise' && now - raiseAt > 900) {
        ph = 'teachJ';
        play('boltup');
        play('boltshut');
        play('laseron');
      }
      // The laser takes the nearest still standing.
      mark = ph === 'raise' || ph === 'teachJ' || ph === 'fight' ? (boys.find((b) => !b.hit) ?? null) : null;
      if (mark) {
        const f = mark.x > STOP_X ? 1 : -1;
        if (f !== youF) {
          youF = f;
          turnAt = now;
        }
        const aimT = aimFrom(STOP_X, youF, [mark.x, mark.y - 26 - PATH_Y]);
        aimNow += (aimT - aimNow) * Math.min(1, dt / 90);
      }
      if ((ph === 'teachJ' || ph === 'fight') && mark && now - lastShot > BOLT && pressed & KEY.SHOOT) fire(mark, ph === 'teachJ');
      if (ph === 'fight') {
        // They fire back, each now and then, and miss (no fail): snow kicked up round your boots, now and then a ricochet.
        for (const b of boys) {
          if (b.hit) continue;
          if (!b.next) b.next = t + 700 + b.i * 520;
          if (t < b.next) continue;
          b.firedAt = t;
          b.next = t + 1900 + Math.random() * 1600;
          const m = muzzleOf(b.x, b.y, 1, b.aim, b.reach, BOYS_GUN[b.i] === PISTOL ? 9 : MUZ_L);
          flashes.push({ x: m[0], y: m[1], at: now });
          if (flashes.length > 8) flashes.shift();
          play(BOYS_GUN[b.i] === SHOTGUN ? 'shotgun' : 'shot');
          S.bits.burst('snow', STOP_X + (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 18), PATH_Y - 1, 10, { dir: -PI / 2, spread: 1.2, v: 90, g: 340, life: 800, floor: PATH_Y, s: 0.7 });
          if (Math.random() < 0.35) play('ricochet');
        }
      }
      if (ph === 'done') {
        cue('dbolt', endAt + 700, () => (play('boltup'), play('casing')));
        cue('dbolt2', endAt + 1100, () => play('boltshut'));
        cue('last', endAt + 1600, () => bark(who, 'Ken’s next.', true));
        // The pines below the edge stir, and the birds go up out of the trees.
        cue('flock', endAt + 1300, () => {
          play('flock');
          for (let i = 0; i < 16; i++) birds.push({ x: -2240 - Math.random() * 260, y: PATH_Y + 60 + Math.random() * 80, vx: -40 + Math.random() * 110, vy: -70 - Math.random() * 60, ph: Math.random() * 6, s: 0.7 + Math.random() * 0.5 });
        });
        // Far below, the village's bell; then Ken's horn from his Rise.
        cue('toll', endAt + 3600, () => play('toll'));
        cue('horn', endAt + 6200, () => play('horn'));
        if (S.t - endAt > 10200) S.finish();
      }
      for (const b of birds) {
        const s = fdt / 1000;
        b.x += b.vx * s;
        b.y += b.vy * s + Math.sin(S.clock / 180 + b.ph) * 4 * s;
        b.vy -= 8 * s;
      }
      // ---- Life: drips, rats, bats, breath ----
      const y = youAt(t, S.clock);
      for (const [i, x] of DRIPS.entries()) {
        const period = 1400 + i * 230;
        const u = ((S.clock + i * 517) % period) / period;
        if (u < 0.02 && !S.fired.has(`d${i}${Math.floor(S.clock / period)}`)) {
          S.fired.add(`d${i}${Math.floor(S.clock / period)}`);
          S.bits.add({ k: 'drop', x, y: ceilAt(x) + 2 + tunnelY(x), vx: 0, vy: 0, g: 600, life: 900, floor: 6 + tunnelY(x), s: 0.6, c: 'rgba(190,210,230,.8)' });
          if (Math.abs(x - y.x) < 160) play('drip');
        }
      }
      // ---- The walk's beats (Nov 20, Adrian: not boring) ----
      // The roof coming in behind you: grit trickles, the timbers groan, then it comes down across the line. You don't look back.
      const caveY = ceilAt(CAVE_X) + tunnelY(CAVE_X);
      if (t > T.CAVE && t < T.CAVE + 900 && Math.random() < fdt / 70) S.bits.add({ k: 'drop', x: CAVE_X + (Math.random() - 0.5) * 30, y: caveY + 3, vx: 0, vy: 0, g: 500, life: 1200, floor: tunnelY(CAVE_X) + 2, s: 0.5, c: 'rgba(150,130,110,.8)' });
      cue('cavecreak', T.CAVE, () => (play('creak'), play('rumble')));
      cue('cave', T.CAVE + 900, () => {
        play('crash');
        play('cratefall');
        S.K.kick(0.45);
        for (let i = 0; i < 26; i++) {
          const x = CAVE_X + (Math.random() - 0.5) * 50;
          S.bits.add({ k: 'chip', x, y: caveY + 4 + Math.random() * 10, vx: (Math.random() - 0.5) * 60, vy: 40 + Math.random() * 80, vr: (Math.random() - 0.5) * 12, g: 900, life: 1600, floor: tunnelY(x) + 1, s: 1.2 + Math.random() * 1.6, c: Math.random() < 0.5 ? '#4a4440' : '#3a3634' });
        }
        S.bits.burst('puff', CAVE_X, tunnelY(CAVE_X) - 20, 14, { v: 70, g: -4, drag: 1.6, life: 3200, s: 2.2, w: 50, h: 40, dir: PI, spread: 2.4, c: '#4a423a' });
      });
      // The ore car: your shove, down the line, faster on the slope, sparks off its wheels, into the fallen set's rubble with a crash.
      cue('shove', T.SHOVE, () => {
        car.v = 70;
        play('grind');
        play('scrape');
      });
      if (t > T.SHOVE && !car.done) {
        const s = fdt / 1000;
        const k = tunnelK(car.x);
        car.v = Math.max(0, car.v + (900 * -k - 12) * s);
        car.x -= car.v * s;
        car.spin -= (car.v * s) / 4.4;
        car.rot += (Math.atan(k) - car.rot) * Math.min(1, s * 8);
        if (car.v > 80 && Math.random() < s * 14) S.bits.burst('spark', car.x + 14, tunnelY(car.x) - 1, 2, { v: 90, g: 300, life: 300, dir: 0.3, spread: 0.8 });
        if (car.x - 26 <= FALLEN + 28) {
          car.done = true;
          car.hitAt = t;
          play('crash');
          play('clank');
          S.K.kick(0.35);
          const hy = tunnelY(car.x - 26);
          for (let i = 0; i < 18; i++) S.bits.add({ k: 'chip', x: car.x - 20 + Math.random() * 30, y: hy - 26, vx: -60 - Math.random() * 120, vy: -120 - Math.random() * 100, vr: (Math.random() - 0.5) * 14, g: 800, life: 1800, floor: hy + 1, s: 0.8 + Math.random() * 1.2, c: Math.random() < 0.6 ? '#4a4038' : '#6a5a40' });
          S.bits.burst('puff', car.x - 24, hy - 10, 8, { v: 60, g: -4, drag: 1.8, life: 2600, s: 1.8, dir: PI, spread: 1.6, c: '#4a423a' });
        }
      }
      // Puddles: your boots through them.
      if (y.walkD != null && t < T.SETDOWN) {
        const n = Math.floor(y.walkD / 21);
        if (n !== stepN) {
          stepN = n;
          const pd = PUDDLES.find(([px, pw]) => Math.abs(y.x - px) < pw * 0.8);
          if (pd) {
            play('splash');
            S.bits.burst('drop', y.x - 4, y.y - 1, 6, { v: 60, g: 500, life: 500, dir: -PI / 2, spread: 1.6, floor: y.y + 1, s: 0.5, c: 'rgba(170,190,220,.8)' });
          }
        }
      }
      cue('gutter', T.GUTTER + 100, () => play('sizzle'));
      for (const r of rats) {
        if (!r.gone && y.x < r.x + 60) (r.gone = true), (r.v = -90 - Math.random() * 30), play('squeak');
        if (r.gone) r.x += (r.v * fdt) / 1000;
      }
      if (!batsOut.length && y.x < -640) {
        play('flap');
        for (let i = 0; i < 6; i++) batsOut.push({ x: -700 - i * 6, y: ceilAt(-700) + 6 + i * 2, vx: -150 - Math.random() * 60, vy: 10 + Math.random() * 14, ph: Math.random() * 6, t: 0 });
      }
      for (const b of batsOut) {
        b.t += fdt;
        b.x += (b.vx * fdt) / 1000;
        b.y += (Math.sin(b.t / 160 + b.ph) * 20 * fdt) / 1000 + (b.vy * fdt) / 1000;
      }
      breathT -= fdt;
      if (breathT <= 0) {
        breathT = 1500;
        breaths.push({ x: y.x - 8, y: y.y - 42, vx: -10, vy: -6, t: 0, life: 1600, r: 2.6 });
        if (t > T.STOP) for (const b of boys) if (!b.hit && b.vis && Math.random() < 0.5) breaths.push({ x: b.x + b.f * 8, y: b.y - 42, vx: 10, vy: -6, t: 0, life: 1500, r: 2.6 });
      }
      for (let i = breaths.length - 1; i >= 0; i--) {
        const p = breaths[i];
        p.t += fdt;
        p.x += (p.vx * fdt) / 1000;
        p.y += (p.vy * fdt) / 1000;
        if (p.t > p.life) breaths.splice(i, 1);
      }
      // ---- The picture ----
      const [target, tau, hand] = shot(t, y, now);
      const c = cam(target, tau, dt);
      S.camNow = c;
      const K = S.K;
      const px = Math.max(1.4, Math.min(PHONE ? 2.6 : 5, K.B.a * 1.8));
      bakeAll(px);
      tStatic ??= tunnelStatic();
      pool ??= poolSprite();
      oLight ??= outsideLight();
      // The mountain's face over the tunnel baked while you're down in the dark setting the lantern, not on the walk out.
      if (t > T.SETDOWN) coverOf(px);
      rays ??= raySprite();
      mist ??= mistSprite();
      const seen = K.seen(c);
      const outside = seen.l < TN.MOUTH;
      const inside = seen.r > TN.MOUTH - 40;
      // How far the mountain's outside face has closed over the tunnel behind you (Nov 22, Adrian: no cut at the mouth).
      const cov = ease(clamp01((TN.MOUTH + 10 - y.x) / 60));
      const R = Math.max(1.6, Math.min(PHONE ? 2.6 : 4, K.B.a * c.z));
      // The lantern: its flame (guttering in the dark stretch), where it is, and the tunnel's light map with its pool and the sets'
      // shadows (made once a frame, after your body says where your hand is).
      const gut = 1 - 0.8 * bump(span(t, T.GUTTER, T.GUTTER + 1500)) * (0.7 + 0.3 * Math.sin(S.clock / 37));
      const fl = (0.92 + 0.05 * Math.sin(S.clock / 70) + 0.03 * Math.sin(S.clock / 23)) * gut;
      let lp = y.lamp === 'hook' ? [HOOK[0], HOOK[1] + tunnelY(HOOK[0])] : y.lamp === 'down' ? [TN.MOUTH + 22, -10 + tunnelY(TN.MOUTH + 22)] : null;
      let built = false;
      const buildWork = () => {
        if (built) return;
        built = true;
        work ??= canvas(tStatic.width, tStatic.height);
        const w = work.getContext('2d');
        w.globalCompositeOperation = 'source-over';
        w.globalAlpha = 1;
        w.drawImage(tStatic, 0, 0);
        if (!lp) return;
        // The map is the tunnel's own (unsheared), so the pool goes where the lantern is on it.
        const ly = lp[1] - (lp[0] > TN.MOUTH ? tunnelY(lp[0]) : 0);
        w.globalCompositeOperation = 'lighter';
        w.globalAlpha = Math.min(1, fl);
        const RR = 175;
        w.drawImage(pool, (lp[0] - RR - LB[0]) * LK, (ly + 4 - RR - LB[1]) * LK, RR * 2 * LK, RR * 2 * LK);
        w.globalAlpha = 0.55 * Math.min(1, fl);
        w.drawImage(pool, (lp[0] - 62 - LB[0]) * LK, (ly + 4 - 62 - LB[1]) * LK, 124 * LK, 124 * LK);
        w.globalAlpha = 1;
        w.globalCompositeOperation = 'source-over';
        // Each set's post throws its shadow across the wall behind it, swinging round as the lantern goes past.
        for (const sx of SETS) {
          const d = sx - lp[0];
          const k = 1 - Math.abs(d) / 170;
          if (k <= 0) continue;
          const cx = sx + d * 0.9;
          const ww = 8 + Math.abs(d) * 0.07;
          w.fillStyle = `rgba(20,22,34,${(0.72 * k * Math.min(1, fl)).toFixed(3)})`;
          w.fillRect((cx - ww / 2 - LB[0]) * LK, (ceilAt(sx) - LB[1]) * LK, ww * LK, -ceilAt(sx) * LK);
        }
      };
      // You, on a layer of your own lit by whichever light you're in, with its rim: the lantern's inside, the low sun's out.
      const hIn = y.x > TN.MOUTH - 6;
      const boxY = [y.x - 70, y.y - 112, 140, 128];
      prepFig(figYou, boxY, R, (h) => {
        const rig = hero(h, y.x, y.y, { f: y.f, P: y.P, walkD: y.walkD, aim: y.aim, reach: y.reach, face: 'cold', st: y.st, gun: y.gun ?? null }, S.clock);
        if (y.lamp === 'hand' && rig) {
          const e = rig.nearArm.e;
          lp = [y.x + y.f * e[0], y.y + e[1] + 1];
        }
      }, (h) => {
        h.globalCompositeOperation = 'multiply';
        if (hIn) {
          buildWork();
          inTunnel(h, { l: boxY[0] - 20, r: boxY[0] + boxY[2] + 20 }, () => h.drawImage(work, LB[0], LB[1], LB[2], LB[3]));
        } else h.drawImage(oLight, OB[0], OB[1], OB[2], OB[3]);
        h.globalCompositeOperation = 'source-over';
      });
      if (hIn) rimOn(figYou, R, -1, -0.15, '255,176,96', lp ? 0.3 * Math.min(1, fl) : 0);
      else rimOn(figYou, R, -1, -0.4, '255,204,166', 0.24);
      if (inside) buildWork();
      // The boys, each on his layer under the morning's light, the sun's rim on their backs; a thrown one at the end of his flight goes
      // out in a glint (and a ding).
      for (const b of boys) {
        if (b.hit && !b.gone && S.t - b.hitAt >= FLY_MS) {
          b.gone = true;
          twinkles.push({ x: b.x, y: b.y - 22 * b.s, at: now });
          play('ding');
          play('glint');
        }
        b.vis = outside && !b.gone && b.x > seen.l - 90 && b.x < seen.r + 90;
        if (!b.vis) continue;
        const F = figBoy[b.i];
        // Tight round a standing boy (Nov 20: bodies' layers were most of the shot's pixels), shrinking with a thrown one.
        const k = Math.max(0.1, b.s);
        const bb = b.hit ? [b.x - 62 * k, b.y - 84 * k, 124 * k, 124 * k] : [b.x - 52, b.y - 100, 104, 108];
        prepFig(F, bb, R, (h) => boyBody(h, b, S.clock), (h) => {
          h.globalCompositeOperation = 'multiply';
          h.drawImage(oLight, OB[0], OB[1], OB[2], OB[3]);
          h.globalCompositeOperation = 'source-over';
        });
        rimOn(F, R, -1, -0.4, '255,204,166', 0.24);
      }
      // The day behind it all: the far picture (mirrored with the film), the sun's rays and mist over the valley, behind the world.
      let sun = null;
      if (outside) {
        K.frameSpace(g);
        const far = farOf(view, q);
        const ox = -80 - (c.x + 1300) * 0.04;
        const oy = -60 - (c.y - 60) * 0.06;
        g.save();
        g.translate(DW, 0);
        g.scale(-1, 1);
        g.drawImage(far, ox, oy, DW + 160, DH + 120);
        g.restore();
        sun = [DW - (ox + SUN[0] * (DW + 160)), oy + SUN[1] * (DH + 120)];
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 4; i++) {
          g.save();
          g.translate(sun[0], sun[1]);
          g.rotate(0.93 + (i - 1.5) * 0.2 + Math.sin(S.clock / 5000 + i * 1.7) * 0.03);
          g.globalAlpha = 0.045 + 0.02 * Math.sin(S.clock / 3100 + i);
          g.drawImage(rays, -40 - i * 10, 0, 80 + i * 20, 760);
          g.restore();
        }
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
        for (let i = 0; i < 4; i++) {
          const yy = oy + (0.7 + i * 0.055) * (DH + 120);
          const span2 = DW + 700;
          const xx = ((((S.clock * (0.004 + i * 0.002) + i * 300) % span2) + span2) % span2) - 700;
          g.globalAlpha = 0.17 - i * 0.025;
          g.drawImage(mist, xx, yy - 30, 720, 70);
          g.drawImage(mist, xx + 700, yy - 26, 720, 70);
        }
        g.globalAlpha = 1;
      }
      // The whole film mirrored on screen (Adrian, Nov 20: you walk left to right through the tunnel). The world stays built right to left;
      // a mirrored body is the same body facing the other way, and nothing in it is lettered.
      K.camera(g, { ...c, x: -c.x, roll: -(c.roll ?? 0) }, S.clock, hand);
      g.scale(-1, 1);
      const outClip = () => {
        g.beginPath();
        g.rect(OB[0], OB[1], TN.MOUTH - 2 - OB[0], OB[3]);
        g.clip();
      };
      if (outside) {
        drawChunks(g, outPic, seen);
        drawPosts(g, seen, S.clock);
        g.save();
        outClip();
        g.globalCompositeOperation = 'multiply';
        g.drawImage(oLight, OB[0], OB[1], OB[2], OB[3]);
        g.globalCompositeOperation = 'source-over';
        // Long shadows across the snow, away from the sun.
        if (!hIn) snowShadow(g, figYou, y.x, y.y, 0.32);
        for (const b of boys) if (b.vis && Math.abs(b.y - PATH_Y) < 2 && Math.abs(b.rot) < 0.4) snowShadow(g, figBoy[b.i], b.x, PATH_Y, 0.32);
        g.restore();
      }
      if (inside) {
        g.save();
        g.beginPath();
        g.rect(TN.MOUTH - 2, -400, TN.R - TN.MOUTH + 200, 900);
        g.clip();
        inTunnel(g, seen, () => drawChunks(g, chunks, seen));
        // The ore car (sent down the line by you, tipped into the rubble at the end), the roof's heap behind you, the rats.
        const tip = car.done ? easeOut(span(t, car.hitAt, car.hitAt + 380)) : 0;
        drawOreCar(g, car.x - 4 * tip, tunnelY(car.x) - 3 * bump(tip), car.rot - 0.42 * tip, car.spin);
        drawHeap(g, ease(span(t, T.CAVE + 900, T.CAVE + 1500)));
        for (const r of rats) if (r.x > TN.MOUTH) rat(g, r.x, 1 + tunnelY(r.x), r.gone ? -1 : 1, S.clock);
        g.globalCompositeOperation = 'multiply';
        inTunnel(g, seen, () => g.drawImage(work, LB[0], LB[1], LB[2], LB[3]));
        g.globalCompositeOperation = 'source-over';
        // Your shadow up the wall behind you, grown by the lantern; the flame lying on the puddles.
        if (hIn && lp) wallShade(g, figYou, lp[0], lp[1], 0.3 * Math.min(1, fl));
        if (lp) {
          for (const [px2, pw] of PUDDLES) {
            const d = Math.abs(px2 - lp[0]);
            if (d > 240) continue;
            const a = (1 - d / 240) * 0.5 * Math.min(1, fl);
            const wy = tunnelY(px2) + 5;
            light(g, '255,196,120', px2 + (px2 - lp[0]) * 0.08, wy, pw * 0.45, a * 0.5, 1.1);
            light(g, '255,226,170', px2 + (px2 - lp[0]) * 0.08, wy, 2.6, a, 1);
          }
        }
        g.restore();
        drawMouth(g);
        if (cov > 0.01) {
          g.globalAlpha = cov;
          g.drawImage(coverOf(px), CV[0], CV[1], CV[2], CV[3]);
          g.globalAlpha = 1;
        }
      }
      // The bodies, lit; the lantern over them, untouched by any light but its own.
      for (const b of boys) if (b.vis) putFig(g, figBoy[b.i]);
      putFig(g, figYou);
      if (outside) {
        // "!" over each as they see you, one after the other; their muzzle flashes.
        for (const b of boys) if (!b.hit) bang(g, b.x, b.y - 64, span(t, T.SEE + b.i * 90, T.SEE + 1200 + b.i * 90));
        for (const f2 of flashes) if (now - f2.at < 90) light(g, '255,220,150', f2.x, f2.y, 14, 1 - (now - f2.at) / 90);
      }
      if (lp) lantern(g, lp[0], lp[1], S.clock, gut);
      if (lp) {
        glow(g, '255,190,110', lp[0], lp[1] + 4.8, 28 * fl, 0.42);
        light(g, '255,220,160', lp[0], lp[1] + 4.8, 6 * fl, 0.8);
        for (let i = 0; i < 12; i++) {
          const u = (S.clock / 5200 + i / 12) % 1;
          const mx = lp[0] + Math.sin(i * 2.7 + S.clock / 1900) * 34;
          const my = lp[1] - 20 + Math.cos(i * 1.9 + S.clock / 2300) * 24 - u * 10;
          oval(g, `rgba(255,224,180,${(0.5 * bump(u)).toFixed(3)})`, mx, my, 0.5, 0.5);
        }
      }
      if (inside) {
        glow(g, '255,248,232', TN.MOUTH - 30, -50, 96, 0.6, 74);
        inTunnel(g, seen, () => {
          // The low sun reaching in at the mouth: soft beams along the floor, fading into the dark.
          g.save();
          g.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 3; i++) {
            g.save();
            g.translate(TN.MOUTH - 4, -84 + i * 24);
            g.rotate(-1.38 + i * 0.08);
            g.globalAlpha = 0.08 + 0.025 * Math.sin(S.clock / 1600 + i);
            g.drawImage(rays, -26 - i * 8, 0, 52 + i * 16, 300);
            g.restore();
          }
          g.restore();
        });
        for (const b of batsOut) if (b.x > TN.MOUTH - 300) bat(g, b.x, b.y + tunnelY(b.x), b.t / 50 + b.ph, 0.9);
      }
      if (outside) {
        // The stairs' old rope rail along their outer edge, in front of you.
        for (let i = 2; i < NST; i += 4) {
          const x = ST0[0] - i * SW - 6;
          const yy = i * SH + SH + 6;
          line(g, '#1e1814', 1.8, [[x, yy], [x, yy - 22]]);
          oval(g, 'rgba(250,246,244,.95)', x, yy - 22.5, 1.6, 0.9);
          const nx = ST0[0] - (i + 4) * SW - 6;
          const ny = Math.min(PATH_Y, (i + 4) * SH + SH) + 6;
          if (i + 4 < NST + 2) {
            g.strokeStyle = '#2a2018';
            g.lineWidth = 0.8;
            g.beginPath();
            g.moveTo(x, yy - 20);
            g.quadraticCurveTo((x + nx) / 2, (yy + ny) / 2 - 14, nx, ny - 20);
            g.stroke();
          }
        }
        // Birds up out of the pines.
        g.strokeStyle = '#141a26';
        g.lineWidth = 0.9;
        for (const b of birds) {
          const f = Math.sin(S.clock / 70 + b.ph) * 2.4 * b.s;
          g.beginPath();
          g.moveTo(b.x - 4 * b.s, b.y - f);
          g.lineTo(b.x, b.y);
          g.lineTo(b.x + 4 * b.s, b.y - f);
          g.stroke();
        }
      }
      // Your round: a hot streak to him, gone in a blink; the flash at the muzzle.
      if (tracer && now - tracer.at < 160) {
        const a = 1 - (now - tracer.at) / 160;
        line(g, `rgba(255,248,226,${(0.9 * a).toFixed(3)})`, 1, [tracer.from, tracer.to]);
        light(g, '255,220,160', tracer.to[0], tracer.to[1], 8, 0.8 * a);
      }
      if (now - lastShot < 120) {
        const m = muzzleOf(y.x, y.y, y.f, y.aim, y.reach, MUZ_L);
        light(g, '255,230,170', m[0], m[1], 30, 1);
      }
      // The laser on whoever it has found.
      if (y.gun && mark && !mark.hit && (ph === 'teachJ' || ph === 'fight') && now - turnAt > 200) {
        const m = muzzleOf(y.x, y.y, y.f, y.aim, y.reach, MUZ_L);
        const dot = [mark.x + mark.f * 2, mark.y - 26 + Math.sin(S.clock / 210) * 0.4];
        // Dec 12 (Adrian): straight out of your barrel; the dot only where it meets him.
        const [ex, ey, hit] = laserRay(m, [Math.cos(y.aim) * Math.sign(y.f || 1), Math.sin(y.aim)], [[dot[0], dot[1], 12]]);
        line(g, 'rgba(255,60,50,.4)', 0.5, [m, [ex, ey]]);
        if (hit) light(g, '255,70,60', ex, ey, 3.6, 0.85);
      }
      // A thrown one's glint, way up, as he's gone.
      for (const w of twinkles) {
        const u = (now - w.at) / 650;
        if (u >= 1) continue;
        const a = bump(u);
        line(g, `rgba(255,250,236,${a.toFixed(3)})`, 0.8, [[w.x - 11, w.y], [w.x + 11, w.y]]);
        line(g, `rgba(255,250,236,${a.toFixed(3)})`, 0.8, [[w.x, w.y - 11], [w.x, w.y + 11]]);
        light(g, '255,240,210', w.x, w.y, 6, 0.9 * a);
      }
      S.bits.draw(g);
      for (const p of breaths) {
        const u = p.t / p.life;
        glow(g, '230,226,226', p.x, p.y, p.r * (0.7 + u * 2.6), 0.22 * Math.min(1, u * 5) * (1 - u), p.r * (0.5 + u * 1.9));
      }
      // The near ground in front of it all, a little faster than the world.
      if (outside && frontPic) {
        g.save();
        outClip();
        g.drawImage(frontPic, FRONT.x0 - (c.x + 1500) * 0.32, FRONT.top - (c.y - 120) * 0.12, FRONT.x1 - FRONT.x0, 380);
        g.restore();
      }
      // Snow in the air outside (far flakes and a few big soft near ones), the lens catching the sun in the wide shots.
      if (outside) {
        K.frameSpace(g);
        g.fillStyle = 'rgba(250,252,255,.7)';
        for (let i = 0; i < 70; i++) {
          const fx = (i * 0.618034) % 1;
          const fy = (i * 0.414214 + 0.17) % 1;
          const kk = 0.6 + ((i * 0.37) % 1) * 0.8;
          const x = (((fx * DW - S.clock * 0.012 * kk + Math.sin(S.clock / 900 + i) * 12) % DW) + DW) % DW;
          const yy = (fy * DH + S.clock * 0.03 * kk) % DH;
          g.fillRect(x, yy, 1.4 * kk, 1.4 * kk);
        }
        for (let i = 0; i < 9; i++) {
          const fx = (i * 0.7548 + 0.31) % 1;
          const fy = (i * 0.5698 + 0.07) % 1;
          const x = (((fx * DW - S.clock * 0.03 + Math.sin(S.clock / 1300 + i) * 30) % DW) + DW) % DW;
          const yy = (fy * DH + S.clock * 0.07) % DH;
          glow(g, '250,252,255', x, yy, 3.2, 0.35);
        }
        const open = clamp01((2.4 - c.z) / 1.0) * clamp01(1 - Math.abs(sun[0] - DW / 2) / (DW * 0.9));
        if (open > 0.02 && t > T.EXIT) {
          const vx = DW / 2 - sun[0];
          const vy = DH / 2 - sun[1];
          for (const [u, rr, a, col] of [[0.45, 18, 0.05, '255,214,170'], [0.85, 7, 0.07, '255,236,200'], [1.25, 34, 0.035, '170,200,255'], [1.6, 12, 0.05, '255,200,150']]) light(g, col, sun[0] + vx * u, sun[1] + vy * u, rr, a * open);
          light(g, '255,226,190', sun[0], sun[1], 280, 0.05 * open, 3);
        }
      }
      // Walking out into the day: the eye's glare, then the morning settling in as your eyes get used to it; black at the start and end.
      const flare = 0.42 * ease(span(t, T.EXIT - 700, T.EXIT - 50)) * (1 - ease(span(t, T.EXIT - 50, T.OUT + 1700)));
      const black = Math.max(how === 'skip' ? 0 : 1 - span(t, 0, 900), ph === 'done' ? span(S.t - endAt, 8800, 10100) : 0);
      const flash = 0.3 * (1 - clamp01((now - flashAt) / 200));
      K.post(g, view, { black, bars: 1, vig: inside && !outside ? 1 : 0.75, grain: 0.05, flash: Math.max(flash, flare), flashRgb: flare > flash ? '255,248,236' : '255,240,220', tint: inside && !outside ? 'rgba(30,20,14,.08)' : 'rgba(255,214,186,.035)' });
      // Not under the lesson's prompts, nor after ("Take him!" sat behind them).
      if (ph === 'film' || ph === 'walk') for (const s of subs) if (t >= s.at && t < s.at + s.dur) subtitle(g, view, s.who, s.text, t - s.at, s.dur);
      if (ph === 'walk' && (!movedOnce || idleMs > 3000)) prompt(g, view, PHONE ? [['', 'Hold to walk']] : [['D', 'Walk']], Math.min(1, (movedOnce ? idleMs - 3000 : S.t - T.WALK + 400) / 400));
      for (const s2 of barks) if (S.t >= s2.at && S.t < s2.at + s2.dur) subtitle(g, view, s2.who, s2.text, S.t - s2.at, s2.dur);
      // Each thrown one's yell over him as he goes, in frame space (the film is mirrored, so x flips).
      K.frameSpace(g);
      for (const b of boys) {
        const age = b.hit ? S.t - b.hitAt : -1;
        const life = FLY_MS + 600;
        if (age < 60 || age > life) continue;
        const p = K.toFrame(c, b.x, b.y - 70 * Math.max(0.3, b.s));
        drawBubble(g, b.yell, 'Ken’s boy', DW - p[0], p[1], { l: 0, t: 0, w: DW, h: DH }, Math.min(1, (age - 60) / 120, (life - age) / 250), age);
      }
      // The lesson (Nov 22, Adrian: K, then J; how strong it is).
      if (ph === 'teachK') prompt(g, view, PHONE ? [['', 'Tap Long Shot: raise the rifle']] : [['K', 'Raise the rifle']]);
      if (ph === 'teachJ') prompt(g, view, PHONE ? [['', 'Tap shoot: fire']] : [['J', 'Fire']]);
      if (ph === 'fight' && now < teachUntil) prompt(g, view, [['', 'One round. One man.']], Math.min(1, (teachUntil - now) / 400));
      else if (ph === 'fight' && kills < 3) prompt(g, view, PHONE ? [['', 'Tap shoot: the laser finds the closest']] : [['J', 'Fire: the laser finds the closest']], 0.85);
      return 'play';
    },
    // Skip lands on the next part you play: the tunnel's walk, then the ambush's lesson; after the last one it ends.
    // The dev name (Nov 22, Adrian) can skip more: the tunnel's walk to you leaving it, then the walk down the stairs to the patrol.
    skip() {
      const dev = String(name || '').toLowerCase() === 'parcore';
      if (ph === 'walk') {
        S.t = quiet = T.SETDOWN;
        ph = 'film';
      } else if (ph === 'film') {
        S.t = Math.max(S.t, S.t < T.WALK ? T.WALK : dev && S.t < T.SEE ? T.SEE : T.FREEZE);
        quiet = S.t;
      } else if (ph === 'done') S.finish();
    },
    playing: () => ph === 'walk' || ph === 'teachK' || ph === 'raise' || ph === 'teachJ' || ph === 'fight',
    pad: () => ph === 'walk' || ph === 'teachK' || ph === 'teachJ' || ph === 'fight',
    holdMoves: () => ph === 'walk',
    // K is the lesson's key here, not Skip's (client.js).
    usesK: () => ph === 'teachK' || ph === 'raise',
    peek: () => ({ ph, kills, t: Math.round(S.t), boys: boys.map((b) => [Math.round(b.x), Math.round(b.y), b.hit ? (b.gone ? 'GONE' : 'FLY') : '-', b.s.toFixed(2)]) }),
    close() {},
  };
}
