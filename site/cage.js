// Area 13, The Cage (Adrian's plan, Nov 7; the cell rebuilt as the Kennel Block Dec 8, docs/kennel.md). Everything on it that isn't the run
// itself, played over the road the way a boss entrance plays over a fight:
// 1. Caught: walking out of Rods' grotto toward daylight, a cage drops on you (catch.js).
// 2. Black, long enough to read as later: the case's dial clicking in it, a blow. The page tells the room (`cell`) and you're moved there.
// 3. Waking up: your eyes blink open on the Kennel Block, the talk already going: they have The Boss in a steel chair over the drain for the
//    Black Case's code he never knew (Adrian, Dec 8). Every line his pick, one at a time (campaign.js `talk`); every line is played over
//    something being done (`goal`, `TIMED`, `drawBoss`): Kalpe at him with the dial and his knife, William hosing the blood to the drain, The
//    Boss covering for you, Otto silent by the table, Calli out of her ink door (Area 4's, raid.js) and Mae out of one in the ceiling (Dec 12), Kalpe up on the kennel at your
//    bars, the boom (Parker's, unseen), Calli's orders, her second door taking Mae, Kalpe and the case to Number One, Otto and William
//    out the left doorway, the way you'll go; Greg stays; The Boss tells you the tank. (Dec 9, Adrian: Shade, the stair, the bag and the
//    list gone; Otto and Calli in.)
// 4. The swing (Nov 29, Adrian: A and D, real chain and cage physics, you thrown side to side; Dec 8, Adrian: the gear didn't fit the
//    kennel, nor did a rail; his pick "The water tank"): the cage smashes into the riveted tank William's hose runs from; the first hit
//    dents it and a seam spurts, the second pops a rivet and a second jet, the third bursts the cage against it, the seam splits and a
//    sheet of water floods across the floor to the drain; you're thrown clear, roll up, and the camera takes in the room before you're
//    free. You leave The Boss (Adrian: no time).
// Also here: you in the drain cart (`hero`), ducked or lifted.
// Later on the road: the gate slamming shut behind you (dogs piling into the bars, Greg barking through them), and the trophy wall, where your
// things fly back to you. Movie bars on every scene, as on every cutscene (Adrian's rule). My calls: every timing, the camera, every action.
import { stamp, stampHero, drawHero, INK, CREAM, GOLD, KALPE_RED } from './heroes.js';
import { HANDLER, MAE, MAFIA, NINJA, DUSK, PISTOL } from './sim.js';
import { drawBubble } from './art.js';
import { drawSubtitle } from './rescue.js';
import { drawHound, DOG_SIZE, GREG_SIZE } from './fx.js';
import * as Fx from './fx.js';
import { play, playAt, setSong, setSongLevel } from './audio.js';
import { CATCH_MS, createCatch } from './catch.js';
import { GEAR, GREG_AT } from './clockmap.js';
import { PACK, PACK_BY_GREG, PACK_LOOKS } from './clockrun.js';
import { makeRig } from './cagegear.js';
import { drawCart, stampOtto, OTTO_STRIDE } from './clockart.js';
import { CAGE_W, CAGE_H, RING_TOP, cageSprite } from './huntart.js';
import { drawBag } from './clockfilm.js';
import { caseArt } from './lastcall.js';
import { bossBody, bossGrip, seatedPose } from './boss.js';
import { DOG } from './dog.js';
import { KB, UNDER, TOPS, TOP_DOGS, underFront } from './kennel.js';
import { INKD } from './clockwh.js';
import { inkDoor, doorStir, portalPut } from './raid.js';
import { drawLens } from './filmfx.js';
import { lampBeam } from './hotel.js';
import { glow } from './paint.js';

const ease = (u) => u * u * (3 - 2 * u);
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));

// The capture, in ms from the moment the room says you're caught. Nov 29: the catch itself is catch.js's film (CATCH_MS long); the black
// comes down over its end, and everything after it is moved on by how long it runs.
const LATER = CATCH_MS - 3150;
// Dec 8 (the Kennel Block): in the black, the case's dial clicking and a blow, not voices; the eyes open faster and the first line starts
// with the first blink, so there's no dead wait.
const C = { DARK: [CATCH_MS - 750, CATCH_MS - 150], CELL: CATCH_MS, TICKS: 3700 + LATER, SLAP: 4900 + LATER, WAKE: 6000 + LATER };
// The blinks: [opening from, open at, closing from, shut at]. The last one stays open.
const BLINKS = [
  [6000, 6200, 6450, 6600],
  [6800, 7100],
].map((b) => b.map((t) => t + LATER));
const TALK_AT = 6250 + LATER;
// How fast the gate scene's dogs trot up to the bars, in px a ms (a running dog is about 0.17).
const GATE_TROT_MS = 0.12;
// Each line of campaign.js's `talk` by name, in its order (Dec 12 rewrite; keep the two in step: campaign-test checks the beats' places).
// N.name is a line's place; SHOT_AT below gives each its shot by the same name.
const ORDER = [
  'walk', 'code', 'never', 'noUse', 'breathing', 'who', 'lie', 'chased',
  'talked', 'lies', 'tracking', 'wheres', 'wait', 'fall', 'forgot', 'quiet', 'nextTime', 'thatsHim', 'beat', 'laugh', 'soIt', 'shooter',
  'boom', 'fire', 'inside', 'orders', 'keep', 'ourselves', 'floor', 'finish', 'greg', 'gone', 'why', 'because', 'tried', 'personal',
];
const N = Object.fromEntries(ORDER.map((k, i) => [k, i]));
// The beats with no line: Kalpe's slow walk to The Boss after the pan (Dec 12, Adrian); Mae out of the ceiling door; the laugh; the
// boom, the room going mad before the speaker; gone (Dec 9): Otto and William running out the doorway before you speak.
const BEAT = { walk: 4600, fall: 4500, boom: 1300, gone: 1500, laugh: 1900 };
// Dec 9 (Adrian: "put a portal first, delay it, don't make them come out ... like 2 sec of nothing when it's open, then they come"): ms
// before a line's words show, while what it waits on plays. Dec 12: Calli's door opens (0.7 s), stands empty 2 s, she steps out alone,
// it shuts, she walks over; then she speaks first (Adrian, later that day).
const CALLI_OUT = 2700;
// Dec 12, later (Adrian: whoever talks moves): Calli starts speaking while she's still walking over.
const LEAD = { [N.talked]: CALLI_OUT + 700 };
// Mae's fall (Dec 12, Adrian): the ceiling door over where she lands, ms into the beat: it opens, she drops out, lands, lies there, gets up.
// Dec 12, later (Adrian: "do the same thing as Calli, portal first, then after 1 sec she fell"; "behind Calli so it's clear"): the door
// opens over the floor behind (left of) Calli, stands open and empty a second, then Mae drops; she lands facing Calli.
// Calli's cast (Dec 12): her hands up over this span of "Oh, wait." (ms); the way out opens this far into "ourselves", hands up.
const CAST = { up: [700, 1100], door: 650 };
const MAE_DROP_X = -515;
const MAE_X = -470;
// Dec 12, again (Adrian: the door "really too high"; she "stands up so fast ... unrealistic"): lower, and she gets up in stages: lies
// winded, rolls up to sitting (`sit` to `sat`), a breath, then up off a crouch (`rise` to `stood`).
const FALL = { open: 450, drop: 1450, land: 2050, sit: 2760, sat: 3260, rise: 3510, stood: 4160, shut: 2200 };
const lead = (i) => LEAD[i] ?? 0;
const READ_BASE = 1100;
const READ_CHAR = 65;
const readMs = (text) => READ_BASE + text.length * READ_CHAR;
// The rig (Dec 9, cagegear.js `makeRig`: the chain, the cage on its ring and you in it, one physics): the chain from the pulley to the
// ring's middle, so the cage's foot hangs 64 over the floor; the cage is the catch's own iron one (huntart.js).
const CHAIN = 135;
const RING = [RING_TOP[0], RING_TOP[1] + 8];
// A hit counts when a corner of the cage meets the tank this fast (px/s); softer, it only knocks.
const HIT_V = 120;
const HITS = 3;
// The third hit (Dec 9, Adrian: the gear's smash didn't fit a water tank; reanimated, mine): a stop on the impact (`stop` ms), the seam
// splits (`split`) and the water out of it throws the cage back off the tank, the shackle shears (`snap`); the cage drops, lands and bursts
// open on its torn right side, throwing you out; you hit the floor, roll (`roll`), get up (`up`); the camera takes in the room (`look`)
// and you're free (`out`). The first three are ms after the hit; the rest follow what the physics does (`drop`).
const BREAK = { stop: 80, split: 30, snap: 110, roll: 480, up: 280, look: 120, out: 1900 };
// The cage's wreck: where its torn-off door lands from it.
const WRECK = { door: -92 };
// The tank (Dec 8): its size, from its left face (where the gear's teeth were); how long the split pours hard, how far the flood runs.
const TANK = { w: 150, top: -238, bot: -96, pour: 3200, run: 2600 };
// Where you land, as an offset from the cell (clockmap.js's FREE): Dec 9, left of the wreck (it lies against the tank now).
const DOWN_X = -40;
const COLOR = { william: '#c9a24a', kalpe: KALPE_RED, mae: '#e04a3a', calli: '#2c4a7a' };
const DUST = ['#5a4a3c', '#7a6a58', '#3a3028'];
// Each shot of the talk, by the line's place: [x from the cell, y from the floor, zoom]. A new kind each line (two-shot, close-up, reveal,
// over a shoulder, a push-in, wide); glided to on the spring, fixed while they talk; handheld only after the boom. Mine.
const SHOT_AT = {
  walk: [-360, -70, 1.5], // Dec 12: The Boss in his chair, Kalpe walking in slowly from the left
  code: [-282, -62, 1.8], // Kalpe at him, the table: a two-shot
  never: [-244, -50, 2.05], // The Boss, still and close
  noUse: [-268, -54, 1.95], // the knife at his throat
  breathing: [-196, -72, 1.42], // William hosing, the three of them
  who: [-140, -120, 1.18], // up to you: a reveal
  lie: [-112, -100, 1.42], // past your cage down at him
  chased: [-232, -58, 1.74], // William at him
  talked: [-410, -80, 1.45], // Calli's door: she steps out alone and walks over; Kalpe turns to her
  lies: [-366, -70, 1.6], // Kalpe and Calli, a two-shot
  tracking: [-430, -72, 1.75], // Calli
  wheres: [-322, -64, 1.8], // Kalpe
  wait: [-430, -76, 1.9], // Calli, close: "Oh, wait."
  fall: [-400, -124, 1.35], // floor to ceiling: the door up there, Mae out of it onto the tiles
  forgot: [-414, -66, 1.85], // Mae getting up, Calli beside her
  quiet: [-424, -70, 1.9], // Calli
  nextTime: [-404, -64, 1.9], // Mae
  thatsHim: [-250, -100, 1.15], // Mae looking up at you, wide
  beat: [-190, -104, 1.22], // Kalpe walking to your cage
  laugh: [-232, -58, 1.9], // The Boss laughing
  soIt: [-70, -102, 1.66], // Kalpe up at your bars
  shooter: [-56, -112, 1.85], // push in on Kalpe
  boom: [-110, -128, 1.14], // the boom: out wide
  fire: [-176, -150, 1.4], // the speaker on the pier and the room under it (Dec 12)
  inside: [-300, -92, 1.3], // the room up on its feet
  orders: [-372, -78, 1.42], // Calli's orders
  keep: [-352, -70, 1.55], // Mae; Kalpe takes the case
  ourselves: [-458, -78, 1.55], // her second door
  floor: [-470, -72, 1.7], // Mae into it, on the floor this time
  finish: [-300, -104, 1.3], // Kalpe at the door, you up there
  greg: [-200, -86, 1.3], // William at the rack, Greg under you
  // Dec 9 (Adrian's B, shots mine): Otto and William out the doorway, then you and The Boss.
  gone: [-262, -90, 1.3], // a drift left after them: the doorway's dark at the edge
  why: [-20, -98, 1.8], // close on you in the cage
  because: [-238, -56, 1.92], // The Boss looking up, close
  tried: [-130, -100, 1.45], // past your cage down at him
  personal: [-90, -124, 1.26], // out wide: him, you, the tank, into the swing's wide
};
const SHOTS = ORDER.map((k) => SHOT_AT[k]);
// What's heard on each line, [line, ms into it, sound]. Mine.
const TIMED = [
  [N.code, 150, 'tick'], [N.code, 420, 'tick'], [N.code, 700, 'tick'], [N.code, 980, 'tick'], [N.never, 350, 'cough'],
  [N.noUse, 0, 'knife'], [N.who, 0, 'creak'], [N.who, 300, 'growl'], [N.chased, 250, 'grab'],
  [N.talked, CALLI_OUT, 'growl'], [N.wait, CAST.up[0], 'whisper'], [N.ourselves, CAST.door - 400, 'whisper'], [N.fall, 0, 'whoomph'], [N.fall, 0, 'inkrise'], [N.fall, FALL.shut, 'inkcrash'], [N.fall, FALL.drop, 'whoosh'], [N.fall, FALL.land, 'bodyfall'], [N.fall, FALL.land + 40, 'thud'],
  [N.fall, FALL.sit, 'cloth'], [N.fall, FALL.rise, 'grit'], [N.fall, FALL.rise + 200, 'cloth'], [N.laugh, 500, 'cough'], [N.soIt, 700, 'growl'], [N.shooter, 1400, 'knife'], [N.boom, 350, 'bark'],
  [N.boom, 60, 'bulb'], [N.boom, 200, 'dustfall'], [N.boom, 450, 'pebbles'], [N.boom, 700, 'ropecreak'], [N.boom, 600, 'alarm'], [N.boom, 900, 'bark'], [N.boom, 1100, 'chain'], [N.fire, 300, 'heave'], [N.finish, 300, 'knife'],
  [N.greg, 900, 'growl'], [N.why, 0, 'creak'], [N.because, 300, 'cough'], [N.personal, 3000, 'groan'],
];
// Dec 9 (Adrian): how long after the talk, with no hit on the tank, The Boss gives his tip (5 s, then 7 s, his call).
const TIP_AFTER = 7000;

// The dark past the cell's left wall in its films, a soft edge (made once).
let DARK = null;

export function createCage(road, hooks) {
  const film = createCatch(road, hooks);
  // The catch film has the screen until the black takes you to the cell.
  const catching = (now) => caughtAt !== null && now - caughtAt < C.CELL;
  const cell = road.cell;
  const pulley = { x: cell.x, y: cell.y - 304 };
  // The tank's left face where the old gear's teeth were (GEAR, clockmap.js): the same swing still breaks you out.
  const gear = GEAR;
  const REACH = gear.x - gear.r + 4;
  const TX = REACH + 2;
  // Where each hit landed on the tank (its dents and jets).
  const dents = [];
  // The rig: the chain, the cage and you in it (made on the first frame in the cell). jolt: the tank shaking off a hit.
  let rig = null;
  let jolt = 0;
  let ripped = false;
  let tornAt = null;
  // Which way you face in the cage (at The Boss, on the left, while they talk), and how hard you're braced on the bars.
  let face = -1;
  let brace = 0;
  // The break's times (ms after the third hit, as they happen), the frozen beat on the impact, and you out on the floor.
  let drop = null;
  let stopUntil = 0;
  let down = null;
  let thrownAt = null;
  let softAt = 0;
  let barsAt = 0;
  let creakSide = 0;
  // The cage's bars, torn off and flying.
  let shards = [];
  let caughtAt = null;
  let sentCell = false;
  let line = -1;
  let lineAt = 0;
  let mode = 'idle';
  let hits = 0;
  let hitAt = 0;
  let crashAt = null;
  // When the swing became yours, and when The Boss gave his tip (Dec 9).
  let swingAt = null;
  let tipAt = null;
  // The room's last camp, for the cart.
  let lastCamp = null;
  let sentFree = false;
  let last = 0;
  let barsOut = null;
  let gateAt = null;
  let gatePack = null;
  let trophyAt = null;
  const bits = [];
  const fired = new Set();
  const once = (k, fn) => {
    if (!fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  const rubble = (x, y, n, colors, up = 3) => {
    for (let i = 0; i < n; i++) bits.push({ x: x + (Math.random() - 0.5) * 30, y, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * up, s: 2 + Math.random() * 3, c: colors[i % colors.length], life: 70 });
  };
  // The talk, line by line (campaign.js `talk`); what everyone does on each is below, by the line's place.
  const script = road.talk;
  const shown = () => script[line];
  const X = (d) => cell.x + d;
  const F = cell.y;
  // Dev stills (Dec 8): ?campaign=1&cage=catch&line=N goes straight to line N of the talk; &hold keeps it there, &age=ms that far in.
  const dev = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
  const devLine = dev?.has('line') ? Number(dev.get('line')) : null;
  const devHold = !!dev?.has('hold');
  const devAge = Number(dev?.get('age') ?? 1500);
  // The line the staging is on: -1 before the talk, past the end after it.
  const L = () => (mode === 'talk' ? line : mode === 'capture' || mode === 'idle' ? -1 : 99);

  function nextLine(now) {
    line++;
    lineAt = now;
    const s = script[line];
    if (!s) {
      mode = 'swing';
      swingAt = now;
      hooks.cinema(false);
      return;
    }
    if (s.do === 'boom') {
      // Parker's, far off in the furnace hall (Chapter 2's); nobody here knows whose. Dec 12 (Adrian: "so bad, unreal"): far off, so no
      // fire here: the vault takes the shock. A hard jolt, the lights cut out and stutter back, everything hung sways a little, and grit
      // sifts off the vault in thin streams with a few bits of mortar.
      play('farboom');
      play('rumble');
      Fx.addShake(7);
      kick(now, 0.07);
      rig?.shove(14, -4);
      hangKick = now;
      for (const dx of [-470, -340, -215, -60, 120, 300, 470]) {
        const x = X(dx) + (Math.random() - 0.5) * 30;
        dusts.push({ x, at: now + Math.random() * 350, dur: 1300 + Math.random() * 1000 });
        rubble(x, F + CEIL, 2, DUST, 0.4);
      }
      return;
    }
    if (s.do) return;
    // Dec 9: your lines: you shift your weight and the cage sways a little; it creaks as The Boss lies, and Kalpe grabs its bars.
    if (!s.who) rig?.shove(10 * (line % 4 ? 1 : -1), 0);
    if (line === N.lie || line === N.soIt) rig?.shove(line === N.soIt ? -16 : 12, 0);
    // The wall speaker keys up before its voice (Dec 12).
    if (s.who === 'Speaker') play('paon'), play('squelch'), play('radiohiss');
    else play('browse');
  }

  // The rig (cagegear.js): the tank's face is a wall to it, the floor under it.
  function makeIt() {
    rig = makeRig({ pulley, len: CHAIN, w: CAGE_W, h: CAGE_H, ring: RING });
    rig.setWall(REACH, F + TANK.top - 6, F - 8);
    rig.setFloor(F - 1);
    return rig;
  }
  // One of the three hits: the tank rings and dents where the corner met it, a jet out of the dent, sparks; Greg.
  function strike(now, y) {
    hits++;
    hitAt = now;
    jolt = 7 + hits * 3;
    play('gearhit');
    play(hits === 1 ? 'clank' : 'chainsnap');
    play('bark');
    kick(now, 0.02 + 0.008 * hits);
    dents.push({ y: Math.max(cell.y + TANK.top + 30, Math.min(cell.y + TANK.bot - 20, y)), at: now });
    play('splash');
    rubble(TX, y, 10, ['#c8dce4', '#9ab8c4', '#e8f2f4'], 4);
    rubble(TX, y, 10 + hits * 8, ['#ffe08a', '#ffb347', '#fff3d0'], 6);
    // Off the beam overhead, dust.
    if (hits >= 2) rubble(pulley.x, pulley.y + 6, 16, ['#6a5a48', '#8a7a66', '#3a3028'], 1);
    Fx.trigger({ k: 'press', x: TX, y });
  }
  // The third: a stop on the impact, then the break runs (tick).
  function crash(now) {
    crashAt = now;
    stopUntil = now + BREAK.stop;
    drop = { rip: BREAK.snap, land: 1e9, look: 1e9, out: 1e9 };
    play('creak');
    Fx.addShake(8);
  }
  // The shackle shears: sparks at the ring, the sheared link off on its own; the cage and you fall.
  function snap(now) {
    rig.snap();
    // The sheared link's last jerk turns it back toward level as it falls, so it lands on its feet.
    rig.spin((-rig.pose().rot / 0.45) * 0.9);
    const r = rig.pose().ring;
    play('chainsnap');
    rubble(r[0], r[1], 18, ['#ffe08a', '#ffb347', '#fff3d0'], 5);
    shards.push({ x: r[0], y: r[1], vx: -3, vy: -5, a: 0, va: 0.5, w: 7, h: 4 });
  }
  // The cage hits the floor: its welds give at the top left, bars fly, you're thrown out of the tear, up and over.
  function tear(now) {
    const c = rig.pose();
    const cx = c.x + Math.sin(c.rot) * 45;
    const cy = c.y - Math.cos(c.rot) * 45;
    // A few bars off the tear, not a blast: they hop and clatter down round it.
    for (let i = 0; i < 9; i++) {
      const flat = i % 3 === 0;
      shards.push({ x: cx - 14 - Math.random() * 26, y: cy - 10 - Math.random() * 30, vx: -1 - Math.random() * 3.5, vy: -2.5 - Math.random() * 3, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, w: flat ? 20 + Math.random() * 24 : 3, h: flat ? 4 : 16 + Math.random() * 26 });
    }
    rubble(cx, c.y - 4, 16, ['#c8dce4', '#9ab8c4', '#5a5e62'], 4);
    play('crash');
    play('clank');
    play('hatch');
    jolt = 14;
    ripped = true;
    tornAt = now;
    thrownAt = now;
    Fx.addShake(9);
    // Out the tear, up and over, clear of the wreck.
    rig.release(-190, -250);
  }
  // You hit the floor; the roll to your feet is counted from here.
  function land(now) {
    const y = rig.pose().you;
    down = { at: now, x: y.x, rot: spunAt(now) };
    play('skid');
    play('splash');
    rubble(y.x, cell.y - 2, 10, ['#c8dce4', '#9ab8c4', '#e8f2f4'], 3);
    drop.land = now - crashAt;
    drop.look = drop.land + BREAK.roll + BREAK.up + BREAK.look;
    drop.out = drop.look + BREAK.out;
  }
  // How far you've turned over in the air since the cage threw you.
  const spunAt = (now) => ((now - thrownAt) / 1000) * 11;
  // You, out of the cage: tumbling through the air, then the roll along the wet floor to where the run starts, then up off a crouch.
  function youOut(now) {
    if (!down) {
      const y = rig.pose().you;
      return { x: y.x, y: y.y, rot: spunAt(now), sq: 1, landed: false };
    }
    const t = now - down.at;
    const u = clamp01(t / BREAK.roll);
    const o = 1 - (1 - u) * (1 - u);
    const end = Math.ceil(down.rot / (Math.PI * 2) + 0.35) * Math.PI * 2;
    const up = clamp01((t - BREAK.roll) / BREAK.up);
    return { x: mix(down.x, cell.x + DOWN_X, o), y: cell.y, rot: mix(down.rot, end, o), sq: u < 1 ? 0.78 : mix(0.82, 1, ease(up)), landed: u >= 1 };
  }
  // What the rig says each step.
  function onRig(e, now) {
    if (e.k === 'wall' && mode === 'swing' && crashAt === null) {
      // A second apart (Dec 9): the cage's bounce back onto the tank isn't a hit of its own.
      if (e.v >= HIT_V && now - hitAt > 900) {
        strike(now, e.y);
        if (hits >= HITS) crash(now);
      } else if (e.v > 35 && now - softAt > 260) {
        softAt = now;
        play('clank');
      }
    }
    // You throwing yourself on the bars.
    if (e.k === 'bars' && now - barsAt > 300 && crashAt === null) {
      barsAt = now;
      play('creak');
    }
    if (e.k === 'floor' && crashAt !== null) {
      if (!ripped && !e.you) tear(now);
      else if (ripped && !down && e.you) land(now);
    }
  }

  // The talk's camera: where the shot is heading and where it is, eased on a critically damped spring.
  let lensAt = null;
  let lensT = 0;
  // Dec 7 (Adrian: the pans after the catch were too fast): about 1.6 s to settle on each line's shot (was 0.85).
  const SETTLE = 1.6;
  let lensOut = null;
  function easeLens(target, now, settle = SETTLE) {
    if (!lensAt) lensAt = { x: target.x, y: target.y, z: target.z, vx: 0, vy: 0, vz: 0 };
    const dt = Math.min(0.05, Math.max(0, (now - lensT) / 1000));
    lensT = now;
    const w = 4.6 / settle;
    for (const k of ['x', 'y', 'z']) {
      const v = 'v' + k;
      lensAt[v] += (w * w * (target[k] - lensAt[k]) - 2 * w * lensAt[v]) * dt;
      lensAt[k] += lensAt[v] * dt;
    }
    return { x: lensAt.x, y: lensAt.y, z: lensAt.z };
  }
  const shotOf = (i) => {
    const s = SHOTS[Math.max(0, Math.min(SHOTS.length - 1, i))];
    return { x: X(s[0]), y: F + s[1], z: s[2] };
  };

  // ---------- The crew: where each is headed on each line, walking there (onto a perch, out of an ink door, into one) ----------
  // Dec 9 (Adrian): no stair. Mae, then Calli, step out of Calli's ink door (Area 4's, raid.js) on the left on Mae's line; after the
  // boom Calli opens a second one further left and takes Mae, Kalpe with the case, and herself through it; Otto and William run out the
  // floor's doorway on the left, the way you go. The doors' places (clear of the empty chair and the doorway): his "more on the left".
  const IN_X = -505;
  const OUT_X = -540;
  // Past the left doorway (clockmap.js PARTS, -575): they fade into its dark.
  const EXIT = -598;
  // How long a step through a door takes, ms.
  const STEP = 700;
  const doors = [{ x: IN_X, at: null, shut: null }, { x: OUT_X, at: null, shut: null }];
  const doorK = (d, now) => (d.at === null ? 0 : ease(clamp01((now - d.at) / 700)) * (d.shut === null ? 1 : 1 - ease(clamp01((now - d.shut) / 700))));
  const INKS = ['#05060c', '#0a0d1a', '#16203a'];
  const UNDER_TOP = F - 2 - UNDER.h - 4;
  const person0 = (hero, color, dx, f, a = 1) => ({ hero, color, x: X(dx), y: F, f, a, vx: 0, hop: null, perch: null, gone: false, p: 0, pAt: null, door: 0, d: 0, run: false });
  const crew = {
    // Dec 12: Kalpe starts off to the left and walks slowly to The Boss once the camera's on him.
    kalpe: person0(NINJA, COLOR.kalpe, -470, 1),
    william: { ...person0(HANDLER, COLOR.william, -122, -1), skin: true },
    otto: { ...person0(null, null, -352, 1), otto: true },
    mae: { ...person0(MAE, COLOR.mae, IN_X, 1, 0), p: 1 },
    calli: { ...person0(DUSK, COLOR.calli, IN_X, 1, 0), p: 1 },
  };
  // x (from the cell), facing, speed (px a second), and `y` for a perch; `out`: through the left doorway; `hide`: not in yet; `wait`: ms
  // into the line before they move; `from`: ms into the line they step out of the first door; `into`: ms into the line they step into
  // the second; `gone`: through it. Mine.
  function goal(k, i) {
    const g = (dx, f, v = 80, y = null) => ({ x: X(dx), f, v, y });
    if (k === 'kalpe') {
      if (i === N.walk) return { ...g(-300, 1, 55), wait: 1100 };
      if (i < N.noUse) return g(-300, 1);
      if (i < N.who) return g(-283, 1, 60);
      if (i < N.talked) return g(-300, 1, 40);
      // Turned to Calli as she walks over, and to Mae on the floor.
      if (i < N.wheres) return g(-300, -1, 40);
      // He walks a few steps toward Calli as he asks for Mae (whoever talks moves).
      if (i < N.beat) return g(-324, -1, 45);
      if (i === N.beat) return { ...g(-128, 1, 100), wait: 1200 };
      if (i < N.boom) return g(KB.under + 4, 1, 100, UNDER_TOP);
      if (i < N.keep) return g(-136, -1, 90, F);
      if (i === N.keep) return { ...g(-306, -1, 150), wait: 400 };
      if (i < N.finish) return g(OUT_X + 18, -1, 120);
      if (i === N.finish) return { ...g(OUT_X + 18, 1, 120), into: 1900 };
      return { gone: true };
    }
    if (k === 'william') {
      // Dec 12, later (Adrian): on "Number One still wants him alive" he walks over to Kalpe; no hose now.
      if (i < N.breathing) return g(-122, -1);
      if (i === N.breathing) return { ...g(-214, -1, 70), wait: 150 };
      if (i < N.fire) return g(-212, -1, 95);
      if (i < N.finish) return g(-226, -1, 90);
      if (i === N.finish) return g(KB.rack + 8, -1, 150);
      if (i === N.greg) return g(KB.rack + 8, 1, 150);
      return { ...g(EXIT, -1, 190), out: true };
    }
    // Dec 12 (Adrian): Otto says nothing; he stands by the table like a guard, then goes with William.
    if (k === 'otto') {
      // Dec 12 (Adrian): he turns to look at Calli when her door opens, as Kalpe does, and keeps watching that side.
      if (i < N.talked) return g(-352, 1);
      if (i < N.finish) return g(-352, -1);
      if (i < N.gone) return g(-424, -1, 55);
      return { ...g(EXIT, -1, 175), out: true, wait: 200 };
    }
    if (k === 'mae') {
      if (i < N.fall) return { ...g(MAE_DROP_X, 1), hide: true };
      if (i === N.fall) return { ...g(MAE_DROP_X, 1), fall: true };
      // Up off the floor and over to Calli as she complains, facing her while they bicker; then forward past her, up at you.
      if (i < N.thatsHim) return { ...g(MAE_X, 1, 60), wait: 150 };
      if (i === N.thatsHim) return g(-392, 1, 70);
      if (i < N.orders) return g(-392, 1);
      if (i < N.floor) return g(-392, -1);
      if (i === N.floor) return { ...g(OUT_X + 12, -1, 130), into: 1300 };
      return { gone: true };
    }
    if (i < N.talked) return { ...g(IN_X, 1), hide: true };
    if (i === N.talked) return { ...g(-428, 1, 45), from: CALLI_OUT };
    // Dec 12 (Adrian: she "should face behind when summoning the portal and should have casting animation too"; "same with leaving"):
    // on "Oh, wait." she turns round to where Mae's door will open and casts it (`castOf`), faces Mae while they bicker; on "We take it
    // to Number One ourselves." she turns to the left and casts the way out, then walks to it.
    if (i === N.wait) return { ...g(-428, -1), wait: 600 };
    if (i >= N.fall && i <= N.nextTime) return g(-428, -1);
    if (i < N.ourselves) return g(-428, 1);
    if (i === N.ourselves) return g(-428, -1);
    if (i < N.finish) return g(OUT_X + 34, -1, 70);
    if (i === N.finish) return { ...g(OUT_X + 34, -1, 70), into: 2500 };
    return { gone: true };
  }
  // Each one's step and how loud (Dec 12): Kalpe and Calli light, Mae lighter, William's boots, Otto heaviest. Panned by where they
  // stand in the shot. `simming`: the dev jump runs the crew ahead silently.
  const STEPS = { kalpe: ['hushstep', 0.8], calli: ['hushstep', 0.6], mae: ['step', 0.45], william: ['bootstep', 0.5], otto: ['bootstep', 0.85] };
  let simming = false;
  function stepSound(k, c) {
    const [name, vol] = STEPS[k];
    playAt(name, ((c.x - (lensAt?.x ?? c.x)) / 450), vol * c.a * (c.run ? 1.2 : 1));
  }
  function stepCrew(now, dt) {
    const i = L();
    if (i < 0) return;
    const age = now - lineAt;
    // The doors: the first opens before Calli's first line and shuts once Calli's through; the second opens on her "ourselves" and
    // shuts behind her.
    const [d0, d1] = doors;
    if (i >= N.talked && d0.at === null) (d0.at = now), play('whoomph'), play('inkrise');
    if (d0.at !== null && d0.shut === null && (i > N.talked || age > CALLI_OUT + STEP + 300)) (d0.shut = now), play('inkcrash');
    if ((i > N.ourselves || (i === N.ourselves && age > CAST.door)) && d1.at === null) (d1.at = now), play('whoomph'), play('inkrise');
    if (d1.at !== null && d1.shut === null && crew.calli.gone) (d1.shut = now), play('inkcrash');
    for (const [k, c] of Object.entries(crew)) {
      const G = goal(k, i);
      if (G.hide) {
        Object.assign(c, { a: 0, p: 1, x: G.x, y: F, vx: 0 });
        continue;
      }
      // Mae out of the ceiling door: drawn by drawMaeFall; here she's only put where she lands.
      if (G.fall) {
        Object.assign(c, { a: 1, p: 0, x: G.x, y: F, vx: 0, f: 1 });
        if (age >= FALL.land) once('maeland', () => (rubble(G.x, F - 2, 12, DUST, 2), Fx.addShake(3)));
        continue;
      }
      if (G.gone) {
        Object.assign(c, { gone: true, p: 1, a: 0, vx: 0 });
        continue;
      }
      // Out of the first door: unseen till their moment, then a step out of the ink.
      if (G.from !== undefined && c.p > 0) {
        if (c.pAt === null) {
          if (age < G.from) continue;
          Object.assign(c, { pAt: now, door: 0, a: 1, f: 1 });
        }
        c.p = 1 - clamp01((now - c.pAt) / STEP);
        c.x = X(IN_X) + 20 * ease(1 - c.p);
        c.vx = 3.5;
        if (c.p < 0.5) once(`out${k}`, () => (rubble(X(IN_X) + 10, F - 34, 8, INKS, 2), play('cloth')));
        if (c.p <= 0) c.pAt = null;
        continue;
      }
      // Into the second.
      if (G.into !== undefined && c.p < 1 && (c.pAt !== null || age >= G.into)) {
        if (c.pAt === null) Object.assign(c, { pAt: now, door: 1, x0: c.x, f: -1 });
        c.p = clamp01((now - c.pAt) / STEP);
        c.x = mix(c.x0, X(OUT_X), ease(c.p));
        c.vx = 3.5;
        if (c.p > 0.5) once(`in${k}`, () => (rubble(X(OUT_X) + 12, F - 34, 8, INKS, 2), play('cloth')));
        if (c.p >= 1) Object.assign(c, { gone: true, pAt: null, a: 0 });
        continue;
      }
      if (c.hop) {
        const h = c.hop;
        const u = clamp01((now - h.t0) / h.dur);
        c.x = mix(h.x0, h.x1, u);
        c.y = mix(h.y0, h.y1, h.down ? u * u : ease(u)) - Math.sin(u * Math.PI) * h.h;
        if (u >= 1) {
          c.hop = null;
          play(h.down ? 'heavyland' : 'clank');
          if (k === 'kalpe' && !h.down) play('bark');
        }
        continue;
      }
      if (c.gone) continue;
      if (c.a < 1 && !G.out) c.a = Math.min(1, c.a + dt / 300);
      if (G.wait && line === i && age < G.wait) {
        c.vx = 0;
        continue;
      }
      const ty = G.y;
      const onPerch = c.perch !== null;
      const want = ty !== null && ty !== F ? ty : null;
      // Up onto a perch, or down off one, once near enough.
      if ((want !== null && Math.abs(c.y - want) > 2) || (want === null && onPerch)) {
        if (Math.abs(G.x - c.x) < 90) {
          const y1 = want ?? F;
          const down = y1 > c.y;
          c.hop = { t0: now, dur: down ? 440 : 380, x0: c.x, y0: c.y, x1: G.x, y1, h: down ? 8 : 26, down };
          c.perch = want;
          c.f = G.x === c.x ? G.f : Math.sign(G.x - c.x);
          c.vx = 0;
          continue;
        }
      }
      const d = G.x - c.x;
      const step = Math.min(Math.abs(d), (G.v * dt) / 1000);
      c.x += Math.sign(d) * step;
      c.d += step;
      // A footstep each stride, from where they are on screen (Dec 12: the film had none).
      if (!simming && step > 0 && c.a > 0.2) {
        const n = Math.floor(c.d / (G.v > 120 ? 30 : 21));
        if (n !== c.sn) (c.sn = n), stepSound(k, c);
      }
      c.run = G.v > 120;
      if (!onPerch) c.y = F;
      c.vx = Math.abs(d) > 1 ? Math.sign(d) * (G.v > 120 ? 6 : 3.5) : 0;
      c.f = Math.abs(d) > 1 ? Math.sign(d) : G.f;
      if (G.out) {
        c.a = clamp01((c.x - X(EXIT)) / 24);
        if (c.a <= 0) c.gone = true;
      }
    }
  }
  function drawPerson(g, c, now) {
    if (c.a <= 0.01) return;
    if (c.otto) {
      // Otto: the hammer's head down by the table, a guard, till the boom, then on his shoulder; walking, then running out.
      const moving = Math.abs(c.vx) > 0;
      const S = OTTO_STRIDE[c.run ? 'run' : 'walk'];
      const kind = moving ? (c.run ? 'run' : 'walk') : L() >= N.boom ? 'carry' : 'rest';
      const fr = moving ? Math.floor(c.d / (S / 8)) % 8 : 0;
      g.save();
      g.globalAlpha = c.a;
      stampOtto(g, kind, fr, c.x, c.y, c.f);
      g.restore();
      return;
    }
    // Kalpe with his katana out: drawn live with both hands on its hilt (the near one at `grip`, the far one just behind it), so the blade
    // comes out of his own fist (Dec 12, Adrian: it didn't look like he was holding it); his legs still walk.
    const cast = c === crew.calli ? castOf(now) : null;
    if (cast && cast.k > 0.01) {
      drawHero(g, { hero: c.hero, color: c.color, x: c.x, y: c.y, f: c.f, vx: 0, ground: true, t: now, gun: PISTOL, noGun: true, alpha: c.a, label: '', reach: cast.reach });
      return;
    }
    if (c === crew.kalpe && grip.on) {
      const ca = Math.cos(grip.a);
      const sa = Math.sin(grip.a);
      drawHero(g, { hero: c.hero, color: c.color, x: c.x, y: c.y, f: c.f, vx: c.vx, ground: !c.hop, t: now, gun: PISTOL, noGun: true, alpha: c.a, label: '', drawn: true, swing: Math.abs(c.vx) > 0 ? Math.sin(c.d * 0.28) : 0, reach: [[grip.x - ca * 4.5, grip.y - sa * 4.5], [grip.x, grip.y]] });
      return;
    }
    stampHero(g, { hero: c.hero, color: c.color, x: c.x, y: c.y, f: c.f, vx: c.vx, ground: !c.hop, t: now, gun: PISTOL, noGun: true, alpha: c.a, label: '', skin: !!c.skin, small: false, giant: false, spin: 0, flash: 0 });
  }
  // Dec 12 (Adrian: Calli forgot her; "quite funny on a serious matter"): Mae drops feet first out of a door Calli draws flat across the
  // ceiling, tips back as she falls, lands flat on her back, lies there a beat, and gets up. Turned about a point that sinks to the floor
  // as she goes flat, so lying she rests on the tiles.
  // Under the ceiling's beam (stills, Dec 12: at -222 it floated on the brick below it).
  const CEIL_Y = -125;
  // How open the ceiling door is, ms into the fall's beat.
  const ceilK = (age) => ease(span(age, 0, FALL.open)) * (1 - ease(span(age, FALL.shut, FALL.shut + 600)));
  // Dec 12 (Adrian: "a subtle bluish glow, magical", the way the door faces): over the room's light, each open door lights what it faces.
  // The ceiling one shines down in a soft cone onto the tiles; the standing ones spill round their face and pool on the floor at their foot.
  function portalLight(g, now) {
    const i = L();
    if (i === N.fall) {
      const k = ceilK(now - lineAt);
      if (k > 0.01) {
        const x = X(MAE_DROP_X);
        const top = F + CEIL_Y;
        lampBeam(g, x, top + 4, F - top - 4, 0.15 * k, now, 0, 0.3, '110,140,235', '170,195,255');
        glow(g, '100,130,230', x, F - 2, 74, 0.17 * k, 10);
        glow(g, '120,150,240', x, top + 6, 56, 0.16 * k, 16);
      }
    }
    doors.forEach((d) => {
      const k = doorK(d, now);
      if (k <= 0.01) return;
      const x = X(d.x);
      glow(g, '100,130,230', x, F - 34, 66, 0.13 * k, 54);
      glow(g, '100,130,230', x, F - 1, 82, 0.16 * k, 9);
    });
  }
  function drawMaeFall(g, c, age, now) {
    const x = c.x;
    const top = F + CEIL_Y;
    if (age >= FALL.drop) {
      const t = Math.min(age, FALL.land) - FALL.drop;
      const feet = Math.min(F, top - 40 + 0.00045 * t * t);
      let rot;
      let piv;
      let sq = 1;
      // Facing right (Calli), so tipping back is turning left (negative).
      if (age < FALL.land) (rot = -1.3 * ease(clamp01(t / (FALL.land - FALL.drop)))), (piv = feet - 26);
      else {
        const flat = Math.PI / 2;
        const lie = mix(-1.3, -flat, clamp01((age - FALL.land) / 80));
        // Winded flat, a twitch; rolled up to sitting (leaning back on a hand); a breath; up off a crouch, the last bit slower.
        const sit = ease(span(age, FALL.sit, FALL.sat));
        const rise = span(age, FALL.rise, FALL.stood);
        const r2 = 1 - (1 - rise) * (1 - rise);
        rot = mix(mix(lie, -0.42, sit), 0, r2) + (age < FALL.sit ? Math.sin((age - FALL.land) / 90) * 0.02 * (1 - span(age, FALL.land, FALL.land + 500)) : 0);
        piv = F - mix(mix(8, 15, sit), 26, r2);
        sq = mix(mix(1, 0.8, sit), 1, ease(rise));
      }
      g.save();
      // Out of the door's ink: nothing of her above it, nor below the tiles (her hair hangs when she lies flat).
      g.beginPath();
      g.rect(x - 120, top, 240, F - top + 2);
      g.clip();
      g.translate(x, piv);
      g.rotate(rot);
      // Crouched while she sits and rises: squashed from her feet.
      g.translate(0, 26);
      g.scale(1 / Math.sqrt(sq), sq);
      g.translate(0, -26);
      stampHero(g, { hero: c.hero, color: c.color, x: 0, y: 26, f: 1, vx: 0, ground: age >= FALL.land, t: now, gun: PISTOL, noGun: true, alpha: 1, label: '', skin: false, small: false, giant: false, spin: 0, flash: 0 });
      g.restore();
    }
    // The door: a flat ragged oval of ink on the ceiling, a cold lit rim (it's black on a dark ceiling otherwise), a few drips. Its light
    // down onto the floor is portalLight's, over the room's light.
    const k = ceilK(age);
    if (k <= 0.01) return;
    const rx = 34 * k;
    const ry = 8 * k;
    glow(g, '90,120,210', x, top + 4, rx * 1.6, 0.35 * k, 16);
    g.beginPath();
    for (let n = 0; n <= 40; n++) {
      const a = (n / 40) * Math.PI * 2;
      const rr = 1 + 0.08 * Math.sin(a * 5 + now / 260) + 0.05 * Math.sin(a * 11 - now / 410);
      const px = x + Math.cos(a) * rx * rr;
      const py = top + Math.sin(a) * ry * rr;
      n ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath();
    g.fillStyle = '#03040a';
    g.fill();
    g.strokeStyle = 'rgba(110,140,220,.45)';
    g.lineWidth = 0.8;
    g.stroke();
    for (let n = 0; n < 4; n++) {
      const u = (now / 700 + n * 0.27) % 1;
      oval(g, '#05060c', x + (n - 1.5) * rx * 0.45, top + ry + u * u * 60, 0.6, 1);
    }
  }
  // Someone part way through a door: drawn into a layer of their own (with what they carry), then laid through the ink (raid.js).
  const FIGS = new Map();
  function throughDoor(g, k, c, now) {
    const R = 2;
    let fig = FIGS.get(k);
    if (!fig) {
      fig = { L: document.createElement('canvas'), C: document.createElement('canvas'), W: 96 * R, H: 104 * R, box: null };
      for (const cv of [fig.L, fig.C]) (cv.width = fig.W), (cv.height = fig.H);
      FIGS.set(k, fig);
    }
    fig.box = [c.x - 48, c.y - 92, 96, 104];
    const h = fig.L.getContext('2d');
    h.setTransform(1, 0, 0, 1, 0, 0);
    h.clearRect(0, 0, fig.W, fig.H);
    h.setTransform(R, 0, 0, R, -fig.box[0] * R, -fig.box[1] * R);
    drawPerson(h, { ...c, a: 1 }, now);
    if (k === 'kalpe' && caseWith === 'kalpe') drawCase(h, c.x + c.f * 8, c.y - 12);
    // Its shape in ink, for the ink creeping over it.
    const s = fig.C.getContext('2d');
    s.setTransform(1, 0, 0, 1, 0, 0);
    s.globalCompositeOperation = 'source-over';
    s.clearRect(0, 0, fig.W, fig.H);
    s.drawImage(fig.L, 0, 0);
    s.globalCompositeOperation = 'source-in';
    s.fillStyle = INKS[0];
    s.fillRect(0, 0, fig.W, fig.H);
    s.globalCompositeOperation = 'source-over';
    portalPut(g, fig, c.p, [X(doors[c.door].x), F - 34], -1);
  }
  function drawDoors(g, now) {
    doors.forEach((d, n) => {
      const k = doorK(d, now);
      if (k <= 0.01) return;
      const D = [X(d.x), F - 34];
      inkDoor(g, D[0], D[1], k, now, F);
      doorStir(g, Object.values(crew).filter((c) => c.door === n && c.p > 0 && c.p < 1).map((c) => [c.p, -1]), now, D);
    });
  }

  // ---------- The Boss in the chair: his head pulled back, the spit, looking up at you and away, the laugh, lolling at the end ----------
  const boss = { lean: 0.12, tilt: 0.22 };
  let bossFace = 'hurt';
  function bossTarget(now) {
    const i = L();
    const age = now - lineAt;
    if (i === N.code) return [0.04, 0.04, 'grit'];
    if (i === N.never) {
      const s = Math.sin(Math.PI * span(age, 250, 900));
      return [0.05 + 0.22 * s, -0.12 + 0.24 * s, 'grit'];
    }
    if (i === N.noUse || i === N.breathing) return [-0.08, -0.34, 'grit'];
    if (i === N.lie) {
      const up = ease(span(age, 100, 650)) * (1 - ease(span(age, 1500, 2100)));
      return [mix(0.1, -0.02, up), mix(0.18, -0.42, up), 'cold'];
    }
    if (i === N.chased) return [-0.02, -0.18, 'grit'];
    if (i === N.laugh) return [0.16, 0.3, 'shut'];
    // Dec 9: your question lifts his head; he answers up at you, looks off on yours, up again, then lolls.
    if (i === N.why) return [0.14, mix(0.4, 0.12, ease(span(age, 600, 1400))), 'hurt'];
    if (i === N.because) return [-0.02, -0.4, 'cold'];
    if (i === N.tried) return [0.12, 0.16, 'grit'];
    if (i === N.personal) {
      const down = ease(span(age, 2800, 3700));
      return [mix(-0.02, 0.2, down), mix(-0.4, 0.42, down), down > 0.5 ? 'hurt' : 'cold'];
    }
    // His tip, if it comes: up at you while he says it.
    if (tipAt !== null && now - tipAt < readMs(road.swingTip) + 300) return [-0.02, -0.36, 'cold'];
    if (i >= N.gone || mode === 'swing' || mode === 'done') return [0.2, 0.42, 'hurt'];
    return [0.12, 0.22, 'hurt'];
  }
  function drawBoss(g, now) {
    const i = L();
    const age = now - lineAt;
    const seat = seatedPose();
    let lean = boss.lean;
    // The laugh that turns into a cough, the boom's jolt: on top of where he's eased to.
    if (i === N.laugh) lean += Math.sin(age / 70) * 0.035 * (1 - span(age, 500, 1900));
    if (i === N.boom) lean += Math.sin(age / 40) * 0.07 * (1 - span(age, 0, 700));
    g.save();
    g.translate(X(KB.chair) + 2, F - 2);
    bossBody(g, { t: now, bare: true, hat: false, hurt: true, pose: { ...seat, lean, tilt: boss.tilt, face: bossFace }, reach: [[6, -15.5], bossGrip(0)] });
    // The straps over his wrists on the arms, buckled.
    for (const [x, y] of [[9.5, -15.5], [6, -15.5]]) {
      g.fillStyle = '#120c08';
      g.fillRect(x - 3.4, y - 2.2, 6.8, 4.4);
      g.fillStyle = '#5a3a22';
      g.fillRect(x - 2.8, y - 1.6, 5.6, 3.2);
      g.fillStyle = '#9a8a62';
      g.fillRect(x + 0.6, y - 1.4, 1.4, 2.8);
    }
    g.restore();
    // His hat on the tiles by the chair, crown down.
    const hx = X(KB.chair) - 26;
    oval(g, 'rgba(4,3,2,.5)', hx, F + 1, 12, 2.4);
    oval(g, '#120c08', hx, F - 2.4, 11.6, 3.6);
    oval(g, '#1c1c22', hx, F - 2.8, 10.4, 2.8);
    g.fillStyle = '#1c1c22';
    g.fillRect(hx - 6, F - 9, 12, 6.4);
    g.fillStyle = '#7a1a16';
    g.fillRect(hx - 6, F - 5, 12, 1.6);
    // Blood off his chin, a drop every so often, onto the pool.
    const u = (now % 1700) / 1700;
    if (u < 0.36) {
      g.fillStyle = '#6a0c0a';
      g.fillRect(X(KB.chair) + 9, F - 27 + (u / 0.36) ** 2 * 24, 1.6, 3);
    }
    // The spit: off his lips down into the drain.
    if (i === N.never) {
      const s = span(age, 520, 980);
      if (s > 0 && s < 1) {
        g.fillStyle = '#7a1010';
        g.beginPath();
        g.ellipse(mix(X(KB.chair) + 12, X(KB.drain), s), mix(F - 30, F - 1, s * s) - Math.sin(s * Math.PI) * 10, 1.8, 1.4, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  }

  // ---------- The case, your pistol, the hose ----------
  let caseWith = 'table';
  let gunWith = 'rack';
  function drawCase(g, x, y) {
    caseArt(g, x, y - 7, 0, 1.3);
  }
  // Kalpe's katana (Dec 12; redrawn the same day, Adrian: the first "doesn't feel like it belongs to the game ... overly sharp"): drawn the
  // way his own kit draws his blade (kalpe.js `heldBlade`): round ink strokes, a dark wrapped hilt out behind his fist, long enough for both
  // hands, a small gold guard, one smooth curved steel shape with a soft highlight. x, y is his near hand; ang runs along the blade. In his
  // body's units (BUFF 1.1).
  function blade(g, x, y, ang) {
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    // The curve always rises away from the floor, whichever way it points.
    const up = c < 0 ? -1 : 1;
    const S = 1.1;
    const p = (d, k = 0) => [x + (c * d - s * k * up) * S, y + (s * d + c * k * up) * S];
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const [col, w] of [[INK, 3.4], ['#26222a', 1.9]]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(...p(-8.5));
      g.lineTo(...p(-1));
      g.stroke();
    }
    g.beginPath();
    g.moveTo(...p(2.2, -0.95));
    g.quadraticCurveTo(...p(14, -1.7), ...p(25, -1.4));
    g.quadraticCurveTo(...p(14, 0.5), ...p(2.2, 0.95));
    g.closePath();
    g.fillStyle = '#d6dae0';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.1;
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)';
    g.lineWidth = 0.55;
    g.beginPath();
    g.moveTo(...p(4, -0.55));
    g.quadraticCurveTo(...p(13, -1.05), ...p(21.5, -1.15));
    g.stroke();
    g.lineCap = 'butt';
    const [gx, gy] = p(1.3);
    g.beginPath();
    g.ellipse(gx, gy, 0.95 * S, 2.5 * S, ang, 0, Math.PI * 2);
    g.fillStyle = GOLD;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.8;
    g.stroke();
  }
  function things(now) {
    const i = L();
    const w = crew.william;
    const k = crew.kalpe;
    if (caseWith === 'table' && i >= N.keep && i < 99 && Math.abs(k.x - X(-306)) < 10) (caseWith = 'kalpe'), play('cup');
    if (caseWith === 'kalpe' && k.gone) caseWith = 'gone';
    if (gunWith === 'rack' && i >= N.finish && i < 99 && Math.abs(w.x - X(KB.rack + 8)) < 6) (gunWith = 'william'), play('rack'), play('holster');
  }
  function drawThings(g, now) {
    const i = L();
    const age = now - lineAt;
    const w = crew.william;
    const k = crew.kalpe;
    // The case: on the table by the drill bits, then in Kalpe's hand by the handle, then through Calli's door with him (throughDoor).
    // (On the table it's drawn before the people: drawKennel. Dec 12: it was drawn over everyone walking past the table.)
    if (caseWith === 'kalpe' && k.a > 0.05 && k.p <= 0) drawCase(g, k.x + k.f * 8, k.y - 12);
    // Your pistol on the rack's pegs, till William takes it off them.
    if (gunWith === 'rack') {
      g.fillStyle = '#121212';
      g.fillRect(X(KB.rack) - 8, F - 90, 16, 5);
      g.fillRect(X(KB.rack) + 3, F - 90, 5, 9);
    } else if (w.a > 0.05) {
      g.globalAlpha = w.a;
      g.fillStyle = '#121212';
      g.fillRect(w.x + w.f * 8 - 4, F - 26, 9, 4);
      g.globalAlpha = 1;
    }
    // Dec 12, later (Adrian: William with the hose "looks like he is peeing"): no hose; the reel stays on the wall.
    // Kalpe's katana, out of his own fist (his hand is put there by drawPerson, `grip`).
    if (grip.on && k.a > 0.05 && k.p <= 0) {
      g.globalAlpha = k.a;
      blade(g, k.x + k.f * grip.x, k.y + grip.y, k.f > 0 ? grip.a : Math.PI - grip.a);
      g.globalAlpha = 1;
    }
  }
  // Where Kalpe holds his katana, in his own units (facing right, feet at 0): his near hand and the blade's angle; his far hand on the hilt
  // behind it, two-handed. At The Boss's throat, up at you, held low, raised back at your bars, up at you again from Calli's door.
  // Eased toward each line's hold (Dec 12, Adrian: "make sure it's smooth"; it snapped line to line), never stretched past an arm.
  const grip = { on: false, x: 10, y: -19, a: 1.15, t: 0 };
  function gripTarget(now) {
    const i = L();
    const k = crew.kalpe;
    if (k.a <= 0.05 || k.p > 0 || k.hop || i < 0 || i >= N.boom && i !== N.finish) return null;
    const toward = (hx, hy, tx, ty) => Math.atan2(ty - (k.y + hy), (tx - k.x) * k.f - hx);
    if (i === N.noUse || i === N.breathing) return [13, -25, toward(13, -25, X(KB.chair) + 8, F - 27)];
    if (i >= N.who && i <= N.chased) return [11, -29, toward(11, -29, cell.x, F - 110)];
    if (i === N.laugh || i === N.soIt) return [10, -21, 0.9];
    if (i === N.shooter) {
      const u = ease(span(now - lineAt, 1200, 1700));
      return [mix(10, 5, u), mix(-21, -35, u), mix(0.9, -2.3, u)];
    }
    if (i === N.finish) return [11, -29, -0.75];
    return [9, -19, 1.15];
  }
  // Calli casting a door (Dec 12): how far her hands are up (k), where they are (reach, her own units: far hand, near hand), a little
  // tremble while she holds it. Mae's: from 0.7 s into "Oh, wait." (turned round at 0.6 s), held while the door opens and Mae drops,
  // lowered once she's out; aimed up and back at the ceiling door. The way out: up as she turns on "ourselves", the door opening at
  // CAST.door, down as she sets off; aimed low ahead at it.
  function castOf(now) {
    const i = L();
    const age = now - lineAt;
    const c = crew.calli;
    if (c.a <= 0.05 || c.p > 0) return null;
    let k = 0;
    let up = true;
    if (i === N.wait) k = ease(span(age, CAST.up[0], CAST.up[1]));
    else if (i === N.fall) k = 1 - ease(span(age, FALL.drop + 300, FALL.drop + 800));
    else if (i === N.ourselves) (k = ease(span(age, 150, 550)) * (1 - ease(span(age, CAST.door + 900, CAST.door + 1400)))), (up = false);
    if (k <= 0) return null;
    const rest = [[-10, -15], [7.4, -16.6]];
    // At full reach out in front of her chest, below her big round head, so they read as hands thrust at the door (stills: any higher
    // and they sat on her face).
    const aim = up ? [[15, -29], [17, -26]] : [[15, -22], [17, -19]];
    const w = Math.sin(now / 55) * 0.6 * k;
    const reach = rest.map(([x, y], n) => [mix(x, aim[n][0], k) + w * (n ? 1 : -1), mix(y, aim[n][1], k) + w]);
    return { k, reach, up };
  }
  // Her hands lit cold while she casts, and ink motes drawn off them toward the door.
  function castLight(g, now) {
    const cast = castOf(now);
    if (!cast) return;
    const c = crew.calli;
    const to = cast.up ? [X(MAE_DROP_X), F + CEIL_Y] : [X(OUT_X), F - 34];
    for (const [hx, hy] of cast.reach) {
      const x = c.x + c.f * hx;
      const y = c.y + hy;
      glow(g, '120,150,240', x, y, 6, 0.55 * cast.k);
      for (let n = 0; n < 4; n++) {
        const u = ((now / 700 + n / 4 + hx * 0.01) % 1 + 1) % 1;
        g.fillStyle = `rgba(150,180,255,${(0.55 * cast.k * Math.sin(u * Math.PI)).toFixed(3)})`;
        g.beginPath();
        g.arc(mix(x, to[0], u) + Math.sin(u * 9 + n) * 3, mix(y, to[1], u) - Math.sin(u * Math.PI) * 10, 1.1, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  function stepGrip(now) {
    const want = gripTarget(now);
    const dt = Math.min(60, Math.max(0, now - grip.t));
    grip.t = now;
    if (!want) return void (grip.on = false);
    if (!grip.on) [grip.x, grip.y, grip.a] = want;
    const e = 1 - Math.exp(-dt / 170);
    grip.x += (want[0] - grip.x) * e;
    grip.y += (want[1] - grip.y) * e;
    grip.a += Math.atan2(Math.sin(want[2] - grip.a), Math.cos(want[2] - grip.a)) * e;
    grip.on = true;
  }

  // ---------- Greg (Dec 9, Adrian: on "Greg, stay" walk him to the right of your cage, by the tank; when you smash it he reacts) ----------
  // He sits under your cage through the talk; on William's line he trots to the tank's foot right of you and sits facing you; the first
  // hit throws him up off his feet, "!", and he scrambles under the tank out to its far side, barking at you through every hit after.
  const GREG = { sit: -40, by: TX - cell.x - 26, far: TX - cell.x + TANK.w + 36 };
  const greg = { x: X(GREG.sit), f: 1, moving: false, at: null };
  function stepGreg(now, dt) {
    const i = L();
    if (crashAt !== null) return;
    const to = X(hits > 0 ? GREG.far : i >= N.greg ? GREG.by : GREG.sit);
    const d = to - greg.x;
    // A hop on a hit holds him where he is for its length.
    if (now - hitAt < 300) return;
    greg.moving = Math.abs(d) > 1;
    if (greg.moving) {
      greg.x += Math.sign(d) * Math.min(Math.abs(d), (hits > 0 ? 0.34 : 0.1) * dt);
      greg.f = Math.sign(d);
    } else if (i >= N.greg) greg.f = -1;
  }
  function drawGreg(g, now) {
    const i = L();
    const floor = cell.y;
    const hop = now - hitAt < 300 ? Math.sin(((now - hitAt) / 300) * Math.PI) * 22 : 0;
    // The cage swinging close over him: he growls up at it.
    const c = rig?.pose();
    const near = c && mode === 'swing' && Math.abs(c.x - greg.x) < 90;
    let frame;
    if (hop > 0) frame = DOG.LEAP;
    else if (greg.moving) frame = hits > 0 ? DOG.RUN : DOG.TROT;
    else if (hits > 0 && now - hitAt < 1800) frame = DOG.BARK;
    else if (near || hits > 0) frame = DOG.GROWL;
    else if (i >= N.greg) frame = DOG.SIT;
    else frame = i >= N.laugh && i <= N.shooter ? DOG.GROWL : i === N.boom ? DOG.BARK : DOG.SIT;
    const f = i >= N.laugh && i <= N.shooter && !greg.moving ? -1 : greg.f;
    drawHound(g, greg.x, floor - hop, f, frame, 0, GREG_SIZE, 1, now);
    // The "!" over him on each hit: popped big, settling, gone.
    const t = now - hitAt;
    if (hitAt && t < 800 && crashAt === null) {
      const k = t < 120 ? 1.5 - (t / 120) * 0.5 : 1;
      const a = 1 - clamp01((t - 550) / 250);
      g.save();
      g.globalAlpha = a;
      g.translate(greg.x + greg.f * 6, floor - 62 - hop - Math.min(t, 300) * 0.02);
      g.scale(k, k);
      g.font = '900 17px Sora, sans-serif';
      g.textAlign = 'center';
      g.lineWidth = 4;
      g.strokeStyle = INK;
      g.strokeText('!', 0, 0);
      g.fillStyle = CREAM;
      g.fillText('!', 0, 0);
      g.restore();
    }
  }

  // ---------- The dogs: on the kennels, in the one under you; the men hung by their feet; the lamp ----------
  let hangKick = -1e9;
  // When the room next makes one of its own sounds (tick).
  let roomAt = 0;
  let lampA = 0;
  // Everything hung in the room sways off the same shocks (Dec 12, Adrian: only the lamp swung, far too much; "just slightly"): each kick
  // a small push (radians) dying away in a few seconds; each hung thing its own period and a lag, so they don't move as one.
  const kicks = [];
  const kick = (now, amp) => kicks.push({ at: now, amp });
  function sway(now, period, lag = 0) {
    let a = 0;
    for (const k of kicks) {
      const t = now - k.at - lag;
      if (t > 0 && t < 8000) a += k.amp * Math.exp(-t / 1900) * Math.sin((t / period) * Math.PI * 2);
    }
    return a;
  }
  // The lights after the blast (Dec 12): out, back, out, half, out, back, over the first half second (1 = full).
  function flick(now) {
    const t = now - hangKick;
    if (t < 0 || t > 640) return 1;
    return t < 70 ? 0.12 : t < 150 ? 1 : t < 260 ? 0.08 : t < 420 ? 0.55 : t < 520 ? 0.15 : 1;
  }
  // The grit off the vault after the blast: thin streams from the ceiling, each its own place, start and length.
  const CEIL = -276;
  const dusts = [];
  function drawDust(g, now) {
    for (const d of dusts) {
      const t = now - d.at;
      if (t < 0 || t > d.dur + 900) continue;
      const top = F + CEIL;
      const fade = 1 - clamp01((t - d.dur) / 900);
      // A faint column where it pours, then the grains in it, speeding up as they fall.
      g.fillStyle = `rgba(140,126,104,${(0.06 * fade * clamp01(t / 300)).toFixed(3)})`;
      g.fillRect(d.x - 1.2, top, 2.4, (F - top) * clamp01(t / 700));
      g.fillStyle = `rgba(150,136,112,${(0.55 * fade).toFixed(3)})`;
      for (let i = 0; i < 9; i++) {
        const born = (i / 9) * 700;
        const u = ((t - born) % 700) / 700;
        if (t < born || t - born > d.dur) continue;
        g.fillRect(d.x + Math.sin(i * 2.3 + t / 300) * 1.6, top + (F - top) * u * u, 1.4, 2.2);
      }
      // A little settling where it lands.
      g.fillStyle = `rgba(120,104,84,${(0.18 * fade * clamp01(t / 900)).toFixed(3)})`;
      g.beginPath();
      g.ellipse(d.x, F - 1, 7, 1.4, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  // The two chains with hooks in the chair's bay (Dec 12: baked till now, so they never moved; clockart.js bakes none for the cell).
  function drawChains(g, now) {
    for (const [dx, len] of [[-330, 66], [-296, 92]]) {
      g.save();
      g.translate(X(dx), F - 226);
      g.rotate(sway(now, 1000 + len * 5, 40 + len) * 1.3 + Math.sin(now / (2300 + len * 7)) * 0.008);
      for (let y = 0, k = 0; y < len; y += 6, k++) {
        g.strokeStyle = INKD;
        g.lineWidth = 3.2;
        g.beginPath();
        g.ellipse(0, y + 3, k % 2 ? 2.4 : 0.6, 3.8, 0, 0, Math.PI * 2);
        g.stroke();
        g.strokeStyle = '#6e665c';
        g.lineWidth = 1.3;
        g.stroke();
      }
      g.strokeStyle = INKD;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(3, len + 5, 5, Math.PI * 0.9, Math.PI * 2.4);
      g.stroke();
      g.strokeStyle = '#8a8278';
      g.lineWidth = 1.4;
      g.stroke();
      g.restore();
    }
  }
  // The wall loudspeaker (Dec 12, Adrian: the radio lines came from nowhere): a horn on a bracket high on the alarm lamp's pier, aimed down
  // at the room. While it talks it buzzes and rings of sound go out of its mouth (front: `speakerWaves`).
  const SPK = { dx: KB.beacon + 4, y: -244, ang: Math.PI - 0.42 };
  const speaking = (now) => {
    const s = shown();
    if (mode !== 'talk' || s?.who !== 'Speaker') return 0;
    const age = now - lineAt;
    return clamp01(age / 120) * (1 - span(age, readMs(s.text), readMs(s.text) + 300));
  };
  function drawSpeaker(g, now) {
    const x = X(SPK.dx);
    const y = F + SPK.y;
    const on = speaking(now);
    g.save();
    g.translate(x, y);
    g.scale(1.35, 1.35);
    g.translate(-x, -y);
    // The bracket off the pier: a plate, an arm out, the horn's yoke.
    g.fillStyle = INKD;
    g.fillRect(x + 6, y - 12, 8, 16);
    g.fillStyle = '#4a4642';
    g.fillRect(x + 7, y - 11, 6, 14);
    g.fillStyle = '#8a8278';
    for (const yy of [y - 9, y + 0]) g.fillRect(x + 9.4, yy, 1.4, 1.4);
    g.strokeStyle = INKD;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x + 7, y - 3);
    g.lineTo(x + 1, y - 3);
    g.stroke();
    g.save();
    g.translate(x + Math.sin(now / 19) * 0.5 * on, y);
    g.rotate(SPK.ang);
    // Pointing along +x now: the driver's can at the back, the horn flaring out to a lipped mouth.
    g.fillStyle = INKD;
    g.beginPath();
    g.roundRect(-9, -5.5, 9, 11, 2.5);
    g.fill();
    g.fillStyle = '#5a5650';
    g.beginPath();
    g.roundRect(-8, -4.5, 7, 9, 2);
    g.fill();
    g.fillStyle = INKD;
    g.beginPath();
    g.moveTo(-1, -3.4);
    g.lineTo(17, -9.6);
    g.lineTo(17, 9.6);
    g.lineTo(-1, 3.4);
    g.closePath();
    g.fill();
    g.fillStyle = '#6a655d';
    g.beginPath();
    g.moveTo(0, -2.4);
    g.lineTo(16, -8.2);
    g.lineTo(16, 8.2);
    g.lineTo(0, 2.4);
    g.closePath();
    g.fill();
    // Its top lit by the room (turned past a half turn, its top is +y here), the mouth's dark inside, the rolled lip.
    g.fillStyle = 'rgba(255,236,206,.16)';
    g.beginPath();
    g.moveTo(0, 2.4);
    g.lineTo(16, 8.2);
    g.lineTo(16, 5);
    g.lineTo(0, 1);
    g.closePath();
    g.fill();
    g.fillStyle = '#16140f';
    g.beginPath();
    g.ellipse(16.4, 0, 2.2, 8.2, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = INKD;
    g.lineWidth = 2.2;
    g.stroke();
    g.strokeStyle = '#8a847a';
    g.lineWidth = 0.9;
    g.stroke();
    g.restore();
    g.restore();
  }
  // Rings of sound out of its mouth while it talks: cream arcs going out and fading, over the room's light so they read.
  function speakerWaves(g, now) {
    const on = speaking(now);
    if (on <= 0.01) return;
    const mx = X(SPK.dx) + Math.cos(SPK.ang) * 17 * 1.35;
    const my = F + SPK.y + Math.sin(SPK.ang) * 17 * 1.35;
    g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const u = ((now / 650 + i / 3) % 1 + 1) % 1;
      g.strokeStyle = `rgba(240,228,200,${(0.5 * (1 - u) * on).toFixed(3)})`;
      g.lineWidth = 1.5 - u * 0.6;
      g.beginPath();
      g.arc(mx, my, 6 + u * 34, SPK.ang - 0.55, SPK.ang + 0.55);
      g.stroke();
    }
    g.lineCap = 'butt';
  }
  function dogFrame(i, now, near) {
    if (mode === 'swing' && hitAt && now - hitAt < 900) return DOG.BARK;
    if (crashAt !== null) return now - crashAt < 4000 ? DOG.BARK : near ? DOG.BARK : DOG.SIT;
    if (i < N.who) return DOG.SLEEP;
    if (i >= N.boom && i <= N.inside) return DOG.BARK;
    if (i >= N.orders && i <= N.greg) return DOG.GROWL;
    return DOG.SIT;
  }
  function drawDogs(g, now) {
    const i = L();
    const me = hooks.me?.();
    TOP_DOGS.forEach((n, k) => {
      const [x, y] = TOPS[n];
      const f = x < cell.x ? 1 : -1;
      const near = me && Math.abs(me.x - x) < 220;
      // Chained to the kennel's back: a short run of links to the collar.
      g.strokeStyle = '#2a2622';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x - f * 18, y - 5);
      g.lineTo(x + f * 6, y - 16);
      g.stroke();
      drawHound(g, x, y - 4, f, dogFrame(i, now, near), [1, 3, 2, 0][k], DOG_SIZE * 0.86, 1, now + k * 410);
    });
    // The one in the kennel under you: asleep, then up at Kalpe's boots, then at everything.
    const ux = X(KB.under);
    const uf = i >= N.laugh && i <= N.shooter ? 1 : -1;
    const ufr = i >= N.laugh && i <= N.inside ? DOG.BARK : i >= N.orders || mode !== 'talk' ? DOG.GROWL : dogFrame(i, now, false);
    drawHound(g, ux + (i === N.laugh ? Math.sin(Math.min(1, (now - lineAt) / 300) * Math.PI) * 6 : 0), F - 4, uf, ufr, 2, DOG_SIZE * 0.66, 1, now);
    underFront(g);
  }
  function drawHung(g, now) {
    KB.hang.forEach((dx, n) => {
      const x0 = X(dx);
      const top = F + KB.rail;
      const ankle = F - 184;
      const th = Math.sin(now / (1700 + n * 230) + n * 2) * 0.02 + sway(now, 1500 + n * 170, 60 + n * 90);
      const ax = x0 + Math.sin(th) * (ankle - top);
      // The rope from the rail's trolley to his ankles.
      g.fillStyle = '#3a3632';
      g.fillRect(x0 - 6, top - 3, 12, 6);
      g.strokeStyle = '#120c08';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x0, top + 2);
      g.lineTo(ax, ankle);
      g.stroke();
      g.strokeStyle = '#8a7046';
      g.lineWidth = 1.6;
      g.stroke();
      g.save();
      g.translate(ax, ankle);
      g.rotate(Math.PI + th * 1.2);
      stampHero(g, { hero: MAFIA, color: '#7a1a16', x: 0, y: 0, f: n % 2 ? 1 : -1, vx: 0, ground: true, t: n * 900, gun: PISTOL, noGun: true, alpha: 1, label: '', skin: false, small: false, giant: false, spin: 0, flash: 0 });
      // Bound: rope round the arms and chest.
      for (const y of [-26, -33]) {
        g.strokeStyle = '#120c08';
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(-11, y);
        g.lineTo(11, y + 1);
        g.stroke();
        g.strokeStyle = '#9a8050';
        g.lineWidth = 1.3;
        g.stroke();
      }
      g.restore();
      // One of them bleeding from the head, slowly.
      if (n === 1) {
        const u = ((now + 500) % 2300) / 2300;
        if (u < 0.3) {
          g.fillStyle = '#6a0c0a';
          g.fillRect(ax - 1, ankle + 54 + (u / 0.3) ** 2 * (F - ankle - 56), 1.6, 3);
        }
      }
    });
  }
  function drawLamp(g, now) {
    const px = X(KB.chair);
    const py = F - 268;
    const len = KB.lampY + 268;
    const bx = px + Math.sin(lampA) * len;
    const by = py + Math.cos(lampA) * len;
    g.strokeStyle = '#120c08';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(bx, by - 6);
    g.stroke();
    g.save();
    g.translate(bx, by);
    g.rotate(-lampA);
    g.fillStyle = '#120c08';
    g.beginPath();
    g.moveTo(-3, -9);
    g.lineTo(3, -9);
    g.lineTo(12, 1);
    g.lineTo(-12, 1);
    g.closePath();
    g.fill();
    g.fillStyle = '#3c4a3e';
    g.beginPath();
    g.moveTo(-2.4, -8);
    g.lineTo(2.4, -8);
    g.lineTo(10.6, 0);
    g.lineTo(-10.6, 0);
    g.closePath();
    g.fill();
    oval(g, flick(now) > 0.5 ? '#fff0c8' : '#5a5244', 0, 2, 4, 2.6);
    g.restore();
    return [bx, by];
  }

  const oval = (g, c, x, y, rx, ry) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  };
  // The tank (Dec 8, his pick): riveted iron on four legs, baked once; live over it its dents, the jets out of them, the split and the
  // sheet of water out of it, and the flood across the floor to the drain.
  function tankSprite() {
    if (TANK.c) return TANK.c;
    const S = 2;
    const W = TANK.w + 30;
    const H = -TANK.top + 14;
    const c = document.createElement('canvas');
    c.width = W * S;
    c.height = H * S;
    const g = c.getContext('2d');
    g.scale(S, S);
    g.translate(14, -TANK.top + 4);
    const T = TANK.top;
    const B = TANK.bot;
    const w = TANK.w;
    // The legs, the back two darker, a brace between the front two; a shadow under.
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.beginPath();
    g.ellipse(w / 2, 1, w * 0.58, 5, 0, 0, Math.PI * 2);
    g.fill();
    for (const [x, c1] of [[44, '#2a2826'], [104, '#2a2826'], [10, '#4a4642'], [w - 16, '#4a4642']]) {
      g.fillStyle = '#0c0b0a';
      g.fillRect(x - 4, B - 4, 9, -B + 4);
      g.fillStyle = c1;
      g.fillRect(x - 2.8, B - 4, 6.6, -B + 2);
      g.fillStyle = '#0c0b0a';
      g.fillRect(x - 7, -4, 15, 4);
    }
    g.strokeStyle = '#0c0b0a';
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(12, B + 6);
    g.lineTo(w - 18, -10);
    g.moveTo(w - 18, B + 6);
    g.lineTo(12, -10);
    g.stroke();
    g.strokeStyle = '#3c3a36';
    g.lineWidth = 1.6;
    g.stroke();
    // The body: a stood cylinder, its domed top, rounded at the foot; shaded round with one soft light.
    const body = () => {
      g.beginPath();
      g.moveTo(0, T + 20);
      g.quadraticCurveTo(w / 2, T - 6, w, T + 20);
      g.lineTo(w, B - 12);
      g.quadraticCurveTo(w, B, w - 12, B);
      g.lineTo(12, B);
      g.quadraticCurveTo(0, B, 0, B - 12);
      g.closePath();
    };
    body();
    const f = g.createLinearGradient(0, 0, w, 0);
    f.addColorStop(0, '#2a2723');
    f.addColorStop(0.22, '#5e574c');
    f.addColorStop(0.34, '#6e665a');
    f.addColorStop(0.7, '#3e3a34');
    f.addColorStop(1, '#1e1c19');
    g.fillStyle = f;
    g.fill();
    g.save();
    g.clip();
    // Rust run down from the bands and the seam, the dome darker.
    const r = (k) => ((Math.sin(k * 91.7) * 43758.5) % 1 + 1) % 1;
    for (let i = 0; i < 18; i++) {
      const x = 8 + r(i) * (w - 16);
      const y = T + 30 + Math.floor(r(i + 40) * 3) * 42;
      g.fillStyle = `rgba(110,52,24,${(0.12 + r(i + 7) * 0.16).toFixed(3)})`;
      g.fillRect(x, y, 2 + r(i + 3) * 3, 10 + r(i + 9) * 26);
    }
    g.fillStyle = 'rgba(0,0,0,.22)';
    g.fillRect(0, T - 10, w, 28);
    g.restore();
    body();
    g.strokeStyle = '#0c0b0a';
    g.lineWidth = 2.2;
    g.stroke();
    // Three riveted bands round it, curved with the body.
    for (const y of [T + 34, T + 78, B - 22]) {
      g.strokeStyle = '#0c0b0a';
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(0, y);
      g.quadraticCurveTo(w / 2, y + 5, w, y);
      g.stroke();
      g.strokeStyle = '#4c4740';
      g.lineWidth = 4.4;
      g.stroke();
      g.strokeStyle = 'rgba(255,236,206,.18)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(2, y - 1.6);
      g.quadraticCurveTo(w / 2, y + 3.4, w - 2, y - 1.6);
      g.stroke();
      for (let x = 7; x < w - 4; x += 11) {
        const d = (x - w / 2) / (w / 2);
        g.fillStyle = '#0c0b0a';
        g.fillRect(x - 1.4, y + 5 * (1 - d * d) * 0.5 - 1.4 + 2.5 - 2.5, 2.8, 2.8);
        g.fillStyle = '#8a8278';
        g.fillRect(x - 0.7, y + 5 * (1 - d * d) * 0.5 - 0.9, 1.4, 1.4);
      }
    }
    // The seam up its left side (the one that splits), riveted.
    g.strokeStyle = '#1a1816';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(16, T + 16);
    g.lineTo(16, B - 4);
    g.stroke();
    for (let y = T + 22; y < B - 6; y += 9) {
      g.fillStyle = '#0c0b0a';
      g.fillRect(17.6, y - 1.2, 2.4, 2.4);
      g.fillStyle = '#7a7268';
      g.fillRect(18, y - 0.8, 1.2, 1.2);
    }
    // The manway: a bolted round hatch on its front.
    const mx = w * 0.62;
    const my = T + 56;
    for (const [rr, c1] of [[17, '#0c0b0a'], [15.4, '#4a453e'], [11, '#36322c']]) {
      g.fillStyle = c1;
      g.beginPath();
      g.arc(mx, my, rr, 0, Math.PI * 2);
      g.fill();
    }
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      g.fillStyle = '#9a9288';
      g.fillRect(mx + Math.cos(a) * 13.2 - 0.9, my + Math.sin(a) * 13.2 - 0.9, 1.8, 1.8);
    }
    // The feed pipe in from the wall at its top left, flanged.
    g.fillStyle = '#0c0b0a';
    g.fillRect(-14, T + 38, 16, 10);
    g.fillRect(-2, T + 35, 5, 16);
    g.fillStyle = '#4a4642';
    g.fillRect(-14, T + 40, 14, 6);
    // A gauge glass down its right side, the water's line in it.
    g.fillStyle = '#0c0b0a';
    g.fillRect(w - 13, T + 40, 6, 52);
    g.fillStyle = '#2a3a3e';
    g.fillRect(w - 12, T + 41, 4, 50);
    g.fillStyle = 'rgba(160,200,210,.5)';
    g.fillRect(w - 12, T + 58, 4, 33);
    TANK.c = c;
    return c;
  }
  // Water out of a hole, as a falling arc to the floor: a wide soft stroke and a bright thin one, drops running down it, a splash.
  function jet(g, sx, sy, push, a, now, k) {
    const tx = sx - push;
    const ty = cell.y - 1;
    for (const [c, lw] of [[`rgba(150,185,198,${(0.4 * a).toFixed(3)})`, 3.4], [`rgba(225,240,244,${(0.6 * a).toFixed(3)})`, 1.2]]) {
      g.strokeStyle = c;
      g.lineWidth = lw;
      g.beginPath();
      g.moveTo(sx, sy);
      g.quadraticCurveTo(sx - push * 0.9, sy - 4, tx, ty);
      g.stroke();
    }
    for (let n = 0; n < 5; n++) {
      const u = ((now / 380 + n / 5 + k * 0.3) % 1 + 1) % 1;
      const x = mix(mix(sx, sx - push * 0.9, u), mix(sx - push * 0.9, tx, u), u);
      const y = mix(mix(sy, sy - 4, u), mix(sy - 4, ty, u), u);
      g.fillStyle = `rgba(225,240,244,${(0.7 * a).toFixed(3)})`;
      g.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
      const v = ((now / 300 + n / 5) % 1 + 1) % 1;
      g.fillRect(tx + (n - 2) * 3 * v * 2, ty - Math.sin(v * Math.PI) * 6 * a, 1.4, 1.4);
    }
  }
  function drawTank(g, now) {
    const x0 = TX + (jolt ? Math.sin(now / 23) * jolt * 0.12 : 0);
    const F0 = cell.y;
    g.drawImage(tankSprite(), x0 - 14, F0 + TANK.top - 4, TANK.w + 30, -TANK.top + 14);
    // The dents: pushed in where the cage hit, a lit lip round each.
    for (const d of dents) {
      oval(g, 'rgba(8,7,6,.55)', x0 + 6, d.y, 6, 15);
      oval(g, 'rgba(255,236,206,.16)', x0 + 2, d.y - 3, 2, 11);
    }
    // The split, once the cage burst on it: a jagged dark tear up the seam, opening.
    const split = crashAt !== null ? ease(clamp01((now - crashAt - BREAK.split) / 260)) : 0;
    if (split > 0) {
      g.fillStyle = '#060505';
      g.beginPath();
      const y0 = F0 + TANK.top + 40;
      const y1 = F0 + TANK.bot - 10;
      g.moveTo(x0 + 16, y0);
      for (let y = y0, i = 0; y <= y1; y += 9, i++) g.lineTo(x0 + 16 + (i % 2 ? 3 : -1) * split, y);
      for (let y = y1, i = 0; y >= y0; y -= 9, i++) g.lineTo(x0 + 16 + (i % 2 ? -3.4 : 1.4) * split, y);
      g.closePath();
      g.fill();
    }
  }
  // The water: the jets from the dents while you swing; after the burst, a sheet out of the split, then the flood to the drain.
  function drawWater(g, now) {
    const x0 = TX;
    const F0 = cell.y;
    const burst = crashAt !== null ? now - crashAt - BREAK.split : -1;
    dents.forEach((d, k) => {
      if (k > 1 && burst < 0) return;
      const a = burst > 0 ? Math.max(0.3, 1 - burst / 2000) : ease(clamp01((now - d.at) / 200));
      jet(g, x0 + 1, d.y + 8, 26 + k * 14 + Math.sin(now / 110 + k) * 3, a, now, k);
    });
    if (burst <= 0) return;
    // The sheet down out of the split: wide, streaked, strong for a few seconds then a steady run.
    const pour = Math.max(0.28, 1 - Math.max(0, burst - TANK.pour) / 3000) * ease(clamp01(burst / 250));
    const top = F0 + TANK.top + 46;
    const wide = 7 + 12 * pour;
    g.fillStyle = `rgba(150,185,198,${(0.34 * pour + 0.1).toFixed(3)})`;
    g.beginPath();
    g.moveTo(x0 + 15, top);
    g.quadraticCurveTo(x0 + 6 - 20 * pour, top + 40, x0 + 2 - 34 * pour, F0);
    g.lineTo(x0 + 2 - 34 * pour + wide * 2.4, F0);
    g.quadraticCurveTo(x0 + 16 - 10 * pour, top + 50, x0 + 18, top + 6);
    g.closePath();
    g.fill();
    g.strokeStyle = `rgba(230,242,246,${(0.5 * pour).toFixed(3)})`;
    g.lineWidth = 1;
    for (let n = 0; n < 4; n++) {
      const u = ((now / 240 + n / 4) % 1 + 1) % 1;
      const y = top + u * (F0 - top);
      const x = mix(x0 + 14, x0 + 2 - 34 * pour + wide * (0.4 + n * 0.4), u * u);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 2 * pour, y + 9);
      g.stroke();
    }
    // The flood: across the floor's top from the tank to the drain, its front a soft round edge, a light line on it broken by ripples;
    // it thins to a wet film once the pour slows.
    const run = ease(clamp01(burst / TANK.run));
    const front = mix(x0 + 10, cell.x + KB.drain, run);
    const deep = Math.max(0.35, 1 - Math.max(0, burst - TANK.pour) / 4000);
    const yb = F0 - 9;
    const yf = F0 + 10;
    g.fillStyle = `rgba(120,160,175,${(0.22 * deep).toFixed(3)})`;
    g.beginPath();
    g.moveTo(x0 + TANK.w, yb);
    g.lineTo(front + 8, yb);
    g.quadraticCurveTo(front - 14, (yb + yf) / 2, front + 8, yf);
    g.lineTo(x0 + TANK.w, yf);
    g.closePath();
    g.fill();
    g.fillStyle = `rgba(225,240,244,${(0.3 * deep).toFixed(3)})`;
    for (let n = 0; n < 14; n++) {
      const x = mix(front + 10, x0 + TANK.w - 10, n / 14) + Math.sin(now / 400 + n * 1.7) * 6;
      const y = mix(yb + 2, yf - 2, ((n * 0.618) % 1));
      g.fillRect(x, y, 8 + (n % 3) * 4, 0.8);
    }
  }
  // The pulley the chain runs over, on its beam.
  function drawPulley(g) {
    oval(g, '#100e0c', pulley.x, pulley.y, 13, 13);
    oval(g, '#6a635a', pulley.x, pulley.y, 10, 10);
    oval(g, '#c39c46', pulley.x, pulley.y, 4, 4);
  }
  // The tank, the chain, and the pieces of the cage on the floor or in the air.
  function drawMachine(g, now) {
    drawTank(g, now);
    drawPulley(g);
    rig?.draw(g);
    for (const p of shards) {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a);
      g.fillStyle = '#0c0b0a';
      g.fillRect(-p.w / 2 - 1, -p.h / 2 - 1, p.w + 2, p.h + 2);
      g.fillStyle = '#6a6f75';
      g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      g.fillStyle = '#a7adb4';
      g.fillRect(-p.w / 2, -p.h / 2, Math.max(1, p.w * 0.3), Math.max(1, p.h * 0.3));
      g.restore();
    }
    if (ripped) drawWreck(g, now);
    // The jets, the sheet out of the split and the flood, over the wreck they pour onto.
    drawWater(g, now);
  }
  const iron = (g, w, pts) => {
    for (const [c, k] of [['#0c0b0a', w + 2], ['#585c61', w], ['rgba(214,220,226,.35)', w * 0.35]]) {
      g.strokeStyle = c;
      g.lineWidth = k;
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.stroke();
    }
  };
  // The wreck: the cage crushed down and torn open at its top left, bars bent out of the tear, its right side buckled by the tank, its door
  // torn off and lying flat. It lies where the rig let it fall, still settling.
  const mp = (pts) => pts;
  function drawWreck(g, now) {
    const c = rig.pose();
    const sq = mix(1, 0.7, ease(clamp01((now - tornAt) / 180)));
    g.save();
    oval(g, 'rgba(5,4,3,.45)', c.x + 6, cell.y + 1, 56, 5);
    // The door, off as it burst: a flat grille on the floor on your way out.
    if (now - tornAt > 260) {
      const dx = c.x + WRECK.door;
      const fy = cell.y;
      g.fillStyle = '#0c0b0a';
      g.beginPath();
      g.moveTo(dx - 26, fy + 1);
      g.lineTo(dx + 24, fy + 1);
      g.lineTo(dx + 31, fy - 6);
      g.lineTo(dx - 19, fy - 6);
      g.closePath();
      g.fill();
      for (let k = 0; k <= 6; k++) iron(g, 1.2, [[dx - 25 + k * 8, fy], [dx - 18 + k * 8, fy - 5.5]]);
      iron(g, 1.6, [[dx - 22, fy - 3], [dx + 28, fy - 3]]);
      iron(g, 2, [[dx - 26, fy], [dx + 24, fy]]);
    }
    g.translate(c.x, c.y);
    g.rotate(c.rot);
    g.scale(1.04, sq);
    g.save();
    const clip = mp([[-70, 14], [80, 14], [80, -130], [22, -130], [14, -102], [2, -96], [-6, -78], [-20, -70], [-26, -52], [-38, -44], [-44, -30], [-70, -26]]);
    g.beginPath();
    g.moveTo(clip[0][0], clip[0][1]);
    for (const q of clip.slice(1)) g.lineTo(q[0], q[1]);
    g.closePath();
    g.clip();
    stamp(g, cageSprite(0), 0, 0);
    stamp(g, cageSprite(1), 0, 0);
    g.restore();
    // The bars torn at the rip, bent out and up.
    for (const b of [[[14, -102], [4, -122], [-12, -134]], [[2, -96], [-16, -108], [-34, -112]], [[-6, -78], [-28, -86], [-46, -98]], [[-20, -70], [-40, -70], [-58, -78]], [[-26, -52], [-46, -50], [-62, -40]], [[-38, -44], [-54, -34], [-60, -18]], [[-44, -30], [-58, -20], [-74, -18]]]) iron(g, 2.2, mp(b));
    // The frame's edges buckled by the tank: the top bent up, the corner post snapped and hanging.
    iron(g, 3.6, mp([[22, -100], [34, -108], [50, -98], [62, -104]]));
    iron(g, 3.4, mp([[-41, -24], [-50, -44], [-46, -62]]));
    g.restore();
  }

  // The room's small life: a rat along the wall, a drip into the bucket.
  function drawCellLife(g, now) {
    const floor = cell.y;
    const crashed = crashAt !== null && ripped;
    // A rat along the kennels' foot, there and back; off for good at the crash.
    if (!crashed || now - crashAt < 900) {
      const u = (now / 3400) % 2;
      const f = crashed ? -1 : u < 1 ? 1 : -1;
      const x = crashed ? cell.x + 40 - (now - crashAt) * 0.3 : cell.x + 10 + ease(u < 1 ? u : 2 - u) * 90;
      oval(g, '#2c2521', x, floor - 8, 8, 4);
      oval(g, '#2c2521', x + f * 8, floor - 9, 4, 3);
      oval(g, '#b87d70', x + f * 8, floor - 12, 1.6, 1.6);
      g.strokeStyle = '#b87d70';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x - f * 7, floor - 7);
      g.quadraticCurveTo(x - f * 14, floor - 12, x - f * 18, floor - 6);
      g.stroke();
    }
    // A drip off the roof into the bucket.
    const dx = cell.x + KB.bucket;
    const du = (now / 1300) % 1;
    if (du < 0.7) {
      g.fillStyle = 'rgba(190,214,206,.75)';
      g.fillRect(dx, cell.y - 240 + (du / 0.7) ** 2 * 218, 1.4, 5);
    } else oval(g, `rgba(190,214,206,${(0.6 * (1 - (du - 0.7) / 0.3)).toFixed(3)})`, dx, floor - 20, 2 + (du - 0.7) * 16, 1.2);
  }
  // Everything of the Kennel Block that moves, in the room's light: the men hung up, the dogs, The Boss, the crew and what they carry.
  function drawKennel(g, now) {
    if (caughtAt === null || now - caughtAt < C.CELL) return;
    drawSpeaker(g, now);
    drawChains(g, now);
    drawHung(g, now);
    drawDogs(g, now);
    drawLamp(g, now);
    // The case on the table, behind whoever stands at it.
    if (caseWith === 'table') drawCase(g, X(KB.table) - 8, F - 38);
    drawBoss(g, now);
    drawDoors(g, now);
    stepGrip(now);
    // The blast makes everyone flinch: a quick duck from the feet, back up (Dec 12).
    const duck = hangKick > -1e8 ? Math.sin(span(now - hangKick, 0, 420) * Math.PI) * 0.07 : 0;
    for (const k of ['otto', 'calli', 'mae', 'william', 'kalpe']) {
      const c = crew[k];
      if (k === 'mae' && L() === N.fall) drawMaeFall(g, c, now - lineAt, now);
      else if (c.p > 0 && c.p < 1) throughDoor(g, k, c, now);
      else if (c.p <= 0 && duck > 0.002) {
        g.save();
        g.translate(c.x, c.y);
        g.scale(1 + duck * 0.4, 1 - duck);
        g.translate(-c.x, -c.y);
        drawPerson(g, c, now);
        g.restore();
      } else if (c.p <= 0) drawPerson(g, c, now);
    }
    drawThings(g, now);

    // Greg: under your cage through the talk, by the tank from "Greg, stay" (drawGreg); off right as the cage bursts (Dec 3, Adrian: Greg
    // on the right, chasing you), where the run's Greg starts (clockmap.js `GREG_AT`).
    if (!sentFree) {
      const floor = cell.y;
      const bolt = crashAt === null || !ripped ? 0 : clamp01((now - tornAt + 150) / 900);
      if (bolt > 0) {
        greg.at ??= greg.x;
        const gx = mix(greg.at, GREG_AT.x, ease(bolt));
        drawHound(g, gx, floor, bolt < 1 ? 1 : -1, bolt < 1 ? 0 : 7, 0, GREG_SIZE);
      } else drawGreg(g, now);
      // Dec 7 (Adrian): the rest of the pack, lying in a line on Greg's right (where the run starts them, clockrun.js `PACK_BY_GREG`),
      // up and barking one after another as the cage tears; the run's dogs take over where they stand.
      PACK.forEach((kind, n) => {
        const px = GREG_AT.x + PACK_BY_GREG[n];
        const size = DOG_SIZE * (kind === 'yapper' ? 0.72 : 1);
        const up = tornAt === null ? -1 : now - tornAt - 260 - n * 220;
        const frame = up < 0 ? 4 : up < 1600 ? (Math.floor((now + n * 70) / 170) % 2 ? 6 : 2) : 2;
        drawHound(g, px, floor, -1, frame, PACK_LOOKS[n], size);
      });
    }
  }
  // His last line, in play, as you pass his chair (Adrian's: you leave him).
  let byeAt = null;
  // How far the bars are in (0-1), for the lens too.
  function barsAmt(now) {
    const scene = (caughtAt !== null && (!sentFree || now - crashAt < drop.out + 1400)) || gateAt !== null || trophyAt !== null;
    if (!scene) return 0;
    const from = trophyAt ?? gateAt ?? caughtAt;
    const inn = ease(span(now - from, 0, 450));
    return barsOut === null ? inn : inn * (1 - ease(clamp01((now - barsOut) / 420)));
  }

  // The crew gone, the case and pistol with them, the doors shut (Skip, and the run's dev link).
  function clearRoom() {
    for (const c of Object.values(crew)) Object.assign(c, { a: 0, p: 1, gone: true, hop: null });
    for (const d of doors) d.at = d.shut = null;
    caseWith = gunWith = 'gone';
    greg.x = X(GREG.by);
    greg.f = -1;
    boss.lean = 0.2;
    boss.tilt = 0.42;
  }

  return {
    // The room's phase, from the page, every snapshot.
    phase(ph, now, camp) {
      lastCamp = camp;
      // On the run with no film behind it (the dev link): the cell is as the escape left it.
      if (ph === 'road' && caughtAt === null && camp?.ck) {
        caughtAt = crashAt = barsOut = now - 100000;
        mode = 'swing';
        hits = HITS;
        // As the escape left it: its three dents, the cage burst on the floor left of the tank, the chain hanging free.
        for (const y of [-160, -146, -132]) dents.push({ y: cell.y + y, at: now - 100000 });
        makeIt();
        rig.shove(150, 0);
        rig.snap();
        for (let n = 0; n < 300; n++) rig.step(16.7, 0);
        tornAt = now - 100000;
        drop = { rip: 0, land: 0, look: 0, out: 0 };
        ripped = true;
        sentCell = sentFree = true;
        clearRoom();
        for (const k of ['m1', 'm2', 'rip', 'land', 'yips', 'look', 'gregup', 'bars', 'wreck']) fired.add(k);
      }
      if (ph === 'caught' && caughtAt === null) {
        caughtAt = now;
        mode = 'capture';
        hooks.cinema(true);
        // Dev stills (&line=N): past the catch, straight into the cell.
        if (devLine !== null) {
          caughtAt = now - TALK_AT;
          film.leave();
          sentCell = true;
          hooks.cell();
          for (const k of ['m1', 'm2', 'm3', 'm4', 'm5']) fired.add(k);
        }
      }
      if (ph === 'gate' && gateAt === null) {
        gateAt = now;
        gatePack = camp?.px ?? null;
        barsOut = null;
        hooks.cinema(true);
      }
      if (ph === 'trophy' && trophyAt === null) {
        trophyAt = now;
        barsOut = null;
        hooks.cinema(true);
      }
    },
    tick(now) {
      const dt = Math.min(50, now - (last || now));
      last = now;
      const k = dt / 16.7;
      jolt = Math.max(0, jolt - 0.5 * k);
      // The rig: still while they talk (your lines sway it), yours in the swing (A and D walk you across its floor), frozen on the third
      // hit's impact, then falling and settling.
      if (caughtAt !== null && now - caughtAt >= C.CELL) {
        rig ??= makeIt();
        const keys = mode === 'swing' && crashAt === null ? hooks.keys() : 0;
        const dir = (keys & 2 ? 1 : 0) - (keys & 1 ? 1 : 0);
        if (dir) face = dir;
        if (now >= stopUntil) for (const e of rig.step(dt, dir)) onRig(e, now);
        const y = rig.pose().you;
        brace += ((y.push ? 1 : 0) - brace) * Math.min(1, dt / 90);
        // The chain creaks as the swing turns at each end.
        const sw = rig.pose().swing;
        if (mode === 'swing' && Math.abs(sw) > 0.05 && Math.sign(rig.pose().rvx) !== Math.sign(sw) && creakSide !== Math.sign(sw)) {
          creakSide = Math.sign(sw);
          play('creak');
        }
      }
      for (const p of shards) {
        const floor = cell.y - 3;
        if (p.y >= floor && Math.abs(p.vy) < 1) continue;
        p.vy += 0.45 * k;
        p.x += p.vx * k;
        p.y += p.vy * k;
        p.a += p.va * k;
        if (p.y > floor) Object.assign(p, { y: floor, vy: -p.vy * 0.3, vx: p.vx * 0.6, va: p.va * 0.4, a: Math.abs(p.h) > p.w ? Math.PI / 2 : 0 });
      }
      for (const b of bits) {
        b.vy += 0.3 * k;
        b.x += b.vx * k;
        b.y += b.vy * k;
        b.life -= k;
        // On the floor they stop (Dec 9: they fell through it). The cell's floor is the only one they reach.
        if (caughtAt !== null && b.y > cell.y - 1 && Math.abs(b.x - cell.x) < 700) (b.y = cell.y - 1), (b.vy = 0), (b.vx *= 0.6);
      }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0) bits.splice(i, 1);
      if (caughtAt !== null && mode !== 'idle') {
        const t = now - caughtAt;
        if (t < C.CELL) film.tick(now, t);
        if (t >= C.CELL && !sentCell) {
          sentCell = true;
          hooks.cell();
        }
        // In the black: the case's dial, a blow, a dog.
        for (const [k, at] of [['m1', 0], ['m3', 280], ['m4', 560]]) if (t >= C.TICKS + at) once(k, () => play('tick'));
        if (t >= C.SLAP) once('m2', () => (play('thud'), play('cough')));
        if (t >= C.SLAP + 500) once('m5', () => play('growl'));
        if (t >= TALK_AT && mode === 'capture') {
          mode = 'talk';
          line = -1;
          // Dec 12 (Adrian: "add a bg music here too, just subtle ones"): The Kennel fades in under the talk, on till the cage bursts
          // (client.js cuts to No Way Out there).
          setSongLevel(1, 0.3);
          setSong('kennel', 0, 4);
          nextLine(now);
          // Dev stills: straight to a line, the room set as it would be by then.
          if (devLine !== null) {
            let tt = now - 300000;
            lineAt = tt;
            while (line < devLine && mode === 'talk') {
              simming = true;
              for (let n = 0; n < 120; n++) (tt += 50), stepCrew(tt, 50), things(tt);
              simming = false;
              nextLine(tt);
            }
            // The blast's sway, flicker and dust happened in the sim's time: move them to the line's own, so a still past the boom shows
            // them where they'd be (Dec 12).
            const shift = now - devAge - lineAt;
            lineAt = now - devAge;
            if (hangKick > -1e8) hangKick += shift;
            for (const k of kicks) k.at += shift;
            for (const d of dusts) d.at += shift;
          }
        }
      }
      if (mode === 'talk') {
        const s = shown();
        const age = now - lineAt;
        for (const [n, at, k] of TIMED) if (n === line && age >= at) once(`t${n}.${at}.${k}`, () => play(k));
        // Gaps (docs/kennel.md): 0.3 s between lines; the boom has its own beat.
        if (s && !devHold && age > (s.do ? BEAT[s.do] : lead(line) + readMs(s.text) + 300)) nextLine(now);
        // &hold freezes the line, and the blast's sway, flicker and dust with it (Dec 12).
        if (devHold && s) {
          const d = now - devAge - lineAt;
          lineAt += d;
          if (hangKick > -1e8) hangKick += d;
          for (const k of kicks) k.at += d;
          for (const q of dusts) q.at += d;
        }
      }
      if (caughtAt !== null && now - caughtAt >= C.CELL && !sentFree) {
        // The room under the talk (Dec 12): every few seconds one of its sounds, quiet and placed: a dog snoring while they sleep, the drip
        // into the bucket, a hung man groaning, a rope creaking while they sway.
        if (now >= roomAt) {
          roomAt = now + 2400 + Math.random() * 2600;
          const r = Math.random();
          const i = L();
          if (i < N.who && r < 0.45) playAt('dogsnore', 0.35, 0.35);
          else if (r < 0.7) playAt('drip', -0.05, 0.3);
          else if (r < 0.85) playAt('groan', -0.45, 0.22);
          else if (Math.abs(sway(now, 1500)) > 0.01) playAt('ropecreak', -0.4, 0.35);
        }
        stepCrew(now, dt);
        stepGreg(now, dt);
        things(now);
        const [l, ti, face] = bossTarget(now);
        const e = 1 - Math.exp(-dt / 140);
        boss.lean += (l - boss.lean) * e;
        boss.tilt += (ti - boss.tilt) * e;
        bossFace = face;
        // The chair lamp on its cord: knocked by the boom, by the gear's hits.
        lampA = sway(now, 2100) + Math.sin(now / 2900) * 0.006;
      }
      // His last line, once you're down and past his chair.
      if (sentFree && byeAt === null && caughtAt !== null && now - caughtAt < 600000) {
        const me = hooks.me?.();
        if (me && Math.abs(me.y - cell.y) < 40 && me.x < X(KB.chair) + 110 && me.x > X(KB.chair) - 200) byeAt = now;
      }
      if (mode === 'swing' && crashAt === null) {
        // Dec 9 (Adrian): no hint on screen; 7 s with no hit on the tank and The Boss tells you.
        if (tipAt === null && hits === 0 && swingAt !== null && now - swingAt >= TIP_AFTER) {
          tipAt = now;
          play('browse');
        }
      }
      if (crashAt !== null && !sentFree) {
        const t = now - crashAt;
        // The impact eats the swing (the iron gives, it doesn't bounce), and the water out of the seam pushes the cage back off the tank.
        if (t >= BREAK.split) once('split', () => (rig.damp(0.2), rig.shove(-45, -30), play('water'), play('splash'), rubble(TX, cell.y + TANK.top + 60, 26, ['#c8dce4', '#9ab8c4', '#e8f2f4'], 6)));
        if (t >= BREAK.snap) once('snap', () => snap(now));
        // If the physics ever hangs up, the break still finishes.
        if (t > 1700 && !ripped) tear(now);
        if (t > 2800 && ripped && !down) land(now);
        if (t >= BREAK.split + 900) once('pour1', () => play('water'));
        if (t >= BREAK.split + 2200) once('pour2', () => play('water'));
        if (t >= drop.land + 200) once('yips', () => play('peep'));
        if (t >= drop.look) once('look', () => play('drone'));
        if (t >= drop.out) {
          sentFree = true;
          hooks.free();
        }
      }
      if (crashAt !== null && drop) {
        const t = now - crashAt;
        if (t >= drop.out + 350) once('gregup', () => play('bark'));
        if (t >= drop.out + 250) once('bars', () => (barsOut = now));
      }
      if (gateAt !== null) {
        const t = now - gateAt;
        if (t > 1900) once('gateBars', () => (barsOut = now));
        if (t > 700) once('gbark1', () => play('bark'));
        if (t > 1150) once('gbark2', () => play('bark'));
        if (t > 2300) once('gateEnd', () => hooks.cinema(false));
      }
      // The chest no longer ends the area (Adrian, Nov 7): once the camera is back, the bars go and you walk to the door.
      if (trophyAt !== null) {
        const t = now - trophyAt;
        if (t > 1200) once('bagon', () => play('cloth'));
        if (t > 2500) once('trophyBars', () => (barsOut = now));
        if (t > 2900) once('trophyEnd', () => hooks.cinema(false));
      }
    },
    // What the page should show at the bottom: the talk's J / K, or how to swing.
    need(now) {
      if (mode === 'capture' && catching(now)) return film.asking(now - caughtAt) ? 'dodge' : 'catch';
      if (mode === 'talk' || mode === 'capture') return 'talk';
      // Dec 9 (Adrian): the swing is never shown; only The Boss's tip tells you.
      return '';
    },
    // J moves the talk on. K asks to skip it: the swing is yours either way.
    next(now) {
      // In the catch, J ends the line on screen.
      if (mode === 'capture' && catching(now)) {
        caughtAt -= film.skipLine();
        return;
      }
      if (mode === 'talk' && shown() && !shown().do && now - lineAt > 300 + lead(line)) nextLine(now);
    },
    // No Skip while DASH is up (a played part, CLAUDE.md).
    canSkip: (now) => (mode === 'capture' && !(catching(now) && film.asking(now - caughtAt))) || mode === 'talk',
    // The catch's DASH (catch.js): Shift, or Dash on a phone. The ring is the film's own, so the page shows no line for it.
    catchDash: (now) => mode === 'capture' && catching(now) && film.dash(now - caughtAt),
    get ringPrompt() {
      return mode === 'capture';
    },
    skip(now) {
      if (!sentCell) {
        sentCell = true;
        hooks.cell();
      }
      caughtAt = Math.min(caughtAt ?? now, now - TALK_AT);
      film.leave();
      for (const k of ['m1', 'm2', 'm3', 'm4', 'm5']) fired.add(k);
      clearRoom();
      line = script.length;
      mode = 'swing';
      swingAt = now;
      hooks.cinema(false);
    },
    back(g, now) {
      if (catching(now)) film.back(g, now);
      // The cell's things, the winch and the chain before everyone, so the room's light falls on them; the cage itself goes round you (hero).
      // Not once you're on the train (Dec 9): the station slides off, and room 6's Garage can stand where the cell is.
      const rode = lastCamp?.ck?.rn?.[2] !== null && lastCamp?.ck?.rn?.[2] !== undefined;
      if (caughtAt !== null && now - caughtAt >= C.CELL && !rode) {
        drawCellLife(g, now);
        drawKennel(g, now);
        drawMachine(g, now);
      }
      // The gate's dogs come up to the bars at a trot from wherever the pack was, never faster than a dog runs.

      // The dogs that hit the gate, still there behind it, barking through the bars.
      if (gateAt !== null && !rode) {
        const gx = road.slam.x;
        const t = now - gateAt;
        const from = Math.max(gatePack ?? gx - 360, gx - 360);
        const gy = road.slam.y;
        for (const [n, look, at, size] of [[0, 0, 26, GREG_SIZE], [1, 2, 64, DOG_SIZE], [2, 3, 96, DOG_SIZE], [3, 1, 128, DOG_SIZE]]) {
          const x0 = Math.min(from - n * 45, gx - at);
          const go = n * 150;
          const u = span(t, go, go + Math.max(1, gx - at - x0) / GATE_TROT_MS);
          const x = mix(x0, gx - at, u);
          const hop = u >= 1 && n === 0 ? Math.abs(Math.sin(now / 160)) * 4 : 0;
          drawHound(g, x, gy - hop, 1, u < 1 ? Math.floor(now / 90) % 2 : 2, look, size);
        }
      }
      // Round drops and grit (Dec 9: squares read as pixels).
      for (const b of bits) {
        g.globalAlpha = Math.min(1, b.life / 20);
        g.fillStyle = b.c;
        g.beginPath();
        g.arc(b.x, b.y, b.s * 0.5, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    },
    // You, in the cage while it hangs: the room has you standing in the workshop, so this draws you where the cage is instead.
    hero(g, o, id, now) {
      // In the drain cart: the cart's back, you (down in it, or up off its floor), its front.
      const ride = lastCamp?.ck?.r;
      if (id === hooks.you() && ride?.[0] === 'cart') {
        drawCart(g, o.x, o.y, 0, now);
        stampHero(g, { ...o, label: '', y: o.y + (ride[4] ? 16 : ride[3] ? -36 : 2), f: 1, vx: 0, ground: true, noGun: true });
        drawCart(g, o.x, o.y, 1, now);
        return true;
      }
      // The film draws you itself.
      if (id === hooks.you() && catching(now)) return true;
      if (id !== hooks.you() || caughtAt === null || sentFree) return false;
      if (now - caughtAt < C.CELL) return false;
      if (ripped) {
        // Thrown clear: over and over through the air, the roll along the floor, up off a crouch.
        const p = youOut(now);
        g.save();
        if (p.landed) {
          g.translate(p.x, p.y);
          g.scale(1 / Math.sqrt(p.sq), p.sq);
          stampHero(g, { ...o, label: '', x: 0, y: 0, f: 1, vx: 0, ground: true, noGun: true, alpha: 1 });
        } else {
          g.translate(p.x, p.y - 18);
          g.rotate(p.rot);
          g.scale(1, p.sq);
          stampHero(g, { ...o, label: '', x: 0, y: 18, f: 1, vx: 0, ground: false, noGun: true, alpha: 1 });
        }
        g.restore();
        return true;
      }
      const c = rig.pose();
      const cx = c.x + Math.sin(c.rot) * (CAGE_H / 2);
      const cy = c.y - Math.cos(c.rot) * (CAGE_H / 2);
      // Lamplight behind him, or his dark kit is lost against the wall (flat rings: no gradient a frame).
      g.fillStyle = 'rgba(255,212,138,.14)';
      for (const r of [58, 46, 34, 24]) {
        g.beginPath();
        g.ellipse(cx, cy, r * 0.82, r, 0, 0, Math.PI * 2);
        g.fill();
      }
      // The cage's back, you, its front, all turned together. You walk its floor (the rig's: where you stand, how fast), lean into the bars
      // when you shove them, and buckle a little on a hit; facing The Boss while they talk, then the way you last walked.
      g.save();
      g.translate(c.x, c.y);
      g.rotate(c.rot);
      stamp(g, cageSprite(0), 0, 0);
      g.save();
      g.translate(c.you.s, -4);
      g.rotate(brace * 0.2 * (Math.sign(c.you.s) || face));
      const squash = 1 - Math.min(0.12, jolt * 0.006);
      g.scale(2 - squash, squash);
      stampHero(g, { ...o, label: '', x: 0, y: 0, f: face, vx: Math.abs(c.you.v) > 10 ? c.you.v / 60 : 0, ground: true, noGun: true, alpha: 1 });
      g.restore();
      // The front grille thinned a little, so you're seen through it.
      g.globalAlpha = 0.74;
      // Dec 9 fix: at the foot like its back (it was stamped half a cage lower: two cages, the front one sunk into the kennels).
      stamp(g, cageSprite(1), 0, 0);
      g.globalAlpha = 1;
      // The bars he's been thrown against: bent out, more with every hit.
      for (let i = 0; i < hits; i++) {
        const y = -67 + i * 20;
        for (const [col, w] of [['#0c0b0a', 5], ['#8a9096', 2.4]]) {
          g.strokeStyle = col;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(CAGE_W / 2 - 6, y - 20);
          g.quadraticCurveTo(CAGE_W / 2 + 8 + i * 4, y, CAGE_W / 2 - 4, y + 18);
          g.stroke();
        }
      }
      g.restore();
      // Dazed for a moment after each.
      if (hitAt && now - hitAt < 900 && !crashAt) {
        g.fillStyle = '#ffe08a';
        for (let k = 0; k < 3; k++) {
          const q = now / 200 + (k * Math.PI * 2) / 3;
          g.fillRect(c.you.x + Math.cos(q) * 16 - 1.5, c.you.y - 58 + Math.sin(q) * 5 - 1.5, 3.4, 3.4);
        }
      }
      return true;
    },
    // In front: the trophy wall's things flying home.
    front(g, now) {
      if (catching(now)) film.front(g, now);
      if (caughtAt !== null && now - caughtAt >= C.CELL && (!sentFree || now - crashAt < drop.out + 4000)) {
        portalLight(g, now);
        castLight(g, now);
        const px = X(KB.chair);
        const len = KB.lampY + 268;
        const bx = px + Math.sin(lampA) * len;
        const by = F - 268 + Math.cos(lampA) * len;
        const lit = flick(now);
        lampBeam(g, bx, by + 2, F - by - 2, 0.16 * lit, now, -lampA, 0.42);
        glow(g, '255,214,150', bx, by + 3, 16, 0.5 * lit);
        speakerWaves(g, now);
        // Over the room's light, or the grit was lost in the dark (stills, Dec 12).
        drawDust(g, now);
        // Where it came from (Dec 12): the furnace hall is west, so a warm flash through the left doorway, gone in half a second.
        if (hangKick > -1e8 && now - hangKick < 900) {
          const u = 1 - span(now - hangKick, 40, 900);
          glow(g, '255,150,70', X(-575), F - 46, 150, 0.32 * u * u, 70);
        }
        // The alarm lamp over the reel, turning from the boom on: its beam sweeping the room, its glass lit.
        if (hangKick > -1e8) {
          const on = ease(span(now - hangKick, 300, 900));
          const ang = (now - hangKick) / 420;
          const ax = X(KB.beacon);
          const ay = F + KB.beaconY;
          const face = Math.cos(ang);
          glow(g, '255,40,24', ax, ay, 9, on * (0.55 + 0.45 * Math.max(0, face)));
          // Its beam, soft-edged (hotel.js's lamp beam), long when it points along the wall, short as it turns to you; tipped a little down.
          const side = Math.sin(ang);
          lampBeam(g, ax, ay, 60 + 380 * Math.abs(side), on * 0.2 * Math.abs(side), now, side > 0 ? -Math.PI / 2 + 0.22 : Math.PI / 2 - 0.22, 0.4, '255,60,40', '255,140,120');
          // As it faces you: the room flushed red, round and soft.
          glow(g, '255,30,20', ax, ay + 60, 420, on * 0.07 * Math.max(0, face), 200);
        }
      }
      if (trophyAt !== null) {
        // His pack up out of the chest and onto his back, as the room gives it him.
        const t = now - trophyAt;
        const me = hooks.me();
        const u = ease(span(t, 350, 1200));
        if (me && u > 0 && u < 1) {
          const x = mix(road.trophy.x + 45, me.x - 8, u);
          const y = mix(road.trophy.y - 30, me.y - 24, u) - Math.sin(u * Math.PI) * 70;
          drawBag(g, x, y, Math.sin(u * Math.PI * 2) * 0.5, 1.1);
        }
      }
    },
    // Over everything, in screen space: the black, the blinks, and the talk's bubbles. at(x, y) puts a world point on the screen.
    over(g, now, view, at) {
      if (caughtAt === null) return;
      const t = now - caughtAt;
      // The dark past the cell's left wall (the base's next room is lit; here it's the rock's black), over the floor's lip too.
      if (t >= C.CELL && !sentFree) {
        DARK ??= (() => {
          const c = document.createElement('canvas');
          c.width = 64;
          c.height = 1;
          const h = c.getContext('2d');
          const r = h.createLinearGradient(0, 0, 64, 0);
          r.addColorStop(0, 'rgba(0,0,0,1)');
          r.addColorStop(1, 'rgba(0,0,0,0)');
          h.fillStyle = r;
          h.fillRect(0, 0, 64, 1);
          return c;
        })();
        const a0 = at(X(-604), F)[0];
        const a1 = at(X(-556), F)[0];
        // Dec 9: it lifts as the camera turns to the room after the break (it popped off when you were freed).
        const lift = drop ? 1 - clamp01((now - crashAt - drop.look) / 900) : 1;
        g.globalAlpha = lift;
        if (a1 > view.l - 40 && lift > 0) {
          g.fillStyle = '#000';
          g.fillRect(view.l - 40, view.t - 40, a0 + 2 - (view.l - 40), view.h + 80);
          g.drawImage(DARK, a0, view.t - 40, a1 - a0, view.h + 80);
        }
        g.globalAlpha = 1;
      }
      // The lights cutting out after the blast: the room drops toward dark with the chair lamp.
      if (t >= C.CELL && !sentFree && flick(now) < 1) {
        g.fillStyle = `rgba(0,0,0,${(0.45 * (1 - flick(now))).toFixed(3)})`;
        g.fillRect(view.l - 40, view.t - 40, view.w + 80, view.h + 80);
      }
      if (t >= C.CELL) {
        const k = barsAmt(now);
        if (k > 0.01) drawLens(g, view, now, { grade: '#e2d4c0', gradeA: 0.85 * k, vignette: 0.8 * k, grain: 0.07 * k });
      }
      // His tip, from the chair, while you hang there not knowing (Dec 9).
      if (tipAt !== null && now - tipAt < readMs(road.swingTip) + 600) {
        const p = at(X(KB.chair) + 4, F - 62);
        drawBubble(g, road.swingTip, 'The Boss', p[0], p[1], view, Math.min(1, (now - tipAt) / 120), now - tipAt);
      }
      if (byeAt !== null && now - byeAt < readMs(road.bossBye) + 600) {
        const p = at(X(KB.chair) + 4, F - 62);
        drawBubble(g, road.bossBye, 'The Boss', p[0], p[1], view, Math.min(1, (now - byeAt) / 120), now - byeAt);
      }
      if (catching(now)) film.over(g, now, view);
      // Black from the fade until the eyes open, with the blinks after it.
      let shut = 0;
      if (t >= C.DARK[0] && t < C.WAKE) shut = ease(span(t, ...C.DARK));
      else if (t >= C.WAKE && mode !== 'swing' && crashAt === null) {
        shut = 1;
        for (const b of BLINKS) {
          if (t < b[0]) break;
          const open = ease(span(t, b[0], b[1]));
          const close = b[2] ? ease(span(t, b[2], b[3])) : 0;
          shut = 1 - open + close * open;
        }
      }
      if (t >= C.DARK[0] && t < C.WAKE) {
        g.fillStyle = `rgba(0,0,0,${shut.toFixed(3)})`;
        g.fillRect(view.l - 40, view.t - 40, view.w + 80, view.h + 80);
      } else if (shut > 0.001) {
        // Eyelids: black closing in from the top and bottom, a soft dark edge where they meet the light.
        const half = (view.h / 2 + 30) * shut;
        g.fillStyle = '#000';
        g.fillRect(view.l - 40, view.t - 40, view.w + 80, half + 40);
        g.fillRect(view.l - 40, view.t + view.h - half, view.w + 80, half + 40);
      }
      // Still groggy after the last blink: a dark haze that clears.
      if (t >= C.WAKE && t < TALK_AT + 1200 && mode !== 'swing') {
        g.fillStyle = `rgba(0,0,0,${(0.45 * (1 - span(t, BLINKS[1][1], TALK_AT + 1200))).toFixed(3)})`;
        g.fillRect(view.l - 40, view.t - 40, view.w + 80, view.h + 80);
      }
      // The talk's subtitles (a speaker's is the radio's italic).
      if (mode === 'talk') {
        const s = shown();
        const age = now - lineAt;
        if (s && !s.do && age >= lead(line)) drawSubtitle(g, view, s.who || hooks.name?.() || 'You', s.text, age - lead(line), readMs(s.text) + 300, s.who === 'Speaker');
      }
    },
    // Nov 30: the base's cell sits above the arena's top (clockmap.js lifts it), so every shot may look up there. `up` makes the page
    // draw what the lens sees, not the road's view under it (Dec 5: without it the cell's wall went undrawn and the light map showed raw).
    camera(now, view) {
      const c = this.shot(now, view);
      // `west`/`wide`: the stair and the hung men are past the road's view round you.
      return c ? { high: 1200, up: true, west: 600, wide: 600, ...c } : c;
    },
    shot(now, view) {
      // Where play's own camera will be: on you, feet two thirds down (client.js holdY), not the arena's middle.
      const you = hooks.me?.();
      const home = { x: view.l + view.w / 2, y: you ? you.y - view.h * 0.16 : view.t + view.h / 2, z: 1 };
      const blend = (p, q, u) => ({ x: mix(p.x, q.x, u), y: mix(p.y, q.y, u), z: mix(p.z, q.z, u) });
      if (trophyAt !== null) {
        const t = now - trophyAt;
        const on = { x: road.trophy.x + 20, y: road.trophy.y - 90, z: 1.4 };
        return t < 2300 ? blend(home, on, ease(span(t, 0, 900))) : t < 3000 ? blend(on, home, ease(span(t, 2300, 3000))) : null;
      }
      if (gateAt !== null && now - gateAt < 2600) {
        const t = now - gateAt;
        const gx = road.slam.x;
        const on = { x: gx - 40, y: road.trophy.y - 100, z: 1.45 };
        return t < 2000 ? blend(home, on, ease(span(t, 0, 800))) : blend(on, home, ease(span(t, 2000, 2600)));
      }
      if (caughtAt === null) return null;
      if (catching(now)) return film.camera(now, view) ?? home;
      const t = now - caughtAt;
      const inCage = { x: cell.x - 20, y: pulley.y + CHAIN + 30, z: 1.75 };
      const room = shotOf(0);
      const inRoom = (c) => {
        const half = view.w / (2 * c.z);
        return { ...c, x: Math.max(X(-740) + half, Math.min(X(650) - half, c.x)) };
      };
      if (mode === 'capture') return inCage;
      // Out of the cage's dark into the room, then each line its own shot. Dec 12 (Adrian): the blinks stay on you; once your eyes are
      // open, a slow pan down to The Boss while Kalpe walks in.
      const talkCam = () => {
        const into = ease(span(now - caughtAt, BLINKS[1][1] + 300, BLINKS[1][1] + 2100));
        if (into < 1) {
          lensAt = null;
          lensT = now;
          return blend(inCage, room, into);
        }
        const c = easeLens(shotOf(line), now);
        // Handheld only after the boom, while the room goes mad (the speaker's two lines), dying away.
        if (line >= N.boom && line <= N.inside) {
          const amp = 2.4 * (1 - span(now - hangKick, 1500, 5200));
          c.x += Math.sin(now / 310) * amp + Math.sin(now / 127) * amp * 0.4;
          c.y += Math.cos(now / 270) * amp * 0.7;
        }
        return c;
      };
      if (mode === 'talk') return inRoom(talkCam());
      // Off the last shot into the swing's wide, on the same spring.
      if (lensAt && crashAt === null && now - lensT < 2500) {
        const k = { x: cell.x + 40, y: cell.y - 140, z: 1.25 };
        const c = easeLens(k, now);
        if (Math.abs(c.x - k.x) + Math.abs(c.y - k.y) < 2) lensAt = null;
        return c;
      }
      // A knock on the lens at every hit, dying away.
      const knock = hitAt && now - hitAt < 420 ? Math.sin((now - hitAt) / 21) * 7 * (1 - (now - hitAt) / 420) ** 2 : 0;
      const wide = { x: cell.x + 40 + knock, y: cell.y - 140 + knock * 0.4, z: 1.25 + hits * 0.04 };
      if (crashAt === null) return wide;
      const t2 = now - crashAt;
      // `wide` and `west`: the page holds a film's camera inside the road's view round you, and you only move once it's done.
      const out = (p) => ({ ...p, wide: 700, west: 1600 });
      // Down with the cage, on the spring (the physics decides when each beat comes): on the tank and the cage as it drops and bursts,
      // a knock as it hits the floor; on you rolling up; out to the room left; back to play.
      if (!lensAt) (lensAt = { x: wide.x, y: wide.y, z: wide.z, vx: 0, vy: 0, vz: 0 }), (lensT = now);
      if (t2 >= drop.out) {
        lensOut ??= { x: lensAt.x, y: lensAt.y, z: lensAt.z };
        return t2 < drop.out + 1400 ? out(blend(lensOut, home, ease(span(t2, drop.out, drop.out + 1400)))) : null;
      }
      const yo = ripped ? youOut(now) : null;
      const bite = { x: TX - 54, y: cell.y - 120, z: 1.6 };
      const on = { x: (yo ? yo.x : cell.x + DOWN_X) + 10, y: cell.y - 92, z: 1.55 };
      // Nov 30: the base runs left from the cell, so the look on it goes left.
      const far = { x: cell.x - 760, y: cell.y - 120, z: 0.92 };
      const go = !ripped ? bite : t2 < drop.look ? on : far;
      const c = easeLens(go, now, go === far ? 1.5 : 0.6);
      const kt = tornAt === null ? 1e9 : now - tornAt;
      const hit = kt < 300 ? Math.sin(kt / 24) * 5 * (1 - kt / 300) : 0;
      return out({ ...c, x: c.x + hit, y: c.y + hit * 0.4 });
    },
    bars: barsAmt,
    leave(now) {
      barsOut ??= now;
    },
    gone: () => false,
    // For the browser test: where the scene is.
    state: () => ({ mode, line, a: rig?.pose().swing ?? 0, va: rig?.pose().rvx ?? 0, hits, crashed: crashAt !== null, free: sentFree, tip: tipAt !== null, pose: rig?.pose(), drop, ripped, down: !!down, out: ripped ? youOut(performance.now()) : null }),
  };
}
