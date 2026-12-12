// Area 16's rules (William's factory): the moving floors, his machines, the levers and the lockdown. campaign.js createRoad runs it; the
// page reads the same timings to draw them. Numbers mine (homemap.js).
import { BAGS, CAB, CAR_SHAPE, HIDES, L1, L2, L3, TOP_LIFT, LADLE, LASERS, LEVERS, LIFT_SPEED, LIFT_WAIT, LINES, LOCKDOWN, MOVERS, PITS, ROCK_WALLS, SAWS, SHUT_STEPS, WALLS, craneAt, ladleDrips, laserGap, lasersAt, lineDrop, lineItems } from './homemap.js';
import { PH, PW, WALL_H, WALL_W } from './sim.js';

const SAW_H = 30;
const SAW_W = 20;
const POUR_W = 18;
const POUR_TOP = 170;
const LEVER_REACH = 40;
// Behind a shut shutter for this long and the house has you.
const LOCKED_OUT = 24;
const SHUT_TALL = 228;

// Where a moving floor is at step t: out and back, held `wait` steps at each end.
export function moverAt(m, t) {
  const from = m.ax === 'x' ? m.x : m.y;
  const go = Math.abs(m.to - from) / m.speed;
  const all = (go + m.wait) * 2;
  const u = ((t % all) + all) % all;
  const k = u < m.wait ? 0 : u < m.wait + go ? (u - m.wait) / go : u < m.wait * 2 + go ? 1 : 1 - (u - m.wait * 2 - go) / go;
  const v = from + (m.to - from) * k;
  return m.ax === 'x' ? { x: v, y: m.y, k } : { x: m.x, y: v, k };
}

// A timed machine: `warn` 0..1 while it gets ready, `on` while it can hurt you.
export function cycle(d, t) {
  const u = (((t + d.at || t) % d.every) + d.every) % d.every;
  const start = d.every - d.warn - d.on;
  return { warn: u >= start && u < start + d.warn ? (u - start) / d.warn : 0, on: u >= start + d.warn, u: u - start - d.warn };
}

export const steaming = (h, t) => h.kind !== 'steam' || t % h.every < h.on;
export const hiddenAt = (x, y, t) => HIDES.some((h) => y === h.y && x > h.x && x < h.x + h.w && steaming(h, t));
// How far down shutter i is, 0..1.
export const shutAt = (s, from, t) => (from < 0 ? 0 : Math.max(0, Math.min(1, (t - from - s.at) / SHUT_STEPS)));

// Do two segments cross?
const crosses = (ax, ay, bx, by, cx, cy, dx, dy) => {
  const d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx);
  if (Math.abs(d) < 1e-9) return false;
  const u = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d;
  const v = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d;
  return u > 0 && u < 1 && v > 0 && v < 1;
};
// A storey, his car (its real outline, Nov 30) or his trolley between two points: his cameras don't see through one.
export function blocked(floors, x0, y0, x1, y1) {
  for (const p of floors) {
    if (p.mover?.look === 'car') {
      const cx = p.x + p.w / 2;
      if (CAR_SHAPE.some(([ax, ay], i) => {
        const [bx, by] = CAR_SHAPE[(i + 1) % CAR_SHAPE.length];
        return crosses(x0, y0, x1, y1, cx + ax, p.y + ay, cx + bx, p.y + by);
      })) return true;
      continue;
    }
    if (!(p.ceil || p.mover?.cover) || (p.y - y0) * (p.y - y1) >= 0) continue;
    const x = x0 + ((x1 - x0) * (p.y - y0)) / (y1 - y0);
    if (x > p.x && x < p.x + p.w) return true;
  }
  // The walls between his rooms (Nov 30), from the ceiling down to the doorway's head.
  for (const w of WALLS) {
    if ((w.x - x0) * (w.x - x1) >= 0) continue;
    const y = y0 + ((y1 - y0) * (w.x - x0)) / (x1 - x0);
    if (y > w.top && y < w.bottom) return true;
  }
  return false;
}

// Is one of his control room's relay cabinets between a camera and you (Dec 5)? Its two sides and its top.
export function behindCab(x0, y0, x1, y1) {
  return BAGS.some((b) => {
    const [l, r, t] = [b - CAB.w / 2, b + CAB.w / 2, L2 - CAB.h];
    return crosses(x0, y0, x1, y1, l, t, l, L2) || crosses(x0, y0, x1, y1, r, t, r, L2) || crosses(x0, y0, x1, y1, l, t, r, t);
  });
}
// Is one of his overhead line's items between a camera and you (Nov 30)? `t` the room's clock, `st` the shop's.
export function underLine(x0, y0, x1, y1, t, st) {
  for (const L of LINES) {
    const dy = lineDrop(L, L.shop ? st : t);
    for (const y of [L.y + dy, L.y - L.h + dy]) {
      if ((y - y0) * (y - y1) >= 0) continue;
      const x = x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
      if (x < L.x0 - 4 || x > L.x1 + 4) continue;
      if (lineItems(L, L.shop ? st : t).some((ix) => x > ix && x < ix + L.w)) return true;
    }
  }
  return false;
}

export const moverFloors = () => MOVERS.map((m) => ({ x: m.x, y: m.y, w: m.w, mover: m, ...(m.solid && { solid: true }) }));

export function createHome({ game, me, floors }) {
  const movers = floors.filter((p) => p.mover);
  // The shop runs on its own clock, so the brake can stop it.
  let st = 0;
  let brake = 0;
  let master = 0;
  let from = -1;
  let out = 0;
  let pulled = 0;
  // Losses to the laser run: every LASERS.tries widens its gaps (Adrian, Dec 5).
  let lzLost = 0;
  // His lift (Dec 5): where it is, where it's going, and the steps it holds at a floor before J works again.
  const car = movers.find((p) => p.mover.call);
  let liftY = car?.y;
  let liftTo = liftY;
  let liftWait = 0;
  // In it: on its floor, or under it on the hall's floor if you somehow got into the shaft without it.
  const inLift = () => !!car && me.g && me.x >= car.x + PW / 2 && me.x < car.x + car.w && (me.y === car.y || me.y === L1);
  const shutWalls = () => {
    game.walls = game.walls.filter((w) => !w.shut);
    // The lift's gates: shut at a floor it isn't standing at, taller than a double jump.
    if (car) for (const [n, y] of [car.mover.y, car.mover.to].entries()) {
      if (liftY === y && liftTo === y) continue;
      for (let k = 0; k < 4; k++) game.walls.push({ id: -11100 - n * 8 - k, o: -1, x: car.x - WALL_W / 2, y: y - k * WALL_H, hp: 1e9, t: 1e9, full: 1e9, riser: 1, shut: 1 });
    }
    LOCKDOWN.shutters.forEach((s, i) => {
      // Down far enough that you can't get under it.
      if (shutAt(s, from, game.tick) < 0.85) return;
      for (let k = 0; k * WALL_H < SHUT_TALL - 10; k++) game.walls.push({ id: -11000 - i * 8 - k, o: -1, x: s.x, y: LOCKDOWN.y - k * WALL_H, hp: 1e9, t: 1e9, full: 1e9, riser: 1, shut: 1 });
    });
  };
  // His rock past the new stairs (Nov 30): unseen walls, the art draws the rock.
  for (const [i, r] of ROCK_WALLS.entries()) for (let k = 0; k < r.rows; k++) game.walls.push({ id: -12100 - i * 16 - k, o: -1, x: r.x, y: r.y - k * WALL_H, hp: 1e9, t: 1e9, full: 1e9, riser: 1 });
  for (const [i, x] of BAGS.entries()) game.walls.push({ id: -12000 - i, o: -1, x: x - WALL_W / 2 + 15, y: L2, hp: 1e9, t: 1e9, full: 1e9, riser: 1, bag: 1 });

  return {
    master: () => master > 0,
    // His overhead lines between a camera and you.
    covered: (x0, y0, x1, y1) => underLine(x0, y0, x1, y1, game.tick, st) || behindCab(x0, y0, x1, y1),
    // Before the step: move the floors, and whoever stands on them.
    before() {
      if (brake > 0) brake--;
      else st++;
      if (master > 0) master--;
      if (car && liftY !== liftTo) {
        liftY += Math.max(-LIFT_SPEED, Math.min(LIFT_SPEED, liftTo - liftY));
        if (liftY === liftTo) liftWait = LIFT_WAIT;
      } else if (liftWait > 0) liftWait--;
      for (const p of movers) {
        const at = p.mover.call ? { x: p.x, y: liftY } : moverAt(p.mover, p.mover.shop ? st : game.tick);
        const on = (o) => o.g && Math.abs(o.y - p.y) < 1.5 && o.x > p.x - PW / 2 && o.x < p.x + p.w + PW / 2;
        for (const o of game.players) {
          if (!on(o)) continue;
          o.x += at.x - p.x;
          o.y = at.y;
        }
        p.x = at.x;
        p.y = at.y;
      }
      shutWalls();
    },
    // J in the lift, standing still and done waiting: it goes to the other floor.
    liftReady: () => inLift() && liftY === liftTo && liftWait === 0,
    // Standing in his lift at the balcony's end (Dec 6): J takes you up to the Workbench.
    topReady: () => me.g && me.y === L3 && me.x > TOP_LIFT.x + PW / 2 && me.x < TOP_LIFT.x + TOP_LIFT.w - PW / 2,
    ride() {
      liftTo = liftTo === car.mover.y ? car.mover.to : car.mover.y;
    },
    // J at a lever. Says whether the press was spent on one.
    at: () => LEVERS.findIndex((l) => me.g && me.y === l.y && Math.abs(me.x - l.x) < LEVER_REACH),
    pull(i) {
      const l = LEVERS[i];
      if (l.kind === 'brake') brake = l.for;
      else master = l.for;
      pulled++;
      game.fx.push({ k: 'plate', id: me.id, x: l.x, y: l.y, f: 1 });
    },
    // After the step: is anything of his on you? Returns how you were lost, or null.
    after(seen) {
      const dash = me.i > 0;
      if (from < 0 && me.g && me.y === LOCKDOWN.y && me.x > LOCKDOWN.from && me.x < LOCKDOWN.shutters[0].x) {
        from = game.tick;
        game.fx.push({ k: 'spotted', id: me.id, x: me.x, y: me.y - 120, f: 1 });
      }
      // Behind a shut one: locked out.
      const behind = LOCKDOWN.shutters.some((s) => shutAt(s, from, game.tick) >= 0.85 && me.x < s.x - 4 && me.y <= LOCKDOWN.y + 2 && me.y > LOCKDOWN.y - 200);
      out = behind ? out + 1 : 0;
      if (out > LOCKED_OUT) return 'gone';
      if (PITS.some((p) => me.x > p.x && me.x < p.x + p.w && me.y > p.y && me.y < p.y + p.h)) return 'fell';
      // His laser run (Dec 5): touch one and it has you; a vanish doesn't get you through. A dash does (Adrian, Dec 12, as with his beams).
      if (!dash && me.y > LASERS.y - LASERS.h && me.y - PH < LASERS.y && lasersAt(game.tick, laserGap(lzLost)).some((x) => Math.abs(me.x - x) < PW / 2 + 2)) {
        lzLost++;
        return 'gone';
      }
      // A dash or a fresh return passes everything through you. Vanishing doesn't: machines don't look.
      if (dash) return null;
      const feet = (y) => me.y > y - 2 && me.y - PH < y;
      for (const s of SAWS) if (cycle(s, st).on && Math.abs(me.x - s.x) < SAW_W + PW / 2 - 4 && me.y > s.y - SAW_H && feet(s.y)) return 'gone';
      // The ladle's pour (Dec 5, was two pots), and the drops off its back lip.
      const c = craneAt(LADLE, game.tick);
      if (c.k === 'pour' && Math.abs(me.x - LADLE.crane.moulds[c.m]) < POUR_W + PW / 2 - 6 && me.y > L1 - POUR_TOP && me.y - PH < L1) return 'gone';
      if (ladleDrips(LADLE, game.tick).some(([x, y]) => Math.abs(me.x - x) < PW / 2 + 2 && y > me.y - PH && y < me.y + 2)) return 'gone';
      return null;
    },
    // Back to a flag: the lockdown lifts and the shop starts again.
    reset() {
      from = -1;
      out = 0;
      brake = 0;
      master = 0;
      shutWalls();
    },
    camp: () => ({ hm: { t: game.tick, st, br: brake, ms: master, sh: from, lv: pulled, lz: lzLost, ...(car && { lf: liftY }) } }),
  };
}
