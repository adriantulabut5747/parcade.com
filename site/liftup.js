// Area 16's end (Dec 6, Adrian: his door becomes a lift, you ride it up, and Area 17 opens on it arriving in the same dark; no words).
// J in the car at the balcony's end: the gate snaps shut by itself, a clank, the motor, and the car starts up. The camera closes on it
// and rides up with it; the balcony drops away through the bars; the car goes up into the dark under the roof and the shaft goes black.
// Then client.js starts Area 17, whose film ("The Smoke", entrance.js) opens in that black. Over the frozen room, like the depot call.
// Mine, unseen: every timing, shot and sound.
import { play, setBeds } from './audio.js';
import { sprite, stamp, stampHero } from './heroes.js';
import { CAR, carRopes, carShaft, drawCar } from './worklift.js';
import { L3, TOP_LIFT } from './homemap.js';
import { topLift } from './homeart.js';

const clamp01 = (u) => Math.max(0, Math.min(1, u));
const ease = (u) => u * u * (3 - 2 * u);
const soft = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
// GATE: it folds shut; RISE: the car goes up (easing in like a winding drum), RISE_D in all; BLACK: the shaft's dark.
const T = { BARS: 700, GATE: [250, 750], MOTOR: 1000, RISE: [1300, 5600], BLACK: [3900, 5300], DONE: 5600 };
const RISE_D = 560;
// The roof over the balcony (homeart.js ROOF), and the shaft's top: past the roof the shaft runs on up through the rock, black.
const ROOF = L3 - 260;
const SHAFT_TOP = ROOF - 760;

const carGlow = () =>
  sprite('wlglow', [-110, -110, 220, 220], (g) => {
    const f = g.createRadialGradient(0, 0, 4, 0, 0, 108);
    f.addColorStop(0, 'rgba(255,214,150,.75)');
    f.addColorStop(0.4, 'rgba(255,190,120,.22)');
    f.addColorStop(1, 'rgba(255,170,100,0)');
    g.fillStyle = f;
    g.fillRect(-110, -110, 220, 220);
  });
// you: your player id; end(): called once, black, to start Area 17.
export function createLiftUp(you, end) {
  let start = null;
  let ended = false;
  let from = null;
  const fired = new Set();
  const once = (k, when, t, fn) => {
    if (t >= when && !fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  const x = TOP_LIFT.x;
  const rise = (t) => RISE_D * Math.pow(span(t, ...T.RISE), 1.6);
  return {
    escape: true,
    lift: true,
    tick(now) {
      start ??= now;
      topLift.hide = true;
      const t = now - start;
      once('gate', T.GATE[0], t, () => play('mesh'));
      once('shut', T.GATE[1], t, () => play('clank'));
      once('motor', T.MOTOR, t, () => play('liftgo'));
      // Dec 9 (Adrian: "add a elevator sound"): the lift's run under the whole ride, on into "The Smoke" (entrance.js keeps it).
      setBeds({ elevator: t >= T.MOTOR + 300 ? 1 : 0 });
      once('chain', T.RISE[0] + 200, t, () => play('chain'));
      if (t >= T.DONE && !ended) {
        ended = true;
        topLift.hide = false;
        end();
      }
    },
    done: () => ended,
    // Straight on to Area 17, through the black.
    skip(now) {
      start = Math.min(start ?? now, now - T.DONE);
    },
    back() {},
    // The car's roof lamp, after the room's light: it goes up with the car, warm on you and the gate.
    front(g, now) {
      if (start === null) return;
      const y = L3 - rise(now - start);
      g.save();
      g.beginPath();
      // Inside the hall it spills round the car; up in the rock only inside the shaft.
      g.rect(x - 80, ROOF, CAR.w + 160, L3 + 60 - ROOF);
      g.rect(x - 10, SHAFT_TOP, CAR.w + 20, ROOF - SHAFT_TOP);
      g.clip();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.55;
      stamp(g, carGlow(), x + CAR.w / 2, y - CAR.h + 30);
      g.restore();
    },
    leave() {},
    // You ride in the car: it's drawn round you, its gate over you, clipped at the roof as it goes up into it.
    hero(g, o, id, now) {
      if (id !== you) return false;
      if (start === null) return false;
      const t = now - start;
      const y = L3 - rise(t);
      // The shaft on up through the rock over the roof: black, its guides running on.
      g.fillStyle = '#030304';
      g.fillRect(x - 10, SHAFT_TOP, CAR.w + 20, ROOF - SHAFT_TOP + 2);
      g.save();
      g.beginPath();
      g.rect(x - 60, SHAFT_TOP, CAR.w + 120, L3 + 40 - SHAFT_TOP);
      g.clip();
      carShaft(g, x, SHAFT_TOP, L3);
      carRopes(g, x, y, SHAFT_TOP);
      drawCar(g, x, y, 1 - ease(span(t, ...T.GATE)), () => stampHero(g, { ...o, alpha: 1, x: o.x, y: o.y - rise(t), vx: 0, label: '' }));
      g.restore();
      return true;
    },
    // From where play left it to the car, then up with it.
    camera(now, view, lens) {
      from ??= lens ? [lens.l + view.w / lens.z / 2, lens.t + view.h / lens.z / 2, lens.z] : [view.l + view.w / 2, view.t + view.h / 2, 1];
      if (start === null) return { x: from[0], y: from[1], z: from[2], high: 1600, low: 1600, up: true };
      const t = now - start;
      const near = [x + CAR.w / 2 + 30, L3 - 70, 1.7];
      const s = soft(span(t, 0, T.RISE[0] + 400));
      const up = rise(t);
      return { x: mix(from[0], near[0], s), y: mix(from[1], near[1], s) - up * 0.9, z: Math.exp(mix(Math.log(from[2]), Math.log(near[2]), s)), high: 1600, low: 1600, up: true };
    },
    bars(now) {
      return start === null ? 0 : ease(span(now - start, 0, T.BARS));
    },
    over(g, now, v) {
      if (start === null) return;
      const k = ease(span(now - start, ...T.BLACK));
      if (k <= 0) return;
      g.globalAlpha = k;
      g.fillStyle = '#000';
      g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
      g.globalAlpha = 1;
    },
    gone: () => ended,
  };
}
