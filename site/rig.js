// Area 17, Kalpe's arena: The Gorge Rig (Adrian, Nov 7). His training rig of planks and beams hung on ropes across a misty gorge above the
// Hidden Valley before sunrise (Adrian, Nov 14: still night at about 5:30, an orange band low down; the road in is about 5:15, `hour`). The ropes are only drawn; nothing you stand on moves.
// bakeRig paints the still picture once; drawRigLive is the cheap live layer (stamped sprites and a few short paths, no gradients per frame).
// Every number and every prop here is mine, unconfirmed.
// Dec 11 (Adrian: "revamp the whole Kalpe battle arena"): the arena's picture is rigart.js now (2.5D, the War Room's light); what's left
// here is the live layer on that picture, the bell, the watchers, and the old flat pieces Area 18's road still uses (`bakeRigFar`, `RIG_KIT`).
import { H, MAPS } from './sim.js';
import { GOLD, INK, outlined, sprite, stamp } from './heroes.js';
import { KIT } from './art.js';
import { play } from './audio.js';
import { VY, pr, sOf } from './depth.js';
import { HOLLOWS, LANTERNS, MAST_TOP, STONE, ZH, bakeRigArena, lineY, setRigArenaSky } from './rigart.js';

export const RIG_MAP = MAPS.findIndex((m) => m.name === 'The Gorge Rig');
const [, , , , , BELL, , BEAM] = MAPS[RIG_MAP].platforms;

const LAC = ['#4e3726', '#2c1e14', '#140d08'];
const BRASS = ['#f0cf78', '#c9a24a', '#7a5a1e'];
const ROPE = '#a08a66';
const WOOD = ['#a3835c', '#6e5236', '#3a2a1a'];
// The arena's props are painted like the rig: a fill, no ink edge (the old outlined() look clashed with it).
function painted(g, fill, path) {
  g.beginPath();
  path();
  g.fillStyle = fill;
  g.fill();
}

const quad = (a, c, b, t) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * c + t * t * b;
const vfade = (g, y0, y1, ...stops) => {
  const f = g.createLinearGradient(0, y0, 0, y1);
  stops.forEach((c, i) => f.addColorStop(i / (stops.length - 1), c));
  return f;
};
const hfade = (g, x0, x1, ...stops) => {
  const f = g.createLinearGradient(x0, 0, x1, 0);
  stops.forEach((c, i) => f.addColorStop(i / (stops.length - 1), c));
  return f;
};

// A twisted rope along a curve: a dark edge, the hemp, and the lay of the strands.
function rope(g, x0, y0, cx, cy, x1, y1, w = 3, color = ROPE) {
  g.lineCap = 'round';
  g.strokeStyle = INK;
  g.lineWidth = w + 2;
  g.beginPath();
  g.moveTo(x0, y0);
  g.quadraticCurveTo(cx, cy, x1, y1);
  g.stroke();
  g.strokeStyle = color;
  g.lineWidth = w;
  g.stroke();
  if (w < 2.5) return (g.lineCap = 'butt');
  const len = Math.hypot(x1 - x0, y1 - y0) + Math.hypot(cx - x0, cy - y0) * 0.3;
  g.strokeStyle = 'rgba(36,24,12,.55)';
  g.lineWidth = 1;
  g.beginPath();
  for (let s = 0; s < len; s += 6) {
    const t = s / len;
    const x = quad(x0, cx, x1, t);
    const y = quad(y0, cy, y1, t);
    g.moveTo(x - w * 0.4, y - w * 0.45);
    g.lineTo(x + w * 0.4, y + w * 0.45);
  }
  g.stroke();
  g.lineCap = 'butt';
}

// Rope wound round a timber where two meet.
function lashing(g, x, y, w, turns = 3) {
  for (let i = 0; i < turns; i++) outlined(g, i % 2 ? '#b9a178' : '#d2bd92', () => g.roundRect(x - w / 2 - 1.5, y + i * 3 - 4, w + 3, 3, 1), 1);
}

// A lacquered timber: dark wood, a lit edge on the dawn side, gold caps on the ends.
function timber(g, x, y, w, h, caps = false) {
  outlined(g, w > h ? vfade(g, y, y + h, LAC[0], LAC[1], LAC[2]) : hfade(g, x, x + w, LAC[2], LAC[1], LAC[0], LAC[1]), () => g.rect(x, y, w, h), 1.8);
  g.fillStyle = 'rgba(230,200,150,.16)';
  if (w > h) g.fillRect(x + 2, y + 1, w - 4, 1.4);
  else g.fillRect(x + w - 3, y + 2, 1.4, h - 4);
  if (!caps) return;
  for (const cx of w > h ? [x - 2, x + w - 4] : [x - 2]) outlined(g, vfade(g, y, y + h, BRASS[0], BRASS[2]), () => g.rect(cx, w > h ? y - 1 : y - 3, w > h ? 6 : w + 4, w > h ? h + 2 : 5), 1.4);
}

// ---------- The still picture ----------

// Night with the sun just under the far cliff: navy overhead, an orange band low down. hour 0 is the road in (~5:15, darker, more stars),
// 1 the rig itself (~5:30, Adrian, Nov 14: still night; a little more orange than the road, no sun showing).
export const SKY = [
  ['#03071a', '#060e24', '#0c1630', '#16203a', '#2c2c3a', '#6a3c2c', '#a85a2c'],
  // Dec 11: the rebuilt arena's (rigart.js SKY_STOPS), so the duel's cliff top still matches it.
  ['#040817', '#0a142f', '#141f40', '#2a2b4c', '#553952', '#a2593f', '#de8d50'],
];
// A scene can bake the rig under its own sky gradient (Area 19's entrance, duel.js: one sunrise from its cliff top down; Adrian, Nov 15).
let skyFill = null;
export const setRigSky = (f) => {
  skyFill = f;
  setRigArenaSky(f);
};
function sky(g, view, r, left, top, wide, tall, hour = 1) {
  g.fillStyle = skyFill ? skyFill(g) : vfade(g, top, H, ...SKY[hour]);
  g.fillRect(left, top, wide, tall);
  // The sun, just under the far cliff: an orange glow, not up yet.
  const dawn = g.createRadialGradient(1060, 470, 20, 1060, 470, 640);
  dawn.addColorStop(0, `rgba(255,150,70,${hour ? 0.5 : 0.42})`);
  dawn.addColorStop(0.4, `rgba(230,110,50,${hour ? 0.18 : 0.14})`);
  dawn.addColorStop(1, 'rgba(230,110,50,0)');
  g.fillStyle = dawn;
  g.fillRect(left, top, wide, tall);
  // Stars still out overhead.
  for (let i = 0; i < wide / (hour ? 24 : 18); i++) {
    const x = left + r() * wide;
    const y = top + r() * (hour ? 230 : 260);
    g.fillStyle = `rgba(232,236,240,${(0.2 + r() * 0.55) * (1 - (y - top) / (hour ? 260 : 290))})`;
    g.fillRect(x, y, r() < 0.15 ? 2 : 1.2, r() < 0.15 ? 2 : 1.2);
  }
  // Thin high cloud, lit orange underneath.
  for (let i = 0; i < wide / 150; i++) {
    const x = left + r() * wide;
    const y = top + 70 + r() * 150;
    g.fillStyle = `rgba(${220 + Math.floor(r() * 30)},${120 + Math.floor(r() * 40)},80,${(0.06 + r() * 0.1) * (hour ? 0.85 : 0.7)})`;
    g.beginPath();
    g.ellipse(x, y, 60 + r() * 150, 2 + r() * 3.5, -0.02, 0, Math.PI * 2);
    g.fill();
  }
}

function mistBand(g, r, left, wide, y, a, spread = 18) {
  // Dusky, warmed a little from below.
  g.fillStyle = `rgba(120,108,112,${a * 0.8})`;
  for (let x = left - 60; x < left + wide + 60; x += 110 + r() * 60) {
    g.beginPath();
    g.ellipse(x, y + (r() - 0.5) * spread, 150 + r() * 90, 12 + r() * 14, 0, 0, Math.PI * 2);
    g.fill();
  }
}

// Five roofs far down in the valley mist: Mae's pagoda, seen from his rig. A pin of lamp light in it.
function farPagoda(g, x, base) {
  g.fillStyle = 'rgba(46,54,66,.5)';
  g.fillRect(x - 7, base - 66, 14, 66);
  for (let i = 0; i < 5; i++) {
    const w = 25 - i * 3.6;
    const y = base - 12 - i * 13;
    g.beginPath();
    g.moveTo(x - w - 4, y - 1);
    g.quadraticCurveTo(x - w * 0.5, y - 3, x, y - 9);
    g.quadraticCurveTo(x + w * 0.5, y - 3, x + w + 4, y - 1);
    g.lineTo(x + w * 0.7, y + 1.5);
    g.lineTo(x - w * 0.7, y + 1.5);
    g.closePath();
    g.fill();
  }
  g.fillRect(x - 0.8, base - 84, 1.6, 12);
  g.fillStyle = 'rgba(255,214,140,.75)';
  g.fillRect(x - 1, base - 33, 2, 2.4);
}

function farFall(g, x, y0, y1) {
  g.fillStyle = vfade(g, y0, y1, 'rgba(236,236,228,.42)', 'rgba(236,236,228,.3)', 'rgba(236,236,228,0)');
  g.fillRect(x, y0, 5, y1 - y0);
  g.fillStyle = 'rgba(236,236,228,.2)';
  g.fillRect(x + 1.5, y0, 1.2, y1 - y0);
  g.fillStyle = 'rgba(226,228,220,.22)';
  g.beginPath();
  g.ellipse(x + 2, y1 - 4, 26, 7, 0, 0, Math.PI * 2);
  g.fill();
}

function farRanges(g, view, r, left, wide) {
  const { peak } = KIT;
  // Dark against the sky, the snow on them catching the orange.
  for (let x = left - 160; x < left + wide; x += 160 + r() * 150) peak(g, r, x, 470, 280 + r() * 160, 170 + r() * 90, 1060, '#4a3e3a', '#1c2232', '#d8946a');
  mistBand(g, r, left, wide, 400, 0.32);
  farPagoda(g, 300, 452);
  // A village roofline along the valley floor beside it.
  g.fillStyle = 'rgba(46,54,66,.32)';
  for (const [x, w] of [[214, 22], [244, 16], [348, 20], [376, 14], [404, 24]]) {
    g.beginPath();
    g.moveTo(x - w / 2 - 3, 452);
    g.quadraticCurveTo(x, 444, x + w / 2 + 3, 452);
    g.lineTo(x + w / 2, 458);
    g.lineTo(x - w / 2, 458);
    g.closePath();
    g.fill();
  }
  for (let x = left - 120; x < left + wide; x += 190 + r() * 170) peak(g, r, x, 492, 260 + r() * 150, 110 + r() * 70, 1060, '#352e2e', '#121824', r() < 0.4 ? '#c08060' : null);
  farFall(g, 770, 262, 452);
  mistBand(g, r, left, wide, 446, 0.4, 24);
  // Light breaking past the far cliff, uneven on purpose.
  for (const [a, spread, power] of [[2.55, 0.05, 0.14], [2.74, 0.08, 0.1], [2.9, 0.04, 0.12], [3.04, 0.07, 0.08]]) {
    const beam = g.createRadialGradient(1040, 90, 20, 1040, 90, 760);
    beam.addColorStop(0, `rgba(255,170,100,${power * 0.8})`);
    beam.addColorStop(1, 'rgba(255,150,90,0)');
    g.fillStyle = beam;
    g.beginPath();
    g.moveTo(1040, 90);
    g.lineTo(1040 + Math.cos(a - spread) * 780, 90 + Math.sin(a - spread) * 780);
    g.lineTo(1040 + Math.cos(a + spread) * 780, 90 + Math.sin(a + spread) * 780);
    g.closePath();
    g.fill();
  }
}

// A timber tower: two uprights braced with crossed poles and lashed at every joint. foot[i] is where each upright ends.
function tower(g, xs, topY, foot) {
  const w = 12;
  for (let i = 0; i < xs.length; i++) timber(g, xs[i] - w / 2, topY + 4, w, foot[i] - topY - 4);
  const bottom = Math.min(...foot);
  for (let y = topY + 14; y + 40 < bottom; y += 75) {
    const y1 = Math.min(y + 75, bottom - 6);
    g.strokeStyle = INK;
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(xs[0] + 4, y);
    g.lineTo(xs[1] - 4, y1);
    g.moveTo(xs[1] - 4, y);
    g.lineTo(xs[0] + 4, y1);
    g.stroke();
    g.strokeStyle = LAC[1];
    g.lineWidth = 3.6;
    g.stroke();
    timber(g, xs[0], y1 - 3, xs[1] - xs[0], 7);
    for (const x of xs) lashing(g, x, y1 - 2, w);
    const mx = (xs[0] + xs[1]) / 2;
    const my = (y + y1) / 2;
    outlined(g, '#cbb58a', () => g.arc(mx, my, 3.4, 0, Math.PI * 2), 1.2);
  }
}

// A planked top with a beam under it, gold-capped: the towers' platforms and the bell frame.
function deck(g, pl, depth = 14) {
  const { x, y, w } = pl;
  timber(g, x, y + 5, w, depth, true);
  outlined(g, vfade(g, y - 1, y + 6, WOOD[0], WOOD[1]), () => g.rect(x, y - 1, w, 6), 1.6);
  g.strokeStyle = 'rgba(30,20,10,.55)';
  g.lineWidth = 1;
  g.beginPath();
  for (let sx = x + 15; sx < x + w - 6; sx += 16) {
    g.moveTo(sx, y);
    g.lineTo(sx, y + 5);
  }
  g.stroke();
  g.fillStyle = 'rgba(255,238,200,.5)';
  g.fillRect(x + 1, y - 0.5, w - 2, 1.2);
}

// A stretch of rope bridge: loose slats on two stringers, posts at each end and a hand rope laced down to the slats.
function bridge(g, pl, rail = 34) {
  const { x, y, w } = pl;
  const sag = Math.min(8, w * 0.03);
  for (const end of [x + 2, x + w - 8]) timber(g, end, y - rail - 2, 6, rail + 14, true);
  rope(g, x + 5, y - rail, x + w / 2, y - rail + sag * 2, x + w - 5, y - rail, 2.4);
  g.strokeStyle = 'rgba(120,102,74,.75)';
  g.lineWidth = 1;
  g.beginPath();
  for (let sx = x + 20; sx < x + w - 14; sx += 18) {
    const top = quad(y - rail, y - rail + sag * 2, y - rail, (sx - x) / w);
    g.moveTo(sx, top);
    g.lineTo(sx + 6, y);
  }
  g.stroke();
  rope(g, x, y + 7, x + w / 2, y + 9, x + w, y + 7, 2);
  for (let sx = x; sx < x + w - 2; sx += 13) {
    const sw = Math.min(11, x + w - sx);
    outlined(g, (sx / 13) % 3 < 1 ? WOOD[1] : WOOD[0], () => g.rect(sx, y - 1, sw, 6), 1.2);
  }
  g.fillStyle = 'rgba(255,238,200,.42)';
  for (let sx = x; sx < x + w - 2; sx += 13) g.fillRect(sx + 1, y - 0.5, Math.min(9, x + w - sx - 2), 1);
}

// The arena's picture (rigart.js).
export const bakeRig = bakeRigArena;

// ---------- The live layer ----------

// Area 19: his people, sent off by "Leave us." in his entrance (duel.js), watch the duel from the dark of the gorge walls: eyes only, opening
// one after another, blinking now and then. Mine, unconfirmed: all of it.
// shortcut: stays on after the fight, so Practice on this map later in the same page load shows them too; reset it there if that matters.
let watching = false;
let watchFrom = null;
export function setRigWatch(on) {
  watching = on;
  watchFrom = null;
}
// In the dark hollows of the gorge's walls (rigart.js HOLLOWS, Dec 11).
const WATCHERS = HOLLOWS;
function drawWatchers(g, t) {
  if (!watching) return;
  watchFrom ??= t;
  WATCHERS.forEach(([x, y], i) => {
    const age = t - watchFrom - i * 170;
    if (age < 0) return;
    const blink = (t + i * 2711) % 5300 < 130 ? 0.2 : 1;
    const open = Math.min(1, age / 320) * blink;
    g.fillStyle = 'rgba(3,4,8,.8)';
    g.fillRect(x - 7, y - 3, 14, 6);
    g.fillStyle = `rgba(236,230,206,${0.8 * Math.min(1, age / 320)})`;
    const h = Math.max(0.5, 2.2 * open);
    g.fillRect(x - 5, y - h / 2, 3, h);
    g.fillRect(x + 2, y - h / 2, 3, h);
  });
}

let tollAsked = false;
let tolled = -1e9;
// A life lost on the rig: the bell tolls. Called from the knockout effect; the swing starts on the next frame, on the draw clock.
export function rigToll() {
  tollAsked = true;
  play('bell');
}

const bellSprite = () =>
  sprite('rigbell', [-22, -2, 44, 50], (g) => {
    painted(g, '#3a3c40', () => g.rect(-3, -2, 6, 6));
    const body = g.createLinearGradient(-18, 0, 18, 0);
    body.addColorStop(0, '#2a1e10');
    body.addColorStop(0.35, '#6e5426');
    body.addColorStop(0.55, '#a07c38');
    body.addColorStop(1, '#2a1e10');
    painted(g, body, () => {
      g.moveTo(-11, 4);
      g.quadraticCurveTo(0, 0, 11, 4);
      g.lineTo(15, 38);
      g.quadraticCurveTo(19, 42, 19, 44);
      g.lineTo(-19, 44);
      g.quadraticCurveTo(-19, 42, -15, 38);
      g.closePath();
    });
    // The dawn behind it catches its right shoulder and lip.
    g.strokeStyle = 'rgba(255,214,150,.55)';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(10, 5);
    g.lineTo(14.4, 38);
    g.quadraticCurveTo(18.4, 42, 18.6, 43.4);
    g.stroke();
    // Raised bands and rows of knobs; the round pad where the log strikes.
    g.strokeStyle = 'rgba(20,14,6,.7)';
    g.lineWidth = 1.2;
    g.beginPath();
    for (const y of [10, 24, 38]) {
      g.moveTo(-14 - (y - 4) * 0.08, y);
      g.lineTo(14 + (y - 4) * 0.08, y);
    }
    g.moveTo(0, 10);
    g.lineTo(0, 24);
    g.stroke();
    g.fillStyle = 'rgba(240,206,120,.55)';
    for (const y of [13, 17, 21]) for (const x of [-9, -5, 4, 8]) g.fillRect(x, y, 1.6, 1.6);
    painted(g, '#8a6a2c', () => g.arc(-6, 31, 3.6, 0, Math.PI * 2));
    g.fillStyle = GOLD;
    g.fillRect(-18, 42.5, 36, 1.4);
  });

const stripSprite = (pale) =>
  sprite(`rigstrip${pale}`, [-4, 0, 8, 30], (g) => {
    painted(g, pale ? '#d9cdb2' : '#39434e', () => {
      g.moveTo(-3, 0);
      g.lineTo(3, 0);
      g.lineTo(3, 26);
      g.lineTo(0, 22);
      g.lineTo(-3, 26);
      g.closePath();
    });
    g.fillStyle = pale ? 'rgba(160,120,50,.6)' : GOLD;
    g.fillRect(-3, 2, 6, 1.2);
  });

const plateSprite = () =>
  sprite('rigplate', [-9, -9, 18, 18], (g) => {
    painted(g, '#5e4630', () => g.arc(0, 0, 7.5, 0, Math.PI * 2));
    painted(g, '#7a5a38', () => g.arc(-0.6, -0.6, 6.6, 0, Math.PI * 2));
    g.strokeStyle = BRASS[1];
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(0, 0, 4.6, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = INK;
    g.fillRect(-1, -1, 2, 2);
  });

const craneSprite = (up) =>
  sprite(`rigcrane${up}`, [-24, -16, 48, 26], (g) => {
    g.lineCap = 'round';
    g.strokeStyle = '#ece8dc';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(-13, 0);
    g.lineTo(9, 0);
    g.lineTo(19, -3);
    g.stroke();
    g.strokeStyle = '#1a1c20';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(-13, 0);
    g.lineTo(-22, 1.5);
    g.moveTo(19, -3);
    g.lineTo(22, -2);
    g.stroke();
    g.fillStyle = '#b8342a';
    g.fillRect(16.5, -4.4, 2, 1.6);
    g.fillStyle = '#ece8dc';
    g.beginPath();
    g.moveTo(-4, 0);
    g.quadraticCurveTo(-2, up ? -12 : 7, -10, up ? -15 : 10);
    g.lineTo(4, 0);
    g.closePath();
    g.fill();
    g.fillStyle = '#1a1c20';
    g.beginPath();
    g.moveTo(-10, up ? -15 : 10);
    g.lineTo(-6, up ? -9 : 6);
    g.lineTo(-3, up ? -11 : 8);
    g.closePath();
    g.fill();
    g.lineCap = 'butt';
  });

// Dec 11: the great line is on the rig's back plane (rigart.js ZH), so everything on it is placed through the same camera.
const VX = 480;
const onBack = (x, y) => pr(VX, x, y, ZH);
const STRIPS = [206, 258, 470, 506, 606, 776, 868, 910].map((x, i) => [...onBack(x, lineY(x) + 2), i % 2 === 0]);
const PLATES = [[BEAM.x + 26, 18], [BEAM.x + 55, 28], [BEAM.x + 84, 20]];
const BELL_HOOK = { x: BELL.x + BELL.w / 2, y: BELL.y + 17 };
// A lantern's flame breathing: a small warm glow laid over its paper, added.
const flameSprite = () =>
  sprite('rigflame', [-16, -16, 32, 32], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 16);
    f.addColorStop(0, 'rgba(255,214,150,.7)');
    f.addColorStop(0.4, 'rgba(255,160,80,.25)');
    f.addColorStop(1, 'rgba(255,140,60,0)');
    g.fillStyle = f;
    g.beginPath();
    g.arc(0, 0, 16, 0, Math.PI * 2);
    g.fill();
  });
const GUST_EVERY = 13000;
const GUST_LEN = 3200;
const gustAt = (t) => {
  const u = (t % GUST_EVERY) / GUST_LEN;
  return u < 1 ? Math.sin(u * Math.PI) : 0;
};

// The banner at the mast head, streaming down the gorge. A short path each frame, no gradient.
function banner(g, t, gust) {
  const s = sOf(ZH);
  g.save();
  g.translate(VX * (1 - s), VY * (1 - s));
  g.scale(s, s);
  const x = MAST_TOP.x + 4;
  const y = MAST_TOP.y + 4;
  const len = 44 + gust * 8;
  const wave = (u) => Math.sin(u * 5 - t * (0.006 + gust * 0.006)) * (2 + u * 5) + u * (6 - gust * 5);
  g.beginPath();
  g.moveTo(x, y);
  for (let i = 1; i <= 8; i++) g.lineTo(x + (len * i) / 8, y + wave(i / 8));
  for (let i = 8; i >= 0; i--) g.lineTo(x + (len * i) / 8 - (i === 8 ? 6 : 0), y + 13 - (i / 8) * 3 + wave(i / 8));
  g.closePath();
  g.fillStyle = '#2c343e';
  g.fill();
  g.strokeStyle = GOLD;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x + 2, y + 1.5);
  for (let i = 1; i <= 8; i++) g.lineTo(x + (len * i) / 8 - 1, y + 1.5 + wave(i / 8));
  g.stroke();
  // His mark: a four-point star, in gold.
  const mx = x + len * 0.36;
  const my = y + 6.5 + wave(0.36);
  g.fillStyle = GOLD;
  g.beginPath();
  for (let i = 0; i < 4; i++) {
    const b = (i * Math.PI) / 2;
    g.lineTo(mx + Math.cos(b) * 4, my + Math.sin(b) * 4);
    g.lineTo(mx + Math.cos(b + Math.PI / 4) * 1.2, my + Math.sin(b + Math.PI / 4) * 1.2);
  }
  g.fill();
  g.restore();
}

function drawBell(g, t) {
  if (tollAsked) {
    tolled = t;
    tollAsked = false;
  }
  const e = t - tolled;
  const ring = e >= 0 && e < 6000 ? Math.exp(-e / 1500) : 0;
  const swing = Math.sin(t * 0.0011) * 0.03 + ring * 0.2 * Math.sin(e * 0.0055);
  // The striking log, hung beside it on two ropes: it swings in, then settles.
  const log = Math.sin(t * 0.0013 + 1) * 1.5 - ring * 10 * Math.sin(e * 0.0055 + 0.6);
  const ly = BELL.y + 46;
  const lx = BELL_HOOK.x - 44 + log;
  g.strokeStyle = '#7d6b4e';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(BELL.x + 18, BELL.y + 20);
  g.lineTo(lx + 4, ly);
  g.moveTo(BELL.x + 34, BELL.y + 20);
  g.lineTo(lx + 20, ly);
  g.stroke();
  // The log: bark, a lit top from the dawn behind, its cut end.
  painted(g, '#4a3826', () => g.roundRect(lx, ly - 3, 24, 7, 3.4));
  painted(g, '#6e5236', () => g.roundRect(lx + 0.6, ly - 2.6, 22.8, 3.6, 1.8));
  g.fillStyle = 'rgba(255,214,150,.4)';
  g.fillRect(lx + 3, ly - 2.8, 18, 0.8);
  painted(g, '#8a6c48', () => g.ellipse(lx + 23, ly + 0.5, 1.4, 3.2, 0, 0, Math.PI * 2));
  g.save();
  g.translate(BELL_HOOK.x, BELL_HOOK.y + 6);
  g.rotate(swing);
  stamp(g, bellSprite());
  g.restore();
}

export function drawRigLive(g, view, t, low) {
  const gust = gustAt(t);
  // A pair of cranes crossing far off, always together.
  const lap = 26000;
  const u = (t % lap) / 11000;
  if (u < 1) {
    const dir = Math.floor(t / lap) % 2 ? -1 : 1;
    for (const [dx, dy, ph] of [[0, 0, 0], [-30, 9, 1.3]]) {
      const x = dir > 0 ? view.l - 40 + (view.w + 80) * u + dx : view.l + view.w + 40 - (view.w + 80) * u - dx;
      g.save();
      g.translate(x, 40 + dy + Math.sin(u * 7 + ph) * 4);
      g.scale(dir * 0.8, 0.8);
      stamp(g, craneSprite(Math.sin(t * 0.008 + ph) > 0));
      g.restore();
    }
  }
  // Cloth strips on the great line, leaning down the gorge, flaring in a gust.
  for (let i = 0; i < (low ? 4 : STRIPS.length); i++) {
    const [x, y, pale] = STRIPS[low ? i * 2 : i];
    g.save();
    g.translate(x, y);
    g.rotate(-0.2 - Math.sin(t * 0.004 + i * 1.3) * 0.12 - gust * 0.45);
    stamp(g, stripSprite(pale));
    g.restore();
  }
  banner(g, t, gust);
  // Practice plates under the log.
  const plate = plateSprite();
  g.strokeStyle = '#6e5e46';
  g.lineWidth = 1;
  for (let i = 0; i < PLATES.length; i++) {
    const [x, len] = PLATES[i];
    const a = Math.sin(t * 0.0021 + i * 1.9) * 0.14 + gust * 0.2;
    const px = x + Math.sin(a) * len;
    const py = BEAM.y + 11 + Math.cos(a) * len;
    g.beginPath();
    g.moveTo(x, BEAM.y + 11);
    g.lineTo(px, py);
    g.stroke();
    stamp(g, plate, px, py + 6);
  }
  drawBell(g, t);
  drawWatchers(g, t);
  // The lanterns breathing (their paper and their light are baked; this is the flame's flicker over them).
  const flame = flameSprite();
  g.globalCompositeOperation = 'lighter';
  LANTERNS.forEach((l, i) => {
    const [x, y] = pr(VX, l.x, l.y, l.z);
    g.globalAlpha = 0.45 + Math.sin(t * 0.013 + i * 2.1) * 0.12 + Math.sin(t * 0.031 + i) * 0.08;
    stamp(g, flame, x, y);
  });
  {
    const [x, y] = pr(VX, STONE.x, STONE.y - 31.5, STONE.z);
    g.globalAlpha = 0.35 + Math.sin(t * 0.017) * 0.1;
    g.drawImage(flame, x - 7, y - 7, 14, 14);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  // Needles on the wind.
  g.fillStyle = '#2c3430';
  for (let i = 0; i < (low ? 5 : 12); i++) {
    const span = view.w + 120;
    const x = view.l - 60 + ((i * 211 + t * (0.05 + (i % 4) * 0.012)) % span);
    const y = 120 + ((i * 97) % 320) + Math.sin(t * 0.002 + i) * 14;
    g.save();
    g.translate(x, y);
    g.rotate(t * 0.004 + i);
    g.fillRect(-2.5, -0.6, 5, 1.2);
    g.restore();
  }
}

// ---------- For Area 18's road, which ends at the rig's foot (crossing.js) ----------

// The rig's dawn and far ranges alone, for the road's long picture.
export function bakeRigFar(g, view, r, left, top, wide, tall) {
  sky(g, view, r, left, top, wide, tall, 0);
  farRanges(g, view, r, left, wide);
}
// Its timbers, for the road's last floors.
export const RIG_KIT = { bridge, deck, rope, timber, tower };
