// Area 13's run from the cage (Dec 1, sixth build: "The Old Station"; layout clockmap.js, art station.js). What campaign.js's createRoad
// can't do itself. It calls `start` when the cage opens, `before` ahead of each step (the train's cars), `after` it (dogs, the hatch, the
// door, soldiers, the rocket man, the train ride, the window), `reset` at a respawn and `camp` for the page. `after` says 'caught' (back to
// the flag) or 'done' (you're through room 6's window).
// Adrian's: the dogs (a bite is the flag), soldiers whose rounds only knock you (on the train they knock you off), the rocket opening the
// hole, the train under it, the window you jump into, the train stopping once you're in. Every rule and number mine, unseen.
import { GUNS, KEY, KNOCK_UP, PH, PISTOL, PW, RIFLE, WALL_H, push } from './sim.js';
import {
  BENCH, CEIL, CREAK, KNOCK, LIP, RIDERS, RIDER_VX, FREE, GREG_AT, HALL, HATCHES, LAMP_EVERY, LAMPS, RACK_GO, SHELVES, lampFoot, PITCH, ROCKET, ROOF, SHAFT, SILL, SLAM, TOP, TRAIN, TUNNEL, WALL, WINDOW, carX, prog,
} from './clockmap.js';

const HUMAN = 0;
const FALL_AT = 700;
// The dogs. You run 6.5 a step, so even a yapper only catches you if you stop or slip. w, h: the body; leap: off an edge; up: up a row.
export const KINDS = [
  { k: 'hound', run: 5.6, w: 23, h: 20, leap: -15, up: -17, carry: 1.3 },
  { k: 'yapper', run: 6.3, w: 16, h: 13, leap: -13, up: -17, carry: 1.3 },
  { k: 'brute', run: 4.6, w: 32, h: 28, leap: -18, up: -18, carry: 1.6 },
  { k: 'spring', run: 5.1, w: 23, h: 20, leap: -16, up: -18, carry: 1.4 },
];
// Greg (Dec 3, Adrian: on the right as you come out of the cage, chasing you; the dog run's hatch and its pack are gone). He's up after a
// beat (`GREG_WAKE`), barking, and comes after you from GREG_AT.
const GREG = { k: 'greg', run: 6, w: 27, h: 23, leap: -16, up: -18, carry: 1.4 };
const GREG_WAKE = 30;
// Greg on a leash he can't see (Dec 3, Adrian: always near you; faster when far, slower when near): his run eases from GREG_NEAR_RUN at
// GREG_NEAR or closer to GREG_FAR_RUN at GREG_FAR or more. You run 6.5, so close up he only has you if you stop or slip.
const GREG_NEAR = 100;
const GREG_FAR = 260;
const GREG_NEAR_RUN = 5.2;
const GREG_FAR_RUN = 9;
// The pack behind him (Dec 3, Adrian: more dogs after you): in from the far right of the workshop, or through the waiting room's door in the
// hall, a beat apart; one left this far behind runs PACK_CATCH till it's back in the chase.
export const PACK = ['hound', 'yapper', 'hound'];
// Dec 7: where each waits, right of Greg, its coat, and how many steps after the one ahead of it it's up.
export const PACK_BY_GREG = [46, 86, 128];
export const PACK_LOOKS = [2, 3, 1];
const PACK_WAKE = 9;
const PACK_GAP = 14;
const PACK_FAR = 450;
const PACK_CATCH = 7.4;
// A dog knocked out lies there this long.
export const OUT_STEPS = 60;
const CLOSE = 12;
const CLOSE_EVERY = 40;
const CLOSE_BEAT = 20;
const GRACE = 30;
// After a respawn in the hall Greg comes through the waiting room's door this long after.
const PACK_BACK = 45;
// Soldiers: how tall, how long one takes to come up, aim, rate, range, how level you must be, the muzzle's height, the butt's shove.
export const SOLDIER_H = 42;
export const UP_STEPS = 8;
export const AIM_STEPS = 22;
export const FIRE_EVERY = 42;
export const FIRE_RANGE = 760;
const LEVEL = 50;
const MUZZLE = 26;
const SHOVE_EVERY = 20;
const POINT_BLANK = 60;
// On the roofs: how near a hatch you are before its man comes up, how near a chaser gets before he stops to fire, his run, his hop.
const ROOF_TRIG = 420;
const CHASE_STOP = 360;
const CHASE_RUN = 5.2;
const CHASE_HOP = -12;
const CHASE_AFTER = 150;
const MAN_GAP = 34;
// The waiting room's two (Dec 7, Adrian: no guns; they come at you, fast when far, slow when close, slowest with you jumping over them,
// and after you till you're on the train, as the dogs are; later: katanas, the sticks looked bad): the dogs' feet (`moveDog`), their
// own pace, and a cut that shows itself: in reach he plants and winds up, the blade lands `CUT_HIT` steps on (knocking you back if
// you're still there), he recovers till `CUT_END`, then again no sooner than `SWING_EVERY` from the last.
const GUARD_NEAR = 90;
const GUARD_FAR = 320;
const GUARD_NEAR_RUN = 2.6;
const GUARD_FAR_RUN = 8.4;
const GUARD_UNDER = 1.4;
const CUT_START = 40;
const CUT_REACH = 36;
const CUT_HIT = 5;
const CUT_END = 12;
const SWING_EVERY = 26;
const GUARD_GAP = 28;
// The pistol man who jumps down after you (Dec 7, Adrian: "keeps firing at me"): a quicker aim and rate than the rifles, rounds that
// knock like theirs (the pistol's own shove would throw you off every time).
const PISTOL_AIM = 14;
const PISTOL_EVERY = 30;
// The rocket man's rockets: their blast's reach (dogs and you), its shove on you.
const BLAST_R = 70;
const BLAST_PUSH = [18, -10];
const ROCKET_R = 16;
// The falling lamps: their fall (px a step, squared), a lamp's size, how near one lands to count as a close call.
export const LAMP_G = 1.6;
const LAMP_W = 12;
const LAMP_H = 19;
const LAMP_CLOSE = 70;
// You run 6.5 a step; a far rack's lamp lands this far behind you at that pace.
const RUN_STEP = 6.5;
const LAMP_MISS = 40;
// Where a lamp is `age` steps after it goes over (its foot); null once it's on the floor.
export const lampY = (l, age) => {
  const y = lampFoot(l) + 0.5 * LAMP_G * age * age;
  return y < TOP ? y : null;
};
// Under the sill, and the window is still coming: anything lower than this when it reaches you hits the wall.
const LOW = SILL;

// A floor's top at x (a ramp slopes from its left end).
export const topAt = (p, x) => (p.ramp ? p.y + ((Math.max(p.x, Math.min(p.x + p.w, x)) - p.x) / p.w) * p.ramp : p.y);
export const FORK_FRONT = 46;

export function createClock({ game, me, floors, keys }) {
  // The train's cars, and room 6's floor (off the map until its window comes): floors the room moves itself.
  const cars = Array.from({ length: TRAIN.n }, (_, k) => ({ x: carX(k), y: ROOF, w: TRAIN.car, kind: 'car', ck: true, car: k }));
  const room6 = { x: 1e6, y: SILL, w: WINDOW.w, kind: 'room6', ck: true };
  floors.push(...cars, room6);
  let tick = 0;
  let dogs = [];
  let nextId = 5000;
  let queue = [];
  let grace = 0;
  let wasG = true;
  let held = 0;
  let closes = 0;
  let here = 0;
  // The waiting room's door: null open, 0.. steps since you slammed it (it bursts at SLAM.hold).
  let slamT = null;
  // Soldiers: the waiting room's two, then one per roof hatch.
  let sols = [];
  // The rocket man: -1 not come yet, 0.. steps since he came through the door; his rockets; their blasts; the west wall (null whole).
  let rkT = -1;
  let rockets = [];
  let blasts = [];
  let wallT = null;
  let fired = 0;
  // The train: the cars' run before you're on (`off`, and how many cars have gone by, `shift`), steps since you landed (null before), the
  // window's x (null till it comes), done once you're in.
  let off = 0;
  let shift = 0;
  let rideT = null;
  let portal = null;
  let glass = false;
  let done = false;
  let flagAt = 0;
  // The racks: each shelf's tick when it gave (null: still up), each lamp's tick when it went over (null), and the lamps that hit something.
  let shelfGo = SHELVES.map(() => null);
  let lampRel = LAMPS.map(() => null);
  let lampHit = new Set();
  // Out through the hole (Dec 7): steps since the film began (null: not playing), where you're held till he knocks you, whether he has,
  // and the three still to jump down after you.
  let knockT = null;
  let hold = null;
  let knocked = false;
  let riderQ = [];

  const newDog = (x, y, f, kind, more = {}) => ({ id: nextId++, x, y, vx: 0, vy: 0, f, g: true, kind, look: kind < 0 ? 0 : 1 + (nextId % 4), t: 0, near: 0, wake: 0, out: 0, ...more });
  const spec = (d) => d.spec ?? (d.kind < 0 ? GREG : KINDS[d.kind]);
  // A guard's pace: slowest with you in the air over him, then eased from near to far.
  const guardPace = (m) => {
    const dx = Math.abs(me.x - m.x);
    if (!me.g && dx < 70 && me.y < m.y - 10) return GUARD_UNDER;
    const u = Math.max(0, Math.min(1, (dx + Math.abs(me.y - m.y) - GUARD_NEAR) / (GUARD_FAR - GUARD_NEAR)));
    return GUARD_NEAR_RUN + (GUARD_FAR_RUN - GUARD_NEAR_RUN) * u;
  };
  const GUARD = { k: 'guard', w: 22, h: SOLDIER_H, leap: -15, up: -18, carry: 1.3, pace: guardPace };
  const fx = (k, x, y, f = 1, id = HUMAN) => game.fx.push({ k, id, x, y, f });
  const floorAt = (x, y) => floors.find((p) => x >= p.x - 4 && x <= p.x + p.w + 4 && Math.abs(topAt(p, x) - y) < 3);
  const landOn = (x, was, now) => floors.find((p) => x > p.x - 4 && x < p.x + p.w + 4 && was <= topAt(p, x) + 1 && now >= topAt(p, x));
  const inTunnel = (x) => x > TUNNEL.x0 && x < TUNNEL.x1;
  const onTrain = () => rideT !== null && !done;
  // A close call counts every time; its heartbeat at most every CLOSE_BEAT steps (Dec 7: the lamp room beat twenty times in two seconds).
  let beatAt = -CLOSE_BEAT;
  const closeCall = (f) => {
    closes++;
    if (tick - beatAt < CLOSE_BEAT) return;
    beatAt = tick;
    fx('close', me.x, me.y - PH / 2, f);
  };

  // Walls the page doesn't draw: the hall's west wall till the rocket, the shaft's far side, the door you slammed (till it bursts).
  const wall = (id, x, y, more) => ({ id, o: -1, x, y, hp: 1e9, t: 1e9, full: 1e9, riser: 1, block: 1, ...more });
  function setWalls() {
    game.walls = game.walls.filter((w) => !w.ck9);
    const stack = (id, x, y, n) => {
      for (let k = 0; k < n; k++) game.walls.push(wall(id - k, x, y - k * WALL_H, { ck9: 1 }));
    };
    if (wallT === null) stack(-600, WALL.x, WALL.y, 4);
    // Only while you're still coming down it: once you're on the train the shaft is gone behind you. Dec 8: four high, its top just under
    // the armoury's floor (six stood 146 over it and stopped the jump to the lip).
    if (rideT === null) stack(-620, SHAFT.x0, ROOF - 40, 4);
    if (slamT !== null && slamT < SLAM.hold) stack(-640, SLAM.x, SLAM.y, 3);
  }

  function resetTrain() {
    rideT = null;
    portal = null;
    glass = false;
    room6.x = 1e6;
    sols = sols.filter((s) => !s.roof);
    HATCHES.forEach((h, i) => sols.push({ roof: true, i, x: h.x, y: ROOF, chase: h.chase, t: -1, f: -1, vx: 0, vy: 0, g: true, aim: 0, shot: FIRE_EVERY, shove: 0, gone: false }));
  }

  function reset(at) {
    here = prog(at.x, at.y);
    flagAt = at.x;
    const hall = at.y === HALL;
    dogs = [];
    queue = [];
    grace = GRACE;
    me.zp = 0;
    slamT = null;
    rkT = -1;
    rockets = [];
    blasts = [];
    fired = 0;
    // What the rocket blew stays blown.
    if (wallT !== null) wallT = 999;
    // Back in the hall, they're already up and after you (held while your grace lasts).
    const stand = (x, sit) => ({ roof: false, x, y: TOP, chase: false, sit, t: hall ? UP_STEPS : -1, f: -1, vx: 0, vy: 0, g: true, aim: 0, shot: SWING_EVERY, shove: 0, gone: false, spec: GUARD, near: 0, wake: 0, out: 0 });
    sols = [stand(SLAM.x - 400, true), stand(SLAM.x - 830, false)];
    knockT = null;
    hold = null;
    knocked = false;
    riderQ = [];
    resetTrain();
    // The racks: back on the wall from the workshop; already down if you're back in the hall.
    shelfGo = SHELVES.map(() => (hall ? -999 : null));
    lampRel = LAMPS.map(() => (hall ? -999 : null));
    lampHit = new Set();
    // Greg: from the right in the workshop, or through the waiting room's door behind you in the hall.
    queue.push(hall ? { at: PACK_BACK, x: SLAM.x - 900, y: TOP, kind: -1 } : { at: 0, x: GREG_AT.x, y: GREG_AT.y, kind: -1, wake: GREG_WAKE });
    // Dec 7 (Adrian: more dogs on the right where Greg stays; when the cage breaks he's first after you, the other three behind him):
    // in the workshop the pack waits in a line on Greg's right (cage.js draws them there through the film) and wakes a beat after him,
    // one by one. Their coats are fixed so the film's dogs are the same dogs. Back in the hall they still come through the door.
    PACK.forEach((name, n) => {
      const kind = KINDS.findIndex((k) => k.k === name);
      if (hall) queue.push({ at: PACK_BACK + (n + 1) * PACK_GAP, x: SLAM.x - 900, y: TOP, kind, look: PACK_LOOKS[n] });
      else queue.push({ at: 0, x: GREG_AT.x + PACK_BY_GREG[n], y: GREG_AT.y, kind, look: PACK_LOOKS[n], wake: GREG_WAKE + (n + 1) * PACK_WAKE });
    });
    setWalls();
  }

  // ---------- The train ----------
  function before() {
    tick++;
    if (rideT === null) {
      // The cars running under the shaft (nobody is on them yet), round and round.
      const run = TRAIN.v * tick;
      off = run % PITCH;
      shift = Math.floor(run / PITCH);
      cars.forEach((c, k) => (c.x = carX(k, off)));
      // You're coming down onto them: they stop under you (from here on the tunnel runs past instead). Never down a gap as you land.
      if (inTunnel(me.x) && me.vy > 0 && me.y < ROOF && me.y + me.vy + 2 >= ROOF && me.x < SHAFT.x1 + 200) {
        rideT = 0;
        const c = cars.reduce((a, b) => (Math.abs(b.x + b.w / 2 - me.x) < Math.abs(a.x + a.w / 2 - me.x) ? b : a));
        if (me.x < c.x + 16) me.x = c.x + 16;
        if (me.x > c.x + c.w - 16) me.x = c.x + c.w - 16;
        // Planted (Dec 7): the run down the hall doesn't carry on along the roof, so a jump at a gap you land beside carries you over.
        me.vx = 0;
        // Dropped straight down the shaft, no film (Dec 8, Adrian): play just goes on, and the three jump down after you a beat later.
        if (knockT === null) riderQ = RIDERS.map((r) => ({ ...r, dt: r.dt + DROP_WAIT }));
        fx('trainland', me.x, ROOF);
        // The dogs stay up in the station (Dec 7): they chased your x back through rooms the ride hides and fell onto the cars.
        dogs = [];
        queue = [];
        // Nor his rockets: what was still flying burst up in the rock the ride hides (Dec 7).
        rockets = [];
        blasts = [];
        setWalls();
        // The men under the hatches ride the cars where they stopped.
        for (const m of sols) if (m.roof) m.x += off;
      }
    }
    if (portal !== null && !done) {
      portal -= TRAIN.v;
      room6.x = portal;
    }
  }

  function moveRide() {
    if (!onTrain()) return null;
    rideT++;
    if (rideT % 14 === 0) fx('trainchuff', me.x, ROOF, 1, -1);
    if (rideT === WINDOW.warn) fx('trainhorn', me.x, ROOF, 1, -1);
    if (rideT === WINDOW.after) {
      portal = me.x + WINDOW.ahead;
      room6.x = portal;
    }
    // Down between two cars: the line has you.
    if (me.y > ROOF + 30) return 'caught';
    if (portal === null) return null;
    // The window reaches you: in the air over its sill, you're through the glass; lower, it's the wall over the small bore.
    if (me.x + PW / 2 > portal && !glass) {
      if (me.y > LOW + 1) {
        fx('swept', me.x, me.y - PH / 2, -1);
        return 'caught';
      }
      glass = true;
      fx('glass', portal, SILL - 50, 1);
      closes++;
    }
    if (glass && me.g && me.y === SILL && me.x >= room6.x) {
      done = true;
      fx('trainstop', me.x, SILL, 1, -1);
      return 'done';
    }
    return null;
  }

  // ---------- Dogs ----------
  function moveDog(d) {
    const s = spec(d);
    d.t++;
    if (d.near > 0) d.near--;
    if (d.out) {
      d.out++;
      d.x += d.vx;
      d.vx *= 0.82;
      d.y = Math.min(d.floor, d.y + d.vy);
      d.vy = d.y >= d.floor ? 0 : d.vy + 1.6;
      // Up again and after you (Dec 7: a lamp on Greg used to take him off the run for good).
      if (d.out > OUT_STEPS) Object.assign(d, { out: 0, vx: 0, vy: 0, g: !!floorAt(d.x, d.y), wake: 0 });
      return;
    }
    if (d.wake > 0 && d.g) {
      d.wake--;
      return;
    }
    let dir = Math.sign(me.x - d.x) || d.f;
    // Not down the shaft after you: they stop at the hole and bark.
    if (d.g && d.y === HALL && d.x + dir * (s.w / 2 + 8) < WALL.x + 6) {
      dir = 0;
      if (d.t % 40 === 0 && !d.spec) fx('bark', d.x, d.y, -1, -1);
    }
    if (d.g) {
      d.f = dir || d.f;
      const gap = Math.abs(me.x - d.x) + Math.abs(me.y - d.y);
      const run = s.pace ? s.pace(d) : d.kind < 0 ? GREG_NEAR_RUN + (GREG_FAR_RUN - GREG_NEAR_RUN) * Math.max(0, Math.min(1, (gap - GREG_NEAR) / (GREG_FAR - GREG_NEAR))) : gap > PACK_FAR ? Math.max(s.run, PACK_CATCH) : s.run;
      d.vx = dir * run;
      const top = floorAt(d.x, d.y);
      if (top?.ramp) d.y = topAt(top, d.x);
      const ahead = d.x + dir * (s.w / 2 + 6);
      if (dir && !floorAt(ahead, d.y) && !floors.some((p) => p.ramp && ahead >= p.x && ahead <= p.x + p.w && Math.abs(topAt(p, ahead) - d.y) < 14)) Object.assign(d, { vy: s.leap, vx: dir * run * s.carry, g: false });
      // Up to a row you're standing on. Never at you in the air, or jumping over one would never work.
      else if (me.g && me.y < d.y - 40 && me.y > d.y - 170 && Math.abs(me.x - d.x) < 170) Object.assign(d, { vy: s.up, g: false });
    } else d.vy = Math.min(d.vy + 1.6, 20);
    const was = d.y;
    if (game.walls.some((w) => w.block && Math.abs(d.x + d.vx - w.x) < 15 + s.w / 2 && d.y > w.y - WALL_H && d.y - s.h < w.y)) {
      d.vx = 0;
      if (slamT !== null && slamT < SLAM.hold && Math.abs(d.x - SLAM.x) < 60 && d.t % 18 === 0) fx('claw', SLAM.x, SLAM.y, 1, -1);
    }
    d.x += d.vx;
    d.y += d.vy;
    const pl = d.vy >= 0 && landOn(d.x, was, d.y);
    if (pl) Object.assign(d, { y: topAt(pl, d.x), vy: 0, g: true });
    else d.g = !!(d.g && floorAt(d.x, d.y));
  }

  function bite(d) {
    if (d.out) return false;
    const s = spec(d);
    const dx = Math.abs(me.x - d.x);
    const over = me.y > d.y - s.h && me.y - PH < d.y;
    if (me.i === 0 && grace <= 0 && dx < (PW + s.w) / 2 - 6 && over) return true;
    if (!d.near && (me.i > 0 || !me.g) && dx < (PW + s.w) / 2 + CLOSE && me.y > d.y - s.h - CLOSE && me.y - PH < d.y + CLOSE) {
      d.near = CLOSE_EVERY;
      closeCall(d.f);
    }
    return false;
  }

  function knock(d, y, from) {
    Object.assign(d, { out: 1, floor: y, g: false, vx: (d.x < from ? -1 : 1) * (4 + Math.random() * 3), vy: -6 });
    fx('yelp', d.x, d.y, -1, -1);
  }

  function letOut() {
    for (const q of queue) {
      if (q.at-- > 0) continue;
      const f = Math.sign(me.x - q.x) || 1;
      dogs.push(newDog(q.x, q.y, f, q.kind, { wake: q.wake ?? 0, ...(q.look != null && { look: q.look }) }));
      fx('bark', q.x, q.y, f, -1);
      q.done = true;
    }
    queue = queue.filter((q) => !q.done);
  }

  // ---------- The racks ----------
  function moveRacks() {
    const inRoom = Math.abs(me.y - TOP) < 60;
    SHELVES.forEach((sh, i) => {
      if (shelfGo[i] !== null || !inRoom) return;
      // Only with you there to set it off (not if you're already through, as after a respawn further on).
      const go = sh.lead === null ? me.x <= RACK_GO && me.x > RACK_GO - 300 : me.x <= sh.x1 + sh.lead && me.x > sh.x0;
      if (!go) return;
      // The near rack: its top shelf a beat after the lower one.
      shelfGo[i] = tick + (sh.lead === null ? (sh.row - 1) * 5 : 0);
      if (sh.lead === null && sh.row === 1) fx('wreck', sh.x1 + 10, TOP, 1, -1);
      // The near rack, behind you: right to left along it, one every LAMP_EVERY steps.
      if (sh.lead === null) LAMPS.map((l, k) => [l, k]).filter(([l]) => l.shelf === i).sort((a, b) => b[0].x - a[0].x).forEach(([, k], n) => (lampRel[k] = shelfGo[i] + CREAK + n * LAMP_EVERY));
    });
    // The far rack, ahead: once its shelf has given, each lamp hangs on it till you step under, then goes over, timed to land just behind
    // you at a flat-out run (`LAMP_MISS`). Slow down or stop under it and it's on you.
    LAMPS.forEach((l, k) => {
      const go = shelfGo[l.shelf];
      if (lampRel[k] !== null || go === null || SHELVES[l.shelf].lead === null || tick < go + CREAK) return;
      const fall = Math.sqrt((2 * Math.max(0, TOP - PH - lampFoot(l))) / LAMP_G);
      if (me.x <= l.x + RUN_STEP * fall - LAMP_MISS) lampRel[k] = tick;
    });
    SHELVES.forEach((sh, i) => shelfGo[i] === tick && fx('shelfgive', sh.x1, sh.y, 1, -1));
    LAMPS.forEach((l, k) => {
      const rel = lampRel[k];
      if (rel === null || rel > tick || lampHit.has(k)) return;
      const age = tick - rel;
      const y = lampY(l, age);
      if (y === null) {
        if (lampY(l, age - 1) === null) return;
        lampHit.add(k);
        fx('lampsmash', l.x, TOP, 1, -1);
        if (Math.abs(me.x - l.x) < LAMP_CLOSE && me.y > TOP - 80) {
          closeCall(1);
        }
        return;
      }
      const over = (x, top, bot, w) => Math.abs(x - l.x) < (w + LAMP_W) / 2 && y > top && y - LAMP_H < bot;
      // On you: knocked back the way you came, toward Greg. A dash goes under it.
      if (me.i === 0 && grace <= 0 && over(me.x, me.y - PH, me.y, PW)) {
        lampHit.add(k);
        fx('lampsmash', l.x, y - LAMP_H / 2, 1, -1);
        hitMe(1);
        return;
      }
      const d = dogs.find((q) => !q.out && over(q.x, q.y - spec(q).h, q.y, spec(q).w));
      if (d) {
        lampHit.add(k);
        fx('lampsmash', l.x, y - LAMP_H / 2, 1, -1);
        knock(d, d.y, l.x);
      }
    });
  }

  // ---------- Soldiers ----------
  const hitMe = (dir) => me.i === 0 && push(game, me, dir * GUNS[RIFLE].knock, KNOCK_UP, -1) && game.fx.push({ k: 'hit', id: HUMAN, x: me.x, y: me.y - PH / 2, f: dir });
  function fireAt(m) {
    const pistol = m.gun === PISTOL;
    m.shot++;
    if (m.shove > 0) m.shove--;
    const dx = me.x - m.x;
    if (Math.abs(dx) > 20) m.f = Math.sign(dx);
    if (Math.abs(dx) < 17 && me.y > m.y - SOLDIER_H && me.y - PH < m.y && !m.shove && grace <= 0 && hitMe(m.f)) m.shove = SHOVE_EVERY;
    // Up close he uses the butt, never a round that starts inside you (Dec 7: those couldn't be jumped).
    if (Math.abs(me.y - m.y) > LEVEL || Math.abs(dx) > FIRE_RANGE || Math.abs(dx) < POINT_BLANK || grace > 0 || me.zp) {
      m.aim = 0;
      return false;
    }
    if (++m.aim < (pistol ? PISTOL_AIM : AIM_STEPS) || m.shot < (pistol ? PISTOL_EVERY : FIRE_EVERY)) return true;
    // Not through his own man (Dec 7: the waiting room's two knocked you back and forth between them under the bunk).
    if (sols.some((o) => o !== m && !o.gone && o.t >= UP_STEPS && o.roof === m.roof && Math.abs(o.y - m.y) < 10 && (o.x - m.x) * m.f > 0 && (me.x - o.x) * m.f > 0)) return true;
    m.shot = 0;
    const y = m.y - MUZZLE;
    const gun = GUNS[pistol ? PISTOL : RIFLE];
    game.bullets.push({ id: game.nextId++, x: m.x + m.f * PW, y, vx: m.f * gun.speed, vy: 0, o: -1, t: gun.life, k: GUNS[RIFLE].knock, g: pistol ? PISTOL : RIFLE });
    fx('shot', m.x, y, m.f, -1);
    return true;
  }
  function moveSoldiers() {
    for (const m of sols) {
      if (m.gone || m.t === -2) continue;
      if (m.t === -1) {
        if (m.roof) {
          if (!onTrain() || rideT < 20) continue;
          const go = m.chase ? me.x - m.x > CHASE_AFTER : Math.abs(me.x - m.x) < ROOF_TRIG;
          if (!go) continue;
        } else if (Math.abs(me.x - m.x) > (m.sit ? 520 : 600) || Math.abs(me.y - m.y) > 140) continue;
        m.t = 0;
        m.f = Math.sign(me.x - m.x) || -1;
        fx(m.roof ? 'hatchup' : 'halt', m.x, m.y, m.f, -1);
        continue;
      }
      m.t++;
      if (m.t < UP_STEPS) continue;
      // The window sweeps the roofs clear as it comes.
      if (m.roof && portal !== null && m.x > portal - 10) {
        m.gone = true;
        fx('yelp', m.x, m.y - 30, 1, -1);
        continue;
      }
      if (m.roof && !m.g) {
        const was = m.y;
        m.vy = Math.min(m.vy + 1.6, 20);
        m.y += m.vy;
        m.x += m.vx;
        const pl = landOn(m.x, was, m.y);
        if (pl) Object.assign(m, { y: pl.y, vy: 0, g: true, vx: 0 });
        if (m.y > ROOF + 60) m.gone = true;
        continue;
      }
      if (!m.roof) {
        moveGuard(m);
        continue;
      }
      const aiming = fireAt(m);
      // A chaser runs at you till he's near enough, hopping the gaps; he stops to fire.
      if (m.chase && !(aiming && Math.abs(me.x - m.x) < CHASE_STOP)) {
        const dir = Math.sign(me.x - m.x) || 1;
        m.f = dir;
        // Never into the back of another man (Dec 7: they all stopped CHASE_STOP short of you and stood in one heap).
        if (sols.some((o) => o !== m && o.roof && !o.gone && o.t >= UP_STEPS && o.g && Math.abs(o.y - m.y) < 10 && (o.x - m.x) * dir > 0 && Math.abs(o.x - m.x) < MAN_GAP)) continue;
        const nx = m.x + dir * CHASE_RUN;
        if (!floorAt(nx + dir * 12, m.y)) Object.assign(m, { g: false, vy: CHASE_HOP, vx: dir * CHASE_RUN * 1.4 });
        else m.x = nx;
      }
    }
  }
  // A guard: off once you're on the train; held while your grace lasts; otherwise after you on the dogs' feet, the katana when you're in reach.
  function moveGuard(m) {
    // The two who jumped after you (`rider`) stay; off the cars and down, they're gone.
    if (onTrain() && !m.rider) {
      m.gone = true;
      return;
    }
    if (m.rider && m.y > ROOF + 60) {
      m.gone = true;
      return;
    }
    // The window sweeps them off as it does the hatch men.
    if (m.rider && portal !== null && m.x > portal - 10) {
      m.gone = true;
      fx('yelp', m.x, m.y - 30, 1, -1);
      return;
    }
    if (grace > 0 && m.g) {
      m.vx = 0;
      return;
    }
    m.shot++;
    const dx = me.x - m.x;
    const level = me.y > m.y - SOLDIER_H && me.y - PH < m.y;
    if (m.shot === CUT_HIT && grace <= 0 && level && dx * m.f > -8 && Math.abs(dx) < CUT_REACH) hitMe(m.f);
    // Planted through the cut.
    if (m.shot < CUT_END) {
      m.vx = 0;
      return;
    }
    moveDog(m);
    if (me.i === 0 && level && Math.abs(dx) < CUT_START && m.g && m.shot >= SWING_EVERY) {
      m.shot = 0;
      m.f = Math.sign(dx) || m.f;
      fx('swish', m.x, m.y - 30, m.f, -1);
    }
    // Never in one heap: the one further from you keeps a step behind the other.
    for (const o of sols) {
      if (o === m || o.roof || o.gone || o.t < UP_STEPS || Math.abs(o.y - m.y) > 4 || Math.abs(o.x - m.x) >= GUARD_GAP) continue;
      if (Math.abs(me.x - m.x) > Math.abs(me.x - o.x)) m.x = o.x + Math.sign(m.x - o.x || -1) * GUARD_GAP;
    }
  }
  // Their rounds: stopped by the bench, and they knock down a dog they meet.
  function moveRounds() {
    for (const b of game.bullets) {
      if (b.o !== -1 || b.t <= 0) continue;
      const a = b.x - b.vx;
      const lo = Math.min(a, b.x);
      const hi = Math.max(a, b.x);
      if (b.y > BENCH.y - BENCH.h && b.y < BENCH.y && hi > BENCH.x0 && lo < BENCH.x1) {
        b.t = 0;
        fx('thud', b.vx > 0 ? BENCH.x0 : BENCH.x1, b.y, 1, -1);
        continue;
      }
      for (const d of dogs) {
        if (d.out) continue;
        const s = spec(d);
        if (d.x + s.w / 2 > lo && d.x - s.w / 2 < hi && b.y > d.y - s.h - 4 && b.y < d.y + 2) {
          knock(d, d.y, b.x - b.vx * 3);
          b.t = 0;
          break;
        }
      }
    }
  }

  // ---------- The rocket man ----------
  function blast(x, y) {
    blasts.push({ x, y, t: 0 });
    fx('rockethit', x, y, 1, -1);
    fx('boom', x, y, 1, -1);
    for (const d of dogs) if (!d.out && Math.abs(d.x - x) < BLAST_R && Math.abs(d.y - y) < BLAST_R) knock(d, d.y, x);
    if (me.i === 0 && Math.abs(me.x - x) < BLAST_R && me.y > y - BLAST_R && me.y - PH < y + 20) {
      const dir = Math.sign(me.x - x) || -1;
      if (push(game, me, dir * BLAST_PUSH[0], BLAST_PUSH[1], -1)) fx('hitbig', me.x, me.y - PH / 2, dir);
    }
  }
  function moveRocket() {
    blasts = blasts.filter((b) => ++b.t < 90);
    if (wallT !== null && wallT < 999) wallT++;
    for (const r of rockets) {
      r.t++;
      r.x += r.vx;
      r.y += r.vy;
      // Over your head: the close one.
      if (!r.near && Math.abs(r.x - me.x) < 40 && r.y < me.y - PH) {
        r.near = true;
        closeCall(-1);
      }
      // Into you.
      if (me.i === 0 && Math.abs(r.x - me.x) < ROCKET_R + PW / 2 && r.y > me.y - PH && r.y < me.y + 4) {
        r.hit = true;
        blast(r.x, r.y);
        continue;
      }
      // Into the west wall (the first one blows it in), out through the hole against the shaft's far side, or the floor.
      if (wallT === null && r.x <= WALL.x + 8) {
        r.hit = true;
        wallT = 0;
        blast(WALL.x + 10, r.y);
        fx('wallblow', WALL.x, WALL.y, -1, -1);
        setWalls();
        continue;
      }
      if (r.x <= SHAFT.x0 + 10 || r.y >= HALL - 2 && r.x > WALL.x || r.t > 120) {
        r.hit = true;
        blast(Math.max(r.x, SHAFT.x0 + 10), Math.min(r.y, r.x > WALL.x ? HALL - 4 : r.y));
      }
    }
    rockets = rockets.filter((r) => !r.hit);
    const inHall = me.x < ROCKET.x - 40 && me.x > SHAFT.x0 && me.y <= HALL + 4 && me.y > HALL - 200;
    if (rkT < 0) {
      if (inHall && me.x <= ROCKET.trig) {
        rkT = 0;
        fx('halt', ROCKET.x, ROCKET.y, -1, -1);
      }
      return;
    }
    rkT++;
    // The first at the west wall, over your head; the rest at you while you're still in here.
    const first = wallT === null && fired === 0;
    const due = first ? rkT === ROCKET.kneel : rkT > ROCKET.kneel && (rkT - ROCKET.kneel) % ROCKET.every === 0;
    if (!due || (!first && !inHall)) return;
    const x0 = ROCKET.x - ROCKET.tube;
    const y0 = ROCKET.y - 32;
    const [tx, ty] = first ? [WALL.x, HALL - 80] : [me.x, me.y - 18];
    const v = first ? ROCKET.v : ROCKET.v2;
    const len = Math.hypot(tx - x0, ty - y0) || 1;
    rockets.push({ x: x0, y: y0, vx: ((tx - x0) / len) * v, vy: ((ty - y0) / len) * v, t: 0, near: false, hit: false, n: fired });
    fired++;
    fx('rocketfire', x0, y0, -1, -1);
  }

  // ---------- After the step ----------
  // ---------- Out through the hole: the film (Dec 7, Adrian) ----------
  // Dec 8 (Adrian): it's played, not a film you're put in. Jump for the armoury's lip yourself: land on it and the film plays (he holds you
  // and cuts you off); fall short or drop and you're on the train with no film. Before: the film took over the moment you went out.
  // Landed on the lip: you're held where you went out till the page says he knocked you
  // (`knock(1)`, `knockOff` here), then you fall from his lip down the shaft onto the train by the rules' own landing; `knock(2)` hands you back.
  function startKnock() {
    knockT = 0;
    hold = { x: me.x, y: me.y };
    knocked = false;
    // Nothing follows you over the shaft, and nothing more comes at you while it plays.
    dogs = [];
    queue = [];
    rockets = [];
    blasts = [];
    for (const m of sols) if (!m.roof) m.gone = true;
    Object.assign(me, { vx: 0, vy: 0 });
  }
  function knockOff(n) {
    if (knockT === null) return;
    if (n === 1 && !knocked) {
      knocked = true;
      // Off his lip, shoved out over the shaft.
      Object.assign(me, { x: KNOCK.from, y: LIP.y - 2, vx: KNOCK.vx, vy: KNOCK.vy, g: false });
      return;
    }
    if (n !== 2) return;
    knockOff(1);
    // Skipped before you landed: straight onto the roof under the shaft (the landing in `before` takes it from here).
    if (rideT === null) Object.assign(me, { x: (SHAFT.x0 + SHAFT.x1) / 2, y: ROOF - 6, vx: 0, vy: 4, g: false });
    knockT = null;
    hold = null;
    grace = Math.max(grace, 12);
    riderQ = RIDERS.map((r) => ({ ...r }));
  }
  // After a plain drop, how long before the first of them jumps (the film's own length stands in for it after the lip).
  const DROP_WAIT = 24;
  // How many steps a rider falls from the shaft's mouth to the roofs, and a landing x moved onto a car (30 clear of its ends).
  const FALL_N = (() => {
    let y = CEIL + 20;
    let vy = 2;
    let n = 0;
    while (y < ROOF) (vy = Math.min(vy + 1.6, 20)), (y += vy), n++;
    return n;
  })();
  const ontoCar = (x) => {
    let best = x;
    let d = Infinity;
    for (const c of cars) {
      const v = Math.max(c.x + 30, Math.min(c.x + c.w - 30, x));
      if (Math.abs(v - x) < d) (d = Math.abs(v - x)), (best = v);
    }
    return best;
  };
  // The three, out of the shaft's mouth as the tunnel carries it off behind you: a katana, the pistol, a katana.
  function letRiders() {
    if (!onTrain() || !riderQ.length) return;
    for (const r of riderQ) {
      if (r.dt-- > 0) continue;
      // They jump for a roof, never a gap: where the drift would put them, carried onto the nearest car.
      const x = ontoCar((SHAFT.x0 + SHAFT.x1) / 2 - TRAIN.v * rideT + r.dx + RIDER_VX * FALL_N) - RIDER_VX * FALL_N;
      const base = { x, y: CEIL + 20, f: 1, vx: RIDER_VX, vy: 2, g: false, aim: 0, shove: 0, gone: false, rider: r.kind, t: UP_STEPS, sit: false };
      sols.push(r.kind === 2 ? { ...base, roof: true, chase: true, shot: PISTOL_EVERY, gun: PISTOL } : { ...base, roof: false, chase: false, shot: SWING_EVERY, spec: GUARD, near: 0, wake: 0, out: 0 });
      fx('thud', x, CEIL + 20, 1, -1);
      r.done = true;
    }
    riderQ = riderQ.filter((r) => !r.done);
  }

  function after() {
    const k = keys();
    const press = k & KEY.SHOOT && !(held & KEY.SHOOT);
    held = k;
    if (grace > 0) grace--;
    if (knockT === null && rideT === null && wallT !== null && me.g && me.x < LIP.x + LIP.out + 1 && Math.abs(me.y - LIP.y) < 4) {
      startKnock();
      return 'knock';
    }
    if (knockT !== null) {
      knockT++;
      if (!knocked) Object.assign(me, { x: hold.x, y: hold.y, vx: 0, vy: 0 });
      return onTrain() ? moveRide() : null;
    }
    letRiders();
    wasG = me.g;
    here = prog(me.x, me.y);
    // J just through the waiting room's door: slam it on them.
    if (press && slamT === null && me.x >= SLAM.from && me.x <= SLAM.to && Math.abs(me.y - SLAM.y) < 40) {
      slamT = 0;
      fx('doorslam', SLAM.x, SLAM.y, 1, -1);
      setWalls();
    }
    // Its hold counts from the first dog at it (Dec 7: it ran from the slam, so it burst before the pack ever got there).
    const atDoor = slamT > 0 || dogs.some((d) => !d.out && d.x > SLAM.x && d.x - SLAM.x < 50 && Math.abs(d.y - SLAM.y) < 30);
    if (slamT !== null && slamT < SLAM.hold && atDoor && ++slamT === SLAM.hold) {
      fx('wreck', SLAM.x, SLAM.y, 1, -1);
      setWalls();
    }
    letOut();
    moveRacks();
    for (const d of dogs) moveDog(d);
    dogs = dogs.filter((d) => d.y < FALL_AT);
    moveSoldiers();
    moveRounds();
    moveRocket();
    const ride = moveRide();
    if (ride) return ride;
    if (!onTrain() && dogs.some(bite)) return 'caught';
    return null;
  }

  // J works here now: the door you've just come through, still open.
  const jSpot = () => (slamT === null && me.x >= SLAM.from && me.x <= SLAM.to && Math.abs(me.y - SLAM.y) < 40 && dogs.some((d) => !d.out) ? 'slam' : null);

  setWalls();
  return {
    before,
    after,
    reset,
    knock: knockOff,
    // The cage is open: Greg, out on your right, comes after you; the alarm goes up.
    start(at) {
      wallT = null;
      reset(at);
      fx('siren', at.x, at.y, 1, -1);
    },
    // dg: [x, y, facing, look, 0, airborne, running, id, 0, kind (-1 Greg), 0, fleeing, knocked out]. ck: t the tick, me you, c close calls,
    // al the alarm, h the hatch (steps rattling, -2 open), sl the door (steps since slammed), so the soldiers [x, y, up (0..1), on the
    // ground, facing, steps since his last round (a guard's: since his cut began), roof, sitting, steps, moving], rk the rocket man (steps), rr the rockets [x, y, vx, vy, t], bl the
    // blasts [x, y, t], wl the west wall (steps since it blew), rn the train [cars' offset, cars gone by, steps since you landed, the
    // window's x], dn through it, j what J works.
    camp() {
      const out = dogs.map((d) => [Math.round(d.x), Math.round(d.y), d.f, d.look, 0, +(!d.g && !d.out), +(Math.abs(d.vx) > 1), d.id, 0, d.kind, 0, +!!d.flee, d.out]);
      return {
        dg: out,
        ru: null,
        gt: 0,
        ck: {
          t: tick,
          me: [Math.round(me.x), Math.round(me.y)],
          c: closes,
          al: 1,
          h: -2,
          sl: slamT,
          so: sols.filter((m) => !m.gone && m.t !== -2).map((m) => [Math.round(m.x), Math.round(m.y), m.t < 0 ? 0 : Math.min(1, m.t / UP_STEPS), +m.g, m.f, Math.min(m.shot, 99), +m.roof, +!!m.sit, m.t, +(Math.abs(m.vx) > 0.5), m.rider ?? 0]),
          kn: knockT === null ? null : [knockT, +knocked],
          rk: rkT,
          rr: rockets.map((r) => [Math.round(r.x), Math.round(r.y), r.vx, r.vy, r.t]),
          bl: blasts.map((b) => [Math.round(b.x), Math.round(b.y), b.t]),
          wl: wallT,
          rn: [Math.round(off), shift, rideT, portal === null ? null : Math.round(portal)],
          dn: +done,
          j: jSpot(),
          sg: shelfGo,
          lr: lampRel,
          lh: [...lampHit],
          s: Math.round(here),
        },
      };
    },
    // For tests.
    state: () => ({ knockT, knocked, riderQ, shelfGo, lampRel, lampHit, tick, dogs, sols, rockets, wallT, rideT, portal, done, slamT, cars, room6, flagAt, ceil: CEIL, free: FREE }),
  };
}
