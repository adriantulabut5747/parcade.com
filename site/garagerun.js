// Area 13's room 6, the Garage (Dec 9, Adrian's drawing): its rules. clockrun.js makes it with the road's game, you and the keys, and calls
// it once you're in (`portal` the room's left edge, x; the floor is the window's sill). Layout clockmap.js `BAY`, `CABLES`, `SWING`, `GFORK`,
// `MEN`, `BAY_DECKS`, `BAY_JUNK`; art garage.js.
// His: the cables (jump into one and you hold on by yourself, A/D pumps the swing, J lets go; Dec 10, latest: back from Mech William's
// hooks, his call); the forklift after you from your
// first hook, always just behind you on the floor, so stopping is a catch, never faster while you swing; the pack behind it; what's in the
// way you jump and it goes through; at the end a garage door: J throws at its panel from a way off, it comes down, the film dives you
// under it as it shuts and the forklift hits it behind you; caught (the forklift or the dogs): its animation, Game Over, a free retry at
// the stairs.
// Dec 10, later (Adrian): the forklift pulls like an engine (slow off the mark, building unnoticed, then at your pace just behind you);
// its body pitches, hops and swings its mast; the racks come down a bay at a time at your heels; the men run when it nears and it has
// them (thrown on ahead and run over), you the same way; past the door the room is yours: the chest
// gives your gear back, then the grate in the floor (J) drops you into Area 14.
// Mine: every number.
import { DASH_STEPS, GUNS, KEY, MAX_RUN, PH, PW, RIFLE } from './sim.js';
import { BAY, BAY_DOWN, BAY_DECKS, BAY_JUNK, CABLES, DECK_CREAK, JUNK, GFORK, MEN, RUNNER, SILL, SWING, dockFloor } from './clockmap.js';
import { JUMP_OFF } from './mechhook.js';

const HUMAN = 0;
const G = 1.6;
// The guards: how long one takes to turn once the room wakes, his aim, his rate, how level you must be, the muzzle, range; your rounds
// stagger one this long.
const TURN = 15;
const AIM = 20;
const EVERY = 36;
const LEVEL = 50;
const MUZZLE = 26;
const RANGE = 760;
const STAGGER = 45;
// After a catch: back at the stairs, the room put back, the guards holding fire this long (the flag rule's grace).
const GRACE = 45;
// The end: the wrench's flight (steps); the dive starts this far short of the door; the shutter's gap over the floor while you're under
// it, the steps it takes to shut once you're through; past the door this far your keys stop; after the forklift's crash this long, the
// room is yours (or this long after the throw, whatever happens).
const WRENCH_T = 16;
const DIVE = 120;
const GAP = 40;
const SHUT_T = 3;
const STOP_PAST = 90;
const CRASH_HOLD = 36;
const END_MAX = 300;
const DOOR = BAY.door.x;
// The reward room (Dec 10, later): J within `REACH` of the chest or the grate; the grate's drop takes this long, then the road ends.
const REACH = 46;
const GRATE_T = 54;
// Caught: the animation's steps, the card's, the fade back in.
const DOWN_T = BAY_DOWN.down;
const OVER_T = BAY_DOWN.over;
const BACK_T = BAY_DOWN.back;
// A body thrown (a man, or you): half its length and thickness (its box turns as it tumbles), how much it keeps off a bounce, the slide.
const BODY = { half: 22, thick: 9, bounce: 0.28, slide: 0.75 };

// Rigid enough for a tumbling body: falls, turns, bounces off the floor with the box's turned height, slides, settles flat on its back or
// front (the nearest). `floor` the floor's y under it (down positive, the room's frame).
function tumble(b, floor, half = BODY.half, thick = BODY.thick) {
  b.vy += G;
  b.x += b.vx;
  b.y += b.vy;
  b.a += b.va;
  const hh = Math.abs(Math.cos(b.a)) * half + Math.abs(Math.sin(b.a)) * thick;
  if (b.y + hh < floor) return;
  b.y = floor - hh;
  if (b.vy > 3) {
    b.vy = -b.vy * BODY.bounce;
    b.vx *= 0.7;
    b.va *= 0.55;
    return;
  }
  b.vy = 0;
  b.vx *= BODY.slide;
  if (Math.abs(b.vx) < 0.15) b.vx = 0;
  // Settling flat: toward the nearest lying angle.
  const flat = Math.round((b.a - Math.PI / 2) / Math.PI) * Math.PI + Math.PI / 2;
  b.va = (flat - b.a) * 0.3;
  if (Math.abs(flat - b.a) < 0.01) Object.assign(b, { a: flat, va: 0 });
  b.rest = b.vx === 0 && b.va === 0;
}

// Where each rack's standing part starts (its first bay still up), or null with it all down.
export function deckFrom(i, decks) {
  const d = BAY_DECKS[i];
  const s = decks?.[i]?.s;
  if (!s) return d.x0;
  const k = s.findIndex((b) => b.cut === null);
  return k < 0 ? null : d.posts[k];
}

// The room's top along x (from the window's left edge, up from the sill negative): the way you came through it, the way everyone after you
// runs (clockrun.js `chaseIn`): the stair, its head, the floor, the truck's cab and box, the dock, the boxes up, the racks' standing tops.
export function roomTop(x, decks = null, stand = null) {
  if (x < BAY.stair[0]) return 0;
  if (x < BAY.stair[1]) return ((x - BAY.stair[0]) / (BAY.stair[1] - BAY.stair[0])) * BAY.landing;
  if (x < BAY.office[1]) return BAY.landing;
  if (x >= BAY.cab[0] && x < BAY.cab[1]) return BAY.cabY;
  if (x >= BAY.box[0] && x < BAY.box[1]) return BAY.boxY;
  const d = BAY_DECKS.findIndex((k, i) => {
    const from = deckFrom(i, decks);
    return from !== null && x >= from && x < k.x1;
  });
  if (d >= 0) return BAY_DECKS[d].y;
  const s = BAY_JUNK.findIndex((o, i) => o.k.startsWith('step') && x >= o.x && x < o.x + JUNK[o.k].w && (stand?.[i] ?? true));
  if (s >= 0) return -JUNK[BAY_JUNK[s].k].h;
  return dockFloor(x);
}

export function createGarage({ game, me, keys }) {
  let px = null;
  let awake = false;
  let grace = 0;
  let held = 0;
  // The cables (Dec 9, back Dec 10, latest): the one you're on (-1 none), how far down it your hands are; each cable's angle, its speed and
  // a wait before it takes you again.
  let on = -1;
  let r = 0;
  let cab = [];
  // The keys that let go (J, jump, Down, dash: `LET_GO`), kept from the game till they're let go; the cable you dropped from, which
  // can't take you again till you land (you fall along it).
  let jLock = 0;
  let dropped = -1;
  const LET_GO = KEY.SHOOT | KEY.JUMP | KEY.DOWN | KEY.DASH;
  const onHook = () => on;
  // The forklift: x its middle, v its speed, lift the forks' height, y its floor (down positive), vy its fall; its body: p the pitch
  // (nose down positive) and pv, b the hop over its floor (up negative) and bv, m the mast's swing and mv.
  const fork = {};
  let men = [];
  let tick = 0;
  // What's in the way (`BAY_JUNK`): the step each was smashed, or null. The end film once it starts: its step, where you were when the
  // panel went, the shutter's bottom (up from the floor, negative), dived, through, the room yours (`over`).
  let junk = [];
  let end = null;
  // The racks: each bay's sag and break (steps since, or null), the posts gone; caught (`k` fork or dog, `t` steps, your body); the
  // fade back in after a retry; the reward room: the chest opened (step) and the grate's drop (step).
  let decks = [];
  let down = null;
  let back = 0;
  let looted = null;
  let grate = null;

  const X = (x) => px + x;
  const Y = (y) => SILL + y;
  const fx = (k, x, y, f = 1, id = -1) => game.fx.push({ k, id, x, y, f });

  // The junk's walls: one 30 wide for each 30 of it.
  function junkWalls() {
    game.walls = game.walls.filter((w) => !w.junk9);
    if (px === null) return;
    junk.forEach((o, i) => {
      if (o.dead !== null) return;
      const s = JUNK[o.k];
      for (let k = 0; k < s.w / 30; k++) game.walls.push({ id: -800 - i * 4 - k, o: -1, x: X(o.x + 15 + k * 30), y: SILL, h: s.h, hp: 1e9, t: 1e9, full: 1e9, riser: 1, block: 1, junk9: 1 });
    });
  }
  // The shut door behind you (once you're through), and the reward room's far wall.
  function doorWalls(shut) {
    game.walls = game.walls.filter((w) => !w.door9);
    if (px === null || !shut) return;
    game.walls.push({ id: -880, o: -1, x: X(DOOR + 30), y: SILL, h: 700, hp: 1e9, t: 1e9, full: 1e9, block: 1, door9: 1 });
  }

  function put() {
    on = -1;
    dropped = -1;
    cab = CABLES.map(() => ({ th: 0, w: 0, cd: 0 }));
    awake = false;
    end = null;
    grate = null;
    Object.assign(fork, { x: GFORK.x, v: 0, lift: 0, wait: GFORK.wait, hit: null, y: 0, vy: 0, p: 0, pv: 0, b: 0, bv: 0, m: 0, mv: 0, dv: 0 });
    decks = BAY_DECKS.map((d) => ({ gone: 0, s: d.posts.slice(1).map(() => ({ sag: null, cut: null, want: false })) }));
    down = null;
    men = MEN.map((m) => ({ x: m.x, f: m.f, k: m.k, st: 'post', t: 0, vx: 0, turn: TURN, aim: 0, shot: EVERY, stag: 0, b: null, crushed: 0 }));
    junk = BAY_JUNK.map((o) => ({ ...o, dead: null }));
    junkWalls();
    doorWalls(false);
    me.ro = 0;
    me.hid = 0;
  }
  put();

  // The swing (Dec 9's, Adrian's cables; back Dec 10, latest). Your hands on cable k at length r: where they are, and you under them.
  function hang(k) {
    const c = CABLES[k];
    const s = cab[k];
    Object.assign(me, { x: X(c.x) + Math.sin(s.th) * r, y: Y(BAY.crown) + Math.cos(s.th) * r + SWING.hand, vx: 0, vy: 0, g: false, ro: 2 });
  }
  function grab(k, t) {
    const c = CABLES[k];
    const s = cab[k];
    on = k;
    r = Math.max(60, t * c.L);
    // Your speed along the arc carries into the swing.
    s.w = (me.vx * Math.cos(s.th) - me.vy * Math.sin(s.th)) / r;
    me.ds = 0;
    hang(k);
    fx('grab', me.x, me.y - SWING.hand, 1);
    wake();
  }
  // Dec 12 (Adrian: W on a cable dropped him): Space or W jumps off it, as off Mech William's hooks (mechhook.js JUMP_OFF); J, Down, dash
  // just let go.
  function letGo(k) {
    const s = cab[on];
    const v = s.w * r;
    const vy = -v * Math.sin(s.th);
    Object.assign(me, { ro: 0, vx: v * Math.cos(s.th), vy: k & KEY.JUMP ? Math.min(vy, JUMP_OFF) : vy, g: false, j: 1 });
    s.cd = 12;
    fx('letgo', me.x, me.y, me.f, HUMAN);
    dropped = on;
    on = -1;
    jLock = k & LET_GO;
  }
  function swing(dir, press) {
    const c = CABLES[on];
    const s = cab[on];
    let a = (-SWING.g / r) * Math.sin(s.th);
    // Pumping only adds with the swing, like a real one, and only while the swing's top is under its height.
    const cosTop = Math.cos(s.th) - (r * s.w * s.w) / (2 * SWING.g);
    if (dir && dir * s.w >= 0 && cosTop > Math.cos(SWING.amax)) a += (dir * SWING.pump) / r;
    s.w = (s.w + a) * SWING.damp;
    // However fast you came in, it tops out at amax.
    const room = Math.cos(s.th) - Math.cos(SWING.amax);
    if (Math.cos(s.th) - (r * s.w * s.w) / (2 * SWING.g) < Math.cos(SWING.amax)) {
      if (room > 0) s.w = Math.sign(s.w) * Math.sqrt((2 * SWING.g * room) / r);
      else {
        s.w = 0;
        s.th = Math.sign(s.th) * SWING.amax;
      }
    }
    s.th += s.w;
    // Down to the cable's end.
    if (r < c.L) r = Math.min(c.L, r + SWING.slide);
    if (s.w) me.f = s.w > 0 ? 1 : -1;
    hang(on);
    if (press) letGo(press);
  }
  // Free cables sway back to rest.
  function moveCables() {
    cab.forEach((s, k) => {
      if (s.cd) s.cd--;
      if (k === on) return;
      const c = CABLES[k];
      s.w = (s.w - (SWING.g / c.L) * Math.sin(s.th)) * 0.985;
      s.th += s.w;
    });
  }
  // In the air, touching a cable: you hold on (hands, chest or knees against it).
  function tryGrab() {
    if (me.g) dropped = -1;
    if (me.g || on >= 0 || me.ro) return;
    for (let k = 0; k < CABLES.length; k++) {
      const s = cab[k];
      if (s.cd || k === dropped) continue;
      const c = CABLES[k];
      const sx = Math.sin(s.th);
      const sy = Math.cos(s.th);
      for (const up of [SWING.hand, PH - 4, PH / 2]) {
        const dx = me.x - X(c.x);
        const dy = me.y - up - Y(BAY.crown);
        const t = Math.max(0, Math.min(1, (dx * sx + dy * sy) / c.L));
        if (Math.hypot(dx - t * c.L * sx, dy - t * c.L * sy) < SWING.grab) {
          grab(k, t);
          return;
        }
      }
    }
  }

  function wake() {
    if (awake) return;
    awake = true;
    fx('alarm', X(fork.x), Y(-60), 1);
  }

  // Its body, after it moves (`dv` its change of speed this step, `vyLand` how hard it came down, or 0): the pitch on a spring toward its
  // floor's slope, leaning back as it pulls and down as it brakes; in the air it tips on over its front; a landing hops it; the mast lags.
  function body(dv, vyLand, air) {
    const [w0, w1] = GFORK.wheels;
    // (Its wheels on a ramp give the slope; one over the lip's drop doesn't: its weight's on its back wheels till its middle is over.)
    const rise = dockFloor(fork.x + w1) - dockFloor(fork.x + w0);
    const slope = Math.abs(rise) > 40 ? 0 : Math.atan(rise / (w1 - w0));
    if (air) fork.pv += GFORK.tip;
    else fork.pv += (slope - dv * 0.09 - fork.p) * GFORK.k - fork.pv * GFORK.d;
    // Its fork tips (110 ahead of its middle) meet the floor first: it can't tip them through it.
    const room = dockFloor(fork.x + 110) - fork.y - fork.b;
    const most = Math.min(0.42, Math.atan2(Math.max(0, room) + 2, 110));
    fork.p = Math.max(-0.6, fork.p + fork.pv);
    if (fork.p > most) [fork.p, fork.pv] = [most, Math.min(0, fork.pv)];
    if (vyLand) {
      fork.bv = -vyLand * GFORK.hop;
      fork.mv += vyLand * 0.0016;
    }
    if (fork.b < 0 || fork.bv) {
      fork.bv += G;
      fork.b += fork.bv;
      if (fork.b >= 0) {
        fork.b = 0;
        fork.bv = fork.bv > 2.5 ? -fork.bv * 0.3 : 0;
      }
    }
    fork.mv += -fork.m * 0.22 - fork.mv * 0.18 - dv * 0.035;
    // (A mast's play in its rollers is a few degrees.)
    fork.m = Math.max(-0.1, Math.min(0.1, fork.m + fork.mv));
  }
  // A knock through the chassis (a smash, a bay down on it, a body under a wheel): a check in its speed, a hop, the mast thrown.
  function jolt(keep, hop, whip) {
    fork.v *= keep;
    fork.bv = Math.min(fork.bv, -hop);
    if (fork.b === 0) fork.b = -0.01;
    fork.mv += whip;
  }

  // The forklift: after you, forks first; never into the truck. Its forks reach up at you when you're over them.
  function moveFork() {
    if (!awake) return;
    const v0 = fork.v;
    // (In the air its wheels have nothing to push on.)
    if (--fork.wait <= 0 && fork.y >= dockFloor(fork.x) - 0.5) {
      const youX = me.x - px;
      const tips = fork.x + GFORK.forks[1];
      // Like an engine (Dec 10, later): the most it can add this step, less the faster it goes.
      const pull = GFORK.a0 * Math.max(0, 1 - Math.abs(fork.v) / GFORK.vmax);
      if (onHook() < 0 && youX - PW / 2 > tips) {
        // Off the cables, ahead of it: your run close up; further back faster, as fast as it can still brake to your pace by `hold`.
        const gap = youX - PW / 2 - tips - GFORK.hold;
        const band = MAX_RUN + Math.min(GFORK.top - MAX_RUN, Math.sqrt(2 * GFORK.brake * Math.max(0, gap)));
        const want = me.g ? band : Math.min(fork.v, band);
        fork.v += want > fork.v ? Math.min(want - fork.v, pull) : -Math.min(fork.v - want, GFORK.brake);
      } else {
        // Under you on the cables: after you at its own pace, backing slower. Under you on a rack it drives on through its posts at your
        // pace, so the bay you stop on comes down (Dec 10, later); behind it, it backs.
        const hung = onHook() >= 0;
        const want = youX < fork.x + GFORK.body[0] ? -GFORK.back : !hung ? MAX_RUN : youX > fork.x + GFORK.forks[0] ? GFORK.v : 0;
        fork.v += want > fork.v ? Math.min(want - fork.v, pull) : -Math.min(fork.v - want, GFORK.brake);
      }
    }
    const was = fork.x + GFORK.forks[1];
    // In the dock it can't go back out over its wall (its back end against it).
    const min = fork.y > 1 ? BAY.dock.x0 - GFORK.body[0] : GFORK.min;
    fork.x = Math.max(min, Math.min(GFORK.max, fork.x + fork.v));
    // Its floor (Dec 10): off the dock's lip it falls and lands nose first in sparks; up the ramp it drives.
    const gy = dockFloor(fork.x);
    let land = 0;
    const air = fork.y < gy - 0.5;
    if (air) {
      fork.vy = Math.min(fork.vy + G, 22);
      fork.y = Math.min(gy, fork.y + fork.vy);
      if (fork.y >= gy) {
        fx('gland', X(fork.x + 40), Y(gy), 1);
        land = fork.vy;
        fork.vy = 0;
        fork.v *= 0.55;
        fork.wait = 4;
      }
    } else Object.assign(fork, { y: gy, vy: 0 });
    if (fork.x === GFORK.max && fork.v > 0) {
      // Into the shut door (only the film gets it this far).
      if (end && fork.hit === null) {
        fork.hit = tick;
        fx('wreck', X(DOOR - 10), Y(-40), 1);
        fx('doorslam', X(DOOR), Y(0), 1);
        fork.mv += 0.12;
        fork.pv += 0.05;
      }
      fork.v = 0;
    }
    fork.dv = fork.v - v0;
    body(fork.dv, land, air && !land);
    knockPosts(was, fork.x + GFORK.forks[1]);
    smash(was, fork.x + GFORK.forks[1]);
    const up = Y(fork.y) - me.y;
    const near = Math.abs(me.x - px - (fork.x + (GFORK.forks[0] + GFORK.forks[1]) / 2)) < 140;
    const goal = near && up > 20 && !down ? Math.min(GFORK.lift, up) : 0;
    fork.lift += Math.sign(goal - fork.lift) * Math.min(GFORK.liftV, Math.abs(goal - fork.lift));
  }
  // Is it on you: the forks at their height, or the machine itself.
  function forkHas() {
    if (!awake || grace > 0 || end) return false;
    const fy = Y(fork.y);
    const inX = (a, b) => me.x + PW / 2 > X(fork.x + a) && me.x - PW / 2 < X(fork.x + b);
    const inY = (top, bot) => me.y > top && me.y - PH < bot;
    return (inX(GFORK.forks[0], GFORK.forks[1]) && inY(fy - fork.lift - 12, fy - fork.lift)) || (inX(GFORK.body[0], GFORK.body[1]) && inY(fy - 110, fy));
  }

  // The racks (Dec 10, later): its fork tips through a post, and the bay that lost its last post breaks loose (once it has sagged a
  // beat), the next one sagging on the post still under it.
  function knockPosts(a, b) {
    if (b <= a || fork.y !== 0) return;
    BAY_DECKS.forEach((d, i) => {
      const k = decks[i];
      while (k.gone < d.posts.length && a < d.posts[k.gone] - 10 && b >= d.posts[k.gone] - 10) {
        const n = k.gone++;
        fx('gpost', X(d.posts[n]), Y(-60), 1);
        if (n > 0) k.s[n - 1].want = true;
        if (n < k.s.length) k.s[n].sag ??= 0;
        jolt(0.97, 1.2, 0.03);
      }
    });
  }
  function moveDecks() {
    BAY_DECKS.forEach((d, i) => {
      d.posts.slice(1).forEach((_, n) => {
        const s = decks[i].s[n];
        if (s.sag !== null) s.sag++;
        if (s.cut !== null) s.cut++;
        if (s.want && s.cut === null && (s.sag ?? 0) >= DECK_CREAK) {
          s.cut = 0;
          fx('gdeck', X((d.posts[n] + d.posts[n + 1]) / 2), Y(d.y + 20), 1);
          // Coming down on its guard: a heavy knock.
          if (fork.x + GFORK.body[1] > d.posts[n] && fork.x + GFORK.body[0] < d.posts[n + 1]) jolt(0.95, 2, 0.05);
        }
      });
    });
  }

  // Through whatever its fork tips reach this step: crates and boxes break, drums blow, a check in its speed each time.
  const KEEP = { drum: 0.8, drums: 0.76, crate: 0.86, boxes: 0.93, tyres: 0.84, cans: 0.9, chest: 0.82, sacks: 0.85 };
  function smash(a, b) {
    if (b <= a) return;
    let any = false;
    junk.forEach((o) => {
      if (o.dead !== null || o.x > b || o.x + JUNK[o.k].w < a) return;
      o.dead = tick;
      any = true;
      const x = X(o.x + JUNK[o.k].w / 2);
      fx(o.k === 'drum' || o.k === 'drums' ? 'boom' : `gsmash`, x, Y(-JUNK[o.k].h / 2), 1, o.k.startsWith('step') ? 1 : -1);
      jolt(KEEP[o.k] ?? 0.9, 2.2, 0.05);
    });
    if (any) junkWalls();
  }

  // The men (Dec 10, later, Adrian): the guards turn and fire at you on the floor; once the forklift nears, each runs for the door, slower
  // than you, and it has him: thrown on ahead, and it runs over him.
  function moveMen() {
    const tips = fork.x + GFORK.forks[1];
    for (const m of men) {
      m.t++;
      if (m.stag) m.stag--;
      if (m.st === 'post' || m.st === 'run') {
        const R = RUNNER[m.k];
        if (m.st === 'post' && awake && m.x - tips < R.panic && m.x > tips - 20 && fork.v > 2) Object.assign(m, { st: 'run', t: 0, f: 1, vx: m.vx * 0.5 });
        if (m.st === 'run') {
          m.vx = Math.min(R.v, m.vx + RUNNER.acc);
          m.x = Math.min(DOOR - 30, m.x + m.vx);
        } else {
          m.x += m.vx;
          m.vx *= 0.82;
        }
        // It has him (Dec 10, latest, Adrian: nobody left hanging on its forks): thrown on ahead, then under its wheels.
        // (Only its front has him: the guard by the truck's tail stands behind where it's parked.)
        if (awake && fork.y === 0 && fork.v > 1 && m.x <= tips + 4 && m.x >= fork.x + GFORK.forks[0] - 12) {
          Object.assign(m, { st: 'fly', t: 0, b: { x: m.x, y: -BODY.half, vx: fork.v + 7, vy: -10, a: 0, va: 0.3, rest: false } });
          fx('gknock', X(m.x), Y(-30), 1);
          jolt(0.93, 1.5, 0.05);
          continue;
        }
        if (m.st === 'post' && m.k === 'guard') fire(m);
      } else if (m.st === 'fly') {
        const b = m.b;
        if (!b.rest) tumble(b, dockFloor(b.x));
        b.x = Math.min(DOOR - 12, b.x);
        // Still up when it reaches him: knocked on again. Lying: under its wheels, front then back.
        if (!b.rest && fork.v > 2 && b.y > -40 && b.vy >= 0 && b.x <= tips && b.x > fork.x && !m.crushed) Object.assign(b, { vx: fork.v + 5, vy: -6, va: b.va + 0.15 });
        const [w0, w1] = GFORK.wheels;
        if (m.crushed === 0 && b.y > -30 && fork.x + w1 >= b.x - 8 && fork.x < b.x + 40) {
          m.crushed = 1;
          fx('gcrush', X(b.x), Y(-6), 1);
          jolt(0.9, 3.4, 0.06);
          Object.assign(b, { vx: 0, vy: 0, rest: true, a: Math.round((b.a - Math.PI / 2) / Math.PI) * Math.PI + Math.PI / 2, va: 0, y: -BODY.thick * 0.55 });
        } else if (m.crushed === 1 && fork.x + w0 >= b.x - 4) {
          m.crushed = 2;
          jolt(0.96, 2.6, 0.04);
        }
      }
    }
    // Your rounds stagger them back.
    for (const b of game.bullets) {
      if (b.o !== HUMAN || b.t <= 0) continue;
      const lo = Math.min(b.x - b.vx, b.x);
      const hi = Math.max(b.x - b.vx, b.x);
      for (const m of men) {
        if (m.st !== 'post' && m.st !== 'run') continue;
        const gx = X(m.x);
        if (gx + 12 > lo && gx - 12 < hi && b.y > SILL - 48 && b.y < SILL) {
          m.vx = Math.sign(b.vx) * 12;
          m.stag = STAGGER;
          b.t = 0;
          fx('hit', gx, SILL - PH / 2, Math.sign(b.vx));
          break;
        }
      }
    }
  }
  function fire(m) {
    if (!awake) return;
    if (m.turn > 0) {
      if (--m.turn === 0) fx('halt', X(m.x), SILL, m.f);
      return;
    }
    m.shot++;
    const gx = X(m.x);
    const dx = me.x - gx;
    if (Math.abs(dx) > 20 && !m.stag) m.f = Math.sign(dx);
    if (m.stag || grace > 0 || onHook() >= 0 || end || down || Math.abs(me.y - SILL) > LEVEL || Math.abs(dx) > RANGE || Math.abs(dx) < 50) {
      m.aim = 0;
      return;
    }
    if (++m.aim < AIM || m.shot < EVERY) return;
    m.shot = 0;
    const y = SILL - MUZZLE;
    const gun = GUNS[RIFLE];
    game.bullets.push({ id: game.nextId++, x: gx + m.f * PW, y, vx: m.f * gun.speed, vy: 0, o: -1, t: gun.life, k: gun.knock, g: RIFLE });
    fx('shot', gx, y, m.f);
  }

  // The end (Dec 9, Adrian): the wrench at the door's panel, then the film runs you at the door; the shutter comes down as you near it, you
  // dive under the last of it, it slams shut, and the forklift hits it behind you. Then the room past it is yours (Dec 10, later).
  const zone = () => end === null && onHook() < 0 && px !== null && me.x >= X(BAY.throwFrom) && me.x < X(BAY.throwBy);
  function startEnd() {
    end = { t: 0, x0: null, bot: -BAY.door.h, dived: false, thru: null, over: false, from: [Math.round(me.x - px), Math.round(me.y - SILL - PH)] };
    fx('gthrow', me.x, me.y - PH, 1, HUMAN);
  }
  function runEnd() {
    const e = end;
    e.t++;
    if (e.t === WRENCH_T) {
      e.x0 = me.x;
      fx('gpanel', X(BAY.panel.x), Y(BAY.panel.y), 1);
      fx('gshutter', X(DOOR), Y(-BAY.door.h), 1);
    }
    if (e.x0 !== null && e.thru === null) {
      // The shutter keeps pace with you: down to the gap as you reach the door.
      const k = Math.max(0, Math.min(1, (me.x - e.x0) / Math.max(1, X(DOOR) - e.x0)));
      e.bot = Math.min(-GAP, -BAY.door.h + (BAY.door.h - GAP) * k);
    }
    if (!e.dived && me.g && me.x >= X(DOOR - DIVE)) {
      e.dived = true;
      Object.assign(me, { ds: DASH_STEPS, i: Math.max(me.i ?? 0, DASH_STEPS), f: 1 });
      fx('gdive', me.x, me.y, 1, HUMAN);
    }
    if (e.thru === null && me.x - PW / 2 > X(DOOR + 44)) e.thru = e.t;
    if (e.thru !== null && e.bot < 0) {
      e.bot = Math.min(0, e.bot + GAP / SHUT_T);
      if (e.bot === 0) {
        fx('doorslam', X(DOOR + 20), Y(0), 1);
        doorWalls(true);
      }
    }
    if (!e.over && ((fork.hit !== null && tick - fork.hit > CRASH_HOLD) || e.t > END_MAX)) e.over = true;
  }

  // The reward room (Dec 10, later, Adrian): J at the chest gives your gear back (the road's 'loot'); then J at the grate, and the drop.
  const nearChest = () => end?.over && looted === null && Math.abs(me.x - X(BAY.chest)) < REACH && me.g;
  const nearGrate = () => end?.over && looted !== null && grate === null && Math.abs(me.x - X(BAY.grate)) < REACH && me.g;

  // Caught (Dec 10, Adrian; later: its animation): by the forklift you go onto its forks as it stands on its brakes, then off them, thrown,
  // tumbling, down and still; by the dogs knocked flat where they had you. Then the Game Over card, then `retry`. Off a hook first.
  function caught(k = 'fork') {
    if (down || end || px === null) return null;
    if (on >= 0) Object.assign(me, { ro: 0 }), (on = -1);
    down = { k, t: 0, ph: k === 'fork' ? 'pin' : 'flat', v: fork.v, b: null, a: 0 };
    fx(k === 'dog' ? 'mauled' : 'gpinned', me.x, me.y - PH / 2, me.f, HUMAN);
    if (k !== 'fork') {
      const floor = Y(roomTop(me.x - px, decks, junk.map((o) => o.dead === null)));
      Object.assign(me, { vx: 0, vy: 0, ds: 0, ro: 3, y: Math.max(me.y, Math.min(floor, me.y + 400)) });
      down.a = -me.f * (Math.PI / 2);
    } else Object.assign(me, { vx: 0, vy: 0, ds: 0, ro: 3 });
    game.bullets = game.bullets.filter((b) => b.o === HUMAN);
    return null;
  }
  // The forklift's catch, a step: pinned across the forks as it brakes and lifts, then thrown off them ahead.
  function moveDown() {
    const d = down;
    if (d.k !== 'fork') {
      Object.assign(me, { vx: 0, vy: 0 });
      return;
    }
    const v0 = fork.v;
    fork.v = Math.max(0, fork.v - 0.6);
    fork.x = Math.min(GFORK.max, fork.x + fork.v);
    fork.dv = fork.v - v0;
    body(fork.dv, 0, false);
    fork.lift += Math.max(-4, Math.min(3.5, 64 - fork.lift));
    if (d.ph === 'pin') {
      d.a = Math.min(1.35, d.a + 0.16);
      const cy = Y(fork.y + fork.b) - fork.lift - 14;
      Object.assign(me, { x: X(fork.x + 78), y: cy + PH / 2, vx: 0, vy: 0 });
      if (fork.v < 0.7 || d.t > 16) {
        d.ph = 'fly';
        d.b = { x: me.x - px, y: cy - SILL, vx: 5 + d.v * 0.6, vy: -8, a: d.a, va: 0.3, rest: false };
        fx('gfling', me.x, cy, 1, HUMAN);
      }
    } else if (d.ph === 'fly') {
      const b = d.b;
      // The floor under you, not a rack's top over you.
      const top = roomTop(b.x, decks, junk.map((o) => o.dead === null));
      if (!b.rest) tumble(b, top >= b.y - 4 ? top : dockFloor(b.x), PH / 2, PW / 2);
      if (!b.thud && b.vy < 0 && b.y > -60) {
        b.thud = 1;
        fx('gthud', X(b.x), Y(b.y), 1, HUMAN);
      }
      d.a = b.a;
      Object.assign(me, { x: X(b.x), y: Y(b.y) + PH / 2, vx: 0, vy: 0 });
    }
  }
  // After the card: back at the stairs' head (the room's checkpoint), the room put back, the guards holding fire a beat, a free try.
  function retry() {
    put();
    Object.assign(me, { x: X((BAY.office[0] + BAY.office[1]) / 2), y: Y(BAY.landing), vx: 0, vy: 0, g: true, ro: 0, j: 0, hk: 0, ds: 0 });
    grace = GRACE;
    back = BACK_T;
    game.bullets = game.bullets.filter((b) => b.o === HUMAN);
    return 'retry6';
  }

  return {
    // Into the room (the window's x).
    enter(at) {
      px = at;
      put();
    },
    leave() {
      px = null;
      put();
    },
    // The keys the game gets: on a cable none (you can't fire, jump or dash off it; J lets go, read raw in `after`). Where J throws at the
    // door's panel, opens the chest or takes the grate, no shot; in the end film, Right till you're through the door (a hop over what's in
    // the way), then nothing till the room is yours; in the grate's drop nothing.
    keys(k) {
      if (px === null) return k;
      jLock &= k;
      const mine = on >= 0 ? 0 : k & ~jLock;
      if (down || grate !== null) return 0;
      if (end && !end.over) {
        if (me.x > X(DOOR + STOP_PAST)) return 0;
        const ahead = junk.some((o) => o.dead === null && X(o.x) - me.x > 26 && X(o.x) - me.x < 64);
        return KEY.RIGHT | (ahead && me.g ? KEY.JUMP : 0);
      }
      return mine & ~(zone() || nearChest() || nearGrate() ? KEY.SHOOT : 0);
    },
    // Where the forklift's back is (world x) once it's after you, for the pack behind it (clockrun.js `chaseIn`); null before.
    behind: () => (awake && px !== null && !end ? X(fork.x + GFORK.body[0]) : null),
    // After the step: 'retry6' after a catch's card (back at the stairs), 'loot' the chest opened, 'done' down the grate.
    after() {
      if (px === null) return null;
      tick++;
      const k = keys();
      const fresh = k & ~held;
      held = k;
      if (grace > 0) grace--;
      if (back > 0) back--;
      moveCables();
      moveDecks();
      if (down) {
        down.t++;
        moveDown();
        moveMen();
        return down.t >= DOWN_T + OVER_T ? retry() : null;
      }
      // On a cable: A/D pumps, J, jump, Down or dash lets go. Your first cable wakes the room.
      if (on >= 0) swing((k & KEY.RIGHT ? 1 : 0) - (k & KEY.LEFT ? 1 : 0), fresh & LET_GO);
      else {
        tryGrab();
        if (end === null && ((fresh & KEY.SHOOT && zone()) || me.x >= X(BAY.throwBy))) startEnd();
        if (me.g && Math.abs(me.y - SILL) < 2 && me.x > X(BAY.office[1])) wake();
      }
      moveFork();
      moveMen();
      if (forkHas()) caught('fork');
      if (end) runEnd();
      if (end?.over) {
        if (fresh & KEY.SHOOT && nearChest()) {
          looted = tick;
          fx('gchest', X(BAY.chest), Y(0), 1, HUMAN);
          return 'loot';
        }
        if (fresh & KEY.SHOOT && nearGrate()) {
          grate = 0;
          // The film draws you from here (garagelive.js `grateFilm`); the game's picture of you hides.
          Object.assign(me, { vx: 0, x: X(BAY.grate) - 18, f: 1, hid: 1 });
          fx('ggrate', X(BAY.grate), Y(0), 1, HUMAN);
        }
      }
      if (grate !== null && ++grate >= GRATE_T) return 'done';
      return null;
    },
    // A bite from the pack after you (clockrun.js) costs the same as the forklift.
    caught: () => caught('dog'),
    // For the page: o the cable you're on (-1 none), r your hands' length down it, c each cable's angle ×1000, f the forklift [x, lift, speed ×10, floor, pitch
    // ×1000, hop ×10, mast ×1000], and the rest below.
    camp: () =>
      px === null
        ? null
        : {
            o: on,
            r: Math.round(r),
            c: cab.map((s) => Math.round(s.th * 1000)),
            f: [Math.round(fork.x * 10) / 10, Math.round(fork.lift), Math.round(fork.v * 10), Math.round(fork.y * 10) / 10, Math.round(fork.p * 1000), Math.round(fork.b * 10), Math.round(fork.m * 1000)],
            // The floor's depth under you (the dock, for the camera); each rack's bays [sag, break] (steps since, -1 not yet); caught
            // [kind, steps, your turn ×100]; the fade back in.
            y: Math.round(dockFloor(me.x - px)),
            k: decks.map((d) => d.s.map((s) => [s.sag === null ? -1 : Math.min(999, s.sag), s.cut === null ? -1 : Math.min(999, s.cut)])),
            dn: down && [down.k, down.t, Math.round(down.a * 100)],
            bk: back,
            a: +awake,
            // The men [x, facing, steps since his shot, staggered, turned, state (0 post, 1 run, 3 thrown), its steps,
            // the body's x, y, turn ×100, run over (0, 1 front wheel, 2 both), worker].
            m: men.map((m) => [Math.round(m.x), m.f, Math.min(m.shot, 99), +(m.stag > 0), +(m.turn <= 0), ['post', 'run', 'pin', 'fly'].indexOf(m.st), Math.min(999, m.t), Math.round(m.b?.x ?? 0), Math.round(m.b?.y ?? 0), Math.round((m.b?.a ?? 0) * 100), m.crushed, +(m.k === 'worker')]),
            // Each junk's steps since it went (-1 standing); J here; the end [its step, the shutter's bottom, the crash's age or -1, the
            // room yours]; the reward room [J at the chest, the chest's age (-1 shut), J at the grate, the drop's step (-1)].
            j: junk.map((o) => (o.dead === null ? -1 : Math.min(999, tick - o.dead))),
            z: +zone(),
            e: end && [end.t, Math.round(end.bot), fork.hit === null ? -1 : Math.min(999, tick - fork.hit), +end.over],
            w: end?.from,
            rw: end?.over ? [+nearChest(), looted === null ? -1 : Math.min(999, tick - looted), +nearGrate(), grate ?? -1] : null,
          },
    // For tests.
    state: () => ({ px, on, cab, fork, men, awake, grace, junk, end, decks, down, back, looted, grate }),
  };
}
