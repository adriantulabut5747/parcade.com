// The lens on top of a film (Dec 6, Adrian: "film grain, vignette, lighting… make it feel like a movie, just don't overdo it"):
// a colour grade, a vignette and film grain, drawn last in a film's `over`, under the bars. All baked once; per frame it's three
// full-screen draws at most, no gradients made, no filters. Any film can use it (docs/cutscenes.md "The lens"). Numbers mine.
import { PHONE } from './film.js';

const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

// Grain: four frames of soft mid-grey speckle, drawn with 'overlay' so it lifts and darkens about the picture's own tones.
const GRAIN_N = 4;
const GRAIN_S = 192;
let grain = null;
function bakeGrain() {
  grain = [];
  for (let f = 0; f < GRAIN_N; f++) {
    const c = mk(GRAIN_S, GRAIN_S);
    const g = c.getContext('2d');
    const im = g.createImageData(GRAIN_S, GRAIN_S);
    let s = 1234567 + f * 7919;
    for (let i = 0; i < im.data.length; i += 4) {
      s = (s * 16807) % 2147483647;
      const r = s / 2147483647;
      // Most pixels near mid-grey, a few further out: fine grain, not snow.
      const v = 128 + (r - 0.5) * (r < 0.08 || r > 0.92 ? 120 : 46);
      im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
      im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    grain.push(c);
  }
}
// a: strength (0.05-0.09 reads as film; past 0.12 it's noise). It changes at 24 a second, like a projector.
export function drawGrain(g, v, now, a = 0.07) {
  if (a <= 0) return;
  if (!grain) bakeGrain();
  const f = Math.floor(now / 42);
  const img = grain[f % GRAIN_N];
  // Each frame's tile shifted, so the pattern never sits still; tiles 1.5 world units a pixel.
  const s = GRAIN_S * 1.5;
  const ox = ((f * 73) % GRAIN_S) * 1.5;
  const oy = ((f * 151) % GRAIN_S) * 1.5;
  g.save();
  g.globalCompositeOperation = 'overlay';
  g.globalAlpha = a * (PHONE ? 0.6 : 1);
  for (let y = v.t - oy; y < v.t + v.h; y += s) for (let x = v.l - ox; x < v.l + v.w; x += s) g.drawImage(img, x, y, s, s);
  g.restore();
}

// Vignette: the corners pulled down, an oval clear in the middle; one baked sprite stretched to the view.
let vig = null;
function bakeVig() {
  vig = mk(320, 180);
  const g = vig.getContext('2d');
  const d = g.createRadialGradient(160, 90, 50, 160, 90, 200);
  d.addColorStop(0, 'rgba(0,0,0,0)');
  d.addColorStop(0.5, 'rgba(0,0,0,.12)');
  d.addColorStop(0.8, 'rgba(0,0,0,.42)');
  d.addColorStop(1, 'rgba(0,0,0,.72)');
  g.fillStyle = d;
  g.fillRect(0, 0, 320, 180);
}
export function drawVignette(g, v, a = 1) {
  if (a <= 0) return;
  if (!vig) bakeVig();
  g.save();
  g.globalAlpha = a;
  g.drawImage(vig, v.l, v.t, v.w, v.h);
  g.restore();
}

// Grade: the whole picture multiplied toward a colour (a cool night, a warm interior). a 0-1 blends it in.
export function drawGrade(g, v, color = '#d8e0f0', a = 1) {
  if (a <= 0) return;
  g.save();
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = a;
  g.fillStyle = color;
  g.fillRect(v.l - 2, v.t - 2, v.w + 4, v.h + 4);
  g.restore();
}

// All three in their order, for a film's `over`.
export function drawLens(g, v, now, { grade = '#d8e0f0', gradeA = 1, vignette = 1, grain = 0.07 } = {}) {
  drawGrade(g, v, grade, gradeA);
  drawVignette(g, v, vignette);
  drawGrain(g, v, now, grain);
}
