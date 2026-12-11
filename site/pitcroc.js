// Area 8, the Kill Pit's crocs (Dec 9, Adrian: "lots of crocs below the battle area... they will eat you", the pit's death the way the
// shark is Rods' and the grinder William's): Area 7's croc (cliffs.js, his body and jaws) lying in Emman's wallow, running, and the take
// on a fall: up out of the mud under you, jaws wide, the snap, back down. Used by the pit's art (killpit.js, live), the fight's fall
// (fx.js) and Emman's entrance (perch.js). Every number mine, unseen by Adrian.
import { crocIn, crocLand, CROC_BITE, CR } from './cliffs.js';

// The pit is deep and shaded (killpit.js's light map multiplies the floor to about two thirds, cool), so his colours here are taken down
// the same way, a little less (Dec 9: at two thirds they sank into the mud): one palette, swapped in for the call (no buffer, no tint
// pass per croc). Mine.
const SUNNY = { ...CR };
const SHADED = Object.fromEntries(Object.entries(CR).map(([k, v]) => {
  const n = parseInt(v.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x, i) => Math.round(x * [0.76, 0.8, 0.84][i]));
  return [k, k === 'eye' || k === 'tooth' ? v : `rgb(${c.join(',')})`];
}));
function inPit(fn) {
  Object.assign(CR, SHADED);
  try {
    fn();
  } finally {
    Object.assign(CR, SUNNY);
  }
}

// The wallow's water over a croc's lower half: brown-green and thick, the canopy's light on it faint.
export const WALLOW = { fill: 'rgba(52,58,38,.84)', line: 'rgba(200,210,170,.28)' };
export const CROC_S = 1.35;
export const CROC_TAKE_MS = 1250;

// One croc lying in the wallow, his head at x, the water's top at PY, drawn on its plane: (px, py) where (x, PY) lands on screen and s its
// scale. o: { f facing, me a point he looks toward (else his facing), sleep, alert 0-1, bite (CROC_BITE down to 0 through a lunge), ph,
// flat 0-1: the lunge forward along the water instead of up }.
export function lyingCroc(g, px, py, s, x, PY, o, now) {
  g.save();
  g.translate(px, py);
  g.scale(s, s);
  g.translate(-x, -PY);
  const me = o.me ?? { x: x + (o.f ?? 1) };
  inPit(() => crocIn(g, x - 240, x + 240, PY, x, o.bite ?? 0, me, now + (o.ph ?? 0), -1, o.S ?? CROC_S, { ...WALLOW, sleep: o.sleep, alert: o.alert, flat: o.flat }));
  g.restore();
}

// One croc on land or in the shallows, running or walking: his skull's hinge at (x, y) (his feet's line), f his facing. o: crocLand's
// own ({ run, open, low, rear, lift, walking, dip }).
export function landCroc(g, x, y, f, ph, o, now, S = CROC_S) {
  g.save();
  g.translate(x, y);
  g.scale(f * S, S);
  inPit(() => crocLand(g, ph, now, { walking: true, ...o }));
  g.restore();
}

// The take on a fall (the fight): p 0-1 through it. He's under the mud where you fall, bursts up jaws wide, snaps shut, and goes back
// down. f: which way he faces (toward the arena's middle).
export function drawCrocTake(g, x, surface, p, now, f = 1) {
  const a = Math.min(1, p / 0.05) * (1 - Math.max(0, (p - 0.84) / 0.16));
  if (a <= 0) return;
  g.save();
  g.globalAlpha = a;
  // The snap lands where you fell: his head behind it by the jaws' reach.
  const hx = x - f * 22 * CROC_S;
  inPit(() => crocIn(g, hx - 260, hx + 260, surface, hx, Math.max(0.001, CROC_BITE * (1 - p)), { x: hx + f * 999 }, now, -1, CROC_S * 1.1, WALLOW));
  g.restore();
}
