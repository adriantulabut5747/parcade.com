// Mech William's body, rebuilt (Dec 7). Adrian: "more like a robot, an epic one, and a scary one"; one hand a built-in minigun, the other
// a melee weapon (a grinder disc, his pick); 3x your size; Greg off his shoulder. Mine, unseen: everything about how it looks.
//
// A hunched iron walker on reverse-jointed legs with clawed feet; a barrel chest of riveted plate, his furnace core low in the belly and
// the beam's lens under it; an armoured hood with a hot visor slit, William a dark shape behind the cockpit glass under it; two
// smokestacks on his back that are his mortar's tubes, and a rocket pod between them; the far arm a six-barrel gun on a drum, the near
// arm a heavy forearm ending in the grinder (the disc itself is live, it turns). Wear by stage: whole, then plates gone and ribs bare,
// then the core open and glowing. Painted once per frame and stamped (mech.js); feet at 0,0, facing right.
import { INK, drawHero, outlined } from './heroes.js';
import { HANDLER } from './sim.js';
import { hgrad, seeded, vgrad } from './paint.js';
import { vn } from './mossart.js';

// Dec 9 (Adrian: out of place in the bay): the bay's own iron, neutral and a touch warm, no blue (the light map cools it).
export const IRON = ['#dedbd2', '#b6b3aa', '#8d8b84', '#56554f'];
const TAU = Math.PI * 2;
const BRASS = ['#e6c67a', '#b88a38', '#7a5620'];
const HOT = ['#fffbe8', '#ffe28a', '#ffb83a', '#c8560c'];
export const BODY_BOX = [-120, -190, 250, 200];

// Dec 9: shading in flat bands with hard edges, like the heroes' fills and the bay's painted props (was a smooth airbrushed ramp,
// which read as plastic next to them). The lit band is the narrowest.
const fade = (g, x0, y0, x1, y1, ...colors) => {
  const p = g.createLinearGradient(x0, y0, x1, y1);
  const n = colors.length;
  const edge = (i) => (i === 0 ? 0 : 0.28 + ((i - 1) * 0.72) / (n - 1));
  colors.forEach((c, i) => {
    p.addColorStop(edge(i), c);
    p.addColorStop(Math.min(1, edge(i + 1)), c);
  });
  return p;
};
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function rivet(g, x, y, r = 1.3) {
  g.fillStyle = 'rgba(0,0,0,.55)';
  g.beginPath();
  g.arc(x + 0.5, y + 0.6, r, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#c9ccd0';
  g.beginPath();
  g.arc(x, y, r * 0.8, 0, Math.PI * 2);
  g.fill();
}
function poly(g, pts) {
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
}

// ---------- Poses ----------
// bob: the body's drop; lean: the torso's tilt forward; feet: [dx, lift] far then near; disc: where the grinder's hub is; gun: the
// minigun's angle; open: stacks/pod/chest opening (0-1); sq: squash.
export function bodyPose(pose, i) {
  const P = { bob: 0, lean: 0.06, feet: [[0, 0], [0, 0]], disc: [56, -50], gun: 0, stacks: 0, pod: 0, chest: 0, sq: 1, knee: 0 };
  if (pose === 'idle') {
    P.bob = [0, 0.8, 1.4, 0.8][i];
    P.disc = [56, -50 + [0, 1, 2, 1][i]];
  } else if (pose === 'walk' || pose === 'pace') {
    // 'pace' is the walk's own frames under another name, so a film can step him without the fight's footstep (dust, shake, sound).
    const a = (i / 6) * Math.PI * 2;
    P.feet = [[Math.sin(a) * 13, Math.max(0, Math.cos(a)) * 9], [-Math.sin(a) * 13, Math.max(0, -Math.cos(a)) * 9]];
    P.bob = i === 2 || i === 5 ? 3 : i === 0 || i === 3 ? -1 : 1;
    P.knee = i === 2 || i === 5 ? 4 : 0;
    P.disc = [56 - Math.sin(a) * 6, -50 + Math.cos(a) * 3];
    P.gun = Math.sin(a) * 0.05;
  } else if (pose === 'crouch') Object.assign(P, { sq: 0.86, bob: 6, knee: 9, feet: [[-4, 0], [4, 0]], disc: [40, -24], lean: 0.12 });
  else if (pose === 'air') Object.assign(P, { sq: 1.06, feet: [[-4, 10], [6, 12]], disc: [50, -60], gun: -0.15 });
  // Dec 11 (Adrian: he "jumped like a kid"): i 1 is the deep end of a heavy landing, the knees taking it all, the grinder fist down on
  // the floor beside him (three points); i 0 the way back up.
  else if (pose === 'land') Object.assign(P, i === 1 ? { sq: 0.74, bob: 13, knee: 16, feet: [[-15, 0], [13, 0]], disc: [58, -6], lean: 0.3, gun: 0.35 } : { sq: 0.82, bob: 8, knee: 12, feet: [[-10, 0], [10, 0]], disc: [42, -20], lean: 0.14 });
  // Dec 11: coming down on his jets: legs reaching long for the floor, not tucked; the arms out a little for balance.
  else if (pose === 'drop') Object.assign(P, { sq: 1.03, bob: -3, knee: 2, feet: [[-7, 2], [6, 0]], disc: [62, -58], gun: -0.3, lean: -0.02 });
  // Dec 11: a stamp: the near foot lifted high with the knee up (i 0), then driven down with his weight (i 1).
  else if (pose === 'stamp') Object.assign(P, i === 0 ? { sq: 1.02, bob: -1, knee: 7, feet: [[-8, 0], [10, 22]], disc: [50, -62], gun: -0.2, lean: -0.06 } : { sq: 0.86, bob: 7, knee: 10, feet: [[-10, 0], [12, 0]], disc: [46, -26], gun: 0.2, lean: 0.2 });
  else if (pose === 'plant') Object.assign(P, { sq: 0.92, bob: 4, knee: 7, feet: [[-14, 0], [12, 0]], stacks: 1, pod: i, disc: [44, -30], lean: 0.02 });
  else if (pose === 'brace') Object.assign(P, { sq: 0.9, bob: 6, knee: 10, feet: [[-14, 0], [8, 0]], lean: 0.32, disc: [58, -52], gun: 0.2 });
  else if (pose === 'run') {
    const a = (i / 4) * Math.PI * 2;
    Object.assign(P, { lean: 0.38, bob: 4, knee: 8, feet: [[Math.sin(a) * 22, Math.max(0, Math.cos(a)) * 12], [-Math.sin(a) * 22, Math.max(0, -Math.cos(a)) * 12]], disc: [64, -58], gun: 0.25 });
  } else if (pose === 'crash') Object.assign(P, { lean: -0.12, bob: 2, feet: [[-8, 0], [-2, 0]], disc: [30, -70], gun: -0.4 });
  else if (pose === 'aim') Object.assign(P, { lean: 0.02, feet: [[-10, 0], [10, 0]], knee: 4, disc: [36, -28] });
  else if (pose === 'charge') Object.assign(P, { chest: (i + 1) / 3, lean: -0.02 * i, disc: [40, -28] });
  else if (pose === 'fire') Object.assign(P, { chest: 1, lean: -0.05, disc: [38, -26], knee: 3 });
  else if (pose === 'magnet') Object.assign(P, { chest: 0.6, lean: 0, disc: [58, -78 + i * 4], gun: -0.5 });
  else if (pose === 'vent') Object.assign(P, { chest: 0.4, lean: -0.08, disc: [62, -88], gun: -0.6, bob: -1 });
  else if (pose === 'rev') Object.assign(P, { lean: 0.1, bob: 2, knee: 4, feet: [[-10, 0], [8, 0]], disc: [40, -122 - i * 2] });
  else if (pose === 'swing') Object.assign(P, { lean: 0.24, bob: 5, knee: 9, feet: [[-14, 0], [14, 0]], disc: [96, -40] });
  else if (pose === 'hurt') Object.assign(P, { lean: -0.14, bob: 3, disc: [34, -48], gun: -0.3 });
  else if (pose === 'plug') Object.assign(P, { lean: 0.18, bob: 4, knee: 6, disc: [20, -20], gun: 0.3, chest: 0.3 });
  // Dec 9: hauling on the Angler's line hand over hand (the hook in his minigun): reach in, grip, yank back, hold (i 0-3).
  else if (pose === 'haul') {
    const H = [[0.22, 0.38, 3, 5, [-10, 0], [12, 0]], [0.12, 0.15, 4, 7, [-12, 0], [10, 0]], [-0.18, -0.4, 6, 11, [-18, 0], [4, 0]], [-0.1, -0.22, 4, 8, [-16, 0], [6, 0]]][i];
    Object.assign(P, { lean: H[0], gun: H[1], bob: H[2], knee: H[3], feet: [H[4], H[5]], disc: [40, -34 + i * 3] });
  } else if (pose === 'saw') {
    // Dec 9: sawing out of Ken's net from inside (mechnet.js): the grinder from his feet up past his head (i 0-5), hunched to straight.
    const u = i / 5;
    Object.assign(P, { lean: 0.18 - 0.22 * u, bob: 6 - 4 * u, knee: 9 - 6 * u, sq: 0.9 + 0.08 * u, feet: [[-12, 0], [10, 0]], gun: 0.25 - 0.55 * u, disc: [50 + 12 * Math.sin(u * Math.PI), -14 - 112 * u] });
  }
  return P;
}

// ---------- Parts ----------
// ---------- Dec 9, the painted body (Adrian: the 2.5D blocks were "too cartoony, too common, the textures bad"; triple A, our theme) ----------
// Why he looked cheap: thick ink outlines and flat bands of light grey, while every machine in the bay is painted (workbench.js): dark
// steel lit from above, a worn bright crest along every top edge, engraved seams, rivets with a soft highlight, rust run from the bolts,
// soot, brass. And a box with a head on it is every robot. Now: William's own crucible on legs. His chest a riveted boiler drum seen a
// little from above (its lid an ellipse, its hoops bowing down, lit across its round), the cockpit an armoured box bolted to its front
// with his eyes in the slot, a cast-iron firebox for a waist glowing through its grate (the core), hydraulic legs on polished rams, a
// tender tank on his back with two stacks blued by the heat. Painted with the bay's own materials; a thin dark edge, no ink outline.
// Every look mine, unseen.
const LITC = [255, 240, 214];
const RUST = [120, 62, 30];
// His steel: the bay's plate, a step lighter so he holds his own under its light; the far side a step darker; cast iron; brass.
const MS = [[40, 42, 46], [78, 82, 88], [116, 120, 126], [160, 164, 168], [208, 209, 208]];
const MF = MS.map((c) => c.map((v) => Math.round(v * 0.78)));
const CAST = [[34, 32, 31], [62, 58, 55], [94, 89, 84], [134, 127, 119], [178, 170, 158]];
const BR = [[66, 46, 18], [116, 84, 34], [168, 128, 60], [214, 176, 100]];
const rgb = (c, a = 1) => (a === 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`);
const mixc = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const EDGE = 'rgba(8,8,10,.92)';
const path = (g, pts) => {
  g.beginPath();
  poly(g, pts);
};
// A plate: lit from above (a soft fall from its top to its foot), clipped wear and grime, a worn crest on its top edge, a thin dark edge.
function plate(g, pts, P, seed, o = {}) {
  const ys = pts.map((p) => p[1]);
  const xs = pts.map((p) => p[0]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  path(g, pts);
  g.fillStyle = vgrad(g, y0, y1, [[0, rgb(mixc(P[3], P[2], 0.2))], [0.35, rgb(P[2])], [1, rgb(mixc(P[1], P[0], 0.35))]]);
  g.fill();
  g.save();
  path(g, pts);
  g.clip();
  grime(g, x0, x1, y0, y1, seed, o.rust ?? 0.5);
  if (o.seams) for (const s of o.seams) seam(g, s);
  g.restore();
  // The crest: the top edge worn bright, brighter where the wear is.
  const [a, b] = o.top ?? [pts[0], pts[1]];
  crestLine(g, a, b, seed, o.lit ?? 0.55);
  path(g, pts);
  g.strokeStyle = EDGE;
  g.lineWidth = o.edge ?? 1.3;
  g.stroke();
}
// Grime on a plate: soft darker patches low down, a few lighter worn patches up top, short scratches, rust run from a bolt or two.
function grime(g, x0, x1, y0, y1, seed, rust) {
  const r = seeded(seed);
  const w = x1 - x0;
  const h = y1 - y0;
  g.fillStyle = vgrad(g, y0 + h * 0.55, y1, [[0, 'rgba(10,8,6,0)'], [1, 'rgba(10,8,6,.42)']]);
  g.fillRect(x0, y0, w, h);
  for (let k = 0; k < Math.max(1, w * h / 900); k++) {
    const cx = x0 + r() * w;
    const cy = y0 + r() * h;
    g.fillStyle = r() < 0.5 ? 'rgba(255,240,214,.05)' : 'rgba(8,6,4,.12)';
    g.beginPath();
    g.ellipse(cx, cy, 3 + r() * w * 0.18, 1.5 + r() * h * 0.12, r() * 0.6 - 0.3, 0, TAU);
    g.fill();
  }
  g.lineWidth = 0.5;
  for (let k = 0; k < Math.max(1, w / 14); k++) {
    const sx = x0 + r() * w;
    const sy = y0 + r() * h * 0.7;
    const len = 2 + r() * 6;
    const a = (r() - 0.5) * 0.8;
    g.strokeStyle = 'rgba(255,240,214,.22)';
    g.beginPath();
    g.moveTo(sx, sy);
    g.lineTo(sx + Math.cos(a) * len, sy + Math.sin(a) * len);
    g.stroke();
  }
  for (let k = 0; k < Math.round(w / 30); k++) if (r() < rust) {
    const sx = x0 + 4 + r() * (w - 8);
    const sy = y0 + 2 + r() * h * 0.4;
    g.fillStyle = vgrad(g, sy, sy + 6 + r() * h * 0.4, [[0, rgb(RUST, 0.34)], [1, rgb(RUST, 0)]]);
    g.fillRect(sx, sy, 1.2 + r() * 1.2, 6 + h * 0.4);
  }
}
function crestLine(g, a, b, seed, lit) {
  const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3));
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const u0 = i / n;
    const u1 = (i + 1) / n;
    const k = vn(i * 0.45, seed) * 0.7 + 0.3;
    g.strokeStyle = rgb(LITC, (lit * k).toFixed(3));
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(a[0] + (b[0] - a[0]) * u0, a[1] + (b[1] - a[1]) * u0 + 0.9);
    g.lineTo(a[0] + (b[0] - a[0]) * u1, a[1] + (b[1] - a[1]) * u1 + 0.9);
    g.stroke();
  }
  g.lineCap = 'butt';
}
// An engraved seam: a dark line with a lit line just under it.
function seam(g, [a, b]) {
  g.lineWidth = 0.9;
  g.strokeStyle = 'rgba(6,6,8,.75)';
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.strokeStyle = 'rgba(255,240,214,.14)';
  g.beginPath();
  g.moveTo(a[0], a[1] + 0.9);
  g.lineTo(b[0], b[1] + 0.9);
  g.stroke();
}
function bolt(g, x, y, r = 1.3) {
  g.fillStyle = 'rgba(0,0,0,.5)';
  g.beginPath();
  g.ellipse(x + 0.4, y + 0.6, r * 1.1, r, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(196,190,176,.55)';
  g.beginPath();
  g.ellipse(x, y, r * 0.85, r * 0.75, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(255,244,226,.5)';
  g.beginPath();
  g.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, TAU);
  g.fill();
}
// A round member seen side on (a ram's sleeve, an arm, a stack): lit down its upper side, dark under, a polished streak if chrome.
function tube(g, a, b, w, P, chrome = false) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  const up = Math.cos(ang) >= 0 ? -1 : 1;
  const grad = g.createLinearGradient(0, -w / 2 * up, 0, w / 2 * up);
  const stops = chrome ? [[0, '#5a5c60'], [0.18, '#f4f2ea'], [0.32, '#b8b8b4'], [0.7, '#4c4e52'], [1, '#202124']] : [[0, rgb(P[3])], [0.3, rgb(P[2])], [0.75, rgb(P[1])], [1, rgb(P[0])]];
  for (const [t, c] of stops) grad.addColorStop(t, c);
  g.beginPath();
  g.roundRect(-w * 0.15, -w / 2, len + w * 0.3, w, w * 0.45);
  g.fillStyle = grad;
  g.fill();
  g.strokeStyle = EDGE;
  g.lineWidth = 1.1;
  g.stroke();
  g.restore();
}
function leg(g, hx, [dx, lift], knee, far) {
  const P = far ? MF : MS;
  const hip = [hx, -46];
  const foot = [hx + dx, -lift];
  const k = [hx + dx * 0.45 + 17 + knee, -27 + knee * 0.5 - lift * 0.45];
  const ankle = [hx + dx - 5, -11 - lift];
  const mid = [(hip[0] + ankle[0]) / 2 - 8, (hip[1] + ankle[1]) / 2 + 3];
  // The ram behind: a dark sleeve, the polished rod.
  tube(g, [hip[0] - 7, hip[1] + 4], mid, 9, far ? MF : CAST);
  tube(g, mid, [ankle[0] - 3, ankle[1] - 3], 5, P, !far);
  // The shin: a cast strut, the thigh: a riveted plate girder over the hip.
  tube(g, k, ankle, 15, far ? MF : CAST);
  // A cast greave down the front of the shin.
  plate(g, [[k[0] + 2, k[1] + 4], [k[0] + 9, k[1] + 2], [ankle[0] + 5, ankle[1] - 2], [ankle[0] - 2, ankle[1] + 1]], far ? MF : CAST, 51 + hx, { rust: 0.5 });
  const th = [[hip[0] - 16, hip[1] - 8], [hip[0] + 15, hip[1] - 12], [k[0] + 9, k[1] - 6], [k[0] - 10, k[1] + 6]];
  plate(g, th, P, 31 + hx, { seams: [[[hip[0] - 6, hip[1] - 3], [k[0] - 2, k[1] - 1]]], rust: 0.4 });
  bolt(g, hip[0] - 1, hip[1] - 4, 1.4);
  bolt(g, k[0] - 3, k[1] - 3, 1.1);
  // The knee: a cast hub, four bolts round a brass pin.
  g.beginPath();
  g.arc(k[0], k[1], 9.5, 0, TAU);
  g.fillStyle = vgrad(g, k[1] - 8, k[1] + 8, [[0, rgb(CAST[4])], [0.4, rgb(CAST[2])], [1, rgb(CAST[0])]]);
  g.fill();
  g.strokeStyle = EDGE;
  g.lineWidth = 1.2;
  g.stroke();
  for (let i = 0; i < 4; i++) bolt(g, k[0] + Math.cos(i * 1.57 + 0.8) * 5, k[1] + Math.sin(i * 1.57 + 0.8) * 5, 0.8);
  g.beginPath();
  g.arc(k[0], k[1], 2.3, 0, TAU);
  g.fillStyle = rgb(BR[2]);
  g.fill();
  // The foot: a cast-iron shoe, its top seen, three claws.
  const fy = foot[1];
  const shoeTop = [[ankle[0] - 12, fy - 13], [ankle[0] + 12, fy - 13], [ankle[0] + 14, fy - 16], [ankle[0] - 10, fy - 16]];
  path(g, shoeTop);
  g.fillStyle = rgb(mixc(CAST[3], LITC, 0.12));
  g.fill();
  plate(g, [[ankle[0] - 12, fy - 13], [ankle[0] + 12, fy - 13], [ankle[0] + 34, fy - 4], [ankle[0] + 34, fy], [ankle[0] - 22, fy], [ankle[0] - 22, fy - 7]], far ? MF : CAST, 41 + hx, { rust: 0.3, seams: [[[ankle[0] - 20, fy - 4], [ankle[0] + 32, fy - 2]]] });
  for (const bx of [-14, -4, 6]) bolt(g, ankle[0] + bx, fy - 8, 0.8);
  for (const c of [0, 1, 2]) {
    const cx = ankle[0] + 30 + c * 4;
    path(g, [[cx, fy - 4], [cx + 8, fy + 0.5], [cx - 1, fy + 0.5]]);
    g.fillStyle = rgb(far ? MF[3] : MS[4]);
    g.fill();
    g.strokeStyle = EDGE;
    g.lineWidth = 0.9;
    g.stroke();
  }
}
// The tender tank on his back (a small upright drum) and its two stacks, blued and sooted by the heat at their tops.
function pack(g, P) {
  const lift = P.stacks * 6;
  for (const [x0, x1, y1] of [[-42, -47, -152 - lift], [-31, -34, -147 - lift]]) {
    tube(g, [x0, -118], [x1, y1], 9, MF);
    // Heat-tempered band and soot at the lip.
    g.save();
    g.translate(x1, y1);
    g.rotate(Math.atan2(y1 + 118, x1 - x0) + Math.PI / 2);
    g.fillStyle = 'rgba(70,90,140,.35)';
    g.fillRect(-4.5, 2, 9, 7);
    g.fillStyle = 'rgba(150,110,40,.3)';
    g.fillRect(-4.5, 9, 9, 4);
    g.restore();
    g.beginPath();
    g.ellipse(x1, y1, 5.4, 2.2, -0.12, 0, TAU);
    g.fillStyle = rgb(MF[3]);
    g.fill();
    g.strokeStyle = EDGE;
    g.lineWidth = 1;
    g.stroke();
    g.beginPath();
    g.ellipse(x1, y1, 3.6, 1.3, -0.12, 0, TAU);
    g.fillStyle = '#060606';
    g.fill();
  }
  drum(g, -38, -124, -80, 13, MF, 71, 2);
}
// An upright drum seen a little from above: lit across its round from the upper left, its lid an ellipse, riveted hoops bowing down.
function drum(g, cx, y0, y1, r, P, seed, hoops = 3) {
  const ry = r * 0.2;
  g.beginPath();
  g.moveTo(cx - r, y0);
  g.lineTo(cx - r, y1 - ry * 0.4);
  g.ellipse(cx, y1 - ry * 0.4, r, ry * 1.4, 0, Math.PI, 0, true);
  g.lineTo(cx + r, y0);
  g.closePath();
  g.fillStyle = hgrad(g, cx - r, cx + r, [[0, rgb(P[1])], [0.22, rgb(mixc(P[3], LITC, 0.18))], [0.4, rgb(P[3])], [0.72, rgb(P[2])], [1, rgb(P[0])]]);
  g.fill();
  g.save();
  g.clip();
  grime(g, cx - r, cx + r, y0, y1, seed, 0.6);
  // Plate joints down the round: three vertical seams, foreshortened toward the edges.
  for (const u of [-0.55, 0.1, 0.7]) seam(g, [[cx + u * r, y0 + 2], [cx + u * r, y1]]);
  g.restore();
  for (let h = 0; h < hoops; h++) {
    const y = y0 + ((h + 0.6) / (hoops + 0.2)) * (y1 - y0);
    g.beginPath();
    g.ellipse(cx, y, r + 0.6, ry, 0, 0, Math.PI);
    g.strokeStyle = 'rgba(6,6,8,.8)';
    g.lineWidth = 3.4;
    g.stroke();
    g.strokeStyle = rgb(mixc(P[3], LITC, 0.25));
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(cx, y - 1, r + 0.4, ry, 0, 0.15, Math.PI - 0.15);
    g.stroke();
    for (let i = 1; i < 8; i++) {
      const a = (i / 8) * Math.PI;
      bolt(g, cx + Math.cos(a) * r * 0.97, y + Math.sin(a) * ry, 0.8);
    }
  }
  // The lid: the top ellipse, lit, a darker inner ring, bolts round it.
  g.beginPath();
  g.ellipse(cx, y0, r, ry, 0, 0, TAU);
  g.fillStyle = rgb(mixc(P[3], LITC, 0.22));
  g.fill();
  g.strokeStyle = EDGE;
  g.lineWidth = 1.2;
  g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    bolt(g, cx + Math.cos(a) * r * 0.9, y0 + Math.sin(a) * ry * 0.9, 0.7);
  }
  const dh = r * 0.32;
  g.beginPath();
  g.ellipse(cx, y0, r * 0.8, ry * 0.8, 0, 0, Math.PI);
  g.ellipse(cx, y0, r * 0.8, dh, 0, Math.PI, TAU);
  g.closePath();
  g.fillStyle = vgrad(g, y0 - dh, y0 + ry, [[0, rgb(mixc(P[3], LITC, 0.35))], [0.45, rgb(P[3])], [1, rgb(P[2])]]);
  g.fill();
  g.strokeStyle = EDGE;
  g.lineWidth = 1;
  g.stroke();
  g.fillStyle = 'rgba(255,244,226,.25)';
  g.beginPath();
  g.ellipse(cx - r * 0.25, y0 - dh * 0.55, r * 0.3, dh * 0.22, -0.1, 0, TAU);
  g.fill();
  // The hatch on its crown.
  g.beginPath();
  g.ellipse(cx - r * 0.1, y0 - dh * 0.7, r * 0.22, ry * 0.35, 0, 0, TAU);
  g.fillStyle = rgb(P[2]);
  g.fill();
  g.strokeStyle = 'rgba(6,6,8,.8)';
  g.lineWidth = 0.9;
  g.stroke();
  bolt(g, cx - r * 0.1, y0 - dh * 0.7, 0.9);
  // The silhouette's thin edge down both sides and round the foot.
  g.strokeStyle = EDGE;
  g.lineWidth = 1.3;
  g.beginPath();
  g.moveTo(cx - r, y0);
  g.lineTo(cx - r, y1 - ry * 0.4);
  g.ellipse(cx, y1 - ry * 0.4, r, ry * 1.4, 0, Math.PI, 0, true);
  g.lineTo(cx + r, y0);
  g.stroke();
}
function gunArm(g, P) {
  // The far arm: a hydraulic upper arm, the gun housing at the room's gun height (sim.js MECH_GUN_Y 45), drum magazine, the belt.
  tube(g, [-2, -104], [6, -72], 11, MF);
  tube(g, [6, -72], [30, -50], 11, MF);
  g.save();
  g.translate(30, -46);
  g.rotate(P.gun);
  plate(g, [[-6, -9], [34, -9], [36, -5], [36, 8], [-6, 9]], MS, 81, { seams: [[[10, -9], [10, 9]]], rust: 0.3 });
  path(g, [[-6, -9], [34, -9], [32, -12], [-4, -12]]);
  g.fillStyle = rgb(mixc(MS[3], LITC, 0.15));
  g.fill();
  for (let k = 0; k < 4; k++) bolt(g, 2 + k * 9, -5, 0.9);
  g.fillStyle = rgb(BR[2]);
  g.fillRect(22, -9, 3, 18);
  g.beginPath();
  g.arc(6, 13, 9, 0, TAU);
  g.fillStyle = vgrad(g, 4, 22, [[0, rgb(MF[3])], [1, rgb(MF[0])]]);
  g.fill();
  g.strokeStyle = EDGE;
  g.lineWidth = 1.1;
  g.stroke();
  g.strokeStyle = rgb(BR[1]);
  g.lineWidth = 3;
  g.setLineDash([2.2, 1.6]);
  g.beginPath();
  g.moveTo(-2, 16);
  g.quadraticCurveTo(-24, 10, -24, -30);
  g.stroke();
  g.setLineDash([]);
  g.restore();
}
function discArm(g, P) {
  // The near arm: a cast shoulder hub under a curved cowl plate, a hydraulic upper arm, the grinder's motor housing (a finned drum) to
  // the hub, its guard (the disc is drawn live).
  const sh = [2, -98];
  const [hx, hy] = P.disc;
  const el = [sh[0] + (hx - sh[0]) * 0.45 - 10, sh[1] + (hy - sh[1]) * 0.55 + 12];
  tube(g, sh, el, 13, MS);
  tube(g, el, [hx, hy], 18, MS);
  // Cooling fins round the motor housing.
  const ang = Math.atan2(hy - el[1], hx - el[0]);
  const len = Math.hypot(hx - el[0], hy - el[1]);
  g.save();
  g.translate(el[0], el[1]);
  g.rotate(ang);
  for (let x = 6; x < len - 10; x += 3.2) {
    g.fillStyle = 'rgba(6,6,8,.55)';
    g.fillRect(x, -9, 1, 18);
    g.fillStyle = 'rgba(255,240,214,.16)';
    g.fillRect(x + 1, -9, 0.8, 7);
  }
  g.restore();
  // The hose from the drum to the housing.
  g.beginPath();
  g.moveTo(-8, -82);
  g.bezierCurveTo(-16, -56, el[0] - 18, el[1] + 16, el[0] + 4, el[1] + 6);
  g.strokeStyle = EDGE;
  g.lineWidth = 5;
  g.stroke();
  g.strokeStyle = '#2e2e2c';
  g.lineWidth = 3.4;
  g.stroke();
  g.setLineDash([1.2, 2]);
  g.strokeStyle = 'rgba(255,240,214,.22)';
  g.lineWidth = 3;
  g.stroke();
  g.setLineDash([]);
  // The guard over the disc's top half.
  g.save();
  g.translate(hx, hy);
  g.rotate(Math.atan2(hy - el[1], hx - el[0]));
  g.beginPath();
  g.arc(0, 0, 23, Math.PI * 1.05, Math.PI * 1.95);
  g.lineTo(17, -2);
  g.arc(0, 0, 17, -0.05, Math.PI + 0.05, true);
  g.closePath();
  g.fillStyle = vgrad(g, -24, -16, [[0, rgb(mixc(MS[3], LITC, 0.2))], [1, rgb(MS[1])]]);
  g.fill();
  g.strokeStyle = EDGE;
  g.lineWidth = 1.2;
  g.stroke();
  for (let k = 0; k < 4; k++) bolt(g, Math.cos(Math.PI * (1.2 + k * 0.2)) * 20, Math.sin(Math.PI * (1.2 + k * 0.2)) * 20, 0.8);
  g.restore();
  // The shoulder: a cast hub, a curved cowl plate over it, its top seen.
  g.beginPath();
  g.arc(sh[0], sh[1], 11, 0, TAU);
  g.fillStyle = vgrad(g, sh[1] - 11, sh[1] + 11, [[0, rgb(CAST[4])], [0.45, rgb(CAST[2])], [1, rgb(CAST[0])]]);
  g.fill();
  g.strokeStyle = EDGE;
  g.lineWidth = 1.2;
  g.stroke();
  for (let i = 0; i < 6; i++) bolt(g, sh[0] + Math.cos(i * 1.05) * 7.5, sh[1] + Math.sin(i * 1.05) * 7.5, 0.8);
  path(g, [[-14, -112], [16, -114], [14, -117], [-12, -116]]);
  g.fillStyle = rgb(mixc(MS[3], LITC, 0.2));
  g.fill();
  plate(g, [[-14, -112], [16, -114], [22, -104], [18, -94], [-16, -92], [-20, -102]], MS, 91, { seams: [[[-16, -100], [20, -102]]], rust: 0.3 });
  for (const x of [-10, 0, 10]) bolt(g, x, -108, 1);
}
// The firebox for a waist: cast iron, its grate glowing round the core (16, -51), louvres, a brass ring where it turns under the drum.
function waist(g, st) {
  plate(g, [[-18, -78], [32, -78], [30, -40], [22, -34], [-14, -36], [-20, -44]], CAST, 101, { rust: 0.6 });
  // Its top under the drum: a turning ring in brass.
  g.beginPath();
  g.ellipse(7, -78, 26, 4, 0, 0, TAU);
  g.fillStyle = vgrad(g, -82, -74, [[0, rgb(BR[3])], [0.5, rgb(BR[2])], [1, rgb(BR[0])]]);
  g.fill();
  g.strokeStyle = EDGE;
  g.lineWidth = 1;
  g.stroke();
  // Louvres glowing from inside.
  for (let k = 0; k < 4; k++) {
    const y = -72 + k * 6;
    g.fillStyle = '#120a06';
    g.fillRect(-13, y, 18, 3.4);
    g.fillStyle = `rgba(255,${150 + k * 12},60,${st === 3 ? 0.9 : 0.6})`;
    g.fillRect(-12, y + 1.8, 16, 1.2);
    g.fillStyle = 'rgba(255,240,214,.2)';
    g.fillRect(-13, y - 0.8, 18, 0.8);
  }
  // The grate's frame round the core (the grille is live, mech.js coreSprite), its glow warming the iron round it.
  const glowG = g.createRadialGradient(16, -51, 6, 16, -51, 24);
  glowG.addColorStop(0, 'rgba(255,140,50,.35)');
  glowG.addColorStop(1, 'rgba(255,140,50,0)');
  g.fillStyle = glowG;
  g.fillRect(-8, -75, 48, 46);
  g.beginPath();
  g.arc(16, -51, 11.5, 0, TAU);
  g.fillStyle = '#140c08';
  g.fill();
  g.strokeStyle = rgb(CAST[3]);
  g.lineWidth = 2;
  g.stroke();
  for (let i = 0; i < 6; i++) bolt(g, 16 + Math.cos(i * 1.05) * 13, -51 + Math.sin(i * 1.05) * 13, 0.8);
  g.beginPath();
  g.arc(16, -51, 6, 0, TAU);
  g.fillStyle = HOT[3];
  g.fill();
}
// The boiler drum chest: plates gone with wear (stage 2 on), scorched in stage 3.
function torso(g, st, wear) {
  drum(g, 10, -128, -80, 38, MS, 121, 3);
  // A brass maker's plate, worn, and two cream chevrons stencilled (no letters: the frame mirrors).
  g.fillStyle = rgb(BR[1]);
  g.fillRect(-20, -96, 12, 6);
  g.fillStyle = rgb(BR[3], 0.5);
  g.fillRect(-20, -96, 12, 1);
  bolt(g, -19, -93, 0.6);
  bolt(g, -9, -93, 0.6);
  g.fillStyle = 'rgba(236,226,200,.32)';
  for (const dx of [0, 6]) {
    path(g, [[-22 + dx, -112], [-18 + dx, -108], [-22 + dx, -104], [-20 + dx, -104], [-16 + dx, -108], [-20 + dx, -112]]);
    g.fill();
  }
  const gone = st >= 2 ? [[-22, -122, 14, 12], [22, -100, 14, 12], [-4, -92, 12, 10]].slice(0, wear + 1 + (st === 3 ? 1 : 0)) : [];
  for (const [x, y, w, h] of gone) {
    g.fillStyle = '#0a0a0c';
    g.fillRect(x, y, w, h);
    g.strokeStyle = '#3a3a38';
    g.lineWidth = 1.6;
    for (let r = 0; r < h; r += 4) {
      g.beginPath();
      g.moveTo(x + 1, y + r + 2);
      g.lineTo(x + w - 1, y + r + 3);
      g.stroke();
    }
    g.strokeStyle = 'rgba(255,190,90,.55)';
    g.lineWidth = 0.8;
    g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }
  if (st === 3) {
    g.fillStyle = 'rgba(20,10,6,.4)';
    g.beginPath();
    g.ellipse(6, -100, 30, 16, 0.2, 0, TAU);
    g.fill();
  }
}
// The cockpit bolted to the drum's front: William sunk to his eyes, an armoured brow over his head, the cowl box to under his eyes (its
// lip his one thing in team colour), the visor lamp's housing (the lamp is live).
function cockpit(g, team, empty) {
  // Only his eyes, through the slot (rated: his body showed under the chin).
  if (!empty) {
    g.save();
    g.beginPath();
    g.rect(10, -128, 50, 18);
    g.clip();
    drawHero(g, { hero: HANDLER, color: team, x: 26, y: -82, f: 1, vx: 0, ground: true, t: 0, scale: 1, preview: true, noGun: true, skin: true });
    g.restore();
  }
  // Rated (Dec 9): the brow read as a slab hat floating over a box. Now one armoured helm, cast in a piece: a domed crown, a chamfered
  // nose, cheek plates down both sides of the slot he looks out of, the chin box under it with the visor lamp's housing.
  const shell = [[-6, -114], [-4, -132], [2, -144], [16, -151], [38, -151], [52, -144], [58, -132], [63, -120], [63, -106], [58, -94], [46, -89], [6, -89], [-2, -97]];
  const slot = [[14, -121], [52, -121], [56, -112], [14, -112]];
  const both = () => {
    g.beginPath();
    poly(g, shell);
    poly(g, slot);
  };
  // The recess round the slot, his face in it, the brow's shade falling on it.
  g.fillStyle = vgrad(g, -121, -112, [[0, 'rgba(6,6,8,.75)'], [0.55, 'rgba(6,6,8,.15)'], [1, 'rgba(6,6,8,.35)']]);
  path(g, slot);
  g.fill();
  both();
  g.fillStyle = vgrad(g, -151, -89, [[0, rgb(mixc(MS[2], MS[3], 0.6))], [0.3, rgb(MS[2])], [0.6, rgb(mixc(MS[2], MS[1], 0.5))], [1, rgb(mixc(MS[1], MS[0], 0.4))]]);
  g.fill('evenodd');
  g.save();
  both();
  g.clip('evenodd');
  grime(g, -6, 63, -151, -89, 131, 0.35);
  // The crown seen from above: a lit cap over the brow's ridge.
  g.fillStyle = 'rgba(255,240,214,.1)';
  g.beginPath();
  g.ellipse(27, -146, 26, 6, 0, Math.PI, TAU);
  g.fill();
  // The cheek plates' joints, the brow's ridge, the chin box's seam.
  for (const sg of [[[10, -140], [10, -95]], [[58, -130], [58, -98]], [[2, -128], [56, -128]], [[0, -104], [62, -104]]]) seam(g, sg);
  // The nose chamfer turned toward the light.
  g.fillStyle = 'rgba(255,240,214,.12)';
  path(g, [[52, -144], [58, -132], [63, -120], [58, -121], [54, -131], [48, -142]]);
  g.fill();
  g.restore();
  crestLine(g, [16, -151], [38, -151], 133, 0.6);
  crestLine(g, [38, -151], [52, -144], 134, 0.45);
  crestLine(g, [2, -144], [16, -151], 135, 0.35);
  for (let k = 0; k < 4; k++) bolt(g, 14 + k * 10, -138, 0.9);
  for (const y of [-134, -124, -100]) {
    bolt(g, 5, y, 0.8);
    bolt(g, 60, y + 2, 0.8);
  }
  for (let k = 0; k < 5; k++) bolt(g, 12 + k * 9, -96, 0.8);
  // The visor lamp's housing (the lamp is live).
  g.fillStyle = '#060608';
  g.fillRect(22, -103, 26, 5);
  // The slot's lower lip in his team colour.
  g.strokeStyle = EDGE;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(14, -112);
  g.lineTo(56, -112);
  g.stroke();
  g.strokeStyle = team;
  g.lineWidth = 1.4;
  g.stroke();
  both();
  g.strokeStyle = EDGE;
  g.lineWidth = 1.3;
  g.stroke();
  if (empty) {
    g.strokeStyle = '#8a8f96';
    g.lineWidth = 1.2;
    for (let x = 18; x <= 48; x += 6) {
      g.beginPath();
      g.moveTo(x, -113);
      g.lineTo(x + 2, -119 - (x % 4));
      g.stroke();
    }
  }
}

// A whole frame. o: { stage, wear, pose, i, team }.
export function paintRobot(g, o) {
  // o.P: a pose of its own (poster.js's Mech William).
  const P = o.P ?? bodyPose(o.pose, o.i);
  const k = 1 + (1 - P.sq) * 0.4;
  const upper = () => {
    g.translate(0, P.bob);
    g.translate(0, -50);
    g.rotate(P.lean);
    g.translate(0, 50);
  };
  g.save();
  g.scale(k, P.sq);
  leg(g, -14, P.feet[0], P.knee, true);
  upper();
  pack(g, P);
  gunArm(g, P);
  g.restore();
  g.save();
  g.scale(k, P.sq);
  g.save();
  upper();
  waist(g, o.stage);
  g.restore();
  leg(g, 8, P.feet[1], P.knee, false);
  upper();
  torso(g, o.stage, o.wear);
  discArm(g, P);
  cockpit(g, o.team, o.empty);
  g.restore();
}
// Dec 9 (Adrian: "add William's mech" to Area 13's garage, in parts): his body before it's built, one part at a time with the same
// painters, at his full size, in his frame. core: the firebox and the boiler chest; legs; helm: the cockpit, empty; gun: the far arm.
export function paintMechPart(g, part, team = '#c9a24a') {
  if (part === 'core') {
    waist(g, 1);
    torso(g, 1, 0);
  } else if (part === 'legs') {
    leg(g, -14, [0, 0], 0, true);
    leg(g, 8, [0, 0], 0, false);
  } else if (part === 'helm') cockpit(g, team, true);
  else if (part === 'gun') gunArm(g, bodyPose('idle', 0));
}
// Where a live part sits on a frame (the same transform the frame was baked with): x, y in his frame, facing right.
export function partAt(P, x, y) {
  const s = P.sq;
  const k = 1 + (1 - s) * 0.4;
  const yy = y + 50;
  const rx = x * Math.cos(P.lean) - yy * Math.sin(P.lean);
  const ry = x * Math.sin(P.lean) + yy * Math.cos(P.lean);
  return [rx * k, (ry - 50 + P.bob) * s];
}
// The grinder: a toothed steel disc, its hub bolted, motion-blurred when it's fast (k 0 still, 1 fast).
export function paintDisc(g, k) {
  // Dec 7, later (Adrian: too big, a wheel): a saw's size, its teeth hooked.
  const r = 16;
  outlined(g, fade(g, -r, -r, r, r, '#d8dde2', '#8a9098', '#4a4f56'), () => {
    for (let t = 0; t < 24; t++) {
      const a0 = (t / 24) * Math.PI * 2;
      const a1 = ((t + 0.5) / 24) * Math.PI * 2;
      g.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
      g.lineTo(Math.cos(a1) * (r + 3.5), Math.sin(a1) * (r + 3.5));
    }
    g.closePath();
  }, 1.2);
  if (k > 0) {
    g.fillStyle = `rgba(230,234,238,${0.55 * k})`;
    g.beginPath();
    g.arc(0, 0, r + 3, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = 1;
  for (let t = 0; t < 6; t++) {
    const a = (t / 6) * Math.PI * 2;
    g.beginPath();
    g.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
    g.lineTo(Math.cos(a + 0.4) * 13, Math.sin(a + 0.4) * 13);
    g.stroke();
  }
  outlined(g, '#3a3e44', () => g.arc(0, 0, 6, 0, Math.PI * 2), 1.6);
  for (let t = 0; t < 4; t++) rivet(g, Math.cos(t * 1.57) * 3.2, Math.sin(t * 1.57) * 3.2, 0.8);
  void hash;
}
// The minigun's six barrels, turned by step (0-2): seen side on, three lines, the lit one moving.
export function paintBarrels(g, turn) {
  outlined(g, '#2a2d32', () => g.roundRect(0, -6, 26, 12, 3), 1.1);
  for (let b = 0; b < 3; b++) {
    const lit = (b + turn) % 3 === 0;
    g.fillStyle = lit ? '#9aa0a8' : '#4a4f56';
    g.fillRect(2, -4.6 + b * 3.6, 30, 2.2);
  }
  outlined(g, '#1c1e22', () => g.roundRect(30, -6.5, 5, 13, 1.5), 1.1);
  g.fillStyle = BRASS[1];
  g.fillRect(8, -6.5, 3, 13);
}

// The hood on its own, for the knockout film (blown off, spinning away), centred on its middle.
export function paintHood(g, team) {
  g.translate(-28, 114);
  outlined(g, fade(g, 0, -134, 0, -100, IRON[0], IRON[1], IRON[2]), () => {
    poly(g, [[0, -112], [14, -132], [40, -128], [52, -114], [48, -100], [26, -96], [6, -100]]);
  }, 2.6);
  g.fillStyle = '#08080a';
  g.beginPath();
  poly(g, [[22, -120], [50, -116], [49, -111], [22, -114]]);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 4.4;
  g.beginPath();
  g.moveTo(14, -132);
  g.lineTo(40, -128);
  g.lineTo(52, -114);
  g.stroke();
  g.strokeStyle = team;
  g.lineWidth = 2.2;
  g.stroke();
}
