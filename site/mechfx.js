// Mech William's new kit, drawn (Dec 7). The rules are sim.js (shells, rockets, vent, disc, charge, Two) and campaign.js `mechKit`; this
// only shows them: every warning's mark (cream with an ink edge, exactly the hit area, docs/boss-kits.md rule 4), the shells and rockets
// in flight, the steam ring, the charge's chevrons and steam, the disc's reach and its swing, the scanner mast, and every impact's five
// beats (wind-up, release, travel, impact, aftermath) through the shared particles, shake and sounds. Adrian's: the moves. Mine, unseen:
// every look, timing of a look, colour and sound here.
import { play } from './audio.js';
import { addShake, drawHook, fxBurst, fxEffect, fxRing, fxShout, fxSmoke, shieldBlock } from './fx.js';
import { drawCraneHooks, drawHookFront, drawHookPrompt } from './hookart.js';
import { BARREL_H, BARREL_W, DISC_HIGH, DISC_REACH, HAND_FOLD, HAND_OPEN, HAND_UP, MECH_GUN_Y, MECH_K, PH, PW, ROCKET_DIVE, ROCKET_R, ROCKET_UP, SHELL_R, SHELL_STEPS, STEPS_PER_SEC, shellAt } from './sim.js';
import { SHIELD_OPEN, drawBubble, drawShield, lensAt } from './shield.js';
import { MECH_TIMES, SCAN_R, SCAN_Y } from './campaign.js';
import { blast } from './mechblast.js';
import { glow } from './paint.js';
// The last round off his hand shield: its height and when, for the lens's flash.
let handHit = { y: 0, t: -1e9 };
// His immune globe: centre above his feet and radii; whether it's up and since when; the last round off it.
const SHELL_CY = 88;
const SHELL_RX = 84;
const SHELL_RY = 96;
const globe = { on: false, t: -1e9 };
let wardHit = { dx: 0, dy: 0, t: -1e9 };

const T = MECH_TIMES;
const INK = '#0b0a0a';
const CREAM = '#fff1b8';
const GOLD = '#ffd35c';
const RED = '#d8382a';
const SPARK = ['#fff6d8', '#ffd35c', '#ff9a2e'];
const STEAM = ['#ece8e0', '#bdb8ae'];
const SOOT = ['#2a2522', '#4a443e'];
const FIRE = ['#fff1c8', '#ffd35c', '#ff9a2e', '#c8560c'];
const IRON = ['#a3a9b1', '#6c727b', '#40454c'];
const WOOD = ['#9a6a40', '#6a4528', '#c89a64'];
const EARTH = ['#6a5238', '#4a3a28', '#8a7050', '#3e5a2c'];
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// A mark on the floor: an ellipse seen a little from above, cream with an ink edge, its inside faint, a second ring closing in as the
// time runs out.
function floorMark(g, x, y, r, u, now, red = false) {
  const ry = r * 0.2;
  g.save();
  g.globalAlpha = 0.25 + 0.15 * Math.sin(now / 90);
  g.fillStyle = red ? 'rgba(216,56,42,.5)' : 'rgba(255,241,184,.35)';
  g.beginPath();
  g.ellipse(x, y, r, ry, 0, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;
  for (const [w, c] of [[4, INK], [2, CREAM]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.ellipse(x, y, r, ry, 0, 0, Math.PI * 2);
    g.stroke();
  }
  // The closing ring: meets the edge as it lands.
  const k = 0.25 + 0.75 * clamp(u, 0, 1);
  g.strokeStyle = red ? RED : GOLD;
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(x, y, r * (1.6 - 0.6 * k), ry * (1.6 - 0.6 * k), 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}
function chevron(g, x, y, d, s, a) {
  g.globalAlpha = a;
  g.beginPath();
  g.moveTo(x - d * 6 * s, y - 7 * s);
  g.lineTo(x + d * 4 * s, y);
  g.lineTo(x - d * 6 * s, y + 7 * s);
  g.lineTo(x - d * 2 * s, y);
  g.closePath();
  g.lineWidth = 3;
  g.strokeStyle = INK;
  g.stroke();
  g.fillStyle = CREAM;
  g.fill();
}

// ---------- Behind everyone: the marks ----------
export function drawKitBack(g, mc, boss, mix, now) {
  if (!mc) return;
  // Dec 9: the shells' and rockets' rings are drawn over the bay's light (drawKitGlow).
  if (!boss) return;
  // The Charge's wind-up: chevrons running along the floor the way he's going, faster as he gets ready.
  if (mc.mv === 'charge' && mc.mt < T.chargeUp) {
    const d = mc.dir || boss.f;
    const u = mc.mt / T.chargeUp;
    const step = 46;
    const off = (now / (120 - u * 70)) % 1;
    g.save();
    for (let k = 0; k < 22; k++) {
      const x = boss.x + d * (70 + (k + off) * step);
      chevron(g, x, boss.y - 10, d, 1.1, (0.35 + 0.55 * u) * (1 - k / 24));
    }
    g.restore();
  }
  // The disc spinning up: its reach drawn in front of him, filling as it gets ready (exactly what the swing takes).
  if (mc.rv >= 0 && mc.rv < T.discUp + 2) {
    const u = clamp(mc.rv / T.discUp, 0, 1);
    const f = boss.f;
    const x0 = boss.x - f * 10;
    const x1 = boss.x + f * (DISC_REACH + 12);
    const top = boss.y - DISC_HIGH;
    g.save();
    g.globalAlpha = 0.12 + 0.2 * u + 0.08 * Math.sin(now / 60);
    g.fillStyle = 'rgba(255,241,184,1)';
    g.beginPath();
    g.moveTo(x0, boss.y);
    g.lineTo(x1, boss.y);
    g.quadraticCurveTo(x1 + f * 18, (boss.y + top) / 2, x1, top + 20);
    g.quadraticCurveTo((x0 + x1) / 2, top - 14, x0, top);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
    g.lineWidth = 4;
    g.strokeStyle = INK;
    g.stroke();
    g.lineWidth = 2;
    g.strokeStyle = u > 0.8 && Math.floor(now / 70) % 2 ? RED : CREAM;
    g.stroke();
    g.restore();
  }
  // The minigun's spin-up: a thin line down the barrels, where the stream will go.
  if (mc.mv === 'spin' && mc.mt < T.spinUp) {
    const u = mc.mt / T.spinUp;
    const gx = boss.x + boss.f * 100;
    const gy = boss.y - MECH_GUN_Y;
    const a = mc.sa ?? 0;
    g.save();
    g.globalAlpha = 0.3 + 0.5 * u;
    for (const [w, c] of [[3, INK], [1.2, CREAM]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.setLineDash([10, 8]);
      g.lineDashOffset = -now / 20;
      g.beginPath();
      g.moveTo(gx, gy);
      g.lineTo(gx + Math.cos(a) * boss.f * 700, gy + Math.sin(a) * 700);
      g.stroke();
    }
    g.restore();
  }
}

// ---------- Over everyone: what's in the air ----------
export function drawKitFront(g, mc, boss, mix, now) {
  if (!mc) return;
  // Dec 9: only their smoke here, under the bay's light (lit by the lamps); the shells and rockets themselves burn over it (drawKitGlow).
  for (const sh of mc.shells ?? []) {
    const u = clamp((sh.t + mix) / SHELL_STEPS, 0, 1);
    for (let k = 1; k <= 9; k++) {
      const [px, py] = shellAt(sh, Math.max(0, u - k * 0.03));
      g.globalAlpha = 0.42 * (1 - k / 10);
      g.fillStyle = SOOT[k % 2];
      g.beginPath();
      g.arc(px, py, 3 + k * 1.5, 0, Math.PI * 2);
      g.fill();
    }
  }
  for (const r of mc.rockets ?? []) {
    const t = r.t + mix;
    for (let k = 1; k <= 12; k++) {
      const [px, py] = rocketAt(r, t - k * 1.2);
      if (px == null) break;
      g.globalAlpha = 0.4 * (1 - k / 13);
      g.fillStyle = SOOT[k % 2];
      g.beginPath();
      g.arc(px, py, 3 + k * 1.2, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.globalAlpha = 1;
  // Steam Vent: a ring of steam on its way out, thin, never a cloud. Dec 10 (Adrian: enhance): a faint pressure front with small puffs
  // riding it, each lagging the front by its own amount so the ring reads ragged and alive, and where it meets his floor, dust skidding
  // out along it both ways. Few, small and fading; still no cloud.
  const v = mc.vent;
  if (v) {
    const u = v.r / 430;
    const fade = 1 - u * 0.75;
    g.save();
    g.globalAlpha = 0.6 * fade;
    g.strokeStyle = '#f0ece4';
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(v.x, v.y, v.r, v.r * 0.82, 0, 0, Math.PI * 2);
    g.stroke();
    // Lumps of steam, not bubbles: each a shaded underside and a lit top, a few gaps so it never runs as an even necklace.
    for (let k = 0; k < 26; k++) {
      if ((k * 7) % 5 === 0) continue;
      const a = (k / 26) * Math.PI * 2 + Math.sin(k * 12.9) * 0.09;
      const r = v.r - ((k * 37) % 10) * 1.6 * (0.5 + u);
      const sz = (7 + ((k * 53) % 8)) * (0.75 + u);
      const px = v.x + Math.cos(a) * r;
      const py = v.y + Math.sin(a) * r * 0.82;
      const al = (0.4 + (k % 3) * 0.1) * fade;
      g.globalAlpha = al;
      g.fillStyle = '#8f8a82';
      g.beginPath();
      g.arc(px + sz * 0.15, py + sz * 0.2, sz, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = STEAM[0];
      g.beginPath();
      g.arc(px - sz * 0.2, py - sz * 0.15, sz * 0.72, 0, Math.PI * 2);
      g.arc(px + sz * 0.45, py - sz * 0.05, sz * 0.5, 0, Math.PI * 2);
      g.fill();
    }
    // Where it cuts his floor (50 under its centre): a low skid of dust each way.
    const fy = v.y + 50;
    const dy = 50 / 0.82;
    if (v.r > dy) {
      const off = Math.sqrt(v.r * v.r - dy * dy);
      for (const d of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          g.globalAlpha = (0.55 - k * 0.14) * fade;
          g.fillStyle = k ? '#6f665a' : '#9a8e7a';
          g.beginPath();
          g.ellipse(v.x + d * (off - k * 14), fy - 3 - k * 2, 16 + k * 6, 3.5 + k * 1.5, 0, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
    g.restore();
  }
  // Dec 9: the scanner (its mast, its reach, your outline) is mechparts.js and mech.js `drawScanGlow`, over the bay's light.
}
// ---------- Over the bay's light (Dec 9, Adrian: "the rocket itself and mortar is not even visible"; the ring "looks so common"; his
// picks: the falling light, the red laser). Drawn after the light map (mech.js drawMechGlow), so what burns stays bright in the dark. ----------
// Where rocket r is at step t (fractional), from the same arcs as sim.js; null before it left.
export function rocketAt(r, t) {
  if (t < 0) return [null, null];
  if (t <= ROCKET_UP || r.tx === null) {
    const u = Math.min(1, t / ROCKET_UP);
    return [r.x0 + (r.i - 1.5) * 30 * u, r.y0 + (r.oy - r.y0) * u * u];
  }
  const e = Math.min(1, (t - ROCKET_UP) / ROCKET_DIVE) ** 2;
  return [r.ox + (r.tx - r.ox) * e, r.oy + (r.ty - r.oy) * e];
}
// vx: the bay's vanishing x (longbay.js bayVX); me: you (unused since the laser went).
// pass 0: the marks (under the blasts' fire); pass 1: the shells and rockets themselves (over it).
export function drawKitGlow(g, mc, mix, now, vx, me, pass) {
  if (!mc) return;
  for (const sh of mc.shells ?? []) shellGlow(g, sh, mix, now, vx, pass);
  for (const r of mc.rockets ?? []) rocketGlow(g, r, mix, now, vx, me, pass);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

// The mortar's mark (Dec 9, Adrian, after the falling light: "bring the circle radius back ... better and cleaner"): the ring where it
// lands, exactly its reach (SHELL_R), its whole flight; over the light now so it reads clean in the dark. Then the shell itself.
function shellGlow(g, sh, mix, now, vx, pass) {
  const u = clamp((sh.t + mix) / SHELL_STEPS, 0, 1);
  if (pass === 1) return shellBody(g, sh, u, now);
  floorMark(g, sh.tx, sh.ty, SHELL_R, u, now);
}
// The shell's flight: its tracer behind it (a hot streak along the arc), the bomb turned along it.
function shellBody(g, sh, u, now) {
  const pts = [];
  for (let k = 0; k <= 8; k++) pts.push(shellAt(sh, Math.max(0, u - k * 0.022)));
  g.globalCompositeOperation = 'lighter';
  for (const [w, col, a] of [[9, '255,130,50', 0.16], [4, '255,170,80', 0.45], [1.6, '255,236,190', 0.9]]) {
    for (let k = 0; k < 8; k++) {
      g.strokeStyle = `rgba(${col},${(a * (1 - k / 8)).toFixed(3)})`;
      g.lineWidth = w * (1 - k / 11);
      g.beginPath();
      g.moveTo(pts[k][0], pts[k][1]);
      g.lineTo(pts[k + 1][0], pts[k + 1][1]);
      g.stroke();
    }
  }
  const [x, y] = pts[0];
  const [nx, ny] = shellAt(sh, Math.min(1, u + 0.01));
  const [bx, by] = shellAt(sh, Math.max(0, u - 0.01));
  const a = Math.atan2(ny - by, nx - bx);
  const fl = 0.8 + 0.2 * Math.sin(now / 23);
  glow(g, '255,170,80', x, y, 34, 0.55 * fl);
  g.globalCompositeOperation = 'source-over';
  g.save();
  g.translate(x, y);
  g.rotate(a);
  mortarBomb(g, now);
  g.restore();
}
// A finned mortar bomb, nose forward (+x), about 30 long: thin ink edge, dark iron lit along its top, a brass band, the fuse burning.
function mortarBomb(g, now) {
  const body = () => {
    g.beginPath();
    g.moveTo(-9, -3.2);
    g.quadraticCurveTo(-2, -7.6, 6, -6.6);
    g.quadraticCurveTo(13.5, -5.2, 14, 0);
    g.quadraticCurveTo(13.5, 5.2, 6, 6.6);
    g.quadraticCurveTo(-2, 7.6, -9, 3.2);
    g.closePath();
  };
  // The tail tube and its fins.
  g.fillStyle = INK;
  g.fillRect(-15.5, -2.6, 8, 5.2);
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(-9, s * 2.4);
    g.lineTo(-17, s * 7.6);
    g.lineTo(-17.5, s * 2);
    g.closePath();
    g.fill();
  }
  g.fillStyle = '#4a4e55';
  g.fillRect(-14.5, -1.6, 6.5, 3.2);
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(-9.6, s * 2.4);
    g.lineTo(-16, s * 6.4);
    g.lineTo(-16.4, s * 2);
    g.closePath();
    g.fill();
  }
  body();
  g.lineWidth = 2.2;
  g.strokeStyle = INK;
  g.stroke();
  g.fillStyle = '#3d4047';
  g.fill();
  // Lit along its top: the lamps and its own fuse.
  g.save();
  body();
  g.clip();
  g.fillStyle = '#6f757e';
  g.fillRect(-10, -8, 26, 4.6);
  g.fillStyle = '#a7adb5';
  g.fillRect(-4, -7.4, 14, 1.4);
  g.fillStyle = '#c8a050';
  g.fillRect(1.2, -8, 2.4, 16);
  g.fillStyle = '#ffe08a';
  g.fillRect(1.2, -8, 2.4, 3.2);
  g.restore();
  // The fuse cap at the nose, spitting.
  g.fillStyle = '#fff1c8';
  g.beginPath();
  g.arc(14.2, 0, 2.2, 0, TAU);
  g.fill();
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,220,150', 14.5, 0, 10 + 3 * Math.sin(now / 31), 0.9);
  g.globalCompositeOperation = 'source-over';
}

// The rockets: each one a lit body and a long flame (lighting round it). Their mark (Dec 9, Adrian: the laser out, the ring back): nothing
// until one locks, then a red ring where you were, a tick out each side, its inner ring closing as it dives.
function rocketGlow(g, r, mix, now, vx, me, pass) {
  const t = r.t + mix;
  const [x, y] = rocketAt(r, t);
  if (x == null) return;
  const locked = r.tx !== null;
  const diveU = locked ? clamp((t - ROCKET_UP) / ROCKET_DIVE, 0, 1) : 0;
  // Heading: up while it climbs, turning over onto its line in the first part of the dive.
  const down = locked ? Math.atan2(r.ty - r.oy, r.tx - r.ox) : Math.PI / 2;
  const up = -Math.PI / 2;
  const turn = clamp(diveU / 0.18, 0, 1);
  const side = locked && r.tx < r.ox ? -1 : 1;
  const a = locked ? up + side * (((down - up) * side + TAU) % TAU) * turn : up;
  if (pass === 1) return rocketFlight(g, r, x, y, a, now);
  if (!locked) return;
  floorMark(g, r.tx, r.ty, ROCKET_R, diveU, now, true);
  g.strokeStyle = RED;
  g.lineWidth = 2;
  for (const d of [-1, 1]) {
    g.beginPath();
    g.moveTo(r.tx + d * (ROCKET_R + 4), r.ty);
    g.lineTo(r.tx + d * (ROCKET_R + 16), r.ty);
    g.stroke();
  }
}
// The flame and the light it throws, then the body.
function rocketFlight(g, r, x, y, a, now) {
  const fl = 0.85 + 0.15 * Math.sin(now / 19 + r.i * 2);
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,150,60', -26, 0, 64, 0.4 * fl);
  glow(g, '255,170,80', -34, 0, 30 * fl, 0.75, 7);
  g.globalCompositeOperation = 'source-over';
  const L = 26 + 10 * fl;
  g.fillStyle = '#ff8a2e';
  g.beginPath();
  g.moveTo(-18, -4.4);
  g.quadraticCurveTo(-18 - L * 0.5, -3.4, -18 - L, 0);
  g.quadraticCurveTo(-18 - L * 0.5, 3.4, -18, 4.4);
  g.closePath();
  g.fill();
  g.fillStyle = '#fff1c8';
  g.beginPath();
  g.moveTo(-18, -2.4);
  g.quadraticCurveTo(-18 - L * 0.3, -1.6, -18 - L * 0.55, 0);
  g.quadraticCurveTo(-18 - L * 0.3, 1.6, -18, 2.4);
  g.closePath();
  g.fill();
  rocketBody(g);
  g.restore();
}
// A rocket, nose forward (+x), about 42 long: iron tube lit along the top, a hazard band behind the gold nose, four fins, the nozzle.
function rocketBody(g) {
  g.fillStyle = INK;
  g.fillRect(-19.5, -5.4, 35, 10.8);
  g.beginPath();
  g.moveTo(15, -5.4);
  g.quadraticCurveTo(23, -4, 25, 0);
  g.quadraticCurveTo(23, 4, 15, 5.4);
  g.fill();
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(-8, s * 4.6);
    g.lineTo(-20, s * 11);
    g.lineTo(-21, s * 4.6);
    g.closePath();
    g.fill();
  }
  g.fillStyle = '#4c5058';
  g.fillRect(-18.5, -4.2, 33.5, 8.4);
  g.fillStyle = '#7d838c';
  g.fillRect(-18.5, -4.2, 33.5, 2.4);
  g.fillStyle = '#b3b9c1';
  g.fillRect(-12, -3.8, 20, 0.9);
  // Hazard band: gold and black.
  for (let k = 0; k < 4; k++) {
    g.fillStyle = k % 2 ? INK : '#e8b84a';
    g.beginPath();
    g.moveTo(6 + k * 2.2, -4.2);
    g.lineTo(8.2 + k * 2.2, -4.2);
    g.lineTo(6.6 + k * 2.2, 4.2);
    g.lineTo(4.4 + k * 2.2, 4.2);
    g.closePath();
    g.fill();
  }
  // The nose: brass, lit on top.
  g.fillStyle = '#b8862e';
  g.beginPath();
  g.moveTo(15, -4.2);
  g.quadraticCurveTo(22, -3, 23.6, 0);
  g.quadraticCurveTo(22, 3, 15, 4.2);
  g.fill();
  g.fillStyle = '#f0c868';
  g.beginPath();
  g.moveTo(15, -4.2);
  g.quadraticCurveTo(21, -3.2, 22.6, -1);
  g.lineTo(15, -1.6);
  g.fill();
  // Fins: dark iron, lit edge.
  for (const s of [-1, 1]) {
    g.fillStyle = '#3a3d44';
    g.beginPath();
    g.moveTo(-8.6, s * 4.2);
    g.lineTo(-19, s * 9.8);
    g.lineTo(-19.6, s * 4.2);
    g.closePath();
    g.fill();
  }
  g.fillStyle = '#8a9099';
  g.fillRect(-19.6, -10, 1.4, 5.8);
  // The nozzle.
  g.fillStyle = '#26282d';
  g.fillRect(-21.5, -3.4, 3, 6.8);
}
const TAU = Math.PI * 2;

// ---------- The effects of each event: sound, particles, shake ----------
const KINDS = new Set(['mortar', 'shellboom', 'rocketup', 'rocketlock', 'rocketboom', 'vent', 'ventup', 'venthit', 'chargeup', 'chargego', 'chargecrash', 'chargehit', 'discup', 'discswing', 'dischit', 'spinup', 'spinburst', 'hatch', 'plug', 'twowake', 'twoshot', 'scanup', 'scanflash', 'scanlit', 'scanlost', 'scanned', 'scandown', 'hookcatch', 'tugsnap', 'tughaul', 'netrip', 'trapcrush', 'swat', 'wallsmash', 'baycrack', 'baybreak', 'gasboom', 'jetup', 'jetland']);
export function kitTrigger(f, now) {
  if (!KINDS.has(f.k)) return false;
  const { x, y } = f;
  switch (f.k) {
    case 'mortar':
      play('mortar');
      addShake(3);
      fxSmoke(x, y, 4, 1.2, SOOT);
      fxBurst(x, y, 8, 4, FIRE, 2.6, 12, 0.05);
      break;
    case 'shellboom':
    case 'rocketboom':
      // Dec 9: the blast is mechblast.js (fire, smoke, shrapnel, the room lit, the scorch it leaves).
      play(f.k === 'rocketboom' ? 'rocketboom' : 'shellboom');
      play('debris');
      addShake(f.k === 'rocketboom' ? 9 : 8);
      blast(x, y, f.r ?? (f.k === 'rocketboom' ? ROCKET_R : SHELL_R), f.k === 'rocketboom' ? 'rocket' : 'shell');
      break;
    case 'rocketup':
      play('rocketgo');
      fxBurst(x, y, 10, 4, FIRE, 2.4, 14, 0.05);
      fxSmoke(x, y, 3, 1, SOOT);
      break;
    case 'rocketlock':
      play('lockbeep');
      break;
    case 'ventup':
      play('hiss');
      fxBurst(x, y - 60, 8, 3, STEAM, 3, 20, -0.04);
      break;
    case 'vent':
      play('ventblast');
      addShake(5);
      // Dec 10: jets out of his valves both ways, not a heap of puffs.
      for (const d of [-1, 1]) fxBurst(x + d * 18, y, 8, 6, STEAM, 4, 20, -0.03, d);
      break;
    case 'venthit':
      fxBurst(x, y, 8, 5, STEAM, 3, 16, 0, -f.f);
      break;
    // His jets (Dec 7): lit for a hop over a hole, then down on the far side.
    case 'jetup':
      play('chuff');
      play('hiss');
      addShake(2);
      fxBurst(x, y - 4, 12, 5, FIRE, 2.4, 14, 0.05);
      fxSmoke(x, y - 6, 3, 1.2, SOOT);
      break;
    case 'jetland':
      play('heavyland');
      addShake(5);
      fxBurst(x, y - 4, 14, 6, SOOT, 3, 22, 0.1);
      // Dec 10: dust skidding out low both ways from his feet.
      for (const d of [-1, 1]) fxBurst(x + d * 20, y - 3, 7, 4.5, ['#9a8e7a', '#6f665a'], 3.4, 22, 0.03, d);
      break;
    case 'chargeup':
      play('chargeroar');
      addShake(2);
      fxBurst(x - f.f * 30, y - 6, 10, 4, STEAM, 3, 22, -0.04, -f.f);
      break;
    case 'chargego':
      addShake(4);
      fxBurst(x - f.f * 30, y - 4, 16, 6, STEAM, 3, 24, -0.03, -f.f);
      break;
    case 'chargecrash':
      play('chargecrash');
      addShake(9);
      fxBurst(x + f.f * 40, y - 60, 30, 9, SPARK, 3, 24, 0.2, f.f);
      fxBurst(x + f.f * 40, y - 20, 16, 5, SOOT, 4, 30, 0.12);
      break;
    case 'chargehit':
    case 'dischit':
      play(f.k === 'dischit' ? 'discgrind' : 'heavyland');
      addShake(8);
      fxBurst(x, y, 22, 9, SPARK, 3, 18, 0.12, f.f);
      break;
    case 'discup':
      play('discwhine');
      fxBurst(x + f.f * 50, y - 60, 10, 5, SPARK, 2, 14, 0.15, f.f);
      break;
    case 'discswing':
      play('discswing');
      addShake(4);
      fxEffect(220, (g, p) => {
        g.save();
        g.globalAlpha = (1 - p) * 0.8;
        g.strokeStyle = CREAM;
        g.lineWidth = 10 * (1 - p) + 2;
        g.beginPath();
        g.arc(x - f.f * 60, y + 10, DISC_REACH * 0.9, f.f > 0 ? -1.2 : Math.PI - 0.1, f.f > 0 ? 0.1 : Math.PI + 1.2);
        g.stroke();
        g.restore();
      });
      fxBurst(x + f.f * 40, y, 18, 8, SPARK, 2.4, 16, 0.12, f.f);
      break;
    case 'spinup':
      play('minispin');
      break;
    case 'spinburst':
      play('miniburst');
      break;
    case 'hatch':
      play('hatch');
      fxSmoke(x - f.f * 24, y - 104, 3, 1.2, STEAM);
      break;
    case 'plug':
      play('lever');
      fxBurst(x, y - 60, 14, 5, SPARK, 2.4, 18, 0.12);
      break;
    case 'twowake':
      play('twowake');
      addShake(6);
      break;
    case 'twoshot':
      play('twoshot');
      addShake(9);
      break;
    case 'scanup':
      play('hatch');
      play('lever');
      break;
    case 'scanflash':
      // A ping out to the edge of its reach from his chest (campaign.js SCAN_R); quicker and higher as the lock fills.
      play(f.lk > 0.5 ? 'lockbeep' : 'scanbeep');
      fxRing(x, y - SCAN_Y, 14, SCAN_R, '#ff4a3a', 700, 2);
      break;
    case 'scanlit':
      // In its reach: it has your outline.
      play('lockbeep');
      fxRing(x, y, 46, 18, '#ff4a3a', 360, 3);
      fxShout('SCANNED', x, y - 40, '#ff4a3a', 16);
      break;
    case 'scanlost':
      play('scanbeep');
      fxRing(x, y, 18, 50, '#ff4a3a', 420, 2);
      break;
    case 'scanned':
      play('lockbeep');
      addShake(5);
      fxRing(x, y, 60, 6, '#ff4a3a', 400, 4);
      fxRing(x, y, 10, 120, '#ff4a3a', 500, 2);
      fxShout('FOUND', x, y - 40, '#ff4a3a', 22);
      break;
    case 'hookcatch':
      // Dec 9: caught, and said so (the room holds a beat of hit-stop on it); then the tug (drawTug).
      play('clank');
      addShake(5);
      fxBurst(x, y, 14, 6, SPARK, 2.4, 16, 0.12, -f.f);
      fxShout('COUNTERED', x, y - 70, CREAM, 22);
      break;
    case 'tugsnap':
      // You won the tug: the line parts between you, he rocks back.
      play('netrip');
      play('clank');
      addShake(6);
      fxBurst(x, y, 16, 6, ['#dfe6ee', '#9aa6b4', CREAM], 2.2, 22, 0.15);
      fxShout('STAGGERED', x, y - 60, GOLD, 24);
      break;
    case 'tughaul':
      // He won it: the reel in.
      play('clank');
      play('discwhine');
      addShake(5);
      break;
    case 'netrip':
      play('netrip');
      addShake(4);
      // Dec 9: the net itself is torn off and thrown now (mechnet.js); only a puff of loose fibre here.
      fxBurst(x, y - 60, 8, 5, ['#e8dcb8', '#c8b890', '#9a8a68'], 2, 24, 0.18);
      break;
    case 'trapcrush':
      play('trapcrunch');
      addShake(3);
      fxBurst(x, y - 4, 12, 4, IRON, 2.4, 22, 0.25);
      break;
    case 'swat':
      play('swat');
      fxBurst(x, y, 16, 7, SPARK, 2.4, 14, 0.12, f.f);
      break;
    case 'wallsmash':
      wallSmash(x, y, f.f);
      break;
    case 'baycrack':
      play('plankcrack');
      fxBurst(x, y + 4, 10, 4, WOOD, 2.4, 20, 0.2);
      break;
    case 'baybreak':
      if (f.kind === 'wood') {
        play('plankbreak');
        addShake(4);
        fxBurst(x, y + 6, 26, 6, WOOD, 3.4, 34, 0.25);
        fxBurst(x, y + 6, 8, 3, SOOT, 4, 30, 0.1);
      } else if (f.kind === 'chain') {
        play('chainsnap');
        addShake(5);
        fxBurst(x, y - 120, 18, 6, SPARK, 2.2, 20, 0.2);
      }
      break;
    case 'gasboom':
      play('gasboom');
      play('debris');
      addShake(10);
      blast(x, y, 110, 'barrel');
      fxBurst(x, y - 10, 16, 8, IRON, 3, 40, 0.3);
      break;
  }
  return true;
}

// Bourbon's wall in one of his blasts (Adrian: epic, like Mae's escape's): a beat of dust, then the wall bursts into big turning chunks
// that fly, hit the floor and roll, a ring of dust along the floor, earth raining after.
function wallSmash(x, y, dir) {
  play('wallsmash');
  addShake(9);
  fxRing(x, y + 30, 10, 90, '#c8b090', 420, 5);
  fxBurst(x, y, 30, 7, EARTH, 3.6, 40, 0.3, dir);
  const floorY = y + 38;
  const chunks = Array.from({ length: 9 }, (_, i) => ({
    x: x + rand(-12, 12),
    y: y + rand(-30, 30),
    vx: dir * rand(2, 9) + rand(-2, 2),
    vy: rand(-11, -4),
    a: rand(0, 6),
    va: rand(-0.3, 0.3),
    s: rand(6, 13),
    c: EARTH[i % EARTH.length],
  }));
  fxEffect(1600, (g, p) => {
    for (const c of chunks) {
      // Integrated from the start each frame: no state to drift.
      const t = p * 48;
      let cx = c.x + c.vx * t;
      let cy = c.y + c.vy * t + 0.3 * t * t;
      let a = c.a + c.va * t;
      if (cy > floorY) {
        cy = floorY - (cy - floorY) * 0.05;
        cx = c.x + c.vx * t * 0.8;
        a = c.a + c.va * t * 0.5;
      }
      g.save();
      g.globalAlpha = p > 0.75 ? (1 - p) * 4 : 1;
      g.translate(cx, cy);
      g.rotate(a);
      g.fillStyle = INK;
      g.beginPath();
      g.moveTo(-c.s, -c.s * 0.6);
      g.lineTo(c.s * 0.7, -c.s);
      g.lineTo(c.s, c.s * 0.4);
      g.lineTo(-c.s * 0.4, c.s);
      g.closePath();
      g.fill();
      g.fillStyle = c.c;
      g.scale(0.78, 0.78);
      g.fill();
      g.restore();
    }
  });
}

// ---------- Dec 9 (Adrian's picks from the Genshin research): the barrels, the hoist and its cables, his shield, the mend's torch,
// Meltdown's light. Rules in sim.js and campaign.js `mechKit`; every look here mine, unseen. ----------

// An oil barrel, one look for all six: oxide red, flat hard bands (lit left, dark right), two rolled hoops, a cream flame stencil, the
// lid seen a little from above with its brass bung, an ink edge. x, y its bottom middle.
export function drawBarrel(g, x, y) {
  const w = BARREL_W;
  const h = BARREL_H;
  const l = x - w / 2;
  const t = y - h;
  g.fillStyle = INK;
  g.beginPath();
  g.roundRect(l - 1.6, t - 3.2, w + 3.2, h + 4.4, 3);
  g.fill();
  g.fillStyle = '#6e2418';
  g.fillRect(l, t, w, h);
  g.fillStyle = '#93372a';
  g.fillRect(l, t, w * 0.32, h);
  g.fillStyle = '#b04a36';
  g.fillRect(l + w * 0.1, t, w * 0.12, h);
  g.fillStyle = '#45150e';
  g.fillRect(l + w * 0.76, t, w * 0.24, h);
  // Hoops: a dark groove under a lit lip.
  for (const k of [0.3, 0.68]) {
    g.fillStyle = '#2a0c08';
    g.fillRect(l, t + h * k, w, 2);
    g.fillStyle = 'rgba(255,214,170,.35)';
    g.fillRect(l, t + h * k - 1, w * 0.7, 1);
  }
  // The stencil: a cream diamond, an ink flame in it.
  const cx = x - 1;
  const cy = t + h * 0.49;
  g.fillStyle = CREAM;
  g.beginPath();
  g.moveTo(cx, cy - 4.6);
  g.lineTo(cx + 4.2, cy);
  g.lineTo(cx, cy + 4.6);
  g.lineTo(cx - 4.2, cy);
  g.closePath();
  g.fill();
  g.fillStyle = INK;
  g.beginPath();
  g.moveTo(cx, cy - 2.8);
  g.quadraticCurveTo(cx + 2.2, cy + 0.4, cx + 0.8, cy + 2.4);
  g.quadraticCurveTo(cx, cy + 1.2, cx - 0.9, cy + 2.4);
  g.quadraticCurveTo(cx - 2, cy, cx, cy - 2.8);
  g.fill();
  // The lid: an ellipse, its rim lit, the bung.
  g.fillStyle = '#7d2b1e';
  g.beginPath();
  g.ellipse(x, t, w / 2, 2.6, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(255,220,180,.45)';
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(x, t, w / 2 - 0.6, 2.1, 0, Math.PI, Math.PI * 2);
  g.stroke();
  g.fillStyle = BRASS_LID;
  g.beginPath();
  g.ellipse(x + 4, t - 0.2, 2, 1, 0, 0, Math.PI * 2);
  g.fill();
  // A dark run of oil down from the bung.
  g.fillStyle = 'rgba(12,8,6,.55)';
  g.fillRect(x + 5.2, t + 1, 1.3, h * 0.22);
}
const BRASS_LID = '#cf9f42';

// Behind everyone: the barrels, the hoist's chain and hook, the cables to the sockets and the sockets themselves. at: where he is drawn
// now (interpolated).
export function drawRigBack(g, mc, at, now, wasHk, mix) {
  // Dec 10: the crane hooks you swing on (hookart.js: chains on a rope sim, the hooks, the trolleys).
  if (mc.hk) drawCraneHooks(g, mc.hk, wasHk, mix, now);
  for (const o of mc.barrels ?? []) {
    if (o.gone) continue;
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.beginPath();
    g.ellipse(o.x, o.y + 0.5, BARREL_W * 0.7, 2.6, 0, 0, Math.PI * 2);
    g.fill();
    drawBarrel(g, o.x, o.y);
  }
  if (!at || mc.mv !== 'hoist') return;
  // The hoist: a trolley on the runway, its chain down to a hook in the eye on his back.
  const back = [at.x - at.f * 6, at.y - 112];
  const hookY = mc.sub === 'hook' ? -6 + (back[1] + 6) * clamp(mc.ms / T.hookDown, 0, 1) : mc.sub === 'drop' ? null : back[1];
  g.fillStyle = INK;
  g.fillRect(mc.hx - 20, -14, 40, 14);
  g.fillStyle = '#5c6168';
  g.fillRect(mc.hx - 18, -12, 36, 10);
  if (hookY !== null) {
    const hx = mc.sub === 'hook' ? mc.hx : back[0];
    g.save();
    g.setLineDash([5, 3]);
    for (const [w, c] of [[5, INK], [2.6, '#8d9096']]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(mc.hx, -2);
      g.lineTo(hx, hookY - 10);
      g.stroke();
    }
    g.restore();
    g.fillStyle = INK;
    g.beginPath();
    g.roundRect(hx - 7, hookY - 12, 14, 14, 3);
    g.fill();
    g.fillStyle = '#d8b04a';
    g.fillRect(hx - 5, hookY - 10, 10, 3);
  }
  // The cables: from his back to each socket, sagging, a gold pulse running up the live ones toward him; one pulled out hangs off him.
  for (const o of mc.so ?? []) {
    const sx = o.x;
    const sy = o.y - 14;
    if (o.out) {
      const tail = [back[0] + Math.sign(sx - back[0]) * 22, back[1] + 70 + Math.sin(now / 300 + sx) * 3];
      cable(g, back[0], back[1] + 10, tail[0], tail[1], 18);
      g.fillStyle = BRASS_LID;
      g.fillRect(tail[0] - 3, tail[1], 6, 7);
      if (Math.random() < 0.12) fxBurst(tail[0], tail[1] + 7, 2, 3, [CREAM, GOLD], 1.6, 10, 0.2);
    } else {
      const sag = Math.min(170, Math.hypot(sx - back[0], sy - back[1]) * 0.22);
      cable(g, back[0], back[1] + 10, sx, sy, sag);
      // The pulse: three gold beads along it toward him.
      for (let k = 0; k < 3; k++) {
        const u = 1 - (((now / 900 + k / 3 + sx * 0.001) % 1) + 1) % 1;
        const [px, py] = bez(back[0], back[1] + 10, sx, sy, sag, u);
        g.fillStyle = GOLD;
        g.globalAlpha = 0.9;
        g.beginPath();
        g.arc(px, py, 2.4, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 1;
      }
    }
    socket(g, o.x, o.y, !!o.out, now);
  }
}
// A point u of the way along a sagging cable from a to b.
function bez(ax, ay, bx, by, sag, u) {
  const mx = (ax + bx) / 2;
  const my = Math.max(ay, by) + sag;
  const v = 1 - u;
  return [v * v * ax + 2 * v * u * mx + u * u * bx, v * v * ay + 2 * v * u * my + u * u * by];
}
function cable(g, ax, ay, bx, by, sag) {
  const mx = (ax + bx) / 2;
  const my = Math.max(ay, by) + sag;
  for (const [w, c] of [[5.5, INK], [3, '#2e3034'], [1, 'rgba(255,240,214,.25)']]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(ax, ay);
    g.quadraticCurveTo(mx, my, bx, by);
    g.stroke();
  }
}
// A junction box standing on the ledge: iron, two bolts, the brass plug in its face (gone and sparking once pulled).
function socket(g, x, y, out, now) {
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.beginPath();
  g.ellipse(x, y + 0.5, 12, 2.4, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = INK;
  g.beginPath();
  g.roundRect(x - 10, y - 24, 20, 25, 3);
  g.fill();
  g.fillStyle = '#5c6168';
  g.fillRect(x - 8, y - 22, 16, 21);
  g.fillStyle = '#7d838b';
  g.fillRect(x - 8, y - 22, 5, 21);
  g.fillStyle = '#2b2e33';
  g.fillRect(x + 4, y - 22, 4, 21);
  for (const by of [-19, -5]) {
    g.fillStyle = '#c8cdd4';
    g.fillRect(x - 6, y + by, 2, 2);
  }
  g.fillStyle = out ? '#120c0a' : INK;
  g.fillRect(x - 4, y - 17, 8, 7);
  if (!out) {
    g.fillStyle = BRASS_LID;
    g.fillRect(x - 3, y - 16, 6, 5);
    g.fillStyle = Math.floor(now / 400) % 2 ? GOLD : '#8d6422';
    g.fillRect(x + 4, y - 8, 2.4, 2.4);
  } else if (Math.random() < 0.08) fxBurst(x, y - 14, 3, 3, [CREAM, GOLD], 1.6, 10, 0.2);
}

// Over the fighters, under the light: the J over a socket you stand at; the gold arrow over each socket still in while you're not at one.
export function drawRigFront(g, mc, now, keycap, arrow) {
  // Dec 10: the J over a hook in your reach; the hook's bend over your fists while you hang.
  drawHookPrompt(g, mc.hk, now, keycap);
  drawHookFront(g);
  if (mc.mv !== 'hoist' || mc.sub !== 'hang') return;
  for (const o of mc.so ?? []) {
    if (o.out) continue;
    if (mc.at) keycap(g, o.x, o.y - 44 + Math.sin(now / 260) * 1.5, 'J');
    else arrow(g, o.x, o.y - 40, now);
  }
}

// ---------- Over the hall's light: his shield, the mend's torch, Meltdown ----------
let meltLight = null;
export function drawRigGlow(g, mc, at, now, eye) {
  if (!mc || !at) return;
  // His immune shell (`sh`: on the hoist, in Meltdown, a stage change). Dec 9 (Adrian): the two thin rims are gone; a full gold globe
  // (shield.js drawBubble) grows out of him, flashes and ripples where a round strikes it (`wardHit`), folds back in when it drops.
  const on = !!mc.sh;
  if (on !== globe.on) {
    globe.on = on;
    globe.t = now;
    if (on) play('hum');
  }
  const ut = (now - globe.t) / 1000;
  const up = on ? Math.min(1, 1 + 2.7 * (Math.min(1, ut / 0.45) - 1) ** 3 + 1.7 * (Math.min(1, ut / 0.45) - 1) ** 2) : Math.max(0, 1 - ut / 0.3);
  if (up > 0) {
    const ping = Math.max(0, 1 - (now - wardHit.t) / 500);
    drawBubble(g, { cx: at.x, cy: at.y - SHELL_CY, rx: SHELL_RX, ry: SHELL_RY, up, hit: ping ? [wardHit.dx, wardHit.dy] : null, ping, clock: now });
  }
  // His hand shield (`hs`, steps since raised): William's own shield (shield.js) planted at his front, scaled to him. It's open by
  // HAND_OPEN, when it starts stopping rounds, so the drawing's 1.4 s opening is squeezed to fit.
  if (mc.hs >= 0) {
    const ms = (mc.hs * 1000) / STEPS_PER_SEC;
    const fold = clamp((mc.hs - HAND_UP) / HAND_FOLD, 0, 1);
    const sx = at.x + at.f * (PW * MECH_K / 2 + 40);
    const hh = PH * MECH_K + 20;
    // A round off it (Dec 9): the dome flashes and ripples from where it struck, half a second.
    const ping = Math.max(0, 1 - (now - handHit.t) / 500);
    drawShield(g, { x: sx, z: at.y, h: hh, face: at.f, tl: (ms * SHIELD_OPEN * STEPS_PER_SEC) / (HAND_OPEN * 1000), fold, hit: ping ? lensAt(sx, at.y, hh, at.f, handHit.y) : null, ping, clock: now });
  }
  // The mend's torch: a white point at his chest spitting gold, while he's been left alone long enough.
  if (mc.ht > 0) {
    const tx = at.x + at.f * 18;
    const ty = at.y - 66;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.6 + 0.4 * Math.random();
    g.fillStyle = '#fffbe8';
    g.beginPath();
    g.arc(tx, ty, 3 + Math.random() * 2, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 0.25;
    g.fillStyle = GOLD;
    g.beginPath();
    g.arc(tx, ty, 12, 0, Math.PI * 2);
    g.fill();
    g.restore();
    if (Math.random() < 0.7) fxBurst(tx, ty, 2, 4, SPARK, 1.6, 12, 0.25);
  }
  meltGlow(g, mc, now, eye);
}

// Meltdown's light: the part of the bay his chest can see (a visibility polygon round the same blocks the rule uses, sim.js `shaded`),
// faint and breathing through the warning so you can find the dark, white-hot through the burn. The dark is just the hall with its
// lamps out (longbay.js `setBayOut`).
function meltGlow(g, mc, now, eye) {
  const ml = mc.melt;
  if (!ml) {
    meltLight = null;
    return;
  }
  const into = mc.ms;
  const warn = !ml.on;
  if (!meltLight || meltLight.x !== ml.x) {
    const poly = sightOf(ml.x, ml.y, ml.f, ml.bl);
    const gr = g.createRadialGradient(ml.x, ml.y, 10, ml.x, ml.y, 1500);
    gr.addColorStop(0, 'rgba(255,251,232,1)');
    gr.addColorStop(0.08, 'rgba(255,232,160,.95)');
    gr.addColorStop(0.5, 'rgba(255,184,70,.75)');
    gr.addColorStop(1, 'rgba(200,86,12,.55)');
    meltLight = { x: ml.x, poly, gr, fired: 0 };
  }
  const L = meltLight;
  const a = warn ? clamp(into / T.meltWarn, 0, 1) * (0.16 + 0.08 * Math.sin(now / 120)) : 0.78 + 0.08 * Math.sin(now / 40);
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = a;
  g.fillStyle = L.gr;
  g.beginPath();
  L.poly.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
  // Its edges, crisp: a thin cream line where light meets shade, so the dark reads as a place.
  g.globalAlpha = warn ? a * 2.2 : 0.5;
  g.strokeStyle = CREAM;
  g.lineWidth = 1.2;
  g.stroke();
  // The source: his chest, white.
  g.globalAlpha = warn ? 0.4 + 0.6 * clamp(into / T.meltWarn, 0, 1) : 1;
  g.fillStyle = '#fffbe8';
  g.beginPath();
  g.arc(ml.x, ml.y, warn ? 8 + 6 * clamp(into / T.meltWarn, 0, 1) : 18 + Math.sin(now / 30) * 2, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // The first frames of the burn: the whole screen white, falling away.
  if (!warn && into < 10) {
    g.fillStyle = `rgba(255,248,226,${(0.7 * (1 - into / 10)).toFixed(3)})`;
    g.fillRect(eye.l, eye.t, eye.w, eye.h);
  }
  if (!warn && Math.random() < 0.6) {
    const [x, y] = L.poly[1 + Math.floor(Math.random() * (L.poly.length - 2))];
    fxBurst(x, y, 2, 4, SPARK, 2, 12, 0.15);
  }
}
// What a point at (sx, sy) facing f sees of the bay: rays at every block corner (and just either side of it) across the half in front
// of it, each stopped at the first block, joined in angle order.
const BOUND = { x0: -80, x1: 1840, y0: -120, y1: 470 };
export function sightOf(sx, sy, f, bl) {
  const lim = 1.45;
  const angs = [];
  const add = (x, y) => {
    const a = Math.atan2(y - sy, (x - sx) * f);
    if (Math.abs(a) <= lim) for (const d of [-1e-4, 0, 1e-4]) angs.push(a + d);
  };
  for (const [x, y, w, h] of bl) for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) add(cx, cy);
  for (const [cx, cy] of [[BOUND.x0, BOUND.y0], [BOUND.x1, BOUND.y0], [BOUND.x0, BOUND.y1], [BOUND.x1, BOUND.y1]]) add(cx, cy);
  angs.push(-lim, lim);
  angs.sort((p, q) => p - q);
  const pts = [[sx, sy]];
  for (const a of angs) {
    const dx = Math.cos(a) * f;
    const dy = Math.sin(a);
    // To the bounds first, then the nearest block.
    let best = Infinity;
    for (const [t] of [[dx > 0 ? (BOUND.x1 - sx) / dx : dx < 0 ? (BOUND.x0 - sx) / dx : Infinity], [dy > 0 ? (BOUND.y1 - sy) / dy : dy < 0 ? (BOUND.y0 - sy) / dy : Infinity]]) best = Math.min(best, t);
    for (const [x, y, w, h] of bl) {
      let lo = 0;
      let hi = best;
      let hit = true;
      for (const [d, p0, p1] of [[dx, x - sx, x + w - sx], [dy, y - sy, y + h - sy]]) {
        if (Math.abs(d) < 1e-9) {
          if (p0 > 0 || p1 < 0) hit = false;
          continue;
        }
        lo = Math.max(lo, Math.min(p0 / d, p1 / d));
        hi = Math.min(hi, Math.max(p0 / d, p1 / d));
      }
      if (hit && lo <= hi && lo > 0.5) best = Math.min(best, lo);
    }
    pts.push([sx + dx * best, sy + dy * best]);
  }
  return pts;
}

// Their moments (Dec 9). True if it was one of these.
export function rigTrigger(f) {
  const { x, y } = f;
  switch (f.k) {
    case 'barrelboom':
      play('gasboom');
      play('explode');
      play('debris');
      addShake(13);
      blast(x, y, f.r, 'barrel');
      // The drum's own shreds: oxide red.
      fxBurst(x, y + 6, 18, 9, ['#6e2418', '#45150e', '#2a0c08'], 3, 44, 0.32);
      break;
    case 'shellpop':
      play('explode');
      addShake(6);
      blast(x, y, f.r, 'pop');
      break;
    case 'lenshit':
      play('glass');
      fxBurst(x, y, 8, 5, [CREAM, '#ffffff', GOLD], 2, 12, 0.2, -f.f);
      fxRing(x, y, 4, 18, CREAM, 200, 2);
      break;
    case 'backfire':
      play('explode');
      play('glass');
      addShake(10);
      blast(x, y, 64, 'backfire');
      fxShout('BACKFIRE', x, y - 60, GOLD, 26);
      break;
    case 'overheat':
      play('hiss');
      play('vent');
      fxBurst(x, y - 70, 14, 5, STEAM, 3, 26, -0.05);
      fxShout('OVERHEATED', x, y - 140, GOLD, 22);
      break;
    case 'hotpuff':
      fxSmoke(x - f.f * 30, y - 110, 1, 0.8, STEAM);
      fxBurst(x, y - 60, 4, 3, ['#ff9a2e', GOLD], 1.6, 14, -0.04);
      break;
    case 'hookdown':
      play('clampcable');
      break;
    case 'hooklatch':
      play('lever');
      play('clank');
      addShake(4);
      fxBurst(x, y - 110, 10, 5, SPARK, 2, 14, 0.2);
      break;
    case 'hooklet':
      play('clampcable');
      break;
    // Dec 10: your hands on a crane hook, and off it.
    case 'swinggrab':
      play('clank');
      fxBurst(x, y, 4, 3, SPARK, 1.4, 10, 0.2);
      break;
    case 'swingoff':
      play('clampcable');
      break;
    case 'swingtop':
      play('ropecreak');
      break;
    case 'hoistcrash':
      play('slamboom');
      play('heavyland');
      addShake(12);
      fxBurst(x, y, 30, 8, ['#9a8e7a', '#6f665a'], 3.4, 30, 0.2);
      fxRing(x, y - 6, 10, 160, CREAM, 360, 5);
      break;
    case 'socketpull':
      play('chainsnap');
      play('pop');
      addShake(3);
      fxBurst(x, y - 14, 18, 6, SPARK, 2.2, 18, 0.22);
      break;
    case 'handup':
      play('clank');
      play('hum');
      break;
    case 'handguard':
      handHit = { y, t: performance.now() };
      shieldBlock(x, y, f.f, 1.5);
      break;
    case 'mechward': {
      // sim.js puts it at (his x - PW toward the shot, his feet - 2 PH); the strike goes on the globe's edge at a height of its own.
      const dy = (Math.random() - 0.5) * SHELL_RY * 1.1;
      const dx = -f.f * SHELL_RX * Math.sqrt(1 - (dy / SHELL_RY) ** 2);
      const cx = x + f.f * PW;
      const cy = y + PH * 2 - SHELL_CY;
      wardHit = { dx, dy, t: performance.now() };
      shieldBlock(cx + dx, cy + dy, f.f, 1.6);
      break;
    }
    case 'meltwarn':
      play('corewhine');
      fxShout('MELTDOWN', x, y - 180, GOLD, 34);
      break;
    case 'meltfire':
      play('beamfire');
      play('furnace');
      addShake(16);
      break;
    case 'meltend':
      play('hiss');
      fxSmoke(x, y - 70, 5, 2, STEAM);
      break;
    case 'melted':
      play('sizzle');
      fxBurst(x, y, 26, 6, FIRE, 3, 26, -0.05);
      fxBurst(x, y, 14, 4, SOOT, 3, 40, -0.03);
      break;
    case 'mendtell':
      play('sizzle');
      break;
    case 'mend':
      play('clank');
      play('hiss');
      fxBurst(x + f.f * 18, y - 66, 20, 5, SPARK, 2, 18, 0.2);
      fxShout('REPAIRED', x, y - 140, CREAM, 22);
      break;
    default:
      return false;
  }
  return true;
}

// ---------- The Angler's hook caught: the tug of war (Dec 9; rules campaign.js mechKit `tugStep`) ----------
// Adrian (later): "good animation of him pulling and me pulling, particles, something to clarify it's a tug of war". The line runs taut
// from your hands to his minigun's muzzle where the hook has bitten, thrumming harder the more he's winning; every yank (his, on the
// haul's back stroke, mech.js; yours, each J that gains) sends a kink down it from that end, flicks fibres off it, and jerks the other
// end. You lean back on it (client.js tilts you about your feet: `tugLean`), harder holding away, a jolt on each tap; dragged, your heels
// plough dust. Over its middle the TUG OF WAR plate in the Tale of the Tape's colours: a black plate, a gray track, YOU at your end and
// WILLIAM at his, the cream marker moving to whoever is winning, gold behind it when it's you; under it what to press. Mine, unseen.
const TUG = { v: null, lean: 0, at: 0, tap: -1e9, waves: [], dust: 0, start: 0 };
const DUST = ['#9a8e7a', '#6f665a'];
const FIBRES = ['#dfe6ee', '#b9c3cf', CREAM];
const ROPE_N = 28;

// His yank (mech.js, the haul's back stroke): a kink from his end, sparks where the hook bites.
export function tugYank([hx, hy], now) {
  TUG.waves.push({ him: true, at: now });
  fxBurst(hx, hy, 6, 3.4, ['#fff1c8', '#ffb83a'], 1.8, 10, 0.15);
}

// Your lean on the line this frame (radians about your feet), and the tug's own frame step: called once a frame by client.js before
// you're drawn (the rope is drawn after, from the same lean).
export function tugLean(tug, x, y, now) {
  const d = tug.d;
  if (TUG.v === null || tug.v > TUG.v + 0.3 || now - TUG.at > 400) Object.assign(TUG, { v: tug.v, lean: 0, waves: [], start: now });
  // A tap that gained: a jolt back, a kink from your end, fibres off your hands.
  if (tug.v > TUG.v + 0.015) {
    TUG.tap = now;
    TUG.waves.push({ him: false, at: now });
    fxBurst(x + d * 4, y - 28, 3, 2.4, FIBRES, 1.4, 12, 0.1, d);
  }
  // Losing ground: heels ploughing toward him.
  if (tug.v < TUG.v - 0.004 && tug.v < 0.5 && now > TUG.dust) {
    TUG.dust = now + 70;
    fxBurst(x - d * 6, y - 1, 3, 2.2, DUST, 2.4, 16, 0.12, -d);
  } else if (tug.a && now > TUG.dust) {
    // Dug in: a little grit off your back heel now and then.
    TUG.dust = now + 260;
    fxBurst(x + d * 6, y - 1, 1, 1.4, DUST, 1.8, 12, 0.12, d);
  }
  TUG.v = tug.v;
  const jolt = Math.max(0, 1 - (now - TUG.tap) / 160);
  const want = tug.v < 0.2 ? 0.06 : 0.14 + 0.12 * tug.a + 0.12 * jolt;
  TUG.lean += (want - TUG.lean) * clamp((now - TUG.at) / 60, 0, 1);
  TUG.at = now;
  return d * TUG.lean;
}

export function drawTug(g, tug, you, hand, now, keycap) {
  const d = tug.d;
  const [hx, hy] = hand;
  const ln = now - TUG.at < 200 ? d * TUG.lean : 0;
  // Your hands, out in front at your chest, carried round as you lean.
  const ax = you.x - d * 10 * Math.cos(ln) + Math.sin(ln) * 26;
  const ay = you.y - 26 * Math.cos(ln) - d * 10 * Math.sin(ln);
  TUG.waves = TUG.waves.filter((w) => now - w.at < 320);
  const amp = 1 + (1 - tug.v) * 2.5;
  const L = Math.hypot(hx - ax, hy - ay) || 1;
  const nx = -(hy - ay) / L;
  const ny = (hx - ax) / L;
  const pts = [];
  for (let k = 0; k <= ROPE_N; k++) {
    const u = k / ROPE_N;
    // Taut, a little sag, thrumming in its middle.
    let off = Math.sin(u * Math.PI) * (2 + Math.sin(now / 18 + u * 3) * amp);
    for (const w of TUG.waves) {
      const s = (now - w.at) / 320;
      const pos = w.him ? 1 - s : s;
      off += (w.him ? 8 : 6) * (1 - s) * Math.exp(-(((u - pos) / 0.07) ** 2)) * (w.him ? -1 : 1);
    }
    pts.push([ax + (hx - ax) * u + nx * off, ay + (hy - ay) * u + ny * off + Math.sin(u * Math.PI) * 3]);
  }
  for (const [c, w] of [[INK, 3.5], ['#dfe6ee', 1.5]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineJoin = 'round';
    g.beginPath();
    pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  }
  // Strained hard (he's winning), it frays: a fibre off its middle now and then.
  if (tug.v < 0.35 && Math.random() < 0.12) {
    const [fx, fy] = pts[Math.floor(ROPE_N * (0.3 + Math.random() * 0.4))];
    fxBurst(fx, fy, 1, 1.6, FIBRES, 1.3, 14, 0.12);
  }
  drawHook(g, { f: -d }, hx, hy, null);
  // The plate. It pops in over its first 0.2 s.
  const pop = clamp((now - TUG.start) / 200, 0, 1);
  const W = 150;
  const H = 10;
  const bx = (you.x + hx) / 2;
  const by = Math.min(you.y - 104, hy - 72);
  g.save();
  g.translate(bx, by);
  g.scale(0.6 + 0.4 * (1 - (1 - pop) ** 3), 0.6 + 0.4 * (1 - (1 - pop) ** 3));
  g.globalAlpha = pop;
  const mark = -(d * W) / 2 + d * W * clamp(tug.v, 0, 1);
  const tapped = Math.max(0, 1 - (now - TUG.tap) / 140);
  g.fillStyle = tapped > 0 ? GOLD : '#2a2a2a';
  g.fillRect(-W / 2 - 6, -H / 2 - 22, W + 12, H + 28);
  g.fillStyle = '#0b0b0b';
  g.fillRect(-W / 2 - 4, -H / 2 - 20, W + 8, H + 24);
  g.textAlign = 'center';
  g.fillStyle = CREAM;
  g.font = 'italic 700 12px Tourney, Sora, sans-serif';
  g.fillText('TUG OF WAR', 0, -H / 2 - 6);
  g.font = '700 8px Sora, sans-serif';
  g.textAlign = d > 0 ? 'right' : 'left';
  g.fillStyle = GOLD;
  g.fillText('YOU', (d * W) / 2, -H / 2 - 6);
  g.textAlign = d > 0 ? 'left' : 'right';
  g.fillStyle = '#e04a3a';
  g.fillText('WILLIAM', (-d * W) / 2, -H / 2 - 6);
  g.fillStyle = '#3a3a3a';
  g.fillRect(-W / 2, -H / 2, W, H);
  g.fillStyle = tug.v >= 0.5 ? GOLD : '#7a7a7a';
  g.fillRect(Math.min(0, mark), -H / 2, Math.abs(mark), H);
  g.fillStyle = '#0b0b0b';
  g.fillRect(-1, -H / 2 - 3, 2, H + 6);
  g.fillStyle = CREAM;
  g.fillRect(mark - 2 + Math.sin(now / 25) * (1 - tug.v), -H / 2 - 5, 4, H + 10);
  const kx = -20;
  keycap(g, kx, 24 + (tug.a ? 1.5 : 0), d > 0 ? '→' : '←');
  keycap(g, 20, 24 + tapped * 2.5, 'J');
  g.font = '700 9px Sora, sans-serif';
  g.textAlign = 'center';
  g.fillStyle = CREAM;
  g.fillText('HOLD', kx, 46);
  g.fillText('TAP', 20, 46);
  g.restore();
}
