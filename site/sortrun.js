// Area 18's Sorting Line (Dec 8; layout drivemap.js, drawn by sortart.js): the rules of the belts, the lever, the presses, the low beam and
// belt 3's crates. Run by driverun.js's createCrane, which hands J and the step's before/after to it. Mine, unseen: every rule and number.
import { PH, PW, carrySlab } from './sim.js';
import { BELTS, BELT_V, CRATES, GAP_SHRED, HANG_W, LEVERS, LEVER_R, LOWS, LOW_GAP, LOW_H, LOW_W, PRESSES, PRESS_W, crateH, pressDown } from './drivemap.js';

const PARK = 5000;

export function createSort({ game, me, floors, crushed }) {
  // Which levers are thrown (each flips its belts).
  const thrown = LEVERS.map(() => false);
  let tick = 0;
  let wasX = me.x;
  // Belts and landings are `solid`: Down never drops you through one onto the next (that would skip a belt).
  const bf = BELTS.map(([x0, x1, y]) => ({ x: x0, y, w: x1 - x0, drv: 1, solid: 1 }));
  floors.push(...bf);
  const dirOf = (i) => BELTS[i][3] * (BELTS[i][4] >= 0 && thrown[BELTS[i][4]] ? -1 : 1);
  const atLever = () => (me.g ? LEVERS.findIndex(([x, y]) => me.y === y && Math.abs(me.x - x) < LEVER_R) : -1);
  // Belt 3's crates: a fixed pool, each a floor (its top) parked far below while it's off the belt. x its middle, b its bottom, vy its fall
  // off the belt's near end.
  const crates = Array.from({ length: CRATES.n }, () => ({ on: false, x: 0, b: PARK, k: 0, vy: 0, fl: { x: 0, y: PARK, w: CRATES.w, drv: 1 } }));
  floors.push(...crates.map((c) => c.fl));
  const BELT3 = BELTS[BELTS.length - 1];
  let next = 20;
  let made = 0;
  const place = (c, x, b) => {
    const nx = x - CRATES.w / 2;
    const ny = b - crateH(c.k);
    carrySlab(game, c.fl, nx - c.fl.x, ny - c.fl.y);
    Object.assign(c.fl, { x: nx, y: ny });
    c.x = x;
    c.b = b;
  };
  return {
    what: () => (atLever() >= 0 ? 'lever' : ''),
    press() {
      const i = atLever();
      if (i < 0) return;
      // Its clank is the page's (sortart.js), off the thrown levers in camp.
      thrown[i] = !thrown[i];
    },
    before() {
      tick++;
      wasX = me.x;
      // A new crate out of the feed, on its own beat.
      if (tick >= next) {
        const c = crates.find((o) => !o.on);
        if (c) {
          c.on = true;
          c.k = CRATES.kinds[made % CRATES.kinds.length];
          c.vy = 0;
          c.fl.y = PARK;
          place(c, CRATES.x, CRATES.y);
        }
        next = tick + CRATES.gaps[made % CRATES.gaps.length];
        made++;
      }
      // Each rides the belt at you; past its near end it falls into the grinder.
      for (const c of crates) {
        if (!c.on) continue;
        if (c.x - CRATES.w / 2 > BELT3[0] && c.b === BELT3[2]) place(c, c.x - BELT_V, c.b);
        else {
          c.vy = Math.min(14, c.vy + 1.2);
          place(c, c.x - BELT_V * 0.6, c.b + c.vy);
          if (c.b > BELT3[2] + 260) {
            c.on = false;
            c.fl.y = PARK;
          }
        }
      }
      // The belt under you carries you.
      if (!me.g) return;
      const i = BELTS.findIndex(([x0, x1, y]) => me.y === y && me.x > x0 && me.x < x1);
      if (i >= 0) me.x += dirOf(i) * BELT_V;
    },
    after() {
      // A low beam is a wall to anyone not dashing: its girder, and its hanger over it. Back to the side you came from.
      for (const [x, y] of LOWS) {
        if (me.i > 0 || me.y - PH >= y - LOW_GAP || me.y < y - 160) continue;
        const half = me.y > y - LOW_GAP - LOW_H ? LOW_W : HANG_W;
        const reach = half + PW / 2;
        if (Math.abs(me.x - x) >= reach) continue;
        const side = wasX !== x ? Math.sign(wasX - x) : -me.f;
        me.x = x + side * reach;
        me.vx = 0;
      }
      // A press coming down on you.
      for (const p of PRESSES) {
        const d = pressDown(p, tick);
        if (d < 0.6 || Math.abs(me.x - p[0]) >= PRESS_W + PW / 2) continue;
        const bottom = p[1] - (1 - d) * p[4];
        if (me.y > bottom - 8 && me.y - PH < bottom && me.y <= p[1]) return crushed('press', [p[0], p[1]]);
      }
      // Through belt 2's gap into the grinder under it (Dec 9: its take, as any grinder's).
      if (me.x > GAP_SHRED.x0 && me.x < GAP_SHRED.x1 && me.y > GAP_SHRED.y - 10 && me.y < GAP_SHRED.y + 60) return crushed('grind', [me.x, GAP_SHRED.y]);
      // A crate running into you (not one you stand on; a dash passes through).
      if (me.i > 0) return;
      for (const c of crates) {
        if (!c.on) continue;
        const top = c.b - crateH(c.k);
        if (me.g && Math.abs(me.y - top) < 0.5) continue;
        if (Math.abs(me.x - c.x) < (CRATES.w + PW) / 2 - 3 && me.y > top + 4 && me.y - PH < c.b) return crushed();
      }
    },
    fell() {},
    // dt: the line's clock (steps); dv: each belt's way now; dl: the levers thrown; dc: belt 3's crates [x, bottom, tall].
    camp: () => ({ dt: tick, dv: BELTS.map((_, i) => dirOf(i)), dl: thrown.map(Number), dc: crates.filter((c) => c.on).map((c) => [Math.round(c.x), Math.round(c.b), c.k]) }),
  };
}
