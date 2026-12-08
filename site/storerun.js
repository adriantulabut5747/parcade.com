// Area 18's store bay (Dec 7, Adrian): left out of the Workbench, a trolley on wheels. J at either end takes hold of it, A and D walk it
// along (sim.js `ct`: slower, facing it, no jump), J again lets go and it stays. Climb onto it to reach the vent high in the back wall,
// the only way out; J standing on it under the vent goes in (the room's goal; client.js plays ventin.js). Numbers mine.
// Driven by campaign.js createRoad like sluicerun.js: `keys` before the step, `after` it, `fell`, `camp`. cfg is SEARCH_ROAD's `store`.
import { KEY, WALL_H, WALL_W } from './sim.js';

// How close to its end you must stand to take hold, and to the vent to climb in.
export const GRIP = 10;
export const VENT_REACH = 30;
// Holding it you stand this much further off its end than its side stops you, arms out to its push bar (Dec 7, last).
export const HOLD_GAP = 4;
// A side wall's foot sits a wall's height under the cart's top, so it stops you on the floor and never on top (sim.js moveBody).
const SIDE = WALL_W / 2;

export function createStore({ game, me, cfg, floors, PW }) {
  const top = 420 - cfg.cart.h;
  const cart = { x: cfg.cart.x, y: top, w: cfg.cart.w, cart: true };
  floors.push(cart);
  let off = null;
  let rolled = 0;
  const walls = () => {
    game.walls = game.walls.filter((w) => !w.cart);
    if (off !== null) return;
    // A wall is WALL_H tall: one pair from its top, and one from the floor when it's taller than that (Dec 7, later: 96), so nothing
    // walks or shoots under it.
    const feet = [...new Set([top + WALL_H, Math.max(top + WALL_H, 420)])];
    let i = 0;
    for (const y of feet) for (const x of [cart.x + SIDE, cart.x + cart.w - SIDE]) game.walls.push({ id: -13000 - i++, o: -1, x, y, hp: 1e9, t: 1e9, full: 1e9, riser: 1, cart: 1 });
  };
  walls();
  // Which end you're at, on the floor beside it: -1 its left, 1 its right, 0 neither.
  const end = () => {
    if (!me.g || me.y !== 420) return 0;
    if (Math.abs(me.x - (cart.x - PW / 2)) < GRIP) return -1;
    if (Math.abs(me.x - (cart.x + cart.w + PW / 2)) < GRIP) return 1;
    return 0;
  };
  const atVent = () => off === null && me.g && me.y === top && Math.abs(me.x - cfg.vent.x) < VENT_REACH && me.x > cart.x - PW / 2 && me.x < cart.x + cart.w + PW / 2;
  const let_go = () => {
    off = null;
    me.ct = 0;
    walls();
  };
  // What J does here: 'grab', 'drop', 'vent' or ''.
  const what = () => (off !== null ? 'drop' : atVent() ? 'vent' : end() ? 'grab' : '');
  return {
    what,
    // A fresh J: takes hold (facing it, your hands on its end), lets go, or answers 'vent' for the room to end the road.
    press() {
      const w = what();
      if (w === 'grab') {
        // Just off its end, so your hands land on its push bar (storeroom.js `GRIPS`).
        me.x = end() < 0 ? cart.x - PW / 2 - HOLD_GAP : cart.x + cart.w + PW / 2 + HOLD_GAP;
        me.f = me.x < cart.x ? 1 : -1;
        off = cart.x - me.x;
        me.ct = 1;
        me.vx = 0;
        walls();
      } else if (w === 'drop') let_go();
      return w;
    },
    // After the step: it goes where you walked it, held to its track; at an end of the track you stop too.
    after() {
      if (off === null) return;
      if (!me.g || me.y !== 420 || me.lives <= 0) return let_go();
      const want = me.x + off;
      const x = Math.max(cfg.track[0], Math.min(cfg.track[1], want));
      if (x !== want) {
        me.x = x - off;
        me.vx = 0;
      }
      rolled += x - cart.x;
      cart.x = x;
    },
    fell: let_go,
    // cx: its left end; ch: held (the offset from you); cr: how far it has rolled (its wheels' turn).
    camp: () => ({ cx: Math.round(cart.x * 10) / 10, ch: off, cr: Math.round(rolled) }),
    cart,
    held: () => off !== null,
  };
}
