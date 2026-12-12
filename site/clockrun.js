// Area 13's run from the cage (Dec 1, sixth build: "The Old Station"; layout clockmap.js, art station.js). What campaign.js's createRoad
// can't do itself. It calls `start` when the cage opens, `before` ahead of each step (the train's cars), `after` it (dogs, the hatch, the
// door, soldiers, the rocket man, the train ride, the window), `reset` at a respawn and `camp` for the page. `after` says 'caught' (back to
// the flag) or 'done' (through room 6's garage door, Dec 9; it was room 6's window).
// Adrian's: the dogs (a bite is the flag), soldiers whose rounds only knock you (on the train they knock you off), the rocket opening the
// hole, the train under it, the window you jump into, the train stopping once you're in. Every rule and number mine, unseen.
import { GUNS, KEY, KNOCK_UP, PH, PISTOL, PW, RIFLE, WALL_H, WALL_W, push } from './sim.js';
import { createGarage, deckFrom, roomTop } from './garagerun.js';
import {
  MOUTH, PLATE, TRIP, ARMS, BENCH, CEIL, CREAK, KNOCK, LIP, OTTO_BEAT, RIDERS, RIDER_VX, FREE, GREG_AT, HALL, HATCHES, LAMP_EVERY, LAMPS, RACK_GO, SHELVES, lampFoot, PITCH, ROCKET, ROOF, SHAFT, SILL, SLAM, TOP, TRAIN, TUNNEL, WALL, WINDOW, carX, prog, BAY, BAY_FLOORS, BAY_WALLS, BAY_PACK, BAY_CHASE,
  BED, CAR_TOPS, CATWALK, CONSIST, COACHES, FRONT_K, GUN, LOOSE, LOOP, ONCOMING, RIDER_DOWN, BITE_T, loopLook, looseDrift,
} from './clockmap.js';

const HUMAN = 0;
// dog.js's DOG.GROWL: the frame a dog on you is drawn in.
const DOG_GROWL = 7;
const FALL_AT = 700;
// Dec 9 (the freight's decks sit low): below every car's top, between two cars, the line has you.
const LOST = BED - 12;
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
// Dec 9 (Adrian: too slow close up; a little faster, still a little slower than you): Greg's and the Garage pack's close pace.
const GUARD_NEAR_RUN = 5.2;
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
  // Dec 9: each car's tops (clockmap.js CAR_TOPS): one for a coach, more for the freight; `cars` holds each car's first. Before you land
  // they're all coaches running round (`laid` false); once you're on, the freight's own (it's well off the screen ahead then).
  // The cycling cars (Dec 9) take any of LOOP's looks, crate loads among them, so each has room for the most tops any of those has.
  const most = Math.max(...LOOP.map((l) => (CAR_TOPS[l] ?? CAR_TOPS.coach).length));
  const pieces = Array.from({ length: TRAIN.n }, (_, k) => Array.from({ length: k < COACHES ? most : (CAR_TOPS[CONSIST[k]] ?? CAR_TOPS.coach).length }, () => ({ x: 1e6, y: ROOF, w: TRAIN.car, kind: 'car', ck: true, car: k })));
  const cars = pieces.map((p) => p[0]);
  const bits = pieces.flat();
  let laid = false;
  // Dec 9: room 6 is the Garage (clockmap.js `BAY`, rules garagerun.js): its sill under the window and its floors ride in with the window,
  // and stand once you're in.
  const room6 = { x: 1e6, y: SILL, w: MOUTH + BAY.stair[0], kind: 'room6', ck: true, solid: true };
  const bay = BAY_FLOORS.map((f) => ({ x: 1e6, y: SILL + f.y, w: f.x1 - f.x0, kind: 'bay', ck: true, f, ...(f.ramp ? { ramp: f.ramp } : {}), ...(f.solid ? { solid: true } : {}) }));
  floors.push(...bits, room6, ...bay);
  const garage = createGarage({ game, me, keys });
  let tick = 0;
  let dogs = [];
  let nextId = 5000;
  let queue = [];
  let grace = 0;
  // A dog has you (Dec 11): { t steps held, d the dog, s the side it came from, train }; null free.
  let bit = null;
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
  // Dec 9: steps since the coupling went (null: whole), the oncoming train ({ x, t } once it's come), the whistle, the rocket gunner.
  let looseT = null;
  let onc = null;
  let horn = false;
  let gun = null;
  // The car you last landed on (null till you have).
  let landK = null;
  // Dev (`toTrain` calm): the window held off, for stills of the cars.
  let still = false;
  let glass = false;
  let done = false;
  // The trip in over the dock plate (Dec 12): { t steps, x0, y0 where it took you }, null not tripping.
  let trip = null;
  let flagAt = 0;
  // The racks: each shelf's tick when it gave (null: still up), each lamp's tick when it went over (null), and the lamps that hit something.
  let shelfGo = SHELVES.map(() => null);
  let lampRel = LAMPS.map(() => null);
  let lampHit = new Set();
  // Otto's beat in the armoury (Dec 12, played): steps since you landed in there (null: not on), where he's coming down / stands (null
  // till he leaps), whether you're on your way down the shaft (his blow, or you went off the lip yourself), whether his blow did it, and
  // those still to jump down after you.
  let knockT = null;
  let ottoX = null;
  let leapT = null;
  let knocked = false;
  let struck = false;
  let riderQ = [];
  // When the rocket man last fired.
  let lastShot = -999;
  // Room 6 (Dec 9): the pack still to come through the window after you, how many are in so far (each one's place in the line), and the
  // road's own floors taken out of play while you're in the Garage (the station's rooms stand over it in the world: Adrian walked on air).
  let bayQ = [];
  let bayN = 0;
  let stash = null;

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
  // Otto's beat (clockmap.js OTTO_BEAT): steps since he leapt (-1 before), whether he's down in front of you.
  const ottoT = () => (leapT === null ? -1 : knockT - leapT);
  const ottoDown = () => knockT !== null && ottoT() >= OTTO_BEAT.air;
  // Dec 12 (Adrian's pick): untouchable from his landing (or your fall) till this long after you're down on the train (1 s); the ones
  // thrown down with you lie there as long (RIDER_DOWN).
  const GRACE_LAND = 30;
  // Those after you jump the shaft to the lip once you're in the armoury (Dec 12, Adrian: "they jump normally to reach me, double jump"):
  // a katana in two hops, a dog in one, over this many steps, this high a hop.
  const HOP_MAN = [22, 46];
  const HOP_DOG = [14, 60];
  // The armoury's loading door: its head this far over the lip (station.js ARMS_HEAD).
  const DOOR_HEAD = 108;
  function setWalls() {
    game.walls = game.walls.filter((w) => !w.ck9);
    const stack = (id, x, y, n) => {
      for (let k = 0; k < n; k++) game.walls.push(wall(id - k, x, y - k * WALL_H, { ck9: 1 }));
    };
    if (wallT === null) stack(-600, WALL.x, WALL.y, 4);
    // Only while you're still coming down it: once you're on the train the shaft is gone behind you. Dec 8: four high, its top just under
    // the armoury's floor (six stood 146 over it and stopped the jump to the lip).
    if (rideT === null) stack(-620, SHAFT.x0, ROOF - 40, 4);
    if (slamT !== null && slamT < SLAM.hold && !done) stack(-640, SLAM.x, SLAM.y, 3);
    // The armoury's wall over its loading door (Dec 8): you come in under the door's head or not at all (no flying over its guard).
    // Its face is just inside the lip (station.js `armsWall`), so the whole lip is clear to land on from above.
    if (rideT === null) stack(-660, SHAFT.x0 - 23, LIP.y - DOOR_HEAD, 4);
    // Otto, down in front of you in the armoury: you don't walk past him (gone with his blow).
    if (!knocked && ottoDown()) stack(-680, ottoX + 30, HALL, 2);
  }

  // Room 6's floors where the window is now (off the map with no window). Dec 12: the Garage itself MOUTH on from it (clockmap.js).
  const roomX = () => portal + MOUTH;
  function placeBay(px) {
    room6.x = px ?? 1e6;
    for (const b of bay) {
      b.x = px === null ? 1e6 : px + MOUTH + b.f.x0;
      b.y = SILL + b.f.y;
    }
  }
  // Its walls, once you're in (before that you come through the window over the left one): the office, the truck, its ends.
  function bayWalls() {
    game.walls = game.walls.filter((w) => !w.bay9);
    if (!done) return;
    BAY_WALLS.forEach((w, i) => game.walls.push(wall(-700 - i, roomX() + w.x, SILL + w.y, { h: w.h, bay9: 1 })));
  }

  function resetTrain() {
    rideT = null;
    portal = null;
    laid = false;
    looseT = null;
    onc = null;
    horn = false;
    gun = { t: -1, fired: 0, x: null };
    landK = null;
    still = false;
    glass = false;
    done = false;
    trip = null;
    garage.leave();
    placeBay(null);
    bayWalls();
    if (stash) floors.push(...stash);
    stash = null;
    bayQ = [];
    bayN = 0;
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
    bit = null;
    me.ro = 0;
    me.zp = 0;
    slamT = null;
    rkT = -1;
    rockets = [];
    blasts = [];
    fired = 0;
    // What the rocket blew stays blown.
    if (wallT !== null) wallT = 999;
    lastShot = -999;
    // Back in the hall, they're already up and after you (held while your grace lasts).
    const stand = (x, sit) => ({ roof: false, x, y: TOP, chase: false, sit, t: hall ? UP_STEPS : -1, f: -1, vx: 0, vy: 0, g: true, aim: 0, shot: SWING_EVERY, shove: 0, gone: false, spec: GUARD, near: 0, wake: 0, out: 0 });
    sols = [stand(SLAM.x - 400, true), stand(SLAM.x - 830, false)];
    knockT = null;
    ottoX = null;
    leapT = null;
    knocked = false;
    struck = false;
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
  // Where each car's tops are: the train's run (`off`), the loose cars falling back.
  const loose = (k) => looseT !== null && k <= LOOSE.k;
  function placeCars() {
    const d = looseT === null ? 0 : looseDrift(looseT);
    pieces.forEach((ps, k) => {
      const t = (laid && k >= COACHES ? CAR_TOPS[CONSIST[k]] : CAR_TOPS[loopLook(k, shift)]) ?? CAR_TOPS.coach;
      const x = carX(k, off) - (loose(k) ? d : 0);
      ps.forEach((p, i) => {
        const q = t[i];
        if (!q) return void (p.x = 1e6);
        Object.assign(p, { x: x + q[0], w: q[1], y: ROOF + q[2] });
        if (q[3]) p.ramp = q[3];
        else delete p.ramp;
      });
    });
    stepWalls();
  }
  // Dec 10 (Adrian: walking along a car into its load you fell through it): a riser at each step up between a car's tops, its face on the
  // seam and its top the higher top, so you walk into the load and jump onto it. Not `block`: the chasers jump the steps (`aimLeap`).
  function stepWalls() {
    game.walls = game.walls.filter((w) => !w.car9);
    let id = -900;
    for (const ps of pieces)
      for (let i = 0; i + 1 < ps.length; i++) {
        const [a, b] = [ps[i], ps[i + 1]];
        if (b.x > 1e5 || Math.abs(a.x + a.w - b.x) > 2) continue;
        const [ya, yb] = [topAt(a, a.x + a.w), topAt(b, b.x)];
        if (Math.abs(ya - yb) <= 14) continue;
        game.walls.push(wall(id--, b.x + (Math.sign(ya - yb) * WALL_W) / 2, Math.max(ya, yb), { h: Math.abs(ya - yb), block: 0, car9: 1 }));
      }
  }
  // Which car x is over (its span and the gap ahead of it), the train standing.
  const carOf = (x) => Math.floor((x - carX(0, off)) / PITCH);
  // The gunner on the catwalk: `gun.x` is in the tunnel's own frame, which runs back past the standing train.
  const gunAt = () => [gun.x - rideT * TRAIN.v, CATWALK];
  // The coupling goes: everything from the boxcar back runs loose and falls back down the tunnel.
  function breakLoose() {
    if (looseT !== null) return;
    looseT = 0;
    fx('coupling', carX(LOOSE.k + 1, off) - TRAIN.gap / 2, ROOF + 60, -1, -1);
  }
  function before() {
    tick++;
    if (rideT === null) {
      // The cars running under the shaft (nobody is on them yet), round and round.
      const run = TRAIN.v * tick;
      off = run % PITCH;
      shift = Math.floor(run / PITCH);
      placeCars();
      // You're coming down onto them: they stop under you (from here on the tunnel runs past instead). Never down a gap as you land.
      if (inTunnel(me.x) && me.vy > 0 && me.y < ROOF && me.y + me.vy + 2 >= ROOF && me.x < SHAFT.x1 + 200) {
        rideT = 0;
        // The car's whole length (a crate load's first top is only part of it); you come down onto whichever top is under you.
        const c = Math.max(0, Math.min(TRAIN.n - 1, Math.round((me.x - carX(0, off) - TRAIN.car / 2) / PITCH)));
        me.x = Math.max(carX(c, off) + 16, Math.min(carX(c, off) + TRAIN.car - 16, me.x));
        // Planted (Dec 7): the run down the hall doesn't carry on along the roof, so a jump at a gap you land beside carries you over.
        me.vx = 0;
        // Dropped straight down the shaft, no film (Dec 8, Adrian): play just goes on, and the three jump down after you a beat later.
        if (knockT === null) riderQ = ridersDue(DROP_WAIT);
        fx('trainland', me.x, ROOF);
        // The dogs stay up in the station (Dec 7): they chased your x back through rooms the ride hides and fell onto the cars. Those
        // already coming down after you, or over the shaft at you, come on (Dec 12).
        dogs = dogs.filter((d) => d.rider || d.fly);
        queue = [];
        // Nor his rockets: what was still flying burst up in the rock the ride hides (Dec 7).
        rockets = [];
        blasts = [];
        setWalls();
        // The men under the hatches ride the cars where they stopped.
        for (const m of sols) if (m.roof) m.x += off;
        // The freight's own tops from here on.
        laid = true;
        placeCars();
      }
    } else if (looseT !== null && !done) {
      // The loose cars fall back; whoever stands on one goes with it (you too, if you're still on it).
      const on = (m) => m.g && bits.some((p) => loose(p.car) && m.x >= p.x - 4 && m.x <= p.x + p.w + 4 && Math.abs(topAt(p, m.x) - m.y) < 3);
      const riding = [me, ...sols.filter((m) => !m.gone), ...dogs].filter(on);
      const d0 = looseDrift(looseT);
      looseT++;
      const dd = looseDrift(looseT) - d0;
      placeCars();
      for (const m of riding) m.x -= dd;
      if (looseDrift(looseT) > 1400) for (const m of sols) if (!m.gone && !m.rider && loose(carOf(m.x + looseDrift(looseT)))) m.gone = true;
    }
    if (portal !== null && !done) {
      portal -= TRAIN.v;
      placeBay(portal);
    }
  }

  // Caught on the train (Dec 9, Adrian: back where you last landed, not all the way to the start; and never with the window on top of
  // you): the ride goes on and you're back on that car (the first car still on the engine if yours ran loose); the window, if it's come
  // within WINDOW_CLEAR of you, is pushed back out to its full distance, so you always get its whole approach again. Not during the lip's
  // film (that hands back to the flag as before).
  const WINDOW_CLEAR = WINDOW.ahead * 0.7;
  // How far behind you the first of those after you is put back (about a car).
  const CATCH_BACK = 420;
  function trainCatch(bitten = false) {
    bit = null;
    me.ro = 0;
    if (knockT !== null) return 'caught';
    if (!bitten) fx('caught', me.x, Math.min(me.y, BED) - PH / 2, me.f);
    let k = landK ?? carOf(me.x);
    if (loose(k)) k = LOOSE.k + 1;
    k = Math.max(0, Math.min(TRAIN.n - 1, k));
    const p = pieces[k].reduce((a, b) => (b.x < 1e5 && b.w > a.w ? b : a), pieces[k][0]);
    const x = p.x + p.w / 2;
    Object.assign(me, { x, y: topAt(p, x), vx: 0, vy: 0, g: true, j: 0 });
    landK = k;
    if (portal !== null && portal - x < WINDOW_CLEAR) {
      portal = x + WINDOW.ahead;
      placeBay(portal);
    }
    glass = false;
    rockets = [];
    blasts = [];
    grace = GRACE;
    game.bullets = game.bullets.filter((b) => b.o === HUMAN);
    // Whoever is after you on the cars is put back in a line behind you (as the Garage does), so a bite or a cut isn't waiting there.
    [...sols.filter((m) => m.rider && !m.gone && !m.bay && !m.fly), ...dogs.filter((d) => d.rider && !d.bay)].forEach((m, n) => {
      const cx = ontoCar(x - CATCH_BACK - n * 46);
      const top = bits.filter((p) => cx >= p.x && cx <= p.x + p.w).sort((a, b) => a.y - b.y)[0];
      Object.assign(m, { x: cx, y: top ? topAt(top, cx) : ROOF, vx: 0, vy: 0, g: true, f: 1, thrown: false, jumped: false, out: 0, wake: 0, lost: false });
    });
    // campaign.js counts it as a fall and leaves the road as it is (the Garage's catch says the same).
    return 'fall6';
  }

  function moveRide() {
    if (!onTrain()) return null;
    rideT++;
    if (rideT % 14 === 0) fx('trainchuff', me.x, ROOF, 1, -1);
    // Dec 9: the whistle a car before the front coaches, the window once you're on them (or both on the clock, wherever you are).
    const k = carOf(me.x);
    if (!horn && (rideT >= WINDOW.warn || (k >= FRONT_K - 1 && me.y <= ROOF + 4))) {
      horn = true;
      fx('trainhorn', me.x, ROOF, 1, -1);
    }
    if (portal === null && !still && (rideT >= WINDOW.after || (k >= FRONT_K && me.g))) {
      portal = me.x + WINDOW.ahead;
      placeBay(portal);
    }
    // The oncoming train on the far line, once you reach the tank wagon; its engine's rush as it passes you.
    if (!onc && k >= ONCOMING.k) {
      onc = { x: me.x + ONCOMING.ahead, t: rideT, by: false };
      fx('oncoming', me.x, ROOF, 1, -1);
    }
    if (onc && !onc.by && onc.x - ONCOMING.v * (rideT - onc.t) <= me.x) {
      onc.by = true;
      fx('oncomingby', me.x, ROOF, 1, -1);
    }
    moveGunner();
    // The car you last stood on: a catch puts you back there.
    const under = me.g && bits.find((p) => me.x >= p.x - 4 && me.x <= p.x + p.w + 4 && Math.abs(topAt(p, me.x) - me.y) < 3);
    if (under) landK = under.car;
    // Down between two cars: the line has you. Left behind on the loose cars: so does the dark.
    if (me.y > LOST) return trainCatch();
    if (looseT !== null && looseDrift(looseT) > 900 && loose(carOf(me.x + looseDrift(looseT)))) return trainCatch();
    if (portal === null) return null;
    // The window reaches you: in the air over its sill, you're through; lower, it's the wall over the small bore. Dec 12 (Adrian: six
    // classmates never saw it was the way in): an open loading mouth now, no glass to break (station.js `portalFront`).
    // Dec 12 (Adrian: "flatten the area, even if I didn't jump, I tripped and still got in"): no wall to be swept by. Below the dock
    // plate's face where it reaches you (or under the sill at the wall), its lip takes your feet and you trip in (`startTrip`).
    if (!glass && me.x + PW / 2 > portal - PLATE.reach && (me.y > plateY(me.x + PW / 2) - 1 || (me.x + PW / 2 > portal && me.y > LOW + 1))) startTrip();
    if (me.x + PW / 2 > portal && !glass) letIn();
    // Down on room 6's landing or its stair: the train stops, the room stands, and you play on in it (Dec 9; it used to end the road here).
    if (glass && me.g && me.y <= SILL && me.x >= room6.x) {
      done = true;
      fx('trainstop', me.x, SILL, 1, -1);
      bayWalls();
      garage.enter(roomX());
      // (Its `put` stands you up; a trip landing here stays face down.)
      if (trip) me.ro = 3;
      intoBay();
    }
    return null;
  }

  // Through the mouth: every man still up on the train comes after you (Dec 9, Adrian), and keeps coming.
  function letIn() {
    glass = true;
    closes++;
    for (const m of sols) if (!m.gone && (m.roof || m.rider) && m.t >= 0) Object.assign(m, { follow: true, chase: true, t: Math.max(m.t, UP_STEPS) });
  }
  // The dock plate's face at x (clockmap.js PLATE): from its lip up to the sill at the wall's tunnel face (station.js, 30 out).
  const plateY = (x) => {
    const a = portal - PLATE.reach;
    const b = portal - 30;
    return x <= a ? PLATE.lip : x >= b ? SILL : PLATE.lip + ((x - a) / (b - a)) * (SILL - PLATE.lip);
  };
  // The trip (Dec 12): thrown up the plate on an arc, turning face down, onto the floor 50 in; flat a beat; up. No keys, nothing touches
  // you, the foes hold off.
  function startTrip() {
    trip = { t: 0, x0: me.x, y0: me.y };
    grace = Math.max(grace, TRIP.up + TRIP.lie + TRIP.rise + 10);
    fx('swish', me.x, me.y - PH / 2, 1, -1);
    letIn();
  }
  function stepTrip() {
    const { up, lie, rise, hump } = TRIP;
    trip.t++;
    if (trip.t <= up) {
      const u = trip.t / up;
      const e = u * u * (3 - 2 * u);
      Object.assign(me, { x: trip.x0 + (portal + 50 - trip.x0) * e, y: trip.y0 + (SILL - trip.y0) * e - hump * Math.sin(Math.PI * u), g: trip.t === up });
      if (trip.t === up) fx('thud', me.x, SILL, 1, -1);
    }
    Object.assign(me, { vx: 0, vy: 0, f: 1, ro: 3, i: Math.max(me.i ?? 0, 2) });
    if (trip.t >= up + lie + rise) {
      trip = null;
      me.ro = 0;
    }
  }
  // Its turn for the page (×100): face down by the landing, flat, then up.
  const tripTurn = () => {
    const { up, lie, rise } = TRIP;
    const t = trip.t;
    const u = Math.min(1, t / up);
    return Math.round(100 * (Math.PI / 2) * (t <= up + lie ? u * u * (3 - 2 * u) : 1 - (t - up - lie) / rise));
  };

  // ---------- Room 6, the Garage (Dec 9): garagerun.js ----------
  // In: the road's floors over the room out of play (the station's rooms stand over it in the world), the slammed door's wall gone, the
  // pack set to come through the window after you.
  function intoBay() {
    stash = floors.filter((p) => p.ck !== true && p.x < roomX() + BAY.door.x + BAY.beyond + 40 && p.x + p.w > portal - 40);
    for (const p of stash) floors.splice(floors.indexOf(p), 1);
    bayQ = BAY_PACK.map((q) => ({ ...q }));
    setWalls();
  }
  // Up through the window from the roofs (the sill is 80 over them), and from here on after you on the room's top.
  function inBay(m, wait = 0) {
    Object.assign(m, { bay: true, n: bayN++, wake: wait, out: 0 });
    if (!wait && m.y > SILL - 4) Object.assign(m, { vy: BAY_CHASE.leap, vx: 6, g: false, f: 1 });
  }
  // On the roof outside the window, waiting `wait` steps, then the jump in (it lands about 30 in).
  function atWindow(m, k, wait) {
    Object.assign(m, { x: portal - PLATE.reach - 30 - k * 34, y: ROOF, vx: 0, vy: 0, g: true, f: 1 });
    inBay(m, wait);
  }
  function letPack() {
    for (const q of bayQ) {
      if (q.at-- > 0) continue;
      const m =
        q.k === 'katana'
          ? { roof: false, rider: 1, x: 0, y: ROOF, f: 1, vx: 0, vy: 0, g: true, aim: 0, shot: SWING_EVERY, shove: 0, gone: false, t: UP_STEPS, sit: false, spec: GUARD, near: 0 }
          : newDog(0, ROOF, 1, KINDS.findIndex((k) => k.k === q.k));
      (q.k === 'katana' ? sols : dogs).push(m);
      atWindow(m, 0, 1);
      if (q.k !== 'katana') fx('bark', m.x, ROOF, 1, -1);
      q.done = true;
    }
    bayQ = bayQ.filter((q) => !q.done);
  }
  // After a catch: everyone in back out on the roof by the window, in again one by one (you're back on the office's roof).
  function packBack() {
    grace = GRACE;
    bayN = 0;
    [...sols.filter((m) => m.bay && !m.gone), ...dogs.filter((d) => d.bay)].forEach((m, k) => atWindow(m, k, GRACE + k * 12));
  }
  // Everyone after you in the Garage (Dec 9, Adrian: "they should never stop following me"): they run your way on the room's top
  // (garagerun.js `roomTop`): up the stair, over its head, down, over the truck, on along the floor; a step up in one jump, off an edge
  // falling. Each keeps his place in the line behind you, the first at your heels; eased like Greg, slower than you close up.
  function chaseIn(d) {
    const s = d.roof ? GUARD : spec(d);
    // Dec 10: the dock, the boxes still standing and the stacks still up (garagerun.js `roomTop`).
    const gs = garage.state();
    const top = (x) => SILL + roomTop(Math.max(0, x - roomX()), gs.decks, gs.junk.map((o) => o.dead === null));
    // Caught (Dec 10): everyone on his feet holds where he is till the retry.
    if (gs.down && d.g) return void (d.vx = 0);
    d.t++;
    if (d.wake > 0) {
      if (--d.wake === 0) Object.assign(d, { vy: BAY_CHASE.leap, vx: (portal + 30 - d.x) / 14, g: false, f: 1 });
      return;
    }
    if (!d.g) {
      d.vy = Math.min(d.vy + 1.6, 20);
      d.x = Math.min(roomX() + BAY.door.x - 30, d.x + d.vx);
      d.y += d.vy;
      if (d.x >= portal && d.vy >= 0 && d.y >= top(d.x)) Object.assign(d, { y: top(d.x), vy: 0, g: true });
      return;
    }
    const dx = me.x - d.x;
    const level = me.y > d.y - SOLDIER_H && me.y - PH < d.y;
    // A katana: the cut, planted through it; a gun: he stops to fire when he has you.
    if (d.spec) {
      d.shot++;
      if (d.shot === CUT_HIT && grace <= 0 && level && dx * d.f > -8 && Math.abs(dx) < CUT_REACH) hitMe(d.f);
      if (d.shot < CUT_END) return void (d.vx = 0);
      if (me.i === 0 && level && Math.abs(dx) < CUT_START && d.shot >= SWING_EVERY) {
        d.shot = 0;
        d.f = Math.sign(dx) || d.f;
        fx('swish', d.x, d.y - 30, d.f, -1);
        return void (d.vx = 0);
      }
    // (Never at you on a cable, as the Garage's own guards.)
    } else if (d.roof && garage.state().on < 0 && fireAt(d) && Math.abs(dx) < CHASE_STOP) return void (d.vx = 0);
    const side = d.x <= me.x ? -1 : 1;
    // Dec 9, latest (Adrian: "always behind the forklift"): once it's after you and behind you, their line starts behind its back.
    const back = garage.behind();
    const to = me.x + side * d.n * BAY_CHASE.gap;
    const want = (back !== null && back < me.x ? Math.min(to, back - 30 - d.n * BAY_CHASE.gap) : to) - d.x;
    const dir = Math.abs(want) < 4 ? 0 : Math.sign(want);
    const gap = Math.abs(dx) + Math.abs(me.y - d.y);
    const run = BAY_CHASE.near + (BAY_CHASE.far - BAY_CHASE.near) * Math.max(0, Math.min(1, (gap - BAY_CHASE.nearAt) / (BAY_CHASE.farAt - BAY_CHASE.nearAt)));
    d.f = dir || Math.sign(dx) || d.f;
    // Under you on a cable: the dogs bark up at you.
    if (!dir && !d.spec && !d.roof && !me.g && d.t % 40 === 0) fx('bark', d.x, d.y, d.f, -1);
    // Dec 10, latest (Adrian: they got into the end garage): never past the end door; they pile up against it, each a little short.
    const nx = Math.min(roomX() + BAY.door.x - 30 - d.n * 18, Math.max(portal + 10, d.x + dir * Math.min(run, Math.abs(want))));
    const rise = d.y - top(nx + dir * (s.w / 2));
    d.vx = nx - d.x;
    if (rise > 20) {
      // Up onto the next step in one jump; one too high for a jump, he waits under it.
      if (rise > BAY_CHASE.climb) return void (d.vx = 0);
      Object.assign(d, { vy: -Math.sqrt(3.2 * (rise + 26)), vx: dir * run, g: false });
    } else if (rise < -20) Object.assign(d, { x: nx, g: false, vy: 0 });
    else Object.assign(d, { x: nx, y: top(nx) });
  }
  function moveBay() {
    if (!done) return null;
    if (!garage.state().down) letPack();
    let out = garage.after();
    // On a cable they only bark up at you (the swing's back end passes low over the stair's head).
    const gs = garage.state();
    if (!out && gs.on < 0 && !gs.down && dogs.some((d) => d.bay && !d.wake && bite(d))) out = garage.caught();
    // Dec 10, later: a rack's top shrinks from its left as each bay breaks loose behind you (garagerun.js `deckFrom`).
    for (const b of bay) {
      if (b.f.deck === undefined) continue;
      const from = portal === null ? null : deckFrom(b.f.deck, gs.decks);
      Object.assign(b, from === null ? { x: 1e6 } : { x: roomX() + from, w: b.f.x1 - from });
    }
    // Dec 10 (Adrian): after the Game Over a free try from the stairs, everyone back out on the roof by the window.
    if (out === 'retry6') packBack();
    return out;
  }

  // ---------- Dogs ----------
  function moveDog(d) {
    if (d.fly) return flyOn(d);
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
    // A dog down the shaft after you (Dec 12; the men's own is moveGuard's): the air slows it across, and low in the shaft it comes down
    // onto a car a little behind you.
    if (!d.spec && (d.thrown || d.jumped)) {
      if (d.g) d.thrown = d.jumped = false;
      else {
        d.vx *= 0.93;
        if (d.y > ROOF - 260) d.x += (ontoCar(me.x - 90 - (d.k ?? 0) * 30) - d.x) * 0.35;
      }
    }
    let dir = Math.sign(me.x - d.x) || d.f;
    // Not down the shaft after you: they stop at the hole and bark. Dec 12 (Adrian): with you in the armoury they jump the shaft at you;
    // with you on your way down it too, over to Otto's lip first and down from there (his: the only way down is where you went).
    if (d.g && d.y === HALL && !d.cross && d.x >= WALL.x && d.x + dir * (s.w / 2 + 8) < WALL.x + 6) {
      if (knockT !== null && rideT === null) return void hopOver(d);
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
      // On the cars (Dec 9, Adrian: they all jumped and died) the chasers aim every jump (`aimLeap`); elsewhere as ever.
      const cars = d.rider && onTrain();
      if (dir && !floorAt(ahead, d.y) && !floors.some((p) => p.ramp && ahead >= p.x && ahead <= p.x + p.w && Math.abs(topAt(p, ahead) - d.y) < 14)) {
        if (cars) aimLeap(d, dir);
        // Dec 12 (Adrian: Greg leapt off the rooms' ends down onto the train): up in the station the only way down is the shaft by Otto
        // (`downAfter`), so at an edge with no station floor under it they stop and bark. Dec 12, later (Adrian: they stopped at the hall's
        // stair): the road's station floors carry `ck: <kind>`; only the train's and the Garage's (`ck: true`) don't count.
        else if (!d.rider && !floors.some((p) => p.ck !== true && ahead >= p.x && ahead <= p.x + p.w && topAt(p, ahead) > d.y)) {
          d.vx = 0;
          if (d.t % 40 === 0 && !d.spec) fx('bark', d.x, d.y, d.f, -1);
        } else Object.assign(d, { vy: s.leap, vx: dir * run * s.carry, g: false });
      }
      // Up to a row you're standing on. Never at you in the air, or jumping over one would never work.
      else if (!cars && me.g && me.y < d.y - 40 && me.y > d.y - 170 && Math.abs(me.x - d.x) < 170) Object.assign(d, { vy: s.up, g: false });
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

  // A chaser's jump on the cars: never blind. The nearest top ahead it can land on (LEAP_IN onto it, no further than LEAP_X, no higher
  // than LEAP_UP), and a throw onto it under everyone's pull (1.6 a step) over an arc a little higher than it needs; none in reach, it
  // waits at the edge. Its run's pace doesn't matter here (close to you it ran slow, and short of the gap).
  const LEAP_IN = 28;
  const LEAP_X = 260;
  const LEAP_UP = 110;
  function aimLeap(d, dir) {
    const on = floorAt(d.x, d.y);
    let best = null;
    for (const p of bits) {
      if (p === on || p.x > 1e5) continue;
      const tx = dir > 0 ? Math.max(p.x + LEAP_IN, d.x + 30) : Math.min(p.x + p.w - LEAP_IN, d.x - 30);
      if (tx < p.x + 10 || tx > p.x + p.w - 10) continue;
      const dist = (tx - d.x) * dir;
      const ty = topAt(p, tx);
      if (dist <= 0 || dist > LEAP_X || d.y - ty > LEAP_UP) continue;
      if (!best || dist < best.dist) best = { tx, ty, dist };
    }
    if (!best) return void (d.vx = 0);
    const dy = best.ty - d.y;
    const h = Math.max(24, 26 - dy);
    const vy = -Math.sqrt(2 * 1.6 * h);
    const T = -vy / 1.6 + Math.sqrt((2 * (h + dy)) / 1.6);
    Object.assign(d, { vy, vx: (best.tx - d.x) / T, g: false, f: dir });
  }
  // One of those after you fell between the cars, was left on the loose ones or swept by the window (Dec 9, Adrian: they should chase
  // you all the time; fallen, back somewhere behind you off the screen): out of play (`lost`) till a car's top BACK_OFF behind you is
  // free of the loose cars, then there, and on after you.
  // Dec 10 (Adrian: once fallen they never came back): with the loose cars or the train's end less than BACK_OFF behind you, as near as
  // BACK_MIN, on the first car still coupled; they come up out of the gap (`HOP` under its top, jumping), not out of nowhere.
  const BACK_OFF = 900;
  const BACK_MIN = 320;
  const HOP = [36, -14];
  function backSpot() {
    const x = ontoCar(me.x - BACK_OFF);
    if (me.x - x < BACK_MIN || loose(carOf(x))) return null;
    const top = bits.filter((p) => x >= p.x && x <= p.x + p.w).sort((a, b) => a.y - b.y)[0];
    return top ? { x, y: topAt(top, x) + HOP[0] } : null;
  }
  function refall() {
    if (!onTrain()) return;
    const drift = looseT === null ? 0 : looseDrift(looseT);
    for (const m of [...sols.filter((q) => q.rider && !q.gone && !q.bay && !q.fly), ...dogs.filter((q) => q.rider && !q.bay)]) {
      if (!m.lost && (m.y > LOST || (drift > 900 && loose(carOf(m.x + drift))))) m.lost = true;
      if (!m.lost) continue;
      const at = backSpot();
      if (at) Object.assign(m, at, { lost: false, vx: 0, vy: HOP[1], g: false, f: 1, thrown: false, jumped: false, out: 0, wake: 0, down: m.down ?? 0 });
    }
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
      if (m.gone || m.t === -2 || m.lost) continue;
      if (m.bay) {
        chaseIn(m);
        continue;
      }
      // In the Garage only those coming after you move (the station's stand where they are).
      if (done && !m.follow) continue;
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
        if (m.follow) {
          inBay(m);
          continue;
        }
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
        if (m.y > LOST) m.gone = true;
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
    if (m.fly) return;
    if ((m.thrown || m.jumped) && m.g) m.thrown = m.jumped = false;
    // Dec 9 (Adrian: they were after him the moment they dropped): down on the cars the first time, he lies there a second, then gets up.
    if (m.rider && m.g && m.down === undefined) {
      m.down = RIDER_DOWN;
      fx('thud', m.x, m.y, m.f, -1);
    }
    if (m.down > 0) {
      m.down--;
      m.vx = 0;
      return;
    }
    // Thrown, the air slows them across as it does you (the men's own run has no drag: they flew clean over the shaft into the hall); low
    // in the shaft they come down onto your car just behind you, never into a gap between the cars (they did, and were gone).
    if (m.thrown || m.jumped) m.vx *= 0.93;
    // Dec 8, final (Adrian: apart from you when you land, to your left, not far): about 70 and 110 behind you.
    if ((m.thrown || m.jumped) && !m.g && m.y > ROOF - 260) m.x += (ontoCar(me.x - 70 - (m.k ?? 0) * 40) - m.x) * 0.35;
    // The two who jumped after you (`rider`) stay; off the cars and down, they're gone.
    // Dec 8 (Adrian: the one following you vanished): once you're on the train they stand where they are, at the hall's edge, looking down.
    if (onTrain() && !m.rider && m.g) {
      m.vx = 0;
      m.f = Math.sign(me.x - m.x) || m.f;
      return;
    }
    // Fallen or swept off: back behind you (`refall`).
    if (m.lost) return;
    if (m.rider && m.y > LOST) return void (m.lost = true);
    // The window sweeps them off as it does the hatch men; they come back behind you.
    if (m.rider && portal !== null && m.x > portal - 10) {
      if (m.follow) return inBay(m);
      m.lost = true;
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
    // The hall's men never run off its edge into the shaft: they pull up at it (or jump it at you, `hopOver`).
    if (!m.rider && !m.cross && !m.fly && m.y >= HALL - 4 && m.x < WALL.x + 14) Object.assign(m, { x: WALL.x + 14, vx: 0 });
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
        if (d.out || d.bay) continue;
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
    // Dec 9: the page draws the whole blast itself (rocket.js `drawHallBlast`); fx.js's 'boom' burst of dots is left out.
    fx('rockethit', x, y, 1, -1);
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
      // Into you (never the one for the wall, Dec 12: low over your head, it went off on you and the wall stayed whole).
      if (me.i === 0 && !r.wall && Math.abs(r.x - me.x) < ROCKET_R + PW / 2 && r.y > me.y - PH && r.y < me.y + 4) {
        r.hit = true;
        blast(r.x, r.y);
        if (r.first) breakLoose();
        continue;
      }
      // The gunner's on the train (Dec 9): it goes off where it was aimed (where you were), on a car's top, or spent.
      if (r.train) {
        const top = bits.some((p) => r.x >= p.x && r.x <= p.x + p.w && r.y >= topAt(p, r.x) && r.y < topAt(p, r.x) + 40);
        if ((r.tx - r.x) * Math.sign(r.vx) <= 0 || top || r.t > 120) {
          r.hit = true;
          blast(r.x, r.y);
          if (r.first) breakLoose();
        }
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
      if (r.x <= SHAFT.x0 + 10 || (r.y >= HALL - 2 && r.x > WALL.x) || r.t > 120) {
        r.hit = true;
        blast(Math.max(r.x, SHAFT.x0 + 10), Math.min(r.y, r.x > WALL.x ? HALL - 4 : r.y));
      }
    }
    rockets = rockets.filter((r) => !r.hit);
    const inHall = me.x < ROCKET.trig && me.x > SHAFT.x0 && me.y <= HALL + 4 && me.y > HALL - 200;
    if (rkT < 0) {
      if (inHall) {
        rkT = 0;
        fx('halt', ROCKET.x, ROCKET.y, -1, -1);
      }
      return;
    }
    rkT++;
    // Not while Otto's beat plays on the lip (Dec 8, very last, /rate: a rocket through the middle of it was noise): he waits.
    if (rkT < ROCKET.kneel || knockT !== null) return;
    // The first at the floor at the west wall's foot, low over your head once you're near enough to see it go (Dec 12, Adrian); the rest
    // at you while you're still in here, never straight down under his rail (`steep`).
    const first = wallT === null && fired === 0;
    if (first ? me.x - WALL.x > ROCKET.first : !(inHall && tick - lastShot >= ROCKET.every && Math.abs(me.x - ROCKET.x) > ROCKET.steep)) return;
    const x0 = ROCKET.x - ROCKET.tube;
    const y0 = ROCKET.y - 32;
    const [tx, ty] = first ? [WALL.x + 4, HALL - 6] : [me.x, me.y - 18];
    const v = first ? ROCKET.v : ROCKET.v2;
    const len = Math.hypot(tx - x0, ty - y0) || 1;
    rockets.push({ x: x0, y: y0, vx: ((tx - x0) / len) * v, vy: ((ty - y0) / len) * v, t: 0, near: false, hit: false, n: fired, wall: first });
    fired++;
    lastShot = tick;
    fx('rocketfire', x0, y0, -1, -1);
  }

  // The rocket gunner (Dec 9; moved off the hopper onto the catwalk the same day, Adrian: so he's no trouble after his first round): he
  // comes in ahead of you, out of sight, once you're on the boxcar, fires his one round at its front end as the tunnel brings him near, and
  // the tunnel carries him off behind you.
  function moveGunner() {
    if (!gun || done || gun.fired) return;
    if (gun.x === null) {
      if (gun.calm || me.x < carX(LOOSE.k, off) + GUN.trig) return;
      gun.x = me.x + GUN.ahead + rideT * TRAIN.v;
      gun.t = 0;
    }
    gun.t++;
    const [gx, gy] = gunAt();
    if (gx - me.x > GUN.fire) return;
    const x0 = gx - 32;
    const y0 = gy - 32;
    const [tx, ty] = [carX(LOOSE.k, off) + TRAIN.car - 8, ROOF + 26];
    const len = Math.hypot(tx - x0, ty - y0) || 1;
    rockets.push({ x: x0, y: y0, vx: ((tx - x0) / len) * GUN.v, vy: ((ty - y0) / len) * GUN.v, t: 0, near: false, hit: false, n: fired, train: true, first: true, tx });
    fired++;
    gun.fired++;
    fx('rocketfire', x0, y0, -1, -1);
  }

  // ---------- After the step ----------
  // ---------- Otto in the armoury ----------
  // Dec 12 (Adrian: "it feels so awkward ... let me land there and walk a little; it won't trigger a cutscene, it's playable all the way;
  // no jumping or dashing while I'm in there; he jumps at me and smashes the hammer and I get knocked to the right, down to the train";
  // his picks: 1.5 s, the blow always lands, every dog after you live, immune from the fall till 1 s on the train). Before (Dec 7-9) a
  // film held you on the lip. Nothing is cleared: the men and the dogs after you jump the shaft at you; the rocket man waits.
  function startKnock() {
    knockT = 0;
    ottoX = null;
    leapT = null;
    knocked = false;
    struck = false;
    rockets = [];
    blasts = [];
  }
  // Out of the armoury, down the shaft: his blow (`hit`) throws you right, a harder, higher throw the further in you stood, so it always
  // clears the lip; or you went off it yourself. Whoever came over after you goes down too: in the blast's reach thrown, the rest jumping.
  function goDown(hit) {
    knocked = true;
    struck = hit;
    if (hit) {
      throwYou();
      fx('hitbig', me.x, me.y - PH / 2, 1);
    }
    setWalls();
    let k = 0;
    for (const m of [...sols, ...dogs]) if (m.cross) downAfter(m, hit && Math.abs(m.x - me.x) < KNOCK.aoe ? 'thrown' : 'jumped', hit ? k++ : 1);
  }
  function throwYou() {
    const d = Math.max(0, LIP.x + LIP.out + 40 - me.x);
    const vy = KNOCK.vy - d / 40;
    // Your keys are off and the air takes 4% of your speed a step (sim.js GRIP_AIR): enough across to be over the shaft by the time
    // you're back down at the stone's height.
    const n = Math.ceil((-2 * vy) / 1.6);
    Object.assign(me, { y: Math.min(me.y, HALL) - 2, vx: Math.max(KNOCK.vx, d / ((1 - 0.96 ** n) / 0.04)), vy, g: false });
  }
  // A landing x moved onto a car, 30 clear of its ends.
  const ontoCar = (x) => {
    let best = x;
    let d = Infinity;
    for (const c of cars) {
      // Never onto the loose cars falling back (Dec 10: whoever came back or jumped down onto them fell, and stayed gone).
      if (loose(c.car)) continue;
      const v = Math.max(c.x + 30, Math.min(c.x + c.w - 30, x));
      if (Math.abs(v - x) < d) (d = Math.abs(v - x)), (best = v);
    }
    return best;
  };
  // After you dropped straight down the shaft (no armoury), how long before the first of them jumps.
  const DROP_WAIT = 24;
  // How many steps a rider falls from the shaft's mouth to the roofs.
  const FALL_N = (() => {
    let y = CEIL + 20;
    let vy = 2;
    let n = 0;
    while (y < ROOF) (vy = Math.min(vy + 1.6, 20)), (y += vy), n++;
    return n;
  })();
  // Over the shaft from the hall's edge onto the lip, at you: a katana in two hops (a double jump), a dog in one.
  function hopOver(m) {
    const [N, h] = sols.includes(m) ? HOP_MAN : HOP_DOG;
    m.fly = { n: 0, N, x0: m.x, y0: m.y, tx: LIP.x + LIP.out - 8, ty: HALL, h, two: sols.includes(m) };
    Object.assign(m, { g: false, f: -1, sit: false, vx: 0, vy: 0 });
    fx('swish', m.x, m.y - 30, -1, -1);
  }
  function flyOn(m) {
    const F = m.fly;
    F.n++;
    const u = F.n / F.N;
    // Each hop a parabola; the second kicks off where the first came down to the line.
    const v = F.two ? (u * 2) % 1 : u;
    m.x = F.x0 + (F.tx - F.x0) * u;
    m.y = F.y0 + (F.ty - F.y0) * u - 4 * F.h * v * (1 - v);
    m.vx = (F.tx - F.x0) / F.N;
    if (F.two && F.n * 2 === F.N) fx('swish', m.x, m.y - 30, -1, -1);
    if (F.n >= F.N) {
      Object.assign(m, { fly: null, cross: true, x: F.tx, y: F.ty, g: true, vx: 0, vy: 0 });
      // Too late: you're on your way down already, so down after you.
      if (knocked) downAfter(m, 'jumped', 1);
    }
  }
  // Down the shaft after you: off the armoury's floor out over it (`jumped`, or `thrown` by his blast, a little short of you). On the cars they're the ones after you (`rider`), and they lie there a second first.
  function downAfter(m, how, k) {
    const man = sols.includes(m);
    // Off the armoury's floor from wherever they stand, clear of the lip (their air takes 7% a step, moveGuard / moveDog).
    const d = Math.max(0, LIP.x + LIP.out + 30 - m.x);
    const vy = how === 'thrown' ? KNOCK.vy - 1 + k - d / 40 : -8 - d / 40;
    const clear = d / ((1 - 0.93 ** Math.ceil((-2 * vy) / 1.6)) / 0.07);
    const vx = how === 'thrown' ? Math.max(KNOCK.vx * (0.86 + k * 0.08), clear) : Math.max(KNOCK.vx * 0.6, clear);
    Object.assign(m, { k, fly: null, cross: false, g: false, y: Math.min(m.y, HALL) - 2, vx, vy, rider: man ? 1 : true, thrown: how === 'thrown', jumped: how !== 'thrown', leapt: true, f: how === 'thrown' ? -1 : Math.sign(vx) });
    if (man) m.shot = SWING_EVERY;
    else m.wake = RIDER_DOWN;
    if (how !== 'thrown') fx('swish', m.x, m.y - 30, m.f, -1);
    else if (!man) fx('yelp', m.x, m.y - 20, -1, -1);
  }
  // Who's still to jump down after you from the shaft's mouth: whoever of the two katanas, Greg and two dogs didn't come down live.
  const ridersDue = (wait) => {
    let n = 2 - sols.filter((m) => m.leapt).length;
    let pack = 2 - dogs.filter((d) => d.rider && d.kind >= 0).length;
    const greg = dogs.some((d) => d.rider && d.kind < 0);
    return RIDERS.filter((r) => (r.dog === 'greg' ? !greg : r.dog ? pack-- > 0 : n-- > 0)).map((r) => ({ ...r, dt: r.dt + wait }));
  };
  function letRiders() {
    if (!onTrain() || !riderQ.length) return;
    for (const r of riderQ) {
      if (r.dt-- > 0) continue;
      // They jump for a roof, never a gap: where the drift would put them, carried onto the nearest car.
      const x = ontoCar((SHAFT.x0 + SHAFT.x1) / 2 - TRAIN.v * rideT + r.dx + RIDER_VX * FALL_N) - RIDER_VX * FALL_N;
      r.done = true;
      fx('thud', x, CEIL + 20, 1, -1);
      if (r.dog) {
        const kind = r.dog === 'greg' ? -1 : KINDS.findIndex((k) => k.k === r.dog);
        dogs.push(newDog(x, CEIL + 20, 1, kind, { vx: RIDER_VX, vy: 2, g: false, rider: true, ...(r.look != null && { look: r.look }) }));
        fx('bark', x, ROOF, 1, -1);
        continue;
      }
      const base = { x, y: CEIL + 20, f: 1, vx: RIDER_VX, vy: 2, g: false, aim: 0, shove: 0, gone: false, rider: r.kind, t: UP_STEPS, sit: false };
      sols.push({ ...base, roof: false, chase: false, shot: SWING_EVERY, spec: GUARD, near: 0, wake: 0, out: 0 });
      // Dec 8, latest (Adrian's pick): the katanas who jump are the two who chased you through the hall: off its edge after you, gone
      // from up there (a fresh man only if one of them isn't left).
      if (r.kind === 1) {
        // The one nearest the hole first (not one still up in the waiting room).
        const up = sols.filter((m) => !m.roof && !m.rider && !m.gone).sort((a, b) => Math.abs(a.x - WALL.x) - Math.abs(b.x - WALL.x))[0];
        if (up) up.gone = true;
      }
    }
    riderQ = riderQ.filter((r) => !r.done);
  }

  function after() {
    const k = keys();
    const press = k & KEY.SHOOT && !(held & KEY.SHOOT);
    held = k;
    if (grace > 0) grace--;
    if (trip) stepTrip();
    // Down on the armoury's floor (the lip or further in): Otto's beat.
    if (knockT === null && rideT === null && wallT !== null && me.g && me.x < LIP.x + LIP.out + 1 && me.x > ARMS.x0 - 10 && Math.abs(me.y - LIP.y) < 4) startKnock();
    if (knockT !== null) {
      knockT++;
      if (!knocked) {
        // Off the lip before his blow (stepped off, or a cut put you over): down the shaft all the same.
        if (me.y > HALL + 30) goDown(false);
        else {
          // He leaps as you pass under him on the gallery, or a second after you landed if you haven't.
          if (leapT === null && (knockT >= OTTO_BEAT.leap || me.x <= LIP.x + OTTO_BEAT.gal)) leapT = knockT;
          // In the air he comes down in front of you, wherever you've walked to.
          if (ottoT() >= 0 && ottoT() <= OTTO_BEAT.air) ottoX = Math.max(ARMS.x0 + 40, me.x - OTTO_BEAT.ahead);
        }
        if (!knocked && ottoT() === OTTO_BEAT.air) setWalls();
        if (!knocked && ottoT() === OTTO_BEAT.air + OTTO_BEAT.tell) goDown(true);
      }
      // On your way down: brought up short of the shaft's far side, so you come down in it; come down short (on the lip or the shaft wall's
      // top), thrown again; on the train, it's yours again.
      if (knocked && rideT === null && me.y > HALL + 10) me.vx = Math.min(me.vx, Math.max(0, (SHAFT.x1 - 40 - me.x) / 8));
      if (knocked && me.g && !onTrain()) throwYou();
      if (knocked && onTrain() && me.g) {
        knockT = null;
        ottoX = null;
        leapT = null;
        grace = Math.max(grace, GRACE_LAND);
        riderQ = ridersDue(0);
        setWalls();
      }
      // Untouchable from his landing (everything passes through you, sim.js `i`).
      else if (knocked || ottoDown()) me.i = Math.max(me.i ?? 0, 2);
    }
    for (const m of sols) if (m.fly) flyOn(m);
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
    for (const d of dogs) {
      // The dogs on the train (Dec 9): at the window, after you through it if you're in; otherwise it sweeps them off.
      if (d.rider && !d.bay && portal !== null && d.x > portal - 10) {
        if (glass) inBay(d);
        else (d.lost = true), fx('yelp', d.x, d.y - 20, 1, -1);
      }
      if (!d.gone && !d.lost) (d.bay ? chaseIn(d) : moveDog(d));
    }
    dogs = dogs.filter((d) => (d.lost || d.y < FALL_AT) && !d.gone);
    moveSoldiers();
    refall();
    moveRounds();
    moveRocket();
    const ride = moveRide();
    if (ride) return ride;
    if (bit) return holdBite();
    // A dog on the train has you (Dec 9): caught, back on your car.
    const onCar = knockT === null && onTrain() && dogs.find((d) => !d.bay && !d.lost && bite(d));
    if (onCar) return startBite(onCar);
    const out = moveBay();
    if (out) return out;
    const inRoom = !onTrain() && !done && dogs.find(bite);
    if (inRoom) return startBite(inRoom);
    return null;
  }

  // Bitten (Dec 11, Adrian: "it feels like a bug, there's no information that he caught me"): knocked flat away from the dog, no keys,
  // it on you worrying at you for BITE_T, then back to the flag (or your car on the train). Nothing else lands on you meanwhile.
  function startBite(d) {
    const s = Math.sign(d.x - me.x) || -me.f;
    bit = { t: 0, d, s, train: onTrain() };
    Object.assign(me, { vx: 0, vy: 0, ro: 3 });
    fx('mauled', me.x, Math.min(me.y, BED) - PH / 2, -s);
    return null;
  }
  function holdBite() {
    const { d, s } = bit;
    bit.t++;
    grace = Math.max(grace, 2);
    game.bullets = game.bullets.filter((b) => b.o === HUMAN);
    Object.assign(me, { vx: 0, vy: 0 });
    // Over your middle, facing your head, shaking you.
    Object.assign(d, { x: me.x - s * 14 + (bit.t & 2 ? 2 : -2), y: me.y, vx: 0, vy: 0, g: true, f: -s });
    if (bit.t % 10 === 0) fx('bite', me.x - s * 22, me.y - 8, -s);
    if (bit.t < BITE_T) return null;
    if (bit.train) return trainCatch(true);
    bit = null;
    me.ro = 0;
    return 'caught';
  }

  // J works here now: the door you've just come through, still open.
  const jSpot = () => (slamT === null && me.x >= SLAM.from && me.x <= SLAM.to && Math.abs(me.y - SLAM.y) < 40 && dogs.some((d) => !d.out) ? 'slam' : null);

  setWalls();
  return {
    before,
    after,
    reset,
    // The keys the game gets (none on a garage cable: J lets go there; in the armoury no jump and no dash, and none on the way down).
    keys: (k) => (bit || trip ? 0 : knockT !== null ? (knocked ? 0 : k & ~(KEY.JUMP | KEY.DASH)) : garage.keys(k)),
    // Dev (`&cage=garage`): the train stopped at room 6's window, you in at the stair's foot; where to put you.
    toGarage() {
      rideT = WINDOW.after + 1;
      portal = SHAFT.x0 + 120 + WINDOW.ahead;
      glass = true;
      done = true;
      dogs = [];
      queue = [];
      placeBay(portal);
      setWalls();
      bayWalls();
      garage.enter(roomX());
      intoBay();
      return { x: portal + 24, y: SILL };
    },
    // Dev (`&cage=train&car=k`, Dec 9): landed on the train and stood on car k; `calm`: the hatch men and riders left out.
    toTrain(k, calm = true) {
      if (rideT === null) {
        rideT = 0;
        laid = true;
        placeCars();
        dogs = [];
        queue = [];
        setWalls();
      }
      if (calm) {
        riderQ = [];
        for (const m of sols) m.gone = true;
        gun.calm = true;
        still = true;
      }
      grace = 9999;
      const p = pieces[Math.max(0, Math.min(TRAIN.n - 1, k))];
      const top = p.reduce((a, b) => (b.x < 1e5 && b.w > a.w ? b : a), p[0]);
      return { x: top.x + top.w / 2, y: top.y };
    },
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
      const out = dogs.filter((d) => !d.lost).map((d) => [Math.round(d.x), Math.round(d.y), d.f, d.look, 0, +(!d.g && !d.out), +(Math.abs(d.vx) > 1), d.id, d === bit?.d ? DOG_GROWL : 0, d.kind, 0, +!!d.flee, d.out]);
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
          so: sols.filter((m) => !m.gone && !m.lost && m.t !== -2).map((m) => [Math.round(m.x), Math.round(m.y), m.t < 0 ? 0 : Math.min(1, m.t / UP_STEPS), +m.g, m.f, Math.min(m.shot, 99), +m.roof, +!!m.sit, m.t, +(Math.abs(m.vx) > 0.5), m.rider ?? 0, m.fly ? 1 : m.thrown ? 2 : m.down > 6 ? 4 : m.down > 0 ? 5 : 0, sols.indexOf(m)]),
          // Otto's beat (Dec 12): [steps since you landed in the armoury, on your way down, where he's coming down / stands, his blow did it,
          // the step he leapt (null before)].
          kn: knockT === null ? null : [knockT, +knocked, ottoX === null ? null : Math.round(ottoX), +struck, leapT],
          rk: rkT,
          rr: rockets.map((r) => [Math.round(r.x), Math.round(r.y), r.vx, r.vy, r.t, r.n]),
          bl: blasts.map((b) => [Math.round(b.x), Math.round(b.y), b.t]),
          wl: wallT,
          // Dec 9: [4] steps since the coupling went (null), [5] [6] the oncoming train's x and the ride's step when it came, [7] the whistle.
          rn: [Math.round(off), shift, rideT, portal === null ? null : Math.round(portal), looseT, onc ? Math.round(onc.x) : null, onc ? onc.t : null, +horn],
          // The rocket gunner on the catwalk: [x in the tunnel's frame (the page takes off its run), y, steps since he came].
          tg: rideT === null || !gun || gun.x === null ? null : [Math.round(gun.x), CATWALK, gun.t],
          dn: +done,
          // Room 6, the Garage (Dec 9): garagerun.js's (null till you're in).
          gr: garage.camp(),
          j: jSpot(),
          // A dog has you (Dec 11): [steps held, your turn flat ×100] (client.js lays you down as the Garage's catch).
          bt: bit && [bit.t, Math.round(-bit.s * 157)],
          // The trip in over the dock plate (Dec 12): [steps, your turn ×100] (client.js lays you over as a catch's).
          tr: trip && [trip.t, tripTurn()],
          sg: shelfGo,
          lr: lampRel,
          lh: [...lampHit],
          s: Math.round(here),
        },
      };
    },
    // For tests.
    state: () => ({ room: portal === null ? null : roomX(), looseT, onc, horn, gun, landK, pieces, laid, garage: garage.state(), knockT, knocked, ottoX, struck, leapT, riderQ, shelfGo, lampRel, lampHit, tick, dogs, sols, rockets, wallT, rideT, portal, done, slamT, cars, room6, flagAt, ceil: CEIL, free: FREE }),
  };
}
