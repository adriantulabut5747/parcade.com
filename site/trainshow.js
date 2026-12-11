// Area 13's train ride, things to watch while you run (Dec 9, Adrian: "walking on the roof being chased without something new is so
// boring"; his picks of my pitches: the long shadows, a few bats, and Calli on the oncoming train as in the cellar, "she levitates and just
// scares, nothing happens, the ink does its thing"). Mine, unseen: every number, shape and timing below.
//  - Long shadows: removed Dec 10 (Adrian: the fast-moving shadows, gone).
//  - Bats: four, off the crown ahead about 9 s into the ride, down over the cars past you and away behind.
//  - Calli: her shadow form (inkwatch.js) shows in the oncoming train's headlamp, floating over the far line a little ahead of you; it runs
//    under her feet, each window that passes under her goes black with ink and runs, her lenses open, one blink, and she's pulled up into
//    the air and gone as its last car passes. No words, no harm.
import { ROOF, CEIL, ONCOMING } from './clockmap.js';
import { FAR_BED, FS, oncomingLen } from './freight.js';
import { play } from './audio.js';
import { calliShade, calliEyes } from './calliink.js';

const clamp = (u) => Math.max(0, Math.min(1, u));
const smooth = (u) => {
  const v = clamp(u);
  return v * v * (3 - 2 * v);
};
const INKC = '#040304';

// (Dec 10, Adrian: the long shadows that slid past gone.)

// ---------- The bats ----------
// When (steps after you land); each bat's delay (s), drop, pace (world px/s, against the run), size.
const BAT_AT = 270;
const BATS = [
  [0, 0, 560, 1],
  [0.18, 22, 610, 0.85],
  [0.42, -14, 530, 1.1],
  [0.7, 30, 650, 0.9],
];
let BAT = null;
// `rt` steps since you landed (between steps too), `meX` you.
export function drawBats(g, rt, meX, now) {
  if (rt < BAT_AT) {
    BAT = null;
    return;
  }
  BAT ??= { x0: meX + 640, sq: 0 };
  const s = (rt - BAT_AT) / 30;
  if (s > 4) return;
  if (BAT.sq === 0 && s > 0.1) (BAT.sq = 1), play('bat');
  if (BAT.sq === 1 && s > 0.85) (BAT.sq = 2), play('bat');
  g.fillStyle = INKC;
  BATS.forEach(([dl, dy, v, k], i) => {
    const tt = s - dl;
    if (tt <= 0) return;
    const x = BAT.x0 + 46 * i - v * tt;
    // Down out of the crown, then along over the cars, weaving.
    const y = CEIL + 50 + dy + (ROOF - 140 - CEIL - 50) * smooth(tt / 1.1) + 9 * Math.sin(tt * 6 + i * 2);
    const a = Math.sin(now / 42 + i * 2.1);
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.beginPath();
    g.ellipse(0, 0, 3.4, 2.6, 0, 0, Math.PI * 2);
    g.fill();
    for (const m of [1, -1]) {
      g.beginPath();
      g.moveTo(0, -0.5);
      g.lineTo(4 * m, -2 - 3 * a);
      g.lineTo(9 * m, -3 - 6 * a);
      g.lineTo(13 * m, -1 - 8 * a);
      g.lineTo(10 * m, 1 - 4.5 * a);
      g.lineTo(8 * m, 0.4 - 3 * a);
      g.lineTo(6 * m, 1.6 - 2.2 * a);
      g.lineTo(3.5 * m, 0.6 - 0.8 * a);
      g.lineTo(2 * m, 2);
      g.closePath();
      g.fill();
    }
    // Ears.
    g.beginPath();
    g.moveTo(-1.8, -2);
    g.lineTo(-1.2, -4.2);
    g.lineTo(-0.3, -2.2);
    g.lineTo(0.6, -4.2);
    g.lineTo(1.4, -2);
    g.fill();
    g.restore();
  });
}

// ---------- Calli over the oncoming train ----------
// Her depth between the two lines; how far ahead of you she shows; the far train's roof and window band (world y).
const CK = 0.85;
const AHEAD = 200;
const FAR_ROOF = FAR_BED - 134 * FS;
const WIN = [FAR_BED - 106 * FS, FAR_BED - 80 * FS];
const CAL = { key: null, hx: null, said: 0 };
function calli(ck, nose, meX) {
  const key = ck.rn[6];
  if (CAL.key !== key) Object.assign(CAL, { key, hx: null, said: 0 });
  if (CAL.hx === null) {
    if (nose - meX > 1100) return null;
    CAL.hx = meX + AHEAD;
  }
  const hx = CAL.hx;
  const d = nose - hx;
  const tail = nose + oncomingLen() * FS;
  const out = smooth((hx - tail + 40) / 220);
  const s = smooth((900 - d) / 400) * (1 - out);
  // The lenses: open as the engine reaches her, one blink midway down the train, shut before she goes.
  const blink = Math.max(0, 1 - Math.abs(hx - nose - 820) / 50);
  const e = smooth((360 - d) / 260) * (1 - blink) * (1 - smooth((hx - tail + 160) / 110));
  return { hx, d, s, e, out, lift: 18 * smooth((900 - d) / 1600), tilt: 0.13 * smooth((160 - d) / 700) };
}
const h2 = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
// The world pass, after the oncoming train (before ours): the ink in its windows, then her. `nose` its engine's nose now.
export function calliTrain(g, ck, nose, meX, now) {
  const c = calli(ck, nose, meX);
  if (!c) return;
  const { hx, s, out } = c;
  if (CAL.said === 0 && s > 0.05) (CAL.said = 1), play('whisper');
  if (CAL.said === 1 && c.e > 0.3) (CAL.said = 2), play('glint');
  if (CAL.said === 2 && out > 0.05) (CAL.said = 3), play('vanish');
  // Every window gone under her: black, its ink running down the side below, longer the further it's carried off.
  if (CAL.said > 0) {
    g.fillStyle = INKC;
    for (let k = 0; k < ONCOMING.n; k++) {
      const cx = nose + (ONCOMING.eng + ONCOMING.gap + k * (ONCOMING.car + ONCOMING.gap)) * FS;
      const a = cx + 16 * FS;
      const b = Math.min(cx + 328 * FS, hx);
      if (b <= a) continue;
      g.fillRect(a, WIN[0], b - a, WIN[1] - WIN[0]);
      for (let i = 0; i < 9; i++) {
        const x = a + (14 + i * 34 + h2(k, i) * 14) * FS;
        if (x > b) break;
        const L = Math.min(10 + 8 * h2(i, k), (hx - x) * 0.045 + 1);
        const w = 1.2 + h2(k + 3, i);
        g.fillRect(x - w / 2, WIN[1] - 1, w, L);
        g.beginPath();
        g.arc(x, WIN[1] - 1 + L, w * 0.75, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  if (s <= 0.01) return;
  const fy = FAR_ROOF - 10 - c.lift + 1.5 * Math.sin(now / 520);
  // The ink off her hem, pulled down to the roof running under her and dragged off with it.
  g.strokeStyle = INKC;
  g.lineCap = 'round';
  g.globalAlpha = s;
  for (let i = 0; i < 3; i++) {
    const wob = 3 * Math.sin(now / 160 + i * 2);
    g.lineWidth = 2.2 - i * 0.5;
    g.beginPath();
    g.moveTo(hx - 4 + i * 4, fy + 4);
    g.quadraticCurveTo(hx - 2 + i * 3 + wob, FAR_ROOF - 6, hx - 26 - i * 16, FAR_ROOF);
    g.stroke();
  }
  g.globalAlpha = 1;
  calliShade(g, hx, fy, CK, c.tilt, s, out);
}
// The over pass: her lenses, lit over the light.
export function calliTrainEyes(g, ck, nose, meX, now) {
  const c = calli(ck, nose, meX);
  if (!c || c.e <= 0.01) return;
  calliEyes(g, c.hx, FAR_ROOF - 10 - c.lift + 1.5 * Math.sin(now / 520), CK, c.tilt, c.e);
}
// Where the oncoming train's windows are inked from (its windows' light is left off them), or null.
export const calliInkX = (ck) => (CAL.key === ck?.rn?.[6] && CAL.said > 0 ? CAL.hx : null);
