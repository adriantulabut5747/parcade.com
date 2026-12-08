// Area 13's hunt (Nov 29, Adrian's "The Hunt"): the rules of the drains between Rods' Fishery and the cage. campaign.js's createRoad calls
// `after` each step while you walk (the `walk` phase), `sunk` for the water, `fell` on a fall, `camp` for the page. Layout in huntmap.js.
// The dogs are William's pack sent to drive you to the pump hall: they come out of a culvert behind you, run you down along the walks,
// leap the gaps, and a bite throws you (toward the water, if you're near the edge); a shot shoves one back, a second sends it into the
// water. A whistle from ahead calls them home. Every number mine, unseen.
import { PH, PW, WALL_H, WALL_W, push } from './sim.js';
import { BEATS, CULVERTS, FLAGS, RECALL2, SLUICE, WATER_Y } from './huntmap.js';

const HUMAN = 0;
// A dog runs 9 a step (you run 6.5): it catches you on a straight unless you're quicker over the gaps or shoot it.
const RUN = 9;
const BACK = 7;
const GRAV = 1.5;
const LEAP_VY = -13;
// How far a dog will leap: across a gap this wide, up a row, down two.
const REACH = 230;
const BITE_X = 24;
// The bite: thrown forward and up; then the dog stands off a moment, shaking its head, before it comes again.
const BITE_VX = 15;
const BITE_VY = -9;
const BITE_REST = 26;
// Two shots and it's off the walk, into the water; it swims a while, then it's gone.
const HP = 2;
const SHOVE = 10;
const SWIM_STEPS = 70;
const DOG_W = 30;
const DOG_H = 26;
// Flushed dogs come out one after another, this many steps apart.
const GAP = 12;
// Steps after a respawn before a dog may bite (the flag's grace, as foes hold fire).
const GRACE = 45;

export function createHunt({ game, me, floors, place, cfg }) {
  let dogs = [];
  let nextId = 1;
  // The beats you've passed (huntmap.js BEATS' bits) and the hunt's flag (-1: the road's start).
  let bits = 0;
  let flag = -1;
  let queue = [];
  let grace = 0;
  let sluiceDown = false;
  const walls = [];

  // The highest floor top under x that a dog at y can stand on (it lands on what it falls onto).
  function ground(x, y) {
    let best = null;
    for (const f of floors) {
      if (x < f.x || x > f.x + f.w) continue;
      if (f.y >= y - 4 && (best === null || f.y < best)) best = f.y;
    }
    return best;
  }
  // The floor a dog standing at (x, y) is on.
  const floorAt = (x, y) => floors.find((f) => f.y === y && x >= f.x - 2 && x <= f.x + f.w + 2) ?? null;
  // Somewhere to leap to, going dir from the end of floor f: the nearest floor ahead within reach, up a row at most.
  function leapTo(f, dir) {
    const edge = dir > 0 ? f.x + f.w : f.x;
    let best = null;
    for (const o of floors) {
      if (o === f || o.y < f.y - 80 || o.y > f.y + 160) continue;
      const near = dir > 0 ? o.x - edge : edge - (o.x + o.w);
      if (near < -4 || near > REACH) continue;
      if (!best || near < best.near) best = { o, near };
    }
    return best?.o ?? null;
  }

  function flush(beat) {
    for (let n = 0; n < beat.n; n++) queue.push({ at: n * GAP, from: beat.from });
  }
  function outOf(from) {
    // A `drop` culvert is high in the wall: the dog comes out over the walk and falls onto it.
    const d = { id: nextId++, x: from.x, y: from.y - (from.drop ? 84 : 0), vx: 0, vy: 0, f: 1, st: 'run', hp: HP, t: 0, look: 1 + (nextId % 3), g: !from.drop, home: from.x };
    dogs.push(d);
    game.fx.push({ k: 'bark', id: HUMAN, x: d.x, y: d.y, f: 1 });
  }
  function recall() {
    for (const d of dogs) if (d.st === 'run' || d.st === 'rest') Object.assign(d, { st: 'back', f: -1 });
    queue = [];
  }

  const shotAt = (d) =>
    game.bullets.find((n) => n.o === HUMAN && d.x > Math.min(n.x, n.x - n.vx) - DOG_W / 2 - 6 && d.x < Math.max(n.x, n.x - n.vx) + DOG_W / 2 + 6 && n.y > d.y - DOG_H - 6 && n.y < d.y + 4);

  function moveDog(d) {
    d.t++;
    if (d.st === 'swim') {
      d.x += d.f * 1.2;
      return d.t < SWIM_STEPS;
    }
    if (d.st === 'rest' && d.t > BITE_REST) d.st = 'run';
    // Where it wants to go: at you, or home to its culvert.
    let want = 0;
    if (d.st === 'run') want = Math.sign(me.x - d.x) || d.f;
    if (d.st === 'back') want = -1;
    if (d.g) {
      if (d.st === 'run' || d.st === 'back') {
        d.f = want;
        const sp = d.st === 'run' ? (Math.abs(me.x - d.x) < 6 ? 0 : RUN) : BACK;
        d.vx = d.f * sp;
      } else d.vx *= 0.7;
      // At its floor's end: leap the gap if there's somewhere to land, else stop at the edge.
      const f = floorAt(d.x, d.y);
      const nx = d.x + d.vx;
      if (f && (nx > f.x + f.w || nx < f.x) && d.vx !== 0) {
        const o = leapTo(f, Math.sign(d.vx));
        // A dog going home stops at the walls the sluice put down; one after you only leaps toward you.
        if (o && (d.st === 'back' || (o.x + o.w / 2 - d.x) * Math.sign(me.x - d.x) > 0)) {
          d.g = false;
          d.vy = LEAP_VY + Math.min(0, (o.y - f.y) * 0.06);
          const dist = Math.sign(d.vx) > 0 ? o.x + 20 - d.x : o.x + o.w - 20 - d.x;
          d.vx = dist / 22;
          game.fx.push({ k: 'jump', id: -1, x: d.x, y: d.y, f: d.f });
        } else d.vx = 0;
      }
    } else d.vy += GRAV;
    const was = d.y;
    d.x += d.vx;
    d.y += d.vy;
    // The sluice's walls stop it too.
    for (const w of walls) {
      if (Math.abs(d.x - w.x) < WALL_W / 2 + DOG_W / 2 && d.y > w.y - WALL_H * 4) {
        d.x = w.x + Math.sign(d.x - w.x || 1) * (WALL_W / 2 + DOG_W / 2);
        d.vx = 0;
      }
    }
    if (!d.g && d.vy >= 0) {
      const top = ground(d.x, was);
      if (top !== null && d.y >= top && was <= top + 2) {
        d.y = top;
        d.vy = 0;
        d.g = true;
      }
    }
    // Into the water: a splash, and it swims for it.
    if (d.y > WATER_Y) {
      game.fx.push({ k: 'launch', id: -1, x: d.x, y: WATER_Y, f: d.f });
      Object.assign(d, { st: 'swim', y: WATER_Y, vx: 0, vy: 0, g: true, t: 0, f: d.f || 1 });
      return true;
    }
    // Home: back into its culvert.
    if (d.st === 'back' && d.x <= d.home + 4 && d.g) {
      game.fx.push({ k: 'dogout', id: -1, x: d.x, y: d.y - 14, f: -1 });
      return false;
    }
    const shot = d.st !== 'swim' && shotAt(d);
    if (shot) {
      game.bullets = game.bullets.filter((n) => n !== shot);
      game.fx.push({ k: 'hit', id: HUMAN, x: d.x, y: d.y - DOG_H / 2, f: Math.sign(shot.vx) });
      d.hp--;
      const dir = Math.sign(shot.vx) || 1;
      Object.assign(d, { g: false, vx: dir * SHOVE * (d.hp > 0 ? 0.6 : 1.1), vy: d.hp > 0 ? -5 : -8, st: d.hp > 0 ? 'rest' : 'out', t: 0 });
    }
    // The bite: you're thrown the way it was running.
    if (d.st === 'run' && d.g && grace <= 0 && me.i === 0 && Math.abs(me.x - d.x) < BITE_X && me.y > d.y - DOG_H - 4 && me.y - PH < d.y) {
      const dir = d.f || Math.sign(me.x - d.x) || 1;
      push(game, me, dir * BITE_VX, BITE_VY);
      game.fx.push({ k: 'bite', id: HUMAN, x: me.x, y: me.y - PH / 2, f: dir });
      Object.assign(d, { st: 'rest', t: 0, vx: -dir * 3 });
    }
    return d.y < 900;
  }

  function slamSluice() {
    sluiceDown = true;
    // A column of walls the page doesn't draw (`riser`): the gate's picture is huntart.js's.
    for (let k = 0; k < 4; k++) {
      const w = { id: -9400 - k, o: -1, x: SLUICE.x, y: SLUICE.y - k * WALL_H, hp: 1e9, t: 1e9, full: 1e9, riser: 1 };
      walls.push(w);
      game.walls.push(w);
    }
    game.fx.push({ k: 'gateshut', id: HUMAN, x: SLUICE.x, y: SLUICE.y - 40, f: -1 });
  }

  return {
    // Each step of the walk.
    after() {
      if (grace > 0) grace--;
      for (const b of BEATS) {
        if (bits & b.bit || me.x < b.x) continue;
        bits |= b.bit;
        if (b.k === 'flush') flush(b);
        if (b.k === 'whistle') recall();
        if (b.k === 'sluice') slamSluice();
      }
      if (me.x > RECALL2 && dogs.some((d) => d.st === 'run' || d.st === 'rest')) recall();
      for (const q of queue) if (q.at-- <= 0) outOf(q.from);
      queue = queue.filter((q) => q.at >= 0);
      dogs = dogs.filter(moveDog);
      const next = FLAGS.findIndex((c, i) => i > flag && me.g && me.y === c.y && me.x >= c.x);
      if (next >= 0) {
        flag = next;
        game.fx.push({ k: 'flag', id: HUMAN, x: FLAGS[flag].x, y: FLAGS[flag].y, f: 1 });
      }
    },
    // Under the drains' water is a fall; the Fishery's own water is lower, and the workshop past the hall has none.
    sunk: (p) => (p.x > 930 && p.x < cfg.to && p.y > WATER_Y + 16 ? WATER_Y : null),
    // After campaign.js has put you back at the road's start: on to the hunt's flag, every dog sent off, the beats ahead of you fresh.
    fell() {
      dogs = [];
      queue = [];
      grace = GRACE;
      if (flag >= 0) place(FLAGS[flag]);
      const x = flag >= 0 ? FLAGS[flag].x : 0;
      // The sluice stays down once it's down (you're past it); beats ahead come again.
      for (const b of BEATS) if (b.x > x && b.k !== 'sluice' && b.k !== 'bark') bits &= ~b.bit;
    },
    // The cage has you: the pack is gone.
    caught() {
      dogs = [];
      queue = [];
    },
    // d: dogs [x, y, facing, state (0 run, 1 rest, 2 back, 3 out, 4 swim), look, airborne, hp, id]; b: beats passed; f: the hunt's flag.
    camp: () => ({ hu: { d: dogs.map((d) => [Math.round(d.x), Math.round(d.y), d.f, ['run', 'rest', 'back', 'out', 'swim'].indexOf(d.st), d.look, +!d.g, d.hp, d.id]), b: bits, f: flag, s: +sluiceDown } }),
    // For tests.
    state: () => ({ dogs, bits, flag, sluiceDown }),
  };
}
