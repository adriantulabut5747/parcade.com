// Area 9's way out of the Kill Pit (Nov 26, Adrian: Bourbon lets you out. His line and tower are gone; the pit's earth comes up as a
// stair, using the battlefield's own floors, and something at the top makes you feel a creature did it: "The Watcher", his pick of three,
// really creepy). Two earth columns come up out of the trench floor beside the right pillar (mossmap.js `PIT_STAIR`), painted as the
// pit's own pillars (killpit.js `bakeStair`); with the middle bank, the right stage and the right pillar under them they make a stair to
// the right lip. The Watcher, the figure at its head, was removed Nov 26 (Adrian: "it looks so bad"). Nov 26, later (Adrian): no more
// rising and no film (hush.js unhooked): one column, always up, the jump out of the pit.
// Shapes, colours and numbers mine, unseen by Adrian.
import { PIT_STAIR } from './mossmap.js';
import { bakeStair, TRENCH } from './killpit.js';
import { JUNGLE as J } from './rootwater.js';
import { seeded } from './paint.js';

const { rgb, blend } = J;
// The torn earth round a column's foot (the pit's own beds).
const MUD = { dark: [44, 32, 22], earth: [86, 62, 42], clay: [116, 84, 56], lite: [150, 116, 80] };

// rise: each column 0 (under the floor) to 1 (up); jx: its shudder sideways while it grinds up. film: the film drives it.
export const STAIR = { rise: PIT_STAIR.map(() => 1), jx: PIT_STAIR.map(() => 0), film: false };
// The road's start: everything up.
export function resetStair() {
  STAIR.rise = PIT_STAIR.map(() => 1);
  STAIR.jx = PIT_STAIR.map(() => 0);
  STAIR.film = false;
}

// ---------- The stair ----------
let baked = null;
// The columns, risen as far as `rise` says, cut off where the trench floor crosses their front; a ring of torn earth round each foot.
function drawColumns(g, q) {
  const bq = Math.min(q, 1.5);
  if (baked?.q !== bq) baked = { q: bq, cols: bakeStair(bq) };
  baked.cols.forEach((c, i) => {
    const r = STAIR.rise[i];
    if (r <= 0.001) return;
    const [x0, x1, y] = PIT_STAIR[i];
    const dy = (1 - r) * (TRENCH - y + 40);
    g.save();
    g.beginPath();
    g.rect(c.l - 10, c.t - 200, c.w + 20, c.foot - (c.t - 200));
    g.clip();
    g.drawImage(c.c, c.l + STAIR.jx[i], c.t + dy, c.w, c.h);
    g.restore();
    // Earth heaped round its foot, so it never meets the trench floor on a line.
    const rr = seeded(900 + i);
    const w = x1 - x0;
    J.ell(g, 'rgba(10,6,3,.55)', (x0 + x1) / 2, c.foot + 2, w * 0.62, 5);
    for (let k = 0; k < 11; k++) {
      const x = x0 - 10 + rr() * (w + 20);
      const s = 2.5 + rr() * 4 * Math.min(1, r * 3);
      J.ell(g, rgb(blend(MUD.earth, MUD.clay, rr())), x, c.foot + 1 + rr() * 4, s, s * 0.55);
      J.ell(g, rgb(MUD.lite, 0.4), x - s * 0.2, c.foot + rr() * 4 - s * 0.2, s * 0.5, s * 0.22);
    }
  });
}

// What the road draws (killpit.js PIT_ROAD.stair): the columns, behind the land. q: the page's quality.
export function stairDrawer(q) {
  return (g, eye, now, front) => {
    if (!front && eye.l < PIT_STAIR.at(-1)[1] + 80 && eye.l + eye.w > PIT_STAIR[0][0] - 80) drawColumns(g, q());
  };
}
