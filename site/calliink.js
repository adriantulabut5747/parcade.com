// Calli's shadow form (Dec 9: out of inkwatch.js, so Area 13's train (trainshow.js) can show her without pulling in the cellar's film):
// her sprite baked into its own canvas and tinted near black, and her lit lenses. inkwatch.js and trainshow.js draw from here.
import { duskBody } from './dusk.js';
import { stand } from './sniper.js';
import { canvas, light } from './paint.js';

const LOOK = { color: '#c8423a', warm: false, skin: true };
// Her lenses from her feet, facing right: [x, y, half width, half height] (measured off duskBody); the head turns about HEADC.
const LENSES = [[0.6, -38.2, 3.1, 2.2], [6.4, -38.2, 2.5, 2.2]];
const HEADC = [0.5, -44];
const GLOW = '#d7f4ff';
// Her shape, drawn into its own canvas and filled flat (her sprite's colours never show): a world box round her feet at 3 px a unit.
export const SB = { x0: -26, y0: -64, w: 48, h: 72, s: 3 };
export let SIL = null;
// She doesn't breathe: one held pose.
let STILL = null;
export function bakeSil(now, f, tilt, reach) {
  if (!SIL) SIL = canvas(SB.w * SB.s, SB.h * SB.s);
  STILL ??= { ...stand(0), face: 'calm', look: 0 };
  const h = SIL.getContext('2d');
  h.setTransform(1, 0, 0, 1, 0, 0);
  h.globalCompositeOperation = 'source-over';
  h.clearRect(0, 0, SIL.width, SIL.height);
  h.setTransform(SB.s * f, 0, 0, SB.s, -SB.x0 * SB.s, -SB.y0 * SB.s);
  duskBody(h, { t: 0, skin: true, pose: { ...STILL, tilt } }, 0, 0, false, LOOK, reach, null, null);
}
// Darken her sprite to a shadow (source-atop keeps a little of its shapes: the hair's points, the coat, the brush).
export function tint(fill) {
  const h = SIL.getContext('2d');
  h.setTransform(1, 0, 0, 1, 0, 0);
  h.globalCompositeOperation = 'source-atop';
  h.fillStyle = fill;
  h.fillRect(0, 0, SIL.width, SIL.height);
  h.globalCompositeOperation = 'source-over';
}
// Her shadow form anywhere (Dec 9, Area 13's oncoming train, trainshow.js): feet at (x, y), facing left, `k` her size, `s` how far
// shown, `up` pulled up thin into the air as she goes (as at the tun); and her lenses, `e` how open.
export function calliShade(g, x, y, k, tilt, s, up = 0) {
  bakeSil(0, -1, tilt, null);
  tint('rgba(3,4,9,.85)');
  g.globalAlpha = s;
  g.drawImage(SIL, x + SB.x0 * k * (1 - 0.25 * up), y + SB.y0 * k * (1 + 0.3 * up) - 6 * up, SB.w * k * (1 - 0.25 * up), SB.h * k * (1 + 0.3 * up));
  g.globalAlpha = 1;
}
export function calliEyes(g, x, y, k, tilt, e) {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  drawLenses(g, lensAt(0, 0, -1, tilt), e);
  g.restore();
}
// Her lenses in the world: feet at (x, y), facing f, the head turned by tilt.
export function lensAt(x, y, f, tilt) {
  const c = Math.cos(tilt);
  const s = Math.sin(tilt);
  return LENSES.map(([lx, ly, w, h]) => {
    const dx = lx - HEADC[0];
    const dy = ly - HEADC[1];
    return [x + f * (HEADC[0] + dx * c - dy * s), y + HEADC[1] + dx * s + dy * c, w, h];
  });
}
export function drawLenses(g, L, e) {
  if (e <= 0.01) return;
  g.globalAlpha = e;
  g.fillStyle = GLOW;
  for (const [x, y, w, h] of L) {
    g.beginPath();
    g.roundRect(x - w, y - h, w * 2, h * 2, h * 0.95);
    g.fill();
  }
  g.globalAlpha = 1;
  for (const [x, y] of L) light(g, '200,232,255', x, y, 7, 0.4 * e);
}
