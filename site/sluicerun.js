// Area 14's Sluice (Dec 5, Adrian picked "The Sluice" of my three): past gate 1 a soldier opens Harry's sluice and the water comes up
// the shaft. A `float` raft rides it, you on it; you hook up the rings, cross the gantry and stand at the wheel to shut it, and the
// water goes back down. Under the water inside `from`..`to` is a fall (for foes only up to `foes`). A fall before the wheel puts it all back; after, it stays shut.
// Driven by campaign.js createRoad like huntrun.js: `after` each step, `sunk`, `fell`, `camp`. cfg is HOOK_ROAD's `sluice`. Mine.
// st: 0 waiting, 1 rising (or standing at the cap), 2 shut and draining, 3 drained.
export const SLUICE_LOW = 490;
// Feet this far under the surface are drowned (sim.js FLOOD_OVER's way); the raft's deck stands this far over it.
const UNDER = 16;
const DECK = 10;
const WHEEL_R = 26;

export function createSluice({ game, me, cfg, rafts, defs, PW, HUMAN }) {
  let st = 0;
  let level = SLUICE_LOW;
  const floats = defs.flatMap((d, i) => (d.float ? [i] : []));
  // Each float raft sits on the water (never under its own mooring height), and whoever stands on it goes with it.
  function ride() {
    for (const i of floats) {
      const f = rafts[i];
      const y = Math.min(defs[i].y, level - DECK);
      if (y === f.y) continue;
      // Anyone at its deck who isn't on the way up, standing or not: the hook's reel holds you a moment off your feet, and a raft that
      // rose past you then would leave you under its deck.
      for (const o of game.players) if (o.y >= f.y - 1 && o.y <= f.y + 2 && !(o.vy < 0) && o.x > f.x - PW / 2 && o.x < f.x + f.w + PW / 2) o.y = y;
      f.y = y;
    }
  }
  return {
    after() {
      if (st === 0 && me.g && me.x > cfg.at && me.x < cfg.to) {
        st = 1;
        game.fx.push({ k: 'floodrise', id: HUMAN, x: me.x, y: cfg.cap, f: 1 });
      } else if (st === 1) {
        level = Math.max(cfg.cap, level - cfg.rise);
        if (me.g && me.y === cfg.wheel.y && Math.abs(me.x - cfg.wheel.x) < WHEEL_R) {
          st = 2;
          game.fx.push({ k: 'flooddrain', id: HUMAN, x: cfg.wheel.x, y: cfg.wheel.y, f: 1 });
        }
      } else if (st === 2) {
        level = Math.min(SLUICE_LOW, level + cfg.drain);
        if (level === SLUICE_LOW) st = 3;
      }
      ride();
    },
    sunk: (p) => ((st === 1 || st === 2) && p.x > cfg.from && p.x < (p === me ? cfg.to : cfg.foes) && p.y > level + UNDER ? level : null),
    // Rings in the shaft light only once you're above them enough (HOOK_ROAD `above`); the hall's (`dry`) not while the water's up.
    reach: (r) => (r.above === undefined || me.y < r.above) && !(r.dry && (st === 1 || st === 2)),
    fell() {
      if (st === 3) return;
      st = 0;
      level = SLUICE_LOW;
      for (const i of floats) rafts[i].y = defs[i].y;
    },
    camp: () => ({ sl: Math.round(level * 10) / 10, ss: st }),
    state: () => ({ st, level }),
  };
}
