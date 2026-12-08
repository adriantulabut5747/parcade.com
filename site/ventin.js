// Area 18's way out of the store bay (Dec 7, Adrian: J at the vent goes in, reusing Area 2's vent). Played over the frozen road, like
// liftup.js. On the trolley under the vent: a step to its side, a hand on the grille, he rips it off and flings it (the War Room's rip,
// warroom.js `ventScene`), it clangs down onto the dock; a look into the black; hands on the lip, a hop, and he's in on hands and knees
// (vent.js `crawlPose`), crawling off into the dark as the camera pushes into the mouth and it goes black. What comes after is still to
// talk about: client.js goes on to the next stop in the black. No words. Mine, unseen: every timing, pose, shot and sound.
import { play } from './audio.js';
import { drawVentGrille } from './hotel.js';
import { onPlane, pr } from './depth.js';
import * as WB from './workbench.js';
import { T, planClimb, grilleAt, grilleTug, climbPose, inHole, drawClimber } from './ventclimb.js';
// SEEN is where the vent is seen (where you climb in); VENT its box in the wall, for drawing it.
import { CART_TOP, GRILLE, SEEN, SEEN_LIP, VENT as PLANE, setGrilleFilm } from './storeroom.js';

const clamp01 = (u) => Math.max(0, Math.min(1, u));
const ease = (u) => u * u * (3 - 2 * u);
const soft = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const easeIn = (u) => u * u * u;
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const [GA, GB, GT, GBT] = GRILLE;
const VENT = { x: SEEN.x, y: SEEN.y, lip: SEEN_LIP, floor: CART_TOP, land: 420 - 4 };

// you: your player id; end(): called once, in the black.
export function createVentIn(you, end) {
  let start = null;
  let ended = false;
  let from = null;
  let at = null;
  const fired = new Set();
  const once = (k, when, t, fn) => {
    if (t >= when && !fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  // Where he stood when J went in; which side of the vent he steps to (the trolley's side), facing it.
  const plan = (o) => planClimb(o.x, VENT);
  // The grille: on the wall till it's ripped, then flung his way and down, turning flat, onto the dock.
  function grille(g, t) {
    if (!at) return;
    const q = grilleAt(t, at, VENT);
    if (!q) return onPlane(g, WB.VX, WB.WZ, () => drawVentGrille(g, 0, [0, 0, 0, 0], grilleTug(t, at), GRILLE));
    g.save();
    g.translate(q.x, q.y);
    g.rotate(q.rot);
    g.scale(1, q.flat);
    g.translate(-PLANE.x, -PLANE.y);
    drawVentGrille(g, 0, [0, 0, 0, 0], 0, GRILLE);
    g.restore();
  }
  const youAt = (t) => climbPose(t, at, VENT);
  return {
    escape: true,
    lift: true,
    tick(now) {
      start ??= now;
      setGrilleFilm(true);
      if (!at) return;
      const t = now - start;
      const go = at.go;
      once('grab', go + T.REACH, t, () => play('grab'));
      once('rip', go + T.RIP, t, () => (play('grab'), play('clank')));
      once('land', go + T.FLY + 260, t, () => play('clank'));
      once('lip', go + T.GRAB[1], t, () => play('grab'));
      once('in', go + T.HOP[1], t, () => play('clank'));
      if (t >= go + T.DONE && !ended) {
        ended = true;
        setGrilleFilm(false);
        end();
      }
    },
    done: () => ended,
    // Straight on, through the black.
    skip(now) {
      start = Math.min(start ?? now, now - (at?.go ?? 0) - T.DONE);
    },
    // The grille, then you: in the mouth, the wall round it drawn back over you so only the hole shows you, darkening as you go deeper.
    back(g, now) {
      if (start === null || !at) return;
      const t = now - start;
      grille(g, t);
    },
    front() {},
    leave() {},
    hero(g, o, id, now) {
      if (id !== you) return false;
      at ??= plan(o);
      if (start === null) return true;
      const t = now - start;
      const y = youAt(t);
      if (y.inside) {
        const [hx0, hy0] = pr(WB.VX, GA, GT, WB.WZ);
        const [hx1, hy1] = pr(WB.VX, GB, GBT, WB.WZ);
        inHole(g, [hx0, hy0, hx1, hy1], y, (c) => drawClimber(c, y, now));
        return true;
      }
      drawClimber(g, y, now);
      return true;
    },
    // From where play left it in close on the vent, then pushing into the mouth.
    camera(now, view, lens) {
      from ??= lens ? [lens.l + view.w / lens.z / 2, lens.t + view.h / lens.z / 2, lens.z] : [view.l + view.w / 2, view.t + view.h / 2, 1];
      if (start === null || !at) return { x: from[0], y: from[1], z: from[2], high: 1600, low: 1600, up: true };
      const t = now - start;
      const near = [VENT.x + at.f * -14, VENT.y + 8, 2.2];
      const s = soft(span(t, 0, 1100));
      const push = easeIn(span(t, at.go + T.IN[0], at.go + T.DONE));
      const z = Math.exp(mix(Math.log(from[2]), Math.log(near[2]), s)) * (1 + 1.4 * push);
      return { x: mix(mix(from[0], near[0], s), VENT.x, push), y: mix(mix(from[1], near[1], s), VENT.y, push), z, high: 1600, low: 1600, up: true };
    },
    bars(now) {
      return start === null ? 0 : ease(span(now - start, 0, 700));
    },
    over(g, now, v) {
      if (start === null || !at) return;
      const k = ease(span(now - start, at.go + T.BLACK[0], at.go + T.BLACK[1]));
      if (k <= 0) return;
      g.globalAlpha = k;
      g.fillStyle = '#000';
      g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
      g.globalAlpha = 1;
    },
    gone: () => ended,
  };
}
