// Area 7, Rootwater (Adrian, Nov 23): the room's rules for what only this road has. campaign.js's createRoad calls `before` ahead of each
// step (what moves under you: the logs, the pads, the rotten planks), `after` it (traps, the weir, the animals, the herd, the hornets),
// `fell` when you go back to a flag, and `camp` for what the page draws (rootwater.js). Layout in rootmap.js. Adrian's: traps hold you 2 s
// and don't restart you, logs on real ropes with real physics, animals you shoot and they fall. Every number here is mine, unseen.
import { KEY, NET_STEPS, PH, PW, SNIPER_GUN, STEPS_PER_SEC, push, rampY } from './sim.js';
import { BEASTS, CAUSEWAY, DRIVE, HOLE, LOGS, LOG_H, MEN, MIRE_Y, PADS, CLIFF3, CROC5, GREEN_CROC, GREEN_CROCS, RISE_LIP, RISE_RIM, RISE_WATER, ROT, SNARES, TRAPS, WATER, WEIR } from './rootmap.js';

const HUMAN = 0;
const secs = (s) => Math.round(s * STEPS_PER_SEC);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// The game's gravity, per step squared (sim.js GRAVITY): the logs swing on it, so a rope's length sets its time (2π√(L/g)).
const GRAV = 1.6;

// ---------- Traps ----------
// Adrian: held 2 s, no restart. You can turn and shoot (the turn is done here: a held body doesn't turn in sim.js). A man is held longer.
export const HOLD = secs(2);
const SNARE_HOLD = secs(1.5);
const MAN_HOLD = secs(4);
// Nov 23, later: 16 to 20, the drawn jaws' width now that the traps are bigger (Adrian: bigger and more noticeable).
const TRAP_REACH = 20;
// A shot along the ground springs a trap: anything passing this low over it.
const LOW = 34;

// ---------- Logs ----------
// trip: loses this much of its swing each step once let go, and settles (its floor then the bridge). ram: the same once the swingman's off.
const TRIP_DAMP = 0.006;
const RAM_DAMP = 0.02;
// Ken's net on a log: still where it is for this long, then it falls from there.
const LOG_NET = secs(4);
// A log hurts only moving faster than this (px a step); its shove grows with its speed.
const LOG_HURTS = 2.2;
const LOG_KNOCK_MAX = 18;
const LOG_AGAIN = 24;

// ---------- Pads and the rotten planks ----------
const PAD_WAIT = 10;
const PAD_SINK = 1.4;
const PAD_UNDER = 22;
const PAD_BACK = secs(3);
const ROT_WAIT = 14;
const ROT_BACK = secs(6);

// ---------- The weir ----------
const PIN_R = 9;
export const DRAIN = secs(3);

// ---------- Animals ----------
// speed: a charge, px a step. shove: what one hit gives (heavier, less). knock: what it gives you. wake: how near you before it moves.
const KIND = {
  bear: { w: 62, h: 50, speed: 4.4, shove: 3.4, knock: 18, wake: 430, rear: secs(0.9) },
  boar: { w: 44, h: 28, speed: 6.2, shove: 5.5, knock: 14, wake: 320, rear: secs(0.35) },
  caiman: { w: 100, h: 14, speed: 0, shove: 3, knock: 15, wake: 74, rear: secs(0.25) },
  jaguar: { w: 54, h: 26, speed: 6.6, shove: 5, knock: 15, wake: 46, rear: secs(0.3) },
  pig: { w: 34, h: 22, speed: 8.5, shove: 6, knock: 13, wake: 0, rear: 0 },
};
const ANIMAL_AGAIN = 30;
// After you're back at a flag they hold off this long (the safe-flag grace).
const GRACE = secs(2);
const HORN_LEAD = secs(1.2);
// st codes for the page: what each animal is doing.
export const ST = { idle: 0, rear: 1, charge: 2, stun: 3, fall: 4, gone: 5, bough: 6, drop: 7, snap: 8, flee: 9, sink: 10, netted: 11 };

export function createRoot({ game, road, me, floors, unfloor, input }) {
  const standing = (o, pl) => o.g && o.y === pl.y && o.x + PW / 2 > pl.x && o.x - PW / 2 < pl.x + pl.w;
  // The ground under x at about height y (Nov 23, third look: the Green's slopes), or null: what the animals and the herd run on.
  const surfAt = (x, y) => {
    for (const pl of floors) {
      if (x < pl.x || x > pl.x + pl.w) continue;
      const sy = pl.ramp ? rampY(pl, x) : pl.y;
      if (Math.abs(sy - y) <= 9) return sy;
    }
    return null;
  };
  // Down onto the ground: in the camp's pit nothing splashes.
  const sinks = (x) => x < HOLE[0] || x > HOLE[1];
  const shots = () => game.bullets.filter((n) => n.o === HUMAN);
  // The rifle is a beam (no bullet): its 'shot' this step, ahead of where it was fired, to where it stopped.
  const beams = () => game.fx.filter((f) => f.k === 'shot' && f.id === HUMAN && f.g === SNIPER_GUN);
  const beamHits = (b, x, y0, y1) => b.y > y0 && b.y < y1 && (x - b.x) * b.f > 0 && (b.to === undefined || (b.to - x) * b.f > 0);
  // A bullet's whole path this step (the sniper's round is fast).
  const pathHits = (n, x, y0, y1, r = 0) => x > Math.min(n.x, n.x - n.vx) - r && x < Math.max(n.x, n.x - n.vx) + r && n.y > y0 && n.y < y1;

  // ---------- The logs ----------
  const centre = (s) => [s.d.ax + s.d.len * Math.sin(s.a), s.d.ay + s.d.len * Math.cos(s.a)];
  const logs = LOGS.map((d) => {
    const s = { d, a: 0, v: 0, st: 'swing', net: 0, hit: 0, pl: { x: 0, y: 0, w: d.w, rig: true }, thumps: 0, tx: 0, ty: 0 };
    reset(s);
    return s;
  });
  function reset(s) {
    const { d } = s;
    const w = Math.sqrt(GRAV / d.len);
    s.net = 0;
    if (d.k === 'trip') Object.assign(s, { a: d.back, v: 0, st: 'held' });
    else Object.assign(s, { a: d.amp * Math.cos(d.phase), v: -d.amp * w * Math.sin(d.phase), st: 'swing' });
    place(s);
    if (s.st !== 'held' && !floors.includes(s.pl)) floors.push(s.pl);
  }
  function place(s) {
    const [cx, cy] = centre(s);
    s.pl.x = Math.round(cx - s.d.w / 2);
    s.pl.y = Math.round(cy - LOG_H / 2);
  }
  const swingman = () => game.players.find((p) => p.id === MEN.findIndex((m) => m.swing) + 1);
  const manOn = () => {
    const m = swingman();
    return !!m && m.y === MEN.find((q) => q.swing).y && m.n === 0;
  };
  function moveLogs() {
    for (const s of logs) {
      if (s.hit > 0) s.hit--;
      // Ken's net: a net reaching a log wraps it and ties it to the nearest root.
      game.nets = game.nets.filter((n) => {
        if (s.st === 'held' || s.net > 0) return true;
        const [cx, cy] = centre(s);
        if (Math.abs(n.x - cx) > s.d.w / 2 + 18 || Math.abs(n.y - cy) > LOG_H + 18) return true;
        s.net = LOG_NET;
        s.v = 0;
        game.fx.push({ k: 'snare', id: HUMAN, x: cx, y: cy, f: Math.sign(n.vx) || 1 });
        return false;
      });
      if (s.st === 'held') continue;
      const who = game.players.filter((o) => standing(o, s.pl));
      const was = [s.pl.x, s.pl.y];
      if (s.net > 0) s.net--;
      else if (s.st !== 'still') {
        // Semi-implicit Euler: a pendulum that keeps its swing exactly unless something takes it away.
        s.v += -(GRAV / s.d.len) * Math.sin(s.a);
        if (s.d.k === 'trip') s.v *= 1 - TRIP_DAMP;
        if (s.d.k === 'ram' && !manOn()) s.v *= 1 - RAM_DAMP;
        s.a += s.v;
        if ((s.d.k === 'trip' || (s.d.k === 'ram' && !manOn())) && Math.abs(s.a) < 0.012 && Math.abs(s.v) < 0.0016) Object.assign(s, { a: 0, v: 0, st: 'still' });
      }
      place(s);
      for (const o of who) {
        o.x += s.pl.x - was[0];
        o.y = s.pl.y;
      }
    }
  }
  // Moving fast, a log shoves whoever it runs into the way it's going, and harder the faster.
  function logHits() {
    for (const s of logs) {
      if (s.st === 'held' || s.st === 'still' || s.net > 0) continue;
      const speed = Math.abs(s.v) * s.d.len;
      if (speed < LOG_HURTS) continue;
      const [cx, cy] = centre(s);
      const dir = Math.sign(s.v * Math.cos(s.a)) || 1;
      for (const o of game.players) {
        if (o.i > 0 || standing(o, s.pl) || (o === me && s.hit > 0)) continue;
        if (Math.abs(o.x - cx) > s.d.w / 2 + PW / 2 - 2 || o.y < cy - LOG_H / 2 + 4 || o.y - PH > cy + LOG_H / 2) continue;
        if (o === me) s.hit = LOG_AGAIN;
        push(game, o, dir * Math.min(LOG_KNOCK_MAX, 4 + speed * 1.6), -7);
        game.fx.push({ k: 'hitbig', id: o.id, x: o.x, y: o.y - PH / 2, f: dir });
        s.thumps++;
        [s.tx, s.ty] = [o.x, o.y - PH / 2];
      }
    }
  }

  // ---------- Pads and the rotten planks ----------
  const pads = PADS.map((p) => ({ pl: { x: p.x, y: p.y, w: p.w, pad: true }, home: p.y, t: 0, gone: 0 }));
  for (const p of pads) floors.push(p.pl);
  function movePads() {
    for (const p of pads) {
      if (p.gone) {
        if (++p.gone > PAD_BACK && !game.players.some((o) => Math.abs(o.x - p.pl.x - p.pl.w / 2) < p.pl.w)) {
          Object.assign(p, { gone: 0, t: 0 });
          p.pl.y = p.home;
          floors.push(p.pl);
        }
        continue;
      }
      const who = game.players.filter((o) => standing(o, p.pl));
      p.t = who.length ? p.t + 1 : Math.max(0, p.t - 1);
      const y = p.t > PAD_WAIT ? p.pl.y + PAD_SINK : Math.max(p.home, p.pl.y - 0.6);
      p.pl.y = Math.round(y);
      for (const o of who) o.y = p.pl.y;
      if (p.pl.y - p.home > PAD_UNDER) {
        p.gone = 1;
        unfloor(p.pl);
      }
    }
  }
  const rotFloor = floors.find((pl) => pl.rot);
  let rot = 0;
  function moveRot() {
    if (!rotFloor) return;
    if (rot < 0) {
      if (--rot < -ROT_BACK && !standing(me, rotFloor)) {
        rot = 0;
        floors.push(rotFloor);
      }
      return;
    }
    rot = game.players.some((o) => standing(o, rotFloor)) ? rot + 1 : Math.max(0, rot - 1);
    if (rot > ROT_WAIT) {
      rot = -1;
      unfloor(rotFloor);
      game.fx.push({ k: 'snap', id: -1, x: rotFloor.x + rotFloor.w / 2, y: rotFloor.y + 4, f: 1 });
    }
  }

  // ---------- Traps and snares ----------
  const traps = [...TRAPS.map(([x, y]) => ({ x, y, k: 'trap', spent: 0 })), ...SNARES.map(([x, y]) => ({ x, y, k: 'snare', spent: 0 }))];
  // The trip wire.
  const trip = logs.find((s) => s.d.k === 'trip');
  function springTraps() {
    for (const t of traps) {
      if (t.spent) continue;
      // A shot along the ground, a beam, Ken's net.
      const shot = shots().find((n) => pathHits(n, t.x, t.y - LOW, t.y + 2, 10)) ?? beams().find((b) => beamHits(b, t.x, t.y - LOW, t.y + 2));
      const net = game.nets.find((n) => Math.abs(n.x - t.x) < 30 && n.y > t.y - 50 && n.y < t.y + 10);
      if (shot || net) {
        t.spent = 1;
        if (shot?.vx !== undefined) game.bullets = game.bullets.filter((n) => n !== shot);
        game.fx.push({ k: 'snap', id: -1, x: t.x, y: t.y, f: 1 });
        continue;
      }
      const o = game.players.find((p) => p.g && p.i === 0 && p.y === t.y && Math.abs(p.x - t.x) < TRAP_REACH && !(p.jw > 0));
      if (!o) continue;
      t.spent = 1;
      const hold = o === me ? (t.k === 'snare' ? SNARE_HOLD : HOLD) : MAN_HOLD;
      Object.assign(o, { jw: hold, vx: 0, ds: 0, x: t.x });
      game.fx.push({ k: 'held', id: o.id, x: t.x, y: t.y, f: t.k === 'snare' ? 2 : 1 });
    }
    // Held, you can still turn to shoot.
    if (me.jw > 0) {
      const k = input();
      if (k & KEY.LEFT) me.f = -1;
      else if (k & KEY.RIGHT) me.f = 1;
    }
    if (trip.st === 'held' && me.g && me.y === MIRE_Y && Math.abs(me.x - trip.d.wire) < 10) {
      trip.st = 'swing';
      floors.push(trip.pl);
      game.fx.push({ k: 'ropesnap', id: HUMAN, x: trip.d.wire, y: MIRE_Y - 5, f: -1 });
    }
  }

  // ---------- The weir ----------
  const pins = WEIR.pins.map(() => 1);
  let drain = 0;
  const causeway = { x: CAUSEWAY.x, y: CAUSEWAY.y, w: CAUSEWAY.w, causeway: true };
  function moveWeir() {
    if (drain > 0) {
      if (drain < DRAIN && ++drain === DRAIN) {
        floors.push(causeway);
        for (const b of beasts) if (b.d.drained) Object.assign(b, { st: ST.idle });
      }
      return;
    }
    WEIR.pins.forEach((py, i) => {
      if (!pins[i]) return;
      const shot = shots().find((n) => pathHits(n, WEIR.x, py - PIN_R, py + PIN_R, 6)) ?? beams().find((b) => beamHits(b, WEIR.x, py - PIN_R, py + PIN_R));
      if (!shot) return;
      pins[i] = 0;
      if (shot.vx !== undefined) game.bullets = game.bullets.filter((n) => n !== shot);
      game.fx.push({ k: 'snap', id: -1, x: WEIR.x, y: py, f: -1 });
    });
    if (!pins.some(Boolean)) {
      drain = 1;
      game.fx.push({ k: 'launch', id: -1, x: WEIR.x + 10, y: WATER, f: 1 });
    }
  }

  // ---------- Animals ----------
  const beasts = BEASTS.map((d) => ({ d, k: d.k, ...home(d) }));
  // `out`: shot off, fallen in, sunk: gone for good. A caiman on the causeway waits under the water until the weir's drained.
  function home(d) {
    return { x: d.x, y: d.bough ?? d.y, f: d.f, vx: 0, vy: 0, st: d.drained && drain < DRAIN ? ST.gone : d.bough ? ST.bough : ST.idle, t: 0, hits: 0, cd: 0, dir: d.f, out: false };
  }
  let grace = 0;
  let herd = [];
  let horn = 0;
  let drove = false;
  const level = (b, o) => Math.abs(o.y - b.y) < 8;
  // Shots and beams that reach it: [direction, strength].
  function shotAt(b) {
    const K = KIND[b.k];
    const top = b.y - K.h - 6;
    const n = shots().find((q) => pathHits(q, b.x, top, b.y + 2, K.w / 2));
    if (n) {
      game.bullets = game.bullets.filter((q) => q !== n);
      return [Math.sign(n.vx) || 1, 1];
    }
    const beam = beams().find((q) => (b.x - q.x) * q.f > -K.w / 2 && q.y > top && q.y < b.y + 2 && (q.to === undefined || (q.to - b.x) * q.f > -K.w / 2));
    return beam ? [beam.f, 2.2] : null;
  }
  // Walks/charges along its floor; off an edge it falls, onto a lower floor or into the water (gone).
  function fallMove(b) {
    b.vy = Math.min(b.vy + GRAV, 16);
    const was = b.y;
    b.y += b.vy;
    b.x += b.vx;
    const top = (pl) => (pl.ramp ? rampY(pl, b.x) : pl.y);
    const land = floors.find((pl) => b.x > pl.x && b.x < pl.x + pl.w && top(pl) >= was && top(pl) <= b.y);
    if (land) {
      // Shot off its bough, the jaguar runs for it; dropped on you, it comes at you; anything else lands dazed.
      Object.assign(b, { y: top(land), vy: 0, vx: 0, st: b.scared ? ST.flee : b.st === ST.drop ? ST.charge : ST.stun, t: b.scared ? 0 : 10 });
      return;
    }
    if (b.y > WATER + 10) {
      Object.assign(b, { st: ST.gone, out: true });
      if (sinks(b.x)) game.fx.push({ k: 'launch', id: -1, x: b.x, y: WATER, f: Math.sign(b.vx) || 1 });
    }
  }
  function touch(b) {
    const K = KIND[b.k];
    for (const o of game.players) {
      if (o.i > 0 || (o === me && (b.cd > 0 || grace > 0))) continue;
      if (Math.abs(o.x - b.x) > K.w / 2 + PW / 2 - 4 || o.y < b.y - K.h - 2 || o.y - PH > b.y) continue;
      const dir = b.st === ST.charge ? b.dir : Math.sign(o.x - b.x) || b.f;
      push(game, o, dir * K.knock, -7);
      game.fx.push({ k: 'hitbig', id: o.id, x: o.x, y: o.y - PH / 2, f: dir });
      if (o === me) b.cd = ANIMAL_AGAIN;
    }
  }
  function moveBeast(b) {
    const K = KIND[b.k];
    if (b.cd > 0) b.cd--;
    if (b.st === ST.gone) return;
    if (b.st === ST.fall || b.st === ST.drop || b.st === ST.flee) {
      if (b.st === ST.flee) {
        b.x += b.dir * 7;
        if (++b.t > secs(3)) Object.assign(b, { st: ST.gone, out: true });
        const sy = surfAt(b.x, b.y);
        if (sy === null) b.st = ST.fall;
        else b.y = sy;
        return;
      }
      return fallMove(b);
    }
    if (b.st === ST.sink) {
      if (++b.t > secs(0.8)) Object.assign(b, { st: ST.gone, out: true });
      return;
    }
    const hit = shotAt(b);
    if (hit) {
      const [dir, k] = hit;
      game.fx.push({ k: 'rwhit', id: -1, x: b.x, y: b.y - K.h / 2, f: dir });
      b.hits++;
      if (b.st === ST.bough) {
        Object.assign(b, { st: ST.fall, vx: dir * 3, vy: -4, scared: true, dir });
        return;
      }
      if (b.k === 'caiman' && b.hits >= 2) {
        Object.assign(b, { st: ST.sink, t: 0 });
        game.fx.push({ k: 'splash', id: -1, x: b.x, y: WATER, f: dir });
        return;
      }
      b.vx += dir * K.shove * k;
      if (b.st !== ST.charge || b.k !== 'pig') Object.assign(b, { st: ST.stun, t: b.k === 'bear' ? 7 : 12 });
    }
    // Ken's net holds it.
    const net = game.nets.find((n) => Math.abs(n.x - b.x) < K.w / 2 + 14 && n.y > b.y - K.h - 14 && n.y < b.y + 6);
    if (net && b.st !== ST.bough) {
      game.nets = game.nets.filter((n) => n !== net);
      Object.assign(b, { st: ST.netted, t: NET_STEPS * 2 });
      game.fx.push({ k: 'snare', id: HUMAN, x: b.x, y: b.y - K.h / 2, f: 1 });
    }
    if (grace > 0 && b.st !== ST.stun) return;
    b.x += b.vx;
    b.vx *= 0.84;
    if (Math.abs(b.vx) < 0.05) b.vx = 0;
    // On its bough the jaguar has no floor under it (it fell off at once before Nov 23's third look).
    const sy = b.st === ST.bough ? b.y : surfAt(b.x, b.y);
    if (sy === null) {
      Object.assign(b, { st: ST.fall, vy: 0 });
      return;
    }
    b.y = sy;
    const dx = me.x - b.x;
    if (b.st === ST.netted) {
      if (--b.t <= 0) b.st = ST.idle;
      return;
    }
    if (b.st === ST.stun) {
      if (--b.t <= 0) b.st = b.k === 'caiman' ? ST.idle : ST.rear;
      if (b.st === ST.rear) b.t = K.rear;
      return;
    }
    if (b.st === ST.bough) {
      // The jaguar: walk under its bough and it drops in front of you.
      if (me.g && me.y === b.d.y && Math.abs(dx) < K.wake + 20 && grace === 0) {
        b.dir = Math.sign(dx) || b.f;
        Object.assign(b, { st: ST.drop, vx: b.dir * 2.2, vy: -3, f: -b.dir });
        b.x = me.x + b.dir * 50;
        b.dir = -b.dir;
      }
      return;
    }
    if (b.st === ST.idle) {
      if (b.k === 'caiman') {
        if (Math.abs(dx) < K.wake && Math.abs(me.y - b.y) < 60 && b.cd === 0) Object.assign(b, { st: ST.snap, t: 0, f: Math.sign(dx) || b.f });
        return;
      }
      if (Math.abs(dx) < K.wake && level(b, me) && me.i === 0) Object.assign(b, { st: ST.rear, t: K.rear, f: Math.sign(dx) || b.f, dir: Math.sign(dx) || b.f });
      return;
    }
    if (b.st === ST.snap) {
      // The caiman's lunge: the jaws reach you on its 5th step.
      if (++b.t === 5 && Math.abs(dx) < K.wake + 16 && Math.abs(me.y - b.y) < 60 && me.i === 0) {
        push(game, me, (Math.sign(dx) || 1) * K.knock, -7);
        game.fx.push({ k: 'hitbig', id: HUMAN, x: me.x, y: me.y - PH / 2, f: Math.sign(dx) || 1 });
        b.cd = ANIMAL_AGAIN * 2;
      }
      if (b.t > secs(0.6)) b.st = ST.idle;
      return;
    }
    if (b.st === ST.rear) {
      if (--b.t <= 0) {
        b.dir = Math.sign(dx) || b.f;
        b.f = b.dir;
        b.st = ST.charge;
        b.t = 0;
      }
      return;
    }
    if (b.st === ST.charge) {
      // Straight on, it doesn't turn mid-run: off the end of its floor it goes. Well past you it stops and turns.
      b.x += b.dir * K.speed;
      b.t++;
      const cy = surfAt(b.x, b.y);
      if (cy === null) {
        Object.assign(b, { st: ST.fall, vx: b.dir * K.speed * 0.8, vy: -1 });
        return;
      }
      b.y = cy;
      if (dx * b.dir < -260 || b.t > secs(5)) Object.assign(b, { st: ST.rear, t: K.rear * 2, f: Math.sign(dx) || b.f });
      touch(b);
    }
  }
  // The drive: a horn, then the herd pours along the low way, up the camp's slopes and into its pit, once.
  function moveHerd() {
    if (!DRIVE) return;
    if (!drove && me.g && me.y === DRIVE.y && me.x > DRIVE.at && me.x < DRIVE.from - 200) {
      drove = true;
      horn = 1;
      game.fx.push({ k: 'horn', id: -1, x: DRIVE.from, y: DRIVE.y, f: -1 });
    }
    if (horn > 0 && ++horn === HORN_LEAD) for (let i = 0; i < DRIVE.n; i++) herd.push({ x: DRIVE.from + i * 46 + (i % 2) * 14, y: DRIVE.y, dir: -1, t: i * 3, gone: false });
    for (const h of herd) {
      if (h.gone) continue;
      if (h.t > 0) {
        h.t--;
        continue;
      }
      h.x += h.dir * KIND.pig.speed;
      if (h.vy !== undefined) {
        // Off the pit's lip: down out of sight.
        h.vy += GRAV;
        h.y += h.vy;
        if (h.y > WATER) h.gone = true;
        continue;
      }
      const sy = surfAt(h.x, h.y);
      if (sy === null) {
        if (sinks(h.x)) {
          h.gone = true;
          game.fx.push({ k: 'splash', id: -1, x: h.x, y: WATER, f: -1 });
        } else h.vy = 0;
        continue;
      }
      h.y = sy;
      for (const o of game.players) {
        if (o.i > 0 || Math.abs(o.x - h.x) > 24 || o.y < h.y - 26 || o.y - PH > h.y) continue;
        if (o === me && (h.cd > 0 || grace > 0)) continue;
        h.cd = 20;
        push(game, o, h.dir * KIND.pig.knock, -8);
        game.fx.push({ k: 'hitbig', id: o.id, x: o.x, y: o.y - PH / 2, f: h.dir });
      }
      if (h.cd > 0) h.cd--;
    }
    herd = herd.filter((h) => !h.gone);
  }
  // Dec 8 (Adrian: one croc, his habitat the whole platform, he roams it, "I should dodge him no matter what", he kills people, even
  // me): cliff 3 is his. He walks it end to end; anyone on it near him he turns on and comes for, then lunges; whoever he touches low (on
  // the ground or just off it) he takes: you're back at your flag, a man is gone in his jaws (the death roll, `eat`). Jump him (a jump
  // clears his reach) or dash through him. He leaves you alone in the flag's grace, and he only hunts while you're near (so the man on
  // his ground isn't taken before you come). Every number mine.
  // Dec 8, later (Adrian: the pond croc at cliff 5 "duplicate the croc we have on the 1st one and just make it smaller", roaming the whole
  // platform past the pond): `roamer` is one such croc on floor F ({ x0, x1, y }) at size s; there are two (`crocs`). The pond's croc is gone.
  // Dec 8, later (Adrian: scarier, a real run, a real kill): hunt 1.75 to 2.8; jaw: his x to the bite (cliffs.js `JAWX`); drag: how far
  // he hauls the man back before he lifts him; hide: his body's reach for shots, tail to snout.
  const CRV = { walk: 0.8, hunt: 2.8, lunge: 5.2, near: 420, strike: 120, snout: 50, hips: 72, up: 30, jaw: 29, drag: 34, tail: 110, top: 26 };
  // The kill (cliffs.js `EAT`): the man is gone down his throat at EAT_GONE (you're back at your flag then), the take is over at EAT_END.
  const MAD_RUN = 3;
  const EAT_GONE = secs(3.3);
  const EAT_END = secs(3.9);
  // spare: [id, until]: he leaves that man be while the man `until` is still up (Dec 8, later, Adrian: cliff 3's croc eats the man shot off
  // cliff 2 first; only then does the man on the right open fire on him, and he's next).
  function roamer(F, s, spare = null, at = null) {
    const R = { a: F.x0 + 70 * s, b: F.x1 - 70 * s, y: F.y };
    const V = { ...CRV };
    for (const k of ['strike', 'snout', 'hips', 'up', 'jaw', 'drag', 'tail', 'top']) V[k] = CRV[k] * s;
    // st: 0 walking, 1 hunting (running), 2 lunging, 3 resting (jaws open after a lunge or a take), 4 eating, 5 rearing up and hissing
    // at what he's seen, 6 netted (Ken's net). snap: steps since his last snap. sx: where he was when he took someone. hit: steps since a
    // shot glanced off him.
    const c = { x: at ?? (R.a + R.b) / 2, f: -1, st: 0, t: 0, eat: -1, ex: 0, id: 0, snap: 999, sx: 0, hit: 999 };
    // Each his own steady dice (the room runs locally; seeded so a test sees the same croc twice).
    let seed = Math.round(c.x * 7) % 233280;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    Object.assign(c, { lie: secs(rnd() * 14), roam: secs(2 + rnd() * 6) });
    const taken = new Set();
    const onHis = (p) => Math.abs(p.y - R.y) < 70 && p.x > F.x0 - 10 && p.x < F.x1 + 10;
    const inJaws = (p) => {
      const lo = c.f > 0 ? c.x - V.hips : c.x - V.snout;
      const hi = c.f > 0 ? c.x + V.snout : c.x + V.hips;
      return p.x + PW / 2 > lo && p.x - PW / 2 < hi && p.y > R.y - V.up && p.y <= R.y + 6;
    };
    // Shots glance off his hide (Dec 8, later, Adrian: "bullet bounces on his skin"): any round through his body is gone in sparks where
    // it struck; the rifle's beam goes on through (it pierces everything in the campaign) but still throws sparks off him.
    const hide = () => {
      const [lo, hi] = c.f > 0 ? [c.x - V.tail, c.x + V.snout] : [c.x - V.snout, c.x + V.tail];
      const glance = (x, y, f) => {
        game.fx.push({ k: 'hide', id: -1, x: Math.round(x), y: Math.round(y), f });
        c.hit = 0;
      };
      for (const n of [...game.bullets]) {
        if (n.y < R.y - V.top || n.y > R.y) continue;
        const from = n.x - n.vx;
        if (Math.max(n.x, from) < lo || Math.min(n.x, from) > hi) continue;
        game.bullets = game.bullets.filter((q) => q !== n);
        glance(n.vx > 0 ? Math.max(lo, from) : Math.min(hi, from), n.y, Math.sign(n.vx) || 1);
      }
      for (const b of beams()) if (b.y > R.y - V.top && b.y < R.y && beamHits(b, b.f > 0 ? lo : hi, R.y - V.top, R.y)) glance(b.f > 0 ? lo : hi, b.y, b.f);
    };
    const move = () => {
      if (c.eat >= 0 && c.eat < 999) c.eat++;
      if (c.snap < 999) c.snap++;
      if (c.hit < 999) c.hit++;
      hide();
      // You in his jaws: held where he took you, nothing works, nothing touches you, until you're gone (then `sunk` puts you at your flag).
      if (c.st === 4 && c.id === me.id && taken.has(me.id)) Object.assign(me, { x: c.ex, y: R.y, vx: 0, vy: 0, g: true, ds: 0, hk: Math.max(me.hk, 2), i: Math.max(me.i, 2) });
      // Dec 8 (Adrian asked for a netted croc; the rule is mine): Ken's net over him holds him 3 s like the bear, jaws bound, no take.
      if (c.st === 6) {
        if (--c.t <= 0) Object.assign(c, { st: 3, t: secs(0.4), snap: 999 });
        return;
      }
      if (c.st !== 4) {
        const [lo, hi] = c.f > 0 ? [c.x - V.tail, c.x + V.snout] : [c.x - V.snout, c.x + V.tail];
        const net = game.nets.find((n) => n.x > lo - 10 && n.x < hi + 10 && n.y > R.y - V.top - 20 && n.y < R.y + 6);
        if (net) {
          game.nets = game.nets.filter((n) => n !== net);
          Object.assign(c, { st: 6, t: NET_STEPS * 2 });
          game.fx.push({ k: 'snare', id: HUMAN, x: Math.round(c.x), y: Math.round(R.y - 12 * s), f: 1 });
          return;
        }
      }
      const awake = Math.abs(me.x - c.x) < 900;
      // Dec 8, later (Adrian: "make the croc run really fast when he is getting shot"): for 2.5 s after a round glances off him he
      // charges whoever's on his ground, however far, no rearing, no slow turn, at MAD_RUN his run (mine).
      const mad = c.hit < secs(2.5);
      const spared = spare && game.players.some((o) => o.id === spare[1]) ? spare[0] : -1;
      const prey = awake ? game.players.filter((p) => !crocs.some((k) => k.taken.has(p.id)) && p.id !== spared && onHis(p) && !(p === me && grace > 0)) : [];
      const near = prey.sort((p, q) => Math.abs(p.x - c.x) - Math.abs(q.x - c.x))[0];
      if (c.st === 4) {
        if (c.eat > EAT_END) Object.assign(c, { st: 3, t: secs(0.8) });
        return;
      }
      const x0 = c.x;
      if (c.st === 5) {
        // Up on his legs, jaws wide, hissing; then he comes. Touch him now and he still has you.
        if (--c.t <= 0) Object.assign(c, { st: 1, t: 0 });
      } else if (c.st === 3) {
        if (--c.t <= 0) c.st = near ? 1 : 0;
      } else if (c.st === 2) {
        c.x += c.f * V.lunge * (mad ? MAD_RUN : 1);
        if (--c.t <= 0 || c.x <= F.x0 + V.snout || c.x >= F.x1 - V.snout) Object.assign(c, { st: 3, t: secs(0.7), snap: 0 });
      } else if (near && (Math.abs(near.x - c.x) < V.near || mad)) {
        const d = near.x - c.x;
        // Seen from a walk: he rears and hisses first, turning as he goes up (the page turns him smoothly). Shot, he just comes.
        if (c.st === 0 && !mad) Object.assign(c, { st: 5, t: secs(0.55), f: Math.sign(d) || c.f });
        else if (mad && Math.sign(d) !== c.f && Math.abs(d) > 20) Object.assign(c, { st: 1, t: 0, f: Math.sign(d) });
        else if (Math.sign(d) !== c.f && Math.abs(d) > 20) {
          // He turns slowly (a croc on land doesn't spin): a moment before he comes the other way.
          c.st = 1;
          c.t = (c.t || secs(0.35)) - 1;
          if (c.t <= 0) Object.assign(c, { f: Math.sign(d), t: 0 });
        } else {
          Object.assign(c, { st: 1, t: 0 });
          c.x += c.f * V.hunt * (mad ? MAD_RUN : 1);
          if (Math.abs(d) < V.strike && Math.abs(near.y - R.y) < 50) Object.assign(c, { st: 2, t: secs(0.3) });
        }
      } else {
        c.st = 0;
        // Dec 8, later (Adrian: "dont make em move all the time", sometimes they stay put a long while doing nothing): a few seconds'
        // walk, then a long lie where he is (6-22 s, mine). Anyone coming near still wakes him.
        if (c.lie > 0) c.lie--;
        else {
          c.x += c.f * V.walk;
          if ((c.x <= R.a && c.f < 0) || (c.x >= R.b && c.f > 0)) c.f = -c.f;
          if (--c.roam <= 0) Object.assign(c, { lie: secs(6 + rnd() * 16), roam: secs(3 + rnd() * 7) });
        }
      }
      // A hunt or a lunge takes his snout to the floor's very edge (a man backed onto it is still his); his walk turns at R.
      c.x = clamp(c.x, F.x0 + V.snout, F.x1 - V.snout);
      // Dec 8, later: crocs sharing a floor (the Green's five) don't walk through each other: one meeting another stops, a walker turns.
      if (crocs.some((k) => k.c !== c && k.F === F && Math.abs(k.c.x - c.x) < (V.snout + V.tail + k.V.snout + k.V.tail) / 2 && Math.sign(k.c.x - c.x) === Math.sign(c.x - x0))) {
        c.x = x0;
        if (c.st === 0) c.f = -c.f;
      }
      if (c.st === 3 || c.st === 4) return;
      const p = prey.find((o) => !(o.i > 0) && inJaws(o));
      if (!p) return;
      taken.add(p.id);
      // Everyone, you too, the same way (Dec 8, later, Adrian: "make it look like he ate me"): he turns on them, strikes their legs, hauls
      // them back `drag` and swallows them where he ends up (cliffs.js plays it from `sx` to `x`).
      const f = Math.sign(p.x - c.x) || c.f;
      const to = clamp(p.x - f * (V.jaw + V.drag), R.a, R.b);
      Object.assign(c, { st: 4, eat: 0, ex: Math.round(p.x), id: p.id, snap: 0, sx: Math.round(c.x), f, x: to });
      if (p === me) Object.assign(me, { vx: 0, vy: 0, ds: 0 });
    };
    return {
      taken,
      move,
      c,
      F,
      V,
      // Gone: a man he takes at once (the page draws him in the jaws); you, once you're swallowed.
      gone: (p) => taken.has(p.id) && (p !== me || c.id !== me.id || c.eat >= EAT_GONE),
      y: R.y,
      // Where he is, for a man on his ground (campaign.js: the man on cliff 3's right fires on him).
      at: (p) => (onHis(p) && !taken.has(p.id) ? c.x : null),
      // [x, facing, state, steps into the kill, where the man stood, his id, steps since a snap, where the croc was when he struck, steps
      // since a shot glanced off him, 1 while the man he took is still in his jaws].
      camp: () => [Math.round(c.x), c.f, c.st, c.eat, c.ex, c.id, c.snap, c.sx, c.hit, +taken.has(c.id)],
    };
  }
  const right = MEN.findIndex((m) => m.after);
  const crocs = [roamer(CLIFF3, 1, right >= 0 ? [right + 1, MEN[right].after] : null), roamer(CROC5, CROC5.s), ...GREEN_CROCS.map((k) => roamer(GREEN_CROC, k.s, null, k.at))];
  return {
    // Nov 30: the Rise's river is lifted over Rootwater (rootmap.js RISE_LIFT); under its surface, inside its lip, is a fall. Its
    // surface y, or null.
    // Nov 30, later: and the last cliff's pond (water kills, as everywhere here).
    // The croc pool's take has its own water and blood (cliffs.js `takeFx`): no stock splash over it.
    quiet: (p) => crocs.some((k) => k.taken.has(p.id)),
    // The croc's x if p stands on his ground, or null.
    crocAt: (p) => crocs.reduce((x, k) => x ?? k.at(p), null),
    sunk: (p) => (p.x < RISE_LIP && p.y > RISE_WATER + 12 && p.y < RISE_RIM + 60 ? RISE_WATER : crocs.find((k) => k.gone(p))?.y ?? null),
    before() {
      moveLogs();
      movePads();
      moveRot();
    },
    after() {
      if (grace > 0) grace--;
      // Adrian, Nov 30: the swingman shot off his stand falls all the way, never onto the ground under it (sim.js `thru`).
      const sm = swingman();
      if (sm && sm.lt > 0 && !sm.g) sm.thru = 1;
      logHits();
      springTraps();
      for (const k of crocs) k.move();
      moveWeir();
      for (const b of beasts) moveBeast(b);
      moveHerd();
    },
    // Back at a flag: the traps set again, the animals still about back where they were, a moment's grace. The logs carry on as they were;
    // a settled tripwire log stays your bridge.
    fell() {
      for (const t of traps) t.spent = 0;
      for (const b of beasts) if (!b.out) Object.assign(b, home(b.d));
      grace = GRACE;
      for (const k of crocs) k.taken.delete(me.id);
      if (rot < 0) {
        rot = 0;
        if (rotFloor && !floors.includes(rotFloor)) floors.push(rotFloor);
      }
    },
    camp() {
      return {
        rw: {
          lg: logs.map((s) => [Math.round(s.a * 1000), Math.round(s.v * 1e5), s.st === 'held' ? 0 : s.st === 'still' ? 2 : 1, s.net > 0 ? 1 : 0, s.thumps, Math.round(s.tx), Math.round(s.ty)]),
          tp: traps.map((t) => t.spent),
          pd: pads.map((p) => (p.gone ? -1 : Math.round(p.pl.y - p.home))),
          rt: rot,
          wr: [...pins, drain],
          bs: beasts.map((b) => [Math.round(b.x), Math.round(b.y), b.f, b.st, b.st === ST.charge ? b.dir : 0, b.t]),
          hd: [horn, ...herd.filter((h) => !h.gone && h.t === 0).flatMap((h) => [Math.round(h.x), h.y])],
          hl: me.jw > 0 ? me.jw : 0,
          // The roaming crocs (cliffs.js draws them): cliff 3's, and the smaller one on the bank past cliff 5's pond (roamer's `camp`).
          cp: crocs[0].camp(),
          cq: crocs[1].camp(),
          cg: crocs.slice(2).map((k) => k.camp()),
        },
      };
    },
  };
}
export const swingOf = (d, a) => [d.ax + d.len * Math.sin(a), d.ay + d.len * Math.cos(a)];
export { clamp };
