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

export const IRON = ['#8f959d', '#5c6169', '#383c43', '#1c1e22'];
const IRON_FAR = ['#61666d', '#42464c', '#2a2d32', '#141518'];
const BRASS = ['#e6c67a', '#b88a38', '#7a5620'];
const HOT = ['#fffbe8', '#ffe28a', '#ffb83a', '#c8560c'];
export const BODY_BOX = [-120, -190, 250, 200];

const fade = (g, x0, y0, x1, y1, ...colors) => {
  const p = g.createLinearGradient(x0, y0, x1, y1);
  colors.forEach((c, i) => p.addColorStop(i / (colors.length - 1), c));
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
// A limb: a thick inked segment chain, shaded along its length.
function limb(g, col, w, pts) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [lw, c] of [[w + 4, INK], [w, col]]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.stroke();
  }
  g.strokeStyle = 'rgba(255,255,255,.14)';
  g.lineWidth = w * 0.25;
  g.beginPath();
  g.moveTo(pts[0][0] - 1, pts[0][1] - w * 0.2);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0] - 1, pts[i][1] - w * 0.2);
  g.stroke();
}

// ---------- Poses ----------
// bob: the body's drop; lean: the torso's tilt forward; feet: [dx, lift] far then near; disc: where the grinder's hub is; gun: the
// minigun's angle; open: stacks/pod/chest opening (0-1); sq: squash.
export function bodyPose(pose, i) {
  const P = { bob: 0, lean: 0.06, feet: [[0, 0], [0, 0]], disc: [56, -50], gun: 0, stacks: 0, pod: 0, chest: 0, sq: 1, knee: 0 };
  if (pose === 'idle') {
    P.bob = [0, 0.8, 1.4, 0.8][i];
    P.disc = [56, -50 + [0, 1, 2, 1][i]];
  } else if (pose === 'walk') {
    const a = (i / 6) * Math.PI * 2;
    P.feet = [[Math.sin(a) * 13, Math.max(0, Math.cos(a)) * 9], [-Math.sin(a) * 13, Math.max(0, -Math.cos(a)) * 9]];
    P.bob = i === 2 || i === 5 ? 3 : i === 0 || i === 3 ? -1 : 1;
    P.knee = i === 2 || i === 5 ? 4 : 0;
    P.disc = [56 - Math.sin(a) * 6, -50 + Math.cos(a) * 3];
    P.gun = Math.sin(a) * 0.05;
  } else if (pose === 'crouch') Object.assign(P, { sq: 0.86, bob: 6, knee: 9, feet: [[-4, 0], [4, 0]], disc: [40, -24], lean: 0.12 });
  else if (pose === 'air') Object.assign(P, { sq: 1.06, feet: [[-4, 10], [6, 12]], disc: [50, -60], gun: -0.15 });
  else if (pose === 'land') Object.assign(P, { sq: 0.82, bob: 8, knee: 12, feet: [[-10, 0], [10, 0]], disc: [42, -20], lean: 0.14 });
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
  return P;
}

// ---------- Parts ----------
function leg(g, hx, [dx, lift], knee, far) {
  // Dec 7, later (Adrian: no legs to see): the near leg in the lit iron, the far one a step darker, not black.
  const C = far ? IRON : ['#b4bac2', '#7c828b', '#4c5159', '#24272c'];
  const hip = [hx, -50];
  const foot = [hx + dx, -lift];
  const k = [hx + dx * 0.5 + 20 + knee, -32 + knee * 0.6 - lift * 0.4];
  const ankle = [hx + dx - 2, -14 - lift];
  // Thigh armour, the shin piston behind, the reverse knee.
  limb(g, C[1], 15, [hip, k]);
  limb(g, C[2], 10, [k, ankle]);
  g.strokeStyle = BRASS[far ? 1 : 0];
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(hip[0] - 6, hip[1] + 6);
  g.lineTo(ankle[0] - 6, ankle[1] - 2);
  g.stroke();
  outlined(g, fade(g, 0, k[1] - 9, 0, k[1] + 9, C[0], C[2]), () => g.arc(k[0], k[1], 9, 0, Math.PI * 2), 2.2);
  outlined(g, fade(g, 0, hip[1] - 26, 0, hip[1] + 10, C[0], C[1], C[3]), () => {
    poly(g, [[hip[0] - 14, hip[1] - 8], [hip[0] + 12, hip[1] - 12], [k[0] + 4, k[1] - 8], [k[0] - 10, k[1] + 2]]);
  }, 2.4);
  rivet(g, hip[0] + 2, hip[1] - 4);
  // The foot: a heel spur and three claws forward.
  outlined(g, fade(g, 0, foot[1] - 12, 0, foot[1], C[1], C[3]), () => {
    poly(g, [[ankle[0] - 16, foot[1]], [ankle[0] - 12, foot[1] - 10], [ankle[0] + 6, foot[1] - 14], [ankle[0] + 20, foot[1] - 8], [ankle[0] + 30, foot[1]]]);
  }, 2.4);
  for (const c of [0, 1, 2]) {
    const cx = ankle[0] + 18 + c * 5;
    outlined(g, C[0], () => poly(g, [[cx, foot[1] - 4], [cx + 9, foot[1] + 0.5], [cx, foot[1] + 0.5]]), 1.6);
  }
}
function stacks(g, P, far) {
  const lift = P.stacks * 6;
  for (const [x0, y0, x1, y1] of [[-34, -100, -44, -138 - lift], [-22, -104, -28, -134 - lift]]) {
    limb(g, IRON_FAR[1], 11, [[x0, y0], [x1, y1]]);
    outlined(g, IRON[3], () => g.ellipse(x1, y1, 6.5, 2.6, -0.2, 0, Math.PI * 2), 2);
  }
  // The rocket pod between them: four tubes; its lid swings up when it fires.
  outlined(g, fade(g, -34, -120, -12, -96, IRON_FAR[0], IRON_FAR[2]), () => g.roundRect(-36, -122, 24, 26, 3), 2.2);
  for (let k = 0; k < 4; k++) {
    const x = -32 + (k % 2) * 10;
    const y = -116 + Math.floor(k / 2) * 10;
    g.fillStyle = P.pod ? '#08080a' : IRON_FAR[3];
    g.beginPath();
    g.arc(x + 3, y + 3, 3.4, 0, Math.PI * 2);
    g.fill();
  }
  g.save();
  g.translate(-36, -122);
  g.rotate(-P.pod * 1.1);
  outlined(g, IRON_FAR[1], () => g.roundRect(0, -3, 24, 4, 1.5), 1.8);
  g.restore();
}
function gunArm(g, P) {
  // The far arm: shoulder behind, the gun forward at the room's gun height (sim.js MECH_GUN_Y 45, the muzzle 54 out).
  const sh = [-4, -92];
  const el = [4, -64];
  g.save();
  limb(g, IRON_FAR[1], 12, [sh, el, [30, -50]]);
  g.translate(30, -46);
  g.rotate(P.gun);
  outlined(g, fade(g, 0, -10, 0, 10, IRON[0], IRON[1], IRON[3]), () => g.roundRect(-6, -10, 40, 19, 4), 2.4);
  for (let k = 0; k < 4; k++) rivet(g, 2 + k * 9, -6, 1);
  // The drum under it, the feed belt over the shoulder.
  outlined(g, fade(g, 0, 6, 0, 22, IRON_FAR[1], IRON_FAR[3]), () => g.arc(6, 12, 9, 0, Math.PI * 2), 2);
  for (let k = 0; k < 6; k++) rivet(g, 6 + Math.cos(k) * 6, 12 + Math.sin(k) * 6, 0.8);
  g.strokeStyle = BRASS[2];
  g.lineWidth = 3;
  g.setLineDash([2.2, 1.6]);
  g.beginPath();
  g.moveTo(-2, 16);
  g.quadraticCurveTo(-24, 10, -24, -30);
  g.stroke();
  g.setLineDash([]);
  outlined(g, IRON[2], () => g.roundRect(32, -7, 6, 14, 2), 1.8);
  g.restore();
}
function discArm(g, P, C) {
  // The near arm: a spiked pauldron, the upper arm, a heavy forearm to the grinder's hub (the disc is drawn live).
  const sh = [12, -90];
  const [hx, hy] = P.disc;
  const el = [sh[0] + (hx - sh[0]) * 0.45 - 10, sh[1] + (hy - sh[1]) * 0.55 + 12];
  limb(g, C[1], 14, [sh, el]);
  limb(g, C[2], 17, [el, [hx, hy]]);
  // The guard over the disc's top half.
  const a = Math.atan2(hy - el[1], hx - el[0]);
  g.save();
  g.translate(hx, hy);
  g.rotate(a);
  outlined(g, fade(g, 0, -34, 0, 0, C[0], C[2]), () => {
    g.arc(0, 0, 23, Math.PI * 1.05, Math.PI * 1.95);
    g.lineTo(17, -2);
    g.arc(0, 0, 17, -0.05, Math.PI + 0.05, true);
    g.closePath();
  }, 2.2);
  for (let k = 0; k < 4; k++) rivet(g, Math.cos(Math.PI * (1.2 + k * 0.2)) * 20, Math.sin(Math.PI * (1.2 + k * 0.2)) * 20, 0.9);
  g.restore();
  outlined(g, fade(g, 0, -104, 0, -76, C[0], C[1], C[2]), () => {
    poly(g, [[-4, -98], [10, -110], [30, -100], [30, -82], [10, -76], [-2, -84]]);
  }, 2.4);
  // Dec 7: no spikes (they sat under his eyes like teeth); a lit ridge along the pauldron's top instead.
  g.strokeStyle = 'rgba(255,240,214,.25)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(-1, -97);
  g.lineTo(10, -107);
  g.lineTo(27, -99);
  g.stroke();
  rivet(g, 10, -90);
  rivet(g, 22, -88);
}
function chest(g, P, st, wear, team, empty = false) {
  const C = IRON;
  // The barrel chest, hunched forward.
  outlined(g, fade(g, -34, -110, 30, -40, C[0], C[1], C[2], C[3]), () => {
    poly(g, [[-36, -102], [-12, -114], [22, -110], [34, -86], [30, -56], [18, -42], [-28, -46], [-38, -70]]);
  }, 2.8);
  // Plate seams and rivets; in stage 2 some plates gone, ribs bare behind; in stage 3 the belly torn open.
  const gone = st >= 2 ? [[-30, -96, 18, 22], [-8, -70, 16, 18], [12, -96, 12, 14]].slice(0, wear + 1 + (st === 3 ? 1 : 0)) : [];
  for (const [x, y, w, h] of gone) {
    g.fillStyle = '#0c0c0e';
    g.fillRect(x, y, w, h);
    g.strokeStyle = '#3a3c40';
    g.lineWidth = 2;
    for (let r = 0; r < h; r += 5) {
      g.beginPath();
      g.moveTo(x + 1, y + r + 2);
      g.lineTo(x + w - 1, y + r + 3);
      g.stroke();
    }
    g.strokeStyle = 'rgba(255,190,90,.5)';
    g.lineWidth = 1;
    g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }
  g.strokeStyle = 'rgba(0,0,0,.6)';
  g.lineWidth = 1.4;
  for (const [a, b] of [[[-34, -78], [30, -76]], [[-4, -112], [-6, -46]], [[16, -110], [22, -44]]]) {
    g.beginPath();
    g.moveTo(...a);
    g.lineTo(...b);
    g.stroke();
  }
  for (let k = 0; k < 9; k++) rivet(g, -30 + k * 7, -76 + (k % 2) * 0.5, 1);
  // Brass band round the chest, dented with wear.
  g.fillStyle = BRASS[1];
  g.fillRect(-36, -64, 66, 4);
  g.fillStyle = BRASS[0];
  g.fillRect(-36, -64, 66, 1.2);
  // The furnace core in the belly (the room's core: 51 up), a grille over it until stage 3; the beam's lens under it (26 up).
  const [cx, cy] = [16, -51];
  outlined(g, '#1a1210', () => g.arc(cx, cy, 11, 0, Math.PI * 2), 2.2);
  if (st < 3) {
    g.strokeStyle = C[1];
    g.lineWidth = 2;
    for (let k = -2; k <= 2; k++) {
      g.beginPath();
      g.moveTo(cx + k * 4, cy - 9.5);
      g.lineTo(cx + k * 4, cy + 9.5);
      g.stroke();
    }
  }
  g.fillStyle = HOT[3];
  g.beginPath();
  g.arc(cx, cy, 6, 0, Math.PI * 2);
  g.fill();
  // The chest plates part for the beam.
  if (P.chest > 0) {
    g.fillStyle = '#100c0a';
    g.fillRect(20 - P.chest * 4, -34, 8 + P.chest * 8, 14);
  }
  outlined(g, fade(g, 0, -34, 0, -18, C[1], C[3]), () => g.roundRect(14, -36, 20, 16, 4), 2);
  outlined(g, '#2a1a10', () => g.arc(26, -27, 5.5, 0, Math.PI * 2), 1.6);
  // Dec 7, later (Adrian: he wants to see William driving it, his head your size). Later still (Adrian: he looked goofy; sit him down so
  // only his eyes show, and protect him): sunk into the cockpit, an armoured hood over his head from the back, a raised cowl to under his
  // eyes, so he looks out through the slot between them. The cowl's lip is his one thing in team colour.
  if (!empty) drawHero(g, { hero: HANDLER, color: team, x: 26, y: -82, f: 1, vx: 0, ground: true, t: 0, scale: 1, preview: true, noGun: true, skin: true });
  // The hood: riveted plate swept up off the back and over his head, its front rim just above his eyes.
  outlined(g, fade(g, 0, -146, 0, -116, C[3], C[1], C[0]), () => {
    poly(g, [[-2, -112], [0, -130], [10, -143], [26, -148], [42, -145], [52, -134], [53, -122], [46, -121], [36, -127], [16, -128], [8, -118]]);
  }, 2.6);
  g.fillStyle = 'rgba(255,240,214,.28)';
  g.beginPath();
  g.moveTo(6, -138);
  g.quadraticCurveTo(24, -150, 44, -142);
  g.lineTo(43, -140);
  g.quadraticCurveTo(24, -146, 8, -136);
  g.closePath();
  g.fill();
  for (let k = 0; k < 4; k++) rivet(g, 12 + k * 10, -138 - (k === 1 || k === 2 ? 3 : 0), 1);
  // The slot's shade under the hood's rim, falling across his brow.
  g.fillStyle = 'rgba(8,8,10,.55)';
  g.beginPath();
  g.moveTo(16, -127);
  g.lineTo(36, -126);
  g.lineTo(46, -120);
  g.lineTo(46, -117);
  g.lineTo(14, -121);
  g.closePath();
  g.fill();
  // The cowl: riveted plate up to under his eyes, higher at the back, its lip rolled.
  outlined(g, fade(g, 0, -114, 0, -92, C[0], C[1], C[2]), () => {
    poly(g, [[-2, -112], [8, -114], [26, -111], [50, -112], [57, -104], [54, -92], [4, -92], [-4, -102]]);
  }, 2.6);
  for (let k = 0; k < 6; k++) rivet(g, 8 + k * 8, -106 + k * 0.3, 1);
  g.fillStyle = '#08080a';
  g.fillRect(22, -103, 26, 5);
  g.strokeStyle = INK;
  g.lineWidth = 4.4;
  g.beginPath();
  g.moveTo(-2, -112);
  g.lineTo(8, -114);
  g.lineTo(26, -111);
  g.lineTo(50, -112);
  g.lineTo(57, -104);
  g.stroke();
  g.strokeStyle = team;
  g.lineWidth = 2.2;
  g.stroke();
  if (empty) {
    g.strokeStyle = '#8a8f96';
    g.lineWidth = 1.4;
    for (let x = 12; x <= 44; x += 6) {
      g.beginPath();
      g.moveTo(x, -116);
      g.lineTo(x + 2, -122 - (x % 4));
      g.stroke();
    }
  }
  // Steam vents at the collar; stage 3 scorched.
  for (const x of [-26, -16]) outlined(g, C[3], () => g.roundRect(x, -112, 7, 4, 1), 1.2);
  if (st === 3) {
    g.fillStyle = 'rgba(20,10,6,.35)';
    g.beginPath();
    g.ellipse(0, -70, 30, 20, 0.3, 0, Math.PI * 2);
    g.fill();
  }
}

// A whole frame. o: { stage, wear, pose, i, team }.
export function paintRobot(g, o) {
  const P = bodyPose(o.pose, o.i);
  g.save();
  g.scale(1 + (1 - P.sq) * 0.4, P.sq);
  leg(g, -14, P.feet[0], P.knee, true);
  g.translate(0, P.bob);
  g.translate(0, -50);
  g.rotate(P.lean);
  g.translate(0, 50);
  stacks(g, P);
  gunArm(g, P);
  g.restore();
  g.save();
  g.scale(1 + (1 - P.sq) * 0.4, P.sq);
  leg(g, 8, P.feet[1], P.knee, false);
  g.translate(0, P.bob);
  g.translate(0, -50);
  g.rotate(P.lean);
  g.translate(0, 50);
  chest(g, P, o.stage, o.wear, o.team, o.empty);
  discArm(g, P, IRON);
  g.restore();
  // The lamps overhead: the tops of every plate lit warm, the underside left dark, so the shapes read in the hall's dark.
  g.save();
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = fade(g, 0, -150, 0, -10, 'rgba(255,232,196,.42)', 'rgba(255,232,196,.12)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.25)');
  g.fillRect(BODY_BOX[0], BODY_BOX[1], BODY_BOX[2], BODY_BOX[3]);
  g.fillStyle = fade(g, -60, 0, 80, 0, 'rgba(0,0,0,.18)', 'rgba(0,0,0,0)', 'rgba(255,236,206,.14)');
  g.fillRect(BODY_BOX[0], BODY_BOX[1], BODY_BOX[2], BODY_BOX[3]);
  g.restore();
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
  }, 2);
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
  outlined(g, '#2a2d32', () => g.roundRect(0, -6, 26, 12, 3), 1.8);
  for (let b = 0; b < 3; b++) {
    const lit = (b + turn) % 3 === 0;
    g.fillStyle = lit ? '#9aa0a8' : '#4a4f56';
    g.fillRect(2, -4.6 + b * 3.6, 30, 2.2);
  }
  outlined(g, '#1c1e22', () => g.roundRect(30, -6.5, 5, 13, 1.5), 1.6);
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
