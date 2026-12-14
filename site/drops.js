// The airdrop (Dec 14, Adrian: "keep the balloon thingy crate dropoff, just improve it, revamp"): what falls, how it lands, how it goes
// if no one takes it, and the moment each thing is taken. Looks and sounds only; the rules are sim.js `moveCrates` / `applyItem`.
// Mine, all of it: a gored canopy that breathes and swings, its lines to the load; the load's shape says what's in it (a long gun case,
// a wooden crate, a gold-banded strongbox for the rare ones); its shadow on the floor it's coming down to; a squash and a thud on landing,
// the canopy settling over and away; a rattle before it breaks into boards; and each item its own claim.
import { ITEMS, PH, STEPS_PER_SEC } from './sim.js';
import { CREAM, GOLD, INK, MUZZLE, drawGun, drawItemIcon, outlined, sprite, stamp, star } from './heroes.js';
import { addShake, fxBurst as burst, fxDust as dust, fxEffect as effect, fxRing as ring, fxShout as shout, positionOf, raiseGun } from './fx.js';
import { play } from './audio.js';

const TAU = Math.PI * 2;
const STEP_MS = 1000 / STEPS_PER_SEC;
const kindOf = (i) => (ITEMS[i].rare ? 'chest' : ITEMS[i].gun !== undefined ? 'case' : 'box');
// Each load's half width and height (its base at 0).
const SIZE = { case: [29, 20], box: [16, 28], chest: [18, 27] };
const BOARD = ['#a06a33', '#8a5a2a', '#6d431d'];

// The canopy, hem at y 0, six gores, a vent at the crown; its lines down to the load's top corners.
// kind null: the cloth alone, for after it's landed.
function canopySprite(rare, kind) {
  const [hw, h] = SIZE[kind] ?? [0, 46];
  return sprite(`canopy|${rare ? 1 : 0}|${kind}`, [-44, -104, 88, 108 - h], (g) => {
    const HEM = -60;
    const lit = rare ? GOLD : '#efe8d8';
    const band = rare ? '#d4882a' : '#c9452c';
    g.lineCap = 'round';
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.beginPath();
    if (kind) for (const [x0, x1] of [[-36, -hw + 3], [-14, -hw * 0.35], [14, hw * 0.35], [36, hw - 3]]) {
      g.moveTo(x0, HEM + 1);
      g.lineTo(x1, -h - 2);
    }
    g.stroke();
    g.strokeStyle = 'rgba(255,241,184,.55)';
    g.lineWidth = 0.6;
    g.stroke();
    const dome = () => {
      g.beginPath();
      g.moveTo(-38, HEM);
      g.bezierCurveTo(-38, HEM - 30, -18, HEM - 42, 0, HEM - 42);
      g.bezierCurveTo(18, HEM - 42, 38, HEM - 30, 38, HEM);
      for (let i = 5; i >= 0; i--) {
        const xa = -38 + (i + 1) * (76 / 6);
        const xb = -38 + i * (76 / 6);
        g.quadraticCurveTo((xa + xb) / 2, HEM - 5, xb, HEM);
      }
      g.closePath();
    };
    dome();
    g.fillStyle = lit;
    g.fill();
    g.save();
    dome();
    g.clip();
    // Alternate gores coloured, each a wedge from the crown to the hem.
    g.fillStyle = band;
    for (let i = 1; i < 6; i += 2) {
      const xa = -38 + i * (76 / 6);
      const xb = xa + 76 / 6;
      g.beginPath();
      g.moveTo(0, HEM - 42);
      g.quadraticCurveTo(xa * 0.9, HEM - 30, xa, HEM);
      g.lineTo(xb, HEM);
      g.quadraticCurveTo(xb * 0.9, HEM - 30, 0, HEM - 42);
      g.fill();
    }
    // Shade under the swell, light along the crown.
    g.fillStyle = 'rgba(20,12,6,.2)';
    g.fillRect(-40, HEM - 13, 80, 14);
    g.strokeStyle = 'rgba(255,255,255,.45)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(0, HEM - 18, 30, 21, 0, Math.PI * 1.15, Math.PI * 1.6);
    g.stroke();
    // Seams.
    g.strokeStyle = 'rgba(40,24,12,.35)';
    g.lineWidth = 0.7;
    g.beginPath();
    for (let i = 1; i < 6; i++) {
      const x = -38 + i * (76 / 6);
      g.moveTo(0, HEM - 42);
      g.quadraticCurveTo(x * 0.9, HEM - 30, x, HEM - 2);
    }
    g.stroke();
    g.restore();
    dome();
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.lineJoin = 'round';
    g.stroke();
    outlined(g, '#2a1c12', () => g.ellipse(0, HEM - 41, 4, 1.6, 0, 0, TAU), 1.2);
  });
}

// The loads, base at y 0.
function loadSprite(i) {
  const kind = kindOf(i);
  const [hw, h] = SIZE[kind];
  return sprite(`load${i}`, [-hw - 4, -h - 6, hw * 2 + 8, h + 8], (g) => {
    if (kind === 'case') {
      // A hard gun case: dark green shell, a lighter lid line, brass latches, a handle, the gun on a cream plate.
      outlined(g, '#3e4a3a', () => g.roundRect(-hw, -h, hw * 2, h, 3.5), 2);
      g.fillStyle = '#2c3529';
      g.fillRect(-hw + 2, -h * 0.38, hw * 2 - 4, h * 0.38 - 2);
      g.fillStyle = '#5c6b55';
      g.fillRect(-hw + 3, -h + 2, hw * 2 - 6, 1.2);
      outlined(g, '#2c3529', () => g.roundRect(-7, -h - 4, 14, 5, 2), 1.4);
      for (const x of [-hw + 2.4, hw - 5.4]) outlined(g, GOLD, () => g.roundRect(x, -h * 0.52, 3, 5, 1), 1.1);
      outlined(g, '#f0e4c6', () => g.roundRect(-hw + 7, -h + 3.5, hw * 2 - 14, h - 7, 2), 1.2);
      g.save();
      g.beginPath();
      g.rect(-hw + 8, -h + 4.5, hw * 2 - 16, h - 9);
      g.clip();
      const m = MUZZLE[ITEMS[i].gun] ?? 36;
      g.translate(0, -h / 2 - 0.6);
      const k = Math.min(0.78, (hw * 2 - 20) / (m + 10));
      g.scale(k, k);
      g.translate(-(m - 10) / 2, 0);
      drawGun(g, ITEMS[i].gun, 0, 400);
      g.restore();
      return;
    }
    if (kind === 'box') {
      // A wooden crate: three boards of their own tone and grain, iron corners, a dark plate with what's in it.
      outlined(g, '#8a5a2a', () => g.roundRect(-hw, -h, hw * 2, h, 3), 2);
      for (let k = 0; k < 3; k++) {
        g.fillStyle = BOARD[k];
        g.fillRect(-hw + 1.5, -h + 1.5 + k * ((h - 3) / 3), hw * 2 - 3, (h - 3) / 3 - 0.8);
        g.fillStyle = 'rgba(40,20,6,.3)';
        g.fillRect(-hw + 3 + k * 4, -h + 4 + k * ((h - 3) / 3), hw * 1.2, 0.6);
      }
      g.fillStyle = 'rgba(255,220,160,.25)';
      g.fillRect(-hw + 2, -h + 1.6, hw * 2 - 4, 1);
      for (const [x, y] of [[-hw, -h], [hw - 5, -h], [-hw, -5], [hw - 5, -5]]) outlined(g, '#3a3f48', () => g.roundRect(x, y, 5, 5, 1), 1);
      outlined(g, 'rgba(10,6,20,.82)', () => g.roundRect(-10.5, -h / 2 - 10.5, 21, 21, 3), 1.4);
      g.translate(0, -h / 2);
      g.scale(0.82, 0.82);
      drawItemIcon(g, i);
      return;
    }
    // The strongbox: dark wood, gold bands and studs, a gold lock plate with what's in it.
    outlined(g, '#4a2e16', () => g.roundRect(-hw, -h, hw * 2, h, 3), 2);
    g.fillStyle = '#5e3a1c';
    g.fillRect(-hw + 2, -h + 2, hw * 2 - 4, h * 0.3);
    for (const x of [-hw + 3, hw - 7]) outlined(g, GOLD, () => g.roundRect(x, -h, 4, h, 1), 1.2);
    outlined(g, GOLD, () => g.roundRect(-hw, -h * 0.68, hw * 2, 3.4, 1), 1.2);
    for (const x of [-hw + 5, hw - 5]) for (const y of [-h + 4, -5]) {
      g.fillStyle = '#fff1b8';
      g.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
    }
    outlined(g, '#2a1a0c', () => g.roundRect(-10, -h / 2 - 9.5, 20, 20, 3), 1.6);
    g.translate(0, -h / 2 + 0.5);
    g.scale(0.8, 0.8);
    drawItemIcon(g, i);
  });
}

// When each load was first seen standing, for its squash; forgotten when it's gone.
const landed = new Map();

export function drawCrate(g, c, t) {
  const rare = ITEMS[c.i].rare;
  const kind = kindOf(c.i);
  const [hw, h] = SIZE[kind];
  if (!c.g) {
    landed.delete(c.id);
    // Its shadow on the floor it's coming to, darker and smaller as it nears.
    if (Number.isFinite(c.fy)) {
      const k = Math.max(0, Math.min(1, 1 - (c.fy - c.y) / 420));
      g.globalAlpha = 0.08 + 0.3 * k;
      g.fillStyle = INK;
      g.beginPath();
      g.ellipse(c.x, c.fy, hw * (1.6 - 0.6 * k), 3 + 2 * k, 0, 0, TAU);
      g.fill();
      g.globalAlpha = 1;
    }
    // It swings under the canopy, which leads the swing and breathes.
    const ph = t * 0.0025 + c.id;
    const x = c.x + Math.sin(ph) * 8;
    g.save();
    g.translate(x, c.y);
    g.rotate(Math.cos(ph) * 0.09);
    g.save();
    g.translate(0, -60);
    g.scale(1 + Math.sin(t * 0.004 + c.id) * 0.02, 1 - Math.sin(t * 0.004 + c.id) * 0.04);
    g.translate(0, 60);
    stamp(g, canopySprite(rare, kind));
    g.restore();
    stamp(g, loadSprite(c.i));
    g.restore();
    return;
  }
  if (!landed.has(c.id)) {
    landed.set(c.id, t);
    if (landed.size > 30) landed.delete(landed.keys().next().value);
  }
  const age = t - landed.get(c.id);
  // The squash: down, up past, still.
  const sq = age < 360 ? Math.exp(-age / 90) * Math.cos(age / 55) * 0.2 : 0;
  // The last 1.5 s it rattles, more and more, then breaks (dropgone).
  const left = c.t * STEP_MS;
  const shake = left < 1500 ? (1 - left / 1500) * 1.6 * Math.sin(t * 0.09) : 0;
  g.globalAlpha = 0.3;
  g.fillStyle = INK;
  g.beginPath();
  g.ellipse(c.x, c.y, hw + 3, 3, 0, 0, TAU);
  g.fill();
  g.globalAlpha = 1;
  g.save();
  g.translate(c.x + shake, c.y);
  g.rotate(shake * 0.02);
  g.scale(1 + sq * 0.6, 1 - sq);
  stamp(g, loadSprite(c.i));
  g.restore();
  // A rare one: a glint crosses its top now and then.
  if (rare) {
    const u = ((t + c.id * 700) % 2200) / 700;
    if (u < 1) star(g, c.x - hw + u * hw * 2, c.y - h + 2, 2 + 2.4 * Math.sin(u * Math.PI), CREAM);
  }
}

// Landed: a thud, dust both ways, the canopy coming down over and off to one side.
export function dropLand(x, y, i) {
  const kind = kindOf(i);
  const rare = ITEMS[i].rare;
  play('dropthud');
  dust(x, y, 4, 2.4);
  burst(x, y - 2, 8, 2.6, ['#8f6438', '#cfa86a'], 2, 14, 0.3);
  addShake(kind === 'case' ? 2 : 3);
  // The canopy loses its air: it slides off to one side and lies down flat beside the load, a low heap of cloth, its lines slack, and goes.
  const side = Math.random() < 0.5 ? -1 : 1;
  const [hw, h] = SIZE[kind];
  effect(1500, (g, p) => {
    const e = Math.min(1, p / 0.55);
    const fall = e * e;
    const hx = x + side * (hw + 30) * (1 - (1 - e) ** 2);
    const hy = y - 60 * (1 - fall);
    g.save();
    g.globalAlpha = 1 - Math.max(0, p - 0.7) / 0.3;
    g.strokeStyle = INK;
    g.lineWidth = 1;
    g.beginPath();
    for (const k of [-0.6, 0.4]) {
      g.moveTo(x + side * hw * 0.7, y - h);
      g.quadraticCurveTo((x + hx) / 2, Math.min(y, hy + 22 * e), hx + k * 34, hy - 1);
    }
    g.stroke();
    g.translate(hx, hy);
    g.scale(1 + 0.08 * Math.sin(e * 9) * (1 - e), 1 - 0.8 * fall);
    g.translate(0, 60);
    stamp(g, canopySprite(rare, null));
    g.restore();
  });
}

// Left too long: it splits into boards, a puff of dust.
export function dropGone(x, y, i) {
  const kind = kindOf(i);
  const [hw, h] = SIZE[kind];
  play('dropbreak');
  dust(x, y, 5, 2.4);
  const colors = kind === 'case' ? ['#3e4a3a', '#2c3529', '#5c6b55'] : kind === 'chest' ? ['#4a2e16', GOLD, '#5e3a1c'] : BOARD;
  for (let k = 0; k < 6; k++) {
    const vx = (k - 2.5) * 1.1 + (Math.random() - 0.5);
    const vy = -2.5 - Math.random() * 2.5;
    const spin = (Math.random() - 0.5) * 0.4;
    const w = hw * (0.5 + Math.random() * 0.5);
    const col = colors[k % colors.length];
    // Up and over, down onto the floor it stood on, a small hop, then they lie flat and go.
    const rest = y - 2;
    const top = y - h * (0.25 + 0.5 * Math.random());
    const down = (-vy + Math.sqrt(vy * vy + 1.4 * (rest - top))) / 0.7;
    effect(1300, (g, p) => {
      const s = p * 39;
      const a = Math.min(s, down);
      const b = Math.min(Math.max(0, s - down), 7);
      g.save();
      g.globalAlpha = 1 - Math.max(0, p - 0.65) / 0.35;
      g.translate(x + vx * (a + b * 0.5), s < down ? top + vy * s + 0.35 * s * s : rest - 0.4 * b * (7 - b));
      g.rotate(s < down ? spin * s : spin * down * (1 - b / 7));
      outlined(g, col, () => g.roundRect(-w / 2, -2, w, 4, 1), 1.2);
      g.restore();
    });
  }
}

// The moment each thing is taken. x, y: over the head (sim.js pushes p.y - PH); feet at y + PH. f: facing.
// Drawn where they are now, so it stays on someone running.
let who = null;
const tied = (dur, draw) => {
  const { id, x, y } = who;
  effect(dur, (g, p) => {
    const at = positionOf(id);
    const near = at && Math.hypot(at.x - x, at.y - PH - y) < 260;
    g.save();
    if (near) g.translate(at.x - x, at.y - PH - y);
    draw(g, p);
    g.restore();
  });
};
const PICK = {
  // A gun: the case's lid flies off, the gun comes up into the hands spinning, a rack.
  gun: (x, y, f, it) => {
    raiseGun(who.id, 300);
    play('pickcase');
    const feet = y + PH;
    for (const s of [-1, 1]) burst(x + s * 10, feet - 8, 3, 3, ['#3e4a3a', '#5c6b55'], 3, 16, 0.3, s);
    let racked = false;
    tied(320, (g, p) => {
      const e = 1 - (1 - p) ** 3;
      if (p > 0.7 && !racked) {
        racked = true;
        play('gunrack');
      }
      g.save();
      g.globalAlpha = 1 - Math.max(0, p - 0.8) / 0.2;
      g.translate(x + f * 6 * e, feet - 6 - (PH - 24) * e - Math.sin(p * Math.PI) * 14);
      g.rotate(f * (1 - e) * TAU * 0.75);
      g.scale(f * (0.6 + 0.4 * e), 0.6 + 0.4 * e);
      g.translate(-12, 0);
      drawGun(g, it.gun, 0, 400);
      g.restore();
    });
  },
  // The shield: six plates fly in from round you and lock into the shell.
  shield: (x, y) => {
    play('pickshield');
    const cy = y + PH * 0.55;
    tied(420, (g, p) => {
      const e = 1 - (1 - Math.min(1, p / 0.7)) ** 3;
      g.globalAlpha = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU + 0.3;
        const r = 64 - 30 * e;
        const px = x + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        g.save();
        g.translate(px, py);
        g.rotate(a + Math.PI / 2);
        outlined(g, 'rgba(138,208,255,.75)', () => {
          for (let j = 0; j < 6; j++) {
            const b = (j / 6) * TAU;
            (j ? g.lineTo : g.moveTo).call(g, Math.cos(b) * 7, Math.sin(b) * 5);
          }
          g.closePath();
        }, 1.4);
        g.restore();
      }
      g.globalAlpha = 1;
    });
    ring(x, cy, 30, 40, '#8ad0ff', 300, 3);
  },
  // Rocket boots: a burst of fire down off the soles.
  boots: (x, y) => {
    play('pickboots');
    const feet = y + PH;
    for (const s of [-1, 1]) burst(x + s * 5, feet - 2, 7, 5, ['#ffb321', '#ff6a2a', CREAM], 2.4, 14, 0.12, 0, 'streak');
  },
  // Golden rounds: five gold rounds spin in round you and are gone into the gun.
  golden: (x, y, f) => {
    play('pickgolden');
    const cy = y + PH * 0.55;
    tied(480, (g, p) => {
      const e = 1 - (1 - p) ** 2;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * TAU + p * 6;
        const r = 46 * (1 - e);
        g.save();
        g.translate(x + f * 12 * e + Math.cos(a) * r, cy + Math.sin(a) * r * 0.6);
        g.rotate(a);
        outlined(g, GOLD, () => g.roundRect(-3.5, -1.6, 7, 3.2, 1.6), 1.1);
        g.restore();
      }
    });
  },
  // Giant: three jolts, a ring along the floor with each.
  giant: (x, y) => {
    play('pickgiant');
    const feet = y + PH;
    for (let k = 0; k < 3; k++) {
      tied(200 + k * 140, (g, p) => {
        if (p < k / (k + 1.4)) return;
        const u = (p - k / (k + 1.4)) / (1 - k / (k + 1.4));
        g.globalAlpha = 1 - u;
        g.strokeStyle = INK;
        g.lineWidth = 3.5 * (1 - u) + 1;
        g.beginPath();
        g.ellipse(x, feet, 20 + 40 * u + k * 10, 4 + 4 * u, 0, 0, TAU);
        g.stroke();
        g.strokeStyle = '#7fe08a';
        g.lineWidth = 1.6 * (1 - u) + 0.4;
        g.stroke();
        g.globalAlpha = 1;
      });
    }
    addShake(6);
  },
  // Low gravity: light rings drifting up off you, slow.
  lowg: (x, y) => {
    play('picklowg');
    for (let k = 0; k < 3; k++) {
      tied(900, (g, p) => {
        const u = Math.max(0, p - k * 0.15) / (1 - k * 0.15);
        if (u <= 0) return;
        g.globalAlpha = (1 - u) * 0.8;
        g.strokeStyle = '#c2e0ff';
        g.lineWidth = 1.6;
        g.beginPath();
        g.ellipse(x, y + PH - u * 70, 16 + u * 10, 4, 0, 0, TAU);
        g.stroke();
        g.globalAlpha = 1;
      });
    }
  },
  // An extra life: a heart rises off you and beats once.
  life: (x, y) => {
    play('picklife');
    tied(760, (g, p) => {
      const beat = 1 + 0.25 * Math.exp(-(((p - 0.45) * 9) ** 2));
      g.save();
      g.globalAlpha = 1 - Math.max(0, p - 0.7) / 0.3;
      g.translate(x, y - 6 - p * 30);
      g.scale(1.2 * beat, 1.2 * beat);
      drawItemIcon(g, ITEMS.findIndex((it) => it.id === 'life'));
      g.restore();
    });
    burst(x, y + 10, 14, 4, ['#ff5a6e', CREAM, GOLD], 2.4, 20, 0.04, 0, 'streak');
  },
  // Skills back: a clock hand sweeps a full turn round you.
  refresh: (x, y) => {
    play('pickrefresh');
    const cy = y + PH * 0.5;
    tied(420, (g, p) => {
      const e = 1 - (1 - p) ** 2;
      g.globalAlpha = 1 - Math.max(0, p - 0.75) / 0.25;
      g.lineCap = 'round';
      for (const [c, w] of [[INK, 5], ['#8ee6ff', 2.4]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.arc(x, cy, 30, -Math.PI / 2, -Math.PI / 2 + e * TAU);
        g.stroke();
      }
      g.lineCap = 'butt';
      g.globalAlpha = 1;
    });
  },
  // Heavy boots: an iron thud, dust.
  heavy: (x, y) => {
    play('pickheavy');
    dust(x, y + PH, 6, 3);
    addShake(5);
  },
  // Meteors: a low rumble, a red ring out wide.
  meteor: (x, y) => {
    play('rumble');
    ring(x, y + PH / 2, 20, 160, '#ff6a2a', 600, 4);
    addShake(8);
  },
  // Borrowed gear: a gold ring closing in on the hands, the gear's arrow in it.
  borrow: (x, y) => {
    play('pickborrow');
    const cy = y + PH * 0.5;
    tied(380, (g, p) => {
      const e = 1 - (1 - p) ** 3;
      g.globalAlpha = 1 - Math.max(0, p - 0.7) / 0.3;
      g.save();
      g.translate(x, cy);
      g.rotate((1 - e) * 3);
      g.scale(2.2 - e, 2.2 - e);
      drawItemIcon(g, ITEMS.findIndex((it) => it.id === 'borrow'));
      g.restore();
      g.globalAlpha = 1;
    });
  },
  // Adrenaline: two quick beats, a ring with each.
  adren: (x, y) => {
    play('pickadren');
    const cy = y + PH * 0.5;
    for (const at of [0, 0.32]) {
      tied(620, (g, p) => {
        const u = (p - at) / 0.68;
        if (u < 0 || u > 1) return;
        g.globalAlpha = 1 - u;
        g.strokeStyle = INK;
        g.lineWidth = 3 * (1 - u) + 1;
        g.beginPath();
        g.arc(x, cy, 14 + 34 * u, 0, TAU);
        g.stroke();
        g.strokeStyle = '#ff5a4d';
        g.lineWidth = 1.4 * (1 - u) + 0.4;
        g.stroke();
        g.globalAlpha = 1;
      });
    }
  },
};
export function pickupFx(f) {
  const it = ITEMS[f.i];
  who = f;
  (PICK[it.gun !== undefined ? 'gun' : it.id] ?? (() => play('pickup')))(f.x, f.y, f.f || 1, it);
  // Over a giant's head, and over the heart.
  shout(it.name, f.x, f.y - (it.id === 'giant' ? 72 : it.id === 'life' ? 44 : 20), it.rare ? GOLD : CREAM, it.rare ? 22 : 17);
  if (it.rare) burst(f.x, f.y + PH / 2, 14, 6, [GOLD, CREAM], 2.4, 18, 0.02, 0, 'streak');
}

// Worn: Adrenaline's beat round you while it lasts, once every 0.7 s, thin.
export function drawAdrenaline(g, x, y, t) {
  const u = (t % 700) / 700;
  if (u > 0.5) return;
  const k = u / 0.5;
  g.globalAlpha = (1 - k) * 0.55;
  g.strokeStyle = '#ff5a4d';
  g.lineWidth = 1.4;
  g.beginPath();
  g.ellipse(x, y - PH * 0.45, 18 + 12 * k, 28 + 10 * k, 0, 0, TAU);
  g.stroke();
  g.globalAlpha = 1;
}
