// Climbing into a vent (Dec 7, Adrian: Area 18's way in, reused in Area 2's War Room). A step to its side, a hand on the grille, he rips
// it off and flings it back past him onto the floor, a look into the black, hands on the lip, a hop, and he's in on hands and knees
// (vent.js `crawlPose`), crawling off into the dark. Shared by ventin.js (the store bay) and warroom.js (`ventScene`); each draws the
// room, the camera and the black its own way. Mine, unseen: every timing and pose.
// V, the vent as you see it: x and y its middle, lip its sill, floor where you stand under it, land where the grille comes down.
import { STATES, stand } from './sniper.js';
import { crawlPose, crawlHands, mixPose } from './vent.js';
import { hero } from './climb.js';

const clamp01 = (u) => Math.max(0, Math.min(1, u));
const ease = (u) => u * u * (3 - 2 * u);
const soft = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const easeIn = (u) => u * u * u;
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const RUN_V = 195;
// Timings after his step to the vent's side (`go`): REACH a hand to the grille, RIP it, it lands (FLY), LOOK in, GRAB the lip, HOP up,
// IN (crawling, smaller as he goes deeper), the black, done.
export const T = { REACH: 260, RIP: 300, FLY: 620, LOOK: [720, 1150], GRAB: [1150, 1420], HOP: [1420, 1820], IN: [1820, 3100], BLACK: [2350, 3200], DONE: 3300 };

// From where he stood: which side he steps to (his own side), facing it, how long the step takes.
export function planClimb(x0, V, walk = 500) {
  const side = x0 >= V.x ? 1 : -1;
  const sx = V.x + side * 30;
  return { x0, sx, f: -side, go: Math.min(walk, (Math.abs(sx - x0) / RUN_V) * 1000) };
}

// The grille once it's off (t from the film's start): where it is, its turn and how flat it lies; null while it's still on the wall.
export function grilleAt(t, at, V) {
  const u = t - at.go - T.RIP;
  if (u < 0) return null;
  const k = clamp01(u / (T.FLY - T.RIP + 260));
  const dir = -at.f;
  const a = dir * 1.4 * ease(k);
  return { x: V.x + dir * (20 + 100 * k), y: V.y - 18 * Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5) + (V.land - V.y + 18) * k * k, rot: a * 0.3, flat: Math.max(0.16, Math.cos(a)) };
}
// Its shake as his hand takes it, just before the rip.
export const grilleTug = (t, at) => {
  const u = t - at.go - T.RIP;
  return u < 0 && u > -60 ? Math.sin(u) * 0.6 : 0;
};

// You at t: where, which pose, the hands, how big (deeper in the duct), how dark; `inside` once you're in the mouth.
export function climbPose(t, at, V) {
  const { x0, sx, f, go } = at;
  if (t < go) return { x: mix(x0, sx, ease(t / go)), y: V.floor, f, run: true, walkD: Math.abs(mix(x0, sx, ease(t / go)) - x0) };
  const u = t - go;
  // A point in his hands' units (forward, up from his feet), from where he stands.
  const loc = (wx, wy, x = sx, y = V.floor) => [(wx - x) * f, wy - y];
  const grab = loc(V.x - f * 16, V.y);
  const lipAt = [V.x - f * 15, V.x - f * 7];
  const rest = [[6, -24], [8, -22]];
  if (u < T.GRAB[0]) {
    // Reach, rip, fling, a look in.
    const P = { ...stand(), face: 'focus' };
    let hand = rest[1];
    if (u < T.RIP) hand = [mix(rest[1][0], grab[0], ease(u / T.REACH)), mix(rest[1][1], grab[1], ease(u / T.REACH))];
    else if (u < T.LOOK[0]) {
      const k = ease(span(u, T.RIP, T.LOOK[0] - 80));
      hand = [mix(grab[0], -10, k), mix(grab[1], -30, k)];
    } else {
      const k = ease(span(u, T.LOOK[0], T.LOOK[0] + 200));
      hand = [mix(-10, rest[1][0], k), mix(-30, rest[1][1], k)];
    }
    // A low vent (its sill under 24 over his feet): he bends to it as well as leaning.
    const low = clamp01((24 - (V.floor - V.lip)) / 16);
    const lean = ease(span(u, T.LOOK[0], T.LOOK[1])) * (1 - ease(span(u, T.LOOK[1], T.GRAB[0])));
    const Pl = low ? mixPose(P, { ...STATES.crouch[1](4), face: 'focus' }, low * 0.6 * ease(span(u, 0, T.REACH))) : P;
    return { x: sx, y: V.floor, f, P: { ...Pl, lean: (Pl.lean ?? 0) + 0.18 * lean, tilt: (Pl.tilt ?? 0) + 0.12 * lean }, reach: [rest[0], hand] };
  }
  // Hands on the lip, a hop, in on hands and knees.
  if (u < T.HOP[0]) {
    const k = ease(span(u, T.GRAB[0], T.GRAB[1]));
    const P = mixPose({ ...stand(), face: 'focus' }, { ...STATES.crouch[1](4), face: 'focus' }, k * 0.6);
    return { x: sx, y: V.floor, f, P, reach: lipAt.map((wx, i) => [mix(rest[i][0], loc(wx, V.lip)[0], k), mix(rest[i][1], loc(wx, V.lip)[1], k)]) };
  }
  // In the mouth he lies along it, hands ahead, knees behind.
  const inX = V.x - f * 6;
  if (u < T.IN[0]) {
    const k = span(u, T.HOP[0], T.HOP[1]);
    const e = soft(k);
    const x = mix(sx, inX, e);
    const y = mix(V.floor, V.lip - 1, e) - Math.sin(k * Math.PI) * 10;
    const P = mixPose({ ...STATES.crouch[1](4), face: 'focus' }, crawlPose(0), ease(span(k, 0.25, 0.9)));
    // Hands stay on the lip until he's over it, then go ahead into the crawl.
    const onLip = lipAt.map((wx) => loc(wx, V.lip, x, y));
    const h = ease(span(k, 0.5, 0.95));
    return { x, y, f, P, reach: onLip.map((p, i) => [mix(p[0], crawlHands(0)[i][0], h), mix(p[1], crawlHands(0)[i][1], h)]) };
  }
  const k = span(u, T.IN[0], T.IN[1]);
  const ph = (u - T.IN[0]) / 700;
  return { x: inX + f * 8 * k, y: V.lip - 1, f, P: crawlPose(ph % 1), reach: crawlHands(ph % 1), s: 1 - 0.32 * easeIn(k), dark: ease(span(k, 0, 0.4)), inside: true };
}

// You inside the mouth: only the hole [x0, y0, x1, y1] (as drawn) shows you, smaller about its sill as you go deeper, the duct's dark
// over you almost at once (a shape going in, not a body squeezed into a box). draw(g) draws the body.
export function inHole(g, hole, y, draw) {
  const [hx0, hy0, hx1, hy1] = hole;
  g.save();
  g.beginPath();
  g.rect(hx0, hy0, hx1 - hx0, hy1 - hy0);
  g.clip();
  g.save();
  const s = y.s ?? 1;
  const cx = (hx0 + hx1) / 2;
  g.translate(cx, hy1);
  g.scale(s, s);
  g.translate(-cx, -hy1);
  draw(g);
  g.restore();
  g.globalAlpha = 0.5 + 0.5 * y.dark;
  g.fillStyle = '#020203';
  g.fillRect(hx0, hy0, hx1 - hx0, hy1 - hy0);
  g.restore();
}

// The film's figure for a pose from climbPose (climb.js `hero`), bare-handed. st: the gear it wears (the War Room passes its own).
export const drawClimber = (g, y, now, st) => hero(g, y.x, y.y, { f: y.f, P: y.P, reach: y.reach, run: y.run, walkD: y.walkD, st }, now);
