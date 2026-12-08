// Mech William's new kit, drawn (Dec 7). The rules are sim.js (shells, rockets, vent, disc, charge, Two) and campaign.js `mechKit`; this
// only shows them: every warning's mark (cream with an ink edge, exactly the hit area, docs/boss-kits.md rule 4), the shells and rockets
// in flight, the steam ring, the charge's chevrons and steam, the disc's reach and its swing, the scanner mast, and every impact's five
// beats (wind-up, release, travel, impact, aftermath) through the shared particles, shake and sounds. Adrian's: the moves. Mine, unseen:
// every look, timing of a look, colour and sound here.
import { play } from './audio.js';
import { addShake, fxBurst, fxEffect, fxRing, fxShout, fxSmoke } from './fx.js';
import { DISC_HIGH, DISC_REACH, MECH_GUN_Y, ROCKET_DIVE, ROCKET_R, ROCKET_UP, SHELL_R, SHELL_STEPS, shellAt } from './sim.js';
import { MECH_TIMES } from './campaign.js';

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
  // Shells: the ring where each lands, its whole flight.
  for (const sh of mc.shells ?? []) floorMark(g, sh.tx, sh.ty, SHELL_R, (sh.t + mix) / SHELL_STEPS, now);
  // Rockets: nothing on the ground until one locks; then a red crosshair where you were.
  for (const r of mc.rockets ?? []) {
    if (r.tx === null) continue;
    const u = (r.t - ROCKET_UP + mix) / ROCKET_DIVE;
    floorMark(g, r.tx, r.ty, ROCKET_R, u, now, true);
    g.strokeStyle = RED;
    g.lineWidth = 2;
    for (const [dx, dy] of [[-1, 0], [1, 0]]) {
      g.beginPath();
      g.moveTo(r.tx + dx * (ROCKET_R + 4), r.ty + dy);
      g.lineTo(r.tx + dx * (ROCKET_R + 16), r.ty + dy);
      g.stroke();
    }
  }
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
  for (const sh of mc.shells ?? []) {
    const u = clamp((sh.t + mix) / SHELL_STEPS, 0, 1);
    // A trail of soot puffs back along its arc, then the shell: black iron, a brass band, its fuse spitting.
    for (let k = 1; k <= 6; k++) {
      const [px, py] = shellAt(sh, Math.max(0, u - k * 0.035));
      g.globalAlpha = 0.35 * (1 - k / 7);
      g.fillStyle = SOOT[k % 2];
      g.beginPath();
      g.arc(px, py, 4 + k * 1.4, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    const [x, y] = shellAt(sh, u);
    g.fillStyle = INK;
    g.beginPath();
    g.arc(x, y, 8.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#3a3c40';
    g.beginPath();
    g.arc(x, y, 7, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#c8a050';
    g.fillRect(x - 7, y - 1.2, 14, 2.4);
    g.fillStyle = 'rgba(255,255,255,.35)';
    g.beginPath();
    g.arc(x - 2.4, y - 2.6, 2, 0, Math.PI * 2);
    g.fill();
    if (Math.floor(now / 50) % 2) {
      g.fillStyle = '#fff1c8';
      g.fillRect(x - 1, y - 11, 2.4, 2.4);
    }
  }
  for (const r of mc.rockets ?? []) {
    const up = r.t < ROCKET_UP;
    // Heading: straight up while it climbs, then down its line at the mark.
    const a = up ? -Math.PI / 2 : Math.atan2(r.ty - r.y, r.tx - r.x);
    rocket(g, r.x, r.y, a, now);
  }
  // Steam Vent: a ring of steam on its way out, thin, never a cloud.
  const v = mc.vent;
  if (v) {
    const u = v.r / 430;
    g.save();
    for (const [w, al] of [[16, 0.1], [7, 0.22], [2.5, 0.5]]) {
      g.globalAlpha = al * (1 - u * 0.7);
      g.strokeStyle = '#f0ece4';
      g.lineWidth = w;
      g.beginPath();
      g.ellipse(v.x, v.y, v.r, v.r * 0.82, 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  }
  // The scanner mast: up out of his back, a red lamp on top; each flash a red ping out across the bay.
  if (boss && mc.sc >= 0) {
    const u = clamp(mc.sc / T.scanUp, 0, 1);
    const bx = boss.x - boss.f * 22;
    const top = boss.y - 108 - 70 * u;
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(bx, boss.y - 96);
    g.lineTo(bx, top);
    g.stroke();
    g.strokeStyle = '#6c727b';
    g.lineWidth = 2.6;
    g.stroke();
    g.fillStyle = INK;
    g.beginPath();
    g.arc(bx, top, 6.5, 0, Math.PI * 2);
    g.fill();
    const on = u >= 1 && Math.floor(now / 140) % 2 === 0;
    g.fillStyle = on ? '#ff4a3a' : '#5a1a14';
    g.beginPath();
    g.arc(bx, top, 4.5, 0, Math.PI * 2);
    g.fill();
    // A lens that turns: a short beam sweeping round.
    if (u >= 1) {
      const a = now / 300;
      g.globalAlpha = 0.5;
      g.strokeStyle = '#ff4a3a';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(bx, top);
      g.lineTo(bx + Math.cos(a) * 40, top + Math.sin(a) * 12);
      g.stroke();
      g.globalAlpha = 1;
    }
  }
}
// A rocket: an iron body, gold nose, fins, a flame out of its tail and a short smoke trail.
function rocket(g, x, y, a, now) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  // Trail.
  for (let k = 1; k < 6; k++) {
    g.globalAlpha = 0.3 * (1 - k / 6);
    g.fillStyle = SOOT[k % 2];
    g.beginPath();
    g.arc(-12 - k * 7, 0, 3 + k * 1.3, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  const fl = 8 + Math.sin(now / 25) * 3;
  g.fillStyle = '#ff9a2e';
  g.beginPath();
  g.moveTo(-10, -3);
  g.lineTo(-10 - fl, 0);
  g.lineTo(-10, 3);
  g.fill();
  g.fillStyle = '#fff1c8';
  g.beginPath();
  g.moveTo(-10, -1.6);
  g.lineTo(-10 - fl * 0.55, 0);
  g.lineTo(-10, 1.6);
  g.fill();
  g.fillStyle = INK;
  g.fillRect(-11, -4.4, 20, 8.8);
  g.fillStyle = '#5a5e66';
  g.fillRect(-10, -3.2, 18, 6.4);
  g.fillStyle = 'rgba(255,255,255,.25)';
  g.fillRect(-10, -3.2, 18, 1.4);
  g.fillStyle = '#c8a050';
  g.beginPath();
  g.moveTo(8, -3.2);
  g.lineTo(14, 0);
  g.lineTo(8, 3.2);
  g.fill();
  g.fillStyle = INK;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(-10, s * 3);
    g.lineTo(-14, s * 7);
    g.lineTo(-6, s * 3);
    g.fill();
  }
  g.restore();
}

// ---------- The effects of each event: sound, particles, shake ----------
const KINDS = new Set(['mortar', 'shellboom', 'rocketup', 'rocketlock', 'rocketboom', 'vent', 'ventup', 'venthit', 'chargeup', 'chargego', 'chargecrash', 'chargehit', 'discup', 'discswing', 'dischit', 'spinup', 'spinburst', 'hatch', 'plug', 'twowake', 'twoshot', 'scanup', 'scanflash', 'scanned', 'scandown', 'hookcatch', 'netrip', 'trapcrush', 'swat', 'wallsmash', 'baycrack', 'baybreak', 'gasboom', 'jetup', 'jetland']);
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
      play(f.k === 'rocketboom' ? 'rocketboom' : 'shellboom');
      addShake(f.k === 'rocketboom' ? 8 : 7);
      fxBurst(x, y - 10, 26, 8, FIRE, 4, 26, 0.18);
      fxBurst(x, y - 4, 14, 6, SOOT, 3.6, 34, 0.2);
      fxRing(x, y - 6, 8, f.r ?? SHELL_R, CREAM, 300, 4);
      fxSmoke(x, y - 14, 5, 1.6, SOOT);
      break;
    case 'rocketup':
      play('rocketgo');
      fxBurst(x, y, 10, 4, FIRE, 2.4, 14, 0.05);
      fxSmoke(x, y, 3, 1, SOOT);
      break;
    case 'rocketlock':
      play('lockbeep');
      fxRing(x, y - 4, ROCKET_R * 1.8, ROCKET_R, RED, 260, 3);
      break;
    case 'ventup':
      play('hiss');
      fxBurst(x, y - 60, 8, 3, STEAM, 3, 20, -0.04);
      break;
    case 'vent':
      play('ventblast');
      addShake(5);
      fxSmoke(x, y, 6, 3, STEAM);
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
      break;
    case 'scanflash':
      play('scanbeep');
      fxRing(x - f.f * 22, y - 178, 10, 900, '#ff4a3a', 900, 3);
      break;
    case 'scanned':
      fxRing(x, y, 40, 6, '#ff4a3a', 400, 3);
      fxShout('FOUND', x, y - 30, '#ff4a3a', 18);
      break;
    case 'hookcatch':
      play('clank');
      addShake(5);
      fxBurst(x, y, 14, 6, SPARK, 2.4, 16, 0.12, -f.f);
      break;
    case 'netrip':
      play('netrip');
      addShake(4);
      fxBurst(x, y - 60, 26, 7, ['#e8dcb8', '#c8b890', '#9a8a68'], 3, 30, 0.18);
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
      addShake(9);
      fxBurst(x, y - 20, 40, 11, FIRE, 4.4, 34, 0.12);
      fxBurst(x, y - 10, 16, 8, IRON, 3, 40, 0.3);
      fxRing(x, y - 20, 10, 110, CREAM, 380, 6);
      fxSmoke(x, y - 30, 6, 2, SOOT);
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
