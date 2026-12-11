// Area 18's Drive Room as a road (Dec 8, later: "The Crane", Adrian's pick; campaign.js DRIVE_ROAD, layout drivemap.js, drawn by
// driveroad.js). The overhead crane: J at either pendant (control platforms A and B) takes the controls (A/D drive it, W/S the hook; you
// stand still), J lets go. Lower the hook onto the crate and it takes it; lower the crate onto something (the deck, a platform, the exit
// ledge) and it comes free. A crate left hanging on the hook is a floor: you stand on it and jump on from it (Dec 8, latest, Adrian).
// Dec 8, last (Adrian): no live cable, nothing shorts the crane. Numbers mine.
// Driven by campaign.js createRoad like storerun.js: `what`/`press` for J, `drive` with the keys before the step, `before`, `after`.
import { KEY, carrySlab } from './sim.js';
import { CASTINGS, CRANE, LOAD, PENDANTS, REACH, SUPPORTS } from './drivemap.js';
import { createSort } from './sortrun.js';

// Dec 8, latest (Adrian couldn't take a casting: 16 px from its middle was too fine for A/D): the hook takes a casting anywhere over it and
// the crane lines up on it; how deep the hook may go over the pit.
const TAKE = LOAD.w / 2 + 4;
const LOW = 500;
// Keys the room keeps for itself while you work the crane.
export const CRANE_KEYS = KEY.LEFT | KEY.RIGHT | KEY.JUMP | KEY.DOWN | KEY.DASH | KEY.SKILL | KEY.SKILL2;

export function createCrane({ game, me, floors, stepMs, crushed }) {
  // Past the exit ledge, the Sorting Line (Dec 8): its belts, levers, presses and low beams (sortrun.js).
  const sort = createSort({ game, me, floors, crushed });
  let tick = 0;
  let [cx, hy] = CRANE.start;
  // Which pendant you hold (-1: none).
  let held = -1;
  let hooked = -1;
  // The one just set down can't be taken again until the hook has gone up off it.
  let freed = -1;
  let freedY = 0;
  // Where the hook took its load: it can't be set down again until it's been lifted off (Dec 8, latest: with S held it was taken and put
  // straight back down on the next step, so Adrian could never lift one).
  let tookY = null;
  const loads = CASTINGS.map(([x, b]) => ({ x, b }));
  const lf = loads.map((l) => ({ x: l.x - LOAD.w / 2, y: l.b - LOAD.h, w: LOAD.w, drv: 1, cast: 1 }));
  floors.push(...lf);
  const moveLoad = (i, x, b) => {
    const pl = lf[i];
    const nx = Math.round(x - LOAD.w / 2);
    const ny = Math.round(b - LOAD.h);
    carrySlab(game, pl, nx - pl.x, ny - pl.y);
    Object.assign(pl, { x: nx, y: ny });
    Object.assign(loads[i], { x: nx + LOAD.w / 2, b: ny + LOAD.h });
  };
  // What a load may rest on at x: [x0, x1, top, thin]; the others' tops too.
  const rests = (skip) => [...SUPPORTS.map((s) => [s[0], s[1], s[2], !!s[3]]), ...loads.flatMap((l, i) => (i === skip ? [] : [[l.x - LOAD.w / 2, l.x + LOAD.w / 2, l.b - LOAD.h, true]]))];
  // What a box [x - half, x + half] would come down on under `b`: the highest support it overlaps, and whether it can sit there (its middle
  // over a floor, or anywhere over another casting, which it's lined up on). null over the pit.
  const below = (x, half, b, skip) => {
    let best = null;
    rests(skip).forEach((s, k) => {
      if (x + half <= s[0] + 2 || x - half >= s[1] - 2 || s[2] < b - 0.5) return;
      if (!best || s[2] < best.top) best = { top: s[2], ok: k >= SUPPORTS.length || (x >= s[0] && x <= s[1]), at: k >= SUPPORTS.length ? (s[0] + s[1]) / 2 : x };
    });
    return best;
  };
  // Would a box [x0, x1] x [t, b] run into something solid (the deck and the pier solid all the way down, a shelf or a casting 10 thick)?
  const hits = (x0, x1, t, b, skip) => rests(skip).some((s) => x1 > s[0] + 2 && x0 < s[1] - 2 && s[2] < b - 0.5 && (s[3] ? s[2] + 10 > t : true));
  const box = (x, y = hy) => (hooked >= 0 ? [x - LOAD.w / 2, x + LOAD.w / 2, y + LOAD.chain, y + LOAD.chain + LOAD.h] : [x - 10, x + 10, y - 16, y + 8]);
  const atPendant = () => (held >= 0 || !me.g ? -1 : PENDANTS.findIndex((p) => me.y === p.y && Math.abs(me.x - p.x) < REACH));
  const what = () => (held >= 0 ? 'off' : atPendant() >= 0 ? 'pend' : sort.what());
  return {
    what,
    press() {
      const w = what();
      if (w === 'pend') {
        held = atPendant();
        me.vx = 0;
        me.f = cx < me.x ? -1 : 1;
      } else if (w === 'off') held = -1;
      else if (w === 'lever') sort.press();
      return w;
    },
    holding: () => held >= 0,
    // Your keys while you hold the pendant: the crane goes, you stay.
    drive(keys) {
      if (held < 0) return;
      const dx = (keys & KEY.RIGHT ? 1 : 0) - (keys & KEY.LEFT ? 1 : 0);
      if (dx) {
        const nx = Math.max(CRANE.x0, Math.min(CRANE.x1, cx + dx * CRANE.v));
        const [x0, x1, t, b] = box(nx);
        if (!hits(x0, x1, t, b, hooked)) {
          cx = nx;
        }
      }
      if (keys & KEY.JUMP) hy = Math.max(CRANE.top, hy - CRANE.hv);
      else if (keys & KEY.DOWN) {
        if (hooked >= 0) {
          const b = hy + LOAD.chain + LOAD.h;
          const on = below(cx, LOAD.w / 2, b, hooked);
          if (on && b + CRANE.hv >= on.top) {
            // Down on something: it comes off the hook, lined up on a casting under it. Half over an edge it just stops.
            hy = on.top - LOAD.h - LOAD.chain;
            if (on.ok && tookY === null) {
              cx = on.at;
              moveLoad(hooked, cx, on.top);
              freed = hooked;
              freedY = hy;
              hooked = -1;
            }
          } else hy = Math.min(LOW, hy + CRANE.hv);
        } else {
          const ny = hy + CRANE.hv;
          const take = loads.findIndex((l, i) => Math.abs(l.x - cx) < TAKE && ny + LOAD.chain >= l.b - LOAD.h && hy + LOAD.chain <= l.b - LOAD.h + 1 && !(i === freed && hy > freedY - 16));
          if (take >= 0) {
            hooked = take;
            freed = -1;
            cx = loads[take].x;
            hy = loads[take].b - LOAD.h - LOAD.chain;
            tookY = hy;
          } else {
            const on = below(cx, 10, hy + 8, -1);
            hy = Math.min(LOW, ny, on ? on.top - 8 : LOW);
          }
        }
      }
      if (freed >= 0 && hy < freedY - 16) freed = -1;
      if (tookY !== null && hy < tookY - 8) tookY = null;
    },
    before() {
      tick++;
      sort.before();
      if (hooked >= 0) moveLoad(hooked, cx, hy + LOAD.chain + LOAD.h);
      if (held >= 0) me.vx = 0;
    },
    after() {
      sort.after();
    },
    fell() {
      held = -1;
    },
    // dk: the room's steps (the machines' clock); kr: the crane [x, hook y, held, which pendant, 0, which load]; kl: the crate
    // [x, bottom]; kj: what J does.
    camp: () => ({ ...sort.camp(), dk: tick, kr: [cx, hy, +(held >= 0), Math.max(0, held), 0, hooked], kl: loads.map((l) => [l.x, l.b]), kj: what() }),
  };
}
