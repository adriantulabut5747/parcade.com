// William's shield (Area 2's, climb.js `drawShield`; Area 4's, raid.js), as one drawer any film can plant: the puck lands, three claws
// bite, the shell opens on its gold core, the mast goes up in four, the ribs swing up into the lens's line, the rim is drawn and the
// lens fills with hex cells; a pulse when it's whole; a round off it lights a ring of cells. Ported from raid.js's (Nov 22) with the
// lens able to face either way. raid.js keeps its own copy (shortcut: two copies; point raid.js here next time it's touched).
import { INK, ink } from './paint.js';
import { TAU, clamp01, ease, glow, line, mix, oval, span } from './film.js';
import { domeX } from './sim.js';

const PI = Math.PI;
const backOut = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
const addGlow = (g, rgb, x, y, r, a, ry = r) => {
  g.globalCompositeOperation = 'lighter';
  glow(g, rgb, x, y, r, a, ry);
  g.globalCompositeOperation = 'source-over';
};
// How long it takes from the puck landing to whole.
export const SHIELD_OPEN = 1400;

// The puck itself, at (x, y), turned `flip` in the air; lights, shell and core 0-1.
export function drawPuck(g, x, y, flip, lights = 0, shell = 0, core = 0, clock = 0) {
  const c = Math.cos(flip);
  const th = 1.6;
  g.save();
  g.translate(x, y);
  ink(g, '#6a5230', () => g.ellipse(0, th / 2, 7.4, Math.max(0.6, Math.abs(c) * 2.8) + th * Math.abs(Math.sin(flip)), 0, 0, TAU), 0.9);
  ink(g, '#b08a4a', () => g.ellipse(0, 0, 7.4, Math.max(0.5, Math.abs(c) * 2.8), 0, 0, TAU), 0.8);
  g.fillStyle = '#3a2a16';
  g.fillRect(-6.4, -0.3, 12.8, 0.6);
  for (const dx of [-5, -2.5, 2.5, 5]) oval(g, '#e8c878', dx, -Math.abs(c) * 1.2, 0.35, 0.3);
  for (let k = 0; k < 3; k++) {
    const on = lights > k / 3 + 0.05;
    const lx = -4 + k * 4;
    oval(g, on ? '#fff0c0' : '#4a3a20', lx, 1.2, 0.8, 0.5);
    if (on) addGlow(g, '255,226,150', lx, 1.2, 4, 0.6 + 0.3 * Math.sin(clock / 90 + k));
  }
  if (shell > 0) {
    addGlow(g, '255,214,140', 0, -2, 6 + core * 10, 0.5 + 0.5 * core);
    oval(g, '#fff4d0', 0, -1.6, 1.6 + core, 1.1 + core * 0.6);
    for (const d of [-1, 1]) {
      g.save();
      g.translate(d * 6.6, -0.6);
      g.rotate(-d * shell * 1.9);
      ink(g, '#b08a4a', () => g.ellipse(-d * 3.4, 0, 3.4, 1.4, 0, PI, TAU), 0.7);
      g.restore();
    }
  }
  g.restore();
}

// How far the lens bulges out of the mast for a shield h tall (Dec 9 revamp, Adrian: "so tiny ... weird": it was a 15 px sliver,
// now a full dome about 0.38 of its height).
export const bulgeOf = (h) => h * 0.38;

// The shield planted at x on floor line z, h tall, its lens facing `face` (1 right, -1 left). tl: ms since the puck landed. fold 0-1:
// folding back down. hit: [x, y] in the world where the last round struck, ping 1 → 0 after it. bulge: how far the dome stands out.
// Dec 9 revamp: a full gold dome of hex cells (not a thin crescent; sim.js domeX its outline): a floor emitter, a thick mast with a lit cap, three struts,
// a bright double rim with a halo, an inner rim for depth, a sheen running up it. A round on it: the whole dome flashes, it gives a
// little, the cells ripple out from the strike.
export function drawShield(g, { x, z, h = 70, face = 1, tl, fold = 0, hit = null, ping = 0, clock = 0, bulge = bulgeOf(h) }) {
  if (tl < 0) return;
  g.save();
  g.translate(x, 0);
  g.scale(face, 1);
  const Z = z;
  const B = bulge * (1 - 0.07 * ping * (1 + Math.sin(clock / 18)) * 0.5) * (1 - 0.6 * fold);
  const lensX = (y) => B * domeX((Z - y) / h);
  const backX = (y) => -B * 0.12 * domeX((Z - y) / h);
  const H = hit ? [(hit[0] - x) * face, hit[1]] : null;
  const s = h / 70;
  if (tl < 500) for (let k = 0; k < 5; k++) glow(g, '220,226,240', 10 + k * 4 - tl * 0.01, Z - 2 - tl * 0.008 * (k % 3), 4 + tl * 0.012, 0.3 * (1 - tl / 500));
  const lights = clamp01((tl - 80) / 180) * (1 - fold);
  const claws = ease(span(tl, 220, 340)) * (1 - fold);
  const shell = ease(span(tl, 360, 640)) * (1 - fold);
  const core = 0.5 + 0.5 * Math.sin(clock / 120);
  const rim = clamp01((tl - 1000) / 250) * (1 - fold);
  const fill = clamp01((tl - 1100) / 300) * (1 - fold);
  // The emitter's light on the floor under the dome, there from the shell opening.
  if (shell > 0) addGlow(g, '255,214,140', B * 0.45, Z, B * 0.9 + 8, (0.35 + 0.35 * fill + 0.4 * ping) * shell, 4 * s);
  for (const d of [-1, 0, 1]) {
    if (!claws) break;
    const tip = [d * (7 + claws * 6) * s, Z + 0.2];
    line(g, INK, 2.6, [[d * 4, Z - 1.6], [d * (5 + claws * 4) * s, Z - 1.6], tip]);
    line(g, '#8a6a3a', 1.3, [[d * 4, Z - 1.6], [d * (5 + claws * 4) * s, Z - 1.6], tip]);
    if (tl > 340 && tl < 460) addGlow(g, '255,220,150', tip[0], tip[1], 6, 1 - (tl - 340) / 120);
  }
  // The mast: four sections, each sliding up with a little overshoot and locking with a flash.
  const SEG = h / 4;
  let top = Z - 3;
  let mastUp = 0;
  for (let k = 0; k < 4; k++) {
    const m = backOut(span(tl, 420 + k * 90, 420 + (k + 1) * 90)) * (1 - fold);
    if (m <= 0) break;
    const y0 = top;
    top -= SEG * m;
    mastUp = k + m;
    const w = (5 - k * 0.8) * Math.max(1, s * 0.8);
    ink(g, k % 2 ? '#7a5e36' : '#6a5230', () => g.rect(-w / 2, top, w, y0 - top + 0.6), 0.9);
    g.fillStyle = '#c9a24a';
    g.fillRect(-w / 2 + 0.8, top + 1, 0.9, y0 - top - 1.4);
    const lock = 420 + (k + 1) * 90;
    if (tl > lock && tl < lock + 120) {
      addGlow(g, '255,236,190', 0, top, 9, 1 - (tl - lock) / 120);
      g.fillStyle = '#fff4d0';
      g.fillRect(-4, top - 0.5, 8, 1);
    }
  }
  // The cap on the mast: a lit emitter once the mast is all the way up.
  if (mastUp >= 4) {
    const cy = top - 1;
    ink(g, '#6a5230', () => g.roundRect(-4 * s, cy - 2.4 * s, 8 * s, 4.4 * s, 1.5), 0.9);
    oval(g, '#fff4d0', 0, cy - 0.2, 1.6 * s, 1.1 * s);
    addGlow(g, '255,226,150', 0, cy, 9 * s, 0.5 + 0.3 * core + 0.6 * ping);
  }
  const n = 28;
  const lens = [];
  for (let k = 0; k <= n; k++) {
    const y = Z - (k / n) * h;
    lens.push([lensX(y), y]);
  }
  const domePath = () => {
    g.beginPath();
    lens.forEach(([lx, y], k) => (k ? g.lineTo(lx, y) : g.moveTo(lx, y)));
    for (let k = n; k >= 0; k--) g.lineTo(backX(lens[k][1]), lens[k][1]);
    g.closePath();
  };
  if (fill > 0) {
    g.save();
    domePath();
    g.globalAlpha = Math.min(1, fill * 1.2);
    g.fillStyle = `rgba(255,222,150,${(0.26 + 0.3 * ping).toFixed(2)})`;
    g.fill();
    g.clip();
    // A brighter band just inside the lens: the glass seen edge on is thickest there.
    g.beginPath();
    lens.forEach(([lx, y], k) => (k ? g.lineTo(lx, y) : g.moveTo(lx, y)));
    for (let k = n; k >= 0; k--) g.lineTo(lens[k][0] * 0.72, lens[k][1]);
    g.closePath();
    g.fillStyle = `rgba(255,236,190,${(0.16 + 0.25 * ping).toFixed(2)})`;
    g.fill();
    const lit = Z - h * fill;
    const r = Math.max(3.4, h / 19);
    const dx = r * 1.74;
    const dy = r * 1.5;
    const rows = Math.ceil(h / dy) + 1;
    const cols = Math.ceil(B / dx) + 2;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const cx = -dx + col * dx + (row % 2) * (dx / 2);
        const cy = Z - 2 - row * dy;
        if (cy < lit || cx > lensX(cy) + r) continue;
        const fresh = clamp01(1 - (cy - lit) / 14);
        // The ripple: a bright ring of cells running out from the strike.
        const d = H ? Math.hypot(cx - H[0], cy - H[1]) : 99;
        const front = (1 - ping) * h * 0.9;
        const near = ping > 0 && H ? (clamp01(1 - Math.abs(d - front) / (r * 2.2)) * 0.9 + clamp01(1 - d / (r * 3))) * ping : 0;
        const pulse = 0.4 + 0.14 * Math.sin(clock / 260 + row * 0.7 + col) + fresh * 0.6 + near;
        g.strokeStyle = `rgba(255,238,196,${Math.min(1, pulse).toFixed(2)})`;
        g.lineWidth = 0.7 + fresh * 0.6 + near * 1.4;
        g.beginPath();
        for (let q = 0; q < 6; q++) {
          const a = (q / 6) * TAU + PI / 6;
          g.lineTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92);
        }
        g.closePath();
        g.stroke();
        if (near > 0.5) {
          g.fillStyle = `rgba(255,248,224,${(0.35 * near).toFixed(2)})`;
          g.fill();
        }
      }
    }
    if (fill < 1) {
      g.fillStyle = 'rgba(255,250,230,.7)';
      g.fillRect(-10, lit - 1.2, B + 20, 2.4);
    }
    // The sheen: a slanted band of light running up the dome.
    const sh = ((clock / 1600) % 1) * (h + 40) - 20;
    g.fillStyle = 'rgba(255,250,230,.2)';
    g.beginPath();
    g.moveTo(-8, Z - sh);
    g.lineTo(B + 8, Z - sh - B * 0.5);
    g.lineTo(B + 8, Z - sh - B * 0.5 - 7 * s);
    g.lineTo(-8, Z - sh - 7 * s);
    g.closePath();
    g.fill();
    g.restore();
    g.globalAlpha = 1;
    addGlow(g, '255,220,160', B * 0.55, Z - h / 2, B + 26, (0.26 + 0.4 * ping) * fill, h * 0.68);
  }
  // The struts: three arms hinged on the mast, hanging down along it, then swinging out level one after another to hold the rim.
  for (let k = 0; k < 3; k++) {
    const y = Z - h * [0.22, 0.5, 0.78][k];
    const L = lensX(y);
    const u = backOut(span(tl, 700 + k * 70, 700 + k * 70 + 220));
    if (u <= 0 || fold >= 1) continue;
    const a = mix(PI / 2, 0, u * (1 - fold));
    const tip = [Math.cos(a) * L, y + Math.sin(a) * L];
    line(g, INK, 3.4, [[0, y], tip]);
    line(g, '#b08a4a', 1.6, [[0, y], tip]);
    oval(g, '#6a5230', 0, y, 2.2, 2.2);
    oval(g, '#fff0c0', tip[0], tip[1], 1.7, 1.7);
  }
  if (rim > 0) {
    const m = Math.max(1, Math.round(n * rim));
    const arc = lens.slice(0, m + 1);
    g.globalCompositeOperation = 'lighter';
    line(g, `rgba(255,214,140,${(0.22 + 0.3 * ping).toFixed(2)})`, 7 * Math.max(1, s * 0.8), arc);
    g.globalCompositeOperation = 'source-over';
    line(g, INK, 3.6, arc);
    line(g, 'rgba(255,242,206,.98)', 2.2, arc);
    line(g, 'rgba(201,162,74,.95)', 1, arc.map(([lx, y]) => [lx - 2.2, y]));
    // The inner rim, a step in: the lens has a thickness.
    line(g, 'rgba(255,236,190,.35)', 0.8, arc.map(([lx, y]) => [lx * 0.72, y]));
    const tip = lens[m];
    if (rim < 1) addGlow(g, '255,236,190', tip[0], tip[1], 12, 0.9);
  }
  const done = tl - SHIELD_OPEN;
  if (done > 0 && done < 600 && fold === 0) {
    const e = done / 600;
    addGlow(g, '255,240,210', B * 0.5, Z - h / 2, B + 40 + e * 34, 0.7 * (1 - e), h * 0.8);
    g.strokeStyle = `rgba(255,240,210,${(0.7 * (1 - e)).toFixed(2)})`;
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse(B * 0.5, Z - h / 2, B * 0.6 + e * 34, h * 0.55 + e * 26, 0, 0, TAU);
    g.stroke();
  }
  if (ping > 0 && H) {
    const p = 1 - ping;
    addGlow(g, '255,244,214', H[0], H[1], 14 + 22 * p, ping);
    g.strokeStyle = `rgba(255,244,214,${(0.9 * ping).toFixed(2)})`;
    g.lineWidth = 1.4 * ping + 0.4;
    g.beginPath();
    g.ellipse(H[0] - 1, H[1], 3 + 8 * p, 6 + 22 * p, 0, 0, TAU);
    g.stroke();
  }
  drawPuck(g, 0, Z - 2.6, 0, lights, shell, core, clock);
  g.restore();
}

// Where a round strikes the lens at height y (world), for a shield at x facing `face`.
export const lensAt = (x, z, h, face, y, bulge = bulgeOf(h)) => [x + face * (bulge * domeX((z - y) / h) + 1), y];

// The same shield as a whole oval round him (Dec 9, Adrian: Mech William's immune shell was "just an oval similar to the respawn
// shield": now a full one like the shield above). Centre (cx, cy), radii rx, ry. up 0-1: grows out of him and folds back in. A gold
// glass globe of hex cells, brighter toward its edge (the glass seen edge on), three meridians turning slowly and two latitudes so it
// reads round, a thick bright rim with a halo, an inner rim, a sheen. hit: [dx, dy] from the centre where the last round struck,
// ping 1 → 0: the globe flashes, gives a little, the cells ripple out from there.
export function drawBubble(g, { cx, cy, rx, ry, up = 1, hit = null, ping = 0, clock = 0 }) {
  if (up <= 0) return;
  const give = 1 - 0.035 * ping;
  const RX = rx * up * give;
  const RY = ry * up * (2 - give);
  g.save();
  g.translate(cx, cy);
  addGlow(g, '255,214,140', 0, 0, RX + 34, (0.22 + 0.35 * ping) * up, RY + 34);
  // The glass and its cells, clipped to the oval.
  g.save();
  g.beginPath();
  g.ellipse(0, 0, RX, RY, 0, 0, TAU);
  g.fillStyle = `rgba(255,222,150,${((0.08 + 0.25 * ping) * up).toFixed(3)})`;
  g.fill();
  g.clip();
  // Drawn as light: the glass glows over him rather than greying him out.
  g.globalCompositeOperation = 'lighter';
  // The edge band: brighter glass near the rim.
  g.beginPath();
  g.ellipse(0, 0, RX, RY, 0, 0, TAU);
  g.ellipse(0, 0, RX * 0.82, RY * 0.86, 0, 0, TAU, true);
  g.fillStyle = `rgba(255,214,140,${((0.2 + 0.2 * ping) * up).toFixed(3)})`;
  g.fill('evenodd');
  const r = Math.max(6, RY / 8);
  const dx = r * 1.74;
  const dy = r * 1.5;
  const H = hit && [hit[0] * up, hit[1] * up];
  const front = (1 - ping) * RY * 1.6;
  // Two batches by how far out a cell sits (one stroke each); cells the ripple is crossing go on their own.
  const inner = new Path2D();
  const outer = new Path2D();
  const hot = [];
  const hex = (path, x, y, k) => {
    for (let q = 0; q < 6; q++) {
      const a = (q / 6) * TAU + PI / 6;
      const px = x + Math.cos(a) * r * k;
      const py = y + Math.sin(a) * r * k;
      q ? path.lineTo(px, py) : path.moveTo(px, py);
    }
    path.closePath();
  };
  for (let row = -Math.ceil(RY / dy) - 1; row <= Math.ceil(RY / dy) + 1; row++) {
    const y = row * dy;
    for (let col = -Math.ceil(RX / dx) - 1; col <= Math.ceil(RX / dx) + 1; col++) {
      const x = col * dx + (row & 1 ? dx / 2 : 0);
      const e = (x / RX) ** 2 + (y / RY) ** 2;
      if (e > 1.15) continue;
      if (H && ping > 0) {
        const d = Math.hypot(x - H[0], y - H[1]);
        const near = (clamp01(1 - Math.abs(d - front) / (r * 2.4)) * 0.9 + clamp01(1 - d / (r * 3))) * ping;
        if (near > 0.08) {
          hot.push([x, y, near]);
          continue;
        }
      }
      hex(e > 0.68 ? outer : inner, x, y, 0.92);
    }
  }
  const tw = 0.5 + 0.5 * Math.sin(clock / 300);
  g.lineWidth = 0.9;
  g.strokeStyle = `rgba(255,226,170,${((0.07 + 0.04 * tw) * up).toFixed(3)})`;
  g.stroke(inner);
  g.lineWidth = 1.1;
  g.strokeStyle = `rgba(255,226,170,${((0.38 + 0.08 * tw) * up).toFixed(3)})`;
  g.stroke(outer);
  for (const [x, y, near] of hot) {
    const p = new Path2D();
    hex(p, x, y, 0.92);
    g.lineWidth = 1 + near * 1.6;
    g.strokeStyle = `rgba(255,246,216,${Math.min(1, 0.4 + near).toFixed(2)})`;
    g.stroke(p);
    g.fillStyle = `rgba(255,248,224,${(0.3 * near).toFixed(2)})`;
    g.fill(p);
  }
  // The sheen: a slanted band of light rising over it.
  const sh = ((clock / 1900) % 1) * (RY * 2 + 60) - RY - 30;
  g.fillStyle = `rgba(255,250,230,${(0.14 * up).toFixed(3)})`;
  g.beginPath();
  g.moveTo(-RX, -sh + RX * 0.35);
  g.lineTo(RX, -sh - RX * 0.35);
  g.lineTo(RX, -sh - RX * 0.35 - 9);
  g.lineTo(-RX, -sh + RX * 0.35 - 9);
  g.closePath();
  g.fill();
  g.restore();
  // Meridians turning, latitudes fixed: thin gold lines that make it a globe.
  g.lineWidth = 1;
  for (let k = 0; k < 3; k++) {
    const m = Math.sin(clock / 1800 + (k * PI) / 3);
    g.strokeStyle = `rgba(232,200,120,${((0.12 + 0.18 * Math.abs(m)) * up).toFixed(3)})`;
    g.beginPath();
    g.ellipse(0, 0, Math.abs(m) * RX, RY, 0, 0, TAU);
    g.stroke();
  }
  for (const s of [-0.5, 0.5]) {
    g.strokeStyle = `rgba(232,200,120,${(0.18 * up).toFixed(3)})`;
    g.beginPath();
    g.ellipse(0, s * RY, RX * Math.sqrt(1 - s * s), RY * 0.07, 0, 0, TAU);
    g.stroke();
  }
  // The rim: a halo, then ink, cream and gold, and a faint inner rim a step in.
  const rim = (w, col, k = 1) => {
    g.lineWidth = w;
    g.strokeStyle = col;
    g.beginPath();
    g.ellipse(0, 0, RX * k, RY * k, 0, 0, TAU);
    g.stroke();
  };
  g.globalCompositeOperation = 'lighter';
  rim(8, `rgba(255,214,140,${((0.2 + 0.3 * ping) * up).toFixed(3)})`);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = up;
  rim(3.6, 'rgba(11,10,10,.55)');
  rim(2.2, 'rgba(255,242,206,.95)');
  rim(1, 'rgba(201,162,74,.95)', 0.985);
  rim(0.8, 'rgba(255,236,190,.3)', 0.9);
  g.globalAlpha = 1;
  if (H && ping > 0) {
    const p = 1 - ping;
    addGlow(g, '255,244,214', H[0], H[1], 16 + 26 * p, ping);
  }
  g.restore();
}
