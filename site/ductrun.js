// Area 18's coal chute (Dec 8; was the duct, Dec 7). Adrian, Dec 8: the vent, the crawl and the peek were too like Area 2's; he loves the
// slide, so the slide is the whole film now. Played after the store bay's coal door (ventin.js), out of its black. Dec 7, his picks kept:
// William's cat in it once, "animated well"; the chute breaks loose under you, "the falling looks great and epic", epic landing poses.
// Mine, unseen: every beat, timing, pose, shot and sound below.
//
//  RIDE   black, the scrape and his heels; out of the end wall's bore high over the Drive Room on his boots, crouched, sparks off his
//         heels, the camera pulling wide off him onto the whole room moving below (the room's first sight; no peek). He ducks under a cut
//         cable spitting over the chute. Far down at its open end over the deck William's white cat is washing; it hears, turns, freezes.
//  SKID   the chute levels out: heels dug in, sparks, he stops on the last length a few steps from the cat. They look at each other.
//  BREAK  the hangers groan; the far hanger snaps and you both fall (Adrian): the cat thrown off, rolled belly up, twisting back over, legs
//         spread, onto its feet on the deck and away out of the room; you ride the length down on your boots, sparks spitting, kick off its
//         end, a front flip over the hall in slow motion, a three-point landing on the deck that rings the plate. The length tears off and
//         crashes into the gear pit behind you; you don't look. You stand and look up at where you came from. The camera pulls back over
//         the whole room moving, black, and the road goes on.
import { audioReady, play, playAt } from './audio.js';
import { STATES, stand, O } from './sniper.js';
import { hero } from './climb.js';
import { mixPose } from './vent.js';
import { paintCat, mixCat, CAT_STAND, CAT_STARTLE, CAT_GROOM, CAT_GLANCE } from './servers.js';
import { DUCT_BACK, DUCT_FRONT } from './depth.js';
import { TAU, GRAIN, canvas, clamp01, ease, easeIO, filmKit, glow, line, makeBits, mix, oval, seeded, INK, ffRate } from './film.js';
import { DECK, OPEN, ROOF, CABLES, CHUTE, chuteY, bakeDrive, cableEnd, drawCable, drawDriveBack, drawDriveFront, lightDrive } from './driveroom.js';

const ST = (name, i) => STATES[name][1](i);
// The chute's trough in section: its far wall's height over the floor, its face's depth under it.
const WALL = 11;
const FACE = 12;
// The last length hangs from HINGE to FAR (flat, past the chute's easing); its far hanger snaps.
const HINGE = 940;
const LEN = 160;
const FAR = HINGE + LEN;
// Where the ride starts (up the bore, in the black), where the heels go in, where he stops.
const START = -40;
const SKID_X = 860;
const BREAK_AT = HINGE + 14;
// The cable he ducks (driveroom.js draws it over him here), and where the cat hears him.
const DUCK = CABLES[2];
const HEAR_X = 430;
// The length's swing when the far hanger goes (rad), the kick off its end (units/s), gravity.
const SWING = 0.91;
const KICK = [215, -195];
const G = 900;
const LAND_X_MIN = 1150;
// How long the film runs on after you land before the road (Dec 8, later: 800 ms, was 5,400).
const LAND_HOLD = 800;
const slopeAt = (x) => Math.atan((chuteY(x + 3) - chuteY(x - 3)) / 6);

// ---------- The chute, baked (its mouth to the hinge; the last length is live) ----------
export const CBOX = [CHUTE.x0 - 10, ROOF + 20, HINGE + 30 - (CHUTE.x0 - 10), 140 - ROOF];
// Between two edges along the chute, f0(x) and f1(x).
function band(g, a, b, f0, f1, col) {
  g.beginPath();
  for (let x = a; x <= b; x += 4) g.lineTo(x, f0(x));
  for (let x = b; x >= a; x -= 4) g.lineTo(x, f1(x));
  g.closePath();
  g.fillStyle = col;
  g.fill();
}
function edge(g, a, b, f, w, col) {
  g.beginPath();
  for (let x = a; x <= b; x += 4) g.lineTo(x, f(x));
  g.strokeStyle = col;
  g.lineWidth = w;
  g.stroke();
}
export function bakeChute(px) {
  const k = Math.min(px, 4400 / CBOX[2]);
  const c = canvas(CBOX[2] * k, CBOX[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-CBOX[0], -CBOX[1]);
  const r = seeded(1808);
  const a = CHUTE.x0 + 6;
  const b = HINGE;
  const y = chuteY;
  // The hangers: rods from the trusses to the far wall's top, behind the trough; a strap under its face (the far one, at FAR, is live).
  const HANG = [420, 700, HINGE + 2];
  for (const hx of HANG) {
    const top = y(hx) + DUCT_BACK - WALL;
    line(g, '#0d0e10', 2.4, [[hx, ROOF + 30], [hx, top]]);
    line(g, 'rgba(200,180,140,.15)', 0.6, [[hx + 1, ROOF + 30], [hx + 1, top]]);
  }
  // The far wall: black iron sheet, its rim caught by the light.
  band(g, a, b, (x) => y(x) + DUCT_BACK - WALL, (x) => y(x) + DUCT_BACK, '#1b1c20');
  band(g, a, b, (x) => y(x) + DUCT_BACK - 3, (x) => y(x) + DUCT_BACK, 'rgba(0,0,0,.35)');
  edge(g, a, b, (x) => y(x) + DUCT_BACK - WALL + 0.6, 1, 'rgba(220,200,160,.26)');
  // The floor: soot black, polished down its middle where the coal runs (it catches the fire), grit in it.
  band(g, a, b, (x) => y(x) + DUCT_BACK, (x) => y(x) + DUCT_FRONT, '#33353b');
  band(g, a, b, (x) => y(x) - 0.7, (x) => y(x) + 0.7, 'rgba(200,190,170,.13)');
  for (let i = 0; i < 160; i++) {
    const x = a + r() * (b - a);
    oval(g, r() < 0.7 ? 'rgba(0,0,0,.45)' : 'rgba(255,220,170,.12)', x, y(x) + DUCT_BACK + r() * (DUCT_FRONT - DUCT_BACK), 0.6 + r() * 1.4, 0.4 + r() * 0.5);
  }
  // The face under the near lip: riveted plate, darker as it goes down; the lip's rim bright.
  band(g, a, b, (x) => y(x) + DUCT_FRONT, (x) => y(x) + DUCT_FRONT + FACE, '#18191c');
  band(g, a, b, (x) => y(x) + DUCT_FRONT + FACE * 0.5, (x) => y(x) + DUCT_FRONT + FACE, '#0f1012');
  edge(g, a, b, (x) => y(x) + DUCT_FRONT + 0.5, 1, 'rgba(205,195,175,.17)');
  edge(g, a, b, (x) => y(x) + DUCT_FRONT + FACE, 1.6, INK);
  edge(g, a, b, (x) => y(x) + DUCT_BACK - WALL, 1.4, INK);
  // Its joints: a bolted flange proud of the face, a seam across the floor, the rivet row down it.
  for (let x = a + 60; x < b - 10; x += 112) {
    const yy = y(x);
    g.fillStyle = '#26282d';
    g.fillRect(x - 2, yy + DUCT_FRONT - 1, 4, FACE + 2.5);
    line(g, INK, 1, [[x - 2, yy + DUCT_FRONT - 1], [x - 2, yy + DUCT_FRONT + FACE + 1.5]]);
    line(g, 'rgba(220,200,160,.2)', 0.6, [[x + 1.5, yy + DUCT_FRONT], [x + 1.5, yy + DUCT_FRONT + FACE]]);
    line(g, 'rgba(0,0,0,.55)', 0.8, [[x, yy + DUCT_BACK], [x, yy + DUCT_FRONT]]);
    for (let d = 3; d < FACE; d += 4) oval(g, '#4a4d54', x, yy + DUCT_FRONT + d, 0.7, 0.7);
  }
  for (let x = a + 6; x < b; x += 14) oval(g, 'rgba(150,150,160,.22)', x, y(x) + DUCT_FRONT + 3, 0.6, 0.6);
  // The straps under it at the hangers.
  for (const hx of HANG) {
    const yy = y(hx) + DUCT_FRONT + FACE;
    g.fillStyle = '#0d0e10';
    g.fillRect(hx - 5, yy - 1, 10, 3);
    oval(g, '#3a3d43', hx - 4, yy - 2, 1, 1);
    oval(g, '#3a3d43', hx + 4, yy - 2, 1, 1);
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
// from (dev stills): 'duck' starts out over the pit, 'break' stopped on the last length.
export function createDuctRun(name, onDone, from = null) {
  const K = filmKit();
  const bits = makeBits(500);
  let chute = null;
  let started = false;
  let done = false;
  let last = null;
  let clock = 0;
  // ph: ride, skid, break, air, land. pt: film ms in it.
  let ph = 'ride';
  let pt = 0;
  let x = START;
  let v = 130;
  let dec = 0;
  let black = 1;
  // The camera on a critically damped spring (docs/cutscenes.md), waiting on the bore's mouth.
  const cam = { x: 300, y: -140, z: 2.3, vx: 0, vy: 0, vz: 0 };
  const spring = (want, w, dt) => {
    const s = dt / 1000;
    for (const k of ['x', 'y', 'z']) {
      const vk = 'v' + k;
      cam[vk] += (w * w * (want[k] - cam[k]) - 2 * w * cam[vk]) * s;
      cam[k] += cam[vk] * s;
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
  const hingeY = chuteY(HINGE);
  // The cat: at the chute's open end, washing, its back to you, till it hears you coming.
  const cat = { x: FAR - 18, y: hingeY, f: 1, mode: 'groom', t: 0, ph: 0, vx: 0, vy: 0, rot: 0, rot0: 0, roll: 1 };
  const fired = new Set();
  const once = (k, fn) => !fired.has(k) && (fired.add(k), fn());
  const finish = () => {
    if (done) return;
    done = true;
    onDone();
  };
  const onLength = (d, up = 0) => [HINGE + Math.cos(ang) * d + Math.sin(ang) * up, hingeY + Math.sin(ang) * d - Math.cos(ang) * up];

  if (from === 'duck') {
    x = DUCK[0] - 180;
    v = 300;
    black = 0;
    Object.assign(cam, { x: x + 160, y: 60, z: 1.05 });
  } else if (from === 'break' || from === 'land') {
    x = BREAK_AT;
    v = 0;
    ph = 'break';
    black = 0;
    Object.assign(cat, { mode: 'cornered', f: -1, t: 400 });
    Object.assign(cam, { x: (x + FAR) / 2, y: hingeY - 24, z: 1.9 });
  }

  function stepCat(dt) {
    cat.t += dt;
    const sd = dt / 1000;
    if (cat.mode === 'groom') cat.y = hingeY;
    else if (cat.mode === 'spot') {
      // It hears the scrape: a glance back, then round on you, bristling, the drop behind it.
      cat.f = mix(1, -1, ease(clamp01((cat.t - 380) / 160)));
      if (cat.t > 600) {
        cat.mode = 'cornered';
        cat.t = 0;
      }
    } else if (cat.mode === 'cornered') {
      cat.y = ph === 'break' ? onLength(cat.x - HINGE)[1] : hingeY;
      cat.f = -1;
    } else if (cat.mode === 'fall') stepCatFall(dt);
    else if (cat.mode === 'land') {
      cat.y = DECK;
      if (cat.t > 320) {
        cat.mode = 'run';
        cat.t = 0;
        cat.f = 1;
      }
    } else if (cat.mode === 'run') {
      const vr = Math.min(360, 120 + cat.t * 1.4);
      cat.x += vr * sd;
      cat.ph = (cat.ph + (vr * sd) / 46) % 1;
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
    if (cat.mode !== 'cornered' && cat.mode !== 'spot' && cat.mode !== 'groom') return;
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
    else if (cat.mode === 'run') P = catGallop(cat.ph);
    else if (cat.mode === 'cornered') P = mixCat(CAT_STAND, CAT_STARTLE, 0.7 + 0.3 * ease(clamp01(u / 300)));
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
    if (cat.mode !== 'fall') oval(g, 'rgba(0,0,0,.35)', cat.x, cat.y + 0.4, 9 * CS * 1.4, 1);
    else {
      // Its shadow on the deck, growing as it comes down.
      const k = clamp01(1 - (DECK - cat.y) / 260);
      oval(g, `rgba(0,0,0,${(0.3 * k).toFixed(3)})`, cat.x, DECK + 0.4, 9 * CS * (0.8 + 0.6 * k), 1);
    }
    g.save();
    g.translate(cat.x, cat.y);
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
  // Riding on his boots, crouched, leaning back off the slope, arms out for balance.
  const surf = () => {
    const P = ST('crouch', 2);
    return { ...P, lean: -0.1, face: 'grit', tilt: -0.1, feet: [{ x: 7, y: 2.5, ang: 0.55, st: false }, { x: -6, y: -2, ang: 0.55, st: false }] };
  };
  const SURF_HANDS = [[-13, -27], [15, -25]];
  // Under the cable: folded low over his knees, head down, hands in.
  const duck = () => ({ ...surf(), hy: -O.hipH * 0.42, lean: 0.45, tilt: 0.2 });
  const DUCK_HANDS = [[-6, -16], [12, -13]];
  // The heels in: sat back hard on them, the front boot shoved out ahead.
  const skid = () => ({ ...surf(), lean: -0.32, tilt: -0.18, feet: [{ x: 12, y: 1.5, ang: 0.2, st: false }, { x: -3, y: 0, ang: 0.4, st: false }] });
  // Stopped, facing the cat: up out of the skid into a low ready crouch.
  const ready = () => ({ ...ST('crouch', 4), face: 'grit' });
  const mixHands = (a, b, u) => a.map((p, i) => [mix(p[0], b[i][0], u), mix(p[1], b[i][1], u)]);
  function drawYou(g, now) {
    let P;
    let reach = null;
    let rot = 0;
    let at = [x, chuteY(x)];
    let slope = slopeAt(x);
    if (ph === 'ride') {
      const kd = ease(1 - clamp01(Math.abs(x - DUCK[0] + 10) / 80));
      P = mixPose(surf(), duck(), kd);
      reach = mixHands(SURF_HANDS, DUCK_HANDS, kd);
    } else if (ph === 'skid') {
      const k = ease(clamp01(pt / 180));
      P = mixPose(surf(), skid(), k);
      reach = SURF_HANDS;
    } else if (ph === 'break') {
      // Stopped, he comes up ready; as it drops, onto his boots and riding it.
      at = onLength(s);
      slope = ang;
      const up = ease(clamp01(pt / 450));
      const k = snapAt < 0 ? 0 : ease(clamp01((clock - snapAt) / 320));
      const still = mixPose(skid(), ready(), up);
      P = k > 0 ? mixPose(still, surf(), k) : still;
      reach = mixHands(mixHands(SURF_HANDS, REST, up), SURF_HANDS, k);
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
    // Out of the bore: only what's past the wall's face shows.
    if (x < CHUTE.x0 + 60) {
      g.beginPath();
      g.rect(CHUTE.x0 + 8, ROOF - 200, 4000, 1200);
      g.clip();
    }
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

  // ---------- The last length (live): the chute's trough in its own frame, turned on the hinge ----------
  function drawLength(g) {
    g.save();
    if (loose) {
      g.translate(loose.x, loose.y);
      g.rotate(loose.a);
    } else {
      g.translate(HINGE, hingeY);
      g.rotate(ang);
    }
    const top = DUCT_BACK - WALL;
    const bot = DUCT_FRONT + FACE;
    g.fillStyle = '#1b1c20';
    g.fillRect(0, top, LEN, DUCT_BACK - top);
    g.fillStyle = '#33353b';
    g.fillRect(0, DUCT_BACK, LEN, DUCT_FRONT - DUCT_BACK);
    g.fillStyle = 'rgba(200,190,170,.13)';
    g.fillRect(0, -0.7, LEN, 1.4);
    g.fillStyle = '#18191c';
    g.fillRect(0, DUCT_FRONT, LEN, FACE * 0.5);
    g.fillStyle = '#0f1012';
    g.fillRect(0, DUCT_FRONT + FACE * 0.5, LEN, FACE * 0.5);
    line(g, 'rgba(220,200,160,.26)', 1, [[0, top + 0.6], [LEN, top + 0.6]]);
    line(g, 'rgba(205,195,175,.17)', 1, [[0, DUCT_FRONT + 0.5], [LEN, DUCT_FRONT + 0.5]]);
    for (let d = 6; d < LEN; d += 14) oval(g, 'rgba(150,150,160,.22)', d, DUCT_FRONT + 3, 0.6, 0.6);
    // Its flange at the hinge end, and its open end (the coal runs off it).
    g.fillStyle = '#26282d';
    g.fillRect(-1, DUCT_FRONT - 1, 4, FACE + 2.5);
    g.strokeStyle = INK;
    g.lineWidth = 1.5;
    g.strokeRect(0, top, LEN, bot - top);
    line(g, 'rgba(0,0,0,.6)', 1, [[LEN - 1.5, top], [LEN - 1.5, bot]]);
    g.restore();
    // The far hanger: whole, then snapped, its lower half swinging from the truss.
    const hang = [FAR - 2, ROOF + 30];
    if (snapAt < 0) line(g, '#0d0e10', 2.4, [hang, [FAR - 2, onLength(LEN - 2, WALL - DUCT_BACK)[1]]]);
    else {
      const t = (clock - snapAt) / 1000;
      const sw = Math.sin(t * 5) * Math.exp(-t * 1.2) * 0.5;
      const len = hingeY + 30 - ROOF - 40;
      line(g, '#0d0e10', 2.4, [hang, [hang[0] + Math.sin(sw) * len, hang[1] + Math.cos(sw) * len]]);
    }
  }

  // ---------- Stepping ----------
  const heelSparks = (n, v0) => {
    const th = slopeAt(x);
    bits.burst('spark', x - 6, chuteY(x) + 0.5, n, { v: v0, g: 420, life: 340, dir: Math.PI + th - 0.25, spread: 0.6 });
  };
  function stepRide(dt) {
    const sd = dt / 1000;
    const th = slopeAt(x);
    // Down the iron on his boots: gravity along the slope, the grit's drag, held in a band so the shot can follow.
    v = Math.min(250, Math.max(110, v + (620 * Math.sin(th) - 90) * sd));
    x += v * Math.cos(th) * sd;
    black = clamp01((CHUTE.x0 + 5 - x) / 60);
    if (x > CHUTE.x0 && Math.random() < dt / 32) heelSparks(2, 150);
    once('scrape0', () => (play('scrape'), playAt('rumble', 0, 0.5)));
    if (x >= CHUTE.x0 + 4) once('out', () => (play('swoosh'), play('scrape'), K.kick(0.25)));
    // The cut cable spits as he comes under it.
    if (x > DUCK[0] - 70) once('spit', () => {
      const [ex, ey] = cableEnd(DUCK, clock);
      bits.burst('spark', ex, ey, 16, { v: 220, g: 500, life: 520 });
      playAt('zap', 0, 0.7);
    });
    if (x > DUCK[0] - 12) once('ducked', () => play('cloth'));
    if (x > HEAR_X && cat.mode === 'groom') {
      cat.mode = 'spot';
      cat.t = 0;
      play('mew');
    }
    if (x >= SKID_X) {
      ph = 'skid';
      pt = 0;
      dec = (v * v) / (2 * Math.max(20, BREAK_AT - x));
      play('scrape');
      play('clank');
    }
  }
  function stepSkid(dt) {
    const sd = dt / 1000;
    v = Math.max(0, v - dec * sd);
    x = Math.min(BREAK_AT, x + v * sd);
    if (Math.random() < dt / 12) heelSparks(3, 120 + v * 0.6);
    if (v < 4 || x >= BREAK_AT - 0.3) {
      x = BREAK_AT;
      v = 0;
      ph = 'break';
      pt = 0;
      s = x - HINGE;
      K.kick(0.12);
    }
  }
  function stepBreak(dt) {
    // A beat, eye to eye with the cat; then it groans and dips a little on its hinge; the far hanger snaps and the length swings down.
    if (snapAt < 0) {
      if (pt > 650) once('groan', () => (play('groan'), play('creak'), K.kick(0.2)));
      ang = pt < 650 ? 0 : 0.05 * ease(clamp01((pt - 650) / 500)) + Math.sin(pt / 40) * 0.004;
      if (pt > 1550) {
        snapAt = clock;
        catFall();
        play('chainsnap');
        play('snap');
        play('crash');
        K.kick(0.55);
        const [ex, ey] = onLength(LEN, WALL);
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
    // Dec 8, later (Adrian: landing in the room "shouldn't have a delay"): the road takes over 0.8 s after you land (was 5.4 s), just as
    // the length tears off; the room fades in from black on the road's side.
    if (t > LAND_HOLD) finish();
  }

  // ---------- The camera ----------
  const blend = (a, b, u) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: Math.exp(mix(Math.log(a.z), Math.log(b.z), u)) });
  function camWant() {
    if (ph === 'ride') {
      const y = chuteY(x);
      // Held on the bore's mouth till he's out; off him, wide onto the whole room below (the reveal); then down the chute onto the cat.
      const mouth = { x: 300, y: -140, z: 2.3 };
      const near = { x: x + 70, y: y - 22, z: 2.1 };
      const wide = { x: Math.max(760, x + 200), y: 70, z: 1.05 };
      const cat2 = { x: (x + FAR) / 2 + 20, y: y - 14, z: 1.55 };
      if (x < CHUTE.x0 + 20) return [mouth, 6];
      let c = blend(near, wide, ease(clamp01((x - 250) / 200)));
      c = blend(c, cat2, ease(clamp01((x - 680) / 180)));
      return [c, 3.6];
    }
    if (ph === 'skid') return [{ x: (x + FAR) / 2 + 10, y: hingeY - 26, z: 1.8 }, 3.5];
    if (ph === 'break') return snapAt < 0 ? [{ x: HINGE + 70, y: hingeY - 20, z: 2 }, 3] : [{ x: HINGE + 140, y: 150, z: 1.3 }, 3.4];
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
      if (chute?.px !== K.px) chute = bakeChute(K.px);
      bakeDrive(K.px);
      if (ph === 'ride') stepRide(dt);
      else if (ph === 'skid') stepSkid(dt);
      else if (ph === 'break') stepBreak(dt);
      else if (ph === 'air') stepAir(dt);
      else stepLand(dt);
      stepCat(dt);
      bits.step(dt);
      K.decay(dt);
      // The room's engine, louder the nearer: a beat each stroke; its hum.
      const near = clamp01(x / OPEN);
      if (Math.floor(clock / 1700) !== Math.floor((clock - dt) / 1700)) playAt('thud', 0, ph === 'land' ? 0.9 : 0.15 + 0.5 * near);
      if (ph !== 'land' && Math.floor(clock / 3000) !== Math.floor((clock - dt) / 3000)) play('hum');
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
      g.drawImage(chute.c, CBOX[0], CBOX[1], CBOX[2], CBOX[3]);
      if (!loose?.hit) drawLength(g);
      drawCat(g, clock);
      drawYou(g, clock);
      // The cable he ducks hangs in front of him.
      drawCable(g, DUCK, clock);
      bits.draw(g);
      lightDrive(g, clock);
      // The landing's ring on the plate.
      if (ph === 'land') {
        const t = clock - landAt;
        if (t < 500) {
          g.globalCompositeOperation = 'lighter';
          glow(g, '255,220,170', landX + 6, DECK, 30 + t * 0.25, 0.4 * (1 - t / 500), 3 + t * 0.012);
          g.globalCompositeOperation = 'source-over';
        }
      }
      const fade = ph === 'land' ? ease(clamp01((clock - landAt - (LAND_HOLD - 350)) / 350)) : 0;
      K.post(g, view, { black: Math.max(black, fade), bars: 1, vig: 1, grain: GRAIN, glide: 900 });
      return 'play';
    },
    // Skip goes to the next part you play: the road past the room.
    skip: () => finish(),
    playing: () => false,
    phase: () => ph,
    holdMoves: () => false,
    pad: () => false,
    close() {},
  };
}
