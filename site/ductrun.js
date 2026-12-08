// Area 18's duct (Dec 7, Adrian: "add the vent itself now, similar to Area 2"; his picks: about 15 s, William's cat in it "animated
// well", it leads down into the Drive Room, the duct breaks loose under you, "the falling looks great and epic", epic landing poses).
// Played after the store bay's climb-in (ventin.js), in its black. Mine, unseen: every beat, timing, pose, shot and sound below.
//
//  CRAWL  black but the duct: D crawls (a phone: hold anywhere), A backs up. A drive shaft crosses the duct, its cam sweeping down to
//         the floor once a turn: go between its sweeps or it shoves you back. Past the grate William's white cat is washing a paw; it
//         sees you, bristles, and bolts down the duct out of sight (Dec 7, Adrian: the cat only once).
//  PEEK   a grate in the floor: the camera dips through it onto gear 1 turning in its pit, the Drive Room's fire past it, and rises back.
//  SLIDE  the duct leaves the ceiling and crosses the open engine hall on hangers; it tips down, the floor is oily, you slide.
//  BREAK  the cat is cornered at the end of the last length, turned on you. The hangers groan; the far hanger snaps and you both
//         fall (Adrian): the cat thrown off, rolled belly up, twisting back over, legs spread, onto its feet on the deck and away out of
//         the room; you get your feet under you and ride the length down, boots spitting sparks, kick off its end, a front flip over the
//         hall in slow motion, a three-point landing on the deck that rings the plate. The length tears off and crashes into the gear
//         pit behind you; you don't look. You stand and look up at where you came from. The camera
//         pulls back over the whole room moving, black, and the road goes on.
import { audioReady, play, playAt, setSongLevel } from './audio.js';
import { KEY } from './sim.js';
import { STATES, stand, O } from './sniper.js';
import { hero } from './climb.js';
import { crawlPose, crawlHands, mixPose } from './vent.js';
import { paintCat, mixCat, CAT_SIT, CAT_STAND, CAT_STARTLE, CAT_GROOM, CAT_GLANCE } from './servers.js';
import { DUCT_DZ, roomVY, yAt } from './depth.js';
import { PHONE, TAU, GRAIN, canvas, clamp01, ease, easeIO, easeIn, filmKit, glow, line, makeBits, mix, oval, prompt, seeded, span, vgrad, INK, ffRate } from './film.js';
import { DECK, OPEN, ROOF, GRATE, GEARS, CABLES, bakeDrive, cableEnd, drawDriveBack, drawDriveFront, lightDrive } from './driveroom.js';

const ST = (name, i) => STATES[name][1](i);
const DUCT_H = 40;
const CRAWL_V = 92;
// The floor: flat to SLOPE[0], down DROP to SLOPE[1], flat after. The last length hangs from HINGE to FAR; the stub goes on to STUB.
const SLOPE = [800, 900];
const DROP = 44;
const HINGE = 940;
const LEN = 160;
const FAR = HINGE + LEN;
const STUB = 1190;
// The cam shaft: its middle, how far down its lobe reaches, a turn.
const CAM = { x: 280, y: -27, lobe: 25, T: 1500, shut: 0.72 };
// Where the peek starts, and where the break does.
const PEEK_AT = 425;
const CAT_X = 640;
const BREAK_AT = HINGE + 14;
// The length's swing when the far hanger goes (rad), the kick off its end (units/s), gravity.
const SWING = 0.91;
const KICK = [215, -195];
const G = 900;
const LAND_X_MIN = 1060;
const dfl = (x) => (x <= SLOPE[0] ? 0 : x >= SLOPE[1] ? DROP : DROP * easeIO((x - SLOPE[0]) / (SLOPE[1] - SLOPE[0])));
const DVY = roomVY(0);

// ---------- The duct, baked ----------
const DBOX = [-140, ROOF - 10, STUB + 60 + 140, DROP + 40 - ROOF];
function bakeDuct(px) {
  const k = Math.min(px, 4400 / DBOX[2]);
  const c = canvas(DBOX[2] * k, DBOX[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-DBOX[0], -DBOX[1]);
  const r = seeded(1818);
  // The store bay's wall in section at the mouth: brick, the bay's warm dark past it.
  g.fillStyle = '#0d0907';
  g.fillRect(-60, -DUCT_H - 70, 30, DUCT_H + 140);
  for (let y = -DUCT_H - 70; y < 70; y += 7) line(g, 'rgba(255,200,150,.06)', 0.6, [[-60, y], [-30, y]]);
  g.fillStyle = '#020203';
  g.fillRect(-60, -DUCT_H - 1, 30, DUCT_H + 6);
  // The duct's far wall seen from inside, from the mouth to the stub: black iron sheet, soot, seams with rivet rows, oil run down them.
  const x0 = -60;
  const xs = [];
  for (let x = x0; x <= STUB; x += 4) if (x < HINGE || x > FAR) xs.push(x);
  const strip = (x) => {
    const y = dfl(x);
    g.fillStyle = vgrad(g, y - DUCT_H, y, [[0, '#08090a'], [0.5, '#16171a'], [0.85, '#1e2024'], [1, '#101113']]);
    g.fillRect(x, y - DUCT_H, 4.5, DUCT_H);
  };
  xs.forEach(strip);
  for (let x = x0 + 30; x < STUB; x += 52) {
    if (x > HINGE - 4 && x < FAR + 4) continue;
    const y = dfl(x);
    line(g, 'rgba(0,0,0,.7)', 1.4, [[x, y - DUCT_H], [x, y]]);
    line(g, 'rgba(170,160,140,.1)', 0.6, [[x + 1.4, y - DUCT_H], [x + 1.4, y]]);
    for (let yy = y - DUCT_H + 4; yy < y; yy += 6) oval(g, 'rgba(160,150,130,.22)', x + 3.2, yy, 0.7, 0.7);
    g.fillStyle = vgrad(g, y - DUCT_H + 2, y - 4, [[0, 'rgba(30,22,12,.6)'], [1, 'rgba(30,22,12,0)']]);
    g.fillRect(x + 1, y - DUCT_H + 2, 2 + r() * 2, DUCT_H - 6);
  }
  for (let i = 0; i < 120; i++) {
    const x = x0 + r() * (STUB - x0);
    if (x > HINGE && x < FAR) continue;
    oval(g, r() < 0.6 ? 'rgba(0,0,0,.3)' : 'rgba(110,90,60,.08)', x, dfl(x) - 6 - r() * (DUCT_H - 10), 3 + r() * 10, 1.5 + r() * 3);
  }
  // The cam shaft's hole in the far wall: its bearing collar.
  oval(g, '#2a2c31', CAM.x, CAM.y, 12, 12);
  oval(g, '#050506', CAM.x, CAM.y, 9, 9);
  // The top plate and the floor plate's underside, in section: thick black iron lines following the floor.
  const edge = (dy, w, col) => {
    g.strokeStyle = col;
    g.lineWidth = w;
    for (const [a, b] of [[x0, HINGE], [FAR, STUB]]) {
      g.beginPath();
      for (let x = a; x <= b; x += 4) {
        const y = dfl(x) + dy;
        x === a ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke();
    }
  };
  edge(-DUCT_H - 2, 4, '#1a1b1f');
  edge(-DUCT_H - 4, 1, 'rgba(200,180,140,.18)');
  edge(DUCT_DZ + 2, 3.5, '#0c0d0f');
  // The floor's top in 2.5D (thin, DUCT_DZ each way; Adrian Nov 22): soot black, a worn track down the middle, oil sheen on the slope,
  // a seam at each joint. The grate is cut in it.
  const band = (a, b, z0, z1, col) => {
    g.beginPath();
    for (let x = a; x <= b; x += 4) g.lineTo(x, yAt(dfl(x), z0, DVY));
    for (let x = b; x >= a; x -= 4) g.lineTo(x, yAt(dfl(x), z1, DVY));
    g.closePath();
    g.fillStyle = col;
    g.fill();
  };
  for (const [a, b] of [[x0, GRATE[0]], [GRATE[1], HINGE], [FAR, STUB]]) {
    band(a, b, DUCT_DZ, -DUCT_DZ, '#25272c');
    band(a, b, DUCT_DZ, DUCT_DZ - 2.5, 'rgba(0,0,0,.45)');
    band(a, b, 1.6, -1.6, 'rgba(0,0,0,.14)');
    band(a, b, -DUCT_DZ + 1.2, -DUCT_DZ, 'rgba(190,180,160,.32)');
  }
  band(SLOPE[0] - 40, HINGE, 2.4, -2.4, 'rgba(150,130,90,.22)');
  band(SLOPE[0] - 10, SLOPE[1] + 20, 1, -1, 'rgba(230,210,160,.25)');
  for (let x = x0 + 30; x < STUB; x += 52) {
    if ((x > GRATE[0] - 4 && x < GRATE[1] + 4) || (x > HINGE - 4 && x < FAR + 4)) continue;
    const y = dfl(x);
    line(g, 'rgba(0,0,0,.6)', 1, [[x, yAt(y, DUCT_DZ, DVY)], [x, yAt(y, -DUCT_DZ, DVY)]]);
  }
  // The grate: bars across, black under, the pit's warmth coming up between them.
  {
    const [a, b] = GRATE;
    const gb = yAt(0, DUCT_DZ - 0.8, DVY);
    const gf = yAt(0, -DUCT_DZ + 0.8, DVY);
    g.fillStyle = 'rgba(255,150,80,.45)';
    g.fillRect(a, gb, b - a, gf - gb);
    for (let x = a + 3; x < b; x += 6) line(g, '#1a1b1f', 2.2, [[x, gb - 0.5], [x, gf + 0.5]]);
    line(g, '#2e3035', 1.6, [[a, gb], [b, gb]]);
    line(g, '#2e3035', 1.6, [[a, gf], [b, gf]]);
    // And down through it, the slab's hole: nothing baked there, the gear shows from below.
    g.clearRect(a + 1, gf + 2, b - a - 2, 4);
  }
  // Out over the open hall: the hangers up to the trusses (the far one, at FAR, is drawn live: it snaps).
  for (const hx of [OPEN + 40, HINGE + 2, STUB - 10]) {
    line(g, '#0d0e10', 2.4, [[hx, ROOF + 30], [hx, dfl(hx) - DUCT_H - 3]]);
    line(g, 'rgba(200,180,140,.15)', 0.6, [[hx + 1, ROOF + 30], [hx + 1, dfl(hx) - DUCT_H - 3]]);
    oval(g, '#2a2c31', hx, dfl(hx) - DUCT_H - 3, 3, 2);
  }
  // The stub's end: it turns up into the roof in an elbow.
  {
    const y = DROP;
    g.fillStyle = '#121316';
    g.beginPath();
    g.moveTo(STUB, y + 4);
    g.quadraticCurveTo(STUB + 46, y + 4, STUB + 46, y - 44);
    g.lineTo(STUB + 46, ROOF + 30);
    g.lineTo(STUB + 2, ROOF + 30);
    g.lineTo(STUB + 2, y - DUCT_H);
    g.closePath();
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.stroke();
    for (let yy = y - 60; yy > ROOF + 40; yy -= 52) line(g, 'rgba(0,0,0,.6)', 1.2, [[STUB + 2, yy], [STUB + 46, yy]]);
    line(g, 'rgba(200,180,140,.14)', 1, [[STUB + 44, y - 44], [STUB + 44, ROOF + 30]]);
  }
  // The broken joint at the stub's near end (where the length tears from), ragged.
  {
    const y = DROP;
    g.fillStyle = '#1a1b1f';
    g.beginPath();
    g.moveTo(FAR, y - DUCT_H - 3);
    for (let i = 0; i <= 8; i++) g.lineTo(FAR + (i % 2 ? 3 : -1), y - DUCT_H + (i * (DUCT_H + 6)) / 8);
    g.lineTo(FAR + 6, y + 6);
    g.lineTo(FAR + 6, y - DUCT_H - 3);
    g.fill();
  }
  return { c, px };
}

// ---------- The cat ----------
const CS = 0.6;
// Dec 7, its fall (a cat's righting reflex, from slow-motion footage descriptions): clawing at the air, ears flat, tail puffed; tucked
// tight through the twist; then legs spread wide and low under it, back arched, tail out behind; down into a crouch.
const CAT_FLAIL = { ...CAT_STAND, H: [-9, -15], S: [8, -16], arch: -1, hn: [-12, -4], hf: [-9, -7], hv: [-2, -3], fn: [12, -9], ff: [9, -12], fv: [-1, -2], C: [14, -22], a: -0.3, look: 0.4, lid: 0, ear: 1, pupil: 1, t0: -1.6 + TAU, tc: 0.25, tp: 0.7 };
const CAT_TUCK = { ...CAT_STAND, H: [-7, -14], S: [7, -15], arch: 1.5, hn: [-4, -6], hf: [-2, -7], hv: [-2, -2], fn: [5, -7], ff: [7, -8], fv: [-1, -1], C: [13, -20], a: 0.1, look: 0.3, lid: 0, ear: 1, pupil: 1, t0: 3.6, tc: 0.12, tp: 0.5 };
const CAT_SPREAD = { ...CAT_STAND, H: [-9, -15], S: [8, -15], arch: 2, hn: [-15, 0], hf: [-12, 1], hv: [-1, -5], fn: [15, 0], ff: [13, 1], fv: [-1, -3], C: [15, -21], a: 0.15, look: 0.35, lid: 0, ear: 0.8, pupil: 1, t0: 3.5, tc: 0.08, tp: 0.4 };
const CAT_CROUCH = { ...CAT_STAND, H: [-8, -8], S: [8, -7], arch: 0.8, hn: [-7, 0], hf: [-5, 0], hv: [-1, -3], fn: [10, 0], ff: [12, 0], fv: [-1, -1.5], C: [15, -12], a: 0.1, look: 0.2, lid: 0.1, ear: 0.7, pupil: 1, t0: 3.4, tc: 0.1, tp: 0.3 };
// Flat out: a rotary gallop, the body stretching and bunching, low to the floor.
function catGallop(ph) {
  const s = Math.sin(ph * TAU);
  const c = Math.cos(ph * TAU);
  const B = CAT_STAND;
  return {
    ...B,
    H: [-9 - s * 1.5, -15 + Math.abs(c) * 1.2],
    S: [8 + s * 1.5, -15.5 + Math.abs(s) * 1.2],
    arch: -s * 1.2,
    hn: [-6 - s * 8, -Math.max(0, -c) * 3],
    hf: [-4 - s * 7, -Math.max(0, -c) * 2.5],
    fn: [8 + s * 8, -Math.max(0, c) * 3],
    ff: [10 + s * 7, -Math.max(0, c) * 2.5],
    C: [16 + s, -19],
    a: -0.05,
    look: 0.05,
    lid: 0.1,
    ear: 0.6,
    t0: 3.3 + s * 0.15,
    tc: 0.05,
    tp: 0.15,
    flick: 0,
  };
}

// ---------- The film ----------
export function createDuctRun(name, onDone, from = null) {
  const K = filmKit();
  const bits = makeBits(500);
  let duct = null;
  let started = false;
  let done = false;
  let last = null;
  let clock = 0;
  // ph: crawl, peek, slide, break, air, land. pt: film ms in it.
  let ph = 'crawl';
  let pt = 0;
  let x = 18;
  let vx = 0;
  let step = 0;
  let shoved = -1e9;
  let black = 1;
  let camT = 0;
  // The camera on a critically damped spring (docs/cutscenes.md).
  const cam = { x: 88, y: -20, z: 2.6, vx: 0, vy: 0, vz: 0 };
  const spring = (want, w, dt) => {
    const s = dt / 1000;
    for (const k of ['x', 'y', 'z']) {
      const v = 'v' + k;
      cam[v] += (w * w * (want[k] - cam[k]) - 2 * w * cam[v]) * s;
      cam[k] += cam[v] * s;
    }
  };
  // The length: its swing (rad), speed; once torn off, where it is and its turn.
  let ang = 0;
  let angV = 0;
  let snapAt = -1;
  let loose = null;
  // You on the length (s along it from the hinge), in the air, on the deck.
  let s = 0;
  let sV = 0;
  const air = { x: 0, y: 0, vx: 0, vy: 0, t: 0 };
  let landX = 0;
  let landAt = -1;
  // The cat: where, facing, what it's doing, its own clock.
  // It waits past the grate (CAT_X), washing, till you come near; then once down the duct and it's not seen again till the end.
  const cat = { x: CAT_X, y: 0, f: -1, mode: 'groom', t: 0, ph: 0, vx: 0, vy: 0, rot: 0, rot0: 0, roll: 1 };
  const fired = new Set();
  const once = (k, fn) => !fired.has(k) && (fired.add(k), fn());
  const finish = () => {
    if (done) return;
    done = true;
    setSongLevel(1, 1.5);
    onDone();
  };
  const camAngle = () => (clock / CAM.T) * TAU;
  // Shut while the lobe points within `shut` of straight down.
  const camShut = (t = clock) => {
    const a = ((((t / CAM.T) * TAU - Math.PI / 2) % TAU) + TAU) % TAU;
    return Math.min(a, TAU - a) < CAM.shut;
  };
  const hingeY = dfl(HINGE);
  const onLength = (d, up = 0) => [HINGE + Math.cos(ang) * d + Math.sin(ang) * up, hingeY + Math.sin(ang) * d - Math.cos(ang) * up];

  // Dev stills: `duct=peek|slide|break|land` start there.
  if (from) fired.add('peeked').add('peek');
  if (from === 'peek') (x = PEEK_AT - 4), fired.delete('peeked'), fired.delete('peek');
  else if (from === 'slide') x = SLOPE[0] - 60;
  else if (from === 'break') x = BREAK_AT - 2;
  else if (from === 'land') x = BREAK_AT - 2;
  if (from && from !== 'peek') {
    cat.mode = 'cornered';
    cat.x = FAR - 18;
    cat.f = 1;
  }
  if (from) {
    black = 0;
    Object.assign(cam, { x: x + 70, y: dfl(x) - 20 });
  }

  // The cat (Dec 7, Adrian: only once; it sees you and runs to the last length, and when you slide onto it you both fall).
  function stepCat(dt) {
    cat.t += dt;
    const sd = dt / 1000;
    const head = x + 22;
    if (cat.mode === 'groom') {
      // Washing a paw past the grate, its back to you, till you're close: it turns, freezes, bristles.
      cat.y = dfl(cat.x);
      if (head > cat.x - 120) {
        cat.mode = 'spot';
        cat.t = 0;
        play('mew');
      }
    } else if (cat.mode === 'spot') {
      cat.f = mix(-1, 1, ease(clamp01((cat.t - 380) / 160)));
      if (cat.t > 560) {
        cat.mode = 'flee';
        cat.t = 0;
        play('swoosh');
      }
    } else if (cat.mode === 'flee') {
      // Away down the duct, low and flat out, down the slope, to the end of the last length.
      const v = Math.min(330, 120 + cat.t * 0.9);
      cat.x = Math.min(FAR - 18, cat.x + v * sd);
      cat.ph = (cat.ph + (v * sd) / 44) % 1;
      cat.y = dfl(cat.x);
      cat.f = 1;
      if (cat.x >= FAR - 18) {
        cat.mode = 'cornered';
        cat.t = 0;
      }
    } else if (cat.mode === 'cornered') {
      // Nowhere on: the stub's torn joint ahead, the drop below. It turns on you as you come sliding.
      cat.y = ph === 'break' ? onLength(cat.x - HINGE)[1] : dfl(cat.x);
      cat.f = ph === 'slide' || ph === 'break' ? mix(1, -1, ease(clamp01((cat.t - 200) / 200))) : 1;
      if (ph === 'slide' || ph === 'break') cat.t = Math.max(cat.t, 1);
      else cat.t = 0;
    } else if (cat.mode === 'fall') stepCatFall(dt);
    else if (cat.mode === 'land') {
      cat.y = DECK;
      if (cat.t > 320) {
        cat.mode = 'run';
        cat.t = 0;
        cat.f = 1;
      }
    } else if (cat.mode === 'run') {
      const v = Math.min(360, 120 + cat.t * 1.4);
      cat.x += v * sd;
      cat.ph = (cat.ph + (v * sd) / 46) % 1;
      cat.y = DECK;
    }
  }
  // Off the length as it drops: thrown, rolled belly up (`roll` -1), twisting back over (front end first: the head's turn leads), legs
  // tucked through the twist, then spread wide and low for the deck, back arched, tail out as a rudder; front paws first, a deep crouch.
  function stepCatFall(dt) {
    const sd = dt / 1000;
    cat.vy += G * sd;
    cat.x += cat.vx * sd;
    cat.y += cat.vy * sd;
    const t = cat.t / 1000;
    // Its turn in the frame: tipped back by the throw, then levelling, a little nose down for the paws.
    cat.rot = t < 0.18 ? mix(cat.rot0, -0.9, ease(t / 0.18)) : mix(-0.9, 0.18, ease(clamp01((t - 0.18) / 0.4)));
    // The roll about its spine: over onto its back, then back round.
    cat.roll = t < 0.16 ? Math.cos(Math.PI * ease(t / 0.16)) : Math.cos(Math.PI * (1 - ease(clamp01((t - 0.2) / 0.26))));
    if (cat.y >= DECK) {
      cat.y = DECK;
      cat.mode = 'land';
      cat.t = 0;
      cat.rot = 0;
      cat.roll = 1;
      play('thud');
      bits.burst('puff', cat.x, DECK - 1, 5, { v: 70, g: -10, life: 600, spread: Math.PI, w: 8, drag: 4, c: '#3a3634' });
    }
  }
  function catFall() {
    if (cat.mode !== 'cornered') return;
    const [cx, cy] = onLength(cat.x - HINGE);
    // Its last spring off the falling sheet: out and a little up, away over the hall.
    Object.assign(cat, { mode: 'fall', t: 0, x: cx, y: cy, vx: 115, vy: -70, rot0: ang, rot: ang, roll: 1, f: 1 });
    play('mew');
  }
  function catPose(now) {
    const u = cat.t;
    let P;
    let sq = 1;
    if (cat.mode === 'groom') P = { ...CAT_GROOM };
    else if (cat.mode === 'spot') P = u < 380 ? mixCat(CAT_GROOM, CAT_GLANCE, ease(clamp01(u / 160))) : mixCat(CAT_GLANCE, CAT_STARTLE, ease(clamp01((u - 380) / 120)));
    else if (cat.mode === 'flee' || cat.mode === 'run') P = catGallop(cat.ph);
    else if (cat.mode === 'cornered') P = cat.t > 0 ? mixCat(CAT_STAND, CAT_STARTLE, ease(clamp01(cat.t / 300))) : mixCat(CAT_STAND, CAT_SIT, 0.6);
    else if (cat.mode === 'fall') {
      const t = u / 1000;
      // Clawing at nothing, then tucked through the twist, then spread for the deck.
      const flail = { ...CAT_FLAIL, fn: [CAT_FLAIL.fn[0] + Math.sin(now / 45) * 3, CAT_FLAIL.fn[1] + Math.cos(now / 45) * 3], hn: [CAT_FLAIL.hn[0] + Math.cos(now / 52) * 3, CAT_FLAIL.hn[1] + Math.sin(now / 52) * 2] };
      P = t < 0.2 ? flail : t < 0.42 ? mixCat(flail, CAT_TUCK, ease((t - 0.2) / 0.12)) : mixCat(CAT_TUCK, CAT_SPREAD, ease(clamp01((t - 0.42) / 0.16)));
    } else {
      // Front paws down first, the hind ones after; it sinks into a crouch and springs out of it.
      P = mixCat(CAT_SPREAD, CAT_CROUCH, ease(clamp01(u / 90)));
      sq = 1 - 0.18 * Math.sin(Math.PI * clamp01(u / 260));
    }
    P.now = now;
    P.flick ??= Math.sin(now / 430) * 0.22 * (P.sit ?? 0);
    if (P.tongue > 0.5) P.a += Math.sin(now / 170) * 0.07;
    return { P, sq };
  }
  function drawCat(g, now) {
    if (cat.mode === 'gone' || (cat.mode === 'run' && cat.x > 1760)) return;
    const { P, sq } = catPose(now);
    const f = cat.f;
    const onFloor = cat.mode !== 'fall';
    if (onFloor) oval(g, 'rgba(0,0,0,.35)', cat.x, cat.y + 0.4, 9 * CS * 1.4, 1);
    else {
      // Its shadow on the deck, growing as it comes down.
      const k = clamp01(1 - (DECK - cat.y) / 260);
      oval(g, `rgba(0,0,0,${(0.3 * k).toFixed(3)})`, cat.x, DECK + 0.4, 9 * CS * (0.8 + 0.6 * k), 1);
    }
    g.save();
    g.translate(cat.x, cat.y);
    if (cat.mode === 'flee') g.rotate(Math.atan((dfl(cat.x + 4) - dfl(cat.x - 4)) / 8));
    if (cat.mode === 'cornered' && ph === 'break') g.rotate(ang);
    if (cat.mode === 'fall') {
      // Turned about its middle, not its paws.
      g.translate(0, -12 * CS);
      g.rotate(cat.rot);
      g.scale(1, cat.roll >= 0 ? Math.max(0.12, cat.roll) : Math.min(-0.12, cat.roll));
      g.translate(0, 12 * CS);
    }
    g.scale((f >= 0 ? 1 : -1) * (0.75 + 0.25 * Math.abs(f)) * CS, CS * sq);
    paintCat(g, { ...P, look: P.look + (1 - P.look) * (1 - Math.min(1, Math.abs(f) * 1.5)) }, f >= 0 ? 1 : -1);
    g.restore();
  }

  // ---------- You ----------
  // Three points down (the landing): front boot planted, back knee to the plate, a fist on the deck, the other arm swept back.
  const three = (deep = 0) => {
    const P = stand();
    P.hy = -O.hipH * (0.4 - deep);
    P.lean = 0.78 + deep * 0.4;
    P.feet = [{ x: 11, y: 0, ang: 0, st: true }, { x: -12, y: 0, ang: 1.2, st: false }];
    P.face = 'grit';
    P.tilt = 0.12;
    P.free = true;
    return P;
  };
  // The near fist planted ahead on the plate, the far arm flung up and back behind him.
const THREE_HANDS = [[-12, -30], [15, -1]];
  const REST = [[6, -24], [8, -22]];
  // Riding the length down on his boots, leaning back off it, arms out.
  const surf = () => {
    const P = ST('crouch', 2);
    // Boots on the steep sheet: the front one lower down it, both soles along it.
    return { ...P, lean: -0.1, face: 'grit', tilt: -0.1, feet: [{ x: 7, y: 2.5, ang: 0.55, st: false }, { x: -6, y: -2, ang: 0.55, st: false }] };
  };
  const SURF_HANDS = [[-13, -27], [15, -25]];
  function drawYou(g, now) {
    let P;
    let reach = null;
    let rot = 0;
    let at = [x, dfl(x)];
    let slope = Math.atan((dfl(x + 6) - dfl(x - 6)) / 12);
    if (ph === 'crawl' || ph === 'slide') {
      const still = ph === 'crawl' && Math.abs(vx) < 5;
      const u = still ? 0.25 : step;
      P = crawlPose(u, ph === 'slide' ? 1 : 0);
      reach = crawlHands(u, ph === 'slide' ? 1 : 0);
      // Sliding: belly down, hands braced ahead on the oil.
      if (ph === 'slide') reach = [[20, -2], [23, -2]];
    } else if (ph === 'peek') {
      P = { ...crawlPose(0.25, 1), tilt: 0.35 * ease(clamp01(pt / 500)) * (1 - ease(clamp01((pt - 2500) / 400))) };
      reach = crawlHands(0.25, 1);
    } else if (ph === 'break') {
      // Still on hands and knees as it groans; as it drops, up onto his boots and riding it.
      at = onLength(s);
      slope = ang;
      const k = snapAt < 0 ? 0 : ease(clamp01((clock - snapAt) / 320));
      P = k > 0 ? mixPose(crawlPose(0.25, 1), surf(), k) : { ...crawlPose(0.25, 1), tilt: -0.2 };
      reach = k > 0 ? crawlHands(0.25, 1).map((h, i) => [mix(h[0], SURF_HANDS[i][0], k), mix(h[1], SURF_HANDS[i][1], k)]) : crawlHands(0.25, 1);
      slope = ang * (1 - k * 0.6);
    } else if (ph === 'air') {
      // Out of the kick, tucked round a full turn, opening out feet down for the deck.
      const u = clamp01(air.t / air.T);
      at = [air.x, air.y];
      slope = 0;
      if (u < 0.12) P = ST('launch', 1);
      else if (u < 0.72) P = ST('tuck', 2);
      else P = mixPose(ST('air', 6), three(), ease(clamp01((u - 0.82) / 0.18)));
      rot = TAU * easeIO(clamp01((u - 0.06) / 0.72)) - 0.25 * Math.sin(Math.PI * clamp01(u / 0.12));
    } else {
      const t = clock - landAt;
      at = [landX, DECK];
      slope = 0;
      // The plate takes him: down deep, settling; held; then up, slowly, a look up at where he came from.
      const deep = 0.08 * Math.max(0, 1 - t / 220);
      const up = ease(clamp01((t - 1500) / 900));
      const look = ease(clamp01((t - 2300) / 500));
      P = up > 0 ? mixPose(three(), { ...stand(), face: 'focus' }, up) : three(deep);
      P.tilt = mix(P.tilt ?? 0, -0.22, look) * (1 - ease(clamp01((t - 3600) / 500)));
      reach = THREE_HANDS.map((h, i) => [mix(h[0], REST[i][0], up), mix(h[1], REST[i][1], up)]);
    }
    if (ph !== 'air' && ph !== 'land') oval(g, 'rgba(0,0,0,.4)', at[0] + 4, at[1] + 0.5, 20, 1.6);
    if (ph === 'land') oval(g, 'rgba(0,0,0,.45)', at[0], at[1] + 0.5, 22, 2);
    g.save();
    if (rot) {
      g.translate(at[0], at[1] - O.hipH);
      g.rotate(rot);
      hero(g, 0, O.hipH, { f: 1, P, reach }, now);
    } else {
      g.translate(at[0], at[1]);
      g.rotate(slope);
      hero(g, 0, 0, { f: 1, P, reach }, now);
    }
    g.restore();
  }

  // ---------- The length (live) ----------
  function lengthPath(g) {
    g.beginPath();
    g.moveTo(0, -DUCT_H - 3);
    g.lineTo(LEN, -DUCT_H - 3);
    for (let i = 0; i <= 6; i++) g.lineTo(LEN + (i % 2 ? 3 : -1), -DUCT_H + (i * (DUCT_H + 8)) / 6);
    g.lineTo(0, DUCT_DZ + 4);
    g.closePath();
  }
  function drawLength(g) {
    g.save();
    if (loose) {
      g.translate(loose.x, loose.y);
      g.rotate(loose.a);
    } else {
      g.translate(HINGE, hingeY);
      g.rotate(ang);
    }
    lengthPath(g);
    g.fillStyle = '#16171a';
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(0, -DUCT_H - 3, LEN + 4, 12);
    for (let sx = 26; sx < LEN; sx += 52) {
      line(g, 'rgba(0,0,0,.7)', 1.4, [[sx, -DUCT_H], [sx, 0]]);
      for (let yy = -DUCT_H + 4; yy < 0; yy += 6) oval(g, 'rgba(160,150,130,.22)', sx + 3.2, yy, 0.7, 0.7);
    }
    g.fillStyle = '#25272c';
    g.fillRect(0, -4.2, LEN + 2, 8.6);
    g.fillStyle = 'rgba(150,130,90,.22)';
    g.fillRect(0, -2.4, LEN, 4.8);
    g.fillStyle = 'rgba(190,180,160,.32)';
    g.fillRect(0, 3.2, LEN, 1.2);
    g.restore();
    lengthPath(g);
    g.strokeStyle = INK;
    g.lineWidth = 1.5;
    g.stroke();
    line(g, '#1a1b1f', 4, [[0, -DUCT_H - 2], [LEN, -DUCT_H - 2]]);
    g.restore();
    // The far hanger: whole, then snapped, its lower half swinging from the truss.
    const top = [FAR - 2, ROOF + 30];
    if (snapAt < 0) line(g, '#0d0e10', 2.4, [top, [FAR - 2, onLength(LEN - 2, DUCT_H + 3)[1]]]);
    else {
      const t = (clock - snapAt) / 1000;
      const sw = Math.sin(t * 5) * Math.exp(-t * 1.2) * 0.5;
      const len = DROP + 30 - ROOF - 40;
      line(g, '#0d0e10', 2.4, [top, [top[0] + Math.sin(sw) * len, top[1] + Math.cos(sw) * len]]);
    }
  }

  // ---------- Stepping ----------
  function stepCrawl(dt, keys) {
    black = Math.max(0, black - dt / 700);
    const want = (keys & KEY.RIGHT ? 1 : 0) - (keys & KEY.LEFT ? 1 : 0);
    vx += (want * CRAWL_V - vx) * Math.min(1, dt / 120);
    if (clock - shoved < 350) vx = -140 * (1 - (clock - shoved) / 350);
    const before = x;
    x = Math.max(12, x + (vx * dt) / 1000);
    const was = step;
    step = (step + Math.abs(x - before) / 34) % 1;
    if (Math.floor(was * 2) !== Math.floor(step * 2)) play('ductstep');
    // The cam's sweep: in it as it comes down, and you're shoved back.
    if (x + 26 > CAM.x - 8 && x - 14 < CAM.x + 8 && camShut() && clock - shoved > 600) {
      shoved = clock;
      play('clank');
      K.kick(0.35);
      bits.burst('spark', CAM.x + 6, -4, 8, { v: 160, g: 400, life: 450 });
    }
    if (x >= PEEK_AT && !fired.has('peek')) {
      fired.add('peek');
      ph = 'peek';
      pt = 0;
      vx = 0;
    }
    if (x >= SLOPE[0] - 6) {
      ph = 'slide';
      pt = 0;
      play('scrape');
    }
  }
  function stepSlide(dt) {
    // Down the oil: faster on the slope, carrying on along the flat onto the last length.
    const a = x < SLOPE[1] ? 340 : -60;
    vx = Math.min(250, Math.max(110, vx + (a * dt) / 1000));
    x += (vx * dt) / 1000;
    step = (step + (vx * dt) / 1000 / 60) % 1;
    if (Math.random() < dt / 90) bits.burst('spark', x + 20, dfl(x) + 1, 1, { v: 60, g: 300, life: 250, dir: Math.PI, spread: 0.6, c: '#a89070' });
    if (x >= BREAK_AT) {
      x = BREAK_AT;
      ph = 'break';
      pt = 0;
      s = x - HINGE;
      play('groan');
      play('creak');
      K.kick(0.2);
    }
  }
  function stepBreak(dt) {
    // It groans and dips a little on its hinge; the cat bristles and goes; the far hanger snaps and the length swings down.
    if (snapAt < 0) {
      ang = 0.05 * ease(clamp01(pt / 500)) + Math.sin(pt / 40) * 0.004;
      if (pt > 950) {
        snapAt = clock;
        catFall();
        play('chainsnap');
        play('snap');
        play('crash');
        K.kick(0.55);
        const [ex, ey] = onLength(LEN, DUCT_H);
        bits.burst('spark', ex, ey, 18, { v: 260, g: 600, life: 700 });
      }
      return;
    }
    // A pendulum on its hinge to its stop, overshooting once; you slide down it.
    const sd = dt / 1000;
    angV += (60 * (SWING - ang) - 9 * angV) * sd;
    ang += angV * sd;
    if (clock - snapAt > 250) {
      sV += 820 * Math.sin(ang) * sd;
      s += sV * sd;
      if (Math.random() < dt / 30) {
        const [bx, by] = onLength(s - 4);
        bits.burst('spark', bx, by, 2, { v: 180, g: 500, life: 380, dir: ang + Math.PI, spread: 0.7 });
      }
      once('ride', () => play('scrape'));
    }
    if (s >= LEN - 6) {
      // Off the end: a kick up and out over the hall.
      const [ex, ey] = onLength(LEN - 6);
      Object.assign(air, { x: ex, y: ey, vx: KICK[0], vy: KICK[1], t: 0 });
      // How long till the deck, so the flip can fill it.
      air.T = ((-KICK[1] + Math.sqrt(KICK[1] * KICK[1] + 2 * G * (DECK - ey))) / G) * 1000;
      ph = 'air';
      pt = 0;
      play('swoosh');
      play('cloth');
      bits.burst('spark', ex, ey, 10, { v: 200, g: 500, life: 500, dir: ang + Math.PI, spread: 1.2 });
    }
  }
  function stepAir(dt) {
    const sd = dt / 1000;
    air.t += dt;
    air.vy += G * sd;
    air.x += air.vx * sd;
    air.y += air.vy * sd;
    if (air.y >= DECK) {
      air.y = DECK;
      landX = Math.max(LAND_X_MIN, air.x);
      landAt = clock;
      ph = 'land';
      pt = 0;
      play('heavyland');
      play('thud');
      play('clank');
      setSongLevel(1, 0.6);
      K.kick(0.65);
      bits.burst('puff', landX - 6, DECK - 1, 10, { v: 150, g: -10, life: 900, dir: Math.PI, spread: 0.5, w: 6, drag: 3.5, c: '#3a3634' });
      bits.burst('puff', landX + 10, DECK - 1, 10, { v: 150, g: -10, life: 900, dir: 0, spread: 0.5, w: 6, drag: 3.5, c: '#3a3634' });
      bits.burst('spark', landX + 10, DECK - 1, 12, { v: 220, g: 600, life: 450, spread: 2.4 });
    }
  }
  function stepLand(dt) {
    const t = clock - landAt;
    const sd = dt / 1000;
    // The length tears off its hinge and drops into the pit behind him.
    if (t > 320 && !loose) {
      const [cx, cy] = onLength(LEN / 2);
      loose = { x: cx, y: cy, a: ang, vx: -40, vy: 60, va: 1.6, hit: false };
      play('snap');
    }
    if (loose && loose.y < DECK + 260) {
      loose.vy += G * sd;
      loose.x += loose.vx * sd;
      loose.y += loose.vy * sd;
      loose.a += loose.va * sd;
      if (!loose.hit && loose.y > DECK + 10) {
        loose.hit = true;
        play('crash');
        play('heavyland');
        K.kick(0.5);
        bits.burst('spark', loose.x, DECK + 20, 26, { v: 320, g: 700, life: 800, spread: 1.6 });
        bits.burst('puff', loose.x, DECK + 20, 8, { v: 90, g: -30, life: 1100, spread: 1.4, w: 30, drag: 3, c: '#2e2a28' });
      }
    }
    // A cut cable spits as the room settles.
    if (t > 1300) once('arc', () => {
      const [ex, ey] = cableEnd(CABLES[0], clock);
      bits.burst('spark', ex, ey, 14, { v: 200, g: 500, life: 500 });
      playAt('zap', 0, 0.35);
    });
    if (t > 5400) finish();
  }

  // ---------- The camera ----------
  function camWant() {
    if (ph === 'crawl') return [{ x: x + 70, y: dfl(x) - 20, z: 2.6 }, 6];
    if (ph === 'peek') {
      const home = { x: x + 70, y: -20, z: 2.6 };
      if (pt < 500) return [{ x: x + 50, y: -12, z: 2.8 }, 6];
      if (pt < 2500) return [{ x: 600, y: 170, z: 1.25 }, 2.6];
      return [home, 3.2];
    }
    if (ph === 'slide') return [{ x: x + 110, y: dfl(x) - 10, z: 2.2 }, 5];
    if (ph === 'break') return snapAt < 0 ? [{ x: HINGE + 50, y: 10, z: 1.9 }, 3] : [{ x: HINGE + 140, y: 150, z: 1.3 }, 3.4];
    // In the air it leads him down toward the deck, so the landing is framed before he hits it.
    if (ph === 'air') return [{ x: air.x + 40, y: mix(air.y - 20, DECK - 70, ease(clamp01(air.t / air.T))), z: mix(1.55, 1.8, clamp01(air.t / air.T)) }, 5];
    const t = clock - landAt;
    // The punch in on the landing, then the long pull back over the whole room.
    if (t < 1300) return [{ x: landX + 10, y: DECK - 58, z: 1.9 }, 4.5];
    return [{ x: 1240, y: 120, z: 0.98 }, 0.9];
  }

  return {
    frame(g, view, q, keys, now) {
      if (done) return 'play';
      // Slow motion over the top of the flip, a hit-stop on the landing.
      let dt = last === null ? 16 : Math.min(60 * ffRate(), now - last);
      last = now;
      K.setup(g, view, q);
      if (!started) {
        if (!audioReady() && !keys) {
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.fillStyle = '#000';
          g.fillRect(0, 0, g.canvas.width, g.canvas.height);
          return 'play';
        }
        started = true;
      }
      if (ph === 'air') {
        const u = air.t / air.T;
        dt *= 1 - 0.62 * Math.exp(-(((u - 0.45) / 0.2) ** 2));
      }
      if (ph === 'land' && clock - landAt < 150) dt *= 0.2;
      clock += dt;
      pt += dt;
      camT += dt;
      // Sneaking: the song low in the duct; back up on the landing (stepAir).
      if (ph === 'crawl') setSongLevel(0.45, 0.7);
      if (duct?.px !== K.px) duct = bakeDuct(K.px);
      bakeDrive(K.px);
      if (ph === 'crawl') stepCrawl(dt, keys);
      else if (ph === 'peek') {
        if (pt > 600) once('peekhum', () => playAt('rumble', 0, 0.5));
        if (pt > 2900) {
          fired.add('peeked');
          ph = 'crawl';
          pt = 5000;
        }
      } else if (ph === 'slide') stepSlide(dt);
      else if (ph === 'break') stepBreak(dt);
      else if (ph === 'air') stepAir(dt);
      else stepLand(dt);
      stepCat(dt);
      bits.step(dt);
      K.decay(dt);
      // The room's engine, louder the nearer: a beat each stroke; the duct's own hum.
      const near = clamp01(x / OPEN);
      if (Math.floor(clock / 1700) !== Math.floor((clock - dt) / 1700)) playAt('thud', 0, ph === 'land' ? 0.9 : 0.15 + 0.5 * near);
      if (ph !== 'land' && Math.floor(clock / 3000) !== Math.floor((clock - dt) / 3000)) play('hum');
      if (ph === 'crawl' && Math.abs(x - CAM.x) < 200 && camShut() !== camShut(clock - dt) && camShut()) playAt('thud', 0, 0.4);
      const [want, w] = camWant();
      spring(want, w, dt);
      const c = { x: cam.x, y: cam.y, z: cam.z };
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#000';
      g.fillRect(0, 0, g.canvas.width, g.canvas.height);
      K.camera(g, c, clock, 0.25);
      const vis = K.seen(c);
      drawDriveBack(g, clock, K.px, vis);
      if (loose?.hit) drawLength(g);
      drawDriveFront(g);
      g.drawImage(duct.c, DBOX[0], DBOX[1], DBOX[2], DBOX[3]);
      // The cam shaft: end on in the duct, its lobe sweeping round.
      if (vis.l < CAM.x + 40 && vis.r > CAM.x - 40) {
        g.save();
        g.translate(CAM.x, CAM.y);
        g.rotate(camAngle());
        g.beginPath();
        g.ellipse(CAM.lobe * 0.42, 0, CAM.lobe * 0.62, 9, 0, 0, TAU);
        g.fillStyle = '#34363c';
        g.fill();
        g.strokeStyle = INK;
        g.lineWidth = 1.2;
        g.stroke();
        line(g, 'rgba(220,200,160,.3)', 0.8, [[CAM.lobe * 0.42, -8], [CAM.lobe * 0.95, -3]]);
        oval(g, '#2a2c31', 0, 0, 7, 7);
        oval(g, '#111215', 0, 0, 2.4, 2.4);
        g.restore();
      }
      if (!loose?.hit) drawLength(g);
      drawCat(g, clock);
      drawYou(g, clock);
      bits.draw(g);
      lightDrive(g, clock);
      // The dark of the duct round him: a soft pool he's in.
      if (ph === 'crawl' || ph === 'peek') glow(g, '120,130,150', x + 10, dfl(x) - 18, 90, 0.08, 40);
      // The landing's ring on the plate.
      if (ph === 'land') {
        const t = clock - landAt;
        if (t < 500) {
          g.globalCompositeOperation = 'lighter';
          glow(g, '255,220,170', landX + 6, DECK, 30 + t * 0.25, 0.4 * (1 - t / 500), 3 + t * 0.012);
          g.globalCompositeOperation = 'source-over';
        }
      }
      const fade = ph === 'land' ? ease(clamp01((clock - landAt - 4600) / 800)) : 0;
      K.post(g, view, { black: Math.max(black, fade), bars: 1, vig: 1, grain: GRAIN, glide: 900 });
      if (ph === 'crawl' && pt < 5000) prompt(g, view, PHONE ? [['', 'Hold to crawl']] : [['D', 'Crawl'], ['A', 'Back']], Math.min(1, pt / 400, (5000 - pt) / 400), view.t + view.h * 0.2);
      void easeIn;
      return 'play';
    },
    // Skip goes to the next part you play: the road past the room.
    skip: () => finish(),
    playing: () => ph === 'crawl',
    phase: () => ph,
    holdMoves: () => ph === 'crawl',
    pad: () => ph === 'crawl',
    close() {},
  };
}
