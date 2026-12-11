// Area 18's way out of the store bay. Dec 8 (Adrian: the vent and its crawl too like Area 2's; he loves the slide): a coal door, not a
// vent. Played over the frozen road, like liftup.js. On the trolley under it: a step to its side, the heel of his hand knocks the drop
// latch up, the flap falls in on its hinge and clangs on the chute's iron, a breath of coal dust, the fire's glow far down inside;
// hands on the sill, a vault up into the mouth, crouched there a beat looking down it, and the chute takes him: gone down out of sight
// with the scrape. The camera pushes into the mouth and it goes black; the ride (ductrun.js) comes out of the black. No words.
// Mine, unseen: every timing, pose, shot and sound.
import { play } from './audio.js';
import { STATES, stand } from './sniper.js';
import { mixPose } from './vent.js';
import { onPlane, pr } from './depth.js';
import * as WB from './workbench.js';
import { planClimb, inHole, drawClimber } from './ventclimb.js';
// SEEN is where the door is seen (where you climb in); GRILLE its box on the wall, for drawing it.
import { CART_TOP, GRILLE, SEEN, SEEN_LIP, drawCoalDoor, setGrilleFilm } from './storeroom.js';

const clamp01 = (u) => Math.max(0, Math.min(1, u));
const ease = (u) => u * u * (3 - 2 * u);
const soft = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const easeIn = (u) => u * u * u;
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const [GA, GB, GT, GBT] = GRILLE;
const VENT = { x: SEEN.x, y: SEEN.y, lip: SEEN_LIP, floor: CART_TOP };
// After his step to its side (`go`): a hand to the LATCH, the door FALLs open and CLANGs, he LOOKs in, GRABs the sill, VAULTs up, is
// crouched in the mouth (PERCH), DROPs down it, the black, done.
const T = { LATCH: [0, 280], FALL: [300, 620], LOOK: [760, 1250], GRAB: [1250, 1500], VAULT: [1500, 1900], PERCH: [1900, 2350], DROP: [2350, 2700], BLACK: [2450, 3050], DONE: 3150 };
const ST = (name, i) => STATES[name][1](i);

// The flap's swing in (0 shut, PI / 2 flat in the chute), u ms after `go`: it drops like a weight, rings off the iron and settles.
function doorAngle(u) {
  if (u < T.FALL[0]) return u > T.LATCH[1] ? 0.04 : 0;
  const k = span(u, T.FALL[0], T.FALL[1]);
  if (k < 1) return (Math.PI / 2) * k * k;
  const b = u - T.FALL[1];
  return Math.PI / 2 - 0.3 * Math.abs(Math.sin(b / 75)) * Math.exp(-b / 110);
}

// You at u ms after `go`: where, the pose, the hands; inside the mouth: how far down (`sink`), how small (`s`), how dark.
function youAt(t, at) {
  const { x0, sx, f, go } = at;
  if (t < go) return { x: mix(x0, sx, ease(t / go)), y: VENT.floor, f, run: true, walkD: Math.abs(mix(x0, sx, ease(t / go)) - x0) };
  const u = t - go;
  const loc = (wx, wy, x = sx, y = VENT.floor) => [(wx - x) * f, wy - y];
  const rest = [[6, -24], [8, -22]];
  const latch = loc(VENT.x - f * 4, VENT.y - (VENT.lip - VENT.y) - 2);
  const lipAt = [VENT.x - f * 18, VENT.x - f * 8];
  const P0 = { ...stand(), face: 'focus' };
  if (u < T.GRAB[0]) {
    // The heel of his hand up to the latch and a knock; the hand back as the door drops past; a lean to look down in.
    let hand = rest[1];
    if (u < T.LATCH[1]) hand = [mix(rest[1][0], latch[0], ease(u / T.LATCH[1])), mix(rest[1][1], latch[1], ease(u / T.LATCH[1]))];
    else {
      const k = ease(span(u, T.LATCH[1], T.LATCH[1] + 220));
      hand = [mix(latch[0], rest[1][0], k), mix(latch[1] - 4, rest[1][1], k)];
    }
    // A flinch back as it drops past his chest, then the lean in.
    const flinch = Math.sin(Math.PI * span(u, T.FALL[0] + 120, T.FALL[1] + 120)) * 0.12;
    const lean = ease(span(u, T.LOOK[0], T.LOOK[1] - 150)) * (1 - ease(span(u, T.LOOK[1], T.GRAB[0])));
    return { x: sx, y: VENT.floor, f, P: { ...P0, lean: -flinch + 0.2 * lean, tilt: 0.16 * lean }, reach: [rest[0], hand] };
  }
  if (u < T.VAULT[0]) {
    const k = ease(span(u, T.GRAB[0], T.GRAB[1]));
    const P = mixPose(P0, { ...ST('crouch', 4), face: 'focus' }, k * 0.6);
    return { x: sx, y: VENT.floor, f, P, reach: lipAt.map((wx, i) => [mix(rest[i][0], loc(wx, VENT.lip)[0], k), mix(rest[i][1], loc(wx, VENT.lip)[1], k)]) };
  }
  // The vault: up on his hands and over the sill, landing crouched in the mouth, facing down it.
  const inX = VENT.x - f * 4;
  const low = { ...ST('crouch', 0), face: 'focus' };
  if (u < T.VAULT[1]) {
    const k = span(u, T.VAULT[0], T.VAULT[1]);
    const e = soft(k);
    const x = mix(sx, inX, e);
    const y = mix(VENT.floor, VENT.lip, e) - Math.sin(k * Math.PI) * 12;
    const P = mixPose({ ...ST('crouch', 4), face: 'focus' }, low, ease(span(k, 0.2, 0.9)));
    const onLip = lipAt.map((wx) => loc(wx, VENT.lip, x, y));
    const h = ease(span(k, 0.55, 1));
    const knees = [[10, -14], [13, -12]];
    return { x, y, f, P, reach: onLip.map((p, i) => [mix(p[0], knees[i][0], h), mix(p[1], knees[i][1], h)]), inside: k > 0.6, s: 1, sink: 0, dark: 0 };
  }
  // Crouched on the sill a beat, looking down it; then he sits back and it takes him, down out of sight.
  const lean = 0.25 * ease(span(u, T.PERCH[0], T.PERCH[0] + 250));
  const d = easeIn(span(u, T.DROP[0], T.DROP[1]));
  const sat = ease(span(u, T.DROP[0], T.DROP[0] + 120));
  const P = { ...low, lean: (low.lean ?? 0) + lean - 0.5 * sat, tilt: 0.2 * ease(span(u, T.PERCH[0], T.PERCH[1])) };
  return { x: inX, y: VENT.lip, f, P, reach: [[10, -14], [13, -12]], inside: true, s: 1 - 0.1 * d, sink: 44 * d, dark: 0.15 + 0.6 * d };
}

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
  // Where he stood when J went in; which side of the door he steps to (the trolley's side), facing it.
  const plan = (o) => planClimb(o.x, VENT);
  return {
    escape: true,
    lift: true,
    tick(now) {
      start ??= now;
      setGrilleFilm(true);
      if (!at) return;
      const t = now - start;
      const go = at.go;
      once('latch', go + T.LATCH[1], t, () => play('clank'));
      once('clang', go + T.FALL[1], t, () => (play('clank'), play('thud')));
      once('lip', go + T.GRAB[1], t, () => play('grab'));
      once('in', go + T.VAULT[1], t, () => play('cloth'));
      once('go', go + T.DROP[0], t, () => (play('scrape'), play('swoosh')));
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
    // The door on its hinge, the fire's glow far down inside once it's open, the dust it breathes out.
    back(g, now) {
      if (start === null || !at) return onPlane(g, WB.VX, WB.WZ, () => drawCoalDoor(g, 0));
      const u = now - start - at.go;
      onPlane(g, WB.VX, WB.WZ, () => {
        const open = span(u, T.FALL[0], T.FALL[1]);
        if (open > 0) {
          const f = 0.7 + 0.2 * Math.sin(now / 95) + 0.1 * Math.sin(now / 41);
          g.fillStyle = `rgba(255,120,50,${(0.22 * open * f).toFixed(3)})`;
          g.fillRect(GA + 6, GBT - 9, GB - GA - 12, 6);
          g.fillStyle = `rgba(255,170,90,${(0.12 * open * f).toFixed(3)})`;
          g.fillRect(GA + 14, GBT - 7, GB - GA - 28, 2.5);
        }
        drawCoalDoor(g, doorAngle(u));
        // The breath of dust off the clang: a soft grey cloud out of the mouth, rising and thinning.
        const k = span(u, T.FALL[1] - 40, T.FALL[1] + 700);
        if (k > 0 && k < 1) {
          g.fillStyle = `rgba(52,48,44,${(0.35 * (1 - k)).toFixed(3)})`;
          g.beginPath();
          g.ellipse((GA + GB) / 2, GBT - 6 - 16 * k, (GB - GA) * (0.45 + 0.5 * k), 7 + 14 * k, 0, 0, Math.PI * 2);
          g.fill();
        }
      });
    },
    front() {},
    leave() {},
    hero(g, o, id, now) {
      if (id !== you) return false;
      at ??= plan(o);
      if (start === null) return true;
      const y = youAt(now - start, at);
      if (y.inside) {
        const [hx0, hy0] = pr(WB.VX, GA, GT, WB.WZ);
        const [hx1, hy1] = pr(WB.VX, GB, GBT, WB.WZ);
        // Clipped to the mouth: once he's in, only the hole shows him, and he sinks out of it down the chute.
        inHole(g, [hx0, hy0, hx1, hy1 + 3], y, (c) => drawClimber(c, { ...y, y: y.y + y.sink }, now));
        return true;
      }
      drawClimber(g, y, now);
      return true;
    },
    // From where play left it in close on the door, then pushing into the mouth after him.
    camera(now, view, lens) {
      from ??= lens ? [lens.l + view.w / lens.z / 2, lens.t + view.h / lens.z / 2, lens.z] : [view.l + view.w / 2, view.t + view.h / 2, 1];
      if (start === null || !at) return { x: from[0], y: from[1], z: from[2], high: 1600, low: 1600, up: true };
      const t = now - start;
      const near = [VENT.x + at.f * -14, VENT.y + 8, 2.2];
      const s = soft(span(t, 0, 1100));
      const push = easeIn(span(t, at.go + T.PERCH[1] - 100, at.go + T.DONE));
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
