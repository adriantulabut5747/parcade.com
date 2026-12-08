// Area 10's end, "The Last Plate" (Adrian picked it Nov 26 of three: the bait plate, wired to nothing, finally opens the gate). Nov 27, later
// (Adrian): absorbing him brings back Area 9's flat floor: his slabs glide down into one row and lock into the hall's own paving, you riding
// yours (campaign.js moves you with it, mossmap.js gatherAt); then the plate under your trap goes down, its chain pulls taut and hauls
// the gate up out of the dark with its whole rock; the bars lift. Then Area 10's panel, and Area 11 starts in this hall on the same flat
// floor (campaign.js SUNK_ROAD, client.js sunkHall).
// Over the frozen room (`escape`: K asks, the Skip lands on the panel with the gate open). No lines. Every timing and effect mine, unseen.
// Dec 6 (Adrian): no camera moves, the play view throughout (the push-ins to the plate and gate were bad, and each new zoom rebaked the
// whole hall: a 4.7 s freeze); the gate's rock comes up from below in one piece, in one go (it was two halves, one up, one down).
//   0-0.8 s   bars in, a rumble, grit off the roof, the slabs shudder.
//   0.8-3.3 s Dec 6 (Adrian): the slabs come into the floor's row one at a time, the lowest first, each thudding against the one beside
//             it, until they meet wall to wall (mossmap.js gatherAt); at 3.6 s the row locks into Area 9's paving under dust (`floorDown`).
//   4.1 s     the plate clicks down under the trap; the chain snaps taut.
//   4.6-5.7 s the gate rides up on the chain with all its rock and slams home.
//   6.3-7.5 s the bars lift; bars out by 8.4 s.
import { play as sound } from './audio.js';
import { stamp } from './heroes.js';
import { clamp01, glow } from './paint.js';
import { DZ, onPlane } from './depth.js';
import { GROVE_FORMS } from './sim.js';
import { JUNGLE } from './rootwater.js';
import { HALL_DX, drawSlabs, hallQ } from './mosshall.js';
import { RC, gateArt, plateArt } from './mossart.js';
import { trapSprite } from './fx.js';
import { GATES, GATHER, HALL_EXIT as E, PLATES, gatherAt } from './mossmap.js';

const ease = (u) => u * u * (3 - 2 * u);
const span = (t, a, b) => clamp01((t - a) / (b - a));
const mix = (a, b, u) => a + (b - a) * u;
// A heavy thing arriving: a dip past its mark and back.
// Gone after 2 s (and at Infinity, the walk's time, where sin would give NaN).
const settle = (s, at, A) => (s > at && s < at + 2000 ? -A * Math.exp(-(s - at) / 160) * Math.sin((s - at) / 60) : 0);

const T = { RUMBLE: 250, RISE: GATHER.RISE, UP: GATHER.UP, CLICK: 4150, TAUT: 4350, HAUL: 4600, LOW: 5700, BARS: 6300, OPEN: 7500, END: 8400 };
export const PLATE_T = T;
const LAST = PLATES[PLATES.length - 1];
// Its rock is 470 tall: from this deep its top starts under the floor.
const HAUL_DEEP = 520;
const BARS_UP = 206;

// Where each part is at story time s (Infinity: done). How far below home the gate and its rock ride; how far up the bars are.
const gateRise = (s) => HAUL_DEEP * (1 - ease(span(s, T.HAUL, T.LOW))) + settle(s, T.LOW, 4);
const barsUp = (s) => BARS_UP * ease(span(s, T.BARS, T.OPEN));

// The pictures the film needs, baked before it (client.js calls this as the absorb starts).
export function warmLastPlate() {
  gateArt(GATES.length - 1);
  plateArt(LAST.w, 1);
  plateArt(LAST.w, 0);
  trapSprite(true);
}

// The way out, drawn over the hall (Area 9's floor drawn whole under it, mosshall.js hideFlat): the chain, the gate in its rock, the plate
// with your trap. vx: the view's middle, as the bake's; s: film time.
export function drawHallExit(g, vx, now, s = Infinity) {
  const y = E.y;
  const dy = 0;
  const alpha = 1;
  const A = gateArt(GATES.length - 1);
  const G = A.at;
  const rise = gateRise(s);
  const up = barsUp(s);
  const moving = (s > T.HAUL && s < T.LOW) || (s > T.BARS && s < T.OPEN);
  const shake = moving ? Math.sin(now / 21) * 0.8 : 0;
  const vxR = vx + HALL_DX;
  g.save();
  g.translate(-HALL_DX, 0);
  // The chain from the plate up the gate's left post: hanging slack into the dark, then taut, then hauling the gate up with it.
  const taut = span(s, T.CLICK, T.TAUT);
  const px = E.plate + HALL_DX + 12;
  onPlane(g, vxR, DZ - 4, () => {
    for (const [c, w] of [['#120d08', 2.8], ['#7d8688', 1.4]]) {
      g.setLineDash(w < 2 ? [4, 2.4] : []);
      JUNGLE.curve(g, c, w, px, y - 4, mix(G.x + 30, G.x - 12, taut), mix(G.y + 160 + rise, G.y - 120 + rise, taut), G.x + 10, G.y - 214 + rise);
      g.setLineDash([]);
    }
  });
  if (rise < 900) {
    g.globalAlpha = 1 - clamp01((rise - 300) / 220);
    // Its rock, whole, rides up with the gate.
    onPlane(g, vxR, DZ - 2, () => {
      g.save();
      g.beginPath();
      g.rect(G.x - 200, G.y - 440 + rise, 440, 470);
      g.clip();
      g.translate(0, rise);
      stamp(g, A.buttress);
      g.restore();
    });
    g.save();
    g.translate(0, rise);
    stamp(g, A.door, G.x, G.y);
    // The bars run up into the rock.
    g.beginPath();
    g.rect(G.x - 60, G.y - 234, 150, 270);
    g.clip();
    stamp(g, A.frame, G.x, G.y);
    stamp(g, A.panel, G.x + shake, G.y - up);
    g.restore();
    g.globalAlpha = 1;
  }
  g.restore();
  // The plate, pressed down once the trap's weight is on it, and the trap shut on it.
  g.save();
  g.globalAlpha = alpha;
  g.translate(E.plate, E.y + dy);
  const down = s >= T.CLICK ? 1 : 0;
  stamp(g, plateArt(LAST.w, down), 0, down * 2);
  g.translate(0, 1 + down * 4 - (s > T.CLICK && s < T.CLICK + 140 ? 2 * Math.sin(span(s, T.CLICK, T.CLICK + 140) * Math.PI) : 0));
  stamp(g, trapSprite(true));
  g.restore();
}
// His slabs at film time s, from the layout f they were in, one by one into the floor's row till they meet (mossmap.js gatherAt): each
// shudders while it waits its turn, tilts as it travels, and dips as it lands against its neighbour.
function drawGlide(g, vx, now, f, s) {
  const form = GROVE_FORMS[f];
  const list = form.flatMap((p, i) => {
    const a = gatherAt(form, i, s);
    if (!a) return [];
    const shudder = s > T.RUMBLE && a.u < 1 ? Math.sin(now / (19 + i * 3) + i) * (a.u === 0 ? 1.4 : 0.6) : 0;
    return [[i, a.x + shudder, a.y - settle(s, a.land, 2.5), { rot: Math.sin(Math.PI * a.u) * (i % 2 ? 0.025 : -0.02), sx: a.k }]];
  });
  drawSlabs(g, vx, list, hallQ());
}

// f: the layout the slabs are in. onOpen: once, when the film ends or is skipped (the room then opens the way).
export function createLastPlate(f, onOpen) {
  let start = null;
  let last = null;
  let view = null;
  let skipAt = null;
  let opened = false;
  let trauma = 0;
  const fired = new Set();
  const form = GROVE_FORMS[f];
  const bits = [];
  const at = (now) => (start === null ? 0 : now - start);
  const once = (k, t0, t, fn) => t >= t0 && !fired.has(k) && (fired.add(k), fn());
  const play = (n) => skipAt === null && sound(n);
  // Grit and stones: x, y, speed, life (ms), size, colour.
  const burst = (x, y, n, spread, up, cols) => {
    for (let k = 0; k < n; k++) bits.push({ x: x + (Math.random() - 0.5) * spread, y, vx: (Math.random() - 0.5) * 1.6, vy: -Math.random() * up, life: 900 + Math.random() * 500, s: 1.4 + Math.random() * 2.2, c: cols[k % cols.length] });
  };
  const STONE = [`rgb(${RC.mid.join(',')})`, `rgb(${RC.dark.join(',')})`, `rgb(${RC.lit.join(',')})`];
  const open = () => {
    if (opened) return;
    opened = true;
    onOpen();
  };
  return {
    escape: true,
    lastPlate: true,
    f,
    tick(now) {
      start ??= now;
      const t = at(now);
      const dt = last === null ? 16 : Math.max(0, Math.min(50, now - last));
      last = now;
      trauma = Math.max(0, trauma - dt / 900);
      once('rumble', T.RUMBLE, t, () => {
        play('rumble');
        trauma = Math.max(trauma, 0.35);
      });
      once('rise', T.RISE, t, () => play('grind'));
      // Each slab knocks into its place in the row: a thud, grit off both its ends.
      form.forEach((p, i) => {
        const a = p && gatherAt(form, i, Infinity);
        if (a) once(`land${i}`, a.land, t, () => {
          play('thud');
          trauma = Math.max(trauma, 0.25);
          for (const x of [a.x, a.x + p.w * a.k]) burst(x, E.y + 2, 5, 24, 1.1, STONE);
        });
      });
      // The slabs lock into the paving: dust the length of the floor hides the swap to Area 9's picture.
      once('up', T.UP, t, () => {
        play('heavyland');
        trauma = Math.max(trauma, 0.6);
        for (let x = 40; x < 960; x += 80) burst(x, E.y + 4, 6, 80, 1.3, STONE);
      });
      once('click', T.CLICK, t, () => play('plate'));
      once('taut', T.TAUT, t, () => play('chain'));
      once('haul', T.HAUL, t, () => play('grind'));
      // The rock slams home against the roof: grit at its foot and its top.
      once('low', T.LOW, t, () => {
        play('gateslam');
        trauma = Math.max(trauma, 0.8);
        burst(E.gate, E.y - 4, 10, 90, 1, STONE);
        burst(E.gate, E.y - 230, 16, 140, 0.4, STONE);
      });
      once('bars', T.BARS, t, () => (play('gateup'), play('chain')));
      // Grit off the roof by the gate while things move.
      if (dt > 0 && skipAt === null && ((t > T.RUMBLE && t < T.UP) || (t > T.HAUL && t < T.LOW)) && Math.random() < 0.5) burst((t < T.UP ? 80 : E.x) + Math.random() * (t < T.UP ? 800 : E.w), -30, 1, 0, 0, STONE);
      const k = dt / 16.7;
      for (const b of bits) {
        b.vy += 0.16 * k;
        b.x += b.vx * k;
        b.y += b.vy * k;
        b.life -= dt;
      }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0 || bits[i].y > 760) bits.splice(i, 1);
      if (t >= T.END) open();
    },
    done: (now) => start !== null && at(now) >= T.END,
    // Lands on the walk: everything in place, the camera home, under a short black while the bars go.
    skip(now) {
      if (skipAt !== null) return;
      skipAt = now;
      start = Math.min(start ?? now, now - (T.END - 500));
      for (const k of ['rumble', 'rise', 'up', 'click', 'taut', 'haul', 'low', 'bars', ...form.map((_, i) => `land${i}`)]) fired.add(k);
      bits.length = 0;
      trauma = 0;
    },
    // The page draws the arena bare (no live slabs) and, from the lock on, Area 9's floor whole (client.js).
    bare: () => true,
    floorDown: (now) => start !== null && at(now) >= T.UP,
    // The hall's light follows the slabs as they glide (without it client.js lit the first layout's slots: their shadows stayed on the wall).
    hallLight: (now) => ({ slabs: form.flatMap((p, i) => { const a = gatherAt(form, i, at(now)); return a ? [[a.x, a.y, p.w * a.k]] : []; }) }),
    back(g, now) {
      if (start === null || !view) return;
      const t = at(now);
      if (t < T.UP) drawGlide(g, view.l + view.w / 2, now, f, t);
      drawHallExit(g, view.l + view.w / 2, now, t);
    },
    leave() {},
    hero: () => false,
    front(g) {
      for (const b of bits) {
        g.globalAlpha = Math.min(1, b.life / 400);
        g.fillStyle = b.c;
        g.fillRect(b.x - b.s / 2, b.y - b.s / 2, b.s, b.s);
      }
      g.globalAlpha = 1;
      const t = start === null ? 0 : last - start;
      // A haze of dust over the floor as it locks.
      if (t > T.UP && t < T.UP + 1100) glow(g, '130,124,100', 480, E.y - 10, 520, 0.28 * (1 - span(t, T.UP, T.UP + 1100)), 60);
      // A breath of dust where the rock locks.
      if (t > T.LOW && t < T.LOW + 900) glow(g, '120,116,96', E.gate, E.y - 160, 120, 0.2 * (1 - span(t, T.LOW, T.LOW + 900)), 70);
    },
    camera(now, v) {
      view = v;
      if (start === null) return null;
      const t = at(now);
      if (t >= T.END) return null;
      // The play view throughout, only shaken (Dec 6, Adrian: no pans).
      const c = { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1 };
      const tr = trauma * trauma;
      if (tr > 0.001) {
        c.x += (Math.sin(now / 23) + Math.sin(now / 37) * 0.6) * 5 * tr;
        c.y += (Math.cos(now / 29) + Math.sin(now / 41) * 0.6) * 4 * tr;
      }
      return c;
    },
    bars(now) {
      if (start === null) return 0;
      const t = at(now);
      return ease(span(t, 0, 600)) * (1 - ease(span(t, T.END - 600, T.END)));
    },
    over(g, now, v) {
      if (skipAt === null) return;
      const a = 1 - span(now - skipAt, 0, 450);
      if (a <= 0) return;
      g.globalAlpha = a;
      g.fillStyle = '#000';
      g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
      g.globalAlpha = 1;
    },
    gone: (now) => start !== null && at(now) >= T.END,
  };
}
