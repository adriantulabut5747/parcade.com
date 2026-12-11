// Mech William's working parts, drawn live on his baked frame (Dec 9, Adrian: "when he casts skills nothing changes"; the grinder
// transforms into the beam, the mortars and rockets come out, the minigun, the scanner; "animating all", epic). His own body stays
// (mechbody.js); what moves for each move is here. Each part eases toward where his move wants it (`want`) on its own spring, so a move
// cut short folds back the same way it came out. In his frame: feet at 0,0, facing right (mech.js has already turned it). Everything
// (looks, timings, shapes) mine, unseen.
import { INK, outlined as inked } from './heroes.js';
// Dec 9: his parts carry the bay's thin dark edge like his painted body, not the heroes' thick ink.
const outlined = (g, fill, path, w = 2.5) => inked(g, fill, path, Math.min(1.3, w * 0.55));
import { MECH_TIMES } from './campaign.js';

const T = MECH_TIMES;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (u) => u * u * (3 - 2 * u);
const IRON = ['#c4c6c9', '#94989d', '#686c72', '#3e4146'];
const DARK = ['#8e9297', '#686b70', '#46494e', '#242629'];
const BRASS = ['#f0d28a', '#c09040', '#7a5620'];
const HOT = ['#fffbe8', '#ffe28a', '#ffb83a', '#e0661a'];

// ---------- Their state ----------
// k: where each part is (0 stowed, 1 out); kick: when it last fired (ms).
const S = { at: 0, beam: 0, fold: 0, glow: 0, heat: 0, mortar: 0, pods: 0, mast: 0, gun: 0, gunHeat: 0, ram: 0, vent: 0, kick: {} };
export function resetParts() {
  Object.assign(S, { at: 0, beam: 0, fold: 0, glow: 0, heat: 0, mortar: 0, pods: 0, mast: 0, gun: 0, gunHeat: 0, ram: 0, vent: 0, kick: {} });
}
// A kick from his events (mech.js mechTrigger): the recoil and flash of what just fired.
export const partKick = (k, now) => (S.kick[k] = now);
const since = (k, now) => now - (S.kick[k] ?? -1e9);
const spring = (v, want, rate, dt) => v + (want - v) * (1 - Math.exp(-rate * dt));
// Every frame, before his parts are drawn: what his move wants out, and how far into it (steps).
export function stepParts(mc, now) {
  const dt = S.at ? Math.min(0.05, (now - S.at) / 1000) : 0;
  S.at = now;
  const mv = mc?.mv ?? '';
  const t = mc?.mt ?? 0;
  const firing = mv === 'beam' && t >= T.charge;
  // The beam: the disc's blades fold in, then the barrel runs out; held through the shot and the vent; then back.
  const beamWant = mv === 'beam' && t >= 6 ? 1 : 0;
  S.fold = spring(S.fold, mv === 'beam' ? 1 : 0, mv === 'beam' ? 9 : 5, dt);
  S.beam = spring(S.beam, beamWant, beamWant ? 6 : 4, dt);
  // The charge's glow at the lens, up over the charge, white through the shot.
  const chargeU = mv === 'beam' ? clamp((t - 14) / (T.charge - 14), 0, 1) : 0;
  S.glow = spring(S.glow, firing ? 1 : chargeU, 12, dt);
  S.heat = spring(S.heat, firing ? 1 : 0, firing ? 3 : 0.7, dt);
  S.mortar = spring(S.mortar, mv === 'mortar' && mc.sub !== 'unplant' ? 1 : 0, 6, dt);
  S.pods = spring(S.pods, mv === 'rockets' && mc.sub !== 'unplant' ? 1 : 0, 6, dt);
  S.mast = spring(S.mast, mc?.sc >= 0 ? 1 : 0, mc?.sc >= 0 ? 3.2 : 4, dt);
  const gunning = mc?.bu > 0 || mv === 'spin';
  S.gun = spring(S.gun, gunning ? 1 : 0, gunning ? 10 : 3, dt);
  S.gunHeat = spring(S.gunHeat, (mc?.bu > 0 || (mv === 'spin' && t >= T.spinUp)) ? 1 : 0, gunning ? 0.9 : 0.5, dt);
  S.ram = spring(S.ram, mv === 'charge' && !(t >= T.chargeUp && !(mc?.jt > 0)) ? 1 : mv === 'charge' && mc?.jt > 0 ? 1 : 0, 8, dt);
  S.vent = spring(S.vent, mv === 'vent' || mv === 'magnet' || mv === 'hot' || (mv === 'melt' && (mc.sub === 'warn' || mc.sub === 'fire')) ? 1 : 0, 7, dt);
  return { fired: mc?.fr ?? 0, mv, t };
}
export const partState = () => S;

// ---------- Behind his body: the back's batteries and the scanner mast ----------
// at(x, y): a point of his frame where the pose has it (mechbody.js partAt).
export function drawBackParts(g, at, mc, now) {
  // The mortar battery: two hatch doors swing apart on his upper back, three tubes rise out of it leaning back; each shot kicks a tube
  // down and flashes its mouth.
  const m = ease(clamp(S.mortar, 0, 1));
  if (m > 0.01) {
    const [hx, hy] = at(-24, -126);
    g.save();
    g.translate(hx, hy);
    g.rotate(-0.32);
    const kick = clamp(1 - since('mortar', now) / 180, 0, 1);
    for (let k = 0; k < 3; k++) {
      const x = -10 + k * 10;
      const len = 46 * m * (k === 1 ? 1.12 : 1) - (k === ((mc?.fr ?? 0) + 2) % 3 ? kick * 8 : 0);
      outlined(g, k === 1 ? DARK[0] : DARK[1], () => g.roundRect(x - 4.6, -len, 9.2, len + 6, 2), 2);
      g.fillStyle = 'rgba(255,240,214,.22)';
      g.fillRect(x - 3.2, -len, 1.4, len);
      // Its banded mouth.
      outlined(g, IRON[2], () => g.roundRect(x - 5.8, -len - 3, 11.6, 5, 1.5), 1.6);
      g.fillStyle = '#060607';
      g.beginPath();
      g.ellipse(x, -len - 0.5, 3.6, 1.3, 0, 0, TAU);
      g.fill();
      if (kick > 0.3 && k === ((mc?.fr ?? 0) + 2) % 3) {
        g.fillStyle = `rgba(255,214,120,${kick})`;
        g.beginPath();
        g.ellipse(x, -len - 6, 7 * kick, 5 * kick, 0, 0, TAU);
        g.fill();
      }
    }
    // The hatch doors, swung out either side.
    for (const s of [-1, 1]) {
      g.save();
      g.translate(s * 15, 4);
      g.rotate(s * 1.25 * m);
      outlined(g, IRON[1], () => g.roundRect(s > 0 ? -2 : -12, -3, 14, 5, 1.5), 1.8);
      g.restore();
    }
    g.restore();
  }
  // The scanner mast: three sections telescoping up out of his back, a dish turning on top, its red lamp.
  const u = clamp(S.mast, 0, 1);
  if (u > 0.01) {
    const [bx, by] = at(-30, -112);
    const e1 = ease(clamp(u * 3, 0, 1));
    const e2 = ease(clamp(u * 3 - 1, 0, 1));
    const e3 = ease(clamp(u * 3 - 2, 0, 1));
    const top = by - 8 - 26 * e1 - 22 * e2 - 18 * e3;
    for (const [w, y0, y1, c] of [[7, by, by - 8 - 26 * e1, DARK[1]], [5, by - 8 - 26 * e1 + 4, by - 8 - 26 * e1 - 22 * e2, IRON[2]], [3.4, by - 8 - 26 * e1 - 22 * e2 + 4, top, IRON[1]]]) {
      if (y0 - y1 < 1) continue;
      outlined(g, c, () => g.rect(bx - w / 2, y1, w, y0 - y1), 1.6);
      g.fillStyle = 'rgba(255,240,214,.25)';
      g.fillRect(bx - w / 2 + 0.6, y1, 1, y0 - y1);
    }
    if (e3 > 0.05) {
      // The dish: a shallow bowl turning on its post (wide, then edge on), a horn in the middle.
      const turn = Math.cos(now / 260);
      g.save();
      g.translate(bx, top - 4);
      g.scale(Math.max(0.15, Math.abs(turn)) * e3, e3);
      outlined(g, turn > 0 ? IRON[1] : DARK[1], () => {
        g.moveTo(-13, -3);
        g.quadraticCurveTo(0, 9, 13, -3);
        g.lineTo(11, -1);
        g.quadraticCurveTo(0, 5, -11, -1);
        g.closePath();
      }, 1.6);
      g.restore();
      const blink = Math.floor(now / (mc?.lt ? 90 : 220)) % 2 === 0;
      outlined(g, blink ? '#ff4a3a' : '#5a1a14', () => g.arc(bx, top - 9 * e3, 2.8, 0, TAU), 1.4);
    }
    // Where the sweep comes from (mech.js drawScanGlow), and how far up it is.
    return [bx, top - 4, e3];
  }
  return null;
}

// ---------- On his shoulders: the rocket pods ----------
// Two boxes hinged at their back edge, lying flat on his shoulders; they swing up and forward, their lids drop, two rockets in each;
// each one gone as it leaves (fired: how many have).
export function drawPods(g, at, fired, now) {
  const p = ease(clamp(S.pods, 0, 1));
  if (p < 0.01) return;
  const kick = clamp(1 - since('rocketup', now) / 160, 0, 1);
  [[-46, -126, 0], [-30, -130, 2]].forEach(([x, y, first]) => {
    const [px, py] = at(x, y);
    g.save();
    // Lifted clear of his back on their arms as they open, a size up from stowed.
    g.translate(px, py - 12 * p);
    g.scale(1.1 + 0.3 * p, 1.1 + 0.3 * p);
    g.rotate(-1.05 * p - (kick > 0 && (fired === first + 1 || fired === first + 2) ? 0.08 * kick : 0));
    outlined(g, DARK[0], () => g.roundRect(-4, -14, 24, 14, 2.5), 2.2);
    g.fillStyle = 'rgba(255,240,214,.22)';
    g.fillRect(-3, -14, 22, 1.4);
    // Hazard band down its side.
    g.save();
    g.beginPath();
    g.rect(-4, -5, 24, 4);
    g.clip();
    g.fillStyle = '#7a6130';
    g.fillRect(-4, -5, 24, 4);
    g.fillStyle = 'rgba(22,20,18,.85)';
    for (let k = -2; k < 8; k++) {
      g.beginPath();
      g.moveTo(k * 5, -5);
      g.lineTo(k * 5 + 2.4, -5);
      g.lineTo(k * 5 - 1.6, -1);
      g.lineTo(k * 5 - 4, -1);
      g.closePath();
      g.fill();
    }
    g.restore();
    // Its front: two tube mouths, a gold nose in each still loaded.
    for (let k = 0; k < 2; k++) {
      const ty = -10.5 + k * 0;
      const tx = 22;
      const cy = -11 + k * 6;
      outlined(g, '#08080a', () => g.ellipse(tx - 1, cy + 3, 2.4, 3.6, 0, 0, TAU), 1.2);
      if (fired <= first + k) {
        g.fillStyle = BRASS[0];
        g.beginPath();
        g.moveTo(tx - 2, cy + 0.6);
        g.lineTo(tx + 3, cy + 3);
        g.lineTo(tx - 2, cy + 5.4);
        g.closePath();
        g.fill();
      }
      void ty;
    }
    // The lid, dropped open under it.
    g.save();
    g.translate(20, 0);
    g.rotate(1.4 * p);
    outlined(g, IRON[2], () => g.roundRect(0, -1.5, 3.5, 14, 1), 1.4);
    g.restore();
    g.restore();
  });
}

// ---------- The grinder arm: the disc, or the beam cannon it turns into ----------
// hx, hy: the arm's hub; a: the beam's angle while it fires (0 level); disc(k): stamps the disc (mech.js). Returns the muzzle's point
// (frame) while the barrel's out, for the beam to come out of.
export function drawArmWeapon(g, hx, hy, a, now, disc, fast) {
  const fold = clamp(S.fold, 0, 1);
  const b = ease(clamp(S.beam, 0, 1));
  g.save();
  g.translate(hx, hy);
  // The disc: spinning down and closing (its blades folding back into the hub) as the barrel runs out.
  const ds = 1 - 0.62 * ease(fold);
  if (ds > 0.4) {
    g.save();
    g.rotate(now / (fast ? 18 : 260 + fold * 900));
    g.scale(ds, ds);
    disc(fast ? 1 : 0);
    g.restore();
  } else {
    outlined(g, IRON[2], () => g.arc(0, 0, 7, 0, TAU), 1.8);
  }
  let muzzle = null;
  if (b > 0.02) {
    g.rotate(a);
    const kick = clamp(1 - since('beamfire', now) / 140, 0, 1) * 5;
    const L = 46 * b - kick;
    // The barrel: a heavy housing out of the hub, a thinner tube on it, three coils round it lighting in turn as it charges, a lens.
    outlined(g, DARK[0], () => g.roundRect(-4, -8, 22 * b + 6, 16, 4), 2.2);
    outlined(g, IRON[1], () => g.roundRect(10 * b, -5.5, L - 10 * b + 4, 11, 3), 2);
    g.fillStyle = 'rgba(255,240,214,.3)';
    g.fillRect(10 * b, -5, L - 10 * b + 2, 1.4);
    const glowU = clamp(S.glow, 0, 1);
    for (let k = 0; k < 3; k++) {
      const cx = 16 * b + k * 9 * b;
      const on = clamp(glowU * 3 - k, 0, 1);
      outlined(g, on > 0.05 ? `rgb(${Math.round(120 + 135 * on)},${Math.round(70 + 150 * on)},${Math.round(30 + 120 * on)})` : DARK[2], () => g.roundRect(cx - 2.2, -7.5, 4.4, 15, 1.5), 1.4);
    }
    // Cooling fins flicking out of the housing's top and bottom.
    for (const s of [-1, 1]) {
      g.save();
      g.translate(4, s * 7);
      g.rotate(s * 0.9 * b);
      outlined(g, IRON[2], () => g.roundRect(-2, s > 0 ? 0 : -9, 4, 9, 1), 1.4);
      g.restore();
    }
    // The heat in the tube after a shot: orange from the lens back.
    if (S.heat > 0.03) {
      g.globalAlpha = S.heat * 0.8;
      g.fillStyle = HOT[3];
      g.fillRect(L * 0.5, -4.5, L * 0.5, 9);
      g.fillStyle = HOT[2];
      g.fillRect(L * 0.75, -3, L * 0.25, 6);
      g.globalAlpha = 1;
    }
    // The lens: a ring at the tip, white-hot as the charge fills.
    outlined(g, INK, () => g.arc(L + 3, 0, 6.5, 0, TAU), 2);
    g.fillStyle = glowU > 0.02 ? `rgba(255,${Math.round(200 + 55 * glowU)},${Math.round(120 + 135 * glowU)},${0.35 + 0.65 * glowU})` : '#2a1a10';
    g.beginPath();
    g.arc(L + 3, 0, 4.6, 0, TAU);
    g.fill();
    muzzle = [L + 9, 0];
  }
  g.restore();
  if (!muzzle) return null;
  // Back out of the turned, translated space: the muzzle in the frame.
  return [hx + Math.cos(a) * muzzle[0], hy + Math.sin(a) * muzzle[0]];
}

// ---------- The Charge's ram: a wedge plate drops over the cockpit and the chest ----------
export function drawRam(g, at) {
  const r = ease(clamp(S.ram, 0, 1));
  if (r < 0.02) return;
  const [x, y] = at(52, -96);
  g.save();
  g.translate(x, y - (1 - r) * 30);
  g.globalAlpha = Math.min(1, r * 2);
  outlined(g, IRON[1], () => {
    g.moveTo(-10, -30);
    g.lineTo(6, -26);
    g.lineTo(20, 4);
    g.lineTo(6, 36);
    g.lineTo(-10, 40);
    g.closePath();
  }, 2.6);
  g.fillStyle = 'rgba(255,240,214,.35)';
  g.beginPath();
  g.moveTo(-8, -28);
  g.lineTo(5, -25);
  g.lineTo(17, 2);
  g.lineTo(14, 2);
  g.lineTo(3, -22);
  g.lineTo(-8, -25);
  g.closePath();
  g.fill();
  for (const yy of [-18, -4, 10, 24]) {
    g.fillStyle = 'rgba(0,0,0,.5)';
    g.beginPath();
    g.arc(-2, yy + 0.6, 1.6, 0, TAU);
    g.fill();
    g.fillStyle = '#d0d4d8';
    g.beginPath();
    g.arc(-2.4, yy, 1.2, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
  g.restore();
}

// ---------- The vent: the chest's louvres open, glowing ----------
export function drawVents(g, at, now) {
  const v = ease(clamp(S.vent, 0, 1));
  if (v < 0.03) return;
  const [x, y] = at(-8, -86);
  g.save();
  g.translate(x, y);
  for (let k = 0; k < 4; k++) {
    const yy = k * 6;
    g.fillStyle = `rgba(255,${150 + Math.round(60 * Math.sin(now / 90 + k))},60,${0.75 * v})`;
    g.fillRect(-12, yy, 24, 3 * v);
    g.fillStyle = DARK[1];
    g.save();
    g.translate(-12, yy);
    g.rotate(-0.7 * v);
    g.fillRect(0, -1, 24, 2.2);
    g.restore();
  }
  g.restore();
}
