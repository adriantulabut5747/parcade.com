// The Storm Keep's weather in Mae and Kalpe's fight (Dec 15, the user's pick "Storm Keep": the game's first rain; "Yes, all three": still
// the fight where they both die, floors that break, in PvP once 2.5D). Campaign only: in PvP the storm is only weather (stormkeep.js).
//
// Lightning finds the keep's tall points. A mast crackles gold for 1.5 s (the tell: get off that roof), then the bolt throws anyone on
// that roof away from the mast. It comes oftener as they lose hearts. Once they've lost half their hearts between them, the next bolt
// takes the crown: it crackles like any other, then the strike breaks it off the keep and it's gone for the rest of the fight.
// Every number here is mine.
import { MAPS, STEPS_PER_SEC, STORM_CROWN, STORM_KEEP, push, usePlatforms } from './sim.js';

const sec = (s) => Math.round(s * STEPS_PER_SEC);
const FLOORS = MAPS[STORM_KEEP].platforms;
// The masts a bolt can find: the crown's finial, each turret's ridge, and the keep's second roof once the crown is gone. `pl` is the
// floor the bolt throws people off; `x` the mast (screen x), `top` its tip.
const mid = (i) => FLOORS[i].x + FLOORS[i].w / 2;
export const KEEP_MASTS = [
  { pl: STORM_CROWN, x: mid(STORM_CROWN), top: 120 },
  { pl: 4, x: mid(4), top: FLOORS[4].y - 4 },
  { pl: 6, x: mid(6), top: FLOORS[6].y - 4 },
  { pl: 5, x: mid(5), top: FLOORS[5].y - 4 },
];
export const SPARK = sec(1.5);
// How long the bolt shows, and how long the broken crown's pieces fall (stormkeep.js draws both from these).
export const BOLT = sec(0.5);
export const CRASH = sec(1.6);
const FIRST = sec(6);
// Seconds between strikes: 8 at the start, a second less for every two hearts they've lost, never under 5.
const gap = (lost) => sec(Math.max(5, 8 - Math.floor(lost / 2)));
// Half their hearts between them (4 each: 4 of 8).
export const BREAK_LOST = 4;
// The throw: away from the mast and up (sim.js push weighs it like any hit).
const THROW_X = 13;
const THROW_Y = -17;
// Who's "on" a roof: standing or just over it, within its ends.
const onRoof = (p, pl) => p.x > pl.x - 10 && p.x < pl.x + pl.w + 10 && p.y <= pl.y + 2 && p.y > pl.y - 90;

// `lost()` counts the hearts they've lost so far. Returns step() for the fight's steps and camp() for the page.
export function keepStorm(game, lost) {
  let t = 0;
  let next = FIRST;
  // The mast crackling (index into KEEP_MASTS) and when it started; the last bolt and when it struck.
  let spark = null;
  let bolt = null;
  // When the crown broke (-1 whole), and the turn through the turrets.
  let broke = -1;
  let turn = 0;
  const floors = () => usePlatforms((game.plat = FLOORS.filter((_, i) => i !== STORM_CROWN || broke < 0)));
  const pick = () => {
    if (broke < 0 && lost() >= BREAK_LOST) return 0;
    // Whole: the crown, then a turret, the crown, the other turret. Broken: the turrets and the keep's roof in turn.
    const order = broke < 0 ? [0, 1, 0, 2] : [1, 3, 2, 3];
    return order[turn++ % order.length];
  };
  return {
    step() {
      t++;
      if (!spark && t >= next) {
        spark = { m: pick(), at: t };
        const m = KEEP_MASTS[spark.m];
        game.fx.push({ k: 'keepspark', id: -1, x: m.x, y: m.top, f: 1 });
      }
      if (spark && t - spark.at >= SPARK) {
        const m = KEEP_MASTS[spark.m];
        const pl = FLOORS[m.pl];
        for (const p of game.players) {
          if (p.lives <= 0 || p.i > 0 || !onRoof(p, pl)) continue;
          const dir = Math.sign(p.x - m.x) || (p.f > 0 ? 1 : -1);
          push(game, p, dir * THROW_X, THROW_Y, undefined, 0);
        }
        game.fx.push({ k: 'keepbolt', id: -1, x: m.x, y: m.top, f: m.pl === STORM_CROWN && lost() >= BREAK_LOST ? 2 : 1 });
        bolt = { m: spark.m, at: t };
        if (m.pl === STORM_CROWN && broke < 0 && lost() >= BREAK_LOST) {
          broke = t;
          floors();
          game.fx.push({ k: 'keepbreak', id: -1, x: pl.x + pl.w / 2, y: pl.y, f: 1 });
        }
        spark = null;
        next = t + gap(lost());
      }
      // Once it's half their hearts, the crown's bolt comes soon whatever the clock says.
      if (!spark && broke < 0 && lost() >= BREAK_LOST) next = Math.min(next, t + sec(1));
    },
    broken: () => broke >= 0,
    // sp: [mast, steps since the crackle began]; bo: [mast, steps since the bolt]; br: steps since the crown broke (-1 whole).
    camp: () => ({ sp: spark ? [spark.m, t - spark.at] : null, bo: bolt && t - bolt.at < STEPS_PER_SEC * 3 ? [bolt.m, t - bolt.at] : null, br: broke < 0 ? -1 : Math.min(t - broke, 9999) }),
  };
}
