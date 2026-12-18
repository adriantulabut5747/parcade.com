// Checks the game rules. Run: node sim-test.mjs
import assert from 'node:assert/strict';
import {
  BIKE_SLOW,
  BIKE_STEPS,
  BIKE_STUN,
  BLINK_STUN,
  BLIND_STEPS,
  CASSIO,
  DEXTAR,
  MAE,
  BROLLY_STEPS,
  SPIN_STEPS,
  RUSH_STEPS,
  BROLLY_TOUCH,
  H,
  push,
  FALL_NEAR,
  FALL_STEPS,
  LIFT_H,
  BUBBLE_STEPS,
  FALL_W,
  MARK_STEPS,
  PW,
  SCREEN_BACK,
  SCREEN_HP,
  SEEDEA,
  STEPS_PER_SEC,
  VAC_RADIUS,
  VAC_SLOW,
  VAC_STEPS,
  VI,
  inFall,
  DASH_CD,
  DECOY_STEPS,
  DASH_SPEED,
  DASH_STEPS,
  MAX_RUN,
  DID,
  DROP_MIN,
  DUSK,
  FLAME,
  FREEZE_STEPS,
  GHOST_STEPS,
  SCOPE_STEPS,
  SHURIKEN,
  TRAP_HOLD,
  useMap,
  ANGLER,
  ARC,
  MAPS,
  PVP_MAPS,
  PVP_LIST,
  BELL_LOFT,
  RIME,
  SHADE,
  TETHER,
  VANISH_STEPS,
  chooseMap,
  snapshotOf,
  AQUILLES,
  DOG_HP,
  GUARD_STEPS,
  GUARD_PACE,
  GLANCE_K,
  GUARD_SHOTS,
  GUARD_CRACKED,
  GUARD_BROKEN,
  guardStage,
  GUARD_SLAM,
  HANDLER,
  HOOK_STUN,
  ILLUSIONIST,
  SHUFFLE_GAP,
  CLONE_HP,
  DAZZLE_STEPS,
  BOURBON,
  POACHER,
  SANTA,
  TRAP_LIFE,
  TRAP_STEPS,
  WALL_H,
  WALL_HP,
  WALL_STEPS,
  WALL_W,
  GUNS,
  GUN_SHIFT,
  HERO_COUNT,
  ITEMS,
  KEY,
  LASER,
  LIVES,
  MINIGUN,
  NET_STEPS,
  NINJA,
  PICK_STEPS,
  PISTOL,
  PLATFORMS,
  RIFLE,
  ROCKET,
  ROCKET_RADIUS,
  SHIFTER,
  SHOTGUN,
  SKILL_CD,
  SNIPER,
  SNIPER_GUN,
  SPEED_STEPS,
  SPRINTER,
  TRAPPER,
  addPlayer,
  applyItem,
  chooseItem,
  dropCrate,
  isEndgame,
  movePlayer,
  newGame,
  padKeys,
  removePlayer,
  setHero,
  randomGear,
  secondOf,
  isSecond,
  S2,
  hasGear,
  ALL_KEYS,
  startRound,
  step,
  stickKeys,
  throwTurret,
  throwGuard,
  GUARD_OPEN,
  GUARD_BULGE,
  fireLasers,
  startSpray,
  SPRAY_WARN,
  SPRAY_SWEEP,
  SPRAY_FADE,
  TURRET_WARM,
  TURRET_FIRE,
  TURRET_HP,
  TURRET_LIFE,
  LASER_WARN,
  LASER_LIVE,
  LASER_EACH,
  startSlide,
  offLip,
  RISE_SQ,
  BOULDER_SPEED,
  throwBigNet,
  SLIDE_WARN,
  SLIDE_GAP,
  SLIDE_ROCKS,
  BIG_WIND,
  BIG_FOLLOW,
  BIG_DROP,
  BIG_HOLD,
  BIG_R,
  looseBear,
  setSnares,
  startDrive,
  BEAR,
  BEAR_HP,
  CAGE_WARN,
  CAGE_HANG,
  SNARE_WARN,
  SNARE_HOLD,
  SNARE_LIFT,
  SNARE_R,
  DRIVE_WARN,
  DRIVE_LIVE,
  DRIVE_PUSH,
  sinkSlab,
  startLash,
  startLastStone,
  spawn,
  wallH,
  W,
  startShift,
  endShift,
  GROVE_WARN,
  GROVE_FORMS,
  GROVE_END,
  dropLittles,
  SLAB_WARN,
  SLAB_DROP,
  SLAB_UNDER,
  SLAB_RISE,
  LASH_WARN,
  LASH_RUN,
  LASH_H,
  LAST_RISE,
  LAST_FIRST,
  LAST_PAIR_EVERY,
  LAST_PAIRS,
  LAST_WALL_H,
  LITTLE,
  LITTLE_WARN,
  LITTLE_GAP,
  LITTLE_H,
  LITTLE_LIFE,
  startFlood,
  floodTop,
  BOAT_FREE,
  startSwing,
  castGills,
  FLOOD_WARN,
  FLOOD_RISE,
  FLOOD_HOLD,
  FLOOD_DRAIN,
  FLOOD_AFTER,
  SWING_WARN,
  SWING_TIME,
  GILL_WARN,
  GILL_HOLD,
  GILL_LIFE,
  startLurk,
  cutVeils,
  startSnuff,
  startProcession,
  PROC_WARN,
  PROC_LIFE,
  LURK_WARN,
  LURK_UP,
  VEIL_WARN,
  VEIL_LIFE,
  SNUFF_END,
  OUT_MARGIN,
  bodySize,
  PH,
} from './site/sim.js';
import { navFor } from './site/bot.js';

const SIM = await import('./site/sim.js');
const none = () => 0;
const run = (s, n, keysOf = none) => {
  for (let i = 0; i < n; i++) step(s, keysOf);
};
const onMain = (p, x = 480) => Object.assign(p, { x, y: PLATFORMS[0].y, vx: 0, vy: 0, g: true, j: 2, i: 0, c: 0, b: 0 });
// A round in progress with these heroes.
function match(...heroes) {
  const s = newGame();
  s.choice = 0;
  const players = heroes.map((hero, id) => {
    const p = addPlayer(s, id);
    p.hero = hero;
    return p;
  });
  startRound(s);
  // Crates arrive at random, so most checks keep the sky clear.
  s.drop = 1e9;
  return [s, ...players];
}
const press = (p, key = KEY.SKILL) => {
  const did = movePlayer(p, key);
  movePlayer(p, 0);
  return did;
};
const item = (id) => ITEMS.findIndex((it) => it.id === id);
const shooter = (id) => (who) => (who === id ? KEY.SHOOT : 0);
const skill = (id) => (who) => (who === id ? KEY.SKILL : 0);

// Falling lands on a platform top.
let [s, a] = match(SNIPER);
run(s, 30);
assert.equal(a.g, true);

// Jumping up passes through a platform.
Object.assign(onMain(a, 180), { y: PLATFORMS[1].y + 40 });
a.x = PLATFORMS[1].x + 100;
for (let i = 0; i < 4; i++) movePlayer(a, i ? 0 : KEY.JUMP);
assert.ok(a.y < PLATFORMS[1].y && a.vy < 0 && !a.g);

// Down drops through a platform when there's another below it.
Object.assign(onMain(a), { x: PLATFORMS[3].x + 100, y: PLATFORMS[3].y });
for (let i = 0; i < 5; i++) movePlayer(a, KEY.DOWN);
assert.ok(a.y > PLATFORMS[3].y && !a.g);

// Down never drops you into the lava: not from the bottom floor, not from a ledge with nothing under it.
onMain(a);
for (let i = 0; i < 20; i++) movePlayer(a, KEY.DOWN);
assert.equal(a.y, PLATFORMS[0].y);
assert.equal(a.g, true);
Object.assign(onMain(a), { x: PLATFORMS[1].x + 30, y: PLATFORMS[1].y });
for (let i = 0; i < 20; i++) movePlayer(a, KEY.DOWN);
assert.equal(a.y, PLATFORMS[1].y);

// Holding Down the whole way from the top ends on a platform, not in the lava.
for (const pl of PLATFORMS) {
  for (const x of [pl.x + 5, pl.x + pl.w / 2, pl.x + pl.w - 5]) {
    Object.assign(onMain(a), { x, y: pl.y });
    for (let i = 0; i < 90; i++) movePlayer(a, KEY.DOWN);
    assert.equal(a.g, true, `fell through from ${pl.x},${pl.y} at x ${x}, now y ${a.y}`);
  }
}

// Only two jumps before landing; holding the key doesn't jump again.
onMain(a);
movePlayer(a, KEY.JUMP);
assert.equal(a.j, 1);
movePlayer(a, KEY.JUMP);
assert.equal(a.j, 1);
movePlayer(a, 0);
movePlayer(a, KEY.JUMP);
assert.equal(a.j, 0);
movePlayer(a, 0);
const vy = a.vy;
movePlayer(a, KEY.JUMP);
assert.ok(a.vy > vy, 'third jump must not fire');

// A shot knocks the other player away and lifts them; the shooter can't hit themselves.
let b;
[s, a, b] = match(SNIPER, SNIPER);
onMain(a, 400);
onMain(b, 480);
a.f = 1;
run(s, 6, shooter(0));
assert.ok(b.vx > 10, `knockback, got ${b.vx}`);
assert.ok(a.vx < 0, 'recoil pushes the shooter back');
assert.equal(a.lives, LIVES);

// Falling off costs a life; the last one standing wins and the pick screen follows.
[s, a, b] = match(SNIPER, TRAPPER);
for (let life = LIVES; life > 0; life--) {
  onMain(a);
  b.x = 2000;
  run(s, 1);
  assert.equal(b.lives, life - 1);
}
assert.equal(s.win, 0);
assert.equal(a.wins, 1);
assert.ok(s.over > 0);
run(s, s.over);
assert.equal(s.over, 0);
assert.equal(s.pick, PICK_STEPS);

// Alone, falling off is free; a player leaving mid-match resets the survivor's lives.
[s, a] = match(SNIPER);
a.x = 2000;
run(s, 1);
assert.equal(a.lives, LIVES);
[s, a, b] = match(SNIPER, TRAPPER);
b.x = 2000;
run(s, 1);
assert.equal(b.lives, LIVES - 1);
removePlayer(s, 0);
assert.equal(s.players.length, 1);
assert.equal(b.lives, LIVES);

// Pick screen: the first player waits with no clock, and the round starts once they pick.
s = newGame();
a = addPlayer(s, 0);
run(s, PICK_STEPS * 2);
assert.equal(s.pick, PICK_STEPS);
setHero(s, 0, TRAPPER);
run(s, 1);
assert.equal(s.pick, 0);
assert.equal(a.hero, TRAPPER);

// A second player reopens it with a clock; nobody can stall, and a bad hero number is ignored.
b = addPlayer(s, 1);
assert.equal(s.pick, PICK_STEPS);
setHero(s, 1, 99);
setHero(s, 1, 1.5);
assert.equal(b.hero, null);
run(s, PICK_STEPS);
assert.equal(s.pick, 0);
assert.ok(b.hero >= 0 && b.hero < HERO_COUNT);
assert.equal(a.hero, TRAPPER);

// Mid-round heroes are locked with 2 players, but free when practising alone.
setHero(s, 0, NINJA);
assert.equal(a.hero, TRAPPER);
[s, a] = match(SNIPER);
setHero(s, 0, NINJA);
assert.equal(a.hero, NINJA);

// A third player joining mid-round stays out of the match until they pick.
[s, a, b] = match(SNIPER, TRAPPER);
const late = addPlayer(s, 2);
const startX = late.x;
run(s, 5);
assert.equal(late.x, startX);
assert.equal(s.pick, 0);
setHero(s, 2, NINJA);
assert.equal(late.hero, NINJA);
assert.equal(late.lives, LIVES);

// ---------- Two gear slots (Adrian, Nov 8): K is your hero's own skill, L on its own cooldown. Dec 16 (Adrian): in PvP, L is the hero's own second skill. ----------
assert.equal(ALL_KEYS, Object.values(KEY).reduce((x, y) => x | y), 'the room accepts the L key');
s = newGame();
a = addPlayer(s, 0);
setHero(s, 0, TRAPPER, SANTA);
assert.deepEqual([a.hero, a.h2], [TRAPPER, secondOf(TRAPPER)], 'L is your own second skill, whatever was asked for');
setHero(s, 0, TRAPPER, 'net');
assert.equal(a.h2, secondOf(TRAPPER), 'nonsense changes nothing');
for (let h = 0; h < HERO_COUNT; h++) assert.equal(randomGear(h), secondOf(h), `random gear for ${h} is its own second skill`);

// Each slot fires its own skill and starts only its own cooldown.
[s, a, b] = match(TRAPPER, SNIPER);
a.h2 = SANTA;
onMain(a, 400);
onMain(b, 700);
assert.ok(hasGear(a, SANTA) && hasGear(a, TRAPPER) && !hasGear(a, SNIPER));
assert.equal(press(a) & DID.NET, DID.NET, 'K throws his own net');
assert.equal(a.cd2, 0, 'L is still ready');
assert.equal(press(a, KEY.SKILL2) & DID.GIFT, DID.GIFT, 'L tosses the gift');
assert.equal(a.cd2, SKILL_CD[SANTA] - 1, 'on the gift’s own cooldown');
assert.equal(a.cd, SKILL_CD[TRAPPER] - 3, 'and the net’s keeps running');
assert.equal(press(a, KEY.SKILL2) & DID.GIFT, 0, 'a cooling slot does nothing');
// Nothing on L, nothing happens.
[s, a, b] = match(TRAPPER, SNIPER);
assert.equal(a.h2, null, 'a hero set by hand keeps L empty');
assert.equal(press(a, KEY.SKILL2), 0);

// Several skills share the CAST bit: the room casts the one whose key you pressed.
[s, a, b] = match(VI, SNIPER);
a.h2 = SEEDEA;
onMain(a, 300);
onMain(b, 800);
run(s, 1, (id) => (id === 0 ? KEY.SKILL2 : 0));
assert.deepEqual([s.falls.length, s.vacs.length], [1, 0], 'L raised the waterfall, not her own vortex');
run(s, 1);
run(s, 1, (id) => (id === 0 ? KEY.SKILL : 0));
assert.equal(s.vacs.length, 1, 'and K still throws the vortex');

// Juno's grenades on L (Nov 29, later, Adrian): the burst throws its thrower too, and anyone else near.
[s, a, b] = match(SNIPER, SNIPER);
a.h2 = SIM.MAFIA;
onMain(a, 400);
onMain(b, 500);
a.f = 1;
run(s, 1, (id) => (id === 0 ? KEY.SKILL2 : 0));
assert.equal(s.gifts.length, 1, 'L lobs a grenade');
let nadeHit = [0, 0];
for (let i = 0; i < 45; i++) {
  run(s, 1);
  nadeHit = [Math.max(nadeHit[0], Math.abs(a.vx)), Math.max(nadeHit[1], Math.abs(b.vx))];
}
assert.ok(s.gifts.length === 0 && nadeHit[0] > 10 && nadeHit[1] > 10, `it went off and threw you both (${nadeHit})`);

// A skill with a second press works from L, and its cooldown lands on L.
[s, a, b] = match(SNIPER, TRAPPER);
a.h2 = NINJA;
onMain(a, 300);
onMain(b, 800);
assert.equal(press(a, KEY.SKILL2) & DID.DECOY, DID.DECOY);
a.x = 500;
assert.equal(press(a, KEY.SKILL2) & DID.TELEPORT, DID.TELEPORT, 'L swaps back to the log');
assert.equal(a.x, 300);
assert.deepEqual([a.cd, a.cd2 > 0], [0, true], 'K untouched, the log’s wait on L');

// A refresh clears both slots.
a.cd = a.cd2 = 300;
applyItem(s, a, item('refresh'));
assert.deepEqual([a.cd, a.cd2], [0, 0]);

// The campaign's K can hold other gear (`h1`) while you keep your look: K fires it, and your picture doesn't change.
[s, a, b] = match(SNIPER, SNIPER);
Object.assign(a, { h1: SANTA, h2: TRAPPER });
onMain(a, 400);
onMain(b, 700);
assert.equal(press(a) & DID.GIFT, DID.GIFT, 'K tosses the gift');
assert.equal(a.sk, 0, 'the Sniper’s picture stays');
assert.ok(hasGear(a, SANTA) && hasGear(a, TRAPPER) && !hasGear(a, SNIPER));

// Practice bots play by the same rules: each has their own second skill on L (Dec 16).
{
  const { createPractice } = await import('./site/practice.js');
  const room = createPractice(3, 'easy', () => {});
  room.send(JSON.stringify({ h: SNIPER, h2: TRAPPER }));
  room.tick();
  room.tick();
  const [me, ...bots] = room.game.players;
  assert.deepEqual([me.hero, me.h2], [SNIPER, secondOf(SNIPER)]);
  assert.ok(bots.every((p) => p.h2 === secondOf(p.hero)), 'every bot has their own second skill');
}

// Every hero's cooldown, as agreed.
assert.deepEqual(SKILL_CD, [750, 450, 600, 750, 600, 450, 750, 600, 600, 450, 600, 750, 450, 750, 600, 750, 600, 750, 600, 600, 600]);

// Sniper: 5 bullets, and using it again refills to 5 rather than adding.
[s, a, b] = match(SNIPER, TRAPPER);
onMain(a, 400);
onMain(b, 480);
assert.equal(press(a) & DID.EQUIP, DID.EQUIP);
assert.equal(a.gun, SNIPER_GUN);
assert.equal(a.ammo, 5);
const cdAfterPress = a.cd;
press(a);
assert.equal(a.ammo, 5, 'no refill during the cooldown');
assert.ok(a.cd < cdAfterPress, 'pressing again does not restart the cooldown');
a.cd = 0;
a.ammo = 3;
press(a);
assert.equal(a.ammo, 5, 'refill never stacks');

// The sniper bullet is nearly instant, with the same reach and the same shove as before, and it can't jump over anyone.
assert.ok(GUNS[SNIPER_GUN].speed >= GUNS[PISTOL].speed * 8, 'really fast');
assert.equal(GUNS[SNIPER_GUN].speed * GUNS[SNIPER_GUN].life, 1080, 'the same reach');
{
  const m = newGame();
  const [shooter, target] = [addPlayer(m, 0), addPlayer(m, 1)];
  Object.assign(shooter, { hero: 0 });
  Object.assign(target, { hero: 0, i: 0 });
  startRound(m);
  Object.assign(shooter, { x: 300, y: 420, g: true, f: 1, i: 0, gun: SNIPER_GUN, ammo: 5, c: 0 });
  Object.assign(target, { x: 395, y: 420, g: true, i: 0, vx: 0 });
  m.bullets = [];
  m.pick = 0;
  let held = KEY.SHOOT;
  for (let t = 0; t < 3; t++) {
    step(m, (id) => (id === 0 ? held : 0));
    held = 0;
  }
  assert.ok(target.vx > 20, `a target closer than one bullet step still gets hit, vx ${target.vx}`);
}

// Nov 22 (Adrian): the pistol holds 12 rounds, then reloads by itself in 0.8 s. Holding J through the reload fires nothing.
{
  const m = newGame();
  const a = addPlayer(m, 0);
  a.hero = 0;
  startRound(m);
  assert.equal(a.pm, 12, 'a full magazine on spawn');
  Object.assign(a, { gun: PISTOL, c: 0, i: 0 });
  const at = [];
  for (let t = 0; t < 200 && at.length < 13; t++) if (movePlayer(a, KEY.SHOOT) & DID.SHOT) at.push(t);
  const gaps = at.slice(1).map((t, k) => t - at[k]);
  assert.deepEqual(gaps.slice(0, 11), Array(11).fill(GUNS[PISTOL].cool), 'twelve rounds at the old fire rate');
  assert.equal(gaps[11], GUNS[PISTOL].reload, 'then the reload, about 0.8 s');
  assert.equal(GUNS[PISTOL].reload, Math.round(0.8 * STEPS_PER_SEC));
  assert.equal(a.pm, 11, 'a fresh magazine after it');
  // A body made without spawn (films, old saves) counts as loaded.
  const b = { ...a, pm: undefined, pr: 0, c: 0 };
  assert.ok(movePlayer(b, KEY.SHOOT) & DID.SHOT, 'no magazine field still shoots');
}

// Nov 18 (Adrian): in the campaign (`pierce`) the rifle's round goes through a row of five, shoving every one; elsewhere it stops at the first.
for (const pierce of [true, false]) {
  const m = newGame();
  // The Drift: a random map was the Hidden Dojo one run in five, whose wall stops the round before anyone.
  m.choice = 0;
  m.pierce = pierce;
  const shooter = addPlayer(m, 0);
  const row = [1, 2, 3, 4, 5].map((id) => addPlayer(m, id));
  startRound(m);
  Object.assign(shooter, { hero: 0, x: 200, y: 420, g: true, f: 1, i: 0, gun: SNIPER_GUN, ammo: 5, c: 0 });
  row.forEach((p, k) => Object.assign(p, { hero: 0, x: 300 + k * 32, y: 420, g: true, i: 0, vx: 0 }));
  m.bullets = [];
  m.pick = 0;
  let held = KEY.SHOOT;
  for (let t = 0; t < 3; t++) {
    step(m, (id) => (id === 0 ? held : 0));
    held = 0;
  }
  const shoved = row.filter((p) => p.vx > 20).length;  assert.equal(shoved, pierce ? 5 : 1, `pierce ${pierce}: ${shoved} shoved`);
}

// Nov 30 (Adrian): the campaign's round goes through anything in its line, walls included (each takes its hit once). Dec 1 (Adrian): no
// free rifle any more; it spends a round and waits only the gun's own short wait (the 5 s is K's on a road).
for (const pierce of [true, false]) {
  const m = newGame();
  m.choice = 0;
  m.pierce = pierce;
  const shooter = addPlayer(m, 0);
  const target = addPlayer(m, 1);
  startRound(m);
  Object.assign(shooter, { hero: 0, x: 200, y: 420, g: true, f: 1, i: 0, gun: SNIPER_GUN, ammo: 5, c: 0 });
  Object.assign(target, { hero: 0, x: 420, y: 420, g: true, i: 0, vx: 0 });
  const wall = { id: -50, o: -1, x: 300, y: 420, hp: 1, mh: 1, t: 1e9, full: 1e9, ice: 1 };
  m.walls.push(wall);
  m.bullets = [];
  m.pick = 0;
  let held = KEY.SHOOT;
  for (let t = 0; t < 3; t++) {
    step(m, (id) => (id === 0 ? held : 0));
    held = 0;
  }
  assert.ok(wall.hp <= 0, `pierce ${pierce}: the wall takes the hit`);
  assert.equal(target.vx > 20, pierce, `pierce ${pierce}: the man behind the wall`);
  assert.equal(shooter.ammo, 4, 'the rifle spends a round');
  assert.ok(shooter.c > 0 && shooter.c <= GUNS[SNIPER_GUN].cool, `and waits only its own short wait (${shooter.c})`);
}
// Dec 5 (Adrian): the ice breaks to the rifle only; a pistol round stops on it and leaves it whole.
{
  const m = newGame();
  m.choice = 0;
  m.pierce = true;
  const shooter = addPlayer(m, 0);
  addPlayer(m, 1);
  startRound(m);
  Object.assign(shooter, { hero: 0, x: 200, y: 420, g: true, f: 1, i: 0, gun: PISTOL, c: 0 });
  const wall = { id: -50, o: -1, x: 300, y: 420, hp: 1, mh: 1, t: 1e9, full: 1e9, ice: 1 };
  m.walls.push(wall);
  m.bullets = [];
  m.pick = 0;
  let held = KEY.SHOOT;
  for (let t = 0; t < 20; t++) {
    step(m, (id) => (id === 0 ? held : 0));
    held = 0;
  }
  assert.equal(wall.hp, 1, 'a pistol round leaves the ice whole');
  assert.equal(m.bullets.length, 0, 'and stops on it');
}

// Campaign bosses only: a longer net, a stronger trap, a longer wall on a shorter wait. Nobody else gets these.
{
  const fight = (tough, hero) => {
    const m = newGame();
    const [b, v] = [addPlayer(m, 0), addPlayer(m, 1)];
    b.hero = hero;
    v.hero = 0;
    m.choice = 0;
    startRound(m);
    m.pick = 0;
    // On the arena's widest floor, because a trap only catches someone standing on one.
    const pl = [...PLATFORMS].sort((p, q) => q.w - p.w)[0];
    const left = pl.x + 20;
    Object.assign(b, { x: left, y: pl.y, g: true, f: 1, i: 0, tough });
    Object.assign(v, { x: left + 120, y: pl.y, g: true, i: 0 });
    return { m, b, v };
  };
  const castNet = (tough) => {
    const { m, b, v } = fight(tough, TRAPPER);
    let keys = KEY.SKILL;
    for (let t = 0; t < 30 && !(v.n > 0); t++) {
      step(m, (id) => (id === 0 ? keys : 0));
      keys = 0;
    }
    return v.n;
  };
  const [bossNet, plainNet] = [castNet(true), castNet(undefined)];
  assert.ok(bossNet > 35 && bossNet <= 45, `a boss's net holds 1.5 seconds, ${bossNet}`);
  assert.ok(plainNet > 35 && plainNet <= 45, `and so does anyone else's, ${plainNet}`);

  const walled = (tough) => {
    const { m, b } = fight(tough, BOURBON);
    step(m, (id) => (id === 0 ? KEY.SKILL : 0));
    return { cd: b.cd, t: m.walls[0].t };
  };
  assert.ok(walled(true).cd > 290 && walled(true).cd <= 300 && walled(true).t > 440 && walled(true).t <= 450, 'a boss wall: 10 s wait, lasts 15 s');
  assert.ok(walled(undefined).cd > 440 && walled(undefined).t <= 300, 'anyone else: 15 s wait, lasts 10 s');

  const trapped = (tough) => {
    const { m, b, v } = fight(tough, POACHER);
    m.traps.push({ id: 99, x: v.x, y: v.y, vx: 0, vy: 0, o: 0, t: 500, g: true });
    step(m, () => 0);
    return v;
  };
  assert.ok(trapped(true).jw > 25 && trapped(true).jw <= 30 && trapped(true).ls > 85 && trapped(true).ls <= 90 && trapped(true).tr === 0, 'a boss trap: 1 s held, then 2 s of a light slow');
  assert.ok(trapped(undefined).jw <= 24 && trapped(undefined).tr > 0 && trapped(undefined).ls === 0, 'anyone else: as before');
  const slow = trapped(true);
  Object.assign(slow, { jw: 0, vx: 0 });
  for (let t = 0; t < 40; t++) movePlayer(slow, KEY.RIGHT);
  const free = fight(undefined, POACHER).v;
  Object.assign(free, { x: slow.x, vx: 0 });
  for (let t = 0; t < 40; t++) movePlayer(free, KEY.RIGHT);
  assert.ok(Math.abs(slow.vx) > Math.abs(free.vx) * 0.7 && Math.abs(slow.vx) < Math.abs(free.vx), 'just a little slower');
}

// Sniper bullets push harder both ways, and the pistol comes back after the 5th.
const fire = (gun, ammo) => {
  const [g, x, y] = match(SNIPER, TRAPPER);
  onMain(x, 400);
  onMain(y, 460);
  x.f = 1;
  x.gun = gun;
  x.ammo = ammo;
  run(g, 1, shooter(0));
  const recoil = -x.vx;
  run(g, 3);
  return { recoil, knock: y.vx };
};
const normal = fire(PISTOL, 0);
const sniped = fire(SNIPER_GUN, 1);
assert.ok(sniped.recoil > normal.recoil * 3, `sniper recoil ${sniped.recoil} vs ${normal.recoil}`);
assert.ok(sniped.knock > normal.knock * 1.5, `sniper knockback ${sniped.knock} vs ${normal.knock}`);
assert.ok(normal.knock > 11, `pistol push went up, got ${normal.knock}`);
[s, a] = match(SNIPER);
onMain(a);
a.gun = SNIPER_GUN;
a.ammo = 1;
assert.equal(movePlayer(a, KEY.SHOOT) >> GUN_SHIFT, SNIPER_GUN);
assert.equal(a.gun, PISTOL);
a.c = 0;
assert.equal(movePlayer(a, KEY.SHOOT) >> GUN_SHIFT, PISTOL);

// A fast bullet can't jump over a target between steps, at any distance.
for (let gap = 40; gap < 300; gap += 7) {
  const [g, x, y] = match(SNIPER, TRAPPER);
  onMain(x, 300);
  onMain(y, 300 + gap);
  x.f = 1;
  x.gun = SNIPER_GUN;
  x.ammo = 1;
  run(g, 1, shooter(0));
  run(g, 12);
  assert.ok(y.vx > 3, `missed at gap ${gap}`);
}

// Trapper: the net holds a player for 1.5 s, on a 15 s cooldown, and reaches across most of the arena.
[s, a, b] = match(TRAPPER, SNIPER);
onMain(a, 280);
onMain(b, 680);
a.f = 1;
assert.equal(NET_STEPS, 45);
run(s, 1, skill(0));
assert.equal(s.nets.length, 1);
assert.equal(a.cd, SKILL_CD[TRAPPER]);
run(s, 13);
assert.equal(s.nets.length, 0);
assert.ok(b.n > 0, 'net connected from 400 px away, in under half a second');
b.b = 0;
Object.assign(b, { n: 30 });
const heldX = b.x;
const heldY = b.y;
run(s, 1, (id) => (id === 1 ? KEY.RIGHT | KEY.JUMP : 0));
assert.ok(Math.abs(b.x - heldX) < 1 && b.y === heldY, 'netted player cannot run or jump');
assert.equal(b.f, 1, 'but can still turn');
const heldVx = b.vx;
s.bullets.push({ id: 900, x: b.x - 30, y: b.y - 18, vx: 18, vy: 0, o: 0, t: 5, k: 17, g: PISTOL });
run(s, 1);
assert.ok(b.vx > heldVx + 5, 'hits still push a netted player');

// Dec 5: a shot on a respawn ward passes through with no push, but says so ('ward'), once; a dash dodges silently.
[s, a, b] = match(SNIPER, SNIPER);
onMain(a, 300);
Object.assign(onMain(b, 420), { i: SIM.RESPAWN_SAFE });
s.bullets.push({ id: 960, x: b.x - 30, y: b.y - 18, vx: 18, vy: 0, o: 0, t: 6, k: 17, g: PISTOL });
s.fx.length = 0;
run(s, 1);
assert.equal(b.vx, 0, 'the ward takes no push');
assert.equal(s.fx.filter((f) => f.k === 'ward' && f.id === b.id).length, 1, 'a shot off the ward pings');
s.fx.length = 0;
run(s, 1);
assert.ok(!s.fx.some((f) => f.k === 'ward'), 'once per shot');
Object.assign(onMain(b, 420), { i: DASH_STEPS, ds: 4 });
assert.ok(!SIM.warded(b), 'a dash is no ward');

// A missed net still spends the cooldown, and a shooter keeps shooting from inside a net.
[s, a, b] = match(TRAPPER, SNIPER);
onMain(a, 400);
onMain(b, 300);
a.f = 1;
run(s, 1, skill(0));
run(s, 60);
assert.equal(s.nets.length, 0);
assert.ok(a.cd > 0);
Object.assign(onMain(b, 300), { n: 30 });
assert.equal(movePlayer(b, KEY.SHOOT) & DID.SHOT, DID.SHOT);

// Ninja: leave a decoy, return within 7 s, and the 20 s cooldown starts only when it's gone.
[s, a] = match(NINJA);
onMain(a, 300);
assert.equal(DECOY_STEPS, 210);
assert.equal(press(a) & DID.DECOY, DID.DECOY);
assert.equal(a.sx, 300);
assert.equal(a.cd, 0, 'no cooldown while the decoy is up');
// Level 1 reaches 250 (Adrian, Nov 13): from 400 away the press does nothing and the log stays.
a.x = 700;
assert.equal(press(a), 0, 'out of the log’s reach');
assert.ok(a.st > 0);
a.x = 500;
assert.equal(press(a) & DID.TELEPORT, DID.TELEPORT);
assert.equal(a.x, 300);
assert.equal(a.st, 0);
assert.equal(a.cd, SKILL_CD[NINJA] - 1);
assert.equal(press(a), 0, 'cooldown blocks a new decoy');

// Not returning: the decoy fades at 7 s, and the same cooldown starts then.
[s, a] = match(NINJA);
onMain(a, 300);
press(a);
let faded = 0;
for (let i = 0; i < DECOY_STEPS; i++) faded |= movePlayer(a, 0);
assert.equal(faded & DID.FADE, DID.FADE);
assert.equal(a.st, 0);
assert.ok(a.cd >= SKILL_CD[NINJA] - 2, `cooldown after fade, got ${a.cd}`);

// The ninja can return out of a net.
[s, a] = match(NINJA);
onMain(a, 300);
press(a);
a.x = 500;
a.n = 30;
press(a);
assert.equal(a.x, 300);
assert.equal(a.n, 0);

// Losing a life clears crate guns and the decoy, and the decoy's cooldown still starts.
[s, a, b] = match(NINJA, SNIPER);
onMain(a, 300);
press(a);
a.x = 2000;
b.gun = SNIPER_GUN;
b.ammo = 3;
run(s, 1);
assert.equal(a.lives, LIVES - 1);
assert.equal(a.st, 0);
assert.equal(a.cd, SKILL_CD[NINJA]);
b.x = 2000;
run(s, 1);
assert.equal(b.gun, PISTOL);
assert.equal(b.ammo, 0);

// A new round wipes cooldowns.
startRound(s);
assert.equal(a.cd, 0);

// Sprinter: 25 s cooldown, runs half as fast again for 6 s.
const topSpeed = (p) => {
  onMain(p, 280);
  for (let i = 0; i < 20; i++) movePlayer(p, KEY.RIGHT);
  return p.vx;
};
[s, a] = match(SPRINTER);
const walking = topSpeed(a);
onMain(a, 200);
press(a);
assert.equal(a.sp, SPEED_STEPS - 1);
const running = topSpeed(a);
assert.ok(running > walking * 1.4, `boost ${running} vs ${walking}`);
for (let i = 0; i < SPEED_STEPS; i++) movePlayer(a, 0);
assert.equal(a.sp, 0);

// Shifter: while small, a bullet from the same floor flies over; it can still be hit from the side when big.
[s, a, b] = match(SNIPER, SHIFTER);
onMain(a, 400);
onMain(b, 480);
a.f = 1;
b.sm = 100;
run(s, 6, shooter(0));
assert.ok(Math.abs(b.vx) < 1, `small target on the same floor is safe, got ${b.vx}`);
[s, a, b] = match(SNIPER, SHIFTER);
onMain(a, 400);
onMain(b, 480);
a.f = 1;
run(s, 6, shooter(0));
assert.ok(b.vx > 10, 'at normal size the same shot connects');
[s, b] = match(SHIFTER);
onMain(b);
assert.equal(press(b) & DID.SHRINK, DID.SHRINK);
assert.ok(b.sm > 0);

// Santa: a really short throw, then a sideways shove with almost no lift. It spares the thrower.
[s, a, b] = match(SANTA, SNIPER);
onMain(a, 300);
onMain(b, 680);
a.f = 1;
run(s, 1, skill(0));
assert.equal(s.gifts.length, 1);
assert.equal(a.cd, SKILL_CD[SANTA]);
const flight = s.gifts[0];
let farthest = 0;
let fuse = 0;
for (let i = 0; i < 60 && s.gifts.length; i++) {
  farthest = flight.x - 300;
  fuse++;
  run(s, 1);
}
assert.equal(s.gifts.length, 0);
assert.equal(fuse + 1, 33, 'a gift waits 1.1 s, counting the step it was thrown');
assert.ok(farthest < 170, `the throw stays short, went ${farthest}`);
assert.ok(s.fx.some((f) => f.k === 'blast'));
[s, a, b] = match(SANTA, SNIPER);
onMain(a, 400);
onMain(b, 450);
s.gifts.push({ id: 1, x: 420, y: PLATFORMS[0].y - 18, vx: 0, vy: 0, o: 0, t: 1 });
run(s, 1);
assert.ok(Math.abs(a.vx) < 1, `thrower spared, got ${a.vx}`);
assert.ok(b.vx > 20, `a gift shoves hard sideways, got ${b.vx}`);
assert.ok(b.vy > -3, `with almost no lift, got ${b.vy}`);
const slideFrom = b.x;
let highest = b.y;
for (let i = 0; i < 10; i++) {
  run(s, 1);
  highest = Math.min(highest, b.y);
}
assert.ok(PLATFORMS[0].y - highest < 8, `barely leaves the floor, rose ${PLATFORMS[0].y - highest}`);
assert.ok(b.x - slideFrom > 120, `and keeps sliding, went ${b.x - slideFrom}`);

// Dusk: the tall wave goes through players, and blinds and slows each enemy once.
[s, a, b] = match(DUSK, SNIPER, TRAPPER);
onMain(a, 280);
onMain(b, 400);
Object.assign(s.players[2], { x: 600, y: PLATFORMS[0].y, vx: 0, vy: 0, g: true, j: 2, i: 0, c: 0, b: 0 });
a.f = 1;
run(s, 1, skill(0));
assert.equal(s.waves.length, 1);
run(s, 40);
assert.ok(b.bl > 0, 'first enemy blinded');
assert.ok(s.players[2].bl > 0, 'wave carried on to the second enemy');
assert.equal(a.bl, 0, 'not the caster');
const blindCount = s.fx.filter((f) => f.k === 'blinded').length;
assert.equal(blindCount, 2, 'each enemy hit once');
[s, b] = match(SNIPER);
const clearRun = topSpeed(b);
b.bl = BLIND_STEPS;
const slowRun = topSpeed(b);
assert.ok(slowRun < clearRun * 0.8, `blind slows, ${slowRun} vs ${clearRun}`);
assert.ok(slowRun > clearRun * 0.6, 'but only a little');
// The wave is tall: it reaches someone on the platform above.
[s, a, b] = match(DUSK, SNIPER);
onMain(a, 300);
Object.assign(onMain(b, 245), { y: PLATFORMS[4].y });
b.x = 200;
a.f = -1;
run(s, 1, skill(0));
run(s, 10);
assert.ok(b.bl > 0, 'wave hit a player one floor up');

// Movement: run 195 px/s, one jump about 88 px, both jumps about 156 px.
[s, a] = match(SNIPER);
assert.equal(topSpeed(a) * 30, 195);
const jumpHeight = (presses) => {
  onMain(a);
  let top = a.y;
  for (let i = 0; i < 60; i++) {
    const press = presses.includes(i) ? KEY.JUMP : 0;
    movePlayer(a, press);
    top = Math.min(top, a.y);
  }
  return PLATFORMS[0].y - top;
};
assert.ok(Math.abs(jumpHeight([0]) - 88) < 3, `one jump, got ${jumpHeight([0])}`);
assert.ok(Math.abs(jumpHeight([0, 10]) - 156) < 14, `two jumps, got ${jumpHeight([0, 10])}`);

// The map: every platform can be reached from one below it, with one jump or two.
for (const [i, pl] of PLATFORMS.entries()) {
  if (i === 0) continue;
  const below = PLATFORMS.filter((o) => o.y > pl.y && o.y - pl.y <= 150);
  const near = below.some((o) => o.x < pl.x + pl.w + 130 && o.x + o.w > pl.x - 130);
  assert.ok(near, `platform ${i} can't be reached`);
  assert.ok(pl.w <= 160, `platform ${i} is small`);
}
assert.ok(PLATFORMS[0].w < 600 && PLATFORMS.length === 9);

// Everyone's dash: short, on its own 7 s cooldown, doesn't touch the skill, and stops any knockback you carried.
[s, a] = match(SNIPER);
onMain(a, 300);
a.f = 1;
assert.equal(movePlayer(a, KEY.DASH) & DID.DASH, DID.DASH);
for (let i = 0; i < 4; i++) movePlayer(a, 0);
assert.ok(a.x - 300 > 90 && a.x - 300 < 130, `dash distance, got ${a.x - 300}`);
assert.equal(a.cd, 0, 'the dash leaves the skill alone');
assert.equal(a.sp, 0, 'and gives no speed boost');
assert.equal(a.dc, DASH_CD - 4);
assert.equal(press(a, KEY.DASH) & DID.DASH, 0, 'cooldown blocks a second dash');
a.dc = 0;
Object.assign(a, { vx: -30, f: 1, g: false, y: 200 });
press(a, KEY.DASH);
assert.ok(a.vx > 0, 'a dash cancels knockback');
// A net holds you through a dash now.
a.dc = 0;
Object.assign(onMain(a, 300), { n: 30 });
assert.equal(movePlayer(a, KEY.DASH) & DID.DASH, 0, 'no dash in a net');
assert.ok(a.n > 0);

// While dashing, everything passes through you: a bullet and a net fired into your path go on by.
[s, a, b] = match(SNIPER, TRAPPER);
onMain(a, 300);
onMain(b, 700);
a.f = 1;
s.bullets.push({ id: 951, x: 360, y: a.y - 18, vx: -18, vy: 0, o: 1, t: 20, k: 10, g: PISTOL });
s.nets.push({ id: 952, x: 380, y: a.y - 18, vx: -32, vy: 0, o: 1, t: 28 });
run(s, 3, (id) => (id === 0 ? KEY.DASH : 0));
assert.ok(a.n === 0 && a.ds > 0, 'not netted mid-dash');
assert.ok(s.bullets.some((u) => u.id === 951) || a.vx > 0, 'the bullet passed through');
assert.ok(s.nets.some((n) => n.id === 952) || a.n === 0, 'the net passed through');
run(s, 12);
assert.equal(a.n, 0, 'and never caught you');

// Nov 27 (Adrian): the dash is longer and farther: 8 steps, safe for all of them, about 160 px from standing (was 5 and about 95).
[s, a, b] = match(SNIPER, TRAPPER);
onMain(a, 150);
onMain(b, 800);
a.f = 1;
{
  const x0 = a.x;
  run(s, 1, (id) => (id === 0 ? KEY.DASH : 0));
  for (let k = 1; k < DASH_STEPS; k++) {
    assert.ok(a.ds > 0 && a.i > 0, `still dashing and safe on step ${k}`);
    run(s, 1);
  }
  assert.equal(a.ds, 0, 'over after 8 steps');
  assert.ok(Math.abs(a.x - x0 - ((DASH_STEPS - 1) * DASH_SPEED + MAX_RUN)) < 1, `covers ${(a.x - x0).toFixed(1)} px`);
}

// Nov 27: a landing's event says how hard it came down (v, the fall speed), so its dust matches the fall.
[s, a, b] = match(SNIPER, TRAPPER);
onMain(a, 300);
onMain(b, 800);
Object.assign(a, { y: a.y - 200, g: false, vy: 0 });
s.fx.length = 0;
for (let k = 0; k < 40 && !(a.g && k > 1); k++) run(s, 1);
{
  const landed = s.fx.find((f) => f.k === 'land' && f.id === a.id);
  assert.ok(landed && landed.v >= 19, `a big fall lands hard (${landed?.v})`);
}

// Every hit pushes 20% harder than before.
[s, a, b] = match(SNIPER, TRAPPER);
onMain(b, 450);
s.bullets.push({ id: 950, x: 420, y: b.y - 18, vx: 18, vy: 0, o: 0, t: 5, k: 10, g: PISTOL });
run(s, 1);
assert.ok(Math.abs(b.vx - 12) < 1.5, `knockback is 1.2x, got ${b.vx}`);

// Bulwark: blocks bullets for 4 s, and whoever touches her flies back at twice a pistol hit.
[s, a, b] = match(AQUILLES, SNIPER);
onMain(a, 400);
onMain(b, 600);
assert.equal(press(a) & DID.GUARD, DID.GUARD);
assert.equal(a.gd, GUARD_STEPS - 1);
assert.equal(a.cd, SKILL_CD[AQUILLES] - 1);
a.f = 1;
s.bullets.push({ id: 951, x: 430, y: a.y - 18, vx: -18, vy: 0, o: 1, t: 5, k: 17, g: PISTOL });
run(s, 2);
assert.ok(Math.abs(a.vx) < 1, `guard stops the bullet, got ${a.vx}`);
s.bullets = [];
onMain(b, a.x + 20);
run(s, 1);
assert.ok(b.vx > 15 && b.vx < 25, `touching her throws you back, but no harder than a pistol, got ${b.vx}`);
const thrown = b.vx;
run(s, 1);
assert.ok(b.vx <= thrown, 'only one shove per touch');
[s, a, b] = match(AQUILLES, SNIPER);
onMain(a, 400);
Object.assign(onMain(b, 420));
run(s, 2);
assert.ok(Math.abs(b.vx) < 1, 'no shove without the guard up');
a.gd = 1;
movePlayer(a, 0);
assert.equal(a.gd, 0);

// Dec 12 (Adrian's picks): the slam throws back whoever is just in front, never whoever is behind.
[s, a, b] = match(AQUILLES, SNIPER, SNIPER);
onMain(a, 400);
a.f = 1;
onMain(b, 400 + GUARD_SLAM - 10);
const slamBack = onMain(s.players[2], 400 - 40);
run(s, 1, skill(0));
assert.ok(b.vx > 15, `the slam throws you back, got ${b.vx}`);
assert.ok(Math.abs(slamBack.vx) < 1, `nothing behind him, got ${slamBack.vx}`);
// A round into its face glances back at the one who fired it, weaker; one from behind is only stopped.
[s, a, b] = match(AQUILLES, SNIPER);
onMain(a, 400);
onMain(b, 700);
a.f = 1;
a.gd = GUARD_STEPS;
s.bullets.push({ id: 952, x: 450, y: a.y - 18, vx: -18, vy: 0, o: 1, t: 30, k: 17, g: PISTOL });
run(s, 4);
assert.ok(Math.abs(a.vx) < 1, `braced, got ${a.vx}`);
assert.equal(s.bullets[0]?.o, 0, 'the glanced round is his');
assert.ok(s.bullets[0].vx > 0 && Math.abs(s.bullets[0].k - 17 * GLANCE_K) < 1e-9, 'it flies back, weaker');
run(s, 20);
assert.ok(b.vx > 3, `it can hit the shooter, got ${b.vx}`);
s.bullets.push({ id: 953, x: 350, y: a.y - 18, vx: 18, vy: 0, o: 1, t: 5, k: 17, g: PISTOL });
run(s, 4);
assert.equal(s.bullets.length, 0);
assert.ok(a.vx > 10, `Dec 14: from behind it lands in full, got ${a.vx}`);
// Dec 14 (Adrian): GUARD_SHOTS rounds into its face break it, damaged at GUARD_CRACKED left, about to go at GUARD_BROKEN, gone at none.
[s, a, b] = match(AQUILLES, SNIPER);
onMain(a, 400);
onMain(b, 900);
a.f = 1;
a.gd = GUARD_STEPS;
a.gk = 0;
const stages = [];
for (let i = 0; i < GUARD_SHOTS; i++) {
  s.bullets.push({ id: 960 + i, x: 440, y: a.y - 18, vx: -18, vy: 0, o: 1, t: 5, k: 17, g: PISTOL });
  run(s, 2);
  s.bullets = [];
  stages.push(guardStage(a));
}
assert.equal(a.gd, 0, 'the sixth round breaks it');
assert.deepEqual(stages.slice(0, -1), [0, 1, 1, 2, 2], `damaged at ${GUARD_CRACKED} left, broken at ${GUARD_BROKEN}`);
s.bullets.push({ id: 970, x: 440, y: a.y - 18, vx: -18, vy: 0, o: 1, t: 5, k: 17, g: PISTOL });
run(s, 2);
assert.ok(a.vx < -10, `gone, the next round lands, got ${a.vx}`);
// A shotgun's pellets wear it less each, a skill into its face costs it nothing.
[s, a, b] = match(AQUILLES, SNIPER);
onMain(a, 400);
a.f = 1;
a.gd = GUARD_STEPS;
a.gk = 0;
s.bullets.push({ id: 971, x: 440, y: a.y - 18, vx: -18, vy: 0, o: 1, t: 5, k: 17, g: SHOTGUN });
run(s, 2);
assert.ok(Math.abs(a.gk - 0.4) < 1e-9, `a pellet is 0.4 of a shot, got ${a.gk}`);
s.waves.push({ id: 972, x: 440, y: a.y - PH / 2, vx: -13, t: 30, o: 1, hit: [] });
run(s, 3);
assert.equal(a.bl, 0, 'a skill into its face is stopped');
assert.ok(Math.abs(a.gk - 0.4) < 1e-9, 'and costs it nothing');
// Its face only: a wave from behind blinds him, and touching his back throws nobody.
s.waves.push({ id: 973, x: 360, y: a.y - PH / 2, vx: 13, t: 30, o: 1, hit: [] });
run(s, 3);
assert.ok(a.bl > 0, 'from behind a skill lands');
[s, a, b] = match(AQUILLES, SNIPER);
onMain(a, 400);
a.f = 1;
a.gd = GUARD_STEPS;
onMain(b, 380);
run(s, 1);
assert.ok(Math.abs(b.vx) < 1, `nobody thrown off his back, got ${b.vx}`);
// Braced, he walks at GUARD_PACE.
[s, a] = match(AQUILLES, SNIPER);
onMain(a, 400);
a.gd = GUARD_STEPS;
for (let i = 0; i < 40; i++) movePlayer(a, KEY.RIGHT);
assert.ok(Math.abs(a.vx - MAX_RUN * GUARD_PACE) < 0.01, `guard pace, got ${a.vx}`);
// Dec 14 revamp: its time running out whole tells the client (it swings back onto his back, fx.js `guardoff`).
[s, a] = match(AQUILLES, SNIPER);
onMain(a, 400);
a.gd = 1;
a.gk = 2;
run(s, 1);
assert.ok(s.fx.some((f) => f.k === 'guardoff' && f.id === a.id), 'the timer ending it whole sends guardoff');

// Illusionist: 2 clones for 5 s, on a 20 s cooldown. Dec 14 revamp: the cast shuffles him and both copies (SHUFFLE_GAP either side,
// he lands on one of the three at random); a copy takes CLONE_HP shots' worth, the first shoving it like a real hit; struck down it
// shatters (`shatter`) and dazzles enemies within SHARD_REACH (`dz`); run out, it folds away (`clonefade`).
[s, a, b] = match(ILLUSIONIST, SNIPER);
onMain(a, 400);
onMain(b, 680);
run(s, 1, skill(0));
assert.equal(s.clones.length, 2);
assert.equal(a.cd, SKILL_CD[ILLUSIONIST]);
assert.equal(s.clones[0].o, 0);
{
  const at = [a.x, ...s.clones.map((c) => c.x)].sort((m, n) => m - n);
  assert.ok(Math.abs(at[0] - (400 - SHUFFLE_GAP)) <= MAX_RUN + 0.01 && Math.abs(at[1] - 400) <= MAX_RUN + 0.01 && Math.abs(at[2] - (400 + SHUFFLE_GAP)) <= MAX_RUN + 0.01, `the three spread over the shuffle's spots, got ${at}`);
  assert.ok([400 - SHUFFLE_GAP, 400, 400 + SHUFFLE_GAP].includes(a.x), `he lands exactly on a spot, got ${a.x}`);
  assert.ok(a.shf > 0, 'the client is told not to slide him');
  assert.equal(s.fx.filter((f) => f.k === 'clones').length, 3, 'the same flash at all three spots');
  assert.ok(s.clones.every((c) => c.hp === CLONE_HP && c.f === a.f), 'copies start whole, facing his way');
}
// Where he lands is random: over many casts he ends up on each of the three.
{
  const seen = new Set();
  for (let i = 0; i < 60; i++) {
    const [t, c] = match(ILLUSIONIST);
    onMain(c, 400);
    run(t, 1, skill(0));
    seen.add(c.x);
  }
  assert.equal(seen.size, 3, `he should land on each spot sometime, got ${[...seen]}`);
}
// Near a ledge the spots stay on the floor; past a wall they don't go.
{
  const pl = PLATFORMS[0];
  const [t, c] = match(ILLUSIONIST);
  onMain(c, pl.x + 30);
  run(t, 1, skill(0));
  for (const x of [c.x, ...t.clones.map((k) => k.x)]) assert.ok(x - PW / 2 > pl.x - MAX_RUN - 0.01, `a spot off the floor at ${x}`);
}
{
  const clone = s.clones[0];
  Object.assign(clone, { x: 500, y: PLATFORMS[0].y, vx: 0, vy: 0, g: true, w: 99, d: 0, sh: 99, kb: 0 });
  s.fx = [];
  s.bullets.push({ id: 952, x: 470, y: clone.y - 18, vx: 18, vy: 0, o: 1, t: 5, k: 17, g: PISTOL });
  run(s, 2);
  assert.equal(s.clones.length, 2, 'one round leaves a copy standing');
  assert.equal(s.bullets.length, 0, 'and is used up on it');
  assert.ok(clone.x > 502, `the round shoves it like a real hit, got ${clone.x}`);
  assert.ok(s.fx.some((f) => f.k === 'hit' && f.id === a.id), "a real hit's flash, in his name");
  assert.ok(!s.fx.some((f) => f.k === 'shatter'));
  // The second shatters it, and dazzles the enemy standing by it, not its owner.
  Object.assign(clone, { x: 500, y: PLATFORMS[0].y, vx: 0, vy: 0, kb: 0 });
  onMain(b, 540);
  onMain(a, 520);
  s.bullets.push({ id: 953, x: 470, y: clone.y - 18, vx: 18, vy: 0, o: 1, t: 5, k: 17, g: PISTOL });
  run(s, 2);
  assert.equal(s.clones.length, 1, 'the second round shatters it');
  assert.ok(s.fx.some((f) => f.k === 'shatter'));
  assert.ok(b.dz > 0 && b.dz <= DAZZLE_STEPS, `the enemy close by is dazzled, got ${b.dz}`);
  assert.ok(s.fx.some((f) => f.k === 'dazzled' && f.id === b.id));
  assert.ok(!(a.dz > 0), 'never its owner');
}
// Pellets count for less: a shotgun's five pellets (0.4 each) are its two shots' worth.
{
  const [t, c, d] = match(ILLUSIONIST, SNIPER);
  onMain(c, 400);
  onMain(d, 800);
  run(t, 1, skill(0));
  const k = t.clones[0];
  Object.assign(k, { x: 500, y: PLATFORMS[0].y, vx: 0, vy: 0, g: true, w: 99, d: 0, sh: 99, kb: 0 });
  t.clones = [k];
  for (let i = 0; i < 4; i++) t.bullets.push({ id: 960 + i, x: 470, y: k.y - 18, vx: 18, vy: 0, o: 1, t: 5, k: 4, g: SHOTGUN });
  run(t, 2);
  assert.equal(t.clones.length, 1, 'four pellets leave it standing');
  t.bullets.push({ id: 970, x: k.x - 30, y: k.y - 18, vx: 18, vy: 0, o: 1, t: 5, k: 4, g: SHOTGUN });
  run(t, 2);
  assert.equal(t.clones.length, 0, 'the fifth breaks it');
}
// A dazzle is a glare, not a stun: it runs out.
run(s, DAZZLE_STEPS + 2);
assert.ok(!(b.dz > 0), 'the dazzle ends');
run(s, 150, () => 0);
assert.equal(s.clones.length, 0, 'gone within 5 s');
assert.ok(s.fx.some((f) => f.k === 'clonefade'), 'run out, a copy folds away without shattering');
[s, a, b] = match(ILLUSIONIST, SNIPER);
onMain(a, 400);
run(s, 1, skill(0));
s.clones[0].x = 500;
s.clones[0].y = PLATFORMS[0].y;
s.bullets.push({ id: 953, x: 470, y: s.clones[0].y - 18, vx: 18, vy: 0, o: 0, t: 2, k: 17, g: PISTOL });
run(s, 1);
assert.equal(s.clones.length, 2, 'your own bullets pass through your clones');

// Clones wander but stay out of the lava for the most part: they turn back at a ledge.
let clonesLeft = 0;
for (let i = 0; i < 40; i++) {
  [s, a] = match(ILLUSIONIST);
  onMain(a, 480);
  run(s, 1, skill(0));
  run(s, 75);
  clonesLeft += s.clones.length;
}
assert.ok(clonesLeft > 50, `clones should still be around at 2.5 s, got ${clonesLeft}/80`);

// Poacher: the trap lands on the floor, slows the first enemy for 3 s, and only they lose it.
[s, a, b] = match(POACHER, SNIPER);
onMain(a, 400);
onMain(b, 680);
a.f = 1;
run(s, 1, skill(0));
assert.equal(s.traps.length, 1);
assert.equal(a.cd, SKILL_CD[POACHER]);
for (let i = 0; i < 30 && !s.traps[0].g; i++) run(s, 1);
const trap = s.traps[0];
assert.ok(trap.g && trap.y === PLATFORMS[0].y, 'trap landed');
assert.equal(trap.t > TRAP_LIFE - 30, true);
onMain(a, trap.x);
run(s, 1);
assert.equal(s.traps.length, 1, "doesn't catch its owner");
onMain(a, 300);
onMain(b, trap.x);
run(s, 1);
assert.equal(s.traps.length, 0, 'one use');
assert.equal(b.tr, TRAP_STEPS);
[s, b] = match(SNIPER);
const freeRun = topSpeed(b);
b.tr = 100;
const trapRun = topSpeed(b);
assert.ok(trapRun < freeRun * 0.5, `very slow, ${trapRun} vs ${freeRun}`);
b.tr = 100;
onMain(b);
movePlayer(b, KEY.JUMP);
assert.ok(b.vy > -14, 'and jumps less');

// Never more than 3 traps: a 4th removes the oldest, even though 70 s and 20 s would allow 4. They vanish at 70 s.
[s, a] = match(POACHER);
onMain(a, 480);
const trapIds = [];
for (let i = 0; i < 4; i++) {
  a.cd = 0;
  Object.assign(a, { b: 0, x: 300 + i * 80, y: PLATFORMS[0].y, vy: 0, g: true });
  run(s, 1, skill(0));
  trapIds.push(s.traps[s.traps.length - 1].id);
  a.b = 0;
  run(s, 1);
}
assert.equal(s.traps.length, 3);
assert.deepEqual(
  s.traps.map((t) => t.id),
  trapIds.slice(1),
);
s.traps.length = 1;
s.traps[0].t = 2;
run(s, 3);
assert.equal(s.traps.length, 0, 'gone when its time is up');

// Angler: the hook catches an enemy and leaves them just behind you, stunned for 0.4 s. It reaches about 400 px.
[s, a, b] = match(ANGLER, SNIPER);
onMain(a, 300);
onMain(b, 600);
a.f = 1;
run(s, 1, skill(0));
assert.equal(s.hooks.length, 1);
assert.equal(a.cd, SKILL_CD[ANGLER]);
for (let i = 0; i < 40 && s.hooks.length; i++) run(s, 1);
assert.ok(b.x < a.x, `hooked enemy ends up behind you, ${b.x} vs ${a.x}`);
assert.ok(Math.abs(b.x - (a.x - 34)) < 8, `right behind you, ${b.x} vs ${a.x}`);
assert.ok(b.hk > 0 && b.hk <= HOOK_STUN, `and stunned, got ${b.hk}`);
const stunnedX = b.x;
Object.assign(b, { g: true, vx: 0, vy: 0, y: PLATFORMS[0].y, b: 0 });
assert.equal(movePlayer(b, KEY.SHOOT | KEY.DASH | KEY.JUMP | KEY.RIGHT), 0, 'a stunned player can do nothing');
assert.ok(Math.abs(b.x - stunnedX) < 1);
assert.ok(b.vy >= 0);
assert.equal(HOOK_STUN, 24);
// Facing the wrong way, standing at the edge: the enemy lands over the lava with nothing under them.
[s, a, b] = match(ANGLER, SNIPER);
onMain(a, 285);
onMain(b, 500);
a.f = 1;
run(s, 1, skill(0));
for (let i = 0; i < 40 && s.hooks.length; i++) run(s, 1);
assert.ok(b.x + 12 < PLATFORMS[0].x, `dropped off the edge, x ${b.x}`);
run(s, 8);
assert.ok(b.y > PLATFORMS[0].y, 'and falling');
// It reaches right across the map.
[s, a, b] = match(ANGLER, SNIPER);
Object.assign(onMain(a, 280), { f: 1 });
Object.assign(b, { x: 950, y: PLATFORMS[0].y, vx: 0, vy: 0, g: true, i: 0 });
run(s, 1, skill(0));
for (let i = 0; i < 40 && !b.hk; i++) {
  b.y = PLATFORMS[0].y;
  b.vy = 0;
  run(s, 1);
}
assert.ok(b.hk > 0, 'caught from 670 px away');
// It flies past nobody: a player behind it is not caught.
[s, a, b] = match(ANGLER, SNIPER);
Object.assign(onMain(a, 500), { f: 1 });
onMain(b, 300);
run(s, 30, skill(0));
assert.equal(b.hk, 0, 'nothing behind the thrower');
// The hook can't fly through a wall, even at this speed.
for (let x = 340; x < 400; x += 7) {
  [s, a, b] = match(ANGLER, BOURBON);
  Object.assign(onMain(a, 300), { f: 1 });
  onMain(b, 600);
  s.walls.push({ id: 900, o: 1, x, y: PLATFORMS[0].y, hp: 10, t: 100 });
  run(s, 30, skill(0));
  assert.equal(b.hk, 0, `hook went through a wall at ${x}`);
}
// A guard blocks it and a clone wastes it.
[s, a, b] = match(ANGLER, AQUILLES);
onMain(a, 300);
onMain(b, 400);
a.f = 1;
b.gd = 60;
run(s, 1, skill(0));
run(s, 8);
assert.equal(s.hooks.length, 0);
assert.equal(b.hk, 0, 'blocked');
assert.ok(b.x > a.x);

// Handler: the dog chases the nearest enemy, shoves them every 1.5 s, dies after 5 shots or 12 s, and is 30 s apart.
[s, a, b] = match(HANDLER, SNIPER);
onMain(a, 300);
onMain(b, 450);
b.i = 0;
a.f = 1;
run(s, 1, skill(0));
assert.equal(s.dogs.length, 1);
assert.equal(a.cd, SKILL_CD[HANDLER]);
assert.equal(SKILL_CD[HANDLER], 750);
let bites = 0;
for (let i = 0; i < 80; i++) {
  Object.assign(b, { x: 450, y: PLATFORMS[0].y, vx: 0, vy: 0, g: true, i: 0 });
  run(s, 1);
  if (b.vx !== 0) bites++;
}
assert.equal(bites, 2, `first bite on arrival, then 1.5 s apart, got ${bites}`);
const dog = s.dogs[0];
assert.ok(dog.x > 300, 'the dog ran at them');
for (let i = 0; i < DOG_HP; i++) {
  assert.equal(s.dogs.length, 1, `still alive after ${i} shots`);
  s.bullets.push({ id: 960 + i, x: dog.x - 30, y: dog.y - 12, vx: 18, vy: 0, o: 1, t: 5, k: 17, g: PISTOL });
  Object.assign(dog, { c: 99 });
  run(s, 2);
}
assert.equal(s.dogs.length, 0, 'dies on the 5th shot');
assert.ok(s.fx.some((f) => f.k === 'dogout'));
[s, a, b] = match(HANDLER, SNIPER);
onMain(a, 300);
run(s, 1, skill(0));
s.dogs[0].t = 2;
Object.assign(b, { x: 600, y: 100, i: 1e9 });
run(s, 3);
assert.equal(s.dogs.length, 0, 'gone when its time is up');
// A dog in the lava is gone, and a flamethrower can't kill it in a blink.
[s, a, b] = match(HANDLER, SNIPER);
s.dogs.push({ id: 980, o: 0, x: 100, y: 620, vx: 0, vy: 0, g: false, f: 1, t: 100, hp: DOG_HP, c: 0 });
Object.assign(a, { x: 300, y: 100, i: 1e9 });
Object.assign(b, { x: 600, y: 100, i: 1e9 });
run(s, 1);
assert.equal(s.dogs.length, 0);
assert.ok(GUNS[FLAME].dmg < 0.2 && GUNS[MINIGUN].dmg < 1);

// William's turret (Area 13): lands at his feet, waits 3 s, then fires every 1.5 s at where you are. Never at him.
[s, a, b] = match(HANDLER, SNIPER);
onMain(a, 300);
const holdB = () => onMain(b, 620);
throwTurret(s, a);
for (let i = 0; i < 60 && !s.turrets[0].g; i++) {
  holdB();
  run(s, 1);
}
const tur = s.turrets[0];
assert.ok(tur.g && tur.y === PLATFORMS[0].y && Math.abs(tur.x - 300) < 40, 'lands at his feet');
const turretShots = () => s.fx.filter((f) => f.k === 'turretshot').length;
const firedAt = [];
let turretHits = 0;
for (let i = 1; i <= TURRET_WARM + TURRET_FIRE * 2; i++) {
  const had = turretShots();
  holdB();
  run(s, 1);
  if (turretShots() > had) firedAt.push(i);
  if (b.vx > 0) turretHits++;
}
assert.deepEqual(firedAt, [TURRET_WARM, TURRET_WARM + TURRET_FIRE, TURRET_WARM + TURRET_FIRE * 2], 'first shot 3 s after landing, then every 1.5 s');
assert.ok(turretHits >= 1, 'hits someone standing still');
assert.equal(a.vx, 0, 'never hits William');
// 6 shots break it.
for (let i = 0; i < TURRET_HP; i++) {
  assert.equal(s.turrets.length, 1, `still up after ${i} shots`);
  s.bullets.push({ id: 5000 + i, x: tur.x + 40, y: tur.y - 12, vx: -18, vy: 0, o: 1, t: 5, k: 17, g: PISTOL });
  Object.assign(b, { x: 900, y: 100, i: 1e9 });
  run(s, 2);
}
assert.equal(s.turrets.length, 0, 'breaks on the 6th shot');
assert.ok(s.fx.some((f) => f.k === 'turretout'));
// Left alone, it breaks itself 15 s after landing.
[s, a, b] = match(HANDLER, SNIPER);
onMain(a, 300);
throwTurret(s, a);
Object.assign(b, { x: 900, y: 100, i: 1e9 });
run(s, 30);
assert.ok(s.turrets[0].g && s.turrets[0].t <= TURRET_LIFE);
s.turrets[0].t = 2;
run(s, 3);
assert.equal(s.turrets.length, 0, 'gone when its time is up');

// William's shield (Dec 9 revamp): a round at its face stops, even one fired from inside the dome; his own and rounds from behind pass.
[s, a, b] = match(HANDLER, SNIPER);
onMain(a, 300);
throwGuard(s, a, 1);
for (let i = 0; i < 60 && !s.guards[0].g; i++) run(s, 1);
const gd = s.guards[0];
gd.t = GUARD_OPEN;
Object.assign(b, { x: 900, y: 100, i: 1e9 });
const shotAt = (x, vx, o = 1) => {
  s.bullets = [{ id: 7000, x, y: gd.y - 30, vx, vy: 0, o, t: 30, k: 17, g: PISTOL }];
  const had = s.fx.filter((f) => f.k === 'guardhit').length;
  run(s, 8);
  return s.fx.filter((f) => f.k === 'guardhit').length > had;
};
assert.ok(shotAt(gd.x + 120, -18), 'stops a round at its face');
assert.ok(shotAt(gd.x + GUARD_BULGE / 2, -18), 'stops a round fired inside the dome');
assert.ok(!shotAt(gd.x - 120, 18), 'nothing from behind');
assert.ok(!shotAt(gd.x + 120, -18, 0), 'his own go through');

// William's laser: three beams one after another. Each warns 1.5 s, then throws anyone at that height but him hard toward the nearer side.
[s, a, b] = match(HANDLER, SNIPER);
const beamY = PLATFORMS[0].y - 18;
fireLasers(s, 0, [beamY, 60, 30]);
const holdBoth = () => (onMain(a, 300), onMain(b, 620));
for (let i = 0; i < LASER_WARN; i++) {
  holdBoth();
  run(s, 1);
  assert.equal(b.vx, 0, 'only a warning yet');
}
holdBoth();
run(s, 1);
assert.ok(b.vx > 60, `a huge push to the right, got ${b.vx}`);
assert.equal(a.vx, 0, 'never his own');
const warns = () => s.fx.filter((f) => f.k === 'laserwarn').length;
assert.equal(warns(), 1, 'one beam at a time');
run(s, LASER_EACH - LASER_WARN - 1);
assert.equal(warns(), 1);
run(s, 1);
assert.equal(warns(), 2, 'the next starts as the last one ends');
run(s, LASER_EACH * 2);
assert.equal(s.lasers.length, 0);
// A dash timed on the flash gets through it.
[s, a, b] = match(HANDLER, SNIPER);
fireLasers(s, 0, [beamY]);
for (let i = 0; i < LASER_WARN; i++) {
  holdBoth();
  run(s, 1);
}
holdBoth();
b.i = 5;
run(s, LASER_LIVE + 2);
assert.ok(!s.fx.some((f) => f.k === 'laserhit'), 'dashed through');
assert.ok(LASER_LIVE <= 5, 'shorter than a dash is safe');

// The Boss's Typewriter (Area 2): a warning, then the stream runs along one row from his side; whoever it passes with feet on that row is
// thrown the way it runs. Never him; a dash or a jump gets through; it cleans itself up.
[s, a, b] = match(SNIPER, SNIPER);
const tyRow = PLATFORMS[0].y;
const tyHold = (bx = 620) => (onMain(a, 300), onMain(b, bx));
startSpray(s, 0, tyRow, 1);
for (let i = 0; i < SPRAY_WARN; i++) {
  tyHold();
  run(s, 1);
  assert.equal(b.vx, 0, 'only the warning yet');
}
for (let i = 0; i < SPRAY_SWEEP && !s.fx.some((f) => f.k === 'sprayhit'); i++) {
  tyHold();
  run(s, 1);
}
assert.ok(b.vx > 20, `thrown along the row, got ${b.vx}`);
assert.ok(!s.fx.some((f) => f.k === 'sprayhit' && f.id === a.id), 'never its owner');
run(s, SPRAY_SWEEP + SPRAY_FADE + 2);
assert.equal(s.sprays.length, 0, 'gone after its sweep');
// Dashing through it, or up in the air over it: untouched.
for (const how of ['dash', 'jump']) {
  [s, a, b] = match(SNIPER, SNIPER);
  startSpray(s, 0, tyRow, 1);
  let hit = false;
  for (let i = 0; i < SPRAY_WARN + SPRAY_SWEEP + 2; i++) {
    tyHold();
    if (how === 'dash') b.i = 5;
    else Object.assign(b, { y: tyRow - 60, g: false, vy: 0 });
    run(s, 1);
    hit ||= s.fx.some((f) => f.k === 'sprayhit');
  }
  assert.ok(!hit, `a ${how} gets through the Typewriter`);
}

// Ken's rockslide: a warning, then boulders drop on the row's far end and bound along it, throwing whoever they meet the way they roll. Never Ken.
[s, a, b] = match(TRAPPER, SNIPER);
startSlide(s, 0, PLATFORMS[0].y, 1);
const holdKen = () => (onMain(a, 300), onMain(b, 600));
for (let i = 0; i < SLIDE_WARN; i++) {
  holdKen();
  run(s, 1);
}
assert.equal(s.boulders.length, 1, 'the first rock comes as the warning ends');
const rockHit = () => s.fx.some((f) => f.k === 'boulderhit');
assert.ok(!rockHit(), 'only a warning yet');
for (let i = 0; i < 150 && !rockHit(); i++) {
  holdKen();
  run(s, 1);
}
assert.ok(b.vx > 20, `thrown the way it rolls, got ${b.vx}`);
assert.ok(!s.fx.some((f) => f.k === 'boulderhit' && f.id === 0), 'never Ken');
run(s, SLIDE_GAP * SLIDE_ROCKS + 200);
assert.equal(s.fx.filter((f) => f.k === 'boulderland').length, SLIDE_ROCKS);
assert.ok(!s.boulders.length && !s.slides.length, 'all gone off the end');
// A dash gets through it.
[s, a, b] = match(TRAPPER, SNIPER);
startSlide(s, 0, PLATFORMS[0].y, 1);
for (let i = 0; i < SLIDE_WARN + 150; i++) {
  holdKen();
  b.i = 5;
  run(s, 1);
}
assert.ok(!rockHit(), 'dashed through');
// Dec 15: a rock takes three pistol shots: two chip it (cracked, then about to split), the third splits it. Ken's own shots go through.
{
  [s, a, b] = match(TRAPPER, SNIPER);
  startSlide(s, 0, PLATFORMS[0].y, 1);
  for (let i = 0; i < SLIDE_WARN + 60 && !s.boulders.some((r) => r.g); i++) {
    onMain(a, 100);
    onMain(b, 900);
    run(s, 1);
  }
  const rock = s.boulders.find((r) => r.g);
  assert.ok(rock, 'a rock on the floor');
  const shoot = (o) => {
    s.fx.length = 0;
    rock.vx = 0;
    s.bullets.push({ id: s.nextId++, x: rock.x - rock.r - 14, y: rock.y - rock.r, vx: 18, vy: 0, o, t: 10, k: 10, g: PISTOL });
    for (let i = 0; i < 3; i++) {
      onMain(a, 100);
      onMain(b, 900);
      rock.vx = 0;
      run(s, 1);
    }
  };
  shoot(0);
  assert.equal(rock.hp, 3, "Ken's own shot goes through his rock");
  shoot(1);
  assert.ok(s.fx.some((f) => f.k === 'rockchip' && f.st === 1), 'first shot cracks it');
  shoot(1);
  assert.ok(s.fx.some((f) => f.k === 'rockchip' && f.st === 2), 'second shot: about to split');
  assert.ok(s.boulders.includes(rock));
  shoot(1);
  assert.ok(s.fx.some((f) => f.k === 'rocksmash'), 'third shot splits it');
  assert.ok(!s.boulders.includes(rock), 'gone');
}
// Dec 6: on Ken's Rise the rocks break off the cliff lip on the side they roll from and come down on the row's end, every row.
{
  const rise = MAPS.findIndex((m) => m.name === 'Ken’s Rise');
  for (const [row, f] of [[0, 1], [0, -1], [3, 1], [6, -1], [7, -1]]) {
    const out = match(TRAPPER, SNIPER);
    out[0].map = rise;
    useMap(rise);
    const y = PLATFORMS[row].y;
    const end = startSlide(out[0], 0, y, f);
    const lip = MAPS[rise].slideFrom[f > 0 ? 0 : 1];
    run(out[0], SLIDE_WARN);
    const rock = out[0].boulders[0];
    // One step in already: back it up to where it broke off.
    assert.ok(rock && Math.abs(rock.x - rock.vx - lip[0]) < 0.01 && Math.abs(rock.y - rock.vy - lip[1]) < 0.01, `row ${row}: it starts on the lip, got ${rock?.x},${rock?.y}`);
    let landed = null;
    for (let i = 0; i < 80 && !landed; i++) {
      run(out[0], 1);
      landed = out[0].fx.find((q) => q.k === 'boulderland');
    }
    assert.ok(landed && landed.y === y && Math.abs(landed.x - end) < 14, `row ${row}: down on the row's end ${end}, got ${landed?.x},${landed?.y}`);
  }
  const far = offLip([12, 90], { x: 266, y: 195 });
  assert.ok(Math.abs(far.vx) <= BOULDER_SPEED + 0.01 && far.vy < 0, 'a far end gets a toss, never faster across than a roll');
  useMap(0);
}

// Ken's big throw: its shadow follows you, stops, and anyone under it when it lands is held 2 s. Out from under it in time is free.
[s, a, b] = match(TRAPPER, SNIPER);
onMain(a, 300);
onMain(b, 600);
throwBigNet(s, a);
run(s, BIG_WIND + BIG_FOLLOW);
assert.ok(Math.abs(s.bignets[0].x - 600) < 5, `the shadow found you, at ${s.bignets[0].x}`);
run(s, BIG_DROP);
assert.equal(b.n, BIG_HOLD, 'held under it');
assert.equal(a.n, 0, 'never Ken');
[s, a, b] = match(TRAPPER, SNIPER);
onMain(a, 300);
onMain(b, 500);
throwBigNet(s, a);
run(s, BIG_WIND + BIG_FOLLOW);
b.x += BIG_R + 20;
run(s, BIG_DROP);
assert.equal(b.n, 0, 'out from under it once it stopped following');

// Emman's bear: the cage hangs over the far end of your floor, harmless, then drops; the bear roars and charges you, and throws whoever it meets, Emman too.
const main = PLATFORMS[0];
[s, a, b] = match(POACHER, SNIPER);
onMain(a, 300);
onMain(b, 600);
const bx = looseBear(s, 0, b);
assert.ok(bx < 400, `the far end from you, at ${bx}`);
const bear = s.bears[0];
const bearHit = (id) => s.fx.some((f) => f.k === 'bearhit' && (id === undefined || f.id === id));
const holdBear = () => (onMain(a, 300), onMain(b, 600));
for (let i = 0; i < CAGE_WARN; i++) {
  holdBear();
  run(s, 1);
}
assert.equal(bear.st, BEAR.FALL, 'the rope is cut as the warning ends');
assert.ok(!s.fx.some((f) => f.k === 'cagecrush') && !bearHit(), 'nothing hits while it hangs');
for (let i = 0; i < 30 && bear.st === BEAR.FALL; i++) run(s, 1);
assert.equal(bear.cy, main.y, 'the cage lands on the floor');
assert.ok(CAGE_HANG > 0);
for (let i = 0; i < 120 && !bearHit(1); i++) {
  onMain(b, 600);
  run(s, 1);
}
assert.ok(bearHit(1), 'it ran you down');
assert.ok(b.vx > 20, `thrown the way it ran, got ${b.vx}`);
// Emman standing in its way gets it too.
[s, a, b] = match(POACHER, SNIPER);
onMain(a, 500);
onMain(b, 650);
looseBear(s, 0, b);
s.bears[0].x = 320;
for (let i = 0; i < 200 && !s.fx.some((f) => f.k === 'bearhit' && f.id === 0); i++) {
  onMain(a, 500);
  onMain(b, 650);
  run(s, 1);
}
assert.ok(s.fx.some((f) => f.k === 'bearhit' && f.id === 0), 'his own bear throws him too');
// A dash gets through it, and shots send it off.
[s, a, b] = match(POACHER, SNIPER);
onMain(a, 300);
onMain(b, 600);
looseBear(s, 0, b);
for (let i = 0; i < 200; i++) {
  holdBear();
  b.i = 5;
  run(s, 1);
}
assert.ok(!bearHit(1), 'dashed through');
[s, a, b] = match(POACHER, SNIPER);
onMain(a, 300);
onMain(b, 600);
looseBear(s, 0, b);
run(s, CAGE_WARN + 40);
const shot = s.bears[0];
assert.ok(shot.st >= BEAR.ROAR, `out of the cage, state ${shot.st}`);
for (let i = 0; i < BEAR_HP; i++) s.bullets.push({ id: s.nextId++, o: 1, x: shot.x + 30, y: shot.y - 20, vx: -20, vy: 0, t: 30, g: 0 });
run(s, 2);
assert.ok(shot.hp <= 0 && shot.st === BEAR.FLEE, `shot ${BEAR_HP} times it runs, hp ${shot.hp} state ${shot.st}`);
assert.ok(GUNS[0].dmg === undefined || GUNS[0].dmg <= 1, 'a pistol shot is one');
s.fx.length = 0;
run(s, 300);
assert.ok(!s.fx.some((f) => f.k === 'bearhit'), 'harmless once it runs');
assert.equal(s.bears.length, 0, 'gone into the trees');

// Emman's snare line: three nooses, one under you. Standing in it when it springs hangs you by the ankles; a hit cuts you down flying.
[s, a, b] = match(POACHER, SNIPER);
onMain(a, 300);
onMain(b, 600);
const spots = setSnares(s, 0, b);
assert.equal(spots.length, 3);
assert.equal(spots[0].x, 600, 'one right under you');
for (let i = 0; i < SNARE_WARN - 1; i++) {
  onMain(a, 300);
  onMain(b, 600);
  run(s, 1);
}
assert.equal(b.n, 0, 'nothing yet');
run(s, 1);
assert.equal(b.n, SNARE_HOLD - 0, 'hoisted');
run(s, 3);
assert.equal(b.y, main.y - SNARE_LIFT, 'hanging off the floor');
assert.equal(b.x, 600, 'right over the noose');
push(s, b, 20, -6, 0);
run(s, 1);
assert.equal(b.n, 0, 'a hit cuts the line');
assert.ok(b.vx > 5, 'and you fly');
// Out of the loop, or dashing, it whips up empty. Never Emman.
[s, a, b] = match(POACHER, SNIPER);
onMain(a, 300);
onMain(b, 600);
setSnares(s, 0, b);
s.snares.push({ id: 99, o: 0, x: 300, y: main.y, t: 0, c: -1, side: 1 });
run(s, 2);
b.x += SNARE_R + 5;
run(s, SNARE_WARN);
assert.equal(b.n, 0, 'stepped out of it');
assert.equal(a.n, 0, 'never his own');
[s, a, b] = match(POACHER, SNIPER);
onMain(b, 600);
setSnares(s, 0, b);
for (let i = 0; i < SNARE_WARN + 2; i++) {
  onMain(b, 600);
  b.i = 3;
  run(s, 1);
}
assert.equal(b.n, 0, 'dashed through');
run(s, SNARE_HOLD * 2);
assert.equal(s.snares.length, 0, 'all gone');

// Emman's drive: a warning, then everyone but him drifts toward the edge, slower than you can walk back.
[s, a, b] = match(POACHER, SNIPER);
onMain(a, 300);
onMain(b, 500);
startDrive(s, 0, 1);
run(s, DRIVE_WARN);
assert.equal(b.x, 500, 'nothing during the horn');
run(s, 10);
assert.ok(Math.abs(b.x - (500 + DRIVE_PUSH * 10)) < 0.01, `drifting, at ${b.x}`);
assert.equal(a.x, 300, 'never him');
assert.ok(DRIVE_PUSH < 6.5 / 2, 'walking against it wins');
run(s, DRIVE_LIVE);
assert.equal(s.drives.length, 0);

const holdMoss = () => (onMain(a, 300), onMain(b, 600));
const did = (k, id) => s.fx.some((f) => f.k === k && (id === undefined || f.id === id));
const A0 = GROVE_FORMS[0];
const put = (p, pl, dx) => Object.assign(p, { x: pl.x + dx, y: pl.y, vx: 0, vy: 0, g: true, j: 2, i: 0 });

// Bourbon's Sinking Slab (Dec 9): the slab under you shudders through the warning, then sinks and takes you under, and later comes back to
// its place. Off it in time and you're free. Never the slab he stands on.
[s, a, b] = match(BOURBON, SNIPER);
put(a, A0[0], 130);
put(b, A0[4], 60);
assert.equal(sinkSlab(s, 0, b), 4, 'the slab under you');
run(s, SLAB_WARN - 1);
assert.equal(s.grove.slots[4].y, A0[4].y, 'still up through the warning');
let bLives = b.lives;
run(s, SLAB_DROP + 30);
assert.ok(did('ko', 1) && b.lives === bLives - 1, 'rode it under');
run(s, SLAB_UNDER + SLAB_RISE);
assert.equal(s.grove.slots[4].y, A0[4].y, 'back in its place');
assert.equal(s.sinks.length, 0);
[s, a, b] = match(BOURBON, SNIPER);
put(a, A0[0], 130);
put(b, A0[4], 60);
sinkSlab(s, 0, b);
run(s, 10);
put(b, A0[5], 60);
bLives = b.lives;
run(s, SLAB_WARN + SLAB_DROP + 10);
assert.equal(b.lives, bLives, 'stepped off in time');
[s, a, b] = match(BOURBON, SNIPER);
put(a, A0[0], 30);
put(b, A0[0], 200);
assert.equal(sinkSlab(s, 0, b), -1, 'never his own slab');
// While a slab is under it's no floor, and whoever would come back over it comes back over one that's up.
[s, a, b] = match(BOURBON, SNIPER);
put(a, A0[0], 130);
put(b, A0[6], 40);
sinkSlab(s, 0, b);
run(s, SLAB_WARN + SLAB_DROP + 5);
assert.ok(!PLATFORMS.includes(s.grove.slots[6]), 'no floor while under');
spawn(b);
assert.ok(PLATFORMS.some((pl) => b.x > pl.x && b.x < pl.x + pl.w), `comes back over a floor, at ${b.x}`);
run(s, SLAB_UNDER + SLAB_RISE);
assert.equal(PLATFORMS.length, 10, 'a floor again once it is back');

// Bourbon's Root Lash (Dec 9): a warning, then roots run along your row from the wall on his side; feet on the row as the front reaches you
// and you're shoved on, away from him. Over it (a jump) or dashing, it passes. Never him.
[s, a, b] = match(BOURBON, SNIPER);
holdMoss();
assert.deepEqual(startLash(s, 0, b), { y: PLATFORMS[0].y, d: 1 }, 'your row, from his side');
for (let i = 0; i < LASH_WARN; i++) {
  holdMoss();
  run(s, 1);
}
assert.ok(!did('lashhit') && b.vx === 0, 'only a warning yet');
let front = 0;
for (; front < 60 && !did('lashhit'); front++) {
  holdMoss();
  run(s, 1);
}
assert.ok(Math.abs(front - (600 / W) * LASH_RUN) <= 2, `the roots took ${front} steps to reach 600`);
assert.ok(b.vx > 20 && b.vy < 0, `shoved on, away from him, got ${b.vx}, ${b.vy}`);
assert.ok(!did('lashhit', 0), 'never Bourbon');
run(s, 60);
assert.equal(s.lashes.length, 0, 'gone');
[s, a, b] = match(BOURBON, SNIPER);
holdMoss();
startLash(s, 0, b);
for (let i = 0; i < LASH_WARN + LASH_RUN + 2; i++) {
  onMain(a, 300);
  Object.assign(b, { x: 600, y: PLATFORMS[0].y - LASH_H - 6, vx: 0, vy: 0, g: false });
  run(s, 1);
}
assert.ok(!did('lashhit'), 'jumped it');
[s, a, b] = match(BOURBON, SNIPER);
holdMoss();
startLash(s, 0, b);
for (let i = 0; i < LASH_WARN + LASH_RUN + 2; i++) {
  holdMoss();
  b.i = 5;
  run(s, 1);
}
assert.ok(!did('lashhit'), 'dashed through');

// The Last Stone (Dec 9): he goes up to the top slab and raises two short walls at its ends, a gap each side of him to land in; the slabs
// sink in pairs from the outside in, leaving the way up (0, 4, 7, 9); you come back on that way; a shot that lands on him ends it, the
// walls go and every slab comes back.
[s, a, b] = match(BOURBON, SNIPER);
put(a, A0[5], 60);
put(b, A0[0], 40);
assert.ok(startLastStone(s, 0));
assert.ok(!startLastStone(s, 0), 'once at a time');
run(s, LAST_RISE);
assert.ok(a.x === 480 && Math.abs(a.y - A0[9].y) < 1, `on the top slab, at ${a.x}, ${a.y}`);
const lastWalls = s.walls.filter((w) => w.last);
assert.deepEqual(lastWalls.map((w) => [w.x, w.y, wallH(w)]), [[A0[9].x + 22, A0[9].y, LAST_WALL_H], [A0[9].x + A0[9].w - 22, A0[9].y, LAST_WALL_H]], 'at the far ends, short');
assert.ok(a.x - PW / 2 - (lastWalls[0].x + WALL_W / 2) >= PW + 6, 'room to land beside him (bodies pass through each other)');
assert.ok(A0[7].y - (A0[9].y - LAST_WALL_H) < 150, 'a double jump from the slab below clears a wall');
run(s, LAST_FIRST + LAST_PAIR_EVERY * (LAST_PAIRS.length - 1) + SLAB_WARN + SLAB_DROP + 2);
for (const i of LAST_PAIRS.flat()) assert.ok(s.grove.slots[i].y > H, `slab ${i} under`);
for (const i of [0, 4, 7, 9]) assert.equal(s.grove.slots[i].y, A0[i].y, `slab ${i} kept`);
spawn(b);
assert.equal(b.x, 295, 'you come back over the way up');
put(b, A0[0], 40);
run(s, 60);
assert.ok(s.grove.ls, 'it holds until he is hit');
s.bullets.push({ id: s.nextId++, o: 1, x: a.x - 30, y: a.y - 18, vx: 20, vy: 0, t: 30, k: 21, g: 0 });
run(s, 3);
assert.ok(!s.grove.ls && did('lastend'), 'a shot that lands ends it');
run(s, SLAB_RISE + 4);
assert.equal(s.walls.filter((w) => w.last).length, 0, 'the walls are gone');
for (const [i, pl] of A0.entries()) assert.equal(s.grove.slots[i].y, pl.y, `slab ${i} back`);
assert.equal(s.sinks.length, 0);

// Bourbon's Shifting Grove: A → B → C → A. Every slab of every formation is on the bots' map; a gliding slab carries whoever stands on it,
// a sinking one takes its rider under, and he hovers through the move and comes down on the new formation.
for (const [n, form] of GROVE_FORMS.entries()) {
  assert.ok(navFor(form.filter(Boolean)).hops.every((h) => h.every(Number.isFinite)), `formation ${n}: every slab reachable`);
}
let c;
[s, a, b, c] = match(BOURBON, SNIPER, SNIPER);
const onSlab = (p, pl, dx) => Object.assign(p, { x: pl.x + dx, y: pl.y, vx: 0, vy: 0, g: true, j: 2, i: 0 });
onSlab(a, GROVE_FORMS[0][7], 65);
onSlab(b, GROVE_FORMS[0][9], 80);
onSlab(c, GROVE_FORMS[0][0], 130);
assert.equal(startShift(s, 0), 1, 'A to B first');
const cLives = c.lives;
run(s, GROVE_END);
assert.ok(b.g && b.y === 345 && b.x === 480, `carried down to B's middle, at ${b.x}, ${b.y}`);
assert.ok(did('ko', 2) && c.lives === cLives - 1, 'rode the sinking slab under');
run(s, 20);
assert.ok(a.g && a.y === 270 && a.x > 220 && a.x < 330, `he came down on B's left slab, at ${a.x}, ${a.y}`);
const shape = () => PLATFORMS.map(({ x, y, w }) => [x, y, w]);
const formShape = (n) => GROVE_FORMS[n].filter(Boolean).map(({ x, y, w }) => [x, y, w]);
assert.deepEqual(shape(), formShape(1));
assert.equal(startShift(s, 0), 2);
run(s, GROVE_END);
assert.deepEqual(shape(), formShape(2));
assert.equal(startShift(s, 0), 0);
run(s, GROVE_END);
assert.deepEqual(shape(), formShape(0), 'back to A');
// His outro (Last Command): a shift under way ends at once, then the grove goes straight home to A from wherever it is, without him.
assert.equal(startShift(s, 0), 1);
run(s, GROVE_WARN + 5);
endShift(s);
assert.deepEqual(shape(), formShape(1), 'mid-shift: finished at once');
s.players = s.players.filter((p) => p.id !== 0);
assert.equal(startShift(s, 0, 0), 0, 'B straight home to A');
run(s, GROVE_END);
assert.deepEqual(shape(), formShape(0), 'home to A for Area 7');

// Bourbon's little ones: three rings, one on your floor a way off. They drop, get up, and come at you; walking into one shoves you.
[s, a, b] = match(BOURBON, SNIPER);
holdMoss();
const drops = dropLittles(s, 0, b);
assert.equal(drops.length, 3);
assert.ok(drops[0].y === PLATFORMS[0].y && Math.abs(drops[0].x - 600) >= 60, `on your floor, a way off: ${drops[0].x}`);
for (let i = 0; i < LITTLE_WARN; i++) {
  holdMoss();
  run(s, 1);
}
assert.ok(s.littles.every((l) => l.st === LITTLE.WAIT || l.st === LITTLE.FALL) && !did('littlebump'), 'only the canopy yet');
for (let i = 0; i < 150 && !did('littlebump'); i++) {
  holdMoss();
  run(s, 1);
}
assert.ok(did('littlebump', 1), 'it walked into you');
assert.ok(b.vx > 5, `shoved away from it, got ${b.vx}`);
// Land on one: it's flattened and you bounce.
[s, a, b] = match(BOURBON, SNIPER);
holdMoss();
dropLittles(s, 0, b);
run(s, LITTLE_WARN + 60);
const walker = s.littles.find((l) => l.st === LITTLE.WALK && l.y === PLATFORMS[0].y);
assert.ok(walker, 'one walking on your floor');
Object.assign(b, { x: walker.x, y: walker.y - LITTLE_H - 30, vx: 0, vy: 0, g: false });
for (let i = 0; i < 20 && walker.st === LITTLE.WALK; i++) {
  onMain(a, 300);
  b.x = walker.x;
  run(s, 1);
}
assert.equal(walker.st, LITTLE.FLAT, 'flattened');
assert.ok(b.vy < 0, 'and you bounce off it');
// A shot sends one flying; Bourbon walks through his own; they're gone after a while.
[s, a, b] = match(BOURBON, SNIPER);
holdMoss();
dropLittles(s, 0, b);
run(s, LITTLE_WARN + 60);
const shotOne = s.littles.find((l) => l.st === LITTLE.WALK);
s.bullets.push({ id: s.nextId++, o: 1, x: shotOne.x + 30, y: shotOne.y - 10, vx: -20, vy: 0, t: 30, k: 21, g: 0 });
run(s, 2);
assert.equal(shotOne.st, LITTLE.FLOWN, 'shot off');
const mine = s.littles.find((l) => l.st === LITTLE.WALK);
for (let i = 0; i < 40; i++) {
  onMain(a, mine.x);
  onMain(b, 900);
  run(s, 1);
}
assert.ok(!did('littlebump', 0), 'never him');
run(s, LITTLE_LIFE + 60);
assert.equal(s.littles.length, 0, 'all gone back into the moss');
assert.ok(LITTLE_GAP > 0);

// Rods' kit, in his old grotto: islands at 420, the bridge at 345, four ledges at 270, two at 195, the top shelf at 120. Nov 28 his map became
// the Fishery (boats that float); the kit's checks keep the old layout as a test-only map, the Fishery's own checks follow them.
const GROTTO =
  MAPS.push({
    name: 'Rods’ old grotto (test)',
    spawn: [90, 870, 235, 725],
    platforms: [
      { x: 120, y: 420, w: 230 }, { x: 610, y: 420, w: 230 }, { x: 390, y: 345, w: 180 }, { x: 15, y: 270, w: 150 }, { x: 255, y: 270, w: 110 },
      { x: 595, y: 270, w: 110 }, { x: 795, y: 270, w: 150 }, { x: 130, y: 195, w: 130 }, { x: 700, y: 195, w: 130 }, { x: 400, y: 120, w: 160 },
    ],
  }) - 1;
const grotto = () => {
  const out = match(ANGLER, SNIPER);
  out[0].map = GROTTO;
  useMap(GROTTO);
  return out;
};
const stand = (p, x, y) => Object.assign(p, { x, y, vx: 0, vy: 0, g: true, j: 2, i: 0, c: 0, b: 0 });
const hang = (p, x, y) => Object.assign(p, { x, y, vx: 0, vy: 0, g: false, i: 0 });

// The flood: nothing during the warning; then the bottom row is under water and anyone on it is out, Rods too, a dash or not. The bridge stays dry.
[s, a, b] = grotto();
const lives = b.lives;
startFlood(s, 0);
assert.equal(floodTop(s), 420 - 14, 'the waterline is just over the bottom row');
for (let i = 0; i < FLOOD_WARN; i++) {
  stand(a, 480, 345);
  stand(b, 200, 420);
  run(s, 1);
}
assert.equal(b.lives, lives, 'only a warning yet');
for (let i = 0; i < FLOOD_RISE && b.lives === lives; i++) {
  stand(a, 480, 345);
  stand(b, 200, 420);
  run(s, 1);
}
assert.equal(b.lives, lives - 1, 'drowned on the bottom row');
assert.ok(s.fx.some((f) => f.k === 'ko' && f.id === 1 && f.sea), 'a KO in the water');
for (let i = 0; i < FLOOD_HOLD; i++) {
  stand(a, 480, 345);
  run(s, 1);
}
assert.equal(a.lives, lives, 'the bridge is dry');
run(s, FLOOD_RISE + FLOOD_DRAIN + FLOOD_AFTER);
assert.equal(s.floods.length, 0, 'drained and gone');
stand(b, 200, 420);
run(s, 5);
assert.equal(b.lives, lives - 1, 'the bottom row is safe again');
[s, a, b] = grotto();
startFlood(s, 0);
for (let i = 0; i < FLOOD_WARN + FLOOD_RISE; i++) {
  if (a.lives === lives) stand(a, 700, 420);
  if (b.lives === lives) {
    stand(b, 200, 420);
    b.i = 5;
  }
  run(s, 1);
}
assert.equal(a.lives, lives - 1, 'Rods drowns in his own flood');
assert.equal(b.lives, lives - 1, 'a dash is no help under water');

// The swing: at you on the ledge, from his shelf. Nothing while he's hauled up and hangs; then he comes down the arc and kicks you the way he's going.
[s, a, b] = grotto();
stand(a, 850, 270);
stand(b, 650, 270);
const sw = startSwing(s, 0, b);
assert.ok(sw && sw.cx === 650 && sw.f === -1, 'over you, swinging your way from his side');
for (let i = 0; i < SWING_WARN; i++) {
  stand(b, 650, 270);
  run(s, 1);
}
assert.ok(!did('swinghit') && b.vx === 0, 'only the warning yet');
assert.ok(a.y < 270 - 60, `hauled up off his shelf, at ${a.y}`);
for (let i = 0; i < SWING_TIME && !did('swinghit'); i++) {
  stand(b, 650, 270);
  run(s, 1);
}
assert.ok(did('swinghit', 1) && b.vx < -20, `kicked the way he swings, got ${b.vx}`);
run(s, 90);
assert.equal(s.swings.length, 0);
assert.ok(a.g && a.lives === lives, 'let go over a floor and landed on it');
// Against the wall on the far ledge, it still comes through you: the hook bites further in.
[s, a, b] = grotto();
stand(a, 850, 270);
stand(b, 90, 270);
const wallSwing = startSwing(s, 0, b);
assert.ok(wallSwing && wallSwing.cx > 90, 'a swing even by the wall');
for (let i = 0; i < SWING_WARN + SWING_TIME && !did('swinghit'); i++) {
  stand(b, 90, 270);
  run(s, 1);
}
assert.ok(did('swinghit', 1), 'and it reaches you');
// Off the arc (down on the bridge), or dashing: he misses.
[s, a, b] = grotto();
stand(a, 850, 270);
stand(b, 650, 270);
startSwing(s, 0, b);
for (let i = 0; i < SWING_WARN + SWING_TIME; i++) {
  stand(b, 480, 345);
  run(s, 1);
}
assert.ok(!did('swinghit'), 'off the arc');
[s, a, b] = grotto();
stand(a, 850, 270);
stand(b, 650, 270);
startSwing(s, 0, b);
for (let i = 0; i < SWING_WARN + SWING_TIME; i++) {
  stand(b, 650, 270);
  b.i = 5;
  run(s, 1);
}
assert.ok(!did('swinghit'), 'dashed through');
// A hit on him mid-swing breaks his grip.
[s, a, b] = grotto();
stand(a, 850, 270);
stand(b, 650, 270);
startSwing(s, 0, b);
run(s, SWING_WARN + 3);
push(s, a, 8, -2, 1);
run(s, 1);
assert.equal(s.swings.length, 0, 'let go');
assert.ok(did('swingdrop'));

// The gill nets: on the two gaps nearest you. Nothing while they fly; then jump into one and you hang in it, until he reels and throws you at him.
[s, a, b] = grotto();
stand(a, 850, 270);
stand(b, 300, 270);
const nets = castGills(s, 0, b);
assert.deepEqual(nets.map((n) => n.x).sort((m, n) => m - n), [210, 480], `the two gaps by you: ${nets.map((n) => n.x)}`);
const net = s.gills.find((n) => n.x === 210);
assert.ok(net.top > 195, 'hung under the ledge above it, not through it');
for (let i = 0; i < GILL_WARN; i++) {
  hang(b, 210, 250);
  run(s, 1);
}
assert.equal(b.n, 0, 'only in flight yet');
hang(b, 210, 250);
run(s, 1);
assert.ok(b.n > 0 && b.x === 210, 'caught');
run(s, 10);
assert.ok(b.x === 210 && b.vx === 0, 'hanging in it');
let reel = 11;
for (; reel < GILL_HOLD + 5 && !did('gillreel', 1); reel++) run(s, 1);
assert.ok(Math.abs(reel - GILL_HOLD) <= 2, `held about ${GILL_HOLD} steps, got ${reel}`);
assert.ok(b.vx > 10, `reeled toward him, got ${b.vx}`);
assert.ok(!s.gills.includes(net), 'torn off');
// A dash goes through; it never holds him; a shot through the mesh passes, one through the float line cuts it down; it goes after a while.
[s, a, b] = grotto();
stand(a, 850, 270);
stand(b, 300, 270);
castGills(s, 0, b);
run(s, GILL_WARN + 4);
for (let i = 0; i < 10; i++) {
  hang(b, 210, 250);
  b.i = 5;
  hang(a, 480, 250);
  run(s, 1);
}
assert.ok(b.n === 0 && a.n === 0, 'dashed through, and never Rods');
stand(a, 850, 270);
stand(b, 300, 270);
const left = s.gills.find((n) => n.x === 210);
s.bullets.push({ id: s.nextId++, o: 1, x: 240, y: 250, vx: -20, vy: 0, t: 30, k: 21, g: 0 });
run(s, 2);
assert.ok(s.gills.includes(left) && s.bullets.length === 1, 'through the mesh');
s.bullets.push({ id: s.nextId++, o: 1, x: 240, y: left.top + 2, vx: -20, vy: 0, t: 30, k: 21, g: 0 });
run(s, 2);
assert.ok(!s.gills.includes(left) && did('gillcut', 1), 'cut down');
run(s, GILL_LIFE);
assert.equal(s.gills.length, 0, 'all gone');
// The old grotto was only for these checks.
assert.equal(MAPS.pop().name, 'Rods’ old grotto (test)');

// The Fishery (Nov 28): his flood floats the two boats up. Whoever stands on one rides it, dry; the water between them is out; after, they
// settle back where they were, carrying you down.
const FISHERY = MAPS.findIndex((m) => m.name === 'Harry’s Grotto');
const boats = MAPS[FISHERY].platforms.filter((pl) => pl.boat);
assert.equal(boats.length, 2, 'two boats');
assert.ok(boats.every((pl) => pl.y === Math.max(...MAPS[FISHERY].platforms.map((q) => q.y))), 'the boats are the bottom row');
const fishery = () => {
  const out = match(ANGLER, SNIPER);
  out[0].map = FISHERY;
  useMap(FISHERY);
  return out;
};
[s, a, b] = fishery();
stand(a, boats[1].x + boats[1].w / 2, 420);
stand(b, boats[0].x + boats[0].w / 2, 420);
startFlood(s, 0);
assert.equal(floodTop(s), 406);
run(s, FLOOD_WARN);
assert.ok(!s.boats && b.y === 420, 'resting through the warning');
run(s, FLOOD_RISE + 30);
assert.ok(s.boats && b.g && Math.abs(b.y - (406 - BOAT_FREE)) <= 2, `afloat, and you on it at ${b.y}`);
assert.ok(a.g && a.y < 406 && a.lives === lives, 'Rods rides his own boat');
assert.equal(snapshotOf(s).bt.length, 2, 'the page is told where the boats are');
stand(b, boats[0].x + boats[0].w + 15, 420);
run(s, 1);
assert.equal(b.lives, lives - 1, 'between the boats is under water');
run(s, FLOOD_HOLD + FLOOD_DRAIN + FLOOD_AFTER);
assert.ok(!s.boats && !snapshotOf(s).bt, 'settled');

// The Five Eaves' hanging platform (Dec 17, Adrian: "give it a good physics", "real, but fair"): it dips and swings under you, carries you,
// never past HANG_SWING, never throws you off, and hangs still again after.
{
  const EAVES_AT = MAPS.findIndex((m) => m.name === 'The Five Eaves');
  const home = MAPS[EAVES_AT].platforms.find((pl) => pl.hang);
  const hung = () => {
    const out = match(SNIPER, TRAPPER);
    out[0].map = EAVES_AT;
    useMap(EAVES_AT);
    stand(out[2], 300, 420);
    return out;
  };
  let [s, a] = hung();
  run(s, 30);
  assert.deepEqual(snapshotOf(s).hg, [0, 0], 'nobody on it: still');
  // Dropped on it, running: it goes down, swings, and you stay on your feet on it the whole time.
  stand(a, home.x + 20, home.y - 60);
  Object.assign(a, { g: false, vy: 10, vx: 6 });
  let low = 0;
  let wide = 0;
  let groan = false;
  for (let i = 0; i < 300; i++) {
    run(s, 1);
    const [dx, dy] = s.hang.at;
    low = Math.max(low, dy);
    wide = Math.max(wide, Math.abs(dx));
    groan ||= s.fx.some((f) => f.k === 'hang');
    if (a.g) assert.equal(a.y, home.y + dy, 'your feet on it');
  }
  assert.ok(a.g && a.lives > 0 && Math.abs(a.x - home.x - home.w / 2) < home.w / 2, 'still on it');
  assert.ok(low >= 3 && wide >= 2 && wide <= SIM.HANG_SWING && groan, `it dipped ${low} and swung ${wide}`);
  assert.ok(Math.abs(s.hang.at[1] - 2) < 0.3, 'sagging under one');
  // Running back and forth on it as hard as you can, half a minute: never past its swing, never off it.
  let dir = KEY.RIGHT;
  for (let i = 0; i < 900; i++) {
    const mid = home.x + home.w / 2 + s.hang.at[0];
    if (a.x > mid + 24) dir = KEY.LEFT;
    if (a.x < mid - 24) dir = KEY.RIGHT;
    run(s, 1, (id) => (id === a.id ? dir : 0));
    assert.ok(a.g && Math.abs(s.hang.at[0]) <= SIM.HANG_SWING + 0.1, 'held to its swing');
  }
  // Off it: it swings on, then hangs still.
  stand(a, 300, 420);
  run(s, 900);
  assert.ok(Math.hypot(...s.hang.at) < 0.3, `still again, ${s.hang.at}`);
  // Every height it could be at catches a fall onto it.
  for (let k = 0; k < 60; k++) {
    stand(a, home.x + 45, home.y - 30 - k * 1.7);
    Object.assign(a, { g: false });
    for (let i = 0; i < 40 && !a.g; i++) run(s, 1);
    assert.ok(a.g && Math.abs(a.y - home.y) < 10, `caught, drop ${k}`);
    Object.assign(a, { i: 0 });
  }
}
assert.ok(a.g && a.y === 420 && a.lives === lives, `carried back down onto the bed: ${JSON.stringify({ g: a.g, x: a.x, y: a.y, l: a.lives })}`);

// Shade's kit. Behind You: her curl goes on your floor behind the way you face. Nothing during the warning; then she steps out of it, in plain
// sight, and throws you away from her.
const HUSH = MAPS.findIndex((m) => m.name === 'The Hush');
const hush = () => {
  const out = match(SHADE, SNIPER);
  out[0].map = HUSH;
  useMap(HUSH);
  return out;
};
[s, a, b] = hush();
stand(a, 480, 200);
stand(b, 400, 420);
b.f = 1;
const lk = startLurk(s, 0, b);
assert.ok(lk && lk.x === 376 && lk.y === 420, `behind you, got ${lk?.x}`);
for (let i = 0; i < LURK_WARN - 1; i++) {
  stand(b, 400, 420);
  run(s, 1);
}
assert.ok(b.vx === 0 && a.y === 200, 'only the warning yet');
stand(b, 400, 420);
a.iv = 50;
run(s, 1);
assert.ok(did('lurkhit', 1) && b.vx > 20, `thrown away from her, got ${b.vx}`);
assert.ok(a.x === 376 && a.y === 420 && a.iv === 0 && s.lurks.length === 0, 'and she is out, in plain sight');
// Out of the ring, over it, or dashing: she misses.
for (const [dodge, why] of [
  [(p) => stand(p, 460, 420), 'out of the ring'],
  [(p) => Object.assign(stand(p, 400, 420), { y: 420 - LURK_UP - 6, g: false }), 'over it'],
  [(p) => Object.assign(stand(p, 400, 420), { i: 5 }), 'dashed'],
]) {
  [s, a, b] = hush();
  stand(a, 480, 200);
  stand(b, 400, 420);
  b.f = 1;
  startLurk(s, 0, b);
  for (let i = 0; i < LURK_WARN; i++) {
    dodge(b);
    run(s, 1);
  }
  assert.ok(did('lurkout', 0) && !did('lurkhit'), why);
}
// A hit on her while she waits breaks it.
[s, a, b] = hush();
stand(a, 480, 200);
stand(b, 400, 420);
startLurk(s, 0, b);
run(s, 10);
push(s, a, 8, -2, 1);
run(s, 1);
assert.ok(did('lurkbreak', 0) && s.lurks.length === 0, 'shot while she waits: broken');

// The Veils: three, spread out, never on either of you. Shots pass while they're coming; once down they stop every shot, hers too. Then gone.
[s, a, b] = hush();
stand(a, 480, 200);
stand(b, 180, 420);
const veils = cutVeils(s, 0, b);
assert.deepEqual(veils.map((v) => v.x), [330, 520, 120], `got ${veils.map((v) => v.x)}`);
s.bullets.push({ id: s.nextId++, o: 1, x: 300, y: 330, vx: 20, vy: 0, t: 30, k: 21, g: 0 });
run(s, 1);
assert.equal(s.bullets.length, 1, 'only coming yet');
run(s, VEIL_WARN + 8);
assert.equal(s.veils.length, 3);
s.bullets = [];
s.bullets.push({ id: s.nextId++, o: 1, x: 300, y: 330, vx: 20, vy: 0, t: 30, k: 21, g: 0 });
s.bullets.push({ id: s.nextId++, o: 0, x: 360, y: 330, vx: -20, vy: 0, t: 30, k: 21, g: 0 });
run(s, 1);
assert.ok(s.bullets.length === 0 && did('veilhit', 1) && did('veilhit', 0), 'both stop in the cloth');
run(s, VEIL_LIFE);
assert.equal(s.veils.length, 0, 'all gone');

// Snuff: only the dark. It moves nobody and goes away by itself.
[s, a, b] = hush();
stand(a, 480, 200);
stand(b, 400, 420);
startSnuff(s, 0);
run(s, SNUFF_END);
assert.ok(s.snuffs.length === 0 && b.x === 400 && b.lives === lives, 'dark, then light, nothing else');

// The Procession (her ultimate, Nov 30): a figure on each spot, she's one of them, hidden, and the snapshot can't tell which. A shot tears a
// false one down; a false one touching you is only dust; the real one throws you and she's out. A hit on her ends it; so does time.
[s, a, b] = hush();
stand(a, 480, 200);
stand(b, 160, 420);
startProcession(s, 0, [[300, 345], [600, 345], [800, 420]], 1);
assert.ok(s.procs.length === 3 && a.x === 600 && a.iv > 0, 'she is the second, hidden');
assert.ok(snapshotOf(s).pc.every((f) => !('me' in f)), 'the snapshot never says which');
run(s, PROC_WARN);
const torn = s.procs[0];
s.bullets.push({ id: s.nextId++, o: 1, x: torn.x - 30, y: torn.y - 20, vx: 20, vy: 0, t: 30, k: 21, g: 0 });
run(s, 1);
assert.ok(did('proctear', 0) && s.procs.length === 2 && !s.procs.includes(torn), 'a shot tears a false one down');
const fake = s.procs.find((f) => !f.me);
const had = b.lives;
stand(b, fake.x, fake.y);
run(s, 1);
assert.ok(did('procdust', 0) && b.lives === had && Math.abs(b.vx) < 1, `a false one is only dust, got vx ${b.vx}`);
const real = s.procs.find((f) => f.me);
stand(b, real.x + 4, real.y);
run(s, 1);
assert.ok(did('prochit', 1) && Math.abs(b.vx) > 20 && s.procs.length === 0 && a.iv === 0, `the real one throws you and she's out, got vx ${b.vx}`);
[s, a, b] = hush();
stand(a, 480, 200);
stand(b, 160, 420);
startProcession(s, 0, [[300, 345], [600, 345]], 0);
run(s, 10);
push(s, a, 8, -2, 1);
run(s, 1);
assert.ok(s.procs.length === 0 && a.iv === 0 && did('procout', 0), 'a hit on her ends it');
[s, a, b] = hush();
stand(a, 480, 200);
Object.assign(stand(b, 160, 420), { i: 1e6 });
startProcession(s, 0, [[300, 345], [600, 345]], 1);
run(s, PROC_WARN + PROC_LIFE);
assert.ok(s.procs.length === 0 && a.iv === 0, 'time up: they fall, she is out');
useMap(0);

// Bourbon: a wall in front of you. Nobody walks through it, bullets stop, and it can be stood on.
[s, a, b] = match(BOURBON, SNIPER);
onMain(a, 400);
onMain(b, 600);
a.f = 1;
run(s, 1, skill(0));
assert.equal(s.walls.length, 1);
assert.equal(a.cd, SKILL_CD[BOURBON]);
const wall = s.walls[0];
assert.equal(wall.hp, WALL_HP);
assert.equal(wall.y, PLATFORMS[0].y);
assert.ok(wall.x > a.x, 'in front of you');
Object.assign(onMain(b, wall.x + 60));
const walkLeft = (id) => (id === 1 ? KEY.LEFT : 0);
run(s, 30, walkLeft);
assert.ok(b.x >= wall.x + WALL_W / 2 + 11, `walked into a wall, x ${b.x} vs wall ${wall.x}`);
s.bullets.push({ id: 970, x: wall.x + 40, y: b.y - 18, vx: -18, vy: 0, o: 1, t: 8, k: 17, g: PISTOL });
const aBefore = a.vx;
run(s, 6);
assert.equal(s.bullets.length, 0, 'bullet stopped');
assert.equal(wall.hp, WALL_HP - 1, 'and chipped the wall');
assert.ok(Math.abs(a.vx - aBefore) < 1, 'nothing reached the far side');
// Standing on top.
Object.assign(b, { x: wall.x, y: wall.y - WALL_H - 10, vx: 0, vy: 0, g: false, i: 0 });
run(s, 8);
assert.equal(b.y, wall.y - WALL_H);
assert.equal(b.g, true, 'stands on the wall');
// Being knocked hard into one can't punch through it.
Object.assign(onMain(b, wall.x + 40), { vx: -200 });
run(s, 1);
assert.ok(b.x > wall.x, 'a huge hit stops at the wall');
// The laser goes through it (Dec 14, Adrian): the wall still loses a shot, and whoever is behind is thrown.
[s, a, b] = match(SNIPER, BOURBON);
onMain(a, 300);
onMain(b, 500);
s.walls.push({ id: 971, o: 1, x: 400, y: PLATFORMS[0].y, hp: WALL_HP, t: 100 });
a.f = 1;
a.gun = LASER;
a.ammo = 6;
run(s, 1, shooter(0));
assert.ok(b.vx > 4, `laser went through, got ${b.vx}`);
assert.equal(s.walls[0].hp, WALL_HP - 1);
// ...and it's wide: a foe a row's step above the line is still caught (SIM.GUN_BEAM_HALF).
[s, a, b] = match(SNIPER, BOURBON);
onMain(a, 300);
onMain(b, 600);
b.y -= SIM.GUN_BEAM_HALF - 2 + (b.y - 18 - (b.y - bodySize(b).h));
a.f = 1;
a.gun = LASER;
a.ammo = 6;
run(s, 1, shooter(0));
assert.ok(b.vx > 4, `a body at the beam's edge is caught, got ${b.vx}`);
// Blasts go through: the wall loses one shot, and whoever is behind it still gets shoved.
[s, a, b] = match(SNIPER, BOURBON);
onMain(a, 300);
onMain(b, 450);
s.walls.push({ id: 972, o: 1, x: 400, y: PLATFORMS[0].y, hp: WALL_HP, t: 100 });
s.bullets.push({ id: 973, x: 360, y: b.y - 18, vx: 14, vy: 0, o: 0, t: 5, k: 32, g: ROCKET });
run(s, 2);
assert.ok(s.fx.some((f) => f.k === 'blast'), 'rocket bursts on the wall');
assert.ok(b.vx > 4, `blast reached behind it, got ${b.vx}`);
assert.equal(s.walls[0].hp, WALL_HP - 1);
// 10 shots break it, and flames count for very little. It also vanishes at 10 s.
s.walls[0].hp = 1;
s.bullets.push({ id: 974, x: 360, y: b.y - 18, vx: 18, vy: 0, o: 0, t: 5, k: 17, g: PISTOL });
run(s, 2);
assert.equal(s.walls.length, 0, '10th shot breaks it');
assert.equal(WALL_STEPS, 300);
[s, a] = match(BOURBON);
onMain(a, 400);
a.f = 1;
run(s, 1, skill(0));
s.walls[0].t = 2;
run(s, 2);
assert.equal(s.walls.length, 0, 'gone at 10 s');
// In mid-air with no floor below, nothing happens and the cooldown is kept.
[s, a] = match(BOURBON);
Object.assign(a, { x: 20, y: 300, vy: 0, g: false, i: 0, b: 0, f: -1 });
assert.equal(movePlayer(a, KEY.SKILL), 0);
assert.equal(a.cd, 0);
// The browser predicts with the same walls, so it can't walk through one either.
[s, a] = match(BOURBON);
onMain(a, 400);
movePlayer(a, KEY.RIGHT, [{ x: 440, y: PLATFORMS[0].y }]);
for (let i = 0; i < 20; i++) movePlayer(a, KEY.RIGHT, [{ x: 440, y: PLATFORMS[0].y }]);
assert.ok(a.x <= 440 - WALL_W / 2 - 12, `prediction respects walls, x ${a.x}`);

// Guns: limited ammo, then back to the pistol. A shotgun has exactly 10 shots.
assert.equal(GUNS[SHOTGUN].ammo, 10);
[s, a] = match(SNIPER);
onMain(a);
applyItem(s, a, item('shotgun'));
assert.equal(a.gun, SHOTGUN);
let shots = 0;
for (let i = 0; i < 400 && a.gun === SHOTGUN; i++) {
  Object.assign(a, { x: 480, y: PLATFORMS[0].y, vy: 0 });
  if (movePlayer(a, KEY.SHOOT) & DID.SHOT) shots++;
}
assert.equal(shots, 10);
assert.equal(a.gun, PISTOL);

// A shotgun blast is a spread of pellets; a rifle fires single, faster shots than a pistol.
[s, a] = match(SNIPER);
onMain(a);
a.gun = SHOTGUN;
a.ammo = 10;
run(s, 1, shooter(0));
assert.equal(s.bullets.length, 5);
assert.ok(GUNS[RIFLE].cool < GUNS[PISTOL].cool);
assert.ok(GUNS[MINIGUN].cool < GUNS[RIFLE].cool);
assert.equal(GUNS[FLAME].life < GUNS[PISTOL].life, true, 'flamethrower is short range');

// A laser hits everyone in line at once, on that side only.
[s, a, b] = match(SNIPER, TRAPPER, NINJA);
const third = s.players[2];
onMain(a, 300);
onMain(b, 450);
onMain(third, 600);
const behind = addPlayer(s, 3);
behind.hero = SHIFTER;
onMain(behind, 280);
a.f = 1;
a.gun = LASER;
a.ammo = 6;
run(s, 1, shooter(0));
assert.ok(b.vx > 10 && third.vx > 10, 'laser reached both');
assert.ok(Math.abs(behind.vx) < 1, 'nothing behind the shooter');

// A rocket bursts on the first player it reaches and can catch the shooter too.
[s, a, b] = match(SNIPER, TRAPPER);
onMain(a, 400);
onMain(b, 470);
a.f = 1;
a.gun = ROCKET;
a.ammo = 3;
run(s, 4, shooter(0));
assert.ok(s.fx.some((f) => f.k === 'blast'));
assert.ok(b.vx > 8, `rocket pushed the target, got ${b.vx}`);
assert.ok(a.vx < -3, `rocket pushed the shooter too, got ${a.vx}`);
// Buffed Nov 6: 5 rockets, faster, a far bigger blast; the flamethrower reaches about 240 and shoves harder.
assert.ok(GUNS[ROCKET].ammo === 5 && GUNS[ROCKET].speed > 20 && ROCKET_RADIUS >= 200, 'the rocket buff');
assert.ok(GUNS[FLAME].speed * GUNS[FLAME].life >= 220 && GUNS[FLAME].knock >= 8, 'the flamethrower buff');

// Dec 14: one cooldown item, the refresh, not rare; the old cuts gone.
[s, a] = match(TRAPPER);
a.cd = 400;
applyItem(s, a, item('refresh'));
assert.equal(a.cd, 0);
assert.ok(!ITEMS[item('refresh')].rare && item('cd5') < 0);
// Every crate gun has a name, ammo and a weight; the families share theirs.
for (const it of ITEMS.filter((it) => it.gun !== undefined)) assert.ok(GUNS[it.gun]?.name && GUNS[it.gun].ammo > 0 && it.w > 0, it.id);
// The old shotgun is the strongest of its three (Adrian): most push per shot.
const shove = (g) => GUNS[g].knock * (GUNS[g].pellets?.length ?? 1);
assert.ok(shove(SIM.SHOTGUN) > shove(SIM.SAWNOFF) && shove(SIM.SHOTGUN) > shove(SIM.PUMP), 'the shotgun is strongest');

// Borrowed gear (Dec 14, Adrian): a random gear over L, ready now; your L's wait runs on under it; used, your L comes back with
// what's left of its wait; unused, it's gone after 20 s.
[s, a] = match(TRAPPER);
Object.assign(a, { h2: SIM.SANTA, cd2: 300 });
SIM.borrowGear(a, SIM.BOURBON);
assert.deepEqual([a.h2, a.cd2, a.bgw], [SIM.BOURBON, 0, 1]);
onMain(a);
run(s, 30);
press(a, KEY.SKILL2);
assert.equal(a.bgw, 0, 'used: given back');
assert.equal(a.h2, SIM.SANTA);
assert.ok(a.cd2 > 250 && a.cd2 < 300, `own wait ran on underneath, got ${a.cd2}`);
SIM.borrowGear(a);
assert.ok(a.h2 !== SIM.SANTA && a.h2 !== TRAPPER && a.h2 >= 0 && a.h2 < SIM.HERO_COUNT, 'random, not yours');
run(s, SIM.BORROW_STEPS + 2);
assert.deepEqual([a.bgw, a.h2], [0, SIM.SANTA], 'unused: gone after its time');
SIM.borrowGear(a);
SIM.spawn(a);
assert.deepEqual([a.bgw, a.h2], [0, SIM.SANTA], 'lost with a life');
// A two-press gear keeps the slot till its second press is done.
[s, a] = match(TRAPPER);
onMain(a);
SIM.borrowGear(a, SIM.NINJA);
press(a, KEY.SKILL2);
assert.ok(a.st > 0 && a.h2 === SIM.NINJA, 'the log out, still on L');
press(a, KEY.SKILL2);
movePlayer(a, 0);
assert.equal(a.bgw, 0, 'swapped back, given back');
// Your own log out on K doesn't hold a used borrowed gear on L.
[s, a] = match(SIM.NINJA);
Object.assign(a, { h2: SIM.SANTA });
onMain(a);
press(a, KEY.SKILL);
SIM.borrowGear(a, SIM.BOURBON);
press(a, KEY.SKILL2);
movePlayer(a, 0);
assert.ok(a.st > 0 && a.bgw === 0 && a.h2 === SIM.SANTA, 'given back with K\'s log still out');
// A new pick while holding one: the pick stays, not the old L.
[s, a] = match(TRAPPER);
SIM.borrowGear(a);
SIM.startPick(s);
SIM.setHero(s, a.id, SIM.NINJA, SIM.MAE);
SIM.spawn(a);
assert.deepEqual([a.hero, a.h2, a.bgw], [SIM.NINJA, SIM.secondOf(SIM.NINJA), 0], 'the new pick stays');

// Adrenaline (Dec 14, Adrian): no wait on the dash while it lasts.
[s, a] = match(TRAPPER);
onMain(a);
applyItem(s, a, item('adren'));
let dashes = 0;
for (let i = 0; i < 60; i++) if (movePlayer(a, i % 2 ? KEY.DASH : 0) & DID.DASH) dashes++;
assert.ok(dashes >= 5, `dashes back to back, got ${dashes}`);

// The Crescent goes out, turns and comes back through the same body.
[s, a, b] = match(SNIPER, BOURBON);
onMain(a, 300);
onMain(b, 420);
Object.assign(b, { lives: 9 });
a.f = 1;
a.gun = SIM.CRESCENT;
a.ammo = 4;
let hitsOnB = 0;
for (let i = 0; i < 90; i++) {
  s.fx = [];
  step(s, shooter(0));
  a.gun = 0;
  hitsOnB += s.fx.filter((f) => f.k === 'hit' && f.id === 1).length;
  Object.assign(b, { x: 420, vx: 0, y: PLATFORMS[0].y, vy: 0, g: true, i: 0 });
  if (i === 0) a.c = 999;
}
assert.equal(hitsOnB, 2, 'once out, once back');

// Drops: 15 to 20 s apart, and a drop knows its floor and says when it lands and when it breaks up.
[s, a] = match(SNIPER);
dropCrate(s, item('rifle'));
assert.ok(Number.isFinite(s.crates[0].fy));
let dropLanded = false;
let dropGone = false;
for (let i = 0; i < 2000 && !dropGone; i++) {
  s.fx = [];
  step(s, none);
  dropLanded ||= s.fx.some((f) => f.k === 'dropland');
  dropGone = s.fx.some((f) => f.k === 'dropgone');
}
assert.ok(dropLanded && dropGone, 'lands, then breaks up unclaimed');

// Shield: stops 2 hits then pops; it also runs out after 10 s.
[s, a, b] = match(SNIPER, TRAPPER);
onMain(a, 400);
onMain(b, 450);
a.f = 1;
applyItem(s, b, item('shield'));
const shieldHit = () => {
  s.bullets.push({ id: 901, x: 420, y: b.y - 18, vx: 18, vy: 0, o: 0, t: 5, k: 17, g: PISTOL });
  run(s, 1);
};
shieldHit();
assert.equal(b.sh, 1);
assert.ok(Math.abs(b.vx) < 1);
onMain(b, 450);
shieldHit();
assert.equal(b.sh, 0);
assert.ok(Math.abs(b.vx) < 1);
onMain(b, 450);
shieldHit();
assert.ok(b.vx > 5, 'third hit lands');
[s, a] = match(SNIPER);
onMain(a);
applyItem(s, a, item('shield'));
for (let i = 0; i < 300; i++) {
  Object.assign(a, { vy: 0, y: PLATFORMS[0].y });
  movePlayer(a, 0);
}
assert.equal(a.sh, 0);

// Heavy boots halve a hit.
const hitWith = (id) => {
  const [g, x, y] = match(SNIPER, TRAPPER);
  onMain(x, 400);
  onMain(y, 450);
  if (id) applyItem(g, y, item(id));
  g.bullets.push({ id: 902, x: 420, y: y.y - 18, vx: 18, vy: 0, o: 0, t: 5, k: 20, g: PISTOL });
  run(g, 1);
  return y.vx;
};
const plain = hitWith();
const heavy = hitWith('heavy');
assert.ok(heavy < plain * 0.7, `heavy ${heavy} vs ${plain}`);

// Extra life adds one and the HUD isn't capped by it.
[s, a] = match(SNIPER);
applyItem(s, a, item('life'));
assert.equal(a.lives, LIVES + 1);

// Rocket boots: a third jump, for 15 s.
[s, a] = match(SNIPER);
onMain(a);
applyItem(s, a, item('boots'));
assert.equal(a.rb, 450);
onMain(a);
a.j = 3;
for (let i = 0; i < 6; i++) movePlayer(a, i % 2 ? 0 : KEY.JUMP);
assert.equal(a.j, 0, 'three jumps used');

// Golden bullets push twice as hard; a giant's bullets harder too, and a giant is a bigger target.
const pushed = (id) => {
  const [g, x, y] = match(SNIPER, TRAPPER);
  onMain(x, 400);
  onMain(y, 460);
  x.f = 1;
  if (id) applyItem(g, x, item(id));
  run(g, 4, shooter(0));
  return y.vx;
};
const base = pushed();
assert.ok(pushed('golden') > base * 1.7, 'golden bullets');
assert.ok(pushed('giant') > base * 1.3, 'giant bullets');

// Low gravity floats everyone in the room, and only for a while.
[s, a, b] = match(SNIPER, TRAPPER);
applyItem(s, a, item('lowg'));
assert.equal(b.lg, a.lg);
onMain(a);
movePlayer(a, KEY.JUMP);
const floatRise = a.vy;
[s, b] = match(SNIPER);
onMain(b);
movePlayer(b, KEY.JUMP);
assert.equal(b.lg, 0);
for (let i = 0; i < 4; i++) {
  movePlayer(a, 0);
  movePlayer(b, 0);
}
assert.ok(a.y < b.y, 'floats higher');
assert.ok(floatRise < 0);

// Crates fall slowly, land on a platform, and go to whoever touches them.
[s, a] = match(SNIPER);
Object.assign(a, { x: 2000, y: 0, i: 1e9 });
const held = () => Object.assign(a, { x: 300, y: -500, vx: 0, vy: 0 });
dropCrate(s, item('rifle'));
held();
const crate = s.crates[0];
const startY = crate.y;
for (let i = 0; i < 30; i++) {
  run(s, 1);
  held();
}
assert.ok(crate.y - startY < 60, `falls under 60 px a second, got ${crate.y - startY}`);
for (let i = 0; i < 400 && !crate.g; i++) {
  run(s, 1);
  held();
}
assert.ok(crate.g, 'landed on a platform');
assert.equal(s.crates.length, 1);
Object.assign(a, { x: crate.x, y: crate.y, vy: 0, g: true });
run(s, 1);
assert.equal(a.gun, RIFLE);
assert.equal(s.crates.length, 0);
assert.ok(s.fx.some((f) => f.k === 'pickup'));

// Crates keep coming on their own, at least 15 s apart, and never more than 2 at once.
[s, a] = match(SNIPER);
s.drop = 1;
Object.assign(a, { x: 300, y: -500, i: 1e9 });
let lastDrop = -1;
let seenCrates = 0;
const gaps = [];
for (let i = 0; i < 2400; i++) {
  a.y = -500;
  a.vy = 0;
  const before = s.nextId;
  run(s, 1);
  if (s.nextId > before) {
    if (lastDrop >= 0) gaps.push(i - lastDrop);
    lastDrop = i;
    seenCrates++;
  }
  assert.ok(s.crates.length <= 2);
}
assert.ok(seenCrates >= 2, `crates arrived, got ${seenCrates}`);
assert.ok(
  gaps.every((g) => g >= DROP_MIN),
  `at least 15 s apart, got ${gaps}`,
);

// Meteors are endgame only: never early, never while everyone has lives to spare.
[s, a, b] = match(SNIPER, TRAPPER);
assert.equal(isEndgame(s), false);
const rolls = (g) => {
  const seen = new Set();
  for (let r = 0; r <= 1; r += 0.001) seen.add(ITEMS[chooseItem(g, r)].id);
  return seen;
};
assert.ok(!rolls(s).has('meteor'), 'not at the start');
s.round = 1e5;
assert.ok(!rolls(s).has('meteor'), 'not while nobody is on their last life');
b.lives = 1;
s.round = 100;
assert.ok(!rolls(s).has('meteor'), 'not early, even on a last life');
s.round = 1e5;
assert.equal(isEndgame(s), true);
assert.ok(rolls(s).has('meteor'), 'possible at the end');
const total = ITEMS.reduce((sum, it) => sum + it.w, 0);
assert.ok(ITEMS[item('meteor')].w / total < 0.02, 'and rare even then');
applyItem(s, a, item('meteor'));
Object.assign(onMain(a), { i: 1e9 });
Object.assign(onMain(b), { i: 1e9 });
run(s, 30);
assert.ok(s.rocks.length > 0, 'rocks are falling');

// Joystick: dead in the middle, running doesn't jump, a firm push up does.
assert.equal(stickKeys(0.1, -0.1), 0);
assert.equal(stickKeys(-1, 0), KEY.LEFT);
assert.equal(stickKeys(0.9, -0.3), KEY.RIGHT);
assert.equal(stickKeys(0.7, -0.7), KEY.RIGHT | KEY.JUMP);
assert.equal(stickKeys(0, 1), KEY.DOWN);

// 4-way pad: each arm is one direction, and a thumb between two presses both.
assert.equal(padKeys(0, 0), 0);
assert.equal(padKeys(0, -1), KEY.JUMP);
assert.equal(padKeys(0, 1), KEY.DOWN);
assert.equal(padKeys(-1, 0), KEY.LEFT);
assert.equal(padKeys(1, 0), KEY.RIGHT);
assert.equal(padKeys(0.7, -0.7), KEY.RIGHT | KEY.JUMP);
assert.equal(padKeys(-0.25, 0), KEY.LEFT, 'the inner edge of an arrow works');
assert.equal(padKeys(-0.65, 0.3), KEY.LEFT, 'a thumb off-centre on one arrow presses only that arrow');
assert.equal(padKeys(0.1, 0.1), 0, 'the very middle does nothing');

// Every gun but the sniper pushes harder than it used to.
assert.equal(GUNS[SNIPER_GUN].knock, 34);
assert.equal(GUNS[PISTOL].knock, 21);
assert.ok(GUNS[RIFLE].knock > 13 && GUNS[SHOTGUN].knock > 11 && GUNS[ROCKET].knock > 32 && GUNS[MINIGUN].knock > 6 && GUNS[FLAME].knock > 4 && GUNS[LASER].knock > 24);

// Poacher's trap catches from about 67 px away.
[s, a, b] = match(POACHER, SNIPER);
onMain(a, 300);
onMain(b, 440);
s.traps.push({ id: 990, x: 400, y: PLATFORMS[0].y, vx: 0, vy: 0, o: 0, t: 100, g: true });
run(s, 1);
assert.equal(b.tr, TRAP_STEPS, 'caught at 40 px');
[s, a, b] = match(POACHER, SNIPER);
onMain(a, 300);
onMain(b, 480);
s.traps.push({ id: 991, x: 400, y: PLATFORMS[0].y, vx: 0, vy: 0, o: 0, t: 100, g: true });
run(s, 1);
assert.equal(b.tr, 0, 'safe at 80 px');

// Clones fire weak real bullets at a level enemy, and those bullets belong to their owner.
[s, a, b] = match(ILLUSIONIST, SNIPER);
onMain(a, 400);
onMain(b, 600);
run(s, 1, skill(0));
for (const c of s.clones) Object.assign(c, { sh: 1, y: PLATFORMS[0].y, g: true, x: 480, w: 99, d: 0 });
run(s, 2);
assert.equal(s.bullets.length, 2, 'both clones fired');
assert.ok(s.bullets.every((n) => n.o === 0 && n.vx > 0 && n.k < GUNS[PISTOL].knock * 0.3), 'weak shots at the enemy');
for (let i = 0; i < 12; i++) {
  Object.assign(b, { y: PLATFORMS[0].y, vy: 0, g: true });
  run(s, 1);
}
assert.ok(b.vx !== 0 || b.x !== 600, 'and they really nudge you');

// Sprinter: the boost comes with a 5-shot beam gun, stronger than the pistol, weaker than the sniper.
[s, a, b] = match(SPRINTER, SNIPER);
onMain(a, 300);
onMain(b, 500);
a.f = 1;
press(a);
assert.equal(a.gun, ARC);
assert.equal(a.ammo, 5);
assert.ok(GUNS[ARC].knock > GUNS[PISTOL].knock && GUNS[ARC].knock < GUNS[SNIPER_GUN].knock);
a.c = 0;
run(s, 1, shooter(0));
assert.ok(b.vx > 20, `the beam hit from 200 px away, got ${b.vx}`);
assert.equal(a.ammo, 4);

// Rime: a slow storm rolls forward for 4 s and throws back whoever it reaches, again and again.
[s, a, b] = match(RIME, SNIPER);
onMain(a, 300);
onMain(b, 480);
a.f = 1;
run(s, 1, skill(0));
assert.equal(s.storms.length, 1);
assert.equal(a.cd, SKILL_CD[RIME]);
const stormStart = s.storms[0].x;
run(s, 10);
assert.ok(s.storms[0].x - stormStart < 50, 'it rolls slowly');
s.storms[0].x = 440;
const nudged = b.vx;
Object.assign(b, { x: 480, y: PLATFORMS[0].y, vy: 0, g: true, i: 0 });
run(s, 1);
assert.ok(b.vx > nudged + 5, `pushed away from the storm, got ${b.vx}`);
assert.ok(b.ck > 0, 'and not again until a short while later');
assert.equal(a.vx, 0, 'its owner is safe');
run(s, 130);
assert.equal(s.storms.length, 0, 'gone after 4 s');

// Tether: zips to the nearest enemy from anywhere, lands beside them, and slows them for 1 s.
[s, a, b] = match(TETHER, SNIPER);
onMain(a, 300);
Object.assign(b, { x: 650, y: PLATFORMS[6].y, vx: 0, vy: 0, g: true, i: 0, j: 2 });
a.f = -1;
run(s, 1, skill(0));
assert.equal(s.zips.length, 1);
assert.equal(a.cd, SKILL_CD[TETHER]);
for (let i = 0; i < 30 && s.zips.length; i++) run(s, 1);
assert.equal(s.zips.length, 0);
assert.ok(Math.abs(a.x - b.x) <= 30 && Math.abs(a.y - b.y) < 2, `zipped to the enemy, ${a.x},${a.y} vs ${b.x},${b.y}`);
assert.equal(a.zp, 0);
assert.ok(b.tr > 0 && b.tr <= 30, `target slowed for 1 s, got ${b.tr}`);
assert.ok(a.f === Math.sign(b.x - a.x), 'facing them on arrival');
// Alone in a room, the press costs nothing.
[s, a] = match(TETHER);
onMain(a, 300);
run(s, 1, skill(0));
assert.equal(a.cd, 0);
assert.equal(a.zp, 0);
// A clone can fool it.
[s, a, b] = match(TETHER, ILLUSIONIST);
onMain(a, 300);
onMain(b, 680);
s.clones.push({ id: 992, o: 1, h: ILLUSIONIST, gun: 0, x: 400, y: PLATFORMS[0].y, vx: 0, vy: 0, g: true, f: 1, d: 0, w: 99, t: 90, sh: 99, aim: 0 });
run(s, 1, skill(0));
for (let i = 0; i < 30 && s.zips.length; i++) run(s, 1);
assert.ok(a.x < 500, 'went for the nearer clone');
assert.equal(s.clones.length, 0, 'and popped it');

// Shade: invisible for 6 s. Firing ends it, and that one shot hits like a sniper's.
[s, a, b] = match(SHADE, SNIPER);
onMain(a, 300);
onMain(b, 420);
a.f = 1;
run(s, 1, skill(0));
assert.equal(a.iv, VANISH_STEPS);
assert.equal(a.cd, SKILL_CD[SHADE]);
run(s, 10);
assert.ok(a.iv > 0 && a.iv < VANISH_STEPS);
a.c = 0;
// A sniper bullet covers this gap in one step, so he can't be hit or it would be gone before we look.
b.i = 30;
run(s, 1, shooter(0));
assert.equal(a.iv, 0, 'firing shows her');
assert.equal(s.bullets[0].g, SIM.SNUFF, 'a snuff bolt from hiding');
assert.equal(s.bullets[0].k, SIM.TUNE[SHADE].knock[0]);
assert.equal(a.eb, 0);
a.c = 0;
run(s, 8);
s.bullets.length = 0;
run(s, 1, shooter(0));
assert.equal(s.bullets[0].g, PISTOL, 'only the first shot is enhanced');
// Invisible she can't be chased: not by a dog, not by a zip.
[s, a, b] = match(SHADE, HANDLER);
onMain(a, 400);
onMain(b, 300);
a.iv = 100;
s.dogs.push({ id: 993, o: 1, x: 350, y: PLATFORMS[0].y, vx: 0, vy: 0, g: true, f: 1, t: 100, hp: 5, c: 0 });
run(s, 5);
assert.equal(s.dogs[0].vx, 0, 'the dog has nobody to chase');
const hiddenAt = a.x;
const bullet = { id: 994, x: hiddenAt - 30, y: a.y - 18, vx: 18, vy: 0, o: 1, t: 5, k: 17, g: PISTOL };
s.bullets.push(bullet);
run(s, 2);
assert.ok(a.vx > 5, 'but a bullet still hits her');
assert.ok(a.iv > 0, 'and being hit does not show her');
// When the 6 s run out, the enhanced shot goes with them.
Object.assign(a, { iv: 1 });
movePlayer(a, 0);
assert.equal(a.iv, 0);
assert.equal(a.eb, 0);

// Jumps and landings are announced, for the dust and the double jump ring.
[s, a] = match(SNIPER);
onMain(a);
assert.ok(movePlayer(a, KEY.JUMP) & DID.JUMP);
movePlayer(a, 0);
assert.ok(movePlayer(a, KEY.JUMP) & DID.JUMP2);
let landed = 0;
for (let i = 0; i < 80 && !a.g; i++) landed |= movePlayer(a, 0);
assert.ok(landed & DID.LAND, 'a real fall lands with dust');
assert.equal(movePlayer(a, 0) & DID.LAND, 0, 'standing still does not');

// KOs: whoever hit you last, within 5 s, gets the credit. The results screen shows real numbers.
[s, a, b] = match(SNIPER, TRAPPER);
onMain(a, 400);
onMain(b, 450);
s.bullets.push({ id: 995, x: 420, y: b.y - 18, vx: 18, vy: 0, o: 0, t: 5, k: 17, g: PISTOL });
run(s, 1);
assert.equal(a.hits, 1);
assert.equal(b.lh, 0);
b.x = 2000;
run(s, 1);
assert.equal(a.kos, 1);
assert.equal(b.falls, 1);
assert.ok(s.fx.some((f) => f.k === 'ko' && f.by === 0));
assert.equal(b.lh, null, 'a respawn clears who hit you');
b.x = 2000;
run(s, 1);
assert.equal(a.kos, 1, 'a fall nobody caused gives nobody a KO');
assert.equal(b.falls, 2);
assert.ok(s.fx.some((f) => f.k === 'ko' && f.by === null));
b.lh = 0;
b.lt = 1;
run(s, 2);
b.x = 2000;
run(s, 1);
assert.equal(a.kos, 1, 'an old hit no longer counts');
startRound(s);
assert.equal(a.kos + a.hits + b.falls, 0, 'a new round starts clean');

// Maps: every platform reachable from the one below, with a spawn over a platform.
assert.equal(MAPS.length, 25, 'the 18th is Ken’s Rise (Nov 21), the 19th the Kill Pit (Nov 24), the 20th Bourbon’s Hall (Nov 26), on old floors on purpose; the 21st Area 1’s brute’s Broken Bridge (Nov 26); the 22nd The Bell Loft, PvP (Dec 14); the 23rd Seedea’s Tide Steps (Dec 13); the 24th the event’s Rose Window (Dec 14); the 25th Mae and Kalpe’s Storm Keep, 2.5D and in PvP (Dec 15)');
assert.equal(PVP_MAPS, 5);
// Dec 15 (Adrian): PvP is every 2.5D arena but William's; the five flat ones and every other flat map are out.
{
  const named = (n) => MAPS.findIndex((m) => m.name === n);
  assert.deepEqual(
    PVP_LIST,
    ['Harry’s Grotto', 'The Hush', 'The Five Eaves', 'The Gorge Rig', 'The Vault', 'Ken’s Rise', 'The Kill Pit', 'Bourbon’s Hall', 'The Bell Loft', 'The Tide Steps', 'The Storm Keep'].map(named),
  );
  assert.ok(PVP_LIST.includes(BELL_LOFT));
  for (let m = 0; m < PVP_MAPS; m++) assert.ok(!PVP_LIST.includes(m), `${MAPS[m].name}: flat, out of PvP`);
  for (const n of ['Hunter’s Hollow', 'Bourbon’s Grove', 'The Broken Ridge', 'The Vow', 'The Broken Bridge']) assert.ok(!PVP_LIST.includes(named(n)), `${n}: flat, out of PvP`);
  for (const n of ['The Workbench', 'The Mech Bay']) assert.ok(!PVP_LIST.includes(named(n)), `${n}: William’s, out of PvP`);
  assert.ok(!PVP_LIST.includes(named('The Speakeasy')), 'The Speakeasy: campaign only');
  for (const m of PVP_LIST) {
    assert.ok(m >= 0 && !MAPS[m].event && !MAPS[m].w, `${MAPS[m]?.name}: a PvP map is a plain arena`);
    assert.equal(new Set(MAPS[m].spawn).size, 4, `${MAPS[m].name}: four players come in on four spots`);
  }
}
assert.deepEqual(MAPS[BELL_LOFT].platforms, MAPS[1].platforms, 'the Bell Loft keeps Greenwood’s floors (Adrian, Dec 14)');
assert.deepEqual(MAPS[BELL_LOFT].spawn, MAPS[1].spawn);
for (const map of MAPS) {
  for (const x of map.spawn) assert.ok(map.platforms.some((pl) => x > pl.x && x < pl.x + pl.w), `${map.name}: spawn at ${x} has a floor`);
  const lowest = Math.max(...map.platforms.map((pl) => pl.y));
  for (const pl of map.platforms) {
    assert.ok(pl.y + 40 < 492, `${map.name} clears the hazard`);
    if (pl.y === lowest) continue;
    const near = map.platforms.some((o) => o.y > pl.y && o.y - pl.y <= 150 && o.x < pl.x + pl.w + 130 && o.x + o.w > pl.x - 130);
    assert.ok(near, `${map.name}: platform at ${pl.x},${pl.y} can't be reached`);
  }
}

function useMap0() {
  [s, a] = match(SNIPER);
}

// Holding Down never ends in the hazard, on any map.
for (let m = 0; m < MAPS.length; m++) {
  [s, a] = match(SNIPER);
  s.choice = m;
  startRound(s);
  assert.equal(s.map, m);
  for (const pl of MAPS[m].platforms) {
    for (const x of [pl.x + 5, pl.x + pl.w / 2, pl.x + pl.w - 5]) {
      // Already holding Down: only a fresh press may drop through a free platform.
      Object.assign(a, { x, y: pl.y, vx: 0, vy: 0, g: true, j: 2, i: 0, c: 0, b: KEY.DOWN });
      for (let i = 0; i < 90; i++) movePlayer(a, KEY.DOWN);
      assert.equal(a.g, true, `${MAPS[m].name}: fell from ${pl.x},${pl.y} at x ${x}`);
    }
  }
}

// A room defaults to a random map, each round. Only the host can choose, and it passes on when they leave.
s = newGame();
a = addPlayer(s, 0);
b = addPlayer(s, 1);
assert.equal(s.host, 0);
assert.equal(s.choice, null);
const seen = new Set();
for (let i = 0; i < 80; i++) {
  startRound(s);
  seen.add(s.map);
}
assert.equal(seen.size, PVP_LIST.length, 'random covers every PvP map, and never a campaign one');
for (const m of seen) assert.ok(PVP_LIST.includes(m));
chooseMap(s, 0, MAPS.length);
assert.equal(s.choice, null, 'no map past the last');
chooseMap(s, 0, 0);
assert.equal(s.choice, null, 'a flat map is no host pick (Dec 15)');
chooseMap(s, 0, MAPS.findIndex((m) => m.name === 'The Workbench'));
assert.equal(s.choice, null, 'nor William’s (Dec 15)');
const P0 = PVP_LIST[0];
chooseMap(s, 0, null);
s.pick = 100;
chooseMap(s, 1, P0);
assert.equal(s.choice, null, 'only the host');
chooseMap(s, 0, P0);
assert.equal(s.choice, P0);
assert.equal(s.map, P0);
for (const bad of [MAPS.length, -1, 1.5, String(P0), {}, 2]) {
  chooseMap(s, 0, bad);
  assert.equal(s.choice, P0, 'a bad map is ignored');
}
startRound(s);
assert.equal(s.map, P0);
chooseMap(s, 0, null);
assert.equal(s.choice, null, 'back to random');
removePlayer(s, 0);
assert.equal(s.host, 1);
removePlayer(s, 1);
assert.equal(s.host, null);
// Alone, changing the map restarts at once.
[s, a] = match(SNIPER);
chooseMap(s, 0, BELL_LOFT);
assert.equal(s.map, BELL_LOFT);
assert.equal(PLATFORMS, MAPS[BELL_LOFT].platforms);
useMap0();

// Rooms sharing one process can't mix up their maps.
const roomA = newGame();
const roomB = newGame();
const pa = addPlayer(roomA, 0);
const pb = addPlayer(roomB, 0);
Object.assign(roomA, { choice: 1 });
Object.assign(roomB, { choice: 2 });
pa.hero = pb.hero = SNIPER;
startRound(roomA);
startRound(roomB);
for (let i = 0; i < 40; i++) {
  step(roomA, none);
  step(roomB, none);
}
assert.ok(MAPS[1].platforms.some((pl) => pl.y === pa.y), `room A landed on its own map, y ${pa.y}`);
assert.ok(MAPS[2].platforms.some((pl) => pl.y === pb.y), `room B landed on its own map, y ${pb.y}`);

// The snapshot carries the map and everything new.
const snap = snapshotOf(roomA);
assert.equal(snap.m, 1);
for (const key of ['sm', 'zs', 'cl', 'tp', 'hk', 'dg', 'wl', 'ch', 'h']) assert.ok(key in snap, key);

// Greenwood's second row lets a fresh Down drop through, even where nothing is below it.
[s, a] = match(SNIPER);
s.choice = 1;
startRound(s);
useMap(1);
const freeRow = MAPS[1].platforms.find((pl) => pl.free);
assert.equal(freeRow.y, 195);
Object.assign(a, { x: 480, y: 195, vx: 0, vy: 0, g: true, j: 2, i: 0, c: 0, b: 0 });
for (let i = 0; i < 3; i++) movePlayer(a, KEY.DOWN);
assert.ok(a.y > 195 && !a.g, `dropped, y ${a.y}`);
useMap(0);

// Ninja: swapping back gives 3 shurikens, harder than a pistol, softer than a sniper, easier to land.
[s, a, b] = match(NINJA, SNIPER);
onMain(a, 300);
press(a);
press(a);
assert.equal(a.gun, SHURIKEN);
assert.equal(a.ammo, 3);
assert.ok(GUNS[SHURIKEN].knock > GUNS[PISTOL].knock && GUNS[SHURIKEN].knock < GUNS[SNIPER_GUN].knock);
onMain(b, 500);
s.bullets.push({ id: 900, x: 480, y: b.y - 55, vx: 20, vy: 0, o: 0, t: 5, k: 28, g: SHURIKEN });
run(s, 1);
assert.ok(b.vx > 0, 'a shuriken at the top of the head connects');
onMain(b, 500);
s.bullets.push({ id: 901, x: 480, y: b.y - 60, vx: 20, vy: 0, o: 0, t: 5, k: 21, g: PISTOL });
run(s, 1);
assert.ok(b.vx <= 0, 'a pistol bullet just higher misses');

// A shot through the hat counts (Adrian, Nov 29); clean over it misses.
for (const [over, hit] of [[54, true], [60, false]]) {
  [s, a, b] = match(SNIPER, SNIPER);
  onMain(b, 500);
  s.bullets.push({ id: 902, x: 480, y: b.y - over, vx: 20, vy: 0, o: 0, t: 5, k: 21, g: PISTOL });
  run(s, 1);
  assert.equal(b.vx > 0, hit, `a pistol bullet ${over} up`);
}

// Sniper: the scope timer starts with the rifle.
[s, a] = match(SNIPER);
press(a);
assert.ok(a.sc > SCOPE_STEPS - 3 && a.gun === SNIPER_GUN);

// Trapper's picture changes for a moment after the throw.
[s, a] = match(TRAPPER);
press(a);
assert.ok(a.sk > 0);

// Poacher: held still first, then slowed.
[s, a, b] = match(POACHER, SNIPER);
onMain(a, 300);
onMain(b, 440);
s.traps.push({ id: 992, x: 400, y: PLATFORMS[0].y, vx: 0, vy: 0, o: 0, t: 100, g: true });
run(s, 1);
assert.equal(b.jw, TRAP_HOLD);
assert.equal(b.tr, TRAP_STEPS);
onMain(b, 440);
b.jw = 10;
const heldAt = b.x;
for (let i = 0; i < 8; i++) movePlayer(b, KEY.RIGHT);
assert.equal(b.x, heldAt, "can't walk while held");
// Area 8 (`trapHold`): held exactly that long, no slow after, even from a tough boss.
[s, a, b] = match(POACHER, SNIPER);
s.trapHold = Math.round(1.5 * STEPS_PER_SEC);
a.tough = true;
onMain(a, 300);
onMain(b, 440);
s.traps.push({ id: 993, x: 400, y: PLATFORMS[0].y, vx: 0, vy: 0, o: 0, t: 100, g: true });
run(s, 1);
assert.equal(b.jw, s.trapHold, 'Area 8 holds 1.5 s');
assert.ok(b.tr <= s.trapHold && !(b.ls > 0), 'and nothing after');

// Dusk: the ink landing gives its owner the speed boost, and the target stays blinded.
[s, a, b] = match(DUSK, SNIPER);
onMain(a, 300);
onMain(b, 380);
a.f = 1;
run(s, 1, skill(0));
for (let i = 0; i < 8 && !b.bl; i++) run(s, 1);
assert.ok(b.bl > 0, 'target blinded');
assert.ok(a.gh > GHOST_STEPS - 10, 'owner boosted');
[s, a] = match(SNIPER);
const baseRun = topSpeed(a);
[s, a] = match(DUSK);
a.gh = 100;
assert.ok(topSpeed(a) > baseRun * 1.5, 'a high boost');

// Shifter runs a little faster while small.
[s, a] = match(SHIFTER);
a.sm = 100;
const smallRun = topSpeed(a);
assert.ok(smallRun > baseRun && smallRun < baseRun * 1.4, `a small boost, ${smallRun}`);

// Rime: the whiteout slows very hard, on top of the throw.
[s, a, b] = match(RIME, SNIPER);
onMain(a, 300);
onMain(b, 380);
a.f = 1;
run(s, 1, skill(0));
for (let i = 0; i < 8 && !b.fz; i++) run(s, 1);
assert.ok(b.fz > FREEZE_STEPS - 10, 'frozen');
[s, a] = match(SNIPER);
a.fz = 100;
assert.ok(topSpeed(a) < baseRun * 0.25, 'very hard slow');

{
let c;

// ---------- Seedea, Cassio, Dextar, VI and the two new maps ----------
const onMap = (s, m) => {
  s.choice = m;
  startRound(s);
  s.drop = 1e9;
};

// Seedea's Bubble Lift (Dec 13): a pad on the floor ahead for 7 s. Shots pass it. She rides its column up; a foe whose feet touch it
// is sealed in a bubble, helpless and rising, still pushed by hits, until it pops; then a moment before it can take them again.
[s, a, b] = match(SEEDEA, SNIPER);
assert.equal(SKILL_CD[SEEDEA], 20 * STEPS_PER_SEC);
onMain(a, 300);
onMain(b, 560);
a.f = 1;
b.f = -1;
run(s, 1, skill(0));
assert.equal(s.falls.length, 1);
assert.equal(s.falls[0].t, FALL_STEPS - 1);
assert.ok(s.falls[0].x > a.x, 'it goes down in front of her');
assert.equal(s.falls[0].y, PLATFORMS[0].y, 'on her floor');
assert.equal(a.cd, SKILL_CD[SEEDEA]);
const padX = s.falls[0].x;
for (let i = 0; i < 30; i++) step(s, shooter(1));
assert.ok(a.x < 300 - 5, `an enemy's shots pass the lift and reach her, x ${a.x}`);
run(s, FALL_STEPS);
assert.equal(s.falls.length, 0, 'gone after 7 s');

// A foe on the pad: sealed, rising, no keys work; a shot carries the bubble; it pops; then the pad lets them be.
[s, a, b] = match(SEEDEA, SNIPER);
onMain(a, 300);
a.f = 1;
run(s, 1, skill(0));
onMain(b, s.falls[0].x + 4);
b.f = -1;
const padY = b.y;
run(s, 1);
assert.ok(b.bb > 0, 'sealed in a bubble');
assert.equal(b.x, s.falls[0].x, 'drawn to the middle of the pad');
run(s, 10, (who) => (who === 1 ? KEY.RIGHT | KEY.JUMP | KEY.SHOOT | KEY.DASH : 0));
assert.ok(b.y < padY - 10 && !b.g, `floating up, y ${b.y}`);
assert.ok(Math.abs(b.x - s.falls[0].x) < 1 && b.ds === 0 && s.bullets.length === 0, 'helpless: no walking, dashing or shooting');
const inX = b.x;
Object.assign(a, { x: b.x - 60, y: b.y + 10, g: false, f: 1, c: 0 });
run(s, 1, shooter(0));
run(s, 18);
assert.ok(b.x - inX > 40, `a shot carries the bubble, moved ${b.x - inX}`);
assert.ok(padY - b.y < LIFT_H, 'it stays under the floor above');
run(s, BUBBLE_STEPS);
assert.equal(b.bb, 0, 'popped');
assert.ok(b.bi > 0, 'a moment before it can take them again');
onMain(b, s.falls[0].x);
run(s, 1);
assert.equal(b.bb, 0, 'not straight back in');
// Dashing over it isn't stepping on it.
[s, a, b] = match(SEEDEA, SNIPER);
onMain(a, 300);
a.f = 1;
run(s, 1, skill(0));
onMain(b, s.falls[0].x);
b.i = 5;
run(s, 1);
assert.equal(b.bb, 0, 'nothing takes you while you pass through things');

// Her own ride: up the column, let go near its top with a hop and a jump to steer.
[s, a, b] = match(SEEDEA, SNIPER);
onMain(a, 300);
onMain(b, 800);
a.f = 1;
run(s, 1, skill(0));
onMain(a, s.falls[0].x);
const fromY = a.y;
let top = a.y;
for (let i = 0; i < 40; i++) {
  step(s, none);
  top = Math.min(top, a.y);
}
assert.equal(a.bb, 0, 'she is never bubbled');
assert.ok(fromY - top > LIFT_H - 40, `she rides most of the column, rose ${fromY - top}`);
assert.ok(a.j >= 1, 'with a jump left');
// The browser predicts the same from the same inputs.
const ridden = { ...b, x: s.falls[0].x, y: s.falls[0].y, vx: 0, vy: 0, g: true, lu: 0, bb: 0, bi: 0, i: 0 };
const predicted = { ...ridden };
movePlayer(ridden, 0, [], s.falls);
movePlayer(predicted, 0, [], [...s.falls]);
assert.equal(ridden.y, predicted.y);
assert.ok(ridden.bb > 0, 'the shared movePlayer does the sealing');

// Cassio: on the bike for 8 s, much faster, and it costs the 25 s cooldown once.
[s, a, b] = match(CASSIO, SNIPER);
assert.equal(SKILL_CD[CASSIO], 25 * STEPS_PER_SEC);
onMain(a, 300);
onMain(b, 600);
b.gd = 1e6;
a.f = 1;
press(a);
assert.equal(a.bk, BIKE_STEPS - 1);
assert.equal(a.cd, SKILL_CD[CASSIO] - 1);
const walker = { ...a, bk: 0, x: 300, y: PLATFORMS[0].y, vx: 0, g: true };
const rider = { ...a, bk: 100, x: 300, y: PLATFORMS[0].y, vx: 0, g: true };
for (let i = 0; i < 20; i++) {
  movePlayer(walker, KEY.RIGHT);
  movePlayer(rider, KEY.RIGHT);
}
assert.ok(rider.x - 300 > (walker.x - 300) * 1.7, `the bike is a lot faster, ${rider.x - 300} against ${walker.x - 300}`);
// It runs out by itself after 8 s.
const parked = { ...a, bk: 2 };
movePlayer(parked, 0);
movePlayer(parked, 0);
assert.equal(parked.bk, 0);

// The second press doesn't wait for the cooldown. The bike flies flat, and whoever it hits is stunned 1.5 s, then slowed 1 s.
[s, a, b] = match(CASSIO, SNIPER);
onMain(a, 300);
onMain(b, 600);
a.f = 1;
b.f = -1;
run(s, 1, skill(0));
assert.ok(a.bk > 0);
run(s, 2);
run(s, 1, skill(0));
assert.equal(a.bk, 0, 'throwing it gets him off it');
assert.equal(s.bikes.length, 1);
const flyY = s.bikes[0].y;
s.fx = [];
for (let i = 0; i < 20 && s.bikes.length; i++) {
  step(s, none);
  assert.ok(!s.bikes.length || s.bikes[0].y === flyY, 'it flies level');
}
assert.equal(s.bikes.length, 0);
assert.ok(b.hk > BIKE_STUN - 15 && b.hk <= BIKE_STUN, `stunned, ${b.hk}`);
assert.equal(b.lh, 0, 'the KO would be his');
assert.equal(b.ss - b.hk, BIKE_SLOW, 'the slow outlasts the stun by 1 s');
const stunnedX = b.x;
run(s, 10, () => KEY.LEFT);
assert.ok(Math.abs(b.x - stunnedX) < 3, 'can\'t walk while stunned');
b.hk = 0;
const slowed = { ...b, ss: 10, x: 500, vx: 0, g: true, y: PLATFORMS[0].y };
const free = { ...slowed, ss: 0 };
for (let i = 0; i < 8; i++) {
  movePlayer(slowed, KEY.RIGHT);
  movePlayer(free, KEY.RIGHT);
}
assert.ok(slowed.x - 500 < (free.x - 500) * 0.65, 'then slowed');
// A guard stops the bike, and it pops a clone.
[s, a, b] = match(CASSIO, AQUILLES);
onMain(a, 300);
onMain(b, 600);
a.f = 1;
b.gd = 100;
a.bk = 50;
run(s, 1, skill(0));
run(s, 20);
assert.equal(b.hk, 0, 'the guard held');
assert.equal(s.bikes.length, 0);

// Dextar: a big knife, long reach. Hitting marks them for 5 s.
[s, a, b] = match(DEXTAR, SNIPER);
assert.equal(SKILL_CD[DEXTAR], 20 * STEPS_PER_SEC);
s.choice = 0;
onMain(a, 280);
onMain(b, 680);
a.f = 1;
b.f = 1;
run(s, 1, skill(0));
assert.equal(s.knives.length, 1);
assert.equal(a.cd, SKILL_CD[DEXTAR]);
run(s, 20);
assert.equal(s.knives.length, 0);
assert.equal(a.mk, 1);
assert.ok(a.mr > MARK_STEPS - 20 && a.mr <= MARK_STEPS);
assert.equal(b.vx, 0, 'the knife marks, it doesn\'t shove');
// A second press lands him behind them, stunned for 1.5 s, with the cooldown still running.
const cdBefore = a.cd;
Object.assign(b, { f: 1 });
run(s, 1, skill(0));
assert.equal(a.mr, 0);
assert.equal(a.mk, -1);
assert.ok(Math.abs(a.x - (b.x - 30)) < 8, `behind them, at ${a.x} with them at ${b.x}`);
assert.equal(a.y, b.y);
assert.equal(a.f, 1, 'facing their back');
assert.ok(b.hk >= BLINK_STUN - 1 && b.hk <= BLINK_STUN);
assert.equal(b.lh, 0);
assert.ok(a.cd < cdBefore, 'no second go on the cooldown');
assert.equal(a.cd > 0, true);

// Range: much longer than a pistol's reach of 720, right across the arena.
[s, a, b] = match(DEXTAR, SNIPER);
onMain(a, 40);
Object.assign(b, { x: 40 + 900, y: PLATFORMS[0].y, vy: 0, g: true, i: 0 });
a.y = b.y;
a.f = 1;
for (let i = 0; i < 35; i++) {
  a.y = b.y = PLATFORMS[0].y;
  a.vy = b.vy = 0;
  step(s, i ? none : skill(0));
}
assert.equal(a.mk, 1, 'reaches 900 away');

// The mark runs out after 5 s, and a press then costs a normal cooldown check.
[s, a, b] = match(DEXTAR, SNIPER);
onMain(a, 300);
onMain(b, 600);
a.f = 1;
run(s, 1, skill(0));
run(s, 15);
assert.equal(a.mk, 1);
run(s, MARK_STEPS);
assert.equal(a.mr, 0);
const xBefore = a.x;
run(s, 1, skill(0));
assert.equal(a.x, xBefore, 'no teleport once the mark has run out');
assert.equal(s.knives.length, 0, 'and no free knife on cooldown');

// The mark goes when they lose a life, and a guard stops the stun but not the teleport.
[s, a, b] = match(DEXTAR, SNIPER);
onMain(a, 300);
onMain(b, 600);
a.f = 1;
run(s, 1, skill(0));
run(s, 15);
assert.equal(a.mk, 1);
b.y = 5000;
run(s, 1);
assert.equal(a.mk, -1);
assert.equal(a.mr, 0);
[s, a, b] = match(DEXTAR, AQUILLES);
onMain(a, 300);
onMain(b, 600);
a.f = 1;
run(s, 1, skill(0));
run(s, 15);
assert.equal(a.mk, 1);
b.gd = 100;
run(s, 1, skill(0));
// Dec 14: he lands behind, where the guard doesn't cover, so the stun lands.
assert.ok(b.hk > 0, 'the guard is front only, the stun from behind lands');
assert.ok(Math.abs(a.x - b.x) < 40, 'he arrived');
// A guard stops the knife itself, so no mark.
[s, a, b] = match(DEXTAR, AQUILLES);
onMain(a, 300);
onMain(b, 600);
a.f = 1;
b.gd = 100;
run(s, 1, skill(0));
run(s, 15);
assert.equal(a.mk, -1);
// Seedea's lift doesn't stop it (Dec 13).
[s, a, b, c] = match(DEXTAR, SNIPER, SEEDEA);
onMain(a, 280);
onMain(b, 640);
onMain(c, 275);
a.f = 1;
s.falls.push({ id: 99, o: 2, x: 470, y: PLATFORMS[0].y, t: 100 });
run(s, 1, skill(0));
run(s, 20);
assert.equal(a.mk, 1, 'a knife flies past the lift');

// VI: a grenade that opens when it lands. Enemies in reach are dragged to the middle, up or down as well as across, and slowed 2 s.
[s, a, b, c] = match(VI, SNIPER, SNIPER);
assert.equal(SKILL_CD[VI], 20 * STEPS_PER_SEC);
onMain(a, 300);
onMain(b, 660);
c.y = 5000;
c.lives = 1;
run(s, 1);
a.f = 1;
run(s, 1, skill(0));
assert.equal(s.vacs.length, 1);
assert.equal(s.vacs[0].open, false);
let guard = 0;
while (!s.vacs[0].open && guard++ < 60) step(s, none);
assert.equal(s.vacs[0].open, true, 'it opens on the floor');
const v = s.vacs[0];
assert.equal(v.y, PLATFORMS[0].y);
assert.ok(v.x > a.x + 150, `thrown well ahead, ${v.x - a.x}`);
assert.ok(Math.abs(b.x - v.x) < VAC_RADIUS, 'b is in reach');
const farBefore = Math.abs(b.x - v.x);
run(s, 10);
assert.ok(Math.abs(b.x - v.x) < farBefore - 40, 'being dragged in');
assert.equal(b.lh, 0);
assert.ok(b.ss >= VAC_SLOW - 1, 'and slowed');
run(s, VAC_STEPS);
assert.equal(s.vacs.length, 0, 'it closes');
assert.ok(Math.abs(b.x - v.x) < 20, `ends in the middle, ${Math.abs(b.x - v.x)} away`);
assert.ok(b.ss > 0 && b.ss <= VAC_SLOW);
assert.ok(Math.abs(a.vx) < 1, 'its owner isn\'t pulled');

// Someone above it is dragged down, and someone outside its reach isn't touched at all.
[s, a, b] = match(VI, SNIPER);
onMain(a, 300);
s.vacs.push({ id: 90, o: 0, x: 400, y: PLATFORMS[0].y, vx: 0, vy: 0, t: 20, open: true, hit: [] });
Object.assign(b, { x: 420, y: 250, vx: 0, vy: 0, i: 0, g: false });
const yBefore = b.y;
run(s, 6);
assert.ok(b.y > yBefore + 20, 'vertical counts too');
[s, a, b] = match(VI, SNIPER);
onMain(a, 300);
onMain(b, 400 + VAC_RADIUS + 40 > 690 ? 680 : 400 + VAC_RADIUS + 40);
s.vacs.push({ id: 91, o: 0, x: 280, y: PLATFORMS[0].y, vx: 0, vy: 0, t: 20, open: true, hit: [] });
const outX = b.x;
run(s, 10);
assert.equal(b.x, outX, 'outside the reach');
assert.equal(b.ss, 0);
// A guard or a shield keeps you out of it, and a shield pays one hit for that.
[s, a, b] = match(VI, SNIPER);
onMain(a, 300);
onMain(b, 480);
b.sh = 2;
b.shT = 100;
s.vacs.push({ id: 92, o: 0, x: 360, y: PLATFORMS[0].y, vx: 0, vy: 0, t: 20, open: true, hit: [] });
const shieldX = b.x;
run(s, 10);
assert.equal(b.sh, 1);
assert.equal(b.x, shieldX);
// A throw off the map just falls and is gone.
[s, a, b] = match(VI, SNIPER);
Object.assign(a, { x: 900, y: 100, vx: 0, vy: 0, i: 0, f: 1, g: false });
run(s, 1, skill(0));
run(s, 70, () => 0);
assert.equal(s.vacs.length, 0);

// Mae: the umbrella is thrown, lands, and shoves every enemy who walks into it, every time.
[s, a, b] = match(MAE, SNIPER);
assert.equal(SKILL_CD[MAE], 20 * STEPS_PER_SEC);
onMain(a, 300);
onMain(b, 700);
a.f = 1;
run(s, 1, skill(0));
assert.equal(s.brollies.length, 1);
assert.equal(a.cd, SKILL_CD[MAE], 'the cooldown starts at the throw');
assert.ok(a.ub > BROLLY_STEPS - 2);
guard = 0;
while (!s.brollies[0].g && guard++ < 60) step(s, none);
const um = s.brollies[0];
assert.equal(um.g, true, 'it lands');
assert.equal(um.y, PLATFORMS[0].y);
assert.ok(um.x > a.x + 40, `thrown ahead, ${um.x - a.x}`);
Object.assign(b, { x: um.x + BROLLY_TOUCH - 4, vx: 0, vy: 0, i: 0, f: -1 });
run(s, 1);
assert.ok(b.vx > 10, `shoved away, ${b.vx}`);
assert.equal(b.lh, 0, 'Mae gets the credit');
Object.assign(b, { x: um.x + 10, y: um.y, vx: 0, vy: 0, g: true, ck: 0 });
run(s, 1);
assert.ok(b.vx > 10, 'and again on the next touch');
assert.equal(s.brollies.length, 1, 'it stays after shoving');
// The second press: she lands on it and takes it back, then spins 0.8 s unable to move, and only then gets 2 s of speed.
Object.assign(b, { x: 860, y: PLATFORMS[0].y, vx: 0, vy: 0, g: true });
onMain(a, 260);
run(s, 1, skill(0));
assert.equal(a.x, um.x);
assert.equal(a.y, um.y);
assert.equal(s.brollies.length, 0, 'she picked it up');
assert.equal(a.ub, 0);
assert.equal(a.sw, SPIN_STEPS);
assert.equal(a.sp, 0, 'no speed during the spin');
const spinX = a.x;
run(s, SPIN_STEPS - 2, (who) => (who ? 0 : KEY.RIGHT | KEY.JUMP | KEY.SHOOT | KEY.DASH));
assert.equal(a.x, spinX, 'stuck while spinning');
assert.equal(s.bullets.length, 0, 'no shooting while spinning');
assert.equal(a.dc, 0, 'no dash while spinning');
run(s, 2);
assert.equal(a.sw, 0);
assert.ok(a.sp >= RUSH_STEPS - 1, 'the full 2 s of speed after it');
run(s, 20, (who) => (who ? 0 : KEY.RIGHT));
assert.ok(a.x - spinX > 20 * 6.5, 'running faster than normal');
// She can be shoved mid-spin.
[s, a, b] = match(MAE, SNIPER);
onMain(a, 300);
onMain(b, 700);
s.brollies.push({ id: 80, o: 0, x: 420, y: PLATFORMS[0].y, vx: 0, vy: 0, g: true });
a.ub = 100;
run(s, 1, skill(0));
assert.ok(a.sw > 0);
push(s, a, 20, -6, 1);
assert.ok(a.vx > 10, 'a hit lands during the spin');
// The lava save: falling off the map, she can still reach a planted umbrella.
[s, a, b] = match(MAE, SNIPER);
onMain(b, 700);
s.brollies.push({ id: 81, o: 0, x: 420, y: PLATFORMS[0].y, vx: 0, vy: 0, g: true });
Object.assign(a, { x: -60, y: H + 40, vx: -4, vy: 10, g: false, ub: 100, i: 0 });
run(s, 1, skill(0));
assert.equal(a.x, 420, 'saved from the lava');
assert.equal(a.lives, LIVES);
// It's gone after 7 s, and a second press before it lands does nothing.
[s, a, b] = match(MAE, SNIPER);
onMain(a, 300);
onMain(b, 700);
a.f = 1;
run(s, 1, skill(0));
const throwX = a.x;
run(s, 1, skill(0));
assert.equal(a.x, throwX, 'no reaching it mid-air');
assert.equal(s.brollies.length, 1);
run(s, BROLLY_STEPS);
assert.equal(s.brollies.length, 0, 'gone after 7 s');
assert.equal(a.ub, 0);
// Losing a life takes it away. A throw off the map just falls and frees the button.
[s, a, b] = match(MAE, SNIPER);
onMain(b, 700);
s.brollies.push({ id: 82, o: 0, x: 420, y: PLATFORMS[0].y, vx: 0, vy: 0, g: true });
Object.assign(a, { ub: 100, y: 5000 });
run(s, 1);
assert.equal(s.brollies.length, 0);
assert.equal(a.ub, 0);
[s, a, b] = match(MAE, SNIPER);
Object.assign(a, { x: 900, y: 100, vx: 0, vy: 0, i: 0, f: 1, g: false });
run(s, 1, skill(0));
run(s, 70, () => 0);
assert.equal(s.brollies.length, 0);
assert.equal(a.ub, 0);

// Hero text and icons have to keep up with the list.
assert.equal(HERO_COUNT, 21);
assert.equal(SKILL_CD.length, HERO_COUNT);

// Hidden Dojo: 3 shots tear a paper screen, it stands again after 10 s, and only then does it stop bullets again.
[s, a, b] = match(SNIPER, SNIPER);
onMap(s, 4);
const paper = s.screens[0];
assert.equal(s.screens.length, 4);
assert.equal(paper.hp, SCREEN_HP);
Object.assign(a, { x: paper.x - 60, y: paper.y, vx: 0, vy: 0, g: true, i: 0, c: 0, f: 1, gun: PISTOL });
Object.assign(b, { x: paper.x + 60, y: paper.y, vx: 0, vy: 0, g: true, i: 0, c: 0, f: -1 });
for (let n = 0; n < SCREEN_HP; n++) {
  a.c = 0;
  run(s, 1, shooter(0));
  run(s, 8);
  assert.equal(paper.hp, SCREEN_HP - n - 1);
  assert.ok(Math.abs(b.vx) < 1, 'the shot stopped at the paper');
  Object.assign(a, { x: paper.x - 60, vx: 0 });
}
assert.equal(paper.hp, 0);
assert.ok(s.fx.some((f) => f.k === 'papertear'));
a.c = 0;
run(s, 1, shooter(0));
run(s, 8);
assert.ok(Math.abs(b.vx) > 5, `torn paper lets bullets through, vx ${b.vx}`);
Object.assign(b, { x: paper.x + 60, y: paper.y, vx: 0, vy: 0, g: true });
run(s, SCREEN_BACK + 2);
assert.equal(paper.hp, SCREEN_HP, 'patched up after 10 s');
const snap = snapshotOf(s);
assert.deepEqual(snap.sn, [SCREEN_HP, SCREEN_HP, SCREEN_HP, SCREEN_HP]);
// A blast tears it outright, and every round starts with them whole.
s.screens[1].hp = 2;
Object.assign(a, { x: s.screens[1].x - 40, y: s.screens[1].y, vx: 0, vy: 0, i: 0, g: true, f: 1, gun: ROCKET, ammo: 3, c: 0 });
run(s, 2, shooter(0));
run(s, 2);
assert.equal(s.screens[1].hp <= 0, true);
startRound(s);
assert.ok(s.screens.every((c) => c.hp === SCREEN_HP));
// Other maps have none.
onMap(s, 0);
assert.equal(s.screens.length, 0);
assert.deepEqual(snapshotOf(s).sn, []);

// A beam tears paper too, and a knife stops at it.
[s, a, b] = match(SNIPER, SNIPER);
onMap(s, 4);
const screen2 = s.screens[0];
Object.assign(a, { x: screen2.x - 60, y: screen2.y, vx: 0, vy: 0, g: true, i: 0, c: 0, f: 1, gun: LASER, ammo: 6 });
Object.assign(b, { x: screen2.x + 60, y: screen2.y, vx: 0, vy: 0, g: true, i: 0, f: -1 });
run(s, 1, shooter(0));
assert.equal(screen2.hp, SCREEN_HP - 1);
assert.ok(b.vx > 4, 'the laser goes through it (Dec 14)');

// The doors: walking into one puts you at the other, keeps you moving, and won't send you straight back.
[s, a] = match(SNIPER);
onMap(s, 4);
const [doorA, doorB] = MAPS[4].doors;
s.fx = [];
Object.assign(a, { x: doorA.x + 30, y: doorA.y, vx: 0, vy: 0, g: true, i: 0, f: -1, j: 2 });
let through = false;
for (let i = 0; i < 20 && !through; i++) {
  step(s, () => KEY.LEFT);
  through = a.y === doorB.y && Math.abs(a.x - doorB.x) < 20;
}
assert.ok(through, 'came out of the other door');
assert.ok(s.fx.some((f) => f.k === 'door'), 'with its effect');
assert.equal(a.g, true);
// It leaves you walking in the same direction, onto the floor, not back through.
const keptWalking = a.x;
run(s, 12, () => KEY.LEFT);
assert.ok(a.x < keptWalking - 40 && a.y === doorB.y, 'walks away from the far door');
// Standing in a door does nothing, however long you wait.
Object.assign(a, { x: doorB.x, y: doorB.y, vx: 0, vy: 0, g: true, dr: 0 });
run(s, 90);
assert.equal(a.x, doorB.x);
assert.equal(a.y, doorB.y);
// Walking back in the other way works once the lock is off, and the lock really stops a quick return.
Object.assign(a, { x: doorB.x - 20, y: doorB.y, vx: 0, vy: 0, g: true, dr: 30 });
run(s, 8, () => KEY.RIGHT);
assert.equal(a.y, doorB.y, 'locked for a moment');
Object.assign(a, { x: doorB.x - 20, y: doorB.y, vx: 0, vy: 0, g: true, dr: 0 });
for (let i = 0; i < 10 && a.y === doorB.y; i++) step(s, () => KEY.RIGHT);
assert.equal(a.y, doorA.y, 'back the other way');
// Knocked into a door by a shot, nothing happens: only your own feet count.
const knocked = { ...a, x: doorA.x + 20, y: doorA.y, vx: -8, vy: 0, g: true, dr: 0 };
for (let i = 0; i < 5; i++) movePlayer(knocked, 0);
assert.equal(knocked.y, doorA.y);
// The browser's prediction goes through a door too, since it's in the same movePlayer. Other maps have none.
useMap(0);
const noDoor = { ...a, x: doorA.x, y: doorA.y, vx: 0, vy: 0, g: true, dr: 0 };
movePlayer(noDoor, KEY.LEFT);
assert.ok(noDoor.y >= doorA.y, 'this map has no door to come out of');
useMap(s.map);

// Every map's doors stand on a floor, inside its width, and every screen does too.
for (const map of MAPS) {
  for (const d of [...(map.doors ?? []), ...(map.screens ?? [])]) {
    assert.ok(map.platforms.some((pl) => pl.y === d.y && d.x > pl.x && d.x < pl.x + pl.w), `${map.name}: ${d.x},${d.y} has a floor`);
  }
}

// New maps don't reuse an old layout.
// The one exception: Ken's Rise is the Broken Ridge's floors on purpose (Adrian, Nov 21: keep my platforms, just not floating).
const layout = (m) => m.platforms.map((pl) => `${pl.x},${pl.y},${pl.w}`).sort().join('|');
// So is the Kill Pit Hunter's Hollow's (Adrian, Nov 24: keep the floors, nothing floating).
// And Bourbon's Hall the Grove's (Adrian, Nov 26: the same numbers, its floors torn out of Area 9's last hall).
// And the Bell Loft Greenwood's (Adrian, Dec 14: reuse Greenwood's layout, a new theme for Tether).
const own = MAPS.filter((m) => m.name !== 'Ken’s Rise' && m.name !== 'The Kill Pit' && m.name !== 'Bourbon’s Hall' && m.name !== 'The Bell Loft');
assert.equal(new Set(own.map(layout)).size, own.length);
// Dec 6, later (Adrian): squeezed toward the middle by RISE_SQ, so the battlefield is a little thinner.
const squeezeRidge = (m) => ({ platforms: m.platforms.map((pl) => ({ ...pl, x: 480 + (pl.x - 480) * RISE_SQ, w: pl.w * RISE_SQ })) });
assert.equal(layout(MAPS.find((m) => m.name === 'Ken’s Rise')), layout(squeezeRidge(MAPS.find((m) => m.name === 'The Broken Ridge'))));
assert.equal(layout(MAPS.find((m) => m.name === 'The Kill Pit')), layout(MAPS.find((m) => m.name === 'Hunter’s Hollow')));
assert.equal(layout(MAPS.find((m) => m.name === 'Bourbon’s Hall')), layout(MAPS.find((m) => m.name === 'Bourbon’s Grove')));
assert.deepEqual(MAPS.find((m) => m.name === 'Bourbon’s Hall').spawn, MAPS.find((m) => m.name === 'Bourbon’s Grove').spawn);

// The Mech Bay (Dec 7, Adrian): long, no taller; later the same day narrower (1,760) with holes in the bay floor so a fall can happen.
// The mech stands only on the bay floor (`big`); its holes take him as they take you (Dec 7: he jets over them, campaign.js `jet`). Furnace Floor burns iron
// (`hot`), never a rack or wood; the floor and racks never break.
{
  const bay = MAPS.find((m) => m.name === 'The Mech Bay');
  assert.equal(bay.w, 1760);
  const bigs = bay.platforms.filter((pl) => pl.big).sort((a, b) => a.x - b.x);
  assert.ok(bigs.length >= 3 && bigs.every((pl) => pl.k === 'floor' && pl.y === 420), 'the bay floor in pieces');
  for (let i = 1; i < bigs.length; i++) {
    const gap = bigs[i].x - bigs[i - 1].x - bigs[i - 1].w;
    assert.ok(gap >= 80 && gap > PW * 3, `a hole of ${gap}: wider than him`);
  }
  for (const pl of bay.platforms) {
    assert.ok(pl.x >= 0 && pl.x + pl.w <= bay.w && [195, 270, 345, 420].includes(pl.y), `${pl.k} at ${pl.x},${pl.y} inside the bay, on a row`);
    if (pl.k === 'rack' || pl.brk === 'wood') assert.ok(!pl.hot, `${pl.k} at ${pl.x} stays cool`);
    if (pl.k === 'rack' || pl.k === 'floor') assert.ok(!pl.brk, `${pl.k} never breaks`);
  }
  useMap(MAPS.indexOf(bay));
  // Over a hole: you fall through, and so does he.
  const hole = bigs[0].x + bigs[0].w + (bigs[1].x - bigs[0].x - bigs[0].w) / 2;
  const you = { id: 0, x: hole, y: 400, vx: 0, vy: 4, g: false, j: 1, f: 1, lives: 5, hero: SNIPER };
  for (let k = 0; k < 20; k++) movePlayer(you, 0, [], []);
  assert.ok(you.y > 420, 'you fall through a hole');
  const mech = { id: 1, x: hole, y: 400, vx: 0, vy: 4, g: false, j: 1, mech: true, f: 1, lives: 5, hero: HANDLER };
  for (let k = 0; k < 20; k++) movePlayer(mech, 0, [], []);
  assert.ok(mech.y > 420, 'no walking on air');
  // A ledge never holds him.
  const cab = bay.platforms.find((pl) => pl.k === 'cab');
  const m2 = { id: 1, x: cab.x + cab.w / 2, y: cab.y - 30, vx: 0, vy: 4, g: false, j: 1, mech: true, f: 1, lives: 5, hero: HANDLER };
  for (let k = 0; k < 40; k++) movePlayer(m2, 0, [], []);
  assert.equal(m2.y, 420, 'the mech lands on the bay floor, not the cab');
  // Out of bounds at the bay's own width, not the old arena's.
  const g = newGame();
  g.choice = MAPS.indexOf(bay);
  addPlayer(g, 0);
  addPlayer(g, 1);
  startRound(g);
  Object.assign(g.players[0], { x: 1500, y: 420, g: true, vx: 0, vy: 0, i: 0 });
  const lives = g.players[0].lives;
  step(g, () => 0);
  assert.equal(g.players[0].lives, lives, 'x 1500 is inside the bay');
  Object.assign(g.players[0], { x: bay.w + OUT_MARGIN + 20, y: 300 });
  step(g, () => 0);
  assert.equal(g.players[0].lives, lives - 1, 'past its right wall is out');
  assert.deepEqual(bodySize({ mech: true }), { w: PW * 3, h: PH * 3 });
  useMap(0);
}

// The Gorge Rig: rig.js draws each piece by its place in the list, and you land on the short tower left of his bell frame.
// Nov 14 (Adrian): no rock shelf at the towers' foot, nothing to stand on left of the long bridge.
{
  const rig = MAPS.find((m) => m.name === 'The Gorge Rig');
  const [sag, cliff, plank, rise, post, bell, mast, beam] = rig.platforms;
  assert.ok(rig.platforms.length === 8 && sag.y === 420 && cliff.y === 420 && sag.x < cliff.x, 'the two low pieces, left to right');
  assert.ok(!rig.platforms.some((pl) => pl.y === 420 && pl.x < sag.x), 'no floor at the towers’ foot');
  assert.ok(plank.y === 345 && rise.y === 345 && post.y === 270 && bell.y === 270 && mast.y === 195 && beam.y === 195 && mast.x < beam.x);
  const on = (x, pl) => x > pl.x && x < pl.x + pl.w;
  assert.ok(on(rig.spawn[0], post) && on(rig.spawn[1], bell) && rig.spawn[0] < rig.spawn[1]);
}

}

// ---------- Mech William (Area 14) ----------
{
  const M = await import('./site/sim.js');
  const BAY = M.MAPS.findIndex((m) => m.name === 'The Mech Bay');
  const mechMatch = (yourHero = M.SNIPER) => {
    const s = M.newGame();
    s.choice = BAY;
    const you = M.addPlayer(s, 0);
    you.hero = yourHero;
    const mech = M.addPlayer(s, 1);
    mech.hero = M.HANDLER;
    M.startRound(s);
    s.drop = 1e9;
    Object.assign(mech, { mech: true, ar: M.MECH_ARMOUR });
    s.mech = M.newMech();
    return [s, you, mech];
  };
  const stand = (p, x, y = 420) => Object.assign(p, { x, y, vx: 0, vy: 0, g: true, j: p.mech ? 1 : 2, i: 0, c: 0, b: 0, n: 0, hk: 0 });
  // One pistol shot from the left, about to land. Returns the target's speed on the step it lands.
  const shotAt = (s, p, y = p.y - 18) => {
    s.bullets.push({ id: s.nextId++, x: p.x - 30, y, vx: 18, vy: 0, o: 1 - p.id, t: 10, k: M.GUNS[M.PISTOL].knock, g: M.PISTOL });
    run(s, 1);
    return p.vx;
  };
  let [s, you, mech] = mechMatch();
  assert.deepEqual(M.bodySize(mech), { w: M.PW * 3, h: M.PH * 3 }, 'three times a player (Dec 7)');
  stand(you, 700);
  stand(mech, 400);
  mech.f = -1;
  const plain = shotAt(s, you);
  assert.ok(plain > 20, 'a plain player is shoved');

  // Stage 1: nothing moves him, and the shot wears the armour.
  stand(mech, 400);
  assert.equal(M.mechStage(mech), 1);
  assert.equal(shotAt(s, mech, mech.y - 50), 0, 'stage 1 takes no knockback');
  assert.equal(mech.ar, M.MECH_ARMOUR - 1, 'one pistol shot is one point of armour');
  // A non-bullet hit wears more.
  M.push(s, mech, 30, -6, 0);
  assert.equal(mech.ar, M.MECH_ARMOUR - 4);
  assert.equal(mech.vx, 0);

  // Stage 2: still none (Adrian, Dec 7; was 30%).
  stand(mech, 400);
  mech.ar = M.MECH_ARMOUR / 2 - 5;
  assert.equal(M.mechStage(mech), 2);
  assert.equal(shotAt(s, mech, mech.y - 50), 0, 'stage 2 takes no knockback');

  // Stage 3: half (Adrian, Dec 7), and 1.3x that on the core from the front.
  stand(mech, 400);
  mech.ar = 0;
  assert.equal(M.mechStage(mech), 3);
  assert.ok(Math.abs(shotAt(s, mech, mech.y - 90) - plain * 0.5) < 0.01, 'stage 3 takes half');
  stand(mech, 400);
  mech.f = -1;
  assert.ok(Math.abs(shotAt(s, mech, mech.y - M.MECH_CORE_Y) - plain * 0.5 * M.MECH_CORE) < 0.01, 'a core hit from the front shoves harder');
  stand(mech, 400);
  mech.f = 1;
  assert.ok(Math.abs(shotAt(s, mech, mech.y - M.MECH_CORE_Y) - plain * 0.5) < 0.01, 'not from behind');

  // Dec 9: overheated, a hit wears him three times over and stage 3 takes it in full; his shield (`ms`) takes everything.
  stand(mech, 400);
  mech.ar = 30;
  mech.oh = 1;
  M.push(s, mech, 30, -6, 0);
  assert.equal(mech.ar, 30 - 3 * 3, 'overheated: three times the wear');
  stand(mech, 400);
  mech.ar = 0;
  assert.ok(Math.abs(shotAt(s, mech, mech.y - 90) - plain) < 0.01, 'overheated in stage 3: in full');
  mech.oh = 0;
  stand(mech, 400);
  Object.assign(mech, { ar: 30, ms: 1 });
  assert.equal(M.push(s, mech, 30, -6, 0), false);
  assert.equal(mech.ar, 30, 'the shield takes it');
  mech.ms = 0;
  // A barrel you shoot (Adrian: booms hard, 5 bullets' worth; stage 3 in full): it wears him, throws him in stage 3, throws you too if
  // you stand by it, and catches the next barrel.
  {
    [s, you, mech] = mechMatch();
    stand(you, 100);
    stand(mech, 500);
    s.mech.barrels = [{ i: 0, x: 560, y: 420, h: 0 }, { i: 1, x: 640, y: 420, h: 0 }];
    s.bullets.push({ id: s.nextId++, x: 520, y: 405, vx: 30, vy: 0, o: you.id, t: 20, k: 10, g: M.PISTOL });
    run(s, 1);
    assert.ok(s.mech.barrels[0].gone && mech.ar === M.MECH_ARMOUR - M.BARREL_WEAR && mech.vx === 0, 'a barrel: 5 armour, no move in stage 1');
    for (let k = 0; k < 8; k++) {
      run(s, 1);
      M.mechStep(s);
    }
    assert.ok(s.mech.barrels[1].gone, 'the next barrel goes with it');
    [s, you, mech] = mechMatch();
    stand(you, 100);
    stand(mech, 500);
    mech.ar = 0;
    s.mech.barrels = [{ i: 0, x: 440, y: 420, h: 0 }];
    s.bullets.push({ id: s.nextId++, x: 400, y: 405, vx: 30, vy: 0, o: you.id, t: 20, k: 10, g: M.PISTOL });
    run(s, 1);
    assert.ok(mech.vx > 20, 'stage 3: a barrel throws him in full');
  }
  // His shells burst where your shot meets them, and throw him if they're near.
  {
    [s, you, mech] = mechMatch();
    stand(you, 100);
    stand(mech, 500);
    M.lobShell(s, mech, 200, 420);
    const sh = s.mech.shells[0];
    s.bullets.push({ id: s.nextId++, x: sh.x - 20, y: sh.y, vx: 30, vy: 0, o: you.id, t: 5, k: 10, g: M.PISTOL });
    run(s, 1);
    assert.ok(!s.mech.shells.length && mech.ar < M.MECH_ARMOUR, 'shot down over his back: it bursts on him');
  }
  // Meltdown's shade: a block between the light and you keeps it off; nothing between, it reaches you.
  assert.ok(M.shaded([[100, 300, 50, 100]], 0, 350, 300, 350), 'behind a block');
  assert.ok(!M.shaded([[100, 300, 50, 100]], 0, 350, 300, 100), 'over it');
  assert.ok(!M.shaded([[100, 300, 50, 100]], 0, 350, 80, 350), 'short of it');

  // Losing a life never gives armour back.
  [s, you, mech] = mechMatch();
  mech.ar = 12;
  const lives = mech.lives;
  Object.assign(mech, { y: M.H + M.OUT_MARGIN + 5, vy: 0 });
  run(s, 1);
  assert.equal(mech.lives, lives - 1);
  assert.equal(mech.ar, 12, 'the armour stays broken through a lost life');

  // Rods' hook (Dec 7, Adrian): he catches it in every stage; Dec 9: its thrower is held for the tug of war (campaign.js), and if he
  // wins it he reels you in to his feet (`reelIn`); he never moves.
  for (const ar of [M.MECH_ARMOUR, 10, 0]) {
    [s, you, mech] = mechMatch(M.ANGLER);
    stand(you, 150);
    stand(mech, 400);
    mech.ar = ar;
    s.hooks.push({ id: s.nextId++, x: mech.x - 60, y: mech.y - 30, vx: 48, f: 1, o: 0, t: 22 });
    run(s, 1);
    assert.ok(!(mech.hk > 0) && you.jw > 0 && !s.hooks.length, `caught at armour ${ar}, you held`);
    assert.ok(!s.mech || (s.mech.tug.o === you.id && s.mech.tug.d === -1), `the tug starts at armour ${ar}`);
    run(s, 10);
    assert.equal(you.x, 150, `held where you stand at armour ${ar}`);
    M.reelIn(s, mech, you);
    run(s, 20);
    assert.ok(Math.abs(you.x - mech.x) < 90 && mech.x === 400, `reeled in to him at armour ${ar}`);
  }
  // Ken's net holds him in every stage.
  for (const ar of [M.MECH_ARMOUR, 10, 0]) {
    [s, you, mech] = mechMatch(M.TRAPPER);
    stand(you, 150);
    stand(mech, 400);
    mech.ar = ar;
    s.nets.push({ id: s.nextId++, x: mech.x - 40, y: mech.y - 30, vx: 32, vy: 0, o: 0, t: 28 });
    run(s, 1);
    assert.ok(mech.n > 0 && mech.n <= M.MECH_NET, `net at armour ${ar}, 1 s at most (Dec 9)`);
  }

  // He only ever stands on a `hot` ledge: he drops through a rack that would hold you.
  [s, you, mech] = mechMatch();
  Object.assign(you, { x: 65, y: 200, vx: 0, vy: 0, g: false, i: 0 });
  Object.assign(mech, { x: 65, y: 200, vx: 0, vy: 0, g: false, i: 0 });
  let stood = false;
  for (let i = 0; i < 40; i++) {
    run(s, 1);
    if (mech.g) stood = true;
  }
  assert.equal(you.g && you.y, 270, 'you land on the rack');
  assert.ok(!stood, 'the mech never does');
  [s, you, mech] = mechMatch();
  // Dec 7: not even an iron one; only the bay floor holds him.
  const hungFoot = M.MAPS[BAY].platforms.find((pl) => pl.k === 'foot');
  Object.assign(mech, { x: hungFoot.x + hungFoot.w / 2, y: 300, vx: 0, vy: 0, g: false, i: 0 });
  run(s, 20);
  assert.ok(mech.g && mech.y === 420, 'he drops through the hung foot to the bay floor');

  // One hop, no double jump, no dash, no skill, and a heavy walk.
  [s, you, mech] = mechMatch();
  stand(mech, 400);
  M.movePlayer(mech, KEY.JUMP);
  assert.ok(mech.vy < 0);
  M.movePlayer(mech, 0);
  const rising = mech.vy;
  M.movePlayer(mech, KEY.JUMP);
  assert.ok(mech.vy > rising, 'no second jump');
  stand(mech, 400);
  assert.equal(M.movePlayer(mech, KEY.DASH | KEY.SKILL) & (M.DID.DASH | M.DID.DOG), 0, 'no dash, no Greg from the key');
  stand(mech, 300);
  for (let i = 0; i < 30; i++) M.movePlayer(mech, KEY.RIGHT);
  assert.ok(Math.abs(mech.vx - M.MAX_RUN * 0.6) < 0.01, 'walks at 60%');

  // His bullets are red, and fly and push like a pistol's.
  [s, you, mech] = mechMatch();
  stand(mech, 300);
  mech.f = 1;
  stand(you, 420);
  run(s, 1, (id) => (id === 1 ? KEY.SHOOT : 0));
  const red = s.bullets.find((b) => b.o === 1);
  assert.ok(red && red.red === 1 && red.k === M.GUNS[M.PISTOL].knock && red.vx === M.GUNS[M.PISTOL].speed, 'a red pistol bullet');
  let shoved = 0;
  for (let i = 0; i < 12 && !shoved; i++) {
    run(s, 1);
    if (you.vx > 0) shoved = you.vx;
  }
  assert.ok(Math.abs(shoved - plain) < 0.01, 'pushes like a pistol');

  // Furnace Floor: a player on hot metal bounces, one on a rack doesn't, and the mech is never bounced.
  [s, you, mech] = mechMatch();
  stand(mech, 500);
  s.mech.heat = M.HEAT_BURN;
  stand(you, 250);
  M.mechStep(s);
  assert.ok(you.vy < -12 && you.vx < 0, 'thrown up and out toward the nearer side');
  assert.ok(s.fx.some((f) => f.k === 'scorch'));
  assert.equal(mech.vy, 0, 'the mech is safe on his own burn');
  stand(you, 250);
  M.mechStep(s);
  assert.equal(you.vy, 0, 'at most once every 0.5 s');
  s.tick += 30;
  stand(you, 65, 345);
  M.mechStep(s);
  assert.equal(you.vy, 0, 'the racks stay cool');
  s.mech.heat = M.HEAT_WARN;
  stand(you, 250);
  M.mechStep(s);
  assert.equal(you.vy, 0, 'the warning only warns');

  // Ground Slam: a shockwave along his ledge throws anyone standing on it; anyone in the air is spared.
  [s, you, mech] = mechMatch();
  stand(mech, 300);
  stand(you, 500);
  M.slamWave(s, mech);
  for (let i = 0; i < 20; i++) M.mechStep(s);
  assert.ok(you.vx > 20 && you.vy < 0, 'the wave throws you');
  [s, you, mech] = mechMatch();
  stand(mech, 300);
  Object.assign(stand(you, 500), { y: 380, g: false });
  M.slamWave(s, mech);
  for (let i = 0; i < 20; i++) M.mechStep(s);
  assert.equal(you.vx, 0, 'jump it');

  // Core Beam along his row; it misses the row above, and a dash goes through it. In stage 3 it sweeps up there.
  [s, you, mech] = mechMatch();
  stand(mech, 200);
  mech.f = 1;
  stand(you, 700);
  M.fireBeam(s, mech, false);
  M.mechStep(s);
  assert.ok(you.vx > 50, 'the beam throws you');
  stand(you, 590, 270);
  M.fireBeam(s, mech, false);
  for (let i = 0; i < M.BEAM_STEPS; i++) M.mechStep(s);
  assert.equal(you.vx, 0, 'a level beam misses the gantry');
  stand(you, 700);
  you.i = 5;
  M.fireBeam(s, mech, false);
  for (let i = 0; i < 4; i++) M.mechStep(s);
  assert.equal(you.vx, 0, 'a dash gets through');
  stand(you, 590, 270);
  M.fireBeam(s, mech, true);
  for (let i = 0; i < M.SWEEP_STEPS; i++) M.mechStep(s);
  assert.ok(you.vx > 50, 'the sweep finds the gantry');

  // Magnet Core drags you in; Gear Toss rolls into you and off the edge.
  [s, you, mech] = mechMatch();
  stand(mech, 300);
  stand(you, 700);
  s.mech.pull = M.MAGNET_STEPS;
  for (let i = 0; i < 10; i++) M.mechStep(s);
  assert.ok(you.x < 670 && you.x > 655, 'pulled toward him');
  // Dec 7, the new kit. A mortar shell lands where it was aimed, after its flight, and throws you; a dash gets through.
  // (A blast dead under you throws you straight up.)
  const thrown = (p) => Math.abs(p.vx) > 10 || p.vy < -5;
  [s, you, mech] = mechMatch();
  stand(mech, 300);
  stand(you, 700);
  M.lobShell(s, mech, 700, 420);
  for (let i = 0; i < M.SHELL_STEPS - 1; i++) M.mechStep(s);
  assert.ok(!thrown(you), 'nothing before it lands');
  M.mechStep(s);
  assert.ok(thrown(you), 'the shell throws you');
  [s, you, mech] = mechMatch();
  stand(mech, 300);
  stand(you, 700);
  M.lobShell(s, mech, 700, 420);
  for (let i = 0; i < M.SHELL_STEPS; i++) {
    you.i = 5;
    M.mechStep(s);
  }
  assert.ok(!thrown(you), 'a dash gets through');
  // A rocket locks on where you are the moment it locks: move after and it misses; stand still and it doesn't.
  for (const move of [true, false]) {
    [s, you, mech] = mechMatch();
    stand(mech, 300);
    stand(you, 900);
    M.launchRocket(s, mech, 0);
    for (let i = 0; i < M.ROCKET_UP; i++) M.mechStep(s);
    assert.equal(s.mech.rockets[0].tx, 900, 'locked on your spot');
    if (move) stand(you, 1300);
    for (let i = 0; i < M.ROCKET_DIVE + 1; i++) M.mechStep(s);
    assert.equal(thrown(you), !move, move ? 'moved: it misses' : 'stood: it hits');
  }
  // Steam Vent: its ring throws you away from him.
  [s, you, mech] = mechMatch();
  stand(mech, 500);
  stand(you, 640);
  M.startVent(s, mech);
  for (let i = 0; i < 20; i++) M.mechStep(s);
  assert.ok(you.vx > 10, 'blown away from him');
  // The disc: the biggest push there is, in front of him and up to the ledge over his head; not behind him; a dash gets through.
  [s, you, mech] = mechMatch();
  stand(mech, 500);
  mech.f = 1;
  stand(you, 600);
  M.swingDisc(s, mech);
  M.mechStep(s);
  assert.ok(you.vx > 60, 'the disc throws you');
  [s, you, mech] = mechMatch();
  stand(mech, 500);
  mech.f = 1;
  stand(you, 600, 345);
  M.swingDisc(s, mech);
  M.mechStep(s);
  assert.ok(you.vx > 60, 'it reaches the ledge over him');
  [s, you, mech] = mechMatch();
  stand(mech, 500);
  mech.f = 1;
  stand(you, 380);
  M.swingDisc(s, mech);
  M.mechStep(s);
  assert.equal(you.vx, 0, 'not behind him');
  // The Charge: whoever is on the floor in his way is thrown.
  [s, you, mech] = mechMatch();
  stand(mech, 500);
  stand(you, 540);
  M.startCharge(s, mech, 1);
  M.mechStep(s);
  assert.ok(you.vx > 20 && you.vy < 0, 'the charge throws you');
  // A trap crumples under him and doesn't hold him.
  [s, you, mech] = mechMatch(M.POACHER);
  stand(mech, 500);
  s.traps.push({ id: s.nextId++, x: 500, y: 420, vx: 0, vy: 0, o: 0, t: 300, g: true });
  run(s, 1);
  assert.ok(!s.traps.length && !(mech.tr > 0) && s.fx.some((f) => f.k === 'trapcrush'), 'the trap is crushed under him');
  // A grenade that comes into the disc's reach is swatted back.
  [s, you, mech] = mechMatch();
  stand(mech, 500);
  mech.f = -1;
  s.gifts.push({ id: s.nextId++, x: 430, y: 380, vx: 6, vy: 0, o: 0, t: 40, nd: 0 });
  M.mechStep(s);
  assert.ok(s.gifts[0].vx < 0 && s.gifts[0].o === mech.id, 'swatted back at you');
  // An earth wall goes in one of his blasts.
  [s, you, mech] = mechMatch();
  stand(mech, 300);
  stand(you, 900);
  s.walls.push({ id: s.nextId++, o: 0, x: 700, y: 420, hp: M.WALL_HP, mh: M.WALL_HP, t: 300, full: 300 });
  M.lobShell(s, mech, 700, 420);
  for (let i = 0; i < M.SHELL_STEPS; i++) M.mechStep(s);
  assert.ok(s.walls[0].hp <= 0 && s.fx.some((f) => f.k === 'wallsmash'), 'one shell takes the wall');
}

// Area 15's masked men: one jump (`oj`), kept after a shove or a walk off the edge, and a crew never shoots its own.
{
  const S = await import('./site/sim.js');
  const s = S.newGame();
  const p = S.addPlayer(s, 0);
  S.usePlatforms([{ x: 0, y: 420, w: 400 }]);
  Object.assign(p, { hero: S.MASKED, oj: 1, x: 200, y: 420, vx: 0, vy: 0, g: true, j: 1, i: 0 });
  S.movePlayer(p, S.KEY.JUMP);
  assert.equal(p.g, false, 'he jumps');
  for (let t = 0; t < 4; t++) S.movePlayer(p, 0);
  const vy = p.vy;
  S.movePlayer(p, S.KEY.JUMP);
  assert.ok(p.vy > vy, 'no second jump');
  for (let t = 0; t < 40 && !p.g; t++) S.movePlayer(p, 0);
  // Walked off the edge: his one jump is still there to save him.
  Object.assign(p, { x: 395, vx: 6.5 });
  for (let t = 0; t < 3; t++) S.movePlayer(p, S.KEY.RIGHT);
  assert.equal(p.g, false, 'off the edge');
  S.movePlayer(p, S.KEY.JUMP | S.KEY.RIGHT);
  assert.ok(p.vy < 0, 'and he can still jump once');
  // Two of a crew, one behind the other: the back one's shot passes through his mate.
  const c = S.newGame();
  const a = S.addPlayer(c, 1);
  const b = S.addPlayer(c, 2);
  c.floors = [{ x: 0, y: 420, w: 900 }];
  c.pick = 0;
  Object.assign(a, { hero: S.MASKED, crew: 1, x: 300, y: 420, g: true, f: 1, i: 0, vx: 0 });
  Object.assign(b, { hero: S.MASKED, crew: 1, x: 360, y: 420, g: true, f: 1, i: 0, vx: 0 });
  c.bullets.push({ id: 999, o: 1, g: S.PISTOL, x: 330, y: 400, vx: 18, vy: 0, t: 20, k: 13 });
  for (let t = 0; t < 6; t++) S.step(c, () => 0);
  assert.equal(Math.round(b.vx), 0, 'a crew mate is never pushed by his own side');
  // The same shot does push someone who isn't one of them.
  b.crew = 0;
  c.bullets.push({ id: 998, o: 1, g: S.PISTOL, x: 330, y: 400, vx: 18, vy: 0, t: 20, k: 13 });
  for (let t = 0; t < 6; t++) S.step(c, () => 0);
  assert.ok(b.vx > 1, 'anyone else is');
}

// Mae's fan guards are `light`: the same hit throws one LIGHT_KNOCK as far.
{
  const S = await import('./site/sim.js');
  const s = S.newGame();
  const plain = { x: 400, y: 300, vx: 0, vy: 0, g: true };
  const guard = { ...plain, light: 1 };
  S.push(s, plain, 10, -4, null);
  S.push(s, guard, 10, -4, null);
  assert.ok(Math.abs(guard.vx - plain.vx * S.LIGHT_KNOCK) < 1e-9, 'a light guard flies further');
}

// Mae's kit (Area 17), on The Five Eaves: rock 50-120 @420, bridge 250-630 @420, gate beam 380-500 @345, crane decks @420/345/270/195.
{
  const S = await import('./site/sim.js');
  const EAVES = MAPS.findIndex((m) => m.name === 'The Five Eaves');
  const eaves = () => {
    const out = match(MAE, SNIPER);
    out[0].map = EAVES;
    useMap(EAVES);
    return out;
  };
  const saw = (s, k, id) => s.fx.some((f) => f.k === k && (id === undefined || f.id === id));
  let [s, a, b] = eaves();

  // Lantern Fall: five, one right over you, each landing on the top floor under it with room for its fire. Nothing touches you while they hang.
  stand(a, 830, 195);
  stand(b, 300, 420);
  const spots = S.dropLanterns(s, 0, b);
  assert.equal(spots.length, 5);
  assert.ok(spots.some((p) => Math.abs(p.x - 300) <= 6 && p.bot === 420), 'one over you');
  for (const l of s.lanterns) {
    const pl = PLATFORMS.find((q) => q.y === l.bot && l.x - S.FIRE_W / 2 >= q.x && l.x + S.FIRE_W / 2 <= q.x + q.w);
    assert.ok(pl && !PLATFORMS.some((q) => q.y < l.bot && l.x > q.x && l.x < q.x + q.w), `a lantern at ${l.x} lands on the top floor`);
  }
  run(s, S.LANTERN_WARN - 1, none);
  assert.ok(s.lanterns.every((l) => l.y === S.LANTERN_HANG) && b.vx === 0, 'only hanging yet');
  // Shot on the way down: it pops, and no fire.
  run(s, 3, none);
  const shot = s.lanterns.find((l) => l.t > l.at);
  s.bullets.push({ id: s.nextId++, o: 1, x: shot.x + 40, y: shot.y + S.LANTERN_FALL, vx: -60, vy: 0, t: 30, k: 21, g: 0 });
  run(s, 1, none);
  assert.ok(!s.lanterns.includes(shot) && saw(s, 'lanternpop', 1), 'shot down');
  // Off the floor so the rest come down untouched; each lights a fire where its band was.
  stand(b, 160, 420);
  b.y = 300;
  b.g = false;
  for (let i = 0; i < 200 && s.lanterns.length; i++) {
    Object.assign(b, { x: 160, y: 300, vy: 0, g: false });
    run(s, 1, none);
  }
  assert.ok(s.lanterns.length === 0 && s.fires.length === 4, `four fires, got ${s.fires.length}`);
  // Stepping in throws you up and out; Mae walks through her own.
  const fire = s.fires[0];
  stand(b, fire.x + 10, fire.y);
  stand(a, fire.x - 10, fire.y);
  run(s, 1, none);
  assert.ok(b.vy < -10 && b.vx > 0 && saw(s, 'fireburn', 1), `burned and thrown, got ${b.vx}, ${b.vy}`);
  assert.ok(!saw(s, 'fireburn', 0) && a.vy >= 0, 'never her');
  // A dash goes over it.
  stand(b, fire.x, fire.y);
  b.hb = 0;
  b.i = 5;
  s.fx = [];
  run(s, 1, none);
  assert.ok(!saw(s, 'fireburn'), 'dashing through');
  run(s, S.FIRE_LIFE, none);
  assert.equal(s.fires.length, 0, 'all out after 5 s');

  // The Twirl: nothing during the warning; then you're drawn in; then the burst throws whoever is close away from her. A dash passes.
  [s, a, b] = eaves();
  stand(a, 500, 420);
  stand(b, 380, 420);
  S.startTwirl(s, 0);
  for (let i = 0; i < S.TWIRL_WARN; i++) {
    stand(b, 380, 420);
    stand(a, 500, 420);
    run(s, 1, none);
  }
  assert.ok(b.x === 380, 'only the warning yet');
  const x0 = b.x;
  stand(a, 500, 420);
  run(s, 3, none);
  assert.ok(b.x > x0, `pulled in, got ${b.x}`);
  for (let i = 0; i < S.TWIRL_PULL && s.twirls.length; i++) {
    stand(a, 500, 420);
    stand(b, 460, 420);
    run(s, 1, none);
  }
  assert.ok(s.twirls.length === 0 && saw(s, 'twirlhit', 1) && b.vx < -20, `thrown out, got ${b.vx}`);
  assert.ok(a.gl === undefined, 'her picture is back');
  [s, a, b] = eaves();
  stand(a, 500, 420);
  S.startTwirl(s, 0);
  for (let i = 0; i < S.TWIRL_END; i++) {
    stand(a, 500, 420);
    Object.assign(stand(b, 470, 420), { i: 5 });
    run(s, 1, none);
  }
  assert.ok(!saw(s, 'twirlhit'), 'a dash goes through the burst');
  // Through the Twirl she barely moves when hit (Adrian, Nov 13).
  [s, a, b] = eaves();
  stand(a, 500, 420);
  S.push(s, a, 20, -5, 1);
  const free = a.vx;
  [s, a, b] = eaves();
  stand(a, 500, 420);
  S.startTwirl(s, 0);
  S.push(s, a, 20, -5, 1);
  assert.ok(a.vx > 0 && Math.abs(a.vx - free * S.TWIRL_HOLD) < 1e-9, `planted while twirling, got ${a.vx} vs ${free}`);

  // Umbrella Glide: only along a row you share; she sweeps it end to end over the water and throws you; jump over her and she misses.
  [s, a, b] = eaves();
  stand(a, 800, 420);
  stand(b, 300, 345);
  assert.equal(S.startGlide(s, 0, b), null, 'not across rows');
  stand(b, 300, 420);
  const gd = S.startGlide(s, 0, b);
  assert.ok(gd && gd.f === -1 && gd.x1 === 64, `to the rock's end, got ${gd?.x1}`);
  for (let i = 0; i < S.GLIDE_WARN; i++) {
    stand(b, 300, 420);
    run(s, 1, none);
  }
  assert.ok(b.vx === 0, 'only the warning yet');
  for (let i = 0; i < 60 && s.glides.length; i++) {
    if (!saw(s, 'glidehit')) stand(b, 300, 420);
    run(s, 1, none);
  }
  assert.ok(saw(s, 'glidehit', 1) && saw(s, 'glideend', 0) && a.x === 64 && a.gl === undefined, `swept and down on the rock, got ${a.x}`);
  [s, a, b] = eaves();
  stand(a, 800, 420);
  stand(b, 300, 420);
  S.startGlide(s, 0, b);
  for (let i = 0; i < 60 && s.glides.length; i++) {
    if (s.glides[0]?.t >= S.GLIDE_WARN) Object.assign(b, { x: 300, y: 330, vy: 0, g: false });
    else stand(b, 300, 420);
    run(s, 1, none);
  }
  assert.ok(!saw(s, 'glidehit'), 'jumped over her');
  // Nothing stops it (Adrian): shoved in her crouch, shot over the water, she still goes the whole way.
  [s, a, b] = eaves();
  stand(a, 800, 420);
  stand(b, 300, 345);
  S.startGlide(s, 0, Object.assign({}, b, { y: 420, g: true }));
  run(s, 10, none);
  S.push(s, a, 30, -10, 1);
  run(s, S.GLIDE_WARN + 5, none);
  S.push(s, a, 30, -10, 1);
  for (let i = 0; i < 60 && s.glides.length; i++) run(s, 1, none);
  assert.ok(saw(s, 'glideend', 0) && a.x === 64 && a.gl === undefined, `uncancellable, ended at ${a.x}`);

  // The Long Glide: up from the crane's top, out of reach the whole way, fans all the way, down on the rock under the tree at the end.
  [s, a, b] = eaves();
  stand(a, 830, 195);
  stand(b, 600, 420);
  S.startSoar(s, 0);
  let fans = 0;
  let reach = true;
  let flat = 0;
  for (let i = 0; i < S.SOAR_FLY + 120 && s.soars.length; i++) {
    stand(b, 600, 420);
    run(s, 1, none);
    if (s.soars.length && !(a.i > 0)) reach = false;
    if (saw(s, 'maethrow', 0)) fans++;
    s.fx = [];
    if (a.gl === S.GL_SOAR) flat = Math.max(flat, a.y);
  }
  assert.ok(reach, 'out of reach until she lands');
  assert.ok(s.soars.length === 0 && a.g && a.y === 420 && a.x > 50 && a.x < 120 && a.i === 0 && a.gl === undefined, `down on the rock, got ${a.x}, ${a.y}`);
  assert.ok(fans >= 15, `lots of fans, got ${fans}`);
  assert.ok(flat <= 160, `nearly level, lowest ${flat}`);
  // Her way home from the rock: along the bottom row to the crane's far end, wherever you are.
  [s, a, b] = eaves();
  stand(a, 85, 420);
  stand(b, 400, 345);
  assert.ok(S.startGlide(s, 0, b, 1)?.x1 === 916, 'home to the tower');
  // A fan pushes you the way it flies; a dash, her, or her guards it passes.
  [s, a, b] = eaves();
  stand(b, 400, 420);
  s.fans.push({ id: s.nextId++, o: 0, x: 380, y: 400, vx: 3.3, vy: 0, t: 0 });
  run(s, 1, none);
  assert.ok(b.vx > 10 && s.fans.length === 0 && saw(s, 'fanhit', 1), `knocked, got ${b.vx}`);
  stand(b, 400, 420);
  b.crew = a.crew = 1;
  s.fans.push({ id: s.nextId++, o: 0, x: 380, y: 400, vx: 3.3, vy: 0, t: 0 });
  run(s, 3, none);
  assert.ok(b.vx === 0 && s.fans.length === 1, 'never her side');
  // Area 18's curving fan (`cv`): out to R and back to the hand over T, coming back `up` higher; a shot cuts it down. Mae's straight ones
  // fly on through bullets.
  [s, a, b] = eaves();
  stand(b, 900, 420);
  const curve = { id: s.nextId++, o: 0, x: 300, y: 300, vx: 1, vy: 0, t: 0, cv: 1, x0: 300, y0: 300, R: 240, dy: 30, up: 46, T: 60 };
  s.fans.push(curve);
  let far = 0;
  for (let t = 0; t < 59; t++) {
    run(s, 1, none);
    far = Math.max(far, curve.x - 300);
  }
  assert.ok(Math.abs(far - 240) < 1 && Math.abs(curve.x - 300) < 15 && curve.y < 300 - 40 && s.fans.length === 1, `out ${far} and back over (${Math.round(curve.x)}, ${Math.round(curve.y)})`);
  run(s, 2, none);
  assert.equal(s.fans.length, 0, 'gone once it’s home');
  stand(a, 100, 420);
  s.fans.push({ id: s.nextId++, o: 5, x: 300, y: 402, vx: 1, vy: 0, t: 0, cv: 1, x0: 300, y0: 402, R: 240, dy: 0, up: 0, T: 60 });
  s.bullets.push({ id: s.nextId++, o: 0, x: 290, y: 402, vx: 14, vy: 0, t: 30, g: S.PISTOL, k: 12 });
  run(s, 1, none);
  assert.ok(s.fans.length === 0 && saw(s, 'fancut', 0), 'a shot cuts a curving fan down');
  s.fans.push({ id: s.nextId++, o: 5, x: 300, y: 402, vx: 3.3, vy: 0, t: 0 });
  s.bullets.push({ id: s.nextId++, o: 0, x: 290, y: 402, vx: 14, vy: 0, t: 30, g: S.PISTOL, k: 12 });
  run(s, 1, none);
  assert.equal(s.fans.length, 1, 'but not one of Mae’s');
  useMap(0);
}

// Gear levels (Adrian, Nov 13): `lv` picks each number's level; anyone without it is level 1.
{
  const { TUNE, tune, skillCd, SNUFF } = SIM;
  assert.equal(tune({}, MAE, 'reach'), TUNE[MAE].reach[0]);
  assert.equal(tune({ lv: { [MAE]: 9 } }, MAE, 'reach'), TUNE[MAE].reach[4], 'clamped to 5');
  // Foes take the room's level from the difficulty (Extreme 5, since Dec 8); you keep yours; a room without one (PvP) is level 1.
  assert.equal(SIM.FOE_LEVEL.extreme, 5);
  [s, a, b] = match(MAE, SNIPER);
  a.lv = {};
  s.lv = SIM.FOE_LEVEL.extreme;
  run(s, 1, none);
  assert.equal(tune(b, SNIPER, 'ammo'), TUNE[SNIPER].ammo[4], 'foe on 5');
  assert.equal(tune(a, MAE, 'reach'), TUNE[MAE].reach[0], 'you keep your own');
  [s, a, b] = match(MAE, SNIPER);
  run(s, 1, none);
  assert.equal(b.lv, undefined, 'PvP: no level');
  assert.equal(skillCd({ lv: { [SNIPER]: 3 } }, SNIPER), TUNE[SNIPER].cd[2] * STEPS_PER_SEC);
  // Sniper level 3: more bullets, harder shove.
  [s, a, b] = match(SNIPER, SHADE);
  a.lv = { [SNIPER]: 3 };
  onMain(a, 300);
  run(s, 1, skill(0));
  assert.equal(a.ammo, TUNE[SNIPER].ammo[2]);
  // Mae: no teleport from outside the umbrella's reach; the window stays open.
  [s, a, b] = match(MAE, SNIPER);
  onMain(a, 100);
  s.brollies.push({ id: 90, o: 0, x: 100 + TUNE[MAE].reach[0] + 40, y: PLATFORMS[0].y, vx: 0, vy: 0, g: true, r: TUNE[MAE].reach[0] });
  a.ub = 100;
  run(s, 1, skill(0));
  assert.equal(a.x, 100, 'too far');
  assert.equal(s.brollies.length, 1);
  a.x = 200;
  run(s, 1, none);
  run(s, 1, skill(0));
  assert.equal(s.brollies.length, 0, 'inside: she lands on it');
  // Emman level 5: five traps out, the sixth replaces the oldest.
  [s, a, b] = match(POACHER, SNIPER);
  a.lv = { [POACHER]: 5 };
  for (let i = 0; i < 6; i++) {
    onMain(a, 200 + i * 40);
    a.cd = 0;
    run(s, 1, skill(0));
    run(s, 1, none);
  }
  assert.equal(s.traps.filter((t) => t.o === 0).length, TUNE[POACHER].max[4]);
  // Shade level 3: two bolts. The first shows her for a moment, then she's gone again; the second gives her away.
  [s, a, b] = match(SHADE, SNIPER);
  a.lv = { [SHADE]: 3 };
  onMain(a, 300);
  onMain(b, 700);
  b.i = 300;
  run(s, 1, skill(0));
  a.c = 0;
  run(s, 1, shooter(0));
  assert.ok(a.iv === 0 && a.vr > 0 && a.vb === 1, 'flicker');
  assert.equal(s.bullets.at(-1).g, SNUFF);
  run(s, 12, none);
  assert.ok(a.iv > 0, 'hidden again');
  a.c = 0;
  run(s, 1, shooter(0));
  assert.ok(a.iv === 0 && a.vr === 0 && a.vb === 0, 'last bolt shows her');
  assert.equal(s.bullets.at(-1).g, SNUFF);
}

// Kalpe's kit (Area 19), on The Gorge Rig: long bridge 440-700 @420, far ledge 860-950 @420, plank 280-450 @345, rise 730-840 @345,
// short tower 170-270 @270, bell frame 520-650 @270, tall tower 30-130 @195, high beam 330-440 @195.
{
  const S = await import('./site/sim.js');
  const RIG = MAPS.findIndex((m) => m.name === 'The Gorge Rig');
  const rig = () => {
    const out = match(NINJA, SNIPER);
    out[0].map = RIG;
    useMap(RIG);
    return out;
  };
  const saw = (s, k, id) => s.fx.some((f) => f.k === k && (id === undefined || f.id === id));
  const until = (s, n, each, k, id) => {
    for (let i = 0; i < n; i++) {
      each();
      run(s, 1);
      if (saw(s, k, id)) return true;
    }
    return false;
  };

  // Swing Log: nothing while it's held back; then it swings through your row and throws you. A jump clears it, and it never touches him.
  let [s, a, b] = rig();
  stand(a, 500, 420);
  stand(b, 600, 420);
  const log = S.startLog(s, 0, b);
  assert.ok(log && log.cx === 600 && log.f === 1, 'over you, from his side');
  assert.ok(!until(s, S.TLOG_WARN, () => stand(b, 600, 420), 'swinghit'), 'held back through the warning');
  assert.ok(until(s, 2 * S.TLOG_PASS, () => stand(b, 600, 420), 'swinghit', 1) && Math.abs(b.vx) > 20, `standing, it throws you (${b.vx})`);
  assert.ok(!saw(s, 'swinghit', 0) && a.vx === 0, 'never him');
  run(s, 2 * S.TLOG_PASS);
  assert.equal(s.kalpe.length, 0, 'its rope goes after the way back');
  [s, a, b] = rig();
  stand(a, 300, 345);
  stand(b, 600, 420);
  S.startLog(s, 0, b);
  run(s, S.TLOG_WARN);
  assert.ok(!until(s, 2 * S.TLOG_PASS, () => Object.assign(b, { x: 600, y: 340, vx: 0, vy: 0, g: false, i: 0 }), 'swinghit'), 'a jump clears it');

  // Zipline: from his tower past you to a post over a floor. The line is marked first; then he rides it, throws you, and lands.
  [s, a, b] = rig();
  stand(a, 200, 270);
  stand(b, 560, 270);
  const ride = S.startRide(s, 0, b);
  assert.ok(ride && ride.y1 === 270 && ride.x1 > 700 && Number.isFinite(Math.min(...PLATFORMS.filter((pl) => ride.x1 > pl.x && ride.x1 < pl.x + pl.w && pl.y >= 270).map((pl) => pl.y))), 'past you, over a floor');
  assert.ok(!until(s, S.RIDE_WARN, () => stand(b, 560, 270), 'swinghit'), 'only the line yet');
  assert.ok(until(s, 60, () => stand(b, 560, 270), 'swinghit', 1) && b.vx > 20, `he rides through you (${b.vx})`);
  run(s, 60);
  assert.ok(s.kalpe.length === 0 && a.g && a.y === 345 && a.lives === lives, 'let go over a floor and landed');
  [s, a, b] = rig();
  stand(a, 200, 270);
  stand(b, 560, 270);
  S.startRide(s, 0, b);
  run(s, 5);
  S.push(s, a, 10, -4, 1);
  run(s, 1);
  assert.ok(saw(s, 'swingdrop', 0) && s.kalpe.length === 0, 'a hit on him snaps it');

  // Falling Hawk: up out of sight and out of play, a ring that follows you then stops, and he lands in it. Out of the ring, he misses.
  [s, a, b] = rig();
  stand(a, 600, 270);
  stand(b, 500, 420);
  S.startHawk(s, 0, b);
  run(s, S.HAWK_UP);
  assert.ok(a.hid && a.y < 0, 'hauled up out of sight');
  for (let i = 0; i < S.HAWK_FOLLOW; i++) {
    stand(b, 620, 420);
    run(s, 1);
  }
  assert.ok(Math.abs(s.kalpe[0].x - 620) < 30, `the ring caught up (${s.kalpe[0].x})`);
  assert.ok(until(s, S.HAWK_DROP + 2, () => stand(b, 620, 420), 'swinghit', 1) && Math.abs(b.vx) > 20, 'in the ring, thrown');
  assert.ok(!a.hid && a.g && a.y === 420 && Math.abs(a.x - 620) < 30, 'he lands in it');
  [s, a, b] = rig();
  stand(a, 600, 270);
  stand(b, 500, 420);
  S.startHawk(s, 0, b);
  run(s, S.HAWK_UP + S.HAWK_FOLLOW);
  assert.ok(!until(s, S.HAWK_DROP + 2, () => stand(b, 500 + (s.kalpe[0]?.x > 560 ? -120 : 120), 420), 'swinghit'), 'out of the ring, he misses');

  // Substitution: gone, three logs, he comes out of the real one and cuts round it. Shoot the real one first and he's knocked out early.
  [s, a, b] = rig();
  stand(a, 600, 270);
  stand(b, 560, 420);
  const sub = S.startSub(s, 0, b);
  assert.ok(sub && sub.logs.length === 3 && sub.logs[0].y === 420 && sub.logs[0].x === 640, 'one by you on your floor, and two more');
  assert.ok(sub.logs.every((l) => PLATFORMS.some((pl) => pl.y === l.y && l.x > pl.x && l.x < pl.x + pl.w)), 'every log on a floor');
  sub.real = 0;
  run(s, S.SUB_SEAL);
  assert.ok(a.hid, 'gone');
  assert.ok(until(s, S.SUB_WAIT + 1, () => stand(b, 600, 420), 'swinghit', 1) && b.vx < -20, 'out of the real log, cut');
  assert.ok(!a.hid && a.x === 640 && a.y === 420, 'standing where it was');
  [s, a, b] = rig();
  stand(a, 600, 270);
  stand(b, 560, 420);
  S.startSub(s, 0, b).real = 0;
  run(s, S.SUB_SEAL + 2);
  s.bullets.push({ id: s.nextId++, x: 615, y: 400, vx: 20, vy: 0, o: 1, t: 30, k: 21, g: S.PISTOL });
  run(s, 1);
  assert.ok(saw(s, 'subspot', 0) && !a.hid && a.vx > 0 && s.kalpe.length === 0, 'shot out of it, no cut');

  // Shadow Step: he sinks and is gone; his shadow comes onto your floor at the end nearest him, slides after you, stops, and he rises out of it
  // and throws you up. A jump at the rise clears it.
  [s, a, b] = rig();
  stand(a, 200, 270);
  stand(b, 600, 420);
  const sink = S.startSink(s, 0, b);
  assert.ok(sink && sink.y === 420 && sink.x === 450, `on your floor, at the end nearest him (${sink?.x})`);
  run(s, S.SINK_DOWN);
  assert.ok(a.hid, 'gone into it');
  assert.ok(until(s, S.SINK_RISE + 60, () => stand(b, 600, 420), 'swinghit', 1) && b.vy < -10, `it reached you and he threw you up (${b.vy})`);
  assert.ok(!a.hid && a.g && a.y === 420 && Math.abs(a.x - 600) < 12, 'he stands where it stopped');
  [s, a, b] = rig();
  stand(a, 200, 270);
  stand(b, 600, 420);
  S.startSink(s, 0, b);
  assert.ok(!until(s, 60, () => (s.kalpe[0]?.stop ? Object.assign(b, { x: 600, y: 370, vx: 0, vy: 0, g: false, i: 0 }) : stand(b, 600, 420)), 'swinghit'), 'a jump clears it');
  assert.equal(s.kalpe.length, 0, 'and he is out');
  useMap(0);
}

// Area 1's rope (Nov 16): hanging on it (`ro`), only the turn and the gun work; the room moves you.
{
  const S = await import('./site/sim.js');
  const s = S.newGame();
  const p = S.addPlayer(s, 0);
  Object.assign(p, { hero: S.SNIPER, x: 300, y: 200, vx: 5, vy: 3, g: false, f: 1, c: 0, ro: 1, j: 2, dc: 0 });
  const did = S.movePlayer(p, S.KEY.LEFT | S.KEY.JUMP | S.KEY.DASH | S.KEY.SHOOT, [], []);
  assert.ok(p.x === 300 && p.y === 200 && p.vx === S.GUNS[p.gun].recoil && p.vy === 0, 'nothing moves you on the rope (but the recoil the room reads as a push)');
  assert.ok(p.f === -1 && did & S.DID.SHOT && p.j === 2 && p.ds === 0, 'you turn and fire, but neither jump nor dash');
  useMap(0);
}

// A `solid` floor (Area 1's tower roof, Nov 28): Down never drops through it, though a floor lies under it; a plain one still does.
{
  const S = await import('./site/sim.js');
  const s = S.newGame();
  const p = S.addPlayer(s, 0);
  for (const solid of [true, false]) {
    S.usePlatforms([{ x: 0, y: 100, w: 300, solid }, { x: 0, y: 420, w: 300 }]);
    Object.assign(p, { x: 150, y: 100, vx: 0, vy: 0, g: true, j: 2, i: 0, b: 0 });
    for (let t = 0; t < 60; t++) S.movePlayer(p, S.KEY.DOWN);
    assert.equal(p.y, solid ? 100 : 420, solid ? 'Down holds on a solid floor' : 'Down drops through a plain one');
  }
  useMap(0);
}

// Ramps (Area 5, Nov 21): walk from a floor up a ramp onto the higher floor and back down, never leaving the ground.
{
  const S = await import('./site/sim.js');
  const s = S.newGame();
  const p = S.addPlayer(s, 0);
  S.usePlatforms([{ x: 0, y: 300, w: 200 }, { x: 200, y: 300, w: 160, ramp: -100 }, { x: 360, y: 200, w: 200 }]);
  Object.assign(p, { x: 100, y: 300, vx: 0, vy: 0, g: true, j: 2, i: 0 });
  let air = 0;
  for (let t = 0; t < 70; t++) {
    S.movePlayer(p, S.KEY.RIGHT);
    if (!p.g) air++;
  }
  assert.ok(p.x > 380 && p.y === 200 && p.g, `up the ramp onto the top floor (at ${Math.round(p.x)},${p.y})`);
  assert.ok(air === 0, `never off the ground going up (${air} steps in the air)`);
  for (let t = 0; t < 70; t++) {
    S.movePlayer(p, S.KEY.LEFT);
    if (!p.g) air++;
  }
  assert.ok(p.x < 180 && p.y === 300 && p.g, `down the ramp onto the low floor (at ${Math.round(p.x)},${p.y})`);
  assert.ok(air === 0, `never off the ground coming down (${air} steps in the air)`);
  // A dash up a steep one (Larchfall's tavern floor, 50 up over 60, Nov 23) mustn't put you inside it and through it, from any start.
  S.usePlatforms([{ x: -400, y: 300, w: 600 }, { x: 200, y: 300, w: 60, ramp: -50 }, { x: 260, y: 250, w: 600 }]);
  for (let from = 90; from < 250; from += 3) {
    Object.assign(p, { x: 0, y: 300, vx: 0, vy: 0, g: true, j: 2, i: 0, b: 0, dc: 0, ds: 0, f: 1 });
    for (let t = 0; t < 90; t++) S.movePlayer(p, S.KEY.RIGHT | (p.x >= from && p.dc === 0 ? S.KEY.DASH : 0));
    assert.ok(p.g && p.y === 250, `a dash up a steep ramp from ${from} stays on it (at ${Math.round(p.x)},${Math.round(p.y)})`);
  }
  S.usePlatforms([{ x: 0, y: 300, w: 200 }, { x: 200, y: 300, w: 160, ramp: -100 }, { x: 360, y: 200, w: 200 }]);
  // Landing on one from a jump puts you on its slope.
  Object.assign(p, { x: 280, y: 150, vx: 0, vy: 0, g: false });
  for (let t = 0; t < 30 && !p.g; t++) S.movePlayer(p, 0);
  assert.ok(p.g && Math.abs(p.y - S.rampY({ x: 200, y: 300, w: 160, ramp: -100 }, p.x)) < 0.01, 'lands on the slope');
  // A switchback (Nov 23): two ramps leave a landing the same way; walking takes the upper, Down the lower.
  const up = { x: 20, y: 100, w: 220, ramp: 100 };
  const low = { x: 0, y: 300, w: 240, ramp: -100 };
  S.usePlatforms([low, up, { x: 240, y: 200, w: 60 }]);
  for (const [keys, want, name] of [[S.KEY.LEFT, up, 'walking off the landing takes the upper ramp'], [S.KEY.LEFT | S.KEY.DOWN, low, 'Down takes the lower ramp']]) {
    Object.assign(p, { x: 270, y: 200, vx: 0, vy: 0, g: true, j: 2, i: 0, b: 0 });
    for (let t = 0; t < 30; t++) S.movePlayer(p, keys);
    assert.ok(p.g && Math.abs(p.y - S.rampY(want, p.x)) < 0.01, `${name} (at ${Math.round(p.x)},${Math.round(p.y)})`);
  }
  // `ease` floors (Lantern Row's stairs, Dec 17): the low street runs on under the stair's slope and the high one starts where it ends.
  // Walking up and down, you keep to the ground and never pop more than a step's slope.
  const slope = { x: 185, y: 300, w: 105, ramp: -76 };
  S.usePlatforms([{ x: -300, y: 300, w: 530, ease: true }, slope, { x: 290, y: 224, w: 600, ease: true }]);
  Object.assign(p, { x: 100, y: 300, vx: 0, vy: 0, g: true, j: 2, i: 0, b: 0 });
  let jolt = 0;
  air = 0;
  for (const keys of [S.KEY.RIGHT, S.KEY.LEFT]) {
    for (let t = 0; t < 70; t++) {
      const y = p.y;
      S.movePlayer(p, keys);
      if (!p.g) air++;
      jolt = Math.max(jolt, Math.abs(p.y - y));
    }
    assert.ok(p.g && p.y === (keys === S.KEY.RIGHT ? 224 : 300), `walked ${keys === S.KEY.RIGHT ? 'up' : 'down'} the stair (at ${Math.round(p.x)},${p.y})`);
  }
  assert.ok(air === 0 && jolt < 6, `never off the ground (${air}) and no pop (${jolt.toFixed(1)})`);
  S.usePlatforms(S.MAPS[0].platforms);
}

// Area 1's brute (Nov 26; Nov 27: Big Juno): hit on a bigger body; his jump comes down on his own spot whatever hits him in the air, and
// its wave throws whoever stands on that floor but not whoever jumps it, nor his own men (`crew`); his men are `light` 2: a hit throws
// them twice as far as a fan guard.
{
  const M = SIM;
  const BRIDGE = M.MAPS.findIndex((m) => m.name === 'The Broken Bridge');
  assert.ok(BRIDGE >= M.PVP_MAPS, 'the brute’s bridge is campaign only');
  const [L, R, D] = M.MAPS[BRIDGE].platforms;
  // Nov 28 (Adrian): raised over the fire's floor (420), so a man shot off it falls into the gap.
  assert.ok(L.y === M.BRIDGE_Y && 420 - L.y >= 40, 'the bridge raised over the fire’s floor');
  assert.ok(L.w === R.w && L.y === R.y && R.x - (L.x + L.w) >= 80 && L.x > 100 && R.x + R.w < M.W - 100, 'two equal halves, a hole between, nothing past either end');
  assert.ok(D && L.y - D.y >= 70 && L.y - D.y <= 80 && D.x < L.x + L.w && D.x + D.w > R.x, 'the deck a row up, over the hole and both inner ends (Adrian’s sketch)');
  const bruteMatch = () => {
    const s = M.newGame();
    s.choice = BRIDGE;
    const you = M.addPlayer(s, 0);
    you.hero = M.SNIPER;
    const b = M.addPlayer(s, 1);
    b.hero = M.MAFIA;
    M.startRound(s);
    M.useMap(BRIDGE);
    s.drop = 1e9;
    b.br = 1;
    s.brute = M.newBrute();
    return [s, you, b];
  };
  const stand = (p, x, y = L.y) => Object.assign(p, { x, y, vx: 0, vy: 0, g: true, j: 2, i: 0, c: 0, b: 0, n: 0, hk: 0 });
  const tick = (s, n) => {
    for (let i = 0; i < n; i++) {
      M.step(s, () => 0);
      M.bruteStep(s);
    }
  };
  let [s, you, b] = bruteMatch();
  assert.deepEqual(M.bodySize(b), { w: M.PW * M.BRUTE_K, h: M.PH * M.BRUTE_K }, 'a bigger body to hit');
  assert.ok(M.BRUTE_K > 1 && M.BRUTE_K < 1.4, 'a little smaller than before (Nov 27)');
  stand(b, 300);
  stand(you, 200);
  M.bruteLeap(s, b);
  tick(s, 10);
  assert.ok(!b.g && b.y < L.y - 20, 'up in the air');
  b.vx = 30;
  tick(s, M.LEAP_STEPS - 8);
  assert.ok(b.g && b.x === 300 && b.y === L.y && !s.brute.leap, `back down on his own spot (${b.x}, ${b.y})`);
  tick(s, 8);
  assert.ok(you.vx < -10 && you.vy < 0, 'the landing’s wave throws you');
  [s, you, b] = bruteMatch();
  stand(b, 300);
  stand(you, 200);
  M.bruteLeap(s, b);
  for (let i = 0; i < M.LEAP_STEPS + 6; i++) {
    tick(s, 1);
    if (i === M.LEAP_STEPS - 2) Object.assign(you, { vy: -14, g: false });
  }
  assert.ok(Math.abs(you.vx) < 1, 'a jump goes over it');
  [s, you, b] = bruteMatch();
  stand(b, 300);
  stand(you, 200);
  you.crew = 1;
  M.bruteLeap(s, b);
  tick(s, M.LEAP_STEPS + 6);
  assert.ok(Math.abs(you.vx) < 1, 'his own men keep their feet');
  const shoved = (light) => {
    const [s2, , p] = bruteMatch();
    stand(p, 300);
    Object.assign(p, { br: 0, light });
    M.push(s2, p, 10, -4, 0);
    return p.vx;
  };
  assert.ok(Math.abs(shoved(2) - shoved(1) * 2) < 1e-9, 'his men fly twice as far as a fan guard');
  M.useMap(0);
}

// Area 1's train (Nov 28): a one-way door (`out` -1) lets you walk out leftward and stops you walking back in.
{
  const [, d] = match(SNIPER, SNIPER);
  const door = { x: 500, y: PLATFORMS[0].y, out: -1 };
  onMain(d, 560);
  for (let t = 0; t < 40; t++) movePlayer(d, KEY.LEFT, [door], []);
  assert.ok(d.x < door.x - WALL_W, 'out through the door');
  for (let t = 0; t < 60; t++) movePlayer(d, KEY.RIGHT, [door], []);
  assert.ok(d.x < door.x, 'not back in');
}
// Area 1's room front doors (Dec 15): a `you` wall stops you and lets his men (`kind`) through.
{
  const [, d] = match(SNIPER, SNIPER);
  const door = { x: 500, y: PLATFORMS[0].y, you: 1 };
  onMain(d, 440);
  for (let t = 0; t < 60; t++) movePlayer(d, KEY.RIGHT, [door], []);
  assert.ok(d.x < door.x, 'you stay in the room');
  d.kind = 'guard';
  for (let t = 0; t < 60; t++) movePlayer(d, KEY.RIGHT, [door], []);
  assert.ok(d.x > door.x + WALL_W, 'his men go out');
  delete d.kind;
}
// A fight's own floors (`plat`, Area 1's bridge, Nov 30) hold every step and still score, unlike a road's `floors`.
{
  const [s] = match(SNIPER, SNIPER);
  const span = [{ x: 0, y: 300, w: 960 }];
  s.plat = span;
  run(s, 3);
  assert.equal(SIM.PLATFORMS, span, 'the fight keeps its own floors');
  delete s.plat;
  run(s, 1);
  assert.equal(SIM.PLATFORMS, SIM.MAPS[s.map].platforms, 'and the map’s come back without them');
}
// Runes (Dec 1, campaign only): each one's rule.
{
  // Quickdraw: a dash fills the magazine; without it, a dash leaves it alone.
  for (const rn of ['quickdraw', undefined]) {
    const [, p] = match(SNIPER);
    onMain(p);
    Object.assign(p, { rn, pm: 3, pr: 5, dc: 0 });
    movePlayer(p, KEY.DASH);
    assert.equal(p.pm, rn ? GUNS[PISTOL].mag : 3, `quickdraw ${rn}`);
  }
  // Final Stand: the dash cools twice as fast on your last life only.
  for (const lives of [1, 2]) {
    const [, p] = match(SNIPER);
    onMain(p);
    Object.assign(p, { rn: 'stand', lives, dc: 0 });
    movePlayer(p, KEY.DASH);
    assert.equal(p.dc, lives === 1 ? Math.round(DASH_CD / SIM.STAND_DASH) : DASH_CD, `final stand, ${lives} lives`);
  }
  // Heavy Round and Glass: how far one pistol round pushes.
  const shove = (setup) => {
    const [g, x, y] = match(SNIPER, TRAPPER);
    onMain(x, 400);
    onMain(y, 460);
    x.f = 1;
    setup(x, y);
    run(g, 4, shooter(0));
    return y.vx;
  };
  const plain = shove(() => {});
  assert.ok(Math.abs(shove((x) => Object.assign(x, { rn: 'heavy', pm: 1 })) - plain * SIM.HEAVY_ROUND) < 0.01, 'heavy round: the last round');
  assert.ok(Math.abs(shove((x) => Object.assign(x, { rn: 'heavy', pm: 5 })) - plain) < 0.01, 'heavy round: not the others');
  assert.ok(Math.abs(shove((x) => (x.rn = 'glass')) - plain * SIM.GLASS) < 0.01, 'glass hits harder');
  assert.ok(Math.abs(shove((x, y) => (y.rn = 'glass')) - plain * SIM.GLASS) < 0.01, 'glass is pushed further');
  // Breaker: a dash through a man shoves him the way you're going, once.
  {
    const [g, x, y] = match(SNIPER, TRAPPER);
    onMain(x, 400);
    onMain(y, 440);
    Object.assign(x, { rn: 'breaker', f: 1, dc: 0 });
    run(g, DASH_STEPS, (who) => (who === 0 ? KEY.DASH : 0));
    assert.ok(y.vx > 10, `breaker shoves, got ${y.vx}`);
    assert.deepEqual(x.bh, [y.id]);
  }
  // Scavenger: the spot is picked SCAV_WARN early and the crate falls there; what it holds lasts longer.
  {
    const [g, p] = match(SNIPER);
    p.rn = 'scavenger';
    Object.assign(p, { x: 2000, y: 0, i: 1e9 });
    g.drop = SIM.SCAV_WARN + 3;
    run(g, 2);
    assert.ok(!g.nc, 'not yet');
    run(g, 1);
    assert.ok(g.nc && Number.isFinite(g.nc.y), 'next crate shown');
    assert.ok(snapshotOf(g).nc, 'sent');
    const at = g.nc.x;
    run(g, SIM.SCAV_WARN);
    assert.equal(g.crates.at(-1)?.x, at, 'falls where shown');
    assert.equal(g.nc, null);
    applyItem(g, p, item('boots'));
    assert.equal(p.rb, Math.round(450 * SIM.SCAV_MORE));
  }
}

// Every melody must fill its chords exactly, or the music drifts out of step with itself on each loop.
const { SONGS } = await import('./site/audio.js');
for (const [name, tune] of Object.entries(SONGS)) assert.equal(tune.steps, tune.chords.length * 16, name);

// Area 18's trolley (Dec 7): holding it (`ct`) you walk at CART_PACE, keep facing it, and can't jump, dash or shoot.
{
  const S = await import('./site/sim.js');
  const g = S.newGame();
  const p = S.addPlayer(g, 0);
  S.usePlatforms([{ x: 0, y: 420, w: 2000 }]);
  Object.assign(p, { hero: S.SNIPER, x: 1000, y: 420, vx: 0, vy: 0, g: true, j: 2, i: 0, f: 1, b: 0, c: 0, dc: 0, ct: 1 });
  for (let t = 0; t < 40; t++) S.movePlayer(p, t % 2 ? S.KEY.LEFT | S.KEY.JUMP | S.KEY.DASH | S.KEY.SHOOT : S.KEY.LEFT);
  assert.ok(p.g && p.y === 420 && p.ds === 0 && p.c === 0, 'no jump, dash or shot while holding it');
  assert.ok(p.f === 1 && Math.abs(p.vx + S.MAX_RUN * S.CART_PACE) < 0.01, 'facing it, at the trolley pace');
}

// Dec 8: a road's `outY` puts the out line lower (Area 18's Sorting Line stands below H + OUT_MARGIN); without it, the usual line.
{
  const S = await import('./site/sim.js');
  for (const [outY, ko] of [[undefined, true], [900, false]]) {
    const g = S.newGame();
    S.addPlayer(g, 0);
    S.startRound(g);
    const p = g.players[0];
    g.floors = [{ x: 0, y: 740, w: 2000 }];
    if (outY) g.outY = outY;
    Object.assign(p, { x: 1000, y: 740, vx: 0, vy: 0, g: true, i: 0 });
    g.fx = [];
    S.step(g, () => 0);
    assert.equal(g.fx.some((f) => f.k === 'ko'), ko, `outY ${outY}`);
  }
}

// Dec 11, Area 1's Old Drain: `cover` shrugs off a hit from further than its reach and takes one from inside it.
{
  const g = newGame();
  const a = addPlayer(g, 0);
  const b = addPlayer(g, 1);
  Object.assign(b, { x: 300, y: 420, vx: 0, vy: 0, g: true, cover: 280 });
  Object.assign(a, { x: 900, y: 420 });
  assert.equal(push(g, b, -6, -3, a.id), false, 'from far off it glances');
  assert.equal(b.vx, 0, 'and he stays put');
  assert.ok(g.fx.some((f) => f.k === 'glance'), 'a glance shows');
  a.x = 500;
  assert.equal(push(g, b, -6, -3, a.id), true, 'up close it moves him');
  assert.ok(b.vx < 0, 'shoved');
}

// Dec 12, Area 1's Old Drain: an `on` wall (the valve box's face, standing on the gallery at 250) never stops a jump from the walk under
// it; a plain one there does.
{
  const S = await import('./site/sim.js');
  const s = S.newGame();
  const p = S.addPlayer(s, 0);
  // A floor at 340 here so one jump (about 88) reaches past the wall's foot.
  S.usePlatforms([{ x: 0, y: 420, w: 400 }, { x: 0, y: 340, w: 400 }]);
  for (const on of [340, undefined]) {
    const walls = [{ x: 200, y: 336, riser: 1, hp: 1e9, ...(on && { on }) }];
    Object.assign(p, { x: 200, y: 420, vx: 0, vy: 0, g: true, j: 2, i: 0, b: 0 });
    let top = 420;
    for (let t = 0; t < 40; t++) {
      S.movePlayer(p, t === 0 ? S.KEY.JUMP : 0, walls, []);
      top = Math.min(top, p.y);
    }
    if (on) assert.ok(top < 340, `under an on wall a jump goes up freely (${top})`);
    else assert.ok(top > 340, `a plain wall bumps the head (${top})`);
  }
  // And it still stops someone on the gallery walking into it.
  const walls = [{ x: 200, y: 336, riser: 1, hp: 1e9, on: 340 }];
  Object.assign(p, { x: 120, y: 340, vx: 0, vy: 0, g: true, j: 2, i: 0, b: 0 });
  for (let t = 0; t < 30; t++) S.movePlayer(p, S.KEY.RIGHT, walls, []);
  assert.ok(p.x < 200, `on the gallery the box stops you (${p.x})`);
  useMap(0);
}

// Every gear levels (Dec 12, Adrian): the thirteen that had one number got five; level 1 is the old number, so PvP doesn't change.
{
  const { TUNE, skillCd, NADE_CD, AQUILLES, DUSK, ILLUSIONIST, RIME, SANTA, SEEDEA, TETHER, VI, MAFIA } = SIM;
  for (const h of [MAFIA, SPRINTER, SHIFTER, SANTA, DUSK, AQUILLES, ILLUSIONIST, RIME, TETHER, SEEDEA, CASSIO, DEXTAR, VI]) {
    assert.ok(TUNE[h], `levels for ${h}`);
    for (const list of Object.values(TUNE[h])) assert.equal(list.length, 5);
    assert.equal(skillCd({}, h), h === MAFIA ? NADE_CD : SKILL_CD[h], `level 1 cooldown unchanged for ${h}`);
  }
  assert.equal(TUNE[SPRINTER].time[0] * STEPS_PER_SEC, SPEED_STEPS);
  assert.equal(TUNE[CASSIO].time[0] * STEPS_PER_SEC, BIKE_STEPS);
  // Overdrive on 5 lasts longer and arms more arc shots.
  let [s5, p5] = match(SPRINTER);
  p5.lv = { [SPRINTER]: 5 };
  onMain(p5, 200);
  press(p5);
  assert.equal(p5.sp, TUNE[SPRINTER].time[4] * STEPS_PER_SEC - 1);
  assert.equal(p5.ammo, TUNE[SPRINTER].shots[4]);
  assert.equal(skillCd(p5, SPRINTER), TUNE[SPRINTER].cd[4] * STEPS_PER_SEC);
}

// A same-screen match sets its own lives (Dec 13, `s.lives`); unset, every room keeps LIVES.
{
  const g = SIM.newGame();
  g.lives = 3;
  SIM.addPlayer(g, 0);
  SIM.addPlayer(g, 1);
  assert.equal(g.players[0].lives, 3, 'a new player takes the match lives');
  startRound(g);
  assert.ok(g.players.every((p) => p.lives === 3), 'every round starts on the match lives');
  const r = SIM.newGame();
  SIM.addPlayer(r, 0);
  assert.equal(r.players[0].lives, LIVES, 'rooms keep LIVES');
  useMap(0);
}

// Seedea's fight (Dec 13): The Tide Steps and her kit, Undertow, Blowholes, Breaker and Spring Tide (sim.js). Every move warns first, hits
// where its mark shows, never touches her, and lets a dash through; Spring Tide ends on a shot that lands and puts you back over the bridge.
{
  const T = SIM.MAPS[SIM.TIDE_STEPS];
  assert.ok(SIM.TIDE_STEPS >= PVP_MAPS, 'campaign only');
  assert.equal(T.platforms.length, 7);
  assert.equal(Math.min(...T.platforms.map((pl) => pl.x)), 125, '125 open on the left');
  assert.equal(W - Math.max(...T.platforms.map((pl) => pl.x + pl.w)), 125, '125 open on the right');
  const shape = (m) => JSON.stringify(m.platforms.map(({ x, y, w }) => [x, y, w]).sort());
  assert.ok(MAPS.every((m) => m === T || shape(m) !== shape(T)), 'no old layout');
  const tide = (...heroes) => {
    const g = newGame();
    g.choice = SIM.TIDE_STEPS;
    const ps = heroes.map((hero, id) => Object.assign(addPlayer(g, id), { hero }));
    startRound(g);
    g.drop = 1e9;
    return [g, ...ps];
  };
  const at = (p, x, y) => Object.assign(p, { x, y, vx: 0, vy: 0, g: true, j: 2, i: 0, c: 0, b: 0 });
  const saw = (g, k, id) => g.fx.some((f) => f.k === k && (id === undefined || f.id === id));
  let g, a, b, c;

  // Undertow: the two bottom rows pull out toward the nearer open side once the warning is over; not the ledges, not her, not a dash.
  [g, a, b, c] = tide(SEEDEA, SNIPER, SNIPER);
  at(a, 620, 420);
  at(b, 300, 420);
  at(c, 180, 270);
  assert.ok(SIM.startUndertow(g, 0));
  assert.ok(!SIM.startUndertow(g, 0), 'one at a time');
  run(g, SIM.UNDER_WARN);
  assert.equal(b.x, 300, 'only a warning yet');
  run(g, 10);
  assert.ok(b.x < 300 - 25, `pulled out to the left, at ${b.x}`);
  assert.equal(a.x, 620, 'never her');
  assert.equal(c.x, 180, 'the cliff ledge is out of it');
  b.i = 5;
  const bx = b.x;
  run(g, 3);
  assert.equal(b.x, bx, 'a dash holds');
  run(g, SIM.UNDER_LIVE);
  assert.equal(g.unders.length, 0, 'gone');

  // Blowholes: her own hole shut, the rest nearest you first, each marked and then a jet straight up.
  [g, a, b] = tide(SEEDEA, SNIPER);
  at(a, 660, 420);
  at(b, 300, 420);
  assert.deepEqual(SIM.startBlowholes(g, 0, b), [0, 1], 'yours first, hers shut');
  for (let i = 0; i < SIM.jetFire(0) - 1; i++) {
    at(b, 300, 420);
    run(g, 1);
  }
  assert.ok(!saw(g, 'blowhit'), 'only marks yet');
  assert.ok(g.fx.filter((f) => f.k === 'blowmark').length === 2, 'both marked before the first goes');
  at(b, 300, 420);
  run(g, 1);
  assert.ok(saw(g, 'blowhit', 1) && b.vy < -15, `thrown up, got ${b.vy}`);
  for (let i = 0; i < SIM.jetFire(1) - SIM.jetFire(0) + 3; i++) {
    at(b, 480, 345);
    b.i = 5;
    run(g, 1);
  }
  assert.equal(g.fx.filter((f) => f.k === 'blowhit').length, 1, 'a dash goes through the second');
  assert.ok(!saw(g, 'blowhit', 0), 'never her');
  run(g, SIM.JET_LIVE);
  assert.equal(g.blows.length, 0, 'gone');

  // Breaker: from the causeway's end away from her, along it; feet on it as the front reaches you and you're carried on. Over it, it passes.
  [g, a, b] = tide(SEEDEA, SNIPER);
  at(a, 620, 420);
  at(b, 400, 420);
  assert.equal(SIM.startBreaker(g, 0), 1, 'from the left end, toward her');
  let n = 0;
  for (; n < 200 && !saw(g, 'breakhit'); n++) {
    at(a, 620, 420);
    if (!g.breaks[0]?.hit.includes(1)) at(b, 400, 420);
    run(g, 1);
  }
  const reach = SIM.BREAK_WARN + ((400 - SIM.BREAK_FROM) / (SIM.BREAK_TO - SIM.BREAK_FROM)) * SIM.BREAK_RUN;
  assert.ok(Math.abs(n - reach) <= 2, `the wave took ${n} steps to reach 400 (${reach})`);
  assert.ok(b.vx > 20 && b.vy < 0, `carried on, got ${b.vx}, ${b.vy}`);
  assert.ok(!saw(g, 'breakhit', 0), 'never her');
  run(g, SIM.BREAK_RUN + SIM.BREAK_AFTER);
  assert.equal(g.breaks.length, 0, 'gone');
  [g, a, b] = tide(SEEDEA, SNIPER);
  at(a, 300, 420);
  assert.equal(SIM.startBreaker(g, 0), -1, 'from the right end when she is on the left');
  for (let i = 0; i < SIM.BREAK_WARN + SIM.BREAK_RUN + 2; i++) {
    Object.assign(b, { x: 500, y: 420 - SIM.BREAK_H - 6, vx: 0, vy: 0, g: false, i: 0 });
    run(g, 1);
  }
  assert.ok(!saw(g, 'breakhit'), 'jumped it');

  // Spring Tide: up to the shell throne, low water, a wave to the first line, a higher line, a wave to it. Under the water you're carried
  // out over the sides; you come back over the bridge; a shot that lands ends it.
  [g, a, b, c] = tide(SEEDEA, SNIPER, SNIPER);
  at(a, 620, 420);
  at(b, 300, 420);
  at(c, 180, 270);
  assert.ok(SIM.startSpringTide(g, 0));
  assert.ok(!SIM.startSpringTide(g, 0), 'once at a time');
  run(g, SIM.TIDE_RISE);
  assert.ok(a.x === 480 && Math.abs(a.y - 195) < 1, `on the throne, at ${a.x}, ${a.y}`);
  const bLives = b.lives;
  run(g, SIM.TIDE_LOW);
  assert.equal(b.lives, bLives, 'low water hurts nobody');
  run(g, SIM.TIDE_WAVE);
  assert.equal(b.lives, bLives - 1, 'the first wave carried the causeway off');
  assert.ok(c.lives === 3 || c.lives === LIVES, 'the ledge is over the first line');
  assert.ok(b.x === 430 || b.x === 530, `back over the throne bridge, at ${b.x}`);
  spawn(c);
  assert.ok(c.x > 386 && c.x < 574, 'everyone comes back over the bridge');
  assert.equal(SIM.tideLevel(SIM.TIDE_RISE + SIM.TIDE_LOW + SIM.TIDE_WAVE + SIM.TIDE_LOW2 + SIM.TIDE_WAVE / 2), 225, 'the second line');
  g.bullets.push({ id: g.nextId++, o: 1, x: a.x - 30, y: a.y - 18, vx: 20, vy: 0, t: 30, k: 21, g: 0 });
  run(g, 3);
  assert.ok(!g.tide && saw(g, 'springend'), 'a shot that lands ends it');
  spawn(c);
  assert.ok(c.x !== 430 && c.x !== 530, 'the usual spots again');
  [g, a] = tide(SEEDEA, SNIPER);
  at(a, 620, 420);
  SIM.startSpringTide(g, 0);
  run(g, SIM.TIDE_END + 1);
  assert.ok(!g.tide, 'it ends on its own after the second wave');
  useMap(0);
}

// Vesper, the Moth Queen (the event, Dec 14; site/vesper.js). Her own room on the Rose Window, solo.
{
  const V = await import('./site/vesper.js');
  const ROSE = SIM.MAPS.findIndex((m) => m.name === 'The Rose Window');
  assert.ok(ROSE >= 0 && SIM.MAPS[ROSE].event, 'the Rose Window is an event map');
  // Never a PvP pick: the host can't choose it.
  {
    const g = SIM.newGame();
    SIM.addPlayer(g, 0);
    SIM.addPlayer(g, 1);
    const before = g.choice;
    SIM.chooseMap(g, g.host, ROSE);
    assert.equal(g.choice, before, 'an event map is never a host pick');
  }
  const fight = (diff = 'medium', opts = {}) => {
    let last = null;
    const room = V.createVesperFight(diff, null, (m) => (last = m), null, null, { rand: () => 0.5, ...opts });
    return { room, last: () => last, v: room.kit.v, me: room.game.players[0], her: room.game.players[1] };
  };
  // Five lives each, and she waits for the talk to end.
  {
    const f = fight();
    assert.equal(f.me.lives, LIVES, 'you have five lives');
    assert.equal(f.her.lives, 5, 'she has five lives');
    f.room.tick();
    assert.equal(f.last().camp.ph, 'intro', 'the fight waits for go');
    f.room.send('{"go":1}');
    f.room.tick();
    assert.equal(f.last().camp.ph, 'fight', 'go starts it');
  }
  // While a lantern is lit a hit counts a quarter; with all three out, in full. Her own shots never hurt her.
  {
    const f = fight();
    f.room.send('{"go":1}');
    f.room.tick();
    f.v.open = true;
    f.v.hurt = 0;
    SIM.push(f.room.game, f.her, 20, 0, 0);
    const lit = f.v.hurt;
    assert.ok(lit > 0, 'a hit lands while lit');
    assert.equal(SIM.push(f.room.game, f.her, 20, 0, f.her.id), false, 'her own rounds pass her');
    for (const l of f.v.lanterns) l.hp = 0;
    f.v.hurt = 0;
    SIM.push(f.room.game, f.her, 20, 0, 0);
    assert.ok(Math.abs(f.v.hurt - lit * 4) < 1e-9, 'a hit with the lanterns out counts four times as much');
  }
  // A lantern takes three rounds; her own rounds pass it.
  {
    const f = fight();
    const s = f.room.game;
    const l = f.v.lanterns[0];
    assert.equal(V.LANTERN_HP, 3, 'three rounds to a lantern');
    for (let k = 0; k < 3; k++) {
      const hit = { o: f.me.id, x: l.x, y: l.y - SIM.LANTERN_UP, vx: 1, vy: 0 };
      assert.ok(SIM.vesperPop(s, hit, l.x - 2, l.x + 2), 'a round on a lantern pops it');
    }
    assert.equal(l.hp, 0, 'the third round breaks it');
    l.hp = 3;
    assert.equal(SIM.vesperPop(s, { o: f.her.id, x: l.x, y: l.y - SIM.LANTERN_UP, vx: 1, vy: 0 }, l.x - 2, l.x + 2), false, 'her rounds pass her lanterns');
  }
  // Light bridges are floors only while lit; the switch keeps the first one as fixed stone.
  {
    const f = fight();
    f.room.send('{"go":1}');
    f.room.tick();
    const base = SIM.MAPS[ROSE].platforms.length;
    f.v.bridges = [{ i: 1, st: 0, a: 0 }];
    f.room.kit.step(true);
    assert.ok(!f.room.game.plat.includes(V.BRIDGES[1]), 'an unlit bridge is no floor');
    f.v.bridges = [{ i: 1, st: 1, a: 0, solid: 999 }];
    f.room.kit.step(true);
    assert.ok(f.room.game.plat.includes(V.BRIDGES[1]), 'a lit bridge is a floor');
    const x = fight('medium', { fixed: true });
    x.room.send('{"go":1}');
    x.room.tick();
    x.v.bridges = [];
    x.room.kit.step(true);
    assert.ok(x.room.game.plat.includes(V.BRIDGES[0]), 'fixed bridges: the first stays');
    assert.ok(x.room.game.plat.length > base, 'fixed bridges add a floor');
  }
  // Her last life gone: her fall, then done, and her floors go with her.
  {
    const f = fight();
    f.room.send('{"go":1}');
    f.room.tick();
    f.room.send('{"devWin":1}');
    for (let n = 0; n < 30 * 20 && f.last().camp.ph !== 'done'; n++) f.room.tick();
    assert.equal(f.last().camp.ph, 'done', 'her fall ends the fight');
    assert.ok(f.last().camp.vf, 'the fall knows where she was');
    assert.equal(f.room.game.plat, SIM.MAPS[ROSE].platforms, 'only the map stone is left');
  }
  // Out of lives: lost.
  {
    const f = fight();
    f.room.send('{"go":1}');
    f.room.tick();
    f.me.lives = 0;
    f.room.tick();
    assert.equal(f.last().camp.ph, 'lost', 'no lives left: lost');
  }
  useMap(0);
}

// ---------- Second skills (Dec 16): L is the hero's own second skill in PvP. ----------
{
  const L = (s, p, more = 0) => {
    step(s, (id) => (id === p.id ? KEY.SKILL2 | more : 0));
    step(s, none);
  };
  const duel = (h, foeHero = TRAPPER) => {
    const [s, a, b] = match(h, foeHero);
    a.h2 = secondOf(h);
    b.h2 = secondOf(foeHero);
    onMain(a, 400);
    onMain(b, 520);
    a.f = 1;
    b.f = -1;
    Object.assign(b, { lives: 9 });
    return [s, a, b];
  };
  for (let h = 0; h < HERO_COUNT; h++) {
    assert.ok(isSecond(secondOf(h)) && !isSecond(h), `second skill kind for ${h}`);
    assert.ok(SIM.TUNE[secondOf(h)]?.cd?.[0] > 0, `a cooldown for hero ${h}'s second skill`);
    assert.ok(SIM.skillCd({ hero: h }, secondOf(h)) > 0);
  }

  // Every hero's second skill, fired in a real round, never throws or leaves a player somewhere strange.
  for (let h = 0; h < HERO_COUNT; h++) {
    const [s, a, b] = duel(h, (h + 7) % HERO_COUNT);
    L(s, a);
    assert.ok(a.cd2 > 0, `hero ${h}: L starts its cooldown`);
    for (let i = 0; i < 300; i++) step(s, (id) => [KEY.LEFT, KEY.RIGHT | KEY.SHOOT, KEY.JUMP, KEY.SKILL2, KEY.SKILL, KEY.DASH][(i + id * 3) % 6]);
    for (const p of s.players) assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y), `hero ${h}: positions stay numbers`);
    SIM.snapshotOf(s);
  }

  // Lines (caltrops, stone spikes, black ice) lie only on floor, stop at the ledge, and an air press over nothing costs nothing.
  for (const h of [NINJA, BOURBON, SIM.RIME]) {
    let [s, a] = duel(h);
    onMain(a, 640);
    L(s, a);
    const ln = s.lines.find((l) => l.o === a.id);
    assert.ok(ln && ln.x1 <= 690 + 0.5 && ln.x0 >= 640 - 1, `hero ${h}: the line stops at the ledge, got ${ln?.x0}..${ln?.x1}`);
    assert.equal(ln.y, 410, 'on the floor');
    [s, a] = duel(h);
    Object.assign(a, { x: 20, y: 60, g: false, vy: 0, f: -1 });
    L(s, a);
    assert.equal(a.cd2, 0, `hero ${h}: pressed over open air, no line and no cooldown`);
  }

  // Bourbon's wall and Seedea's lift pad: never over open air (fixed Dec 16). Off the ledge: on the floor below, or nothing.
  {
    let [s, a] = duel(BOURBON);
    onMain(a, 685);
    a.f = 1;
    assert.equal(press(a, KEY.SKILL) & DID.CAST, 0, 'no wall over the drop');
    assert.equal(a.cd, 0, 'and no cooldown spent');
    [s, a] = duel(SEEDEA);
    onMain(a, 685);
    a.f = 1;
    assert.equal(press(a, KEY.SKILL) & DID.CAST, 0, 'no pad over the drop');
    assert.equal(a.cd, 0);
    // Seedea's air press over nothing keeps her cooldown (it used to spend it with no pad).
    [s, a] = duel(SEEDEA);
    Object.assign(a, { x: 20, y: 60, g: false, f: -1 });
    press(a, KEY.SKILL);
    assert.equal(a.cd, 0, 'an air press over nothing keeps the cooldown');
    // Over a floor below, she still gets her pad, on that floor.
    [s, a] = duel(SEEDEA);
    Object.assign(a, { x: 470, y: 200, g: false, f: 1 });
    step(s, (id) => (id === a.id ? KEY.SKILL : 0));
    assert.ok(a.cd > 0, 'pad on the floor below');
  }

  // Caltrops slow you and take your dash.
  {
    const [s, a, b] = duel(NINJA);
    L(s, a);
    const ln = s.lines.find((l) => l.o === a.id);
    onMain(b, (ln.x0 + ln.x1) / 2);
    run(s, 2);
    assert.ok(b.cq > 0 && b.nd > 0, 'pricked: slowed, no dash');
    assert.equal(movePlayer(b, KEY.DASH) & DID.DASH, 0, 'no dash on caltrops');
  }

  // Black ice: you slide on it.
  {
    const [s, a, b] = duel(SIM.RIME);
    L(s, a);
    const ln = s.lines.find((l) => l.o === a.id);
    onMain(b, (ln.x0 + ln.x1) / 2);
    run(s, 2);
    assert.ok(b.ic > 0 && b.sl > 0, 'on the ice');
  }

  // Stone spikes pop a foe standing on them up, once.
  {
    const [s, a, b] = duel(BOURBON);
    L(s, a);
    const ln = s.lines.find((l) => l.o === a.id);
    onMain(b, (ln.x0 + ln.x1) / 2);
    let up = false;
    for (let i = 0; i < 30; i++) {
      step(s, none);
      if (b.vy < -5) up = true;
    }
    assert.ok(up, 'popped up');
  }

  // Slide tackle: low under shots, trips who it reaches.
  {
    const [s, a, b] = duel(SPRINTER);
    L(s, a);
    assert.ok(a.sd > 0, 'sliding');
    for (let i = 0; i < 12; i++) step(s, none);
    assert.ok(b.dn > 0 || b.hk > 0, 'tripped');
    const [s2, c, d] = duel(SPRINTER, SNIPER);
    c.sd = 10;
    d.gun = PISTOL;
    d.ammo = 12;
    s2.bullets.push({ id: 999, x: c.x + 40, y: c.y - 20, vx: -20, vy: 0, o: d.id, t: 10, k: 20, g: PISTOL });
    c.vx = 0;
    step(s2, none);
    step(s2, none);
    step(s2, none);
    assert.ok(s2.bullets.find((x) => x.id === 999)?.x < c.x - 10, 'the shot goes over the slide');
  }

  // Prop disguise: a crate that takes two hits, then breaks.
  {
    const [s, a, b] = duel(SHIFTER);
    L(s, a);
    assert.ok(a.pd > 0);
    assert.equal(push(s, a, 20, 0, b.id), false, 'first hit: the crate holds');
    assert.ok(a.pd > 0);
    assert.equal(push(s, a, 20, 0, b.id), false, 'second hit: the crate breaks');
    assert.equal(a.pd, 0, 'out of the crate');
    assert.notEqual(push(s, a, 20, 0, b.id), false, 'the next hit lands');
  }

  // Ribbon wrap: wrapped, you can't shoot.
  {
    const [s, a, b] = duel(SANTA, SNIPER);
    L(s, a);
    for (let i = 0; i < 20 && !(b.rw > 0); i++) step(s, none);
    assert.ok(b.rw > 0, 'wrapped');
    b.gun = PISTOL;
    b.ammo = 12;
    const shots = s.bullets.length;
    step(s, (id) => (id === b.id ? KEY.SHOOT : 0));
    assert.equal(s.bullets.length, shots, 'no shooting while wrapped');
  }

  // Ink slip: shots pass over, and the slide stops at the ledge.
  {
    const [s, a] = duel(DUSK);
    onMain(a, 600);
    a.f = 1;
    L(s, a);
    assert.ok(a.ik > 0);
    for (let i = 0; i < 60; i++) step(s, none);
    assert.ok(a.g && a.y === 410 && a.x < 690, `still on the floor at ${a.x}`);
  }

  // Spear throw shoves and drops; switcheroo swaps; slippery catch drops.
  {
    let [s, a, b] = duel(AQUILLES);
    L(s, a);
    let down = false;
    for (let i = 0; i < 20; i++) {
      step(s, none);
      if (b.dn > 0 && b.vx > 10) down = true;
    }
    assert.ok(down, 'speared: shoved and down');
    [s, a, b] = duel(SIM.ILLUSIONIST);
    L(s, a);
    for (let i = 0; i < 20; i++) step(s, none);
    assert.ok(a.x > b.x, 'swapped places');
    [s, a, b] = duel(SIM.ANGLER);
    L(s, a);
    let slipped = false;
    for (let i = 0; i < 20; i++) {
      step(s, none);
      if (b.dn > 0 && b.dk === 2) slipped = true;
    }
    assert.ok(slipped, 'slipped');
  }

  // The bear, the turret, Ken's big throw and the darkness each put one thing in the world.
  {
    let [s, a] = duel(SIM.POACHER);
    L(s, a);
    assert.equal(s.bears.length, 1, 'a bear');
    [s, a] = duel(SIM.HANDLER);
    L(s, a);
    assert.equal(s.turrets.filter((t) => t.o === a.id).length, 1, 'a turret');
    [s, a] = duel(TRAPPER);
    L(s, a);
    assert.equal(s.bignets.length, 1, 'a big net');
    [s, a] = duel(SIM.SHADE);
    L(s, a);
    assert.equal(s.darks.length, 1, 'the dark');
    run(s, 200);
    assert.equal(s.darks.length, 0, 'and it lifts');
  }

  // Safety line: knocked off, you're pulled back to the anchor.
  {
    const [s, a] = duel(SIM.TETHER);
    L(s, a);
    assert.ok(a.tl > 0);
    const [ax, ay] = [a.tax, a.tay];
    Object.assign(a, { x: 230, y: 470, g: false, vx: -10, vy: 6 });
    for (let i = 0; i < 20; i++) step(s, none);
    assert.ok(Math.abs(a.x - ax) < 2 && Math.abs(a.y - ay) < 2, `back at the anchor, got ${a.x},${a.y}`);
  }

  // Siren song: you walk toward Seedea; a dash breaks it.
  {
    const [s, a, b] = duel(SEEDEA);
    onMain(b, 700 - 30);
    L(s, a);
    assert.ok(b.sg > 0, 'singing');
    const x = b.x;
    step(s, (id) => (id === b.id ? KEY.RIGHT : 0));
    step(s, (id) => (id === b.id ? KEY.RIGHT : 0));
    assert.ok(b.x < x, 'walks to her, whatever you press');
    step(s, (id) => (id === b.id ? KEY.DASH : 0));
    assert.equal(b.sg, 0, 'a dash breaks it');
  }

  // Engine roar: shoved back, and no skills for a while.
  {
    const [s, a, b] = duel(SIM.CASSIO);
    onMain(b, 480);
    L(s, a);
    assert.ok(b.ns > 0 && b.vx > 0, 'shoved and muted');
    assert.equal(press(b, KEY.SKILL) & DID.CAST, 0, 'no skill while muted');
  }

  // Parry: a shot comes back, his.
  {
    const [s, a, b] = duel(DEXTAR, SNIPER);
    L(s, a);
    assert.ok(a.py > 0);
    s.bullets.push({ id: 999, x: a.x + 40, y: a.y - 20, vx: -20, vy: 0, o: b.id, t: 10, k: 20, g: PISTOL });
    step(s, none);
    step(s, none);
    const shot = s.bullets.find((x) => x.id === 999);
    assert.ok(shot && shot.vx > 0 && shot.o === a.id, 'sent back');
    assert.ok(Math.abs(a.vx) < 1, 'and he is not moved');
  }

  // Mind flip: your left and right swap.
  {
    const [s, a, b] = duel(SIM.VI);
    L(s, a);
    assert.ok(b.mf > 0);
    const x = b.x;
    for (let i = 0; i < 4; i++) movePlayer(b, KEY.RIGHT);
    assert.ok(b.x < x, 'right walks left');
  }

  // Parasol: out and back, and caught.
  {
    const [s, a, b] = duel(MAE);
    onMain(b, 600);
    L(s, a);
    assert.equal(s.parasols.length, 1);
    let hit = false;
    for (let i = 0; i < 150 && s.parasols.length; i++) {
      step(s, none);
      if (b.hk > 0 || b.vx > 4) hit = true;
    }
    assert.ok(hit, 'it hits on the way');
    assert.equal(s.parasols.length, 0, 'caught or gone');
  }

  // Ricochet round: turns back once at the world edge.
  {
    const [s, a, b] = duel(SNIPER);
    onMain(a, 300);
    onMain(b, 420);
    a.f = -1;
    L(s, a);
    let back = false;
    for (let i = 0; i < 30; i++) {
      step(s, none);
      if (b.vx > 10) back = true;
    }
    assert.ok(back, 'came back and hit the foe behind');
  }

  // Borrowed gear isn't dropped where everyone has their own two skills (Dec 16, Adrian: "remove it").
  {
    const [s] = duel(SNIPER);
    const borrow = item('borrow');
    for (let i = 0; i < 400; i++) assert.notEqual(SIM.chooseItem(s, i / 400), borrow, 'no borrowed gear in PvP');
    for (const p of s.players) p.h2 = SANTA;
    let seen = false;
    for (let i = 0; i < 400; i++) if (SIM.chooseItem(s, i / 400) === borrow) seen = true;
    assert.ok(seen, 'the campaign bag still can');
  }
}

console.log('game sim ok');
