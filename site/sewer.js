// Area 1, after the train: the sewer, as short clips (Nov 28, latest, Adrian: "i want it short and like a highlight instead of just one
// frame of sniper walking from left to right ... 3 clips, one is entering the sewer, next is walking on the sewer from right to left (he
// is goin to the left) and the last one" (my pitch d, his pick: the broken walkway, a small action beat), "just small cutscenes, quicks,
// just to make it feel like it was a travel"; then "a film clip then walk thru the ladder for like 4 sec holding W then it cutscenes
// (continues to go up) then cut", then the manhole film at the top (manhole.js)).
// Dec 5, rebuilt (Adrian: the entry "looks bad, unfinished and not that secrety", bushes behind it, darkened, more of them, textures,
// lighting, shading, grain; every clip "he walks so fast", camera moves that feel cinematic, natural and professional; "tons of life and
// realism ... go crazy on this short film ... lets make it entertaining"). Mine, unseen: everything below.
//  IN     a forgotten stone portal at the cliff's foot, half buried in snow behind dark bushes and dead ivy, its grate cut and swung
//         out. Up from black (the get-off's crane already showed the hotel over this wall), wide on the bank, then one long move:
//         a slow dolly along the bank with near bushes sliding past, he walks in through the brush; the camera
//         settles in as he nears the mouth and the black comes down over his last steps (Dec 5, latest, Adrian: no sideways step in,
//         "just cut it there"); a lamp far inside. The grate's bars cut fresh: Parker's, hours ahead (docs/story.md ledger).
//  WALK   three shots: wide and low, he walks into a still frame and the camera only drifts after him, rats bolt; an insert on his
//         boots and his reflection through a puddle, drips ringing the water; the Boss's crates under the lantern, he stops to look.
//  BREAK  wide on the collapse, he comes to the brink and looks down (a stone goes in), backs up and sets; the film waits for you to jump
//         (Dec 5, Adrian: "make it playable"), then he runs and jumps; the jump slows at its top, he lands hard, the edge he left drops into the channel; he looks back once and goes on.
//  LADDER side on (Dec 5, Adrian): he walks out of the tunnel's arch in the shaft's back wall, crosses to the ladder on the right wall
//         and looks up; the camera rises with his look to the cover, its holes letting the lamplight down, snow sifting; back down as
//         he takes the ladder facing the wall; you climb it holding W, the film takes him the rest of the way. Dec 6: he clears the
//         shaft first, on camera; something rolls over the cover; a tug on the rung and a look up before he climbs (see LD).
// Shots change on a dissolve; inside a shot the camera rides a critically damped spring (no cuts, no handheld). K or Skip asks first
// and lands on the next part you play (the jump, then the ladder); past it, it ends (the depot road, no manhole film).
import { play } from './audio.js';
import { walkPose, airPose, stand, STATES, O, STRIDE } from './sniper.js';
import { hero } from './climb.js';
import { ST, runPose, mixPose, aimReach } from './lastcall.js';
import { paintPiece } from './train.js';
import { CRATE_H } from './trainmap.js';
import { filmKit, canvas, seeded, TAU, PHONE, prompt, ffRate } from './film.js';
import { glow, light, vgrad, hgrad } from './paint.js';
import { sprite, stamp } from './heroes.js';
import { cliffFace } from './hotelcliff.js';

const soft = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const ease = (u) => u * u * (3 - 2 * u);
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));

// The clips' times (ms from the start; the ladder's played part breaks the clock, see `up`).
// Dec 5, latest (Adrian: going in "he walks sideway, no one does that, just cut it there, and fade it when he gets near"): IN ends as
// he reaches the mouth, the black coming down over his last steps. Dec 6: IN, WALK and BREAK's starts are set from his route (drill).
const T = { IN: [0, 9300], WALK: [9300, 18700], BREAK: [18700, 0], LAD: [0, 0] };
const DISSOLVE = 520;
const KIT = { pistol: true, pouch: 0, det: false, holster: true, launcherIn: true, bag: 0.4, slung: true };
// The climb you do: how far, how fast; the film's last stretch.
const CLIMB = 190;
const CLIMB_V = 48;
const UP_MS = 1500;

// A walk at a given pace (his feet keyed to the distance, so they never skate at any pace): x at t from x0 toward x1, starting at t0;
// d the distance, done, and when he gets there.
function paced(t, t0, x0, x1, pace) {
  const len = Math.abs(x1 - x0);
  const d = Math.min(len, (pace * Math.max(0, t - t0)) / 1000);
  return { x: x0 + Math.sign(x1 - x0) * d, d, done: d >= len, at: t0 + (len / pace) * 1000 };
}
// The camera's spring (raid.js `follower`): critically damped, tau the time it takes to settle.
function spring() {
  let c = null;
  const v = { x: 0, y: 0, z: 0 };
  return {
    snap(t) {
      c = { x: t.x, y: t.y, z: t.z };
      v.x = v.y = v.z = 0;
    },
    step(t, dt) {
      if (!c) this.snap(t);
      const s = Math.min(0.05, dt / 1000);
      const w = Math.min(4.6 / (t.tau / 1000), 0.6 / Math.max(s, 1e-4));
      for (const k of ['x', 'y', 'z']) {
        v[k] += (w * w * (t[k] - c[k]) - 2 * w * v[k]) * s;
        c[k] += v[k] * s;
      }
      return { ...c };
    },
  };
}

// ---------- Things that grow ----------
// A bush: a rounded mass of leaf clumps (never spiky), the shade under it, the moon's side lighter, snow on the higher clumps.
function bush(g, x, y, w, h, col, r, o = {}) {
  // The outline: many small lobes round a dome, each its own size, so the edge is soft and broken like leaves, not a pile of stones.
  const n = 7 + Math.floor(w / 9);
  const lobes = [];
  for (let k = 0; k < n; k++) {
    const a = Math.PI + (k / (n - 1)) * Math.PI + (r() - 0.5) * 0.2;
    const rr = (w / n) * (0.9 + r() * 0.9) + 2;
    lobes.push([x + Math.cos(a) * w * 0.44, y - h * 0.18 + Math.sin(a) * h * 0.78 + rr * 0.35, rr]);
  }
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(x, y - h * 0.32, w * 0.46, h * 0.36, 0, 0, TAU);
  g.fill();
  for (const [bx, by, rr] of lobes) {
    g.beginPath();
    g.arc(bx, by, rr, 0, TAU);
    g.fill();
  }
  // Inner clumps a shade darker down and left, so it has depth inside.
  g.fillStyle = 'rgba(0,0,0,.22)';
  for (let k = 0; k < 4; k++) {
    g.beginPath();
    g.arc(x - w * 0.2 + r() * w * 0.3, y - h * (0.15 + r() * 0.3), h * (0.16 + r() * 0.12), 0, TAU);
    g.fill();
  }
  // A few bare twigs out of the top, bent.
  g.strokeStyle = col;
  g.lineWidth = Math.max(0.8, w * 0.012);
  for (let k = 0; k < 2 + (w > 60 ? 2 : 0); k++) {
    const [bx, by, rr] = lobes[1 + Math.floor(r() * (lobes.length - 2))];
    const a = -Math.PI / 2 + (r() - 0.5) * 1.6;
    const l = rr * (1 + r() * 1.2);
    g.beginPath();
    g.moveTo(bx, by - rr * 0.5);
    g.quadraticCurveTo(bx + Math.cos(a) * l * 0.5 + 3, by - rr * 0.5 + Math.sin(a) * l * 0.5, bx + Math.cos(a) * l, by - rr * 0.5 + Math.sin(a) * l);
    g.stroke();
  }
  // The moon's side (up and right) on the right-hand lobes, then the shade low down.
  g.fillStyle = `rgba(150,172,214,${o.lit ?? 0.1})`;
  for (const [bx, by, rr] of lobes) {
    if (bx < x - w * 0.1) continue;
    g.beginPath();
    g.arc(bx + rr * 0.2, by - rr * 0.2, rr * 0.7, -2.1, 0.2);
    g.closePath();
    g.fill();
  }
  g.fillStyle = 'rgba(0,0,0,.32)';
  g.beginPath();
  g.ellipse(x, y - h * 0.08, w * 0.47, h * 0.13, 0, 0, TAU);
  g.fill();
  // Snow: thin crescents on the higher lobes only, each its own width, lying in the lobe's top.
  if (o.snow) {
    g.fillStyle = o.snow;
    for (const [bx, by, rr] of lobes) {
      if (by > y - h * 0.62 || r() > (o.snowK ?? 0.6) * 0.7) continue;
      const a0 = Math.PI + 0.55 + r() * 0.5;
      const a1 = a0 + 0.6 + r() * 0.9;
      const th = rr * (0.1 + r() * 0.12);
      g.beginPath();
      g.arc(bx, by, rr + 0.5, a0, a1);
      g.arc(bx, by + th, rr, a1, a0, true);
      g.closePath();
      g.fill();
    }
  }
}
// A fir: drooping tiers, snow along their tops.
function fir(g, x, y, h, col, snow) {
  const w = h * 0.4;
  g.fillStyle = col;
  g.fillRect(x - h * 0.025, y - h * 0.14, h * 0.05, h * 0.14);
  for (let k = 0; k < 4; k++) {
    const ty = y - h * 0.1 - k * h * 0.2;
    const tw = w * (1 - k * 0.22);
    const pk = ty - h * 0.36;
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(x - tw, ty);
    g.quadraticCurveTo(x - tw * 0.35, ty - h * 0.1, x, pk);
    g.quadraticCurveTo(x + tw * 0.35, ty - h * 0.1, x + tw, ty);
    g.quadraticCurveTo(x, ty - h * 0.06, x - tw, ty);
    g.fill();
    if (snow) {
      g.strokeStyle = snow;
      g.globalAlpha = 0.55;
      g.lineWidth = Math.max(0.6, h * 0.012);
      g.beginPath();
      g.moveTo(x + tw * 0.92, ty - 0.5);
      g.quadraticCurveTo(x + tw * 0.35, ty - h * 0.1, x + 1, pk + 2);
      g.stroke();
      g.globalAlpha = 1;
    }
  }
}

// ---------- IN: the portal at the cliff's foot ----------
// Ground y 0, the mouth's middle x 0. The cliff's wall behind (its top falling away to the right where the sky shows), the bushes and
// firs along its foot, the bank's top from BANK_B back to its lit front edge, the stone portal (a headwall with wing walls) at the
// walking line, the mouth in it.
const EX = [-640, 900];
const EY = [-560, 180];
// Dec 5, later (Adrian: "make that entrance like a big cliff, and lets imagine above that is the Grand Hotel"): the portal is at the foot
// of a sheer wall; the hotel on its rim is the get-off's crane (offtrain.js). Dec 6 (Adrian, of my plan A): the hotel shown once, so
// this film no longer opens on its own hotel and cranes down (it read as a second, different hotel); it opens wide on the bank.
const CLIFF_TOP = -1010;
const CK = 0.86;
// When he starts along the bank: just after the fade up.
const WS = 900;
const BANK_B = -30;
const HW = 74;
const HW_TOP = -108;
const MR = 38;
const ARCH_Y = -30;
const IN_FROM = 330;
// Where he's walking to at the mouth (the fade has him before he gets there).
const IN_AT = 4;

const BRUSH = 104;
const STONE = ['#2c2b30', '#313036', '#28272c', '#34323a', '#2a292f'];

// Dressed stone, block by block: each its own width and shade, its top catching the moon, its foot in shade, a few chipped.
function ashlar(g, x0, y0, x1, y1, r, h = 12, shades = STONE) {
  for (let y = y0, row = 0; y < y1; y += h, row++)
    for (let x = x0 - (row % 2) * 13 - r() * 8; x < x1; ) {
      const w = 18 + r() * 18;
      g.fillStyle = shades[Math.floor(r() * shades.length)];
      g.fillRect(x + 1, y + 1, w - 2, h - 2);
      g.fillStyle = 'rgba(170,186,220,.08)';
      g.fillRect(x + 1, y + 1, w - 2, 1.4);
      g.fillStyle = 'rgba(0,0,0,.28)';
      g.fillRect(x + 1, y + h - 3, w - 2, 2);
      if (r() < 0.12) {
        g.fillStyle = 'rgba(0,0,0,.3)';
        g.beginPath();
        g.moveTo(x + w - 1, y + 1);
        g.lineTo(x + w - 7 - r() * 5, y + 1);
        g.lineTo(x + w - 1, y + 6);
        g.fill();
      }
      x += w;
    }
}
function bakeEntry(px) {
  const c = canvas((EX[1] - EX[0]) * px, (EY[1] - EY[0]) * px);
  const g = c.getContext('2d');
  g.scale(px, px);
  g.translate(-EX[0], -EY[0]);
  const r = seeded(5150);
  const W = EX[1] - EX[0];
  // The wall, the get-off's rock, darker down to its foot and to the left.
  // Shifted so the tile's frozen fall lands at the dark left edge, out of every IN shot (it read as a pipe behind the portal).
  cliffFace(g, EX[0] - 700, CLIFF_TOP - 30, W + 700, CK);
  g.fillStyle = vgrad(g, -560, 0, [[0, 'rgba(4,6,12,.06)'], [0.55, 'rgba(4,6,12,.22)'], [1, 'rgba(4,6,12,.5)']]);
  g.fillRect(EX[0], -560, W, 600);
  g.fillStyle = hgrad(g, EX[0], 300, [[0, 'rgba(4,6,12,.45)'], [1, 'rgba(4,6,12,0)']]);
  g.fillRect(EX[0], -560, 940, 600);
  // Night haze over the rock, so the wall sits back behind the portal and the brush.
  g.fillStyle = vgrad(g, -560, -260, [[0, 'rgba(14,20,34,0)'], [1, 'rgba(14,20,34,.22)']]);
  g.fillRect(EX[0], -560, W, 300);
  g.fillStyle = 'rgba(14,20,34,.3)';
  g.fillRect(EX[0], -260, W, 300);
  // The thicket along the wall's foot: firs standing out of it, then two rows of bushes, the back row darker, cold mist between.
  const back = seeded(71);
  // Short and few, none over the portal: tall ones hid the wall and the foot read as a forest (Dec 5).
  for (let x = EX[0] + 10; x < EX[1]; x += 90 + back() * 110) {
    const h = 50 + back() * 70;
    if (Math.abs(x) > HW + 150) fir(g, x, BANK_B + 2, h, '#080c15', 'rgba(130,146,180,.28)');
  }
  // One right of the portal, over the tile's ledge that ends square at x 241 (Dec 6 /rate: the opening frame sits on it now).
  fir(g, 231, BANK_B + 2, 135, '#080c15', 'rgba(130,146,180,.28)');
  glow(g, '80,96,132', 0, BANK_B - 30, 1000, 0.25, 50);
  for (let x = EX[0]; x < EX[1]; x += 30 + back() * 30) bush(g, x, BANK_B + 2, 70 + back() * 60, 50 + back() * 50, '#090e17', back, { lit: 0.05, snow: 'rgba(130,146,178,.35)', snowK: 0.35 });
  glow(g, '80,96,132', 0, BANK_B - 6, 1000, 0.2, 26);
  for (let x = EX[0] + 15; x < EX[1]; x += 34 + back() * 40) bush(g, x, BANK_B + 6, 50 + back() * 50, 30 + back() * 34, back() < 0.5 ? '#0c121c' : '#0e1520', back, { lit: 0.07, snow: 'rgba(150,166,196,.42)', snowK: 0.45 });
  // The bank's top: back (in the wall's shade) to its lit front edge, wind ripples across it, drifts against the wall.
  g.fillStyle = vgrad(g, BANK_B, 8, [[0, '#4b566c'], [0.5, '#6c788f'], [1, '#93a0b8']]);
  g.beginPath();
  g.moveTo(EX[0], 10);
  for (let x = EX[0]; x <= EX[1]; x += 16) g.lineTo(x, BANK_B + 2 + Math.sin(x * 0.02) * 2.5 + Math.sin(x * 0.053) * 1.5);
  g.lineTo(EX[1], 10);
  g.fill();
  g.strokeStyle = 'rgba(200,212,232,.12)';
  g.lineWidth = 1;
  for (let k = 0; k < 26; k++) {
    const x = EX[0] + r() * W;
    const y = BANK_B + 6 + r() * 30;
    const l = 30 + r() * 70;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + l / 2, y - 2, x + l, y + 0.5);
    g.stroke();
  }
  for (let k = 0; k < 9; k++) {
    const x = EX[0] + r() * W;
    if (Math.abs(x) < HW + 20) continue;
    g.fillStyle = 'rgba(150,164,190,.35)';
    g.beginPath();
    g.ellipse(x, BANK_B + 6, 40 + r() * 50, 6 + r() * 4, 0, Math.PI, 0);
    g.fill();
  }
  // The portal: wing walls sloping down into the snow either side, their copings with snow along them.
  for (const d of [-1, 1]) {
    const x0 = d * (HW - 4);
    const x1 = d * (HW + 70);
    g.save();
    g.beginPath();
    g.moveTo(x0, HW_TOP + 14);
    g.lineTo(x1, -10);
    g.lineTo(x1, 4);
    g.lineTo(x0, 4);
    g.closePath();
    g.fillStyle = '#26252a';
    g.fill();
    g.clip();
    ashlar(g, Math.min(x0, x1) - 10, HW_TOP + 10, Math.max(x0, x1) + 10, 6, r);
    g.fillStyle = 'rgba(4,6,12,.32)';
    g.fillRect(Math.min(x0, x1) - 10, HW_TOP, 100, 120);
    g.restore();
    g.fillStyle = '#3a3940';
    g.beginPath();
    g.moveTo(x0, HW_TOP + 9);
    g.lineTo(x1 + d * 3, -15);
    g.lineTo(x1 + d * 3, -8);
    g.lineTo(x0, HW_TOP + 16);
    g.fill();
    // /rate Dec 6 (mine): its snow was a straight-edged strip; now drifted along the coping, a lumpy crest and a ragged foot.
    const yAt = (u) => mix(HW_TOP + 5, -17, u) + Math.sin(Math.PI * u) * 4;
    const N = 32;
    const foot = [];
    g.fillStyle = '#a3afc6';
    g.beginPath();
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const x = mix(x0, x1 + d * 4, u);
      g.lineTo(x, yAt(u) - 2.6 * Math.max(0, Math.sin(u * 29 + d * 1.3)) - 1.3 * Math.max(0, Math.sin(u * 71 + d)) - r() * 1.1);
      foot.push([x, yAt(u) + 5.5 + r() * 1.4 - u * 2]);
    }
    for (let i = N; i >= 0; i--) g.lineTo(foot[i][0], foot[i][1]);
    g.fill();
    g.strokeStyle = 'rgba(232,240,252,.45)';
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 1; i < N; i++) {
      const u = i / N;
      g.lineTo(mix(x0, x1 + d * 4, u), yAt(u) - 2.1 * Math.max(0, Math.sin(u * 29 + d * 1.3)) - 1 * Math.max(0, Math.sin(u * 71 + d)) - 0.4);
    }
    g.stroke();
  }
  // The headwall's face: dressed stone, the opening, damp under the coping, moss low down.
  g.save();
  g.beginPath();
  g.rect(-HW, HW_TOP, HW * 2, -HW_TOP + 6);
  g.clip();
  g.fillStyle = '#1e1d22';
  g.fillRect(-HW, HW_TOP, HW * 2, -HW_TOP + 6);
  ashlar(g, -HW - 10, HW_TOP + 8, HW + 10, 6, r);
  for (let k = 0; k < 9; k++) {
    const x = -HW + 8 + r() * (HW * 2 - 16);
    const w = 4 + r() * 12;
    const h = 30 + r() * 70;
    g.fillStyle = vgrad(g, HW_TOP + 8, HW_TOP + 8 + h, [[0, 'rgba(6,8,10,.5)'], [1, 'rgba(6,8,10,0)']]);
    g.fillRect(x, HW_TOP + 8, w, h);
  }
  for (let k = 0; k < 40; k++) {
    g.fillStyle = r() < 0.5 ? 'rgba(40,58,42,.45)' : 'rgba(30,44,34,.5)';
    g.beginPath();
    g.ellipse(-HW + r() * HW * 2, -4 - r() * 18, 3 + r() * 6, 1.6 + r() * 2.4, 0, 0, TAU);
    g.fill();
  }
  g.restore();
  // The opening: black, the barrel's rings going away into it, a wet floor line converging, and far in the faint warm of a lamp.
  const mouth = (gg) => {
    gg.beginPath();
    gg.moveTo(-MR, 2);
    gg.lineTo(-MR, ARCH_Y);
    gg.arc(0, ARCH_Y, MR, Math.PI, 0);
    gg.lineTo(MR, 2);
    gg.closePath();
  };
  mouth(g);
  g.fillStyle = '#040507';
  g.fill();
  g.save();
  mouth(g);
  g.clip();
  glow(g, '255,150,70', -14, -26, 14, 0.12);
  for (let k = 1; k <= 4; k++) {
    const s = 1 - k * 0.17;
    g.strokeStyle = `rgba(70,62,58,${(0.42 - k * 0.08).toFixed(2)})`;
    g.lineWidth = 3 * s;
    g.beginPath();
    g.moveTo(-MR * s - k * 4, 2 - k * 2);
    g.lineTo(-MR * s - k * 4, ARCH_Y + k * 4);
    g.arc(-k * 4, ARCH_Y + k * 4, MR * s, Math.PI, 0);
    g.lineTo(MR * s - k * 4, 2 - k * 2);
    g.stroke();
  }
  g.strokeStyle = 'rgba(150,168,200,.25)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-MR, 0);
  g.lineTo(-22, -8);
  g.moveTo(MR, 0);
  g.lineTo(-10, -8);
  g.stroke();
  g.restore();
  // The arch: voussoirs round the opening, each a wedge with its own shade and a gap of mortar, the keystone bigger; the moon on
  // the right-hand ones.
  const N = 15;
  for (let k = 0; k < N; k++) {
    const a0 = Math.PI + (k / N) * Math.PI + 0.012;
    const a1 = Math.PI + ((k + 1) / N) * Math.PI - 0.012;
    const key = k === (N - 1) / 2;
    const ro = MR + (key ? 24 : 16 + r() * 3);
    g.fillStyle = key ? '#3b3a41' : STONE[Math.floor(r() * STONE.length)];
    g.beginPath();
    g.moveTo(Math.cos(a0) * MR, ARCH_Y + Math.sin(a0) * MR);
    g.lineTo(Math.cos(a0) * ro, ARCH_Y + Math.sin(a0) * ro);
    g.lineTo(Math.cos(a1) * ro, ARCH_Y + Math.sin(a1) * ro);
    g.lineTo(Math.cos(a1) * MR, ARCH_Y + Math.sin(a1) * MR);
    g.fill();
    g.strokeStyle = `rgba(170,188,222,${(0.06 + 0.12 * (k / N)).toFixed(2)})`;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(Math.cos(a0) * (ro - 0.6), ARCH_Y + Math.sin(a0) * (ro - 0.6));
    g.lineTo(Math.cos(a1) * (ro - 0.6), ARCH_Y + Math.sin(a1) * (ro - 0.6));
    g.stroke();
  }
  // The jambs: tall blocks down each side.
  for (const d of [-1, 1])
    for (let y = ARCH_Y, k = 0; y < 2; y += 14, k++) {
      g.fillStyle = STONE[(k + (d > 0 ? 2 : 0)) % STONE.length];
      g.fillRect(d < 0 ? -MR - 14 - (k % 2) * 4 : MR, y + 1, 14 + (k % 2) * 4, 12);
      g.fillStyle = 'rgba(170,186,220,.08)';
      g.fillRect(d < 0 ? -MR - 14 - (k % 2) * 4 : MR, y + 1, 14 + (k % 2) * 4, 1.2);
    }
  // Stains running down from the arch, rust from the grate's hinge.
  for (const [x, w, a] of [[-20, 5, 0.35], [6, 3, 0.3], [26, 6, 0.25]]) {
    g.fillStyle = vgrad(g, ARCH_Y - MR - 20, ARCH_Y - MR + 30, [[0, `rgba(6,8,8,${a})`], [1, 'rgba(6,8,8,0)']]);
    g.fillRect(x, ARCH_Y - MR - 20, w, 50);
  }
  g.fillStyle = vgrad(g, ARCH_Y - 30, ARCH_Y + 30, [[0, 'rgba(110,60,34,.5)'], [1, 'rgba(110,60,34,0)']]);
  g.fillRect(MR + 4, ARCH_Y - 30, 3, 60);
  // The grate: two bars left standing on the left, stubs top and bottom where the rest were cut, their ends bright; the cut panel
  // swung out and left leaning on the right wing wall, half sunk in the snow.
  g.strokeStyle = '#25282e';
  g.lineWidth = 3;
  for (const x of [-29, -18]) {
    g.beginPath();
    g.moveTo(x, ARCH_Y - Math.sqrt(MR * MR - x * x) + 1);
    g.lineTo(x, 2);
    g.stroke();
  }
  for (const x of [-7, 4, 15, 25]) {
    const top = ARCH_Y - Math.sqrt(MR * MR - x * x) + 1;
    g.beginPath();
    g.moveTo(x, top);
    g.lineTo(x, top + 8 + (x % 3));
    g.moveTo(x, 2);
    g.lineTo(x, -5 - (x % 4));
    g.stroke();
    // Cut fresh (Dec 5, latest, Adrian: "make those look like they are fresh cut"; Parker's, hours ahead): each end a slanted bright
    // face of bare steel, no rust or snow on it, a heat tint just behind it, straw then blue.
    for (const [y, dir] of [[top + 8 + (x % 3), 1], [-5 - (x % 4), -1]]) {
      g.fillStyle = 'rgba(150,104,40,.75)';
      g.fillRect(x - 1.5, y - dir * 4, 3, 2);
      g.fillStyle = 'rgba(70,88,150,.6)';
      g.fillRect(x - 1.5, y - dir * 6, 3, 1.6);
      g.fillStyle = '#eef3fa';
      g.beginPath();
      g.moveTo(x - 1.6, y - dir * 1.2);
      g.lineTo(x + 1.6, y + dir * 0.6);
      g.lineTo(x + 1.6, y - dir * 0.4);
      g.lineTo(x - 1.6, y - dir * 2.2);
      g.fill();
    }
  }
  // What the cutting left: filings sprayed bright over the snow under the mouth, a dark dust of grit, two offcuts lying where they fell.
  for (let k = 0; k < 46; k++) {
    const fx = -12 + (r() - 0.35) * 46;
    const fy = 1 + r() * 7;
    g.fillStyle = r() < 0.5 ? 'rgba(238,244,252,.85)' : 'rgba(40,36,34,.5)';
    g.fillRect(fx, fy, 0.9 + r(), 0.7);
  }
  g.strokeStyle = '#2a2d33';
  g.lineWidth = 2.6;
  for (const [ox, oy, ang, len] of [[-30, 6, 0.28, 13], [14, 8, -0.15, 10]]) {
    g.save();
    g.translate(ox, oy);
    g.rotate(ang);
    g.beginPath();
    g.moveTo(-len / 2, 0);
    g.lineTo(len / 2, 0);
    g.stroke();
    g.fillStyle = '#eef3fa';
    g.fillRect(len / 2 - 0.6, -1.4, 1.4, 2.8);
    g.fillRect(-len / 2 - 0.8, -1.4, 1.4, 2.8);
    g.restore();
  }
  g.fillStyle = '#25282e';
  g.fillRect(-MR, -3, 26, 3);
  g.save();
  g.translate(HW + 18, 2);
  g.rotate(-0.24);
  g.strokeStyle = '#1f2228';
  g.lineWidth = 2.6;
  g.strokeRect(-20, -50, 40, 50);
  for (let k = 1; k < 4; k++) {
    g.beginPath();
    g.moveTo(-20 + k * 10, -50);
    g.lineTo(-20 + k * 10, 0);
    g.stroke();
  }
  g.fillStyle = 'rgba(170,188,222,.3)';
  g.fillRect(-20, -51, 40, 1);
  g.restore();
  // The coping over the headwall: a thick slab, its top seen, snow on it with a rounded shoulder; icicles under it, uneven.
  g.fillStyle = '#3c3b42';
  g.fillRect(-HW - 8, HW_TOP - 6, HW * 2 + 16, 12);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(-HW - 8, HW_TOP + 4, HW * 2 + 16, 3);
  g.fillStyle = '#a7b3ca';
  g.beginPath();
  g.moveTo(-HW - 12, HW_TOP - 4);
  for (let x = -HW - 12; x <= HW + 12; x += 4) g.lineTo(x, HW_TOP - 10 - Math.sin(((x + HW) / (HW * 2)) * Math.PI) * 5 - Math.sin(x * 0.09) * 1.2 - Math.max(0, Math.sin(x * 0.21 + 0.7)) * 3.2 - Math.max(0, Math.sin(x * 0.067 + 2.1)) * 2.4);
  g.lineTo(HW + 12, HW_TOP - 2);
  g.quadraticCurveTo(HW + 4, HW_TOP + 1, HW - 4, HW_TOP - 2);
  g.lineTo(-HW + 4, HW_TOP - 2);
  g.quadraticCurveTo(-HW - 4, HW_TOP + 1, -HW - 12, HW_TOP - 4);
  g.fill();
  g.strokeStyle = 'rgba(235,242,252,.5)';
  g.lineWidth = 1.1;
  g.beginPath();
  for (let x = -HW - 4; x <= HW + 4; x += 4) g.lineTo(x, HW_TOP - 10.5 - Math.sin(((x + HW) / (HW * 2)) * Math.PI) * 5 - Math.sin(x * 0.09) * 1.2 - Math.max(0, Math.sin(x * 0.21 + 0.7)) * 3.2 - Math.max(0, Math.sin(x * 0.067 + 2.1)) * 2.4);
  g.stroke();
  // Its lip in shade (the moon is above it): a cool band along the snow's foot, so it reads as a drift on the slab, not a slab.
  g.fillStyle = 'rgba(52,62,86,.55)';
  g.beginPath();
  g.moveTo(-HW - 10, HW_TOP - 3.5);
  for (let x = -HW - 10; x <= HW + 10; x += 6) g.lineTo(x, HW_TOP - 4.5 - Math.max(0, Math.sin(x * 0.13)) * 1.2);
  g.lineTo(HW + 10, HW_TOP - 2);
  g.lineTo(-HW - 10, HW_TOP - 2);
  g.fill();
  g.fillStyle = 'rgba(200,216,240,.6)';
  for (let x = -HW + 4; x < HW - 4; ) {
    const l = r() < 0.3 ? 10 + r() * 16 : 3 + r() * 6;
    g.beginPath();
    g.moveTo(x - 1.6, HW_TOP + 6);
    g.lineTo(x + 1.6, HW_TOP + 6);
    g.lineTo(x + 0.2, HW_TOP + 6 + l);
    g.fill();
    x += 5 + r() * 19;
  }
  // Dead ivy over the top of the arch and down the left of the face: strands, leaf clumps along them.
  for (let k = 0; k < 7; k++) {
    const x0 = -HW + 6 + r() * 100;
    const len = 20 + r() * 56;
    g.strokeStyle = '#0d1210';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x0, HW_TOP + 4);
    const sw = (r() - 0.5) * 18;
    g.bezierCurveTo(x0 + sw, HW_TOP + len * 0.3, x0 - sw, HW_TOP + len * 0.7, x0 + sw * 0.5, HW_TOP + len);
    g.stroke();
    for (let j = 0; j < len / 7; j++) {
      const u = j / (len / 7);
      const lx = x0 + sw * (3 * u * (1 - u) * (1 - u) - 3 * u * u * (1 - u)) + sw * 0.5 * u * u * u;
      g.fillStyle = r() < 0.5 ? '#121a16' : '#18221c';
      g.beginPath();
      g.ellipse(lx + (r() - 0.5) * 6, HW_TOP + 4 + u * len, 2.6 + r() * 2, 1.6 + r() * 1.2, r() * 3, 0, TAU);
      g.fill();
    }
  }
  // The outflow: frozen into a pale tongue out of the mouth, across the bank and over its edge.
  g.fillStyle = 'rgba(150,180,214,.55)';
  g.beginPath();
  g.moveTo(-26, 0);
  g.quadraticCurveTo(-30, 5, -40, 9);
  g.lineTo(-6, 9);
  g.quadraticCurveTo(-10, 4, -8, 0);
  g.fill();
  g.fillStyle = 'rgba(220,236,252,.5)';
  g.fillRect(-26, 3, 12, 1);
  // Drifts against the portal's foot, over its bottom courses.
  for (const [x, w, h] of [[-HW - 50, 80, 11], [-HW + 8, 50, 7], [HW - 8, 56, 8], [HW + 64, 90, 13], [-MR - 14, 26, 4], [MR + 16, 28, 5]]) {
    g.fillStyle = '#7e8aa2';
    g.beginPath();
    g.ellipse(x, 4, w / 2, h, 0, Math.PI, 0);
    g.fill();
    g.fillStyle = 'rgba(220,230,246,.3)';
    g.beginPath();
    g.ellipse(x + w * 0.08, 4 - h * 0.55, w * 0.3, h * 0.35, 0, Math.PI, 0);
    g.fill();
  }
  // Bushes grown up against the portal's wings, darker than the snow round them; the cut panel's foot buried.
  const mid = seeded(902);
  for (const [x, w, h] of [[-HW - 70, 90, 60], [-HW - 10, 44, 34], [-HW - 150, 76, 48], [HW + 96, 80, 52], [HW + 170, 70, 44], [-320, 96, 56], [-440, 70, 42], [300, 84, 50], [420, 64, 40], [560, 90, 52], [720, 70, 44]])
    bush(g, x, -7, w, h, mid() < 0.5 ? '#0d141d' : '#111924', mid, { lit: 0.09, snow: 'rgba(170,186,214,.6)', snowK: 0.5 });
  // Rocks in the snow along the bank, their caps of snow.
  for (const [x, w] of [[-520, 26], [-250, 18], [260, 22], [560, 30], [700, 16], [820, 24]]) {
    g.fillStyle = '#1c222e';
    g.beginPath();
    g.ellipse(x, 6, w / 2, w * 0.32, 0, Math.PI, 0);
    g.fill();
    g.fillStyle = '#a3afc6';
    g.beginPath();
    g.ellipse(x - 1, 6 - w * 0.26, w * 0.38, w * 0.14, 0, Math.PI, 0);
    g.fill();
  }
  // The path he takes: snow trodden down along the bank's front, a little darker and flatter, its edges kicked up.
  g.fillStyle = 'rgba(70,84,110,.28)';
  g.beginPath();
  g.moveTo(-30, -2);
  for (let x = -30; x <= EX[1]; x += 20) g.lineTo(x, -3 + Math.sin(x * 0.05) * 0.8);
  for (let x = EX[1]; x >= -30; x -= 20) g.lineTo(x, 4 + Math.sin(x * 0.04) * 0.8);
  g.fill();
  g.fillStyle = 'rgba(200,212,232,.25)';
  for (let x = -20; x < EX[1]; x += 6 + r() * 10) g.fillRect(x, -4 + r() * 1.2, 2 + r() * 4, 1);
  // His prints coming along the bank from the right.
  for (let x = IN_AT + 10, k = 0; x < EX[1]; x += 12, k++) {
    g.fillStyle = 'rgba(50,62,86,.5)';
    g.beginPath();
    g.ellipse(x, 1 + (k % 2 ? 1.6 : -1.2), 3.2, 1.2, 0, 0, TAU);
    g.fill();
  }
  // The bank's front: its rounded, lit shoulder (the brightest line), then the face falling away into the dark of the drop.
  g.fillStyle = '#b4c0d6';
  g.beginPath();
  for (let x = EX[0]; x <= EX[1]; x += 12) g.lineTo(x, 8 + Math.sin(x * 0.041) * 0.8);
  for (let x = EX[1]; x >= EX[0]; x -= 12) g.lineTo(x, 13 + Math.sin(x * 0.041) * 0.8 + Math.sin(x * 0.13) * 0.6);
  g.fill();
  g.fillStyle = vgrad(g, 12, EY[1], [[0, '#1f2638'], [0.25, '#121826'], [1, '#04060a']]);
  g.beginPath();
  for (let x = EX[0]; x <= EX[1]; x += 12) g.lineTo(x, 12 + Math.sin(x * 0.041) * 0.8 + Math.sin(x * 0.13) * 0.6);
  g.lineTo(EX[1], EY[1]);
  g.lineTo(EX[0], EY[1]);
  g.fill();
  for (let x = EX[0]; x < EX[1]; x += 30 + r() * 80) {
    const w = 14 + r() * 40;
    const h = 8 + r() * 26;
    g.fillStyle = 'rgba(140,156,188,.06)';
    g.beginPath();
    g.moveTo(x, 12);
    g.bezierCurveTo(x + w * 0.1, 12 + h, x + w * 0.9, 12 + h * 0.8, x + w, 12);
    g.fill();
  }
  return c;
}
// The bush by the portal he brushes past, live (it sways after him).
const brushSprite = () =>
  sprite('sw-brush', [-46, -56, 92, 60], (g) => {
    bush(g, 0, 2, 74, 46, '#0e151f', seeded(333), { lit: 0.1, snow: 'rgba(170,186,214,.6)', snowK: 0.55 });
  });
// Near bushes passing in front of the lens, almost black.
const nearSprite = (k) =>
  sprite(`sw-near${k}`, [-120, -150, 240, 156], (g) => {
    bush(g, 0, 4, 200 - k * 30, 130 - k * 20, '#05070b', seeded(4000 + k), { lit: 0.05, snow: 'rgba(120,136,168,.35)', snowK: 0.4 });
  });
const NEAR = [[-250, 0, 1], [300, 1, -1], [640, 2, 1], [860, 0, -1]];
const NEAR_P = 1.7;
const NEAR_Y = 84;

// ---------- WALK and BREAK: one long side-on tunnel, going left ----------
// The walkway's top is y 0 (its back edge -14), its face down to the water at 34, the water to 170; the wall up to the spring at -180,
// the vault's underside over that to -340. The collapse: the gap between GAP[0] and GAP[1].
const X0 = -2300;
const X1 = 1500;
const Y0 = -340;
const Y1 = 170;
const WATER = 34;
const SPRING = -180;
const RIBS = [-1950, -1500, -1050, -600, -150, 250, 640, 1060, 1420];
const GRATE = 800;
const BAY = 450;
const LANTERN = [BAY + 36, -112];
// Lamps the Boss's men hung along the way, each its own pool of warm light.
const LAMPS = [LANTERN, [-380, -118], [-1660, -110]];
const GAP = [-1330, -1205];
const PUDDLE = [600, 40];
// Near piers sliding past (kept off the gap's landing).
const PIERS = [-2100, -800, -250, 300, 850, 1400];
const PIER_P = 1.4;
const STACK = [[BAY - 74, 64, 0, 'crown'], [BAY - 8, 52, 0, 'wine'], [BAY + 46, 40, 0, 'keg'], [BAY - 62, 58, 1, 'crown']];
const RATS = [[640, 0.9], [668, 1.1], [610, 1]];
// Drips off the vault: x, period, phase; where each lands.
const DRIPS = [[520, 2300, 0], [700, 3100, 900], [905, 2700, 400], [380, 3500, 1700], [-1100, 2600, 300], [-1420, 2900, 1200], [-1530, 3300, 200], [-980, 2400, 800]];
// His walk: from W_FROM at W_PACE, a stop by the crates; the break's approach, the run and the jump.
const W_FROM = 900;
const W_PACE = 88;
const STOP_X = BAY + 46;
const B_FROM = -985;
const BRINK = GAP[1] + 18;
const BACK_D = 60;
const RUN_V = 210;
const JUMP_AT = GAP[1] + 14;
const JUMP_MS = 1000;
const LAND_X = GAP[0] - 46;

const BRICK = ['#3e3229', '#45372c', '#382d25', '#4b3c30', '#3c3a33', '#463629'];
// Brick, one by one: each its own length and shade, its top catching the light, its foot in shade; a few chipped, a few gone.
// /rate Dec 6 (mine): it read as one regular field everywhere. Now a broad tone that drifts across the wall (damp patches, a lighter
// stretch, a soot shadow), now and then a short header in the course, a newer brick, a patch repointed lighter, a corner knocked off.
const brickTone = (x, y) => Math.sin(x * 0.011 + y * 0.019 + 1.3) + Math.sin(x * 0.027 - y * 0.013) * 0.7 + Math.sin(y * 0.041 + x * 0.006) * 0.4;
function brick(g, x0, y0, x1, y1, r, shades = BRICK, h = 9) {
  for (let y = y0, row = 0; y < y1; y += h, row++)
    for (let x = x0 - (row % 2) * 13 - r() * 6; x < x1; ) {
      const w = r() < 0.1 ? 9 + r() * 4 : 18 + r() * 12;
      const v = r();
      const tone = brickTone(x + w / 2, y);
      if (v < 0.02) {
        g.fillStyle = '#0b0908';
        g.fillRect(x + 1, y + 1, w - 1.6, h - 1.8);
        g.fillStyle = 'rgba(255,230,190,.06)';
        g.fillRect(x + 1, y + h - 2, w - 1.6, 1);
      } else {
        g.fillStyle = shades[Math.floor(r() * shades.length)];
        g.fillRect(x + 1, y + 1, w - 1.6, h - 1.8);
        g.fillStyle = 'rgba(255,232,196,.07)';
        g.fillRect(x + 1, y + 1, w - 1.6, 1);
        g.fillStyle = 'rgba(0,0,0,.22)';
        g.fillRect(x + 1, y + h - 2.2, w - 1.6, 1.4);
        if (v > 0.94) {
          g.fillStyle = 'rgba(0,0,0,.35)';
          g.beginPath();
          g.moveTo(x + w - 1, y + 1);
          g.lineTo(x + w - 6, y + 1);
          g.lineTo(x + w - 1, y + 5);
          g.fill();
        } else if (v > 0.9) {
          // A newer brick, redder and cleaner.
          g.fillStyle = 'rgba(150,72,44,.22)';
          g.fillRect(x + 1, y + 1, w - 1.6, h - 1.8);
        }
        // The wall's broad tone: damp and soot where it dips, a lighter stretch where it rises.
        if (tone < -0.9) {
          g.fillStyle = `rgba(0,0,0,${Math.min(0.3, (-tone - 0.9) * 0.28).toFixed(3)})`;
          g.fillRect(x + 1, y + 1, w - 1.6, h - 1.8);
        } else if (tone > 1.1) {
          g.fillStyle = `rgba(255,236,206,${Math.min(0.08, (tone - 1.1) * 0.09).toFixed(3)})`;
          g.fillRect(x + 1, y + 1, w - 1.6, h - 1.8);
        }
      }
      // Repointed lighter here and there: the mortar joint under the brick picks up.
      if (tone > 0.6 && tone < 0.75) {
        g.fillStyle = 'rgba(190,176,150,.12)';
        g.fillRect(x, y + h - 1, w, 1);
      }
      x += w;
    }
}
function bakeTunnel(px) {
  const c = canvas((X1 - X0) * px, (Y1 - Y0) * px);
  const g = c.getContext('2d');
  g.scale(px, px);
  g.translate(-X0, -Y0);
  const r = seeded(4410);
  // The wall: mortar, then brick; big damp patches, salt bloom under the joints, streaks down from the vault, a tide line, moss.
  g.fillStyle = '#1a1613';
  g.fillRect(X0, Y0, X1 - X0, -Y0 + 20);
  brick(g, X0, SPRING, X1, -12, r);
  for (let k = 0; k < 40; k++) glow(g, '6,8,6', X0 + r() * (X1 - X0), SPRING + 30 + r() * 140, 60 + r() * 120, 0.25 + r() * 0.25, 30 + r() * 50);
  for (let k = 0; k < 60; k++) {
    const x = X0 + r() * (X1 - X0);
    const y = SPRING + 10 + r() * 120;
    const h = 14 + r() * 40;
    g.fillStyle = vgrad(g, y, y + h, [[0, 'rgba(200,196,180,.12)'], [1, 'rgba(200,196,180,0)']]);
    g.fillRect(x, y, 3 + r() * 10, h);
  }
  for (let x = X0; x < X1; x += 24 + r() * 60) {
    const w = 6 + r() * 16;
    const h = 40 + r() * 120;
    g.fillStyle = vgrad(g, SPRING, SPRING + h, [[0, 'rgba(10,12,10,.45)'], [1, 'rgba(10,12,10,0)']]);
    g.fillRect(x, SPRING, w, h);
  }
  // The tide line: where the water's stood, pale over dark.
  g.fillStyle = 'rgba(10,14,12,.35)';
  g.fillRect(X0, -46, X1 - X0, 34);
  g.strokeStyle = 'rgba(180,176,160,.16)';
  g.lineWidth = 1.5;
  g.beginPath();
  for (let x = X0; x <= X1; x += 14) g.lineTo(x, -46 + Math.sin(x * 0.03) * 1.5 + Math.sin(x * 0.11) * 0.8);
  g.stroke();
  for (let x = X0; x < X1; x += 5 + r() * 12) {
    g.fillStyle = r() < 0.5 ? 'rgba(42,62,38,.5)' : 'rgba(54,78,46,.45)';
    g.beginPath();
    g.ellipse(x, -16 - r() * 12, 2 + r() * 5, 1.5 + r() * 3, 0, 0, TAU);
    g.fill();
  }
  // The vault's underside: courses running toward us, darker as it rises, its stones' ends staggered.
  for (let y = SPRING, row = 0; y > Y0; y -= 9, row++) {
    const u = (SPRING - y) / (SPRING - Y0);
    for (let x = X0 - (row % 2) * 15; x < X1; x += 30) {
      const v = r() * 6;
      g.fillStyle = `rgb(${Math.round(46 - 22 * u + v)},${Math.round(40 - 20 * u + v)},${Math.round(34 - 18 * u + v)})`;
      g.fillRect(x + 1, y - 8, 28.4, 7.4);
    }
  }
  // The spring course: dressed stones, each its own length, their tops lit.
  for (let x = X0; x < X1; ) {
    const w = 40 + r() * 40;
    g.fillStyle = r() < 0.5 ? '#4a4036' : '#43392f';
    g.fillRect(x + 1, SPRING - 7, w - 2, 10);
    g.fillStyle = 'rgba(255,240,210,.1)';
    g.fillRect(x + 1, SPRING - 7, w - 2, 1.4);
    x += w;
  }
  // Roots through the vault: dark threads hanging from its cracks, forked.
  for (let k = 0; k < 14; k++) {
    const x = X0 + r() * (X1 - X0);
    const y = SPRING - 20 - r() * 100;
    g.strokeStyle = 'rgba(20,16,12,.85)';
    g.lineWidth = 1 + r();
    const l = 30 + r() * 60;
    g.beginPath();
    g.moveTo(x, y);
    g.bezierCurveTo(x + 6, y + l * 0.4, x - 4, y + l * 0.7, x + 2, y + l);
    g.moveTo(x + 2, y + l * 0.45);
    g.quadraticCurveTo(x + 10, y + l * 0.6, x + 9, y + l * 0.85);
    g.stroke();
  }
  // The vault's ribs: brick arches across it, their piers standing proud of the wall.
  for (const x of RIBS) {
    g.fillStyle = '#3a3028';
    g.fillRect(x - 22, Y0, 44, -Y0 - 12);
    brick(g, x - 22, SPRING + 4, x + 22, -12, seeded(x + 9000), ['#3c322a', '#43372d', '#382f27']);
    for (let y = SPRING; y > Y0; y -= 11) {
      g.fillStyle = Math.round(y / 11) % 2 ? '#3f342b' : '#352c24';
      g.fillRect(x - 22, y - 10, 44, 10);
    }
    // Rounded across: lit on its left, turning into shade on its right, a dark gap where it leaves the wall.
    g.fillStyle = hgrad(g, x - 22, x + 22, [[0, 'rgba(255,236,200,.16)'], [0.3, 'rgba(255,236,200,0)'], [0.6, 'rgba(0,0,0,.12)'], [1, 'rgba(0,0,0,.5)']]);
    g.fillRect(x - 22, Y0, 44, -Y0 - 12);
    g.fillStyle = hgrad(g, x + 22, x + 34, [[0, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(x + 22, SPRING, 12, -SPRING - 12);
    // Its plinth: a wider stone at the foot, its top lit.
    g.fillStyle = '#4a4036';
    g.fillRect(x - 26, -34, 52, 22);
    g.fillStyle = 'rgba(255,240,210,.12)';
    g.fillRect(x - 26, -34, 52, 1.5);
    g.fillStyle = hgrad(g, x - 26, x + 26, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
    g.fillRect(x - 26, -32, 52, 20);
    g.fillStyle = 'rgba(42,62,38,.4)';
    for (let k = 0; k < 6; k++) g.fillRect(x - 22 + r() * 40, -40 - r() * 20, 3 + r() * 4, 6 + r() * 10);
  }
  // The crates' bay: an arched recess, older brick inside.
  {
    const w = 170;
    const top = -170;
    g.fillStyle = '#0f0d0c';
    g.beginPath();
    g.moveTo(BAY - w / 2, -12);
    g.lineTo(BAY - w / 2, top + w / 2);
    g.arc(BAY, top + w / 2, w / 2, Math.PI, 0);
    g.lineTo(BAY + w / 2, -12);
    g.fill();
    g.save();
    g.clip();
    brick(g, BAY - w / 2, top, BAY + w / 2, -12, seeded(77), ['#221c18', '#28211b', '#1e1915']);
    g.fillStyle = vgrad(g, top, -12, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,.1)']]);
    g.fillRect(BAY - w / 2, top, w, -12 - top);
    g.restore();
    g.save();
    g.translate(BAY, top + w / 2);
    for (let k = 0; k <= 16; k++) {
      g.save();
      g.rotate(Math.PI + (k / 16) * Math.PI);
      g.fillStyle = k % 2 ? '#3d342b' : '#493e33';
      g.fillRect(w / 2, -4.5, 13, 8);
      g.restore();
    }
    g.restore();
  }
  // Dec 5, latest (Adrian): a vent up high over the crates, the way Parker took hours ahead (Chapter 2; the Sniper never thinks of it).
  // In the bay's back wall under its arch, over the top crate. A square duct mouth, its depth going up into the dark; the louvred grille hanging open off its one screw left, the
  // other three holes bright where they were backed out; scuffs down the brick from it to the stack's top, the lid's dust wiped.
  {
    const vx = BAY - 44;
    const vy = -154;
    const vw = 28;
    const vh = 20;
    g.fillStyle = '#3a332b';
    g.fillRect(vx - 4, vy - 4, vw + 8, vh + 8);
    g.fillStyle = '#060505';
    g.fillRect(vx, vy, vw, vh);
    g.fillStyle = '#16120f';
    g.beginPath();
    g.moveTo(vx, vy + vh);
    g.lineTo(vx + 6, vy + vh - 6);
    g.lineTo(vx + vw - 6, vy + vh - 6);
    g.lineTo(vx + vw, vy + vh);
    g.fill();
    g.fillStyle = 'rgba(0,0,0,.5)';
    g.fillRect(vx - 4, vy + vh + 4, vw + 8, 2);
    for (const [hx, hy] of [[vx + vw - 1, vy + 1], [vx + 1, vy + vh - 1], [vx + vw - 1, vy + vh - 1]]) {
      g.fillStyle = '#d8dee6';
      g.fillRect(hx - 1, hy - 1, 2, 2);
    }
    g.save();
    g.translate(vx + 1, vy + 1);
    g.rotate(0.62);
    g.fillStyle = '#2b2e33';
    g.fillRect(-1, -1, vw, vh);
    for (let y = 3; y < vh - 2; y += 4) {
      g.fillStyle = '#1a1c20';
      g.fillRect(1, y, vw - 4, 2);
      g.fillStyle = 'rgba(170,180,196,.25)';
      g.fillRect(1, y + 2, vw - 4, 0.7);
    }
    g.fillStyle = '#9aa2ac';
    g.fillRect(-1, -1, 2.2, 2.2);
    g.restore();
    g.fillStyle = 'rgba(12,10,8,.35)';
    for (const [sx, sy, sw] of [[vx + 8, vy + 27, 7], [vx + 15, vy + 34, 6]]) g.fillRect(sx, sy, sw, 2.4);
  }
  // The street grate's hole in the vault: the night behind its bars.
  {
    const y = Y0 + 6;
    g.fillStyle = '#8f9bb0';
    g.fillRect(GRATE - 28, y, 56, 12);
    for (let k = 0; k < 7; k++) {
      g.fillStyle = '#0d0e10';
      g.fillRect(GRATE - 26 + k * 8.4, y, 2.6, 12);
    }
  }
  // A pipe along the wall, sagging between its brackets; rust under each joint, a drip of it down the brick.
  {
    const py = -132;
    const sag = (x) => py + Math.sin(((x - X0) / 260) * Math.PI) ** 2 * 3;
    g.strokeStyle = '#1d1e20';
    g.lineWidth = 12;
    g.beginPath();
    for (let x = X0; x <= X1; x += 10) g.lineTo(x, sag(x));
    g.stroke();
    g.strokeStyle = 'rgba(160,150,130,.22)';
    g.lineWidth = 2;
    g.beginPath();
    for (let x = X0; x <= X1; x += 10) g.lineTo(x, sag(x) - 4.5);
    g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.4)';
    g.lineWidth = 2;
    g.beginPath();
    for (let x = X0; x <= X1; x += 10) g.lineTo(x, sag(x) + 5);
    g.stroke();
    for (let x = X0; x < X1; x += 260) {
      g.fillStyle = '#2a2a2c';
      g.fillRect(x - 3, py - 9, 6, 18);
      g.fillStyle = vgrad(g, py + 8, py + 70, [[0, 'rgba(110,58,30,.45)'], [1, 'rgba(110,58,30,0)']]);
      g.fillRect(x - 1.5, py + 8, 3, 20 + r() * 50);
    }
  }
  // The water: dark, deeper away from us, the wall's dark laid in it.
  g.fillStyle = vgrad(g, WATER, Y1, [[0, '#0c1414'], [0.3, '#101a19'], [1, '#080c0c']]);
  g.fillRect(X0, WATER, X1 - X0, Y1 - WATER);
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.fillRect(X0, WATER, X1 - X0, 10);
  // Its surface: a soft lighter band out from under the walkway's shadow, slow streaks on it.
  g.fillStyle = vgrad(g, WATER + 8, WATER + 60, [[0, 'rgba(110,130,140,0)'], [0.3, 'rgba(110,130,140,.12)'], [1, 'rgba(110,130,140,0)']]);
  g.fillRect(X0, WATER + 8, X1 - X0, 52);
  for (let k = 0; k < 220; k++) {
    g.fillStyle = `rgba(150,170,178,${(0.05 + r() * 0.08).toFixed(3)})`;
    g.fillRect(X0 + r() * (X1 - X0), WATER + 12 + r() * 80, 10 + r() * 40, 1);
  }
  // The walkway: its face of dressed blocks (joints that lean a touch), the wet band, moss; its top seen from above; a rounded edge.
  const walk = (a, b) => {
    // /rate Dec 6 (mine): the front was one flat band of slabs. Now two courses of dressed blocks, the lower one set back a hair and
    // offset, each its own tone, a lit top edge, a shade under it, corners knocked off, rust and damp streaks run down, the whole face
    // darkening into the water.
    const MID = 8 + (WATER - 8) * 0.48;
    g.fillStyle = '#26221e';
    g.fillRect(a, 8, b - a, WATER - 8);
    for (const [y0, y1, off, inset] of [[8, MID, 0, 0], [MID, WATER, 31, 1.2]]) {
      for (let x = a - off - r() * 10; x < b; ) {
        const w = 40 + r() * 34;
        const xa = Math.max(a, x);
        const xb = Math.min(b, x + w);
        if (xb > xa + 2) {
          const v = r();
          g.fillStyle = v < 0.35 ? '#3d372f' : v < 0.7 ? '#38322b' : v < 0.9 ? '#423b33' : '#332e28';
          const c = 1.5 + r() * 2.5;
          g.beginPath();
          g.moveTo(xa + 0.8 + inset, y0 + 0.8 + (xa === x ? c * 0.6 : 0));
          g.lineTo(xa + 0.8 + inset + (xa === x ? c : 0), y0 + 0.8);
          g.lineTo(xb - 0.8 - c * 0.5, y0 + 0.8);
          g.lineTo(xb - 0.8, y0 + 0.8 + c * 0.5);
          g.lineTo(xb - 0.8 + (r() - 0.5), y1 - 0.8);
          g.lineTo(xa + 0.8 + inset + (r() - 0.5), y1 - 0.8);
          g.fill();
          g.fillStyle = 'rgba(255,236,206,.08)';
          g.fillRect(xa + 2 + inset, y0 + 1, xb - xa - 4, 1);
          g.fillStyle = 'rgba(0,0,0,.2)';
          g.fillRect(xa + 1 + inset, y1 - 2.4, xb - xa - 2, 1.6);
          // Streaks down from the top: rust under a bracket, lime where water ran.
          if (r() < 0.45) {
            const sx = xa + 4 + r() * (xb - xa - 8);
            const len = 5 + r() * (y1 - y0 - 4);
            g.fillStyle = r() < 0.5 ? 'rgba(120,70,40,.16)' : 'rgba(200,196,176,.08)';
            g.beginPath();
            g.moveTo(sx - 1.4, y0 + 1);
            g.lineTo(sx + 1.4, y0 + 1);
            g.lineTo(sx + 0.3, y0 + 1 + len);
            g.fill();
          }
        }
        x += w;
      }
    }
    g.fillStyle = vgrad(g, 8, WATER, [[0, 'rgba(0,0,0,0)'], [0.55, 'rgba(0,0,0,.12)'], [1, 'rgba(0,0,0,.4)']]);
    g.fillRect(a, 8, b - a, WATER - 8);
    // The tide line: damp up from the water, its top ragged (it wicks higher at the joints), never a ruled band.
    g.fillStyle = 'rgba(14,20,16,.55)';
    g.beginPath();
    g.moveTo(a, WATER);
    for (let x = a; x <= b; x += 5) g.lineTo(x, WATER - 9 - Math.sin(x * 0.09) * 1.5 - Math.max(0, Math.sin(x * 0.023 + 1.1)) * 4 - r() * 1.2);
    g.lineTo(b, WATER);
    g.fill();
    for (let x = a; x < b; x += 6 + r() * 14) {
      g.fillStyle = r() < 0.5 ? 'rgba(52,74,46,.5)' : 'rgba(64,90,54,.4)';
      g.beginPath();
      g.ellipse(x, WATER - 9 - r() * 5, 2 + r() * 4, 1.4 + r() * 2, 0, 0, TAU);
      g.fill();
    }
    for (let x = a; x < b; ) {
      const w = 60 + r() * 30;
      const v = r();
      g.fillStyle = v < 0.4 ? '#58524a' : v < 0.8 ? '#5e574e' : '#514b44';
      g.beginPath();
      g.moveTo(x + 1, -14);
      g.lineTo(Math.min(b, x + w), -14);
      g.lineTo(Math.min(b, x + w) - 3, 6);
      g.lineTo(x - 2, 6);
      g.fill();
      if (r() < 0.4) {
        g.fillStyle = 'rgba(20,18,16,.25)';
        g.beginPath();
        g.ellipse(x + 20 + r() * 30, -3, 10 + r() * 8, 3, 0, 0, TAU);
        g.fill();
      }
      if (r() < 0.3) {
        g.strokeStyle = 'rgba(0,0,0,.3)';
        g.lineWidth = 0.8;
        g.beginPath();
        const cx = x + 10 + r() * (w - 20);
        g.moveTo(cx, -14);
        g.lineTo(cx + 4, -6);
        g.lineTo(cx + 1, 4);
        g.stroke();
      }
      x += w;
    }
    // The rounded shoulder: lit on top, its shade under it, swelling and dipping, worn down in places. /rate Dec 6 (mine): its crest and
    // its shade were ruled fills; now both follow the shoulder, the crest brighter where it's worn smooth, the shade in two soft bands.
    const top = (x) => 4 + Math.sin(x * 0.05) * 0.9 + Math.max(0, Math.sin(x * 0.013 + 0.4)) * 1.1;
    const bot = (x) => 8.4 + Math.sin(x * 0.05) * 0.6 + Math.sin(x * 0.031 + 2) * 0.7;
    g.fillStyle = '#6a6258';
    g.beginPath();
    for (let x = a; x <= b; x += 6) g.lineTo(x, top(x));
    for (let x = b; x >= a; x -= 6) g.lineTo(x, bot(x));
    g.fill();
    g.fillStyle = 'rgba(0,0,0,.18)';
    g.beginPath();
    for (let x = a; x <= b; x += 6) g.lineTo(x, (top(x) + bot(x)) / 2 + 0.6);
    for (let x = b; x >= a; x -= 6) g.lineTo(x, bot(x));
    g.fill();
    for (let x = a; x < b; x += 6) {
      g.strokeStyle = `rgba(255,240,210,${(0.1 + 0.08 * Math.max(0, Math.sin(x * 0.021 + 1))).toFixed(3)})`;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x, top(x) + 0.5);
      g.lineTo(x + 6, top(x + 6) + 0.5);
      g.stroke();
    }
    for (const [d, al] of [[0, 0.34], [3, 0.16]]) {
      g.fillStyle = `rgba(0,0,0,${al})`;
      g.beginPath();
      for (let x = a; x <= b; x += 6) g.lineTo(x, bot(x) + d);
      for (let x = b; x >= a; x -= 6) g.lineTo(x, bot(x) + d + 3 + Math.sin(x * 0.07) * 0.6);
      g.fill();
    }
  };
  walk(X0, GAP[0]);
  walk(GAP[1], X1);
  // Puddles on the walkway: dark, a sheen along their far edge.
  for (const [x, w] of [PUDDLE, [180, 30], [-560, 36], [-1700, 44]]) {
    g.fillStyle = 'rgba(8,10,10,.55)';
    g.beginPath();
    g.ellipse(x, -4, w / 2, 4, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(170,180,190,.18)';
    g.beginPath();
    g.ellipse(x, -6.5, w * 0.4, 1.2, 0, 0, TAU);
    g.fill();
  }
  // Dec 6 (Adrian, of my pitch B: someone went through just ahead, "subtle details, but not that obvious unless you know what's
  // happening"; no people, nothing he reacts to). Parker's (docs/story.md ledger: in by the grate, up the crates to the vent): wet prints
  // out of the big puddle toward the Boss's stack, the steps shortening, ending at its foot; nothing past it.
  for (let k = 0; k < 4; k++) {
    const a = 0.27 - k * 0.035;
    const x = PUDDLE[0] - PUDDLE[1] / 2 - 5 - k * (19 - k * 2);
    const y = k % 2 ? -9.5 : -5;
    g.fillStyle = `rgba(10,12,12,${a.toFixed(3)})`;
    g.beginPath();
    g.ellipse(x, y, 3.4, 1.4, -0.05, 0, TAU);
    g.ellipse(x + 5.6, y + 0.2, 1.9, 1.2, 0, 0, TAU);
    g.fill();
  }
  // /rate Dec 6 (mine, docs/2.5d.md 12: a hole's back wall runs down to the bottom): through the collapse the tunnel's wall goes on down
  // to the water, its bricks wet and darker going down, slime at the tide line, instead of a dark box under the walkway.
  g.save();
  g.beginPath();
  g.rect(GAP[0] - 2, -14, GAP[1] - GAP[0] + 4, WATER + 14);
  g.clip();
  brick(g, GAP[0] - 20, -14, GAP[1] + 20, WATER + 2, r, ['#2c241e', '#30271f', '#28211b', '#342a22']);
  g.fillStyle = vgrad(g, -14, WATER, [[0, 'rgba(0,0,0,.25)'], [0.7, 'rgba(0,0,0,.55)'], [1, 'rgba(6,10,8,.75)']]);
  g.fillRect(GAP[0] - 2, -14, GAP[1] - GAP[0] + 4, WATER + 14);
  g.fillStyle = 'rgba(40,56,36,.5)';
  g.beginPath();
  g.moveTo(GAP[0] - 2, WATER - 6);
  for (let x = GAP[0]; x <= GAP[1] + 2; x += 6) g.lineTo(x, WATER - 8 - Math.max(0, Math.sin(x * 0.17)) * 3 - r() * 1.5);
  g.lineTo(GAP[1] + 2, WATER + 2);
  g.lineTo(GAP[0] - 2, WATER + 2);
  g.fill();
  // The walkway's slab seen cut where it broke off, in the wall's shade under each end.
  g.fillStyle = hgrad(g, GAP[0], GAP[0] + 26, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(GAP[0], -14, 26, WATER + 14);
  g.fillStyle = hgrad(g, GAP[1], GAP[1] - 26, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(GAP[1] - 26, -14, 26, WATER + 14);
  g.restore();
  // The collapse: broken slab ends, slabs fallen tilted into the channel, the wall above holed and dropped.
  for (const [ex, d] of [[GAP[0], 1], [GAP[1], -1]]) {
    g.fillStyle = '#2c2722';
    g.beginPath();
    g.moveTo(ex, -14);
    g.lineTo(ex + d * 10, -4);
    g.lineTo(ex + d * 4, 10);
    g.lineTo(ex + d * 14, 22);
    g.lineTo(ex + d * 6, WATER);
    g.lineTo(ex - d * 2, WATER);
    g.lineTo(ex - d * 2, -14);
    g.fill();
  }
  for (const [x, y, w, a] of [[GAP[0] + 30, WATER + 6, 46, 0.5], [GAP[0] + 70, WATER + 12, 38, -0.4], [GAP[1] - 20, WATER + 4, 30, 0.9]]) {
    // /rate Dec 6 (mine): were plain rectangles over the water; now broken slabs, ragged where they snapped, sunk to the waterline.
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = '#4c463e';
    g.beginPath();
    g.moveTo(-w / 2 + 1, -6);
    g.lineTo(w / 2 - 4, -6);
    g.lineTo(w / 2, -3);
    g.lineTo(w / 2 - 3, 0);
    g.lineTo(w / 2 + 1, 3);
    g.lineTo(w / 2 - 2, 6);
    g.lineTo(-w / 2 + 3, 6);
    g.lineTo(-w / 2 - 1, 2);
    g.lineTo(-w / 2 + 2, -1);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,240,210,.12)';
    g.fillRect(-w / 2 + 1, -6, w - 5, 1.6);
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(-w / 2 + 2, 2, w - 4, 4);
    g.restore();
  }
  // The channel over their lower halves: dark water from just under its surface.
  g.fillStyle = 'rgba(8,13,16,.72)';
  g.fillRect(GAP[0] - 4, WATER + 7, GAP[1] - GAP[0] + 8, 40);
  // The vault broken open over the gap: the street's night through a ragged hole, its broken courses, the back wall cracked under it,
  // rubble along the walkway's ends.
  {
    const cx = (GAP[0] + GAP[1]) / 2 + 10;
    const hole = [];
    for (let k = 0; k <= 16; k++) {
      const a = Math.PI + (k / 16) * Math.PI;
      const rr = 70 + Math.sin(k * 2.3) * 12 + (k % 3) * 5;
      hole.push([cx + Math.cos(a) * rr * 1.1 + (r() - 0.5) * 8, Y0 + 30 + r() * 12 + Math.abs(Math.sin(a)) * 60]);
    }
    g.fillStyle = vgrad(g, Y0, Y0 + 100, [[0, '#2a3854'], [1, '#18202f']]);
    g.beginPath();
    g.moveTo(hole[0][0], Y0);
    for (const [x, y] of hole) g.lineTo(x, y);
    g.lineTo(hole[hole.length - 1][0], Y0);
    g.fill();
    g.strokeStyle = '#4a3e33';
    g.lineWidth = 5;
    g.beginPath();
    for (const [x, y] of hole) g.lineTo(x, y);
    g.stroke();
    // Snow lying on the broken lip.
    g.strokeStyle = 'rgba(190,204,226,.6)';
    g.lineWidth = 2;
    g.beginPath();
    for (const [x, y] of hole.slice(2, 15)) g.lineTo(x, y - 3);
    g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.6)';
    g.lineWidth = 1.4;
    for (const [x0, len, lean] of [[cx - 50, 120, -14], [cx + 30, 90, 10], [cx - 10, 150, 4]]) {
      g.beginPath();
      let x = x0;
      let y = SPRING;
      g.moveTo(x, y);
      for (let j = 0; j < 6; j++) {
        x += lean * 0.2 + (j % 2 ? 4 : -4);
        y += len / 6;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    for (let k = 0; k < 14; k++) {
      const x = GAP[0] - 40 + r() * 30 + (k % 2 ? GAP[1] - GAP[0] + 50 : 0);
      g.fillStyle = r() < 0.5 ? '#3a342d' : '#2a2520';
      g.beginPath();
      g.ellipse(x, -12 - r() * 4, 5 + r() * 7, 3 + r() * 3, r(), 0, TAU);
      g.fill();
    }
  }
  // The Boss's stack in the bay, its tarp's edge, the rope and a sack at its foot.
  for (const [x, w, row, kind] of STACK) {
    const top = -12 - CRATE_H * (row + 1);
    paintPiece(g, x, w, top, CRATE_H, kind, Math.round(x));
    g.fillStyle = '#5b4732';
    g.beginPath();
    g.moveTo(x, top);
    g.lineTo(x + 3, top - 6);
    g.lineTo(x + w - 3, top - 6);
    g.lineTo(x + w, top);
    g.fill();
  }
  // Parker's too: the top crate's lid prised and set back a hair off true (a dark sliver under its edge at one end, two bright bites in
  // the wood where a bar went in). Never pointed at.
  {
    const [x, w, row] = STACK[3];
    const top = -12 - CRATE_H * (row + 1);
    g.fillStyle = 'rgba(0,0,0,.55)';
    g.beginPath();
    g.moveTo(x + 3, top + 1);
    g.lineTo(x + w * 0.42, top + 1);
    g.lineTo(x + 3, top + 2.6);
    g.fill();
    g.fillStyle = 'rgba(214,186,140,.5)';
    g.fillRect(x + 7, top + 1, 1.6, 1.2);
    g.fillRect(x + 12.5, top + 1.2, 1.3, 1);
  }
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.beginPath();
  g.ellipse(BAY + 6, -11, 92, 4, 0, 0, TAU);
  g.fill();
  g.strokeStyle = '#6b5a3c';
  g.lineWidth = 2;
  for (let k = 0; k < 4; k++) {
    g.beginPath();
    g.ellipse(BAY + 104, -14 - k * 2, 13 - k, 3.6, 0, 0, TAU);
    g.stroke();
  }
  g.fillStyle = '#4a3e2c';
  g.beginPath();
  g.ellipse(BAY - 96, -20, 14, 11, 0.1, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(255,230,180,.08)';
  g.beginPath();
  g.ellipse(BAY - 92, -26, 7, 4, 0.1, 0, TAU);
  g.fill();
  for (const [lx, ly] of LAMPS) {
    // A bracket in the wall, the wire down, the lamp.
    g.fillStyle = '#1c1c1e';
    g.fillRect(lx - 10, -172, 14, 3);
    g.strokeStyle = '#151515';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(lx, -170);
    g.lineTo(lx, ly - 8);
    g.stroke();
    g.fillStyle = '#1c1a17';
    g.fillRect(lx - 6, ly - 9, 12, 3);
    g.fillRect(lx - 5, ly + 7, 10, 3);
    g.fillStyle = '#ffcf7a';
    g.fillRect(lx - 4, ly - 6, 8, 13);
    g.fillStyle = '#1c1a17';
    g.fillRect(lx - 0.6, ly - 6, 1.2, 13);
  }
  return c;
}
// The tunnel's light: cool and low, darker up into the vault; the grate's pool, the lantern's warm one, the light through the breach,
// a lift along the walkway so he never sinks into the wall.
const LPX = 0.25;
function bakeTunnelLight() {
  const c = canvas((X1 - X0) * LPX, (Y1 - Y0) * LPX);
  const g = c.getContext('2d');
  g.scale(LPX, LPX);
  g.translate(-X0, -Y0);
  g.fillStyle = 'rgb(96,104,126)';
  g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  g.globalCompositeOperation = 'lighter';
  glow(g, '40,44,52', 0, -20, 4000, 0.6, 50);
  for (const [x, y] of LAMPS.slice(1)) {
    glow(g, '255,160,82', x, y + 40, 220, 1, 150);
    glow(g, '255,140,70', x, 40, 150, 0.5, 60);
  }
  glow(g, '170,186,214', GRATE + 50, -8, 170, 0.9, 100);
  glow(g, '120,134,160', GRATE + 25, -160, 90, 0.5, 170);
  glow(g, '255,160,82', LANTERN[0], LANTERN[1] + 40, 230, 1, 160);
  glow(g, '255,140,70', LANTERN[0], 40, 160, 0.5, 60);
  glow(g, '170,188,222', (GAP[0] + GAP[1]) / 2 + 20, -10, 240, 1, 170);
  glow(g, '140,160,196', (GAP[0] + GAP[1]) / 2, -220, 130, 0.65, 150);
  glow(g, '90,100,120', -900, -40, 280, 0.4, 120);
  glow(g, '90,100,120', 180, -40, 220, 0.3, 100);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = vgrad(g, Y0, SPRING, [[0, 'rgba(0,0,0,.65)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(X0, Y0, X1 - X0, SPRING - Y0);
  g.fillStyle = vgrad(g, WATER, Y1, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]);
  g.fillRect(X0, WATER, X1 - X0, Y1 - WATER);
  return c;
}
// The cold light down through the grate and the breach. /rate Dec 6 (mine): it was one hard-edged sheet; now narrower layers stacked
// about its middle (as beamSprite), so its edges fade out and its core is brightest, same place and size.
const shaftSprite = () => {
  const c = canvas(140, 340);
  const g = c.getContext('2d');
  for (const k of [1, 0.82, 0.64, 0.48, 0.32, 0.18]) {
    g.fillStyle = vgrad(g, 0, 340, [[0, 'rgba(200,214,240,.12)'], [0.6, 'rgba(170,186,214,.036)'], [1, 'rgba(170,186,214,0)']]);
    g.beginPath();
    g.moveTo(38 - 22 * k, 0);
    g.lineTo(38 + 22 * k, 0);
    g.lineTo(90 + 50 * k, 340);
    g.lineTo(90 - 50 * k, 340);
    g.fill();
  }
  return c;
};
// The light down through one of the cover's holes (Dec 6, later, Adrian: "fix the lighting coming out on that manhole"; was the hard
// sheet above): a thread at the hole spreading as it falls, slanting away from the depot's lamp, soft at its edges (narrower layers
// stacked, so the core is brightest) and gone by about 400 down. Top at (72, 0) in the sprite.
const beamSprite = () => {
  const c = canvas(96, 400);
  const g = c.getContext('2d');
  for (const k of [1, 0.72, 0.48, 0.3, 0.16]) {
    g.fillStyle = vgrad(g, 0, 400, [[0, 'rgba(255,222,176,.17)'], [0.3, 'rgba(255,214,168,.06)'], [0.8, 'rgba(255,214,168,0)']]);
    g.beginPath();
    g.moveTo(72 - 0.6 - 1.2 * k, 0);
    g.lineTo(72 + 0.6 + 1.2 * k, 0);
    g.lineTo(30 + 20 * k, 400);
    g.lineTo(30 - 20 * k, 400);
    g.fill();
  }
  return c;
};
// A near pier: brick, its lit edge and its dark side, moss at its foot, so it reads as a thing and not a hole.
function pier(g, x) {
  g.fillStyle = '#0a0908';
  g.fillRect(x - 40, Y0 - 80, 80, Y1 - Y0 + 160);
  g.fillStyle = 'rgba(60,50,42,.16)';
  for (let y = Y0 - 80, row = 0; y < Y1 + 80; y += 12, row++) for (let k = 0; k < 3; k++) g.fillRect(x - 38 + ((row % 2) * 12 + k * 26), y + 1, 22, 10);
  for (let y = Y0 - 80, row = 0; y < Y1 + 80; y += 12, row++) {
    g.fillStyle = `rgba(150,140,124,${(0.08 + (row % 3) * 0.03).toFixed(2)})`;
    g.fillRect(x + 37 - (row % 2), y + 1, 3, 10);
  }
}
function rat(g, x, y, f, run, t) {
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  const b = run ? Math.abs(Math.sin(t / 45)) * 1.2 : 0;
  g.fillStyle = '#1a1612';
  g.beginPath();
  g.ellipse(0, -3.5 - b, 7.5, 3.6, 0, 0, TAU);
  g.fill();
  g.beginPath();
  g.ellipse(7, -4 - b, 3.4, 2.4, 0.2, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(200,170,150,.6)';
  g.beginPath();
  g.arc(5.5, -6.5 - b, 1.6, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(255,220,170,.9)';
  g.fillRect(8, -5.2 - b, 1, 1);
  g.strokeStyle = '#1a1612';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(-7, -3 - b);
  g.quadraticCurveTo(-14, -1 + Math.sin(t / 60) * 2 * run, -19, -4);
  g.stroke();
  const k = run ? Math.sin(t / 30) * 2 : 0;
  g.fillStyle = '#1a1612';
  g.fillRect(-4 + k, -1, 1.5, 1);
  g.fillRect(3 - k, -1, 1.5, 1);
  g.restore();
}

// ---------- LADDER: the shaft up to the manhole, side on ----------
// Dec 5 (Adrian: "it should be 2D so he should be climbing on the right side, and looking on the right side, the ladder shouldn't be
// facing us but instead facing on the wall ... fix the texturing here too ... some has bricks some has solid colors"). Mine, unseen:
// the shaft cut through. Its inside from -SW to SW (the back wall in brick), its walls in section either side (brick ends, course by
// course, no ruled edge), packed earth and stones beyond; the floor y 0; the ladder side on against one wall on brackets; the other
// wall corbels in near the top to the neck, the cover in it at COVER, the street's night over it. Then (Adrian, later: the ladder on
// the LEFT, "were coming from right to left", no hallway in the middle): everything here is built with the ladder at +x and the
// tunnel coming in under the -x wall (OPEN_Y up), and drawn mirrored (drawLadder), so on screen the ladder is on the left and he
// walks in from the tunnel on the right.
const SW = 80;
const WT = 34;
const COVER = -560;
// Dec 5 (Adrian: "the climbing animation is so bad"): 12, was 22; a rung a sixth of a man's height or so, so his hands and feet can
// climb them one at a time (ladderPose).
const RUNG = 12;
const RX = SW - 13;
// Dec 5: 15 off the ladder (was 12), so his hands on the rungs show past his head.
const LX = RX - 15;
// Dec 6, later (Adrian: the manhole "so widthy" over the ladder, "make it thinner"): 46 across, was 74; his back clears it on the climb.
const NECK = SW - 46;
const CORBEL = 170;
// The tunnel's mouth under the far wall: its roof.
const OPEN_Y = -104;
const LID = (NECK + SW) / 2;
const HOLES = [-15, -5, 5, 15].map((d) => LID + d);
// /rate Dec 6 (mine): the four beams were too even. Each hole its own: w its width, l how far its light reaches, sk a slight lean
// (the iron's holes aren't drilled true); the third half choked with grit, so short and thin.
const BEAMS = [{ w: 0.9, l: 0.85, sk: 0.02 }, { w: 1.2, l: 1, sk: -0.015 }, { w: 0.55, l: 0.5, sk: 0.04 }, { w: 1, l: 0.78, sk: 0 }];
// The bake's extent: left, right, top, bottom.
const SH = [-260, 260, COVER - 76, 90];
const SROW = 9;
// The left wall's inside face at y: straight, then stepping in course by course to the neck.
const faceL = (y) => -SW + (NECK + SW) * clamp01((COVER + CORBEL - y) / CORBEL);
const SHADES_SEC = ['#5a4636', '#634c3a', '#553f31', '#6a5240', '#5c4a3c', '#604836'];
const SHADES_BACK = ['#33291f', '#3a2e24', '#2f261e', '#3d3127', '#353029', '#382b22'];
const EARTH = ['#2a241f', '#241f1b', '#302922', '#1f1b18', '#2d2925', '#332c25'];

// Packed earth with stones in it: faint strata, rounded stones each its own size and tone (lit on top, shade under), roots.
// /rate Dec 6 (mine): it read as a dark blank with faint blobs. Now broad beds (clay, gravel, a darker loam) that wander, stones with a
// lit top and a shade, old brick bits in the fill, pebbles in clusters.
function earth(g, x0, y0, x1, y1, r) {
  g.fillStyle = '#1b1612';
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let y = y0 + r() * 30; y < y1; y += 40 + r() * 60) {
    const th = 18 + r() * 34;
    g.fillStyle = ['rgba(64,50,38,.42)', 'rgba(44,40,36,.45)', 'rgba(10,8,6,.35)', 'rgba(72,58,42,.3)'][Math.floor(r() * 4)];
    const p0 = r() * 6;
    g.beginPath();
    g.moveTo(x0, y);
    for (let x = x0; x <= x1; x += 16) g.lineTo(x, y + Math.sin(x * 0.012 + p0) * 9 + Math.sin(x * 0.041 + p0) * 3);
    for (let x = x1; x >= x0; x -= 16) g.lineTo(x, y + th + Math.sin(x * 0.015 + p0 * 1.7) * 7 + Math.sin(x * 0.05) * 2);
    g.fill();
  }
  for (let y = y0; y < y1; y += 14 + r() * 22) {
    g.fillStyle = r() < 0.5 ? 'rgba(56,46,36,.35)' : 'rgba(0,0,0,.25)';
    const th = 5 + r() * 8;
    g.beginPath();
    g.moveTo(x0, y);
    for (let x = x0; x <= x1; x += 20) g.lineTo(x, y + Math.sin(x * 0.03 + y) * 3);
    for (let x = x1; x >= x0; x -= 20) g.lineTo(x, y + th + Math.sin(x * 0.05 + y * 0.7) * 2);
    g.fill();
  }
  const n = ((x1 - x0) * (y1 - y0)) / 240;
  for (let k = 0; k < n; k++) {
    const x = x0 + r() * (x1 - x0);
    const y = y0 + r() * (y1 - y0);
    const w = 1.6 + r() * r() * 9;
    const h = w * (0.5 + r() * 0.35);
    const a = (r() - 0.5) * 0.8;
    g.fillStyle = 'rgba(0,0,0,.32)';
    g.beginPath();
    g.ellipse(x + 0.6, y + 1, w, h, a, 0, TAU);
    g.fill();
    g.fillStyle = EARTH[Math.floor(r() * EARTH.length)];
    g.beginPath();
    g.ellipse(x, y, w, h, a, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(210,190,160,.15)';
    g.beginPath();
    g.ellipse(x - w * 0.15, y - h * 0.35, w * 0.62, h * 0.42, a, 0, TAU);
    g.fill();
  }
  // Old brick bits in the fill, and pebbles in clusters.
  for (let k = 0; k < ((x1 - x0) * (y1 - y0)) / 9000; k++) {
    const x = x0 + r() * (x1 - x0);
    const y = y0 + r() * (y1 - y0);
    g.save();
    g.translate(x, y);
    g.rotate((r() - 0.5) * 1.4);
    g.fillStyle = r() < 0.5 ? '#4a3326' : '#3e2c22';
    g.beginPath();
    g.moveTo(-5, -2);
    g.lineTo(4, -2.5);
    g.lineTo(5, 1);
    g.lineTo(3, 2.4);
    g.lineTo(-4.5, 2);
    g.fill();
    g.fillStyle = 'rgba(255,220,180,.1)';
    g.fillRect(-4.5, -2.2, 8, 0.8);
    g.restore();
  }
  for (let k = 0; k < ((x1 - x0) * (y1 - y0)) / 6000; k++) {
    const cx = x0 + r() * (x1 - x0);
    const cy = y0 + r() * (y1 - y0);
    for (let j = 0; j < 6; j++) {
      g.fillStyle = r() < 0.5 ? 'rgba(96,88,78,.5)' : 'rgba(70,64,58,.55)';
      g.beginPath();
      g.ellipse(cx + (r() - 0.5) * 14, cy + (r() - 0.5) * 8, 0.8 + r() * 1.4, 0.6 + r(), 0, 0, TAU);
      g.fill();
    }
  }
  g.strokeStyle = 'rgba(12,9,7,.85)';
  for (let k = 0; k < (y1 - y0) / 110; k++) {
    const x = x0 + r() * (x1 - x0);
    const y = y0 + r() * (y1 - y0);
    g.lineWidth = 0.8 + r() * 1.4;
    g.beginPath();
    g.moveTo(x, y);
    g.bezierCurveTo(x + (r() - 0.5) * 40, y + 20, x + (r() - 0.5) * 40, y + 40, x + (r() - 0.5) * 30, y + 60 + r() * 40);
    g.stroke();
  }
}
// One course of a wall cut through, from its inside face (x0) out to the earth (x1): brick ends, mortar between, the inside end lit.
function course(g, x0, x1, y, r) {
  const d = Math.sign(x1 - x0);
  g.fillStyle = '#1b1612';
  g.fillRect(Math.min(x0, x1), y, Math.abs(x1 - x0), SROW);
  let x = x0;
  let first = true;
  while ((x1 - x) * d > 0.5) {
    const w = Math.min(Math.abs(x1 - x), 7 + r() * 8);
    const a = d > 0 ? x : x - w;
    g.fillStyle = SHADES_SEC[Math.floor(r() * SHADES_SEC.length)];
    g.fillRect(a + 0.5, y + 0.8, w - 1, SROW - 1.6);
    g.fillStyle = 'rgba(255,232,196,.08)';
    g.fillRect(a + 0.5, y + 0.8, w - 1, 1);
    g.fillStyle = 'rgba(0,0,0,.25)';
    g.fillRect(a + 0.5, y + SROW - 2, w - 1, 1.2);
    if (r() < 0.12) {
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.fillRect(a + 1 + r() * (w - 4), y + 2 + r() * 3, 1.6 + r() * 2, 1.2);
    }
    if (first) {
      g.fillStyle = 'rgba(255,226,186,.15)';
      g.fillRect(d > 0 ? a + 0.5 : a + w - 2, y + 0.8, 1.5, SROW - 1.6);
      first = false;
    }
    x += w * d;
  }
}
// Drawing in fn sheared so x -SW lands on the cone's face at every height (faceL): x' = x + k (y - foot), k its slope.
function slope(g, fn) {
  const k = -(NECK + SW) / CORBEL;
  g.save();
  g.transform(1, 0, k, 1, -k * (COVER + CORBEL), 0);
  fn();
  g.restore();
}
function bakeShaft(px) {
  const [l, rt, tp, bt] = SH;
  const c = canvas((rt - l) * px, (bt - tp) * px);
  const g = c.getContext('2d');
  g.scale(px, px);
  g.translate(-l, -tp);
  const r = seeded(808);
  // The night over the street, the depot's lamps warm in it.
  g.fillStyle = '#0b0f1a';
  g.fillRect(l, tp, rt - l, COVER - 8 - tp);
  glow(g, '255,190,120', LID + 70, COVER - 60, 240, 0.3, 80);
  // The earth everywhere the shaft isn't.
  earth(g, l, COVER - 8, rt, bt, r);
  // The rows: each course's inside faces (a little uneven) and how far out its wall goes.
  const rows = [];
  for (let y = COVER; y < 0; y += SROW) {
    const xl = y >= OPEN_Y ? l : faceL(y + SROW / 2) + (r() - 0.5) * 2.2;
    const xr = SW + (r() - 0.5) * 2.2;
    rows.push({ y, xl, xr, ol: xl - WT - r() * 6, or: xr + WT + r() * 6 });
  }
  // The back wall, inside the shaft only.
  g.save();
  g.beginPath();
  g.moveTo(rows[0].xr, COVER);
  // /rate Dec 6 (mine): the corbelling stepped course by course read as a brick staircase; up the cone the face follows its slope.
  for (const w of rows) {
    if (w.y < COVER + CORBEL) for (let y = w.y; y <= w.y + SROW; y += 3) g.lineTo(faceL(y), y);
    else {
      g.lineTo(w.xl, w.y);
      g.lineTo(w.xl, w.y + SROW);
    }
  }
  for (let k = rows.length - 1; k >= 0; k--) {
    g.lineTo(rows[k].xr, rows[k].y + SROW);
    g.lineTo(rows[k].xr, rows[k].y);
  }
  g.closePath();
  g.clip();
  g.fillStyle = '#1a1410';
  g.fillRect(-SW - 4, COVER, SW * 2 + 8, -COVER + 10);
  brick(g, -SW - 14, COVER, SW + 14, 10, r, SHADES_BACK);
  g.fillStyle = 'rgba(0,0,0,.2)';
  g.fillRect(-SW - 4, COVER, SW * 2 + 8, -COVER + 10);
  // Damp, salt bloom running down, a tide of slime low down and moss at the foot.
  for (let k = 0; k < 16; k++) glow(g, '8,10,8', -SW + r() * SW * 2, COVER + r() * -COVER, 26 + r() * 36, 0.4, 40 + r() * 70);
  for (let k = 0; k < 12; k++) {
    const x = -SW + r() * SW * 2;
    const y = COVER + 30 + r() * (-COVER - 60);
    const len = 30 + r() * 70;
    g.fillStyle = vgrad(g, y, y + len, [[0, 'rgba(206,200,182,.12)'], [1, 'rgba(206,200,182,0)']]);
    g.fillRect(x, y, 2 + r() * 5, len);
  }
  g.fillStyle = vgrad(g, -70, 0, [[0, 'rgba(30,40,26,0)'], [0.6, 'rgba(30,40,26,.35)'], [1, 'rgba(20,28,18,.55)']]);
  g.fillRect(-SW, -70, SW * 2, 70);
  for (let k = 0; k < 30; k++) {
    g.fillStyle = r() < 0.5 ? 'rgba(46,64,40,.5)' : 'rgba(34,48,32,.55)';
    g.beginPath();
    g.ellipse(-SW + r() * SW * 2, -2 - r() * 22, 2 + r() * 6, 1.4 + r() * 2.2, 0, 0, TAU);
    g.fill();
  }
  // The tunnel going off under the far wall: its back wall darker and darker away from the shaft, the cold of its lamps far in.
  g.fillStyle = hgrad(g, -SW + 10, l, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,.8)']]);
  g.fillRect(l, OPEN_Y, -SW + 10 - l, -OPEN_Y + 2);
  glow(g, '100,116,150', -SW - 110, -40, 90, 0.25, 50);
  // Shade on the back wall: close to both walls, and under each step of the corbelling.
  for (const w of rows) {
    if (w.y >= COVER + CORBEL) {
      g.fillStyle = hgrad(g, w.xl, w.xl + 26, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(w.xl, w.y, 26, SROW);
    }
    g.fillStyle = hgrad(g, w.xr, w.xr - 22, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(w.xr - 22, w.y, 22, SROW);
  }
  // Up the cone, its shade along the slope in one piece (sheared like its courses), deeper under it.
  slope(g, () => {
    g.fillStyle = hgrad(g, -SW, -SW + 34, [[0, 'rgba(0,0,0,.62)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(-SW, COVER, 34, CORBEL);
  });
  g.restore();
  // The walls either side, cut: course by course.
  for (const w of rows) {
    if (w.y < COVER + CORBEL) {
      // Up the cone each course is laid along the slope: drawn as a straight wall at -SW and sheared onto it, so its inside end runs
      // with the slope instead of stepping.
      const x0 = -SW + (w.xl - faceL(w.y + SROW / 2));
      slope(g, () => course(g, x0, x0 - (w.xl - w.ol), w.y, r));
    } else if (w.y < OPEN_Y) course(g, w.xl, w.ol, w.y, r);
    course(g, w.xr, w.or, w.y, r);
  }
  // The tunnel's crown cut through over its mouth, its underside in shade. /rate Dec 6 (mine): it read as a thin bracket stuck to the
  // wall; now three courses, the corner where it meets the shaft's wall filled round (a haunch), and the crown, the tunnel and the earth
  // round them going off into the dark, so it reads as a tunnel leading away.
  for (const y of [OPEN_Y - 27, OPEN_Y - 18, OPEN_Y - 9]) course(g, -SW - 1, l, y, r);
  const ol0 = -SW - WT - 3;
  const hy = OPEN_Y - 27;
  g.save();
  g.beginPath();
  g.moveTo(ol0, hy - 20);
  g.lineTo(ol0, hy);
  g.lineTo(ol0 - 20, hy);
  g.arc(ol0 - 20, hy - 20, 20, Math.PI / 2, 0, true);
  g.closePath();
  g.clip();
  for (let y = hy - 27; y < hy; y += SROW) course(g, ol0 + 2, ol0 - 24, y, r);
  g.restore();
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(l, OPEN_Y, -SW - l, 3);
  // Into the dark away from the shaft: one sideways fade the whole height under the road (a round fade showed as a blob in the earth).
  g.fillStyle = hgrad(g, -SW - WT - 10, l, [[0, 'rgba(0,0,0,0)'], [0.55, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,.85)']]);
  g.fillRect(l, COVER + 4, -SW - WT - 10 - l, bt - COVER - 4);
  // The road over the earth, cut either side of the cover's frame: its bed, its crust, the snow on it.
  for (const [a, z] of [[l, NECK - 6], [SW + 6, rt]]) {
    g.fillStyle = '#25252a';
    g.fillRect(a, COVER - 8, z - a, 12);
    g.fillStyle = '#1b1a1d';
    g.fillRect(a, COVER + 4, z - a, 6);
    for (let x = a; x < z; x += 3 + r() * 5) {
      g.fillStyle = r() < 0.5 ? 'rgba(90,90,98,.5)' : 'rgba(0,0,0,.4)';
      g.fillRect(x, COVER - 6 + r() * 14, 1.4 + r() * 1.6, 1.2 + r());
    }
    g.fillStyle = '#9aa6bd';
    g.beginPath();
    g.moveTo(a, COVER - 8);
    for (let x = a; x <= z; x += 6) g.lineTo(x, COVER - 10 - Math.abs(Math.sin(x * 0.07)) * 2.4 - r());
    g.lineTo(z, COVER - 8);
    g.fill();
    g.fillStyle = 'rgba(235,242,252,.5)';
    g.fillRect(a, COVER - 11, z - a, 1);
  }
  // The cover's frame: an iron seat each side of the neck.
  for (const x of [NECK - 7, SW - 3]) {
    g.fillStyle = '#26272b';
    g.fillRect(x, COVER - 8, 10, 14);
    g.fillStyle = 'rgba(200,206,220,.18)';
    g.fillRect(x, COVER - 8, 10, 1);
    g.fillStyle = 'rgba(110,58,30,.4)';
    g.fillRect(x + 2, COVER + 6, 2, 6 + r() * 8);
  }
  // The floor: the walkway coming through, its lit shoulder the brightest line, its face, the dark below; a puddle at the ladder.
  g.fillStyle = '#4f483f';
  g.fillRect(l, 0, rt - l, 9);
  g.fillStyle = '#7a7166';
  g.fillRect(l, 0, rt - l, 1.6);
  g.fillStyle = 'rgba(255,240,210,.16)';
  g.fillRect(l, 0, rt - l, 0.8);
  // Its slabs: each its own length and shade, the joints dark, a chip off an edge here and there, wet near the drain.
  for (let x = l; x < rt; ) {
    const w = 36 + r() * 40;
    g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,236,210'},${(0.04 + r() * 0.06).toFixed(3)})`;
    g.fillRect(x, 1.6, w, 7.4);
    g.fillStyle = '#211c18';
    g.fillRect(x + w - 1, 0.6, 1.2, 8.4);
    if (r() < 0.4) {
      g.fillStyle = '#2a241f';
      g.beginPath();
      g.moveTo(x + w - 1, 0.6);
      g.lineTo(x + w - 5 - r() * 4, 0.6);
      g.lineTo(x + w - 1, 3 + r() * 3);
      g.fill();
    }
    x += w;
  }
  g.fillStyle = 'rgba(0,0,0,.25)';
  g.fillRect(l, 7.4, rt - l, 1.6);
  brick(g, l - 10, 9, rt + 10, bt, r, ['#3a2f27', '#41342a', '#352b23', '#45372c']);
  g.fillStyle = vgrad(g, 9, bt, [[0, 'rgba(0,0,0,.15)'], [1, 'rgba(0,0,0,.7)']]);
  g.fillRect(l, 9, rt - l, bt - 9);
  g.fillStyle = 'rgba(8,10,12,.6)';
  g.beginPath();
  g.ellipse(RX - 18, 0.6, 22, 1.6, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(150,166,196,.25)';
  g.fillRect(RX - 30, 0.2, 10, 0.8);
  // The ladder, side on against the right wall: brackets to the wall (rust running down from each), the rail, the rungs end on,
  // their tops worn bright by boots.
  for (let y = -30; y > COVER + 30; y -= RUNG * 5) {
    g.fillStyle = vgrad(g, y + 2, y + 50, [[0, 'rgba(110,58,30,.5)'], [1, 'rgba(110,58,30,0)']]);
    g.fillRect(RX + 4 + r() * 4, y + 2, 2, 24 + r() * 26);
    g.fillStyle = '#2a2c30';
    g.fillRect(RX + 1, y - 1.5, SW - RX + 2, 3);
    g.fillStyle = 'rgba(200,206,220,.2)';
    g.fillRect(RX + 1, y - 1.5, SW - RX + 2, 0.8);
    g.fillStyle = '#212226';
    g.fillRect(SW - 2, y - 5, 4, 10);
  }
  g.fillStyle = '#26282d';
  g.fillRect(RX - 2, COVER + 4, 4, -COVER - 4);
  g.fillStyle = 'rgba(190,196,210,.2)';
  g.fillRect(RX - 2, COVER + 4, 1, -COVER - 4);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(RX + 1, COVER + 4, 1, -COVER - 4);
  for (let y = -12; y > COVER + 14; y -= RUNG) {
    g.fillStyle = '#383b41';
    g.beginPath();
    g.arc(RX, y, 2.8, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(214,218,228,.38)';
    g.beginPath();
    g.arc(RX - 0.4, y - 0.6, 1.6, Math.PI, TAU);
    g.fill();
  }
  g.fillStyle = '#2a2c30';
  g.fillRect(RX - 6, -2.5, 12, 2.5);
  return c;
}
// Its light, multiplied over everything there (him too): dark between, warm down from the cover's holes, cold out of the arch.
function bakeShaftLight() {
  const [l, rt, tp, bt] = SH;
  const c = canvas((rt - l) * LPX, (bt - tp) * LPX);
  const g = c.getContext('2d');
  g.scale(LPX, LPX);
  g.translate(-l, -tp);
  g.fillStyle = 'rgb(92,94,108)';
  g.fillRect(l, tp, rt - l, bt - tp);
  g.fillStyle = 'rgb(210,210,220)';
  g.fillRect(l, tp, rt - l, COVER - 10 - tp);
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,200,140', LID, COVER + 30, 110, 0.95, 220);
  glow(g, '200,160,120', LID + 10, COVER + 260, 90, 0.35, 220);
  glow(g, '110,124,160', -SW - 40, -40, 120, 0.7, 80);
  glow(g, '96,100,118', LX - 20, -260, 170, 0.6, 330);
  // Dec 5: the street's light caught down the ladder's side all the way (the climb's hands and boots read against the wall).
  for (let y = -40; y > COVER + 40; y -= 90) glow(g, '120,126,146', RX - 14, y, 34, 0.42, 70);
  // Dec 6, later: a cool fill off the tunnel's arch across the floor where he crosses, so he reads against the dark back wall.
  glow(g, '104,112,134', 10, -24, 130, 0.4, 46);
  // Dec 6, later: where the beams from the holes fall, warm streaks on the bricks along each (beamSprite's slant), fading as they spread.
  HOLES.forEach((hx, i) => {
    const bm = BEAMS[i];
    for (let s = 0.04; s < 1; s += 0.08) glow(g, '255,186,124', hx - 42 * s * bm.w + bm.sk * 400 * bm.l * s, COVER + 400 * bm.l * s, (7 + 14 * s) * bm.w, 0.3 * (1 - s) ** 1.5, 20 * bm.l);
  });
  g.globalCompositeOperation = 'source-over';
  return c;
}
// Him on the ladder facing it (Dec 5, Adrian: "the climbing animation is so bad, maybe because there's no hand movement ... research how
// it works"; rebuilt, mine). How a ladder is climbed: every hand and foot holds a rung and stays there, fixed to the ladder, while the
// body rises past it; three points always on; one limb moves at a time, on the diagonal (near hand, then the far foot, far hand, near
// foot), each going up two rungs, past the other's, so the hands are always a rung apart and so are the feet; the body surges up on
// each leg's push; the hips swing out from the ladder as a knee comes up; the arms bend as he rises past his hands. Here every grip is
// worked out from the rungs (y_j = -12 - j * RUNG, as bakeShaft draws them) and the body's height, so nothing slides.
// h: how far he's climbed. Returns the pose, the hands (reach, body-relative) and the body's own height hb (h with the push's surge).
const LAD_STRIDE = RUNG * 2;
// Each limb: [its rung set, where its move starts in the cycle]; every move takes LAD_MOVE of it. A limb's height off his feet then runs
// from -12 - 12 set + LAD_PHI + 24 start (just before it moves) down by 24 (1 - LAD_MOVE): the hands between chin and chest, in front of
// his head (this body's head covers anything higher), the feet from a straight leg to a knee up. Order: near hand, far foot, far hand,
// near foot (diagonal); the near foot's move runs over the cycle's end.
const LAD_MOVE = 0.25;
const LIMB = { nh: [0, 0], ff: [-1, 0.3], fh: [1, 0.5], nf: [0, 0.8] };
const LAD_PHI = -6;
function ladderPose(h) {
  const c0 = (h - LAD_PHI) / LAD_STRIDE;
  // The surge: up faster while a leg pushes, slower while a hand reaches (never back down: its slope stays under 1).
  const hb = h + 1.1 * Math.sin(c0 * TAU * 2 - 0.6);
  const c = (hb - LAD_PHI) / LAD_STRIDE;
  // A limb: its height relative to his feet (up negative) and how far through its move it is (0 planted).
  const limb = ([set, a]) => {
    const cl = c - a;
    const k = Math.floor(cl);
    const w = cl - k;
    const v = w < LAD_MOVE ? w / LAD_MOVE : 1;
    const j = 2 * (k + ease(v)) + set;
    return { y: -12 - RUNG * j + hb, v: v < 1 ? v : 0 };
  };
  const nh = limb(LIMB.nh);
  const fh = limb(LIMB.fh);
  const nf = limb(LIMB.nf);
  const ff = limb(LIMB.ff);
  const P = stand(0);
  // The hips out from the ladder while a knee comes up; leaning in a little, more as a hand goes up.
  const knee = Math.max(Math.sin(Math.PI * nf.v), Math.sin(Math.PI * ff.v));
  const reachUp = Math.max(Math.sin(Math.PI * nh.v), Math.sin(Math.PI * fh.v));
  P.hy = -O.hipH + 1;
  P.hx = -1.8 * knee;
  P.lean = 0.07 + 0.05 * reachUp;
  // Feet: the ball of the foot on the rung; a lifted one swings back from the ladder (the knee out) and comes in over the next rung.
  const foot = (f) => ({ x: 9.5 - 4.5 * Math.sin(Math.PI * f.v), y: f.y, ang: f.v ? 0.3 * Math.sin(Math.PI * f.v) : 0, st: false });
  P.feet = [foot(nf), foot(ff)];
  P.face = 'cold';
  P.free = true;
  // Hands: closed on the rung; a moving one comes off it, in round it and onto the next.
  const hand = (m) => [14 - 3 * Math.sin(Math.PI * m.v), m.y];
  return { P, reach: [hand(fh), hand(nh)], hb };
}

// ---------- How he moves: a special op ----------
// Dec 6 (Adrian: going in "he entered so slow and bad and just boring ... make him look more professional, holding a gun, clearing the
// area, moves and walks like a special op ... aiming and checking", from the portal to the ladder). Mine, unseen: the glide, both hands
// on the pistol, a stop to clear at every place something could be (the cliff's rim, the rats at the grate, the Boss's crates, the far
// side of the gap, the shaft up to the cover), a pivot to check behind at the mouth, the crates and after the jump, the pistol away
// only at the ladder.
// The glide: knees soft, hips low, chest over the gun; the hands are pinned to the pistol, so it holds still while the body bobs under it.
const tac = (d) => {
  const P = walkPose(d);
  return { ...P, hy: P.hy + 2.2, lean: 0.13 };
};
// The stance he stops in: feet apart, knees bent, leaning into the gun.
const ready = (br) => ({ ...stand(br), hy: -O.hipH + 2.8 + br * 0.5, lean: 0.1, feet: [{ x: 6.5, y: 0, ang: 0, st: true }, { x: -5.5, y: 0, ang: 0, st: true }] });
// The pistol as [aim (radians, up negative), out (0 at the hip, 1 at arm's length)], both hands on it (lastcall.js aimReach). Low ready
// is the muzzle down ahead of him; a turn pulls it in to the chest (TUCK) and pushes it out again on the new side.
const LOW = [0.55, 0.72];
const HIPG = [0.1, 0];
const TUCK = [0.2, 0.35];
const aimG = (a) => [a, 0.95];
const lerpAny = (A, B, u) => (Array.isArray(A) ? A.map((v, i) => mix(v, B[i], u)) : mix(A, B, u));
// Keys [[ms, value], ...]: eased from each to the next (tilt, the gun), or held till the next (facing, look: `step`).
function keyed(e, K, step = false) {
  let i = 0;
  while (i < K.length - 1 && e >= K[i + 1][0]) i++;
  if (step || i === K.length - 1) return K[i][1];
  return lerpAny(K[i][1], K[i + 1][1], ease(span(e, K[i][0], K[i + 1][0])));
}
const isKeys = (v) => Array.isArray(v) && Array.isArray(v[0]);
// A route, leg by leg from t0 at x0: { x, v, gun } walks to x at v; { ms, gun, f, tilt, look } holds where he is (each a value, or keys
// eased from one to the next; f and look step). pose(t, now): where he is and how he holds himself; at(x): when he passes x; end.
function drill(t0, x0, legs) {
  let t = t0;
  let x = x0;
  let d = 0;
  const L = legs.map((l) => {
    const ms = l.ms ?? (Math.abs(l.x - x) / l.v) * 1000;
    const o = { ...l, t0: t, x0: x, d0: d, ms };
    t += ms;
    if (l.x != null) {
      d += Math.abs(l.x - x);
      x = l.x;
    }
    return o;
  });
  const val = (v, e, dflt, step) => (v == null ? dflt : isKeys(v) ? keyed(e, v, step) : v);
  return {
    end: t,
    at(px) {
      const l = L.find((k) => k.x != null && (px - k.x0) * (px - k.x) <= 0);
      return l ? l.t0 + (Math.abs(px - l.x0) / l.v) * 1000 : t;
    },
    pose(tt, now) {
      let i = 0;
      while (i < L.length - 1 && tt >= L[i + 1].t0) i++;
      const l = L[i];
      const prev = L[i - 1];
      const e = Math.max(0, Math.min(l.ms, tt - l.t0));
      const br = Math.sin(now / 800) * 0.5;
      let px = l.x0;
      let dd = l.d0;
      let P;
      if (l.x != null) {
        const s = Math.min(Math.abs(l.x - l.x0), (l.v * e) / 1000);
        px = l.x0 + Math.sign(l.x - l.x0) * s;
        dd = l.d0 + s;
        P = tac(dd);
        if (prev && prev.x == null) P = mixPose(ready(br), P, ease(Math.min(1, e / 220)));
      } else P = prev && prev.x != null ? mixPose(tac(dd), ready(br), ease(Math.min(1, e / 260))) : ready(br);
      return { x: px, y: 0, d: dd, P, gun: val(l.gun, e, LOW), f: val(l.f, e, -1, true), tilt: val(l.tilt, e, 0), look: val(l.look, e, 0, true) };
    },
  };
}
// A pivot at ms: the gun in to the chest, he turns, out on the new side (f flips at ms); back at ms2.
const pivot = (ms, ms2, from, to = aimG(0)) => [[ms - 110, from], [ms, TUCK], [ms + 130, to], [ms2 - 110, to], [ms2, TUCK], [ms2 + 140, aimG(0.02)]];
const NOGUN = { ...KIT, pistol: false };
// What's in his hands: both on the drawn pistol at me.gun; me.gun null, the pistol in his near hand at the hip (the run, the jump, the
// landing) or, me.away, back in its holster.
const held = (me) => (me.gun ? { f: me.f ?? -1, st: KIT, reach: aimReach(me.gun[0], me.gun[1], 1), aim: me.gun[0] } : { f: me.f ?? -1, st: me.away ? NOGUN : KIT });

// ---------- Where he is, clip by clip ----------
// IN: in along the bank at low ready; a stop by the brush to clear the rim of the cliff over him and the bank ahead; on to the arch's
// side, up on the mouth, a pivot on the way he came, back on the mouth as the black comes down.
const IN_V = 95;
const IN_STOP = 205;
const IN_MOUTH = 46;
const IN = drill(WS, IN_FROM, [
  { x: IN_STOP, v: IN_V, gun: LOW },
  { ms: 950, gun: [[0, LOW], [260, aimG(-0.6)], [480, aimG(-0.6)], [720, aimG(0.05)], [950, LOW]], tilt: [[0, 0], [200, -0.28], [480, -0.28], [700, 0]] },
  { x: IN_MOUTH, v: IN_V, gun: LOW },
  { ms: 1900, gun: [[0, LOW], [220, aimG(0.02)], ...pivot(520, 1080, aimG(0.02))], f: [[0, -1], [520, 1], [1080, -1]] },
]);
const inAt = (t, now) => IN.pose(t, now);
// IN ends 1.7 s into the last stop (the black over its last 1.1 s); the clips after it follow on.
T.IN[1] = IN.at(IN_MOUTH) + 1700;
T.WALK = [T.IN[1], T.IN[1] + 9400];
T.BREAK[0] = T.WALK[1];
// WALK: in at low ready; the rats break from the grate and the pistol snaps onto them and follows them off; on past the puddle; at the
// Boss's crates up over the stack and down along it, a pivot on the tunnel behind him, and on.
const W_START = T.WALK[0] + 100;
const RAT_AT = 822;
const WK = drill(W_START, W_FROM, [
  { x: RAT_AT, v: W_PACE, gun: LOW },
  { ms: 1100, gun: [[0, LOW], [150, aimG(0.22)], [700, aimG(0.12)], [1100, LOW]], tilt: [[0, 0], [150, 0.1], [800, 0.05], [1100, 0]] },
  { x: STOP_X, v: W_PACE, gun: LOW },
  { ms: 1900, gun: [[0, LOW], [260, aimG(-0.32)], [560, aimG(-0.32)], [900, aimG(0.12)], ...pivot(1050, 1550, aimG(0.12)), [1900, LOW]], f: [[0, -1], [1050, 1], [1550, -1]], look: [[0, 0], [250, 0.5], [1000, 0]] },
  { x: X0, v: W_PACE, gun: LOW },
]);
const walkAt = (t, now) => WK.pose(t, now);
// The rats break as he closes on the grate (time-keyed: they keep running while he stands).
const ratGo = (rx) => WK.at(Math.max(RAT_AT, rx + 190));
// BREAK: in at low ready to the brink, a look down at the water, the pistol across the gap on the far edge, low; back, set, and the
// film waits for your jump.
const B_START = T.BREAK[0] + 100;
const BK = drill(B_START, B_FROM, [
  { x: BRINK, v: W_PACE, gun: LOW },
  { ms: 1600, gun: [[0, LOW], [900, LOW], [1120, aimG(0.04)], [1380, aimG(0.1)], [1600, LOW]], tilt: [[0, 0], [200, 0], [500, 0.22], [900, 0.22], [1100, 0]] },
]);
const brinkAt = BK.at(BRINK);
const backAt = brinkAt + 1600;
const backEnd = backAt + (BACK_D / 66) * 1000;
// Set for the run (Dec 5, Adrian: "make it playable"): the film holds here until you jump, then he runs and jumps, and goes on.
const HOLD_T = backEnd + 250;
const runAt = backEnd + 300;
const jumpT = runAt + ((BRINK + BACK_D - JUMP_AT) / RUN_V) * 1000;
const landT = jumpT + JUMP_MS;
// The jump's time ramp: fast off the edge, slow over the top, fast down (du/ds = 1 + 0.6 cos 2πs).
const ramp = (s) => s + (0.6 * Math.sin(TAU * s)) / TAU;
T.BREAK[1] = landT + 450;
T.LAD[0] = T.BREAK[1];
// Up off the landing with the pistol out, a pivot back across the gap he jumped, and on at low ready.
const AFTER = drill(landT + 420, LAND_X - 21, [
  { ms: 1500, gun: [[0, HIPG], [280, aimG(0.05)], ...pivot(420, 1080, aimG(0.05)), [1500, LOW]], f: [[0, -1], [420, 1], [1080, -1]] },
  { x: X0, v: W_PACE, gun: LOW },
]);
function breakAt(t, now) {
  if (t < backAt) return BK.pose(t, now);
  const br = Math.sin(now / 800) * 0.5;
  const d0 = Math.abs(B_FROM - BRINK);
  if (t < runAt) {
    // Back a few steps for the run at it, then set, the pistol down to his hip.
    const b = paced(t, backAt, BRINK, BRINK + BACK_D, 66);
    const set = ease(clamp01((t - backEnd) / 250));
    const P = mixPose(ready(br), tac(d0 - b.d), ease(clamp01((t - backAt) / 220)));
    return { x: b.x, y: 0, d: d0 + b.d, P: mixPose(P, ST('crouch', 2), set * (0.3 + 0.05 * br)), gun: lerpAny(LOW, HIPG, set), look: 0, tilt: 0 };
  }
  if (t < jumpT) {
    const d = (RUN_V * (t - runAt)) / 1000;
    return { x: BRINK + BACK_D - d, y: 0, d: d0 + BACK_D + d, P: runPose(d), look: 0, tilt: 0, run: true };
  }
  if (t < landT) {
    const u = ramp((t - jumpT) / JUMP_MS);
    return { x: mix(JUMP_AT, LAND_X, u), y: -64 * Math.sin(Math.PI * u), P: airPose(u, 0.25), look: 0, tilt: 0, air: true };
  }
  const e = t - landT;
  if (e < 420) return { x: LAND_X - e * 0.05, y: 0, P: ST('land', Math.min(STATES.land[0] - 1, Math.floor((e / 420) * STATES.land[0]))), look: 0, tilt: 0 };
  const me = AFTER.pose(t, now);
  if (e < 720) me.P = mixPose(ST('land', STATES.land[0] - 1), me.P, ease((e - 420) / 300));
  return me;
}
const L_START = T.LAD[0] + 100;
// LADDER (Dec 6, Adrian: "before climbing, before touching the ladder, he didn't even check up, or look around, it's boring"; the old
// look up was lost because the camera left him for the cover as he did it). Mine, unseen: out of the tunnel's dark slowly with the pistol
// up, a stop mid-shaft to clear it on camera (the ladder's foot, up the left wall, a pivot on the arch behind him, then a long look up
// the shaft, the camera holding him); then the camera rises to the cover: something heavy rolls over it, the holes go dark one by one,
// grit sifts down, the pistol stays on it; back down to him, the pistol lowered, a glance back; to the ladder, holstered, a tug on a
// rung (it creaks), a last look up it, and he climbs.
const L_FROM = 170;
const L_IN = 64;
const L_CLEAR = 3500;
const L_HOLD = 2700;
const L_BACK = 1300;
const L_TAKE = 1500;
const LD = drill(L_START, L_FROM, [
  { x: L_IN, v: 76, gun: aimG(0.04) },
  {
    ms: L_CLEAR,
    gun: [[0, aimG(0.04)], [350, aimG(0.14)], [800, aimG(-0.28)], ...pivot(1250, 2050, aimG(-0.28), aimG(0.05)), [2400, aimG(-0.2)], [2950, aimG(-0.62)]],
    f: [[0, -1], [1250, 1], [2050, -1]],
    tilt: [[0, 0], [350, 0.1], [800, -0.16], [1250, 0], [2400, 0], [2950, -0.32]],
  },
  { ms: L_HOLD, gun: aimG(-0.62), tilt: -0.32, look: [[0, 0], [1300, 0.6], [2000, 0]] },
  { ms: L_BACK, gun: [[0, aimG(-0.62)], [650, LOW]], tilt: [[0, -0.32], [550, 0], [700, 0.06], [1100, 0]], look: [[0, 0], [650, -1], [1150, 0]] },
  { x: -LX, v: 70, gun: LOW },
  { ms: L_TAKE, gun: LOW },
]);
const L_ARRIVE = L_START + ((L_FROM - L_IN) / 76) * 1000;
const L_UP0 = L_ARRIVE + L_CLEAR;
const L_UP1 = L_UP0 + L_HOLD;
// Over the cover: when the first hole goes dark (the rest follow, PASS_STEP apart).
const PASS_T = L_UP0 + 1100;
const PASS_STEP = 110;
const L_AT = LD.end - L_TAKE;
const L_AWAY = L_AT + 200;
const L_GRAB = L_AT + 650;
const L_CLIMB = LD.end;
T.LAD[1] = L_CLIMB + 1100;

// The shots: which, where the camera wants to be (x, y, z) and how slowly it gets there (tau).
const ZW = PHONE ? 1.12 : 1;
function shotAt(t, me, h, upU) {
  if (t < T.IN[1]) {
    if (t < WS + 700) return { id: 'in', x: 150, y: -118, z: 1.28 * ZW, tau: 2300 };
    if (t < WS + 3500) return { id: 'in', x: mix(150, 74, ease(span(t, WS + 700, WS + 3500))), y: -118, z: 1.28 * ZW, tau: 900 };
    if (t < WS + 6000) return { id: 'in', x: 20, y: -62, z: 2.05 * ZW, tau: 1600 };
    return { id: 'in', x: -6, y: -54, z: 2.35 * ZW, tau: 2600 };
  }
  if (t < T.WALK[1]) {
    if (t < T.WALK[0] + 3400) return { id: 'w-wide', x: Math.min(600, me.x - 130), y: -112, z: 1.38 * ZW, tau: 2600 };
    if (t < T.WALK[0] + 5700) return { id: 'w-low', x: me.x - 34, y: -12, z: 3.0 * ZW, tau: 700 };
    return { id: 'w-bay', x: Math.min(BAY + 30, me.x - 26), y: -92, z: (2.0 + 0.3 * ease(span(t, T.WALK[0] + 5700, T.WALK[1]))) * ZW, tau: 1700 };
  }
  if (t < T.BREAK[1]) {
    if (t < brinkAt) return { id: 'brk', x: -1150, y: -104, z: 1.32 * ZW, tau: 1800 };
    if (t < jumpT) return { id: 'brk', x: -1222, y: -74, z: 1.62 * ZW, tau: 1500 };
    if (t < landT + 500) return { id: 'brk', x: me.x + 10, y: -86, z: 1.55 * ZW, tau: 480 };
    return { id: 'brk', x: me.x - 30, y: -92, z: 1.5 * ZW, tau: 1300 };
  }
  if (upU > 0) return { id: 'lad', x: -24, y: Math.max(COVER + 84, -h - 34), z: 2.4 * ZW, tau: 600 };
  if (t < L_ARRIVE + 150) return { id: 'lad', x: -10, y: -72, z: 2.3 * ZW, tau: 1200 };
  // Held on him clearing the shaft, a little headroom over him as the pistol goes up; then up to the cover with his look, and back.
  if (t < L_UP0) return { id: 'lad', x: 20, y: t < L_ARRIVE + 2300 ? -72 : -86, z: 2.15 * ZW, tau: 1300 };
  if (t < L_UP1) return { id: 'lad', x: -24, y: COVER + 62, z: 2.1 * ZW, tau: 1000 };
  return { id: 'lad', x: -24, y: Math.max(COVER + 84, -h - 34), z: 2.4 * ZW, tau: 1000 };
}

// name: yours (no lines yet). done(skipped): once, at the black or on a skip past the climb. at: 'climb' starts on the ladder (a skip
// from the train's film lands there).
// at (Dec 11, the Old Drain played between them): 'in' only the walk in, ending on its black at the mouth; 'ladder' the ladder clip from its
// start (out of the drain's arch), then the climb; 'climb' straight to the climb; null the old whole film (kept, unhooked).
export function createSewer(name, done, at = null) {
  const K = filmKit();
  let start = null;
  let ended = false;
  let skipAt = null;
  let wantSkip = false;
  const B = { in: null, tunnel: null, light: null, shaft: null, shaftSpr: null, beam: null, slight: null, px: 0 };
  // The ladder: how far up (from its foot), whether you're climbing now, when the played part ended (the film's last stretch).
  let climbed = 0;
  let playFrom = null;
  let upAt = null;
  let lastNow = null;
  let pressed = false;
  let rungs = 0;
  // The jump across the gap is yours: when the film began waiting on it, whether you've jumped, the keys a frame ago (a fresh press).
  let hold = null;
  let jumped = at === 'climb' || at === 'ladder';
  let prevK = 0;
  // A skip's frame: sounds whose time has passed stay quiet, and the camera starts on the new shot.
  let quiet = false;
  let resnap = false;
  // The shot, the camera's spring, and the dissolve: the frame before a shot change, fading out over the new one.
  let shot = null;
  const cam = spring();
  let snap = null;
  let snapAt = -1e9;
  const fired = new Set();
  const once = (k, when, t, fn) => t >= when && !fired.has(k) && (fired.add(k), skipAt === null && !quiet && fn());
  // No footsteps in the sewer (Dec 6, Adrian: they sounded bad).
  const end = (skipped) => {
    if (ended) return;
    ended = true;
    done(skipped);
  };
  // Straight to the climb: the ladder clip's last frame, the played part from there.
  const toClimb = (now) => {
    start = now - T.LAD[1];
    playFrom = now;
    climbed = 0;
  };

  function bakes(px) {
    if (B.px === px) return;
    B.px = px;
    B.in = bakeEntry(px);
    B.tunnel = bakeTunnel(px);
    B.shaft = bakeShaft(px);
  }
  const cut = (g) => {
    // Copy what's on the canvas now (the old shot's last frame) to fade it out over the new one.
    const c = g.canvas;
    if (!c || !c.width) return;
    snap ??= canvas(c.width, c.height);
    if (snap.width !== c.width || snap.height !== c.height) {
      snap.width = c.width;
      snap.height = c.height;
    }
    const h = snap.getContext('2d');
    h.setTransform(1, 0, 0, 1, 0, 0);
    h.clearRect(0, 0, snap.width, snap.height);
    h.drawImage(c, 0, 0);
  };
  const snowfall = (g, seen, t, n, a) => {
    const r = seeded(31);
    const w = seen.r - seen.l;
    const h = seen.b - seen.t;
    g.fillStyle = `rgba(230,238,250,${a})`;
    for (let k = 0; k < n; k++) {
      const s = 0.6 + r();
      const x0 = seen.l + ((((r() * w + t * 0.012 * s + Math.sin(t / 900 + k) * 6) % w) + w) % w);
      const y0 = seen.t + ((r() * h + t * 0.03 * s) % h);
      g.fillRect(x0, y0, 1.1 * s, 1.1 * s);
    }
  };

  // ---- the clips ----
  function drawIn(g, t, now, c) {
    K.camera(g, c, now, 0);
    const seen = K.seen(c);
    g.drawImage(B.in, EX[0], EY[0], EX[1] - EX[0], EY[1] - EY[0]);
    // Far in the drain, the lamp's warm breathing.
    light(g, '255,150,70', -14, -26, 7, 0.07 + Math.sin(now / 340) * 0.02);
    const me = inAt(t, now);
    {
      g.fillStyle = 'rgba(10,14,24,.35)';
      g.beginPath();
      g.ellipse(me.x + 6 * me.f * -1, 1 + me.y, 16, 2.6, 0, 0, TAU);
      g.fill();
      const o = { ...held(me), P: { ...me.P, face: 'cold' }, face: 'cold', look: me.look, tilt: me.tilt };
      hero(g, me.x, me.y, o, now);
    }
    // The bush he brushes past: it swings after him and settles.
    const passT = IN.at(BRUSH + 10);
    const e = (t - passT) / 1000;
    const sw = e > 0 ? 0.16 * Math.exp(-e * 2.2) * Math.sin(e * 11) : 0;
    once('rustle', passT, t, () => play('rustle'));
    g.save();
    g.translate(BRUSH, -6);
    g.rotate(sw);
    stamp(g, brushSprite(), 0, 0);
    g.restore();
    // Powder lifting off the coping in the wind now and then.
    const gp = (now % 4200) / 4200;
    if (gp < 0.35) {
      const u = gp / 0.35;
      for (let k = 0; k < 7; k++) glow(g, '200,212,234', -40 + k * 18 + u * 60, HW_TOP - 14 - u * 20 - (k % 3) * 4, 14 + u * 16, 0.12 * Math.sin(u * Math.PI), 6 + u * 4);
    }
    snowfall(g, seen, now, 90, 0.75);
    // Near bushes sliding past the lens, faster than the world.
    for (const [x0, k, f] of NEAR) {
      const x = c.x + (x0 - c.x) * NEAR_P;
      const y = c.y + (NEAR_Y - c.y) * NEAR_P;
      if (x + 220 < seen.l || x - 220 > seen.r) continue;
      g.save();
      g.translate(x, y);
      g.scale(NEAR_P * f, NEAR_P);
      stamp(g, nearSprite(k), 0, 0);
      g.restore();
    }
  }
  function tunnelBase(g, c, now) {
    K.camera(g, c, now, 0);
    const seen = K.seen(c);
    const px = B.px;
    const sl = Math.max(X0, seen.l);
    const sr = Math.min(X1, seen.r);
    const st = Math.max(Y0, seen.t);
    const sb = Math.min(Y1, seen.b);
    if (sr > sl && sb > st) g.drawImage(B.tunnel, (sl - X0) * px, (st - Y0) * px, (sr - sl) * px, (sb - st) * px, sl, st, sr - sl, sb - st);
    // The water running, lit flecks drifting with it; white water through the gap.
    const r = seeded(77);
    g.fillStyle = 'rgba(140,160,166,.16)';
    for (let k = 0; k < 110; k++) {
      const y = WATER + 8 + r() * (Y1 - WATER - 16);
      const len = 6 + r() * 16;
      const x = X0 + ((((r() * (X1 - X0) - now * 0.04 * (0.7 + r() * 0.6)) % (X1 - X0)) + (X1 - X0)) % (X1 - X0));
      if (x > seen.l - 20 && x < seen.r) g.fillRect(x, y, len, 1);
    }
    if (seen.l < GAP[1] + 40 && seen.r > GAP[0] - 40) {
      g.fillStyle = 'rgba(200,214,224,.45)';
      for (let k = 0; k < 50; k++) {
        const x = GAP[0] - 20 + ((k * 37 + now * 0.12) % (GAP[1] - GAP[0] + 40));
        const y = WATER + 2 + ((k * 13) % 26) + Math.sin(now / 90 + k) * 2;
        g.fillRect(x, y, 4 + (k % 3) * 3, 1.4);
      }
      for (let k = 0; k < 5; k++) glow(g, '200,214,224', GAP[0] + 10 + k * 26, WATER + 6 + Math.sin(now / 200 + k) * 3, 26, 0.18, 10);
    }
    // Drips off the vault, rings where they land.
    for (const [x, per, ph] of DRIPS) {
      if (x < seen.l - 20 || x > seen.r + 20) continue;
      const u = ((now + ph) % per) / per;
      const yTop = SPRING - 6;
      const yHit = -5;
      if (u < 0.22) {
        const f = (u / 0.22) ** 2;
        g.fillStyle = 'rgba(190,204,214,.7)';
        g.fillRect(x - 0.6, yTop + (yHit - yTop) * f, 1.2, 3);
      } else if (u < 0.6) {
        const v = (u - 0.22) / 0.38;
        g.strokeStyle = `rgba(190,204,214,${(0.5 * (1 - v)).toFixed(3)})`;
        g.lineWidth = 0.8;
        g.beginPath();
        g.ellipse(x, yHit, 2 + v * 12, 0.6 + v * 2, 0, 0, TAU);
        g.stroke();
      }
    }
    // Mist lying on the water, drifting with it.
    for (let k = 0; k < 8; k++) {
      const w = seen.r - seen.l + 600;
      const x = seen.l - 300 + ((((k * 337 - now * 0.014 * (0.6 + (k % 3) * 0.2)) % w) + w) % w);
      glow(g, '150,166,190', x, WATER + 4 + (k % 3) * 9, 200 + (k % 2) * 80, 0.1, 16);
    }
    return seen;
  }
  function tunnelLight(g, c, seen, now, piers = true) {
    const sl = Math.max(X0, seen.l);
    const sr = Math.min(X1, seen.r);
    const st = Math.max(Y0, seen.t);
    const sb = Math.min(Y1, seen.b);
    g.globalCompositeOperation = 'multiply';
    if (sr > sl && sb > st) g.drawImage(B.light, (sl - X0) * LPX, (st - Y0) * LPX, (sr - sl) * LPX, (sb - st) * LPX, sl, st, sr - sl, sb - st);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.8;
    if (seen.r > GRATE - 40 && seen.l < GRATE + 200) g.drawImage(B.shaftSpr, GRATE - 22, Y0 + 16, 140, -Y0 - 18);
    // The breach's cold light down onto the gap and the water, snow drifting through it.
    if (seen.r > GAP[0] - 200 && seen.l < GAP[1] + 200) {
      const bx = (GAP[0] + GAP[1]) / 2 + 10;
      g.globalAlpha = 0.6;
      g.drawImage(B.shaftSpr, bx - 70, Y0 + 60, 180, -Y0 + WATER - 50);
      g.globalAlpha = 0.85;
      g.fillStyle = 'rgb(220,230,246)';
      const sn = seeded(404);
      for (let k = 0; k < 40; k++) {
        const u = (sn() + now * 0.00009 * (0.6 + sn())) % 1;
        g.fillRect(bx - 60 + sn() * 120 + u * 40 + Math.sin(now / 700 + k) * 8, Y0 + 70 + u * (-Y0 - 40), 1.6, 1.6);
      }
    }
    // The grate's light on the water, broken by the current.
    g.globalAlpha = 0.22;
    g.fillStyle = 'rgb(150,166,196)';
    for (let k = 0; k < 9; k++) {
      const y = WATER + 8 + k * 11;
      const w = 34 - k * 2.5;
      g.fillRect(GRATE + 70 + Math.sin(now / 260 + k * 1.7) * 5 - w / 2, y, w, 1.4);
    }
    // The lantern: its flame breathing, its light on the water.
    for (const [lx, ly] of LAMPS) {
      if (lx < seen.l - 200 || lx > seen.r + 200) continue;
      const fl = 0.85 + Math.sin(now / 90 + lx) * 0.05 + Math.sin(now / 37 + lx) * 0.04;
      g.globalAlpha = 1;
      light(g, '255,190,110', lx, ly, 70 * fl, 0.5);
      light(g, '255,170,90', lx, -40, 150 * fl, 0.12, 90);
      g.globalAlpha = 0.3 * fl;
      g.fillStyle = 'rgb(255,170,90)';
      for (let k = 0; k < 8; k++) {
        const w = (24 - k * 2.6) * (0.6 + 0.4 * Math.sin(now / 410 + k * 2.3));
        g.fillRect(lx - w / 2 + Math.sin(now / 300 + k * 1.9) * 4, WATER + 8 + k * 10 + Math.sin(k * 3.1) * 3, w, 1.2);
      }
    }
    // Dust turning in the grate's light.
    g.globalAlpha = 0.5;
    g.fillStyle = 'rgb(210,220,240)';
    const m = seeded(9);
    for (let k = 0; k < 22; k++) {
      const u = (m() + now * 0.00004 * (1 + m())) % 1;
      g.fillRect(GRATE + 10 + u * 70 + Math.sin(now / 900 + k) * 6, Y0 + 20 + u * (-Y0 - 30), 1, 1);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    if (!piers) return;
    // The near piers, sliding past faster than the wall.
    for (const x0 of PIERS) {
      const x = c.x + (x0 - c.x) * PIER_P;
      if (x + 60 < seen.l || x - 60 > seen.r) continue;
      pier(g, x);
    }
  }
  // Him on the walkway, and his reflection in the channel.
  function youOn(g, me, now) {
    const o = { ...held(me), P: { ...me.P, face: 'cold' }, face: 'cold', look: me.look ?? 0, tilt: me.tilt ?? 0 };
    g.save();
    g.beginPath();
    g.rect(me.x - 70, WATER, 140, 150);
    g.clip();
    g.globalAlpha = 0.18;
    g.translate(0, WATER * 2 + 6);
    g.scale(1, -1);
    hero(g, me.x, me.y, o, now);
    g.restore();
    g.globalAlpha = 1;
    if (me.y >= -1) {
      g.fillStyle = 'rgba(0,0,0,.38)';
      g.beginPath();
      g.ellipse(me.x, 0, 15, 3, 0, 0, TAU);
      g.fill();
    } else {
      g.fillStyle = `rgba(0,0,0,${(0.3 * (1 + me.y / 70)).toFixed(3)})`;
      g.beginPath();
      g.ellipse(me.x, 0, 15 * (1 + me.y / 140), 2.5, 0, 0, TAU);
      g.fill();
    }
    hero(g, me.x, me.y, o, now);
  }
  function drawWalk(g, t, now, c) {
    const me = walkAt(t, now);
    const seen = tunnelBase(g, c, now);
    // Rats by the grate, bolting ahead of him.
    for (const [rx, sp] of RATS) {
      const rt = Math.max(0, t - ratGo(rx)) / 1000;
      const run = rt > 0 ? 1 : 0;
      const px = rx - (run ? 230 * sp * rt + 40 * rt * rt : 0);
      if (px > seen.l - 40) rat(g, px, -2 + (rx % 7) * 0.4, -1, run, now + rx * 13);
      once(`sq${rx}`, 1, run, () => play('squeak'));
    }
    // His boots through the puddle: rings out from each step.
    if (Math.abs(me.x - PUDDLE[0]) < PUDDLE[1]) {
      const ph = ((me.d / (STRIDE.walk / 2)) % 1);
      g.strokeStyle = `rgba(180,190,200,${(0.45 * (1 - ph)).toFixed(3)})`;
      g.lineWidth = 0.8;
      g.beginPath();
      g.ellipse(me.x + 4, -4, 3 + ph * 12, 0.8 + ph * 2, 0, 0, TAU);
      g.stroke();
      if (ph < 0.35) {
        const sp = seeded(Math.floor(me.d / (STRIDE.walk / 2)) + 50);
        g.fillStyle = `rgba(190,200,210,${(0.6 * (1 - ph / 0.35)).toFixed(3)})`;
        for (let k = 0; k < 6; k++) {
          const vx = (sp() - 0.5) * 40;
          const e = ph * 0.6;
          g.fillRect(me.x + 4 + vx * e, -4 - (30 + sp() * 30) * e + 200 * e * e, 1.2, 1.2);
        }
      }
    }
    youOn(g, me, now);
    tunnelLight(g, c, seen, now, shot !== 'w-low');
  }
  function drawBreak(g, t, now, c) {
    const me = breakAt(t, now);
    const seen = tunnelBase(g, c, now);
    // A stone off the brink as he looks down, into the water.
    const ps = (t - brinkAt - 450) / 1000;
    if (ps > 0 && ps < 1.2) {
      const y = -2 + 260 * ps * ps;
      if (y < WATER + 4) {
        g.fillStyle = '#2a2520';
        g.beginPath();
        g.ellipse(BRINK - 12 - ps * 8, y, 2.4, 1.8, 0, 0, TAU);
        g.fill();
      } else {
        const v = clamp01((ps - Math.sqrt((WATER + 6) / 260)) / 0.6);
        g.strokeStyle = `rgba(200,214,224,${(0.5 * (1 - v)).toFixed(3)})`;
        g.lineWidth = 0.9;
        g.beginPath();
        g.ellipse(BRINK - 18, WATER + 4, 3 + v * 16, 1 + v * 3, 0, 0, TAU);
        g.stroke();
      }
    }
    // The slab he left, breaking off after him and dropping into the channel; spray where it goes in.
    const sb = (t - jumpT - 260) / 1000;
    {
      const x = GAP[1] + 12;
      g.save();
      if (sb > 0) {
        g.translate(x + sb * 30, Math.min(WATER + 20, 180 * sb * sb));
        g.rotate(Math.min(1.1, sb * 2.4));
        g.translate(-x, 0);
      }
      g.fillStyle = '#5e574e';
      g.fillRect(x - 12, -14, 24, 20);
      g.fillStyle = '#3b352e';
      g.fillRect(x - 12, 6, 24, 18);
      g.fillStyle = 'rgba(255,240,210,.12)';
      g.fillRect(x - 12, -14, 24, 2);
      g.restore();
      if (sb > 0.35 && sb < 1.4) {
        // Spray thrown up where it goes in: each drop its own arc, falling back.
        const e2 = sb - 0.35;
        const sp = seeded(919);
        for (let k = 0; k < 22; k++) {
          const vx = (sp() - 0.5) * 90;
          const vy = 50 + sp() * 90;
          const y = WATER + 2 - (vy * e2 - 220 * e2 * e2);
          if (y > WATER + 3) continue;
          g.fillStyle = `rgba(210,222,232,${(0.75 * (1 - e2 / 1.05)).toFixed(3)})`;
          g.fillRect(x + 22 + vx * e2, y, 1.2 + sp() * 1.8, 1.2 + sp() * 1.8);
        }
        const v = clamp01(e2 / 0.9);
        g.strokeStyle = `rgba(200,214,224,${(0.5 * (1 - v)).toFixed(3)})`;
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(x + 22, WATER + 4, 6 + v * 30, 1.5 + v * 5, 0, 0, TAU);
        g.stroke();
      }
      // Grit off the broken end as it goes.
      if (sb > 0 && sb < 0.8)
        for (let k = 0; k < 6; k++) {
          g.fillStyle = '#3a342d';
          g.fillRect(x - 10 + k * 4, -6 + 200 * (sb + k * 0.03) ** 2, 1.6, 1.6);
        }
    }
    youOn(g, me, now);
    tunnelLight(g, c, seen, now);
  }
  function drawLadder(g, t, now, h, upU, c) {
    K.camera(g, c, now, 0);
    const seen = K.seen(c);
    const px = B.px;
    const [l, rt, tp, bt] = SH;
    const a = Math.max(tp, seen.t);
    const b = Math.min(bt, seen.b);
    g.save();
    g.scale(-1, 1);
    if (b > a) g.drawImage(B.shaft, 0, (a - tp) * px, (rt - l) * px, (b - a) * px, l, a, rt - l, b - a);
    g.restore();
    // Him: out of the arch's dark toward us, across to the ladder, a look up the shaft, then he takes it and climbs facing the wall.
    if (t < L_GRAB) {
      // In from the tunnel on the right with the pistol up, across to the ladder, the pistol up the shaft, away; he takes it (LD).
      const me = LD.pose(t, now);
      let P = me.P;
      const grab = ease(clamp01((t - L_GRAB + 350) / 350));
      if (grab > 0) P = mixPose(P, ladderPose(0).P, grab);
      g.fillStyle = 'rgba(0,0,0,.35)';
      g.beginPath();
      g.ellipse(me.x, 0, 14, 2.6, 0, 0, TAU);
      g.fill();
      const hand = t >= L_AWAY ? { ...me, gun: null, away: true } : me;
      hero(g, me.x, 0, { ...held(hand), P: { ...P, face: 'cold' }, face: 'cold', tilt: me.tilt, look: me.look }, now);
    } else {
      const L = ladderPose(h);
      // Before he climbs: a tug back on the rung (is it sound?), then a last look up the ladder, eased down again as he goes.
      const tug = Math.sin(Math.PI * span(t, L_GRAB + 150, L_GRAB + 550));
      const up = ease(span(t, L_GRAB + 450, L_CLIMB)) * (1 - ease(span(t, L_CLIMB + 300, L_CLIMB + 1100)));
      hero(g, -LX + 2.2 * tug, -L.hb, { f: -1, P: L.P, reach: L.reach, st: NOGUN, face: 'cold', tilt: mix(-0.12, -0.4, up) }, now);
      // /rate (mine): black gloves and boots on his black suit were lost in the shaft; the street's light from above catches the top of
      // each fist on its rung (drawn before the shaft's light multiplies over him, so it dims with everything).
      g.strokeStyle = 'rgba(206,214,232,.75)';
      g.lineWidth = 1.1;
      g.lineCap = 'round';
      for (const [hx, hy] of L.reach) {
        g.beginPath();
        g.arc(-LX - hx, -L.hb + hy, 2.4, Math.PI * 1.2, Math.PI * 1.8);
        g.stroke();
      }
      g.lineCap = 'butt';
    }
    g.save();
    g.scale(-1, 1);
    // The cover: its section, holes and all, lifting on its far side when he pushes it.
    g.save();
    g.translate(NECK + 1, COVER);
    let x0 = 0;
    for (const e of [...HOLES.map((hx) => hx - NECK - 1), SW - NECK]) {
      const x1 = e - 1.5;
      g.fillStyle = '#2b2c30';
      g.fillRect(x0, -8, x1 - x0, 8);
      g.fillStyle = 'rgba(200,206,220,.2)';
      g.fillRect(x0, -8, x1 - x0, 1);
      g.fillStyle = 'rgba(0,0,0,.45)';
      g.fillRect(x0, -2, x1 - x0, 2);
      g.fillStyle = 'rgba(190,200,220,.65)';
      g.fillRect(x0, -9.4, x1 - x0, 1.4);
      x0 = e + 1.5;
    }
    g.restore();
    // The light: the shaft's, over all of it; then the lamplight down through the holes, snow sifting through, the gap's light.
    g.globalCompositeOperation = 'multiply';
    if (b > a) g.drawImage(B.slight, 0, (a - tp) * LPX, (rt - l) * LPX, (b - a) * LPX, l, a, rt - l, b - a);
    g.globalCompositeOperation = 'lighter';
    // Something heavy rolls over the cover (the depot up there): each hole goes dark in turn, the far side first (mirrored here).
    const lit = (i) => 1 - 0.9 * Math.sin(Math.PI * span(t, PASS_T + i * PASS_STEP, PASS_T + i * PASS_STEP + 520));
    HOLES.forEach((hx, i) => {
      const k = lit(HOLES.length - 1 - i);
      // Dec 6, later: a soft warm bloom under each hole (was a hard orange disc, like a sun), the beam soft and spreading below it,
      // breathing a little (the lamp up there is a flame).
      const fl = [0.85, 1, 0.7, 0.92][i] * (0.92 + 0.08 * Math.sin(now / 260 + i * 1.7));
      glow(g, '255,204,150', hx, COVER + 2, 8 * BEAMS[i].w, 0.4 * k * fl, 5);
      const bm = BEAMS[i];
      g.globalAlpha = k * fl;
      g.save();
      g.translate(hx, COVER);
      g.transform(1, 0, bm.sk, 1, 0, 0);
      g.drawImage(B.beam, -72 * bm.w, 0, 96 * bm.w, 400 * bm.l);
      g.restore();
      g.globalAlpha = 1;
    });
    g.globalCompositeOperation = 'source-over';
    // The lamplight seen through each hole: a thin bright slit in the iron.
    HOLES.forEach((hx, i) => {
      g.fillStyle = `rgba(255,226,180,${(0.85 * lit(HOLES.length - 1 - i)).toFixed(3)})`;
      g.fillRect(hx - 0.8, COVER - 8, 1.6, 7);
    });
    g.fillStyle = 'rgba(230,236,246,.75)';
    const r = seeded(61);
    for (let k = 0; k < 24; k++) {
      const hx = HOLES[k % HOLES.length];
      const v = (r() + now * 0.00011 * (0.6 + r())) % 1;
      g.fillRect(hx + v * 20 + Math.sin(now / 500 + k) * 3, COVER + v * 380, 1.3, 1.3);
    }
    // Grit shaken loose by it, falling from the holes and the cover's rim, gone in about 2 s.
    const ge = t - PASS_T;
    if (ge > 0 && ge < 2200) {
      g.fillStyle = 'rgba(120,110,96,.85)';
      const rg = seeded(83);
      for (let k = 0; k < 30; k++) {
        const t0 = rg() * 700;
        const s = (ge - t0) / 1000;
        if (s <= 0) continue;
        const y = COVER + 2 + 160 * s * s + 30 * s;
        if (y > 20) continue;
        const hx = k < 20 ? HOLES[k % HOLES.length] + (rg() - 0.5) * 4 : NECK + 4 + rg() * (SW - NECK - 8);
        g.fillRect(hx, y, 1.2 + rg(), 1.2 + rg());
      }
    }
    g.restore();
    if (seen.t < COVER - 12) snowfall(g, { l: seen.l, r: seen.r, t: seen.t, b: COVER - 12 }, now, 16, 0.7);
  }

  return {
    // The climb is yours: no Skip while it waits on you.
    playing: () => (hold !== null && !jumped) || (playFrom !== null && upAt === null),
    pad: () => (hold !== null && !jumped) || (playFrom !== null && upAt === null),
    frame(g, view, q, keys, now) {
      if (start === null) {
        start = now;
        if (at === 'climb') toClimb(now);
        else if (at === 'ladder') start = now - T.LAD[0];
      }
      // Dev stills: `&lad=ms` starts that far into the ladder clip (past the jump); `&hold` keeps it there; `&h=n` puts him n up the
      // played climb (with a lad past the clip's end).
      const dq = typeof location === "undefined" ? null : new URLSearchParams(location.search);
      // `&sewt=ms` any time in the whole film (past the jump's wait when later than it), with `&hold` held there.
      if (dq?.has("sewt") && (start === now || dq.has("hold"))) {
        const ms = Number(dq.get("sewt"));
        start = now - ms;
        if (ms > HOLD_T) jumped = true;
      }
      if (dq?.has("lad") && (playFrom === null || dq.has("hold"))) {
        if (!jumped || dq.has("hold")) start = now - T.LAD[0] - Number(dq.get("lad"));
        if (dq.has("h")) climbed = Math.min(CLIMB - 1, Number(dq.get("h")));
        jumped = true;
      }
      if (wantSkip && skipAt === null) {
        wantSkip = false;
        // A skip lands on the next part you play: before the jump, on the jump; before the climb, on it (a dissolve); past it, the end.
        // The walk in alone ends: the drain is the next part you play.
        if (at === 'in') skipAt = now;
        else if (playFrom === null) {
          cut(g);
          snapAt = now;
          quiet = resnap = true;
          if (!jumped && now - start < HOLD_T) start = now - HOLD_T;
          else {
            jumped = true;
            toClimb(now);
          }
        } else skipAt = now;
      }
      const dt = lastNow === null ? 0 : Math.min(50 * ffRate(), now - lastNow);
      lastNow = now;
      K.decay(dt);
      let t = now - start;
      // Set for the jump: the clock holds until you press jump (a fresh press), then runs on into it.
      if (!jumped && playFrom === null && t >= HOLD_T) {
        hold ??= now;
        start = now - HOLD_T;
        t = HOLD_T;
        if (keys & 4 & ~prevK) jumped = true;
      }
      prevK = keys;
      // Its black is down by then: leave the last frame (black) on the canvas for the drain to come up out of.
      if (at === 'in' && t >= T.IN[1]) return void end(false);
      K.setup(g, view, q);
      const px = Math.min(2, K.px);
      bakes(px);
      B.light ??= bakeTunnelLight();
      B.shaftSpr ??= shaftSprite();
      B.beam ??= beamSprite();
      B.slight ??= bakeShaftLight();
      // The played climb: W (jump) moves him up the ladder; let go and he holds on.
      if (t >= T.LAD[1] && playFrom === null) playFrom = now;
      let upU = 0;
      if (playFrom !== null && upAt === null) {
        pressed = !!(keys & 4);
        if (pressed) climbed = Math.min(CLIMB, climbed + (CLIMB_V * dt) / 1000);
        if (climbed >= CLIMB) upAt = now;
      }
      if (upAt !== null) upU = span(now, upAt, upAt + UP_MS);
      const h = Math.min(-COVER - 52, 40 * ease(span(t, L_CLIMB, T.LAD[1])) + climbed + (upAt !== null ? ((now - upAt) * CLIMB_V) / 1000 : 0));
      const n = Math.floor(h / RUNG);
      if (n > rungs) rungs = n;
      if (upAt !== null && now - upAt > UP_MS + 200) end(false);
      if (skipAt !== null && now - skipAt > 400) end(true);
      // Which shot; a dissolve when it changes, the camera set straight on the new one.
      const lad = playFrom !== null || t >= T.LAD[0];
      const me = lad ? { x: -LX } : t >= T.BREAK[0] ? breakAt(t, now) : t >= T.WALK[0] ? walkAt(t, now) : inAt(t, now);
      const want = shotAt(lad ? Math.max(t, T.LAD[0]) : t, me, h, upU);
      if (resnap) cam.snap(want);
      else if (shot !== null && want.id !== shot && now - snapAt > DISSOLVE) {
        cut(g);
        snapAt = now;
        cam.snap(want);
      }
      shot = want.id;
      const c = cam.step(want, dt);
      // Sounds.
      once('wind', 300, t, () => play('wind'));
      once('drip1', T.WALK[0] + 1400, t, () => play('drip'));
      once('drip2', T.WALK[0] + 6200, t, () => play('drip'));
      once('roar', T.BREAK[0] + 50, t, () => play('channel'));
      once('pebble', brinkAt + 450, t, () => play('plop'));
      once('jump', jumpT, t, () => play('whoosh'));
      once('crumble', jumpT + 200, t, () => play('crumble'));
      once('land', landT, t, () => (play('heavyland'), K.kick(0.45)));
      once('splash', jumpT + 260 + 700, t, () => play('splash'));
      once('look', L_ARRIVE + 300, t, () => play('drip'));
      once('over', PASS_T - 250, t, () => play('rumble'));
      once('grit', PASS_T + 250, t, () => play('grit'));
      once('away', L_AWAY, t, () => play('holster'));
      once('grab', L_GRAB, t, () => play('grab'));
      once('creak', L_GRAB + 200, t, () => play('creak'));
      g.fillStyle = '#000';
      K.frameSpace(g);
      g.fillRect(-10, -10, 980, 560);
      if (lad) drawLadder(g, Math.max(t, T.LAD[0]), now, h, upU, c);
      else if (t >= T.BREAK[0]) drawBreak(g, t, now, c);
      else if (t >= T.WALK[0]) drawWalk(g, t, now, c);
      else drawIn(g, t, now, c);
      // The last frame of the shot before, fading out over this one.
      const da = 1 - soft(span(now, snapAt, snapAt + DISSOLVE));
      if (snap && da > 0) {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalAlpha = da;
        g.drawImage(snap, 0, 0);
        g.globalAlpha = 1;
      }
      if (hold !== null && !jumped) {
        K.world(g);
        prompt(g, view, PHONE ? [['', 'Push up to jump across']] : [['Space', 'Jump across']], Math.min(1, (now - hold) / 300), view.t + view.h * 0.2);
      }
      // The prompt while the climb is yours (after a moment of not climbing, or at its start).
      if (playFrom !== null && upAt === null) {
        K.world(g);
        prompt(g, view, PHONE ? [['', 'Hold up to climb']] : [['W', 'Climb']], Math.min(1, (now - playFrom) / 300) * (pressed && climbed > 30 ? 0.35 : 1), view.t + view.h * 0.2);
      }
      const black = Math.max(1 - soft(span(t, 0, 700)), upAt === null ? 0 : soft(span(now, upAt + 150, upAt + UP_MS)), t < T.IN[1] ? soft(span(t, T.IN[1] - 1250, T.IN[1] - 150)) : 0, skipAt === null ? 0 : span(now - skipAt, 0, 350));
      K.post(g, view, { black, bars: 1, vig: 1, grain: 0.09 });
      quiet = resnap = false;
    },
    skip() {
      wantSkip = true;
    },
  };
}
