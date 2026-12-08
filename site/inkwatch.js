// Calli watches (Adrian, Nov 29: Parcademy should tease and scare you in the cellar, and it's Dusk; his pick of my three, "the ink runs",
// with "her reflection" before it; then: it starts by the table and the tun, not at the far end, and the animation and graphics triple A).
// The cellar you play, once per winery, hooked in winery.js.
//  B  the puddle by the table's left end shows her standing in it, facing you: her shadow form (black, only the lenses lit), nothing in
//     the room; near it the water shivers and she's gone. Between the table and the tun she fades in behind your reflection, and as the
//     keys go her hand comes up onto its shoulder.
//  A  the camera eases down to the water; a drop falls through her and she breaks up in the ripples; he turns round to nothing. Ink seeps
//     out of the vault over every lit bulb, the far ones first, and runs down the brick in wandering, beading runs that stop behind the
//     props; it runs down each cord and fills the bulb, which flickers and dies; the last over the table, behind him, as he turns back to
//     the tun. The dark (the room multiplied down to navy, a little light round you). Ink drops gather over the tun; her lenses open over
//     it, she floats, tilts her head, blinks, and comes apart into drops, the lenses last. The ink drains back up, the bulbs warm up one
//     by one, and the Boss's crown on the 1921 tun has a wet black slash across it.
// Every timing, place, sound and shape here is mine, unseen by him.
import { CE } from './cellar.js';
import { duskBody } from './dusk.js';
import { stand } from './sniper.js';
import { play } from './audio.js';
import { TAU, canvas, glow, light, line, oval, span } from './film.js';

const LOOK = { color: '#c8423a', warm: false, skin: true };
const P1 = CE.puddles[0];
const P2 = CE.puddles[3];
// Where she stands in the first puddle; where she floats (feet), just under the vault over the tun.
const WAIT_X = P1[0] + 12;
const ARCH = { x: 1110, y: -170 };
// Her lenses from her feet, facing right: [x, y, half width, half height] (measured off duskBody); the head turns about HEADC.
const LENSES = [[0.6, -38.2, 3.1, 2.2], [6.4, -38.2, 2.5, 2.2]];
const HEADC = [0.5, -44];
const GLOW = '#d7f4ff';
const INKC = '#040304';
// The beat's clock (ms from when it takes the keys).
const T = { DROP: 1300, GONE: 1500, TURN1: 1900, TURN2: 4600, DARK: 5000, GATHER: 5600, EYES: 6200, TILT: 6900, BLINK: 8000, GO: 8600, DRAIN: 9300, PLAY: 9900, END: 10600 };
// The lit bulbs, the far ones first and the one over the table (behind you) last: ink leaves the vault at INK_AT, reaches the bulb RUN
// later, it flickers FLICK and dies; back (warming up) at BACK_AT, the tun's first.
const ORDER = [306, 1560, 1086, 836];
const INK_AT = [2300, 2700, 3200, 3800];
const RUN = 900;
const FLICK = 300;
const BACK_AT = [10100, 9900, 9500, 9700];
const DARK = 1;
const BULB_TOP = CE.CEIL - 6;
const CORD = 92;
// Props standing in front of the wall: ink runs stop at their tops (they're baked over the wall; ink can't be drawn behind them).
const FRONT = [[238, 430, -112], [500, 640, -160], [770, 902, -84], [1012, 1158, -158], [1336, 1440, -160], [1492, 1588, -112]];
const WALL_FOOT = -11.5;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (u) => {
  const v = clamp01(u);
  return v * v * (3 - 2 * v);
};
const hz = (a, b) => {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
// The vault's soffit over a bay centred on a bulb (half span 130, rise 85 from the springing at -150).
const soffit = (dx) => -150 - 85 * Math.sqrt(Math.max(0, 1 - (dx / 130) ** 2));
const stopAt = (x) => {
  for (const [a, b, top] of FRONT) if (x > a - 3 && x < b + 3) return top;
  return WALL_FOOT;
};
// Each lit bulb's runs: [x, y0, y1, width, delay, speed, seed].
const RUNS = ORDER.map((bx, k) => {
  const out = [];
  for (let n = 0; n < 7; n++) {
    const dx = -40 + n * 13 + (hz(k, n) - 0.5) * 8;
    if (Math.abs(dx) < 5) continue;
    const x = bx + dx;
    const y0 = soffit(dx) + 2;
    const want = -150 + hz(n, k + 3) * 150;
    const y1 = Math.min(want, stopAt(x));
    out.push([x, y0, y1, 2.2 + hz(k + 7, n) * 2.2, hz(n + 2, k) * 380, 0.75 + hz(k, n + 9) * 0.5, k * 10 + n]);
  }
  return out;
});
// Her shape, drawn into its own canvas and filled flat (her sprite's colours never show): a world box round her feet at 3 px a unit.
const SB = { x0: -26, y0: -64, w: 48, h: 72, s: 3 };
let SIL = null;
// She doesn't breathe: one held pose.
let STILL = null;
function bakeSil(now, f, tilt, reach) {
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
function tint(fill) {
  const h = SIL.getContext('2d');
  h.setTransform(1, 0, 0, 1, 0, 0);
  h.globalCompositeOperation = 'source-atop';
  h.fillStyle = fill;
  h.fillRect(0, 0, SIL.width, SIL.height);
  h.globalCompositeOperation = 'source-over';
}
// Her lenses in the world: feet at (x, y), facing f, the head turned by tilt.
function lensAt(x, y, f, tilt) {
  const c = Math.cos(tilt);
  const s = Math.sin(tilt);
  return LENSES.map(([lx, ly, w, h]) => {
    const dx = lx - HEADC[0];
    const dy = ly - HEADC[1];
    return [x + f * (HEADC[0] + dx * c - dy * s), y + HEADC[1] + dx * s + dy * c, w, h];
  });
}
function drawLenses(g, L, e) {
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
// The dark: the room multiplied down to a cool navy, a soft hole of light round you. Baked once, drawn over the view.
let HOLE = null;
const HOLE_PX = 1024;
const HOLE_R = 64;
function hole() {
  if (HOLE) return HOLE;
  HOLE = canvas(HOLE_PX, HOLE_PX);
  const h = HOLE.getContext('2d');
  h.fillStyle = 'rgb(22,24,38)';
  h.fillRect(0, 0, HOLE_PX, HOLE_PX);
  const c = HOLE_PX / 2;
  const f = h.createRadialGradient(c, c, 0, c, c, HOLE_R);
  f.addColorStop(0, 'rgb(196,192,206)');
  f.addColorStop(0.5, 'rgb(92,94,114)');
  f.addColorStop(1, 'rgb(22,24,38)');
  h.fillStyle = f;
  h.fillRect(c - HOLE_R, c - HOLE_R, HOLE_R * 2, HOLE_R * 2);
  return HOLE;
}

export function createInkWatch() {
  // stage 0: she waits in the first puddle; 1: gone from it, the second armed; 2: the beat (t its clock); 3: done.
  let stage = 0;
  let t = 0;
  let now = 0;
  let goneAt = -1e9;
  // The beat's camera: a critically damped spring (raid.js's way), seeded from where the cellar's camera was.
  let cs = null;
  const kill = (k) => INK_AT[k] + RUN + FLICK;
  // How dark bulb k's light is (0 lit .. 1 out): a flicker into it, a warm-up out of it.
  const dead = (k) => {
    if (stage !== 2) return 0;
    const b = BACK_AT[k];
    if (t >= b) {
      if (t > b + 520) return 0;
      const on = hz(k, Math.floor(t / 55)) > 0.42 || t > b + 380;
      return on ? 1 - smooth((t - b) / 520) : 1;
    }
    const d = kill(k);
    if (t >= d) return smooth((t - d) / 260) * 0.35 + 0.65;
    if (t >= d - FLICK) return hz(k + 5, Math.floor(t / 45)) > 0.5 ? 0.65 : 0;
    return 0;
  };
  // Runs drained back up before their bulb comes back.
  const drainOf = (k, delay) => smooth((t - (BACK_AT[k] - 900) - delay * 0.4) / 700);
  const darkA = () => (stage === 2 ? DARK * smooth((t - T.DARK) / 600) * (1 - smooth((t - T.DRAIN) / 700)) : 0);
  const kOf = (x) => ORDER.indexOf(x);
  // Her in the arch: present (s), lenses open (e), the blink, the head's tilt.
  const herS = () => smooth((t - T.EYES + 200) / 700) * (1 - smooth((t - T.GO) / 600));
  const lensE = () => {
    const blink = t > T.BLINK && t < T.BLINK + 220 ? Math.sin(((t - T.BLINK) / 220) * Math.PI) : 0;
    return smooth((t - T.EYES) / 500) * (1 - smooth((t - T.GO - 400) / 300)) * (1 - blink);
  };
  const tiltOf = () => 0.14 * smooth((t - T.TILT) / 900);
  // The wet sheet the runs come out of: ink soaking down the vault's soffit over a bulb, its lower edge lobed where the runs leave.
  function drawSheet(g, bx, k) {
    const s0 = smooth((t - INK_AT[k] + 200) / 700) * (1 - smooth((t - BACK_AT[k] + 900) / 700));
    if (s0 <= 0.01) return;
    const W = 46 * s0;
    g.fillStyle = INKC;
    g.beginPath();
    for (let dx = -W; dx <= W; dx += 3) g.lineTo(bx + dx, soffit(dx) - 1);
    for (let dx = W; dx >= -W; dx -= 3) {
      const e = 1 - (dx / W) ** 2;
      g.lineTo(bx + dx, soffit(dx) + 3 + 6 * e * s0 + 3 * Math.max(0, Math.sin(dx / 6.5 + k * 2)) * e);
    }
    g.closePath();
    g.fill();
  }
  function drawRun(g, run, k) {
    const [x0, y0, y1, w, delay, sp, seed] = run;
    const u = (t - INK_AT[k] - delay) / (RUN * 1.6 * sp);
    const L = (y1 - y0) * smooth(u) * (1 - drainOf(k, delay));
    if (L < 1) return;
    const yEnd = y0 + L;
    const lean = (hz(seed, 1) - 0.5) * 0.08;
    const xs = (y) => x0 + 2.6 * Math.sin(y / 31 + seed) + 1.1 * Math.sin(y / 11 + seed * 1.7) + lean * (y - y0);
    // Thick off the vault, thinning, lumpy where it gathers.
    const hwAt = (y) => (w * (1.1 - 0.45 * ((y - y0) / Math.max(1, y1 - y0))) * (1 + 0.35 * Math.max(0, Math.sin(y / 9 + seed * 2.3)))) / 2;
    // The brick round it soaked darker.
    g.globalCompositeOperation = 'multiply';
    glow(g, '52,48,56', xs(y0 + L / 2), y0 + L / 2, w * 3 + 6, 0.7, L / 2 + 6);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = INKC;
    g.beginPath();
    const pts = [];
    for (let y = y0; y < yEnd; y += 2.5) pts.push(y);
    pts.push(yEnd);
    pts.forEach((y, i) => (i ? g.lineTo(xs(y) - hwAt(y), y) : g.moveTo(xs(y) - hwAt(y), y)));
    for (let i = pts.length - 1; i >= 0; i--) g.lineTo(xs(pts[i]) + hwAt(pts[i]), pts[i]);
    g.closePath();
    g.fill();
    // It catches in the mortar here and there: short sideways wicks behind the head.
    for (let n = 0; n < 3; n++) {
      const wy = y0 + (y1 - y0) * (0.25 + n * 0.25);
      if (wy < yEnd - 4) oval(g, INKC, xs(wy) + (hz(seed, n) - 0.5) * 2, wy, 2 + hz(n, seed) * 2.6, 0.7);
    }
    const hx = xs(yEnd);
    oval(g, INKC, hx, yEnd + w * 0.2, w * 0.7, w * 0.9);
    // Wet, but dull: one small point on the bead, warm while its bulb burns.
    const warm = 1 - dead(k);
    oval(g, `rgba(${warm > 0.5 ? '255,220,170' : '170,190,230'},${(0.1 + 0.18 * warm).toFixed(3)})`, hx - w * 0.25, yEnd - w * 0.05, w * 0.13, w * 0.18);
    // Where it reaches the wall's foot it pools on the flags.
    if (y1 >= WALL_FOOT - 0.5 && yEnd >= y1 - 0.5) {
      const p = clamp01((t - INK_AT[k] - delay - RUN * 1.6 * sp) / 1200) * (1 - drainOf(k, delay));
      if (p > 0) oval(g, INKC, hx, WALL_FOOT + 1.4, 2 + 7 * p, 0.8 + 1.1 * p);
    }
  }
  return {
    // live: you're walking the cellar. True while it holds the keys.
    step(dt, me, live) {
      now += dt;
      if (!live || stage === 3) return false;
      if (stage === 0 && me.x > WAIT_X - 40) {
        stage = 1;
        goneAt = now;
        play('drip');
      }
      if (stage === 1 && me.x > P2[0] - 6) {
        stage = 2;
        t = 0;
        play('heartbeat');
      }
      if (stage !== 2) return false;
      const was = t;
      t += dt;
      const at = (ms) => was < ms && t >= ms;
      if (at(T.GONE)) play('drip');
      ORDER.forEach((x, k) => at(kill(k)) && play('bulb'));
      if (at(T.DARK)) play('drone');
      if (at(T.GATHER)) play('whisper');
      if (at(T.EYES)) play('glint');
      if (at(T.GO)) play('vanish');
      if (at(Math.min(...BACK_AT))) play('relight');
      if (t >= T.END) {
        stage = 3;
        cs = null;
      }
      return true;
    },
    // Where he faces while it holds him (null: his own).
    face() {
      if (stage !== 2) return null;
      return t >= T.TURN1 && t < T.TURN2 ? -1 : 1;
    },
    // The beat's camera, or null: from cur (the cellar's camera now) down to the water, out to wide, back to play.
    cam(cur, wide, playCam, dt) {
      if (stage !== 2) return null;
      if (!cs) cs = { x: cur.x, y: cur.y, z: cur.z, vx: 0, vy: 0, vz: 0 };
      const tgt = t < T.TURN1 ? { x: P2[0] - 4, y: -10, z: 3.2 } : t < T.PLAY ? wide : playCam;
      const w = t < T.TURN1 ? 4.2 : 3.2;
      for (let left = dt / 1000; left > 0; left -= 0.008) {
        const h = Math.min(0.008, left);
        for (const n of ['x', 'y', 'z']) {
          const v = 'v' + n;
          cs[v] += (w * w * (tgt[n] - cs[n]) - 2 * w * cs[v]) * h;
          cs[n] += cs[v] * h;
        }
      }
      return { x: cs.x, y: cs.y, z: cs.z, roll: 0 };
    },
    bulb(i, on) {
      const k = kOf(CE.bulbs[i][0]);
      return k >= 0 && dead(k) > 0.5 ? 0 : on;
    },
    lit: (x) => kOf(x) < 0 || dead(kOf(x)) <= 0.5,
    // Under the room's light: the reflections in the puddles (yours in every one while you play), her slash on the tun's crown.
    drawFloor(g, me, drawMe) {
      for (const [px, pw] of CE.puddles) {
        if (Math.abs(px - me.x) > 700) continue;
        const rx = pw * 0.7;
        const ry = 4;
        let herA = 0;
        let hx = 0;
        let hf = -1;
        let reach = null;
        let shiver = 0;
        if (px === P1[0]) {
          const u = (now - goneAt) / 450;
          herA = stage === 0 ? 1 : 1 - smooth(u);
          shiver = stage === 0 ? 0 : clamp01(1 - u * 0.6);
          hx = WAIT_X;
        } else if (px === P2[0]) {
          hx = me.x - 14;
          hf = 1;
          if (stage === 1) herA = smooth((me.x - (px - rx - 20)) / 30);
          else if (stage === 2) {
            const u = (t - T.GONE) / 400;
            herA = 1 - smooth(u);
            shiver = t > T.GONE ? clamp01(1 - (t - T.GONE) / 900) : 0;
            const up = smooth(t / 600);
            reach = [[7, -18], [9 + 5 * up, -14 - 19 * up]];
          }
        }
        herA = Math.max(0, herA);
        const meIn = drawMe && Math.abs(me.x - px) < rx + 16;
        const ringT = px === P1[0] && stage > 0 ? now - goneAt : px === P2[0] && stage >= 2 ? t - T.GONE : -1;
        const rings = ringT >= 0 && ringT < 1400;
        g.save();
        g.beginPath();
        g.ellipse(px, 1, rx, ry, 0, 0, TAU);
        g.clip();
        // The lit wall lying in the water (always, so nothing pops), a dark figure shows against it.
        glow(g, '196,148,98', px, 0.5, rx, 0.3, ry);
        // Mirrored at the puddle's back edge and squeezed to its depth.
        const m = 1.5 - ry;
        const k = (2 * ry - 1) / 60;
        if (meIn) {
          g.save();
          g.transform(1, 0, 0, -k, 0, m);
          g.globalAlpha = 0.45;
          drawMe(g);
          g.restore();
        }
        if (herA > 0) {
          bakeSil(now, hf, 0, reach);
          tint('rgba(4,5,10,.9)');
          g.save();
          g.transform(1, 0, 0, -k, 0, m);
          // The water's shiver: two copies swaying apart and settling back into one.
          const off = shiver * 2.6 * Math.sin(now / 70);
          // Half there, the floor through her, and softened by a second copy a hair off.
          g.globalAlpha = 0.3 * herA * (shiver > 0 ? 0.7 : 1);
          g.drawImage(SIL, hx + SB.x0 + off, SB.y0, SB.w, SB.h);
          g.drawImage(SIL, hx + SB.x0 + off + 0.8, SB.y0 + 3, SB.w, SB.h);
          if (shiver > 0) g.drawImage(SIL, hx + SB.x0 - off, SB.y0, SB.w, SB.h);
          g.restore();
          for (const [lx, ly, w] of lensAt(hx, 0, hf, 0)) {
            const y = m - ly * k;
            oval(g, `rgba(215,244,255,${(0.7 * herA).toFixed(3)})`, lx + off, y, w * 0.5, 0.35);
          }
        }
        if (rings) {
          for (let n = 0; n < 3; n++) {
            const u = (ringT - n * 180) / 1100;
            if (u <= 0 || u >= 1) continue;
            g.strokeStyle = `rgba(230,224,210,${(0.35 * (1 - u)).toFixed(3)})`;
            g.lineWidth = 0.5;
            g.beginPath();
            g.ellipse(hx, 1, 2 + u * rx, 0.4 + u * ry * 0.9, 0, 0, TAU);
            g.stroke();
          }
        }
        g.restore();
      }
      if (stage === 3 || (stage === 2 && t > T.DRAIN)) drawSlash(g, stage === 3 ? 1 : clamp01((t - T.DRAIN) / (T.END - T.DRAIN)), now);
    },
    // Over the lamps (sway: the bulbs' angles): the drowned lights, the ink, the dark, and her over the tun.
    drawOver(g, me, sway) {
      if (stage !== 2) return;
      ORDER.forEach((bx, k) => {
        drawSheet(g, bx, k);
        for (const run of RUNS[k]) drawRun(g, run, k);
        // Down the cord, then the glass filling black from the top.
        const i = CE.bulbs.findIndex(([x]) => x === bx);
        const a = sway[i]?.a ?? 0;
        const cx = (u) => bx + Math.sin(a) * CORD * u;
        const cy = (u) => BULB_TOP + Math.cos(a) * CORD * u;
        const c = smooth((t - INK_AT[k] - 150) / RUN) * (1 - smooth((t - BACK_AT[k] + 700) / 500));
        if (c > 0) {
          line(g, INKC, 1.7, [[cx(0), cy(0)], [cx(c), cy(c)]]);
          oval(g, INKC, cx(c), cy(c) + 1.2, 1.3, 1.9);
        }
        const fill = smooth((t - kill(k) + FLICK) / (FLICK + 200)) * (1 - smooth((t - BACK_AT[k] + 600) / 400));
        if (fill > 0) {
          const bxx = cx(1);
          const byy = cy(1) + 9;
          g.save();
          g.beginPath();
          g.ellipse(bxx, byy, 3.9, 4.9, 0, 0, TAU);
          g.clip();
          g.fillStyle = INKC;
          g.fillRect(bxx - 5, byy - 5, 10, 10 * fill);
          g.restore();
          if (fill > 0.9) oval(g, 'rgba(160,180,220,.3)', bxx - 1.3, byy - 1.8, 0.7, 1.1);
        }
      });
      // The lights going: each bulb's light multiplied out of the room.
      g.globalCompositeOperation = 'multiply';
      ORDER.forEach((bx, k) => {
        const d = dead(k);
        if (d > 0) {
          glow(g, '30,32,46', bx, -92, 240, d, 175);
          glow(g, '30,32,46', bx, 2, 170, d, 28);
        }
        // The vault soaking black from its crown.
        const s = smooth((t - INK_AT[k] + 300) / 900) * (1 - smooth((t - BACK_AT[k] + 900) / 800));
        if (s > 0) glow(g, '40,38,46', bx, soffit(0) + 6, 24 + 60 * s, s, 12 + 18 * s);
      });
      g.globalCompositeOperation = 'source-over';
      // The drop that breaks her reflection.
      if (t > T.DROP && t < T.GONE) {
        const u = (t - T.DROP) / (T.GONE - T.DROP);
        const y = -232 + 233 * u * u;
        const x = me.x - 14;
        line(g, 'rgba(10,12,20,.9)', 1.1, [[x, y - 5], [x, y]]);
        oval(g, 'rgba(200,214,236,.55)', x - 0.3, y - 0.6, 0.35, 0.6);
      }
      const A = darkA();
      if (A > 0) {
        const S = (HOLE_PX / HOLE_R) * 105;
        g.globalCompositeOperation = 'multiply';
        g.globalAlpha = A;
        g.drawImage(hole(), me.x - S / 2, me.y - 26 - S / 2, S, S);
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
      }
      drawHer(g);
    },
  };

  // Her over the tun: drops gathering into her, the shape (a cool rim, then black), the lenses; she comes apart into drops.
  function drawHer(g) {
    if (t < T.GATHER || t > T.GO + 1600) return;
    const x = ARCH.x;
    const y = ARCH.y + Math.sin(now / 800) * 2.2;
    const s = herS();
    const tilt = tiltOf();
    // Drops: gathering in from round her, hanging about her, then thrown off and falling.
    for (let n = 0; n < 16; n++) {
      const a = hz(n, 3) * TAU;
      const r0 = 50 + hz(n, 4) * 70;
      const home = [x + Math.cos(a) * (10 + hz(n, 5) * 12), y - 30 + Math.sin(a) * (14 + hz(n, 6) * 16)];
      let px;
      let py;
      let al;
      if (t < T.GO) {
        const u = smooth((t - T.GATHER - hz(n, 7) * 300) / 700);
        const drift = now / (1400 + hz(n, 8) * 900) + n;
        px = home[0] + Math.cos(a) * r0 * (1 - u) + Math.cos(drift) * 2.5;
        py = home[1] + Math.sin(a) * r0 * (1 - u) + Math.sin(drift * 1.3) * 2.5;
        al = u * (n < 7 ? 0.9 : 1 - smooth((t - T.EYES) / 500));
      } else {
        const sec = (t - T.GO) / 1000;
        px = home[0] + Math.cos(a) * 40 * sec;
        py = home[1] + Math.sin(a) * 30 * sec + 160 * sec * sec;
        al = 1 - smooth((t - T.GO) / 1300);
      }
      if (al <= 0.02) continue;
      const sz = 0.8 + hz(n, 9) * 1.1;
      oval(g, `rgba(4,5,10,${al.toFixed(3)})`, px, py, sz, sz * 1.2);
      oval(g, `rgba(170,190,230,${(0.55 * al).toFixed(3)})`, px - sz * 0.3, py - sz * 0.4, sz * 0.3, sz * 0.35);
    }
    if (s > 0.01) {
      // The vault behind her a breath lighter, so her shape reads against it.
      light(g, '64,78,108', x, y - 30, 30, 0.24 * s, 50);
      bakeSil(now, -1, tilt, null);
      tint('rgba(3,4,9,.8)');
      // Coming apart: pulled up and thin into the air as the drops fly.
      const u = smooth((t - T.GO) / 600);
      g.globalAlpha = s;
      g.drawImage(SIL, x + SB.x0 * (1 - 0.25 * u), y + SB.y0 * (1 + 0.3 * u) - 6 * u, SB.w * (1 - 0.25 * u), SB.h * (1 + 0.3 * u));
      g.globalAlpha = 1;
    }
    const e = lensE();
    const L = lensAt(x, y, -1, tilt);
    drawLenses(g, L, e);
    // A glint along the lenses as they open.
    const gl = Math.sin(clamp01((t - T.EYES - 150) / 600) * Math.PI);
    if (gl > 0.01) light(g, '220,240,255', (L[0][0] + L[1][0]) / 2, L[0][1], 16, 0.35 * gl, 1.2);
  }
}

// Her mark: one brush slash across the Boss's crown on the tun's head, wet, two runs off its lower edge. age 0..1: how far they've run.
function drawSlash(g, age, now) {
  const P = (u) => {
    const v = 1 - u;
    return [v * v * 1066 + 2 * v * u * 1092 + u * u * 1104, v * v * -118 + 2 * v * u * -108 + u * u * -82];
  };
  const N = 28;
  const left = [];
  const right = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const [x, y] = P(u);
    const [x2, y2] = P(Math.min(1, u + 0.01));
    const [x1, y1] = P(Math.max(0, u - 0.01));
    const dx = x2 - x1;
    const dy = y2 - y1;
    const l = Math.hypot(dx, dy) || 1;
    const w = (0.4 + 2.9 * Math.pow(Math.sin(Math.min(1, u * 1.15) * Math.PI), 0.55) + (u < 0.08 ? 1.2 * (1 - u / 0.08) : 0)) * (0.86 + 0.28 * hz(i, 31));
    left.push([x - (dy / l) * w, y + (dx / l) * w]);
    right.push([x + (dy / l) * w, y - (dx / l) * w]);
  }
  g.fillStyle = INKC;
  g.beginPath();
  left.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  for (let i = right.length - 1; i >= 0; i--) g.lineTo(right[i][0], right[i][1]);
  g.closePath();
  g.fill();
  // The brush running dry at its tail: a few hairs splitting off.
  for (const [o, wd] of [[-1.6, 0.5], [0.2, 0.7], [1.7, 0.45]]) line(g, 'rgba(4,5,10,.8)', wd, [P(0.82).map((v, j) => v + (j ? o * 0.3 : o)), P(1.04).map((v, j) => v + (j ? o * 0.6 : o * 1.4))]);
  // Dry streaks through it where the brush thinned: the oak showing in fine lines.
  for (const o of [-0.35, 0.3]) {
    const pts = [];
    for (let i = 12; i <= N; i++) pts.push([left[i][0] * (0.5 - o) + right[i][0] * (0.5 + o), left[i][1] * (0.5 - o) + right[i][1] * (0.5 + o)]);
    line(g, 'rgba(70,50,32,.45)', 0.35, pts);
  }
  // Spatter flicked off where it landed.
  for (let n = 0; n < 4; n++) oval(g, INKC, 1063 + hz(n, 21) * 5, -121 + hz(n, 22) * 4, 0.35 + hz(n, 23) * 0.5, 0.35 + hz(n, 23) * 0.5);
  // Wet: a cool sheen along its upper edge.
  line(g, 'rgba(176,192,224,.32)', 0.6, left.slice(5, 20));
  // Two runs off the lower edge, still going.
  for (const [u, len] of [[0.45, 16], [0.7, 10]]) {
    const [x, y] = right[Math.round(u * N)];
    const l = len * (0.35 + 0.65 * age);
    line(g, INKC, 1, [[x, y], [x + 0.3, y + l]]);
    oval(g, INKC, x + 0.3, y + l + 0.6, 1.1, 1.5);
    oval(g, 'rgba(176,192,224,.4)', x, y + l, 0.3, 0.45);
  }
  void now;
}
