// Area 11's rules (Nov 27, mockup; plan https://claude.ai/artifact/8SubNCNrhmdqpGgoiyeigF): what only The Sunken Steps and its hidden
// cave have. campaign.js's createRoad calls `after` each step, `sunk` for the water, `fell` on a fall, `camp` for the page, and asks
// `atHole` / `atSmith` for the J spots. Little ones, cracked stones, the cave-in and the flags are campaign.js's own. Layout in
// sunkmap.js. Adrian's: little ones and boulders only, the climbs, the hidden cave's way in, the smith. Every number mine, unseen.
import { H, PH, PW, WALL_H, WALL_W, push, rampY } from './sim.js';
import { WATER_Y } from './sunkmap.js';

const HUMAN = 0;
const ROCK_R = 16;
const ROCK_SPEED = 4.6;
// Down a slope a rock picks up speed (ROCK_PULL times the slope a step), up to ROCK_MAX (Nov 29). Not the big ones: their dash window is timed.
const ROCK_PULL = 0.4;
const ROCK_MAX = 9;
const ROCK_KNOCK = 13;
const HEAD_KNOCK = 17;
const GRAVITY = 1.6;
// A flat or shot little one on the water is gone for this long, then a new one comes up in its place (the hidden cave's line never
// runs out). Land ones stay flat, as everywhere.
export const RESPAWN = 120;
const HOLE_REACH = 46;
const SMITH_REACH = 70;

// cfg: road.sunk ({ rolls, head, surge, flue, hole, smith }); any of them may be missing (the hidden cave has none but the water).
export function createSunk({ game, me, floors, babies, cfg }) {
  let tick = 0;
  let rocks = [];
  // st: 0 on the statue's shoulders, 4 cracking off, 1 falling then rolling, 2 a bridge in the gap, 3 stopped for good.
  const restHead = () => ({ x: cfg.head.x, y: cfg.head.perch ?? cfg.head.y, rot: 0, st: 0, vy: 0, vx: 0, t: 0, air: 1, held: 0 });
  const head = cfg.head ? restHead() : null;
  let bridge = null;
  let surgeHit = -Infinity;
  // Steps since the last wave threw you (Infinity: not thrown): thrown into the far face, it kills.
  let swept = Infinity;
  // The flue's water: steps since you dropped in (-1: not yet), and where its surface stands.
  let flueT = -1;
  let flueY = WATER_Y;
  // The hidden cave: when you came into each `lead` roll's reach (-1: not yet), the beat hall's falling stones, and a big one's hit.
  const since = (cfg.rolls ?? []).map(() => -1);
  let stones = [];
  let crushed = false;
  // The big ones' low roof: walls blocked from below, so a jump under it bumps your head (`riser`: the page draws no wall of his).
  if (cfg.roof) {
    const { x0, x1, y, gap } = cfg.roof;
    let n = 0;
    for (let x = x0 + WALL_W / 2; x < x1; x += WALL_W) for (let k = 0; k < 3; k++) game.walls.push({ id: -9300 - n++, o: -1, x, y: y - gap - k * WALL_H, hp: 1e9, t: 1e9, full: 1e9, riser: 1 });
  }

  // The highest floor top under x that a rolling thing at y can be on (it steps down slopes, never up a face).
  function surface(x, y) {
    let best = null;
    for (const f of floors) {
      if (x < f.x || x > f.x + f.w || f.pocket) continue;
      const sy = f.ramp ? rampY(f, x) : f.y;
      if (sy >= y - 10 && (best === null || sy < best)) best = sy;
    }
    return best;
  }
  // Rolls one step: along whatever floor is under it, falling off ends.
  function roll(o, r) {
    o.x += o.vx;
    o.rot += o.vx / r;
    const s = surface(o.x, o.y);
    if (s !== null && s - o.y <= Math.max(8, o.vy + 6)) {
      o.y = s;
      o.vy = 0;
    } else {
      o.vy += GRAVITY;
      o.y += o.vy;
    }
  }
  const hits = (o, r) => me.i === 0 && Math.abs(me.x - o.x) < r + PW / 2 && me.y > o.y - r * 2 && me.y - PH < o.y;
  const shotAt = (o, r) =>
    game.bullets.find((n) => n.o === HUMAN && o.x > Math.min(n.x, n.x - n.vx) - r - 10 && o.x < Math.max(n.x, n.x - n.vx) + r + 10 && Math.abs(n.y - (o.y - r)) < r + 6);

  function moveRocks() {
    cfg.rolls.forEach((r, i) => {
      if (me.x <= r.from || me.x >= r.to) {
        // Back out of its reach, the next time in starts fresh (the big ones keep their beat).
        if (!r.big) since[i] = -1;
        return;
      }
      // `lead`: timed from when you came in, not the road's clock (the hidden cave's big ones).
      if (r.lead !== undefined) {
        if (since[i] < 0) since[i] = tick;
        const k = tick - since[i] - r.lead;
        if (k < 0 || k % r.every) return;
      } else if (tick % r.every) return;
      const R = r.r ?? ROCK_R;
      for (let n = 0; n < (r.pair ?? 1); n++) rocks.push({ x: r.x + n * (2 * R + 2), y: r.y, vx: -(r.speed ?? ROCK_SPEED), vy: 0, rot: 0, r: R, big: !!r.big });
    });
    rocks = rocks.filter((o) => {
      const R = o.r;
      const was = o.y;
      roll(o, R);
      if (!o.big && o.vy === 0) {
        const f = floors.find((q) => q.ramp && o.x >= q.x && o.x <= q.x + q.w && Math.abs(rampY(q, o.x) - o.y) < 2);
        if (f) o.vx = Math.max(-ROCK_MAX, Math.min(ROCK_MAX, o.vx + (ROCK_PULL * f.ramp) / f.w));
      }
      // Off the end into the water: a splash, and it's gone (Nov 29, Adrian).
      if (was < WATER_Y && o.y >= WATER_Y) game.fx.push({ k: 'launch', id: -1, x: o.x, y: WATER_Y, f: Math.sign(o.vx) });
      if (o.y > WATER_Y + R * 2) return false;
      // Bourbon's wall breaks one, at a shot's worth of wall (as on the old road). A big one goes straight through it.
      const wall = game.walls.find((w) => w.o >= 0 && Math.abs(o.x - w.x) < WALL_W / 2 + R && o.y > w.y - WALL_H && o.y - R * 2 < w.y);
      if (wall) {
        wall.hp = o.big ? 0 : wall.hp - 1;
        game.fx.push({ k: 'wallhit', id: HUMAN, x: wall.x + WALL_W / 2, y: o.y - R, f: -1 });
        if (!o.big) return false;
      }
      const shot = shotAt(o, R);
      if (shot) {
        game.bullets = game.bullets.filter((n) => n !== shot);
        game.fx.push({ k: 'hit', id: HUMAN, x: o.x, y: o.y - R, f: Math.sign(shot.vx) });
        if (!o.big) return false;
      }
      if (hits(o, R) && o.big) {
        crushed = true;
        game.fx.push({ k: 'hitbig', id: HUMAN, x: me.x, y: me.y - PH / 2, f: -1 });
        return false;
      }
      if (hits(o, R)) {
        push(game, me, -ROCK_KNOCK, -6);
        game.fx.push({ k: 'hit', id: HUMAN, x: o.x, y: o.y - R, f: -1 });
        return false;
      }
      return o.y < H + 40 && o.x > 0;
    });
  }

  // The statue's head: waits on its plinth, rolls after you once you're past, and stays in the gap as a bridge.
  function moveHead() {
    const c = cfg.head;
    // Nov 29 (Adrian: it sat there, obviously about to fall): it's the statue's own head, up on its shoulders. Past it, the neck
    // cracks, it tips off and drops onto the floor, then rolls after you.
    if (head.st === 0 && me.x > c.go && me.y < 440) {
      head.st = 4;
      head.t = 0;
      game.fx.push({ k: 'thud', id: HUMAN, x: head.x, y: head.y, f: 1 });
    }
    if (head.st === 4 && ++head.t >= (c.crack ?? 0)) Object.assign(head, { st: 1, vx: 1.6, vy: -3 });
    if (head.st !== 1) return;
    // His wall stops it dead (Nov 29, Adrian); it rolls on once the wall is gone.
    const wall = game.walls.find((w) => w.o >= 0 && w.x > head.x - 4 && w.x - head.x < WALL_W / 2 + c.r + c.speed && head.y > w.y - WALL_H && head.y - 2 * c.r < w.y);
    if (wall) {
      if (!head.held) game.fx.push({ k: 'wallhit', id: HUMAN, x: wall.x - WALL_W / 2, y: head.y - c.r, f: -1 });
      head.held = 1;
      return;
    }
    head.held = 0;
    if (!head.air) head.vx = c.speed;
    roll(head, c.r);
    if (head.air && head.vy === 0) {
      head.air = 0;
      game.fx.push({ k: 'boulderland', id: HUMAN, x: head.x, y: head.y, f: 1 });
    }
    if (hits(head, c.r)) {
      push(game, me, HEAD_KNOCK, -8);
      game.fx.push({ k: 'hitbig', id: HUMAN, x: me.x, y: me.y - PH / 2, f: 1 });
    }
    if (head.x > c.gap[0] && head.y > c.bridge[2] + c.r) {
      Object.assign(head, { st: 2, x: (c.gap[0] + c.gap[1]) / 2, y: c.bridge[2] + c.r * 2 - 4, vy: 0 });
      bridge = { x: c.bridge[0], y: c.bridge[2], w: c.bridge[1] - c.bridge[0], sk: true, bridge: true };
      floors.push(bridge);
      game.fx.push({ k: 'boulderland', id: HUMAN, x: head.x, y: c.bridge[2], f: 1 });
    }
    // Rolled past the gap somehow: it stops where it is.
    if (head.y > H) head.st = 3;
  }

  // The surge: the outfall spits for `warn` steps, then `count` waves `gap` apart run the low walkways. A pair can still be running when
  // the next spit starts, so the waves are worked out from this cycle and the one before. Jump them, dash through, or take the dry deck.
  function waves() {
    const s = cfg.surge;
    const out = [];
    const c = Math.floor(tick / s.every);
    for (const k of [c - 1, c]) {
      for (let n = 0; n < s.count; n++) {
        const front = s.x0 + (tick - (k * s.every + s.warn + n * s.gap)) * s.speed;
        if (front >= s.x0 && front <= s.x1 + 60) out.push({ id: k * s.count + n, front });
      }
    }
    return out;
  }
  function surge() {
    const s = cfg.surge;
    // Thrown by a wave into the far walkway's face (Nov 29, Adrian: push me into the wall and kill me).
    if (++swept < s.slamFor && me.x > s.wall - PW / 2 - 6 && me.x < s.wall + 30 && me.y > s.wallTop + 4) {
      swept = Infinity;
      crushed = true;
      game.fx.push({ k: 'hitbig', id: HUMAN, x: s.wall - PW / 2, y: me.y - PH / 2, f: 1 });
      return;
    }
    if (me.i > 0 || me.x <= s.x0 || me.x >= s.x1 || me.y > s.y + 30 || me.y <= s.y - s.h) return;
    // Each wave hits on its own, in the air too (Nov 29, Adrian: two waves, pushed twice).
    const w = waves().find((v) => v.id > surgeHit && me.x > v.front - 60 && me.x < v.front + 18);
    if (!w) return;
    surgeHit = w.id;
    swept = 0;
    me.vx = Math.max(me.vx, 0);
    push(game, me, s.knock, -s.lift);
    game.fx.push({ k: 'hit', id: HUMAN, x: me.x, y: me.y - PH / 2, f: 1 });
  }
  // The flue fills once you drop in, and stays full till a fall drains it.
  function flue() {
    const f = cfg.flue;
    if (flueT < 0 && me.x > f.x0 && me.x < f.x1) flueT = 0;
    if (flueT < 0) return;
    if (++flueT === f.warn) game.fx.push({ k: 'thud', id: HUMAN, x: me.x, y: WATER_Y, f: 1 });
    if (flueT > f.warn) flueY = Math.max(f.top, flueY - f.rate);
  }
  // The beat hall: each hole drops a stone on its own beat. It bursts where it lands, and under it or near it you're thrown back.
  function drops() {
    const d = cfg.drops;
    const back = () => {
      push(game, me, -d.knock, -7);
      game.fx.push({ k: 'hit', id: HUMAN, x: me.x, y: me.y - PH / 2, f: -1 });
    };
    if (me.x > d.from && me.x < d.to) for (const [x, at] of d.holes) if ((tick - at) % d.every === 0) stones.push({ x, y: d.y0, vy: 0 });
    stones = stones.filter((o) => {
      o.vy += GRAVITY;
      o.y = Math.min(d.floor, o.y + o.vy);
      if (hits(o, ROCK_R)) {
        back();
        return false;
      }
      if (o.y < d.floor) return true;
      game.fx.push({ k: 'boulderland', id: HUMAN, x: o.x, y: d.floor, f: 1 });
      if (me.i === 0 && Math.abs(me.x - o.x) < d.burst && me.y > d.floor - PH - 30 && me.y <= d.floor) back();
      return false;
    });
  }
  // The falling ones: a little one drops from the crack and drifts down (campaign.js lands you on it, as on any little one; `hold` keeps
  // it from walking). Flattened (st 1) it drops like a stone; the water takes it either way.
  function fallers() {
    const f = cfg.fall;
    const list = babies();
    if (me.x > f.from && me.x < f.to && tick % f.every === 0) list.push({ x: f.x, y: f.y0, home: f.x, start: -1, f: -1, st: 0, vx: 0, vy: 0, bump: 0, hold: 1, drop: 1 });
    for (let i = list.length - 1; i >= 0; i--) {
      const b = list[i];
      if (!b.drop) continue;
      if (b.st === 0) b.y += f.drift;
      else if (b.st === 1) b.y += b.vy = (b.vy ?? 0) + GRAVITY;
      if (b.y > WATER_Y + 10) list.splice(i, 1);
    }
  }
  // Loose shale: a wall of his raised there crumbles at once.
  function noWall() {
    const loose = (w) => w.o === HUMAN && cfg.nowall.some(([a, b]) => w.x > a && w.x < b);
    for (const w of game.walls) if (loose(w)) game.fx.push({ k: 'walldown', id: HUMAN, x: w.x, y: w.y - WALL_H / 2, f: 1 });
    game.walls = game.walls.filter((w) => !loose(w));
  }
  // [spitting 0/1, each wave's front...].
  const surgeState = () => (cfg.surge ? [+(tick % cfg.surge.every < cfg.surge.warn), ...waves().map((v) => Math.round(v.front))] : [0]);

  return {
    after() {
      tick++;
      if (cfg.rolls) moveRocks();
      if (head) moveHead();
      if (cfg.surge) surge();
      if (cfg.flue) flue();
      if (cfg.drops) drops();
      if (cfg.fall) fallers();
      if (cfg.nowall) noWall();
      for (const b of babies()) {
        if (!b.wade || b.st === 0) continue;
        if (++b.gone > RESPAWN) Object.assign(b, { x: b.home, y: WATER_Y, f: b.start, st: 0, vx: 0, vy: 0, bump: 0, gone: 0 });
      }
    },
    atHole: () => !!cfg.hole && me.g && me.y === cfg.hole.y && Math.abs(me.x - cfg.hole.x) < HOLE_REACH,
    atSmith: () => !!cfg.smith && me.g && me.y === cfg.smith.y && Math.abs(me.x - cfg.smith.x) < SMITH_REACH,
    // Under the water's surface is a fall (every floor is above it).
    sunk: (p) => (p.y > WATER_Y + 16 ? WATER_Y : cfg.flue && p.x > cfg.flue.x0 && p.x < cfg.flue.x1 && p.y > flueY + 16 ? Math.round(flueY) : null),
    // A big one got you: campaign.js puts you back at the flag, as a fall.
    crushed() {
      const c = crushed;
      crushed = false;
      return c;
    },
    fell() {
      rocks = [];
      stones = [];
      crushed = false;
      since.fill(-1);
      const list = babies();
      for (let i = list.length - 1; i >= 0; i--) if (list[i].drop) list.splice(i, 1);
      flueT = -1;
      flueY = WATER_Y;
      swept = Infinity;
      if (head && (head.st === 1 || head.st === 4)) Object.assign(head, restHead());
    },
    // r: rocks [x, y, turn, radius]; h: the head [x, y, turn, state]; s: the surge [spitting, fronts...]; w: the flue's surface;
    // d: the beat hall's falling stones [x, y]; t: the clock.
    camp: () => ({
      sk: {
        t: tick,
        r: rocks.map((o) => [Math.round(o.x), Math.round(o.y), Math.round(o.rot * 100) / 100, o.r]),
        // n: steps until the road's first roll lets the next one go (the pile at the top shudders first).
        ...(cfg.rolls?.[0] && !cfg.rolls[0].big && since[0] >= 0 && { n: (() => { const r = cfg.rolls[0]; const k = tick - since[0] - (r.lead ?? 0); return k < 0 ? -k : (r.every - (k % r.every)) % r.every; })() }),
        ...(stones.length && { d: stones.map((o) => [o.x, Math.round(o.y)]) }),
        ...(head ? { h: [Math.round(head.x), Math.round(head.y), Math.round(head.rot * 100) / 100, head.st, head.held] } : {}),
        s: surgeState(),
        ...(flueT >= 0 && { w: Math.round(flueY) }),
      },
    }),
  };
}
